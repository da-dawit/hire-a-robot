/* Hire-a-Robot prototype. Plain JavaScript with hash routes and no dependencies.
   Components come from the U.S. Web Design System (assets/uswds); the page layout follows
   the USAJOBS search, job announcement and application pages.
   Everything people do is saved in this browser only (localStorage). */
(() => {
  'use strict';
  const D = window.HAR, R = window.RESEARCH;
  const KEY = 'hire-a-robot:v3';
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
  const fresh = () => Object.assign(JSON.parse(JSON.stringify(D.seed)), {backs: {}, posted: [], extra: {}, n: 0});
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
    const SECTIONS = [['summary', 'Summary'], ['open', 'This job is open to'], ['duties', 'Duties'], ['req', 'Requirements'], ['eval', 'How you will be evaluated'], ['apply', 'How to apply'], ['apps', `Applicants (${as.length})`]];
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
        </section>
        <section class="card" id="s-open"><h2>This job is open to</h2>
          <ul class="open-to"><li><b>Robots</b>Any robot, from any maker.</li><li><b>Simpler machines</b>Machines that are not robots, such as traffic lights, kiosks or dishwashers.</li><li><b>People</b>Workers, volunteers and local services.</li></ul>
          <h3>Clarification from residents</h3><p>We will select whichever applicant does the job best. Being a robot is not an advantage.</p>
        </section>
        <section class="card" id="s-duties"><h2>Duties</h2>${(j.duties || []).length ? `<ul class="usa-list">${j.duties.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : `<p>${esc(j.title)}.</p>`}</section>
        <section class="card" id="s-req"><h2>Requirements</h2><h3 class="margin-top-0">Conditions of the job</h3>
          ${j.needs.length ? `<ul class="req">${j.needs.map(k => `<li><b>${esc(capL(k))}</b><span>${esc(D.caps[k].desc)}</span></li>`).join('')}</ul>` : '<p>None beyond the duties above.</p>'}
          ${j.helps ? `<h3>Who it helps</h3><p>${esc(j.helps)}</p>` : ''}
        </section>
        <section class="card" id="s-eval"><h2>How you will be evaluated</h2>
          <p>Residents rate every applicant on each condition of the job: meets, partly meets or does not meet.</p>
          <p>The strongest applicants are invited to a 5-day trial shift on the real job. Residents record on how many days the work got done, and how often a person had to take over.</p>
          <p>Residents then select one applicant. Every applicant who is not selected is told why, and robot makers can read all of these reasons on <a href="#/makers">For robot makers</a>.</p>
        </section>
        <section class="card" id="s-apply"><h2>How to apply</h2>
          <ol class="usa-process-list">
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Answer the questions</h4><p>Tell residents about your robot, machine or service, and rate it against each condition of the job.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Say what it can’t do yet</h4><p>Residents see your answers. Limits you leave out will show up during the trial shift.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Send it by the closing date</h4><p>${open ? `Applications close on ${nice(j.closes)}.` : `This job closed on ${nice(j.closes)} and has been filled.`}</p></li>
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
    if (!ad || ad.job !== id) ad = {job: id, step: 0, name: '', maker: D.me, type: '', rate: {}, person: '', charge: '', cost: '', pitch: '', limit: '', ok: false};
    const LAB = ['About your robot', 'Conditions of the job', 'What it needs to run', 'Check and send'];
    const body = () => {
      if (ad.step === 0) return field('name', 'Name of your robot', text('name', ad.name), 'The name residents will see.') +
        field('maker', 'Made by', text('maker', ad.maker), 'Your company, lab or team.') +
        radios('type', 'Type', ['Humanoid robot', 'Wheeled robot', 'Fixed robot or machine', 'Other'], ad.type);
      if (ad.step === 1) return `<p>Rate your robot against each condition of the job. Residents see your answers next to every other applicant’s.</p>` +
        (j.needs.length ? j.needs.map(k => `<div class="need-q">${radios(`r-${k}`, esc(capL(k)), [['yes', 'Meets'], ['partly', 'Partly meets'], ['no', 'Does not meet']], ad.rate[k], esc(D.caps[k].desc))}</div>`).join('') : '<p>This job has no special conditions.</p>');
      if (ad.step === 2) return radios('person', 'Does a person need to be with it while it works?', ['No one', 'Staff on site', 'A remote operator', ['An avatar volunteer, from home', 'An avatar volunteer, working from home']], ad.person,
          'Many robots in public places today are controlled by someone standing nearby.') +
        `<p class="usa-hint margin-top-1">An avatar volunteer takes over through the robot’s camera when it gets stuck. <a href="https://da-dawit.github.io/avatar-volunteers/" target="_blank" rel="noopener">About Avatar volunteers</a></p>` +
        field('charge', 'How many hours does it run between charges?', text('charge', ad.charge, 'inputmode="decimal" style="max-width:8rem"'), 'Leave blank if it runs on mains power.') +
        radios('cost', 'Running cost', ['Low', 'Medium', 'High'], ad.cost, 'Including staff, charging and repairs.') +
        field('pitch', 'What is it best at? (optional)', text('pitch', ad.pitch), 'One sentence.') +
        field('limit', 'What can it not do yet?', area('limit', ad.limit), 'Residents see this. Limits you leave out will show up during the trial shift.');
      return `<table class="usa-table usa-table--borderless check-table"><tbody>` +
        checkRow('Name', esc(ad.name), 0) + checkRow('Made by', esc(ad.maker), 0) + checkRow('Type', esc(ad.type), 0) +
        j.needs.map(k => checkRow(esc(capL(k)), rate(ad.rate[k]), 1)).join('') +
        checkRow('Person with it', esc(ad.person), 2) + checkRow('Runs between charges', ad.charge ? `${esc(ad.charge)} hours` : 'Mains power', 2) +
        checkRow('Running cost', esc(ad.cost || 'Not given'), 2) + checkRow('Best at', esc(ad.pitch || 'Not given'), 2) + checkRow('Can’t do yet', esc(ad.limit), 2) +
        `</tbody></table><div class="usa-form-group margin-top-3"><div class="usa-checkbox"><input class="usa-checkbox__input" id="ok" type="checkbox" name="ok"${ad.ok ? ' checked' : ''}><label class="usa-checkbox__label" for="ok">I confirm these answers are accurate. I understand that residents will check them during a trial shift.</label></div></div>`;
    };
    const read = f => {
      if (ad.step === 0) { ad.name = val(f, 'name'); ad.maker = val(f, 'maker'); ad.type = val(f, 'type'); }
      if (ad.step === 1) j.needs.forEach(k => { const r = val(f, `r-${k}`); if (r) ad.rate[k] = r; });
      if (ad.step === 2) { ad.person = val(f, 'person'); ad.charge = val(f, 'charge'); ad.cost = val(f, 'cost'); ad.pitch = val(f, 'pitch'); ad.limit = val(f, 'limit'); }
      if (ad.step === 3) ad.ok = $('#ok', f).checked;
    };
    const check = () => {
      const e = [];
      if (ad.step === 0) { if (!ad.name) e.push(['name', 'Enter the name of your robot']); if (!ad.maker) e.push(['maker', 'Enter who made it']); if (!ad.type) e.push(['type', 'Select the type of robot']); }
      if (ad.step === 1) j.needs.forEach(k => { if (!ad.rate[k]) e.push([`r-${k}`, `Answer “${capL(k)}”`]); });
      if (ad.step === 2) {
        if (!ad.person) e.push(['person', 'Say whether a person needs to be with it']);
        if (ad.charge && !/^\d+(\.\d+)?$/.test(ad.charge)) e.push(['charge', 'Enter the hours as a number, for example 4']);
        if (!ad.limit) e.push(['limit', 'Say what it cannot do yet']);
      }
      if (ad.step === 3 && !ad.ok) e.push(['ok', 'Confirm that your answers are accurate']);
      return e;
    };
    const render = () => {
      view.innerHTML = `<div class="wrap">${pageHead('Apply for this job', `${esc(j.title)} (${esc(j.place)}). Applications close on ${nice(j.closes)}.`,
        `<a href="#/">Search jobs</a> › <a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a> › Apply`)}
        <div class="card form-card margin-top-3">${steps(LAB, ad.step)}<div id="errs"></div>
          <form id="af" novalidate>${body()}<div class="form-actions"><button type="submit" class="usa-button">${ad.step < 3 ? 'Save and continue' : 'Send application'}</button>${ad.step ? '<button type="button" class="usa-button usa-button--outline" id="prev">Back</button>' : ''}<a href="#/jobs/${enc(j.id)}">Cancel</a></div></form>
        </div></div>`;
      const f = $('#af');
      if ($('#prev')) $('#prev').addEventListener('click', () => { read(f); ad.step--; render(); window.scrollTo(0, 0); });
      $$('[data-go]', f).forEach(b => b.addEventListener('click', () => { ad.step = +b.dataset.go; render(); window.scrollTo(0, 0); }));
      f.addEventListener('submit', ev => {
        ev.preventDefault(); read(f);
        if (showErrors($('#errs'), f, check())) return;
        if (ad.step < 3) { ad.step++; render(); window.scrollTo(0, 0); return; }
        S.n += 1;
        const a = {id: `mine-${Date.now()}`, name: ad.name, maker: ad.maker, type: ad.type, kind: 'robot', rate: Object.assign({}, ad.rate), person: ad.person,
          charge: ad.charge ? `${ad.charge} hours` : 'Mains power', cost: ad.cost || 'Not given', pitch: ad.pitch, limit: ad.limit, mine: true, applied: today()};
        (S.extra[j.id] = S.extra[j.id] || []).push(a); save(); ad = null;
        const others = apps(j).filter(b => b.id !== a.id);
        view.innerHTML = `<div class="wrap">${pageHead('Application received', '', `<a href="#/">Search jobs</a> › <a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a>`)}
          <div class="card form-card margin-top-2">${alertBox('success', 'Your application has been sent', `${esc(a.name)}, for “${esc(j.title)}”. Reference ${esc(j.ref)}-${pad(S.n)}.`)}
          <h2 class="margin-top-3">What happens next</h2>
          <ol class="usa-process-list margin-top-2">
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Residents review the applications</h4><p>They compare your answers with ${others.length ? `${plural(others.length, 'other applicant', 'other applicants')}: ${others.map(b => esc(b.name)).join(', ')}` : 'any other applicants'}.</p></li>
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
      grp('Conditions of the job') + j.needs.map(k => row(esc(capL(k)), a => rate((a.rate || {})[k]))).join('') + row('Total', a => tallyText(j, a)) +
      grp('What it needs to run') + row('Person with it', a => esc(a.person)) + row('Runs for', a => esc(a.charge)) + row('Running cost', a => esc(a.cost)) +
      grp('In the applicant’s words') + row('Best at', a => esc(a.pitch || 'Not given')) + row('Can’t do yet', limit) +
      grp('5-day trial shift') + row('Result', a => trialCell(j, a)) +
      grp('Decision') + row('Status', a => decisionCell(j, a)) + '</tbody></table></div>';
    const kv = (k, v) => `<div class="kv"><span>${k}</span><span>${v}</span></div>`;
    const cards = `<div class="mobile-only">${as.map(a => `<div class="app-card"${h && h.id === a.id ? ' style="border-color:#00712c"' : ''}>
        <div><h3>${esc(a.name)}</h3><div class="text-base font-sans-2xs">${KIND[a.kind]}${a.maker ? ` · ${esc(a.maker)}` : ''}</div></div>
        <div><b>Conditions of the job</b>${j.needs.map(k => kv(esc(capL(k)), rate((a.rate || {})[k]))).join('')}</div>
        <div><b>What it needs to run</b>${kv('Person with it', esc(a.person))}${kv('Runs for', esc(a.charge))}${kv('Running cost', esc(a.cost))}</div>
        <div><b>Best at</b><p class="margin-y-05">${esc(a.pitch || 'Not given')}</p><b>Can’t do yet</b><p class="margin-y-05">${limit(a)}</p></div>
        <div><b>5-day trial shift</b><div class="margin-top-05">${trialCell(j, a)}</div></div>
        <div>${decisionCell(j, a)}</div></div>`).join('')}</div>`;
    view.innerHTML = `<div class="wrap">${pageHead('Review applicants', `${esc(j.title)} (${esc(j.place)})`,
      `<a href="#/">Search jobs</a> › <a href="#/jobs/${enc(j.id)}">${esc(j.title)}</a> › Review applicants`)}
      ${flashHTML()}
      <div class="card margin-top-2"><div class="grid-row grid-gap-lg">
        <div class="tablet:grid-col-6"><h2 class="margin-top-0 font-sans-md">Done well means</h2><p class="margin-top-1">${esc(j.success || 'Not given.')}</p></div>
        <div class="tablet:grid-col-6"><h2 class="margin-top-0 font-sans-md">How to decide</h2><p class="margin-top-1">Invite the strongest applicants to a 5-day trial shift, then select one. Everyone you don’t select is told why.</p></div>
      </div></div>
      ${as.length ? table + cards : '<div class="card"><p>No applications yet.</p></div>'}</div>`;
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
        <div class="card"><h2 class="font-sans-lg">Conditions that come up most</h2><table class="usa-table usa-table--borderless"><thead><tr><th scope="col">Condition</th><th scope="col" class="num">Jobs</th></tr></thead>
          <tbody>${caps.map(k => `<tr><td>${esc(capL(k))}</td><td class="num">${capN[k]} of ${jobs().length}</td></tr>`).join('')}</tbody></table></div>
        <div class="card"><h2 class="font-sans-lg">Apply for a job</h2><p>Robots are rated against the same conditions as simpler machines and people.</p><a class="usa-button" href="#/">Search jobs</a></div>
      </aside></div></div>`;
  };

  // ---------- post a job (residents) ----------
  let pd = null;
  V.post = () => {
    if (!pd) pd = {step: 0, title: '', cat: '', duties: '', district: '', place: '', times: [], often: '', needs: [], success: '', helps: ''};
    const LAB = ['The job', 'Where and when', 'What it takes', 'Check and post'];
    const body = () => {
      if (pd.step === 0) return field('title', 'What job needs doing?', text('title', pd.title), 'Describe the work. For example: carry shopping up the stairs for older residents.') +
        radios('cat', 'Type of work', Object.entries(D.cats).map(([k, c]) => [k, c.label]), pd.cat) +
        field('duties', 'Duties (optional)', area('duties', pd.duties, 4), 'One duty per line.');
      if (pd.step === 1) return field('district', 'District', `<select class="usa-select" id="district" name="district"><option value="">Select a district</option>${D.districts.map(d => `<option${pd.district === d ? ' selected' : ''}>${esc(d)}</option>`).join('')}</select>`) +
        field('place', 'Place', text('place', pd.place), 'For example: Hubei old village, building 12.') +
        checks('times', 'When does it need doing?', ['Early morning', 'Daytime', 'Evening', 'Overnight'], pd.times, 'Select all that apply.') +
        radios('often', 'How often?', ['Every day', 'Weekdays', 'Weekends', 'Once'], pd.often);
      if (pd.step === 2) return checks('needs', 'Which of these does the job need?', Object.entries(D.caps).map(([k, c]) => [k, c.label, c.desc]), pd.needs, 'Every applicant will be rated on these. Select all that apply.', true) +
        field('success', 'What does a job done well look like?', area('success', pd.success), 'For example: their shopping is home by noon and nothing is dropped.') +
        field('helps', 'Who would it help? (optional)', text('helps', pd.helps));
      return `<table class="usa-table usa-table--borderless check-table"><tbody>` +
        checkRow('Job', esc(pd.title), 0) + checkRow('Type of work', esc(D.cats[pd.cat].label), 0) + checkRow('Duties', pd.duties ? esc(pd.duties).replace(/\n/g, '<br>') : 'Not given', 0) +
        checkRow('Place', `${esc(pd.place)}, ${esc(pd.district)}`, 1) + checkRow('When', `${esc(pd.times.join(', '))}. ${esc(pd.often)}.`, 1) +
        checkRow('Conditions', pd.needs.length ? pd.needs.map(k => esc(capL(k))).join('<br>') : 'None', 2) + checkRow('Done well means', esc(pd.success), 2) + checkRow('Who it helps', esc(pd.helps || 'Not given'), 2) +
        `</tbody></table><p class="margin-top-3">Your job will be open for applications for 21 days. Other residents can ask for it too.</p>`;
    };
    const read = f => {
      if (pd.step === 0) { pd.title = val(f, 'title'); pd.cat = val(f, 'cat'); pd.duties = val(f, 'duties'); }
      if (pd.step === 1) { pd.district = val(f, 'district'); pd.place = val(f, 'place'); pd.times = vals(f, 'times'); pd.often = val(f, 'often'); }
      if (pd.step === 2) { pd.needs = vals(f, 'needs'); pd.success = val(f, 'success'); pd.helps = val(f, 'helps'); }
    };
    const check = () => {
      const e = [];
      if (pd.step === 0) { if (!pd.title) e.push(['title', 'Enter the job that needs doing']); if (!pd.cat) e.push(['cat', 'Select the type of work']); }
      if (pd.step === 1) { if (!pd.district) e.push(['district', 'Select the district']); if (!pd.place) e.push(['place', 'Enter the place']); if (!pd.times.length) e.push(['times', 'Select when it needs doing']); if (!pd.often) e.push(['often', 'Select how often']); }
      if (pd.step === 2 && !pd.success) e.push(['success', 'Say what a job done well looks like']);
      return e;
    };
    const render = () => {
      view.innerHTML = `<div class="wrap">${pageHead('Post a job', 'Ask for a job that needs doing in a public place near you. Robots, simpler machines and people can apply, and residents choose.', '<a href="#/">Search jobs</a> › Post a job')}
        <div class="card form-card margin-top-3">${steps(LAB, pd.step)}<div id="errs"></div>
          <form id="pf" novalidate>${body()}<div class="form-actions"><button type="submit" class="usa-button">${pd.step < 3 ? 'Save and continue' : 'Post job'}</button>${pd.step ? '<button type="button" class="usa-button usa-button--outline" id="prev">Back</button>' : ''}<a href="#/">Cancel</a></div></form>
        </div></div>`;
      const f = $('#pf');
      if ($('#prev')) $('#prev').addEventListener('click', () => { read(f); pd.step--; render(); window.scrollTo(0, 0); });
      $$('[data-go]', f).forEach(b => b.addEventListener('click', () => { pd.step = +b.dataset.go; render(); window.scrollTo(0, 0); }));
      f.addEventListener('submit', ev => {
        ev.preventDefault(); read(f);
        if (showErrors($('#errs'), f, check())) return;
        if (pd.step < 3) { pd.step++; render(); window.scrollTo(0, 0); return; }
        S.n += 1;
        const t = today();
        const j = {id: `p${Date.now()}`, ref: `HR-${String(107 + S.n).padStart(4, '0')}`, opens: t, closes: addDays(t, 21), cat: pd.cat,
          title: pd.title.charAt(0).toUpperCase() + pd.title.slice(1), area: pd.district, place: `${pd.place}, ${pd.district}`,
          when: `${pd.times.join(', ')}, ${pd.often.toLowerCase()}`, duties: pd.duties.split('\n').map(s => s.trim()).filter(Boolean),
          needs: pd.needs, success: pd.success, helps: pd.helps, apps: [], mine: true};
        S.posted.unshift(j); save(); pd = null;
        view.innerHTML = `<div class="wrap">${pageHead('Job posted', '', '<a href="#/">Search jobs</a> › Post a job')}
          <div class="card form-card margin-top-2">${alertBox('success', 'Your job is now open for applications', `${esc(j.title)}. Reference ${esc(j.ref)}. Applications close on ${nice(j.closes)}.`)}
          <h2 class="margin-top-3">What happens next</h2>
          <ol class="usa-process-list margin-top-2">
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Other residents ask for it too</h4><p>Jobs that more residents ask for are shown first to robot makers.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Robot makers, suppliers and local services apply</h4><p>Each is rated on ${j.needs.length ? j.needs.map(k => esc(capL(k).toLowerCase())).join(', ') : 'the job itself'}.</p></li>
            <li class="usa-process-list__item"><h4 class="usa-process-list__heading">You invite the strongest to a 5-day trial shift</h4><p>You see how often a person had to take over.</p></li>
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
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Residents post a job</h4><p>Where, when, what makes it hard, and what a job done well looks like.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Other residents ask for it too</h4><p>Jobs that more residents ask for are shown first to robot makers.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Robots, simpler machines and people apply</h4><p>Each is rated against the same conditions of the job.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">The strongest work a 5-day trial shift</h4><p>Residents record how often a person had to take over.</p></li>
          <li class="usa-process-list__item"><h4 class="usa-process-list__heading">Residents select one, and say why</h4><p>Every robot that is not selected gets reasons. Robot makers can read all of them.</p></li>
        </ol></section>
        <section class="card"><h2>What is real</h2><ul class="usa-list">
          <li><b>Real:</b> every quote, with a link to where it was published, and the counts from the ${R.total} comments and interview quotes we coded.</li>
          <li><b>Examples:</b> the jobs, dates, applicants, ratings, trial results, decisions and the Sample Robotics account. The trial results are worked out from the ratings.</li>
          <li><b>Your data:</b> anything you post, send or decide is saved only in this browser. “Reset demo” at the bottom of the page clears it.</li>
        </ul></section>
        <section class="card"><h2>How it was made</h2>
          <p>The pages use the <a href="https://designsystem.digital.gov/">U.S. Web Design System</a> (public domain), and their layout follows the USAJOBS job search and job announcement pages. Font: Source Sans Pro (SIL Open Font License). Icons: Material Icons (Apache 2.0). All of it is served from this site.</p>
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
    S = fresh(); ad = null; pd = null;
    say('info', '', 'The demo has been reset.');
    if (location.hash === '#/' || location.hash === '') route(); else location.hash = '#/';
  }));
  route();
})();
