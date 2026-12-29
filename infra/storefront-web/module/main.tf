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
  service = "storefront-web"
  name    = "${var.name_prefix}-${var.environment}-storefront-web"
  labels  = { environment = var.environment, owner = var.owner, service = "storefront-web" }
}

resource "google_service_account" "runtime" {
  project      = var.project_id
  account_id   = "sa-${var.environment}-sto"
  display_name = "${local.name} runtime"
}

# Release assets of the application (the build output is stored with each release); private.
resource "google_storage_bucket" "assets" {
  project                     = var.project_id
  name                        = "${local.name}-assets"
  location                    = var.region
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"
  force_destroy               = var.environment != "prod"
  labels                      = local.labels
}

# The static application, served by a container with the built assets; the API address is configuration of the environment, not part of the build.
resource "google_cloud_run_v2_service" "web" {
  project             = var.project_id
  name                = "${local.name}-web"
  location            = var.region
  ingress             = var.use_load_balancer ? "INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER" : "INGRESS_TRAFFIC_ALL"
  deletion_protection = var.environment == "prod"
  labels              = local.labels

  template {
    service_account                  = google_service_account.runtime.email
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
        name  = "API_BASE_URL"
        value = var.api_base_url
      }
      env {
        name  = "IDENTITY_BASE_URL"
        value = var.identity_base_url
      }
      env {
        name  = "IDENTITY_API_KEY"
        value = var.identity_api_key
      }
      env {
        name  = "CURRENCY"
        value = var.currency
      }
      env {
        name  = "CACHE_TTL_SECONDS"
        value = tostring(var.cache_ttl_seconds)
      }
    }
  }
}

# With the load balancer only it reaches the application and the public may call the load balancer; without it (dev) the public calls the Cloud Run address.
resource "google_cloud_run_v2_service_iam_member" "public" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.web.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_compute_region_network_endpoint_group" "web" {
  count = var.use_load_balancer ? 1 : 0

  project               = var.project_id
  name                  = local.name
  region                = var.region
  network_endpoint_type = "SERVERLESS"

  cloud_run {
    service = google_cloud_run_v2_service.web.name
  }
}

# Cloud CDN caches the static files at the edge for the planned number of seconds (0 switches the cache off).
resource "google_compute_backend_service" "web" {
  count = var.use_load_balancer ? 1 : 0

  project               = var.project_id
  name                  = local.name
  protocol              = "HTTPS"
  load_balancing_scheme = "EXTERNAL_MANAGED"
  enable_cdn            = var.cache_ttl_seconds > 0

  backend {
    group = google_compute_region_network_endpoint_group.web[0].id
  }

  dynamic "cdn_policy" {
    for_each = var.cache_ttl_seconds > 0 ? [1] : []
    content {
      cache_mode  = "CACHE_ALL_STATIC"
      default_ttl = var.cache_ttl_seconds
      max_ttl     = var.cache_ttl_seconds
    }
  }

  log_config {
    enable      = true
    sample_rate = 1.0
  }
}

resource "google_compute_url_map" "web" {
  count = var.use_load_balancer ? 1 : 0

  project         = var.project_id
  name            = local.name
  default_service = google_compute_backend_service.web[0].id

  host_rule {
    hosts        = [var.domain]
    path_matcher = "site"
  }

  path_matcher {
    name            = "site"
    default_service = google_compute_backend_service.web[0].id

    path_rule {
      paths   = ["/images/*"]
      service = "projects/${var.project_id}/global/backendBuckets/${var.name_prefix}-${var.environment}-images"
    }
  }
}

resource "google_compute_managed_ssl_certificate" "web" {
  count = var.use_load_balancer ? 1 : 0

  project = var.project_id
  name    = local.name

  managed {
    domains = [var.domain]
  }
}

# TLS 1.2 or higher only (SC-6).
resource "google_compute_ssl_policy" "web" {
  count = var.use_load_balancer ? 1 : 0

  project         = var.project_id
  name            = local.name
  profile         = "MODERN"
  min_tls_version = "TLS_1_2"
}

resource "google_compute_target_https_proxy" "web" {
  count = var.use_load_balancer ? 1 : 0

  project          = var.project_id
  name             = local.name
  url_map          = google_compute_url_map.web[0].id
  ssl_certificates = [google_compute_managed_ssl_certificate.web[0].id]
  ssl_policy       = google_compute_ssl_policy.web[0].id
}

resource "google_compute_global_forwarding_rule" "https" {
  count = var.use_load_balancer ? 1 : 0

  project               = var.project_id
  name                  = local.name
  load_balancing_scheme = "EXTERNAL_MANAGED"
  port_range            = "443"
  target                = google_compute_target_https_proxy.web[0].id
}

# Plain HTTP is redirected to HTTPS.
resource "google_compute_url_map" "redirect" {
  count = var.use_load_balancer ? 1 : 0

  project = var.project_id
  name    = "${local.name}-redirect"

  default_url_redirect {
    https_redirect = true
    strip_query    = false
  }
}

resource "google_compute_target_http_proxy" "redirect" {
  count = var.use_load_balancer ? 1 : 0

  project = var.project_id
  name    = "${local.name}-redirect"
  url_map = google_compute_url_map.redirect[0].id
}

resource "google_compute_global_forwarding_rule" "http" {
  count = var.use_load_balancer ? 1 : 0

  project               = var.project_id
  name                  = "${local.name}-http"
  load_balancing_scheme = "EXTERNAL_MANAGED"
  port_range            = "80"
  target                = google_compute_target_http_proxy.redirect[0].id
}

resource "google_logging_project_bucket_config" "service" {
  project        = var.project_id
  location       = "global"
  bucket_id      = local.name
  retention_days = var.log_retention_days
}

resource "google_monitoring_alert_policy" "errors" {
  project      = var.project_id
  display_name = "${local.name} errors"
  combiner     = "OR"
  enabled      = true
  user_labels  = local.labels

  conditions {
    display_name = "5xx responses of the application"
    condition_threshold {
      filter          = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"${google_cloud_run_v2_service.web.name}\" AND metric.type=\"run.googleapis.com/request_count\" AND metric.labels.response_code_class=\"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 5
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

output "load_balancer_address" {
  value = var.use_load_balancer ? google_compute_global_forwarding_rule.https[0].ip_address : null
}

output "service_url" {
  value = google_cloud_run_v2_service.web.uri
}
