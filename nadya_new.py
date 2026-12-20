"""Новая Надя из присланного листа work/nadya_sheet.png: вырезаем фон, уменьшаем до игрового размера, единая палитра."""
import numpy as np, os
from PIL import Image
from scipy import ndimage as ndi

W = os.path.join(os.path.dirname(__file__), '..', 'work')
A = np.asarray(Image.open(os.path.join(W, 'nadya_sheet.png')).convert('RGB')).astype(float)   # старый лист: только позы
SHEET2 = Image.open(os.path.join(W, 'nadya_sheet2.png')).convert('RGBA')   # новый лист: ходьба, бег, лица
A2 = np.asarray(SHEET2).astype(float)


def cutout(box, tol=46, open_it=3, clean_top=False):
    x0, y0, x1, y1 = box
    c = A[y0:y1, x0:x1]
    ref = np.median(np.concatenate([c[0], c[-1], c[:, :4].reshape(-1, 3), c[:, -4:].reshape(-1, 3)]), axis=0)
    d = np.sqrt(((c - ref) ** 2).sum(axis=2))
    lab, n = ndi.label(d < tol)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    if clean_top:   # серое пятно над головой на виде со спины
        mx, mn = c.max(axis=2), c.min(axis=2); sat = (mx - mn) / np.maximum(mx, 1)
        junk = (sat < 0.16) & (mx > 60) & (mx < 175); junk[int(c.shape[0] * 0.38):] = False
        fg = fg & ~junk
    mx, mn = c.max(axis=2), c.min(axis=2); sat = (mx - mn) / np.maximum(mx, 1)
    for _ in range(3):   # серое «гало» вокруг спрайта: низкая насыщенность, средняя яркость, у самого края
        dist = ndi.distance_transform_edt(fg)
        j = (dist <= 7) & (sat < 0.17) & (mx > 70) & (mx < 172); j[int(c.shape[0] * 0.42):] = False
        fg = fg & ~j
    fg = ndi.binary_opening(fg, iterations=open_it)
    lab2, n2 = ndi.label(fg)
    if n2 > 1:
        sizes = ndi.sum(fg, lab2, range(1, n2 + 1)); fg = lab2 == (1 + int(np.argmax(sizes)))
    fg = ndi.binary_fill_holes(fg)
    ys, xs = np.where(fg)
    yy0, yy1, xx0, xx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return Image.fromarray(np.dstack([c, fg * 255])[yy0:yy1, xx0:xx1].astype(np.uint8), 'RGBA')



def clean_rgba(box):
    """Вырезка из нового листа: альфа уже готова, шумный RGB под прозрачным закрашиваем ближайшим цветом."""
    x0, y0, x1, y1 = box
    c = A2[y0:y1, x0:x1].copy()
    a = c[:, :, 3] > 128
    idx = ndi.distance_transform_edt(~a, return_distances=False, return_indices=True)
    rgb = c[:, :, :3][idx[0], idx[1]]
    return rgb, a


def sprite_of(box, scale, cw, ch):
    rgb, a = clean_rgba(box)
    im = Image.fromarray(rgb.astype(np.uint8)).resize((round(rgb.shape[1] * scale), round(rgb.shape[0] * scale)), Image.LANCZOS)
    al = Image.fromarray((a * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS).point(lambda v: 255 if v >= 128 else 0)
    cv = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    cv.alpha_composite(Image.merge('RGBA', (*im.split(), al)), ((cw - im.width) // 2, ch - im.height))
    return cv


SC = 0.29          # 162 px листа -> около 47 px в игре (Шеф 50)
CW, CH = 44, 50
ROWS = {'down': 342, 'left': 515, 'right': 688, 'up': 861}   # линия ног каждого ряда


def build():
    walk, run = {}, {}
    for d, bot in ROWS.items():
        cells = [sprite_of((144 * k, bot - 168, 144 * k + 144, bot + 2), SC, CW, CH) for k in range(8)]
        walk[d], run[d] = cells[:4], cells[4:]
    # --- позы со старого листа: подгоняем масштаб и цвета под новую Надю
    names = ['stand', 'heart', 'glasses', 'scared', 'sit', 'explain', 'peace', 'book', 'shrug', 'run', 'tired']
    xs = [8, 108, 208, 308, 408, 510, 612, 718, 820, 925, 1035]
    raw = {}
    for n, x in zip(names, xs):
        w = 112 if n not in ('scared', 'run') else 140
        raw[n] = cutout((x, 712, min(1152, x + w), 864), open_it=2)
    PS = 47.0 / raw['stand'].height
    poses = {}
    for n, im in raw.items():
        im = im.resize((max(1, round(im.width * PS)), max(1, round(im.height * PS))), Image.LANCZOS)
        cv = Image.new('RGBA', (max(26, im.width + 2), CH), (0, 0, 0, 0))
        cv.alpha_composite(im, ((cv.width - im.width) // 2, CH - im.height)); poses[n] = cv
    # --- портреты: 6 лиц нового листа, остальные настроения берут ближайшее
    frames = [(8 + 144 * k, 21, 136 + 144 * k, 140) for k in range(6)]
    faces = []
    for (x0, y0, x1, y1) in frames:
        crop = Image.fromarray(A2[y0 + 8:y1 - 8, x0 + 8:x1 - 8, :3].astype(np.uint8)).convert('RGBA').resize((56, 56), Image.LANCZOS)
        faces.append(crop)
    pmap = {'normal': 0, 'happy': 1, 'shock': 2, 'sad': 3, 'determined': 4, 'laugh': 5,
            'smirk': 4, 'scared': 2, 'angry': 4, 'tired': 3, 'confused': 3, 'wink': 1}
    portraits = {n: faces[i].copy() for n, i in pmap.items()}

    def pal_of(imgs):
        px = np.concatenate([np.asarray(i.convert('RGB'))[np.asarray(i)[:, :, 3] > 128] for i in imgs])
        side = int(np.ceil(np.sqrt(len(px)))); m = np.zeros((side * side, 3), np.uint8); m[:len(px)] = px
        return Image.fromarray(m.reshape(side, side, 3)).quantize(80, method=Image.MEDIANCUT)

    def apply(im, pal):
        a = np.asarray(im)[:, :, 3] > 120
        q = im.convert('RGB').quantize(palette=pal, dither=Image.NONE).convert('RGB')
        return Image.fromarray(np.dstack([np.asarray(q), a * 255]).astype(np.uint8), 'RGBA')
    pal = pal_of([i for fr in walk.values() for i in fr] + [i for fr in run.values() for i in fr])
    walk = {d: [apply(i, pal) for i in fr] for d, fr in walk.items()}
    run = {d: [apply(i, pal) for i in fr] for d, fr in run.items()}
    poses = {n: apply(i, pal) for n, i in poses.items()}   # старые позы перекрашены в палитру новой Нади
    ppal = pal_of(list(set(map(id, faces))) and faces)
    portraits = {n: Image.fromarray(np.dstack([np.asarray(apply(i, ppal))[:, :, :3], np.full((56, 56), 255, np.uint8)]), 'RGBA') for n, i in portraits.items()}
    return walk, run, poses, portraits


if __name__ == '__main__':
    walk, run, poses, port = build()
    S = Image.new('RGBA', (1100, 420), (90, 160, 90, 255))
    y = 4
    for grp in (walk, run):
        x = 4
        for d in ('down', 'left', 'right', 'up'):
            for i in grp[d]: S.alpha_composite(i.resize((i.width * 2, i.height * 2), Image.NEAREST), (x, y)); x += i.width * 2 + 2
            x += 6
        y += 104
    x = 4
    for n, i in poses.items(): S.alpha_composite(i.resize((i.width * 2, i.height * 2), Image.NEAREST), (x, 212)); x += i.width * 2 + 2
    for j, n in enumerate(['normal', 'happy', 'shock', 'sad', 'determined', 'laugh']): S.alpha_composite(port[n], (4 + j * 60, 318))
    S.convert('RGB').save('../shots/nadya_new2.png'); print(walk['down'][0].size)
