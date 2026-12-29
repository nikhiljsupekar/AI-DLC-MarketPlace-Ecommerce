terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-prod"
    prefix = "notification-service/prod"
  }
}
