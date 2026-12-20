// ============================================================================
// ГЛАВА 1 (конец) и ГЛАВА 2: «Костяной дрон», Lord General, «Служебный коридор», «Жилая часть».
// Спрайты Drone / Lord General / SMG4 / Meggy сейчас ЗАГЛУШКИ (см. список материалов в отчёте).
// Диктор здесь только голос, свет и помехи: физически не показывается.
// ============================================================================
Object.assign(VN_NAME, { general: 'LORD GENERAL', smg4: 'SMG4', meggy: 'MEGGY', drone: 'ДРОН' });
SPEAKER_VOICE.general = 'general'; SPEAKER_VOICE.drone = 'drone';
VOICE2.general = [170, 20, 'sawtooth', 0.05, 0.06]; VOICE2.drone = [900, 200, 'square', 0.03, 0.05];
Object.assign(ROOM_NAMES, { corr1: 'Служебный коридор', quarters: 'Жилая часть Студии' });
TRACK_DEFS.corr1 = { seed: 211, root: 55, sc: 'minor', bpm: 84, lead: 'triangle', bass: 'sine', drums: 'none', rest: .42, arp: true, soft: true };
TRACK_DEFS.quarters = { seed: 212, root: 57, sc: 'pent', bpm: 92, lead: 'triangle', bass: 'triangle', drums: 'half', rest: .3, arp: true };
TRACK_DEFS.b_drone = { seed: 213, root: 59, sc: 'minor', bpm: 118, lead: 'square', bass: 'triangle', drums: 'four', rest: .3, hat: true };
STAGE.general = { def: 'stand', map: { normal: 'stand', happy: 'stand', smirk: 'stand', wink: 'stand', laugh: 'stand', love: 'stand', read: 'stand', dim: 'stand',
    angry: 'angry', determined: 'angry', glitch: 'angry', shock: 'confused', confused: 'confused', tense: 'confused', scared: 'confused', sad: 'sit', tired: 'sit', hurt: 'sit' }, rules: [] };
ACHS.push(
    { id: 'quiet', n: 'Тихий уборщик', d: 'Дать Костяному дрону новую цель, не ломая его.', ic: 'heart', col: '#9fd8ff', ck: () => false },
    { id: 'wall', n: 'Первая трещина в стене', d: 'Услышать, как Lord General впервые за долгое время повысил голос.', ic: 'door', col: '#ff8a4a', ck: () => false },
    { id: 'seam', n: 'Видящая шов', d: 'Заметить склейку в коридоре.', ic: 'tv', col: '#8ff0ff', ck: () => false },
    { id: 'ch2', n: 'Между дублями', d: 'Дойти до конца главы 2.', ic: 'xp', col: '#ffe94a', ck: () => false });

// ---------------------------------------------------------------- бой: Костяной дрон
ENEMIES.drone = {
    name: 'Костяной дрон', portraits: ['drone'], maxHp: 26, kind: 'drone',
    intro: '* Костяной дрон завис над полом. Динамик хрипит: «Purpose fulfilled. Purpose fulfilled.»',
    ready: '* Дрон перестал повторять фразу. Линза смотрит на вас так, будто выбирает, куда смотреть.',
    flavor: ['* Дрон проводит лапкой по чистому полу. Пол чистый. Дрон проводит снова.', '* «Purpose fulfilled», говорит дрон, и вентилятор вздыхает.', '* Из-под черепа сыплется пыль. Её он тут же подметает.', '* Красный глаз мигает в ритме, которого вы не знаете.'],
    hit: ['* Дрон дребезжит. Одна из костей на роторе треснула.', '* «Ошибка уборки», пищит дрон и сметает собственную пыль.', '* Череп щёлкает зубами. Это не злость. Это скорее икота.'],
    acts: [
        { label: 'Осмотреть', good: false, texts: ['* Костяной дрон — АТК 4, ЗАЩ 2. Уборщик сцены. Задание выполнено, но выключить его никто не догадался.', '* Дрон так и висит на «Purpose fulfilled». Это не победа. Это замок на двери без ручки.'] },
        { label: 'Поблагодарить', good: true, texts: ['* «Спасибо, что убирал сцену». Красная линза дрона мигнула. Он явно не знает, что делать со словом «спасибо».', '* Вы поблагодарили ещё раз. Дрон тихо пискнул, как будто запомнил новую команду.'] },
        { label: 'Дать новое задание', good: true, texts: ['* «Посторожи эту стену, пока мы не вернёмся». Дрон дёрнулся, как будто получил письмо.', '* «Ты охраняешь выход». Он выпрямился. У него впервые есть что-то кроме «выполнено».'] },
        { label: 'Приказать выключиться', good: false, texts: ['* «Выключись». Дрон повторяет: «Purpose unfulfilled. Cleaning.» Пол вдруг кажется грязным.', '* Приказ не работает. Дрон начинает вычищать вашу тень.'] }
    ],
    early: ['* Дрон ещё застрял на «Purpose fulfilled». Нужно ДЕЙСТВИЕ: ему необходимо новое слово.', '* Дрон вертится на месте. Выход из цикла лежит не в пощаде, а в разговоре.', '* Пока он не получил цель, щадить рано. Он снова начнёт сметать всё подряд.']
};
ENEMY_THEME.drone = '#9fd8ff'; ENEMY_WHO.drone = ['drone'];
BARKS_P.drone = {
    idle: ['Purpose fulfilled.|normal', 'Подметаю. Подметаю.|normal', 'Сцена чистая. Сцена чистая.|normal', 'Purpose... fulfilled.|normal'],
    hit: ['Ошибка. Ошибка.|hurt', 'Кость. Моя кость.|hurt'], hit_big: ['Ущерб превышает цель.|shock'], miss: ['Мимо. Это грязь?|confused'],
    act_good: ['...Спасибо? Что такое «спасибо»?|happy', 'Новая цель. Принято.|happy', 'Цель. Есть цель.|happy'],
    act_bad: ['Cleaning. Cleaning.|angry', 'Unfulfilled. Unfulfilled.|angry'],
    mercy_fail: ['Purpose fulfilled. Не уходите.|tense', 'Цель не назначена.|confused'],
    heal: ['Вы едите на чистом полу. Хорошо.|happy'], enemy_low: ['Пыль. Всюду пыль.|tired'], player_low: ['Вам плохо. Уборка не поможет.|tense'],
    long: ['Purpose fulfilled. Всё ещё.|tired'], spared: ['Охраняю. Я что-то охраняю.|happy']
};
BARKS_D.drone = {
    idle: ['Purpose fulfilled.|tense', 'Чисто. Пока что.|tense', 'Уберу и тебя.|angry'],
    hit: ['Ущерб. Ущерб.|hurt'], hit_big: ['Критическая пыль.|shock'], miss: ['Ты грязная.|angry'],
    act_good: ['Это не поможет.|tense'], act_bad: ['Cleaning. Cleaning. Cleaning.|angry'],
    mercy_fail: ['Нет.|angry'], heal: ['Ешь. Мне потом убирать.|tense'], enemy_low: ['Пыль... пыль...|tired'], player_low: ['Осталось немного убрать.|angry'],
    long: ['Purpose fulfilled.|tired'], spared: ['...|tired']
};
const BONE_PATTERNS = [
    // 1 «УБОРКА»: кости падают рядами, между ними всегда щель
    (b, push, w, bx, by, bw, bh) => { const gap = bx + 14 + Math.random() * (bw - 50); for (let k = 0; k < 6; k++) { const x = bx + 8 + k * 21; if (Math.abs(x - gap) < 20) continue; push({ type: 'bone', x, y: by - 16 - (k % 2) * 12, w: 7, h: 14, vx: 0, vy: 84 + (k % 3) * 8, life: 3 }); } return 1.0; },
    // 2 «СМЕТАНИЕ»: горизонтальная метла с окном
    (b, push, w, bx, by, bw, bh) => { const left = w % 2 === 0, gy = by + 14 + Math.random() * (bh - 54); for (let k = 0; k < 4; k++) { const y = by + 6 + k * 24; if (Math.abs(y + 6 - (gy + 18)) < 22) continue; push({ type: 'bone', x: left ? bx - 20 - k * 6 : bx + bw + 6 + k * 6, y, w: 16, h: 7, vx: left ? 92 : -92, vy: 0, life: 3.2 }); } return 1.15; },
    // 3 «ЛИНЗА»: красная линия предупреждения + два выстрела пылью
    (b, push, w, bx, by, bw, bh) => { push({ type: 'beam', style: 'laser', x: bx + 2, y: Math.max(by + 2, Math.min(by + bh - 14, b.soul.y - 3)), w: bw - 4, h: 12, t: 0, warn: 0.85, live: 0.28, color: '#ff4040' });
        for (let k = 0; k < 2; k++) { const sx = bx + (k ? bw - 4 : -4), sy = by + 10, dx = b.soul.x - sx, dy = b.soul.y - sy, len = Math.hypot(dx, dy) || 1; push({ type: 'shot', x: sx, y: sy, w: 6, h: 6, vx: dx / len * 86, vy: dy / len * 86, life: 3 }); } return 1.6; },
    // 4 «ПЫЛЕСОС»: кольцо вращающихся костей разлетается из центра
    (b, push, w, bx, by, bw, bh) => { const n = 8, ph = w * 0.4; for (let k = 0; k < n; k++) { const a = ph + k * Math.PI * 2 / n; push({ type: 'bone', x: bx + bw / 2 - 4, y: by + 18, w: 8, h: 8, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62 + 14, spin: k % 2 ? 7 : -7, life: 3.4 }); } return 1.7; }
];
PATTERNS.drone = BONE_PATTERNS;
(function () {
    const _db = battleSystem.drawBullet;
    battleSystem.drawBullet = function (b) {
        if (b.type !== 'bone') return _db.call(this, b);
        const cx = Math.round(b.x + b.w / 2), cy = Math.round(b.y + b.h / 2), T = this.t, L = Math.max(b.w, b.h);
        const ang = b.spin ? T * b.spin : Math.atan2(b.vy || 0, b.vx || 0.01) + (Math.abs(b.vy || 0) > Math.abs(b.vx || 0) && !b.spin ? 0 : 0);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
        const half = Math.round(L / 2);
        ctx.fillStyle = '#2a2638'; ctx.fillRect(-half - 1, -4, L + 2, 8);               // тёмный контур
        ctx.fillStyle = '#ece4cc'; ctx.fillRect(-half + 2, -2, L - 4, 4);               // стержень
        ctx.fillStyle = '#ece4cc'; [-half, half - 3].forEach(x => { ctx.fillRect(x, -4, 3, 3); ctx.fillRect(x, 1, 3, 3); });   // мослы
        ctx.fillStyle = '#b8ae92'; ctx.fillRect(-half + 2, 1, L - 4, 1);
        ctx.restore();
    };
    const _fv = battleSystem.finishVictory;
    battleSystem.finishVictory = function (byFight) {
        if (this.enemyType !== 'drone') return _fv.call(this, byFight);
        audio.playVictory(); gameState.stats[byFight ? 'fights' : 'mercies']++;
        setF('droneDone'); if (!byFight) { try { achUnlock('quiet'); } catch (e) { } }
        const hurt = this.fightCount > 0;
        const lines = hurt ? [NA('* Дрон опускается на лапки. Одна кость на роторе погнута.'), L('drone', '* Purpose fulfilled... {p}...нет. {p}Не знаю.', 'tired'), NA('* Он ползёт к стене и замирает. Кажется, у него теперь есть, что охранять.')]
            : [NA('* Дрон опускается на пол и тихо щёлкает. Он больше не говорит «Purpose fulfilled».'), L('drone', '* Охраняю. {p}Стену. {p}Охраняю стену.', 'happy'), NA('* Он занял пост у картонного торца и замер. Кажется, он… доволен?')];
        gameState.mode = 'OVERWORLD'; dialogueSystem.start(lines.concat(giveExp(hurt ? 12 : 16)), () => afterDrone());
    };
    const _fk = battleSystem.finishKill;
    battleSystem.finishKill = function () {
        if (this.enemyType !== 'drone') return _fk.call(this);
        setF('droneDone');
        const lines = [NA('* Дрон рассыпается на кости. Сцена снова чистая.'), VD('* Убрано. {p}Спасибо, что помогла с уборкой.', { emote: '...' }), V('nadya', '* Не называй это помощью.', 'angry')];
        gameState.mode = 'OVERWORLD'; dialogueSystem.start(lines.concat(giveExp(20)), () => afterDrone());
    };
})();

// ---------------------------------------------------------------- рисунки
function droneDraw(it, time) {
    const done = F('droneDone'), bob = done ? 0 : Math.sin(time * 3.4) * 2.5, fr = Math.floor(time * 9) % 2;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(it.sx + 8, it.by - 1, 28, 3);
    drawSpr('drone', done ? 0 : fr, it.sx, it.sy + bob - (done ? 0 : 8));
    if (!done && Math.sin(time * 5) > 0.3) { ctx.fillStyle = 'rgba(255,60,60,.5)'; ctx.fillRect(it.sx + 28, it.sy + bob - 8 + 20, 3, 3); }
}
function wallDraw(it, time) {   // правый торец декорации: трещины и пролом
    const x = 456, y0 = 108;
    if (F('wallOpen')) {
        ctx.fillStyle = '#05050a'; ctx.fillRect(x - 6, y0, 30, 72);
        const g = ctx.createLinearGradient(x, 0, x + 24, 0); g.addColorStop(0, 'rgba(255,214,140,0)'); g.addColorStop(1, 'rgba(255,214,140,.5)'); ctx.fillStyle = g; ctx.fillRect(x - 6, y0 + 2, 30, 68);
        ctx.fillStyle = '#7a5532'; [[-8, 6, 10, 4], [-10, 26, 8, 3], [-6, 50, 12, 4], [-12, 64, 9, 3]].forEach(([dx, dy, w, h]) => ctx.fillRect(x + dx, y0 + dy, w, h));   // щепки
        ctx.fillStyle = '#c9c0a8'; ctx.fillRect(x - 12, y0 + 10, 5, 2); ctx.fillRect(x - 8, y0 + 40, 4, 2);
        ctx.fillStyle = '#2a1830'; ctx.fillRect(x - 8, y0 - 2, 34, 3); ctx.fillRect(x - 8, y0 + 71, 34, 3);
    } else if (F('wallCrack')) {
        ctx.strokeStyle = '#0a0612'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 8, y0 + 14); ctx.lineTo(x + 3, y0 + 28); ctx.lineTo(x + 9, y0 + 38); ctx.lineTo(x + 2, y0 + 56); ctx.stroke();
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 3, y0 + 28); ctx.lineTo(x - 6, y0 + 30); ctx.stroke();
        if (Math.sin(time * 9) > 0.7) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x + 3, y0 + 30, 2, 2); }
    }
}
function paperDoorDraw(flag) {
    return function (it, time) {
        const open = F(flag), x = it.sx, y = it.sy + 4; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 3, it.by - 2, 46, 3);
        ctx.fillStyle = '#20242c'; ctx.fillRect(x, y, 40, 54); ctx.fillStyle = open ? '#080a12' : '#5a6272'; ctx.fillRect(x + 2, y + 2, 36, 52);
        if (open) { const g = ctx.createLinearGradient(0, y, 0, y + 52); g.addColorStop(0, '#ffd88a'); g.addColorStop(1, '#a8603a'); ctx.fillStyle = g; ctx.fillRect(x + 6, y + 4, 28, 50); ctx.fillStyle = '#8a92a2'; ctx.fillRect(x + 2, y + 2, 6, 52); }
        else {
            ctx.fillStyle = '#6a7284'; ctx.fillRect(x + 5, y + 5, 30, 22); ctx.fillRect(x + 5, y + 30, 30, 20);
            ctx.fillStyle = '#e8c04a'; ctx.fillRect(x + 28, y + 28, 6, 6); ctx.fillStyle = '#1a1008'; ctx.fillRect(x + 30, y + 30, 2, 3);
            ctx.fillStyle = '#f0e2a8'; ctx.fillRect(x + 12, y + 10, 16, 10); ctx.fillStyle = '#20242c'; ctx.fillRect(x + 17, y + 12, 2, 6); ctx.fillRect(x + 20, y + 12, 5, 2); ctx.fillRect(x + 20, y + 16, 5, 2); ctx.fillRect(x + 23, y + 12, 2, 6);   // табличка «2»
            if (F('hasStub') && Math.sin(time * 3) > 0.2) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 35, y + 25, 1, 3); ctx.fillRect(x + 34, y + 26, 3, 1); }
        }
        ctx.fillStyle = '#10121a'; ctx.fillRect(x - 2, y - 2, 44, 3);
    };
}
function seamDraw(it, time) {   // склейка на полу: дрожащая полоса кадра
    const x = it.sx, y = it.sy, ok = F('seamFound');
    if (ok) { ctx.fillStyle = '#e6d9a8'; ctx.fillRect(x + 18, y - 4, 6, 30); ctx.fillStyle = '#b8a878'; ctx.fillRect(x + 18, y - 4, 1, 30); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 19, y + 4, 4, 1); return; }
    const j = Math.floor(time * 11) % 4;
    for (let k = 0; k < 8; k++) { const off = (((k + j) * 7) % 5) - 2; ctx.fillStyle = k % 2 ? 'rgba(160,240,255,.7)' : 'rgba(255,90,170,.6)'; ctx.fillRect(x + 14 + off, y - 6 + k * 4, 14, 3); }
    if (Math.sin(time * 6) > 0.5) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(x + 20, y - 8, 2, 40); }
}
function addItem(roomId, it) { const R = ROOMS[roomId]; R.items.push(it); R.byId[it.id] = it; }
addItem('dorms', mk('wall_hole', 'dustpile', 448, 176, { solid: false, hc: 6, x: 440, y: 150, w: 4, h: 4, customDraw: wallDraw }));
addItem('dorms', mk('drone_d', 'drone', 316, 168, { hc: 10, vis: () => F('droneIn') && !F('killed_drone'), customDraw: droneDraw }));
addItem('dorms', mk('general_d', 'general', 410, 212, { npc: true, hc: 10, vis: () => F('generalIn') }));

// ---------------------------------------------------------------- комнаты главы 2
function bgCorr(g, W, H) {
    const r = rnd(33); g.fillStyle = '#0c0e14'; g.fillRect(0, 0, W, H);
    const wl = g.createLinearGradient(0, 0, 0, 70); wl.addColorStop(0, '#222836'); wl.addColorStop(1, '#343c4e'); g.fillStyle = wl; g.fillRect(24, 0, W - 48, 70);
    for (let x = 30; x < W - 24; x += 46) { g.fillStyle = '#1a1e2a'; g.fillRect(x, 0, 3, 70); g.fillStyle = '#3e4660'; g.fillRect(x + 3, 0, 1, 70); }
    g.fillStyle = '#586078'; g.fillRect(24, 22, W - 48, 5); g.fillStyle = '#7a8498'; g.fillRect(24, 22, W - 48, 1); g.fillStyle = '#586078'; g.fillRect(24, 34, W - 48, 3);   // трубы
    for (let x = 90; x < W - 80; x += 130) { g.fillStyle = '#8a3a2a'; g.beginPath(); g.arc(x, 29, 6, 0, 7); g.fill(); g.fillStyle = '#d8c8a8'; g.fillRect(x - 1, 23, 2, 12); }   // вентили
    for (let x = 60; x < W - 60; x += 160) { g.fillStyle = 'rgba(255,200,120,.12)'; g.beginPath(); g.moveTo(x - 6, 6); g.lineTo(x + 6, 6); g.lineTo(x + 40, 150); g.lineTo(x - 40, 150); g.fill(); g.fillStyle = '#ffe9b0'; g.fillRect(x - 5, 4, 10, 3); }
    g.fillStyle = '#1a1e2a'; g.fillRect(24, 68, W - 48, 4);
    for (let y = 72; y < H; y += 18) for (let x = 24; x < W - 24; x += 24) { g.fillStyle = ((x / 24 + y / 18) & 1) ? '#2c3040' : '#262a38'; g.fillRect(x, y, 24, 18); }
    g.fillStyle = '#d8b03a'; for (let x = 24; x < W - 24; x += 16) g.fillRect(x, 170, 8, 3);
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(24 + r() * (W - 60), 72 + r() * (H - 80), 1 + r() * 4, 1); }
    g.fillStyle = '#050309'; g.fillRect(0, 0, 24, H); g.fillRect(W - 24, 0, 24, H); g.fillRect(0, H - 28, W, 28);
}
function bgQuarters(g, W, H) {
    const r = rnd(44); g.fillStyle = '#1a1018'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#5a3a46'; g.fillRect(24, 0, W - 48, 70); for (let x = 30; x < W - 24; x += 26) { g.fillStyle = '#6a4654'; g.fillRect(x, 0, 12, 70); }
    g.fillStyle = '#2a1820'; g.fillRect(24, 62, W - 48, 10);
    for (let x = 90; x < W - 80; x += 150) { g.fillStyle = '#3a2418'; g.fillRect(x, 14, 42, 50); g.fillStyle = '#7ab0d8'; g.fillRect(x + 4, 18, 34, 42); g.fillStyle = '#ffe9a8'; g.fillRect(x + 4, 18, 34, 6); g.fillStyle = '#3a2418'; g.fillRect(x + 20, 18, 2, 42); }
    for (let y = 72; y < H; y += 14) { g.fillStyle = (y / 14) & 1 ? '#7a4a3a' : '#6e4234'; g.fillRect(24, y, W - 48, 14); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(24, y, W - 48, 1); }
    g.fillStyle = '#3a6a8a'; g.fillRect(150, 150, 220, 70); g.fillStyle = '#4a82a6'; g.fillRect(150, 150, 220, 6);   // ковёр
    for (let x = 150; x < 370; x += 12) { g.fillStyle = '#e8d8a8'; g.fillRect(x, 150, 6, 3); }
    g.fillStyle = '#050309'; g.fillRect(0, 0, 24, H); g.fillRect(W - 24, 0, 24, H); g.fillRect(0, H - 28, W, 28);
}
addRoom('corr1', { W: 640, H: 270, dx: 240, dy: 116 }, [{ d: 'L', to: 'dorms', x: 424, y: 124 }], [
    mk('corr_crate1', 'crate0', 120, 236, { hc: 12 }), mk('corr_crate2', 'crate0', 152, 236, { hc: 12 }),
    mk('seam', 'dustpile', 280, 166, { solid: false, talk: true, hc: 8, x: 262, y: 142, w: 60, h: 40, customDraw: seamDraw }),
    mk('corr_tvs', 'tvwall', 420, 104, { fps: 4 }), mk('corr_lamp', 'lamp', 360, 140, {}),
    mk('quarters_door', 'homedoor', 548, 74, { hc: 12, customDraw: paperDoorDraw('quartersOpen'), lock: { flag: 'quartersOpen', use: (it) => quartersDoorUse(it) } })
], bgCorr);
addRoom('quarters', { W: 520, H: 270, dx: 240, dy: 116 }, [{ d: 'L', to: 'corr1', x: 536, y: 124 }], [
    mk('star_q', 'star', 70, 224, { fps: 7, hc: 14, x: 72, w: 18 }),
    mk('smg4_q', 'smg4', 330, 176, { npc: true, hc: 10 }), mk('meggy_q', 'meggy', 190, 170, { npc: true, hc: 10 }),
    mk('q_sofa', 'sofa', 380, 120, { hc: 16 }), mk('q_tv', 'tvwall', 100, 104, { fps: 4 }), mk('q_lamp', 'lamp', 442, 138, {}),
    mk('q_shelf', 'shelf', 262, 92, { hc: 10 }), mk('q_poster', 'poster', 330, 74, { solid: false, hc: 8 })
], bgQuarters);
Object.assign(INTERACT, { star_q: () => starInteract('star_q') });

(function () {   // проход в пролом: выходы появляются, когда стена разбита
    const sync = () => {
        const R = ROOMS.dorms, has = R.exits.some(e => e.d === 'R');
        if (F('wallOpen') && !has) { R.exits.push({ d: 'R', to: 'corr1', x: 52, y: 122 }); R.walls = buildWalls(R); }
        else if (!F('wallOpen') && has) { R.exits = R.exits.filter(e => e.d !== 'R'); R.walls = buildWalls(R); }
    };
    const _sr = switchRoom; switchRoom = function () { sync(); return _sr.apply(this, arguments); };
    const _u = updateOverworld;
    updateOverworld = function (dt) {
        sync(); _u(dt);
        if (gameState.currentRoom === 'corr1' && !F('seamFound') && !director.active && !cutsceneSystem.active && player.x > 430) spliceBack();
    };
})();

// ---------------------------------------------------------------- сцены
const NN = (t, e, x) => V('nadya', t, e || 'normal', x);
function startDrone() {
    if (F('droneStart')) return; setF('droneStart');
    const P = (t, e, x) => V('puzzles', t, e || 'normal', x), W = (t, e, x) => V('wpnz', t, e || 'normal', x);
    director.run([
        D.ov(0.45, 0.4, '#06121a'), D.shake(0.3),
        D.say([VD('* Лишний предмет в кадре. {p}Включаю уборку.')]),
        D.flash(0.3), D.call(() => { const a = dirActor('drone_d'); if (a) a.set(330, 70); setF('droneIn'); }), D.look(300, 160),
        D.move('drone_d', 316, 168, { spd: 90 }), D.ov(0, 0.4), D.wait(0.2),
        D.say([L('drone', '* Purpose fulfilled. {p}Purpose fulfilled.', 'normal', { put: { L: 'nadya', R: 'drone' } }),
            P('* Это Костяной дрон. {p}Его вызвали после сцены в Evil Dorms, чтобы убрать конфетти. {p}Конфетти кончилось в прошлый вторник.', 'shock', { pose: 'lean', put: { C: 'puzzles' } }),
            W('* Он не умеет останавливаться, мисс. {p}Он подметает. {p}Всё время подметает.', 'tense', { pose: 'back', put: { C: 'wpnz' } }),
            NN('* Он сметёт и нас, если мы будем стоять на месте?', 'scared', { put: { L: 'nadya' }, pose: 'lean' }),
            W('* Теоретически. {p}Практически — он метёт только то, что ему приказано. {p}А приказ у него один.', 'confused', { pose: 'nod' }),
            NA('* Дрон поворачивает красную линзу в вашу сторону. Вентилятор замолкает.'),
            L('drone', '* Purpose fulfilled. {p}Объект: Надя. {p}Статус: {red}грязь.{/red}', 'angry')]),
        D.wait(0.1)
    ], () => { gameState.mode = 'BATTLE'; battleSystem.start('drone'); });
}
function afterDrone() {
    const killed = F('killed_drone');
    director.run([
        D.call(() => { if (!killed) { const a = dirActor('drone_d'); if (a) a.set(412, 206); } }), D.wait(0.5), D.look(440, 140),
        D.say([NA('* Тишина. {p}И тут за правой стеной что-то {red}бьёт{/red} по картону.')]), D.shake(0.5), D.call(() => setF('wallCrack')), D.wait(0.5),
        D.say([V('general', '* ТИХО! {p}Прекратите… {p}шуршать!', 'angry', { put: { R: 'general' } }), NA('* Второй удар. Картон прогибается, как щека.')]),
        D.shake(0.7), D.flash(0.2), D.wait(0.3), D.shake(1.0),
        D.call(() => { setF('wallOpen'); setF('generalIn'); achSafe('wall'); }), D.flash(0.4), D.wait(0.6), D.look(410, 200),
        D.say([V('general', '* ...', 'normal', { put: { L: 'nadya', R: 'general' } }),
            V('general', '* Я только что повысил голос. {p}Сам. {p}Не по сценарию.', 'shock', { pose: 'lean' }),
            NN('* Вам… не положено?', 'confused', { pose: 'lean' }),
            V('general', '* Я Lord General. {p}Я злился по утрам, вечерам и четвергам. {p}А потом петля. {p}И я не помню, когда это было в последний раз.', 'tense', { pose: 'back' }),
            V('general', '* Я бил в стену, чтобы вспомнить, как это бывает. {p}Стена не поддавалась. {p}А потом что-то зашумело у вас, и… {p}вот.', 'normal', { pose: 'nod' }),
            killed ? V('general', '* Это ты его? {p}...Не оправдываю. {p}Но злость — настоящая вещь. Спасибо, что она у меня снова есть.', 'tense', { pose: 'lean' })
                : V('general', '* Ты не стала его ломать. {p}Правильно. {p}Ломать — моя работа. {p}Он просто охраняет теперь стену, что тоже достойно.', 'normal', { pose: 'nod' })]),
        D.say([V('puzzles', '* ДЕКОРАЦИЯ! ПРОБИТА! {p}Это же реквизит по смете!', 'shock', { pose: 'bounce', put: { R: 'puzzles', L: 'nadya' } }),
            V('wpnz', '* Мистер Пазлс, не двигайтесь. {p}Нам… нельзя уходить. {p}Повтор не любит, когда кто-то пропадает из кадра.', 'tense', { pose: 'back', put: { C: 'wpnz' } }),
            NN('* Тогда я пойду. {p}Я не в сценарии, мне можно.', 'determined', { put: { L: 'nadya' }, pose: 'nod' }),
            V('general', '* Слушай. {p}За стеной служебная часть. Там жилой блок Студии. {p}Там живёт команда SMG4. {p}Двое из них ходят там по кругу и спорят. {p}Одни и те же слова. Я слышал.', 'normal', { put: { R: 'general' }, pose: 'nod' }),
            V('general', '* Я остаюсь здесь. {p}Если кто-нибудь заметит, что стена цела, всё начнётся заново.', 'tense', { pose: 'back' }),
            V('general', '* И ещё. {p}Береги себя. {p}Нет, я не волнуюсь. {p}Просто… береги.', 'normal', { pose: 'lean' })]),
        D.say([NA('* {yellow}Новая цель:{/yellow} выйти через пролом в правой стене и найти жилую часть Студии.')])
    ]);
}
// ---- коридор: склейка-ловушка и бумажная дверь
function spliceBack() {
    const n = bump('spliceN');
    director.run([D.face('right'), D.cut(0.8, 'ПРОПУЩЕНО'),
        D.call(() => { player.x = 60; player.y = 124; player.dir = 'right'; cam.room = null; }), D.wait(0.3),
        D.say(n === 0 ? [NN('* ...Секунду. {p}Эту трубу с красным вентилем я уже видела. {p}Три шага назад.', 'confused', { pose: 'lean' })]
            : n === 1 ? [NN('* Опять. {p}Коридор перемотался, как плёнка.', 'tense', { pose: 'lean' }), VD('* Ничего не повторилось. {p}Коридор прямой.')]
                : [NN('* Где-то здесь шов. {p}Кадр должен где-то склеиваться.', 'determined', { pose: 'nod' })])]);
}
Object.assign(INTERACT, {
    seam: () => {
        if (F('seamFound')) { say('seam', [[NA('* Склейка заклеена скотчем. Скотч тёплый.')]], [NA('* Шов держится. Но вы знаете, где он.')]); return; }
        director.run([D.face('down'), D.zoom(1.5, 292, 160, 0.5), D.say([
            NA('* На полу дрожит полоса. Левая половина кадра чуть светлее правой.'),
            NN('* Вот. {p}Шов. {p}Как стык на обоях, только это стык времени.', 'shock', { pose: 'lean', emote: '!' }),
            NA('* Вы касаетесь полосы. Она пищит, как провод под током.')]),
        D.call(() => { setF('seamFound'); achSafe('seam'); audio.playSaveChime(); }), D.shake(0.3), D.flash(0.25),
        D.say([VD('* Не трогай. {p}Это техническое. {p}Тут всё хорошо.'), NN('* Ты сам знаешь, что нет.', 'angry', { pose: 'nod' }),
            NA('* Склейка расползается. Коридор больше не перематывается.')]), D.zoom(1, undefined, undefined, 0.5)]);
    },
    corr_crate1: () => say('corr_crate1', [[NA('* Ящик с надписью «ДУБЛЬ 14». Внутри только дубли 1–13.')]], [NA('* Ящик пуст, зато вежлив.')]),
    corr_crate2: () => say('corr_crate2', [[NA('* Ящик с табличкой «ХЛОПУШКИ — ЗАПАСНЫЕ». Все они хлопнули.')]], [NA('* Из ящика тихо хлопает.')]),
    corr_tvs: () => say('corr_tvs', [[NA('* Телевизоры показывают Evil Dorms с трёх углов. На всех трёх Mr. Puzzles кивает одновременно.')]], [NA('* Кадр дрожит. Один из мониторов показывает вас, но чуть позже, чем вы стоите.')]),
    corr_lamp: () => say('corr_lamp', [[NA('* Аварийный фонарь. Жёлтый, как только что уроненное яблоко.')]], [NA('* Фонарь моргает вслед вашим шагам.')]),
    quarters_door: () => { director.run([D.call(() => audio.playPickup()), D.room('quarters', 56, 150, 'right')], () => { if (!F('qDone')) startQuarters(); }); },
    drone_d: () => say('drone_d', [[L('drone', '* Охраняю. {p}Стену.', 'happy'), NA('* Дрон гордо приподнимает лапку.')]], [NA('* Дрон смотрит на пролом. Пыль не метёт.')]),
    general_d: () => say('general_d', [[V('general', '* Иди. {p}Я прикрою. {p}Если что, у меня снова есть, на кого повысить голос.', 'tense', { pose: 'back' })]], [V('general', '* Не задерживайся.', 'normal', { pose: 'nod' })]),
    wall_hole: () => { }
});
function quartersDoorUse(it) {
    const h = drHand(); let key = h && h.cat === 'key' ? h : null;
    if (!key) { const inv = DR().list.filter(d => d.cat === 'key' && d.st === 'inv'); if (inv.length) { key = inv[inv.length - 1]; inkSetState(key, 'hand'); toast('Ключ в руке'); } }
    if (!key) {
        const n = bump('qdoorNo');
        if (F('hasStub')) { const go = () => needDraw('key', 'нарисуйте ключ', () => quartersDoorUse(it)); if (n === 0) dialogueSystem.start([NA('* Дверь заперта. Табличка: «ЖИЛАЯ ЧАСТЬ. СТУЧАТЬ НЕ НАДО, ЗАХОДИТЕ». И замок.'), NN('* Нужен ключ. {p}Карандаш у меня есть.', 'determined', { pose: 'nod' })], go); else go(); return; }
        dialogueSystem.start(n % 2 ? [NA('* Дверь заперта. Табличка: «ЖИЛАЯ ЧАСТЬ. СТУЧАТЬ НЕ НАДО, ЗАХОДИТЕ». И замок.')] : [NN('* Нужен ключ. {p}У меня нет, но есть карандаш.', 'determined', { pose: 'nod' }), NA('* {yellow}R{/yellow}: нарисовать ключ. {yellow}C{/yellow}: взять в руку.')]);
        return;
    }
    director.run([D.face('up'), { k: 'fly', id: key.id, to: [it.sx + 22, it.sy + 28], dur: 0.55, arc: 12, spin: 1.2 }, D.wait(0.3),
        D.call(() => { audio.playBoom(); inkSetState(key, 'used'); setF('quartersOpen'); }), D.flash(0.25), D.wait(0.3),
        D.say([NN('* Щёлк. {p}Бумажный ключ открыл железную дверь. {p}Логика уехала в отпуск.', 'wink', { pose: 'bounce' }), NA('* За дверью тепло, и пахнет чем-то, что называют «домом».')])]);
}
function startQuarters() {
    setF('qDone');
    const S = (t, e, x) => V('smg4', t, e || 'normal', x), M = (t, e, x) => V('meggy', t, e || 'normal', x);
    director.run([
        D.music('quarters'), D.letter(true), D.title('Жилая часть Студии'), D.look(260, 160), D.wait(0.4),
        D.say([NA('* Два человека стоят в центре ковра друг напротив друга. Говорят, как будто репетируют.'),
            M('* Ты опять оставил носок на люстре.', 'angry', { put: { L: 'meggy', R: 'smg4' }, pose: 'lean' }), S('* Это не носок. Это арт-объект.', 'smirk', { pose: 'nod' }), M('* Это носок, SMG4.', 'angry', { pose: 'lean' })]),
        D.wait(0.4),
        D.say([M('* Ты опять оставил носок на люстре.', 'angry', { pose: 'lean' }), S('* Это не носок. Это арт-объект.', 'smirk', { pose: 'nod' }), M('* Это носок, SMG4.', 'angry', { pose: 'lean' })]),
        D.branch(NN('* ...Вы это уже говорили. {p}Дважды. {p}Слово в слово.', 'confused', { put: { L: 'nadya' }, pose: 'lean' }), [
            { label: 'Вы застряли.', cmds: [D.say([S('* Застряли? {p}Нет, мы… {p}мы просто репетируем. Каждый день. {p}Правда, Мегги?', 'confused', { put: { R: 'smg4' }, pose: 'nod' })])] },
            { label: 'Это был носок.', cmds: [D.say([M('* Спасибо! {p}Хоть кто-то!', 'happy', { put: { L: 'meggy' }, pose: 'bounce' }), S('* Предательница.', 'sad', { put: { R: 'smg4' }, pose: 'slump' })])] }
        ]),
        D.cut(1.0, 'ПРОПУЩЕНО'),
        D.say([M('* ...Я что-то хотела тебе сказать. {p}Не про носок.', 'sad', { put: { L: 'meggy', R: 'smg4' }, pose: 'slump', emote: '...' }),
            S('* Я тоже. {p}Я помню, что извинялся. {p}Не помню — за что.', 'sad', { pose: 'lean' }),
            M('* А я помню, что злилась. {p}Не помню — на что.', 'tired', { pose: 'back' }),
            NA('* Они на секунду смотрят друг на друга. Потом одновременно отворачиваются.')]),
        D.say([NN('* Я Надя. {p}Я не отсюда. {p}Где технический проход?', 'determined', { put: { L: 'nadya' }, pose: 'nod' }),
            S('* За шкафом с плёнкой. {p}Там подвал, где живёт наш хаос. Bob, Fishy, Tari, Saiko. {p}Но проход держит зацепившийся баг.', 'normal', { put: { R: 'smg4' }, pose: 'nod' }),
            S('* Диктор не следит за нами внизу. {p}Там слишком шумно.', 'smirk', { pose: 'lean' }),
            M('* И пока он смотрит сюда, он не смотрит туда.', 'determined', { put: { L: 'meggy' }, pose: 'lean' })]),
        D.say([M('* SMG4. {p}Я сыграю вырезанную сцену. {p}Вместо всех.', 'determined', { pose: 'lean' }),
            S('* Мегги, нет.', 'shock', { pose: 'lean', emote: '!' }), M('* Ты сам сказал: «в кадре тише». {p}Вот и пусть он смотрит на меня.', 'normal', { pose: 'back' }),
            S('* ...Тогда я открою шкаф. {p}Только вернись из кадра. {p}Хорошо?', 'sad', { pose: 'slump' }), M('* ...Хорошо.', 'happy', { pose: 'nod' })]),
        D.ov(0.3, 0.3, '#06121a'), D.shake(0.3),
        D.say([VD('* Дубль два. {p}Meggy. {p}Ты мимо света.')]),
        D.ov(0, 0.4), D.call(() => { setF('ch2Done'); achSafe('ch2'); audio.playSaveChime(); }), D.letter(false), D.look(),
        D.say([NA('* {yellow}Конец главы 2.{/yellow} В следующих главах: Подвал багов (Bob, Fishy, Tari, Saiko), Закулисье и Сцена.'),
            NA('* Сейчас можно поговорить с героями, отдать рисунки, сохраниться у звезды или вернуться в Evil Dorms. Нужны спрайты и портреты героев SMG4 для дальнейших глав.')])
    ]);
}
Object.assign(INTERACT, {
    smg4_q: () => say('smg4_q', [[V('smg4', '* За шкафом с плёнкой. {p}Не открывай, пока Мегги не вернётся из кадра.', 'normal', { pose: 'nod' })]], [V('smg4', '* Я помню, что я извинялся. {p}Пусть ещё чуть-чуть побуду виноватым.', 'sad', { pose: 'slump' })]),
    meggy_q: () => say('meggy_q', [[V('meggy', '* Мне нужно в кадр. {p}Туда, где светло и громко.', 'determined', { pose: 'lean' })]], [V('meggy', '* Не смотри так. {p}Это моя сцена. {p}А ты пока найди остальных.', 'normal', { pose: 'back' })]),
    q_sofa: () => say('q_sofa', [[NA('* Диван с вмятиной. Вмятина человека, который сидит давно и ждёт, что его позовут.')]], [NA('* Диван пахнет домом. Вы почти садитесь.')]),
    q_tv: () => say('q_tv', [[NA('* Телевизор показывает кадр, где SMG4 и Meggy ссорятся. Звук чуть отстаёт.')]], [NA('* Экран мигает. Кто-то уже вырезал пару секунд.')]),
    q_lamp: () => say('q_lamp', [[NA('* Торшер, обмотанный гирляндой. На нём висит один носок.')]], [NA('* Носок на торшере. Это всё ещё носок.')]),
    q_shelf: () => say('q_shelf', [[NA('* Полка с плёнками: «Выпуск 1», «Выпуск 2»… «Выпуск ?». Надписи стираются.')]], [NA('* Плёнка с надписью «Не крутить». Её уже крутили.')]),
    q_poster: () => say('q_poster', [[NA('* Плакат: команда Студии в полном составе. Некоторые лица заклеены скотчем.')]], [NA('* Под скотчем кто-то улыбается.')])
});

const _gh = goalHint;
goalHint = function () {
    if (TEST_MODE || !F('loopDone')) return _gh();
    if (!F('droneDone')) return 'выжить в Evil Dorms: Костяной дрон решил, что вы грязь';
    if (!F('wallOpen')) return 'подождать, пока что-то случится у правой стены Evil Dorms';
    if (!F('seamFound')) return 'пройти по служебному коридору за проломом. Если он перематывается, ищите шов на полу';
    if (!F('quartersOpen')) return 'открыть железную дверь в конце коридора: нарисуйте ключ (R) и возьмите его в руку';
    if (!F('ch2Done')) return 'поговорить с SMG4 и Meggy в жилой части Студии';
    return 'глава 2 закончена: дальше будет «Подвал багов». Пока можно отдать рисунки героям, сохраниться и поболтать';
};
