# APEXITE website / сайт apexite.site

**Статус / Status:** Работает / Live

![apexite.site: home page](screenshots/home.png)


## RU
**Что это и зачем.** Сайт агентства на трёх языках (RU, EN, AZ): услуги, отрасли, продукты, кейсы, контакты. 276 статических страниц собираются из JSON или Google-таблицы.

**Как работает.** `tools/sheet-sync.mjs` загружает контент из таблицы в `content/*.json`, `tools/build.mjs` собирает страницы с hreflang, canonical, Open Graph и JSON-LD. Cloudflare Worker (`worker/index.js`) отдаёт статику и обслуживает `/api/*` для AI-консультанта.

**Стек.** HTML, CSS, vanilla JS, Node.js (build), Cloudflare Workers, Google Sheets, Gemini API

**Где код и как запустить.** Код: [`/apexite-site`](../../apexite-site). Запуск: `cd apexite-site && node tools/build.mjs`, затем `npx wrangler dev`. Ключ Gemini задаётся секретом: `npx wrangler secret put GEMINI_API_KEY`.

## EN
**What it is and why.** The agency website in three languages (RU, EN, AZ): services, industries, products, cases, contacts. 276 static pages are generated from JSON or a Google Sheet.

**How it works.** `tools/sheet-sync.mjs` pulls content from a sheet into `content/*.json`; `tools/build.mjs` builds pages with hreflang, canonical, Open Graph and JSON-LD. A Cloudflare Worker (`worker/index.js`) serves static files and `/api/*` for the AI consultant.

**Stack.** HTML, CSS, vanilla JS, Node.js (build), Cloudflare Workers, Google Sheets, Gemini API

**Code and how to run.** Code: [`/apexite-site`](../../apexite-site). Run: `cd apexite-site && node tools/build.mjs`, then `npx wrangler dev`. The Gemini key is a secret: `npx wrangler secret put GEMINI_API_KEY`.
