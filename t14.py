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
        async def run(js):
            await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[]")
            await ev(js); await pg.wait_for_timeout(250)
            t = await ev("(dialogueSystem.lines||dialogueSystem.queue||[]).length")
        for js in ["bufferTalk()","chefTalk()","djTalk()","auntTalk()","claperTalk()","meggyIntro()","meggyTalk()","luigiTalk()","bobTalk()","tariTalk()","toompTalk()","smg4Talk()","puzzlesStudio()","wpnzPrison()","duoTalk('puzzles')","soloTalk('wpnz')","finalDoorLines()","wheelPlay()"]:
            await run(js)
        await ev("gameState.mode='OVERWORLD';wheelSystem.active=false")
        await ev("bugRight();"); await pg.wait_for_timeout(200)
        await ev("staticFinale();"); await pg.wait_for_timeout(200)
        print('parts', await ev("JSON.stringify(gameState.parts)"))
        # dark
        await ev("gameState.mode='OVERWORLD';dialogueSystem.queue=[];gameState.parts={button:false,antenna:false,batteries:false};setF('route_kill');storyWatch()")
        for pid in ['trophy','desk_w','tent']:
            await ev(f"gameState.mode='OVERWORLD';dialogueSystem.queue=[];act2Interact({{id:'{pid}'}})"); await pg.wait_for_timeout(150)
        print('dark parts', await ev("JSON.stringify(gameState.parts)"), await ev("[F('badge'),F('meggyDone')]"))
        for js in ["chefTalk()","djTalk()","claperTalk()","auntTalk()","wpnzPrison()","puzzlesStudio()"]:
            await run(js)
        for k in ['puzzles','wpnz','duo','chef','dj','claper']:
            await ev(f"gameState.mode='OVERWORLD';dialogueSystem.queue=[];battleSystem.start('{k}');battleSystem.finishKill()"); await pg.wait_for_timeout(150)
            await ev(f"gameState.mode='OVERWORLD';dialogueSystem.queue=[];battleSystem.start('{k}');battleSystem.finishVictory && battleSystem.finishVictory()"); await pg.wait_for_timeout(150)
        for n in range(9):
            await ev(f"gameState.mode='OVERWORLD';dialogueSystem.queue=[];photoSystem.start({n});photoSystem.finish()"); await pg.wait_for_timeout(100)
        print(errs); await b.close()
asyncio.run(main())
