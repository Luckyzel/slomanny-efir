import numpy as np, os
from PIL import Image
from scipy import ndimage as ndi
im = Image.open('work/nadya_sheet.png').convert('RGB'); A = np.asarray(im).astype(float)
OUT = 'work/nadya_cut'; os.makedirs(OUT, exist_ok=True)

def band_mask(y0, y1, tol=46):
    c = A[y0:y1]
    ref = np.median(np.concatenate([c[0], c[-1], c[:, :6].reshape(-1, 3), c[:, -6:].reshape(-1, 3)]), axis=0)
    d = np.sqrt(((c - ref) ** 2).sum(axis=2))
    cand = d < tol
    lab, n = ndi.label(cand)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fg = ~bg
    fg = ndi.binary_opening(fg, iterations=2)
    return fg, c

def split(y0, y1, minpix=500, gap=5):
    fg, c = band_mask(y0, y1)
    lab, n = ndi.label(fg)
    objs = ndi.find_objects(lab)
    items = []
    for i, sl in enumerate(objs, 1):
        cnt = int((lab[sl] == i).sum())
        if cnt < minpix: continue
        items.append([sl[1].start, sl[1].stop, i])
    items.sort()
    groups = []
    for x0, x1, i in items:
        if groups and x0 <= groups[-1]['x1'] + gap: groups[-1]['x1'] = max(groups[-1]['x1'], x1); groups[-1]['ids'].append(i)
        else: groups.append(dict(x0=x0, x1=x1, ids=[i]))
    res = []
    for g in groups:
        m = np.isin(lab, g['ids'])
        m = ndi.binary_fill_holes(m)
        ys, xs = np.where(m)
        x0, x1, yy0, yy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        rgba = np.dstack([c, m * 255])[yy0:yy1, x0:x1].astype(np.uint8)
        res.append(Image.fromarray(rgba, 'RGBA'))
    return res

if __name__ == '__main__':
    bands = {'A': (392, 548), 'B': (552, 708), 'C': (712, 864)}
    for k, (y0, y1) in bands.items():
        r = split(y0, y1)
        print(k, len(r), [x.size for x in r])
        for i, s in enumerate(r): s.save(f'{OUT}/{k}{i}.png')
