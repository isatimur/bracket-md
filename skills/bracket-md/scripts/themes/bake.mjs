// Bake: a kids' bake-off poster. Butter-cream paper, sprinkle dots, cocoa
// outlines, round badges and pill labels in strawberry, mint, blueberry and butter.

const T = '.theme-bake';

export default {
  id: 'bake',
  label: "Kids' bake-off",
  mood: 'Butter-cream paper, sprinkles, chunky rounded type, sticker boxes and pill labels.',
  fonts: ['Fredoka:wght@400;500;600;700'],
  chrome: { pad: 12, head: 30, foot: 9 },
  css: `
${T}{--paper:#fff1cf;--ink:#4a2c2a;--line:#4a2c2a;--accent:#ff5d73;--slot:#ffffff;--win-bg:#b8efd6;--win-ink:#17483a;--dim:#a0796c;--pad:12mm;
  font-family:"Fredoka","Baloo 2","Nunito","Arial Rounded MT Bold","Noto Sans KR","Apple SD Gothic Neo","Noto Sans Arabic",system-ui,sans-serif;
  background-image:radial-gradient(circle at 12px 14px,#ff5d73 0 3.2px,transparent 3.7px),radial-gradient(circle at 56px 44px,#2ec4a6 0 3.2px,transparent 3.7px),radial-gradient(circle at 30px 74px,#5b7cfa 0 3.2px,transparent 3.7px),radial-gradient(circle at 78px 10px,#f5a623 0 3.2px,transparent 3.7px),radial-gradient(circle at 84px 66px,#ff5d73 0 3.2px,transparent 3.7px);
  background-size:96px 96px}
${T} .hd{align-items:center;padding-bottom:2mm}
${T} .kicker{display:inline-block;background:#2ec4a6;color:#fff;border-radius:99px;padding:.4mm 3.6mm;font-weight:600;font-size:11pt;letter-spacing:.06em;margin-bottom:1.6mm;box-shadow:0 0 0 .6mm var(--ink)}
${T} .event{font-weight:700;font-size:34pt;line-height:1;color:var(--ink);text-shadow:.9mm .9mm 0 #ffd166;transform:rotate(-1.2deg);transform-origin:0 100%}
${T} .sub{font-weight:500;font-size:14pt;margin-top:1.6mm;color:#7a4a3f}
${T} .meta{font-size:11pt;font-weight:600;flex-direction:column;align-items:flex-end;gap:1mm}
${T} .meta li{background:#fff;border-radius:99px;padding:.3mm 3.4mm;box-shadow:0 0 0 .55mm var(--ink)}
${T} .meta li:first-child{background:#ffd166}
${T} .stage{background:rgba(255,248,232,.94);border-radius:6mm;box-shadow:0 0 0 .8mm var(--ink),0 1.4mm 0 .8mm rgba(74,44,42,.25);padding:2.5mm;margin:1mm .8mm}
${T} .rh b{display:inline-block;align-self:flex-start;color:#fff;background:#ff5d73;border-radius:99px;padding:1px 11px 2px;font-weight:600;font-size:12.5px;letter-spacing:.02em;box-shadow:0 0 0 1.6px var(--ink)}
${T} .rh[data-r="2"] b{background:#5b7cfa}
${T} .rh[data-r="3"] b{background:#2ec4a6}
${T} .rh[data-r="4"] b{background:#f5a623}
${T} .rh[data-r="5"] b{background:#a86bf0}
${T} .rh[data-r="6"] b{background:#ff5d73}
${T} .rh i{font-weight:500;font-size:11.5px;color:#7a4a3f;margin-top:3px;padding-inline-start:4px}
${T} .sect{font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#7a4a3f}
${T} .m{border-radius:11px;overflow:hidden;box-shadow:0 0 0 2.4px var(--ink),0 3px 0 2.4px rgba(74,44,42,.28)}
${T} .ml{background:#ffd166;border-radius:99px;padding:0 9px;font-weight:600;font-size:11px;box-shadow:0 0 0 1.6px var(--ink);bottom:calc(100% + 5px)}
${T} .m{overflow:visible}
${T} .s{font-size:13.5px;font-weight:500}
${T} .s:first-of-type{border-radius:9px 9px 0 0}
${T} .s:last-of-type{border-radius:0 0 9px 9px}
${T} .s+.s{border-top:2.4px solid var(--ink)}
${T} .s.win{font-weight:600}
${T} .s.lose{color:#a0796c}
${T} .s.bye,${T} .s.tbd{background:#f5e7c4}
${T} .sd{display:grid;place-items:center;background:#ffd166;color:var(--ink);border-radius:50%;min-width:1.7em;height:1.7em;font-weight:600;font-size:10.5px;box-shadow:0 0 0 1.4px var(--ink)}
${T} .sc{font-weight:700;font-size:12.5px}
${T} .sc:not(:empty){background:var(--ink);color:#fff;border-radius:99px;padding:0 7px;min-width:1.9em}
${T} .mn{background:var(--ink);color:#fff;border-radius:99px;font-weight:600;font-size:9px;top:-10px;left:5px;padding:0 5px}
${T} .ln{stroke:var(--ink);stroke-width:2.5;stroke-linecap:round}
${T} .ln.on{stroke:#ff5d73;stroke-width:3.2}
${T} .champ .cl{font-weight:700;font-size:14px;color:#ff5d73;letter-spacing:.04em;text-shadow:0 0 0 var(--ink)}
${T} .champ .cl::before{content:"\\2605\\00a0"}
${T} .champ .s{background:#fff;border-radius:14px;font-size:18px;font-weight:700;box-shadow:0 0 0 2.4px var(--ink),0 3px 0 2.4px rgba(74,44,42,.28)}
${T} .champ .s.win{background:#ffd166}
${T} .ft{font-size:11pt;font-weight:500;color:#7a4a3f;padding-top:1.8mm}
${T} .brand{font-weight:600}
${T} .xt td,${T} .xt th{border-bottom:2px solid #f0dfb8}
${T} .xt th{font-weight:600;font-size:13px;color:#fff;background:#5b7cfa;border-bottom:0}
${T} .xt th.nm-c{border-radius:10px 0 0 10px;padding-inline-start:10px}
${T} .xt th.pos{border-radius:0 10px 10px 0}
${T} .xt td{background:#fff;font-size:14px;font-weight:500}
${T} .xt td.rk{font-weight:600;color:#7a4a3f}
${T} .xt td.nm-c b{font-size:15.5px;font-weight:600}
${T} .xt td.x.w{background:#b8efd6;color:#17483a;font-weight:600}
${T} .xt td.x.l{background:#ffd9de;color:#8a2b3b}
${T} .xt td.x.d{background:#fff0b3;color:#6a5413}
${T} .xt td.x.self{background:repeating-linear-gradient(135deg,#f5e7c4 0 4px,#fff1cf 4px 8px)}
${T} .xt td.pts{font-weight:700;font-size:16px;color:#ff5d73}
${T} .xt tr.lead td{background:#ffe08a}
${T} .fx-r h3{font-weight:700;font-size:13px;color:#fff;background:#ff5d73;border-radius:99px;padding:1px 11px 2px;margin-bottom:3px;box-shadow:0 0 0 1.6px var(--ink)}
${T} .fx-r h3 i{font-weight:500;font-size:11.5px;color:#fff}
${T} .fx-r li{font-size:14px;font-weight:500}
${T} .fx-r .fn{color:var(--dim);font-size:10.5px}
${T} .fx-r .fs{font-weight:700;color:#ff5d73}
${T} .fx-r .win{font-weight:700;color:#17483a}
${T} .fx-r .line{background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 3px)/100% 1px no-repeat}
${T} .cbar{background:#ffd166;border-radius:14px;box-shadow:0 0 0 2.4px var(--ink),0 3px 0 2.4px rgba(74,44,42,.28)}
${T} .cbar .cl{font-weight:700;font-size:13px;color:#ff5d73}
${T} .cbar .cl::before{content:"\\2605\\00a0"}
${T} .cbar b{font-size:20px;font-weight:700}
${T} .cbar b.line{align-self:stretch;background:linear-gradient(var(--ink),var(--ink)) 0 calc(100% - 9px)/100% 1.5px no-repeat}
`,
};
