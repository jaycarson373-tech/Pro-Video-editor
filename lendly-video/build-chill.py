# src-chill.html -> lendly-chill.html (self-contained)
import base64, pathlib
here = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
s = (here / 'src-chill.html').read_text()
for k, f in (('__FIGTREE__', 'assets/figtree.woff2'), ('__COL__', 'assets/coliseum.jpg'), ('__MONTRA__', 'assets/MONTRA.png'), ('__HYPE__', 'assets/HYPE.svg'), ('__ICE__', 'assets/ICE.png'), ('__KNTQ__', 'assets/KNTQ.png')):
    s = s.replace(k, b64(f))
(here / 'lendly-chill.html').write_text(s)
