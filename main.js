
// ----------------------------------------------------------------------------
// 25. ПЕРЕМЕЩЕНИЕ ПО КОМНАТАМ И ОТРИСОВКА
// ----------------------------------------------------------------------------
const BUMP_LINES = [
    ['* Вы упёрлись в стену. Стена не против.'],
    ['* Вы настойчиво идёте в стену. Стена вежливо молчит.'],
    ['* Вы бьётесь в препятствие. Препятствие считает это приветствием.'],
    ['* Стены в этом мире крепкие. Вы проверили. Дважды.'],
    ['* Вы и стена теперь знакомы лично.'],
    ['* Вы пытаетесь пройти сквозь стену. В игре это называется «выходом за рамки». Но не сегодня.']
];
const IDLE_LINES = [
    ['* Вы постояли. Прожекторы тихо гудят. Никто не торопит, и это, пожалуй, самое странное.']
];
let bumpTime = 0, bumpCooldown = 0, idleCount = 0, lastStepMs = 0;
const DUST = [];
function stepDust(md) {   // облачка из-под ног при беге и резком старте
    if (!player.running) return; player._dd = (player._dd || 0) + md; if (player._dd < 9) return; player._dd = 0;
    const ox = { left: 9, right: -9, up: 0, down: 0 }[player.dir] || 0;
    DUST.push({ x: player.x + 12 + ox + (Math.random() - 0.5) * 6, y: player.y + 30 + (Math.random() - 0.5) * 2, t: 0, vx: -(player.dir === 'left' ? -1 : player.dir === 'right' ? 1 : 0) * 10 + (Math.random() - 0.5) * 8, vy: -8 - Math.random() * 6 });
}
function drawDust(dt) {
    for (let i = DUST.length - 1; i >= 0; i--) { const d = DUST[i]; d.t += dt; if (d.t > 0.38) { DUST.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; const k = d.t / 0.38, s = Math.round(2 + k * 2);
        ctx.fillStyle = 'rgba(214,206,222,' + (0.55 * (1 - k)).toFixed(2) + ')'; ctx.fillRect(Math.round(d.x - s / 2), Math.round(d.y - s / 2), s, s); }
}

function tryExits(room) {
    const feet = { x: player.x + 5, y: player.y + 20, w: 14, h: 11 };
    for (const ex of room.exits) {
        if (!rectsOverlap(feet, exitRect(room, ex.d))) continue;
        if (ex.req && !F(ex.req)) {
            const n = bump('gate_' + ex.blk);
            player.x += PUSH[ex.d][0]; player.y += PUSH[ex.d][1]; player.walkTimer = 0;
            const g = GATES[ex.blk](n);
            dialogueSystem.start(g);
            return true;
        }
        switchRoom(ex.to, ex.x, ex.y);
        return true;
    }
    return false;
}

function updateOverworld(dt) {
    if (cutsceneSystem.active) { cutsceneSystem.update(dt); return; }
    const room = ROOMS[gameState.currentRoom];
    if (player.sit) {   // сидим: любое движение или Z — встать, X / правый Shift — меню
        lastInputTime = performance.now(); idleCount = 0; player.walkTimer = 0;
        if (justPressed['KeyX'] || justPressed['ShiftRight']) { pauseMenu.open(); return; }
        if (keys['ArrowLeft'] || keys['ArrowRight'] || keys['ArrowUp'] || keys['ArrowDown'] || keys['KeyA'] || keys['KeyD'] || keys['KeyW'] || keys['KeyS'] || isConfirm()) standUp();
        return;
    }
    let dx = 0, dy = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) { dx--; player.dir = 'left'; }
    if (keys['ArrowRight'] || keys['KeyD']) { dx++; player.dir = 'right'; }
    if (keys['ArrowUp'] || keys['KeyW']) { dy--; player.dir = 'up'; }
    if (keys['ArrowDown'] || keys['KeyS']) { dy++; player.dir = 'down'; }
    if (bumpCooldown > 0) bumpCooldown -= dt;
    const shiftHeld = !!(keys['ShiftLeft'] || keys['RunBtn']);
    player.running = !!((settings.autorun ? !shiftHeld : shiftHeld) && (dx || dy));
    const spd = player.speed * (player.running ? 1.65 : 1);
    if (dx || dy) {
        if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
        player.walkTimer += dt * (player.running ? 1.5 : 1);
        const ho = { x: 5, y: 20, w: 14, h: 11 }, ox0 = player.x, oy0 = player.y;
        let moved = false;
        const nx = { x: player.x + dx * spd * dt + ho.x, y: player.y + ho.y, w: ho.w, h: ho.h };
        if (!isColliding(nx)) { player.x += dx * spd * dt; moved = moved || dx !== 0; }
        const ny = { x: player.x + ho.x, y: player.y + dy * spd * dt + ho.y, w: ho.w, h: ho.h };
        if (!isColliding(ny)) { player.y += dy * spd * dt; moved = moved || dy !== 0; }
        const md = Math.hypot(player.x - ox0, player.y - oy0); if (md > 0) { player.stride = (player.stride || 0) + md / (player.running ? 15 : 12); player.lastRun = player.running; stepDust(md); }
        if (moved) {
            bumpTime = 0; gameState.stats.stepsF = (gameState.stats.stepsF || 0) + spd * dt / 8; if (player.running) gameState.stats.runF = (gameState.stats.runF || 0) + spd * dt / 8;
            const st = Math.floor(gameState.stats.stepsF);
            if (st !== gameState.stats.steps) {
                gameState.stats.steps = st;
            }
        } else {
            bumpTime += dt;
            if (bumpTime > 1.1 && bumpCooldown <= 0) {
                bumpTime = 0; bumpCooldown = 14; audio.playBump();
                const k = gameState.stats.bumps++;
                dialogueSystem.start([NA(BUMP_LINES[Math.min(k, BUMP_LINES.length - 1)][0])]);
                return;
            }
        }
    } else { player.walkTimer = 0; bumpTime = 0; }

    if (tryExits(room)) return;

    // простой: комментарии, если игрок стоит без движения
    const idleMs = performance.now() - lastInputTime;
    if (!F('idleShown') && idleMs > 40000) {   // только один раз за игру
        lastInputTime = performance.now(); setF('idleShown');
        dialogueSystem.start([NA(IDLE_LINES[0][0])]);
        return;
    }

    if (justPressed['KeyX'] || justPressed['ShiftRight']) { pauseMenu.open(); return; }   // правый Shift и X — меню, левый Shift — бег
    if (isConfirm()) {
        const it = probeItem(room);
        if (it) { idleCount = 0; interact(it); }
    }
}

function interactable(it) { return (it.solid || it.npc || it.talk) && itemVisible(it); }
function probeItem(room) {
    const reach = 14;
    const probe = { x: player.x, y: player.y + 8, w: player.w, h: player.h - 8 };
    if (player.dir === 'up') probe.y -= reach; if (player.dir === 'down') probe.y += reach;
    if (player.dir === 'left') probe.x -= reach; if (player.dir === 'right') probe.x += reach;
    let best = null, bd = 1e9;
    for (const it of room.items) {
        if (!interactable(it) || !rectsOverlap(probe, it)) continue;
        const d = Math.hypot(it.x + it.w / 2 - (player.x + 12), it.y + it.h / 2 - (player.y + 26));
        if (d < bd) { bd = d; best = it; }
    }
    return best;
}

function drawShadow(cx, y, w) {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(Math.round(cx - w / 2) + 1, y - 1, w - 2, 1); ctx.fillRect(Math.round(cx - w / 2), y, w, 2); ctx.fillRect(Math.round(cx - w / 2) + 1, y + 2, w - 2, 1);
}

const ASH = Array.from({ length: 46 }, (_, i) => ({ x: (i * 97) % 480, y: (i * 53) % 270, v: 6 + (i % 7) * 2.2, s: 1 + (i % 3 === 0 ? 1 : 0) }));
const DARK_HIDE = ['spotlight', 'discoball', 'lightrig'];
function darkLevel() { const k = gameState.stats.kills; return k > 0 ? Math.min(1, 0.1 + k * 0.2) : 0; }
const SPK_ITEMS = { puzzles: ['puzzles_studio', 'puzzles_dinner', 'puzzles_end', 'puzzles_secret'], wpnz: ['wpnz_prison', 'wpnz_dinner', 'wpnz_end', 'wpnz_secret'], chef: ['chef'], djbug: ['djbug'], claper: ['claper'], buffer: ['buffer'], aunt: ['aunt'] };
function speakerPose(it, time) {
    if (gameState.mode !== 'DIALOGUE') return null;
    const line = dialogueSystem.queue[dialogueSystem.currentIndex];
    if (!line || !SPK_ITEMS[line.speaker] || !SPK_ITEMS[line.speaker].includes(it.id)) return null;
    const e = dialogueSystem.exprNow(line), typing = dialogueSystem.visibleChars < dialogueSystem.totalPlainLength;
    const P = { dx: 0, dy: 0, rot: 0 };
    if (typing) P.dy -= Math.abs(Math.sin(time * 14)) * 0.9;
    if (e === 'shock') P.dy -= Math.abs(Math.sin(time * 9)) * 2;
    else if (e === 'happy') P.dy -= Math.abs(Math.sin(time * 8)) * 2.5;
    else if (e === 'sad' || e === 'tired') { P.dy += 1; P.rot = -0.04; }
    else if (e === 'angry' || e === 'scared') P.dx = Math.round(Math.sin(time * 40));
    else if (e === 'tense') P.dx = Math.round(Math.sin(time * 25) * 0.6);
    else if (e === 'confused') P.rot = Math.sin(time * 3) * 0.06;
    else if (e === 'hurt') { P.rot = -0.1; P.dx = Math.round(Math.sin(time * 40)); }
    else if (e === 'glitch') P.dx = Math.round(Math.sin(time * 60) * 2);
    return P;
}
// значок «можно поговорить»: клавиша Z с хвостиком, всё пикселями (без шрифтов)
const Z_GLYPH = ['1111111', '0000110', '0001100', '0011000', '0110000', '1100000', '1111111'];
function drawZHint(cx, top, time) {
    const w = 15, h = 15, bob = Math.round(Math.sin(time * 5) * 1.5), x = cx - 7, y = Math.round(top) - h - 6 + bob;
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 1, y + 3, w, h);
    ctx.fillStyle = '#14102a'; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillStyle = '#fff3a8'; ctx.fillRect(x + 2, y + 1, w - 4, h - 2); ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
    ctx.fillStyle = '#f2b928'; ctx.fillRect(x + 2, y + h - 4, w - 4, 2);
    ctx.fillStyle = '#14102a'; ctx.fillRect(cx - 2, y + h, 5, 1); ctx.fillRect(cx - 1, y + h + 1, 3, 1); ctx.fillRect(cx, y + h + 2, 1, 1);
    ctx.fillStyle = '#fff3a8'; ctx.fillRect(cx - 1, y + h - 1, 3, 1); ctx.fillRect(cx, y + h, 1, 1);
    ctx.fillStyle = '#14102a';
    Z_GLYPH.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] === '1') ctx.fillRect(x + 4 + i, y + 3 + j, 1, 1); });
}
// ---- камера: в больших комнатах следует за Надей, в маленьких комната по центру экрана
const cam = { x: 0, y: 0, room: null, lock: false };
function camTarget(room) {
    const g = room.geo, px = player.x + 12, py = player.y + 22;
    const fit = (size, view, p) => size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p - view / 2));
    return { x: fit(g.W, V_WIDTH, px), y: fit(g.H, V_HEIGHT, py) };
}
function updateCamera(room, roomId) {
    const t = camTarget(room);
    if (cam.room !== roomId) { cam.room = roomId; cam.x = t.x; cam.y = t.y; return; }
    if (cam.lock) return;
    cam.x += (t.x - cam.x) * 0.2; cam.y += (t.y - cam.y) * 0.2;
    if (Math.abs(t.x - cam.x) < 0.4) cam.x = t.x; if (Math.abs(t.y - cam.y) < 0.4) cam.y = t.y;
}

function drawOverworld(time) {
    const roomId = gameState.currentRoom, room = ROOMS[roomId];
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
    let ox = 0, oy = 0;
    if (fx.shake > 0) { ox = Math.round((Math.random() - .5) * 4); oy = Math.round((Math.random() - .5) * 4); }
    ctx.save(); ctx.translate(ox, oy);
    const dk = darkLevel(), canF = 'filter' in ctx;
    if (dk && canF) ctx.filter = `grayscale(${(0.55 * dk).toFixed(2)}) brightness(${(1 - 0.3 * dk).toFixed(2)}) contrast(0.95)`;
    updateCamera(room, roomId);
    const camX = Math.round(cam.x), camY = Math.round(cam.y), G = room.geo;
    ctx.save(); ctx.translate(-camX, -camY);
    if (imgOk(BG_IMG[roomId])) { const bg = BG_IMG[roomId], bk = bg._k || 1; ctx.drawImage(bg, 0, 0, bg.width / bk, bg.height / bk); }
    drawExitMarkers(room, time);

    const list = [];
    for (const it of room.items) {
        if (!itemVisible(it)) continue;
        if (dk && DARK_HIDE.includes(it.spr)) continue;
        list.push({ y: it.by, draw: () => {
            if (it.customDraw) { it.customDraw(it, time); return; }
            const spr = itemSprite(it), m = GAME_DATA.atlas[spr];
            let fr = 0; if (it.fps && m && m.n > 1) fr = Math.floor(time * it.fps * (dk ? 0.35 : 1)) % m.n;
            let bob = 0; if (it.npc) bob = Math.round(Math.sin(time * 2 + it.sx * .1) * 0.6);
            if (it.npc || it.id.startsWith('star_')) drawShadow(it.sx + (m ? m.w : 20) / 2, it.by - 2, Math.min(m ? m.w : 20, 22));
            const P = speakerPose(it, time);
            if (P) { ctx.save(); ctx.translate(it.sx + (m ? m.w : 20) / 2, it.by); ctx.rotate(P.rot); ctx.translate(-(it.sx + (m ? m.w : 20) / 2), -it.by); drawSpr(spr, fr, it.sx + P.dx, it.sy + bob + P.dy); ctx.restore(); }
            else drawSpr(spr, fr, it.sx, it.sy + bob);
            if (it.npc && GAME_DATA.ph && GAME_DATA.ph.includes(it.spr)) {
                ctx.font = '13px "VT323", monospace'; ctx.textAlign = 'center'; const nm = it.spr.toUpperCase(), lx = it.sx + (m ? m.w : 24) / 2, ly = it.sy + bob - 4;
                ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(lx - ctx.measureText(nm).width / 2 - 3, ly - 11, ctx.measureText(nm).width + 6, 13); ctx.fillStyle = '#ffe94a'; ctx.fillText(nm, lx, ly); ctx.textAlign = 'left';
            }
        } });
    }
    const moving = player.auto || keys['ArrowLeft'] || keys['ArrowRight'] || keys['ArrowUp'] || keys['ArrowDown'] || keys['KeyA'] || keys['KeyD'] || keys['KeyW'] || keys['KeyS'];
    list.push({ y: player.sit ? player.sit.it.by + 1 : player.y + 32, draw: () => {
        const sitting = !!player.sit; if (sitting) { ctx.save(); ctx.translate(0, 5); ctx.beginPath(); ctx.rect(player.x - 24, player.y - 40, 72, 40 + 32 - 15); ctx.clip(); } else drawShadow(player.x + 12, player.y + 31, 16);
        const _dt = Math.min(0.05, time - (player._lt === undefined ? time : player._lt)); player._lt = time;
        const live = moving && gameState.mode === 'OVERWORLD', st0 = player.stride || 0;
        if (!live && st0 % 4 > 0.001) player.stride = Math.min(st0 + _dt * 14, st0 - st0 % 4 + 4);   // дошагать до стоячей позы, а не «щёлкнуть» ногами
        if (player.stride >= 400) player.stride -= 400;
        const fr = Math.floor(player.stride || 0) % 4;
        const runSet = live ? player.running : (fr > 0 && !!player.lastRun);
        const still = !live && fr === 0 && gameState.mode === 'OVERWORLD' && !player.sit;
        const actK = player.actT > 0 ? (player.actT -= _dt, player.actT / 0.22) : 0;
        let pose = null;
        if (gameState.mode === 'DIALOGUE') { const ln = dialogueSystem.queue[dialogueSystem.currentIndex]; if (ln && ln.speaker === 'nadya') pose = NADYA_POSE[dialogueSystem.exprNow(ln)]; }
        const pm = null;   // старые позы-спрайты Нади отключены: диалоговые эмоции теперь в портретах
        if (pm) {
            const typing = dialogueSystem.visibleChars < dialogueSystem.totalPlainLength, bob = typing ? -Math.abs(Math.sin(time * 14)) * 0.9 : 0;
            drawSpr('nadya_pose_' + pose, 0, player.x + 12 - pm.w / 2, player.y + 32 - pm.h + bob);
        } else {
            let jx = 0, jy = 0;
            if (gameState.mode === 'DIALOGUE') {   // живая реакция телом, пока говорит Надя
                const ln = dialogueSystem.queue[dialogueSystem.currentIndex], ex = ln && ln.speaker === 'nadya' ? dialogueSystem.exprNow(ln) : null;
                if (ex === 'shock' || ex === 'scared' || ex === 'hurt') jx = Math.sin(time * 55) * 0.8;
                else if (ex === 'happy' || ex === 'laugh' || ex === 'wink') jy = -Math.abs(Math.sin(time * 9)) * 1.6;
                else if (ex === 'sad' || ex === 'tired') jy = 1;
            }
            const nm = runSet ? 'nadya_run_' + player.dir : 'nadya_' + player.dir, sp = GAME_DATA.atlas[nm];
            if (actK > 0) { const ax = { left: -1, right: 1, up: 0, down: 0 }[player.dir] || 0; jx += ax * Math.sin(actK * Math.PI) * 1.6; jy -= Math.sin(actK * Math.PI) * 1.2; }   // тянется к предмету
            const bx = Math.round(player.x + 12 - sp.w / 2 + jx), by = Math.round(player.y + 32 - sp.h + 1 + jy), fm = sp.f[fr] || sp.f[0];
            if (still && Math.sin(time * 2.2) > 0.55) { ctx.drawImage(ATLAS_IMG, fm[0], fm[1], sp.sw || sp.w, sp.sh || sp.h, bx, by - 1, sp.w, sp.h + 1); }   // вдох: на пиксель выше
            else drawSpr(nm, fr, bx, by);
        }
        if (sitting) ctx.restore(); else if (typeof drawMiniHeld === 'function') drawMiniHeld(time);
    } });
    list.push({ y: player.y + 33, draw: () => drawDust(Math.min(0.05, time - (window._dustT === undefined ? time : window._dustT)) , window._dustT = time) });
    list.sort((a, b) => a.y - b.y).forEach(i => i.draw());
    ctx.restore();

    if (dk) {
        if (canF) ctx.filter = 'none';
        ctx.fillStyle = `rgba(8,8,24,${(0.12 + 0.12 * dk).toFixed(2)})`; ctx.fillRect(0, 0, 480, 270);
        const g = ctx.createRadialGradient(240, 135, 70, 240, 135, 290); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${(0.5 * dk).toFixed(2)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 270);
        ctx.fillStyle = 'rgba(190,190,205,0.55)'; ASH.forEach(a => { const y = (a.y + time * a.v) % 270, x = (a.x + Math.sin(time * 0.6 + a.y) * 6 + 480) % 480; ctx.fillRect(Math.round(x), Math.round(y), a.s, a.s); });
        if (Math.sin(time * 7) * Math.sin(time * 13.3) > 0.96) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, 480, 270); }
    }
    // мерцающие огни поверх сцены (в координатах мира)
    ctx.save(); ctx.translate(-camX, -camY);
    if (!dk && roomId === 'prison') { const a = Math.floor(time * 2) % 2 === 0; if (a) { ctx.fillStyle = 'rgba(255,59,42,0.07)'; ctx.fillRect(44, 64, G.W - 88, G.H - 106); } }
    if (!dk && roomId === 'radio') { const a = 0.06 + 0.04 * Math.sin(time * 6); ctx.fillStyle = `rgba(255,63,164,${a})`; ctx.fillRect(44, 64, G.W - 88, G.H - 106); }
    if (roomId === 'control' && F('remoteBuilt')) { ctx.fillStyle = `rgba(111,243,255,${0.05 + 0.03 * Math.sin(time * 4)})`; ctx.fillRect(44, 64, G.W - 88, G.H - 106); }

    // подсказка [Z]
    if (gameState.mode === 'OVERWORLD' && !cutsceneSystem.active) {
        const it = probeItem(room);
        if (it) {
            const m = GAME_DATA.atlas[itemSprite(it)];
            const topY = m ? it.sy : it.y;
            drawZHint(Math.round(it.sx + (m ? m.w : it.w) / 2), Math.max(30, topY), time);
        }
    }
    cutsceneSystem.draw();
    ctx.restore();
    ctx.restore();
    if (gameState.mode === 'FADE' || fade.phase) { ctx.fillStyle = `rgba(0,0,0,${fade.alpha()})`; ctx.fillRect(0, 0, 480, 270); }
    if (fx.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, fx.flash / fx.flashMax)})`; ctx.fillRect(0, 0, 480, 270); }
    drawHud();
    drawTitleCard(0.016);
}

// ----------------------------------------------------------------------------
// 26. ГЛАВНЫЙ ЦИКЛ
// ----------------------------------------------------------------------------
let lastTime = performance.now();
function desiredTrack() {
    const md = gameState.mode;
    if (md === 'BATTLE') return battleSystem.phase === 'INTRO' ? null : 'b_' + battleSystem.enemyType;
    if (md === 'GAMEOVER') return null;
    if (md === 'TITLE') return titleSystem.screen === 'bye' ? null : 'title';
    if (md === 'RHYTHM') return 'rhythm';
    if (md === 'INTRO') return 'intro';
    if (md === 'DRAW') return 'draw';
    if (md === 'COOK') return 'cook';
    if (md === 'WHEEL') return 'gameshow';
    if (md === 'TUNE') return 'static';
    if (md === 'ACH') return achScreen.from === 'TITLE' ? 'title' : gameState.currentRoom;
    if (md === 'ALBUM') return 'ending';
    if (md === 'ENDING') return F('route_kill') && endingSystem.route === 'void' ? null : 'ending';
    return gameState.currentRoom;
}
function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000); lastTime = now;
    const t = now / 1000;
    if (fx.flash > 0) fx.flash -= dt; if (fx.shake > 0) fx.shake -= dt;
    HITS.length = 0;
    if (!['GAMEOVER', 'ENDING', 'RHYTHM', 'COOK', 'WHEEL', 'TUNE', 'TITLE'].includes(gameState.mode)) gameState.playTimeSeconds += dt;
    switch (gameState.mode) {
        case 'OVERWORLD': updateOverworld(dt); if (['OVERWORLD', 'DIALOGUE', 'FADE', 'PAUSE'].includes(gameState.mode)) drawOverworld(t); break;
        case 'FADE': fade.update(dt); drawOverworld(t); break;
        case 'DIALOGUE': dialogueSystem.update(dt); drawOverworld(t); if (gameState.mode === 'DIALOGUE') dialogueSystem.draw(); break;
        case 'TITLE': titleSystem.update(dt); if (gameState.mode === 'TITLE') titleSystem.draw(t); else drawOverworld(t); break;
        case 'SETTINGS': settingsMenu.update(); drawOverworld(t); if (gameState.mode === 'SETTINGS') settingsMenu.draw(90, 50); break;
        case 'PAUSE': pauseMenu.update(); drawOverworld(t); if (gameState.mode === 'PAUSE') pauseMenu.draw(); break;
        case 'SAVE_MENU': saveMenuSystem.update(); drawOverworld(t); if (gameState.mode === 'SAVE_MENU') saveMenuSystem.draw(); break;
        case 'BATTLE': battleSystem.update(dt); if (gameState.mode === 'BATTLE') battleSystem.draw(); else drawOverworld(t); break;
        case 'RHYTHM': rhythmSystem.update(dt); if (gameState.mode === 'RHYTHM') rhythmSystem.draw(); else drawOverworld(t); break;
        case 'WHEEL': wheelSystem.update(dt); if (gameState.mode === 'WHEEL') wheelSystem.draw(); else drawOverworld(t); break;
        case 'TUNE': tuneSystem.update(dt); if (gameState.mode === 'TUNE') tuneSystem.draw(); else drawOverworld(t); break;
        case 'COOK': cookSystem.update(dt); if (gameState.mode === 'COOK') cookSystem.draw(); else drawOverworld(t); break;
        case 'GAMEOVER': gameOverSystem.update(dt); if (gameState.mode === 'GAMEOVER') gameOverSystem.draw(); else drawOverworld(t); break;
        case 'PHOTO': photoSystem.update(dt); if (gameState.mode === 'PHOTO') photoSystem.draw(t); else drawOverworld(t); break;
        case 'ACH': achScreen.update(dt); if (gameState.mode === 'ACH') { if (achScreen.from === 'TITLE') { titleSystem.drawScene ? 0 : 0; } else drawOverworld(t); achScreen.draw(); } else if (gameState.mode === 'TITLE') titleSystem.draw(t); else drawOverworld(t); break;
        case 'ALBUM': albumSystem.update(dt); if (gameState.mode === 'ALBUM') albumSystem.draw(); else drawOverworld(t); break;
        case 'INTRO': introSystem.update(dt); if (gameState.mode === 'INTRO') introSystem.draw(); else drawOverworld(t); break;
        case 'DRAW': inkStudio.update(dt); if (gameState.mode === 'DRAW') inkStudio.draw(); else drawOverworld(t); break;
        case 'ENDING': endingSystem.update(dt); if (gameState.mode === 'ENDING') endingSystem.draw(); else drawOverworld(t); break;
    }
    if (['OVERWORLD', 'DIALOGUE', 'PAUSE', 'FADE'].includes(gameState.mode)) { storyWatch(); }
    achTick(dt); achDrawToast();
    audio.pitch = killRoute() ? 0.84 : 1;
    try { music.set(desiredTrack(), killRoute()); } catch (e) { }
    clearJust();
    requestAnimationFrame(gameLoop);
}

window.onload = () => {
    // звук как можно раньше: пробуем сразу, а если браузер требует жест — любое касание/клавиша включит музыку мгновенно
    try { audio.init(); } catch (e) { }
    ['pointerdown', 'mousedown', 'keydown', 'touchstart', 'click', 'wheel', 'pointermove'].forEach(ev => window.addEventListener(ev, () => { try { if (audio.ctx && audio.ctx.state !== 'running') audio.ctx.resume(); else if (!audio.ctx) audio.init(); } catch (e) { } }, { passive: true }));
    roomIndicator.textContent = `Локация: ${ROOM_NAMES[gameState.currentRoom]}`;
    titleSystem.open('splash');
    lastInputTime = performance.now();
    requestAnimationFrame(gameLoop);
};
