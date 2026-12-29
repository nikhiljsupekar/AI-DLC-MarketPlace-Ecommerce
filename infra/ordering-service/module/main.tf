# Module of the ordering-service (serverless, Cloud Run): generated from the implementation plan; see docs/dev/implementation-plan.md.
# Every plan setting is a variable. Nothing in this file is a secret: secrets are Secret Manager references, identity is a service account.
terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0"
    }
  }
}

data "google_project" "this" {
  project_id = var.project_id
}

locals {
  service      = "ordering-service"
  name         = "${var.name_prefix}-${var.environment}-ordering-service"
  database_id  = "${var.name_prefix}-${var.environment}"
  topic_prefix = "${var.name_prefix}-${var.environment}-"
  labels       = { environment = var.environment, owner = var.owner, service = "ordering-service" }
  callers      = ["rep", "ret"]
  run_url      = { for s in ["account-and-seller-service", "audit-and-insight-service", "catalogue-service", "discovery-service", "inventory-service", "notification-service", "ordering-service", "payment-service", "reputation-service", "returns-and-disputes-service", "settlement-service"] : s => "https://${var.name_prefix}-${var.environment}-${s}-api-${data.google_project.this.number}.${var.region}.run.app" }
  entries = {
    api    = { target = "api" }
    events = { target = "onEvent" }
    flush  = { target = "flushEvents" }
    expire = { target = "expireCheckouts" }
  }
  schedules = {
    flush  = { cron = "*/5 * * * *" }
    expire = { cron = "*/10 * * * *" }
  }
  topics = toset(["payment-confirmed", "payment-failed", "order-delivered", "request-decided"])
  env = {
    GCP_PROJECT_ID         = var.project_id
    FIRESTORE_DATABASE_ID  = local.database_id
    EVENT_TOPIC_PREFIX     = local.topic_prefix
    SERVICE_NAME           = local.service
    INTERNAL_CALLER_EMAILS = join(",", [for s in local.callers : "sa-${var.environment}-${s}@${var.project_id}.iam.gserviceaccount.com"])
    CORS_ALLOWED_ORIGINS   = join(",", var.cors_allowed_origins)
    CATALOGUE_SERVICE_URL  = local.run_url["catalogue-service"]
    INVENTORY_SERVICE_URL  = local.run_url["inventory-service"]
    KMS_KEY_NAME           = google_kms_crypto_key.data.id
    MARKETPLACE_CURRENCY   = var.currency
    PAYMENT_SERVICE_URL    = local.run_url["payment-service"]
    SETTLEMENT_SERVICE_URL = local.run_url["settlement-service"]
  }
}

resource "google_service_account" "runtime" {
  project      = var.project_id
  account_id   = "sa-${var.environment}-ord"
  display_name = "${local.name} runtime"
}

resource "google_project_iam_member" "runtime" {
  for_each = toset(["roles/datastore.user", "roles/pubsub.publisher"])
  project  = var.project_id
  role     = each.value
  member   = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_kms_key_ring" "data" {
  project  = var.project_id
  name     = local.name
  location = var.region
}

# The key that encrypts delivery addresses (SC-5); the service account may only encrypt and decrypt.
resource "google_kms_crypto_key" "data" {
  name            = "delivery-addresses"
  key_ring        = google_kms_key_ring.data.id
  rotation_period = "7776000s"
  labels          = local.labels
}

resource "google_kms_crypto_key_iam_member" "runtime" {
  crypto_key_id = google_kms_crypto_key.data.id
  role          = "roles/cloudkms.cryptoKeyEncrypterDecrypter"
  member        = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_pubsub_subscription_iam_member" "dead_letter_source" {
  for_each     = local.topics
  project      = var.project_id
  subscription = google_pubsub_subscription.events[each.value].name
  role         = "roles/pubsub.subscriber"
  member       = "serviceAccount:service-${data.google_project.this.number}@gcp-sa-pubsub.iam.gserviceaccount.com"
}

resource "google_cloud_run_v2_service" "entry" {
  for_each            = local.entries
  project             = var.project_id
  name                = "${local.name}-${each.key}"
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = var.environment == "prod"
  labels              = local.labels

  template {
    service_account                  = google_service_account.runtime.email
    timeout                          = "${var.timeout_seconds}s"
    max_instance_request_concurrency = var.concurrency

    scaling {
      min_instance_count = var.min_instances
      max_instance_count = var.max_instances
    }

    containers {
      image = var.container_image

      resources {
        cpu_idle = true # request-based CPU: scale to zero and allow less than 512 Mi
        limits = {
          cpu    = "1"
          memory = "${var.memory_mb}Mi"
        }
      }

      env {
        name  = "FUNCTION_TARGET"
        value = each.value.target
      }
      env {
        name  = "FUNCTION_SIGNATURE_TYPE"
        value = "http"
      }
      dynamic "env" {
        for_each = local.env
        content {
          name  = env.key
          value = env.value
        }
      }
    }
  }

  depends_on = [google_project_iam_member.runtime]
}

# Only the named callers (other services, the API gateway) may invoke the API: no public invoker (SC-9).
resource "google_cloud_run_v2_service_iam_member" "api_callers" {
  for_each = toset(concat(
    [for s in local.callers : "serviceAccount:sa-${var.environment}-${s}@${var.project_id}.iam.gserviceaccount.com"],
    ["serviceAccount:sa-${var.environment}-gw@${var.project_id}.iam.gserviceaccount.com"],
  ))
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.entry["api"].name
  role     = "roles/run.invoker"
  member   = each.value
}

# The push subscriptions and the schedules call the other entry points as the runtime service account.
resource "google_cloud_run_v2_service_iam_member" "entry_callers" {
  for_each = { for k, v in local.entries : k => v if k != "api" }
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.entry[each.key].name
  role     = "roles/run.invoker"
  member   = "serviceAccount:${google_service_account.runtime.email}"
}

# Event subscriptions: at least once delivery, retried with back-off, dead-lettered after the planned number of attempts.
resource "google_pubsub_subscription" "events" {
  for_each             = local.topics
  project              = var.project_id
  name                 = "${local.name}-${each.value}"
  topic                = "projects/${var.project_id}/topics/${local.topic_prefix}${each.value}"
  ack_deadline_seconds = 60
  labels               = local.labels

  push_config {
    push_endpoint = google_cloud_run_v2_service.entry["events"].uri
    oidc_token {
      service_account_email = google_service_account.runtime.email
    }
  }

  retry_policy {
    minimum_backoff = "10s"
    maximum_backoff = "600s"
  }

  dead_letter_policy {
    dead_letter_topic     = "projects/${var.project_id}/topics/${local.topic_prefix}dead-letter"
    max_delivery_attempts = var.max_delivery_attempts
  }
}

# Scheduled runs (outbox flush and the like): Cloud Scheduler publishes to a topic and a push subscription calls the entry point.
resource "google_pubsub_topic" "schedule" {
  for_each = local.schedules
  project  = var.project_id
  name     = "${local.topic_prefix}schedule-ord-${each.key}"
  labels   = local.labels
}

resource "google_cloud_scheduler_job" "schedule" {
  for_each  = local.schedules
  project   = var.project_id
  region    = var.region
  name      = "${local.name}-${each.key}"
  schedule  = each.value.cron
  time_zone = "Etc/UTC"

  pubsub_target {
    topic_name = google_pubsub_topic.schedule[each.key].id
    data       = base64encode("{}")
  }
}

resource "google_pubsub_subscription" "schedule" {
  for_each             = local.schedules
  project              = var.project_id
  name                 = "${local.name}-schedule-${each.key}"
  topic                = google_pubsub_topic.schedule[each.key].id
  ack_deadline_seconds = 300
  labels               = local.labels

  push_config {
    push_endpoint = google_cloud_run_v2_service.entry[each.key].uri
    oidc_token {
      service_account_email = google_service_account.runtime.email
    }
  }
}

# Cloud Logging keeps the logs of every entry point of the service for the planned number of days.
resource "google_logging_project_bucket_config" "service" {
  project        = var.project_id
  location       = "global"
  bucket_id      = local.name
  retention_days = var.log_retention_days
}

resource "google_logging_project_sink" "service" {
  project                = var.project_id
  name                   = local.name
  destination            = "logging.googleapis.com/projects/${var.project_id}/locations/global/buckets/${google_logging_project_bucket_config.service.bucket_id}"
  filter                 = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.name}-\""
  unique_writer_identity = true
}

# Alarm: more than the planned number of 5xx responses of any entry point in 5 minutes.
resource "google_monitoring_alert_policy" "errors" {
  project      = var.project_id
  display_name = "${local.name} errors"
  combiner     = "OR"
  enabled      = true
  user_labels  = local.labels

  conditions {
    display_name = "5xx responses above the limit"
    condition_threshold {
      filter          = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=monitoring.regex.full_match(\"${local.name}-.*\") AND metric.type=\"run.googleapis.com/request_count\" AND metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = var.alarm_error_threshold
      duration        = "0s"

      aggregations {
        alignment_period     = "300s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }

  notification_channels = var.notification_channels
}

output "service_account_email" {
  value = google_service_account.runtime.email
}

output "api_url" {
  value = google_cloud_run_v2_service.entry["api"].uri
}
