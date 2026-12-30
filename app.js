/* ============================================================
   KHAYT — landing interactions + bilingual (EN / AR, RTL)
   Light redesign · "Console" direction · v2.3.x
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

  /* ---------- i18n dictionary ---------- */
  var DICT = {
    'nav.screens':   { en: 'Screens', ar: 'الشاشات' },
    'nav.modes':     { en: 'Modes', ar: 'الأوضاع' },
    'nav.features':  { en: 'Features', ar: 'المزايا' },
    'nav.languages': { en: 'Languages', ar: 'اللغات' },
    'nav.oss':       { en: 'Source available', ar: 'المصدر متاح' },
    'nav.download':  { en: 'Download', ar: 'تحميل' },
    'nav.services':  { en: 'Khayt Cloud', ar: 'سحابة خيط' },
    'nav.blog':      { en: 'Blog', ar: 'المدوّنة' },
    'plat.macapp': { en: 'Khayt for Mac', ar: 'خيط لماك' },
    'nav.platforms': { en: 'Platforms', ar: 'الأجهزة' },
    'nav.help': { en: 'Help', ar: 'المساعدة' },
    'nav.center':    { en: 'Help centre', ar: 'مركز المساعدة' },
    'nav.thanks':    { en: 'Beta thank-you', ar: 'شكرًا لمختبري خيط' },
    'hero.eye': { en: 'Free · Source available · No account', ar: 'مجاني · المصدر متاح · بلا حساب' },
    'hero.lede': { en: 'Quotes, jobs, invoices and filament for 3D print shops. On Mac, Windows, Linux and iPhone.', ar: 'عروض الأسعار والطلبات والفواتير ومخزون الخيوط لورش الطباعة ثلاثية الأبعاد. على ماك وويندوز ولينكس وآيفون.' },
    'hero.meta.mac': { en: 'macOS 26 or later · Apple silicon · beta', ar: 'macOS 26 أو أحدث · معالجات آبل · تجريبي' },
    'hero.meta.win': { en: 'Windows 10 or 11 · x64', ar: 'ويندوز 10 أو 11 · x64' },
    'hero.meta.linux': { en: 'AppImage or .deb · x64', ar: 'AppImage أو ‎.deb · x64' },
    'hero.meta.ios': { en: 'Beta on TestFlight · iOS 27 or later', ar: 'تجريبي عبر TestFlight \u200f·\u200f iOS 27 أو أحدث' },
    'hero.meta.other': { en: 'For Mac, Windows, Linux and iPhone', ar: 'لماك وويندوز ولينكس وآيفون' },
    'hero.all': { en: 'Another computer? All downloads ↓', ar: 'حاسوب آخر؟ كل التحميلات ↓' },
    'proof.eyebrow': { en: 'What it does', ar: 'ما يفعله' },
    'proof.h2': { en: 'Three things every print shop runs on.', ar: 'ثلاثة أشياء تقوم عليها كل ورشة.' },
    'proof.k1': { en: 'Money', ar: 'المال' },
    'proof.t1': { en: 'Know what every job earns', ar: 'اعرف كم يربح كل طلب' },
    'proof.d1': { en: 'Each job is priced from its material, printer time, electricity, labour and a failure allowance, and shows what has been paid and what is still owed.', ar: 'يُسعَّر كل طلب من مادته ووقت الطابعة والكهرباء والعمل وهامش للطباعات الفاشلة، ويُظهر ما دُفع وما بقي مستحقًا.' },
    'proof.go1': { en: 'How pricing works', ar: 'كيف يعمل التسعير' },
    'proof.alt1': { en: 'Khayt on Mac: the calculator', ar: 'خيط على ماك: الحاسبة' },
    'proof.k2': { en: 'Jobs', ar: 'الطلبات' },
    'proof.t2': { en: 'Every job, from quote to done', ar: 'كل طلب، من عرض السعر حتى الإنجاز' },
    'proof.d2': { en: 'A quote the customer approves becomes a job, and the board carries it through every stage, from waiting to printing to done.', ar: 'عرض السعر الذي يوافق عليه العميل يصبح طلبًا، وتنقله اللوحة عبر كل مرحلة، من الانتظار إلى الطباعة حتى الإنجاز.' },
    'proof.go2': { en: 'More about running the shop', ar: 'المزيد عن إدارة الورشة' },
    'proof.alt2': { en: 'Khayt on Mac: the production board', ar: 'خيط على ماك: لوحة الطلبات' },
    'proof.k3': { en: 'Invoices', ar: 'الفواتير' },
    'proof.t3': { en: 'Invoices ready to send', ar: 'فواتير جاهزة للإرسال' },
    'proof.d3': { en: 'Invoices with the tax you set for your country, credit notes, and the figures for your VAT return, monthly or quarterly.', ar: 'فواتير بالضريبة التي تضبطها لبلدك، وإشعارات دائنة، وأرقام إقرارك الضريبي لكل شهر أو ربع سنة. وللورش السعودية فاتورة ضريبية برمز QR.' },
    'proof.go3': { en: 'Invoices and VAT', ar: 'الفواتير والضريبة' },
    'plat.eyebrow': { en: 'One book, every device', ar: 'دفتر واحد، كل الأجهزة' },
    'plat.h2': { en: 'Runs on your Mac, your iPhone, your PC.', ar: 'يعمل على ماك وآيفون وحاسوبك الشخصي.' },
    'plat.start': { en: 'Start here', ar: 'ابدأ من هنا' },
    'plat.mac.d': { en: 'The native Mac app. Start here.', ar: 'تطبيق ماك الأصلي. ابدأ من هنا.' },
    'plat.ip.d': { en: 'The shop in your pocket: jobs, inventory, machines and customers, paired with your Mac or PC.', ar: 'الورشة في جيبك: الطلبات والمخزون والآلات والعملاء، مقترنًا بماك أو الحاسوب.' },
    'plat.pc': { en: 'Windows and Linux', ar: 'ويندوز ولينكس' },
    'plat.pc.d': { en: 'The desktop app, for a shop that runs on a PC.', ar: 'تطبيق سطح المكتب، لورشة تعمل على حاسوب شخصي.' },
    'plat.pc.m': { en: 'Windows 10 or 11 · Linux · x64', ar: 'ويندوز 10 أو 11 · لينكس · x64' },
    'fq.h2': { en: 'Questions, answered.', ar: 'أسئلة وأجوبة.' },
    'fq.more': { en: 'More in the Help centre', ar: 'المزيد في مركز المساعدة' },
    'soon.badge': { en: 'Coming soon', ar: 'قريبًا' },
    'soon.eyebrow': { en: 'What’s coming', ar: 'ما القادم' },
    'soon.h2': { en: 'Being built now.', ar: 'قيد البناء الآن.' },
    'soon.lede': { en: 'No dates: each item stays here until it ships, then it moves into the app and off this list.', ar: 'بلا مواعيد: يبقى كل بند هنا حتى يصدر، ثم ينتقل إلى التطبيق ويخرج من هذه القائمة.' },
    'soon.c5.t': { en: 'Khayt Store', ar: 'متجر خيط' },
    'soon.c5.d': { en: 'Your own online store, connected to Khayt: your listings, orders arriving as jobs, paid through your own payment provider, and an optional AI assistant that uses your own AI account. You choose the look of your store.', ar: 'متجرك الإلكتروني الخاص، متصل بخيط: منتجاتك، وطلبات العملاء تدخل قائمة طلبات الورشة في خيط، والدفع عبر مزوّد الدفع الخاص بك، ومساعد ذكاء اصطناعي اختياري يستخدم حساب الذكاء الاصطناعي الخاص بك. وتختار مظهر متجرك بنفسك.' },
    'soon.c6.t': { en: 'A library that tidies itself', ar: 'مكتبة ترتّب نفسها' },
    'soon.c6.d': { en: 'Khayt finds the loose parts of one print and makes them one model, once you have checked them. No file is moved or deleted. New files in your linked folders appear by themselves, in a list where you can correct them.', ar: 'يجد خيط القطع المتفرقة لطباعة واحدة ويجعلها نموذجاً واحداً بعد أن تراجعها. لا يُنقل أي ملف ولا يُحذف. وتظهر الملفات الجديدة في مجلداتك المرتبطة من تلقاء نفسها، في قائمة يمكنك تصحيحها.' },
    'soon.c7.t': { en: 'The library on the iPhone, in its own tab', ar: 'المكتبة على الآيفون، في تبويب خاص بها' },
    'soon.c7.d': { en: 'Search your models, look at the parts of each one, and check what was added.', ar: 'ابحث في نماذجك، وانظر إلى أجزاء كل نموذج، وراجع ما أُضيف.' },
    'fq.q1': { en: 'Is Khayt free?', ar: 'هل خيط مجاني؟' },
    'fq.a1': { en: 'Yes. The apps are free to use, with no account. Khayt Cloud is optional, and its plans are on the Khayt Cloud page.', ar: 'نعم. التطبيقات مجانية، بلا حساب. وسحابة خيط اختيارية، وخططها في صفحة سحابة خيط.' },
    'fq.q2': { en: 'Where does my shop’s data live?', ar: 'أين تُحفظ بيانات ورشتي؟' },
    'fq.a2': { en: 'On your own computer. Your shop’s records go nowhere unless you turn on a service that needs them, such as Khayt Cloud. The app checks for updates and sends one anonymous install count a day; crash reports and usage statistics go only if you allow them. Settings ▸ General ▸ Internet use lists every call, and “Make no internet calls” stops them. The privacy policy says what each service keeps.', ar: 'على حاسوبك. لا تُرسل سجلات ورشتك إلى أي مكان إلا إن شغّلت خدمة تحتاجها، مثل سحابة خيط. يتحقق التطبيق من التحديثات ويرسل عدًّا مجهول الهوية للتثبيت مرة في اليوم، ولا تُرسل تقارير الأعطال وإحصاءات الاستخدام إلا إن سمحت بها. تعرض الإعدادات ▸ عام ▸ استخدام الإنترنت كل اتصال، ويوقفها «عدم إجراء أي اتصال بالإنترنت». وتذكر سياسة الخصوصية ما تحتفظ به كل خدمة.' },
    'fq.q3': { en: 'Which languages does it speak?', ar: 'بأي لغات يعمل؟' },
    'fq.a3': { en: 'Nine: English, Arabic, German, Spanish, French, Japanese, Portuguese (Brazil), Turkish and Chinese.', ar: 'تسع: العربية والإنجليزية والألمانية والإسبانية والفرنسية واليابانية والبرتغالية (البرازيل) والتركية والصينية.' },
    'dl.h2b': { en: 'Which computer?', ar: 'أي حاسوب؟' },
    'dl.sub': { en: 'We matched your computer from your browser. Not right? Every computer is below.', ar: 'تعرّفنا على حاسوبك من متصفحك. ليس صحيحًا؟ كل الأجهزة في الأسفل.' },
    'dl.you': { en: 'Your computer', ar: 'حاسوبك' },

    'meta.title': {
      en: 'Khayt \u2014 Free 3D Print Shop Management Software',
      ar: 'خيط — برنامج مجاني لإدارة ورش الطباعة ثلاثية الأبعاد'
    },
    'meta.desc': {
      en: 'Khayt runs a 3D print shop from your own Mac and iPhone, or Windows and Linux: quotes, production queue, filament stock, tax invoices. Free, offline-first.',
      ar: 'يدير خيط ورشة الطباعة ثلاثية الأبعاد من ماك وآيفون، وعلى ويندوز ولينكس: عروض أسعار وقائمة إنتاج ومخزون خيوط وفواتير ضريبية. مجاني ويعمل دون اتصال.'
    },

    'a11y.skip': { en: 'Skip to content', ar: 'تخطّ إلى المحتوى' },
    'a11y.lang': { en: 'Language', ar: 'اللغة' },

    'dl.nobeta': { en: 'No beta build published yet', ar: 'لا يوجد إصدار تجريبي منشور بعد' },

    'hero.mac': {
      en: 'Khayt for macOS is now a native Mac app \u2014 try the beta \u2192',
      ar: 'تطبيق خيط لماك صار أصليًا — جرّب النسخة التجريبية ←'
    },

    'hero.alt':   { en: 'Khayt on Mac: Today, in the sample shop', ar: 'خيط على ماك: اليوم، في الورشة التجريبية' },
    'dl.channel': { en: 'Release channel', ar: 'قناة الإصدار' },
    'hero.pill':  { en: 'Free to use · Source available', ar: 'مجاني · المصدر متاح' },
    'hero.h1':    { en: 'One desk runs the <span class="hl">whole shop</span>.', ar: 'مكتب واحد يُدير <span class="hl">الورشة كاملة</span>.' },
    'hero.desc':  { en: 'Khayt runs a 3D print shop from your own Mac and iPhone: quotes costed from what your printers actually used, a production queue, filament stock, and tax invoices with VAT, a QR code and credit notes. Your shop’s data stays on your machine, and is sent nowhere unless you opt in. Free, with no account.', ar: 'يدير خيط ورشة الطباعة ثلاثية الأبعاد من ماك وآيفون الخاصّين بك: عروض أسعار محسوبة مما استهلكته طابعاتك فعلاً، وقائمة إنتاج، ومخزون الخيوط، وفواتير ضريبية بالقيمة المضافة ورمز QR الخاص بهيئة الزكاة وإشعارات دائنة. بيانات ورشتك تبقى على جهازك، ولا تُرسل إلى أي مكان ما لم تختر ذلك. مجاناً، وبلا حساب.' },
    'hero.dl':    { en: 'Download for Mac', ar: 'حمّل لماك' },
    'hero.dl.win':  { en: 'Download for Windows', ar: 'حمّل لويندوز' },
    'hero.dl.linux':{ en: 'Download for Linux', ar: 'حمّل للينكس' },
    'hero.dl.ios':  { en: 'Join the iPhone beta', ar: 'انضم إلى تجربة الآيفون' },
    'hero.dl.other':{ en: 'Get Khayt for your computer', ar: 'احصل على تطبيق خيط لحاسوبك' },
    'nav.menu':   { en: 'Menu', ar: 'القائمة' },
    'hero.pill.mac': { en: 'Native Mac app', ar: 'تطبيق ماك أصلي' },
    'dl.desk.h': { en: 'The desktop app for Windows and Linux', ar: 'تطبيق سطح المكتب لويندوز ولينكس' },
    'hero.github':{ en: 'View on GitHub', ar: 'عرض على GitHub' },
    'hero.os':    { en: 'No account · No shop data sent by default', ar: 'بدون حساب · لا تُرسل بيانات ورشتك افتراضياً' },
    'hero.ios':   { en: 'iPhone beta (TestFlight)', ar: 'آيفون تجريبي (TestFlight)' },

    'hero.live':  { en: '3 printers live', ar: '3 طابعات تعمل الآن' },

    'trust.lab':  { en: 'Talks live to your printers', ar: 'يتصل مباشرة بطابعاتك' },

    'nav.beta':    { en: 'Cloud', ar: 'السحابة' },

    'wn.h2':      { en: 'New since you last looked', ar: 'جديد منذ آخر زيارة' },

    'bento.quote.f1':    { en: 'Filament', ar: 'الخيط' },
    'bento.quote.f2':    { en: 'Print time', ar: 'زمن الطباعة' },
    'bento.quote.f3':    { en: 'Quote', ar: 'عرض السعر' },
    'bento.quote.f4':    { en: 'Machine & labour', ar: 'الآلة والعمالة' },
    'bento.quote.f5':    { en: 'Costs you', ar: 'يكلّفك' },
    'bento.tax.f1':      { en: 'Subtotal', ar: 'المجموع الفرعي' },
    'bento.tax.f2':      { en: 'Sales tax · 8.25%', ar: 'ضريبة المبيعات · 8.25٪' },
    'bento.tax.f3':      { en: 'Invoiced', ar: 'المفوتر' },
    'bento.library.r1':  { en: 'Network drive', ar: 'قرص شبكي' },
    'bento.library.r2':  { en: 'Object storage backup', ar: 'نسخة احتياطية سحابية' },
    'bento.library.r2s': { en: 'nightly', ar: 'كل ليلة' },

    'lang.eyebrow':{ en: '9 languages', ar: '9 لغات' },
    'lang.h2':     { en: 'Built for global makers', ar: 'مصمّم لصُنّاع العالم' },
    'lang.lede':   { en: 'Full Arabic RTL layout is a core design decision — not an afterthought. Khayt also ships in German, Spanish, French, Turkish, Chinese and Japanese, with instant switching from anywhere in the app. Portuguese (Brazil) makes nine, and dates and numbers now follow the language you picked rather than defaulting to English. The native Mac app speaks all nine too. So does the iPhone app.', ar: 'دعم العربية من اليمين إلى اليسار قرار تصميمي أساسي، وليس إضافة لاحقة. يأتي خيط أيضاً بالألمانية والإسبانية والفرنسية والتركية والصينية واليابانية، مع تبديل فوري من أي مكان في التطبيق. وتنضم البرتغالية (البرازيل) لتصبح تسع لغات، وصارت التواريخ والأرقام تتبع اللغة التي اخترتها بدل الإنجليزية. ويأتي تطبيق ماك الأصلي باللغات التسع أيضاً. وكذلك تطبيق الآيفون.' },
    'lang.li1':{ en: 'Arabic RTL layout throughout the entire app', ar: 'تخطيط عربي من اليمين لليسار في كامل التطبيق' },
    'lang.li2':{ en: 'Tax invoices with a QR code — bilingual AR & EN', ar: 'فواتير ضريبية برمز QR الخاص بهيئة الزكاة — ثنائية اللغة عربي وإنجليزي' },
    'lang.li3':{ en: 'Instant language switch, no restart needed', ar: 'تبديل فوري للّغة دون إعادة تشغيل' },
    'flip.lab':{ en: 'Live invoice preview', ar: 'معاينة فاتورة حيّة' },
    'theme.lab':{ en: 'Make it yours', ar: 'بلمستك الخاصة' },

    'oss.eyebrow':{ en: 'Source available', ar: 'المصدر متاح' },
    'oss.h2':    { en: 'Free to use.<br>Yours to inspect.', ar: 'مجاني للاستخدام.<br>وملكك لتفحّصه.' },
    'oss.lede':  { en: 'Khayt is free to use and will remain free. The source is on GitHub — read it, fork it, run it and modify it for your own shop. Licensed under the Functional Source License (FSL-1.1-Apache-2.0): the only thing you can’t do is repackage it to compete with Khayt — and each release converts to the permissive Apache-2.0 license two years after it ships. If it helps your business, consider sponsoring.', ar: 'خيط مجاني وسيبقى مجانياً. المصدر على GitHub — اقرأه وانسخه وشغّله وعدّله لورشتك. مرخّص بموجب رخصة Functional Source License‏ (FSL-1.1-Apache-2.0): الممنوع الوحيد هو إعادة تغليفه لمنافسة خيط — ويتحوّل كل إصدار إلى رخصة Apache-2.0 المتساهلة بعد عامين من صدوره. إن ساعد عملك فكّر في الدعم.' },
    'oss.star':   { en: 'Star on GitHub', ar: 'أضِف نجمة على GitHub' },
    'oss.sponsor':{ en: 'Sponsor', ar: 'ادعم' },
    'foot.snowpod':{ en: 'real metal 3D printing', ar: 'طباعة بالمعدن الحقيقي' },
    'foot.referral':{ en: '(referral link)', ar: '(رابط إحالة)' },
    'ban.label':{ en: 'Referral links', ar: 'روابط إحالة' },
    'ban.pill':{ en: 'Referral link', ar: 'رابط إحالة' },
    // Turki, Dec 11: a text tag, not Kickstarter's logo (its use needs their
    // written permission). The other languages wait for the home page's.
    'ban.tag':{ en: 'Kickstarter project', ar: 'مشروع على Kickstarter',
      de: 'Kickstarter-Projekt', es: 'Proyecto de Kickstarter', fr: 'Projet Kickstarter', ja: 'Kickstarterプロジェクト',
      'pt-br': 'Projeto do Kickstarter', tr: 'Kickstarter projesi', zh: 'Kickstarter 项目' },
    'ban.newtab':{ en: '(opens in a new tab)', ar: '(يُفتح في علامة تبويب جديدة)' },
    'ban.disc':{ en: 'We may earn a reward if you use these links.', ar: 'قد نحصل على مكافأة إن استخدمت هذه الروابط.' },
    'ban.choose':{ en: 'Choose a slide', ar: 'اختر شريحة' },
    'ban.s1':{ en: '1 of 2', ar: '1 من 2' },
    'ban.s2':{ en: '2 of 2', ar: '2 من 2' },
    'ban.go1':{ en: 'Show slide 1', ar: 'اعرض الشريحة 1' },
    'ban.go2':{ en: 'Show slide 2', ar: 'اعرض الشريحة 2' },
    'ban.pause':{ en: 'Pause the slides', ar: 'أوقف تبديل الشرائح' },
    'ban.play':{ en: 'Play the slides', ar: 'شغّل تبديل الشرائح' },
    'ban.status':{ en: 'Slide {n} of 2', ar: 'الشريحة {n} من 2' },
    'ban.cta':{ en: 'See it on Kickstarter', ar: 'شاهده على Kickstarter' },
    'ban.arrow':{ en: '→', ar: '←' },
    'ty.tag':   { en: 'Beta thank-you', ar: 'شكرًا لمختبري خيط' },
    'ty.text':  { en: 'Help us test Khayt: the top 5 helpers get Khayt Cloud Creator for life.', ar: 'ساعدنا في تجربة خيط: يحصل أفضل 5 مساعدين على خطة المبدع في سحابة خيط مدى الحياة.' },
    'ty.cta':   { en: 'Send a report', ar: 'أرسل بلاغًا' },
    'ban.d_sp':{ en: 'Metal 3D printing on your desktop — prints real stainless-steel parts.', ar: 'طباعة ثلاثية الأبعاد بالمعدن على مكتبك، تطبع قطعًا حقيقية من الفولاذ المقاوم للصدأ.' },
    'ban.d_rv':{ en: 'Standalone 3D scanner — scan without a computer.', ar: 'ماسح ضوئي ثلاثي الأبعاد مستقل، يمسح دون حاجة إلى حاسوب.' },
    'faq.eyebrow':{ en: 'Questions', ar: 'أسئلة' },
    'stat.free': { en: 'Free to use', ar: 'مجاني للاستخدام' },
    'stat.langs':{ en: 'Languages', ar: 'لغات' },
    'stat.telemetry': { en: 'Accounts needed', ar: 'حسابات مطلوبة' },
    'stat.keep': { en: 'Yours to keep', ar: 'ملك لك للأبد' },

    'mn.badge':  { en: 'Beta', ar: 'تجريبي' },
    'mn.h':      { en: 'Khayt for macOS, rebuilt native', ar: 'تطبيق خيط لماك، مُعاد بناؤه أصليًا' },
    'mn.p':      { en: 'Not Electron in a Mac costume — a real Mac app: native windows, the menu bar, Quick Look, Shortcuts, desktop widgets for what is printing and what is next, and ⌘K to jump to any job, customer or model. It runs the same tax, pricing and estimator rules as the desktop app, and shared tests check that it agrees with them, so it reads the same book and gets the same answers.',
                   ar: 'ليس إلكترون بثوب ماك — تطبيق ماك حقيقي: نوافذ أصلية، وشريط القوائم، والعرض السريع، والاختصارات، وأدوات سطح المكتب لما يُطبع الآن وما يليه، و⁦⌘K⁩ للانتقال إلى أي طلب أو عميل أو نموذج. يشغّل قواعد الضريبة والتسعير والتقدير نفسها الموجودة في تطبيق سطح المكتب، وتتحقّق اختبارات مشتركة من أنه يوافقها، فيقرأ الدفتر نفسه ويعطي الإجابات نفسها.' },
    'mn.warn':   { en: 'It is a beta, and it is now Khayt on the Mac. It opens the same book on disk as the desktop app, so there is nothing to move or export. The desktop app’s last macOS build keeps working but gets no further updates on macOS.',
                   ar: 'إنه إصدار تجريبي، وهو الآن تطبيق خيط على ماك. يفتح الدفتر نفسه على القرص الذي يفتحه تطبيق سطح المكتب، فلا شيء تنقله أو تصدّره. آخر نسخة من تطبيق سطح المكتب لماك تبقى تعمل، لكنها لن تتلقى تحديثات أخرى على ماك.' },
    'mn.dl':     { en: 'Download for Apple silicon', ar: 'حمّل لمعالجات آبل' },
    'mn.updates':{ en: 'Updates itself', ar: 'يحدّث نفسه' },
    'mn.signed': { en: 'Signed & notarized', ar: 'موقّع وموثّق' },
    'mn.all':    { en: 'All Mac releases →', ar: 'كل إصدارات ماك ←' },
    'mn.road':   { en: 'The desktop app below keeps running on Windows and Linux — it is not going away.',
                   ar: 'ويبقى تطبيق سطح المكتب أدناه يعمل على ويندوز ولينكس — فهو لن يختفي.' },

    'ip.badge': { en: 'Beta', ar: 'تجريبي' },
    'ip.h':      { en: 'Khayt for iPhone', ar: 'تطبيق خيط للآيفون' },
    'ip.p':      { en: 'The shop in your pocket: orders, inventory, machines and customers, paired with your Mac or PC over the shop’s Wi-Fi, or through Khayt Cloud when you are away. Prints show as Live Activities on the Lock Screen and in the Dynamic Island, and keep updating even with the app closed, with the Mac app’s iPhone progress option turned on. Record a payment at the counter, price a model from your print library and send the customer the price, send the customer a WhatsApp update with a photo of the finished part, scan a spool or job label to open it, read and write NFC spool tags, look up a new product by its barcode, draft a purchase order and mark it received, send a job’s sliced file to a printer, and watch a printer’s camera, away from the shop too. Siri, Shortcuts and Control Center actions, a Focus filter for shop alerts, and side-by-side views on iPhone Duo.', ar: 'الورشة في جيبك: الطلبات والمخزون والطابعات والعملاء، مقترنة بجهاز ماك أو الحاسوب عبر شبكة الورشة، أو عبر سحابة خيط حين تكون بعيداً. تظهر الطباعة كأنشطة حيّة على شاشة القفل وفي الجزيرة الديناميكية، وتبقى محدَّثة حتى والتطبيق مغلق، عند تشغيل خيار تقدّم الطباعة على آيفون في تطبيق ماك. سجّل دفعة عند الكاونتر، وسعّر نموذجاً من مكتبة الطباعة وأرسل السعر للعميل، وأرسل للعميل تحديثاً عبر واتساب مع صورة القطعة المنتهية، وامسح ملصق بكرة أو طلب لفتحه، واقرأ واكتب بطاقات NFC على البكرات، وابحث عن منتج جديد برمزه الشريطي، وأنشئ أمر شراء وسجّل استلامه، وأرسل ملف الطلب المقطّع إلى الطابعة، وشاهد كاميرا الطابعة حتى وأنت بعيد عن الورشة. أوامر Siri والاختصارات ومركز التحكم، ومرشّح تركيز لتنبيهات الورشة، وعرض جنباً إلى جنب على iPhone Duo.' },
    'ip.warn':  { en: 'It is a beta, and it installs only through TestFlight — Apple’s app for trying an app before it is released. It is not on the App Store yet.', ar: 'إنه إصدار تجريبي، ولا يُثبَّت إلا عبر TestFlight — تطبيق Apple لتجربة التطبيقات قبل إصدارها. وليس على App Store بعد.' },
    'ip.tf':     { en: 'Requires TestFlight', ar: 'يتطلّب TestFlight' },
    'ip.join':   { en: 'Join the beta on TestFlight', ar: 'انضمّ إلى النسخة التجريبية عبر TestFlight' },
    'ip.join.b': { en: 'Open this link on your iPhone', ar: 'افتح هذا الرابط على الآيفون' },
    'ip.req':    { en: 'iOS 27 or later', ar: 'iOS 27 أو أحدث' },
    'ip.pair':   { en: 'Pairs with your Mac or PC', ar: 'يقترن بماك أو الحاسوب' },
    'ip.langs':  { en: '9 languages', ar: '9 لغات' },

    'ext.badge': { en: 'New', ar: 'جديد' },
    'ext.h':     { en: 'Save to Khayt, for your browser', ar: '«احفظ في خيط» لمتصفحك' },
    'ext.p':     { en: 'On a model page on Printables, MakerWorld, Thingiverse, Thangs, Cults3D and other sites, press the button. The page’s title, creator, licence, tags and picture go into the Khayt library on your Mac. A model file you download from that page within 10 minutes can be added to the same record.',
                   ar: 'في صفحة نموذج على Printables أو MakerWorld أو Thingiverse أو Thangs أو Cults3D وغيرها، اضغط الزر. فيذهب عنوان الصفحة والمصمّم والترخيص والوسوم والصورة إلى مكتبة خيط على جهاز ماك. وإن نزّلت ملف النموذج من تلك الصفحة خلال 10 دقائق، أمكن إضافته إلى السجل نفسه.' },
    'ext.warn':  { en: 'It works with the Khayt Mac app (4.0 beta), not with the Windows desktop app or the iPhone. In Chrome, Edge, Brave, Vivaldi and Firefox there is one setup step: in Khayt › Settings › Preferences › Browser extension, press Install for that browser.',
                   ar: 'تعمل مع تطبيق خيط لماك (4.0 التجريبي)، لا مع تطبيق سطح المكتب على ويندوز ولا مع الآيفون. وفي Chrome وEdge وBrave وVivaldi وFirefox خطوة إعداد واحدة: في خيط ‹ الإعدادات ‹ التفضيلات ‹ إضافة المتصفح، اضغط «تثبيت» لذلك المتصفح.' },
    'ext.chrome':   { en: 'Chrome Web Store', ar: 'Chrome Web Store' },
    'ext.chrome.b': { en: 'For Chrome, Brave and Vivaldi', ar: 'لـ Chrome وBrave وVivaldi' },
    'ext.edge':     { en: 'Microsoft Edge Add-ons', ar: 'إضافات Microsoft Edge' },
    'ext.edge.b':   { en: 'For Microsoft Edge', ar: 'لـ Microsoft Edge' },
    'ext.firefox':  { en: 'Firefox Add-ons', ar: 'إضافات Firefox' },
    'ext.firefox.b':{ en: 'Firefox 128 or later', ar: 'Firefox 128 أو أحدث' },
    'ext.safari':   { en: 'Safari: it comes with the Khayt Mac app. Switch it on in Safari › Settings › Extensions.', ar: 'Safari: تأتي مع تطبيق خيط لماك. فعّلها من Safari ‹ الإعدادات ‹ الإضافات.' },
    'ext.priv':     { en: 'What the extension reads', ar: 'ما تقرؤه الإضافة' },

    'ip.shot.home': { en: 'Shop Pulse on iPhone: the queue, money owed, the pipeline and what needs attention', ar: 'نبض الورشة على الآيفون: الطابور والمستحقات وسير العمل وما يحتاج إلى انتباه' },
    'ip.shot.order': { en: 'An order on iPhone, with its print progress and the stage to move it to', ar: 'طلب على الآيفون، مع تقدّم طباعته والمرحلة التالية' },
    'ip.shot.inventory': { en: 'Inventory on iPhone: spools with the grams left on each', ar: 'المخزون على الآيفون: البكرات والغرامات المتبقية في كلٍّ منها' },
    'ip.shot.lock': { en: 'A print on the iPhone Lock Screen: the printer, the file, the time left, when it ends and how far along it is', ar: 'طباعة على شاشة قفل الآيفون: الطابعة والملف والوقت المتبقي وموعد الانتهاء ومقدار ما أُنجز' },
    'why.eyebrow': { en: 'Why Khayt', ar: 'لماذا خيط' },
    'why.h2': { en: 'Four things, together in one app', ar: 'أربعة أشياء، معاً في تطبيق واحد' },
    'why.lede': { en: 'Other tools now do one or two of these. Khayt is built around all four.', ar: 'صارت أدوات أخرى تقدّم واحداً أو اثنين منها. أمّا خيط فمبنيّ حولها جميعاً.' },
    'why.p1.t': { en: 'Native on Mac and iPhone', ar: 'أصلي على ماك وآيفون' },
    'why.p1.d': { en: 'A real Mac app and an iPhone app, not a web page in a window. Both are in beta; Windows and Linux run the desktop app.', ar: 'تطبيق ماك حقيقي وتطبيق آيفون، لا صفحة ويب داخل نافذة. كلاهما في مرحلة تجريبية؛ ويعمل تطبيق سطح المكتب على ويندوز ولينكس.' },
    'why.p2.t': { en: 'Your data stays on your machine', ar: 'بياناتك تبقى على جهازك' },
    'why.p2.d': { en: 'The shop’s book is a file on your own computer. No account and no server you depend on; sync is optional and end-to-end encrypted.', ar: 'دفتر الورشة ملف على حاسوبك أنت. بلا حساب ولا خادم تعتمد عليه؛ والمزامنة اختيارية ومشفّرة من طرف إلى طرف.' },
    'why.p3.t': { en: 'Cost from what was really printed', ar: 'التكلفة مما طُبع فعلاً' },
    'why.p3.d': { en: 'Khayt reads what the printer reports when a job finishes, and the next estimate learns from it — so every quote says whether its rate was measured or assumed.', ar: 'يقرأ تطبيق خيط ما تُبلغ به الطابعة عند انتهاء الطلب، ويتعلّم منه التقدير التالي — فيذكر كل عرض سعر إن كان معدّله مقيساً أم مفترضاً.' },
    'why.p4.t': { en: 'Tax invoices that add up', ar: 'فواتير ضريبية تُحسب بدقّة' },
    'why.p4.d': { en: 'VAT added on top or included, the way your country does it, a QR code on invoices, credit notes, and revenue reported net of tax. A VAT return for each quarter or month can be marked as filed, and a later change lands in the next open period instead of rewriting it. And an expense fills itself in from a supplier receipt’s QR.', ar: 'ضريبة القيمة المضافة مضافة إلى السعر أو مضمّنة فيه كما تفعل دولتك، ورمز QR الخاص بهيئة الزكاة على الفواتير، وإشعارات دائنة، والإيرادات تُحتسب صافية من الضريبة. ويمكن تعليم الإقرار الضريبي لكل ربع أو شهر بأنه قُدِّم، فيُسجَّل أي تغيير لاحق في الفترة المفتوحة التالية بدل أن يعدّله. ويُملأ المصروف تلقائياً من رمز QR في إيصال المورّد.' },
    'why.cmp.h': { en: 'How it compares', ar: 'كيف يقارَن' },
    'why.cmp.caption': { en: 'Khayt compared with FoxTrack, PrintMate and Watchtower', ar: 'مقارنة خيط مع FoxTrack وPrintMate وWatchtower' },
    'why.cmp.col0': { en: 'As of 1 December 2026', ar: 'حتى 1 ديسمبر 2026' },
    'why.cmp.col1': { en: 'Khayt', ar: 'تطبيق خيط' },
    'why.r1': { en: 'Price', ar: 'السعر' },
    'why.r1.k': { en: 'Free. The optional cloud plans are $7 to $48 a month, and free during beta.', ar: 'مجاني. وخطط السحابة الاختيارية من 7 إلى 48 دولاراً شهرياً، ومجانية أثناء التجربة.' },
    'why.r1.f': { en: 'Free for 1 printer and 10 orders a month; Pro $12 a month; Farm $39 a month.', ar: 'مجاني لطابعة واحدة و10 طلبات شهرياً؛ Pro بـ12 دولاراً شهرياً؛ Farm بـ39 دولاراً شهرياً.' },
    'why.r1.p': { en: 'Free with limits; Premium from $0.99 a week, or one-time purchases up to $39.99.', ar: 'مجاني بحدود؛ والنسخة المميزة من 0.99 دولار أسبوعياً، أو بشراء لمرة واحدة حتى 39.99 دولاراً.' },
    'why.r1.w': { en: 'A one-time licence priced by printer count: $99 for up to 5 printers, up to $1,349 for 100. Kickstarter backers paid less.', ar: 'ترخيص لمرة واحدة يُسعَّر بعدد الطابعات: من 99 دولاراً لما يصل إلى 5 طابعات، حتى 1,349 دولاراً لـ100 طابعة. ودفع داعمو Kickstarter أقل.' },
    'why.r2': { en: 'Runs as', ar: 'طريقة التشغيل' },
    'why.r2.k': { en: 'Native Mac app and iPhone app (both beta); desktop app for Windows and Linux.', ar: 'تطبيق ماك أصلي وتطبيق آيفون (كلاهما تجريبي)؛ وتطبيق سطح مكتب لويندوز ولينكس.' },
    'why.r2.f': { en: 'A web app in the browser, hosted only.', ar: 'تطبيق ويب في المتصفح، مستضاف فقط.' },
    'why.r2.p': { en: 'Native on iPhone, iPad, Mac and Vision Pro.', ar: 'أصلي على آيفون وآيباد وماك وVision Pro.' },
    'why.r2.w': { en: 'Software you run on your own Mac, Windows or Linux computer, or a Raspberry Pi, and open in a browser. In beta. Its Kickstarter ended on 31 October 2026, and backers’ licence keys were due by the end of November.', ar: 'برنامج تشغّله على حاسوبك أنت بنظام ماك أو ويندوز أو لينكس، أو على Raspberry Pi، وتفتحه في المتصفح. وهو تجريبي. وانتهت حملته على Kickstarter في 31 أكتوبر 2026، وكان موعد تسليم مفاتيح التراخيص للداعمين نهاية نوفمبر.' },
    'why.r3': { en: 'Where your data lives', ar: 'أين تعيش بياناتك' },
    'why.r3.k': { en: 'A file on your own computer; cloud sync is optional and end-to-end encrypted.', ar: 'ملف على حاسوبك أنت؛ والمزامنة السحابية اختيارية ومشفّرة من طرف إلى طرف.' },
    'why.r3.f': { en: 'On FoxTrack’s hosted service; there is no self-hosted version.', ar: 'على خدمة FoxTrack المستضافة؛ ولا توجد نسخة للاستضافة الذاتية.' },
    'why.r3.p': { en: 'On your Apple devices, synced through iCloud.', ar: 'على أجهزة Apple الخاصة بك، بمزامنة عبر iCloud.' },
    'why.r3.w': { en: 'On your own hardware and network; apart from the licence check, it sends nothing to Watchtower’s servers.', ar: 'على أجهزتك وشبكتك أنت؛ ولا يرسل شيئاً إلى خوادم Watchtower سوى التحقق من الترخيص.' },
    'why.r4': { en: 'Cost from the printer', ar: 'التكلفة من الطابعة' },
    'why.r4.k': { en: 'Reads what the printer reports when a job ends, and learns the next estimate from it.', ar: 'يقرأ ما تُبلغ به الطابعة عند انتهاء الطلب، ويتعلّم منه التقدير التالي.' },
    'why.r4.f': { en: 'Watches printers live through FoxTrack Bridge; you scan a spool after a print to log the grams.', ar: 'يراقب الطابعات لحظياً عبر FoxTrack Bridge؛ وتمسح البكرة بعد الطباعة لتسجيل الغرامات.' },
    'why.r4.p': { en: 'Pre-fills new jobs from a Bambu Lab printer’s history.', ar: 'يملأ الطلبات الجديدة مسبقاً من سجل طابعة Bambu Lab.' },
    'why.r4.w': { en: 'A spool linked to a printer slot is drawn down when a print finishes; its analytics estimate average cost per print and energy cost.', ar: 'تُخصم البكرة المربوطة بخانة في الطابعة عند انتهاء الطباعة؛ وتقدّر تحليلاته متوسط تكلفة الطباعة الواحدة وتكلفة الطاقة.' },
    'why.r5': { en: 'Tax on invoices', ar: 'الضريبة في الفواتير' },
    'why.r5.k': { en: 'VAT added or included, QR codes, credit notes, thirty country presets.', ar: 'ضريبة مضافة أو مضمّنة، ورموز QR (ومنها رمز هيئة الزكاة)، وإشعارات دائنة، وثلاثون إعداداً جاهزاً للدول.' },
    'why.r5.f': { en: 'Your tax label and number print on invoices (GST, VAT or sales tax).', ar: 'تُطبع تسمية ضريبتك ورقمها على الفواتير (GST أو VAT أو ضريبة المبيعات).' },
    'why.r5.p': { en: 'A VAT on/off setting; quotes and invoices as PDF.', ar: 'خيار لتفعيل الضريبة أو إيقافها؛ وعروض أسعار وفواتير بصيغة PDF.' },
    'why.r5.w': { en: 'Not listed. It imports Etsy and Shopify orders to print, but its pages describe no invoices.', ar: 'غير مذكورة. يستورد طلبات Etsy وShopify لطباعتها، لكن صفحاته لا تذكر أي فواتير.' },
    'why.r6': { en: 'Arabic', ar: 'العربية' },
    'why.r6.k': { en: 'Yes, right-to-left throughout.', ar: 'نعم، من اليمين إلى اليسار في كل مكان.' },
    'why.r6.f': { en: 'Not listed.', ar: 'غير مذكورة.' },
    'why.r6.p': { en: 'Yes, one of 25 languages.', ar: 'نعم، ضمن 25 لغة.' },
    'why.r6.w': { en: 'Not listed.', ar: 'غير مذكورة.' },
    'why.cmp.note': { en: 'Read from each product’s own pages on 1 December 2026: FoxTrack’s home and pricing pages, PrintMate’s App Store listing, and Watchtower’s home, pricing and FAQ pages. Prices are in US dollars and may have changed since. Where a cell says “not listed”, the product’s pages did not say.', ar: 'قُرئت من صفحات كل منتج نفسه في 1 ديسمبر 2026: الصفحة الرئيسية وصفحة الأسعار لـFoxTrack، وصفحة PrintMate على App Store، والصفحة الرئيسية وصفحتا الأسعار والأسئلة الشائعة لـWatchtower. والأسعار بالدولار الأمريكي وقد تكون تغيّرت منذ ذلك الحين. وحيث تقول خانة «غير مذكورة»، فصفحات المنتج لم تذكر ذلك.' },

    'dl.eyebrow':{ en: 'Download Khayt', ar: 'حمّل تطبيق خيط' },
    'dl.h2':     { en: 'Set up shop in two minutes', ar: 'جهّز ورشتك في دقيقتين' },
    'dl.lede':   { en: 'Free for everyone. No account. Your shop’s data stays on your device and is sent nowhere unless you opt in. The app checks for updates and sends one anonymous install count a day, which you can switch off.', ar: 'مجاني للجميع. بدون حساب. بيانات ورشتك تبقى على جهازك ولا تُرسل إلى أي مكان ما لم تختر ذلك. ويتحقق التطبيق من التحديثات ويرسل عدّاً مجهولاً واحداً في اليوم بأن نسخة موجودة، ويمكنك إيقافه.' },
    'dl.stable': { en: 'Stable', ar: 'مستقر' },
    'dl.beta':   { en: 'Beta', ar: 'تجريبي' },
    'dl.mac':    { en: 'Signed & Notarized — opens cleanly', ar: 'موقّع وموثّق — يفتح بسلاسة' },
    'dl.win':    { en: 'Built-in auto-updater', ar: 'محدّث تلقائي مدمج' },
    'dl.linux':  { en: 'Runs anywhere, no install', ar: 'يعمل في أي مكان دون تثبيت' },
    'dl.dmg':    { en: 'Last desktop build (.dmg)', ar: 'آخر نسخة سطح مكتب (.dmg)' },
    'dl.macnote':{ en: 'Apple silicon · macOS 26+', ar: 'معالجات آبل · macOS 26+' },
    'dl.macapp': { en: 'Khayt for Mac (beta)', ar: 'تطبيق خيط لماك (تجريبي)' },
    'dl.macapp.b':{ en: 'native · updates itself', ar: 'أصلي · يحدّث نفسه' },
    'dl.known':   { en: 'Known issues in this version', ar: 'المشكلات المعروفة في هذا الإصدار' },
    'dl.versions':{ en: 'The Mac app and the app for Windows and Linux have separate version numbers. Each card shows the newest version.', ar: 'لتطبيق ماك ولتطبيق ويندوز ولينكس أرقام إصدارات منفصلة. وتعرض كل بطاقة أحدث إصدار.' },
    'dl.maclast':{ en: 'For a Mac with Apple silicon on a version before macOS 26: 3.11.23, the desktop app’s last Mac build. It keeps working, with no further updates. Intel Macs are not supported.', ar: 'لجهاز ماك بمعالج آبل وإصدار أقدم من macOS 26: النسخة 3.11.23، آخر نسخة من تطبيق سطح المكتب لماك. تبقى تعمل، دون تحديثات أخرى. ولا تُدعم أجهزة ماك بمعالجات Intel.' },
    'dl.exe':    { en: 'Installer (.exe)', ar: 'المثبّت (\u200e.exe)' },
    'dl.portable':{ en: 'Portable (.exe)', ar: 'نسخة محمولة (\u200e.exe)' },
    'dl.store':  { en: 'Microsoft Store', ar: 'متجر Microsoft' },
    'dl.store.b':{ en: 'Updates through the Store', ar: 'يُحدَّث عبر المتجر' },
    'dl.portable_where': { en: 'x64 · on the releases page', ar: 'x64 · في صفحة الإصدارات' },
    'dl.deb':    { en: 'Debian / Ubuntu (.deb)', ar: 'دبيان / أوبنتو (\u200e.deb)' },
    'dl.latest': { en: 'latest', ar: 'الأحدث' },
    'dl.srcavail':{ en: 'Source available', ar: 'المصدر متاح' },
    'dl.notel':  { en: 'No shop data sent by default', ar: 'لا تُرسل بيانات ورشتك افتراضياً' },
    'dl.os.win': { en: 'Windows', ar: 'ويندوز' },
    'dl.os.linux': { en: 'Linux', ar: 'لينكس' },
    'dl.allrel': { en: 'All releases on GitHub →', ar: 'كل الإصدارات على GitHub ←' },

    'cl.title':  { en: 'Release history', ar: 'سجل الإصدارات (بالإنجليزية)' },
    // Head-only strings: make-ar.js puts these in /ar/'s share card and its
    // schema.org description. The English stays inline in index.html.
    'meta.ogalt': { en: 'Khayt, “One desk runs the whole shop”: the Jobs window beside the tagline — free, source available, for macOS, iPhone, Windows and Linux.', ar: 'خيط، «مكتب واحد يُدير الورشة كاملة»: نافذة «الطلبات» بجانب الشعار — مجاني، والمصدر متاح، لماك وآيفون وويندوز ولينكس.' },
    'meta.ld':    { en: 'Free app that runs a 3D print shop from your own Mac, PC and iPhone: quotes costed from what your printers actually used, a production queue, filament stock, live printer control and invoices with your tax worked out. Your data stays on your machine; no account needed.', ar: 'تطبيق مجاني يدير ورشة الطباعة ثلاثية الأبعاد من جهاز ماك أو الحاسوب أو الآيفون: عروض أسعار محسوبة مما استهلكته طابعاتك فعلاً، وقائمة إنتاج، ومخزون الخيوط، وتحكّم مباشر بالطابعات، وفواتير تُحسب ضريبتها، مع رمز QR للفواتير الضريبية السعودية. تبقى بياناتك على جهازك، ولا حاجة إلى حساب.' },
    'cl.all':    { en: 'View all →', ar: 'عرض الكل ←' },
    'cl.beta':   { en: 'beta', ar: 'تجريبي' },

    'foot.desc':    { en: 'The all-in-one production desk for 3D print shops — quoting, queue, invoicing and inventory. Works offline.', ar: 'مكتب الإنتاج المتكامل لورش الطباعة ثلاثية الأبعاد — التسعير والقائمة والفوترة والمخزون. يعمل دون اتصال.' },
    'foot.product': { en: 'Product', ar: 'المنتج' },
    'foot.project': { en: 'Project', ar: 'المشروع' },
    'foot.releases':{ en: 'Releases', ar: 'الإصدارات' },
    'foot.community':{ en: 'Community', ar: 'المجتمع' },
    'foot.license': { en: 'License', ar: 'الرخصة' },
    'foot.orca':    { en: 'OrcaSlicer plugin', ar: 'إضافة OrcaSlicer' },
    'foot.inv':     { en: 'Filament inventory', ar: 'مخزون الخيط' },
    'foot.soft':    { en: '3D print shop software', ar: 'برنامج لورش الطباعة ثلاثية الأبعاد' },
    'foot.price':   { en: 'Pricing and quotes', ar: 'التسعير وعروض الأسعار' },
    'foot.vat':     { en: 'Invoices and tax', ar: 'الفواتير والضريبة' },
    'foot.help':     { en: 'Help centre', ar: 'مركز المساعدة' },
    'foot.thanks':   { en: 'Beta thank-you', ar: 'شكرًا لمختبري خيط' },
    'foot.privacy': { en: 'Privacy', ar: 'الخصوصية' },
    'foot.terms':   { en: 'Terms', ar: 'الشروط' },
    'foot.made':    { en: 'Made with ♥ for the 3D printing community · Built with the help of AI', ar: 'صُنع بحب لمجتمع الطباعة ثلاثية الأبعاد · بُني بمساعدة الذكاء الاصطناعي' }
  };

  /* ---------- The languages Khayt ships in ----------
     The two hero/open-source stat tiles used to hardcode "8" while this
     section's own copy and chips said nine. One list; the tiles count it. */
  var LANGS = ['ar', 'en', 'de', 'es', 'fr', 'pt', 'tr', 'zh', 'ja'];

  /* ---------- Release history (descriptions; dates refreshed from GitHub) ----------
     Keep this list current when a stable version ships. It is not a fallback that
     only shows when the network fails: every GitHub release body is the same
     "See [README] for full release notes." boilerplate, so the API can say which
     versions exist and when, and never what changed. The words below are the only
     description a visitor ever reads, and the only Arabic one. */
  var CHANGELOG = [
    { v: '3.6.0', date: '2026-08-21', beta: false, d: { en: 'Costs measured, not guessed — a model on the calculator becomes a quote, and a finished job reports the filament and hours it actually used so the next estimate corrects itself', ar: 'تكاليف مقاسة لا مُخمَّنة — يتحول المجسم في الحاسبة إلى عرض سعر، ويُبلّغ الطلب المنتهي بما استُهلك فعلاً من خيط وساعات فيصحّح التقدير التالي نفسه' } },
    { v: '3.5.0', date: '2026-07-30', beta: false, d: { en: 'Organisations — one passphrase across every branch, and an operator-lock recovery code that survives long enough to read', ar: 'المنشآت — عبارة مرور واحدة لكل فرع، ورمز استرداد لقفل المشغّل يبقى مدة تكفي لقراءته' } },
    { v: '3.4.0', date: '2026-07-29', beta: false, d: { en: 'Nine languages with dates and numbers that follow them, eight designs, and “today” taken from your calendar rather than UTC', ar: 'تسع لغات مع تواريخ وأرقام تتبعها، وثمانية تصاميم، و«اليوم» من تقويمك لا من UTC' } },
    { v: '3.4.0-beta.4', date: '2026-07-27', beta: true, d: { en: 'Eight designs including the new board-first Flow, a ninth language, and dates that follow your language', ar: 'ثمانية تصاميم منها «فلو» القائم على اللوحة، ولغة تاسعة، وتواريخ تتبع لغتك' } },
    { v: '3.3.0', date: '2026-07-26', beta: false, d: { en: 'Money integrity — voided invoices and refunds reduce revenue, deposits survive edits, archived orders release stock', ar: 'سلامة الأرقام — الفواتير الملغاة والمبالغ المستردة تخفض الإيراد، والعرابين تبقى، والطلبات المؤرشفة تحرّر المخزون' } },
    { v: '3.2.0', date: '2026-07-22', beta: false, d: { en: 'Quoting now counts part quantities correctly; assembly tracking, printer discovery, per-printer camera and scoped API tokens', ar: 'التسعير يحتسب كميات القطع بشكل صحيح؛ تتبّع التجميع، اكتشاف الطابعات، كاميرا لكل طابعة، ورموز API محدودة الصلاحية' } },
    { v: '3.1.0', date: '2026-07-05', beta: false, d: { en: 'Enthusiast mode, Print-File Library, Colour Mixer suite, multi-slicer & 3MF Converter', ar: 'وضع الهواة، مكتبة ملفات الطباعة، أدوات مزج الألوان، تعدد برامج التقطيع ومحوّل 3MF' } },
    { v: '3.0.0', date: '2026-07-04', beta: false, d: { en: 'Khayt 3.0 stable — optional E2E-encrypted cloud: sync, teams, storefront, portal & AI assistant', ar: 'خيط 3.0 مستقر — سحابة اختيارية مشفّرة: مزامنة، فِرق، متجر، بوابة ومساعد ذكي' } },
    { v: '2.3.3', date: '2026-06-11', beta: false, d: { en: 'LAN tunnel & customer-portal hardening', ar: 'تحسين نفق الشبكة وبوابة العملاء' } },
    { v: '2.3.0', date: '2026-06-04', beta: false, d: { en: 'Security & stability release — LAN order tracking tokens', ar: 'إصدار أمان واستقرار — رموز تتبّع الطلبات' } },
    { v: '2.2.0', date: '2026-05-30', beta: false, d: { en: 'Gift cards, tax invoices with a QR code, LAN quote approval', ar: 'بطاقات هدايا، فواتير ضريبية برمز QR، اعتماد العروض' } },
    { v: '2.1.0', date: '2026-05-30', beta: false, d: { en: 'Modular renderer, store validation, expanded tests', ar: 'بنية معيارية، التحقق من البيانات، اختبارات موسّعة' } }
  ];

  var lang = 'en', channel = 'stable';
  // Each home page is its own file: / in English, /ar/ in Arabic and
  // /<code>/ in each other language the app speaks (scripts/make-ar.js), so a
  // crawler reads every language as HTML. Here the language follows the URL,
  // and the nav's language menu moves between them.
  var PAGE_LANGS = ['ar', 'de', 'es', 'fr', 'ja', 'pt-br', 'tr', 'zh'];
  var PAGE_LANG = (window.location.pathname.match(/^\/(ar|de|es|fr|ja|pt-br|tr|zh)(\/|$)/) || [])[1] || 'en';
  var AR_PAGE = PAGE_LANG === 'ar';
  function goLang(next) {
    try { localStorage.setItem('khayt-lang', next); } catch (e) {}
    window.location.href = (next === 'en' ? '/' : '/' + next + '/') + window.location.hash;
  }
  var CHANNELS = { stable: null, beta: null }; // filled from GitHub

  // On a page in one of the seven other languages, scripts/make-ar.js loads
  // its strings (/<code>/home-text.js) before this file, as a map from each
  // English string to its translation. Every { en, ar } pair the page shows
  // gets that language beside them; a string with no translation shows in
  // English. DICT and CHANGELOG are the two this file holds.
  function addLang(o) {
    var T = window.KHAYT_T;
    if (!T || !o || typeof o !== 'object') return;
    if (typeof o.en === 'string' && typeof o.ar === 'string') { o[PAGE_LANG] = T[o.en] || o.en; return; }
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) addLang(o[k]);
  }

  function t(key) { return DICT[key] ? (DICT[key][lang] || DICT[key].en) : key; }
  // Screenshots and the demo video exist in English and Arabic; every other
  // language shows the English captures.
  function shotLang() { return lang === 'ar' ? 'ar' : 'en'; }

  // The width of the Mac app's full-size captures, because shotSrcset cannot
  // measure a file before naming it: the calculator beside the proof text is
  // one. check-site.js holds every PNG in the folder to this `w` and `h`.
  var CAPTURES = {
    mac: { dir: 'screenshots/mac/', w: 2160, h: 1319 }
  };
  // The homepage's own captures (the hero and the board beside the proof
  // text), taken by the Mac app's CI for the site: 1280px wide, because the
  // runner's screen is that size.
  var SITE_SHOTS = { dir: 'screenshots/site/', w: 1280 };
  // The hero is the main window on Today (screenshots/site/, 1280px), a
  // still: the old video showed a take the app has moved on from.
  function heroPath() { return SITE_SHOTS.dir + 'home-hero-' + shotLang() + '.png'; }
  function heroSrcset() {
    return shotSrcset(heroPath());
  }

  // The WebP srcset for a screenshot PNG. scripts/make-webp.js writes a copy
  // at each of SHOT_WIDTHS narrower than the capture, beside every
  // screenshot; the full-size file is described by its platform's `w`.
  // check-site.js holds SHOT_WIDTHS to make-webp.js.
  var SHOT_WIDTHS = [640, 1080, 1600];
  function shotSrcset(png) {
    var base = png.replace(/\.png$/, '');
    var full = 2160;
    for (var p in CAPTURES) if (png.indexOf(CAPTURES[p].dir) === 0) full = CAPTURES[p].w;
    if (png.indexOf(SITE_SHOTS.dir) === 0) full = SITE_SHOTS.w;
    var out = [];
    for (var i = 0; i < SHOT_WIDTHS.length; i++) {
      if (SHOT_WIDTHS[i] < full) out.push(base + '-' + SHOT_WIDTHS[i] + 'w.webp ' + SHOT_WIDTHS[i] + 'w');
    }
    out.push(base + '.webp ' + full + 'w');
    return out.join(', ');
  }
  // Assigning srcset, even to the value it already has, makes the browser
  // re-run its selection; on load in English that is the hero, mid-paint.
  function setSrcset(source, png) {
    var v = shotSrcset(png);
    if (source && source.getAttribute('srcset') !== v) source.srcset = v;
  }

  function buildChangelog() {
    var list = document.getElementById('clList');
    if (!list) return;
    var html = '';
    for (var i = 0; i < CHANGELOG.length; i++) {
      var c = CHANGELOG[i];
      html += '<div class="cl-row">' +
        '<span class="cl-ver' + (c.beta ? ' beta' : '') + '">v' + c.v + '</span>' +
        '<div class="cl-body"><div class="cd">' + (c.beta ? (t('cl.beta') + ' · ') : '') + (c.d[lang] || c.d.en) + '</div></div>' +
        '<span class="cl-date">' + c.date + '</span></div>';
    }
    list.innerHTML = html;
  }

  function applyLang(next) {
    lang = PAGE_LANGS.indexOf(next) !== -1 ? next : 'en';
    var html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    flipToLang();
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (DICT[key]) nodes[i].textContent = DICT[key][lang];
    }
    var htmlNodes = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmlNodes.length; j++) {
      var hk = htmlNodes[j].getAttribute('data-i18n-html');
      if (DICT[hk]) htmlNodes[j].innerHTML = DICT[hk][lang];
    }
    // An accessible name with no visible text to hang it on — the download
    // button is an icon alone below 1060px, so its label lives here.
    var named = document.querySelectorAll('[data-i18n-aria]');
    for (var a = 0; a < named.length; a++) {
      var ak = named[a].getAttribute('data-i18n-aria');
      if (DICT[ak]) named[a].setAttribute('aria-label', DICT[ak][lang]);
    }
    // A policy link names its section's language (#beta-list-en): an -en
    // anchor opens /privacy in English, so follow the page's language.
    var pol = document.querySelectorAll('a[href*="privacy/#"], a[href*="terms/#"]');
    for (var q = 0; q < pol.length; q++) {
      pol[q].setAttribute('href', pol[q].getAttribute('href').replace(/-(en|ar)$/, '-' + shotLang()));
    }
    buildChangelog();
    var hs = document.getElementById('heroShot');
    if (hs) {
      hs.src = heroPath();
      hs.alt = t('hero.alt');
      var hsrc = document.getElementById('heroSrc');
      if (hsrc && hsrc.getAttribute('srcset') !== heroSrcset()) hsrc.srcset = heroSrcset();
    }
    // Other screenshots that follow the language (the proof pictures): the
    // capture's base path is in data-shot, its alt key in data-alt.
    var shots = document.querySelectorAll('img[data-shot]');
    for (var sh = 0; sh < shots.length; sh++) {
      var sp = ((shotLang() === 'ar' && shots[sh].getAttribute('data-shot-ar')) || shots[sh].getAttribute('data-shot')) + '-' + shotLang() + '.png';
      setSrcset(shots[sh].parentElement.querySelector('source'), sp);
      shots[sh].src = sp;
      shots[sh].alt = t(shots[sh].getAttribute('data-alt'));
    }
    // The iPhone shots are portrait 1206px captures, so they carry their own
    // srcset rather than going through shotSrcset's 2160px landscape set.
    var phones = document.querySelectorAll('img[data-phone]');
    for (var ph = 0; ph < phones.length; ph++) {
      var pb = phones[ph].getAttribute('data-phone') + '-' + shotLang();
      var psrc = phones[ph].parentElement.querySelector('source');
      if (psrc) psrc.srcset = pb + '-640w.webp 640w, ' + pb + '-1080w.webp 1080w, ' + pb + '.webp 1206w';
      phones[ph].src = pb + '.png';
      phones[ph].alt = t(phones[ph].getAttribute('data-alt'));
    }

    // The page's own metadata was staying English while the page turned
    // Arabic — so a shared link, a search result and a social card all
    // described a page nobody was looking at.
    document.title = t('meta.title');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', t('meta.title'));
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute('content', t('meta.desc'));
    var ogl = document.querySelector('meta[property="og:locale"]');
    if (ogl) ogl.setAttribute('content', lang === 'pt-br' ? 'pt_BR' : lang);

    // The language is the URL (/ or /ar/), so an old ?lang= is dropped.
    try {
      var u = new URL(window.location.href);
      u.searchParams.delete('lang');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    } catch (e) {}

    // The lede was just re-rendered from the dictionary; put the resolved
    // version back over the placeholder it carries.
    if (curVer) setVersionTags(curVer);

    var counts = document.querySelectorAll('[data-stat="langs"]');
    for (var k = 0; k < counts.length; k++) counts[k].textContent = String(LANGS.length);
    var card = document.getElementById('flipCard');
    var sw = document.getElementById('flipSwitch');
    if (card && sw) setFlip(card, sw, lang === 'ar');
    try { localStorage.setItem('khayt-lang', lang); } catch (e) {}
  }

  /* ---------- Bilingual flip card ---------- */
  // Until someone flips it by hand, the card shows the page's own language:
  // an Arabic reader should meet the Arabic tax invoice first.
  var flipTouched = false;
  function flip() {
    var sw = document.getElementById('flipSwitch');
    var card = document.getElementById('flipCard');
    if (!sw || !card) return;
    // The Arabic side gets its font when the card comes near (see .ar-near in styles.css).
    var near = function () { card.classList.add('ar-near'); };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (x) { return x.isIntersecting; })) { near(); io.disconnect(); }
      }, { rootMargin: '300px 0px' });
      io.observe(card);
    } else near();
    sw.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      flipTouched = true;
      setFlip(card, sw, btn.getAttribute('data-side') === 'back');
    });
  }
  function flipToLang() {
    if (flipTouched) return;
    var sw = document.getElementById('flipSwitch');
    var card = document.getElementById('flipCard');
    if (sw && card) setFlip(card, sw, lang === 'ar');
  }

  /* ---------- Hero: the download that fits this device ----------
     The HTML says "Download for Mac", which is right with no script and on a
     Mac. Windows and Linux go to the desktop app; an iPhone or iPad to the
     TestFlight beta; anything else (Android, ChromeOS) to the whole download
     section, since there is nothing to install on it. */
  function visitorOS() {
    var ua = navigator.userAgent || '';
    var p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (/iPhone|iPod|iPad/.test(ua) || (/Mac/.test(p) && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android|CrOS/.test(ua) || /Android|Chrome OS/.test(p)) return 'other';
    if (/Win/.test(p) || /Windows/.test(ua)) return 'win';
    if (/Linux/.test(p) || /Linux|X11/.test(ua)) return 'linux';
    return 'mac';
  }
  function heroForOS() {
    var a = document.getElementById('heroDl');
    var s = document.getElementById('heroDlText');
    if (!a || !s) return;
    var os = visitorOS();
    var map = { win: ['hero.dl.win', '#windows', 'hero.meta.win'], linux: ['hero.dl.linux', '#linux', 'hero.meta.linux'], ios: ['hero.dl.ios', '#iphone', 'hero.meta.ios'], other: ['hero.dl.other', '#download', 'hero.meta.other'] };
    if (!map[os]) return;
    s.setAttribute('data-i18n', map[os][0]);
    var meta = document.getElementById('heroMeta');
    if (meta) meta.setAttribute('data-i18n', map[os][2]);
    // On /ar/ links are "/ar/#x" (make-ar.js); keep that prefix.
    a.setAttribute('href', a.getAttribute('href').replace(/#.*$/, map[os][1]));
  }
  /* The download section, "Which computer?": the visitor's own card goes first
     and is marked "Your computer". Android and ChromeOS have nothing to install,
     so the Mac keeps the lead there, unmarked. */
  function pickComputer() {
    var box = document.getElementById('dlPick');
    if (!box) return;
    var os = visitorOS();
    var card = box.querySelector('[data-os="' + os + '"]');
    var cards = box.querySelectorAll('.dl-pc');
    for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('is-lead', cards[i] === (card || cards[0]));
    if (!card) return;
    card.classList.add('is-you');
    if (box.firstElementChild !== card) box.insertBefore(card, box.firstElementChild);
  }
  function setFlip(card, sw, back) {
    card.classList.toggle('flipped', back);
    // The side facing away is only turned over, not hidden: without this a
    // screen reader reads the invoice twice, once in each language.
    var front = card.querySelector('.front'), rear = card.querySelector('.back');
    if (front) front.setAttribute('aria-hidden', back ? 'true' : 'false');
    if (rear) rear.setAttribute('aria-hidden', back ? 'false' : 'true');
    var btns = sw.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++)
    {
      var on = (btns[i].getAttribute('data-side') === 'back') === back;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ---------- Nav: scroll state + mobile menu ---------- */
  function nav() {
    var el = document.getElementById('nav');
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

  /* ---------- Language menu ----------
     Plain links to each language's home page. Choosing one is remembered, so
     / does not send the reader straight back to the language they left. */
  function langToggle() {
    var menu = document.querySelector('.lang-menu');
    if (!menu) return;
    menu.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-lang]');
      if (!a) return;
      e.preventDefault();
      goLang(a.getAttribute('data-lang'));
    });
  }

  /* ---------- Download channel (stable / beta) ---------- */
  function channelToggle() {
    var bar = document.getElementById('dlChannel');
    if (!bar) return;
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      channel = btn.getAttribute('data-channel');
      var btns = bar.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i] === btn;
        btns[i].classList.toggle('on', on);
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      applyChannel();
    });
  }

  function applyChannel() {
    var rel = CHANNELS[channel];
    // update headline version chips for stable; beta uses its own tag
    if (channel === 'stable') {
      var v = (CHANNELS.stable && CHANNELS.stable.v) || '3.4.0';
      setVersionTags(v);
      var metaV = document.getElementById('dlMetaVer');
      if (metaV) metaV.querySelector('.ver-tag').textContent = 'v' + v;
    } else {
      var bv = (CHANNELS.beta && CHANNELS.beta.v) || null;
      var metaB = document.getElementById('dlMetaVer');
      if (metaB) metaB.querySelector('.ver-tag').textContent = bv ? ('v' + bv) : 'v3.4.0-beta.5';
      if (!bv) {
        // no beta available — keep links on stable, note in console
      }
    }
    wireDownloadLinks(rel || CHANNELS.stable);
  }

  // Remembered so applyLang can re-apply it: switching language rewrites the
  // "What's new" lede from the dictionary, which would otherwise put the
  // hardcoded version back over the one the release fetch resolved.
  var curVer = null;

  function setVersionTags(v) {
    curVer = v;
    var tags = document.querySelectorAll('.ver-tag');
    for (var i = 0; i < tags.length; i++) tags[i].textContent = 'v' + v;
    // The "What's new" lede names the release in prose. It said 3.6 while the
    // chip beside it said v3.7.0, because the release-sync workflow rewrites
    // "3.7.0" and this sentence had been written "3.6" by hand. Deriving the
    // major.minor from the same version the chips use is the only spelling
    // that cannot go stale.
    var mm = v.split('.').slice(0, 2).join('.');
    var mms = document.querySelectorAll('.ver-mm');
    for (var j = 0; j < mms.length; j++) mms[j].textContent = mm;
  }

  function fmtMB(b) { return Math.round(b / 1048576) + ' MB'; }

  function wireDownloadLinks(rel) {
    if (!rel || !rel.assets) return;
    var assets = rel.assets;
    function find(re) { for (var i = 0; i < assets.length; i++) if (re.test(assets[i].name)) return assets[i]; return null; }
    // electron-builder names the portable target "Khayt-<version>.exe" and the
    // NSIS installer "Khayt-Setup-<version>.exe". Neither carries the word
    // "portable", so the portable build is identified by exclusion.
    function findPortable() {
      for (var i = 0; i < assets.length; i++) {
        var n = assets[i].name;
        if (/\.exe$/i.test(n) && !/setup/i.test(n) && !/\.blockmap$/i.test(n)) return assets[i];
      }
      return null;
    }
    var map = { 'mac-dmg': find(/arm64\.dmg$/i), 'win-exe': find(/setup.*\.exe$/i), 'win-portable': findPortable(), 'linux-appimage': find(/\.AppImage$/i), 'linux-deb': find(/\.deb$/i) };
    Object.keys(map).forEach(function (key) {
      var a = map[key]; if (!a) return;
      var link = document.querySelector('[data-dl="' + key + '"]');
      if (!link) return;
      link.setAttribute('href', a.browser_download_url);
      link.removeAttribute('target');
      link.removeAttribute('rel');
      var sz = link.querySelector('.b');
      if (sz) { var arch = sz.textContent.split('\u00b7')[0].trim(); sz.textContent = arch + ' \u00b7 ' + fmtMB(a.size); }
    });
  }

  /* ---------- GitHub releases (stable + beta + changelog) ---------- */
  // Compare versions like "3.0.0-beta.11" — numeric core, then a stable release
  // ranks above a prerelease of the same core, then beta number. Returns >0 if a>b.
  // (The GitHub API does NOT return releases in version order, so we must sort.)
  function cmpVer(a, b) {
    function parse(v) {
      var m = /^(\d+)\.(\d+)\.(\d+)(?:-([a-z]+)\.?(\d+)?)?$/i.exec(String(v).replace(/^v/, ''));
      if (!m) return null;
      return { core: [+m[1], +m[2], +m[3]], pre: m[4] ? (m[4] + '.' + (m[5] || 0)) : '', preNum: m[5] ? +m[5] : 0, isPre: !!m[4] };
    }
    var pa = parse(a), pb = parse(b);
    if (!pa || !pb) return String(b).localeCompare(String(a));
    for (var i = 0; i < 3; i++) if (pa.core[i] !== pb.core[i]) return pa.core[i] - pb.core[i];
    if (pa.isPre !== pb.isPre) return pa.isPre ? -1 : 1; // stable > prerelease of same core
    return pa.preNum - pb.preNum;
  }

  function shortNote(rel) {
    // releases.json carries the note already made (scripts/make-releases.js);
    // only the API fallback has a raw body to cut one from.
    // Notes come from GitHub as plain English text: escape them (the row is
    // built as HTML) and, on /ar/, mark them English so they read LTR with an
    // English voice rather than as broken Arabic.
    var line = (rel.note || releaseNote(rel.body) || rel.name || rel.tag_name || '').replace(/^[>\s]+/, '');
    var safe = line.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    return { en: safe, ar: '<span lang="en" dir="ltr">' + safe + '</span>' };
  }

  // The first sentence of the body's first PARAGRAPH, as one line. Release
  // bodies are hard-wrapped, so the first line used to be the note and it
  // stopped mid-sentence: "Money that adds up for shops that add tax on top,
  // since 3.11.3. Individual". The paragraph goes on "Individual entries are
  // kept below; this is what changed for you.", which means nothing repeated
  // on every row here, so only its first sentence is kept. Unwrap markdown
  // links to their text, too: the note is rendered as plain text, so an
  // un-stripped `[README](https://…)` printed its own brackets and URL on the
  // page. scripts/make-releases.js does the same — keep them in step.
  function releaseNote(body) {
    var paras = String(body || '').replace(/\r/g, '').split(/\n\s*\n/);
    for (var i = 0; i < paras.length; i++) {
      var lines = paras[i].split('\n').map(function (l) { return l.trim(); })
        .filter(function (l) { return l && !/^#/.test(l); });
      if (!lines.length) continue;
      return lines.join(' ').replace(/^[-*>\s]+/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim()
        // . ! or ? then a space and a capital: the dots in "3.11.3" end nothing.
        .replace(/^(.*?[.!?])\s+[A-Z][\s\S]*$/, '$1');
    }
    return '';
  }

  // releases.json rows, in the shape the API returns, so everything below
  // reads one shape whichever source answered.
  function fromSiteFile(r) {
    return { tag_name: r.tag, name: r.name, prerelease: r.prerelease, draft: false,
      published_at: r.date, note: r.note, html_url: r.html_url, assets: r.assets };
  }

  function fetchReleases() {
    if (!window.fetch) return;
    function json(url, opts) {
      return fetch(url, opts).then(function (r) { return r.ok ? r.json() : null; });
    }
    // releases.json first: same origin, ~13KB, written by the sync-release
    // workflow (scripts/make-releases.js). The GitHub API is the fallback —
    // 192KB, and 60 requests an hour per IP shared by everyone behind it.
    json('releases.json')
      .then(function (d) {
        return d && d.releases && d.releases.length ? d.releases.map(fromSiteFile) : null;
      }, function () { return null; })
      .then(function (rels) {
        // 30, not 12: a long beta run pushes the newest STABLE out of a 12-release
        // window, and then there is no stable to point the download buttons at.
        // 3.6.0 alone shipped 19 betas plus 4 rcs.
        return rels || json('https://api.github.com/repos/khaytapp/Khayt/releases?per_page=30',
          { headers: { 'Accept': 'application/vnd.github+json' } });
      })
      .then(function (rels) {
        if (!rels || !rels.length) return;
        // The API does not guarantee version order — collect, then sort by semver.
        var pub = [];
        for (var i = 0; i < rels.length; i++) {
          var rel = rels[i];
          if (rel.draft) continue;
          pub.push({ v: String(rel.tag_name).replace(/^v/, ''), rel: rel, beta: !!rel.prerelease });
        }
        pub.sort(function (a, b) { return cmpVer(b.v, a.v); }); // newest first
        var stable = null, beta = null;
        for (var j = 0; j < pub.length; j++) {
          if (!stable && !pub[j].beta) stable = pub[j];
          if (!beta && pub[j].beta) beta = pub[j];
        }
        // Only surface the beta channel when a prerelease is actually newer than
        // stable — after a stable release the latest beta is older, so hide it.
        if (beta && stable && cmpVer(beta.v, stable.v) <= 0) beta = null;
        // The curated list is the BACKBONE of the release history, not a fallback.
        // GitHub supplies only what it is authoritative about: publish dates, and
        // any stable release newer than the newest one written up here.
        //
        // Two things this avoids. Overwriting wholesale put the same boilerplate
        // body on every row, in English even in Arabic. And filtering that same
        // window down to stable leaves almost nothing — a beta run fills the page,
        // so after 3.6.0 shipped a 12-release window held exactly one stable.
        //
        // Prereleases are deliberately absent: the beta button on the download card
        // is where they belong. Listing them here buried every stable release.
        var dates = {}, known = {}, newest = '';
        for (var d = 0; d < pub.length; d++) { dates[pub[d].v] = (pub[d].rel.published_at || '').slice(0, 10); }
        for (var c = 0; c < CHANGELOG.length; c++) {
          known[CHANGELOG[c].v] = true;
          if (!CHANGELOG[c].beta && (!newest || cmpVer(CHANGELOG[c].v, newest) > 0)) newest = CHANGELOG[c].v;
        }
        // Only a stable release NEWER than anything written up above earns a row of
        // its own, so a release that ships before someone writes the copy still
        // appears (with its boilerplate body) instead of silently missing. Older
        // uncurated patches are left out rather than padding the list with rows
        // that all read "See README for full release notes."
        var fresh = pub.filter(function (e) {
          return !e.beta && !known[e.v] && cmpVer(e.v, newest) > 0;
        }).map(function (e) {
          return { v: e.v, date: dates[e.v] || '', beta: false, d: shortNote(e.rel) };
        });
        var cl = fresh.concat(CHANGELOG.filter(function (e) { return !e.beta; }).map(function (e) {
          return { v: e.v, date: dates[e.v] || e.date, beta: false, d: e.d };
        })).sort(function (a, b) { return cmpVer(b.v, a.v); }).slice(0, 5);
        if (stable) { CHANNELS.stable = { v: stable.v, assets: stable.rel.assets }; }
        if (beta) {
          CHANNELS.beta = { v: beta.v, assets: beta.rel.assets };
          var bbtn = document.querySelector('#dlChannel .ver-beta');
          if (bbtn) bbtn.textContent = 'v' + beta.v;
          // The markup ships the beta tab disabled, because "no beta" is the
          // normal state and a tab that is live before the fetch resolves is a
          // tab that can be clicked into an empty channel.
          var betaOn = document.querySelector('#dlChannel [data-channel="beta"]');
          if (betaOn) { betaOn.disabled = false; betaOn.style.opacity = ''; betaOn.removeAttribute('title'); }
        } else {
          // no beta channel published — disable beta button gracefully
          var betaBtn = document.querySelector('#dlChannel [data-channel="beta"]');
          if (betaBtn) { betaBtn.disabled = true; betaBtn.style.opacity = '0.5'; betaBtn.querySelector('.ver-beta').textContent = '—'; betaBtn.title = t('dl.nobeta'); }
        }
        if (cl.length) { CHANGELOG = cl; buildChangelog(); }
        // refresh visible channel
        applyChannel();
      })
      .catch(function () {});
  }

  // The native Mac app's download comes from its own Sparkle feed, which the
  // Mac release pushes to this site. Every khayt-mac release is a prerelease, so
  // GitHub's /releases/latest has nothing to point at and quietly landed on the
  // release list instead of a file. The feed's enclosure is the file Sparkle
  // itself installs, so the button and the updater cannot disagree. The static
  // href (the release list) is what a reader without JS gets.
  function macFeed() {
    var links = document.querySelectorAll('[data-mac-feed]');
    if (!links.length || !window.fetch || !window.DOMParser) return;
    fetch('mac/appcast.xml', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.text() : null; })
      .then(function (xml) {
        if (!xml) return;
        var item = new DOMParser().parseFromString(xml, 'application/xml').querySelector('item');
        var enc = item && item.querySelector('enclosure');
        var url = enc && enc.getAttribute('url');
        if (url && /^https:\/\/github\.com\/KhaytApp\/khayt-mac\/releases\/download\//.test(url))
          for (var i = 0; i < links.length; i++) links[i].href = url;
        // The version text follows the feed too. The release edits it in
        // index.html, but ar/index.html is only regenerated by the next site
        // PR, so /ar/ showed alpha.86 while / showed beta.1.
        var title = item && item.querySelector('title');
        var ver = title && title.textContent.trim();
        var span = document.querySelector('[data-mac-version]');
        if (span && ver && /^\d+\.\d+\.\d+(-[a-z]+\.\d+)?$/.test(ver))
          span.textContent = span.textContent.replace(/^\S+/, ver);
      })
      .catch(function () {});
  }

  // TEMPORARY referral banner (Turki, Dec 11; #refBanner in index.html; Figma 99:828). Delete
  // with it. CSS scroll-snap does the moving; this only turns it about every
  // 6 s, wires the dots and the pause button, and says "Slide n of 2" when the
  // visitor changes slide (never for the automatic turns, which would chatter).
  // It stops while the pointer is over it or focus is in it, and never turns by
  // itself for someone who asked for reduced motion.
  function refBanner() {
    var box = document.getElementById('refBanner');
    if (!box || box.hidden) return;
    var track = document.getElementById('refTrack');
    var slides = track.children, dots = box.querySelectorAll('.ref-dot');
    var btn = document.getElementById('refPause'), status = document.getElementById('refStatus');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var paused = false, hover = false, focus = false, cur = 0, settled = 0, byUser = true, pending = -1, raf = 0;
    function nearest() {
      var tr = track.getBoundingClientRect(), c = tr.left + tr.width / 2, best = 0, d = Infinity;
      for (var i = 0; i < slides.length; i++) {
        var r = slides[i].getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - c);
        if (x < d) { d = x; best = i; }
      }
      return best;
    }
    function mark(i) {
      if (i === cur) return;
      cur = i;
      for (var k = 0; k < dots.length; k++) {
        if (k === i) dots[k].setAttribute('aria-current', 'true'); else dots[k].removeAttribute('aria-current');
      }
    }
    // Scroll the track only (never scrollIntoView, which can move the page).
    // The behaviour comes from the CSS: smooth, unless reduced motion is asked for.
    function go(i, user) {
      byUser = user; pending = i; mark(i);
      track.scrollBy({ left: slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left });
    }
    function settle() {
      pending = -1;
      var i = nearest();
      mark(i);
      if (i !== settled) {
        settled = i;
        if (byUser) status.textContent = t('ban.status').replace('{n}', String(i + 1));
      }
      byUser = true;
    }
    track.addEventListener('scroll', function () {
      if (pending >= 0 || raf) return;
      raf = requestAnimationFrame(function () { raf = 0; mark(nearest()); });
    }, { passive: true });
    if ('onscrollend' in window) track.addEventListener('scrollend', settle);
    else {
      var still = 0;
      track.addEventListener('scroll', function () { clearTimeout(still); still = setTimeout(settle, 150); }, { passive: true });
    }
    for (var k = 0; k < dots.length; k++) {
      dots[k].addEventListener('click', function () {
        var i = +this.getAttribute('data-go');
        if (i !== nearest()) go(i, true);
      });
    }
    function setPaused(p) {
      paused = p;
      btn.classList.toggle('is-paused', p);
      var key = p ? 'ban.play' : 'ban.pause';
      btn.setAttribute('data-i18n-aria', key);
      btn.setAttribute('aria-label', t(key));
    }
    btn.addEventListener('click', function () { setPaused(!paused); });
    setPaused(reduce.matches);
    if (reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) setPaused(true); });
    box.addEventListener('mouseenter', function () { hover = true; });
    box.addEventListener('mouseleave', function () { hover = false; });
    // Focus on a slide or a dot stops it; focus on the pause button itself
    // doesn't, so "Play" plays straight away.
    box.addEventListener('focusin', function (e) { focus = e.target !== btn; });
    box.addEventListener('focusout', function (e) { focus = !!(e.relatedTarget && box.contains(e.relatedTarget) && e.relatedTarget !== btn); });
    setInterval(function () {
      if (paused || hover || focus || document.hidden || pending >= 0) return;
      go((nearest() + 1) % slides.length, false);
    }, 6000);
    box.classList.add('is-live');
  }

  // Gliding to a section is for clicks on this page, not for arriving on it (styles.css).
  window.addEventListener('load', function () {
    setTimeout(function () { document.documentElement.classList.add('ready'); }, 300);
  });
  document.addEventListener('DOMContentLoaded', function () {
    // An explicit ?lang= in the link beats whatever this browser last chose:
    // someone following an Arabic link wants the Arabic page, even if they
    // read the site in English yesterday.
    // On / a reader who chose another language (or followed an old ?lang=ar
    // link) is sent to that language's page; /ar/, /de/ and the rest are
    // always their own language.
    var saved = 'en';
    try { saved = localStorage.getItem('khayt-lang') || 'en'; } catch (e) {}
    try {
      var q = new URL(window.location.href).searchParams.get('lang');
      if (q === 'en' || PAGE_LANGS.indexOf(q) !== -1) saved = q;
    } catch (e) {}
    if (PAGE_LANG !== 'en') saved = PAGE_LANG;
    else if (PAGE_LANGS.indexOf(saved) !== -1) { goLang(saved); return; }
    else saved = 'en';
    addLang(DICT); addLang(CHANGELOG);
    flip();
    nav();
    langToggle();
    channelToggle();
    heroForOS();
    pickComputer();
    footerYear();
    applyLang(saved);
    refBanner();
    fetchReleases();
    macFeed();
  });
})();
