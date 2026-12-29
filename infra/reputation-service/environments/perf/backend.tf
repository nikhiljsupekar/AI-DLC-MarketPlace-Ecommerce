terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-perf"
    prefix = "reputation-service/perf"
  }
}
