// EXT RADAR. Merge director verdict, re-check fit/halal, max 8 cards per Baku day (both sources), build card + state file.
const DAILY_CARD_CAP = 15;
const bakuDay = new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10);
const state = $('EXT — Dedup + Price + Cap').first().json.extState || { seen: {}, cardsByDay: {} };
state.cardsByDay = state.cardsByDay || {};
const leads = $('EXT — Specialist Gate (fit ≥ 70)').all().map(x => x.json ?? {});
const responses = $input.all().map(x => x.json ?? {});
const NL = String.fromCharCode(10);
function parse(res) {
  const raw = res?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  if (!raw) return null;
  try { return JSON.parse(String(raw).replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/, '')); } catch { return null; }
}
const fmt = n => (n == null || n === '' ? '—' : String(Math.round(Number(n) * 100) / 100));
const cards = [];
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
  const isFl = lead.platform === 'Freelancer.com';
  const days = Number.isInteger(Number(a.estimatedDays)) && Number(a.estimatedDays) > 0 ? Number(a.estimatedDays) + ' дн.' : 'уточнить';
  const price = lead.priceOk ? lead.priceAmount + ' ' + lead.currency : 'не рассчитана — ' + lead.priceNote;
  const usd = lead.priceOk && lead.usdRate && lead.currency !== 'USD' ? ' (≈ ' + Math.round(lead.priceAmount * lead.usdRate) + ' USD)' : '';
  const budget = lead.budgetMin == null ? 'не указан' : (lead.budgetMin === lead.budgetMax ? fmt(lead.budgetMin) : fmt(lead.budgetMin) + '–' + fmt(lead.budgetMax)) + ' ' + lead.currency;
  const lines = [
    'ВНЕШНИЙ ИСТОЧНИК — ' + lead.platform + ' — карточка ' + state.cardsByDay[bakuDay] + '/' + DAILY_CARD_CAP + ' за сегодня',
    'Проект: ' + lead.title,
    'Бюджет заказчика: ' + budget + (lead.paymentPeriod && lead.paymentPeriod !== 'fixed' ? ' (' + lead.paymentPeriod + ')' : ''),
    isFl ? 'Ставок: ' + lead.bidCount + ' | средняя: ' + (lead.bidAvg == null ? 'нет данных' : fmt(lead.bidAvg) + ' ' + lead.currency) : null,
    'Предлагаемая цена: ' + price + usd + (lead.priceOk ? ' — ' + lead.priceNote : ''),
    lead.priceOk && Number(lead.budgetMax) > 0 && lead.priceAmount > Number(lead.budgetMax) ? '⚠️ Цена выше максимума заказчика (' + fmt(lead.budgetMax) + ' ' + lead.currency + ') — реши сам, ставить по рынку или по бюджету.' : null,
    'Срок: ' + days,
    'Fit: ' + fmt(fit) + '/100 | Халяль: ' + (a.halalStatus || '—') + (halal === 'allowed' ? '' : ' — ПРОВЕРЬ САМ: ' + String(a.halalReason || '').slice(0, 150)),
    'Директор (ИИ): ' + verdict + (d && d.directorNotes ? ' — ' + String(d.directorNotes).slice(0, 200) : ''),
    'Кратко: ' + String(a.summary || '').slice(0, 250),
    Array.isArray(a.risks) && a.risks.length ? 'Риски: ' + a.risks.slice(0, 2).join('; ').slice(0, 250) : null,
    '',
    'Черновик отклика (скопировать):',
    String(a.proposalDraft || 'Черновик не сформирован.').slice(0, 1400),
    '',
    a.proposalDraftRu ? 'Перевод на русский (не отправлять):' + NL + String(a.proposalDraftRu).slice(0, 1400) + NL : null,
    'Ссылка: ' + lead.url,
    '',
    isFl ? 'Freelancer.com — отклик вручную, бесплатно 6 ставок/мес.' : 'Источник openradar.fun: данные с задержкой ~12 ч, проверь, открыт ли проект. Отклик вручную.'
  ].filter(l => l !== null);
  cards.push({ leadId: lead.id, platform: lead.platform, title: lead.title, url: lead.url, fitScore: fit, directorVerdict: verdict, cardText: lines.join(NL).slice(0, 4000) });
}
if (!cards.length) return [];
const b64 = s => (typeof Buffer !== 'undefined' ? Buffer.from(s, 'utf8').toString('base64') : btoa(unescape(encodeURIComponent(s))));
const stateBinary = { data: { data: b64(JSON.stringify(state)), mimeType: 'application/json', fileName: 'apexide_ext_radar_state.json' } };
return cards.map(c => ({ json: c, binary: stateBinary }));
