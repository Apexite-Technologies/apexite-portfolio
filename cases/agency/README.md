# Agency — team of 13 AI agents

**Статус / Status:** Внутренний проект / Internal project

## RU
**Что это и зачем.** Штаб из 13 агентов (руководитель, контролёр, разведчик, копирайтер, SEO, дизайнер, аналитик и др.), который принимает заказы из Радара и готовит черновики откликов и отчёты.

**Как работает.** FastAPI-сервис: агенты общаются через общую шину сообщений на SQLite, без одобрения контролёра отчёт не уходит, проверщик без LLM ищет в черновике непроверяемые утверждения (например, про «нашу команду»). Без ключа Gemini работает в mock-режиме. n8n отправляет заказы в `POST /api/jobs` с Bearer-токеном. Отправка откликов всегда ручная.

**Стек.** Python, FastAPI, SQLite, Docker Compose, Gemini API, n8n, pytest

**Где код и как запустить.** Код: [`agency/`](../../agency/). Запуск: `cd agency && docker compose up -d`, дашборд на http://127.0.0.1:8000. Без ключа Gemini работает в демо-режиме. Страница штаба: [`demos/agents-hq/`](../../demos/agents-hq/).

## EN
**What it is and why.** A team of 13 agents (chief, controller, scout, copywriter, SEO, designer, analyst and more) that takes jobs from Radar and prepares draft replies and reports.

**How it works.** A FastAPI service: agents talk over a shared SQLite message bus, and no report goes out without the controller's approval; a rule-based checker (no LLM) flags unverifiable claims in drafts (e.g. "our team"). Without a Gemini key it runs in mock mode. n8n posts jobs to `POST /api/jobs` with a Bearer token. Sending replies is always manual.

**Stack.** Python, FastAPI, SQLite, Docker Compose, Gemini API, n8n, pytest

**Code and how to run.** Code: [`agency/`](../../agency/). Run: `cd agency && docker compose up -d`, dashboard at http://127.0.0.1:8000. Without a Gemini key it runs in demo mode. HQ page: [`demos/agents-hq/`](../../demos/agents-hq/).
