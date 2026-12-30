/* The words of the landing pages, in every language the app speaks.
   ------------------------------------------------------------
   scripts/make-landing.js builds each page in each locale from this file:
   /<slug>/ in English and /<locale>/<slug>/ for the rest. Nothing here is
   new: every sentence restates a shipped help page or the home page's FAQ,
   and the app's own words are used for its parts (renderer/locales/*.js in
   the app repo). A claim that is not on the site already does not go here.

   Terms, from the app: spool / filament / inventory / queue / quote / order /
   invoice / low stock. Arabic uses ورشة for a shop and الطلب for a job, and
   writes the app's name خيط; every other language writes Khayt. */
'use strict';

const LOCALES = [
  // code: folder and lang attribute; hreflang: what search engines read.
  { code: 'en', hreflang: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', hreflang: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'de', hreflang: 'de', name: 'Deutsch', dir: 'ltr' },
  { code: 'es', hreflang: 'es', name: 'Español', dir: 'ltr' },
  { code: 'fr', hreflang: 'fr', name: 'Français', dir: 'ltr' },
  { code: 'ja', hreflang: 'ja', name: '日本語', dir: 'ltr' },
  { code: 'pt-br', hreflang: 'pt-BR', name: 'Português (Brasil)', dir: 'ltr' },
  { code: 'tr', hreflang: 'tr', name: 'Türkçe', dir: 'ltr' },
  { code: 'zh', hreflang: 'zh-Hans', name: '简体中文', dir: 'ltr' },
];

// The nav and footer, which on the en/ar pages come from site.js's dictionary.
const CHROME = {
  en: {
    brand: 'Khayt', modes: 'Modes', languages: 'Languages', screens: 'Screens', features: 'Features', platforms: 'Platforms', helpNav: 'Help', pricing: 'Khayt Cloud', blog: 'Blog', download: 'Download',
    help: 'Help centre', thanks: 'Beta thank-you', cloud: 'Cloud', orca: 'OrcaSlicer plugin', menu: 'Menu', language: 'Language',
    product: 'Product', project: 'Project', releases: 'Releases', community: 'Community', sponsor: 'Sponsor',
    license: 'License', privacy: 'Privacy', terms: 'Terms', referral: '(referral link)', snowpod: 'real metal 3D printing',
    footDesc: 'The all-in-one production desk for 3D print shops — quoting, queue, invoicing and inventory. Works offline.',
    made: 'Made with ♥ for the 3D printing community · Built with the help of AI',
    themeDark: 'Switch to dark theme', themeLight: 'Switch to light theme',
    mac: 'Mac', winLinux: 'Windows and Linux', iphone: 'iPhone', worksOn: 'Works on',
  },
};

const PAGES = {};

PAGES['filament-inventory'] = {
  shot: { file: 'screenshots/mac/inventory', w: 2160, h: 1319 },
  en: {
    title: 'Filament Inventory Tracker for 3D Print Shops — Khayt',
    desc: 'Track every filament spool by weight. Khayt takes the grams off as jobs complete, lists low spools and imports from Spoolman or CSV. Free.',
    eyebrow: 'Filament inventory',
    h1: 'A filament inventory that keeps up with your printers',
    lede: 'Khayt keeps a weight on every spool and takes the filament off when a job is completed, so you know what you have before you promise a colour.',
    cta1: 'Download Khayt, free', cta2: { text: 'How spool tracking works', href: 'help/spools/' },
    shotAlt: 'Khayt’s inventory on the Mac: what to order, other consumables and the price of each material',
    sections: [
      { h2: 'Filament comes off as jobs complete',
        p: 'When a job is completed, Khayt takes each part’s grams, support included, off the spool chosen for that part. If you enter the filament actually used, it takes that instead. Printers running Moonraker or Duet report the grams they used, and Khayt fills them in.',
        list: ['If a spool runs out, the rest comes off other spools of the same material.', 'Moving a completed job back can put the grams back.', 'A failed print logged as waste can take its grams off the spool.'] },
      { h2: 'Know what is running low',
        p: 'Give a spool a reorder point, or use the shop’s low-stock threshold, which is 200 g unless you change it. Spools under their reorder point are listed together.',
        shot: { file: 'screenshots/help/spools-low-stock', w: 1440, h: 940, alt: 'Inventory with the Low stock alert' } },
      { h2: 'Bring the shelf you already have',
        list: ['From Spoolman: Khayt copies your spools in one go. Spoolman itself is only read, never changed.', 'From a spreadsheet: save it as a CSV file and import your spools. Only the material column is required.', 'By hand, on the Mac, Windows, Linux or the iPhone. On the iPhone you can also scan a barcode or label.'],
        links: [{ text: 'Import from Spoolman', href: 'help/spoolman/' }, { text: 'Import from a CSV file', href: 'help/csv/' }] },
      { h2: 'Labels, NFC tags and printer heads',
        list: ['Print a QR label for a spool. The iPhone scans it to open the spool.', 'The iPhone can write a spool to an NFC tag.', 'Link a spool to a head on the machine; a spool is in one head at a time. On a Snapmaker U1, Khayt reads the spool’s RFID tag.'] },
      { h2: 'One part of the whole shop',
        p: 'Spools are one part of Khayt, a free app that runs a 3D print shop: quotes, jobs, invoices and payments, on your own Mac and iPhone, or Windows and Linux. Your shop is kept in a file on your computer, and Khayt needs no account.',
        links: [{ text: 'Everything Khayt does for a print shop', href: '3d-print-shop-software/' }] },
    ],
    end: { h2: 'Put your spools in Khayt', p: 'Free to download for Mac, Windows and Linux. The iPhone app is in beta on TestFlight.' },
  },
  ar: {
    title: 'تتبّع مخزون خيط الطباعة لورش الطباعة ثلاثية الأبعاد — خيط',
    desc: 'تتبّع كل بكرة خيط بوزنها. يخصم خيط الغرامات حين تكتمل الطلبات، ويجمع البكرات التي توشك على النفاد، ويستورد من Spoolman أو CSV. مجاناً.',
    eyebrow: 'مخزون خيط الطباعة',
    h1: 'مخزون خيط يواكب طابعاتك',
    lede: 'يتتبّع خيط وزن كل بكرة ويخصم الخيط حين يكتمل الطلب، فتعرف ما لديك قبل أن تَعِد عميلاً بلون.',
    cta1: 'نزّل خيط مجاناً', cta2: { text: 'كيف يعمل تتبّع البكرات', href: 'help/spools/' },
    shotAlt: 'مخزون خيط على ماك: ما يلزم طلبه، والمواد الاستهلاكية الأخرى، وسعر كل خامة',
    sections: [
      { h2: 'يُخصم الخيط حين تكتمل الطلبات',
        p: 'حين يكتمل الطلب، يخصم خيط غرامات كل جزء، شاملةً الدعامات، من البكرة المختارة لذلك الجزء. وإن أدخلت الخيط المستخدم فعلاً خصمه بدلاً من ذلك. والطابعات التي تعمل بـ Moonraker أو Duet تُبلغ عن الغرامات التي استخدمتها، فيملؤها خيط.',
        list: ['إن نفدت البكرة، يُخصم الباقي من بكرات أخرى من المادة نفسها.', 'إرجاع طلب مكتمل إلى مرحلة سابقة يمكن أن يُرجع الغرامات.', 'الطباعة الفاشلة المسجّلة هدراً يمكن أن تخصم غراماتها من البكرة.'] },
      { h2: 'اعرف ما يوشك على النفاد',
        p: 'حدّد للبكرة حدّاً لإعادة الطلب، أو اعتمد حدّ المخزون المنخفض للورشة، وهو 200 غ ما لم تغيّره. وتُعرض البكرات التي تحت حدّها معاً.',
        shot: { file: 'screenshots/help/spools-low-stock-ar', w: 1440, h: 940, alt: 'المخزون مع تنبيه المخزون المنخفض' } },
      { h2: 'أحضِر رفّك كما هو',
        list: ['من Spoolman: ينسخ خيط بكراتك دفعة واحدة، ويُقرأ Spoolman فقط ولا يُغيَّر أبداً.', 'من جدول بيانات: احفظه ملفَّ CSV واستورد بكراتك. عمود المادة وحده مطلوب.', 'يدوياً، على ماك أو ويندوز أو لينكس أو الآيفون. وعلى الآيفون تستطيع أيضاً مسح باركود أو ملصق.'],
        links: [{ text: 'الاستيراد من Spoolman', href: 'help/spoolman/' }, { text: 'الاستيراد من ملف CSV', href: 'help/csv/' }] },
      { h2: 'الملصقات وبطاقات NFC ورؤوس الطابعة',
        list: ['اطبع ملصق QR للبكرة، ويمسحه الآيفون ليفتح البكرة.', 'يستطيع الآيفون كتابة البكرة على بطاقة NFC.', 'اربط البكرة برأس في الآلة، والبكرة في رأس واحد فقط في الوقت نفسه. وفي Snapmaker U1 يقرأ خيط بطاقة RFID في البكرة.'] },
      { h2: 'جزء من الورشة كلها',
        p: 'البكرات جزء من خيط، تطبيق مجاني يدير ورشة الطباعة ثلاثية الأبعاد: عروض الأسعار، والطلبات، والفواتير والمدفوعات، على ماك وآيفون، أو ويندوز ولينكس. تُحفظ ورشتك في ملف على جهازك، ولا يحتاج خيط إلى حساب.',
        links: [{ text: 'كل ما يفعله خيط لورشة الطباعة', href: '3d-print-shop-software/' }] },
    ],
    end: { h2: 'ضع بكراتك في خيط', p: 'تنزيل مجاني لماك وويندوز ولينكس. وتطبيق الآيفون تجريبي على TestFlight.' },
  },
};

PAGES['3d-print-shop-software'] = {
  shot: { file: 'screenshots/site/home-hero', w: 1280, h: 677 },
  en: {
    title: '3D Print Shop Software: Orders, Queue, Stock, Invoices — Khayt',
    desc: 'Run a 3D print shop in one free app: quotes, a production queue with live printers, filament stock, invoices and payments. Mac, Windows, Linux, iPhone.',
    eyebrow: '3D print shop software',
    h1: 'Run your 3D print shop from one desk',
    lede: 'Khayt is a free app for 3D print shops. It takes a job from the first quote to the money in the bank, on your own Mac and iPhone, or Windows and Linux, with no account and your data on your computer.',
    cta1: 'Download Khayt, free', cta2: { text: 'Try the sample shop', href: 'help/sample/' },
    shotAlt: 'Khayt on Mac: Today, in the sample shop',
    sections: [
      { h2: 'Quotes that turn into jobs',
        p: 'Create a job or a quote with its parts and its price. Send the quote to your customer as a PDF or a link, and turn it into a job when they approve it. Printers running Moonraker or Duet report the grams they used, and Khayt fills them in.',
        links: [{ text: 'Send a quote and get it approved', href: 'help/quote/' }] },
      { h2: 'A production queue that knows your printers',
        p: 'Jobs move through stages from quote to handed over. Khayt talks to OctoPrint, Klipper (through Moonraker), Bambu Lab, PrusaLink, Duet, Repetier and Elegoo, and their progress shows in the queue.',
        shot: { file: 'screenshots/help/order-flow-production-board', w: 1440, h: 940, alt: 'The production board, with jobs in their stages' },
        links: [{ text: 'From order to queue to delivery', href: 'help/order-flow/' }, { text: 'Connect a 3D printer', href: 'help/printer/' }] },
      { h2: 'Filament stock that keeps count',
        p: 'Every spool keeps a weight, and the filament comes off as jobs complete. Spools that are running low are listed together, before you promise a colour.',
        links: [{ text: 'Filament inventory', href: 'filament-inventory/' }] },
      { h2: 'Invoices and payments',
        p: 'Number a job’s invoice, then print it, save it or send it. Record what the customer has paid, deposits included. Invoices and expenses export as CSV for your accountant.',
        links: [{ text: 'The invoice', href: 'help/invoice/' }, { text: 'Record a payment or a deposit', href: 'help/payment/' }] },
      { h2: 'The shop on your iPhone',
        p: 'The iPhone app is in beta on TestFlight. It shows your queue and your printers, and it can pause, resume or stop a print. On the iPhone you can also record a payment and, at the shop, handle purchase orders and send a file to a printer.',
        links: [{ text: 'Pair your iPhone with your computer', href: 'help/iphone/' }] },
      { h2: 'Yours, offline and free',
        p: 'Your shop is kept in a file on your own computer. Khayt works offline and needs no account. Khayt Cloud is optional, for sync between devices, team members and customer pages.',
        links: [{ text: 'Khayt Cloud', href: 'cloud/' }] },
    ],
    end: { h2: 'Set up shop in two minutes', p: 'Download Khayt for Mac, Windows or Linux, or look around the sample shop first.' },
  },
  ar: {
    title: 'برنامج ورش الطباعة ثلاثية الأبعاد: طلبات ومخزون وفواتير — خيط',
    desc: 'أدِر ورشة الطباعة ثلاثية الأبعاد في تطبيق مجاني واحد: عروض أسعار، وقائمة إنتاج بطابعات مباشرة، ومخزون خيط الطباعة، وفواتير ومدفوعات. ماك وويندوز ولينكس وآيفون.',
    eyebrow: 'برنامج لورش الطباعة ثلاثية الأبعاد',
    h1: 'أدِر ورشة الطباعة من مكتب واحد',
    lede: 'خيط تطبيق مجاني لورش الطباعة ثلاثية الأبعاد. يأخذ الطلب من أول عرض سعر إلى المال في البنك، على ماك وآيفون، أو ويندوز ولينكس، دون حساب وبياناتك على جهازك.',
    cta1: 'نزّل خيط مجاناً', cta2: { text: 'جرّب الورشة التجريبية', href: 'help/sample/' },
    shotAlt: 'خيط على ماك: اليوم، في الورشة التجريبية',
    sections: [
      { h2: 'عروض أسعار تصير طلبات',
        p: 'أنشئ طلباً أو عرض سعر بأجزائه وسعره. أرسل العرض إلى عميلك ملفَّ PDF أو رابطاً، وحوّله إلى طلب حين يعتمده. والطابعات التي تعمل بـ Moonraker أو Duet تُبلغ بالغرامات التي استهلكتها، ويملؤها خيط.',
        links: [{ text: 'إرسال عرض سعر واعتماده', href: 'help/quote/' }] },
      { h2: 'قائمة إنتاج تعرف طابعاتك',
        p: 'يمر الطلب بمراحل من عرض السعر إلى التسليم. ويتواصل خيط مع OctoPrint وKlipper (عبر Moonraker) وBambu Lab وPrusaLink وDuet وRepetier وElegoo، ويظهر تقدّمها في «الطلبات».',
        shot: { file: 'screenshots/help/order-flow-production-board-ar', w: 1440, h: 940, alt: 'لوحة الإنتاج، والطلبات في مراحلها' },
        links: [{ text: 'من الطلب إلى قائمة الإنتاج إلى التسليم', href: 'help/order-flow/' }, { text: 'ربط طابعة ثلاثية الأبعاد', href: 'help/printer/' }] },
      { h2: 'مخزون لخيوط الطباعة يحسب بنفسه',
        p: 'تحفظ كل بكرة وزنها، ويُخصم خيط الطباعة حين تكتمل الطلبات. وتُعرض البكرات التي توشك على النفاد معاً، قبل أن تَعِد عميلاً بلون.',
        links: [{ text: 'مخزون خيط الطباعة', href: 'filament-inventory/' }] },
      { h2: 'الفواتير والمدفوعات',
        p: 'رقّم فاتورة الطلب، ثم اطبعها أو احفظها أو أرسلها. وسجّل ما دفعه العميل، والعربون معه. وتُصدَّر الفواتير والمصروفات بصيغة CSV لمحاسبك.',
        links: [{ text: 'الفاتورة', href: 'help/invoice/' }, { text: 'تسجيل دفعة أو عربون', href: 'help/payment/' }] },
      { h2: 'الورشة على آيفونك',
        p: 'تطبيق الآيفون تجريبي على TestFlight. يعرض قائمة الإنتاج وطابعاتك، ويستطيع إيقاف الطباعة مؤقتاً أو استئنافها أو إيقافها. وعلى الآيفون يمكنك أيضاً تسجيل دفعة، كما يمكنك وأنت في الورشة إدارة أوامر الشراء وإرسال ملف إلى طابعة.',
        links: [{ text: 'اقتران الآيفون بحاسوبك', href: 'help/iphone/' }] },
      { h2: 'لك، ودون اتصال، ومجاناً',
        p: 'تُحفظ ورشتك في ملف على جهازك أنت. يعمل خيط دون اتصال ولا يحتاج إلى حساب. وسحابة خيط اختيارية، للمزامنة بين الأجهزة وأعضاء الفريق وصفحات العملاء.',
        links: [{ text: 'سحابة خيط', href: 'cloud/' }] },
    ],
    end: { h2: 'جهّز ورشتك في دقيقتين', p: 'نزّل خيط لماك أو ويندوز أو لينكس، أو تجوّل في الورشة التجريبية أولاً.' },
  },
};

// B and C (approved by Turki, Dec 11, to #223's outlines). Every money and tax
// sentence restates help/cost, help/quote, help/vat, help/invoice,
// help/credit-note or help/vat-return. No figures but the 120 = 100 + 20
// example help/vat gives; no margin advice; nothing about e-invoicing Phase 2
// but help/vat's own statement that Khayt does not do it. ZATCA is named in
// the Arabic only (Turki, 12 Dec 2026).
PAGES['3d-print-pricing'] = {
  shot: { file: 'screenshots/mac/calculator', w: 2160, h: 1319 },
  en: {
    title: 'How to price 3D prints: cost calculator and quotes — Khayt',
    desc: 'Price a 3D print from its filament, printer wear, electricity, labour and failures, then send a quote the customer can approve. Free for print shops.',
    eyebrow: 'Pricing and quotes',
    h1: 'Price every 3D print from what it costs you',
    lede: 'A part’s cost is more than its filament. Khayt adds the printer’s wear, its electricity and your time, then allows for failed prints, and the price goes out as a quote your customer can approve.',
    cta1: 'Download Khayt, free', cta2: { text: 'How printer usage becomes your cost', href: 'help/cost/' },
    shotAlt: 'Khayt’s calculator on the Mac: a part’s weight and print time, and what to charge',
    sections: [
      { h2: 'What goes into a print’s cost',
        p: 'On Windows and Linux, drop in an STL, 3MF or g-code: Khayt estimates it, or slices it with your own slicer, such as OrcaSlicer, Snapmaker Orca or PrusaSlicer, for an exact quote. On the Mac, pick a model from your library: Khayt uses its sliced figures, or estimates from its shape.',
        list: ['Filament: the grams the part uses, at the spool’s price.', 'Wear: print hours × the printer’s wear rate per hour.', 'Electricity: print hours × the printer’s power × your price per kWh.', 'Labour: preparation once per line, plus finishing per piece, × your labour rate.', 'Extras: other materials, packaging and consumables.', 'Failures: the total is raised by your failure allowance.'],
        shot: { file: 'screenshots/help/mac-cost-where', w: 1024, h: 674, alt: 'The calculator’s Cost rates, with a printer preset' } },
      { h2: 'Your own rates',
        p: 'Your electricity price is set in Settings ▸ Pricing & Tax. A printer’s power and wear come from its machine sheet, and labour, preparation, finishing and failures from the calculator; save them as a printer preset to reuse them. A value typed on a part wins over the machine, which wins over a preset, which wins over the defaults.',
        list: ['Until you set your own, the defaults are plain numbers in your shop’s currency, not converted, so set your own.', 'To spread rent and other monthly costs over your prints, turn on Add my fixed costs to quotes, per print hour. It is off unless you turn it on, and adds a line to the quote rather than to the part’s cost.'],
        links: [{ text: 'How printer usage becomes your cost', href: 'help/cost/' }] },
      { h2: 'After the print',
        p: 'Printers running Moonraker or Duet report the grams they used, and Khayt fills them in. The actual time and grams change how much filament comes off the spools and the machine’s hours, and so the wear rate on later quotes. The job’s own cost stays as it was estimated.' },
      { h2: 'Send the quote and get it approved',
        p: 'Send the customer your price as a PDF or a link. When they approve, the quote becomes a job, with an invoice number, in the queue.',
        list: ['As a PDF, sent however you like.', 'As a link on your Wi-Fi, with no Khayt Cloud.', 'As a link that works anywhere, with Khayt Cloud. You can ask for a deposit and add a payment link. The customer can also ask for a change.', 'A quote is valid for 7 days unless you set another validity in Settings.', 'A quote form for your own website prices a customer’s file and sends you the request, which Khayt can turn into a quote automatically, if you switch that on.'],
        shot: { file: 'screenshots/help/mac-quote-ways', w: 1024, h: 674, alt: 'A quote’s page, with Quotation and Copy quote link under Money' },
        links: [{ text: 'Send a quote and get it approved', href: 'help/quote/' }] },
      { h2: 'One part of the whole shop',
        p: 'Pricing is one part of Khayt, a free app that runs a 3D print shop: quotes, jobs, invoices and payments, on your own Mac and iPhone, or Windows and Linux.',
        links: [{ text: 'Everything Khayt does for a print shop', href: '3d-print-shop-software/' }] },
    ],
    end: { h2: 'Price your next print in Khayt', p: 'Free to download for Mac, Windows and Linux. The iPhone app is in beta on TestFlight.' },
  },
  ar: {
    title: 'تسعير الطباعة ثلاثية الأبعاد: حاسبة التكلفة وعروض الأسعار — خيط',
    desc: 'سعّر القطعة المطبوعة من خيط الطباعة واهتلاك الطابعة والكهرباء والعمل والطباعات الفاشلة، ثم أرسل عرض سعر يعتمده العميل. مجاني لورش الطباعة.',
    eyebrow: 'التسعير وعروض الأسعار',
    h1: 'سعّر كل قطعة مطبوعة بما تكلّفك فعلاً',
    lede: 'تكلفة القطعة أكثر من ثمن خيط الطباعة. يضيف خيط اهتلاك الطابعة وكهرباءها ووقتك، ثم يحتسب الطباعات الفاشلة، ويخرج السعر عرضَ سعر يستطيع عميلك اعتماده.',
    cta1: 'نزّل خيط مجاناً', cta2: { text: 'كيف يصبح استخدام الطابعة تكلفتك', href: 'help/cost/' },
    shotAlt: 'حاسبة خيط على ماك: وزن القطعة ووقت طباعتها وما تتقاضاه',
    sections: [
      { h2: 'ما يدخل في تكلفة القطعة',
        p: 'على ويندوز ولينكس، أفلِت ملف STL أو 3MF أو g-code فيقدّر خيط تكلفته، أو يقطّعه ببرنامج التقطيع لديك، مثل OrcaSlicer أو Snapmaker Orca أو PrusaSlicer، لعرض سعر دقيق. وعلى الماك، اختر نموذجاً من مكتبتك فيستخدم خيط أرقام تقطيعه، أو يقدّرها من شكله.',
        list: ['الخيط: الغرامات التي تستهلكها القطعة، بسعر البكرة.', 'الاهتلاك: ساعات الطباعة × معدل اهتلاك الطابعة في الساعة.', 'الكهرباء: ساعات الطباعة × قدرة الطابعة × سعرك لكل كيلوواط ساعة.', 'العمل: التجهيز مرة لكل بند، والتشطيب لكل قطعة، × سعر ساعة عملك.', 'الإضافات: المواد الأخرى والتغليف والمستهلكات.', 'الفشل: يُرفع الإجمالي بنسبة الفشل التي تحددها.'],
        shot: { alt: 'معدلات التكلفة في الحاسبة، مع إعداد مسبق للطابعة' } },
      { h2: 'معدلاتك أنت',
        p: 'يُضبط سعر الكهرباء في الإعدادات ← «الأسعار والضريبة». وتأتي قدرة الطابعة واهتلاكها من صفحة الآلة، والعمل والتجهيز والتشطيب والفشل من الحاسبة؛ احفظها إعداداً مسبقاً للطابعة لتعيد استخدامها. والقيمة المكتوبة على القطعة تتقدّم على الآلة، والآلة على الإعداد المسبق، والإعداد المسبق على القيم الافتراضية.',
        list: ['إلى أن تضبط قيمك، تبقى القيم الافتراضية أرقاماً مجرّدة بعملة ورشتك دون تحويل، فاضبط قيمك.', 'لتوزيع الإيجار والتكاليف الشهرية الأخرى على طباعاتك، شغّل «أضف تكاليفي الثابتة إلى عروض الأسعار لكل ساعة طباعة». وهو متوقف ما لم تشغّله، ويضيف بنداً إلى عرض السعر لا إلى تكلفة القطعة.'],
        links: [{ text: 'كيف يصبح استخدام الطابعة تكلفتك' }] },
      { h2: 'بعد الطباعة',
        p: 'الطابعات التي تعمل بـ Moonraker أو Duet تُبلغ بالغرامات التي استهلكتها، ويملؤها خيط. والوقت والغرامات الفعلية تغيّر مقدار الخيط المخصوم من البكرات وساعات الآلة، ومن ثَمّ معدل الاهتلاك في عروض الأسعار اللاحقة. أمّا تكلفة الطلب نفسه فتبقى كما قُدّرت.' },
      { h2: 'أرسل عرض السعر واحصل على اعتماده',
        p: 'أرسل سعرك إلى العميل ملفَّ PDF أو رابطاً. وحين يعتمده، يصبح عرض السعر طلباً برقم فاتورة في «الطلبات».',
        list: ['ملفَّ PDF، ترسله كما تشاء.', 'رابطاً على شبكة Wi-Fi لديك، دون سحابة خيط.', 'رابطاً يعمل من أي مكان، بسحابة خيط. ويمكنك طلب عربون وإضافة رابط دفع. ويستطيع العميل أيضاً طلب تعديل.', 'عرض السعر صالح لمدة 7 أيام ما لم تضبط مدة أخرى في الإعدادات.', 'نموذج لطلب عروض الأسعار على موقعك يسعّر ملف العميل ويرسل إليك الطلب، ويستطيع خيط تحويله إلى عرض سعر تلقائياً إذا فعّلت ذلك.'],
        shot: { alt: 'صفحة عرض سعر، وفيها «عرض سعر» و«نسخ رابط عرض السعر» تحت المال' },
        links: [{ text: 'إرسال عرض سعر واعتماده' }] },
      { h2: 'جزء من الورشة كلها',
        p: 'التسعير جزء من خيط، تطبيق مجاني يدير ورشة طباعة ثلاثية الأبعاد: عروض الأسعار، والطلبات، والفواتير والمدفوعات، على ماك وآيفون، أو ويندوز ولينكس.',
        links: [{ text: 'كل ما يفعله خيط لورشة الطباعة' }] },
    ],
    end: { h2: 'سعّر طباعتك القادمة في خيط', p: 'تنزيل مجاني لماك وويندوز ولينكس. وتطبيق الآيفون تجريبي على TestFlight.' },
  },
};

PAGES['3d-print-vat-invoices'] = {
  // The hero is a help screenshot: one size, no srcset.
  shot: { file: 'screenshots/help/invoice-tax-qr', w: 1440, h: 668, hAr: 831, single: true },
  en: {
    title: 'VAT invoices for a 3D print shop — Khayt',
    desc: 'Set your VAT once and every quote and invoice carries it. Credit notes, and the figures for your VAT return. Free for Mac, Windows and Linux.',
    eyebrow: 'VAT invoices',
    h1: 'VAT on every quote and invoice your shop sends',
    lede: 'Set your VAT once and every quote and invoice carries it. There is no separate step to make an invoice: every job has one.',
    cta1: 'Download Khayt, free', cta2: { text: 'Turn on VAT', href: 'help/vat/' },
    shotAlt: 'A tax invoice with its QR code',
    sections: [
      { h2: 'Turn VAT on once',
        p: 'In Tax rules for, pick your country: it sets the tax’s name, rate and whether prices include it. Turn on Enable VAT on invoices, and add your VAT number.',
        list: ['Include tax: the VAT is taken out of the price, so 120 is invoiced as 100 plus 20 tax.', 'Exclude tax: the VAT is added on top, so 100 is invoiced as 120.', 'The figures always add up exactly.'],
        links: [{ text: 'Turn on VAT', href: 'help/vat/' }] },
      { h2: 'Every job has its invoice',
        p: 'A job gets its invoice number when it is created. A quote gets one when it is approved. Payment has nothing to do with it. Numbers look like INV-2026-0001 and start again at 1 each January.',
        list: ['Print it, save it as a PDF, or send it by email or WhatsApp.', 'Document language: Automatic, My language only, or Bilingual.'] },
      { h2: 'In Saudi Arabia: the simplified tax invoice and its QR code',
        p: 'Turn on the invoice setting for Saudi Arabia. The invoice is then titled Simplified tax invoice, in Arabic and English, and prints a QR code beside the totals. It holds five things: the seller’s name, the VAT number, the date and time, the total with VAT, and the VAT.',
        list: ['If your business name or VAT number is missing, Khayt prints a red box saying the invoice has no QR code, with what to fill in.', 'Khayt prints the QR code. It doesn’t meet the tax authority’s Phase 2 rules, so don’t rely on it to report your invoices to them.'],
        links: [{ text: 'The tax invoice and its QR code', href: 'help/invoice/' }] },
      { h2: 'Credit notes',
        p: 'A credit note takes money off an invoiced job, in full or in part, and prints the document for the customer. It refers to the original invoice and shows the VAT it reverses.',
        list: ['It lowers what the customer owes on the job. What they have paid stays as it was.', 'For VAT, the credit falls in the original invoice’s period. If you have already marked that period filed, it appears in the next open period.'],
        shot: { file: 'screenshots/help/credit-note', w: 1440, h: 614, hAr: 718, alt: 'A credit note, showing the invoice it reverses' },
        links: [{ text: 'Issue a credit note', href: 'help/credit-note/' }] },
      { h2: 'Figures for your VAT return',
        p: 'Khayt adds up the VAT on your sales and your expenses for each period, ready to copy into your return: output VAT on sales, input VAT on expenses and the net VAT payable.',
        list: ['Monthly or quarterly, as you file.', 'Export the return as a PDF, and mark a period filed to keep it as you filed it.', 'On Windows and Linux, Monthly Tax Summary exports a CSV over any period.', 'Input VAT counts only the VAT you recorded on your expenses, so record it there.'],
        shot: { file: 'screenshots/help/vat-return-figures', w: 900, h: 530, alt: 'The VAT return figures for a period' },
        links: [{ text: 'Figures for your VAT return', href: 'help/vat-return/' }] },
      { h2: 'One part of the whole shop',
        p: 'Invoices are one part of Khayt, a free app that runs a 3D print shop: quotes, jobs, invoices and payments, on your own Mac and iPhone, or Windows and Linux.',
        links: [{ text: 'Everything Khayt does for a print shop', href: '3d-print-shop-software/' }] },
    ],
    end: { h2: 'Send your next invoice from Khayt', p: 'Free to download for Mac, Windows and Linux. The iPhone app is in beta on TestFlight.' },
  },
  ar: {
    title: 'فواتير ضريبة القيمة المضافة لورشة الطباعة — خيط',
    desc: 'اضبط ضريبتك مرة واحدة فتحملها كل عروض أسعارك وفواتيرك. إشعارات دائنة، وأرقام إقرارك الضريبي، ورمز QR في السعودية. مجاني.',
    eyebrow: 'الفواتير الضريبية',
    h1: 'الضريبة على كل عرض سعر وفاتورة ترسلها ورشتك',
    lede: 'اضبط ضريبتك مرة واحدة فتحملها كل عروض أسعارك وفواتيرك. ولا خطوة منفصلة لإنشاء فاتورة: لكل طلب فاتورته.',
    cta1: 'نزّل خيط مجاناً', cta2: { text: 'تفعيل ضريبة القيمة المضافة', href: 'help/vat/' },
    shotAlt: 'فاتورة ضريبية برمز QR',
    sections: [
      { h2: 'فعّل الضريبة مرة واحدة',
        p: 'في «قواعد الضريبة لـ»، اختر بلدك: فيضبط اسم الضريبة ونسبتها وهل الأسعار شاملة لها. فعّل «تفعيل ضريبة القيمة المضافة في الفواتير»، وأضف رقمك الضريبي.',
        list: ['«شاملة الضريبة»: تُستخرج الضريبة من السعر، فيُفوتر 120 على أنه 100 وضريبة 20.', '«غير شاملة»: تُضاف الضريبة فوق السعر، فيُفوتر 100 على أنه 120.', 'وتتطابق الأرقام دائماً.'],
        links: [{ text: 'تفعيل ضريبة القيمة المضافة' }] },
      { h2: 'لكل طلب فاتورته',
        p: 'يحصل الطلب على رقم فاتورته حين يُنشأ. ويحصل عرض السعر على رقمه حين يُعتمد. ولا علاقة للدفع بذلك. وتبدو الأرقام مثل INV-2026-0001، وتبدأ من 1 من جديد كل يناير.',
        list: ['اطبعها، أو احفظها ملفَّ PDF، أو أرسلها بالبريد أو عبر واتساب.', '«لغة المستند»: تلقائي، أو لغتي فقط، أو ثنائي اللغة.'] },
      { h2: 'في السعودية: الفاتورة الضريبية المبسطة ورمز QR',
        p: 'فعّل «فواتير متوافقة مع هيئة الزكاة والضريبة (السعودية)». فيكون عنوان الفاتورة «فاتورة ضريبية مبسطة»، بالعربية والإنجليزية، ويُطبع رمز QR بجانب الإجماليات. ويحمل الأشياء الخمسة التي تطلبها الهيئة في المرحلة الأولى: اسم البائع، والرقم الضريبي، والتاريخ والوقت، والإجمالي مع الضريبة، والضريبة.',
        list: ['إن غاب اسم نشاطك أو رقمك الضريبي، طبع خيط مربعاً أحمر يقول إن الفاتورة بلا رمز QR الخاص بهيئة الزكاة، مع ما يلزم تعبئته.', 'يطبع خيط فواتير المرحلة الأولى. ولا يستوفي خيط متطلبات المرحلة الثانية لدى هيئة الزكاة، فلا تعتمد عليه في إبلاغها بفواتيرك.'],
        links: [{ text: 'الفاتورة الضريبية ورمز QR' }] },
      { h2: 'الإشعارات الدائنة',
        p: 'يخصم الإشعار الدائن مبلغاً من طلب مفوتر، كله أو بعضه، ويطبع المستند للعميل. ويشير إلى الفاتورة الأصلية ويبيّن الضريبة التي يعكسها.',
        list: ['يخفّض ما على العميل للطلب. ويبقى ما دفعه كما هو.', 'للضريبة، يقع الإشعار في فترة الفاتورة الأصلية. وإن كنت قد علّمت تلك الفترة مُقدَّمة، ظهر في الفترة المفتوحة التالية.'],
        shot: { alt: 'إشعار دائن يبيّن الفاتورة التي يعكسها' },
        links: [{ text: 'إصدار إشعار دائن' }] },
      { h2: 'أرقام إقرارك الضريبي',
        p: 'يجمع خيط الضريبة على مبيعاتك ومصروفاتك لكل فترة، جاهزة لنسخها في إقرارك: ضريبة المخرجات على المبيعات، وضريبة المدخلات على المصروفات، وصافي الضريبة المستحقة.',
        list: ['شهرياً أو ربع سنوي، كما تقدّم إقرارك.', 'صدّر الإقرار ملفَّ PDF، وعلّم الفترة مُقدَّمة لتبقى كما قدّمتها.', 'على ويندوز ولينكس، يصدّر «ملخص الضريبة الشهري» ملفَّ CSV لأي فترة.', 'لا تحتسب ضريبة المدخلات إلا الضريبة التي سجّلتها على مصروفاتك، فسجّلها هناك.'],
        shot: { alt: 'أرقام الإقرار الضريبي لفترة' },
        links: [{ text: 'أرقام إقرارك الضريبي' }] },
      { h2: 'جزء من الورشة كلها',
        p: 'الفواتير جزء من خيط، تطبيق مجاني يدير ورشة طباعة ثلاثية الأبعاد: عروض الأسعار، والطلبات، والفواتير والمدفوعات، على ماك وآيفون، أو ويندوز ولينكس.',
        links: [{ text: 'كل ما يفعله خيط لورشة الطباعة' }] },
    ],
    end: { h2: 'أرسل فاتورتك القادمة من خيط', p: 'تنزيل مجاني لماك وويندوز ولينكس. وتطبيق الآيفون تجريبي على TestFlight.' },
  },
};

// Each page's key in the footer's dictionaries (site.js, app.js).
PAGES['filament-inventory'].foot = 'inv';
PAGES['3d-print-shop-software'].foot = 'soft';
PAGES['3d-print-pricing'].foot = 'price';
PAGES['3d-print-vat-invoices'].foot = 'vat';
// The footer's label is wider than the page's own topic: not every country has VAT.
PAGES['3d-print-vat-invoices'].footLabel = {
  en: 'Invoices and tax', ar: 'الفواتير والضريبة', de: 'Rechnungen und Steuern', es: 'Facturas e impuestos', fr: 'Factures et taxes',
  ja: '請求書と税', 'pt-br': 'Faturas e impostos', tr: 'Faturalar ve vergi', zh: '发票与税',
};
// help/cost, help/quote and the Invoices and VAT articles apply to the Mac,
// Windows and Linux: no iPhone chip on these two.
PAGES['3d-print-pricing'].noIphone = true;
PAGES['3d-print-vat-invoices'].noIphone = true;

// Everything Khayt does: /features/. Its words are features-text/<code>.json
// and its page make-features.js's; here are the title and description only.
PAGES.features = {};
for (const l of LOCALES) {
  const T = require('./features-text/' + l.code + '.json');
  PAGES.features[l.code] = { title: T.title, desc: T.desc };
}

module.exports = { LOCALES, CHROME, PAGES };
