#!/usr/bin/env node
/* ============================================================
   The old pricing page, /services.html, and its eight copies
   (/ar/services.html, /de/services.html …), as redirects to Khayt Cloud.
   ------------------------------------------------------------
   Turki, 20 Dec 2026: the nav said "Pricing", which read as if a price were
   being kept back when the app is free. The page became Khayt Cloud, at
   /cloud/ in every language. GitHub Pages cannot send a 301, so each old URL
   is a page that sends the visitor on: a meta refresh, plus a one-line script
   that keeps the #fragment (an old link to services.html#plans lands on the
   plans), plus a plain link for anything that runs neither. noindex and off
   the sitemap (pages.js REDIRECTS); like the 404, no canonical.

     node scripts/make-redirects.js           # write the nine

   Run it before color-scheme.js, csp.js and stamp-assets.js, which add the
   colour-scheme script, the policy (hashing the inline script) and the font
   stylesheet's ?v= stamp to each, as to every other page.
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);
const { LOCALES } = require('./pages.js');

const MOVED = {
  en: 'Khayt Cloud has moved here', ar: 'انتقلت سحابة خيط إلى هنا', de: 'Khayt Cloud ist umgezogen',
  es: 'Khayt Cloud se ha mudado aquí', fr: 'Khayt Cloud a déménagé ici', ja: 'Khayt Cloud はこちらに移動しました',
  'pt-br': 'O Khayt Cloud mudou para cá', tr: 'Khayt Cloud buraya taşındı', zh: 'Khayt Cloud 已移至此处',
};

const DESC = {
  en: 'The pricing page is now Khayt Cloud. The app is free with no account; Khayt Cloud is the optional part, with its plans and prices.',
  ar: 'صفحة الأسعار أصبحت صفحة سحابة خيط. التطبيق مجاني ودون حساب، وسحابة خيط هي الجزء الاختياري، مع خططها وأسعارها.',
  de: 'Die Preisseite heißt jetzt Khayt Cloud. Die App ist kostenlos, ohne Konto; Khayt Cloud ist der optionale Teil, mit Tarifen und Preisen.',
  es: 'La página de precios ahora es Khayt Cloud. La app es gratis y sin cuenta; Khayt Cloud es la parte opcional, con sus planes y precios.',
  fr: 'La page Tarifs est devenue Khayt Cloud. L’app est gratuite, sans compte ; Khayt Cloud est la partie facultative, avec ses formules et prix.',
  ja: '料金ページはKhayt Cloudになりました。アプリは無料でアカウント不要です。Khayt Cloudは任意の部分で、プランと料金もここにあります。',
  'pt-br': 'A página de preços agora é o Khayt Cloud. O app é grátis e sem conta; o Khayt Cloud é a parte opcional, com planos e preços.',
  tr: 'Fiyatlar sayfası artık Khayt Cloud. Uygulama ücretsizdir, hesap gerekmez; Khayt Cloud isteğe bağlı kısımdır, planları ve fiyatlarıyla.',
  zh: '价格页面现在是 Khayt Cloud。应用免费，无需账户；Khayt Cloud 是可选的部分，套餐和价格都在这里。',
};

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

for (const l of LOCALES) {
  const file = (l.code === 'en' ? '' : l.code + '/') + 'services.html';
  const to = '/' + (l.code === 'en' ? '' : l.code + '/') + 'cloud/';
  const html = `<!DOCTYPE html>
<html lang="${l.hreflang}" dir="${l.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${esc(MOVED[l.code])}</title>
<meta name="description" content="${esc(DESC[l.code])}">
<link rel="preload" href="/fonts/${l.code === 'ar' ? 'ibm-plex-sans-arabic-arabic-400' : 'archivo-latin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="alternate" type="application/atom+xml" title="Khayt blog" href="/blog/feed.xml">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace('${to}' + location.hash)</script>
</head>
<body>
<p><a href="${to}">${esc(MOVED[l.code])}: khaytapp.com${to}</a></p>
</body>
</html>
`;
  fs.mkdirSync(path.dirname(file) || '.', { recursive: true });
  fs.writeFileSync(file, html);
}
