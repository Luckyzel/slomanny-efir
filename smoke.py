import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1000,'height':720}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(2000)
        ev=pg.evaluate
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(500)
        for r,x,y in [('dorms',200,150),('corr1',300,150),('corr1',430,143)]:
            await ev(f"(()=>{{director.reset&&director.reset();dialogueSystem.active=false;gameState.mode='OVERWORLD';setF('hasStub');setF('wallOpen');setF('seamFound');switchRoom('{r}',{x},{y},true)}})()"); await pg.wait_for_timeout(500)
            el=await pg.query_selector('#gameCanvas'); await el.screenshot(path=f'shots/v_{r}_{x}.png')
        await ev("interact(ROOMS.corr1.byId.pit_mid)"); await pg.wait_for_timeout(600)
        
        for i in range(12):
            if await ev("gameState.mode")=='DRAW': break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(350)
        await pg.wait_for_timeout(300)
        print('mode',await ev("gameState.mode"), await ev("inkStudio.task+':'+inkStudio.cat"), errs)
        el=await pg.query_selector('#gameCanvas'); await el.screenshot(path='shots/v_studio.png')
        await b.close()
asyncio.run(main())
