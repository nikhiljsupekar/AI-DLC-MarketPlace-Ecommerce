# owner: SRE
resource "google_logging_metric" "account_and_seller_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_account_and_seller_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.account_and_seller_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "audit_and_insight_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_audit_and_insight_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.audit_and_insight_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "catalogue_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_catalogue_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.catalogue_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "discovery_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_discovery_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.discovery_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "inventory_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_inventory_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.inventory_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "notification_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_notification_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.notification_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "ordering_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_ordering_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.ordering_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "payment_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_payment_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.payment_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "reputation_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_reputation_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.reputation_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "returns_and_disputes_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_returns_and_disputes_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.returns_and_disputes_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "settlement_service_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_settlement_service_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.settlement_service}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "console_web_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_console_web_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.console_web}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

resource "google_logging_metric" "storefront_web_error_logs" {
  project = var.project_id
  name    = "sre_${var.environment}_storefront_web_error_logs"
  filter  = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=~\"^${local.storefront_web}\" AND severity>=ERROR"

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
  }
}

