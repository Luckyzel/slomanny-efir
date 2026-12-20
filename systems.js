
// ----------------------------------------------------------------------------
// СИСТЕМЫ: затемнение, табличка комнаты, меню паузы, ритм-игра, готовка
// ----------------------------------------------------------------------------
function wrapLines(text, maxW, font) {
    ctx.font = font || '15px "VT323", monospace';
    const out = []; let line = '';
    for (const w of text.replace(/\{\/?[a-z]+\}/g, '').split(' ')) {
        const t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
}
const fade = {
    t: 0, phase: null, dur: 0.3, apply: null, after: null,
    begin(apply, after) { this.phase = 'out'; this.t = 0; this.apply = apply; this.after = after; gameState.mode = 'FADE'; },
    update(dt) {
        this.t += dt;
        if (this.phase === 'out' && this.t >= this.dur) { this.apply(); this.phase = 'in'; this.t = 0; }
        else if (this.phase === 'in' && this.t >= this.dur) { this.phase = null; gameState.mode = 'OVERWORLD'; const a = this.after; this.after = null; if (a) a(); }
    },
    alpha() { return this.phase === 'out' ? Math.min(1, this.t / this.dur) : Math.max(0, 1 - this.t / this.dur); }
};
const titleCard = { text: '', t: 99, show(s) { this.text = s; this.t = 0; } };
function drawTitleCard(dt) {
    if (titleCard.t > 2.6) return;
    titleCard.t += dt;
    const t = titleCard.t, a = Math.min(1, t / 0.3, (2.6 - t) / 0.5);
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = '18px "VT323", monospace';
    const w = ctx.measureText(titleCard.text).width + 28, x = Math.round(240 - w / 2);
    ctx.fillStyle = '#000'; ctx.fillRect(x, 28, w, 26); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, 29, w - 2, 24);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(titleCard.text, 240, 47); ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
}

// ---- меню на X
const pauseMenu = {
    idx: 0, items: ['ПРЕДМЕТЫ', 'ЦЕЛЬ', 'РИСУНКИ', 'СТАТУС', 'АЛЬБОМ', 'МИЛОТА', 'ДОСТИЖЕНИЯ', 'НАСТРОЙКИ', 'В МЕНЮ'], msg: '', foc: false, fidx: 0, quitAsk: false,
    open() { gameState.mode = 'PAUSE'; this.idx = 0; this.msg = ''; this.foc = false; this.quitAsk = false; audio.playMenuConfirm(); },
    update() {
        const N = this.items.length, up = justPressed['ArrowUp'] || justPressed['KeyW'], dn = justPressed['ArrowDown'] || justPressed['KeyS'];
        if (this.foc) {
            const L = foodList(), n = L.length;
            if (!n) { this.foc = false; return; }
            this.fidx = Math.min(this.fidx, n - 1);
            if (up) { this.fidx = (this.fidx + n - 1) % n; audio.playMenuMove(); this.msg = ''; }
            else if (dn) { this.fidx = (this.fidx + 1) % n; audio.playMenuMove(); this.msg = ''; }
            else if (isCancel()) { this.foc = false; this.msg = ''; }
            else if (isConfirm()) {
                if (gameState.hp >= gameState.maxHp) this.msg = 'HP и так полное. Приберегите на бой.';
                else this.msg = eatFood(L[this.fidx], false);
            }
            return;
        }
        if (isCancel()) { gameState.mode = 'OVERWORLD'; return; }
        if (up) { this.idx = (this.idx + N - 1) % N; audio.playMenuMove(); this.msg = ''; this.quitAsk = false; }
        else if (dn) { this.idx = (this.idx + 1) % N; audio.playMenuMove(); this.msg = ''; this.quitAsk = false; }
        else if (isConfirm() && this.idx === 4) { albumSystem.openBrowse('PAUSE'); }
        else if (isConfirm() && this.idx === 6) { achScreen.open('PAUSE'); }
        else if (isConfirm() && this.idx === 7) { settingsMenu.open('PAUSE'); }
        else if (isConfirm() && this.idx === 8) {
            if (!this.quitAsk) { this.quitAsk = true; this.msg = 'Несохранённый прогресс пропадёт. Z ещё раз: выйти.'; }
            else { this.quitAsk = false; titleSystem.open('main'); }
        }
        else if (isConfirm() && this.idx === 0) {
            if (!foodList().length) this.msg = 'Еды нет. Ищите в кладовках и автоматах.';
            else { this.foc = true; this.fidx = 0; this.msg = ''; audio.playMenuConfirm(); }
        }
    },
    rowY(i) { return 36 + i * 20 + (i >= 3 ? 6 : 0) + (i >= 7 ? 6 : 0); },
    draw() {
        panel(40, 26, 400, 214, { accent: '#ff5ca8' });
        this.items.forEach((s, i) => {
            const y = this.rowY(i), act = i === this.idx && !this.foc, sel = i === this.idx;
            hit(46, y, 122, 19, 'pm' + i, () => { if (!this.foc) { this.idx = i; this.quitAsk = false; } }, () => { this.foc = false; this.idx = i; clickZ(); });
            if (sel) { ctx.fillStyle = act ? 'rgba(255,92,168,.28)' : 'rgba(255,255,255,.08)'; ctx.fillRect(46, y, 122, 19); ctx.fillStyle = act ? '#ff5ca8' : '#8a7aa8'; ctx.fillRect(46, y, 2, 19); }
            if (act) drawPixelHeart(54, y + 5, 8);
            drawCrisp(s, 68, y + 14, 15, act ? '#ffe94a' : (i === 8 ? '#c89' : sel ? '#e8e0ff' : '#d8d0ec'));
            if (i === 2 || i === 6) { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(50, y + 22, 114, 1); }
        });
        ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(174, 36, 1, 192);
        const x = 188; let y = 44; const p = gameState;
        const row = (s, col, sz) => { drawCrisp(s, x, y + 12, sz || 15, col || '#fff'); y += 20; };
        const head = (s) => { drawCrisp(s, x, y + 12, 17, '#ffe94a'); y += 26; };
        const bar = (v, mx, bx, by, bw, col) => { ctx.fillStyle = '#1c1430'; ctx.fillRect(bx, by, bw, 7); ctx.fillStyle = col; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, Math.min(1, v / mx))), 7); };
        if (this.idx === 0) {
            const L = foodList(); head('Еда');
            if (!L.length) { row('Пока пусто.', '#9ab'); row('Еда лежит в кладовках и шкафчиках.', '#7a8aa8', 13); }
            L.forEach((id, i) => {
                const ry = 70 + i * 21, sel = this.foc && i === this.fidx;
                hit(184, ry, 244, 20, 'pf' + i, () => { if (this.foc) this.fidx = i; }, () => { this.foc = true; this.fidx = i; clickZ(); });
                if (sel) { ctx.fillStyle = 'rgba(255,233,74,.14)'; ctx.fillRect(184, ry, 244, 20); drawPixelHeart(188, ry + 6, 8); }
                drawFoodIcon(id, 204, ry + 1); drawCrisp(FOODS[id].n, 228, ry + 14, 15, sel ? '#ffe94a' : '#fff'); drawCrisp('x' + foodCount(id), 420, ry + 14, 15, '#ffb02a', 'right');
            });
            const cur = this.foc ? L[this.fidx] : L[0];
            if (cur) { wrapLines(FOODS[cur].d + ' Лечит ' + FOODS[cur].heal + '.', 236, '13px "VT323", monospace').forEach((l, k) => drawCrisp(l, 190, 200 + k * 13, 13, '#9ad8ff')); }
            if (this.msg) wrapLines(this.msg, 236, '14px "VT323", monospace').forEach((l, k) => drawCrisp(l, 190, 220 + k * 13, 13, this.quitAsk ? '#ff9a6a' : '#7dff9a'));
            else if (L.length) drawCrisp(this.foc ? 'Z: съесть     X: назад' : 'Z: выбрать', 420, 233, 12, '#7a7a98', 'right');
        } else if (this.idx === 1) {
            head('Сейчас');
            wrapLines(goalHint() + '.', 236, '15px "VT323", monospace').forEach(l => row(l.charAt(0).toUpperCase() + l.slice(1), '#fff'));
        } else if (this.idx === 2) { if (this.drawInk) this.drawInk(); }
        else if (this.idx === 3) {
            head(p.name + '  ·  LV ' + p.lv);
            drawCrisp('HP', x, y + 8, 14, '#ffe94a'); bar(p.hp, p.maxHp, x + 30, y, 120, p.hp / p.maxHp > .3 ? '#ffe94a' : '#ff4a4a'); drawCrisp(p.hp + ' / ' + p.maxHp, x + 160, y + 8, 14, '#fff'); y += 20;
            drawCrisp('EXP', x, y + 8, 14, '#9ad8ff'); bar(p.exp, expNeeded(), x + 30, y, 120, '#6ac0ff'); drawCrisp(p.exp + ' / ' + expNeeded(), x + 160, y + 8, 14, '#fff'); y += 28;
            row('Время   ' + formatPlayTime(p.playTimeSeconds), '#d8d0ec'); row('Смерти   ' + p.stats.deaths, '#d8d0ec'); row('Сохранения   ' + p.savedCount, '#d8d0ec');
            const kt = killTier(); row(kt ? ['', 'Эфир потемнел', 'Эфир сгущается', 'Эфир тебя не узнаёт'][Math.min(3, kt)] : 'Пощады   ' + p.stats.mercies, kt ? '#ff7a7a' : '#d8d0ec');
        } else if (this.idx === 4) { head('Альбом'); row('Кадров: ' + momentsFound() + ' / 9', '#ff9ac8'); row('Z: открыть', '#7a8aa8', 13); }
        else if (this.idx === 5) {
            head('Милота  ' + cuteCount() + ' / 8');
            Object.keys(CUTE_INFO).forEach((k, i) => { const cx2 = 190 + (i % 4) * 58, cy2 = 78 + Math.floor(i / 4) * 54, got = F(k);
                ctx.fillStyle = got ? 'rgba(255,154,200,.14)' : 'rgba(255,255,255,.04)'; ctx.fillRect(cx2, cy2, 50, 46); ctx.fillStyle = got ? '#ff9ac8' : '#3a3a50'; ctx.fillRect(cx2, cy2, 50, 1); ctx.fillRect(cx2, cy2 + 45, 50, 1);
                if (got) drawSpr(CUTE_INFO[k][1], 0, cx2 + 17, cy2 + 13); else drawCrisp('?', cx2 + 25, cy2 + 30, 20, '#4a4a62', 'center'); });
            drawCrisp(cuteCount() >= 8 ? 'Коллекция собрана!' : (cuteCount() >= 4 ? 'До награды: ' + (8 - cuteCount()) : 'Награда за 4: +3 HP'), 190, 200, 14, '#c8b8e0');
        } else if (this.idx === 6) { head('Достижения'); row('Получено: ' + achCount() + ' / ' + ACHS.length, '#ffe94a'); row('Z: открыть список', '#7a8aa8', 13); }
        else if (this.idx === 7) { head('Настройки'); row('Звук, музыка, экран, автобег', '#9ad8ff', 14); row('Z: открыть', '#7a8aa8', 13); }
        else { head('В главное меню'); if (this.msg) wrapLines(this.msg, 236, '15px "VT323", monospace').forEach(l => row(l, '#ff9a6a')); else row('Несохранённое пропадёт.', '#c8b8e0'); }
    }
};

// ---- ритм-игра DJ Баг (4 дорожки в перспективе, оценки, комбо, финальная оценка)
const rhythmSystem = {
    notes: [], t: -2.2, hits: 0, miss: 0, total: 0, judge: '', judgeT: 0, judgeC: '#fff', endT: 0, lanePress: [0, 0, 0, 0], laneFlash: [0, 0, 0, 0], onEnd: null,
    combo: 0, maxCombo: 0, perfects: 0, score: 0, parts: [], beat: 0.46, shake: 0,
    keys: [['ArrowLeft', 'KeyA'], ['ArrowDown', 'KeyS'], ['ArrowUp', 'KeyW'], ['ArrowRight', 'KeyD']], cols: ['#ff5ca8', '#42e8ff', '#7dff9a', '#ffe94a'],
    start(onEnd) {
        gameState.mode = 'RHYTHM'; this.onEnd = onEnd; this.t = -2.2; this.hits = 0; this.miss = 0; this.judge = ''; this.endT = 0; this.combo = 0; this.maxCombo = 0; this.perfects = 0; this.score = 0; this.parts = [];
        const H = killRoute(); this.thr = H ? 0.85 : 0.6; this.fall = H ? 1.0 : 1.45;
        const bpm = H ? 150 : 124; this.beat = 60 / bpm; const step = this.beat / 2;
        const P = ['x.x.x.x.x.x.x.x.', 'x.xxx.x.x.xxx.x.', 'xx.xx.xxx.x.xx.x', 'x.x.xxxxx.x.xxx.', 'xxx.x.xxxx.xx.x.', 'x.xx.xxxxxxxxx..'];
        let seed = 7, last = -1, rep = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        this.notes = [];
        P.forEach((ph, p) => { for (let i = 0; i < 16; i++) if (ph[i] === 'x') {
            let l = Math.floor(rnd() * 4); if (l === last) { rep++; if (rep >= 2) l = (l + 1 + Math.floor(rnd() * 3)) % 4; } else rep = 0; last = l;
            this.notes.push({ t: 1.2 + (p * 16 + i) * step, l, done: false });
        } });
        this.total = this.notes.length; this.span = this.notes[this.notes.length - 1].t;
    },
    burst(l, c, n) { const x = this.px(l, 210, 0); for (let i = 0; i < n; i++) this.parts.push({ x, y: 208, vx: (Math.random() - 0.5) * 120, vy: -30 - Math.random() * 90, life: 0.45 + Math.random() * 0.3, c }); },
    update(dt) {
        this.t += dt; this.judgeT -= dt; this.shake = Math.max(0, this.shake - dt);
        this.lanePress = this.lanePress.map(v => Math.max(0, v - dt)); this.laneFlash = this.laneFlash.map(v => Math.max(0, v - dt));
        this.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt; }); this.parts = this.parts.filter(p => p.life > 0);
        if (isCancel() && this.endT === 0) { this.finish(false, true); return; }
        for (let l = 0; l < 4; l++) {
            if (!this.keys[l].some(k => justPressed[k])) continue;
            this.lanePress[l] = 0.14;
            let best = null;
            for (const n of this.notes) if (!n.done && n.l === l && Math.abs(n.t - this.t) < 0.22 && (!best || Math.abs(n.t - this.t) < Math.abs(best.t - this.t))) best = n;
            if (best) {
                best.done = true; best.hit = true; this.hits++; this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
                const d = Math.abs(best.t - this.t), perfect = d < 0.07;
                if (perfect) { this.perfects++; this.score += 300; this.judge = 'ИДЕАЛЬНО!'; this.judgeC = '#ffe94a'; this.burst(l, '#ffffff', 12); } else if (d < 0.13) { this.score += 200; this.judge = 'ХОРОШО'; this.judgeC = '#7dff9a'; this.burst(l, this.cols[l], 7); } else { this.score += 100; this.judge = 'НЕТОЧНО'; this.judgeC = '#9ad8ff'; this.burst(l, this.cols[l], 4); }
                this.judgeT = 0.5; this.laneFlash[l] = 0.25;
                audio.playTone({ freq: [330, 392, 494, 587][l] * (perfect ? 2 : 1), type: 'triangle', duration: 0.1, vol: 0.1 });
            }
        }
        for (const n of this.notes) if (!n.done && n.t + 0.22 < this.t) { n.done = true; this.miss++; this.combo = 0; this.judge = 'МИМО'; this.judgeC = '#ff6a6a'; this.judgeT = 0.5; this.shake = 0.18; }
        if (this.notes.every(n => n.done)) { this.endT += dt; if (this.endT > 2.6 || (this.endT > 0.8 && isConfirm())) this.finish(this.hits / this.total >= this.thr, false); }
    },
    finish(win, quit) { gameState.mode = 'OVERWORLD'; const cb = this.onEnd; this.onEnd = null; cb(win, quit, this.hits, this.total); },
    // положение дорожки l на высоте y (перспектива): возвращает центр x, второй параметр — масштаб
    px(l, y) { const k = Math.max(0, Math.min(1, (y - 40) / 170)), w = 124 + 112 * k; return 240 - w / 2 + (l + 0.5) * w / 4; },
    lw(y) { const k = Math.max(0, Math.min(1, (y - 40) / 170)); return (124 + 112 * k) / 4; },
    arrow(cx, cy, sz, l, fill, edge) {
        ctx.save(); ctx.translate(Math.round(cx), Math.round(cy)); ctx.rotate([-Math.PI / 2, Math.PI, 0, Math.PI / 2][l] + Math.PI / 2 * 0);   // 0 влево,1 вниз,2 вверх,3 вправо
        const s = Math.max(4, Math.round(sz));
        for (let pass = 0; pass < 2; pass++) { const g = pass === 0 ? 1 : 0, col = pass === 0 ? edge : fill;
            ctx.fillStyle = col;
            for (let k = 0; k < s; k++) { const half = k + (pass ? 0 : 1); ctx.fillRect(-half, -s + k - (pass ? 0 : 1) + Math.round(s * 0.2), half * 2 + 1, 1 + (pass ? 0 : 1)); }
            const sw = Math.round(s * 0.35) + (pass ? 0 : 1); ctx.fillRect(-sw, Math.round(s * 0.2), sw * 2 + 1, Math.round(s * 0.9) + (pass ? 0 : 1)); }
        ctx.restore();
    },
    draw() {
        const T = performance.now() / 1000, beatPh = ((this.t + 2.2) / this.beat) % 1, pulse = Math.max(0, 1 - beatPh * 2.2);
        ctx.save(); if (this.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 4), 0);
        // фон: ночной клуб, вспышки в такт, эквалайзер
        ctx.fillStyle = '#080512'; ctx.fillRect(0, 0, 480, 270);
        const bg = ctx.createLinearGradient(0, 0, 0, 270); bg.addColorStop(0, '#1a0d33'); bg.addColorStop(1, '#0a0618'); ctx.fillStyle = bg; ctx.fillRect(0, 0, 480, 270);
        for (let i = 0; i < 24; i++) { const h = 14 + Math.abs(Math.sin(T * 2.6 + i * 0.7)) * 46 + pulse * 26; ctx.fillStyle = this.cols[i % 4]; ctx.globalAlpha = 0.16 + pulse * 0.1; ctx.fillRect(i * 20, 270 - h, 14, h); } ctx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const a = T * 0.7 + i * 2.1; ctx.fillStyle = this.cols[i]; ctx.globalAlpha = 0.07 + pulse * 0.05; ctx.beginPath(); ctx.moveTo(240 + Math.cos(a) * 160, 0); ctx.lineTo(240 + Math.cos(a) * 160 - 26, 270); ctx.lineTo(240 + Math.cos(a) * 160 + 26, 270); ctx.fill(); } ctx.globalAlpha = 1;
        // дорожки-«шоссе»
        const topY = 40, hy = 210;
        for (let l = 0; l < 4; l++) {
            const x0t = this.px(l, topY) - this.lw(topY) / 2, x1t = this.px(l, topY) + this.lw(topY) / 2, x0b = this.px(l, 240) - this.lw(240) / 2, x1b = this.px(l, 240) + this.lw(240) / 2;
            ctx.fillStyle = (l % 2 ? '#150f26' : '#1b1431'); ctx.beginPath(); ctx.moveTo(x0t, topY); ctx.lineTo(x1t, topY); ctx.lineTo(x1b, 240); ctx.lineTo(x0b, 240); ctx.fill();
            if (this.laneFlash[l] > 0) { ctx.fillStyle = this.cols[l]; ctx.globalAlpha = this.laneFlash[l] * 1.6; ctx.beginPath(); ctx.moveTo(x0t, topY); ctx.lineTo(x1t, topY); ctx.lineTo(x1b, 240); ctx.lineTo(x0b, 240); ctx.fill(); ctx.globalAlpha = 1; }
        }
        ctx.strokeStyle = '#3a2d5c'; ctx.lineWidth = 1;
        for (let l = 0; l <= 4; l++) { const f = (y) => this.px(0, y) - this.lw(y) / 2 + l * this.lw(y); ctx.beginPath(); ctx.moveTo(f(topY) + 0.5, topY); ctx.lineTo(f(240) + 0.5, 240); ctx.stroke(); }
        // линия попадания и рецепторы
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.5 + pulse * 0.4; ctx.fillRect(Math.round(this.px(0, hy) - this.lw(hy) / 2), hy + 12, Math.round(this.lw(hy) * 4), 1); ctx.globalAlpha = 1;
        for (let l = 0; l < 4; l++) { const down = this.lanePress[l] > 0, c = this.cols[l]; this.arrow(this.px(l, hy), hy, down ? 11 : 10 + pulse * 1.5, l, down ? c : '#241a3a', down ? '#ffffff' : c); }
        // ноты
        const fall = this.fall || 1.45;
        for (const n of this.notes) {
            if (n.done && n.hit) continue;
            const y = hy - (n.t - this.t) / fall * (hy - topY); if (y < topY - 6 || y > 262) continue;
            const k = (y - topY) / (hy - topY), sz = 4 + 6.5 * Math.max(0.2, k), x = this.px(n.l, y);
            if (n.done) { ctx.globalAlpha = 0.3; this.arrow(x, y, sz, n.l, '#555', '#333'); ctx.globalAlpha = 1; continue; }
            const c = this.cols[n.l]; this.arrow(x, y, sz, n.l, c, '#ffffff');
        }
        // искры
        this.parts.forEach(p => { ctx.globalAlpha = Math.min(1, p.life * 3); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }); ctx.globalAlpha = 1;
        // DJ Баг слева
        const bob = Math.round(Math.sin(T * 8) * pulse * 3 - pulse * 3);
        ctx.fillStyle = '#12091f'; ctx.fillRect(14, 36, 76, 98); ctx.strokeStyle = this.cols[Math.floor(T * 2) % 4]; ctx.lineWidth = 2; ctx.strokeRect(14, 36, 76, 98);
        drawPortrait(24, 46 + bob, 56, 'djbug', this.combo >= 8 ? 'happy' : (this.miss > this.hits ? 'tense' : 'normal'), { talk: this.combo > 0 });
        drawCrisp('DJ БАГ', 52, 128, 14, '#ffffff', 'center');
        // правая панель: очки, комбо, прогресс к цели
        ctx.fillStyle = '#12091f'; ctx.fillRect(390, 36, 76, 98); ctx.strokeStyle = '#6a4aff'; ctx.strokeRect(390, 36, 76, 98);
        drawCrisp('ОЧКИ', 428, 52, 13, '#9a9ac0', 'center'); drawCrisp(String(this.score), 428, 70, 19, '#ffe94a', 'center');
        drawCrisp('КОМБО', 428, 90, 13, '#9a9ac0', 'center'); drawCrisp('x' + this.combo, 428, 110 + (this.combo > 0 && this.judgeT > 0.35 ? -1 : 0), 22, this.combo >= 10 ? '#ff5ca8' : '#ffffff', 'center');
        // шкала попаданий и порог
        const bx = 100, bw = 280, acc = this.total ? this.hits / this.total : 0;
        ctx.fillStyle = '#12091f'; ctx.fillRect(bx, 12, bw, 10); ctx.fillStyle = acc >= this.thr ? '#7dff9a' : '#ff5ca8'; ctx.fillRect(bx + 1, 13, Math.round((bw - 2) * Math.min(1, this.hits / this.total)), 8);
        ctx.fillStyle = '#fff'; ctx.fillRect(bx + Math.round(bw * this.thr), 9, 2, 16); ctx.strokeStyle = '#6a4aff'; ctx.strokeRect(bx + 0.5, 12.5, bw - 1, 9);
        drawCrisp('цель ' + Math.round(this.thr * 100) + '%', bx + Math.round(bw * this.thr) + 4, 33, 12, '#ffffff');
        // оценка попадания
        if (this.judgeT > 0) { const k = Math.min(1, this.judgeT / 0.5), sc = 1 + (1 - k) * 0 , jy = 150 - (1 - k) * 8; drawCrisp(this.judge, 240, Math.round(jy), k > 0.8 ? 24 : 20, this.judgeC, 'center'); }
        // отсчёт и подсказка
        if (this.t < 0) { const n = Math.ceil(-this.t - 0.2); if (n > 0 && n <= 3) drawCrisp(String(n), 240, 140, 56, '#ffffff', 'center'); else if (this.t > -0.4) drawCrisp('СТАРТ!', 240, 140, 34, '#ffe94a', 'center'); drawCrisp('Стрелки / WASD по дорожкам, X — сдаться', 240, 252, 14, '#9a9ac0', 'center'); }
        else drawCrisp('Попаданий: ' + this.hits + ' / ' + this.total, 240, 258, 14, '#ffe94a', 'center');
        ctx.restore();
        // итог
        if (this.endT > 0) {
            const acc2 = this.hits / this.total, rank = acc2 >= 0.95 && this.miss <= 1 ? 'S' : acc2 >= 0.8 ? 'A' : acc2 >= this.thr ? 'B' : 'C', rc = { S: '#ffe94a', A: '#7dff9a', B: '#9ad8ff', C: '#ff6a6a' }[rank];
            const k = Math.min(1, this.endT / 0.4); ctx.fillStyle = '#0c0718'; ctx.fillRect(86, Math.round(90 - 10 * (1 - k)), 308, 100); ctx.strokeStyle = rc; ctx.lineWidth = 2; ctx.strokeRect(86, Math.round(90 - 10 * (1 - k)), 308, 100);
            drawCrisp(this.hits / this.total >= this.thr ? 'ТРЕК ПРОЙДЕН!' : 'НЕ ХВАТИЛО ДО ЦЕЛИ', 240, 112, 18, '#ffffff', 'center');
            drawCrisp(rank, 140, 168, 56, rc, 'center');
            drawCrisp('Попаданий: ' + this.hits + ' / ' + this.total, 296, 134, 14, '#cfe', 'center'); drawCrisp('Идеально: ' + this.perfects, 296, 152, 14, '#ffe94a', 'center');
            drawCrisp('Макс. комбо: x' + this.maxCombo, 296, 170, 14, '#ff9ac8', 'center'); drawCrisp('Очки: ' + this.score, 296, 186, 14, '#ffffff', 'center');
        }
    }
};

// ---- готовка Шефа
const COOK_ROUNDS = [
    { name: 'Нарезать помидор', need: 3, speed: 1.1, w: 0.26, hint: 'Z — удар ножом, когда метка в зелёной зоне' },
    { name: 'Посолить', need: 2, speed: 1.4, w: 0.22, hint: 'Z — щепотка, когда метка в зоне' },
    { name: 'Поджарить хлеб', need: 1, speed: 1.0, w: 0.16, hint: 'Z — снять с огня, когда хлеб золотистый' }
];
const cookSystem = {
    r: 0, hitsLeft: 0, pos: 0, dir: 1, zone: 0.5, misses: 0, totalMiss: 0, msg: '', msgT: 0, wait: 0, onEnd: null, flash: 0,
    start(onEnd) { gameState.mode = 'COOK'; this.onEnd = onEnd; this.r = 0; this.totalMiss = 0; this.setup(); },
    setup() { const R = COOK_ROUNDS[this.r]; this.hitsLeft = R.need; this.pos = 0; this.dir = 1; this.misses = 0; this.zone = 0.3 + Math.random() * 0.4; this.msg = R.hint; this.msgT = 0; this.wait = 0; },
    cw(R) { return R.w * (killRoute() ? 0.6 : 1) + this.misses * 0.06; },
    update(dt) {
        const R = COOK_ROUNDS[this.r];
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { if (this.r >= COOK_ROUNDS.length - 1 && this.hitsLeft <= 0) { gameState.mode = 'OVERWORLD'; const cb = this.onEnd; this.onEnd = null; cb(this.totalMiss); return; } if (this.hitsLeft <= 0) { this.r++; this.setup(); } } return; }
        if (isCancel()) { gameState.mode = 'OVERWORLD'; const cb = this.onEnd; this.onEnd = null; cb(-1); return; }
        this.pos += this.dir * dt * R.speed * (killRoute() ? 1.5 : 1) * (1 + (R.need - this.hitsLeft) * 0.2); if (this.pos > 1) { this.pos = 1; this.dir = -1; } if (this.pos < 0) { this.pos = 0; this.dir = 1; }
        if (isConfirm()) {
            const w = this.cw(R);
            if (Math.abs(this.pos - this.zone) <= w / 2) { this.hitsLeft--; audio.playPickup(); this.msg = this.hitsLeft > 0 ? 'Отлично! Ещё!' : 'Готово!'; this.zone = 0.2 + Math.random() * 0.6; this.misses = 0; if (this.hitsLeft <= 0) this.wait = 0.9; }
            else { this.misses++; this.totalMiss++; audio.playBump(); this.msg = pick(['Мимо!', 'Ой, не туда!', 'Шеф морщится...'], 'cm'); }
        }
    },
    draw() {
        const R = COOK_ROUNDS[this.r];
        ctx.fillStyle = '#2a1608'; ctx.fillRect(0, 0, 480, 270); ctx.fillStyle = '#4a2a14'; ctx.fillRect(0, 170, 480, 100);
        drawPortrait(24, 20, 56, 'chef', 'normal', { talk: true });
        ctx.font = '18px "VT323", monospace'; ctx.fillStyle = '#ffd35a'; ctx.fillText('ШАГ ' + (this.r + 1) + ' / 3: ' + R.name, 96, 40);
        ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#fff'; ctx.fillText(this.msg, 96, 62);
        const done = R.need - this.hitsLeft, cx = 240, cy = 130;
        if (this.r === 0) { ctx.fillStyle = '#d83a2a'; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#2a1608'; for (let i = 0; i < done; i++) ctx.fillRect(cx - 26 + (i + 1) * 13 - 1, cy - 28, 2, 56); ctx.fillStyle = '#5ab04a'; ctx.fillRect(cx - 3, cy - 32, 6, 6); }
        else if (this.r === 1) { ctx.fillStyle = '#e8c070'; ctx.fillRect(cx - 40, cy + 10, 80, 12); ctx.fillStyle = '#fff'; for (let i = 0; i < done * 12; i++) ctx.fillRect(cx - 36 + (i * 37) % 72, cy - 20 + (i * 17) % 30, 2, 2); }
        else { const k = this.pos; ctx.fillStyle = k < 0.3 ? '#f0e0b0' : k < 0.7 ? '#d89a3a' : '#3a2410'; if (Math.abs(this.pos - this.zone) <= this.cw(R) / 2) ctx.fillStyle = '#e0a838'; ctx.fillRect(cx - 34, cy - 14, 68, 28); ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 4; i++) ctx.fillRect(cx - 30 + i * 16, cy - 14, 3, 28); }
        const bx = 90, bw = 300, by = 196, w = this.cw(R) * bw;
        ctx.fillStyle = '#222'; ctx.fillRect(bx, by, bw, 22); ctx.fillStyle = '#4ac05a'; ctx.fillRect(bx + this.zone * bw - w / 2, by, w, 22);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, 22);
        ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(bx + this.pos * bw) - 2, by - 4, 4, 30);
        ctx.fillStyle = '#9a8'; ctx.font = '13px "VT323", monospace'; ctx.fillText('X — бросить', 24, 258);
    }
};
