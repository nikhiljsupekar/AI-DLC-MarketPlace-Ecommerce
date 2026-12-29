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

