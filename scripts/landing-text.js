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
    brand: 'Khayt', modes: 'Modes', languages: 'Languages', screens: 'Screens', features: 'Features', pricing: 'Pricing', blog: 'Blog', download: 'Download',
    help: 'Help centre', cloud: 'Cloud', orca: 'OrcaSlicer plugin', menu: 'Menu', language: 'Language',
    product: 'Product', project: 'Project', releases: 'Releases', community: 'Community', sponsor: 'Sponsor',
    license: 'License', privacy: 'Privacy', terms: 'Terms', referral: '(referral link)', snowpod: 'real metal 3D printing',
    footDesc: 'The all-in-one production desk for 3D print shops — quoting, queue, invoicing and inventory, entirely offline.',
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
    shotAlt: 'Khayt’s inventory on the Mac: spools with their material, colour and weight left',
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
        p: 'Spools are one part of Khayt, a free app that runs a 3D print shop: quotes, the production queue, invoices and payments, on your own Mac and iPhone, or Windows and Linux. Your shop is kept in a file on your computer, and Khayt needs no account.',
        links: [{ text: 'Everything Khayt does for a print shop', href: '3d-print-shop-software/' }] },
    ],
    end: { h2: 'Put your spools in Khayt', p: 'Free to download for Mac, Windows and Linux. The iPhone app is in beta on TestFlight.' },
  },
  ar: {
    title: 'تتبّع مخزون الخيط لورش الطباعة ثلاثية الأبعاد — خيط',
    desc: 'تتبّع كل بكرة خيط بوزنها. يخصم خيط الغرامات حين تكتمل الطلبات، ويجمع البكرات التي توشك على النفاد، ويستورد من Spoolman أو CSV. مجاناً.',
    eyebrow: 'مخزون الخيط',
    h1: 'مخزون خيط يواكب طابعاتك',
    lede: 'يحفظ خيط وزناً لكل بكرة ويخصم الخيط حين يكتمل الطلب، فتعرف ما لديك قبل أن تَعِد بلون.',
    cta1: 'نزّل خيط مجاناً', cta2: { text: 'كيف يعمل تتبّع البكرات', href: 'help/spools/' },
    shotAlt: 'مخزون خيط على ماك: البكرات بمادتها ولونها والوزن المتبقي',
    sections: [
      { h2: 'يُخصم الخيط حين تكتمل الطلبات',
        p: 'حين يكتمل الطلب، يخصم خيط غرامات كل جزء، والدعامات معها، من البكرة المختارة لذلك الجزء. وإن أدخلت الخيط المستخدم فعلاً خصمه بدلاً منها. والطابعات التي تعمل بـ Moonraker أو Duet تُبلغ عن الغرامات التي استخدمتها، فيملؤها خيط.',
        list: ['إن نفدت البكرة، يُخصم الباقي من بكرات أخرى من المادة نفسها.', 'إعادة طلب مكتمل إلى الخلف يمكن أن تُرجع الغرامات.', 'الطباعة الفاشلة المسجّلة هدراً يمكن أن تخصم غراماتها من البكرة.'] },
      { h2: 'اعرف ما يوشك على النفاد',
        p: 'حدّد للبكرة حدّاً لإعادة الطلب، أو اعتمد حدّ المخزون المنخفض للورشة، وهو 200 غ ما لم تغيّره. وتُعرض البكرات التي تحت حدّها معاً.',
        shot: { file: 'screenshots/help/spools-low-stock-ar', w: 1440, h: 940, alt: 'المخزون مع تنبيه المخزون المنخفض' } },
      { h2: 'أحضِر رفّك كما هو',
        list: ['من Spoolman: ينسخ خيط بكراتك دفعة واحدة، ويُقرأ Spoolman فقط ولا يُغيَّر أبداً.', 'من جدول بيانات: احفظه ملفَّ CSV واستورد بكراتك. عمود المادة وحده مطلوب.', 'يدوياً، على ماك أو ويندوز أو لينكس أو الآيفون. وعلى الآيفون تستطيع أيضاً مسح باركود أو ملصق.'],
        links: [{ text: 'الاستيراد من Spoolman', href: 'help/spoolman/' }, { text: 'الاستيراد من ملف CSV', href: 'help/csv/' }] },
      { h2: 'الملصقات وبطاقات NFC ورؤوس الطابعة',
        list: ['اطبع ملصق QR للبكرة، ويمسحه الآيفون ليفتح البكرة.', 'يستطيع الآيفون كتابة البكرة على بطاقة NFC.', 'اربط البكرة برأس في الآلة، والبكرة في رأس واحد في كل مرة. وفي Snapmaker U1 يقرأ خيط بطاقة RFID في البكرة.'] },
      { h2: 'جزء من الورشة كلها',
        p: 'البكرات جزء من خيط، تطبيق مجاني يدير ورشة الطباعة ثلاثية الأبعاد: عروض الأسعار، وقائمة الإنتاج، والفواتير والمدفوعات، على ماك وآيفون، أو ويندوز ولينكس. تُحفظ ورشتك في ملف على جهازك، ولا يحتاج خيط إلى حساب.',
        links: [{ text: 'كل ما يفعله خيط لورشة الطباعة', href: '3d-print-shop-software/' }] },
    ],
    end: { h2: 'ضع بكراتك في خيط', p: 'تنزيل مجاني لماك وويندوز ولينكس. وتطبيق الآيفون تجريبي على TestFlight.' },
  },
};

PAGES['3d-print-shop-software'] = {
  shot: { file: 'screenshots/mac/demo', w: 1920, h: 1172 },
  en: {
    title: '3D Print Shop Software: Orders, Queue, Stock, Invoices — Khayt',
    desc: 'Run a 3D print shop in one free app: quotes, a production queue with live printers, filament stock, invoices and payments. Mac, Windows, Linux, iPhone.',
    eyebrow: '3D print shop software',
    h1: 'Run your 3D print shop from one desk',
    lede: 'Khayt is a free app for 3D print shops. It takes a job from the first quote to the money in the bank, on your own Mac and iPhone, or Windows and Linux, with no account and your data on your computer.',
    cta1: 'Download Khayt, free', cta2: { text: 'Try the sample shop', href: 'help/sample/' },
    shotAlt: 'The Khayt Mac app’s sample shop: Today, the production board, a job, the model library and the reports',
    sections: [
      { h2: 'Quotes that turn into jobs',
        p: 'Create a job or a quote with its parts and its price. Send the quote to your customer as a PDF or a link, and turn it into a job when they approve it. When a print finishes, Khayt reads what the printer reported, so the next quote is costed from real use.',
        links: [{ text: 'Send a quote and get it approved', href: 'help/quote/' }] },
      { h2: 'A production queue that knows your printers',
        p: 'Jobs move through stages from quote to handed over. Khayt talks to OctoPrint, Klipper (through Moonraker), Bambu Lab, PrusaLink, Duet, Repetier and Elegoo, and their temperature and progress show in the queue.',
        shot: { file: 'screenshots/help/order-flow-production-board', w: 1440, h: 940, alt: 'The production board, with jobs in their stages' },
        links: [{ text: 'From order to queue to delivery', href: 'help/order-flow/' }, { text: 'Connect a 3D printer', href: 'help/printer/' }] },
      { h2: 'Filament stock that keeps count',
        p: 'Every spool keeps a weight, and the filament comes off as jobs complete. Spools that are running low are listed together, before you promise a colour.',
        links: [{ text: 'Filament inventory', href: 'filament-inventory/' }] },
      { h2: 'Invoices and payments',
        p: 'Number a job’s invoice, then print it, save it or send it. Record what the customer has paid, deposits included. Invoices and expenses export as CSV for your accountant.',
        links: [{ text: 'The invoice', href: 'help/invoice/' }, { text: 'Record a payment or a deposit', href: 'help/payment/' }] },
      { h2: 'The shop on your iPhone',
        p: 'The iPhone app is in beta on TestFlight. It shows your queue and your printers, and with the Mac app it can pause, resume or stop a print.',
        links: [{ text: 'Pair your iPhone with the Mac', href: 'help/iphone/' }] },
      { h2: 'Yours, offline and free',
        p: 'Your shop is kept in a file on your own computer. Khayt works offline and needs no account. Khayt Cloud is optional, for sync between devices, team members and customer pages.',
        links: [{ text: 'Online services', href: 'services.html' }] },
    ],
    end: { h2: 'Set up shop in two minutes', p: 'Download Khayt for Mac, Windows or Linux, or look around the sample shop first.' },
  },
  ar: {
    title: 'برنامج ورش الطباعة ثلاثية الأبعاد: طلبات ومخزون وفواتير — خيط',
    desc: 'أدِر ورشة الطباعة ثلاثية الأبعاد في تطبيق مجاني واحد: عروض أسعار، وقائمة إنتاج بطابعات مباشرة، ومخزون الخيط، وفواتير ومدفوعات. ماك وويندوز ولينكس وآيفون.',
    eyebrow: 'برنامج لورش الطباعة ثلاثية الأبعاد',
    h1: 'أدِر ورشة الطباعة من مكتب واحد',
    lede: 'خيط تطبيق مجاني لورش الطباعة ثلاثية الأبعاد. يأخذ الطلب من أول عرض سعر إلى المال في البنك، على ماك وآيفون، أو ويندوز ولينكس، دون حساب وبياناتك على جهازك.',
    cta1: 'نزّل خيط مجاناً', cta2: { text: 'جرّب الورشة التجريبية', href: 'help/sample/' },
    shotAlt: 'الورشة التجريبية في تطبيق خيط لماك: اليوم، ولوحة الإنتاج، وطلب، ومكتبة النماذج، والتقارير',
    sections: [
      { h2: 'عروض أسعار تصير طلبات',
        p: 'أنشئ طلباً أو عرض سعر بأجزائه وسعره. أرسل العرض إلى عميلك ملفَّ PDF أو رابطاً، وحوّله إلى طلب حين يعتمده. وحين تنتهي الطباعة يقرأ خيط ما أبلغت عنه الطابعة، فيُحسب عرض السعر التالي من الاستخدام الفعلي.',
        links: [{ text: 'إرسال عرض سعر واعتماده', href: 'help/quote/' }] },
      { h2: 'قائمة إنتاج تعرف طابعاتك',
        p: 'يمر الطلب بمراحل من عرض السعر إلى التسليم. ويتواصل خيط مع OctoPrint وKlipper (عبر Moonraker) وBambu Lab وPrusaLink وDuet وRepetier وElegoo، وتظهر حرارتها وتقدّمها في قائمة الإنتاج.',
        shot: { file: 'screenshots/help/order-flow-production-board-ar', w: 1440, h: 940, alt: 'لوحة الإنتاج، والطلبات في مراحلها' },
        links: [{ text: 'من الطلب إلى الطابور إلى التسليم', href: 'help/order-flow/' }, { text: 'ربط طابعة ثلاثية الأبعاد', href: 'help/printer/' }] },
      { h2: 'مخزون خيط يحسب بنفسه',
        p: 'تحفظ كل بكرة وزنها، ويُخصم الخيط حين تكتمل الطلبات. وتُعرض البكرات التي توشك على النفاد معاً، قبل أن تَعِد بلون.',
        links: [{ text: 'مخزون الخيط', href: 'filament-inventory/' }] },
      { h2: 'الفواتير والمدفوعات',
        p: 'رقّم فاتورة الطلب، ثم اطبعها أو احفظها أو أرسلها. وسجّل ما دفعه العميل، والعربون معه. وتُصدَّر الفواتير والمصروفات ملفات CSV لمحاسبك.',
        links: [{ text: 'الفاتورة', href: 'help/invoice/' }, { text: 'تسجيل دفعة أو عربون', href: 'help/payment/' }] },
      { h2: 'الورشة على آيفونك',
        p: 'تطبيق الآيفون تجريبي على TestFlight. يعرض قائمة الإنتاج وطابعاتك، ومع تطبيق الماك يستطيع إيقاف الطباعة مؤقتاً أو استئنافها أو إيقافها.',
        links: [{ text: 'اقتران الآيفون بالماك', href: 'help/iphone/' }] },
      { h2: 'لك، ودون اتصال، ومجاناً',
        p: 'تُحفظ ورشتك في ملف على جهازك أنت. يعمل خيط دون اتصال ولا يحتاج إلى حساب. وسحابة خيط اختيارية، للمزامنة بين الأجهزة وأعضاء الفريق وصفحات العملاء.',
        links: [{ text: 'الخدمات السحابية', href: 'services.html' }] },
    ],
    end: { h2: 'جهّز ورشتك في دقيقتين', p: 'نزّل خيط لماك أو ويندوز أو لينكس، أو تجوّل في الورشة التجريبية أولاً.' },
  },
};

module.exports = { LOCALES, CHROME, PAGES };
