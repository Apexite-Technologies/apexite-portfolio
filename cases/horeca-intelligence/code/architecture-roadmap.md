# Technical architecture and roadmap

## Proposed structure

```text
horeca-intelligence/
  apps/dashboard/          Responsive web app; API only, never vendor secrets
  services/api/            Tenant auth, reads, reporting endpoints
  services/analytics/      Deterministic stock, sales, variance and food-cost calculations
  services/connectors/     One versioned adapter per supported source
  workflows/n8n/           Exported, versioned per-environment workflows; credentials external
  packages/canonical/      Shared units, product and restaurant schemas
  packages/ui/             RU/AZ/EN design components
  infra/                   PostgreSQL migrations, backup policy, deployment config
  docs/                    API matrix, onboarding, incident and data dictionary
```

## Canonical inventory record

`tenant_id`, `restaurant_id`, `source_system`, `source_location_id`, `source_product_id`, `canonical_product_id`, `display_name`, `category`, `quantity`, `unit_code`, `minimum_quantity`, `snapshot_at`, `source_updated_at`, `ingested_at`, `source_document_id`, `row_hash`, `validation_status`.

Keep both original and normalized values. Unit conversion is allowed only for compatible dimensions (g↔kg, ml↔l); do not add unlike units. Product matching starts with vendor IDs; name-based suggestions require human confirmation. A snapshot identity should include tenant, restaurant, source, stock location, product, unit and source version/time. Persisted idempotency is required; an in-memory duplicate check is insufficient.

## Security / reliability baseline before real client data

- Tenant access enforced by API and PostgreSQL row-level security; reject caller-supplied tenant IDs unless they match authenticated identity.
- Vendor credentials in a server-side vault, encrypted at rest, scoped read-only, rotated and redacted from logs.
- HTTPS, authentication on all routes, RBAC, least-privilege database roles, audit records for access/config changes.
- Schema validation, request size limits, retries with backoff, dead-letter/error queue, source freshness indicators and alerts.
- Unique constraints and idempotent upserts; preserve source timestamps and ingestion timestamps.
- Automated encrypted backups plus periodic restore exercise; documented retention and deletion process.
- No write scopes for POS/accounting connectors in pilot. AI response is advisory and derived from calculated evidence.

## Delivery phases and acceptance

1. **Interactive demo:** sample rows, four stock states, branch selector, chart, import/export. Acceptance: no claim of real source connection; data is visibly labeled DEMO.
2. **One-sheet pilot:** agreed sample schema, authorized read-only access, successful reconciliation against source, bad-row review, update timestamp, duplicate replay safe. Acceptance requires client owner sign-off on product/unit mapping and minimum levels.
3. **Pilot backend:** isolated n8n workflows, API, PostgreSQL, tenant boundary, monitoring and backup recovery. Acceptance: cross-tenant negative access test, repeat ingestion idempotency, stale-source alert.
4. **Sellable SaaS:** onboarding, subscriptions, logs, support, security review, RU/AZ/EN, documented SLA. Price only after measured implementation/support cost.
5. **Source expansion:** certification matrix per version, permission and license, read scope, fields, update cadence, rate limits, retry semantics, customer environment requirements.

## Current MVP boundary

`index.html` is a no-build static prototype. The n8n JSON is a separate inactive import template. There is no API server, PostgreSQL schema or hosted tenant separation in this delivery. Do not load actual restaurant records into a public deployment.
