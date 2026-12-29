# Module of the synthetic monitoring (qa/synthetic): a Cloud Run job that runs the Playwright probes on a schedule, with alerts on failed runs, missing runs and availability.
# Google Cloud synthetic monitors document Puppeteer and Mocha, not Playwright, so the Playwright probe runs as a scheduled Cloud Run job (recorded gap QG-GCP-1).
# Nothing here is a secret: the probe reads its account from the Secret Manager secret named in var.secret_id, whose value is set outside Terraform.
terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0"
    }
  }
}

locals {
  name   = "${var.name_prefix}-${var.environment}-synthetic"
  labels = { environment = var.environment, owner = var.owner, service = "synthetic-monitoring" }
  job    = "projects/${var.project_id}/locations/${var.region}/jobs/${local.name}"
}

resource "google_service_account" "probe" {
  project      = var.project_id
  account_id   = "sa-${var.environment}-synthetic"
  display_name = "${local.name} probe"
}

# The probe may read exactly one secret (its synthetic accounts) and list the backups of the database (read only).
resource "google_secret_manager_secret_iam_member" "probe" {
  project   = var.project_id
  secret_id = var.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.probe.email}"
}

resource "google_project_iam_member" "probe_backups" {
  project = var.project_id
  role    = "roles/datastore.viewer"
  member  = "serviceAccount:${google_service_account.probe.email}"
}

resource "google_cloud_run_v2_job" "canary" {
  project             = var.project_id
  location            = var.region
  name                = local.name
  labels              = local.labels
  deletion_protection = false

  template {
    template {
      service_account = google_service_account.probe.email
      timeout         = "${var.timeout_seconds}s"
      max_retries     = 0

      containers {
        image = var.container_image
        resources {
          limits = { cpu = "1", memory = "1Gi" }
        }
        env {
          name  = "TARGET_ENV"
          value = var.environment
        }
        env {
          name  = "BASE_URL"
          value = var.base_url
        }
        env {
          name  = "CONSOLE_URL"
          value = var.console_url
        }
        env {
          name  = "API_BASE_URL"
          value = var.api_base_url
        }
        env {
          name  = "IDENTITY_BASE_URL"
          value = var.identity_base_url
        }
        env {
          name  = "BACKUP_LIST_URL"
          value = "https://firestore.googleapis.com/v1/projects/${var.project_id}/locations/-/backups"
        }
        env {
          name  = "SYNTHETIC_SECRET_ID"
          value = var.secret_id
        }
        env {
          name  = "GCP_PROJECT_ID"
          value = var.project_id
        }
      }
    }
  }
}

# The scheduler runs the job every schedule_minutes minutes with its own identity, which may start this one job only.
resource "google_service_account" "scheduler" {
  project      = var.project_id
  account_id   = "sa-${var.environment}-synth-cron"
  display_name = "${local.name} scheduler"
}

resource "google_cloud_run_v2_job_iam_member" "scheduler" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_job.canary.name
  role     = "roles/run.invoker"
  member   = "serviceAccount:${google_service_account.scheduler.email}"
}

resource "google_cloud_scheduler_job" "canary" {
  project     = var.project_id
  region      = var.region
  name        = local.name
  description = "Runs the synthetic probes of ${var.environment}"
  schedule    = "*/${var.schedule_minutes} * * * *"
  time_zone   = "Etc/UTC"

  http_target {
    http_method = "POST"
    uri         = "https://run.googleapis.com/v2/${local.job}:run"
    oauth_token {
      service_account_email = google_service_account.scheduler.email
    }
  }
}

# Where the alerts go: an email channel and a topic that a paging integration can subscribe to; the SRE owns both.
resource "google_pubsub_topic" "alerts" {
  project = var.project_id
  name    = "${local.name}-alerts"
  labels  = local.labels
}

resource "google_monitoring_notification_channel" "email" {
  project      = var.project_id
  display_name = "${local.name} email"
  type         = "email"
  labels       = { email_address = var.notification_endpoint }
}

resource "google_monitoring_notification_channel" "topic" {
  project      = var.project_id
  display_name = "${local.name} topic"
  type         = "pubsub"
  labels       = { topic = google_pubsub_topic.alerts.id }
}

locals {
  channels = [google_monitoring_notification_channel.email.id, google_monitoring_notification_channel.topic.id]
}

# Alarm 1: a run of the job failed, or no run finished at all for two schedule periods (a job that stops running is as bad as one that fails).
resource "google_monitoring_alert_policy" "failed_or_missing" {
  project      = var.project_id
  display_name = "${local.name} failed or missing runs"
  combiner     = "OR"
  enabled      = true
  user_labels  = local.labels

  conditions {
    display_name = "A probe run failed"
    condition_threshold {
      filter          = "resource.type=\"cloud_run_job\" AND resource.labels.job_name=\"${local.name}\" AND metric.type=\"run.googleapis.com/job/completed_execution_count\" AND metric.labels.result=\"failed\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0
      duration        = "0s"
      aggregations {
        alignment_period   = "${var.alarm_period_seconds}s"
        per_series_aligner = "ALIGN_SUM"
      }
    }
  }

  conditions {
    display_name = "No probe run finished"
    condition_absent {
      filter   = "resource.type=\"cloud_run_job\" AND resource.labels.job_name=\"${local.name}\" AND metric.type=\"run.googleapis.com/job/completed_execution_count\""
      duration = "${var.schedule_minutes * var.alarm_evaluation_periods * 60}s"
      aggregations {
        alignment_period   = "${var.alarm_period_seconds}s"
        per_series_aligner = "ALIGN_SUM"
      }
    }
  }

  notification_channels = local.channels
}

# Alarm 2: availability, the share of successful runs over a day, below the target of the availability requirement.
resource "google_monitoring_alert_policy" "availability" {
  project      = var.project_id
  display_name = "${local.name} availability below ${var.availability_target_percent} percent"
  combiner     = "OR"
  enabled      = true
  user_labels  = local.labels

  conditions {
    display_name = "Successful runs over a day below the target"
    condition_threshold {
      filter             = "resource.type=\"cloud_run_job\" AND resource.labels.job_name=\"${local.name}\" AND metric.type=\"run.googleapis.com/job/completed_execution_count\" AND metric.labels.result=\"succeeded\""
      denominator_filter = "resource.type=\"cloud_run_job\" AND resource.labels.job_name=\"${local.name}\" AND metric.type=\"run.googleapis.com/job/completed_execution_count\""
      comparison         = "COMPARISON_LT"
      threshold_value    = var.availability_target_percent / 100
      duration           = "0s"
      aggregations {
        alignment_period   = "86400s"
        per_series_aligner = "ALIGN_SUM"
      }
      denominator_aggregations {
        alignment_period   = "86400s"
        per_series_aligner = "ALIGN_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  notification_channels = local.channels
}

output "job_name" {
  value = google_cloud_run_v2_job.canary.name
}

output "alert_topic" {
  value = google_pubsub_topic.alerts.id
}
