# Stock Monitor

**Статус / Status:** Рабочий прототип / Working prototype

![Stock Monitor on mobile (DEMO data)](screenshots/mobile.png)


## RU
**Что это и зачем.** Контроль остатков по филиалам: импорт CSV, фильтры, отчёт об ошибках, экспорт.

**Как работает.** Проверен локально; подключение к учётным и складским системам настраивается под клиента.

**Стек.** —

**Где код и как запустить.** Шаблон n8n (Webhook → Code → Respond) и демо-CSV: [`code/`](code/). Импортируйте JSON в n8n как новый неактивный workflow.

## EN
**What it is and why.** Stock control by branch: CSV import, filters, error report, export.

**How it works.** Verified locally; connection to accounting and inventory systems is set up per client.

**Stack.** —

**Code and how to run.** n8n template (Webhook → Code → Respond) and demo CSV: [`code/`](code/). Import the JSON into n8n as a new inactive workflow.
