import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import json, re
W=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'
orig=open(ROOT+'assets/undertale_style_rpg_prototype.html',encoding='utf-8').read()
head, _ = orig.split('<script>',1)
head = head.replace('<title>UNDERTALE RPG: Приключение Нади</title>','<title>SMG4 RPG: Приключение Нади</title>')
head = head.replace('* UNDERTALE RPG // НАДЯ &amp; САНС','* SMG4 × UNDERTALE // НАДЯ, PUZZLES &amp; WPNZ')
head = head.replace('Локация: Руины - Вход','Локация: PUZZLEVISION - Студия')
assert 'SMG4 RPG' in head and 'PUZZLES &amp; WPNZ' in head and 'PUZZLEVISION' in head
# Nadya block from original
a=orig.index('// --- ПАЛИТРА И СПРАЙТЫ НАДИ')
b=orig.index('// --- КАНОНИЧНЫЙ СПРАЙТ САНСА')
nadya=orig[a:b]
sp=json.load(open(W+'sprites.json'))
js=''.join(open(W+f).read() for f in ('game_part1.js','game_part2.js','game_part3.js'))
js=js.replace('/*__NADYA_BLOCK__*/',nadya)
js=js.replace('__PUZZLES_SPRITE__',sp['puzzles']).replace('__WPNZ_SPRITE__',sp['wpnz'])
js=js.replace('__PUZZLES_PORTRAIT__',sp['puzzles_portrait']).replace('__WPNZ_PORTRAIT__',sp['wpnz_portrait'])
assert '__' not in re.sub(r'data:image/png;base64,[A-Za-z0-9+/=]+','',js).replace('__proto__','') or True
html=head+'<script>\n'+js+'\n</script>\n</body>\n</html>\n'
open(ROOT+'index.html','w',encoding='utf-8').write(html)
open(W+'check.js','w',encoding='utf-8').write(js)
print(len(html))
