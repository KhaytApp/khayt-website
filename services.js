/* ============================================================
   KHAYT — services.html
   ------------------------------------------------------------
   Two things: render the plan cards, and render the nine cloud services as one
   table: what each does, what it sends, who receives it.

   Every row of that table restates something the app or the home page already
   says about that service. Nothing here describes behaviour that is only
   claimed on this page — if a row cannot be traced back to the service's own
   description in cloud-features.js, it does not belong here.
   ============================================================ */
(function (window) {
  'use strict';

  // Keyed by position in window.KHAYT_CLOUD so the two lists stay aligned.
  // `to` is deliberately blunt: "Khayt's sync server", a named third party you
  // hold the account with, or the customer you sent a link to.
  var SENDS = [
    {
      what: { en: 'Your shop’s data, encrypted on your machine first', ar: 'بيانات ورشتك، مشفّرة على جهازك أولاً' },
      to:   { en: 'The sync server — which only ever holds ciphertext', ar: 'خادم المزامنة — ولا يحمل إلا نصاً مشفّراً' }
    },
    {
      what: { en: 'The same encrypted shop data, shared with the staff you invite', ar: 'نفس بيانات الورشة المشفّرة، مشتركة مع من تدعوهم' },
      to:   { en: 'The sync server, and the people you gave a role to', ar: 'خادم المزامنة، ومن منحتهم دوراً' }
    },
    {
      what: { en: 'Only what you publish: the products, prices and promo codes you put on the page', ar: 'فقط ما تنشره: المنتجات والأسعار ورموز الخصم التي تضعها' },
      to:   { en: 'Khayt Cloud, which hosts it readably, and anyone with the shop page link — it is a public page', ar: 'سحابة خيط التي تستضيفها بصيغة مقروءة، وأي شخص لديه رابط الصفحة — فهي صفحة عامة' }
    },
    {
      what: { en: 'One order’s details and stage — received, printing, finishing, ready — with the customer’s email, the payment link and any messages', ar: 'تفاصيل طلب واحد ومرحلته — مُستلم، قيد الطباعة، التشطيب، جاهز — مع بريد العميل ورابط الدفع وأي رسائل' },
      to:   { en: 'Khayt Cloud, which holds it readably until you unpublish it, and the customer you sent that order’s link to', ar: 'سحابة خيط التي تحفظه بصيغة مقروءة حتى تلغي نشره، والعميل الذي أرسلت إليه رابط ذلك الطلب' }
    },
    {
      what: { en: 'A star rating and a comment, written by the customer', ar: 'تقييم بالنجوم وتعليق، يكتبهما العميل' },
      to:   { en: 'Back to you, and onto the product page as an average', ar: 'إليك، وإلى صفحة المنتجات كمتوسط' }
    },
    {
      what: { en: 'The order update, and the customer’s phone number', ar: 'تحديث الطلب، ورقم هاتف العميل' },
      to:   { en: 'Twilio, the WhatsApp Cloud API, Unifonic or your own webhook — your account, your choice', ar: 'Twilio أو WhatsApp Cloud API أو Unifonic أو ويب هوك خاص بك — حسابك واختيارك' }
    },
    {
      what: { en: 'The question you typed and the shop figures needed to answer it', ar: 'السؤال الذي كتبته وأرقام الورشة اللازمة للإجابة' },
      to:   { en: 'The AI provider whose key you entered — the key itself stays on your machine', ar: 'مزوّد الذكاء الاصطناعي الذي أدخلت مفتاحه — والمفتاح نفسه يبقى على جهازك' }
    },
    {
      what: { en: 'Nothing on its own — it forecasts from usage already on your machine', ar: 'لا شيء بذاته — يتوقّع من استهلاك موجود أصلاً على جهازك' },
      to:   { en: 'Your supplier, only once you send the purchase order it drafted', ar: 'مورّدك، وفقط حين تُرسل أمر الشراء الذي صاغه' }
    },
    {
      what: { en: 'Paid invoices, on the accounting webhook — the labels themselves print locally', ar: 'الفواتير المدفوعة عبر ويب هوك المحاسبة — أمّا الملصقات فتُطبع محلياً' },
      to:   { en: 'An https address you set — for example a bridge to QuickBooks, Zoho or Xero — one way, and only if you set one', ar: 'عنوان https تحدّده أنت — مثلاً جسر إلى QuickBooks أو Zoho أو Xero — باتجاه واحد، وفقط إن حدّدته' }
    }
  ];

  window.PAGE_STRINGS = {
    'sv.riyal': { en: 'Saudi riyal', ar: 'ريال سعودي' },
    'sv.free': { en: 'The app is free, and always will be. Nothing is charged today either: every Cloud plan is free while the Cloud is in beta.', ar: 'التطبيق مجاني، وسيبقى كذلك. ولا يُحصَّل شيء اليوم أيضاً: كل خطط السحابة مجانية ما دامت تجريبية.' },
    'sv.what.eyebrow': { en: 'What it does', ar: 'ما تقدّمه' },
    'sv.what.h2': { en: 'What you get when you switch it on', ar: 'ما تحصل عليه حين تشغّلها' },
    'sv.c1.t': { en: 'Sync between computers', ar: 'المزامنة بين الحواسيب' },
    'sv.c1.d': { en: 'Your shop’s book on more than one computer, end-to-end encrypted. The server only ever holds data it cannot read.', ar: 'دفتر ورشتك على أكثر من حاسوب، مشفّراً من طرف إلى طرف. لا يحمل الخادم إلا بيانات لا يستطيع قراءتها.' },
    'sv.c1.go': { en: 'How sync works', ar: 'كيف تعمل المزامنة' },
    'sv.c2.t': { en: 'Your phone, away from the shop', ar: 'هاتفك بعيداً عن الورشة' },
    'sv.c2.d': { en: 'Changes you make on the road go to the cloud. On the Mac, “Check the cloud…” brings them into the book. See your printers and pause, resume or stop a print from anywhere, while the shop’s computer is on.', ar: 'تذهب تغييراتك وأنت خارج الورشة إلى السحابة، وعلى الماك يُدخلها «فحص السحابة…» إلى الدفتر. وترى طابعاتك وتوقف الطباعة مؤقتاً أو تستأنفها أو توقفها نهائياً من أي مكان، ما دام حاسوب الورشة يعمل.' },
    'sv.c2.go': { en: 'What works away', ar: 'ما يعمل بعيداً عن الورشة' },
    'sv.c3.t': { en: 'Your team', ar: 'فريقك' },
    'sv.c3.d': { en: 'Invite staff as manager, operator or viewer. Everyone works on the same shop, and the app enforces what each role can do.', ar: 'ادعُ موظفيك بدور مدير أو مشغّل أو مشاهد. يعمل الجميع على الورشة نفسها، ويفرض التطبيق ما يستطيعه كل دور.' },
    'sv.c3.go': { en: 'Team accounts', ar: 'حسابات الفريق' },
    'sv.c4.t': { en: 'A copy off the computer', ar: 'نسخة خارج الحاسوب' },
    'sv.c4.d': { en: 'An encrypted copy of your book leaves every night, to Google Drive, a folder or a storage bucket. Free with an account.', ar: 'نسخة مشفّرة من دفترك تغادر الحاسوب كل ليلة، إلى Google Drive أو مجلد أو حاوية تخزين. مجانية مع الحساب.' },
    'sv.c4.go': { en: 'Backups', ar: 'النسخ الاحتياطي' },
    'sv.c5.t': { en: 'Pages for your customers', ar: 'صفحات لعملائك' },
    'sv.c5.d': { en: 'A public product page, a tracking link for each order, quotes your customer can approve or ask to change, and reviews, so customers can see their order without calling you.', ar: 'صفحة منتجات عامة، ورابط تتبّع لكل طلب، وعروض أسعار يستطيع عميلك الموافقة عليها أو طلب تعديلها، وتقييمات، فيرى العميل طلبه دون أن يتصل بك.' },
    'sv.c5.go': { en: 'Order tracking', ar: 'تتبّع الطلبات' },
    'sv.c6.t': { en: 'Your printers’ cameras, from anywhere', ar: 'كاميرات طابعاتك من أي مكان' },
    'sv.c6.d': { en: 'Watch a printer from your iPhone, through Khayt Cloud, while the shop’s computer is on. Khayt Cloud can’t see the picture.', ar: 'شاهد الطابعة من الآيفون عبر سحابة خيط، ما دام حاسوب الورشة يعمل. ولا تستطيع سحابة خيط رؤية الصورة.' },
    'sv.faq.eyebrow': { en: 'Questions', ar: 'أسئلة' },
    'sv.faq.h2': { en: 'Common questions', ar: 'أسئلة شائعة' },
    'sv.faq.q1': { en: 'Is Khayt free?', ar: 'هل خيط مجاني؟' },
    'sv.faq.a1': { en: 'Yes. The app is free, with every feature, and needs no account. Only the hosted Khayt Cloud has paid plans, and none of them is charged during the beta.', ar: 'نعم. التطبيق مجاني بكل مزاياه ولا يحتاج حساباً. الخطط المدفوعة لسحابة خيط المستضافة وحدها، ولا يُحصَّل أيٌّ منها أثناء التجربة.' },
    'sv.faq.q2': { en: 'Do I need Khayt Cloud?', ar: 'هل أحتاج سحابة خيط؟' },
    'sv.faq.a2': { en: 'No. Without it Khayt runs on your computer, offline, with nothing to sign up for. Turn the Cloud on only for the part you want.', ar: 'لا. من دونها يعمل خيط على حاسوبك دون اتصال، ودون أي تسجيل. شغّل من السحابة الجزء الذي تريده فقط.' },
    'sv.faq.q4': { en: 'What does a free account include?', ar: 'ماذا يشمل الحساب المجاني؟' },
    'sv.faq.a4': { en: 'Encrypted sync and the nightly off-site backup. Create the account in Khayt for Windows or Linux; the Mac and iPhone apps sign in to it.', ar: 'المزامنة المشفّرة والنسخة الاحتياطية الليلية خارج الحاسوب. أنشئ الحساب في خيط لويندوز أو لينكس، ثم سجّل الدخول به في تطبيقي الماك والآيفون.' },
    'sv.faq.q5': { en: 'Can Khayt read my synced shop?', ar: 'هل يستطيع خيط قراءة ورشتي المتزامنة؟' },
    'sv.faq.a5': { en: 'No. It is encrypted on your machine with a passphrase that never leaves it, so Khayt can’t reset it for you. The recovery key you saved at sign-up lets you choose a new one, on Windows, Linux or the Mac.', ar: 'لا. تُشفَّر على جهازك بعبارة مرور لا تغادره أبداً، فلا يستطيع خيط إعادة تعيينها نيابةً عنك. ويتيح لك مفتاح الاسترداد الذي حفظته عند التسجيل اختيار عبارة جديدة، على ويندوز أو لينكس أو ماك.' },
    'sv.faq.q6': { en: 'Can I watch my printer’s camera from away?', ar: 'هل أشاهد كاميرا الطابعة وأنا بعيد عن الورشة؟' },
    'sv.faq.a6': { en: 'Yes, on the iPhone. The shop’s computer sends a still every few seconds, only while you watch. It has to be on, with Khayt open and signed in to Khayt Cloud, and unlocked on Windows and Linux. The picture is sealed with your shop’s key, so Khayt Cloud can’t see it. Cameras that need the printer’s own key, and RTSP cameras, don’t show on the phone.', ar: 'نعم، على الآيفون. يرسل حاسوب الورشة صورة كل بضع ثوانٍ، أثناء مشاهدتك فقط. ويجب أن يكون مشغّلاً، وخيط مفتوحاً عليه ومسجّل الدخول إلى سحابة خيط، وغير مقفل على ويندوز ولينكس. والصورة مختومة بمفتاح ورشتك، فلا تراها سحابة خيط. ولا تظهر على الهاتف الكاميرات التي تحتاج مفتاح الطابعة نفسها، ولا كاميرات RTSP.' },
    'sv.faq.q9': { en: 'Can I see all the customer pages I’ve published?', ar: 'هل يمكنني رؤية كل صفحات العملاء التي نشرتها؟' },
    'sv.faq.a9': { en: 'Yes. The shop’s owner signs in at cloud.khaytapp.com/account and opens “Customer pages”: it lists every order and quote page your shop has online. Search by number, email or amount, open a page, or take it down. A page stays down for good only if its job was deleted. Otherwise it comes back at the job’s next change, unless you unpublish it in the Khayt app. A branch has its own account.', ar: 'نعم. يسجّل مالك الورشة الدخول في ⁨cloud.khaytapp.com/ar/account⁩ ويفتح «صفحات العملاء»: تعرض كل صفحات الطلبات وعروض الأسعار المنشورة لورشتك. ابحث بالرقم أو البريد الإلكتروني أو المبلغ، وافتح صفحة أو أزلها. لا تبقى الصفحة مُزالة نهائياً إلا إذا حُذف طلبها، وإلا فإنها تعود عند أول تغيير في الطلب، ما لم تُلغِ نشرها من تطبيق خيط. ولكل فرع حسابه.' },
    'sv.faq.q7': { en: 'What happens if I turn it off?', ar: 'ماذا يحدث إن أوقفتها؟' },
    'sv.faq.a7': { en: 'Khayt goes back to working offline. Your book stays on your computer.', ar: 'يعود خيط إلى العمل دون اتصال، ويبقى دفترك على حاسوبك.' },
    'sv.faq.q8': { en: 'Which currency am I charged in?', ar: 'بأي عملة أدفع؟' },
    'sv.faq.a8': { en: 'Saudi riyals. Dollar prices are the Saudi riyal price ÷ 3.75, rounded up, before VAT.', ar: 'بالريال السعودي. أسعار الدولار هي السعر بالريال السعودي مقسوماً على 3.75 ومقرّباً إلى الأعلى، قبل ضريبة القيمة المضافة.' },
    'sv.plans.eyebrow': { en: 'Plans', ar: 'الخطط' },
    'sv.plans.h2': { en: 'Plans and prices', ar: 'الخطط والأسعار' },
    'sv.plans.sub': { en: 'Only the hosted Cloud has paid plans. The crossed-out prices are not charged during the beta. Create the account or join a team in Khayt for Windows or Linux. The Vault is turned on from the Mac app.', ar: 'الخطط المدفوعة لسحابة خيط المستضافة وحدها. ولا تُحصَّل الأسعار المشطوبة أثناء الفترة التجريبية. وأنشئ الحساب أو انضم إلى فريق في خيط لويندوز أو لينكس. أما الخزنة فتُفعَّل من تطبيق الماك.' },
    'sv.plans.monthly': { en: 'Monthly', ar: 'شهري' },
    'sv.plans.annual': { en: 'Annual', ar: 'سنوي' },
    'sv.plans.perMonth': { en: 'per shop / month', ar: 'لكل ورشة / شهرياً' },
    'sv.plans.perYear': { en: 'per shop / year', ar: 'لكل ورشة / سنوياً' },
    'sv.plans.forever': { en: 'forever', ar: 'للأبد' },
    'sv.plans.freeNow': { en: 'Free forever, no account needed', ar: 'مجاني للأبد، بلا حساب' },
    'sv.plans.betaNow': { en: 'Free during beta', ar: 'مجاني أثناء التجربة' },
    'sv.plans.featured': { en: 'Most shops', ar: 'أغلب الورش' },
    'sv.plans.soon': { en: 'Not built yet', ar: 'لم يُبنَ بعد' },
    'sv.plans.fees': { en: 'Selling files (Creator and Studio): Khayt takes 0% commission. Buyers pay at your own Stripe, Lemon Squeezy or Gumroad checkout and the money goes to you; only that provider’s own fees apply. For comparison, as each site states it, checked on 6 November 2026: Cults3D pays designers 80% of the price before VAT; Printables Store takes a 20% fee; MakerWorld takes 10% of commercial-licence memberships, plus PayPal’s fees, and sells no single paid models. They can change these at any time.',
                       ar: 'بيع الملفات (المبدع والاستوديو): لا يأخذ خيط أي عمولة (0%). يدفع المشتري في صفحة الدفع الخاصة بك لدى Stripe أو Lemon Squeezy أو Gumroad ويصلك المال؛ ولا تنطبق إلا رسوم ذلك المزوّد نفسه. وللمقارنة، كما يذكر كل موقع، بتاريخ 6 نوفمبر 2026: يدفع Cults3D للمصمّمين 80% من السعر قبل الضريبة، ويأخذ متجر Printables رسماً قدره 20%، ويأخذ MakerWorld ‏10% من اشتراكات الترخيص التجاري إضافةً إلى رسوم PayPal، ولا يبيع نماذج مدفوعة منفردة. ويمكنهم تغيير ذلك في أي وقت.' },
    'sv.plans.peg': { en: 'Prices are before VAT. VAT is added at checkout only where Khayt has to charge it, by your billing country; Khayt is not registered for VAT anywhere today, so none is added. Monthly dollar prices are the Saudi riyal price ÷ 3.75, rounded up, and the annual dollar price is ten times that. You are charged in Saudi riyals.',
                      ar: 'الأسعار قبل ضريبة القيمة المضافة. وتُضاف الضريبة عند الدفع فقط حيث يلزم خيطاً تحصيلها، بحسب دولة الفوترة لديك؛ وخيط غير مسجّل فيها في أي دولة اليوم، فلا يُضاف شيء. وسعر الدولار الشهري هو السعر بالريال السعودي ÷ 3.75، مقرّباً إلى الأعلى، وسعر الدولار السنوي عشرة أضعافه. والتحصيل بالريال السعودي.' },

    'sv.eyebrow': { en: 'Opt-in · Beta', ar: 'اختياري · تجريبي' },
    'sv.h1': { en: 'Khayt Cloud', ar: 'سحابة خيط' },
    'sv.lede': { en: 'Khayt is free: the whole app, every feature, with no account. Khayt Cloud is the optional part on top. It syncs your shop between computers, keeps your phone working away from the shop, brings in your team, and keeps a copy of your book off the computer.', ar: 'تطبيق خيط مجاني: التطبيق كاملاً، بكل مزاياه، ودون حساب. وسحابة خيط هي الجزء الاختياري فوقه: تزامن ورشتك بين الحواسيب، وتُبقي هاتفك يعمل بعيداً عن الورشة، وتضمّ فريقك، وتحفظ نسخة من دفترك خارج الحاسوب.' },

    'sv.promise.t': { en: 'Off is the default', ar: 'الإيقاف هو الوضع الافتراضي' },
    'sv.promise.d': { en: 'Every service here is off until you set it up, and you can turn each one off again. The app still checks for updates and sends one anonymous install count a day; “Make no internet calls”, in Settings ▸ General ▸ Internet use, stops those too. The Cloud is newer than the app itself and changes between versions, so start offline and switch on only what you want.', ar: 'كل خدمة هنا متوقفة حتى تُعدّها، ويمكنك إيقاف أيٍّ منها لاحقاً. ويظل التطبيق يتحقق من التحديثات ويرسل عدًّا مجهول الهوية للتثبيت مرة في اليوم؛ ويوقف «عدم إجراء أي اتصال بالإنترنت»، في الإعدادات ← «عام» ← «استخدام الإنترنت»، هذين أيضًا. والسحابة أحدث من التطبيق نفسه وتتغيّر بين الإصدارات، فابدأ دون اتصال وشغّل ما تريده فقط.' },

    'sv.sends.eyebrow': { en: 'Plainly', ar: 'بوضوح' },
    'sv.sends.h2': { en: 'What each service does, and what it sends', ar: 'ما تفعله كل خدمة، وما تُرسله' },
    'sv.sends.caption': { en: 'What each online service transmits and to where', ar: 'ما تنقله كل خدمة سحابية وإلى أين' },
    'sv.sends.col1': { en: 'Service', ar: 'الخدمة' },
    'sv.sends.col2': { en: 'What leaves your machine', ar: 'ما يغادر جهازك' },
    'sv.sends.col3': { en: 'Who receives it', ar: 'من يستلمه' },
    'sv.sends.note': { en: 'Where a row names another company, that is an account you open and control. Khayt sends nothing to it until you have entered your own credentials.', ar: 'وحيثما يذكر صفّ شركة أخرى، فهو حساب تفتحه أنت وتتحكم به. ولا يرسل خيط إليها شيئاً قبل أن تُدخل بيانات اعتمادك.' },

    'sv.enc.eyebrow': { en: 'The sync model', ar: 'نموذج المزامنة' },
    'sv.enc.h2': { en: 'The server holds ciphertext it cannot read', ar: 'الخادم يحمل نصاً مشفّراً لا يستطيع قراءته' },

  };

  var BETA = { en: 'BETA', ar: 'تجريبي' };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function str(key, L) {
    var d = window.PAGE_STRINGS[key];
    return d ? d[L] : key;
  }

  /* ---------- The markup, as pure functions ----------
     The plans and the table are built here and nowhere else. The page calls these on
     load and on every switch; scripts/prerender.js calls the same functions in
     Node to write the English grids into services.html, and
     scripts/make-ar-pages.js the Arabic ones into ar/services.html. One
     implementation is what keeps the static HTML and the live render
     byte-identical, so the page does not reflow when this script runs. No
     DOM, no state: everything they show comes in as an argument. */
  var V = {};

  /* The three plans. Rendered from KHAYT_DATA.plans, which is vendored from
     lib/cloud-plans.js in the app repo. While betaFree is true every non-zero
     price is struck through — the figure still shown, because the point of
     publishing it is that nobody meets it as a surprise later. */
  V.plans = function (D, L, cycle, cur) {
    var annual = cycle === 'annual';
    // Riyals: the official symbol, left of the figure in every language
    // (.riyal in styles.css).
    var money = function (n) {
      if (cur !== 'SAR') return esc('$' + n);
      return '<span class="money" dir="ltr"><span class="riyal" role="img" aria-label="' + esc(str('sv.riyal', L)) + '"></span>' + esc(n) + '</span>';
    };
    var html = '';

    for (var i = 0; i < D.plans.length; i++) {
      var p = D.plans[i];
      var amount = annual ? p.annual[cur] : p.price[cur];
      var isFree = amount === 0;
      var strike = !isFree && D.betaFree;

      var cls = 'plan';
      if (p.featured) cls += ' is-featured';
      if (p.soon) cls += ' is-soon';

      var badge = '';
      if (p.soon) badge = '<span class="plan-badge soon">' + esc(str('sv.plans.soon', L)) + '</span>';
      else if (p.featured) badge = '<span class="plan-badge">' + esc(str('sv.plans.featured', L)) + '</span>';

      var period = isFree ? str('sv.plans.forever', L)
        : (annual ? str('sv.plans.perYear', L) : str('sv.plans.perMonth', L));

      var feats = '';
      for (var f = 0; f < p.features.length; f++) {
        feats += '<li>' + esc(p.features[f][L]) + '</li>';
      }

      html += '<article class="' + cls + '">' +
        '<div class="plan-top"><h3>' + esc(p.label[L]) + '</h3>' + badge + '</div>' +
        '<p class="plan-tag">' + esc(p.tagline[L]) + '</p>' +
        '<p class="plan-price"><span class="' + (strike ? 'amt struck' : 'amt') + '">' + money(amount) + '</span>' +
        '<span class="per">' + esc(period) + '</span></p>' +
        '<p class="plan-now' + (isFree ? ' free' : '') + '">' +
        esc(isFree ? str('sv.plans.freeNow', L) : str('sv.plans.betaNow', L)) + '</p>' +
        '<ul class="plan-feats">' + feats + '</ul>' +
        (p.soon
          ? '<span class="btn btn-ghost plan-cta is-dead" aria-disabled="true">' + esc(p.cta[L]) + '</span>'
          : '<a class="btn ' + (p.featured ? 'btn-accent' : 'btn-ghost') + ' plan-cta" href="' + esc(p.href.replace(/#start$/, L === 'ar' ? '#start-ar' : '#start-en')) + '">' + esc(p.cta[L]) + '</a>') +
        '</article>';
    }
    return html;
  };

  /* The nine services: what each does, what leaves the machine, who receives it.
     The row ids are the old service cards' (#svc-0 …), so links to them still
     land on the service. On a phone each row is a stack, and each cell carries
     its own column name; the roles keep it a table there for a screen reader. */
  V.sends = function (list, L) {
    var rows = '';
    var cell = function (key, text) {
      return '<td role="cell"><span class="svc-k">' + esc(str(key, L)) + '</span>' + esc(text) + '</td>';
    };
    for (var j = 0; j < list.length && j < SENDS.length; j++) {
      rows += '<tr role="row" id="svc-' + j + '">' +
        '<th scope="row" role="rowheader">' + esc(list[j].t[L]) + '<span class="svc-d">' + esc(list[j].d[L]) + '</span></th>' +
        cell('sv.sends.col2', SENDS[j].what[L]) +
        cell('sv.sends.col3', SENDS[j].to[L]) +
        '</tr>';
    }
    return rows;
  };

  // What the page shows before anyone touches a control. prerender.js renders
  // this state, so it must be the one the browser starts in.
  V.INITIAL = { cycle: 'monthly', cur: 'USD' };
  // The Arabic copy (make-ar-pages.js) starts in riyals; see curTouched below.
  V.INITIAL_AR = { cycle: 'monthly', cur: 'SAR' };

  // A third language (/<code>/services.html, written by make-ar-pages.js): the
  // { en, ar } pairs this file owns, and a way to give them that language from
  // a map of English -> translation. /<code>/services-text.js puts the map on
  // window before data.js; render.js does data.js's lists, this does ours.
  V.pairs = function () { return [SENDS, BETA, window.PAGE_STRINGS]; };
  V.localise = function (code, T) {
    (function add(o) {
      if (!o || typeof o !== 'object') return;
      if (typeof o.en === 'string' && typeof o.ar === 'string') { o[code] = T[o.en] || o.en; return; }
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) add(o[k]);
    })(V.pairs());
  };
  if (window.KHAYT_T && window.KHAYT_T_LANG) V.localise(window.KHAYT_T_LANG, window.KHAYT_T);

  window.KHAYT_SERVICES = V;

  // In Node (prerender.js, make-ar-pages.js) the markup is all that is wanted.
  if (typeof document === 'undefined') return;

  // Presentation state for the plan cards. Neither is persisted: a price is
  // not a preference, and a reload should show the page's own default.
  var cycle = V.INITIAL.cycle;
  var cur = V.INITIAL.cur;
  // Until someone picks a currency, the Arabic page shows riyals: its readers
  // are mostly Saudi shops, and the plans are priced in SAR at checkout.
  var curTouched = false;

  // The language copies (de, ja, …) are static: site.js never switches them,
  // so their language is the one services-text.js named.
  function lang() {
    var root = document.documentElement;
    if (root.getAttribute('lang') === 'ar') return 'ar';
    return root.hasAttribute('data-static-lang') && window.KHAYT_T_LANG ? window.KHAYT_T_LANG : 'en';
  }

  function renderPlans(L) {
    var grid = document.getElementById('planGrid');
    var D = window.KHAYT_DATA || {};
    if (!grid || !D.plans) return;
    grid.innerHTML = V.plans(D, L, cycle, cur);
  }

  function render() {
    var L = lang();
    if (!curTouched) {
      cur = (L === 'ar' ? V.INITIAL_AR : V.INITIAL).cur;
      var cb = document.querySelectorAll('#curSeg [data-cur]');
      for (var c = 0; c < cb.length; c++) {
        var on = cb[c].getAttribute('data-cur') === cur;
        cb[c].classList.toggle('is-on', on);
        cb[c].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    var list = (window.KHAYT_DATA && window.KHAYT_DATA.cloud) || [];

    renderPlans(L);

    var body = document.getElementById('sendsBody');
    if (body) body.innerHTML = V.sends(list, L);
  }

  /* ---------- Wiring ----------
     One delegated listener on the document: the grids are re-rendered on every
     language change, so anything bound to a card would be bound to a node that
     no longer exists. */
  document.addEventListener('click', function (ev) {
    var seg = ev.target.closest && ev.target.closest('.seg-btn');
    if (seg) {
      if (seg.hasAttribute('data-cycle')) cycle = seg.getAttribute('data-cycle');
      else if (seg.hasAttribute('data-cur')) { cur = seg.getAttribute('data-cur'); curTouched = true; }
      var group = seg.parentNode.children;
      for (var g = 0; g < group.length; g++) {
        var on = group[g] === seg;
        group[g].classList.toggle('is-on', on);
        group[g].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      renderPlans(lang());
    }
  });

  // site.js owns the language and announces every change, including the one it
  // applies on load. Rendering only on DOMContentLoaded would paint the grid in
  // English before site.js had read ?lang=ar.
  document.addEventListener('khayt:lang', render);
})(typeof window !== 'undefined' ? window : globalThis);
