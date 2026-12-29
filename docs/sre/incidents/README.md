# Incident records

One file per incident or drill, named INC-<number>.json, with the fields id, kind (incident, drill or model), severity, service, cause (deployment or other), started_at, detected_at, acknowledged_at and restored_at (ISO 8601), deployed_at when a deployment caused it, and run_url and run_by for a drill. `compute_incident_metrics.py` reads them. Only kind incident is production evidence.
