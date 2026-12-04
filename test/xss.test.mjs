// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and format;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderBracket, renderPreview } from '../skills/bracket-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/bracket-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** The only <script> in a page is the fit script; no tag carries an on* handler or a script URL. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    // Look at attribute names only: drop quoted values, which hold escaped text.
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|object|embed|form|input)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
  assert.doesNotMatch(html, /<\/?title>[^<]*<script/i, `${label}: broke out of title`);
}

const base = (format) => ({
  event: 'E',
  format,
  entrants: ['Ann', 'Bo', 'Cy', 'Di', 'Ed'],
});

function docWith(format, attack) {
  const doc = base(format);
  doc.event = attack;
  doc.kicker = attack.slice(0, 36);
  doc.subtitle = attack;
  doc.date = attack;
  doc.venue = attack;
  doc.footer = attack;
  doc.entrants = [`${attack.slice(0, 36)} 1`, { name: `${attack.slice(0, 36)} 2`, seed: 2 }, 'Cy', 'Di', 'Ed'];
  doc.rounds = [{ name: attack.slice(0, 30), date: attack.slice(0, 30) }, attack.slice(0, 30)];
  if (format === 'roundrobin') doc.results = [{ players: ['Cy', 'Di'], score: '2-1' }];
  else doc.results = [{ players: ['Di', 'Ed'], winner: 'Di', score: attack.slice(0, 24) }];
  return doc;
}

test('attack strings in every text field, theme and format are escaped', () => {
  for (const attack of ATTACKS) {
    for (const format of ['single', 'double', 'roundrobin']) {
      for (const theme of THEME_IDS) {
        const doc = docWith(format, attack);
        // The result row in round robin needs a numeric score; the other formats keep the attack as the score text.
        assertSafe(renderBracket(doc, { theme }), `${format}/${theme}: ${attack}`);
      }
    }
  }
});

test('blank mode and the preview escape too', () => {
  const doc = docWith('single', ATTACKS[0]);
  assertSafe(renderBracket(doc, { blank: true }), 'blank');
  assertSafe(renderPreview(doc), 'preview');
});

test('a hostile lang value is refused', () => {
  assert.throws(() => renderBracket({ ...base('single'), lang: 'en" onload="alert(1)' }), /"lang"/);
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', 'مرحبا', 'שלום', '種', '별', '🏆', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261204;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  const formats = ['single', 'double', 'roundrobin'];
  for (let i = 0; i < CASES; i++) {
    const names = [0, 1, 2, 3, 4].map((n) => `${n}${text(6)}`);
    const doc = { event: `E${text(10)}`, kicker: text(4), subtitle: text(8), date: text(4), venue: text(4), footer: text(6), format: formats[i % 3], entrants: names };
    try {
      assertSafe(renderBracket(doc, { theme: THEME_IDS[i % THEME_IDS.length] }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
