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
        bad = await ev("""(()=>{const out=[];
          for (const id in ROOMS){ const r=ROOMS[id];
            for (const e of r.exits){ const t=ROOMS[e.to]; const feet={x:e.x+5,y:e.y+20,w:14,h:11};
              const prev=gameState.currentRoom; gameState.currentRoom=e.to;
              const col=isColliding(feet); gameState.currentRoom=prev;
              const back=t.exits.find(q=>q.to===id); 
              const inExit=t.exits.some(q=>rectsOverlap(feet,exitRect(t,q.d)));
              const inb=e.x>24&&e.y>20&&e.x<t.geo.W-48&&e.y<t.geo.H-40;
              if(col||inExit||!inb||!back) out.push([id,e.d,e.to,e.x,e.y,col,inExit,inb,!!back]);
            }
            for (const o of r.items){ if(o.x<24||o.y<20||o.x+o.w>r.geo.W-24||o.sx<0||o.by>r.geo.H) out.push(['item',id,o.id,o.x,o.y,o.sx]);}
          } return out;})()""")
        print('BAD', bad)
        # ходьба в зале + камера
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];fade.phase=null;switchRoom('hall',230,176,true);cam.room=null;cam.lock=false")
        await pg.wait_for_timeout(300)
        c0=await ev("[cam.x,cam.y]")
        await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(1800); await pg.keyboard.up('ArrowRight')
        await pg.wait_for_timeout(400)
        print('cam', c0, await ev("[Math.round(cam.x),Math.round(cam.y),Math.round(player.x),Math.round(player.y)]"))
        # лестница
        await ev("switchRoom('hall',410,130,true);cam.room=null")
        await pg.wait_for_timeout(300)
        await ev("interact(ROOMS.hall.byId.stairs_up)"); await pg.wait_for_timeout(300)
        for _ in range(4):
            await pg.keyboard.press('KeyZ'); await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500)
        print('room after stairs', await ev("[gameState.currentRoom,player.x,player.y,gameState.mode]"))
        await pg.screenshot(path='shots/up1.png')
        # закрыть диалоги и вниз
        for _ in range(6):
            await pg.keyboard.press('KeyZ'); await pg.wait_for_timeout(200)
        await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];fade.phase=null")
        await ev("interact(ROOMS.upper.byId.stairs_dn)")
        for _ in range(5):
            await pg.keyboard.press('KeyZ'); await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500)
        print('back', await ev("[gameState.currentRoom,player.x,player.y,gameState.mode]"))
        # кладовки
        for fn in ['pantry_pizza','booth_tape','props_note','storage_box','memo_o']:
            await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];fade.phase=null")
            await ev(f"INTERACT2.{fn}()"); await pg.wait_for_timeout(120)
        await ev("setF('route_kill');gameState.mode='OVERWORLD';dialogueSystem.queue=[]")
        for fn in ['pantry_pizza','booth_tape','props_note','storage_box','memo_o']:
            await ev(f"INTERACT2.{fn}()"); await pg.wait_for_timeout(80)
        for rid in ['upper','pantry','booth','propsroom','storage','office']:
            await ev(f"gameState.mode='OVERWORLD';dialogueSystem.queue=[];fade.phase=null;switchRoom('{rid}',{ROOMX if False else 0},0,true)") if False else None
        print('errs', errs); await b.close()
asyncio.run(main())
