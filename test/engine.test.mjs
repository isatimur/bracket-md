// Engine tests: YAML, validation, seeding, byes, results, double elimination,
// round robin, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml } from '../skills/bracket-md/scripts/lib/yaml.mjs';
import { validate, LIMITS, REQUIRED, LAYOUTS } from '../skills/bracket-md/scripts/lib/validate.mjs';
import { seedOrder, parseScore, fmtNum } from '../skills/bracket-md/scripts/lib/model.mjs';
import { renderBracket, renderPreview } from '../skills/bracket-md/scripts/lib/render.mjs';
import { textDir, langDir, esc } from '../skills/bracket-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS, ORIENTATIONS } from '../skills/bracket-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/bracket-md/scripts/themes/index.mjs';
import { readDoc } from '../skills/bracket-md/scripts/bracket-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => /\.ya?ml$/.test(f));
const load = (f) => readDoc(path.join(root, 'examples', f));
const names = (n) => Array.from({ length: n }, (_, i) => `P${i + 1}`);
const ev = (extra = {}) => ({ event: 'Cup', entrants: names(8), ...extra });
const errs = (doc, o) => validate(doc, o).errors.join('\n');

test('there are at least five examples, and every one is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('yaml: maps, lists, flow, quotes, comments, numbers', () => {
  const doc = parseYaml(`# top
event: "A: B"   # trailing
list:
  - one
  - { name: Two, seed: 2 }
  - [a, 'b c']
  -
    deep: true
n: 3.5
empty:
text: it's fine
url: https://example.com/x
`);
  assert.deepEqual(doc, { event: 'A: B', list: ['one', { name: 'Two', seed: 2 }, ['a', 'b c'], { deep: true }], n: 3.5, empty: null, text: "it's fine", url: 'https://example.com/x' });
  assert.deepEqual(parseYaml('a:\n- x\n- y\n'), { a: ['x', 'y'] });
  assert.deepEqual(parseYaml('{"event":"x"}'), { event: 'x' });
  assert.equal(parseYaml('# nothing\n'), null);
});

test('yaml: clear errors with line numbers', () => {
  assert.throws(() => parseYaml('a: 1\na: 2'), /line 2: the key "a" appears twice/);
  assert.throws(() => parseYaml('a:\n\tb: 1'), /tabs/);
  assert.throws(() => parseYaml('a: |\n  text'), /multi-line/);
  assert.throws(() => parseYaml('a: &x 1'), /anchors/);
  assert.throws(() => parseYaml('a: [1, 2'), /not closed/);
  assert.throws(() => parseYaml('a: "open'), /not closed/);
  assert.throws(() => parseYaml('a: 1\n  b: 2'), /indentation|expected/);
  const evil = parseYaml('__proto__: 1\nx: 2');
  assert.equal(Object.getPrototypeOf(evil), Object.prototype);
  assert.equal(({}).polluted, undefined);
});

test('seeding order puts 1 against the last seed', () => {
  assert.deepEqual(seedOrder(4), [1, 4, 2, 3]);
  assert.deepEqual(seedOrder(8), [1, 8, 4, 5, 2, 7, 3, 6]);
  assert.deepEqual(seedOrder(16).slice(0, 4), [1, 16, 8, 9]);
  for (const p of [2, 4, 8, 16, 32, 64]) assert.deepEqual([...seedOrder(p)].sort((a, b) => a - b), Array.from({ length: p }, (_, i) => i + 1));
});

test('scores parse, including halves', () => {
  assert.deepEqual(parseScore('3-1'), [3, 1]);
  assert.deepEqual(parseScore('½-½'), [0.5, 0.5]);
  assert.deepEqual(parseScore('2½–1½'), [2.5, 1.5]);
  assert.deepEqual(parseScore([2, 0]), [2, 0]);
  assert.equal(parseScore('forfeit'), null);
  assert.equal(fmtNum(0.5), '½');
  assert.equal(fmtNum(2.5), '2½');
  assert.equal(fmtNum(3), '3');
});

test('validate: required fields, unknown fields, limits, enums, lists', () => {
  assert.deepEqual(validate(ev()).errors, []);
  assert.match(errs({ entrants: names(4) }), /"event" is required/);
  assert.match(errs({ event: 'x' }), /"entrants" is required/);
  assert.match(errs(ev({ colour: 'red' })), /unknown field "colour"/);
  assert.match(errs(ev({ event: 'x'.repeat(91) })), /91 characters; the limit is 90/);
  assert.match(errs(ev({ theme: 'plain' })), /"theme" is "plain"/);
  assert.match(errs(ev({ paper: 'a5' })), /"paper" is "a5"/);
  assert.match(errs(ev({ format: 'swiss' })), /"format" is "swiss"/);
  assert.match(errs(ev({ lang: 'english!' })), /"lang"/);
  assert.match(errs(ev({ venue: 5 })), /"venue" must be text/);
  assert.match(errs(ev({ blank: 'yes' })), /"blank" must be true or false/);
  assert.match(errs([]), /one map/);
  assert.match(errs(ev({ entrants: ['A', 'a'] })), /listed twice/);
  assert.match(errs(ev({ entrants: ['A'] })), /needs 2 to 64/);
  assert.match(errs(ev({ format: 'double', entrants: ['A', 'B'] })), /needs 3 to 32/);
  assert.match(errs(ev({ entrants: [{ name: 'A', seed: 1 }, { name: 'B', seed: 1 }] })), /seed 1 is used by both/);
  assert.match(errs(ev({ entrants: [{ name: 'A', seed: 9 }, 'B'] })), /only 2 entrants/);
  assert.match(errs(ev({ entrants: [{ name: 'A', nick: 1 }, 'B'] })), /unknown field "nick"/);
  assert.match(errs(ev({ layout: 'two-sided', entrants: names(4) })), /two-sided/);
  assert.match(errs(ev({ format: 'double', thirdPlace: true })), /thirdPlace/);
  assert.match(errs(ev({ rounds: ['a', 'b', 'c', 'd'] })), /lists 4 rounds, but this bracket has 3/);
  assert.equal(validate(ev({ entrants: ['x'.repeat(30), 'B'] })).warnings.length, 1);
});

test('32 entrants warn about print size unless the paper is A3', () => {
  assert.equal(validate(ev({ entrants: names(31) })).warnings.length, 0);
  assert.match(validate(ev({ entrants: names(32) })).warnings.join(), /below 6 pt.*--paper a3/);
  assert.equal(validate(ev({ entrants: names(32), paper: 'a3' })).warnings.length, 0);
});

test('unseeded entrants fill the free seeds in list order', () => {
  const { model } = validate({ event: 'x', entrants: ['A', { name: 'B', seed: 1 }, 'C'] });
  assert.deepEqual(model.entrants.map((e) => [e.name, e.seed]), [['B', 1], ['A', 2], ['C', 3]]);
});

test('byes: 12 entrants fill a 16 bracket, the top four seeds skip round one', () => {
  const { model } = validate(ev({ entrants: names(12) }));
  assert.equal(model.P, 16);
  const r1 = model.matches.filter((m) => m.round === 1);
  assert.equal(r1.length, 8);
  assert.equal(r1.filter((m) => m.byeAny).length, 4);
  assert.deepEqual(r1.filter((m) => m.byeAny).map((m) => m.ea.seed || m.eb.seed).sort((a, b) => a - b), [1, 2, 3, 4]);
  assert.equal(model.progress.total, 11);
  assert.equal(model.matches.filter((m) => m.n !== null).length, 11);
  // A bye winner reaches round two without a result.
  const r2 = model.matches.filter((m) => m.round === 2);
  assert.equal(r2[0].ea.seed, 1);
});

test('single elimination: results move winners to the champion', () => {
  const doc = ev({ entrants: names(4), results: [{ players: ['P1', 'P4'], score: '2-0' }, { match: 2, winner: 'P3', score: '2-1' }, { players: ['P1', 'P3'], winner: 'P3' }] });
  const { errors, model } = validate(doc);
  assert.deepEqual(errors, []);
  assert.equal(model.champion.name, 'P3');
  const f = model.matches.find((m) => m.round === 2);
  assert.equal(f.sa, null);
  assert.equal(f.winner.name, 'P3');
  assert.equal(model.matches[0].sa, 2);
  assert.equal(model.matches[0].sb, 0);
});

test('results that name no real game are errors with a fix', () => {
  const e = (results, n = 4) => errs(ev({ entrants: names(n), results }));
  assert.match(e([{ match: 9, winner: 'P1' }]), /there is no game 9; this bracket has games 1 to 3/);
  assert.match(e([{ match: 3, winner: 'P1' }]), /game 3 is not ready; record the games before it first/);
  assert.match(e([{ players: ['P1', 'P2'], winner: 'P1' }]), /do not meet in any game yet/);
  assert.match(e([{ players: ['P1', 'Zed'], winner: 'P1' }]), /"Zed" is not in the entrants list/);
  assert.match(e([{ match: 1, winner: 'P2' }]), /"P2" did not play game 1/);
  assert.match(e([{ match: 1 }]), /name the "winner" of game 1/);
  assert.match(e([{ match: 1, winner: 'P1' }, { match: 1, winner: 'P4' }]), /has a result already/);
  assert.match(e([{ players: ['P1', 'P4'], winner: 'P4', score: '3-1' }]), /gives game 1 to P1|winner is P4/);
  assert.match(e([{ match: 1, winner: 'P1', draw: true }]), /cannot be drawn/);
  assert.match(e([{ foo: 1 }]), /needs exactly one of/);
  assert.match(e([{ match: 1, winner: 'P1', extra: 1 }]), /unknown field "extra"/);
  assert.match(e([{ players: ['P1', 'P1'], winner: 'P1' }]), /twice/);
  assert.match(e('nope'), /"results" must be a list/);
});

test('a bye needs no result', () => {
  const doc = ev({ entrants: names(3), results: [{ players: ['P1', 'P3'], winner: 'P1' }] });
  assert.match(errs(doc), /do not meet in any game yet/);
});

test('blank mode: no names, no results, seeds stay', () => {
  const doc = ev({ entrants: names(4), results: [{ match: 1, winner: 'P1' }] });
  const r = validate(doc, { blank: true });
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, ['blank mode ignores the results']);
  assert.ok(r.model.blank);
  const html = renderBracket(doc, { blank: true });
  assert.doesNotMatch(html, /P1/);
  assert.match(html, /class="s line"/);
  const n = validate({ event: 'x', entrants: 16, blank: true });
  assert.deepEqual(n.errors, []);
  assert.equal(n.model.N, 16);
  assert.match(errs({ event: 'x', entrants: 1 }), /whole number from 2 to 64/);
});

test('third place game', () => {
  const { model } = validate(ev({ entrants: names(4), thirdPlace: true }));
  assert.equal(model.matches.filter((m) => m.kind === 'third').length, 1);
  assert.equal(model.progress.total, 4);
});

test('double elimination: losers bracket, grand final, reset only when needed', () => {
  const { errors, model } = validate(load('game-night-double-8.yaml'));
  assert.deepEqual(errors, []);
  assert.equal(model.matches.filter((m) => m.bracket === 'W').length, 7);
  assert.equal(model.matches.filter((m) => m.bracket === 'L').length, 6);
  assert.equal(model.champion.name, 'Dev Okonkwo');
  // If the winners-bracket champion wins the first grand final, there is no reset.
  const doc = load('game-night-double-8.yaml');
  doc.results = doc.results.slice(0, 13).concat([{ match: 14, winner: 'Dev Okonkwo', score: '70-60' }]);
  const r = validate(doc);
  assert.deepEqual(r.errors, []);
  assert.equal(r.model.champion.name, 'Dev Okonkwo');
  assert.ok(r.model.GF2.dead);
  doc.results.push({ match: 15, winner: 'Dev Okonkwo' });
  assert.match(errs(doc), /game 15 is only played if the losers-bracket finalist wins game 14/);
});

test('double elimination with byes advances the other player', () => {
  const { errors, model } = validate(ev({ format: 'double', entrants: names(5) }));
  assert.deepEqual(errors, []);
  assert.equal(model.P, 8);
  const l1 = model.matches.filter((m) => m.bracket === 'L' && m.round === 1);
  assert.ok(l1.every((m) => m.byeAny));
});

test('round robin: fixtures, points, table, champion', () => {
  const doc = load('pub-quiz-league-6.yaml');
  const { errors, model } = validate(doc);
  assert.deepEqual(errors, []);
  assert.equal(model.fixtures.length, 5);
  assert.ok(model.fixtures.every((g) => g.length === 3));
  const flat = model.fixtures.flat();
  assert.equal(new Set(flat.map((f) => [f.a, f.b].sort().join())).size, 15);
  const s = Object.fromEntries(model.standings.map((x) => [x.name, x]));
  assert.equal(s['Quizzy Rascals'].pts, 10);
  assert.equal(s['Quizzy Rascals'].w, 3);
  assert.equal(s['Quizzy Rascals'].d, 1);
  assert.equal(s['Brain Cell Count'].pts, 0);
  assert.equal(model.champion, null);
  assert.equal(model.cross[0][1].text, '48–52');
  assert.equal(model.cross[0][1].cls, 'l');
  const custom = validate({ ...doc, points: { win: 2, draw: 1, loss: 0 } }).model;
  assert.equal(custom.standings[0].pts, 7);
  assert.match(errs({ ...doc, results: [{ players: ['Quizzy Rascals', 'Les Quizerables'], score: 'x' }] }), /two numbers/);
  assert.match(errs({ ...doc, results: [{ players: ['Quizzy Rascals', 'Les Quizerables'], winner: 'Quizzy Rascals' }, { match: 1 }] }), /each pair meets once|give a score/);
  assert.match(errs({ ...doc, points: { win: 'x' } }), /points: "win"/);
});

test('round robin with an odd count rests one team each round', () => {
  const { model } = validate({ event: 'x', format: 'roundrobin', entrants: names(5) });
  assert.equal(model.fixtures.length, 5);
  assert.ok(model.fixtures.every((g) => g.length === 2));
});

test('two-sided layout starts at 32 slots and can be forced from 8', () => {
  assert.equal(validate(ev({ entrants: names(32) })).model.twoSided, true);
  assert.equal(validate(ev({ entrants: names(16) })).model.twoSided, false);
  assert.equal(validate(ev({ entrants: names(16), layout: 'two-sided' })).model.twoSided, true);
  assert.equal(validate(ev({ entrants: names(32), layout: 'one-sided' })).model.twoSided, false);
  assert.ok(LAYOUTS.includes('auto'));
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/bracket-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/bracket-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/bracket-md.schema.json to skills/bracket-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.orientation.enum, ORIENTATIONS);
  assert.deepEqual(schema.properties.layout.enum, LAYOUTS);
  assert.deepEqual(schema.properties.format.enum, ['single', 'double', 'roundrobin']);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('render: one landscape sheet per theme and paper, with the page rule and fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderBracket(ev(), { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.h}mm ${p.w}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="sheet /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Cup<\/title>/);
    }
  }
  assert.match(renderBracket(ev(), { orientation: 'portrait', paper: 'a4' }), /@page\{size:210mm 297mm/);
});

test('render: options override the document; unknown values throw', () => {
  assert.match(renderBracket(ev({ theme: 'neon' })), /theme-neon/);
  assert.match(renderBracket(ev({ theme: 'neon' }), { theme: 'club' }), /class="sheet theme-club"/);
  assert.throws(() => renderBracket(ev(), { theme: 'plain' }), /unknown theme/);
  assert.throws(() => renderBracket(ev(), { paper: 'a5' }), /unknown paper/);
  assert.throws(() => renderBracket(ev(), { orientation: 'tilted' }), /unknown orientation/);
  assert.throws(() => renderBracket({ event: 'x' }), /entrants/);
  assert.doesNotMatch(renderBracket(ev(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderBracket(ev()), /fonts\.googleapis/);
});

test('render: names, seeds, scores, round dates and the champion appear', () => {
  const html = renderBracket(load('chess-club-8.yaml'));
  for (const s of ['Ines Marlow', 'Sat 3 Oct', 'Quarterfinals', 'Champion', 'Single elimination · 8 entrants', '7 of 7 games played']) assert.ok(html.includes(s), s);
  assert.match(html, /class="s win"><i class="sd">1<\/i><b class="nm" dir="auto">Ines Marlow/);
});

test('render: round robin draws the cross table and fixtures', () => {
  const html = renderBracket(load('pub-quiz-league-6.yaml'));
  assert.match(html, /<table class="xt"/);
  assert.match(html, /48–52/);
  assert.match(html, /class="fx-r"/);
  assert.equal((html.match(/<tr class=/g) || []).length, 6);
});

test('preview: one sheet per theme, with labels', () => {
  const html = renderPreview(ev());
  assert.equal((html.match(/<figure class="pv"/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(ev(), { themes: ['neon'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('ko'), 'ltr');
  const doc = { event: 'بطولة الشطرنج', lang: 'ar', entrants: ['أحمد', 'ليلى', 'يوسف', 'מרים'] };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderBracket(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="event" dir="auto">بطولة الشطرنج<\/h1>/);
  assert.match(html, /dir="auto">מרים</);
  const ko = renderBracket(load('esports-invitational-32.yaml'));
  assert.match(ko, /<html lang="ko" dir="ltr"/);
  assert.match(ko, /별빛/);
  assert.match(renderBracket({ event: 'Ёлка', entrants: ['Žofie', 'Łukasz'] }), /Žofie/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts));
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
