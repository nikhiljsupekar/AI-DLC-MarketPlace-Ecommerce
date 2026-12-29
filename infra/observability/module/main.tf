# owner: SRE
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
  marketplace_store_database = "${var.name_prefix}-${var.environment}"
  account_and_seller_service = "${var.name_prefix}-${var.environment}-account-and-seller-service"
  audit_and_insight_service = "${var.name_prefix}-${var.environment}-audit-and-insight-service"
  catalogue_service = "${var.name_prefix}-${var.environment}-catalogue-service"
  discovery_service = "${var.name_prefix}-${var.environment}-discovery-service"
  inventory_service = "${var.name_prefix}-${var.environment}-inventory-service"
  notification_service = "${var.name_prefix}-${var.environment}-notification-service"
  ordering_service = "${var.name_prefix}-${var.environment}-ordering-service"
  payment_service = "${var.name_prefix}-${var.environment}-payment-service"
  reputation_service = "${var.name_prefix}-${var.environment}-reputation-service"
  returns_and_disputes_service = "${var.name_prefix}-${var.environment}-returns-and-disputes-service"
  settlement_service = "${var.name_prefix}-${var.environment}-settlement-service"
  console_web = "${var.name_prefix}-${var.environment}-console-web"
  storefront_web = "${var.name_prefix}-${var.environment}-storefront-web"
}
