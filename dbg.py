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
        await ev("cutsceneSystem.active=false; dialogueSystem.queue=[]; gameState.mode='OVERWORLD'")
        await ev("battleSystem.start('dj')"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+'dj_menu.png',clip={'x':20,'y':120,'width':960,'height':542})
        await ev("gameState.hp=999;gameState.maxHp=999; battleSystem.startDodge()"); await pg.wait_for_timeout(2100)
        await pg.screenshot(path=OUT+'dj_dodge.png',clip={'x':20,'y':120,'width':960,'height':542})
        print(await ev("gameState.mode"), errs)
        # ворота: без флагов
        await ev("gameState.hp=20;gameState.maxHp=20;gameState.mode='OVERWORLD'; switchRoom('studio',404,126,true)")
        await ev("player.x=430; player.y=126"); await pg.wait_for_timeout(300)
        print('gate1', await ev("[gameState.mode, gameState.currentRoom, countOf('gate_studio_gate')]"))
        await b.close()
asyncio.run(main())
