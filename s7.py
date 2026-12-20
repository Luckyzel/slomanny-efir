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
        async def adv(maxn=100):
            for i in range(maxn):
                st=await ev("[gameState.mode,director.active]")
                if st[0]=='OVERWORLD' and not st[1]: break
                await pg.keyboard.press('z'); await pg.wait_for_timeout(200)
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(300); await adv()
        await ev("setF('hasStub')")
        # клавиатурой: R, потом рисуем линию Z + стрелки
        await pg.keyboard.press('r'); await pg.wait_for_timeout(200)
        await ev("inkStudio.cx=2;inkStudio.cy=11")
        await pg.keyboard.down('KeyZ')
        for _ in range(18): await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(40)
        await pg.keyboard.up('KeyZ')
        await pg.keyboard.press('ArrowDown'); await pg.keyboard.down('KeyZ')
        for _ in range(4): await pg.keyboard.press('ArrowLeft'); await pg.wait_for_timeout(40)
        await pg.keyboard.up('KeyZ')
        print('kb cells',await ev("[...inkStudio.g].filter(v=>v).length"))
        # мышью: ластик и рисование перетаскиванием
        box=await pg.evaluate("(()=>{const r=canvas.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        def P(x,y): return (box[0]+x/480*box[2], box[1]+y/270*box[3])
        x0,y0=P(18+8*3,32+8*5); x1,y1=P(18+8*20,32+8*5)
        await pg.mouse.move(x0,y0); await pg.mouse.down(); await pg.mouse.move((x0+x1)/2,y0,steps=6); await pg.mouse.move(x1,y1,steps=6); await pg.mouse.up()
        print('mouse cells',await ev("[...inkStudio.g].filter(v=>v).length"))
        await shot('studio_kb')
        # нехватка: попытка завершить слабый рисунок
        await ev("inkStudio.g.fill(0);inkStudio.paint(3,3,1)"); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        print('reject',await ev("[gameState.mode,inkStudio.msg]")); await shot('studio_reject')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        # рисуем ключ программно, потом C / V / Z подбор
        await ev("(()=>{const s=inkStudio;s.open({});for(let x=2;x<9;x++)for(let y=9;y<14;y++){if(Math.hypot(x-5,y-11)>1.7&&Math.hypot(x-5,y-11)<3.2)s.paint(x,y,2)};for(let x=8;x<22;x++){s.paint(x,11,2);s.paint(x,12,2)};s.finish()})()"); await pg.wait_for_timeout(1000)
        await pg.keyboard.press('c'); await pg.wait_for_timeout(200); print('stow',await ev("[DR().hand,DR().list[0].st]"))
        await pg.keyboard.press('c'); await pg.wait_for_timeout(200); print('take',await ev("[DR().hand,DR().list[0].st]"))
        await ev("player.x=150;player.y=170;player.dir='right'"); await pg.keyboard.press('v'); await pg.wait_for_timeout(300)
        print('drop',await ev("[DR().hand,DR().list[0].st,DR().list[0].room,ROOMS.stage.items.filter(i=>i.dyn).length]")); await shot('dropped')
        await ev("(()=>{const d=DR().list[0];player.x=d.x-26;player.y=d.y-16;player.dir='right'})()"); await pg.wait_for_timeout(300); print('probe',await ev("probeItem(ROOMS.stage)&&probeItem(ROOMS.stage).id"))
        await pg.keyboard.press('z'); await pg.wait_for_timeout(900)
        print('pickup',await ev("[DR().hand,DR().list[0].st,gameState.mode,director.active]"), errs)
        await ev("saveToSlot(1)")
        await b.close()
asyncio.run(main())
