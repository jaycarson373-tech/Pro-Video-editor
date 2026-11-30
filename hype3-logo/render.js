// Renders the three marks to PNG (512 + 1024) and builds a comparison sheet with the Hype³ wordmark.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const marks = ['mark-a-chevrons', 'mark-b-exponent', 'mark-c-rings'];
const font = `@font-face{font-family:'DM Sans';src:url(data:font/ttf;base64,${fs.readFileSync(path.join(__dirname, 'dm-sans-bold.ttf')).toString('base64')}) format('truetype');font-weight:700}`;
const svg = m => fs.readFileSync(path.join(__dirname, m + '.svg'), 'utf8');
const lockup = (m, dark) => `<div class="lock ${dark ? 'dark' : ''}"><div class="mk">${svg(m)}</div><div class="wm">Hype<sup>3</sup></div></div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const m of marks) for (const s of [512, 1024]) {
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<style>${font}html,body{margin:0;background:transparent}svg{display:block;width:${s}px;height:${s}px}</style>${svg(m)}`);
    await p.screenshot({ path: path.join(__dirname, `${m}-${s}.png`), omitBackground: true });
  }
  await p.setViewportSize({ width: 1800, height: 1000 });
  await p.setContent(`<style>${font}
    body{margin:0;font-family:'DM Sans',sans-serif;background:#fbfdfb;color:#092e2b}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0}
    .cell{padding:60px 40px;display:flex;flex-direction:column;align-items:center;gap:36px;border-right:1px solid #d9e8e2}
    .cell:last-child{border:0}
    .tag{font-weight:700;font-size:20px;letter-spacing:.2em;color:#55736d}
    .big svg{width:300px;height:300px;display:block;filter:drop-shadow(0 18px 30px rgba(9,46,43,.25))}
    .lock{display:flex;align-items:center;gap:18px;padding:22px 30px;border-radius:18px}
    .lock .mk svg{width:84px;height:84px;display:block}
    .wm{font-weight:700;font-size:72px;letter-spacing:-.03em;line-height:1}
    .wm sup{font-size:.48em;color:#007b65;vertical-align:.95em;margin-left:2px}
    .dark{background:#092e2b;color:#eef9f7}.dark .wm sup{color:#5febc6}
  </style>
  <div class="grid">${marks.map((m, i) => `<div class="cell"><div class="tag">OPTION ${'ABC'[i]} · ${['STACKED LONGS', 'CUBED UP', 'THREE RISING'][i]}</div><div class="big">${svg(m)}</div>${lockup(m, false)}${lockup(m, true)}</div>`).join('')}</div>`);
  await p.screenshot({ path: path.join(__dirname, 'hype3-logo-options.png') });
  await b.close();
})();
