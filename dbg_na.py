# Новые спрайты пользователя (Надя, Лорд Генерал, шут) + пицца. Запускать ПОСЛЕ puz_pack.py и ph_pack.py.
import json, base64, io, sys
import numpy as np, cv2
from PIL import Image, ImageDraw
AT='/mnt/user-data/attachments/36611265-2674-5cf8-b7cd-87705304c48f/'
data=json.load(open('work/data.json')); A=data['atlas']
if 'nadya_hr' in A: print('already'); sys.exit()
atl=Image.open('work/atlas.png').convert('RGBA'); W0,H0=atl.size
def rs(img, size):
    """Ресайз RGBA с premultiplied-альфой (area), затем жёсткий альфа-порог."""
    a=np.asarray(img.convert('RGBA')).astype(np.float32); al=a[...,3:4]/255
    p=np.concatenate([a[...,:3]*al, a[...,3:4]],2)
    r=cv2.resize(p,size,interpolation=cv2.INTER_AREA); al2=r[...,3:4]/255
    rgb=np.where(al2>0.01, r[...,:3]/np.maximum(al2,1e-3), 0); out=np.concatenate([rgb,np.where(al2>0.5,255,0)],2)
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA')
def bg_alpha(rgb, thr=238):
    """белый фон, связанный с краем -> прозрачный"""
    a=np.asarray(rgb.convert('RGB')); white=(a.min(2)>=thr).astype(np.uint8)
    n,lab=cv2.connectedComponents(white,connectivity=4)
    edge=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]); edge.discard(0)
    bg=np.isin(lab,list(edge))
    out=np.dstack([a,np.where(bg,0,255).astype(np.uint8)]); return Image.fromarray(out,'RGBA')
def clean_specks(img, minarea=150):
    a=np.asarray(img).copy(); m=(a[...,3]>40).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); keep=np.zeros(n,bool)
    for i in range(1,n):
        if st[i,4]>=minarea: keep[i]=True
    a[...,3]=np.where(keep[lab],a[...,3],0); return Image.fromarray(a,'RGBA')
def bbox(img): return img.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()
new=[]   # (name, frames, k)
# ---------------- Надя
sh=bg_alpha(Image.open(AT+'1bbc4713-image.webp'))
alpha=np.asarray(sh)[...,3]
mask=(alpha>0).astype(np.uint8); mask[:285]=0
dil=cv2.dilate(mask,np.ones((7,7),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(dil,connectivity=8)
boxes=[]
for i in range(1,n):
    x,y,w,h,ar=st[i]
    if ar<3000: continue
    sub=mask[y:y+h,x:x+w]; ys,xs=np.nonzero(sub); boxes.append((x+xs.min(),y+ys.min(),x+xs.max()+1,y+ys.max()+1))
boxes.sort(key=lambda b:b[3])
rows=[]; 
for b in boxes:
    cy=b[3]
    if rows and abs(rows[-1][0]-cy)<45: rows[-1][1].append(b)
    else: rows.append([cy,[b]])
assert len(rows)==4 and all(len(r[1])==8 for r in rows), [len(r[1]) for r in rows]
rows=[sorted(r[1]) for r in rows]
mh=max(b[3]-b[1] for r in rows for b in r); mw=max(b[2]-b[0] for r in rows for b in r)
S=96/mh; WS=mw+10; HS=mh+4
ow=int(round(WS*S/2))*2; oh=int(round(HS*S/2))*2
names=['down','up','left','right']
for ri,r in enumerate(rows):
    bottom=max(b[3] for b in r)+2
    for gi,(pref) in enumerate(['nadya_','nadya_run_']):
        grp=r[gi*4:gi*4+4]; cx=int(np.mean([(b[0]+b[2])/2 for b in grp]))
        fr=[]
        for b in grp:
            x0=cx-WS//2; y0=bottom-HS
            win=sh.crop((x0,y0,x0+WS,y0+HS)); fr.append(rs(win,(ow,oh)))
        new.append((pref+names[ri],fr,2))

r=rows[0]; b=r[0]; print(b, WS, HS, ow, oh)
bottom=max(bb[3] for bb in r)+2; grp=r[:4]; cx=int(np.mean([(bb[0]+bb[2])/2 for bb in grp])); print(cx,bottom)
win=sh.crop((cx-WS//2,bottom-HS,cx-WS//2+WS,bottom)); win.save('shots/win0.png'); rs(win,(ow,oh)).save('shots/win0s.png')
