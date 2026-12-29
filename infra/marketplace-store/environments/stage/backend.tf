terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-stage"
    prefix = "marketplace-store/stage"
  }
}
