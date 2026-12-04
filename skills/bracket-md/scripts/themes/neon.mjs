// Neon: an esports stage screen. Near-black violet, cyan and magenta light,
// angular techno type, a faint grid. Dark on purpose; it is made to glow on a monitor.

const T = '.theme-neon';

export default {
  id: 'neon',
  label: 'Esports neon',
  mood: 'Near-black stage screen, cyan and magenta glow, angular techno type, a faint grid.',
  fonts: ['Chakra+Petch:ital,wght@0,500;0,600;0,700;1,600;1,700'],
  chrome: { pad: 10, head: 30, foot: 8 },
  css: `
${T}{--paper:#07060f;--ink:#eaf6ff;--line:#1c6f86;--accent:#19e3ff;--slot:#0f0e26;--win-bg:#111446;--win-ink:#ffffff;--dim:#7480ad;--pad:10mm;
  font-family:"Chakra Petch","Rajdhani","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans Arabic",system-ui,sans-serif;
  background-image:linear-gradient(rgba(25,227,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(25,227,255,.06) 1px,transparent 1px),radial-gradient(75% 55% at 100% 0,rgba(255,43,214,.3),transparent 62%),radial-gradient(70% 50% at 0 100%,rgba(25,227,255,.2),transparent 62%);
  background-size:8mm 8mm,8mm 8mm,auto,auto}
${T} .hd{padding-bottom:3mm;margin-bottom:2mm;border-bottom:1px solid #19e3ff;box-shadow:0 1px 0 #ff2bd6}
${T} .kicker{font-weight:600;font-size:10pt;letter-spacing:.3em;text-transform:uppercase;color:#b8ff3d;margin-bottom:1mm}
${T} .kicker::before{content:"// "}
${T} .event{font-weight:700;font-size:30pt;line-height:1;letter-spacing:.05em;text-transform:uppercase;text-shadow:-.5mm 0 #ff2bd6,.5mm 0 #19e3ff}
${T} .sub{font-size:12pt;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--dim);margin-top:1.4mm}
${T} .meta{font-size:9.5pt;font-weight:600;letter-spacing:.14em;text-transform:uppercase;flex-direction:column;align-items:flex-end;gap:.8mm}
${T} .meta li{border:1px solid #19e3ff;padding:.5mm 2.6mm;color:#cfeeff;background:rgba(25,227,255,.07)}
${T} .meta li:first-child{border-color:#ff2bd6;background:rgba(255,43,214,.1)}
${T} .rh b{font-weight:700;letter-spacing:.22em;text-transform:uppercase;font-size:11.5px;color:var(--accent);text-shadow:0 0 8px rgba(25,227,255,.8);border-bottom:1px solid #19e3ff;padding-bottom:2px}
${T} .rh i{color:#ff2bd6;font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;margin-top:2px}
${T} .sect{color:#ff2bd6;font-weight:700;letter-spacing:.28em;text-transform:uppercase;font-size:11.5px;text-shadow:0 0 8px rgba(255,43,214,.7)}
${T} .m{box-shadow:0 0 0 1px #1c7f97,0 0 9px rgba(25,227,255,.28)}
${T} .s{font-size:13px;font-weight:600;letter-spacing:.015em}
${T} .s+.s{border-top:1px solid #1c3f66}
${T} .s.win{background:linear-gradient(90deg,rgba(184,255,61,.22),rgba(184,255,61,.04) 75%);box-shadow:inset 3px 0 0 #b8ff3d;font-weight:700}
${T} .s.win .sc{color:#b8ff3d}
${T} .s.lose{color:#6b76a3}
${T} .s.bye{background:transparent;color:#47507a}
${T} .s.tbd{background:#0b0a1c}
${T} .sd{color:#ff2bd6;font-weight:700;font-size:11px}
${T} .sc{font-weight:700;font-size:13px}
${T} .mn{background:#07060f;color:#19e3ff;font-weight:700;font-size:8.5px;top:-10px;letter-spacing:.08em;padding:0 4px}
${T} .ml{color:#19e3ff;font-weight:700;font-size:10.5px;letter-spacing:.22em;text-transform:uppercase}
${T} .links{filter:drop-shadow(0 0 2.5px rgba(25,227,255,.75))}
${T} .ln{stroke:#1c7f97;stroke-width:1.5}
${T} .ln.on{stroke:#19e3ff;stroke-width:2}
${T} .champ .cl{color:#ff2bd6;font-weight:700;letter-spacing:.3em;text-transform:uppercase;font-size:11.5px;text-shadow:0 0 8px rgba(255,43,214,.8)}
${T} .champ .s{background:#0f0e26;box-shadow:inset 0 0 0 1.5px #ff2bd6,0 0 16px rgba(255,43,214,.4);font-size:17px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
${T} .champ .s.win{background:linear-gradient(100deg,rgba(255,43,214,.4),rgba(25,227,255,.35));color:#fff;text-shadow:0 0 10px rgba(255,255,255,.7)}
${T} .ft{font-size:8.5pt;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--dim);padding-top:2mm}
${T} .brand{color:#19e3ff}
${T} .xt th{color:#19e3ff;font-weight:700;letter-spacing:.16em;text-transform:uppercase;font-size:11.5px;border-bottom:1px solid #19e3ff;box-shadow:0 1px 0 #ff2bd6}
${T} .xt td{background:#0d0c22;border-bottom:1px solid #1c3f66;font-size:13.5px;font-weight:600}
${T} .xt td.rk{color:#ff2bd6;font-weight:700}
${T} .xt td.nm-c b{font-size:15px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
${T} .xt td.x{border-inline-start:1px solid #15244a}
${T} .xt td.x.w{background:rgba(184,255,61,.16);color:#b8ff3d}
${T} .xt td.x.l{color:#ff6fa5}
${T} .xt td.x.d{color:#ffd84a}
${T} .xt td.x.self{background:repeating-linear-gradient(135deg,#0a0a1c 0 4px,#16164a 4px 8px)}
${T} .xt td.pts{color:#19e3ff;font-weight:700;font-size:16px}
${T} .xt tr.lead td{background:#1b1050}
${T} .fx-r h3{font-weight:700;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#19e3ff;border-bottom:1px solid #1c7f97;margin-bottom:2px}
${T} .fx-r h3 i{color:#ff2bd6;font-size:10.5px;letter-spacing:.1em}
${T} .fx-r li{font-size:13.5px;font-weight:600}
${T} .fx-r .fn{color:var(--dim);font-size:10px}
${T} .fx-r .fs{color:#19e3ff;font-weight:700}
${T} .fx-r .win{color:#b8ff3d}
${T} .fx-r .line{background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 3px)/100% 1px no-repeat}
${T} .cbar{background:#0f0e26;box-shadow:inset 0 0 0 1.5px #ff2bd6,0 0 16px rgba(255,43,214,.35)}
${T} .cbar .cl{color:#ff2bd6;font-weight:700;letter-spacing:.26em;text-transform:uppercase;font-size:11.5px}
${T} .cbar b{font-size:19px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
${T} .cbar b.line{align-self:stretch;background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 9px)/100% 1px no-repeat}
`,
};
