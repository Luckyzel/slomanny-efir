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
        async def press(c='KeyZ'): await ev(f"justPressed['{c}']=true"); await pg.wait_for_timeout(80)
        async def shot(n): await pg.screenshot(path=OUT+n+'.png', clip={'x':20,'y':120,'width':960,'height':542})
        async def typed():
            for i in range(80):
                if await ev("dialogueSystem.visibleChars>=dialogueSystem.totalPlainLength"): return
                await pg.wait_for_timeout(100)
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];['puzzlesDone','wpnzDone','duoDone','meggyDone','badge','meggySeen','introDone'].forEach(k=>setF(k))")
        await ev("switchRoom('workshop',240,190,true);bugPick()"); await typed(); await shot('s_bug')
        await ev("dialogueSystem.queue=[];gameState.mode='OVERWORLD';switchRoom('static',240,100,true);staticFinale()")
        for i in range(5): await typed(); await press(); await pg.wait_for_timeout(200)
        await typed(); await shot('s_smg4')
        await ev("dialogueSystem.queue=[];gameState.mode='OVERWORLD';switchRoom('gameshow',240,200,true);gameState.mode='OVERWORLD';bobTalk()")
        await typed(); await shot('s_bob')
        for i in range(30): await typed(); await press(); await pg.wait_for_timeout(120)
        # dark lounge first visit
        await ev("dialogueSystem.queue=[];gameState.mode='OVERWORLD';gameState.visited={};setF('route_kill');gameState.stats.kills=2;switchRoom('dinner',240,150,true);switchRoom('lounge',300,150)")
        await pg.wait_for_timeout(2300); await typed(); await shot('s_dark_lounge')
        print(errs); await b.close()
asyncio.run(main())
