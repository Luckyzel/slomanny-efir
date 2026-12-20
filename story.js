// ============================================================================
// ВЕРТИКАЛЬНЫЙ СРЕЗ: «Сломанный эфир». Пролог (заставка), Павильон, Evil Dorms (декорации).
// Источники: Story Bible v2. Подтверждённый канон взят из пилота CAV; петля, Диктор и Огрызок — наши (AU).
// ============================================================================
let TEST_MODE = false;
const _oldIntro = cutsceneSystem.startIntro;
Object.assign(ROOM_NAMES, { stage: 'Павильон', dorms: 'Evil Dorms (декорации)' });
TRACK_DEFS.intro = { seed: 201, root: 60, sc: 'pent', bpm: 66, lead: 'sine', bass: 'sine', drums: 'none', rest: .45, arp: true, soft: true };
TRACK_DEFS.stage = { seed: 202, root: 50, sc: 'minor', bpm: 72, lead: 'triangle', bass: 'sine', drums: 'none', rest: .5, arp: true, soft: true };
TRACK_DEFS.dorms = { seed: 203, root: 64, sc: 'major', bpm: 100, lead: 'triangle', bass: 'triangle', drums: 'half', rest: .22, arp: true };
TRACK_DEFS.draw = { seed: 204, root: 62, sc: 'pent', bpm: 78, lead: 'sine', bass: 'sine', drums: 'none', rest: .5, arp: true, soft: true };

// ---------------------------------------------------------------- декорации (процедурные фоны)
function mkBg(W, H, fn) { const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; c._k = 2; const g = c.getContext('2d'); g.scale(2, 2); fn(g, W, H); c.complete = true; c.naturalWidth = W * 2; return c; }
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function bgStage(g, W, H) {
    const r = rnd(7); g.fillStyle = '#0d0a18'; g.fillRect(0, 0, W, H);
    const wall = g.createLinearGradient(0, 0, 0, 64); wall.addColorStop(0, '#171230'); wall.addColorStop(1, '#2a2050'); g.fillStyle = wall; g.fillRect(0, 0, W, 64);
    for (let x = 40; x < W - 40; x += 70) { const h = 14 + r() * 28; g.fillStyle = '#10102a'; g.fillRect(x, 64 - h, 34 + r() * 20, h); for (let i = 0; i < 6; i++) if (r() > 0.55) { g.fillStyle = '#ffd86a'; g.fillRect(x + 4 + (i % 3) * 9, 64 - h + 4 + ((i / 3) | 0) * 8, 4, 4); } }   // картонный город
    g.fillStyle = '#3a2c5c'; for (let x = 24; x < W - 24; x += 80) g.fillRect(x, 0, 2, 64);
    g.fillStyle = '#0a0814'; g.fillRect(0, 0, W, 8);
    const fl = g.createLinearGradient(0, 64, 0, H); fl.addColorStop(0, '#4a3b52'); fl.addColorStop(1, '#241a2e'); g.fillStyle = fl; g.fillRect(24, 64, W - 48, H - 64);
    for (let y = 70; y < H; y += 13) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(24, y, W - 48, 1); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(24 + r() * (W - 60), 64 + r() * (H - 70), 1, 6 + r() * 8); }
    g.strokeStyle = '#d8b03a'; g.lineWidth = 2; [[150, 170], [330, 130], [430, 190]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); });   // метки на полу
    g.strokeStyle = '#1a1424'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 230); g.bezierCurveTo(160, 190, 250, 250, 380, 205); g.bezierCurveTo(430, 190, 470, 215, 500, 200); g.stroke();   // кабель
    const pool = g.createRadialGradient(280, 160, 10, 280, 160, 140); pool.addColorStop(0, 'rgba(255,230,160,.16)'); pool.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = pool; g.fillRect(24, 64, W - 48, H - 64);
    g.fillStyle = '#050309'; g.fillRect(0, 0, 24, H); g.fillRect(W - 24, 0, 24, H); g.fillRect(0, H - 42 + 14, W, 28);
    g.fillStyle = '#1c1030'; for (let y = 0; y < H; y += 10) { g.fillRect(24, y, 20, 5); g.fillRect(W - 44, y, 20, 5); }   // занавес
}
function bgDorms(g, W, H) {
    g.fillStyle = '#2a1a3a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#4a2a5c'; g.fillRect(24, 0, W - 48, 70); for (let x = 30; x < W - 24; x += 22) { g.fillStyle = '#5a3470'; g.fillRect(x, 0, 10, 70); }
    g.fillStyle = '#2a1830'; g.fillRect(24, 56, W - 48, 14); g.fillStyle = '#1a0f22'; g.fillRect(24, 68, W - 48, 3);
    g.fillStyle = '#10142a'; g.fillRect(70, 14, 60, 40); g.fillStyle = '#ffe58a'; g.beginPath(); g.arc(112, 28, 7, 0, 7); g.fill(); g.strokeStyle = '#6a4a2a'; g.lineWidth = 3; g.strokeRect(70, 14, 60, 40); g.beginPath(); g.moveTo(100, 14); g.lineTo(100, 54); g.stroke();   // нарисованное окно
    g.fillStyle = '#2e1f3c'; g.fillRect(W - 150, 14, 44, 40); g.strokeStyle = '#6a4a2a'; g.strokeRect(W - 150, 14, 44, 40);
    for (let y = 70; y < H; y += 20) for (let x = 24; x < W - 24; x += 20) { g.fillStyle = ((x + y) / 20) & 1 ? '#3a2a46' : '#30223c'; g.fillRect(x, y, 20, 20); }
    g.fillStyle = '#b8873a'; g.fillRect(W - 24, 0, 6, H); g.fillStyle = '#6a4a22'; for (let y = 4; y < H; y += 24) g.fillRect(W - 24, y, 6, 3);   // торец декорации: видны доски
    g.fillStyle = '#050309'; g.fillRect(0, 0, 24, H); g.fillRect(0, H - 28, W, 28);
    const v = g.createRadialGradient(W / 2, 150, 40, W / 2, 150, 300); v.addColorStop(0, 'rgba(255,200,140,.10)'); v.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
ACHS.push(
    { id: 'stub', n: 'Огрызок', d: 'Найти огрызок в кармане шута.', ic: 'xp', col: '#ffe94a', ck: () => false },
    { id: 'key', n: 'Рисованный ключ', d: 'Нарисовать ключ и открыть им дверь.', ic: 'door', col: '#ffb02a', ck: () => false },
    { id: 'loop', n: 'Ножницы в голове', d: 'Увидеть петлю в Evil Dorms.', ic: 'tv', col: '#8ff0ff', ck: () => false },
    { id: 'gift', n: 'Подарок от руки', d: 'Подарить нарисованный подарок герою.', ic: 'heart', col: '#ff7ab0', ck: () => false });
// ---------------------------------------------------------------- комнаты
function mk(id, spr, sx, by, o) { o = o || {}; const m = GAME_DATA.atlas[spr], hc = o.hc || 12; return Object.assign({ id, spr, x: sx + 2, y: by - hc, w: m.w - 4, h: hc, sx, sy: by - m.h, by, solid: true, fps: 0 }, o); }
function addRoom(id, geo, exits, items, bg) {
    const R = { geo, exits, items, walls: null, byId: {} }; R.walls = buildWalls(R); items.forEach(i => { R.byId[i.id] = i; }); ROOMS[id] = R; BG_IMG[id] = mkBg(geo.W, geo.H, bg);
}
function doorDraw(it, time) {
    const open = F('doorOpen'), x = it.sx, y = it.sy + 4; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 3, it.by - 2, 46, 3);
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(x, y, 40, 54); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x + 2, y + 2, 36, 52);
    if (open) {   // проём: за дверью тёплый свет, створка отъехала в сторону
        const g = ctx.createLinearGradient(0, y, 0, y + 52); g.addColorStop(0, '#ffd88a'); g.addColorStop(1, '#a8603a'); ctx.fillStyle = g; ctx.fillRect(x + 4, y + 4, 32, 50);
        ctx.fillStyle = '#7a5532'; ctx.fillRect(x + 4, y + 4, 8, 50); ctx.fillStyle = '#2a1c14'; ctx.fillRect(x + 11, y + 4, 1, 50);
    } else {
        ctx.fillStyle = '#8a6238'; ctx.fillRect(x + 5, y + 5, 14, 20); ctx.fillRect(x + 21, y + 5, 14, 20); ctx.fillRect(x + 5, y + 28, 14, 22); ctx.fillRect(x + 21, y + 28, 14, 22);
        ctx.fillStyle = '#4a3220'; ctx.fillRect(x + 19, y + 5, 2, 45);
        ctx.fillStyle = '#e8c04a'; ctx.fillRect(x + 28, y + 27, 6, 6); ctx.fillStyle = '#1a1008'; ctx.fillRect(x + 30, y + 29, 2, 3);   // скважина
        if (F('hasStub') && Math.sin(time * 3) > 0.2) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 35, y + 25, 1, 3); ctx.fillRect(x + 34, y + 26, 3, 1); }
    }
    ctx.fillStyle = '#3a2418'; ctx.fillRect(x - 2, y - 2, 44, 3);
}

function tableDraw(it, time) {
    drawSpr('table', 0, it.sx, it.sy);
    const cx = it.sx + 88, ty = it.sy + 14;            // центр столешницы
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(cx - 17, ty + 17, 34, 3);
    ctx.fillStyle = '#e8e4d8'; ctx.fillRect(cx - 19, ty + 5, 38, 13); ctx.fillStyle = '#c9c3b0'; ctx.fillRect(cx - 19, ty + 16, 38, 2);   // поднос
    drawSpr('pizza_table', 0, cx - 17, ty - 3);   // целая пицца с вынутым куском (2x-спрайт)
    ctx.fillStyle = '#d8d8e0'; ctx.fillRect(cx + 17, ty + 8, 9, 2); ctx.fillStyle = '#6a3a22'; ctx.fillRect(cx + 26, ty + 7, 4, 4);   // нож
    [[-6, 0], [2, 1.7], [9, 3.1]].forEach(([dx, ph]) => {   // пар
        const k = ((time * 0.9 + ph) % 2) / 2, a = 0.55 * (1 - k);
        ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; ctx.fillRect(Math.round(cx + dx + Math.sin(time * 3 + ph) * 2), Math.round(ty - 4 - k * 14), 2, 3);
    });
}
function crateDraw(kind) {
    return function (it, time) {
        drawSpr('crate0', 0, it.sx, it.sy); const x = it.sx, y = it.sy;
        if (kind === 1) {   // ярлык с короной
            ctx.fillStyle = '#f0e2a8'; ctx.fillRect(x + 6, y + 10, 20, 13); ctx.fillStyle = '#c23a3a'; ctx.fillRect(x + 6, y + 10, 20, 2);
            ctx.fillStyle = '#e8b82a'; ctx.fillRect(x + 11, y + 17, 10, 4); ctx.fillRect(x + 11, y + 14, 2, 3); ctx.fillRect(x + 15, y + 13, 2, 4); ctx.fillRect(x + 19, y + 14, 2, 3);
        } else {            // мел: «НЕ САДИТЬСЯ»
            ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x + 6, y + 12, 3, 2); ctx.fillRect(x + 11, y + 12, 3, 2); ctx.fillRect(x + 16, y + 12, 3, 2); ctx.fillRect(x + 21, y + 12, 3, 2);
            ctx.fillRect(x + 8, y + 17, 3, 2); ctx.fillRect(x + 13, y + 17, 3, 2); ctx.fillRect(x + 18, y + 17, 3, 2);
            ctx.fillStyle = '#e04848'; for (let i = 0; i < 8; i++) { ctx.fillRect(x + 20 + i, y + 8 + i, 2, 2); ctx.fillRect(x + 27 - i, y + 8 + i, 2, 2); }
        }
    };
}
function jesterDraw(it, time) {   // костюм шута: спрайт пользователя
    const bob = Math.round(Math.sin(time * 1.6) * 1);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(it.sx + 6, it.by - 2, it.w - 8, 3);
    drawSpr('jester', 0, it.sx, it.sy + bob);
    if (!F('stubSeen')) { ctx.fillStyle = Math.sin(time * 4) > 0 ? '#ffe94a' : '#fff'; ctx.fillRect(it.sx + Math.round(it.w * 0.58), it.sy + Math.round(it.h * 0.62), 2, 2); }   // из кармана что-то поблёскивает
}
function buildStory() {
    addRoom('stage', { W: 560, H: 270, dx: 240, dy: 120 }, [], [
        mk('star_stage', 'star', 66, 128, { fps: 7, hc: 14, x: 68, w: 18 }),
        mk('stage_door', 'homedoor', 470, 66, { hc: 12, customDraw: doorDraw, lock: { flag: 'doorOpen', use: (it) => stageDoorUse(it) } }),
        mk('jester', 'jester', 300, 136, { hc: 12, customDraw: jesterDraw }),
        mk('stage_tv', 'tvwall', 150, 104, { fps: 4 }),
        mk('stage_cam', 'camera', 214, 196, { fps: 1 }), mk('stage_spot', 'spotlight', 100, 120), mk('stage_crate1', 'crate0', 380, 112, { customDraw: crateDraw(1) }), mk('stage_crate2', 'crate0', 412, 118, { customDraw: crateDraw(2) }), mk('stage_lamp', 'lamp', 52, 214),
        mk('stage_poster', 'poster', 330, 72, { solid: false, hc: 8 }), mk('stage_speaker', 'speaker', 482, 210, {})
    ], bgStage);
    addRoom('dorms', { W: 480, H: 270, dx: 200, dy: 116 }, [{ d: 'L', to: 'stage', x: 452, y: 88 }], [
        mk('star_dorms', 'star', 56, 224, { fps: 7, hc: 14, x: 58, w: 18 }),
        mk('dorm_table', 'table', 150, 166, { hc: 20, customDraw: tableDraw }),
        mk('puzzles_d', 'puzzles', 330, 168, { npc: true, hc: 12, gift: { flag: 'gift_puzzles', give: (it, d) => giftTo('puzzles', it, d) } }),
        mk('wpnz_d', 'wpnz', 108, 172, { npc: true, hc: 10, gift: { flag: 'gift_wpnz', give: (it, d) => giftTo('wpnz', it, d) } }),
        mk('dorm_radio', 'speaker', 232, 92, { hc: 10 }), mk('dorm_lamp', 'lamp', 400, 134, {})
    ], bgDorms);
    ROOMS.dorms.items.forEach(i => { if (i.id === 'puzzles_d' || i.id === 'wpnz_d') i.hc = 10; });
}
buildStory();

// ---------------------------------------------------------------- заставка (пролог)
function bigSpr(name, fr, x, y, k) { const m = GAME_DATA.atlas[name]; if (!m || !imgOk(ATLAS_IMG)) return; const f = m.f[Math.min(fr, m.n - 1)]; ctx.imageSmoothingEnabled = false; ctx.drawImage(ATLAS_IMG, f[0], f[1], m.sw || m.w, m.sh || m.h, Math.round(x), Math.round(y), m.w * k, m.h * k); }
function portraitBig(c, expr, x, y, s) { const A = GAME_DATA.atlas, E = EXPR[expr] || EXPR.normal; let key = null; for (const b of E.base) if (A['p_' + c + '_' + b]) { key = 'p_' + c + '_' + b; break; } const m = A[key || 'p_' + c + '_normal']; if (!m) return; const f = m.f[0]; ctx.imageSmoothingEnabled = false; ctx.drawImage(ATLAS_IMG, f[0], f[1], m.w, m.h, x, y, s, s); }
const SNOW = Array.from({ length: 50 }, (_, i) => ({ x: (i * 53) % 480, y: (i * 37) % 270, v: 14 + (i % 5) * 6 }));
function iRoom(t, tvOn) {
    ctx.fillStyle = '#10142e'; ctx.fillRect(0, 0, 480, 270); ctx.fillStyle = '#1c2250'; ctx.fillRect(250, 20, 190, 120); ctx.fillStyle = '#0a0c20'; ctx.fillRect(254, 24, 182, 112);
    ctx.fillStyle = '#fff'; SNOW.forEach(s => { const y = (s.y + t * s.v) % 112, x = (s.x + Math.sin(t + s.y) * 4) % 182; ctx.fillRect(254 + Math.round(x), 24 + Math.round(y), 2, 2); });
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(344, 24, 3, 112); ctx.fillRect(254, 78, 182, 3);
    ctx.fillStyle = '#2a1e34'; ctx.fillRect(0, 170, 480, 100); ctx.fillStyle = '#1a1226'; ctx.fillRect(0, 168, 480, 3);
    ctx.fillStyle = '#3a2f6a'; ctx.fillRect(20, 150, 180, 70); ctx.fillStyle = '#4a3f86'; ctx.fillRect(20, 150, 180, 14); ctx.fillStyle = '#2a2254'; ctx.fillRect(10, 160, 16, 60); ctx.fillRect(194, 160, 16, 60);   // диван
    const tvx = 70, tvy = 24; ctx.fillStyle = '#0a0a10'; ctx.fillRect(tvx - 6, tvy - 6, 132, 96); ctx.fillStyle = tvOn ? '#1a2a44' : '#050509'; ctx.fillRect(tvx, tvy, 120, 84);
}
const introFrames = [
    { text: '* Тридцать первое декабря. {p}23:41.{p} За окном снег и чужие фейерверки, которые начали заранее.', draw: (t) => { iRoom(t, false); ctx.fillStyle = 'rgba(255,200,120,.08)'; ctx.fillRect(0, 0, 480, 270); bigSpr('nadya_up', Math.floor(t * 2) % 4, 90, 124, 1.6); } },
    { text: '* Надя смотрит старую запись. Конец одной серии. Хороший конец: все живы, на столе пицца.', draw: (t) => { iRoom(t, true); introTv(t, 1); bigSpr('nadya_up', 0, 90, 124, 1.6); } },
    { text: '* Серия закончилась.{p} И началась снова. Те же слова. Та же пицца.', stamp: 'ДУБЛЬ 2', draw: (t) => { iRoom(t, true); introTv(t * 2, 2); bigSpr('nadya_up', 0, 90, 124, 1.6); } },
    { text: '* И снова.', stamp: 'ДУБЛЬ 3', fast: true, draw: (t) => { iRoom(t, true); introTv(t * 3, 3); bigSpr('nadya_up', 0, 90, 124, 1.6); } },
    { who: 'nadya', text: '* Это уже было.', draw: (t) => { ctx.fillStyle = '#0a0612'; ctx.fillRect(0, 0, 480, 270); const s = 168 + Math.round(Math.sin(t * 1.5) * 3); portraitBig('nadya', 'tense', 168, 14, s - 16); ctx.strokeStyle = '#ffb0d0'; ctx.lineWidth = 2; ctx.strokeRect(168, 14, s - 16, s - 16); } },
    { text: '* Пульт нашёлся там, где всегда: в самом очевидном месте, которое она проверила последним.{p} Кнопка паузы. {p}Одна.', draw: (t) => { iRoom(t, true); introTv(t, 3); bigSpr('nadya_up', 0, 90, 124, 1.6); ctx.fillStyle = '#1a1a22'; ctx.fillRect(210, 190, 26, 52); ctx.fillStyle = '#d2343a'; ctx.beginPath(); ctx.arc(223, 204, 6 + Math.sin(t * 6), 0, 7); ctx.fill(); } },
    { who: 'dictor', text: '* О… {p}ой.{p} Нет. {p}Нет-нет-нет. Вы не должны были… {p}вас нет в сценарии.', freeze: true, draw: (t) => { iRoom(t, true); introTv(0, 3, true); bigSpr('nadya_up', 0, 90, 124, 1.6); } },
    { who: 'dictor', text: '* Не трогайте паузу. {p}Пожалуйста. {p}Я только хотел, чтобы они остались живы.', grow: true, draw: (t) => { iRoom(t, true); introTv(0, 3, true); bigSpr('nadya_up', 0, 90, 124, 1.6); } },
    { title: true, draw: () => { ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, 480, 270); } }
];
function introTv(t, n, frozen) {   // экран: Puzzles и WPNZ, субтитры, дубль
    const x = 70, y = 24, T = frozen ? 0 : t;
    ctx.fillStyle = '#1a2a44'; ctx.fillRect(x, y, 120, 84);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, 120, 84); ctx.clip();
    portraitBig('puzzles', 'normal', x + 6, y + 10, 52); portraitBig('wpnz', 'normal', x + 62, y + 18, 52);
    ctx.fillStyle = '#ffb02a'; ctx.beginPath(); ctx.arc(x + 60, y + 72, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#d2343a'; ctx.fillRect(x + 56, y + 68, 3, 3); ctx.fillRect(x + 62, y + 72, 3, 3);   // пицца
    ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x, y + 72, 120, 12); ctx.restore();
    drawCrisp(['— Мы справились.', '— Мы будем жить.'][Math.floor(T * 0.8) % 2], x + 60, y + 82, 11, '#fff', 'center');
    if (frozen) { for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,255,255,${0.1 + (i * 37 % 7) / 20})`; ctx.fillRect(x, y + ((i * 53 + Math.floor(performance.now() / 70) * 17) % 84), 120, 2); } }
    drawCrisp(frozen ? 'ПАУЗА' : 'ДУБЛЬ ' + n, x + 60, y - 10, 12, frozen ? '#ff6a6a' : '#ffe94a', 'center');
}
const introSystem = {
    i: 0, t: 0, vis: 0, hold: 0, lastV: 0,
    start() { gameState.mode = 'INTRO'; this.i = 0; this.t = 0; this.vis = 0; this.hold = 0; audio.playMenuMove(); },
    plain(f) { return (f.text || '').replace(/\{[^}]*\}/g, ''); },
    finish() { gameState.mode = 'OVERWORLD'; switchRoom('stage', 150, 160, true); player.dir = 'down'; startWake(); },
    next() { this.i++; this.t = 0; this.vis = 0; this.lastV = 0; if (this.i >= introFrames.length) this.finish(); else if (introFrames[this.i].freeze) { fx.flash = fx.flashMax = 0.5; audio.playBoom(); } },
    update(dt) {
        const f = introFrames[this.i]; this.t += dt;
        if (keys['KeyZ'] || keys['Enter'] || keys['Backspace'] || keys['Escape']) { this.hold += dt; if (this.hold > 1) { this.finish(); return; } } else this.hold = 0;
        if (f.title) { if (this.t > 3.6) this.finish(); return; }
        const txt = this.plain(f), speed = f.fast ? 60 : 34, was = Math.floor(this.vis); this.vis = Math.min(txt.length, this.vis + dt * speed);
        if (Math.floor(this.vis) > was && Math.floor(this.vis) % 2) audio.playVoice(f.who === 'dictor' ? 'dictor' : f.who === 'nadya' ? 'nadya' : 'narrator', 'normal');
        const done = this.vis >= txt.length;
        if (isConfirm()) { if (!done) this.vis = txt.length; else { audio.playMenuMove(); this.next(); } }
        else if (done && f.fast && this.t > 2.2) this.next();
        if (f.title === undefined && this.i === introFrames.length - 2 && done && this.t > 2.6 + txt.length / 34) this.next();
    },
    draw() {
        const f = introFrames[this.i], T = this.t;
        f.draw(T, f);
        if (f.freeze || f.grow) { ctx.fillStyle = `rgba(255,255,255,${0.04 + 0.05 * Math.sin(T * 30)})`; ctx.fillRect(0, 0, 480, 270); }
        if (f.grow) { const k = Math.min(1, T / 2.2), e = k * k; const w = 120 + (480 - 120) * e, h = 84 + (270 - 84) * e, x = 70 - 70 * e, y = 24 - 24 * e; ctx.fillStyle = `rgba(230,240,255,${0.15 + 0.7 * e})`; ctx.fillRect(x, y, w, h); }
        if (f.stamp && T < 1.4) { ctx.globalAlpha = Math.max(0, 1 - T / 1.4); drawCrisp(f.stamp, 240, 160, 38, '#ffe94a', 'center'); ctx.globalAlpha = 1; }
        if (f.title) { const a = Math.min(1, T / 1.2); ctx.globalAlpha = a; drawCrisp('СЛОМАННЫЙ ЭФИР', 240, 128, 36, '#ff5ca8', 'center'); drawCrisp('вставной эпизод после пилота Calling All Villains', 240, 154, 14, '#9ad8ff', 'center'); ctx.globalAlpha = 1; const fl = Math.max(0, 1 - T / 0.6); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, 480, 270); } return; }
        // текст
        const txt = this.plain(f), shown = txt.slice(0, Math.floor(this.vis)), col = f.who === 'dictor' ? '#9ff4ff' : '#fff', acc = f.who === 'dictor' ? '#8ff0ff' : f.who === 'nadya' ? '#ffb0d0' : '#ff5ca8';
        panel(16, 188, 448, 70, { accent: acc, top: f.who === 'dictor' ? '#082030' : undefined });
        if (f.who) { const nm = f.who === 'dictor' ? 'ДИКТОР' : 'НАДЯ'; ctx.fillStyle = acc; ctx.fillRect(30, 176, 80, 18); ctx.fillStyle = '#0a0618'; ctx.fillRect(32, 178, 76, 14); drawCrisp(nm, 70, 190, 15, acc, 'center'); }
        wrapLines(shown, 416, '16px "VT323", monospace').forEach((l, i) => drawCrisp(l, 32, 214 + i * 17, 16, col));
        if (this.vis >= txt.length && Math.floor(performance.now() / 400) % 2 === 0) { ctx.fillStyle = acc; ctx.fillRect(440, 244, 8, 4); ctx.fillRect(441, 248, 6, 2); }
        if (this.t < 5 && this.i === 0) drawCrisp('Z: дальше. Удерживайте Z: пропустить пролог', 470, 266, 12, '#8a80a8', 'right');
        if (this.hold > 0.1) { ctx.fillStyle = '#ffe94a'; ctx.fillRect(0, 266, Math.round(480 * Math.min(1, this.hold)), 4); }
    }
};
// ---------------------------------------------------------------- пробуждение в Павильоне и огрызок
function startWake() {
    if (F('wakeDone')) return; setF('wakeDone'); player.x = 150; player.y = 160; player.dir = 'down';
    director.run([
        D.ov(1, 0), D.music('stage'), D.wait(0.6),
        D.say([VD('* Технический перерыв. {p}Пожалуйста, оставайтесь на своих местах.'), VD('* Здесь тихо. Здесь безопасно. {p}Здесь никто… никуда не уходит.')]),
        D.ov(0, 1.8), D.wait(0.3), D.emote('player', '?'), D.wait(0.5),
        D.say([
            V('nadya', '* Пол. Холодный, деревянный. {p}Не мой.', 'confused'),
            V('nadya', '* Диван был. Плед был. Чай был.{p} Ничего из этого здесь нет.', 'shock', { pose: 'shiver' }),
            V('nadya', '* Зато есть прожектор. Он на меня смотрит. {p}Очень… профессионально.', 'tense'),
            VD('* Простите. {p}Я не могу вас вписать.', { emote: '...' }),
            V('nadya', '* Кто это сейчас сказал?!', 'shock', { emote: '!', pose: 'bounce' }),
            VD('* Вас нет в сценарии. Я искал. {p}Три раза. Вас нет ни в одной строчке.'),
            V('nadya', '* Меня и в очередь в магазине не вписывают. {p}Привыкла.', 'smirk', { pose: 'nod' }),
            VD('* Это технический перерыв. Всё по плану. Все живы. {p}Никто не плачет. {p}Пожалуйста, ничего не трогайте.'),
            V('nadya', '* «Всё по плану, никто не плачет».{p} Так обычно говорят прямо перед тем, как кто-то заплачет.', 'tired', { pose: 'slump' }),
            NA('* Стрелки или {yellow}WASD{/yellow}: идти. {yellow}Левый Shift{/yellow}: бежать. {yellow}Z{/yellow}: действовать. {yellow}X{/yellow} или правый {yellow}Shift{/yellow}: меню.')
        ])
    ]);
}
const STUB_SCENE = () => {
    setF('stubSeen');
    director.run([
        D.say([NA('* Манекен в костюме шута. Бубенчики обмотаны ватой, чтобы не звенели.'), NA('* Из кармана торчит что-то короткое, толстое и тёплое на вид.')]),
        D.emote('player', '!'),
        D.say([
            V('nadya', '* Карандаш? {p}...Нет. Обломок. {p}Огрызок.', 'confused', { pose: 'lean' }),
            V('nadya', '* Тёплый. Как чья-то рука. {p}И, кажется… {p}он дышит?', 'shock', { pose: 'shiver' }),
            NA('* Огрызок чиркнул по ладони сам. На коже осталась линия. Она не стирается, пока вы не решите.'),
            V('nadya', '* Так. Ладно. Правило потерявшегося: если вещь сама лезет в руку, значит, ей зачем-то нужно в руку.', 'determined'),
            NA('* {yellow}R{/yellow}: открыть блокнот и нарисовать. {yellow}C{/yellow}: достать или убрать предмет. {yellow}V{/yellow}: положить на пол. Рисунки видно в меню, раздел {yellow}РИСУНКИ{/yellow}.'),
            NA('* Нарисованное существует, пока не порвётся, не промокнет и не кончится графит. Живое огрызок не рисует.')
        ]),
        D.flag('hasStub'), D.call(() => { audio.playSaveChime(); toast('Огрызок: R рисовать'); achSafe('stub'); })
    ]);
};
function achSafe(id) { try { achUnlock(id); } catch (e) { } }
// ---------------------------------------------------------------- дверь: ключ
function stageDoorUse(it) {
    const h = drHand(); let key = h && h.cat === 'key' ? h : null;
    if (!key) { const inv = DR().list.filter(d => d.cat === 'key' && d.st === 'inv'); if (inv.length) { key = inv[inv.length - 1]; inkSetState(key, 'hand'); toast('Ключ в руке'); } }
    if (!key) {
        const n = bump('doorNo');
        if (F('hasStub')) { const go = () => needDraw('key', 'нарисуйте ключ', () => stageDoorUse(it)); if (n === 0) dialogueSystem.start([NA('* Замок молчит. Ему нужен ключ.'), V('nadya', '* Ключ… {p}Нарисуем.', 'determined', { pose: 'nod' })], go); else go(); return; }
        dialogueSystem.start(!F('hasStub') ? [NA('* Дверь стоит посреди Павильона, как будто её забыли убрать. Скважина единственная настоящая деталь.'), V('nadya', '* Ручки нет. Ключа нет. Отличный дом.', 'tired')]
            : n % 2 ? [NA('* Замок молчит. Ему нужен ключ.'), V('nadya', '* Ключ… {p}R. Нарисовать его.', 'determined', { pose: 'nod' })]
                : [NA('* Скважина смотрит на вас. Вы смотрите на скважину. Ключа по-прежнему нет.')]);
        return;
    }
    const st = drStat(key.px), many = st.nc >= 3;
    if (h && h !== key) { }
    director.run([
        D.face('up'), { k: 'fly', id: key.id, to: [it.sx + 22, it.sy + 24], dur: 0.55, arc: 12, spin: 1.2 },
        D.call(() => { audio.playTone({ freq: 880, endFreq: 440, type: 'square', duration: 0.08, vol: 0.08 }); }), D.wait(0.25),
        D.call(() => audio.playTone({ freq: 260, endFreq: 200, type: 'triangle', duration: 0.12, vol: 0.09 })), D.wait(0.2),
        D.call(() => { audio.playBoom(); inkSetState(key, 'used'); setF('doorOpen'); gameState.stats.keysUsed = (gameState.stats.keysUsed || 0) + 1; }), D.flash(0.25), D.wait(0.3),
        D.say([many ? V('nadya', '* Разноцветный. {p}Замок обиделся… и открылся.', 'wink', { pose: 'bounce' }) : V('nadya', '* Щёлк. {p}Работает.', 'happy', { pose: 'bounce' }), NA('* Ключ остаётся в замке. Дверь отъехала, как декорация, которая давно хотела пойти погулять.')]),
        D.say([V('nadya', '* Он… правда сработал. {p}Я нарисовала ключ. {p}И он открыл дверь.', 'shock', { pose: 'lean' }), V('nadya', '* Так. Это либо очень хороший сон, либо очень плохой отпуск.', 'tense')]),
        D.call(() => { achSafe('key'); })
    ]);
}
// ---------------------------------------------------------------- Evil Dorms: петля
function startLoop() {
    if (F('loopDone')) return; setF('loopDone');
    const P = (t, e, x) => V('puzzles', t, e || 'normal', x), W = (t, e, x) => V('wpnz', t, e || 'normal', x), N = (t, e, x) => V('nadya', t, e || 'normal', x);
    director.run([
        D.room('dorms', 52, 178, 'right'), D.music('dorms'), D.letter(true), D.title('Evil Dorms (декорации)'), D.look(240, 170), D.wait(0.5),
        D.say([NA('* Комната из пилота. Вернее, её копия на картонных стенах: торец декорации светится досками прямо справа.'), NA('* За стеной глухо бубнят два голоса. Спорят, чья очередь резать пиццу. Спор идёт по кругу, слово в слово.')]),
        D.move('player', 190, 196, { spd: 80, face: 'right' }), D.zoom(1.5, 240, 172, 0.8), D.wait(0.3),
        D.title('ДУБЛЬ 1'),
        D.say([P('* Мы справились! {p}Ты слышишь? Мы живы! {p}Мы будем жить!', 'happy', { pose: 'bounce', put: { R: 'puzzles', C: 'wpnz' } }), W('* Да, мистер Пазлс. {p}Давайте поедим. Пицца, кажется, настоящая.', 'normal', { pose: 'nod' })]),
        D.cut(0.8, 'ПРОПУЩЕНО'), D.title('ДУБЛЬ 2'),
        D.say([P('* Мы справились! Ты слышишь? Мы живы! Мы будем жить!', 'happy', { pose: 'bounce', slow: false, put: { R: 'puzzles', C: 'wpnz' }, emoteFor: { nadya: '?' } }), W('* Да, мистер Пазлс. Давайте поедим. Пицца, кажется, настоящая.', 'normal', { pose: 'nod' })]),
        D.cut(0.6, 'ПРОПУЩЕНО'), D.title('ДУБЛЬ 3'),
        D.say([P('* Мы справились... {p}мы будем жить... {p}мы будем... {p}мы...', 'glitch', { pose: 'shiver', put: { R: 'puzzles', C: 'wpnz' } }), W('* Да, мистер Пазлс.', 'normal', { pose: 'nod' }), W('* Да, мистер Пазлс.', 'tense', { pose: 'shiver' })]),
        D.shake(0.3),
        D.say([N('* Вы повторяетесь.', 'determined', { put: { L: 'nadya' }, pose: 'lean' })]),
        D.say([P('* ...Что?', 'confused', { pose: 'turn', put: { L: 'nadya' } }), W('* Простите, мисс. Вы, должно быть, что-то перепутали.', 'normal', { pose: 'back', react: { puzzles: 'confused' } }),
            P('* Нет. {p}Подожди. {p}Она сказала «повторяетесь». Это значит, что я {yellow}слышу{/yellow} то, что слышу. {p}Не только говорю.', 'tense', { pose: 'lean' }),
            P('* У меня в голове словно ножницами. {p}Вжик. {p}Вжик. {p}Кусок вырезан, края склеены. {p}Ты… ты слышишь этот звук?', 'glitch', { pose: 'shiver', emote: '...' })]),
        D.branch(N('* ...Я слышу. {p}Что здесь происходит?', 'scared', { put: { L: 'nadya' } }), [
            { label: 'Вы давно знакомы?', cmds: [D.say([
                W('* Мы… коллеги, мисс.', 'normal', { pose: 'back' }), P('* Коллеги. {p}Конечно. {p}Коллеги.', 'sad', { pose: 'slump', emote: '...' }),
                P('* Раньше ты не говорил «мистер». {p}Раньше ты вообще много чего говорил.', 'sad', { pose: 'lean' }), W('* ...Я не уверен, что понимаю.', 'tense', { pose: 'shiver' })])] },
            { label: 'Вы это уже говорили.', cmds: [D.say([
                W('* Мы… говорили?', 'confused', { pose: 'nod' }), W('* Я что-то делал. {p}Очень долго. {p}Я не бросил… {p}что?', 'tense', { pose: 'shiver', emote: '?' }),
                P('* Не бросил. {p}Дальше.', 'happy', { pose: 'lean', emote: '!' }), W('* Простите. {p}Мне показалось, что я хотел сказать что-то важное. {p}Оно ушло.', 'sad', { pose: 'slump' })])] }
        ]),
        D.say([NA('* Карман теплеет. Огрызок светится сквозь ткань, и ножницы в голове у Mr. Puzzles на секунду замолкают.'),
            P('* Стой! {p}Не молчи. {p}Когда ты говоришь, там тихо. {p}Скажи что-нибудь!', 'shock', { pose: 'lean', emote: '!', react: { nadya: 'shock' } })]),
        D.branch(N('* ...', 'tense', { put: { L: 'nadya' } }), [
            { label: 'Я Надя. Я не из вашего сценария.', cmds: [D.say([P('* Надя. {p}Надя! {p}Ты… настоящая? {p}Запишите кто-нибудь, ПОЖАЛУЙСТА, как её зовут!', 'happy', { pose: 'bounce' })])] },
            { label: 'Я пришла с мыслями о пицце.', cmds: [D.say([P('* О ПИЦЦЕ. {p}Ха! {p}Нормально. Нормально, потому что ты сказала это своим голосом.', 'laugh', { pose: 'bounce' }), W('* Пицца здесь действительно теплее, чем должна быть.', 'confused', { pose: 'nod' })])] }
        ]),
        D.shake(0.4), D.ov(0.5, 0.3, '#06121a'),
        D.say([VD('* Пожалуйста. {p}Не надо.', { emote: '...' }), VD('* Я только… {p}я сделал так, чтобы никто больше не умирал.'),
            N('* Они по кругу едят одну и ту же пиццу.', 'sad', { put: { L: 'nadya' }, pose: 'slump' }), VD('* Зато она тёплая.'),
            P('* Он не злой. {p}Он просто… {p}', 'sad', { pose: 'lean', put: { R: 'puzzles' } })]),
        D.cut(1.2, 'ПРОПУЩЕНО'), D.ov(0, 0.6),
        D.call(() => { achSafe('loop'); setF('crack1'); }), D.zoom(1, undefined, undefined, 0.8), D.letter(false), D.look(),
        D.say([VD('* Технический перерыв. {p}Пять секунд.{p} Пожалуйста, не двигайтесь.'), N('* Нет. {p}Я двигаюсь. {p}Я как раз только начала.', 'determined', { put: { L: 'nadya' }, pose: 'lean' })]),
        D.say([NA('* Мир на секунду дрогнул. Где-то в картонной стене тонко хрустнуло, как лёд.'), NA('* Это ещё не свобода. {p}Это первая {yellow}трещина{/yellow}. {p}Петля держится, но уже не так ровно.'),
            VD('* ...Это ничего. {p}Заделаю. {p}Они всегда заделываются.')]),
        D.call(() => { setF('sliceEnd'); }), D.music('dorms')
    ], () => startDrone());
}
// ---------------------------------------------------------------- подарки
function giftTo(who, it, d) {
    const rich = d.n >= 140 || d.nc >= 3, P = (t, e, x) => V('puzzles', t, e || 'normal', x), W = (t, e, x) => V('wpnz', t, e || 'normal', x), N = (t, e, x) => V('nadya', t, e || 'normal', x);
    const spot = who === 'puzzles' ? { x: it.x - 22, y: it.by + 2 } : { x: it.x + 26, y: it.by + 2 }, flag = it.gift.flag;
    const L = who === 'puzzles' ? (rich
        ? [P('* ЭТО… {p}ТЫ САМА?! {p}Тут БАНТ! {p}Нарисованный БАНТ!', 'shock', { pose: 'bounce', emote: '!' }), P('* Слушай, у меня сейчас в голове тишина. {p}Первый раз за сутки. {p}Спасибо.', 'happy', { pose: 'lean' }), N('* Я просто… рисовала, как умею.', 'smirk')]
        : [P('* Подарок! {p}Простой, ровный, без лишнего. {p}Я растроган. Честно.', 'happy', { pose: 'nod' }), N('* Он простой. Я не художница.', 'tired'), P('* Зато он настоящий. {p}Мне сейчас этого достаточно.', 'normal', { pose: 'lean' })])
        : [W('* Благодарю, мисс. {p}Я не уверен, что мне полагается принимать подарки.', 'normal', { pose: 'back' }), W('* Коробка… {p}Простите. Мне показалось, что я где-то держал такую. {p}Или искал.', 'tense', { pose: 'shiver', emote: '...' }),
            N('* Искал?', 'confused', { pose: 'lean' }), W('* Нет. {p}Нет. Мне это, кажется, приснилось. {p}Хотя я не сплю.', 'sad', { pose: 'slump' })];
    director.run([D.face(Math.abs(it.x - player.x) > 20 ? (it.x > player.x ? 'right' : 'left') : 'up'), { k: 'fly', id: d.id, to: [it.sx + 12, it.sy + 40], dur: 0.6, arc: 26, spin: 0.7 },
        D.call(() => { d.room = gameState.currentRoom; d.x = spot.x; d.y = spot.y; inkSetState(d, 'given'); setF(flag); setF('gifted'); achSafe('gift'); audio.playSaveChime(); }), D.say(L)]);
}
// ---------------------------------------------------------------- взаимодействия
Object.assign(INTERACT, {
    jester: () => { if (!F('stubSeen')) STUB_SCENE(); else say('jester', [[NA('* Манекен молчит. Карман пустой, вата в бубенчиках на месте.')]], [NA('* Шут стоит с видом человека, который всё знал и никому не сказал.'), NA('* Вы поправили манекену воротник. Он не поблагодарил.')]); },
    stage_door: () => { director.run([D.call(() => audio.playPickup()), D.room('dorms', 52, 178, 'right')], () => { if (!F('loopDone')) startLoop(); }); },
    stage_tv: () => say('stage_tv', [[NA('* Стена телевизоров показывает один и тот же кадр: пустой Павильон. Вас в нём нет.')]], [NA('* На одном из экранов мелькнула тень в костюме шута. Она отвернулась.')]),
    stage_cam: () => say('stage_cam', [[NA('* Камера смотрит на вас. Красный огонёк горит. Либо она снимает, либо заряжается.')]], [NA('* Камера повернулась на пару градусов. Вежливо.')]),
    stage_spot: () => say('stage_spot', [[NA('* Прожектор. Тёплый, как забытая чашка чая.')]], [NA('* Прожектор моргнул. Видимо, это был комплимент.')]),
    stage_crate1: () => say('stage_crate1', [[NA('* Ящик с ярлыком «ХРУПКОЕ. КОРОНЫ». На ярлыке нарисована корона. Внутри что-то тихо звякает.')]], [NA('* Вы приложили ухо к ящику. Короны спят.')]),
    stage_crate2: () => say('stage_crate2', [[NA('* Ящик. На боку мелом: «Не садиться», и красный крест сверху. Кто-то всё равно сидел.')]], [NA('* Здесь написано «Не садиться». Вы вежливо не садитесь.')]),
    stage_lamp: () => say('stage_lamp', [[NA('* Лампа-торшер. Она не включена в розетку, но светится. Это не вопрос, а факт.')]], [NA('* Лампа светит и в этом смысле ничем не хуже людей.')]),
    stage_speaker: () => say('stage_speaker', [[NA('* Динамик. Из него тихо идёт ровное «ш-ш-ш». Как море, когда оно хочет, чтобы вы замолчали.')]], [NA('* Динамик на секунду сказал «ДУБЛЬ». Потом смутился.')]),
    dorm_radio: () => say('dorm_radio', [[NA('* Динамик хрипит двумя голосами: «Моя очередь резать!» {p}«Нет, моя!» Это уже, кажется, в пятый раз за час.')]], [NA('* Голоса в динамике в тысячный раз делят пиццу. Нож на столе, кстати, лежит ровно там же.'), NA('* За стеной тихо хлопнуло. Голоса замолчали, а потом начали сначала.')]),
    dorm_table: () => say('dorm_table', [[NA('* Стол накрыт на двоих. Пицца дымится. Пар идёт ровно, как из нарисованной.'), V('nadya', '* Горячая. {p}Она всё время горячая. {p}Ей остыть не дают.', 'tense')]], [NA('* Пицца по-прежнему горячая. Она не остывала с самого пилота.'), NA('* Вы тронули край тарелки. Тёплая. Вы убрали руку. Тёплая вам не нравится.')]),
    dorm_lamp: () => say('dorm_lamp', [[NA('* Торшер с жёлтым абажуром. Он горит, хотя шнур уходит в картонную стену.')]], [NA('* Вы постучали по лампе. Она ответила глухим «дерево».')]),
    star_stage: () => starInteract('star_stage'), star_dorms: () => starInteract('star_dorms'),
    puzzles_d: () => say('puzzles_d', [
        [V('puzzles', '* Ты ещё здесь! Прекрасно! У нас как раз… {p}…подожди. {p}Что у нас? Сейчас вспомню. {p}Пицца. {p}Точно. Пицца.', 'confused', { pose: 'lean' })],
        [V('puzzles', '* Знаешь, странное чувство. {p}Как будто я только что говорил. А потом бац, и снова начало реплики.', 'tense', { pose: 'shiver' })]],
        [[V('puzzles', '* Если слышишь вжик, это не я. {p}Ну, то есть… {p}это я, но не по своей вине.', 'confused', { pose: 'nod' })], [V('puzzles', '* Когда ты рядом, тишина какая-то… {p}ровная. Приятная. {p}Не уходи далеко.', 'happy', { pose: 'lean' })], [V('puzzles', '* Знаешь, что страшнее всего? {p}Не то, что я забываю. {p}А то, что мне от этого {yellow}спокойно{/yellow}.', 'sad', { pose: 'slump' })]]),
    wpnz_d: () => say('wpnz_d', [
        [V('wpnz', '* Мисс. {p}Чем могу помочь?', 'normal', { pose: 'back' })],
        [V('wpnz', '* Мистер Пазлс сегодня необычайно эмоционален. {p}Я не уверен, как себя вести.', 'confused', { pose: 'nod' })]],
        [[V('wpnz', '* Мне сказали, что всё в порядке. {p}Я не помню, кто сказал.', 'tense', { pose: 'shiver' })], [V('wpnz', '* Хочется что-то сделать. {p}Куда-то пойти. {p}Но я не помню куда.', 'sad', { pose: 'slump' })], [V('wpnz', '* Простите. {p}Мне кажется, вы единственная здесь, кто смотрит мимо повторов.', 'normal', { pose: 'lean' })]])
});
// ---------------------------------------------------------------- подсказки, старт, стартовый сброс
goalHint = function () {
    if (TEST_MODE) return 'проверять механики в тестовых комнатах';
    if (!F('hasStub')) return 'осмотреться в Павильоне. На манекене шута что-то торчит из кармана';
    if (!F('doorOpen')) return 'нарисовать ключ (R, тип «Ключ»), взять в руку и открыть дверь у правой стены';
    if (!F('loopDone')) return 'поговорить с героями в Evil Dorms';
    return 'вертикальный срез закончен: можно подарить рисунок героям, сохраниться у звезды или вернуться в Павильон';
};
storyWatch = function () { };
cutsceneSystem.startIntro = function () { if (TEST_MODE) { _oldIntro.call(this); return; } introSystem.start(); };
(function () {
    const _r = restartGame; restartGame = function () {
        player.sit = null; vnClear();
        _r();
        if (TEST_MODE) { setF('hasStub'); return; }
        gameState.currentRoom = 'stage'; switchRoom('stage', 150, 160, true); player.dir = 'down'; if (director.active) director.end();
    };
    const _sn = titleSystem.startNew; titleSystem.startNew = function () { if (!this._t) TEST_MODE = false; this._t = false; _sn.call(this); };
    const _tu = titleSystem.update; titleSystem.update = function (dt) {
        if (this.screen === 'main' && justPressed['KeyT']) { TEST_MODE = true; this._t = true; this.startNew(); return; }
        return _tu.call(this, dt);
    };
    const _ld = loadSlot; loadSlot = function (i) { const s = readSlot(i); TEST_MODE = !!(s && s.test); vnClear(); const r = _ld(i); return r; };
    const _sn2 = snapshot; snapshot = function () { const s = _sn2(); s.test = TEST_MODE; return s; };
    // «загрузка файла» должна совпадать со сценой: подсказка про цель берётся из goalHint
})();
// ---------------------------------------------------------------- шаги в сторону: незавершённая загрузка в Павильоне
(function () {
    const _uo = updateOverworld; updateOverworld = function (dt) {
        if (!TEST_MODE && !cutsceneSystem.active && gameState.mode === 'OVERWORLD') {
            if (gameState.currentRoom === 'stage' && !F('wakeDone')) startWake();
        }
        _uo(dt);
    };
})();
