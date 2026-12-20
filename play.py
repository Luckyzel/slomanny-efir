import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio, sys
from playwright.async_api import async_playwright
OUT=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.goto('file://'+ROOT+'index.html')
        await pg.wait_for_timeout(1800)
        await pg.screenshot(path=OUT+'s1_intro.png')
        async def tap(code, n=1, wait=120):
            for _ in range(n):
                await pg.keyboard.press(code); await pg.wait_for_timeout(wait)
        # skip intro dialogue
        for _ in range(4):
            await tap('KeyZ'); await pg.wait_for_timeout(250); await tap('KeyX')
        # jump state directly for visual checks
        async def goto(room,x,y):
            await pg.evaluate(f"switchRoom('{room}',{x},{y}); gameState.mode='OVERWORLD';")
            await pg.wait_for_timeout(300)
        await pg.evaluate("gameState.mode='OVERWORLD'; player.x=300;player.y=140;player.dir='right'")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+'s2_studio.png')
        # talk to puzzles
        await pg.keyboard.press('KeyZ'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=OUT+'s3_dialogue.png')
        await goto('prison',54,126)
        await pg.evaluate("player.x=200;player.y=126;player.dir='right'")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+'s4_prison.png')
        await goto('dinner',54,126)
        await pg.evaluate("cutsceneSystem.active=false; dialogueSystem.queue=[]; gameState.mode='OVERWORLD'; player.x=300;player.y=170")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+'s5_dinner.png')
        # battles
        for t in ('puzzles','wpnz','duo'):
            await pg.evaluate(f"battleSystem.start('{t}')")
            await pg.wait_for_timeout(300)
            await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(100)
            await pg.keyboard.press('ArrowLeft'); await pg.wait_for_timeout(100)
            await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(100)
            await pg.keyboard.press('KeyZ'); await pg.wait_for_timeout(300)   # act? menuIndex=1
            await pg.screenshot(path=OUT+f's6_{t}_acts.png')
            await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('KeyZ'); await pg.wait_for_timeout(700)
            await pg.screenshot(path=OUT+f's7_{t}_dodge.png')
        # gating test
        await pg.evaluate("gameState.puzzlesDone=false; switchRoom('studio',404,126); gameState.mode='OVERWORLD'; cutsceneSystem.active=false")
        await pg.evaluate("player.x=425; player.y=126")
        await pg.wait_for_timeout(400)
        mode = await pg.evaluate("[gameState.mode, gameState.currentRoom]")
        print('gate test (expect DIALOGUE, studio):', mode)
        print('ERRORS:', errs)
        await b.close()
asyncio.run(main())
