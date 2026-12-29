terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-perf"
    prefix = "ordering-service/perf"
  }
}
