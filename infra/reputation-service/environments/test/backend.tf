terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-test"
    prefix = "reputation-service/test"
  }
}
