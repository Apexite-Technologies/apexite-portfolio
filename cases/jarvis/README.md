# JARVIS — internal assistant

**Статус / Status:** Внутренний прототип / Internal prototype

## RU
**Что это и зачем.** Внутренний AI-ассистент: Telegram-бот, локальные модели, эксперименты с голосом.

**Как работает.** Прототип, не готовый продукт.

**Стек.** Telegram Bot API, n8n, Gemini API

**Где код и как запустить.** Telegram-бот для локальной модели Ollama (long polling, без открытых портов, не выполняет команды): [`code/telegram-ollama-bot/`](code/telegram-ollama-bot/). Токен вводится локально через `configure.py`, в репозитории его нет.

## EN
**What it is and why.** Internal AI assistant: a Telegram bot, local models, voice experiments.

**How it works.** A prototype, not a finished product.

**Stack.** Telegram Bot API, n8n, Gemini API

**Code and how to run.** A Telegram bot for a local Ollama model (long polling, no open ports, cannot run commands): [`code/telegram-ollama-bot/`](code/telegram-ollama-bot/). The token is entered locally via `configure.py` and is not in the repo.
