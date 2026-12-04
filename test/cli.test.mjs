// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/bracket-md/scripts/bracket-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'bracket-md.mjs');
const ENGINE = path.join(root, 'skills', 'bracket-md', 'scripts', 'bracket-md.mjs');
const ex = (f) => path.join(root, 'examples', f);
const example = ex('chess-club-8.yaml');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bracket-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, text) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, text);
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid \(8 entrants, 7 games, 7 played\)/);
  const bad = run(['validate', write('bad.yaml', 'event: ""\nentrants: [A]\ntheme: plain\nextra: 1\n')]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  const broken = run(['validate', write('broken.yaml', 'event: x\n  entrants: [A, B\n')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /line \d+/);
  assert.match(run(['validate', write('broken.json', '{ "event": ')]).stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.yaml']).stderr, /no such file/);
  const json = run(['validate', write('ok.json', '{"event":"Cup","entrants":["A","B","C"]}')]);
  assert.equal(json.status, 0, json.stderr);
  const bom = run(['validate', write('bom.yaml', String.fromCharCode(0xfeff) + 'event: Cup\nentrants: [A, B]\n')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate warns about long names and exits 0', () => {
  const r = run(['validate', write('long.yaml', `event: Cup\nentrants: [${'x'.repeat(30)}, B]\n`)]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: entrant 1/);
});

test('every example validates and renders from the CLI', () => {
  for (const f of fs.readdirSync(path.join(root, 'examples'))) {
    assert.equal(run(['validate', ex(f)]).status, 0, f);
    const out = path.join(tmp, `${f}.html`);
    const r = run(['render', ex(f), '--out', out]);
    assert.equal(r.status, 0, `${f}: ${r.stderr}`);
    assert.ok(fs.readFileSync(out, 'utf8').includes('class="sheet theme-'));
  }
});

test('render writes the HTML file; theme, paper and orientation flags apply', () => {
  const out = path.join(tmp, 'out', 'cup.html');
  const r = run(['render', example, '--theme', 'neon', '--paper', 'letter', '--orientation', 'portrait', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme neon, paper US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-neon"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render defaults the output next to the input; --blank adds a suffix', () => {
  const input = write('cup.yaml', 'event: Cup\nentrants: [A, B, C, D]\n');
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'cup.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
  const b = run(['render', input, '--blank']);
  assert.equal(b.status, 0, b.stderr);
  const html = fs.readFileSync(path.join(tmp, 'cup-blank.html'), 'utf8');
  assert.doesNotMatch(html, />A</);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'club,neon', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('matches lists the games with numbers and results', () => {
  const r = run(['matches', ex('office-ping-pong-12.yaml')]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^\s+1  First round\s+Pip & Pong v Topspin Lane  won by Topspin Lane/m);
  assert.match(r.stdout, /^\s+8  Quarterfinals\s+Net Gains v Third Floor Finesse$/m);
  assert.match(r.stdout, /^\s+11  Final\s+winner of 9 v winner of 10$/m);
  assert.match(run(['matches', ex('pub-quiz-league-6.yaml')]).stdout, /Week 1/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'plain']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--orientation', 'tilted']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
