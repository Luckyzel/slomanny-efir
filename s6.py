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
        async def shot(n): await pg.screenshot(path=f'shots/{n}.png')
        # 1) тест-мир по T на заставке
        await ev("titleSystem.open('main')"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('t'); await pg.wait_for_timeout(800)
        print('test',await ev("[gameState.mode,gameState.currentRoom,TEST_MODE,F('hasStub')]"))
        for _ in range(4):
            await pg.keyboard.press('z'); await pg.wait_for_timeout(250)
        print('test2',await ev("[gameState.mode,gameState.currentRoom]"))
        # лестница и сидение в тест-мире
        await ev("(()=>{const it=ROOMS.hall.byId.sofa_t;player.x=it.sx+20;player.y=it.by-20;player.dir='up'})()"); await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
        print('sit',await ev("!!player.sit")); await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(200)
        # бой через консоль
        await ev("gameState.mode='BATTLE';battleSystem.start('chef')"); await pg.wait_for_timeout(1500); await shot('battle'); 
        for _ in range(6): await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
        print('battle',await ev("[gameState.mode,battleSystem.phase]"), errs)
        await ev("gameState.mode='OVERWORLD'")
        await ev("rhythmSystem.start(()=>{})"); await pg.wait_for_timeout(1200); await shot('rhythm'); await ev("gameState.mode='OVERWORLD'")
        # 2) настройки
        await ev("settingsMenu.open('PAUSE')"); await pg.wait_for_timeout(300); await shot('settings')
        await pg.mouse.click(480,250); await pg.wait_for_timeout(100)
        await ev("gameState.mode='OVERWORLD'")
        # 3) пропуск катсцены: новая игра -> intro -> wake, держим Backspace
        await ev("TEST_MODE=false;titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(600)
        print('wake active',await ev("director.active"))
        await pg.keyboard.down('Backspace'); await pg.wait_for_timeout(1600); await pg.keyboard.up('Backspace')
        for i in range(30):
            if not await ev("director.active||gameState.mode!=='OVERWORLD'"): break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(200)
        print('skipped',await ev("[director.active,gameState.mode,F('wakeDone'),gameState.currentRoom,director.ov.a]"), errs)
        await b.close()
asyncio.run(main())
