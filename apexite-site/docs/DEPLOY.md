# APEXITE — сборка и публикация

## Структура
- `content/services.json` — 8 категорий и 64 услуги (тексты RU/EN/AZ, технологии, цены, связанные кейсы, FAQ, SEO).
- `content/products-cases.json` — продукты, внутренние проекты и кейсы со статусами (`production`, `prototype`, `demo`, `pilot-demo`, `concept`, `internal`). Кейс с `"published": false` на сайт не попадает.
- `content/site.json` — контакты, тексты интерфейса, общий FAQ, отрасли, «О компании».
- `tools/build.mjs` — генератор страниц (Node.js 18+, без зависимостей).
- `assets/platform.css`, `assets/platform.js` — стили и форма заявки новых страниц.
- Главная (`index.html`, `az/index.html`, `app.js`, `styles.css`), `/barber-flow/`, `/zernyshki/` генератор не трогает.

## Как править услуги, цены и кейсы (Google-таблица)
Таблица: «APEXITE — контент сайта (услуги, цены, кейсы)», ссылка в `content/sheet-config.json`. Вкладки «Услуги», «Категории», «Кейсы», «FAQ»; правила заполнения на вкладке «Инструкция».

1. Правите таблицу.
2. Забираете изменения в `content/*.json`:
   - если таблица открыта по ссылке на чтение (Настройки доступа → «Все, у кого есть ссылка» → Читатель): `node tools/sheet-sync.mjs`;
   - если нет: в каждой вкладке «Файл → Скачать → CSV», сложить файлы в одну папку и запустить `node tools/sheet-sync.mjs --dir путь/к/папке`.
   Флаг `--dry-run` покажет, что изменится, ничего не записывая. При ошибке в таблице (неизвестная категория, пустой заголовок, не число в цене, ссылка на несуществующий кейс) скрипт ничего не пишет и перечисляет проблемы.
3. `node tools/build.mjs`, проверить, опубликовать (ниже).

Таблица сама по себе сайт не меняет: сайт статический, изменения появляются после сборки и публикации. Продукты (вкладки для них нет) правятся в `content/products-cases.json`.

## Как поменять цену вручную в JSON
В `content/services.json` у услуги блок `pricing`:
```json
"pricing": {"mode": "range", "currency": "AZN", "min": 600, "max": 1500,
            "setup": null, "monthly": null, "apiCostsExtra": true,
            "note": {"ru": "", "en": "", "az": ""}}
```
- `mode`: `quote` — «цена по запросу»; `range` — показать цифры; `proposed` — пометка «предварительные цены».
- Любое поле можно оставить `null` — оно не выводится.

## Сборка
```
node tools/build.mjs
```
Пересоздаёт папки `services/ industries/ products/ cases/ about/ contact/` (и то же в `en/`, `az/`) и `sitemap.xml`.

## Публикация на Cloudflare (Worker `apexitesite`)
Сайт сейчас обновляется вручную. Порядок тот же, что раньше:
1. Cloudflare → Workers & Pages → `apexitesite` → Deployments: запомнить активную версию (для отката).
2. New deployment → загрузить содержимое папки сайта целиком (без `.git`, `content/`, `tools/`, `docs/` — они не нужны в браузере, но и не вредят).
3. Проверить предпросмотр: главная, `/services/`, любая услуга, `/en/services/`, `/az/services/`, форма.
4. Опубликовать. Домен и маршруты не менять.


## Автодеплой из GitHub (Cloudflare Workers Builds)
В репозитории лежат `wrangler.jsonc` (Worker `apexitesite`, сайт раздаётся из корня репозитория) и `.assetsignore` (`content/`, `tools/`, `docs/`, `.git` и конфиги на сайт не попадают).

Подключение (один раз, в дашборде): Cloudflare → Workers & Pages → `apexitesite` → Settings → Build → Connect → GitHub → репозиторий `MusaJafarzade/Apexite.site`.
- Branch: `main`
- Build command: пусто (готовые страницы уже лежат в репозитории; перед коммитом запускать `node tools/build.mjs`)
- Deploy command: `npx wrangler deploy`
- Non-production branch deploy command: `npx wrangler versions upload` (ветки и PR получают ссылку предпросмотра, живой сайт не меняется)
- Root directory: пусто (`/`)

После подключения каждый merge/push в `main` публикует сайт. Откат: Deployments → предыдущая версия → Deploy.
