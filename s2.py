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
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(600)
        for i in range(6):
            print(await ev("[introSystem.i,introSystem.vis,introSystem.t,gameState.mode]"))
            await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
            await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
        print(errs)
        await b.close()
asyncio.run(main())
