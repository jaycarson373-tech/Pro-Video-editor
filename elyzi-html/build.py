# Inlines the font and the pyramid artwork into src.html -> elyzi-promo.html (one self-contained file).
import base64, pathlib
here = pathlib.Path(__file__).parent
src = (here / 'src.html').read_text()
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
(here / 'elyzi-promo.html').write_text(src.replace('__MANROPE__', b64('assets/Manrope.woff2')).replace('__PYRAMID__', b64('assets/pyramid.jpg')))
