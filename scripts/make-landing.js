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
const { hrefIn } = require('./pages.js');
const { apply: colourScheme } = require('./color-scheme.js');

const CHROME = { ...C1, ...C2 };
const PAGES = {};
for (const slug of Object.keys(P1)) PAGES[slug] = { ...P1[slug], ...(P2[slug] || {}) };
// /features/ is built here too, for its nav, footer, languages and sitemap
// entries; its own part comes from make-features.js. The footer's "Features"
// link is its entry there, so it is not repeated in the list of topics.
const FEATS = require('./make-features.js');
const SLUGS = Object.keys(PAGES);
const TOPICS = SLUGS.filter(s => s !== 'features');
const check = process.argv.includes('--check');

// ---------- shared parts, from a help article ----------
const TPL = fs.readFileSync(path.join(ROOT, 'help/spools/index.html'), 'utf8');
function grab(re, what) { const m = TPL.match(re); if (!m) throw new Error('make-landing: could not find ' + what + ' in help/spools/index.html'); return m[0]; }
const CSP = grab(/<meta http-equiv="Content-Security-Policy"[^>]*>/, 'the CSP');
const SCHEME = grab(/<script>try\{var c=localStorage[^<]*<\/script>/, 'the colour-scheme script');
const ASSETS = grab(/<link rel="icon" type="image\/x-icon"[\s\S]*?<link rel="stylesheet" href="\.\.\/\.\.\/styles\.css[^>]*>/, 'the asset links');
const TAIL = grab(/<script src="\.\.\/\.\.\/site\.js[\s\S]*<\/html>\s*$/, 'the closing scripts');
// An Arabic page preloads the two Arabic faces instead, as every ar/ page does.
const ASSETS_AR = ASSETS.replace(/<link rel="preload"[^>]*fonts\/archivo-latin\.woff2[^>]*>/,
  m => [400, 700].map(w => m.replace('archivo-latin', `ibm-plex-sans-arabic-arabic-${w}`)).join('\n'));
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
  // Arabic page, to this language's copy of the page when there is one
  // (pages.js's hrefIn), otherwise to the English page.
  const to = target => {
    const s = target.replace(/\/$/, '');
    if (SLUGS.includes(s)) return up + (L === 'en' ? '' : L + '/') + s + '/';
    return up + hrefIn(L, target).replace(/^\//, '');
  };
  const home = L === 'en' ? up : up + L + '/'; // every language has its own home page
  const special = slug === 'features';
  // The sections' text comes from this locale; screenshots and link targets
  // from English, so a translation cannot point somewhere else.
  const sections = special ? '' : en.sections.map((es, i) => {
    const s = d.sections[i] || {};
    let h = `        <h2 id="s${i + 1}">${esc(s.h2)}</h2>\n`;
    if (s.p) h += `        <p>${esc(s.p)}</p>\n`;
    if (s.list) h += `        <ul class="hc-list">${s.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>\n`;
    if (es.shot) {
      const f = ar ? es.shot.file + '-ar' : es.shot.file;
      const alt = ar ? (PAGES[slug].ar.sections[i].shot || {}).alt : (s.shotAlt || es.shot.alt);
      h += `        <figure class="cx-shot hc-shot"><img src="${up}${f}.webp" alt="${esc(alt)}" width="${es.shot.w}" height="${(ar && es.shot.hAr) || es.shot.h}" loading="lazy" decoding="async"></figure>\n`;
    }
    if (es.links) {
      const texts = s.links ? s.links.map(x => typeof x === 'string' ? x : x.text) : es.links.map(x => x.text);
      h += `        <p class="hc-more">${es.links.map((l, k) => `<a href="${to(l.href)}">${esc(texts[k])} <span aria-hidden="true">${ar ? '←' : '→'}</span></a>`).join(' &nbsp; ')}</p>\n`;
    }
    return h;
  }).join('');

  const shot = PAGES[slug].shot || {};
  const sbase = shot.file + (ar ? '-ar' : '-en');
  const srcset = special ? '' : [640, 1080, 1600].filter(w => w < shot.w).map(w => `${up}${sbase}-${w}w.webp ${w}w`).join(', ') + `, ${up}${sbase}.webp ${shot.w}w`;
  const cta2 = d.cta2 && typeof d.cta2 === 'object' ? d.cta2.text : d.cta2;
  const alts = LOCALES.map(l => `<link rel="alternate" hreflang="${l.hreflang}" href="${urlOf(l.code, slug)}">`).join('\n')
    + `\n<link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}">`;
  const menu = LOCALES.map(l => `<li><a href="${up}${l.code === 'en' ? '' : l.code + '/'}${slug}/" hreflang="${l.hreflang}" lang="${l.hreflang}"${l.code === L ? ' aria-current="page"' : ''}>${esc(l.name)}</a></li>`).join('');
  const ogImg = ar ? 'og-image-ar.png' : 'og-image.png';
  const ogAlt = ar
    ? 'خيط، «مكتب واحد يدير الورشة كلها»: نافذة «الطلبات» بجانب الشعار — مجاني، ومصدره متاح، لماك وآيفون وويندوز ولينكس.'
    : 'Khayt, “One desk runs the whole shop”: the Jobs window beside the tagline — free, source available, for macOS, iPhone, Windows and Linux.';
  // The same links, keyed the same way, as every other page's nav
  // (check-site compares them). site.js leaves the words alone on these pages.
  const svc0 = up + (L === 'en' ? '' : L + '/') + 'cloud/';
  const blog0 = to('blog/');
  const help0 = to('help/');
  const thanks0 = up + (L === 'en' ? '' : L + '/') + 'beta-thanks/';
  const nav = [['features', to('features/'), c.features], ['platforms', home + '#platforms', c.platforms],
    ['services', svc0, c.pricing], ['help', help0, c.helpNav], ['blog', blog0, c.blog]]
    .map(([k, h, t]) => k === 'help'
      // Help is a small menu: the help centre and the beta thank-you (Dec 19).
      ? `      <details class="nav-menu"><summary data-i18n="nav.help">${esc(t)}</summary><div class="nav-menu-list"><a href="${h}" data-i18n="nav.center">${esc(c.help)}</a><a href="${thanks0}" data-i18n="nav.thanks">${esc(c.thanks)}</a></div></details>`
      // Features becomes a menu when menu/<code>.js runs (make-features.js).
      : `      <a href="${h}"${k === 'features' ? ` class="nav-feats${special ? ' here' : ''}"${special ? ' aria-current="page"' : ''}` : ''} data-i18n="nav.${k}">${esc(t)}</a>`).join('\n');
  const svc = up + (L === 'en' ? '' : L + '/') + 'cloud/';
  const blog = to('blog/');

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

${special ? FEATS.body(L, to) : `<section class="hc-head">
  <div class="wrap">
    <span class="eyebrow">${esc(d.eyebrow)}</span>
    <h1>${esc(d.h1)}</h1>
    <p class="lede">${esc(d.lede)}</p>
    <p class="hc-ctas" style="display:flex;flex-wrap:wrap;gap:12px;margin-block:24px 18px"><a class="btn btn-accent btn-lg" href="${home}#download">${esc(d.cta1)}</a> <a class="btn btn-ghost btn-lg" href="${to(en.cta2.href)}">${esc(cta2)}</a></p>
    <div class="hc-applies"><span class="k">${esc(c.worksOn)}</span><span class="meta-chip"><span class="dot"></span><span>${esc(c.mac)}</span></span><span class="meta-chip"><span class="dot"></span><span>${esc(c.winLinux)}</span></span>${PAGES[slug].noIphone ? '' : `<span class="meta-chip"><span class="dot"></span><span>${esc(c.iphone)}</span></span>`}</div>
    ${shot.single
      ? `<figure class="cx-shot hc-shot"><img src="${up}${shot.file}${ar ? '-ar' : ''}.webp" width="${shot.w}" height="${(ar && shot.hAr) || shot.h}" alt="${esc(d.shotAlt)}" fetchpriority="high"></figure>`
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
`}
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
          <a href="${to('features/')}">${esc(c.features)}</a>
          <a href="${svc}">${esc(c.pricing)}</a>
          <a href="${blog}">${esc(c.blog)}</a>
          <a href="${to('connectors/')}" data-i18n="foot.orca">${esc(c.orca)}</a>
${TOPICS.map(s2 => `          <a href="${to(s2 + '/')}" data-i18n="foot.${PAGES[s2].foot}">${esc((PAGES[s2].footLabel || {})[L] || PAGES[s2][L].eyebrow)}</a>`).join('\n')}
          <a href="${to('help/')}">${esc(c.help)}</a>
          <a href="${thanks0}" data-i18n="foot.thanks">${esc(c.thanks)}</a>
          <a href="${home}#download">${esc(c.download)}</a>
        </div>
        <div class="foot-col">
          <h2>${esc(c.community)}</h2>
          <a class="foot-social" href="https://discord.gg/A8nQYwUMqq" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>Discord</a>
          <a class="foot-social" href="https://youtube.com/@khaytapp" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>YouTube</a>
          <a class="foot-social" href="https://www.tiktok.com/@khaytapp" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>TikTok</a>
          <a class="foot-social" href="https://x.com/khaytapp" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg>X</a>
          <a class="foot-social" href="https://instagram.com/khaytapp" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>Instagram</a>
          <a class="foot-social" href="https://www.threads.com/@khaytapp" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"/></svg>Threads</a>
          <a class="foot-social" href="https://bsky.app/profile/khaytapp.com" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026"/></svg>Bluesky</a>
          <a class="foot-social" href="https://www.reddit.com/r/khayt" target="_blank" rel="me noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z"/></svg>Reddit</a>
        </div>
        <div class="foot-col">
          <h2>${esc(c.project)}</h2>
          <a class="foot-social" href="https://github.com/KhaytApp/Khayt" target="_blank" rel="noopener"><svg class="foot-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>GitHub</a>
          <a href="https://github.com/KhaytApp/Khayt/releases" target="_blank" rel="noopener">${esc(c.releases)}</a>
          <a href="https://github.com/sponsors/Alballaa" target="_blank" rel="noopener">${esc(c.sponsor)}</a>
          <a href="https://github.com/KhaytApp/Khayt/blob/main/LICENSE" target="_blank" rel="noopener">${esc(c.license)}</a>
          <a href="${to('privacy/')}" data-i18n="foot.privacy">${esc(c.privacy)}</a>
          <a href="${to('terms/')}" data-i18n="foot.terms">${esc(c.terms)}</a>
        </div>
      </div>
    </div>
    <div class="foot-bottom">
      <span>${esc(c.made)}</span>
      <span>FSL-1.1-Apache-2.0 · © 2026 Khayt</span>
    </div>
  </div>
</footer>

${FEATS.useMenu(TAIL.replace(/\.\.\/\.\.\//g, up), L)}`;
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
