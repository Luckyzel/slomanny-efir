from pix import *
import math

SKIN = '#ffd8be'
SKIN_D = '#e0a98c'
HAIR = '#8a2d2e'
HAIR_H = '#c25a4f'
HAIR_D = '#561a22'
PINK = '#ff5ca8'
BLK = '#26242f'
BLK_H = '#43405a'


# ------------------------------------------------------------------ НАДЯ
def nadya(direction='down', frame=0):
    """frame: 0 стоит, 1 шаг A, 2 шаг B. Холст 24x40, ноги на y=39."""
    s = Sprite(24, 40)
    bob = 1 if frame in (1, 2) else 0
    # --- ноги
    la = {0: 0, 1: -2, 2: 1}[frame]   # смещение по Y левой/правой ноги
    ra = {0: 0, 1: 1, 2: -2}[frame]
    if direction in ('down', 'up'):
        s.rect(8, 31 + la, 12, 37 + la, '#2b2940')
        s.rect(13, 31 + ra, 17, 37 + ra, '#2b2940')
        s.rect(7, 36 + la, 12, 40 + la, '#d9d4ec', hi='#ffffff', lo='#9a94b8')
        s.rect(13, 36 + ra, 18, 40 + ra, '#d9d4ec', hi='#ffffff', lo='#9a94b8')
        s.hline(7, 12, 38 + la, '#6c6790'); s.hline(13, 18, 38 + ra, '#6c6790')
    else:
        a, b = {0: (0, 0), 1: (-2, 2), 2: (2, -2)}[frame]
        s.rect(9 + a, 31, 14 + a, 37, '#2b2940')
        s.rect(10 + b, 31, 15 + b, 37, '#3a3756')
        s.rect(8 + a, 36, 16 + a, 40, '#d9d4ec', hi='#ffffff', lo='#9a94b8')
        s.rect(9 + b, 36, 17 + b, 40, '#bdb7d8', hi='#e8e4f8', lo='#8a84aa')
    # --- туловище (куртка + розовый топ)
    ty = bob * 0
    if direction == 'down':
        s.rect(6, 21, 18, 32, BLK, hi=BLK_H, lo='#15131c')
        s.rect(9, 22, 15, 32, PINK, hi='#ff9fcf', lo='#c93d83')
        s.poly([(9, 21), (15, 21), (12, 25)], '#fff0f7', shade=False)
        s.hline(6, 18, 30, '#7e7a98'); s.rect(11, 29, 13, 32, '#dcd8ee', shade=False)
        # рукава + манжеты
        s.rect(3, 22, 7, 30, BLK, hi=BLK_H); s.rect(17, 22, 21, 30, BLK, hi=BLK_H)
        s.hline(3, 7, 29, PINK); s.hline(17, 21, 29, PINK)
        s.rect(3, 30, 7, 33, SKIN, lo=SKIN_D); s.rect(17, 30, 21, 33, SKIN, lo=SKIN_D)
    elif direction == 'up':
        s.rect(6, 21, 18, 32, BLK, hi=BLK_H, lo='#15131c')
        s.rect(11, 22, 13, 31, PINK, shade=False)
        s.hline(6, 18, 30, '#7e7a98')
        s.rect(3, 22, 7, 30, BLK, hi=BLK_H); s.rect(17, 22, 21, 30, BLK, hi=BLK_H)
        s.hline(3, 7, 29, PINK); s.hline(17, 21, 29, PINK)
        s.rect(3, 30, 7, 33, SKIN, lo=SKIN_D); s.rect(17, 30, 21, 33, SKIN, lo=SKIN_D)
    else:
        s.rect(8, 21, 17, 32, BLK, hi=BLK_H, lo='#15131c')
        s.rect(14, 22, 17, 31, PINK, shade=False)
        s.hline(8, 17, 30, '#7e7a98')
        sw = {0: 0, 1: 2, 2: -2}[frame]
        s.rect(10 + sw, 22, 15 + sw, 30, BLK, hi=BLK_H)
        s.hline(10 + sw, 15 + sw, 29, PINK)
        s.rect(10 + sw, 30, 15 + sw, 33, SKIN, lo=SKIN_D)
    # --- шея + голова
    s.rect(10, 19, 14, 22, SKIN, lo=SKIN_D)
    if direction == 'down':
        s.ell(12, 12, 7.5, 8, SKIN, lo=SKIN_D)
        # причёска-каре
        s.rect(3, 8, 21, 14, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.ell(12, 8, 9.5, 6.5, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.rect(3, 11, 8, 22, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.rect(16, 11, 21, 22, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.poly([(6, 9), (18, 9), (18, 12), (13, 10), (9, 13), (6, 12)], HAIR, hi=HAIR_H, lo=HAIR_D, shade=False)
        s.rect(8, 11, 16, 13, HAIR, shade=False)
        s.hline(8, 12, 13, HAIR_D); s.hline(13, 17, 13, HAIR_D)
        # лицо
        s.vline(9, 14, 16, '#2a1520'); s.vline(15, 14, 16, '#2a1520')
        s.dot(9, 14, '#ffffff'); s.dot(15, 14, '#ffffff')
        s.dot(8, 17, '#ff9ab5'); s.dot(16, 17, '#ff9ab5')
        s.hline(11, 14, 18, '#b0505c')
    elif direction == 'up':
        s.ell(12, 12, 7.5, 8, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.rect(3, 8, 21, 14, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.ell(12, 8, 9.5, 6.5, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.rect(3, 11, 21, 22, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.hline(6, 18, 20, HAIR_D); s.vline(12, 9, 20, HAIR_D)
    else:
        s.ell(13, 12, 7, 8, SKIN, lo=SKIN_D)
        s.ell(12, 8, 9, 6.5, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.rect(4, 9, 14, 22, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.rect(13, 8, 20, 11, HAIR, hi=HAIR_H, lo=HAIR_D)
        s.vline(16, 14, 16, '#2a1520'); s.dot(16, 14, '#ffffff')
        s.dot(17, 17, '#d09a85'); s.dot(15, 18, '#ff9ab5')
        s.hline(14, 17, 19, '#b0505c')
    img = s.outline()
    if direction == 'left':
        img = s.flip().outline()
    return img


# ------------------------------------------------------------------ BUFFER
def buffer_(frame=0):
    s = Sprite(30, 46)
    s.rect(9, 36, 14, 43, '#2a2d46'); s.rect(16, 36, 21, 43, '#2a2d46')
    s.rect(8, 42, 15, 46, '#e6ecff', lo='#98a2cf'); s.rect(15, 42, 22, 46, '#e6ecff', lo='#98a2cf')
    s.rect(7, 20, 23, 38, '#5b6ee1', hi='#8e9cf5', lo='#3a47a8')
    s.rect(10, 31, 20, 37, '#4757c4', hi='#6d7bea', lo='#2e3a8c')
    s.rect(13, 21, 14, 27, '#e6ecff', shade=False); s.rect(16, 21, 17, 26, '#e6ecff', shade=False)
    s.rect(3, 22, 8, 33, '#5b6ee1', hi='#8e9cf5', lo='#3a47a8'); s.rect(22, 22, 27, 33, '#5b6ee1', hi='#8e9cf5', lo='#3a47a8')
    s.rect(3, 33, 8, 36, '#e6ecff', lo='#98a2cf'); s.rect(22, 33, 27, 36, '#e6ecff', lo='#98a2cf')
    # голова-экран
    s.ell(15, 11, 11, 10.5, '#dfe6ff', hi='#ffffff', lo='#8f99c8')
    s.ell(15, 11, 8.5, 8, '#171a30', shade=False)
    cyan = '#6ff3ff'
    for i in range(8):
        a = (i / 8) * math.tau
        x = int(round(15 + 6.6 * math.cos(a))); y = int(round(11 + 6.2 * math.sin(a)))
        k = (i - frame * 2) % 8
        col = ['#ffffff', cyan, '#2fa6c4', '#1d5f7a', '#1d3b52', '#1d3b52', '#1d3b52', '#1d3b52'][k]
        s.dot(x, y, col); s.dot(x + 1, y, col)
    s.rect(12, 9, 14, 12, cyan, shade=False); s.rect(17, 9, 19, 12, cyan, shade=False)
    s.hline(13, 18, 14, '#6ff3ff')
    return s.outline()


def buffer_portrait(alt=False):
    s = Sprite(56, 56)
    s.ell(28, 30, 24, 23, '#dfe6ff', hi='#ffffff', lo='#8f99c8')
    s.ell(28, 30, 19, 18, '#171a30', shade=False)
    for i in range(10):
        a = (i / 10) * math.tau
        x = int(round(28 + 15 * math.cos(a))); y = int(round(30 + 14.5 * math.sin(a)))
        col = ['#ffffff', '#6ff3ff', '#2fa6c4', '#1d5f7a'][min(3, i // 2) if not alt else 0]
        s.rect(x - 1, y - 1, x + 2, y + 2, col, shade=False)
    if alt:   # «завис»: x-глаза
        for ex in (20, 35):
            for k in range(6):
                s.dot(ex + k, 24 + k, '#ff6a8a'); s.dot(ex + 5 - k, 24 + k, '#ff6a8a')
        s.hline(22, 34, 38, '#ff6a8a')
    else:
        s.rect(20, 24, 25, 32, '#6ff3ff', shade=False); s.rect(31, 24, 36, 32, '#6ff3ff', shade=False)
        s.rect(22, 26, 24, 29, '#ffffff', shade=False); s.rect(33, 26, 35, 29, '#ffffff', shade=False)
        s.hline(23, 34, 38, '#6ff3ff'); s.hline(24, 33, 39, '#2fa6c4')
    s.rect(14, 50, 42, 56, '#5b6ee1', hi='#8e9cf5')
    return s.outline()


# ------------------------------------------------------------------ ШЕФ ГРИЛЬ
def chef(frame=0):
    s = Sprite(36, 50)
    # ножки-треножник
    s.rect(9, 42, 12, 50, '#33323d'); s.rect(24, 42, 27, 50, '#33323d'); s.rect(16, 44, 20, 50, '#33323d')
    # корпус гриля
    s.ell(18, 34, 13, 11, '#2c2b36', hi='#4d4b5e', lo='#15141b')
    s.rect(7, 36, 29, 43, '#c8332e', hi='#ee6a5e', lo='#8a1f20')      # фартук
    s.rect(15, 38, 21, 42, '#fff2d8', shade=False)
    s.dot(17, 39, '#c8332e'); s.dot(18, 40, '#c8332e'); s.dot(19, 39, '#c8332e')
    # угли
    glow = ['#ff9a2a', '#ffd35a'][frame]
    for x in range(10, 27, 3):
        s.dot(x, 28, glow); s.dot(x + 1, 28, '#ff5a1a')
    # руки
    s.rect(2, 30, 8, 36, '#2c2b36', hi='#4d4b5e'); s.rect(28, 30, 34, 36, '#2c2b36', hi='#4d4b5e')
    s.rect(0, 22, 3, 36, '#d0d0da', hi='#ffffff', lo='#8a8aa0')                           # лопатка
    s.rect(-1 if False else 0, 17, 5, 23, '#ff9a2a', hi='#ffd35a', lo='#c46a12')
    # голова (крышка)
    s.ell(18, 18, 12, 10, '#3a3948', hi='#64627a', lo='#1b1a24')
    s.rect(7, 18, 29, 20, '#2c2b36', shade=False)
    # лицо
    s.rect(11, 14, 16, 19, '#ffffff', shade=False); s.rect(20, 14, 25, 19, '#ffffff', shade=False)
    s.rect(13, 16, 15, 19, '#2a1520', shade=False); s.rect(22, 16, 24, 19, '#2a1520', shade=False)
    s.poly([(10, 12), (17, 14), (17, 15), (10, 14)], '#241a18', shade=False)
    s.poly([(26, 12), (19, 14), (19, 15), (26, 14)], '#241a18', shade=False)
    s.rect(11, 21, 25, 24, '#241a18', hi='#4a3a34'); s.hline(14, 22, 25, '#e06a5a')
    # колпак
    s.ell(11, 7, 5, 5, '#ffffff', lo='#c9c9d8'); s.ell(18, 5, 6, 5.5, '#ffffff', lo='#c9c9d8'); s.ell(25, 7, 5, 5, '#ffffff', lo='#c9c9d8')
    s.rect(9, 8, 27, 11, '#ffffff', lo='#c9c9d8')
    s.hline(9, 27, 10, '#c9c9d8')
    return s.outline()


def chef_portrait(alt=False):
    s = Sprite(56, 56)
    s.ell(28, 34, 24, 20, '#3a3948', hi='#64627a', lo='#1b1a24')
    s.rect(4, 34, 52, 38, '#2c2b36', shade=False)
    s.ell(14, 11, 9, 8, '#ffffff', lo='#c9c9d8'); s.ell(28, 8, 11, 9, '#ffffff', lo='#c9c9d8'); s.ell(42, 11, 9, 8, '#ffffff', lo='#c9c9d8')
    s.rect(10, 14, 46, 21, '#ffffff', lo='#c9c9d8')
    s.rect(14, 26, 24, 36, '#ffffff', shade=False); s.rect(32, 26, 42, 36, '#ffffff', shade=False)
    py = 31 if alt else 30
    s.rect(18, py, 22, py + 5, '#2a1520', shade=False); s.rect(34, py, 38, py + 5, '#2a1520', shade=False)
    if alt:
        s.poly([(10, 22), (26, 28), (26, 25), (10, 19)], '#241a18', shade=False)
        s.poly([(46, 22), (30, 28), (30, 25), (46, 19)], '#241a18', shade=False)
    else:
        s.poly([(11, 24), (25, 26), (25, 23), (11, 22)], '#241a18', shade=False)
        s.poly([(45, 24), (31, 26), (31, 23), (45, 22)], '#241a18', shade=False)
    s.rect(14, 42, 42, 49, '#241a18', hi='#4a3a34'); s.hline(20, 36, 51, '#e06a5a')
    return s.outline()


# ------------------------------------------------------------------ DJ BUG
def djbug(frame=0):
    s = Sprite(32, 50)
    bob = frame
    s.rect(9, 38, 15, 46, '#2d3a6e', hi='#4a5bb0'); s.rect(17, 38, 23, 46, '#2d3a6e', hi='#4a5bb0')
    s.rect(7, 45, 16, 50, '#ff3fa4', hi='#ff9ad0', lo='#a01868'); s.rect(16, 45, 25, 50, '#ff3fa4', hi='#ff9ad0', lo='#a01868')
    s.hline(7, 16, 48, '#ffffff'); s.hline(16, 25, 48, '#ffffff')
    # куртка
    s.rect(6, 23 + bob, 26, 40, '#6a3fb5', hi='#9a6fe8', lo='#3f2378')
    s.rect(15, 24 + bob, 17, 40, '#2fe8c0', shade=False)
    s.hline(6, 26, 36, '#2fe8c0')
    s.rect(1, 25 + bob, 6, 36, '#6a3fb5', hi='#9a6fe8', lo='#3f2378'); s.rect(26, 25 + bob, 31, 36, '#6a3fb5', hi='#9a6fe8', lo='#3f2378')
    s.ell(3, 38, 3.2, 3.2, '#4fd1a5', lo='#2a8a6c')
    s.ell(29, 36, 5, 5, '#15141d', shade=False); s.ell(29, 36, 1.5, 1.5, '#ff3fa4', shade=False)   # пластинка
    # голова
    hy = bob
    s.line = None
    s.vline(11, 1 + hy, 7 + hy, '#2a8a6c'); s.vline(20, 1 + hy, 7 + hy, '#2a8a6c')
    s.ell(11, 1 + hy, 1.6, 1.6, '#ff3fa4', shade=False); s.ell(20, 1 + hy, 1.6, 1.6, '#ff3fa4', shade=False)
    s.ell(16, 14 + hy, 10, 10, '#4fd1a5', hi='#a8ffe0', lo='#2a8a6c')
    s.rect(8, 11 + hy, 24, 17 + hy, '#15141d', shade=False)
    s.rect(9, 12 + hy, 14, 14 + hy, '#2fe8c0', shade=False); s.rect(18, 12 + hy, 23, 14 + hy, '#2fe8c0', shade=False)
    s.hline(12, 20, 21 + hy, '#15141d'); s.hline(13, 19, 22 + hy, '#e06a8a')
    # наушники
    s.rect(4, 11 + hy, 8, 21 + hy, '#ff3fa4', hi='#ff9ad0', lo='#a01868'); s.rect(24, 11 + hy, 28, 21 + hy, '#ff3fa4', hi='#ff9ad0', lo='#a01868')
    s.rect(6, 3 + hy, 26, 6 + hy, '#2a2940', hi='#43405a')
    return s.outline()


def djbug_portrait(alt=False):
    s = Sprite(56, 56)
    s.vline(18, 2, 14, '#2a8a6c'); s.vline(38, 2, 14, '#2a8a6c')
    s.ell(18, 3, 3, 3, '#ff3fa4', shade=False); s.ell(38, 3, 3, 3, '#ff3fa4', shade=False)
    s.ell(28, 32, 22, 21, '#4fd1a5', hi='#a8ffe0', lo='#2a8a6c')
    s.rect(10, 26, 46, 38, '#15141d', shade=False)
    if alt:
        s.rect(13, 28, 24, 32, '#ff3fa4', shade=False); s.rect(32, 28, 43, 32, '#ff3fa4', shade=False)
        s.rect(20, 45, 36, 50, '#e06a8a', shade=False)
    else:
        s.rect(13, 28, 24, 31, '#2fe8c0', shade=False); s.rect(32, 28, 43, 31, '#2fe8c0', shade=False)
        s.hline(24, 32, 46, '#15141d'); s.hline(22, 34, 47, '#e06a8a')
    s.rect(2, 26, 10, 46, '#ff3fa4', hi='#ff9ad0', lo='#a01868'); s.rect(46, 26, 54, 46, '#ff3fa4', hi='#ff9ad0', lo='#a01868')
    s.rect(8, 8, 48, 14, '#2a2940', hi='#43405a')
    return s.outline()


# ------------------------------------------------------------------ ТЁТЯ ЭФИРКА
def aunt(frame=0):
    s = Sprite(34, 54)
    # юбка / тапочки
    s.poly([(8, 30), (26, 30), (30, 49), (4, 49)], '#3d6f84', hi='#6aa3bb', lo='#244454')
    s.rect(7, 48, 15, 54, '#f2c0d8', hi='#ffe4f0', lo='#b57a98'); s.rect(19, 48, 27, 54, '#f2c0d8', hi='#ffe4f0', lo='#b57a98')
    # кофта
    s.rect(8, 21, 26, 34, '#9a5fb0', hi='#c890dc', lo='#613a74')
    s.vline(17, 21, 34, '#613a74')
    for y in (24, 28, 32):
        s.dot(15, y, '#ffe8a8'); s.dot(19, y, '#ffe8a8')
    s.rect(3, 22, 9, 33, '#9a5fb0', hi='#c890dc', lo='#613a74'); s.rect(25, 22, 31, 33, '#9a5fb0', hi='#c890dc', lo='#613a74')
    s.rect(3, 33, 9, 36, SKIN, lo=SKIN_D); s.rect(25, 33, 31, 36, SKIN, lo=SKIN_D)
    # кассета VHS в руке
    s.rect(24, 30 + frame, 33, 38 + frame, '#1c1b25', hi='#3a384c'); s.rect(26, 32 + frame, 31, 35 + frame, '#ffe8a8', shade=False)
    # голова
    s.ell(17, 13, 8.5, 9, SKIN, lo=SKIN_D)
    s.ell(17, 7, 10, 6, '#c9c0ee', hi='#ffffff', lo='#8f86bd')
    s.rect(7, 8, 11, 16, '#c9c0ee', hi='#ffffff', lo='#8f86bd'); s.rect(23, 8, 27, 16, '#c9c0ee', hi='#ffffff', lo='#8f86bd')
    # пучок с антенками
    s.ell(17, 1, 4, 3.4, '#c9c0ee', hi='#ffffff', lo='#8f86bd')
    s.poly([(14, 1), (7, -3 + 3), (8, 0), (15, 2)], '#8a8aa0', shade=False)
    s.line = None
    for dx, sx in ((-1, 12), (1, 22)):
        for k in range(7):
            s.dot(sx + dx * k, 1 - k // 2 if 1 - k // 2 >= 0 else 0, '#8a8aa0')
    s.dot(5, 0, '#ff5ca8'); s.dot(29, 0, '#ff5ca8')
    # очки и лицо
    s.rect(10, 11, 16, 16, '#ffffff', shade=False); s.rect(18, 11, 24, 16, '#ffffff', shade=False)
    s.hline(10, 16, 11, '#7a4a8a'); s.hline(18, 24, 11, '#7a4a8a'); s.hline(10, 16, 16, '#7a4a8a'); s.hline(18, 24, 16, '#7a4a8a')
    s.vline(10, 11, 16, '#7a4a8a'); s.vline(16, 11, 16, '#7a4a8a'); s.vline(18, 11, 16, '#7a4a8a'); s.vline(24, 11, 16, '#7a4a8a')
    s.hline(16, 18, 12, '#7a4a8a')
    s.rect(12, 13, 14, 15, '#2a1520', shade=False); s.rect(20, 13, 22, 15, '#2a1520', shade=False)
    s.hline(14, 20, 20, '#c0506a'); s.dot(9, 18, '#ff9ab5'); s.dot(25, 18, '#ff9ab5')
    return s.outline()


def aunt_portrait(alt=False):
    s = Sprite(56, 56)
    s.ell(28, 12, 14, 9, '#c9c0ee', hi='#ffffff', lo='#8f86bd')
    for sx, ex in ((20, 6), (36, 50)):
        for k in range(15):
            s.dot(int(sx + (ex - sx) * k / 14), 10 - int(k * 0.55), '#8a8aa0')
    s.ell(6, 2, 2.4, 2.4, '#ff5ca8', shade=False); s.ell(50, 2, 2.4, 2.4, '#ff5ca8', shade=False)
    s.ell(28, 32, 20, 21, SKIN, lo=SKIN_D)
    s.ell(28, 22, 21, 11, '#c9c0ee', hi='#ffffff', lo='#8f86bd')
    s.rect(7, 22, 15, 42, '#c9c0ee', hi='#ffffff', lo='#8f86bd'); s.rect(41, 22, 49, 42, '#c9c0ee', hi='#ffffff', lo='#8f86bd')
    for ex in (12, 31):
        s.rect(ex, 28, ex + 14, 40, '#ffffff', shade=False)
        for k in range(15):
            s.dot(ex + k, 28, '#7a4a8a'); s.dot(ex + k, 40, '#7a4a8a')
        for k in range(13):
            s.dot(ex, 28 + k, '#7a4a8a'); s.dot(ex + 14, 28 + k, '#7a4a8a')
    s.hline(26, 31, 31, '#7a4a8a')
    py = 34 if alt else 33
    s.rect(17, py, 21, py + 4, '#2a1520', shade=False); s.rect(36, py, 40, py + 4, '#2a1520', shade=False)
    if alt:
        s.hline(20, 36, 48, '#c0506a'); s.hline(22, 34, 49, '#c0506a'); s.hline(24, 32, 50, '#c0506a')
    else:
        s.hline(22, 34, 47, '#c0506a'); s.hline(24, 32, 48, '#c0506a')
    s.dot(10, 44, '#ff9ab5'); s.dot(46, 44, '#ff9ab5')
    return s.outline()


# ------------------------------------------------------------------ КЛЭПЕР
def claper(frame=0):
    s = Sprite(36, 54)
    s.rect(10, 42, 16, 50, '#1b1a24', hi='#35334a'); s.rect(20, 42, 26, 50, '#1b1a24', hi='#35334a')
    s.rect(8, 49, 17, 54, '#0f0e16', hi='#35334a'); s.rect(19, 49, 28, 54, '#0f0e16', hi='#35334a')
    s.rect(7, 28, 29, 44, '#1b1a24', hi='#35334a', lo='#0c0b11')
    s.poly([(14, 28), (22, 28), (18, 38)], '#f2f2f2', shade=False)
    s.poly([(16, 31), (20, 31), (21, 40), (18, 43), (15, 40)], '#e0302e', hi='#ff7a6e', lo='#8a1a1c')
    s.rect(1, 30, 8, 41, '#1b1a24', hi='#35334a'); s.rect(28, 30, 35, 41, '#1b1a24', hi='#35334a')
    s.rect(1, 41, 8, 44, '#f2f2f2', lo='#b0b0c0'); s.rect(28, 41, 35, 44, '#f2f2f2', lo='#b0b0c0')
    # голова-хлопушка
    s.rect(4, 12, 32, 28, '#1b1a24', hi='#35334a', lo='#0c0b11')
    # лицо
    s.rect(9, 17, 16, 23, '#ffffff', shade=False); s.rect(20, 17, 27, 23, '#ffffff', shade=False)
    s.rect(12, 19, 15, 23, '#1b1a24', shade=False); s.rect(21, 19, 24, 23, '#1b1a24', shade=False)
    s.poly([(8, 15), (17, 18), (17, 19), (8, 17)], '#f2f2f2', shade=False)
    s.poly([(28, 15), (19, 18), (19, 19), (28, 17)], '#f2f2f2', shade=False)
    s.hline(13, 24, 26, '#f2f2f2')
    # верхняя планка (открыта/закрыта)
    if frame == 0:
        poly = [(3, 11), (33, 11), (33, 5), (5, 0)]
        s.poly(poly, '#f2f2f2', hi='#ffffff', lo='#a0a0b8')
        for i in range(5):
            x0 = 7 + i * 6
            s.poly([(x0, 10), (x0 + 3, 10), (x0 + 3, 4), (x0 + 1, 2)], '#1b1a24', shade=False)
    else:
        s.rect(3, 7, 33, 12, '#f2f2f2', hi='#ffffff', lo='#a0a0b8')
        for i in range(6):
            x0 = 5 + i * 5
            s.poly([(x0, 12), (x0 + 3, 12), (x0 + 5, 7), (x0 + 2, 7)], '#1b1a24', shade=False)
    return s.outline()


def claper_portrait(alt=False):
    s = Sprite(56, 56)
    s.rect(4, 14, 52, 52, '#1b1a24', hi='#35334a', lo='#0c0b11')
    if alt:
        s.poly([(2, 12), (54, 12), (54, 4), (6, 0)], '#f2f2f2', hi='#ffffff', lo='#a0a0b8')
    else:
        s.rect(2, 4, 54, 14, '#f2f2f2', hi='#ffffff', lo='#a0a0b8')
    for i in range(7):
        x0 = 6 + i * 7
        if alt:
            s.poly([(x0, 12), (x0 + 4, 12), (x0 + 4, 5), (x0 + 1, 2)], '#1b1a24', shade=False)
        else:
            s.poly([(x0, 14), (x0 + 4, 14), (x0 + 7, 4), (x0 + 3, 4)], '#1b1a24', shade=False)
    s.rect(10, 22, 24, 36, '#ffffff', shade=False); s.rect(32, 22, 46, 36, '#ffffff', shade=False)
    py = 28 if alt else 27
    s.rect(16, py, 22, py + 8, '#1b1a24', shade=False); s.rect(34, py, 40, py + 8, '#1b1a24', shade=False)
    s.poly([(8, 18), (24, 23), (24, 25), (8, 21)], '#f2f2f2', shade=False)
    s.poly([(48, 18), (32, 23), (32, 25), (48, 21)], '#f2f2f2', shade=False)
    if alt:
        s.rect(16, 42, 40, 48, '#f2f2f2', shade=False); s.rect(18, 43, 38, 46, '#1b1a24', shade=False)
    else:
        s.hline(18, 38, 44, '#f2f2f2'); s.hline(20, 36, 45, '#f2f2f2')
    return s.outline()


# ------------------------------------------------------------------ НАДЯ — портреты
def nadya_portrait(expr='normal'):
    s = Sprite(56, 56)
    # плечи / воротник
    s.rect(6, 46, 50, 56, BLK, hi=BLK_H, lo='#15131c')
    s.rect(18, 46, 38, 56, PINK, hi='#ff9fcf', lo='#c93d83')
    s.poly([(18, 46), (38, 46), (28, 54)], '#fff0f7', shade=False)
    # шея, лицо
    s.rect(23, 38, 33, 48, SKIN, lo=SKIN_D)
    s.ell(28, 28, 17, 18, SKIN, lo=SKIN_D)
    # волосы
    s.ell(28, 20, 22, 17, HAIR, hi=HAIR_H, lo=HAIR_D)
    s.rect(6, 22, 16, 46, HAIR, hi=HAIR_H, lo=HAIR_D); s.rect(40, 22, 50, 46, HAIR, hi=HAIR_H, lo=HAIR_D)
    s.poly([(12, 18), (44, 18), (44, 26), (34, 21), (26, 28), (18, 22), (12, 26)], HAIR, hi=HAIR_H, lo=HAIR_D, shade=False)
    s.rect(18, 18, 38, 22, HAIR, shade=False)
    s.hline(14, 26, 27, HAIR_D); s.hline(30, 42, 27, HAIR_D)
    # глаза
    ey = 31
    if expr == 'determined':
        for ex in (17, 34):
            s.rect(ex, ey, ex + 6, ey + 4, '#2a1520', shade=False)
            s.hline(ex - 1, ex + 8, ey - 3, HAIR_D)
        s.hline(21, 31, 44, '#b0505c')
    elif expr == 'shock':
        for ex in (17, 34):
            s.ell(ex + 3, ey + 2, 4.5, 5, '#ffffff', shade=False); s.rect(ex + 2, ey + 1, ex + 5, ey + 5, '#2a1520', shade=False)
        s.ell(28, 45, 3, 3.5, '#8a2f3c', shade=False)
    elif expr == 'happy':
        for ex in (17, 34):
            for k in range(7):
                s.dot(ex + k, ey + 3 - int(2 * math.sin(k / 6 * math.pi)), '#2a1520'); s.dot(ex + k, ey + 4 - int(2 * math.sin(k / 6 * math.pi)), '#2a1520')
        s.rect(22, 42, 34, 44, '#b0505c', shade=False); s.rect(24, 44, 32, 46, '#ffffff', shade=False)
    else:
        for ex in (17, 34):
            s.rect(ex, ey, ex + 5, ey + 6, '#2a1520', shade=False); s.rect(ex + 1, ey + 1, ex + 3, ey + 3, '#ffffff', shade=False)
        s.hline(24, 32, 44, '#b0505c')
    s.rect(14, 39, 18, 41, '#ff9ab5', shade=False); s.rect(38, 39, 42, 41, '#ff9ab5', shade=False)
    return s.outline()
