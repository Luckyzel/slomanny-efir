// ----------------------------------------------------------------------------
// ИНТЕРФЕЙС: мышь, панели и кнопки, настройки, слоты сохранений, заставка и главное меню
// ----------------------------------------------------------------------------
const HITS = []; let hoverKey = null; const mouse = { x: -1, y: -1, down: false };
function hit(x, y, w, h, key, onHover, onClick, onDrag) { HITS.push({ x, y, w, h, key: gameState.mode + ':' + key, onHover, onClick, onDrag }); }
function vpos(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * V_WIDTH, y: (e.clientY - r.top) / r.height * V_HEIGHT }; }
function hitAt(p) { for (let i = HITS.length - 1; i >= 0; i--) { const h = HITS[i]; if (p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h) return h; } return null; }
const press = (code) => { justPressed[code] = true; lastInputTime = performance.now(); };
const CLICK_ADVANCE = () => {
    const m = gameState.mode;
    if (m === 'DIALOGUE') { const ln = dialogueSystem.queue[dialogueSystem.currentIndex]; return !(ln && ln.choices && dialogueSystem.visibleChars >= dialogueSystem.totalPlainLength); }
    if (m === 'BATTLE') return ['INTRO', 'BARK', 'ATTACK', 'DUST'].includes(battleSystem.phase);
    return ['PHOTO', 'ENDING', 'COOK', 'TITLE_SPLASH', 'INTRO'].includes(m) || (m === 'TITLE' && titleSystem.screen === 'splash');
};
canvas.addEventListener('mousemove', (e) => {
    const p = vpos(e); mouse.x = p.x; mouse.y = p.y; const h = hitAt(p);
    canvas.style.cursor = h ? 'pointer' : 'default';
    if (h) { if (h.key !== hoverKey) { hoverKey = h.key; if (h.onHover) { h.onHover(p); audio.playMenuMove(); } } if (mouse.down && h.onDrag) h.onDrag(p); } else hoverKey = null;
});
canvas.addEventListener('mousedown', (e) => {
    audio.init(); lastInputTime = performance.now(); const p = vpos(e);
    if (e.button === 2) { press('KeyX'); return; }
    mouse.down = true; const h = hitAt(p);
    if (h) { if (h.onHover) h.onHover(p); if (h.onDrag) h.onDrag(p); if (h.onClick) h.onClick(p); }
    else if (CLICK_ADVANCE()) press('Enter');
});
window.addEventListener('mouseup', () => { mouse.down = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
const clickZ = () => press('Enter');

// ---- панель и кнопка в одном стиле
function panel(x, y, w, h, o) {
    o = o || {}; const ac = o.accent || '#ff5ca8';
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x + 2, y + 3, w, h);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || '#1a1236'); g.addColorStop(1, o.bot || '#06040f');
    ctx.fillStyle = g; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 2, y, w - 4, 2); ctx.fillRect(x + 2, y + h - 2, w - 4, 2); ctx.fillRect(x, y + 2, 2, h - 4); ctx.fillRect(x + w - 2, y + 2, 2, h - 4);
    ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + w - 2, y + 1, 1, 1); ctx.fillRect(x + 1, y + h - 2, 1, 1); ctx.fillRect(x + w - 2, y + h - 2, 1, 1);
    ctx.fillStyle = ac; ctx.globalAlpha = 0.85; ctx.fillRect(x + 5, y + 4, w - 10, 1); ctx.fillRect(x + 5, y + h - 5, w - 10, 1); ctx.fillRect(x + 4, y + 5, 1, h - 10); ctx.fillRect(x + w - 5, y + 5, 1, h - 10); ctx.globalAlpha = 1;
}
function button(x, y, w, h, label, active, o) {
    o = o || {}; const col = o.col || '#ff7b00';
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, active ? '#4a3a08' : '#1c1634'); g.addColorStop(1, active ? '#1c1400' : '#0a0818');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = active ? '#ffe94a' : col; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    if (active) { ctx.fillStyle = 'rgba(255,233,74,.18)'; ctx.fillRect(x + 3, y + 3, w - 6, 3); }
    ctx.font = (o.font || '15') + 'px "VT323", monospace'; ctx.textAlign = o.left ? 'left' : 'center';
    ctx.fillStyle = active ? '#ffe94a' : (o.dim ? '#8a7aa8' : '#fff');
    ctx.fillText(label, o.left ? x + 24 : x + w / 2 + (active ? 6 : 0), y + h / 2 + 5); ctx.textAlign = 'left';
    if (active) drawPixelHeart(o.left ? x + 8 : Math.round(x + w / 2 - ctx.measureText(label).width / 2 - 8) + (o.left ? 0 : 0) - 3, y + h / 2 - 4, 8);
}

// ---- настройки (хранятся отдельно от сохранений)
function setMusicVol(v) { settings.music = Math.max(0, Math.min(1, v)); if (music.master) music.master.gain.value = settings.music; saveSettings(); }
function setSfxVol(v) { settings.sfx = Math.max(0, Math.min(1, v)); saveSettings(); }
function setFullscreen(on) {
    settings.full = on; document.body.classList.toggle('fs', on); saveSettings();
    try { if (on && !document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { }); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (_) { }
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && settings.full) { settings.full = false; document.body.classList.remove('fs'); saveSettings(); } });
const settingsMenu = {
    idx: 0, from: 'TITLE',
    open(from) { this.from = from; this.idx = 0; if (from === 'PAUSE') gameState.mode = 'SETTINGS'; else titleSystem.screen = 'settings'; },
    items() { return ['full', 'music', 'sfx', 'autorun', 'back']; },
    back() { if (this.from === 'PAUSE') gameState.mode = 'PAUSE'; else { titleSystem.screen = 'main'; titleSystem.idx = 4; } },
    adjust(d) {
        const k = this.items()[this.idx];
        if (k === 'music') setMusicVol(Math.round((settings.music + d * 0.1) * 10) / 10);
        else if (k === 'sfx') { setSfxVol(Math.round((settings.sfx + d * 0.1) * 10) / 10); audio.playMenuConfirm(); }
        else if (k === 'full') setFullscreen(!settings.full);
        else if (k === 'autorun') { settings.autorun = !settings.autorun; saveSettings(); }
    },
    update() {
        const n = 5;
        if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.idx = (this.idx + n - 1) % n; audio.playMenuMove(); }
        else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.idx = (this.idx + 1) % n; audio.playMenuMove(); }
        else if (justPressed['ArrowLeft'] || justPressed['KeyA']) this.adjust(-1);
        else if (justPressed['ArrowRight'] || justPressed['KeyD']) this.adjust(1);
        else if (isCancel()) this.back();
        else if (isConfirm()) { const k = this.items()[this.idx]; if (k === 'back') this.back(); else if (k === 'full' || k === 'autorun') this.adjust(1); }
    },
    draw(x0, y0) {
        const x = x0 === undefined ? 90 : x0, y = y0 === undefined ? 50 : y0, w = 300, rowH = 30;
        panel(x, y, w, 204, { accent: '#42e8ff' });
        ctx.font = '20px "VT323", monospace'; ctx.fillStyle = '#42e8ff'; ctx.textAlign = 'center'; ctx.fillText('НАСТРОЙКИ', x + w / 2, y + 24); ctx.textAlign = 'left';
        const rows = [['Полный экран', 'full'], ['Музыка', 'music'], ['Звуки', 'sfx'], ['Автобег', 'autorun'], ['Назад', 'back']];
        rows.forEach(([lab, k], i) => {
            const ry = y + 40 + i * rowH, act = this.idx === i;
            hit(x + 8, ry, w - 16, rowH - 4, 'set' + i, () => { this.idx = i; }, () => { if (k === 'back') this.back(); else if (k === 'full' || k === 'autorun') this.adjust(1); }, (k === 'music' || k === 'sfx') ? (p) => {
                const v = Math.round(Math.max(0, Math.min(1, (p.x - (x + 150)) / 120)) * 10) / 10; if (k === 'music') setMusicVol(v); else setSfxVol(v); } : null);
            ctx.fillStyle = act ? 'rgba(255,233,74,.12)' : 'rgba(255,255,255,.04)'; ctx.fillRect(x + 8, ry, w - 16, rowH - 4);
            if (act) drawPixelHeart(x + 14, ry + 8, 8);
            ctx.font = '17px "VT323", monospace'; ctx.fillStyle = act ? '#ffe94a' : '#fff'; ctx.fillText(lab, x + 30, ry + 17);
            if (k === 'full' || k === 'autorun') {
                const on = k === 'full' ? settings.full : settings.autorun;
                ctx.fillStyle = on ? '#2a7a3a' : '#3a2a4a'; ctx.fillRect(x + 190, ry + 4, 44, 16); ctx.strokeStyle = on ? '#7dff9a' : '#8a7aa8'; ctx.lineWidth = 1; ctx.strokeRect(x + 190.5, ry + 4.5, 43, 15);
                ctx.fillStyle = '#fff'; ctx.fillRect(on ? x + 216 : x + 194, ry + 7, 14, 10);
                ctx.font = '14px "VT323", monospace'; ctx.fillStyle = on ? '#7dff9a' : '#b0a0c8'; ctx.fillText(on ? 'ВКЛ' : 'ВЫКЛ', x + 240, ry + 17);
            } else if (k === 'music' || k === 'sfx') {
                const v = k === 'music' ? settings.music : settings.sfx;
                ctx.fillStyle = '#2a2040'; ctx.fillRect(x + 150, ry + 8, 120, 8); ctx.fillStyle = k === 'music' ? '#ff5ca8' : '#42e8ff'; ctx.fillRect(x + 150, ry + 8, Math.round(120 * v), 8);
                ctx.fillStyle = '#fff'; ctx.fillRect(x + 148 + Math.round(120 * v), ry + 4, 4, 16);
                ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#c8b8e0'; ctx.fillText(Math.round(v * 100) + '%', x + 276, ry + 17);
            }
        });
        ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#8a7aa8'; ctx.textAlign = 'center'; ctx.fillText('Стрелки: выбор и изменение. X: назад', x + w / 2, y + 196); ctx.textAlign = 'left';
    }
};

// ---- слоты сохранений
const SLOT_KEY = (i) => 'smg4_nadya_slot_' + i;
function readSlot(i) { try { const raw = localStorage.getItem(SLOT_KEY(i)); if (!raw) return null; const p = JSON.parse(raw); return p && GAME_DATA.rooms[p.room] ? p : null; } catch (_) { return null; } }
function writeSlot(i, snap) { try { localStorage.setItem(SLOT_KEY(i), JSON.stringify(snap)); } catch (_) { } }
function deleteSlot(i) { try { localStorage.removeItem(SLOT_KEY(i)); } catch (_) { } }
function anySlot() { return [1, 2, 3].some(i => readSlot(i)); }
function lastSlot() { let best = 0, bt = -1; [1, 2, 3].forEach(i => { const s = readSlot(i); if (s && (s.at || 0) >= bt) { bt = s.at || 0; best = i; } }); return best; }
(function migrate() { try { const old = localStorage.getItem(SAVE_STORAGE_KEY); if (old && !readSlot(1)) { const p = JSON.parse(old); p.at = Date.now(); writeSlot(1, p); } if (old) localStorage.removeItem(SAVE_STORAGE_KEY); } catch (_) { } })();
function saveToSlot(i) { const s = snapshot(); s.at = Date.now(); gameState.lastSave = s; writeSlot(i, s); gameState.slot = i; }
function loadSlot(i) {
    const s = readSlot(i); if (!s) return false;
    dialogueSystem.queue = []; cutsceneSystem.active = false; fade.phase = null; titleCard.t = 99; audio.pitch = 1;
    if (typeof extraReset === 'function') extraReset();
    applySnapshot(s); gameState.lastSave = s; gameState.slot = i; gameState.hp = gameState.maxHp;
    player.x = s.x; player.y = s.y; gameState.mode = 'OVERWORLD';
    switchRoom(s.room, s.x, s.y, true); gameState.mode = 'OVERWORLD';
    dialogueSystem.start([NA('* Файл загружен. {yellow}Решимость{/yellow} наполняет вас.'), NA('* Сейчас вам нужно: ' + goalHint() + '.')]);
    return true;
}
function slotInfo(i) { const s = readSlot(i); return s ? { name: 'Надя', lv: s.lv || 1, time: formatPlayTime(s.playTimeSeconds || 0), room: ROOM_NAMES[s.room] || s.room, kill: !!(s.flags && s.flags.route_kill) } : null; }
function drawSlotRow(x, y, w, h, i, act, mark) {
    const inf = slotInfo(i);
    ctx.fillStyle = act ? 'rgba(255,233,74,.14)' : 'rgba(255,255,255,.05)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = act ? '#ffe94a' : '#4a3a6a'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
    ctx.fillStyle = act ? '#ffe94a' : '#ff5ca8'; ctx.fillRect(x + 4, y + 4, 22, h - 8); ctx.fillStyle = '#000'; ctx.font = '18px "VT323", monospace'; ctx.textAlign = 'center'; ctx.fillText(String(i), x + 15, y + h / 2 + 5); ctx.textAlign = 'left';
    if (inf) {
        ctx.font = '16px "VT323", monospace'; ctx.fillStyle = act ? '#ffe94a' : '#fff'; ctx.fillText(inf.name + '   LV ' + inf.lv + '   ' + inf.time, x + 34, y + 15);
        ctx.font = '14px "VT323", monospace'; ctx.fillStyle = inf.kill ? '#ff8a8a' : '#9ad8ff'; ctx.fillText(inf.room, x + 34, y + h - 8);
    } else { ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#8a7aa8'; ctx.fillText('— пусто —', x + 34, y + h / 2 + 5); }
    if (mark) { ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#7dff9a'; ctx.textAlign = 'right'; ctx.fillText(mark, x + w - 6, y + 15); ctx.textAlign = 'left'; }
}

// ---- заставка и главное меню
const titleSystem = {
    firstOpen: true, screen: 'splash', t: 0, idx: 0, sub: null, slotIdx: 0, actIdx: 0, byeT: 0, msg: '', petals: [], stars: [], clouds: [],
    open(screen) {
        gameState.mode = 'TITLE'; this.screen = screen || 'splash'; this.idx = 0; this.t = 0; this.sub = null; this.msg = '';
        document.title = 'SMG4 × Undertale: Приключение Нади';
        if (!this.petals.length) {
            this.petals = Array.from({ length: 34 }, (_, i) => ({ x: Math.random() * 480, y: Math.random() * 270, v: 12 + Math.random() * 16, p: Math.random() * 6, s: 2 + (i % 3 === 0 ? 1 : 0) }));
            this.stars = Array.from({ length: 50 }, () => ({ x: Math.random() * 480, y: Math.random() * 110, p: Math.random() * 6 }));
            this.clouds = Array.from({ length: 5 }, (_, i) => ({ x: i * 110, y: 24 + (i * 23) % 60, w: 50 + (i * 17) % 40, v: 3 + i }));
        }
    },
    mainItems() { return ['ИГРАТЬ', 'ГАЛЕРЕЯ', 'ДОСТИЖЕНИЯ', 'СОХРАНЕНИЯ', 'НАСТРОЙКИ', 'ВЫЙТИ']; },
    startNew() { gameState.mode = 'OVERWORLD'; restartGame(); },
    go(i) {
        audio.playMenuConfirm();
        if (i === 0) { if (anySlot()) { this.screen = 'play'; this.idx = 0; } else this.startNew(); }
        else if (i === 1) albumSystem.openBrowse('TITLE');
        else if (i === 2) achScreen.open('TITLE');
        else if (i === 3) { this.screen = 'slots'; this.slotIdx = 0; this.sub = null; }
        else if (i === 4) settingsMenu.open('TITLE');
        else { this.screen = 'bye'; this.byeT = 0; try { window.close(); } catch (_) { } }
    },
    update(dt) {
        this.t += dt;
        const up = justPressed['ArrowUp'] || justPressed['KeyW'], dn = justPressed['ArrowDown'] || justPressed['KeyS'], lf = justPressed['ArrowLeft'] || justPressed['KeyA'], rt = justPressed['ArrowRight'] || justPressed['KeyD'];
        const sc = this.screen;
        if (sc === 'splash') { if (this.t > 0.3 && (isConfirm() || justPressed['KeyX'] || Object.keys(justPressed).some(k => justPressed[k]) || mouse.down)) { this.screen = 'main'; this.idx = 0; this.t = 0; audio.playMenuConfirm(); } return; }
        if (sc === 'main') {
            if (up) { this.idx = (this.idx + 5) % 6; audio.playMenuMove(); } else if (dn) { this.idx = (this.idx + 1) % 6; audio.playMenuMove(); }
            else if (isConfirm()) this.go(this.idx);
            return;
        }
        if (sc === 'play') {
            const n = 3;
            if (up) { this.idx = (this.idx + n - 1) % n; audio.playMenuMove(); } else if (dn) { this.idx = (this.idx + 1) % n; audio.playMenuMove(); }
            else if (isCancel()) { this.screen = 'main'; this.idx = 0; }
            else if (isConfirm()) { audio.playMenuConfirm(); if (this.idx === 0) loadSlot(lastSlot()); else if (this.idx === 1) this.startNew(); else { this.screen = 'main'; this.idx = 0; } }
            return;
        }
        if (sc === 'slots') {
            if (this.sub !== null) {
                if (lf || rt) { this.actIdx = (this.actIdx + (lf ? 2 : 1)) % 3; audio.playMenuMove(); }
                else if (isCancel()) this.sub = null;
                else if (isConfirm()) {
                    audio.playMenuConfirm();
                    if (this.actIdx === 0) loadSlot(this.slotIdx + 1);
                    else if (this.actIdx === 1) { deleteSlot(this.slotIdx + 1); this.msg = 'Слот ' + (this.slotIdx + 1) + ' очищен.'; this.sub = null; }
                    else this.sub = null;
                }
                return;
            }
            if (up) { this.slotIdx = (this.slotIdx + 2) % 3; audio.playMenuMove(); } else if (dn) { this.slotIdx = (this.slotIdx + 1) % 3; audio.playMenuMove(); }
            else if (isCancel()) { this.screen = 'main'; this.idx = 2; }
            else if (isConfirm()) { if (readSlot(this.slotIdx + 1)) { this.sub = 1; this.actIdx = 0; audio.playMenuConfirm(); } else this.msg = 'Слот пуст. Сохраняйтесь у жёлтых звёзд.'; }
            return;
        }
        if (sc === 'settings') { settingsMenu.update(); return; }
        if (sc === 'bye') { this.byeT += dt; if (this.byeT > 0.6 && (isConfirm() || isCancel() || justPressed['Enter'])) { this.screen = 'main'; this.idx = 0; } }
    },
    // ---- пейзаж: небо меняется от заката к дню и ночи, три слоя гор едут с разной скоростью, озеро, лепестки
    sky(T) {
        const P = [[[42, 26, 90], [192, 74, 138], [255, 176, 122]], [[74, 138, 216], [138, 200, 240], [232, 244, 255]], [[8, 10, 36], [26, 26, 90], [74, 58, 138]]];
        const ph = (T / 18) % 3, a = Math.floor(ph), b = (a + 1) % 3, k = ph - a, e = k * k * (3 - 2 * k);
        const mix = (u, v) => u.map((c, i) => Math.round(c + (v[i] - c) * e));
        return { top: mix(P[a][0], P[b][0]), mid: mix(P[a][1], P[b][1]), bot: mix(P[a][2], P[b][2]), night: a === 2 ? 1 - e : (b === 2 ? e : 0), day: a === 1 ? 1 - e : (b === 1 ? e : 0) };
    },
    drawScene(T) {
        const S = this.sky(T), rgb = (c, m) => `rgb(${Math.round(c[0] * (m || 1))},${Math.round(c[1] * (m || 1))},${Math.round(c[2] * (m || 1))})`;
        const g = ctx.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, rgb(S.top)); g.addColorStop(0.55, rgb(S.mid)); g.addColorStop(1, rgb(S.bot)); ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 170);
        if (S.night > 0.05) { this.stars.forEach(s => { ctx.globalAlpha = S.night * (0.4 + 0.5 * Math.sin(T * 2 + s.p)); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }); ctx.globalAlpha = 1; }
        // солнце и луна идут по дуге
        const sa = (T / 18) * 0.9, sx = 240 + Math.cos(sa) * 190, sy = 150 - Math.abs(Math.sin(sa)) * 90;
        ctx.fillStyle = S.night > 0.5 ? '#e8ecff' : '#fff3c0'; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(sx, sy, 22, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(sx, sy, 12, 0, 7); ctx.fill();
        this.clouds.forEach(c => { c.x += 0.016 * c.v; if (c.x > 520) c.x = -c.w; ctx.globalAlpha = 0.5 * (1 - S.night * 0.6); ctx.fillStyle = rgb(S.bot, 1.1); ctx.fillRect(Math.round(c.x), c.y, c.w, 6); ctx.fillRect(Math.round(c.x) + 8, c.y - 4, c.w - 22, 4); ctx.fillRect(Math.round(c.x) + 16, c.y + 6, c.w - 30, 3); }); ctx.globalAlpha = 1;
        const dim = 1 - S.night * 0.55;
        const layers = [{ base: 150, amp: 34, f: [0.011, 0.027, 0.05], sp: 5, col: [120, 96, 150], snow: 1 }, { base: 160, amp: 26, f: [0.017, 0.034, 0.07], sp: 11, col: [84, 66, 120] }, { base: 170, amp: 18, f: [0.023, 0.05, 0.09], sp: 20, col: [52, 42, 86] }];
        const ridge = (L, x) => { const wx = x + T * L.sp; return L.base - L.amp * (0.5 + 0.28 * Math.sin(wx * L.f[0] + L.sp) + 0.17 * Math.sin(wx * L.f[1] + 2) + 0.08 * Math.sin(wx * L.f[2] + 5)); };
        layers.forEach((L, li) => {
            for (let x = 0; x < 480; x += 2) { const y = Math.round(ridge(L, x)); ctx.fillStyle = rgb(L.col, dim); ctx.fillRect(x, y, 2, 172 - y);
                if (L.snow && y < L.base - L.amp * 0.62) { ctx.fillStyle = rgb([240, 230, 250], dim); ctx.fillRect(x, y, 2, 3); } }
        });
        // озеро: небо в воде, отражение гор и блики
        const wg = ctx.createLinearGradient(0, 172, 0, 270); wg.addColorStop(0, rgb(S.bot, 0.85)); wg.addColorStop(1, rgb(S.top, 0.7)); ctx.fillStyle = wg; ctx.fillRect(0, 172, 480, 98);
        ctx.globalAlpha = 0.28; layers.forEach(L => { for (let x = 0; x < 480; x += 2) { const y = ridge(L, x), h = 172 - y; ctx.fillStyle = rgb(L.col, dim); ctx.fillRect(x, 172 + Math.round(h * 0.7) - 2 + (Math.floor(x / 2 + T * 6) % 2), 2, Math.round(h * 0.6)); } }); ctx.globalAlpha = 1;
        for (let i = 0; i < 16; i++) { const y = 180 + i * 5.4, w = 10 + (i * 13) % 34, x = (i * 71 + T * (6 + i % 4 * 3)) % 520 - 20; ctx.fillStyle = `rgba(255,255,255,${0.07 + 0.08 * Math.sin(T * 2 + i)})`; ctx.fillRect(Math.round(x), Math.round(y), w, 1); }
        // берег и Надя вдалеке
        ctx.fillStyle = rgb([30, 22, 50], dim); ctx.fillRect(0, 252, 480, 18); for (let x = 0; x < 480; x += 3) ctx.fillRect(x, 250 - (Math.sin(x * 0.2) > 0.6 ? 2 : 0), 3, 3);
        const nx = ((T * 22) % 560) - 40; drawSpr('nadya_run_right', Math.floor(T * 9) % 4, nx, 224);
        // лепестки
        this.petals.forEach(p => { p.y += 0.016 * p.v; p.x += Math.sin(T + p.p) * 0.2 + 0.1; if (p.y > 272) { p.y = -4; p.x = Math.random() * 480; } if (p.x > 484) p.x = -4; ctx.fillStyle = (Math.floor(p.p * 10) % 2) ? '#ffb0d0' : '#ff8ac0'; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s - (p.s > 2 ? 1 : 0)); });
        // падающие звёзды ночью, птицы днём, светлячки у воды
        if (S.night > 0.35) { for (let i = 0; i < 2; i++) { const ph = (T * 0.33 + i * 0.5) % 1; if (ph < 0.22) { const k = ph / 0.22, sx2 = 60 + ((i * 190 + Math.floor(T * 0.33 + i * 0.5) * 137) % 360) + k * 70, sy2 = 12 + ((i * 37 + Math.floor(T * 0.33) * 29) % 50) + k * 34; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(sx2), Math.round(sy2), 2, 2); ctx.fillStyle = '#9ab0ff'; for (let j = 1; j < 6; j++) ctx.fillRect(Math.round(sx2 - j * 3), Math.round(sy2 - j * 1.6), 2, 1); } } }
        else { for (let i = 0; i < 3; i++) { const bx = ((T * (18 + i * 5) + i * 170) % 560) - 40, by = 40 + i * 22 + Math.sin(T * 1.3 + i) * 6, w = Math.floor(T * 5 + i) % 2; ctx.fillStyle = '#2a1e40'; ctx.fillRect(Math.round(bx), Math.round(by) + w, 3, 1); ctx.fillRect(Math.round(bx) + 3, Math.round(by) + 1 - w, 3, 1); ctx.fillRect(Math.round(bx) + 6, Math.round(by) + w, 3, 1); } }
        for (let i = 0; i < 18; i++) { const fx = (i * 53 + Math.sin(T * 0.6 + i) * 14) % 480, fy = 200 + (i * 29) % 56 + Math.sin(T * 0.9 + i * 2) * 6; if (Math.sin(T * 2 + i * 1.7) > 0.2 && S.night > 0.15) { ctx.fillStyle = '#ffe98a'; ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2); ctx.fillStyle = 'rgba(255,233,138,.25)'; ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 1, 4, 4); } }
        const vg = ctx.createRadialGradient(240, 135, 120, 240, 135, 320); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, 480, 270);
    },
    logo(y, T) {
        const t0 = this.t, line1 = 'SMG4 × UNDERTALE', f1 = '24px "Press Start 2P", "VT323", monospace';
        ctx.save(); ctx.font = f1; ctx.textAlign = 'left';
        const ws = [...line1].map(ch => ctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0);
        let x = 240 - tot / 2; const sweep = ((T * 110) % 760) - 120;
        [...line1].forEach((ch, i) => {
            const k = Math.max(0, Math.min(1, (t0 - i * 0.045) / 0.5)), drop = (1 - k) * -70 + (k < 1 ? 0 : 0), bounce = k < 1 ? 0 : Math.round(Math.sin(T * 2.4 + i * 0.55) * 2);
            const cy = Math.round(y + drop + bounce), near = Math.abs(x + ws[i] / 2 - sweep) < 18;
            if (k > 0) {
                ctx.fillStyle = '#12091f'; ctx.fillText(ch, Math.round(x) + 2, cy + 3);
                ctx.fillStyle = near ? '#ffffff' : (i < 4 ? '#ffe94a' : (i === 5 ? '#ffffff' : '#ff9ac8')); ctx.fillText(ch, Math.round(x), cy);
            }
            x += ws[i];
        });
        ctx.restore();
        const sub = 'ПРИКЛЮЧЕНИЕ НАДИ', sk = Math.max(0, Math.min(1, (t0 - 0.9) / 0.5));
        if (sk > 0) {
            const bob = Math.round(Math.sin(T * 2) * 2), sw = crispWidth(sub, 30);
            drawCrisp(sub, 242 + sw / 2 - sw / 2 + 0, y + 34 + bob + 2, 30, '#12091f', 'center');
            drawCrisp(sub, 240, y + 32 + bob, 30, '#ff9ac8', 'center');
            for (let i = 0; i < 6; i++) { const sx = 240 + Math.cos(T * 0.8 + i * 1.05) * (sw / 2 + 12), sy = y + 24 + Math.sin(T * 1.7 + i * 2.1) * 9 + bob; if (Math.floor(T * 3 + i) % 2) { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2); ctx.fillRect(Math.round(sx) - 1, Math.round(sy) + 0, 4, 1); ctx.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 4); } }
            drawPixelHeart(235, y + 44 + bob, 10);
        }
    },
    draw(T) {
        this.drawScene(T);
        const sc = this.screen;
        if (sc === 'splash') {
            this.logo(110, T);
            if (Math.floor(T * 2) % 2 === 0) drawCrisp('Нажмите любую кнопку', 240, 226, 20, '#ffffff', 'center');
            if (audio.ctx && audio.ctx.state !== 'running') drawCrisp('♪ звук включится при первом нажатии', 240, 240, 13, '#c8b8e0', 'center');
            ctx.font = '13px "VT323", monospace'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.textAlign = 'center'; ctx.fillText('Подарок на Новый год' + (GIFT_FROM ? '   ·   ' + GIFT_FROM : ''), 240, 256); ctx.textAlign = 'left';
            return;
        }
        if (sc === 'main' || sc === 'play' || sc === 'slots' || sc === 'bye') {
            this.logo(sc === 'main' ? 40 : 52, T);
        }
        if (sc === 'main') {
            const items = this.mainItems(), x = 160, w = 160, h = 25;
            panel(x - 12, 96, w + 24, 6 * h + 14, { accent: '#ffe94a' });
            items.forEach((s, i) => { const y = 103 + i * h; hit(x, y, w, h - 4, 'm' + i, () => { this.idx = i; }, () => { this.idx = i; this.go(i); }); button(x, y, w, h - 4, s, this.idx === i, { font: 17 }); });
        } else if (sc === 'play') {
            const x = 90, w = 300;
            panel(x, 118, w, 124, { accent: '#ffe94a' });
            const ls = lastSlot(), inf = slotInfo(ls);
            const labs = ['Продолжить' + (inf ? ': слот ' + ls + ', LV ' + inf.lv + ', ' + inf.room : ''), 'Новая игра', 'Назад'];
            labs.forEach((s, i) => { const y = 128 + i * 36; hit(x + 10, y, w - 20, 30, 'p' + i, () => { this.idx = i; }, () => { this.idx = i; clickZ(); }); button(x + 10, y, w - 20, 30, s.length > 38 ? s.slice(0, 37) + '…' : s, this.idx === i, { font: 15, left: true }); });
        } else if (sc === 'slots') {
            const x = 80, w = 320;
            panel(x, 108, w, 150, { accent: '#42e8ff' });
            ctx.font = '18px "VT323", monospace'; ctx.fillStyle = '#42e8ff'; ctx.textAlign = 'center'; ctx.fillText('СОХРАНЕНИЯ', 240, 128); ctx.textAlign = 'left';
            for (let i = 0; i < 3; i++) { const y = 136 + i * 36; hit(x + 10, y, w - 20, 32, 's' + i, () => { if (this.sub === null) this.slotIdx = i; }, () => { if (this.sub === null) { this.slotIdx = i; clickZ(); } }); drawSlotRow(x + 10, y, w - 20, 32, i + 1, this.slotIdx === i && this.sub === null); }
            ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#c8b8e0'; ctx.textAlign = 'center'; ctx.fillText(this.msg || 'Z: открыть слот   X: назад', 240, 252); ctx.textAlign = 'left';
            if (this.sub !== null) {
                panel(110, 140, 260, 70, { accent: '#ff5ca8' });
                ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('Слот ' + (this.slotIdx + 1) + ':', 240, 160); ctx.textAlign = 'left';
                ['Загрузить', 'Удалить', 'Отмена'].forEach((s, i) => { const bx = 122 + i * 82; hit(bx, 170, 76, 28, 'a' + i, () => { this.actIdx = i; }, () => { this.actIdx = i; clickZ(); }); button(bx, 170, 76, 28, s, this.actIdx === i, { font: 15, col: i === 1 ? '#c83a3a' : '#ff7b00' }); });
            }
        } else if (sc === 'settings') { settingsMenu.draw(90, 36); }
        else if (sc === 'bye') {
            ctx.fillStyle = `rgba(0,0,0,${Math.min(0.85, this.byeT)})`; ctx.fillRect(0, 0, 480, 270);
            if (this.byeT > 0.3) { ctx.font = '28px "VT323", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('Спасибо, что играли!', 240, 128); ctx.font = '17px "VT323", monospace'; ctx.fillStyle = '#c8b8e0'; ctx.fillText('Теперь можно закрыть вкладку. Клик или Z: вернуться в меню', 240, 160); ctx.textAlign = 'left'; hit(0, 0, 480, 270, 'bye', null, clickZ); }
        }
        if (this.t < 0.8 && sc === 'splash' && this.firstOpen) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - this.t / 0.8).toFixed(2) + ')'; ctx.fillRect(0, 0, 480, 270); }
        if (sc === 'main' || sc === 'play') { ctx.font = '13px "VT323", monospace'; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.textAlign = 'center'; ctx.fillText('Стрелки и Z, либо мышь', 240, 264); ctx.textAlign = 'left'; }
    }
};
