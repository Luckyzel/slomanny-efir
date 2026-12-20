// ============================================================================
// VN: диалоги с живыми бюстами. Поза и выражение меняются по строкам, реакции собеседников,
// бип-цензура, авто-режим и скорость текста. Обычные NA/L-диалоги работают как раньше.
// ============================================================================
const V = (sp, text, expr, ex) => L(sp, text, expr, Object.assign({ vn: true }, ex || {}));
const VD = (text, ex) => V('dictor', text, 'normal', ex);          // Диктор: голос без лица
SPEAKER_VOICE.dictor = 'dictor'; VOICE2.dictor = [310, 8, 'sine', 0.05, 0.05];
if (settings.textSpeed === undefined) settings.textSpeed = 1;
if (settings.autoText === undefined) settings.autoText = false;

const VN = { slots: { L: null, C: null, R: null }, sp: {}, expr: {}, pose: {}, enter: {}, lineT: 0, auto: 0, prevVis: 0, clearPending: false };
const VN_SLOT = { nadya: 'L', wpnz: 'C', puzzles: 'R' }, VN_X = { L: 84, C: 240, R: 396 };
const VN_NAME = { nadya: 'НАДЯ', puzzles: 'MR. PUZZLES', wpnz: 'WPNZ', dictor: 'ДИКТОР', none: '' };
const VN_ACC = { nadya: '#ffb0d0', puzzles: '#ff5ca8', wpnz: '#42e8ff', dictor: '#8ff0ff' };
function vnOnStage(c) { return VN.slots.L === c || VN.slots.C === c || VN.slots.R === c; }
function vnClear() { VN.slots = { L: null, C: null, R: null }; VN.expr = {}; VN.pose = {}; VN.enter = {}; VN.sp = {}; }
function vnPlace(c, slot) {
    for (const k of ['L', 'C', 'R']) if (VN.slots[k] === c) VN.slots[k] = null;
    VN.slots[slot] = c; VN.enter[c] = performance.now();
}
function vnApply(ln) {
    if (ln.put) for (const k in ln.put) { const c = ln.put[k]; if (c) vnPlace(c, k); else VN.slots[k] = null; }
    const sp = ln.speaker;
    if (sp && sp !== 'none' && sp !== 'dictor' && !vnOnStage(sp)) {
        let s = VN_SLOT[sp] || 'C'; if (VN.slots[s] && VN.slots[s] !== sp) s = ['C', 'L', 'R'].find(k => !VN.slots[k]) || s;
        vnPlace(sp, s);
    }
    if (ln.react) Object.assign(VN.expr, ln.react);
    if (sp && sp !== 'none') VN.pose[sp] = ln.pose || 'none';
    if (ln.poses) Object.assign(VN.pose, ln.poses);
}
// ---- крючки в dialogueSystem
(function () {
    const D = dialogueSystem;
    const _start = D.start; D.start = function (l, e) { VN.clearPending = false; return _start.call(this, l, e); };
    const _fin = D.finish; D.finish = function () { VN.clearPending = true; return _fin.call(this); };
    const _ll = D.loadLine; D.loadLine = function (i) {
        _ll.call(this, i);
        const ln = this.queue[i];
        this.charDelay = [0.055, 0.03, 0.012][settings.textSpeed] || 0.03;
        VN.lineT = 0; VN.auto = 0; VN.prevVis = 0;
        if (ln && ln.vn) {
            vnApply(ln);
            if (ln.speaker === 'dictor') this.parsedSegments.forEach(s => { if (s.color === '#ffffff') s.color = '#9ff4ff'; });
        }
    };
    const _inf = D.inferExpr; D.inferExpr = function (line) { return (line.vn && line.expr) ? line.expr : _inf.call(this, line); };
    const _up = D.update; D.update = function (dt) {
        const ln = this.queue[this.currentIndex];
        if (ln && ln.vn) {
            VN.lineT += dt;
            const typed = this.visibleChars >= this.totalPlainLength;
            if (typed && settings.autoText && !(ln.choices && ln.choices.length)) { VN.auto += dt; if (VN.auto > 0.9 + this.totalPlainLength * 0.025) justPressed['Enter'] = true; }
        }
        if (justPressed['KeyA']) { settings.autoText = !settings.autoText; saveSettings(); audio.playMenuMove(); }
        const before = this.visibleChars; _up.call(this, dt);
        if (ln && ln.vn && this.queue[this.currentIndex] === ln && this.visibleChars > before) {   // бип-цензура: тон на слове [БИП]
            const plain = this.parsedSegments.map(s => s.text).join('');
            let p = plain.indexOf('[БИП]');
            while (p >= 0) { if (before <= p + 1 && this.visibleChars > p + 1) { audio.playTone({ freq: 1000, type: 'sine', duration: 0.42, vol: 0.09 }); } p = plain.indexOf('[БИП]', p + 1); }
        }
    };
    const _draw = D.draw; D.draw = function () {
        const ln = this.queue[this.currentIndex];
        if (ln && ln.vn) vnDraw(this, ln); else _draw.call(this);
    };
})();

// ---- крупные диалоговые позы. ЭТО НЕ игровой спрайт: мировая модель героя (atlas 'puzzles', 'wpnz') не меняется.
// Новая поза: добавить в атлас спрайт s_<герой>_<поза> и (по желанию) строку в map / rules ниже. Больше ничего менять не нужно.
// В реплике можно принудительно задать позу: V('puzzles', '...', 'normal', { spose: 'point' }).
const STAGE = {
    puzzles: {
        def: 'cross',            // спокойная уверенная поза со скрещёнными руками
        map: {
            normal: 'cross', happy: 'cross', wink: 'cross', smirk: 'cross', love: 'cross', read: 'cross', dim: 'cross', laugh: 'cross',
            angry: 'point', determined: 'point',                    // обвиняет, давит, требует
            glitch: 'creep',                                          // сбой, жуткая ухмылка
            shock: 'sit', scared: 'sit', hurt: 'sit',                 // сжался от испуга и боли
            sad: 'wide', tired: 'wide', tense: 'wide', confused: 'wide'   // руки разведены: не знаю, не понимаю, больно признавать
        },
        rules: [   // смысл реплики важнее названия эмоции
            { when: (e, t) => e === 'normal' && /\?\s*$/.test(t), pose: 'wide' },                   // вопрос без эмоции: развёл руками
            { when: (e, t) => e === 'happy' && /!{2,}/.test(t), pose: 'point' },                 // восторженный напор
            { when: (e, t) => (e === 'normal' || e === 'smirk') && /(не\s+смей|прекрати|хватит|стой)/i.test(t), pose: 'point' },
            { when: (e, t) => (e === 'normal' || e === 'sad') && /(боюсь|страшно|пожалуйста, не)/i.test(t), pose: 'sit' },
            { when: (e, t) => e === 'laugh' && /(ничего не\s+выйдет|доигрались|теперь\s+ты\s+моя?)/i.test(t), pose: 'creep' }
        ]
    }
};
function stagePose(c, e, line) {
    const st = STAGE[c], A = GAME_DATA.atlas; if (!st) return null;
    const has = n => !!(A['s_' + c + '_' + n] && A['s_' + c + '_' + n].w > 0);
    if (line && line.spose && has(line.spose)) return line.spose;
    let p = st.map[e] || st.def; const t = String((line && line.text) || '').replace(/\{[^}]*\}/g, '').replace(/\[БИП\]/g, '');
    for (const r of st.rules || []) if (r.when(e, t)) { p = r.pose; break; }
    return has(p) ? p : (has(st.def) ? st.def : null);
}
// ---- бюст
function vnBust(c, slot, line, speaking, typing) {
    const A = GAME_DATA.atlas, now = performance.now();
    const expr = speaking ? dialogueSystem.exprNow(line) : (VN.expr[c] || 'normal');
    if (speaking) VN.expr[c] = expr;
    const e = EXPR[expr] ? expr : (EXPR_ALIAS[expr] || 'normal'), E = EXPR[e];
    let key = null; for (const b of E.base) if (A['p_' + c + '_' + b]) { key = 'p_' + c + '_' + b; break; }
    if (!key) key = 'p_' + c + '_normal'; const m = A[key]; if (!m || !imgOk(ATLAS_IMG)) return;
    const pn = speaking ? stagePose(c, e, line) : ((VN.sp[c] && VN.sp[c].pose) || stagePose(c, e, null)), full = pn && A['s_' + c + '_' + pn] ? A['s_' + c + '_' + pn] : null;
    let blend = null;
    if (full) {   // плавная смена позы: короткое перекрёстное затухание и лёгкий «толчок»
        let st = VN.sp[c]; if (!st) st = VN.sp[c] = { pose: pn, prev: null, t0: -1e9 };
        if (st.pose !== pn) { st.prev = st.pose; st.pose = pn; st.t0 = now; }
        const kk = Math.min(1, (now - st.t0) / 180);
        if (kk < 1 && st.prev && A['s_' + c + '_' + st.prev]) blend = { m: A['s_' + c + '_' + st.prev], k: kk };
    }
    const f = (full || m).f[0], size = 112, k = Math.min(1, (now - (VN.enter[c] || 0)) / 320), ease = 1 - Math.pow(1 - k, 3);
    const pose = VN.pose[c] || 'none', cx0 = VN_X[slot], toward = slot === 'L' ? 1 : slot === 'R' ? -1 : 0;
    let dx = (E.dx || 0) + (1 - ease) * (slot === 'L' ? -70 : slot === 'R' ? 70 : 0), dy = (E.dy || 0) + (1 - ease) * 14, rot = E.tilt || 0, sy = E.sy || 1, flip = 1;
    if (E.hop) dy -= Math.abs(Math.sin(now / 160)) * E.hop * 3;
    if (E.shake) dx += Math.round(Math.sin(now / 28) * E.shake * 1.4);
    if (E.slow) dy += Math.sin(now / 700) * 2;
    if (stagePose(c, e, null) && !speaking) dy += Math.sin(now / 900 + c.length) * 1.2;   // дыхание неактивной позы
    if (speaking && typing) dy += Math.floor(now / 110) % 2 * 2;
    if (pose === 'lean') dx += toward * 16; else if (pose === 'back') dx -= toward * 12;
    else if (pose === 'turn') flip = -1; else if (pose === 'slump') { dy += 8; sy *= 0.9; rot += toward * -0.05; }
    else if (pose === 'nod') dy += Math.abs(Math.sin(now / 240)) * 5; else if (pose === 'bounce') dy -= Math.abs(Math.sin(now / 130)) * 7;
    else if (pose === 'shiver') dx += Math.round(Math.sin(now / 22) * 1.6); else if (pose === 'peek') { dx += toward * -6; rot += toward * 0.08; dy += 4; }
    const top = full ? 30 : 44, cx = full ? Math.max(full.w / 2 + 2, Math.min(478 - full.w / 2, cx0 + dx)) : cx0 + dx, cy = top + (full ? full.h : size) / 2 + dy;
    ctx.save(); ctx.globalAlpha = ease * (speaking ? 1 : 0.78); if (!speaking && 'filter' in ctx) ctx.filter = 'brightness(0.55)';
    if (!full) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(cx0, top + size + 4, 44, 6, 0, 0, 7); ctx.fill(); }   // тень на полу
    ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(flip, sy);
    if (c === 'nadya') { ctx.beginPath(); ctx.ellipse(0, 0, size * 0.47, size * 0.5, 0, 0, 7); ctx.clip(); }
    if (full) {
        const fw = full.w, fh = full.h, K = full.k || 1;
        if (e === 'glitch') { const seed = Math.floor(now / 80); for (let sl = 0; sl < fh; sl += 6) { const r = Math.sin(seed * 12.9898 + sl * 78.233) * 43758.5453, off = Math.round(((r - Math.floor(r)) - 0.5) * 8); ctx.drawImage(ATLAS_IMG, f[0], f[1] + sl * K, fw * K, Math.min(6, fh - sl) * K, -fw / 2 + off, -fh / 2 + sl, fw, Math.min(6, fh - sl)); } }
        else {
            const ga = ctx.globalAlpha, popk = blend ? blend.k : 1, pop = 1 + (1 - popk) * 0.035; ctx.scale(pop, pop);
            if (blend) { const pm = blend.m; ctx.globalAlpha = ga * (1 - blend.k); ctx.drawImage(ATLAS_IMG, pm.f[0][0], pm.f[0][1], pm.sw || pm.w, pm.sh || pm.h, -pm.w / 2, -pm.h / 2, pm.w, pm.h); ctx.globalAlpha = ga * blend.k; }
            ctx.drawImage(ATLAS_IMG, f[0], f[1], fw * K, fh * K, -fw / 2, -fh / 2, fw, fh); ctx.globalAlpha = ga;
        }
    } else if (e === 'glitch' && c !== 'nadya') {
        const seed = Math.floor(now / 80);
        for (let s = 0; s < size; s += 6) { const r = Math.sin(seed * 12.9898 + s * 78.233) * 43758.5453, off = Math.round(((r - Math.floor(r)) - 0.5) * 10); ctx.drawImage(ATLAS_IMG, f[0], f[1] + s * m.h / size, m.w, 6 * m.h / size, -size / 2 + off, -size / 2 + s, size, 6); }
    } else ctx.drawImage(ATLAS_IMG, f[0], f[1], m.w, m.h, -size / 2, -size / 2, size, size);
    if (E.tint && !full) { ctx.fillStyle = E.tint; ctx.fillRect(-size / 2, -size / 2, size, size); }
    ctx.restore();
    if (c === 'nadya') { ctx.save(); ctx.globalAlpha = ease * (speaking ? 1 : 0.7); ctx.translate(cx, cy); ctx.rotate(rot); ctx.strokeStyle = VN_ACC.nadya; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, size * 0.47, size * 0.5, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    return { cx: cx0 + dx, top: top + dy };
}
const EMOTE_GLYPH = { '!': '!', '?': '?', '...': '…', note: '♪', sweat: '’', heart: '♥' };
function vnEmote(g, x, y) {
    const b = Math.round(Math.sin(performance.now() / 120) * 2), s = EMOTE_GLYPH[g] || g; y += b;
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 11, y - 12, 22, 20); ctx.fillRect(x - 3, y + 8, 6, 4); ctx.fillStyle = '#14102a'; ctx.fillRect(x - 10, y - 11, 20, 18);
    drawCrisp(s, x, y + 5, 18, g === '!' ? '#ff5c5c' : g === 'heart' ? '#ff7ab0' : '#ffe94a', 'center');
}

function vnDraw(D, line) {
    const sp = line.speaker, dict = sp === 'dictor', typing = D.visibleChars < D.totalPlainLength, typed = !typing;
    const g = ctx.createLinearGradient(0, 0, 0, 270); g.addColorStop(0, 'rgba(6,4,18,.38)'); g.addColorStop(1, 'rgba(6,4,18,.72)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 270);
    let spk = null;
    ['L', 'R', 'C'].forEach(slot => { const c = VN.slots[slot]; if (!c || c === sp) return; vnBust(c, slot, line, false, false); });
    ['L', 'C', 'R'].forEach(slot => { const c = VN.slots[slot]; if (c && c === sp) spk = Object.assign({ c }, vnBust(c, slot, line, true, typing && D.pauseT <= 0)); });
    if (spk && line.emote && VN.lineT < 1.6) vnEmote(line.emote, spk.cx + 48, spk.top + 8);
    if (line.emoteFor) for (const c in line.emoteFor) { const s = ['L', 'C', 'R'].find(k => VN.slots[k] === c); if (s && VN.lineT < 1.6) vnEmote(line.emoteFor[c], VN_X[s] + 48, 52); }
    // коробка
    const bx = 16, bw = 448, tx = bx + 16, maxW = bw - 32, chs = line.choices && line.choices.length ? line.choices : null;
    const textH = D.measureLines(maxW) * 17, bh = Math.max(74, 26 + textH + (chs ? chs.length * 17 + 8 : 0)), by = 262 - bh;
    const acc = dict ? VN_ACC.dictor : (VN_ACC[sp] || '#ff5ca8');
    panel(bx, by, bw, bh, { accent: acc, top: dict ? '#082030' : undefined, bot: dict ? '#03080f' : undefined });
    const nm = line.name !== undefined ? line.name : (VN_NAME[sp] !== undefined ? VN_NAME[sp] : '');
    if (nm) { ctx.font = '16px "VT323", monospace'; const nw = Math.round(ctx.measureText(nm).width) + 20; ctx.fillStyle = acc; ctx.fillRect(bx + 14, by - 12, nw, 18); ctx.fillStyle = '#0a0618'; ctx.fillRect(bx + 16, by - 10, nw - 4, 14); drawCrisp(nm, bx + 24, by + 2, 16, acc); }
    D.drawText(tx, by + 22, maxW, 17);
    if (typed && chs) {
        ctx.font = '16px "VT323", monospace';
        chs.forEach((c, i) => {
            const cy = by + 26 + textH + i * 17;
            hit(tx - 4, cy - 12, maxW + 4, 17, 'ch' + i, () => { D.choiceIndex = i; }, () => { D.choiceIndex = i; press('Enter'); });
            if (i === D.choiceIndex) { ctx.fillStyle = 'rgba(255,255,0,.1)'; ctx.fillRect(tx - 4, cy - 12, maxW + 4, 17); drawPixelHeart(tx + 2, cy - 8, 8); ctx.fillStyle = '#ffff00'; } else ctx.fillStyle = '#fff';
            ctx.fillText(c.label, tx + 16, cy);
        });
    } else if (typed && !chs && Math.floor(performance.now() / 400) % 2 === 0) {
        ctx.fillStyle = acc; ctx.fillRect(bx + bw - 24, by + bh - 14, 8, 4); ctx.fillRect(bx + bw - 23, by + bh - 10, 6, 2); ctx.fillRect(bx + bw - 21, by + bh - 8, 2, 2);
    }
    if (settings.autoText) drawCrisp('АВТО', 462, 14, 14, '#7dff9a', 'right');
    else if (!F('vnHint')) { drawCrisp('A — авто-режим', 462, 14, 13, '#9a90b8', 'right'); if (VN.lineT > 2.5) setF('vnHint'); }
}
// чистим сцену, когда диалог закончился и новый не начался
(function () {
    const _dw = drawOverworld; drawOverworld = function (t) { if (VN.clearPending && gameState.mode !== 'DIALOGUE') { vnClear(); VN.clearPending = false; } _dw(t); };
})();

// ---- настройки: скорость текста и авто-режим
(function () {
    const S = settingsMenu, SPEEDS = ['Медленно', 'Обычно', 'Быстро'];
    S.items = () => ['full', 'music', 'sfx', 'autorun', 'speed', 'auto', 'back'];
    const _adj = S.adjust; S.adjust = function (d) {
        const k = this.items()[this.idx];
        if (k === 'speed') { settings.textSpeed = (settings.textSpeed + d + 3) % 3; saveSettings(); audio.playMenuMove(); }
        else if (k === 'auto') { settings.autoText = !settings.autoText; saveSettings(); }
        else _adj.call(this, d);
    };
    S.update = function () {
        const n = 7, k = this.items()[this.idx];
        if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.idx = (this.idx + n - 1) % n; audio.playMenuMove(); }
        else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.idx = (this.idx + 1) % n; audio.playMenuMove(); }
        else if (justPressed['ArrowLeft'] || justPressed['KeyA']) this.adjust(-1);
        else if (justPressed['ArrowRight'] || justPressed['KeyD']) this.adjust(1);
        else if (isCancel()) this.back();
        else if (isConfirm()) { if (k === 'back') this.back(); else if (k !== 'music' && k !== 'sfx') this.adjust(1); }
    };
    S.draw = function () {
        const x = 90, y = 8, w = 300, rowH = 27; panel(x, y, w, 250, { accent: '#42e8ff' });
        ctx.font = '20px "VT323", monospace'; ctx.fillStyle = '#42e8ff'; ctx.textAlign = 'center'; ctx.fillText('НАСТРОЙКИ', x + w / 2, y + 24); ctx.textAlign = 'left';
        const rows = [['Полный экран', 'full'], ['Музыка', 'music'], ['Звуки', 'sfx'], ['Автобег', 'autorun'], ['Скорость текста', 'speed'], ['Авто-диалоги', 'auto'], ['Назад', 'back']];
        rows.forEach(([lab, k], i) => {
            const ry = y + 36 + i * rowH, act = this.idx === i, slider = k === 'music' || k === 'sfx';
            hit(x + 8, ry, w - 16, rowH - 4, 'set' + i, () => { this.idx = i; }, () => { if (k === 'back') this.back(); else if (!slider) this.adjust(1); }, slider ? (p) => {
                const v = Math.round(Math.max(0, Math.min(1, (p.x - (x + 150)) / 120)) * 10) / 10; if (k === 'music') setMusicVol(v); else setSfxVol(v); } : null);
            ctx.fillStyle = act ? 'rgba(255,233,74,.12)' : 'rgba(255,255,255,.04)'; ctx.fillRect(x + 8, ry, w - 16, rowH - 4);
            if (act) drawPixelHeart(x + 14, ry + 7, 8);
            ctx.font = '17px "VT323", monospace'; ctx.fillStyle = act ? '#ffe94a' : '#fff'; ctx.fillText(lab, x + 30, ry + 16);
            if (k === 'full' || k === 'autorun' || k === 'auto') {
                const on = k === 'full' ? settings.full : k === 'auto' ? settings.autoText : settings.autorun;
                ctx.fillStyle = on ? '#2a7a3a' : '#3a2a4a'; ctx.fillRect(x + 190, ry + 3, 44, 16); ctx.strokeStyle = on ? '#7dff9a' : '#8a7aa8'; ctx.lineWidth = 1; ctx.strokeRect(x + 190.5, ry + 3.5, 43, 15);
                ctx.fillStyle = '#fff'; ctx.fillRect(on ? x + 216 : x + 194, ry + 6, 14, 10);
                ctx.font = '14px "VT323", monospace'; ctx.fillStyle = on ? '#7dff9a' : '#b0a0c8'; ctx.fillText(on ? 'ВКЛ' : 'ВЫКЛ', x + 240, ry + 16);
            } else if (slider) {
                const v = k === 'music' ? settings.music : settings.sfx;
                ctx.fillStyle = '#2a2040'; ctx.fillRect(x + 150, ry + 7, 120, 8); ctx.fillStyle = k === 'music' ? '#ff5ca8' : '#42e8ff'; ctx.fillRect(x + 150, ry + 7, Math.round(120 * v), 8);
                ctx.fillStyle = '#fff'; ctx.fillRect(x + 148 + Math.round(120 * v), ry + 3, 4, 16);
                ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#c8b8e0'; ctx.fillText(Math.round(v * 100) + '%', x + 276, ry + 16);
            } else if (k === 'speed') { ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#9ad8ff'; ctx.fillText('< ' + SPEEDS[settings.textSpeed] + ' >', x + 190, ry + 16); }
        });
        ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#8a7aa8'; ctx.textAlign = 'center'; ctx.fillText('Стрелки: выбор и изменение. X: назад', x + w / 2, y + 244); ctx.textAlign = 'left';
    };
})();
