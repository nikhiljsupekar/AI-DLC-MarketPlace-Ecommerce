terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-perf"
    prefix = "notification-service/perf"
  }
}
