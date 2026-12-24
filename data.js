/* ============================================================
   KHAYT — the page's content, as data
   ------------------------------------------------------------
   The nine cloud services and the plans, which services.html shows. They
   used to live inside app.js as private literals, beside the home page's
   features, flow and mode comparison; those three went with the sections
   that showed them (#242).

   scripts/prerender.js renders them into services.html at build time, so the
   page's content is in the HTML rather than only in a grid that JavaScript
   fills after load. Googlebot renders JS on a second pass; Bing, social
   scrapers, archives and LLM crawlers largely do not, and this is a static
   site that had no reason to need JS for it.

   Data only. The markup that turns it into a page is services.js, shared by
   the browser and the prerender step so the two cannot produce different HTML.
   ============================================================ */
(function (root) {
  'use strict';

  var DATA = {};

  /* ---------- The opt-in cloud. Everything here is off by default; the
     desktop app runs fully offline with all of it switched off, and that is
     the default and the fallback, not a degraded mode. ---------- */
  DATA.cloud = [
    { t: { en: 'Encrypted cloud sync', ar: 'مزامنة سحابية مشفّرة' }, d: { en: 'Opt-in sync across your devices, end-to-end encrypted — the server only ever sees ciphertext. Your sync passphrase never leaves your machine. Turn it off and Khayt runs 100% offline as before.', ar: 'مزامنة اختيارية بين أجهزتك مشفّرة من طرف إلى طرف — لا يرى الخادم سوى نص مشفّر. لا تغادر عبارة المزامنة جهازك. أوقفها ويعمل تطبيق خيط دون اتصال بالكامل كالسابق.' },
      i: '<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.3A3.5 3.5 0 0 1 18 18z"/><path d="M12 12v5M12 17l-2-2M12 17l2-2"/>', p: ['mac', 'desk'] },
    { t: { en: 'Team accounts', ar: 'حسابات الفريق' }, d: { en: 'Invite staff to your shop with roles (manager / operator / viewer). Everyone works from the same shop data in the cloud; the app enforces what each role can do.', ar: 'ادعُ موظفيك إلى ورشتك بأدوار (مدير / مشغّل / مشاهد). يشارك الجميع البيانات السحابية نفسها، ويفرض التطبيق صلاحيات كل دور.' },
      i: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.2a3 3 0 0 1 0 5.6M18.5 19a5.5 5.5 0 0 0-3-4.9"/>', p: ['mac', 'desk'] },
    { t: { en: 'Online storefront', ar: 'متجر إلكتروني' }, d: { en: 'Publish a public shop page customers can browse — prices, a cart, deposits and promo codes. Orders wait in a list in the app until you accept them; checkout can take a deposit via your own payment link.', ar: 'انشر صفحة متجر عامة يتصفحها العملاء — أسعار وسلة وعربون ورموز خصم. تنتظر الطلبات في قائمة داخل التطبيق حتى تقبلها، ويمكن أخذ عربون عبر رابط دفعك الخاص.' },
      i: '<path d="M4 8h16l-1 12H5L4 8z"/><path d="M8 8a4 4 0 0 1 8 0"/>', p: ['mac', 'desk'] },
    { t: { en: 'Customer order tracking', ar: 'تتبّع طلبات العملاء' }, d: { en: 'Share a link and your customer follows a live progress timeline — received → printing → finishing → ready — in English or Arabic, updating as you advance the order.', ar: 'شارك رابطاً ليتابع عميلك مخطط تقدّم حيّاً — استُلم ← طباعة ← لمسات أخيرة ← جاهز — بالعربية أو الإنجليزية، ويُحدَّث مع تقدّم الطلب.' },
      i: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', p: ['mac', 'desk'] },
    { t: { en: 'Reviews & ratings', ar: 'التقييمات' }, d: { en: 'Collect a star rating + comment after each order via a simple link; your average rating shows on the storefront and in the app.', ar: 'اجمع تقييماً بالنجوم وتعليقاً بعد كل طلب عبر رابط بسيط؛ ويظهر متوسط تقييمك على المتجر وداخل التطبيق.' },
      i: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8L3.5 9.7l5.9-.9z"/>', p: ['mac', 'desk'] },
    { t: { en: 'WhatsApp & SMS', ar: 'واتساب ورسائل نصية' }, d: { en: 'Send order updates over WhatsApp, or by SMS through Twilio, Unifonic or your own webhook, and run marketing campaigns to a customer segment. On Windows and Linux, WhatsApp Business campaigns send a template Meta has approved, and go only to customers who agreed to offers on WhatsApp.', ar: 'أرسل تحديثات الطلبات عبر واتساب، أو برسائل نصية عبر Twilio أو Unifonic أو ويب هوك خاص، وأطلق حملات تسويقية لشريحة من العملاء. وعلى ويندوز ولينكس، ترسل حملات واتساب للأعمال قالباً اعتمدته Meta، ولا تصل إلا إلى العملاء الذين وافقوا على تلقي العروض عبر واتساب.' },
      i: '<path d="M4 18l1.2-3.2A7 7 0 1 1 9 19.5z"/><path d="M9 10c.5 2 2.5 4 4.5 4.5"/>', p: ['mac', 'desk'] },
    { t: { en: 'AI shop assistant', ar: 'مساعد ذكاء اصطناعي' }, d: { en: 'Ask questions about your own shop — “what’s overdue?”, “revenue vs last month?” — in a chat that answers only from your data. Bring your own key; it stays on your machine.', ar: 'اسأل عن ورشتك — «ما المتأخر؟»، «الإيراد مقابل الشهر الماضي؟» — في محادثة تجيب من بياناتك فقط. مفتاحك الخاص يبقى على جهازك.' },
      i: '<rect x="3.5" y="5" width="17" height="12" rx="2.5"/><path d="M8 21l2-4M16 21l-2-4M9 10h.01M15 10h.01"/>', p: ['mac', 'desk'] },
    { t: { en: 'Smart reorder & POs', ar: 'إعادة طلب ذكية' }, d: { en: 'Forecasts when each material runs out from real usage and the grams already committed to open orders, then drafts purchase orders ahead of time.', ar: 'يتوقّع نفاد كل مادة من الاستهلاك الفعلي والغرامات المحجوزة لطلبات مفتوحة، ثم يجهّز أوامر شراء مسبقاً.' },
      i: '<path d="M4 7h16M4 12h16M4 17h10"/><path d="M18 15v6M15 18h6"/>', p: ['mac', 'desk'] },
    { t: { en: 'Label & QR printing', ar: 'طباعة الملصقات و QR' }, d: { en: 'Print QR labels for orders (scan to the tracking page) and spools (scan to inventory), plus a way into your accounts: invoices and expenses export as CSV laid out for QuickBooks, Xero, Zoho Books, Wafeq or Daftra, and a one-way webhook sends paid invoices too.', ar: 'اطبع ملصقات QR للطلبات (مسح لصفحة التتبّع) والبكرات (مسح للمخزون)، مع طريق إلى حساباتك: تُصدَّر الفواتير والمصروفات ملفات CSV مرتّبة لـ QuickBooks أو Xero أو Zoho Books أو Wafeq أو Daftra، ويرسل ويب هوك أحادي الاتجاه الفواتير المدفوعة أيضاً.' },
      i: '<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="6" rx="1"/><path d="M14 4h7v7h-7zM14 15h3M20 15v5M14 20h6"/>', p: ['mac', 'desk'] }  ];

  /* ---------- The three cloud plans ----------------------------------------
     Vendored from lib/cloud-plans.js in the app repo, which is the source of
     truth: the app prices from it and this page only describes it. The fields
     copied are the ones a price is made of — id, label, price, annual, soon,
     tagline, features — and they are copied verbatim, Arabic included.

     `betaFree` is that file's BETA_FREE. While it is true nothing is charged
     and every non-zero price renders struck through next to "free during
     beta". The prices are published anyway, so that nobody discovers one
     later having built their shop on the assumption there wasn't one.

     `featured` is the only field that is not in the app: it is presentation,
     marking the tier this page recommends, and means nothing to the app.

     SAR is pegged to USD at 3.75, so the two figures are the same price
     expressed twice rather than a conversion that drifts. Every other locale
     sees USD — a rate snapshot that goes stale is worse than a foreign
     currency. If lib/cloud-plans.js changes, this changes with it.          */
  DATA.betaFree = true;
  DATA.currencies = ['USD', 'SAR'];
  DATA.plans = [
    {
      id: 'free',
      label: { en: 'Free', ar: 'مجاني' },
      price: { USD: 0, SAR: 0 },
      annual: { USD: 0, SAR: 0 },
      tagline: { en: 'The whole app, forever, with no account.', ar: 'التطبيق كامل، للأبد، بدون حساب.' },
      features: [
        { en: 'Local app, LAN and BYO-key AI — everything', ar: 'التطبيق المحلي والشبكة والذكاء الاصطناعي بمفتاحك — كل شيء' },
        { en: 'With a free account: encrypted sync and off-site backup', ar: 'بحساب مجاني: مزامنة مشفّرة ونسخة احتياطية خارجية' },
        { en: 'Customer portal — 30-day trial once the beta ends', ar: 'بوابة العملاء — تجربة 30 يوماً بعد انتهاء التجربة العامة' },
        { en: 'Khayt Vault — 2 GB, no share links', ar: 'خزنة خيط — 2 غيغابايت، بلا روابط مشاركة' }
      ],
      cta: { en: 'Download Khayt', ar: 'حمّل تطبيق خيط' },
      href: '../#download'
    },
    {
      id: 'maker',
      label: { en: 'Maker', ar: 'الصانع' },
      price: { USD: 7, SAR: 25 },
      annual: { USD: 70, SAR: 250 },
      tagline: { en: 'Your shop visible to your customers, and room for your files.', ar: 'متجرك ظاهر لعملائك، ومساحة لملفاتك.' },
      features: [
        { en: 'Everything in Free', ar: 'كل ما في المجانية' },
        { en: 'Customer portal and online storefront, with no time limit', ar: 'بوابة العملاء والمتجر الإلكتروني، بلا حدّ زمني' },
        { en: 'Team accounts — up to 3 people', ar: 'حسابات الفريق — حتى 3 أشخاص' },
        { en: 'Khayt Vault — 150 GB, 50 share links', ar: 'خزنة خيط — 150 غيغابايت، 50 رابط مشاركة' }
      ],
      cta: { en: 'Turn it on in the app', ar: 'شغّلها داخل التطبيق' },
      href: '../#download'
    },
    {
      id: 'creator',
      label: { en: 'Creator', ar: 'المبدع' },
      price: { USD: 18, SAR: 65 },
      annual: { USD: 180, SAR: 650 },
      tagline: { en: 'Everything in Maker, and sell your files.', ar: 'كل ما في الصانع، وبِع ملفاتك.' },
      features: [
        { en: 'Everything in Maker', ar: 'كل ما في الصانع' },
        { en: 'Sell files through makerrun.com, paid at your own checkout', ar: 'بيع الملفات عبر makerrun.com، والدفع عبر صفحة الدفع الخاصة بك' },
        { en: 'Khayt Vault — 400 GB, 200 share links', ar: 'خزنة خيط — 400 غيغابايت، 200 رابط مشاركة' }
      ],
      cta: { en: 'Turn it on in the app', ar: 'شغّلها داخل التطبيق' },
      href: '../#download'
    },
    {
      id: 'studio',
      label: { en: 'Studio', ar: 'الاستوديو' },
      price: { USD: 48, SAR: 180 },
      annual: { USD: 480, SAR: 1800 },
      tagline: { en: 'For a bigger team and a bigger library.', ar: 'لفريق أكبر ومكتبة أكبر.' },
      features: [
        { en: 'Everything in Creator', ar: 'كل ما في المبدع' },
        { en: 'Team accounts — up to 5 people', ar: 'حسابات الفريق — حتى 5 أشخاص' },
        { en: 'Khayt Vault — 1 TB, 1,000 share links', ar: 'خزنة خيط — 1 تيرابايت، 1,000 رابط مشاركة' },
        { en: 'Your quote form without Khayt branding', ar: 'نموذج عروض الأسعار بدون علامة خيط' }
      ],
      cta: { en: 'Turn it on in the app', ar: 'شغّلها داخل التطبيق' },
      href: '../#download'
    }
  ];

  root.KHAYT_DATA = DATA;
  // cloud-features.js used to export this on its own. Kept so nothing that
  // reads the old name breaks while both spellings are in the tree.
  root.KHAYT_CLOUD = DATA.cloud;
})(typeof window !== 'undefined' ? window : globalThis);
