# owner: SRE
terraform {
  backend "gcs" {
    bucket = "e-commerce-marketplace-tfstate-prod"
    prefix = "observability/prod"
  }
}
