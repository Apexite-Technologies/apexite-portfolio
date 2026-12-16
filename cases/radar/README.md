# RADAR — freelance job monitor (n8n)

**Статус / Status:** Внутренний проект / Internal project

## RU
**Что это и зачем.** Агент в n8n следит за новыми проектами на фриланс-биржах, ИИ оценивает их и пишет черновик отклика, карточка приходит в Telegram. Отклик отправляется только после подтверждения человеком.

**Как работает.** Сбор лидов → дедупликация и лимит → Gemini-специалист пишет черновик → Gemini-директор проверяет → карточка в Telegram, строка в журнал Google Sheets, заказ в Agency.

**Стек.** n8n, JavaScript (Code nodes), Gemini API, Telegram Bot API, Google Sheets, Apps Script

**Где код и как запустить.** Код узлов: [`/radar`](../../radar). Полная схема workflow будет добавлена после чистки от ключей.

## EN
**What it is and why.** An n8n agent watches new projects on freelance marketplaces; AI scores them and drafts a reply; a card arrives in Telegram. Replies are sent only after human approval.

**How it works.** Lead collection → dedup and cap → a Gemini specialist drafts → a Gemini director reviews → Telegram card, Google Sheets journal row, job for Agency.

**Stack.** n8n, JavaScript (Code nodes), Gemini API, Telegram Bot API, Google Sheets, Apps Script

**Code and how to run.** Node code: [`/radar`](../../radar). The full workflow export will be added after removing credentials.
