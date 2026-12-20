import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
OUT=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1200)
        ev=pg.evaluate
        async def press(c='KeyZ'): await ev(f"justPressed['{c}']=true"); await pg.wait_for_timeout(80)
        async def shot(n): await pg.screenshot(path=OUT+n+'.png', clip={'x':20,'y':120,'width':960,'height':542})
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[]")
        # pacifist bark
        for who in ['chef','djbug','claper','puzzles','wpnz']:
            try:
                await ev(f"battleSystem.start('{who}')"); await pg.wait_for_timeout(2500)
                ph=await ev("battleSystem.phase"); print(who,'phase',ph)
            except Exception as e: print('ERR',who,e)
        await ev("battleSystem.start('chef')"); await pg.wait_for_timeout(2500)
        for _ in range(3): await press()
        await pg.wait_for_timeout(300); print(await ev("battleSystem.phase")); await shot('k_menu')
        await ev("battleSystem.startDodge && battleSystem.startDodge('Тест')"); await pg.wait_for_timeout(500)
        print(await ev("battleSystem.phase")); await shot('k_bark')
        await pg.wait_for_timeout(2500); print(await ev("battleSystem.phase")); await shot('k_dodge')
        await ev("battleSystem.leave&&battleSystem.leave()"); 
        # dark route
        await ev("gameState.mode='OVERWORLD';setF('route_kill');gameState.stats.kills=2;setF('killed_puzzles');setF('dead_puzzles_studio');switchRoom('studio',150,150,true)"); await pg.wait_for_timeout(1500); await shot('k_dark_studio')
        await ev("gameState.mode='OVERWORLD';switchRoom('radio',150,150,true)"); await pg.wait_for_timeout(1500); await shot('k_dark_radio')
        await ev("battleSystem.start('claper')"); await pg.wait_for_timeout(2500); await shot('k_dark_intro')
        for _ in range(3): await press()
        await ev("battleSystem.startDodge('x')"); await pg.wait_for_timeout(600); await shot('k_dark_bark'); await pg.wait_for_timeout(2500); await shot('k_dark_dodge')
        print(errs); await b.close()
asyncio.run(main())
