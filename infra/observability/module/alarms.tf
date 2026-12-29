# owner: SRE
# ---------------------------------------------------------------- api-entry

# service: api-entry
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "api_entry_api_latency" {
  project      = var.project_id
  display_name = "${var.environment} api-entry api_entry_api_latency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "api-entry", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of the api-entry API is above 1000 ms. Cloud Monitoring shows API latency up to 31 minutes late, so this is a ticket and the burn-rate policies page. Runbook: docs/sre/runbooks/api_entry_api_latency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "API latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"serviceruntime.googleapis.com/api/request_latencies\" resource.type=\"api\""
      comparison      = "COMPARISON_GT"
      threshold_value = 1
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: api-entry
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "api_entry_api_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} api-entry api_entry_api_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "api-entry", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached the api-entry gateway for 10 minutes. Runbook: docs/sre/runbooks/api_entry_api_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"apigateway.googleapis.com/proxy/request_count\" resource.type=\"apigateway.googleapis.com/Gateway\""
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: api-entry
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "api_entry_api_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} api-entry api_entry_api_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "api-entry", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests to the api-entry gateway fail with a server error. Runbook: docs/sre/runbooks/api_entry_api_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"apigateway.googleapis.com/proxy/request_count\" resource.type=\"apigateway.googleapis.com/Gateway\" metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"apigateway.googleapis.com/proxy/request_count\" resource.type=\"apigateway.googleapis.com/Gateway\""
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: api-entry
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "api_entry_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} api-entry api_entry_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "api-entry", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of api-entry burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/api_entry_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.api_entry_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.api_entry_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: api-entry
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "api_entry_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} api-entry api_entry_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "api-entry", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of api-entry burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/api_entry_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.api_entry_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.api_entry_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: api-entry
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "api_entry_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} api-entry api_entry_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "api-entry", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of api-entry burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/api_entry_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.api_entry_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.api_entry_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- event-bus

# service: event-bus
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "event_bus_latency" {
  project      = var.project_id
  display_name = "${var.environment} event-bus event_bus_latency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "event-bus", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 push delivery latency of event-bus is above 4 seconds, 80% of its limit of 5 seconds. Runbook: docs/sre/runbooks/event_bus_latency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Push latency above 4 seconds"
    condition_threshold {
      filter          = "metric.type=\"pubsub.googleapis.com/subscription/push_request_latencies\" resource.type=\"pubsub_subscription\""
      comparison      = "COMPARISON_GT"
      threshold_value = 4000000
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: event-bus
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "event_bus_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} event-bus event_bus_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "event-bus", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No message was pushed by event-bus for 10 minutes. Runbook: docs/sre/runbooks/event_bus_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"pubsub.googleapis.com/subscription/push_request_count\" resource.type=\"pubsub_subscription\""
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: event-bus
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "event_bus_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} event-bus event_bus_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "event-bus", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the push deliveries of event-bus fail. Runbook: docs/sre/runbooks/event_bus_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"pubsub.googleapis.com/subscription/push_request_count\" resource.type=\"pubsub_subscription\" metric.labels.response_class!=\"ack\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"pubsub.googleapis.com/subscription/push_request_count\" resource.type=\"pubsub_subscription\""
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: event-bus
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "event_bus_backlog" {
  project      = var.project_id
  display_name = "${var.environment} event-bus event_bus_backlog"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "event-bus", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The oldest unacknowledged message of event-bus is older than 10 minutes. Runbook: docs/sre/runbooks/event_bus_backlog.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Oldest unacknowledged message above 600 seconds"
    condition_threshold {
      filter          = "metric.type=\"pubsub.googleapis.com/subscription/oldest_unacked_message_age\" resource.type=\"pubsub_subscription\""
      comparison      = "COMPARISON_GT"
      threshold_value = 600
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: event-bus
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "event_bus_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} event-bus event_bus_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "event-bus", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of event-bus burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/event_bus_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.event_bus_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.event_bus_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: event-bus
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "event_bus_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} event-bus event_bus_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "event-bus", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of event-bus burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/event_bus_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.event_bus_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.event_bus_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: event-bus
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "event_bus_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} event-bus event_bus_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "event-bus", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of event-bus burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/event_bus_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.event_bus_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.event_bus_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- identity-service

# service: identity-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "identity_service_signin_latency" {
  project      = var.project_id
  display_name = "${var.environment} identity-service identity_service_signin_latency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "identity-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of the sign-in API of identity-service is above 2 seconds (a starting value; consumed API metrics can be 31 minutes late). Runbook: docs/sre/runbooks/identity_service_signin_latency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Sign-in latency above 2 seconds"
    condition_threshold {
      filter          = "metric.type=\"serviceruntime.googleapis.com/api/request_latencies\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\""
      comparison      = "COMPARISON_GT"
      threshold_value = 2
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: identity-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "identity_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} identity-service identity_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "identity-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No sign-in request was counted for identity-service in 10 minutes. Runbook: docs/sre/runbooks/identity_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\""
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: identity-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "identity_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} identity-service identity_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "identity-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the sign-in requests of identity-service fail with a server error. Runbook: docs/sre/runbooks/identity_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\" metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\""
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: identity-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "identity_service_signin_quota" {
  project      = var.project_id
  display_name = "${var.environment} identity-service identity_service_signin_quota"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "identity-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "Sign-ins of identity-service exceed the free daily quota of Identity Platform. Runbook: docs/sre/runbooks/identity_service_signin_quota.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Sign-ins above the free quota"
    condition_threshold {
      filter          = "metric.type=\"identitytoolkit.googleapis.com/quota/free_daily_signin/exceeded\" resource.type=\"identitytoolkit_project\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0
      duration        = "60s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: identity-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "identity_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} identity-service identity_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "identity-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of identity-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/identity_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.identity_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.identity_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: identity-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "identity_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} identity-service identity_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "identity-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of identity-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/identity_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.identity_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.identity_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: identity-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "identity_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} identity-service identity_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "identity-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of identity-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/identity_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.identity_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.identity_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- image-store

# service: image-store
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "image_store_lb_latency" {
  project      = var.project_id
  display_name = "${var.environment} image-store image_store_lb_latency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "image-store", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 total latency of the image-store load balancer is above 250 ms. Runbook: docs/sre/runbooks/image_store_lb_latency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Total latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"loadbalancing.googleapis.com/https/total_latencies\" resource.type=\"https_lb_rule\""
      comparison      = "COMPARISON_GT"
      threshold_value = 250
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: image-store
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "image_store_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} image-store image_store_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "image-store", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached the image-store load balancer for 10 minutes. Runbook: docs/sre/runbooks/image_store_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"loadbalancing.googleapis.com/https/request_count\" resource.type=\"https_lb_rule\""
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: image-store
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "image_store_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} image-store image_store_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "image-store", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests to image-store fail with a server error. Runbook: docs/sre/runbooks/image_store_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"loadbalancing.googleapis.com/https/request_count\" resource.type=\"https_lb_rule\" metric.labels.response_code_class=500"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"loadbalancing.googleapis.com/https/request_count\" resource.type=\"https_lb_rule\""
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: image-store
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "image_store_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} image-store image_store_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "image-store", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of image-store burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/image_store_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.image_store_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.image_store_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: image-store
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "image_store_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} image-store image_store_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "image-store", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of image-store burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/image_store_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.image_store_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.image_store_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: image-store
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "image_store_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} image-store image_store_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "image-store", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of image-store burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/image_store_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.image_store_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.image_store_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- marketplace-store

# service: marketplace-store
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "marketplace_store_latency_p99" {
  project      = var.project_id
  display_name = "${var.environment} marketplace-store marketplace_store_latency_p99"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "marketplace-store", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p99 latency of requests to marketplace-store is above 100 ms. Runbook: docs/sre/runbooks/marketplace_store_latency_p99.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"firestore.googleapis.com/api/request_latencies\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.1
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: marketplace-store
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "marketplace_store_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} marketplace-store marketplace_store_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "marketplace-store", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached the marketplace-store database for 10 minutes. Runbook: docs/sre/runbooks/marketplace_store_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"firestore.googleapis.com/api/request_count\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\""
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: marketplace-store
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "marketplace_store_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} marketplace-store marketplace_store_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "marketplace-store", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests to the marketplace-store database fail. Runbook: docs/sre/runbooks/marketplace_store_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"firestore.googleapis.com/api/request_count\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\" metric.labels.response_code!=\"success\" metric.labels.response_code!=\"OK\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"firestore.googleapis.com/api/request_count\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\""
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: marketplace-store
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "marketplace_store_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} marketplace-store marketplace_store_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "marketplace-store", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of marketplace-store burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/marketplace_store_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.marketplace_store_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.marketplace_store_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: marketplace-store
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "marketplace_store_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} marketplace-store marketplace_store_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "marketplace-store", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of marketplace-store burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/marketplace_store_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.marketplace_store_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.marketplace_store_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: marketplace-store
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "marketplace_store_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} marketplace-store marketplace_store_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "marketplace-store", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of marketplace-store burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/marketplace_store_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.marketplace_store_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.marketplace_store_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- account-and-seller-service

# service: account-and-seller-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of account-and-seller-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/account_and_seller_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: account-and-seller-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached account-and-seller-service for 10 minutes. Runbook: docs/sre/runbooks/account_and_seller_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: account-and-seller-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of account-and-seller-service fail with a server error. Runbook: docs/sre/runbooks/account_and_seller_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: account-and-seller-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of account-and-seller-service is above 80%. Runbook: docs/sre/runbooks/account_and_seller_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: account-and-seller-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of account-and-seller-service is above 80%. Runbook: docs/sre/runbooks/account_and_seller_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: account-and-seller-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of account-and-seller-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/account_and_seller_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: account-and-seller-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "account-and-seller-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/account_and_seller_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: account-and-seller-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "account_and_seller_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of account-and-seller-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/account_and_seller_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.account_and_seller_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.account_and_seller_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: account-and-seller-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "account_and_seller_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of account-and-seller-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/account_and_seller_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.account_and_seller_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.account_and_seller_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: account-and-seller-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "account_and_seller_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} account-and-seller-service account_and_seller_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "account-and-seller-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of account-and-seller-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/account_and_seller_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.account_and_seller_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.account_and_seller_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- audit-and-insight-service

# service: audit-and-insight-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of audit-and-insight-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/audit_and_insight_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: audit-and-insight-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached audit-and-insight-service for 10 minutes. Runbook: docs/sre/runbooks/audit_and_insight_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: audit-and-insight-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of audit-and-insight-service fail with a server error. Runbook: docs/sre/runbooks/audit_and_insight_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: audit-and-insight-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of audit-and-insight-service is above 80%. Runbook: docs/sre/runbooks/audit_and_insight_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: audit-and-insight-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of audit-and-insight-service is above 80%. Runbook: docs/sre/runbooks/audit_and_insight_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: audit-and-insight-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of audit-and-insight-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/audit_and_insight_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: audit-and-insight-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "audit-and-insight-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/audit_and_insight_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: audit-and-insight-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "audit_and_insight_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of audit-and-insight-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/audit_and_insight_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.audit_and_insight_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.audit_and_insight_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: audit-and-insight-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "audit_and_insight_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of audit-and-insight-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/audit_and_insight_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.audit_and_insight_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.audit_and_insight_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: audit-and-insight-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "audit_and_insight_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} audit-and-insight-service audit_and_insight_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "audit-and-insight-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of audit-and-insight-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/audit_and_insight_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.audit_and_insight_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.audit_and_insight_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- catalogue-service

# service: catalogue-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of catalogue-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/catalogue_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: catalogue-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached catalogue-service for 10 minutes. Runbook: docs/sre/runbooks/catalogue_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: catalogue-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of catalogue-service fail with a server error. Runbook: docs/sre/runbooks/catalogue_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: catalogue-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of catalogue-service is above 80%. Runbook: docs/sre/runbooks/catalogue_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: catalogue-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of catalogue-service is above 80%. Runbook: docs/sre/runbooks/catalogue_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: catalogue-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of catalogue-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/catalogue_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: catalogue-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "catalogue-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/catalogue_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: catalogue-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "catalogue_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of catalogue-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/catalogue_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.catalogue_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.catalogue_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: catalogue-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "catalogue_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of catalogue-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/catalogue_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.catalogue_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.catalogue_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: catalogue-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "catalogue_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} catalogue-service catalogue_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "catalogue-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of catalogue-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/catalogue_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.catalogue_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.catalogue_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- discovery-service

# service: discovery-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of discovery-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/discovery_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: discovery-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached discovery-service for 10 minutes. Runbook: docs/sre/runbooks/discovery_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: discovery-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of discovery-service fail with a server error. Runbook: docs/sre/runbooks/discovery_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: discovery-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of discovery-service is above 80%. Runbook: docs/sre/runbooks/discovery_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: discovery-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of discovery-service is above 80%. Runbook: docs/sre/runbooks/discovery_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: discovery-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of discovery-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/discovery_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: discovery-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "discovery-service runs 16 or more instances, 80% of its limit of 20. Runbook: docs/sre/runbooks/discovery_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 15
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: discovery-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "discovery_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of discovery-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/discovery_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.discovery_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.discovery_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: discovery-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "discovery_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of discovery-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/discovery_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.discovery_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.discovery_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: discovery-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "discovery_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} discovery-service discovery_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "discovery-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of discovery-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/discovery_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.discovery_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.discovery_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- inventory-service

# service: inventory-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of inventory-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/inventory_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: inventory-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached inventory-service for 10 minutes. Runbook: docs/sre/runbooks/inventory_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: inventory-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of inventory-service fail with a server error. Runbook: docs/sre/runbooks/inventory_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: inventory-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of inventory-service is above 80%. Runbook: docs/sre/runbooks/inventory_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: inventory-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of inventory-service is above 80%. Runbook: docs/sre/runbooks/inventory_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: inventory-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of inventory-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/inventory_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: inventory-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "inventory-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/inventory_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: inventory-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "inventory_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of inventory-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/inventory_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.inventory_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.inventory_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: inventory-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "inventory_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of inventory-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/inventory_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.inventory_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.inventory_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: inventory-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "inventory_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} inventory-service inventory_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "inventory-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of inventory-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/inventory_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.inventory_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.inventory_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- notification-service

# service: notification-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of notification-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/notification_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: notification-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached notification-service for 10 minutes. Runbook: docs/sre/runbooks/notification_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: notification-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of notification-service fail with a server error. Runbook: docs/sre/runbooks/notification_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: notification-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of notification-service is above 80%. Runbook: docs/sre/runbooks/notification_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: notification-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of notification-service is above 80%. Runbook: docs/sre/runbooks/notification_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: notification-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of notification-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/notification_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: notification-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "notification-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/notification_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: notification-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "notification_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of notification-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/notification_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.notification_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.notification_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: notification-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "notification_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of notification-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/notification_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.notification_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.notification_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: notification-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "notification_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} notification-service notification_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "notification-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of notification-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/notification_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.notification_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.notification_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- ordering-service

# service: ordering-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of ordering-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/ordering_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: ordering-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached ordering-service for 10 minutes. Runbook: docs/sre/runbooks/ordering_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: ordering-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of ordering-service fail with a server error. Runbook: docs/sre/runbooks/ordering_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: ordering-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of ordering-service is above 80%. Runbook: docs/sre/runbooks/ordering_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: ordering-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of ordering-service is above 80%. Runbook: docs/sre/runbooks/ordering_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: ordering-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of ordering-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/ordering_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: ordering-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "ordering-service runs 16 or more instances, 80% of its limit of 20. Runbook: docs/sre/runbooks/ordering_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 15
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: ordering-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "ordering_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of ordering-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/ordering_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.ordering_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.ordering_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: ordering-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "ordering_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of ordering-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/ordering_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.ordering_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.ordering_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: ordering-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "ordering_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} ordering-service ordering_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "ordering-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of ordering-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/ordering_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.ordering_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.ordering_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- payment-service

# service: payment-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of payment-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/payment_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: payment-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached payment-service for 10 minutes. Runbook: docs/sre/runbooks/payment_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: payment-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of payment-service fail with a server error. Runbook: docs/sre/runbooks/payment_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: payment-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of payment-service is above 80%. Runbook: docs/sre/runbooks/payment_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: payment-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of payment-service is above 80%. Runbook: docs/sre/runbooks/payment_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: payment-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of payment-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/payment_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: payment-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "payment-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/payment_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: payment-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "payment_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of payment-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/payment_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.payment_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.payment_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: payment-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "payment_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of payment-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/payment_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.payment_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.payment_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: payment-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "payment_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} payment-service payment_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "payment-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of payment-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/payment_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.payment_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.payment_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- reputation-service

# service: reputation-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of reputation-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/reputation_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: reputation-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached reputation-service for 10 minutes. Runbook: docs/sre/runbooks/reputation_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: reputation-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of reputation-service fail with a server error. Runbook: docs/sre/runbooks/reputation_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: reputation-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of reputation-service is above 80%. Runbook: docs/sre/runbooks/reputation_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: reputation-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of reputation-service is above 80%. Runbook: docs/sre/runbooks/reputation_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: reputation-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of reputation-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/reputation_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: reputation-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "reputation-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/reputation_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: reputation-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "reputation_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of reputation-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/reputation_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.reputation_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.reputation_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: reputation-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "reputation_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of reputation-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/reputation_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.reputation_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.reputation_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: reputation-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "reputation_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} reputation-service reputation_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "reputation-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of reputation-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/reputation_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.reputation_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.reputation_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- returns-and-disputes-service

# service: returns-and-disputes-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of returns-and-disputes-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/returns_and_disputes_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: returns-and-disputes-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached returns-and-disputes-service for 10 minutes. Runbook: docs/sre/runbooks/returns_and_disputes_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: returns-and-disputes-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of returns-and-disputes-service fail with a server error. Runbook: docs/sre/runbooks/returns_and_disputes_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: returns-and-disputes-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of returns-and-disputes-service is above 80%. Runbook: docs/sre/runbooks/returns_and_disputes_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: returns-and-disputes-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of returns-and-disputes-service is above 80%. Runbook: docs/sre/runbooks/returns_and_disputes_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: returns-and-disputes-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of returns-and-disputes-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/returns_and_disputes_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: returns-and-disputes-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "returns-and-disputes-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/returns_and_disputes_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: returns-and-disputes-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "returns_and_disputes_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of returns-and-disputes-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/returns_and_disputes_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.returns_and_disputes_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.returns_and_disputes_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: returns-and-disputes-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "returns_and_disputes_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of returns-and-disputes-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/returns_and_disputes_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.returns_and_disputes_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.returns_and_disputes_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: returns-and-disputes-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "returns_and_disputes_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} returns-and-disputes-service returns_and_disputes_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "returns-and-disputes-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of returns-and-disputes-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/returns_and_disputes_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.returns_and_disputes_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.returns_and_disputes_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- settlement-service

# service: settlement-service
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of settlement-service is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/settlement_service_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: settlement-service
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached settlement-service for 10 minutes. Runbook: docs/sre/runbooks/settlement_service_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: settlement-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of settlement-service fail with a server error. Runbook: docs/sre/runbooks/settlement_service_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: settlement-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_cpu" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of settlement-service is above 80%. Runbook: docs/sre/runbooks/settlement_service_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: settlement-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_memory" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of settlement-service is above 80%. Runbook: docs/sre/runbooks/settlement_service_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: settlement-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of settlement-service serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/settlement_service_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: settlement-service
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_instances" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "settlement-service runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/settlement_service_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: settlement-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "settlement_service_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of settlement-service burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/settlement_service_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.settlement_service_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.settlement_service_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: settlement-service
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "settlement_service_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of settlement-service burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/settlement_service_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.settlement_service_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.settlement_service_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: settlement-service
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "settlement_service_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} settlement-service settlement_service_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "settlement-service", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of settlement-service burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/settlement_service_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.settlement_service_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.settlement_service_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- console-web

# service: console-web
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of console-web is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/console_web_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: console-web
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached console-web for 10 minutes. Runbook: docs/sre/runbooks/console_web_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: console-web
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of console-web fail with a server error. Runbook: docs/sre/runbooks/console_web_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: console-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_cpu" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of console-web is above 80%. Runbook: docs/sre/runbooks/console_web_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: console-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_memory" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of console-web is above 80%. Runbook: docs/sre/runbooks/console_web_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: console-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of console-web serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/console_web_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: console-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_instances" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "console-web runs 2 or more instances, 80% of its limit of 3. Runbook: docs/sre/runbooks/console_web_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 1
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: console-web
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "console_web_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of console-web burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/console_web_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.console_web_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.console_web_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: console-web
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "console_web_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of console-web burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/console_web_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.console_web_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.console_web_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: console-web
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "console_web_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} console-web console_web_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "console-web", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of console-web burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/console_web_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.console_web_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.console_web_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# ---------------------------------------------------------------- storefront-web

# service: storefront-web
# signal: latency
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_latency_p95" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_latency_p95"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "latency", severity = "ticket" }

  documentation {
    content   = "The p95 latency of storefront-web is above 800 ms, 80% of its latency limit. Runbook: docs/sre/runbooks/storefront_web_latency_p95.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "p95 request latency above the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 800
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: storefront-web
# signal: traffic
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_traffic_absent" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_traffic_absent"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "traffic", severity = "ticket" }

  documentation {
    content   = "No request reached storefront-web for 10 minutes. Runbook: docs/sre/runbooks/storefront_web_traffic_absent.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "No request was counted"
    condition_absent {
      filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
      duration = "600s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: storefront-web
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_error_rate" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_error_rate"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "errors", severity = "ticket" }

  documentation {
    content   = "At least 1% of the requests of storefront-web fail with a server error. Runbook: docs/sre/runbooks/storefront_web_error_rate.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "The share of failed requests is above 1%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0.01
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      denominator_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
      denominator_aggregations {
        alignment_period    = "60s"
        per_series_aligner  = "ALIGN_SUM"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: storefront-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_cpu" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_cpu"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 CPU utilisation of the instances of storefront-web is above 80%. Runbook: docs/sre/runbooks/storefront_web_cpu.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "CPU utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: storefront-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_memory" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_memory"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The p95 memory utilisation of the instances of storefront-web is above 80%. Runbook: docs/sre/runbooks/storefront_web_memory.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Memory utilisation above 80%"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.8
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_95"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: storefront-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_concurrency" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_concurrency"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "The busiest instance of storefront-web serves 64 or more requests at once, 80% of its concurrency of 80. Runbook: docs/sre/runbooks/storefront_web_concurrency.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Concurrent requests at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 63
      duration        = "180s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_PERCENTILE_99"
        cross_series_reducer = "REDUCE_MAX"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: storefront-web
# signal: saturation
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_instances" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_instances"
  combiner     = "OR"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "saturation", severity = "ticket" }

  documentation {
    content   = "storefront-web runs 8 or more instances, 80% of its limit of 10. Runbook: docs/sre/runbooks/storefront_web_instances.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Active instances at 80% of the limit"
    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\") metric.labels.state=\"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "300s"
      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

# service: storefront-web
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "storefront_web_slo_page_fast" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_slo_page_fast"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of storefront-web burns 14.4 times too fast over 1 hour and 5 minutes, which is 2% of the 30-day budget; the share of failed requests is at least 1.44%. Runbook: docs/sre/runbooks/storefront_web_slo_page_fast.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 1 hour"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.storefront_web_availability.name}\", \"3600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 5 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.storefront_web_availability.name}\", \"300s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 14.4
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: storefront-web
# signal: errors
# severity: page
resource "google_monitoring_alert_policy" "storefront_web_slo_page_slow" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_slo_page_slow"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "errors", severity = "page" }

  documentation {
    content   = "The error budget of storefront-web burns 6 times too fast over 6 hours and 30 minutes, which is 5% of the 30-day budget; the share of failed requests is at least 0.6%. Runbook: docs/sre/runbooks/storefront_web_slo_page_slow.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 6 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.storefront_web_availability.name}\", \"21600s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 30 minutes"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.storefront_web_availability.name}\", \"1800s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 6
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.page_channels
}

# service: storefront-web
# signal: errors
# severity: ticket
resource "google_monitoring_alert_policy" "storefront_web_slo_ticket" {
  project      = var.project_id
  display_name = "${var.environment} storefront-web storefront_web_slo_ticket"
  combiner     = "AND"
  enabled      = true
  user_labels  = { environment = var.environment, service = "storefront-web", signal = "errors", severity = "ticket" }

  documentation {
    content   = "The error budget of storefront-web burns 3 times too fast over 24 hours and 2 hours, which is 10% of the 30-day budget; the share of failed requests is at least 0.3%. Runbook: docs/sre/runbooks/storefront_web_slo_ticket.md"
    mime_type = "text/markdown"
  }

  conditions {
    display_name = "Burn rate over 24 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.storefront_web_availability.name}\", \"86400s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  conditions {
    display_name = "Burn rate over 2 hours"
    condition_threshold {
      filter          = "select_slo_burn_rate(\"${google_monitoring_slo.storefront_web_availability.name}\", \"7200s\")"
      comparison      = "COMPARISON_GT"
      threshold_value = 3
      duration        = "0s"
      trigger {
        count = 1
      }
    }
  }

  alert_strategy {
    auto_close = "1800s"
  }

  notification_channels = local.ticket_channels
}

