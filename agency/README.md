# Agency — штаб из 13 AI-агентов / a 13-agent AI HQ

**Статус / Status:** внутренний проект, работает у нас / internal project, in use

## RU
Agency, это команда AI-агентов, которая готовит ответы на заказы и контент. Агенты общаются через общую шину сообщений (SQLite), всё видно на дашборде. Владельцу пишет только директор (`chief`), и только после одобрения контролёра (`controller`).

```mermaid
flowchart TB
  R[Радар · n8n] -->|POST /api/jobs, Bearer token| API[FastAPI · app/main.py]
  API --> BUS[(Шина сообщений · SQLite)]
  BUS --> CH[chief · директор]
  CH --> SC[scout] & RS[researcher] & CP[competitor]
  CH --> CW[copywriter] & SEO[seo] & ED[editor]
  CH --> DS[designer] & DV[developer] & AN[analyst]
  CH --> CM[community] & PB[publisher]
  SC & RS & CP & CW & SEO & ED & DS & DV & AN & CM & PB --> BUS
  BUS --> CT[controller · контролёр]
  CT -->|approve| CH
  CT --> CK[checker.py · правила без LLM]
  CH --> DB[Дашборд · http://127.0.0.1:8000]
```

**Агенты** (`app/roster.py`): chief, controller, scout, competitor, copywriter, seo, editor, designer, publisher, analyst, developer, researcher, community.

**Как работает**
1. Задача приходит с дашборда или от Радара через `POST /api/jobs`.
2. Директор раздаёт подзадачи агентам, они отвечают в шину.
3. Контролёр проверяет итог. `checker.py` по правилам ищет обещания и цифры, которые нельзя подтвердить.
4. Без одобрения контролёра отчёт владельцу не уходит. Публикация только вручную.

**Запуск**
```bash
cd agency
cp .env.example .env      # GEMINI_API_KEY и DASHBOARD_TOKEN
docker compose up -d      # дашборд: http://127.0.0.1:8000
pytest -q                 # тесты
```
Без `GEMINI_API_KEY` включается демо-режим (MOCK): механика работает, тексты заглушки.

**Что проверено тестами:** владельцу пишет только `chief`; approve/reject только у `controller`; отчёт без approve возвращается контролёру; лимит сообщений на задачу; сбой LLM не роняет остальных.

**Честно, чего пока нет:** агенты работают только с текстом, без доступа к Instagram, Metricool и рендеру видео. Автопубликации нет.

Связка с Радаром: [`docs/N8N_RADAR.md`](docs/N8N_RADAR.md). Страница штаба (демо): [`../demos/agents-hq/`](../demos/agents-hq/). Демо-ассистент барбершопа: [`demo_assistant/`](demo_assistant/).

## EN
Agency is a team of AI agents that prepares replies to freelance jobs and content. The agents talk over a shared message bus (SQLite), and everything is visible on a dashboard. Only the director (`chief`) reports to the owner, and only after the `controller` approves.

**How it works**
1. A job comes from the dashboard or from Radar via `POST /api/jobs`.
2. The director splits it into subtasks for the agents, who answer on the bus.
3. The controller reviews the result. `checker.py` uses rules, not an LLM, to flag promises and figures that can't be verified.
4. Nothing reaches the owner without the controller's approval. Publishing is manual.

**Run:** `cp .env.example .env`, then `docker compose up -d`; dashboard at http://127.0.0.1:8000. Without `GEMINI_API_KEY` it runs in demo (MOCK) mode.

**Not done yet:** agents are text-only, with no access to Instagram, Metricool or video rendering. No auto-publishing.

**Stack:** Python, FastAPI, SQLite, Gemini API, Docker, n8n.
