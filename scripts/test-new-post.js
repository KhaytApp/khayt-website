#!/usr/bin/env node
/* ============================================================
   Test: a NEW post goes all the way through the nine languages.
   ------------------------------------------------------------
   In a throwaway copy of the site, this starts a fixture post with
   scripts/new-post.js, gives each of the seven other languages the strings
   `make-ar-pages.js --strings <code>` says it lacks (the English stands in for
   the translation), rebuilds, and checks that every language got the post
   with its own BlogPosting data and a sitemap entry.

   It exists because a post that was fine in English and Arabic once stopped
   make-ar-pages.js dead ("a post's JSON-LD is not built in de yet"), and only
   at the moment someone wrote a real release post.

     node scripts/test-new-post.js
   ============================================================ */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SLUG = 'fixture-post-test';
const CODES = ['de', 'es', 'fr', 'ja', 'pt-br', 'tr', 'zh'];
const HREFLANG = { de: 'de', es: 'es', fr: 'fr', ja: 'ja', 'pt-br': 'pt-BR', tr: 'tr', zh: 'zh-Hans' };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'khayt-new-post-'));
let failed = 0;
function check(ok, what) {
  console.log((ok ? '  ok   ' : '  FAIL ') + what);
  if (!ok) failed++;
}
function run(script, ...args) {
  return execFileSync(process.execPath, [path.join('scripts', script), ...args],
    { cwd: tmp, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

try {
  // The site as it is in the working tree (tracked and new files, not ignored ones).
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0').filter(Boolean);
  for (const f of files) {
    const from = path.join(ROOT, f);
    if (!fs.existsSync(from)) continue;               // deleted in the working tree
    fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true });
    fs.copyFileSync(from, path.join(tmp, f), fs.constants.COPYFILE_FICLONE);
  }

  // stamp-sitemap.js dates pages by their last commit, so the copy needs one.
  const git = (...a) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid', ...a],
    { cwd: tmp, stdio: 'ignore' });
  git('init', '-q'); git('add', '-A'); git('commit', '-q', '--no-verify', '--no-gpg-sign', '-m', 'fixture');

  run('new-post.js', SLUG, '2026-12-31', 'Release', 'إصدار');
  check(fs.existsSync(path.join(tmp, 'blog', SLUG + '.html')), `new-post.js wrote blog/${SLUG}.html`);
  check(fs.existsSync(path.join(tmp, 'ar', 'blog', SLUG + '.html')), `new-post.js wrote ar/blog/${SLUG}.html`);

  for (const code of CODES) {
    const need = JSON.parse(run('make-ar-pages.js', '--strings', code));
    const forPost = need['blog/' + SLUG + '.html'] || {};
    check(Object.keys(forPost).length > 0, `--strings ${code} lists the new post's strings`);
    const file = path.join(tmp, 'scripts', 'page-text', code, 'blog.json');
    const map = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    for (const page of Object.values(need)) for (const s of Object.keys(page)) map[s] = s;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(map, null, 1) + '\n');
  }

  run('make-ar-pages.js');
  const sitemap = fs.readFileSync(path.join(tmp, 'sitemap.xml'), 'utf8');
  for (const code of CODES) {
    const out = path.join(tmp, code, 'blog', SLUG + '.html');
    if (!fs.existsSync(out)) { check(false, `${code}/blog/${SLUG}.html written`); continue; }
    const html = fs.readFileSync(out, 'utf8');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(m => JSON.parse(m[1])).find(o => o['@type'] === 'BlogPosting');
    check(!!ld && ld.inLanguage === HREFLANG[code] && String(ld.mainEntityOfPage).includes(`/${code}/blog/${SLUG}`),
      `${code}: the post, with BlogPosting in ${HREFLANG[code]} at its own URL`);
    check(sitemap.includes(`/${code}/blog/${SLUG}.html</loc>`), `${code}: in sitemap.xml`);
  }
  for (const code of CODES) {
    const index = fs.readFileSync(path.join(tmp, code, 'blog', 'index.html'), 'utf8');
    check(index.includes(SLUG + '.html'), `${code}: the blog index lists the new post`);
  }
} catch (e) {
  check(false, 'ran without an error: ' + String(e.stderr || e.message).trim().split('\n')
    .filter(l => /Error|new-post|make-ar/.test(l)).slice(0, 3).join(' / '));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

if (failed) { console.error(`\ntest-new-post: ${failed} failed`); process.exit(1); }
console.log('\ntest-new-post: a new post builds in all nine languages');
