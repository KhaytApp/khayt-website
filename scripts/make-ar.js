#!/usr/bin/env node
/* ============================================================
   Write the home page in every language the app speaks, as HTML:
   ar/index.html, and de/ es/ fr/ ja/ pt-br/ tr/ zh/index.html.
   ------------------------------------------------------------
   Arabic was a client-side switch: https://khaytapp.com/?lang=ar served the
   English HTML and app.js rewrote it after load. A crawler that does not run
   JavaScript — and a Saudi shop searching in Arabic is exactly who finds
   Khayt through one — read that URL as an English page. So each language is
   its own file now, generated from index.html and the same strings app.js
   applies, so the copies can never say different things:

     · every data-i18n / data-i18n-html / data-i18n-aria element takes the
       language's text: DICT's Arabic, or for the other seven the translation
       of DICT's English in scripts/home-text/<code>.json (English string ->
       translation; a string missing from one of them fails the build);
     · the prerendered blocks are rendered from data.js in that language;
     · the iPhone and queue screenshots are the Arabic captures on the Arabic
       page; the other languages show the English captures under their own alt;
     · <html lang>, <title>, description, Open Graph and canonical point at
       the copy; every copy names all nine as hreflang (index.html carries the
       list, and the copies keep it);
     · every relative URL is made root-absolute, and a <base href="/"> covers
       the paths app.js builds at runtime; in-page "#x" links become
       "/<code>/#x" so they stay on this page under that base;
     · a link to a page with its own copy in that language goes to the copy
       (scripts/pages.js hrefIn);
     · the nav's language menu marks the current language;
     · a page in one of the seven loads /<code>/home-text.js, the same map, so
       app.js and render.js can show that language too (written here).

   It also keeps sitemap.xml's nine home entries in step.

   app.js still runs on each copy and applies its language on load (it knows
   it from the URL), so the page looks exactly as the generated HTML does.

     node scripts/make-ar.js           # write the copies
     node scripts/make-ar.js --check   # exit 1 if any is stale

   The release bots (sync-release.yml, and the Mac lane's feed publish) edit
   version numbers and download sizes in index.html several times a week.
   --check masks those, so a release does not leave every next PR red; the
   page's versions are refreshed by app.js on load either way, and
   sync-release.yml regenerates these files when it commits.
   ============================================================ */
'use strict';

const fs = require('fs');
const { apply: colorScheme } = require('./color-scheme.js');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);
const SITE = 'https://khaytapp.com';
const pages = require('./pages.js');
const CHROME = Object.assign({}, require('./landing-text-intl.js').CHROME, { en: require('./landing-text.js').CHROME.en });
const LOCALES = pages.LOCALES;
const OTHER = LOCALES.filter(l => l.code !== 'en' && l.code !== 'ar');

const src = fs.readFileSync('app.js', 'utf8');
const literal = (name, open) => {
  const at = src.indexOf('var ' + name + ' = ' + open);
  const close = open === '{' ? '\n  };' : '\n  ];';
  return vm.runInNewContext('(' + src.slice(src.indexOf(open, at), src.indexOf(close, at)) + '\n' + (open === '{' ? '}' : ']') + ')');
};
const dict = literal('DICT', '{');
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = t => esc(t).replace(/"/g, '&quot;');

require(path.join(ROOT, 'data.js'));
require(path.join(ROOT, 'render.js'));
const DATA = globalThis.KHAYT_DATA;
const RENDER = globalThis.KHAYT_RENDER;

// Each of the seven: scripts/home-text/<code>.json, English string -> translation.
const TEXT = {};
for (const l of OTHER) {
  TEXT[l.code] = JSON.parse(fs.readFileSync(path.join('scripts', 'home-text', l.code + '.json'), 'utf8'));
  RENDER.localise(l.code, TEXT[l.code], DATA);
}

// Every English string the home page can show, from the same objects app.js
// and render.js read. A translation file must have each one: a string added
// to the page in English and Arabic fails here until the other seven have it.
function englishStrings() {
  const out = new Set();
  const walk = o => {
    if (!o || typeof o !== 'object') return;
    if (o.arOnly) return; // shown in Arabic only (data.js)
    if (typeof o.en === 'string' && typeof o.ar === 'string') { out.add(o.en); return; }
    for (const k in o) walk(o[k]);
  };
  [dict, literal('CHANGELOG', '['), DATA].forEach(walk);
  return out;
}

function one(html, re, fn, what) {
  let n = 0;
  const out = html.replace(re, (...m) => { n++; return fn(...m); });
  if (n !== 1) throw new Error(`make-ar: expected exactly one ${what}, found ${n}`);
  return out;
}

const homeUrl = code => (code === 'en' ? '/' : '/' + code + '/');

// The nav's language menu: a plain link to each language's home page. The
// same markup on all nine, with the current one marked. index.html carries
// the English one; this writes it there too, so the two cannot drift.
function langMenu(code) {
  const loc = LOCALES.find(l => l.code === code);
  const items = LOCALES.map(l => `<li><a href="${homeUrl(l.code)}" hreflang="${l.hreflang}" lang="${l.hreflang}" data-lang="${l.code}"${l.code === code ? ' aria-current="page"' : ''}>${esc(l.name)}</a></li>`).join('');
  return `<details class="lang-menu"><summary class="lang-toggle"><span aria-hidden="true">🌐</span> <span class="sr-only">${esc(CHROME[code].language)}: </span><span lang="${loc.hreflang}">${esc(loc.name)}</span></summary><ul class="lang-menu-list">${items}</ul></details>`;
}
const MENU_RE = /<details class="lang-menu">[\s\S]*?<\/details>/g;

// The strings file a page in `code` loads before data.js, and its version stamp
// (stamp-assets.js's: the first 10 hex of the file's SHA-256).
function textJs(code) {
  return '/* GENERATED by scripts/make-ar.js from scripts/home-text/' + code + '.json. Do not edit. */\n'
    + 'window.KHAYT_T_LANG = ' + JSON.stringify(code) + ';\nwindow.KHAYT_T = ' + JSON.stringify(TEXT[code]) + ';\n';
}
const stampOf = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);

function build(code) {
  const isAr = code === 'ar';
  const loc = LOCALES.find(l => l.code === code);
  const tr = key => {
    const e = dict[key];
    if (!e || typeof e.ar !== 'string') throw new Error(`make-ar: no Arabic for ${key}`);
    if (isAr) return e.ar;
    const v = TEXT[code][e.en];
    if (typeof v !== 'string' || !v) throw new Error(`make-ar: scripts/home-text/${code}.json has no translation of ${key}: ${JSON.stringify(e.en)}`);
    return v;
  };
  const inLang = o => (isAr ? o.ar : (TEXT[code][o.en] || o.en));

  let html = fs.readFileSync('index.html', 'utf8');

  // Text, markup and accessible names, from the dictionary.
  html = html.replace(/(data-i18n="([^"]+)"[^>]*>)([^<]*)</g, (whole, open, key) =>
    dict[key] ? open + esc(tr(key)) + '<' : whole);
  html = html.replace(/(<(\w+)[^>]*\sdata-i18n-html="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (whole, open, tag, key, inner, close) =>
    dict[key] ? open + tr(key) + close : whole);
  html = html.replace(/<[^>]*\sdata-i18n-aria="([^"]+)"[^>]*>/g, (tag, key) =>
    dict[key] ? tag.replace(/aria-label="[^"]*"/, 'aria-label="' + attr(tr(key)) + '"') : tag);

  // The Mac version line is written by the release, so it is not in the
  // dictionary; only its last word needs translating.
  const NOTARIZED = { ar: 'موثّق', de: 'notarisiert', es: 'notarizada', fr: 'notarisée', ja: '公証済み', 'pt-br': 'notarizado', tr: 'notarize edilmiş', zh: '已通过 Apple 公证' };
  html = html.replace(/(\sdata-mac-version>[^<]*· )notarized</, (whole, start) => start + NOTARIZED[code] + '<');

  // The prerendered blocks, in this language.
  const blocks = {
    everything: () => require('./make-features.js').grid(code),
    faqLd: () => RENDER.faqLd([1, 2, 3].map(n => [tr('fq.q' + n), tr('fq.a' + n)]), loc.hreflang === 'ar' ? 'ar' : loc.hreflang)
  };
  for (const [id, fn] of Object.entries(blocks)) {
    const a = `<!-- PRERENDER:${id}:START -->`, b = `<!-- PRERENDER:${id}:END -->`;
    const i = html.indexOf(a), j = html.indexOf(b);
    if (i === -1 || j < i) throw new Error('make-ar: prerender markers for ' + id + ' missing');
    html = html.slice(0, i + a.length) + fn() + html.slice(j);
  }

  // Screenshots: the Arabic captures on the Arabic page, as applyLang picks
  // them; the other languages show the English captures under their own alt.
  const sl = isAr ? 'ar' : 'en';
  html = html.replace(/<img\b[^>]*\bdata-phone="([^"]+)"[^>]*>/g, (tag, base) => {
    const key = (tag.match(/\bdata-alt="([^"]+)"/) || [])[1];
    return tag.replace(/\bsrc="[^"]*"/, `src="${base}-${sl}.png"`)
      .replace(/\balt="[^"]*"/, key ? `alt="${attr(tr(key))}"` : '$&');
  });
  html = html.replace(/<img\b[^>]*\bdata-shot="([^"]+)"[^>]*>/g, (tag, base) => {
    const key = (tag.match(/\bdata-alt="([^"]+)"/) || [])[1];
    if (isAr) base = (tag.match(/\bdata-shot-ar="([^"]+)"/) || [])[1] || base;
    return tag.replace(/\bsrc="[^"]*"/, `src="${base}-${sl}.png"`)
      .replace(/\balt="[^"]*"/, key ? `alt="${attr(tr(key))}"` : '$&');
  });
  // The invoice preview: a neutral invoice in eight languages; the Arabic page
  // shows the Saudi one, with 15% VAT, the riyal symbol and the QR code.
  if (isAr) {
    const sar = (n, name) => `<span class="money" dir="ltr"><span class="riyal" role="img" aria-label="${name}"></span>${n}</span>`;
    const qr = text => `\n            <div class="r-qr"><span class="qr"></span><span class="qt">${text}</span></div>`;
    for (const [from, to] of [
      ['<span class="r-tag">INVOICE&nbsp;', '<span class="r-tag">TAX INVOICE&nbsp;'],
      ['Tax (20%)</span><span class="v"><bdi dir="ltr">€6.42</bdi></span>', `VAT (15%)</span><span class="v">${sar('5.02', 'Saudi riyal')}</span>`],
      ['<span class="k">Total</span><span class="v"><bdi dir="ltr">€38.50</bdi></span></div>', `<span class="k">Total</span><span class="v">${sar('38.50', 'Saudi riyal')}</span></div>` + qr('Simplified tax invoice<br>QR code')],
      ['<span class="r-tag">فاتورة · ', '<span class="r-tag">فاتورة ضريبية · '],
      ['الضريبة (20٪)</span><span class="v"><bdi dir="ltr">€6.42</bdi></span>', `ضريبة القيمة المضافة (15٪)</span><span class="v">${sar('5.02', 'ريال سعودي')}</span>`],
      ['<span class="k">الإجمالي</span><span class="v"><bdi dir="ltr">€38.50</bdi></span></div>', `<span class="k">الإجمالي</span><span class="v">${sar('38.50', 'ريال سعودي')}</span></div>` + qr('فاتورة ضريبية مبسّطة<br>برمز QR')]
    ]) {
      if (html.split(from).length !== 2) throw new Error('make-ar: invoice preview: not found once: ' + from);
      html = html.replace(from, () => to);
    }
  }
  if (isAr) {
    html = html.replace(/(<source\b[^>]*\bsrcset=")screenshots\/iphone\/([a-z]+)-([a-z]+)-en-/g, '$1screenshots/iphone/$2-$3-ar-')
      .replace(/screenshots\/iphone\/([a-z]+)-([a-z]+)-en(-\d+w)?\.(webp|png)/g, 'screenshots/iphone/$1-$2-ar$3.$4');
    html = html.replace(/(screenshots\/mac\/calculator)-en(-\d+w)?\.webp/g, '$1-ar$2.webp');
    html = html.replace(/(screenshots\/site\/board)-en(-\d+w)?\.webp/g, '$1-ar$2.webp');
    // Policy links: the Arabic section. An -en anchor opens /privacy in English.
    html = html.replace(/(href="[^"]*(?:(?:privacy|terms)\/|blog\/[a-z0-9-]+\.html)#[a-z-]+)-en"/g, '$1-ar"');
  }
  // The hero: the Mac's Today screen (the Arabic capture on the Arabic page) and its alt.
  for (const id of ['heroSrc', 'heroShot']) {
    html = one(html, new RegExp(`<(?:source|img)\\b[^>]*\\bid="${id}"[^>]*>`, 'g'),
      tag => (isAr ? tag.replace(/(screenshots\/site\/home-hero)-en/g, '$1-ar') : tag)
        .replace(/\balt="[^"]*"/, () => `alt="${attr(tr('hero.alt'))}"`), '#' + id);
  }
  // Head and document.
  html = one(html, /<html lang="en">/g, () => `<html lang="${loc.hreflang}"${isAr ? ' dir="rtl"' : ''}>`, '<html>');
  if (isAr) html = one(html, /<body class="home">/g, () => '<body class="home" dir="rtl">', '<body>');
  html = one(html, /<title>[^<]*<\/title>/g, () => `<title>${esc(tr('meta.title'))}</title>`, '<title>');
  html = one(html, /<meta name="description" content="[^"]*">/g, () => `<meta name="description" content="${attr(tr('meta.desc'))}">`, 'description');
  html = one(html, /<meta property="og:title" content="[^"]*">/g, () => `<meta property="og:title" content="${attr(tr('meta.title'))}">`, 'og:title');
  html = one(html, /<meta property="og:description" content="[^"]*">/g, () => `<meta property="og:description" content="${attr(tr('meta.desc'))}">`, 'og:description');
  html = one(html, /<meta property="og:url" content="[^"]*">/g, () => `<meta property="og:url" content="${SITE}${homeUrl(code)}">`, 'og:url');
  if (isAr) {
    // The Arabic share card (node scripts/make-og.js --ar).
    html = html.replace(/https:\/\/khaytapp\.com\/og-image\.png/g, SITE + '/og-image-ar.png');
    // The brand is خيط in Arabic text: the share card's site name and the footer.
    html = one(html, /<meta property="og:site_name" content="Khayt">/g, () => '<meta property="og:site_name" content="خيط">', 'og:site_name');
    html = one(html, /(© \d{4}) Khayt</g, (m, a) => a + ' خيط<', 'footer ©');
  }
  html = one(html, /<meta property="og:image:alt" content="[^"]*">/g, () => `<meta property="og:image:alt" content="${attr(tr('meta.ogalt'))}">`, 'og:image:alt');
  // schema.org: the page describes the app in its own language, as JSON (\u escapes).
  html = one(html, /  "description": "[^"]*",\n  "license"/g, () => '  "description": ' + JSON.stringify(tr('meta.ld')).replace(/[\u0080-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + ',\n  "license"', 'ld description');
  if (isAr) {
    // Fonts: the Arabic page's first paint is Arabic text, so preload that face
    // (the body weight: the largest first paint is the hero paragraph) instead of the Latin one,
    // and the bold one, so the heading doesn't re-wrap when it arrives.
    html = one(html, /<link rel="preload" href="\/?fonts\/archivo-latin.woff2" as="font" type="font\/woff2" crossorigin>/g,
      () => [400, 700].map(w => `<link rel="preload" href="/fonts/ibm-plex-sans-arabic-arabic-${w}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n'), 'font preload');
  }
  const ogLocale = loc.hreflang === 'pt-BR' ? 'pt_BR' : loc.hreflang === 'zh-Hans' ? 'zh_CN' : loc.hreflang;
  html = one(html, /<meta property="og:locale" content="en">\n<meta property="og:locale:alternate" content="ar">/g,
    () => `<meta property="og:locale" content="${ogLocale}">\n<meta property="og:locale:alternate" content="en">`, 'og:locale');
  html = one(html, /<link rel="canonical" href="[^"]*">/g, () => `<link rel="canonical" href="${SITE}${homeUrl(code)}">`, 'canonical');

  // URLs: root-absolute in the HTML; a base for what app.js builds.
  html = html.replace(/(\s(?:href|src)=")(?!https?:|mailto:|data:|\/|#)([^"]+)"/g, '$1/$2"');
  html = html.replace(/(\s(?:href|src)=")#([^"]*)"/g, `$1${homeUrl(code)}#$2"`);
  html = html.replace(/(\ssrcset=")([^"]+)"/g, (m, a, list) =>
    a + list.split(',').map(c => c.trim().replace(/^(?!https?:|\/)/, '/')).join(', ') + '"');
  html = html.replace(/(\sdata-phone=")(?!\/)/g, '$1/');
  // Links to a page that has its own copy in this language go to that copy:
  // /services.html -> /ar/services.html, /filament-inventory/ -> /de/filament-inventory/.
  const prefix = new RegExp(`(<a\\b[^>]*\\shref=")\\/(?!${code}\\/)([^"]*)"`, 'g');
  html = html.replace(prefix, (m, a, url) => a + pages.hrefIn(code, url) + '"');
  // The language menu, after the link rewriting: its links are already final.
  html = one(html, MENU_RE, () => langMenu(code), 'language menu');
  html = require('./make-features.js').useMenu(html, code);
  // The strings app.js and render.js need for this language, before data.js.
  if (!isAr) {
    html = one(html, /<script src="\/data\.js\?v=/g, m => `<script src="${homeUrl(code)}home-text.js?v=${stampOf(textJs(code))}"></script>\n` + m, 'data.js');
  }
  html = one(html, /<meta charset="UTF-8">\n/g, m => m + '<base href="/">\n', 'charset');
  html = one(html, /<!DOCTYPE html>\n/gi, m => m +
    '<!-- GENERATED by scripts/make-ar.js from index.html' + (isAr ? ' and app.js\'s DICT' : ', app.js\'s DICT and scripts/home-text/' + code + '.json') + '. Do not edit: edit those and re-run it. -->\n', 'doctype');
  // The scheme button's labels (scripts/color-scheme.js) are Arabic or English.
  return colorScheme(html);
}

// ---------- sitemap.xml: the nine home pages, each naming all nine ----------
function sitemap(xml) {
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const alts = LOCALES.map(l => `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${SITE}${homeUrl(l.code)}"/>\n`).join('')
    + `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>\n`;
  for (const l of LOCALES) {
    const u = SITE + homeUrl(l.code);
    const re = new RegExp('  <url>\\n    <loc>' + reEsc(u) + '</loc>\\n[\\s\\S]*?  </url>\\n');
    const old = xml.match(re);
    const lastmod = (old && (old[0].match(/<lastmod>([^<]*)<\/lastmod>/) || [])[1]) || new Date().toISOString().slice(0, 10);
    const entry = `  <url>\n    <loc>${u}</loc>\n${alts}    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${l.code === 'en' ? '1.0' : '0.9'}</priority>\n  </url>\n`;
    if (old) xml = xml.replace(re, () => entry);
    else {
      // New entries go after the last home entry, so the nine stay together.
      const prev = SITE + homeUrl(LOCALES[LOCALES.indexOf(l) - 1].code);
      const pre = new RegExp('  <url>\\n    <loc>' + reEsc(prev) + '</loc>\\n[\\s\\S]*?  </url>\\n');
      xml = xml.replace(pre, m => m + entry);
    }
  }
  return xml;
}

// Versions and sizes the release bots rewrite in index.html between PRs.
const mask = s => s.replace(/v?\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?/g, 'V').replace(/\d+(?:\.\d+)? MB/g, 'N MB');

// Every translation file must cover every English string the page can show.
const need = englishStrings();
const gaps = [];
for (const l of OTHER) {
  const missing = [...need].filter(s => !TEXT[l.code][s]);
  if (missing.length) gaps.push(`scripts/home-text/${l.code}.json is missing ${missing.length}: ${missing.slice(0, 3).map(s => JSON.stringify(s.slice(0, 60))).join(', ')}${missing.length > 3 ? ', …' : ''}`);
}
if (gaps.length) { console.error('make-ar: ' + gaps.join('\nmake-ar: ')); process.exit(1); }

const check = process.argv.includes('--check');
const index = fs.readFileSync('index.html', 'utf8');
const want = { 'index.html': index.replace(MENU_RE, () => langMenu('en')) };
if (want['index.html'].match(MENU_RE).length !== 1) throw new Error('make-ar: index.html needs exactly one language menu');
fs.writeFileSync('index.html', want['index.html']); // so build() reads the current menu
want['ar/index.html'] = build('ar');
for (const l of OTHER) {
  want[l.code + '/index.html'] = build(l.code);
  want[l.code + '/home-text.js'] = textJs(l.code);
}
want['sitemap.xml'] = sitemap(fs.readFileSync('sitemap.xml', 'utf8'));
if (check) fs.writeFileSync('index.html', index);

const stale = [];
for (const [file, body] of Object.entries(want)) {
  const have = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  // Masked for --check only. Masking the write too meant a release that changed
  // nothing but versions was never written: on 23 December 2026 the eight copies
  // still offered v4.16.0 after index.html had moved to v4.17.0.
  const same = check && file.endsWith('.html') ? mask(have) === mask(body) : have === body;
  if (same) continue;
  if (check) stale.push(file);
  else { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, body); console.log('wrote ' + file); }
}
if (check) {
  if (stale.length) {
    console.error(`STALE: ${stale.join(', ')} do not match index.html, app.js and scripts/home-text/. Run \`node scripts/make-ar.js\` and commit the result.`);
    process.exit(1);
  }
  console.log('the home page in all ' + LOCALES.length + ' languages is up to date');
}
