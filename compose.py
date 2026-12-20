import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import json
from PIL import Image
W=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
d=json.load(open(W+'data.json')); atlas=Image.open(W+'atlas.png')
def spr(n,i=0):
    m=d['atlas'][n]; x,y=m['f'][i]; return atlas.crop((x,y,x+m['w'],y+m['h']))
out=[]
for rid,r in d['rooms'].items():
    bg=Image.open(W+'bg_%s.png'%rid).convert('RGBA')
    items=sorted([i for i in r['items'] if not i.get('hidden')],key=lambda i:i['by'])
    for i in items: bg.alpha_composite(spr(i['spr']),(i['sx'],i['sy']))
    bg.alpha_composite(spr('nadya_down'),(100,120)) if rid=='studio' else None
    out.append(bg)
c=Image.new('RGB',(480*3,270*3))
for k,im in enumerate(out): c.paste(im.convert('RGB'),((k%3)*480,(k//3)*270))
c.save(W+'rooms_grid.png'); print(c.size)
for k,rid in enumerate(d['rooms']): out[k].convert('RGB').resize((960,540),Image.NEAREST).save(W+'room_%s.png'%rid)
