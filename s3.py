import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':960,'height':660})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate; n=[0]
        async def shot(name): await pg.screenshot(path=f'shots/{name}.png')
        async def adv(maxn=80, shots=None, every=6, tag='a'):
            for i in range(maxn):
                st=await ev("[gameState.mode,director.active]")
                if st[0]=='OVERWORLD' and not st[1]: break
                if shots and i%every==0: await shot(f'{tag}{i:02d}')
                await pg.keyboard.press('z'); await pg.wait_for_timeout(260)
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(400)
        await ev("introSystem.finish()"); await pg.wait_for_timeout(500)
        await adv(60, True, 3, 'wake')
        print('wake done',await ev("[gameState.mode,director.active,gameState.currentRoom,F('wakeDone')]"), errs)
        await shot('stage1')
        # к манекену
        await ev("(()=>{const it=ROOMS.stage.byId.jester;player.x=it.sx;player.y=it.by-18;player.dir='up'})()")
        await pg.wait_for_timeout(300); await shot('stage_near'); await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
        await adv(40, True, 4, 'stub')
        print('stub',await ev("[F('hasStub'),gameState.mode]"), errs)
        # студия: нарисовать ключ
        await pg.keyboard.press('r'); await pg.wait_for_timeout(300)
        print('studio',await ev("gameState.mode"))
        await ev("(()=>{const s=inkStudio;for(let x=2;x<9;x++)for(let y=9;y<14;y++){if(Math.hypot(x-5,y-11)>1.7&&Math.hypot(x-5,y-11)<3.2)s.paint(x,y,4)};for(let x=8;x<22;x++){s.paint(x,11,4);s.paint(x,12,4)};[17,18,20].forEach(x=>{s.paint(x,13,4);s.paint(x,14,4)})})()")
        await pg.wait_for_timeout(200); await shot('studio1')
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1200)
        print('drawn',await ev("[gameState.mode,DR().list.length,DR().hand,Math.round(gameState.ink)]"), errs)
        await shot('hand')
        # к двери
        await ev("(()=>{const it=ROOMS.stage.byId.stage_door;player.x=it.sx+8;player.y=it.by-8;player.dir='up'})()")
        await pg.wait_for_timeout(300); await pg.keyboard.press('z'); await pg.wait_for_timeout(500); await shot('door_fly')
        await adv(40, True, 4, 'door')
        print('door',await ev("[F('doorOpen'),gameState.mode,DR().list[0].st]"), errs)
        await shot('door_open')
        # сохранение у звезды перед входом
        await ev("(()=>{const it=ROOMS.stage.byId.star_stage;player.x=it.x;player.y=it.by+2;player.dir='up'})()")
        await pg.wait_for_timeout(200); await pg.keyboard.press('z'); await pg.wait_for_timeout(500); await shot('save1')
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300); await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(400); await shot('save2')
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300); await adv(10)
        print('saved',await ev("[gameState.mode,!!readSlot(1)]"), errs)
        await b.close()
asyncio.run(main())
