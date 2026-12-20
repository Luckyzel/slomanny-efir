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
        await ev("battleSystem.start('chef');battleSystem.phase='MENU';battleSystem.enemyHp=5;battleSystem.startAttack()")
        await pg.wait_for_timeout(560); await press(); await pg.wait_for_timeout(300)
        print('phase',await ev("battleSystem.phase")); await shot('b_killconf')
        await press('ArrowRight'); await press(); await pg.wait_for_timeout(700); await shot('b_dust'); await pg.wait_for_timeout(1500)
        print(await ev("[gameState.mode,F('killed_chef'),F('route_kill'),gameState.parts.button,gameState.lv,gameState.exp]"))
        await shot('t_afterkill')
        # kill route walk: puzzles dead -> dinner
        await ev("gameState.mode='OVERWORLD';['puzzlesDone'].forEach(k=>setF(k));setF('killed_puzzles');setF('dead_puzzles_studio');switchRoom('studio',150,150,true)"); await pg.wait_for_timeout(200); await shot('t_dead_studio')
        await ev("pauseMenu.open()"); await pg.wait_for_timeout(100); await ev("pauseMenu.idx=1"); await pg.wait_for_timeout(100); await shot('t_pause')
        await ev("gameState.mode='OVERWORLD'; switchRoom('prison',56,128)"); await pg.wait_for_timeout(180); await shot('t_fade')
        await pg.wait_for_timeout(900); await shot('t_title')
        print(errs); await b.close()
asyncio.run(main())
