# Module of the account-and-seller-service (serverless, Cloud Run): generated from the implementation plan; see docs/dev/implementation-plan.md.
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
  service      = "account-and-seller-service"
  name         = "${var.name_prefix}-${var.environment}-account-and-seller-service"
  database_id  = "${var.name_prefix}-${var.environment}"
  topic_prefix = "${var.name_prefix}-${var.environment}-"
  labels       = { environment = var.environment, owner = var.owner, service = "account-and-seller-service" }
  callers      = ["not", "cat"]
  run_url      = { for s in ["account-and-seller-service", "audit-and-insight-service", "catalogue-service", "discovery-service", "inventory-service", "notification-service", "ordering-service", "payment-service", "reputation-service", "returns-and-disputes-service", "settlement-service"] : s => "https://${var.name_prefix}-${var.environment}-${s}-api-${data.google_project.this.number}.${var.region}.run.app" }
  entries = {
    api       = { target = "api" }
    flush     = { target = "flushEvents" }
    deletions = { target = "processDeletions" }
  }
  schedules = {
    flush     = { cron = "*/5 * * * *" }
    deletions = { cron = "0 3 * * *" }
  }
  topics = toset([])
  env = {
    GCP_PROJECT_ID         = var.project_id
    FIRESTORE_DATABASE_ID  = local.database_id
    EVENT_TOPIC_PREFIX     = local.topic_prefix
    SERVICE_NAME           = local.service
    INTERNAL_CALLER_EMAILS = join(",", [for s in local.callers : "sa-${var.environment}-${s}@${var.project_id}.iam.gserviceaccount.com"])
    CORS_ALLOWED_ORIGINS   = join(",", var.cors_allowed_origins)
    AUDIT_SERVICE_URL      = local.run_url["audit-and-insight-service"]
    EMAIL_GATEWAY_URL      = var.email_gateway_url
    DEV_MAIL_TO_LOG        = tostring(var.dev_mail_to_log)
    EXPECTED_DECISION_DAYS = var.expected_decision_days
    KMS_KEY_NAME           = google_kms_crypto_key.data.id
  }
}

resource "google_service_account" "runtime" {
  project      = var.project_id
  account_id   = "sa-${var.environment}-acc"
  display_name = "${local.name} runtime"
}

resource "google_project_iam_member" "runtime" {
  for_each = toset(["roles/datastore.user", "roles/pubsub.publisher", "roles/firebaseauth.admin"])
  project  = var.project_id
  role     = each.value
  member   = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_kms_key_ring" "data" {
  project  = var.project_id
  name     = local.name
  location = var.region
}

# The key that encrypts payout details (SC-5); the service account may only encrypt and decrypt.
resource "google_kms_crypto_key" "data" {
  name            = "payout-details"
  key_ring        = google_kms_key_ring.data.id
  rotation_period = "7776000s"
  labels          = local.labels
}

resource "google_kms_crypto_key_iam_member" "runtime" {
  crypto_key_id = google_kms_crypto_key.data.id
  role          = "roles/cloudkms.cryptoKeyEncrypterDecrypter"
  member        = "serviceAccount:${google_service_account.runtime.email}"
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

# Scheduled runs (outbox flush and the like): Cloud Scheduler publishes to a topic and a push subscription calls the entry point.
resource "google_pubsub_topic" "schedule" {
  for_each = local.schedules
  project  = var.project_id
  name     = "${local.topic_prefix}schedule-acc-${each.key}"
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
