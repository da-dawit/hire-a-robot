/* Hire-a-Robot prototype: a small single-page app (hash routes), no dependencies.
   Everything people do is saved in this browser only (localStorage). */
(function () {
  'use strict';
  var D = window.HAR, R = window.RESEARCH, I = window.ICONS;
  var KEY = 'hire-a-robot:v2';
  var view = document.getElementById('view');
  var MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function ic(n, cls) { return '<svg xmlns="http://www.w3.org/2000/svg" class="icon' + (cls ? ' ' + cls : '') + '" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || '') + '</svg>'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function nice(d) { var m = /(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? (+m[3]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : (d || ''); }
  function today() { var t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function fillIcons(root) { $$('i[data-i]', root).forEach(function (el) { el.outerHTML = ic(el.getAttribute('data-i')); }); }

  // ---------- state ----------
  function fresh() {
    var s = JSON.parse(JSON.stringify(D.seed));
    s.backs = {}; s.posted = []; s.extra = {}; s.n = 0; s.examples = Object.keys(s.stages);
    return s;
  }
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S || !S.stages) S = fresh();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- model ----------
  function jobs() { return S.posted.concat(D.jobs); }
  function job(id) { return jobs().filter(function (j) { return j.id === id; })[0]; }
  function apps(j) { return j.apps.concat(S.extra[j.id] || []); }
  function allApps() { var out = []; jobs().forEach(function (j) { apps(j).forEach(function (a) { out.push({j: j, a: a}); }); }); return out; }
  function stage(a) { return S.stages[a.id] || 'applied'; }
  function hiredApp(j) { return apps(j).filter(function (a) { return stage(a) === 'hired'; })[0]; }
  function jobStatus(j) {
    var h = hiredApp(j);
    if (h) return {key: 'filled', text: 'Filled'};
    if (apps(j).some(function (a) { return stage(a) === 'trial'; })) return {key: 'choosing', text: 'Trial shift'};
    if (apps(j).length) return {key: 'applied', text: 'Comparing'};
    return {key: 'open', text: 'Open'};
  }
  function asked(j) { return (R.related[j.id] || []).length + (S.backs[j.id] || 0) + (j.mine ? 1 : 0); }
  function match(j, a) {
    var n = j.needs.length; if (!n) return {pct: 1, yes: 0, n: 0};
    var yes = 0, part = 0;
    j.needs.forEach(function (k) { var r = (a.rate || {})[k]; if (r === 'yes') yes++; else if (r === 'partly') part++; });
    return {pct: (yes + part * 0.5) / n, yes: yes, part: part, n: n};
  }
  function trial(j, a) {
    var no = [], part = [];
    j.needs.forEach(function (k) { var r = (a.rate || {})[k]; if (r === 'no') no.push(k); else if (r === 'partly') part.push(k); });
    var m = match(j, a);
    return {days: Math.round(5 * m.pct), hand: no.length * 3 + part.length, no: no, part: part};
  }
  function kindLabel(k) { return {robot: 'Robot', machine: 'Simpler machine', person: 'Person'}[k]; }
  function kindIcon(k) { return {robot: 'robot', machine: 'settings-automation', person: 'user'}[k]; }
  function stageLabel(s) { return {applied: 'Applied', trial: 'Trial shift', hired: 'Hired', declined: 'Declined'}[s]; }
  function reasonText(id) { var r = D.reasons.filter(function (x) { return x.id === id; })[0]; return r ? r.text : id; }
  function isExample(a) { return (S.examples || []).indexOf(a.id) >= 0; }

  // ---------- small components ----------
  function kindAvatar(k, size) { return '<span class="avatar ' + (size || 'avatar-sm') + ' kind-' + k + '" title="' + kindLabel(k) + '">' + ic(kindIcon(k)) + '</span>'; }
  function stageBadge(s) { return '<span class="badge badge-stage st-' + s + '">' + stageLabel(s) + '</span>'; }
  function statusBadge(j) { var st = jobStatus(j); return '<span class="badge badge-stage st-' + st.key + '">' + st.text + '</span>'; }
  function matchBar(j, a) {
    var m = match(j, a), c = m.pct >= 0.8 ? 'bg-green' : m.pct >= 0.5 ? 'bg-yellow' : 'bg-red';
    return '<div class="match"><div class="progress"><div class="progress-bar ' + c + '" style="width:' + Math.max(4, m.pct * 100) + '%"></div></div><small>Fully meets ' + m.yes + ' of ' + m.n + ' needs</small></div>';
  }
  function rateCell(r) {
    if (r === 'yes') return '<span class="rate rate-yes">' + ic('check') + 'Yes</span>';
    if (r === 'partly') return '<span class="rate rate-partly">' + ic('minus') + 'Partly</span>';
    if (r === 'no') return '<span class="rate rate-no">' + ic('x') + 'No</span>';
    return '<span class="text-secondary">Not said</span>';
  }
  function quote(id, small) {
    var v = R.quotes[id]; if (!v) return '';
    var cap = esc(v.who) + (v.outlet ? ', ' + esc(v.outlet) : '') + (v.date ? ' · ' + esc(nice(v.date)) : '') + (v.url ? ' · <a href="' + esc(v.url) + '" target="_blank" rel="noopener">Original (Chinese) ' + ic('external-link') + '</a>' : '');
    if (small) return '<div class="quote-s"><p>“' + esc(v.text) + '”</p><div class="small text-secondary">' + cap + '</div></div>';
    return '<figure class="quote"><blockquote>' + esc(v.text) + '</blockquote><figcaption>' + cap + '</figcaption></figure>';
  }
  function srcLine(a) {
    var parts = (a.src || []).map(function (id) {
      var v = R.quotes[id]; if (!v) return '';
      var who = esc(v.who) + (v.outlet ? ', ' + esc(v.outlet) : '');
      return v.url ? '<a href="' + esc(v.url) + '" target="_blank" rel="noopener">' + who + '</a>' : who;
    }).filter(Boolean);
    if (a.note) parts.push(esc(a.note));
    return parts.length ? '<span class="src">Source: ' + parts.join('; ') + '</span>' : '';
  }
  function needChips(j) { return j.needs.map(function (k) { var c = D.caps[k]; return '<span class="need">' + ic(c.icon) + esc(c.label) + '</span>'; }).join(''); }
  function toast(html) {
    var t = document.createElement('div'); t.className = 'toast-msg'; t.setAttribute('role', 'status'); t.innerHTML = html;
    var box = $('#toasts'); box.appendChild(t); while (box.children.length > 2) box.firstChild.remove(); setTimeout(function () { t.remove(); }, 5000);
  }
  function header(title, lede, crumbs, right) {
    return '<div class="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3"><div>' +
      (crumbs ? '<div class="crumbs">' + crumbs + '</div>' : '') + '<h1 class="page-title-lg">' + title + '</h1>' + (lede ? '<p class="page-lede">' + lede + '</p>' : '') + '</div>' +
      (right ? '<div>' + right + '</div>' : '') + '</div>';
  }

  // ---------- modal ----------
  function modal(html, onReady) {
    var root = $('#modal-root');
    root.innerHTML = '<div class="modal show" tabindex="-1" role="dialog" aria-modal="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">' + html + '</div></div></div>';
    var m = $('.modal', root), last = document.activeElement;
    function close() { root.innerHTML = ''; document.removeEventListener('keydown', onKey); if (last && last.focus) last.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) close(); });
    var f = $('input, textarea, button.btn-primary, button.btn-danger', m); if (f) f.focus();
    if (onReady) onReady(m, close);
  }
  function declineModal(j, a, done) {
    var m = match(j, a), suggest = [];
    if (j.needs.some(function (k) { return (a.rate || {})[k] === 'no'; })) suggest.push(j.needs.some(function (k) { return k === 'talk' || k === 'surprise'; }) && ((a.rate || {}).talk === 'no' || (a.rate || {}).surprise === 'no') ? 'unexpected' : 'conditions');
    if (a.kind === 'robot' && a.person && !/^No one/.test(a.person)) suggest.push('operator');
    if (m.pct < 0.5 && apps(j).some(function (b) { return b.kind !== 'robot' && match(j, b).pct > m.pct; })) suggest.push('simpler');
    var prev = S.declines[a.id];
    var chosen = prev ? prev.reasons : suggest;
    modal('<div class="modal-header"><h2 class="modal-title h3">Why not ' + esc(a.name) + '?</h2><button type="button" class="btn-close" data-close aria-label="Close"></button></div>' +
      '<div class="modal-body"><p class="text-secondary mb-3">' + (a.kind === 'robot' ? 'The maker gets these reasons, and they’re added to what robot makers see on <b>For robot makers</b>.' : 'The applicant gets these reasons.') +
      (suggest.length && !prev ? ' We’ve ticked the ones the comparison suggests.' : '') + '</p>' +
      '<div class="pick" role="group" aria-label="Reasons">' + D.reasons.map(function (r) {
        return '<label><input type="checkbox" name="reason" value="' + r.id + '"' + (chosen.indexOf(r.id) >= 0 ? ' checked' : '') + '><span>' + esc(r.text) + '</span></label>';
      }).join('') + '</div><div class="form-error" id="reason-err" hidden>Pick at least one reason, so the maker knows what to fix.</div>' +
      '<label class="form-label mt-3" for="dnote">Note to the maker <span class="text-secondary fw-normal">(optional)</span></label><textarea class="form-control" id="dnote" rows="2" placeholder="For example: it stopped every time it rained.">' + esc(prev ? prev.note : '') + '</textarea></div>' +
      '<div class="modal-footer"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn btn-danger" data-ok>Decline and send reasons</button></div>',
      function (m, close) {
        $('[data-ok]', m).addEventListener('click', function () {
          var rs = $$('input[name=reason]:checked', m).map(function (i) { return i.value; });
          if (!rs.length) { $('#reason-err', m).hidden = false; return; }
          S.stages[a.id] = 'declined'; S.declines[a.id] = {reasons: rs, note: $('#dnote', m).value.trim(), at: today()}; save(); close();
          toast('Declined ' + esc(a.name) + '. Reasons sent' + (a.kind === 'robot' ? ' to the maker. <a href="#/makers">See what makers see</a>' : '.'));
          done();
        });
      });
  }
  function hireModal(j, a, done) {
    var cur = hiredApp(j);
    modal('<div class="modal-header"><h2 class="modal-title h3">Hire ' + esc(a.name) + '?</h2><button type="button" class="btn-close" data-close aria-label="Close"></button></div>' +
      '<div class="modal-body"><p class="mb-2">For <b>' + esc(j.title) + '</b>.</p>' + (cur && cur.id !== a.id ? '<p class="text-secondary">This replaces ' + esc(cur.name) + ', who moves back to the trial stage.</p>' : '') +
      (a.kind === 'robot' ? '<div class="alert alert-info mb-0">' + ic('calendar-event') + ' The maker must report back after 4 weeks: hours worked, failures, and how often a person had to take over.</div>' : '') + '</div>' +
      '<div class="modal-footer"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn btn-primary" data-ok>' + ic('trophy') + 'Hire</button></div>',
      function (m, close) {
        $('[data-ok]', m).addEventListener('click', function () {
          if (cur && cur.id !== a.id) S.stages[cur.id] = 'trial';
          S.stages[a.id] = 'hired'; delete S.declines[a.id]; save(); close();
          toast(esc(a.name) + ' hired for “' + esc(j.title) + '”.'); done();
        });
      });
  }
  function setStage(j, a, s, done) {
    if (s === 'declined') return declineModal(j, a, done);
    if (s === 'hired') return hireModal(j, a, done);
    S.stages[a.id] = s; if (s !== 'declined') delete S.declines[a.id];
    if (s === 'applied') delete S.trials[a.id];
    save(); if (s === 'trial') toast('Invited ' + esc(a.name) + ' to a 5-day trial shift.'); done();
  }

  // ---------- routes ----------
  var V = {};

  // Jobs: list + detail, like a job site.
  var jobsUI = {q: '', cat: 'all', sort: 'asked'};
  V.jobs = function (id) {
    var list = jobs();
    var sel = id ? job(id) : null;
    view.innerHTML = '<div class="container-xl jobs-page' + (sel ? ' has-sel' : '') + '"><div class="jobs-top">' +
      header('Jobs Shenzhen residents asked for', 'Every job here starts from a real public comment. Robots apply next to simpler machines and people, and the people who need the job choose.', '', '') +
      '<ol class="howto" aria-label="How it works"><li><span class="n">1</span>Residents post a job</li><li><span class="n">2</span>Robots, machines and people apply</li><li><span class="n">3</span>The best work a 5-day trial</li><li><span class="n">4</span>Residents choose, and tell makers why</li></ol>' +
      '<div class="toolbar"><div class="input-icon"><span class="input-icon-addon">' + ic('search') + '</span><input type="search" class="form-control" id="q" placeholder="Search jobs or places" value="' + esc(jobsUI.q) + '" aria-label="Search jobs"></div>' +
      '<div class="chip-row" role="group" aria-label="Type of work"><button type="button" class="chip' + (jobsUI.cat === 'all' ? ' on' : '') + '" data-cat="all">All</button>' +
      Object.keys(D.cats).map(function (k) { return '<button type="button" class="chip' + (jobsUI.cat === k ? ' on' : '') + '" data-cat="' + k + '">' + ic(D.cats[k].icon) + esc(D.cats[k].label) + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="row g-4 jobs-split' + (sel ? ' has-sel' : '') + '"><div class="col-lg-5 list-col"><div class="card"><div class="list-head"><span class="text-secondary small" id="count"></span>' +
      '<select class="form-select" id="sort" aria-label="Sort jobs"><option value="asked"' + (jobsUI.sort === 'asked' ? ' selected' : '') + '>Most asked for</option><option value="new"' + (jobsUI.sort === 'new' ? ' selected' : '') + '>Newest</option></select></div><div class="job-list" id="list"></div></div></div>' +
      '<div class="col-lg-7 detail-col"><div id="detail"></div></div></div></div>';
    function renderList() {
      var q = jobsUI.q.toLowerCase();
      var shown = list.filter(function (j) {
        return (jobsUI.cat === 'all' || j.cat === jobsUI.cat) && (!q || (j.title + ' ' + j.place).toLowerCase().indexOf(q) >= 0);
      });
      shown.sort(function (a, b) { return jobsUI.sort === 'new' ? (b.posted || b.ref).localeCompare(a.posted || a.ref) : asked(b) - asked(a); });
      $('#count').textContent = plural(shown.length, 'job', 'jobs');
      $('#list').innerHTML = shown.length ? shown.map(function (j) {
        var as = apps(j), c = D.cats[j.cat] || D.cats.people;
        return '<a class="job-item' + (sel && sel.id === j.id ? ' on' : '') + '" href="#/jobs/' + encodeURIComponent(j.id) + '"' + (sel && sel.id === j.id ? ' aria-current="true"' : '') + '><div class="d-flex gap-3">' +
          '<span class="avatar cat-avatar">' + ic(c.icon) + '</span><div class="flex-fill" style="min-width:0">' +
          '<div class="d-flex justify-content-between align-items-start gap-2"><div class="title">' + esc(j.title) + '</div>' + statusBadge(j) + '</div>' +
          '<div class="meta">' + esc(j.place) + ' · ' + esc(j.when) + '</div>' +
          '<div class="foot"><span class="need-icons">' + j.needs.map(function (k) { return '<span title="' + esc(D.caps[k].label) + '">' + ic(D.caps[k].icon) + '</span>'; }).join('') + '</span>' +
          '<span class="ms-auto">' + ic('users') + ' ' + asked(j) + ' asked</span><span>' + ic('briefcase') + ' ' + as.length + ' applied</span></div>' +
          '</div></div></a>';
      }).join('') : '<div class="empty py-5"><p class="empty-title">No jobs match</p><p class="empty-subtitle text-secondary">Try another search or type of work.</p></div>';
    }
    function renderDetail() {
      var j = sel || (window.innerWidth >= 992 ? list[0] : null);
      if (!j) { $('#detail').innerHTML = ''; return; }
      if (!sel) $$('.job-item', $('#list')).forEach(function (el, i) { if (el.getAttribute('href') === '#/jobs/' + encodeURIComponent(j.id)) el.classList.add('on'); });
      var as = apps(j), c = D.cats[j.cat] || D.cats.people;
      var rel = (R.related[j.id] || []).filter(function (x) { return x !== j.ev; });
      $('#detail').innerHTML = '<a class="mobile-back d-inline-flex align-items-center gap-1 mb-2" href="#/jobs">' + ic('arrow-left') + 'All jobs</a><div class="card">' +
        '<div class="card-body"><div class="d-flex gap-3 align-items-start"><span class="avatar avatar-lg cat-avatar d-none d-sm-inline-flex">' + ic(c.icon) + '</span><div class="flex-fill">' +
        '<div class="text-secondary small">' + esc(j.ref) + ' · ' + esc(c.label) + '</div><h2 class="job-h">' + esc(j.title) + '</h2>' +
        '<div class="text-secondary">' + ic('map-pin') + ' ' + esc(j.place) + '&nbsp;&nbsp;' + ic('clock') + ' ' + esc(j.when) + '</div></div>' + statusBadge(j) + '</div>' +
        '<div class="btn-list mt-3">' + (as.length ? '<a class="btn btn-primary" href="#/jobs/' + encodeURIComponent(j.id) + '/compare">' + ic('scale') + 'Compare ' + as.length + ' applicants</a>' : '<a class="btn btn-primary" href="#/apply/' + encodeURIComponent(j.id) + '">' + ic('robot') + 'Apply with your robot</a>') +
        '<button type="button" class="btn" id="back-job">' + ic('thumb-up') + 'I need this too <span class="badge bg-secondary-lt ms-2">' + asked(j) + '</span></button></div></div>' +
        '<div class="card-body border-top"><div class="subhead">Why this job exists</div>' +
        (j.ev ? quote(j.ev) + (rel.length ? '<details class="asked"><summary>' + ic('users') + plural(rel.length, 'more public comment asks', 'more public comments ask') + ' for this</summary>' + rel.map(function (x) { return quote(x, true); }).join('') + '</details>' : '')
          : '<p class="mb-0">Posted on this device on ' + esc(nice(j.posted)) + (j.helps ? '. It would help: ' + esc(j.helps) : '') + '.</p>') + '</div>' +
        '<div class="card-body border-top"><div class="row g-3"><div class="col-md-7"><div class="subhead">What the job needs</div>' + (j.needs.length ? needChips(j) : '<span class="text-secondary">Nothing special</span>') + '</div>' +
        '<div class="col-md-5"><div class="subhead">Done well means</div><p class="mb-0">' + esc(j.success || 'Not given') + '</p></div></div></div>' +
        '<div class="card-body border-top"><div class="d-flex justify-content-between align-items-center"><div class="subhead mb-0">Applicants</div>' + (as.length ? '<a href="#/jobs/' + encodeURIComponent(j.id) + '/compare" class="small">Compare side by side ' + ic('arrow-right') + '</a>' : '') + '</div>' +
        (as.length ? as.map(function (a) {
          return '<a class="app-row" href="#/jobs/' + encodeURIComponent(j.id) + '/compare">' + kindAvatar(a.kind) + '<div class="flex-fill" style="min-width:0"><div class="name">' + esc(a.name) + '</div><div class="small text-secondary">' + kindLabel(a.kind) + (a.mine ? ' · your application' : '') + '</div></div>' + matchBar(j, a) + stageBadge(stage(a)) + '</a>';
        }).join('') : '<div class="text-secondary mt-2">No applications yet. Robot makers, machine suppliers and local services have 14 days to apply.</div>') +
        '<div class="small text-secondary mt-3">Robot maker? <a href="#/apply/' + encodeURIComponent(j.id) + '">Apply for this job</a></div></div></div>';
      $('#back-job').addEventListener('click', function () { S.backs[j.id] = (S.backs[j.id] || 0) + 1; save(); renderList(); renderDetail(); toast('Thanks. ' + asked(j) + ' people now need “' + esc(j.title) + '”.'); });
    }
    renderList(); renderDetail();
    if (sel && window.innerWidth >= 992) { var top = $('#detail').getBoundingClientRect().top; if (top < 0 || top > window.innerHeight * 0.6) $('#detail').scrollIntoView({block: 'start'}); }
    $('#q').addEventListener('input', function (e) { jobsUI.q = e.target.value; renderList(); });
    $('#sort').addEventListener('change', function (e) { jobsUI.sort = e.target.value; renderList(); });
    $$('[data-cat]').forEach(function (b) { b.addEventListener('click', function () { jobsUI.cat = b.getAttribute('data-cat'); $$('[data-cat]').forEach(function (x) { x.classList.toggle('on', x === b); }); renderList(); }); });
  };

  // Compare applicants side by side, run trials, decide.
  V.compare = function (id) {
    var j = job(id);
    if (!j) { view.innerHTML = '<div class="container-xl"><div class="empty"><p class="empty-title">Job not found</p><a href="#/jobs" class="btn">All jobs</a></div></div>'; return; }
    function render() {
      var as = apps(j), h = hiredApp(j);
      function cells(fn) { return as.map(function (a) { return '<td class="' + (h && h.id === a.id ? 'hired-col' : '') + '">' + fn(a) + '</td>'; }).join(''); }
      function trialCell(a) {
        if (!S.trials[a.id]) return stage(a) === 'trial' ? '<button type="button" class="btn btn-sm" data-run="' + a.id + '">' + ic('player-play') + 'Run trial</button>' : '<span class="text-secondary small">Not trialled</span>';
        var t = trial(j, a);
        return '<div class="trial-box"><div class="d-flex gap-3"><div><div class="big">' + t.days + '/5</div><div class="small text-secondary">days done</div></div><div><div class="big">' + t.hand + '</div><div class="small text-secondary">times a person took over</div></div></div>' +
          (t.no.length || t.part.length ? '<ul>' + t.no.map(function (k) { return '<li>Couldn’t: ' + esc(D.caps[k].label.toLowerCase()) + '</li>'; }).join('') + t.part.map(function (k) { return '<li>Struggled: ' + esc(D.caps[k].label.toLowerCase()) + '</li>'; }).join('') + '</ul>' : '<div class="small mt-1">No problems.</div>') + '</div>';
      }
      function decisionCell(a) {
        var s = stage(a), d = S.declines[a.id];
        var out = '<div class="mb-2">' + stageBadge(s) + (isExample(a) ? '<span class="example-tag">example</span>' : '') + '</div>';
        if (s === 'declined' && d) out += '<div class="d-flex flex-wrap gap-1 mb-2">' + d.reasons.map(function (r) { return '<span class="mini-tag">' + esc(reasonText(r)) + '</span>'; }).join('') + '</div>' + (d.note ? '<div class="small text-secondary mb-2">“' + esc(d.note) + '”</div>' : '');
        out += '<div class="btn-list">';
        if (s === 'applied') out += '<button type="button" class="btn btn-sm btn-primary" data-to="trial" data-app="' + a.id + '">' + ic('flask') + 'Invite to trial</button>';
        if (s === 'trial') out += '<button type="button" class="btn btn-sm btn-primary" data-to="hired" data-app="' + a.id + '">' + ic('trophy') + 'Hire</button>';
        if (s === 'applied' || s === 'trial') out += '<button type="button" class="btn btn-sm" data-to="declined" data-app="' + a.id + '">' + ic('ban') + 'Decline</button>';
        if (s === 'declined' || s === 'hired') out += '<button type="button" class="btn btn-sm btn-ghost-secondary" data-to="trial" data-app="' + a.id + '">' + ic('refresh') + 'Undo</button>';
        return out + '</div>';
      }
      function limitCell(a) { return esc(a.limit) + srcLine(a) + (a.avatar ? '<span class="src">See <a href="https://da-dawit.github.io/avatar-volunteers/">Avatar volunteers</a></span>' : ''); }
      function head(a) { return '<div class="d-flex gap-2 align-items-center mb-2">' + kindAvatar(a.kind, 'avatar-md') + '<div><div class="fw-bold">' + esc(a.name) + '</div><div class="small text-secondary fw-normal">' + kindLabel(a.kind) + (a.mine ? ' · yours' : '') + (a.maker ? ' · ' + esc(a.maker) : '') + '</div></div></div>' + matchBar(j, a); }
      var group = function (t) { return '<tr class="group"><td colspan="' + (as.length + 1) + '">' + t + '</td></tr>'; };
      var table = '<div class="card d-none d-md-block"><div class="table-responsive"><table class="table card-table compare"><thead><tr><th class="rowlabel"><span class="fw-normal text-secondary small">' + plural(as.length, 'applicant', 'applicants') + '</span></th>' +
        as.map(function (a) { return '<th class="' + (h && h.id === a.id ? 'hired-col' : '') + '">' + head(a) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        group('Can it do the job?') +
        j.needs.map(function (k) { return '<tr><td class="rowlabel">' + ic(D.caps[k].icon) + esc(D.caps[k].label) + '</td>' + cells(function (a) { return rateCell((a.rate || {})[k]); }) + '</tr>'; }).join('') +
        group('What it takes') +
        '<tr><td class="rowlabel">' + ic('user-check') + 'Person beside it</td>' + cells(function (a) { return esc(a.person); }) + '</tr>' +
        '<tr><td class="rowlabel">' + ic('battery-charging') + 'Runs for</td>' + cells(function (a) { return esc(a.charge); }) + '</tr>' +
        '<tr><td class="rowlabel">' + ic('coin') + 'Cost</td>' + cells(function (a) { return esc(a.cost); }) + '</tr>' +
        group('In their own words') +
        '<tr><td class="rowlabel">' + ic('thumb-up') + 'Best at</td>' + cells(function (a) { return esc(a.pitch); }) + '</tr>' +
        '<tr><td class="rowlabel">' + ic('alert-triangle') + 'Can’t do yet</td>' + cells(limitCell) + '</tr>' +
        group('Trial shift <span class="text-lowercase fw-normal">(simulated, example)</span>') +
        '<tr><td class="rowlabel">' + ic('flask') + '5-day trial</td>' + cells(trialCell) + '</tr>' +
        '<tr><td class="rowlabel">' + ic('clipboard-check') + 'Decision</td>' + cells(decisionCell) + '</tr>' +
        '</tbody></table></div></div>';
      var cards = '<div class="d-md-none">' + as.map(function (a) {
        function line(l, v) { return '<div class="rowline"><span>' + l + '</span><span>' + v + '</span></div>'; }
        return '<div class="card mb-3 ccard' + (h && h.id === a.id ? ' hired-col' : '') + '"><div class="card-body">' + head(a) + '</div>' +
          '<div class="card-body border-top"><div class="subhead">Can it do the job?</div>' + j.needs.map(function (k) { return line(ic(D.caps[k].icon) + ' ' + esc(D.caps[k].label), rateCell((a.rate || {})[k])); }).join('') + '</div>' +
          '<div class="card-body border-top"><div class="subhead">What it takes</div>' + line('Person beside it', esc(a.person)) + line('Runs for', esc(a.charge)) + line('Cost', esc(a.cost)) + '</div>' +
          '<div class="card-body border-top"><div class="subhead">Best at</div><p class="mb-3">' + esc(a.pitch) + '</p><div class="subhead">Can’t do yet</div><div>' + limitCell(a) + '</div></div>' +
          '<div class="card-body border-top"><div class="subhead">5-day trial (simulated)</div>' + trialCell(a) + '</div>' +
          '<div class="card-body border-top">' + decisionCell(a) + '</div></div>';
      }).join('') + '</div>';
      view.innerHTML = '<div class="container-xl">' +
        header('Who should get this job?', esc(j.title) + ' · ' + esc(j.place), '<a href="#/jobs">Jobs</a> / <a href="#/jobs/' + encodeURIComponent(j.id) + '">' + esc(j.title) + '</a>',
          '<a href="#/board" class="btn">' + ic('layout-kanban') + 'Hiring board</a>') +
        '<div class="card card-body mb-3"><div class="row g-3"><div class="col-md-7"><div class="subhead">Why this job exists</div>' + (j.ev ? quote(j.ev) : '<p class="mb-0">Posted on this device' + (j.helps ? '. It would help: ' + esc(j.helps) : '') + '.</p>') + '</div>' +
        '<div class="col-md-5"><div class="subhead">Done well means</div><p class="mb-3">' + esc(j.success || 'Not given') + '</p><div class="subhead">How to decide</div><p class="small text-secondary mb-0">Invite the best to a 5-day trial shift, then hire one. Anyone you decline is told why, and robot makers see every reason.</p></div></div></div>' +
        (as.length ? table + cards : '<div class="card"><div class="empty py-5"><p class="empty-title">No applicants yet</p><p class="empty-subtitle text-secondary">Robot makers, machine suppliers and local services have 14 days to apply.</p><a class="btn btn-primary" href="#/apply/' + encodeURIComponent(j.id) + '">' + ic('robot') + 'Apply with your robot</a></div></div>') +
        '</div>';
      $$('[data-run]').forEach(function (b) { b.addEventListener('click', function () { S.trials[b.getAttribute('data-run')] = true; save(); render(); }); });
      $$('[data-to]').forEach(function (b) {
        b.addEventListener('click', function () {
          var a = as.filter(function (x) { return x.id === b.getAttribute('data-app'); })[0];
          setStage(j, a, b.getAttribute('data-to'), render);
        });
      });
    }
    render();
  };

  // Hiring board: one row per job, one column per stage. Drag an applicant to move it.
  V.board = function () {
    var LANES = [['applied', 'Applied'], ['trial', 'Trial shift'], ['hired', 'Hired'], ['declined', 'Declined']];
    function find(id) { return allApps().filter(function (x) { return x.a.id === id; })[0]; }
    function chip(j, a) {
      var m = match(j, a), c = m.pct >= 0.8 ? 'hi' : m.pct >= 0.5 ? 'mid' : 'lo', d = S.declines[a.id];
      return '<a class="tcard" draggable="true" data-app="' + a.id + '" href="#/jobs/' + encodeURIComponent(j.id) + '/compare" title="' + esc(a.name) + ': ' + kindLabel(a.kind) + (d ? '. Declined: ' + esc(d.reasons.map(reasonText).join(', ')) : '') + '">' +
        kindAvatar(a.kind) + '<span style="min-width:0"><span class="name d-block">' + esc(a.name) + '</span>' + (a.mine ? '<span class="sub d-block">yours</span>' : '') + '</span>' +
        '<span class="score ' + c + '" title="Fully meets ' + m.yes + ' of ' + m.n + ' needs">' + m.yes + '/' + m.n + '</span></a>';
    }
    function render() {
      var js = jobs().slice().sort(function (a, b) { return (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || asked(b) - asked(a); });
      var all = allApps();
      view.innerHTML = '<div class="container-xl">' +
        header('Hiring board', 'Every applicant for every job, by stage. Click an applicant to compare and decide, or drag it to another stage.', '', '') +
        '<div class="pipe"><div class="pipe-head"><div>Job</div>' + LANES.map(function (l) { return '<div>' + l[1] + '<span class="n">' + all.filter(function (x) { return stage(x.a) === l[0]; }).length + '</span></div>'; }).join('') + '</div>' +
        js.map(function (j) {
          return '<div class="pipe-row"><div class="pipe-job"><a href="#/jobs/' + encodeURIComponent(j.id) + '/compare">' + esc(j.title) + '</a><div class="small">' + esc(j.area || j.place) + ' · ' + asked(j) + ' asked</div></div>' +
            LANES.map(function (l) {
              var here = apps(j).filter(function (a) { return stage(a) === l[0]; });
              return '<div class="lane" data-lane="' + l[0] + '" data-job="' + esc(j.id) + '"><span class="lane-label">' + l[1] + '</span>' + here.map(function (a) { return chip(j, a); }).join('') + '</div>';
            }).join('') + '</div>';
        }).join('') + '</div>' +
        '<div class="pipe-legend"><span>' + kindAvatar('robot') + ' Robot</span><span>' + kindAvatar('machine') + ' Simpler machine</span><span>' + kindAvatar('person') + ' Person</span><span><span class="score hi">3/3</span> needs fully met</span></div></div>';
      $$('.tcard').forEach(function (c) {
        c.addEventListener('dragstart', function (e) { c.classList.add('dragging'); e.dataTransfer.setData('text/plain', c.getAttribute('data-app')); e.dataTransfer.effectAllowed = 'move'; });
        c.addEventListener('dragend', function () { c.classList.remove('dragging'); $$('.lane').forEach(function (l) { l.classList.remove('drop'); }); });
      });
      $$('.lane').forEach(function (l) {
        l.addEventListener('dragover', function (e) { e.preventDefault(); l.classList.add('drop'); });
        l.addEventListener('dragleave', function () { l.classList.remove('drop'); });
        l.addEventListener('drop', function (e) {
          e.preventDefault(); l.classList.remove('drop');
          var x = find(e.dataTransfer.getData('text/plain')); if (!x) return;
          if (x.j.id !== l.getAttribute('data-job')) { toast('Applicants can only move within their own job.'); return; }
          var to = l.getAttribute('data-lane'); if (to === stage(x.a)) return;
          if (to === 'hired' && stage(x.a) === 'applied') { toast('Invite ' + esc(x.a.name) + ' to a trial shift before hiring.'); return; }
          setStage(x.j, x.a, to, render);
        });
      });
    }
    render();
  };

  // Post a job: a short wizard with a live preview.
  V.post = function () {
    var d = S.draft || {needs: [], times: []}, step = 0;
    var STEPS = ['The job', 'Where and when', 'What makes it hard', 'Done well'];
    var EXAMPLES = ['Carry shopping up the stairs for older residents', 'Help people find the right bus at the interchange', 'Watch the crossing outside the primary school'];
    function preview() {
      var j = {title: d.title || 'Your job title', place: (d.place ? d.place + ', ' : '') + (d.district || 'District'), when: [d.times.join(', '), d.often].filter(Boolean).join(' · ') || 'When', needs: d.needs, cat: d.cat || 'people'};
      var c = D.cats[j.cat];
      return '<div class="preview-label">Preview</div><div class="card"><div class="job-item" style="border-left-color:transparent"><div class="d-flex gap-3"><span class="avatar cat-avatar">' + ic(c.icon) + '</span><div class="flex-fill">' +
        '<div class="d-flex justify-content-between gap-2"><div class="title">' + esc(j.title) + '</div><span class="badge badge-stage st-open">Open</span></div><div class="meta">' + esc(j.place) + ' · ' + esc(j.when) + '</div>' +
        '<div class="foot"><span class="need-icons">' + j.needs.map(function (k) { return '<span title="' + esc(D.caps[k].label) + '">' + ic(D.caps[k].icon) + '</span>'; }).join('') + '</span><span class="ms-auto">' + ic('users') + ' 1 asked</span><span>' + ic('briefcase') + ' 0 applied</span></div></div></div></div>' +
        (d.needs.length ? '<div class="card-body border-top"><div class="subhead">What the job needs</div>' + needChips({needs: d.needs}) + '</div>' : '') +
        (d.success ? '<div class="card-body border-top"><div class="subhead">Done well means</div><p class="mb-0">' + esc(d.success) + '</p></div>' : '') + '</div>' +
        '<p class="small text-secondary mt-3">Robots, simpler machines and people can all apply. Applicants are rated on each thing that makes the job hard.</p>';
    }
    function body() {
      if (step === 0) return '<label class="form-label" for="ptitle">What job needs doing?</label><input class="form-control form-control-lg" id="ptitle" value="' + esc(d.title || '') + '" placeholder="Describe the job, not the robot">' +
        '<div class="mt-2 small text-secondary">Or start from an example:</div><div class="chip-row mt-1">' + EXAMPLES.map(function (x) { return '<button type="button" class="chip" data-ex="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
        '<div class="form-label mt-4">Type of work</div><div class="pick">' + Object.keys(D.cats).map(function (k) { return '<label><input type="radio" name="pcat" value="' + k + '"' + (d.cat === k ? ' checked' : '') + '><span>' + ic(D.cats[k].icon) + esc(D.cats[k].label) + '</span></label>'; }).join('') + '</div>';
      if (step === 1) return '<div class="row g-3"><div class="col-sm-5"><label class="form-label" for="pdistrict">District</label><select class="form-select" id="pdistrict"><option value="">Choose</option>' + D.districts.map(function (x) { return '<option' + (d.district === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
        '<div class="col-sm-7"><label class="form-label" for="pplace">Place</label><input class="form-control" id="pplace" value="' + esc(d.place || '') + '" placeholder="For example, Hubei old village, building 12"></div></div>' +
        '<div class="form-label mt-4">When?</div><div class="pick">' + ['Early morning', 'Daytime', 'Evening', 'Overnight'].map(function (x) { return '<label><input type="checkbox" name="ptime" value="' + x + '"' + (d.times.indexOf(x) >= 0 ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div>' +
        '<div class="form-label mt-4">How often?</div><div class="pick">' + ['Every day', 'Weekdays', 'Weekends', 'Once'].map(function (x) { return '<label><input type="radio" name="poften" value="' + x + '"' + (d.often === x ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div>';
      if (step === 2) return '<div class="form-label">What makes this job hard?</div><p class="small text-secondary">Every applicant is rated on these. Pick all that apply.</p><div class="pick">' +
        Object.keys(D.caps).map(function (k) { return '<label><input type="checkbox" name="pneed" value="' + k + '"' + (d.needs.indexOf(k) >= 0 ? ' checked' : '') + '><span>' + ic(D.caps[k].icon) + esc(D.caps[k].label) + '</span></label>'; }).join('') + '</div>';
      return '<label class="form-label" for="psuccess">How will you know it’s done well?</label><textarea class="form-control" id="psuccess" rows="3" placeholder="For example: they get their shopping home by noon, nothing dropped.">' + esc(d.success || '') + '</textarea>' +
        '<label class="form-label mt-4" for="phelps">Who would it help? <span class="text-secondary fw-normal">(optional)</span></label><input class="form-control" id="phelps" value="' + esc(d.helps || '') + '" placeholder="For example, older people on the sixth floor with no lift">';
    }
    function read() {
      var e = [];
      if (step === 0) { d.title = $('#ptitle').value.trim(); var c = $('input[name=pcat]:checked'); d.cat = c ? c.value : d.cat; if (!d.title) e.push(['#ptitle', 'Enter the job that needs doing']); if (!d.cat) e.push(['.pick', 'Choose the type of work']); }
      if (step === 1) { d.district = $('#pdistrict').value; d.place = $('#pplace').value.trim(); d.times = $$('input[name=ptime]:checked').map(function (i) { return i.value; }); var o = $('input[name=poften]:checked'); d.often = o ? o.value : ''; if (!d.district) e.push(['#pdistrict', 'Choose the district']); if (!d.place) e.push(['#pplace', 'Enter the place']); if (!d.times.length || !d.often) e.push(['.pick', 'Choose when and how often']); }
      if (step === 2) { d.needs = $$('input[name=pneed]:checked').map(function (i) { return i.value; }); }
      if (step === 3) { d.success = $('#psuccess').value.trim(); d.helps = $('#phelps').value.trim(); if (!d.success) e.push(['#psuccess', 'Say what done well looks like']); }
      S.draft = d; save(); return e;
    }
    function render() {
      view.innerHTML = '<div class="container-xl">' + header('Post a job', 'Describe a job that needs doing in a public place. Robots, simpler machines and people can all apply, and you choose.', '<a href="#/jobs">Jobs</a> / Post a job', '') +
        '<div class="row g-4"><div class="col-lg-7"><div class="card"><div class="card-body p-4"><ol class="steps-h p-0">' + STEPS.map(function (s, i) { return '<li class="' + (i < step ? 'done' : i === step ? 'now' : '') + '"' + (i === step ? ' aria-current="step"' : '') + '><span class="lbl">' + s + '</span></li>'; }).join('') + '</ol>' +
        '<form id="pform" novalidate><div id="perr"></div>' + body() + '<div class="d-flex justify-content-between mt-4 pt-3 border-top">' + (step ? '<button type="button" class="btn" id="pback">' + ic('arrow-left') + 'Back</button>' : '<span></span>') +
        '<button type="submit" class="btn btn-primary">' + (step < 3 ? 'Continue ' + ic('arrow-right', 'ms-1 me-0') : ic('send') + 'Post job') + '</button></div></form></div></div></div>' +
        '<div class="col-lg-5"><div class="detail-sticky" id="pprev">' + preview() + '</div></div></div></div>';
      var f = $('#pform');
      f.addEventListener('input', function (e) { var x = e.target.closest('.is-err'); if (x) x.classList.remove('is-err'); read(); $('#pprev').innerHTML = preview(); });
      f.addEventListener('change', function () { read(); $('#pprev').innerHTML = preview(); });
      $$('[data-ex]').forEach(function (b) { b.addEventListener('click', function () { $('#ptitle').value = b.getAttribute('data-ex'); read(); $('#pprev').innerHTML = preview(); }); });
      if ($('#pback')) $('#pback').addEventListener('click', function () { read(); step--; render(); });
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var e = read();
        $$('.is-err', f).forEach(function (x) { x.classList.remove('is-err'); });
        if (e.length) {
          $('#perr').innerHTML = '<div class="alert alert-danger" role="alert">' + e.map(function (x) { return esc(x[1]); }).join('<br>') + '</div>';
          e.forEach(function (x) { var el = $(x[0], f); if (el) el.classList.add('is-err'); });
          var first = $(e[0][0], f); if (first && first.focus) first.focus(); return;
        }
        if (step < 3) { step++; render(); var inp = $('input, select, textarea', $('#pform')); if (inp) inp.focus(); return; }
        S.n += 1;
        var j = {id: 'p' + Date.now(), ref: 'HR-' + String(107 + S.n).padStart(4, '0'), cat: d.cat, title: d.title.charAt(0).toUpperCase() + d.title.slice(1), area: d.district, place: d.place + ', ' + d.district,
          when: [d.times.join(', '), d.often].filter(Boolean).join(' · '), needs: d.needs, success: d.success, helps: d.helps, apps: [], posted: today(), mine: true};
        S.posted.unshift(j); S.draft = null; save();
        view.innerHTML = '<div class="container-xl"><div class="row justify-content-center"><div class="col-lg-7"><div class="card"><div class="card-body p-5">' +
          '<div class="done-icon">' + ic('check') + '</div><h1 class="page-title-lg">Your job is live</h1><p class="page-lede">' + esc(j.title) + ' · reference <b>' + esc(j.ref) + '</b></p>' +
          '<ul class="next-steps"><li><span class="dot">1</span><div><b>Neighbours back it.</b><div class="text-secondary">The more people need it, the higher it shows for robot makers.</div></div></li>' +
          '<li><span class="dot">2</span><div><b>Makers, suppliers and local services apply for 14 days.</b><div class="text-secondary">Each is rated on: ' + (j.needs.length ? j.needs.map(function (k) { return esc(D.caps[k].label.toLowerCase()); }).join(', ') : 'the job itself') + '.</div></div></li>' +
          '<li><span class="dot">3</span><div><b>The best ones work a 5-day trial shift.</b><div class="text-secondary">You see how often a person had to take over.</div></div></li>' +
          '<li><span class="dot">4</span><div><b>You choose.</b><div class="text-secondary">Everyone you don’t choose is told why.</div></div></li></ul>' +
          '<div class="btn-list mt-4"><a class="btn btn-primary" href="#/jobs/' + encodeURIComponent(j.id) + '">See your job</a><a class="btn" href="#/apply/' + encodeURIComponent(j.id) + '">Try applying as a robot maker</a></div></div></div></div></div></div>';
      });
    }
    render();
  };

  // Robot makers: what residents need, and why robots lose.
  V.makers = function () {
    var js = D.jobs.slice().sort(function (a, b) { return asked(b) - asked(a); });
    var maxAsk = Math.max.apply(null, js.map(asked));
    var capCount = {}; jobs().forEach(function (j) { j.needs.forEach(function (k) { capCount[k] = (capCount[k] || 0) + 1; }); });
    var caps = Object.keys(capCount).sort(function (a, b) { return capCount[b] - capCount[a]; });
    var robots = allApps().filter(function (x) { return x.a.kind === 'robot'; });
    var declined = robots.filter(function (x) { return stage(x.a) === 'declined' && S.declines[x.a.id]; });
    var tally = {}; declined.forEach(function (x) { S.declines[x.a.id].reasons.forEach(function (r) { tally[r] = (tally[r] || 0) + 1; }); });
    var rs = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; });
    var maxR = Math.max.apply(null, rs.map(function (r) { return tally[r]; }).concat([1]));
    var maxC = Math.max.apply(null, R.codes.map(function (c) { return c.n; }));
    var mine = allApps().filter(function (x) { return x.a.mine; });
    function bar(lbl, n, max, brand) { return '<div class="hbar"><div class="lbl">' + lbl + '</div><div class="num">' + n + '</div><div class="track"><div class="fill' + (brand ? ' brand' : '') + '" style="width:' + (100 * n / max) + '%"></div></div></div>'; }
    view.innerHTML = '<div class="container-xl">' +
      header('What residents need from robots', 'Build for these jobs, not for the stage. This page is built from ' + R.total + ' public comments and every decision made on Hire-a-Robot.', '', '<a class="btn btn-primary" href="#/apply">' + ic('robot') + 'Apply with your robot</a>') +
      '<div class="row g-4">' +
      '<div class="col-lg-6"><div class="card h-100"><div class="card-header"><h2 class="card-title">' + ic('users') + ' Jobs people ask for most</h2></div><div class="card-body">' +
      js.map(function (j) { return bar('<a href="#/jobs/' + encodeURIComponent(j.id) + '">' + esc(j.title) + '</a>', asked(j), maxAsk, true); }).join('') +
      '<p class="small text-secondary mt-2 mb-0">Public comments asking for each job, plus people who backed it here.</p></div></div></div>' +
      '<div class="col-lg-6"><div class="card h-100"><div class="card-header"><h2 class="card-title">' + ic('message-2') + ' What ' + R.total + ' people said about public robots</h2></div><div class="card-body">' +
      R.codes.map(function (c) { return bar(esc(c.label), c.n, maxC); }).join('') +
      '<details class="asked"><summary>' + ic('quote') + 'Read examples</summary>' + R.codes.slice(0, 5).map(function (c) { return quote(c.eg, true); }).join('') + '</details>' +
      '<p class="small text-secondary mt-3 mb-0">106 online comments and 50 interview quotes, 2016 to 2026, coded by hand. One comment can say more than one thing. Not a representative sample.</p></div></div></div>' +
      '<div class="col-lg-6"><div class="card h-100"><div class="card-header"><h2 class="card-title">' + ic('ban') + ' Why robots were declined</h2></div><div class="card-body">' +
      (rs.length ? rs.map(function (r) { return bar(esc(reasonText(r)), tally[r], maxR, true); }).join('') +
        '<div class="subhead mt-4">Latest decisions</div>' + declined.slice(0, 4).map(function (x) { var d = S.declines[x.a.id]; return '<div class="quote-s"><div class="d-flex gap-2 align-items-center">' + kindAvatar('robot') + '<div><b>' + esc(x.a.name) + '</b>' + (isExample(x.a) ? '<span class="example-tag">example</span>' : '') + '<div class="small text-secondary">' + esc(x.j.title) + '</div></div></div>' + (d.note ? '<p class="mt-2 mb-0">“' + esc(d.note) + '”</p>' : '') + '</div>'; }).join('')
        : '<div class="empty py-4"><p class="empty-title">No robots declined yet</p><p class="empty-subtitle text-secondary">When residents decline a robot, their reasons appear here.</p></div>') +
      '</div></div></div>' +
      '<div class="col-lg-6"><div class="card h-100"><div class="card-header"><h2 class="card-title">' + ic('target') + ' What those jobs need</h2></div><div class="card-body">' +
      caps.map(function (k) { return bar(ic(D.caps[k].icon) + ' ' + esc(D.caps[k].label), capCount[k], jobs().length); }).join('') +
      '<p class="small text-secondary mt-2 mb-0">Number of jobs that need each ability, out of ' + jobs().length + '.</p></div></div></div>' +
      (mine.length ? '<div class="col-12"><div class="card"><div class="card-header"><h2 class="card-title">Your applications</h2></div><div class="table-responsive"><table class="table card-table table-vcenter"><thead><tr><th>Robot</th><th>Job</th><th>Match</th><th>Stage</th><th></th></tr></thead><tbody>' +
        mine.map(function (x) { var d = S.declines[x.a.id]; return '<tr><td><b>' + esc(x.a.name) + '</b></td><td>' + esc(x.j.title) + '</td><td>' + matchBar(x.j, x.a) + '</td><td>' + stageBadge(stage(x.a)) + (d ? '<div class="small text-secondary mt-1">' + d.reasons.map(reasonText).map(esc).join(', ') + '</div>' : '') + '</td><td><a href="#/jobs/' + encodeURIComponent(x.j.id) + '/compare">Compare</a></td></tr>'; }).join('') +
        '</tbody></table></div></div></div>' : '') +
      '</div></div>';
  };

  // Apply with your robot: honest ratings, live CV preview.
  V.apply = function (jobId) {
    var open = jobs().filter(function (j) { return !hiredApp(j); });
    var d = {job: jobId && job(jobId) ? jobId : '', rate: {}, kind: 'Humanoid'};
    function cv() {
      var j = job(d.job);
      var a = {name: d.name || 'Your robot', kind: 'robot', rate: d.rate, person: d.person || 'Not said', charge: d.charge ? d.charge + ' hours' : 'Not said', cost: d.cost || 'Not said'};
      return '<div class="preview-label">Your robot’s CV, as residents will see it</div><div class="card"><div class="card-body"><div class="d-flex gap-3 align-items-center">' + kindAvatar('robot', 'avatar-md') + '<div><div class="fw-bold">' + esc(a.name) + '</div><div class="small text-secondary">' + esc(d.kind) + (d.maker ? ' · ' + esc(d.maker) : '') + '</div></div></div>' +
        (j ? '<div class="mt-3">' + matchBar(j, a) + '</div><div class="mt-3">' + j.needs.map(function (k) { return '<div class="d-flex justify-content-between align-items-center py-1"><span>' + ic(D.caps[k].icon) + ' ' + esc(D.caps[k].label) + '</span>' + rateCell(d.rate[k]) + '</div>'; }).join('') + '</div>' : '<p class="text-secondary mt-3 mb-0">Choose a job to see how your robot matches it.</p>') + '</div>' +
        '<div class="card-body border-top small"><div class="d-flex justify-content-between"><span class="text-secondary">Person beside it</span><span>' + esc(a.person) + '</span></div><div class="d-flex justify-content-between mt-1"><span class="text-secondary">Runs for</span><span>' + esc(a.charge) + '</span></div><div class="d-flex justify-content-between mt-1"><span class="text-secondary">Cost</span><span>' + esc(a.cost) + '</span></div></div>' +
        (j ? '<div class="card-body border-top small text-secondary">' + (apps(j).length ? 'Up against ' + apps(j).map(function (b) { return esc(b.name); }).join(', ') + '.' : 'No other applicants yet.') + '</div>' : '') + '</div>';
    }
    function needsBlock() {
      var j = job(d.job);
      if (!j) return '<p class="text-secondary mb-0">Choose a job first.</p>';
      if (!j.needs.length) return '<p class="text-secondary mb-0">This job has no special needs.</p>';
      return j.needs.map(function (k) {
        return '<div class="cap-row"><span>' + ic(D.caps[k].icon) + ' ' + esc(D.caps[k].label) + '</span><div class="seg" role="radiogroup" aria-label="' + esc(D.caps[k].label) + '">' +
          [['yes', 'Yes', 'y'], ['partly', 'Partly', 'p'], ['no', 'No', 'n']].map(function (o) { return '<label><input type="radio" name="r-' + k + '" value="' + o[0] + '"' + (d.rate[k] === o[0] ? ' checked' : '') + '><span class="' + o[2] + '">' + o[1] + '</span></label>'; }).join('') + '</div></div>';
      }).join('');
    }
    view.innerHTML = '<div class="container-xl">' + header('Apply with your robot', 'Residents compare your robot with simpler machines and people, then trial the best for 5 days. Hidden limits show up in the trial, so be honest.', '<a href="#/makers">For robot makers</a> / Apply', '') +
      '<div class="row g-4"><div class="col-lg-7"><form id="aform" novalidate><div id="aerr"></div>' +
      '<div class="card mb-3"><div class="card-header"><h2 class="card-title">1. The job</h2></div><div class="card-body"><label class="form-label" for="ajob">Which job are you applying for?</label><select class="form-select" id="ajob"><option value="">Choose a job</option>' +
      open.map(function (j) { return '<option value="' + esc(j.id) + '"' + (d.job === j.id ? ' selected' : '') + '>' + esc(j.title) + ' (' + esc(j.place) + ')</option>'; }).join('') + '</select></div></div>' +
      '<div class="card mb-3"><div class="card-header"><h2 class="card-title">2. Your robot</h2></div><div class="card-body"><div class="row g-3"><div class="col-sm-6"><label class="form-label" for="aname">Robot name</label><input class="form-control" id="aname" placeholder="For example, StairMate S2"></div>' +
      '<div class="col-sm-6"><label class="form-label" for="amaker">Made by</label><input class="form-control" id="amaker" placeholder="Company or team"></div></div>' +
      '<div class="form-label mt-3">Type</div><div class="pick">' + ['Humanoid', 'Wheeled', 'Fixed', 'Other'].map(function (x) { return '<label><input type="radio" name="akind" value="' + x + '"' + (x === 'Humanoid' ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div></div></div>' +
      '<div class="card mb-3"><div class="card-header"><h2 class="card-title">3. Can it do what the job needs?</h2></div><div class="card-body" id="aneeds">' + needsBlock() + '</div></div>' +
      '<div class="card mb-3"><div class="card-header"><h2 class="card-title">4. What it takes</h2></div><div class="card-body">' +
      '<div class="form-label">Does a person need to stand beside it or control it?</div><div class="pick">' + ['No one', 'Staff on site', 'A remote operator', 'An avatar volunteer, from home'].map(function (x) { return '<label><input type="radio" name="aperson" value="' + x + '"><span>' + x + '</span></label>'; }).join('') + '</div>' +
      '<div class="small text-secondary mt-1">Many public robots today are controlled by someone nearby. An <a href="https://da-dawit.github.io/avatar-volunteers/">avatar volunteer</a> can take over from home.</div>' +
      '<div class="row g-3 mt-1"><div class="col-sm-5"><label class="form-label" for="acharge">Hours between charges</label><input class="form-control" id="acharge" inputmode="decimal" placeholder="For example, 4"></div>' +
      '<div class="col-sm-7"><div class="form-label">Cost to run</div><div class="pick">' + ['Low', 'Medium', 'High'].map(function (x) { return '<label><input type="radio" name="acost" value="' + x + '"><span>' + x + '</span></label>'; }).join('') + '</div></div></div>' +
      '<label class="form-label mt-3" for="apitch">What is it best at?</label><input class="form-control" id="apitch" placeholder="One sentence">' +
      '<label class="form-label mt-3" for="alimit">What can’t it do yet?</label><textarea class="form-control" id="alimit" rows="2" placeholder="Residents trust honest answers"></textarea></div></div>' +
      '<div class="d-flex justify-content-end"><button type="submit" class="btn btn-primary btn-lg">' + ic('send') + 'Send application</button></div></form></div>' +
      '<div class="col-lg-5"><div class="detail-sticky" id="acv">' + cv() + '</div></div></div></div>';
    var f = $('#aform');
    function read() {
      d.job = $('#ajob').value; d.name = $('#aname').value.trim(); d.maker = $('#amaker').value.trim();
      var k = $('input[name=akind]:checked'); d.kind = k ? k.value : '';
      var j = job(d.job); if (j) j.needs.forEach(function (n) { var r = $('input[name="r-' + n + '"]:checked'); if (r) d.rate[n] = r.value; });
      var p = $('input[name=aperson]:checked'); d.person = p ? p.value : '';
      var c = $('input[name=acost]:checked'); d.cost = c ? c.value : '';
      d.charge = $('#acharge').value.trim(); d.pitch = $('#apitch').value.trim(); d.limit = $('#alimit').value.trim();
      $('#acv').innerHTML = cv();
    }
    f.addEventListener('input', function (e) { var x = e.target.closest('.is-err'); if (x) x.classList.remove('is-err'); read(); }); f.addEventListener('change', function (e) { if (e.target.id === 'ajob') { d.rate = {}; read(); $('#aneeds').innerHTML = needsBlock(); } read(); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); read();
      var j = job(d.job), e = [];
      if (!j) e.push(['#ajob', 'Choose a job']);
      if (!d.name) e.push(['#aname', 'Enter the robot’s name']);
      if (!d.maker) e.push(['#amaker', 'Enter who made it']);
      if (j && j.needs.some(function (n) { return !d.rate[n]; })) e.push(['#aneeds', 'Rate your robot on every need of the job']);
      if (!d.person) e.push(['input[name=aperson]', 'Say whether a person needs to stand beside it']);
      if (!d.limit) e.push(['#alimit', 'Say what it can’t do yet']);
      $$('.is-err', f).forEach(function (x) { x.classList.remove('is-err'); });
      if (e.length) {
        $('#aerr').innerHTML = '<div class="alert alert-danger" role="alert"><b>Check your application</b><ul class="mb-0 mt-1">' + e.map(function (x) { return '<li>' + esc(x[1]) + '</li>'; }).join('') + '</ul></div>';
        e.forEach(function (x) { var el = $(x[0], f); if (el) el.classList.add('is-err'); });
        $('#aerr').scrollIntoView({block: 'center'}); return;
      }
      S.n += 1;
      var a = {id: 'mine-' + Date.now(), name: d.name, maker: d.maker, kind: 'robot', rate: d.rate, person: d.person, charge: d.charge ? d.charge + ' hours' : 'Not said', cost: d.cost || 'Not said', pitch: d.pitch || '', limit: d.limit, mine: true};
      (S.extra[j.id] = S.extra[j.id] || []).push(a); save();
      var m = match(j, a);
      view.innerHTML = '<div class="container-xl"><div class="row justify-content-center"><div class="col-lg-7"><div class="card"><div class="card-body p-5">' +
        '<div class="done-icon">' + ic('check') + '</div><h1 class="page-title-lg">Application sent</h1><p class="page-lede">' + esc(a.name) + ' for “' + esc(j.title) + '”. It fully meets ' + m.yes + ' of ' + m.n + ' needs.</p>' +
        '<ul class="next-steps"><li><span class="dot">1</span><div><b>Residents compare it with ' + plural(apps(j).length - 1, 'other applicant', 'other applicants') + '.</b></div></li><li><span class="dot">2</span><div><b>If it’s shortlisted, it works a 5-day trial shift.</b></div></li><li><span class="dot">3</span><div><b>Whatever they decide, you get their reasons.</b></div></li></ul>' +
        '<div class="btn-list mt-4"><a class="btn btn-primary" href="#/jobs/' + encodeURIComponent(j.id) + '/compare">See it next to the others</a><a class="btn" href="#/makers">Back to For robot makers</a></div></div></div></div></div></div>';
    });
  };

  V.about = function () {
    view.innerHTML = '<div class="container-xl"><div class="row g-4"><div class="col-lg-8">' +
      header('Why Hire-a-Robot', 'Shenzhen’s public robots are usually placed by a district or a company: for a launch, a quota or a photo. Nobody asks the people who use the place what job needs doing.', '', '') +
      '<div class="card mb-4"><div class="card-body">' + quote('i34') + '<p class="mt-3 mb-0">So robots direct traffic at junctions that already have traffic lights, while the jobs people ask for go unfilled. In ' + R.total + ' public comments and interview quotes we read, ' + R.p1 + ' said the robot was doing a job nobody needed, or one a simpler machine or a person did better.</p></div></div>' +
      '<h2 class="h2 mb-3">How it works</h2><div class="card mb-4"><div class="card-body how">' +
      [['briefcase', 'Residents post the job', 'Not the robot. Where, when, what makes it hard, and what done well means.'],
       ['users', 'Neighbours back it', 'Jobs that many people need rise to the top, and makers see them first.'],
       ['robot', 'Anyone can apply', 'Robots, simpler machines and people, each rated honestly on what the job needs.'],
       ['flask', 'The best work a trial shift', 'Five days on the real job. You see how often a person had to take over.'],
       ['clipboard-check', 'Residents choose, and say why', 'Every declined robot gets reasons. Makers see them all, so they build for real jobs.']].map(function (s, i) {
        return '<div class="how-step"><span class="avatar cat-avatar">' + ic(s[0]) + '</span><div><b>' + (i + 1) + '. ' + s[1] + '</b><div class="text-secondary">' + s[2] + '</div></div></div>';
      }).join('') + '</div></div>' +
      '<h2 class="h2 mb-3">What is real</h2><div class="card mb-4"><div class="card-body"><ul class="mb-0">' +
      '<li><b>Real:</b> every quote and its source link, the ' + R.total + ' comments and their counts, and the idea behind each job.</li>' +
      '<li><b>Examples:</b> the job details, applicants, ratings, costs, trial results and the decisions marked “example”.</li>' +
      '<li><b>Your data:</b> stays in this browser. “Reset demo” at the bottom clears it.</li></ul></div></div>' +
      '<h2 class="h2 mb-3">Built with</h2><p><a href="https://github.com/tabler/tabler">Tabler</a> and <a href="https://tabler.io/icons">Tabler Icons</a> (MIT licence). Comments were translated into English, with usernames removed; key phrases were found with KeyBERT and Sentence-BERT. <a href="https://github.com/da-dawit/hire-a-robot">Code on GitHub</a>.</p>' +
      '</div><div class="col-lg-4"><div class="card detail-sticky"><div class="card-body"><div class="subhead">The other half</div><h3>Avatar volunteers</h3><p class="text-secondary">Public robots also fail at the unexpected. Volunteers at home take over when a robot gets stuck, and every take-over teaches it.</p><a href="https://da-dawit.github.io/avatar-volunteers/" class="btn w-100">Open Avatar volunteers ' + ic('external-link', 'ms-1 me-0') + '</a></div></div></div></div></div>';
  };

  // ---------- router ----------
  function route() {
    var h = location.hash.replace(/^#\/?/, '').split('/');
    var nav = h[0] || 'jobs';
    if (h[0] === 'jobs' && h[2] === 'compare') V.compare(decodeURIComponent(h[1]));
    else if (h[0] === 'jobs' || !h[0]) V.jobs(h[1] ? decodeURIComponent(h[1]) : null);
    else if (h[0] === 'apply') { nav = 'makers'; V.apply(h[1] ? decodeURIComponent(h[1]) : null); }
    else if (V[h[0]]) V[h[0]]();
    else V.jobs(null);
    if (nav === 'post') nav = '';
    $$('.site-nav .nav-item').forEach(function (li) { li.classList.toggle('active', li.getAttribute('data-nav') === (h[0] === 'jobs' || !h[0] ? 'jobs' : nav)); });
    var menu = $('#nav-menu'); if (menu) menu.classList.remove('show');
    var t = $('h1', view); document.title = (t ? t.textContent + ' · ' : '') + 'Hire-a-Robot';
    if (!(h[0] === 'jobs' && h[1] && !h[2] && window.innerWidth >= 992)) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  fillIcons(document);
  $('.navbar-toggler').addEventListener('click', function () { var m = $('#nav-menu'); m.classList.toggle('show'); this.setAttribute('aria-expanded', m.classList.contains('show')); });
  $$('[data-reset]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); if (confirm('Reset the demo? This clears everything you did on this device.')) { localStorage.removeItem(KEY); S = fresh(); location.hash = '#/jobs'; route(); toast('Demo reset.'); } }); });
  route();
})();
