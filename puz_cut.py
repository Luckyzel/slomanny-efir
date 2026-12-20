import numpy as np, cv2, json
from PIL import Image
from scipy import ndimage as ndi
D=ROOT+'attachments_src/'
POSES={'point':('d03e5f0a',370),'cross':('cf87b243',235),'creep':('ac146c9d',320),'sit':('3042b705',375),'wide':('314dcf4d',210),'stand':('6b6ff8a4',240)}
SEEDS={}
COLSEED={'3042b705':[(625,620)]}
CLEAR={'6b6ff8a4':[(395,0,480,72),(420,800,458,1100)]}
RECT={'cf87b243':[(298,450,588,555)]}
def cut(fn):
    im=np.array(Image.open(D+fn+'-image.png').convert('RGB'))
    lum=im.astype(np.int16).mean(2)
    dark=lum<85
    bar=ndi.binary_dilation(dark,iterations=3)
    free=~bar
    lab,n=ndi.label(free)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    for sx,sy in SEEDS.get(fn,[]):
        if lab[sy,sx]: bg|=(lab==lab[sy,sx])
    bg=ndi.binary_dilation(bg,iterations=3)&~dark
    for sx,sy in COLSEED.get(fn,[]):
        c0=im[sy,sx].astype(int); close=(np.abs(im.astype(int)-c0).max(2)<22); l3,_=ndi.label(close); bg|=(l3==l3[sy,sx])   # вернуть барьер, оставив тёмный контур
    fg=~bg
    for x0,y0,x1,y1 in RECT.get(fn,[]): fg[y0:y1,x0:x1]=True
    l2,n2=ndi.label(fg); sizes=ndi.sum(fg,l2,range(1,n2+1)); fg=np.isin(l2,[i+1 for i,z in enumerate(sizes) if z>0.01*sizes.max()])
    fg0=fg
    sm=cv2.resize(im,(im.shape[1]//2,im.shape[0]//2),interpolation=cv2.INTER_AREA); f2=cv2.resize(fg0.astype(np.uint8),(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)>0
    m=np.full(f2.shape,cv2.GC_BGD,np.uint8)
    m[ndi.binary_dilation(f2,iterations=14)]=cv2.GC_PR_BGD
    m[f2]=cv2.GC_PR_FGD
    m[ndi.binary_erosion(f2,iterations=12)]=cv2.GC_FGD
    # тёмный контур точно передний план
    m[(sm.astype(int).mean(2)<60)&ndi.binary_dilation(f2,iterations=2)]=cv2.GC_FGD
    bgm=np.zeros((1,65),np.float64); fgm=np.zeros((1,65),np.float64)
    cv2.grabCut(cv2.cvtColor(sm,cv2.COLOR_RGB2BGR),m,None,bgm,fgm,6,cv2.GC_INIT_WITH_MASK)
    g=np.isin(m,[cv2.GC_FGD,cv2.GC_PR_FGD]).astype(np.uint8)
    g=cv2.resize(g,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_LINEAR)>0
    l2,n2=ndi.label(g); sizes=ndi.sum(g,l2,range(1,n2+1)); g=np.isin(l2,[i+1 for i,z in enumerate(sizes) if z>0.01*sizes.max()])
    for sx,sy in COLSEED.get(fn,[]):
        c0=im[sy,sx].astype(int); close=(np.abs(im.astype(int)-c0).max(2)<22); l3,_=ndi.label(close); g=g&~(l3==l3[sy,sx])
    for x0,y0,x1,y1 in CLEAR.get(fn,[]): g[y0:y1,x0:x1]=False
    l2,n2=ndi.label(g); sizes=ndi.sum(g,l2,range(1,n2+1)); g=np.isin(l2,[i+1 for i,z in enumerate(sizes) if z>0.01*sizes.max()])
    return im,g
if __name__=='__main__':
    out=[]
    for k,(fn,tv) in POSES.items():
        im,fg=cut(fn); Image.fromarray(np.dstack([im,(fg*255).astype(np.uint8)])).save(f'ref/cut_{k}.png'); out.append(k)
    W=300; sheet=Image.new('RGB',(W*6,400),(200,60,200))
    for i,k in enumerate(out):
        c=Image.open(f'ref/cut_{k}.png'); c.thumbnail((W,400)); sheet.paste(c,(i*W,0),c)
    sheet.save('ref/cut_sheet.png')
