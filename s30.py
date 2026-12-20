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
        await ev("(()=>{director.reset&&director.reset();switchRoom('dorms',200,150,true)})()"); await pg.wait_for_timeout(700)
        await pg.screenshot(path='shots/n_dorms.png')
        await ev("(()=>{switchRoom('stage',300,170,true)})()"); await pg.wait_for_timeout(500)
        await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(500); await pg.screenshot(path='shots/n_walk.png')
        await pg.keyboard.down('Shift'); await pg.wait_for_timeout(500); await pg.screenshot(path='shots/n_run.png'); await pg.keyboard.up('Shift'); await pg.keyboard.up('ArrowRight')
        await pg.keyboard.down('ArrowUp'); await pg.wait_for_timeout(400); await pg.screenshot(path='shots/n_up.png'); await pg.keyboard.up('ArrowUp')
        await ev("(()=>{player.x=270;player.y=120;player.dir='right'})()"); await pg.wait_for_timeout(500); await pg.screenshot(path='shots/n_jester.png')
        await ev("dialogueSystem.start([V('nadya','* Тест эмоций.','shock'),V('nadya','* Второй.','hurt'),V('nadya','* Третий.','wink')])"); await pg.wait_for_timeout(1500); await pg.screenshot(path='shots/n_vn.png')
        print(errs)
        await b.close()
asyncio.run(main())
