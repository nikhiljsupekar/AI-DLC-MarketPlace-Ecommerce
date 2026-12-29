terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-prod"
    prefix = "returns-and-disputes-service/prod"
  }
}
