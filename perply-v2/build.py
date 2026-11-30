# Inlines fonts and the logo into src.html -> perply-promo.html (one self-contained file).
import base64, pathlib
here = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
s = (here / 'src.html').read_text()
for k, f in (('__DMSANS_REG__', 'assets/dm-sans-regular.ttf'), ('__DMSANS_BOLD__', 'assets/dm-sans-bold.ttf'), ('__SERIF__', 'assets/Gelasio-Italic.woff2'), ('__LOGO__', 'assets/logo-m.png')):
    s = s.replace(k, b64(f))
(here / 'perply-promo.html').write_text(s)
