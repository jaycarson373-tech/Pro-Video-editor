# IEO Pad looping GIF in the brand's tweet style: glossy mint tiles glowing out of black,
# Geist headlines with a mint accent word, footer "IEO Pad · ieopad.fun".
#   python3 tiles.py  ->  ieopad.gif (+ ieopad.mp4)
import numpy as np, subprocess, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 800, 450, 12
SLIDES = [  # (white part, mint part, white part), sub lines
    (('In ', 'before', ' it trades.'), ["Commit to a token's book before the token exists.", 'When it fills, it launches — and you already hold it.']),
    (('Watch it ', 'fill', '.'), ['Every book, new, closing and launched — live.', 'Commit straight from the row.']),
    (('No ', 'snipers', '.'), ["The whole book is the launch's first buy,", 'in the same transaction. Nothing trades ahead of it.']),
]
SEG = 2.6                       # seconds per slide
T = SEG * len(SLIDES); N = int(round(T * FPS))
BG = np.array([15, 17, 18], np.float32)
MINT = np.array([95, 235, 190], np.float32)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
xn, yn = (xx - W / 2) / H, (yy - H / 2) / H

def tile_field(ph):
    """Plane coords under a tilted, rotated perspective; returns height field of rounded cushion tiles."""
    k = 0.42                                  # perspective strength (far = top)
    den = 1 + k * (-yn + 0.5)
    px, py = xn / den, (yn + 0.15) / den
    a = np.deg2rad(38)
    u = px * np.cos(a) - py * np.sin(a)
    v = px * np.sin(a) + py * np.cos(a)
    size = 0.36
    u = u / size + ph                         # drift one full tile per loop -> seamless
    v = v / size + ph * 0.5 * 0
    fu, fv = u - np.floor(u) - 0.5, v - np.floor(v) - 0.5
    p = 7.0
    r = (np.abs(fu) ** p + np.abs(fv) ** p) ** (1 / p)
    e = 0.5 - r                               # distance to tile edge
    groove, bevel = 0.03, 0.11
    t = np.clip((e - groove) / bevel, 0, 1)
    h = t * t * (3 - 2 * t) + 0.25 * (1 - (fu * fu + fv * fv) * 2) * (e > groove)
    return h, den, (np.floor(u), np.floor(v))

def light_mask(ph):
    """Where the tiles glow: pools in the corners that breathe and slide, dark behind the text."""
    th = 2 * np.pi * ph
    pools = [(-0.55 + 0.06 * np.sin(th), 0.40, 0.22, 1.0), (0.80, 0.34 + 0.05 * np.cos(th), 0.26, 1.0),
             (0.78 + 0.05 * np.sin(th + 1), -0.40, 0.17, 0.7), (-0.9, -0.36, 0.12, 0.3)]
    m = np.zeros_like(xn)
    for cx, cy, s, g in pools:
        m += g * np.exp(-(((xn - cx) ** 2 + (yn - cy) ** 2) / (2 * s * s)))
    # a light sweep travelling across the field
    sweep = np.exp(-((xn * 0.8 + yn * 0.6 - lerp(-1.6, 1.6, ph)) ** 2) / 0.02)
    m += 0.25 * sweep * m
    # keep the headline area quiet
    m *= 1 - 0.95 * np.exp(-((xn / 0.8) ** 2 + ((yn + 0.06) / 0.36) ** 2))
    return np.clip(m, 0, 1.4)

def lerp(a, b, u): return a + (b - a) * u

def render_bg(ph):
    h, den, cell = tile_field(ph)
    gy, gx = np.gradient(h * 9.0)
    nz = 1.0 / np.sqrt(gx * gx + gy * gy + 1)
    nx, ny = -gx * nz, -gy * nz
    L = np.array([-0.45, -0.6, 0.66]); L = L / np.linalg.norm(L)
    diff = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    Hv = L + np.array([0, 0, 1]); Hv = Hv / np.linalg.norm(Hv)
    spec = np.clip(nx * Hv[0] + ny * Hv[1] + nz * Hv[2], 0, 1) ** 40
    rim = np.clip(1 - nz, 0, 1) ** 0.8          # bevels catch the glow
    m = light_mask(ph)
    # per-tile brightness variation (some tiles lit more than others), stable across the loop
    cu, cv = cell
    var = 0.75 + 0.25 * np.sin(cu * 12.9898 + cv * 78.233) ** 2
    face = (h > 0.02).astype(np.float32)
    col = (MINT[None, None] * (0.05 + 0.32 * diff[..., None] ** 2 + 1.25 * rim[..., None]) * var[..., None]
           + np.array([210, 255, 238]) * spec[..., None] * 0.9) * face[..., None]
    col = col * m[..., None]
    # inner glow bleeding through the grooves
    img = BG + col
    blur = np.asarray(Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))).astype(np.float32)
    img = img + blur * 0.7
    return img

# ---------- typography
F_H = ImageFont.truetype('geist-500.ttf', 62)
F_S = ImageFont.truetype('geist-400.ttf', 19)
F_B = ImageFont.truetype('geist-500.ttf', 16)
F_M = ImageFont.truetype('geistmono-400.ttf', 15)
def tw(d, s, f): b = d.textbbox((0, 0), s, font=f); return b[2] - b[0]

src = Image.open('/tmp/claude-0/-home-user-Pro-Video-editor/9285f666-c0f9-58df-b440-0a62c87f17db/images/9.png').convert('RGB')
LOGO = src.crop((235, 248, 255, 268)).resize((22, 22), Image.LANCZOS)

def text_layer(i):
    """RGBA text for slide i (rendered once)."""
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    parts, subs = SLIDES[i]
    total = sum(tw(d, p, F_H) for p in parts)
    x = (W - total) / 2; y = 136
    for j, p in enumerate(parts):
        d.text((x, y), p, font=F_H, fill=(170, 242, 216, 255) if j == 1 else (240, 242, 241, 255))
        x += tw(d, p, F_H)
    for k, s in enumerate(subs):
        d.text(((W - tw(d, s, F_S)) / 2, 226 + k * 28), s, font=F_S, fill=(160, 166, 166, 255))
    return lay
TEXT = [text_layer(i) for i in range(len(SLIDES))]

def footer(img):
    d = ImageDraw.Draw(img)
    a, b, c = 'IEO Pad', '  ·  ', 'ieopad.fun'
    wa, wb, wc = tw(d, a, F_B), tw(d, b, F_B), tw(d, c, F_M)
    total = 22 + 9 + wa + wb + wc; x = (W - total) / 2; y = 400
    img.paste(LOGO, (int(x), y - 2)); x += 31
    d.text((x, y), a, font=F_B, fill=(236, 238, 237)); x += wa
    d.text((x, y), b, font=F_B, fill=(110, 116, 116)); x += wb
    d.text((x, y + 1), c, font=F_M, fill=(160, 166, 166))

def ease(u): u = min(1, max(0, u)); return 1 - (1 - u) ** 3

os.makedirs('frames', exist_ok=True)
for f in range(N):
    t = f / FPS; ph = t / T
    bg = render_bg(ph)
    im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert('RGBA')
    i = int(t // SEG); lt = t - i * SEG
    a_in, a_out = ease(lt / 0.45), 1 - ease((lt - (SEG - 0.35)) / 0.35)
    a = min(a_in, a_out); dy = int((1 - a_in) * 14)
    lay = TEXT[i]
    if a > 0:
        al = lay.getchannel('A').point(lambda v: int(v * a))
        l2 = lay.copy(); l2.putalpha(al)
        if dy: l2 = l2.transform(l2.size, Image.AFFINE, (1, 0, 0, 0, 1, -dy))
        im.alpha_composite(l2)
    im = im.convert('RGB'); footer(im)
    im.save(f'frames/f{f:03d}.png')
    print(f, end=' ', flush=True)
print()
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-framerate', str(FPS), '-i', 'frames/f%03d.png',
                '-vf', 'split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a', '-loop', '0', 'ieopad.gif'], check=True)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-stream_loop', '2', '-framerate', str(FPS), '-i', 'frames/f%03d.png',
                '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-r', '30', 'ieopad.mp4'], check=True)
print(os.path.getsize('ieopad.gif'))
