// ============================================================================
// Единый стиль интерфейса (плоские тёмные панели, один акцент), HUD и маркеры проходов.
// Функции с теми же именами, что в ui2.js/main.js, перекрывают их (последнее объявление выигрывает).
// ============================================================================
function panel(x, y, w, h, o) {
    o = o || {}; const ac = o.accent || '#ff5ca8';
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(x + 1, y + 3, w, h);
    ctx.fillStyle = 'rgba(12,9,28,.95)'; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillStyle = 'rgba(206,192,255,.85)'; ctx.fillRect(x + 2, y, w - 4, 1); ctx.fillRect(x + 2, y + h - 1, w - 4, 1); ctx.fillRect(x, y + 2, 1, h - 4); ctx.fillRect(x + w - 1, y + 2, 1, h - 4);
    ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + w - 2, y + 1, 1, 1); ctx.fillRect(x + 1, y + h - 2, 1, 1); ctx.fillRect(x + w - 2, y + h - 2, 1, 1);
    ctx.fillStyle = ac; ctx.fillRect(x + 6, y + 2, w - 12, 1);
}
function button(x, y, w, h, label, active, o) {
    o = o || {}; const col = o.col || '#b8a8e8';
    ctx.fillStyle = active ? 'rgba(255,233,74,.16)' : 'rgba(255,255,255,.05)'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = active ? '#ffe94a' : col; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    const sz = +(o.font || 15), lw = crispWidth(label, sz), col2 = active ? '#ffe94a' : (o.dim ? '#8a7aa8' : '#f2ecff');
    if (o.left) drawCrisp(label, x + 22, y + Math.round(h / 2 + sz * 0.3), sz, col2);
    else drawCrisp(label, Math.round(x + w / 2 + (active && !o.noheart ? 5 : 0)), y + Math.round(h / 2 + sz * 0.3), sz, col2, 'center');
    if (active && !o.noheart) drawPixelHeart(o.left ? x + 8 : Math.round(x + w / 2 - lw / 2 - 8), y + Math.round(h / 2) - 4, 8);
}
function drawHud() {
    if (player.sit && gameState.mode === 'OVERWORLD') drawCrisp('Любая стрелка или Z: встать', 240, 262, 14, '#ffffff', 'center');
    const hp = gameState.hp, mx = gameState.maxHp, f = foodTotal(), x = 8, y = 7, h = 17;
    const tx = hp + '/' + mx, tw = crispWidth(tx, 12), bw = 40, fw = f > 0 ? 28 : 0;
    const w = 20 + bw + 6 + tw + 8 + fw;
    ctx.fillStyle = 'rgba(8,6,20,.74)'; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillStyle = 'rgba(206,192,255,.55)'; ctx.fillRect(x + 2, y, w - 4, 1); ctx.fillRect(x + 2, y + h - 1, w - 4, 1);
    drawPixelHeart(x + 6, y + 4, 9, hp / mx > .3 ? '#ff4a6a' : '#ff2020');
    const bx = x + 20, k = Math.max(0, hp / mx);
    ctx.fillStyle = '#2a1020'; ctx.fillRect(bx, y + 6, bw, 5); ctx.fillStyle = k > .3 ? '#ffe94a' : '#ff4a4a'; ctx.fillRect(bx, y + 6, Math.round(bw * k), 5);
    drawCrisp(tx, bx + bw + 6, y + 13, 12, '#ffffff');
    if (f > 0) { const fx = bx + bw + 6 + tw + 8; drawFoodIcon('pizza', fx, y + 2); drawCrisp('' + f, fx + 15, y + 13, 12, '#ffb02a'); }
}
// заметные проёмы: свет в проходе, стрелки наружу и название комнаты рядом
function drawExitMarkers(room, time) {
    const g = room.geo, W = g.W, H = g.H, pulse = (Math.sin(time * 4) + 1) / 2;
    room.exits.forEach(ex => {
        const d = ex.d; let rx, ry, rw, rh, vx = 0, vy = 0;
        if (d === 'L') { rx = 24; ry = g.dy; rw = 20; rh = 60; vx = -1; }
        else if (d === 'R') { rx = W - 44; ry = g.dy; rw = 20; rh = 60; vx = 1; }
        else if (d === 'T') { rx = g.dx; ry = 20; rw = 48; rh = 44; vy = -1; }
        else { rx = g.dx; ry = H - 42; rw = 48; rh = 24; vy = 1; }
        ctx.fillStyle = '#04030a'; ctx.fillRect(rx, ry, rw, rh);                              // проём тёмный
        const gr = vx ? ctx.createLinearGradient(vx < 0 ? rx + rw : rx, 0, vx < 0 ? rx : rx + rw, 0) : ctx.createLinearGradient(0, vy < 0 ? ry + rh : ry, 0, vy < 0 ? ry : ry + rh);
        gr.addColorStop(0, 'rgba(255,226,150,' + (0.34 + pulse * 0.16).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,226,150,0)');
        ctx.fillStyle = gr; ctx.fillRect(rx, ry, rw, rh);
        ctx.fillStyle = '#ffe94a'; ctx.globalAlpha = 0.9;                                      // косяк
        if (vx) { ctx.fillRect(rx, ry - 2, rw, 2); ctx.fillRect(rx, ry + rh, rw, 2); } else { ctx.fillRect(rx - 2, ry, 2, rh); ctx.fillRect(rx + rw, ry, 2, rh); }
        ctx.globalAlpha = 1;
        const cx = rx + rw / 2, cy = ry + rh / 2, o = Math.round(pulse * 3);
        // стрелка-«шеврон»
        ctx.fillStyle = '#ffe94a'; ctx.globalAlpha = 0.6 + pulse * 0.4;
        const tri = (px, py, dx, dy) => { ctx.beginPath(); if (dx) { ctx.moveTo(px, py - 5); ctx.lineTo(px + dx * 6, py); ctx.lineTo(px, py + 5); } else { ctx.moveTo(px - 5, py); ctx.lineTo(px, py + dy * 6); ctx.lineTo(px + 5, py); } ctx.fill(); };
        if (vx) tri(vx < 0 ? rx + rw + 5 - o : rx - 5 + o, cy, vx, 0); else tri(cx, vy < 0 ? ry + rh + 5 - o : ry - 5 + o, 0, vy);
        ctx.globalAlpha = 1;
        // название комнаты, когда близко
        const px = player.x + 12, py = player.y + 24, nx = vx ? (vx < 0 ? rx : rx + rw) : cx, ny = vy ? (vy < 0 ? ry + rh : ry) : cy;
        const dist = Math.hypot(px - nx, py - ny);
        if (dist < 90 && ROOM_NAMES[ex.to]) { ctx.globalAlpha = Math.max(0, Math.min(1, (90 - dist) / 40)); const lw = crispWidth(ROOM_NAMES[ex.to], 13) + 10, lx = Math.round(Math.max(30, Math.min(W - 30 - lw, vx ? (vx < 0 ? rx + 26 : rx - 26 - lw) : cx - lw / 2))), ly = Math.round(vx ? cy - 20 : (vy < 0 ? ry + rh + 14 : ry - 24));
            ctx.fillStyle = 'rgba(8,6,20,.85)'; ctx.fillRect(lx, ly, lw, 14); drawCrisp(ROOM_NAMES[ex.to], lx + lw / 2, ly + 11, 13, '#ffe94a', 'center'); ctx.globalAlpha = 1; }
    });
}
