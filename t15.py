import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        for r,x,y in [('blank1',230,150),('kitchen',230,150),('studio',230,150),('lounge',230,170)]:
            await ev(f"gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];switchRoom('{r}',{x},{y},true);fade.phase=null")
            await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'shots/r_{r}.png')
        print(errs); await b.close()
asyncio.run(main())
