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
  name         = "${var.name_prefix}-${var.environment}-event-bus"
  topic_prefix = "${var.name_prefix}-${var.environment}-"
  labels       = { environment = var.environment, owner = var.owner, service = "event-bus" }
  event_types  = toset(["listing-changed", "listing-published", "listing-unpublished", "listing-removed", "stock-changed", "rating-submitted", "application-decided", "commission-changed", "dispute-decided", "dispute-opened", "order-placed", "order-shipped", "order-delivered", "payment-confirmed", "payment-failed", "refund-issued", "request-created", "request-decided", "case-replied"])
}

# One topic per event type. Delivery is at least once; every consumer treats a repeat as one. Unacknowledged messages are kept for the planned number of days.
resource "google_pubsub_topic" "event" {
  for_each                   = local.event_types
  project                    = var.project_id
  name                       = "${local.topic_prefix}${each.value}"
  message_retention_duration = "${var.message_retention_days * 86400}s"
  labels                     = local.labels
}

# Undeliverable messages go here after the planned attempts; the alarm below fires on the first one.
resource "google_pubsub_topic" "dead_letter" {
  project = var.project_id
  name    = "${local.topic_prefix}dead-letter"
  labels  = local.labels
}

resource "google_pubsub_subscription" "dead_letter_watch" {
  project                    = var.project_id
  name                       = "${local.name}-dead-letter-watch"
  topic                      = google_pubsub_topic.dead_letter.id
  message_retention_duration = "604800s"
  labels                     = local.labels
}

# The Pub/Sub service agent forwards undeliverable messages to the dead-letter topic.
resource "google_pubsub_topic_iam_member" "dead_letter_publisher" {
  project = var.project_id
  topic   = google_pubsub_topic.dead_letter.name
  role    = "roles/pubsub.publisher"
  member  = "serviceAccount:service-${data.google_project.this.number}@gcp-sa-pubsub.iam.gserviceaccount.com"
}

resource "google_logging_project_bucket_config" "service" {
  project        = var.project_id
  location       = "global"
  bucket_id      = local.name
  retention_days = var.log_retention_days
}

resource "google_monitoring_alert_policy" "dead_letter" {
  project      = var.project_id
  display_name = "${local.name} dead-letter messages"
  combiner     = "OR"
  enabled      = true
  user_labels  = local.labels

  conditions {
    display_name = "messages waiting in the dead-letter subscription"
    condition_threshold {
      filter          = "resource.type=\"pubsub_subscription\" AND resource.labels.subscription_id=\"${google_pubsub_subscription.dead_letter_watch.name}\" AND metric.type=\"pubsub.googleapis.com/subscription/num_undelivered_messages\""
      comparison      = "COMPARISON_GT" # Monitoring supports only GT and LT; the count is whole messages, so "at least N" is "more than N - 1"
      threshold_value = var.dead_letter_alarm_threshold - 1
      duration        = "0s"

      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_MAX"
      }
    }
  }

  notification_channels = var.notification_channels
}

output "topic_prefix" {
  value = local.topic_prefix
}

output "max_delivery_attempts" {
  value = var.max_delivery_attempts
}
