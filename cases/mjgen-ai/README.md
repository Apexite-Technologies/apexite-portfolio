# MJGen AI — генератор лендингов и офферов для барбершопов / landing and outreach generator

**Статус / Status:** Работает / Working tool

![MJGen AI: personal landing preview with design, colour and font controls (example data)](screenshots/tool.png)


## RU
**Что это и зачем.** Один HTML-файл, сделанный в Gemini. В него один раз загрузили распарсенный список адресов барбершопов. Из списка выбираешь заведение, и инструмент собирает для него быстрый персональный лендинг: подставляет название и город, даёт на выбор несколько дизайнов, цветовых схем и шрифтов. Сразу же пишет текст предложения для письма или сообщения в Instagram.

**Как работает.** Список заведений → выбор → выбор дизайна, цвета и шрифта → ссылка на демо-лендинг под это заведение → готовый текст оффера с «крючком» (например, нет сайта в Google Maps).

**Результат.** Инструмент работает: из списка заведений за пару минут получается персональное демо-предложение — лендинг и готовый текст для письма или Instagram.

**Данные.** В публикации — 3 вымышленных примера заведений. Свой список подставляется в массив `US_50_LEADS`.

**Стек.** HTML, Tailwind (CDN), vanilla JavaScript, генерация в Gemini

**Где код и как запустить.** [`code/MJGen_AI.html`](code/MJGen_AI.html): откройте в браузере. Чтобы подставить свои данные, замените массив `US_50_LEADS`.

## EN
**What it is and why.** A single HTML file built with Gemini. A parsed list of barbershop addresses was loaded into it once. You pick a shop from the list and the tool builds a quick personal landing page for it: it fills in the name and city and offers several designs, colour schemes and fonts. It also writes the offer text for an email or an Instagram message right away.

**How it works.** Shop list → pick one → pick design, colour and font → a demo landing link for that shop → ready offer text with a hook (for example, no website in Google Maps).

**Result.** The tool works: from a list of shops you get a personal demo offer in minutes: a landing page plus ready text for an email or Instagram message.

**Data.** This publication includes 3 fictional example shops. Put your own list into the `US_50_LEADS` array.

**Stack.** HTML, Tailwind (CDN), vanilla JavaScript, built with Gemini

**Code and how to run.** [`code/MJGen_AI.html`](code/MJGen_AI.html): open in a browser. To use your own data, replace the `US_50_LEADS` array.
