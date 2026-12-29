terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-test"
    prefix = "notification-service/test"
  }
}
