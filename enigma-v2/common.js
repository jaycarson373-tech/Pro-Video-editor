// Shared timing + the Web Audio soundtrack (offline-rendered for export).
const W = 1920, H = 1080, DUR = 19.5;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = x => { x = clamp(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function env(t, times, d) { let v = 0; for (const s of times) if (t >= s) v = Math.max(v, Math.exp(-(t - s) * d)); return v; }
const KEYS = [];
{ let t = 0.32, i = 0; while (t < 4.0) { KEYS.push(t); t += 0.2 + hash(i++ * 3.1) * 0.13; } }
const KEYS_FAST = []; { let t = 5.5, i = 0; while (t < 8.0) { KEYS_FAST.push(t); t += lerp(0.12, 0.045, P(t, 5.5, 8)) * (0.7 + hash(i++ + 50) * 0.6); } }
function pressesBefore(t) { let n = 0; for (const k of KEYS) if (k <= t) n++; return n; }
function lampOf(i) { return Math.floor(hash(i * 7.7 + 1) * 26); }
const CUTS = [[4.0, 'pencil'], [4.9, 'strips'], [5.8, 'dial'], [6.6, 'lamps'], [7.4, 'paper'], [8.0, null]];
const TITLE = 'CRACK THE ENIGMA', T_TITLE = 15.6, T_WIN = 17.3, T_URL = 18.5, URL = 'CrackTheEnigma.xyz';
const titleLock = i => T_TITLE + 0.12 + i * 0.055 + hash(i * 4.7) * 0.05;
function buildAudio(ac, out, t0) {
  const sr = ac.sampleRate, at = s => t0 + s;
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const nbuf = d => { const b = ac.createBuffer(1, Math.ceil(d * sr), sr), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = rnd() * 2 - 1; return b; };
  const NB = nbuf(2);
  const master = ac.createGain(); master.gain.value = 0.85;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; master.connect(comp); comp.connect(out);
  const len = sr * 3, ir = ac.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3); }
  const verb = ac.createConvolver(); verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.3; verb.connect(vg); vg.connect(master);
  const send = (n, a) => { const g = ac.createGain(); g.gain.value = a; n.connect(g); g.connect(verb); };
  const burst = (s, d, type, f, q, v, dest = master) => { const n = ac.createBufferSource(); n.buffer = NB; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(v, at(s)); g.gain.exponentialRampToValueAtTime(0.0001, at(s + d)); n.connect(fl); fl.connect(g); g.connect(dest); n.start(at(s), rnd()); n.stop(at(s + d + 0.02)); return g; };
  const tone = (s, d, f, v, type = 'sine', f2) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at(s)); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at(s + d));
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at(s)); g.gain.exponentialRampToValueAtTime(v, at(s + 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, at(s + d)); o.connect(g); g.connect(master); o.start(at(s)); o.stop(at(s + d + 0.02)); return g; };
  const rotorClick = (s, v = 1) => { burst(s, 0.03, 'bandpass', 3800, 7, 0.35 * v); burst(s + 0.012, 0.025, 'bandpass', 2400, 9, 0.22 * v); tone(s, 0.05, 210, 0.18 * v); };
  const typeKey = (s, v = 1) => { burst(s, 0.07, 'lowpass', 700, 0.8, 0.5 * v); const g = burst(s + 0.004, 0.05, 'bandpass', 2600, 3, 0.3 * v); send(g, 0.4); tone(s, 0.06, 120, 0.2 * v); };
  // low rising drone, 0 -> 12.6
  const dr = ac.createGain(); dr.gain.setValueAtTime(0.0001, at(0)); dr.gain.exponentialRampToValueAtTime(0.18, at(2)); dr.gain.linearRampToValueAtTime(0.32, at(12.6)); dr.gain.setValueAtTime(0.32, at(13.1)); dr.gain.exponentialRampToValueAtTime(0.0001, at(13.6));
  const dlp = ac.createBiquadFilter(); dlp.type = 'lowpass'; dlp.Q.value = 3; dlp.frequency.setValueAtTime(110, at(0)); dlp.frequency.exponentialRampToValueAtTime(260, at(8)); dlp.frequency.exponentialRampToValueAtTime(900, at(12.6));
  dr.connect(dlp); dlp.connect(master); send(dlp, 0.3);
  [[36.7, 'sawtooth'], [36.9, 'sawtooth'], [55, 'sawtooth'], [73.4, 'triangle']].forEach(([f, ty], i) => { const o = ac.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f, at(0)); o.frequency.linearRampToValueAtTime(f * Math.pow(2, 2 / 12), at(12.6)); const g = ac.createGain(); g.gain.value = 0.3; o.connect(g); g.connect(dr); o.start(at(0)); o.stop(at(13.7)); });
  // 0-4: keys, rotor clicks, the tape
  KEYS.forEach((k, i) => { typeKey(k, 0.8); rotorClick(k + 0.03, 0.9); if (i === 5 || i === 11 || i === 12) rotorClick(k + 0.07, 1.2); });
  // 4-8: cuts — pencil scratch, paper strips, radio static, lamps flashing faster
  const scratch = (s, d) => { const n = ac.createBufferSource(); n.buffer = NB; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 1.4; const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at(s)); g.gain.linearRampToValueAtTime(0.16, at(s + 0.04)); g.gain.setValueAtTime(0.16, at(s + d - 0.05)); g.gain.linearRampToValueAtTime(0.0001, at(s + d)); n.connect(f); f.connect(g); g.connect(master); n.start(at(s)); n.stop(at(s + d + 0.02)); };
  const slide = (s, d) => { const n = ac.createBufferSource(); n.buffer = NB; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, at(s)); f.frequency.linearRampToValueAtTime(1800, at(s + d)); f.Q.value = 0.8; const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at(s)); g.gain.linearRampToValueAtTime(0.14, at(s + 0.06)); g.gain.linearRampToValueAtTime(0.0001, at(s + d)); n.connect(f); f.connect(g); g.connect(master); n.start(at(s)); n.stop(at(s + d + 0.02)); };
  const radio = (s, d) => { const n = ac.createBufferSource(); n.buffer = NB; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.setValueAtTime(1200, at(s)); f.frequency.linearRampToValueAtTime(3000, at(s + d));
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at(s)); g.gain.linearRampToValueAtTime(0.22, at(s + 0.02)); g.gain.setValueAtTime(0.22, at(s + d - 0.03)); g.gain.linearRampToValueAtTime(0.0001, at(s + d)); n.connect(f); f.connect(g); g.connect(master); n.start(at(s)); n.stop(at(s + d + 0.02));
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(900, at(s)); o.frequency.exponentialRampToValueAtTime(2600, at(s + d)); const og = ac.createGain(); og.gain.setValueAtTime(0.03, at(s)); og.gain.linearRampToValueAtTime(0.0001, at(s + d)); o.connect(og); og.connect(master); o.start(at(s)); o.stop(at(s + d)); };
  CUTS.forEach(([s, fn], i) => { if (!fn) return; const d = CUTS[i + 1][0] - s; burst(s, 0.05, 'lowpass', 400, 1, 0.3);
    if (fn === 'pencil') scratch(s, Math.min(0.5, d)); else if (fn === 'strips') slide(s, d); else if (fn === 'dial') radio(s, d); });
  KEYS_FAST.forEach((k, i) => { if (CUTS.some(([s, fn], j) => fn === 'lamps' && k >= s && k < CUTS[j + 1][0])) { typeKey(k, 0.6); rotorClick(k + 0.02, 0.7); } else rotorClick(k, 0.35); });
  // 8: hard transition
  tone(8.0, 1.6, 70, 0.9, 'sine', 28); burst(8.0, 0.6, 'lowpass', 1800, 0.7, 0.5);
  // lattice: cold shimmer + data ticks
  [880, 1320, 1975].forEach((f, i) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at(8.2)); g.gain.linearRampToValueAtTime(0.015, at(9)); g.gain.linearRampToValueAtTime(0.0001, at(12)); o.connect(g); g.connect(master); send(g, 0.8); o.start(at(8.2)); o.stop(at(12.05)); });
  for (let s = 8.3; s < 11.9; s += 0.11) if (hash(s * 9) > 0.45) burst(s, 0.015, 'highpass', 6000, 1, 0.05);
  // the chip: a cold electric whine, the blade, failure
  { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(400, at(9.3)); o.frequency.exponentialRampToValueAtTime(1500, at(10.3)); o.frequency.setValueAtTime(1500, at(10.95)); o.frequency.exponentialRampToValueAtTime(180, at(11.6));
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 2; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at(9.3)); g.gain.linearRampToValueAtTime(0.06, at(10.25)); g.gain.linearRampToValueAtTime(0.1, at(10.95)); g.gain.linearRampToValueAtTime(0.0001, at(11.7));
    o.connect(f); f.connect(g); g.connect(master); send(g, 0.5); o.start(at(9.3)); o.stop(at(11.75)); }
  burst(10.25, 0.5, 'highpass', 2500, 0.7, 0.35); tone(10.25, 0.4, 2400, 0.08, 'square', 600);
  for (let i = 0; i < 8; i++) burst(10.95 + i * 0.05, 0.03, 'bandpass', 3000 + hash(i) * 3000, 4, 0.18);   // glitching out
  tone(11.2, 1.4, 55, 0.7, 'sine', 40);                                                                   // the lattice holds
  // 12-15: every lamp at once, dark, the lock
  burst(12.62, 0.12, 'lowpass', 900, 1, 0.5); tone(12.65, 0.6, 110, 0.3, 'triangle', 90);
  { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 100; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at(12.65)); g.gain.linearRampToValueAtTime(0.1, at(12.75)); g.gain.setValueAtTime(0.1, at(13.08)); g.gain.exponentialRampToValueAtTime(0.0001, at(13.25)); o.connect(f); f.connect(g); g.connect(master); o.start(at(12.65)); o.stop(at(13.3)); }
  burst(13.1, 0.2, 'lowpass', 500, 1, 0.35);
  // the heavy lock-click
  const L = 14.4;
  burst(L - 0.12, 0.05, 'bandpass', 1800, 5, 0.25);
  tone(L, 1.2, 62, 1.0, 'sine', 38); burst(L, 0.09, 'lowpass', 1200, 0.8, 0.8);
  [[820, 0.6], [1290, 0.45], [2130, 0.3], [3440, 0.18]].forEach(([f, d]) => { const g = tone(L + 0.004, d, f, 0.09, 'sine'); send(g, 0.9); });
  const cg = burst(L + 0.003, 0.03, 'bandpass', 4200, 6, 0.6); send(cg, 1);
  // end cards: a warm pad under the title, rotor ticks as letters lock, a heavy hit on the prize, keys on the site
  { const pg = ac.createGain(); pg.gain.setValueAtTime(0.0001, at(15.4)); pg.gain.exponentialRampToValueAtTime(0.09, at(16.4)); pg.gain.setValueAtTime(0.09, at(18.6)); pg.gain.exponentialRampToValueAtTime(0.0001, at(19.45));
    const pl = ac.createBiquadFilter(); pl.type = 'lowpass'; pl.frequency.value = 700; pg.connect(pl); pl.connect(master); send(pl, 0.5);
    [55, 82.4, 110, 164.8].forEach((f, i) => { const o = ac.createOscillator(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f * (1 + (i - 1.5) * 0.002); const g = ac.createGain(); g.gain.value = 0.25; o.connect(g); g.connect(pg); o.start(at(15.4)); o.stop(at(19.5)); }); }
  [...TITLE].forEach((c, i) => { if (c !== ' ') rotorClick(titleLock(i), 0.55); });
  tone(T_WIN, 1.8, 58, 0.9, 'sine', 34); burst(T_WIN, 0.3, 'lowpass', 900, 0.8, 0.6); { const g = burst(T_WIN, 0.6, 'bandpass', 1500, 1.5, 0.12); send(g, 1); }
  [...URL].forEach((c, i) => typeKey(T_URL + i * 0.045, 0.45));
  tone(T_URL + URL.length * 0.045 + 0.1, 0.25, 1320, 0.05, 'sine');
}
async function renderAudioWav() {
  const oac = new OfflineAudioContext(2, 48000 * DUR, 48000);
  buildAudio(oac, oac.destination, 0);
  const buf = await oac.startRendering();
  const n = buf.length, ch = [buf.getChannelData(0), buf.getChannelData(1)];
  const view = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); view.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, 48000, true); view.setUint32(28, 48000 * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true); w(36, 'data'); view.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < 2; c++, o += 2) view.setInt16(o, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true);
  let bin = ''; const bytes = new Uint8Array(view.buffer); for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

