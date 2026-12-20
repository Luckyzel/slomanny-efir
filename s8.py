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
        await ev("director.reset();gameState.mode='OVERWORLD';setF('hasStub');setF('doorOpen');setF('loopDone')")
        await ev("(()=>{const s=inkStudio;s.open({cat:'gift'});s.cat='gift';for(let y=10;y<=20;y++)for(let x=6;x<=17;x++){if(y==10||y==20||x==6||x==17)s.paint(x,y,(x%2)?2:7)};for(let y=9;y<=20;y++){s.paint(11,y,4);s.paint(12,y,4)};s.finish()})()")
        await pg.wait_for_timeout(900)
        await ev("switchRoom('dorms',60,178,true)"); await pg.wait_for_timeout(300)
        await ev("(()=>{const it=ROOMS.dorms.byId.puzzles_d;player.x=it.sx+10;player.y=it.by-8;player.dir='up'})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(400)
        for i in range(40):
            if await ev("gameState.mode==='OVERWORLD'&&!director.active"): break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(220)
        await ev("player.x=250;player.y=196"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/gift_after.png')
        print(await ev("[F('gift_puzzles'),DR().list.map(d=>d.st)]"), errs)
        await b.close()
asyncio.run(main())
