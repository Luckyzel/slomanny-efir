/**
 * ============================================================================
 * SMG4 x UNDERTALE — ПРИКЛЮЧЕНИЕ НАДИ  (480x270, 9 комнат)
 * Графика (спрайты, фоны) встроена в файл как PNG data-URI.
 * Подпись на финальном экране можно поменять в константе GIFT_FROM ниже.
 * ============================================================================
 */
const GIFT_FROM = 'С любовью, Жора';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const muteBtn = document.getElementById('muteBtn');
const crtBtn = document.getElementById('crtBtn');
const crtOverlay = document.getElementById('crtOverlay');
const roomIndicator = document.getElementById('roomIndicator');
ctx.scale(2, 2); ctx.imageSmoothingEnabled = false;   // внутренний холст 960x540, логические координаты 480x270

const V_WIDTH = 480;
const V_HEIGHT = 270;
const SAVE_STORAGE_KEY = 'smg4_nadya_rpg_save_v2';

// ----------------------------------------------------------------------------
// 1. ЗВУК
// ----------------------------------------------------------------------------
const MOOD_PITCH = { sad: 0.86, tired: 0.82, scared: 1.18, tense: 0.95, angry: 0.78, happy: 1.1, shock: 1.15, confused: 1.05, hurt: 0.9, dim: 0.85 };
const VOICE2 = { meggy: [470, 40, 'triangle', 0.04, 0.065], luigi: [300, 20, 'sine', 0.06, 0.075], bob: [230, 90, 'square', 0.04, 0.06], fishy: [620, 60, 'sine', 0.05, 0.07],
    tari: [720, 120, 'triangle', 0.035, 0.06], saiko: [150, 20, 'sawtooth', 0.05, 0.05], toomp: [880, 160, 'square', 0.03, 0.05], smg4: [380, 60, 'square', 0.04, 0.06] };
const SETTINGS_KEY = 'smg4_nadya_settings';
const settings = Object.assign({ music: 0.8, sfx: 0.8, autorun: false, full: false }, (() => { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch (_) { return {}; } })());
settings.full = false;
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) { } }
class RetroAudio {
    constructor() { this.ctx = null; this.muted = false; this.pitch = 1; }
    init() {
        if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; this.ctx = new A(); }
        if (this.ctx.state === 'suspended') this.ctx.resume();
    }
    toggleMute() { this.muted = !this.muted; muteBtn.textContent = this.muted ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ'; }
    playTone({ freq = 440, endFreq = null, type = 'square', duration = 0.06, vol = 0.08 }) {
        if (this.muted) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        freq *= this.pitch; if (endFreq !== null) endFreq *= this.pitch;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        gain.gain.setValueAtTime(Math.max(0.0002, vol * settings.sfx), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + duration);
    }
    playVoice(v, mood) {
        if (this.muted) return;
        const p0 = this.pitch; this.pitch *= (MOOD_PITCH[mood] || 1); try { this._voice(v); } finally { this.pitch = p0; }
    }
    _voice(v) {
        const r = Math.random();
        if (v === 'puzzles') {
            this.playTone({ freq: 270 + (r * 70 - 20), type: 'square', duration: 0.04, vol: 0.06 });
            if (Math.random() < 0.3) this.playTone({ freq: 1400 + Math.random() * 600, type: 'sawtooth', duration: 0.02, vol: 0.025 });
        } else if (v === 'wpnz') {
            this.playTone({ freq: 98 + (r * 14 - 7), type: 'sawtooth', duration: 0.055, vol: 0.07 });
        } else if (v === 'nadya') {
            this.playTone({ freq: 540 + (r * 24 - 12), type: 'triangle', duration: 0.038, vol: 0.065 });
        } else if (v === 'buffer') {
            this.playTone({ freq: 700 + r * 160, type: 'sine', duration: 0.05, vol: 0.07 });
        } else if (v === 'chef') {
            this.playTone({ freq: 150 + r * 40, type: 'square', duration: 0.05, vol: 0.07 });
        } else if (v === 'djbug') {
            this.playTone({ freq: 380 + r * 260, type: 'sawtooth', duration: 0.035, vol: 0.05 });
        } else if (v === 'aunt') {
            this.playTone({ freq: 330 + r * 30, type: 'triangle', duration: 0.06, vol: 0.07 });
        } else if (v === 'claper') {
            this.playTone({ freq: 210 + r * 120, type: 'square', duration: 0.03, vol: 0.075 });
        } else if (VOICE2[v]) {
            const q = VOICE2[v]; this.playTone({ freq: q[0] + r * q[1], type: q[2], duration: q[3], vol: q[4] });
        } else {
            this.playTone({ freq: 410 + (r * 18 - 9), type: 'triangle', duration: 0.035, vol: 0.055 });
        }
    }
    playMenuMove() { this.playTone({ freq: 520, type: 'square', duration: 0.035, vol: 0.055 }); }
    playMenuConfirm() { this.playTone({ freq: 660, endFreq: 990, type: 'square', duration: 0.085, vol: 0.075 }); }
    playSaveChime() { [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => setTimeout(() => this.playTone({ freq: n, type: 'triangle', duration: 0.12, vol: 0.085 }), i * 65)); }
    playExclamation() { this.playTone({ freq: 780, endFreq: 1180, type: 'square', duration: 0.09, vol: 0.09 }); }
    playEncounterStart() { [330, 495, 330, 660].forEach((f, i) => setTimeout(() => this.playTone({ freq: f, type: 'square', duration: 0.065, vol: 0.085 }), i * 60)); }
    playHurt() { this.playTone({ freq: 185, endFreq: 52, type: 'sawtooth', duration: 0.22, vol: 0.14 }); }
    playShatter() { this.playTone({ freq: 240, endFreq: 40, type: 'sawtooth', duration: 0.45, vol: 0.15 }); }
    playVictory() { [440, 554.37, 659.25, 880].forEach((n, i) => setTimeout(() => this.playTone({ freq: n, type: 'square', duration: 0.13, vol: 0.08 }), i * 90)); }
    playPickup() { [660, 880, 1320].forEach((n, i) => setTimeout(() => this.playTone({ freq: n, type: 'square', duration: 0.07, vol: 0.07 }), i * 55)); }
    playBump() { this.playTone({ freq: 90, endFreq: 60, type: 'square', duration: 0.05, vol: 0.05 }); }
    playNote(i) { this.playTone({ freq: [330, 440, 587][i], type: 'square', duration: 0.28, vol: 0.09 }); }
    playBoom() { this.playTone({ freq: 120, endFreq: 40, type: 'sawtooth', duration: 0.3, vol: 0.12 }); }
    playFirework() { this.playTone({ freq: 900, endFreq: 200, type: 'sawtooth', duration: 0.35, vol: 0.06 }); }
}
const audio = new RetroAudio();
muteBtn.addEventListener('click', () => { audio.toggleMute(); muteBtn.blur(); });
crtBtn.addEventListener('click', () => {
    const on = crtOverlay.classList.toggle('active');
    crtBtn.textContent = on ? 'CRT: ВКЛ' : 'CRT: ВЫКЛ';
    crtBtn.blur();
});

// ----------------------------------------------------------------------------
// 2. ВВОД
// ----------------------------------------------------------------------------
const keys = {};
const justPressed = {};
let lastInputTime = performance.now();
window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    audio.init();
    lastInputTime = performance.now();
    if (!keys[e.code]) justPressed[e.code] = true;
    keys[e.code] = true;
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
document.querySelectorAll('.t-btn').forEach(btn => {
    const code = btn.dataset.key;
    const press = (e) => { e.preventDefault(); audio.init(); lastInputTime = performance.now(); if (!keys[code]) justPressed[code] = true; keys[code] = true; btn.classList.add('pressed'); };
    const release = (e) => { e.preventDefault(); keys[code] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
});
const isConfirm = () => justPressed['KeyZ'] || justPressed['Enter'] || justPressed['Space'];
const isCancel = () => justPressed['KeyX'] || justPressed['ShiftLeft'] || justPressed['ShiftRight'];
const clearJust = () => { for (const k in justPressed) justPressed[k] = false; };

// ----------------------------------------------------------------------------
// 3. ГРАФИКА: атлас спрайтов, фоны комнат
// ----------------------------------------------------------------------------
const ATLAS_IMG = new Image();
ATLAS_IMG.src = ASSET_URIS.atlas;
const BG_IMG = {};
for (const k in ASSET_URIS.bgs) { const im = new Image(); im.src = ASSET_URIS.bgs[k]; BG_IMG[k] = im; }
const imgOk = (im) => im && im.complete && im.naturalWidth > 0;

function drawSpr(name, frame, x, y) {
    const m = GAME_DATA.atlas[name];
    if (!m || !imgOk(ATLAS_IMG)) return;
    const f = m.f[Math.min(frame, m.n - 1)];
    ctx.drawImage(ATLAS_IMG, f[0], f[1], m.sw || m.w, m.sh || m.h, Math.round(x), Math.round(y), m.w, m.h);
}
// Надя на карте во время её реплик: поза-спрайт по настроению
const NADYA_POSE = { shock: 'scared', hurt: 'scared', scared: 'scared', sad: 'tired', tired: 'tired', confused: 'shrug', tense: 'glasses',
    determined: 'explain', smirk: 'explain', happy: 'peace', laugh: 'peace', wink: 'peace', love: 'heart', read: 'book' };
function sprSize(name) { const m = GAME_DATA.atlas[name]; return m ? { w: m.w, h: m.h } : { w: 16, h: 16 }; }

const SPEAKER_VOICE = { puzzles: 'puzzles', wpnz: 'wpnz', nadya: 'nadya', buffer: 'buffer', chef: 'chef', djbug: 'djbug', aunt: 'aunt', claper: 'claper',
    meggy: 'meggy', luigi: 'luigi', bob: 'bob', fishy: 'fishy', tari: 'tari', saiko: 'saiko', toomp: 'toomp', smg4: 'smg4' };

// Выражения: base — кадр портрета (первый существующий), poses — позы-эффекты (наклон, просадка, дрожь, подскок, тусклость)
const EXPR = {
    normal:     { base: ['normal'] },
    happy:      { base: ['happy', 'normal'], hop: 1.2, tilt: 0.04 },
    shock:      { base: ['shock', 'alt', 'normal'], dy: -2, sy: 1.06, shake: 0.6 },
    determined: { base: ['determined', 'angry', 'normal'], dy: 1, tilt: -0.02 },
    angry:      { base: ['angry', 'alt', 'determined', 'normal'], shake: 1.4, tint: 'rgba(255,40,40,0.14)' },
    sad:        { base: ['sad', 'normal'], dy: 3, sy: 0.95, tilt: -0.05, dim: 0.22 },
    tired:      { base: ['tired', 'normal'], dy: 3, sy: 0.93, tilt: 0.06, dim: 0.14, slow: 1 },
    confused:   { base: ['confused', 'shock', 'normal'], tilt: 0.12 },
    tense:      { base: ['tense', 'determined', 'normal'], dy: 1, shake: 0.35, dim: 0.08 },
    scared:     { base: ['scared', 'shock', 'normal'], dy: 1, shake: 1.0, dim: 0.12, tint: 'rgba(120,160,255,0.10)' },
    hurt:       { base: ['hurt', 'alt', 'shock', 'normal'], dx: -3, tilt: -0.1, shake: 1.2, tint: 'rgba(255,255,255,0.18)' },
    glitch:     { base: ['glitch', 'alt', 'normal'] },
    dim:        { base: ['normal'], dim: 0.35, dy: 2 },
    smirk:      { base: ['smirk', 'happy', 'normal'], tilt: 0.03 },
    laugh:      { base: ['laugh', 'happy', 'normal'], hop: 1.5, tilt: 0.04 },
    wink:       { base: ['wink', 'happy', 'normal'], tilt: -0.03 },
    love:       { base: ['happy', 'normal'], hop: 0.8 },
    read:       { base: ['normal'] }
};
const EXPR_ALIAS = { shout: 'angry', alt: 'confused' };
function drawPortrait(x, y, size, speaker, expr, opts) {
    const g = (opts && opts.c) || ctx, A = GAME_DATA.atlas, now = performance.now();
    g.fillStyle = '#000000'; g.fillRect(x, y, size, size);
    let e = EXPR[expr] ? expr : (EXPR_ALIAS[expr] || 'normal');
    const E = EXPR[e];
    let key = null;
    for (const b of E.base) { if (A['p_' + speaker + '_' + b]) { key = 'p_' + speaker + '_' + b; break; } }
    if (!key) key = 'p_' + speaker + '_normal';
    const m = A[key];
    if (!m || !imgOk(ATLAS_IMG)) return;
    const f = m.f[0];
    let dx = E.dx || 0, dy = E.dy || 0, rot = E.tilt || 0, sy = E.sy || 1;
    if (opts && opts.talk) dy += Math.floor(now / 110) % 2;
    if (E.hop) dy -= Math.abs(Math.sin(now / 160)) * E.hop * 2;
    if (E.shake) dx += Math.round(Math.sin(now / 28) * E.shake);
    if (E.slow) dy += Math.sin(now / 700) * 1.2;
    g.save(); g.beginPath(); g.rect(x, y, size, size); g.clip();
    g.translate(x + size / 2 + dx, y + size / 2 + dy); g.rotate(rot); g.scale(1, sy);
    if (e === 'glitch' && (speaker === 'puzzles' || speaker === 'wpnz')) {
        const seed = Math.floor(now / 80);
        for (let s = 0; s < size; s += 4) {
            const rnd = Math.sin(seed * 12.9898 + s * 78.233) * 43758.5453, off = Math.round(((rnd - Math.floor(rnd)) - 0.5) * 6);
            g.drawImage(ATLAS_IMG, f[0], f[1] + s * m.h / size, m.w, 4 * m.h / size, -size / 2 + off, -size / 2 + s, size, 4);
        }
    } else g.drawImage(ATLAS_IMG, f[0], f[1], m.w, m.h, -size / 2, -size / 2, size, size);
    g.restore();
    if (E.tint) { g.fillStyle = E.tint; g.fillRect(x, y, size, size); }
    if (E.dim || (opts && opts.dark)) { g.fillStyle = 'rgba(0,0,0,' + ((E.dim || 0) + ((opts && opts.dark) ? 0.18 : 0)) + ')'; g.fillRect(x, y, size, size); }
}

function drawPixelHeart(x, y, size = 10, color = '#ff2a2a') {
    const map = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'];
    const px = Math.max(1, Math.round(size / 8));
    ctx.fillStyle = color;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (map[r][c] === '1') ctx.fillRect(Math.round(x) + c * px, Math.round(y) + r * px, px, px);
}

// ----------------------------------------------------------------------------
// 4. СОСТОЯНИЕ, РЕАКЦИИ, СОХРАНЕНИЯ
// ----------------------------------------------------------------------------
const ROOM_NAMES = {
    studio: 'PUZZLEVISION - Студия', prison: 'PrisonVision - Коридор', dinner: 'Showgrounds - Обеденный зал',
    pantry: 'Кладовка Шефа', booth: 'Будка звукорежиссёра', propsroom: 'Реквизиторская', storage: 'Склад деталей', office: 'Кабинет эфира', upper: 'Второй этаж', blank9: 'Свободная комната 9', blank10: 'Свободная комната 10',
    hall: 'Вестибюль', kitchen: 'Кухня Шефа Гриль', radio: 'Радиорубка 104', archive: 'Архив кассет',
    backstage: 'Закулисье', control: 'Пультовая', secret: 'Тайный балкон',
    blank1: 'Свободная комната 1', blank2: 'Свободная комната 2', blank3: 'Свободная комната 3', blank4: 'Свободная комната 4', blank5: 'Свободная комната 5', blank6: 'Свободная комната 6', blank7: 'Свободная комната 7', blank8: 'Свободная комната 8',
    lounge: 'Комната отдыха участников', gameshow: 'Студия «Колесо Фортуны»', workshop: 'Мастерская багов', static: 'Статик-пустошь'
};

function freshState() {
    return {
        mode: 'OVERWORLD', currentRoom: 'hall', hp: 20, maxHp: 20, lv: 1, exp: 0, name: 'Надя',
        playTimeSeconds: 0, savedCount: 0,
        flags: {}, counts: {}, items: { pizza: 1 },
        parts: { button: false, antenna: false, batteries: false },
        ing: { salt: false, tomato: false, bread: false },
        stats: { deaths: 0, kills: 0, fights: 0, mercies: 0, steps: 0, pizzaEaten: 0, bumps: 0, lastDeathBy: '' },
        visited: {}
    };
}
const gameState = freshState();
gameState.lastSave = null;

const player = { x: 96, y: 136, w: 24, h: 32, speed: 105, dir: 'down', walkTimer: 0 };

const F = (k) => !!gameState.flags[k];
const setF = (k, v = true) => { gameState.flags[k] = v; };
const bump = (id) => { const n = gameState.counts[id] || 0; gameState.counts[id] = n + 1; return n; };
const countOf = (id) => gameState.counts[id] || 0;
const lastPick = {};
function pick(arr, key) {
    if (arr.length === 1) return arr[0];
    let i = Math.floor(Math.random() * arr.length);
    if (key !== undefined && i === lastPick[key]) i = (i + 1) % arr.length;
    if (key !== undefined) lastPick[key] = i;
    return arr[i];
}
function partsCount() { const p = gameState.parts; return (p.button ? 1 : 0) + (p.antenna ? 1 : 0) + (p.batteries ? 1 : 0); }

function formatPlayTime(t) {
    const s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    const p = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`;
}

function snapshot() {
    return JSON.parse(JSON.stringify({
        lv: gameState.lv, exp: gameState.exp, maxHp: gameState.maxHp,
        room: gameState.currentRoom, x: Math.round(player.x), y: Math.round(player.y),
        playTimeSeconds: gameState.playTimeSeconds, savedCount: gameState.savedCount,
        flags: gameState.flags, counts: gameState.counts, items: gameState.items,
        parts: gameState.parts, ing: gameState.ing, stats: gameState.stats, visited: gameState.visited
    }));
}
function applySnapshot(s) {
    gameState.flags = s.flags || {}; gameState.counts = s.counts || {};
    gameState.items = s.items || { pizza: 1 };
    gameState.parts = s.parts || { button: false, antenna: false, batteries: false };
    gameState.ing = s.ing || { salt: false, tomato: false, bread: false };
    gameState.stats = Object.assign(freshState().stats, s.stats || {});
    gameState.visited = s.visited || {};
    gameState.lv = s.lv || 1; gameState.exp = s.exp || 0; gameState.maxHp = s.maxHp || 20; gameState.hp = gameState.maxHp;
    gameState.savedCount = s.savedCount || 0;
    gameState.playTimeSeconds = s.playTimeSeconds || 0;
}
function loadSavedProgressFromStorage() {
    try {
        const raw = localStorage.getItem(SAVE_STORAGE_KEY);
        if (!raw) return false;
        const p = JSON.parse(raw);
        if (p && GAME_DATA.rooms[p.room]) { gameState.lastSave = p; return true; }
    } catch (_) { /* песочница без localStorage */ }
    return false;
}
function persistSave(slot) { saveToSlot(slot || gameState.slot || 1); }
function resetProgress() {
    const keep = gameState.stats.deaths;
    const f = freshState();
    gameState.flags = f.flags; gameState.counts = f.counts; gameState.items = f.items;
    gameState.parts = f.parts; gameState.ing = f.ing; gameState.stats = f.stats; gameState.visited = {};
    gameState.stats.deaths = keep;
    gameState.lv = 1; gameState.exp = 0; gameState.maxHp = 20; gameState.hp = 20;
}

function restartGame() {
    const f = freshState();
    gameState.flags = f.flags; gameState.counts = f.counts; gameState.items = f.items; gameState.parts = f.parts;
    gameState.ing = f.ing; gameState.stats = f.stats; gameState.visited = {}; gameState.lv = 1; gameState.exp = 0;
    gameState.maxHp = 20; gameState.hp = 20; gameState.savedCount = 0; gameState.playTimeSeconds = 0; gameState.lastSave = null;
    if (typeof extraReset === 'function') extraReset();
    player.x = 230; player.y = 176; player.dir = 'up';
    dialogueSystem.queue = []; cutsceneSystem.active = false;
    audio.pitch = 1; gameState.mode = 'OVERWORLD';
    switchRoom('hall', 230, 176, true);
    cutsceneSystem.startIntro();
}

// ----------------------------------------------------------------------------
// 5. КОМНАТЫ: стены, выходы, предметы
// ----------------------------------------------------------------------------
const FX0 = 44, FY0 = 64, FX1 = 436, FY1 = 228;
const PUSH = { L: [24, 0], R: [-24, 0], T: [0, 24], B: [0, -24] };

// У каждой комнаты свой размер: room.geo = {W, H, dx (левый край проёма T/B), dy (верхний край проёма L/R)}
function exitRect(room, d) {
    const g = room.geo;
    return { L: { x: 18, y: g.dy + 4, w: 16, h: 52 }, R: { x: g.W - 34, y: g.dy + 4, w: 16, h: 52 },
        T: { x: g.dx + 4, y: 24, w: 40, h: 22 }, B: { x: g.dx + 4, y: g.H - 32, w: 40, h: 14 } }[d];
}
function buildWalls(room) {
    const g = room.geo, W = g.W, H = g.H, ex = room.exits;
    const has = (d) => ex.some(e => e.d === d);
    const w = [], bot = H - 42, rx = W - 44;
    if (has('T')) { w.push({ x: 24, y: 20, w: g.dx - 24, h: 44 }, { x: g.dx + 48, y: 20, w: W - 24 - (g.dx + 48), h: 44 }); } else w.push({ x: 24, y: 20, w: W - 48, h: 44 });
    if (has('B')) { w.push({ x: 24, y: bot, w: g.dx - 24, h: 24 }, { x: g.dx + 48, y: bot, w: W - 24 - (g.dx + 48), h: 24 }); } else w.push({ x: 24, y: bot, w: W - 48, h: 24 });
    if (has('L')) { w.push({ x: 24, y: 20, w: 20, h: g.dy - 20 }, { x: 24, y: g.dy + 60, w: 20, h: H - 18 - (g.dy + 60) }); } else w.push({ x: 24, y: 20, w: 20, h: H - 38 });
    if (has('R')) { w.push({ x: rx, y: 20, w: 20, h: g.dy - 20 }, { x: rx, y: g.dy + 60, w: 20, h: H - 18 - (g.dy + 60) }); } else w.push({ x: rx, y: 20, w: 20, h: H - 38 });
    return w;
}
const ROOMS = GAME_DATA.rooms;
for (const id in ROOMS) {
    ROOMS[id].walls = buildWalls(ROOMS[id]);
    ROOMS[id].byId = {};
    ROOMS[id].items.forEach(it => { ROOMS[id].byId[it.id] = it; });
}
const NPC_WHO = { puzzles_studio: 'puzzles', puzzles_dinner: 'puzzles', puzzles_end: 'puzzles', puzzles_secret: 'puzzles',
    wpnz_prison: 'wpnz', wpnz_dinner: 'wpnz', wpnz_end: 'wpnz', wpnz_secret: 'wpnz', chef: 'chef', djbug: 'dj', claper: 'claper' };
const itemVisible = (it) => {
    if (it.vis && !it.vis()) return false;
    if (it.deadOf) return F(it.id);
    if (it.hidden && !F('remoteBuilt')) return false;
    if (it.flee && killRoute()) return false;
    if ((it.cute || it.once) && F(it.id)) return false;
    if (it.photo !== undefined && F('photo_' + it.photo)) return false;
    if (it.id === 'staticwall' && F('staticDone')) return false;
    const w = NPC_WHO[it.id];
    return !(w && F('killed_' + w));
};
// Постепенный тёмный путь: 0 убийств — тропа пощады; 1 — первая трещина; 2–3 — всё хуже; 4+ — полностью тёмный эфир
const killTier = () => { const k = (gameState.stats && gameState.stats.kills) || 0; return k >= 4 ? 3 : k >= 2 ? 2 : k >= 1 ? 1 : 0; };
const killRoute = () => killTier() >= 2;
const itemSprite = (it) => (it.id === 'pedestal' && F('remoteBuilt')) ? 'pedestal_lit' : it.spr;
function roomItem(id) { return ROOMS[gameState.currentRoom].byId[id]; }

function rectsOverlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function isColliding(box) {
    const room = ROOMS[gameState.currentRoom];
    for (const w of room.walls) if (rectsOverlap(box, w)) return true;
    for (const it of room.items) if (it.solid && itemVisible(it) && rectsOverlap(box, it)) return true;
    return false;
}
