// The tournament model: entrants, seeding, byes, the match graph, results,
// the champion, and round-robin tables. No HTML here; layout.mjs and render.mjs draw it.
//
// An elimination bracket is a graph of matches. Each match has two slots, and
// each slot says where its player comes from: a seed, the winner of another
// match, or the loser of another match. Byes and recorded results move players
// along the graph until nothing more can move.

import { charCount } from './text.mjs';

export const FORMATS = ['single', 'double', 'roundrobin'];
export const FORMAT_LABEL = { single: 'Single elimination', double: 'Double elimination', roundrobin: 'Round robin' };
export const MAX_ENTRANTS = { single: 64, double: 32, roundrobin: 20 };
export const MIN_ENTRANTS = { single: 2, double: 3, roundrobin: 2 };
export const LIMITS = { name: 40, roundName: 30, roundDate: 30, score: 24 };
export const DEFAULT_POINTS = { win: 3, draw: 1, loss: 0 };

export const BYE = Object.freeze({ bye: true, name: '', seed: 0 });
export const nameKey = (s) => String(s).normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const half = (s) => (s.endsWith('½') ? Number(s.slice(0, -1) || 0) + 0.5 : Number(s));

/** "3-1", "1-0", "½-½" or [3, 1] to [3, 1]. Null when the score is not two numbers. */
export function parseScore(v) {
  if (Array.isArray(v)) return v.length === 2 && v.every((x) => typeof x === 'number' && x >= 0) ? [v[0], v[1]] : null;
  if (typeof v !== 'string') return null;
  const m = /^\s*(\d+(?:\.\d+)?|\d*½)\s*[-–—:]\s*(\d+(?:\.\d+)?|\d*½)\s*$/.exec(v);
  return m ? [half(m[1]), half(m[2])] : null;
}

/** 0.5 shows as ½ and 2.5 as 2½: the way chess scores are written. */
export function fmtNum(n) {
  const whole = Math.floor(n);
  return n % 1 === 0.5 ? (whole ? `${whole}½` : '½') : String(n);
}

/** The slot order of a bracket of size P (a power of two): 1 v 16, 8 v 9, 4 v 13 ... */
export function seedOrder(P) {
  let s = [1];
  while (s.length < P) {
    const n = s.length * 2;
    s = s.flatMap((x) => [x, n + 1 - x]);
  }
  return s;
}

export const nextPow2 = (n) => 2 ** Math.ceil(Math.log2(Math.max(n, 2)));

// ---------- reading the lists ----------

function readEntrants(doc, format, errors, warnings) {
  const raw = doc.entrants;
  const max = MAX_ENTRANTS[format];
  const min = MIN_ENTRANTS[format];
  if (typeof raw === 'number') {
    if (!Number.isInteger(raw) || raw < min || raw > max) {
      errors.push(`"entrants" as a number must be a whole number from ${min} to ${max} for ${FORMAT_LABEL[format].toLowerCase()}`);
      return null;
    }
    return Array.from({ length: raw }, (_, i) => ({ name: '', seed: i + 1, blank: true }));
  }
  if (!Array.isArray(raw)) {
    errors.push('"entrants" is required: a list of names, or a whole number for a blank bracket');
    return null;
  }
  const list = [];
  const seen = new Map();
  raw.forEach((item, i) => {
    const at = `entrant ${i + 1}`;
    let name = item;
    let seed;
    if (isObj(item)) {
      for (const key of Object.keys(item)) if (!['name', 'seed'].includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: name, seed)`);
      name = item.name;
      seed = item.seed;
    } else if (typeof item !== 'string' && typeof item !== 'number') {
      errors.push(`${at} must be a name, or a map with "name" and "seed"`);
      return;
    }
    if (typeof name === 'number') name = String(name);
    if (typeof name !== 'string' || !name.trim()) {
      errors.push(`${at} needs a name`);
      return;
    }
    name = name.trim().replace(/\s+/g, ' ');
    if (charCount(name) > LIMITS.name) errors.push(`${at}: the name has ${charCount(name)} characters; the limit is ${LIMITS.name}`);
    else if (charCount(name) > 26) warnings.push(`${at}: "${name}" is long and may be cut short in its box`);
    const key = nameKey(name);
    if (seen.has(key)) errors.push(`"${name}" is listed twice (entrants ${seen.get(key)} and ${i + 1}); give each entrant a different name`);
    else seen.set(key, i + 1);
    if (seed !== undefined && seed !== null && (!Number.isInteger(seed) || seed < 1)) {
      errors.push(`${at}: "seed" must be a whole number, 1 or more`);
      seed = undefined;
    }
    list.push({ name, seed: seed ?? null, order: i });
  });
  if (list.length < min || list.length > max) {
    errors.push(`${FORMAT_LABEL[format].toLowerCase()} needs ${min} to ${max} entrants; the list has ${list.length}`);
    return null;
  }
  const taken = new Map();
  for (const e of list) {
    if (e.seed === null) continue;
    if (e.seed > list.length) errors.push(`"${e.name}" has seed ${e.seed}, but there are only ${list.length} entrants`);
    else if (taken.has(e.seed)) errors.push(`seed ${e.seed} is used by both "${taken.get(e.seed)}" and "${e.name}"`);
    else taken.set(e.seed, e.name);
  }
  let next = 1;
  for (const e of list) {
    if (e.seed !== null) continue;
    while (taken.has(next)) next++;
    e.seed = next;
    taken.set(next, e.name);
  }
  return list.sort((a, b) => a.seed - b.seed);
}

function readRounds(doc, errors) {
  if (doc.rounds === undefined || doc.rounds === null) return [];
  if (!Array.isArray(doc.rounds)) {
    errors.push('"rounds" must be a list');
    return [];
  }
  return doc.rounds.map((item, i) => {
    const at = `round ${i + 1}`;
    let name = '';
    let date = '';
    if (typeof item === 'string' || typeof item === 'number') name = String(item);
    else if (isObj(item)) {
      for (const key of Object.keys(item)) if (!['name', 'date'].includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: name, date)`);
      name = item.name == null ? '' : String(item.name);
      date = item.date == null ? '' : String(item.date);
    } else errors.push(`${at} must be a name, or a map with "name" and "date"`);
    if (charCount(name) > LIMITS.roundName) errors.push(`${at}: the name has ${charCount(name)} characters; the limit is ${LIMITS.roundName}`);
    if (charCount(date) > LIMITS.roundDate) errors.push(`${at}: the date has ${charCount(date)} characters; the limit is ${LIMITS.roundDate}`);
    return { name: name.trim(), date: date.trim() };
  });
}

function readResults(doc, errors) {
  if (doc.results === undefined || doc.results === null) return [];
  if (!Array.isArray(doc.results)) {
    errors.push('"results" must be a list');
    return [];
  }
  const out = [];
  doc.results.forEach((item, i) => {
    const at = `result ${i + 1}`;
    if (!isObj(item)) {
      errors.push(`${at} must be a map with "players" (or "match"), "winner" and "score"`);
      return;
    }
    for (const key of Object.keys(item)) {
      if (!['match', 'players', 'winner', 'score', 'draw'].includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: match, players, winner, score, draw)`);
    }
    const r = { i, at, match: null, players: null, winner: null, score: item.score ?? null, draw: item.draw === true };
    if (item.draw !== undefined && typeof item.draw !== 'boolean') errors.push(`${at}: "draw" must be true or false`);
    if ((item.match === undefined) === (item.players === undefined)) {
      errors.push(`${at} needs exactly one of "match" (a game number) or "players" (two names)`);
      return;
    }
    if (item.match !== undefined) {
      if (!Number.isInteger(item.match) || item.match < 1) {
        errors.push(`${at}: "match" must be a game number, 1 or more`);
        return;
      }
      r.match = item.match;
    } else {
      if (!Array.isArray(item.players) || item.players.length !== 2 || item.players.some((p) => (typeof p !== 'string' && typeof p !== 'number') || !String(p).trim())) {
        errors.push(`${at}: "players" must list exactly two names`);
        return;
      }
      r.players = item.players.map((p) => String(p).trim().replace(/\s+/g, ' '));
      if (nameKey(r.players[0]) === nameKey(r.players[1])) {
        errors.push(`${at}: "players" lists "${r.players[0]}" twice`);
        return;
      }
    }
    if (item.winner !== undefined && item.winner !== null) {
      if (typeof item.winner !== 'string' && typeof item.winner !== 'number') errors.push(`${at}: "winner" must be a name`);
      else r.winner = String(item.winner).trim().replace(/\s+/g, ' ');
    }
    if (r.score !== null) {
      const ok = typeof r.score === 'string' || typeof r.score === 'number' || Array.isArray(r.score);
      if (!ok) errors.push(`${at}: "score" must be text such as "3-1"`);
      else if (typeof r.score === 'number') r.score = String(r.score);
      else if (typeof r.score === 'string' && charCount(r.score) > LIMITS.score) errors.push(`${at}: the score has ${charCount(r.score)} characters; the limit is ${LIMITS.score}`);
    }
    out.push(r);
  });
  return out;
}

function readPoints(doc, errors) {
  if (doc.points === undefined || doc.points === null) return { ...DEFAULT_POINTS };
  if (!isObj(doc.points)) {
    errors.push('"points" must be a map such as { win: 3, draw: 1, loss: 0 }');
    return { ...DEFAULT_POINTS };
  }
  const out = { ...DEFAULT_POINTS };
  for (const [k, v] of Object.entries(doc.points)) {
    if (!(k in DEFAULT_POINTS)) errors.push(`points: unknown field "${k}" (allowed: win, draw, loss)`);
    else if (typeof v !== 'number' || v < 0 || v > 100) errors.push(`points: "${k}" must be a number from 0 to 100`);
    else out[k] = v;
  }
  return out;
}

// ---------- elimination ----------

function roundTitle(k, r) {
  const left = k - r;
  if (left === 0) return 'Final';
  if (left === 1) return 'Semifinals';
  if (left === 2) return 'Quarterfinals';
  return `Round of ${2 ** (left + 1)}`;
}

function buildElimination(format, ents, doc, rounds, results, o, errors) {
  const N = ents.length;
  const P = nextPow2(N);
  const k = Math.log2(P);
  if (doc.layout === 'two-sided' && (format !== 'single' || P < 8)) errors.push('"layout: two-sided" needs single elimination with at least 5 entrants');
  if (doc.thirdPlace === true && format !== 'single') errors.push('"thirdPlace" works with single elimination only');
  const bySeed = Object.fromEntries(ents.map((e) => [e.seed, e]));
  const matches = [];
  const mk = (bracket, round, idx, a, b, extra = {}) => {
    const m = { bracket, round, idx, a, b, n: null, ea: null, eb: null, winner: null, loser: null, done: false, auto: false, sa: null, sb: null, scoreText: '', ...extra };
    m.id = `${bracket}${round}.${idx + 1}`;
    matches.push(m);
    return m;
  };
  const seed = (s) => ({ t: 'seed', seed: s });
  const win = (m) => ({ t: 'win', m });
  const lose = (m) => ({ t: 'lose', m });

  // Winners bracket (the only bracket in single elimination).
  const W = [];
  const order = seedOrder(P);
  for (let r = 1; r <= k; r++) {
    W[r] = [];
    for (let i = 0; i < P / 2 ** r; i++) {
      W[r].push(r === 1 ? mk('W', 1, i, seed(order[2 * i]), seed(order[2 * i + 1])) : mk('W', r, i, win(W[r - 1][2 * i]), win(W[r - 1][2 * i + 1])));
    }
  }
  const L = [];
  let GF = null;
  let GF2 = null;
  let third = null;
  if (format === 'double') {
    const rows = 2 * (k - 1);
    for (let r = 1; r <= rows; r++) {
      L[r] = [];
      const count = r % 2 === 1 ? P / 2 ** ((r + 1) / 2 + 1) : P / 2 ** (r / 2 + 1);
      for (let i = 0; i < count; i++) {
        let a;
        let b;
        if (r === 1) {
          a = lose(W[1][2 * i]);
          b = lose(W[1][2 * i + 1]);
        } else if (r % 2 === 0) {
          const j = r / 2;
          a = win(L[r - 1][i]);
          b = lose(W[j + 1][j % 2 === 1 ? count - 1 - i : i]);
        } else {
          a = win(L[r - 1][2 * i]);
          b = win(L[r - 1][2 * i + 1]);
        }
        L[r].push(mk('L', r, i, a, b));
      }
    }
    GF = mk('G', 1, 0, win(W[k][0]), win(L[rows][0]), { kind: 'final' });
    GF2 = mk('G', 2, 0, { t: 'gf', side: 'a' }, { t: 'gf', side: 'b' }, { kind: 'reset' });
  } else if (doc.thirdPlace === true && k >= 2) {
    third = mk('T', 1, 0, lose(W[k - 1][0]), lose(W[k - 1][1]), { kind: 'third' });
  }

  // Static byes: slots that no player will ever fill.
  const byeSlot = (s) => (s.t === 'seed' ? s.seed > N : s.t === 'win' ? s.m.byeBoth : s.t === 'lose' ? s.m.byeAny : false);
  let count = 0;
  for (const m of matches) {
    const a = byeSlot(m.a);
    const b = byeSlot(m.b);
    m.byeA = a;
    m.byeB = b;
    m.byeAny = a || b;
    m.byeBoth = a && b;
    if (!m.byeAny) m.n = ++count;
  }
  const playable = matches.filter((m) => m.n !== null);
  const total = playable.filter((m) => m.kind !== 'reset').length;

  // Round titles and dates.
  if (rounds.length > k) errors.push(`"rounds" lists ${rounds.length} rounds, but this bracket has ${k}`);
  const roundList = [];
  for (let r = 1; r <= k; r++) {
    const custom = rounds[r - 1] || {};
    const base = format === 'double' ? (r === k ? 'Winners final' : `Winners round ${r}`) : roundTitle(k, r);
    roundList.push({ bracket: 'W', round: r, name: custom.name || base, date: custom.date || '' });
  }
  if (format === 'double') {
    for (let r = 1; r <= 2 * (k - 1); r++) roundList.push({ bracket: 'L', round: r, name: r === 2 * (k - 1) ? 'Losers final' : `Losers round ${r}`, date: '' });
    roundList.push({ bracket: 'G', round: 1, name: 'Grand final', date: '' });
  }

  // Players move along the graph.
  const entrantOf = (s) => {
    if (s.t === 'seed') return s.seed > N ? BYE : bySeed[s.seed];
    if (s.t === 'win') return s.m.winner;
    if (s.t === 'lose') return s.m.loser;
    return null;
  };
  const used = new Set();
  const byNumber = new Map();
  const pairs = new Map();
  results.forEach((r) => {
    if (r.match !== null) {
      if (byNumber.has(r.match)) errors.push(`${r.at}: game ${r.match} has a result already (${byNumber.get(r.match).at})`);
      else byNumber.set(r.match, r);
    } else {
      const key = r.players.map(nameKey).sort().join('|');
      if (!pairs.has(key)) pairs.set(key, []);
      pairs.get(key).push(r);
    }
  });
  const known = new Set(ents.map((e) => nameKey(e.name)));

  const apply = (m, r) => {
    const A = m.ea;
    const B = m.eb;
    const find = (name) => (nameKey(name) === nameKey(A.name) ? A : nameKey(name) === nameKey(B.name) ? B : null);
    if (r.draw) {
      errors.push(`${r.at}: elimination games cannot be drawn; record a winner for game ${m.n}`);
      return false;
    }
    const parsed = parseScore(r.score);
    // "players" lists the score order. With "match" alone, the score is written winner first.
    let winner = r.winner ? find(r.winner) : null;
    if (r.winner && !winner) {
      errors.push(`${r.at}: "${r.winner}" did not play game ${m.n}; its players are ${A.name} and ${B.name}`);
      return false;
    }
    const first = r.players ? find(r.players[0]) : winner;
    if (!winner && parsed && first && parsed[0] !== parsed[1]) winner = parsed[0] > parsed[1] ? first : first === A ? B : A;
    if (!winner) {
      errors.push(`${r.at}: name the "winner" of game ${m.n} (${A.name} v ${B.name})`);
      return false;
    }
    const loser = winner === A ? B : A;
    if (parsed) {
      const [x, y] = first === B ? [parsed[1], parsed[0]] : parsed;
      m.sa = x;
      m.sb = y;
      if ((winner === A && x < y) || (winner === B && y < x)) errors.push(`${r.at}: the score ${r.score} gives game ${m.n} to ${loser.name}, but the winner is ${winner.name}`);
    } else if (r.score !== null) m.scoreText = String(r.score);
    m.winner = winner;
    m.loser = loser;
    m.done = true;
    return true;
  };

  let changed = true;
  while (changed) {
    changed = false;
    for (const m of matches) {
      if (m.done) continue;
      if (m.kind === 'reset') {
        if (!GF.done) continue;
        if (GF.winner === GF.eb) {
          m.ea = GF.ea;
          m.eb = GF.eb;
        } else {
          m.dead = true;
          m.done = true;
          changed = true;
          continue;
        }
      } else {
        m.ea = entrantOf(m.a);
        m.eb = entrantOf(m.b);
      }
      if (!m.ea || !m.eb) continue;
      if (m.ea === BYE || m.eb === BYE) {
        m.winner = m.ea === BYE ? m.eb : m.ea;
        m.loser = BYE;
        m.done = true;
        m.auto = true;
        changed = true;
        continue;
      }
      if (o.blank) continue;
      let r = byNumber.get(m.n);
      if (!r) r = (pairs.get([m.ea.name, m.eb.name].map(nameKey).sort().join('|')) || []).find((x) => !used.has(x));
      if (r) {
        used.add(r);
        if (apply(m, r)) changed = true;
      }
    }
  }
  // Results that reached nothing.
  for (const r of results) {
    if (used.has(r)) continue;
    if (r.match !== null) {
      const m = matches.find((x) => x.n === r.match);
      if (!m) errors.push(`${r.at}: there is no game ${r.match}; this bracket has games 1 to ${count}`);
      else if (m.kind === 'reset' && m.dead) errors.push(`${r.at}: game ${r.match} is only played if the losers-bracket finalist wins game ${GF.n}`);
      else errors.push(`${r.at}: game ${r.match} is not ready; record the games before it first (it needs ${[m.a, m.b].map(describe).join(' and ')})`);
    } else {
      const unknown = r.players.filter((p) => !known.has(nameKey(p)));
      if (unknown.length) errors.push(`${r.at}: "${unknown.join('" and "')}" ${unknown.length > 1 ? 'are' : 'is'} not in the entrants list`);
      else errors.push(`${r.at}: ${r.players.join(' v ')} do not meet in any game yet. Check the earlier results, or use "match" with a game number`);
    }
  }
  function describe(s) {
    if (s.t === 'win') return `the winner of game ${s.m.n ?? s.m.id}`;
    if (s.t === 'lose') return `the loser of game ${s.m.n ?? s.m.id}`;
    return 'a seed';
  }

  let champion = null;
  if (format === 'double') {
    if (GF.done && GF.winner === GF.ea) champion = GF.winner;
    else if (GF2.done && !GF2.dead) champion = GF2.winner;
  } else if (W[k][0].done) champion = W[k][0].winner;
  if (champion === BYE) champion = null;

  const twoSided = format === 'single' && (doc.layout === 'two-sided' || ((doc.layout === undefined || doc.layout === 'auto') && P >= 32));
  const played = playable.filter((m) => m.done && !m.dead && m.kind !== 'reset').length;
  return {
    kind: 'elim', format, N, P, k, entrants: ents, matches, rounds: roundList, champion, twoSided, third, GF, GF2, W, L,
    progress: { played, total }, blank: !!o.blank,
  };
}

// ---------- round robin ----------

function buildRoundRobin(ents, doc, rounds, results, points, o, errors) {
  const N = ents.length;
  const idx = ents.map((_, i) => i);
  if (N % 2) idx.push(null);
  const size = idx.length;
  const fixtures = [];
  let cur = [...idx];
  let n = 0;
  for (let r = 0; r < size - 1; r++) {
    const games = [];
    for (let i = 0; i < size / 2; i++) {
      const a = cur[i];
      const b = cur[size - 1 - i];
      if (a !== null && b !== null) games.push({ n: ++n, round: r + 1, a, b, done: false, sa: null, sb: null, draw: false, winner: null, scoreText: '' });
    }
    fixtures.push(games);
    cur = [cur[0], cur[size - 1], ...cur.slice(1, size - 1)];
  }
  if (rounds.length > fixtures.length) errors.push(`"rounds" lists ${rounds.length} rounds, but this schedule has ${fixtures.length}`);
  const flat = fixtures.flat();
  const byPair = new Map(flat.map((f) => [`${Math.min(f.a, f.b)}|${Math.max(f.a, f.b)}`, f]));
  const index = new Map(ents.map((e, i) => [nameKey(e.name), i]));

  if (!o.blank) {
    for (const r of results) {
      let f;
      let order;
      if (r.match !== null) {
        f = flat.find((x) => x.n === r.match);
        if (!f) {
          errors.push(`${r.at}: there is no game ${r.match}; this schedule has games 1 to ${flat.length}`);
          continue;
        }
        order = [f.a, f.b];
      } else {
        order = r.players.map((p) => index.get(nameKey(p)));
        const bad = r.players.filter((p) => !index.has(nameKey(p)));
        if (bad.length) {
          errors.push(`${r.at}: "${bad.join('" and "')}" ${bad.length > 1 ? 'are' : 'is'} not in the entrants list`);
          continue;
        }
        f = byPair.get(`${Math.min(...order)}|${Math.max(...order)}`);
      }
      if (f.done) {
        errors.push(`${r.at}: ${ents[f.a].name} v ${ents[f.b].name} has a result already; each pair meets once`);
        continue;
      }
      const parsed = parseScore(r.score);
      if (r.score !== null && !parsed) {
        errors.push(`${r.at}: in a round robin the score must be two numbers such as "3-1" (got "${r.score}")`);
        continue;
      }
      let winnerIdx = null;
      if (r.winner) {
        winnerIdx = index.get(nameKey(r.winner));
        if (winnerIdx !== f.a && winnerIdx !== f.b) {
          errors.push(`${r.at}: "${r.winner}" did not play ${ents[f.a].name} v ${ents[f.b].name}`);
          continue;
        }
      }
      let sa = null;
      let sb = null;
      let draw = r.draw;
      if (parsed) {
        const [x, y] = parsed;
        [sa, sb] = order[0] === f.a ? [x, y] : [y, x];
        const byScore = sa === sb ? null : sa > sb ? f.a : f.b;
        if (draw && sa !== sb) {
          errors.push(`${r.at}: "draw: true" does not fit the score ${r.score}`);
          continue;
        }
        if (winnerIdx !== null && byScore !== winnerIdx) {
          errors.push(`${r.at}: the score ${r.score} does not match the winner "${r.winner}"`);
          continue;
        }
        winnerIdx = byScore;
        draw = sa === sb;
      } else if (!draw && winnerIdx === null) {
        errors.push(`${r.at}: give a score such as "3-1", a "winner", or "draw: true"`);
        continue;
      }
      Object.assign(f, { done: true, sa, sb, draw, winner: draw ? null : winnerIdx });
    }
  }

  const stand = ents.map((e, i) => ({ i, name: e.name, played: 0, w: 0, d: 0, l: 0, pf: 0, pa: 0, pts: 0, rank: 0 }));
  const cross = ents.map(() => ents.map(() => null));
  for (const f of flat) {
    if (!f.done) continue;
    const A = stand[f.a];
    const B = stand[f.b];
    A.played++;
    B.played++;
    if (f.sa !== null) {
      A.pf += f.sa;
      A.pa += f.sb;
      B.pf += f.sb;
      B.pa += f.sa;
    }
    if (f.draw) {
      A.d++;
      B.d++;
      A.pts += points.draw;
      B.pts += points.draw;
    } else {
      const [W, Lz] = f.winner === f.a ? [A, B] : [B, A];
      W.w++;
      Lz.l++;
      W.pts += points.win;
      Lz.pts += points.loss;
    }
    const cell = (own) => {
      const cls = f.draw ? 'd' : f.winner === own ? 'w' : 'l';
      const [mine, theirs] = own === f.a ? [f.sa, f.sb] : [f.sb, f.sa];
      return { cls, text: f.sa === null ? cls.toUpperCase() : `${fmtNum(mine)}–${fmtNum(theirs)}` };
    };
    cross[f.a][f.b] = cell(f.a);
    cross[f.b][f.a] = cell(f.b);
  }
  const ranked = [...stand].sort((x, y) => y.pts - x.pts || y.pf - y.pa - (x.pf - x.pa) || y.w - x.w || x.i - y.i);
  ranked.forEach((s, r) => {
    s.rank = r + 1;
  });
  const complete = flat.length > 0 && flat.every((f) => f.done);
  const roundList = fixtures.map((_, r) => ({ name: rounds[r]?.name || `Round ${r + 1}`, date: rounds[r]?.date || '' }));
  return {
    kind: 'rr', format: 'roundrobin', N, entrants: ents, fixtures, rounds: roundList, standings: stand, cross, points, complete,
    champion: complete ? ents[ranked[0].i] : null, progress: { played: flat.filter((f) => f.done).length, total: flat.length }, blank: !!o.blank,
  };
}

/**
 * Build the model for a document that passed the simple field checks.
 * Returns { errors, warnings, model }. The model is null when there are errors.
 */
export function buildModel(doc, { blank = false } = {}) {
  const errors = [];
  const warnings = [];
  const format = doc.format ?? 'single';
  const asBlank = blank || doc.blank === true;
  let ents = readEntrants(doc, format, errors, warnings);
  const rounds = readRounds(doc, errors);
  let results = readResults(doc, errors);
  const points = readPoints(doc, errors);
  if (!ents) return { errors, warnings, model: null };
  if (asBlank) {
    if (results.length) warnings.push('blank mode ignores the results');
    results = [];
    ents = ents.map((e) => ({ name: '', seed: e.seed, blank: true }));
  } else if (ents.some((e) => e.blank)) results = [];
  const o = { blank: asBlank || ents.some((e) => e.blank) };
  if (!o.blank && ents.length >= 32 && format === 'single' && (doc.paper ?? 'a4') !== 'a3') warnings.push(`${ents.length} entrants print below 6 pt on A4 or Letter; use --paper a3 for a readable print`);
  const model = format === 'roundrobin'
    ? buildRoundRobin(ents, doc, rounds, results, points, o, errors)
    : buildElimination(format, ents, doc, rounds, results, o, errors);
  return { errors, warnings, model: errors.length ? null : model };
}
