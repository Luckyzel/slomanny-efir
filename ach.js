// ============================================================================
// ДОСТИЖЕНИЯ: список, сохранение (общее для всех слотов), плашка справа снизу
// ============================================================================
const ACH_KEY = 'smg4_nadya_ach';
let achStore = {};
try { achStore = JSON.parse(localStorage.getItem(ACH_KEY)) || {}; } catch (e) { achStore = {}; }
const achSave = () => { try { localStorage.setItem(ACH_KEY, JSON.stringify(achStore)); } catch (e) { } };
const achS = () => gameState.stats;
const ateCount = () => Object.keys(gameState.flags || {}).filter(k => k.startsWith('ate_') && gameState.flags[k]).length;
const cap = (a, m) => [Math.min(a, m), m];

// 8x8 пиксельные значки: # — основной цвет, o — блик
const ACH_ICONS = {
    boot: ['.###....', '.###....', '.###....', '.###....', '.######.', '.#######', '########', '........'],
    run: ['....##..', '...###..', '.o.##...', '..###...', '.####.#.', '###.###.', '#...#..#', '........'],
    save: ['...##...', '...##...', '########', '.######.', '..####..', '.######.', '.##..##.', '.#....#.'],
    cup: ['........', '#######.', '#.....##', '#.....#.', '#.....##', '.#####..', '########', '........'],
    feast: ['#.#..##.', '#.#.####', '###.####', '.#..####', '.#...##.', '.#...##.', '.#...##.', '........'],
    photo: ['########', '#......#', '#.o....#', '#...##.#', '#..####.', '#.######', '#......#', '########'],
    album: ['.######.', '#o####.#', '##....##', '##.##.##', '##.##.##', '##....##', '#.####.#', '.######.'],
    plush: ['##....##', '###..###', '.######.', '.#o##o#.', '.######.', '.##oo##.', '.######.', '..#..#..'],
    heart: ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...', '........'],
    hands: ['..#..#..', '.##..##.', '.##..##.', '.######.', '########', '########', '.######.', '..####..'],
    xp: ['...##...', '..####..', '.######.', '########', '..####..', '..####..', '..####..', '........'],
    gear: ['...##...', '.######.', '.##..##.', '###..###', '###..###', '.##..##.', '.######.', '...##...'],
    remote: ['..#.....', '..#.....', '.####...', '.#..#...', '.#o.#...', '.#..#...', '.####...', '........'],
    door: ['.######.', '.#....#.', '.#....#.', '.#....#.', '.#..o.#.', '.#....#.', '.#....#.', '########'],
    skull: ['.######.', '########', '#.####.#', '########', '.######.', '..#..#..', '..####..', '........'],
    crown: ['#..#..#.', '##.##.##', '########', '########', '.######.', '........', '........', '........'],
    tv: ['.#....#.', '..#..#..', '########', '#......#', '#.####.#', '#.####.#', '#......#', '########'],
    dust: ['........', '..#..#..', '.#.##.#.', '..####..', '.######.', '########', '#.#..#.#', '........']
};
function drawAchIcon(ic, col, x, y, sc, lit) {
    const n = 8 * sc, pad = 3;
    ctx.fillStyle = lit ? '#241a38' : '#12101a'; ctx.fillRect(x, y, n + pad * 2, n + pad * 2);
    ctx.fillStyle = lit ? col : '#3a3850'; ctx.fillRect(x, y, n + pad * 2, 1); ctx.fillRect(x, y + n + pad * 2 - 1, n + pad * 2, 1); ctx.fillRect(x, y, 1, n + pad * 2); ctx.fillRect(x + n + pad * 2 - 1, y, 1, n + pad * 2);
    const rows = ACH_ICONS[ic] || ACH_ICONS.xp;
    rows.forEach((r, j) => { for (let i = 0; i < 8; i++) { const c = r[i]; if (c === '.') continue; ctx.fillStyle = c === 'o' ? (lit ? '#fff' : '#6a6880') : (lit ? col : '#4a4862'); ctx.fillRect(x + pad + i * sc, y + pad + j * sc, sc, sc); } });
}

const ACHS = [
    { id: 'steps250', n: 'Первые шаги', d: 'Пройти 250 шагов.', ic: 'boot', col: '#ffb02a', ck: () => achS().steps >= 250, pr: () => cap(achS().steps, 250) },
    { id: 'steps2000', n: 'Марафонка', d: 'Пройти 2000 шагов. Пицца заслужена.', ic: 'boot', col: '#ffd84a', ck: () => achS().steps >= 2000, pr: () => cap(achS().steps, 2000) },
    { id: 'run150', n: 'Бегом', d: 'Пробежать 150 шагов с зажатым Shift.', ic: 'run', col: '#5ad8ff', ck: () => (achS().runF || 0) >= 150, pr: () => cap(Math.floor(achS().runF || 0), 150) },
    { id: 'sit', n: 'Привал', d: 'Сесть на диван, скамейку или стул.', ic: 'cup', col: '#c89a6a', ck: () => F('satDown') },
    { id: 'first_save', n: 'Точка сохранения', d: 'Сохраниться у вращающейся звезды.', ic: 'save', col: '#ffe94a', ck: () => false },
    { id: 'foodie', n: 'Гурман', d: 'Попробовать 5 разных видов еды.', ic: 'feast', col: '#ff8a6a', ck: () => ateCount() >= 5, pr: () => cap(ateCount(), 5) },
    { id: 'photos9', n: 'Полный альбом', d: 'Найти все 9 фотографий.', ic: 'album', col: '#9ad8ff', ck: () => momentsFound() >= 9, pr: () => cap(momentsFound(), 9) },
    { id: 'cute8', n: 'Музей милоты', d: 'Собрать все 8 игрушек и фигурок.', ic: 'plush', col: '#ff5ca8', ck: () => cuteCount() >= 8, pr: () => cap(cuteCount(), 8) },
    { id: 'mercy1', n: 'Добрая душа', d: 'Пощадить противника.', ic: 'heart', col: '#7dff9a', ck: () => achS().mercies >= 1 },
    { id: 'dust1', n: 'Пыль', d: 'Победить противника. Дороги назад нет.', ic: 'dust', col: '#ff6a6a', ck: () => achS().kills >= 1 },
    { id: 'lv5', n: 'Закалённая', d: 'Достичь 5 уровня (LV).', ic: 'xp', col: '#ffe94a', ck: () => gameState.lv >= 5, pr: () => cap(gameState.lv, 5) },
    { id: 'parts3', n: 'Пульт собран', d: 'Собрать все три детали пульта.', ic: 'remote', col: '#6ff3ff', ck: () => partsCount() >= 3 || F('remoteBuilt'), pr: () => cap(partsCount(), 3) },
    { id: 'secret', n: 'За картиной', d: 'Найти тайную комнату.', ic: 'door', col: '#d48aff', ck: () => F('secretOpen') || F('secretSeen') },
    { id: 'death1', n: 'Первая смерть', d: 'Умереть в бою. С кем не бывает.', ic: 'skull', col: '#c8c8d8', ck: () => achS().deaths >= 1 },
    { id: 'end_pacifist', n: 'Добрый финал', d: 'Дойти до концовки, никого не добив.', ic: 'crown', col: '#ffe94a', ck: () => false },
    { id: 'flawless', n: 'Ни разу не умерла', d: 'Добрая концовка без единой смерти.', ic: 'crown', col: '#ff9ac8', ck: () => false },
    { id: 'end_dark', n: 'Тёмный эфир', d: 'Дойти до концовки тёмного пути.', ic: 'tv', col: '#ff6a6a', ck: () => false },
    { id: 'end_void', n: 'Пустой эфир', d: 'Концовка, где не осталось никого.', ic: 'tv', col: '#8a8aa8', ck: () => false }
];
const achCount = () => ACHS.filter(a => achStore[a.id]).length;

// ---- чёткий текст: без полупрозрачных пикселей (альфа-порог)
const _crisp = {};
function crispText(str, size, col) {
    const key = size + '|' + col + '|' + str; if (_crisp[key]) return _crisp[key];
    const S = 2, f = (size * S) + 'px "VT323", monospace', m = document.createElement('canvas'), g0 = m.getContext('2d'); g0.font = f;
    const w = Math.max(1, Math.ceil(g0.measureText(str).width) + 2 * S), h = Math.ceil(size * 1.35 * S);
    m.width = w; m.height = h; const g = m.getContext('2d'); g.font = f; g.fillStyle = col; g.textBaseline = 'alphabetic'; g.fillText(str, S, size * S);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 100 ? 255 : 0;
    g.putImageData(id, 0, 0); m._base = size; m._S = S;
    if (Object.keys(_crisp).length > 600) for (const k in _crisp) delete _crisp[k];
    return (_crisp[key] = m);
}
function drawCrisp(str, x, y, size, col, align) {
    const c = crispText(str, size, col), lw = c.width / c._S, ox = align === 'right' ? lw - 1 : align === 'center' ? Math.round(lw / 2) : 1;
    ctx.drawImage(c, Math.round(x - ox), Math.round(y - c._base), lw, c.height / c._S);
}
function crispWidth(str, size) { const c = crispText(str, size, '#fff'); return c.width / c._S - 2; }

// ---- плашка
const achToast = { q: [], cur: null, t: 0 };
function achUnlock(id) {
    if (achStore[id]) return; const a = ACHS.find(x => x.id === id); if (!a) return;
    achStore[id] = Date.now(); achSave(); achToast.q.push(a);
}
const ACH_BUSY = ['BATTLE', 'RHYTHM', 'COOK', 'WHEEL', 'TUNE', 'GAMEOVER', 'PHOTO', 'ENDING', 'TITLE', 'FADE', 'DIALOGUE', 'INTRO', 'DRAW'];
let achPoll = 0;
function achTick(dt) {
    achPoll += dt;
    if (achPoll > 0.5 && gameState.mode !== 'TITLE') { achPoll = 0; for (const a of ACHS) if (!achStore[a.id] && a.ck()) achUnlock(a.id); }
    if (!achToast.cur && achToast.q.length && !ACH_BUSY.includes(gameState.mode)) {
        achToast.cur = achToast.q.shift(); achToast.t = 0;
        [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => audio.playTone({ freq: f, type: 'square', duration: 0.09, vol: 0.06 }), i * 70));
        setTimeout(() => audio.playTone({ freq: 392, type: 'triangle', duration: 0.35, vol: 0.05 }), 0);
    }
    if (achToast.cur) { achToast.t += dt; if (achToast.t > 4.0) achToast.cur = null; }
}
function achDrawToast() {
    const a = achToast.cur; if (!a) return;
    const T = achToast.t, W = Math.max(150, Math.ceil(crispWidth(a.n, a.n.length > 15 ? 12 : 14)) + 42), H = 30, inK = Math.min(1, T / 0.35), outK = Math.min(1, Math.max(0, (T - 3.6) / 0.4));
    const e = 1 - Math.pow(1 - inK, 3), over = Math.sin(inK * Math.PI) * (1 - inK) * 10;
    const x = Math.round(480 - 6 - (W + 0) * e - over + outK * (W + 12)), y = 270 - H - 6;
    ctx.fillStyle = '#000'; ctx.fillRect(x + 2, y + 2, W, H);
    ctx.fillStyle = '#14101f'; ctx.fillRect(x, y, W, H);
    ctx.fillStyle = a.col; ctx.fillRect(x, y, W, 2); ctx.fillRect(x, y + H - 2, W, 2); ctx.fillRect(x, y, 2, H); ctx.fillRect(x + W - 2, y, 2, H);
    const bob = T < 1.2 && Math.floor(T * 8) % 2 ? -1 : 0;
    drawAchIcon(a.ic, a.col, x + 5, y + 4 + bob, 2, true);
    // блик: полоса из цельного цвета, бегущая один раз по плашке
    const sh = (T - 0.35) / 0.5;
    if (sh > 0 && sh < 1) { ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, W - 4, H - 4); ctx.clip(); ctx.fillStyle = '#2c2244'; const sx = Math.round(x - 10 + sh * (W + 20)); ctx.fillRect(sx, y, 8, H); ctx.restore(); drawAchIcon(a.ic, a.col, x + 5, y + 4 + bob, 2, true); }
    for (let i = 0; i < 6 && T < 1.1; i++) { const k = (T * 2 + i * 0.31) % 1; if (k > 0.75) continue; const ang = i * 1.1 + 0.4; ctx.fillStyle = i % 2 ? '#fff' : a.col; ctx.fillRect(Math.round(x + 16 + Math.cos(ang) * (8 + k * 16)), Math.round(y + 15 + Math.sin(ang) * (6 + k * 12)), 2, 2); }
    drawCrisp('НОВОЕ ДОСТИЖЕНИЕ', x + 32, y + 11, 10, a.col);
    drawCrisp(a.n, x + 32, y + 24, a.n.length > 15 ? 12 : 14, '#ffffff');
}

// ---- экран «ДОСТИЖЕНИЯ»
const achScreen = {
    from: 'TITLE', idx: 0, top: 0, t: 0, ROW: 36, VIS: 5,
    open(from) { this.from = from || 'TITLE'; this.idx = 0; this.top = 0; this.t = 0; gameState.mode = 'ACH'; audio.playMenuConfirm(); },
    close() { audio.playMenuMove(); if (this.from === 'TITLE') { gameState.mode = 'TITLE'; titleSystem.screen = 'main'; titleSystem.idx = 2; } else gameState.mode = 'PAUSE'; },
    move(d) { const N = ACHS.length; this.idx = Math.max(0, Math.min(N - 1, this.idx + d)); this.fit(); audio.playMenuMove(); },
    fit() { if (this.idx < this.top) this.top = this.idx; if (this.idx >= this.top + this.VIS) this.top = this.idx - this.VIS + 1; this.top = Math.max(0, Math.min(ACHS.length - this.VIS, this.top)); },
    update(dt) {
        this.t += dt;
        if (justPressed['ArrowUp'] || justPressed['KeyW']) this.move(-1);
        else if (justPressed['ArrowDown'] || justPressed['KeyS']) this.move(1);
        else if (justPressed['PageUp']) this.move(-this.VIS);
        else if (justPressed['PageDown']) this.move(this.VIS);
        else if (isCancel()) this.close();
    },
    draw() {
        ctx.fillStyle = '#07050f'; ctx.fillRect(0, 0, 480, 270);
        for (let i = 0; i < 40; i++) { const sx = (i * 97 + Math.floor(this.t * 6) * 0) % 480, sy = (i * 53 + this.t * (4 + i % 5)) % 270; ctx.fillStyle = 'rgba(255,255,255,' + (0.12 + (i % 4) * 0.05) + ')'; ctx.fillRect(sx, Math.round(sy), 1, 1); }
        panel(18, 8, 444, 254, { accent: '#ffe94a' });
        drawCrisp('ДОСТИЖЕНИЯ', 34, 34, 20, '#ffe94a');
        const got = achCount(), N = ACHS.length;
        drawCrisp(got + ' / ' + N, 446, 33, 16, '#ffffff', 'right');
        ctx.fillStyle = '#241a38'; ctx.fillRect(250, 24, 120, 8); ctx.fillStyle = '#ffe94a'; ctx.fillRect(250, 24, Math.round(120 * got / N), 8); ctx.strokeStyle = '#ffe94a'; ctx.lineWidth = 1; ctx.strokeRect(250.5, 24.5, 119, 7);
        const y0 = 44;
        for (let k = 0; k < this.VIS; k++) {
            const i = this.top + k; if (i >= N) break; const a = ACHS[i], lit = !!achStore[a.id], y = y0 + k * this.ROW, sel = i === this.idx;
            hit(26, y, 404, this.ROW - 3, 'ac' + i, () => { this.idx = i; }, () => { this.idx = i; });
            ctx.fillStyle = sel ? 'rgba(255,233,74,.12)' : (lit ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.02)'); ctx.fillRect(26, y, 404, this.ROW - 3);
            if (sel) { ctx.strokeStyle = '#ffe94a'; ctx.lineWidth = 1; ctx.strokeRect(26.5, y + .5, 403, this.ROW - 4); }
            drawAchIcon(a.ic, a.col, 32, y + 3, 3, lit);
            drawCrisp(a.n, 70, y + 14, 17, lit ? '#ffffff' : '#8a88a0');
            let dd = a.d; while (crispWidth(dd, 14) > 290 && dd.length > 8) dd = dd.slice(0, -2); if (dd !== a.d) dd = dd.trim() + '…'; drawCrisp(dd, 70, y + 28, 14, lit ? '#cfe8d8' : '#6a6880');
            if (lit) { drawCrisp('ПОЛУЧЕНО', 424, y + 14, 13, a.col, 'right'); }
            else if (a.pr) { const [c, m] = a.pr(); ctx.fillStyle = '#1e1c2c'; ctx.fillRect(70, y + 30, 354, 2); ctx.fillStyle = '#6a6890'; ctx.fillRect(70, y + 30, Math.round(354 * c / m), 2); drawCrisp(Math.floor(c) + ' / ' + m, 424, y + 14, 13, '#7a7898', 'right'); }
            else { drawCrisp('не получено', 424, y + 14, 13, '#4a4862', 'right'); }
        }
        // полоса прокрутки
        const sbH = this.VIS * this.ROW - 3, th = Math.max(16, Math.round(sbH * this.VIS / N)), ty = Math.round(y0 + (sbH - th) * (this.top / Math.max(1, N - this.VIS)));
        ctx.fillStyle = '#1e1c2c'; ctx.fillRect(436, y0, 6, sbH); ctx.fillStyle = '#ffe94a'; ctx.fillRect(436, ty, 6, th);
        hit(434, y0, 12, sbH, 'acsb', null, null, (p) => { const f = Math.max(0, Math.min(1, (p.y - y0 - th / 2) / (sbH - th))); this.idx = this.top = Math.round(f * (N - this.VIS)); });
        drawCrisp('↑↓ / колесо — листать', 34, 252, 13, '#8a88a0');
        hit(360, 232, 90, 22, 'acback', () => { }, () => { this.close(); });
        button(360, 232, 90, 22, 'НАЗАД (X)', false, { font: 15, col: '#ffe94a' });
    }
};
canvas.addEventListener('wheel', (e) => { if (gameState.mode === 'ACH') { achScreen.move(e.deltaY > 0 ? 1 : -1); e.preventDefault(); } }, { passive: false });

// ---- крючки на события игры
(function () {
    const _eat = eatFood; eatFood = function (id, inB) { const r = _eat(id, inB); setF('ate_' + id); return r; };
    const _save = saveToSlot; saveToSlot = function (i) { const r = _save(i); achUnlock('first_save'); return r; };
    const _end = endingSystem.start.bind(endingSystem);
    endingSystem.start = function (kind) {
        _end(kind);
        achUnlock('end_' + (this.route === 'pacifist' ? 'pacifist' : this.route));
        if (this.route === 'pacifist' && gameState.stats.deaths === 0) achUnlock('flawless');
    };
})();
