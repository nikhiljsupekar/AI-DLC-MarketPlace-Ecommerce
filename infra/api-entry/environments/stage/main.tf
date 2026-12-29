terraform {
  required_providers {
    google-beta = {
      source  = "hashicorp/google-beta"
      version = ">= 6.0"
    }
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

provider "google-beta" {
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

variable "alarm_error_threshold" {
  type = number
}

variable "burst_requests_per_second" {
  type = number
}

variable "log_retention_days" {
  type = number
}

variable "quota_requests_per_minute" {
  type = number
}

variable "notification_channels" {
  type        = list(string)
  description = "Monitoring notification channels that receive the alarms"
  default     = []
}

module "api_entry" {
  source                    = "../../module"
  environment               = var.environment
  owner                     = var.owner
  project_id                = var.project_id
  region                    = var.region
  name_prefix               = var.name_prefix
  alarm_error_threshold     = var.alarm_error_threshold
  burst_requests_per_second = var.burst_requests_per_second
  log_retention_days        = var.log_retention_days
  quota_requests_per_minute = var.quota_requests_per_minute
  notification_channels     = var.notification_channels
}
