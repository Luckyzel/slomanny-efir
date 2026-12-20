// ============================================================================
// ТЕСТОВЫЙ МИР. Старые комнаты, персонажи и музыка комнат убраны (сюжет придумывается заново).
// Здесь: белая комната с предметами для проверки механик, лестница на второй этаж, сидение, тест-консоль.
// Копия игры со старым сюжетом: smg4_undertale_rpg_старый_сюжет.html
// ============================================================================
(function () {
    // --- сюжетные таблицы очищаем
    [ENTER_FIRST, ENTER_FIRST2, ENTER_DARK, typeof ENTER_REVISIT !== 'undefined' ? ENTER_REVISIT : null].forEach(o => { if (o) Object.keys(o).forEach(k => delete o[k]); });
    Object.keys(INTERACT).forEach(k => delete INTERACT[k]); Object.keys(INTERACT2).forEach(k => delete INTERACT2[k]);
    if (typeof GATES !== 'undefined') Object.keys(GATES).forEach(k => delete GATES[k]);
    storyWatch = function () { };
    // --- музыка комнат убрана; остались заставка, бои, мини-игры и финал
    const KEEP = new Set(['title', 'rhythm', 'cook', 'ending', 'gameshow', 'static']);
    Object.keys(TRACK_DEFS).forEach(k => { if (!KEEP.has(k) && !k.startsWith('b_')) delete TRACK_DEFS[k]; });
    Object.assign(ROOM_NAMES, { hall: 'Тестовая комната', upper: 'Второй этаж (тест)', pantry: 'Кладовка (тест)' });
    goalHint = function () { return 'проверять механики в тестовых комнатах: консоль, лестница, фото, сохранение, еда, мебель'; };
    cutsceneSystem.startIntro = function () {
        dialogueSystem.start([NA('* Тестовая комната. Здесь можно проверить: диалоги, сохранение, лестницу, фото, еду, сидение и бои.'),
            NA('* Консоль у правой стены запускает бои и мини-игры. Z — действие, левый Shift — бег, X или правый Shift — меню.')]);
    };

    // --- ЛЕСТНИЦА: одна короткая подсказка в самый первый раз, дальше сразу переход
    stairsGo = function (it) {
        const g = it.goto, go = () => switchRoom(g.to, g.x, g.y);
        if (F('stairsHint')) { audio.playPickup(); go(); return; }
        setF('stairsHint'); audio.playPickup();
        dialogueSystem.start([NA('* Лестница. Дальше она переносит сразу, без разговоров.')], go);
    };

    // --- СИДЕНИЕ
    const SIT_SPR = new Set(['sofa', 'bench', 'chair', 'stool']);
    window.sitOn = function (it) {
        const m = GAME_DATA.atlas[it.spr]; setF('satDown'); audio.playPickup();
        const cx = Math.max(it.sx + 12, Math.min(it.sx + m.w - 12, player.x + 12));
        player.sit = { it }; player.dir = 'down'; player.x = Math.round(cx - 12); player.y = it.by - 34; player.walkTimer = 0; player.running = false;
    };
    window.standUp = function () {
        const s = player.sit; if (!s) return; player.sit = null;
        for (const dy of [8, 16, 26, -34]) { const y = s.it.by + dy; if (!isColliding({ x: player.x + 5, y: y - 32 + 20, w: 14, h: 11 })) { player.y = y - 32; return; } }
        player.y = s.it.by - 26;
    };
    const _interact = interact;
    interact = function (it) { if (SIT_SPR.has(it.spr) && !it.deadOf) { sitOn(it); return; } _interact(it); };
    const _restart = restartGame; restartGame = function () { player.sit = null; _restart(); player.x = 120; player.y = 150; player.dir = 'down'; };
    const _load = loadSlot; loadSlot = function (i) { player.sit = null; return _load(i); };

    // --- ТЕСТ-МЕНЮ
    const choose = (title, entries) => dialogueSystem.start([L('none', title, 'normal', { speaker: 'none', noExit: true, noHint: true, choices: entries })]);
    const foodMenu = (page) => {
        const ids = page ? ['candy', 'ramen', 'bubble'] : ['pizza', 'pie', 'tea', 'cookie'];
        choose('* Автомат с едой. Что взять?', ids.map(id => ({ label: FOODS[id].n, action: () => dialogueSystem.start([giveFood(id, 1, '* Брякнуло в лотке.'), NA('* ' + FOODS[id].d)], () => foodMenu(page)) }))
            .concat([page ? { label: 'Назад', action: () => foodMenu(0) } : { label: 'Ещё…', action: () => foodMenu(1) }, { label: 'Уйти', action: () => { } }].slice(0, page ? 2 : 2)));
    };
    const catalogTest = () => dialogueSystem.start([
        NA('* Тест диалогов. На каталоге табличка: «Нажми Z, не бойся».'),
        NAD('* Обычная реплика. {p}Потом пауза. {p}А потом {~happy}радость{p}, {~sad}грусть{p}, {~shock}и шок!', 'normal'),
        NAD('* ...Спокойно. {p}Это всего лишь проверка.', 'tired'),
        L('none', '* Проверить выбор из нескольких вариантов?', 'normal', { speaker: 'none', noExit: true, noHint: true, choices: [
            { label: 'Короткий ответ', action: () => dialogueSystem.start([NAD('* Выбран короткий ответ.', 'happy')]) },
            { label: 'Длинный ответ', action: () => dialogueSystem.start([NAD('* Выбран длинный ответ, чтобы проверить, как окно переносит строки и не налезает на варианты выбора, даже если текст получился слишком развёрнутым.', 'normal')]) },
            { label: 'Ничего', action: () => { } }] })]);
    const fight = (t) => () => { gameState.mode = 'BATTLE'; battleSystem.start(t); };
    const consoleMenu = () => choose('* Тест-консоль. Что запустить?', [
        { label: 'Бои…', action: () => fightMenu(0) }, { label: 'Мини-игры…', action: miniMenu }, { label: 'Опыт и HP…', action: expMenu },
        { label: 'Прочее…', action: miscMenu }, { label: 'Выйти', action: () => { } }]);
    const fightMenu = (p) => choose('* Выберите бой:', (p ? [['wpnz', 'WPNZ'], ['duo', 'Mr. Puzzles + WPNZ']] : [['chef', 'Шеф'], ['dj', 'DJ Баг'], ['claper', 'Клэпер'], ['puzzles', 'Mr. Puzzles']]).map(([t, n]) => ({ label: n, action: fight(t) }))
        .concat([p ? { label: 'Назад', action: () => fightMenu(0) } : { label: 'Ещё…', action: () => fightMenu(1) }, { label: 'К консоли', action: consoleMenu }].slice(0, p ? 1 : 2)));
    const miniMenu = () => choose('* Мини-игры:', [
        { label: 'Ритм (DJ Баг)', action: () => rhythmSystem.start((win, quit, h, t) => dialogueSystem.start([NA('* Ритм: ' + (quit ? 'сдались' : win ? 'победа' : 'не хватило') + ', ' + h + ' из ' + t + '.')], consoleMenu)) },
        { label: 'Готовка Шефа', action: () => cookSystem.start((miss) => dialogueSystem.start([NA(miss < 0 ? '* Готовка брошена.' : '* Готовка пройдена, промахов: ' + miss + '.')], consoleMenu)) },
        { label: 'Колесо Фортуны', action: () => wheelSystem.start((ok) => dialogueSystem.start([NA('* Колесо: ' + (ok ? 'выигрыш' : 'не повезло') + '.')], consoleMenu)) },
        { label: 'Настройка сигнала', action: () => tuneSystem.start((ok) => dialogueSystem.start([NA('* Сигнал: ' + (ok ? 'пойман' : 'не пойман') + '.')], consoleMenu)) },
        { label: 'К консоли', action: consoleMenu }]);
    const expMenu = () => choose('* Опыт, HP и еда:', [
        { label: '+10 EXP', action: () => dialogueSystem.start(giveExp(10), expMenu) }, { label: '+50 EXP', action: () => dialogueSystem.start(giveExp(50), expMenu) },
        { label: 'Вылечить', action: () => { gameState.hp = gameState.maxHp; audio.playPickup(); dialogueSystem.start([NA('* HP полностью восстановлено.')], expMenu); } },
        { label: 'Взять всю еду', action: () => { FOOD_ORDER.forEach(id => { gameState.items[id] = Math.min(9, foodCount(id) + 2); }); audio.playPickup(); dialogueSystem.start([NA('* Каждой еды стало больше.')], expMenu); } },
        { label: 'К консоли', action: consoleMenu }]);
    const miscMenu = () => choose('* Прочее:', [
        { label: killRoute() ? 'Тёмный путь: выключить' : 'Тёмный путь: включить', action: () => { gameState.flags.route_kill = !killRoute(); if (killRoute()) gameState.stats.kills = Math.max(gameState.stats.kills, 1); dialogueSystem.start([NA('* Тёмный путь: ' + (killRoute() ? 'включён' : 'выключен') + '. Мир изменится сразу.')], miscMenu); } },
        { label: 'Добрая концовка', action: () => { gameState.flags.route_kill = false; endingSystem.start('home'); } },
        { label: 'Тёмная концовка', action: () => { gameState.flags.route_kill = true; gameState.stats.kills = Math.max(gameState.stats.kills, 3); endingSystem.start('home'); } },
        { label: 'К консоли', action: consoleMenu }]);

    Object.assign(INTERACT, { test_vending: () => foodMenu(0), test_vending_u: () => foodMenu(0), test_vending_p: () => foodMenu(0), test_catalog: catalogTest, test_console: consoleMenu });
})();
