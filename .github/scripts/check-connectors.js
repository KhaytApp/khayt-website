#!/usr/bin/env node
/* ============================================================
   Check connectors/: the public list the Khayt apps poll once a day
   (khaytapp.com/connectors/index.json), the manifests it names, and the
   slicer plugin file people download from /connectors/.
   ------------------------------------------------------------
   - every .json under connectors/ parses;
   - every `connector` entry's file is at connectors/<id>/<version>.json, its
     url is https://khaytapp.com/connectors/<id>/<version>.json, and its bytes
     match the index's size and sha256 (so it must never be reformatted);
   - every `slicer` entry (a plugin that runs inside a slicer, e.g. Khayt for
     OrcaSlicer) names a file under https://khaytapp.com/connectors/, that
     file is here, and its bytes match the entry's size and sha256. OrcaSlicer
     checks no signature or hash itself, so this row is the only proof of
     what the download is: a plugin file that no entry names is refused;
   - a plugin file is a .whl, or a .zip named khayt-orca-<version>.zip whose
     version is the entry's. Any other .zip is refused;
   - nothing else under connectors/ is left unlisted. The pages
     (index.html, help/index.html) are the only files that are not data.

   The signatures are checked in the workflows by the Khayt app's own
   `sign-connector.js verify-index` (public keys only). While the list is
   still the "_placeholder" seed, only parsing is checked here, no plugin
   file may be present, and the deploy refuses to serve it.

     node .github/scripts/check-connectors.js [DIR]   # DIR defaults to the repo
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(process.argv[2] || path.resolve(__dirname, '..', '..'));
const DIR = path.join(ROOT, 'connectors');
const FEED = 'https://khaytapp.com/connectors/';
const PAGES = new Set(['index.html', 'help/index.html']);
// Files a slicer installs. A new slicer host adds its own extension here and
// to DIRS in assemble-site.js.
const PACKAGE_EXT = ['.whl', '.zip'];
// OrcaSlicer's plugin ships as a .zip with the .whl inside. No other .zip belongs here.
const ZIP_NAME = /^khayt-orca-(\d+\.\d+\.\d+)\.zip$/;
const problems = [];

const all = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else all.push(path.relative(DIR, p).split(path.sep).join('/'));
  }
})(DIR);

const parsed = {};
const packages = [];
for (const f of all) {
  if (PAGES.has(f)) continue;
  if (path.extname(f) === '.zip' && !ZIP_NAME.test(path.basename(f))) { problems.push(`connectors/${f}: a .zip here must be named khayt-orca-<version>.zip`); continue; }
  if (PACKAGE_EXT.includes(path.extname(f))) { packages.push(f); continue; }
  if (!f.endsWith('.json')) { problems.push(`connectors/${f}: only the pages, .json and ${PACKAGE_EXT.join('/')} files belong here`); continue; }
  try { parsed[f] = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); }
  catch (e) { problems.push(`connectors/${f}: not valid JSON (${e.message})`); }
}

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

/** The file an entry points at must be here and be exactly the bytes it says. */
function checkBytes(what, rel, e) {
  let bytes;
  try { bytes = fs.readFileSync(path.join(DIR, rel)); } catch (_) { problems.push(`connectors/${rel} is listed but not here`); return; }
  if (!Number.isInteger(e.size)) problems.push(`${what}: no size`);
  else if (bytes.length !== e.size) problems.push(`connectors/${rel}: ${bytes.length} bytes, index says ${e.size}`);
  if (!/^[0-9a-f]{64}$/.test(String(e.sha256))) problems.push(`${what}: no sha256`);
  else if (sha256(bytes) !== e.sha256) problems.push(`connectors/${rel}: sha256 differs from the index (was it rebuilt or reformatted?)`);
}

const list = parsed['index.json'];
if (!list) problems.push('connectors/index.json is missing or invalid');
else if (list._placeholder) {
  for (const f of packages) problems.push(`connectors/${f}: a plugin file cannot be here while index.json is the unsigned placeholder`);
  if (!problems.length) console.log('check-connectors: index.json is still the placeholder; only parsing was checked');
} else {
  // A cross-check needing no key; sign-connector.js verify-index (in the workflows)
  // is the authority and also checks the signature, serial, expiry and keys.
  const named = new Set(['index.json']);
  const namedPackages = new Set();
  for (const e of list.entries || []) {
    if (!e || typeof e !== 'object') continue;
    const what = `${e.kind} ${e.id}@${e.version}`;
    if (e.kind === 'connector') {
      const rel = `${e.id}/${e.version}.json`;
      named.add(rel);
      if (e.url !== FEED + rel) problems.push(`${what}: url is ${e.url}`);
      checkBytes(what, rel, e);
    } else if (e.kind === 'slicer') {
      const url = String(e.url || '');
      const rel = url.startsWith(FEED) ? decodeURIComponent(url.slice(FEED.length)) : '';
      // One folder down at most, no dot segments, and a package extension:
      // the row cannot point outside connectors/ or at a page.
      if (!rel || rel.split('/').some((s) => !s || s === '.' || s === '..') || !PACKAGE_EXT.includes(path.extname(rel))) {
        problems.push(`${what}: url must be ${FEED}<folder>/<file> (${PACKAGE_EXT.join(' or ')}), not ${e.url}`);
        continue;
      }
      namedPackages.add(rel);
      if (path.extname(rel) === '.zip') {
        const m = ZIP_NAME.exec(path.basename(rel));
        if (!m || m[1] !== e.version) problems.push(`${what}: the file must be khayt-orca-${e.version}.zip, not ${path.basename(rel)}`);
      }
      checkBytes(what, rel, e);
    }
    // Any other kind: devices ignore kinds they do not know, and so does this.
  }
  for (const f of Object.keys(parsed)) if (!named.has(f)) problems.push(`connectors/${f} is not in index.json`);
  for (const f of packages) if (!namedPackages.has(f)) problems.push(`connectors/${f} is not named by a slicer entry in index.json: an unlisted plugin file is never served`);
}

if (problems.length) { console.error('check-connectors:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log(`check-connectors: ${Object.keys(parsed).length} list/manifest file(s), ${packages.length} plugin file(s) OK`);
