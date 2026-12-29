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

