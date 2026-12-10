/* Hire-a-Robot prototype. Pages are static HTML; this file fills in the parts that depend on
   what people do. Everything is stored in this browser only (localStorage). */
(function () {
  'use strict';
  var D = window.HAR, R = window.RESEARCH;
  var KEY = 'hire-a-robot:v1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var MONTHS = 'January February March April May June July August September October November December'.split(' ');

  // ---------- state ----------
  function fresh() { return {backs: {}, decisions: {}, posted: [], extraApps: {}, draftPost: {}, draftApply: {}, n: 0}; }
  var S = fresh();
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved && saved.decisions) S = Object.assign(fresh(), saved); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- helpers ----------
  function param(n) { return new URLSearchParams(location.search).get(n); }
  function nice(d) {
    var m = /(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
    return m ? (+m[3]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : (d || '');
  }
  function today() { var t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  function jobs() { return S.posted.concat(D.jobs); }
  function job(id) { return jobs().filter(function (j) { return j.id === id; })[0]; }
  function apps(j) { return j.apps.concat(S.extraApps[j.id] || []); }
  function dec(j, i) { return (S.decisions[j.id] || {})[i]; }
  function hired(j) { var d = S.decisions[j.id] || {}; for (var k in d) if (d[k].d === 'hire') return +k; return -1; }
  function status(j) {
    var h = hired(j);
    if (h >= 0) return {text: 'Filled', cls: 'govuk-tag--green', who: apps(j)[h].name};
    if (apps(j).length) return {text: 'Residents choosing', cls: 'govuk-tag--yellow'};
    return {text: 'Open for applications', cls: ''};
  }
  function similar(j) { return (R.related[j.id] || []).length; }
  function backs(j) { return S.backs[j.id] || 0; }
  function kindLabel(k) { return {robot: 'Robot', machine: 'Simpler machine', person: 'Person'}[k] || k; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function reasonText(id) { var r = D.reasons.filter(function (x) { return x.id === id; })[0]; return r ? r.text : id; }
  function tag(t) { return '<strong class="govuk-tag ' + (t.cls || '') + '">' + esc(t.text) + '</strong>'; }
  function quote(id, size) {
    var v = R.quotes[id]; if (!v) return '';
    return '<figure class="site-quote site-quote--' + (size || 'm') + '"><blockquote class="site-quote__text">“' + esc(v.text) + '”</blockquote>' +
      '<figcaption class="site-quote__who">' + esc(v.who) + (v.outlet ? ', ' + esc(v.outlet) : '') + (v.date ? ', ' + esc(nice(v.date)) : '') +
      (v.url ? '. <a class="govuk-link" href="' + esc(v.url) + '" rel="noopener">Original, in Chinese</a>' : '') + '</figcaption></figure>';
  }
  function srcLine(a) {
    var parts = (a.src || []).map(function (id) {
      var v = R.quotes[id]; if (!v) return '';
      var who = esc(v.who) + (v.outlet ? ', ' + esc(v.outlet) : '');
      return v.url ? '<a class="govuk-link" href="' + esc(v.url) + '" rel="noopener">' + who + '</a>' : who;
    }).filter(Boolean);
    if (a.note) parts.push(esc(a.note));
    return parts.length ? '<span class="site-src">Source: ' + parts.join('; ') + '</span>' : '';
  }
  function row(k, v) { return '<div class="govuk-summary-list__row"><dt class="govuk-summary-list__key">' + esc(k) + '</dt><dd class="govuk-summary-list__value">' + v + '</dd></div>'; }
  function rowAct(k, v, href, what) {
    return '<div class="govuk-summary-list__row"><dt class="govuk-summary-list__key">' + esc(k) + '</dt><dd class="govuk-summary-list__value">' + v + '</dd>' +
      '<dd class="govuk-summary-list__actions"><a class="govuk-link" href="' + href + '">Change<span class="govuk-visually-hidden"> ' + esc(what) + '</span></a></dd></div>';
  }
  function errorSummary(errs) {
    return '<div class="govuk-error-summary" data-module="govuk-error-summary" tabindex="-1"><div role="alert"><h2 class="govuk-error-summary__title">There is a problem</h2>' +
      '<div class="govuk-error-summary__body"><ul class="govuk-list govuk-error-summary__list">' +
      errs.map(function (e) { return '<li><a href="#' + e[0] + '">' + esc(e[1]) + '</a></li>'; }).join('') + '</ul></div></div></div>';
  }
  function showErrors(form, errs) {
    $$('.govuk-error-summary', form.parentNode).forEach(function (e) { e.remove(); });
    $$('.govuk-form-group--error', form).forEach(function (g) { g.classList.remove('govuk-form-group--error'); });
    $$('.govuk-error-message', form).forEach(function (m) { m.remove(); });
    $$('.govuk-input--error, .govuk-textarea--error, .govuk-select--error', form).forEach(function (m) { m.classList.remove('govuk-input--error', 'govuk-textarea--error', 'govuk-select--error'); });
    if (!errs.length) return true;
    form.insertAdjacentHTML('beforebegin', errorSummary(errs));
    errs.forEach(function (e) {
      var el = document.getElementById(e[0]); if (!el) return;
      var g = el.closest('.govuk-form-group'); if (!g) return;
      g.classList.add('govuk-form-group--error');
      var anchor = $('.govuk-fieldset__legend, .govuk-label', g);
      var hint = $('.govuk-hint', g);
      var after = (hint && hint.parentNode === (anchor && anchor.parentNode) ? hint : null) || (anchor && anchor.closest('legend') ? anchor.closest('legend') : anchor);
      var msg = '<p class="govuk-error-message"><span class="govuk-visually-hidden">Error:</span> ' + esc(e[1]) + '</p>';
      if (after) after.insertAdjacentHTML('afterend', msg); else g.insertAdjacentHTML('afterbegin', msg);
      if (el.classList.contains('govuk-input')) el.classList.add('govuk-input--error');
      if (el.classList.contains('govuk-textarea')) el.classList.add('govuk-textarea--error');
      if (el.classList.contains('govuk-select')) el.classList.add('govuk-select--error');
    });
    var sum = $('.govuk-error-summary', form.parentNode); sum.focus(); window.scrollTo(0, sum.getBoundingClientRect().top + scrollY - 20);
    return false;
  }
  // Conditional reveals for radios and checkboxes (GOV.UK pattern, without the GOV.UK JS).
  function wireConditionals(root) {
    $$('input[aria-controls]', root).forEach(function (input) {
      var sync = function () {
        $$('input[aria-controls][name="' + input.name + '"]', root).forEach(function (i) {
          var t = document.getElementById(i.getAttribute('aria-controls'));
          if (t) { t.classList.toggle(i.type === 'radio' ? 'govuk-radios__conditional--hidden' : 'govuk-checkboxes__conditional--hidden', !i.checked); i.setAttribute('aria-expanded', i.checked); }
        });
      };
      input.addEventListener('change', sync); sync();
    });
  }
  function radios(name, legend, items, value, opts) {
    opts = opts || {};
    return '<div class="govuk-form-group"><fieldset class="govuk-fieldset"' + (opts.hint ? ' aria-describedby="' + name + '-hint"' : '') + '>' +
      '<legend class="govuk-fieldset__legend govuk-fieldset__legend--' + (opts.size || 'm') + '">' + (opts.h1 ? '<h1 class="govuk-fieldset__heading">' + esc(legend) + '</h1>' : esc(legend)) + '</legend>' +
      (opts.hint ? '<div id="' + name + '-hint" class="govuk-hint">' + opts.hint + '</div>' : '') +
      '<div class="govuk-radios' + (opts.small ? ' govuk-radios--small' : '') + '" data-module="govuk-radios">' +
      items.map(function (it, k) {
        var id = name + (k ? '-' + k : '');
        return '<div class="govuk-radios__item"><input class="govuk-radios__input" id="' + id + '" name="' + name + '" type="radio" value="' + esc(it.value) + '"' + (String(value) === String(it.value) ? ' checked' : '') + (it.cond ? ' aria-controls="' + id + '-cond"' : '') + (it.hint ? ' aria-describedby="' + id + '-item-hint"' : '') + '>' +
          '<label class="govuk-label govuk-radios__label" for="' + id + '">' + esc(it.text) + '</label>' +
          (it.hint ? '<div id="' + id + '-item-hint" class="govuk-hint govuk-radios__hint">' + it.hint + '</div>' : '') + '</div>' +
          (it.cond ? '<div class="govuk-radios__conditional govuk-radios__conditional--hidden" id="' + id + '-cond">' + it.cond + '</div>' : '');
      }).join('') + '</div></fieldset></div>';
  }
  function checkboxes(name, legend, items, values, opts) {
    opts = opts || {}; values = values || [];
    return '<div class="govuk-form-group"><fieldset class="govuk-fieldset"' + (opts.hint ? ' aria-describedby="' + name + '-hint"' : '') + '>' +
      '<legend class="govuk-fieldset__legend govuk-fieldset__legend--' + (opts.size || 'm') + '">' + (opts.h1 ? '<h1 class="govuk-fieldset__heading">' + esc(legend) + '</h1>' : esc(legend)) + '</legend>' +
      (opts.hint ? '<div id="' + name + '-hint" class="govuk-hint">' + opts.hint + '</div>' : '') +
      '<div class="govuk-checkboxes' + (opts.small ? ' govuk-checkboxes--small' : '') + '" data-module="govuk-checkboxes">' +
      items.map(function (it, k) {
        var id = name + (k ? '-' + k : '');
        return '<div class="govuk-checkboxes__item"><input class="govuk-checkboxes__input" id="' + id + '" name="' + name + '" type="checkbox" value="' + esc(it.value) + '"' + (values.indexOf(it.value) >= 0 ? ' checked' : '') + (it.cond ? ' aria-controls="' + id + '-cond"' : '') + (it.hint ? ' aria-describedby="' + id + '-item-hint"' : '') + '>' +
          '<label class="govuk-label govuk-checkboxes__label" for="' + id + '">' + esc(it.text) + '</label>' +
          (it.hint ? '<div id="' + id + '-item-hint" class="govuk-hint govuk-checkboxes__hint">' + esc(it.hint) + '</div>' : '') + '</div>' +
          (it.cond ? '<div class="govuk-checkboxes__conditional govuk-checkboxes__conditional--hidden" id="' + id + '-cond">' + it.cond + '</div>' : '');
      }).join('') + '</div></fieldset></div>';
  }
  function input(id, label, value, opts) {
    opts = opts || {};
    return '<div class="govuk-form-group"><' + (opts.h1 ? 'h1 class="govuk-label-wrapper"' : 'div') + '><label class="govuk-label' + (opts.size ? ' govuk-label--' + opts.size : '') + '" for="' + id + '">' + esc(label) + '</label></' + (opts.h1 ? 'h1' : 'div') + '>' +
      (opts.hint ? '<div id="' + id + '-hint" class="govuk-hint">' + opts.hint + '</div>' : '') +
      (opts.area ? '<textarea class="govuk-textarea" id="' + id + '" name="' + id + '" rows="' + (opts.rows || 4) + '"' + (opts.hint ? ' aria-describedby="' + id + '-hint"' : '') + '>' + esc(value) + '</textarea>'
        : '<input class="govuk-input' + (opts.width ? ' govuk-input--width-' + opts.width : '') + '" id="' + id + '" name="' + id + '" type="' + (opts.type || 'text') + '"' + (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + ' value="' + esc(value) + '"' + (opts.hint ? ' aria-describedby="' + id + '-hint"' : '') + ' autocomplete="off">') + '</div>';
  }
  function select(id, label, items, value, opts) {
    opts = opts || {};
    return '<div class="govuk-form-group"><label class="govuk-label' + (opts.size ? ' govuk-label--' + opts.size : '') + '" for="' + id + '">' + esc(label) + '</label>' +
      '<select class="govuk-select" id="' + id + '" name="' + id + '">' + '<option value="">Choose</option>' +
      items.map(function (it) { return '<option' + (it === value ? ' selected' : '') + '>' + esc(it) + '</option>'; }).join('') + '</select></div>';
  }
  function checked(form, name) { return $$('input[name="' + name + '"]:checked', form).map(function (i) { return i.value; }); }
  function val(form, name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; }

  // ---------- every page ----------
  (function nav() {
    var btn = $('.govuk-service-navigation__toggle'), list = $('#navigation');
    if (!btn || !list) return;
    var mq = matchMedia('(max-width: 40.0525em)');
    function sync() {
      if (mq.matches) { btn.hidden = false; list.hidden = btn.getAttribute('aria-expanded') !== 'true'; }
      else { btn.hidden = true; list.hidden = false; }
    }
    btn.addEventListener('click', function () { btn.setAttribute('aria-expanded', btn.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); sync(); });
    (mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync)); sync();
  })();
  $$('[data-reset]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (confirm('Clear everything you entered in this prototype on this device?')) { localStorage.removeItem(KEY); location.href = 'index.html'; }
    });
  });
  $$('[data-count-jobs]').forEach(function (el) { el.textContent = jobs().length; });

  var PAGES = {};

  // ---------- open jobs ----------
  PAGES.jobs = function () {
    var filters = $('#filters'), out = $('#results'), count = $('#results-count'), sortSel = $('#sort');
    var statuses = ['Residents choosing', 'Open for applications', 'Filled'];
    filters.innerHTML =
      checkboxes('type', 'Type of work', D.types.map(function (t) { return {value: t, text: t}; }), [], {size: 's', small: true}) +
      checkboxes('area', 'Area', D.areas.concat(S.posted.map(function (j) { return j.area; })).filter(function (a, i, arr) { return arr.indexOf(a) === i; }).map(function (t) { return {value: t, text: t}; }), [], {size: 's', small: true}) +
      checkboxes('status', 'Status', statuses.map(function (t) { return {value: t, text: t}; }), [], {size: 's', small: true});
    function render() {
      var f = {type: checked(filters, 'type'), area: checked(filters, 'area'), status: checked(filters, 'status')};
      var list = jobs().filter(function (j) {
        return (!f.type.length || f.type.indexOf(j.type) >= 0) && (!f.area.length || f.area.indexOf(j.area) >= 0) && (!f.status.length || f.status.indexOf(status(j).text) >= 0);
      });
      var by = sortSel.value;
      list.sort(function (a, b) {
        if (by === 'backed') return (backs(b) + similar(b)) - (backs(a) + similar(a));
        if (by === 'new') return (b.posted || b.ref).localeCompare(a.posted || a.ref);
        return a.ref.localeCompare(b.ref);
      });
      count.textContent = plural(list.length, 'job found', 'jobs found');
      out.innerHTML = list.length ? list.map(function (j) {
        var st = status(j), as = apps(j);
        var kinds = ['robot', 'machine', 'person'].map(function (k) { var n = as.filter(function (a) { return a.kind === k; }).length; return n ? n + ' ' + kindLabel(k).toLowerCase() + (n > 1 ? 's' : '') : ''; }).filter(Boolean).join(', ');
        return '<li class="site-result"><h2 class="govuk-heading-m"><a class="govuk-link" href="job.html?id=' + encodeURIComponent(j.id) + '">' + esc(j.title) + '</a></h2>' +
          '<p class="govuk-body-s site-result__meta">' + esc(j.ref) + ' · ' + esc(j.place) + '</p>' +
          '<dl class="site-facts"><dt>Status</dt><dd>' + tag(st) + (st.who ? ' Hired: ' + esc(st.who) : '') + '</dd>' +
          '<dt>Applications</dt><dd>' + (as.length ? as.length + ' (' + kinds + ')' : 'None yet') + '</dd>' +
          (j.ev ? '<dt>Asked for in</dt><dd>' + plural(similar(j), 'public comment', 'public comments') + ' we read</dd>' : '<dt>Posted</dt><dd>' + esc(nice(j.posted)) + ' on this device</dd>') +
          '<dt>Backed by</dt><dd>' + plural(backs(j), 'person', 'people') + ' in this prototype</dd></dl></li>';
      }).join('') : '<li class="site-result"><p class="govuk-body">No jobs match. Try removing a filter.</p></li>';
    }
    filters.addEventListener('change', render); sortSel.addEventListener('change', render);
    $('#clear-filters').addEventListener('click', function (e) { e.preventDefault(); $$('input', filters).forEach(function (i) { i.checked = false; }); render(); });
    render();
  };

  // ---------- one job ----------
  PAGES.job = function () {
    var j = job(param('id')), main = $('#job');
    if (!j) { main.innerHTML = '<h1 class="govuk-heading-l">Job not found</h1><p class="govuk-body">This job may have been cleared from this device. <a class="govuk-link" href="jobs.html">See open jobs</a>.</p>'; return; }
    document.title = j.title + ' – Hire-a-Robot';
    $('#crumb-title').textContent = j.title;
    function render() {
      var st = status(j), as = apps(j), h = hired(j);
      var rel = (R.related[j.id] || []).filter(function (id) { return id !== j.ev; });
      main.innerHTML =
        (h >= 0 ? '<div class="govuk-notification-banner govuk-notification-banner--success" role="region" aria-labelledby="hired-title"><div class="govuk-notification-banner__header"><h2 class="govuk-notification-banner__title" id="hired-title">Job filled</h2></div>' +
          '<div class="govuk-notification-banner__content"><p class="govuk-notification-banner__heading">' + esc(as[h].name) + ' got this job.</p><p class="govuk-body">' +
          (as[h].kind === 'robot' ? 'Its maker must report back after 4 weeks: hours worked, failures, and how often a person had to take over.' : 'Robots that applied can see why they weren’t chosen on <a class="govuk-notification-banner__link" href="reasons.html">Why robots weren’t hired</a>.') + '</p></div></div>' : '') +
        '<span class="govuk-caption-l">' + esc(j.ref) + ' · ' + esc(j.area) + '</span><h1 class="govuk-heading-l">' + esc(j.title) + '</h1>' +
        '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds">' +
        '<dl class="govuk-summary-list">' + row('Status', tag(st)) + row('Where', esc(j.place)) + row('When', esc(j.when)) + row('Who it helps', esc(j.helps)) +
        row('What makes it hard', j.hard && j.hard.length ? '<ul class="govuk-list">' + j.hard.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : 'Not given') +
        row('Residents choose by', esc(nice(D.closes))) + '</dl>' +
        (j.ev ? '<h2 class="govuk-heading-m">Where this job came from</h2>' + quote(j.ev, 'l') +
          (rel.length ? '<details class="govuk-details"><summary class="govuk-details__summary"><span class="govuk-details__summary-text">' + plural(rel.length, 'other public comment says', 'other public comments say') + ' something similar</span></summary><div class="govuk-details__text"><ul class="site-related">' +
            rel.map(function (id) { return '<li>' + quote(id, 's') + '</li>'; }).join('') + '</ul></div></details>' : '')
          : '<h2 class="govuk-heading-m">Where this job came from</h2><p class="govuk-body">Posted on this device on ' + esc(nice(j.posted)) + '.' + (j.why ? ' “' + esc(j.why) + '”' : '') + '</p>') +
        '<h2 class="govuk-heading-m">Applications (' + as.length + ')</h2>' +
        (as.length ? '<p class="govuk-body">Robots, simpler machines and people can all apply. Read each application, then decide. Anyone you don’t hire is told why.</p>' + as.map(function (a, i) { return card(j, a, i); }).join('')
          : '<div class="govuk-inset-text">No applications yet. For 14 days, robot makers, machine suppliers and local services can apply. Each must say what it can’t do yet and whether a person has to stand beside it.</div>' +
            '<p class="govuk-body"><a class="govuk-link" href="apply.html?job=' + encodeURIComponent(j.id) + '">Apply for this job as a robot maker</a></p>') +
        '</div><div class="govuk-grid-column-one-third">' +
        '<aside class="site-aside" aria-labelledby="back-h"><h2 class="govuk-heading-s" id="back-h">Back this job</h2>' +
        '<p class="govuk-body"><span class="site-big-number">' + backs(j) + '</span>' + (backs(j) === 1 ? 'person backs' : 'people back') + ' this job in this prototype</p>' +
        '<button type="button" class="govuk-button govuk-button--secondary" id="back-btn">I need this too</button>' +
        '<p class="govuk-body-s">People who back a job choose who gets it.</p></aside>' +
        '<aside class="site-aside"><h2 class="govuk-heading-s">Robot makers</h2><ul class="govuk-list"><li><a class="govuk-link" href="apply.html?job=' + encodeURIComponent(j.id) + '">Apply for this job</a></li><li><a class="govuk-link" href="reasons.html">Why robots weren’t hired</a></li></ul></aside>' +
        '</div></div>';
      $('#back-btn').addEventListener('click', function () { S.backs[j.id] = backs(j) + 1; save(); render(); $('#back-btn').focus(); });
    }
    function card(j, a, i) {
      var d = dec(j, i), h = hired(j);
      var cls = d && d.d === 'hire' ? ' govuk-summary-card--hired' : d ? ' govuk-summary-card--decided-no' : '';
      var decision = d ? (d.d === 'hire' ? tag({text: 'Hired', cls: 'govuk-tag--green'}) : tag({text: 'Not hired', cls: 'govuk-tag--red'}) +
        (d.reasons && d.reasons.length ? '<ul class="govuk-list govuk-list--bullet govuk-!-margin-top-2 govuk-!-margin-bottom-0">' + d.reasons.map(function (r) { return '<li>' + esc(r === 'other' && d.other ? d.other : reasonText(r)) + '</li>'; }).join('') + '</ul>' : ''))
        : (h >= 0 ? 'Not chosen' : 'Not decided yet');
      return '<div class="govuk-summary-card' + cls + '"><div class="govuk-summary-card__title-wrapper"><h3 class="govuk-summary-card__title">' + esc(a.name) +
        '<span class="site-app-kind">' + kindLabel(a.kind) + (a.ref ? ' · ' + esc(a.ref) : '') + '</span></h3>' +
        '<ul class="govuk-summary-card__actions"><li class="govuk-summary-card__action"><a class="govuk-link" href="review.html?job=' + encodeURIComponent(j.id) + '&amp;app=' + i + '">' + (d ? 'Change decision' : 'Review and decide') + '<span class="govuk-visually-hidden"> for ' + esc(a.name) + '</span></a></li></ul></div>' +
        '<div class="govuk-summary-card__content"><dl class="govuk-summary-list">' +
        row('Can do', esc(a.can)) + row('Can’t do yet', esc(a.cant) + srcLine(a)) +
        row('Needs a person beside it', esc(a.beside) + (a.avatar ? '<span class="site-src">See <a class="govuk-link" href="https://da-dawit.github.io/avatar-volunteers/">Avatar volunteers</a></span>' : '')) +
        row('Decision', decision) + '</dl></div></div>';
    }
    render();
  };

  // ---------- review one application ----------
  PAGES.review = function () {
    var j = job(param('job')), i = +param('app'), main = $('#review');
    var a = j && apps(j)[i];
    if (!a) { main.innerHTML = '<h1 class="govuk-heading-l">Application not found</h1><p class="govuk-body"><a class="govuk-link" href="jobs.html">See open jobs</a></p>'; return; }
    document.title = 'Review: ' + a.name + ' – Hire-a-Robot';
    $('#back').href = 'job.html?id=' + encodeURIComponent(j.id);
    var as = apps(j), d = dec(j, i) || {};
    var reasonItems = D.reasons.map(function (r) {
      return {value: r.id, text: r.text, hint: r.hint, cond: r.id === 'other' ? input('other', 'Give the reason', d.other || '', {}) : ''};
    });
    main.innerHTML =
      '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds">' +
      '<span class="govuk-caption-l">Application ' + (i + 1) + ' of ' + as.length + ' · ' + esc(j.title) + '</span>' +
      '<h1 class="govuk-heading-l">' + esc(a.name) + '</h1>' +
      '<dl class="govuk-summary-list">' + row('Applying as', kindLabel(a.kind)) + row('Can do', esc(a.can)) + row('Can’t do yet', esc(a.cant) + srcLine(a)) + row('Needs a person beside it', esc(a.beside)) +
      (a.rain ? row('Works in rain', esc(a.rain)) : '') + (a.charge ? row('Hours between charges', esc(a.charge)) : '') + (a.maker ? row('Made by', esc(a.maker)) : '') + '</dl>' +
      '<div id="form-wrap"><form id="decide" novalidate>' +
      radios('decision', 'Do you want to hire this applicant for the job?', [
        {value: 'hire', text: 'Yes, hire'},
        {value: 'no', text: 'No, don’t hire', cond: checkboxes('reasons', 'Why not?', reasonItems, d.reasons, {size: 's', hint: 'Select all that apply. The applicant sees these reasons, and they’re published so makers know what to fix.'})}
      ], d.d, {}) +
      input('note', 'Anything else the applicant should know? (optional)', d.note || '', {area: true, rows: 3}) +
      '<div class="govuk-button-group"><button type="submit" class="govuk-button">Send decision</button><a class="govuk-link" href="job.html?id=' + encodeURIComponent(j.id) + '">Cancel</a></div>' +
      '</form></div></div></div>';
    var form = $('#decide');
    wireConditionals(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var choice = checked(form, 'decision')[0], rs = checked(form, 'reasons'), other = val(form, 'other'), errs = [];
      if (!choice) errs.push(['decision', 'Select if you want to hire this applicant']);
      if (choice === 'no' && !rs.length) errs.push(['reasons', 'Select at least one reason, so the applicant knows what to fix']);
      if (choice === 'no' && rs.indexOf('other') >= 0 && !other) errs.push(['other', 'Enter the other reason']);
      if (!showErrors(form, errs)) return;
      S.decisions[j.id] = S.decisions[j.id] || {};
      if (choice === 'hire') Object.keys(S.decisions[j.id]).forEach(function (k) { if (S.decisions[j.id][k].d === 'hire') delete S.decisions[j.id][k]; });
      S.decisions[j.id][i] = {d: choice, reasons: choice === 'no' ? rs : [], other: choice === 'no' && rs.indexOf('other') >= 0 ? other : '', note: val(form, 'note'), at: today()};
      save();
      var next = -1;
      for (var k = 1; k <= as.length; k++) { var n = (i + k) % as.length; if (n !== i && !dec(j, n)) { next = n; break; } }
      main.innerHTML = '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds">' +
        '<div class="govuk-panel govuk-panel--confirmation"><h1 class="govuk-panel__title">Decision sent</h1><div class="govuk-panel__body">' + esc(a.name) + '<br><strong>' + (choice === 'hire' ? 'Hired' : 'Not hired') + '</strong></div></div>' +
        '<h2 class="govuk-heading-m">What happens next</h2>' +
        (choice === 'hire'
          ? '<p class="govuk-body">The job is now filled. ' + (a.kind === 'robot' ? 'The robot’s maker must report back after 4 weeks: hours worked, failures, and how often a person had to take over.' : 'Any robots that applied are told they weren’t chosen.') + '</p>'
          : '<p class="govuk-body">We’ve sent your reasons to the applicant' + (a.kind === 'robot' ? '’s maker' : '') + '. They’re also added to the public list on <a class="govuk-link" href="reasons.html">Why robots weren’t hired</a>, so every maker can see what residents need robots to do better.</p>') +
        '<ul class="govuk-list">' + (next >= 0 ? '<li><a class="govuk-link" href="review.html?job=' + encodeURIComponent(j.id) + '&amp;app=' + next + '">Review the next application: ' + esc(as[next].name) + '</a></li>' : '') +
        '<li><a class="govuk-link" href="job.html?id=' + encodeURIComponent(j.id) + '">Back to the job</a></li><li><a class="govuk-link" href="reasons.html">See why robots weren’t hired</a></li></ul></div></div>';
      window.scrollTo(0, 0); $('.govuk-panel__title').setAttribute('tabindex', '-1'); $('.govuk-panel__title').focus();
    });
  };

  // ---------- a simple question-page flow (one question per page, then check answers) ----------
  function flow(cfg) {
    var main = cfg.main, draft = cfg.draft;
    function stepIndex(id) { for (var k = 0; k < cfg.steps.length; k++) if (cfg.steps[k].id === id) return k; return -1; }
    function go(id, change) { location.hash = id + (change ? '/change' : ''); }
    function render() {
      var h = location.hash.replace('#', '').split('/'), id = h[0], change = h[1] === 'change';
      var k = stepIndex(id); if (k < 0) k = 0;
      var st = cfg.steps[k];
      var backHref = change ? '#' + cfg.checkId : k > 0 ? '#' + cfg.steps[k - 1].id : cfg.backHref;
      $('#back').href = backHref;
      document.title = st.title + ' – Hire-a-Robot';
      main.innerHTML = '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds">' + (st.caption !== false ? '<span class="govuk-caption-l">' + esc(cfg.caption) + '</span>' : '') +
        '<form id="step" novalidate>' + st.html(draft) + '<div class="govuk-button-group"><button type="submit" class="govuk-button">' + esc(st.button || 'Continue') + '</button></div></form></div></div>';
      var form = $('#step'); wireConditionals(form);
      if (st.after) st.after(form, draft);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var errs = st.read ? st.read(form, draft) : [];
        if (!showErrors(form, errs)) return;
        save();
        if (st.submit) { st.submit(); return; }
        go(change ? cfg.checkId : cfg.steps[k + 1].id);
      });
      var heading = $('h1', main); if (heading) { heading.setAttribute('tabindex', '-1'); }
      window.scrollTo(0, 0);
    }
    addEventListener('hashchange', render); render();
  }

  // ---------- post a job ----------
  PAGES.post = function () {
    var draft = S.draftPost, main = $('#flow');
    flow({main: main, draft: draft, caption: 'Post a job', backHref: 'index.html', checkId: 'check', steps: [
      {id: 'what', title: 'What job needs doing?', html: function (d) {
        return input('what', 'What job needs doing?', d.what || '', {h1: true, size: 'l', area: true, rows: 3, hint: 'Describe the job, not the robot. For example, ‘Help older people find the right counter at the service hall’.'});
      }, read: function (f, d) { d.what = val(f, 'what'); return d.what ? [] : [['what', 'Enter the job that needs doing']]; }},
      {id: 'where', title: 'Where is the job?', html: function (d) {
        return '<h1 class="govuk-heading-l">Where is the job?</h1>' + select('district', 'District', D.districts, d.district || '', {}) +
          input('place', 'Place', d.place || '', {hint: 'For example, ‘Qianhai Stone Park bus stop’ or ‘Lianhua estate, block 7’'});
      }, read: function (f, d) { d.district = val(f, 'district'); d.place = val(f, 'place'); var e = []; if (!d.district) e.push(['district', 'Select the district']); if (!d.place) e.push(['place', 'Enter the place']); return e; }},
      {id: 'when', title: 'When does it need doing?', html: function (d) {
        return '<h1 class="govuk-heading-l">When does it need doing?</h1>' +
          checkboxes('times', 'Time of day', ['Early morning, before 8 a.m.', 'Daytime', 'Evening', 'Overnight'].map(function (t) { return {value: t, text: t}; }), d.times, {size: 's', hint: 'Select all that apply.'}) +
          radios('often', 'How often?', ['Every day', 'Weekdays', 'Weekends', 'Once'].map(function (t) { return {value: t, text: t}; }), d.often, {size: 's'});
      }, read: function (f, d) { d.times = checked(f, 'times'); d.often = checked(f, 'often')[0] || ''; var e = []; if (!d.times.length) e.push(['times', 'Select when the job needs doing']); if (!d.often) e.push(['often', 'Select how often']); return e; }},
      {id: 'hard', title: 'What makes the job hard?', html: function (d) {
        return checkboxes('hard', 'What makes the job hard?', D.hard.map(function (t) { return {value: t, text: t}; }).concat([{value: 'none', text: 'None of these'}]), d.hard, {h1: true, size: 'l', hint: 'Applicants are tested on these. Select all that apply.'});
      }, read: function (f, d) { d.hard = checked(f, 'hard'); return d.hard.length ? [] : [['hard', 'Select what makes the job hard, or ‘None of these’']]; }},
      {id: 'who', title: 'Who would this help?', html: function (d) {
        return input('who', 'Who would this help? (optional)', d.who || '', {h1: true, size: 'l', area: true, rows: 3, hint: 'For example, ‘older people on my estate who go to the clinic alone’.'});
      }, read: function (f, d) { d.who = val(f, 'who'); return []; }},
      {id: 'check', title: 'Check your answers', button: 'Post job', html: function (d) {
        return '<h1 class="govuk-heading-l">Check your answers before posting your job</h1><dl class="govuk-summary-list govuk-!-margin-bottom-9">' +
          rowAct('Job', esc(d.what), '#what/change', 'job') + rowAct('Where', esc(d.place) + ', ' + esc(d.district), '#where/change', 'where') +
          rowAct('When', esc((d.times || []).join(', ')) + '<br>' + esc(d.often), '#when/change', 'when') +
          rowAct('What makes it hard', (d.hard || []).filter(function (x) { return x !== 'none'; }).map(esc).join('<br>') || 'None of these', '#hard/change', 'what makes it hard') +
          rowAct('Who it would help', esc(d.who) || 'Not given', '#who/change', 'who it would help') + '</dl>' +
          '<h2 class="govuk-heading-m">Now post your job</h2><p class="govuk-body">Your job will be shown to other residents, robot makers, machine suppliers and local services. Anyone can apply. You and the people who back your job will choose.</p>';
      }, after: function (form, d) { if (!d.what) location.hash = 'what'; },
      submit: function () {
        var d = draft;
        if (!d.what) { location.hash = 'what'; return; }
        S.n += 1;
        var j = {id: 'p' + Date.now(), ref: 'HR-' + String(107 + S.n).padStart(4, '0'), title: d.what.charAt(0).toUpperCase() + d.what.slice(1), area: d.district, place: d.place + ', ' + d.district,
          type: 'Posted by residents', when: (d.times || []).join(', ') + ' (' + (d.often || '').toLowerCase() + ')', helps: d.who || 'Not given', hard: (d.hard || []).filter(function (x) { return x !== 'none'; }), why: '', apps: [], posted: today()};
        S.posted.unshift(j); S.backs[j.id] = 1; S.draftPost = {}; save();
        main.innerHTML = '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds"><div class="govuk-panel govuk-panel--confirmation"><h1 class="govuk-panel__title">Job posted</h1><div class="govuk-panel__body">Your reference number<br><strong>' + esc(j.ref) + '</strong></div></div>' +
          '<h2 class="govuk-heading-m">What happens next</h2><ol class="govuk-list govuk-list--number"><li>Other residents can back your job. You’re counted as its first backer.</li><li>For 14 days, robot makers, machine suppliers and local services can apply. Each must say what it can’t do yet and whether a person has to stand beside it.</li><li>You and everyone who backed the job choose. Anyone not chosen is told why.</li></ol>' +
          '<p class="govuk-body"><a class="govuk-link" href="job.html?id=' + encodeURIComponent(j.id) + '">View your job</a></p><p class="govuk-body"><a class="govuk-link" href="post.html">Post another job</a></p></div></div>';
        history.replaceState(null, '', 'post.html'); $('#back').href = 'index.html'; window.scrollTo(0, 0);
      }}
    ]});
  };

  // ---------- robot makers: apply for a job (task list) ----------
  PAGES.apply = function () {
    var d = S.draftApply, main = $('#apply');
    if (param('job') && job(param('job'))) { d.job = param('job'); save(); }
    var openJobs = jobs().filter(function (j) { return hired(j) < 0; });
    var TASKS = [
      {id: 'job', name: 'Choose a job', done: function () { return !!d.job; },
        html: function () { return radios('job', 'Which job are you applying for?', openJobs.map(function (j) { return {value: j.id, text: j.title, hint: esc(j.ref + ' · ' + j.place)}; }), d.job, {h1: true, size: 'l'}); },
        read: function (f) { d.job = checked(f, 'job')[0] || ''; return d.job ? [] : [['job', 'Select a job']]; }},
      {id: 'robot', name: 'Your robot', done: function () { return d.name && d.type && d.maker; },
        html: function () { return '<h1 class="govuk-heading-l">Your robot</h1>' + input('name', 'Robot name', d.name || '', {hint: 'The name residents will see, for example ‘Junction helper, model T2’.'}) +
          radios('type', 'Type of robot', ['Humanoid', 'Wheeled', 'Fixed (does not move)', 'Other'].map(function (t) { return {value: t, text: t}; }), d.type, {size: 's'}) + input('maker', 'Made by', d.maker || '', {hint: 'Company or team'}); },
        read: function (f) { d.name = val(f, 'name'); d.type = checked(f, 'type')[0] || ''; d.maker = val(f, 'maker'); var e = []; if (!d.name) e.push(['name', 'Enter the robot’s name']); if (!d.type) e.push(['type', 'Select the type of robot']); if (!d.maker) e.push(['maker', 'Enter who made the robot']); return e; }},
      {id: 'abilities', name: 'What it can and can’t do', done: function () { return d.can && d.cant; },
        html: function () { return '<h1 class="govuk-heading-l">What it can and can’t do</h1>' + input('can', 'What can it do in this job?', d.can || '', {area: true, rows: 3}) +
          input('cant', 'What can’t it do yet?', d.cant || '', {area: true, rows: 3, hint: 'Residents choose between robots, simpler machines and people. Applications that hide limits are not hired.'}) +
          input('evidence', 'Link to a video of it doing similar work (optional)', d.evidence || '', {type: 'url'}); },
        read: function (f) { d.can = val(f, 'can'); d.cant = val(f, 'cant'); d.evidence = val(f, 'evidence'); var e = []; if (!d.can) e.push(['can', 'Enter what it can do']); if (!d.cant) e.push(['cant', 'Enter what it can’t do yet']); return e; }},
      {id: 'beside', name: 'Who stands beside it', done: function () { return !!d.beside; },
        html: function () { return radios('beside', 'Does a person need to stand beside it or control it?', [
          {value: 'No one', text: 'No, it works on its own'}, {value: 'Staff on site', text: 'Yes, staff on site'},
          {value: 'A remote operator', text: 'Yes, a remote operator'},
          {value: 'An avatar volunteer, from home', text: 'Yes, an avatar volunteer from home', hint: 'A trained volunteer takes over when the robot gets stuck. See <a class="govuk-link" href="https://da-dawit.github.io/avatar-volunteers/">Avatar volunteers</a>.'}
        ], d.beside, {h1: true, size: 'l', hint: 'Be honest. Many public robots today are controlled by a person nearby.'}); },
        read: function (f) { d.beside = checked(f, 'beside')[0] || ''; return d.beside ? [] : [['beside', 'Select if a person needs to stand beside it']]; }},
      {id: 'conditions', name: 'Weather and charging', done: function () { return d.rain && d.charge; },
        html: function () { return '<h1 class="govuk-heading-l">Weather and charging</h1>' + radios('rain', 'Can it work in the rain?', ['Yes', 'Light rain only', 'No'].map(function (t) { return {value: t, text: t}; }), d.rain, {size: 's'}) +
          input('charge', 'How many hours can it work between charges?', d.charge || '', {width: 3, inputmode: 'decimal'}); },
        read: function (f) { d.rain = checked(f, 'rain')[0] || ''; d.charge = val(f, 'charge'); var e = []; if (!d.rain) e.push(['rain', 'Select if it can work in the rain']); if (!d.charge) e.push(['charge', 'Enter the hours between charges']); return e; }}
    ];
    function taskList() {
      document.title = 'Apply for a job with your robot – Hire-a-Robot'; $('#back').href = 'index.html';
      var all = TASKS.every(function (t) { return t.done(); });
      main.innerHTML = '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds"><h1 class="govuk-heading-xl">Apply for a job with your robot</h1>' +
        '<p class="govuk-body-l">Residents read your application next to ones from simpler machines and people. If they don’t hire your robot, they tell you why.</p>' +
        '<h2 class="govuk-heading-m">Your application</h2><ul class="govuk-task-list">' +
        TASKS.map(function (t) {
          return '<li class="govuk-task-list__item govuk-task-list__item--with-link"><div class="govuk-task-list__name-and-hint"><a class="govuk-link govuk-task-list__link" href="#' + t.id + '" aria-describedby="' + t.id + '-status">' + esc(t.name) + '</a></div>' +
            '<div class="govuk-task-list__status" id="' + t.id + '-status">' + (t.done() ? 'Completed' : '<strong class="govuk-tag">Incomplete</strong>') + '</div></li>';
        }).join('') +
        '<li class="govuk-task-list__item' + (all ? ' govuk-task-list__item--with-link' : '') + '"><div class="govuk-task-list__name-and-hint">' + (all ? '<a class="govuk-link govuk-task-list__link" href="#check" aria-describedby="check-status">Check and send</a>' : '<div>Check and send</div>') + '</div>' +
        '<div class="govuk-task-list__status' + (all ? '' : ' govuk-task-list__status--cannot-start-yet') + '" id="check-status">' + (all ? '<strong class="govuk-tag">Incomplete</strong>' : 'Cannot start yet') + '</div></li></ul>' +
        '<p class="govuk-body">Your answers are saved on this device as you go.</p></div>' +
        '<div class="govuk-grid-column-one-third"><aside class="site-aside"><h2 class="govuk-heading-s">Before you apply</h2><p class="govuk-body-s">Read <a class="govuk-link" href="reasons.html">why robots weren’t hired</a>. The most common reason people give is that a simpler machine or a person would do the job better.</p></aside></div></div>';
    }
    function check() {
      var j = job(d.job);
      document.title = 'Check your application – Hire-a-Robot'; $('#back').href = '#';
      main.innerHTML = '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds"><span class="govuk-caption-l">Apply for a job with your robot</span><h1 class="govuk-heading-l">Check your application</h1>' +
        '<dl class="govuk-summary-list govuk-!-margin-bottom-9">' + rowAct('Job', esc(j ? j.title : ''), '#job', 'job') + rowAct('Robot', esc(d.name) + '<br>' + esc(d.type) + ', made by ' + esc(d.maker), '#robot', 'robot') +
        rowAct('Can do', esc(d.can), '#abilities', 'what it can do') + rowAct('Can’t do yet', esc(d.cant), '#abilities', 'what it can’t do') +
        rowAct('Person beside it', esc(d.beside), '#beside', 'who stands beside it') + rowAct('Works in rain', esc(d.rain), '#conditions', 'rain') + rowAct('Hours between charges', esc(d.charge), '#conditions', 'charging') + '</dl>' +
        '<h2 class="govuk-heading-m">Now send your application</h2><p class="govuk-body">By sending this you confirm that what you’ve said about your robot is true, and that you’ll report back after 4 weeks if it is hired.</p>' +
        '<button type="button" class="govuk-button" id="send">Send application</button></div></div>';
      $('#send').addEventListener('click', function () {
        if (!j) { location.hash = 'job'; return; }
        S.n += 1;
        var a = {name: d.name, kind: 'robot', can: d.can, cant: d.cant, beside: d.beside, rain: d.rain, charge: d.charge, maker: d.maker, ref: 'APP-' + String(2400 + S.n), mine: true};
        (S.extraApps[j.id] = S.extraApps[j.id] || []).push(a); S.draftApply = {}; save();
        history.replaceState(null, '', 'apply.html');
        main.innerHTML = '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds"><div class="govuk-panel govuk-panel--confirmation"><h1 class="govuk-panel__title">Application sent</h1><div class="govuk-panel__body">Your reference number<br><strong>' + esc(a.ref) + '</strong></div></div>' +
          '<h2 class="govuk-heading-m">What happens next</h2><p class="govuk-body">Residents who backed ‘' + esc(j.title) + '’ will read your application next to the others. They choose by ' + esc(nice(D.closes)) + '. Whatever they decide, you’ll get their reasons.</p>' +
          '<p class="govuk-body"><a class="govuk-link" href="job.html?id=' + encodeURIComponent(j.id) + '">See your application on the job page</a></p></div></div>';
        window.scrollTo(0, 0);
      });
    }
    function render() {
      var id = location.hash.replace('#', '');
      if (id === 'check') return check();
      var t = TASKS.filter(function (x) { return x.id === id; })[0];
      if (!t) return taskList();
      document.title = t.name + ' – Hire-a-Robot'; $('#back').href = '#';
      main.innerHTML = '<div class="govuk-grid-row"><div class="govuk-grid-column-two-thirds"><span class="govuk-caption-l">Apply for a job with your robot</span><form id="task" novalidate>' + t.html() +
        '<div class="govuk-button-group"><button type="submit" class="govuk-button">Save and continue</button></div></form></div></div>';
      var form = $('#task'); wireConditionals(form);
      form.addEventListener('submit', function (e) { e.preventDefault(); if (!showErrors(form, t.read(form))) return; save(); location.hash = ''; });
      window.scrollTo(0, 0);
    }
    addEventListener('hashchange', render); render();
  };

  // ---------- why robots weren't hired ----------
  PAGES.reasons = function () {
    var all = [];
    jobs().forEach(function (j) {
      var ds = S.decisions[j.id] || {};
      Object.keys(ds).forEach(function (k) { var a = apps(j)[k]; if (a) all.push({j: j, a: a, d: ds[k]}); });
    });
    var no = all.filter(function (x) { return x.d.d === 'no' && x.a.kind === 'robot'; });
    var tally = {};
    no.forEach(function (x) { x.d.reasons.forEach(function (r) { tally[r] = (tally[r] || 0) + 1; }); });
    var ids = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; });
    var max = Math.max.apply(null, ids.map(function (r) { return tally[r]; }).concat([1]));
    $('#decisions').innerHTML = no.length
      ? '<table class="govuk-table"><caption class="govuk-table__caption govuk-table__caption--s">Reasons residents gave, ' + plural(no.length, 'robot', 'robots') + ' turned down</caption><thead class="govuk-table__head"><tr class="govuk-table__row"><th scope="col" class="govuk-table__header">Reason</th><th scope="col" class="govuk-table__header govuk-table__header--numeric">Times given</th><th scope="col" class="govuk-table__header site-bar-cell"><span class="govuk-visually-hidden">Share</span></th></tr></thead><tbody class="govuk-table__body">' +
        ids.map(function (r) { return '<tr class="govuk-table__row"><td class="govuk-table__cell">' + esc(reasonText(r)) + '</td><td class="govuk-table__cell govuk-table__cell--numeric">' + tally[r] + '</td><td class="govuk-table__cell"><span class="site-meter"><i style="width:' + (100 * tally[r] / max) + '%"></i></span></td></tr>'; }).join('') + '</tbody></table>' +
        '<table class="govuk-table"><caption class="govuk-table__caption govuk-table__caption--s">Every decision</caption><thead class="govuk-table__head"><tr class="govuk-table__row"><th scope="col" class="govuk-table__header">Job</th><th scope="col" class="govuk-table__header">Applicant</th><th scope="col" class="govuk-table__header">Decision</th></tr></thead><tbody class="govuk-table__body">' +
        all.map(function (x) {
          return '<tr class="govuk-table__row"><td class="govuk-table__cell"><a class="govuk-link" href="job.html?id=' + encodeURIComponent(x.j.id) + '">' + esc(x.j.title) + '</a></td><td class="govuk-table__cell">' + esc(x.a.name) + '<br><span class="govuk-body-s">' + kindLabel(x.a.kind) + '</span></td><td class="govuk-table__cell">' +
            (x.d.d === 'hire' ? tag({text: 'Hired', cls: 'govuk-tag--green'}) : tag({text: 'Not hired', cls: 'govuk-tag--red'}) + '<ul class="govuk-list govuk-body-s govuk-!-margin-top-2 govuk-!-margin-bottom-0">' + x.d.reasons.map(function (r) { return '<li>' + esc(r === 'other' && x.d.other ? x.d.other : reasonText(r)) + '</li>'; }).join('') + '</ul>') + '</td></tr>';
        }).join('') + '</tbody></table>'
      : '<div class="govuk-inset-text">No decisions yet on this device. <a class="govuk-link" href="jobs.html">Open a job</a>, review an application and decide. Your reasons will appear here.</div>';
  };

  var fn = PAGES[document.body.getAttribute('data-page')];
  if (fn) fn();
})();
