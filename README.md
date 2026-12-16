<div align="center">

# APEXITE

**Сайты, AI-агенты и автоматизация для бизнеса**
**Websites, AI agents and business automation**

[apexite.site](https://apexite.site)

</div>

---

Это портфолио агентства APEXITE. Здесь собраны наши проекты: работающие сайты, AI-агенты, прототипы и демо. У каждого проекта своя папка в [`cases/`](cases/) с описанием на русском и английском: что это, зачем, как работает, стек и как запустить. Статусы честные: если это демо, так и написано.

This is the APEXITE agency portfolio: live websites, AI agents, prototypes and demos. Each project has a folder in [`cases/`](cases/) with a Russian and English description: what it is, why, how it works, the stack and how to run it. Statuses are honest: a demo is labelled as a demo.

## Проекты / Projects

### ✅ Работает / Live

| Проект / Project | Статус / Status | Стек / Stack |
|---|---|---|
| [APEXITE website / сайт apexite.site](cases/apexite-site/) | Работает / Live | HTML, CSS, vanilla JS, Node.js (build), Cloudflare Workers, Google Sheets, Gemini API |
| [AI consultant widget / AI-консультант на сайте](cases/ai-consultant/) | Работает / Live | Vanilla JS, Cloudflare Workers, Gemini API |
| [Зёрнышки — online Arabic school for kids](cases/zernyshki/) | Работает у клиента / In production | HTML, CSS, JavaScript, Google Sheets |
| [Narin Stone — landing page](cases/narin-stone/) | Работает (собственный проект) / Live (own project) | HTML, CSS, Cloudflare Workers, Python |
| [E-commerce lead funnel — форма → CRM → email](cases/ecommerce-lead-funnel/) | Сделано для клиента (анонимно) / Client work (anonymized) | Make, Klaviyo, HTML-форма / HTML form |

### 🧠 Штаб и внутренние инструменты / HQ & internal tools

| Проект / Project | Статус / Status | Стек / Stack |
|---|---|---|
| [Agency — team of 13 AI agents](cases/agency/) | Внутренний проект / Internal project | Python, FastAPI, SQLite, Docker Compose, Gemini API, n8n, pytest |
| [RADAR — freelance job monitor (n8n)](cases/radar/) | Внутренний проект / Internal project | n8n, JavaScript (Code nodes), Gemini API, Telegram Bot API, Google Sheets, Apps Script |
| [JARVIS — internal assistant](cases/jarvis/) | Внутренний прототип / Internal prototype | Telegram Bot API, n8n, Gemini API |

### 🧪 Прототипы / Prototypes

| Проект / Project | Статус / Status | Стек / Stack |
|---|---|---|
| [APEXITE Invoice Parser](cases/invoice-parser/) | Рабочий прототип / Working prototype | n8n, Gemini API, Google Sheets |
| [Stock Monitor](cases/stock-monitor/) | Рабочий прототип / Working prototype | — |
| [HoReCa Intelligence](cases/horeca-intelligence/) | Демо / пилот / Demo / pilot | — |
| [Payment Monitor](cases/payment-monitor/) | Концепт MVP / Concept MVP | n8n, Google Sheets, Gemini API |
| [MJGen AI — лендинги и офферы для барбершопов / landing and outreach generator](cases/mjgen-ai/) | Работает, лидов не принёс / Works, no leads | HTML, Tailwind, JavaScript, Gemini |
| [TeePublic POD — генератор дизайнов / design generator](cases/teepublic-pod/) | Внутренний инструмент / Internal tool | n8n, OpenAI (GPT-4o, Image) |
| [FinPilot AI — личный учёт финансов / personal finance tracker](cases/finpilot-ai/) | Личный прототип / Personal prototype | HTML, JavaScript, Gemini API, Google Apps Script |
| [Car seat covers store — site prototype](cases/car-seat-covers-store/) | Прототип / Prototype | HTML, CSS, JavaScript |

### 🎨 Демо / Demos

| Проект / Project | Статус / Status | Стек / Stack |
|---|---|---|
| [Barber Flow — 3D barbershop demo](cases/barber-flow/) | Демо / Demo | HTML, CSS, JavaScript |
| [Sample Barber Co. — barbershop website template](cases/demo-barbershop/) | Демо / Demo | HTML, CSS |
| [AURA HALAL STUDIO — salon booking offer](cases/aura-halal-studio/) | Коммерческое предложение / Commercial offer | HTML, CSS, JavaScript, Google Sheets, WhatsApp |
| [Lucio The Barber — barbershop landing](cases/lucio-the-barber/) | Демо / Demo | HTML, CSS, JavaScript |
| [Restaurant CRM demo](cases/restaurant-crm-demo/) | Демо / Demo | HTML, CSS, JavaScript |
| [AI administrator reel pipeline](cases/ai-admin-reel/) | Демо / Demo | Python |
| [Coffee shop — isometric 3D scene](cases/coffee-shop-3d/) | Демо / Demo | Three.js, JavaScript |

## Как устроен наш штаб / How our HQ works

Штаб, это [Agency](agency/): 13 AI-агентов на общей шине сообщений. Радар находит заказы на фриланс-биржах и передаёт их в штаб, где агенты готовят ответ, а контролёр проверяет его перед отправкой человеку.

Our HQ is [Agency](agency/): 13 AI agents on a shared message bus. Radar finds jobs on freelance boards and hands them to the HQ, where agents prepare a reply and a controller checks it before it reaches a human.

```mermaid
flowchart LR
  B[Фриланс-биржи / job boards] --> R[Радар / Radar · n8n]
  R -->|дедуп, лимиты / dedup, caps| G[Gemini: черновик + проверка / draft + review]
  G --> T[Telegram-карточка / card]
  G --> S[Журнал в Google Sheets / journal]
  G -->|POST /api/jobs| A[Agency · FastAPI]
  A --> CH[chief]
  CH --> W[scout · researcher · competitor · copywriter · seo · editor · designer · developer · analyst · community · publisher]
  W --> CT[controller: проверка фактов / fact check]
  CT --> D[Дашборд / dashboard]
```

## Структура / Layout
- [`apexite-site/`](apexite-site/) — код сайта apexite.site (без видео) / site source (videos removed)
- [`agency/`](agency/) — штаб из 13 агентов / the 13-agent HQ
- [`radar/`](radar/) — код узлов n8n для Радара / Radar n8n node code
- [`demos/`](demos/) — демо-страницы, открываются в браузере / demo pages that open in a browser
- [`cases/`](cases/) — описания всех проектов; код лежит в `cases/<проект>/code` / descriptions of every project; code is in `cases/<project>/code`

## Безопасность / Security
Ключи, токены, id таблиц и адреса вебхуков заменены заглушками (`YOUR_...`). Секреты задаются через `.env` или `wrangler secret`. Данные клиентов не публикуются.

Keys, tokens, sheet ids and webhook URLs are replaced with placeholders (`YOUR_...`). Secrets go in `.env` or `wrangler secret`. Client data is not published.

## Контакты / Contact
[apexite.site](https://apexite.site) · apexite2026@gmail.com
