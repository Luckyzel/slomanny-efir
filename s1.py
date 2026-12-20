import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':960,'height':660})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('C:'+m.text) if m.type=='error' and 'google' not in m.text.lower() and 'ERR_' not in m.text and '403' not in m.text else None)
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        print('errs0',errs)
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(600)
        print('mode',await ev("[gameState.mode,gameState.currentRoom,introSystem.i]"))
        for i in range(9):
            await pg.screenshot(path=f'shots/intro{i}.png')
            await ev("introSystem.vis=999"); await pg.wait_for_timeout(100)
            await pg.keyboard.press('z'); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(1500)
        print('after intro',await ev("[gameState.mode,gameState.currentRoom,director.active]"), errs)
        await pg.screenshot(path='shots/wake0.png')
        await b.close()
asyncio.run(main())
