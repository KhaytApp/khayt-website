#!/usr/bin/env node
/* ============================================================
   Assemble _site: the files khaytapp.com serves, and nothing else.
   ------------------------------------------------------------
   Pages used to ship the whole checkout (build_type "legacy"): the build
   scripts, .design-sync, the workflow files, the README. This copies an
   explicit list instead. The list is an INCLUDE list on purpose: a file that
   is served today and then left out breaks the live site, so nothing ships by
   accident and nothing is dropped by accident either —

     every file git tracks must be either SERVED or NOT_SERVED below.

   A new top-level page, folder or asset that is in neither list fails the
   build with its name, rather than silently going missing from the site.
   (Untracked files never ship: the list comes from `git ls-files`.)

   Run it locally the same way the workflow does:

     node .github/scripts/assemble-site.js            # writes ./_site
     node .github/scripts/check-site-refs.js _site    # every local link resolves
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(ROOT, process.argv[2] || '_site');

// ---- What the site serves -------------------------------------------------
// Single files, each of which MUST exist (a missing one fails the build).
const FILES = [
  // Pages
  'index.html', 'services.html',
  '404.html', 'success.html', 'cancel.html', 'failure.html',
  'privacy/index.html', 'terms/index.html',
  'beta-thanks/index.html',
  's/index.html',        // what a spool label's link shows on a phone without Khayt
  // Scripts and styles the pages load
  'app.js', 'data.js', 'render.js', 'site.js', 'services.js', 'styles.css',
  'blog/posts.js',
  'beta-thanks.js',     // beta-thanks/index.html: the report form and the top-helpers list
  'spool-link.js',       // 404.html loads it: /s/<spoolId> has no file, so it sends the visitor to /s/
  // Icons and social cards. og-image-mark.png is not linked from any page
  // today, but it has been served at that URL and may be shared elsewhere.
  'favicon.ico', 'khayt-apple-icon.png', 'khayt-favicon-16.png',
  'khayt-favicon-32.png', 'khayt-icon-128.png', 'khayt-icon.png',
  'og-image.png', 'og-image-ar.png', 'og-image-mark.png',
  // Machine-read files
  'robots.txt', 'sitemap.xml', 'blog/feed.xml',
  'releases.json',      // fetched by app.js for the release list
  'mac/appcast.xml',    // the Sparkle update feed — the Mac app polls this URL
  // Apple reads this to hand https://khaytapp.com/s/<spoolId> (a spool label's
  // NFC link) to the iPhone app. No extension, by Apple's rule. It is a
  // dot-folder: the upload step keeps it because include-hidden-files is true.
  '.well-known/apple-app-site-association',
  'CNAME',
];

// Whole folders, limited to these extensions. Every screenshot is served:
// app.js builds a picture's path from its base and the page's language
// (base + '-' + lang) and a srcset of -640w/-1080w/-1600w .webp copies
// beside each .png.
const DIRS = [
  { dir: 'ar/', ext: ['.html'] },
  // The landing pages (scripts/make-landing.js), in English at the root and in
  // a folder per language the app speaks. A page added to every language is
  // served by these; a new language needs its folder here too. The .js in
  // each is the home page's strings (home-text.js, from scripts/make-ar.js).
  { dir: 'filament-inventory/', ext: ['.html'] },
  { dir: '3d-print-shop-software/', ext: ['.html'] },
  { dir: '3d-print-pricing/', ext: ['.html'] },
  { dir: '3d-print-vat-invoices/', ext: ['.html'] },
  { dir: 'features/', ext: ['.html'] },
  { dir: 'menu/', ext: ['.js'] },   // the Features menu, one file per language (scripts/make-features.js)
  { dir: 'de/', ext: ['.html', '.js'] },
  { dir: 'es/', ext: ['.html', '.js'] },
  { dir: 'fr/', ext: ['.html', '.js'] },
  { dir: 'ja/', ext: ['.html', '.js'] },
  { dir: 'pt-br/', ext: ['.html', '.js'] },
  { dir: 'tr/', ext: ['.html', '.js'] },
  { dir: 'zh/', ext: ['.html', '.js'] },
  { dir: 'blog/', ext: ['.html'] },
  { dir: 'help/', ext: ['.html'] },
  { dir: 'cloud/', ext: ['.html'] },   // Khayt Cloud (Dec 20); services.html is now a redirect to it
  { dir: 'fonts/', ext: ['.woff2', '.css', '.txt'] },   // .txt = the OFL licences
  { dir: 'screenshots/', ext: ['.png', '.webp'] },
  // TEMPORARY referral banner (Dec 11): the makers' product pictures, cropped and self-hosted.
  // Remove with the banner.
  { dir: 'ref-banner/', ext: ['.webp'] },
  // connectors/ holds three things. The pages (/connectors/, /connectors/help/).
  // The signed list the apps poll once a day (index.json) and the signed
  // manifests it names: static JSON, which GitHub Pages sends as
  // application/json with an ETag and no cookies. And the slicer plugin's
  // file (.whl or .zip), whose sha256 is in a signed row of that list:
  // check-connectors.js refuses any the list does not name.
  { dir: 'connectors/', ext: ['.html', '.json', '.whl', '.zip'] },
];

// ---- What it does not -------------------------------------------------------
// Prefixes (a trailing "/" means the whole folder) and exact paths.
const NOT_SERVED = [
  'scripts/',          // the local build tooling
  '.design-sync/',     // design-token sync working files
  '.github/',          // workflows and their helpers
  '.gitignore',
  'blog/README.md',    // how to write a post — for authors, not visitors
  'RELEASE-SITE-CHECKLIST.md', // what to update on the site for each release — for us, not visitors
  // Connector developer docs and the manifest schema: built and checked, but
  // NOT served until connectors v1 ships (developers/README.md says how to
  // switch them on). Until then they must not reach khaytapp.com at all.
  'developers/',
  'ar/developers/',    // their Arabic copies — inside ar/, which is otherwise served
  'schemas/',
];

// ----------------------------------------------------------------------------

function tracked() {
  return execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0').filter(Boolean);
}

// NOT_SERVED wins over DIRS: ar/developers/ sits inside the served ar/.
function served(f) {
  if (notServed(f)) return false;
  if (FILES.includes(f)) return true;
  return DIRS.some(d => f.startsWith(d.dir) && d.ext.includes(path.extname(f).toLowerCase()));
}

function notServed(f) {
  return NOT_SERVED.some(p => (p.endsWith('/') ? f.startsWith(p) : f === p));
}

const files = tracked();
const problems = [];

for (const f of FILES) {
  if (!files.includes(f)) problems.push('listed in FILES but not tracked by git: ' + f);
}
for (const d of DIRS) {
  if (!files.some(f => f.startsWith(d.dir))) problems.push('listed in DIRS but empty: ' + d.dir);
}
const unclassified = files.filter(f => !served(f) && !notServed(f));
for (const f of unclassified) {
  problems.push('not classified — add it to SERVED (FILES/DIRS) or NOT_SERVED in ' +
    path.relative(ROOT, __filename) + ': ' + f);
}
// A served page must not carry a DRAFT marker: a banner saying a page is not
// final (cx-draft, cx-pending) or a screenshot slot whose picture has not
// arrived (cx-shot-wait). They are for pull requests, where a page is built
// before the release it describes. Reaching khaytapp.com with one would
// publish "DRAFT" to visitors, so the deploy stops instead. To assemble
// locally while drafts remain, for a link check, pass --allow-drafts.
const DRAFT_MARKS = /class="[^"]*\b(cx-draft|cx-pending|cx-shot-wait)\b/;
if (!process.argv.includes('--allow-drafts')) {
  for (const f of files.filter(f => served(f) && f.endsWith('.html'))) {
    const m = fs.readFileSync(path.join(ROOT, f), 'utf8').match(DRAFT_MARKS);
    if (m) problems.push('still has a DRAFT marker (' + m[1] + '): ' + f);
  }
}
const cname = fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim();
if (cname !== 'khaytapp.com') problems.push('CNAME is "' + cname + '", expected "khaytapp.com"');

if (problems.length) {
  console.error('assemble-site: ' + problems.length + ' problem(s)\n  ' + problems.join('\n  '));
  process.exit(1);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

let bytes = 0;
const ship = files.filter(served);
for (const f of ship) {
  const dest = path.join(OUT, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(ROOT, f), dest);
  bytes += fs.statSync(dest).size;
}
// Served as-is, with no Jekyll pass (the Actions deploy runs none anyway).
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'CNAME'), cname + '\n');

const left = files.filter(notServed);
console.log('assemble-site: ' + ship.length + ' files, ' + (bytes / 1048576).toFixed(1) +
  ' MB -> ' + path.relative(ROOT, OUT) + '/ (+ .nojekyll)');
console.log('  left out: ' + left.length + ' tracked files under ' + NOT_SERVED.join(', '));
