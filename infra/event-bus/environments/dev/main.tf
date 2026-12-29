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

variable "dead_letter_alarm_threshold" {
  type = number
}

variable "log_retention_days" {
  type = number
}

variable "max_delivery_attempts" {
  type = number
}

variable "message_retention_days" {
  type = number
}

variable "notification_channels" {
  type        = list(string)
  description = "Monitoring notification channels that receive the alarms"
  default     = []
}

module "event_bus" {
  source                      = "../../module"
  environment                 = var.environment
  owner                       = var.owner
  project_id                  = var.project_id
  region                      = var.region
  name_prefix                 = var.name_prefix
  dead_letter_alarm_threshold = var.dead_letter_alarm_threshold
  log_retention_days          = var.log_retention_days
  max_delivery_attempts       = var.max_delivery_attempts
  message_retention_days      = var.message_retention_days
  notification_channels       = var.notification_channels
}
