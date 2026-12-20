// ============================================================================
// ЗАДАНИЯ НА РИСОВАНИЕ. Если нужен рисунок, студия открывается сама и нарисовать надо именно его (без выбора).
// Своё меню на R открывает свободный выбор: ключ, подарок, доска, цветок, записка.
// Места для рисунков: провал в коридоре (доска), горшок (цветок), доска объявлений (записка), Пазлс и ВПНЗ (подарок), двери (ключ).
// ============================================================================
function drFind(cat) {
    const h = drHand(); if (h && h.cat === cat) return h;
    const inv = DR().list.filter(d => d.cat === cat && d.st === 'inv'); if (!inv.length) return null;
    const d = inv[inv.length - 1]; inkSetState(d, 'hand'); toast(d.name + ' в руке'); return d;
}
function needDraw(cat, title, again) { if (!F('hasStub')) return false; inkStudio.open({ cat, task: true, title, onDone: again }); return true; }
const dirTo = (it) => { const cx = it.x + it.w / 2, cy = it.y + it.h / 2; return Math.abs(cx - (player.x + 12)) > Math.abs(cy - (player.y + 20)) ? (cx > player.x + 12 ? 'right' : 'left') : (cy > player.y + 20 ? 'down' : 'up'); };
function spotUse(it) {
    const S = it.spot; player.actT = 0.22;
    if (!F('hasStub')) { dialogueSystem.start(S.noStub); return; }
    const d = drFind(S.cat);
    if (!d) { const first = bump('spot_' + it.id) === 0, go = () => needDraw(S.cat, S.task, () => spotUse(it)); if (first) dialogueSystem.start(S.intro, go); else go(); return; }
    director.run([D.face(dirTo(it)), { k: 'fly', id: d.id, to: [it.x + it.w / 2 - 12, it.y - 14], dur: 0.55, arc: 18, spin: 0.5 },
        D.call(() => { inkSetState(d, 'used'); d.room = gameState.currentRoom; d.spot = it.id; setF(S.flag); audio.playSaveChime(); }), D.wait(0.2)].concat(S.after(it, d)));
}
{
    const _i = interact; interact = function (it) { if (it.spot && !F(it.spot.flag)) { spotUse(it); return; } _i(it); };
}
const usedAt = (id) => DR().list.find(d => d.st === 'used' && d.spot === id);
// ---------------------------------------------------------------- Провал в коридоре (доска)
function pitDraw(it, time) {
    const x = 452, y = 72, w = 34, h = 170;
    ctx.fillStyle = '#04020a'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#2a1a22'; for (let i = 0; i < h; i += 10) { const j = (i * 7) % 5; ctx.fillRect(x - 2 + j % 3, y + i, 3, 6); ctx.fillRect(x + w - 1 - j % 3, y + i + 3, 3, 6); }
    ctx.fillStyle = 'rgba(120,200,255,.18)'; for (let i = 0; i < 6; i++) { const yy = y + ((i * 31 + time * 40) % h); ctx.fillRect(x + 4 + (i % 3) * 9, yy, 7, 5); }
    const d = usedAt('pit_mid');
    if (d) { const sp = drSprite(d, 'world'), cy = 143; ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(Math.round(x + w / 2 - sp.width / 2), cy + Math.round(sp.height / 2), sp.width, 2); ctx.drawImage(sp, Math.round(x + w / 2 - sp.width / 2), Math.round(cy - sp.height / 2)); }
}
const noDraw = () => { };
const solidBox = (id, x, y, w, h, o) => Object.assign({ id, spr: 'dustpile', x, y, w, h, sx: x, sy: y, by: y + h, solid: true, fps: 0, customDraw: noDraw }, o || {});
addItem('corr1', solidBox('pit_view', 452, 72, 34, 170, { solid: false, by: 80, customDraw: pitDraw }));
addItem('corr1', solidBox('pit_top', 452, 72, 34, 56));
addItem('corr1', solidBox('pit_bot', 452, 158, 34, 84));
addItem('corr1', solidBox('pit_mid', 452, 128, 34, 30, {
    vis: () => !F('plankOn'), talk: true,
    spot: {
        flag: 'plankOn', cat: 'plank', task: 'нарисуйте доску',
        noStub: [NA('* Пол кончился. Дальше просто чёрная пустота, а в ней медленно падают кадры.'), NN('* Мне бы что-нибудь длинное и ровное.', 'tense')],
        intro: [NA('* Пол обрывается. Ниже тёмная пустота, в ней плывут обрезки киноплёнки.'), NN('* Прыгать — плохая идея. {p}Нужна доска. Длинная, ровная, и чтобы я в неё верила.', 'determined', { pose: 'nod' })],
        after: () => [D.say([NN('* Держит. {p}Это очень странно: я нарисовала мост, и он действительно мост.', 'happy', { pose: 'bounce' }), NA('* Доска легла поперёк провала. Кадры внизу притихли, будто смотрят.')])]
    }
}));
INTERACT.pit_mid = () => { };
Object.assign(INTERACT, { pit_view: () => say('pit_view', [[NA('* Мост из карандаша. Скрипит, но по-честному.')]], [NA('* Внизу плывут чужие кадры. Лучше не смотреть.')]) });
ROOMS.corr1.byId.pit_view.talk = false;
// ---------------------------------------------------------------- Горшок (цветок) и доска объявлений (записка) в Evil Dorms
function potDraw(it, time) {
    const x = it.sx, y = it.sy; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x, it.by - 2, 20, 3);
    ctx.fillStyle = '#a4552e'; ctx.fillRect(x + 3, y + 14, 14, 8); ctx.fillStyle = '#c46a3a'; ctx.fillRect(x + 1, y + 12, 18, 3); ctx.fillStyle = '#6a3018'; ctx.fillRect(x + 3, y + 21, 14, 1);
    const d = usedAt('dorm_pot');
    if (d) { const sp = drSprite(d, 'world'), sw = Math.round(Math.sin(time * 2) * 0.8); ctx.drawImage(sp, Math.round(x + 10 - sp.width / 2 + sw), Math.round(y + 13 - sp.height)); }
    else { ctx.fillStyle = '#5a4a2a'; ctx.fillRect(x + 10, y + 5, 1, 8); ctx.fillStyle = '#7a6a3a'; ctx.fillRect(x + 7, y + 5, 3, 1); ctx.fillRect(x + 11, y + 7, 3, 1); }
}
function boardDraw(it, time) {
    const x = it.sx, y = it.sy; ctx.fillStyle = '#3a2418'; ctx.fillRect(x - 2, y - 2, it.w + 4, 40); ctx.fillStyle = '#b88a58'; ctx.fillRect(x, y, it.w, 36);
    ctx.fillStyle = '#e9e2cc'; ctx.fillRect(x + 4, y + 5, 10, 12); ctx.fillRect(x + 30, y + 22, 12, 10); ctx.fillStyle = '#d2343a'; ctx.fillRect(x + 8, y + 3, 2, 2); ctx.fillRect(x + 35, y + 20, 2, 2);
    ctx.fillStyle = '#7a6a58'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 6, y + 8 + i * 3, 6, 1); for (let i = 0; i < 2; i++) ctx.fillRect(x + 32, y + 25 + i * 3, 8, 1);
    const d = usedAt('dorm_board'); if (d) { const sp = drSprite(d, 'held'), sc = Math.min(1, 30 / Math.max(sp.width, sp.height)); ctx.drawImage(sp, Math.round(x + 22 - sp.width * sc / 2), Math.round(y + 3), Math.round(sp.width * sc), Math.round(sp.height * sc)); }
}
addItem('dorms', Object.assign(solidBox('dorm_pot', 62, 104, 18, 8, { sx: 61, sy: 90, by: 112, customDraw: potDraw, talk: true }), {
    spot: {
        flag: 'potBloom', cat: 'flower', task: 'нарисуйте цветок',
        noStub: [NA('* Пустой горшок с сухой палочкой. Палочка держится из принципа.')],
        intro: [NA('* Горшок с сухой палочкой. Табличка: «ПОЛИВАТЬ. НИКТО НЕ ПОЛИВАЕТ».'), NN('* А если вырастить новый? {p}Только нарисованный. Другого у меня нет.', 'smirk', { pose: 'lean' })],
        after: () => [D.say([NN('* Стебель выпрямился. {p}Бутон покачивается, как будто слушает.', 'happy', { pose: 'bounce' }), giveFood('tea', 1, '* Под горшком оказалась кружка. Кто-то оставил её здесь и забыл.')])]
    }
}));
addItem('dorms', Object.assign(solidBox('dorm_board', 270, 40, 44, 22, { sx: 270, sy: 22, by: 64, solid: false, customDraw: boardDraw, talk: true }), {
    spot: {
        flag: 'boardNote', cat: 'note', task: 'нарисуйте записку',
        noStub: [NA('* Доска объявлений. Половина бумажек про потерянные кадры, вторая половина про потерянные нервы.')],
        intro: [NA('* Доска объявлений. Свободного места мало, но кнопка торчит.'), NN('* Оставлю записку. {p}Хоть кто-то прочитает. Не обязательно людям.', 'normal', { pose: 'lean' })],
        after: () => [D.say([NN('* Приколота. {p}Теперь у этой комнаты есть что-то моё.', 'wink', { pose: 'nod' }), giveFood('cookie', 1, '* К доске липкой лентой приклеено печенье. Видимо, чей-то неприкосновенный запас.')])]
    }
}));
INTERACT.dorm_pot = () => say('dorm_pot', [[NA('* Цветок покачивается. Горшок наконец при деле.')]], [NA('* Цветок смотрит на лампу. Лампа делает вид, что не замечает.')]);
INTERACT.dorm_board = () => say('dorm_board', [[NA('* Ваша записка висит между объявлениями. Выглядит гордо.')]], [NA('* Объявления шуршат. Записка единственная без опечаток.')]);
// ---------------------------------------------------------------- подсказка цели
{
    const _gh = goalHint; goalHint = function () {
        if (F('hasStub') && F('wallOpen') && F('seamFound') && !F('plankOn') && !F('quartersOpen')) return 'перебраться через провал в конце коридора: нарисовать доску (подойти и нажать Z)';
        return _gh.apply(this, arguments);
    };
}
