# APEXITE Invoice Parser

**Статус / Status:** Рабочий прототип / Working prototype

## RU
**Что это и зачем.** Распознаёт счета (PDF и фото) через Gemini: поставщик, номер, дата, валюта, сумма. Записывает в Google Sheets, ищет дубли, делает базовую проверку.

**Как работает.** Загрузка файла → извлечение полей Gemini → проверка и поиск дубля → строка в таблице. Интеграция с учётными системами подключается под клиента.

**Стек.** n8n, Gemini API, Google Sheets

**Где код и как запустить.** Код workflow распознавания предоставляется по запросу. В [`demo/`](demo/) лежат скрипты, которыми мы делаем тестовый счёт и демо-ролик.

## EN
**What it is and why.** Reads invoices (PDF and images) with Gemini: supplier, number, date, currency, total. Records them in Google Sheets, detects duplicates, runs basic validation.

**How it works.** File upload → field extraction with Gemini → validation and duplicate check → sheet row. Accounting-system integration is added per client.

**Stack.** n8n, Gemini API, Google Sheets

**Code and how to run.** The recognition workflow code is available on request. [`demo/`](demo/) holds the scripts we use to make a test invoice and the demo reel.
