"""Новые комнаты, предметы, милота и герои-ЗАГЛУШКИ (простые безликие фигурки с цветом и ярлыком).
Настоящие спрайты Meggy, Toomp и других пользователь пришлёт позже: положить в work/<имя>_sprite.png и work/<имя>_portrait.png."""
from pix import *
from bgs import Canvas, C, frame, exit_arrows, text, FX0, FY0, FX1, FY1, TOP_Y0
import random, math
import numpy as np


# ------------------------------------------------------------------ предметы
def whiteboard():
    s = Sprite(58, 36)
    s.rect(0, 0, 58, 32, '#cfd3e0', hi='#ffffff', lo='#8a8fa8')
    s.rect(3, 3, 55, 29, '#f6f7fb', shade=False)
    for i, c in enumerate(('#e0506a', '#3a7ad8', '#3aa860')):
        s.hline(7, 30 + i * 6, 8 + i * 6, c); s.hline(7, 22 + i * 4, 9 + i * 6, c)
    s.rect(38, 7, 52, 21, '#ffe9a0', shade=False); s.dot(42, 11, '#d05050'); s.dot(48, 11, '#d05050'); s.hline(42, 49, 16, '#d05050')
    s.rect(6, 31, 52, 35, '#8a8fa8', hi='#b0b5c8')
    return s.outline()


def lockers():
    s = Sprite(54, 42)
    for i in range(3):
        x = 1 + i * 17
        s.rect(x, 0, x + 16, 40, '#5b7aa8', hi='#8fb0e0', lo='#34486a')
        s.rect(x + 3, 4, x + 13, 7, '#1e2a40', shade=False); s.hline(x + 3, x + 13, 5, '#34486a')
        s.rect(x + 11, 18, x + 13, 24, '#d9d3b0', shade=False)
    return s.outline()


def wheel(frame=0):
    s = Sprite(76, 76)
    cx = cy = 37.5
    cols = ['#e0506a', '#ffe94a', '#3aa860', '#3a7ad8', '#b46ae0', '#ff9a3a']
    for i in range(12):
        a0 = i / 12 * 2 * math.pi - math.pi / 2 + frame * 0.0
        a1 = (i + 1) / 12 * 2 * math.pi - math.pi / 2
        pts = [(cx, cy)] + [(cx + math.cos(a0 + (a1 - a0) * k / 4) * 34, cy + math.sin(a0 + (a1 - a0) * k / 4) * 34) for k in range(5)]
        c = '#2a2a38' if i % 4 == 3 else cols[i % 6]
        s.poly(pts, c, hi=lighten(c, .35), lo=darken(c, .3))
    s.ell(cx, cy, 6, 6, '#f0f0f8', hi='#ffffff', lo='#9090a8')
    for i in range(12):
        a = (i + .5) / 12 * 2 * math.pi - math.pi / 2
        on = (i + frame) % 2 == 0
        s.dot(int(cx + math.cos(a) * 36.5), int(cy + math.sin(a) * 36.5), '#fff6a0' if on else '#8a7a40')
    s.poly([(cx - 4, 0), (cx + 4, 0), (cx, 9)], '#ffffff', hi='#ffffff', lo='#b0b0c0')
    return s.outline()


def podium():
    s = Sprite(30, 34)
    s.rect(2, 12, 28, 34, '#8a5a3a', hi='#c08a60', lo='#4a2c18')
    s.rect(0, 6, 30, 13, '#c9a24a', hi='#ffe08a', lo='#7a5a1a')
    s.ell(15, 4, 5, 3, '#2a2a38', hi='#555566')
    s.rect(11, 22, 19, 26, '#ffe94a', shade=False)
    return s.outline()


def trophy():
    s = Sprite(20, 26)
    s.poly([(3, 2), (17, 2), (15, 12), (11, 15), (9, 15), (5, 12)], '#ffd84a', hi='#fff2a0', lo='#a07a10')
    s.rect(8, 14, 12, 20, '#ffd84a', hi='#fff2a0', lo='#a07a10'); s.rect(4, 20, 16, 25, '#8a5a3a', hi='#c08a60', lo='#4a2c18')
    s.rect(0, 4, 3, 8, '#ffd84a', shade=False); s.rect(17, 4, 20, 8, '#ffd84a', shade=False)
    return s.outline()


def lamp():
    s = Sprite(18, 34)
    s.rect(7, 12, 10, 30, '#6b7088', hi='#9aa0b8'); s.rect(3, 30, 15, 34, '#4a4e66', hi='#7a8098')
    s.poly([(2, 12), (16, 12), (12, 2), (6, 2)], '#ffe08a', hi='#fff6c0', lo='#c09a30')
    return s.outline()


def toaster(frame=0):
    s = Sprite(26, 18)
    s.rect(1, 5, 25, 17, '#c8ccd8', hi='#f0f2f8', lo='#7a7e92'); s.rect(5, 2, 21, 6, '#2a2a38', shade=False)
    s.rect(20, 10, 23, 13, '#e0506a', shade=False); s.rect(3, 15, 6, 18, '#4a4e66', shade=False); s.rect(20, 15, 23, 18, '#4a4e66', shade=False)
    if frame: s.dot(9, 1, '#8aefff'); s.dot(14, 0, '#b88aef')
    return s.outline()


def monitor(frame=0):
    s = Sprite(28, 28)
    s.rect(1, 1, 27, 22, '#2a2a38', hi='#4a4a60', lo='#14131c'); s.rect(3, 3, 25, 20, '#0a2a3a', shade=False)
    for k in range(4): s.hline(5, 12 + k * 3, 6 + k * 3, '#6ff3ff')
    s.rect(11, 22, 17, 26, '#4a4e66', shade=False); s.rect(7, 26, 21, 28, '#4a4e66', hi='#7a8098')
    return s.outline()


def bugjar(frame=0):
    s = Sprite(16, 22)
    s.rect(2, 6, 14, 22, '#bfe8f0', hi='#ffffff', lo='#6a9aa8'); s.rect(3, 7, 13, 21, '#0c2028', shade=False)
    s.rect(1, 3, 15, 7, '#8a5a3a', hi='#c08a60')
    b = [(7, 13), (9, 15)][frame]
    s.ell(b[0], b[1], 2.2, 1.8, '#8aff6a', hi='#d0ffb0', lo='#3a8a2a'); s.dot(b[0] - 1, b[1] - 1, '#ffffff')
    return s.outline()


def dish():
    s = Sprite(44, 46)
    s.rect(20, 22, 24, 44, '#6b7088', hi='#9aa0b8'); s.rect(12, 42, 32, 46, '#4a4e66', hi='#7a8098')
    s.poly([(2, 6), (40, 2), (36, 24), (10, 28)], '#c8ccd8', hi='#f0f2f8', lo='#7a7e92')
    s.ell(22, 14, 6, 5, '#e0506a', shade=False); s.rect(28, 0, 30, 10, '#6b7088', shade=False)
    return s.outline()


def glitchcube(frame=0):
    s = Sprite(18, 20)
    c = ['#6ff3ff', '#ff5ca8', '#ffe94a'][frame % 3]
    s.poly([(9, 0), (17, 5), (17, 14), (9, 19), (1, 14), (1, 5)], c, hi=lighten(c, .5), lo=darken(c, .4))
    s.dot(5, 6, '#ffffff'); s.hline(4, 14, 11, '#0a0a14')
    return s.outline()


def staticwall(frame=0):
    s = Sprite(56, 70)
    r = np.random.default_rng(frame * 7 + 3)
    n = r.integers(40, 230, (70, 56))
    for y in range(70):
        for x in range(56):
            v = int(n[y, x]); s.px[y, x] = (v, v, min(255, v + 25), 255)
    for y in range(0, 70, 7):
        if (y // 7 + frame) % 3 == 0: s.px[y:y + 2, :, :3] = (255, 92, 168)
    return s.outline()


def tent():
    s = Sprite(46, 36)
    s.poly([(2, 34), (23, 2), (44, 34)], '#7a5ab0', hi='#a888e0', lo='#4a3278')
    s.poly([(18, 34), (23, 16), (28, 34)], '#14102a', shade=False); s.dot(23, 2, '#ff5ca8')
    return s.outline()


# ------------------------------------------------------------------ милота (коллекция плюшей и фигурок)
def _eyes(s, x, y, gap, c='#1a1420'):
    s.dot(x, y, c); s.dot(x + gap, y, c)


def plush_bunny():
    s = Sprite(16, 20)
    s.ell(5, 4, 2, 4.5, '#fff0f4', hi='#ffffff', lo='#d8aab8'); s.ell(11, 4, 2, 4.5, '#fff0f4', hi='#ffffff', lo='#d8aab8')
    s.ell(5, 4, 1, 3, '#ffb0c8', shade=False); s.ell(11, 4, 1, 3, '#ffb0c8', shade=False)
    s.ell(8, 14, 6.5, 5.5, '#fff0f4', hi='#ffffff', lo='#d8aab8'); s.ell(8, 9, 5, 4, '#fff0f4', hi='#ffffff', lo='#d8aab8')
    _eyes(s, 6, 9, 4); s.dot(8, 11, '#ff7a9a'); s.dot(4, 11, '#ffb0c8'); s.dot(12, 11, '#ffb0c8')
    return s.outline()


def fig_cat():
    s = Sprite(16, 20)
    s.poly([(2, 8), (3, 1), (7, 6)], '#ffd9a0', hi='#fff0d0', lo='#c09a60'); s.poly([(14, 8), (13, 1), (9, 6)], '#ffd9a0', hi='#fff0d0', lo='#c09a60')
    s.ell(8, 11, 7, 6, '#ffd9a0', hi='#fff0d0', lo='#c09a60'); s.ell(8, 17, 5, 3, '#ffd9a0', hi='#fff0d0', lo='#c09a60')
    _eyes(s, 5, 10, 5); s.dot(8, 12, '#ff7a9a'); s.hline(3, 5, 12, '#a07a50'); s.hline(11, 13, 12, '#a07a50')
    s.rect(2, 18, 14, 20, '#e0506a', hi='#ff8aa0')
    return s.outline()


def plush_duck():
    s = Sprite(16, 18)
    s.ell(8, 12, 7, 5.5, '#ffe94a', hi='#fff8b0', lo='#c9a500'); s.ell(9, 6, 5, 5, '#ffe94a', hi='#fff8b0', lo='#c9a500')
    s.poly([(12, 7), (16, 8), (12, 10)], '#ff9a3a', hi='#ffc080', lo='#b0601a'); s.dot(9, 5, '#1a1420'); s.dot(5, 12, '#ffd02a')
    return s.outline()


def plush_bear():
    s = Sprite(18, 20)
    s.ell(3.5, 3.5, 2.5, 2.5, '#c8905a', hi='#e8b888', lo='#8a5a30'); s.ell(14.5, 3.5, 2.5, 2.5, '#c8905a', hi='#e8b888', lo='#8a5a30')
    s.ell(9, 8, 6.5, 5.5, '#c8905a', hi='#e8b888', lo='#8a5a30'); s.ell(9, 15, 7, 5, '#c8905a', hi='#e8b888', lo='#8a5a30')
    s.ell(9, 10, 3, 2.2, '#f0d8b8', shade=False); _eyes(s, 6, 7, 5); s.dot(9, 9, '#4a2a18'); s.ell(9, 16, 3, 2.5, '#f0d8b8', shade=False)
    s.rect(7, 12, 11, 13, '#e0506a', shade=False)
    return s.outline()


def fig_penguin():
    s = Sprite(16, 20)
    s.ell(8, 11, 6.5, 8, '#2a3050', hi='#4a5078', lo='#141830'); s.ell(8, 13, 4, 5.5, '#ffffff', shade=False)
    _eyes(s, 5, 7, 5, '#ffffff'); s.dot(5, 7, '#ffffff'); s.poly([(6, 9), (10, 9), (8, 12)], '#ff9a3a', shade=False)
    s.rect(3, 18, 7, 20, '#ff9a3a', shade=False); s.rect(9, 18, 13, 20, '#ff9a3a', shade=False)
    return s.outline()


def plush_star():
    s = Sprite(18, 18)
    c = 9
    s.poly([(c, 0), (c + 3, 6), (17, 7), (12, 11), (14, 17), (c, 14), (4, 17), (6, 11), (1, 7), (c - 3, 6)], '#b8a0ff', hi='#e0d0ff', lo='#7a60c0')
    _eyes(s, 7, 8, 4); s.dot(9, 10, '#ff7a9a'); s.dot(5, 10, '#ffb0e0'); s.dot(13, 10, '#ffb0e0')
    return s.outline()


def plush_frog():
    s = Sprite(18, 16)
    s.ell(9, 10, 8, 5.5, '#7ad86a', hi='#b0ffa0', lo='#3a8a3a'); s.ell(4.5, 4, 3, 3, '#7ad86a', hi='#b0ffa0', lo='#3a8a3a'); s.ell(13.5, 4, 3, 3, '#7ad86a', hi='#b0ffa0', lo='#3a8a3a')
    s.dot(4, 4, '#1a1420'); s.dot(14, 4, '#1a1420'); s.hline(6, 13, 12, '#c04a60'); s.dot(3, 11, '#ffa0b0'); s.dot(15, 11, '#ffa0b0')
    return s.outline()


def mochi():
    s = Sprite(18, 14)
    s.ell(9, 8, 8, 5.5, '#ffffff', hi='#ffffff', lo='#d8d0e8'); s.poly([(5, 3), (9, 0), (13, 3), (9, 5)], '#7ad86a', hi='#b0ffa0', lo='#3a8a3a')
    _eyes(s, 6, 8, 5); s.dot(4, 10, '#ffb0c8'); s.dot(14, 10, '#ffb0c8'); s.dot(8, 10, '#ff7a9a'); s.dot(9, 10, '#ff7a9a')
    return s.outline()


CUTE = [('plush_bunny', plush_bunny), ('fig_cat', fig_cat), ('plush_duck', plush_duck), ('plush_bear', plush_bear),
        ('fig_penguin', fig_penguin), ('plush_star', plush_star), ('plush_frog', plush_frog), ('fig_mochi', mochi)]

PROPS = {
    'whiteboard': [whiteboard], 'lockers': [lockers], 'wheel': [lambda: wheel(0), lambda: wheel(1)], 'podium': [podium], 'trophy': [trophy],
    'lamp': [lamp], 'toaster': [lambda: toaster(0), lambda: toaster(1)], 'monitor': [monitor], 'bugjar': [lambda: bugjar(0), lambda: bugjar(1)],
    'dish': [dish], 'glitchcube': [lambda i=i: glitchcube(i) for i in range(3)], 'staticwall': [lambda i=i: staticwall(i) for i in range(4)], 'tent': [tent],
}
for _n, _f in CUTE:
    PROPS[_n] = [_f]


# ------------------------------------------------------------------ герои-заглушки
PH = {  # имя: (цвет одежды, цвет акцента)
    'meggy': ('#2fa8a0', '#ffe08a'), 'luigi': ('#4aa84a', '#2a4a8a'), 'bob': ('#e0903a', '#8a5a2a'), 'fishy': ('#4a8ad8', '#ffe08a'),
    'tari': ('#9a6ad8', '#6ff3ff'), 'saiko': ('#c0405a', '#2a2a38'), 'toomp': ('#e8c83a', '#7a5a1a'), 'smg4': ('#d84a4a', '#3a5ad8'),
}
SKIN = '#f0cfa8'; SKIN_D = '#b98b60'


def placeholder(name, frame=0):
    c1, c2 = PH[name]
    s = Sprite(26, 46)
    b = frame
    s.rect(6, 32, 12, 44, c2, hi=lighten(c2), lo=darken(c2)); s.rect(14, 32, 20, 44, c2, hi=lighten(c2), lo=darken(c2))
    s.rect(4, 42, 13, 46, '#2a2a38', shade=False); s.rect(13, 42, 22, 46, '#2a2a38', shade=False)
    s.rect(4, 16 + b, 22, 34, c1, hi=lighten(c1), lo=darken(c1))
    s.rect(0, 18 + b, 5, 31 + b, c1, hi=lighten(c1), lo=darken(c1)); s.rect(21, 18 + b, 26, 31 + b, c1, hi=lighten(c1), lo=darken(c1))
    s.rect(0, 30 + b, 5, 33 + b, SKIN, lo=SKIN_D); s.rect(21, 30 + b, 26, 33 + b, SKIN, lo=SKIN_D)
    s.rect(11, 22 + b, 15, 28 + b, c2, shade=False)
    s.ell(13, 9 + b, 8.5, 8.5, SKIN, hi=lighten(SKIN, .3), lo=SKIN_D)
    s.rect(5, 2 + b, 21, 6 + b, c2, hi=lighten(c2), lo=darken(c2))      # цветная шапочка-метка
    s.rect(9, 9 + b, 11, 12 + b, '#1a1420', shade=False); s.rect(15, 9 + b, 17, 12 + b, '#1a1420', shade=False)
    s.hline(10, 16, 15 + b, '#a05a50')
    return s.outline()


def placeholder_portrait(name):
    c1, c2 = PH[name]
    s = Sprite(48, 48)
    s.rect(0, 0, 48, 48, mix(c1, '#14101c', .55), shade=False)
    s.rect(6, 34, 42, 48, c1, hi=lighten(c1), lo=darken(c1))
    s.ell(24, 21, 13, 14, SKIN, hi=lighten(SKIN, .3), lo=SKIN_D)
    s.rect(9, 4, 39, 12, c2, hi=lighten(c2), lo=darken(c2))
    s.rect(15, 20, 19, 26, '#1a1420', shade=False); s.rect(29, 20, 33, 26, '#1a1420', shade=False)
    s.hline(18, 31, 31, '#a05a50')
    s.rect(21, 38, 27, 46, c2, shade=False)
    return s.image()


# ------------------------------------------------------------------ фоны
def bg_lounge(exits):
    cv = Canvas()
    for y in range(FY0, FY1, 12):
        for x in range(FX0, FX1, 48):
            off = ((y - FY0) // 12 % 2) * 24
            base = C('#a8754a') * (1 + random.Random(x + y * 5).uniform(-.08, .08))
            x0 = x - off
            cv.a[y:y + 12, max(FX0, x0):min(FX1, x0 + 48)] = base
            cv.a[y, max(FX0, x0):min(FX1, x0 + 48)] = base * 1.18
            cv.a[y + 11, max(FX0, x0):min(FX1, x0 + 48)] = base * .62
    cv.noise(FX0, FY0, FX1, FY1, 2, 41)
    cv.rect(110, 96, 370, 206, '#8a3a5a'); cv.rect(114, 100, 366, 202, '#c05a78')
    for x in range(120, 360, 14): cv.a[106:109, x:x + 6] = C('#ffd0a0'); cv.a[192:195, x:x + 6] = C('#ffd0a0')
    cv.noise(110, 96, 370, 206, 3, 42)
    cv.rect(24, TOP_Y0, 456, FY0, '#e8c9a0')
    for x in range(24, 456, 18): cv.rect(x, TOP_Y0, x + 9, FY0, '#f2d8b4')
    cv.rect(24, 50, 456, FY0, '#7a4a30'); cv.hline(24, 456, 50, '#d9b080'); cv.hline(24, 456, 51, '#4a2c1c')
    for x in range(34, 456, 52):   # окошки-плакаты
        cv.rect(x, 24, x + 36, 44, '#2a4a6a'); cv.rect(x + 2, 26, x + 34, 42, '#8ad0f0')
        cv.rect(x + 17, 26, x + 19, 42, '#2a4a6a'); cv.rect(x + 2, 33, x + 34, 35, '#2a4a6a')
    frame(cv, exits, '#6a4a34', '#c8a070', '#241610')
    exit_arrows(cv, exits, '#ffe08a')
    cv.glow(240, 130, 210, '#ffc07a', .22, 100)
    cv.vignette(.5)
    return cv.image()


def bg_gameshow(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#2a1a5a', '#3a2478', 24, seed=43)
    cv.noise(FX0, FY0, FX1, FY1, 2, 44)
    for x in range(FX0 + 8, FX1, 24):  # дорожка огоньков
        cv.a[150:152, x:x + 6] = C('#ffe94a'); cv.a[186:188, x:x + 6] = C('#ff5ca8')
    cv.rect(24, TOP_Y0, 456, FY0, '#5a0f2a')
    for x in range(24, 456, 12):
        k = .7 + .3 * math.sin(x * .45); cv.rect(x, TOP_Y0, x + 12, FY0, tuple(C('#c02050') * k)); cv.a[TOP_Y0:FY0, x] *= .7
    cv.rect(24, 54, 456, FY0, '#2a0818')
    for x in range(30, 456, 14):  # лампочки-гирлянда
        cv.a[TOP_Y0 + 4:TOP_Y0 + 7, x:x + 4] = C(['#ffe94a', '#ff5ca8', '#6ff3ff'][(x // 14) % 3])
    cv.rect(24, 50, 456, 54, '#c9a24a'); cv.hline(24, 456, 54, '#7a5a1a')
    text(cv, 150, 34, 'FORTUNE  TIME', '#ffe94a', 2)
    frame(cv, exits, '#3a1030', '#b0508a', '#14040e')
    exit_arrows(cv, exits, '#ffe94a')
    cv.glow(240, 120, 190, '#ff9ae0', .22, 100)
    cv.vignette(.55)
    return cv.image()


def bg_workshop(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#3a4250', '#434c5c', 20, seed=45)
    cv.noise(FX0, FY0, FX1, FY1, 2, 46)
    for y in range(FY0 + 10, FY1, 40):  # жёлтая разметка
        for x in range(FX0 + 6, FX1, 18): cv.a[y:y + 2, x:x + 9] = C('#e8c83a') * .8
    cv.rect(24, TOP_Y0, 456, FY0, '#232a36')
    for x in range(30, 456, 18):   # перфорированная панель
        for y in range(TOP_Y0 + 6, FY0 - 4, 10): cv.a[y:y + 2, x:x + 2] = C('#0a0e14')
    cv.rect(24, 50, 456, FY0, '#38424f'); cv.hline(24, 456, 50, '#8ab0d0'); cv.hline(24, 456, 51, '#14181f')
    for x in range(34, 440, 46):   # инструменты на стене
        cv.a[28:46, x:x + 2] = C('#c8ccd8'); cv.a[28:32, x - 3:x + 5] = C('#e0506a')
    cv.rect(220, 24, 260, 42, '#0a1a14'); text(cv, 226, 30, 'BUG LAB', '#8aff6a', 1)
    frame(cv, exits, '#2a3340', '#6a8aa8', '#0a0e14')
    exit_arrows(cv, exits, '#8aff6a')
    cv.glow(240, 130, 180, '#8aff6a', .12, 90)
    cv.vignette(.55)
    return cv.image()


def bg_static(exits):
    cv = Canvas()
    r = np.random.default_rng(47)
    cv.a[FY0:FY1, FX0:FX1] = C('#0a0a14')
    for ty in range(FY0, FY1, 16):
        for tx in range(FX0, FX1, 16):
            v = r.integers(10, 52)
            cv.a[ty:ty + 16, tx:tx + 16] = np.array([v, v, v + 14], np.float32)
            cv.a[ty, tx:tx + 16] += 14
    for _ in range(260):
        x = int(r.integers(FX0, FX1)); y = int(r.integers(FY0, FY1)); cv.a[y, x] = C(['#6ff3ff', '#ff5ca8', '#ffffff', '#ffe94a'][int(r.integers(0, 4))])
    for y in range(FY0 + 20, FY1, 36): cv.a[y:y + 2, FX0:FX1] = C('#ff5ca8') * .45
    cv.rect(24, TOP_Y0, 456, FY0, '#05050c')
    for k in range(120):
        x = int(r.integers(26, 454)); y = int(r.integers(TOP_Y0 + 2, FY0 - 2)); cv.a[y:y + 2, x:x + int(r.integers(2, 12))] = C(['#6ff3ff', '#ff5ca8', '#c8c8d8'][int(r.integers(0, 3))]) * .8
    cv.rect(24, 50, 456, FY0, '#0e0e1c'); cv.hline(24, 456, 50, '#ff5ca8')
    frame(cv, exits, '#14142a', '#4a4a8a', '#04040a')
    exit_arrows(cv, exits, '#6ff3ff')
    cv.glow(240, 140, 190, '#6f9aff', .14, 90)
    cv.vignette(.65)
    return cv.image()


def bg_blank(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#f6f6f6', '#ececec', 16)
    cv.rect(24, TOP_Y0, 456, FY0, '#fbfbfb')
    cv.hline(24, 456, FY0 - 1, '#d0d0d0')
    frame(cv, exits, '#e8e8ea', '#ffffff', '#b8b8c0')
    exit_arrows(cv, exits, '#7a7a8a')
    return cv.image()


BLANK_IDS = ['blank1', 'blank2', 'blank3', 'blank4', 'blank5', 'blank6', 'blank7', 'blank8', 'blank9', 'blank10']
BGS2 = {'lounge': bg_lounge, 'gameshow': bg_gameshow, 'workshop': bg_workshop, 'static': bg_static}
for _b in BLANK_IDS: BGS2[_b] = bg_blank


# ------------------------------------------------------------------ второй этаж: лестница и коридор
def stairs(up=True):
    s = Sprite(58, 50)
    s.rect(0, 0, 6, 50, '#5a3a22', hi='#8a5e3a', lo='#2a1a0c'); s.rect(52, 0, 58, 50, '#5a3a22', hi='#8a5e3a', lo='#2a1a0c')
    s.rect(6, 0, 52, 50, '#0d0b16', shade=False)
    n = 6
    for i in range(n):
        y0 = 3 + i * 7
        k = (i / (n - 1)) if up else 1 - i / (n - 1)       # вверх: дальше = светлее; вниз: дальше = темнее
        t = int(150 - 70 * (1 - k)) if up else int(150 - 90 * (1 - k)) 
        tread = '#%02x%02x%02x' % (min(255, t + 40), min(255, t + 10), t - 20 if t > 20 else 0)
        riser = '#%02x%02x%02x' % (max(0, t - 40), max(0, t - 60), max(0, t - 80))
        s.rect(6, y0, 52, y0 + 3, tread, shade=False)
        s.rect(6, y0 + 3, 52, y0 + 7, riser, shade=False)
        s.hline(6, 52, y0, '#ffffff' if i == n - 1 and up else tread)
    # перила
    for x in (9, 49):
        for y in range(4, 46, 8): s.rect(x, y, x + 2, y + 6, '#c8a060', shade=False)
    # указатель
    col = '#ffe94a'
    if up: s.poly([(29, 40), (24, 46), (34, 46)], col, shade=False)
    else: s.poly([(24, 40), (34, 40), (29, 46)], col, shade=False)
    return s.outline()


def window_night(s, x0, y0, x1, y1, seed=0):
    s.rect(x0, y0, x1, y1, '#0f1a3c', shade=False)
    r = random.Random(seed)
    for _ in range(5):
        s.dot(r.randrange(x0 + 2, x1 - 2), r.randrange(y0 + 2, y1 - 2), '#fff7c0')
    s.rect(x0 - 2, y0 - 2, x1 + 2, y0, '#8a7a9a', shade=False); s.rect(x0 - 2, y1, x1 + 2, y1 + 2, '#6a5a7a', shade=False)
    s.rect(x0 - 2, y0, x0, y1, '#7a6a8a', shade=False); s.rect(x1, y0, x1 + 2, y1, '#7a6a8a', shade=False)
    s.rect((x0 + x1) // 2 - 1, y0, (x0 + x1) // 2 + 1, y1, '#6a5a7a', shade=False)


def bg_upper(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#3a2c2a', '#33261f', 24, seed=5)
    cv.noise(FX0, FY0, FX1, FY1, 2, 4)
    # красная дорожка вдоль коридора
    cv.rect(FX0, 118, FX1, 174, '#6a1e34'); cv.rect(FX0, 118, FX1, 121, '#c8a050'); cv.rect(FX0, 171, FX1, 174, '#c8a050')
    for x in range(FX0, FX1, 24): cv.rect(x + 10, 130, x + 14, 134, '#8a2e48'); cv.rect(x + 10, 154, x + 14, 158, '#8a2e48')
    # стена: обои и ночные окна
    cv.rect(24, TOP_Y0, 456, FY0, '#2c2438')
    for x in range(FX0, FX1, 24): cv.rect(x, TOP_Y0 + 4, x + 1, FY0, '#38304a')
    cv.rect(24, FY0 - 8, 456, FY0, '#4a3a2a'); cv.hline(24, 456, FY0 - 8, '#6a5238')
    r = random.Random(3)
    for x in range(FX0 + 24, FX1 - 40, 96):
        cv.rect(x - 2, 28, x + 50, 58, '#8a7a9a'); cv.rect(x, 30, x + 48, 56, '#0f1a3c')
        for _ in range(6): cv.rect(x + r.randrange(2, 46), 32 + r.randrange(0, 22), x + r.randrange(2, 46) + 1, 33 + r.randrange(0, 22), '#fff7c0')
        cv.rect(x + 23, 30, x + 25, 56, '#6a5a7a'); cv.glow(x + 24, 150, 60, '#3a4a9a', .12, 40)
    frame(cv, exits, '#3a2e48', '#6a5a82', '#1c1626')
    exit_arrows(cv, exits, '#ffe94a')
    cv.vignette(.35)
    return cv.image()



def stairs2(up=True):
    """Лестница сбоку: деревянные ступени, перила со стойками, площадка и проём (вверх — светлый, вниз — тёмный)."""
    W, H = 80, 66
    s = Sprite(W, H); n = 8
    if up:
        # проём наверху справа
        s.rect(48, 0, 80, 27, '#0d0b16', shade=False); s.rect(48, 0, 80, 3, '#7a5230', shade=False); s.rect(48, 0, 51, 27, '#5a3a22', shade=False)
        s.rect(54, 5, 78, 27, '#241a3a', shade=False); s.rect(60, 8, 74, 27, '#3a2a58', shade=False)
        s.rect(57, 8, 67, 18, '#12091f', shade=False); s.poly([(62, 10), (58, 15), (66, 15)], '#ffe94a', shade=False); s.rect(61, 15, 64, 17, '#ffe94a', shade=False)
        s.rect(46, 27, 80, 31, '#d8aa6a', shade=False); s.hline(46, 80, 27, '#f0cc8a'); s.rect(46, 31, 80, 64, '#5a3a22', shade=False)
        for i in range(n):
            x0 = 4 + i * 5; yt = 59 - i * 4
            s.rect(x0, yt, x0 + 5, 64, '#7a5230' if i % 2 else '#6a4426', shade=False)
            s.rect(x0, yt, x0 + 5, yt + 2, '#d8aa6a', shade=False); s.hline(x0, x0 + 5, yt, '#f0cc8a')
        for i in range(n):  # стойки перил + диагональный поручень
            x0 = 5 + i * 5; yt = 59 - i * 4
            s.rect(x0, yt - 14, x0 + 2, yt, '#c08850', shade=False)
            s.rect(x0 - 1, yt - 16, x0 + 6, yt - 14, '#f0cc8a', shade=False)
        s.rect(44, 14, 47, 28, '#c08850', shade=False); s.rect(43, 12, 48, 15, '#f0cc8a', shade=False)
    else:
        # площадка слева, ступени вниз в темноту
        s.rect(0, 27, 30, 31, '#d8aa6a', shade=False); s.hline(0, 30, 27, '#f0cc8a'); s.rect(0, 31, 30, 64, '#5a3a22', shade=False)
        s.rect(6, 4, 18, 18, '#12091f', shade=False); s.poly([(9, 8), (15, 8), (12, 14)], '#ffe94a', shade=False)
        for i in range(n):
            x0 = 30 + i * 5; yt = 29 + i * 4; k = max(0.2, 1 - i * 0.11)
            body = '#%02x%02x%02x' % (int(0x7a * k), int(0x52 * k), int(0x30 * k)); tread = '#%02x%02x%02x' % (int(0xd8 * k), int(0xaa * k), int(0x6a * k))
            s.rect(x0, yt, x0 + 5, 64, body, shade=False); s.rect(x0, yt, x0 + 5, yt + 2, tread, shade=False)
            if i % 2 == 0: s.rect(x0 + 1, yt - 14, x0 + 3, yt, '#%02x%02x%02x' % (int(0xc0 * k), int(0x88 * k), int(0x50 * k)), shade=False)
            s.rect(x0 - 1, yt - 16, x0 + 6, yt - 14, '#%02x%02x%02x' % (int(0xf0 * k), int(0xcc * k), int(0x8a * k)), shade=False)
        s.rect(26, 14, 29, 28, '#c08850', shade=False); s.rect(25, 12, 30, 15, '#f0cc8a', shade=False)
    return s.outline()


PROPS['stairs_up'] = [lambda: stairs2(True)]
PROPS['stairs_dn'] = [lambda: stairs2(False)]
BGS2['upper'] = bg_upper
