// Render a bracket document to one self-contained, print-ready HTML file.
// The page is fixed to the paper size. The drawing is built in design pixels and
// scaled to fit the page; a small inline script refines the scale once fonts
// load and before printing, and sets data-fit="ok" on <html> when nothing spills.

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, DEFAULT_ORIENTATION, pageSize } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { BYE, FORMAT_LABEL, fmtNum } from './model.mjs';
import { validate } from './validate.mjs';
import { layoutElimination } from './layout.mjs';

const PX_PER_MM = 96 / 25.4;
const NAME_PX = 12; // the base size of a name inside a box, before scaling

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9d9d4;min-height:100vh;display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start;padding:36px 16px}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  padding:var(--pad,12mm);box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.2);overflow-wrap:anywhere}
.hd{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm}
.hd-main{min-width:0}
.meta{list-style:none;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.2em 1.4em;text-align:end}
.stage{flex:1 1 0;min-height:0;min-width:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.fit{position:relative;flex:none;width:calc(var(--bw)*var(--s)*1px);height:calc(var(--bh)*var(--s)*1px)}
.bracket{position:absolute;left:0;top:0;width:calc(var(--bw)*1px);height:calc(var(--bh)*1px);transform:scale(var(--s));transform-origin:0 0;direction:ltr;font-size:${NAME_PX}px;line-height:1.2}
.sheet{background:var(--paper);color:var(--ink)}
.links{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.ln{fill:none;stroke:var(--line);stroke-width:1.6;stroke-linejoin:round}
.ln.on{stroke:var(--accent)}
.m{box-shadow:0 0 0 1px var(--line)}
.s{background:var(--slot)}
.s+.s{border-top:1px solid var(--line)}
.s.win{background:var(--win-bg);color:var(--win-ink);font-weight:700}
.s.lose{color:var(--dim)}
.s.bye,.s.tbd{color:var(--dim)}
.s.bye .nm{font-style:italic}
.sd{color:var(--dim);font-size:.8em}
.mn{background:var(--paper);color:var(--dim)}
.s.line .nm{align-self:stretch;background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 4px)/100% 1px no-repeat}
.m.cond{opacity:.72}
.m.dead{opacity:.35}
.ln.dash{stroke-dasharray:3 4}
.ln.bye{stroke-dasharray:2 3}
.m{position:absolute;width:var(--sw);height:calc(var(--sh)*2)}
.s{display:flex;align-items:center;gap:4px;height:var(--sh);padding:0 5px;overflow:hidden;white-space:nowrap}
.sd{flex:none;min-width:1.5em;text-align:center;font-style:normal}
.nm{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:inherit;unicode-bidi:plaintext;text-align:start}
.sc{flex:none;min-width:1.4em;text-align:center;font-style:normal}
.mn{position:absolute;left:0;top:-9px;z-index:2;font-size:8px;line-height:9px;padding:0 3px}
.sd:empty{visibility:hidden}
.ml{position:absolute;left:24px;bottom:calc(100% + 3px);white-space:nowrap}
.rh{position:absolute;display:flex;flex-direction:column;justify-content:flex-start;height:34px;white-space:nowrap}
.rh.center,.rh.right{text-align:start}
.rh i{font-style:normal}
.sect{position:absolute;white-space:nowrap}
.champ{position:absolute}
.champ .cl{position:absolute;left:0;bottom:calc(100% + 3px);white-space:nowrap}
.champ .s{height:100%;justify-content:center;text-align:center}
.champ .nm{text-align:center}
.s.bye .nm{text-align:center}
.s.lbl .nm{font-size:.85em}
.ft{flex:none;display:flex;justify-content:space-between;align-items:baseline;gap:6mm}
.xt{border-collapse:separate;border-spacing:0;table-layout:fixed}
.xt td,.xt th{text-align:center;overflow:hidden;white-space:nowrap;padding:0 2px}
.xt td.nm-c{text-align:start;padding:0 8px}
.xt td.nm-c b{display:block;overflow:hidden;text-overflow:ellipsis;font-weight:inherit;unicode-bidi:plaintext}
.rr{display:flex;gap:36px;align-items:flex-start}
.fx{display:flex;gap:22px;align-items:flex-start}
.fx-col{width:290px;display:flex;flex-direction:column;gap:10px}
.fx-r h3{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:inherit}
.fx-r h3 i{font-style:normal}
.fx-r ol{list-style:none}
.fx-r li{display:grid;grid-template-columns:20px 1fr 42px 1fr;align-items:center;height:20px;gap:3px}
.fx-r li>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;unicode-bidi:plaintext}
.fx-r .fa{text-align:end}.fx-r .fs{text-align:center}
.cbar{display:flex;align-items:center;gap:12px;height:44px;margin-top:16px;padding:0 12px}
.cbar b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:inherit;unicode-bidi:plaintext}
.pv{flex:none;width:calc(var(--w)*var(--z));display:flex;flex-direction:column;gap:10px}
.pvb{width:calc(var(--w)*var(--z));height:calc(var(--h)*var(--z));overflow:hidden}
.pvb>.sheet{transform:scale(var(--z));transform-origin:0 0}
.pv figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.pv figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--w);height:var(--h)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none}
}`;

const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(s){var st=s.querySelector('.stage'),b=s.querySelector('.bracket');if(!st||!b)return;var cs=getComputedStyle(st);var aw=st.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),ah=st.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);var k=Math.min(aw/(+b.getAttribute('data-w')),ah/(+b.getAttribute('data-h')),+b.getAttribute('data-max')||1.5);k=Math.floor(k*1000)/1000;s.style.setProperty('--s',String(k));s.setAttribute('data-scale',String(k));if(!(k>0&&st.scrollHeight<=st.clientHeight+1&&st.scrollWidth<=st.clientWidth+1&&s.scrollHeight<=s.clientHeight+1))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

// ---------- elimination ----------

function slotHtml(model, m, which) {
  const ent = which === 'a' ? m.ea : m.eb;
  const src = which === 'a' ? m.a : m.b;
  const score = which === 'a' ? m.sa : m.sb;
  if (ent === BYE) return '<div class="s bye"><b class="nm">bye</b></div>';
  if (!ent) {
    const label = src.t === 'lose' && src.m.n ? `Loser of ${src.m.n}` : '';
    return `<div class="s tbd${label ? ' lbl' : ''}${model.blank ? ' line' : ''}"><i class="sd"></i><b class="nm">${esc(label)}</b><em class="sc"></em></div>`;
  }
  const decided = m.done && !m.auto && !m.dead;
  const state = decided ? (ent === m.winner ? ' win' : ' lose') : m.auto && ent === m.winner ? ' adv' : '';
  let sc = '';
  if (score !== null) sc = fmtNum(score);
  else if (m.scoreText && ent === m.winner) sc = esc(m.scoreText);
  const line = ent.name === '' ? ' line' : '';
  return `<div class="s${state}${line}"><i class="sd">${esc(ent.seed)}</i><b class="nm" dir="auto">${esc(ent.name)}</b><em class="sc">${sc}</em></div>`;
}

function matchHtml(model, b) {
  const m = b.m;
  const cls = ['m', m.done && !m.auto && !m.dead ? 'done' : '', m.auto ? 'auto' : '', m.kind === 'reset' ? 'cond' : '', m.dead ? 'dead' : '', m.kind === 'third' ? 'third' : '']
    .filter(Boolean).join(' ');
  return `<div class="${cls}" style="left:${b.x}px;top:${b.y}px"${m.n ? ` data-n="${m.n}"` : ''}>${m.n ? `<span class="mn">${m.n}</span>` : ''}${b.label ? `<span class="ml">${esc(b.label)}</span>` : ''}${slotHtml(model, m, 'a')}${slotHtml(model, m, 'b')}</div>`;
}

function elimDrawing(model, theme) {
  const lay = layoutElimination(model);
  const { M, H } = lay;
  const parts = [];
  parts.push(`<svg class="links" width="${lay.w}" height="${lay.h}" viewBox="0 0 ${lay.w} ${lay.h}" aria-hidden="true">${theme.defs || ''}${lay.links.map((l) => `<path class="ln${l.cls ? ` ${l.cls}` : ''}" d="${l.d}"/>`).join('')}</svg>`);
  for (const h of lay.heads) {
    parts.push(`<div class="rh ${h.side}" data-r="${h.r}" style="left:${h.x}px;top:${h.y}px;width:${h.w}px"><b dir="auto">${esc(h.name)}</b>${h.date ? `<i dir="auto">${esc(h.date)}</i>` : ''}</div>`);
  }
  for (const s of lay.sects) parts.push(`<div class="sect" style="left:${s.x}px;top:${s.y}px">${esc(s.text)}</div>`);
  for (const b of lay.boxes) parts.push(matchHtml(model, b));
  if (lay.champ) {
    const c = model.champion;
    parts.push(`<div class="champ" style="left:${lay.champ.x}px;top:${lay.champ.y}px;width:${M.slotW}px;height:${H}px"><span class="cl">Champion</span><div class="s${c ? ' win' : ''}${!c && model.blank ? ' line' : ''}"><b class="nm" dir="auto">${c ? esc(c.name) : ''}</b></div></div>`);
  }
  return { html: parts.join('\n'), w: lay.w, h: lay.h, max: 1.7, M };
}

// ---------- round robin ----------

const RR = { rowH: 32, headH: 38, rank: 30, name: 190, cell: 44, stat: 34, pts: 46 };

function rrDrawing(model) {
  const { N, entrants, standings, cross, fixtures, rounds, blank } = model;
  const tableW = RR.rank + RR.name + N * RR.cell + 4 * RR.stat + RR.pts + RR.stat;
  const tableH = RR.headH + N * RR.rowH;
  const lead = model.complete ? standings.find((s) => s.rank === 1).i : -1;
  const played = (s) => s.played > 0;
  const head = `<tr><th class="rk">#</th><th class="nm-c">Entrant</th>${entrants.map((_, i) => `<th class="xh">${i + 1}</th>`).join('')}<th>P</th><th>W</th><th>D</th><th>L</th><th class="pts">Pts</th><th class="pos">Pos</th></tr>`;
  const rows = entrants.map((e, i) => {
    const s = standings[i];
    const cells = entrants.map((_, j) => {
      if (i === j) return '<td class="x self"></td>';
      const c = cross[i][j];
      return c ? `<td class="x ${c.cls}">${esc(c.text)}</td>` : '<td class="x"></td>';
    });
    const stat = (v) => (blank || !played(s) ? '' : fmtNum(v));
    return `<tr class="${i === lead ? 'lead' : ''}"><td class="rk">${i + 1}</td><td class="nm-c${e.name === '' ? ' line' : ''}"><b dir="auto">${esc(e.name)}</b></td>${cells.join('')}<td>${stat(s.played)}</td><td>${stat(s.w)}</td><td>${stat(s.d)}</td><td>${stat(s.l)}</td><td class="pts">${stat(s.pts)}</td><td class="pos">${blank || !played(s) ? '' : s.rank}</td></tr>`;
  });
  const champ = model.champion;
  const left = `<div class="rr-left"><table class="xt" style="width:${tableW}px;height:${tableH}px"><colgroup><col style="width:${RR.rank}px"><col style="width:${RR.name}px">${entrants.map(() => `<col style="width:${RR.cell}px">`).join('')}${`<col style="width:${RR.stat}px">`.repeat(4)}<col style="width:${RR.pts}px"><col style="width:${RR.stat}px"></colgroup><thead>${head}</thead><tbody>${rows.join('')}</tbody></table>` +
    `<div class="cbar" style="width:${tableW}px"><span class="cl">Champion</span><b class="${champ ? 'win' : 'line'}" dir="auto">${champ ? esc(champ.name) : ''}</b></div></div>`;
  const leftH = tableH + 16 + 44;
  let fxHtml = '';
  let fxW = 0;
  let fxH = 0;
  if (N <= 8) {
    const blocks = fixtures.map((games, r) => ({
      h: 24 + games.length * 20,
      html: `<section class="fx-r"><h3><b dir="auto">${esc(rounds[r].name)}</b>${rounds[r].date ? `<i dir="auto">${esc(rounds[r].date)}</i>` : ''}</h3><ol>${games.map((g) => {
        const A = entrants[g.a];
        const B = entrants[g.b];
        const score = g.done ? (g.sa !== null ? `${fmtNum(g.sa)}–${fmtNum(g.sb)}` : g.draw ? 'draw' : '') : 'v';
        const won = (i) => (g.done && !g.draw && g.winner === i ? ' win' : '');
        return `<li><span class="fn">${g.n}</span><span class="fa${won(g.a)}${A.name === '' ? ' line' : ''}" dir="auto">${esc(A.name)}</span><span class="fs">${score}</span><span class="fb${won(g.b)}${B.name === '' ? ' line' : ''}" dir="auto">${esc(B.name)}</span></li>`;
      }).join('')}</ol></section>`,
    }));
    const total = blocks.reduce((a, b) => a + b.h + 10, 0);
    const colsN = Math.max(1, Math.ceil(total / Math.max(leftH * 1.7, 480)));
    const per = Math.ceil(blocks.length / colsN);
    const groups = [];
    for (let i = 0; i < blocks.length; i += per) groups.push(blocks.slice(i, i + per));
    fxHtml = `<div class="fx">${groups.map((g) => `<div class="fx-col">${g.map((b) => b.html).join('')}</div>`).join('')}</div>`;
    fxW = groups.length * 290 + (groups.length - 1) * 22;
    fxH = Math.max(...groups.map((g) => g.reduce((a, b) => a + b.h + 10, -10)));
  }
  const w = tableW + (fxHtml ? 36 + fxW : 0) + 12;
  const h = Math.max(leftH, fxH) + 12;
  return { html: `<div class="rr" style="position:absolute;left:6px;top:6px">${left}${fxHtml}</div>`, w, h, max: 1.5, M: { slotW: 0, slotH: 0 } };
}

// ---------- the page ----------

function sheet(doc, model, theme, paperId, orientation) {
  const page = pageSize(paperId, orientation);
  const d = model.kind === 'elim' ? elimDrawing(model, theme) : rrDrawing(model);
  const chrome = { pad: 12, head: 28, foot: 10, ...(theme.chrome || {}) };
  const availW = (page.w - 2 * chrome.pad) * PX_PER_MM;
  const availH = (page.h - 2 * chrome.pad - chrome.head - chrome.foot) * PX_PER_MM;
  const s = Math.floor(Math.min(availW / d.w, availH / d.h, d.max) * 1000) / 1000;
  const entries = model.kind === 'rr' ? model.N : model.N;
  const meta = [
    doc.date && `<li dir="auto">${esc(doc.date)}</li>`,
    doc.venue && `<li dir="auto">${esc(doc.venue)}</li>`,
    `<li>${esc(FORMAT_LABEL[model.format])} · ${entries} entrants</li>`,
    !model.blank && model.progress.total > 0 && `<li>${model.progress.played} of ${model.progress.total} games played</li>`,
  ].filter(Boolean).join('');
  const note = doc.footer || (model.blank ? 'Write each winner on the line to the right.' : '');
  return `<article class="sheet theme-${theme.id}" data-kind="${model.kind}" data-scale="${s}" style="--w:${page.w}mm;--h:${page.h}mm;--bw:${d.w};--bh:${d.h};--s:${s};--sw:${d.M.slotW}px;--sh:${d.M.slotH}px">
<header class="hd"><div class="hd-main">${doc.kicker ? `<p class="kicker" dir="auto">${esc(doc.kicker)}</p>` : ''}<h1 class="event" dir="auto">${esc(doc.event)}</h1>${doc.subtitle ? `<p class="sub" dir="auto">${esc(doc.subtitle)}</p>` : ''}</div><ul class="meta">${meta}</ul></header>
<div class="stage"><div class="fit"><div class="bracket" role="group" aria-label="${esc(FORMAT_LABEL[model.format])}" data-w="${d.w}" data-h="${d.h}" data-max="${d.max}">
${d.html}
</div></div></div>
<footer class="ft"><span class="note" dir="auto">${esc(note)}</span><span class="brand">bracket-md</span></footer>
</article>`;
}

function document_({ doc, themes, paperId, orientation, body, webfonts }) {
  const lang = doc.lang || 'en';
  const page = pageSize(paperId, orientation);
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.event)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${page.w}mm ${page.h}mm;margin:0}
:root{--w:${page.w}mm;--h:${page.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function modelFor(doc, blank) {
  const { errors, model } = validate(doc, { blank });
  if (errors.length) throw new Error(`the document has ${errors.length} problem${errors.length > 1 ? 's' : ''}; run validate first:\n  - ${errors.join('\n  - ')}`);
  return model;
}

function resolveOptions(doc, { paper, orientation }) {
  const p = paper || doc.paper || DEFAULT_PAPER;
  pickPaper(p);
  const o = orientation || doc.orientation || DEFAULT_ORIENTATION;
  if (!['landscape', 'portrait'].includes(o)) throw new Error(`unknown orientation "${o}"; use landscape or portrait`);
  return { paperId: p, orientation: o };
}

/** Render one print-ready page. Options override the document's theme, paper and orientation. */
export function renderBracket(doc, { theme, paper, orientation, blank = false, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const { paperId, orientation: o } = resolveOptions(doc, { paper, orientation });
  const model = modelFor(doc, blank);
  return document_({ doc, themes: [t], paperId, orientation: o, body: sheet(doc, model, t, paperId, o), webfonts });
}

/** Render the same bracket in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, orientation, blank = false, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const { paperId, orientation: o } = resolveOptions(doc, { paper, orientation });
  const model = modelFor(doc, blank);
  const body = list
    .map((t) => `<figure class="pv" style="--z:.36"><div class="pvb">${sheet(doc, model, t, paperId, o)}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return document_({ doc, themes: list, paperId, orientation: o, body, webfonts });
}
