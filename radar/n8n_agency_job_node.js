// n8n Code node "Agency — job" (Run Once for All Items).
// Parallel branch: turns a Radar lead card into a job for Agency (POST /api/jobs).
// Skips leads the AI director rejected and leads the AI did not answer.
const str = v => (v == null ? '' : typeof v === 'object' ? (() => { try { return JSON.stringify(v); } catch { return ''; } })() : String(v));
const out = [];
for (const it of $input.all()) {
  const r = it.json || {};
  if (!r.leadId) continue;
  const d = String(r.directorDecision || '');
  if (d.startsWith('DO_NOT_BID') || d === 'HOLD_AI_ERROR' || r.status === 'AI_UNAVAILABLE') continue;
  const title = str(r.title).slice(0, 300);
  if (!title) continue;
  out.push({ json: {
    source: str(r.platform || r.source || 'Freelancehunt').toLowerCase(),
    ext_id: str(r.leadId),
    title,
    description: str(r.description || r.summary || r.text || '').slice(0, 4000),
    budget: [str(r.budget), str(r.currency)].filter(Boolean).join(' '),
  } });
}
return out;
