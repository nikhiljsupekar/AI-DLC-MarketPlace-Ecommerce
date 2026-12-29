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

variable "audit_retention_days" {
  type = number
}

variable "log_retention_days" {
  type = number
}

variable "point_in_time_recovery_days" {
  type = number
}

variable "transaction_max_retries" {
  type = number
}

module "marketplace_store" {
  source                      = "../../module"
  environment                 = var.environment
  owner                       = var.owner
  project_id                  = var.project_id
  region                      = var.region
  name_prefix                 = var.name_prefix
  audit_retention_days        = var.audit_retention_days
  log_retention_days          = var.log_retention_days
  point_in_time_recovery_days = var.point_in_time_recovery_days
  transaction_max_retries     = var.transaction_max_retries
}
