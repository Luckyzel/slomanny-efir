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
        async def shot(n): await pg.screenshot(path=f'shots/{n}.png')
        async def adv(maxn=120, every=5, tag='a', pick=None):
            for i in range(maxn):
                st=await ev("[gameState.mode,director.active]")
                if st[0]=='OVERWORLD' and not st[1]: break
                if every and i%every==0: await shot(f'{tag}{i:03d}')
                await pg.keyboard.press('z'); await pg.wait_for_timeout(240)
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(300)
        await adv(80,0)
        await ev("(()=>{const it=ROOMS.stage.byId.jester;player.x=it.sx;player.y=it.by-18;player.dir='up'})()"); await pg.wait_for_timeout(200); await pg.keyboard.press('z'); await pg.wait_for_timeout(300); await adv(60,0)
        await pg.keyboard.press('r'); await pg.wait_for_timeout(200)
        await ev("(()=>{const s=inkStudio;for(let x=2;x<9;x++)for(let y=9;y<14;y++){if(Math.hypot(x-5,y-11)>1.7&&Math.hypot(x-5,y-11)<3.2)s.paint(x,y,4)};for(let x=8;x<22;x++){s.paint(x,11,4);s.paint(x,12,4)};[17,18,20].forEach(x=>{s.paint(x,13,4);s.paint(x,14,4)})})()")
        await shot('studio2'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1200)
        await ev("player.dir='right'"); await pg.wait_for_timeout(200); await shot('hand2')
        await ev("(()=>{const it=ROOMS.stage.byId.stage_door;player.x=it.sx+8;player.y=it.by-8;player.dir='up'})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300); await adv(40,0)
        await shot('door_open2')
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300)   # войти
        await adv(200, 4, 'loop')
        print('loop end',await ev("[gameState.mode,gameState.currentRoom,F('loopDone'),F('sliceEnd')]"), errs)
        await shot('dorms_free')
        await b.close()
asyncio.run(main())
