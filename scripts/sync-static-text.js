#!/usr/bin/env node
/* Copy the English strings into every page's data-i18n elements.

   The scripts rewrite those elements when a page runs, so a browser ends up
   right either way — but the stale text can flash first, and a crawler, a link
   preview and a reader without JS see nothing else. The nav said "Pricing" in
   137 pages for three days after its string became "Khayt Cloud", because this
   script and its check knew index.html only. check-site.js holds them equal;
   this makes them equal.

     node scripts/sync-static-text.js

   Where a page's strings come from:
     · index.html: DICT in app.js
     · every other English page, and scripts/post-template.html: CHROME in
       site.js, then the page's own PAGE_STRINGS (inline, or services.js)
   The copies in the other languages are generated from these pages.

   data-i18n (plain text) and data-i18n-aria (the aria-label) are escaped;
   data-i18n-html takes the string's markup as it is. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// The object literal after `marker`. Braces inside strings are not counted.
function literalAfter(src, marker) {
  const at = src.indexOf(marker);
  if (at === -1) return null;
  const open = src.indexOf('{', at);
  let depth = 0;
  // A string, a comment, or a brace — whichever comes first.
  const re = /'(?:[^'\\]|\\[\s\S])*'|"(?:[^"\\]|\\[\s\S])*"|`(?:[^`\\]|\\[\s\S])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*|[{}]/g;
  re.lastIndex = open;
  for (let m; (m = re.exec(src));) {
    if (m[0] === '{') depth++;
    else if (m[0] === '}' && --depth === 0) return vm.runInNewContext('(' + src.slice(open, re.lastIndex) + ')');
  }
  throw new Error('sync-static-text: unterminated ' + marker);
}
const strings = {
  home: () => literalAfter(read('app.js'), 'var DICT = {'),
  chrome: () => literalAfter(read('site.js'), 'var CHROME = {'),
};
function dictFor(file, html, chrome) {
  if (file === 'index.html') return strings.home();
  const own = literalAfter(html, 'window.PAGE_STRINGS = {') ||
    (/<script src="[^"]*\bservices\.js(?:\?[^"]*)?"/.test(html) ? literalAfter(read('services.js'), 'window.PAGE_STRINGS = {') : null);
  return Object.assign({}, own, chrome); // CHROME wins, as in site.js's t()
}

// The English pages: everything but the generated copies.
function englishPages() {
  const { LOCALES } = require('./pages.js');
  const copies = LOCALES.filter(l => l.code !== 'en').map(l => l.code + '/');
  const out = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const f = dir + e.name;
      if (e.name.startsWith('.') || e.name === 'node_modules' || copies.includes(f + '/')) continue;
      if (e.isDirectory()) walk(f + '/');
      else if (f.endsWith('.html')) out.push(f);
    }
  })('');
  return out;
}

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const decode = t => t.replace(/&nbsp;/g, '\u00a0').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const norm = t => decode(t).replace(/\s+/g, ' ').trim();

// { html, compared, diffs }: the page with its strings in place, and what differed.
function sync(file, html, dict) {
  const diffs = [];
  let compared = 0;
  const each = (key, now, put) => {
    const e = dict[key];
    if (!e || typeof e.en !== 'string') { diffs.push({ key, now, want: null }); return null; }
    compared++;
    if (norm(now) === norm(e.en)) return null;
    diffs.push({ key, now: norm(now), want: e.en });
    return put(e.en);
  };
  html = html.replace(/(\sdata-i18n="([^"]+)"[^>]*>)([^<]*)</g, (whole, open, key, text) =>
    each(key, text, en => open + esc(en) + '<') ?? whole);
  html = html.replace(/(<(\w+)[^>]*\sdata-i18n-html="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (whole, open, tag, key, inner, close) =>
    each(key, inner, en => open + en + close) ?? whole);
  html = html.replace(/<[^>]*\sdata-i18n-aria="([^"]+)"[^>]*>/g, (tag, key) => {
    const label = tag.match(/\saria-label="([^"]*)"/);
    return each(key, label ? label[1] : '', en => label
      ? tag.replace(label[0], () => ' aria-label="' + esc(en).replace(/"/g, '&quot;') + '"') : tag) ?? tag;
  });
  return { html, compared, diffs };
}

// Every page, and what is wrong in it.
function all() {
  const chrome = strings.chrome();
  return englishPages().map(file => {
    const html = read(file);
    return { file, before: html, ...sync(file, html, dictFor(file, html, chrome)) };
  });
}

// A string both the home page and the other pages have, said two ways.
// a11y.lang is two controls: the home page's menu, the other pages' button.
const TWO_WAYS = new Set(['a11y.lang']);
function split() {
  const home = strings.home(), chrome = strings.chrome();
  return Object.keys(chrome).filter(k => !TWO_WAYS.has(k) && home[k] && ['en', 'ar'].some(l => home[k][l] !== chrome[k][l]))
    .map(k => `${k}: app.js "${home[k].en}" / "${home[k].ar}" but site.js "${chrome[k].en}" / "${chrome[k].ar}"`);
}

module.exports = { all, split };

if (require.main === module) {
  let changed = 0, files = 0;
  for (const p of all()) {
    for (const d of p.diffs) if (d.want === null) console.warn(`  ${p.file}: no string for ${d.key}`);
    if (p.html === p.before) continue;
    fs.writeFileSync(path.join(ROOT, p.file), p.html);
    files++; changed += p.diffs.filter(d => d.want !== null).length;
  }
  console.log(changed ? `synced ${changed} element(s) in ${files} page(s)` : 'already in sync');
}
