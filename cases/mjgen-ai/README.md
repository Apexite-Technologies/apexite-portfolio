# MJGen AI — генератор лендингов и офферов для барбершопов / landing and outreach generator

**Статус / Status:** Работает, но лидов не принёс / Works, but brought no leads

## RU
**Что это и зачем.** Один HTML-файл, сделанный в Gemini. В него один раз загрузили распарсенный список адресов барбершопов. Из списка выбираешь заведение, и инструмент собирает для него быстрый персональный лендинг: подставляет название и город, даёт на выбор несколько дизайнов, цветовых схем и шрифтов. Сразу же пишет текст предложения для письма или сообщения в Instagram.

**Как работает.** Список заведений → выбор → выбор дизайна, цвета и шрифта → ссылка на демо-лендинг под это заведение → готовый текст оффера с «крючком» (например, нет сайта в Google Maps).

**Честный итог.** Инструмент работает до сих пор. Но рассылка по почте и в Instagram не принесла ни одного лида: письма и сообщения, судя по всему, никто не открывал. Вывод для кейса: идея быстрых демо-лендингов рабочая, а холодный канал доставки оказался слабым местом.

**Данные.** Реальный список заведений (публичные бизнесы, которым мы писали) из публикации убран. В файле остались 3 вымышленных примера.

**Стек.** HTML, Tailwind (CDN), vanilla JavaScript, генерация в Gemini

**Где код и как запустить.** [`code/MJGen_AI.html`](code/MJGen_AI.html): откройте в браузере. Чтобы подставить свои данные, замените массив `US_50_LEADS`.

## EN
**What it is and why.** A single HTML file built with Gemini. A parsed list of barbershop addresses was loaded into it once. You pick a shop from the list and the tool builds a quick personal landing page for it: it fills in the name and city and offers several designs, colour schemes and fonts. It also writes the offer text for an email or an Instagram message right away.

**How it works.** Shop list → pick one → pick design, colour and font → a demo landing link for that shop → ready offer text with a hook (for example, no website in Google Maps).

**Honest result.** The tool still works. The email and Instagram outreach brought no leads at all: the messages apparently were not opened. Takeaway: quick demo landings are a workable idea; the cold delivery channel was the weak part.

**Data.** The real list of businesses (public businesses we contacted) is removed from this publication. The file keeps 3 fictional examples.

**Stack.** HTML, Tailwind (CDN), vanilla JavaScript, built with Gemini

**Code and how to run.** [`code/MJGen_AI.html`](code/MJGen_AI.html): open in a browser. To use your own data, replace the `US_50_LEADS` array.
