import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];switchRoom('dinner',230,150,true);fade.phase=null;battleSystem.start('duo')")
        await pg.wait_for_timeout(900)
        await pg.screenshot(path='shots/b_duo_intro.png')
        await pg.wait_for_timeout(2500)
        print('phase', await ev("battleSystem.phase"), await ev("[battleSystem.enemyMaxHp]"))
        await pg.screenshot(path='shots/b_duo.png')
        # i-frames test
        await ev("battleSystem.phase='DODGE'; gameState.hp=20; battleSystem.invulnTimer=0; battleSystem.hard=true")
        r = await ev("""(()=>{const s=battleSystem; s.bullets=[]; return Object.keys(s).filter(k=>/soul|heart/i.test(k))})()""")
        print(r)
        for k,hp in [('puzzles',0),('wpnz',0),('chef',0),('dj',0),('claper',0)]:
            await ev(f"battleSystem.start('{k}')")
            print(k, await ev("battleSystem.enemyMaxHp"))
        print(errs); await b.close()
asyncio.run(main())
