// ============================================================================
// ФОТОАЛЬБОМ «ЭФИР-КАДРЫ»: 9 моментов. Открываются по ходу игры, в финале проявляются все.
// PHOTO_DATA подставляет build2.py (массив {w,h,uri}).
// ============================================================================
const MOMENTS = [
    { t: 'Эфир включился', c: 'Свет ловит кудри, а взгляд спрашивает: «и что дальше?»', hint: 'Найти в вестибюле' },
    { t: 'Вишнёвый кадр', c: 'Весна пробралась даже в телевизор. Особенно когда рядом столько розового.', hint: 'Найти в студии «Колесо Фортуны»' },
    { t: 'Тихий берег', c: 'Иногда эфиру нужна пауза. Горы, вода и ни одной помехи.', hint: 'Найти в архиве' },
    { t: 'Бабл-ти', c: 'Главная деталь любого пульта: стакан с трубочкой и очень серьёзное лицо.', hint: 'Найти в комнате отдыха' },
    { t: 'Австрийская улица', c: 'Отпуск, на который хочется вернуться. Было так классно, что даже асфальт улыбался.', hint: 'Найти в радиорубке' },
    { t: 'Клетчатый взгляд', c: 'Кудряшки, очки и выражение «я про вас всё знаю».', hint: 'Найти в закулисье' },
    { t: 'Разговор с лапшой', c: 'Серьёзная беседа с миской рамена. Лапша не выдержала.', hint: 'Найти на кухне' },
    { t: 'Ветер и велосипед', c: 'Кадр как из фильма: ветер в волосах и никакого сценария.', hint: 'Найти в мастерской багов' },
    { t: 'Самое тёплое', c: 'Всё самое важное случается не в студии, а рядом.', hint: 'Найти в обеденном зале' }
];
const PHOTO_IMGS = (typeof PHOTO_DATA !== 'undefined' ? PHOTO_DATA : []).map(p => { const im = new Image(); im.src = p.uri; im.w = p.w; im.h = p.h; return im; });
const ALBUM_SLOTS = [[84, 58, -6], [240, 54, 4], [396, 60, -3], [84, 124, 5], [240, 122, -4], [396, 126, 6], [84, 190, -5], [240, 192, 3], [396, 190, -6]];

const GALLERY_KEY = 'smg4_nadya_gallery';
function galleryHas(i) { try { return (JSON.parse(localStorage.getItem(GALLERY_KEY)) || []).includes(i); } catch (_) { return false; } }
function momOK(i) { return F('mom' + i) || galleryHas(i); }
function momentsFound() { let n = 0; for (let i = 0; i < MOMENTS.length; i++) if (momOK(i)) n++; return n; }
const momentToast = { i: -1, t: 0 };
function unlockMoment(i) {
    try { const a = JSON.parse(localStorage.getItem(GALLERY_KEY)) || []; if (!a.includes(i)) { a.push(i); localStorage.setItem(GALLERY_KEY, JSON.stringify(a)); } } catch (_) { }
    if (F('mom' + i)) return;
    setF('mom' + i);
}
function momentWatch() { }
function drawMomentToast() { }

// ---- отрисовка одного полароида (центр cx,cy; масштаб s; угол rot)
function drawPolaroid(i, cx, cy, s, rot, opt) {
    opt = opt || {};
    const im = PHOTO_IMGS[i], ok = im && im.complete && im.naturalWidth;
    const box = opt.box || [190, 160], asp = ok ? im.w / im.h : 1;
    let iw = box[0], ih = iw / asp; if (ih > box[1]) { ih = box[1]; iw = ih * asp; }
    const pw = iw + 16, ph = ih + 16 + 26;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot * Math.PI / 180); ctx.scale(s, s);
    ctx.globalAlpha = (opt.alpha === undefined ? 1 : opt.alpha);
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(-pw / 2 + 4, -ph / 2 + 5, pw, ph);
    ctx.fillStyle = opt.locked ? '#3a3350' : '#f7f2ea'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    if (opt.locked) {
        ctx.fillStyle = '#17132a'; ctx.fillRect(-iw / 2, -ph / 2 + 8, iw, ih);
        ctx.fillStyle = '#6a5f8a'; ctx.font = (Math.max(14, ih * 0.5)) + 'px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.fillText('?', 0, -ph / 2 + 8 + ih / 2 + ih * 0.18); ctx.textAlign = 'left';
    } else if (ok) {
        ctx.drawImage(im, -iw / 2, -ph / 2 + 8, iw, ih);
        if (opt.dev !== undefined && opt.dev < 1) { ctx.fillStyle = `rgba(20,14,40,${1 - opt.dev})`; ctx.fillRect(-iw / 2, -ph / 2 + 8, iw, ih); }
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.strokeRect(-iw / 2 + .5, -ph / 2 + 8.5, iw - 1, ih - 1);
    }
    if (opt.tape) { ctx.fillStyle = 'rgba(255,170,205,.8)'; ctx.fillRect(-14, -ph / 2 - 5, 28, 10); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-14, -ph / 2 - 5, 28, 3); }
    ctx.restore();
    return { pw, ph };
}

const albumSystem = {
    mode: 'browse', t: 0, idx: 0, zoom: false, done: null, shown: 0, phaseT: 0, parts: [], hearts: [], stars: [], flash: 0, cap: 0, from: 'PAUSE',
    initBg() {
        this.stars = Array.from({ length: 50 }, () => ({ x: Math.random() * 480, y: Math.random() * 270, s: 0.3 + Math.random() }));
        this.hearts = Array.from({ length: 14 }, () => ({ x: Math.random() * 480, y: Math.random() * 270, v: 8 + Math.random() * 14, s: 3 + Math.floor(Math.random() * 3), p: Math.random() * 6 }));
    },
    openBrowse(from) { this.mode = 'browse'; this.idx = 0; this.zoom = false; this.t = 0; this.from = from || 'PAUSE'; this.initBg(); gameState.mode = 'ALBUM'; audio.playMenuConfirm(); },
    startFinale(done) {
        this.mode = 'finale'; this.t = 0; this.shown = 0; this.phaseT = 0; this.parts = []; this.done = done; this.flash = 0; this.initBg();
        this.landed = false; this.cap = 0; gameState.mode = 'ALBUM';
    },
    burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 30 + Math.random() * 70; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, c: cols[i % cols.length], life: 0.8 + Math.random() * 0.7 }); } },
    update(dt) {
        this.t += dt;
        this.stars.forEach(s => { s.y += s.s * dt * 8; if (s.y > 270) s.y = 0; });
        this.hearts.forEach(h => { h.y -= h.v * dt; if (h.y < -10) { h.y = 280; h.x = Math.random() * 480; } });
        this.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; });
        this.parts = this.parts.filter(p => p.t < p.life);
        if (this.flash > 0) this.flash -= dt;
        if (this.mode === 'browse') {
            if (this.zoom) { if (isCancel() || isConfirm()) { this.zoom = false; audio.playMenuMove(); } return; }
            if (isCancel()) { if (this.from === 'TITLE') { gameState.mode = 'TITLE'; titleSystem.screen = 'main'; titleSystem.idx = 1; } else gameState.mode = this.from === 'PAUSE' ? 'PAUSE' : 'OVERWORLD'; return; }
            if (justPressed['ArrowRight'] || justPressed['KeyD']) { this.idx = (this.idx + 1) % 9; audio.playMenuMove(); }
            else if (justPressed['ArrowLeft'] || justPressed['KeyA']) { this.idx = (this.idx + 8) % 9; audio.playMenuMove(); }
            else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.idx = (this.idx + 3) % 9; audio.playMenuMove(); }
            else if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.idx = (this.idx + 6) % 9; audio.playMenuMove(); }
            else if (isConfirm() && momOK(this.idx)) { this.zoom = true; this.zt = 0; this.burst(240, 135, 14, ['#ff9ac8', '#fff', '#ffe94a']); audio.playPickup(); }
            return;
        }
        // ---- финал: фото по одному, потом доска
        this.phaseT += dt; if (this.flying) { this.flying.t += dt; if (this.flying.t > 0.55) this.flying = null; }
        if (this.shown < 9) {
            if (!this.landed && this.phaseT > 0.75) { this.landed = true; this.flash = 0.35; this.burst(240, 125, 26, ['#ff9ac8', '#fff', '#ffe94a', '#6ff3ff']); audio.playTone({ freq: 1200, endFreq: 300, type: 'square', duration: 0.06, vol: 0.06 }); setTimeout(() => audio.playSaveChime(), 80); }
            if (this.landed) this.cap += dt * 38;
            if (this.phaseT > 1.0 && isConfirm()) { this.flying = { i: this.shown, t: 0 }; this.shown++; this.phaseT = 0; this.landed = false; this.cap = 0; audio.playMenuMove(); if (this.shown === 9) { this.burst(240, 130, 60, ['#ff9ac8', '#ff5ca8', '#fff']); audio.playVictory(); } }
        } else if (this.phaseT > 2.5 && isConfirm()) { gameState.mode = 'ENDING'; audio.playMenuConfirm(); if (this.done) this.done(); }
    },
    bg() {
        const g = ctx.createLinearGradient(0, 0, 0, 270); g.addColorStop(0, '#1a1038'); g.addColorStop(1, '#3a1448'); ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 270);
        ctx.fillStyle = '#fff'; this.stars.forEach(s => { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(this.t * 2 + s.x); ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }); ctx.globalAlpha = 1;
        this.hearts.forEach(h => { ctx.globalAlpha = 0.25; ctx.fillStyle = '#ff7ac0'; const x = Math.round(h.x + Math.sin(this.t + h.p) * 6), y = Math.round(h.y), s = h.s; ctx.fillRect(x, y, s, s); ctx.fillRect(x + 2 * s, y, s, s); ctx.fillRect(x - s, y + s, 4 * s, s); ctx.fillRect(x, y + 2 * s, 2 * s, s); ctx.fillRect(x + s / 2, y + 3 * s, s, s); }); ctx.globalAlpha = 1;
    },
    drawParts() { this.parts.forEach(p => { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }); ctx.globalAlpha = 1; },
    caption(i, y, n) {
        const m = MOMENTS[i]; ctx.textAlign = 'center';
        ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#ffe94a'; ctx.fillText(`Кадр ${i + 1} из 9 — ${m.t}`, 240, y);
        ctx.font = '15px "VT323", monospace'; ctx.fillStyle = '#fff';
        const txt = m.c.slice(0, Math.floor(n)); const lines = wrapLines(txt, 380, '15px "VT323", monospace'); lines.forEach((l, k) => ctx.fillText(l, 240, y + 18 + k * 16));
        ctx.textAlign = 'left';
    },
    draw() {
        this.bg();
        if (this.mode === 'browse') {
            ctx.textAlign = 'center'; ctx.font = '12px "Press Start 2P", monospace'; ctx.fillStyle = '#ff9ac8'; ctx.fillText('ЭФИР-КАДРЫ  ' + momentsFound() + ' / 9', 240, 18); ctx.textAlign = 'left';
            for (let i = 0; i < 9; i++) {
                const [sx, sy, rot] = ALBUM_SLOTS[i], sel = i === this.idx, fl = Math.sin(this.t * 1.5 + i) * 1.5;
                hit(sx - 40, sy - 32, 80, 80, 'al' + i, () => { if (!this.zoom) this.idx = i; }, () => { if (this.zoom) { press('KeyX'); return; } if (this.idx === i) press('Enter'); else this.idx = i; });
                drawPolaroid(i, sx, sy + 8 + fl, sel ? 0.44 : 0.38, rot + (sel ? Math.sin(this.t * 4) * 1.5 : 0), { locked: !momOK(i), box: [150, 130], tape: true, alpha: sel ? 1 : 0.85 });
                if (sel) { ctx.strokeStyle = '#ffe94a'; ctx.lineWidth = 2; ctx.strokeRect(sx - 40, sy - 32, 80, 80); }
            }
            ctx.textAlign = 'center'; ctx.font = '15px "VT323", monospace'; ctx.fillStyle = '#fff';
            ctx.fillText(momOK(this.idx) ? MOMENTS[this.idx].t + '  (Z — рассмотреть)' : 'Закрыто. Подсказка: ' + MOMENTS[this.idx].hint, 240, 252);
            ctx.fillStyle = '#8a8aaa'; ctx.fillText('Стрелки — выбор   X — назад', 240, 264); ctx.textAlign = 'left';
            if (this.zoom) {
                ctx.fillStyle = 'rgba(8,4,20,.88)'; ctx.fillRect(0, 0, 480, 270);
                const k = Math.min(1, (this.zt = (this.zt || 0) + 0.04)); drawPolaroid(this.idx, 240, 104, 0.85 * (0.7 + 0.3 * k), Math.sin(this.t * 1.3) * 2, { tape: true, box: [200, 150] });
                this.caption(this.idx, 212, 99);
            }
            this.drawParts(); return;
        }
        // ---- финал
        ctx.textAlign = 'center'; ctx.font = '11px "Press Start 2P", monospace'; ctx.fillStyle = '#ff9ac8';
        ctx.fillText(this.shown < 9 ? 'ЭФИР-КАДРЫ' : 'ВСЕ КАДРЫ В СБОРЕ', 240, 16); ctx.textAlign = 'left';
        // уже «приклеенные» кадры на доске
        for (let i = 0; i < Math.min(this.shown, 9); i++) {
            if (this.flying && this.flying.i === i) {
                const k = Math.min(1, this.flying.t / 0.55), ek = 1 - Math.pow(1 - k, 3), sl = ALBUM_SLOTS[i];
                drawPolaroid(i, 240 + (sl[0] - 240) * ek, 104 + (sl[1] + 6 - 104) * ek, 0.85 + (0.28 - 0.85) * ek, sl[2] * ek, { tape: true, box: [200, 150] }); continue;
            }
            const [sx, sy, rot] = ALBUM_SLOTS[i]; const fl = Math.sin(this.t * 1.2 + i * 1.7) * 2;
            const e = this.shown === 9 ? Math.min(1, this.phaseT * 1.2) : 1;
            drawPolaroid(i, sx, sy + 6 + fl, this.shown === 9 ? 0.4 + 0.02 * e : 0.28, rot, { box: [150, 130], tape: true, alpha: this.shown === 9 ? 1 : 0.35, locked: false });
        }
        if (this.shown < 9) {
            const i = this.shown, p = this.phaseT, e = Math.min(1, p / 0.7);
            const ease = 1 - Math.pow(1 - e, 3) + (e < 1 ? 0 : Math.sin((p - 0.7) * 9) * Math.exp(-(p - 0.7) * 5) * 0.05);
            const y = -120 + (104 + 120) * ease, rot = (1 - e) * (i % 2 ? 28 : -28) + Math.sin(this.t * 1.1) * 1.6 * e;
            const dev = Math.min(1, Math.max(0, (p - 0.5) / 0.7));
            drawPolaroid(i, 240, y, 0.85, rot, { tape: true, box: [200, 150], dev });
            const found = momOK(i);
            if (this.landed) {
                ctx.textAlign = 'center'; ctx.font = '13px "VT323", monospace'; ctx.fillStyle = found ? '#7dff9a' : '#6ff3ff';
                ctx.fillText(found ? '★ найдено в игре' : '✦ проявилось само', 240, 203); ctx.textAlign = 'left';
                this.caption(i, 222, this.cap);
            }
            if (this.phaseT > 1.0) { ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#8a8aaa'; ctx.textAlign = 'right'; ctx.fillText('Z — дальше', 474, 16); ctx.textAlign = 'left'; }
        } else {
            ctx.textAlign = 'center'; ctx.font = '15px "VT323", monospace'; ctx.fillStyle = '#fff';
            const msg = 'Девять кадров. И это только начало.'; ctx.fillText(msg.slice(0, Math.floor(this.phaseT * 22)), 240, 262);
            if (this.phaseT > 2.5) { ctx.fillStyle = '#8a8aaa'; ctx.font = '13px "VT323", monospace'; ctx.textAlign = 'right'; ctx.fillText('Z — дальше', 474, 16); }
            ctx.textAlign = 'left';
        }
        this.drawParts();
        if (this.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, this.flash * 2.4)})`; ctx.fillRect(0, 0, 480, 270); }
    }
};


// ============================================================================
// НАХОДКА ФОТО В МИРЕ: подбираешь снимок из реального мира, он проявляется, Надя что-то говорит
// ============================================================================
const PHOTO_LINES = {
    0: { n: [['* Это же я! В розовой куртке, волосы растрепались, а за спиной какая-то светящаяся полоса.', 'happy'], ['* Вид у меня такой, будто меня только что разбудили и сказали «улыбайся». Беру. Как талисман.', 'smirk']],
         d: [['* Это я. В розовой куртке, на фотографии. Тогда казалось, что всё ещё впереди.', 'sad'], ['* Кладу в карман. Аккуратно.', 'sad']] },
    6: { n: [['* Рамен! Я сижу, подперев щёку рукой, а миска размером почти с мою голову.', 'happy'], ['* Выбирала так долго, что лапша успела остыть. Но всё равно было вкусно.', 'laugh']],
         d: [['* Миска рамена, и я над ней, подперев щёку рукой.', 'sad'], ['* На снимке пар ещё идёт. Здесь он давно перестал. Убираю фото в карман.', 'sad']] },
    4: { n: [['* Это Австрия! Мы там были в отпуске, и я сижу прямо на дороге в зелёной куртке, потому что можно.', 'laugh'], ['* Улица пустая, дома светлые, настроение тоже. Лучшая поездка.', 'happy']],
         d: [['* Австрия. Отпуск. Я сижу на дороге в зелёной куртке, и мне некуда спешить.', 'sad'], ['* Тогда казалось, что впереди ещё много таких улиц.', 'sad']] },
    2: { n: [['* Озеро! Я сижу на гальке в розовой кофте и просто смотрю на воду. Горы за ней как нарисованные.', 'happy'], ['* Хочу туда снова. Без камер, без эфира. Только вода, камни и тишина.', 'normal']],
         d: [['* Озеро и горы. Я сижу спиной к камере и смотрю на воду.', 'sad'], ['* Там было тихо. Хорошо тихо. Не как здесь.', 'sad']] },
    5: { n: [['* Красная клетчатая рубашка, зелёные листья за спиной и рука прижата к груди.', 'smirk'], ['* Вид у меня такой, будто мне только что рассказали секрет и я решаю, рассказывать ли дальше.', 'wink']],
         d: [['* Клетчатая рубашка, листья за спиной, рука у груди.', 'sad'], ['* Я смотрю в камеру так, будто чего-то жду. Дождалась. Не того, чего хотела.', 'sad']] },
    3: { n: [['* Бабл-ти! Стакан такой огромный, что я держу его двумя руками, как трофей.', 'laugh'], ['* Бежевый кардиган, сумка, самокаты на фоне. Обычный день, а вспоминается как праздник.', 'happy']],
         d: [['* Бабл-ти. Я держу стакан двумя руками и улыбаюсь краешком губ.', 'sad'], ['* День был самый обычный. Поэтому мне его так не хватает.', 'sad']] },
    1: { n: [['* Сакура! И я под ней: белая панама, розовая кофта, голубые джинсы.', 'happy'], ['* Весна так старалась, что цветы лезут из кадра. Хорошо, что я успела её поймать.', 'laugh']],
         d: [['* Сакура, деревянный заборчик и я в панаме. Цветы на снимке так и не опали.', 'sad'], ['* Здесь весна кончилась раньше, чем началась. Беру снимок.', 'sad']] },
    7: { n: [['* Я в чёрной куртке и розовой рубашке, а позади проезжает велосипедист в шлеме.', 'smirk'], ['* Он случайно попал в кадр, а я смотрю в сторону, будто так и было задумано.', 'laugh']],
         d: [['* Каменная стена, сетка и велосипедист где-то позади. Я смотрю в сторону.', 'sad'], ['* Тогда я просто стояла и ждала. Не знала, что эти минуты были хорошими.', 'sad']] },
    8: { n: [['* Ночь, огромный собор и мы вдвоём. Кадр немного кривой, а свет тёплый.', 'shock'], ['* Лежало на столе под свечой. Спрячу поглубже, пусть будет только наше.', 'happy']],
         d: [['* Ночь, собор и два силуэта. Свет такой мягкий, что режет.', 'shock'], ['* Лежало под тарелкой. Смотреть долго не буду. Просто убираю.', 'sad']] }
};

const photoSystem = {
    n: 0, t: 0, parts: [], flash: 0, leaving: 0, dark: false,
    start(n) {
        this.n = n; this.t = 0; this.parts = []; this.flash = 0.5; this.leaving = 0; this.dark = killRoute();
        setF('photo_' + n); unlockMoment(n);
        gameState.mode = 'PHOTO'; audio.playPickup();
        [880, 1175, 1568].forEach((f, k) => setTimeout(() => audio.playTone({ freq: this.dark ? f * 0.6 : f, type: 'triangle', duration: 0.14, vol: 0.07 }), 200 + k * 90));
        this.burst(240, 106, 24);
    },
    burst(x, y, n) {
        const cols = this.dark ? ['#aab', '#889', '#cde'] : ['#ff9ac8', '#fff', '#ffe94a', '#6ff3ff'];
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 30 + Math.random() * 90; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, t: 0, c: cols[i % cols.length], life: 0.8 + Math.random() * 0.8 }); }
    },
    update(dt) {
        this.t += dt;
        this.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt; });
        this.parts = this.parts.filter(p => p.t < p.life);
        if (this.flash > 0) this.flash -= dt;
        if (this.t > 0.7 && this.t < 0.75) this.burst(240, 106, 14);
        if (this.leaving > 0) { this.leaving += dt; if (this.leaving > 0.55) this.finish(); return; }
        if (this.t > 1.9 && (isConfirm() || isCancel())) { this.leaving = 0.001; audio.playMenuMove(); }
    },
    finish() {
        gameState.mode = 'OVERWORLD';
        const d = this.dark, L2 = PHOTO_LINES[this.n][d ? 'd' : 'n'];
        const lines = [NA('* Это снимок из реального мира. {pink}«' + MOMENTS[this.n].t + '»{/pink}. Он тёплый, как будто его только что держали.')];
        L2.forEach(l => lines.push(NAD(l[0], l[1])));
        lines.push(NA('* Кадр {yellow}' + momentsFound() + ' из 9{/yellow} теперь в альбоме. Меню (X) → АЛЬБОМ.'));
        dialogueSystem.start(lines);
    },
    draw(t) {
        drawOverworld(t);
        const T = this.t, dark = this.dark;
        ctx.fillStyle = 'rgba(4,2,12,' + (dark ? 0.84 : 0.7) * Math.min(1, T * 3) + ')'; ctx.fillRect(0, 0, 480, 270);
        // лучи
        ctx.save(); ctx.translate(240, 106); ctx.globalAlpha = 0.16 * Math.min(1, T * 2);
        ctx.fillStyle = dark ? '#aab4c8' : '#ffd6ee';
        for (let k = 0; k < 10; k++) { const a = k * 0.628 + T * 0.35; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 340, Math.sin(a) * 340); ctx.lineTo(Math.cos(a + 0.16) * 340, Math.sin(a + 0.16) * 340); ctx.fill(); }
        ctx.restore();
        // полароид: пружинка появления, проявка
        const e = Math.min(1, T / 0.6), sc = (0.15 + 0.77 * (1 - Math.pow(1 - e, 3))) * (1 + (e < 1 ? 0 : Math.sin((T - 0.6) * 9) * Math.exp(-(T - 0.6) * 4) * 0.06));
        let sx = 240, sy = 106, ss = sc, al = 1;
        if (this.leaving > 0) { const k = Math.min(1, this.leaving / 0.55), ek = k * k; sx = 240 + (446 - 240) * ek; sy = 106 + (244 - 106) * ek; ss = sc * (1 - 0.82 * ek); al = 1 - 0.3 * ek; }
        const rot = (1 - e) * -26 + Math.sin(T * 1.4) * 1.5 * e;
        drawPolaroid(this.n, sx, sy, ss, rot, { tape: true, box: [150, 112], dev: Math.min(1, Math.max(0, (T - 0.5) / (dark ? 1.6 : 1.1))), alpha: al });
        if (this.leaving <= 0) {
            ctx.textAlign = 'center';
            if (T > 0.5) { ctx.font = '11px "Press Start 2P", monospace'; ctx.fillStyle = dark ? '#aab4c8' : '#ff9ac8'; ctx.fillText('НОВЫЙ КАДР  ' + momentsFound() + ' / 9', 240, 52); }
            if (T > 1.1) { ctx.font = '18px "VT323", monospace'; ctx.fillStyle = '#ffe94a'; ctx.fillText(MOMENTS[this.n].t, 240, 205); }
            if (T > 1.4) { ctx.font = '15px "VT323", monospace'; ctx.fillStyle = '#fff'; const tx = MOMENTS[this.n].c.slice(0, Math.floor((T - 1.4) * 40)); wrapLines(tx, 380, '15px "VT323", monospace').forEach((l, k) => ctx.fillText(l, 240, 222 + k * 14)); }
            if (T > 1.9) { ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#8a8aaa'; ctx.textAlign = 'right'; ctx.fillText('Z — убрать в альбом', 474, 262); }
            ctx.textAlign = 'left';
        }
        // искры
        this.parts.forEach(p => { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }); ctx.globalAlpha = 1;
        if (this.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, this.flash * 2.2) + ')'; ctx.fillRect(0, 0, 480, 270); }
    }
};
