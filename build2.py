import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import json
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
orig=open(ROOT+'assets/undertale_style_rpg_prototype.html',encoding='utf-8').read()
head=orig.split('<script>')[0]
head=head.replace('UNDERTALE RPG: Приключение Нади','SMG4 × Undertale: Приключение Нади')
head=head.replace('* UNDERTALE RPG // НАДЯ &amp; САНС','* SMG4 × UNDERTALE // ПРИКЛЮЧЕНИЕ НАДИ')
head=head.replace('Локация: Руины - Вход','Локация: PUZZLEVISION - Студия')
head=head.replace('<span class="key-cap">X / Shift</span> Пропуск текста','<span class="key-cap">X / правый Shift</span> Меню / пропуск текста</span>\n            <span><span class="key-cap">Левый Shift</span> Бег')
head=head.replace('<button class="t-btn act-btn" data-key="KeyX"','<button class="t-btn act-btn" data-key="RunBtn" style="border-color: #42e8ff; color: #42e8ff; font-size: 9px;">RUN</button>\n            <button class="t-btn act-btn" data-key="KeyX"')

head=head.replace('</style>', """
        .pixel-btn { background: linear-gradient(#1c1634, #0a0818); border: 2px solid #ff5ca8; color: #fff; box-shadow: 0 2px 0 #5a1a3a; letter-spacing: .5px; }
        .pixel-btn:hover { border-color: var(--accent-yellow); color: var(--accent-yellow); box-shadow: 0 2px 0 #6a5a10; }
        .pixel-btn:active { transform: translateY(2px); box-shadow: none; }
        .top-bar, .controls-panel { background: linear-gradient(#1a1236, #0b0818); border-color: #4a3a7a; }
        .canvas-frame { border-color: #fff; box-shadow: 0 0 0 2px #ff5ca8, 0 0 36px rgba(255, 92, 168, 0.25); }
        .t-btn { background: linear-gradient(#1c1634, #0a0818); border-color: #ff5ca8; }
        body.fs { padding: 0; }
        body.fs .game-shell { max-width: none; gap: 0; }
        body.fs .top-bar, body.fs .controls-panel, body.fs .touch-controls { display: none; }
        body.fs .canvas-frame { width: min(100vw, calc(100vh * 16 / 9)); border: none; box-shadow: none; border-radius: 0; }
    </style>""",1)
head=head.replace('<canvas id="gameCanvas" width="480" height="270">','<canvas id="gameCanvas" width="960" height="540">')
data=open(B+'work/data.json',encoding='utf-8').read()
uris=open(B+'work/uris.json',encoding='utf-8').read()
js=''.join(open(B+'js/'+f,encoding='utf-8').read() for f in ('core.js','food.js','ui2.js','music.js','ui.js','barks.js','battle.js','content.js','content2.js','act2.js','rooms2.js','systems.js','album.js', 'ach.js','testworld.js','vn.js','director.js','inkdraw.js','story.js','chapter.js','ink2.js','ui3.js','main.js'))
photos=open(B+'work/photos.json',encoding='utf-8').read()
pre='const ASSET_URIS = %s;\nconst GAME_DATA = %s;\nconst PHOTO_DATA = %s;\n'%(uris,data,photos)
open(B+'work/check_all.js','w',encoding='utf-8').write(pre+js)
html=head+'<script>\n'+pre+js+'\n</script>\n</body>\n</html>\n'
open(ROOT+'index.html','w',encoding='utf-8').write(html)
print(len(html)//1024,'KB')
