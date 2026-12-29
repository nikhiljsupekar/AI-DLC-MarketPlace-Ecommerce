terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-dev"
    prefix = "identity-service/dev"
  }
}
