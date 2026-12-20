import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
OUT=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        async def press(c='KeyZ'): await ev(f"justPressed['{c}']=true"); await pg.wait_for_timeout(90)
        async def shot(n): await pg.screenshot(path=OUT+n+'.png', clip={'x':20,'y':120,'width':960,'height':542})
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];setF('introDone');setF('puzzlesDone')")
        await pg.wait_for_timeout(700); await shot('a_toast')
        await ev("['mom0','mom1','mom2','mom4','mom6'].forEach(k=>setF(k))")
        await ev("albumSystem.openBrowse('PAUSE')"); await pg.wait_for_timeout(500); await shot('a_browse')
        await press('ArrowRight'); await press(); await pg.wait_for_timeout(300); await shot('a_zoom'); await press('KeyX')
        await ev("albumSystem.startFinale(()=>{window.__done=1})")
        await pg.wait_for_timeout(500); await shot('a_f1a'); await pg.wait_for_timeout(1400); await shot('a_f1b')
        for i in range(4):
            await press(); await pg.wait_for_timeout(1700)
        await shot('a_f5')
        for i in range(5):
            await press(); await pg.wait_for_timeout(1700)
        await shot('a_f_end'); await pg.wait_for_timeout(2800); await press(); await pg.wait_for_timeout(300)
        print(await ev("[gameState.mode, window.__done, momentsFound()]"))
        print(errs); await b.close()
asyncio.run(main())
