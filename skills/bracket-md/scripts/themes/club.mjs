// Club: a chess club's printed fixture sheet. Ivory paper, bottle green and
// oxblood, Garamond small caps, a chequerboard border, double rules.

const T = '.theme-club';

export default {
  id: 'club',
  label: 'Chess club classic',
  mood: 'Ivory paper, Garamond small caps, a chequerboard border and double rules.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500', 'EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400'],
  chrome: { pad: 14, head: 32, foot: 8 },
  css: `
${T}{--paper:#f5efde;--ink:#1d2a22;--line:#7d7867;--accent:#7b1e2b;--slot:#fbf7ea;--win-bg:#fbf7ea;--win-ink:#1d2a22;--dim:#7c7766;--pad:14mm;
  font-family:"EB Garamond","Cormorant Garamond",Garamond,"Iowan Old Style",Georgia,"Noto Serif KR","Apple Myungjo","Noto Naskh Arabic",serif;
  padding-top:17mm;padding-bottom:13mm}
${T}::before,${T}::after{content:"";position:absolute;left:0;right:0;height:7mm;background:repeating-conic-gradient(#1f4a36 0 25%,#f5efde 0 50%) 0 0/7mm 7mm}
${T}::before{top:0}
${T}::after{bottom:0;height:3.5mm}
${T} .hd{flex-direction:column;align-items:center;text-align:center;gap:1.4mm;padding-bottom:3mm;margin-bottom:2mm;border-bottom:3px double var(--ink)}
${T} .kicker{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:11pt;letter-spacing:.3em;text-transform:uppercase;color:#1f4a36}
${T} .event{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:29pt;line-height:1.02;letter-spacing:.07em;text-transform:uppercase}
${T} .sub{font-style:italic;font-size:14pt;color:#4a4636;margin-top:.8mm}
${T} .meta{justify-content:center;font-size:11pt;letter-spacing:.06em;font-variant:small-caps;color:#3a3a2e}
${T} .meta li+li::before{content:"\\25C6";color:var(--accent);font-size:.6em;margin-inline-end:1.3em;vertical-align:.15em}
${T} .rh b{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:14px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);border-bottom:1px solid var(--ink);padding-bottom:2px}
${T} .rh i{font-style:italic;font-size:12.5px;color:#4a4636;margin-top:1px}
${T} .sect{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:13px;letter-spacing:.24em;text-transform:uppercase;color:#1f4a36}
${T} .m{box-shadow:0 0 0 1px var(--ink),0 0 0 3px var(--paper),0 0 0 4px #8a8574}
${T} .s{font-size:15px;font-weight:500}
${T} .s+.s{border-top:1px solid var(--ink)}
${T} .s.win{font-weight:700}
${T} .s.win .nm{color:var(--accent)}
${T} .s.lose{color:#7c7766}
${T} .s.bye,${T} .s.tbd{background:#efe8d3}
${T} .s.line{background:var(--slot)}
${T} .sd{font-style:italic;font-size:12px;color:#7c7766}
${T} .sc{font-weight:700;font-size:14px;font-variant-numeric:lining-nums}
${T} .mn{background:var(--paper);font-style:italic;font-size:9.5px;color:#4a4636;top:-10px}
${T} .ml{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#1f4a36}
${T} .ln{stroke:#6b6757;stroke-width:1.2}
${T} .ln.on{stroke:var(--accent);stroke-width:1.9}
${T} .champ .cl{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:13px;letter-spacing:.24em;text-transform:uppercase;color:var(--accent)}
${T} .champ .cl::before{content:"\\265B\\00a0"}
${T} .champ .s{background:var(--slot);font-size:20px;font-style:italic;box-shadow:0 0 0 1px var(--accent),0 0 0 3px var(--paper),0 0 0 4px var(--accent)}
${T} .champ .s.win{color:var(--accent);font-weight:700}
${T} .ft{font-size:10pt;font-style:italic;color:#4a4636;padding-top:1.6mm}
${T} .brand{font-variant:small-caps;letter-spacing:.14em;font-style:normal}
${T} .xt th{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#1f4a36;border-bottom:3px double var(--ink)}
${T} .xt td{border-bottom:1px solid #c9c2a8;font-size:15px;background:var(--slot)}
${T} .xt td.rk{font-style:italic;color:#7c7766}
${T} .xt td.nm-c b{font-size:16.5px;font-weight:600}
${T} .xt td.x{border-inline-start:1px solid #e0d9c0;font-size:14px}
${T} .xt td.x.w{background:#e1ead6;color:#1f4a36;font-weight:700}
${T} .xt td.x.l{color:var(--accent)}
${T} .xt td.x.d{background:#f1e8c2;color:#6a5a1f}
${T} .xt td.x.self{background:repeating-linear-gradient(135deg,#e2dcc6 0 3px,#f5efde 3px 6px)}
${T} .xt td.pts{font-weight:700;font-size:17px;color:var(--accent)}
${T} .xt tr.lead td{background:#e1ead6}
${T} .fx-r h3{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:14px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);border-bottom:1px solid var(--ink);margin-bottom:2px}
${T} .fx-r h3 i{font-style:italic;letter-spacing:0;text-transform:none;color:#4a4636;font-weight:500}
${T} .fx-r li{font-size:15px}
${T} .fx-r .fn{font-style:italic;color:#7c7766;font-size:11px}
${T} .fx-r .fs{font-weight:700;color:var(--accent)}
${T} .fx-r .win{font-weight:700}
${T} .fx-r .line{background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 3px)/100% 1px no-repeat}
${T} .cbar{background:var(--slot);box-shadow:0 0 0 1px var(--accent),0 0 0 3px var(--paper),0 0 0 4px var(--accent)}
${T} .cbar .cl{font-family:"Cormorant Garamond","EB Garamond",serif;font-weight:700;font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:var(--accent)}
${T} .cbar b{font-size:21px;font-style:italic;font-weight:600}
${T} .cbar b.line{align-self:stretch;background:linear-gradient(var(--dim),var(--dim)) 0 calc(100% - 9px)/100% 1px no-repeat}
`,
};
