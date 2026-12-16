# APEXITE — portfolio

Проекты агентства APEXITE: сайты, AI-агенты, автоматизация бизнеса, демо и прототипы. У каждого проекта своя папка в `cases/` с описанием на русском и английском: что это, зачем, как работает, стек и как запустить. Статусы честные: демо, прототип или работающий проект.

Projects by the APEXITE agency: websites, AI agents, business automation, demos and prototypes. Each project has a folder in `cases/` with a Russian and English description: what it is, why, how it works, the stack and how to run it. Statuses are honest: demo, prototype or live.

Site / сайт: https://apexite.site

| Проект / Project | Статус / Status | Стек / Stack |
|---|---|---|
| [APEXITE website / сайт apexite.site](cases/apexite-site/) | Работает / Live | HTML, CSS, vanilla JS, Node.js (build), Cloudflare Workers, Google Sheets, Gemini API |
| [AI consultant widget / AI-консультант на сайте](cases/ai-consultant/) | Работает / Live | Vanilla JS, Cloudflare Workers, Gemini API |
| [Barber Flow — 3D barbershop demo](cases/barber-flow/) | Демо / Demo | HTML, CSS, JavaScript |
| [Зёрнышки — online Arabic school for kids](cases/zernyshki/) | Работает у клиента / In production | HTML, CSS, JavaScript, Google Sheets |
| [Sample Barber Co. — barbershop website template](cases/demo-barbershop/) | Демо / Demo | HTML, CSS |
| [Agency — team of 13 AI agents](cases/agency/) | Внутренний проект / Internal project | Python, FastAPI, SQLite, Docker Compose, Gemini API, n8n, pytest |
| [RADAR — freelance job monitor (n8n)](cases/radar/) | Внутренний проект / Internal project | n8n, JavaScript (Code nodes), Gemini API, Telegram Bot API, Google Sheets, Apps Script |
| [APEXITE Invoice Parser](cases/invoice-parser/) | Рабочий прототип / Working prototype | n8n, Gemini API, Google Sheets |
| [Stock Monitor](cases/stock-monitor/) | Рабочий прототип / Working prototype | — |
| [HoReCa Intelligence](cases/horeca-intelligence/) | Демо / пилот / Demo / pilot | — |
| [Payment Monitor](cases/payment-monitor/) | Концепт MVP / Concept MVP | n8n, Google Sheets, Gemini API |
| [JARVIS — internal assistant](cases/jarvis/) | Внутренний прототип / Internal prototype | Telegram Bot API, n8n, Gemini API |
| [Narin Stone — landing page](cases/narin-stone/) | Работает (собственный проект) / Live (own project) | HTML, CSS, Cloudflare Workers, Python |
| [AURA HALAL STUDIO — salon booking offer](cases/aura-halal-studio/) | Коммерческое предложение / Commercial offer | HTML, CSS, JavaScript, Google Sheets, WhatsApp |
| [Lucio The Barber — barbershop landing](cases/lucio-the-barber/) | Демо / Demo | HTML, CSS, JavaScript |
| [Restaurant CRM demo](cases/restaurant-crm-demo/) | Демо / Demo | HTML, CSS, JavaScript |
| [AI administrator reel pipeline](cases/ai-admin-reel/) | Готово / Done | Python |
| [Coffee shop — isometric 3D scene](cases/coffee-shop-3d/) | Демо / Demo | Three.js, JavaScript |
| [Car seat covers store — site prototype](cases/car-seat-covers-store/) | Прототип / Prototype | HTML, CSS, JavaScript |

## Структура / Layout
- `apexite-site/` — код сайта apexite.site (без видео) / site source (videos removed)
- `agency/` — сервис 13 агентов / the 13-agent service
- `radar/` — код узлов n8n для Радара / Radar n8n node code
- `cases/` — описания всех проектов / descriptions of every project

## Безопасность / Security
Ключи, токены, id таблиц и адреса вебхуков заменены заглушками (`YOUR_...`). Секреты задаются через `.env` или `wrangler secret`.
Keys, tokens, sheet ids and webhook URLs are replaced with placeholders (`YOUR_...`). Secrets go in `.env` or `wrangler secret`.
