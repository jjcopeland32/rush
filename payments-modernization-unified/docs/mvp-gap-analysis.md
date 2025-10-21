# MVP Gap Analysis

This document compares the acceptance criteria in `README.md` with the current state of the repository. It highlights the areas that require development work before the MVP can meet the documented requirements.

## Summary of major gaps

* The Reporting API now exposes authenticated, OpenAPI-validated list endpoints, but every other service and UI layer referenced in the acceptance criteria is still missing.
* Core database tables for settlements, disputes, config change tracking, alerts, and webhook deliveries exist, yet there is still no ingestion worker or downstream service logic writing to or reading from them.
* The local infrastructure stack does not provision Kafka/Redpanda, MinIO, Keycloak, or the additional services required for authentication and event-driven workflows.
* There is no OpenAPI contract, authentication middleware, ingestion pipeline, adapter, or webhook delivery logic.

## Detailed findings

### Adapters
* Acceptance criteria call for an SFTP polling adapter that writes raw files to MinIO and publishes Kafka events (`reports.ingested`).
* The repository does not contain an `adapters/` directory or any related implementation, so this functionality is entirely absent.

### Ingestion pipeline
* Requirements include consuming Kafka events, parsing settlement/dispute/config files, performing idempotent upserts, and tracking job status.
* While the schema tables (`raw_files`, `ingest_jobs`, `settlements`, `disputes`) now exist, there is still no `ingestion-pipeline/` worker to populate them or record job outcomes.

### Reporting API
* The acceptance criteria specify OpenAPI-validated endpoints for settlements and disputes with pagination and JWT auth.
* The service now ships with an OpenAPI contract, JWT validation (with local dev bypass), and `/v1/settlements` + `/v1/disputes` list endpoints backed by Postgres queries.
* Remaining gaps: automated tests, CI wiring, and integration with real ingestion data sources.

### Config API
* Maker/checker workflows (`POST /v1/config/change-requests`, approvals, drift detection) are required.
* There is no `config-svc` application, OpenAPI spec, or database schema to support these endpoints.

### Recon service
* Recon logic should recompute settlement math and emit alerts (optionally to Slack).
* There is no `recon-svc` implementation; the `alerts` table exists but has no producer or consumer logic writing to it.

### Webhooks service
* Requirements cover managing `webhook_deliveries`, retry logic, and an API surface for Admin UI interactions.
* No `webhooks-svc` exists even though the persistence layer is defined, so enqueue/retry flows remain unimplemented.

### Ops (Message Hospital)
* The MVP needs endpoints to list ingestion jobs and trigger replays.
* There is no `ops-svc` application or supporting database tables.

### Admin UI
* A Next.js admin experience with Keycloak authentication and a settlements table is in scope for the MVP.
* The repo does not have an `admin-next` app or any UI code, so this deliverable has not started.

### Database schema
* Migrations now provision raw file tracking, ingestion jobs, settlements, disputes (with constrained statuses), config change requests, config snapshots, alerts, and webhook deliveries.
* Follow-up work: seed/reference data for status enums, additional audit columns, and migration-driven data fixes once ingestion logic arrives.

### Infrastructure & security
* The compose file provisions only Postgres, while the acceptance criteria require Redpanda/Kafka, MinIO, Keycloak, SFTP, and the suite of application services.
* With only a single service defined, there is no JWKS provider, message broker, or object storage to support the workflows described in the README.

### OpenAPI, Auth, and testing
* `openapi/reporting.yaml` now defines the reporting surface area and is enforced at runtime via `express-openapi-validator`.
* JWT verification is implemented for the Reporting API (with `AUTH_DISABLED` for local dev), but other services still lack auth scaffolding.
* No automated tests, fixtures, or smoke test scripts are present to satisfy the Definition of Done.

## Next steps
1. Scaffold the missing services (`config-svc`, `recon-svc`, `ops-svc`, `webhooks-svc`), the ingestion worker, adapters, and the Admin UI according to the acceptance criteria.
2. Design and implement the full relational schema through migrations, covering settlements, disputes, config change requests, alerts, webhook deliveries, ingestion jobs, and raw file tracking.
3. Add OpenAPI specifications, JWT authentication, and pagination-compliant endpoints for every API surface.
4. Expand the Docker Compose stack to include the infrastructure dependencies (Kafka/Redpanda, MinIO, Keycloak, SFTP) and wire each service to the right environment variables.
5. Create fixtures, smoke tests, and CI-ready scripts to verify that ingestion, reporting, config workflows, reconciliation, webhooks, and admin UI flows work end-to-end.
