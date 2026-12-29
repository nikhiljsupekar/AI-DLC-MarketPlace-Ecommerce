terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-test"
    prefix = "inventory-service/test"
  }
}
