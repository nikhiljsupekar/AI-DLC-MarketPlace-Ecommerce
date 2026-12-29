# owner: SRE
terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-stage"
    prefix = "observability/stage"
  }
}
