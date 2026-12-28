/* ============================================================
   /beta-thanks/: the report form and the list of top helpers.
   ------------------------------------------------------------
   Both talk to Khayt Cloud:
     POST https://cloud.khaytapp.com/v1/feedback            a report
     POST https://cloud.khaytapp.com/v1/beta-thanks/confirm  the emailed link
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

  // The confirmation email links here as ?confirm=<token>. Take the token
  // out of the address first, before Turnstile or the list load, so it never
  // ends up in a Referer, a shared link, history or a screenshot.
  var confirmToken = null;
  (function () {
    var qs = new URLSearchParams(location.search);
    if (!qs.has('confirm')) return;
    confirmToken = qs.get('confirm');
    qs.delete('confirm');
    var q = qs.toString();
    if (history.replaceState) history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
  })();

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
      // github is there only for a verified login the helper chose to show.
      if (e.github && /^[A-Za-z0-9-]{1,39}$/.test(e.github)) {
        var gh = document.createElement('a');
        gh.className = 'gw-gh';
        gh.href = 'https://github.com/' + e.github;
        gh.rel = 'nofollow noopener ugc';
        gh.target = '_blank';
        gh.dir = 'ltr';
        gh.textContent = '@' + e.github;
        h.appendChild(document.createTextNode(' '));
        h.appendChild(gh);
      }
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
        // The normal box is 300px wide: too wide for the form on a 320px phone.
        size: box.parentElement.clientWidth < 300 ? 'compact' : 'normal',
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
    rate_limited: 'rate', closed: 'shut'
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
    if (!String(body.get('github') || '').trim()) body.delete('github');
    body.set('showGithub', form.elements.showGithub && form.elements.showGithub.checked ? 'true' : 'false');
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
          // Every accepted report gets the same 202, so the page cannot tell
          // (and does not say) whether this email is new, confirmed or whose
          // a name is. scores is false for everyone once the list froze.
          say(res.j && res.j.scores === false ? 'closed' : 'ok', true);
          var keep = { handle: form.elements.handle.value, email: form.elements.email.value, github: form.elements.github.value, app: form.elements.app.value, version: form.elements.version.value };
          var showGh = form.elements.showGithub.checked;
          form.reset();
          // The next report is usually from the same person and app.
          for (var k in keep) if (keep[k] && form.elements[k]) form.elements[k].value = keep[k];
          form.elements.agree.checked = true;
          form.elements.showGithub.checked = showGh;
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

  // Confirm the emailed link: a POST, so a mail scanner that opens the link
  // confirms nothing. Always 200 { ok, result: ok|taken|expired|unknown };
  // a reload re-posting a used token gets "unknown".
  var note = document.getElementById('gwConfirmed');
  if (confirmToken !== null && note) {
    var show = function (name, ok) {
      note.textContent = msg(name);
      note.className = 'gw-status' + (ok ? ' ok' : name === 'confirming' ? '' : ' bad');
      note.hidden = false;
    };
    var addLine = function (text) {
      var el = document.createElement('span');
      el.className = 'gw-status-line';
      el.textContent = text;
      note.appendChild(el);
      return el;
    };
    show('confirming');
    note.focus({ preventScroll: true });
    fetch(API + '/beta-thanks/confirm', { method: 'POST', body: new URLSearchParams({ token: confirmToken }) })
      .then(function (r) {
        if (r.status === 429) return show('rate');
        return r.json().then(function (j) {
          var res = j && /^(ok|taken|expired|unknown)$/.test(j.result) ? j.result : 'unknown';
          show('c-' + res, res === 'ok');
          // Only the mailbox owner reaches this answer, so only here does the
          // page say what happened to the GitHub login the report asked for.
          j = j || {};
          if (j.githubTaken) addLine(msg('ghTaken'));
          else if (j.githubVerified) addLine(msg('ghOk'));
          else if (j.githubCode && /^[A-Za-z0-9]{4,32}$/.test(j.githubCode)) {
            var line = addLine(msg('gh') + ' ');
            var code = document.createElement('code');
            code.dir = 'ltr';
            code.textContent = 'khayt-helper: ' + j.githubCode;
            line.appendChild(code);
          }
          if (res === 'ok') loadBoard();
        });
      })
      .catch(function () { show('c-fail'); });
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
