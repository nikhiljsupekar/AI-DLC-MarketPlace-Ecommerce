terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-test"
    prefix = "discovery-service/test"
  }
}
