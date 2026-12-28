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
    { t: { en: 'Encrypted cloud sync', ar: 'مزامنة سحابية مشفّرة' }, d: { en: 'Your shop on all your devices.', ar: 'ورشتك على كل أجهزتك.' } },
    { t: { en: 'Team accounts', ar: 'حسابات الفريق' }, d: { en: 'Staff with roles, on the same shop.', ar: 'موظفون بأدوار، على الورشة نفسها.' } },
    { t: { en: 'Public product page (Storefront in the app)', ar: 'صفحة منتجات عامة («المتجر» في التطبيق)' }, d: { en: 'Your products with your prices on a public page: customers fill a cart and send it to you as an order request. If you ask for a deposit and add your payment link, they can pay it on your own payment page.', ar: 'منتجاتك بأسعارك على صفحة عامة: يملأ العملاء السلة ويرسلونها إليك طلبًا. وإن طلبت عربونًا وأضفت رابط الدفع، يمكنهم دفعه في صفحة الدفع الخاصة بك.' } },
    { t: { en: 'Customer order tracking', ar: 'تتبّع طلبات العملاء' }, d: { en: 'A link where the customer follows the order.', ar: 'رابط يتابع به العميل طلبه.' } },
    { t: { en: 'Reviews & ratings', ar: 'التقييمات' }, d: { en: 'Stars and a comment after each order.', ar: 'نجوم وتعليق بعد كل طلب.' } },
    { t: { en: 'WhatsApp & SMS', ar: 'واتساب ورسائل نصية' }, d: { en: 'Order updates and campaigns.', ar: 'تحديثات الطلبات والحملات.' } },
    { t: { en: 'AI shop assistant', ar: 'مساعد ذكاء اصطناعي' }, d: { en: 'Answers about your own shop, with your key.', ar: 'إجابات عن ورشتك، بمفتاحك.' } },
    { t: { en: 'Smart reorder & POs', ar: 'إعادة طلب ذكية' }, d: { en: 'Says when a material runs out and drafts the order.', ar: 'تتوقّع نفاد المادة وتجهّز أمر الشراء.' } },
    { t: { en: 'Label & QR printing', ar: 'طباعة الملصقات و QR' }, d: { en: 'Labels for orders and spools; invoices to accounting.', ar: 'ملصقات للطلبات والبكرات، وفواتير إلى المحاسبة.' } }
  ];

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
      tagline: { en: 'Your shop visible to your customers, and room for your files.', ar: 'ورشتك ظاهرة لعملائك، ومساحة لملفاتك.' },
      features: [
        { en: 'Everything in Free', ar: 'كل ما في المجانية' },
        { en: 'Customer portal and a public product page for order requests, with no time limit', ar: 'بوابة العملاء وصفحة منتجات عامة لاستقبال الطلبات، بلا حدّ زمني' },
        { en: 'Team accounts — up to 3 people', ar: 'حسابات الفريق — حتى 3 أشخاص' },
        { en: 'Khayt Vault — 150 GB, 50 share links', ar: 'خزنة خيط — 150 غيغابايت، 50 رابط مشاركة' }
      ],
      cta: { en: 'Turn it on in the app', ar: 'شغّلها داخل التطبيق' },
      href: '../help/sync/#start'
    },
    {
      id: 'creator',
      label: { en: 'Creator', ar: 'المبدع' },
      price: { USD: 18, SAR: 65 },
      annual: { USD: 180, SAR: 650 },
      tagline: { en: 'Everything in Maker, and sell your files.', ar: 'كل ما في الصانع، وبِع ملفاتك.' },
      features: [
        { en: 'Everything in Maker', ar: 'كل ما في الصانع' },
        { en: 'Sell files through makerrun.com (Mac app)', ar: 'بيع الملفات عبر makerrun.com (تطبيق ماك)' },
        { en: 'Khayt Vault — 400 GB, 200 share links', ar: 'خزنة خيط — 400 غيغابايت، 200 رابط مشاركة' }
      ],
      cta: { en: 'Turn it on in the app', ar: 'شغّلها داخل التطبيق' },
      href: '../help/sync/#start'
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
      href: '../help/sync/#start'
    }
  ];

  root.KHAYT_DATA = DATA;
  // cloud-features.js used to export this on its own. Kept so nothing that
  // reads the old name breaks while both spellings are in the tree.
  root.KHAYT_CLOUD = DATA.cloud;
})(typeof window !== 'undefined' ? window : globalThis);
