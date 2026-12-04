#!/usr/bin/env node
// bracket-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderBracket, renderPreview } from './lib/render.mjs';
import { parseYaml, YamlError } from './lib/yaml.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, ORIENTATIONS } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';
import { BYE } from './lib/model.mjs';

export const VERSION = '0.1.0';

const HELP = `bracket-md ${VERSION}: a player list to a tournament bracket, ready to print or fill in

Usage:
  bracket-md validate <event.yaml>
  bracket-md matches  <event.yaml>                  list the games and their numbers
  bracket-md render   <event.yaml> [--theme <id>] [--paper a4|letter|a3] [--blank] [--out bracket.html]
  bracket-md preview  <event.yaml> [--themes a,b] [--paper a4|letter|a3] [--out previews.html]
  bracket-md pdf      <bracket.html> [--out bracket.pdf]      (needs Playwright)
  bracket-md themes
  bracket-md help | --version

The input is YAML or JSON.
Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER}, landscape; --orientation portrait to turn it)
Options:
  --blank         Print the empty bracket: no names, no results, write-in lines.
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'blank']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Read a YAML or JSON file. JSON starts with "{"; everything else is read as YAML. */
export function readDoc(file) {
  if (!file) throw new UsageError('Missing the event file (YAML or JSON).');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  try {
    return /^\s*\{/.test(text) ? JSON.parse(text) : parseYaml(text);
  } catch (e) {
    if (e instanceof YamlError) throw new Error(`${file}: ${e.message}`);
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file, opts = {}) {
  const doc = readDoc(file);
  const { errors, warnings, model } = validate(doc, opts);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return { doc, model };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: cup.yaml -> cup.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(ya?ml|json)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

/** One line per game, with its number, so results can name a game. */
function listGames(model) {
  const lines = [];
  if (model.kind === 'rr') {
    model.fixtures.forEach((games, r) => {
      for (const g of games) {
        const a = model.entrants[g.a].name || `entrant ${g.a + 1}`;
        const b = model.entrants[g.b].name || `entrant ${g.b + 1}`;
        const score = g.done ? (g.sa !== null ? `  ${g.sa}-${g.sb}` : g.draw ? '  draw' : `  won by ${model.entrants[g.winner].name}`) : '';
        lines.push(`${String(g.n).padStart(3)}  ${model.rounds[r].name.padEnd(14)} ${a} v ${b}${score}`);
      }
    });
    return lines;
  }
  const who = (m, side) => {
    const e = side === 'a' ? m.ea : m.eb;
    if (e && e !== BYE) return e.name || `seed ${e.seed}`;
    const s = side === 'a' ? m.a : m.b;
    if (s.t === 'win') return `winner of ${s.m.n ?? s.m.id}`;
    if (s.t === 'lose') return `loser of ${s.m.n ?? s.m.id}`;
    return 'to be decided';
  };
  for (const m of model.matches) {
    if (m.n === null) continue;
    const round = model.rounds.find((r) => r.bracket === m.bracket && r.round === m.round);
    const label = m.kind === 'reset' ? 'Reset' : m.kind === 'third' ? 'Third place' : round?.name || m.id;
    const done = m.dead ? '  (not needed)' : m.done ? `  won by ${m.winner.name}${m.sa !== null ? `  ${m.sa}-${m.sb}` : ''}` : '';
    lines.push(`${String(m.n).padStart(3)}  ${label.padEnd(16)} ${who(m, 'a')} v ${who(m, 'b')}${done}`);
  }
  return lines;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  const blank = args.blank === true;
  switch (cmd) {
    case 'validate': {
      const { model } = checked(file, { blank });
      const n = model.N;
      const games = model.progress.total;
      process.stdout.write(`ok: ${file} is valid (${n} entrants, ${games} games${model.blank ? ', blank' : `, ${model.progress.played} played`})\n`);
      return;
    }
    case 'matches': {
      const { model } = checked(file, { blank });
      process.stdout.write(`${listGames(model).join('\n')}\n`);
      return;
    }
    case 'render': {
      const { doc } = checked(file, { blank });
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const paper = option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER;
      const orientation = option(args.orientation, ORIENTATIONS, 'orientation');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, blank ? '-blank.html' : '.html');
      write(out, renderBracket(doc, { theme, paper, orientation, blank, webfonts }));
      process.stdout.write(`wrote ${out}: theme ${theme}, paper ${PAPERS[paper].label}${blank ? ', blank' : ''}\n`);
      return;
    }
    case 'preview': {
      const { doc } = checked(file, { blank });
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const orientation = option(args.orientation, ORIENTATIONS, 'orientation');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, orientation, blank, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(8)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
