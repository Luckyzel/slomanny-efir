"""Размеры комнат: растягиваем / сжимаем готовый фон полосами, кратными 48 px (период плитки пола).
Операции описываются в координатах ОРИГИНАЛЬНОГО фона 480x270:
  (pos, +d)  вставить d px, скопировав полосу [pos, pos+d) (после неё всё сдвигается)
  (pos, -n)  вырезать полосу [pos, pos+n)
"""
import numpy as np
from PIL import Image

FX0, FY0 = 44, 64
SIDE_SRC = (184, 228)   # ровный кусок боковой стены ниже двери — им наращиваем стены по высоте

# id: dict(x=[ops], y=[ops]); op = (pos, d) | (pos, d, src, srcw): вставить d px в позицию pos, размножив полосу [src, src+srcw)
GEO = {
    # большие
    'hall':      dict(x=[(51, 78, 51, 78), (279, 78, 279, 78)]),                  # вестибюль 636x270, лестница наверх (шаг ромбов = 78)
    'studio':    dict(x=[(92, 96, 92, 32), (380, 96, 380, 32)]),                  # съёмочный павильон 672x270
    'prison':    dict(x=[(92, 192, 92, 96), (332, 192, 332, 96)]),                # длинный коридор камер 864x270
    'dinner':    dict(x=[(92, 96, 60, 32), (392, 96, 392, 32)]),                  # банкетный зал 672x270
    'archive':   dict(y=[(100, 96, 76, 24)]),                                     # высокое хранилище 480x366
    'static':    dict(x=[(92, 96), (284, 96)], y=[(112, 96, 112, 48)]),           # пустошь 672x366
    'backstage': dict(x=[(92, 96), (284, 96)]),                                   # закулисье 672x270
    'gameshow':  dict(x=[(92, 96, 92, 48), (380, 96, 380, 48)]),                                   # студия-шоу 672x270
    'kitchen':   dict(x=[(284, 96)]),                                             # кухня 576x270
    'upper':     dict(x=[(92, 96), (284, 192, 284, 96)]),                         # верхний коридор 768x270
    # маленькие кладовки: узкие и невысокие
    'pantry':    dict(x=[(92, -96), (284, -144)]),                                # 240x270, узкая и высокая
    'booth':     dict(x=[(92, -96)], y=[(112, -48), (160, -48)]),                 # 384x174, широкая и низкая
    'office':    dict(x=[(92, -96)], y=[(112, -48)]),                             # 384x222
    # бывшие белые комнаты
    'blank1':    dict(x=[(284, -96)]),                                            # 384x270 холодильная камера
    'blank3':    dict(x=[(284, 96, 284, 96)]),                                    # 576x270 читальный зал
    'blank5':    dict(x=[(92, -96)]),                                             # 384x270 игровая
    'blank6':    dict(x=[(92, 96, 92, 48), (380, 96, 380, 48)]),                                # 672x270 склад призов
    'blank8':    dict(x=[(92, 96), (284, 96)]),                                   # 672x270 комната помех
    'blank10':   dict(x=[(284, 96, 284, 96)]),                                    # 576x270 переговорная
}


def _shift(v, ops):
    """Новая координата точки v (в оригинале) после всех операций."""
    s = 0
    for op in ops:
        pos, d = op[0], op[1]
        if d > 0:
            if v >= pos: s += d
        else:
            n = -d
            if v >= pos + n: s -= n
            elif v >= pos: s -= (v - pos)
    return v + s


def map_x(room, x):
    return _shift(x, GEO.get(room, {}).get('x', []))


def map_y(room, y):
    return _shift(y, GEO.get(room, {}).get('y', []))


def size(room):
    g = GEO.get(room, {})
    return _shift(480, g.get('x', [])), _shift(270, g.get('y', []))


def door_x(room):      # левый край проёма T/B дверей
    return map_x(room, 216)


def door_y(room):      # верхний край проёма L/R дверей
    return map_y(room, 116)


def _xwarp(a, ops):
    for op in sorted(ops, reverse=True):
        pos, d = op[0], op[1]
        if d > 0:
            src, sw = (op[2], op[3]) if len(op) > 2 else (pos, d)
            blk = np.concatenate([a[:, src:src + sw]] * (-(-d // sw)), axis=1)[:, :d]
            a = np.concatenate([a[:, :pos], blk, a[:, pos:]], axis=1)
        else:
            a = np.concatenate([a[:, :pos], a[:, pos - d:]], axis=1)
    return a


def _ywarp(a, ops, side_doors):
    for op in sorted(ops, reverse=True):
        pos, d = op[0], op[1]
        if d > 0:
            W = a.shape[1]
            src, sh = (op[2], op[3]) if len(op) > 2 else (pos, d)
            blk = np.concatenate([a[src:src + sh]] * (-(-d // sh)), axis=0)[:d]
            if side_doors:
                sb = a[SIDE_SRC[0]:SIDE_SRC[1]]
                sblk = np.concatenate([sb] * (d // len(sb) + 1), axis=0)[:d]
                blk = blk.copy()
                blk[:, :FX0] = sblk[:, :FX0]; blk[:, W - FX0:] = sblk[:, W - FX0:]
            a = np.concatenate([a[:pos], blk, a[pos:]], axis=0)
        else:
            a = np.concatenate([a[:pos], a[pos - d:]], axis=0)
    return a


def warp(room, im, exits):
    g = GEO.get(room)
    if not g: return im
    a = np.asarray(im.convert('RGB')).copy()
    if g.get('x'): a = _xwarp(a, g['x'])
    if g.get('y'): a = _ywarp(a, g['y'], bool({'L', 'R'} & set(exits)))
    return Image.fromarray(a)
