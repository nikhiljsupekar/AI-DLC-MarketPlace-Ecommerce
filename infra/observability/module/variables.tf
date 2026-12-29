# owner: SRE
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
  type        = list(string)
  description = "Addresses that receive pages: the on-call rota"
}

variable "ticket_emails" {
  type        = list(string)
  description = "Addresses that receive tickets"
}

variable "alarm_history_retention_days" {
  type    = number
  default = 400
}

variable "chat_channel" {
  type        = string
  description = "The Slack channel that receives pages"
}

variable "chat_auth_token" {
  type        = string
  sensitive   = true
  description = "The OAuth token of the Slack integration (set by the pipeline as TF_VAR_chat_auth_token from a secret, never in a file)"
}
