/* ============================================================
   /beta-thanks/: the report form and the list of top helpers.
   ------------------------------------------------------------
   Both talk to Khayt Cloud:
     POST https://cloud.khaytapp.com/v1/feedback            a report
     GET  https://cloud.khaytapp.com/v1/beta-thanks/helpers  names + points
   The form is checked by Cloudflare Turnstile, loaded only on this page (the
   CSP lets challenges.cloudflare.com in here and nowhere else; scripts/csp.js).

   Every word the script shows is already on the page, in that page's
   language, as a hidden [data-msg] element (translated by
   scripts/make-ar-pages.js like the rest of the page), so this file holds no
   text of its own.
   ============================================================ */
(function () {
  'use strict';

  var API = 'https://cloud.khaytapp.com/v1';
  // Cloudflare Turnstile's public site key for khaytapp.com (not a secret).
  var SITE_KEY = '0x4AAAAAAGz3ktUOGIV00N4K';
  var TOP = 5;

  // site.js has set <html lang> by now (it runs first), on every copy.
  var lang = document.documentElement.lang || 'en';

  function msg(name) {
    // The English page switches to Arabic in place, so read the shown block.
    var el = document.querySelector('[data-msg="' + name + '"]');
    return el ? el.textContent : '';
  }

  // ---------- Leaderboard ----------
  var rows = document.getElementById('gwRows');
  var lbStatus = document.getElementById('gwLbStatus');
  var lbWhen = document.getElementById('gwLbWhen');

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    try {
      return new Intl.DateTimeFormat(document.documentElement.lang || 'en', { dateStyle: 'long', timeZone: 'Asia/Riyadh' }).format(d);
    } catch (e) { return d.toISOString().slice(0, 10); }
  }

  function cell(tag, text, cls) {
    var c = document.createElement(tag);
    if (cls) c.className = cls;
    c.textContent = text;
    return c;
  }

  function showBoard(data) {
    var list = (data && (data.entries || data.leaderboard)) || [];
    rows.textContent = '';
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      var rank = e.rank || i + 1;
      var tr = document.createElement('tr');
      if (rank <= TOP) tr.className = 'gw-win';
      tr.appendChild(cell('td', String(rank).padStart(2, '0'), 'gw-rank'));
      var h = cell('td', '', 'gw-handle');
      var b = document.createElement('bdi');
      b.textContent = String(e.handle || '');
      h.appendChild(b);
      tr.appendChild(h);
      tr.appendChild(cell('td', String(e.points || 0), 'gw-pts'));
      rows.appendChild(tr);
      if (rank === TOP && i < list.length - 1) {
        var cut = document.createElement('tr');
        cut.className = 'gw-cut';
        var td = cell('td', msg('top'));
        td.colSpan = 3;
        cut.appendChild(td);
        rows.appendChild(cut);
      }
    }
    lbStatus.textContent = list.length ? '' : msg('empty');
    lbStatus.hidden = !!list.length;
    var closes = data && data.closesAt;
    if (closes) {
      var past = new Date(closes) <= new Date();
      lbWhen.textContent = msg(past ? 'ended' : 'closes').replace('{date}', fmtDate(closes));
    }
  }

  function loadBoard() {
    if (!window.fetch || !rows) return;
    fetch(API + '/beta-thanks/helpers', { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(showBoard)
      .catch(function () { lbStatus.textContent = msg('lbfail'); lbStatus.hidden = false; });
  }

  // ---------- Turnstile ----------
  var widget = null;
  function loadTurnstile() {
    var box = document.getElementById('gwTurnstile');
    if (!box || !SITE_KEY) return;
    window.gwTurnstileReady = function () {
      widget = window.turnstile.render(box, {
        sitekey: SITE_KEY,
        language: lang === 'pt-BR' ? 'pt-br' : lang === 'zh-Hans' ? 'zh-cn' : lang,
        theme: 'auto',
        action: 'beta-thanks-report'
      });
    };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=gwTurnstileReady';
    s.async = true;
    document.head.appendChild(s);
  }

  // ---------- The form ----------
  var form = document.getElementById('gwForm');
  var status = document.getElementById('gwStatus');
  var send = document.getElementById('gwSend');
  var MAX_SHOT = 2 * 1024 * 1024;   // the cloud's limit: 2 MiB

  function say(name, ok) {
    status.textContent = msg(name);
    status.className = 'gw-status' + (ok ? ' ok' : name === 'sending' ? '' : ' bad');
    status.hidden = false;
  }

  // Khayt Cloud's error reasons (khayt-cloud src/feedback.js), onto the
  // page's messages. "closed" means the form is not taking reports: the
  // server is not ready yet, or the list froze over 90 days ago. origin,
  // bad-body and bad-type are the page's own fault, so the generic message.
  var ERRORS = {
    invalid: 'invalid', turnstile: 'check', screenshot_too_large: 'big', screenshot_type: 'type',
    rate_limited: 'rate', closed: 'shut', 'handle-taken': 'taken', 'email-has-handle': 'hasHandle'
  };

  function submit(ev) {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    var shot = form.elements.screenshot.files[0];
    if (shot && shot.size > MAX_SHOT) return say('big');
    if (shot && !/^image\/(png|jpeg)$/.test(shot.type)) return say('type');
    var token = widget !== null && window.turnstile ? window.turnstile.getResponse(widget) : '';
    if (!token) return say('check');
    var body = new FormData(form);
    body.delete('agree');
    if (!shot) body.delete('screenshot');
    body.set('cf-turnstile-response', token);
    // The cloud's emails come in Arabic or English.
    body.set('lang', /^ar/.test(lang) ? 'ar' : 'en');
    send.disabled = true;
    say('sending');
    fetch(API + '/feedback', { method: 'POST', body: body })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j, code: r.status }; });
      })
      .then(function (res) {
        if (res.ok) {
          // 202: the email is new (or not yet confirmed). The report is kept
          // but counts only once the emailed link is clicked; the cloud
          // answers the same for a new, taken or unconfirmed name, so the
          // page says the same too. A report sent after the board froze is
          // kept but does not score.
          say(res.code === 202 ? 'confirm' : res.j && res.j.scores === false ? 'closed' : 'ok', true);
          var keep = { handle: form.elements.handle.value, email: form.elements.email.value, app: form.elements.app.value, version: form.elements.version.value };
          form.reset();
          // The next report is usually from the same person and app.
          for (var k in keep) if (keep[k] && form.elements[k]) form.elements[k].value = keep[k];
          form.elements.agree.checked = true;
          loadBoard();
        } else {
          var e = res.j && res.j.reason;
          say(ERRORS[e] || (res.code === 429 ? 'rate' : 'err'));
          var f = res.j && res.j.field && form.elements[res.j.field];
          if (f && f.focus) f.focus();
        }
      })
      .catch(function () { say('err'); })
      .then(function () {
        send.disabled = false;
        if (widget !== null && window.turnstile) window.turnstile.reset(widget);
      });
  }

  // The emailed confirmation link lands back here as ?confirmed=ok|taken|
  // expired|unknown. Say what happened, then drop it from the address so a
  // reload or a shared link doesn't say it again.
  var confirmed = (location.search.match(/[?&]confirmed=(ok|taken|expired|unknown)\b/) || [])[1];
  var note = document.getElementById('gwConfirmed');
  if (confirmed && note) {
    note.textContent = msg('c-' + confirmed);
    note.className = 'gw-status ' + (confirmed === 'ok' ? 'ok' : 'bad');
    note.hidden = false;
    note.focus({ preventScroll: true });
    if (history.replaceState) {
      var q = location.search.replace(/([?&])confirmed=[^&]*&?/, '$1').replace(/[?&]$/, '');
      history.replaceState(null, '', location.pathname + q + location.hash);
    }
  }

  // The apps open this page as ?app=mac&version=4.0.0-beta.46. Take only what
  // the cloud would accept; anything else is ignored, never shown.
  if (form) {
    var qs = new URLSearchParams(location.search);
    var app = qs.get('app'), ver = qs.get('version');
    if (app && /^(desktop|mac|iphone|bedready|cloud|website|other)$/.test(app)) {
      var radio = form.querySelector('input[name="app"][value="' + app + '"]');
      if (radio) radio.checked = true;
    }
    if (ver && /^[\x21-\x7e]{1,32}$/.test(ver) && form.elements.version) form.elements.version.value = ver;
  }

  if (form) {
    form.addEventListener('submit', submit);
    loadTurnstile();
  }
  loadBoard();
})();
