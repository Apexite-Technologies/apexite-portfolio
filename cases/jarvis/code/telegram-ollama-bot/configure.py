"""First-run configuration; the bot token is typed locally and never echoed."""

from __future__ import annotations

import getpass
from pathlib import Path


ROOT = Path(__file__).resolve().parent
ENV_PATH = ROOT / ".env"


def read_current() -> dict[str, str]:
    values: dict[str, str] = {}
    if ENV_PATH.exists():
        for raw in ENV_PATH.read_text(encoding="utf-8-sig").splitlines():
            if "=" in raw and not raw.lstrip().startswith("#"):
                key, value = raw.split("=", 1)
                values[key.strip()] = value.strip().strip("\"'")
    return values


def main() -> int:
    current = read_current()
    print("Настройка отдельного Telegram-моста. Токен не показывается и не отправляется в чат.")
    token = getpass.getpass("Токен от @BotFather (Enter — оставить сохранённый): ").strip()
    if not token:
        token = current.get("TELEGRAM_BOT_TOKEN", "")
    if not token or ":" not in token:
        print("Токен не указан или имеет неверный формат; настройки не сохранены.")
        return 2

    old_id = current.get("ALLOWED_TELEGRAM_USER_ID", "")
    user_id = input(f"Ваш числовой Telegram user ID [{old_id or 'пока пусто'}]: ").strip() or old_id
    if user_id and not user_id.isdigit():
        print("ID должен состоять из цифр; настройки не сохранены.")
        return 2

    host = input(f"Адрес Ollama [{current.get('OLLAMA_HOST', 'http://127.0.0.1:11439')}]: ").strip()
    host = host or current.get("OLLAMA_HOST", "http://127.0.0.1:11439")
    model = input(f"Модель [{current.get('OLLAMA_MODEL', 'qwen3.5:2b')}]: ").strip()
    model = model or current.get("OLLAMA_MODEL", "qwen3.5:2b")

    text = (
        "# Локальные настройки Telegram-моста; не публикуйте этот файл.\n"
        f"TELEGRAM_BOT_TOKEN={token}\n"
        f"ALLOWED_TELEGRAM_USER_ID={user_id}\n"
        f"OLLAMA_HOST={host}\n"
        f"OLLAMA_MODEL={model}\n"
    )
    ENV_PATH.write_text(text, encoding="utf-8")
    print("Сохранено локально. Токен не выводился на экран.")
    if not user_id:
        print("Сначала запустите bot.py, отправьте боту /id, затем снова запустите configure.py и внесите ID.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
