terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-stage"
    prefix = "image-store/stage"
  }
}
