# Inlines the font and the pyramid artwork -> elyzi-promo.html (9:16) and elyzi-promo-16x9.html (16:9).
import base64, pathlib
here = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
font, pyr = b64('assets/Manrope.woff2'), b64('assets/pyramid.jpg')
for src, out in (('src.html', 'elyzi-promo.html'), ('src-16x9.html', 'elyzi-promo-16x9.html')):
    (here / out).write_text((here / src).read_text().replace('__MANROPE__', font).replace('__PYRAMID__', pyr))
