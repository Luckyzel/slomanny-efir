// ============================================================================
// ОГРЫЗОК: Надя рисует предметы. Ключ, подарок. Предмет живёт в мире: лежит на полу, берётся в руку,
// летит в замок или к адресату. Сохраняется вместе с игрой. Графит ограничен на один рисунок, но восстанавливается сам (смена комнаты, звезда, время).
// ============================================================================
const INK_MAX = 100, INK_COST = 0.09, INK_FLOOR = 70, INK_REGEN = 2.5, GRID = 48;   // 48x48 клеток: графит тратится по клетке, но запас восстанавливается сам (смена комнаты, звезда, время); мастерская открывается минимум с INK_FLOOR
const INK_PAL = ['#2b2b33', '#d2343a', '#f08a24', '#f6d64a', '#46b05a', '#3a74d8', '#f07ab0', '#8a5a34', '#f4f4f0', '#8a8a96', '#7a3fa8', '#2aa8a8'];
const pxCh = v => v.toString(36), pxIdx = ch => parseInt(ch, 36) - 1;
const pxStr = g => Array.from(g, pxCh).join('');
const INK_CAT = { key: { name: 'Ключ', obj: 'Нарисованный ключ', minN: 50, need: 'от 50 клеток, длиннее 15' }, gift: { name: 'Подарок', short: 'Дар', obj: 'Нарисованный подарок', minN: 64, need: 'от 64 клеток, 2+ цвета' },
    plank: { name: 'Доска', short: 'Доска', obj: 'Нарисованная доска', minN: 40, need: 'длинная и ровная, от 24 клеток в длину' },
    flower: { name: 'Цветок', short: 'Цветок', obj: 'Нарисованный цветок', minN: 40, need: 'от 40 клеток, 2+ цвета' },
    note: { name: 'Записка', short: 'Записка', obj: 'Нарисованная записка', minN: 30, need: 'от 30 клеток' } };
const CAT_ORDER = ['key', 'gift', 'plank', 'flower', 'note'];
function drDefault() { gameState.drawn = { list: [], next: 1, hand: null, rev: 0 }; gameState.ink = INK_MAX; }
drDefault();
const DR = () => gameState.drawn;
const drItem = (id) => DR().list.find(i => i.id === id);
const drHand = () => drItem(DR().hand);
function drStat(px) { const N = Math.round(Math.sqrt(px.length)); let n = 0, cols = new Set(), x0 = 999, x1 = -1, y0 = 999, y1 = -1; for (let i = 0; i < px.length; i++) if (px[i] !== '0') { n++; cols.add(px[i]); const x = i % N, y = (i / N) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { n, nc: cols.size, w: n ? x1 - x0 + 1 : 0, h: n ? y1 - y0 + 1 : 0, x0, y0, x1, y1, N }; }
// ---- спрайт: рисунок обрезается по рамке рисунка и показывается БЕЗ чрезмерного сжатия.
// Режимы: world (на полу/в полёте), held (в руке), icon (иконка 18x18 в меню и HUD). Размер зависит от назначения предмета.
const drCache = {};
const DR_SIZE = { key: { world: 40, held: 30 }, gift: { world: 38, held: 28 }, plank: { world: 54, held: 36 }, flower: { world: 36, held: 28 }, note: { world: 30, held: 24 } };
function drSprite(it, mode) {
    mode = mode === true ? 'icon' : (mode || 'world');
    const k = it.id + mode + it.px.length + it.px.slice(0, 60) + it.n; if (drCache[k]) return drCache[k];
    const st = drStat(it.px), N = st.N, bw = st.w, bh = st.h; if (!st.n) { const e = document.createElement('canvas'); e.width = e.height = 4; return drCache[k] = e; }
    const base = document.createElement('canvas'); base.width = bw; base.height = bh; const g = base.getContext('2d');
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const ch = it.px[(y + st.y0) * N + x + st.x0]; if (ch !== '0') { g.fillStyle = INK_PAL[pxIdx(ch)]; g.fillRect(x, y, 1, 1); } }
    let box, sc, smooth = false; const L = Math.max(bw, bh);
    if (mode === 'icon') { box = 16; sc = Math.min(1, box / L); smooth = sc < 1; if (L < 10) sc = Math.min(2, box / L | 0 || 1); }
    else { const mx = (DR_SIZE[it.cat] || DR_SIZE.gift)[mode]; sc = L >= mx ? mx / L : [1, 1.5, 2, 3].filter(v => L * v <= mx).pop() || 1; smooth = sc < 1; }
    const ow = Math.max(1, Math.round(bw * sc)), oh = Math.max(1, Math.round(bh * sc)), P = mode === 'icon' ? 1 : 1;
    const o = document.createElement('canvas'); o.width = ow + 2 * P; o.height = oh + 2 * P; const h = o.getContext('2d');
    // бумажный контур: белый силуэт со сдвигами, затем рисунок
    const sil = document.createElement('canvas'); sil.width = ow; sil.height = oh; const sg = sil.getContext('2d'); sg.imageSmoothingEnabled = smooth; sg.drawImage(base, 0, 0, bw, bh, 0, 0, ow, oh);
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#f6f1e3'; sg.fillRect(0, 0, ow, oh);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) h.drawImage(sil, P + dx, P + dy);
    h.imageSmoothingEnabled = smooth; h.drawImage(base, 0, 0, bw, bh, P, P, ow, oh);
    // убрать полупрозрачность от сглаживания
    const id = h.getImageData(0, 0, o.width, o.height), d = id.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0; h.putImageData(id, 0, 0);
    return drCache[k] = o;
}
// старые рисунки 24x24 переводятся в 48x48 (каждая клетка = 2x2)
function drMigrate(it) {
    if (!it || !it.px || it.px.length !== 576) return;
    let out = ''; for (let y = 0; y < 24; y++) { let row = ''; for (let x = 0; x < 24; x++) row += it.px[y * 24 + x].repeat(2); out += row + row; }
    it.px = out; it.n = (it.n || 0) * 4; it.mig = 1;
}
// ---- графит и тосты
const inkToast = { t: 0, s: '' }; const toast = (s) => { inkToast.s = s; inkToast.t = 2; };
function inkRev() { DR().rev++; }
function inkSetState(d, st) {
    if (st === 'hand') { const h = drHand(); if (h && h !== d) h.st = 'inv'; DR().hand = d.id; } else if (DR().hand === d.id) DR().hand = null;
    d.st = st; inkRev();
}
function handPos() { const o = player.dir === 'left' ? -13 : player.dir === 'right' ? 11 : player.dir === 'up' ? 9 : -10; return [Math.round(player.x + 12 + o - 9), Math.round(player.y + 6)]; }
function drawMiniHeld(time) {
    const d = drHand(); if (!d || inkAnim && inkAnim.id === d.id) return;
    const [x, y] = handPos(), b = (player.walkTimer > 0 ? Math.round(Math.sin(time * 14)) : 0) + Math.round(Math.sin(time * 3) * 0.6);
    if (player.dir === 'up') return;   // со спины не видно
    const sp = drSprite(d, 'held'); ctx.drawImage(sp, Math.round(x + 9 - sp.width / 2), Math.round(y + 16 - sp.height + b));
}
// ---- предметы в мире (псевдо-предметы комнаты)
let inkSyncKey = '';
function inkSync() {
    const room = ROOMS[gameState.currentRoom]; if (!room) return; const key = gameState.currentRoom + ':' + DR().rev + ':' + DR().list.length;
    if (key === inkSyncKey && room.items.some(i => i.dyn) === DR().list.some(d => (d.st === 'world' || d.st === 'given') && d.room === gameState.currentRoom)) return;
    inkSyncKey = key;
    for (const id in ROOMS) { const r = ROOMS[id]; if (r.items.some(i => i.dyn)) { r.items.filter(i => i.dyn).forEach(i => delete r.byId[i.id]); r.items = r.items.filter(i => !i.dyn); } }
    DR().list.filter(d => (d.st === 'world' || d.st === 'given') && d.room === gameState.currentRoom).forEach(d => {
        const sp = drSprite(d), it = { id: 'dr_' + d.id, dyn: true, drid: d.id, pick: d.st === 'world', spr: '__dr', x: d.x, y: d.y, w: Math.max(20, sp.width), h: 12, sx: Math.round(d.x + 10 - sp.width / 2), sy: d.y + 12 - sp.height, by: d.y + 12, solid: false, customDraw: drawWorldItem };
        room.items.push(it); room.byId[it.id] = it;
    });
}
function drawWorldItem(it, time) {
    const d = drItem(it.drid); if (!d) return; const sp = drSprite(d), bob = it.pick ? Math.round(Math.sin(time * 3 + d.id) * 1) : 0;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(Math.round(it.sx + sp.width * 0.12), it.by - 2, Math.round(sp.width * 0.76), 2);
    ctx.drawImage(sp, Math.round(it.sx), Math.round(it.sy + bob));
    if (it.pick && Math.sin(time * 5 + d.id) > 0.7) { ctx.fillStyle = '#fff'; const gx = it.sx + sp.width + 1; ctx.fillRect(gx, it.sy + 2 + bob, 1, 3); ctx.fillRect(gx - 1, it.sy + 3 + bob, 3, 1); }
}
// ---- полёт предмета (команда директора fly)
let inkAnim = null;
DH.fly = {
    start: c => { c._t = 0; c._from = c.from || handPos(); c._to = c.to || handPos(); inkAnim = { id: c.id, x: c._from[0], y: c._from[1], rot: 0, sc: 1 }; },
    tick: (c, dt) => {
        c._t += dt; const k = Math.min(1, c._t / c.dur), e = k * k * (3 - 2 * k), a = inkAnim; if (!a) return true;
        a.x = c._from[0] + (c._to[0] - c._from[0]) * e; a.y = c._from[1] + (c._to[1] - c._from[1]) * e - Math.sin(Math.PI * k) * (c.arc === undefined ? 20 : c.arc); a.rot = (c.spin || 0) * k;
        return k >= 1;
    },
    end: () => { inkAnim = null; }, fast: () => { inkAnim = null; }
};
(function () {
    const _cd = cutsceneSystem.draw; cutsceneSystem.draw = function () {
        _cd.call(this); const a = inkAnim, d = a && drItem(a.id); if (!d) return;
        const sp = drSprite(d, 'held'); ctx.save(); ctx.translate(Math.round(a.x + 13), Math.round(a.y + 13)); ctx.rotate(a.rot); ctx.drawImage(sp, -Math.round(sp.width / 2), -Math.round(sp.height / 2)); ctx.restore();
    };
})();
// ---- действия
function inkTake(d) { const room = ROOMS[gameState.currentRoom]; inkSetState(d, 'hand'); }
function inkPickup(it) {
    const d = drItem(it.drid); if (!d) return; const hand = !drHand(), from = [it.sx, it.sy]; inkSetState(d, hand ? 'hand' : 'inv'); audio.playPickup();
    director.run([{ k: 'fly', id: d.id, from, to: hand ? handPos() : [player.x + 2, player.y + 14], dur: 0.45 }, D.call(() => toast(hand ? d.name + ' в руке' : d.name + ' в кармане'))]);
}
function inkToggleHand() {
    if (!F('hasStub')) return; const h = drHand();
    if (h) { inkSetState(h, 'inv'); audio.playMenuMove(); toast('Убрано в карман'); return; }
    const inv = DR().list.filter(d => d.st === 'inv'); if (!inv.length) { toast('В кармане пусто'); return; }
    const d = inv[inv.length - 1]; inkSetState(d, 'hand'); audio.playPickup(); toast(d.name + ' в руке');
}
function inkDrop() {   // положить предмет на пол перед Надей
    const h = drHand(); if (!h) return false; const o = { left: [-26, 8], right: [26, 8], up: [0, -6], down: [0, 26] }[player.dir] || [0, 20];
    h.x = Math.round(player.x + 2 + o[0]); h.y = Math.round(player.y + 14 + o[1]); h.room = gameState.currentRoom;
    if (isColliding({ x: h.x, y: h.y, w: 20, h: 12 })) { toast('Здесь не положить'); return false; }
    inkSetState(h, 'world'); audio.playBump(); return true;
}
const _int = interact; interact = function (it) {
    player.actT = 0.22;
    if (it.drid) { if (it.pick) inkPickup(it); return; }
    if (it.lock && !F(it.lock.flag)) { it.lock.use(it); return; }
    if (it.gift && F('hasStub') && drHand() && drHand().cat === 'gift' && !F(it.gift.flag)) { it.gift.give(it, drHand()); return; }
    _int(it);
};
const _interactable = interactable; interactable = function (it) { return it.drid ? !!it.pick : _interactable(it); };
// ---- сохранения
(function () {
    const _s = snapshot; snapshot = function () { const s = _s(); s.drawn = JSON.parse(JSON.stringify(DR())); s.ink = gameState.ink; return s; };
    const _a = applySnapshot; applySnapshot = function (s) { _a(s); gameState.drawn = s.drawn ? Object.assign({ rev: 0 }, JSON.parse(JSON.stringify(s.drawn))) : { list: [], next: 1, hand: null, rev: 0 }; gameState.drawn.list.forEach(drMigrate); gameState.ink = s.ink === undefined ? INK_MAX : s.ink; inkSyncKey = ''; inkRev(); };
    const _e = extraReset; extraReset = function () { _e(); drDefault(); inkSyncKey = ''; inkAnim = null; if (typeof director !== 'undefined') director.reset(); };
    let inkRoom = null;
    const _uo = updateOverworld; updateOverworld = function (dt) {
        inkSync();
        if (gameState.currentRoom !== inkRoom) { inkRoom = gameState.currentRoom; if (gameState.ink < INK_MAX) gameState.ink = INK_MAX; }
        else if (gameState.ink < INK_MAX) gameState.ink = Math.min(INK_MAX, gameState.ink + INK_REGEN * dt);
        if (!cutsceneSystem.active && !player.sit && gameState.mode === 'OVERWORLD') {
            if (justPressed['KeyC']) inkToggleHand();
            else if (justPressed['KeyV'] && drHand()) { if (inkDrop()) { toast('Положено на пол'); } }
            else if (justPressed['KeyR'] && F('hasStub')) { inkStudio.open(); return; }
        }
        _uo(dt);
    };
    const _hud = drawHud; drawHud = function () {   // графит вместо старых «деталей пульта»
        _hud();
        if (!director.active && gameState.mode === 'OVERWORLD') {
            if (F('hasStub')) drawInkHud();
            if (inkToast.t > 0) { inkToast.t -= 0.016; ctx.globalAlpha = Math.min(1, inkToast.t * 2); ctx.fillStyle = 'rgba(0,0,0,.7)'; const w = crispWidth(inkToast.s, 14) + 14; ctx.fillRect(240 - w / 2, 232, w, 18); ctx.globalAlpha = 1; drawCrisp(inkToast.s, 240, 245, 14, '#ffe94a', 'center'); }
        }
    };
})();
function drawInkHud() {
    const x = 150, y = 5, k = Math.max(0, gameState.ink / INK_MAX);
    ctx.fillStyle = '#9ad8ff'; drawCrisp('ГРАФИТ', x + 2, y + 14, 13, '#c8c8d8'); ctx.fillStyle = '#2a2a38'; ctx.fillRect(x + 48, y + 5, 54, 9); ctx.fillStyle = k > 0.25 ? '#c8c8d8' : '#ff6a6a'; ctx.fillRect(x + 48, y + 5, Math.round(54 * k), 9);
    ctx.strokeStyle = '#fff'; ctx.strokeRect(x + 48.5, y + 5.5, 53, 8);
    const h = drHand(); ctx.fillStyle = '#241c34'; ctx.fillRect(x + 112, y + 1, 20, 18); ctx.strokeStyle = h ? '#ffe94a' : '#4a4a62'; ctx.strokeRect(x + 112.5, y + 1.5, 19, 17);
    if (h) { const ic = drSprite(h, 'icon'); ctx.drawImage(ic, x + 113 + Math.round((18 - ic.width) / 2), y + 1 + Math.round((18 - ic.height) / 2)); } else drawCrisp('C', x + 122, y + 14, 12, '#6a6a82', 'center');
    drawCrisp('R', x + 140, y + 14, 12, '#9a90b8');
}
// ============================================================================
// СТУДИЯ РИСОВАНИЯ (режим DRAW)
// ============================================================================
const GX = 18, GY = 32, GS = 4;
function guideCells(cat) {   // контур-подсказка нарисован на сетке 24x24 и увеличен вдвое
    const s = new Set(), put = (x, y) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) s.add((y * 2 + b) * GRID + x * 2 + a); };
    if (cat === 'key') { for (let y = 0; y < 24; y++) for (let x = 0; x < 12; x++) if (Math.abs(Math.hypot(x - 6, y - 11) - 3.4) < 0.8) put(x, y); for (let x = 9; x <= 21; x++) { put(x, 11); put(x, 12); } [18, 19, 21].forEach(x => { put(x, 13); put(x, 14); }); }
    else if (cat === 'plank') { for (let x = 3; x <= 20; x++) { put(x, 10); put(x, 13); } for (let y = 10; y <= 13; y++) { put(3, y); put(20, y); put(9, y); put(15, y); } }
    else if (cat === 'flower') { for (let y = 11; y <= 21; y++) put(12, y); for (let a = 0; a < 16; a++) put(Math.round(12 + 4 * Math.cos(a / 16 * 6.283)), Math.round(7 + 4 * Math.sin(a / 16 * 6.283))); [[10, 15], [9, 14], [14, 17], [15, 16]].forEach(p => put(p[0], p[1])); }
    else if (cat === 'note') { for (let y = 5; y <= 19; y++) for (let x = 6; x <= 17; x++) if (y === 5 || y === 19 || x === 6 || x === 17) put(x, y); for (let x = 8; x <= 15; x++) { put(x, 9); put(x, 12); put(x, 15); } }
    else { for (let y = 10; y <= 20; y++) for (let x = 6; x <= 17; x++) if (y === 10 || y === 20 || x === 6 || x === 17) put(x, y); for (let x = 5; x <= 18; x++) put(x, 9); for (let y = 9; y <= 20; y++) { put(11, y); put(12, y); } [[9, 6], [10, 7], [13, 7], [14, 6], [9, 8], [14, 8]].forEach(p => put(p[0], p[1])); }
    return s;
}
const BRUSHES = [1, 2, 3];
const inkStudio = {
    g: null, cat: 'key', col: 1, tool: 'pen', brush: 0, cx: 24, cy: 24, guide: true, start: 0, msg: '', msgT: 0, last: null, rep: 0, onDone: null, undo: [], drag: false,
    open(o) {
        o = o || {}; this.g = new Uint8Array(GRID * GRID); this.undo = []; this.start = Math.max(gameState.ink, INK_FLOOR); this.cat = o.cat || this.cat; this.task = !!o.task; this.title = o.title || ''; this.onDone = o.onDone || null; this.msg = ''; this.last = null;
        gameState.mode = 'DRAW'; audio.playMenuConfirm(); this.guide = !F('ink_noguide');
    },
    count() { let n = 0; for (let i = 0; i < this.g.length; i++) if (this.g[i]) n++; return n; },
    left() { return this.start - this.count() * INK_COST; },
    snap() { this.undo.push(this.g.slice()); if (this.undo.length > 40) this.undo.shift(); },
    back() { if (!this.undo.length) { this.say('Откатывать нечего.', 1); return; } this.g = this.undo.pop(); audio.playMenuMove(); },
    cell(x, y, v) {
        if (x < 0 || y < 0 || x >= GRID || y >= GRID) return false; const i = y * GRID + x;
        if (v === 0) { this.g[i] = 0; return true; }
        if (this.g[i] === v) return true;
        if (!this.g[i] && this.left() < INK_COST) { this.say('Графит кончился. Сотрите что-нибудь или отдохните: он восстановится.', 1.6); return false; }
        this.g[i] = v; return true;
    },
    paint(x, y, v) {   // кисть 1..3 клетки
        const b = BRUSHES[this.brush], lo = -((b - 1) >> 1), hi = b >> 1;
        for (let dy = lo; dy <= hi; dy++) for (let dx = lo; dx <= hi; dx++) if (!this.cell(x + dx, y + dy, v)) return;
    },
    fill(x, y) {
        if (x < 0 || y < 0 || x >= GRID || y >= GRID) return; const t = this.g[y * GRID + x], v = this.col; if (t === v) return;
        const seen = new Uint8Array(GRID * GRID), q = [y * GRID + x], reg = []; seen[q[0]] = 1;
        while (q.length) { const i = q.pop(); reg.push(i); const cx = i % GRID, cy = (i / GRID) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) return; const j = ny * GRID + nx; if (!seen[j] && this.g[j] === t) { seen[j] = 1; q.push(j); } }); }
        const cost = t === 0 ? reg.length * INK_COST : 0;
        if (t === 0 && reg.length > 900) { this.say('Контур не замкнут: заливка утечёт на весь лист.', 2); audio.playBump(); return; }
        if (cost > this.left()) { this.say('Не хватит графита на такую заливку.', 1.8); audio.playBump(); return; }
        this.snap(); reg.forEach(i => { this.g[i] = v; }); audio.playMenuMove();
    },
    line(a, b, v) { if (!a) { this.paint(b[0], b[1], v); return; } let [x0, y0] = a; const [x1, y1] = b, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let n = 0; n < 120; n++) { this.paint(x0, y0, v); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } },
    say(s, t) { this.msg = s; this.msgT = t || 2; },
    stroke(p, fresh) {
        const x = Math.floor((p.x - GX) / GS), y = Math.floor((p.y - GY) / GS); if (x < 0 || y < 0 || x >= GRID || y >= GRID) return;
        this.cx = x; this.cy = y;
        if (this.tool === 'fill') { if (fresh) this.fill(x, y); return; }
        if (fresh) { this.last = null; this.snap(); }
        this.line(this.last, [x, y], this.tool === 'erase' ? 0 : this.col); this.last = [x, y];
    },
    check() {
        const px = pxStr(this.g), st = drStat(px), C = INK_CAT[this.cat];
        if (st.n < C.minN) return 'Слишком мало: нужно ' + C.need + '.';
        if (this.cat === 'key' && Math.max(st.w, st.h) < 16) return 'Ключ слишком короткий: ' + C.need + '.';
        if (this.cat === 'gift' && st.nc < 2) return 'Подарок скучный: нужен ещё хотя бы один цвет.';
        if (this.cat === 'plank' && (st.w < 24 || st.w < st.h * 1.2)) return 'Доска должна быть длинной и ровной: ' + C.need + '.';
        if (this.cat === 'flower' && st.nc < 2) return 'Цветок бесцветный: добавьте ещё один цвет (стебель и бутон).';
        return null;
    },
    finish() {
        const err = this.check(); if (err) { this.say(err, 2.4); audio.playBump(); return; }
        const px = pxStr(this.g), st = drStat(px), C = INK_CAT[this.cat];
        const d = { id: DR().next++, cat: this.cat, name: C.obj, st: 'inv', px, n: st.n, nc: st.nc, room: null, x: 0, y: 0 }; DR().list.push(d);
        gameState.ink = Math.max(0, this.left()); inkSetState(d, 'hand'); gameState.stats.drawn = (gameState.stats.drawn || 0) + 1;
        gameState.mode = 'OVERWORLD'; audio.playSaveChime();
        const cb = this.onDone; this.onDone = null;
        director.run([{ k: 'fly', id: d.id, from: [player.x + 2, player.y - 30], to: handPos(), dur: 0.55, arc: 14, spin: 0.3 }, D.call(() => toast(d.name + ' в руке. C: убрать, V: положить'))], cb);
    },
    cancel() { gameState.mode = 'OVERWORLD'; audio.playMenuMove(); },
    update(dt) {
        if (this.msgT > 0) this.msgT -= dt;
        if (justPressed['Escape']) { this.cancel(); return; }
        if (justPressed['Enter']) { this.finish(); return; }
        if (justPressed['Tab'] && !this.task) { this.cat = CAT_ORDER[(CAT_ORDER.indexOf(this.cat) + 1) % CAT_ORDER.length]; audio.playMenuMove(); }
        const colKeys = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
        colKeys.forEach((c, i) => { if (justPressed[c]) { this.col = i + 1; if (this.tool === 'erase') this.tool = 'pen'; } });
        if (justPressed['KeyE']) { this.tool = this.tool === 'erase' ? 'pen' : 'erase'; audio.playMenuMove(); }
        if (justPressed['KeyF']) { this.tool = this.tool === 'fill' ? 'pen' : 'fill'; audio.playMenuMove(); }
        if (justPressed['KeyB']) { this.brush = (this.brush + 1) % BRUSHES.length; audio.playMenuMove(); }
        if (justPressed['KeyU'] || (justPressed['KeyZ'] && (keys['ControlLeft'] || keys['ControlRight']))) this.back();
        if (justPressed['KeyG']) { this.guide = !this.guide; setF('ink_noguide', !this.guide); }
        const K = (c) => keys[c] || justPressed[c], mv = (K('ArrowLeft') ? -1 : 0) + (K('ArrowRight') ? 1 : 0), mvy = (K('ArrowUp') ? -1 : 0) + (K('ArrowDown') ? 1 : 0), fast = keys['ShiftLeft'] || keys['ShiftRight'] ? 4 : 1;
        const paintKey = K('KeyZ') && !(keys['ControlLeft'] || keys['ControlRight']), eraseKey = K('KeyX'), v = eraseKey ? 0 : (this.tool === 'erase' ? 0 : this.col);
        if (justPressed['KeyZ'] && !(keys['ControlLeft'] || keys['ControlRight']) || justPressed['KeyX']) { if (this.tool === 'fill' && justPressed['KeyZ']) this.fill(this.cx, this.cy); else { this.snap(); this.paint(this.cx, this.cy, v); } this.last = [this.cx, this.cy]; }
        this.rep -= dt; const first = justPressed['ArrowLeft'] || justPressed['ArrowRight'] || justPressed['ArrowUp'] || justPressed['ArrowDown'];
        if ((mv || mvy) && (first || this.rep <= 0)) {
            this.rep = first ? 0.2 : 0.028; const ox = this.cx, oy = this.cy;
            this.cx = Math.max(0, Math.min(GRID - 1, this.cx + mv * fast)); this.cy = Math.max(0, Math.min(GRID - 1, this.cy + mvy * fast));
            if ((paintKey || eraseKey) && this.tool !== 'fill') this.line([ox, oy], [this.cx, this.cy], v);
        }
        if (!(paintKey || eraseKey)) this.last = null;
    },
    draw() {
        const g = ctx.createLinearGradient(0, 0, 0, 270); g.addColorStop(0, '#2a2036'); g.addColorStop(1, '#120c1c'); ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 270);
        for (let i = 0; i < 270; i += 6) { ctx.fillStyle = 'rgba(255,255,255,.025)'; ctx.fillRect(0, i, 480, 1); }
        // лист бумаги
        const px = GX - 8, py = GY - 8, S = GRID * GS; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(px + 4, py + 5, S + 16, S + 16); ctx.fillStyle = '#efe6cc'; ctx.fillRect(px, py, S + 16, S + 16);
        ctx.fillStyle = '#e5dab8'; for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (((x >> 1) + (y >> 1)) & 1) ctx.fillRect(GX + x * GS, GY + y * GS, GS, GS);
        if (this.guide) { const gc = guideCells(this.cat); ctx.fillStyle = 'rgba(120,90,160,.30)'; gc.forEach(i => ctx.fillRect(GX + (i % GRID) * GS, GY + ((i / GRID) | 0) * GS, GS, GS)); }
        for (let i = 0; i < this.g.length; i++) if (this.g[i]) { ctx.fillStyle = INK_PAL[this.g[i] - 1]; ctx.fillRect(GX + (i % GRID) * GS, GY + ((i / GRID) | 0) * GS, GS, GS); }
        const b = BRUSHES[this.brush], lo = -((b - 1) >> 1);
        ctx.strokeStyle = this.tool === 'erase' ? '#ff6a6a' : this.tool === 'fill' ? '#6aff9a' : '#ffe94a'; ctx.lineWidth = 1; ctx.strokeRect(GX + (this.cx + lo) * GS + 0.5, GY + (this.cy + lo) * GS + 0.5, b * GS - 1, b * GS - 1);
        hit(GX, GY, S, S, 'grid', null, (p) => this.stroke(p, true), (p) => this.stroke(p, false));
        // правая панель
        const X = 232; panel(X, 14, 236, 242, { accent: '#c8c8d8' });
        drawCrisp('ОГРЫЗОК', X + 14, 34, 20, '#ffe94a'); const left = this.left(), k = Math.max(0, left / INK_MAX);
        drawCrisp('Графит', X + 14, 51, 14, '#c8c8d8'); ctx.fillStyle = '#2a2a38'; ctx.fillRect(X + 64, 42, 150, 10); ctx.fillStyle = k > 0.2 ? '#c8c8d8' : '#ff6a6a'; ctx.fillRect(X + 64, 42, Math.round(150 * k), 10); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(X + 64.5, 42.5, 149, 9);
        if (this.task) { drawCrisp('Задание: ' + (this.title || INK_CAT[this.cat].name.toLowerCase()), X + 14, 72, 15, '#9dffb0'); }
        else { let bx = X + 10; const ws = [40, 34, 42, 46, 52]; CAT_ORDER.forEach((c, i) => { const act = this.cat === c, w = ws[i]; hit(bx, 58, w, 20, 'cat' + c, null, () => { this.cat = c; audio.playMenuMove(); }); button(bx, 58, w, 20, INK_CAT[c].short || INK_CAT[c].name, act, { font: 12, noheart: true }); bx += w + 1; }); }
        wrapLines((this.task ? '' : 'Нужно: ') + (this.task ? INK_CAT[this.cat].name + ': ' : '') + INK_CAT[this.cat].need + '.', 206, '14px "VT323", monospace').forEach((l, i) => drawCrisp(l, X + 14, 94 + i * 13, 13, '#9ad8ff'));
        INK_PAL.forEach((c, i) => { const bx = X + 14 + (i % 6) * 35, by = 118 + ((i / 6) | 0) * 24, act = this.col === i + 1 && this.tool !== 'erase'; hit(bx, by, 32, 21, 'col' + i, null, () => { this.col = i + 1; if (this.tool === 'erase') this.tool = 'pen'; audio.playMenuMove(); });
            ctx.fillStyle = c; ctx.fillRect(bx, by, 32, 21); ctx.strokeStyle = act ? '#ffe94a' : '#000'; ctx.lineWidth = 2; ctx.strokeRect(bx + 1, by + 1, 30, 19); drawCrisp(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='][i], bx + 4, by + 16, 11, (i === 3 || i === 8) ? '#222' : '#fff'); });
        const tb = [
            ['Ластик', () => { this.tool = this.tool === 'erase' ? 'pen' : 'erase'; }, this.tool === 'erase'],
            ['Заливка', () => { this.tool = this.tool === 'fill' ? 'pen' : 'fill'; }, this.tool === 'fill'],
            ['Кисть ' + BRUSHES[this.brush], () => { this.brush = (this.brush + 1) % BRUSHES.length; }, false],
            ['Назад', () => this.back(), false],
            ['Контур', () => { this.guide = !this.guide; setF('ink_noguide', !this.guide); }, this.guide],
            ['Очистить', () => { this.snap(); this.g.fill(0); audio.playBump(); }, false]];
        tb.forEach(([lab, f, act], i) => { const bx = X + 14 + (i % 3) * 71, by = 170 + ((i / 3) | 0) * 24; hit(bx, by, 66, 20, 'tool' + i, null, f); button(bx, by, 66, 20, lab, act, { font: 13 }); });
        // подсказка про размер в мире
        const st = drStat(pxStr(this.g)); drawCrisp(st.n ? 'Рисунок: ' + st.w + '×' + st.h + ' клеток, ' + st.n + ' шт.' : 'Холст ' + GRID + '×' + GRID + ' клеток', X + 14, 224, 12, '#7a7098');
        hit(X + 14, 230, 100, 20, 'ok', null, () => this.finish()); button(X + 14, 230, 100, 20, 'Готово', false, { font: 16, col: '#3a9a4a' });
        hit(X + 124, 230, 96, 20, 'no', null, () => this.cancel()); button(X + 124, 230, 96, 20, 'Отмена', false, { font: 16, col: '#9a3a3a' });
        if (this.msgT > 0) { ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(14, 232, 206, 30); wrapLines(this.msg, 198, '13px "VT323", monospace').slice(0, 2).forEach((l, i) => drawCrisp(l, 117, 244 + i * 12, 12, '#ff9a8a', 'center')); }
        else { ['Z рисовать, X стереть, Shift быстро', 'F заливка, B кисть, U назад, 1-0 цвет', (this.task ? '' : 'Tab тип, ') + 'Enter готово, Esc отмена'].forEach((t, i) => drawCrisp(t, 18, 244 + i * 11, 11, '#8a80a8')); }
    }
};
window.addEventListener('keydown', (e) => { if (gameState.mode === 'DRAW' && (e.code === 'Tab' || e.code === 'Escape')) e.preventDefault(); });
// ---- меню на X: «РИСУНКИ» вместо «ДЕТАЛИ»
pauseMenu.items[2] = 'РИСУНКИ'; let inkSel = 0, inkErase = false;
(function () {
    const P = pauseMenu, _up = P.update, _dr = P.draw;
    const lst = () => DR().list.filter(d => d.st === 'inv' || d.st === 'hand' || d.st === 'world');
    P.update = function () {
        if (this.foc === 'ink') {
            const L = lst(), n = L.length; if (!n) { this.foc = false; return; } inkSel = Math.min(inkSel, n - 1);
            if (justPressed['ArrowUp'] || justPressed['KeyW']) { inkSel = (inkSel + n - 1) % n; inkErase = false; audio.playMenuMove(); }
            else if (justPressed['ArrowDown'] || justPressed['KeyS']) { inkSel = (inkSel + 1) % n; inkErase = false; audio.playMenuMove(); }
            else if (isCancel()) { this.foc = false; inkErase = false; }
            else if (justPressed['KeyE']) { if (!inkErase) { inkErase = true; this.msg = 'Стереть рисунок навсегда? Графит вернётся. E ещё раз.'; } else { const d = L[inkSel]; if (DR().hand === d.id) DR().hand = null; DR().list.splice(DR().list.indexOf(d), 1); gameState.ink = Math.min(INK_MAX, gameState.ink + d.n * INK_COST * 0.8); inkRev(); inkErase = false; this.msg = 'Стёрто. Графит вернулся.'; audio.playBump(); } }
            else if (isConfirm()) { const d = L[inkSel]; if (d.st === 'world') this.msg = 'Это лежит в другой комнате или на полу.'; else if (d.st === 'hand') { inkSetState(d, 'inv'); this.msg = 'Убрано в карман.'; } else { inkSetState(d, 'hand'); this.msg = 'Теперь в руке.'; } audio.playMenuConfirm(); }
            return;
        }
        if (this.idx === 2 && isConfirm() && !this.foc) { if (!F('hasStub')) { this.msg = 'Рисовать пока нечем.'; return; } if (!lst().length) { this.msg = 'Рисунков нет. R: нарисовать.'; return; } this.foc = 'ink'; inkSel = 0; audio.playMenuConfirm(); return; }
        _up.call(this);
    };
    P.drawInk = function () {
        const L = lst(); drawCrisp('Рисунки (' + L.length + ')', 190, 54, 15, '#ffe94a'); if (F('hasStub') && L.length) drawCrisp('Z: рука / карман   E: стереть', 414, 54, 12, '#9ab', 'right');
        if (!F('hasStub')) { drawCrisp('У вас пока нет, чем рисовать.', 190, 80, 15, '#9ab'); return; }
        drawCrisp('Графит: ' + Math.round(gameState.ink) + ' / ' + INK_MAX, 190, 72, 14, '#c8c8d8');
        if (!L.length) drawCrisp('Рисунков нет. R: открыть блокнот.', 190, 96, 14, '#9ab');
        L.forEach((d, i) => { const ry = 80 + i * 22, sel = this.foc === 'ink' && i === inkSel; hit(184, ry, 232, 21, 'pi' + i, () => { }, () => { this.foc = 'ink'; inkSel = i; clickZ(); });
            if (sel) { ctx.fillStyle = 'rgba(255,233,74,.14)'; ctx.fillRect(184, ry, 232, 21); drawPixelHeart(188, ry + 6, 8); }
            { const ic = drSprite(d, 'icon'); ctx.drawImage(ic, 202 + Math.round((18 - ic.width) / 2), ry + 1 + Math.round((18 - ic.height) / 2)); } drawCrisp(d.name + ' #' + d.id, 226, ry + 15, 14, sel ? '#ffff00' : '#fff'); drawCrisp(d.st === 'hand' ? 'в руке' : d.st === 'world' ? 'на полу' : 'в кармане', 410, ry + 15, 13, d.st === 'hand' ? '#7dff9a' : '#9ab', 'right'); });
        if (this.msg) wrapLines(this.msg, 224, '14px "VT323", monospace').forEach((l, k) => drawCrisp(l, 190, 206 + k * 13, 13, '#7dff9a'));
    };
})();

// звезда сохранения тоже заправляет Огрызок
(function () { const _si = starInteract; starInteract = function (id) { gameState.ink = INK_MAX; return _si(id); }; })();
