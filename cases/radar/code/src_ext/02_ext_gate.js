// EXT RADAR. Parse specialist JSON; only fit >= 70, not REJECT, not prohibited go to the director (saves Gemini calls).
const leads = $('EXT — Dedup + Price + Cap').all().map(x => x.json ?? {});
const responses = $input.all().map(x => x.json ?? {});
function parse(res) {
  const raw = res?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  if (!raw) return null;
  try { return JSON.parse(String(raw).replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/, '')); } catch { return null; }
}
const out = [];
for (let i = 0; i < leads.length; i++) {
  const lead = leads[i];
  const a = parse(responses[i]);
  if (!a) continue; // Gemini не ответил — проект пропускаем (он уже помечен как просмотренный)
  const fit = Number(a.fitScore);
  const halal = String(a.halalStatus || '').toLowerCase();
  const rec = String(a.recommendation || 'REVIEW').toUpperCase();
  if (!Number.isFinite(fit) || fit < 70 || rec === 'REJECT' || halal === 'prohibited') continue;
  const { geminiPrompt, extState, ...leadNoPrompt } = lead;
  const directorPrompt = 'Ты — Директор студии APEXIDE. Специалист подготовил оценку проекта с площадки ' + lead.platform + ' и черновик отклика. Проверь и при необходимости исправь.\n\nПРОВЕРЬ:\n'
    + '1) Тон — уверенная профессиональная студия. Фразы «нет опыта», «впервые», «пробный этап» перепиши. Выдуманных клиентов, проектов, цифр, рейтингов, отзывов и гарантий быть не должно — убери. Реальные факты профиля (n8n и Make; WhatsApp Business Cloud API; Google Sheets; парсинг 5 297 ссылок и отбор 336 чатов из 60 000 записей; лендинги, сайты, дизайн) упоминать можно.\n'
    + '2) Халяль: азартные игры, adult/интим, алкоголь, табак, наркотики, мошенничество, ростовщичество/кредиты, страхование, музыка, сгенерированные изображения/видео людей = prohibited; сомнения = needs_human_review.\n'
    + '3) Отклик 600-900 знаков на языке проекта (' + lead.language + '), приветствие в начале, вежливое завершение и подпись «YOUR_NAME, APEXIDE». Структура: суть задачи, пример из профиля (если уместен), план в 3 шага, 1-2 вопроса, срок, призыв ответить. Без восклицательных знаков и шаблонов.\n'
    + '4) Никаких контактов, ссылок, email, мессенджеров и предложений общаться вне площадки.\n'
    + '5) ' + (lead.priceOk ? 'Если в тексте названа цена, она должна быть ровно ' + lead.priceAmount + ' ' + lead.currency + '.' : 'Конкретную сумму в тексте не называть.') + ' Срок реалистичен.\n\n'
    + 'Если всё хорошо — directorVerdict = APPROVE; если исправил — FIXED; если брать нельзя — REJECT и recommendation = REJECT. Если язык отклика не русский, обнови proposalDraftRu — точный перевод итогового отклика на русский; если русский — пустая строка. directorNotes — по-русски, до 200 знаков.\n\n'
    + 'Верни только JSON с полями: fitScore, recommendation, summary, estimatedDays, risks, clarifyingQuestions, halalStatus, halalReason, proposalDraft, proposalDraftRu, directorVerdict, directorNotes.\n\n'
    + 'ПРОЕКТ: ' + JSON.stringify({ title: lead.title, description: String(lead.text || '').slice(0, 4000), budget: [lead.budgetMin, lead.budgetMax, lead.currency] })
    + '\n\nОТВЕТ СПЕЦИАЛИСТА: ' + JSON.stringify(a);
  out.push({ json: { ...leadNoPrompt, specialist: a, directorPrompt } });
}
return out;
