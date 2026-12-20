# ЗАГЛУШКИ: Костяной дрон и Lord General. Запускать ПОСЛЕ puz_pack.py (дописывает атлас).
import json, base64, io, colorsys, sys
import numpy as np
from PIL import Image
data=json.load(open('work/data.json')); A=data['atlas']
if 'drone' in A: print('already'); sys.exit()
atl=Image.open('work/atlas.png').convert('RGBA'); W,H0=atl.size
def crop(n,fi=0):
    m=A[n]; x,y=m['f'][fi]; return atl.crop((x,y,x+m['w'],y+m['h']))
def shift(im,dh,sat_min=.3,vmul=1.0,smul=1.0):
    a=np.array(im).astype(float)/255; out=a.copy()
    for yy in range(a.shape[0]):
        for xx in range(a.shape[1]):
            r,g,b,al=a[yy,xx]
            if al<.1: continue
            h,s,v=colorsys.rgb_to_hsv(r,g,b)
            if s>=sat_min: h=(h+dh)%1; s=min(1,s*smul); v=min(1,v*vmul)
            out[yy,xx,:3]=colorsys.hsv_to_rgb(h,s,v)
    return Image.fromarray(np.ascontiguousarray((out*255).astype('uint8')),'RGBA')
# --- дрон (пиксель-арт в коде), кадр 0/1: ротор-кости крест/плюс
BONE=(236,228,206,255); SH=(168,160,142,255); DK=(40,36,50,255); RED=(255,60,60,255); MET=(96,100,124,255); GL=(255,230,120,255)
def drone(fr):
    im=Image.new('RGBA',(48,44),(0,0,0,0)); p=im.load()
    def R(x0,y0,x1,y1,c):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): p[x,y]=c
    # ротор: две кости сверху
    if fr==0: R(4,6,19,8,BONE); R(28,6,43,8,BONE); R(3,5,5,9,SH); R(42,5,44,9,SH); R(3,5,4,5,BONE)
    else:     R(8,7,19,8,SH); R(28,7,39,8,SH); R(20,6,28,6,BONE)
    R(22,9,25,12,MET)                       # мачта
    # череп-корпус
    R(12,13,35,29,BONE); R(10,16,37,26,BONE); R(14,12,33,12,BONE)
    R(12,29,35,29,SH); R(10,26,11,26,SH); R(36,26,37,26,SH); R(14,30,33,35,BONE); R(14,35,33,35,SH)
    R(15,30,15,35,DK); R(19,30,19,35,DK); R(23,30,23,35,DK); R(27,30,27,35,DK); R(31,30,31,35,DK)   # зубы
    R(14,18,21,25,DK); R(26,18,33,25,DK)     # глазницы
    R(16,20,19,23,MET); R(28,20,31,23,RED if fr==0 else (255,120,120,255))  # линза-глаз
    R(29,21,30,22,(255,255,255,255)); R(23,26,24,28,DK)  # блик, нос
    # лапки-шасси
    R(8,36,12,42,SH); R(35,36,39,42,SH); R(6,42,14,43,BONE); R(33,42,41,43,BONE)
    for y in range(44):
        for x in range(48):
            if p[x,y][3] and (x in(0,47) ): p[x,y]=(0,0,0,0)
    return im
def drone_port():
    s=Image.new('RGBA',(28,28),(0,0,0,0)); p=s.load()
    def R(x0,y0,x1,y1,c):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): p[x,y]=c
    R(0,0,27,27,(34,30,50,255)); R(6,3,21,18,BONE); R(4,6,23,15,BONE); R(8,2,19,2,BONE); R(6,18,21,18,SH)
    R(8,19,19,24,BONE); R(8,24,19,24,SH)
    for x in (9,12,15,18): R(x,19,x,24,DK)
    R(6,8,11,13,DK); R(16,8,21,13,DK); R(8,9,9,12,MET); R(18,9,19,12,RED); R(19,10,19,10,(255,255,255,255)); R(13,14,14,16,DK)
    return s.resize((112,112),Image.NEAREST)
gen=[shift(crop('bob',i),.27,.2,.7,1.1).convert('RGBA') for i in range(2)]
# золотые погоны/ремень
for im in gen:
    im.load(); p=im.load(); w,h=im.size
    for x in range(2,w-2):
        p[x,22]=(214,170,50,255)
    for x in (3,4,w-5,w-4):
        for y in (14,15): p[x,y]=(230,190,60,255)
gport=shift(crop('p_bob_normal'),.27,.2,.7,1.1).convert('RGBA')
items=[('drone',[drone(0),drone(1)]),('p_drone_normal',[drone_port()]),('general',gen),('p_general_normal',[gport])]
x=0;y=H0+2;rowh=0;placed={}
sheet=[]
for name,frs in items:
    tw=sum(f.size[0]+1 for f in frs)
    if x+tw>W: x=0;y+=rowh+1;rowh=0
    pos=[]
    for f in frs: sheet.append((x,y,f)); pos.append([x,y]); x+=f.size[0]+1; rowh=max(rowh,f.size[1])
    placed[name]=(frs[0].size,pos)
newH=y+rowh+1
cv=Image.new('RGBA',(W,newH),(0,0,0,0)); cv.paste(atl,(0,0))
for sx,sy,f in sheet: cv.paste(f,(sx,sy))
cv.save('work/atlas.png')
for n,(sz,pos) in placed.items(): A[n]={'w':sz[0],'h':sz[1],'n':len(pos),'f':pos}
json.dump(data,open('work/data.json','w'),ensure_ascii=False)
u=json.load(open('work/uris.json')); b=io.BytesIO(); cv.save(b,'PNG',optimize=True)
u['atlas']='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(); json.dump(u,open('work/uris.json','w'))
print('ok',cv.size,list(placed))
