# APEXIDE HoReCa Intelligence — Stock Monitor MVP

**Status: interactive demo.** The dashboard and sample dataset are ready for review and run locally in the browser. Rows are explicitly labeled DEMO.

## Run the demo

Open `index.html` in a modern browser. Pick one of the two sample restaurants. Search/filter the inventory, switch branches, upload a CSV, and export the selected branch.

CSV headers accepted: `name,category,qty,min,unit,restaurant` or Russian aliases `товар,категория,остаток,минимум,единица,ресторан`. `name`, `qty`, and `min` are required. Negative, missing, or non-numeric quantities are marked as invalid. The sample file is `demo-stock.csv`.

## What works

- Two clearly marked demo restaurant datasets and a branch selector.
- Deterministic classification: out of stock (0), below minimum (0 < qty < min), normal (qty >= min), invalid/missing input.
- Per-row target-to-minimum quantity, search, status filtering, responsive layout, category chart, summary counts, CSV import/export.
- Isolated n8n webhook workflow template in `n8n-stock-monitor-template.json` that validates tenant/restaurant identifiers, detects duplicate product/unit rows in the current snapshot, classifies stock, and returns JSON.

## Next steps

- Connect Google Sheets as a data source and import the n8n template into your instance.
- Add live sources: iiko, r_keeper, StoreHouse, 1C.
- Add PostgreSQL persistence, customer login and tenant authorization, backups and an audit log.
- Add Gemini-generated insights on top of the built-in rule-based ones.
- Host the dashboard behind authentication before using real business data.

## n8n template

Import the JSON as a **new inactive workflow** after reviewing it. It only has a Webhook → Code → Respond to Webhook chain and contains no Google Sheets or Gemini credentials. It is isolated from existing workflows. Before using even in a pilot, require webhook auth, validate tenant ownership server-side, add persistent deduplication/idempotency, error handling, and a secret manager. To test the isolated workflow, POST JSON to its test webhook path:

```json
{
  "tenant_id": "demo-tenant",
  "restaurant_id": "mangal-demo",
  "rows": [
    {"product_id":"beef-01","name":"Beef tenderloin","category":"Meat","unit":"kg","qty":8.4,"min":12},
    {"product_id":"cream-01","name":"Cream","category":"Dairy","unit":"l","qty":0,"min":4},
    {"product_id":"bad-01","name":"Broken row","unit":"kg","qty":"?","min":2}
  ]
}
```

The expected response includes 1 `out_of_stock`, 1 `below_minimum`, 1 `invalid` (the example's beef is 8.4 below min 12, so exact expected counts: `out_of_stock: 1`, `below_minimum: 1`, `normal: 0`, `invalid: 1`). This output is not stored by the template.

## Intended architecture

```text
Official source adapters (read-only)
  → ingestion queue / n8n orchestration
  → schema validation + unit/product mapping + idempotency
  → PostgreSQL with tenant-scoped access and audit metadata
  → deterministic analytics service
  → optional Gemini narrative, with minimised/sanitised context
  → authenticated, role-aware responsive dashboard
```

Use SQL/code for totals, stock statuses, cost calculations, and thresholds. Use AI only to explain computed evidence and propose review actions. Never let AI trigger purchasing or mutate source systems. Store vendor keys in a server-side secret manager; never in browser code, workflow exports, CSVs, or logs.

## Suggested phased roadmap

1. **Demo (now):** static sample + working browser interactions + isolated n8n workflow template.
2. **Controlled pilot data:** agree on read-only CSV/Google Sheets schema; select one restaurant and one warehouse; reconcile product names/IDs, units, thresholds, and data freshness with staff; define access and retention.
3. **Pilot workflow:** provision isolated n8n credentials and a separate test workflow; add secure webhook, Google Sheets read, normalization, database persistence, deduplication, retry/error alerting, and a read-only dashboard endpoint. Do not modify existing production workflows.
4. **MVP SaaS:** PostgreSQL tenant isolation, login/RBAC, audit trail, backups/restore tests, freshness/health monitoring, onboarding, billing and customer support.
5. **Connectors:** prove iiko stock method/license and rate/permissions in a sandbox; then scope StoreHouse Web API, r_keeper 7/White Server by deployment/license, 1C OData/HTTP services by configuration. Never promise broad plug-and-play support until each connector is certified.
6. **Intelligence modules:** invoice OCR, purchase-price trends, inventory variance, recipe/food-cost analytics, branch comparison, AI summaries, multilingual UI.

## Price hypothesis review

The initial START/BUSINESS/NETWORK amounts are hypotheses, not validated unit economics. In particular, setup fees may be too low if a connector needs local deployment, vendor licenses, customer-side IT, unit mapping, and ongoing support. Quote third-party licenses separately after a venue-level technical audit. MOZG publicly lists a 990 RUB/restaurant monthly Lite offer, and a separate price page lists Start at 5,900 RUB/month for up to two months and Constructor from 5,900 RUB/month plus 700 RUB/month per selected module. Local Azerbaijani offers include ResPOS analytics at 5 AZN/month and Noqta plans from 19 AZN to 99 AZN/month; these are different scope products, not like-for-like BI packages. SmartHoreca publicly advertises START from 49 AZN and PRO from 99 AZN. See `research.md`.

## Files

- `index.html` — self-contained interactive dashboard.
- `demo-stock.csv` — explicitly fictional sample inventory.
- `n8n-stock-monitor-template.json` — inactive, importable workflow template; not an installed workflow.
- `architecture-roadmap.md` — system boundaries and delivery stages.
- `research.md` — official integration documentation and competitor snapshot checked 25 Nov 2026.
- `verification.md` — verification performed and limitations.
