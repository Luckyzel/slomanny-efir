import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        async def go(r,x,y,name,dark=False):
            await ev(f"gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];fade.phase=null;titleCard.t=99;switchRoom('{r}',{x},{y},true);cam.room=null;cam.lock=false;" + ("setF('route_kill');" if dark else ""))
            await pg.wait_for_timeout(700); await pg.screenshot(path=f'shots/g_{name}.png')
        await go('studio',420,150,'studio')
        await go('pantry',130,120,'pantry')
        await go('prison',640,150,'prison_dark',True)
        print(errs); await b.close()
asyncio.run(main())
