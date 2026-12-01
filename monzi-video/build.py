# Inlines fonts and images into src.html -> monzi-promo.html (one self-contained file).
import base64, pathlib
here = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
s = (here / 'src.html').read_text()
for k, f in (('__SANS_REG__', 'assets/dm-sans-regular.ttf'), ('__SANS_BOLD__', 'assets/dm-sans-bold.ttf'), ('__SERIF_IT__', 'assets/serif-italic.woff2'), ('__SERIF__', 'assets/serif.woff2'),
             ('__PLATE__', 'assets/plate.jpg'), ('__EMBLEM__', 'assets/emblem.png'), ('__BFLY__', 'assets/butterfly.png')):
    s = s.replace(k, b64(f))
(here / 'monzi-promo.html').write_text(s)
