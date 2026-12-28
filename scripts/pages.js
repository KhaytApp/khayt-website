/* Every HTML page this site serves, in one place.
   ------------------------------------------------------------
   It used to be in two: check-site.js had its own list and check-links.js had
   another, and adding /privacy and /terms updated one of them. The link
   checker then reported the site clean while never opening either new page.
   Both scripts require this now, so a page added here is checked by both. */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// Directory pages, each an index.html one level down. 404.html is one of the
// flat ones on purpose — GitHub Pages hands it to anyone who mistypes a URL.
const FLAT = ['index.html', '404.html', 'success.html', 'cancel.html', 'failure.html'];
// The old pricing page, /services.html, and its eight copies: since 20 Dec 2026
// each is only a redirect to Khayt Cloud (/cloud/, /<code>/cloud/), kept so old
// links still land. Written by scripts/make-redirects.js; noindex, no sitemap.
// Removed blog posts: since 24 Dec 2026 each address sends the visitor to the
// blog in the same language. Not in posts.js, the index, the feed or the sitemap.
const REMOVED_POSTS = ['blog/axiloop-referral.html'];
const REDIRECTS = ['services.html', ...REMOVED_POSTS].flatMap(f =>
  [f, ...['ar', 'de', 'es', 'fr', 'ja', 'pt-br', 'tr', 'zh'].map(c => c + '/' + f)]);
// ar/ is the site in Arabic: the home page (scripts/make-ar.js) and a copy of
// every sub-page in AR_SOURCES below (scripts/make-ar-pages.js), at the same
// path under /ar/.
const DIRS = ['ar', 'ar/blog', 'ar/cloud', 'cloud', 'ar/connectors', 'ar/connectors/help', 'ar/help', 'ar/help/orcaslicer', 'ar/help/country', 'ar/help/claude-3d-builds', 'ar/help/vault', 'ar/help/tracking', 'ar/help/team', 'ar/help/send-to-printer', 'ar/help/staff-sign-in', 'ar/help/quote-form', 'ar/help/lost-sync-keys', 'ar/help/recovery', 'ar/help/purchase-orders', 'ar/help/sync', 'ar/help/notifications', 'ar/help/iphone-away', 'ar/help/spools', 'ar/help/order-flow', 'ar/help/cost', 'ar/help/updates', 'ar/help/setup', 'ar/help/sample', 'ar/help/install', 'ar/help/phone-cant-find-mac', 'ar/help/printer-offline', 'ar/help/feedback', 'ar/help/vat-return', 'ar/help/move-to-mac', 'ar/help/vat', 'ar/help/invoice', 'ar/help/credit-note', 'ar/help/spoolman', 'ar/help/csv', 'ar/help/backup', 'ar/help/printer', 'ar/help/library', 'ar/help/iphone', 'ar/help/quote', 'ar/help/payment', 'ar/help/job', 'ar/beta-thanks', 'ar/privacy', 'ar/terms', 'blog', 'connectors', 'connectors/help', 'help', 'help/orcaslicer', 'help/country', 'help/claude-3d-builds', 'help/vault', 'help/tracking', 'help/team', 'help/send-to-printer', 'help/staff-sign-in', 'help/quote-form', 'help/lost-sync-keys', 'help/recovery', 'help/purchase-orders', 'help/sync', 'help/notifications', 'help/iphone-away', 'help/spools', 'help/order-flow', 'help/cost', 'help/updates', 'help/setup', 'help/sample', 'help/install', 'help/phone-cant-find-mac', 'help/printer-offline', 'help/feedback', 'help/vat-return', 'help/move-to-mac', 'help/vat', 'help/invoice', 'help/credit-note', 'help/spoolman', 'help/csv', 'help/backup', 'help/printer', 'help/library', 'help/iphone', 'help/quote', 'help/payment', 'help/job', 'beta-thanks', 'privacy', 's', 'terms'];

// The landing pages (scripts/make-landing.js) exist in every language the app
// speaks: /<slug>/ in English and /<locale>/<slug>/ for the rest.
const { LOCALES, PAGES: LANDING } = require('./landing-text.js');
const LANDING_FILES = Object.keys(LANDING).flatMap(slug =>
  LOCALES.map(l => (l.code === 'en' ? '' : l.code + '/') + slug + '/index.html'));

// The home page in the seven other languages (scripts/make-ar.js writes
// them with ar/index.html): /de/, /es/, /fr/, /ja/, /pt-br/, /tr/, /zh/.
const HOME_FILES = LOCALES.filter(l => l.code !== 'en' && l.code !== 'ar').map(l => l.code + '/index.html');

module.exports = function pages() {
  const out = [...FLAT, ...REDIRECTS, ...HOME_FILES, ...LANDING_FILES, ...module.exports.NINE_COPIES()];
  for (const d of DIRS) {
    if (!fs.existsSync(path.join(ROOT, d, 'index.html'))) continue;
    out.push(d + '/index.html');
    for (const f of fs.readdirSync(path.join(ROOT, d))) {
      if (f.endsWith('.html') && f !== 'index.html') out.push(d + '/' + f);
    }
  }
  // ar/services.html (a redirect) is in REDIRECTS and in the ar/ folder scan.
  return [...new Set(out)];
};

// Pages that exist to be landed on, never to be found: the 404, and the three
// a BNPL checkout (Tabby, Tamara) returns a shop's customer to — the desktop
// app's payment links name https://khaytapp.com/success, /cancel and /failure
// (lib/main/payment-links.js in the app repo), and for as long as they existed
// a customer who had just paid landed on "page not found". All four are
// noindex, carry no canonical, and stay out of the sitemap.
module.exports.REDIRECTS = REDIRECTS;
module.exports.REMOVED_POSTS = REMOVED_POSTS;
module.exports.NOINDEX = new Set(['404.html', 'success.html', 'cancel.html', 'failure.html', 's/index.html',
  ...REDIRECTS]);

// The English sub-pages that have an Arabic copy at ar/<same path>, written by
// scripts/make-ar-pages.js: services, the blog and every post, and the two
// policies. The home page's copy (ar/index.html) is make-ar.js's.
module.exports.AR_SOURCES = function arSources() {
  const posts = fs.readdirSync(path.join(ROOT, 'blog'))
    .filter(f => f.endsWith('.html') && f !== 'index.html').sort().map(f => 'blog/' + f)
    .filter(f => !REMOVED_POSTS.includes(f));
  return ['cloud/index.html', 'connectors/index.html', 'connectors/help/index.html', 'help/index.html', 'help/orcaslicer/index.html', 'help/country/index.html', 'help/claude-3d-builds/index.html', 'help/vault/index.html', 'help/tracking/index.html', 'help/team/index.html', 'help/send-to-printer/index.html', 'help/staff-sign-in/index.html', 'help/quote-form/index.html', 'help/lost-sync-keys/index.html', 'help/recovery/index.html', 'help/purchase-orders/index.html', 'help/sync/index.html', 'help/notifications/index.html', 'help/iphone-away/index.html', 'help/spools/index.html', 'help/order-flow/index.html', 'help/cost/index.html', 'help/updates/index.html', 'help/setup/index.html', 'help/sample/index.html', 'help/install/index.html', 'help/phone-cant-find-mac/index.html', 'help/printer-offline/index.html', 'help/feedback/index.html', 'help/vat-return/index.html', 'help/move-to-mac/index.html', 'help/vat/index.html', 'help/invoice/index.html', 'help/credit-note/index.html', 'help/spoolman/index.html', 'help/csv/index.html', 'help/backup/index.html', 'help/printer/index.html', 'help/library/index.html', 'help/iphone/index.html', 'help/quote/index.html', 'help/payment/index.html', 'help/job/index.html', 'beta-thanks/index.html', 'privacy/index.html', 'terms/index.html', 'blog/index.html', ...posts];
};

// Where an internal link to `file` (repo-relative, e.g. 'blog/', 'privacy/index.html')
// should point from an Arabic page: the Arabic copy when there is one, else
// the file itself. Root-absolute either way, fragment and query untouched.
module.exports.arHref = function arHref(file) {
  const m = /^([^?#]*)(.*)$/.exec(file);
  let p = m[1], rest = m[2];
  const asFile = p === '' || p.endsWith('/') ? p + 'index.html' : p;
  // The landing pages have an Arabic copy too, written by make-landing.js.
  const localised = asFile === 'index.html' || module.exports.AR_SOURCES().includes(asFile) || LANDING_FILES.includes(asFile);
  // An old "?lang=ar" on such a link is redundant on the copy, which is Arabic.
  if (localised) rest = rest.replace(/^\?lang=ar(?=#|$)/, '');
  return '/' + (localised ? 'ar/' : '') + p + rest;
};

// A page with an Arabic copy that is off both en + ar lists below is in all
// nine: scripts/make-ar-pages.js writes it at /<code>/<same path> too.
module.exports.inNine = function inNine(file) {
  return !module.exports.EN_AR_BACKLOG.has(file) && !module.exports.EN_AR_LEGAL.has(file);
};
module.exports.NINE_COPIES = function nineCopies() {
  const src = module.exports.AR_SOURCES().filter(module.exports.inNine);
  return LOCALES.filter(l => l.code !== 'en' && l.code !== 'ar').flatMap(l => src.map(f => l.code + '/' + f));
};

// Where an internal link to `file` should point from a page in `code`: that
// language's copy when there is one, else the file itself (still English).
// Arabic is arHref; the other seven have the landing pages, and every page
// that is in all nine.
module.exports.hrefIn = function hrefIn(code, file) {
  if (code === 'ar') return module.exports.arHref(file);
  const m = /^([^?#]*)(.*)$/.exec(file);
  let p = m[1], rest = m[2];
  const asFile = p === '' || p.endsWith('/') ? p + 'index.html' : p;
  const localised = LANDING_FILES.includes(asFile) ||
    ((asFile === 'index.html' || module.exports.AR_SOURCES().includes(asFile)) && module.exports.inNine(asFile));
  if (localised) rest = rest.replace(/^\?lang=ar(?=#|$)/, '');
  return '/' + (localised && code !== 'en' ? code + '/' : '') + p + rest;
};

// Every language the app speaks, from scripts/landing-text.js: en at the root,
// the rest in a folder each (ar/, de/, es/, fr/, ja/, pt-br/, tr/, zh/).
module.exports.LOCALES = LOCALES;

// A page's locale and its English path: 'de/filament-inventory/index.html'
// is { code: 'de', en: 'filament-inventory/index.html' }.
module.exports.localeOf = function localeOf(p) {
  const l = LOCALES.find(x => x.code !== 'en' && p.startsWith(x.code + '/'));
  return l ? { code: l.code, en: p.slice(l.code.length + 1) } : { code: 'en', en: p };
};

// Turki, 11 Dec 2026: the site is in every language the app speaks, and a new
// page ships in all nine. These pages predate the rule and are still English
// and Arabic only. The list only shrinks: translate a page, take it off, and
// check-site then holds it to all nine. A page that is not on it and is
// missing a language fails.
//
// Legal pages that are still English and Arabic only, kept apart from the
// backlog because their translations go live only with Turki's approval.
// Empty since privacy and terms were translated (16 Dec 2026, held for his
// read before merge).
// privacy/index.html keeps its "ZATCA invoicing" usage-counts line in every
// language, including the translations this list waits on: the one exception
// to ZATCA-in-Arabic-only (Turki, 12 Dec 2026), as it describes data sent.
module.exports.EN_AR_LEGAL = new Set([]);
// The legal pages' copies in the seven other languages say that the English
// text governs, and link to it (Turki, 16 Dec 2026). Arabic is a reviewed
// version of its own and carries no such note.
module.exports.ENGLISH_GOVERNS = new Set(["privacy/index.html", "terms/index.html"]);
module.exports.EN_AR_BACKLOG = new Set([
]);
