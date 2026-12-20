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
        await ev("titleSystem.startNew()"); await pg.wait_for_timeout(300); await ev("introSystem.finish()"); await pg.wait_for_timeout(500)
        for i in range(60):
            if (await ev("[gameState.mode,director.active]"))[0]=='OVERWORLD' and not (await ev("director.active")): break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(200)
        await ev("switchRoom('dorms',200,190,true)"); await pg.wait_for_timeout(500)
        await ev("""dialogueSystem.start([
          V('puzzles','* Мы справились! Ты слышишь?','happy',{put:{R:'puzzles',C:'wpnz',L:'nadya'}}),
          V('puzzles','* Стой! Не молчи!','angry',{pose:'lean'}),
          V('puzzles','* Что-то не так…','glitch'),
          V('puzzles','* Я правда испугался.','scared'),
          V('puzzles','* Мне грустно.','sad'),
          V('wpnz','* Прошу прощения, мисс.','normal'),
          V('puzzles','* Ха-ха-ха!','laugh',{pose:'bounce'}),
        ])""")
        for i in range(7):
            await pg.wait_for_timeout(1300)
            await pg.screenshot(path=f'shots/pz{i}.png')
            await pg.keyboard.press('z'); await pg.wait_for_timeout(250); await pg.keyboard.press('z')
        print(errs)
        # мир: рост
        await ev("dialogueSystem.finish&&dialogueSystem.finish()"); await pg.wait_for_timeout(400)
        for i in range(10):
            if await ev("gameState.mode")=='OVERWORLD': break
            await pg.keyboard.press('z'); await pg.wait_for_timeout(200)
        await ev("(()=>{player.x=230;player.y=190;player.dir='up'})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/pz_world.png')
        await b.close()
asyncio.run(main())
