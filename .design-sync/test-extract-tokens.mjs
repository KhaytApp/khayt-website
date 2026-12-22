/* ============================================================
   The token file round-trips styles.css.
   ------------------------------------------------------------
     node --test .design-sync/test-extract-tokens.mjs

   The extractor once wrote a file with almost every token missing, for
   weeks, because nothing compared its output with anything. These tests
   compare it with two things in styles.css itself:

     · the token block, declaration by declaration, with each
       light-dark(LIGHT, DARK) resolved both ways;
     · the plain-value fallback for browsers without light-dark()
       (`@supports not (color: light-dark(…))`), which a person wrote out
       by hand: an independent statement of the same light and dark values.

   So a token that goes missing, a light-dark() the parser misreads, or a
   fallback that drifts from the real value, each fail here by name.
   ============================================================ */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, resolve, declarations, tokenBlock, OUT_FILE } from './extract-tokens.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const made = build(css);

// The generated file's three sets, as maps.
const body = (text, open) => {
  const at = text.indexOf(open);
  assert.notEqual(at, -1, 'the generated file has no "' + open + '"');
  const start = text.indexOf('{', at + open.length - 1);
  return text.slice(start + 1, text.indexOf('\n}', start));
};
const madeLight = new Map(declarations(body(made, '\n:root {')));
const darkAt = made.indexOf('@media (prefers-color-scheme: dark) {');
const madeDark = new Map(declarations(made.slice(darkAt, made.indexOf('\n}', darkAt))));

test('resolve() reads light-dark() with nested and repeated arguments', () => {
  assert.equal(resolve('light-dark(#fff, #000)', 0), '#fff');
  assert.equal(resolve('light-dark(#fff, #000)', 1), '#000');
  assert.equal(resolve('light-dark(rgba(1,2,3,0.1), rgba(4,5,6,0.2))', 1), 'rgba(4,5,6,0.2)');
  assert.equal(resolve('0 1px light-dark(rgba(1,2,3,0.1), #000), 0 2px light-dark(#111, rgba(0,0,0,0.3))', 0), '0 1px rgba(1,2,3,0.1), 0 2px #111');
  assert.equal(resolve('16px', 0), '16px');
  assert.throws(() => resolve('light-dark(#fff)', 0));
  assert.throws(() => resolve('light-dark(#fff, #000', 0));
});

test('every token in styles.css is in the file, light and dark, and none is left unresolved', () => {
  const src = tokenBlock(css, ':root');
  const names = declarations(src).map(([k]) => k);
  assert.ok(names.length >= 30, 'styles.css token block looks too small: ' + names.length);
  const light = new Map(declarations(resolve(src, 0)));
  const dark = new Map(declarations(resolve(src, 1)));
  for (const k of names) {
    assert.equal(madeLight.get(k), light.get(k), k + ' (light)');
    // A token with no dark value of its own is not repeated in the dark set.
    assert.equal(madeDark.get(k) ?? madeLight.get(k), dark.get(k), k + ' (dark)');
  }
  assert.equal(madeLight.size, new Set(names).size, 'the light set has tokens styles.css does not');
  for (const k of madeDark.keys()) assert.notEqual(madeDark.get(k), madeLight.get(k), k + ' is in the dark set but does not differ');
  for (const [k, v] of [...madeLight, ...madeDark]) assert.ok(!v.includes('light-dark('), k + ' still holds light-dark()');
});

test('the file agrees with the hand-written fallback values in styles.css', () => {
  const at = css.indexOf('@supports not (color: light-dark(');
  assert.notEqual(at, -1, 'styles.css has no light-dark() fallback block any more: update this test');
  const end = css.indexOf('\n}', at);
  const fallback = css.slice(at, end);
  const darkStart = fallback.indexOf('@media (prefers-color-scheme: dark)');
  assert.notEqual(darkStart, -1);
  const fbLight = declarations(fallback.slice(0, darkStart));
  const fbDark = declarations(fallback.slice(darkStart));
  assert.ok(fbLight.length >= 15 && fbDark.length >= 15, 'the fallback block was not read');
  for (const [k, v] of fbLight) assert.equal(madeLight.get(k), v, k + ' (light) differs from the fallback block');
  // One known shortening, on purpose named here: in the dark fallback the three
  // shadows are written with their first layer only, where the real tokens have
  // two. It reaches only a browser without light-dark() that is also in dark
  // mode. The first layer must still match exactly.
  const FIRST_LAYER_ONLY = new Set(['--shadow-sm', '--shadow-md', '--shadow-lg']);
  for (const [k, v] of fbDark) {
    const real = madeDark.get(k) ?? madeLight.get(k);
    if (FIRST_LAYER_ONLY.has(k) && real !== v) assert.ok(real.startsWith(v + ', '), k + ' (dark): the fallback is not the first layer of the real value');
    else assert.equal(real, v, k + ' (dark) differs from the fallback block');
  }
});

test('the deep block is carried over whole', () => {
  const deep = new Map(declarations(tokenBlock(css, 'body.deep')));
  const madeDeep = new Map(declarations(body(made, '\nbody.deep {')));
  assert.deepEqual([...madeDeep], [...deep]);
});

test('the committed token file is what the extractor writes today', () => {
  assert.equal(fs.readFileSync(OUT_FILE, 'utf8'), made, 'run node .design-sync/extract-tokens.mjs and commit the result');
});
