#!/usr/bin/env node
/* ============================================================
   The checks that can actually fail on this site.
   ------------------------------------------------------------
   It is three hand-written HTML pages and five scripts on GitHub Pages, with
   no build step, so nothing was checking any of it — a syntax error in app.js
   or a stale prerender shipped and was noticed by a visitor.

   Everything below has caught a real mistake, or guards one that has already
   happened once. Run it locally the same way CI does:

     node scripts/check-site.js
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);

let failed = 0;
function check(name, fn) {
  try {
    const note = fn();
    console.log('  ok    ' + name + (note ? '  — ' + note : ''));
  } catch (e) {
    console.error('  FAIL  ' + name + '\n        ' + String(e.message).split('\n').join('\n        '));
    failed++;
  }
}

function blogPosts() {
  return fs.readdirSync('blog').filter(f => f.endsWith('.html') && f !== 'index.html'
    && !require('./pages.js').REMOVED_POSTS.includes('blog/' + f));
}

// Every HTML page the site serves — shared with check-links.js.
const pages = require('./pages.js');

/* ---------- 1. Everything parses ---------- */

check('JavaScript parses', () => {
  const files = ['app.js', 'site.js', 'services.js', 'data.js', 'render.js',
    'blog/posts.js', 'scripts/prerender.js', 'scripts/check-site.js',
    'scripts/check-links.js', 'scripts/pages.js', 'scripts/stamp-posts.js',
    'scripts/stamp-sitemap.js', 'scripts/make-feed.js', 'scripts/new-post.js',
    'scripts/make-webp.js', 'scripts/make-fonts.js', 'scripts/make-releases.js', 'scripts/sync-static-text.js', 'scripts/make-ar.js', 'scripts/make-ar-pages.js', 'scripts/make-connectors.js', 'scripts/csp.js', 'scripts/color-scheme.js', 'scripts/stamp-assets.js', 'scripts/check-freshness.js'];
  for (const f of files) execFileSync(process.execPath, ['--check', f]);
  return files.length + ' files';
});

check('JSON-LD parses', () => {
  let n = 0;
  for (const f of pages()) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      JSON.parse(m[1]);
      n++;
    }
  }
  if (!n) throw new Error('no JSON-LD found at all — index.html should carry a SoftwareApplication block');
  return n + ' blocks';
});

// A merge that stops on a conflict leaves its markers in the file, and every
// other check here still passed on a privacy page holding two copies of a
// paragraph between them (Oct 2026, a draft branch). Tracked text files only.
check('No merge conflict markers', () => {
  const files = execFileSync('git', ['ls-files', '*.html', '*.js', '*.css', '*.xml', '*.json', '*.md'], { encoding: 'utf8' })
    .split('\n').filter(Boolean);
  const bad = [];
  for (const f of files) {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    lines.forEach((l, i) => { if (/^(<{7}|>{7})( |$)|^={7}$/.test(l)) bad.push(f + ':' + (i + 1)); });
  }
  if (bad.length) throw new Error('conflict markers at ' + bad.join(', '));
  return files.length + ' files';
});

/* ---------- 2. The generated halves of index.html and blog/index.html are current ---------- */

check('index.html is rendered from data.js', () => {
  // The feature cards, the cloud cards and the comparison table are static
  // HTML in the page so crawlers that do not run JS can read them, and they
  // are generated. If data.js changes and nobody re-renders, the static copy
  // and the copy the browser writes over it on load disagree: the page
  // visibly reflows, and search engines index copy that is no longer there.
  try {
    execFileSync(process.execPath, ['scripts/prerender.js', '--check', 'index.html'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error('stale. Run `node scripts/prerender.js` and commit the result.');
  }
  return 'in sync';
});

check('ar/index.html is generated from index.html and app.js', () => {
  // The Arabic home page is a file so crawlers read it as Arabic; it must say
  // exactly what index.html says, in DICT's Arabic. Release-bot version and
  // size changes are masked by --check (see make-ar.js).
  try {
    execFileSync(process.execPath, ['scripts/make-ar.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error('stale. Run `node scripts/make-ar.js` and commit the result.');
  }
  return 'in sync';
});

check('The nine home pages name the same versions', () => {
  // make-ar.js --check masks versions, so this passed while the Mac release
  // changed only the English and Arabic pages: for a while after beta.50 the
  // other seven languages still offered beta.49 (24 Dec 2026).
  const homes = pages.LOCALES.map(l => (l.code === 'en' ? '' : l.code + '/') + 'index.html');
  if (homes.length !== 9) throw new Error(`expected 9 home pages, found ${homes.length}`);
  const says = homes.map(p => {
    const html = fs.readFileSync(p, 'utf8');
    const mac = [...html.matchAll(/<[a-z]+\s[^>]*\bdata-mac-version\b[^>]*>\s*(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)/g)].map(m => m[1]);
    const desk = [...html.matchAll(/github\.com\/KhaytApp\/Khayt\/releases\/download\/v([^/"']+)\//gi)].map(m => m[1]);
    if (!mac.length) throw new Error(`${p}: no version on the data-mac-version line`);
    if (!desk.length) throw new Error(`${p}: no Windows or Linux download link`);
    return { p, mac: [...new Set(mac)].join(' and '), desk: [...new Set(desk)].join(' and ') };
  });
  const off = says.filter(x => x.mac !== says[0].mac || x.desk !== says[0].desk || / and /.test(x.mac + x.desk));
  if (off.length) {
    throw new Error(`${says[0].p} says Mac ${says[0].mac}, Windows/Linux ${says[0].desk}, but ` +
      off.map(x => `${x.p}: Mac ${x.mac}, Windows/Linux ${x.desk}`).join('; ') +
      '. Run `node scripts/make-ar.js` and commit all nine pages.');
  }
  return `Mac ${says[0].mac}, Windows/Linux ${says[0].desk}`;
});

check('cloud/index.html is rendered from data.js and services.js', () => {
  // The plan cards, the service cards and the "what each one sends" table
  // were empty elements until services.js ran, so a crawler saw a pricing
  // page with no prices. They are prerendered from the same functions the
  // browser calls; stale, the two disagree and the page reflows on load.
  try {
    execFileSync(process.execPath, ['scripts/prerender.js', '--check', 'cloud/index.html'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error('stale. Run `node scripts/prerender.js` and commit the result.');
  }
  return 'in sync';
});

check('The Arabic sub-pages under ar/ are generated from the English ones', () => {
  // ar/services.html, ar/privacy/, ar/terms/, ar/blog/ and every post are
  // copies of the English files in Arabic, so search engines index the
  // Arabic as its own page. They must say exactly what the English pages
  // say, and each English page must name its copy as hreflang="ar".
  try {
    execFileSync(process.execPath, ['scripts/make-ar-pages.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(String(e.stderr || e.message).trim());
  }
  return pages.AR_SOURCES().length + ' copies in sync';
});

check('The landing pages are built from their text, in every language', () => {
  // scripts/make-landing.js writes each landing page once per language, and
  // their sitemap entries with all nine alternates. Edit landing-text*.js
  // without re-running it and the pages say something else.
  try {
    execFileSync(process.execPath, ['scripts/make-landing.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(String(e.stderr || e.message).trim());
  }
  return 'current, sitemap entries included';
});

check('Every page carries a current Content-Security-Policy', () => {
  // scripts/csp.js writes it, with a SHA-256 for each inline <script>. Edit an
  // inline script without re-running it and the browser refuses that script.
  try {
    execFileSync(process.execPath, ['scripts/csp.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(String(e.stderr || e.message).trim());
  }
  return pages().length + ' pages';
});

check('Every page follows the colour scheme, with the toggle where there is a nav', () => {
  // scripts/color-scheme.js writes the color-scheme meta and its pre-paint
  // script into every <head>, and the moon/sun button and its click handler
  // into every page with a language button. A page without the meta paints
  // light under a dark pin, then flips: the flash the meta exists to stop.
  try {
    execFileSync(process.execPath, ['scripts/color-scheme.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(String(e.stderr || e.message).trim());
  }
  return pages().length + ' pages';
});

check('Every page loads the current version of its scripts and styles', () => {
  // scripts/stamp-assets.js adds ?v=<content hash> to each local .js/.css
  // reference. Cloudflare caches those files for four hours and the HTML for
  // ten minutes, so an edit shipped without a new stamp runs new pages
  // against the old file for anyone who visited recently.
  try {
    execFileSync(process.execPath, ['scripts/stamp-assets.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(String(e.stderr || e.message).trim());
  }
  return pages().length + ' pages';
});

check('blog/index.html is rendered from posts.js, and links every post', () => {
  // The post cards used to exist only after JS ran: the page's HTML linked to
  // no post at all, so a crawler that does not render found an empty blog,
  // and the footer jumped down the length of the list on every load (CLS
  // 0.27). They are prerendered now; stale, the static cards and the ones the
  // browser writes over them disagree, and the page reflows again.
  try {
    execFileSync(process.execPath, ['scripts/prerender.js', '--check', 'blog/index.html'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error('stale. Run `node scripts/prerender.js` and commit the result.');
  }
  // And in sync is not the same as present: an empty marker pair renders
  // nothing and still matches an empty list. Every post needs a real link.
  const html = fs.readFileSync('blog/index.html', 'utf8');
  const block = html.split('<!-- PRERENDER:postList:START -->')[1]?.split('<!-- PRERENDER:postList:END -->')[0];
  if (block === undefined) throw new Error('the PRERENDER:postList markers are missing');
  require(path.join(ROOT, 'blog', 'posts.js'));
  const slugs = (globalThis.KHAYT_POSTS || []).map(p => p.slug);
  const unlinked = slugs.filter(s => !block.includes('<a class="post-card" href="' + s + '.html">'));
  if (unlinked.length) throw new Error('no prerendered link to: ' + unlinked.join(', '));
  return slugs.length + ' post links in the HTML';
});

check('Post pages match posts.js', () => {
  // A post's title and summary live in posts.js and are stamped into its page.
  // Edited in one place and not re-stamped, the tab, the share card and the
  // heading disagree with the index that links to them — which had already
  // happened: one post's page said "What the alpha already does" while the
  // index and feed said "What it already does".
  try {
    execFileSync(process.execPath, ['scripts/stamp-posts.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error('stale. Run `node scripts/stamp-posts.js` and commit the result.');
  }
  return 'in sync';
});

check('No attribute is broken by an unescaped quote', () => {
  // A description beginning with a quotation mark closed its own attribute,
  // so what-the-cloud-sends.html shipped with an EMPTY meta description and
  // the rest of the sentence parsed as stray attributes. The generator that
  // wrote it interpolated values into attributes without escaping them.
  const bad = [];
  for (const p of pages()) {
    const html = fs.readFileSync(p, 'utf8');
    for (const m of html.matchAll(/<meta\b[^>]*>/g)) {
      // Inside a tag, every " should be a delimiter: an even number per tag.
      const quotes = (m[0].match(/"/g) || []).length;
      if (quotes % 2 !== 0) bad.push(p + ': ' + m[0].slice(0, 90));
    }
    // content="" immediately followed by a non-delimiter is the specific shape.
    for (const m of html.matchAll(/content=""[^>\s]/g)) bad.push(p + ': content="" then text — ' + m[0]);
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return 'attributes well-formed';
});

check('blog/feed.xml matches posts.js', () => {
  // A post added without regenerating the feed is a post published to nobody
  // who subscribed.
  try {
    execFileSync(process.execPath, ['scripts/make-feed.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error('stale. Run `node scripts/make-feed.js` and commit the result.');
  }
  return 'in sync';
});

check('The feed is discoverable from every page', () => {
  const bad = pages().filter(p => !/application\/atom\+xml/.test(fs.readFileSync(p, 'utf8')));
  if (bad.length) throw new Error('no feed autodiscovery link: ' + bad.join(', '));
  return pages().length + ' pages';
});

/* ---------- 3. The dictionary ---------- */

// Both dictionaries the site ships: app.js's DICT, and the per-page block
// services.html loads on top of it. The second one was unchecked while it
// held the whole services page — a missing `ar` there is the same bug, it
// just shows up on one page instead of all of them.
function dictionaries() {
  const found = [];
  for (const [file, marker] of [['app.js', 'var DICT = {'], ['services.js', 'window.PAGE_STRINGS = {']]) {
    const src = fs.readFileSync(file, 'utf8');
    const start = src.indexOf(marker);
    if (start === -1) throw new Error(`could not find ${marker.trim()} in ${file}`);
    const end = src.indexOf('\n  };', start);
    if (end === -1) throw new Error(`could not find the end of the dictionary in ${file}`);
    found.push({ file, body: src.slice(start, end) });
  }
  return found;
}

check('Every page says in its HTML what its scripts say on load', () => {
  // The scripts rewrite every data-i18n element once the page runs, so a stale
  // sentence in the HTML is easy to miss in a browser, and is exactly what a
  // crawler, a link preview and a reader without JS get. This check read
  // index.html only until 137 nav links still said "Pricing" three days after
  // the string became "Khayt Cloud", and the Cloud page's own HTML denied a
  // feature its script described. It covers every English page and the post
  // template now; the other languages are generated from them.
  const { all, split } = require('./sync-static-text.js');
  const found = all();
  const n = found.reduce((s, p) => s + p.compared, 0);
  if (found.length < 50 || n < 2000) throw new Error(`only compared ${n} elements in ${found.length} pages — the extraction is wrong, not the pages`);
  if (!found.some(p => p.file === 'scripts/post-template.html')) throw new Error('the post template was not read');
  const bad = [];
  for (const p of found) for (const d of p.diffs) {
    bad.push(d.want === null ? `${p.file}: no string for ${d.key}`
      : `${p.file}: ${d.key}: HTML "${d.now.slice(0, 60)}" but the script says "${d.want.slice(0, 60)}"`);
  }
  if (bad.length) throw new Error(bad.slice(0, 20).join('\n') + (bad.length > 20 ? `\n… and ${bad.length - 20} more` : '') +
    '\n\nRun `node scripts/sync-static-text.js` to copy the strings into the HTML.');
  const two = split();
  if (two.length) throw new Error('The home page and the other pages say these differently:\n' + two.join('\n'));
  return `${n} elements in ${found.length} pages match`;
});

check('No duplicate dictionary keys', () => {
  // A duplicated key in DICT is legal JavaScript — the later one silently
  // wins. It happened once, with two different spellings of the native-Mac
  // line, and the page showed whichever came second.
  let total = 0;
  for (const { file, body } of dictionaries()) {
    const keys = [...body.matchAll(/^ {4}'([a-zA-Z0-9._]+)':/gm)].map(m => m[1]);
    const floor = file === 'app.js' ? 100 : 20;
    if (keys.length < floor) throw new Error(`only found ${keys.length} keys in ${file} — the extraction is wrong, not the dictionary`);
    const dupes = [...new Set(keys.filter((k, i) => keys.indexOf(k) !== i))];
    if (dupes.length) throw new Error(`duplicate keys in ${file}: ` + dupes.join(', '));
    total += keys.length;
  }
  return total + ' keys';
});

check('Every dictionary entry has both languages', () => {
  const missing = [];
  for (const { file, body } of dictionaries()) {
    for (const m of body.matchAll(/^ {4}'([a-zA-Z0-9._]+)':\s*\{([\s\S]*?)\},?\s*$/gm)) {
      if (!/\ben:/.test(m[2]) || !/\bar:/.test(m[2])) missing.push(file + ' ' + m[1]);
    }
  }
  if (missing.length) throw new Error('entries missing en or ar: ' + missing.join(', '));
  return 'all bilingual';
});

/* ---------- 4. Links ---------- */

check('Every internal link resolves', () => {
  const bad = [];
  let n = 0;
  for (const p of pages()) {
    const dir = path.dirname(p);
    const html = fs.readFileSync(p, 'utf8');
    const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const u = m[1];
      if (/^(https?:|mailto:|data:)/.test(u)) continue;
      // Skip anything built by a script rather than written in the page.
      if (u.includes("' +") || u.includes('${')) continue;
      n++;
      if (u.startsWith('#')) {
        const a = u.slice(1);
        if (a && a !== 'top' && !ids.has(a)) bad.push(`${p}: dead anchor ${u}`);
        continue;
      }
      const clean = u.split('#')[0].split('?')[0];
      // A leading slash is site-root-relative, not filesystem-absolute.
      let t = clean.startsWith('/') ? path.join(ROOT, clean) : path.join(dir, clean);
      if (!clean || t === dir || t === '.' || t === ROOT) continue;
      if (clean.endsWith('/')) t = path.join(t, 'index.html');
      if (!fs.existsSync(t)) bad.push(`${p}: missing ${u}`);
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return n + ' references';
});

check('Links on a translated page stay in its language', () => {
  // The translated landing pages sent the menu, the body and the footer to the
  // English pages long after those had copies in every language (Dec 24, 2026).
  // A link that means to change the language says so with hreflang; any other
  // link to a page that exists in this page's language must go to that copy.
  const all = new Set(pages());
  const codes = require('./landing-text.js').LOCALES.map(l => l.code).filter(c => c !== 'en');
  const bad = [];
  let n = 0;
  for (const p of all) {
    const lang = p.split('/')[0];
    if (!codes.includes(lang) || pages.REDIRECTS.includes(p)) continue;
    const html = fs.readFileSync(p, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    for (const [, attrs] of html.matchAll(/<a\b([^>]*)>/g)) {
      if (/\bhreflang=/.test(attrs)) continue;
      const href = (attrs.match(/\bhref="([^"]*)"/) || [])[1];
      if (!href) continue;
      const u = new URL(href, 'https://khaytapp.com/' + p.replace(/index\.html$/, ''));
      if (u.host !== 'khaytapp.com') continue;
      let f = decodeURIComponent(u.pathname).slice(1);
      if (f === '' || f.endsWith('/')) f += 'index.html';
      if (!all.has(f)) continue;
      n++;
      const first = f.split('/')[0];
      if (first === lang) continue;
      const copy = lang + '/' + (codes.includes(first) ? f.slice(first.length + 1) : f);
      if (all.has(copy)) bad.push(`${p}: ${href} should go to /${copy.replace(/index\.html$/, '')}`);
    }
  }
  if (!n) throw new Error('found no links to check');
  if (bad.length) throw new Error(`${bad.length} link(s) leave the page's language:\n` + bad.slice(0, 12).join('\n'));
  return `${n} links`;
});

check('Every link to a place on a page finds that place', () => {
  // The Download buttons on /cloud/ said ./#download, which is the home
  // page's section: they opened the Cloud page again and stayed at the top,
  // in nine languages, and the link check above only looks at files.
  const ids = new Map();
  const idsOf = f => {
    if (!ids.has(f)) ids.set(f, new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
    return ids.get(f);
  };
  const bad = [];
  let n = 0;
  for (const p of pages()) {
    for (const m of fs.readFileSync(p, 'utf8').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<a\b[^>]*?\shref="([^"#:]*)#([^"]+)"/g)) {
      let f = !m[1] ? p : m[1].startsWith('/') ? m[1].slice(1) : path.join(path.dirname(p), m[1]);
      f = f.replace(/\?.*$/, '');
      if (!f || f === '.' || f.endsWith('/') || (fs.existsSync(f) && fs.statSync(f).isDirectory())) f = path.join(f || '.', 'index.html');
      if (!f.endsWith('.html') || !fs.existsSync(f)) continue; // a missing file is the check above
      n++;
      if (!idsOf(f).has(decodeURIComponent(m[2]))) bad.push(`${p}: ${m[1]}#${m[2]}`);
    }
  }
  if (bad.length) throw new Error(`${bad.length} link(s) to a place that is not there:\n` + bad.slice(0, 12).join('\n'));
  return `${n} links`;
});

check('The footer\'s Arabic line matches its own font', () => {
  // Its font holds only the letters of the line as it was when the font was made.
  const m = fs.readFileSync('scripts/make-fonts.js', 'utf8').match(/const TAGLINE = '([^']+)'/);
  if (!m) throw new Error('could not find TAGLINE in scripts/make-fonts.js');
  const bad = [];
  let n = 0;
  for (const p of pages()) {
    for (const t of fs.readFileSync(p, 'utf8').matchAll(/<p class="ar-sub"([^>]*)>([^<]*)</g)) {
      n++;
      if (t[2] !== m[1]) bad.push(p + ': another line, run make-fonts.js');
      if (!t[1].includes('lang="ar"')) bad.push(p + ': no lang="ar"');
    }
  }
  if (bad.length) throw new Error(bad.slice(0, 12).join('\n'));
  return n + ' pages';
});

check('No link spells out index.html', () => {
  // https://khaytapp.com/index.html#download is the same page as the
  // canonical https://khaytapp.com/, at a second URL — and every page on the
  // site linked to it that way, nav, footer and download buttons. Links go to
  // the directory instead: ./#download, ../#download, or /#download on the
  // 404 page, which is served at any URL and so cannot be relative.
  const bad = [];
  for (const p of pages()) {
    for (const m of fs.readFileSync(p, 'utf8').matchAll(/href="((?:\.\.?\/|\/)*index\.html[^"]*)"/g)) bad.push(p + ': ' + m[1]);
  }
  for (const f of ['data.js', 'services.js', 'app.js', 'site.js']) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/['"]((?:\.\.?\/|\/)*index\.html#[^'"]*)['"]/g)) bad.push(f + ': ' + m[1]);
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return 'directory URLs only';
});

/* ---------- 5. Nothing is unreachable ---------- */

check('Sitemap lists every page', () => {
  // It sat four months stale at one point, and a page that is not in it is a
  // page nobody is told about.
  const xml = fs.readFileSync('sitemap.xml', 'utf8');
  if (!/<\/urlset>\s*$/.test(xml.trim())) throw new Error('sitemap.xml is malformed');
  const listed = new Set([...xml.matchAll(/<loc>https:\/\/khaytapp\.com\/([^<]*)<\/loc>/g)].map(m => m[1]));
  // Derived from pages() rather than hand-listed: this check passed happily
  // while /privacy and /terms were missing from the sitemap, because the list
  // it compared against was written by hand and nobody thought to extend it.
  // 404.html is deliberately out — a sitemap advertises pages, not the error.
  const want = pages()
    .filter(p => !pages.NOINDEX.has(p))
    .map(p => p === 'index.html' ? '' : p.replace(/(^|\/)index\.html$/, '$1'));
  const missing = want.filter(w => !listed.has(w));
  if (missing.length) throw new Error('not listed: ' + missing.join(', '));
  // Each entry names its English and Arabic URL and the x-default, the same
  // three every page's <head> declares; the x-default was missing here for
  // months while the pages had it.
  const noAlt = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .filter(m => ['en', 'ar', 'x-default'].some(l => !m[1].includes(`hreflang="${l}"`)))
    .map(m => (m[1].match(/<loc>([^<]*)/) || [])[1]);
  if (noAlt.length) throw new Error('missing an en, ar or x-default alternate: ' + noAlt.join(', '));
  return listed.size + ' URLs';
});

check('Sitemap lastmod dates are not older than the pages', () => {
  // The home page said 2026-09-14 for weeks while it was edited again and
  // again. stamp-sitemap.js takes the date from git, so this is its --check;
  // it ignores the release bots, which only swap a version in a URL.
  try {
    execFileSync(process.execPath, ['scripts/stamp-sitemap.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(String(e.stderr || e.message).trim());
  }
  return 'current';
});

check('Connector docs agree with the app\'s manifest rules', () => {
  // make-dev-docs.js refuses to build when a key, scope or event is in the
  // vendored plugin-manifest.js and not documented, or the other way round,
  // or when the example manifest fails the app's own validator; --check also
  // fails when a generated page is older than its sources.
  try {
    execFileSync(process.execPath, ['scripts/make-dev-docs.js', '--check'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(String(e.stderr || e.message).trim());
  }
  return 'current';
});

check('Every blog post is in the index', () => {
  // A post file with no entry in posts.js is a post nobody can reach.
  require(path.join(ROOT, 'blog', 'posts.js'));
  const listed = new Set((globalThis.KHAYT_POSTS || []).map(p => p.slug));
  const files = blogPosts().map(f => f.replace(/\.html$/, ''));
  const orphans = files.filter(f => !listed.has(f));
  const ghosts = [...listed].filter(s => !files.includes(s));
  const problems = [];
  if (orphans.length) problems.push('post files not listed in posts.js: ' + orphans.join(', '));
  if (ghosts.length) problems.push('posts.js entries with no file: ' + ghosts.join(', '));
  if (problems.length) throw new Error(problems.join('\n'));
  return files.length + ' posts';
});

/* ---------- 6. The things a review already found once ---------- */

check('The privacy policy is reachable from every page', () => {
  // Google's OAuth brand verification requires the app's homepage to link to a
  // privacy policy on the same domain; the footer link is what satisfies it,
  // and a page that loses it fails a review nobody here would see coming.
  // 404.html has no footer on purpose — it is an error page, not a page.
  const bad = [];
  for (const p of pages()) {
    if (pages.NOINDEX.has(p)) continue;
    const html = fs.readFileSync(p, 'utf8');
    for (const want of ['foot.privacy', 'foot.terms']) {
      if (!html.includes('data-i18n="' + want + '"')) bad.push(p + ': no ' + want + ' link');
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return pages().length - pages.NOINDEX.size + ' pages';
});

// Where a nav link actually lands, as a repo-relative file, so the three
// spellings the site uses for the same destination compare equal: bare
// "#screens" on index.html, root-absolute "/#screens" on 404.html (which is
// served at any URL, so it cannot use a relative one), and "./#screens"
// or "../#screens" everywhere else. The fragment is deliberately
// dropped after resolution — it is part of the destination for humans, and
// comparing it would make index.html's "#screens" differ from its own file.
function navTarget(page, href) {
  const raw = href.split('#')[0];
  let t;
  if (raw === '') t = page;                                   // same page
  else if (raw.startsWith('/')) t = raw.slice(1) || 'index.html';
  else t = path.posix.normalize(path.posix.join(path.dirname(page), raw));
  t = t.replace(/^\.\//, '');
  if (t === '' || t === '.') t = 'index.html';
  if (t.endsWith('/')) t += 'index.html';
  // Each language's copy is the same destination: "/de/#screens" is the
  // English page's "#screens", and "/ar/blog/" is "../blog/".
  t = pages.localeOf(t).en;
  return t;
}

check('Policy sections are numbered and cross-referenced correctly', () => {
  // A policy page numbers its own clauses and refers to them by number, and
  // both languages must agree. Inserting a section renumbers everything below
  // it: adding Google Drive as section 4 turned "Section 9 says what those
  // contain" into a pointer at the wrong clause, and nothing noticed. Adding
  // the iPhone app as section 6 would have done it again.
  let checked = 0, refs = 0;
  for (const p of pages().filter(f => /^(privacy|terms)\//.test(f))) {
    const html = fs.readFileSync(p, 'utf8');
    const langs = {};
    for (const m of html.matchAll(/<div class="post-body policy" data-lang="(en|ar)"[^>]*>([\s\S]*?)\n    <\/div>/g)) {
      langs[m[1]] = [...m[2].matchAll(/<h2(?: [^>]*)?>(\d+)\./g)].map(h => Number(h[1]));
    }
    if (!langs.en || !langs.ar) throw new Error(p + ': could not find both language bodies');
    const run = n => Array.from({ length: n }, (_, i) => i + 1).join(',');
    if (langs.en.join(',') !== run(langs.en.length)) throw new Error(p + ' (en): sections are ' + langs.en.join(',') + ', not 1..n');
    if (langs.ar.join(',') !== langs.en.join(',')) throw new Error(p + ': en has ' + langs.en.join(',') + ' but ar has ' + langs.ar.join(','));
    // Every cross-reference is a LINK to the section it names, so the number
    // in the text can be compared against the number in the heading it points
    // at. A bare "Section 10" survives a renumber and quietly points at the
    // wrong clause — the first version of this check passed on exactly that.
    for (const m of html.matchAll(/<a href="#([a-z-]+)">(?:Section|القسم) (\d+)<\/a>/g)) {
      const [, id, said] = m;
      const target = html.match(new RegExp('<h2 id="' + id + '">(\\d+)\\.'));
      if (!target) throw new Error(p + ': links to #' + id + ', which is not a numbered section heading');
      if (target[1] !== said) {
        throw new Error(p + ': text says section ' + said + ' but #' + id + ' is section ' + target[1]);
      }
      refs++;
    }
    // And a plain number, with no link to check it against, is not allowed.
    for (const m of html.matchAll(/(?:Section|القسم) (\d+)/g)) {
      const before = html.slice(Math.max(0, m.index - 40), m.index);
      if (!/<a href="#[a-z-]+">$/.test(before)) {
        throw new Error(p + ': "' + m[0] + '" is a bare cross-reference — link it to the section so a renumber cannot break it silently');
      }
    }
    checked += langs.en.length;
  }
  if (!checked) throw new Error('found no policy pages to check — the selector is wrong, not the pages');
  return checked + ' sections, ' + refs + ' checked cross-reference(s)';
});

check('The plugin download on /connectors/ matches the signed list', () => {
  // The file name, size and SHA-256 on the page are never typed: they come
  // from the plugin's row in connectors/index.json. A page that disagrees
  // with the list would send people to check a file against the wrong hash.
  try {
    return execFileSync(process.execPath, ['scripts/make-connectors.js', '--check'], { stdio: 'pipe' }).toString().trim().replace(/^.*\(/, '').replace(/\)$/, '');
  } catch (e) {
    throw new Error('stale. Run `node scripts/make-connectors.js`, then `node scripts/make-ar-pages.js`, and commit the result.');
  }
});

check('Every page carries the same nav', () => {
  // Two failures at once, both of which happened. index.html drifted to nine
  // links while every other page had seven, so the site had two navigations.
  // And nine did not fit: the row absorbed the overflow by collapsing the
  // download button's icon to zero width rather than wrapping, so it looked
  // fine. A count is the cheap half of that guard; the layout half needs a
  // browser, and the CSS comment above .nav-burger records the measurement.
  const navs = {};
  // The old /services.html URLs are redirects to /cloud/ that show nothing
  // (scripts/make-redirects.js), so they carry no nav to compare.
  const shown = pages().filter(p => !pages.REDIRECTS.includes(p));
  for (const p of shown) {
    const html = fs.readFileSync(p, 'utf8');
    const nav = html.split('id="navLinks"')[1];
    if (!nav) throw new Error(p + ' has no nav');
    // Labels alone are not enough: the privacy and terms pages were built from
    // the blog page's chrome, and both arrived with the blog link pointing at
    // `./` — their own directory — and marked aria-current. Every label was
    // right, every link resolved, and the nav on two pages was wrong. So
    // compare where each link GOES, resolved from the page that holds it.
    const pairs = [...nav.split('</nav>')[0].matchAll(/<a href="([^"]*)"[^>]*data-i18n="(nav\.[a-z]+)"/g)]
      .map(m => m[2] + '=' + navTarget(p, m[1]));
    navs[p] = pairs.join(' ');
  }
  const shapes = [...new Set(Object.values(navs))];
  if (shapes.length > 1) {
    throw new Error('pages disagree about the nav:\n' +
      Object.entries(navs).map(([p, n]) => '  ' + p + ': ' + n).join('\n'));
  }
  const count = shapes[0].split(' ').length;
  // Nothing outside the nav's own seven destinations may claim to be current:
  // a page not in the nav marking one of them highlights the wrong thing.
  const wrong = shown.filter(p => {
    const nav = fs.readFileSync(p, 'utf8').split('id="navLinks"')[1].split('</nav>')[0];
    const m = nav.match(/<a href="([^"]*)"[^>]*aria-current="page"/);
    if (!m) return false;
    return navTarget(p, m[1]) !== navTarget(p, '');
  });
  if (wrong.length) throw new Error('marks a nav link aria-current that is not this page: ' + wrong.join(', '));
  // Seven is what was measured to fit down to 901px. Eight has not been.
  // (Six since 27 Dec 2026: Download is the button beside them.)
  if (count > 7) throw new Error(count + ' nav links — only seven have been measured to fit; re-measure before adding another');
  return count + ' links, identical everywhere';
});

check('The Features menu, the grid and /features/ lead somewhere, in every language', () => {
  // The menu is written by a script (menu/<code>.js), so the link checks on
  // the pages themselves never see its lines. Every line must go to a page of
  // that language that exists, and to a section that is on it.
  execFileSync(process.execPath, ['scripts/make-features.js', '--check'], { stdio: 'pipe' });
  const F = require('./make-features.js');
  const bad = [], ids = new Map();
  let n = 0;
  const hold = (code, href, from) => {
    n++;
    const [p, hash] = href.split('#');
    const file = p.slice(1) + (p.endsWith('/') ? 'index.html' : '');
    if (code !== 'en' && !p.startsWith('/' + code + '/')) bad.push(`${from}: ${href} leaves the language`);
    if (!fs.existsSync(file)) { bad.push(`${from}: ${href} has no page`); return; }
    if (!hash) return;
    if (!ids.has(file)) ids.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\bid="([^"]+)"/g)].map(m => m[1])));
    if (!ids.get(file).has(hash)) bad.push(`${from}: ${href}: no such section`);
  };
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  for (const { code } of pages.LOCALES) {
    const M = F.menuData(code), dir = code === 'en' ? '' : code + '/';
    for (const g of M.groups) for (const l of g.l) hold(code, l[0], 'menu/' + code + '.js');
    hold(code, M.all[0], 'menu/' + code + '.js');
    for (const [, h] of F.grid(code).matchAll(/href="([^"]+)"/g)) hold(code, h, dir + 'index.html');
    if (!fs.readFileSync(dir + 'index.html', 'utf8').includes('class="ev-grid"')) bad.push(dir + 'index.html: no grid');
    if (!sitemap.includes(`<loc>https://khaytapp.com/${dir}features/</loc>`)) bad.push(`sitemap.xml: no /${dir}features/`);
  }
  // At most six words under a name in the menu (Turki, 27 Dec 2026).
  for (const g of F.menuData('en').groups) for (const l of g.l) if (l[2].split(/\s+/).length > 6) bad.push(`menu: "${l[2]}" is over six words`);
  // The link and its script on every page; the 404 and the three payment
  // pages change language in place, so they keep the plain link.
  for (const p of pages()) {
    if (pages.REDIRECTS.includes(p)) continue;
    const html = fs.readFileSync(p, 'utf8'), { code } = pages.localeOf(p);
    if (/href="[^"]*#features"/.test(html.replace(/<!--[\s\S]*?-->/g, ''))) bad.push(p + ': links to #features, not to /features/');
    if (pages.NOINDEX.has(p)) continue;
    if (!/<a href="[^"]*features\/" class="nav-feats[ "]/.test(html)) bad.push(p + ': no plain Features link in the nav');
    if (!new RegExp(`<script defer src="[^"]*menu/${code}\\.js\\?v=`).test(html)) bad.push(p + `: does not load menu/${code}.js`);
  }
  if (bad.length) throw new Error(bad.slice(0, 20).join('\n'));
  return n + ' lines';
});

// In right-to-left text a menu path reads from the right, so the arrow to the
// next step is ←. ▸ is not mirrored and points back at the parent there: the
// help centre's Arabic said «الإعدادات ▸ عام» in 60 places (Dec 2026). The
// generator refuses it too; this catches a page edited by hand. The help pages,
// the privacy policy and the terms, where menu paths are named.
// The rule: Khayt-proposals/arabic-review-dec6/arabic-path-separators.md.
check('Arabic help and policy text writes menu paths with ←, not ▸', () => {
  const bad = [];
  for (const p of pages().filter(f => /^(ar\/)?(help|privacy|terms)\//.test(f))) {
    for (const run of fs.readFileSync(p, 'utf8').split(/<[^>]+>/)) {
      if (/[؀-ۿ]/.test(run) && run.includes('▸')) bad.push(p + ': ' + run.trim().slice(0, 70));
    }
  }
  if (bad.length) throw new Error(bad.length + ' Arabic text run(s) with ▸ — use ←:\n' + bad.slice(0, 12).join('\n'));
  return 'none';
});

check('Images carry intrinsic dimensions', () => {
  // Without width/height the page reflows when each one loads.
  const bad = [];
  for (const p of pages()) {
    for (const m of fs.readFileSync(p, 'utf8').matchAll(/<img\b[^>]*>/g)) {
      if (!/\bwidth=/.test(m[0]) || !/\bheight=/.test(m[0])) bad.push(p + ': ' + m[0].slice(0, 70));
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return 'all sized';
});

check('Sized images are not squashed by their own attributes', () => {
  // The other half of the check above, and the reason it needs one.
  //
  // width="1440" height="940" are PRESENTATION ATTRIBUTES: they set the width
  // and height properties at zero specificity. A rule like
  // `.frame img.shot { width: 100% }` beats the width one and leaves the
  // height one standing, so the image renders at its full intrinsic height
  // against a scaled width — the hero and the gallery shipped at 611x940
  // instead of 611x399, squashed and running under the next section.
  //
  // So: any selector that sets width on an <img> must also settle height.
  const css = fs.readFileSync('styles.css', 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');           // comments carry example code
  const offenders = [];
  for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const sel = m[1].trim(), body = m[2];
    if (!/\bimg\b/.test(sel)) continue;
    if (!/(^|;|\s)width\s*:/.test(body)) continue;
    if (/(^|;|\s)height\s*:/.test(body)) continue;
    if (/(^|;|\s)aspect-ratio\s*:/.test(body)) continue;
    offenders.push(sel);
  }
  if (offenders.length) {
    throw new Error('these set width on an img without settling height ' +
      '(add `height: auto`):\n  ' + offenders.join('\n  '));
  }
  return 'width always paired with height';
});

check('Every screenshot has an up-to-date WebP', () => {
  // <picture> asks for the WebP first. A PNG with no sibling, or with one
  // older than itself after a re-capture, means visitors are served either a
  // 404 fallback or last month's screenshot under this month's caption.
  const pngs = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = path.join(dir, e.name);
      if (e.isDirectory()) walk(rel);
      else if (e.name.endsWith('.png')) pngs.push(rel);
    }
  })('screenshots');
  const stale = [];
  for (const png of pngs) {
    const webp = png.replace(/\.png$/, '.webp');
    if (!fs.existsSync(webp)) { stale.push(webp + ' (missing)'); continue; }
    if (fs.statSync(png).mtimeMs > fs.statSync(webp).mtimeMs + 1000) stale.push(webp + ' (older than its PNG)');
  }
  if (stale.length) {
    throw new Error('run `node scripts/make-webp.js`:\n' + stale.slice(0, 10).join('\n') +
      (stale.length > 10 ? `\n...and ${stale.length - 10} more` : ''));
  }
  return pngs.length + ' pairs';
});

// Pixel width of a WebP, read from its header: the simple-lossy (VP8 ),
// lossless (VP8L) and extended (VP8X) layouts keep it in different places.
function webpWidth(file) {
  const b = fs.readFileSync(file);
  if (b.slice(0, 4).toString() !== 'RIFF' || b.slice(8, 12).toString() !== 'WEBP') throw new Error(file + ' is not a WebP file');
  const kind = b.slice(12, 16).toString();
  if (kind === 'VP8 ') return b.readUInt16LE(26) & 0x3fff;
  if (kind === 'VP8L') return 1 + (b.readUInt16LE(21) & 0x3fff);
  if (kind === 'VP8X') return 1 + b.readUIntLE(24, 3);
  throw new Error(file + ': unknown WebP chunk ' + kind);
}

check('Every narrower screenshot copy exists, is current and is the width it says', () => {
  // The hero and the screenshots offer 640/1080/1600px copies through srcset, and a
  // phone picks one by the number in its name. A missing copy is a broken
  // image on exactly the devices nobody tests on; a stale one is last month's
  // screen; and a copy whose real width is not its descriptor makes the
  // browser pick the wrong one and scale it. make-webp.js writes them, so its
  // width list and app.js's (which builds the home page's srcsets) must agree.
  const listOf = (file, re) => {
    const m = fs.readFileSync(file, 'utf8').match(re);
    if (!m) throw new Error('could not find the width list in ' + file);
    return m[1].split(',').map(Number).join(',');
  };
  const made = listOf('scripts/make-webp.js', /const WIDTHS = \[([\d, ]+)\]/);
  const offered = listOf('app.js', /var SHOT_WIDTHS = \[([\d, ]+)\]/);
  if (made !== offered) throw new Error(`make-webp.js writes ${made} but app.js offers ${offered}`);
  const widths = made.split(',').map(Number);

  // app.js describes the Mac app's captures by CAPTURES.mac.w/h, because it
  // cannot measure a file before naming it. Hold every PNG in that folder to them.
  const plats = [...fs.readFileSync('app.js', 'utf8').matchAll(/(\w+):\s*\{ dir: '([^']+)', w: (\d+), h: (\d+)/g)]
    .map(m => ({ name: m[1], dir: m[2], w: Number(m[3]), h: Number(m[4]) }));
  if (!plats.some(p => p.dir === 'screenshots/mac/')) throw new Error('could not read CAPTURES from app.js');

  const bad = [];
  let n = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = path.join(dir, e.name);
      if (e.isDirectory()) { walk(rel); continue; }
      if (!e.name.endsWith('.png')) continue;
      const png = fs.readFileSync(rel);
      const w = png.readUInt32BE(16);
      for (const p of plats) {
        if (!rel.startsWith(p.dir) || !/-(en|ar)\.png$/.test(e.name) || /^demo-/.test(e.name)) continue;
        const h = png.readUInt32BE(20);
        if (w !== p.w || h !== p.h) bad.push(`${rel} is ${w}x${h} but app.js CAPTURES.${p.name} says ${p.w}x${p.h}`);
      }
      for (const v of widths) {
        if (v >= w) continue;
        const out = rel.replace(/\.png$/, '-' + v + 'w.webp');
        n++;
        if (!fs.existsSync(out)) { bad.push(out + ' (missing)'); continue; }
        if (fs.statSync(rel).mtimeMs > fs.statSync(out).mtimeMs + 1000) bad.push(out + ' (older than its PNG)');
        const real = webpWidth(out);
        if (real !== v) bad.push(`${out} is ${real}px wide, not ${v}`);
      }
    }
  })('screenshots');
  if (bad.length) throw new Error('run `node scripts/make-webp.js`:\n' + bad.join('\n'));
  return n + ' copies at ' + made;
});

check('Every srcset candidate exists and is the width it claims', () => {
  // The link check reads src= and href=, never srcset=, so a typo in one
  // candidate was invisible to it — and only the devices that pick that
  // candidate would see the hole.
  const bad = [];
  let n = 0;
  for (const p of pages()) {
    const dir = path.dirname(p);
    for (const tag of fs.readFileSync(p, 'utf8').matchAll(/<(?:source|img)\b[^>]*\bsrcset="([^"]+)"[^>]*>/g)) {
      const cands = tag[1].split(',').map(c => c.trim().split(/\s+/));
      if (cands.some(c => /w$/.test(c[1] || '')) && !/\bsizes="/.test(tag[0])) {
        bad.push(p + ': width descriptors with no sizes — the browser assumes 100vw: ' + tag[0].slice(0, 80));
      }
      for (const [url, desc] of cands) {
        n++;
        const file = url.startsWith('/') ? path.join(ROOT, url) : path.join(dir, url);
        if (!fs.existsSync(file)) { bad.push(p + ': missing ' + url); continue; }
        const m = /^(\d+)w$/.exec(desc || '');
        if (m && file.endsWith('.webp') && webpWidth(file) !== Number(m[1])) {
          bad.push(`${p}: ${url} is ${webpWidth(file)}px wide but is offered as ${desc}`);
        }
      }
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return n + ' candidates';
});

check('Every page loads the same self-hosted fonts', () => {
  // The fonts were a Google Fonts stylesheet on every page, copied by hand
  // into each new one — so the cheap way to regress is one page (a new blog
  // post, the 404) quietly going back to it, or loading a second setup
  // beside the first. Every page must load fonts/fonts.css and preload the
  // heading face, and nothing from fonts.googleapis.com.
  const want = 'preload=fonts/archivo-latin.woff2 css=fonts/fonts.css';
  const WANT_AR = 'preload=fonts/ibm-plex-sans-arabic-arabic-400.woff2 preload=fonts/ibm-plex-sans-arabic-arabic-700.woff2 css=fonts/fonts.css';
  const bad = [];
  for (const p of pages().concat(['scripts/post-template.html'])) {
    const html = fs.readFileSync(p, 'utf8');
    const head = html.split('</head>')[0];
    if (/fonts\.(googleapis|gstatic)\.com/.test(head)) bad.push(p + ': still loads Google Fonts');
    // post-template.html is written to blog/, so it resolves from there.
    const at = p === 'scripts/post-template.html' ? 'blog/x.html' : p;
    const preloads = [...head.matchAll(/<link rel="preload" href="([^"]+)" as="font" type="font\/woff2" crossorigin>/g)]
      .map(m => navTarget(at, m[1]));
    const sheets = [...head.matchAll(/<link rel="stylesheet" href="([^"]*fonts[^"]*)">/g)].map(m => navTarget(at, m[1].replace(/\?v=[0-9a-f]+$/, "")));
    const got = preloads.map(x => 'preload=' + x).concat(sheets.map(x => 'css=' + x)).join(' ');
    // An Arabic page's first paint is Arabic, so it preloads the Arabic body
    // and heading faces instead (make-ar.js, make-ar-pages.js).
    const w = p.startsWith('ar/') ? WANT_AR : want;
    if (got !== w) bad.push(`${p}: has "${got}", want "${w}"`);
    // The preload must come before any stylesheet, or it starts no earlier
    // than the @font-face that would have found the file anyway.
    if (head.indexOf('rel="preload"') > head.indexOf('rel="stylesheet"')) bad.push(p + ': the font preload comes after a stylesheet');
  }

  const css = fs.readFileSync('fonts/fonts.css', 'utf8');
  for (const m of css.matchAll(/url\(([^)]+)\)/g)) {
    if (!fs.existsSync(path.join('fonts', m[1]))) bad.push('fonts/fonts.css names ' + m[1] + ', which is not in fonts/');
  }
  if (!css.includes('url(archivo-latin.woff2)')) bad.push('pages preload archivo-latin.woff2, but fonts.css no longer uses it');
  // Every family styles.css asks for first must be one fonts.css provides,
  // with its licence beside it.
  const families = new Set([...fs.readFileSync('styles.css', 'utf8').matchAll(/--font-[a-z]+:\s*"([^"]+)"/g)].map(m => m[1]));
  for (const f of families) {
    if (!css.includes("font-family: '" + f + "'")) bad.push('styles.css uses ' + f + ' but fonts/fonts.css does not define it');
    const ofl = 'fonts/OFL-' + f.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.txt';
    if (!fs.existsSync(ofl)) bad.push(ofl + ' is missing — the OFL has to ship with the font');
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return families.size + ' families, identical on ' + pages().length + ' pages and the post template';
});

check('releases.json is a usable release list', () => {
  // The home page reads it before the GitHub API, and the sync-release
  // workflow rewrites it. A file that parses but has lost its stable release
  // or its download assets would leave the download card on the version
  // index.html was last synced to, with every check green.
  const { releases } = JSON.parse(fs.readFileSync('releases.json', 'utf8'));
  if (!Array.isArray(releases) || !releases.length) throw new Error('no releases in releases.json');
  const bad = [];
  for (const r of releases) {
    for (const k of ['tag', 'name', 'date', 'html_url']) if (!r[k]) bad.push((r.tag || '?') + ': no ' + k);
    if (typeof r.prerelease !== 'boolean') bad.push(r.tag + ': prerelease is not a boolean');
    if (/\n/.test(r.note || '')) bad.push(r.tag + ': note spans lines — it should be one unwrapped paragraph');
  }
  const stable = releases.find(r => !r.prerelease);
  if (!stable) bad.push('no stable release');
  else if (!stable.assets || !stable.assets.length) bad.push(stable.tag + ' (newest stable) has no assets to link');
  if (bad.length) throw new Error(bad.join('\n') + '\nRegenerate: gh api \'repos/khaytapp/Khayt/releases?per_page=30\' | node scripts/make-releases.js');
  return releases.length + ' releases, newest stable ' + stable.tag;
});

check('The design-token file round-trips styles.css', () => {
  // .design-sync/package/styles/khayt.css is generated from styles.css for the
  // design system. Its extractor once wrote a file with most tokens missing
  // and nothing noticed, so its tests run here: every token, light and dark,
  // against the stylesheet and against its hand-written fallback values.
  try {
    execFileSync(process.execPath, ['--test', '.design-sync/test-extract-tokens.mjs'], { stdio: 'pipe' });
  } catch (e) {
    const out = String(e.stdout || '') + String(e.stderr || '');
    const why = (out.match(/AssertionError[^\n]*\n?[^\n]*/) || [''])[0].replace(/\s+/g, ' ').trim();
    throw new Error('node --test .design-sync/test-extract-tokens.mjs failed' + (why ? ': ' + why : '') +
      '\nIf styles.css changed, run `node .design-sync/extract-tokens.mjs` and commit the result.');
  }
  return 'light, dark and deep';
});

check('Focus and reduced-motion rules exist', () => {
  // There were none in 45KB of CSS: keyboard users got the UA default outline
  // on custom dark buttons, and nineteen transitions ran regardless.
  const css = fs.readFileSync('styles.css', 'utf8');
  const problems = [];
  if (!css.includes(':focus-visible')) problems.push('no :focus-visible rule');
  if (!css.includes('prefers-reduced-motion')) problems.push('no prefers-reduced-motion block');
  if (problems.length) throw new Error(problems.join('; '));
  return 'present';
});

check('robots.txt still lets crawlers in', () => {
  // The policy is deliberate and written down in the file itself; this only
  // guards against it being reversed by accident — a stray Disallow: / on the
  // wildcard agent, or the sitemap line going missing.
  //
  // It cannot see the bigger risk: Cloudflare's managed robots.txt replaces
  // this file at the edge, so a green check here does not prove the served
  // file says the same thing. That is why the file leads with where the
  // setting lives.
  const txt = fs.readFileSync('robots.txt', 'utf8');
  const lines = txt.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  const problems = [];

  let agent = null, wildcardDisallowsAll = false;
  for (const line of lines) {
    const m = /^user-agent:\s*(.+)$/i.exec(line);
    if (m) { agent = m[1].trim(); continue; }
    if (agent === '*' && /^disallow:\s*\/\s*$/i.test(line)) wildcardDisallowsAll = true;
  }
  if (wildcardDisallowsAll) problems.push('User-agent: * is Disallow: / — that blocks the whole site');
  if (!/^sitemap:\s*https:\/\/khaytapp\.com\/sitemap\.xml$/im.test(txt)) problems.push('the Sitemap line is missing or wrong');
  if (problems.length) throw new Error(problems.join('; '));
  return 'crawlable, sitemap declared';
});

check('Every page is in each language it must be, and names them all', () => {
  // Arabic used to be a localStorage flag with no URL, so it could not be
  // shared or indexed. Then it was ?lang=ar — the same file, whose canonical
  // is the English URL, so search engines folded it into the English page.
  // Every page has a real Arabic copy at /ar/<same path> now, and both halves
  // of each pair name both: en, ar, and x-default = en.
  //
  // Since 11 Dec 2026 (Turki) the site is in every language the app speaks:
  // a page ships in all nine, each copy at /<locale>/<same path>, and every
  // copy names every other one. Only the pages in pages.EN_AR_BACKLOG (not yet
  // translated) and pages.EN_AR_LEGAL (privacy and terms, waiting on Turki)
  // may be English and Arabic alone; any other page missing a language fails.
  const bad = [];
  const all = new Set(pages());
  let nine = 0;
  // 404.html is excluded: it is noindex, so it has no canonical to alternate.
  for (const p of pages().filter(f => !pages.NOINDEX.has(f))) {
    const html = fs.readFileSync(p, 'utf8');
    const { en } = pages.localeOf(p);
    const pair = pages.EN_AR_BACKLOG.has(en) || pages.EN_AR_LEGAL.has(en);
    const need = pages.LOCALES.filter(l => !pair || l.code === 'en' || l.code === 'ar');
    if (!pair && p === en) nine++;
    const fileIn = code => (code === 'en' ? '' : code + '/') + en;
    for (const l of need) {
      if (!fs.existsSync(fileIn(l.code)) || !all.has(fileIn(l.code))) { if (p === en) bad.push(`${en}: no ${l.hreflang} copy at ${fileIn(l.code)}`); continue; }
    }
    const want = Object.fromEntries(need.map(l => [l.hreflang, publicUrl(fileIn(l.code))]));
    want['x-default'] = publicUrl(en);
    for (const [l, url] of Object.entries(want)) {
      const got = [...html.matchAll(new RegExp('<link rel="alternate" hreflang="' + l + '" href="([^"]*)">', 'g'))].map(m => m[1]);
      if (got.length !== 1 || got[0] !== url) bad.push(`${p}: hreflang="${l}" is ${got.join(', ') || 'missing'}, should be ${url}`);
    }
    // And nothing extra: a hreflang for a language this page is not in.
    const declared = [...html.matchAll(/<link rel="alternate" hreflang="([^"]*)"/g)].map(m => m[1]);
    for (const d of declared) if (!(d in want)) bad.push(`${p}: declares hreflang="${d}", which this page is not in`);
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return `${nine} page(s) in all ${pages.LOCALES.length} languages; ${pages.EN_AR_BACKLOG.size} still en + ar (backlog), ${pages.EN_AR_LEGAL.size} en + ar until approved`;
});

/* ---------- 7. What search engines and share cards read ---------- */

// A page's public URL, the same mapping the sitemap check uses.
function publicUrl(p) {
  return 'https://khaytapp.com/' + (p === 'index.html' ? '' : p.replace(/(^|\/)index\.html$/, '$1'));
}

function decode(s) {
  return s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

check('Every page has one canonical, and it is its own URL', () => {
  // A canonical copied from the page a new one was built from tells Google
  // the new page is a duplicate of the old one, and it quietly drops out of
  // the index. og:url is held to the same URL, for the same copy-paste.
  //
  // 404.html is the exception the other way: it is noindex and served at
  // every mistyped URL, so a canonical on it would claim all of them are
  // /404.html. It must have none.
  const bad = [];
  for (const p of pages()) {
    const html = fs.readFileSync(p, 'utf8');
    const canon = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(m => m[1]);
    if (pages.NOINDEX.has(p)) {
      if (canon.length) bad.push(p + ': has a canonical (' + canon[0] + ') — it is served at every missing URL');
      if (!/<meta name="robots" content="[^"]*noindex/.test(html)) bad.push(p + ': not noindex');
      continue;
    }
    const want = publicUrl(p);
    if (canon.length !== 1) bad.push(`${p}: ${canon.length} canonical links`);
    else if (canon[0] !== want) bad.push(`${p}: canonical ${canon[0]}, should be ${want}`);
    const og = html.match(/<meta property="og:url" content="([^"]*)"/);
    if (og && og[1] !== want) bad.push(`${p}: og:url ${og[1]}, should be ${want}`);
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return pages().length - pages.NOINDEX.size + ' pages self-canonical';
});

check('Titles and descriptions fit a search result, and are unique', () => {
  // Google cuts a title at about 65 characters and a description at about
  // 160, and rewrites one it finds too short to say anything. The home page's
  // description was 364 characters and the blog's title was "Blog — Khayt".
  //
  // The language switch rewrites both from data-page-*-en/ar on every page
  // but the home page (app.js does that one from its own dictionary), so the
  // Arabic pair is held to the same limits, and the English pair must be
  // exactly what the head says — otherwise the page's description changes the
  // moment the script runs, in English.
  const LIMIT = { title: [15, 65], desc: [50, 160] };
  const bad = [];
  const seen = { title: new Map(), desc: new Map() };
  const len = s => [...s].length;
  const CJK = { title: [8, 40], desc: [30, 100] };
  function take(p, kind, lang, value) {
    const [lo, hi] = (lang === 'ja' || lang === 'zh' ? CJK : LIMIT)[kind];
    const n = len(value);
    if (n < lo || n > hi) bad.push(`${p}: ${lang} ${kind} is ${n} characters (want ${lo}-${hi}): ${value}`);
    const key = lang + ' ' + kind + ' ' + value;
    if (seen[kind].has(key)) bad.push(`${p}: same ${lang} ${kind} as ${seen[kind].get(key)}`);
    else seen[kind].set(key, p);
  }
  for (const p of pages()) {
    const html = fs.readFileSync(p, 'utf8');
    const title = html.match(/<title>([^<]*)<\/title>/);
    const desc = html.match(/<meta name="description" content="([^"]*)"/);
    if (!title || !desc) { bad.push(p + ': no <title> or no meta description'); continue; }
    const attr = name => { const m = html.match(new RegExp('data-page-' + name + '="([^"]*)"')); return m && decode(m[1]); };
    // An Arabic copy's head is its English page's Arabic pair, which that
    // page already held to the limits and to uniqueness above.
    if (p.startsWith('ar/') && attr('title-ar') !== null) {
      if (attr('title-ar') !== decode(title[1])) bad.push(`${p}: <title> is not data-page-title-ar`);
      if (attr('desc-ar') !== decode(desc[1])) bad.push(`${p}: the meta description is not data-page-desc-ar`);
      continue;
    }
    // A one-language-per-URL page (the landing pages) is held to its own
    // language's limits: Chinese and Japanese fit about half as many
    // characters in a result as Latin script.
    const code = pages.localeOf(p).code;
    take(p, 'title', code, decode(title[1]));
    take(p, 'desc', code, decode(desc[1]));
    if (attr('title-en') !== null || attr('desc-en') !== null) {
      if (attr('title-en') !== decode(title[1])) bad.push(`${p}: data-page-title-en differs from <title>`);
      if (attr('desc-en') !== decode(desc[1])) bad.push(`${p}: data-page-desc-en differs from the meta description`);
      if (attr('title-ar') === null || attr('desc-ar') === null) bad.push(p + ': no Arabic title or description');
      else { take(p, 'title', 'ar', attr('title-ar')); take(p, 'desc', 'ar', attr('desc-ar')); }
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return pages().length + ' pages, both languages';
});

check('Every share image has alt text', () => {
  // og:image without og:image:alt is a picture a screen reader announces as
  // nothing at all wherever the link is shared.
  const bad = pages().filter(p => {
    const html = fs.readFileSync(p, 'utf8');
    return /property="og:image"/.test(html) && !/<meta property="og:image:alt" content="[^"]{10,}"/.test(html);
  });
  if (bad.length) throw new Error('og:image with no og:image:alt: ' + bad.join(', '));
  return 'described';
});

check('Controls that hide their text still have a name', () => {
  // Below 1060px the nav's download button hides its word and keeps the
  // icon, which left a link with no accessible name at all. And the language
  // toggle had an aria-label, "Switch language to Arabic", that replaced its
  // visible "العربية" — so a voice-control user saying the word on the button
  // matched nothing (WCAG 2.5.3). Its name is its content now, with the
  // phrase in a screen-reader-only span, so it must NOT carry an aria-label.
  const bad = [];
  for (const p of pages()) {
    const html = fs.readFileSync(p, 'utf8');
    for (const m of html.matchAll(/<(a|button)\b([^>]*)>((?:(?!<\/\1>)[\s\S])*?class="hide-sm"[\s\S]*?)<\/\1>/g)) {
      if (!/\baria-label="[^"]+"/.test(m[2])) bad.push(p + ': <' + m[1] + '> hides its text with no aria-label');
      else if (!/\bdata-i18n-aria="/.test(m[2])) bad.push(p + ': <' + m[1] + '> aria-label has no data-i18n-aria, so it stays English in Arabic');
    }
    const toggle = html.match(/<button[^>]*id="navLang"[^>]*>/);
    if (toggle && /aria-label=/.test(toggle[0])) bad.push(p + ': the language toggle has an aria-label, which hides its visible word');
  }
  for (const f of ['app.js', 'site.js']) {
    if (/navLang[\s\S]{0,800}setAttribute\('aria-label'/.test(fs.readFileSync(f, 'utf8'))) bad.push(f + ': sets an aria-label on the language toggle');
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return 'named';
});

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
