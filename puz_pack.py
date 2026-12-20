import sys; sys.path.insert(0,".")
import numpy as np, cv2, json
from PIL import Image
from puz_cut import cut, POSES, D
atl=Image.open('work/atlas_orig.png').convert('RGBA'); data=json.load(open('work/data_orig.json'))
A=data['atlas']
def quant(rgba,colors=48):
    a=rgba[...,3]>127; rgb=Image.fromarray(rgba[...,:3]).quantize(colors,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert('RGB')
    o=np.dstack([np.array(rgb),(a*255).astype(np.uint8)]); o[~a]=0; return o
def resize(img,scale,quantize=True):
    h,w=img.shape[:2]; nw,nh=max(1,round(w*scale)),max(1,round(h*scale))
    r=cv2.resize(img.astype(np.float32)*np.dstack([np.ones((h,w,3)),(img[...,3:]/255.)][:1]+[np.ones((h,w,1))]) if False else img,(nw,nh),interpolation=cv2.INTER_AREA)
    return r
def premul_resize(img,nw,nh):
    f=img.astype(np.float32); a=f[...,3:]/255.; f[...,:3]*=a
    r=cv2.resize(f,(nw,nh),interpolation=cv2.INTER_AREA); ra=r[...,3:]/255.; r[...,:3]=np.where(ra>0.01,r[...,:3]/np.maximum(ra,0.01),0)
    return np.clip(r,0,255).astype(np.uint8)
def bbox(a):
    ys,xs=np.where(a[...,3]>0); return xs.min(),ys.min(),xs.max()+1,ys.max()+1
items=[]   # (key, rgba array)
TVW=112.0
cutted={}
for k,(fn,tv) in POSES.items():
    im,fg=cut(fn); cutted[k]=(im,fg,tv)
    rgba=np.dstack([im,(fg*255).astype(np.uint8)]); x0,y0,x1,y1=bbox(rgba); c=rgba[y0:y1,x0:x1]
    s=TVW/tv; nw,nh=max(1,round(c.shape[1]*s)),max(1,round(c.shape[0]*s))
    r=premul_resize(c,nw,nh); items.append(('s_puzzles_'+k,quant(r)))
    print(k,nw,nh)
# портреты 112x112
PORT={'point':(360,230,270),'cross':(437,185,190),'creep':(460,265,270),'sit':(430,235,250),'wide':(563,150,150),'stand':(440,150,170)}
MAPP={'normal':'cross','happy':'cross','laugh':'creep','glitch':'creep','shock':'sit','scared':'sit','hurt':'sit','angry':'point','determined':'point','tense':'wide','sad':'wide','tired':'stand','confused':'stand','smirk':'stand'}
pc={}
for k,(cx,cy,h) in PORT.items():
    im,fg,tv=cutted[k]; rgba=np.dstack([im,(fg*255).astype(np.uint8)]); H_,W_=rgba.shape[:2]
    pad=np.zeros((H_+2*h+4,W_+2*h+4,4),np.uint8); pad[h+2:h+2+H_,h+2:h+2+W_]=rgba
    crop=pad[cy+2:cy+2+2*h,cx+2:cx+2+2*h]
    # фон портрета: плотный тёмный, как у остальных
    r=premul_resize(crop,112,112); q=quant(r,40)
    bgc=np.array([34,30,52,255],np.uint8); out=np.where(q[...,3:]>0,q,bgc); pc[k]=out.astype(np.uint8)
for e,k in MAPP.items(): items.append(('p_puzzles_'+e,None,k))
# упаковка полками под атласом
y=atl.size[1]; x=0; rowh=0; W=atl.size[0]; placed={}; sheet=[]
def place(key,arr):
    global x,y,rowh
    h,w=arr.shape[:2]
    if x+w>W: x=0; y+=rowh+1; rowh=0
    placed[key]=(x,y,w,h); sheet.append((x,y,arr)); x+=w+1; rowh=max(rowh,h)
pk={}
for it in items:
    if it[1] is None: continue
    place(it[0],it[1])
for k in PORT: place('port_'+k,pc[k])
newH=y+rowh+1
canvas=Image.new('RGBA',(W,newH),(0,0,0,0)); canvas.paste(atl,(0,0))
for sx,sy,arr in sheet: canvas.paste(Image.fromarray(arr),(sx,sy))
canvas.save('work/atlas.png')
for key,(x,y,w,h) in placed.items():
    if key.startswith('port_'): continue
    A[key]={'w':w//2,'h':h//2,'n':1,'f':[[x,y]],'sw':w,'sh':h,'k':2}
for it in items:
    if it[1] is None:
        x,y,w,h=placed['port_'+it[2]]; A[it[0]]={'w':w,'h':h,'n':1,'f':[[x,y]]}
json.dump(data,open('work/data.json','w'),ensure_ascii=False)
print('atlas',canvas.size,{k:v[2:] for k,v in placed.items()})
import base64, io
u=json.load(open('work/uris_orig.json')); buf=io.BytesIO(); canvas.save(buf,'PNG',optimize=True)
u['atlas']='data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode(); json.dump(u,open('work/uris.json','w'))
print('uris ok',len(u['atlas'])//1024,'KB')
