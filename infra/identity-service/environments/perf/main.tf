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

variable "access_token_minutes" {
  type = number
}

variable "log_retention_days" {
  type = number
}

variable "operator_second_factor_required" {
  type = number
}

variable "password_min_length" {
  type = number
}

variable "sign_in_check_uri" {
  type        = string
  description = "Address of the sign-in check (blocking function) that refuses sign-in before the email address is verified (gap G-IDP-1)"
  default     = ""
}

module "identity_service" {
  source                          = "../../module"
  environment                     = var.environment
  owner                           = var.owner
  project_id                      = var.project_id
  region                          = var.region
  name_prefix                     = var.name_prefix
  access_token_minutes            = var.access_token_minutes
  log_retention_days              = var.log_retention_days
  operator_second_factor_required = var.operator_second_factor_required
  password_min_length             = var.password_min_length
  sign_in_check_uri               = var.sign_in_check_uri
}
