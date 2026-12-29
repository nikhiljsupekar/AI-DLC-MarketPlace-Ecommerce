terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-dev"
    prefix = "event-bus/dev"
  }
}
