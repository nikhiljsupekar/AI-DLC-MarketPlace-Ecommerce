terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-dev"
    prefix = "returns-and-disputes-service/dev"
  }
}
