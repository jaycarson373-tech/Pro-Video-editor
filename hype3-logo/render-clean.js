const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const font = `@font-face{font-family:'DM Sans';src:url(data:font/ttf;base64,${fs.readFileSync(path.join(__dirname, 'dm-sans-bold.ttf')).toString('base64')}) format('truetype');font-weight:700}`;
const svg = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const f of ['hype3-clean', 'hype3-clean-mint', 'hype3-clean-dark', 'hype3-clean-avatar']) {
    await p.setViewportSize({ width: 1024, height: 1024 });
    await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:1024px;height:1024px}</style>${svg(f + '.svg')}`);
    await p.screenshot({ path: path.join(__dirname, f + '-1024.png'), omitBackground: true });
  }
  // wordmark lockups (light + dark) and a comparison sheet
  const lock = (dark) => `<div class="lock ${dark ? 'dark' : ''}"><div class="mk">${svg('hype3-clean.svg')}</div><div class="wm">Hype<sup>3</sup></div></div>`;
  await p.setViewportSize({ width: 1600, height: 900 });
  await p.setContent(`<style>${font}body{margin:0;font-family:'DM Sans',sans-serif;background:#fbfdfb;color:#092e2b}
    .row{display:flex;gap:40px;justify-content:center;align-items:center;padding:50px 40px 30px}
    .row svg{width:320px;height:320px;display:block;border-radius:72px}
    .lock{display:flex;align-items:center;gap:10px;padding:18px 34px 18px 10px;border-radius:20px}
    .lock .mk svg{width:150px;height:150px;border-radius:0}
    .wm{font-weight:700;font-size:96px;letter-spacing:-.035em;line-height:1}
    .wm sup{font-size:.46em;color:#007b65;vertical-align:.92em;margin-left:3px}
    .dark{background:#071f1c;color:#eef9f7}.dark .wm sup{color:#3ff2c9}</style>
    <div class="row">${svg('hype3-clean-mint.svg')}${svg('hype3-clean-dark.svg')}${svg('hype3-clean-avatar.svg')}</div>
    <div class="row">${lock(false)}${lock(true)}</div>`);
  await p.screenshot({ path: path.join(__dirname, 'hype3-clean-sheet.png') });
  for (const dark of [false, true]) {
    await p.setViewportSize({ width: 1200, height: 400 });
    await p.setContent(`<style>${font}html,body{margin:0;background:transparent;font-family:'DM Sans',sans-serif}
      .lock{display:flex;align-items:center;gap:14px;height:400px;padding:0 60px 0 30px;color:${dark ? '#eef9f7' : '#092e2b'}}
      .mk svg{width:340px;height:340px;display:block}.wm{font-weight:700;font-size:210px;letter-spacing:-.035em;line-height:1}
      .wm sup{font-size:.46em;color:${dark ? '#3ff2c9' : '#007b65'};vertical-align:.92em;margin-left:6px}</style>${lock(false).replace('class="lock "', 'class="lock"')}`);
    await p.screenshot({ path: path.join(__dirname, `hype3-wordmark-${dark ? 'dark' : 'light'}.png`), omitBackground: true });
  }
  await b.close();
})();
