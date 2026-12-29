terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

variable "environment" {
  type        = string
  description = "dev, test, perf, stage or prod"
}

variable "owner" {
  type        = string
  description = "developer for dev, test and perf, devops for stage and prod"
}

variable "project_id" {
  type        = string
  description = "Google Cloud project of the environment (set by the pipeline as TF_VAR_project_id, never in a file)"
}

variable "region" {
  type        = string
  description = "Region of the environment (assumption: us-central1)"
}

variable "name_prefix" {
  type        = string
  description = "Prefix of every resource name"
}

variable "cache_ttl_seconds" {
  type = number
}

variable "log_retention_days" {
  type = number
}

variable "max_photo_mb" {
  type = number
}

variable "max_photos_per_listing" {
  type = number
}

variable "web_origins" {
  type        = list(string)
  description = "Origins that may upload with a signed link"
  default     = ["*"]
}

module "image_store" {
  source                 = "../../module"
  environment            = var.environment
  owner                  = var.owner
  project_id             = var.project_id
  region                 = var.region
  name_prefix            = var.name_prefix
  cache_ttl_seconds      = var.cache_ttl_seconds
  log_retention_days     = var.log_retention_days
  max_photo_mb           = var.max_photo_mb
  max_photos_per_listing = var.max_photos_per_listing
  web_origins            = var.web_origins
}
