# API and market research snapshot

Checked 25 November 2026 against official product/documentation pages where available. Connector access, licensing, exact endpoint availability and commercial terms must be confirmed for the customer's installed edition and account.

## Official API / integration feasibility

| Source | Official capability confirmed | Important caveat / MVP next step |
|---|---|---|
| iikoCloud | Official iiko API portal documents cloud API products including Inventory (catalog, stock levels, movements), auth, organization API; `POST /api/v2/access_token` uses appId, clientSecret, apiKey and bearer token is time-limited. | Obtain official developer access and a customer's API key with explicit read scope. Verify exact inventory endpoint/schema/permissions in current OpenAPI and licensing. Do not mix old iikoServer method names with iikoCloud. |
| r_keeper 7 | Official docs document XML Interface and API v1 at `/rk7api/v1`; integration mechanisms differ by deployed modules/server. | It is not safe to claim a universal hosted REST API. Need identify exact deployment (on-prem/cloud), license, White Server/API entitlement and read methods with UCS. |
| StoreHouse Pro | Official r_keeper docs describe StoreHouse Pro Web API 2 using HTTP POST and JSON, with named procedures (`/api/sh5info`, `/api/sh5struct`, `/api/sh5exec` etc.). | Customer must have Web API installed/configured and a procedure account with least-privilege permissions. Confirm read-only procedures and mapping against version. Never expose credential in browser. |
| 1C:Enterprise | Official 1C developer docs support a standard OData/REST interface and custom HTTP services. | Data exposure is published/configuration-dependent; customer administrator must enable/publish access and grant read rights. No universal restaurant-specific stock endpoint. |
| Excel / Google Sheets | File import is standard; Sheets API requires project/account authorization and sheet structure. | No Sheets connector or credentials are present in this task environment. The dashboard handles CSV locally; a Google Sheets node still needs to be authorized in the user's n8n. |

## Competitor scan

### Azerbaijan

| Product | Publicly stated scope / price | Relevance and gap to verify |
|---|---|---|
| ResPOS — Statistics & Analytics | Public page: 5 AZN/month for that module, 14-day trial; sales dynamics, hourly turnover, categories/ABC, branch comparison, CSV export, mobile view. | Direct local analytics competitor. Verify which POS/data sources, inventory depth, multi-system consolidation, customer count and support limits. |
| SmartHoreca | Public tariff page advertises START from 49 AZN and PRO from 99 AZN; broader restaurant operations and ChainOffice consolidation module. | Direct local operations/vendor alternative. Public calculator means final price is configuration-specific. Verify support for independent read-only cross-system BI. |
| Resto.az | Public page describes owner dashboard, real-time reports, ABC/profitability, forecast/trends, multi-location, four languages. | Adjacent local platform; headline comparison table is product-marketing claims, not independent validation. Pricing needs a direct quote. |
| idare.az | Restaurant POS/operations product; sales reports from own sales and booking/order features; RU/AZ/EN. | Adjacent POS suite, not evidence that cross-vendor BI is already covered. Public pricing not confirmed in scan. |
| Finex ERP (AZ) | Restaurant/Horeca ERP advertises real-time reports, ABC, aging stock, supplier performance; 3-day demo. | A local ERP alternative; public page does not disclose fixed tariff. Check system-of-record overlap and integration/export options. |
| Noqta | Public plans: 19/39/59/99 AZN per month; Business covers food cost/inventory/purchasing, Pro advertises AI assistant. Supports POS setups including iiko, Poster, Clopos in published copy. | Strong local overlap and low price anchor. Scope/limits and whether its AI reports are genuine multi-source analytics need vendor demo. |

**Finding:** The claim “restaurant AI analytics in Azerbaijan is an empty niche” is not supported. Several local providers advertise analytics, inventory, AI, or multi-location features. A narrower opening may exist around a read-only owner layer that combines *different* incumbent systems across branches, but demand, integration access, and willingness to pay remain unvalidated.

### Russia / CIS

| Product | Public price snapshot | Scope / note |
|---|---|---|
| MOZG Analytics | Official pages list Lite: 990 RUB/month per restaurant (homepage currently advertises a 1 RUB first 14 days offer); separate price page lists Start: 5,900 RUB/month for up to 2 months, and Constructor from 5,900 RUB/month + 700 RUB/month per selected module. | BI, 40+ ready reports on Lite, AI recommendations, iiko servers, LFL, forecasting, food cost, PWA, email reports, Excel export. Site describes broader sales/cost/stock/inventory analytics and an AI assistant. Terms and tariff eligibility need vendor confirmation. |

**MOZG strengths visible publicly:** restaurant-specific reports and terminology, prebuilt analytics, integrations, onboarding/cleanup, AI recommendations, mobile/PWA and pricing starting low. **Potential limits to test rather than assume:** pricing expands by modules/conditions; published positioning centers on supported automation systems and Russia/CIS workflows, so verify mixed POS/ERP normalization, Azerbaijan coverage/languages and source-system licensing. A live product trial is required for usability/performance claims.

### International

| Product | Public price visibility | Scope |
|---|---|---|
| WISK | Official page presents configurable published pricing by venue/scope; the exact amount is rendered through plan selection. Avoid quoting a third-party scraped amount as an official quote. | Inventory, counts, ordering, invoices, cost/variance and multi-outlet capabilities. Strong specialist comparator. |
| MarketMan | Official pricing page routes prospects to sales/custom quote; no reliable fixed public amount found on vendor page. | Inventory, purchasing, invoice automation, recipe/food-cost, supplier integration and multi-location reporting. |
| Culinary Analytics | Public pricing page shows a platform line item at $500 (page scope/unit and fit need confirmation). | More complete restaurant platform including ordering/reservations, recipe costing, inventory, predictive ordering. |

## Pricing hypothesis

Initial Apexide proposed: START 190 AZN setup + 49 AZN/month; BUSINESS from 490 + 99 AZN/month; NETWORK from 1,490 + 349 AZN/month. These cannot yet be validated as profitable: connector time, hosting, OCR/LLM, monitoring, support, customer-side licenses and on-prem installation cost are not measured. Keep connector/vendor licenses separate. Start with a paid discovery/setup fee only after estimating actual work; free demo and 14-day pilot can be offered after customer data access and scope are approved.

## Primary source links

- [iiko API portal](https://api.iiko.help/) and [official iikoCloud docs](https://api.iiko.help/docs/), including [inventory API overview](https://api.iiko.help/en).
- [r_keeper StoreHouse Pro Web API 2](https://docs.rkeeper.ru/sh5/api-19612347.html); [r_keeper 7 XML Interface](https://docs.rkeeper.ru/rk7/latest/ru/xml-interfejs-r_keeper-7-19605640.html).
- [1C:Enterprise REST interface](https://1c-dn.com/1c_enterprise/rest_interface/?type=original); [1C HTTP services](https://1c-dn.com/1c_enterprise/http_services/).
- [MOZG overview](https://info.mozg.rest/), [MOZG price](https://info.mozg.rest/price), [product description](https://info.mozg.rest/product).
- [ResPOS analytics](https://www.respos.az/modullar/statistika-analitika); [SmartHoreca tariffs](https://smarthoreca.az/tariffs); [Resto.az](https://resto.az/ru/); [idare.az](https://idare.az/ru); [Finex Restaurant ERP](https://finex.az/ru/restoran-erp); [Noqta pricing](https://noqta.az/pricing?lang=en).
- [WISK pricing](https://www.wisk.ai/price); [MarketMan pricing](https://www.marketman.com/pricing-for-restaurant-inventory-management-system); [Culinary Analytics pricing](https://culinaryanalytics.com/pricing).
