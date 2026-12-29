# owner: SRE
output "pages_topic_id" {
  value = google_pubsub_topic.pages.id
}

output "tickets_topic_id" {
  value = google_pubsub_topic.tickets.id
}

output "dashboard_id" {
  value = google_monitoring_dashboard.operations.id
}

output "alert_history_table" {
  value = "${google_bigquery_dataset.alert_history.dataset_id}.${google_bigquery_table.incident_notifications.table_id}"
}
