# JARVIS — AI-ассистент / AI assistant

**Статус / Status:** Работает / Working

## RU
**Что это и зачем.** AI-ассистент: Telegram-бот, который отвечает на сообщения, работает с локальными моделями и умеет голосовые сценарии.

**Как работает.** Бот принимает сообщения в Telegram и отвечает с помощью модели; функции дорабатываются.

**Стек.** Telegram Bot API, n8n, Gemini API

**Где код и как запустить.** Telegram-бот для локальной модели Ollama (long polling, без открытых портов, не выполняет команды): [`code/telegram-ollama-bot/`](code/telegram-ollama-bot/). Токен вводится локально через `configure.py`, в репозитории его нет.

## EN
**What it is and why.** An AI assistant: a Telegram bot that answers messages, works with local models and supports voice scenarios.

**How it works.** The bot takes messages in Telegram and replies using a model; features are being extended.

**Stack.** Telegram Bot API, n8n, Gemini API

**Code and how to run.** A Telegram bot for a local Ollama model (long polling, no open ports, cannot run commands): [`code/telegram-ollama-bot/`](code/telegram-ollama-bot/). The token is entered locally via `configure.py` and is not in the repo.
