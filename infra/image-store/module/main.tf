terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0"
    }
  }
}

locals {
  name   = "${var.name_prefix}-${var.environment}-images"
  labels = { environment = var.environment, owner = var.owner, service = "image-store" }
}

# Product photos. Uploads only through signed links issued by the Catalogue Service (no write access for anyone else).
# The photos themselves are public marketing content and are read through the edge cache; this is recorded as a decision to confirm (SC-9).
resource "google_storage_bucket" "images" {
  project                     = var.project_id
  name                        = local.name
  location                    = var.region
  uniform_bucket_level_access = true
  public_access_prevention    = "inherited"
  force_destroy               = var.environment != "prod"
  labels                      = local.labels

  cors {
    origin          = var.web_origins
    method          = ["PUT", "GET"]
    response_header = ["content-type", "x-goog-content-length-range"]
    max_age_seconds = 3600
  }
}

resource "google_storage_bucket_iam_member" "public_read" {
  bucket = google_storage_bucket.images.name
  role   = "roles/storage.objectViewer"
  member = "allUsers"
}

# Edge cache in front of the bucket; the storefront load balancer routes /images/* to it.
resource "google_compute_backend_bucket" "images" {
  project     = var.project_id
  name        = local.name
  bucket_name = google_storage_bucket.images.name
  enable_cdn  = true

  cdn_policy {
    cache_mode  = "CACHE_ALL_STATIC"
    default_ttl = var.cache_ttl_seconds
    max_ttl     = var.cache_ttl_seconds
  }
}

resource "google_logging_project_bucket_config" "service" {
  project        = var.project_id
  location       = "global"
  bucket_id      = local.name
  retention_days = var.log_retention_days
}

output "max_photo_mb" {
  value = var.max_photo_mb
}

output "max_photos_per_listing" {
  value = var.max_photos_per_listing
}
