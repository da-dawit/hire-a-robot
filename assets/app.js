/* Hire-a-Robot prototype. Plain JavaScript with hash routes and no dependencies.
   Components come from the U.S. Web Design System (assets/uswds); the page layout follows
   the USAJOBS search, job announcement and application pages.
   Everything people do is saved in this browser only: answers in localStorage, uploaded
   files in IndexedDB. Nothing is sent anywhere. */
(() => {
  'use strict';
  const D = window.HAR, R = window.RESEARCH;
  const KEY = 'hire-a-robot:v4';
  const view = document.getElementById('view');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // ---------- helpers ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
  const nice = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? `${+m[3]} ${MON[+m[2] - 1]} ${m[1]}` : (s || ''); };
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const stepIn = (n, bold) => n === 0 ? 'No one had to step in.'
    : `Someone had to step in ${bold ? `<b>${plural(n, 'time', 'times')}</b>` : plural(n, 'time', 'times')}.`;
  const enc = encodeURIComponent;
  const ICON = {
    pin: '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/>',
    clock: '<path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/><path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>'
  };
  const icon = n => `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON[n]}</svg>`;

  // ---------- state ----------
  const fresh = () => Object.assign(JSON.parse(JSON.stringify(D.seed)), {backs: {}, posted: [], extra: {}, photos: {}, n: 0});
  let S = null;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !S.stages) S = fresh();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  let flash = null;
  const say = (type, heading, text) => { flash = {type, heading, text}; };
  const alertBox = (type, heading, text) => `<div class="usa-alert usa-alert--${type}${heading ? '' : ' usa-alert--slim'} margin-y-2" role="${type === 'error' ? 'alert' : 'status'}"><div class="usa-alert__body">${heading ? `<h2 class="usa-alert__heading">${heading}</h2>` : ''}<p class="usa-alert__text">${text}</p></div></div>`;
  const flashHTML = () => { if (!flash) return ''; const f = flash; flash = null; return alertBox(f.type, f.heading, f.text); };

  // ---------- model ----------
  const jobs = () => S.posted.concat(D.jobs);
  const job = id => jobs().find(j => j.id === id);
  const apps = j => j.apps.concat(S.extra[j.id] || []);
  const allApps = () => jobs().flatMap(j => apps(j).map(a => ({j, a})));
  const stage = a => S.stages[a.id] || 'applied';
  const hiredApp = j => apps(j).find(a => stage(a) === 'hired');
  const isOpen = j => !hiredApp(j);
  const asked = j => (R.related[j.id] || []).length + (S.backs[j.id] || 0) + (j.mine ? 1 : 0);
  const jobStatus = j => hiredApp(j) ? {k: 'filled', t: 'Position filled'}
    : apps(j).some(a => stage(a) === 'trial') ? {k: 'trial', t: 'Trial shifts under way'}
    : {k: 'open', t: 'Accepting applications'};
  const district = j => j.area === 'Citywide' ? 'Citywide' : `${j.area} District`;
  const tally = (j, a) => { const t = {yes: 0, partly: 0, no: 0}; j.needs.forEach(k => { const r = (a.rate || {})[k]; if (r in t) t[r]++; }); return t; };
  const trial = (j, a) => {
    const t = tally(j, a), n = j.needs.length || 1;
    return {days: Math.round(5 * (t.yes + 0.5 * t.partly) / n), hand: t.no * 3 + t.partly,
      no: j.needs.filter(k => (a.rate || {})[k] === 'no'), part: j.needs.filter(k => (a.rate || {})[k] === 'partly')};
  };
  const KIND = {robot: 'Robot', machine: 'Simpler machine', person: 'Person'};
  const STAGE = {applied: 'Received', trial: 'Trial shift', hired: 'Selected', declined: 'Not selected'};
  const reasonText = id => (D.reasons.find(r => r.id === id) || {text: id}).text;
  const capL = k => D.caps[k].label;
  const whoFor = a => a.maker || (a.kind === 'person' ? 'the applicant' : 'the supplier');

  // ---------- tests: residents' everyday words become a fixed test with a number ----------
  const num = n => Number(n).toLocaleString('en-GB', {maximumFractionDigits: 2});
  const withUnit = (v, u) => u === '%' ? `${num(v)}%` : `${num(v)} ${u}`;
  const unitPhrase = u => u === '%' ? 'as a percentage' : /^out of/.test(u) ? `as a number ${u}` : `in ${u}`;
  const testOf = (j, k) => {
    const c = D.caps[k], lv = (j.lv || {})[k];
    if (c.kind === 'list') return {items: Array.isArray(lv) ? lv : [], plain: '', test: c.test, target: c.target, unit: c.unit};
    if (c.kind === 'num') { const n = +lv || 0; return {plain: c.plainT.replace('{n}', num(n)), test: c.test.replace('{n}', num(n)), target: n, unit: c.unit}; }
    if (c.kind === 'rate') {
      const n = +(lv && lv.n) || 0, w = (lv && lv.what) || 'items';
      return {plain: `${num(n)} ${w} an hour`, test: c.test.replace('{n}', num(n)).replace('{what}', w), target: n, unit: `${w} an hour`};
    }
    const L = c.levels[lv] || Object.values(c.levels)[0];
    return {plain: L.plain, test: L.test, target: L.target, unit: c.unit};
  };
  const goal = (k, t) => `${D.caps[k].more ? 'at least' : 'at most'} ${withUnit(t.target, t.unit)}`;
  // Meets: reaches the test. Partly: at least half way (or no more than double, where lower is better).
  const grade = (j, k, r) => {
    if (!r || r.where === 'none' || r.v === '' || r.v == null || isNaN(+r.v)) return 'no';
    const g = testOf(j, k).target, v = +r.v;
    if (D.caps[k].more) return v >= g ? 'yes' : v >= g / 2 ? 'partly' : 'no';
    return v <= g ? 'yes' : v <= g * 2 ? 'partly' : 'no';
  };
  const WHERE = [['none', 'Not tested yet'], ['lab', 'In a lab or showroom'], ['site', 'Outdoors, or in a place like this one'], ['job', 'In a real job, for a week or more']];
  const WHERE_S = {none: 'Not tested', lab: 'Tested in a lab or showroom', site: 'Tested outdoors or in a similar place', job: 'Tested in a real job'};
  const VID = {
    where: [['lab', 'In a showroom or lab'], ['site', 'Outdoors, or in a place like this one'], ['job', 'In a real job']],
    control: [['auto', 'No. It worked on its own the whole time'], ['partly', 'Yes, a person took over at times'], ['remote', 'Yes, a person controlled it the whole time']],
    speed: [['real', 'Real speed, with no cuts'], ['cut', 'Real speed, but with cuts'], ['fast', 'Some parts are sped up']]
  };
  const VIDS = {
    where: {lab: 'Filmed in a showroom or lab', site: 'Filmed outdoors or in a similar place', job: 'Filmed in a real job'},
    control: {auto: 'No one controlled it', partly: 'A person took over at times', remote: 'A person controlled it the whole time'},
    speed: {real: 'Real speed, no cuts', cut: 'Real speed, with cuts', fast: 'Some parts sped up'}
  };
  // Technical words must be explained in brackets straight after them.
  const jargon = s => {
    const out = [];
    D.words.forEach(w => {
      const re = new RegExp(w.re, w.cs ? 'g' : 'gi'); let m;
      while ((m = re.exec(s))) { if (!/^\s*\(/.test(s.slice(m.index + m[0].length))) { out.push({w, said: m[0]}); break; } }
    });
    return out;
  };
  const jargonErrs = (name, s) => jargon(s || '').map(({w, said}) => [name, `“${said}” is a technical word. Explain it in brackets straight after it, for example: ${said} (${w.plain}).`]);
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- uploaded files: kept in this browser (IndexedDB), never sent anywhere ----------
  const URLS = {};
  const idb = (() => {
    let p = null;
    const open = () => p || (p = new Promise((res, rej) => {
      try { const r = indexedDB.open('hire-a-robot-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
    }));
    const run = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => res(q.result); t.onerror = () => rej(t.error); }));
    return {put: (id, b) => run('readwrite', s => s.put(b, id)), get: id => run('readonly', s => s.get(id)), clear: () => run('readwrite', s => s.clear())};
  })();
  const keep = file => {
    const id = `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    URLS[id] = URL.createObjectURL(file); idb.put(id, file).catch(() => {});
    return {id, name: file.name, type: file.type || '', size: file.size};
  };
  const fileURL = id => URLS[id] ? Promise.resolve(URLS[id]) : idb.get(id).then(b => b ? (URLS[id] = URL.createObjectURL(b)) : null, () => null);
  const size = b => b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;
  const isPDF = f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
  const isVideo = f => /^video\//.test(f.type) || /\.(mp4|mov|m4v|webm)$/i.test(f.name);
  const isImage = f => /^image\//.test(f.type);
  const hydrate = () => {
    $$('[data-src]:not([src])', view).forEach(el => fileURL(el.dataset.src).then(u => {
      if (u) el.src = u; else el.outerHTML = '<span class="text-base">This file is no longer saved in this browser.</span>';
    }));
    $$('a[data-file]:not([href])', view).forEach(a => fileURL(a.dataset.file).then(u => { if (u) a.href = u; }));
  };
  new MutationObserver(hydrate).observe(view, {childList: true});

  // ---------- small pieces ----------
  const statusTag = j => { const s = jobStatus(j); return `<span class="tag tag-st st-${s.k}">${s.t}</span>`; };
  const stageTag = a => `<span class="tag tag-st st-${stage(a)}">${STAGE[stage(a)]}</span>`;
  const rate = r => r === 'yes' ? '<span class="r-yes">Meets</span>' : r === 'partly' ? '<span class="r-partly">Partly meets</span>'
    : r === 'no' ? '<span class="r-no">Does not meet</span>' : '<span class="text-base">Not answered</span>';
  const tallyText = (j, a) => { const t = tally(j, a); return `Meets ${t.yes} of ${j.needs.length}${t.partly ? `, partly meets ${t.partly}` : ''}`; };
  const when = d => !d ? '' : /^page /.test(d) ? `, on a page dated ${esc(nice(d.slice(5)))}` : `, ${esc(nice(d))}`;
  const source = v => esc(v.who) + (v.outlet ? `, ${esc(v.outlet)}` : '') + when(v.date) +
    (v.url ? `. <a href="${esc(v.url)}" target="_blank" rel="noopener">Original (Chinese)</a>` : '');
  const quote = id => { const v = R.quotes[id]; return v ? `<figure class="quote"><blockquote>“${esc(v.text)}”</blockquote><figcaption>${source(v)}</figcaption></figure>` : ''; };
  const quoteS = id => { const v = R.quotes[id]; return v ? `<div class="quote-s"><p>“${esc(v.text)}”</p><div class="by">${source(v)}</div></div>` : ''; };
  const srcLine = a => {
    const parts = (a.src || []).map(id => R.quotes[id]).filter(Boolean).map(v => {
      const w = esc(v.who) + (v.outlet ? `, ${esc(v.outlet)}` : '');
      return v.url ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${w}</a>` : w;
    });
    if (a.note) parts.push(esc(a.note));
    return parts.length ? `<span class="src">Source: ${parts.join('; ')}</span>` : '';
  };
  let accN = 0;
  const accordion = (title, body) => { const id = `acc${++accN}`; return `<div class="usa-accordion usa-accordion--bordered margin-top-2"><h3 class="usa-accordion__heading"><button type="button" class="usa-accordion__button" aria-expanded="false" aria-controls="${id}">${title}</button></h3><div id="${id}" class="usa-accordion__content" hidden>${body}</div></div>`; };
  const steps = (labels, cur) => `<div class="usa-step-indicator usa-step-indicator--counters-sm" aria-label="Progress"><ol class="usa-step-indicator__segments">${labels.map((l, i) =>
    `<li class="usa-step-indicator__segment${i < cur ? ' usa-step-indicator__segment--complete' : i === cur ? ' usa-step-indicator__segment--current' : ''}"${i === cur ? ' aria-current="true"' : ''}><span class="usa-step-indicator__segment-label">${l}${i < cur ? ' <span class="usa-sr-only">completed</span>' : i > cur ? ' <span class="usa-sr-only">not completed</span>' : ''}</span></li>`).join('')}</ol>` +
    `<div class="usa-step-indicator__header"><h2 class="usa-step-indicator__heading"><span class="usa-step-indicator__heading-counter"><span class="usa-sr-only">Step</span><span class="usa-step-indicator__current-step">${cur + 1}</span> <span class="usa-step-indicator__total-steps">of ${labels.length}</span></span><span class="usa-step-indicator__heading-text">${labels[cur]}</span></h2></div></div>`;
  const pageHead = (title, lede, crumbs) => `<div class="page-head">${crumbs ? `<div class="crumbs">${crumbs}</div>` : ''}<h1>${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div>`;

  // form pieces
  const field = (id, label, input, hint) => `<div class="usa-form-group"><label class="usa-label" for="${id}">${label}</label>${hint ? `<div class="usa-hint">${hint}</div>` : ''}${input}</div>`;
  const text = (id, v, extra = '') => `<input class="usa-input" id="${id}" name="${id}" type="text" value="${esc(v)}" ${extra}>`;
  const area = (id, v, rows = 3) => `<textarea class="usa-textarea" id="${id}" name="${id}" rows="${rows}">${esc(v)}</textarea>`;
  const opt = o => Array.isArray(o) ? o : [o, o];
  const radios = (name, legend, opts, cur, hint, tile) => `<fieldset class="usa-fieldset usa-form-group"><legend class="usa-legend">${legend}</legend>${hint ? `<div class="usa-hint">${hint}</div>` : ''}` +
    opts.map((o, i) => { const [v, l, d] = opt(o); return `<div class="usa-radio"><input class="usa-radio__input${tile ? ' usa-radio__input--tile' : ''}" id="${name}-${i}" type="radio" name="${name}" value="${esc(v)}"${cur === v ? ' checked' : ''}><label class="usa-radio__label" for="${name}-${i}">${esc(l)}${d ? `<span class="usa-radio__label-description">${esc(d)}</span>` : ''}</label></div>`; }).join('') + '</fieldset>';
  const checks = (name, legend, opts, cur, hint, tile) => `<fieldset class="usa-fieldset usa-form-group"><legend class="usa-legend">${legend}</legend>${hint ? `<div class="usa-hint">${hint}</div>` : ''}` +
    opts.map((o, i) => { const [v, l, d] = opt(o); return `<div class="usa-checkbox"><input class="usa-checkbox__input${tile ? ' usa-checkbox__input--tile' : ''}" id="${name}-${i}" type="checkbox" name="${name}" value="${esc(v)}"${cur.includes(v) ? ' checked' : ''}><label class="usa-checkbox__label" for="${name}-${i}">${esc(l)}${d ? `<span class="usa-checkbox__label-description">${esc(d)}</span>` : ''}</label></div>`; }).join('') + '</fieldset>';
  const val = (form, name) => { const el = form.querySelector(`[name="${name}"]`); if (!el) return ''; if (el.type === 'radio') { const c = form.querySelector(`[name="${name}"]:checked`); return c ? c.value : ''; } return el.value.trim(); };
  const vals = (form, name) => $$(`[name="${name}"]:checked`, form).map(i => i.value);
  const showErrors = (box, form, errs) => {
    $$('.usa-form-group--error', form).forEach(g => g.classList.remove('usa-form-group--error'));
    $$('.usa-input--error', form).forEach(g => g.classList.remove('usa-input--error'));
    $$('.usa-error-message', form).forEach(e => e.remove());
    if (!errs.length) { box.innerHTML = ''; return false; }
    box.innerHTML = `<div class="usa-alert usa-alert--error margin-bottom-3" role="alert" tabindex="-1"><div class="usa-alert__body"><h2 class="usa-alert__heading">There is a problem</h2><ul class="usa-list margin-top-1">${errs.map(e => `<li><button type="button" class="usa-button usa-button--unstyled" data-focus="${esc(e[0])}">${esc(e[1])}</button></li>`).join('')}</ul></div></div>`;
    errs.forEach(([name, msg]) => {
      const el = form.querySelector(`[name="${name}"]`);
      const g = el && el.closest('.usa-form-group');
      if (g) {
        g.classList.add('usa-form-group--error');
        const m = document.createElement('span'); m.className = 'usa-error-message'; m.textContent = msg;
        (g.querySelector(':scope > .usa-hint') || g.querySelector(':scope > legend, :scope > .usa-label') || g.firstElementChild).insertAdjacentElement('afterend', m);
      }
      if (el && el.matches('.usa-input, .usa-select, .usa-textarea')) el.classList.add('usa-input--error');
    });
    $$('[data-focus]', box).forEach(b => b.addEventListener('click', () => { const el = form.querySelector(`[name="${b.dataset.focus}"]`); if (el) el.focus(); }));
    const al = $('.usa-alert', box); al.scrollIntoView({block: 'start'}); al.focus({preventScroll: true});
    return true;
  };
  const checkRow = (k, v, step) => `<tr><th scope="row">${k}</th><td>${v}</td><td>${step == null ? '' : `<button type="button" class="usa-button usa-button--unstyled" data-go="${step}">Change<span class="usa-sr-only"> ${k}</span></button>`}</td></tr>`;
  const upl = (id, label, hint, accept, now, multiple) => `<div class="usa-form-group"><label class="usa-label" for="${id}">${label}</label>${hint ? `<div class="usa-hint">${hint}</div>` : ''}${now ? `<p class="upl-now">${now}</p>` : ''}<input class="file-in" id="${id}" name="${id}" type="file" accept="${accept}"${multiple ? ' multiple' : ''}></div>`;

  // evidence: documents, video, test results
  const docLink = d => d.href ? `<a href="${esc(d.href)}" target="_blank" rel="noopener">${esc(d.label)}</a> <span class="text-base">(PDF)</span>`
    : `<a data-file="${esc(d.id)}" target="_blank" rel="noopener">${esc(d.label ? `${d.label}: ${d.name}` : d.name)}</a> <span class="text-base">(${size(d.size)})</span>`;
  const docList = a => (a.docs || []).length ? a.docs.map(docLink).join('<br>') : '<span class="text-base">None</span>';
  const videoBlock = v => !v ? '<span class="text-base">None</span>'
    : (v.file ? `<video controls preload="metadata" data-src="${esc(v.file.id)}"></video>` : '') +
      `<div class="facts">${v.file ? `<a data-file="${esc(v.file.id)}" target="_blank" rel="noopener">${esc(v.file.name)}</a>` : esc(v.len)}<br>${VIDS.where[v.where] || ''}<br>${VIDS.control[v.control] || ''}<br>${VIDS.speed[v.speed] || ''}</div>` +
      (v.file ? '' : '<span class="src">Example only: there is no video file in this prototype.</span>');
  const evidence = (a, r) => {
    if (!r.file) return '';
    if (r.file === 'video') return `the video${r.at ? `, at ${esc(r.at)}` : ''}`;
    const d = (a.docs || []).find(x => (x.key || x.id) === r.file);
    return !d ? '' : d.href ? `<a href="${esc(d.href)}" target="_blank" rel="noopener">${esc(d.label.toLowerCase())}</a>` : `<a data-file="${esc(d.id)}" target="_blank" rel="noopener">${esc((d.label || d.name).toLowerCase())}</a>`;
  };
  const result = (j, a, k) => {
    const r = (a.res || {})[k];
    if (!r) return rate((a.rate || {})[k]);
    if (r.where === 'none') return '<span class="r-no">Not tested</span>';
    const ev = evidence(a, r);
    return `${rate((a.rate || {})[k])}<div class="res">${r.show ? esc(r.show) : esc(withUnit(r.v, testOf(j, k).unit))}</div><div class="where">${WHERE_S[r.where]}${ev ? `. Shown in ${ev}` : ''}</div>`;
  };
  const glossary = () => accordion('Words robot makers use, in plain English', `<table class="usa-table usa-table--borderless"><thead><tr><th scope="col">Word</th><th scope="col">What it means</th></tr></thead><tbody>${D.words.map(w => `<tr><td>${esc(w.term)}</td><td>${esc(cap1(w.plain))}</td></tr>`).join('')}</tbody></table>`);
  const condBlock = (j, k) => {
    const t = testOf(j, k), c = D.caps[k];
    return `<div class="cond"><h3>${esc(c.label)}</h3><dl>
      <dt>Residents say</dt><dd>${t.items ? (t.items.length ? `<ul class="usa-list">${t.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : 'No situations listed yet.') : `“${esc(t.plain)}”`}</dd>
      <dt>The test</dt><dd><b>${esc(t.test)}</b></dd>
      <dt>Applicants answer</dt><dd>${esc(c.q)} They answer ${esc(unitPhrase(t.unit))}, say where they tested it, and show it in their video or documents.</dd></dl></div>`;
  };
  const photoFig = p => p.src
    ? `<figure class="photo"><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy"><figcaption>${esc(p.cap)} Photo: <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.by)}, ${esc(p.lic)}</a>, Wikimedia Commons.</figcaption></figure>`
    : `<figure class="photo">${isVideo(p) ? `<video controls preload="metadata" data-src="${esc(p.id)}"></video>` : `<img data-src="${esc(p.id)}" alt="Photo of the place, added by a resident">`}<figcaption>Added by a resident${p.at ? ` on ${nice(p.at)}` : ''}.</figcaption></figure>`;

  const V = {};
  const notFound = () => { view.innerHTML = `<div class="wrap">${pageHead('Page not found', 'The job or page you were looking for is not here. It may have been removed when the demo was reset.')}<p class="margin-top-3"><a class="usa-button" href="#/">Search jobs</a></p></div>`; };

  // ---------- search ----------
  const ui = {q: '', dist: '', cat: '', st: '', sort: 'requested'};
  V.search = () => {
    const dists = D.districts.concat(['Citywide']);
    const sel = (v, cur) => v === cur ? ' selected' : '';
    view.innerHTML = `
      <div class="band"><div class="wrap">
        <h1 class="usa-sr-only">Search jobs</h1>
        <form class="search-form" id="sf" role="search">
          <div class="f1"><label for="q">What job?</label><input class="usa-input" id="q" name="q" type="search" value="${esc(ui.q)}"></div>
          <div class="f2"><label for="dist">Where in Shenzhen?</label><select class="usa-select" id="dist" name="dist"><option value="">Any district</option>${dists.map(d => `<option value="${esc(d)}"${sel(d, ui.dist)}>${esc(d)}</option>`).join('')}</select></div>
          <div><button class="usa-button" type="submit">Search</button></div>
        </form>
        <p class="band-note">Every job here was asked for by Shenzhen residents. Robots, simpler machines and people can all apply.</p>
      </div></div>
      <div class="wrap">
        ${flashHTML()}
        <div class="filters">
          <div><label class="usa-label" for="cat">Type of work</label><select class="usa-select" id="cat"><option value="">All types</option>${Object.entries(D.cats).map(([k, c]) => `<option value="${k}"${sel(k, ui.cat)}>${esc(c.label)}</option>`).join('')}</select></div>
          <div><label class="usa-label" for="st">Status</label><select class="usa-select" id="st"><option value="">Any status</option><option value="open"${sel('open', ui.st)}>Accepting applications</option><option value="trial"${sel('trial', ui.st)}>Trial shifts under way</option><option value="filled"${sel('filled', ui.st)}>Position filled</option></select></div>
          <div><label class="usa-label" for="sort">Sort by</label><select class="usa-select" id="sort"><option value="requested"${sel('requested', ui.sort)}>Most requested</option><option value="closing"${sel('closing', ui.sort)}>Closing soonest</option><option value="newest"${sel('newest', ui.sort)}>Newest</option></select></div>
        </div>
        <div class="count-row"><span id="count" aria-live="polite"></span><a href="#/post">Post a job</a></div>
        <div id="results"></div>
      </div>`;
    const draw = () => {
      const q = ui.q.trim().toLowerCase();
      const list = jobs().filter(j =>
        (!q || [j.title, j.place, j.area, (j.duties || []).join(' '), D.cats[j.cat].label].join(' ').toLowerCase().includes(q)) &&
        (!ui.dist || j.area === ui.dist) && (!ui.cat || j.cat === ui.cat) && (!ui.st || jobStatus(j).k === ui.st));
      list.sort((a, b) => ui.sort === 'closing' ? (isOpen(b) - isOpen(a)) || a.closes.localeCompare(b.closes)
        : ui.sort === 'newest' ? b.opens.localeCompare(a.opens) : asked(b) - asked(a));
      const filtered = ui.q.trim() || ui.dist || ui.cat || ui.st;
      $('#count').innerHTML = list.length ? `<b>${plural(list.length, 'job', 'jobs')}</b>${filtered ? (list.length === 1 ? ' matches your search' : ' match your search') : ''}` : '<b>No jobs match your search.</b> Try a different word or district.';
      $('#results').innerHTML = list.map(j => {
        const n = apps(j).length;
        return `<div class="result"><div>
            <h2><a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a></h2>
            <p class="org"><b>Requested by ${plural(asked(j), 'resident', 'residents')}</b></p>
            <p class="org">${esc(district(j))}</p>
            <p class="meta">${icon('pin')}${esc(j.place)}</p>
            <p class="meta">${icon('clock')}${isOpen(j) ? `Open ${nice(j.opens)} to ${nice(j.closes)}` : `Closed ${nice(j.closes)}`}</p>
          </div><div class="tags">${statusTag(j)}<span class="tag tag-open">Open to robots, machines and people</span><span class="tag">${esc(j.when)}</span><span class="tag">${plural(n, 'applicant', 'applicants')}</span></div></div>`;
      }).join('');
    };
    draw();
    $('#sf').addEventListener('submit', e => { e.preventDefault(); ui.q = $('#q').value; ui.dist = $('#dist').value; draw(); });
    $('#dist').addEventListener('change', e => { ui.dist = e.target.value; draw(); });
    $('#cat').addEventListener('change', e => { ui.cat = e.target.value; draw(); });
    $('#st').addEventListener('change', e => { ui.st = e.target.value; draw(); });
    $('#sort').addEventListener('change', e => { ui.sort = e.target.value; draw(); });
  };

  // ---------- job announcement ----------
  V.job = id => {
    const j = job(id); if (!j) return notFound();
    const as = apps(j), open = isOpen(j), backed = !!S.backs[j.id] || !!j.mine;
    const rel = (R.related[j.id] || []).filter(x => x !== j.ev);
    const SECTIONS = [['summary', 'Summary'], ['duties', 'Duties'], ['place', 'The place'], ['req', 'Conditions of the job'], ['open', 'Open to'], ['eval', 'How you will be evaluated'], ['apply', 'How to apply'], ['apps', `Applicants (${as.length})`]];
    const site = j.site || [], ph = (j.photos || []).concat(S.photos[j.id] || []);
    const applyBtn = open ? `<a class="usa-button apply-btn" href="#/jobs/${enc(j.id)}/apply">Apply</a>` : '';
    view.innerHTML = `
      <div class="band"><div class="wrap">
        <a class="back" href="#/">‹ Back to search</a>
        <div class="band-row"><div>
          <h1>${esc(j.title)}</h1>
          <div class="sub"><b>Requested by ${plural(asked(j), 'resident', 'residents')}</b><br>${esc(district(j))}<br>Reference ${esc(j.ref)}</div>
        </div><div class="band-actions">${applyBtn}
          <button type="button" class="usa-button usa-button--outline" id="back"${backed ? ' disabled' : ''}>${backed ? 'You asked for this job' : 'I need this done too'}</button>
        </div></div>
      </div></div>
      <nav class="jobnav" aria-label="Sections of this job"><div class="wrap">${SECTIONS.map(s => `<button type="button" data-to="s-${s[0]}">${s[1]}</button>`).join('')}</div></nav>
      <div class="wrap">${flashHTML()}<div class="layout"><div class="main">
        <section class="card" id="s-summary"><h2>Summary</h2>
          <h3 class="margin-top-0">Why residents asked for this job</h3>
          ${j.ev ? quote(j.ev) + (rel.length ? accordion(`${plural(rel.length, 'more public comment', 'more public comments')} asked for the same thing`, rel.map(quoteS).join('')) : '')
            : `<p>Posted on this site by a resident on ${nice(j.opens)}.</p>`}
          <h3>Done well means</h3><p>${esc(j.success || 'Not given.')}</p>
          ${j.helps ? `<h3>Who it helps</h3><p>${esc(j.helps)}</p>` : ''}
        </section>
        <section class="card" id="s-duties"><h2>Duties</h2>${(j.duties || []).length ? `<ul class="usa-list">${j.duties.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : `<p>${esc(j.title)}.</p>`}</section>
        <section class="card" id="s-place"><h2>The place</h2>
          <p>Robot makers have usually never been here. Residents describe the place, with numbers where they can.</p>
          ${site.length ? `<table class="usa-table usa-table--borderless facts-table"><tbody>${site.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : '<p>No details yet.</p>'}
          <h3>Photos and videos</h3>
          ${ph.length ? `<div class="photos">${ph.map(photoFig).join('')}</div>` : '<p>No photos yet.</p>'}
          <form id="addph" class="add-ph" novalidate><div id="pherr"></div>${upl('ph', 'Add a photo or video of the place', 'Take it at the time the job happens, and show the hardest part. Try not to show people’s faces. It is saved only in this browser.', 'image/*,video/*', '', true)}<button class="usa-button usa-button--outline" type="submit">Add to this job</button></form>
        </section>
        <section class="card" id="s-req"><h2>Conditions of the job</h2>
          ${j.needs.length ? `<p>Residents described each condition in their own words. Each one is turned into a fixed test with a number, so every applicant is measured the same way.</p>${j.needs.map(k => condBlock(j, k)).join('')}
            ${accordion('What robot makers might say instead, in plain English', j.needs.map(k => `<p><b>${esc(capL(k))}.</b> ${esc(D.caps[k].note)}</p>`).join(''))}` : '<p>None beyond the duties above.</p>'}
        </section>
        <section class="card" id="s-open"><h2>This job is open to</h2>
          <ul class="open-to"><li><b>Robots</b>Any robot, from any maker.</li><li><b>Simpler machines</b>Machines that are not robots, such as traffic lights, kiosks or dishwashers.</li><li><b>People</b>Workers, volunteers and local services.</li></ul>
          <h3>Clarification from residents</h3><p>We will select whichever applicant does the job best. Being a robot is not an advantage.</p>
        </section>
        <section class="card" id="s-eval"><h2>How you will be evaluated</h2>
          <p>For each condition, applicants give the result of the test as a number. The site compares it with the test: meets, partly meets or does not meet.</p>
          <p>Residents also see where each result comes from: a lab or showroom, a place like this one, or a real job. They can watch the video and open the documents.</p>
          <p>The strongest applicants are invited to a 5-day trial shift on the real job. Residents record on how many days the work got done, and how often a person had to step in.</p>
          <p>Residents then select one applicant. Every applicant who is not selected is told why, and robot makers can read all of these reasons on <a href="#/makers">For robot makers</a>.</p>
        </section>
        <section class="card" id="s-apply"><h2>How to apply</h2>
          <ol class="usa-process-list">
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Describe your robot in plain words</h4><p>Residents read this first. If you use a technical word, explain it in brackets.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Upload a video and a specification sheet</h4><p>A video of it doing this job, or the nearest thing it has done. Say where it was filmed, and whether anyone was controlling it.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Give a result for each test</h4><p>A number, where you tested it, and which file shows it.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Say what it can’t do yet, and send it by the closing date</h4><p>${open ? `Applications close on ${nice(j.closes)}.` : `This job closed on ${nice(j.closes)} and has been filled.`} Limits you leave out will show up during the trial shift.</p></li>
          </ol>${open ? `<a class="usa-button" href="#/jobs/${enc(j.id)}/apply">Apply for this job</a>` : ''}
        </section>
        <section class="card" id="s-apps"><h2>Applicants (${as.length})</h2>
          ${as.length ? `<div class="table-wrap"><table class="usa-table usa-table--borderless"><thead><tr><th scope="col">Applicant</th><th scope="col">Type</th><th scope="col">Status</th></tr></thead><tbody>${as.map(a => `<tr><td>${esc(a.name)}${a.maker ? `<div class="text-base font-sans-2xs">${esc(a.maker)}</div>` : ''}</td><td>${KIND[a.kind]}</td><td>${stageTag(a)}</td></tr>`).join('')}</tbody></table></div>
            <p class="margin-top-2"><a class="usa-button usa-button--outline" href="#/jobs/${enc(j.id)}/review">Review applicants</a></p>
            <p class="usa-hint">Normally only the residents who asked for this job can review its applicants. In this prototype anyone can.</p>`
            : '<p>No applications yet.</p>'}
        </section>
      </div>
      <aside class="side"><div class="card overview"><h2>Overview</h2>${statusTag(j)}
        <dl><dt>Open &amp; closing dates</dt><dd>${nice(j.opens)} to ${nice(j.closes)}</dd>
          <dt>Location</dt><dd>${esc(j.place)}</dd><dt>When</dt><dd>${esc(j.when)}</dd>
          <dt>Type of work</dt><dd>${esc(D.cats[j.cat].label)}</dd>
          <dt>Requested by</dt><dd>${plural(asked(j), 'resident', 'residents')}</dd>
          <dt>Applicants</dt><dd>${as.length}</dd><dt>Reference</dt><dd>${esc(j.ref)}</dd></dl>
      </div></aside></div></div>`;
    $$('.jobnav [data-to]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.to).scrollIntoView({block: 'start'})));
    $('#addph').addEventListener('submit', e => {
      e.preventDefault();
      const fs = [...$('#ph').files], ok = fs.filter(f => isImage(f) || isVideo(f));
      const errs = !fs.length ? [['ph', 'Choose a photo or video to add']] : ok.length < fs.length ? [['ph', 'Choose photos or videos only']] : [];
      if (showErrors($('#pherr'), e.target, errs)) return;
      S.photos[j.id] = (S.photos[j.id] || []).concat(ok.map(f => Object.assign(keep(f), {at: today()}))); save();
      say('success', '', `${plural(ok.length, 'photo or video', 'photos or videos')} added to “The place”. Robot makers will see ${ok.length === 1 ? 'it' : 'them'}.`);
      V.job(id); document.getElementById('s-place').scrollIntoView({block: 'start'});
    });
    const back = $('#back');
    if (back && !backed) back.addEventListener('click', () => {
      S.backs[j.id] = 1; save();
      say('success', '', `Thank you. ${plural(asked(j), 'resident has', 'residents have')} now asked for this job. Jobs that more residents ask for are shown first to robot makers.`);
      V.job(id);
    });
  };

  // ---------- apply ----------
  let ad = null;
  V.apply = id => {
    const j = job(id); if (!j) return notFound();
    if (!isOpen(j)) { say('info', '', 'This job has been filled and is no longer accepting applications.'); location.replace(`#/jobs/${enc(id)}`); return; }
    if (!ad || ad.job !== id) ad = {job: id, step: 0, name: '', maker: D.me, type: '', about: '', video: null, vwhere: '', vcontrol: '', vspeed: '', spec: null, reports: [], bad: [], res: {}, person: '', charge: '', cost: '', pitch: '', limit: '', ok: false};
    const LAB = ['About your robot', 'Video and documents', 'Test results', 'What it needs to run', 'Check and send'], LAST = LAB.length - 1;
    const plainHint = 'If you use a technical word, explain it in brackets straight after it. For example: LiDAR (a laser sensor that measures distance).';
    const docs = () => (ad.spec ? [Object.assign({label: 'Specification sheet'}, ad.spec)] : []).concat(ad.reports.map(r => Object.assign({label: 'Test report'}, r)));
    const fileOpts = () => [['', 'None']].concat(ad.video ? [['video', `Demonstration video: ${ad.video.name}`]] : []).concat(docs().map(d => [d.id, `${d.label}: ${d.name}`]));
    const testQ = k => {
      const c = D.caps[k], t = testOf(j, k), r = ad.res[k] || {};
      return `<div class="test-q"><h3>${esc(c.label)}</h3>
        <p class="test"><span>The test</span>${esc(t.test)}</p>
        ${t.items ? (t.items.length ? `<ul class="usa-list">${t.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '') : `<p class="usa-hint">In residents’ words: “${esc(t.plain)}”</p>`}
        ${radios(`w-${k}`, 'Where did you test it?', WHERE, r.where)}
        <div class="usa-form-group"><label class="usa-label" for="v-${k}">${esc(c.q)}</label><div class="usa-hint">Leave blank if you have not tested it yet. To meet the test: ${esc(goal(k, t))}.</div>
          <div class="usa-input-group"><input class="usa-input" id="v-${k}" name="v-${k}" type="text" inputmode="decimal" value="${esc(r.v == null ? '' : r.v)}"><div class="usa-input-suffix" aria-hidden="true">${esc(t.unit)}</div></div></div>
        ${field(`f-${k}`, 'Which file shows it? (optional)', `<select class="usa-select" id="f-${k}" name="f-${k}">${fileOpts().map(([v, l]) => `<option value="${esc(v)}"${(r.file || '') === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}
        ${field(`at-${k}`, 'Where in the video? (optional)', text(`at-${k}`, r.at || '', 'style="max-width:8rem"'), 'Minutes and seconds, for example 1:20.')}
        <p class="usa-hint">${esc(c.note)}</p></div>`;
    };
    const body = () => {
      if (ad.step === 0) return field('name', 'Name of your robot', text('name', ad.name), 'The name residents will see.') +
        field('maker', 'Made by', text('maker', ad.maker), 'Your company, lab or team.') +
        radios('type', 'Type', ['Humanoid robot', 'Wheeled robot', 'Fixed robot or machine', 'Other'], ad.type) +
        field('about', 'Describe your robot for residents', area('about', ad.about, 4), `Residents read this first. Write it for someone who has never used a robot: what it is, and how it would do this job. Up to 400 characters. ${plainHint}`);
      if (ad.step === 1) return '<p>Residents will watch your video and can open your documents. The results you give in the next step should be shown in one of them.</p>' +
        upl('video', 'Demonstration video', 'Film it doing this job, or the nearest thing it has done. Show a whole attempt. MP4 or MOV.', 'video/*,.mp4,.mov',
          ad.video ? `Uploaded: <b>${esc(ad.video.name)}</b> (${size(ad.video.size)}). Choose another file to replace it.` : '') +
        radios('vwhere', 'Where was it filmed?', VID.where, ad.vwhere) +
        radios('vcontrol', 'Was anyone controlling the robot in the video?', VID.control, ad.vcontrol, 'Many robots in public places are controlled by someone nearby. Residents will see your answer.') +
        radios('vspeed', 'Is the video sped up or cut?', VID.speed, ad.vspeed, 'Some robot makers label their videos “autonomous” and “1x speed”. These two questions ask the same thing in plain words.') +
        upl('spec', 'Specification sheet (PDF)', 'Your usual product sheet. Technical words are fine here: residents can look them up in a list of robot words.', 'application/pdf,.pdf',
          ad.spec ? `Uploaded: <b>${esc(ad.spec.name)}</b> (${size(ad.spec.size)}). Choose another file to replace it.` : '') +
        upl('reports', 'Test reports (PDF, optional)', 'Residents can see where each test was done. You can choose more than one file.', 'application/pdf,.pdf',
          ad.reports.length ? `Uploaded: ${ad.reports.map(r => `<b>${esc(r.name)}</b>`).join(', ')}. Files you choose now are added to these.` : '', true);
      if (ad.step === 2) return '<p>Residents described each condition of the job in their own words, and each one became a fixed test. Give your result for each test: a number, where you tested it, and which file shows it. The site compares your number with the test.</p>' +
        (j.needs.length ? j.needs.map(testQ).join('') : '<p>This job has no special conditions.</p>');
      if (ad.step === 3) return radios('person', 'Does a person need to be with it while it works?', ['No one', 'Staff on site', 'A remote operator', ['An avatar volunteer, from home', 'An avatar volunteer, working from home']], ad.person,
          'Many robots in public places today are controlled by someone standing nearby.') +
        `<p class="usa-hint margin-top-1">An avatar volunteer takes over through the robot’s camera when it gets stuck. <a href="https://da-dawit.github.io/avatar-volunteers/" target="_blank" rel="noopener">About Avatar volunteers</a></p>` +
        field('charge', 'How many hours does it run between charges?', text('charge', ad.charge, 'inputmode="decimal" style="max-width:8rem"'), 'Leave blank if it runs on mains power.') +
        radios('cost', 'Running cost', ['Low', 'Medium', 'High'], ad.cost, 'Including staff, charging and repairs.') +
        field('pitch', 'What is it best at? (optional)', text('pitch', ad.pitch), `One sentence, in plain words.`) +
        field('limit', 'What can it not do yet?', area('limit', ad.limit), `Residents see this. Limits you leave out will show up during the trial shift. ${plainHint}`);
      const resRow = k => {
        const r = ad.res[k] || {}, t = testOf(j, k), d = r.file === 'video' ? `the video${r.at ? `, at ${esc(r.at)}` : ''}` : r.file ? esc(((docs().find(x => x.id === r.file) || {}).label || '').toLowerCase()) : '';
        return checkRow(esc(capL(k)), r.where === 'none' ? '<span class="r-no">Not tested</span>'
          : `${rate(grade(j, k, r))}: ${esc(withUnit(r.v, t.unit))}. ${WHERE_S[r.where]}${d ? `. Shown in ${d}` : ''}.<br><span class="text-base">To meet the test: ${esc(goal(k, t))}</span>`, 2);
      };
      return `<table class="usa-table usa-table--borderless check-table"><tbody>` +
        checkRow('Name', esc(ad.name), 0) + checkRow('Made by', esc(ad.maker), 0) + checkRow('Type', esc(ad.type), 0) + checkRow('For residents', esc(ad.about), 0) +
        checkRow('Demonstration video', `${esc(ad.video.name)}<br>${VIDS.where[ad.vwhere]}. ${VIDS.control[ad.vcontrol]}. ${VIDS.speed[ad.vspeed]}.`, 1) +
        checkRow('Specification sheet', esc(ad.spec.name), 1) + checkRow('Test reports', ad.reports.length ? ad.reports.map(r => esc(r.name)).join('<br>') : 'None', 1) +
        j.needs.map(resRow).join('') +
        checkRow('Person with it', esc(ad.person), 3) + checkRow('Runs between charges', ad.charge ? `${esc(ad.charge)} hours` : 'Mains power', 3) +
        checkRow('Running cost', esc(ad.cost || 'Not given'), 3) + checkRow('Best at', esc(ad.pitch || 'Not given'), 3) + checkRow('Can’t do yet', esc(ad.limit), 3) +
        `</tbody></table><div class="usa-form-group margin-top-3"><div class="usa-checkbox"><input class="usa-checkbox__input" id="ok" type="checkbox" name="ok"${ad.ok ? ' checked' : ''}><label class="usa-checkbox__label" for="ok">I confirm these answers are accurate. I understand that residents will check them during a trial shift.</label></div></div>`;
    };
    const read = f => {
      if (ad.step === 0) { ad.name = val(f, 'name'); ad.maker = val(f, 'maker'); ad.type = val(f, 'type'); ad.about = val(f, 'about'); }
      if (ad.step === 1) {
        ad.bad = [];
        const v = $('#video', f).files[0], s = $('#spec', f).files[0];
        if (v) { if (isVideo(v)) ad.video = keep(v); else ad.bad.push(['video', 'The demonstration video must be a video file, such as MP4 or MOV']); }
        if (s) { if (isPDF(s)) ad.spec = keep(s); else ad.bad.push(['spec', 'The specification sheet must be a PDF']); }
        [...$('#reports', f).files].forEach(x => { if (isPDF(x)) ad.reports.push(keep(x)); else ad.bad.push(['reports', `${x.name} is not a PDF`]); });
        ad.vwhere = val(f, 'vwhere'); ad.vcontrol = val(f, 'vcontrol'); ad.vspeed = val(f, 'vspeed');
      }
      if (ad.step === 2) j.needs.forEach(k => { ad.res[k] = {where: val(f, `w-${k}`), v: val(f, `v-${k}`).replace(/,/g, ''), file: val(f, `f-${k}`), at: val(f, `at-${k}`)}; });
      if (ad.step === 3) { ad.person = val(f, 'person'); ad.charge = val(f, 'charge'); ad.cost = val(f, 'cost'); ad.pitch = val(f, 'pitch'); ad.limit = val(f, 'limit'); }
      if (ad.step === LAST) ad.ok = $('#ok', f).checked;
    };
    const check = () => {
      const e = [];
      if (ad.step === 0) {
        if (!ad.name) e.push(['name', 'Enter the name of your robot']); if (!ad.maker) e.push(['maker', 'Enter who made it']); if (!ad.type) e.push(['type', 'Select the type of robot']);
        if (!ad.about) e.push(['about', 'Describe your robot for residents']); else if (ad.about.length > 400) e.push(['about', `Use 400 characters or fewer. You have used ${ad.about.length}.`]);
        e.push(...jargonErrs('about', ad.about));
      }
      if (ad.step === 1) {
        const bad = n => ad.bad.some(x => x[0] === n);
        e.push(...ad.bad);
        if (!ad.video && !bad('video')) e.push(['video', 'Upload a demonstration video']);
        if (!ad.vwhere) e.push(['vwhere', 'Say where the video was filmed']);
        if (!ad.vcontrol) e.push(['vcontrol', 'Say whether anyone was controlling the robot in the video']);
        if (!ad.vspeed) e.push(['vspeed', 'Say whether the video is sped up or cut']);
        if (!ad.spec && !bad('spec')) e.push(['spec', 'Upload a specification sheet as a PDF']);
      }
      if (ad.step === 2) j.needs.forEach(k => {
        const r = ad.res[k];
        if (!r.where) e.push([`w-${k}`, `Say where you tested “${capL(k)}”, or that you have not tested it yet`]);
        else if (r.where !== 'none' && !/^\d+(\.\d+)?$/.test(r.v)) e.push([`v-${k}`, `Enter your result for “${capL(k)}” as a number`]);
        if (r.at && !/^\d{1,3}:\d{2}$/.test(r.at)) e.push([`at-${k}`, 'Enter the time in the video as minutes and seconds, for example 1:20']);
        if (r.at && r.file !== 'video') e.push([`f-${k}`, 'Choose the demonstration video, or leave the time in the video blank']);
      });
      if (ad.step === 3) {
        if (!ad.person) e.push(['person', 'Say whether a person needs to be with it']);
        if (ad.charge && !/^\d+(\.\d+)?$/.test(ad.charge)) e.push(['charge', 'Enter the hours as a number, for example 4']);
        e.push(...jargonErrs('pitch', ad.pitch));
        if (!ad.limit) e.push(['limit', 'Say what it cannot do yet']);
        e.push(...jargonErrs('limit', ad.limit));
      }
      if (ad.step === LAST && !ad.ok) e.push(['ok', 'Confirm that your answers are accurate']);
      return e;
    };
    const render = () => {
      view.innerHTML = `<div class="wrap">${pageHead('Apply for this job', `${esc(j.title)} (${esc(j.place)}). Applications close on ${nice(j.closes)}.`,
        `<a href="#/">Search jobs</a> › <a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a> › Apply`)}
        <div class="card form-card margin-top-3">${steps(LAB, ad.step)}<div id="errs"></div>
          <form id="af" novalidate>${body()}<div class="form-actions"><button type="submit" class="usa-button">${ad.step < LAST ? 'Save and continue' : 'Send application'}</button>${ad.step ? '<button type="button" class="usa-button usa-button--outline" id="prev">Back</button>' : ''}<a href="#/jobs/${enc(j.id)}">Cancel</a></div></form>
        </div></div>`;
      const f = $('#af');
      if ($('#prev')) $('#prev').addEventListener('click', () => { read(f); ad.step--; render(); window.scrollTo(0, 0); });
      $$('[data-go]', f).forEach(b => b.addEventListener('click', () => { ad.step = +b.dataset.go; render(); window.scrollTo(0, 0); }));
      f.addEventListener('submit', ev => {
        ev.preventDefault(); read(f);
        const errs = check();
        // Files are kept as soon as they are chosen, so redraw the step to show them before the errors.
        if (errs.length) { if (ad.step === 1) { render(); showErrors($('#errs'), $('#af'), errs); } else showErrors($('#errs'), f, errs); return; }
        if (ad.step < LAST) { ad.step++; render(); window.scrollTo(0, 0); return; }
        S.n += 1;
        const res = {}, rt = {};
        j.needs.forEach(k => {
          const r = ad.res[k];
          res[k] = r.where === 'none' ? {where: 'none'} : {v: +r.v, where: r.where, file: r.file || undefined, at: r.file === 'video' && r.at ? r.at : undefined};
          rt[k] = grade(j, k, res[k]);
        });
        const a = {id: `mine-${Date.now()}`, name: ad.name, maker: ad.maker, type: ad.type, kind: 'robot', about: ad.about, rate: rt, res,
          video: {file: ad.video, where: ad.vwhere, control: ad.vcontrol, speed: ad.vspeed}, docs: docs(), person: ad.person,
          charge: ad.charge ? `${ad.charge} hours` : 'Mains power', cost: ad.cost || 'Not given', pitch: ad.pitch, limit: ad.limit, mine: true, applied: today()};
        (S.extra[j.id] = S.extra[j.id] || []).push(a); save(); ad = null;
        const others = apps(j).filter(b => b.id !== a.id);
        view.innerHTML = `<div class="wrap">${pageHead('Application received', '', `<a href="#/">Search jobs</a> › <a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a>`)}
          <div class="card form-card margin-top-2">${alertBox('success', 'Your application has been sent', `${esc(a.name)}, for “${esc(j.title)}”. Reference ${esc(j.ref)}-${pad(S.n)}.`)}
          <h2 class="margin-top-3">What happens next</h2>
          <ol class="usa-process-list margin-top-2">
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Residents review the applications</h4><p>${j.needs.length ? (t => `Your results meet ${t.yes} of ${plural(j.needs.length, 'test', 'tests')}${t.partly ? ` and partly meet ${t.partly}` : ''}. `)(tally(j, a)) : ''}Residents compare them with ${others.length ? `${plural(others.length, 'other applicant', 'other applicants')}: ${others.map(b => esc(b.name)).join(', ')}` : 'any other applicants'}, and watch your video.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Trial shift</h4><p>If yours is one of the strongest, it works the real job for 5 days. Residents record how often a person had to take over.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Decision</h4><p>Residents select one applicant. If yours is not selected, you will be told why.</p></li>
          </ol>
          <div class="form-actions"><a class="usa-button" href="#/applications">Track this application</a><a class="usa-button usa-button--outline" href="#/">Search more jobs</a></div></div></div>`;
        document.title = 'Application received | Hire-a-Robot'; window.scrollTo(0, 0);
      });
    };
    render();
  };

  // ---------- review applicants (residents) ----------
  const trialCell = (j, a) => {
    if (!S.trials[a.id]) return stage(a) === 'trial' ? `<button type="button" class="usa-button usa-button--outline" data-run="${a.id}">Record trial results</button><span class="src">Simulated from the ratings above</span>` : '<span class="text-base">Not invited</span>';
    const t = trial(j, a);
    return `<div class="trial">Work done on <b>${t.days} of 5 days</b>. ${stepIn(t.hand, true)}` +
      (t.no.length || t.part.length ? `<ul>${t.no.map(k => `<li>Could not meet: ${esc(capL(k).toLowerCase())}</li>`).join('')}${t.part.map(k => `<li>Partly met: ${esc(capL(k).toLowerCase())}</li>`).join('')}</ul>` : '<div>No problems recorded.</div>') + '</div>';
  };
  const decisionCell = (j, a) => {
    const s = stage(a), d = S.declines[a.id], base = `#/jobs/${enc(j.id)}/review/${enc(a.id)}`;
    let out = stageTag(a);
    if (s === 'declined' && d) out += `<div class="margin-top-1 font-sans-2xs">${d.reasons.map(reasonText).map(esc).join('; ')}${d.note ? `<br>“${esc(d.note)}”` : ''}</div>`;
    out += '<div class="acts">';
    if (s === 'applied') out += `<button type="button" class="usa-button" data-invite="${a.id}">Invite to trial shift</button><a class="usa-button usa-button--outline" href="${base}/not-selected">Not selected</a>`;
    if (s === 'trial') out += `<a class="usa-button" href="${base}/select">Select for the job</a><a class="usa-button usa-button--outline" href="${base}/not-selected">Not selected</a>`;
    if (s === 'hired' || s === 'declined') out += `<button type="button" class="usa-button usa-button--unstyled" data-undo="${a.id}">Undo</button>`;
    return out + '</div>';
  };
  V.review = id => {
    const j = job(id); if (!j) return notFound();
    const as = apps(j), h = hiredApp(j);
    const sel = a => (h && h.id === a.id ? ' class="sel"' : '');
    const cells = fn => as.map(a => `<td${sel(a)}>${fn(a)}</td>`).join('');
    const grp = t => `<tr class="grp"><th colspan="${as.length + 1}" scope="colgroup">${t}</th></tr>`;
    const row = (label, fn) => `<tr><th class="rowh" scope="row">${label}</th>${cells(fn)}</tr>`;
    const limit = a => esc(a.limit) + srcLine(a) + (a.avatar ? '<span class="src">See <a href="https://da-dawit.github.io/avatar-volunteers/" target="_blank" rel="noopener">Avatar volunteers</a></span>' : '');
    const table = `<div class="table-wrap desk-only"><table class="usa-table compare"><thead><tr><th class="rowh" scope="col">${plural(as.length, 'applicant', 'applicants')}</th>${as.map(a => `<th scope="col"${sel(a)}>${esc(a.name)}<span class="kind">${KIND[a.kind]}${a.maker ? ` · ${esc(a.maker)}` : ''}</span></th>`).join('')}</tr></thead><tbody>` +
      grp('In plain words') + row('What it is', a => esc(a.about || 'Not given')) +
      grp('Conditions of the job: results against the test') + j.needs.map(k => row(`${esc(capL(k))}<span class="goal">To meet the test: ${esc(goal(k, testOf(j, k)))}</span>`, a => result(j, a, k))).join('') + row('Total', a => tallyText(j, a)) +
      grp('Video and documents') + row('Demonstration video', a => videoBlock(a.video)) + row('Documents', docList) +
      grp('What it needs to run') + row('Person with it', a => esc(a.person)) + row('Runs for', a => esc(a.charge)) + row('Running cost', a => esc(a.cost)) +
      grp('In the applicant’s words') + row('Best at', a => esc(a.pitch || 'Not given')) + row('Can’t do yet', limit) +
      grp('5-day trial shift') + row('Result', a => trialCell(j, a)) +
      grp('Decision') + row('Status', a => decisionCell(j, a)) + '</tbody></table></div>';
    const kv = (k, v) => `<div class="kv"><span>${k}</span><span>${v}</span></div>`;
    const cards = `<div class="mobile-only">${as.map(a => `<div class="app-card"${h && h.id === a.id ? ' style="border-color:#00712c"' : ''}>
        <div><h3>${esc(a.name)}</h3><div class="text-base font-sans-2xs">${KIND[a.kind]}${a.maker ? ` · ${esc(a.maker)}` : ''}</div></div>
        <div><b>In plain words</b><p class="margin-y-05">${esc(a.about || 'Not given')}</p></div>
        <div><b>Conditions of the job</b>${j.needs.map(k => `<div class="res-m"><span>${esc(capL(k))}<span class="goal">To meet the test: ${esc(goal(k, testOf(j, k)))}</span></span><div>${result(j, a, k)}</div></div>`).join('')}</div>
        <div><b>Demonstration video</b><div class="margin-top-05">${videoBlock(a.video)}</div><b class="display-block margin-top-1">Documents</b><div class="margin-top-05">${docList(a)}</div></div>
        <div><b>What it needs to run</b>${kv('Person with it', esc(a.person))}${kv('Runs for', esc(a.charge))}${kv('Running cost', esc(a.cost))}</div>
        <div><b>Best at</b><p class="margin-y-05">${esc(a.pitch || 'Not given')}</p><b>Can’t do yet</b><p class="margin-y-05">${limit(a)}</p></div>
        <div><b>5-day trial shift</b><div class="margin-top-05">${trialCell(j, a)}</div></div>
        <div>${decisionCell(j, a)}</div></div>`).join('')}</div>`;
    view.innerHTML = `<div class="wrap">${pageHead('Review applicants', `${esc(j.title)} (${esc(j.place)})`,
      `<a href="#/">Search jobs</a> › <a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a> › Review applicants`)}
      ${flashHTML()}
      <div class="card margin-top-2"><div class="grid-row grid-gap-lg">
        <div class="tablet:grid-col-6"><h2 class="margin-top-0 font-sans-md">Done well means</h2><p class="margin-top-1">${esc(j.success || 'Not given.')}</p></div>
        <div class="tablet:grid-col-6"><h2 class="margin-top-0 font-sans-md">How to decide</h2><p class="margin-top-1">Check each result against the test, and where it was tested: a showroom is not a real street. Invite the strongest applicants to a 5-day trial shift, then select one. Everyone you don’t select is told why.</p></div>
      </div></div>
      ${as.length ? table + cards : '<div class="card"><p>No applications yet.</p></div>'}
      <div class="card">${glossary()}</div></div>`;
    $$('[data-run]').forEach(b => b.addEventListener('click', () => { S.trials[b.dataset.run] = true; save(); V.review(id); }));
    $$('[data-invite]').forEach(b => b.addEventListener('click', () => {
      const a = as.find(x => x.id === b.dataset.invite); S.stages[a.id] = 'trial'; save();
      say('success', '', `${esc(a.name)} has been invited to a 5-day trial shift.`); V.review(id);
    }));
    $$('[data-undo]').forEach(b => b.addEventListener('click', () => {
      const a = as.find(x => x.id === b.dataset.undo);
      S.stages[a.id] = S.trials[a.id] ? 'trial' : 'applied'; delete S.declines[a.id]; save();
      say('info', '', `Decision on ${esc(a.name)} undone.`); V.review(id);
    }));
  };

  V.notSelected = (id, appId) => {
    const j = job(id), a = j && apps(j).find(x => x.id === appId); if (!a) return notFound();
    const prev = S.declines[a.id];
    view.innerHTML = `<div class="wrap">${pageHead(`Why was ${esc(a.name)} not selected?`, `For “${esc(j.title)}”. Your reasons are sent to ${esc(whoFor(a))}${a.kind === 'robot' ? ', and added to what robot makers see on For robot makers' : ''}.`,
      `<a href="#/jobs/${enc(j.id)}/review">Review applicants</a> › Not selected`)}
      <div class="card form-card margin-top-3"><div id="errs"></div><form id="nf" novalidate>
        ${checks('reason', 'Reasons', D.reasons.map(r => [r.id, r.text]), prev ? prev.reasons : [], 'Select all that apply.')}
        ${field('note', 'Message to the maker (optional)', area('note', prev ? prev.note : ''), 'For example: it stopped working every time it rained.')}
        <div class="form-actions"><button type="submit" class="usa-button">Send reasons</button><a href="#/jobs/${enc(j.id)}/review">Cancel</a></div>
      </form></div></div>`;
    $('#nf').addEventListener('submit', e => {
      e.preventDefault(); const f = e.target, rs = vals(f, 'reason');
      if (showErrors($('#errs'), f, rs.length ? [] : [['reason', 'Select at least one reason, so the maker knows what to fix']])) return;
      S.stages[a.id] = 'declined'; S.declines[a.id] = {reasons: rs, note: val(f, 'note'), at: today()}; save();
      say('success', '', `${esc(a.name)} was not selected. Your reasons were sent to ${esc(whoFor(a))}.${a.kind === 'robot' ? ' Robot makers can now read them on <a href="#/makers">For robot makers</a>.' : ''}`);
      location.hash = `#/jobs/${enc(j.id)}/review`;
    });
  };

  V.select = (id, appId) => {
    const j = job(id), a = j && apps(j).find(x => x.id === appId); if (!a) return notFound();
    const cur = hiredApp(j), t = S.trials[a.id] ? trial(j, a) : null;
    view.innerHTML = `<div class="wrap">${pageHead(`Select ${esc(a.name)} for this job?`, `For “${esc(j.title)}”.`, `<a href="#/jobs/${enc(j.id)}/review">Review applicants</a> › Select`)}
      <div class="card form-card margin-top-3">
        <table class="usa-table usa-table--borderless check-table"><tbody>
          ${checkRow('Applicant', `${esc(a.name)} (${KIND[a.kind]})`)}${checkRow('Conditions of the job', tallyText(j, a))}
          ${checkRow('Trial shift', t ? `Work done on ${t.days} of 5 days. ${stepIn(t.hand)}` : 'Not recorded')}
          ${checkRow('Person with it', esc(a.person))}${checkRow('Running cost', esc(a.cost))}
        </tbody></table>
        ${cur && cur.id !== a.id ? `<p>This replaces ${esc(cur.name)}, who goes back to the trial shift stage.</p>` : ''}
        ${a.kind === 'robot' ? '<p>If you select a robot, its maker must report back to residents after 4 weeks: hours worked, failures, and how often a person had to take over.</p>' : ''}
        <div class="form-actions"><button type="button" class="usa-button" id="yes">Select ${esc(a.name)}</button><a href="#/jobs/${enc(j.id)}/review">Cancel</a></div>
      </div></div>`;
    $('#yes').addEventListener('click', () => {
      if (cur && cur.id !== a.id) S.stages[cur.id] = 'trial';
      S.stages[a.id] = 'hired'; delete S.declines[a.id]; save();
      say('success', '', `${esc(a.name)} has been selected. The job is now marked as filled.`);
      location.hash = `#/jobs/${enc(j.id)}/review`;
    });
  };

  // ---------- my applications (robot maker) ----------
  const track = a => {
    const s = stage(a), tried = !!S.trials[a.id];
    const L = ['Received', 'Reviewed', 'Trial shift', s === 'hired' ? 'Selected' : s === 'declined' ? 'Not selected' : 'Decision'];
    const c = s === 'applied' ? ['done', 'now', '', ''] : s === 'trial' ? ['done', 'done', 'now', ''] : s === 'hired' ? ['done', 'done', 'done', 'good'] : ['done', 'done', tried ? 'done' : 'skip', 'bad'];
    return `<ol class="track" aria-label="Application progress">${L.map((l, i) => `<li class="${c[i]}">${l}${c[i] === 'done' ? '<span class="usa-sr-only"> (done)</span>' : c[i] === 'now' ? '<span class="usa-sr-only"> (current)</span>' : ''}</li>`).join('')}</ol>`;
  };
  V.applications = () => {
    const mine = allApps().filter(x => x.a.maker === D.me || x.a.mine).sort((x, y) => (y.a.applied || '').localeCompare(x.a.applied || ''));
    view.innerHTML = `<div class="wrap">${pageHead('My applications', `Signed in as <b>${esc(D.me)}</b>, an example robot-maker account.`)}
      ${flashHTML()}
      <div class="card margin-top-3">${mine.length ? mine.map(({j, a}) => {
        const s = stage(a), d = S.declines[a.id], t = S.trials[a.id] ? trial(j, a) : null;
        return `<div class="app-status"><h3><a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a></h3>
          <p class="meta">${esc(a.name)} · Applied ${nice(a.applied)} · Reference ${esc(j.ref)}</p>${track(a)}
          ${t ? `<p class="margin-top-1 margin-bottom-0">Trial shift: work done on ${t.days} of 5 days. ${stepIn(t.hand)}</p>` : ''}
          ${s === 'declined' && d ? `<div class="reasons"><b>Reasons from residents</b>${d.at ? `, ${nice(d.at)}` : ''}<ul>${d.reasons.map(r => `<li>${esc(reasonText(r))}</li>`).join('')}</ul>${d.note ? `<p>“${esc(d.note)}”</p>` : ''}</div>` : ''}
          ${s === 'hired' ? '<p class="margin-top-1 margin-bottom-0">Selected. Please report back to residents after 4 weeks: hours worked, failures, and how often a person had to take over.</p>' : ''}
        </div>`;
      }).join('') : '<p>You have not applied for any jobs yet.</p>'}</div>
      <p><a class="usa-button" href="#/">Search jobs</a></p></div>`;
  };

  // ---------- for robot makers ----------
  V.makers = () => {
    const js = jobs().slice().sort((a, b) => asked(b) - asked(a));
    const capN = {}; jobs().forEach(j => j.needs.forEach(k => { capN[k] = (capN[k] || 0) + 1; }));
    const caps = Object.keys(capN).sort((a, b) => capN[b] - capN[a]);
    // The toughest test residents have set for each condition so far.
    const hardest = k => jobs().filter(j => j.needs.includes(k)).map(j => testOf(j, k)).sort((x, y) => D.caps[k].more ? y.target - x.target : x.target - y.target)[0];
    const declined = allApps().filter(x => x.a.kind === 'robot' && stage(x.a) === 'declined' && S.declines[x.a.id])
      .sort((x, y) => (S.declines[y.a.id].at || '').localeCompare(S.declines[x.a.id].at || ''));
    const rn = {}; declined.forEach(x => S.declines[x.a.id].reasons.forEach(r => { rn[r] = (rn[r] || 0) + 1; }));
    const rs = Object.keys(rn).sort((a, b) => rn[b] - rn[a]);
    const short = t => t.length > 150 ? `${t.slice(0, 147).replace(/\s+\S*$/, '')}…` : t;
    view.innerHTML = `<div class="wrap">${pageHead('For robot makers', `What Shenzhen residents are asking for, and why robots were not selected. Built from ${R.total} public comments and interview quotes, and from every decision made on Hire-a-Robot.`)}
      <div class="layout"><div class="main">
        <section class="card"><h2>Jobs residents are asking for</h2><div class="table-wrap"><table class="usa-table usa-table--borderless">
          <thead><tr><th scope="col">Job</th><th scope="col">District</th><th scope="col" class="num">Residents asking</th><th scope="col" class="num">Applicants</th><th scope="col">Status</th></tr></thead>
          <tbody>${js.map(j => `<tr><td><a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a></td><td>${esc(j.area)}</td><td class="num">${asked(j)}</td><td class="num">${apps(j).length}</td><td>${statusTag(j)}</td></tr>`).join('')}</tbody></table></div>
          <p class="usa-hint margin-top-1">Residents asking: public comments that asked for the job, plus residents who asked for it on this site.</p></section>
        <section class="card"><h2>What residents mean, in numbers</h2>
          <p>Residents describe each condition in everyday words, and each answer becomes a fixed test. These are the toughest tests set so far. Test your robot against them, in a real place, before you apply.</p>
          <div class="table-wrap"><table class="usa-table usa-table--borderless"><thead><tr><th scope="col">Condition</th><th scope="col" class="num">Jobs</th><th scope="col">Toughest test so far</th></tr></thead>
          <tbody>${caps.map(k => `<tr><td>${esc(capL(k))}</td><td class="num">${capN[k]} of ${jobs().length}</td><td>${esc(hardest(k).test)}</td></tr>`).join('')}</tbody></table></div></section>
        <section class="card"><h2>Why robots were not selected</h2>
          ${rs.length ? `<div class="table-wrap"><table class="usa-table usa-table--borderless"><thead><tr><th scope="col">Reason given by residents</th><th scope="col" class="num">Times</th></tr></thead><tbody>${rs.map(r => `<tr><td>${esc(reasonText(r))}</td><td class="num">${rn[r]}</td></tr>`).join('')}</tbody></table></div>
            <h3>Latest messages from residents</h3>${declined.slice(0, 5).map(x => { const d = S.declines[x.a.id]; return `<div class="quote-s"><p><b>${esc(x.a.name)}</b>, for <a href="#/jobs/${enc(x.j.id)}">${esc(x.j.title)}</a>${d.at ? `, ${nice(d.at)}` : ''}</p><p>${d.note ? `“${esc(d.note)}”` : `<span class="text-base">${d.reasons.map(reasonText).map(esc).join('; ')}</span>`}</p></div>`; }).join('')}`
            : '<p>No robots have been turned down yet.</p>'}
        </section>
        <section class="card"><h2>What ${R.total} people said about public robots</h2><div class="table-wrap"><table class="usa-table usa-table--borderless">
          <thead><tr><th scope="col">What they said</th><th scope="col" class="num">Comments</th><th scope="col">Example</th></tr></thead>
          <tbody>${R.codes.map(c => { const v = R.quotes[c.eg]; return `<tr><td>${esc(c.label)}</td><td class="num">${c.n}</td><td>${v ? `“${esc(short(v.text))}”<span class="src">${esc(v.who)}${v.url ? `. <a href="${esc(v.url)}" target="_blank" rel="noopener">Original (Chinese)</a>` : ''}</span>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
          <p class="usa-hint margin-top-1">106 online comments and 50 interview quotes from 2016 to 2026, translated into English and coded by hand. One comment can say more than one thing. This is not a representative sample.</p></section>
      </div><aside class="side">
        <div class="card"><h2 class="font-sans-lg">Apply for a job</h2><p>Robots are measured against the same tests as simpler machines and people.</p><a class="usa-button" href="#/">Search jobs</a></div>
        <div class="card"><h2 class="font-sans-lg">Write for residents</h2>
          <p>Every application starts with a description in plain words. If you use a technical word, explain it in brackets straight after it, for example: LiDAR (a laser sensor that measures distance).</p>
          <p>Your specification sheet can stay technical. Residents can look up words like these:</p>
          <ul class="usa-list">${D.words.slice(0, 6).map(w => `<li><b>${esc(w.term)}</b>: ${esc(w.plain)}</li>`).join('')}</ul></div>
      </aside></div></div>`;
  };

  // ---------- post a job (residents) ----------
  let pd = null;
  const placeFacts = p => [['Indoors or outdoors', p.inout], ['Shelter from rain', p.shelter], ['Power', p.power], ['Ground', p.ground.join(', ')],
    ['Phone signal', p.signal], ['Narrowest gap', p.gap ? `${p.gap} m` : ''], ['More about the place', p.more]].filter(x => x[1]);
  V.post = () => {
    if (!pd) pd = {step: 0, title: '', cat: '', duties: '', district: '', place: '', times: [], often: '', inout: '', shelter: '', power: '', ground: [], signal: '', gap: '', more: '', photos: [], bad: [], needs: [], success: '', helps: '', lv: {}};
    const LAB = ['The job', 'The place', 'What makes it hard', 'How hard is it?', 'Check and post'], LAST = LAB.length - 1;
    // What a condition's test would be, from the answer so far.
    const answered = (k, v) => { const c = D.caps[k]; return c.kind === 'list' ? (v || []).length > 0 : c.kind === 'rate' ? !!(v && +v.n > 0 && v.what) : c.kind === 'num' ? +v > 0 : !!v; };
    const preview = (k, v) => answered(k, v) ? testOf({lv: {[k]: v}}, k).test : 'Answer the question above to see the test.';
    const readLv = (f, k) => {
      const c = D.caps[k];
      if (c.kind === 'list') return val(f, `lv-${k}`).split('\n').map(x => x.trim()).filter(Boolean);
      if (c.kind === 'rate') return {n: val(f, `lv-${k}`).replace(/,/g, ''), what: val(f, `lvw-${k}`)};
      return val(f, `lv-${k}`).replace(/,/g, '');
    };
    const hardQ = k => {
      const c = D.caps[k], cur = pd.lv[k];
      const q = c.kind === 'list' ? field(`lv-${k}`, esc(c.ask), area(`lv-${k}`, (cur || []).join('\n'), 4), esc(c.hint))
        : c.kind === 'num' ? field(`lv-${k}`, esc(c.ask), text(`lv-${k}`, cur || '', 'inputmode="numeric" style="max-width:8rem"'), esc(c.hint))
        : c.kind === 'rate' ? `<fieldset class="usa-fieldset"><legend class="usa-legend">${esc(c.ask)}</legend><div class="usa-hint">${esc(c.hint)}</div><div class="rate-in">${field(`lv-${k}`, 'How many', text(`lv-${k}`, cur ? cur.n : '', 'inputmode="numeric"'))}${field(`lvw-${k}`, 'Of what', text(`lvw-${k}`, cur ? cur.what : ''))}</div></fieldset>`
        : radios(`lv-${k}`, esc(c.ask), Object.entries(c.levels).map(([v, L]) => [v, L.plain]), cur);
      return `<div class="test-q" data-cap="${k}"><h3>${esc(c.label)}</h3>${q}<p class="test test-preview"><span>Robot makers will be asked to show</span><b data-preview="${k}">${esc(preview(k, cur))}</b></p></div>`;
    };
    const body = () => {
      if (pd.step === 0) return field('title', 'What job needs doing?', text('title', pd.title), 'Describe the work. For example: carry shopping up the stairs for older residents.') +
        radios('cat', 'Type of work', Object.entries(D.cats).map(([k, c]) => [k, c.label]), pd.cat) +
        field('duties', 'Duties (optional)', area('duties', pd.duties, 4), 'One duty per line.');
      if (pd.step === 1) return field('district', 'District', `<select class="usa-select" id="district" name="district"><option value="">Select a district</option>${D.districts.map(d => `<option${pd.district === d ? ' selected' : ''}>${esc(d)}</option>`).join('')}</select>`) +
        field('place', 'Place', text('place', pd.place), 'For example: Hubei old village, building 12.') +
        checks('times', 'When does it need doing?', ['Early morning', 'Daytime', 'Evening', 'Overnight'], pd.times, 'Select all that apply.') +
        radios('often', 'How often?', ['Every day', 'Weekdays', 'Weekends', 'Once'], pd.often) +
        '<h3 class="form-sub">What the place is like</h3><p class="usa-hint">Robot makers have usually never been there. Tell them what it is like, with numbers if you can.</p>' +
        radios('inout', 'Is the work indoors or outdoors?', ['Indoors', 'Outdoors', 'Both'], pd.inout) +
        radios('shelter', 'Is there shelter from rain? (optional)', ['Yes', 'Partly', 'No'], pd.shelter) +
        radios('power', 'Is there a power socket it could use? (optional)', ['Yes, nearby', 'No', 'Not sure'], pd.power) +
        checks('ground', 'What is the ground like? (optional)', ['Flat and smooth', 'Slippery when wet', 'Uneven or broken', 'Steps or kerbs', 'Slopes'], pd.ground, 'Select all that apply.') +
        radios('signal', 'Is there phone signal? (optional)', ['Good', 'Weak', 'None', 'Not sure'], pd.signal) +
        field('gap', 'Narrowest gap it must get through, in metres (optional)', text('gap', pd.gap, 'inputmode="decimal" style="max-width:8rem"'), 'A door is usually about 0.8 m wide.') +
        field('more', 'Anything else about the place? (optional)', area('more', pd.more, 3), 'Use numbers if you can. For example: 6 floors, 102 steps, no lift. About 300 people an hour at the busiest time.') +
        upl('photos', 'Photos or videos of the place (optional)', 'Take them at the time the job happens, and show the hardest part: the stairs, the gutter, the crowd. Try not to show people’s faces.', 'image/*,video/*',
          pd.photos.length ? `Added: ${pd.photos.map(p => `<b>${esc(p.name)}</b>`).join(', ')}. Files you choose now are added to these.` : '', true);
      if (pd.step === 2) return checks('needs', 'Which of these make the job hard?', Object.entries(D.caps).map(([k, c]) => [k, c.label, c.desc]), pd.needs, 'Every applicant will be measured on these. Select all that apply. On the next page you will say how hard.', true) +
        field('success', 'What does a job done well look like?', area('success', pd.success), 'For example: their shopping is home by noon and nothing is dropped.') +
        field('helps', 'Who would it help? (optional)', text('helps', pd.helps));
      if (pd.step === 3) return pd.needs.length ? '<p>Answer in your own words. Each answer becomes a fixed test with a number, and every applicant must give a result for it.</p>' + pd.needs.map(hardQ).join('')
        : '<p>You did not choose anything that makes the job hard, so there is nothing to add here. Applicants will be judged on the duties and the trial shift.</p>';
      const facts = placeFacts(pd);
      return `<table class="usa-table usa-table--borderless check-table"><tbody>` +
        checkRow('Job', esc(pd.title), 0) + checkRow('Type of work', esc(D.cats[pd.cat].label), 0) + checkRow('Duties', pd.duties ? esc(pd.duties).replace(/\n/g, '<br>') : 'Not given', 0) +
        checkRow('Place', `${esc(pd.place)}, ${esc(pd.district)}`, 1) + checkRow('When', `${esc(pd.times.join(', '))}. ${esc(pd.often)}.`, 1) +
        checkRow('What the place is like', facts.length ? facts.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>') : 'Not given', 1) +
        checkRow('Photos and videos', pd.photos.length ? pd.photos.map(p => esc(p.name)).join('<br>') : 'None', 1) +
        checkRow('Conditions and tests', pd.needs.length ? pd.needs.map(k => `<b>${esc(capL(k))}</b><br>${esc(testOf({lv: pd.lv}, k).test)}`).join('<br>') : 'None', 3) +
        checkRow('Done well means', esc(pd.success), 2) + checkRow('Who it helps', esc(pd.helps || 'Not given'), 2) +
        `</tbody></table><p class="margin-top-3">Your job will be open for applications for 21 days. Other residents can ask for it too.</p>`;
    };
    const read = f => {
      if (pd.step === 0) { pd.title = val(f, 'title'); pd.cat = val(f, 'cat'); pd.duties = val(f, 'duties'); }
      if (pd.step === 1) {
        pd.district = val(f, 'district'); pd.place = val(f, 'place'); pd.times = vals(f, 'times'); pd.often = val(f, 'often');
        pd.inout = val(f, 'inout'); pd.shelter = val(f, 'shelter'); pd.power = val(f, 'power'); pd.ground = vals(f, 'ground'); pd.signal = val(f, 'signal');
        pd.gap = val(f, 'gap'); pd.more = val(f, 'more'); pd.bad = [];
        [...$('#photos', f).files].forEach(x => { if (isImage(x) || isVideo(x)) pd.photos.push(keep(x)); else pd.bad.push(['photos', `${x.name} is not a photo or video`]); });
      }
      if (pd.step === 2) { pd.needs = vals(f, 'needs'); pd.success = val(f, 'success'); pd.helps = val(f, 'helps'); }
      if (pd.step === 3) pd.needs.forEach(k => { pd.lv[k] = readLv(f, k); });
    };
    const check = () => {
      const e = [];
      if (pd.step === 0) { if (!pd.title) e.push(['title', 'Enter the job that needs doing']); if (!pd.cat) e.push(['cat', 'Select the type of work']); }
      if (pd.step === 1) {
        if (!pd.district) e.push(['district', 'Select the district']); if (!pd.place) e.push(['place', 'Enter the place']);
        if (!pd.times.length) e.push(['times', 'Select when it needs doing']); if (!pd.often) e.push(['often', 'Select how often']);
        if (!pd.inout) e.push(['inout', 'Say whether the work is indoors or outdoors']);
        if (pd.gap && !/^\d+(\.\d+)?$/.test(pd.gap)) e.push(['gap', 'Enter the gap in metres as a number, for example 0.8']);
        e.push(...pd.bad);
      }
      if (pd.step === 2 && !pd.success) e.push(['success', 'Say what a job done well looks like']);
      if (pd.step === 3) pd.needs.forEach(k => {
        const c = D.caps[k], v = pd.lv[k];
        if (c.kind === 'rate') { if (!(+v.n > 0)) e.push([`lv-${k}`, 'Enter how many, as a number']); if (!v.what) e.push([`lvw-${k}`, 'Say what is being handled, for example plates']); }
        else if (!answered(k, v)) e.push([`lv-${k}`, c.kind === 'list' ? 'List at least one unexpected thing that happens there' : c.kind === 'num' ? 'Enter the number of steps' : `Answer “${c.ask}”`]);
      });
      return e;
    };
    const render = () => {
      view.innerHTML = `<div class="wrap">${pageHead('Post a job', 'Ask for a job that needs doing in a public place near you. Robots, simpler machines and people can apply, and residents choose.', '<a href="#/">Search jobs</a> › Post a job')}
        <div class="card form-card margin-top-3">${steps(LAB, pd.step)}<div id="errs"></div>
          <form id="pf" novalidate>${body()}<div class="form-actions"><button type="submit" class="usa-button">${pd.step < LAST ? 'Save and continue' : 'Post job'}</button>${pd.step ? '<button type="button" class="usa-button usa-button--outline" id="prev">Back</button>' : ''}<a href="#/">Cancel</a></div></form>
        </div></div>`;
      const f = $('#pf');
      if ($('#prev')) $('#prev').addEventListener('click', () => { read(f); pd.step--; render(); window.scrollTo(0, 0); });
      $$('[data-go]', f).forEach(b => b.addEventListener('click', () => { pd.step = +b.dataset.go; render(); window.scrollTo(0, 0); }));
      const live = e => { const box = e.target.closest('[data-cap]'); if (box) { const k = box.dataset.cap; $(`[data-preview="${k}"]`, f).textContent = preview(k, readLv(f, k)); } };
      f.addEventListener('input', live); f.addEventListener('change', live);
      f.addEventListener('submit', ev => {
        ev.preventDefault(); read(f);
        const errs = check();
        if (errs.length) { if (pd.step === 1) { render(); showErrors($('#errs'), $('#pf'), errs); } else showErrors($('#errs'), f, errs); return; }
        if (pd.step < LAST) { pd.step++; render(); window.scrollTo(0, 0); return; }
        S.n += 1;
        const t = today(), lv = {};
        pd.needs.forEach(k => { const v = pd.lv[k]; lv[k] = D.caps[k].kind === 'rate' ? {n: +v.n, what: v.what} : D.caps[k].kind === 'num' ? +v : v; });
        const j = {id: `p${Date.now()}`, ref: `HR-${String(107 + S.n).padStart(4, '0')}`, opens: t, closes: addDays(t, 21), cat: pd.cat,
          title: cap1(pd.title), area: pd.district, place: `${pd.place}, ${pd.district}`,
          when: `${pd.times.join(', ')}, ${pd.often.toLowerCase()}`, duties: pd.duties.split('\n').map(s => s.trim()).filter(Boolean),
          needs: pd.needs, lv, site: placeFacts(pd), success: pd.success, helps: pd.helps, apps: [], mine: true};
        if (pd.photos.length) S.photos[j.id] = pd.photos.map(p => Object.assign({at: t}, p));
        S.posted.unshift(j); save(); pd = null;
        view.innerHTML = `<div class="wrap">${pageHead('Job posted', '', '<a href="#/">Search jobs</a> › Post a job')}
          <div class="card form-card margin-top-2">${alertBox('success', 'Your job is now open for applications', `${esc(j.title)}. Reference ${esc(j.ref)}. Applications close on ${nice(j.closes)}.`)}
          <h2 class="margin-top-3">What happens next</h2>
          <ol class="usa-process-list margin-top-2">
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Other residents ask for it too</h4><p>Jobs that more residents ask for are shown first to robot makers.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Robot makers, suppliers and local services apply</h4><p>${j.needs.length ? `Each one must give a result for ${plural(j.needs.length, 'test', 'tests')}: ${j.needs.map(k => esc(capL(k).toLowerCase())).join(', ')}. They also send a video and a specification sheet.` : 'Each one sends a video and a specification sheet.'}</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">You invite the strongest to a 5-day trial shift</h4><p>You see how often a person had to step in.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">You select one, and tell the others why</h4><p>Robot makers see every reason.</p></li>
          </ol>
          <div class="form-actions"><a class="usa-button" href="#/jobs/${enc(j.id)}">View your job</a><a class="usa-button usa-button--outline" href="#/">Search jobs</a></div></div></div>`;
        document.title = 'Job posted | Hire-a-Robot'; window.scrollTo(0, 0);
      });
    };
    render();
  };

  // ---------- about ----------
  V.about = () => {
    view.innerHTML = `<div class="wrap">${pageHead('About Hire-a-Robot', 'A student prototype from the Taejae University civic course with Shenzhen University, December 2026.')}
      <div class="layout"><div class="main">
        <section class="card"><h2>Why it exists</h2>
          <p>Shenzhen’s public robots are usually placed by a district or a company, often for a launch, a quota or a photo. The people who use the place are rarely asked what job needs doing.</p>
          ${quote('i34')}
          <p class="margin-top-2">So robots direct traffic at junctions that already have traffic lights, while the jobs residents ask for go unfilled. Of the ${R.total} public comments and interview quotes we coded, ${R.p1} said the robot was doing a job nobody needed, or a job that a simpler machine or a person did better.</p>
          <p>Hire-a-Robot turns this around. Residents say what job needs doing, and a robot has to win the job against the alternatives.</p>
        </section>
        <section class="card"><h2>How it works</h2><ol class="usa-process-list">
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Residents post a job</h4><p>Where and when, what the place is like (with numbers and photos), what makes it hard, and what a job done well looks like.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Their words become fixed tests</h4><p>“Heavy rain, like a summer storm” becomes “keeps working through 60 minutes of heavy rain”. Residents never have to know the technical terms, and robot makers know exactly what to show.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Other residents ask for it too</h4><p>Jobs that more residents ask for are shown first to robot makers.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Robots, simpler machines and people apply</h4><p>Each gives a number for every test and says where it was tested. Robot makers also send a video and a specification sheet, and describe the robot in plain words.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">The strongest work a 5-day trial shift</h4><p>Residents record how often a person had to take over.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Residents select one, and say why</h4><p>Every robot that is not selected gets reasons. Robot makers can read all of them.</p></li>
        </ol></section>
        <section class="card"><h2>What is real</h2><ul class="usa-list">
          <li><b>Real:</b> every quote, with a link to where it was published, and the counts from the ${R.total} comments and interview quotes we coded. The place photos are real photos of similar places in Shenzhen, from Wikimedia Commons.</li>
          <li><b>Examples:</b> the jobs, place details, applicants, test results, videos, documents, dates, trial results, decisions and the Sample Robotics account. The documents are marked as examples. The trial results are worked out from the test results.</li>
          <li><b>Your data:</b> anything you post, upload, send or decide is saved only in this browser. Nothing is sent anywhere. “Reset demo” at the bottom of the page clears it.</li>
        </ul></section>
        <section class="card"><h2>How it was made</h2>
          <p>The pages use the <a href="https://designsystem.digital.gov/">U.S. Web Design System</a> (public domain), and their layout follows the USAJOBS job search and job announcement pages. Font: Source Sans Pro (SIL Open Font License). Icons: Material Icons (Apache 2.0). All of it is served from this site.</p>
          <p>Three ideas are borrowed from practice. The fixed tests follow the idea of the standard test methods for response robots from the U.S. National Institute of Standards and Technology (NIST), which turn what firefighters and police need into tests any robot can be measured against. The details and photos of the place stand in for the site visit in a public tender. The plain-words description is like the plain English summary that research funders ask for.</p>
          <p>Comments were translated into English and usernames removed. Key phrases were found with KeyBERT and Sentence-BERT, and every comment was then coded by hand. <a href="https://github.com/da-dawit/hire-a-robot">Code on GitHub</a>.</p>
        </section>
      </div><aside class="side"><div class="card"><h2 class="font-sans-lg">Avatar volunteers</h2><p>Our second prototype. Robots in public places fail when something unexpected happens. Volunteers at home take over when a robot gets stuck.</p><a class="usa-button usa-button--outline" href="https://da-dawit.github.io/avatar-volunteers/">Open Avatar volunteers</a></div></aside></div></div>`;
  };

  // ---------- router ----------
  const route = () => {
    const h = location.hash.replace(/^#\/?/, '').split('/').map(s => { try { return decodeURIComponent(s); } catch (e) { return s; } });
    let nav = 'jobs';
    if (!h[0] || (h[0] === 'jobs' && !h[1])) V.search();
    else if (h[0] === 'jobs') {
      if (h[2] === 'apply') V.apply(h[1]);
      else if (h[2] === 'review' && h[4] === 'not-selected') V.notSelected(h[1], h[3]);
      else if (h[2] === 'review' && h[4] === 'select') V.select(h[1], h[3]);
      else if (h[2] === 'review' || h[2] === 'compare') V.review(h[1]);
      else V.job(h[1]);
    } else if (h[0] === 'apply') { location.replace(h[1] ? `#/jobs/${enc(h[1])}/apply` : '#/'); return; }
    else if (h[0] === 'board') { location.replace('#/applications'); return; }
    else if (['post', 'applications', 'makers', 'about'].includes(h[0])) { nav = h[0]; V[h[0]](); }
    else notFound();
    $$('.top-nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
    $('#top-nav').classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false');
    const t = $('h1', view);
    document.title = `${t ? t.textContent : 'Search jobs'} | Hire-a-Robot`;
    window.scrollTo(0, 0);
    view.focus({preventScroll: true});
  };
  window.addEventListener('hashchange', route);

  document.addEventListener('click', e => {
    const b = e.target.closest('.usa-accordion__button');
    if (b) {
      const t = document.getElementById(b.getAttribute('aria-controls')), open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open)); if (t) t.hidden = open;
    }
  });
  $('.proto-toggle').addEventListener('click', e => {
    const b = e.currentTarget, open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open)); $('#proto-more').hidden = open;
  });
  $('.menu-btn').addEventListener('click', e => {
    const m = $('#top-nav'); m.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(m.classList.contains('open')));
  });
  $$('[data-reset]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (!window.confirm('Reset the demo? This clears everything you did on this device.')) return;
    try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
    idb.clear().catch(() => {}); Object.keys(URLS).forEach(k => { URL.revokeObjectURL(URLS[k]); delete URLS[k]; });
    S = fresh(); ad = null; pd = null;
    say('info', '', 'The demo has been reset.');
    if (location.hash === '#/' || location.hash === '') route(); else location.hash = '#/';
  }));
  route();
})();
