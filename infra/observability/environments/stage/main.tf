# owner: SRE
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

variable "project_id" {
  type        = string
  description = "Google Cloud project of the environment (set by the pipeline as TF_VAR_project_id, never in a file)"
}

variable "region" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "environment" {
  type = string
}

variable "owner" {
  type = string
}

variable "page_emails" {
  type = list(string)
}

variable "ticket_emails" {
  type = list(string)
}

variable "chat_channel" {
  type = string
}

variable "chat_auth_token" {
  type      = string
  sensitive = true
}

module "observability" {
  source = "../../module"

  project_id    = var.project_id
  region        = var.region
  name_prefix   = var.name_prefix
  environment   = var.environment
  owner         = var.owner
  page_emails   = var.page_emails
  ticket_emails = var.ticket_emails
  chat_channel    = var.chat_channel
  chat_auth_token = var.chat_auth_token
}
