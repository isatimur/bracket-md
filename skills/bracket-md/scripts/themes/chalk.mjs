// Chalk: a pub quiz chalkboard in a wooden frame. Slate green, chalk white,
// yellow, pink and blue, hand-lettered type, boxes drawn a little off true.

const T = '.theme-chalk';

export default {
  id: 'chalk',
  label: 'Pub quiz chalkboard',
  mood: 'Slate board in a wooden frame, hand-lettered chalk in four colours, wobbly lines.',
  fonts: ['Caveat+Brush', 'Patrick+Hand'],
  chrome: { pad: 17, head: 30, foot: 9 },
  defs: '<defs><filter id="chalk-rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter></defs>',
  css: `
${T}{--paper:#25322c;--ink:#f3f0e6;--line:#d9d6c9;--accent:#f7d65a;--slot:transparent;--win-bg:rgba(247,214,90,.13);--win-ink:#fff4c2;--dim:#a2ada5;--pad:11mm;
  border:5mm solid #7a4e2b;border-color:#8c5c34 #6c4423 #5f3a1d #7b4f2c;
  box-shadow:inset 0 0 0 1.2mm #4a2e17,inset 0 0 28mm rgba(0,0,0,.55);
  font-family:"Patrick Hand","Chalkboard SE","Comic Sans MS","Noto Sans KR","Apple SD Gothic Neo","Noto Sans Arabic",sans-serif;
  background-image:radial-gradient(60% 40% at 24% 18%,rgba(255,255,255,.075),transparent 70%),radial-gradient(50% 35% at 82% 78%,rgba(255,255,255,.055),transparent 70%),repeating-linear-gradient(100deg,rgba(255,255,255,.014) 0 3px,transparent 3px 9px)}
${T} .hd{padding-bottom:2.5mm;margin-bottom:2mm;border-bottom:2px dashed rgba(243,240,230,.55)}
${T} .kicker{font-size:13pt;letter-spacing:.2em;text-transform:uppercase;color:#8fd0ff;margin-bottom:.6mm}
${T} .event{font-family:"Caveat Brush","Patrick Hand",cursive;font-weight:400;font-size:38pt;line-height:.98;color:var(--accent);text-decoration:underline wavy rgba(243,240,230,.6);text-decoration-thickness:1.4px;text-underline-offset:6px;transform:rotate(-.8deg);transform-origin:0 100%}
${T} .sub{font-size:15pt;color:#ff9eb5;margin-top:2mm}
${T} .meta{font-size:13.5pt;flex-direction:column;align-items:flex-end;gap:.2mm;color:var(--ink)}
${T} .meta li:first-child{color:var(--accent)}
${T} .rh b{font-family:"Caveat Brush","Patrick Hand",cursive;font-weight:400;font-size:20px;color:#8fd0ff;letter-spacing:.02em;line-height:1}
${T} .rh i{color:#ff9eb5;font-size:14px;margin-top:1px}
${T} .sect{font-family:"Caveat Brush","Patrick Hand",cursive;font-size:19px;color:var(--accent);letter-spacing:.04em}
${T} .m{box-shadow:none;border:1.6px solid rgba(243,240,230,.88);border-radius:3px 8px 4px 7px/7px 3px 8px 4px}
${T} .s{font-size:16px;line-height:1}
${T} .s+.s{border-top:1.6px solid rgba(243,240,230,.7)}
${T} .s.win .nm{color:#ffe88a;text-decoration:underline;text-decoration-color:rgba(247,214,90,.7);text-underline-offset:2px;text-decoration-thickness:1.2px}
${T} .s.win{font-weight:400}
${T} .s.lose{color:#9aa59d}
${T} .s.bye{color:#74807a}
${T} .s.tbd.lbl .nm{color:#8fd0ff;font-size:14px}
${T} .sd{font-size:12px;color:#8fd0ff}
${T} .sc{font-size:17px;color:#ff9eb5;font-weight:400}
${T} .mn{background:var(--paper);color:#8fd0ff;font-size:10px;top:-11px;left:4px}
${T} .ml{color:#8fd0ff;font-family:"Caveat Brush","Patrick Hand",cursive;font-size:16px;letter-spacing:.04em}
${T} .links{filter:url(#chalk-rough)}
${T} .ln{stroke:rgba(243,240,230,.75);stroke-width:1.9;stroke-linecap:round}
${T} .ln.on{stroke:var(--accent);stroke-width:2.3}
${T} .champ .cl{font-family:"Caveat Brush","Patrick Hand",cursive;font-size:21px;color:var(--accent);letter-spacing:.04em}
${T} .champ .cl::before{content:"\\2605\\00a0"}
${T} .champ .s{border:2px dashed var(--accent);border-radius:6px 10px 6px 9px/9px 6px 10px 6px;font-family:"Caveat Brush","Patrick Hand",cursive;font-size:23px;color:#ffe88a}
${T} .champ .s.win{background:rgba(247,214,90,.12)}
${T} .ft{font-size:12pt;color:var(--dim);padding-top:1.6mm}
${T} .xt td,${T} .xt th{border-bottom:1.5px solid rgba(243,240,230,.35)}
${T} .xt th{font-family:"Caveat Brush","Patrick Hand",cursive;font-weight:400;font-size:18px;color:#8fd0ff;border-bottom:2px solid rgba(243,240,230,.8)}
${T} .xt td{font-size:17px}
${T} .xt td.rk{color:#8fd0ff;font-size:14px}
${T} .xt td.nm-c b{font-size:19px}
${T} .xt td.x{border-inline-start:1.5px solid rgba(243,240,230,.22)}
${T} .xt td.x.w{color:#a6eda9}
${T} .xt td.x.l{color:#ff9eb5}
${T} .xt td.x.d{color:var(--accent)}
${T} .xt td.x.self{background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(243,240,230,.28) 5px 6.5px)}
${T} .xt td.pts{color:var(--accent);font-size:21px}
${T} .xt tr.lead td{background:rgba(247,214,90,.13)}
${T} .fx-r h3{font-family:"Caveat Brush","Patrick Hand",cursive;font-weight:400;font-size:20px;color:#8fd0ff;border-bottom:1.6px dashed rgba(243,240,230,.5);margin-bottom:2px}
${T} .fx-r h3 i{color:#ff9eb5;font-family:"Patrick Hand",sans-serif;font-size:14px}
${T} .fx-r li{font-size:16px}
${T} .fx-r .fn{color:var(--dim);font-size:11px}
${T} .fx-r .fs{color:#ff9eb5;font-size:17px}
${T} .fx-r .win{color:#ffe88a;text-decoration:underline;text-decoration-color:rgba(247,214,90,.6)}
${T} .fx-r .line{background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 3px)/100% 1px no-repeat}
${T} .cbar{border:2px dashed var(--accent);border-radius:6px 10px 6px 9px/9px 6px 10px 6px}
${T} .cbar .cl{font-family:"Caveat Brush","Patrick Hand",cursive;font-size:21px;color:var(--accent)}
${T} .cbar .cl::before{content:"\\2605\\00a0"}
${T} .cbar b{font-family:"Caveat Brush","Patrick Hand",cursive;font-size:25px;color:#ffe88a}
${T} .cbar b.line{align-self:stretch;background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 9px)/100% 1px no-repeat}
`,
};
