terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-dev"
    prefix = "account-and-seller-service/dev"
  }
}
