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
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];['puzzlesDone','wpnzDone','duoDone'].forEach(k=>setF(k))")
        for r in ['lounge','gameshow','workshop','static']:
            await ev(f"gameState.mode='OVERWORLD';dialogueSystem.queue=[];setF('meggySeen');setF('badge');setF('meggyDone');switchRoom('{r}',240,150,true)"); await pg.wait_for_timeout(500); await shot('n_'+r)
        await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];delete gameState.flags.meggySeen;switchRoom('hall',240,150,true);switchRoom('lounge',240,150)"); await pg.wait_for_timeout(2500); 
        print('mode after enter lounge', await ev("gameState.mode"), await ev("dialogueSystem.queue.length"))
        await shot('n_meggy1')
        for i in range(12): await press(); await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(500); await shot('n_meggy2')
        await ev("wheelSystem.start(()=>{})"); await pg.wait_for_timeout(600); await shot('n_wheel')
        await press(); await pg.wait_for_timeout(2000); await shot('n_wheel2')
        await ev("wheelSystem.finish(null)")
        await ev("tuneSystem.start(()=>{})"); await pg.wait_for_timeout(800); await shot('n_tune')
        await ev("tuneSystem.finish(false)")
        await ev("gameState.mode='OVERWORLD';pauseMenu.open();pauseMenu.idx=5"); await pg.wait_for_timeout(200); await shot('n_pause_cute')
        await ev("['cute_bunny','cute_cat','cute_duck'].forEach(k=>setF(k));setF('passQuest');pauseMenu.idx=2"); await pg.wait_for_timeout(200); await shot('n_pause_parts')
        # dark
        await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];setF('route_kill');gameState.stats.kills=1;switchRoom('lounge',240,150)"); await pg.wait_for_timeout(2500); await shot('n_dark_lounge')
        print(errs); await b.close()
asyncio.run(main())
