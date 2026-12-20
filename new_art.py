# Новые спрайты пользователя (Надя, Лорд Генерал, шут) + пицца. Запускать ПОСЛЕ puz_pack.py и ph_pack.py.
import json, base64, io, sys
import numpy as np, cv2
from PIL import Image, ImageDraw
AT=ROOT+'attachments_src/'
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
        grp=r[gi*4:gi*4+4]; fr=[]
        for b in grp:
            hy=np.nonzero(mask[b[1]:b[1]+40,b[0]:b[2]])[1]; cx=int(b[0]+hy.mean())   # якорь по голове: корпус не гуляет
            x0=cx-WS//2; y0=bottom-HS
            win=sh.crop((x0,y0,x0+WS,y0+HS)); fr.append(rs(win,(ow,oh)))
        new.append((pref+names[ri],fr,2))
print('nadya window',WS,HS,'->',ow,oh)
# портреты
pt=Image.open(AT+'1bbc4713-image.webp').convert('RGB'); pa=np.asarray(pt)
dark=(pa[:285].max(2)<90).astype(np.uint8); dark=cv2.dilate(dark,np.ones((3,3),np.uint8))
cs,_=cv2.findContours(dark,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); rc=[]
for c in cs:
    x,y,w,h=cv2.boundingRect(c)
    if 100<w<150 and 100<h<150: rc.append((x,y,w,h))
rc.sort(key=lambda r:(round(r[1]/100),r[0])); assert len(rc)==12,len(rc)
PN=['normal','happy','smirk','shock','sad','tense','hurt','angry','laugh','tired','confused','wink']
ports={}
for nm,(x,y,w,h) in zip(PN,rc):
    c=pt.crop((x+4,y+4,x+w-4,y+h-4)); c=bg_alpha(c,236); ports[nm]=rs(c,(112,112))
ALIAS={'scared':'tense','determined':'smirk','glitch':'shock','love':'happy','read':'confused','dim':'tired'}
for nm,im in ports.items(): new.append(('p_nadya_'+nm,[im],1))
for al,src in ALIAS.items(): new.append(('p_nadya_'+al,[ports[src]],1))
# ---------------- Лорд Генерал
g=clean_specks(Image.open(AT+'cf62dd0e-image.png').convert('RGBA'),400); b=bbox(g); g=g.crop(b)
gh=128; new.append(('general',[rs(g,(round(g.width*gh/g.height),gh))],2))
poses=[('stand','bd0f364f-image.png'),('sit','f1298327-image.png'),('confused','bdead6f7-image.png'),('angry','b1a3945e-image.png')]
imgs={}
for pn,fn in poses:
    im=clean_specks(Image.open(AT+fn).convert('RGBA'),300); imgs[pn]=im.crop(bbox(im))
SG=380/imgs['stand'].height
for pn,im in imgs.items(): new.append(('s_general_'+pn,[rs(im,(round(im.width*SG),round(im.height*SG)))],2))
st=imgs['stand']; hw=st.width; hd=st.crop((int(hw*.18),0,int(hw*.82),int(hw*.64))); new.append(('p_general_normal',[rs(hd.resize((hd.width,hd.height)),(112,112))],1))
# ---------------- шут
j=clean_specks(Image.open(AT+'afd518ed-image.png').convert('RGBA'),60); j=j.crop(bbox(j)); jh=104
jj=rs(j,(round(j.width*jh/j.height),jh)); q=Image.new('RGB',jj.size,(40,30,50)); q.paste(jj,(0,0),jj)
q=q.quantize(colors=30,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB'); jj=Image.merge('RGBA',(*q.split(),jj.getchannel('A')))
new.append(('jester',[jj],2))
# ---------------- пицца (рисуется кодом, 2x)
def pizza_whole(missing=True):
    S=4; w,h=68,42; im=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); d=ImageDraw.Draw(im)
    E=lambda cx,cy,rx,ry,c: d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=c)
    cx,cy=34*S,19*S
    E(cx,cy+3*S,31*S,15*S,(58,30,12,255)); E(cx,cy+1*S,31*S,15*S,(150,88,34,255))    # бортик снизу
    E(cx,cy,31*S,15*S,(222,150,60,255)); E(cx,cy-S,28*S,13*S,(240,178,76,255)); E(cx,cy-S,25*S,11.2*S,(214,64,40,255))  # корка, соус
    cheese=[(-14,-3,9,4),(2,-6,10,4),(12,1,9,4),(-4,5,10,4),(-17,3,6,3),(20,-3,6,3),(6,6,6,2.5)]
    for dx,dy,rx,ry in cheese: E(cx+dx*S,cy+dy*S,rx*S,ry*S,(252,210,86,255)); E(cx+dx*S,cy+(dy-1)*S,(rx-2)*S,max(1,ry-2)*S,(255,232,130,255))
    for dx,dy in [(-10,-5),(1,-1),(12,-5),(-16,2),(8,6),(-5,6),(18,1)]:
        E(cx+dx*S,cy+dy*S,4*S,2.2*S,(120,26,24,255)); E(cx+dx*S,cy+(dy-.5)*S,3.4*S,1.8*S,(178,48,36,255)); d.rectangle((cx+(dx-1)*S,cy+(dy-1.2)*S,cx+(dx+0.2)*S,cy+(dy-0.6)*S),fill=(230,120,90,255))
    for dx,dy in [(-6,-8),(7,-3),(-13,0),(15,4),(2,4)]: d.rectangle((cx+dx*S,cy+dy*S,cx+(dx+2)*S,cy+(dy+1)*S),fill=(70,140,60,255))
    if missing:   # вынутый кусок справа
        d.polygon([(cx+2*S,cy),(cx+34*S,cy-20*S),(cx+34*S,cy+20*S)],fill=(0,0,0,0))
        E(cx,cy+5*S,2*S,1*S,(0,0,0,0))
    im=im.resize((w*2,h*2),Image.NEAREST)  # = 2x от логических; пиксель арт зерно 2px
    a=np.asarray(im).copy(); a[...,3]=np.where(a[...,3]>127,255,0); return Image.fromarray(a,'RGBA')
def pizza_icon():
    S=4; w=h=18; im=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([(2*S,3*S),(16*S,3*S),(9*S,16.5*S)],fill=(150,88,34,255)); d.polygon([(3*S,4*S),(15*S,4*S),(9*S,15*S)],fill=(250,200,80,255))
    d.polygon([(3*S,4*S),(15*S,4*S),(14.2*S,5.6*S),(3.8*S,5.6*S)],fill=(226,160,64,255))
    for x,y in [(7,8),(11,7.5),(9,11.5)]: d.ellipse((x*S-1.8*S,y*S-1.6*S,x*S+1.8*S,y*S+1.6*S),fill=(170,40,32,255)); d.ellipse((x*S-1.2*S,y*S-1.2*S,x*S+0.8*S,y*S+.6*S),fill=(214,76,56,255))
    im=im.resize((w*2,h*2),Image.NEAREST); a=np.asarray(im).copy(); a[...,3]=np.where(a[...,3]>127,255,0); return Image.fromarray(a,'RGBA')
new.append(('pizza_table',[pizza_whole(True)],2)); new.append(('pizza_whole',[pizza_whole(False)],2)); new.append(('pizza_icon_hr',[pizza_icon()],2))
# ---------------- упаковка
x=0;y=H0+2;rowh=0;sheet=[];placed={}
for name,frs,k in new:
    tw=sum(f.width+1 for f in frs)
    if x+tw>W0: x=0;y+=rowh+1;rowh=0
    pos=[]
    for f in frs: sheet.append((x,y,f)); pos.append([x,y]); x+=f.width+1; rowh=max(rowh,f.height)
    placed[name]=(frs[0].size,pos,k)
newH=y+rowh+1; cv=Image.new('RGBA',(W0,newH),(0,0,0,0)); cv.paste(atl,(0,0))
for sx,sy,f in sheet: cv.paste(f,(sx,sy))
for name,((w,h),pos,k) in placed.items():
    meta={'w':w//k,'h':h//k,'n':len(pos),'f':pos}
    if k>1: meta.update({'sw':w,'sh':h,'k':k})
    A[name]=meta
A['pizza_icon']=A.pop('pizza_icon_hr'); A['pizza_icon']['w']=18; A['pizza_icon']['h']=18
# Пазлс в мире: те же пиксели, но вдвое компактнее (чуть выше ВПНЗ)
p=A['puzzles']; A['puzzles']={'w':23,'h':54,'n':1,'f':p['f'],'sw':46,'sh':108,'k':2}
A['nadya_hr']={'w':1,'h':1,'n':1,'f':[[0,0]]}
cv.save('work/atlas.png'); json.dump(data,open('work/data.json','w'),ensure_ascii=False)
u=json.load(open('work/uris.json')); b=io.BytesIO(); cv.save(b,'PNG',optimize=True); u['atlas']='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(); json.dump(u,open('work/uris.json','w'))
print('ok',cv.size,len(b.getvalue())//1024,'KB',sorted(placed)[:6])
