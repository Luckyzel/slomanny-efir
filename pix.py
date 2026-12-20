"""Мини-конструктор пиксель-арта: фигуры с авто-подсветкой, тенью и общей чёрной обводкой."""
import numpy as np
from PIL import Image, ImageDraw

OUTLINE = (11, 9, 18)


def hx(c):
    if isinstance(c, tuple):
        return c
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def lighten(c, k=0.28):
    r, g, b = hx(c)
    return (int(r + (255 - r) * k), int(g + (255 - g) * k), int(b + (255 - b) * k))


def darken(c, k=0.34):
    r, g, b = hx(c)
    return (int(r * (1 - k)), int(g * (1 - k)), int(b * (1 - k)))


def mix(a, b, t):
    a, b = hx(a), hx(b)
    return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))


class Sprite:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = np.zeros((h, w, 4), np.uint8)

    # ---- маски
    def _mask_rect(self, x0, y0, x1, y1):
        m = np.zeros((self.h, self.w), bool)
        m[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = True
        return m

    def _mask_ell(self, cx, cy, rx, ry):
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        return ((xx + 0.5 - cx) / rx) ** 2 + ((yy + 0.5 - cy) / ry) ** 2 <= 1.0

    def _mask_poly(self, pts):
        im = Image.new('L', (self.w, self.h), 0)
        ImageDraw.Draw(im).polygon([(float(x), float(y)) for x, y in pts], fill=255)
        return np.array(im) > 0

    def _paint(self, m, base, shade=True, hi=None, lo=None, rim=True):
        base = hx(base)
        hi = hx(hi) if hi else lighten(base)
        lo = hx(lo) if lo else darken(base)
        if shade and rim:
            up = np.zeros_like(m); up[1:, 1:] = m[:-1, :-1]       # сосед сверху-слева
            dn = np.zeros_like(m); dn[:-1, :-1] = m[1:, 1:]       # сосед снизу-справа
            lt = np.zeros_like(m); lt[:, 1:] = m[:, :-1]
            rt = np.zeros_like(m); rt[:, :-1] = m[:, 1:]
            hi_m = m & (~up | ~lt) & ~(~dn & ~rt)
            lo_m = m & (~dn | ~rt)
            self.px[m] = (*base, 255)
            self.px[hi_m & ~lo_m] = (*hi, 255)
            self.px[lo_m] = (*lo, 255)
        else:
            self.px[m] = (*base, 255)

    # ---- фигуры
    def rect(self, x0, y0, x1, y1, c, shade=True, **kw):
        self._paint(self._mask_rect(x0, y0, x1, y1), c, shade, **kw)

    def ell(self, cx, cy, rx, ry, c, shade=True, **kw):
        self._paint(self._mask_ell(cx, cy, rx, ry), c, shade, **kw)

    def poly(self, pts, c, shade=True, **kw):
        self._paint(self._mask_poly(pts), c, shade, **kw)

    def dot(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[int(y), int(x)] = (*hx(c), 255)

    def hline(self, x0, x1, y, c):
        for x in range(x0, x1):
            self.dot(x, y, c)

    def vline(self, x, y0, y1, c):
        for y in range(y0, y1):
            self.dot(x, y, c)

    def fill_rect(self, x0, y0, x1, y1, c):
        self.rect(x0, y0, x1, y1, c, shade=False)

    def inset(self, x0, y0, x1, y1, c, only_on_opaque=True):
        """Красит детали только там, где уже есть пиксели спрайта."""
        sub = self.px[y0:y1, x0:x1]
        a = sub[..., 3] > 0
        sub[a] = (*hx(c), 255)

    def outline(self, color=OUTLINE):
        a = self.px[..., 3] > 0
        n = np.zeros_like(a)
        n[1:, :] |= a[:-1, :]
        n[:-1, :] |= a[1:, :]
        n[:, 1:] |= a[:, :-1]
        n[:, :-1] |= a[:, 1:]
        edge = n & ~a
        self.px[edge] = (*color, 255)
        return self

    def image(self):
        return Image.fromarray(self.px, 'RGBA')

    def crop_content(self, pad=0):
        im = self.image()
        bb = im.getbbox()
        return im.crop(bb), bb

    def flip(self):
        s = Sprite(self.w, self.h)
        s.px = self.px[:, ::-1].copy()
        return s
