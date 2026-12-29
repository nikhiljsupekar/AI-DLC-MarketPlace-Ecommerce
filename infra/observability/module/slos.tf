# owner: SRE
resource "google_monitoring_custom_service" "api_entry" {
  project      = var.project_id
  service_id   = "api-entry-${var.environment}"
  display_name = "api-entry (${var.environment})"
}

resource "google_monitoring_slo" "api_entry_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.api_entry.service_id
  slo_id              = "availability"
  display_name        = "api-entry availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"apigateway.googleapis.com/proxy/request_count\" resource.type=\"apigateway.googleapis.com/Gateway\" metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"apigateway.googleapis.com/proxy/request_count\" resource.type=\"apigateway.googleapis.com/Gateway\""
    }
  }
}

resource "google_monitoring_slo" "api_entry_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.api_entry.service_id
  slo_id              = "latency"
  display_name        = "api-entry p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"serviceruntime.googleapis.com/api/request_latencies\" resource.type=\"api\""
      range {
        max = 1
      }
    }
  }
}

resource "google_monitoring_custom_service" "event_bus" {
  project      = var.project_id
  service_id   = "event-bus-${var.environment}"
  display_name = "event-bus (${var.environment})"
}

resource "google_monitoring_slo" "event_bus_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.event_bus.service_id
  slo_id              = "availability"
  display_name        = "event-bus availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"pubsub.googleapis.com/subscription/push_request_count\" resource.type=\"pubsub_subscription\" metric.labels.response_class!=\"ack\""
      total_service_filter = "metric.type=\"pubsub.googleapis.com/subscription/push_request_count\" resource.type=\"pubsub_subscription\""
    }
  }
}

resource "google_monitoring_custom_service" "identity_service" {
  project      = var.project_id
  service_id   = "identity-service-${var.environment}"
  display_name = "identity-service (${var.environment})"
}

resource "google_monitoring_slo" "identity_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.identity_service.service_id
  slo_id              = "availability"
  display_name        = "identity-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\" metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\""
    }
  }
}

resource "google_monitoring_custom_service" "image_store" {
  project      = var.project_id
  service_id   = "image-store-${var.environment}"
  display_name = "image-store (${var.environment})"
}

resource "google_monitoring_slo" "image_store_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.image_store.service_id
  slo_id              = "availability"
  display_name        = "image-store availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"loadbalancing.googleapis.com/https/request_count\" resource.type=\"https_lb_rule\" metric.labels.response_code_class=500"
      total_service_filter = "metric.type=\"loadbalancing.googleapis.com/https/request_count\" resource.type=\"https_lb_rule\""
    }
  }
}

resource "google_monitoring_slo" "image_store_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.image_store.service_id
  slo_id              = "latency"
  display_name        = "image-store p95 latency within 250 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"loadbalancing.googleapis.com/https/total_latencies\" resource.type=\"https_lb_rule\""
      range {
        max = 250
      }
    }
  }
}

resource "google_monitoring_custom_service" "marketplace_store" {
  project      = var.project_id
  service_id   = "marketplace-store-${var.environment}"
  display_name = "marketplace-store (${var.environment})"
}

resource "google_monitoring_slo" "marketplace_store_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.marketplace_store.service_id
  slo_id              = "availability"
  display_name        = "marketplace-store availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"firestore.googleapis.com/api/request_count\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\" metric.labels.response_code!=\"success\" metric.labels.response_code!=\"OK\""
      total_service_filter = "metric.type=\"firestore.googleapis.com/api/request_count\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\""
    }
  }
}

resource "google_monitoring_slo" "marketplace_store_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.marketplace_store.service_id
  slo_id              = "latency"
  display_name        = "marketplace-store p99 latency within 100 ms"
  goal                = 0.99
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"firestore.googleapis.com/api/request_latencies\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\""
      range {
        max = 0.1
      }
    }
  }
}

resource "google_monitoring_custom_service" "account_and_seller_service" {
  project      = var.project_id
  service_id   = "account-and-seller-service-${var.environment}"
  display_name = "account-and-seller-service (${var.environment})"
}

resource "google_monitoring_slo" "account_and_seller_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.account_and_seller_service.service_id
  slo_id              = "availability"
  display_name        = "account-and-seller-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "account_and_seller_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.account_and_seller_service.service_id
  slo_id              = "latency"
  display_name        = "account-and-seller-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "audit_and_insight_service" {
  project      = var.project_id
  service_id   = "audit-and-insight-service-${var.environment}"
  display_name = "audit-and-insight-service (${var.environment})"
}

resource "google_monitoring_slo" "audit_and_insight_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.audit_and_insight_service.service_id
  slo_id              = "availability"
  display_name        = "audit-and-insight-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "audit_and_insight_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.audit_and_insight_service.service_id
  slo_id              = "latency"
  display_name        = "audit-and-insight-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "catalogue_service" {
  project      = var.project_id
  service_id   = "catalogue-service-${var.environment}"
  display_name = "catalogue-service (${var.environment})"
}

resource "google_monitoring_slo" "catalogue_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.catalogue_service.service_id
  slo_id              = "availability"
  display_name        = "catalogue-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "catalogue_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.catalogue_service.service_id
  slo_id              = "latency"
  display_name        = "catalogue-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "discovery_service" {
  project      = var.project_id
  service_id   = "discovery-service-${var.environment}"
  display_name = "discovery-service (${var.environment})"
}

resource "google_monitoring_slo" "discovery_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.discovery_service.service_id
  slo_id              = "availability"
  display_name        = "discovery-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "discovery_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.discovery_service.service_id
  slo_id              = "latency"
  display_name        = "discovery-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "inventory_service" {
  project      = var.project_id
  service_id   = "inventory-service-${var.environment}"
  display_name = "inventory-service (${var.environment})"
}

resource "google_monitoring_slo" "inventory_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.inventory_service.service_id
  slo_id              = "availability"
  display_name        = "inventory-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "inventory_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.inventory_service.service_id
  slo_id              = "latency"
  display_name        = "inventory-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "notification_service" {
  project      = var.project_id
  service_id   = "notification-service-${var.environment}"
  display_name = "notification-service (${var.environment})"
}

resource "google_monitoring_slo" "notification_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.notification_service.service_id
  slo_id              = "availability"
  display_name        = "notification-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "notification_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.notification_service.service_id
  slo_id              = "latency"
  display_name        = "notification-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "ordering_service" {
  project      = var.project_id
  service_id   = "ordering-service-${var.environment}"
  display_name = "ordering-service (${var.environment})"
}

resource "google_monitoring_slo" "ordering_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.ordering_service.service_id
  slo_id              = "availability"
  display_name        = "ordering-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "ordering_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.ordering_service.service_id
  slo_id              = "latency"
  display_name        = "ordering-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "payment_service" {
  project      = var.project_id
  service_id   = "payment-service-${var.environment}"
  display_name = "payment-service (${var.environment})"
}

resource "google_monitoring_slo" "payment_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.payment_service.service_id
  slo_id              = "availability"
  display_name        = "payment-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "payment_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.payment_service.service_id
  slo_id              = "latency"
  display_name        = "payment-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "reputation_service" {
  project      = var.project_id
  service_id   = "reputation-service-${var.environment}"
  display_name = "reputation-service (${var.environment})"
}

resource "google_monitoring_slo" "reputation_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.reputation_service.service_id
  slo_id              = "availability"
  display_name        = "reputation-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "reputation_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.reputation_service.service_id
  slo_id              = "latency"
  display_name        = "reputation-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "returns_and_disputes_service" {
  project      = var.project_id
  service_id   = "returns-and-disputes-service-${var.environment}"
  display_name = "returns-and-disputes-service (${var.environment})"
}

resource "google_monitoring_slo" "returns_and_disputes_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.returns_and_disputes_service.service_id
  slo_id              = "availability"
  display_name        = "returns-and-disputes-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "returns_and_disputes_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.returns_and_disputes_service.service_id
  slo_id              = "latency"
  display_name        = "returns-and-disputes-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "settlement_service" {
  project      = var.project_id
  service_id   = "settlement-service-${var.environment}"
  display_name = "settlement-service (${var.environment})"
}

resource "google_monitoring_slo" "settlement_service_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.settlement_service.service_id
  slo_id              = "availability"
  display_name        = "settlement-service availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "settlement_service_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.settlement_service.service_id
  slo_id              = "latency"
  display_name        = "settlement-service p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "console_web" {
  project      = var.project_id
  service_id   = "console-web-${var.environment}"
  display_name = "console-web (${var.environment})"
}

resource "google_monitoring_slo" "console_web_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.console_web.service_id
  slo_id              = "availability"
  display_name        = "console-web availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "console_web_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.console_web.service_id
  slo_id              = "latency"
  display_name        = "console-web p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

resource "google_monitoring_custom_service" "storefront_web" {
  project      = var.project_id
  service_id   = "storefront-web-${var.environment}"
  display_name = "storefront-web (${var.environment})"
}

resource "google_monitoring_slo" "storefront_web_availability" {
  project             = var.project_id
  service             = google_monitoring_custom_service.storefront_web.service_id
  slo_id              = "availability"
  display_name        = "storefront-web availability 99.9%"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\") metric.labels.response_code_class=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
    }
  }
}

resource "google_monitoring_slo" "storefront_web_latency" {
  project             = var.project_id
  service             = google_monitoring_custom_service.storefront_web.service_id
  slo_id              = "latency"
  display_name        = "storefront-web p95 latency within 1000 ms"
  goal                = 0.95
  rolling_period_days = 30

  request_based_sli {
    distribution_cut {
      distribution_filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
      range {
        max = 1000
      }
    }
  }
}

