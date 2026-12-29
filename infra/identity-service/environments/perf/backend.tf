terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-perf"
    prefix = "identity-service/perf"
  }
}
