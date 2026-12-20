import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import json, base64, io, sys
from PIL import Image
sys.path.insert(0, '.')
import chars, props, bgs, newart, os, geo

OUT = sys.argv[1]
WORK = ''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/'

sprites = {}   # name -> [PIL images]


def reg(name, frames):
    sprites[name] = [f if isinstance(f, Image.Image) else f.image() for f in frames]


# --- Надя (новый спрайт-лист: work/nadya_sheet.png)
import nadya_new
NW, NR, NP, NPT = nadya_new.build()
for d in ('down', 'up', 'left', 'right'):
    reg('nadya_' + d, NW[d])
    reg('nadya_run_' + d, NR[d])
# --- NPC
reg('buffer', [chars.buffer_(0), chars.buffer_(1)])
reg('chef', [chars.chef(0), chars.chef(1)])
reg('djbug', [chars.djbug(0), chars.djbug(1)])
reg('aunt', [chars.aunt(0), chars.aunt(1)])
reg('claper', [chars.claper(0), chars.claper(1)])
# --- пользовательские спрайты
_pz = Image.open(WORK + 'puzzles_sprite.png').convert('RGBA')
reg('puzzles', [_pz.resize((_pz.width * 2, _pz.height * 2), Image.NEAREST)])  # Мистер Пазлс ×2
reg('wpnz', [Image.open(WORK + 'wpnz_sprite.png').convert('RGBA')])
# --- новые герои: заглушки или присланные пользователем спрайты (work/<имя>_sprite.png, work/<имя>_portrait.png)
PH_USED = []
for nm in newart.PH:
    sp, pt = WORK + nm + '_sprite.png', WORK + nm + '_portrait.png'
    if os.path.exists(sp): reg(nm, [Image.open(sp).convert('RGBA')])
    else: reg(nm, [newart.placeholder(nm, 0), newart.placeholder(nm, 1)]); PH_USED.append(nm)
    reg('p_%s_normal' % nm, [Image.open(pt).convert('RGBA') if os.path.exists(pt) else newart.placeholder_portrait(nm)])
# --- портреты
for e, im in NPT.items(): reg('p_nadya_' + e, [im])
reg('p_nadya_tense', [NPT['scared']])
for nm, fn in (('buffer', chars.buffer_portrait), ('chef', chars.chef_portrait), ('djbug', chars.djbug_portrait),
               ('aunt', chars.aunt_portrait), ('claper', chars.claper_portrait)):
    reg('p_%s_normal' % nm, [fn(False)]); reg('p_%s_alt' % nm, [fn(True)])
reg('p_puzzles_normal', [Image.open(WORK + 'puzzles_portrait.png').convert('RGBA')])
reg('p_wpnz_normal', [Image.open(WORK + 'wpnz_portrait.png').convert('RGBA')])
# --- предметы
for name, facs in props.REG.items():
    reg(name, [f() for f in facs])
reg('pizza_icon', [props.pizza()])
for name, facs in newart.PROPS.items():
    reg(name, [f() for f in facs])

# --- упаковка в атлас
order = sorted(((n, i, im) for n, fr in sprites.items() for i, im in enumerate(fr)), key=lambda t: -t[2].height)
AW = 1024
x = y = rowh = 0
placed = {}
for n, i, im in order:
    if x + im.width + 1 > AW:
        x = 0; y += rowh + 1; rowh = 0
    placed[(n, i)] = (x, y)
    x += im.width + 1; rowh = max(rowh, im.height)
AH = y + rowh + 1
atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
meta = {}
for (n, i), (px, py) in placed.items():
    im = sprites[n][i]
    atlas.alpha_composite(im, (px, py))
    m = meta.setdefault(n, {'w': im.width, 'h': im.height, 'n': len(sprites[n]), 'f': []})
    m['f'].append((i, px, py))
for m in meta.values():
    m['f'] = [[px, py] for i, px, py in sorted(m['f'])]


def uri(im, fmt='PNG'):
    b = io.BytesIO(); im.save(b, fmt, optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


# ------------------------------------------------------------------ комнаты
def it(id, spr, cx, by, hw=None, hh=14, solid=True, **kw):
    m = meta[spr]
    hw = hw if hw is not None else min(m['w'], 36)
    d = dict(id=id, spr=spr, x=int(cx - hw / 2), y=int(by - hh), w=int(hw), h=int(hh), sx=int(cx - m['w'] / 2), sy=int(by - m['h']),
             by=int(by), solid=solid, fps=kw.pop('fps', 0))
    d.update(kw)
    return d


NPC = dict(npc=True)
ROOMS = {
    'studio': dict(exits=[dict(d='R', to='lounge', x=56, y=128), dict(d='L', to='prison', x=404, y=128, req='puzzlesDone', blk='studio_gate')], items=[
        it('tvwall', 'tvwall', 240, 84, 100, 14, fps=2),
        it('speaker_l', 'speaker', 76, 88, 26, 12), it('speaker_r', 'speaker', 404, 88, 26, 12),
        it('camera', 'camera', 70, 204, 30, 14, fps=1),
        it('coffee', 'coffee', 410, 92, 26, 12, fps=1),
        it('plant_studio', 'plant', 424, 218, 22, 12),
        it('spot_l', 'spotlight', 134, 104, 18, 10, fps=2), it('spot_r', 'spotlight', 346, 104, 18, 10, fps=2),
        it('sofa_studio', 'sofa', 130, 216, 54, 14),
        it('puzzles_studio', 'puzzles', 318, 156, 36, 14, **NPC),
    ]),
    'prison': dict(exits=[dict(d='R', to='studio', x=56, y=128), dict(d='L', to='dinner', x=404, y=128, req='wpnzDone', blk='prison_gate')], items=[
        it('star_prison', 'star', 84, 112, 22, 14, fps=7),
        it('cell_a', 'cell', 176, 88, 54, 14), it('cell_b', 'cell_b', 304, 88, 54, 14),
        it('poster', 'poster', 400, 72, 24, 10),
        it('walkie', 'walkie', 120, 214, 34, 14, fps=1),
        it('bucket', 'bucket', 404, 212, 20, 12), it('bench', 'bench', 320, 218, 52, 12),
        it('wpnz_prison', 'wpnz', 240, 156, 22, 14, **NPC),
    ]),
    'dinner': dict(exits=[dict(d='R', to='prison', x=56, y=128), dict(d='L', to='control', x=404, y=128, req='duoDone', blk='dinner_gate')], items=[
        it('star_dinner', 'star', 84, 120, 22, 14, fps=7),
        it('dtable', 'table', 240, 154, 176, 30, fps=2),
        it('chair_n1', 'chair', 150, 96, 22, 6, solid=False), it('chair_n2', 'chair', 200, 96, 22, 6, solid=False),
        it('chair_n3', 'chair', 280, 96, 22, 6, solid=False), it('chair_n4', 'chair', 330, 96, 22, 6, solid=False),
        it('chair_s1', 'chair', 160, 206, 22, 8), it('chair_s2', 'chair', 320, 206, 22, 8),
        it('painting', 'painting', 240, 72, 40, 10),
        it('candle_l', 'candle', 62, 214, 14, 10, fps=3), it('candle_r', 'candle', 418, 214, 14, 10, fps=3),
        it('puzzles_dinner', 'puzzles', 384, 134, 36, 14, **NPC), it('wpnz_dinner', 'wpnz', 384, 204, 22, 14, **NPC),
    ]),
    'hall': dict(exits=[dict(d='L', to='lounge', x=404, y=128, req='clapperDone', blk='hall_lounge'), dict(d='T', to='kitchen', x=228, y=192), dict(d='B', to='radio', x=228, y=52, req='chefDone', blk='hall_radio'),
                        dict(d='R', to='archive', x=56, y=128, req='djDone', blk='hall_archive')], items=[
        it('star_hall', 'star', 84, 112, 22, 14, fps=7),
        it('chboard', 'chboard', 140, 86, 100, 14, fps=2),
        it('vending', 'vending', 404, 100, 28, 14),
        it('clock', 'clock', 340, 76, 30, 10, fps=1),
        it('sofa_hall', 'sofa', 120, 218, 54, 14), it('plant_hall', 'plant', 410, 218, 22, 12),
        it('buffer', 'buffer', 150, 160, 24, 14, fps=4, **NPC),
    ]),
    'kitchen': dict(exits=[dict(d='B', to='hall', x=228, y=52), dict(d='L', to='blank1', x=404, y=128)], items=[
        it('fridge', 'fridge', 72, 92, 34, 14), it('stove', 'stove', 160, 86, 52, 14, fps=3),
        it('counter', 'counter', 258, 82, 64, 14), it('sink', 'sink', 340, 82, 40, 14),
        it('shelf', 'shelf', 418, 98, 44, 14), it('breadbox', 'breadbox', 80, 206, 32, 14),
        it('chef', 'chef', 316, 168, 30, 16, fps=3, **NPC),
    ]),
    'radio': dict(exits=[dict(d='T', to='hall', x=228, y=190), dict(d='R', to='gameshow', x=56, y=128, req='badge', blk='gs_gate'), dict(d='L', to='blank2', x=404, y=128)], items=[
        it('stack_l', 'stack', 70, 112, 32, 14), it('stack_r', 'stack', 410, 112, 32, 14),
        it('records', 'records', 130, 96, 44, 14), it('console', 'console', 220, 112, 70, 14, fps=4),
        it('mic', 'mic', 320, 132, 18, 10),
        it('discoball', 'discoball', 276, 78, 22, 4, solid=False, fps=3),
        it('djbug', 'djbug', 340, 190, 28, 14, fps=4, **NPC),
    ]),
    'archive': dict(exits=[dict(d='L', to='hall', x=404, y=128), dict(d='R', to='backstage', x=56, y=128), dict(d='T', to='workshop', x=228, y=192, req='badge', blk='ws_gate'), dict(d='B', to='blank3', x=228, y=52)], items=[
        it('shelf0', 'bookshelf0', 96, 98, 48, 14), it('shelf1', 'bookshelf1', 168, 98, 48, 14),
        it('shelf2', 'bookshelf2', 312, 98, 48, 14), it('shelf3', 'bookshelf0', 384, 98, 48, 14),
        it('tapes', 'tapes', 72, 218, 34, 14), it('catalog', 'catalog', 410, 218, 40, 14),
        it('desk', 'desk', 240, 180, 58, 12),
        it('star_archive', 'star', 90, 196, 22, 14, fps=7),
        it('aunt', 'aunt', 240, 152, 28, 14, fps=3, **NPC),
    ]),
    'backstage': dict(exits=[dict(d='L', to='archive', x=404, y=128), dict(d='R', to='blank4', x=56, y=128), dict(d='B', to='static', x=228, y=52, req='badge', blk='static_gate')], items=[
        it('crate0', 'crate0', 96, 100, 32, 14), it('crate1', 'crate1', 134, 100, 32, 14),
        it('mannequin', 'mannequin', 320, 112, 24, 12),
        it('lightrig', 'lightrig', 240, 76, 64, 4, solid=False, fps=2),
        it('dolly', 'dolly', 190, 208, 44, 12), it('stool', 'stool', 330, 208, 20, 10),
        it('claper', 'claper', 392, 156, 30, 16, fps=3, **NPC),
    ]),
    'control': dict(exits=[dict(d='R', to='dinner', x=56, y=128)], items=[
        it('pedestal', 'pedestal', 240, 152, 30, 14),
        it('console2_l', 'console2', 120, 94, 60, 14, fps=4), it('console2_r', 'console2', 360, 94, 60, 14, fps=4),
        it('bigbutton', 'bigbutton', 404, 204, 28, 12),
        it('homedoor', 'homedoor', 240, 78, 40, 10, fps=2),
        it('puzzles_end', 'puzzles', 188, 196, 36, 14, **NPC, hidden=True),
        it('wpnz_end', 'wpnz', 292, 196, 22, 14, **NPC, hidden=True),
    ]),
}


CUTE = {  # id: (спрайт, cx, by)
    'cute_cat': ('fig_cat', 372, 202, 'studio'), 'cute_duck': ('plush_duck', 232, 206, 'prison'), 'cute_bear': ('plush_bear', 296, 204, 'hall'),
    'cute_mochi': ('fig_mochi', 236, 204, 'kitchen'), 'cute_frog': ('plush_frog', 332, 206, 'archive'), 'cute_penguin': ('fig_penguin', 120, 196, 'backstage'),
    'cute_bunny': ('plush_bunny', 304, 210, 'lounge'), 'cute_star': ('plush_star', 300, 206, 'static'),
}
FLEE = dict(flee=True)
ROOMS['lounge'] = dict(exits=[dict(d='L', to='studio', x=404, y=128, req='partsAll', blk='lounge_out'), dict(d='R', to='hall', x=56, y=128, req='meggyDone', blk='lounge_gate'), dict(d='T', to='blank5', x=228, y=192)], items=[
    it('star_lounge', 'star', 70, 200, 22, 14, fps=7),
    it('whiteboard', 'whiteboard', 160, 86, 58, 12),
    it('lockers', 'lockers', 352, 90, 54, 14), it('coffee_l', 'coffee', 420, 92, 26, 12, fps=1),
    it('sofa_l', 'sofa', 136, 216, 54, 14), it('plant_l', 'plant', 424, 218, 22, 12),
    it('roundtable_l', 'roundtable', 240, 160, 50, 14, fps=2),
    it('meggy', 'meggy', 300, 150, 24, 14, fps=2, **NPC, **FLEE), it('luigi', 'luigi', 170, 196, 24, 14, fps=2, **NPC, **FLEE),
])
ROOMS['gameshow'] = dict(exits=[dict(d='L', to='radio', x=404, y=128), dict(d='R', to='blank6', x=56, y=128)], items=[
    it('wheel', 'wheel', 240, 122, 60, 16, fps=2),
    it('podium_a', 'podium', 150, 210, 28, 12), it('podium_b', 'podium', 330, 210, 28, 12),
    it('trophy', 'trophy', 414, 104, 18, 10), it('spot_gl', 'spotlight', 104, 106, 18, 10, fps=2), it('spot_gr', 'spotlight', 376, 106, 18, 10, fps=2),
    it('poster_gs', 'poster', 80, 76, 24, 10),
    it('bob', 'bob', 196, 168, 24, 14, fps=2, **NPC, **FLEE), it('fishy', 'fishy', 290, 168, 24, 14, fps=2, **NPC, **FLEE),
])
ROOMS['workshop'] = dict(exits=[dict(d='B', to='archive', x=228, y=52), dict(d='L', to='blank7', x=404, y=128)], items=[
    it('stack_w', 'stack', 72, 112, 32, 14), it('desk_w', 'desk', 150, 100, 58, 12), it('monitor_w', 'monitor', 240, 96, 28, 12),
    it('clock_w', 'clock', 318, 78, 30, 10, fps=1), it('console_w', 'console2', 398, 94, 60, 14, fps=4),
    it('lamp_w', 'lamp', 112, 208, 16, 10), it('crate_w', 'crate0', 176, 208, 32, 12), it('bugjar', 'bugjar', 250, 208, 16, 10, fps=3),
    it('toaster_w', 'toaster', 362, 208, 24, 10, fps=1),
    it('tari', 'tari', 190, 160, 24, 14, fps=2, **NPC, **FLEE), it('saiko', 'saiko', 316, 156, 24, 14, fps=2, **NPC, **FLEE),
])
ROOMS['static'] = dict(exits=[dict(d='T', to='backstage', x=228, y=190), dict(d='L', to='blank8', x=404, y=128)], items=[
    it('dish', 'dish', 98, 110, 34, 14), it('tent', 'tent', 380, 104, 40, 14),
    it('cube_a', 'glitchcube', 170, 212, 16, 10, fps=4), it('cube_b', 'glitchcube', 276, 118, 16, 10, fps=4), it('cube_c', 'glitchcube', 416, 214, 16, 10, fps=4),
    it('tv_s1', 'tvbroken', 200, 196, 22, 12), it('console_s', 'console', 124, 172, 70, 12, fps=4),
    it('staticwall', 'staticwall', 404, 184, 56, 18, fps=6),
    it('toomp', 'toomp', 168, 150, 24, 14, fps=2, **NPC), it('smg4', 'smg4', 404, 150, 24, 14, fps=2, **NPC),
])
PHOTOS = {0: ('hall', 330, 200), 6: ('kitchen', 400, 210), 4: ('radio', 110, 200), 2: ('archive', 140, 178), 5: ('backstage', 262, 152),
          3: ('lounge', 410, 172), 1: ('gameshow', 410, 172), 7: ('workshop', 420, 160), 8: ('dinner', 118, 190)}
for pn, (rm, cx, by) in PHOTOS.items():
    ROOMS[rm]['items'].append(it('photo_%d' % pn, 'photo_item', cx, by, 14, 10, fps=4, photo=pn))
OPP = {'L': ('R', 56), 'R': ('L', 404), 'T': ('B', 52), 'B': ('T', 190)}
BLANKS = {'blank1': ('kitchen', 'L'), 'blank2': ('radio', 'L'), 'blank3': ('archive', 'B'), 'blank4': ('backstage', 'R'),
          'blank5': ('lounge', 'T'), 'blank6': ('gameshow', 'R'), 'blank7': ('workshop', 'L'), 'blank8': ('static', 'L')}
for bid, (parent, side) in BLANKS.items():
    ret = {'L': 'R', 'R': 'L', 'T': 'B', 'B': 'T'}[side]
    ax, ay = {'R': (56, 128), 'L': (404, 128), 'B': (228, 52), 'T': (228, 190)}[ret]
    ROOMS[bid] = dict(exits=[dict(d=ret, to=parent, x=ax, y=ay)], items=[])
for cid, (spr, cx, by, rm) in CUTE.items():
    ROOMS[rm]['items'].append(it(cid, spr, cx, by, 16, 10, cute=True))

ROOMS['secret'] = dict(exits=[dict(d='B', to='dinner', x=228, y=84)], items=[
    it('roundtable', 'roundtable', 240, 160, 50, 14, fps=2),
    it('heartneon', 'heartneon', 240, 66, 30, 8, fps=2),
    it('puzzles_secret', 'puzzles', 196, 150, 36, 14, **NPC),
    it('wpnz_secret', 'wpnz', 284, 150, 22, 14, **NPC),
])
DEAD = {'puzzles_studio': ('puzzles', 'tvbroken'), 'wpnz_prison': ('wpnz', 'jacket'), 'puzzles_dinner': ('puzzles', 'tvbroken'),
        'wpnz_dinner': ('wpnz', 'jacket'), 'chef': ('chef', 'dustpile'), 'djbug': ('dj', 'dustpile'), 'claper': ('claper', 'dustpile')}
for rid, room in ROOMS.items():
    extra = []
    for o in room['items']:
        if o['id'] in DEAD:
            who, spr = DEAD[o['id']]
            extra.append(it('dead_' + o['id'], spr, o['x'] + o['w'] // 2, o['by'], 24, 12, deadOf=who))
    room['items'] += extra


# ------------------------------------------------------------------ размеры, кладовки, второй этаж
def add_exit(room, d, to, **kw):
    ROOMS[room]['exits'].append(dict(d=d, to=to, x=0, y=0, **kw))


add_exit('kitchen', 'T', 'pantry'); add_exit('radio', 'B', 'booth')
ROOMS['pantry'] = dict(exits=[dict(d='B', to='kitchen', x=0, y=0)], items=[      # узкая и высокая: 240x270
    it('shelf_p1', 'shelf', 72, 94, 44, 14), it('fridge_p', 'fridge', 124, 90, 34, 14), it('shelf_p2', 'shelf', 172, 94, 40, 14),
    it('crate_p', 'crate0', 170, 168, 32, 12), it('breadbox_p', 'crate1', 72, 214, 32, 12),
    it('pantry_pizza', 'pizza', 76, 150, 20, 10, once=True),
])
ROOMS['booth'] = dict(exits=[dict(d='T', to='radio', x=0, y=0)], items=[          # широкая и низкая: 384x174
    it('speaker_b1', 'speaker', 78, 92, 26, 12), it('speaker_b2', 'speaker', 300, 92, 26, 12),
    it('mic_b', 'mic', 214, 112, 18, 10), it('stool_b', 'stool', 214, 128, 20, 8),
    it('records_b', 'records', 286, 130, 44, 12), it('booth_tape', 'tapes', 82, 128, 34, 10, once=True),
])
ROOMS['office'] = dict(exits=[dict(d='B', to='upper', x=0, y=0)], items=[         # средняя: 384x222
    it('desk_o', 'desk', 230, 104, 58, 12), it('monitor_o', 'monitor', 230, 86, 28, 8, solid=False), it('shelf_o', 'bookshelf1', 76, 100, 48, 14),
    it('plant_o', 'plant', 316, 168, 22, 12), it('clock_o', 'clock', 306, 80, 30, 10, fps=1), it('memo_o', 'catalog', 76, 160, 40, 12),
])
ROOMS['upper'] = dict(exits=[dict(d='L', to='blank9', x=0, y=0), dict(d='R', to='blank10', x=0, y=0), dict(d='T', to='office', x=0, y=0)], items=[
    it('stairs_dn', 'stairs_dn', 84, 108, 52, 12, goto=dict(to='hall', x=0, y=0)),
    it('plant_u1', 'plant', 190, 104, 22, 12), it('plant_u2', 'plant', 520, 104, 22, 12), it('bench_u', 'bench', 150, 216, 52, 12), it('bench_u2', 'bench', 520, 216, 52, 12),
    it('poster_u', 'poster', 600, 76, 24, 10), it('vending_u', 'vending', 690, 100, 28, 14), it('sofa_u', 'sofa', 300, 218, 54, 14), it('clock_u', 'clock', 440, 76, 30, 10, fps=1),
])
for bid, (parent, ret) in {'blank9': ('upper', 'R'), 'blank10': ('upper', 'L')}.items():
    ROOMS[bid] = dict(exits=[dict(d=ret, to=parent, x=0, y=0)], items=[])
ROOMS['hall']['items'].append(it('stairs_up', 'stairs_up', 420, 108, 52, 12, goto=dict(to='upper', x=0, y=0)))

BLANK_ITEMS = {
    'blank1': [it('cold_f1', 'fridge', 78, 92, 34, 14), it('cold_f2', 'fridge', 120, 92, 34, 14), it('cold_f3', 'fridge', 162, 92, 34, 14), it('cold_sh', 'shelf', 236, 94, 44, 14),
               it('cold_c1', 'crate0', 80, 196, 32, 12), it('cold_c2', 'crate1', 124, 200, 32, 12), it('cold_st', 'stack', 230, 190, 32, 14), it('cold_pz', 'pizza', 176, 150, 20, 10),
               it('cold_note', 'catalog', 290, 214, 40, 12)],
    'blank2': [it('rec_mix', 'console2', 190, 104, 60, 14), it('rec_sp1', 'speaker', 92, 94, 26, 12), it('rec_sp2', 'speaker', 320, 94, 26, 12), it('rec_mon', 'monitor', 190, 84, 28, 8, solid=False),
               it('rec_mic1', 'mic', 150, 176, 18, 10), it('rec_mic2', 'mic', 240, 176, 18, 10), it('rec_rc', 'records', 110, 214, 44, 12), it('rec_tp', 'tapes', 330, 210, 34, 10), it('rec_note', 'chboard', 270, 82, 100, 10, solid=True)],
    'blank3': [it('read_s1', 'bookshelf0', 80, 94, 48, 14), it('read_s2', 'bookshelf1', 134, 94, 48, 14), it('read_s3', 'bookshelf2', 340, 94, 48, 14), it('read_s4', 'bookshelf0', 394, 94, 48, 14), it('read_s5', 'bookshelf1', 448, 94, 48, 14),
               it('read_d1', 'desk', 110, 170, 58, 12), it('read_d2', 'desk', 440, 170, 58, 12), it('read_l1', 'lamp', 150, 160, 18, 10), it('read_note', 'catalog', 330, 190, 40, 12), it('read_ld', 'ladder', 510, 120, 24, 12), it('read_pl', 'plant', 520, 214, 22, 12)],
    'blank4': [it('dress_lk', 'lockers', 420, 104, 54, 12), it('dress_m1', 'painting', 190, 76, 40, 10, solid=False), it('dress_m2', 'painting', 300, 76, 40, 10, solid=False),
               it('dress_d1', 'desk', 190, 112, 58, 12), it('dress_d2', 'desk', 300, 112, 58, 12), it('dress_mn', 'mannequin', 380, 176, 24, 12), it('dress_sf', 'sofa', 300, 214, 54, 14),
               it('dress_pl', 'plant', 100, 212, 22, 12), it('dress_lm', 'lamp', 220, 200, 18, 10)],
    'blank5': [it('game_tv', 'tvwall', 200, 90, 100, 14), it('game_c1', 'console', 96, 100, 70, 12), it('game_vd', 'vending', 316, 100, 28, 14), it('game_sf', 'sofa', 240, 176, 54, 14),
               it('game_note', 'catalog', 306, 168, 40, 12), it('game_pl', 'plant', 320, 216, 22, 12)],
    'blank6': [it('prize_t1', 'trophy', 220, 92, 20, 10), it('prize_t2', 'trophy', 290, 92, 20, 10), it('prize_t3', 'trophy', 360, 92, 20, 10), it('prize_t4', 'trophy', 430, 92, 20, 10),
               it('prize_p1', 'pedestal', 150, 100, 36, 12), it('prize_w', 'wheel', 560, 170, 70, 14), it('prize_c1', 'crate0', 150, 200, 32, 12), it('prize_c2', 'crate1', 196, 204, 32, 12),
               it('prize_pd', 'podium', 380, 200, 30, 12), it('prize_st', 'stack', 610, 104, 32, 14), it('prize_note', 'catalog', 280, 206, 40, 12)],
    'blank7': [it('test_wb', 'whiteboard', 170, 92, 58, 12), it('test_c1', 'console', 260, 100, 70, 12), it('test_m1', 'monitor', 110, 100, 28, 12), it('test_bg', 'bugjar', 140, 176, 16, 10, fps=3),
               it('test_lm', 'lamp', 90, 210, 18, 10), it('test_dl', 'dolly', 250, 204, 44, 12), it('test_wk', 'walkie', 320, 212, 34, 10), it('test_note', 'catalog', 180, 150, 40, 12)],
    'blank8': [it('noise_t1', 'tvbroken', 140, 96, 26, 12), it('noise_t2', 'tvbroken', 300, 96, 26, 12), it('noise_t3', 'tvbroken', 460, 96, 26, 12), it('noise_w', 'staticwall', 230, 98, 56, 12),
               it('noise_g1', 'glitchcube', 200, 176, 18, 10, fps=4), it('noise_g2', 'glitchcube', 380, 196, 18, 10, fps=4), it('noise_g3', 'glitchcube', 120, 206, 18, 10, fps=4), it('noise_ds', 'dish', 540, 100, 44, 12), it('noise_note', 'catalog', 330, 150, 40, 12)],
    'blank9': [it('balc_p1', 'plant', 80, 102, 22, 12), it('balc_p2', 'plant', 122, 102, 22, 12), it('balc_p3', 'plant', 320, 102, 22, 12), it('balc_b1', 'bench', 150, 200, 52, 12), it('balc_b2', 'bench', 300, 206, 52, 12),
               it('balc_l1', 'lamp', 230, 104, 18, 10), it('balc_note', 'catalog', 220, 160, 40, 12)],
    'blank10': [it('meet_t', 'roundtable', 310, 156, 54, 14), it('meet_c1', 'chair', 262, 150, 22, 12), it('meet_c2', 'chair', 362, 150, 22, 12), it('meet_c3', 'chair', 310, 118, 22, 12), it('meet_wb', 'whiteboard', 380, 92, 58, 12),
                it('meet_ck', 'clock', 250, 80, 30, 10, fps=1), it('meet_p1', 'plant', 500, 104, 22, 12), it('meet_cf', 'coffee', 470, 212, 26, 12), it('meet_note', 'catalog', 130, 190, 40, 12)],
}
for bid, lst in BLANK_ITEMS.items(): ROOMS[bid]['items'] += lst

# --- сдвиг предметов под новую геометрию (координаты оригинала -> новые)
for rid, room in ROOMS.items():
    if rid in geo.GEO and rid not in ('pantry', 'booth', 'office', 'upper') and not rid.startswith('blank'):
        for o in room['items']:
            cx = o['x'] + o['w'] / 2
            nx = int(round(geo.map_x(rid, cx) - cx)); ny = int(geo.map_y(rid, o['y']) - o['y'])
            o['x'] += nx; o['sx'] += nx; o['y'] += ny; o['sy'] += ny; o['by'] += ny

EXTRA = {   # новые предметы в добавленных частях больших комнат (финальные координаты)
    'hall': [it('bench_h', 'bench', 400, 218, 52, 12), it('plant_h2', 'plant', 130, 106, 22, 12), it('poster_h', 'poster', 372, 76, 24, 10)],
    'studio': [it('camera2', 'camera', 560, 204, 30, 14, fps=1), it('lightrig_s1', 'lightrig', 150, 78, 64, 4, solid=False, fps=2), it('lightrig_s2', 'lightrig', 540, 78, 64, 4, solid=False, fps=2),
               it('dolly_s', 'dolly', 140, 196, 44, 12), it('mic_s', 'mic', 520, 150, 18, 10)],
    'prison': [it('cell_c', 'cell', 240, 88, 54, 14), it('cell_d', 'cell_b', 624, 88, 54, 14), it('bench_p2', 'bench', 700, 218, 52, 12), it('bucket_p2', 'bucket', 150, 214, 20, 12),
               it('poster_p2', 'poster', 160, 72, 24, 10)],
    'dinner': [it('plant_d1', 'plant', 140, 106, 22, 12), it('plant_d2', 'plant', 532, 106, 22, 12), it('painting_d1', 'painting', 150, 72, 40, 10), it('painting_d2', 'painting', 522, 72, 40, 10),
               it('candle_d1', 'candle', 200, 214, 14, 10, fps=3), it('candle_d2', 'candle', 472, 214, 14, 10, fps=3)],
    'archive': [it('shelf4', 'bookshelf1', 96, 176, 48, 14), it('shelf5', 'bookshelf2', 168, 176, 48, 14), it('shelf6', 'bookshelf0', 312, 176, 48, 14), it('shelf7', 'bookshelf1', 384, 176, 48, 14),
                it('ladder_a', 'ladder', 440, 120, 24, 12)],
    'static': [it('cube_d', 'glitchcube', 140, 170, 16, 10, fps=4), it('cube_e', 'glitchcube', 520, 190, 16, 10, fps=4), it('tv_s2', 'tvbroken', 430, 240, 22, 12), it('dish2', 'dish', 480, 110, 34, 14), it('cube_f', 'glitchcube', 300, 330, 16, 10, fps=4), it('tv_s3', 'tvbroken', 150, 310, 22, 12), it('cube_g', 'glitchcube', 560, 300, 16, 10, fps=4), it('console_s2', 'console', 440, 320, 70, 12, fps=4)],
    'backstage': [it('mannequin2', 'mannequin', 420, 112, 24, 12), it('crate2', 'crate0', 470, 100, 32, 14), it('stool2', 'stool', 140, 208, 20, 10), it('dolly2', 'dolly', 440, 206, 44, 12)],
    'gameshow': [it('podium_c', 'podium', 120, 210, 28, 12), it('spot_g3', 'spotlight', 560, 106, 18, 10, fps=2)],
    'kitchen': [],
}
for rid, lst in EXTRA.items(): ROOMS[rid]['items'] += lst
_c = ROOMS['kitchen']['byid'] if False else [o for o in ROOMS['kitchen']['items'] if o['id'] == 'counter'][0]   # проход к кладовке: прилавок уезжает вправо
_dx = 340 - (_c['x'] + _c['w'] // 2); _c['x'] += _dx; _c['sx'] += _dx

# ======================================================================================
# ТЕСТОВЫЙ МИР: старые комнаты и персонажи убраны (резервная копия: smg4_undertale_rpg_старый_сюжет.html),
# остались белые комнаты с предметами для проверки механик. Размеры комнат задаёт geo.GEO (hall / upper / pantry).
# ======================================================================================
_OLD = ROOMS
CUTE_SPR = {cid: v[0] for cid, v in CUTE.items()}
ROOMS = {
    'hall': dict(exits=[dict(d='T', to='pantry', x=0, y=0)], items=[
        it('star_hall', 'star', 84, 116, 22, 14, fps=7),
        it('test_vending', 'vending', 150, 106, 28, 14),
        it('test_catalog', 'catalog', 226, 108, 40, 12),
        it('test_console', 'console', 440, 108, 70, 12, fps=3),
        it('stairs_up', 'stairs_up', 548, 112, 64, 12, goto=dict(to='upper', x=0, y=0)),
        it('painting_t', 'painting', 372, 74, 40, 10, solid=False), it('clock_t', 'clock', 170, 74, 30, 10, fps=1, solid=False),
        it('photo_0', 'photo_item', 240, 176, 14, 10, fps=4, photo=0),
        it('cute_bunny', CUTE_SPR['cute_bunny'], 270, 176, 16, 10, cute=True),
        it('sofa_t', 'sofa', 150, 222, 54, 14), it('bench_t', 'bench', 290, 224, 52, 12),
        it('chair_t', 'chair', 380, 220, 22, 12), it('stool_t', 'stool', 430, 222, 20, 10),
        it('plant_t', 'plant', 92, 190, 22, 12), it('lamp_t', 'lamp', 500, 218, 18, 10),
        it('mic_t', 'mic', 520, 170, 18, 10), it('ladder_t', 'ladder', 584, 220, 30, 12),
    ]),
    'upper': dict(exits=[], items=[
        it('stairs_dn', 'stairs_dn', 84, 112, 64, 12, goto=dict(to='hall', x=0, y=0)),
        it('sofa_u1', 'sofa', 250, 112, 54, 14), it('sofa_u2', 'sofa', 520, 224, 54, 14), it('bench_u', 'bench', 370, 224, 52, 12),
        it('test_vending_u', 'vending', 420, 108, 28, 14), it('plant_u', 'plant', 640, 108, 22, 12), it('chair_u', 'chair', 190, 222, 22, 12),
    ] + [it('photo_%d' % pn, 'photo_item', 140 + (pn - 1) * 76, 190, 14, 10, fps=4, photo=pn) for pn in range(1, 9)]
      + [it(cid, CUTE_SPR[cid], 140 + i * 80, 150, 16, 10, cute=True) for i, cid in enumerate([c for c in CUTE if c != 'cute_bunny'])]),
    'pantry': dict(exits=[dict(d='B', to='hall', x=0, y=0)], items=[
        it('crate_p', 'crate0', 70, 108, 32, 12), it('stool_p', 'stool', 170, 216, 20, 10), it('lamp_p', 'lamp', 70, 214, 18, 10),
        it('test_vending_p', 'vending', 170, 108, 28, 14),
    ]),
}
BGSRC = dict(hall='hall', upper='upper', pantry='pantry')

# --- геометрия, двери
for rid, room in ROOMS.items():
    W, H = geo.size(rid)
    room['geo'] = dict(W=W, H=H, dx=geo.door_x(rid), dy=geo.door_y(rid))
ARR = {'R': 'L', 'L': 'R', 'T': 'B', 'B': 'T'}


def arrive(to, d):
    g = ROOMS[to]['geo']; side = ARR[d]
    return {'L': (56, g['dy'] + 12), 'R': (g['W'] - 76, g['dy'] + 12), 'B': (g['dx'] + 12, g['H'] - 80), 'T': (g['dx'] + 12, 52)}[side]


for rid, room in ROOMS.items():
    for e in room['exits']:
        e['x'], e['y'] = arrive(e['to'], e['d'])
        if rid == 'secret': e['x'], e['y'] = geo.map_x('dinner', 228), 84
    for o in room['items']:
        if 'goto' in o:
            tgt = ROOMS[o['goto']['to']]
            back = {'upper': 'stairs_dn', 'hall': 'stairs_up'}[o['goto']['to']]
            b = [q for q in tgt['items'] if q['id'] == back][0]
            o['goto']['x'] = b['x'] + b['w'] // 2 - 12; o['goto']['y'] = b['by'] + 14

bg_uris = {}
BGALL = dict(bgs.BGS); BGALL.update(newart.BGS2)
import numpy as np


def themed(fn, mul):
    def f(exits):
        a = np.asarray(fn(exits).convert('RGB')).astype(float)
        return Image.fromarray(np.clip(a * np.array(mul), 0, 255).astype('uint8'))
    return f


BGALL.update(pantry=bgs.BGS['kitchen'])


def whiten(fn):   # белые тестовые комнаты: обесцвечиваем и поднимаем яркость
    def f(exits):
        a = np.asarray(fn(exits).convert('RGB')).astype(float)
        g = a.mean(axis=2, keepdims=True); a = 0.28 * a + 0.72 * g
        a = 120 + a * 0.55
        return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    return f


BGALL = {k: whiten(BGALL[k]) for k in ('hall', 'upper', 'pantry')}
for rid, fn in BGALL.items():
    exits = set(e['d'] for e in ROOMS[rid]['exits'])
    im = geo.warp(rid, fn(exits), exits)
    bg_uris[rid] = uri(im)
    im.save(WORK + 'bg_%s.png' % rid)

json.dump(dict(atlas=meta, rooms=ROOMS, ph=PH_USED), open(OUT + 'data.json', 'w'), ensure_ascii=False)
json.dump(dict(atlas=uri(atlas), bgs=bg_uris), open(OUT + 'uris.json', 'w'))
atlas.save(WORK + 'atlas.png')
print('atlas', atlas.size, 'sprites', len(meta), 'bgs', {k: len(v) // 1024 for k, v in bg_uris.items()})
