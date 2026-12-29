terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0"
    }
  }
}

locals {
  name        = "${var.name_prefix}-${var.environment}"
  database_id = "${var.name_prefix}-${var.environment}"
  labels      = { environment = var.environment, owner = var.owner, service = "marketplace-store" }
  indexes = [
    { collection = "audit_entries", fields = [{ path = "action", kind = "ASCENDING" }, { path = "occurred_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "audit_entries", fields = [{ path = "occurred_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "notifications", fields = [{ path = "recipient_id", kind = "ASCENDING" }, { path = "created_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "notifications", fields = [{ path = "recipient_id", kind = "ASCENDING" }, { path = "delivery_status", kind = "ASCENDING" }, { path = "created_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "notifications", fields = [{ path = "delivery_status", kind = "ASCENDING" }, { path = "created_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "listings", fields = [{ path = "seller_id", kind = "ASCENDING" }, { path = "updated_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "listings", fields = [{ path = "status", kind = "ASCENDING" }, { path = "updated_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "listings", fields = [{ path = "seller_id", kind = "ASCENDING" }, { path = "status", kind = "ASCENDING" }, { path = "updated_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "listings", fields = [{ path = "updated_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "orders", fields = [{ path = "customer_id", kind = "ASCENDING" }, { path = "placed_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "orders", fields = [{ path = "customer_id", kind = "ASCENDING" }, { path = "status", kind = "ASCENDING" }, { path = "placed_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "seller_orders", fields = [{ path = "seller_id", kind = "ASCENDING" }, { path = "placed_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "seller_orders", fields = [{ path = "seller_id", kind = "ASCENDING" }, { path = "status", kind = "ASCENDING" }, { path = "placed_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "checkouts", fields = [{ path = "status", kind = "ASCENDING" }, { path = "created_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "requests", fields = [{ path = "customer_id", kind = "ASCENDING" }, { path = "created_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "requests", fields = [{ path = "customer_id", kind = "ASCENDING" }, { path = "status", kind = "ASCENDING" }, { path = "created_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "requests", fields = [{ path = "seller_ids", kind = "CONTAINS" }, { path = "created_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "requests", fields = [{ path = "seller_ids", kind = "CONTAINS" }, { path = "status", kind = "ASCENDING" }, { path = "created_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "disputes", fields = [{ path = "status", kind = "ASCENDING" }, { path = "opened_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "disputes", fields = [{ path = "opened_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "disputes", fields = [{ path = "status", kind = "ASCENDING" }, { path = "opened_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "products", fields = [{ path = "published_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "products", fields = [{ path = "category_id", kind = "ASCENDING" }, { path = "published_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "products", fields = [{ path = "tokens", kind = "CONTAINS" }, { path = "published_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "products", fields = [{ path = "category_id", kind = "ASCENDING" }, { path = "tokens", kind = "CONTAINS" }, { path = "published_at", kind = "DESCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "seller_applications", fields = [{ path = "status", kind = "ASCENDING" }, { path = "status_rank", kind = "ASCENDING" }, { path = "submitted_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "seller_applications", fields = [{ path = "status_rank", kind = "ASCENDING" }, { path = "submitted_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "seller_applications", fields = [{ path = "account_id", kind = "ASCENDING" }, { path = "status_open", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "settlement_entries", fields = [{ path = "seller_id", kind = "ASCENDING" }, { path = "placed_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "settlement_entries", fields = [{ path = "seller_id", kind = "ASCENDING" }, { path = "period", kind = "ASCENDING" }, { path = "placed_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    { collection = "commissions", fields = [{ path = "effective_from", kind = "DESCENDING" }, { path = "id", kind = "DESCENDING" }] },
    { collection = "categories", fields = [{ path = "display_order", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
    # The outbox of the shared kernel (backend/_kernel/src/kernel/outbox.mjs) is read oldest first by every service; found on the first real deployment. Keep new entries at the end: the keys count the position.
    { collection = "outbox", fields = [{ path = "created_at", kind = "ASCENDING" }, { path = "id", kind = "ASCENDING" }] },
  ]
}

# The database of every context: each collection is owned by one service. Firestore (ADR-0003) is derived, not yet confirmed by the product owner (OD-1).
# Data is encrypted at rest by the provider (SC-4); point-in-time recovery is switched on from stage (SC-14).
resource "google_firestore_database" "main" {
  project                           = var.project_id
  name                              = local.database_id
  location_id                       = var.region
  type                              = "FIRESTORE_NATIVE"
  concurrency_mode                  = "OPTIMISTIC"
  point_in_time_recovery_enablement = var.point_in_time_recovery_days > 0 ? "POINT_IN_TIME_RECOVERY_ENABLED" : "POINT_IN_TIME_RECOVERY_DISABLED"
  delete_protection_state           = var.environment == "prod" ? "DELETE_PROTECTION_ENABLED" : "DELETE_PROTECTION_DISABLED"
  deletion_policy                   = var.environment == "prod" ? "ABANDON" : "DELETE"
}

# The composite indexes that the queries of the services need (equality filters with an ordering on another field).
resource "google_firestore_index" "composite" {
  for_each   = { for i, ix in local.indexes : "${ix.collection}-${i}" => ix }
  project    = var.project_id
  database   = google_firestore_database.main.name
  collection = each.value.collection

  dynamic "fields" {
    for_each = each.value.fields
    content {
      field_path   = fields.value.path
      order        = fields.value.kind == "CONTAINS" ? null : fields.value.kind
      array_config = fields.value.kind == "CONTAINS" ? "CONTAINS" : null
    }
  }
}

# Idempotency records expire by themselves after 24 hours.
resource "google_firestore_field" "idempotency_expiry" {
  project    = var.project_id
  database   = google_firestore_database.main.name
  collection = "idempotency"
  field      = "expires_at"

  ttl_config {}
}

resource "google_logging_project_bucket_config" "service" {
  project        = var.project_id
  location       = "global"
  bucket_id      = local.name
  retention_days = var.log_retention_days
}

output "database_id" {
  value = google_firestore_database.main.name
}

output "transaction_max_retries" {
  value = var.transaction_max_retries
}

output "audit_retention_days" {
  value = var.audit_retention_days
}
