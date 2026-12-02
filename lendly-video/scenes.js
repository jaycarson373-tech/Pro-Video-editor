<script>
/*
  Lendly — 15 s 16:9 hype promo, 1920x1080, drawn on a canvas from a master clock (render(t), t = 0..15).
  Brand, art and every claim come from lendly.fun: borrow HYPE against MONTRA, 60/65/70% LTV, 1% standard interest,
  0 HYPE Lendly fee, a lender funds the whole request, repay day 7–8 (24h window), $LEND on Elysium.
  Beat grid: 120 BPM, one beat = 0.5 s.
*/
const W = 1920, H = 1080, DUR = 15;
const C = { bg: '#06282c', bg2: '#03171a', panel: '#071d20', raised: '#0b2b2f', line: '#28484b', ink: '#faf9f4', muted: '#b2ceca',
  mint: '#85f3df', hype: '#97fce4', gold: '#e9c27a' };
const SANS = "'Figtree', system-ui, sans-serif";
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

// ------------------------------------------------------------------ helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (t, a, b) => clamp((t - a) / (b - a));
const easeOutBack = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeOut3 = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn2 = x => { x = clamp(x); return x * x; };
const easeInOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function env(t, times, decay) { let v = 0; for (const ti of times) if (t >= ti - 1e-6) v = Math.max(v, Math.exp(-(t - ti) * decay)); return v; }
function setFont(size, o = {}) { ctx.font = `${o.weight || 600} ${size}px ${SANS}`; ctx.letterSpacing = (o.ls ?? -size * 0.035) + 'px'; }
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
function rings(t, t0, cx, cy, o = {}) {
  const k = t - t0, life = o.life || 1.0; if (k < 0 || k > life) return;
  for (let j = 0; j < (o.n || 2); j++) {
    const pj = easeOut3(clamp((k - j * 0.09) / life)); if (pj <= 0) continue;
    const r = (o.r0 || 40) + pj * (o.r1 || 700);
    ctx.save(); ctx.globalAlpha = (1 - pj) * 0.85;
    ctx.strokeStyle = C.mint; ctx.lineWidth = (o.lw || 14) * (1 - pj) + 1.5;
    ctx.shadowColor = 'rgba(133,243,223,.8)'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * (o.flat ?? 1), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

// ------------------------------------------------------------------ the Lendly temple mark, drawn from the site's own SVG paths so it can be built piece by piece
const MK = {
  roof: new Path2D('M241 442 627 260l385 182-3 11H243z'),
  beam: new Path2D('M262 477h728v59H262z'),
  col: new Path2D('M294 607a66 66 0 0 1 130 0q-8 16-8 38v326H303V645q0-23-9-38'),
  cut: new Path2D('M270 537h710v109L270 912zM270 953l710-264v302H270z'),
};
// o: { roof, beam, cols: [4 x 0..1 rise], glow, color }
function mark(cx, cy, size, o = {}) {
  const s = size / 854;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-627, -615);
  ctx.fillStyle = o.color || C.mint;
  ctx.shadowColor = 'rgba(133,243,223,.7)'; ctx.shadowBlur = (o.glow ?? 40) / s * 0 + (o.glow ?? 40);
  const roof = o.roof ?? 1, beam = o.beam ?? 1, cols = o.cols || [1, 1, 1, 1];
  if (roof > 0) { ctx.save(); ctx.globalAlpha *= clamp(roof * 3); ctx.translate(627, 442); ctx.translate(0, (1 - easeOutBack(roof)) * -260); ctx.translate(-627, -442); ctx.fill(MK.roof); ctx.restore(); }
  if (beam > 0) { ctx.save(); ctx.globalAlpha *= clamp(beam * 3); ctx.translate(627, 506); ctx.scale(lerp(0.2, 1, easeOutBack(beam)), 1); ctx.translate(-627, -506); ctx.fill(MK.beam); ctx.restore(); }
  ctx.save(); ctx.clip(MK.cut);
  cols.forEach((k, i) => {
    if (k <= 0) return;
    ctx.save(); ctx.translate(i * 179, (1 - easeOutBack(k)) * 380); ctx.globalAlpha *= clamp(k * 2); ctx.fill(MK.col); ctx.restore();
  });
  ctx.restore();
  ctx.restore();
}
function wordmark(x, y, size, a = 1, align = 'left') {
  ctx.save(); ctx.globalAlpha = a; setFont(size, { weight: 700, ls: -size * 0.03 }); ctx.textAlign = align; ctx.fillStyle = C.ink; ctx.fillText('Lendly', x, y); ctx.restore();
}
// mark + wordmark lockup, like the site header
function lockup(cx, cy, size, a = 1, o = {}) {
  const ms = size * 1.15, gap = size * 0.28, ww = textW('Lendly', size, { weight: 700, ls: -size * 0.03 });
  const total = ms + gap + ww, x0 = cx - total / 2;
  ctx.save(); ctx.globalAlpha = a;
  mark(x0 + ms / 2, cy - size * 0.36, ms, { glow: o.glow ?? 30, ...o });
  wordmark(x0 + ms + gap, cy, size, 1);
  ctx.restore();
}

// ------------------------------------------------------------------ coins
let COL, MONTRA, HYPE, GRAIN;
function coin(kind, x, y, r, t, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0) return;
  glow(x, y, r * 2.4, kind === 'hype' ? C.hype : C.mint, 0.3 * a);
  const sq = o.flat ? 1 : Math.max(0.22, Math.abs(Math.cos(t * (o.spin ?? 3.5) + (o.ph || 0))));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sq, 1);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  if (kind === 'montra') { ctx.save(); ctx.clip(); ctx.drawImage(MONTRA, -r, -r, r * 2, r * 2); ctx.restore(); }
  else { ctx.fillStyle = '#0a2f33'; ctx.fill(); const s = r * 1.25; ctx.drawImage(HYPE, -s / 2, -s / 2 * 0.95, s, s); }
  ctx.lineWidth = r * 0.09; ctx.strokeStyle = kind === 'hype' ? C.hype : 'rgba(250,249,244,.85)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ headlines: two short lines, left column; the second in mint, like the site's hero
const HEADS = [
  { t0: 2.2, out: 4.45, lines: [['Borrow HYPE', 0], ['against MONTRA.', 0.5, true]] },
  { t0: 4.5, out: 6.95, lines: [['Up to 70%', 0], ['loan-to-value.', 0.5, true]] },
  { t0: 7.0, out: 8.7, lines: [['1% interest.', 0], ['0 HYPE fee.', 0.5, true]] },
  { t0: 8.75, out: 10.45, lines: [['A lender funds it.', 0], ['You get HYPE.', 0.5, true]] },
  { t0: 10.5, out: 12.45, lines: [['Repay on day 7–8.', 0], ['Keep your MONTRA.', 0.5, true]] },
];
const HX = 150, HMAXW = 720, RX = 1390;
function slamLine(s, x, y, size, mint, k, alpha) {
  const sc = tt => lerp(1.4, 1.0, easeOutBack(tt / 0.28));
  const draw = (scale, a) => {
    ctx.save(); ctx.translate(x, y - size * 0.35); ctx.scale(scale, scale); ctx.translate(-x, -(y - size * 0.35));
    setFont(size, { weight: 700 }); ctx.textAlign = 'left'; ctx.globalAlpha = a;
    ctx.shadowColor = mint ? 'rgba(133,243,223,.45)' : 'rgba(0,0,0,.4)'; ctx.shadowBlur = mint ? 28 : 18;
    ctx.fillStyle = mint ? C.mint : C.ink; ctx.fillText(s, x - size * 0.03, y);
    ctx.restore();
  };
  if (k < 0.12) for (let f = 5; f >= 1; f--) draw(sc(Math.max(0, k - f / 60)), alpha * 0.1 * (6 - f) / 5);
  draw(sc(k) * (1 + 0.008 * k), alpha);
}
function headline(t) {
  const h = HEADS.find(h => t >= h.t0 && t < h.out);
  if (!h) return;
  const outK = P(t, h.out - 0.08, h.out);
  const base = Math.min(118, ...h.lines.map(([s]) => HMAXW / textW(s, 100, { weight: 700 }) * 100));
  ctx.save(); ctx.globalAlpha = 1 - outK; ctx.fillStyle = C.mint; ctx.fillRect(HX, H / 2 - base * 1.35 - 8, 34, 3);
  setFont(20, { weight: 700, ls: 4 }); ctx.fillStyle = C.muted; ctx.fillText('LENDLY  /  ELYSIUM LOANS', HX + 52, H / 2 - base * 1.35);
  ctx.restore();
  let y = H / 2 - base * 0.25;
  for (const [s, d, mint] of h.lines) {
    const k = t - (h.t0 + d);
    if (k >= 0) slamLine(s, HX, y, base, mint, k, 1 - outK);
    y += base * 1.08;
  }
}

// ------------------------------------------------------------------ backdrop: the site's coliseum art, darkened, drifting
function coliseum(t, o = {}) {
  const z = o.z ?? 1.15, a = o.alpha ?? 1, ox = o.ox ?? 0;
  const ih = H * z, iw = ih * COL.width / COL.height;
  ctx.save(); ctx.globalAlpha = a;
  ctx.drawImage(COL, W / 2 - iw / 2 + ox + Math.sin(t * 0.3) * 20, H / 2 - ih / 2 + (o.oy ?? 0), iw, ih);
  ctx.restore();
}
function backdrop(t, k = 1) {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  coliseum(t, { z: 1.25, alpha: 0.32 * k, ox: 260 });
  // fade the left column to the site's teal so headlines read
  const lg = ctx.createLinearGradient(0, 0, W, 0);
  lg.addColorStop(0, 'rgba(6,40,44,.97)'); lg.addColorStop(0.45, 'rgba(6,40,44,.85)'); lg.addColorStop(1, 'rgba(6,40,44,.35)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  const gx = W * (0.72 + 0.04 * Math.sin(t * 0.4)), gy = H * (0.45 + 0.05 * Math.cos(t * 0.5));
  const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, W * 0.5);
  g.addColorStop(0, `rgba(133,243,223,${0.16 * k})`); g.addColorStop(1, 'rgba(133,243,223,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // drifting light motes
  for (let i = 0; i < 40; i++) {
    const x = (hash(i) * W * 1.2 + t * (20 + hash(i + 3) * 40)) % (W * 1.1) - 40, y = H - ((hash(i + 7) * H + t * (30 + hash(i + 1) * 50)) % H);
    glow(x, y, 6 + hash(i + 9) * 10, C.mint, 0.25 * k);
  }
}
function panel(x, y, w, h, a = 1, hot = 0) { // the site's dark loan card
  ctx.save(); ctx.globalAlpha = a;
  ctx.shadowColor = `rgba(133,243,223,${0.12 + 0.4 * hot})`; ctx.shadowBlur = 40 + 30 * hot;
  rrect(x, y, w, h, 26, 'rgba(7,29,32,.94)');
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
  rrect(x, y, w, h, 26, null, hot > 0.05 ? `rgba(133,243,223,${0.35 + 0.65 * hot})` : C.line, 2);
  ctx.restore();
}
function label(s, x, y, o = {}) { ctx.save(); setFont(o.size || 22, { weight: o.weight || 500, ls: o.ls ?? 0 }); ctx.textAlign = o.align || 'left'; ctx.fillStyle = o.color || C.muted; ctx.globalAlpha *= o.alpha ?? 1; ctx.fillText(s, x, y); ctx.restore(); }

// ------------------------------------------------------------------ scenes
// 0-2.2  the coliseum, then the temple mark is built on the beat: roof, beam, four columns; Lendly lands
function sIntro(t) {
  ctx.fillStyle = C.bg2; ctx.fillRect(0, 0, W, H);
  coliseum(t, { z: lerp(1.5, 1.2, easeOut3(P(t, 0, 2.2))), alpha: 0.75 * P(t, 0, 0.5) });
  ctx.fillStyle = `rgba(3,23,26,${lerp(0.15, 0.62, P(t, 0.4, 0.8))})`; ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.6); vg.addColorStop(0, 'rgba(6,40,44,0)'); vg.addColorStop(1, 'rgba(3,23,26,.85)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const T = { roof: 0.6, beam: 0.85, c: [1.05, 1.12, 1.19, 1.26] };
  const k = x => clamp((t - x) / 0.3);
  const settle = P(t, 1.55, 1.95), mx = lerp(W / 2, W / 2 - 290, easeOut3(settle)), ms = lerp(560, 300, easeOut3(settle));
  mark(mx, lerp(470, 520, easeOut3(settle)), ms, { roof: k(T.roof), beam: k(T.beam), cols: T.c.map(k), glow: 40 + 60 * env(t, [0.6, 0.85, 1.26], 6) });
  rings(t, 0.6, W / 2, 330, { r0: 120, r1: 600, lw: 10, life: 0.7, n: 1, flat: 0.45 });
  rings(t, 1.26, W / 2, 620, { r0: 200, r1: 900, lw: 14, life: 0.9, n: 2, flat: 0.35 });
  if (t >= 1.6) {
    const e = easeOutBack(P(t, 1.6, 1.85));
    ctx.save(); ctx.translate(W / 2 - 100, 590); ctx.scale(lerp(1.35, 1, e), lerp(1.35, 1, e)); wordmark(0, 0, 210, clamp(e * 1.4)); ctx.restore();
  }
}
// 2.2-4.5  borrow HYPE against MONTRA: collateral goes in, HYPE comes out
function sBorrow(t) {
  backdrop(t);
  const e = easeOutBack(P(t, 2.25, 2.6));
  const x = RX - 330, w = 660;
  ctx.save(); ctx.translate(RX, 540); ctx.scale(lerp(0.85, 1, e), lerp(0.85, 1, e)); ctx.translate(-RX, -540); ctx.globalAlpha = clamp(e);
  panel(x - 20, 240, w + 40, 600, 1, 0.3 * env(t, [3.2], 3));
  label('Borrow HYPE against MONTRA', x + 20, 300, { size: 30, weight: 650, color: C.ink, ls: -0.5 });
  // collateral box
  const amt = Math.round(10000 * easeOut3(P(t, 2.6, 3.2)));
  rrect(x + 10, 330, w - 20, 190, 20, 'rgba(11,43,47,.6)', C.line, 2);
  label('Your collateral', x + 40, 378);
  coin('montra', x + 62, 440, 26, t, { flat: true });
  label('MONTRA', x + 102, 451, { size: 30, weight: 700, color: C.ink });
  label(amt.toLocaleString('en-US') + '.00', x + w - 40, 451, { size: 46, weight: 600, color: amt ? C.ink : C.muted, align: 'right' });
  label('25%   50%   Max', x + w - 40, 498, { size: 20, weight: 700, color: C.mint, align: 'right' });
  // swap button
  const sp = easeOutBack(P(t, 3.2, 3.5));
  ctx.save(); ctx.translate(RX, 538); ctx.rotate(sp * Math.PI); ctx.fillStyle = '#0b2b2f'; ctx.strokeStyle = C.mint; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  setFont(30, { weight: 700, ls: 0 }); ctx.fillStyle = C.mint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⇅', 0, 2); ctx.restore();
  // borrow box
  const hot = env(t, [3.35], 3) * (t > 3.35 ? 1 : 0);
  rrect(x + 10, 556, w - 20, 190, 20, 'rgba(11,43,47,.6)', hot > 0.05 ? C.mint : C.line, 2);
  label('You borrow', x + 40, 604);
  coin('hype', x + 62, 666, 26, t, { flat: true });
  label('HYPE', x + 102, 677, { size: 30, weight: 700, color: C.ink });
  const hp = P(t, 3.35, 3.9);
  label(hp > 0 ? 'at 65% LTV' : '0.00', x + w - 40, 677, { size: hp > 0 ? 36 : 46, weight: 600, color: hp > 0 ? C.mint : C.muted, align: 'right' });
  label('Available to borrow now', x + 40, 800, { size: 22 });
  ctx.restore();
  // MONTRA drops in, HYPE pours out
  for (let i = 0; i < 6; i++) {
    const d0 = 2.55 + i * 0.07, kk = (t - d0) / 0.5;
    if (kk > 0 && kk < 1) coin('montra', lerp(x - 120 + i * 30, x + 62, easeIn2(kk)), lerp(60, 440, easeIn2(kk)), 36, t, { ph: i, alpha: 1 - P(kk, 0.85, 1) });
  }
  for (let i = 0; i < 9; i++) {
    const d0 = 3.4 + i * 0.07, kk = (t - d0) / 0.8;
    if (kk > 0 && kk < 1) { const a = -1.2 + i * 0.3; coin('hype', x + w + Math.cos(a) * 260 * easeOut3(kk), 666 + Math.sin(a) * 340 * easeOut3(kk), 34, t, { ph: i, alpha: 1 - P(kk, 0.7, 1) }); }
  }
  rings(t, 3.35, x + w, 666, { r0: 30, r1: 260, lw: 8, life: 0.6, n: 1 });
}
// 4.5-7  loan-to-value: 60 / 65 / 70 — a gauge that snaps through each on the beat
function sLTV(t) {
  backdrop(t);
  const cx = RX, cy = 640, R = 330;
  const e = easeOutBack(P(t, 4.5, 4.85));
  const steps = [[4.9, 60], [5.4, 65], [5.9, 70]];
  let val = 0; steps.forEach(([s, v], i) => { if (t >= s) val = lerp(i ? steps[i - 1][1] : 0, v, easeOutBack(clamp((t - s) / 0.3))); });
  const a0 = Math.PI, a1 = 2 * Math.PI, av = lerp(a0, a1, clamp(val / 100, 0, 1));
  ctx.save(); ctx.globalAlpha = clamp(e); ctx.translate(cx, cy); ctx.scale(lerp(0.8, 1, e), lerp(0.8, 1, e));
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(133,243,223,.12)'; ctx.lineWidth = 46; ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
  // the allowed band 60–70%
  ctx.strokeStyle = 'rgba(133,243,223,.28)'; ctx.lineWidth = 46; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(0, 0, R, lerp(a0, a1, 0.6), lerp(a0, a1, 0.7)); ctx.stroke();
  ctx.lineCap = 'round';
  if (val > 0.5) { ctx.strokeStyle = C.mint; ctx.shadowColor = 'rgba(133,243,223,.9)'; ctx.shadowBlur = 30; ctx.lineWidth = 46; ctx.beginPath(); ctx.arc(0, 0, R, a0, av); ctx.stroke(); ctx.shadowBlur = 0; }
  for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); ctx.strokeStyle = 'rgba(250,249,244,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R + 40), Math.sin(a) * (R + 40)); ctx.lineTo(Math.cos(a) * (R + 56), Math.sin(a) * (R + 56)); ctx.stroke(); }
  // needle
  if (val > 0.5) { ctx.save(); ctx.fillStyle = C.ink; ctx.shadowColor = 'rgba(133,243,223,1)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(Math.cos(av) * R, Math.sin(av) * R, 30, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  const vp = env(t, steps.map(x => x[0]), 7);
  ctx.save(); ctx.scale(1 + 0.08 * vp, 1 + 0.08 * vp); setFont(170, { weight: 700 }); ctx.textAlign = 'center'; ctx.fillStyle = C.ink; ctx.shadowColor = 'rgba(133,243,223,.5)'; ctx.shadowBlur = 30 * vp; ctx.fillText(Math.round(val) + '%', 0, -60); ctx.restore();
  label('LOAN-TO-VALUE', 0, 0, { size: 22, weight: 700, ls: 4, align: 'center' });
  ctx.restore();
  // the three chips, as on the site
  steps.forEach(([s, v], i) => {
    const x = cx - 190 + i * 190, y = 770, on = t >= s && (i === 2 || t < steps[i + 1][0]), pop = env(t, [s], 8) * (t >= s ? 1 : 0);
    const ce = easeOutBack(P(t, 4.6 + i * 0.08, 4.9 + i * 0.08));
    ctx.save(); ctx.globalAlpha = clamp(ce); ctx.translate(x, y); ctx.scale(ce * (1 + 0.15 * pop), ce * (1 + 0.15 * pop));
    if (on) { ctx.shadowColor = 'rgba(133,243,223,.7)'; ctx.shadowBlur = 24; }
    rrect(-75, -40, 150, 80, 18, on ? 'rgba(133,243,223,.14)' : 'rgba(11,43,47,.9)', on ? C.mint : C.line, on ? 3 : 2);
    ctx.shadowBlur = 0; setFont(36, { weight: 700, ls: 0 }); ctx.textAlign = 'center'; ctx.fillStyle = on ? C.mint : C.ink; ctx.fillText(v + '%', 0, 13);
    ctx.restore();
  });
  const ln = P(t, 6.1, 6.4);
  label('At 65% LTV you borrow 65% of your collateral’s value.', cx, 880, { size: 24, align: 'center', alpha: ln });
}
// 7-8.75  the costs: 1% standard interest, 0 HYPE Lendly fee
function sCost(t) {
  backdrop(t);
  const cards = [[RX - 200, '1', '%', 'STANDARD INTEREST · TOTAL', 7.05], [RX + 200, '0', ' HYPE', 'LENDLY LOAN FEE', 7.55]];
  cards.forEach(([x, n, unit, cap, t0]) => {
    const e = easeOutBack(P(t, t0, t0 + 0.32)); if (e <= 0) return;
    const hot = env(t, [t0], 4);
    ctx.save(); ctx.translate(x, 540); ctx.scale(lerp(1.3, 1, e), lerp(1.3, 1, e)); ctx.globalAlpha = clamp(e * 1.5);
    panel(-180, -230, 360, 460, 1, hot);
    setFont(unit === '%' ? 230 : 210, { weight: 700 }); ctx.textAlign = 'center'; ctx.fillStyle = C.mint; ctx.shadowColor = 'rgba(133,243,223,.6)'; ctx.shadowBlur = 30 * (0.4 + hot);
    const nw = textW(n, unit === '%' ? 230 : 210, { weight: 700 });
    if (unit === '%') { ctx.fillText(n + unit, 0, 60); }
    else { ctx.fillText(n, 0, 40); setFont(54, { weight: 700, ls: -1 }); ctx.fillStyle = C.ink; ctx.shadowBlur = 0; ctx.fillText('HYPE', 0, 112); }
    ctx.shadowBlur = 0;
    label(cap, 0, 190, { size: 19, weight: 700, ls: 3, align: 'center' });
    ctx.restore();
    rings(t, t0, x, 540, { r0: 150, r1: 420, lw: 10, life: 0.7, n: 1 });
  });
}
// 8.75-10.5  a lender funds the whole request; HYPE lands in your portfolio
function sFund(t) {
  backdrop(t);
  const e = easeOutBack(P(t, 8.8, 9.1));
  const x = RX - 340, w = 680, y = 300;
  const funded = t >= 9.5, fk = env(t, [9.5], 5) * (funded ? 1 : 0);
  ctx.save(); ctx.globalAlpha = clamp(e); ctx.translate(RX, 470); ctx.scale(lerp(0.85, 1, e), lerp(0.85, 1, e)); ctx.translate(-RX, -470);
  panel(x, y, w, 330, 1, fk);
  label('LOAN REQUEST', x + 40, y + 62, { size: 19, weight: 700, ls: 3 });
  coin('montra', x + 70, y + 140, 32, t, { flat: true }); coin('hype', x + 140, y + 140, 32, t, { flat: true });
  label('MONTRA  →  HYPE', x + 196, y + 153, { size: 38, weight: 700, color: C.ink, ls: -0.5 });
  // fill bar
  const fp = easeInOut(P(t, 9.0, 9.5));
  rrect(x + 40, y + 210, w - 80, 22, 11, 'rgba(133,243,223,.12)');
  if (fp > 0) { ctx.save(); ctx.shadowColor = 'rgba(133,243,223,.8)'; ctx.shadowBlur = 16; rrect(x + 40, y + 210, (w - 80) * fp, 22, 11, C.mint); ctx.restore(); }
  label(funded ? 'Funded in full by a lender' : 'Waiting for a lender…', x + 40, y + 285, { size: 24, color: funded ? C.ink : C.muted });
  // status pill
  const pe = funded ? easeOutBack(P(t, 9.5, 9.75)) : 1, pw = funded ? 190 : 150;
  ctx.save(); ctx.translate(x + w - 40 - pw / 2, y + 55); ctx.scale(funded ? lerp(1.4, 1, pe) : 1, funded ? lerp(1.4, 1, pe) : 1);
  rrect(-pw / 2, -26, pw, 52, 26, funded ? C.mint : 'rgba(11,43,47,.9)', funded ? null : C.line, 2);
  setFont(22, { weight: 700, ls: 2 }); ctx.textAlign = 'center'; ctx.fillStyle = funded ? C.bg : C.muted; ctx.fillText(funded ? 'FUNDED ✓' : 'OPEN', 0, 8);
  ctx.restore();
  ctx.restore();
  rings(t, 9.5, RX, 465, { r0: 200, r1: 600, lw: 12, life: 0.8, n: 2, flat: 0.5 });
  // the portfolio card receiving HYPE
  const pe2 = easeOutBack(P(t, 9.6, 9.9));
  const px = RX, py = 790;
  const landed = [0, 1, 2, 3, 4, 5].map(i => 9.65 + i * 0.07 + 0.55).filter(h => t >= h);
  const pul = env(t, landed, 7);
  if (pe2 > 0) {
    ctx.save(); ctx.globalAlpha = clamp(pe2); ctx.translate(px, py); ctx.scale(pe2 * (1 + 0.06 * pul), pe2 * (1 + 0.06 * pul));
    panel(-230, -62, 460, 124, 1, pul);
    coin('hype', -160, 0, 30, t, { flat: true });
    label('PORTFOLIO', -110, -12, { size: 18, weight: 700, ls: 3 });
    label(landed.length ? 'HYPE ready to withdraw' : 'HYPE incoming', -110, 24, { size: 26, weight: 650, color: C.ink });
    ctx.restore();
  }
  for (let i = 0; i < 6; i++) {
    const d0 = 9.65 + i * 0.07, kk = (t - d0) / 0.55; if (kk <= 0 || kk >= 1) continue;
    coin('hype', lerp(RX + 260 - i * 30, px - 160, easeIn2(kk)), lerp(640, py, easeIn2(kk)), 26, t, { ph: i, alpha: 1 - P(kk, 0.85, 1) });
  }
}
// 10.5-12.5  repayment: the clock runs to day 7, the 24h window opens, repay, MONTRA comes home
function sRepay(t) {
  backdrop(t);
  const x0 = RX - 400, x1 = RX + 400, y = 520;
  const e = easeOut3(P(t, 10.5, 10.8));
  ctx.save(); ctx.globalAlpha = e;
  // track
  rrect(x0, y - 8, x1 - x0, 16, 8, 'rgba(133,243,223,.12)');
  const dx = d => lerp(x0, x1, (d - 1) / 7);
  // repay window day 7–8
  const we = easeOutBack(P(t, 10.65, 10.95));
  ctx.save(); ctx.shadowColor = 'rgba(133,243,223,.7)'; ctx.shadowBlur = 24 * we;
  rrect(dx(7), y - 40, (dx(8) - dx(7)), 80, 18, `rgba(133,243,223,${0.18 * we})`, C.mint, 3); ctx.restore();
  label('REPAY WINDOW · 24H', (dx(7) + dx(8)) / 2, y - 64, { size: 18, weight: 700, ls: 3, color: C.mint, align: 'center', alpha: we });
  for (let d = 1; d <= 8; d++) { label('Day ' + d, dx(d), y + 80, { size: 22, align: 'center', color: d >= 7 ? C.ink : C.muted, weight: d >= 7 ? 700 : 500 }); ctx.fillStyle = d >= 7 ? C.mint : 'rgba(250,249,244,.35)'; ctx.beginPath(); ctx.arc(dx(d), y, 6, 0, Math.PI * 2); ctx.fill(); }
  // marker running to day 7.4
  const mp = easeInOut(P(t, 10.7, 11.5)), mxp = lerp(dx(1), dx(7.4), mp);
  if (mp > 0) { ctx.save(); ctx.shadowColor = 'rgba(133,243,223,.9)'; ctx.shadowBlur = 20; rrect(x0, y - 8, mxp - x0, 16, 8, C.mint); ctx.restore(); glow(mxp, y, 60, C.mint, 1); }
  ctx.restore();
  // REPAID stamp
  const re = easeOutBack(P(t, 11.55, 11.8));
  if (re > 0) {
    ctx.save(); ctx.translate(dx(7.4), y - 170); ctx.scale(lerp(1.6, 1, re), lerp(1.6, 1, re)); ctx.globalAlpha = clamp(re * 1.5);
    ctx.shadowColor = 'rgba(133,243,223,.6)'; ctx.shadowBlur = 30; rrect(-120, -36, 240, 72, 36, C.mint); ctx.shadowBlur = 0;
    setFont(30, { weight: 700, ls: 2 }); ctx.textAlign = 'center'; ctx.fillStyle = C.bg; ctx.fillText('REPAID ✓', 0, 11); ctx.restore();
  }
  rings(t, 11.55, dx(7.4), y, { r0: 30, r1: 320, lw: 10, life: 0.6, n: 2 });
  // MONTRA collateral flies back home
  const home = [RX, 800];
  const he = easeOutBack(P(t, 10.6, 10.9));
  ctx.save(); ctx.globalAlpha = clamp(he); ctx.translate(home[0], home[1]); ctx.scale(he, he);
  const back = t >= 12.15, bk = env(t, [12.15], 6) * (back ? 1 : 0);
  panel(-250, -62, 500, 124, 1, bk);
  coin('montra', -180, 0, 30, t, { flat: true });
  label('YOUR COLLATERAL', -130, -12, { size: 18, weight: 700, ls: 3 });
  label(back ? 'MONTRA returned' : 'MONTRA in escrow', -130, 24, { size: 26, weight: 650, color: C.ink });
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const d0 = 11.6 + i * 0.06, kk = (t - d0) / 0.5; if (kk <= 0 || kk >= 1) continue;
    coin('montra', lerp(dx(7.4) + 60, home[0] - 180, easeOut3(kk)), lerp(y + 130, home[1], easeIn2(kk)), 28, t, { ph: i, alpha: P(kk, 0, 0.15) * (1 - P(kk, 0.85, 1)) });
  }
}
// 12.5-15  end card on the coliseum
function sEnd(t) {
  ctx.fillStyle = C.bg2; ctx.fillRect(0, 0, W, H);
  coliseum(t, { z: lerp(1.28, 1.18, easeOut3(P(t, 12.5, 15))), alpha: 0.85, oy: -30 });
  const lg = ctx.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, 'rgba(3,23,26,.55)'); lg.addColorStop(0.5, 'rgba(3,23,26,.35)'); lg.addColorStop(1, 'rgba(3,23,26,.92)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  const e = easeOutBack(P(t, 12.5, 12.9));
  rings(t, 12.5, W / 2, 330, { r0: 140, r1: 900, lw: 16, life: 1.1, n: 2, flat: 0.5 });
  const pulse = 1 + 0.015 * Math.sin(Math.min(t, 14.6) * 4);
  mark(W / 2, 320, 300 * lerp(1.35, 1, e) * pulse, { glow: 45 + 25 * Math.sin(Math.min(t, 14.6) * 4) });
  const e2 = easeOutBack(P(t, 12.75, 13.05));
  if (e2 > 0) { ctx.save(); ctx.translate(W / 2, 640); ctx.scale(lerp(1.3, 1, e2), lerp(1.3, 1, e2)); wordmark(0, 0, 170, clamp(e2 * 1.3), 'center'); ctx.restore(); }
  const a3 = P(t, 13.15, 13.4);
  if (a3 > 0) {
    ctx.save(); ctx.globalAlpha = a3;
    const s1 = 'Borrow HYPE against ', s2 = 'MONTRA.';
    const w1 = textW(s1, 54, { weight: 650 }), w2 = textW(s2, 54, { weight: 700 }), x0 = W / 2 - (w1 + w2) / 2;
    setFont(54, { weight: 650 }); ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.fillText(s1, x0, 740);
    setFont(54, { weight: 700 }); ctx.fillStyle = C.mint; ctx.fillText(s2, x0 + w1, 740);
    ctx.restore();
  }
  const a4 = easeOutBack(P(t, 13.5, 13.8));
  if (a4 > 0) {
    ctx.save(); ctx.globalAlpha = clamp(a4);
    const bw = 330, bh = 80, y = 800;
    ctx.translate(W / 2, y + bh / 2); ctx.scale(lerp(0.8, 1, a4), lerp(0.8, 1, a4)); ctx.translate(-W / 2, -(y + bh / 2));
    ctx.shadowColor = 'rgba(133,243,223,.55)'; ctx.shadowBlur = 30;
    rrect(W / 2 - bw / 2, y, bw, bh, 40, C.mint); ctx.shadowBlur = 0;
    setFont(34, { weight: 700, ls: 0 }); ctx.textAlign = 'center'; ctx.fillStyle = C.bg; ctx.fillText('lendly.fun', W / 2, y + 53);
    ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = P(t, 13.9, 14.2) * 0.85; setFont(18, { weight: 700, ls: 4 }); ctx.textAlign = 'center'; ctx.fillStyle = C.muted;
  ctx.fillText('$LEND  ·  LOANS ON ELYSIUM  ·  MISS THE REPAY WINDOW AND THE LENDER CAN COLLECT THE COLLATERAL', W / 2, 1030); ctx.restore();
}
// ------------------------------------------------------------------ frame
const SLAMS = HEADS.flatMap(h => h.lines.map(l => +(h.t0 + l[1]).toFixed(2))).concat([0.6, 0.85, 1.26, 1.6, 4.9, 5.4, 5.9, 7.05, 7.55, 9.5, 11.55, 12.5, 12.75]);
const IMPACTS = [1.26, 9.5, 12.5];
function render(t) {
  t = clamp(t, 0, DUR - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.filter = 'none';
  const hold = t > 14.6, ss = Math.min(t, 14.6);
  const drift = 1.012 + 0.01 * Math.sin(ss * 0.7);
  const punch = 1 + 0.03 * env(t, SLAMS, 10);
  const shake = 8 * env(t, SLAMS, 15) + 16 * env(t, IMPACTS, 10);
  ctx.save();
  ctx.translate(W / 2 + (hold ? 0 : Math.sin(ss * 0.5) * 8 + (hash(t * 133) - .5) * 2 * shake), H / 2 + (hold ? 0 : Math.cos(ss * 0.4) * 6 + (hash(t * 171) - .5) * 2 * shake));
  ctx.scale(hold ? 1 : drift * punch, hold ? 1 : drift * punch);
  ctx.translate(-W / 2, -H / 2);
  if (t < 2.2) sIntro(t);
  else if (t < 4.5) sBorrow(t);
  else if (t < 7.0) sLTV(t);
  else if (t < 8.75) sCost(t);
  else if (t < 10.5) sFund(t);
  else if (t < 12.5) sRepay(t);
  else sEnd(t);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  headline(t);
  const fl = Math.max(0.15 * env(t, SLAMS, 14), 0.3 * env(t, [1.26, 12.5], 10));
  if (fl > 0.01) { ctx.fillStyle = `rgba(230,255,250,${fl})`; ctx.fillRect(0, 0, W, H); }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.04; ctx.globalCompositeOperation = 'overlay';
  const fr = Math.floor(ss * 30), ox = Math.floor(hash(fr) * 256), oy = Math.floor(hash(fr + 0.5) * 256);
  for (let x = -ox; x < W; x += 256) for (let y = -oy; y < H; y += 256) ctx.drawImage(GRAIN, x, y);
  ctx.restore();
}

