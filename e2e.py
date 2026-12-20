import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import asyncio, json
from playwright.async_api import async_playwright
OUT=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1000,'height':800})
        errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' and 'ERR_TUNNEL' not in m.text else None)
        await pg.goto('file://'+ROOT+'index.html')
        await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        async def mode(): return await ev("gameState.mode")
        async def press(code='KeyZ'):
            await ev(f"justPressed['{code}']=true"); await pg.wait_for_timeout(70)
        async def run_dialogue(chooser=None, maxn=300):
            """проматывает диалог; chooser(label_list)->index"""
            log=[]
            for _ in range(maxn):
                m=await mode()
                if m!='DIALOGUE': return log
                info=await ev("(()=>{const l=dialogueSystem.queue[dialogueSystem.currentIndex]||{};return {t:l.text||'',typing:dialogueSystem.visibleChars<dialogueSystem.totalPlainLength,ch:(l.choices||[]).map(c=>c.label)}})()")
                if info['ch'] and not info['typing']:
                    idx = chooser(info['ch'], info['t']) if chooser else 0
                    log.append(('CHOICE',info['ch'],idx))
                    await ev(f"dialogueSystem.choiceIndex={idx}")
                await press('KeyZ')
            return log+['TIMEOUT']
        async def room(rid,x=None,y=None):
            await ev(f"switchRoom('{rid}',{x if x is not None else 'player.x'},{y if y is not None else 'player.y'},true); gameState.mode='OVERWORLD'; cutsceneSystem.active=false")
            await pg.wait_for_timeout(200)
        async def shot(name): await pg.screenshot(path=OUT+name+'.png', clip={'x':20,'y':120,'width':960,'height':542})
        # --- интро
        print('intro:', len(await run_dialogue()))
        # --- 9 комнат со скриншотами
        pos={'studio':(150,150),'prison':(150,140),'dinner':(110,176),'hall':(300,150),'kitchen':(230,180),'radio':(260,170),'archive':(300,200),'backstage':(200,150),'control':(300,170)}
        for rid,(x,y) in pos.items():
            await room(rid,x,y); await ev("player.dir='right'"); await shot('r_'+rid)
        # --- Puzzles диалог
        await room('studio',296,150); await ev("player.dir='right'")
        await press(); await pg.wait_for_timeout(200)
        log=await run_dialogue(lambda ch,t: 0 if 'где я' in ch[0] and not hasattr(main,'x') else 2)
        # второй проход чтобы выйти из меню 'где я' -> выбираем поединок
        print('puzzles1:', await mode(), await ev("gameState.mode"))
        if await mode()=='BATTLE': print('battle puzzles started')
        else:
            await ev("puzzlesStudio()"); log=await run_dialogue(lambda ch,t: 2); print('battle?', await mode())
        await shot('b_puzzles_menu')
        # действия: Поаплодировать, Автограф, затем пощада
        await ev("battleSystem.performAct(1)"); await ev("battleSystem.phase='MENU'"); await ev("battleSystem.performAct(2)")
        await pg.wait_for_timeout(300); await shot('b_puzzles_dodge')
        await ev("battleSystem.phase='MENU'"); await ev("battleSystem.doMercy()")
        await run_dialogue(); print('puzzlesDone', await ev("F('puzzlesDone')"), await mode())
        # --- ворота студии
        await room('studio',420,126); await pg.wait_for_timeout(400)
        print('gate studio ->', await ev("[gameState.mode,gameState.currentRoom]"))
        await run_dialogue()
        # --- WPNZ похвалить куртку
        await room('prison',216,160); await ev("player.dir='up'")
        await ev("wpnzPrison()"); await run_dialogue(lambda ch,t: 2)
        print('wpnzDone', await ev("F('wpnzDone')"))
        # --- Дуэт: бой и пощада
        await room('dinner',300,170); await ev("duoTalk('puzzles')"); await run_dialogue(lambda ch,t: 0)
        await ev("battleSystem.performAct(1)"); await ev("battleSystem.phase='MENU'"); await ev("battleSystem.performAct(2)"); await ev("battleSystem.phase='MENU'")
        await ev("battleSystem.doMercy()"); log=await run_dialogue(); print('duoDone', await ev("F('duoDone')"), 'timeout' if 'TIMEOUT' in log else '')
        await shot('d_after_duo')
        # --- Зал каналов: Буфер
        await room('hall',200,170)
        await ev("bufferTalk()"); await run_dialogue(lambda ch,t: 0)  # где что
        for i in range(6):
            await ev("bufferTalk()"); await run_dialogue(lambda ch,t: 2 if 'Подождать' in ch[2] else 0)
        print('pizza after buffer', await ev("[gameState.items.pizza, F('pizzaBuffer')]"))
        # --- Кухня: Шеф
        await room('kitchen',250,190)
        await ev("chefTalk()"); await run_dialogue(lambda ch,t: 0)  # помочь
        await ev("shelfKitchenInteract(); "); await run_dialogue()
        await ev("fridgeInteract()"); await run_dialogue()
        await ev("breadInteract()"); await run_dialogue()
        await ev("chefTalk()"); await run_dialogue()
        print('button', await ev("gameState.parts.button"))
        # --- Радио: DJ simon
        await room('radio',260,170)
        await ev("djSimon([0,1,2])"); 
        async def dj_chooser(ch,t):
            return 0
        seq=[0,1,2]; k=[0]
        def chooser(ch,t):
            if 'Низкая' in ch[0]:
                i=k[0]; k[0]+=1; return seq[i] if i<3 else 0
            return 0
        await run_dialogue(chooser); print('antenna', await ev("gameState.parts.antenna"))
        await ev("djTalk()"); await run_dialogue(lambda ch,t: 1)  # баттл
        await shot('b_dj_menu')
        await ev("battleSystem.phase='MENU'; battleSystem.startDodge(); gameState.hp=999; gameState.maxHp=999")
        await pg.wait_for_timeout(2300); await shot('b_dj_dodge')
        await pg.wait_for_timeout(6500)
        await ev("battleSystem.finishVictory(true)"); await run_dialogue()
        await ev("gameState.hp=20;gameState.maxHp=20")
        # --- Архив: Тётя Эфирка
        await room('archive',300,200)
        await ev("auntTalk()"); await run_dialogue(lambda ch,t: 0)
        await ev("auntRiddle(0)")
        sol={'Зеркало':1,'Пульт':0,'Ветер':1}
        def ach(ch,t):
            if 'Зеркало' in ch[0]: return 0   # неверно сначала
            return 1
        # RIDDLE1 неверно (0) затем верно
        state={'wrong1':False}
        def ach2(ch,t):
            if 'Зеркало' in ch[0]:
                if not state['wrong1']: state['wrong1']=True; return 0
                return 1
            if 'Пульт' in ch[0]: return 0
            if 'Ветер' in ch[0]: return 1
            return 0
        await run_dialogue(ach2); print('batteries', await ev("gameState.parts.batteries"))
        # --- Клэпер
        await room('backstage',300,160)
        await ev("claperTalk()"); await run_dialogue(lambda ch,t: 0)
        await shot('b_claper_menu')
        await ev("battleSystem.phase='MENU'; battleSystem.startDodge(); gameState.hp=999; gameState.maxHp=999")
        await pg.wait_for_timeout(2400); await shot('b_claper_dodge')
        await ev("gameState.hp=20;gameState.maxHp=20; battleSystem.finishVictory(false)"); await run_dialogue(); print('clapper', await ev("F('clapperDone')"))
        # --- Шеф бой для скриншота
        await ev("battleSystem.start('chef'); battleSystem.startDodge(); gameState.hp=999; gameState.maxHp=999")
        await pg.wait_for_timeout(2200); await shot('b_chef_dodge')
        await ev("gameState.mode='OVERWORLD'; gameState.hp=20;gameState.maxHp=20")
        # --- Пультовая: сборка
        await room('control',240,190)
        await ev("pedestalInteract()"); await run_dialogue(lambda ch,t: 0)
        print('ending kind', await ev("[gameState.mode, endingSystem.kind]"))
        await pg.wait_for_timeout(2500); await shot('e_credits')
        await ev("endingSystem.t=9999"); await pg.wait_for_timeout(2500); await shot('e_card')
        await ev("endingSystem.t=3; justPressed['KeyZ']=true"); await pg.wait_for_timeout(200)
        await run_dialogue(); print('after ending', await mode())
        # --- проверка сохранения/загрузки/game over
        await ev("persistSave(); gameState.stats.deaths=0")
        await ev("gameOverSystem.trigger(200,150,'chef')"); await pg.wait_for_timeout(1600); await shot('g_over')
        await press('KeyZ'); await pg.wait_for_timeout(400); print('after gameover', await ev("[gameState.mode, gameState.currentRoom]"))
        print('stats', await ev("JSON.stringify(gameState.stats)"))
        print('ERRORS:', errs[:10])
        await b.close()
asyncio.run(main())
