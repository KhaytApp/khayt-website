/* ============================================================
   KHAYT — the page's content, as data
   ------------------------------------------------------------
   Three lists that used to live inside app.js as private literals. They moved
   out for two reasons, and both are about a second reader:

     · services.html describes the same nine cloud services as the home page.
       Written twice, they drift — the way the language count did, sitting at
       8 while the section it pointed at said nine.

     · scripts/prerender.js renders all three into index.html at build time,
       so the page's richest content is in the HTML rather than only in a
       grid that JavaScript fills after load. Googlebot renders JS on a second
       pass; Bing, social scrapers, archives and LLM crawlers largely do not,
       and this is a static site that had no reason to need JS for it.

   Data only. The markup that turns it into a page is render.js, shared by the
   browser and the prerender step so the two cannot produce different HTML.
   ============================================================ */
(function (root) {
  'use strict';

  var DATA = {};

  /* ---------- The features, in the order they are numbered ---------- */
  DATA.features = [
    { t: { en: 'New: Khayt for OrcaSlicer', ar: 'جديد: خيط لبرنامج OrcaSlicer' }, d: { en: 'Slice in OrcaSlicer and send the plate straight to your shop’s inbox. See your queue in a Khayt tab. It pairs on your own network and never sees your customers.', ar: 'قطّع في OrcaSlicer وأرسل اللوح مباشرة إلى صندوق ورشتك. وشاهد قائمة طلباتك في تبويب خيط. يقترن عبر شبكتك أنت، ولا يرى عملاءك أبداً.' },
      // l: a link under the text. href is relative to the home page, so the same
      // value reaches /connectors/ from / and /ar/connectors/ from /ar/.
      l: { href: 'connectors/', t: { en: 'See how it works', ar: 'شاهد كيف يعمل' } },
      i: '<path d="M9 7V3M15 7V3"/><path d="M7 7h10v5a5 5 0 0 1-10 0V7Z"/><path d="M12 17v4"/>', p: ['mac', 'desk'], wide: true },
    { t: { en: 'Terms, Licences & Your Website', ar: 'آجال الدفع والتراخيص وموقعك' }, d: { en: 'Payment terms per customer — 7 to 90 days, or your own — with the due date on invoices and reminders and overdue amounts in receivables. A licence check when you sell a model: a warning when it is not licensed for sale or is a remix of another design, and the designer’s credit line where the licence asks for one. Files sent straight from OrcaSlicer, and other slicers that can upload to an OctoPrint host, into a “From slicer” inbox, and one licence that covers a designer’s whole catalogue. And a quote form for your own website that prices a customer’s file and sends you the request, which the Mac can turn into a quote automatically.', ar: 'آجال دفع لكل عميل — من 7 إلى 90 يوماً، أو ما تحدّده أنت — مع تاريخ الاستحقاق على الفواتير والتذكيرات، والمبالغ المتأخرة في الذمم المدينة. وفحص الترخيص حين تبيع نموذجاً: تنبيه إن لم يكن مرخّصاً للبيع أو كان معدَّلاً عن تصميم آخر، وسطر الإشادة بالمصمّم حين يطلبه الترخيص. وملفات تُرسل مباشرة من OrcaSlicer، ومن برامج التقطيع الأخرى القادرة على الرفع إلى خادم OctoPrint، إلى صندوق «من برنامج التقطيع»، وترخيص واحد يغطي كتالوج مصمّم بأكمله. ونموذج تسعير لموقعك يسعّر ملف العميل ويرسل إليك الطلب، ويستطيع ماك أن يحوّله إلى عرض سعر تلقائياً.' }, i: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/><path d="M10 13l2 2 4-4"/>', p: ['mac', 'desk'] },
    { t: { en: 'Kanban Production Queue', ar: 'قائمة إنتاج كانبان' }, d: { en: 'Drag orders across Pending → Printing → Post-Processing → QC → Done. Per-machine views, part-level colour assignment and a kiosk view for a screen on the shop floor — and, on Windows and Linux, shift checklists and failure photo capture.', ar: 'اسحب الطلبات عبر: قيد الانتظار ← الطباعة ← المعالجة ← الفحص ← مكتمل. عروض لكل طابعة، وتعيين ألوان القطع، وعرض كشك لشاشة في أرضية الورشة — وعلى ويندوز ولينكس: قوائم بدء الوردية والتقاط صور الأعطال.' },
      i: '<rect x="3" y="4" width="5" height="16" rx="1.4"/><rect x="9.5" y="4" width="5" height="11" rx="1.4"/><rect x="16" y="4" width="5" height="8" rx="1.4"/>', p: ['mac', 'desk'] },
    { t: { en: 'Smart Cost Calculator', ar: 'حاسبة تكلفة ذكية' }, d: { en: 'Drop in an STL, 3MF or g-code and it prices the geometry itself, or slices it with OrcaSlicer, Bambu Studio or Snapmaker Orca for an exact quote — then learns from what the printer reports when the job finishes. Live breakdown of material, machine time and wear, electricity, labour, overhead, failure rate and margin, and every estimate says whether the rate behind it was measured or assumed. FDM, Resin and multi-material AMS/MMU costing.', ar: 'أسقِط ملف STL أو 3MF أو G-code ليسعّر الشكل نفسه، أو ليقطّعه بـ OrcaSlicer أو Bambu Studio أو Snapmaker Orca لعرض سعر دقيق — ثم يتعلّم مما تُبلغ به الطابعة عند انتهاء المهمة. تفصيل مباشر للمادة ووقت التشغيل واهتلاك الآلة والكهرباء والعمالة والمصاريف ونسبة الفشل والهامش — ويذكر كل تقدير إن كان معدّله مقيساً أم مفترضاً. تسعير FDM والراتنج والمواد المتعددة AMS/MMU.' },
      i: '<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2"/>', p: ['mac', 'desk'] },
    { t: { en: 'E-Invoicing & Worldwide Tax', ar: 'الفوترة الإلكترونية والضرائب' }, d: { en: 'E-invoices with TLV QR codes and VAT export. Tax is added on top or included in the price, the way your country does it, with thirty country presets, proforma invoices for jobs not finished yet, milestone billing and monthly instalment plans — and documents print in the language you chose. On Windows and Linux, invoices also carry BNPL links (Tabby, Tamara, Stripe).', ar: 'فواتير إلكترونية برموز QR وتصدير ضريبي. وتُضاف الضريبة إلى السعر أو تُضمَّن فيه كما تفعل دولتك، مع ثلاثين إعداداً جاهزاً للدول، وفواتير مبدئية للمهام التي لم تكتمل بعد، وفوترة بالمراحل، وخطط تقسيط شهرية — وتُطبع المستندات باللغة التي اخترتها. وعلى ويندوز ولينكس تحمل الفواتير أيضاً روابط دفع آجل (تابي، تمارا، سترايب).' },
      i: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>', p: ['mac', 'desk'] },
    { t: { en: 'Live Printer Control', ar: 'تحكّم مباشر بالطابعات' }, d: { en: 'Connect OctoPrint, Moonraker (Klipper), Bambu Lab, PrusaLink, Duet, Repetier and Elegoo. Real-time temperature and progress inside the queue, send a sliced file to a printer and start it, and get error / offline / stall alerts over Telegram or ntfy — and webhook or email on Windows and Linux. Switch a printer’s smart plug from the app. On the Mac, sending a file works with OctoPrint, Klipper and PrusaLink. Care plans for your printer’s brand and model, each task linked to the maker’s own guidance, and a list of the parts those tasks will need, with an order-by date from how many hours the printer really prints.', ar: 'اربط OctoPrint وMoonraker وBambu Lab وPrusaLink وDuet وRepetier وElegoo. حرارة وتقدّم الطباعة لحظياً داخل القائمة، وأرسل ملفاً مقطّعاً إلى طابعة وابدأه، مع تنبيهات الأعطال والانقطاع والتوقف عبر تيليجرام أو ntfy — وعبر ويب هوك أو البريد على ويندوز ولينكس. وتتحكّم بالقابس الذكي للطابعة من التطبيق. وعلى ماك، يعمل إرسال الملف مع OctoPrint وKlipper وPrusaLink. وخطط صيانة حسب علامة طابعتك وطرازها، كل مهمة فيها مرتبطة بإرشادات الشركة المصنّعة نفسها، وقائمة بالقطع التي ستحتاجها تلك المهام، مع موعد للطلب محسوب من ساعات الطباعة الفعلية للطابعة.' },
      i: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M8 19h8M12 15v4"/><circle cx="12" cy="9.5" r="2.4"/>', p: ['mac', 'desk'] },
    { t: { en: 'Inventory Management', ar: 'إدارة المخزون' }, d: { en: 'Track FDM spools and Resin bottles with auto-deduction on completion, drying logs, smart reorder alerts with draft POs, price history, per-location stock and a warning when open jobs need more than a spool holds — with a catalogue of about 2,100 filaments to add from, lot tracing — each spool keeps its lot, and a recall lists every job printed from it — and an import from Spoolman.', ar: 'تتبّع خيوط FDM وزجاجات الراتنج مع الخصم التلقائي عند الإكمال، سجلات التجفيف، تنبيهات إعادة الطلب بأوامر شراء، سجل الأسعار، ومخزون متعدد المواقع، وتنبيه حين تحتاج المهام المفتوحة أكثر مما تحمله البكرة — مع كتالوج يضم نحو 2,100 خيط للإضافة منه، وتتبّع الدفعات — تحفظ كل بكرة رقم دفعتها، ويسرد الاستدعاء كل مهمة طُبعت منها — واستيراد من Spoolman.' },
      i: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>', p: ['mac', 'desk'] },
    { t: { en: 'Analytics & Break-Even', ar: 'تحليلات ونقطة التعادل' }, d: { en: 'Revenue, a P&L that counts logged labour and machine depreciation, machine and operator performance, retention, production heatmap and cost trends, a break-even card and customer ratings. PDF reports: end-of-day, and a P&L for any period on the Mac.', ar: 'الإيرادات، وأرباح وخسائر تحتسب العمالة المسجّلة واهتلاك الآلات، أداء الآلات والمشغّلين، الاحتفاظ، خريطة حرارية للإنتاج، واتجاهات التكلفة، وبطاقة التعادل وتقييمات العملاء. تقارير PDF: لنهاية اليوم، وأرباح وخسائر لأي فترة على ماك.' },
      i: '<path d="M4 20V4M4 20h16"/><path d="M7 16l3-4 3 2 4-7"/>', p: ['mac', 'desk'] },
    { t: { en: 'Catalogue, Print Library & Gift Cards', ar: 'الكتالوج ومكتبة الطباعة وبطاقات الهدايا' }, d: { en: 'Reusable products for one-tap quotes, sellable gift cards and store credit, a portfolio of finished prints, and a print library with a 3MF converter that matches a file’s colours to the spools you have loaded and splits a multi-plate project into one file per plate. Keep the library in S3 or Google Drive — or, on the Mac, in iCloud Drive or any folder, searchable from Spotlight. Library Health finds missing files, duplicates and models too big for every printer, and Khayt Vault keeps the library in Khayt Cloud, encrypted on your computer first, and shares a file by private link with a password and an end date. On the Mac, the Vault can also sell a file.', ar: 'منتجات جاهزة لتسعير بلمسة، بطاقات هدايا ورصيد قابل للبيع، معرض للمطبوعات المنتهية، ومكتبة طباعة مع محوّل 3MF يطابق ألوان الملف مع البكرات المحمّلة لديك ويقسّم المشروع متعدد الألواح إلى ملف لكل لوح. احفظ المكتبة في S3 أو Google Drive — أو على ماك في iCloud Drive أو أي مجلد، مع البحث من Spotlight. و«صحة المكتبة» تجد الملفات المفقودة والمكرّرة والنماذج الأكبر من كل طابعاتك، و«خزنة خيط» تحفظ المكتبة في سحابة خيط مشفّرةً على جهازك أولاً، وتشارك الملف برابط خاص بكلمة مرور وتاريخ انتهاء. وعلى ماك، تستطيع الخزنة أيضاً بيع الملف.' },
      i: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 14h3"/><circle cx="16" cy="14" r="1.4"/>', p: ['mac', 'desk'] },
    { t: { en: 'Customers, Portal & Web Store', ar: 'العملاء والبوابة والمتجر الإلكتروني' }, d: { en: 'Profiles with agreed prices, loyalty tiers, automatic discounts and credit limits, a currency per customer, and a customer portal with quote approval and order tracking. Publish your catalogue to your own Medusa web store, and its orders come into Khayt.', ar: 'ملفات بأسعار متّفق عليها ومستويات ولاء وخصومات تلقائية وحدود ائتمانية وعملة لكل عميل، وبوابة عملاء لاعتماد العروض وتتبّع الطلبات. انشر كتالوجك في متجرك الإلكتروني على Medusa، لتصل طلباته إلى تطبيق خيط.' },
      i: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.6M18 20a5.5 5.5 0 0 0-3-4.9"/>', p: ['mac', 'desk'] },
    { t: { en: 'Integrations & Access', ar: 'التكاملات والوصول' }, d: { en: 'Salla/Zid webhooks, Telegram notifications, an iCal feed, a public intake form, and carrier shipping that moves a job along. An embedded LAN server, an iPhone app (beta), staff sign-in with an operator PIN and owner, manager, operator and viewer roles, and nightly sealed off-site backups — plus, on the Mac, khayt-mcp, built into the app, which lets an AI assistant such as Claude Desktop search your model library, read your books — open orders, who owes what, how long your stock will last, profit and loss — and work out a price for a print. It only reads: it never changes anything.', ar: 'ويب هوك لسلة وزد، إشعارات تيليجرام، تقويم iCal، نموذج استقبال عام، وشحن عبر شركات الشحن يحرّك المهمة. خادم محلي، تطبيق آيفون (تجريبي)، وتسجيل دخول الموظفين برمز PIN وأدوار المالك والمدير والمشغّل والمشاهد، ونسخ احتياطية خارجية مختومة كل ليلة — وعلى ماك أيضاً: khayt-mcp المدمج في التطبيق، الذي يتيح لمساعد ذكاء اصطناعي مثل Claude Desktop البحث في مكتبة المجسّمات، وقراءة دفاترك — الطلبات المفتوحة، ومن عليه مستحقات، وكم يكفي مخزونك، والأرباح والخسائر — وحساب سعر لطباعة. وهو للقراءة فقط: لا يغيّر شيئاً.' },
      i: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8 15.8 7M8.2 13.2 15.8 17"/>', p: ['mac', 'desk'] },
    { t: { en: 'HueForge Pictures for the Snapmaker U1', ar: 'لوحات HueForge لطابعة Snapmaker U1' }, d: { en: 'Turn a picture into a layered colour relief or a flat painting, with a palette built from the spools you actually have, and export a ready-to-print 3MF for the Snapmaker U1. Print the calibration card, photograph it, and Khayt measures each filament’s real colour and transmission distance (TD). Add a hanger hole, fix the colour of one area, and split a picture bigger than the bed into tiles. For the Snapmaker U1 only. On the Mac, the calibration card and fixing one area’s colour are not there yet.', ar: 'حوّل صورة إلى لوحة ملوّنة بارزة بطبقات أو لوحة مسطّحة، بألوان مأخوذة من البكرات الموجودة لديك فعلاً، وصدّر ملف 3MF جاهزاً للطباعة على Snapmaker U1. اطبع بطاقة المعايرة وصوّرها، ليقيس تطبيق خيط اللون الحقيقي لكل خيط ومسافة نفاذ الضوء (TD). أضف ثقباً للتعليق، وعدّل لون منطقة بعينها، وقسّم الصورة الأكبر من سطح الطباعة إلى بلاطات. لطابعة Snapmaker U1 فقط. وعلى ماك، بطاقة المعايرة وتعديل لون منطقة بعينها ليسا متاحين بعد.' },
      i: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.6"/>', p: ['mac', 'desk'] }
  ];

  /* ---------- Mode comparison (mirrors lib/feature-tiers.js) ---------- */
  // t = [simple, professional]. Additive: the personal core is on in both,
  // production depth adds in Professional.
  // Enthusiast was removed as a Khayt mode — that audience is served by the
  // separate Bed Ready app, so the site must not offer it as a choice here.
  DATA.modes = [
    { g: { en: 'Personal core', ar: 'الأساسيات الشخصية' }, rows: [
      { l: { en: 'Cost calculator (FDM + resin)', ar: 'حاسبة التكلفة (FDM والراتنج)' }, t: [1, 1] },
      { l: { en: 'Production queue (Kanban)', ar: 'قائمة الإنتاج (كانبان)' }, t: [1, 1] },
      { l: { en: 'Print-file library & 3MF converter', ar: 'مكتبة ملفات الطباعة ومحوّل 3MF' }, t: [1, 1] },
      { l: { en: 'Colour mixer & matcher', ar: 'مازج ومطابق الألوان' }, t: [1, 1] },
      { l: { en: 'Filament inventory', ar: 'مخزون الخيوط' }, t: [1, 1] },
      { l: { en: 'Printers, monitoring & waste log', ar: 'الطابعات والمراقبة وسجل الهدر' }, t: [1, 1] }
    ] },
    { g: { en: 'Selling & invoicing', ar: 'البيع والفوترة' }, rows: [
      { l: { en: 'Clients & customer orders', ar: 'العملاء وطلبات العملاء' }, t: [1, 1] },
      { l: { en: 'Invoices & payments', ar: 'الفواتير والمدفوعات' }, t: [1, 1] },
      { l: { en: 'Online storefront & customer portal', ar: 'المتجر الإلكتروني وبوابة العملاء' }, t: [1, 1] },
      { l: { en: 'Product catalogue & portfolio', ar: 'كتالوج المنتجات والمعرض' }, t: [1, 1] },
      { l: { en: 'Gift cards & store credit', ar: 'بطاقات الهدايا ورصيد المتجر' }, t: [1, 1] },
      { l: { en: 'Sales reports', ar: 'تقارير المبيعات' }, t: [1, 1] }
    ] },
    { g: { en: 'Production business', ar: 'أعمال الإنتاج' }, rows: [
      { l: { en: 'Full analytics & forecasting', ar: 'تحليلات وتوقّعات كاملة' }, t: [0, 1] },
      // arOnly: Turki, 12 Dec 2026 — ZATCA is named in Arabic only; the row is left out in every other language.
      { l: { en: 'ZATCA e-invoicing', ar: 'الفوترة الإلكترونية لهيئة الزكاة' }, t: [0, 1], arOnly: true },
      { l: { en: 'Proforma, milestone & credit notes', ar: 'فواتير مبدئية ومراحل وإشعارات دائنة' }, t: [0, 1] },
      { l: { en: 'Purchase orders & payables', ar: 'أوامر الشراء والذمم الدائنة' }, t: [0, 1] },
      { l: { en: 'Multiple locations & print-farm view', ar: 'فروع متعددة وعرض مزرعة الطباعة' }, t: [0, 1] },
      { l: { en: 'Team accounts & roles', ar: 'حسابات الفريق والأدوار' }, t: [0, 1] },
      { l: { en: 'Machine maintenance & downtime', ar: 'صيانة الأجهزة والتوقّف' }, t: [0, 1] },
      { l: { en: 'Loyalty tiers & break-even', ar: 'مستويات الولاء ونقطة التعادل' }, t: [0, 1] },
      { l: { en: 'Expense tracking & accounting sync', ar: 'تتبّع المصروفات ومزامنة المحاسبة' }, t: [0, 1] }
    ] }  ];

  /* ---------- The opt-in cloud. Everything here is off by default; the
     desktop app runs fully offline with all of it switched off, and that is
     the default and the fallback, not a degraded mode. ---------- */
  DATA.cloud = [
    { t: { en: 'Encrypted cloud sync', ar: 'مزامنة سحابية مشفّرة' }, d: { en: 'Opt-in sync across your devices, end-to-end encrypted — the server only ever sees ciphertext. Your sync passphrase never leaves your machine. Turn it off and Khayt runs 100% offline as before.', ar: 'مزامنة اختيارية بين أجهزتك مشفّرة طرفياً — لا يرى الخادم سوى نص مُعمّى. لا تغادر عبارة المزامنة جهازك. أوقفها ويعمل تطبيق خيط دون اتصال بالكامل كالسابق.' },
      i: '<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.3A3.5 3.5 0 0 1 18 18z"/><path d="M12 12v5M12 17l-2-2M12 17l2-2"/>', p: ['mac', 'desk'] },
    { t: { en: 'Team accounts', ar: 'حسابات الفريق' }, d: { en: 'Invite staff to your shop with roles (manager / operator / viewer). Everyone shares the same live cloud data; the app enforces what each role can do.', ar: 'ادعُ موظفيك إلى ورشتك بأدوار (مدير / مشغّل / مشاهد). يشارك الجميع البيانات السحابية نفسها، ويفرض التطبيق صلاحيات كل دور.' },
      i: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.2a3 3 0 0 1 0 5.6M18.5 19a5.5 5.5 0 0 0-3-4.9"/>', p: ['mac', 'desk'] },
    { t: { en: 'Online storefront', ar: 'متجر إلكتروني' }, d: { en: 'Publish a public shop page customers can browse — prices, a cart, deposits and promo codes. Orders land straight in your queue as draft quotes; checkout can take a deposit via your own payment link.', ar: 'انشر صفحة متجر عامة يتصفحها العملاء — أسعار وسلة وعربون ورموز خصم. تصل الطلبات مباشرة إلى قائمتك كعروض مبدئية، ويمكن أخذ عربون عبر رابط دفعك الخاص.' },
      i: '<path d="M4 8h16l-1 12H5L4 8z"/><path d="M8 8a4 4 0 0 1 8 0"/>', p: ['mac', 'desk'] },
    { t: { en: 'Customer order tracking', ar: 'تتبّع طلبات العملاء' }, d: { en: 'Share a link and your customer follows a live progress timeline — received → printing → finishing → ready — in their own language, updating as you advance the order.', ar: 'شارك رابطاً ليتابع عميلك مخطط تقدّم حيّاً — استُلم ← طباعة ← لمسات أخيرة ← جاهز — بلغته، ويتحدّث مع تقدّم الطلب.' },
      i: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', p: ['mac', 'desk'] },
    { t: { en: 'Reviews & ratings', ar: 'التقييمات' }, d: { en: 'Collect a star rating + comment after each order via a simple link; your average rating shows on the storefront and in the app.', ar: 'اجمع تقييماً بالنجوم وتعليقاً بعد كل طلب عبر رابط بسيط؛ ويظهر متوسط تقييمك على المتجر وداخل التطبيق.' },
      i: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8L3.5 9.7l5.9-.9z"/>', p: ['mac', 'desk'] },
    { t: { en: 'WhatsApp & SMS', ar: 'واتساب ورسائل' }, d: { en: 'Send order updates over WhatsApp, or by SMS through Twilio, Unifonic or your own webhook, and run marketing campaigns to a customer segment. WhatsApp Business campaigns send a template Meta has approved, and go only to customers who agreed to offers on WhatsApp.', ar: 'أرسل تحديثات الطلبات عبر واتساب، أو برسائل نصية عبر Twilio أو Unifonic أو ويب هوك خاص، وأطلق حملات تسويقية لشريحة من العملاء. حملات واتساب للأعمال ترسل قالباً اعتمدته Meta، ولا تصل إلا إلى العملاء الذين وافقوا على تلقي العروض عبر واتساب.' },
      i: '<path d="M4 18l1.2-3.2A7 7 0 1 1 9 19.5z"/><path d="M9 10c.5 2 2.5 4 4.5 4.5"/>', p: ['mac', 'desk'] },
    { t: { en: 'AI shop assistant', ar: 'مساعد ذكاء اصطناعي' }, d: { en: 'Ask questions about your own shop — “what’s overdue?”, “revenue vs last month?” — in a chat that answers only from your data. Bring your own key; it stays on your machine.', ar: 'اسأل عن ورشتك — «ما المتأخر؟»، «الإيراد مقابل الشهر الماضي؟» — في محادثة تجيب من بياناتك فقط. مفتاحك الخاص يبقى على جهازك.' },
      i: '<rect x="3.5" y="5" width="17" height="12" rx="2.5"/><path d="M8 21l2-4M16 21l-2-4M9 10h.01M15 10h.01"/>', p: ['mac', 'desk'] },
    { t: { en: 'Smart reorder & POs', ar: 'إعادة طلب ذكية' }, d: { en: 'Forecasts when each material runs out from real usage and the grams already committed to open orders, then drafts purchase orders ahead of time.', ar: 'يتوقّع نفاد كل مادة من الاستهلاك الفعلي والغرامات المحجوزة لطلبات مفتوحة، ثم يجهّز أوامر شراء مسبقاً.' },
      i: '<path d="M4 7h16M4 12h16M4 17h10"/><path d="M18 15v6M15 18h6"/>', p: ['mac', 'desk'] },
    { t: { en: 'Label & QR printing', ar: 'طباعة الملصقات و QR' }, d: { en: 'Print QR labels for orders (scan to the tracking page) and spools (scan to inventory), plus a way into your accounts: invoices and expenses export as CSV laid out for QuickBooks, Xero, Zoho Books, Wafeq or Daftra, and a one-way webhook sends paid invoices too.', ar: 'اطبع ملصقات QR للطلبات (مسح لصفحة التتبّع) والبكرات (مسح للمخزون)، مع طريق إلى حساباتك: تُصدَّر الفواتير والمصروفات ملفات CSV مرتّبة لـ QuickBooks أو Xero أو Zoho Books أو Wafeq أو Daftra، ويرسل ويب هوك أحادي الاتجاه الفواتير المسددة أيضاً.' },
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
      href: './#download'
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
      href: './#download'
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
      href: './#download'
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
      href: './#download'
    }
  ];

  /* ---------- The thread: one job, end to end ----------------------------
     Khayt means "thread", and this is the section that earns the name. The
     five steps are the app's own order of operations — calculator, queue,
     printer link, invoice, actuals — and step 05 is the one that closes the
     loop back onto step 01.                                               */
  DATA.flow = [
    { n: '01',
      t: { en: 'Quote', ar: 'تسعير' },
      d: { en: 'Drop an STL, 3MF or g-code on the calculator. Khayt reads the geometry and prices it against your machine, material and margin.',
           ar: 'أسقِط ملف STL أو 3MF أو G-code على الحاسبة. يقرأ تطبيق خيط الشكل نفسه ويسعّره وفق آلتك وموادك وهامشك.' },
      tag: { en: 'Calculator', ar: 'الحاسبة' } },
    { n: '02',
      t: { en: 'Schedule', ar: 'جدولة' },
      d: { en: 'An approved quote becomes a job on the board, assigned to a machine with its colours and parts already attached.',
           ar: 'يتحوّل العرض المعتمد إلى مهمة على اللوحة، مُسندة إلى طابعة بألوانها وقطعها مرفقة سلفاً.' },
      tag: { en: 'Production queue', ar: 'قائمة الإنتاج' } },
    { n: '03',
      t: { en: 'Print', ar: 'طباعة' },
      d: { en: 'Live temperature and progress from OctoPrint, Bambu, Klipper and friends — with stall and offline alerts.',
           ar: 'حرارة وتقدّم مباشران من OctoPrint وBambu وKlipper وغيرها — مع تنبيهات التوقّف وانقطاع الاتصال.' },
      tag: { en: 'Printer API', ar: 'واجهة الطابعات' } },
    { n: '04',
      t: { en: 'Invoice', ar: 'فوترة' },
      d: { en: 'A tax invoice in the language your shop chose, with the tax added the way your country does it.',
           ar: 'فاتورة ضريبية باللغة التي اختارتها ورشتك، والضريبة مضافة بالطريقة التي يتبعها بلدك.' },
      tag: { en: '30 country presets', ar: 'هيئة الزكاة · 30 إعداداً' } },
    { n: '05',
      t: { en: 'Correct', ar: 'تصحيح' },
      d: { en: 'The finished job reports what it really used, and the estimator calibrates itself against your shop.',
           ar: 'تُبلغ المهمة المنتهية بما استهلكته فعلاً، فيعاير المقدِّر نفسه على ورشتك.' },
      tag: { en: 'Measured, not assumed', ar: 'مقيس، لا مفترض' } }
  ];

  root.KHAYT_DATA = DATA;
  // cloud-features.js used to export this on its own. Kept so nothing that
  // reads the old name breaks while both spellings are in the tree.
  root.KHAYT_CLOUD = DATA.cloud;
})(typeof window !== 'undefined' ? window : globalThis);
