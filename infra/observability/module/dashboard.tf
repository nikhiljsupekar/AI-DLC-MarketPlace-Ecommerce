# owner: SRE
resource "google_monitoring_dashboard" "operations" {
  project = var.project_id
  dashboard_json = jsonencode({
    displayName = "${var.name_prefix}-${var.environment}-operations"
    mosaicLayout = {
      columns = 12
      tiles = [
      {
        xPos   = 0
        yPos   = 0
        width  = 6
        height = 4
        widget = {
          title = "api-entry latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"serviceruntime.googleapis.com/api/request_latencies\" resource.type=\"api\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 0
        width  = 6
        height = 4
        widget = {
          title = "api-entry traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"apigateway.googleapis.com/proxy/request_count\" resource.type=\"apigateway.googleapis.com/Gateway\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"api\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 4
        width  = 6
        height = 4
        widget = {
          title = "api-entry errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"apigateway.googleapis.com/proxy/request_count\" resource.type=\"apigateway.googleapis.com/Gateway\" metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"api\" metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 4
        width  = 6
        height = 4
        widget = {
          title = "event-bus latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"pubsub.googleapis.com/subscription/push_request_latencies\" resource.type=\"pubsub_subscription\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 8
        width  = 6
        height = 4
        widget = {
          title = "event-bus traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"pubsub.googleapis.com/subscription/push_request_count\" resource.type=\"pubsub_subscription\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 8
        width  = 6
        height = 4
        widget = {
          title = "event-bus errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"pubsub.googleapis.com/subscription/push_request_count\" resource.type=\"pubsub_subscription\" metric.labels.response_class!=\"ack\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 12
        width  = 6
        height = 4
        widget = {
          title = "event-bus saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"pubsub.googleapis.com/subscription/oldest_unacked_message_age\" resource.type=\"pubsub_subscription\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"pubsub.googleapis.com/subscription/num_undelivered_messages\" resource.type=\"pubsub_subscription\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 12
        width  = 6
        height = 4
        widget = {
          title = "identity-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"serviceruntime.googleapis.com/api/request_latencies\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 16
        width  = 6
        height = 4
        widget = {
          title = "identity-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 16
        width  = 6
        height = 4
        widget = {
          title = "identity-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"serviceruntime.googleapis.com/api/request_count\" resource.type=\"consumed_api\" resource.labels.service=\"identitytoolkit.googleapis.com\" metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 20
        width  = 6
        height = 4
        widget = {
          title = "identity-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"identitytoolkit.googleapis.com/quota/free_daily_signin/exceeded\" resource.type=\"identitytoolkit_project\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_SUM"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 20
        width  = 6
        height = 4
        widget = {
          title = "image-store latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"loadbalancing.googleapis.com/https/total_latencies\" resource.type=\"https_lb_rule\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 24
        width  = 6
        height = 4
        widget = {
          title = "image-store traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"loadbalancing.googleapis.com/https/request_count\" resource.type=\"https_lb_rule\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 24
        width  = 6
        height = 4
        widget = {
          title = "image-store errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"loadbalancing.googleapis.com/https/request_count\" resource.type=\"https_lb_rule\" metric.labels.response_code_class=500"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 28
        width  = 6
        height = 4
        widget = {
          title = "marketplace-store latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"firestore.googleapis.com/api/request_latencies\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 28
        width  = 6
        height = 4
        widget = {
          title = "marketplace-store traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"firestore.googleapis.com/api/request_count\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 32
        width  = 6
        height = 4
        widget = {
          title = "marketplace-store errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"firestore.googleapis.com/api/request_count\" resource.type=\"firestore.googleapis.com/Database\" resource.labels.database_id=\"${local.marketplace_store_database}\" metric.labels.response_code!=\"success\" metric.labels.response_code!=\"OK\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 32
        width  = 6
        height = 4
        widget = {
          title = "account-and-seller-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 36
        width  = 6
        height = 4
        widget = {
          title = "account-and-seller-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 36
        width  = 6
        height = 4
        widget = {
          title = "account-and-seller-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 40
        width  = 6
        height = 4
        widget = {
          title = "account-and-seller-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.account_and_seller_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 40
        width  = 6
        height = 4
        widget = {
          title = "audit-and-insight-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 44
        width  = 6
        height = 4
        widget = {
          title = "audit-and-insight-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 44
        width  = 6
        height = 4
        widget = {
          title = "audit-and-insight-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 48
        width  = 6
        height = 4
        widget = {
          title = "audit-and-insight-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.audit_and_insight_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 48
        width  = 6
        height = 4
        widget = {
          title = "catalogue-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 52
        width  = 6
        height = 4
        widget = {
          title = "catalogue-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 52
        width  = 6
        height = 4
        widget = {
          title = "catalogue-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 56
        width  = 6
        height = 4
        widget = {
          title = "catalogue-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.catalogue_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 56
        width  = 6
        height = 4
        widget = {
          title = "discovery-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 60
        width  = 6
        height = 4
        widget = {
          title = "discovery-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 60
        width  = 6
        height = 4
        widget = {
          title = "discovery-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 64
        width  = 6
        height = 4
        widget = {
          title = "discovery-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.discovery_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 64
        width  = 6
        height = 4
        widget = {
          title = "inventory-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 68
        width  = 6
        height = 4
        widget = {
          title = "inventory-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 68
        width  = 6
        height = 4
        widget = {
          title = "inventory-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 72
        width  = 6
        height = 4
        widget = {
          title = "inventory-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.inventory_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 72
        width  = 6
        height = 4
        widget = {
          title = "notification-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 76
        width  = 6
        height = 4
        widget = {
          title = "notification-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 76
        width  = 6
        height = 4
        widget = {
          title = "notification-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 80
        width  = 6
        height = 4
        widget = {
          title = "notification-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.notification_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 80
        width  = 6
        height = 4
        widget = {
          title = "ordering-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 84
        width  = 6
        height = 4
        widget = {
          title = "ordering-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 84
        width  = 6
        height = 4
        widget = {
          title = "ordering-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 88
        width  = 6
        height = 4
        widget = {
          title = "ordering-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.ordering_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 88
        width  = 6
        height = 4
        widget = {
          title = "payment-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 92
        width  = 6
        height = 4
        widget = {
          title = "payment-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 92
        width  = 6
        height = 4
        widget = {
          title = "payment-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 96
        width  = 6
        height = 4
        widget = {
          title = "payment-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.payment_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 96
        width  = 6
        height = 4
        widget = {
          title = "reputation-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 100
        width  = 6
        height = 4
        widget = {
          title = "reputation-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 100
        width  = 6
        height = 4
        widget = {
          title = "reputation-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 104
        width  = 6
        height = 4
        widget = {
          title = "reputation-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.reputation_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 104
        width  = 6
        height = 4
        widget = {
          title = "returns-and-disputes-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 108
        width  = 6
        height = 4
        widget = {
          title = "returns-and-disputes-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 108
        width  = 6
        height = 4
        widget = {
          title = "returns-and-disputes-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 112
        width  = 6
        height = 4
        widget = {
          title = "returns-and-disputes-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.returns_and_disputes_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 112
        width  = 6
        height = 4
        widget = {
          title = "settlement-service latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 116
        width  = 6
        height = 4
        widget = {
          title = "settlement-service traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 116
        width  = 6
        height = 4
        widget = {
          title = "settlement-service errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 120
        width  = 6
        height = 4
        widget = {
          title = "settlement-service saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.settlement_service}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 120
        width  = 6
        height = 4
        widget = {
          title = "console-web latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 124
        width  = 6
        height = 4
        widget = {
          title = "console-web traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 124
        width  = 6
        height = 4
        widget = {
          title = "console-web errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 128
        width  = 6
        height = 4
        widget = {
          title = "console-web saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.console_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 128
        width  = 6
        height = 4
        widget = {
          title = "storefront-web latency"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_latencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 132
        width  = 6
        height = 4
        widget = {
          title = "storefront-web traffic"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 6
        yPos   = 132
        width  = 6
        height = 4
        widget = {
          title = "storefront-web errors"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\") metric.labels.response_code_class=\"5xx\""
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_RATE"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      {
        xPos   = 0
        yPos   = 136
        width  = 6
        height = 4
        widget = {
          title = "storefront-web saturation"
          xyChart = {
            dataSets = [
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/cpu/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/memory/utilizations\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_95"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/max_request_concurrencies\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_PERCENTILE_99"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
              {
                plotType = "LINE"
                timeSeriesQuery = {
                  timeSeriesFilter = {
                    filter = "metric.type=\"run.googleapis.com/container/instance_count\" resource.type=\"cloud_run_revision\" resource.labels.service_name=monitoring.regex.full_match(\"${local.storefront_web}(-.*)?\")"
                    aggregation = {
                      alignmentPeriod    = "60s"
                      perSeriesAligner   = "ALIGN_MAX"
                      crossSeriesReducer = "REDUCE_SUM"
                    }
                  }
                }
              },
            ]
            yAxis = { scale = "LINEAR" }
          }
        }
      },
      ]
    }
  })
}
