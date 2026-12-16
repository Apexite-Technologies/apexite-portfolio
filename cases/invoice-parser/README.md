# APEXITE Invoice Parser

**Статус / Status:** Работает / Working

## RU
**Что это и зачем.** Загружаете PDF-счёт, инструмент читает его через Gemini (поставщик, номер, дата, валюта, сумма) и записывает данные в таблицу Google Sheets «Apexide — Invoice Review». Ищет дубли и делает базовую проверку. Принимает также фото счетов.

**Как работает.** Загрузка файла → извлечение полей Gemini → проверка и поиск дубля → строка в таблице. Интеграция с учётными системами подключается под клиента.

**Стек.** n8n, Gemini API, Google Sheets

**Где код и как запустить.** Код workflow распознавания предоставляется по запросу. Дополнительно в [`demo/`](demo/): скрипты, которыми мы делаем тестовый счёт и демо-ролик.

## EN
**What it is and why.** Drop in a PDF invoice and the tool reads it with Gemini (supplier, number, date, currency, total) and writes the data into the Google Sheet "Apexide — Invoice Review". It detects duplicates and runs basic validation. Photos of invoices are accepted too.

**How it works.** File upload → field extraction with Gemini → validation and duplicate check → sheet row. Accounting-system integration is added per client.

**Stack.** n8n, Gemini API, Google Sheets

**Code and how to run.** The recognition workflow code is available on request. Additionally, [`demo/`](demo/) holds the scripts we use to make a test invoice and the demo reel.
