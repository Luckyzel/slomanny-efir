from pix import *
import math

METAL = '#6b7088'
DARK = '#1c1b27'


def star(frame=0):
    s = Sprite(22, 22)
    c = 11
    ex = [0, 1][frame]
    s.poly([(c, 0 - ex), (c + 3, c - 3), (21 + ex, c), (c + 3, c + 3), (c, 21 + ex), (c - 3, c + 3), (0 - ex, c), (c - 3, c - 3)], '#ffe94a', hi='#fffbb0', lo='#d9a500')
    s.ell(c, c, 2.5, 2.5, '#ffffff', shade=False)
    return s.outline()


def star_spin(i, n=8):
    """Вращающаяся звезда сохранения: ширина = |cos|, оборот лицом/спиной, блик по кругу."""
    s = Sprite(22, 22)
    c = 11
    ang = i / n * math.tau
    k = max(0.16, abs(math.cos(ang)))
    back = math.cos(ang) < 0
    pts = [(c, 0), (c + 3, c - 3), (21, c), (c + 3, c + 3), (c, 21), (c - 3, c + 3), (0, c), (c - 3, c - 3)]
    pts = [(c + (x - c) * k, y) for x, y in pts]
    s.poly(pts, '#f0c418' if back else '#ffe94a', hi='#fffbb0' if not back else '#e8b000', lo='#d9a500')
    if k > 0.4:
        s.ell(c, c, max(1.2, 2.5 * k), 2.5, '#ffffff', shade=False)
    if i % 2 == 0:
        s.dot(2, 2, '#ffffff'); s.dot(19, 19, '#fff7a0')
    return s.outline()


def photo_item(frame=0):
    s = Sprite(18, 20)
    s.rect(1, 3, 17, 19, '#f4f1e8', hi='#ffffff', lo='#b8b2a0')
    s.rect(3, 5, 15, 14, '#7ec8f0', hi='#b4e4ff', lo='#4a98c8')
    s.poly([(3, 14), (8, 9), (11, 12), (13, 10), (15, 13), (15, 14)], '#5cae5c', hi='#8cd88c', lo='#3a7a3a')
    s.dot(12, 7, '#fff7a0')
    s.hline(4, 13, 16, '#c8c2b0')
    if frame == 1:
        s.dot(15, 3, '#ffffff'); s.dot(16, 2, '#ffffff'); s.dot(14, 2, '#fff7a0'); s.dot(15, 1, '#fff7a0'); s.dot(15, 4, '#fff7a0')
    if frame == 2:
        s.dot(3, 3, '#ffffff'); s.dot(2, 4, '#fff7a0'); s.dot(4, 4, '#fff7a0')
    return s.outline()


def tvwall(frame=0):
    s = Sprite(100, 38)
    s.rect(0, 0, 100, 38, '#16151f', hi='#2c2a3c')
    cols = ['#7fb2e8', '#b88aef', '#ef8ac0', '#8aefc4', '#efd58a', '#8aa0ef']
    for i in range(4):
        x = 3 + i * 24
        s.rect(x, 3, x + 21, 34, '#3a384c', hi='#5a5878', lo='#22212e')
        c = cols[(frame + i * 2) % 6]
        s.rect(x + 2, 5, x + 19, 29, c, hi=lighten(c, .4), lo=darken(c, .3))
        s.rect(x + 4 + (frame + i) % 3 * 3, 9, x + 7 + (frame + i) % 3 * 3, 12, '#ffffff', shade=False)
        s.hline(x + 5, x + 16, 22, '#ffffff')
        s.dot(x + 18, 31, '#ff5c5c')
    return s.outline()


def camera(frame=0):
    s = Sprite(34, 36)
    s.rect(15, 24, 18, 30, '#4a4a60'); s.poly([(16, 29), (6, 36), (10, 36), (17, 31), (24, 36), (28, 36)], '#4a4a60', hi='#6d6d88')
    s.rect(4, 6, 24, 22, '#2e2d3f', hi='#55537a', lo='#171620')
    s.rect(22, 9, 32, 19, '#15141d', hi='#33324a'); s.ell(31, 14, 2.5, 4, '#5ab0ff', shade=False)
    s.rect(6, 2, 20, 6, '#3d3b57', hi='#64618a')
    s.rect(7, 9, 11, 13, '#ff2a2a' if frame == 0 else '#6a1a1a', shade=False)
    return s.outline()


def speaker():
    s = Sprite(26, 34)
    s.rect(0, 0, 26, 34, '#232231', hi='#3f3d58', lo='#12111a')
    s.ell(13, 9, 7, 7, '#15141d', shade=False); s.ell(13, 9, 3, 3, '#4a4960', hi='#8886a8')
    s.ell(13, 24, 8, 8, '#15141d', shade=False); s.ell(13, 24, 4, 4, '#4a4960', hi='#8886a8')
    s.dot(3, 3, '#7a7a8c'); s.dot(22, 3, '#7a7a8c')
    return s.outline()


def coffee(frame=0):
    s = Sprite(26, 40)
    s.rect(0, 0, 26, 40, '#b0414a', hi='#e07a80', lo='#6e2530')
    s.rect(3, 4, 23, 18, '#171726', shade=False); s.rect(4, 5, 22, 17, '#2a3f5e', shade=False)
    s.rect(6, 7, 14, 10, '#6ff3ff', shade=False); s.hline(6, 18, 13, '#8affc8')
    s.rect(5, 22, 21, 36, '#2a2a3a', shade=False); s.rect(8, 28, 18, 36, '#ffffff', hi='#ffffff', lo='#c9c9d8')
    s.dot(21, 8 + frame, '#ffe94a')
    return s.outline()


def plant():
    s = Sprite(24, 40)
    s.poly([(4, 28), (20, 28), (17, 40), (7, 40)], '#c26a3a', hi='#f09a62', lo='#7a3a1a')
    for dx, dy, ln in ((12, 26, 24), (8, 26, 18), (16, 26, 18), (5, 26, 12), (19, 26, 12)):
        s.ell(dx, dy - ln / 2, 3.5, ln / 2, '#3fae5a', hi='#8aef9a', lo='#1f6a3a')
    # микрофон-цветок
    s.rect(11, 0, 14, 5, '#bcbcd0', hi='#ffffff', lo='#6a6a85'); s.ell(12.5, 2, 3, 3, '#3a3a50', hi='#7a7a98')
    return s.outline()


def spotlight(frame=0):
    s = Sprite(22, 48)
    s.rect(10, 18, 13, 44, '#4a4a60', hi='#6d6d88')
    s.rect(3, 44, 20, 48, '#4a4a60', hi='#6d6d88')
    s.poly([(2, 2), (20, 0), (22, 16), (0, 16)], '#2e2d3f', hi='#55537a', lo='#171620')
    s.ell(11, 10, 6, 5, '#fff2a0' if frame == 0 else '#ffe36a', hi='#ffffff', lo='#d9c05a')
    return s.outline()


def sofa():
    s = Sprite(54, 28)
    s.rect(0, 4, 54, 22, '#7a3fa8', hi='#a876d8', lo='#4a2370')
    s.rect(4, 0, 50, 12, '#8a4fb8', hi='#b88ae8', lo='#5a2f86')
    s.rect(2, 12, 52, 22, '#6a3498', hi='#9a68c8', lo='#3f1f62')
    s.vline(27, 12, 22, '#3f1f62')
    s.rect(4, 22, 9, 28, '#2a2236'); s.rect(45, 22, 50, 28, '#2a2236')
    return s.outline()


# ---------------- тюрьма
def cell(frame=0, occupied=False):
    s = Sprite(54, 46)
    s.rect(0, 0, 54, 46, '#10121a', hi='#2a2e3c')
    s.rect(4, 4, 50, 42, '#06070c', shade=False)
    if occupied:
        s.ell(27, 34, 9, 5, '#3a3d52', hi='#6a6d88'); s.dot(23, 33, '#ffe94a'); s.dot(31, 33, '#ffe94a')
    for x in range(6, 50, 6):
        s.rect(x, 2, x + 2, 44, '#8a94ac', hi='#d0d8ea', lo='#4a526a')
    s.rect(2, 2, 52, 6, '#6a738c', hi='#b0b8d0', lo='#383e54'); s.rect(2, 40, 52, 44, '#6a738c', hi='#b0b8d0', lo='#383e54')
    return s.outline()


def poster():
    s = Sprite(24, 30)
    s.rect(0, 0, 24, 30, '#e0d2a8', hi='#fff4cc', lo='#a89870')
    s.rect(3, 3, 21, 8, '#b02a2a', shade=False)
    s.ell(12, 17, 5, 5, '#8a7a58', shade=False); s.rect(7, 22, 17, 24, '#8a7a58', shade=False)
    s.hline(4, 20, 27, '#6a5a3a')
    return s.outline()


def walkie(frame=0):
    s = Sprite(34, 26)
    s.rect(0, 12, 34, 26, '#6a4a2e', hi='#a07a4e', lo='#3a2614')
    s.rect(9, 2, 20, 14, '#2c2c3c', hi='#4d4d64', lo='#16161f')
    s.rect(18, -2 if False else 0, 19, 4, '#8a94ac', shade=False)
    s.dot(12, 5, '#52ff8c' if frame == 0 else '#1c5c33'); s.hline(12, 18, 9, '#7a7a98')
    return s.outline()


def bucket():
    s = Sprite(20, 24)
    s.poly([(2, 6), (18, 6), (16, 24), (4, 24)], '#4a8aa8', hi='#8acaf0', lo='#245068')
    s.ell(10, 6, 8, 3, '#2a5a74', hi='#5a9ab8'); s.rect(5, 12, 15, 15, '#8acaf0', shade=False)
    s.ell(10, 5, 5, 1.5, '#a0e0ff', shade=False)
    return s.outline()


def bench():
    s = Sprite(52, 26)
    s.rect(0, 6, 52, 14, '#6a4a2e', hi='#a07a4e', lo='#3a2614')
    s.rect(2, 14, 7, 26, '#3a3d4a'); s.rect(45, 14, 50, 26, '#3a3d4a')
    s.rect(2, 0, 50, 6, '#5a3e26', hi='#8a6a42', lo='#2a1a0c')
    return s.outline()


# ---------------- обеденный зал
def table(frame=0):
    s = Sprite(176, 58)
    s.rect(0, 14, 176, 44, '#f1e8d4', hi='#ffffff', lo='#c4b898')
    s.rect(0, 40, 176, 58, '#e0d4b8', hi='#f6eed8', lo='#a89a76')
    for x in range(4, 176, 10):
        s.rect(x, 46, x + 2, 58, '#b0a27a', shade=False)
    for i in range(5):
        x = 12 + i * 33
        s.ell(x + 8, 28, 9, 4.5, '#ffffff', hi='#ffffff', lo='#c8c8d8'); s.ell(x + 8, 28, 5, 2.5, '#e0e0ec', shade=False)
        s.rect(x - 4, 24, x - 2, 32, '#9a9aaa', shade=False); s.rect(x + 20, 24, x + 22, 32, '#9a9aaa', shade=False)
    for cx in (10, 88, 166):
        s.rect(cx - 2, 4, cx + 3, 16, '#fff4d0', hi='#ffffff', lo='#c8b888')
        f = (frame + cx) % 2
        s.poly([(cx, 4), (cx - 2, 4), (cx + 0.5, -0 + 0), (cx + 3, 4)], '#ffb030', shade=False)
        s.rect(cx - 1, 0 + f, cx + 2, 4, '#ffd35a', shade=False)
    return s.outline()


def chair():
    s = Sprite(22, 34)
    s.rect(2, 0, 20, 18, '#8a2f3c', hi='#c05a68', lo='#521622')
    s.rect(0, 16, 22, 24, '#a63a48', hi='#d87a88', lo='#661c28')
    s.rect(2, 24, 6, 34, '#3a2614'); s.rect(16, 24, 20, 34, '#3a2614')
    return s.outline()


def painting():
    s = Sprite(40, 30)
    s.rect(0, 0, 40, 30, '#c9a24a', hi='#fff0a0', lo='#7a5a1a')
    s.rect(4, 4, 36, 26, '#26304e', shade=False)
    s.ell(20, 14, 6, 6, '#6ff3ff', shade=False); s.rect(14, 18, 26, 26, '#ff5ca8', shade=False)
    s.dot(18, 12, '#171a30'); s.dot(22, 12, '#171a30')
    return s.outline()


# ---------------- зал каналов
def chboard(frame=0):
    s = Sprite(100, 34)
    s.rect(0, 0, 100, 34, '#15141f', hi='#34324a')
    nums = [(6, '#ff5ca8'), (24, '#6ff3ff'), (42, '#ffe94a'), (60, '#8aef9a'), (78, '#b88aef')]
    for i, (x, c) in enumerate(nums):
        on = (frame + i) % 3 != 0
        s.rect(x, 4, x + 16, 28, darken(c, .6 if not on else .1), hi=lighten(c, .3) if on else None)
        s.rect(x + 3, 8, x + 13, 24, '#0a0a12', shade=False)
        # цифры-пиксели
        s.rect(x + 5, 11, x + 11, 13, c, shade=False); s.rect(x + 9, 13, x + 11, 17, c, shade=False)
        s.rect(x + 5, 17, x + 11, 19, c, shade=False); s.rect(x + 5, 19, x + 7, 22, c, shade=False)
        s.rect(x + 5, 22, x + 11, 24, c, shade=False)
    return s.outline()


def vending():
    s = Sprite(28, 46)
    s.rect(0, 0, 28, 46, '#2f6fb0', hi='#6aa8e8', lo='#183c6a')
    s.rect(3, 3, 25, 28, '#0e1a2e', shade=False)
    for r in range(3):
        for c in range(3):
            s.rect(5 + c * 7, 5 + r * 8, 9 + c * 7, 10 + r * 8, ['#ff5ca8', '#ffe94a', '#8aef9a'][(r + c) % 3], shade=False)
    s.rect(4, 33, 24, 40, '#0a0a12', shade=False); s.rect(20, 30, 24, 32, '#ffe94a', shade=False)
    return s.outline()


def clock(frame=0):
    s = Sprite(30, 30)
    s.ell(15, 15, 14, 14, '#2a2940', hi='#55537a')
    s.ell(15, 15, 11, 11, '#fff4d8', hi='#ffffff', lo='#c8b890')
    s.vline(15, 6, 15, '#1c1b27'); s.hline(15, 22 if frame == 0 else 21, 15 + frame, '#1c1b27')
    s.dot(15, 15, '#e0302e')
    return s.outline()


def couch_blue():
    s = sofa()
    return s


def rug_tv():
    return plant()


# ---------------- кухня
def fridge(frame=0):
    s = Sprite(34, 56)
    s.rect(0, 0, 34, 56, '#dfe8f0', hi='#ffffff', lo='#9aaabb')
    s.hline(1, 33, 20, '#8a9aae'); s.rect(26, 6, 30, 16, '#8a9aae', shade=False); s.rect(26, 26, 30, 40, '#8a9aae', shade=False)
    s.rect(4, 6, 12, 10, '#ff5ca8', shade=False); s.rect(14, 8, 20, 12, '#ffe94a', shade=False)
    return s.outline()


def stove(frame=0):
    s = Sprite(52, 44)
    s.rect(0, 14, 52, 44, '#3a3948', hi='#6a6880', lo='#1c1b27')
    s.rect(4, 20, 48, 38, '#22212e', shade=False)
    s.ell(26, 20, 15, 4, '#bfc3d4', hi='#ffffff', lo='#7a7e94')
    s.rect(11, 6, 41, 18, '#9aa0b8', hi='#e0e4f4', lo='#565a74')
    s.rect(9, 8, 12, 10, '#6a6e84'); s.rect(40, 8, 43, 10, '#6a6e84')
    for i, x in enumerate((14, 25, 36)):
        s.dot(x, 1 - 0, '#ffffff')
    for k in range(3):
        s.dot(16 + k * 9, 2 + (frame + k) % 2, '#dfe8f0'); s.dot(17 + k * 9, 1 + (frame + k) % 2, '#ffffff')
    for x in (10, 21, 32, 43):
        s.ell(x, 30, 2.4, 2.4, '#ff9a2a', hi='#ffd35a', shade=True)
    return s.outline()


def counter():
    s = Sprite(64, 34)
    s.rect(0, 6, 64, 34, '#8a6a46', hi='#c8a070', lo='#4a3420')
    s.rect(0, 0, 64, 10, '#e8e2d4', hi='#ffffff', lo='#a8a290')
    s.rect(8, 2, 28, 8, '#c89a5a', hi='#f0c88a', lo='#7a5a2a')
    s.rect(40, 1, 50, 8, '#d03a3a', hi='#ff7a6a', lo='#801c1c')
    s.vline(32, 14, 34, '#4a3420'); s.rect(26, 16, 30, 20, '#e0c070', shade=False); s.rect(34, 16, 38, 20, '#e0c070', shade=False)
    return s.outline()


def shelf():
    s = Sprite(44, 44)
    s.rect(0, 0, 44, 44, '#7a5a3a', hi='#b08a5a', lo='#3f2a14')
    s.rect(3, 3, 41, 41, '#3a2814', shade=False)
    s.rect(3, 21, 41, 23, '#7a5a3a', shade=False)
    s.rect(6, 8, 14, 20, '#f0f0f8', hi='#ffffff', lo='#a0a0b8'); s.rect(7, 5, 13, 8, '#9aa0b8', shade=False)
    s.rect(18, 10, 25, 20, '#e0a04a', hi='#ffd58a', lo='#9a6a1a'); s.rect(29, 12, 38, 20, '#6ac08a', hi='#a8f0c0', lo='#2a7a4a')
    s.rect(7, 28, 17, 38, '#d03a3a', hi='#ff8a7a', lo='#7a1a1a'); s.rect(23, 30, 37, 38, '#c8a85a', hi='#f0d88a', lo='#7a6a2a')
    return s.outline()


def breadbox():
    s = Sprite(32, 26)
    s.rect(0, 8, 32, 26, '#c89a5a', hi='#f0c88a', lo='#7a5a2a')
    s.poly([(0, 8), (4, 0), (28, 0), (32, 8)], '#a67a42', hi='#d8aa72', lo='#5e4220')
    s.rect(12, 14, 20, 18, '#3a2614', shade=False)
    return s.outline()


def sink():
    s = Sprite(40, 36)
    s.rect(0, 10, 40, 36, '#bcc4d4', hi='#f0f4fc', lo='#7a82a0')
    s.ell(20, 12, 15, 5, '#6a7288', hi='#a0a8c0'); s.ell(20, 12, 12, 3.5, '#8ad0f0', shade=False)
    s.rect(18, 0, 22, 8, '#9aa0b8', hi='#e0e4f4'); s.rect(20, 0, 28, 3, '#9aa0b8', hi='#e0e4f4')
    return s.outline()


# ---------------- радио
def console(frame=0):
    s = Sprite(70, 32)
    s.poly([(0, 32), (6, 6), (64, 6), (70, 32)], '#2d2c40', hi='#55537a', lo='#14131f')
    for i in range(7):
        x = 12 + i * 8
        s.rect(x, 10, x + 3, 28, '#0a0a12', shade=False)
        yy = 14 + ((frame * 3 + i * 5) % 10)
        s.rect(x - 1, yy, x + 4, yy + 4, ['#ff5ca8', '#6ff3ff', '#ffe94a'][i % 3], hi='#ffffff')
    s.ell(60, 16, 4, 4, '#15141d', shade=False); s.ell(60, 16, 3, 3, '#8a4fe8', hi='#c8a0ff')
    return s.outline()


def stack():
    s = Sprite(32, 56)
    s.rect(0, 0, 32, 56, '#1c1b27', hi='#3a384c', lo='#0c0b11')
    for y in (14, 40):
        s.ell(16, y, 11, 11, '#0a0a12', shade=False); s.ell(16, y, 8, 8, '#34334a', hi='#6a6890'); s.ell(16, y, 3, 3, '#ff3fa4', hi='#ff9ad0')
    s.rect(3, 2, 6, 4, '#2fe8c0', shade=False)
    return s.outline()


def records():
    s = Sprite(44, 44)
    s.rect(0, 0, 44, 44, '#3a2a58', hi='#6a4a98', lo='#1c1230')
    s.rect(3, 3, 41, 41, '#1c1230', shade=False)
    cols = ['#ff3fa4', '#2fe8c0', '#ffe94a', '#6a8aff', '#ff8a3a', '#b88aef']
    for r in range(2):
        for i in range(8):
            s.rect(5 + i * 4, 5 + r * 19, 8 + i * 4, 20 + r * 19, cols[(i + r * 3) % 6], hi=lighten(cols[(i + r * 3) % 6], .35), lo=darken(cols[(i + r * 3) % 6], .4))
    return s.outline()


def mic():
    s = Sprite(20, 48)
    s.rect(9, 12, 12, 44, '#4a4a60', hi='#7a7a98'); s.rect(3, 42, 18, 48, '#4a4a60', hi='#7a7a98')
    s.ell(10, 7, 6, 7, '#bcbcd0', hi='#ffffff', lo='#6a6a85')
    for y in (4, 7, 10):
        s.hline(6, 15, y, '#6a6a85')
    return s.outline()


def discoball(frame=0):
    s = Sprite(26, 34)
    s.vline(13, 0, 8, '#8a8aa0')
    s.ell(13, 20, 11, 11, '#c8d0f0', hi='#ffffff', lo='#6a72a0')
    for i in range(10):
        s.dot(5 + (i * 5 + frame * 3) % 17, 12 + (i * 7) % 16, ['#ff5ca8', '#6ff3ff', '#ffffff'][i % 3])
    return s.outline()


# ---------------- архив
def bookshelf(variant=0):
    s = Sprite(48, 70)
    s.rect(0, 0, 48, 70, '#6a4a2e', hi='#a07a4e', lo='#321f0e')
    s.rect(3, 3, 45, 67, '#241608', shade=False)
    cols = ['#d03a3a', '#3a6ad0', '#3ad06a', '#d0b03a', '#a03ad0', '#e07a3a', '#3ac0d0', '#c8c8d8']
    import random
    r = random.Random(variant * 13 + 5)
    for row in range(4):
        y0 = 5 + row * 16
        s.rect(3, y0 + 14, 45, y0 + 16, '#6a4a2e', shade=False)
        x = 5
        while x < 41:
            w = r.choice([3, 4, 4, 5]); h = r.choice([10, 11, 12, 13])
            c = cols[r.randrange(8)]
            if r.random() < .4:   # VHS-кассета
                s.rect(x, y0 + 14 - 8, x + w + 2, y0 + 14, '#1c1b27', hi='#3a384c'); s.rect(x + 1, y0 + 9, x + w + 1, y0 + 11, '#e8e8f0', shade=False)
                x += w + 2
            else:
                s.rect(x, y0 + 14 - h, x + w, y0 + 14, c, hi=lighten(c, .35), lo=darken(c, .4)); x += w
    return s.outline()


def tapes():
    s = Sprite(34, 30)
    for i, (x, y, c) in enumerate(((2, 18, '#1c1b27'), (6, 10, '#2a2940'), (0, 2, '#1c1b27'), (18, 14, '#2a2940'), (14, 4, '#1c1b27'), (18, 20, '#1c1b27'))):
        s.rect(x + 2, y, x + 18, y + 8, c, hi='#4a4868', lo='#0a0a12')
        s.rect(x + 5, y + 2, x + 15, y + 5, ['#ffe8a8', '#ff9ac8', '#9af0e0'][i % 3], shade=False)
    return s.outline()


def desk(frame=0):
    s = Sprite(58, 40)
    s.rect(0, 14, 58, 40, '#6a4a2e', hi='#a07a4e', lo='#321f0e')
    s.rect(0, 10, 58, 18, '#8a6a42', hi='#c8a070', lo='#4a3420')
    s.rect(12, 18, 30, 36, '#3a2614', shade=False); s.rect(18, 24, 24, 27, '#e0c070', shade=False)
    s.rect(38, 2, 44, 10, '#2a5a44', hi='#5a9a78'); s.poly([(36, 2), (48, 2), (44, -0), (40, 0)], '#2a5a44', shade=False)
    s.rect(6, 4, 22, 10, '#f0f0f8', hi='#ffffff', lo='#a0a0b8'); s.rect(8, 6, 20, 7, '#9aa0b8', shade=False)
    return s.outline()


def catalog():
    s = Sprite(40, 44)
    s.rect(0, 0, 40, 44, '#8a6a42', hi='#c8a070', lo='#4a3420')
    for r in range(4):
        for c in range(2):
            x = 3 + c * 18; y = 3 + r * 10
            s.rect(x, y, x + 16, y + 8, '#a07a4e', hi='#d8aa72', lo='#5a4020'); s.rect(x + 5, y + 2, x + 11, y + 5, '#e0c070', shade=False)
    return s.outline()


def ladder():
    """Стремянка-«домик», слегка повёрнутая: спереди ступени, сзади видна вторая опора."""
    s = Sprite(36, 60)
    wood, hi, lo = '#a07a4e', '#d8aa72', '#4a3420'
    rail = lambda x1, y1, x2, y2, col, h=hi: s.poly([(x1, y1), (x1 + 3, y1), (x2 + 3, y2), (x2, y2)], col, hi=h, lo=lo)
    # задняя опора (темнее), сдвинута вправо и вверх: перспектива
    rail(20, 5, 27, 55, '#6a4a2e', '#8a6a42'); rail(30, 5, 33, 55, '#6a4a2e', '#8a6a42')
    for y in (18, 32, 46):
        s.rect(22 + (y - 5) // 9, y, 31 + (y - 5) // 14, y + 2, '#5a3e26', shade=False)
    # передняя рама со ступенями
    rail(5, 6, 1, 58, wood); rail(17, 6, 21, 58, wood)
    for k, y in enumerate((16, 28, 40, 52)):
        x0 = 4 - (y - 6) // 13; x1 = 18 + (y - 6) // 13
        s.rect(x0, y, x1 + 3, y + 4, '#8a6a42', hi='#c8a070', lo=lo)
    # верхняя площадка и ведёрко с краской
    s.rect(2, 2, 26, 7, '#c89a62', hi='#ecc890', lo=lo); s.rect(22, 3, 34, 6, '#b88a54', hi='#d8aa72', lo=lo)
    s.rect(7, 0, 15, 3, '#d83a2a', hi='#ff7a6a', lo='#8a1a12', shade=False); s.rect(8, 0, 14, 1, '#7a1a12', shade=False)
    return s.outline()


# ---------------- закулисье
def crate(variant=0):
    s = Sprite(32, 30)
    s.rect(0, 0, 32, 30, '#a07a4e', hi='#d8aa72', lo='#4a3420')
    s.rect(2, 2, 30, 28, '#8a6a42', shade=False)
    s.poly([(2, 2), (6, 2), (30, 28), (26, 28)], '#a07a4e', shade=False); s.rect(0, 12, 32, 17, '#6a4a2e', shade=False)
    s.rect(8, 11, 24, 18, '#f0e8c8', shade=False); s.rect(10, 13, 22, 16, '#b02a2a' if variant == 0 else '#2a6ab0', shade=False)
    return s.outline()


def mannequin():
    s = Sprite(26, 56)
    s.rect(11, 38, 15, 56, '#6a4a2e'); s.rect(6, 52, 20, 56, '#4a3420', shade=False)
    s.ell(13, 6, 5, 6, '#e8d8c0', hi='#ffffff', lo='#a89878')
    s.poly([(5, 14), (21, 14), (19, 38), (7, 38)], '#e8d8c0', hi='#ffffff', lo='#a89878')
    s.rect(5, 18, 21, 24, '#ff5ca8', hi='#ff9fcf', lo='#c93d83')
    return s.outline()


def lightrig(frame=0):
    s = Sprite(64, 36)
    s.rect(0, 0, 64, 4, '#4a4a60', hi='#7a7a98')
    for i in range(3):
        x = 4 + i * 20
        s.rect(x + 6, 4, x + 8, 10, '#4a4a60'); s.poly([(x, 10), (x + 14, 10), (x + 16, 22), (x - 2, 22)], '#2e2d3f', hi='#55537a')
        s.ell(x + 7, 22, 8, 2.5, ['#ff5ca8', '#6ff3ff', '#ffe94a'][(i + frame) % 3], hi='#ffffff')
    return s.outline()


def dolly():
    s = Sprite(44, 28)
    s.rect(0, 8, 44, 16, '#4a4a60', hi='#7a7a98', lo='#262634')
    for x in (4, 34):
        s.ell(x + 3, 22, 5, 5, '#15141d', hi='#4a4a60')
    s.rect(14, 0, 30, 8, '#2e2d3f', hi='#55537a')
    return s.outline()


def stool():
    s = Sprite(20, 26)
    s.ell(10, 6, 9, 5, '#d03a3a', hi='#ff7a6a', lo='#801c1c')
    s.rect(3, 8, 5, 26, '#6a6e84'); s.rect(15, 8, 17, 26, '#6a6e84'); s.rect(9, 8, 11, 26, '#4a4e64')
    return s.outline()


# ---------------- пультовая
def pedestal(frame=0, lit=False):
    s = Sprite(36, 40)
    s.rect(6, 16, 30, 40, '#34334a', hi='#6a6890', lo='#16151f')
    s.ell(18, 16, 14, 5, '#55537a', hi='#9a98c8', lo='#2a2940')
    c = '#6ff3ff' if lit else '#2a5a68'
    s.rect(14, 24, 22, 34, c, hi='#ffffff' if lit else None, lo=darken(c, .4))
    s.hline(8, 28, 20, '#8a4fe8')
    if lit:
        # собранный пульт
        s.rect(12, 2, 24, 15, '#2a2940', hi='#55537a'); s.rect(14, 4, 22, 7, '#6ff3ff', shade=False)
        s.rect(14, 9, 17, 12, '#ff3a3a', shade=False); s.rect(19, 9, 22, 12, '#52ff8c', shade=False)
        s.rect(17, -0, 19, 3, '#8a8aa0', shade=False)
    return s.outline()


def console2(frame=0):
    s = Sprite(60, 36)
    s.poly([(0, 36), (5, 8), (55, 8), (60, 36)], '#272639', hi='#55537a', lo='#12111a')
    s.rect(8, 12, 52, 24, '#06060a', shade=False)
    for i in range(14):
        h = 3 + ((i * 7 + frame * 5) % 9)
        s.rect(10 + i * 3, 23 - h, 12 + i * 3, 23, ['#6ff3ff', '#8aef9a', '#ff5ca8'][i % 3], shade=False)
    s.rect(12, 27, 16, 31, '#ff3a3a', hi='#ff9a8a'); s.rect(22, 27, 26, 31, '#ffe94a', hi='#fff8b0'); s.rect(32, 27, 36, 31, '#52ff8c', hi='#b0ffd0')
    return s.outline()


def bigbutton(frame=0):
    s = Sprite(30, 30)
    s.ell(15, 22, 13, 6, '#3a3948', hi='#6a6880', lo='#16151f')
    s.rect(2, 14, 28, 22, '#3a3948', hi='#6a6880', lo='#16151f')
    s.ell(15, 14, 11, 8, '#d02a2a', hi='#ff7a6a', lo='#7a1010')
    s.ell(15, 11, 8, 4, '#ff6a5a', shade=False)
    return s.outline()


def homedoor(frame=0):
    s = Sprite(40, 56)
    s.rect(0, 0, 40, 56, '#4a4a60', hi='#7a7a98', lo='#1c1b27')
    s.rect(4, 4, 36, 56, '#0a0a14', shade=False)
    s.rect(6, 6, 34, 56, '#6ff3ff' if frame == 0 else '#8affff', shade=False)
    for y in range(8, 56, 6):
        s.hline(6, 34, y, '#2fa6c4' if frame == 0 else '#6ad8e8')
    s.rect(13, 20, 27, 34, '#ffffff', shade=False); s.poly([(20, 17), (30, 26), (10, 26)], '#ff5ca8', shade=False)
    s.rect(15, 26, 25, 34, '#ff5ca8', shade=False); s.rect(18, 29, 22, 34, '#ffffff', shade=False)
    return s.outline()


def candle_stand(frame=0):
    s = Sprite(16, 34)
    s.rect(6, 10, 10, 34, '#c9a24a', hi='#fff0a0', lo='#7a5a1a'); s.rect(2, 30, 14, 34, '#c9a24a', hi='#fff0a0', lo='#7a5a1a')
    s.rect(4, 4, 12, 10, '#fff4d0', hi='#ffffff', lo='#c8b888')
    s.rect(7, -0, 9, 4, '#ffd35a' if frame == 0 else '#ffb030', shade=False)
    return s.outline()


def pizza():
    s = Sprite(18, 18)
    s.poly([(1, 3), (17, 3), (9, 17)], '#f0b04a', hi='#ffe08a', lo='#a8681a')
    s.dot(6, 6, '#c8302a'); s.dot(11, 7, '#c8302a'); s.dot(9, 11, '#c8302a')
    return s.outline()


def tvbroken():
    s = Sprite(26, 30)
    s.rect(1, 4, 25, 26, '#2a2836', hi='#4a4860', lo='#14131c')
    s.rect(4, 7, 22, 23, '#0b0b14', shade=False)
    for (a, b, c, d) in ((6, 8, 12, 16), (12, 16, 9, 22), (12, 16, 19, 12), (18, 10, 20, 20)):
        for t in range(0, 7):
            s.dot(a + (c - a) * t // 6, b + (d - b) * t // 6, '#8a8aa0')
    s.dot(7, 20, '#ff5ca8'); s.dot(16, 9, '#42e8ff'); s.dot(19, 18, '#ffe94a')
    s.rect(11, 0, 13, 4, '#6a6a7a', shade=False); s.rect(15, 1, 17, 4, '#6a6a7a', shade=False)
    s.rect(4, 26, 8, 29, '#14131c', shade=False); s.rect(18, 26, 22, 29, '#14131c', shade=False)
    return s.outline()


def jacket():
    s = Sprite(30, 16)
    s.ell(15, 10, 14, 5, '#2b3d66', hi='#4a64a0', lo='#17213a')
    s.ell(9, 7, 6, 4, '#3a5288', hi='#5a78b8', lo='#1c2848')
    s.rect(4, 9, 8, 11, '#e8e8f4', shade=False); s.rect(12, 11, 17, 13, '#e8e8f4', shade=False)
    s.rect(20, 6, 22, 14, '#2b3d66', shade=False)
    s.rect(21, 3, 24, 6, '#aab0c8', hi='#e8eaf4', lo='#6a7088')
    s.dot(23, 2, '#ff3a3a')
    return s.outline()


def dustpile():
    s = Sprite(22, 12)
    s.ell(11, 8, 10, 3, '#8a8aa0', hi='#c8c8dc', lo='#4a4a60')
    s.ell(11, 6, 6, 3, '#a8a8c0', hi='#e0e0f0', lo='#6a6a80')
    for (x, y) in ((4, 4), (16, 3), (9, 2), (13, 1)):
        s.dot(x, y, '#d8d8ec')
    return s.outline()


def roundtable(frame=0):
    s = Sprite(54, 40)
    s.ell(27, 30, 24, 8, '#3a2418', hi='#5a3a28', lo='#20120a')
    s.rect(24, 22, 30, 36, '#3a2418', hi='#5a3a28', lo='#20120a')
    s.ell(27, 20, 25, 8, '#f2e8d8', hi='#ffffff', lo='#bfae92')
    s.ell(27, 20, 20, 5, '#c0392b', hi='#e86a5a', lo='#7a1c14')
    s.rect(12, 13, 18, 19, '#fff4e0', hi='#ffffff', lo='#c8b890'); s.rect(36, 13, 42, 19, '#fff4e0', hi='#ffffff', lo='#c8b890')
    s.rect(25, 6, 29, 17, '#e8d8b0', hi='#fff4d0', lo='#a89870')
    s.rect(26, 2 if frame == 0 else 3, 28, 6, '#ffd35a' if frame == 0 else '#ffb030', shade=False)
    s.dot(14, 11, '#ff7ac0'); s.dot(38, 11, '#42e8ff')
    return s.outline()


def heartneon(frame=0):
    s = Sprite(34, 30)
    c = '#ff5ca8' if frame == 0 else '#ff2a86'
    s.rect(0, 0, 34, 30, '#1a1228', hi='#2c2040', lo='#0a0612')
    m = ['0110011000', '1111111110', '1111111110', '1111111110', '0111111100', '0011111000', '0001110000', '0000100000']
    for r, row in enumerate(['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000']):
        for k, ch in enumerate(row):
            if ch == '1': s.rect(3 + k * 3, 3 + r * 3, 6 + k * 3, 6 + r * 3, c, hi='#ffc0dc', lo='#a01860')
    return s.outline()


REG = {
    'star': [lambda i=i: star_spin(i) for i in range(8)], 'photo_item': [lambda i=i: photo_item(i) for i in range(3)],
    'tvwall': [lambda i=i: tvwall(i) for i in range(6)],
    'camera': [lambda: camera(0), lambda: camera(1)],
    'speaker': [speaker], 'coffee': [lambda: coffee(0), lambda: coffee(1)], 'plant': [plant],
    'spotlight': [lambda: spotlight(0), lambda: spotlight(1)], 'sofa': [sofa],
    'cell': [lambda: cell(0, False)], 'cell_b': [lambda: cell(0, True)], 'poster': [poster],
    'walkie': [lambda: walkie(0), lambda: walkie(1)], 'bucket': [bucket], 'bench': [bench],
    'table': [lambda: table(0), lambda: table(1)], 'chair': [chair], 'painting': [painting],
    'chboard': [lambda i=i: chboard(i) for i in range(3)], 'vending': [vending],
    'clock': [lambda: clock(0), lambda: clock(1)],
    'fridge': [fridge], 'stove': [lambda: stove(0), lambda: stove(1)], 'counter': [counter], 'shelf': [shelf],
    'breadbox': [breadbox], 'sink': [sink],
    'console': [lambda i=i: console(i) for i in range(3)], 'stack': [stack], 'records': [records], 'mic': [mic],
    'discoball': [lambda i=i: discoball(i) for i in range(3)],
    'bookshelf0': [lambda: bookshelf(0)], 'bookshelf1': [lambda: bookshelf(1)], 'bookshelf2': [lambda: bookshelf(2)],
    'tapes': [tapes], 'desk': [desk], 'catalog': [catalog], 'ladder': [ladder],
    'crate0': [lambda: crate(0)], 'crate1': [lambda: crate(1)], 'mannequin': [mannequin],
    'lightrig': [lambda i=i: lightrig(i) for i in range(3)], 'dolly': [dolly], 'stool': [stool],
    'pedestal': [lambda: pedestal(0, False)], 'pedestal_lit': [lambda: pedestal(0, True)],
    'console2': [lambda i=i: console2(i) for i in range(3)], 'bigbutton': [bigbutton],
    'homedoor': [lambda: homedoor(0), lambda: homedoor(1)],
    'candle': [lambda: candle_stand(0), lambda: candle_stand(1)], 'pizza': [pizza],
    'tvbroken': [tvbroken], 'jacket': [jacket], 'dustpile': [dustpile],
    'roundtable': [lambda: roundtable(0), lambda: roundtable(1)], 'heartneon': [lambda: heartneon(0), lambda: heartneon(1)],
}
