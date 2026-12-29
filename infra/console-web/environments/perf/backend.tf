terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-perf"
    prefix = "console-web/perf"
  }
}
