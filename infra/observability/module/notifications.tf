# owner: SRE
resource "google_pubsub_topic" "pages" {
  project = var.project_id
  name    = "${var.name_prefix}-${var.environment}-sre-pages"
  labels  = { environment = var.environment, owner = var.owner }
}

resource "google_pubsub_topic" "tickets" {
  project = var.project_id
  name    = "${var.name_prefix}-${var.environment}-sre-tickets"
  labels  = { environment = var.environment, owner = var.owner }
}

resource "google_pubsub_topic" "alert_history" {
  project = var.project_id
  name    = "${var.name_prefix}-${var.environment}-sre-alert-history"
  labels  = { environment = var.environment, owner = var.owner }
}

# Cloud Monitoring publishes to the topics with its own service agent
resource "google_pubsub_topic_iam_member" "monitoring_publisher" {
  for_each = { pages = google_pubsub_topic.pages.name, tickets = google_pubsub_topic.tickets.name, alert_history = google_pubsub_topic.alert_history.name }
  project  = var.project_id
  topic    = each.value
  role     = "roles/pubsub.publisher"
  member   = "serviceAccount:service-${data.google_project.this.number}@gcp-sa-monitoring-notification.iam.gserviceaccount.com"
}

resource "google_monitoring_notification_channel" "page_email" {
  for_each     = toset(var.page_emails)
  project      = var.project_id
  display_name = "SRE pages ${each.value}"
  type         = "email"
  labels       = { email_address = each.value }
}

resource "google_monitoring_notification_channel" "ticket_email" {
  for_each     = toset(var.ticket_emails)
  project      = var.project_id
  display_name = "SRE tickets ${each.value}"
  type         = "email"
  labels       = { email_address = each.value }
}

resource "google_monitoring_notification_channel" "pages_topic" {
  project      = var.project_id
  display_name = "SRE pages topic"
  type         = "pubsub"
  labels       = { topic = google_pubsub_topic.pages.id }
  depends_on   = [google_pubsub_topic_iam_member.monitoring_publisher]
}

resource "google_monitoring_notification_channel" "tickets_topic" {
  project      = var.project_id
  display_name = "SRE tickets topic"
  type         = "pubsub"
  labels       = { topic = google_pubsub_topic.tickets.id }
  depends_on   = [google_pubsub_topic_iam_member.monitoring_publisher]
}

resource "google_monitoring_notification_channel" "alert_history" {
  project      = var.project_id
  display_name = "SRE alert history"
  type         = "pubsub"
  labels       = { topic = google_pubsub_topic.alert_history.id }
  depends_on   = [google_pubsub_topic_iam_member.monitoring_publisher]
}

resource "google_monitoring_notification_channel" "pages_chat" {
  project      = var.project_id
  display_name = "SRE pages chat"
  type         = "slack"
  labels       = { channel_name = var.chat_channel }

  sensitive_labels {
    auth_token = var.chat_auth_token
  }
}

locals {
  page_channels   = concat([for c in google_monitoring_notification_channel.page_email : c.id], [google_monitoring_notification_channel.pages_topic.id, google_monitoring_notification_channel.alert_history.id], [google_monitoring_notification_channel.pages_chat.id])
  ticket_channels = concat([for c in google_monitoring_notification_channel.ticket_email : c.id], [google_monitoring_notification_channel.tickets_topic.id, google_monitoring_notification_channel.alert_history.id])
}

# Every notification of an alert policy lands in a BigQuery table, so that the time of detection and the time of recovery of an incident are read from data and not from memory.
resource "google_bigquery_dataset" "alert_history" {
  project                     = var.project_id
  dataset_id                  = replace("${var.name_prefix}_${var.environment}_alert_history", "-", "_")
  location                    = var.region
  default_table_expiration_ms = var.alarm_history_retention_days * 86400000
  labels                      = { environment = var.environment, owner = var.owner }
}

resource "google_bigquery_table" "incident_notifications" {
  project             = var.project_id
  dataset_id          = google_bigquery_dataset.alert_history.dataset_id
  table_id            = "incident_notifications"
  deletion_protection = false
  schema = jsonencode([
    { name = "subscription_name", type = "STRING", mode = "NULLABLE" },
    { name = "message_id", type = "STRING", mode = "NULLABLE" },
    { name = "publish_time", type = "TIMESTAMP", mode = "NULLABLE" },
    { name = "data", type = "STRING", mode = "NULLABLE" },
    { name = "attributes", type = "STRING", mode = "NULLABLE" },
  ])
}

resource "google_bigquery_table_iam_member" "pubsub_writer" {
  project    = var.project_id
  dataset_id = google_bigquery_dataset.alert_history.dataset_id
  table_id   = google_bigquery_table.incident_notifications.table_id
  role       = "roles/bigquery.dataEditor"
  member     = "serviceAccount:service-${data.google_project.this.number}@gcp-sa-pubsub.iam.gserviceaccount.com"
}

resource "google_pubsub_subscription" "alert_history" {
  project = var.project_id
  name    = "${var.name_prefix}-${var.environment}-sre-alert-history"
  topic   = google_pubsub_topic.alert_history.id

  bigquery_config {
    table          = "${var.project_id}.${google_bigquery_dataset.alert_history.dataset_id}.${google_bigquery_table.incident_notifications.table_id}"
    write_metadata = true
  }

  depends_on = [google_bigquery_table_iam_member.pubsub_writer]
}

