# FinPilot AI — личный учёт финансов / personal finance tracker

**Статус / Status:** Личный прототип / Personal prototype

![FinPilot AI: expenses, limits and balance (example data)](screenshots/app.png)


## RU
**Что это и зачем.** Мобильное веб-приложение (один HTML-файл) для учёта расходов: пишешь трату обычным текстом, приложение разбирает её по категориям и следит за лимитами и долгами.

**Как работает.** Свободный текст → разбор через Gemini (если пользователь ввёл свой ключ) или простыми правилами без ключа → категория и лимит → данные в `localStorage`. При пропадании сети записи ждут в очереди, затем уходят в Google Таблицу через webhook Apps Script.

**Данные.** Имена и суммы долгов в публикации заменены примерами, адрес webhook и ключи заменены заглушками. Ключ Gemini хранится только в браузере пользователя.

**Стек.** HTML, CSS, vanilla JavaScript, Gemini API, Google Apps Script, Google Sheets

**Где код и как запустить.** [`code/index.html`](code/index.html): откройте в браузере. Для синхронизации укажите свой адрес webhook вместо `YOUR_APPS_SCRIPT_DEPLOYMENT_ID`.

## EN
**What it is and why.** A mobile web app (one HTML file) for tracking expenses: type a spending line in plain text, the app sorts it into categories and watches limits and debts.

**How it works.** Free text → parsed by Gemini (if the user enters their own key) or by simple rules without a key → category and limit → data in `localStorage`. When offline, entries wait in a queue and are sent to a Google Sheet through an Apps Script webhook later.

**Data.** Names and debt amounts are replaced with examples; the webhook URL and keys are replaced with placeholders. The Gemini key lives only in the user's browser.

**Stack.** HTML, CSS, vanilla JavaScript, Gemini API, Google Apps Script, Google Sheets

**Code and how to run.** [`code/index.html`](code/index.html): open in a browser. For sync, set your own webhook URL instead of `YOUR_APPS_SCRIPT_DEPLOYMENT_ID`.
