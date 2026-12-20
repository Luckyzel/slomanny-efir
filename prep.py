import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys, base64, io, json
from PIL import Image, ImageDraw
src = '/mnt/user-data/uploads/'
out = ''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'

def cutout(path):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255,0,255,255))
    # composite on white first (in case of alpha)
    white = Image.new('RGBA', im.size, (255,255,255,255))
    im = Image.alpha_composite(white, im).convert('RGB')
    w,h = im.size
    mask = Image.new('L', im.size, 0)
    px = im.load()
    # flood fill from borders over near-white pixels
    from collections import deque
    seen = bytearray(w*h)
    dq = deque()
    def near(p): return p[0]>228 and p[1]>228 and p[2]>228
    for x in range(w):
        for y in (0,h-1):
            dq.append((x,y))
    for y in range(h):
        for x in (0,w-1):
            dq.append((x,y))
    while dq:
        x,y = dq.popleft()
        if x<0 or y<0 or x>=w or y>=h: continue
        i=y*w+x
        if seen[i]: continue
        if not near(px[x,y]): continue
        seen[i]=1
        dq.extend(((x+1,y),(x-1,y),(x,y+1),(x,y-1)))
    rgba = Image.new('RGBA', im.size)
    rp = rgba.load()
    for y in range(h):
        for x in range(w):
            rp[x,y] = (0,0,0,0) if seen[y*w+x] else px[x,y]+(255,)
    bbox = rgba.getbbox()
    return rgba.crop(bbox)

def shrink(im, height):
    w,h = im.size
    nw = max(1, round(w*height/h))
    # premultiplied-ish resize: resize RGB and alpha separately
    rgb = im.convert('RGB').resize((nw,height), Image.LANCZOS)
    a = im.split()[3].resize((nw,height), Image.LANCZOS).point(lambda v:255 if v>128 else 0)
    rgb.putalpha(a)
    return rgb

def b64(im):
    buf = io.BytesIO(); im.save(buf,'PNG',optimize=True)
    return 'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()

res = {}
for key, f, hh in (('wpnz','1796595107255_image.png',46),('puzzles','1796595300626_image.png',54)):
    full = cutout(src+f)
    full.save(out+key+'_full.png')
    sp = shrink(full, hh)
    sp.save(out+key+'_sprite.png')
    res[key+'_size']=sp.size
    res[key]=b64(sp)
    # portrait: top ~45% of figure, square crop
    fw,fh = full.size
    if key=='wpnz':
        box=(0,0,fw,int(fh*0.50))
    else:
        box=(0,0,fw,int(fh*0.40))
    head = full.crop(box)
    side = max(head.size)
    sq = Image.new('RGBA',(side,side),(0,0,0,0))
    sq.paste(head,((side-head.size[0])//2, 0))
    pt = shrink(sq,56)
    pt.save(out+key+'_portrait.png')
    res[key+'_portrait']=b64(pt)
json.dump(res, open(out+'sprites.json','w'))
print({k:v for k,v in res.items() if k.endswith('size')})
