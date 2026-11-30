#!/usr/bin/env node
/* ============================================================
   Write the plugin's download box on /connectors/ from the signed list.
   ------------------------------------------------------------
   OrcaSlicer checks no signature and no hash on a plugin it installs. The
   only proof of what the file is, is its row in connectors/index.json, which
   Khayt signs. So nobody types a file name, a size or a hash into the page:
   this script reads them from that row, and refuses if the file beside it is
   not the bytes the row describes.

     · no `slicer` row for the plugin (or the list is still the unsigned
       placeholder): the page says there is no download yet, and links nothing;
     · a row: a download link to the file on this site, its version, its
       size, what it needs, and its SHA-256.

   The signature itself is checked in CI and before every deploy by the Khayt
   app's own `sign-connector.js verify-index` (check.yml, pages.yml), and the
   deploy refuses the placeholder, so a row that reaches khaytapp.com is a
   signed one.

   It rewrites the two blocks between <!-- DOWNLOAD:en:START/END --> and
   <!-- DOWNLOAD:ar:START/END --> in connectors/index.html. Run
   make-ar-pages.js afterwards: the Arabic copy is made from this page.

     node scripts/make-connectors.js           # write
     node scripts/make-connectors.js --check   # exit 1 if the page is stale
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PAGE = path.join(ROOT, 'connectors', 'index.html');
const LIST = path.join(ROOT, 'connectors', 'index.json');
const FEED = 'https://khaytapp.com/connectors/';
const PLUGIN_ID = 'com.khaytapp.orca';

const floor = v => String(v || '').replace(/^>=\s*/, '').trim();
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The plugin's row, checked against the file beside it; null when there is none yet. */
function release() {
  const list = JSON.parse(fs.readFileSync(LIST, 'utf8'));
  if (list._placeholder) return null;
  const row = (list.entries || []).find(e => e && e.kind === 'slicer' && e.id === PLUGIN_ID);
  if (!row) return null;
  const url = String(row.url || '');
  if (!url.startsWith(FEED)) throw new Error(`make-connectors: the row's url is not under ${FEED}: ${url}`);
  const rel = decodeURIComponent(url.slice(FEED.length));
  if (rel.split('/').some(s => !s || s === '.' || s === '..')) throw new Error(`make-connectors: bad path in the row's url: ${url}`);
  const bytes = fs.readFileSync(path.join(ROOT, 'connectors', rel));
  if (bytes.length !== row.size) throw new Error(`make-connectors: connectors/${rel} is ${bytes.length} bytes, the signed row says ${row.size}`);
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== row.sha256) throw new Error(`make-connectors: connectors/${rel} does not match the signed row's sha256`);
  const need = row.requires || {};
  return {
    href: rel,                                    // relative to /connectors/
    file: path.basename(rel),
    version: String(row.version),
    size: row.size,
    sha256: row.sha256,
    // The row may say ">=4.13.0" or "4.13.0": both mean "this or later" here.
    host: floor(row.hostVersion),
    mac: floor(need.mac),
    desktop: floor(need.desktop),
  };
}

const kb = n => (n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1024 / 1024).toFixed(1) + ' MB');
// The hash in groups of eight, so two people can read it to each other.
const groups = h => h.match(/.{8}/g).map(g => `<span>${g}</span>`).join('');
const ltr = t => `<bdi dir="ltr">${esc(t)}</bdi>`;

function block(lang, r) {
  const ar = lang === 'ar';
  const t = (en, a) => (ar ? a : en);
  if (!r) {
    return `
        <div class="cx-get cx-get-off">
          <span class="cx-dl" aria-disabled="true">${t('No download yet', 'لا تنزيل بعد')}</span>
          <p class="cx-get-k">${t('The plugin has no release yet. When it does, this box shows the file, its size and its SHA-256, taken from the list Khayt signs.', 'لم تصدر الإضافة بعد. وحين تصدر، يعرض هذا المربع الملف وحجمه وبصمة SHA-256 الخاصة به، مأخوذة من القائمة التي يوقّعها خيط.')}</p>
        </div>`;
  }
  // Versions and Latin names are isolated left-to-right, or Arabic reorders
  // "4.0.0-beta.44" into "beta.44-4.0.0".
  const needs = [
    r.host && t(`OrcaSlicer ${esc(r.host)} or later`, `${ltr('OrcaSlicer ' + r.host)} أو أحدث`),
    r.mac && t(`Khayt for Mac ${esc(r.mac)} or later`, `خيط لماك ${ltr(r.mac)} أو أحدث`),
    r.desktop && t(`Khayt for Windows or Linux ${esc(r.desktop)} or later`, `خيط لويندوز أو لينكس ${ltr(r.desktop)} أو أحدث`),
  ].filter(Boolean);
  return `
        <div class="cx-get">
          <p class="cx-get-row"><a class="cx-dl" href="${esc(r.href)}" download>${t('Download the plugin', 'نزّل الإضافة')}</a><span class="cx-get-meta">${t('Version', 'الإصدار')} ${ltr(r.version)} · ${ltr(kb(r.size))}</span></p>
          <p class="cx-get-k">${t('File', 'الملف')}: ${ltr(r.file)}</p>${needs.length ? `
          <p class="cx-get-k">${t('Needs', 'يحتاج')}: ${needs.join(t('; ', '؛ '))}.</p>` : ''}
          <div class="cx-sha"><span class="cx-sha-k">${t('SHA-256, from the list Khayt signs', 'SHA-256، من القائمة التي يوقّعها خيط')}</span><code dir="ltr">${groups(r.sha256)}</code></div>
          <p class="cx-get-k">${t('OrcaSlicer does not check a plugin’s file itself. To check yours, compare this number with the SHA-256 of the file you downloaded.', 'لا يتحقق OrcaSlicer من ملف الإضافة بنفسه. وللتحقق من ملفك، قارن هذا الرقم ببصمة SHA-256 للملف الذي نزّلته.')}</p>
        </div>`;
}

function build(html, r) {
  let out = html;
  for (const lang of ['en', 'ar']) {
    const re = new RegExp(`(<!-- DOWNLOAD:${lang}:START -->)[\\s\\S]*?(\\n\\s*<!-- DOWNLOAD:${lang}:END -->)`);
    if (!re.test(out)) throw new Error(`make-connectors: connectors/index.html has no DOWNLOAD:${lang} block`);
    out = out.replace(re, (_, a, b) => a + block(lang, r) + b);
  }
  return out;
}

const check = process.argv.includes('--check');
const now = fs.readFileSync(PAGE, 'utf8');
const r = release();
const next = build(now, r);
if (next === now) {
  console.log(`connectors/index.html is up to date (${r ? 'download: ' + r.file : 'no download yet'})`);
} else if (check) {
  console.error('connectors/index.html is stale: run node scripts/make-connectors.js, then node scripts/make-ar-pages.js');
  process.exit(1);
} else {
  fs.writeFileSync(PAGE, next);
  console.log(`wrote connectors/index.html (${r ? 'download: ' + r.file : 'no download yet'})`);
}
