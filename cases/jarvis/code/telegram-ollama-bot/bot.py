"""Private Telegram front end for the user's local Ollama model.

No inbound PC port is opened. Telegram long polling is outbound only.
The bot can chat with Ollama; it cannot execute shell commands or control apps.
"""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parent


def load_env_file() -> None:
    """Load simple KEY=value settings without overriding process variables."""
    env_file = ROOT / ".env"
    if not env_file.exists():
        return
    for raw in env_file.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key, value = key.strip(), value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        if key and key not in os.environ:
            os.environ[key] = value


load_env_file()

BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
ALLOWED_USER = os.getenv("ALLOWED_TELEGRAM_USER_ID", "").strip()
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://127.0.0.1:11439").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3.5:2b").strip()
POLL_TIMEOUT = 25
MAX_HISTORY_MESSAGES = 12
SYSTEM_PROMPT = (
    "Ты — русскоязычный локальный помощник Jarvis. Отвечай ясно и кратко. "
    "Ты работаешь через Telegram и локальную модель Ollama. У тебя нет доступа "
    "к файлам, браузеру, рабочему столу, микрофону и программам на компьютере; "
    "не утверждай, что выполнил действия на ПК. Если просят выполнить действие "
    "на компьютере, объясни, что сейчас бот умеет только отвечать в чате. "
    "Не проси и не раскрывай пароли, токены и секреты."
)


def api_call(url: str, payload: dict[str, Any] | None = None, timeout: int = 45) -> Any:
    data = None if payload is None else json.dumps(payload, ensure_ascii=False).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json; charset=utf-8"} if data else {},
        method="POST" if data else "GET",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def telegram(method: str, payload: dict[str, Any] | None = None) -> Any:
    result = api_call(f"https://api.telegram.org/bot{BOT_TOKEN}/{method}", payload, timeout=35)
    if not result.get("ok", False):
        raise RuntimeError(result.get("description", "Telegram API вернул ошибку"))
    return result


def send_text(chat_id: int, text: str) -> None:
    # Telegram's message limit is 4096 characters; leave some room for entities.
    for offset in range(0, len(text), 3900):
        part = text[offset:offset + 3900]
        telegram("sendMessage", {"chat_id": chat_id, "text": part})


def ollama_ready() -> tuple[bool, str]:
    try:
        result = api_call(f"{OLLAMA_HOST}/api/tags", timeout=3)
        names = [m.get("name", "") for m in result.get("models", [])]
        return OLLAMA_MODEL in names, ", ".join(names) or "моделей не найдено"
    except Exception as exc:  # network/service status only; don't reveal credentials
        return False, str(exc)


def answer(text: str, history: list[dict[str, str]]) -> str:
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend(history[-MAX_HISTORY_MESSAGES:])
    messages.append({"role": "user", "content": text})
    result = api_call(
        f"{OLLAMA_HOST}/api/chat",
        {"model": OLLAMA_MODEL, "messages": messages, "stream": False,
         "think": False, "options": {"temperature": 0.2}},
        timeout=180,
    )
    reply = result.get("message", {}).get("content", "").strip()
    if not reply:
        raise RuntimeError("Модель вернула пустой ответ")
    history.extend([{"role": "user", "content": text}, {"role": "assistant", "content": reply}])
    del history[:-MAX_HISTORY_MESSAGES]
    return reply


def main() -> int:
    if not BOT_TOKEN:
        print("Не задан TELEGRAM_BOT_TOKEN. Заполните .env рядом с bot.py.")
        return 2

    try:
        me = telegram("getMe")
        print(f"Бот запущен: @{me['result']['username']}")
    except Exception as exc:
        safe_error = str(exc).replace(BOT_TOKEN, "[СКРЫТО]")
        print(f"Не удалось проверить Telegram-токен или сеть: {safe_error}")
        return 2

    allowed_id: int | None = int(ALLOWED_USER) if ALLOWED_USER.isdigit() else None
    if allowed_id is None:
        print("Режим привязки: пришлите боту /id; ответы модели закрыты, пока ID не внесён в .env.")
    histories: dict[int, list[dict[str, str]]] = {}
    offset: int | None = None
    print("Ожидаю сообщения. Остановка: Ctrl+C")

    while True:
        try:
            payload: dict[str, Any] = {"timeout": POLL_TIMEOUT, "allowed_updates": ["message"]}
            if offset is not None:
                payload["offset"] = offset
            updates = telegram("getUpdates", payload).get("result", [])
            for update in updates:
                offset = update["update_id"] + 1
                message = update.get("message", {})
                sender_id = message.get("from", {}).get("id")
                chat_id = message.get("chat", {}).get("id")
                chat_type = message.get("chat", {}).get("type")
                text = (message.get("text") or "").strip()
                if sender_id is None or chat_id is None:
                    continue
                if chat_type != "private":
                    continue

                if text == "/id":
                    send_text(chat_id, f"Ваш Telegram user ID: {sender_id}\nВнесите это число в ALLOWED_TELEGRAM_USER_ID в .env, затем перезапустите бота.")
                    continue

                if allowed_id is None or sender_id != allowed_id:
                    # Don't disclose whether the bot is configured or who owns it.
                    if text.startswith("/"):
                        send_text(chat_id, "Бот закрыт для этого аккаунта.")
                    continue

                if text in ("/start", "/help"):
                    send_text(chat_id,
                              "Я подключён к локальному Ollama на вашем компьютере.\n"
                              "Напишите вопрос текстом — отвечу по-русски.\n"
                              "/status — проверить локальную модель; /reset — очистить контекст чата.\n"
                              "Голос можно диктовать через микрофон клавиатуры телефона, чтобы отправить текст.\n"
                              "Сейчас я отвечаю в чате, но не управляю Windows и файлами.")
                elif text == "/status":
                    ready, detail = ollama_ready()
                    label = "доступна" if ready else "не обнаружена/недоступна"
                    send_text(chat_id, f"Ollama: {'доступна' if ready else 'недоступна'}\nМодель {OLLAMA_MODEL}: {label}\nНайдено: {detail}")
                elif text == "/reset":
                    histories.pop(sender_id, None)
                    send_text(chat_id, "Контекст этого чата очищен.")
                elif message.get("voice") or message.get("audio"):
                    send_text(chat_id, "Пока принимаю текст. Нажмите микрофон на клавиатуре телефона, продиктуйте фразу и отправьте её как текст.")
                elif text:
                    try:
                        send_text(chat_id, answer(text, histories.setdefault(sender_id, [])))
                    except urllib.error.URLError as exc:
                        send_text(chat_id, f"Не получилось связаться с Ollama на {OLLAMA_HOST}: {exc.reason}")
                    except Exception as exc:
                        send_text(chat_id, f"Ошибка ответа локальной модели: {exc}")
        except KeyboardInterrupt:
            print("Остановка.")
            return 0
        except Exception as exc:
            safe_error = str(exc).replace(BOT_TOKEN, "[СКРЫТО]")
            print(f"Временная ошибка соединения: {safe_error}")
            time.sleep(3)


if __name__ == "__main__":
    raise SystemExit(main())
