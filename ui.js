
// ----------------------------------------------------------------------------
// 6. ДИАЛОГИ
// ----------------------------------------------------------------------------
const L = (speaker, text, expr, extra) => Object.assign({ speaker, text, expr: expr || 'normal', voice: SPEAKER_VOICE[speaker] || 'narrator' }, extra || {});
const NA = (text, extra) => Object.assign({ speaker: 'none', voice: 'narrator', text }, extra || {});
const NAD = (text, expr, extra) => L('nadya', text, expr, extra);

const dialogueSystem = {
    queue: [], currentIndex: 0, visibleChars: 0, charTimer: 0, charDelay: 0.03, voiceTick: 0,
    choiceIndex: 0, parsedSegments: [], totalPlainLength: 0, onEnd: null, marks: [], pauses: [], pauseT: 0, pausedAt: -1,

    start(lines, onEnd) {
        if (!lines || !lines.length) { gameState.mode = 'OVERWORLD'; return; }
        this.queue = lines; this.currentIndex = 0; this.onEnd = onEnd || null;
        gameState.mode = 'DIALOGUE';
        this.loadLine(0);
    },
    finish() {
        gameState.mode = 'OVERWORLD';
        const cb = this.onEnd; this.onEnd = null;
        if (cb) cb();
    },
    loadLine(idx) {
        const line = this.queue[idx];
        if (line.choices && !line._ext) {
            line._ext = true;
            if (!line.noHint && line.hint !== false) line.choices = line.choices.concat([{ label: 'Что мне делать?', hintOpt: true }]);
            if (!line.noExit) line.choices = line.choices.concat([{ label: 'Уйти', exit: true }]);
        }
        this.visibleChars = 0; this.charTimer = 0; this.voiceTick = 0; this.choiceIndex = 0; this.pauseT = 0; this.pausedAt = -1;
        this.parsedSegments = this.parse(line.text || '');
        this.totalPlainLength = this.parsedSegments.reduce((a, s) => a + s.text.length, 0);
        if (line.onStart) line.onStart();
    },
    inferExpr(line) {
        if (line.expr && line.expr !== 'normal') return line.expr;
        const t = (line.text || '').replace(/\{[^}]*\}/g, ''), sp = line.speaker, dark = killRoute();
        if (!sp || sp === 'none') return 'normal';
        if (/\?!|!\?/.test(t)) return 'shock';
        if (/ПРОСТ|ПРОЩ|ЖАЛЬ|прости|жаль|прощай/.test(t)) return 'sad';
        if (dark && sp !== 'nadya' && /\.\.\./.test(t)) return ['puzzles', 'wpnz'].includes(sp) ? 'sad' : 'scared';
        if (/^\*\s*\.\.\./.test(t)) return sp === 'wpnz' ? 'tired' : 'tense';
        if (/\.\.\.\s*$/.test(t)) return 'tired';
        if (/\?\s*$/.test(t)) return 'confused';
        return 'normal';
    },
    exprNow(line) {
        let e = this.inferExpr(line);
        for (const m of this.marks) if (m.at <= this.visibleChars) e = m.e;
        return e;
    },
    parse(raw) {
        this.marks = []; this.pauses = [];
        const colors = { yellow: '#ffff00', red: '#ff3b3b', cyan: '#42e8ff', pink: '#ff7ac0', green: '#7dff9a' };
        // вырезаем теги {~expr} и {p}, запоминая позицию в «чистом» тексте
        let clean = '', pos = 0; const tagRe = /\{(~[a-z]+|p)\}/g; let tm, li = 0, plainLen = 0;
        const stripLen = (s) => s.replace(/\{\/?(yellow|red|cyan|pink|green)\}/g, '').length;
        while ((tm = tagRe.exec(raw)) !== null) {
            const before = raw.slice(li, tm.index); clean += before; plainLen += stripLen(before);
            if (tm[1] === 'p') this.pauses.push(plainLen); else this.marks.push({ at: plainLen, e: tm[1].slice(1) });
            li = tagRe.lastIndex;
        }
        clean += raw.slice(li); raw = clean;
        const segs = []; const re = /\{(yellow|red|cyan|pink|green)\}(.*?)\{\/\1\}/g;
        let last = 0, m;
        while ((m = re.exec(raw)) !== null) {
            if (m.index > last) segs.push({ text: raw.slice(last, m.index), color: '#ffffff' });
            segs.push({ text: m[2], color: colors[m[1]] }); last = re.lastIndex;
        }
        if (last < raw.length) segs.push({ text: raw.slice(last), color: '#ffffff' });
        return segs;
    },
    update(dt) {
        const line = this.queue[this.currentIndex];
        if (!line) { this.finish(); return; }
        const typing = this.visibleChars < this.totalPlainLength;
        if (typing) {
            if (isCancel()) { this.visibleChars = this.totalPlainLength; return; }
            if (this.pauseT > 0) { this.pauseT -= dt; return; }
            this.charTimer += dt;
            const delay = line.slow ? 0.06 : this.charDelay;
            const mood = this.exprNow(line);
            while (this.charTimer >= delay && this.visibleChars < this.totalPlainLength) {
                this.charTimer -= delay; this.visibleChars++; this.voiceTick++;
                if (this.voiceTick % 2 === 1) audio.playVoice(line.voice || 'narrator', mood);
                if (this.pauses.includes(this.visibleChars) && this.pausedAt !== this.visibleChars) { this.pausedAt = this.visibleChars; this.pauseT = 0.42; break; }
            }
        } else if (line.choices && line.choices.length) {
            const n = line.choices.length;
            if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.choiceIndex = (this.choiceIndex - 1 + n) % n; audio.playMenuMove(); }
            else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.choiceIndex = (this.choiceIndex + 1) % n; audio.playMenuMove(); }
            else if (isCancel()) {
                const ei = line.choices.findIndex(c => c.exit);
                if (ei >= 0) { audio.playMenuMove(); this.pickChoice(line.choices[ei], line); }
            }
            else if (isConfirm()) { audio.playMenuConfirm(); this.pickChoice(line.choices[this.choiceIndex], line); }
            return;
        }
        if (isConfirm()) {
            if (typing) this.visibleChars = this.totalPlainLength;
            else if (!line.choices) {
                if (line.onComplete) { line.onComplete(); return; }
                this.currentIndex++;
                if (this.currentIndex < this.queue.length) this.loadLine(this.currentIndex); else this.finish();
            }
        }
    },
    pickChoice(ch, line) {
        if (!ch) { this.finish(); return; }
        if (ch.hintOpt) {
            const q = this.queue, i = this.currentIndex, oe = this.onEnd;
            this.start([NA('* {yellow}Цель:{/yellow} ' + goalHint() + '.')], () => { this.queue = q; this.currentIndex = i; this.onEnd = oe; gameState.mode = 'DIALOGUE'; this.loadLine(i); });
            return;
        }
        if (ch.exit) {
            const b = BYE[line.speaker];
            if (b && Math.random() < 0.7) this.start([L(line.speaker, pick(b, 'bye' + line.speaker))]);
            else this.finish();
            return;
        }
        if (ch.action) ch.action(); else this.finish();
    },
    measureLines(maxW) {   // сколько строк займёт реплика целиком (для высоты окна и места под выбор)
        ctx.font = '16px "VT323", monospace';
        let cx = 0, n = 1;
        for (const seg of this.parsedSegments) for (const tok of seg.text.split(/(\s+)/)) {
            if (!tok) continue; const w = ctx.measureText(tok).width;
            if (tok.trim().length && cx + w > maxW && cx > 0) { cx = 0; n++; }
            if (cx === 0 && !tok.trim().length) continue; cx += w;
        }
        return n;
    },
    draw() {
        const line = this.queue[this.currentIndex];
        if (!line) return;
        const ACC = { puzzles: '#ff5ca8', wpnz: '#42e8ff', chef: '#ff8a2a', djbug: '#b48cff', claper: '#e8e8f0', aunt: '#ffb0d0', nadya: '#ffb0d0', buffer: '#7dff9a' };
        const hasP = line.speaker && line.speaker !== 'none', bw = 448, bx = 16, tx = bx + (hasP ? 76 : 14), maxW = (bx + bw - 14) - tx;
        const typed = this.visibleChars >= this.totalPlainLength, chs = line.choices && line.choices.length ? line.choices : null;
        const textH = this.measureLines(maxW) * 16, bh = Math.max(80, 24 + textH + (chs ? chs.length * 16 + 6 : 0) + 6), by = 258 - bh;
        panel(bx, by, bw, bh, { accent: ACC[line.speaker] || '#ff5ca8' });
        if (hasP) drawPortrait(bx + 10, by + 12, 56, line.speaker, this.exprNow(line), { talk: !typed && this.pauseT <= 0, dark: killRoute() });
        this.drawText(tx, by + 20, maxW, 16);
        if (typed && chs) {
            ctx.font = '15px "VT323", monospace';
            chs.forEach((c, i) => {
                const cy = by + 24 + textH + i * 16;
                hit(tx - 4, cy - 12, maxW + 4, 16, 'ch' + i, () => { this.choiceIndex = i; }, () => { this.choiceIndex = i; press('Enter'); });
                if (i === this.choiceIndex) { ctx.fillStyle = 'rgba(255,255,0,.1)'; ctx.fillRect(tx - 4, cy - 12, maxW + 4, 16); drawPixelHeart(tx + 2, cy - 8, 8); ctx.fillStyle = '#ffff00'; } else ctx.fillStyle = '#fff';
                ctx.fillText(c.label, tx + 16, cy);
            });
        } else if (typed && !chs && Math.floor(performance.now() / 400) % 2 === 0) {
            ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw - 22, by + bh - 14, 6, 4); ctx.fillRect(bx + bw - 21, by + bh - 10, 4, 2); ctx.fillRect(bx + bw - 20, by + bh - 8, 2, 2);
        }
    },
    drawText(sx, sy, maxW, lh) {
        ctx.font = '16px "VT323", monospace';
        let cx = sx, cy = sy, rem = this.visibleChars;
        for (const seg of this.parsedSegments) {
            if (rem <= 0) break;
            const vis = seg.text.slice(0, rem); rem -= vis.length;
            ctx.fillStyle = seg.color;
            for (const tok of vis.split(/(\s+)/)) {
                if (!tok) continue;
                const w = ctx.measureText(tok).width;
                if (tok.trim().length && cx + w > sx + maxW) { cx = sx; cy += lh; }
                if (cx === sx && !tok.trim().length) continue;
                ctx.fillText(tok, Math.round(cx), Math.round(cy)); cx += w;
            }
        }
    }
};

// ----------------------------------------------------------------------------
// 7. ПОВТОРНЫЕ РЕАКЦИИ: say(id, последовательность, цикл)
// ----------------------------------------------------------------------------
const BYE = {
    buffer: ['* ...пока... я как раз... загрузился... нет, завис.', '* ...уже... уходишь?.. я... так и не... дошёл до ста.'],
    chef: ['* Заходи ещё! Только не с пустыми руками!', '* Иди-иди, у меня плита остывает!'],
    djbug: ['* Ловлю тебя на следующем бите, детка!', '* Бас по тебе уже скучает!'],
    aunt: ['* Заходи на чай, деточка.', '* Тише, тише. Кассеты спят.'],
    claper: ['* ХЛОП! Увидимся в кадре, актриса!', '* Но сцена всё равно не закончена!'],
    puzzles: ['* УХОДИШЬ?! ЭФИР ЭТОГО НЕ ЗАБУДЕТ!', '* НЕ УХОДИ ДАЛЕКО! РЕЙТИНГ ПАДАЕТ!'],
    wpnz: ['* ... ХОРОШО.', '* ... ТОЛЬКО НЕ ПРОПАДАЙ.']
};
const toLines = (x) => (Array.isArray(x) ? x : [x]).map(l => (typeof l === 'string' ? NA(l) : l));
const META_STARE = [
    '* Вы осматриваете это уже в который раз. Предмет начинает чувствовать себя в центре внимания.',
    '* Вы смотрите на это так долго, что оно, кажется, смутилось.',
    '* Вы настойчивы. Это достойно уважения. Или медицинского осмотра.'
];
/** Первые визиты — по порядку из seq; потом случайно из loop; на «круглых» повторах — мета-шутка. */
function say(id, seq, loop, extraFn) {
    const n = bump(id);
    let out;
    if (n < seq.length) out = seq[n];
    else if (loop && loop.length) {
        const k = n - seq.length;
        out = (k > 0 && k % 12 === 0) ? pick(META_STARE, 'meta') : pick(loop, id);
    } else out = seq[seq.length - 1];
    const lines = toLines(out);
    if (extraFn) extraFn(n, lines);
    dialogueSystem.start(lines);
    return n;
}

// ----------------------------------------------------------------------------
// 8. СОХРАНЕНИЕ
// ----------------------------------------------------------------------------
const saveMenuSystem = {
    choiceIndex: 0, savedSuccess: false, confirming: false, confIdx: 1, picking: false, slotIdx: 0, savedSlot: 0,
    open() {
        gameState.mode = 'SAVE_MENU'; gameState.hp = gameState.maxHp; this.choiceIndex = 0; this.savedSuccess = false; this.confirming = false; this.picking = false;
        this.slotIdx = Math.max(0, (gameState.slot || lastSlot() || 1) - 1);
        audio.playSaveChime();
    },
    doSave(i) { gameState.savedCount++; saveToSlot(i); this.savedSlot = i; this.savedSuccess = true; this.picking = false; audio.playSaveChime(); },
    update() {
        if (this.savedSuccess) { if (isConfirm() || isCancel()) { gameState.mode = 'OVERWORLD'; this.afterSave(); } return; }
        if (this.confirming) {
            if (justPressed['ArrowLeft'] || justPressed['KeyA'] || justPressed['ArrowRight'] || justPressed['KeyD']) { this.confIdx ^= 1; audio.playMenuMove(); }
            else if (isCancel()) this.confirming = false;
            else if (isConfirm()) { if (this.confIdx === 0) { this.confirming = false; restartGame(); } else this.confirming = false; }
            return;
        }
        if (this.picking) {
            if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.slotIdx = (this.slotIdx + 2) % 3; audio.playMenuMove(); }
            else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.slotIdx = (this.slotIdx + 1) % 3; audio.playMenuMove(); }
            else if (isCancel()) this.picking = false;
            else if (isConfirm()) this.doSave(this.slotIdx + 1);
            return;
        }
        if (justPressed['ArrowLeft'] || justPressed['KeyA']) { this.choiceIndex = (this.choiceIndex + 2) % 3; audio.playMenuMove(); }
        else if (justPressed['ArrowRight'] || justPressed['KeyD']) { this.choiceIndex = (this.choiceIndex + 1) % 3; audio.playMenuMove(); }
        else if (isCancel()) gameState.mode = 'OVERWORLD';
        else if (isConfirm()) {
            if (this.choiceIndex === 0) { this.picking = true; audio.playMenuConfirm(); }
            else if (this.choiceIndex === 1) gameState.mode = 'OVERWORLD';
            else { this.confirming = true; this.confIdx = 1; audio.playMenuConfirm(); }
        }
    },
    afterSave() {
        const n = gameState.savedCount;
        const t = {
            1: [NA('* Первое сохранение. Решимость наполняет вас, а пиксели вокруг вроде бы стали чуть ярче.')],
            3: [NA('* Три сохранения. Звезда явно привыкает к вам.')],
            6: [NA('* Вы сохраняетесь так часто, что звезда начала подозревать вас в паранойе.')],
            10: [NA('* Десять сохранений! Если бы за это давали пиццу, вы бы уже открыли пиццерию.')],
            20: [NA('* Двадцать сохранений. Звезда просит больше не будить её по ночам.')]
        }[n];
        if (t) dialogueSystem.start(t);
    },
    draw() {
        const picking = this.picking && !this.savedSuccess, bw = picking ? 330 : 310, bh = picking ? 190 : 128, bx = Math.round(240 - bw / 2), by = Math.round(135 - bh / 2);
        panel(bx, by, bw, bh, { accent: '#ffe94a' });
        ctx.font = '18px "VT323", monospace'; ctx.fillStyle = this.savedSuccess ? '#ff0' : '#fff';
        const time = formatPlayTime(this.savedSuccess && gameState.lastSave ? gameState.lastSave.playTimeSeconds : gameState.playTimeSeconds);
        ctx.fillText(gameState.name + '   LV ' + gameState.lv + '   ' + time, bx + 18, by + 28);
        ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#9ad8ff'; ctx.fillText(ROOM_NAMES[gameState.currentRoom], bx + 18, by + 48);
        if (this.savedSuccess) { ctx.font = '18px "VT323", monospace'; ctx.fillStyle = '#ff0'; ctx.fillText('Файл сохранён в слот ' + this.savedSlot + '.', bx + 18, by + 92); hit(0, 0, 480, 270, 'sv', null, clickZ); }
        else if (this.confirming) {
            ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#ff6a6a'; ctx.fillText('Начать заново? Слоты останутся, но несохранённое пропадёт.', bx + 18, by + 76);
            ['Да, заново', 'Нет'].forEach((nm, i) => { const x = bx + 40 + i * 120; hit(x, by + 90, 100, 28, 'cf' + i, () => { this.confIdx = i; }, () => { this.confIdx = i; clickZ(); }); button(x, by + 90, 100, 28, nm, this.confIdx === i, { font: 16, col: i === 0 ? '#c83a3a' : '#ff7b00' }); });
        } else if (picking) {
            for (let i = 0; i < 3; i++) { const y = by + 58 + i * 36; hit(bx + 12, y, bw - 24, 32, 'sl' + i, () => { this.slotIdx = i; }, () => { this.slotIdx = i; clickZ(); }); drawSlotRow(bx + 12, y, bw - 24, 32, i + 1, this.slotIdx === i, slotInfo(i + 1) ? 'перезапись' : ''); }
            ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#8a7aa8'; ctx.textAlign = 'center'; ctx.fillText('Выберите слот. Z: сохранить, X: назад', 240, by + bh - 6); ctx.textAlign = 'left';
        } else {
            ['Сохранить', 'Вернуться', 'Заново'].forEach((nm, i) => { const x = bx + 14 + i * 98; hit(x, by + 70, 92, 32, 'sm' + i, () => { this.choiceIndex = i; }, () => { this.choiceIndex = i; clickZ(); }); button(x, by + 70, 92, 32, nm, this.choiceIndex === i, { font: 16, col: i === 2 ? '#a05a5a' : '#ff7b00' }); });
        }
    }
};

// ----------------------------------------------------------------------------
// 9. КАТ-СЦЕНЫ И ЭФФЕКТЫ
// ----------------------------------------------------------------------------
const fx = { flash: 0, flashMax: 1, shake: 0 };
const cutsceneSystem = {
    active: false, steps: [], stepIndex: 0, timer: 0, exclamation: null,
    run(steps) { this.active = true; this.steps = steps; this.stepIndex = 0; this.timer = 0; steps[0].init && steps[0].init(); },
    walkAndShout(dx, after) {
        this.run([
            { duration: 0.65, init: () => { player.dir = 'right'; }, update: (dt) => { player.x += dx * dt; player.walkTimer += dt; } },
            { duration: 0.5, init: () => { player.walkTimer = 0; this.exclamation = { x: player.x + 8, y: player.y - 22 }; audio.playExclamation(); }, update: () => {} },
            { duration: 0.05, init: () => { this.exclamation = null; this.active = false; after(); }, update: () => {} }
        ]);
    },
    startIntro() {
        player.x = 230; player.y = 176; player.dir = 'up';
        gameState.visited.hall = Math.max(1, gameState.visited.hall || 0);
        this.run([
            { duration: 0.9, init: () => { }, update: () => { } },
            { duration: 0.5, init: () => { this.exclamation = { x: player.x + 8, y: player.y - 22 }; audio.playExclamation(); }, update: () => { } },
            { duration: 0.05, init: () => { this.exclamation = null; this.active = false; dialogueSystem.start([
                NA('* Холодные лампы. Вестибюль без окон. Пахнет пылью и чем-то разогретым.'),
                NAD('* Так. {p}Я только что сидела дома. С пледом. С чаем. {p}Теперь у меня нет ни пледа, ни чая, ни дома.', 'shock'),
                NAD('* Спокойно. Правило потерявшегося: сначала осмотреться. {p}Потом не есть ничего незнакомого.', 'determined'),
                NA('* Подсказка: {yellow}Z{/yellow} — действие, {yellow}X{/yellow} — меню (там цель, предметы, детали). Жёлтая звезда сохраняет игру. У стены кто-то загружается. Поговорите с ним.')
            ]); }, update: () => { } }
        ]);
    },
    startDinner() {
        const kp = F('killed_puzzles'), kw = F('killed_wpnz');
        if (kp && kw) { setF('duoDone'); dialogueSystem.start([NA('* Обеденный зал. Стол накрыт на двоих. Свечи горят ровно. Никого нет.'), NAD('* ...', 'shock'), NA('* Дальняя дверь больше не заперта.')]); return; }
        if (kp || kw) { this.walkAndShout(42, () => dialogueSystem.start([NAD('* Стол накрыт на двоих, а за ним сидит только один. Он на меня даже не смотрит.', 'shock'), NA('* Подойдите к {cyan}' + (kp ? 'WPNZ' : 'Mr. Puzzles') + '{/cyan}.')])); return; }
        this.walkAndShout(42, () => dialogueSystem.start([
            NAD('* Огромный зал, длинный стол, свечи... Выглядит как ужин для очень важных переговоров. И все смотрят на меня.', 'normal'),
            NA('* Рядом стоят {cyan}Mr. Puzzles{/cyan} и {cyan}WPNZ{/cyan}. Подойдите к любому из них и нажмите {yellow}Z{/yellow}.')
        ]));
    },
    update(dt) {
        if (!this.active) return;
        const st = this.steps[this.stepIndex];
        if (!st) { this.active = false; return; }
        st.update(dt); this.timer += dt;
        if (this.timer >= st.duration) {
            this.stepIndex++; this.timer = 0;
            if (this.stepIndex < this.steps.length) this.steps[this.stepIndex].init && this.steps[this.stepIndex].init(); else this.active = false;
        }
    },
    draw() {
        if (!this.exclamation) return;
        const bx = Math.round(this.exclamation.x - 4), by = Math.round(this.exclamation.y);
        ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, 12, 13);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(bx + .5, by + .5, 11, 12);
        ctx.fillStyle = '#ff2a2a'; ctx.fillRect(bx + 5, by + 2, 2, 6); ctx.fillRect(bx + 5, by + 9, 2, 2);
    }
};

// ----------------------------------------------------------------------------
// 10. ФИНАЛ: титры и поздравление
// ----------------------------------------------------------------------------
const endingSystem = {
    phase: 'credits', t: 0, lines: [], stars: [], fireworks: [], kind: 'home', route: 'pacifist',
    start(kind) {
        const kp = F('killed_puzzles'), kw = F('killed_wpnz');
        this.route = !killRoute() ? 'pacifist' : (kp && kw ? 'void' : 'dark');
        gameState.mode = 'ENDING'; this.albumShown = false; this.kind = kind; this.phase = 'credits'; this.t = 0; this.fireworks = [];
        setF('endingSeen'); persistSave();
        const s = gameState.stats;
        const mercyTxt = s.fights === 0 ? 'Никого не обидела: чистое «пощады»' : (s.mercies === 0 ? 'Решала всё силой — ну, почти' : 'Кого-то пощадила, с кем-то подралась');
        this.lines = [
            ['SMG4 x UNDERTALE', '#ffff00', 2], ['ПРИКЛЮЧЕНИЕ НАДИ', '#ffffff', 2], ['', 0, 1],
            ['В ГЛАВНОЙ РОЛИ', '#ff7ac0', 1], ['НАДЯ', '#ffffff', 2], ['', 0, 1],
            ['ВЕДУЩИЙ ЭФИРА', '#42e8ff', 1], ['Mr. Puzzles', '#ffffff', 1],
            ['ОХРАНА, РАЦИЯ И КУРТКА', '#42e8ff', 1], ['WPNZ', '#ffffff', 1],
            ['КУХНЯ', '#42e8ff', 1], ['Шеф Гриль', '#ffffff', 1],
            ['РАДИОРУБКА 104', '#42e8ff', 1], ['DJ Баг', '#ffffff', 1],
            ['АРХИВ КАССЕТ', '#42e8ff', 1], ['Тётя Эфирка', '#ffffff', 1],
            ['ЗАКУЛИСЬЕ', '#42e8ff', 1], ['Клэпер', '#ffffff', 1],
            ...(this.route === 'pacifist' && F('badge') ? [['КОМНАТА ОТДЫХА', '#42e8ff', 1], ['Meggy и Луиджи', '#ffffff', 1], ['СТУДИЯ «КОЛЕСО ФОРТУНЫ»', '#42e8ff', 1], ['Боб и Фишь', '#ffffff', 1],
                ['МАСТЕРСКАЯ БАГОВ', '#42e8ff', 1], ['Tari и Saiko', '#ffffff', 1], ['СТАТИК-ПУСТОШЬ', '#42e8ff', 1], ['Toomp и SMG4', '#ffffff', 1]] : []),
            ['ЗАГРУЖАЕТСЯ...', '#42e8ff', 1], ['Буфер  (99%)', '#ffffff', 1], ['', 0, 1],
            ['ВРЕМЯ В ЭФИРЕ: ' + formatPlayTime(gameState.playTimeSeconds), '#ffff00', 1],
            ['ПАДЕНИЙ В ПРЯМОМ ЭФИРЕ: ' + s.deaths, '#ffff00', 1],
            ['СОХРАНЕНИЙ: ' + gameState.savedCount, '#ffff00', 1],
            ['СЪЕДЕНО ПИЦЦЫ: ' + s.pizzaEaten, '#ffff00', 1],
            ['МИЛОТЫ СОБРАНО: ' + cuteCount() + ' ИЗ 8', '#ff9ac8', 1],
            ['ОРЕХОВ И ТВОРОГА НЕ ПОДАВАЛИ', '#ff9ac8', 1],
            [mercyTxt, '#7dff9a', 1],
            ...this.routeLines(),
            ['', 0, 1],
            [kind === 'home' ? 'Канал «ДОМ» включён.' : 'Ещё один эпизод. Только для своих.', '#ffffff', 1],
            ['Все зрители довольны. Почти.', '#ffffff', 1], ['', 0, 1], ['', 0, 1]
        ];
        this.stars = Array.from({ length: 60 }, () => ({ x: Math.random() * 480, y: Math.random() * 270, s: 0.3 + Math.random() * 1.2 }));
    },
    routeLines() {
        const s = gameState.stats, r = [];
        if (this.route === 'pacifist') {
            r.push(['НИ ОДНОГО ВРАГА НЕ ПОСТРАДАЛО', '#7dff9a', 1]);
            if (s.deaths === 0) r.push(['НИ РАЗУ НЕ УПАЛА — ЭФИР В ШОКЕ', '#ffe94a', 1]);
            if (F('secretDone')) r.push(['СЕКРЕТНЫЙ ЭФИР: НАЙДЕН', '#ff7ac0', 1]);
            if (F('argShared')) r.push(['СПОР РЕШЁН: ШОУ НА ДВОИХ', '#42e8ff', 1]); else if (F('argShift')) r.push(['СПОР РЕШЁН: ЭФИР ПО ОЧЕРЕДИ', '#42e8ff', 1]); else if (F('argVote')) r.push(['СПОР РЕШЁН: НИЧЬЯ ГОЛОСОВАНИЕМ', '#42e8ff', 1]);
        } else {
            r.push(['ВЫБЫЛИ ИЗ ЭФИРА:', '#ff6a6a', 1]);
            const names = { puzzles: 'Mr. Puzzles', wpnz: 'WPNZ', chef: 'Шеф Гриль', dj: 'DJ Баг', claper: 'Клэпер' };
            Object.keys(names).forEach(k => { if (F('killed_' + k)) r.push([names[k], '#ffffff', 1]); });
        }
        return r;
    },
    update(dt) {
        this.t += dt;
        if (this.phase === 'credits') {
            const total = this.lines.length * 24 + 270;
            if (this.t > total / 38 || isConfirm()) {
                const toCard = () => { this.phase = 'card'; this.t = 0; audio.playVictory(); };
                if (this.route === 'pacifist' && !this.albumShown) { this.albumShown = true; albumSystem.startFinale(toCard); }
                else toCard();
            }
        } else {
            if (Math.random() < dt * 2.6) {
                const x = 60 + Math.random() * 360, y = 40 + Math.random() * 110;
                const col = pick(['#ff5ca8', '#6ff3ff', '#ffe94a', '#8aef9a', '#b88aef'], 'fw');
                this.fireworks.push({ x, y, t: 0, col, parts: Array.from({ length: 14 }, (_, i) => ({ a: i / 14 * Math.PI * 2, v: 25 + Math.random() * 30 })) });
                audio.playFirework();
            }
            this.fireworks.forEach(f => { f.t += dt; });
            this.fireworks = this.fireworks.filter(f => f.t < 1.4);
            if (this.t > 2 && isConfirm()) { gameState.mode = 'OVERWORLD'; audio.playMenuConfirm(); dialogueSystem.start([NA('* Эфир продолжается. Спасибо, что играла, {yellow}Надя{/yellow}.')]); }
        }
        this.stars.forEach(s => { s.y += s.s * dt * 12; if (s.y > 270) s.y = 0; });
    },
    draw() {
        ctx.fillStyle = '#05050e'; ctx.fillRect(0, 0, 480, 270);
        ctx.fillStyle = '#fff';
        this.stars.forEach(s => ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1));
        if (this.phase === 'credits') {
            ctx.textAlign = 'center';
            this.lines.forEach((ln, i) => {
                const y = 280 + i * 24 - this.t * 38;
                if (y < -10 || y > 280 || !ln[0]) return;
                ctx.font = ln[2] === 2 ? '22px "VT323", monospace' : '17px "VT323", monospace';
                ctx.fillStyle = ln[1]; ctx.fillText(ln[0], 240, Math.round(y));
            });
            ctx.textAlign = 'left';
            ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#6a6a8a'; ctx.textAlign = 'right'; ctx.fillText('Z — пропустить', 470, 262); ctx.textAlign = 'left';
        } else {
            this.fireworks.forEach(f => f.parts.forEach(p => {
                const d = p.v * f.t, x = f.x + Math.cos(p.a) * d, y = f.y + Math.sin(p.a) * d + 20 * f.t * f.t;
                ctx.fillStyle = f.col; ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4);
                ctx.fillRect(Math.round(x), Math.round(y), 2, 2); ctx.globalAlpha = 1;
            }));
            ctx.textAlign = 'center';
            ctx.font = '16px "Press Start 2P", monospace';
            const dk = this.route !== 'pacifist';
            ctx.fillStyle = dk ? '#aaaaaa' : '#ffe94a'; ctx.fillText(this.route === 'void' ? 'ЭТО ВСЕГО ЛИШЬ ИГРА.' : (dk ? 'ЭФИР ОКОНЧЕН.' : 'С НАСТУПАЮЩИМ'), 240, 132);
            ctx.fillStyle = dk ? '#888' : '#ff5ca8'; ctx.fillText(dk ? 'С НОВЫМ ГОДОМ,' : 'НОВЫМ ГОДОМ,', 240, 160);
            const pulse = 1 + Math.floor(Math.sin(this.t * 6) * 0.5 + 0.5);
            ctx.fillStyle = '#6ff3ff'; ctx.font = (20 + pulse) + 'px "Press Start 2P", monospace'; ctx.fillText('НАДЯ!', 240, 196);
            if (GIFT_FROM) { ctx.font = '18px "VT323", monospace'; ctx.fillStyle = '#ffffff'; ctx.fillText(GIFT_FROM, 240, 230); }
            if (this.route !== 'pacifist') { ctx.font = '15px "VT323", monospace'; ctx.fillStyle = '#ff9a9a'; ctx.fillText('Загрузи сохранение — всё можно пройти иначе.', 240, 244); }
            if (this.t > 2) { ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#8a8aaa'; ctx.fillText('Z — вернуться в игру', 240, 258); }
            ctx.textAlign = 'left';
        }
    }
};
