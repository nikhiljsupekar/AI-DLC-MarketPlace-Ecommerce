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
  description = "Browser origins of the two frontends that may call the API (CORS), for example https://shop.example.com; empty until the real frontend addresses exist (D-01)"
  default     = []
}

variable "dev_mail_to_log" {
  type        = bool
  description = "Dev only: write the verification email to the log instead of sending it while no email service is chosen (it puts the code in the log, so it must stay false in stage and prod)"
  default     = false
}
