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
        await adv(250,'br',0,1)
        print('loop2',await ev("[gameState.mode,gameState.currentRoom,F('loopDone'),F('sliceEnd')]"), errs)

        print('crack1',await ev("[F('crack1'),F('loopDone'),gameState.currentRoom]"), errs)
        await shot('dorms_table')
        # --- графит: тратим всё, проверяем что не заблокировано
        await ev("gameState.ink=0")
        await pg.keyboard.press('r'); await pg.wait_for_timeout(300)
        print('studio start with ink=0 ->', await ev("[gameState.mode, inkStudio.start, inkStudio.left()]"))
        await ev("(()=>{const s=inkStudio;s.cat='gift';for(let y=20;y<=40;y++)for(let x=12;x<=35;x++){if(y==20||y==40||x==12||x==35)s.paint(x,y,(x%2)?2:7)};s.col=4;s.fill(20,30);for(let y=18;y<=40;y++){s.paint(23,y,6);s.paint(24,y,6)};s.finish()})()")
        await pg.wait_for_timeout(1000)
        print('after draw gift ink',await ev("[Math.round(gameState.ink),DR().list.map(d=>d.cat+':'+d.st),gameState.mode]"))
        await ev("gameState.ink=3"); 
        await ev("(()=>{const it=ROOMS.dorms.byId.wpnz_d;player.x=it.sx+30;player.y=it.by-16;player.dir='left'})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(400); await adv(40,'gift',0)
        print('gift',await ev("[F('gift_wpnz'),gameState.mode]"), errs)
        # регенерация
        await ev("gameState.ink=10"); await pg.wait_for_timeout(2200)
        print('regen',await ev("Math.round(gameState.ink*10)/10"))
        # смена комнаты -> полный
        await ev("gameState.ink=5; switchRoom('stage',150,160,true)"); await pg.wait_for_timeout(400)
        print('room refill',await ev("Math.round(gameState.ink)"))
        await shot('stage_crates')
        # звезда
        await ev("gameState.ink=1; starInteract('star_stage')"); await pg.wait_for_timeout(300)
        print('star refill',await ev("Math.round(gameState.ink)"))
        for _ in range(8):
            if await ev("gameState.mode")=='OVERWORLD': break
            await pg.keyboard.press('x'); await pg.wait_for_timeout(200)
        # сохранение/загрузка
        await ev("saveToSlot(1)"); await ev("gameState.ink=12; setF('zzz')"); await ev("loadSlot(1)"); await pg.wait_for_timeout(800)
        print('load',await ev("[gameState.currentRoom,F('crack1'),F('doorOpen'),F('zzz'),DR().list.length]"), errs)
        # простой: показывается один раз
        await ev("setF('idleShown',false);lastInputTime=performance.now()-41000"); await pg.wait_for_timeout(500)
        m1=await ev("gameState.mode"); await ev("dialogueSystem.finish&&dialogueSystem.finish()"); await pg.wait_for_timeout(300)
        await ev("lastInputTime=performance.now()-90000"); await pg.wait_for_timeout(500)
        print('idle',m1,await ev("[gameState.mode,F('idleShown')]"), errs)
        await b.close()
asyncio.run(main())
