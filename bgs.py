import numpy as np, random, math
from PIL import Image, ImageDraw

W, H = 480, 270
FX0, FY0, FX1, FY1 = 44, 64, 436, 228          # пол
TOP_Y0 = 20                                      # верх стены
DOOR_X0, DOOR_X1 = 216, 264                      # вертикальные двери
DOOR_Y0, DOOR_Y1 = 116, 176                      # горизонтальные двери


def C(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


class Canvas:
    def __init__(self):
        self.a = np.zeros((H, W, 3), np.float32)
        self.rng = np.random.default_rng(7)

    def rect(self, x0, y0, x1, y1, c):
        self.a[y0:y1, x0:x1] = C(c) if isinstance(c, str) else np.array(c, np.float32)

    def add(self, x0, y0, x1, y1, c, k):
        self.a[y0:y1, x0:x1] = np.clip(self.a[y0:y1, x0:x1] + C(c) * k, 0, 255)

    def mul(self, x0, y0, x1, y1, k):
        self.a[y0:y1, x0:x1] *= k

    def hline(self, x0, x1, y, c):
        if 0 <= y < H: self.a[y, x0:x1] = C(c)

    def vline(self, x, y0, y1, c):
        if 0 <= x < W: self.a[y0:y1, x] = C(c)

    def noise(self, x0, y0, x1, y1, amt, seed=0):
        r = np.random.default_rng(seed)
        n = r.integers(-1, 2, (y1 - y0, x1 - x0, 1)).astype(np.float32) * amt
        self.a[y0:y1, x0:x1] = np.clip(self.a[y0:y1, x0:x1] + n, 0, 255)

    def tiles(self, x0, y0, x1, y1, c1, c2, size=16, edge=True, seed=1):
        r = random.Random(seed)
        for ty in range(y0, y1, size):
            for tx in range(x0, x1, size):
                alt = ((tx - x0) // size + (ty - y0) // size) % 2
                base = C(c1 if alt == 0 else c2) * (1 + r.uniform(-.03, .03))
                ex, ey = min(tx + size, x1), min(ty + size, y1)
                self.a[ty:ey, tx:ex] = base
                if edge:
                    self.a[ty, tx:ex] = np.clip(base * 1.22, 0, 255)
                    self.a[ty:ey, tx] = np.clip(base * 1.12, 0, 255)
                    self.a[ey - 1, tx:ex] = base * .72
                    self.a[ty:ey, ex - 1] = base * .8

    def glow(self, cx, cy, r, c, k=1.0, ry=None):
        ry = ry or r
        yy, xx = np.mgrid[0:H, 0:W]
        d = np.sqrt(((xx - cx) / r) ** 2 + ((yy - cy) / ry) ** 2)
        m = np.clip(1 - d, 0, 1) ** 1.6 * k
        # квантуем освещение в ступени — «пиксельный» свет
        m = np.round(m * 14) / 14
        self.a = np.clip(self.a + m[..., None] * C(c), 0, 255)

    def vignette(self, k=.55):
        yy, xx = np.mgrid[0:H, 0:W]
        d = np.sqrt(((xx - W / 2) / (W * .62)) ** 2 + ((yy - 146) / (H * .62)) ** 2)
        m = 1 - np.clip(d - .45, 0, 1) * k * 1.4
        m = np.round(m * 12) / 12
        self.a *= m[..., None]

    def image(self):
        self.a[:, :24] = 0; self.a[:, 456:] = 0; self.a[:TOP_Y0] = 0; self.a[252:] = 0
        return Image.fromarray(np.clip(self.a, 0, 255).astype(np.uint8), 'RGB')


# мини-шрифт 3x5
F35 = {
    'O': ['111', '101', '101', '101', '111'], 'N': ['101', '111', '111', '111', '101'], 'A': ['010', '101', '111', '101', '101'],
    'I': ['111', '010', '010', '010', '111'], 'R': ['110', '101', '110', '101', '101'],
    '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['110', '001', '010', '100', '111'],
    '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'],
    '6': ['011', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
    '9': ['111', '101', '111', '001', '110'], 'K': ['101', '101', '110', '101', '101'], 'E': ['111', '100', '110', '100', '111'],
    'U': ['101', '101', '101', '101', '111'], 'T': ['111', '010', '010', '010', '010'], 'C': ['111', '100', '100', '100', '111'],
    'H': ['101', '101', '111', '101', '101'], 'D': ['110', '101', '101', '101', '110'], 'M': ['101', '111', '111', '101', '101'],
    'P': ['111', '101', '111', '100', '100'], 'S': ['111', '100', '111', '001', '111'], 'L': ['100', '100', '100', '100', '111'],
    'B': ['110', '101', '110', '101', '110'], 'G': ['111', '100', '101', '101', '111'], 'F': ['111', '100', '110', '100', '100'],
    'X': ['101', '101', '010', '101', '101'], 'V': ['101', '101', '101', '101', '010'], 'W': ['101', '101', '111', '111', '101'],
    'Y': ['101', '101', '010', '010', '010'], 'Z': ['111', '001', '010', '100', '111'], '-': ['000', '000', '111', '000', '000'],
    ' ': ['000'] * 5,
}


def text(cv, x, y, s, col, scale=1):
    c = C(col)
    for ch in s:
        g = F35.get(ch.upper(), F35[' '])
        for r, row in enumerate(g):
            for k, v in enumerate(row):
                if v == '1':
                    cv.a[y + r * scale:y + (r + 1) * scale, x + k * scale:x + (k + 1) * scale] = c
        x += 4 * scale


# ------------------------------------------------------------ каркас комнаты
def frame(cv, exits, wall_c, wall_hi, wall_lo, floor_edge_shadow=.55):
    """Рисует боковые/нижние стены, двери и тень под верхней стеной. exits: set из 'L','R','T','B'."""
    # внешние стены (боковые и нижняя)
    cv.rect(24, TOP_Y0, 44, 252, wall_c); cv.rect(436, TOP_Y0, 456, 252, wall_c); cv.rect(44, 228, 436, 252, wall_c)
    cv.a[TOP_Y0:252, 24:44] = C(wall_c) * .82
    cv.a[TOP_Y0:252, 436:456] = C(wall_c) * .82
    cv.hline(24, 456, 244, wall_lo); cv.hline(24, 456, 243, wall_hi)
    cv.a[228:243, 24:456] = C(wall_c) * .9
    cv.vline(43, TOP_Y0, 244, wall_hi); cv.vline(436, TOP_Y0, 244, wall_lo)
    cv.hline(44, 436, 228, wall_lo)
    # тень от верхней стены на пол
    for i in range(10):
        cv.a[FY0 + i, FX0:FX1] *= 1 - floor_edge_shadow * (1 - i / 10) * .8
    for i in range(6):
        cv.a[FY0:FY1, FX0 + i] *= 1 - .35 * (1 - i / 6)
        cv.a[FY0:FY1, FX1 - 1 - i] *= 1 - .35 * (1 - i / 6)
    # двери
    dark = '#07060c'
    if 'L' in exits:
        cv.rect(24, DOOR_Y0, 44, DOOR_Y1, dark); cv.rect(24, DOOR_Y0 - 4, 44, DOOR_Y0, wall_hi); cv.rect(24, DOOR_Y1, 44, DOOR_Y1 + 4, wall_lo)
        cv.rect(24, DOOR_Y0 + 4, 44, DOOR_Y1 - 4, '#0d0b16')
    if 'R' in exits:
        cv.rect(436, DOOR_Y0, 456, DOOR_Y1, dark); cv.rect(436, DOOR_Y0 - 4, 456, DOOR_Y0, wall_hi); cv.rect(436, DOOR_Y1, 456, DOOR_Y1 + 4, wall_lo)
        cv.rect(436, DOOR_Y0 + 4, 456, DOOR_Y1 - 4, '#0d0b16')
    if 'T' in exits:
        cv.rect(DOOR_X0 - 4, TOP_Y0, DOOR_X1 + 4, FY0, wall_hi); cv.rect(DOOR_X0, TOP_Y0 + 4, DOOR_X1, FY0, dark)
        cv.rect(DOOR_X0, TOP_Y0 + 8, DOOR_X1, FY0, '#0d0b16')
    if 'B' in exits:
        cv.rect(DOOR_X0, FY1, DOOR_X1, 252, dark); cv.rect(DOOR_X0 - 4, FY1, DOOR_X0, 244, wall_hi); cv.rect(DOOR_X1, FY1, DOOR_X1 + 4, 244, wall_lo)
        cv.rect(DOOR_X0, FY1 + 2, DOOR_X1, 244, '#0d0b16')


def arrow(cv, x, y, d, col='#ffe94a'):
    c = C(col)
    pts = {'L': [(0, 3), (1, 2), (1, 3), (1, 4), (2, 1), (2, 3), (2, 5), (3, 3), (4, 3), (5, 3)],
           'R': [(5, 3), (4, 2), (4, 3), (4, 4), (3, 1), (3, 3), (3, 5), (2, 3), (1, 3), (0, 3)],
           'U': [(3, 0), (2, 1), (3, 1), (4, 1), (1, 2), (3, 2), (5, 2), (3, 3), (3, 4), (3, 5)],
           'D': [(3, 5), (2, 4), (3, 4), (4, 4), (1, 3), (3, 3), (5, 3), (3, 2), (3, 1), (3, 0)]}[d]
    for px, py in pts: cv.a[y + py, x + px] = c


def exit_arrows(cv, exits, col='#ffe94a'):
    if 'L' in exits: arrow(cv, 30, 143, 'L', col)
    if 'R' in exits: arrow(cv, 444, 143, 'R', col)
    if 'T' in exits: arrow(cv, 237, 30, 'U', col)
    if 'B' in exits: arrow(cv, 237, 236, 'D', col)


# ------------------------------------------------------------ комнаты
def bg_studio(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#231a3d', '#2b2150', 16, seed=2)
    cv.noise(FX0, FY0, FX1, FY1, 2, 3)
    # сцена
    cv.rect(150, 104, 330, 178, '#3a2060'); cv.tiles(152, 106, 328, 176, '#4a2a7a', '#52308a', 8, seed=4)
    for x in range(150, 330): cv.a[104, x] = C('#ff5ca8'); cv.a[177, x] = C('#ff5ca8')
    for y in range(104, 178): cv.a[y, 150] = C('#ff5ca8'); cv.a[y, 329] = C('#ff5ca8')
    cv.hline(151, 329, 105, '#ffaad8'); cv.hline(151, 329, 178, '#8a2a5a')
    # кабели
    for i, (x0, y0, x1, y1) in enumerate(((60, 220, 150, 170), (330, 170, 420, 215), (120, 66, 150, 110))):
        for t in range(40):
            u = t / 39; x = int(x0 + (x1 - x0) * u); y = int(y0 + (y1 - y0) * u + math.sin(u * math.pi) * 8)
            cv.a[y:y + 2, x:x + 2] = C('#0d0a18')
    # стена: настроечная таблица
    wall = ['#bcbcbc', '#bcbc2a', '#2abcbc', '#2abc2a', '#bc2abc', '#bc2a2a', '#2a2abc']
    bw = (FX1 - FX0 + 40) / 7
    for i, c in enumerate(wall):
        x0 = int(24 + i * bw); x1 = int(24 + (i + 1) * bw)
        cv.rect(x0, TOP_Y0, x1, FY0, c)
    cv.mul(24, TOP_Y0, 456, FY0, .42)
    for y in range(TOP_Y0, FY0, 2): cv.a[y, 24:456] *= .93      # строчная развёртка
    cv.rect(24, 52, 456, FY0, '#15112a'); cv.hline(24, 456, 52, '#8a4fe8'); cv.hline(24, 456, 53, '#3a2060')
    for x in range(24, 456, 12): cv.vline(x, 54, FY0, '#1d1738')
    # табло ON AIR
    cv.rect(212, 24, 268, 44, '#2a0a10'); cv.rect(213, 25, 267, 43, '#d82a2a'); cv.rect(214, 26, 266, 29, '#ff7a6a')
    text(cv, 220, 31, 'ON AIR', '#ffffff', 2) if False else text(cv, 223, 32, 'ON AIR', '#ffffff', 2)
    cv.glow(240, 34, 70, '#ff3a3a', .22, 30)
    frame(cv, exits, '#33245a', '#7a58b8', '#150e2a')
    exit_arrows(cv, exits)
    cv.glow(240, 140, 150, '#ff5ca8', .22, 80)
    cv.vignette(.5)
    return cv.image()


def bg_prison(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#2c313d', '#313745', 24, seed=5)
    cv.noise(FX0, FY0, FX1, FY1, 3, 6)
    r = random.Random(9)
    for _ in range(10):     # трещины
        x, y = r.randrange(FX0 + 10, FX1 - 10), r.randrange(FY0 + 12, FY1 - 10)
        for _ in range(r.randrange(6, 16)):
            cv.a[y, x] = C('#151821'); x += r.choice([-1, 0, 1, 1]); y += r.choice([0, 1, 1])
    for _ in range(5):      # пятна
        cv.glow(r.randrange(60, 420), r.randrange(80, 220), r.randrange(10, 24), '#0a0a12', -.5 if False else .0)
        cv.mul(r.randrange(60, 400), r.randrange(80, 210), r.randrange(410, 430), r.randrange(212, 226), 1.0)
    for x in range(FX0, FX1, 20):     # жёлтая разметка
        cv.rect(x, 144, x + 12, 148, '#c9a62a'); cv.hline(x, x + 12, 144, '#ffd84a'); cv.hline(x, x + 12, 147, '#8a6a12')
    # стена: бетонные блоки
    cv.tiles(24, TOP_Y0, 456, FY0, '#3a404e', '#434a5a', 12, seed=6)
    for x in range(40, 440, 100):
        cv.rect(x, 26, x + 30, 44, '#05060a'); cv.hline(x, x + 30, 26, '#7a8296'); cv.hline(x, x + 30, 44, '#7a8296')
        for k in range(x + 4, x + 30, 7): cv.vline(k, 26, 44, '#9aa4ba')
    cv.rect(24, 56, 456, FY0, '#232733'); cv.hline(24, 456, 56, '#6a7288')
    for x in (100, 360):     # тревожные лампы
        cv.rect(x, 28, x + 14, 36, '#5a1612'); cv.rect(x + 1, 29, x + 13, 32, '#ff3b2a')
    frame(cv, exits, '#2a2f3a', '#6a7288', '#10131a')
    exit_arrows(cv, exits, '#c9a62a')
    cv.glow(240, 120, 200, '#ff3b2a', .06, 100)
    cv.vignette(.62)
    return cv.image()


def bg_dinner(exits):
    cv = Canvas()
    # паркет
    for y in range(FY0, FY1, 8):
        for x in range(FX0, FX1, 16):
            off = 8 if ((y - FY0) // 8) % 2 else 0
            base = C('#5a3a28') * (1 + random.Random(x * 7 + y).uniform(-.08, .08))
            x0 = x - off
            cv.a[y:y + 8, max(FX0, x0):min(FX1, x0 + 16)] = base
            cv.a[y, max(FX0, x0):min(FX1, x0 + 16)] = base * 1.25
            cv.a[y + 7, max(FX0, x0):min(FX1, x0 + 16)] = base * .6
            if FX0 <= x0 < FX1: cv.a[y:y + 8, x0] = base * .65
    # ковёр
    cv.rect(104, 88, 376, 186, '#c9a24a'); cv.rect(107, 91, 373, 183, '#5a1626')
    cv.rect(112, 96, 368, 178, '#7a1c32')
    for x in range(116, 364, 12):
        for y in (100, 168): cv.a[y:y + 4, x:x + 4] = C('#c9a24a'); cv.a[y + 1:y + 3, x + 1:x + 3] = C('#ffe08a')
    for y in range(106, 164, 12):
        for x in (116, 352): cv.a[y:y + 4, x:x + 4] = C('#c9a24a')
    cv.noise(104, 88, 376, 186, 3, 8)
    # стена
    cv.rect(24, TOP_Y0, 456, FY0, '#5a2236')
    for x in range(24, 456, 8):
        cv.rect(x, TOP_Y0, x + 3, 50, '#6a2a40')
    for x in range(28, 456, 24):
        for y in (28, 40): cv.a[y:y + 3, x:x + 3] = C('#8a4058')
    cv.rect(24, 50, 456, FY0, '#3a1624'); cv.hline(24, 456, 50, '#c9a24a'); cv.hline(24, 456, 51, '#7a5a1a')
    for x in range(30, 456, 20): cv.rect(x, 54, x + 14, FY0, '#4a1c2e'); cv.hline(x, x + 14, 54, '#7a3a50')
    # окна
    for wx in (62, 340):
        cv.rect(wx - 3, 22, wx + 53, 50, '#c9a24a'); cv.rect(wx, 25, wx + 50, 50, '#0a0d28')
        for k in range(8): cv.a[28 + (k * 7) % 18, wx + 4 + (k * 11) % 44] = C('#e8e8ff')
        cv.rect(wx + 24, 25, wx + 26, 50, '#c9a24a')
        cv.rect(wx - 6, 22, wx + 6, 50, '#8a1c2e'); cv.rect(wx + 44, 22, wx + 56, 50, '#8a1c2e')
        for k in range(0, 28, 4): cv.vline(wx - 4 + k // 4 * 3, 22, 50, '#a63a48')
    frame(cv, exits, '#42182a', '#8a4058', '#1a0a12')
    exit_arrows(cv, exits, '#ffe08a')
    cv.glow(240, 130, 200, '#ffb04a', .18, 90)
    cv.vignette(.55)
    return cv.image()


def bg_hall(exits):
    cv = Canvas()
    rr = np.random.default_rng(11)
    pal = [C('#2a2f58'), C('#323868'), C('#262a50')]
    for y in range(FY0, FY1):
        for x in range(FX0, FX1, 1):
            pass
    base = rr.integers(0, 3, (FY1 - FY0, FX1 - FX0))
    arr = np.array(pal)[base]
    cv.a[FY0:FY1, FX0:FX1] = arr
    # ромбы-каналы
    for cx in range(92, 430, 76):
        for cy in (100, 172):
            for d in range(26):
                for sx, sy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
                    px, py = cx + sx * (26 - d) - 0, cy + sy * d
                    if FX0 <= px < FX1 and FY0 <= py < FY1: cv.a[py, px] = C('#5a64b0')
            text(cv, cx - 3, cy - 3, str(((cx // 76 + cy // 36) % 9) + 1), '#8a94e0', 1)
    # центральная дорожка
    cv.rect(FX0, 130, FX1, 164, '#4a2a68'); cv.hline(FX0, FX1, 130, '#ff5ca8'); cv.hline(FX0, FX1, 163, '#ff5ca8')
    cv.rect(DOOR_X0 - 6, FY0, DOOR_X1 + 6, FY1, '#4a2a68')
    for x in (DOOR_X0 - 6, DOOR_X1 + 5): cv.vline(x, FY0, FY1, '#ff5ca8')
    cv.noise(FX0, FY0, FX1, FY1, 3, 12)
    # стена из экранов
    for sx in range(24, 456, 20):
        for sy in range(TOP_Y0, FY0 - 4, 11):
            c = ['#6a8ad8', '#d86aa8', '#6ad8a8', '#d8c86a', '#8a6ad8'][(sx // 20 * 3 + sy // 11 * 7) % 5]
            cv.rect(sx + 1, sy + 1, sx + 18, sy + 10, '#14131e'); cv.rect(sx + 2, sy + 2, sx + 17, sy + 9, c)
            cv.rect(sx + 2, sy + 2, sx + 17, sy + 3, lighten_np(c))
    cv.mul(24, TOP_Y0, 456, FY0, .6)
    cv.rect(24, 56, 456, FY0, '#171528'); cv.hline(24, 456, 56, '#6a64b0')
    frame(cv, exits, '#262445', '#6a64b0', '#0e0d1c')
    exit_arrows(cv, exits)
    cv.glow(240, 120, 220, '#6a8ad8', .14, 100)
    cv.vignette(.55)
    return cv.image()


def lighten_np(c):
    v = C(c) * 1.3
    return tuple(np.clip(v, 0, 255))


def bg_kitchen(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#dfe8e8', '#3a8a8a', 16, seed=13)
    cv.mul(FX0, FY0, FX1, FY1, .58)
    cv.noise(FX0, FY0, FX1, FY1, 2, 14)
    # лужа/пятна
    for (cx, cy, r) in ((130, 190, 14), (340, 110, 10)):
        cv.glow(cx, cy, r, '#8aaac0', .35)
    # стена: кафель
    cv.tiles(24, TOP_Y0, 456, FY0, '#c8d4d8', '#bccace', 8, seed=15)
    cv.mul(24, TOP_Y0, 456, FY0, .7)
    cv.rect(24, 48, 456, FY0, '#2a6a6a'); cv.hline(24, 456, 48, '#6ac8c0'); cv.hline(24, 456, 49, '#8ae0d8')
    cv.noise(24, 48, 456, FY0, 2, 16)
    # окно
    cv.rect(332, 22, 400, 46, '#c8d4d8'); cv.rect(335, 25, 397, 43, '#8ac8f0'); cv.rect(335, 25, 397, 30, '#bce0ff')
    cv.vline(366, 25, 43, '#c8d4d8'); cv.glow(366, 40, 60, '#bce0ff', .12, 40)
    # сковородки на рейке
    cv.rect(100, 26, 210, 28, '#8a94ac')
    for i, x in enumerate((106, 126, 150, 176, 196)):
        cv.rect(x, 28, x + 1, 33 + i % 2 * 3, '#6a7288'); cv.rect(x - 6, 33 + i % 2 * 3, x + 8, 41 + i % 2 * 3, '#2e2d3f'); cv.hline(x - 6, x + 8, 33 + i % 2 * 3, '#6a6e88')
    frame(cv, exits, '#33727a', '#7ad0d0', '#133036')
    exit_arrows(cv, exits, '#ff9a2a')
    cv.glow(240, 140, 200, '#fff2c8', .12, 90)
    cv.vignette(.4)
    return cv.image()


def bg_radio(exits):
    cv = Canvas()
    cv.rect(FX0, FY0, FX1, FY1, '#171230')
    cv.noise(FX0, FY0, FX1, FY1, 2, 17)
    for x in range(FX0, FX1, 24): cv.vline(x, FY0, FY1, '#2a2058')
    for y in range(FY0, FY1, 24): cv.hline(FX0, FX1, y, '#2a2058')
    # эквалайзер на полу
    for i in range(26):
        h = 6 + (i * 37) % 28
        x = 60 + i * 14
        c = ['#ff3fa4', '#2fe8c0', '#8a4fe8'][i % 3]
        cv.rect(x, 205 - h, x + 8, 205, darken_np(c, .45)); cv.rect(x, 205 - h, x + 8, 207 - h, c)
    # звукопоглотитель на стене
    for x in range(24, 456, 10):
        for y in range(TOP_Y0, FY0, 10):
            c = ((x // 10 + y // 10) % 2)
            cv.rect(x, y, x + 10, y + 10, '#2a2240' if c else '#201a36')
            cv.a[y:y + 10, x] = C('#3a3060'); cv.a[y, x:x + 10] = C('#3a3060')
            cv.a[y + 9, x:x + 10] = C('#0e0b1c'); cv.a[y:y + 10, x + 9] = C('#0e0b1c')
    # неон
    cv.rect(24, 52, 456, 54, '#2fe8c0'); cv.glow(240, 53, 220, '#2fe8c0', .12, 14)
    cv.rect(24, 56, 456, FY0, '#0e0b1c')
    cv.rect(80, 24, 180, 46, '#14102a'); cv.rect(82, 26, 178, 44, '#ff3fa4')
    cv.rect(84, 28, 176, 42, '#14102a')
    text(cv, 92, 31, 'RADIO', '#ff9ad0', 2); text(cv, 142, 31, '104', '#2fe8c0', 2)
    cv.glow(130, 34, 90, '#ff3fa4', .2, 30)
    frame(cv, exits, '#241c46', '#6a4ab8', '#0c0818')
    exit_arrows(cv, exits, '#2fe8c0')
    cv.glow(240, 140, 150, '#8a4fe8', .16, 80)
    cv.vignette(.55)
    return cv.image()


def darken_np(c, k):
    return tuple(C(c) * (1 - k))


def bg_archive(exits):
    cv = Canvas()
    for y in range(FY0, FY1, 12):
        for x in range(FX0, FX1, 48):
            off = ((y - FY0) // 12 % 3) * 16
            base = C('#6a4a30') * (1 + random.Random(x + y * 3).uniform(-.1, .1))
            x0 = x - off
            cv.a[y:y + 12, max(FX0, x0):min(FX1, x0 + 48)] = base
            cv.a[y, max(FX0, x0):min(FX1, x0 + 48)] = base * 1.2
            cv.a[y + 11, max(FX0, x0):min(FX1, x0 + 48)] = base * .6
            if FX0 <= x0 < FX1: cv.a[y:y + 12, x0] = base * .65
    cv.noise(FX0, FY0, FX1, FY1, 2, 18)
    # ковёр
    cv.rect(150, 100, 330, 190, '#2a5a52'); cv.rect(154, 104, 326, 186, '#3a7a6a')
    for x in range(160, 320, 10):
        cv.a[110:112, x:x + 5] = C('#e0c070'); cv.a[178:180, x:x + 5] = C('#e0c070')
    cv.noise(150, 100, 330, 190, 3, 19)
    # стена
    cv.rect(24, TOP_Y0, 456, FY0, '#2a4a3a')
    for x in range(24, 456, 14): cv.rect(x, TOP_Y0, x + 2, FY0, '#33594a')
    cv.rect(24, 50, 456, FY0, '#4a3220'); cv.hline(24, 456, 50, '#c8a070'); cv.hline(24, 456, 51, '#7a5a3a')
    for x in range(30, 456, 26): cv.rect(x, 54, x + 20, FY0, '#3a2616'); cv.hline(x, x + 20, 54, '#7a5a3a')
    # часы-окно
    cv.rect(212, 22, 268, 46, '#c8a070'); cv.rect(215, 25, 265, 46, '#0a1830')
    for k in range(7): cv.a[28 + (k * 5) % 16, 218 + (k * 13) % 44] = C('#ffffff')
    frame(cv, exits, '#3a2a1c', '#8a6a42', '#160f08')
    exit_arrows(cv, exits, '#ffe08a')
    cv.glow(240, 130, 190, '#ffc86a', .16, 90)
    cv.vignette(.6)
    return cv.image()


def bg_backstage(exits):
    cv = Canvas()
    for y in range(FY0, FY1, 16):
        base = C('#4a3a2e')
        for x in range(FX0, FX1, 1): pass
        for px in range(FX0, FX1, 64):
            b = base * (1 + random.Random(px + y).uniform(-.08, .08))
            cv.a[y:y + 16, px:min(FX1, px + 64)] = b
            cv.a[y, px:min(FX1, px + 64)] = b * 1.2; cv.a[y + 15, px:min(FX1, px + 64)] = b * .6
    cv.noise(FX0, FY0, FX1, FY1, 3, 20)
    # метки скотчем
    for (x, y, c) in ((120, 100, '#ff5ca8'), (200, 180, '#6ff3ff'), (350, 120, '#ffe94a'), (300, 190, '#8aef9a')):
        for k in range(10):
            cv.a[y + k:y + k + 2, x + k:x + k + 2] = C(c); cv.a[y + k:y + k + 2, x + 9 - k:x + 11 - k] = C(c)
    # кулисы
    cv.rect(24, TOP_Y0, 456, FY0, '#4a0f1c')
    for x in range(24, 456, 10):
        k = .75 + .25 * math.sin(x * .5)
        cv.rect(x, TOP_Y0, x + 10, FY0, tuple(C('#8a1c30') * k))
        cv.a[TOP_Y0:FY0, x] *= .7
    cv.rect(24, 54, 456, FY0, '#2a0810')
    cv.rect(24, TOP_Y0, 456, 26, '#c9a24a'); cv.hline(24, 456, 26, '#7a5a1a')
    for x in range(24, 456, 14): cv.rect(x, 26, x + 4, 31, '#c9a24a')
    # канаты
    frame(cv, exits, '#2a1418', '#7a3a50', '#10080a')
    exit_arrows(cv, exits, '#ffe08a')
    cv.glow(240, 130, 160, '#fff2c8', .2, 90)
    cv.vignette(.65)
    return cv.image()


def bg_control(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#16202e', '#1b2838', 24, seed=21)
    cv.noise(FX0, FY0, FX1, FY1, 2, 22)
    for x in range(FX0, FX1, 24): cv.vline(x, FY0, FY1, '#2a8aa8')
    for y in range(FY0, FY1, 24): cv.hline(FX0, FX1, y, '#2a8aa8')
    cv.mul(FX0, FY0, FX1, FY1, .75)
    # круг
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - 240) / 74.) ** 2 + ((yy - 146) / 44.) ** 2)
    ring = (d < 1.0) & (d > .92); ring2 = (d < .72) & (d > .66)
    cv.a[ring] = C('#6ff3ff'); cv.a[ring2] = C('#8a4fe8')
    cv.a[(d < .66)] = cv.a[(d < .66)] * .6 + C('#0a2a3a') * .4
    # стена из экранов
    cv.rect(24, TOP_Y0, 456, FY0, '#0a0e18')
    for sx in range(28, 452, 52):
        cv.rect(sx, 24, sx + 48, 50, '#222c44'); cv.rect(sx + 2, 26, sx + 46, 48, '#04080e')
        for k in range(5):
            h = 3 + (sx * (k + 3)) % 14
            cv.rect(sx + 5 + k * 8, 46 - h, sx + 11 + k * 8, 46, ['#6ff3ff', '#8aef9a', '#ff5ca8'][(k + sx // 52) % 3])
        cv.hline(sx + 4, sx + 44, 30, '#2a8aa8')
    cv.rect(24, 54, 456, FY0, '#141b2c'); cv.hline(24, 456, 54, '#6ff3ff')
    frame(cv, exits, '#1c2a42', '#4a8ab8', '#080c14')
    exit_arrows(cv, exits, '#6ff3ff')
    cv.glow(240, 146, 150, '#6ff3ff', .2, 80)
    cv.vignette(.55)
    return cv.image()


def bg_secret(exits):
    cv = Canvas()
    cv.tiles(FX0, FY0, FX1, FY1, '#2a1838', '#32204a', 24, seed=33)
    cv.noise(FX0, FY0, FX1, FY1, 3, 34)
    cv.rect(110, 96, 370, 204, '#5a1c3a'); cv.rect(114, 100, 366, 200, '#7a2650')
    for x in range(120, 360, 16): cv.a[104:108, x:x + 6] = C('#ff9ac8')
    for x in range(120, 360, 16): cv.a[192:196, x:x + 6] = C('#ff9ac8')
    cv.noise(110, 96, 370, 204, 3, 35)
    # стена-окно с ночным городом
    cv.rect(24, TOP_Y0, 456, FY0, '#0a0a24')
    rnd = random.Random(7)
    for _ in range(70):
        cv.a[rnd.randint(22, 46), rnd.randint(28, 452)] = C('#e8e8ff')
    for bx in range(28, 452, 22):
        h = rnd.randint(6, 16)
        cv.rect(bx, 50 - h, bx + 18, 50, '#14143a')
        for wy in range(50 - h + 2, 48, 4):
            for wx in (bx + 3, bx + 9, bx + 14):
                if rnd.random() < .6: cv.a[wy:wy + 2, wx:wx + 2] = C('#ffe08a')
    cv.rect(24, 50, 456, FY0, '#3a1c4a'); cv.hline(24, 456, 50, '#ff9ac8'); cv.hline(24, 456, 51, '#8a3a70')
    for x in range(30, 456, 14):
        cv.a[56:59, x:x + 3] = C(['#ff7ac0', '#42e8ff', '#ffe94a', '#8aef9a'][(x // 14) % 4])
    cv.hline(24, 456, 55, '#c8b0e0')
    frame(cv, exits, '#2a1438', '#8a4aa8', '#0e0614')
    exit_arrows(cv, exits, '#ff9ac8')
    cv.glow(240, 150, 190, '#ff7ac0', .2, 90)
    cv.vignette(.55)
    return cv.image()


BGS = {'studio': bg_studio, 'prison': bg_prison, 'dinner': bg_dinner, 'hall': bg_hall, 'kitchen': bg_kitchen,
       'radio': bg_radio, 'archive': bg_archive, 'backstage': bg_backstage, 'control': bg_control, 'secret': bg_secret}
