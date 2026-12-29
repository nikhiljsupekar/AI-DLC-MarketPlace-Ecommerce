terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-stage"
    prefix = "settlement-service/stage"
  }
}
