# Seamless looping fire GIF: the IEO PAD wordmark burning. python3 fire.py -> ieopad-fire.gif
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S, N = 720, 48                     # size, frames per loop (at 24 fps = 2s)
rng = np.random.default_rng(7)
def pnoise(h, w, beta):            # periodic (tileable) noise via a random spectrum
    fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.fftfreq(w)[None, :]
    f = np.sqrt(fx**2 + fy**2); f[0, 0] = 1
    spec = (rng.normal(size=(h, w)) + 1j * rng.normal(size=(h, w))) / f**beta
    spec[0, 0] = 0
    n = np.real(np.fft.ifft2(spec)); n = (n - n.mean()) / n.std()
    return n
TH = S                              # noise tile height = one loop of scroll
n1 = pnoise(TH, S, 1.55); n2 = pnoise(TH, S, 1.9); wx = pnoise(TH, S, 1.9); wy = pnoise(TH, S, 1.9)

# wordmark
font = ImageFont.truetype('Unbounded.woff2', 138)
try: font.set_variation_by_axes([900])
except Exception: pass
txt = 'IEO PAD'
m = Image.new('L', (S, S), 0); d = ImageDraw.Draw(m)
bb = d.textbbox((0, 0), txt, font=font); tw, th = bb[2] - bb[0], bb[3] - bb[1]
scale = min(1, (S - 70) / tw)
if scale < 1:
    font = ImageFont.truetype('Unbounded.woff2', int(138 * scale))
    try: font.set_variation_by_axes([900])
    except Exception: pass
    bb = d.textbbox((0, 0), txt, font=font); tw, th = bb[2] - bb[0], bb[3] - bb[1]
TY = 430
d.text(((S - tw) / 2 - bb[0], TY - bb[1]), txt, font=font, fill=255)
mask = np.asarray(m).astype(np.float32) / 255
top, bot = TY, TY + th
# fuel: letters + a burning floor under them
fuel = np.asarray(m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(8))).astype(np.float32) / 255
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
floor = np.exp(-((yy - (bot + 34)) / 22) ** 2) * np.clip(1 - np.abs(xx - S / 2) / (tw * 0.62), 0, 1) ** 0.6
fuel = np.maximum(fuel, floor * 0.9)
# smear the fuel upward: flames rise from every lit pixel
src = fuel.copy(); acc = fuel.copy()
for k in range(1, 300, 3):
    sh = np.zeros_like(src); sh[:-k] = src[k:]
    acc = np.maximum(acc, sh * np.exp(-k / 200))
rise = Image.fromarray((acc * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10))
rise = np.asarray(rise).astype(np.float32) / 255

def sample(n, x, y):               # bilinear sample a periodic field
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0
    h, w = n.shape
    a = n[y0 % h, x0 % w]; b = n[y0 % h, (x0 + 1) % w]; c = n[(y0 + 1) % h, x0 % w]; e = n[(y0 + 1) % h, (x0 + 1) % w]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + e * fx) * fy

# colour ramp: black -> ember red -> orange -> gold -> white-hot
stops = np.array([[0, 0, 0, 0], [0.18, 40, 4, 2], [0.36, 150, 20, 4], [0.55, 236, 82, 10], [0.72, 255, 160, 30], [0.88, 255, 222, 110], [1.0, 255, 250, 225]], np.float32)
def ramp(v):
    v = np.clip(v, 0, 1); out = np.zeros(v.shape + (3,), np.float32)
    for i in range(len(stops) - 1):
        a, b = stops[i], stops[i + 1]; sel = (v >= a[0]) & (v <= b[0]); u = ((v - a[0]) / (b[0] - a[0]))[..., None]
        out[sel] = (a[1:] * (1 - u) + b[1:] * u)[sel]
    return out

# sparks: fixed set, each rises one or more whole loops so the GIF loops cleanly
NS = 70
sp_x = rng.uniform(S / 2 - tw / 2, S / 2 + tw / 2, NS); sp_ph = rng.uniform(0, 1, NS); sp_loops = rng.integers(1, 3, NS)
sp_amp = rng.uniform(8, 30, NS); sp_r = rng.uniform(1.2, 2.8, NS)

text_hot = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
edge = np.asarray(m.filter(ImageFilter.GaussianBlur(5))).astype(np.float32) / 255
outline = np.asarray(m.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32) / 255
gy = np.clip((yy - top) / max(1, th), 0, 1)[..., None]
face = np.array([255, 246, 200]) * (1 - gy) ** 1.5 + np.array([255, 170, 40]) * (1 - (1 - gy) ** 1.5)
face = face * (1 - gy * 0.15)
frames = []
for f in range(N):
    ph = f / N
    sy = yy + ph * TH * 2                      # scroll up two tiles per loop (seamless)
    warp_x = sample(wx, xx, yy + ph * TH) * 14
    warp_y = sample(wy, xx, yy + ph * TH) * 10
    a = sample(n1, xx * 1.6 + warp_x * 1.6, sy * 0.55 + warp_y)
    b = sample(n2, xx * 2.4 + 50, (yy + ph * TH) * 0.7 + warp_y)
    turb = 0.6 * a + 0.4 * b
    heat = rise * (0.8 + 0.5 * turb)
    # thin the flames out as they climb and lick into tongues
    height = np.clip((top + 20 - yy) / 400, 0, 1)
    heat = heat - height * (0.62 + 0.3 * turb) - 0.1
    heat = np.clip(heat * 1.45, 0, 1) ** 1.15
    img = ramp(heat)
    # glow / bloom
    glow = np.asarray(Image.fromarray(img.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))).astype(np.float32)
    img = img + glow * 0.35
    # sparks, added (light only)
    spk = Image.new('RGB', (S, S)); dd = ImageDraw.Draw(spk)
    for i in range(NS):
        u = (sp_ph[i] + ph * sp_loops[i]) % 1
        y = bot + 10 - u * 560; x = sp_x[i] + np.sin(u * 7 + i) * sp_amp[i]
        al = min(1, np.sin(np.pi * u) * (1 - u) * 2.2)
        if al <= 0.02: continue
        r = sp_r[i] * (1 - u * 0.5); c = np.array([255, 200 - 90 * u, 80 - 60 * u])
        dd.ellipse((x - r * 2.6, y - r * 2.6, x + r * 2.6, y + r * 2.6), fill=tuple(int(v) for v in c * al * 0.25))
        dd.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(v) for v in c * al))
    img = img + np.asarray(spk.filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32)
    # the letters: molten gold face, dark charred outline, glowing rim
    k = text_hot[..., None]
    img = img * (1 - outline[..., None]) + np.array([14, 6, 4]) * outline[..., None]
    shimmer = 0.92 + 0.08 * sample(n2, xx * 3, yy + ph * TH * 2)[..., None]
    img = img * (1 - k) + face * shimmer * k
    im = Image.fromarray(img.clip(0, 255).astype(np.uint8))
    frames.append(im)
    print(f, end=' ', flush=True)
print()
frames[0].save('preview0.png'); frames[N // 2].save('preview1.png')
# palette from several frames, then dither-free for clean flames
import subprocess, os
os.makedirs('frames', exist_ok=True)
for i, fr in enumerate(frames): fr.save(f'frames/f{i:03d}.png')
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-framerate', '24', '-i', 'frames/f%03d.png',
  '-vf', 'split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a', '-loop', '0', 'ieopad-fire.gif'], check=True)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-stream_loop', '4', '-framerate', '24', '-i', 'frames/f%03d.png',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', 'ieopad-fire.mp4'], check=True)
print(os.path.getsize('ieopad-fire.gif'))
