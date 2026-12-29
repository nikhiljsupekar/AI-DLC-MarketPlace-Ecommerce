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
  description = "stage or prod"
}

variable "owner" {
  type        = string
  description = "devops: DevOps applies stage and prod"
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

variable "container_image" {
  type        = string
  description = "Image of the probe built from qa/synthetic (set by the pipeline as TF_VAR_container_image)"
}

variable "base_url" {
  type        = string
  description = "Address of the storefront of the environment. Not a secret."
}

variable "console_url" {
  type        = string
  description = "Address of the console of the environment. Not a secret."
}

variable "api_base_url" {
  type        = string
  description = "Address of the API gateway of the environment. Not a secret."
}

variable "identity_base_url" {
  type        = string
  description = "Address of the sign-in service the probe signs in to. Not a secret."
}

variable "secret_id" {
  type        = string
  description = "Name of the Secret Manager secret that holds the synthetic accounts. The secret value is set outside Terraform and never appears in a file."
}

variable "notification_endpoint" {
  type        = string
  description = "Email address (or paging integration address) of the SRE who receives the alerts"
}

variable "schedule_minutes" {
  type        = number
  description = "Minutes between two runs (the QA Architect's guide: 5 in production, 15 in staging)"
}

variable "alarm_period_seconds" {
  type        = number
  description = "Alignment period of the alerts, in seconds"
}

variable "alarm_evaluation_periods" {
  type        = number
  description = "Schedule periods without a finished run before the missing-run alert fires"
}

variable "timeout_seconds" {
  type        = number
  description = "Time limit of one run, in seconds"
}

variable "availability_target_percent" {
  type        = number
  description = "Availability target in percent (NFR-4: 99.5 percent per calendar month)"
}

module "synthetic_monitoring" {
  source                      = "../../module"
  environment                 = var.environment
  owner                       = var.owner
  project_id                  = var.project_id
  region                      = var.region
  name_prefix                 = var.name_prefix
  container_image             = var.container_image
  base_url                    = var.base_url
  console_url                 = var.console_url
  api_base_url                = var.api_base_url
  identity_base_url           = var.identity_base_url
  secret_id                   = var.secret_id
  notification_endpoint       = var.notification_endpoint
  schedule_minutes            = var.schedule_minutes
  alarm_period_seconds        = var.alarm_period_seconds
  alarm_evaluation_periods    = var.alarm_evaluation_periods
  timeout_seconds             = var.timeout_seconds
  availability_target_percent = var.availability_target_percent
}
