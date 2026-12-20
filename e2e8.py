import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio
from playwright.async_api import async_playwright
OUT=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+ROOT+'index.html'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        async def press(c='KeyZ'): await ev(f"justPressed['{c}']=true"); await pg.wait_for_timeout(70)
        async def shot(n): await pg.screenshot(path=OUT+n+'.png', clip={'x':20,'y':120,'width':960,'height':542})
        async def skip(maxn=80):
            for i in range(maxn):
                m=await ev("gameState.mode")
                if m not in ('DIALOGUE',): return m
                await press(); await pg.wait_for_timeout(60)
            return 'stuck'
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];['puzzlesDone','wpnzDone','duoDone','pizzaTable'].forEach(k=>setF(k))")
        # Meggy intro through choices
        await ev("switchRoom('lounge',240,170,true);meggyIntro()")
        for i in range(40):
            if await ev("dialogueSystem.queue[dialogueSystem.currentIndex].choices?1:0"): break
            await press(); await pg.wait_for_timeout(60)
        for i in range(60):
            if await ev("dialogueSystem.visibleChars>=dialogueSystem.totalPlainLength"): break
            await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(300)
        for k in range(3): await press('ArrowDown')
        await shot('r_prof')
        await press(); await pg.wait_for_timeout(200)
        for i in range(60):
            m=await ev("gameState.mode")
            if m!='DIALOGUE': break
            await press(); await pg.wait_for_timeout(60)
        print('after intro', await ev("[gameState.mode,F('meggyDone'),F('badge')]"))
        await ev("dialogueSystem.queue=[];gameState.mode='OVERWORLD'")
        # wheel
        await ev("wheelSystem.start(()=>{}); wheelSystem.finish(true)")
        await ev("(()=>{wheelSystem.start(ok=>{});})()")
        await ev("wheelSystem.pts=3;wheelSystem.state='end';wheelSystem.msgT=2;wheelSystem.onEnd=(ok)=>{window.__w=ok}"); await pg.wait_for_timeout(200)
        print('wheel', await ev("window.__w"))
        await ev("gameState.mode='OVERWORLD';wheelPlay.length")
        await ev("wheelSystem.start((ok)=>{ if(ok){setF('pass_chip')} })"); await ev("wheelSystem.pts=3;wheelSystem.state='end';wheelSystem.msgT=2"); await pg.wait_for_timeout(200)
        await ev("bugRight()"); print('fw', await skip())
        await ev("staticFinale()"); print('key', await skip())
        await pg.wait_for_timeout(300)
        print(await ev("[F('pass_chip'),F('pass_fw'),F('pass_key'),F('staticOpen'),F('ctrlKey'),passCount(),partsCount()]"))
        # cute
        await ev("gameState.mode='OVERWORLD';switchRoom('lounge',240,170,true);cuteInteract('cute_bunny')"); print('cute', await skip(), await ev("cuteCount()"))
        # goal hint
        print(await ev("goalHint()"))
        # gates: backstage->control
        await ev("setF('clapperDone');gameState.parts.button=gameState.parts.antenna=gameState.parts.batteries=true;gameState.mode='OVERWORLD';switchRoom('backstage',380,140,true)")
        await ev("setF('ctrlKey',false)"); 
        # reunion + argument
        await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];switchRoom('control',240,170,true);pedestalInteract()"); print('ped', await skip(160))
        print(await ev("[gameState.mode, F('remoteBuilt'), F('argShared')||F('argShift')||F('argVote')]"))
        await shot('r_after')
        # dark
        await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];setF('route_kill');gameState.stats.kills=2;['gs','ws','static'].length")
        await ev("switchRoom('radio',380,150,true)")
        await ev("DARK_PROP['tapes'].length"); 
        await ev("darkProp('tapes')"); print('dark prop', await skip())
        print(await ev("goalHint()"))
        # restart
        await ev("saveMenuSystem.open();saveMenuSystem.choiceIndex=2"); await press(); await pg.wait_for_timeout(200); await shot('r_confirm')
        await ev("saveMenuSystem.confIdx=0"); await press(); await pg.wait_for_timeout(300)
        print('restart', await ev("[gameState.currentRoom, Object.keys(gameState.flags).length, gameState.lv, gameState.mode]"))
        await shot('r_restart')
        print(errs); await b.close()
asyncio.run(main())
