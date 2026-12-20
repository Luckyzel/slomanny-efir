from chars import *
from PIL import Image
items=[]
for d in ('down','up','left'):
    for f in (0,1,2): items.append(nadya(d,f).image())
items+= [buffer_(0).image(),buffer_(1).image(),chef(0).image(),djbug(0).image(),aunt(0).image(),claper(0).image(),claper(1).image()]
ports=[nadya_portrait(e).image() for e in ('normal','determined','happy','shock')]
ports+=[f(a).image() for f in (buffer_portrait,chef_portrait,djbug_portrait,aunt_portrait,claper_portrait) for a in (False,True)]
Z=4
W=sum(i.width*Z+10 for i in items)
c=Image.new('RGBA',(max(W,1500),200+ 56*3+20),(60,70,100,255))
x=5
for i in items:
    c.alpha_composite(i.resize((i.width*Z,i.height*Z),Image.NEAREST),(x,5)); x+=i.width*Z+10
x=5;y=5+54*Z+10
for i in ports:
    c.alpha_composite(i.resize((i.width*2,i.height*2),Image.NEAREST),(x,y)); x+=118
    if x>1450: x=5;y+=118
c=c.crop((0,0,c.width,y+120)); c.save('sheet1.png'); print(c.size)
