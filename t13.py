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
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];setF('route_kill');battleSystem.start('wpnz')")
        await pg.wait_for_timeout(2600)
        print(await ev("[battleSystem.phase, battleSystem.hard, battleSystem.enemyMaxHp]"))
        await ev("gameState.maxHp=60;gameState.hp=60;const s=battleSystem;s.phase='DODGE';s.invulnTimer=0;s.bullets=[{type:'bar',x:0,y:0,w:480,h:270,vx:0,vy:0,color:'#fff'}]; s.attackTime=99;")
        for i in range(5):
            await pg.wait_for_timeout(700)
            print(i, await ev("[gameState.hp, battleSystem.phase, battleSystem.invulnTimer.toFixed(2)]"))
        print(errs); await b.close()
asyncio.run(main())
