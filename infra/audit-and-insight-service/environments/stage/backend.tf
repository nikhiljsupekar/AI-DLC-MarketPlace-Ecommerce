terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-stage"
    prefix = "audit-and-insight-service/stage"
  }
}
