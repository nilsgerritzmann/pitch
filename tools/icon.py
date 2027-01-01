# Zeichnet das Logo (Horizont: Licht hinter einer dunklen Welle) und schreibt docs/icons/.
# Aufruf: python3 tools/icon.py, danach python3 build.py. Braucht numpy und pillow.
import pathlib
import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / 'docs' / 'icons'
lin = lambda h: np.array([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])
DEEP, PINK, SHINE = lin('#3415c9'), lin('#f07ad8'), lin('#fff1fb')  # Palette "daemmer" aus app.js
gauss = lambda x, w: np.exp(-(x / w) ** 2)
fall = lambda x, w: np.exp(-np.maximum(x, 0) / w)
wave = lambda x: .655 - .20 * gauss(x - .5, .27)


def render(size, thick=1.0, oversample=3):
    """thick macht die Lichtkante in kleinen Größen breiter, damit sie sichtbar bleibt."""
    n = size * oversample
    y, x = (np.mgrid[0:n, 0:n] + .5) / n
    d = wave(x) - y  # > 0: über der Welle
    edge = d / np.sqrt(1 + ((wave(x + 1e-3) - wave(x - 1e-3)) / 2e-3) ** 2)
    c = (fall(d, .17) * (.1 + .9 * gauss(x - .5, .27)))[..., None] * DEEP
    c += (fall(d, .06) * gauss(x - .5, .2))[..., None] * PINK * .5
    rim = gauss(edge - .005 * thick, .02 * thick)[..., None] * PINK * .75 + gauss(edge - .004 * thick, .0085 * thick)[..., None] * SHINE * 1.5
    c += rim * (.16 + .84 * gauss(x - .5, .22))[..., None]
    c = c / (1 + np.exp(-(edge + .006) / .003))[..., None] + .001
    c = (c / (1 + c * .35)) ** (1 / 2.2)
    c += (np.random.default_rng(1).random((n, n)) - .5)[..., None] * .012  # gegen Streifen im Verlauf
    return Image.fromarray((np.clip(c, 0, 1) * 255).round().astype('uint8')).resize((size, size), Image.LANCZOS)


if __name__ == '__main__':
    for size, thick in ((512, 1.15), (192, 1.35), (180, 1.35), (32, 2.4)):
        render(size, thick).save(OUT / f'{size}.png', optimize=True)
