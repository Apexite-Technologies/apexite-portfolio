#!/usr/bin/env node
// APEXITE static page generator. No dependencies: `node tools/build.mjs`
// Reads content/*.json and writes service, category, product, case, industry,
// about and contact pages in RU (/), EN (/en/) and AZ (/az/). Existing pages
// (/, /az/, /barber-flow/, /zernyshki/) are never touched, except sitemap.xml.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8'));
const site = read('site.json');
const { categories, services } = read('services.json');
const { products, cases, statusLabels } = read('products-cases.json');
const LANGS = site.langs;
const BUILD_ID = process.env.APEXITE_BUILD_ID || new Date().toISOString().slice(0, 10).replace(/-/g, '');
// Cache-busting version of the AI consultant widget (assets/consultant.js + .css). Bump when they change.
const CONSULTANT_V = '20261209';

// Generated sections. Each is fully owned by the generator and rebuilt from scratch.
const SECTIONS = ['services', 'industries', 'products', 'cases', 'about', 'contact'];

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (obj, L) => (obj && typeof obj === 'object' && !Array.isArray(obj)) ? (obj[L] ?? obj.ru ?? '') : (obj ?? '');
const ui = L => site.ui[L];
const pre = L => site.langPrefix[L];
const url = (L, path) => `${pre(L)}/${path}`.replace(/\/+/g, '/');
const abs = p => site.domain + p;
const svcBySlug = Object.fromEntries(services.map(s => [s.slug, s]));
const catBySlug = Object.fromEntries(categories.map(c => [c.slug, c]));
const prodBySlug = Object.fromEntries(products.map(p => [p.slug, p]));
const pubServices = services.filter(s => s.published !== false).sort((a, b) => a.order - b.order);
const pubCases = cases.filter(c => c.published !== false);
const svcUrl = (L, s) => url(L, `services/${s.category}/${s.slug}/`);
const catUrl = (L, c) => url(L, `services/${c.slug}/`);
const caseUrl = (L, c) => url(L, `cases/${c.slug}/`);
const prodUrl = (L, p) => url(L, `products/${p.slug}/`);

const STATUS_CLASS = { production: 'ok', prototype: 'proto', demo: 'demo', 'pilot-demo': 'demo', concept: 'concept', 'in-development': 'concept', internal: 'internal', live: 'ok', offer: 'concept' };
const statusBadge = (st, L) => st
  ? `<span class="px-status px-status-${STATUS_CLASS[st] || 'demo'}">${esc(t(statusLabels[st], L))}</span>`
  : `<span class="px-status px-status-concept">${esc(ui(L).case_status_unknown)}</span>`;

function money(n, cur) { return `${Number(n).toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} ${cur}`; }
function priceBlock(p, L) {
  const u = ui(L);
  if (!p || p.mode === 'quote' || p.mode == null) {
    return `<p>${esc(u.price_quote)}</p>${p && p.apiCostsExtra ? `<p class="px-muted">${esc(u.price_api)}</p>` : ''}`;
  }
  const cur = p.currency || 'AZN';
  const rows = [];
  if (p.min != null || p.max != null) {
    const range = p.min != null && p.max != null ? `${money(p.min, '').trim()} – ${money(p.max, cur)}`
      : p.min != null ? `${u.price_from} ${money(p.min, cur)}` : `${u.price_to} ${money(p.max, cur)}`;
    rows.push(`<p class="px-price">${esc(range.trim())}</p>`);
  }
  if (p.setup != null) rows.push(`<p>${esc(u.price_setup)}: <b>${esc(money(p.setup, cur))}</b></p>`);
  if (p.monthly != null) rows.push(`<p>${esc(u.price_monthly)}: <b>${esc(money(p.monthly, cur))}</b></p>`);
  if (Array.isArray(p.plans)) rows.push(`<div class="px-plans">${p.plans.map(pl => `<div class="px-plan"><b>${esc(pl.name)}</b><span>${esc(money(pl.monthly, cur))} / ${esc(u.price_monthly.toLowerCase())}</span><span>${esc(u.price_setup)}: ${esc(money(pl.setup, cur))}</span></div>`).join('')}</div>`);
  if (p.mode === 'proposed') rows.unshift(`<p class="px-flag">${esc(t(p.note, L) || u.price_proposed)}</p>`);
  if (p.apiCostsExtra) rows.push(`<p class="px-muted">${esc(u.price_api)}</p>`);
  const note = t(p.note, L); if (note && p.mode !== 'proposed') rows.push(`<p class="px-muted">${esc(note)}</p>`);
  return rows.join('');
}

const list = items => `<ul class="px-list">${(items || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
const chips = items => `<div class="px-chips">${(items || []).map(i => `<span>${esc(i)}</span>`).join('')}</div>`;

function waLink(L, text) { return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`; }

function header(L, active, altPaths) {
  const u = ui(L);
  const nav = [
    ['home', site.homeUrl[L], u.nav_home], ['services', url(L, 'services/'), u.nav_services], ['industries', url(L, 'industries/'), u.nav_industries],
    ['products', url(L, 'products/'), u.nav_products], ['cases', url(L, 'cases/'), u.nav_cases], ['about', url(L, 'about/'), u.nav_about], ['contact', url(L, 'contact/'), u.nav_contact],
  ];
  const langs = LANGS.map(l => `<a href="${esc(altPaths[l])}" hreflang="${l}" lang="${l}"${l === L ? ' aria-current="true" class="on"' : ''}>${l.toUpperCase()}</a>`).join('');
  return `<a class="px-skip" href="#main">${esc(u.skip)}</a>
<header class="px-top">
  <a class="px-brand" href="${esc(site.homeUrl[L])}" aria-label="APEXITE Technologies"><svg viewBox="0 0 96 96" aria-hidden="true"><path d="M12 67h17V49H12z"/><path d="M39 67h17V31H39z"/><path d="M66 67h17V13H66z"/><path d="M10 77h76"/><path d="m16 45 26-18 18-6"/><circle cx="60" cy="21" r="3"/></svg><span>APEXITE<small>TECHNOLOGIES</small></span></a>
  <button class="px-burger" aria-expanded="false" aria-controls="px-nav"><span class="px-sr">${esc(u.menu)}</span><i></i><i></i></button>
  <nav id="px-nav" class="px-nav" aria-label="${esc(u.menu)}">${nav.map(([k, h, n]) => `<a href="${esc(h)}"${k === active ? ' aria-current="page"' : ''}>${esc(n)}</a>`).join('')}</nav>
  <div class="px-langs" aria-label="${esc(u.lang_label)}">${langs}</div>
  <a class="px-btn px-btn-sm" href="${esc(url(L, 'contact/'))}">${esc(u.cta_primary)}</a>
</header>`;
}

function footer(L) {
  const u = ui(L);
  return `<footer class="px-foot">
  <div><b>APEXITE TECHNOLOGIES</b><p>${esc(u.footer_note)}</p></div>
  <nav aria-label="${esc(u.nav_services)}">${categories.map(c => `<a href="${esc(catUrl(L, c))}">${esc(t(c.title, L))}</a>`).join('')}</nav>
  <div class="px-foot-contacts"><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp ↗</a><a href="mailto:${site.email}">${site.email}</a><a href="${site.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="${site.facebook}" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="/privacy/">Privacy · Конфиденциальность</a></div>
</footer>`;
}

function crumbs(L, items) {
  const u = ui(L);
  return `<nav class="px-crumbs" aria-label="${esc(u.breadcrumbs)}"><ol>${items.map(([n, h], i) => i === items.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${esc(h)}">${esc(n)}</a></li>`).join('')}</ol></nav>`;
}
function crumbsLd(items) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(h) })) };
}

function leadForm(L, preselect) {
  const u = ui(L);
  const opts = categories.map(c => `<optgroup label="${esc(t(c.title, L))}">${pubServices.filter(s => s.category === c.slug).map(s => `<option value="${esc(s.slug)}"${s.slug === preselect ? ' selected' : ''}>${esc(t(s.title, L))}</option>`).join('')}</optgroup>`).join('');
  return `<form class="px-form" data-px-lead novalidate>
  <div class="px-grid2">
    <label>${esc(u.f_name)} *<input name="name" required maxlength="120" autocomplete="name"></label>
    <label>${esc(u.f_company)}<input name="company" maxlength="160" autocomplete="organization"></label>
    <label>${esc(u.f_country)} *<select name="country" required><option value="AZ">${esc(u.f_country_az)}</option><option value="RU">${esc(u.f_country_ru)}</option><option value="INT">${esc(u.f_country_other)}</option></select></label>
    <label>${esc(u.f_contact)} *<input name="contact" required maxlength="160" autocomplete="tel"></label>
  </div>
  <label>${esc(u.f_service)}<select name="service"><option value="">${esc(u.f_service_other)}</option>${opts}</select></label>
  <label>${esc(u.f_problem)} *<textarea name="problem" required maxlength="2000" rows="4"></textarea></label>
  <label class="px-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
  <label class="px-check"><input type="checkbox" name="consent" required> ${esc(u.f_consent)}</label>
  <button class="px-btn" type="submit">${esc(u.f_submit)}</button>
  <p class="px-muted">${esc(u.f_note)}</p>
  <p class="px-form-msg" role="status" aria-live="polite"></p>
</form>`;
}

function ctaBand(L, waText, preselect) {
  const u = ui(L);
  return `<section class="px-cta" id="request"><div><h2>${esc(u.h_form)}</h2><p>${esc(ui(L).contact_lead)}</p><a class="px-btn px-btn-ghost" href="${esc(waLink(L, waText))}" target="_blank" rel="noopener">${esc(u.cta_whatsapp)} ↗</a></div>${leadForm(L, preselect)}</section>`;
}

function page({ L, title, description, path, altPaths, active, body, ld = [] }) {
  const canonical = abs(path);
  const hreflang = LANGS.map(l => `<link rel="alternate" hreflang="${l === 'az' ? 'az-AZ' : l}" href="${esc(abs(altPaths[l]))}">`).join('\n  ')
    + `\n  <link rel="alternate" hreflang="x-default" href="${esc(abs(altPaths.ru))}">`;
  const org = { '@type': 'Organization', '@id': site.domain + '/#org', name: 'APEXITE TECHNOLOGIES', url: site.domain + '/', email: site.email, sameAs: [site.instagram, site.facebook], areaServed: ['AZ', 'RU', 'Worldwide'] };
  const graph = { '@context': 'https://schema.org', '@graph': [org, ...ld] };
  const ogLocale = { ru: 'ru_RU', en: 'en_US', az: 'az_AZ' }[L];
  return `<!DOCTYPE html>
<html lang="${L}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  ${hreflang}
  <meta name="theme-color" content="#070911">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="APEXITE Technologies">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${site.domain}/share-preview.png">
  <meta property="og:locale" content="${ogLocale}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/assets/platform.css?v=${BUILD_ID}">
  <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
  <script src="/assets/platform.js?v=${BUILD_ID}" defer></script>
  <script src="/assets/consultant.js?v=${CONSULTANT_V}" defer></script>
</head>
<body data-lang="${L}">
${header(L, active, altPaths)}
<main id="main">
${body}
</main>
${footer(L)}
</body>
</html>
`;
}

const out = [];
function emit(path, html) {
  const file = join(ROOT, path.replace(/^\//, ''), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  out.push(path);
}
const alt = fn => Object.fromEntries(LANGS.map(l => [l, fn(l)]));

function faqBlock(L, faq) {
  const u = ui(L);
  return `<section class="px-sec"><h2>${esc(u.h_faq)}</h2>${faq.map(f => `<details class="px-faq"><summary>${esc(f[L][0])}</summary><p>${esc(f[L][1])}</p></details>`).join('')}</section>`;
}
const faqLd = (L, faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f[L][0], acceptedAnswer: { '@type': 'Answer', text: f[L][1] } })) });

function caseCard(L, c) {
  const title = c.product ? t(prodBySlug[c.product].title, L) : t(c.title, L);
  return `<article class="px-card"><div class="px-card-top">${statusBadge(c.status, L)}</div><h3><a href="${esc(caseUrl(L, c))}">${esc(title)}</a></h3><p>${esc(t(c.description, L))}</p></article>`;
}

// ---------- clean previously generated output ----------
for (const L of LANGS) for (const s of SECTIONS) {
  const dir = join(ROOT, pre(L).replace(/^\//, ''), s);
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
}

for (const L of LANGS) {
  const u = ui(L);
  // ---- services overview
  {
    const path = url(L, 'services/');
    const body = `${crumbs(L, [[u.nav_home, site.homeUrl[L]], [u.nav_services, path]])}
<section class="px-hero"><h1>${esc(u.services_title)}</h1><p>${esc(u.services_lead)}</p><div class="px-actions"><a class="px-btn" href="#request">${esc(u.cta_primary)}</a><a class="px-btn px-btn-ghost" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">${esc(u.cta_whatsapp)} ↗</a></div></section>
<section class="px-sec"><div class="px-cats">${categories.map((c, i) => `<article class="px-cat" id="${esc(c.slug)}"><span class="px-num">${String(i + 1).padStart(2, '0')}</span><h2><a href="${esc(catUrl(L, c))}">${esc(t(c.title, L))}</a></h2><p>${esc(t(c.summary, L))}</p><ul>${pubServices.filter(s => s.category === c.slug).map(s => `<li><a href="${esc(svcUrl(L, s))}">${esc(t(s.title, L))}</a></li>`).join('')}</ul></article>`).join('')}</div></section>
${faqBlock(L, site.faq)}
${ctaBand(L, `APEXITE: ${u.cta_primary}`, '')}`;
    emit(path, page({ L, title: `${u.services_title} — APEXITE`, description: u.services_lead, path, altPaths: alt(l => url(l, 'services/')), active: 'services', body,
      ld: [crumbsLd([[u.nav_home, site.homeUrl[L]], [u.nav_services, path]]), faqLd(L, site.faq),
        { '@type': 'ItemList', itemListElement: categories.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: t(c.title, L), url: abs(catUrl(L, c)) })) }] }));
  }
  // ---- category pages
  for (const c of categories) {
    const path = catUrl(L, c);
    const svcs = pubServices.filter(s => s.category === c.slug);
    const related = [...new Set(svcs.flatMap(s => s.relatedCases))].map(sl => pubCases.find(x => x.slug === sl)).filter(Boolean);
    const prods = products.filter(p => p.category === c.slug && p.public);
    const cr = [[u.nav_home, site.homeUrl[L]], [u.nav_services, url(L, 'services/')], [t(c.title, L), path]];
    const body = `${crumbs(L, cr)}
<section class="px-hero"><h1>${esc(t(c.title, L))}</h1><p>${esc(t(c.summary, L))}</p><div class="px-actions"><a class="px-btn" href="#request">${esc(u.cta_primary)}</a></div></section>
<section class="px-sec"><h2>${esc(u.category_services)}</h2><div class="px-cards">${svcs.map(s => `<article class="px-card"><h3><a href="${esc(svcUrl(L, s))}">${esc(t(s.title, L))}</a></h3><p>${esc(t(s.short, L))}</p><a class="px-more" href="${esc(svcUrl(L, s))}">${esc(u.more)} →</a></article>`).join('')}</div></section>
${prods.length ? `<section class="px-sec"><h2>${esc(u.products_title)}</h2><div class="px-cards">${prods.map(p => `<article class="px-card"><div class="px-card-top">${statusBadge(p.status, L)}</div><h3><a href="${esc(prodUrl(L, p))}">${esc(t(p.title, L))}</a></h3><p>${esc(t(p.description, L))}</p></article>`).join('')}</div></section>` : ''}
${related.length ? `<section class="px-sec"><h2>${esc(u.h_cases)}</h2><div class="px-cards">${related.map(x => caseCard(L, x)).join('')}</div></section>` : ''}
${ctaBand(L, `APEXITE — ${t(c.title, L)}`, '')}`;
    emit(path, page({ L, title: `${t(c.title, L)} — APEXITE`, description: t(c.summary, L), path, altPaths: alt(l => catUrl(l, c)), active: 'services', body,
      ld: [crumbsLd(cr), { '@type': 'ItemList', itemListElement: svcs.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: t(s.title, L), url: abs(svcUrl(L, s)) })) }] }));
  }
  // ---- service pages
  for (const s of pubServices) {
    const c = catBySlug[s.category];
    const path = svcUrl(L, s);
    const cr = [[u.nav_home, site.homeUrl[L]], [u.nav_services, url(L, 'services/')], [t(c.title, L), catUrl(L, c)], [t(s.title, L), path]];
    const rel = s.relatedCases.map(sl => pubCases.find(x => x.slug === sl)).filter(Boolean);
    const faq = (s.faq && s.faq.length ? s.faq : []).concat(site.faq.slice(0, 3));
    const siblings = pubServices.filter(x => x.category === s.category && x.slug !== s.slug).slice(0, 4);
    const title = t(s.seo?.title, L) || `${t(s.title, L)} — APEXITE`;
    const desc = t(s.seo?.description, L) || t(s.short, L);
    const body = `${crumbs(L, cr)}
<article class="px-service">
<section class="px-hero"><p class="px-kicker">${esc(t(c.title, L))}</p><h1>${esc(t(s.title, L))}</h1><p>${esc(t(s.short, L))}</p><div class="px-actions"><a class="px-btn" href="#request">${esc(u.cta_primary)}</a><a class="px-btn px-btn-ghost" href="${esc(waLink(L, `APEXITE — ${t(s.title, L)}`))}" target="_blank" rel="noopener">${esc(u.cta_whatsapp)} ↗</a></div></section>
<div class="px-two">
  <section class="px-box"><h2>${esc(u.h_pain)}</h2><p>${esc(t(s.pain, L))}</p></section>
  <section class="px-box px-box-accent"><h2>${esc(u.h_solution)}</h2><p>${esc(t(s.solution, L))}</p></section>
</div>
<div class="px-two">
  <section class="px-sec"><h2>${esc(u.h_features)}</h2>${list(t(s.features, L))}</section>
  <section class="px-sec"><h2>${esc(u.h_deliverables)}</h2>${list(t(s.deliverables, L))}</section>
</div>
<div class="px-three">
  <section class="px-box"><h2>${esc(u.h_tech)}</h2>${chips(s.technologies)}</section>
  <section class="px-box"><h2>${esc(u.h_timeline)}</h2><p>${esc(t(s.timeline, L))}</p></section>
  <section class="px-box"><h2>${esc(u.h_price)}</h2>${priceBlock(s.pricing, L)}</section>
</div>
${rel.length ? `<section class="px-sec"><h2>${esc(u.h_cases)}</h2><div class="px-cards">${rel.map(x => caseCard(L, x)).join('')}</div></section>` : ''}
${faqBlock(L, faq)}
${siblings.length ? `<section class="px-sec"><h2>${esc(t(c.title, L))}</h2><div class="px-links">${siblings.map(x => `<a href="${esc(svcUrl(L, x))}">${esc(t(x.title, L))} →</a>`).join('')}<a href="${esc(catUrl(L, c))}">${esc(u.all_services)} →</a></div></section>` : ''}
</article>
${ctaBand(L, `APEXITE — ${t(s.title, L)}`, s.slug)}`;
    const svcLd = { '@type': 'Service', name: t(s.title, L), description: t(s.short, L), serviceType: t(c.title, L), provider: { '@id': site.domain + '/#org' }, areaServed: ['AZ', 'RU', 'Worldwide'], url: abs(path) };
    if (s.pricing && s.pricing.mode === 'range' && s.pricing.min != null) svcLd.offers = { '@type': 'Offer', priceCurrency: s.pricing.currency, price: s.pricing.min };
    emit(path, page({ L, title, description: desc, path, altPaths: alt(l => svcUrl(l, s)), active: 'services', body, ld: [crumbsLd(cr), svcLd, faqLd(L, faq)] }));
  }
  // ---- products
  {
    const path = url(L, 'products/');
    const pub = products.filter(p => p.public && p.status !== 'internal');
    const internal = products.filter(p => p.public && p.status === 'internal');
    const card = p => `<article class="px-card"><div class="px-card-top">${statusBadge(p.status, L)}</div><h3><a href="${esc(prodUrl(L, p))}">${esc(t(p.title, L))}</a></h3><p>${esc(t(p.description, L))}</p></article>`;
    const cr = [[u.nav_home, site.homeUrl[L]], [u.nav_products, path]];
    const body = `${crumbs(L, cr)}
<section class="px-hero"><h1>${esc(u.products_title)}</h1><p>${esc(u.products_lead)}</p></section>
<section class="px-sec"><div class="px-cards">${pub.map(card).join('')}</div></section>
<section class="px-sec"><h2>${esc(u.internal_title)}</h2><p class="px-muted">${esc(u.internal_lead)}</p><div class="px-cards">${internal.map(card).join('')}</div></section>
${ctaBand(L, `APEXITE: ${u.products_title}`, '')}`;
    emit(path, page({ L, title: `${u.products_title} — APEXITE`, description: u.products_lead, path, altPaths: alt(l => url(l, 'products/')), active: 'products', body, ld: [crumbsLd(cr)] }));
    for (const p of products.filter(x => x.public)) {
      const pp = prodUrl(L, p);
      const cr2 = [...cr, [t(p.title, L), pp]];
      const sec = (h, items) => items && t(items, L) && t(items, L).length ? `<section class="px-sec"><h2>${esc(h)}</h2>${list(t(items, L))}</section>` : '';
      const relSvcs = pubServices.filter(s => s.relatedCases.includes(p.slug));
      const body2 = `${crumbs(L, cr2)}
<section class="px-hero"><div class="px-card-top">${statusBadge(p.status, L)}</div><h1>${esc(t(p.title, L))}</h1><p>${esc(t(p.description, L))}</p>${p.demoUrl ? `<div class="px-actions"><a class="px-btn" href="${esc(p.demoUrl)}" target="_blank" rel="noopener">${esc(u.demo_open)} ↗</a></div>` : ''}</section>
${p.limits ? `<section class="px-box px-box-warn"><h2>${esc(u.limits)}</h2><p>${esc(t(p.limits, L))}</p></section>` : ''}
${sec(u.capabilities, p.capabilities)}${sec(u.existing, p.existing)}${sec(u.planned, p.planned)}
${p.sources ? `<section class="px-sec"><h2>${esc(u.sources)}</h2>${chips(p.sources)}</section>` : ''}
${p.stack ? `<section class="px-sec"><h2>${esc(u.stack)}</h2>${chips(p.stack)}</section>` : ''}
${p.status !== 'internal' ? `<section class="px-box"><h2>${esc(u.h_price)}</h2>${priceBlock(p.pricing, L)}</section>` : ''}
${relSvcs.length ? `<section class="px-sec"><h2>${esc(u.nav_services)}</h2><div class="px-links">${relSvcs.map(x => `<a href="${esc(svcUrl(L, x))}">${esc(t(x.title, L))} →</a>`).join('')}</div></section>` : ''}
${ctaBand(L, `APEXITE — ${t(p.title, L)}`, relSvcs[0]?.slug || '')}`;
      emit(pp, page({ L, title: `${t(p.title, L)} — APEXITE`, description: t(p.description, L), path: pp, altPaths: alt(l => prodUrl(l, p)), active: 'products', body: body2, ld: [crumbsLd(cr2)] }));
    }
  }
  // ---- cases
  {
    const path = url(L, 'cases/');
    const cr = [[u.nav_home, site.homeUrl[L]], [u.nav_cases, path]];
    const body = `${crumbs(L, cr)}
<section class="px-hero"><h1>${esc(u.cases_title)}</h1><p>${esc(u.cases_lead)}</p></section>
<section class="px-sec"><div class="px-cards">${pubCases.map(c => caseCard(L, c)).join('')}</div></section>
${ctaBand(L, `APEXITE: ${u.cases_title}`, '')}`;
    emit(path, page({ L, title: `${u.cases_title} — APEXITE`, description: u.cases_lead, path, altPaths: alt(l => url(l, 'cases/')), active: 'cases', body, ld: [crumbsLd(cr)] }));
    for (const c of pubCases) {
      const cp = caseUrl(L, c);
      const p = c.product ? prodBySlug[c.product] : null;
      const title = p ? t(p.title, L) : t(c.title, L);
      const cr2 = [...cr, [title, cp]];
      const demos = (c.demoUrls || []).map(d => d.startsWith('/zernyshki/') ? d.replace('lang=ru', `lang=${L === 'az' ? 'az' : 'ru'}`) : d);
      const relSvcs = pubServices.filter(s => s.relatedCases.includes(c.slug));
      const body2 = `${crumbs(L, cr2)}
<section class="px-hero"><div class="px-card-top">${statusBadge(c.status, L)}</div><h1>${esc(title)}</h1><p>${esc(t(c.description, L))}</p>${demos.length ? `<div class="px-actions">${demos.map((d, i) => `<a class="px-btn${i ? ' px-btn-ghost' : ''}" href="${esc(d)}" target="_blank" rel="noopener">${esc(['live', 'production'].includes(c.status) ? u.site_open : u.demo_open)}${demos.length > 1 ? ' ' + (i + 1) : ''} ↗</a>`).join('')}</div>` : ''}</section>
${p ? `<section class="px-sec"><div class="px-links"><a href="${esc(prodUrl(L, p))}">${esc(u.nav_products)}: ${esc(t(p.title, L))} →</a></div></section>` : ''}
${relSvcs.length ? `<section class="px-sec"><h2>${esc(u.nav_services)}</h2><div class="px-links">${relSvcs.map(x => `<a href="${esc(svcUrl(L, x))}">${esc(t(x.title, L))} →</a>`).join('')}</div></section>` : ''}
${ctaBand(L, `APEXITE — ${title}`, relSvcs[0]?.slug || '')}`;
      emit(cp, page({ L, title: `${title} — APEXITE`, description: t(c.description, L), path: cp, altPaths: alt(l => caseUrl(l, c)), active: 'cases', body: body2, ld: [crumbsLd(cr2)] }));
    }
  }
  // ---- industries
  {
    const path = url(L, 'industries/');
    const cr = [[u.nav_home, site.homeUrl[L]], [u.nav_industries, path]];
    const body = `${crumbs(L, cr)}
<section class="px-hero"><h1>${esc(u.industries_title)}</h1><p>${esc(u.industries_lead)}</p></section>
<section class="px-sec"><div class="px-cards">${site.industries.map(ind => `<article class="px-card" id="${esc(ind.slug)}"><h2>${esc(t(ind.title, L))}</h2><p>${esc(t(ind.text, L))}</p><ul class="px-list">${ind.services.map(sl => svcBySlug[sl]).filter(Boolean).map(s => `<li><a href="${esc(svcUrl(L, s))}">${esc(t(s.title, L))}</a></li>`).join('')}</ul></article>`).join('')}</div></section>
${ctaBand(L, `APEXITE: ${u.industries_title}`, '')}`;
    emit(path, page({ L, title: `${u.industries_title} — APEXITE`, description: u.industries_lead, path, altPaths: alt(l => url(l, 'industries/')), active: 'industries', body, ld: [crumbsLd(cr)] }));
  }
  // ---- about
  {
    const path = url(L, 'about/');
    const cr = [[u.nav_home, site.homeUrl[L]], [u.nav_about, path]];
    const paras = site.about[L];
    const body = `${crumbs(L, cr)}
<section class="px-hero"><h1>${esc(u.about_title)}</h1><p>${esc(paras[0])}</p></section>
<section class="px-sec px-prose">${paras.slice(1).map(p => `<p>${esc(p)}</p>`).join('')}</section>
${ctaBand(L, `APEXITE: ${u.about_title}`, '')}`;
    emit(path, page({ L, title: `${u.about_title} — APEXITE`, description: paras[0], path, altPaths: alt(l => url(l, 'about/')), active: 'about', body, ld: [crumbsLd(cr)] }));
  }
  // ---- contact
  {
    const path = url(L, 'contact/');
    const cr = [[u.nav_home, site.homeUrl[L]], [u.nav_contact, path]];
    const body = `${crumbs(L, cr)}
<section class="px-hero"><h1>${esc(u.contact_title)}</h1><p>${esc(u.contact_lead)}</p><div class="px-links"><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp ↗</a><a href="mailto:${site.email}">${site.email}</a><a href="${site.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="${site.facebook}" target="_blank" rel="noopener noreferrer">Facebook ↗</a></div></section>
<section class="px-cta" id="request"><div><h2>${esc(u.h_form)}</h2><p>${esc(u.f_note)}</p></div>${leadForm(L, '')}</section>`;
    emit(path, page({ L, title: `${u.contact_title} — APEXITE`, description: u.contact_lead, path, altPaths: alt(l => url(l, 'contact/')), active: 'contact', body, ld: [crumbsLd(cr), { '@type': 'ContactPage', url: abs(path) }] }));
  }
}


// ---------- /privacy/: Google OAuth privacy policy (RU + EN on one page) ----------
{
  const path = '/privacy/';
  const mail = site.email;
  const sec = (lang, d) => `<section class="px-sec px-prose" lang="${lang}" id="${lang}">
<h2>${esc(d.title)}</h2>
<p>${esc(d.intro)}</p>
<h3>${esc(d.h_data)}</h3>
<p>${esc(d.data_lead)}</p>
${list(d.data)}
<p>${esc(d.data_note)}</p>
<h3>${esc(d.h_use)}</h3>
<p>${esc(d.use)}</p>
<h3>${esc(d.h_share)}</h3>
<p>${esc(d.share)}</p>
<h3>${esc(d.h_store)}</h3>
<p>${esc(d.store)}</p>
<h3>${esc(d.h_revoke)}</h3>
<p>${esc(d.revoke)}</p>
<h3>${esc(d.h_contact)}</h3>
<p>${esc(d.contact)} <a href="mailto:${mail}">${mail}</a></p>
</section>`;
  const ru = {
    title: 'Политика конфиденциальности', intro: 'Эта политика описывает, как приложение Google OAuth «APEXITE n8n» (вход через Google в n8n на ai.apexite.site) и сайт apexite.site используют данные вашего аккаунта Google. Действует с 16 декабря 2026 года.',
    h_data: 'Какие данные Google мы используем', data_lead: 'Только после вашего согласия на экране Google и только для автоматизаций, которые вы сами настроили в n8n:',
    data: ['Google Sheets — чтение и запись строк в таблицах, которые выбраны в автоматизации.', 'Gmail — чтение, отправка и разметка писем, которые нужны автоматизации.', 'Google Drive — чтение, создание и обновление файлов, которые выбраны в автоматизации.'],
    data_note: 'Также приложение получает имя и адрес электронной почты аккаунта, чтобы показать, под каким аккаунтом выполнен вход.',
    h_use: 'Как используются данные', use: 'Данные обрабатываются только для выполнения рабочих процессов n8n, которые запускает владелец аккаунта: например, записать заявку в таблицу, отправить письмо, сохранить файл. Мы не используем данные Google для рекламы, профилирования и обучения моделей искусственного интеллекта.',
    h_share: 'Передача третьим лицам', share: 'Данные Google не продаются и не передаются третьим лицам. Они не раскрываются никому, кроме случаев, когда этого требует закон. Использование данных соответствует Политике Google в отношении данных пользователей API Google, включая требования ограниченного использования (Limited Use).',
    h_store: 'Хранение и защита', store: 'Токены доступа хранятся в зашифрованном виде на сервере n8n компании APEXITE и используются только для запуска автоматизаций. Содержимое ваших писем, таблиц и файлов мы не копируем в отдельные базы и не храним дольше, чем нужно для выполнения процесса.',
    h_revoke: 'Как отозвать доступ', revoke: 'Откройте myaccount.google.com/permissions, выберите «APEXITE n8n» и нажмите «Удалить доступ». После этого токены перестают работать. Также можно отключить подключение (credential) в самом n8n или написать нам, и мы удалим его и связанные данные.',
    h_contact: 'Контакты', contact: 'Вопросы о данных и запросы на удаление:',
  };
  const en = {
    title: 'Privacy Policy', intro: 'This policy explains how the Google OAuth app “APEXITE n8n” (Google sign-in for n8n at ai.apexite.site) and the apexite.site website use data from your Google account. Effective December 16, 2026.',
    h_data: 'Google data we use', data_lead: 'Only after you grant consent on the Google screen, and only for automations you set up yourself in n8n:',
    data: ['Google Sheets: read and write rows in the spreadsheets selected in an automation.', 'Gmail: read, send and label the emails an automation needs.', 'Google Drive: read, create and update the files selected in an automation.'],
    data_note: 'The app also receives the account name and email address so it can show which account is signed in.',
    h_use: 'How data is used', use: 'Data is processed only to run the n8n workflows that the account owner starts, for example writing a lead to a spreadsheet, sending an email or saving a file. We do not use Google data for advertising, profiling or training AI models.',
    h_share: 'Sharing with third parties', share: 'Google user data is not sold and is not shared with third parties. It is not disclosed to anyone except where required by law. Our use of Google data follows the Google API Services User Data Policy, including the Limited Use requirements.',
    h_store: 'Storage and protection', store: 'Access tokens are stored encrypted on APEXITE’s n8n server and are used only to run automations. We do not copy the content of your emails, spreadsheets or files into separate databases, and we do not keep it longer than a workflow needs.',
    h_revoke: 'How to revoke access', revoke: 'Open myaccount.google.com/permissions, choose “APEXITE n8n” and click “Remove access”. The tokens stop working immediately. You can also delete the connection (credential) in n8n, or write to us and we will delete it with any related data.',
    h_contact: 'Contact', contact: 'Questions about data and deletion requests:',
  };
  const body = `<nav class="px-crumbs" aria-label="Navigation"><ol><li><a href="/">APEXITE</a></li><li aria-current="page">Privacy · Конфиденциальность</li></ol></nav>
<section class="px-hero"><h1>Политика конфиденциальности / Privacy Policy</h1><p><a href="#ru">Русский</a> · <a href="#en">English</a></p></section>
${sec('ru', ru)}
${sec('en', en)}`;
  const p = page({ L: 'ru', title: 'Политика конфиденциальности / Privacy Policy — APEXITE', description: 'Как APEXITE n8n использует данные Google (Sheets, Gmail, Drive). Privacy policy for the APEXITE n8n Google OAuth app.', path, altPaths: alt(() => path), active: '', body, ld: [crumbsLd([['APEXITE', '/'], ['Privacy', path]])] })
    .replace(/<link rel="alternate"[^>]*>\s*/g, '');
  emit(path, p);
}

// ---------- /us/: English landing page for US barbershops ----------
{
  const us = read('us.json');
  rmSync(join(ROOT, 'us'), { recursive: true, force: true });
  const c = us.contact;
  const usd = n => '$' + Number(n).toLocaleString('en-US');
  const plans = us.pricing.plans.map(pl => `<article class="px-card us-plan${pl.featured ? ' us-featured' : ''}"><h3>${esc(pl.name)}</h3><p class="px-price">${pl.price != null ? usd(pl.price) + ' ' : ''}<small>${esc(pl.unit)}</small></p>${list(pl.features)}<a class="px-btn${pl.featured ? '' : ' px-btn-ghost'}" href="#request" data-us-plan="${esc(pl.name)}">${esc(us.hero.cta)}</a></article>`).join('');
  const offers = us.pricing.plans.filter(pl => pl.price != null && pl.unit === 'one-time').map(pl => ({ '@type': 'Offer', name: pl.name, price: String(pl.price), priceCurrency: us.pricing.currency }));
  const body = `<section class="us-hero"><div class="us-hero-text"><p class="px-eyebrow">${esc(us.hero.eyebrow)}</p><h1>${esc(us.hero.h1)}</h1><p>${esc(us.hero.lead)}</p><div class="px-actions"><a class="px-btn" href="#request">${esc(us.hero.cta)}</a><a class="px-btn px-btn-ghost" href="#pricing">${esc(us.hero.cta2)}</a></div></div><img class="us-hero-img" src="/barber-flow/barbershop-interior.jpg" alt="Barbershop interior with a barber chair and mirror" width="640" height="480" loading="eager"></section>
<section class="px-sec" id="includes"><h2>${esc(us.includes.title)}</h2><div class="px-cards">${us.includes.items.map(([h, p]) => `<article class="px-card"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')}</div></section>
<section class="px-sec" id="how"><h2>${esc(us.steps.title)}</h2><ol class="us-steps">${us.steps.items.map(([h, p]) => `<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join('')}</ol></section>
<section class="px-sec" id="pricing"><h2>${esc(us.pricing.title)}</h2><p class="px-muted">${esc(us.pricing.lead)}</p><div class="px-cards us-plans">${plans}</div><p class="px-muted">${esc(us.pricing.note)}</p></section>
${us.demos.items.length ? `<section class="px-sec" id="demos"><h2>${esc(us.demos.title)}</h2><p class="px-muted">${esc(us.demos.lead)}</p><div class="px-cards">${us.demos.items.map(d => `<article class="px-card"><div class="px-card-top"><span class="px-status px-status-demo">${esc(d.label)}</span></div><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p><a class="px-btn px-btn-ghost" href="${esc(d.url)}" target="_blank" rel="noopener">Open demo ↗</a></article>`).join('')}</div></section>` : ''}
<section class="px-sec" id="faq"><h2>${esc(us.faq.title)}</h2>${us.faq.items.map(([q, a]) => `<details class="px-faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
<section class="px-cta" id="request"><div><h2>${esc(c.title)}</h2><p>${esc(c.lead)}</p><div class="px-links"><a href="mailto:${site.email}">${site.email}</a><a href="${site.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp ↗</a></div></div>
<form class="px-form" data-px-lead data-wa="off" novalidate>
  <input type="hidden" name="country" value="US">
  <div class="px-grid2">
    <label>${esc(c.f_name)} *<input name="name" required maxlength="120" autocomplete="name"></label>
    <label>${esc(c.f_shop)}<input name="company" maxlength="160" autocomplete="organization"></label>
  </div>
  <label>${esc(c.f_contact)} *<input name="contact" required maxlength="160" autocomplete="email"></label>
  <label>${esc(c.f_package)}<select name="service"><option value="">${esc(c.f_package_any)}</option>${us.pricing.plans.map(pl => `<option value="${esc(pl.name)}">${esc(pl.name)}${pl.price != null ? ' — ' + usd(pl.price) + (pl.unit === 'one-time' ? '' : ' / mo') : ''}</option>`).join('')}</select></label>
  <label>${esc(c.f_message)} *<textarea name="problem" required maxlength="2000" rows="4"></textarea></label>
  <label class="px-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
  <label class="px-check"><input type="checkbox" name="consent" required> ${esc(c.f_consent)}</label>
  <button class="px-btn" type="submit">${esc(c.f_submit)}</button>
  <p class="px-muted">${esc(c.f_note)}</p>
  <p class="px-form-msg" role="status" aria-live="polite" data-ok="${esc(c.ok)}" data-err="${esc(c.err)}" data-wait="${esc(c.wait)}"></p>
</form></section>`;
  const org = { '@type': 'Organization', '@id': site.domain + '/#org', name: 'APEXITE TECHNOLOGIES', url: site.domain + '/', email: site.email, sameAs: [site.instagram, site.facebook] };
  const ld = { '@context': 'https://schema.org', '@graph': [org,
    { '@type': 'Service', name: 'Barbershop website design', serviceType: 'Website design', provider: { '@id': site.domain + '/#org' }, areaServed: 'US', url: abs(us.path), ...(offers.length ? { offers } : {}) },
    { '@type': 'FAQPage', mainEntity: us.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(us.title)}</title>
  <meta name="description" content="${esc(us.description)}">
  <link rel="canonical" href="${esc(abs(us.path))}">
  <meta name="theme-color" content="#070911">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="APEXITE Technologies">
  <meta property="og:title" content="${esc(us.title)}">
  <meta property="og:description" content="${esc(us.description)}">
  <meta property="og:url" content="${esc(abs(us.path))}">
  <meta property="og:image" content="${site.domain}/barber-flow/barbershop-interior.jpg">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/assets/platform.css?v=${BUILD_ID}">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
  <script src="/assets/platform.js?v=${BUILD_ID}" defer></script>
</head>
<body data-lang="en" class="us">
<a class="px-skip" href="#main">Skip to content</a>
<header class="px-top">
  <a class="px-brand" href="${esc(us.path)}" aria-label="APEXITE Technologies"><svg viewBox="0 0 96 96" aria-hidden="true"><path d="M12 67h17V49H12z"/><path d="M39 67h17V31H39z"/><path d="M66 67h17V13H66z"/><path d="M10 77h76"/><path d="m16 45 26-18 18-6"/><circle cx="60" cy="21" r="3"/></svg><span>APEXITE<small>TECHNOLOGIES</small></span></a>
  <button class="px-burger" aria-expanded="false" aria-controls="px-nav"><span class="px-sr">Menu</span><i></i><i></i></button>
  <nav id="px-nav" class="px-nav" aria-label="Menu"><a href="#includes">What you get</a><a href="#pricing">Options</a>${us.demos.items.length ? '<a href="#demos">Demo</a>' : ''}<a href="#faq">FAQ</a></nav>
  <a class="px-btn px-btn-sm" href="#request">${esc(us.hero.cta)}</a>
</header>
<main id="main">
${body}
</main>
<footer class="px-foot"><div><b>APEXITE TECHNOLOGIES</b><p>${esc(us.footer)}</p></div><div class="px-foot-contacts"><a href="mailto:${site.email}">${site.email}</a><a href="${site.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="${site.facebook}" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="/privacy/">Privacy</a></div></footer>
</body>
</html>
`;
  emit(us.path, html);
}

// ---------- AI consultant knowledge base: /assets/consultant-kb.<lang>.json ----------
// The site widget (assets/consultant.js) and the Worker (worker/index.js) read
// the same files, so the consultant only knows what content/*.json says.
// No prices on purpose (owner's rule): the consultant always says "price after a brief".
for (const L of LANGS) {
  const u = ui(L);
  const pubCats = [...categories].sort((a, b) => a.order - b.order);
  const kb = {
    lang: L,
    build: BUILD_ID,
    brand: site.brand,
    whatsapp: site.whatsapp,
    email: site.email,
    about: site.about[L],
    servicesUrl: url(L, 'services/'),
    casesUrl: url(L, 'cases/'),
    contactUrl: url(L, 'contact/'),
    priceRule: u.price_quote,
    categories: pubCats.map(c => ({ slug: c.slug, title: t(c.title, L), summary: t(c.summary, L), url: catUrl(L, c) })),
    services: pubServices.map(s => ({
      slug: s.slug, cat: s.category, title: t(s.title, L), short: t(s.short, L),
      solution: t(s.solution, L), features: t(s.features, L) || [], url: svcUrl(L, s),
    })),
    products: products.filter(p => p.public !== false && p.status !== 'internal').map(p => ({
      title: t(p.title, L), status: t(statusLabels[p.status], L) || u.case_status_unknown, text: t(p.description, L), url: prodUrl(L, p),
    })),
    cases: pubCases.map(c => ({
      title: t(c.title, L), status: c.status ? t(statusLabels[c.status], L) : u.case_status_unknown, text: t(c.description, L), url: caseUrl(L, c),
    })),
    industries: (site.industries || []).map(i => ({ title: t(i.title, L), text: t(i.text, L) })),
    faq: (site.faq || []).map(f => f[L]).filter(Boolean),
  };
  writeFileSync(join(ROOT, 'assets', `consultant-kb.${L}.json`), JSON.stringify(kb));
}

// ---------- sitemap: existing pages + generated ----------
const existing = ['/', '/az/', '/barber-flow/'];
const all = [...existing, ...out];
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map(p => `  <url>
    <loc>${site.domain}${p}</loc>
    <lastmod>${today}</lastmod>
  </url>`).join('\n')}
</urlset>
`);
console.log(`Generated ${out.length} pages; sitemap has ${all.length} URLs.`);
