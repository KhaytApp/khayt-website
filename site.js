/* ============================================================
   KHAYT — shared chrome for the pages that are not the landing page
   ------------------------------------------------------------
   index.html has app.js, which is large and full of things only that page
   has (the gallery, the theme demo, the release fetch). The blog and the
   services page need four much smaller things, and running app.js on them
   would mean an unnecessary GitHub API call on every page view:

     · the nav's scrolled state and the mobile burger
     · the language toggle, with the same ?lang= URL and localStorage key
     · bilingual bodies, switched by [data-lang] rather than per-string
     · the page's own <title> and description following the language

   The short chrome strings live in CHROME below. Long prose does NOT: a post
   carries both languages as two blocks in the markup, because paragraphs of
   Arabic threaded through a JS dictionary are unreadable in both.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'khayt-lang';

  var CHROME = {
    'nav.screens':   { en: 'Screens', ar: 'الشاشات' },
    'nav.modes':     { en: 'Modes', ar: 'الأوضاع' },
    'nav.features':  { en: 'Features', ar: 'المزايا' },
    'nav.cloud':     { en: 'Cloud', ar: 'السحابة' },
    'nav.whatsnew':  { en: "What's New", ar: 'الجديد' },
    'nav.languages': { en: 'Languages', ar: 'اللغات' },
    'nav.services':  { en: 'Pricing', ar: 'الأسعار' },
    'nav.blog':      { en: 'Blog', ar: 'المدوّنة' },
    'nav.download':  { en: 'Download', ar: 'تحميل' },
    'nav.menu':      { en: 'Menu', ar: 'القائمة' },
    'sv.seg.cycle':  { en: 'Billing period', ar: 'فترة الفوترة' },
    'sv.seg.cur':    { en: 'Currency', ar: 'العملة' },
    'nav.home':      { en: 'Home', ar: 'الرئيسية' },
    'nav.beta':      { en: 'Cloud', ar: 'السحابة' },

    'a11y.skip': { en: 'Skip to content', ar: 'تخطّ إلى المحتوى' },
    'a11y.lang': { en: 'Switch language to', ar: 'تغيير اللغة إلى' },

    'foot.desc':     { en: 'The all-in-one production desk for 3D print shops — quoting, queue, invoicing and inventory, entirely offline.', ar: 'مكتب الإنتاج المتكامل لورش الطباعة ثلاثية الأبعاد — التسعير والقائمة والفوترة والمخزون، دون اتصال تماماً.' },
    'foot.product':  { en: 'Product', ar: 'المنتج' },
    'foot.project':  { en: 'Project', ar: 'المشروع' },
    'foot.releases': { en: 'Releases', ar: 'الإصدارات' },
    'foot.community':{ en: 'Community', ar: 'المجتمع' },
    'foot.license':  { en: 'License', ar: 'الرخصة' },
    'foot.sponsor':  { en: 'Sponsor', ar: 'ادعم المشروع' },
    'foot.snowpod':  { en: 'real metal 3D printing', ar: 'طباعة بالمعدن الحقيقي' },
    'foot.referral': { en: '(referral link)', ar: '(رابط إحالة)' },
    'foot.orca':     { en: 'OrcaSlicer plugin', ar: 'إضافة OrcaSlicer' },
    'foot.inv':      { en: 'Filament inventory', ar: 'مخزون الخيط' },
    'foot.soft':     { en: '3D print shop software', ar: 'برنامج لورش الطباعة ثلاثية الأبعاد' },
    'foot.price':    { en: 'Pricing and quotes', ar: 'التسعير وعروض الأسعار' },
    'foot.vat':      { en: 'VAT invoices', ar: 'الفواتير الضريبية' },
    'foot.help':     { en: 'Help centre', ar: 'مركز المساعدة' },
    'foot.privacy':  { en: 'Privacy', ar: 'الخصوصية' },
    'foot.terms':    { en: 'Terms', ar: 'الشروط' },
    'foot.made':     { en: 'Made with ♥ for the 3D printing community · Built with the help of AI', ar: 'صُنع بحب لمجتمع الطباعة ثلاثية الأبعاد · بُني بمساعدة الذكاء الاصطناعي' },

    'back.blog':  { en: '← All posts', ar: 'كل المقالات →' },
    'post.share': { en: 'Read this in', ar: 'اقرأ هذا بـ' }
  };

  var lang = 'en';

  // /ar/… is a page's Arabic copy (scripts/make-ar-pages.js): a real file, in
  // Arabic in its HTML, that search engines index on its own. The English URL
  // with ?lang=ar is the same file switched in place, and still works.
  function onArabicPath() { return /^\/ar\//.test(window.location.pathname); }

  // The page's declared alternate for a language, as a path on THIS origin —
  // the hrefs are https://khaytapp.com/…, and a local preview should stay local.
  function alternatePath(l) {
    var link = document.querySelector('link[rel="alternate"][hreflang="' + l + '"]');
    if (!link) return null;
    try { return new URL(link.getAttribute('href'), window.location.href).pathname; } catch (e) { return null; }
  }

  // Carrying an anchor across: a policy section's id names its language
  // (#account-ar), and the other language's page shows the other block — so
  // the anchor follows to its twin when this page has one.
  function carryHash(to) {
    var h = window.location.hash;
    var m = /^#(.+)-(ar|en)$/.exec(h);
    if (m && m[2] !== to && document.getElementById(m[1] + '-' + to)) return '#' + m[1] + '-' + to;
    return h;
  }

  function t(key) {
    var e = CHROME[key];
    return e ? e[lang] : (window.PAGE_STRINGS && window.PAGE_STRINGS[key] ? window.PAGE_STRINGS[key][lang] : key);
  }

  /* ---------- Language ---------- */

  function applyLang(next) {
    lang = (next === 'ar') ? 'ar' : 'en';
    var html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-i18n');
      var v = t(k);
      if (v !== k) nodes[i].textContent = v;
    }
    // An accessible name with no visible text to hang it on — the download
    // button is an icon alone below 1060px, so its label lives here.
    var named = document.querySelectorAll('[data-i18n-aria]');
    for (var a = 0; a < named.length; a++) {
      var ak = named[a].getAttribute('data-i18n-aria');
      var av = t(ak);
      if (av !== ak) named[a].setAttribute('aria-label', av);
    }

    // A post's date follows the language, the same rule the app itself uses for
    // dates: an Arabic page should not be showing "11 September 2026".
    var times = document.querySelectorAll('time[datetime]');
    for (var d = 0; d < times.length; d++) {
      var iso = times[d].getAttribute('datetime');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
      try {
        times[d].textContent = new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en-GB',
          { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
          .format(new Date(iso + 'T00:00:00Z'));
      } catch (e) {}
    }

    // Long prose ships as two blocks rather than as dictionary entries.
    var blocks = document.querySelectorAll('[data-lang]');
    for (var b = 0; b < blocks.length; b++) {
      blocks[b].hidden = blocks[b].getAttribute('data-lang') !== lang;
    }

    // The page's own metadata follows the page, the same as on index.html.
    var titles = document.querySelector('[data-page-title-ar]');
    if (titles) {
      var ar = titles.getAttribute('data-page-title-ar');
      var en = titles.getAttribute('data-page-title-en');
      if (ar && en) document.title = (lang === 'ar' ? ar : en);
    }
    var md = document.querySelector('meta[name="description"]');
    var descEl = document.querySelector('[data-page-desc-ar]');
    if (md && descEl) {
      md.setAttribute('content', descEl.getAttribute(lang === 'ar' ? 'data-page-desc-ar' : 'data-page-desc-en') || md.content);
    }

    var btn = document.getElementById('navLang');
    if (btn) {
      // No aria-label: the name is the hidden phrase plus the visible word, so
      // it contains what a voice-control user reads off the button (WCAG
      // 2.5.3), and the word keeps its own lang for a screen reader's voice.
      var toAr = lang !== 'ar';
      btn.innerHTML = '<span aria-hidden="true">🌐</span> <span class="sr-only">' + t('a11y.lang') + ' </span>' +
        (toAr ? '<span lang="ar">العربية</span>' : '<span lang="en">English</span>');
    }

    try {
      var u = new URL(window.location.href);
      // On /ar/ the path already says Arabic; ?lang= is for the English URL.
      if (lang === 'ar' && !onArabicPath()) u.searchParams.set('lang', 'ar'); else u.searchParams.delete('lang');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    } catch (e) {}

    try { localStorage.setItem(KEY, lang); } catch (e) {}

    // Pages with JS-rendered content (services.js) redraw on this rather than
    // on DOMContentLoaded, which would fire before the language is settled.
    document.dispatchEvent(new CustomEvent('khayt:lang', { detail: { lang: lang } }));
  }

  /* ---------- Nav ---------- */

  function nav() {
    var el = document.getElementById('nav');
    if (!el) return;
    var burger = document.getElementById('burger');
    function onScroll() { el.classList.toggle('scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    function setOpen(open) {
      el.classList.toggle('open', open);
      if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (burger) burger.addEventListener('click', function () { setOpen(!el.classList.contains('open')); });
    var links = document.getElementById('navLinks');
    if (links) links.addEventListener('click', function (e) { if (e.target.tagName === 'A') setOpen(false); });
  }

  // The language menu (a page in all nine languages, and the landing pages) is
  // plain links. Picking one is remembered, so the en/ar pages a reader moves
  // on to do not switch back to the language they just left.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.lang-menu a[hreflang]');
    if (!a) return;
    var l = a.getAttribute('hreflang').toLowerCase().replace(/^zh-hans$/, 'zh');
    try { localStorage.setItem(KEY, l); } catch (err) {}
  });

  document.addEventListener('DOMContentLoaded', function () {
    // A page built in one language per URL (scripts/make-landing.js: the
    // landing pages, in all nine) is already in its language, with its own
    // language menu of plain links. Switching it here would put an English nav
    // on the German page, so it gets the nav and nothing else. Remember the
    // choice, so the en/ar pages a reader moves on to open in Arabic if they
    // picked Arabic.
    if (document.documentElement.hasAttribute('data-static-lang')) {
      nav();
      var own = document.documentElement.getAttribute('lang');
      if (own === 'en' || own === 'ar') { try { localStorage.setItem(KEY, own); } catch (e) {} }
      return;
    }
    var saved = 'en';
    // A page marked data-lang-auto (the payment-return pages) is reached by a
    // shop's customer straight from a checkout, with no choice saved here yet,
    // so it starts in the browser's language rather than in English.
    if (document.documentElement.hasAttribute('data-lang-auto')) {
      try { if (/^ar\b/i.test(navigator.language || '')) saved = 'ar'; } catch (e) {}
    }
    try { saved = localStorage.getItem(KEY) || saved; } catch (e) {}
    // An explicit ?lang= in the link beats the saved preference, so an Arabic
    // link opens in Arabic for someone who reads the site in English.
    try {
      var q = new URL(window.location.href).searchParams.get('lang');
      if (q === 'ar' || q === 'en') saved = q;
    } catch (e) {}
    // And an Arabic copy is Arabic, whatever was saved or asked for.
    if (onArabicPath()) saved = 'ar';
    // A link to a section that exists in one language only (the policy pages'
    // #quote-form-ar, #customers-en …) names its language in the anchor. The
    // other language's block is hidden, so the browser found nothing to scroll
    // to at load: show that language, then scroll once it is visible. The
    // cloud's quote form links to /privacy/#quote-form-ar with no ?lang.
    var target = null;
    try {
      var id = decodeURIComponent(window.location.hash.slice(1));
      var m = /-(ar|en)$/.exec(id);
      target = m && document.getElementById(id);
      if (target && target.closest('[data-lang="' + m[1] + '"]')) saved = m[1];
      else target = null;
    } catch (e) {}

    nav();
    var toggle = document.getElementById('navLang');
    if (toggle) toggle.addEventListener('click', function () {
      var next = lang === 'ar' ? 'en' : 'ar';
      // A page whose other language lives at another URL goes there, so the
      // address bar names the language on screen; one that has none (or is
      // already that URL, switched in place) switches in place as it always has.
      var to = alternatePath(next);
      if (to && to !== window.location.pathname) {
        try { localStorage.setItem(KEY, next); } catch (e) {}
        window.location.href = to + carryHash(next);
        return;
      }
      applyLang(next);
    });
    applyLang(saved);
    if (target) target.scrollIntoView();
  });
})();
