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
        await ev("(()=>{const s=inkStudio;s.open({});s.brush=0;for(let x=2;x<20;x++)for(let y=14;y<34;y++){const d=Math.hypot(x-11,y-24);if(d>5&&d<8.5)s.paint(x,y,4)};for(let x=18;x<44;x++){s.paint(x,23,1);s.paint(x,24,1);s.paint(x,25,1)};[34,37,41].forEach(x=>{for(let y=26;y<31;y++){s.paint(x,y,5);s.paint(x+1,y,5)}});s.finish()})()")
        await pg.wait_for_timeout(1200)
        # дверь, потом вторая ветка выборов (вниз+Z)
        await ev("(()=>{const it=ROOMS.stage.byId.stage_door;player.x=it.sx+8;player.y=it.by-8;player.dir='up'})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300); await adv(60)
        print('door',await ev("[F('doorOpen'),gameState.mode]"))
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300)
        await adv(250,'br',0,1)
        print('loop2',await ev("[gameState.mode,gameState.currentRoom,F('loopDone'),F('sliceEnd')]"), errs)
        # подарок: рисуем подарок, даём WPNZ
        await pg.keyboard.press('r'); await pg.wait_for_timeout(300)
        await ev("(()=>{const s=inkStudio;s.cat='gift';for(let y=20;y<=40;y++)for(let x=12;x<=35;x++){if(y==20||y==40||x==12||x==35)s.paint(x,y,(x%2)?2:7)};s.col=4;s.fill(20,30);for(let y=18;y<=40;y++){s.paint(23,y,6);s.paint(24,y,6)};s.finish()})()")
        await pg.wait_for_timeout(1000)
        await ev("(()=>{const it=ROOMS.dorms.byId.wpnz_d;player.x=it.sx+30;player.y=it.by-16;player.dir='left'})()"); await pg.wait_for_timeout(300)
        await shot('gift0'); await pg.keyboard.press('z'); await pg.wait_for_timeout(400); await shot('gift1'); await adv(40,'gift',6)
        print('gift',await ev("[F('gift_wpnz'),DR().list.map(d=>d.cat+':'+d.st),gameState.mode]"), errs)
        await shot('gift_given')
        # меню РИСУНКИ
        await pg.keyboard.press('x'); await pg.wait_for_timeout(200)
        for _ in range(2): await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(100)
        await shot('pause_ink'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)
        await ev("gameState.mode='OVERWORLD'")
        # сохранение/загрузка
        await ev("(()=>{saveToSlot(2)})()"); st1=await ev("JSON.stringify([DR().list.map(d=>d.st+d.room),Math.round(gameState.ink),F('doorOpen'),F('loopDone')])")
        await ev("restartGame()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(300)
        print('after restart',await ev("JSON.stringify([DR().list.length,F('doorOpen'),gameState.currentRoom])"))
        await ev("loadSlot(2)"); await pg.wait_for_timeout(600)
        st2=await ev("JSON.stringify([DR().list.map(d=>d.st+d.room),Math.round(gameState.ink),F('doorOpen'),F('loopDone')])")
        print('save',st1); print('load',st2, errs)
        await shot('loaded')
        await b.close()
asyncio.run(main())
