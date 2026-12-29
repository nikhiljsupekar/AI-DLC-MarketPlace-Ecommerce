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

variable "alarm_error_threshold" {
  type = number
}

variable "concurrency" {
  type = number
}

variable "log_retention_days" {
  type = number
}

variable "max_instances" {
  type = number
}

variable "memory_mb" {
  type = number
}

variable "min_instances" {
  type = number
}

variable "timeout_seconds" {
  type = number
}

variable "container_image" {
  type        = string
  description = "Image of the service built by the pipeline (set as TF_VAR_container_image)"
}

variable "notification_channels" {
  type        = list(string)
  description = "Monitoring notification channels that receive the alarms"
  default     = []
}

variable "max_delivery_attempts" {
  type        = number
  description = "Delivery attempts of an event before it goes to the dead-letter topic"
  default     = 5
}

variable "email_gateway_url" {
  type        = string
  description = "Address of the email gateway of the chosen email service (open decision)"
  default     = ""
}

variable "expected_decision_days" {
  type        = number
  description = "Expected approval time of a seller application in days (assumption, question Q-4)"
  default     = 3
}

variable "cors_allowed_origins" {
  type        = list(string)
  description = "Browser origins of the two frontends that may call the API (CORS)"
  default     = []
}

variable "dev_mail_to_log" {
  type        = bool
  description = "Dev only: write the verification email to the log instead of sending it"
  default     = false
}

module "account_and_seller_service" {
  source                 = "../../module"
  environment            = var.environment
  owner                  = var.owner
  project_id             = var.project_id
  region                 = var.region
  name_prefix            = var.name_prefix
  alarm_error_threshold  = var.alarm_error_threshold
  concurrency            = var.concurrency
  log_retention_days     = var.log_retention_days
  max_instances          = var.max_instances
  memory_mb              = var.memory_mb
  min_instances          = var.min_instances
  timeout_seconds        = var.timeout_seconds
  container_image        = var.container_image
  notification_channels  = var.notification_channels
  max_delivery_attempts  = var.max_delivery_attempts
  email_gateway_url      = var.email_gateway_url
  expected_decision_days = var.expected_decision_days
  cors_allowed_origins   = var.cors_allowed_origins
  dev_mail_to_log        = var.dev_mail_to_log
}
