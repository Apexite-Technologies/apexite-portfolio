#!/usr/bin/env node
// Pulls site content from the Google Sheet (or from CSV files) into content/*.json.
// No dependencies. Usage:
//   node tools/sheet-sync.mjs                 # download from the sheet in content/sheet-config.json
//   node tools/sheet-sync.mjs --dir ./csv     # read CSV files instead (services.csv, categories.csv, cases.csv, faq.csv
//                                             #   or the tab titles: Услуги.csv, Категории.csv, Кейсы.csv, FAQ.csv)
//   add --dry-run to print what would change without writing.
// Then run: node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const C = (f) => path.join(ROOT, 'content', f);
const readJSON = (f) => JSON.parse(fs.readFileSync(C(f), 'utf8'));
const L = ['ru', 'en', 'az'];

const args = process.argv.slice(2);
const dirArg = args.includes('--dir') ? args[args.indexOf('--dir') + 1] : null;
const dryRun = args.includes('--dry-run');

const schema = readJSON('sheet-schema.json');

// RFC 4180 CSV parser: quoted fields, doubled quotes, newlines inside quotes.
export function parseCSV(text) {
  const rows = []; let row = []; let field = ''; let q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

async function loadTab(key) {
  const spec = schema.tabs[key];
  let text;
  if (dirArg) {
    const cands = [`${key}.csv`, `${spec.title}.csv`];
    const f = cands.map((n) => path.join(dirArg, n)).find((p) => fs.existsSync(p));
    if (!f) throw new Error(`No CSV for tab "${spec.title}" in ${dirArg} (tried ${cands.join(', ')})`);
    text = fs.readFileSync(f, 'utf8');
  } else {
    const cfg = readJSON('sheet-config.json');
    const gid = cfg.gids[key];
    const url = `https://docs.google.com/spreadsheets/d/${cfg.spreadsheetId}/export?format=csv&gid=${gid}`;
    let res;
    try { res = await fetch(url, { redirect: 'follow' }); }
    catch (e) { throw new Error(`Could not reach Google Sheets (${e.cause?.code || e.message}). Check the internet connection, or use --dir with CSV files.`); }
    text = await res.text();
    if (!res.ok || /^\s*<(!doctype|html)/i.test(text)) {
      throw new Error(`Could not download tab "${spec.title}" (HTTP ${res.status}). ` +
        'The sheet must be readable by link (Share → Anyone with the link → Viewer), ' +
        'or download the tabs as CSV and use --dir.');
    }
  }
  const rows = parseCSV(text);
  const header = rows[0].map((h) => h.trim());
  const missing = spec.columns.filter((c) => !header.includes(c));
  if (missing.length) throw new Error(`Tab "${spec.title}" is missing columns: ${missing.join(', ')}`);
  return rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])))
    .filter((r) => (r.slug ?? r.service ?? '') !== '' || key === 'faq' && r.q_ru);
}

const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);
const commas = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const yes = (s) => /^(да|yes|true|1|bəli)$/i.test(s.trim());
const num = (s, where) => {
  if (s === '') return null;
  const n = Number(s.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(n)) throw new Error(`${where}: "${s}" is not a number`);
  return n;
};
const tri = (r, k) => Object.fromEntries(L.map((l) => [l, r[`${k}_${l}`] ?? '']));
const triList = (r, k) => Object.fromEntries(L.map((l) => [l, lines(r[`${k}_${l}`] ?? '')]));

const errors = [];
let svcRows, catRows, caseRows, faqRows;
try { [svcRows, catRows, caseRows, faqRows] = await Promise.all(['services', 'categories', 'cases', 'faq'].map(loadTab)); }
catch (e) { console.error(e.message); process.exit(1); }

const services = readJSON('services.json');
const pc = readJSON('products-cases.json');
const site = readJSON('site.json');

// Categories
const categories = catRows.map((r) => ({ slug: r.slug, order: num(r.order, `Категории/${r.slug}/order`) ?? 0,
  title: tri(r, 'title'), summary: tri(r, 'summary') }));
const catSlugs = new Set(categories.map((c) => c.slug));

// Cases (merge onto existing entries to keep fields the sheet does not hold, e.g. category, needsInfo)
const oldCases = new Map(pc.cases.map((c) => [c.slug, c]));
const statuses = new Set(Object.keys(pc.statusLabels));
const cases = caseRows.map((r) => {
  const c = { ...(oldCases.get(r.slug) || { slug: r.slug }) };
  if (r.product) c.product = r.product; else delete c.product;
  if (r.status && !statuses.has(r.status)) errors.push(`Кейсы/${r.slug}: unknown status "${r.status}"`);
  c.status = r.status || null;
  c.published = yes(r.published);
  const t = tri(r, 'title');
  if (L.some((l) => t[l])) c.title = t; else delete c.title;
  c.description = tri(r, 'description');
  c.demoUrls = lines(r.demo_urls);
  return c;
});
const caseSlugs = new Set(cases.map((c) => c.slug));

// FAQ
const faqBy = new Map();
for (const r of faqRows) {
  const item = Object.fromEntries(L.map((l) => [l, [r[`q_${l}`], r[`a_${l}`]]]));
  const k = r.service || '*';
  if (!faqBy.has(k)) faqBy.set(k, []);
  faqBy.get(k).push(item);
}

// Services
const seen = new Set();
const svcList = svcRows.map((r) => {
  const w = `Услуги/${r.slug}`;
  if (seen.has(r.slug)) errors.push(`${w}: duplicate slug`); seen.add(r.slug);
  if (!/^[a-z0-9-]+$/.test(r.slug)) errors.push(`${w}: slug must be latin lowercase with hyphens`);
  if (!catSlugs.has(r.category)) errors.push(`${w}: unknown category "${r.category}"`);
  const mode = r.price_mode || 'quote';
  if (!['quote', 'range', 'proposed'].includes(mode)) errors.push(`${w}: price_mode must be quote, range or proposed`);
  const related = commas(r.related_cases);
  for (const rc of related) if (!caseSlugs.has(rc)) errors.push(`${w}: related case "${rc}" not in Кейсы`);
  const pricing = { mode, currency: r.currency || 'AZN',
    min: num(r.price_min, `${w}/price_min`), max: num(r.price_max, `${w}/price_max`),
    setup: num(r.setup_fee, `${w}/setup_fee`), monthly: num(r.monthly_fee, `${w}/monthly_fee`),
    apiCostsExtra: yes(r.api_costs_extra), note: tri(r, 'price_note') };
  if (mode !== 'quote' && [pricing.min, pricing.max, pricing.setup, pricing.monthly].every((v) => v === null)) {
    errors.push(`${w}: price_mode is ${mode} but no price is filled in`);
  }
  for (const l of L) if (!r[`title_${l}`]) errors.push(`${w}: title_${l} is empty`);
  return { slug: r.slug, category: r.category, order: num(r.order, `${w}/order`) ?? 0, published: yes(r.published),
    title: tri(r, 'title'), short: tri(r, 'short'), pain: tri(r, 'pain'), solution: tri(r, 'solution'),
    features: triList(r, 'features'), deliverables: triList(r, 'deliverables'),
    technologies: commas(r.technologies), timeline: tri(r, 'timeline'), pricing, relatedCases: related,
    faq: faqBy.get(r.slug) || [], seo: { title: tri(r, 'seo_title'), description: tri(r, 'seo_desc') } };
});
for (const k of faqBy.keys()) if (k !== '*' && !seen.has(k)) errors.push(`FAQ: service "${k}" not in Услуги`);

if (errors.length) {
  console.error('Sheet has problems, nothing was written:\n- ' + errors.join('\n- '));
  process.exit(1);
}

const out = {
  'services.json': { ...services, categories, services: svcList },
  'products-cases.json': { ...pc, cases },
  'site.json': { ...site, faq: faqBy.get('*') || [] },
};
for (const [f, data] of Object.entries(out)) {
  const next = JSON.stringify(data, null, 1) + '\n';
  const prev = fs.readFileSync(C(f), 'utf8');
  const changed = JSON.stringify(JSON.parse(prev)) !== JSON.stringify(data);
  console.log(`${f}: ${changed ? 'changed' : 'no changes'}`);
  if (changed && !dryRun) fs.writeFileSync(C(f), next);
}
console.log(`${svcList.length} services, ${categories.length} categories, ${cases.length} cases, ${faqRows.length} FAQ rows.` +
  (dryRun ? ' Dry run: nothing written.' : ' Now run: node tools/build.mjs'));
