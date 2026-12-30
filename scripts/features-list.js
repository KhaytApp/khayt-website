/* Everything Khayt does: which app has it, and where its line leads.
   The words are in features-text/<code>.json, the pages in make-features.js.

   apps: m = Mac, d = Windows and Linux, i = iPhone. A mark says that somebody
     with the RELEASED app can reach it and that the line is true there.
     Checked on 27 Dec 2026 in the code of 4.17.2, 4.0.0-beta.50 and the
     iPhone build of 23 December. Check again at every release.
   cloud: true = needs Khayt Cloud, 'part' = one part of the line does.
   to: the page about it; "features/#group" when there is none yet.
   menu: also in the Features menu, four per group. */
'use strict';

const g = (id, icon, ...items) => ({ id, icon, items: items.map(([id2, apps, to, o]) => ({ id: id2, apps, to: to || 'features/#' + id, ...o })) });
const M = { menu: true }, C = { cloud: true }, P = { cloud: 'part' };

const GROUPS = [
  g('quotes', 'tag',
    ['calc', 'mdi', '3d-print-pricing/', M],
    ['quote', 'md', 'help/quote/', { ...M, ...P }],
    ['sliced', 'md', '', M],
    ['catalogue', 'mdi', '', M],
    ['tiers', 'md'],
    ['quoteform', 'md', 'help/quote-form/', C],
    ['aiquote', 'md']),
  g('jobs', 'board',
    ['board', 'mdi', '3d-print-shop-software/', M],
    ['live', 'mdi', 'help/printer/', M],
    ['send', 'mdi', 'help/send-to-printer/', M],
    ['schedule', 'md', '', M],
    ['pause', 'mdi'],
    ['cameras', 'mdi'],
    ['timelapse', 'md'],
    ['qc', 'mdi'],
    ['care', 'mdi'],
    ['repeat', 'md'],
    ['kiosk', 'md'],
    ['eod', 'mdi']),
  g('stock', 'spool',
    ['spools', 'mdi', 'filament-inventory/', M],
    ['low', 'mdi', '', M],
    ['po', 'mdi', 'help/purchase-orders/', M],
    ['import', 'md', 'help/spoolman/', M],
    ['labels', 'mdi', 'help/spools/'],
    ['nfc', 'i'],
    ['supplies', 'md'],
    ['colour', 'md'],
    ['waste', 'mdi']),
  g('invoices', 'receipt',
    ['invoice', 'mdi', '3d-print-vat-invoices/', M],
    ['payments', 'mdi', 'help/payment/', M],
    ['tax', 'md', 'help/vat-return/', M],
    ['expenses', 'mdi', '', M],
    ['credit', 'mdi', 'help/credit-note/'],
    ['payplans', 'mdi'],
    ['gift', 'd'],
    ['accountant', 'md'],
    ['receipt', 'i']),
  g('files', 'folder',
    ['orca', 'md', 'connectors/', M],
    ['library', 'mdi', 'help/library/', M],
    ['convert', 'md', '', M],
    ['vault', 'mi', 'help/vault/', { ...M, ...C }],
    ['linked', 'md', 'help/library/'],
    ['dups', 'md'],
    ['hueforge', 'md'],
    ['makerrun', 'mi'],
    ['sell', 'm', '', C]),
  g('customers', 'user',
    ['customer', 'mdi', '', M],
    ['tracking', 'md', 'help/tracking/', { ...M, ...C }],
    ['page', 'md', 'cloud/', { ...M, ...C }],
    ['messages', 'md', '', M],
    ['loyalty', 'd'],
    ['campaigns', 'd'],
    ['ratings', 'md'],
    ['portfolio', 'mdi'],
    ['statements', 'mdi']),
  g('team', 'cloud',
    ['staff', 'mdi', 'help/staff-sign-in/', { ...M, ...C }],
    ['sync', 'mdi', 'help/sync/', { ...M, ...C }],
    ['reports', 'mdi', '', M],
    ['iphone', 'i', '#iphone', M],
    ['backup', 'md', 'help/backup/', P],
    ['pins', 'md'],
    ['locations', 'md'],
    ['ask', 'md'],
    ['menubar', 'm'],
    ['live2', 'i', 'help/notifications/'],
    ['siri', 'i'],
    ['offline', 'md'],
    ['languages', 'mdi']),
];

// Being built, as on the home page ("What's coming"). A line moves up into its
// group in the release that has it.
const SOON = ['s.store', 's.library', 's.iphone'];

module.exports = { GROUPS, SOON };
