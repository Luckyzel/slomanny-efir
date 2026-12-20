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
        await ev("setF('hasStub');setF('stubSeen');setF('wakeDone')")
        await pg.keyboard.press('r'); await pg.wait_for_timeout(300)
        await ev("(()=>{const s=inkStudio;s.col=1;for(let x=2;x<20;x++)for(let y=14;y<34;y++){const d=Math.hypot(x-11,y-24);if(d>5&&d<8.5)s.col=4,s.paint(x,y,4)};s.col=2;for(let x=18;x<44;x++){s.paint(x,23,2);s.paint(x,24,2);s.paint(x,25,2)};s.col=1;s.tool='fill';s.fill(11,24);[34,37,41].forEach(x=>{for(let y=26;y<32;y++){s.paint(x,y,5);s.paint(x+1,y,5)}});s.tool='pen';s.cx=30;s.cy=26})()")
        await pg.wait_for_timeout(200); await pg.screenshot(path='shots/st48.png')
        # мышью
        box=await pg.evaluate("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
        sx=box[2]/480; sy=box[3]/270
        x0=box[0]+(18+4*30)*sx; y0=box[1]+(32+4*8)*sy
        await pg.mouse.move(x0,y0); await pg.mouse.down(); await pg.mouse.move(x0+60*sx,y0+30*sy,steps=10); await pg.mouse.up()
        print('after mouse',await ev("inkStudio.count()"))
        await ev("inkStudio.back()"); print('undo',await ev("inkStudio.count()"))
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1200)
        print('mode',await ev("[gameState.mode,DR().list.length,DR().hand]"), errs)
        await ev("(()=>{player.x=200;player.y=170;player.dir='down'})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/held48.png')
        await ev("inkDrop()"); await pg.wait_for_timeout(300)
        await ev("(()=>{player.x=200;player.y=210;player.dir='up'})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/floor48.png')
        await ev("pauseMenu.open&&pauseMenu.open()"); 
        print(errs)
        await b.close()
asyncio.run(main())
