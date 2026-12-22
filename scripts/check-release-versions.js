#!/usr/bin/env node
/* ============================================================
   Does the site name the versions that are actually out?
   ------------------------------------------------------------
   Turki, 20 Dec 2026: "make sure the website is updated every time a new
   version is published". Two bots already write the versions — the hourly
   sync-release workflow (the Windows/Linux download links, releases.json and
   the home page in every language) and the Mac release itself (the Sparkle
   feed and the home page's data-mac-version line). This is the guard that
   they did, and that nothing else on the site still names an older build.

   It asks the public GitHub API for:
     · the newest published desktop release (KhaytApp/Khayt, not a draft and
       not a prerelease — the download button is the stable channel);
     · the newest published Mac release (KhaytApp/khayt-mac, prereleases
       included — the Mac app is in beta, and every beta is public).
   "Newest" is by publish date: the API's own order is not, and its first Mac
   entry was beta.9 on the day this was written, with beta.47 out.

   Then it fails if, on any page in any language (the blog excepted — a post
   about 4.13 should say 4.13):
     · a Khayt download link names another tag or another version's file;
     · a khayt-mac release link names another tag;
     · a data-mac-version line names another version;
     · mac/appcast.xml's newest item is another version;
     · releases.json's newest stable is another release, or another date;
     · there is no news post for the newest of either (blog/posts.js, slug
       khayt-<major>-<minor>[-<patch>] or mac-beta-<n>: the standing order of
       9 Dec 2026 is a post for every published version);
     · a page names a TestFlight build number — nothing checks one yet, so a
       page that starts to must bring a check with it.

     node scripts/check-release-versions.js
     node scripts/check-release-versions.js --api <dir>   # khayt.json + mac.json from disk

   GITHUB_TOKEN (or GH_TOKEN) is used when set, for the rate limit only: both
   repositories are public. RELEASE-SITE-CHECKLIST.md is the human half.
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);
const pages = require('./pages.js');

const argApi = process.argv.indexOf('--api');
const API_DIR = argApi > 0 ? process.argv[argApi + 1] : null;

async function releases(repo, file) {
  if (API_DIR) return JSON.parse(fs.readFileSync(path.join(API_DIR, file), 'utf8'));
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, {
    headers: Object.assign({ Accept: 'application/vnd.github+json', 'User-Agent': 'khayt-website-check' },
      token ? { Authorization: 'Bearer ' + token } : {}),
  });
  if (!res.ok) throw new Error(`${repo}: GitHub answered ${res.status}`);
  const list = await res.json();
  if (!Array.isArray(list) || !list.length) throw new Error(`${repo}: no release list`);
  return list;
}

const newest = list => list.slice().sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)))[0];

(async () => {
  const desk = newest((await releases('KhaytApp/Khayt', 'khayt.json')).filter(r => !r.draft && !r.prerelease));
  const mac = newest((await releases('KhaytApp/khayt-mac', 'mac.json')).filter(r => !r.draft));
  const D = desk.tag_name, DV = D.replace(/^v/, '');
  const M = mac.tag_name, MV = M.replace(/^v/, '');
  const bad = [];

  const isPost = p => /(^|\/)blog\//.test(p);
  for (const p of pages()) {
    if (isPost(p)) continue;
    const html = fs.readFileSync(p, 'utf8');
    for (const m of html.matchAll(/github\.com\/KhaytApp\/Khayt\/releases\/download\/([^/"']+)\/([^"'\s<]+)/gi)) {
      if (m[1] !== D) bad.push(`${p}: download link names ${m[1]}, newest is ${D}`);
      else if (/\d+\.\d+\.\d+/.test(m[2]) && !m[2].includes(DV)) bad.push(`${p}: download file ${m[2]} is not ${DV}`);
    }
    for (const m of html.matchAll(/github\.com\/KhaytApp\/khayt-mac\/releases\/(?:download|tag)\/([^/"']+)/gi)) {
      if (m[1] !== M) bad.push(`${p}: Mac release link names ${m[1]}, newest is ${M}`);
    }
    for (const m of html.matchAll(/<[a-z]+\s[^>]*\bdata-mac-version\b[^>]*>([^<]*)</g)) {
      if (!m[1].trim().startsWith(MV + ' ')) bad.push(`${p}: data-mac-version says "${m[1].trim()}", newest is ${MV}`);
    }
    const tf = html.match(/TestFlight[^<]{0,80}?\bbuild\s+\d+/i);
    if (tf) bad.push(`${p}: names a TestFlight build ("${tf[0]}") — add a check for it here before publishing one`);
  }

  const feed = fs.readFileSync('mac/appcast.xml', 'utf8').match(/<sparkle:shortVersionString>([^<]+)</);
  if (!feed || feed[1] !== MV) bad.push(`mac/appcast.xml: newest item is ${feed ? feed[1] : 'missing'}, newest Mac release is ${MV}`);

  const rel = JSON.parse(fs.readFileSync('releases.json', 'utf8')).releases.find(r => !r.prerelease);
  if (!rel || rel.tag !== D) bad.push(`releases.json: newest stable is ${rel ? rel.tag : 'missing'}, newest is ${D}`);
  else if (rel.date !== String(desk.published_at).slice(0, 10)) bad.push(`releases.json: ${D} dated ${rel.date}, published ${String(desk.published_at).slice(0, 10)}`);

  // The news posts. A patch release gets its own post (khayt-4-15-1); x.y.0 is khayt-4-15.
  global.window = global;
  require(path.join(ROOT, 'blog', 'posts.js'));
  const slugs = new Set((global.KHAYT_POSTS || []).map(p => p.slug));
  const [maj, min, pat] = DV.split('.');
  const deskSlug = `khayt-${maj}-${min}` + (pat && pat !== '0' ? '-' + pat : '');
  if (!slugs.has(deskSlug)) bad.push(`blog: no post "${deskSlug}" for ${D} (one per published version, since 9 Dec 2026)`);
  const beta = MV.match(/-beta\.(\d+)$/);
  const macSlug = beta ? 'mac-beta-' + beta[1] : 'mac-' + MV.replace(/\./g, '-');
  if (!slugs.has(macSlug)) bad.push(`blog: no post "${macSlug}" for Khayt for macOS ${MV}`);

  if (bad.length) {
    console.error(`check-release-versions: ${bad.length} problem(s) — newest desktop ${D}, newest Mac ${M}\n  ` + bad.join('\n  '));
    process.exit(1);
  }
  console.log(`check-release-versions: every page names ${D} (desktop) and ${M} (Mac); both have a post`);
})().catch(e => { console.error('check-release-versions: ' + e.message); process.exit(2); });
