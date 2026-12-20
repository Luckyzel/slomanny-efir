import numpy as np
from PIL import Image
from scipy import ndimage as ndi
SRC = 'work/nadya_sheet.png'
im = Image.open(SRC).convert('RGB'); a = np.asarray(im).astype(float)
H, W, _ = a.shape
# фон: серо-коричневый шум. Считаем «фоновым» всё, что близко к цвету фона и связано с краем ячейки
def cutout(box, tol=46, pad=0):
    x0, y0, x1, y1 = box
    c = a[y0:y1, x0:x1]
    border = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    ref = np.median(border, axis=0)
    d = np.sqrt(((c - ref) ** 2).sum(axis=2))
    cand = d < tol
    lab, n = ndi.label(cand)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    alpha = (~bg).astype(np.uint8) * 255
    # чуть сгладим: убрать одиночные пиксели, закрыть дырки
    alpha = ndi.binary_opening(alpha > 0, iterations=1)
    alpha = ndi.binary_fill_holes(alpha)
    lab2, n2 = ndi.label(alpha)
    if n2 > 1:
        sizes = ndi.sum(alpha, lab2, range(1, n2 + 1)); alpha = lab2 == (1 + int(np.argmax(sizes)))
    rgba = np.dstack([c, alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')
if __name__ == '__main__':
    out = cutout((10, 395, 120, 545)); out.save('shots/cut_test.png'); print(out.size, ref if False else '')
