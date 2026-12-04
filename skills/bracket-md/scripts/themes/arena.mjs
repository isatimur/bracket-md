// Arena: a sports broadcast graphic. Midnight blue, gold score bugs, slanted
// condensed italics, a red slash on the event name. Loud, fast, built for a lobby wall.

const T = '.theme-arena';

export default {
  id: 'arena',
  label: 'Arena broadcast',
  mood: 'Sports TV graphics: midnight blue, slanted condensed italics, gold score bugs.',
  fonts: ['Barlow+Condensed:ital,wght@0,500;0,600;0,700;0,800;1,700;1,800'],
  chrome: { pad: 11, head: 30, foot: 8 },
  css: `
${T}{--paper:#0a1224;--ink:#f2f5fb;--line:#3a4c75;--accent:#ffc845;--slot:#14234a;--win-bg:#1d3f86;--win-ink:#fff;--dim:#8fa0c4;--pad:11mm;
  font-family:"Barlow Condensed","Arial Narrow","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans Arabic",sans-serif;
  background-image:linear-gradient(112deg,transparent 0 63%,rgba(255,61,77,.16) 63% 64.4%,transparent 64.4%),repeating-linear-gradient(135deg,rgba(255,255,255,.03) 0 2px,transparent 2px 15px),radial-gradient(110% 70% at 85% -15%,#21428c 0,transparent 62%)}
${T} .hd{padding-bottom:3mm;margin-bottom:2mm;border-bottom:.9mm solid var(--accent)}
${T} .event{font-weight:800;font-style:italic;text-transform:uppercase;font-size:31pt;line-height:.95;letter-spacing:.01em;border-inline-start:3.2mm solid #ff3d4d;padding-inline-start:3.5mm}
${T} .kicker{font-weight:700;letter-spacing:.24em;text-transform:uppercase;font-size:10.5pt;color:var(--accent);margin-bottom:1.2mm;padding-inline-start:6.7mm}
${T} .sub{font-weight:600;font-size:12.5pt;letter-spacing:.07em;text-transform:uppercase;color:var(--dim);margin-top:1.4mm;padding-inline-start:6.7mm}
${T} .meta{font-size:10.5pt;font-weight:700;letter-spacing:.12em;text-transform:uppercase;flex-direction:column;align-items:flex-end;gap:.4mm}
${T} .meta li:first-child{color:var(--accent)}
${T} .rh b{align-self:flex-start;background:var(--accent);color:#0a1224;font-weight:800;font-style:italic;text-transform:uppercase;letter-spacing:.07em;font-size:12.5px;padding:2px 11px 1px 8px;clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%)}
${T} .rh i{color:var(--dim);font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;margin-top:3px}
${T} .sect{color:var(--accent);font-weight:800;font-style:italic;letter-spacing:.2em;text-transform:uppercase;font-size:12px}
${T} .m{box-shadow:none}
${T} .s{font-size:14px;font-weight:600;border-left:3px solid #2c4276;clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%);letter-spacing:.01em}
${T} .s+.s{border-top:1px solid var(--paper)}
${T} .s.win{border-left-color:var(--accent);font-weight:700}
${T} .s.win .sc{background:var(--accent);color:#0a1224}
${T} .s.bye{background:transparent;border-left-color:transparent}
${T} .s.tbd{background:#0f1b3b}
${T} .s.line{background:#101d40}
${T} .sd{color:var(--accent);font-weight:800;font-style:italic;font-size:11.5px}
${T} .sc{font-weight:800;font-size:13px;padding:0 4px}
${T} .sc:not(:empty){background:#0a1224;border-radius:1px}
${T} .mn{background:transparent;color:var(--accent);font-weight:800;font-size:9px;top:-10px;letter-spacing:.06em}
${T} .ml{color:var(--accent);font-size:11px;font-weight:800;font-style:italic;letter-spacing:.14em;text-transform:uppercase}
${T} .ln{stroke:#3a4c75;stroke-width:1.8}
${T} .ln.on{stroke:var(--accent);stroke-width:2.2}
${T} .champ .cl{color:var(--accent);font-weight:800;font-style:italic;letter-spacing:.2em;text-transform:uppercase;font-size:12px}
${T} .champ .s{background:#14234a;box-shadow:inset 0 0 0 2px var(--accent);border-left-width:3px;font-size:18px;font-weight:800;text-transform:uppercase;font-style:italic;clip-path:none}
${T} .champ .s.win{background:linear-gradient(100deg,#e9a919,#ffd35c);color:#0a1224;box-shadow:none}
${T} .ft{font-size:8.5pt;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--dim);padding-top:2mm}
${T} .brand{color:var(--accent)}
${T} .xt th{background:#0f1c3b;color:var(--accent);font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:12px;border-bottom:2px solid var(--accent)}
${T} .xt td{border-bottom:1px solid #22345f;font-size:14px;font-weight:600;background:#101d40}
${T} .xt td.rk{color:var(--accent);font-weight:800;font-style:italic}
${T} .xt td.nm-c b{font-size:16px;font-weight:700;text-transform:uppercase;font-style:italic;letter-spacing:.02em}
${T} .xt td.x.w{background:#17432f;color:#9af7b8}
${T} .xt td.x.l{color:#ff97a0}
${T} .xt td.x.d{color:#ffe08a}
${T} .xt td.x.self{background:repeating-linear-gradient(135deg,#0c1631 0 4px,#16254c 4px 8px)}
${T} .xt td.pts{color:var(--accent);font-weight:800;font-size:16px}
${T} .xt tr.lead td{background:#2b3f77}
${T} .fx-r h3{font-size:12.5px;font-weight:800;font-style:italic;text-transform:uppercase;letter-spacing:.12em;color:var(--accent);border-bottom:1px solid #2c4276;margin-bottom:2px}
${T} .fx-r h3 i{color:var(--dim);font-weight:600;font-size:11px}
${T} .fx-r li{font-size:14px;font-weight:600}
${T} .fx-r .fn{color:var(--dim);font-size:10px}
${T} .fx-r .fs{color:var(--accent);font-weight:800}
${T} .fx-r .win{color:#fff;font-weight:800}
${T} .fx-r .fa,${T} .fx-r .fb{color:#b9c6e2}
${T} .fx-r .line{background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 3px)/100% 1px no-repeat}
${T} .cbar{background:linear-gradient(100deg,#e9a919,#ffd35c);color:#0a1224;clip-path:polygon(0 0,100% 0,calc(100% - 10px) 100%,0 100%)}
${T} .cbar .cl{font-size:12px;font-weight:800;font-style:italic;letter-spacing:.16em;text-transform:uppercase}
${T} .cbar b{font-size:19px;font-weight:800;text-transform:uppercase;font-style:italic}
${T} .cbar b.line{align-self:stretch;background:linear-gradient(#0a1224,#0a1224) 0 calc(100% - 9px)/100% 1px no-repeat}
`,
};
