terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-prod"
    prefix = "discovery-service/prod"
  }
}
