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
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1200)
        ev=pg.evaluate
        async def press(c='KeyZ'): await ev(f"justPressed['{c}']=true"); await pg.wait_for_timeout(80)
        async def shot(n): await pg.screenshot(path=OUT+n+'.png', clip={'x':20,'y':120,'width':960,'height':542})
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[]")
        await ev("setF('route_kill');gameState.stats.kills=1;setF('killed_puzzles');setF('puzzlesDone');switchRoom('kitchen',150,150,true)"); await pg.wait_for_timeout(300)
        await ev("chefTalk()"); await pg.wait_for_timeout(1800); await shot('d_chef1')
        await press(); await pg.wait_for_timeout(1500); await press(); await pg.wait_for_timeout(1800); await shot('d_chef2')
        await ev("dialogueSystem.queue=[];gameState.mode='OVERWORLD'")
        await ev("djTalk();claperTalk&&0"); await pg.wait_for_timeout(1500); await shot('d_dj')
        # kill finish scene
        await ev("dialogueSystem.queue=[];gameState.mode='OVERWORLD';battleSystem.start('claper');battleSystem.finishKill()"); await pg.wait_for_timeout(2000); await shot('d_kill_claper')
        await ev("rhythmSystem.start&&rhythmSystem.start(()=>{})"); await pg.wait_for_timeout(500); await shot('d_rhythm')
        print(errs); await b.close()
asyncio.run(main())
