terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-prod"
    prefix = "api-entry/prod"
  }
}
