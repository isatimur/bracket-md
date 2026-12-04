// Geometry for elimination brackets. Everything is in "design pixels"; render.mjs
// scales the finished drawing to the page. No HTML here.

export const METRICS = {
  wide: { slotW: 176, slotH: 22, gapX: 36, vgap: 12, head: 34 },
  tight: { slotW: 150, slotH: 21, gapX: 26, vgap: 10, head: 34 },
};

/** Place every match, round header, connector and the champion slot. */
export function layoutElimination(model) {
  const { format, k, W, L, GF, GF2, third } = model;
  const dense = format === 'double' || model.twoSided || k >= 5;
  const base = dense ? METRICS.tight : METRICS.wide;
  // Widen the boxes for long names (CJK letters count double), up to a cap.
  const width = (s) => [...s].reduce((a, c) => a + (/[ᄀ-ᇿ⺀-꓏가-힯＀-￯]/.test(c) ? 1.9 : 1), 0);
  const longest = Math.max(...model.entrants.map((e) => width(e.name)));
  const M = { ...base, slotW: Math.min(dense ? 168 : 216, Math.max(base.slotW, Math.ceil(longest * 7.2 + 72))) };
  const H = 2 * M.slotH;
  const pitch = H + M.vgap;
  const col = M.slotW + M.gapX;
  const out = { boxes: [], heads: [], links: [], sects: [], champ: null, M, H };
  const at = new Map();

  const place = (m, x, yc) => {
    const b = { m, x, y: yc - H / 2, yc };
    at.set(m, b);
    out.boxes.push(b);
    return b;
  };
  const link = (from, to, side) => {
    // From a feeder match to the match it feeds. side "right": feeder sits left of the target.
    const fx = side === 'right' ? from.x + M.slotW : from.x;
    const tx = side === 'right' ? to.x : to.x + M.slotW;
    const xm = side === 'right' ? to.x - M.gapX / 2 : to.x + M.slotW + M.gapX / 2;
    const m = from.m;
    const cls = m.auto ? 'bye' : m.done && !m.dead ? 'on' : '';
    out.links.push({ d: `M${fx} ${from.yc}H${xm}V${to.yc}H${tx}`, cls });
  };
  const head = (x, y, round, side) => out.heads.push({ x, y, w: M.slotW, name: round.name, date: round.date, side, r: round.round || 0 });
  const roundOf = (bracket, r) => model.rounds.find((x) => x.bracket === bracket && x.round === r);
  const Hhead = M.head;
  const sectH = format === 'double' ? 26 : 0;

  if (model.twoSided) {
    const y0 = Hhead + 12;
    const cols = 2 * k - 1;
    const colX = (c) => c * col;
    const leftOf = (r, i) => i < W[r].length / 2;
    const yc = new Map();
    const ycOf = (m, r, i) => {
      if (yc.has(m)) return yc.get(m);
      let v;
      if (r === 1) v = y0 + (i % (W[1].length / 2)) * pitch + H / 2;
      else v = (ycOf(W[r - 1][2 * i], r - 1, 2 * i) + ycOf(W[r - 1][2 * i + 1], r - 1, 2 * i + 1)) / 2;
      yc.set(m, v);
      return v;
    };
    for (let r = 1; r <= k; r++) {
      W[r].forEach((m, i) => {
        const y = ycOf(m, r, i);
        if (r === k) place(m, colX(k - 1), y);
        else place(m, leftOf(r, i) ? colX(r - 1) : colX(cols - r), y);
      });
      if (r < k) {
        head(colX(r - 1), sectH, roundOf('W', r), 'left');
        head(colX(cols - r), sectH, roundOf('W', r), 'right');
      } else head(colX(k - 1), sectH, roundOf('W', r), 'center');
    }
    for (let r = 2; r <= k; r++) {
      W[r].forEach((m, i) => {
        const to = at.get(m);
        [2 * i, 2 * i + 1].forEach((j) => {
          const from = at.get(W[r - 1][j]);
          link(from, to, from.x < to.x ? 'right' : 'left');
        });
      });
    }
    const fin = at.get(W[k][0]);
    out.champ = { x: fin.x, y: fin.y - H - 56, w: M.slotW };
    if (third) {
      const b = place(third, fin.x, fin.yc + H + 70);
      b.label = 'Third place';
    }
    out.twoSidedCols = cols;
  } else {
    const y0 = Hhead + sectH + 12;
    const yc = new Map();
    const ycOf = (m, r, i) => {
      if (yc.has(m)) return yc.get(m);
      const v = r === 1 ? y0 + i * pitch + H / 2 : (ycOf(W[r - 1][2 * i], r - 1, 2 * i) + ycOf(W[r - 1][2 * i + 1], r - 1, 2 * i + 1)) / 2;
      yc.set(m, v);
      return v;
    };
    for (let r = 1; r <= k; r++) {
      W[r].forEach((m, i) => place(m, (r - 1) * col, ycOf(m, r, i)));
      head((r - 1) * col, sectH, roundOf('W', r), 'left');
    }
    for (let r = 2; r <= k; r++) {
      W[r].forEach((m, i) => {
        [2 * i, 2 * i + 1].forEach((j) => link(at.get(W[r - 1][j]), at.get(m), 'right'));
      });
    }
    const fin = at.get(W[k][0]);
    if (format === 'single') {
      out.champ = { x: k * col, y: fin.yc - H / 2, w: M.slotW };
      out.links.push({ d: `M${fin.x + M.slotW} ${fin.yc}H${k * col}`, cls: fin.m.done ? 'on' : '' });
      head(k * col, sectH, { name: 'Champion', date: '' }, 'left');
      if (third) {
        const b = place(third, fin.x, fin.yc + H + 62);
        b.label = 'Third place';
      }
    } else {
      // Double elimination: losers bracket under the winners bracket, grand final at the far right.
      const rows = 2 * (k - 1);
      const wBottom = y0 + W[1].length * pitch;
      const lHead = wBottom + 14;
      const ly0 = lHead + sectH + Hhead + 4;
      out.sects.push({ x: 0, y: 0, text: 'Winners bracket' });
      out.sects.push({ x: 0, y: lHead, text: 'Losers bracket' });
      const lyc = new Map();
      const lycOf = (m, r, i) => {
        if (lyc.has(m)) return lyc.get(m);
        let v;
        if (r === 1) v = ly0 + i * pitch + H / 2;
        else if (r % 2 === 0) v = lycOf(L[r - 1][i], r - 1, i);
        else v = (lycOf(L[r - 1][2 * i], r - 1, 2 * i) + lycOf(L[r - 1][2 * i + 1], r - 1, 2 * i + 1)) / 2;
        lyc.set(m, v);
        return v;
      };
      for (let r = 1; r <= rows; r++) {
        L[r].forEach((m, i) => place(m, (r - 1) * col, lycOf(m, r, i)));
        head((r - 1) * col, lHead + sectH, roundOf('L', r), 'left');
      }
      for (let r = 2; r <= rows; r++) {
        L[r].forEach((m, i) => {
          const kids = r % 2 === 0 ? [i] : [2 * i, 2 * i + 1];
          kids.forEach((j) => link(at.get(L[r - 1][j]), at.get(m), 'right'));
        });
      }
      const C = Math.max(k, rows) + 1;
      const wf = at.get(W[k][0]);
      const lf = at.get(L[rows][0]);
      const gyc = (wf.yc + lf.yc) / 2;
      const gf = place(GF, (C - 1) * col, gyc);
      link(wf, gf, 'right');
      link(lf, gf, 'right');
      head((C - 1) * col, sectH, { name: 'Grand final', date: '' }, 'left');
      const g2 = place(GF2, gf.x, gf.yc + H + 56);
      g2.label = 'Reset, if needed';
      out.champ = { x: gf.x, y: gf.y - H - 52, w: M.slotW };
      out.links.push({ d: `M${gf.x + M.slotW / 2} ${gf.y}V${out.champ.y + H}`, cls: GF.done && GF.winner === GF.ea ? 'on' : '' });
    }
  }
  if (out.champ && model.twoSided) out.links.push({ d: `M${out.champ.x + M.slotW / 2} ${out.champ.y + H}V${at.get(W[k][0]).y}`, cls: W[k][0].done ? 'on' : '' });

  // Move everything so the drawing starts at (pad, pad), and size it.
  const pad = 6;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const see = (x, y, w, h) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + w);
    maxY = Math.max(maxY, y + h);
  };
  for (const b of out.boxes) see(b.x, b.y - (b.label ? 18 : 0), M.slotW, H);
  for (const h of out.heads) see(h.x, h.y, h.w, Hhead);
  for (const s of out.sects) see(s.x, s.y, 120, 14);
  if (out.champ) see(out.champ.x, out.champ.y - 20, M.slotW, H + 20);
  const dx = pad - minX;
  const dy = pad - minY;
  for (const b of out.boxes) {
    b.x += dx;
    b.y += dy;
    b.yc += dy;
  }
  for (const h of out.heads) {
    h.x += dx;
    h.y += dy;
  }
  for (const s of out.sects) {
    s.x += dx;
    s.y += dy;
  }
  if (out.champ) {
    out.champ.x += dx;
    out.champ.y += dy;
  }
  for (const l of out.links) {
    l.d = l.d.replace(/([MHV])(-?[\d.]+)(?: (-?[\d.]+))?/g, (all, c, a, b) => {
      if (c === 'M') return `M${+a + dx} ${+b + dy}`;
      return c === 'H' ? `H${+a + dx}` : `V${+a + dy}`;
    });
  }
  out.w = Math.ceil(maxX - minX + 2 * pad);
  out.h = Math.ceil(maxY - minY + 2 * pad);
  out.at = at;
  return out;
}
