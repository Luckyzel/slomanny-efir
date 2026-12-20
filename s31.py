import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':720})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(2500)
        ev=pg.evaluate
        async def shot(n):
            el=await pg.query_selector('#gameCanvas'); await el.screenshot(path=f'shots/u_{n}.png')
        await shot('title')
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(600)
        await ev("(()=>{director.reset&&director.reset();dialogueSystem.active=false;gameState.mode='OVERWORLD';switchRoom('dorms',200,150,true)})()"); await pg.wait_for_timeout(500)
        await shot('hud')
        await pg.keyboard.press('x'); await pg.wait_for_timeout(500); await shot('pause')
        for i in range(3):
            await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(120)
        await shot('pause2')
        await pg.keyboard.press('x'); await pg.wait_for_timeout(300)
        await ev("(()=>{gameState.mode='BATTLE';battleSystem.start('drone')})()"); await pg.wait_for_timeout(3000)
        for i in range(25):
            ph=await ev("battleSystem.phase")
            if ph=='MENU': break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(250)
        await shot('battle')
        print(errs, await ev("battleSystem.phase"))
        await b.close()
asyncio.run(main())
