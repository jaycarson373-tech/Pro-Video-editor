# Inlines the typewriter font and the logo into src.html -> enigma-teaser.html
import base64, pathlib
here = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
s = (here / 'src.html').read_text()
for k, f in (('__TYPE__', 'assets/typewriter.woff2'), ('__LOGO__', 'assets/logo.jpg')):
    s = s.replace(k, b64(f))
(here / 'enigma-teaser.html').write_text(s)
