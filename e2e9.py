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
        await ev("gameState.mode='OVERWORLD';cutsceneSystem.active=false;dialogueSystem.queue=[];['puzzlesDone','wpnzDone','duoDone'].forEach(k=>setF(k))")
        async def tryexit(room,x,y):
            await ev(f"gameState.mode='OVERWORLD';dialogueSystem.queue=[];switchRoom('{room}',{x},{y},true);fade.phase=null")
            await ev(f"tryExits(ROOMS['{room}'])"); await pg.wait_for_timeout(900)
            return await ev("[gameState.mode,gameState.currentRoom]")
        print('radio->gs no badge', await tryexit('radio',430,130))
        await ev("setF('badge')")
        print('radio->gs badge', await tryexit('radio',430,130))
        print('archive->ws', await tryexit('archive',230,10))
        print('backstage->static closed', await tryexit('backstage',222,230))
        await ev("setF('pass_chip');setF('pass_fw');storyWatch()")
        print('backstage->static open', await tryexit('backstage',222,230))
        print('dinner->lounge', await tryexit('dinner',430,130))
        print('hall->lounge', await tryexit('hall',20,130))
        print('lounge->hall (no meggy)', await tryexit('lounge',430,130))
        print('backstage->control closed', await tryexit('backstage',430,130))
        await ev("setF('clapperDone');setF('pass_key');storyWatch()")
        print('backstage->control open', await tryexit('backstage',430,130))
        print(errs); await b.close()
asyncio.run(main())
