terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-prod"
    prefix = "audit-and-insight-service/prod"
  }
}
