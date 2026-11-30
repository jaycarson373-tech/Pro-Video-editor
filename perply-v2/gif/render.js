// Renders scene.html to frames.  node render.js <width> <fps> [--at t1 t2 ...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [Wq, FPS] = [Number(process.argv[2] || 960), Number(process.argv[3] || 25)];
const at = process.argv.indexOf('--at');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async () => {
    const p = await b.newPage({ viewport: { width: Wq, height: Math.round(Wq / 3) } });
    p.on('pageerror', e => { console.error('page error:', e.message); process.exit(1); });
    await p.goto('file://' + path.join(__dirname, 'scene.html') + '?w=' + Wq);
    await p.evaluate(() => window.ready);
    return p;
  };
  const grab = (p, t) => p.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/png'); }, t).then(d => Buffer.from(d.split(',')[1], 'base64'));
  if (at > 0) {
    const p = await open(); fs.mkdirSync(path.join(__dirname, 'out/preview'), { recursive: true });
    for (const t of process.argv.slice(at + 1).map(Number)) fs.writeFileSync(path.join(__dirname, `out/preview/t${t.toFixed(2)}.png`), await grab(p, t));
  } else {
    const dir = path.join(__dirname, `out/frames-${Wq}`);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const p0 = await open(); const dur = await p0.evaluate(() => window.DUR); await p0.close();
    const total = Math.round(dur * FPS); let next = 0;
    await Promise.all([0, 1, 2, 3].map(async () => { const p = await open(); while (next < total) { const i = next++; fs.writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.png`), await grab(p, i / FPS)); } }));
    console.log(`rendered ${total} frames at ${Wq}px`);
  }
  await b.close();
})();
