// ----------------------------------------------------------------------------
// ЕДА: характеристики, иконки, еда в бою и в меню
// ----------------------------------------------------------------------------
const FOODS = {
    pizza:  { n: 'Пицца', heal: 12, col: '#ffb02a', d: 'Кусок с сыром. Сытно, без сюрпризов.', use: 'Вы съели кусок пиццы.' },
    pie:    { n: 'Пирожок с вареньем', s: 'Пирожок', heal: 9, col: '#e0904a', d: 'Тёплый пирожок. Варенье вишнёвое.', use: 'Вы съели пирожок. Варенье чуть не капнуло на рукав.' },
    tea:    { n: 'Чай с вареньем', s: 'Чай', heal: 6, col: '#d8604a', eff: 'calm', d: 'Горячий. В бою защита после удара держится дольше.', use: 'Вы выпили чай с вареньем. Внутри тепло и спокойно.' },
    cookie: { n: 'Печенье', heal: 5, col: '#c88a4a', d: 'Хрустит громко. Прячется плохо.', use: 'Вы съели печенье. Хруст слышно на весь эфир.' },
    candy:  { n: 'Конфета', heal: 3, col: '#ff6aa8', eff: 'speed', d: 'Сладкий разгон. В бою душа быстрее.', use: 'Вы съели конфету. Ноги сами просятся бегать.' },
    ramen:  { n: 'Рамен', heal: 16, col: '#ffd35a', d: 'Горячая лапша. Самая сытная еда.', use: 'Вы доели рамен до дна. Бульон тоже.' },
    bubble: { n: 'Бабл-ти', heal: 8, col: '#d8b88a', eff: 'shield', d: 'В бою шарик тапиоки прикроет от первого удара.', use: 'Вы выпили бабл-ти. Шарики тапиоки на удачу.' }
};
const FOOD_ORDER = ['pizza', 'pie', 'tea', 'cookie', 'candy', 'ramen', 'bubble'];
const EFF_TEXT = { calm: 'Защита после удара дольше до конца боя.', speed: 'Душа быстрее до конца боя.', shield: 'Первый удар в бою будет поглощён.' };
const foodCount = (id) => gameState.items[id] || 0;
const foodList = () => FOOD_ORDER.filter(id => foodCount(id) > 0);
const foodTotal = () => FOOD_ORDER.reduce((a, id) => a + foodCount(id), 0);
function giveFood(id, n, text) {
    const f = FOODS[id];
    gameState.items[id] = Math.min(9, foodCount(id) + n); audio.playPickup();
    return NA(text + ' Получено: {yellow}' + f.n.toLowerCase() + '{/yellow} (теперь ' + gameState.items[id] + ').');
}
function givePizza(n, text) { return giveFood('pizza', n, text); }
/** Съесть: меняет инвентарь и HP, в бою включает эффект. Возвращает текст. */
function eatFood(id, inBattle) {
    const f = FOODS[id];
    if (!f || foodCount(id) <= 0) return null;
    gameState.items[id]--; gameState.stats.pizzaEaten++;
    const full = gameState.hp >= gameState.maxHp, base = killRoute() ? Math.ceil(f.heal * 0.67) : f.heal;
    const heal = Math.min(base, gameState.maxHp - gameState.hp);
    gameState.hp += heal; audio.playPickup();
    let t = full ? f.use + ' HP и так полное, но вкусно.' : f.use + ' HP +' + heal + '.';
    if (inBattle && f.eff) { battleSystem.buff[f.eff] = true; if (f.eff === 'speed') battleSystem.soul.speed = 115 * 1.18; t += ' ' + EFF_TEXT[f.eff]; }
    return t;
}
// ---- иконки 12x12, нарисованы прямоугольниками
function drawFoodIcon(id, x, y) {
    const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    if (id === 'pizza') { drawSpr('pizza_icon', 0, x - 2, y - 2); return; }
    if (id === 'pie') { R(1, 4, 10, 6, '#7a4a20'); R(2, 3, 8, 7, '#e0904a'); R(3, 4, 6, 4, '#f0b070'); R(5, 5, 3, 2, '#c0203a'); R(2, 9, 8, 1, '#a06a30'); }
    else if (id === 'tea') { R(1, 4, 8, 7, '#f4f0e8'); R(2, 5, 6, 3, '#c0502a'); R(9, 5, 2, 4, '#f4f0e8'); R(10, 6, 1, 2, '#14102a'); R(0, 11, 10, 1, '#b8b0a0'); R(3, 0 + (Math.floor(performance.now() / 400) % 2), 1, 3, '#cfd8e8'); R(6, 1 - (Math.floor(performance.now() / 400) % 2), 1, 3, '#cfd8e8'); }
    else if (id === 'cookie') { R(2, 2, 8, 8, '#b87a3a'); R(1, 3, 10, 6, '#b87a3a'); R(3, 3, 6, 6, '#d89a52'); R(4, 4, 1, 1, '#4a2a14'); R(7, 5, 1, 1, '#4a2a14'); R(5, 7, 1, 1, '#4a2a14'); }
    else if (id === 'candy') { R(0, 3, 3, 6, '#ff9ac8'); R(9, 3, 3, 6, '#ff9ac8'); R(3, 2, 6, 8, '#ff3f8a'); R(4, 3, 4, 2, '#ffd0e4'); R(4, 6, 4, 1, '#c01a5a'); }
    else if (id === 'ramen') { R(0, 6, 12, 5, '#e8e0d0'); R(1, 10, 10, 1, '#b8a888'); R(1, 4, 10, 3, '#ffd35a'); R(2, 3, 2, 2, '#7dff9a'); R(6, 3, 2, 1, '#fff'); R(8, 2, 1, 2, '#c0302a'); R(10, 0, 1, 5, '#6a4a2a'); }
    else if (id === 'bubble') { R(2, 3, 8, 8, '#f0e0c8'); R(3, 4, 6, 3, '#d8b88a'); R(3, 9, 1, 1, '#3a2418'); R(5, 8, 2, 2, '#3a2418'); R(8, 9, 1, 1, '#3a2418'); R(1, 2, 10, 1, '#fff'); R(7, 0, 1, 3, '#ff5ca8'); }
}
/** Разовая находка еды на предмете. Потом — обычная реакция предмета. */
function foodSpot(id, flag, food, textN, textD, fallbackId) {
    return () => {
        if (F(flag)) { propReact(fallbackId || id); return; }
        setF(flag);
        const dk = killRoute();
        dialogueSystem.start([NA(dk ? textD : textN), giveFood(food, 1, dk ? '* Вы берёте это молча.' : '* Находка!')]);
    };
}
