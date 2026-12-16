# TeePublic POD — генератор дизайнов / design generator

**Статус / Status:** Внутренний инструмент / Internal tool

## RU
**Что это и зачем.** Print on Demand: n8n-workflow генерирует идеи принтов для одежды (стритвир) и сами картинки вместе с текстами для карточки на TeePublic.

**Как работает.** Ручной запуск → GPT-4o по системному промпту возвращает JSON (заголовок, цитата, автор, описание, теги, `image_prompt`) → список из 5 вариантов → OpenAI Image генерирует вертикальные картинки → ресайз до 1600×2400 → архив `designs.zip`. В промпте жёсткие правила контента: без религиозных атрибуций, политики, 18+ и насилия.

**Стек.** n8n, OpenAI (GPT-4o, Image), JavaScript (Code nodes)

**Где код и как запустить.** [`code/pod_design_pipeline.json`](code/pod_design_pipeline.json): импортируйте в n8n как неактивный workflow и подключите свой ключ OpenAI. Credentials в файле удалены. Загрузка на TeePublic делается вручную.

## EN
**What it is and why.** Print on Demand: an n8n workflow generates apparel print ideas (streetwear) and the images, plus the texts for a TeePublic listing.

**How it works.** Manual trigger → GPT-4o with a system prompt returns JSON (title, quote, author, description, tags, `image_prompt`) → 5 variants → OpenAI Image renders vertical images → resize to 1600×2400 → `designs.zip`. The prompt enforces content rules: no religious attributions, politics, adult content or violence.

**Stack.** n8n, OpenAI (GPT-4o, Image), JavaScript (Code nodes)

**Code and how to run.** [`code/pod_design_pipeline.json`](code/pod_design_pipeline.json): import into n8n as an inactive workflow and attach your own OpenAI key. Credentials are removed from the file. Uploading to TeePublic is done by hand.
