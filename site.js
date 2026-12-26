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

  /* The footer's year follows the calendar. The markup keeps the year it was
     written in, which is what a visitor without JavaScript sees; this only
     ever moves it forward, so a clock that is behind changes nothing. */
  function footerYear() {
    var now = new Date().getFullYear();
    document.querySelectorAll('footer span').forEach(function (el) {
      if (el.children.length) return;
      var t = el.textContent.replace(/© (\d{4})/, function (all, y) { return now > +y ? '© ' + now : all; });
      if (t !== el.textContent) el.textContent = t;
    });
  }

  var KEY = 'khayt-lang';

  var CHROME = {
    'nav.screens':   { en: 'Screens', ar: 'الشاشات' },
    'nav.modes':     { en: 'Modes', ar: 'الأوضاع' },
    'nav.features':  { en: 'Features', ar: 'المزايا' },
    'nav.cloud':     { en: 'Cloud', ar: 'السحابة' },
    'nav.whatsnew':  { en: "What's New", ar: 'الجديد' },
    'nav.languages': { en: 'Languages', ar: 'اللغات' },
    'nav.services':  { en: 'Khayt Cloud', ar: 'سحابة خيط' },
    'nav.blog':      { en: 'Blog', ar: 'المدوّنة' },
    'nav.platforms': { en: 'Platforms', ar: 'الأجهزة' },
    'nav.help':      { en: 'Help', ar: 'المساعدة' },
    'nav.center':    { en: 'Help centre', ar: 'مركز المساعدة' },
    'nav.thanks':    { en: 'Beta thank-you', ar: 'شكرًا لمختبري خيط' },
    'nav.download':  { en: 'Download', ar: 'تحميل' },
    'nav.menu':      { en: 'Menu', ar: 'القائمة' },
    'sv.seg.cycle':  { en: 'Billing period', ar: 'فترة الفوترة' },
    'sv.seg.cur':    { en: 'Currency', ar: 'العملة' },
    'nav.home':      { en: 'Home', ar: 'الرئيسية' },
    'nav.beta':      { en: 'Cloud', ar: 'السحابة' },

    'a11y.skip': { en: 'Skip to content', ar: 'تخطّ إلى المحتوى' },
    'a11y.lang': { en: 'Switch language to', ar: 'تغيير اللغة إلى' },
    'a11y.language': { en: 'Language', ar: 'اللغة' },

    'foot.desc':     { en: 'The all-in-one production desk for 3D print shops — quoting, queue, invoicing and inventory. Works offline.', ar: 'مكتب الإنتاج المتكامل لورش الطباعة ثلاثية الأبعاد — التسعير والقائمة والفوترة والمخزون. يعمل دون اتصال.' },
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
    'foot.vat':      { en: 'Invoices and tax', ar: 'الفواتير والضريبة' },
    'foot.help':     { en: 'Help centre', ar: 'مركز المساعدة' },
    'foot.thanks':   { en: 'Beta thank-you', ar: 'شكرًا لمختبري خيط' },
    'foot.privacy':  { en: 'Privacy', ar: 'الخصوصية' },
    'foot.terms':    { en: 'Terms', ar: 'الشروط' },
    'foot.made':     { en: 'Made with ♥ for the 3D printing community · Built with the help of AI', ar: 'صُنع بحب لمجتمع الطباعة ثلاثية الأبعاد · بُني بمساعدة الذكاء الاصطناعي' },

    'back.blog':  { en: '← All posts', ar: 'كل المقالات →' },
    'post.share': { en: 'Read this in', ar: 'اقرأ هذا بـ' }
  };

  /* ---------- Pages in all nine languages, at one URL ----------
     The 404, the three payment-return pages and the spool-label page cannot
     have a copy per language: GitHub Pages answers every missing path with the
     one 404.html, a checkout returns to the fixed /success, /cancel or
     /failure, and a printed label carries one link. So those pages carry all
     nine languages and pick one here (<html data-langs>), with a language menu
     of ?lang= links instead of the en/ar toggle. Their own text is in
     PAGE_STRINGS; the chrome they share is CHROME's en/ar plus MORE below
     (the same words scripts/page-text/<code>/ gives the help pages). */
  var NINE = ['en', 'ar', 'de', 'es', 'fr', 'ja', 'pt-br', 'tr', 'zh'];
  var HREFLANG = { 'pt-br': 'pt-BR', zh: 'zh-Hans' };
  var MORE = {
    de: { 'nav.platforms': 'Plattformen', 'nav.help': 'Hilfe', 'nav.screens': 'Ansichten', 'nav.modes': 'Betriebsarten', 'nav.features': 'Funktionen', 'nav.languages': 'Sprachen', 'nav.services': 'Khayt Cloud', 'nav.blog': 'Blog', 'nav.download': 'Download', 'nav.menu': 'Menü', 'a11y.skip': 'Zum Inhalt springen', 'a11y.language': 'Sprache', 'foot.made': 'Mit ♥ für die 3D-Druck-Community gemacht · Mit Hilfe von KI gebaut', 'nav.center': 'Hilfe-Center', 'nav.thanks': 'Beta-Dankeschön', 'foot.thanks': 'Beta-Dankeschön' },
    es: { 'nav.platforms': 'Plataformas', 'nav.help': 'Ayuda', 'nav.screens': 'Pantallas', 'nav.modes': 'Modos', 'nav.features': 'Funciones', 'nav.languages': 'Idiomas', 'nav.services': 'Khayt Cloud', 'nav.blog': 'Blog', 'nav.download': 'Descargar', 'nav.menu': 'Menú', 'a11y.skip': 'Saltar al contenido', 'a11y.language': 'Idioma', 'foot.made': 'Hecho con ♥ para la comunidad de la impresión 3D · Creado con ayuda de IA', 'nav.center': 'Centro de ayuda', 'nav.thanks': 'Agradecimiento beta', 'foot.thanks': 'Agradecimiento beta' },
    fr: { 'nav.platforms': 'Plateformes', 'nav.help': 'Aide', 'nav.screens': 'Écrans', 'nav.modes': 'Modes', 'nav.features': 'Fonctionnalités', 'nav.languages': 'Langues', 'nav.services': 'Khayt Cloud', 'nav.blog': 'Blog', 'nav.download': 'Télécharger', 'nav.menu': 'Menu', 'a11y.skip': 'Aller au contenu', 'a11y.language': 'Langue', 'foot.made': 'Fait avec ♥ pour la communauté de l’impression 3D · Conçu avec l’aide de l’IA', 'nav.center': 'Centre d’aide', 'nav.thanks': 'Merci aux testeurs', 'foot.thanks': 'Merci aux testeurs' },
    ja: { 'nav.platforms': '対応環境', 'nav.help': 'ヘルプ', 'nav.screens': '画面', 'nav.modes': 'モード', 'nav.features': '機能', 'nav.languages': '言語', 'nav.services': 'Khayt Cloud', 'nav.blog': 'ブログ', 'nav.download': 'ダウンロード', 'nav.menu': 'メニュー', 'a11y.skip': '本文へスキップ', 'a11y.language': '言語', 'foot.made': '3Dプリントのコミュニティのために ♥ を込めて · AIの助けを借りて開発', 'nav.center': 'ヘルプセンター', 'nav.thanks': 'ベータのお礼', 'foot.thanks': 'ベータのお礼' },
    'pt-br': { 'nav.platforms': 'Plataformas', 'nav.help': 'Ajuda', 'nav.screens': 'Telas', 'nav.modes': 'Modos', 'nav.features': 'Recursos', 'nav.languages': 'Idiomas', 'nav.services': 'Khayt Cloud', 'nav.blog': 'Blog', 'nav.download': 'Baixar', 'nav.menu': 'Menu', 'a11y.skip': 'Pular para o conteúdo', 'a11y.language': 'Idioma', 'foot.made': 'Feito com ♥ para a comunidade de impressão 3D · Construído com a ajuda de IA', 'nav.center': 'Central de ajuda', 'nav.thanks': 'Agradecimento beta', 'foot.thanks': 'Agradecimento beta' },
    tr: { 'nav.platforms': 'Platformlar', 'nav.help': 'Yardım', 'nav.screens': 'Ekranlar', 'nav.modes': 'Modlar', 'nav.features': 'Özellikler', 'nav.languages': 'Diller', 'nav.services': 'Khayt Cloud', 'nav.blog': 'Blog', 'nav.download': 'İndir', 'nav.menu': 'Menü', 'a11y.skip': 'İçeriğe geç', 'a11y.language': 'Dil', 'foot.made': '3D baskı topluluğu için ♥ ile yapıldı · Yapay zekâ yardımıyla geliştirildi', 'nav.center': 'Yardım merkezi', 'nav.thanks': 'Beta teşekkürü', 'foot.thanks': 'Beta teşekkürü' },
    zh: { 'nav.platforms': '平台', 'nav.help': '帮助', 'nav.screens': '界面', 'nav.modes': '模式', 'nav.features': '功能', 'nav.languages': '语言', 'nav.services': 'Khayt Cloud', 'nav.blog': '博客', 'nav.download': '下载', 'nav.menu': '菜单', 'a11y.skip': '跳到内容', 'a11y.language': '语言', 'foot.made': '为 3D 打印社区用 ♥ 打造 · 借助 AI 构建', 'nav.center': '帮助中心', 'nav.thanks': '测试版致谢', 'foot.thanks': '测试版致谢' }
  };
  var nine = document.documentElement.hasAttribute('data-langs');

  // One of NINE from a ?lang= value, a saved choice or a browser language.
  function pickLang(v) {
    v = String(v || '').toLowerCase();
    if (/^zh\b/.test(v)) return 'zh';
    if (/^pt\b/.test(v)) return 'pt-br';
    v = v.split('-')[0];
    return NINE.indexOf(v) !== -1 ? v : null;
  }
  // /de/… — the 404 answers any path, so a dead link under a language's folder says which.
  function pathLang() {
    var m = /^\/(ar|de|es|fr|ja|pt-br|tr|zh)\//.exec(window.location.pathname);
    return m ? m[1] : null;
  }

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
    var p = window.PAGE_STRINGS && window.PAGE_STRINGS[key];
    var v = (e && e[lang]) || (MORE[lang] && MORE[lang][key]) || (p && p[lang]);
    if (v) return v;
    return e ? e.en : (p ? p.en : key);
  }

  /* ---------- Language ---------- */

  function applyLang(next) {
    lang = nine ? (pickLang(next) || 'en') : ((next === 'ar') ? 'ar' : 'en');
    var html = document.documentElement;
    html.setAttribute('lang', HREFLANG[lang] || lang);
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
        times[d].textContent = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : (HREFLANG[lang] || lang),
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
      var tt = titles.getAttribute('data-page-title-' + lang) || titles.getAttribute('data-page-title-en');
      if (tt) document.title = tt;
    }
    var md = document.querySelector('meta[name="description"]');
    var descEl = document.querySelector('[data-page-desc-ar]');
    if (md && descEl) {
      md.setAttribute('content', descEl.getAttribute('data-page-desc-' + lang) || descEl.getAttribute('data-page-desc-en') || md.content);
    }

    // The language menu names the language on screen and marks it current — on
    // an en/ar page too, so a page switched in place (?lang=ar, an -ar anchor)
    // never shows Arabic under a menu that says English.
    if (document.querySelector('.lang-menu a[hreflang]')) {
      var items = document.querySelectorAll('.lang-menu a[hreflang]');
      for (var li = 0; li < items.length; li++) {
        var mine = pickLang(items[li].getAttribute('hreflang')) === lang;
        if (mine) items[li].setAttribute('aria-current', 'page'); else items[li].removeAttribute('aria-current');
        if (mine) {
          var shown = document.querySelector('.lang-menu summary span[lang]');
          if (shown) { shown.textContent = items[li].textContent; shown.setAttribute('lang', items[li].getAttribute('lang')); }
        }
      }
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
      if (nine) {
        if (lang !== 'en' && pathLang() !== lang) u.searchParams.set('lang', lang); else u.searchParams.delete('lang');
      } else if (lang === 'ar' && !onArabicPath()) u.searchParams.set('lang', 'ar'); else u.searchParams.delete('lang');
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
    var links = document.getElementById('navLinks');
    if (burger) burger.addEventListener('click', function (e) {
      var open = !el.classList.contains('open');
      setOpen(open);
      // The links come before the button in the page, so Tab from the button
      // would walk past the menu it just opened. From the keyboard (a click
      // with no pointer: detail is 0), opening it goes to the first link.
      var first = open && e.detail === 0 && links && links.querySelector('a');
      if (first) first.focus();
    });
    // Escape closes whichever menu is open and gives the focus back.
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var menu = document.querySelector('.lang-menu[open]');
      if (menu) { menu.open = false; menu.querySelector('summary').focus(); return; }
      if (el.classList.contains('open')) { setOpen(false); if (burger) burger.focus(); }
    });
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

  // Gliding to a section is for clicks on this page, not for arriving on it (styles.css).
  window.addEventListener('load', function () {
    setTimeout(function () { document.documentElement.classList.add('ready'); }, 300);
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
    if (nine) {
      // ?lang= (the menu's own links) first, then the folder a dead link was
      // under, then the reader's saved choice, then — for a page a stranger
      // lands on from a checkout or a label — the browser's languages.
      var s = null;
      try { s = pickLang(new URL(window.location.href).searchParams.get('lang')); } catch (e) {}
      if (!s) s = pathLang();
      if (!s) { try { s = pickLang(localStorage.getItem(KEY)); } catch (e) {} }
      if (!s && document.documentElement.hasAttribute('data-lang-auto')) {
        var bl = navigator.languages || [navigator.language];
        for (var bi = 0; !s && bi < bl.length; bi++) s = pickLang(bl[bi]);
      }
      nav();
      applyLang(s || 'en');
      return;
    }
    // A page marked data-lang-auto (the payment-return pages) is reached by a
    // shop's customer straight from a checkout, with no choice saved here yet,
    // so it starts in the browser's language rather than in English.
    if (document.documentElement.hasAttribute('data-lang-auto')) {
      try { if (/^ar\b/i.test(navigator.language || '')) saved = 'ar'; } catch (e) {}
    }
    // The saved choice only switches a page that has no Arabic copy of its own.
    // One that has (scripts/make-ar-pages.js) is the English page at this URL:
    // its menu links to /ar/…, which is where the Arabic reader is sent from
    // every link on the Arabic pages, so applying the choice here in place
    // would show Arabic at an English address.
    var twin = alternatePath('ar');
    var ownTwin = twin && twin !== window.location.pathname;
    if (!ownTwin) { try { saved = localStorage.getItem(KEY) || saved; } catch (e) {} }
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
    footerYear();
    applyLang(saved);
    if (target) target.scrollIntoView();
  });
})();
