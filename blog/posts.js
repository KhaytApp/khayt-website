/* ============================================================
   KHAYT — the blog index, as one list
   ------------------------------------------------------------
   blog/index.html renders from this, so adding a post is: write the post file,
   add one entry here, add one <url> to sitemap.xml. Newest first. The index's
   cards are prerendered from it too (scripts/prerender.js), and CI fails if
   they were not re-rendered.

   `date` is the date the thing being written about actually happened — a
   release date comes from the release, not from when the post was typed.
   `updated`, when a post has one, is the date it last changed in substance;
   it is the post's dateModified, and without it that is `date`.

   `d` is the summary on the index card and in the feed, and can run long.
   `m` is the page's meta description, which search results cut at about 160
   characters, so it is the same summary with the lead sentence first and the
   rest trimmed to fit — CI holds both languages to 50–160.
   ============================================================ */
(function (root) {
  'use strict';
  root.KHAYT_POSTS = [
  {
    slug: 'khayt-for-orcaslicer-0-2-4',
    date: '2026-12-24',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt for OrcaSlicer 0.2.4: see why a file wasn’t sent',
      ar: 'خيط لـ OrcaSlicer ‏0.2.4: اعرف لماذا لم يُرسَل الملف'
    },
    d: {
      en: 'The Khayt tab in OrcaSlicer now says when a file won’t be sent, lets you send it again, and can follow Khayt to a new address without pairing again.',
      ar: 'يخبرك تبويب خيط في OrcaSlicer الآن حين لن يُرسَل الملف، ويتيح لك إرساله مرة أخرى، ويتبع خيط إلى عنوانه الجديد من دون إقران جديد.'
    },
    m: {
      en: 'Khayt for OrcaSlicer 0.2.4 says when a file won’t be sent, lets you send it again, and follows Khayt to a new address without pairing again.',
      ar: 'خيط لـ OrcaSlicer ‏0.2.4 يخبرك حين لن يُرسَل الملف، ويتيح إرساله مرة أخرى، ويتبع خيط إلى عنوانه الجديد من دون إقران جديد.'
    }
  },
  {
    slug: 'mac-beta-50',
    date: '2026-12-24',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Mac beta.50: check files that Khayt sliced',
      ar: 'ماك beta.50: راجع الملفات التي قطّعها خيط'
    },
    d: {
      en: 'Fixes beta.49 freezing when you press Review in the sync notice. Also: Khayt could slice a file such as an STL with the bed too cold or with the wrong material settings, so check those files before you print them.',
      ar: 'تصلح تجمّد beta.49 عند الضغط على «مراجعة» في تنبيه المزامنة. وكان يمكن أيضاً أن يقطّع خيط ملفاً مثل STL بلوح أبرد مما ينبغي أو بإعدادات خامة أخرى، فراجع هذه الملفات قبل أن تطبعها.'
    },
    m: {
      en: 'Fixes beta.49 freezing when you press Review. Also check files that Khayt sliced, such as an STL, before you print: the bed could be too cold.',
      ar: 'تصلح تجمّد beta.49 عند الضغط على «مراجعة». وراجع أيضاً الملفات التي قطّعها خيط، مثل STL، قبل طباعتها: قد يكون اللوح أبرد مما ينبغي.'
    }
  },
  {
    slug: 'khayt-4-17-2',
    date: '2026-12-24',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 4.17.2: check files that Khayt sliced',
      ar: 'خيط 4.17.2: راجع الملفات التي قطّعها خيط'
    },
    d: {
      en: 'Khayt could slice a file such as an STL without the printer’s own start and end commands, with PLA settings for another material, or with the bed too cold. Check those files before you print them.',
      ar: 'كان يمكن أن يقطّع خيط ملفاً مثل STL دون أوامر البداية والنهاية الخاصة بالطابعة، أو بإعدادات PLA لخامة أخرى، أو بلوح أبرد مما ينبغي. راجع هذه الملفات قبل أن تطبعها.'
    },
    m: {
      en: 'Khayt could slice a file such as an STL without the printer’s own commands, with the wrong material settings or a cold bed. Check before you print.',
      ar: 'كان يمكن أن يقطّع خيط ملفاً مثل STL دون أوامر الطابعة، أو بإعدادات خامة أخرى، أو بلوح أبرد مما ينبغي. راجع ملفاتك قبل الطباعة.'
    }
  },
  {
    slug: 'mac-beta-49',
    date: '2026-12-24',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Mac beta.49: a change could be lost in sync',
      ar: 'ماك beta.49: تغيير قد يضيع في المزامنة'
    },
    d: {
      en: 'Beta.49 of the Mac app fixes sync: when two devices changed the same job, one change, even a payment, could be lost without a message. Update Khayt on all your computers.',
      ar: 'تصلح beta.49 من تطبيق ماك المزامنة: حين يغيّر جهازان الطلب نفسه، كان يمكن أن يضيع أحد التغييرين، حتى لو كان دفعة، دون أي رسالة. حدّث خيط على كل حواسيبك.'
    },
    m: {
      en: 'Mac beta.49: when two devices changed the same job, one change, even a payment, could be lost without a message. Update Khayt on all your computers.',
      ar: 'ماك beta.49: حين يغيّر جهازان الطلب نفسه، كان يمكن أن يضيع أحد التغييرين، حتى لو كان دفعة، دون رسالة. حدّث خيط على كل حواسيبك.'
    }
  },
  {
    slug: 'khayt-4-17-1',
    date: '2026-12-24',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 4.17.1: a change could be lost in sync',
      ar: 'خيط 4.17.1: تغيير قد يضيع في المزامنة'
    },
    d: {
      en: 'Khayt 4.17.1 for Windows and Linux fixes sync: when two devices changed the same job, one change, even a payment, could be lost without a message. Update Khayt on all your computers.',
      ar: 'يصلح خيط 4.17.1 لويندوز ولينكس المزامنة: حين يغيّر جهازان الطلب نفسه، كان يمكن أن يضيع أحد التغييرين، حتى لو كان دفعة، دون أي رسالة. حدّث خيط على كل حواسيبك.'
    },
    m: {
      en: 'Khayt 4.17.1 for Windows and Linux: when two devices changed the same job, one change, even a payment, could be lost. Update all your computers.',
      ar: 'خيط 4.17.1 لويندوز ولينكس: حين يغيّر جهازان الطلب نفسه، كان يمكن أن يضيع أحد التغييرين، حتى لو كان دفعة. حدّث كل حواسيبك.'
    }
  },
  {
    slug: 'khayt-4-17',
    date: '2026-12-23',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 4.17: convert your Bambu projects again',
      ar: 'خيط 4.17: أعد تحويل مشاريع Bambu'
    },
    d: {
      en: 'Khayt 4.17 for Windows and Linux stops files made for another printer before they are sliced or sent. Convert original Bambu projects again before you print them. A paired iPhone can now send a print, pause or stop one, and watch a printer’s camera.',
      ar: 'يوقف خيط 4.17 لويندوز ولينكس الملفات المجهّزة لطابعة أخرى قبل تقطيعها أو إرسالها. أعد تحويل مشاريع Bambu الأصلية قبل طباعتها. وصار الآيفون المقترن يرسل طباعة، ويوقفها مؤقتاً أو نهائياً، ويشاهد كاميرا الطابعة.'
    },
    m: {
      en: 'Khayt 4.17 for Windows and Linux: convert original Bambu projects again before printing. Your iPhone can now send, pause and stop prints.',
      ar: 'خيط 4.17 لويندوز ولينكس: أعد تحويل مشاريع Bambu الأصلية قبل الطباعة. وصار الآيفون يرسل الطباعة ويوقفها.'
    }
  },
  {
    slug: 'mac-beta-48',
    date: '2026-12-23',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Mac beta.48: convert your Bambu projects again',
      ar: 'ماك beta.48: أعد تحويل مشاريع Bambu'
    },
    d: {
      en: 'Beta.48 of the Mac app stops files made for another printer before they are sliced or sent. Convert original Bambu projects again before you print them. It also works with the iPhone beta’s remote camera, purchase orders and invoice numbers.',
      ar: 'النسخة beta.48 من تطبيق ماك توقف الملفات المجهّزة لطابعة أخرى قبل تقطيعها أو إرسالها. أعد تحويل مشاريع Bambu الأصلية قبل طباعتها. وتعمل أيضاً مع الكاميرا عن بُعد وأوامر الشراء وأرقام الفواتير في آيفون التجريبي.'
    },
    m: {
      en: 'Mac beta.48: convert original Bambu projects again before printing. Files for the wrong printer are stopped, and the iPhone beta can do more with the Mac.',
      ar: 'ماك beta.48: أعد تحويل مشاريع Bambu الأصلية قبل الطباعة. وتُوقَف ملفات الطابعات الأخرى، ويفعل آيفون التجريبي المزيد مع الماك.'
    }
  },
  {
    slug: 'khayt-4-16',
    date: '2026-12-21',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 4.16: invoice numbers for jobs made on a phone',
      ar: 'خيط 4.16: أرقام الفواتير لطلبات الهاتف'
    },
    d: {
      en: 'Khayt 4.16 for Windows and Linux gives a job made on a paired iPhone its invoice number when it reaches the shop’s computer, works with the iPhone beta’s purchase orders, keeps three-decimal currencies to the fils, and sorts linked folders as the Mac does.',
      ar: 'يمنح خيط 4.16 لويندوز ولينكس الطلبَ الذي يُنشأ على آيفون مقترن رقمَ فاتورته حين يصل إلى حاسوب الورشة، ويعمل مع أوامر الشراء في آيفون التجريبي، ويحفظ العملات ذات المنازل الثلاث حتى الفلس، ويفرز المجلدات المرتبطة كما يفعل ماك.'
    },
    m: {
      en: 'Khayt 4.16 for Windows and Linux: invoice numbers for phone jobs, purchase orders from the iPhone beta, and money kept to the fils.',
      ar: 'خيط 4.16 لويندوز ولينكس: أرقام الفواتير لطلبات الهاتف، وأوامر الشراء من آيفون التجريبي، والمبالغ حتى الفلس.'
    }
  },
  {
    slug: 'iphone-beta-2026-12-21',
    date: '2026-12-21',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'iPhone beta: your team, Fail QC and the Mac’s words',
      ar: 'آيفون التجريبي: فريقك، وتسجيل فشل الفحص، وكلمات ماك'
    },
    d: {
      en: 'A new iPhone beta for everyone on TestFlight: Team in Settings, Fail QC, Cancel job, Delivered and Duplicate job, a new look and the Mac’s words. Four more parts work once the next Mac update is out.',
      ar: 'نسخة تجريبية جديدة من تطبيق آيفون لكل المختبرين في TestFlight: «الفريق» في الإعدادات، و«تسجيل فشل الفحص»، وإلغاء الطلب و«تم التسليم» وتكرار الطلب، ومظهر جديد وكلمات ماك. وأربعة أجزاء أخرى تعمل مع تحديث ماك القادم.'
    },
    m: {
      en: 'A new iPhone beta for everyone on TestFlight: Team, Fail QC, Cancel job, Delivered and Duplicate job, a new look and the Mac’s words.',
      ar: 'نسخة تجريبية جديدة من تطبيق آيفون لكل المختبرين في TestFlight: الفريق، وتسجيل فشل الفحص، وإلغاء الطلب وتكراره، ومظهر جديد وكلمات ماك.'
    }
  },
  {
    slug: 'khayt-for-orcaslicer-0-2-3',
    date: '2026-12-20',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt for OrcaSlicer 0.2.3: each file stays with its shop',
      ar: 'خيط لـ OrcaSlicer ‏0.2.3: كل ملف يبقى لمتجره'
    },
    d: {
      en: 'When you pair the Khayt tab in OrcaSlicer again, a file still waiting to send no longer goes to the new pairing, and files sent before say they were sent under an earlier pairing.',
      ar: 'حين تقرن تبويب خيط في OrcaSlicer من جديد، لا يذهب الملف الذي ما زال ينتظر الإرسال إلى الإقران الجديد، وتقول الملفات المرسلة قبله إنها أُرسلت في إقران سابق.'
    },
    m: {
      en: 'Khayt for OrcaSlicer 0.2.3 sends a file only to the shop it was exported for, and marks files sent under an earlier pairing.',
      ar: 'خيط لـ OrcaSlicer ‏0.2.3 يرسل الملف إلى المتجر الذي صُدِّر له فقط، ويميّز الملفات المرسلة في إقران سابق.'
    }
  },
  {
    slug: 'mac-beta-47',
    date: '2026-12-19',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Mac beta.47: cameras that keep up',
      ar: 'ماك beta.47: كاميرات تواكب الطابعة'
    },
    d: {
      en: 'Beta.47 of the Mac app: a printer’s camera fills its card again and refreshes at the printer’s own rate, a paired iPhone keeps it awake on Wi-Fi, and a paired phone can fail a job at QC.',
      ar: 'النسخة beta.47 من تطبيق ماك: كاميرا الطابعة تملأ بطاقتها من جديد وتُحدَّث بسرعة الطابعة نفسها، وآيفون المقترن يبقيها مستيقظة عبر Wi-Fi، ويستطيع الهاتف المقترن إفشال طلب في فحص الجودة.'
    },
    m: {
      en: 'Mac beta.47: printer cameras fill their card again and refresh at the printer’s rate, and a paired iPhone can fail a job at QC.',
      ar: 'ماك beta.47: كاميرات الطابعات تملأ بطاقاتها من جديد وتُحدَّث بسرعة الطابعة، ويستطيع آيفون المقترن إفشال طلب في فحص الجودة.'
    }
  },
  {
    slug: 'khayt-4-15',
    date: '2026-12-19',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 4.15 and Mac beta.46: report from the app',
      ar: 'خيط 4.15 وماك beta.46: البلاغ من التطبيق'
    },
    d: {
      en: 'Report a problem or idea from inside the Windows and Linux app and the Mac beta, for the beta thank-you. Today has one layout on every computer, Record payment takes this payment, money has thousands separators, and invoices print your own tax words. The iPhone beta follows.',
      ar: 'أبلغ عن مشكلة أو فكرة من داخل تطبيق ويندوز ولينكس ونسخة ماك التجريبية، ضمن شكرًا لمختبري خيط. وصار لشاشة «اليوم» ترتيب واحد على كل حاسوب، ويأخذ تسجيل الدفعة هذه الدفعة وحدها، وصارت المبالغ بفواصل الآلاف، وتطبع الفواتير اسم ضريبتك أنت. ويتبعها آيفون التجريبي.'
    },
    m: {
      en: 'Khayt 4.15 and Mac beta.46: report a problem or idea from the app, one Today on every computer, and invoices in your own tax words.',
      ar: 'خيط 4.15 وماك beta.46: البلاغ عن مشكلة أو فكرة من التطبيق، و«اليوم» واحد على كل حاسوب، وفواتير باسم ضريبتك.'
    }
  },
  {
    slug: 'khayt-for-orcaslicer-0-2-2',
    date: '2026-12-17',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt for OrcaSlicer 0.2.2: shop prices in the slicer',
      ar: 'خيط لـ OrcaSlicer ‏0.2.2: أسعار متجرك في برنامج التقطيع'
    },
    d: {
      en: 'The Khayt tab in OrcaSlicer can now show your shop’s price for the plate you just exported, worked out by Khayt on the shop’s own computer. Prices stay off until the owner turns them on and chooses which slicers may see them.',
      ar: 'صار تبويب خيط في OrcaSlicer يعرض سعر متجرك للّوحة التي صدّرتها للتو، يحسبه خيط على حاسوب المتجر نفسه. تبقى الأسعار مطفأة حتى يفعّلها المالك ويختار برامج التقطيع التي يحق لها رؤيتها.'
    },
    m: {
      en: 'Khayt for OrcaSlicer 0.2.2 shows your shop’s price for the plate you just exported, worked out by Khayt. Off until the owner turns it on.',
      ar: 'خيط لـ OrcaSlicer ‏0.2.2 يعرض سعر متجرك للّوحة التي صدّرتها للتو، يحسبه خيط. مطفأ حتى يفعّله المالك.'
    }
  },
  {
    slug: 'revopoint-referral',
    date: '2026-12-10',
    tag: { en: 'Referral', ar: 'إحالة' },
    t: {
      en: 'Revopoint (referral link)',
      ar: 'Revopoint (رابط إحالة)'
    },
    d: {
      en: 'A link to a Revopoint campaign. This is a referral link; we may earn a reward if you back it.',
      ar: 'رابط إلى حملة من Revopoint. هذا رابط إحالة؛ قد نحصل على مكافأة إن دعمت الحملة.'
    },
    m: {
      en: 'A link to a Revopoint campaign. This is a referral link; we may earn a reward if you back it.',
      ar: 'رابط إلى حملة من Revopoint. هذا رابط إحالة؛ قد نحصل على مكافأة إن دعمت الحملة.'
    }
  },
  {
    slug: 'snowpod-referral',
    date: '2026-12-10',
    tag: { en: 'Referral', ar: 'إحالة' },
    t: {
      en: 'Snowpod: real metal 3D printing (referral link)',
      ar: 'Snowpod: طباعة ثلاثية الأبعاد بالمعدن الحقيقي (رابط إحالة)'
    },
    d: {
      en: 'A link to the Snowpod campaign, for real metal 3D printing. This is a referral link; we may earn a reward if you back it.',
      ar: 'رابط إلى حملة Snowpod للطباعة ثلاثية الأبعاد بالمعدن الحقيقي. هذا رابط إحالة؛ قد نحصل على مكافأة إن دعمت الحملة.'
    },
    m: {
      en: 'A link to the Snowpod campaign for real metal 3D printing. This is a referral link; we may earn a reward if you back it.',
      ar: 'رابط إلى حملة Snowpod للطباعة ثلاثية الأبعاد بالمعدن الحقيقي. هذا رابط إحالة؛ قد نحصل على مكافأة إن دعمت الحملة.'
    }
  },
  {
    slug: 'khayt-4-14',
    date: '2026-12-09',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 4.14 and Mac beta.45: pairing by number, money kept',
      ar: 'خيط 4.14 وماك beta.45: الإقران بالرقم، والمال محفوظ'
    },
    d: {
      en: 'Phones now pair by number only, money paid above a bill is kept as owed back to the customer, and an issued invoice keeps the tax and seller it was issued with. Credit notes show the VAT they give back, and several jobs or customers can be handled at once. In the Windows and Linux app and the Mac beta.',
      ar: 'الهواتف تقترن الآن بالرقم وحده، والمال المدفوع فوق الفاتورة يُحفظ مستحقاً للعميل، والفاتورة الصادرة تحتفظ بالضريبة والبائع اللذين صدرت بهما. ويعرض الإشعار الدائن الضريبة التي يردّها، ويمكن التعامل مع عدة طلبات أو عملاء معاً. في تطبيق ويندوز ولينكس ونسخة ماك التجريبية.'
    },
    m: {
      en: 'Khayt 4.14 and Mac beta.45: phones pair by number, money paid above a bill is kept as owed back, and invoices keep what they were issued with.',
      ar: 'خيط 4.14 وماك beta.45: الهواتف تقترن بالرقم، والمال المدفوع فوق الفاتورة يُحفظ مستحقاً للعميل، والفواتير تبقى كما صدرت.'
    }
  },
  {
    slug: 'khayt-4-13',
    date: '2026-12-03',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 4.13 and Mac beta.44: right head, proof on video',
      ar: 'خيط 4.13 وماك beta.44: الرأس الصحيح، وإثبات بالفيديو'
    },
    d: {
      en: 'Slice & print now goes to the right printer and the head that holds the filament, a print’s time-lapse can be kept as proof, each printer shows how often its prints come out right, and a job is never made twice. In the Mac beta, the Windows and Linux app and the iPhone beta.',
      ar: '«قطّع واطبع» يذهب الآن إلى الطابعة الصحيحة والرأس الذي يحمل الخيط، ويمكن حفظ الفيديو المتسارع للطباعة كإثبات، وتعرض كل طابعة كم مرة تنجح طباعاتها، ولا يُنشأ الطلب مرتين أبداً. في نسخة ماك التجريبية، وتطبيق ويندوز ولينكس، ونسخة الآيفون التجريبية.'
    },
    m: {
      en: 'Khayt 4.13 and Mac beta.44: Slice & print picks the right printer and head, a time-lapse kept as proof, and a success rate for each printer.',
      ar: 'خيط 4.13 وماك beta.44: «قطّع واطبع» يختار الطابعة والرأس الصحيحين، وفيديو متسارع يُحفظ كإثبات، ومعدل نجاح لكل طابعة.'
    }
  },
  {
    slug: 'khayt-for-orcaslicer',
    date: '2026-12-03',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt for OrcaSlicer: export or send, it is in your inbox',
      ar: 'خيط لبرنامج OrcaSlicer: صدّر أو أرسل، فيصل الملف إلى صندوقك'
    },
    d: {
      en: 'A plugin for OrcaSlicer sends the plate you export or send straight to Khayt, with its print time and grams, and shows your queue in a tab. It pairs on your own network, on Mac, Windows and Linux, and never sees a customer.',
      ar: 'إضافة لبرنامج OrcaSlicer ترسل اللوح الذي تصدّره أو ترسله مباشرة إلى خيط، مع مدة الطباعة والغرامات، وتعرض قائمة طلباتك في تبويب. تقترن عبر شبكتك أنت، على ماك وويندوز ولينكس، ولا ترى أي عميل أبداً.'
    },
    m: {
      en: 'Khayt for OrcaSlicer sends the plate you export or send straight to your shop’s inbox and shows your queue in a tab. It pairs on your own network.',
      ar: 'خيط لبرنامج OrcaSlicer يرسل اللوح الذي تصدّره أو ترسله مباشرة إلى صندوق ورشتك، ويعرض قائمة طلباتك في تبويب. ويقترن عبر شبكتك أنت.'
    }
  },
  {
    slug: 'khayt-4-11',
    date: '2026-11-20',
    tag: { en: 'Update', ar: 'تحديث' },
    t: {
      en: 'Khayt 4.11: one job page, costs counted once',
      ar: 'خيط 4.11: صفحة واحدة للمهمة وتكاليف تُحسب مرة'
    },
    d: {
      en: 'Since 3 November: the Windows and Linux app went from 4.2 to 4.11, the Mac beta from 19 to 42, and the iPhone gained printer care and finished-print photos. Labour is counted once, printers read busy when they are busy, and only the right people can send a print. Plus what we are working on next.',
      ar: 'منذ 3 نوفمبر: انتقل تطبيق ويندوز ولينكس من 4.2 إلى 4.11، والنسخة التجريبية للماك من 19 إلى 42، واكتسب الآيفون العناية بالطابعات وصور الطبعات المنتهية. العمالة تُحسب مرة واحدة، والطابعة المشغولة تظهر مشغولة، ولا يرسل طبعة إلا من يحق له. وما نعمل عليه بعد ذلك.'
    },
    m: {
      en: 'Khayt 4.11 and Mac beta.42: a job page, labour counted once, printers read correctly, role checks on sending, and what comes next.',
      ar: 'خيط 4.11 والإصدار التجريبي 42 للماك: صفحة للمهمة، والعمالة تُحسب مرة، وحالة الطابعات صحيحة، والصلاحيات عند الإرسال، وما التالي.'
    }
  },
  {
    slug: 'version-4',
    date: '2026-11-03',
    tag: { en: 'Update', ar: 'تحديث' },
    t: {
      en: 'Khayt 4: nine languages, HueForge and a store quote form',
      ar: 'خيط 4: تسع لغات وHueForge ونموذج عرض سعر للمتجر'
    },
    d: {
      en: 'Two weeks after the Mac beta: the Windows and Linux app is version 4 too, the Mac speaks nine languages and gained the vault, a new library and a quote form, and paid plans now have their terms.',
      ar: 'بعد أسبوعين من النسخة التجريبية للماك: تطبيق ويندوز ولينكس صار الإصدار 4 أيضاً، والماك يتحدث تسع لغات واكتسب الخزنة ومكتبة جديدة ونموذج عرض سعر، وللخطط المدفوعة الآن شروطها.'
    },
    m: {
      en: 'Khayt 4: the Mac beta in nine languages, HueForge on Windows and Linux, the vault, a store quote form and terms for paid plans.',
      ar: 'خيط 4: النسخة التجريبية للماك بتسع لغات، وHueForge على ويندوز ولينكس، والخزنة، ونموذج عرض سعر للمتجر، وشروط الخطط المدفوعة.'
    }
  },
  {
    slug: 'mac-beta',
    date: '2026-10-21',
    tag: { en: 'Mac', ar: 'ماك' },
    t: {
      en: 'Khayt for macOS is in beta',
      ar: 'خيط لماك صار إصداراً تجريبياً'
    },
    d: {
      en: 'Eighty-six alphas later, the native Mac app is a beta, and it is now Khayt on the Mac. What “beta” means here, what happens to the cross-platform app on macOS, and the two small things the app sends.',
      ar: 'بعد ستة وثمانين إصدار ألفا، صار تطبيق ماك الأصلي إصداراً تجريبياً، وهو الآن خيط على ماك. ماذا تعني «تجريبي» هنا، وما مصير التطبيق العابر للمنصّات على ماك، والشيئان الصغيران اللذان يرسلهما التطبيق.'
    },
    m: {
      en: 'Eighty-six alphas later, the native Mac app is a beta, and now Khayt on the Mac. What that means, and what happens to the cross-platform app.',
      ar: 'بعد ستة وثمانين إصدار ألفا، صار تطبيق ماك الأصلي إصداراً تجريبياً، وهو الآن خيط على ماك. ماذا يعني ذلك، وما مصير التطبيق العابر للمنصّات.'
    }
  },
  {
    slug: 'mac-first',
    date: '2026-09-18',
    tag: { en: 'Direction', ar: 'الاتجاه' },
    t: {
      en: 'The Mac app leads now, and the cross-platform app follows',
      ar: 'تطبيق ماك يتقدّم الآن، والنسخة العابرة للمنصّات تتبعه'
    },
    d: {
      en: 'Khayt for macOS and the iPhone companion are where the work goes from here. The Windows and Linux app keeps being maintained and keeps getting the same features — weeks later, not never. What that means if you are running Khayt today.',
      ar: 'خيط لماك وتطبيق الآيفون المرافق هما وجهة العمل من الآن. وتطبيق ويندوز ولينكس يبقى مدعوماً ويأخذ المزايا نفسها — بعد أسابيع، لا أبداً. وهذا ما يعنيه ذلك إن كنت تشغّل خيط اليوم.'
    },
    m: {
      en: 'Khayt for macOS and the iPhone companion lead from here. The Windows and Linux app stays maintained and gets the same features — weeks later, not never.',
      ar: 'خيط لماك وتطبيق الآيفون المرافق يتقدّمان من الآن. وتطبيق ويندوز ولينكس يبقى مدعوماً ويأخذ المزايا نفسها — بعد أسابيع، لا أبداً.'
    }
  },
  {
    slug: 'native-mac-alpha',
    date: '2026-09-14',
    tag: { en: 'Mac', ar: 'ماك' },
    t: {
      en: 'Khayt for macOS, rebuilt native — where the alpha stands',
      ar: 'خيط لماك، مبنيّ من جديد — أين وصل إصدار الألفا'
    },
    d: {
      en: 'Not Electron in a Mac costume: real Mac windows, the menu bar, Quick Look, Shortcuts. What it already does, what an alpha means for a shop’s book, and why the Windows and Linux app is not going anywhere.',
      ar: 'ليس إلكترون بزيّ ماك: نوافذ ماك حقيقية، وشريط القوائم، وQuick Look، والاختصارات. ما يفعله الآن، وماذا يعني وصف "ألفا" لدفتر ورشة، ولماذا لن يختفي تطبيق ويندوز ولينكس.'
    },
    m: {
      en: 'Not Electron in a Mac costume: real Mac windows, the menu bar, Quick Look, Shortcuts. What it already does, and what an alpha means for a shop’s book.',
      ar: 'ليس إلكترون بزيّ ماك: نوافذ ماك حقيقية، وشريط القوائم، وQuick Look، والاختصارات. ما يفعله الآن، وماذا يعني وصف "ألفا" لدفتر ورشة.'
    }
  },
  {
    slug: 'what-the-cloud-sends',
    date: '2026-09-14',
    tag: { en: 'Cloud', ar: 'السحابة' },
    t: {
      en: 'What the optional cloud actually sends',
      ar: 'ما تُرسله السحابة الاختيارية فعلياً'
    },
    d: {
      en: '"In the cloud" is not one thing. Some of Khayt’s nine online services never transmit readable data at all; some send a single link; some talk to an account you opened yourself. Here is the difference, service by service.',
      ar: '"سحابي" ليس وصفاً واحداً. فبعض خدمات خيط التسع لا ترسل بيانات مقروءة أبداً، وبعضها يرسل رابطاً واحداً، وبعضها يخاطب حساباً فتحته أنت. إليك الفرق، خدمةً خدمة.'
    },
    m: {
      en: 'Some of Khayt’s nine online services never send readable data at all, some send a single link, some talk to an account you opened. Service by service.',
      ar: 'بعض خدمات خيط التسع لا ترسل بيانات مقروءة أبداً، وبعضها يرسل رابطاً واحداً، وبعضها يخاطب حساباً فتحته أنت. إليك الفرق، خدمةً خدمة.'
    }
  },
  {
    slug: 'khayt-3-7',
    date: '2026-09-11',
    tag: { en: 'Release', ar: 'إصدار' },
    t: {
      en: 'Khayt 3.7: costs measured, not guessed',
      ar: 'خيط 3.7: تكاليف مقيسة، لا مخمَّنة'
    },
    d: {
      en: 'A model dropped on the calculator becomes a quote; a finished job reports the filament and hours it actually used, and the next estimate corrects itself. Plus tax that behaves the way your country does, in thirty presets.',
      ar: 'نموذج تُسقطه على الحاسبة يصير عرض سعر؛ ومهمة منتهية تُبلّغ بالخيط والساعات التي استُهلكت فعلاً، فيصحّح التقدير التالي نفسه. وضريبة تتصرّف كما تتصرّف في بلدك، بثلاثين إعداداً جاهزاً.'
    },
    m: {
      en: 'Khayt 3.7 turns a model dropped on the calculator into a quote, and each finished job\'s real filament and hours correct the next estimate. Plus 30 tax presets.',
      ar: 'في خيط 3.7 يصير النموذج الذي تُسقطه على الحاسبة عرض سعر، وتصحّح كل مهمة منتهية التقدير التالي بخيطها وساعاتها الفعلية. وثلاثون إعداداً ضريبياً جاهزاً.'
    }
  }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
