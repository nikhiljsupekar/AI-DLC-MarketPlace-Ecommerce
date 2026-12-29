terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-dev"
    prefix = "marketplace-store/dev"
  }
}
