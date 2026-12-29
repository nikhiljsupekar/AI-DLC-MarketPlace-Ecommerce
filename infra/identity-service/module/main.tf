terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.0"
    }
  }
}

locals {
  name   = "${var.name_prefix}-${var.environment}-identity-service"
  labels = { environment = var.environment, owner = var.owner, service = "identity-service" }
}

# Identity Platform: email and password sign-in, passwords held only as salted hashes by the service (SC-2), a second factor for operators.
# password_min_length (12) is enforced by the registration in the Account and Seller Service and access_token_minutes (60) is the fixed lifetime of the service: both are recorded as outputs.
resource "google_identity_platform_config" "default" {
  project = var.project_id

  sign_in {
    allow_duplicate_emails = false

    email {
      enabled           = true
      password_required = true
    }
  }

  mfa {
    state = var.operator_second_factor_required == 1 ? "ENABLED" : "DISABLED"
  }

  dynamic "blocking_functions" {
    for_each = var.sign_in_check_uri == "" ? [] : [1]
    content {
      triggers {
        event_type   = "beforeSignIn"
        function_uri = var.sign_in_check_uri
      }
    }
  }
}

resource "google_logging_project_bucket_config" "service" {
  project        = var.project_id
  location       = "global"
  bucket_id      = local.name
  retention_days = var.log_retention_days
}

output "password_min_length" {
  value = var.password_min_length
}

output "access_token_minutes" {
  value = var.access_token_minutes
}
