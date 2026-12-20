/* ============================================================
   KHAYT — the markup for the JS-built blocks, in one place
   ------------------------------------------------------------
   The blog index calls these in the browser, and scripts/prerender.js calls
   them in Node. That is the whole point: the prerendered HTML in index.html
   and blog/index.html and the HTML the browser writes over it on load have
   to be byte-identical, or the page visibly reflows on every load and the
   prerender is worse than nothing.

   One implementation is the only way to guarantee that. A duplicated template
   string in the build script would agree on the day it was written.

   These are pure functions of (data, lang, t). No DOM, no globals, no state —
   which is also what lets prerender.js run them with no browser at all.
   ============================================================ */
(function (root) {
  'use strict';

  var R = {};

  function esc(s) {
    // The data is ours, not a visitor's, so this is a correctness guard for
    // ampersands in copy ("Catalog, Gift Cards & Portfolio"), not a security
    // boundary. Angle brackets are escaped anyway rather than relying on that.
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------- The blog index's post cards ----------
     `strings` carries the two labels from the page's own dictionary: the
     "Read the post" line and the "Latest" tag. The date is formatted here too,
     so the visible date is part of what has to match. Only the English copy
     is ever prerendered, and en-GB formats the same in Node as in a browser;
     Arabic is written by the browser alone, so its digits are the browser's. */
  R.postDate = function (iso, lang) {
    try {
      // A third language's copy (de, ja, …) dates its posts in that language.
      var loc = lang === 'ar' ? 'ar' : lang === 'en' ? 'en-GB' : lang === 'pt-br' ? 'pt-BR' : lang === 'zh' ? 'zh-Hans' : lang;
      return new Intl.DateTimeFormat(loc,
        { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
        .format(new Date(iso + 'T00:00:00Z'));
    } catch (e) { return iso; }
  };

  R.postCards = function (posts, lang, strings) {
    var html = '';
    for (var i = 0; i < posts.length; i++) {
      var p = posts[i];
      html += '<a class="post-card" href="' + esc(p.slug) + '.html">' +
        '<div class="post-meta"><span class="tag">' + esc(p.tag[lang]) + '</span>' +
        '<time datetime="' + esc(p.date) + '">' + esc(R.postDate(p.date, lang)) + '</time>' +
        // posts.js is newest-first, so the first card is the latest post.
        (i === 0 ? '<span class="tag latest">' + esc(strings.latest) + '</span>' : '') +
        '</div>' +
        '<h2>' + esc(p.t[lang]) + '</h2>' +
        '<p>' + esc(p.d[lang]) + '</p>' +
        '<span class="more">' + esc(strings.more) + '</span>' +
        '</a>';
    }
    return html;
  };

  // The FAQ as schema.org FAQPage data, from the same strings the page shows.
  // "<" is escaped so no answer can close the script element.
  R.faqLd = function (pairs, lang) {
    var data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: lang,
      mainEntity: pairs.map(function (p) {
        return { '@type': 'Question', name: p[0], acceptedAnswer: { '@type': 'Answer', text: p[1] } };
      })
    };
    return '<script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>';
  };

  /* ---------- A third language beside English and Arabic ----------
     The home page in de, es, fr, ja, pt-br, tr and zh (scripts/make-ar.js)
     carries a map from each English string to its translation. addLang gives
     every { en, ar } pair under `o` that language, falling back to English
     where the map has no entry, so the functions above can be called with
     lang = 'de' like any other. localise does it for the data.js lists;
     app.js does its own. In the browser it runs once,
     from the map /<code>/home-text.js puts on window before this file. */
  R.addLang = function addLang(o, code, T) {
    if (!o || typeof o !== 'object') return;
    if (typeof o.en === 'string' && typeof o.ar === 'string') { o[code] = T[o.en] || o.en; return; }
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) addLang(o[k], code, T);
  };
  R.localise = function (code, T, data) {
    if (data) R.addLang(data, code, T);
  };
  if (root.KHAYT_T && root.KHAYT_T_LANG) R.localise(root.KHAYT_T_LANG, root.KHAYT_T, root.KHAYT_DATA);

  root.KHAYT_RENDER = R;
})(typeof window !== 'undefined' ? window : globalThis);
