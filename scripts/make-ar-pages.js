#!/usr/bin/env node
/* ============================================================
   Write the Arabic copies of the sub-pages: ar/services.html, ar/privacy/,
   ar/terms/, ar/blog/ and ar/blog/<post>.html.
   ------------------------------------------------------------
   The sub-pages carry both languages already — the prose as two [data-lang]
   blocks, the short strings in site.js's CHROME and the page's PAGE_STRINGS —
   and switch between them in place. Their Arabic URL was the same file with
   ?lang=ar, whose canonical is the English URL, so a search engine folded it
   into the English page and never indexed the Arabic at all. The home page
   had the same problem and got its own file (scripts/make-ar.js); this does
   the same for every other page, from the English file, so the two can never
   say different things:

     · every data-i18n / data-i18n-aria element takes its Arabic from CHROME
       or the page's PAGE_STRINGS (site.js's own lookup order);
     · [data-lang="en"] blocks are hidden and [data-lang="ar"] ones shown;
     · <time datetime> shows the Arabic date, formatted as site.js formats it;
     · services' three grids and the blog's post cards are rendered in Arabic
       from the same functions the browser calls;
     · <html lang dir>, <body dir>, <title>, description, Open Graph, the
       JSON-LD of a post, and the canonical point at the /ar/ URL;
     · every relative URL is made root-absolute, and a link to a page that
       has an Arabic copy points at that copy (/ar/...). In-page "#x" links
       are left alone: there is no <base>, so they stay on this page.

   It also writes the English page's own hreflang alternates, so the copies
   always name each other (x-default = en).

   A page that is in all nine languages (in AR_SOURCES and off
   pages.EN_AR_BACKLOG and EN_AR_LEGAL) also gets a copy in each of the seven
   others, at /<code>/<same path>, from scripts/page-text/<code>/*.json: maps
   from each English string to its translation, for every [data-lang="en"]
   block (its inner HTML, whole), every data-i18n string (CHROME, the page's
   PAGE_STRINGS), the page's title and description. Those copies are marked
   data-static-lang: they are in their language as HTML, and site.js gives
   them the nav and nothing else. All nine carry the landing pages' language
   menu instead of the en/ar button. A string missing from a translation
   fails the build; `--strings <code>` prints the ones a language still lacks,
   as a JSON object to fill in.

   site.js still runs on the copy, starts it in Arabic because it is under
   /ar/, and its language button navigates to the English page.

     node scripts/make-ar-pages.js           # write every copy
     node scripts/make-ar-pages.js --check   # exit 1 if any copy is stale

   Nothing the release bots edit lives on these pages, so unlike make-ar.js
   --check compares byte for byte.
   ============================================================ */
'use strict';

const fs = require('fs');
const crypto = require('crypto');
const { apply: colorScheme } = require('./color-scheme.js');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);
const SITE = 'https://khaytapp.com';
const pages = require('./pages.js');
const FEATS = require('./make-features.js');

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = t => esc(t).replace(/"/g, '&quot;');
const unattr = t => t.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

require(path.join(ROOT, 'data.js'));
require(path.join(ROOT, 'render.js'));
require(path.join(ROOT, 'blog', 'posts.js'));
require(path.join(ROOT, 'services.js'));
const DATA = globalThis.KHAYT_DATA;
// The share card's picture description, from app.js's DICT (as make-ar.js uses it).
const OG_ALT = (() => {
  const src = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const m = src.match(/'meta\.ogalt':\s*(\{[^\n]*\}),\n/);
  if (!m) throw new Error('make-ar-pages: no meta.ogalt in app.js');
  return vm.runInNewContext('(' + m[1] + ')');
})();
const RENDER = globalThis.KHAYT_RENDER;
const POSTS = globalThis.KHAYT_POSTS;
const SERVICES = globalThis.KHAYT_SERVICES;

// The object literal that follows `marker` in `src`, evaluated. Braces are
// counted outside string literals, so a "{n}" inside a string is not one.
function literalAfter(src, marker, where) {
  const at = src.indexOf(marker);
  if (at === -1) return null;
  const open = src.indexOf('{', at);
  let depth = 0, quote = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return vm.runInNewContext('(' + src.slice(open, i + 1) + ')');
  }
  throw new Error('make-ar-pages: unterminated ' + marker + ' in ' + where);
}

const CHROME = literalAfter(fs.readFileSync('site.js', 'utf8'), 'var CHROME = {', 'site.js');

// A page's own strings: an inline `window.PAGE_STRINGS = {` in the page, or —
// for services.html — the one in services.js, which it loads.
function pageStrings(file, html) {
  return literalAfter(html, 'window.PAGE_STRINGS = {', file) ||
    (/<script src="(?:\.\.\/|\/)?services\.js(?:\?v=[0-9a-f]+)?">/.test(html) ? literalAfter(fs.readFileSync('services.js', 'utf8'), 'window.PAGE_STRINGS = {', 'services.js') : {});
}

function one(html, re, fn, what, file) {
  let n = 0;
  const out = html.replace(re, (...m) => { n++; return fn(...m); });
  if (n !== 1) throw new Error(`make-ar-pages: ${file}: expected exactly one ${what}, found ${n}`);
  return out;
}

// https://khaytapp.com/privacy/ for privacy/index.html, and so on.
const publicPath = file => file.replace(/(^|\/)index\.html$/, '$1');
const enUrl = file => SITE + '/' + publicPath(file);
const arUrl = file => SITE + '/ar/' + publicPath(file);

// The English page's alternates: itself, its Arabic copy, and itself again
// as the default. Written here so the pair can never disagree.
function alternates(file) {
  const langs = nine(file) ? pages.LOCALES : pages.LOCALES.filter(l => l.code === 'en' || l.code === 'ar');
  return langs.map(l => `<link rel="alternate" hreflang="${l.hreflang}" href="${urlIn(l.code, file)}">\n`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${enUrl(file)}">`;
}
function withAlternates(file, html) {
  return one(html,
    /<link rel="alternate" hreflang="en" href="[^"]*">\n(?:<link rel="alternate" hreflang="[^"x]*" href="[^"]*">\n)*<link rel="alternate" hreflang="x-default" href="[^"]*">/g,
    () => alternates(file), 'hreflang alternates', file);
}

// ---------- The seven other languages ----------
const LOCALES = pages.LOCALES;
const OTHER = LOCALES.filter(l => l.code !== 'en' && l.code !== 'ar');
const nine = file => !pages.EN_AR_BACKLOG.has(file) && !pages.EN_AR_LEGAL.has(file);
const urlIn = (code, file) => SITE + '/' + (code === 'en' ? '' : code + '/') + publicPath(file);
const MENU_NAME = Object.assign({}, require('./landing-text-intl.js').CHROME, { en: require('./landing-text.js').CHROME.en });

// scripts/page-text/<code>/*.json, merged: English string -> translation.
const TEXT = {};
for (const l of OTHER) {
  TEXT[l.code] = {};
  const dir = path.join('scripts', 'page-text', l.code);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
    Object.assign(TEXT[l.code], JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  }
}

// The nav's language menu (the landing pages' markup): a plain link to the
// page in each language, the current one marked.
function langMenu(code, file) {
  const loc = LOCALES.find(l => l.code === code);
  const items = LOCALES.map(l => `<li><a href="/${l.code === 'en' ? '' : l.code + '/'}${publicPath(file)}" hreflang="${l.hreflang}" lang="${l.hreflang}"${l.code === code ? ' aria-current="page"' : ''}>${esc(l.name)}</a></li>`).join('');
  return `<details class="lang-menu"><summary class="lang-toggle"><span aria-hidden="true">🌐</span> <span class="sr-only">${esc(MENU_NAME[code].language)}: </span><span lang="${loc.hreflang}">${esc(loc.name)}</span></summary><ul class="lang-menu-list">${items}</ul></details>`;
}
const MENU_RE = /<button class="lang-toggle" id="navLang">[\s\S]*?<\/button>|<details class="lang-menu">[\s\S]*?<\/details>/g;

// Every element carrying data-lang="en" or "ar", whole (nested tags of the
// same name counted), handed to fn and replaced by what it returns.
function langBlocks(html, file, fn) {
  const re = /<(\w+)\b([^>]*\sdata-lang="(en|ar)"[^>]*)>/g;
  let out = '', last = 0, m;
  while ((m = re.exec(html))) {
    const tag = m[1], start = m.index, openEnd = re.lastIndex;
    const tagRe = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'g');
    tagRe.lastIndex = openEnd;
    let depth = 1, t, end = -1;
    while ((t = tagRe.exec(html))) {
      if (t[1]) { if (--depth === 0) { end = t.index; break; } } else if (!/\/>$/.test(t[0])) depth++;
    }
    if (end === -1) throw new Error(`make-ar-pages: ${file}: unclosed <${tag} data-lang>`);
    out += html.slice(last, start) + fn({ tag, attrs: m[2], lang: m[3], inner: html.slice(openEnd, end) });
    last = end + tag.length + 3;
    re.lastIndex = last;
  }
  return out + html.slice(last);
}

// The English strings a page shows, which each translation must cover.
function englishOf(file, en) {
  const dict = Object.assign({}, pageStrings(file, en), CHROME);
  const out = new Set([OG_ALT.en]);
  for (const m of en.matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)) if (dict[m[1]]) out.add(dict[m[1]].en);
  langBlocks(en, file, b => { if (b.lang === 'en') out.add(b.inner); return ''; });
  const attrOf = n => { const m = en.match(new RegExp('data-page-' + n + '="([^"]*)"')); return m && unattr(m[1]); };
  out.add(attrOf('title-en')); out.add(attrOf('desc-en'));
  if (usesServices(en)) for (const s of servicesEnglish()) out.add(s);
  for (const p of postsShown(file, en)) for (const s of [p.tag.en, p.t.en, p.d.en]) out.add(s);
  // The index's cards carry two dictionary strings of their own.
  if (postsShown(file, en).length) for (const k of ['bl.more', 'bl.latest']) if (dict[k]) out.add(dict[k].en);
  return [...out].filter(Boolean);
}

// services.html renders its grids from data.js and services.js. A copy in a
// third language prerenders them in that language, and loads
// /<code>/services-text.js (the map for just those strings) so a click redraws
// them in it too.
const usesServices = html => /<script src="(?:\.\.\/|\/)?services\.js(?:\?v=[0-9a-f]+)?">/.test(html);
function servicesEnglish() {
  const out = new Set();
  (function walk(o) {
    if (!o || typeof o !== 'object') return;
    if (typeof o.en === 'string' && typeof o.ar === 'string') { out.add(o.en); return; }
    for (const k in o) if (Object.prototype.hasOwnProperty.call(o, k)) walk(o[k]);
  })([DATA.plans, DATA.betaFree, DATA.cloud, SERVICES.pairs()]);
  return [...out].filter(Boolean);
}
// The posts whose card strings a page carries: the index shows every card; a
// post names itself in its structured data.
const postOf = file => POSTS.find(p => file === 'blog/' + p.slug + '.html');
function postsShown(file, html) {
  if (/<!-- PRERENDER:postList:START -->/.test(html)) return POSTS;
  const p = postOf(file);
  return p ? [p] : [];
}

// Files a copy needs beside its page (path -> content); the main loop writes them.
const EXTRA = {};

// The note on the legal pages' translations (pages.ENGLISH_GOVERNS); each
// language's wording is in scripts/page-text/<code>/legal-note.json.
const GOVERNS = 'This page is a translation, provided for convenience. If it differs from the English version, the English version governs.';
const GOVERNS_LINK = 'Read the English version';

function buildIn(code, file, en) {
  const loc = LOCALES.find(l => l.code === code);
  const T = TEXT[code];
  const dict = Object.assign({}, pageStrings(file, en), CHROME);
  const tr = s => {
    if (typeof T[s] !== 'string' || !T[s]) throw new Error(`make-ar-pages: ${file}: scripts/page-text/${code}/ has no translation of ${JSON.stringify(s.slice(0, 80))}`);
    return T[s];
  };
  let html = en;
  html = html.replace(/(data-i18n="([^"]+)"[^>]*>)([^<]*)</g, (whole, open, key) => open + esc(tr(dict[key].en)) + '<');
  html = html.replace(/<[^>]*\sdata-i18n-aria="([^"]+)"[^>]*>/g, (tag, key) =>
    tag.replace(/aria-label="[^"]*"/, 'aria-label="' + attr(tr(dict[key].en)) + '"'));
  // Prose: the English block, translated, and no Arabic one.
  html = langBlocks(html, file, b => b.lang === 'ar' ? '' :
    '<' + b.tag + b.attrs.replace(/\sdata-lang="en"/, '').replace(/\shidden(?=\s|$)/g, '') + '>' + tr(b.inner) + '</' + b.tag + '>');
  // Dates in this language.
  html = html.replace(/(<time datetime="(\d{4}-\d{2}-\d{2})"[^>]*>)[^<]*(<\/time>)/g, (m, a, iso, b) =>
    a + esc(new Intl.DateTimeFormat(loc.hreflang, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'))) + b);
  const pageAttr = name => {
    const m = html.match(new RegExp('data-page-' + name + '="([^"]*)"'));
    if (!m) throw new Error(`make-ar-pages: ${file}: no data-page-${name}`);
    return unattr(m[1]);
  };
  const title = tr(pageAttr('title-en')), desc = tr(pageAttr('desc-en'));
  // The en/ar title pair is for site.js's in-place switch, which this copy does not do.
  html = html.replace(/\sdata-page-(?:title|desc)-(?:en|ar)="[^"]*"/g, '');
  html = one(html, /<html lang="en">/g, () => `<html lang="${loc.hreflang}" data-static-lang>`, '<html>', file);
  html = one(html, /<title>[^<]*<\/title>/g, () => `<title>${esc(title)}</title>`, '<title>', file);
  html = one(html, /<meta name="description" content="[^"]*">/g, () => `<meta name="description" content="${attr(desc)}">`, 'description', file);
  html = one(html, /<meta property="og:title" content="[^"]*">/g, () => `<meta property="og:title" content="${attr(title)}">`, 'og:title', file);
  html = one(html, /<meta property="og:description" content="[^"]*">/g, () => `<meta property="og:description" content="${attr(desc)}">`, 'og:description', file);
  html = one(html, /<meta property="og:url" content="[^"]*">/g, () => `<meta property="og:url" content="${urlIn(code, file)}">`, 'og:url', file);
  const ogLocale = loc.hreflang === 'pt-BR' ? 'pt_BR' : loc.hreflang === 'zh-Hans' ? 'zh_CN' : loc.hreflang;
  html = one(html, /<meta property="og:type" content="[^"]*">\n/g,
    m => m + `<meta property="og:locale" content="${ogLocale}">\n<meta property="og:locale:alternate" content="en">\n`, 'og:type', file);
  html = one(html, /<link rel="canonical" href="[^"]*">/g, () => `<link rel="canonical" href="${urlIn(code, file)}">`, 'canonical', file);
  html = one(html, /<meta property="og:image:alt" content="[^"]*">/g, () => `<meta property="og:image:alt" content="${attr(tr(OG_ALT.en))}">`, 'og:image:alt', file);
  let textJs = '';
  if (usesServices(en)) {
    const map = {};
    for (const s of servicesEnglish()) map[s] = tr(s);
    RENDER.addLang(DATA, code, map);
    SERVICES.localise(code, map);
    const blocks = {
      planGrid: () => SERVICES.plans(DATA, code, SERVICES.INITIAL.cycle, SERVICES.INITIAL.cur),
      sendsBody: () => SERVICES.sends(DATA.cloud, code)
    };
    for (const m of html.matchAll(/<!-- PRERENDER:(\w+):START -->/g)) {
      if (!blocks[m[1]]) throw new Error(`make-ar-pages: ${file}: no ${code} renderer for PRERENDER:${m[1]}`);
    }
    for (const [id, fn] of Object.entries(blocks)) {
      const a = `<!-- PRERENDER:${id}:START -->`, b = `<!-- PRERENDER:${id}:END -->`;
      const i = html.indexOf(a), j = html.indexOf(b);
      if (i === -1) continue;
      html = html.slice(0, i + a.length) + fn() + html.slice(j);
    }
    const js = '/* GENERATED by scripts/make-ar-pages.js from scripts/page-text/' + code + '/. Do not edit. */\n'
      + 'window.KHAYT_T_LANG = ' + JSON.stringify(code) + ';\nwindow.KHAYT_T = ' + JSON.stringify(map) + ';\n';
    EXTRA[code + '/services-text.js'] = js;
    textJs = '<script src="/' + code + '/services-text.js?v=' + crypto.createHash('sha256').update(js).digest('hex').slice(0, 10) + '"></script>\n';
  } else if (/<!-- PRERENDER:postList:START -->/.test(html)) {
    // The blog index's cards, in this language (blog/index.html only redraws
    // them when site.js switches language, which a static copy never does).
    const map = {};
    for (const p of POSTS) for (const s of [p.tag.en, p.t.en, p.d.en]) map[s] = tr(s);
    RENDER.addLang(POSTS, code, map);
    const a = '<!-- PRERENDER:postList:START -->', b = '<!-- PRERENDER:postList:END -->';
    const i = html.indexOf(a), j = html.indexOf(b);
    html = html.slice(0, i + a.length) + RENDER.postCards(POSTS, code, { more: tr(dict['bl.more'].en), latest: tr(dict['bl.latest'].en) }) + html.slice(j);
  }
  if (!usesServices(en) && /<!-- PRERENDER:(?!postList:)/.test(html)) throw new Error(`make-ar-pages: ${file}: prerendered blocks are not built in ${code} yet`);
  // A post's structured data describes this language's page.
  html = html.replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n<\/script>)/g, (m, a, json, b) => {
    const ld = JSON.parse(json);
    if (ld['@type'] !== 'BlogPosting') return m;
    const post = postOf(file);
    if (!post) throw new Error(`make-ar-pages: ${file}: BlogPosting with no entry in posts.js`);
    ld.headline = tr(post.t.en);
    ld.description = tr(post.d.en);
    ld.inLanguage = loc.hreflang;
    ld.mainEntityOfPage = urlIn(code, file);
    return a + JSON.stringify(ld, null, 2) + b;
  });
  // URLs: root-absolute, and onto this language's copy where there is one.
  const dir = path.posix.dirname(file);
  html = html.replace(/(\s(?:href|src)=")(?!https?:|mailto:|data:|#)([^"]+)"/g, (m, a, url) => {
    const [, p, rest] = /^([^?#]*)(.*)$/.exec(url);
    let t = p.startsWith('/') ? p.slice(1) : path.posix.normalize(path.posix.join(dir, p));
    if (t === '.' || t === './') t = '';
    if (p.endsWith('/') && t && !t.endsWith('/')) t += '/';
    return a + pages.hrefIn(code, t + rest) + '"';
  });
  html = html.replace(/(\ssrcset=")([^"]+)"/g, (m, a, list) => {
    if (/data:|https?:/.test(list)) throw new Error(`make-ar-pages: ${file}: a srcset with an absolute or data: URL is not rewritten yet`);
    return a + list.split(',').map(part => {
      const [url, ...d] = part.trim().split(/\s+/);
      const t = url.startsWith('/') ? url.slice(1) : path.posix.normalize(path.posix.join(dir, url));
      return ['/' + t, ...d].join(' ');
    }).join(', ') + '"';
  });
  if (pages.ENGLISH_GOVERNS.has(file)) {
    const note = `<p class="lede governs-note" role="note">${esc(tr(GOVERNS))} <a href="/${path.posix.dirname(file)}/" hreflang="en">${esc(tr(GOVERNS_LINK))}</a></p>`;
    html = one(html, /<p class="lede"[^>]*>[^<]*<\/p>\n/g, m => m + '    ' + note + '\n', 'lede (English-governs note)', file);
  }
  if (textJs) html = one(html, /<script src="\/data\.js(?:\?v=[0-9a-f]+)?"><\/script>\n/g, m => textJs + m, 'data.js', file);
  html = one(html, MENU_RE, () => langMenu(code, file), 'language menu', file);
  html = one(html, /<!DOCTYPE html>\n/gi, m => m +
    `<!-- GENERATED by scripts/make-ar-pages.js from ${file} and scripts/page-text/${code}/. Do not edit: edit those and re-run it. -->\n`, 'doctype', file);
  return colorScheme(FEATS.useMenu(html, code));
}

function build(file, en) {
  const dict = Object.assign({}, pageStrings(file, en), CHROME); // CHROME wins, as in site.js's t()
  const ar = key => {
    const e = dict[key];
    if (!e || typeof e.ar !== 'string') throw new Error(`make-ar-pages: ${file}: no Arabic for ${key}`);
    return e.ar;
  };
  let html = en;

  // Every data-i18n element must be a leaf: site.js sets its textContent, so
  // markup inside one would be thrown away in the browser anyway.
  for (const m of html.matchAll(/<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>(?![^<]*<\/\1>)/g)) {
    throw new Error(`make-ar-pages: ${file}: data-i18n="${m[2]}" holds markup; it must be plain text`);
  }
  html = html.replace(/(data-i18n="([^"]+)"[^>]*>)([^<]*)</g, (whole, open, key) => open + esc(ar(key)) + '<');
  html = html.replace(/<[^>]*\sdata-i18n-aria="([^"]+)"[^>]*>/g, (tag, key) =>
    tag.replace(/aria-label="[^"]*"/, 'aria-label="' + attr(ar(key)) + '"'));

  // Prose blocks: the Arabic one shows, the English one hides.
  html = html.replace(/<(\w+)\b([^>]*\sdata-lang="(en|ar)"[^>]*)>/g, (tag, name, rest, lang) => {
    const bare = rest.replace(/\shidden(?=\s|$)/g, '');
    return '<' + name + bare + (lang === 'en' ? ' hidden' : '') + '>';
  });

  // Dates, as site.js writes them in Arabic.
  html = html.replace(/(<time datetime="(\d{4}-\d{2}-\d{2})"[^>]*>)[^<]*(<\/time>)/g,
    (m, a, iso, b) => a + esc(RENDER.postDate(iso, 'ar')) + b);

  // The language button names the language you switch TO; a page in all
  // nine has the menu instead, with Arabic marked.
  if (nine(file)) html = one(html, MENU_RE, () => langMenu('ar', file), 'language menu', file);
  else html = one(html, /(<button class="lang-toggle" id="navLang">)[\s\S]*?(<\/button>)/g,
    (m, a, b) => a + '<span aria-hidden="true">🌐</span> <span class="sr-only">' + esc(ar('a11y.lang')) + ' </span><span lang="en">English</span>' + b,
    'language button', file);

  // Head and document.
  const pageAttr = name => {
    const m = html.match(new RegExp('data-page-' + name + '="([^"]*)"'));
    if (!m) throw new Error(`make-ar-pages: ${file}: no data-page-${name}`);
    return unattr(m[1]);
  };
  const title = pageAttr('title-ar'), desc = pageAttr('desc-ar');
  html = one(html, /<html lang="en">/g, () => '<html lang="ar" dir="rtl">', '<html>', file);
  html = one(html, /<body class="([^"]*)">/g, (m, cls) => `<body class="${cls}" dir="rtl">`, '<body>', file);
  html = one(html, /<title>[^<]*<\/title>/g, () => `<title>${esc(title)}</title>`, '<title>', file);
  html = one(html, /<meta name="description" content="[^"]*">/g, () => `<meta name="description" content="${attr(desc)}">`, 'description', file);
  html = one(html, /<meta property="og:title" content="[^"]*">/g, () => `<meta property="og:title" content="${attr(title)}">`, 'og:title', file);
  html = one(html, /<meta property="og:description" content="[^"]*">/g, () => `<meta property="og:description" content="${attr(desc)}">`, 'og:description', file);
  html = one(html, /<meta property="og:url" content="[^"]*">/g, () => `<meta property="og:url" content="${arUrl(file)}">`, 'og:url', file);
  html = one(html, /<meta property="og:type" content="[^"]*">\n/g,
    m => m + '<meta property="og:locale" content="ar">\n<meta property="og:locale:alternate" content="en">\n', 'og:type', file);
  html = one(html, /<link rel="canonical" href="[^"]*">/g, () => `<link rel="canonical" href="${arUrl(file)}">`, 'canonical', file);
  // The brand is خيط in Arabic text: the share card's site name, its picture's
  // description (app.js's meta.ogalt, as on ar/index.html) and the footer.
  html = one(html, /<meta property="og:site_name" content="Khayt">/g, () => '<meta property="og:site_name" content="خيط">', 'og:site_name', file);
  html = one(html, /<meta property="og:image:alt" content="[^"]*">/g, m => {
    if (unattr(m.match(/content="([^"]*)"/)[1]) !== OG_ALT.en) throw new Error(`make-ar-pages: ${file}: og:image:alt is not app.js's meta.ogalt; give it an Arabic text`);
    return `<meta property="og:image:alt" content="${attr(OG_ALT.ar)}">`;
  }, 'og:image:alt', file);
  html = one(html, /(© \d{4}) Khayt</g, (m, y) => y + ' خيط<', 'footer ©', file);

  // A post's structured data describes the Arabic page.
  html = html.replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n<\/script>)/g, (m, a, json, b) => {
    const ld = JSON.parse(json);
    if (ld['@type'] === 'BlogPosting') {
      const post = POSTS.find(p => file === 'blog/' + p.slug + '.html');
      if (!post) throw new Error(`make-ar-pages: ${file}: BlogPosting with no entry in posts.js`);
      ld.headline = post.t.ar;
      ld.description = post.d.ar;
      ld.inLanguage = 'ar';
      ld.mainEntityOfPage = arUrl(file);
    }
    return a + JSON.stringify(ld, null, 2) + b;
  });

  // URLs: root-absolute, and onto the Arabic copy where there is one. No
  // <base>, so "#x" stays on this page and the relative links the page's
  // scripts build at runtime (a post card's "slug.html", a plan's
  // "./#download") resolve from /ar/ to the Arabic page as well.
  const dir = path.posix.dirname(file);
  html = html.replace(/(\s(?:href|src)=")(?!https?:|mailto:|data:|#)([^"]+)"/g, (m, a, url) => {
    const [, p, rest] = /^([^?#]*)(.*)$/.exec(url);
    let t = p.startsWith('/') ? p.slice(1) : path.posix.normalize(path.posix.join(dir, p));
    if (t === '.' || t === './') t = '';
    if (p.endsWith('/') && t && !t.endsWith('/')) t += '/';
    return a + pages.arHref(t + rest) + '"';
  });
  // srcset: a comma-separated list of "url descriptor". Each url gets the same
  // treatment as a src. A screenshot has no Arabic page of its own, so arHref
  // only makes it root-absolute; the copy under /ar/ would otherwise ask for
  // /ar/screenshots/…, which does not exist. A url with a comma in it (a data:
  // URL) cannot be split this way and is refused rather than mangled.
  html = html.replace(/(\ssrcset=")([^"]+)"/g, (m, a, list) => {
    if (/data:|https?:/.test(list)) throw new Error(`make-ar-pages: ${file}: a srcset with an absolute or data: URL is not rewritten yet`);
    return a + list.split(',').map(part => {
      const [url, ...desc] = part.trim().split(/\s+/);
      let t = url.startsWith('/') ? url.slice(1) : path.posix.normalize(path.posix.join(dir, url));
      return [pages.arHref(t), ...desc].join(' ');
    }).join(', ') + '"';
  });

  // The Arabic share card (node scripts/make-og.js --ar).
  html = html.replace(/https:\/\/khaytapp\.com\/og-image\.png/g, 'https://khaytapp.com/og-image-ar.png');

  // Fonts: preload the two Arabic faces the first view uses (body and bold), not the Latin one.
  html = html.replace(/<link rel="preload" href="([^"]*?)fonts\/archivo-latin\.woff2" as="font" type="font\/woff2" crossorigin>/,
    (m, pre) => [400, 700].map(w => `<link rel="preload" href="${pre}fonts/ibm-plex-sans-arabic-arabic-${w}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n'));

  // The prerendered blocks, in Arabic — after the URL pass, so the static
  // markup is exactly what the page's own script writes over it.
  const S = key => ar(key);
  const blocks = {
    planGrid: () => SERVICES.plans(DATA, 'ar', SERVICES.INITIAL_AR.cycle, SERVICES.INITIAL_AR.cur),
    sendsBody: () => SERVICES.sends(DATA.cloud, 'ar'),
    postList: () => RENDER.postCards(POSTS, 'ar', { more: S('bl.more'), latest: S('bl.latest') })
  };
  for (const m of html.matchAll(/<!-- PRERENDER:(\w+):START -->/g)) {
    if (!blocks[m[1]]) throw new Error(`make-ar-pages: ${file}: no Arabic renderer for PRERENDER:${m[1]}`);
  }
  for (const [id, fn] of Object.entries(blocks)) {
    const a = `<!-- PRERENDER:${id}:START -->`, b = `<!-- PRERENDER:${id}:END -->`;
    const i = html.indexOf(a), j = html.indexOf(b);
    if (i === -1) continue;
    if (j < i) throw new Error(`make-ar-pages: ${file}: ${id} markers are inverted`);
    html = html.slice(0, i + a.length) + fn() + html.slice(j);
  }
  // The currency switch starts on the riyal here, matching the plan grid.
  html = html.replace('<button type="button" class="seg-btn is-on" data-cur="USD" aria-pressed="true">', '<button type="button" class="seg-btn" data-cur="USD" aria-pressed="false">')
             .replace('<button type="button" class="seg-btn" data-cur="SAR" aria-pressed="false">', '<button type="button" class="seg-btn is-on" data-cur="SAR" aria-pressed="true">');

  html = one(html, /<!DOCTYPE html>\n/gi, m => m +
    `<!-- GENERATED by scripts/make-ar-pages.js from ${file}. Do not edit: edit that and re-run it. -->\n`, 'doctype', file);
  // The scheme button's labels in Arabic (scripts/color-scheme.js).
  return colorScheme(FEATS.useMenu(html, 'ar'));
}

// --strings <code>: what that language still lacks, for the pages in all nine.
const si = process.argv.indexOf('--strings');
if (si !== -1) {
  const code = process.argv[si + 1];
  // Grouped by the page that first shows each string, so it can be done a page at a time.
  const need = {}, seen = new Set();
  for (const file of pages.AR_SOURCES().filter(nine)) {
    for (const s of englishOf(file, fs.readFileSync(file, 'utf8'))) {
      if (TEXT[code][s] || seen.has(s)) continue;
      seen.add(s);
      (need[file] = need[file] || {})[s] = '';
    }
  }
  process.stdout.write(JSON.stringify(need, null, 1) + '\n');
  process.exit(0);
}

const check = process.argv.includes('--check');
// --draft (scripts/new-post.js): a page whose text is not translated yet is
// skipped in that language, with its sitemap entry, instead of failing the
// run. check-site still fails until every language is there.
const draft = process.argv.includes('--draft');
const skipped = new Set();
const stale = [];
for (const file of pages.AR_SOURCES()) {
  const before = fs.readFileSync(file, 'utf8');
  let en = withAlternates(file, before);
  if (nine(file)) en = one(en, MENU_RE, () => langMenu('en', file), 'language menu', file);
  const out = 'ar/' + file;
  const want = build(file, en);
  const have = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
  if (check) {
    if (en !== before) stale.push(file + ' (its hreflang alternates)');
    if (have !== want) stale.push(out);
  } else if (en !== before) { fs.writeFileSync(file, en); console.log('updated ' + file + ' (hreflang)'); }
  if (!check && have !== want) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, want);
    console.log('wrote ' + out);
  }
  if (!nine(file)) continue;
  for (const l of OTHER) {
    const o = l.code + '/' + file;
    let w;
    try { w = buildIn(l.code, file, en); } catch (e) {
      if (!draft || !/has no translation/.test(e.message)) throw e;
      skipped.add(o);
      for (const p of Object.keys(EXTRA)) delete EXTRA[p];
      continue;
    }
    for (const [p, c] of Object.entries(EXTRA)) {
      delete EXTRA[p];
      if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') === c) continue;
      if (check) { stale.push(p); continue; }
      fs.writeFileSync(p, c);
      console.log('wrote ' + p);
    }
    const h = fs.existsSync(o) ? fs.readFileSync(o, 'utf8') : null;
    if (h === w) continue;
    if (check) { stale.push(o); continue; }
    fs.mkdirSync(path.dirname(o), { recursive: true });
    fs.writeFileSync(o, w);
    console.log('wrote ' + o);
  }
}

// sitemap.xml: a page in all nine has an entry per language, each naming all
// nine and the x-default. An entry already there keeps its <lastmod>,
// changefreq and priority (stamp-sitemap.js owns the date); a new one takes
// them from the English page’s entry, and goes before </urlset>.
{
  let xml = fs.readFileSync('sitemap.xml', 'utf8');
  const before = xml;
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const entryRe = u => new RegExp('  <url>\\n    <loc>' + reEsc(u) + '</loc>\\n[\\s\\S]*?  </url>\\n');
  for (const file of pages.AR_SOURCES().filter(nine)) {
    const alts = LOCALES.map(l => `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${urlIn(l.code, file)}"/>\n`).join('')
      + `    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl(file)}"/>\n`;
    const enOld = xml.match(entryRe(enUrl(file)));
    if (!enOld) throw new Error(`make-ar-pages: sitemap.xml has no entry for ${enUrl(file)}`);
    const field = (e, n, d) => (e && (e[0].match(new RegExp('<' + n + '>([^<]*)</' + n + '>')) || [])[1]) || d;
    for (const l of LOCALES) {
      if (skipped.has(l.code + '/' + file)) continue;
      const u = urlIn(l.code, file), old = xml.match(entryRe(u));
      const src = old || enOld;
      const entry = `  <url>\n    <loc>${u}</loc>\n${alts}    <lastmod>${field(src, 'lastmod', new Date().toISOString().slice(0, 10))}</lastmod>\n`
        + `    <changefreq>${field(src, 'changefreq', 'monthly')}</changefreq>\n    <priority>${field(src, 'priority', '0.6')}</priority>\n  </url>\n`;
      xml = old ? xml.replace(entryRe(u), () => entry) : xml.replace('</urlset>', () => entry + '</urlset>');
    }
  }
  if (xml !== before) {
    if (check) stale.push('sitemap.xml');
    else { fs.writeFileSync('sitemap.xml', xml); console.log('wrote sitemap.xml'); }
  }
}

if (check) {
  if (stale.length) {
    console.error('STALE: ' + stale.join(', ') + '\nRun `node scripts/make-ar-pages.js` and commit the result.');
    process.exit(1);
  }
  console.log(pages.AR_SOURCES().length + ' Arabic copies are up to date');
} else {
  console.log(pages.AR_SOURCES().length + ' Arabic copies current');
}
if (skipped.size) {
  console.log('draft: not translated yet, so not written: ' + [...skipped].join(', '));
  console.log('draft: list what each language lacks with  node scripts/make-ar-pages.js --strings <code>');
}
