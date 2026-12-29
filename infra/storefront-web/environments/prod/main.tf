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

variable "container_image" {
  type        = string
  description = "Image of the application built by the pipeline (set as TF_VAR_container_image)"
}

variable "api_base_url" {
  type        = string
  description = "Address of the API gateway that the application calls (set as TF_VAR_api_base_url)"
}

variable "domain" {
  type        = string
  description = "Domain name of the application (set as TF_VAR_domain)"
}

variable "identity_base_url" {
  type        = string
  description = "Address of the Identity Platform sign-in service (set as TF_VAR_identity_base_url)"
  default     = ""
}

variable "identity_api_key" {
  type        = string
  description = "Public web API key of the Identity Platform project; it is not a secret (set as TF_VAR_identity_api_key)"
  default     = ""
}

variable "currency" {
  type        = string
  description = "Currency shown when a response carries none (D4)"
  default     = "INR"
}

variable "notification_channels" {
  type        = list(string)
  description = "Monitoring notification channels that receive the alarms"
  default     = []
}

variable "use_load_balancer" {
  type        = bool
  description = "true puts the HTTPS load balancer in front of the application (stage and prod); false (dev) serves it at the Cloud Run address"
  default     = true
}

module "storefront_web" {
  source                = "../../module"
  environment           = var.environment
  owner                 = var.owner
  project_id            = var.project_id
  region                = var.region
  name_prefix           = var.name_prefix
  cache_ttl_seconds     = var.cache_ttl_seconds
  concurrency           = var.concurrency
  log_retention_days    = var.log_retention_days
  max_instances         = var.max_instances
  memory_mb             = var.memory_mb
  min_instances         = var.min_instances
  container_image       = var.container_image
  api_base_url          = var.api_base_url
  domain                = var.domain
  identity_base_url     = var.identity_base_url
  identity_api_key      = var.identity_api_key
  currency              = var.currency
  notification_channels = var.notification_channels
  use_load_balancer     = var.use_load_balancer
}
