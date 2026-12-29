terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-stage"
    prefix = "event-bus/stage"
  }
}
