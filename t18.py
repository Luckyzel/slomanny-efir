import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        rooms = await ev("Object.keys(ROOMS)")
        fails=[]; n=0
        for rid in rooms:
            exits = await ev(f"ROOMS['{rid}'].exits.map(e=>[e.d,e.to,e.req||null])")
            for d,to,req in exits:
                await ev(f"gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];fade.phase=null;switchRoom('{rid}',100,100,true);{'setF(%r);'%req if req else ''}")
                # встать в проём ногами
                await ev(f"(()=>{{const r=exitRect(ROOMS['{rid}'],'{d}');player.x=r.x+r.w/2-12;player.y=r.y+r.h/2-25;}})()")
                await ev(f"tryExits(ROOMS['{rid}'])"); await pg.wait_for_timeout(700)
                got = await ev("gameState.currentRoom")
                n+=1
                if got!=to: fails.append((rid,d,to,got))
        print('doors', n, 'FAILS', fails)
        # ходьба сквозь дверь: вестибюль -> кухня (вверх), кухня -> кладовка
        for rid,d,to in [('hall','T','kitchen'),('kitchen','T','pantry'),('radio','B','booth'),('archive','R','backstage'),('static','T','backstage')]:
            await ev(f"gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];fade.phase=null;switchRoom('{rid}',100,100,true);setF('badge');setF('chefDone');setF('djDone')")
            g = await ev(f"ROOMS['{rid}'].geo")
            if d=='T': await ev(f"player.x={g['dx']+12};player.y=110")
            elif d=='B': await ev(f"player.x={g['dx']+12};player.y={g['H']}-100")
            elif d=='R': await ev(f"player.x={g['W']}-120;player.y={g['dy']+12}")
            else: await ev(f"player.x=120;player.y={g['dy']+12}")
            key={'T':'ArrowUp','B':'ArrowDown','R':'ArrowRight','L':'ArrowLeft'}[d]
            await pg.keyboard.down(key); await pg.wait_for_timeout(1600); await pg.keyboard.up(key); await pg.wait_for_timeout(900)
            print('walk',rid,'->',await ev("gameState.currentRoom"),'expect',to)
        # камера не выходит за пределы
        await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];fade.phase=null;switchRoom('static',100,100,true);cam.room=null;cam.lock=false")
        mx=[1e9,-1e9,1e9,-1e9]
        for (x,y) in [(60,80),(600,300),(60,300),(600,80)]:
            await ev(f"player.x={x};player.y={y}"); await pg.wait_for_timeout(700)
            c=await ev("[Math.round(cam.x),Math.round(cam.y)]"); print('cam',(x,y),c)
        print(errs); await b.close()
asyncio.run(main())
