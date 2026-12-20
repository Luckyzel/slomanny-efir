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
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(600)
        # 1) старый рисунок 24x24 мигрирует
        r=await ev("(()=>{const it={id:'old1',cat:'key',px:'0'.repeat(576).split('').map((c,i)=>(i%24>5&&i%24<18&&i>200&&i<300)?'3':'0').join(''),n:100,st:'inv'};drMigrate(it);const m=it;return [m.px.length,m.mig,typeof drSprite(m,'held')]})()")
        print('migrate',r)
        # 2) сохранение/загрузка со всеми новыми флагами
        await ev("(()=>{['droneStart','droneIn','droneDone','wallOpen','generalIn','seamFound','quartersOpen','ch2Done'].forEach(f=>setF(f));gameState.currentRoom='quarters';switchRoom('quarters',100,150,true);})()")
        await pg.wait_for_timeout(400)
        await ev("saveToSlot ? saveToSlot(1) : null")
        await ev("restartGame()"); await pg.wait_for_timeout(300)
        print('reset',await ev("[F('wallOpen'),ROOMS.dorms.exits.length,gameState.currentRoom]"))
        await ev("loadSlot(1)"); await pg.wait_for_timeout(500)
        print('loaded',await ev("[F('wallOpen'),F('ch2Done'),gameState.currentRoom,gameState.mode]"), errs)
        await ev("(()=>{switchRoom('dorms',420,130,true)})()"); await pg.wait_for_timeout(300)
        print('dorms exits',await ev("ROOMS.dorms.exits.map(e=>e.d)"))
        # 3) убийство дрона
        await ev("restartGame()"); await pg.wait_for_timeout(300)
        await ev("(()=>{gameState.mode='BATTLE';battleSystem.start('drone');setF('killed_drone');battleSystem.finishKill();})()"); await pg.wait_for_timeout(500)
        for i in range(60):
            st=await ev("[gameState.mode,director.active]")
            if st[0]=='OVERWORLD' and not st[1]: break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(200)
        print('kill', await ev("[gameState.mode,F('killed_drone'),F('wallOpen'),killRoute()]"), errs)
        await b.close()
asyncio.run(main())
