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
        print('after-loop',await ev("[gameState.mode,gameState.currentRoom,F('loopDone'),F('sliceEnd')]"), errs)


        print('mode', await ev("[gameState.mode,battleSystem.enemyType,battleSystem.phase]"))
        await pg.wait_for_timeout(2500); await shot('dr_intro')
        for i in range(30):
            ph=await ev("battleSystem.phase")
            if ph in('MENU','BARK'): break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(250)
        await shot('dr_menu')
        for pat in range(4):
            await ev(f"(()=>{{const b=battleSystem;b.beginDodge();b.pat={pat};}})()"); await pg.wait_for_timeout(1700); await shot(f'dr_pat{pat}')
        print('hp', await ev("[gameState.hp,battleSystem.phase]"), errs)
        # победа пощадой
        await ev("(()=>{const b=battleSystem;b.actsDone=[1,2];b.mercyReady=true;b.finishVictory(false)})()")
        await adv(260,'wl',5,0)
        print('after', await ev("[gameState.mode,gameState.currentRoom,F('wallOpen'),F('generalIn'),F('droneDone'),goalHint()]"), errs)
        await shot('dorms_open')
        # в пролом
        await ev("(()=>{player.x=430;player.y=124;player.dir='right'})()"); await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(900); await pg.keyboard.up('ArrowRight'); await pg.wait_for_timeout(900)
        print('room', await ev("[gameState.currentRoom,player.x,player.y]"), errs)
        await shot('corr_a')
        # ловушка
        await ev("(()=>{player.x=440;player.y=124})()"); await pg.wait_for_timeout(500); await adv(60,'sp',0,0)
        print('splice', await ev("[gameState.currentRoom,player.x,gameState.counts.spliceN]"), errs)
        await ev("(()=>{const it=ROOMS.corr1.byId.seam;player.x=it.x+20;player.y=it.y-10;player.dir='down'})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(400); await adv(80,'sm',0,0)
        print('seam', await ev("[F('seamFound'),gameState.mode]"), errs)
        await shot('corr_seam')
        # ключ и дверь
        await ev("(()=>{const s=inkStudio;s.open({});for(let x=2;x<9;x++)for(let y=9;y<14;y++){if(Math.hypot(x-5,y-11)>1.7&&Math.hypot(x-5,y-11)<3.2)s.paint(x,y,4)};for(let x=8;x<22;x++){s.paint(x,11,1);s.paint(x,12,1)};[17,18,20].forEach(x=>{s.paint(x,13,5);s.paint(x,14,5)});s.finish()})()")
        await pg.wait_for_timeout(800); print('inkmode', await ev("[gameState.mode,DR().list.length]"))
        await ev("(()=>{const it=ROOMS.corr1.byId.quarters_door;player.x=it.sx+8;player.y=it.by-8;player.dir='up'})()"); await pg.wait_for_timeout(300)
        print('probe', await ev("(()=>{const r=ROOMS.corr1;const p=probeItem(r);return [p&&p.id,player.x,player.y,gameState.currentRoom,JSON.stringify(DR().list.map(d=>[d.cat,d.st]))]})()"))
        await pg.keyboard.press('z'); await pg.wait_for_timeout(300); await adv(90,'qd',0,0)
        print('door', await ev("[F('quartersOpen'),gameState.mode,gameState.currentRoom]"), errs)
        await pg.keyboard.press('z'); await pg.wait_for_timeout(500)
        await adv(300,'qs',7,1)
        print('quarters', await ev("[gameState.mode,gameState.currentRoom,F('ch2Done'),goalHint()]"), errs)
        await shot('quarters')
        await b.close()
asyncio.run(main())
