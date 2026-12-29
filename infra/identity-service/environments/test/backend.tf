terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-test"
    prefix = "identity-service/test"
  }
}
