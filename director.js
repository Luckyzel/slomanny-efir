// ============================================================================
// DIRECTOR: катсцены списком команд. Ходьба, диалоги с выбором, затемнение, зум, «вырезка» Диктора,
// эмоции над головами. Удерживайте Backspace или Esc, чтобы пропустить сцену (выборы не пропускаются).
// ============================================================================
const D = {
    wait: (s) => ({ k: 'wait', s }), say: (lines) => ({ k: 'say', lines }), move: (who, x, y, o) => Object.assign({ k: 'move', who, to: [x, y] }, o || {}),
    face: (dir) => ({ k: 'face', dir }), look: (x, y) => ({ k: 'look', at: x === undefined ? null : [x, y] }), zoom: (z, x, y, s) => ({ k: 'zoom', z, at: x === undefined ? null : [x, y], s: s || 0.6 }),
    ov: (a, s, col) => ({ k: 'ov', a, s: s === undefined ? 0.6 : s, col: col || '#000' }), flash: (s) => ({ k: 'flash', s: s || 0.4 }), shake: (s) => ({ k: 'shake', s: s || 0.4 }),
    cut: (s, text) => ({ k: 'cut', s: s || 0.9, text }), room: (id, x, y, dir) => ({ k: 'room', id, x, y, dir }), call: (f) => ({ k: 'call', f }), flag: (id, v) => ({ k: 'flag', id, v }),
    title: (text) => ({ k: 'title', text }), emote: (who, g) => ({ k: 'emote', who, g }), music: (name) => ({ k: 'music', name }), par: (...seqs) => ({ k: 'par', cmds: seqs }),
    letter: (on) => ({ k: 'letter', on }), branch: (prompt, opts) => ({ k: 'branch', prompt, opts }), pose: (who, st) => ({ k: 'pose', who, st })
};
function dirActor(who) {
    if (who === 'player') return { get x() { return player.x; }, get y() { return player.y; }, set(x, y) { player.x = x; player.y = y; } };
    const it = ROOMS[gameState.currentRoom].byId[who]; if (!it) return null;
    return { get x() { return it.x; }, get y() { return it.y; }, set(x, y) { const dx = x - it.x, dy = y - it.y; it.x += dx; it.sx += dx; it.y += dy; it.sy += dy; it.by += dy; } };
}
const hasChoice = (c) => c.k === 'branch' || (c.k === 'say' && c.lines.some(l => l.choices));
const DH = {
    wait: { start: c => { c._t = 0; }, tick: (c, dt) => (c._t += dt) >= c.s, fast: () => { } },
    say: { start: c => { c._done = false; if (c.lines.length) dialogueSystem.start(c.lines, () => { c._done = true; }); else c._done = true; }, tick: c => c._done, fast: () => { } },
    branch: {
        start: (c, s) => { c._done = false; c._sub = null; director.skipping = false;
            const ln = Object.assign({}, c.prompt, { noExit: true, noHint: true, choices: c.opts.map((o, i) => ({ label: o.label, action: () => { c._pick = i; dialogueSystem.finish(); } })) });
            dialogueSystem.start([ln], () => { c._done = true; }); },
        tick: (c, dt) => { if (!c._done) return false; if (!c._sub) c._sub = new Seq(c.opts[c._pick].cmds || []); c._sub.tick(dt, director.skipping); return c._sub.done; }
    },
    move: {
        start: c => { c._a = dirActor(c.who); },
        tick: (c, dt) => {
            const a = c._a; if (!a) return true; const tx = c.to[0], ty = c.to[1], dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), sp = (c.spd || 70) * (c.run ? 1.65 : 1) * dt;
            if (c.who === 'player') { player.auto = true; player.running = !!c.run; player.walkTimer += dt * (c.run ? 1.5 : 1); player.stride = (player.stride || 0) + Math.min(d, sp) / (c.run ? 15 : 12); player.lastRun = !!c.run; stepDust(Math.min(d, sp)); player.dir = c.face && d < 1 ? c.face : (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); }
            if (d <= sp) { a.set(tx, ty); if (c.who === 'player') { player.auto = false; player.running = false; player.walkTimer = 0; if (c.face) player.dir = c.face; } return true; }
            a.set(a.x + dx / d * sp, a.y + dy / d * sp); return false;
        },
        fast: c => { const a = dirActor(c.who); if (a) a.set(c.to[0], c.to[1]); if (c.who === 'player') { player.auto = false; player.running = false; player.walkTimer = 0; if (c.face) player.dir = c.face; } }
    },
    face: { start: c => { player.dir = c.dir; }, fast: c => { player.dir = c.dir; } },
    look: { start: c => { director.focus = c.at ? { x: c.at[0], y: c.at[1] } : null; }, fast: c => { director.focus = c.at ? { x: c.at[0], y: c.at[1] } : null; } },
    zoom: { start: c => { director.z.to = c.z; director.z.at = c.at; director.z.spd = Math.abs(c.z - director.z.cur) / Math.max(0.05, c.s); }, tick: (c, dt) => { c._t = (c._t || 0) + dt; return c._t >= c.s; }, fast: c => { director.z.cur = director.z.to = c.z; director.z.at = c.at; } },
    ov: { start: c => { director.ov.col = c.col; director.ov.to = c.a; director.ov.spd = Math.abs(c.a - director.ov.a) / Math.max(0.05, c.s); c._t = 0; }, tick: (c, dt) => (c._t += dt) >= c.s, fast: c => { director.ov.a = director.ov.to = c.a; director.ov.col = c.col; } },
    flash: { start: c => { fx.flash = fx.flashMax = c.s; c._t = 0; }, tick: (c, dt) => (c._t += dt) >= c.s * 0.5, fast: () => { } },
    shake: { start: c => { fx.shake = c.s; audio.playBoom(); c._t = 0; }, tick: (c, dt) => (c._t += dt) >= c.s, fast: () => { } },
    cut: { start: c => { director.cutT = c.s; director.cutText = c.text || 'ПРОПУЩЕНО'; c._t = 0; [90, 70, 120].forEach((f, i) => setTimeout(() => audio.playTone({ freq: f * 4, endFreq: f, type: 'sawtooth', duration: 0.12, vol: 0.07 }), i * 140)); }, tick: (c, dt) => (c._t += dt) >= c.s, fast: () => { } },
    room: {
        start: c => { c._done = false; fade.begin(() => { switchRoom(c.id, c.x, c.y, true); if (c.dir) player.dir = c.dir; cam.room = null; }, () => { c._done = true; }); },
        tick: c => c._done, fast: c => { switchRoom(c.id, c.x, c.y, true); if (c.dir) player.dir = c.dir; cam.room = null; }
    },
    call: { start: c => { c.f(); }, fast: c => { if (!c.noskip) c.f(); } },
    flag: { start: c => setF(c.id, c.v), fast: c => setF(c.id, c.v) },
    title: { start: c => titleCard.show(c.text), fast: () => { } },
    emote: { start: c => { director.emotes.push({ who: c.who, g: c.g, t: 1.3 }); audio.playExclamation(); }, fast: () => { } },
    music: { start: c => { director.music = c.name; }, fast: c => { director.music = c.name; } },
    letter: { start: c => { director.letterTo = c.on ? 1 : 0; }, fast: c => { director.letterTo = c.on ? 1 : 0; director.letter = director.letterTo; } },
    pose: { start: c => { director.poses[c.who] = c.st; }, fast: c => { director.poses[c.who] = c.st; } },
    par: {
        start: c => { c._ss = c.cmds.map(x => new Seq(x)); }, tick: (c, dt) => { c._ss.forEach(s => s.tick(dt, director.skipping)); return c._ss.every(s => s.done); },
        fast: c => { c.cmds.map(x => new Seq(x)).forEach(s => s.tick(0, true)); }
    }
};
class Seq {
    constructor(cmds) { this.c = cmds; this.i = 0; this.done = false; this.started = false; }
    tick(dt, skipping) {
        for (let n = 0; n < 80 && !this.done; n++) {
            if (this.i >= this.c.length) { this.done = true; break; }
            const c = this.c[this.i], H = DH[c.k]; if (!H) { this.i++; continue; }
            if (!this.started) {
                this.started = true;
                if (skipping && H.fast && !hasChoice(c)) { H.fast(c); this.i++; this.started = false; continue; }
                if (H.start) H.start(c, this);
            }
            if (!H.tick || H.tick(c, dt, this) === true) { if (H.end) H.end(c); this.i++; this.started = false; dt = 0; continue; }
            break;
        }
    }
}
const director = {
    active: false, seq: null, onEnd: null, skipHold: 0, skipping: false, runT: 0, focus: null, music: null, emotes: [], poses: {},
    z: { cur: 1, to: 1, at: null, spd: 2 }, ov: { a: 0, to: 0, spd: 1, col: '#000' }, cutT: 0, cutText: '', letter: 0, letterTo: 0, last: performance.now(),
    run(cmds, onEnd) {
        this.seq = new Seq(cmds); this.onEnd = onEnd || null; this.active = true; cutsceneSystem.active = true; this.skipHold = 0; this.skipping = false; this.runT = 0;
        player.auto = false; this.emotes = []; this.poses = {};
    },
    hold(dt) { if (keys['Backspace'] || keys['Escape']) { this.skipHold += dt; if (this.skipHold > 0.7) this.skipping = true; } else this.skipHold = 0; },
    update(dt) {
        this.runT += dt;
        this.hold(dt);
        this.seq.tick(this.skipping ? 0.016 : dt, this.skipping);
        if (this.seq.done) this.end();
    },
    reset() { this.active = false; this.seq = null; this.onEnd = null; this.skipping = false; this.focus = null; this.music = null; this.emotes = []; this.poses = {}; this.z.cur = this.z.to = 1; this.ov.a = this.ov.to = 0; this.letter = this.letterTo = 0; this.cutT = 0; cutsceneSystem.active = false; player.auto = false; player.running = false; if (typeof vnClear === 'function') vnClear(); },
    end() {
        const cb = this.onEnd; this.onEnd = null; this.active = false; cutsceneSystem.active = false; this.skipping = false; this.focus = null; this.letterTo = 0;
        this.z.to = 1; this.ov.to = 0; this.ov.spd = 2; this.music = null; player.auto = false; player.walkTimer = 0; player.running = false;
        if (cb) cb();
    },
    fxStep() {   // раз в кадр отрисовки: плавные зум, затемнение, рамка
        const now = performance.now(), dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
        const z = this.z; if (z.cur !== z.to) { const d = z.to - z.cur, s = z.spd * dt; z.cur = Math.abs(d) <= s ? z.to : z.cur + Math.sign(d) * s; }
        const o = this.ov; if (o.a !== o.to) { const d = o.to - o.a, s = o.spd * dt; o.a = Math.abs(d) <= s ? o.to : o.a + Math.sign(d) * s; }
        this.letter += (this.letterTo - this.letter) * Math.min(1, dt * 6);
        if (this.cutT > 0) this.cutT -= dt;
        this.emotes.forEach(e => { e.t -= dt; }); this.emotes = this.emotes.filter(e => e.t > 0);
    },
    post() {   // поверх готового кадра
        this.fxStep(); const z = this.z;
        if (z.cur > 1.001) {
            const w = 480 / z.cur, h = 270 / z.cur, cx = z.at ? z.at[0] - Math.round(cam.x) : 240, cy = z.at ? z.at[1] - Math.round(cam.y) : 135;
            const sx = Math.max(0, Math.min(480 - w, cx - w / 2)), sy = Math.max(0, Math.min(270 - h, cy - h / 2));
            ctx.imageSmoothingEnabled = false; ctx.drawImage(canvas, sx * 2, sy * 2, w * 2, h * 2, 0, 0, 480, 270);
        }
        if (this.cutT > 0) {
            const t = performance.now() / 60; ctx.fillStyle = 'rgba(2,6,10,.72)'; ctx.fillRect(0, 0, 480, 270);
            for (let i = 0; i < 9; i++) { const r = Math.sin(t * (i + 3) + i * 91) * 4375.5, y = Math.floor((r - Math.floor(r)) * 250), h = 3 + (i % 3) * 6; ctx.fillStyle = i % 2 ? 'rgba(143,240,255,.55)' : 'rgba(255,255,255,.35)'; ctx.fillRect(Math.round((Math.sin(t + i) * 26)), y, 480, h); }
            drawCrisp(this.cutText, 240, 140, 26, Math.floor(t / 3) % 2 ? '#9ff4ff' : '#ffffff', 'center');
        }
        if (this.ov.a > 0.002) { ctx.globalAlpha = Math.min(1, this.ov.a); ctx.fillStyle = this.ov.col; ctx.fillRect(0, 0, 480, 270); ctx.globalAlpha = 1; }
        if (this.letter > 0.01) { const h = Math.round(24 * this.letter); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 480, h); ctx.fillRect(0, 270 - h, 480, h); }
        if (this.active) {
            if (this.skipHold > 0.05) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(330, 250, 142, 14); ctx.fillStyle = '#ffe94a'; ctx.fillRect(332, 252, Math.min(1, this.skipHold / 0.7) * 138, 10); drawCrisp('пропуск...', 401, 261, 12, '#fff', 'center'); }
            else if (this.runT < 4 && gameState.mode === 'OVERWORLD') drawCrisp('Удерживайте Backspace: пропустить сцену', 470, 262, 12, '#9a90b8', 'right');
        }
    },
    drawWorld() {   // эмоции над головами: в координатах мира
        this.emotes.forEach(e => {
            let x, y; if (e.who === 'player') { x = player.x + 12; y = player.y - 28; } else { const it = ROOMS[gameState.currentRoom].byId[e.who]; if (!it) return; x = it.sx + (GAME_DATA.atlas[it.spr] ? GAME_DATA.atlas[it.spr].w : 20) / 2; y = it.sy - 10; }
            vnEmote(e.g, Math.round(x), Math.round(y));
        });
    }
};
(function () {
    const _du = dialogueSystem.update; dialogueSystem.update = function (dt) {
        if (director.active) { director.hold(dt); if (director.skipping) { const ln = this.queue[this.currentIndex]; if (!(ln && ln.choices)) { this.finish(); return; } } }
        _du.call(this, dt);
    };
    const _cu = cutsceneSystem.update; cutsceneSystem.update = function (dt) { if (director.active) director.update(dt); else _cu.call(this, dt); };
    const _cd = cutsceneSystem.draw; cutsceneSystem.draw = function () { _cd.call(this); director.drawWorld(); };
    const _hud = drawHud; drawHud = function () { director.post(); if (!director.active) _hud(); };
    const _ct = camTarget; camTarget = function (room) {
        const t = _ct(room), f = director.focus; if (!f) return t; const g = room.geo, fit = (size, view, p) => size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p - view / 2));
        return { x: fit(g.W, V_WIDTH, f.x), y: fit(g.H, V_HEIGHT, f.y) };
    };
    const _dtk = desiredTrack; desiredTrack = function () { if (director.music && gameState.mode !== 'BATTLE') return director.music; return _dtk(); };
})();
