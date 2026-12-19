#!/usr/bin/env node
/* ============================================================
   Build the landing pages, one file per language.
   ------------------------------------------------------------
   The en/ar pages carry both languages in one file and switch in place
   (site.js), with an Arabic copy under ar/ written by make-ar-pages.js. That
   does not stretch to nine languages, so a landing page is built once per
   locale instead: /<slug>/ in English and /<locale>/<slug>/ for the rest,
   each a static page in its own language, marked data-static-lang so site.js
   leaves it alone. Every copy names all nine as hreflang alternates and
   carries a language menu of plain links (the nav's .lang-menu).

   The words are scripts/landing-text.js (en, ar) and landing-text-intl.js
   (the rest). The shared parts of the page (asset links, the theme button,
   the scripts at the end) are read from a help article, so they stay the
   same as on every other page.

     node scripts/make-landing.js           # write
     node scripts/make-landing.js --check   # exit 1 if a page is out of date

   After writing, run csp.js and stamp-assets.js as for any page.
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const { LOCALES, CHROME: C1, PAGES: P1 } = require('./landing-text.js');
const { CHROME: C2, PAGES: P2 } = require('./landing-text-intl.js');
const { arHref } = require('./pages.js');
const { apply: colourScheme } = require('./color-scheme.js');

const CHROME = { ...C1, ...C2 };
const PAGES = {};
for (const slug of Object.keys(P1)) PAGES[slug] = { ...P1[slug], ...(P2[slug] || {}) };
const SLUGS = Object.keys(PAGES);
const check = process.argv.includes('--check');

// ---------- shared parts, from a help article ----------
const TPL = fs.readFileSync(path.join(ROOT, 'help/spools/index.html'), 'utf8');
function grab(re, what) { const m = TPL.match(re); if (!m) throw new Error('make-landing: could not find ' + what + ' in help/spools/index.html'); return m[0]; }
const CSP = grab(/<meta http-equiv="Content-Security-Policy"[^>]*>/, 'the CSP');
const SCHEME = grab(/<script>try\{var c=localStorage[^<]*<\/script>/, 'the colour-scheme script');
const ASSETS = grab(/<link rel="icon" type="image\/x-icon"[\s\S]*?<link rel="stylesheet" href="\.\.\/\.\.\/styles\.css[^>]*>/, 'the asset links');
const TAIL = grab(/<script src="\.\.\/\.\.\/site\.js[\s\S]*<\/html>\s*$/, 'the closing scripts');
// An Arabic page preloads the Arabic face instead, as every ar/ page does.
const ASSETS_AR = ASSETS.replace('fonts/archivo-latin.woff2', 'fonts/ibm-plex-sans-arabic-arabic-400.woff2');
const ARROW_DL = grab(/<svg width="15" height="15"[^>]*>[\s\S]*?<\/svg>/, 'the download icon');

const SKIP = { en: 'Skip to content', ar: 'تخطّ إلى المحتوى', de: 'Zum Inhalt springen', es: 'Saltar al contenido', fr: 'Aller au contenu', ja: '本文へスキップ', 'pt-br': 'Pular para o conteúdo', tr: 'İçeriğe atla', zh: '跳到正文' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fileOf = (code, slug) => (code === 'en' ? '' : code + '/') + slug + '/index.html';
const urlOf = (code, slug) => 'https://khaytapp.com/' + (code === 'en' ? '' : code + '/') + slug + '/';

function page(slug, loc) {
  const L = loc.code, ar = L === 'ar';
  const en = PAGES[slug].en, d = PAGES[slug][L], c = CHROME[L];
  if (!d) throw new Error(`make-landing: ${slug} has no ${L} text`);
  if (!c) throw new Error(`make-landing: no ${L} nav and footer`);
  const up = L === 'en' ? '../' : '../../';
  // An internal link, relative to this page: to the Arabic copy from an
  // Arabic page, to the same landing page in this language when there is one,
  // otherwise to the English page.
  const to = target => {
    const s = target.replace(/\/$/, '');
    if (SLUGS.includes(s)) return up + (L === 'en' ? '' : L + '/') + s + '/';
    if (ar) return up + arHref(target).replace(/^\//, '');
    return up + target;
  };
  const home = L === 'en' ? up : up + L + '/'; // every language has its own home page
  // The sections' text comes from this locale; screenshots and link targets
  // from English, so a translation cannot point somewhere else.
  const sections = en.sections.map((es, i) => {
    const s = d.sections[i] || {};
    let h = `        <h2 id="s${i + 1}">${esc(s.h2)}</h2>\n`;
    if (s.p) h += `        <p>${esc(s.p)}</p>\n`;
    if (s.list) h += `        <ul class="hc-list">${s.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>\n`;
    if (es.shot) {
      const f = ar ? es.shot.file + '-ar' : es.shot.file;
      const alt = ar ? (PAGES[slug].ar.sections[i].shot || {}).alt : (s.shotAlt || es.shot.alt);
      h += `        <figure class="cx-shot hc-shot"><img src="${up}${f}.webp" alt="${esc(alt)}" width="${es.shot.w}" height="${es.shot.h}" loading="lazy" decoding="async"></figure>\n`;
    }
    if (es.links) {
      const texts = s.links ? s.links.map(x => typeof x === 'string' ? x : x.text) : es.links.map(x => x.text);
      h += `        <p class="hc-more">${es.links.map((l, k) => `<a href="${to(l.href)}">${esc(texts[k])} <span aria-hidden="true">${ar ? '←' : '→'}</span></a>`).join(' &nbsp; ')}</p>\n`;
    }
    return h;
  }).join('');

  const shot = PAGES[slug].shot;
  const sbase = shot.file + (ar ? '-ar' : '-en');
  const srcset = [640, 1080, 1600].map(w => `${up}${sbase}-${w}w.webp ${w}w`).join(', ') + `, ${up}${sbase}.webp ${shot.w}w`;
  const cta2 = d.cta2 && typeof d.cta2 === 'object' ? d.cta2.text : d.cta2;
  const alts = LOCALES.map(l => `<link rel="alternate" hreflang="${l.hreflang}" href="${urlOf(l.code, slug)}">`).join('\n')
    + `\n<link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}">`;
  const menu = LOCALES.map(l => `<li><a href="${up}${l.code === 'en' ? '' : l.code + '/'}${slug}/" hreflang="${l.hreflang}" lang="${l.hreflang}"${l.code === L ? ' aria-current="page"' : ''}>${esc(l.name)}</a></li>`).join('');
  const ogImg = ar ? 'og-image-ar.png' : 'og-image.png';
  const ogAlt = ar
    ? 'خيط، «مكتب واحد يدير الورشة كلها»: نافذة قائمة الإنتاج بجانب الشعار — مجاني، ومصدره متاح، لماك وآيفون وويندوز ولينكس.'
    : 'Khayt, “One desk runs the whole shop”: the production queue window beside the tagline — free, source available, for macOS, iPhone, Windows and Linux.';
  // The same six links, keyed the same way, as every other page's nav
  // (check-site compares them). site.js leaves the words alone on these pages.
  const svc0 = ar ? up + 'ar/services.html' : up + 'services.html';
  const blog0 = ar ? up + 'ar/blog/' : up + 'blog/';
  const help0 = ar ? up + 'ar/help/' : up + 'help/';
  const thanks0 = up + (L === 'en' ? '' : L + '/') + 'beta-thanks/';
  const nav = [['features', home + '#features', c.features], ['platforms', home + '#platforms', c.platforms],
    ['services', svc0, c.pricing], ['help', help0, c.helpNav], ['blog', blog0, c.blog], ['download', home + '#download', c.download]]
    .map(([k, h, t]) => k === 'help'
      // Help is a small menu: the help centre and the beta thank-you (Dec 19).
      ? `      <details class="nav-menu"><summary data-i18n="nav.help">${esc(t)}</summary><div class="nav-menu-list"><a href="${h}" data-i18n="nav.center">${esc(c.help)}</a><a href="${thanks0}" data-i18n="nav.thanks">${esc(c.thanks)}</a></div></details>`
      : `      <a href="${h}" data-i18n="nav.${k}">${esc(t)}</a>`).join('\n');
  const svc = ar ? up + 'ar/services.html' : up + 'services.html';
  const blog = ar ? up + 'ar/blog/' : up + 'blog/';

  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" dir="${loc.dir}" data-static-lang>
<head>
<meta charset="UTF-8">
${CSP}
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light dark">
${SCHEME}
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(d.desc)}">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:image" content="https://khaytapp.com/${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:url" content="${urlOf(L, slug)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Khayt">
<meta property="og:locale" content="${loc.hreflang.replace('-', '_')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a2a50">
<link rel="canonical" href="${urlOf(L, slug)}">
${alts}
<link rel="alternate" type="application/atom+xml" title="Khayt blog" href="${up}blog/feed.xml">
${(ar ? ASSETS_AR : ASSETS).replace(/\.\.\/\.\.\//g, up)}
</head>
<body class="page" dir="${loc.dir}">

<a class="skip-link" href="#top">${esc(SKIP[L])}</a>

<header class="nav" id="nav">
  <div class="nav-in">
    <a href="${home}" class="brand"><img src="${up}khayt-icon-128.png" width="128" height="128" alt="" aria-hidden="true">Khayt <span class="ar" lang="ar">خيط</span></a>
    <nav class="nav-links" id="navLinks">
${nav}
    </nav>
    <div class="nav-right">
      <details class="lang-menu"><summary class="lang-toggle"><span aria-hidden="true">🌐</span> <span class="sr-only">${esc(c.language)}: </span><span lang="${loc.hreflang}">${esc(loc.name)}</span></summary><ul class="lang-menu-list">${menu}</ul></details>
      <a href="${home}#download" class="btn btn-accent" aria-label="${esc(c.download)}" data-i18n-aria="nav.download">${ARROW_DL}<span class="hide-sm">${esc(c.download)}</span></a>
      <button class="nav-burger" id="burger" aria-label="${esc(c.menu)}" data-i18n-aria="nav.menu" aria-expanded="false" aria-controls="navLinks"><span></span></button>
    </div>
  </div>
</header>

<main id="top">

<section class="hc-head">
  <div class="wrap">
    <span class="eyebrow">${esc(d.eyebrow)}</span>
    <h1>${esc(d.h1)}</h1>
    <p class="lede">${esc(d.lede)}</p>
    <p class="hc-ctas" style="display:flex;flex-wrap:wrap;gap:12px;margin-block:24px 18px"><a class="btn btn-accent btn-lg" href="${home}#download">${esc(d.cta1)}</a> <a class="btn btn-ghost btn-lg" href="${to(en.cta2.href)}">${esc(cta2)}</a></p>
    <div class="hc-applies"><span class="k">${esc(c.worksOn)}</span><span class="meta-chip"><span class="dot"></span><span>${esc(c.mac)}</span></span><span class="meta-chip"><span class="dot"></span><span>${esc(c.winLinux)}</span></span>${PAGES[slug].noIphone ? '' : `<span class="meta-chip"><span class="dot"></span><span>${esc(c.iphone)}</span></span>`}</div>
    ${shot.single
      ? `<figure class="cx-shot hc-shot"><img src="${up}${shot.file}${ar ? '-ar' : ''}.webp" width="${shot.w}" height="${shot.h}" alt="${esc(d.shotAlt)}" fetchpriority="high"></figure>`
      : `<figure class="cx-shot hc-shot"><picture><source type="image/webp" srcset="${srcset}" sizes="(max-width: 1000px) 92vw, 960px"><img src="${up}${sbase}.png" width="${shot.w}" height="${shot.h}" alt="${esc(d.shotAlt)}" fetchpriority="high"></picture></figure>`}
  </div>
</section>

<section class="section" style="padding-top:clamp(36px,4.5vw,56px)">
  <div class="wrap">
      <div class="hc-main" style="max-width:820px;margin-inline:auto">
${sections}      </div>
  </div>
</section>

<section class="section" style="background:var(--paper-2);border-block:1px solid var(--line);text-align:center">
  <div class="wrap">
    <h2 class="h2">${esc(d.end.h2)}</h2>
    <p class="lede" style="margin-inline:auto">${esc(d.end.p)}</p>
    <p><a class="btn btn-accent btn-lg" href="${home}#download">${esc(d.cta1)}</a></p>
  </div>
</section>

</main>

<footer class="footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a href="${home}" class="brand"><img src="${up}khayt-icon-128.png" width="128" height="128" alt="" aria-hidden="true">Khayt <span class="ar" lang="ar">خيط</span></a>
        <p>${esc(c.footDesc)}</p>
      </div>
      <div class="foot-links">
        <div class="foot-col">
          <h2>${esc(c.product)}</h2>
          <a href="${home}#features">${esc(c.features)}</a>
          <a href="${svc}">${esc(c.pricing)}</a>
          <a href="${blog}">${esc(c.blog)}</a>
          <a href="${ar ? up + 'ar/connectors/' : up + 'connectors/'}" data-i18n="foot.orca">${esc(c.orca)}</a>
${SLUGS.map(s2 => `          <a href="${to(s2 + '/')}" data-i18n="foot.${PAGES[s2].foot}">${esc(PAGES[s2][L].eyebrow)}</a>`).join('\n')}
          <a href="${ar ? up + 'ar/help/' : up + 'help/'}">${esc(c.help)}</a>
          <a href="${thanks0}" data-i18n="foot.thanks">${esc(c.thanks)}</a>
          <a href="${home}#download">${esc(c.download)}</a>
        </div>
        <div class="foot-col">
          <h2>${esc(c.community)}</h2>
          <a href="https://discord.gg/A8nQYwUMqq" target="_blank" rel="me noopener">Discord</a>
          <a href="https://youtube.com/@khaytapp" target="_blank" rel="me noopener">YouTube</a>
          <a href="https://x.com/khaytapp" target="_blank" rel="me noopener">X</a>
          <a href="https://instagram.com/khaytapp" target="_blank" rel="me noopener">Instagram</a>
          <a href="https://threads.net/@khaytapp" target="_blank" rel="me noopener">Threads</a>
          <a href="https://bsky.app/profile/khaytapp.com" target="_blank" rel="me noopener">Bluesky</a>
          <a href="https://www.reddit.com/r/khayt" target="_blank" rel="me noopener">Reddit</a>
        </div>
        <div class="foot-col">
          <h2>${esc(c.project)}</h2>
          <a href="https://github.com/KhaytApp/Khayt" target="_blank" rel="noopener">GitHub</a>
          <a href="https://github.com/KhaytApp/Khayt/releases" target="_blank" rel="noopener">${esc(c.releases)}</a>
          <a href="https://github.com/sponsors/Alballaa" target="_blank" rel="noopener">${esc(c.sponsor)}</a>
          <a href="https://github.com/KhaytApp/Khayt/blob/main/LICENSE" target="_blank" rel="noopener">${esc(c.license)}</a>
          <a href="${ar ? up + 'ar/privacy/' : up + 'privacy/'}" data-i18n="foot.privacy">${esc(c.privacy)}</a>
          <a href="${ar ? up + 'ar/terms/' : up + 'terms/'}" data-i18n="foot.terms">${esc(c.terms)}</a>
        </div>
      </div>
    </div>
    <div class="foot-bottom">
      <span>${esc(c.made)}</span>
      <span>FSL-1.1-Apache-2.0 · © 2026 Khayt</span>
    </div>
  </div>
</footer>

${TAIL.replace(/\.\.\/\.\.\//g, up)}`;
}

let stale = 0;
for (const slug of SLUGS) {
  for (const loc of LOCALES) {
    const rel = fileOf(loc.code, slug);
    const file = path.join(ROOT, rel);
    let html = colourScheme(page(slug, loc));
    // csp.js and stamp-assets.js own the CSP and the ?v= stamps: keep what
    // they last wrote, so --check compares the words, not their bookkeeping.
    if (fs.existsSync(file)) {
      const old = fs.readFileSync(file, 'utf8');
      const keep = re => { const m = old.match(re); if (m) html = html.replace(re, m[0]); };
      keep(/<meta http-equiv="Content-Security-Policy"[^>]*>/);
      for (const a of old.matchAll(/(?:href|src)="[^"]*\?v=[0-9a-f]+"/g)) {
        const base = a[0].replace(/\?v=[0-9a-f]+"$/, '');
        html = html.replace(new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\?v=[0-9a-f]+"'), a[0]);
      }
      if (old === html) continue;
    }
    if (check) { console.error('make-landing: out of date: ' + rel); stale++; continue; }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
    console.log('make-landing: ' + rel);
  }
}
if (stale) { console.error('Run `node scripts/make-landing.js`, then csp.js and stamp-assets.js.'); process.exit(1); }


// ---------- sitemap.xml ----------
// One entry per page per language, each naming all nine and the x-default.
// An entry already there keeps its <lastmod> (stamp-sitemap.js owns it).
{
  const SM = path.join(ROOT, 'sitemap.xml');
  let xml = fs.readFileSync(SM, 'utf8');
  const before = xml;
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const slug of SLUGS) {
    const alts = LOCALES.map(l => `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${urlOf(l.code, slug)}"/>\n`).join('')
      + `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}"/>\n`;
    for (const loc of LOCALES) {
      const u = urlOf(loc.code, slug);
      const re = new RegExp('  <url>\\n    <loc>' + reEsc(u) + '</loc>\\n[\\s\\S]*?  </url>\\n');
      const old = xml.match(re);
      const lastmod = (old && (old[0].match(/<lastmod>([^<]*)<\/lastmod>/) || [])[1]) || new Date().toISOString().slice(0, 10);
      const entry = `  <url>\n    <loc>${u}</loc>\n${alts}    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
      xml = old ? xml.replace(re, () => entry) : xml.replace('</urlset>', () => entry + '</urlset>');
    }
  }
  if (xml !== before) {
    if (check) { console.error('make-landing: sitemap.xml is missing or has stale landing entries'); process.exit(1); }
    fs.writeFileSync(SM, xml);
    console.log('make-landing: sitemap.xml');
  }
}
