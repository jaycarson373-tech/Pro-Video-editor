# Inlines the font and brand images into src.html -> lendly-promo.html (one self-contained file).
import base64, pathlib
here = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
s = (here / 'src.html').read_text()
for k, f in (('__FIGTREE__', 'assets/figtree.woff2'), ('__COL__', 'assets/coliseum.jpg'), ('__MONTRA__', 'assets/MONTRA.png'), ('__HYPE__', 'assets/HYPE.svg')):
    s = s.replace(k, b64(f))
(here / 'lendly-promo.html').write_text(s)
