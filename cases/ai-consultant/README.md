# AI consultant widget / AI-консультант на сайте

**Статус / Status:** Работает / Live

## RU
**Что это и зачем.** Виджет на сайте отвечает посетителям по базе знаний на трёх языках и ведёт к заявке.

**Как работает.** Браузер шлёт вопрос в `/api/*` Worker'а, Worker спрашивает Gemini с базой знаний `assets/consultant-kb.*.json`. Без ключа виджет отвечает из базы прямо в браузере. Лимит 10 запросов в минуту на IP.

**Стек.** Vanilla JS, Cloudflare Workers, Gemini API

**Где код и как запустить.** Код: `apexite-site/assets/consultant.js`, `consultant.css`, `consultant-kb.*.json`, `worker/index.js`, описание в `apexite-site/docs/CONSULTANT.md`.

## EN
**What it is and why.** A site widget that answers visitors from a knowledge base in three languages and leads them to a request.

**How it works.** The browser sends the question to the Worker's `/api/*`; the Worker asks Gemini with the knowledge base `assets/consultant-kb.*.json`. Without a key the widget answers from the base in the browser. Rate limit: 10 requests per minute per IP.

**Stack.** Vanilla JS, Cloudflare Workers, Gemini API

**Code and how to run.** Code: `apexite-site/assets/consultant.js`, `consultant.css`, `consultant-kb.*.json`, `worker/index.js`; notes in `apexite-site/docs/CONSULTANT.md`.
