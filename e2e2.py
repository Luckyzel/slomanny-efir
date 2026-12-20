import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
OUT=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' and 'ERR_TUNNEL' not in m.text else None)
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1200)
        ev=pg.evaluate
        async def press(c='KeyZ'): await ev(f"justPressed['{c}']=true"); await pg.wait_for_timeout(80)
        async def mode(): return await ev("gameState.mode")
        async def run_dlg(pick=None, maxn=200):
            for _ in range(maxn):
                if await mode()!='DIALOGUE': return True
                info=await ev("(()=>{const l=dialogueSystem.queue[dialogueSystem.currentIndex]||{};return {typing:dialogueSystem.visibleChars<dialogueSystem.totalPlainLength,ch:(l.choices||[]).map(c=>c.label)}})()")
                if info['ch'] and not info['typing']:
                    i=pick(info['ch']) if pick else len(info['ch'])-1
                    await ev(f"dialogueSystem.choiceIndex={i}")
                await press()
            return False
        async def room(r,x,y): await ev(f"switchRoom('{r}',{x},{y},true); gameState.mode='OVERWORLD'; cutsceneSystem.active=false"); await pg.wait_for_timeout(150)
        async def shot(n): await pg.screenshot(path=OUT+n+'.png', clip={'x':20,'y':120,'width':960,'height':542})
        await run_dlg()
        # 1. exit from dialogue: Puzzles menu, choose last (Уйти) and X
        await room('studio',280,150); await ev("player.dir='right'"); await press()
        await pg.wait_for_timeout(300)
        r=await run_dlg(); print('studio talk exits:',r, await mode())
        await ev("interact(roomItem('puzzles_studio'))"); await pg.wait_for_timeout(1500)
        await shot('t_menu5')
        for _ in range(60):
            info=await ev("(()=>{const l=dialogueSystem.queue[dialogueSystem.currentIndex]||{};return {typing:dialogueSystem.visibleChars<dialogueSystem.totalPlainLength,ch:(l.choices||[]).map(c=>c.label)}})()")
            if info['ch'] and not info['typing']: print('choices',info['ch']); break
            await press()
        await shot('t_menu5'); await press('KeyX'); print('after X mode', await mode())
        # 2. pause menu
        await press('KeyX'); print('pause', await mode()); await pg.wait_for_timeout(100); await shot('t_pause'); await press('KeyX'); print(await mode())
        # 3. fade
        await ev("switchRoom('prison',56,128)"); await pg.wait_for_timeout(200); await shot('t_fade'); await pg.wait_for_timeout(1000); print('after fade',await mode(), await ev("gameState.currentRoom")); await shot('t_title')
        for _ in range(5):
            if await mode()=='DIALOGUE': await run_dlg()
        # 4. battle all enemies, all patterns
        for en in ['puzzles','wpnz','duo','chef','dj','claper']:
            await ev(f"gameState.hp=999;gameState.maxHp=999;battleSystem.start('{en}')"); await pg.wait_for_timeout(300)
            await shot('b_intro_'+en) if en in ('chef','duo') else None
            await press(); await pg.wait_for_timeout(2300); await press()
            for pat in range(4):
                await ev(f"battleSystem.phase='MENU';battleSystem.startDodge();battleSystem.pat={pat}")
                await pg.wait_for_timeout(1800 if pat!=3 else 2200)
                if pat in (1,3) and en in ('chef','dj','claper'): await shot(f'b_{en}_{pat}')
            await ev("battleSystem.phase='MENU';battleSystem.bullets=[]")
            await ev("gameState.mode='OVERWORLD'")
        print('errs so far',errs)
        # 5. attack + kill
        await ev("gameState.hp=20;gameState.maxHp=20;battleSystem.start('chef');battleSystem.phase='MENU'; battleSystem.enemyHp=5")
        await press(); await pg.wait_for_timeout(200); await press() # menu index0 -> attack
        await pg.wait_for_timeout(500); await shot('b_attack'); await press(); await pg.wait_for_timeout(300)
        print('phase',await ev("battleSystem.phase")); await shot('b_killconf')
        await press('ArrowRight'); await press()  # select 'Добить'
        await pg.wait_for_timeout(800); await shot('b_dust'); await pg.wait_for_timeout(1400)
        print('mode after kill',await mode(), await ev("[F('killed_chef'),F('route_kill'),gameState.parts.button,gameState.lv,gameState.exp]"))
        await run_dlg(); await shot('t_afterkill')
        # 6. rhythm
        await ev("rhythmSystem.start((w,q,h,t)=>{window.__r=[w,q,h,t]})"); await pg.wait_for_timeout(2500); await shot('t_rhythm')
        await ev("rhythmSystem.notes.forEach(n=>{n.done=true;n.hit=true});rhythmSystem.hits=rhythmSystem.total"); await pg.wait_for_timeout(1500); print('rhythm',await ev("window.__r"), await mode())
        # 7. cook
        await ev("cookSystem.start((m)=>{window.__c=m})"); await pg.wait_for_timeout(500); await shot('t_cook')
        for _ in range(60):
            if await mode()!='COOK': break
            await ev("(()=>{const R=COOK_ROUNDS[cookSystem.r];cookSystem.pos=cookSystem.zone;})()"); await press(); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(1200); print('cook',await ev("window.__c"), await mode())
        # 8. secret room
        await ev("resetProgress()"); await ev("['puzzlesDone','wpnzDone','duoDone'].forEach(k=>setF(k))")
        await room('dinner',228,120)
        await ev("interact(roomItem('candle_l'))"); await run_dlg(); await ev("interact(roomItem('candle_r'))"); await run_dlg()
        print('secretOpen',await ev("F('secretOpen')"))
        await ev("interact(roomItem('painting'))"); await run_dlg(); await pg.wait_for_timeout(1500)
        for _ in range(8):
            if await mode()=='DIALOGUE': await run_dlg(pick=lambda ch:0)
        print('room',await ev("gameState.currentRoom"), await mode(), 'done',await ev("F('secretDone')")); await shot('t_secret')
        # 9. endings
        await ev("setF('remoteBuilt')"); await ev("endingSystem.start('home')"); await pg.wait_for_timeout(300)
        await ev("endingSystem.phase='card';endingSystem.t=3"); await pg.wait_for_timeout(600); await shot('t_end_good')
        await ev("gameState.mode='OVERWORLD';setF('killed_puzzles');setF('killed_wpnz');setF('route_kill');endingSystem.start('home');endingSystem.phase='card';endingSystem.t=3"); await pg.wait_for_timeout(600); await shot('t_end_void')
        # argument scene
        await ev("resetProgress();gameState.mode='OVERWORLD';argumentScene()"); await run_dlg(pick=lambda ch:1)
        print('arg flags',await ev("[F('argShift'),gameState.mode]"))
        print('ERRORS',errs)
        await b.close()
asyncio.run(main())
