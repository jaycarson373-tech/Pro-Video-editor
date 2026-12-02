<script>
/*
  Lendly — chill cut, ~29 s 16:9, 1920x1080. Slower pacing, soft type, lo-fi score.
  Claims from lendly.fun + the team: borrow HYPE against MONTRA, ICE, KNTQ and more; or borrow MONTRA / ICE against HYPE;
  a lender funds the whole request; 60/65/70% LTV, 1% standard interest, 0 HYPE Lendly fee, repay day 7–8;
  100% of trading fees go back to the $LEND ecosystem.
*/
const W = 1920, H = 1080, DUR = 29;
const C = { bg: '#06282c', bg2: '#03171a', panel: '#071d20', raised: '#0b2b2f', line: '#28484b', ink: '#faf9f4', muted: '#b2ceca',
  mint: '#85f3df', hype: '#97fce4' };
const SANS = "'Figtree', system-ui, sans-serif";
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

// ------------------------------------------------------------------ helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (t, a, b) => clamp((t - a) / (b - a));
const easeOut3 = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn2 = x => { x = clamp(x); return x * x; };
const easeInOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const soft = x => { x = clamp(x); return 1 - Math.pow(1 - x, 4); };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function env(t, times, decay) { let v = 0; for (const ti of times) if (t >= ti - 1e-6) v = Math.max(v, Math.exp(-(t - ti) * decay)); return v; }
function setFont(size, o = {}) { ctx.font = `${o.weight || 600} ${size}px ${SANS}`; ctx.letterSpacing = (o.ls ?? -size * 0.03) + 'px'; }
function textW(s, size, o = {}) { ctx.save(); setFont(size, o); const w = ctx.measureText(s).width; ctx.restore(); return w; }
function rrect(x, y, w, h, r, fill, stroke, lw = 2) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
const SPR = {};
function sprite(col) {
  if (SPR[col]) return SPR[col];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.2, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (SPR[col] = c);
}
function glow(x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(sprite(col), x - r, y - r, r * 2, r * 2); ctx.restore(); }
function label(s, x, y, o = {}) { ctx.save(); setFont(o.size || 22, { weight: o.weight || 500, ls: o.ls ?? 0 }); ctx.textAlign = o.align || 'left'; ctx.fillStyle = o.color || C.muted; ctx.globalAlpha *= o.alpha ?? 1; ctx.fillText(s, x, y); ctx.restore(); }
function ripple(t, t0, cx, cy, o = {}) {      // one slow, soft ring
  const k = (t - t0) / (o.life || 1.6); if (k < 0 || k > 1) return;
  const e = easeOut3(k);
  ctx.save(); ctx.globalAlpha = (1 - k) * 0.5; ctx.strokeStyle = C.mint; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy, (o.r0 || 60) + e * (o.r1 || 300), ((o.r0 || 60) + e * (o.r1 || 300)) * (o.flat ?? 1), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

// ------------------------------------------------------------------ the Lendly temple mark (the site's own SVG paths)
const MK = {
  roof: new Path2D('M241 442 627 260l385 182-3 11H243z'),
  beam: new Path2D('M262 477h728v59H262z'),
  col: new Path2D('M294 607a66 66 0 0 1 130 0q-8 16-8 38v326H303V645q0-23-9-38'),
  cut: new Path2D('M270 537h710v109L270 912zM270 953l710-264v302H270z'),
};
function mark(cx, cy, size, o = {}) {
  const s = size / 854;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-627, -615);
  ctx.fillStyle = o.color || C.mint; ctx.shadowColor = 'rgba(133,243,223,.6)'; ctx.shadowBlur = o.glow ?? 30;
  const roof = o.roof ?? 1, beam = o.beam ?? 1, cols = o.cols || [1, 1, 1, 1];
  if (roof > 0) { ctx.save(); ctx.globalAlpha *= clamp(roof * 2); ctx.translate(0, (1 - soft(roof)) * -90); ctx.fill(MK.roof); ctx.restore(); }
  if (beam > 0) { ctx.save(); ctx.globalAlpha *= clamp(beam * 2); ctx.translate(627, 506); ctx.scale(lerp(0.5, 1, soft(beam)), 1); ctx.translate(-627, -506); ctx.fill(MK.beam); ctx.restore(); }
  ctx.save(); ctx.clip(MK.cut);
  cols.forEach((k, i) => { if (k <= 0) return; ctx.save(); ctx.translate(i * 179, (1 - soft(k)) * 160); ctx.globalAlpha *= clamp(k * 1.5); ctx.fill(MK.col); ctx.restore(); });
  ctx.restore(); ctx.restore();
}
function wordmark(x, y, size, a = 1, align = 'left', ls) {
  ctx.save(); ctx.globalAlpha = a; setFont(size, { weight: 700, ls: ls ?? -size * 0.03 }); ctx.textAlign = align; ctx.fillStyle = C.ink; ctx.fillText('Lendly', x, y); ctx.restore();
}

// ------------------------------------------------------------------ token coins
let COL, MONTRA, HYPE, ICE, KNTQ, GRAIN;
const TOK = { montra: 'MONTRA', ice: 'ICE', kntq: 'KNTQ', hype: 'HYPE', lend: '$LEND', more: 'and more' };
function coin(kind, x, y, r, t, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0) return;
  glow(x, y, r * 2.3, C.mint, 0.22 * a);
  const sq = o.spin ? Math.max(0.25, Math.abs(Math.cos(t * o.spin + (o.ph || 0)))) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sq, 1);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  if (kind === 'montra' || kind === 'ice' || kind === 'kntq') { ctx.save(); ctx.clip(); ctx.drawImage(kind === 'ice' ? ICE : kind === 'kntq' ? KNTQ : MONTRA, -r, -r, r * 2, r * 2); ctx.restore(); }
  else {
    ctx.fillStyle = '#0a2f33'; ctx.fill();
    if (kind === 'hype') { const s = r * 1.25; ctx.drawImage(HYPE, -s / 2, -s / 2 * 0.95, s, s); }
    else if (kind === 'lend') { ctx.save(); mark(0, r * 0.06, r * 1.5, { glow: 0 }); ctx.restore(); }
    else { setFont(kind === 'more' ? r * 1.1 : r * 0.52, { weight: 800, ls: kind === 'more' ? 0 : -r * 0.02 }); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.mint; ctx.fillText(kind === 'more' ? '+' : 'KNTQ', 0, kind === 'more' ? r * 0.04 : r * 0.04); }
  }
  ctx.lineWidth = r * 0.08; ctx.strokeStyle = kind === 'hype' || kind === 'lend' || kind === 'more' ? C.mint : 'rgba(250,249,244,.8)';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ headlines: soft fade, rise and focus; second line mint
const HEADS = [
  { t0: 4.3, out: 8.7, lines: ['Borrow HYPE', 'against what you hold.'] },
  { t0: 9.2, out: 12.7, lines: ['Hold HYPE instead?', 'Borrow MONTRA or ICE.'] },
  { t0: 13.2, out: 16.7, lines: ['Fund a request.', 'Earn the interest.'] },
  { t0: 17.2, out: 20.7, lines: ['Simple terms.', 'Clear windows.'] },
  { t0: 21.2, out: 24.7, lines: ['100% of trading fees', 'go back to $LEND.'] },
];
const HX = 150, HMAXW = 700, RX = 1390;
function headline(t) {
  const h = HEADS.find(h => t >= h.t0 - 0.01 && t < h.out + 0.5);
  if (!h) return;
  const out = 1 - easeInOut(P(t, h.out, h.out + 0.5));
  const base = Math.min(104, ...h.lines.map(s => HMAXW / textW(s, 100, { weight: 650 }) * 100));
  const ea = soft(P(t, h.t0, h.t0 + 0.9)) * out;
  ctx.save(); ctx.globalAlpha = ea; ctx.fillStyle = C.mint; ctx.fillRect(HX, H / 2 - base * 1.3 - 8, 34 * ea, 3);
  setFont(20, { weight: 700, ls: 4 }); ctx.fillStyle = C.muted; ctx.fillText('LENDLY  /  ELYSIUM LOANS', HX + 52, H / 2 - base * 1.3);
  ctx.restore();
  let y = H / 2 - base * 0.2;
  h.lines.forEach((s, i) => {
    const k = soft(P(t, h.t0 + 0.15 + i * 0.4, h.t0 + 1.15 + i * 0.4)), a = k * out; if (a <= 0.002) { y += base * 1.1; return; }
    ctx.save(); ctx.globalAlpha = a; setFont(base, { weight: 650 }); ctx.fillStyle = i ? C.mint : C.ink;
    if (i) { ctx.shadowColor = 'rgba(133,243,223,.35)'; ctx.shadowBlur = 24; }
    const b = (1 - k) * 12; if (b > 0.3) ctx.filter = `blur(${b.toFixed(1)}px)`;
    ctx.fillText(s, HX, y + (1 - k) * 30 - (1 - out) * 14); ctx.restore();
    y += base * 1.1;
  });
}

// ------------------------------------------------------------------ backdrop
function coliseum(t, o = {}) {
  const z = o.z ?? 1.15, a = o.alpha ?? 1, ox = o.ox ?? 0;
  const ih = H * z, iw = ih * COL.width / COL.height;
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(COL, W / 2 - iw / 2 + ox + Math.sin(t * 0.15) * 24, H / 2 - ih / 2 + (o.oy ?? 0), iw, ih); ctx.restore();
}
function backdrop(t, k = 1) {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  coliseum(t, { z: 1.22 + 0.04 * Math.sin(t * 0.08), alpha: 0.34 * k, ox: 260 });
  const lg = ctx.createLinearGradient(0, 0, W, 0);
  lg.addColorStop(0, 'rgba(6,40,44,.97)'); lg.addColorStop(0.45, 'rgba(6,40,44,.84)'); lg.addColorStop(1, 'rgba(6,40,44,.38)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  const gx = W * (0.72 + 0.05 * Math.sin(t * 0.2)), gy = H * (0.45 + 0.05 * Math.cos(t * 0.25));
  const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, W * 0.5);
  g.addColorStop(0, 'rgba(133,243,223,.13)'); g.addColorStop(1, 'rgba(133,243,223,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {           // slow dust in the light
    const x = (hash(i) * W * 1.2 + t * (8 + hash(i + 3) * 16)) % (W * 1.1) - 40, y = H - ((hash(i + 7) * H + t * (12 + hash(i + 1) * 20)) % H);
    glow(x, y, 5 + hash(i + 9) * 10, C.mint, (0.12 + 0.12 * Math.sin(t * 0.8 + i)) * k);
  }
}
function panel(x, y, w, h, a = 1, hot = 0) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.shadowColor = `rgba(133,243,223,${0.1 + 0.3 * hot})`; ctx.shadowBlur = 40 + 20 * hot;
  rrect(x, y, w, h, 26, 'rgba(7,29,32,.94)');
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
  rrect(x, y, w, h, 26, null, hot > 0.05 ? `rgba(133,243,223,${0.35 + 0.6 * hot})` : C.line, 2);
  ctx.restore();
}
// fades a scene's right-side content in and out
function sceneAlpha(t, a, b) { return soft(P(t, a, a + 0.8)) * (1 - easeInOut(P(t, b - 0.6, b))); }
function lift(t, a) { return (1 - soft(P(t, a, a + 1.0))) * 40; }

// ------------------------------------------------------------------ scenes
// 0-4.3  the coliseum, the mark builds slowly, Lendly settles in
function sIntro(t) {
  ctx.fillStyle = C.bg2; ctx.fillRect(0, 0, W, H);
  coliseum(t, { z: lerp(1.42, 1.2, easeInOut(P(t, 0, 4.6))), alpha: 0.8 * soft(P(t, 0, 1.4)) });
  ctx.fillStyle = `rgba(3,23,26,${lerp(0.2, 0.6, P(t, 0.6, 1.6))})`; ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.6); vg.addColorStop(0, 'rgba(6,40,44,0)'); vg.addColorStop(1, 'rgba(3,23,26,.85)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const k = (a, d = 0.9) => clamp((t - a) / d);
  const out = 1 - easeInOut(P(t, 3.6, 4.2));
  ctx.save(); ctx.globalAlpha = out;
  mark(W / 2, 430, 380, { roof: k(0.7), beam: k(1.15), cols: [1.55, 1.7, 1.85, 2.0].map(x => k(x)), glow: 30 + 20 * Math.sin(t * 1.5) });
  const wa = soft(P(t, 2.5, 3.5));
  if (wa > 0) { ctx.save(); if (wa < 0.98) ctx.filter = `blur(${((1 - wa) * 10).toFixed(1)}px)`; wordmark(W / 2, 760, 150, wa, 'center', lerp(14, -4.5, wa)); ctx.restore(); }
  label('LOANS ON ELYSIUM', W / 2, 830, { size: 22, weight: 700, ls: 7, align: 'center', alpha: soft(P(t, 3.0, 3.8)) });
  ctx.restore();
  ripple(t, 2.0, W / 2, 560, { r0: 200, r1: 500, flat: 0.32, life: 2 });
}
// 4.3-9  borrow HYPE against MONTRA, ICE, KNTQ and more: the collateral slot cycles
function collateralCard(t, x, y, w, kindTop, kindBot, labTop, labBot, a, hotTop = 0, hotBot = 0) {
  ctx.save(); ctx.globalAlpha = a;
  panel(x - 20, y, w + 40, 540, 1, Math.max(hotTop, hotBot) * 0.5);
  rrect(x + 10, y + 40, w - 20, 190, 20, 'rgba(11,43,47,.6)', hotTop > 0.05 ? `rgba(133,243,223,${0.4 + 0.6 * hotTop})` : C.line, 2);
  label('Your collateral', x + 40, y + 88);
  rrect(x + 10, y + 270, w - 20, 190, 20, 'rgba(11,43,47,.6)', hotBot > 0.05 ? `rgba(133,243,223,${0.4 + 0.6 * hotBot})` : C.line, 2);
  label('You borrow', x + 40, y + 318);
  ctx.save(); ctx.translate(x + w / 2, y + 250); ctx.fillStyle = '#0b2b2f'; ctx.strokeStyle = C.mint; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); setFont(30, { weight: 700, ls: 0 }); ctx.fillStyle = C.mint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⇅', 0, 2); ctx.restore();
  ctx.restore();
}
function tokenRow(t, kind, x, y, s, a) {       // coin + ticker, crossfading when kind changes
  coin(kind, x + 22, y - 10, 28, t, { alpha: a });
  label(TOK[kind], x + 64, y + 1, { size: 32, weight: 700, color: C.ink, alpha: a });
}
function sCollateral(t) {
  backdrop(t);
  const a = sceneAlpha(t, 4.3, 9.0); if (a <= 0) return;
  const x = RX - 330, w = 660, y = 230 + lift(t, 4.3);
  collateralCard(t, x, y, w, null, null, '', '', a, 0, 0);
  const seq = [['montra', 5.0], ['ice', 6.0], ['kntq', 7.0], ['more', 8.0]];
  seq.forEach(([k, s], i) => {
    const e = i === seq.length - 1 ? 9.5 : seq[i + 1][1];
    const ia = (i === 0 ? soft(P(t, s - 0.3, s + 0.2)) : soft(P(t, s, s + 0.4))) * (1 - soft(P(t, e, e + 0.4)));
    if (ia <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - ia) * 14);
    tokenRow(t, k, x + 40, y + 160, 1, ia);
    ctx.restore();
  });
  ctx.save(); ctx.globalAlpha = a; tokenRow(t, 'hype', x + 40, y + 390, 1, 1); ctx.restore();
  label('Available to borrow now', x + w - 40, y + 391, { size: 22, align: 'right', alpha: a });
  // the menu of collateral under the card, the current one lit
  const keys = ['montra', 'ice', 'kntq', 'more'];
  const cur = t < 6.0 ? 0 : t < 7.0 ? 1 : t < 8.0 ? 2 : 3;
  keys.forEach((k, i) => {
    const cx = RX - 225 + i * 150, cy = y + 640, on = i === cur, ce = soft(P(t, 4.8 + i * 0.12, 5.6 + i * 0.12));
    const lit = on ? 1 : 0.45;
    ctx.save(); ctx.globalAlpha = a * ce;
    if (on) glow(cx, cy, 110, C.mint, 0.25);
    coin(k, cx, cy + (on ? -8 : 0), on ? 40 : 34, t, { alpha: lit });
    label(TOK[k], cx, cy + 74, { size: 19, weight: 700, ls: 2, align: 'center', color: on ? C.mint : C.muted, alpha: lit });
    ctx.restore();
  });
}
// 9-13  flip it: HYPE as collateral, borrow MONTRA or ICE
function sFlip(t) {
  backdrop(t);
  const a = sceneAlpha(t, 8.9, 13.0); if (a <= 0) return;
  const x = RX - 330, w = 660, y = 230 + lift(t, 8.9);
  collateralCard(t, x, y, w, null, null, '', '', a, 0, env(t, [10.0, 11.4], 2) * (t > 10 ? 1 : 0));
  // the swap button turns once, slowly
  const sw = easeInOut(P(t, 9.4, 10.0));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x + w / 2, y + 250); ctx.rotate(sw * Math.PI); glow(0, 0, 70, C.mint, 0.4 * Math.sin(Math.PI * sw));
  ctx.fillStyle = '#0b2b2f'; ctx.strokeStyle = C.mint; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  setFont(30, { weight: 700, ls: 0 }); ctx.fillStyle = C.mint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⇅', 0, 2); ctx.restore();
  // rows slide past each other during the swap
  const topKind = sw < 0.5 ? 'montra' : 'hype';
  const off = Math.sin(Math.PI * sw) * 30;
  ctx.save(); ctx.globalAlpha = a; tokenRow(t, topKind, x + 40, y + 160 + off, 1, 1 - Math.sin(Math.PI * sw) * 0.7); ctx.restore();
  const bot = t < 10.0 ? 'hype' : t < 11.4 ? 'montra' : 'ice';
  const ba = t < 10 ? 1 - Math.sin(Math.PI * sw) * 0.7 : soft(P(t, t < 11.4 ? 10.0 : 11.4, (t < 11.4 ? 10.0 : 11.4) + 0.5)) * (t < 11.4 ? 1 - soft(P(t, 11.2, 11.4)) : 1);
  ctx.save(); ctx.globalAlpha = a; tokenRow(t, bot, x + 40, y + 390 - off, 1, ba); ctx.restore();
  label('MONTRA  or  ICE', x + w - 40, y + 391, { size: 24, weight: 700, align: 'right', color: C.mint, alpha: a * soft(P(t, 10.2, 10.9)) });
  label('Electric Credit · native HYPE', x + w / 2, y + 510, { size: 20, align: 'center', alpha: a * 0.8 });
}
// 13-17  the lend side: open requests, fund one, earn the interest
function sLend(t) {
  backdrop(t);
  const a = sceneAlpha(t, 12.9, 17.0); if (a <= 0) return;
  const x = RX - 380, w = 760, y = 250 + lift(t, 12.9);
  ctx.save(); ctx.globalAlpha = a;
  panel(x, y, w, 520, 1, 0);
  // tabs, Lend active
  rrect(x + 30, y + 30, 230, 58, 14, 'rgba(11,43,47,.9)');
  rrect(x + 145, y + 36, 108, 46, 11, 'rgba(133,243,223,.16)');
  label('Borrow', x + 88, y + 67, { size: 20, weight: 600, align: 'center' });
  label('Lend', x + 199, y + 67, { size: 20, weight: 700, align: 'center', color: C.ink });
  label('OPEN REQUESTS', x + w - 40, y + 67, { size: 17, weight: 700, ls: 3, align: 'right' });
  const rows = [['montra', 'MONTRA → HYPE', '65% LTV'], ['ice', 'ICE → HYPE', '60% LTV'], ['kntq', 'KNTQ → HYPE', '70% LTV']];
  rows.forEach(([k, l, v], i) => {
    const ry = y + 130 + i * 120, re = soft(P(t, 13.3 + i * 0.25, 14.1 + i * 0.25));
    const sel = i === 0 && t > 14.6, funded = i === 0 && t > 15.3, hk = env(t, [15.3], 2) * (funded ? 1 : 0);
    ctx.save(); ctx.globalAlpha = re; ctx.translate((1 - re) * 40, 0);
    rrect(x + 30, ry, w - 60, 100, 18, sel ? 'rgba(133,243,223,.08)' : 'rgba(11,43,47,.55)', sel ? `rgba(133,243,223,${0.5 + 0.5 * hk})` : C.line, 2);
    coin(k, x + 82, ry + 50, 28, t);
    label(l, x + 128, ry + 60, { size: 28, weight: 700, color: C.ink });
    label(v, x + 470, ry + 60, { size: 22, weight: 600 });
    const bw = 140, bx = x + w - 60 - bw;
    rrect(bx, ry + 26, bw, 48, 24, funded ? C.mint : 'rgba(11,43,47,.9)', funded ? null : (sel ? C.mint : C.line), 2);
    label(funded ? 'Funded ✓' : 'Fund', bx + bw / 2, ry + 58, { size: 20, weight: 700, align: 'center', color: funded ? C.bg : (sel ? C.mint : C.muted) });
    ctx.restore();
  });
  // interest chip
  const ie = soft(P(t, 15.6, 16.3));
  if (ie > 0) {
    ctx.save(); ctx.globalAlpha = ie; ctx.translate(x + w - 130, y + 120 - ie * 26);
    rrect(-90, -26, 180, 52, 26, 'rgba(133,243,223,.14)', C.mint, 2);
    label('+1% interest', 0, 8, { size: 21, weight: 700, color: C.mint, align: 'center' }); ctx.restore();
  }
  ctx.restore();
}
// 17-21  the terms, four tiles
function sTerms(t) {
  backdrop(t);
  const a = sceneAlpha(t, 16.9, 21.0); if (a <= 0) return;
  const tiles = [['60–70%', 'LOAN-TO-VALUE'], ['1%', 'STANDARD INTEREST'], ['0 HYPE', 'LENDLY LOAN FEE'], ['Day 7–8', 'REPAY WINDOW']];
  tiles.forEach(([v, c], i) => {
    const cx = RX - 190 + (i % 2) * 380, cy = 380 + Math.floor(i / 2) * 320, e = soft(P(t, 17.3 + i * 0.3, 18.3 + i * 0.3));
    ctx.save(); ctx.globalAlpha = a * e; ctx.translate(cx, cy + (1 - e) * 30 + Math.sin(t * 0.9 + i) * 4);
    panel(-170, -130, 340, 260, 1, 0.15);
    setFont(v.length > 4 ? 72 : 96, { weight: 700 }); ctx.textAlign = 'center'; ctx.fillStyle = C.mint; ctx.shadowColor = 'rgba(133,243,223,.4)'; ctx.shadowBlur = 20; ctx.fillText(v, 0, 22);
    ctx.shadowBlur = 0; label(c, 0, 90, { size: 18, weight: 700, ls: 3, align: 'center' });
    ctx.restore();
  });
}
// 21-25  100% of trading fees flow back to the $LEND ecosystem
function sFees(t) {
  backdrop(t);
  const a = sceneAlpha(t, 20.9, 25.0); if (a <= 0) return;
  const cx = RX, cy = 520, R = 290;
  ctx.save(); ctx.globalAlpha = a;
  // slow orbit ring
  ctx.strokeStyle = 'rgba(133,243,223,.14)'; ctx.lineWidth = 24; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  const pct = Math.round(100 * easeInOut(P(t, 21.6, 23.4)));
  ctx.save(); ctx.strokeStyle = C.mint; ctx.lineCap = 'round'; ctx.lineWidth = 24; ctx.shadowColor = 'rgba(133,243,223,.7)'; ctx.shadowBlur = 24;
  if (pct > 0) { ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + pct / 100 * Math.PI * 2); ctx.stroke(); } ctx.restore();
  // fee particles drifting along the ring into the centre
  for (let i = 0; i < 18; i++) {
    const u = ((t - 21.2) * 0.22 + i / 18) % 1; if (t < 21.2) continue;
    const ang = -Math.PI / 2 + u * Math.PI * 2 * 1.2, rr = R * (1 - easeIn2(P(u, 0.6, 1)));
    glow(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 14, C.mint, 0.7 * Math.sin(Math.PI * u));
  }
  // $LEND at the centre
  const le = soft(P(t, 21.3, 22.2)), pul = 1 + 0.03 * Math.sin(t * 2);
  coin('lend', cx, cy - 30, 120 * le * pul, t);
  setFont(110, { weight: 700 }); ctx.textAlign = 'center'; ctx.fillStyle = C.ink; ctx.globalAlpha = a * soft(P(t, 21.6, 22.3));
  ctx.fillText(pct + '%', cx, cy + 190);
  ctx.restore();
  label('OF TRADING FEES  →  $LEND ECOSYSTEM', cx, cy + R + 75, { size: 20, weight: 700, ls: 4, align: 'center', color: C.mint, alpha: a * soft(P(t, 22.2, 23.0)) });
  // the stations feeding it
  [['TRADING FEES', -Math.PI / 2], ['BACK TO $LEND', Math.PI / 2 * 0]].forEach(() => {});
  if (pct >= 100) ripple(t, 23.4, cx, cy - 30, { r0: 130, r1: 260, life: 1.6 });
}
// 25-29  end card on the coliseum
function sEnd(t) {
  ctx.fillStyle = C.bg2; ctx.fillRect(0, 0, W, H);
  coliseum(t, { z: lerp(1.3, 1.16, easeInOut(P(t, 24.5, 29))), alpha: 0.85 * soft(P(t, 24.5, 25.5)), oy: -30 });
  const lg = ctx.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, 'rgba(3,23,26,.55)'); lg.addColorStop(0.5, 'rgba(3,23,26,.35)'); lg.addColorStop(1, 'rgba(3,23,26,.92)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  const k = (a, d = 0.8) => clamp((t - a) / d);
  mark(W / 2, 330, 300, { roof: k(25.1), beam: k(25.3), cols: [25.5, 25.6, 25.7, 25.8].map(x => k(x)), glow: 35 + 15 * Math.sin(t * 1.5) });
  const wa = soft(P(t, 25.9, 26.8));
  if (wa > 0) { ctx.save(); if (wa < 0.98) ctx.filter = `blur(${((1 - wa) * 10).toFixed(1)}px)`; wordmark(W / 2, 640, 170, wa, 'center', lerp(12, -5, wa)); ctx.restore(); }
  const a3 = soft(P(t, 26.4, 27.3));
  if (a3 > 0) {
    ctx.save(); ctx.globalAlpha = a3;
    const s1 = 'Borrow against ', s2 = 'what you hold.';
    const w1 = textW(s1, 54, { weight: 650 }), w2 = textW(s2, 54, { weight: 700 }), x0 = W / 2 - (w1 + w2) / 2;
    setFont(54, { weight: 650 }); ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.fillText(s1, x0, 740 + (1 - a3) * 16);
    setFont(54, { weight: 700 }); ctx.fillStyle = C.mint; ctx.fillText(s2, x0 + w1, 740 + (1 - a3) * 16);
    ctx.restore();
  }
  const a4 = soft(P(t, 26.9, 27.7));
  if (a4 > 0) {
    ctx.save(); ctx.globalAlpha = a4;
    const bw = 330, bh = 80, y = 800 + (1 - a4) * 14;
    ctx.shadowColor = 'rgba(133,243,223,.45)'; ctx.shadowBlur = 30; rrect(W / 2 - bw / 2, y, bw, bh, 40, C.mint); ctx.shadowBlur = 0;
    setFont(34, { weight: 700, ls: 0 }); ctx.textAlign = 'center'; ctx.fillStyle = C.bg; ctx.fillText('lendly.fun', W / 2, y + 53);
    ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = soft(P(t, 27.3, 28.1)) * 0.85; setFont(18, { weight: 700, ls: 4 }); ctx.textAlign = 'center'; ctx.fillStyle = C.muted;
  ctx.fillText('$LEND  ·  MONTRA · ICE · KNTQ · HYPE  ·  100% OF TRADING FEES BACK TO THE ECOSYSTEM', W / 2, 1030); ctx.restore();
}
// ------------------------------------------------------------------ frame: one long take with soft crossfades between scenes
const SCENES = [[sIntro, 0, 4.6], [sCollateral, 4.15, 9.1], [sFlip, 8.8, 13.1], [sLend, 12.8, 17.1], [sTerms, 16.8, 21.1], [sFees, 20.8, 25.1], [sEnd, 24.4, 29]];
function render(t) {
  t = clamp(t, 0, DUR - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.filter = 'none';
  const drift = 1.01 + 0.008 * Math.sin(t * 0.25);
  ctx.save();
  ctx.translate(W / 2 + Math.sin(t * 0.2) * 10, H / 2 + Math.cos(t * 0.17) * 7); ctx.scale(drift, drift); ctx.translate(-W / 2, -H / 2);
  // scenes paint full frames; overlap windows crossfade
  SCENES.forEach(([fn, a, b], i) => {
    if (t < a || t >= b) return;
    const next = SCENES[i - 1] && t < SCENES[i - 1][2];          // previous still showing -> fade this one in over it
    if (next) { ctx.save(); ctx.globalAlpha = easeInOut(P(t, a, SCENES[i - 1][2])); fn(t); ctx.restore(); } else fn(t);
  });
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  headline(t);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.04; ctx.globalCompositeOperation = 'overlay';
  const fr = Math.floor(t * 24), ox = Math.floor(hash(fr) * 256), oy = Math.floor(hash(fr + 0.5) * 256);
  for (let x = -ox; x < W; x += 256) for (let y = -oy; y < H; y += 256) ctx.drawImage(GRAIN, x, y);
  ctx.restore();
}

// ------------------------------------------------------------------ chill score: 80 BPM lo-fi (one bar = 3 s)
function buildAudio(ac, out, t0) {
  const sr = ac.sampleRate, at = s => t0 + s, midi = m => 440 * Math.pow(2, (m - 69) / 12);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = d => { const b = ac.createBuffer(1, Math.ceil(d * sr), sr), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = rnd() * 2 - 1; return b; };
  const master = ac.createGain(); master.gain.setValueAtTime(0.0001, at(0)); master.gain.linearRampToValueAtTime(0.8, at(1.2));
  master.gain.setValueAtTime(0.8, at(DUR - 2.2)); master.gain.linearRampToValueAtTime(0.0001, at(DUR));
  const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 6500;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
  master.connect(warm); warm.connect(comp); comp.connect(out);
  // room
  const len = sr * 2.6, ir = ac.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const verb = ac.createConvolver(); verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.35; verb.connect(vg); vg.connect(master);
  const send = (node, amt) => { const g = ac.createGain(); g.gain.value = amt; node.connect(g); g.connect(verb); };
  const BAR = 3, beat = 0.75;
  // electric-piano chords: Fmaj9 - Em7 - Dm9 - Cmaj7(add9), swung and soft, with tremolo
  const prog = [[41, 57, 60, 64, 67, 69], [40, 55, 59, 62, 66], [38, 53, 57, 60, 64], [36, 55, 59, 62, 64]];
  const keys = ac.createGain(); keys.gain.value = 0.11; const trem = ac.createOscillator(), td = ac.createGain(); trem.frequency.value = 4.2; td.gain.value = 0.025; trem.connect(td); td.connect(keys.gain); trem.start(at(0)); trem.stop(at(DUR + 0.5));
  const klp = ac.createBiquadFilter(); klp.type = 'lowpass'; klp.frequency.value = 2200; keys.connect(klp); klp.connect(master); send(klp, 0.6);
  const ep = (n, s, d, v) => {
    [[1, 'sine', 1], [2, 'triangle', 0.18], [3.01, 'sine', 0.05]].forEach(([m, type, g]) => {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = midi(n) * m;
      const e = ac.createGain(); e.gain.setValueAtTime(0.0001, at(s)); e.gain.exponentialRampToValueAtTime(v * g, at(s + 0.012)); e.gain.exponentialRampToValueAtTime(v * g * 0.35, at(s + 0.6)); e.gain.exponentialRampToValueAtTime(0.0001, at(s + d));
      o.connect(e); e.connect(keys); o.start(at(s)); o.stop(at(s + d + 0.05));
    });
  };
  const bars = Math.ceil(DUR / BAR);
  for (let b = 0; b < bars; b++) {
    const ch = prog[b % 4], s = b * BAR;
    ch.slice(1).forEach((n, i) => ep(n, s + i * 0.03, BAR * 0.95, 0.7));               // strum
    ch.slice(2).forEach((n, i) => ep(n + 12 * (i === 3 ? 1 : 0), s + beat * 2.5 + i * 0.02, 1.2, 0.35));  // off-beat comp
    // warm bass
    if (s >= 3.9) [[0, 1.4], [beat * 2.66, 0.7]].forEach(([o, d]) => {
      const os = ac.createOscillator(); os.type = 'sine'; os.frequency.value = midi(ch[0] - 12 + 12);
      const e = ac.createGain(); e.gain.setValueAtTime(0.0001, at(s + o)); e.gain.exponentialRampToValueAtTime(0.28, at(s + o + 0.02)); e.gain.exponentialRampToValueAtTime(0.0001, at(s + o + d));
      os.connect(e); e.connect(master); os.start(at(s + o)); os.stop(at(s + o + d + 0.05));
    });
  }
  // soft drums from the first headline
  const kick = (s, v = 0.6) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(110, at(s)); o.frequency.exponentialRampToValueAtTime(45, at(s + 0.12));
    g.gain.setValueAtTime(0.0001, at(s)); g.gain.exponentialRampToValueAtTime(v, at(s + 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, at(s + 0.4)); o.connect(g); g.connect(master); o.start(at(s)); o.stop(at(s + 0.42)); };
  const snap = (s, v = 0.12) => { const n = ac.createBufferSource(); n.buffer = noise(0.25); const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.9;
    const g = ac.createGain(); g.gain.setValueAtTime(v, at(s)); g.gain.exponentialRampToValueAtTime(0.0001, at(s + 0.2)); n.connect(bp); bp.connect(g); g.connect(master); send(g, 0.5); n.start(at(s)); };
  const hat = (s, v = 0.035) => { const n = ac.createBufferSource(); n.buffer = noise(0.06); const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
    const g = ac.createGain(); g.gain.setValueAtTime(v, at(s)); g.gain.exponentialRampToValueAtTime(0.0001, at(s + 0.05)); n.connect(hp); hp.connect(g); g.connect(master); n.start(at(s)); };
  for (let s = 3.9; s < DUR - 2.6; s += beat) {
    const bi = Math.round((s - 3.9) / beat) % 4;
    if (bi === 0 || (bi === 2 && hash(s) > 0.3)) kick(s, bi === 0 ? 0.6 : 0.42);
    if (bi === 1 || bi === 3) snap(s);
    hat(s + beat * 0.5 + 0.04, 0.03); hat(s, 0.02);
  }
  // vinyl crackle
  const vin = ac.createBufferSource(); const vb = ac.createBuffer(1, sr * DUR, sr), vd = vb.getChannelData(0);
  for (let i = 0; i < vd.length; i++) vd[i] = rnd() < 0.0009 ? (rnd() * 2 - 1) * 0.6 : (rnd() * 2 - 1) * 0.004;
  vin.buffer = vb; const vg2 = ac.createGain(); vg2.gain.value = 0.25; vin.connect(vg2); vg2.connect(master); vin.start(at(0));
  // soft bell moments
  const bell = (s, f, v = 0.09) => { [1, 2.76, 5.4].forEach((m, i) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at(s)); g.gain.exponentialRampToValueAtTime(v / (i * 2 + 1), at(s + 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, at(s + 2.2 / (i + 1))); o.connect(g); g.connect(master); send(g, 0.8); o.start(at(s)); o.stop(at(s + 2.3)); }); };
  [0.7, 1.15, 1.55, 1.7, 1.85, 2.0].forEach((s, i) => bell(s, midi([72, 76, 79, 81, 84, 86][i]), 0.06));   // the mark builds
  bell(2.6, midi(88), 0.07);
  [5.0, 6.0, 7.0, 8.0].forEach((s, i) => bell(s, midi([79, 81, 84, 86][i]), 0.05));                     // collateral cycles
  bell(9.7, midi(84), 0.06); bell(10.0, midi(88), 0.05); bell(11.4, midi(86), 0.05);
  bell(15.3, midi(88), 0.07);
  [17.3, 17.6, 17.9, 18.2].forEach((s, i) => bell(s, midi([76, 79, 83, 86][i]), 0.045));
  bell(23.4, midi(89), 0.08);
  [25.1, 25.3, 25.5, 25.8].forEach((s, i) => bell(s, midi([72, 76, 79, 84][i]), 0.05)); bell(26.0, midi(88), 0.07);
}
