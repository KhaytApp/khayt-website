#!/usr/bin/env node
/* ============================================================
   Two checks that need a real browser, because the faults they guard
   only exist once the scripts have run:

   1. No page, in any language, shows the words "undefined", "null" or
      "NaN". The version history on seven home pages said "undefined"
      for every version, and no check of the files could see it.
   2. A link to a section of another page lands there at once. A link to
      /#download showed the top of the home page and then glided down.

     node scripts/check-in-browser.js <assembled site>

   No dependencies: it starts the installed Chrome (CHROME=<path> to name
   one) and speaks its DevTools protocol over Node's own WebSocket (Node
   22 or later). Nothing outside the served folder is loaded.
   ============================================================ */
'use strict';

const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(ROOT, 'index.html'))) {
  console.error('usage: node scripts/check-in-browser.js <assembled site>'); process.exit(2);
}
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium']
  .find(p => fs.existsSync(p));
if (!CHROME) { console.error('no Chrome found; set CHROME=<path>'); process.exit(2); }

const LANGS = ['', 'ar/', 'de/', 'es/', 'fr/', 'ja/', 'pt-br/', 'tr/', 'zh/'];
const TABS = 6;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };

function pages(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pages(p, out);
    else if (e.name.endsWith('.html')) out.push('/' + path.relative(ROOT, p).split(path.sep).join('/').replace(/(^|\/)index\.html$/, '$1'));
  }
  return out;
}

const server = http.createServer((q, r) => {
  let rel = '';
  try { rel = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { /* 404 below */ }
  let f = path.join(ROOT, rel);
  if (f !== ROOT && !f.startsWith(ROOT + path.sep)) { r.writeHead(404).end(); return; }
  if (rel.endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (err, b) => {
    if (err) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(b);
  });
});

/** Text a reader can meet: every text node outside code, scripts and styles, opened or not. */
const BAD_TEXT = `(() => {
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode;
    if (n.parentElement.closest('script,style,template,noscript,code,pre')) continue;
    if (/(^|[^\\w])(undefined|null|NaN)(?![\\w])/.test(n.data)) out.push(n.data.trim().slice(0, 80));
  }
  return out;
})()`;

async function main() {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'check-browser-'));
  const chrome = spawn(CHROME, ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run',
    '--window-size=1280,860', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const stop = () => { chrome.kill(); server.close(); server.closeAllConnections(); };
  try {
    const wsUrl = await new Promise((ok, no) => {
      let s = ''; const t = setTimeout(() => no(new Error('Chrome did not start: ' + s.slice(-400))), 30000);
      chrome.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) { clearTimeout(t); ok(m[1]); } });
      chrome.on('error', no);
    });
    const ws = new WebSocket(wsUrl);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let id = 0; const wait = new Map(), events = new Map();
    ws.onmessage = m => {
      const d = JSON.parse(m.data);
      if (d.id) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); }
      else if (d.method === 'Page.loadEventFired') { const f = events.get(d.sessionId); if (f) f(); }
    };
    const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
      wait.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId }));
    });

    async function tab() {
      const { browserContextId } = await send('Target.createBrowserContext');
      const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
      await send('Page.enable', {}, s); await send('Network.enable', {}, s);
      await send('Network.setBlockedURLs', { urls: ['https://*', 'wss://*'] }, s);
      const run = async js => {
        const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true }, s);
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
        return r.result.value;
      };
      const open = async url => {
        // A blank page between two: the same address with another #section would not load again.
        for (const u of ['about:blank', url]) {
          let timer;
          const loaded = new Promise((ok, no) => { events.set(s, ok); timer = setTimeout(() => no(new Error('did not load: ' + u)), 30000); });
          loaded.catch(() => {});
          await send('Page.navigate', { url: u }, s); await loaded; clearTimeout(timer);
        }
      };
      const size = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, s);
      return { run, open, size };
    }

    const bad = [];
    const all = pages(ROOT);
    // Every section of a home page that some page links to, in every language; a few help pages for the other script.
    const ids = new Set();
    for (const p of all) for (const m of fs.readFileSync(path.join(ROOT, p.endsWith('/') ? p + 'index.html' : p), 'utf8').matchAll(/href="\/(?:[a-z-]+\/)?#([\w-]+)"/g)) ids.add(m[1]);
    const links = [];
    for (const l of LANGS) {
      for (const i of ids) links.push([`/${l}`, i]);
      const vat = path.join(ROOT, l, 'help/vat/index.html');
      const h = fs.existsSync(vat) && /<h2 id="((?!topic-)[\w-]+-(?:en|ar))"/g;
      if (h) for (const m of [...fs.readFileSync(vat, 'utf8').matchAll(h)].slice(-1)) links.push([`/${l}help/vat/`, m[1]]);
    }

    let next = 0, landed = 0;
    const jobs = [
      ...all.map(p => async t => {
        await t.open(base + p);
        // releases.json is read after the load event and writes the version history.
        const found = await t.run(`new Promise(ok => setTimeout(ok, 250)).then(() => ${BAD_TEXT})`);
        for (const f of found) bad.push(`${p} shows "${f}"`);
      }),
      ...links.map(([p, hash]) => async t => {
        await t.open(base + p + '#' + hash);
        const at = `(() => { const e = document.getElementById(${JSON.stringify(hash)}); return e && { top: Math.round(e.getBoundingClientRect().top), end: innerHeight + scrollY >= document.documentElement.scrollHeight - 2, shown: e.getClientRects().length > 0 }; })()`;
        const r = await t.run(at);
        if (!r) { bad.push(`${p}#${hash}: no such section`); return; }
        if (!r.shown) return;
        landed++;
        if (!(r.top >= -2 && r.top <= 200) && !(r.end && r.top >= 0 && r.top < 860)) bad.push(`${p}#${hash}: the section is ${r.top} px from the top when the page has loaded`);
      }),
    ];
    // The Features menu (menu/<code>.js) on a laptop and on a phone, in every
    // language: it opens, shows every line, and nothing is wider than the screen.
    let menus = 0;
    for (const l of LANGS) for (const [w, h] of [[1280, 860], [920, 700], [390, 800], [320, 640]]) jobs.push(async t => {
      await t.size(w, h);
      try {
        for (const p of [`/${l}`, `/${l}features/`]) {
          await t.open(base + p);
          const r = await t.run(`(async () => {
            const nav = document.getElementById('nav'), phone = innerWidth <= 900, out = { wide: document.documentElement.scrollWidth - innerWidth };
            if (phone) document.getElementById('burger').click();
            const m = nav.querySelector('details.nav-feats');
            if (!m) return { none: true };
            m.querySelector('summary').click();
            if (phone) m.querySelector('details.fm-g > summary').click();
            await new Promise(ok => setTimeout(ok, 100));
            const seen = [...m.querySelectorAll('.fm-panel a')].filter(a => a.checkVisibility());
            out.lines = seen.length;
            out.off = seen.filter(a => { const b = a.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || a.scrollWidth > a.clientWidth + 1; }).map(a => a.textContent.slice(0, 40));
            out.wideOpen = document.documentElement.scrollWidth - innerWidth;
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            out.closed = !m.open && document.activeElement === m.querySelector('summary');
            return out;
          })()`);
          const at = `${p} at ${w} px: `;
          if (r.none) { bad.push(at + 'no Features menu'); continue; }
          menus++;
          if (r.wide > 0 || r.wideOpen > 0) bad.push(at + `wider than the screen by ${Math.max(r.wide, r.wideOpen)} px`);
          if (r.lines < (w <= 900 ? 5 : 26)) bad.push(at + `the open menu shows ${r.lines} lines`);
          if (r.off.length) bad.push(at + 'menu lines cut off: ' + r.off.join(' | '));
          if (!r.closed) bad.push(at + 'Escape does not close the menu and give the focus back');
        }
      } finally { await t.size(1280, 860); }
    });
    await Promise.all(Array.from({ length: TABS }, async () => {
      const t = await tab();
      while (next < jobs.length) await jobs[next++](t);
    }));
    ws.close();
    for (const b of bad) console.error('✗ ' + b);
    if (!all.length || landed < LANGS.length) { console.error('✗ too little was checked'); return 1; }
    if (!bad.length) console.log(`✓ ${all.length} pages without "undefined", "null" or "NaN"; ${landed} links to a section land on it at once; the Features menu opens ${menus} times out of ${menus}`);
    return bad.length ? 1 : 0;
  } finally { stop(); }
}

main().then(c => process.exit(c), e => { console.error(e); process.exit(1); });
