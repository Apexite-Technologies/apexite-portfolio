// Merge director verdict, re-check fit/halal, enforce 5 cards per Baku day, build the Telegram card text.
const store = $getWorkflowStaticData('global');
store.flRadar = store.flRadar || { seen: {}, cardsByDay: {} };
const state = store.flRadar; state.cardsByDay = state.cardsByDay || {};
const DAILY_CARD_CAP = 5;
const bakuDay = new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10);
const leads = $('Specialist Gate (fit ≥ 70)').all().map(x => x.json ?? {});
const responses = $input.all().map(x => x.json ?? {});
const NL = String.fromCharCode(10);
function parse(res) {
  const raw = res?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  if (!raw) return null;
  try { return JSON.parse(String(raw).replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/, '')); } catch { return null; }
}
const fmt = n => (n == null || n === '' ? '—' : String(Math.round(Number(n) * 100) / 100));
const out = [];
for (let i = 0; i < leads.length; i++) {
  const lead = leads[i];
  const d = parse(responses[i]);
  const a = { ...lead.specialist, ...(d || {}) };
  const verdict = d ? String(d.directorVerdict || '—').toUpperCase() : 'НЕТ ОТВЕТА (показан черновик специалиста)';
  const fit = Number(a.fitScore);
  const halal = String(a.halalStatus || '').toLowerCase();
  if (verdict === 'REJECT' || String(a.recommendation || '').toUpperCase() === 'REJECT') continue;
  if (halal === 'prohibited' || !Number.isFinite(fit) || fit < 70) continue;
  if ((state.cardsByDay[bakuDay] || 0) >= DAILY_CARD_CAP) break;
  state.cardsByDay[bakuDay] = (state.cardsByDay[bakuDay] || 0) + 1;
  const days = Number.isInteger(Number(a.estimatedDays)) && Number(a.estimatedDays) > 0 ? Number(a.estimatedDays) + ' дн.' : 'уточнить';
  const price = lead.priceOk ? lead.priceAmount + ' ' + lead.currency : 'не рассчитана — ' + lead.priceNote;
  const usd = lead.priceOk && lead.usdRate && lead.currency !== 'USD' ? ' (≈ ' + Math.round(lead.priceAmount * lead.usdRate) + ' USD)' : '';
  const lines = [
    'FREELANCER.COM — КАРТОЧКА ' + state.cardsByDay[bakuDay] + '/' + DAILY_CARD_CAP + ' за сегодня',
    'Проект: ' + lead.title,
    'Бюджет заказчика: ' + fmt(lead.budgetMin) + '–' + fmt(lead.budgetMax) + ' ' + lead.currency,
    'Ставок: ' + lead.bidCount + ' | средняя: ' + (lead.bidAvg == null ? 'нет данных' : fmt(lead.bidAvg) + ' ' + lead.currency),
    'Предлагаемая цена: ' + price + usd + (lead.priceOk ? ' — ' + lead.priceNote : ''),
    (lead.priceOk && Number(lead.budgetMax) > 0 && lead.priceAmount > Number(lead.budgetMax) ? '⚠️ Цена выше максимума заказчика (' + fmt(lead.budgetMax) + ' ' + lead.currency + ') — реши сам, ставить по рынку или по бюджету.' : ''),
    'Срок: ' + days,
    'Fit: ' + fmt(fit) + '/100 | Халяль: ' + (a.halalStatus || '—') + (halal === 'allowed' ? '' : ' — ПРОВЕРЬ САМ: ' + String(a.halalReason || '').slice(0, 150)),
    'Директор (ИИ): ' + verdict + (d && d.directorNotes ? ' — ' + String(d.directorNotes).slice(0, 200) : ''),
    'Кратко: ' + String(a.summary || '').slice(0, 250),
    (Array.isArray(a.risks) && a.risks.length ? 'Риски: ' + a.risks.slice(0, 2).join('; ').slice(0, 250) : null),
    '',
    'Черновик отклика (скопировать):',
    String(a.proposalDraft || 'Черновик не сформирован.').slice(0, 1400),
    '',
    (a.proposalDraftRu ? 'Перевод на русский (не отправлять):' + NL + String(a.proposalDraftRu).slice(0, 1400) + NL : null),
    'Ссылка: ' + lead.url,
    '',
    'Freelancer.com — отклик вручную, бесплатно 6 ставок/мес.'
  ].filter(l => l !== null);
  out.push({ json: { leadId: lead.id, title: lead.title, url: lead.url, fitScore: fit, directorVerdict: verdict, cardText: lines.join(NL).slice(0, 4000) } });
}
return out;
