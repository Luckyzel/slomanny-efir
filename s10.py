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
        async def adv(maxn=200, tag='a', every=0, choose=None):
            for i in range(maxn):
                st=await ev("[gameState.mode,director.active]")
                if st[0]=='OVERWORLD' and not st[1]: break
                if every and i%every==0: await shot(f'{tag}{i:03d}')
                if choose is not None:
                    ch=await ev("(()=>{const l=dialogueSystem.queue[dialogueSystem.currentIndex];return gameState.mode==='DIALOGUE'&&l&&l.choices&&dialogueSystem.visibleChars>=dialogueSystem.totalPlainLength})()")
                    if ch:
                        for _ in range(choose): await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(80)
                await pg.keyboard.press('z'); await pg.wait_for_timeout(230)
        # быстрая подготовка состояния: флаги, ключ нарисован
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(300); await adv(80)
        await ev("setF('hasStub');setF('stubSeen')")
        await ev("(()=>{const s=inkStudio;s.open({});for(let x=2;x<9;x++)for(let y=9;y<14;y++){if(Math.hypot(x-5,y-11)>1.7&&Math.hypot(x-5,y-11)<3.2)s.paint(x,y,4)};for(let x=8;x<22;x++){s.paint(x,11,1);s.paint(x,12,1)};[17,18,20].forEach(x=>{s.paint(x,13,5);s.paint(x,14,5)});s.finish()})()")
        await pg.wait_for_timeout(1200)
        # дверь, потом вторая ветка выборов (вниз+Z)
        await ev("(()=>{const it=ROOMS.stage.byId.stage_door;player.x=it.sx+8;player.y=it.by-8;player.dir='up'})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300); await adv(60)
        print('door',await ev("[F('doorOpen'),gameState.mode]"))
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
        await adv(250,'vn',9,1)
        await shot('dorms_after')
        print('done',await ev("[gameState.mode,F('loopDone')]"),errs)
        await b.close()
asyncio.run(main())
