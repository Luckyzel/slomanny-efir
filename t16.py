import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio, base64, io, sys
from PIL import Image
from playwright.async_api import async_playwright
ROOMS = sys.argv[1:] or ['hall','studio','prison','dinner','archive','static','backstage','gameshow','kitchen','upper','pantry','booth','propsroom','storage','office']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        await ev("window.drawHud=()=>{}; window.drawTitleCard=()=>{};")
        for r in ROOMS:
            g = await ev(f"ROOMS['{r}'].geo")
            await ev(f"gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];fade.phase=null;switchRoom('{r}',60,{g['dy']+12},true);cam.room=null;")
            await pg.wait_for_timeout(300)
            W,H=g['W'],g['H']; out=Image.new('RGB',(W,H),(0,0,0))
            xs=sorted(set([0]+[min(max(W-480,0),x) for x in range(480,W,480)]+[max(W-480,0)])) if W>480 else [0]
            ys=sorted(set([0,max(H-270,0)]))
            for cy in ys:
                for cx in xs:
                    await ev(f"cam.lock=true;cam.x={(W-480)/2 if W<480 else cx};cam.y={(H-270)/2 if H<270 else cy};")
                    await pg.wait_for_timeout(120)
                    d=await ev("document.querySelector('canvas').toDataURL()")
                    im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
                    if W<=480 or H<=270:
                        pass
                    out.paste(im.crop((0,0,min(480,W),min(270,H))),(cx,cy)) if (W>=480 and H>=270) else out.paste(im.crop(((480-W)//2,(270-H)//2,(480-W)//2+W,(270-H)//2+H)),(0,0))
            out.save(f'shots/full_{r}.png'); print(r,W,H)
        print(errs); await b.close()
asyncio.run(main())
