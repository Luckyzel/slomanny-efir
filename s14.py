import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':960,'height':660})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(300)
        for i in range(70):
            if (await ev("gameState.mode"))=='OVERWORLD' and not (await ev("director.active")): break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(180)
        await ev("player.x=60;player.y=170")
        await pg.keyboard.down('Shift'); await pg.keyboard.down('ArrowRight'); 
        for i in range(6): await pg.wait_for_timeout(110); 
        await pg.screenshot(path='shots/run1.png')
        await pg.keyboard.up('ArrowRight'); await pg.keyboard.up('Shift')
        seq=[]
        for i in range(12):
            seq.append(round(await ev("player.stride"),2)); await pg.wait_for_timeout(40)
        print('settle',seq, await ev("[DUST.length, player.stride%4]"))
        await pg.keyboard.press('z'); await pg.wait_for_timeout(60)
        print(errs)
        await b.close()
asyncio.run(main())
