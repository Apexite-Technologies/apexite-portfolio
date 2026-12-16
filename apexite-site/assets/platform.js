// APEXITE service platform: mobile menu + lead form.
// The lead form reuses the existing Google Apps Script endpoint used by the home page
// (same payload fields: name, company, task, contact, consent, website, language, utm_*),
// so no backend change is needed. Region (AZ / RU / international) and service are
// added to `company` and `task`. WhatsApp opens with a draft; the visitor sends it.
(() => {
  const LEAD_SHEETS_ENDPOINT = 'https://script.google.com/macros/s/YOUR_APPS_SCRIPT_DEPLOYMENT_ID/exec';
  const WHATSAPP = '994558401990';
  const lang = document.body.dataset.lang || 'ru';
  const T = {
    ru: { ok: 'Спасибо! Заявка отправлена. Мы также открыли WhatsApp с подготовленным сообщением — отправьте его, чтобы ответ пришёл быстрее.', err: 'Проверьте обязательные поля.', wait: 'Подождите немного перед повторной отправкой.', region: { AZ: 'Азербайджан', RU: 'Россия', INT: 'Международный клиент', US: 'США' }, l: ['Заявка с сайта APEXITE', 'Имя', 'Компания', 'Страна', 'Контакт', 'Услуга', 'Задача', 'Страница'] },
    en: { ok: 'Thank you! Your request has been sent. We also opened WhatsApp with a prepared message — send it to get a faster reply.', err: 'Please check the required fields.', wait: 'Please wait a moment before sending again.', region: { AZ: 'Azerbaijan', RU: 'Russia', INT: 'International', US: 'USA' }, l: ['Request from the APEXITE website', 'Name', 'Company', 'Country', 'Contact', 'Service', 'Problem', 'Page'] },
    az: { ok: 'Təşəkkürlər! Müraciət göndərildi. Hazır mesajla WhatsApp-ı da açdıq — daha tez cavab üçün onu göndərin.', err: 'Məcburi sahələri yoxlayın.', wait: 'Yenidən göndərməzdən əvvəl bir az gözləyin.', region: { AZ: 'Azərbaycan', RU: 'Rusiya', INT: 'Beynəlxalq müştəri', US: 'ABŞ' }, l: ['APEXITE saytından müraciət', 'Ad', 'Şirkət', 'Ölkə', 'Əlaqə', 'Xidmət', 'Problem', 'Səhifə'] },
  }[lang] || {};

  // mobile menu
  const burger = document.querySelector('.px-burger');
  const nav = document.getElementById('px-nav');
  if (burger && nav) burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  if (burger && nav) nav.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));

  // UTM attribution (same session key as the home page)
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  let attribution = {};
  try {
    const params = new URLSearchParams(location.search), fresh = {};
    keys.forEach(k => { const v = params.get(k); if (v) fresh[k] = v.slice(0, 160); });
    if (Object.keys(fresh).length) sessionStorage.setItem('apexite-attribution', JSON.stringify(fresh));
    attribution = JSON.parse(sessionStorage.getItem('apexite-attribution') || '{}');
  } catch { attribution = {}; }

  document.querySelectorAll('[data-us-plan]').forEach(a => a.addEventListener('click', () => {
    const sel = document.querySelector('form[data-px-lead] select[name=service]');
    if (sel) sel.value = a.dataset.usPlan;
  }));

  let lastSent = 0;
  document.querySelectorAll('form[data-px-lead]').forEach(form => {
    const msg = form.querySelector('.px-form-msg');
    const say = (text, cls) => { msg.textContent = text; msg.className = 'px-form-msg ' + (cls || ''); };
    const M = { ok: msg.dataset.ok || T.ok, err: msg.dataset.err || T.err, wait: msg.dataset.wait || T.wait };
    const useWa = form.dataset.wa !== 'off';
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.website.value) return; // honeypot
      let bad = false;
      ['name', 'contact', 'problem'].forEach(n => {
        const el = form[n]; const empty = !el.value.trim();
        el.setAttribute('aria-invalid', String(empty)); if (empty) bad = true;
      });
      if (!form.consent.checked) { form.consent.setAttribute('aria-invalid', 'true'); bad = true; } else form.consent.removeAttribute('aria-invalid');
      if (bad) { say(M.err, 'err'); form.querySelector('[aria-invalid=true]')?.focus(); return; }
      if (Date.now() - lastSent < 15000) { say(M.wait, 'err'); return; }
      lastSent = Date.now();

      const v = n => form[n].value.trim();
      const region = form.country.value;
      const svcSel = form.service;
      const svcName = svcSel.value ? svcSel.options[svcSel.selectedIndex].text : '';
      const L = T.l;
      const task = [`[${region}] ${T.region[region]}`, svcName && `${L[5]}: ${svcName}`, `${L[6]}: ${v('problem')}`, `${L[7]}: ${location.pathname}`].filter(Boolean).join('\n');
      const payload = {
        name: v('name'), company: [v('company'), `${L[3]}: ${T.region[region]}`].filter(Boolean).join(' · '), task, contact: v('contact'),
        consent: true, website: '', language: lang,
        utm_source: attribution.utm_source || '', utm_medium: attribution.utm_medium || '', utm_campaign: attribution.utm_campaign || '',
      };
      const wa = [`APEXITE — ${L[0]}`, `${L[1]}: ${payload.name}`, v('company') && `${L[2]}: ${v('company')}`, `${L[3]}: ${T.region[region]}`, `${L[4]}: ${payload.contact}`, svcName && `${L[5]}: ${svcName}`, `${L[6]}: ${v('problem')}`].filter(Boolean).join('\n');
      if (useWa) window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(wa)}`, '_blank', 'noopener');
      fetch(LEAD_SHEETS_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(payload), keepalive: true }).catch(() => {});
      say(M.ok, 'ok');
      form.reset();
    });
  });
})();
