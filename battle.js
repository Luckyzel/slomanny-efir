
// ----------------------------------------------------------------------------
// 11. БОИ: Mr. Puzzles / WPNZ / дуэт / Шеф Гриль / DJ Баг / Клэпер
// ----------------------------------------------------------------------------
const STATIC_COLORS = ['#ff5ca8', '#42e8ff', '#ffff00', '#52ff8c', '#b48cff'];
const FIRE_COLORS = ['#ff6a00', '#ffb02a', '#ffe36a', '#ff3b1a'];

const ENEMIES = {
    puzzles: {
        name: 'Mr. Puzzles', portraits: ['puzzles'], maxHp: 80, kind: 'puzzles',
        intro: '* Mr. Puzzles включил софиты. Эфир пошёл!',
        ready: '* Экран Mr. Puzzles мерцает довольными цветами. Он готов закончить шоу.',
        flavor: ['* Mr. Puzzles нервно переключает каналы у себя на голове.', '* На экране Mr. Puzzles мелькает надпись «ПРЯМОЙ ЭФИР».', '* Mr. Puzzles поправляет бабочку. Бабочка обиженно молчит.',
            '* В студии гудит свет. Это либо софиты, либо судьба.', '* Mr. Puzzles шепчет: «Только не мигай на камеру».'],
        hit: ['* Mr. Puzzles вскрикивает: «ЭТО НЕ ПО СЦЕНАРИЮ!»', '* Экран Mr. Puzzles на секунду идёт полосами.', '* «РЕЙТИНГ!» — стонет Mr. Puzzles.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* Mr. Puzzles — АТК 5, ЗАЩ: экран. Обожает, когда его замечают.', '* Mr. Puzzles всё ещё АТК 5. Рейтинг не изменился.', '* Вы оцениваете Mr. Puzzles в третий раз. Он начинает подозревать, что вы — критик.'] },
            { label: 'Поаплодировать', good: true, texts: ['* Вы зааплодировали. Экран Mr. Puzzles вспыхнул довольными цветами!', '* Второй раз аплодисменты звучат искренне. Mr. Puzzles сияет.', '* Вы хлопаете снова. Mr. Puzzles кланяется. Бабочка кланяется тоже.'] },
            { label: 'Попросить автограф', good: true, texts: ['* Mr. Puzzles смущённо подписал вам салфетку. Похоже, о таком его давно не просили.', '* Второй автограф. Подпись уже с завитушкой и сердечком.', '* У вас уже целая коллекция. Mr. Puzzles предлагает открыть музей.'] },
            { label: 'Переключить канал', good: false, texts: ['* Вы изобразили нажатие на пульт. Mr. Puzzles возмущён: «ЭФИР НЕ СМЕТЬ ПЕРЕКЛЮЧАТЬ!»', '* Опять «щёлк». Mr. Puzzles хватается за экран: «ХВАТИТ! Я ТАК ПОТЕРЯЮ ЗРИТЕЛЕЙ!»', '* Вы жмёте воображаемую кнопку. Mr. Puzzles уже просто рыдает рекламой.'] }
        ],
        early: ['* Mr. Puzzles ещё не готов принять пощаду! Попробуйте ДЕЙСТВИЕ.', '* Mr. Puzzles упрямо мотает головой: «Эфир не заканчивается!»', '* Эфир ещё не кончился. Попробуйте поаплодировать, например.']
    },
    wpnz: {
        name: 'WPNZ', portraits: ['wpnz'], maxHp: 100, kind: 'wpnz',
        intro: '* WPNZ щёлкнул затвором. Рация на его поясе потрескивает.',
        ready: '* WPNZ опустил оружие. Кажется, его можно пощадить.',
        flavor: ['* Рация WPNZ шипит: «…приём?..» Никто не отвечает.', '* WPNZ перезаряжает что-то громкое.', '* WPNZ молча смотрит. Это его самый громкий аргумент.',
            '* Из рации едва слышно: «…WPNZ… вернись…» Он делает вид, что ничего не слышал.', '* WPNZ поправляет куртку. Синие полоски на рукавах блестят.'],
        hit: ['* WPNZ крякает и отступает на шаг.', '* «Неплохо», — хрипит WPNZ.', '* WPNZ потирает плечо. Металлическое плечо звенит.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* WPNZ — киборг-наёмник. АТК 8, ЗАЩ 4. Выглядит уставшим.', '* WPNZ всё ещё АТК 8. Уставшим он выглядит ещё сильнее.', '* Вы оцениваете WPNZ снова. Он закатывает глаза. Металлические глаза закатываются со скрипом.'] },
            { label: 'Предложить передохнуть', good: true, texts: ['* WPNZ неловко замер. Давно никто не предлагал ему просто посидеть.', '* Второе предложение отдохнуть. WPNZ почти сел. Почти.', '* «Скамейка рядом», — тихо замечаете вы. WPNZ смотрит на скамейку слишком долго.'] },
            { label: 'Похвалить куртку', good: true, texts: ['* «Классная куртка!» — WPNZ коротко кашлянул. Ему явно приятно.', '* «Правда, очень стильные полоски». WPNZ тихо: «…знаю».', '* Вы хвалите куртку в третий раз. WPNZ делает вид, что ему всё равно, но краснеет железом.'] },
            { label: 'Позвать по рации', good: false, texts: ['* Из рации донеслось только шипение: «...Mr. Puzzles?..» WPNZ напрягся.', '* Вы снова вызываете по рации. WPNZ мрачно: «Там никого нет. Давно».', '* Рация молчит. WPNZ тоже. Неловкая тишина.'] }
        ],
        early: ['* WPNZ ещё не готов принять пощаду! Попробуйте ДЕЙСТВИЕ.', '* WPNZ качает головой. Пока рано.', '* WPNZ: «Не торопись. Сначала поговори со мной нормально».']
    },
    duo: {
        name: 'Mr. Puzzles и WPNZ', portraits: ['puzzles', 'wpnz'], maxHp: 140, kind: 'duo',
        intro: '* Mr. Puzzles и WPNZ встали плечом к плечу... ну, почти.',
        ready: '* Mr. Puzzles и WPNZ переглянулись и опустили руки. Они готовы остановиться.',
        flavor: ['* Mr. Puzzles и WPNZ спорят, кто будет целиться первым.', '* WPNZ тихо: «Не мешай». Mr. Puzzles: «Это МОЁ шоу!»', '* Mr. Puzzles и WPNZ синхронно моргают. Получилось случайно.',
            '* Рация WPNZ пищит. Mr. Puzzles делает вид, что это не он.'],
        hit: ['* Mr. Puzzles и WPNZ одновременно вздрагивают.', '* «Ай!» — «Не ай, а эфир!»', '* Дуэт теряет ритм, но не достоинство.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* Mr. Puzzles и WPNZ — идеальный дуэт. Если бы не вечные споры.', '* Всё тот же дуэт. Спорят всё так же.', '* Вы оцениваете дуэт в третий раз. WPNZ: «Мы поняли».'] },
            { label: 'Предложить ужин вместе', good: true, texts: ['* Вы предложили всем сесть за стол. Mr. Puzzles и WPNZ переглянулись.', '* «Стол накрыт, а вы стоите», — напомнили вы. WPNZ почти кивнул.', '* Вы снова про ужин. Mr. Puzzles уже придумывает меню.'] },
            { label: 'Напомнить, что они друзья', good: true, texts: ['* «Вы лучше друг друга знаете, чем думаете». Оба заметно сбавили обороты.', '* «Вы же вместе пережили много». Mr. Puzzles опустил микрофон.', '* Вы третий раз про дружбу. WPNZ шепчет: «…ладно. Она права».'] },
            { label: 'Поссорить их', good: false, texts: ['* Вы указали на их разногласия. Оба разозлились ещё сильнее. Так делать не стоило.', '* Вы снова подлили масла в огонь. Mr. Puzzles и WPNZ заговорили хором: «НЕ НАДО».', '* Вы продолжаете. Это уже не бой, а реалити-шоу.'] }
        ],
        early: ['* Они ещё не готовы остановиться! Попробуйте ДЕЙСТВИЕ.', '* Mr. Puzzles и WPNZ хором: «Ещё рано».', '* Дуэт упрямо качает головой. Эфир продолжается.']
    },
    chef: {
        name: 'Шеф Гриль', portraits: ['chef'], maxHp: 22, kind: 'chef',
        intro: '* Шеф Гриль раздул угли. Пахнет жареным. И не только едой.',
        ready: '* Шеф Гриль вытер лоб колпаком. Он готов вас отпустить.',
        flavor: ['* Шеф Гриль помешивает воздух лопаткой.', '* С гриля падает искра. Вы стараетесь не думать о страховке.', '* Шеф громко размышляет о соли. Её, как всегда, не хватает.',
            '* Из-под крышки валит пар и немного драмы.'],
        hit: ['* Шеф шипит: «Я ТЕБЯ ПОДЖАРЮ!.. в хорошем смысле».', '* Угли вспыхнули от обиды.', '* Шеф Гриль охает и поправляет колпак.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* Шеф Гриль — АТК 6, ЗАЩ 7. Горячий, как слава. Очень вспыльчивый.', '* Шеф Гриль всё ещё горячий. Градусов семьсот.', '* Вы снова оцениваете. Шеф: «Не пробуй меня, я не готов».'] },
            { label: 'Похвалить рецепт', good: true, texts: ['* «Пахнет великолепно!» — сказали вы. Угли Шефа засияли гордостью.', '* Вы похвалили ещё. Шеф Гриль хлюпает носом: «Никто не говорил мне этого со времён эфира 2019».', '* Вы хвалите снова. Шеф пытается скрыть слёзы, но пар выдаёт его.'] },
            { label: 'Предложить помощь', good: true, texts: ['* «Давайте я помогу?» — Шеф Гриль даже перестал размахивать лопаткой.', '* Вы подкидываете в уголь пару воображаемых поленьев. Шеф кивает.', '* Шеф: «Хватит, ты и так уже хозяйка кухни».'] },
            { label: 'Пожаловаться на жару', good: false, texts: ['* «Тут жарковато...» Шеф Гриль оскорблён: «ЭТО НЕ ЖАРА, ЭТО АТМОСФЕРА!»', '* Вы снова про жару. Шеф раздувает угли ещё сильнее. Спасибо, Надя.', '* Вы потеете, Шеф горит. Всё честно.'] }
        ],
        early: ['* Шеф Гриль ещё не готов! Попробуйте ДЕЙСТВИЕ.', '* Шеф: «Пощады? На моей кухне? Только после десерта!»', '* Шеф Гриль скрещивает лопатку и вилку. «НЕТ».']
    },
    dj: {
        name: 'DJ Баг', portraits: ['djbug'], maxHp: 30, kind: 'dj',
        intro: '* DJ Баг врубил бас. Пол вибрирует вместе с вашей душой.',
        ready: '* DJ Баг опустил наушники. Она готова вас отпустить.',
        flavor: ['* DJ Баг качает головой в такт. Антенны на ней тоже.', '* Бас такой, что у вас дрожат пиксели.', '* DJ Баг тихо бормочет: «Бит... бит... бит...»',
            '* Диск крутится быстрее, чем ваши мысли.'],
        hit: ['* DJ Баг ойкает: «Фальшивая нота!»', '* Бит сбился. Но только на мгновение.', '* DJ Баг потирает наушники.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* DJ Баг — АТК 7, ЗАЩ 3. Живёт в ритме. Боится тишины.', '* DJ Баг по-прежнему АТК 7. Тишины по-прежнему боится.', '* Вы оцениваете её третий раз. Баг: «Это называется паузой, детка».'] },
            { label: 'Потанцевать', good: true, texts: ['* Вы неуклюже покачались в такт. DJ Баг одобрительно кивнула: «Своя!»', '* Вы танцуете лучше. Или Баг просто добрая. Она показывает вам большие пальцы.', '* Вы танцуете в третий раз. Диск на вертушке сам начинает крутиться быстрее.'] },
            { label: 'Попросить сыграть ваш трек', good: true, texts: ['* «Сыграй что-нибудь классное!» Баг заводит тему, похожую на сериал про телеведущих.', '* Вы просите ещё. Баг смеётся: «У тебя вкус». Пол слегка трясётся.', '* Вы просите в третий раз. Баг: «Всё, ты в моём плейлисте навсегда».'] },
            { label: 'Попросить сделать потише', good: false, texts: ['* «Может, потише?» Баг хватается за сердце: «Громкость — это любовь!»', '* Вы снова просите потише. Баг вырубает наушники и смотрит на вас взглядом разочарованной мамы.', '* Вы третий раз про тишину. Диск на вертушке замирает в ужасе.'] }
        ],
        early: ['* DJ Баг ещё не готова! Попробуйте ДЕЙСТВИЕ.', '* Баг: «Сначала танец, потом пощада!»', '* Баг: «Куда торопишься? Трек ещё не закончился».']
    },
    claper: {
        name: 'Клэпер', portraits: ['claper'], maxHp: 42, kind: 'claper',
        intro: '* Клэпер хлопнул планкой: «ДУБЛЬ ПЕРВЫЙ — БОЙ!»',
        ready: '* Клэпер вздохнул: «Снято. Проходите, актриса».',
        flavor: ['* Клэпер взмахивает мегафоном: «Мотор! Нет, стоп!»', '* Планка на голове щёлкает сама по себе.', '* Клэпер шепчет: «Свет... нужен свет...»',
            '* Клэпер репетирует эпическую паузу. Пауза затягивается.'],
        hit: ['* Клэпер падает на колено: «СНИМАЮ... ЭТО В ЗАМЕДЛЕННОЙ СЪЁМКЕ!»', '* Планка Клэпера щёлкнула от боли.', '* «Это пойдёт в трейлер!» — стонет Клэпер.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* Клэпер — АТК 9, ЗАЩ 5. Режиссёр-перфекционист. Бьёт очень драматично.', '* Клэпер всё ещё АТК 9. Драмы стало больше.', '* Вы оцениваете в третий раз. Клэпер: «Не комментируй мой кадр!»'] },
            { label: 'Крикнуть «Мотор!»', good: true, texts: ['* Вы крикнули «Мотор!» Клэпер замер от счастья: «Наконец-то кто-то понимает!»', '* «Мотор!» — снова. Клэпер уже стоит по стойке «режиссёр у камеры».', '* Вы кричите «Мотор» в третий раз. Клэпер вытирает слезу планкой.'] },
            { label: 'Похвалить дубль', good: true, texts: ['* «Какой кадр!» Клэпер приосанился и поправил красный галстук.', '* Вы хвалите ещё. Клэпер: «Это будет в моём шоурилле».', '* Клэпер: «Надо снять это ещё раз! Нет, не надо, это идеально!»'] },
            { label: 'Крикнуть «Снято!»', good: false, texts: ['* «Снято!» — крикнули вы. Клэпер взвился: «ЭТО МОЯ РЕПЛИКА!»', '* Вы кричите «Снято» ещё раз. Клэпер пугающе спокоен: «Я это запомню».', '* Вы кричите в третий раз. Клэпер демонстративно закрывает уши планкой.'] }
        ],
        early: ['* Клэпер ещё не готов! Попробуйте ДЕЙСТВИЕ.', '* Клэпер: «Ещё дубль! Ещё один!»', '* Клэпер: «Сцена не закончена!»']
    }
};

const ENEMY_THEME = { puzzles: '#ff5ca8', wpnz: '#42e8ff', duo: '#ffe94a', chef: '#ff6a00', dj: '#b48cff', claper: '#f2f2f2' };
const ENEMY_WHO = { puzzles: ['puzzles'], wpnz: ['wpnz'], duo: ['puzzles', 'wpnz'], chef: ['chef'], dj: ['dj'], claper: ['claper'] };

function finalDoorLines() {
    return [L('wpnz', '* ... ДАЛЬНЯЯ ДВЕРЬ ОТКРЫТА. ЗА НЕЙ — ПУЛЬТОВАЯ. ТВОИ ТРИ ДЕТАЛИ — НА ПОСТАМЕНТ.', 'normal'),
        NA('* {yellow}Новая цель:{/yellow} собрать пульт в пультовой. Меню — {yellow}X{/yellow}.')];
}

// ---- опыт и уровни
function expNeeded() { return 18 + gameState.lv * 6; }
function giveExp(n) {
    const out = [NA('* Получено: {yellow}' + n + ' EXP{/yellow}.')];
    gameState.exp += n;
    while (gameState.exp >= expNeeded() && gameState.lv < 12) {
        gameState.exp -= expNeeded(); gameState.lv++; gameState.maxHp += 4; gameState.hp = gameState.maxHp;
        out.push(NA('* {yellow}LV повышен до ' + gameState.lv + '!{/yellow} Максимум HP: ' + gameState.maxHp + '. Решимость растёт.'));
        audio.playVictory();
    }
    return out;
}
function awardOnce(id, n) { if (F('xp_' + id)) return []; setF('xp_' + id); return giveExp(n); }

// ---- шаблоны атак. Возвращают задержку до следующей волны
const SIDEWAYS = (b, push, w, bx, by, bw, bh, sp0, gapH) => {
    const fromLeft = Math.random() < 0.5, gapY = by + 16 + Math.random() * (bh - 32 - gapH), sp = fromLeft ? sp0 : -sp0, sx = fromLeft ? bx - 10 : bx + bw + 2, color = STATIC_COLORS[w % 5];
    push({ type: 'bar', x: sx, y: by + 2, w: 8, h: Math.max(8, gapY - by - 2), vx: sp, vy: 0, color });
    push({ type: 'bar', x: sx, y: gapY + gapH, w: 8, h: Math.max(8, by + bh - 2 - (gapY + gapH)), vx: sp, vy: 0, color });
};
const RAIN = (push, bx, by, bw, n, vy, mk) => { for (let k = 0; k < n; k++) push(Object.assign({ x: bx + 8 + Math.random() * (bw - 24), y: by - 10 - k * 7, vx: 0, vy: vy + Math.random() * 24 }, mk(k))); };
const DROPBARS = (push, bx, by, bw, gapW, vy, color) => {
    const gapX = bx + 8 + Math.random() * (bw - 16 - gapW);
    push({ type: 'bar', x: bx + 2, y: by - 8, w: Math.max(6, gapX - bx - 2), h: 8, vx: 0, vy, color });
    push({ type: 'bar', x: gapX + gapW, y: by - 8, w: Math.max(6, bx + bw - 2 - (gapX + gapW)), h: 8, vx: 0, vy, color });
};
const PATTERNS = {
    puzzles: [
        (b, push, w, bx, by, bw, bh) => { SIDEWAYS(b, push, w, bx, by, bw, bh, 96, 30); return 1.05; },
        (b, push, w, bx, by, bw, bh) => { RAIN(push, bx, by, bw, 4, 92, k => ({ type: 'static', w: 8, h: 8, color: STATIC_COLORS[(w + k) % 5] })); return 0.95; },
        (b, push, w, bx, by, bw, bh) => { DROPBARS(push, bx, by, bw, 34, 72, STATIC_COLORS[w % 5]); return 1.15; },
        (b, push, w, bx, by, bw, bh) => { if (w % 2) RAIN(push, bx, by, bw, 5, 110, k => ({ type: 'static', w: 8, h: 8, color: STATIC_COLORS[(w + k) % 5] })); else SIDEWAYS(b, push, w, bx, by, bw, bh, 120, 28); return 0.8; }
    ],
    wpnz: [
        (b, push, w, bx, by, bw, bh) => { for (let k = 0; k < 2; k++) { const side = Math.floor(Math.random() * 3); let sx, sy;
            if (side === 0) { sx = bx - 8; sy = by + 8 + Math.random() * (bh - 16); } else if (side === 1) { sx = bx + bw + 2; sy = by + 8 + Math.random() * (bh - 16); } else { sx = bx + 8 + Math.random() * (bw - 16); sy = by - 8; }
            const dx = b.soul.x + 4 + Math.random() * 20 - 10 - sx, dy = b.soul.y + 4 + Math.random() * 20 - 10 - sy, len = Math.max(1, Math.hypot(dx, dy));
            push({ type: 'shot', x: sx, y: sy, w: 6, h: 6, vx: dx / len * 88, vy: dy / len * 88 }); } return 0.85; },
        (b, push, w, bx, by, bw, bh) => { const left = w % 2 === 0, ox = left ? bx - 8 : bx + bw + 2, oy = by + bh / 2 + (Math.random() * 30 - 15);
            for (let k = -2; k <= 2; k++) { const a = (left ? 0 : Math.PI) + k * 0.34; push({ type: 'shot', x: ox, y: oy, w: 6, h: 6, vx: Math.cos(a) * 82, vy: Math.sin(a) * 82 }); } return 1.2; },
        (b, push, w, bx, by, bw, bh) => { for (let k = 0; k < 9; k++) { const a = Math.PI * (0.12 + k * 0.095) + Math.sin(w) * 0.1; push({ type: 'shot', x: bx + bw / 2 - 3, y: by - 6, w: 6, h: 6, vx: Math.cos(a) * 74, vy: Math.sin(a) * 74 }); } return 1.3; },
        (b, push, w, bx, by, bw, bh) => { push({ type: 'beam', style: 'laser', x: bx + 2, y: Math.max(by + 2, Math.min(by + bh - 14, b.soul.y - 3)), w: bw - 4, h: 12, t: 0, warn: 0.8, live: 0.3, color: '#42e8ff' });
            const dx = b.soul.x - bx, dy = b.soul.y - by, len = Math.hypot(dx, dy) || 1; push({ type: 'shot', x: bx, y: by, w: 6, h: 6, vx: dx / len * 92, vy: dy / len * 92 }); return 1.5; }
    ],
    chef: [
        (b, push, w, bx, by, bw, bh) => { if (w % 2 === 0) { RAIN(push, bx, by, bw, 5, 70, k => ({ type: 'ember', w: 6, h: 8, vx: (Math.random() - .5) * 24, color: FIRE_COLORS[k % 4] })); return 1.0; } DROPBARS(push, bx, by, bw, 36, 74, '#ff6a00'); return 1.15; },
        (b, push, w, bx, by, bw, bh) => { for (let k = 0; k < 2; k++) { const left = (w + k) % 2 === 0; push({ type: 'spoon', x: left ? bx - 12 : bx + bw + 4, y: by + 6 + Math.random() * (bh - 22), w: 9, h: 9, vx: left ? 104 : -104, vy: 0, rot: 0 }); } return 0.8; },
        (b, push, w, bx, by, bw, bh) => { const cols = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, 3); cols.forEach(c => push({ type: 'beam', style: 'fire', x: bx + 3 + c * 21, y: by + 2, w: 17, h: bh - 4, t: 0, warn: 0.8, live: 0.4, color: '#ff6a00' }));
            RAIN(push, bx, by, bw, 2, 70, k => ({ type: 'ember', w: 6, h: 8, vx: 0, color: FIRE_COLORS[k % 4] })); return 1.7; },
        (b, push, w, bx, by, bw, bh) => { DROPBARS(push, bx, by, bw, 32, 96, '#ff3b1a'); RAIN(push, bx, by, bw, 3, 96, k => ({ type: 'ember', w: 6, h: 8, vx: 0, color: FIRE_COLORS[k % 4] })); return 1.0; }
    ],
    dj: [
        (b, push, w, bx, by, bw, bh) => { for (let k = 0; k < 3; k++) { const y0 = by + 14 + Math.random() * (bh - 34); push({ type: 'note', x: bx + bw + 6 + k * 22, y: y0, y0, w: 8, h: 10, vx: -62, vy: 0, sine: { a: 14, f: 5 }, tt: k, color: ['#ff7ac0', '#42e8ff', '#ffe94a'][k] }); } return 1.1; },
        (b, push, w, bx, by, bw, bh) => { [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, 3).forEach(c => push({ type: 'beam', style: 'bass', x: bx + 4 + c * 20, y: by + 2, w: 14, h: bh - 4, t: 0, warn: 0.7, live: 0.35, color: ['#ff3fa4', '#2fe8c0', '#8a4fe8'][c % 3] }));
            for (let k = 0; k < 2; k++) push({ type: 'static', x: bx - 8, y: by + 8 + Math.random() * (bh - 20), w: 7, h: 7, vx: 70, vy: 0, color: '#ffe94a' }); return 1.5; },
        (b, push, w, bx, by, bw, bh) => { if (w === 0) { for (let k = 0; k < 2; k++) push({ type: 'disc', x: bx + 20 + k * 70, y: by + 14 + k * 40, w: 12, h: 12, vx: k ? -70 : 70, vy: k ? 50 : -50, bounce: true, rot: 0 }); return 2.5; }
            const y0 = by + 14 + Math.random() * (bh - 34); push({ type: 'note', x: bx + bw + 6, y: y0, y0, w: 8, h: 10, vx: -58, vy: 0, sine: { a: 10, f: 4 }, tt: 0, color: '#ffe94a' }); return 1.6; },
        (b, push, w, bx, by, bw, bh) => { for (let i = 0; i < 5; i++) { if (Math.random() < 0.8) { const h = 24 + Math.random() * 54; push({ type: 'beam', style: 'eq', x: bx + 4 + i * 24, y: by + bh - 2 - h, w: 20, h, t: 0, warn: 0.75, live: 0.35, color: ['#ff3fa4', '#2fe8c0', '#8a4fe8', '#ffe94a', '#42e8ff'][i] }); } } return 1.6; }
    ],
    claper: [
        // 1 «ДУБЛЬ»: хлопушки падают сверху, по две за раз
        (b, push, w, bx, by, bw, bh) => { const n = 2 + (w % 2), used = [];
            for (let k = 0; k < n; k++) { let x; do { x = bx + 6 + Math.random() * (bw - 38); } while (used.some(u => Math.abs(u - x) < 34)); used.push(x);
                push({ type: 'clapb', x, y: by - 18 - k * 16, w: 28, h: 18, vx: 0, vy: 82 + Math.random() * 20, ph: Math.random() * 6, life: 3 }); }
            return 1.05; },
        // 2 «ПЛЁНКА»: лента кадров по одной из трёх дорожек, в ленте всегда есть окно
        (b, push, w, bx, by, bw, bh) => { const lane = (w + Math.floor(Math.random() * 3)) % 3, y = by + 6 + lane * 30, dirR = w % 2 === 0, gap = 2 + Math.floor(Math.random() * 5);
            for (let k = 0; k < 8; k++) { if (k === gap || k === gap + 1) continue;
                push({ type: 'frame', x: dirR ? bx - 14 - k * 17 : bx + bw + 2 + k * 17, y, w: 14, h: 22, vx: dirR ? 92 : -92, vy: 0, life: 3.6 }); }
            return 1.15; },
        // 3 «ПРОЖЕКТОРЫ»: три световых шара отскакивают от стен, затем падают хлопушки
        (b, push, w, bx, by, bw, bh) => {
            if (w % 3 === 0) { for (let k = 0; k < 3; k++) push({ type: 'spot', x: bx + 14 + k * 38, y: by + 12 + (k % 2) * 40, w: 12, h: 12, vx: (k % 2 ? 58 : -58), vy: 44 + k * 8, bounce: true, life: 6 }); return 1.7; }
            push({ type: 'clapb', x: bx + 8 + Math.random() * (bw - 40), y: by - 18, w: 28, h: 18, vx: 0, vy: 96, ph: 0, life: 3 }); return 0.95; },
        // 4 «РЕЖИССЁРСКАЯ»: челюсти хлопают с боков и вылетают три выстрела в сторону Нади
        (b, push, w, bx, by, bw, bh) => {
            const y1 = by + 4 + Math.random() * (bh - 54), left = w % 2 === 0;
            push({ type: 'jaw', x: left ? bx - 62 : bx + bw + 2, y: Math.round(y1), w: 58, h: 14, vx: left ? 76 : -76, vy: 0, left, life: 3.3 });
            push({ type: 'jaw', x: left ? bx - 62 : bx + bw + 2, y: Math.round(y1 + 31), w: 58, h: 14, vx: left ? 76 : -76, vy: 0, left, low: true, life: 3.3 });
            if (w % 2 === 1) { const sx = bx + bw / 2, sy = by - 8, tx = b.soul.x + 4, ty = b.soul.y + 4, ang = Math.atan2(ty - sy, tx - sx);
                [-0.28, 0, 0.28].forEach(d => push({ type: 'shot', x: sx, y: sy, w: 6, h: 6, vx: Math.cos(ang + d) * 90, vy: Math.sin(ang + d) * 90, life: 3 })); }
            return 1.6; }
    ]
};

const battleSystem = {
    enemyType: 'puzzles', enemy: null, enemyHp: 25, enemyMaxHp: 25, phase: 'MENU', menuIndex: 0, subIndex: 0,
    actsDone: [], actUse: {}, mercyReady: false, _st: '', says: [], barkQ: [], cmd: 0, target: 0, hitWho: 0, sayT: 0, dodgeTimer: 0, dodgeDuration: 7.5, spawnTimer: 0,
    waveCount: 0, invulnTimer: 0, earlyMercy: 0, fightCount: 0, turn: 0, hurtThisFight: 0, pat: 0,
    hard: false, buff: {}, itemIndex: 0, lastAction: null, barkT: 0, barkChars: 0, bark: null, t: 0, introT: 0, hitT: 0, dustT: 0, pop: null, particles: [], atk: null, killIndex: 0, pendingDmg: 0, room: 'studio',
    get statusText() { return this._st; },
    set statusText(v) { this._setStatus(v); },
    // реплики врага «в кавычках» уходят в облачко, остальное остаётся рассказчиком
    _setStatus(v) {
        v = v || ''; const says = [];
        const isEnemyName = /(Puzzles|WPNZ|Шеф|Баг|Клэпер|Рация|рации|Эфирк)/;
        let guard = 0;
        for (;;) {
            if (guard++ > 4) break;
            const m = /«([^»]+)»/.exec(v); if (!m) break;
            const before = v.slice(0, m.index), after = v.slice(m.index + m[0].length);
            const sentStart = Math.max(before.lastIndexOf('. '), before.lastIndexOf('! '), before.lastIndexOf('? '), before.lastIndexOf('* '), -1) + 1;
            const ctxB = before.slice(sentStart), ctxA = after.split(/[.!?…]\s/)[0];
            let kind = 0;
            if (/:\s*$/.test(before) && isEnemyName.test(ctxB) && !/(^|\s)[Вв]ы(\s|$)/.test(ctxB)) kind = 1;
            else if (/^\s*$/.test(ctxB.replace(/^\*?\s*/, '')) && /^[,.!?…]*\s*[—-]\s*[а-яёА-ЯЁ]/.test(after) && !/(^|\s)[Вв]ы(\s|$)/.test(ctxA) && !/[«»]/.test(ctxA)) kind = 2;
            if (!kind) { v = before + '\u0001' + m[1] + '\u0002' + after; continue; }
            const cc = ctxB + ' ' + ctxA, who = /WPNZ/.test(cc) && !/Puzzles/.test(cc) ? 1 : 0;
            says.push({ t: m[1].trim(), who });
            if (kind === 1) {
                let b = before.replace(/:\s*$/, ''); const a = after.replace(/^[\s]*/, '');
                if (/(тихо|мрачно|громко|упрямо|шёпотом)$/.test(b)) b += ' говорит'; else if (/хором$/.test(b)) b += ' говорят'; else if (/(Шеф|Баг|Клэпер|Puzzles|WPNZ)$/.test(b)) b += ' отвечает';
                v = b + (a ? (/^[А-ЯЁA-Z*]/.test(a) ? '. ' : ' ') + a : '.');
            } else {
                let a = after.replace(/^[,.!?…]*\s*[—-]\s*/, ''); a = a.charAt(0).toUpperCase() + a.slice(1);
                v = before + a;
            }
        }
        v = v.replace(/\u0001/g, '«').replace(/\u0002/g, '»').replace(/\.\.+$/, '.').replace(/\s+\./g, '.');
        this._st = v; this.says = says; this.sayT = 0;
    },
    box: { x: 175, y: 112, w: 130, h: 98 }, soul: { x: 236, y: 156, size: 8, speed: 115 }, bullets: [],

    start(type) {
        audio.playEncounterStart();
        gameState.mode = 'BATTLE';
        this.enemyType = type; this.enemy = ENEMIES[type]; this.room = gameState.currentRoom;
        this.tier = killTier(); this.hard = this.tier >= 2;
        this.enemyMaxHp = Math.round(this.enemy.maxHp * [1, 1.15, 1.6, 1.9][this.tier]); this.enemyHp = this.enemyMaxHp;
        this.lastAction = null; this.bark = null; this.barkQ = []; this.says = []; this.cmd = 0; this.target = 0; this.hitWho = 0; this.buff = {}; this.soul.speed = 115; this.itemIndex = 0;
        this.phase = 'INTRO'; this.introT = 0; this.menuIndex = 0; this.subIndex = 0;
        this.actsDone = []; this.actUse = {}; this.mercyReady = false; this.earlyMercy = 0; this.fightCount = 0; this.turn = 0; this.hurtThisFight = 0;
        this.bullets = []; this.waveCount = 0; this.invulnTimer = 0; this.hitT = 0; this.pop = null; this.particles = []; this.t = 0;
        this.statusText = this.enemy.intro;
        if (type === 'wpnz' && F('killed_puzzles')) this.statusText = '* WPNZ дрожит от ярости. На рации — тишина, которую он слышал слишком часто.';
    },
    startDodge() {
        // сначала — реакция врага и текст результата, потом атака
        this.bark = this.pickBark(); this.barkQ = [];
        if (this.says.length) { const q = this.says.map(x => ({ t: x.t, e: this.hard ? 'tense' : 'normal', who: x.who })); this.barkQ = q.slice(1).concat([this.bark]); this.bark = q[0]; this.says = []; }
        this.phase = 'BARK'; this.barkT = 0; this.barkChars = 0; this.bullets = [];
    },
    pickBark() {
        const A = this.lastAction || {}, pool = ((this.tier >= 2 || (this.tier === 1 && Math.random() < 0.5)) ? BARKS_D : BARKS_P)[this.enemyType] || BARKS_P[this.enemyType];
        const fb = BARKS_P[this.enemyType];
        const get = (k) => (pool[k] && pool[k].length ? pool[k] : fb[k]);
        const php = gameState.hp / gameState.maxHp, ehp = this.enemyHp / this.enemyMaxHp;
        let k = 'idle';
        const act = A.kind === 'hit' ? (A.big ? 'hit_big' : 'hit') : A.kind === 'miss' ? 'miss' : A.kind === 'act' ? (A.good ? 'act_good' : 'act_bad') : A.kind === 'mercy_fail' ? 'mercy_fail' : A.kind === 'heal' ? 'heal' : A.kind === 'spared' ? 'spared' : null;
        if (php <= 0.4 && Math.random() < 0.6) k = 'player_low';
        else if (ehp <= 0.35 && this.fightCount > 0 && Math.random() < 0.6) k = 'enemy_low';
        else if (act) k = act;
        else if (this.turn >= 6) k = 'long';
        const raw = pick(get(k), 'bk_' + this.enemyType + k), p = raw.split('|');
        return { t: p[0], e: p[1] || 'normal', who: p[2] ? +p[2] : 0 };
    },
    beginDodge() {
        this.phase = 'DODGE'; this.dodgeTimer = 0; this.spawnTimer = 0.3; this.bullets = []; this.turn++;
        this.pat = this.hard ? (this.turn <= 2 ? this.turn : 2 + Math.floor(Math.random() * 2)) : (this.turn <= 4 ? this.turn - 1 : Math.floor(Math.random() * 4));
        this.dodgeDuration = (7.5 + (this.pat === 2 && this.enemy.kind === 'dj' ? 1 : 0)) * (this.hard ? 1.2 : 1) * (this.tier >= 3 ? 1.1 : 1);
        this.waveCount = 0;
        this.soul.x = this.box.x + this.box.w / 2 - 4; this.soul.y = this.box.y + this.box.h / 2 - 4;
    },
    nextFlavor() { return pick(this.enemy.flavor, 'fl_' + this.enemyType); },

    performAct(idx) {
        const act = this.enemy.acts[idx];
        const used = this.actUse[idx] || 0; this.actUse[idx] = used + 1;
        let text = act.texts[Math.min(used, act.texts.length - 1)];
        if (act.good && !this.actsDone.includes(idx)) this.actsDone.push(idx);
        if (!this.mercyReady && this.actsDone.length >= 2) { this.mercyReady = true; text += ' ' + this.enemy.ready; }
        else if (this.mercyReady && act.good && used > 0) text += ' (' + pick(['ПОЩАДА уже доступна.', 'Можно просто выбрать ПОЩАДУ.', 'Желтая ПОЩАДА всё ещё ждёт.'], 'mr') + ')';
        this.statusText = text;
        this.lastAction = { kind: 'act', good: !!act.good };
        this.startDodge();
    },
    useItem() {
        if (!foodList().length) {
            this.statusText = pick(['* В инвентаре нет еды. Остаётся только воображаемая.', '* Вы шарите по карманам. Только фантики и пара пикселей.', '* Карманы пусты. Желудок обиженно молчит.'], 'noitem');
            return;
        }
        this.phase = 'ITEMS'; this.itemIndex = 0;
    },
    eat(id) {
        const t = eatFood(id, true);
        this.statusText = '* ' + t; this.lastAction = { kind: 'heal' };
        this.startDodge();
    },

    update(dt) {
        this.t += dt;
        if (this.invulnTimer > 0) this.invulnTimer -= dt;
        if (this.hitT > 0) this.hitT -= dt;
        this.particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 40 * dt; p.life -= dt; });
        this.particles = this.particles.filter(p => p.life > 0);
        this.sayT += dt;
        if (this.pop) { this.pop.t += dt; if (this.pop.t > 0.9) this.pop = null; }
        if (this.phase === 'INTRO') {
            this.introT += dt;
            if (this.introT > 0.4 && isConfirm()) { this.phase = 'MENU'; }
            return;
        }
        if (this.phase === 'MENU') {
            if (justPressed['ArrowLeft'] || justPressed['KeyA']) { this.menuIndex = (this.menuIndex + 3) % 4; audio.playMenuMove(); }
            else if (justPressed['ArrowRight'] || justPressed['KeyD']) { this.menuIndex = (this.menuIndex + 1) % 4; audio.playMenuMove(); }
            else if (isConfirm()) {
                audio.playMenuConfirm();
                if (this.menuIndex === 2) this.useItem();
                else { this.cmd = this.menuIndex; this.target = 0; this.phase = 'TARGET'; }
            }
            return;
        }
        if (this.phase === 'TARGET') {
            const n = this.enemy.portraits.length;
            if (n > 1 && (justPressed['ArrowUp'] || justPressed['KeyW'] || justPressed['ArrowDown'] || justPressed['KeyS'])) { this.target = (this.target + 1) % n; audio.playMenuMove(); }
            else if (isCancel()) this.phase = 'MENU';
            else if (isConfirm()) {
                audio.playMenuConfirm();
                if (this.cmd === 0) this.startAttack();
                else if (this.cmd === 1) { this.phase = 'SUBMENU'; this.subIndex = 0; }
                else this.doMercy();
            }
            return;
        }
        if (this.phase === 'SUBMENU') {
            const acts = this.enemy.acts;
            if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.subIndex = (this.subIndex + acts.length - 1) % acts.length; audio.playMenuMove(); }
            else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.subIndex = (this.subIndex + 1) % acts.length; audio.playMenuMove(); }
            else if (isCancel()) this.phase = 'TARGET';
            else if (isConfirm()) { audio.playMenuConfirm(); this.performAct(this.subIndex); }
            return;
        }
        if (this.phase === 'ITEMS') {
            const L = foodList(), n = L.length;
            if (!n) { this.phase = 'MENU'; return; }
            this.itemIndex = Math.min(this.itemIndex, n - 1);
            if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.itemIndex = (this.itemIndex + n - 1) % n; audio.playMenuMove(); }
            else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.itemIndex = (this.itemIndex + 1) % n; audio.playMenuMove(); }
            else if ((justPressed['ArrowLeft'] || justPressed['KeyA']) && this.itemIndex >= 4) { this.itemIndex -= 4; audio.playMenuMove(); }
            else if ((justPressed['ArrowRight'] || justPressed['KeyD']) && this.itemIndex + 4 < n) { this.itemIndex += 4; audio.playMenuMove(); }
            else if (isCancel()) this.phase = 'MENU';
            else if (isConfirm()) { audio.playMenuConfirm(); this.eat(L[this.itemIndex]); }
            return;
        }
        if (this.phase === 'ATTACK') {
            const a = this.atk; a.t += dt; a.pos = a.t / 1.15;
            if (isConfirm() && !a.done) { a.done = true; a.hitPos = a.pos; this.resolveAttack(1 - Math.min(1, Math.abs(a.pos - 0.5) * 2)); }
            else if (a.pos >= 1 && !a.done) { a.done = true; this.statusText = '* Вы промахнулись. Атака ушла в воздух.'; this.lastAction = { kind: 'miss' }; this.startDodge(); }
            return;
        }
        if (this.phase === 'BARK') {
            const bk = this.bark; this.barkT += dt;
            const typing = this.barkChars < bk.t.length;
            if (typing) {
                const n = Math.min(bk.t.length, Math.floor(this.barkT / 0.028));
                while (this.barkChars < n) { this.barkChars++; if (this.barkChars % 2 === 1) audio.playVoice(this.barkVoice(), bk.e); }
                if (isConfirm()) this.barkChars = bk.t.length;
                if (this.barkChars >= bk.t.length) this.barkT = 0;
            } else if (isConfirm()) {   // облачко закрывается только по кнопке
                audio.playMenuMove();
                if (this.barkQ.length) { this.bark = this.barkQ.shift(); this.barkT = 0; this.barkChars = 0; } else this.beginDodge();
            }
            return;
        }
        if (this.phase === 'KILLCONF') {
            if (justPressed['ArrowLeft'] || justPressed['ArrowRight'] || justPressed['KeyA'] || justPressed['KeyD'] || justPressed['ArrowUp'] || justPressed['ArrowDown']) { this.killIndex ^= 1; audio.playMenuMove(); }
            else if (isCancel()) this.cancelKill();
            else if (isConfirm()) { audio.playMenuConfirm(); if (this.killIndex === 0) this.cancelKill(); else this.beginDust(); }
            return;
        }
        if (this.phase === 'DUST') {
            this.dustT += dt;
            if (this.dustT > 1.8) this.finishKill();
            return;
        }
        this.updateDodge(dt);
    },

    barkVoice() { const w = ENEMY_WHO[this.enemyType]; const who = this.enemyType === 'duo' ? w[this.bark.who] : w[0]; return who === 'dj' ? 'djbug' : who; },
    baseExpr(i) {
        if (this.phase === 'BARK') { if (this.enemyType !== 'duo' || this.bark.who === i) return this.bark.e; return this.hard ? 'tense' : 'normal'; }
        if (this.hitT > 0 && (this.enemyType !== 'duo' || this.hitWho === i)) return 'hurt';
        if (this.invulnTimer > 0) return 'shock';
        if (this.enemyHp / this.enemyMaxHp < 0.35) return 'tired';
        return this.hard ? 'tense' : 'normal';
    },
    // ---- БОЙ: шкала удара, смертельный удар требует подтверждения
    startAttack() { this.phase = 'ATTACK'; this.atk = { t: 0, pos: 0, done: false, hitPos: 0 }; },
    resolveAttack(m) {
        this.fightCount++; gameState.stats.fights += this.fightCount === 1 ? 0 : 0;
        const dmg = Math.max(2, Math.round((8 + gameState.lv * 2 + Math.floor(Math.random() * 5)) * (0.4 + 0.9 * m)));
        if (this.enemyHp - dmg <= 0) { this.pendingDmg = dmg; this.phase = 'KILLCONF'; this.killIndex = 0; this.statusText = '* ' + this.enemy.name + ' едва держится на ногах. Следующий удар станет последним. Нанести его?'; audio.playHurt(); return; }
        this.applyHit(dmg, m);
        const lowTxt = this.enemyHp < this.enemyMaxHp * 0.4 ? ' ' + pick(['Противник держится из последних сил.', 'Ему явно нехорошо.', 'Вы почти победили. Но сердце подсказывает, что есть вариант получше.'], 'low') : '';
        const first = this.fightCount === 3 ? ' Вы бьёте уже в третий раз. Совесть тихо покашливает.' : ' ' + pick(this.enemy.hit, 'hit');
        this.statusText = (m > 0.85 ? '* ТОЧНЫЙ УДАР! ' : '* ') + `Вы нанесли ${dmg} ед. урона!` + first + lowTxt;
        this.lastAction = { kind: 'hit', big: m > 0.85 };
        this.startDodge();
    },
    applyHit(dmg, m) {
        this.enemyHp = Math.max(0, this.enemyHp - dmg); this.hitT = 0.45; this.hitWho = this.target; audio.playHurt(); fx.shake = 0.15;
        const sp = (this.spots && this.spots[this.target]) || { cx: 130 };
        this.pop = { t: 0, text: '-' + dmg, x: sp.cx };
        for (let i = 0; i < 10; i++) this.particles.push({ x: (this.spots && this.spots[this.target] ? this.spots[this.target].cx : 130), y: 50, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 40, life: 0.5, c: '#fff' });
    },
    cancelKill() {
        this.enemyHp = 1; this.hitT = 0.3;
        this.statusText = '* Вы опустили руку. ' + this.enemy.name + ' шатается на последних единицах здоровья. Смотрит на вас... и ждёт.';
        this.lastAction = { kind: 'spared' };
        this.startDodge();
    },
    beginDust() {
        this.phase = 'DUST'; this.dustT = 0; this.enemyHp = 0; audio.playShatter(); fx.flash = 0.25; fx.flashMax = 0.25;
        gameState.stats.kills++; setF('route_kill');
        ENEMY_WHO[this.enemyType].forEach(w => setF('killed_' + w));
        const r = this.room;
        if (this.enemyType === 'puzzles') setF('dead_puzzles_' + (r === 'dinner' ? 'dinner' : 'studio'));
        else if (this.enemyType === 'wpnz') setF('dead_wpnz_' + (r === 'dinner' ? 'dinner' : 'prison'));
        else if (this.enemyType === 'duo') { setF('dead_puzzles_dinner'); setF('dead_wpnz_dinner'); }
        else if (this.enemyType === 'chef') setF('dead_chef'); else if (this.enemyType === 'dj') setF('dead_djbug'); else if (this.enemyType === 'claper') setF('dead_claper');
    },
    doMercy() {
        if (this.mercyReady) { this.finishVictory(false); return; }
        const arr = this.enemy.early;
        this.statusText = arr[Math.min(this.earlyMercy, arr.length - 1)];
        this.earlyMercy++;
        this.lastAction = { kind: 'mercy_fail' };
        this.startDodge();
    },

    updateDodge(dt) {
        this.dodgeTimer += dt;
        let mx = 0, my = 0;
        if (keys['ArrowLeft'] || keys['KeyA']) mx--; if (keys['ArrowRight'] || keys['KeyD']) mx++;
        if (keys['ArrowUp'] || keys['KeyW']) my--; if (keys['ArrowDown'] || keys['KeyS']) my++;
        if (mx && my) { mx *= Math.SQRT1_2; my *= Math.SQRT1_2; }
        const b = this.box, s = this.soul, pad = 3;
        s.x = Math.max(b.x + pad, Math.min(b.x + b.w - s.size - pad, s.x + mx * s.speed * dt));
        s.y = Math.max(b.y + pad, Math.min(b.y + b.h - s.size - pad, s.y + my * s.speed * dt));
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.dodgeTimer < this.dodgeDuration - 1.0) this.spawnWave();
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bl = this.bullets[i];
            if (bl.type === 'beam') {
                bl.t += dt; bl.live_now = bl.t >= bl.warn && bl.t < bl.warn + bl.live;
                if (bl.t > bl.warn + bl.live) { this.bullets.splice(i, 1); continue; }
                if (bl.live_now && bl.t - dt < bl.warn) audio.playBoom();
            } else {
                if (bl.life !== undefined) { bl.life -= dt; if (bl.life <= 0) { this.bullets.splice(i, 1); continue; } }
                bl.x += bl.vx * dt; bl.y += bl.vy * dt;
                if (bl.sine) { bl.tt += dt; bl.y = bl.y0 + Math.sin(bl.tt * bl.sine.f) * bl.sine.a; }
                if (bl.rot !== undefined) bl.rot += dt * 9;
                if (bl.bounce) {
                    if (bl.x < b.x + 3 || bl.x + bl.w > b.x + b.w - 3) { bl.vx = -bl.vx; bl.x += bl.vx * dt * 2; }
                    if (bl.y < b.y + 3 || bl.y + bl.h > b.y + b.h - 3) { bl.vy = -bl.vy; bl.y += bl.vy * dt * 2; }
                }
            }
            const dang = bl.type !== 'beam' || bl.live_now;
            const pw = bl.type === 'spoon' || bl.type === 'disc' ? 2 : 0;
            if (dang && this.invulnTimer <= 0 && s.x + 1 < bl.x + bl.w - pw && s.x + s.size - 1 > bl.x + pw && s.y + 1 < bl.y + bl.h - pw && s.y + s.size - 1 > bl.y + pw) {
                this.invulnTimer = (this.hard ? 1.4 : 1.2) + (this.buff.calm ? 0.7 : 0);
                if (this.buff.shield) { this.buff.shield = false; audio.playPickup(); this.pop = { text: 'ПОГЛОЩЕНО', x: s.x, y: s.y, t: 0 }; }
                else { gameState.hp = Math.max(0, gameState.hp - [4, 5, 8, 10][this.tier]); audio.playHurt(); this.hurtThisFight++; fx.shake = 0.12; }
                if (gameState.hp <= 0) { gameOverSystem.trigger(s.x, s.y, this.enemyType); return; }
            }
            if (bl.type !== 'beam' && !bl.bounce && bl.life === undefined && (bl.x < 60 || bl.x > 420 || bl.y < 40 || bl.y > 252)) this.bullets.splice(i, 1);
        }
        if (this.dodgeTimer >= this.dodgeDuration) {
            this.phase = 'MENU'; this.bullets = [];
            this.statusText = this.statusText.startsWith('* Вы') || this.turn % 2 === 0 ? this.nextFlavor() : this.statusText;
            if (this.turn === 1 && this.hurtThisFight === 0) this.statusText = '* Вы увернулись от всех атак с первого раза! ' + this.nextFlavor().slice(2);
        }
    },

    spawnWave() {
        const { x: bx, y: by, w: bw, h: bh } = this.box;
        const wave = this.waveCount++;
        let kind = this.enemy.kind;
        if (kind === 'duo') kind = wave % 2 === 0 ? 'puzzles' : 'wpnz';
        const fn = PATTERNS[kind][this.pat % 4], H = this.hard;
        this.spawnTimer = fn(this, o => {
            if (H) { if (o.type === 'beam') o.warn *= 0.78; else { o.vx *= 1.3; o.vy *= 1.3; } }
            this.bullets.push(o);
        }, wave, bx, by, bw, bh) * (H ? 0.62 : 1);
    },

    // ---- ПОЩАДА
    finishVictory(byFight) {
        audio.playVictory();
        gameState.stats[byFight ? 'fights' : 'mercies']++;
        const t = this.enemyType, hurt = this.fightCount > 0;
        const fightLine = (a, b) => (hurt ? a : b);
        const ex = (id, n) => giveExp(n);
        let lines;
        if (t === 'puzzles') {
            setF('puzzlesDone');
            lines = fightLine([
                L('puzzles', '* ВОТ ЭТО ТЕЛЕ-ЭКШН! {p}ТВОЙ РЕЙТИНГ ЗАШКАЛИВАЕТ, НАДЯ!', 'happy'),
                L('puzzles', '* {~tired}ОЙ. {p}КАЖЕТСЯ, У МЕНЯ ТРЕСНУЛ ЭКРАН. {~glitch}ЗАТО КАКОЙ ЭФИР! ПРОХОДИ НАЛЕВО, ВЕДЬ ТЫ СОБРАЛА ВСЕ ДЕТАЛИ. ВИДЕЛ ПО КАМЕРАМ.', 'glitch')],
                [L('puzzles', '* ТЫ... {p}ПОЩАДИЛА ВЕДУЩЕГО?!', 'shock'),
                    L('puzzles', '* ТАКОЙ ПОВОРОТ НЕ БЫЛ ЗАПЛАНИРОВАН. {p}{~happy}ЗРИТЕЛИ ПЛАЧУТ ОТ УМИЛЕНИЯ! ВИДИШЬ — ТЕЛЕФОН НЕ ПЕРЕСТАЁТ ЗВОНИТЬ.', 'happy'),
                    L('puzzles', '* ПРОХОДИ НАЛЕВО, НАДЯ. WPNZ УЖЕ ЖДЁТ. {p}ТОЛЬКО НЕ ПУГАЙСЯ, ОН ТАК ЗДОРОВАЕТСЯ.', 'glitch')]);
        } else if (t === 'wpnz') {
            setF('wpnzDone');
            lines = fightLine([L('wpnz', '* ХОРОШИЙ БОЙ, НАДЯ. {p}Я ОТСТУПАЮ. ПУТЬ В ОБЕДЕННЫЙ ЗАЛ ОТКРЫТ.', 'tired')],
                [L('wpnz', '* ... {p}ТЫ ПОЩАДИЛА МЕНЯ. {p}ДАВНО ТАКОГО НЕ БЫЛО.', 'confused'),
                    L('wpnz', '* {~happy}ПРОХОДИ. ТАМ ВСЁ НЕ ОТРАВЛЕНО. ПОЧТИ.', 'happy'),
                    L('nadya', '* Рада, что мы договорились.', 'happy')]);
        } else if (t === 'duo') {
            setF('duoDone');
            lines = [fightLine(L('wpnz', '* ... ВИЖУ, СИЛЫ У ТЕБЯ ХВАТАЕТ. {p}НО Я БЫ ПРЕДПОЧЁЛ УЖИН.', 'tired'), L('wpnz', '* НАДЯ. {p}ТЫ ОСТАВИЛА НАМ ШАНС. {~confused}ЭТО... НЕОЖИДАННО.', 'confused')),
                L('puzzles', '* ВОТ ЭТО ФИНАЛ! Я ДАЖЕ НЕ ЗАПЛАНИРОВАЛ ТАКОЙ ТИТР. УЖИН — ДЛЯ ВСЕХ! WPNZ, СЯДЬ. {p}И НЕ ЦЕЛЬСЯ В ГОСТЕЙ.', 'happy'),
                L('wpnz', '* ... {p}ЛАДНО.', 'tired'),
                NAD('* Спасибо, что не стали злодеями хотя бы на один вечер!', 'happy')].concat(finalDoorLines());
        } else if (t === 'chef') {
            setF('chefDone');
            lines = fightLine([
                L('chef', '* Ладно, ладно! Хватит! Ты разделала меня как индейку! {p}Проходи, на юг дверь не заперта.', 'alt'),
                NA('* Дверь в {cyan}радиорубку{/cyan} открыта.')],
                [L('chef', '* Ты не тронула мою кухню... {p}Ты даже не кинула в меня сковородкой.', 'happy'),
                    L('chef', '* Иди, золотце. Только возвращайся, когда будешь голодная! Я приготовлю макароны с сюрпризом. Без орехов, обещаю.', 'happy'),
                    NA('* Дверь в {cyan}радиорубку{/cyan} открыта.')]);
            lines.push(givePizza(1, '* Шеф сунул вам кусок пиццы на дорогу.'));
        } else if (t === 'dj') {
            setF('djDone');
            lines = fightLine([
                L('djbug', '* Ауч! Это был сильный бит! {p}Проходи, ты заслужила.', 'alt'),
                NA('* Дверь в {cyan}архив{/cyan} открыта.')],
                [L('djbug', '* Ты не сломала мой бит. {p}Ты стала частью трека!', 'happy'),
                    L('djbug', '* Иди, детка. А припев я допишу в твою честь.', 'happy'),
                    NA('* Дверь в {cyan}архив{/cyan} открыта.')]);
        } else if (t === 'claper') {
            setF('clapperDone');
            lines = fightLine([
                L('claper', '* СТОП! ЭТО НЕ ПО СЦЕНАРИЮ! {p}...но кадр был красивый. Закончили. Иди в комнату отдыха, актриса.', 'alt'),
                NA('* Дверь в {cyan}комнату отдыха{/cyan} открыта.')],
                [L('claper', '* Ты... отказалась от драки в финальной сцене. {p}Это же ПОЛНОЕ нарушение жанра!', 'shock'),
                    L('claper', '* {~happy}И мне нравится. Иди в комнату отдыха. Там сидят настоящие звёзды. И... хороших тебе дублей.', 'happy'),
                    NA('* Дверь в {cyan}комнату отдыха{/cyan} открыта.')]);
        }
        if (this.room === 'dinner' && (t === 'puzzles' || t === 'wpnz')) setF('duoDone');
        lines = lines.concat(giveExp(({ chef: 14, dj: 16, claper: 22, puzzles: 36, wpnz: 42, duo: 60 })[t] || 18));
        this.leave(lines);
    },

    // ---- УБИЙСТВО: что происходит после распада
    finishKill() {
        const t = this.enemyType; let lines = [];
        if (t === 'puzzles') {
            setF('puzzlesDone');
            lines = [NA('* Mr. Puzzles не падает сразу. Он стоит, пока экран не начинает идти полосами.'),
                L('puzzles', '* ВОТ ЭТО РЕЙТИНГ. {p}ПРЯМОЙ ЭФИР, ПОЛНЫЙ ЗАЛ. {~glitch}ПОЗДРАВЛЯЮ, НАДЯ. ТЫ ВСЕХ ПОРАДОВАЛА.', 'glitch'),
                L('puzzles', '* {~tired}ТОЛЬКО ПОСМОТРИ ПО СТОРОНАМ. {p}ВСЕ УЖЕ ПОЧЕМУ-ТО ВЫКЛЮЧИЛИ ТЕЛЕВИЗОРЫ. {p}ДАЖЕ ТЕ, КТО ТЕБЯ НЕ ЗНАЛ.', 'tired'),
                NA('* Изображение гаснет полосами. Сверху вниз. Как в конце ночного вещания.'),
                NA('* Остаётся разбитый телевизор. В трещине шипит помеха, похожая на короткий смешок.'),
                NAD('* ...Он и тут пытался шутить.', 'sad'),
                NA('* {red}Дверь налево открыта.{/red} Софиты над студией больше не включаются.')];
        } else if (t === 'wpnz') {
            setF('wpnzDone');
            lines = [NA('* WPNZ опускает руки. Рация в его кармане коротко щёлкает. Он не берёт её.'),
                L('wpnz', '* ... ВОТ И ВСЁ? {p}ДАЖЕ НЕ ЗАПЫХАЛАСЬ. {~tired}ПОЗДРАВЛЯЮ, СЕРЬЁЗНО.', 'tired'),
                L('wpnz', '* ЗНАЕШЬ, В ЧЁМ ПРИКОЛ? {p}ТЫ ПРИШЛА НА ЭФИР, А ПОЛУЧАЕТСЯ — НА ПОХОРОНЫ. {~angry}ДОВОЛЬНА ПОСТАНОВКОЙ?', 'angry'),
                L('wpnz', '* ИДИ ДАЛЬШЕ. ЗДЕСЬ БОЛЬШЕ НЕКОМУ ТЕБЯ ОСТАНАВЛИВАТЬ. {p}КРОМЕ ЗЕРКАЛА. НО ОНО ТОЖЕ НЕ РИСКНЁТ.', 'tense'),
                NA('* Рация щёлкает ещё раз. Потом перестаёт.'),
                NA('* От него остаётся синяя куртка. Рукава сложены сами собой.'),
                NAD('* ...Он язвил до самого конца.', 'sad'),
                NA('* {red}Дверь в обеденный зал открыта.{/red}')];
        } else if (t === 'duo') {
            setF('duoDone');
            lines = [NA('* Mr. Puzzles и WPNZ падают почти одновременно. Свечи на столе дрожат.'),
                L('puzzles', '* НУ ВОТ. {p}{~glitch}ЭПИЗОД «ГЕРОИНЯ». ЗРИТЕЛИ БУДУТ В ВОСТОРГЕ. {p}ЕСЛИ ОСТАЛИСЬ.', 'glitch'),
                L('wpnz', '* {~tired}ХОРОШО СЫГРАНО. {p}ТОЛЬКО НЕ ПЫТАЙСЯ ПОТОМ СКАЗАТЬ, ЧТО ТЫ НЕ ЗНАЛА.', 'hurt'),
                NA('* Они тянутся друг к другу и не успевают. Остаются разбитый телевизор и синяя куртка. В метре друг от друга.'),
                NAD('* ...', 'shock'),
                NA('* Зал пуст. Свечи горят ровно, словно ничего не случилось. {red}Дверь в пультовую открыта.{/red}')];
        } else if (t === 'chef') {
            setF('chefDone'); audio.playPickup();
            lines = [NA('* Шеф Гриль смотрит на плиту, на недожаренную пиццу, потом на вас.'),
                L('chef', '* ВОТ И ПРЕКРАСНО. {p}ОБЕД ПОДГОРЕЛ, ПОВАР ПОДГОРЕЛ. {~tired}ЗАТО ТЫ — ЧИСТЕНЬКАЯ. ДАЖЕ ФАРТУК НЕ ПРИГОДИЛСЯ.', 'tense'),
                NA('* Огонь под сковородкой тихо гаснет. Никто его не гасил.'),
                NA('* Шеф рассыпается золой. На плите остаётся одна нарезанная порция. Для кого — не ясно.'),
                NA('* {red}Дверь в радиорубку открыта.{/red}')];
        } else if (t === 'dj') {
            setF('djDone'); audio.playPickup();
            lines = [NA('* Ритм сбивается на полутакте. Басс срывается и повисает в воздухе.'),
                L('djbug', '* ...ШИКАРНЫЙ ФИНАЛ, ДЕТКА. {p}ТОЛЬКО СЕМПЛ НЕ СОХРАНИЛСЯ. {p}{~tired}ТЫ ЖЕ ЭТО ЗАПИСАЛА, ДА? ХОТЬ КТО-ТО ПОСЛУШАЕТ.', 'tense'),
                NA('* Вертушка крутится без пластинки. Раз. Другой. Затихает.'),
                NA('* В пыли лежат наушники. В них что-то играет. Вы не решаетесь послушать.'),
                NA('* {red}Дверь в архив открыта.{/red}')];
        } else if (t === 'claper') {
            setF('clapperDone');
            lines = [NA('* Клэпер поднимает планку, будто хочет объявить дубль. Планка не защёлкивается.'),
                L('claper', '* ТЕБЕ ОЧЕНЬ ПОВЕЗЛО, ЧТО РЕЖИССЁРА НЕТ В ЗАЛЕ. {p}ОН БЫ ЗАБРАКОВАЛ ЭТОТ ДУБЛЬ. {~tired}ТАК ЖЕ, КАК И ВСЕ ОСТАЛЬНЫЕ.', 'tense'),
                L('claper', '* {~tired}...СТОП. {p}СНЯТО.', 'tired'),
                NA('* Хлопушка падает и щёлкает в последний раз. Некому сказать «отлично».'),
                NA('* {red}Дверь в комнату отдыха открыта.{/red}')];
        }
        if (this.room === 'dinner' && (t === 'puzzles' || t === 'wpnz')) setF('duoDone');
        lines = lines.concat(giveExp(({ chef: 18, dj: 20, claper: 26, puzzles: 44, wpnz: 50, duo: 70 })[t] || 24));
        this.leave(lines);
    },
    leave(lines) {
        gameState.mode = 'OVERWORLD';
        dialogueSystem.start(lines);
    },

    // ---- ОТРИСОВКА
    drawBullet(b) {
        const x = Math.round(b.x), y = Math.round(b.y), T = this.t;
        if (b.type === 'beam') {
            const live = b.live_now;
            if (b.style === 'clap') {
                if (live) {
                    ctx.fillStyle = '#111'; ctx.fillRect(x, y, b.w, b.h); ctx.fillStyle = '#f2f2f2';
                    for (let k = -b.h; k < b.w + b.h; k += 12) { ctx.beginPath(); ctx.moveTo(x + k, y + b.h); ctx.lineTo(x + k + 6, y + b.h); ctx.lineTo(x + k + 6 + b.h, y); ctx.lineTo(x + k + b.h, y); ctx.fill(); }
                    ctx.strokeStyle = '#fff'; ctx.strokeRect(x + .5, y + .5, b.w - 1, b.h - 1);
                } else if (Math.floor(b.t * 12) % 2 === 0) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, b.w, b.h); ctx.globalAlpha = 1; ctx.strokeStyle = '#ff4a4a'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, b.w - 1, b.h - 1); }
                return;
            }
            if (live) {
                const g = ctx.createLinearGradient(x, y, x + (b.w < b.h ? b.w : 0), y + (b.w < b.h ? 0 : b.h));
                g.addColorStop(0, b.color); g.addColorStop(0.5, '#fff'); g.addColorStop(1, b.color);
                ctx.fillStyle = g; ctx.fillRect(x, y, b.w, b.h);
                if (b.style === 'fire') { for (let k = 0; k < 6; k++) { ctx.fillStyle = FIRE_COLORS[(k + Math.floor(T * 14)) % 4]; ctx.fillRect(x + ((k * 7 + Math.floor(T * 30)) % Math.max(1, b.w - 3)), y + ((k * 29 + Math.floor(T * 50)) % Math.max(1, b.h - 3)), 3, 3); } }
                if (b.style === 'eq') { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, b.w, 2); }
            } else if (Math.floor(b.t * 14) % 2 === 0) {
                ctx.globalAlpha = 0.4; ctx.fillStyle = b.color; ctx.fillRect(x, y, b.w, b.h); ctx.globalAlpha = 1;
                ctx.strokeStyle = b.color; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, b.w - 1, b.h - 1);
                ctx.fillStyle = '#fff'; ctx.fillRect(x + (b.w >> 1) - 1, y + 2, 2, 4);
            }
            return;
        }
        if (b.type === 'bar') {
            ctx.fillStyle = b.color || '#fff'; ctx.fillRect(x, y, b.w, b.h);
            ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x, y, Math.min(b.w, 2), b.h); ctx.fillRect(x, y, b.w, Math.min(b.h, 2));
            ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let k = 3; k < Math.max(b.w, b.h); k += 4) { if (b.w >= b.h) ctx.fillRect(x + k, y, 1, b.h); else ctx.fillRect(x, y + k, b.w, 1); }
        } else if (b.type === 'static') {
            for (let i = 0; i < b.w; i += 2) for (let j = 0; j < b.h; j += 2) { const r = Math.sin((i * 13 + j * 7 + Math.floor(T * 20) * 5 + x) * 12.9) * 43758; ctx.fillStyle = (r - Math.floor(r)) > .5 ? (b.color || '#fff') : '#fff'; ctx.fillRect(x + i, y + j, 2, 2); }
        } else if (b.type === 'shot') {
            for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.18 * (4 - k); ctx.fillStyle = '#ffe44d'; ctx.fillRect(Math.round(b.x - b.vx * 0.018 * k), Math.round(b.y - b.vy * 0.018 * k), 5 - k, 5 - k); }
            ctx.globalAlpha = 1; ctx.fillStyle = '#ffb02a'; ctx.fillRect(x, y + 1, 6, 4); ctx.fillRect(x + 1, y, 4, 6); ctx.fillStyle = '#fff'; ctx.fillRect(x + 2, y + 2, 2, 2);
        } else if (b.type === 'ember') {
            const f = Math.floor(T * 12 + x) % 2;
            ctx.fillStyle = '#ff3b1a'; ctx.fillRect(x + 1, y + 2, 4, 6); ctx.fillStyle = '#ff9a1a'; ctx.fillRect(x + 1 + f, y + 1, 3, 5); ctx.fillStyle = '#ffe36a'; ctx.fillRect(x + 2, y + 3, 2, 3); ctx.fillStyle = '#ff6a00'; ctx.fillRect(x + 2 + f, y, 2, 2);
        } else if (b.type === 'spoon') {
            ctx.save(); ctx.translate(x + 4.5, y + 4.5); ctx.rotate(b.rot);
            ctx.fillStyle = '#b8bcc8'; ctx.fillRect(-7, -1, 9, 2); ctx.fillStyle = '#e8ecf4'; ctx.fillRect(1, -3, 5, 6); ctx.fillStyle = '#6a6e7c'; ctx.fillRect(1, 1, 5, 2); ctx.restore();
        } else if (b.type === 'note') {
            ctx.fillStyle = b.color; ctx.fillRect(x, y + 6, 5, 4); ctx.fillRect(x + 4, y, 2, 8); ctx.fillRect(x + 6, y, 2, 2); ctx.fillRect(x + 7, y + 2, 1, 2);
            ctx.fillStyle = '#fff'; ctx.fillRect(x + 1, y + 7, 1, 1);
        } else if (b.type === 'disc') {
            ctx.save(); ctx.translate(x + 6, y + 6); ctx.rotate(b.rot);
            ctx.fillStyle = '#14141c'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#4a4a62'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.stroke();
            ctx.fillStyle = '#ff3fa4'; ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(3, -1, 2, 1); ctx.restore();
        } else if (b.type === 'clapb') {   // хлопушка: чёрный корпус, полосатая планка, белая табличка
            const open = Math.sin(T * 9 + (b.ph || 0)) > 0 ? 2 : 0;
            ctx.fillStyle = '#16161c'; ctx.fillRect(x, y + 6, b.w, b.h - 6); ctx.fillStyle = '#e8e8ee'; ctx.fillRect(x + 2, y + 9, b.w - 4, 1); ctx.fillRect(x + 2, y + 13, b.w - 4, 1); ctx.fillRect(x + 2, y + 9, 1, 5);
            ctx.fillStyle = '#16161c'; ctx.fillRect(x, y - open, b.w, 6);
            ctx.fillStyle = '#f2f2f2'; for (let k = 0; k < b.w; k += 8) { ctx.beginPath(); ctx.moveTo(x + k, y + 6 - open); ctx.lineTo(x + k + 4, y + 6 - open); ctx.lineTo(x + k + 8, y - open); ctx.lineTo(x + k + 4, y - open); ctx.fill(); }
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + 6.5, b.w - 1, b.h - 7);
        } else if (b.type === 'spot') {   // световой шар прожектора
            const pul = 0.5 + 0.5 * Math.sin(T * 10);
            ctx.globalAlpha = 0.25 + 0.15 * pul; ctx.fillStyle = '#fff6a0'; ctx.beginPath(); ctx.arc(x + 6, y + 6, 10, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
            ctx.fillStyle = '#ffe94a'; ctx.beginPath(); ctx.arc(x + 6, y + 6, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 5, y + 5, 3, 0, 7); ctx.fill();
        } else if (b.type === 'jaw') {   // планка-челюсть с полосами
            ctx.fillStyle = '#16161c'; ctx.fillRect(x, y, b.w, b.h); ctx.fillStyle = '#f2f2f2';
            for (let k = -b.h; k < b.w; k += 10) { ctx.beginPath(); ctx.moveTo(x + Math.max(0, k), y + b.h); ctx.lineTo(x + Math.max(0, k) + 5, y + b.h); ctx.lineTo(x + Math.min(b.w, k + b.h + 5), y); ctx.lineTo(x + Math.min(b.w, k + b.h), y); ctx.fill(); }
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, b.w - 1, b.h - 1);
            ctx.fillStyle = '#ffe94a'; ctx.fillRect(b.vx > 0 ? x + b.w - 4 : x, y, 4, b.h);
        } else if (b.type === 'frame') {
            ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x, y, b.w, b.h); ctx.fillStyle = '#111'; ctx.fillRect(x + 2, y + 2, b.w - 4, b.h - 4);
            ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + b.w - 2, y + 1, 1, 1); ctx.fillRect(x + 1, y + b.h - 2, 1, 1); ctx.fillRect(x + b.w - 2, y + b.h - 2, 1, 1);
        } else { ctx.fillStyle = b.color || '#ffe44d'; ctx.fillRect(x, y, b.w, b.h); }
    },
    sprCanvas(name, fr, flash, dark) {
        this._sc = this._sc || {};
        const key = name + '|' + fr + '|' + (flash ? 1 : 0) + '|' + (dark ? 1 : 0); if (this._sc[key]) return this._sc[key];
        const m = GAME_DATA.atlas[name]; if (!m || !imgOk(ATLAS_IMG)) return null;
        const o = document.createElement('canvas'); o.width = m.w; o.height = m.h; const g = o.getContext('2d'); g.imageSmoothingEnabled = false;
        const f = m.f[Math.min(fr, m.n - 1)]; g.drawImage(ATLAS_IMG, f[0], f[1], m.sw || m.w, m.sh || m.h, 0, 0, m.w, m.h);
        g.globalCompositeOperation = 'source-atop';
        if (flash) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 0, m.w, m.h); }
        else if (dark) { g.fillStyle = 'rgba(20,0,30,.4)'; g.fillRect(0, 0, m.w, m.h); }
        return (this._sc[key] = o);
    },
    targetNames() { return this.enemyType === 'duo' ? ['Mr. Puzzles', 'WPNZ'] : [this.enemy.name]; },
    drawEnemy() {
        const T = this.t, who = ENEMY_WHO[this.enemyType], duo = who.length === 2, cxs = duo ? [200, 280] : [240];
        const HG = { puzzles: 88, wpnz: 76, chef: 82, djbug: 82, claper: 84 }, bottom = 104;
        this.spots = [];
        who.forEach((w, i) => {
            const name = w === 'dj' ? 'djbug' : w, m = GAME_DATA.atlas[name]; if (!m) return;
            const H = HG[name] || 84, s = H / m.h, dw = m.w * s, cx = cxs[i];
            const spot = { cx, x0: cx - dw / 2, x1: cx + dw / 2, top: bottom - H, w: dw, h: H }; this.spots.push(spot);
            if (this.phase === 'TARGET') hit(Math.round(spot.x0) - 4, spot.top - 4, Math.round(dw) + 8, H + 8, 'sp' + i, () => { this.target = i; }, () => { this.target = i; clickZ(); });
            if (this.phase === 'DUST') { this.drawDust(name, spot, s); return; }
            const e = this.baseExpr(i), me = !duo || (this.bark && this.bark.who === i);
            const speaking = this.phase === 'BARK' && this.bark && me && this.barkChars < this.bark.t.length;
            let dx = 0, dy = 0, rot = 0, bob = Math.sin(T * 3.1 + i) * 1.5;
            const hurtNow = this.hitT > 0 && (!duo || this.hitWho === i);
            if (hurtNow) dx = Math.round(Math.sin(T * 90) * 4);
            else if (e === 'shock' || e === 'scared') dy = -5;
            else if (e === 'tired' || e === 'sad') { dy = 2; rot = 0.05; bob *= 0.4; }
            else if (e === 'tense' || e === 'angry') dx = Math.floor(T * 20) % 2 ? 1 : -1;
            else if (e === 'happy' || e === 'laugh' || e === 'wink') bob = Math.sin(T * 7) * 3;
            if (speaking) dy -= Math.abs(Math.sin(T * 14)) * 2;
            const fr = m.n > 1 ? Math.floor(T * (speaking ? 5 : 2.2) + i) % m.n : 0;
            const flash = hurtNow && Math.floor(this.hitT * 24) % 2 === 0;
            const cv = this.sprCanvas(name, fr, flash, this.hard && !flash); if (!cv) return;
            ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.ellipse(cx, bottom + 1, dw * 0.55, 3, 0, 0, 7); ctx.fill();
            ctx.save(); ctx.translate(Math.round(cx + dx), Math.round(bottom + dy + bob)); ctx.rotate(rot);
            ctx.drawImage(cv, 0, 0, m.w, m.h, Math.round(-dw / 2), -H, Math.round(dw), H); ctx.restore();
            const bw = Math.max(34, Math.round(dw * 0.8)), hpr = this.enemyHp / this.enemyMaxHp;
            ctx.fillStyle = '#3a0f18'; ctx.fillRect(Math.round(cx - bw / 2), 107, bw, 3);
            ctx.fillStyle = hpr > 0.35 ? '#00ff44' : '#ffb02a'; ctx.fillRect(Math.round(cx - bw / 2), 107, Math.round(bw * hpr), 3);
            if (this.phase !== 'KILLCONF') this.nameTag(this.targetNames()[i], cx, spot.top - 3);
        });
        this.particles.forEach(p => { ctx.globalAlpha = Math.max(0, p.life * 2); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }); ctx.globalAlpha = 1;
        if (this.pop) { ctx.font = '20px "VT323", monospace'; ctx.fillStyle = '#ff3b3b'; ctx.textAlign = 'center'; ctx.fillText(this.pop.text, this.pop.x, 34 - this.pop.t * 20); ctx.textAlign = 'left'; }
    },
    nameTag(nm, cx, y) {
        const ready = this.mercyReady, pulse = 0.5 + 0.5 * Math.sin(performance.now() / 260);
        ctx.save();
        if (ready) { ctx.shadowColor = '#ffe94a'; ctx.shadowBlur = 4 + pulse * 6; }
        const c = crispText(nm, 13, ready ? '#ffe94a' : '#9a98b0');
        const cw = c.width / c._S, ch = c.height / c._S;
        ctx.drawImage(c, Math.round(cx - cw / 2), Math.round(y - c._base), cw, ch);
        if (ready) ctx.drawImage(c, Math.round(cx - cw / 2), Math.round(y - c._base), cw, ch);
        ctx.restore();
    },
    drawSpeech() {
        let b = null, chars = 0;
        if (this.phase === 'BARK' && this.bark) { b = this.bark; chars = this.barkChars; }
        else if (['MENU', 'TARGET', 'SUBMENU'].includes(this.phase) && this.says.length) { const q = this.says[0]; b = { t: q.t, e: this.hard ? 'tense' : 'normal', who: q.who }; chars = Math.floor(this.sayT / 0.028); }
        if (b) this.drawBubble(b, chars);
    },
    drawBubble(bk, chars) {
        const duo = this.enemyType === 'duo', who = duo ? bk.who : 0, sp = (this.spots && this.spots[who]) || { cx: 240, x0: 210, x1: 270, top: 20 };
        const who2 = ENEMY_WHO[this.enemyType][duo ? who : 0], theme = ENEMY_THEME[who2 === 'dj' ? 'dj' : who2] || '#fff';
        const chip = 24, maxT = 116;
        ctx.font = '15px "VT323", monospace';
        const lines = []; let line = '';
        for (const w of bk.t.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxT && line) { lines.push(line); line = w; } else line = t; }
        if (line) lines.push(line);
        const tw = Math.max(...lines.map(l => Math.ceil(ctx.measureText(l).width))), bw = chip + tw + 22, bh = Math.max(chip + 12, 14 + lines.length * 15);
        const left = !duo || who === 1, bx = left ? Math.round(sp.x1 + 18) : Math.round(sp.x0 - 18 - bw), by = Math.max(6, Math.min(sp.top + 8, 104 - bh));
        // корпус: скруглённый «пиксельный» прямоугольник в цвете героя
        const body = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + 2, y, w - 4, h); ctx.fillRect(x, y + 2, w, h - 4); ctx.fillRect(x + 1, y + 1, w - 2, h - 2); };
        ctx.fillStyle = 'rgba(0,0,0,0)';
        body(bx - 2, by - 2, bw + 4, bh + 4, theme); body(bx, by, bw, bh, '#fffdf5');
        const ty = by + Math.min(bh - 8, 16);
        for (let i = 0; i < 5; i++) { // хвостик-ступенька в сторону героя
            const x = left ? bx - 2 - i * 2 : bx + bw + i * 2 - 0, h = 9 - i * 2 + 0;
            ctx.fillStyle = theme; ctx.fillRect(left ? x - 0 : x, ty - Math.floor(h / 2) - 1, 2, h + 2);
        }
        for (let i = 0; i < 5; i++) { const x = left ? bx - i * 2 : bx + bw - 2 + i * 2, h = 7 - i * 2; if (h > 0) { ctx.fillStyle = '#fffdf5'; ctx.fillRect(x, ty - Math.floor(h / 2), 2, h); } }
        const ps = this.enemy.portraits, talking = this.phase === 'BARK' && chars < bk.t.length;
        drawPortrait(bx + 6, by + 7, chip, ps[Math.min(who, ps.length - 1)], bk.e, { talk: talking, dark: this.hard });
        ctx.fillStyle = theme; ctx.fillRect(bx + 5, by + 6, chip + 2, 1); ctx.fillRect(bx + 5, by + 7 + chip, chip + 2, 1); ctx.fillRect(bx + 5, by + 6, 1, chip + 2); ctx.fillRect(bx + 6 + chip, by + 6, 1, chip + 2);
        const txt = bk.t.slice(0, chars); let shown = 0;
        lines.forEach((l, i) => { const part = txt.slice(shown, shown + l.length + 1).trim(); if (part) drawCrisp(part.slice(0, l.length), bx + chip + 14, by + 16 + i * 15, 15, '#14101f'); shown += l.length + 1; });
        if (this.phase === 'BARK' && chars >= bk.t.length && Math.floor(performance.now() / 320) % 2 === 0) { ctx.fillStyle = theme; ctx.fillRect(bx + bw - 10, by + bh - 7, 5, 2); ctx.fillRect(bx + bw - 9, by + bh - 5, 3, 2); ctx.fillRect(bx + bw - 8, by + bh - 3, 1, 1); }
    },
    drawDust(name, spot, s) {
        const o = this.sprCanvas(name, 0, false, this.hard); if (!o) return;
        const w = o.width, h = o.height, x0 = spot.x0, y0 = spot.top;
        for (let sx = 0; sx < w; sx++) {
            const k = Math.max(0, Math.min(1, (this.dustT - (sx / w) * 0.9) / 0.8)); if (k >= 1) continue;
            ctx.globalAlpha = 1 - k; ctx.drawImage(o, sx, 0, 1, h, Math.round(x0 + sx * s + k * 14 * (Math.sin(sx * 3) + 1)), Math.round(y0 - k * 18 + k * k * 30), Math.ceil(s), Math.round(h * s * (1 - k * .6)));
        }
        ctx.globalAlpha = 1;
    },
    drawIntro() {
        const T = this.introT, c = ENEMY_THEME[this.enemyType];
        ctx.fillStyle = '#05050a'; ctx.fillRect(0, 0, 480, 270);
        ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = c;
        for (let k = -4; k < 12; k++) { const o = ((k * 60 + T * 140) % 720) - 100; ctx.beginPath(); ctx.moveTo(o, 0); ctx.lineTo(o + 40, 0); ctx.lineTo(o - 60, 270); ctx.lineTo(o - 100, 270); ctx.fill(); }
        ctx.restore();
        const ps = this.enemy.portraits, z = Math.min(1, T / 0.45), sz = (ps.length === 2 ? 84 : 120) * (0.4 + 0.6 * z);
        ps.forEach((p, i) => { const cx = ps.length === 2 ? 82 + i * 98 : 150; drawPortrait(Math.round(cx - sz / 2), Math.round(135 - sz / 2), Math.round(sz), p, 'normal'); });
        ctx.strokeStyle = c; ctx.lineWidth = 3; if (ps.length === 2) { ctx.strokeRect(37, 93, 90, 90); ctx.strokeRect(135, 93, 90, 90); } else ctx.strokeRect(88, 72, 124, 126);
        const sl = Math.min(1, T / 0.5), tx = 480 - sl * (ps.length === 2 ? 236 : 250);
        ctx.font = '10px "Press Start 2P", monospace'; ctx.fillStyle = '#fff'; ctx.fillText('ПРЯМОЕ ВКЛЮЧЕНИЕ', tx, 100);
        ctx.font = (ps.length === 2 ? 10 : this.enemy.name.length > 11 ? 13 : 17) + 'px "Press Start 2P", monospace'; ctx.fillStyle = c; ctx.fillText(this.enemy.name.toUpperCase(), tx, 132);
        ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#9aa'; ctx.fillText('ЭФИР НАЧАЛСЯ', tx, 158);
        if (T < 0.12) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - T / 0.12) + ')'; ctx.fillRect(0, 0, 480, 270); }
        if (T > 1.6) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (T - 1.6) / 0.4) + ')'; ctx.fillRect(0, 0, 480, 270); }
    },
    wrapStatus(text, x, y, maxW, lh) {
        let line = '', ly = y;
        for (const word of text.split(' ')) {
            const test = line ? line + ' ' + word : word;
            if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, ly); line = word; ly += lh; } else line = test;
        }
        if (line) ctx.fillText(line, x, ly);
        return ly;
    },
    draw() {
        if (this.phase === 'INTRO') { this.drawIntro(); return; }
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
        this.drawEnemy(); this.drawSpeech();
        if (this.phase === 'DODGE') {
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(this.box.x, this.box.y, this.box.w, this.box.h);
            ctx.save(); ctx.beginPath(); ctx.rect(this.box.x + 2, this.box.y + 2, this.box.w - 4, this.box.h - 4); ctx.clip();
            for (const b of this.bullets) this.drawBullet(b);
            ctx.restore();
            const blink = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0;
            if (!blink) drawPixelHeart(this.soul.x, this.soul.y, this.soul.size);
        } else {
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(32, 112, 416, 86);
            ctx.font = '16px "VT323", monospace';
            if (this.phase === 'ITEMS') {
                const L = foodList(), sel = L[this.itemIndex];
                ctx.font = '16px "VT323", monospace';
                L.forEach((id, i) => {
                    const col = i >= 4 ? 1 : 0, ay = 130 + (i % 4) * 16, ax = 50 + col * 215;
                    hit(ax - 4, ay - 11, 200, 15, 'it' + i, () => { this.itemIndex = i; }, () => { justPressed['Enter'] = true; });
                    drawFoodIcon(id, ax + 12, ay - 10);
                    if (i === this.itemIndex) { drawPixelHeart(ax, ay - 8, 8); ctx.fillStyle = '#ff0'; } else ctx.fillStyle = '#fff';
                    ctx.font = '16px "VT323", monospace'; ctx.fillText(FOODS[id].s || FOODS[id].n, ax + 28, ay); ctx.textAlign = 'right'; ctx.fillText('x' + foodCount(id), ax + 180, ay); ctx.textAlign = 'left';
                });
                if (sel) { ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#9ad8ff'; ctx.fillText(FOODS[sel].d + '  HP +' + (killRoute() ? Math.ceil(FOODS[sel].heal * 0.67) : FOODS[sel].heal), 52, 193); }
            } else if (this.phase === 'SUBMENU') {
                this.enemy.acts.forEach((act, i) => {
                    const ay = 134 + i * 16;
                    hit(44, ay - 11, 380, 15, 'ac' + i, () => { this.subIndex = i; }, () => { this.subIndex = i; clickZ(); });
                    if (i === this.subIndex) { drawPixelHeart(48, ay - 8, 8); ctx.fillStyle = '#ff0'; } else ctx.fillStyle = '#fff';
                    ctx.fillText(act.label, 64, ay);
                });
            } else if (this.phase === 'ATTACK') {
                const a = this.atk, bx = 52, bw = 376;
                ctx.fillStyle = '#222'; ctx.fillRect(bx, 140, bw, 34);
                for (let i = 0; i < 8; i++) { const w = Math.sin(((i + .5) / 8) * Math.PI); ctx.fillStyle = w > 0.8 ? '#ffe94a' : (w > 0.45 ? '#7dff9a' : '#2a6a3a'); ctx.fillRect(bx + i * (bw / 8), 142, bw / 8 - 2, 30); }
                ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(bx, 140, bw, 34);
                const px = bx + Math.min(1, (a.done ? a.hitPos : a.pos)) * bw;
                ctx.fillStyle = a.done ? '#ff3b3b' : '#fff'; ctx.fillRect(Math.round(px) - 2, 136, 4, 42);
                ctx.fillStyle = '#fff'; ctx.fillText('Нажмите Z, когда метка в центре', 120, 128);
            } else if (this.phase === 'KILLCONF') {
                ctx.font = '15px "VT323", monospace'; ctx.fillStyle = '#fff'; const ey = this.wrapStatus(this.statusText, 46, 130, 392, 14);
                ['Пожалеть', 'Добить'].forEach((l, i) => { const ox = 110 + i * 150, oy = Math.max(172, ey + 14);
                    hit(ox - 22, oy - 13, 120, 20, 'kc' + i, () => { this.killIndex = i; }, () => { this.killIndex = i; clickZ(); });
                    ctx.font = '16px "VT323", monospace'; if (this.killIndex === i) { drawPixelHeart(ox - 16, oy - 8, 8); ctx.fillStyle = i ? '#ff3b3b' : '#ff0'; } else ctx.fillStyle = '#fff'; ctx.fillText(l, ox, oy); });
            } else if (this.phase === 'TARGET') {
                const names = this.targetNames(), n = names.length, mercy = this.cmd === 3;
                ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#8fa'; ctx.fillText(mercy ? '* Кого пощадить?' : this.cmd === 1 ? '* С кем взаимодействовать?' : '* Кого атаковать?', 46, 128);
                names.forEach((nm, i) => {
                    const ay = n === 1 ? 156 : 148 + i * 26, sel = i === this.target;
                    hit(40, ay - 16, 392, 24, 'tg' + i, () => { this.target = i; }, () => { this.target = i; clickZ(); });
                    if (sel) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(42, ay - 15, 388, 22); drawPixelHeart(50, ay - 10, 9); }
                    ctx.save(); if (this.mercyReady) { ctx.shadowColor = '#ffe94a'; ctx.shadowBlur = 3 + 4 * (0.5 + 0.5 * Math.sin(performance.now() / 260)); }
                    ctx.font = '19px "VT323", monospace'; ctx.fillStyle = this.mercyReady ? '#ffe94a' : '#fff'; ctx.fillText(nm, 70, ay); const nmW = ctx.measureText(nm).width; ctx.restore();
                    if (this.mercyReady) { ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#ffe94a'; ctx.fillText('готов к пощаде', 70 + nmW + 10, ay); }
                    if (!mercy) { const hpr = this.enemyHp / this.enemyMaxHp; ctx.fillStyle = '#c4121a'; ctx.fillRect(280, ay - 11, 110, 12); ctx.fillStyle = '#ffe94a'; ctx.fillRect(280, ay - 11, Math.round(110 * hpr), 12); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(280.5, ay - 10.5, 109, 11); ctx.font = '13px "VT323", monospace'; ctx.fillStyle = '#fff'; ctx.fillText(Math.max(0, this.enemyHp) + '/' + this.enemyMaxHp, 396, ay - 1); }
                });
            } else if (this.phase !== 'DUST') {
                ctx.fillStyle = '#fff'; this.wrapStatus(this.statusText, 46, 134, 392, 16);
            }
        }
        // нижняя панель: имя, HP, еда и четыре кнопки
        const hp = gameState.hp / gameState.maxHp;
        ctx.font = '17px "VT323", monospace'; ctx.fillStyle = '#ffb0d0'; ctx.fillText(gameState.name, 34, 222);
        ctx.font = '14px "VT323", monospace'; const lvw = Math.ceil(ctx.measureText('LV ' + gameState.lv).width) + 10; ctx.fillStyle = '#ff5ca8'; ctx.fillRect(78, 210, lvw, 14); ctx.fillStyle = '#000'; ctx.fillText('LV ' + gameState.lv, 83, 221);
        ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#ffe94a'; ctx.fillText('HP', 176, 222);
        ctx.fillStyle = '#3a0f18'; ctx.fillRect(196, 210, 72, 14); ctx.fillStyle = hp > 0.3 ? '#ffe94a' : '#ff4a4a'; ctx.fillRect(196, 210, Math.round(72 * hp), 14);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(196, 210, Math.round(72 * hp), 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(196.5, 210.5, 71, 13);
        ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#fff'; ctx.fillText(`${gameState.hp} / ${gameState.maxHp}`, 276, 222);
        drawFoodIcon('pizza', 372, 212); ctx.fillStyle = '#ffb02a'; ctx.fillText('x' + foodTotal(), 388, 222);
        const bf = this.buff || {}, tags = [bf.calm && ['ЩИТ-ЧАЙ', '#ff8a6a'], bf.speed && ['РАЗГОН', '#ff7ac0'], bf.shield && ['ТАПИОКА', '#d8b88a']].filter(Boolean);
        tags.forEach((t, i) => { ctx.font = '11px "VT323", monospace'; ctx.fillStyle = t[1]; ctx.fillText(t[0], 424, 216 + i * 9 - (tags.length - 1) * 4); });
        const labels = ['БИТВА', 'ДЕЙСТВИЕ', 'ВЕЩЬ', 'ПОЩАДА'], cols = ['#ff5a3a', '#ffa02a', '#5ad8ff', '#7dff9a'];
        labels.forEach((label, idx) => {
            const bx = 34 + idx * 106, by = 232, active = ((this.phase === 'MENU' || this.phase === 'TARGET') && this.menuIndex === idx);
            if (this.phase === 'MENU') hit(bx, by, 94, 26, 'bt' + idx, () => { this.menuIndex = idx; }, () => { this.menuIndex = idx; clickZ(); });
            button(bx, by, 94, 26, label, active, { font: 15, col: (idx === 3 && this.mercyReady) ? '#ffe94a' : cols[idx], dim: false });
        });
    }
};

// ----------------------------------------------------------------------------
// 12. GAME OVER (с репликами врага по числу смертей)
// ----------------------------------------------------------------------------
// ----------------------------------------------------------------------------
// 12. GAME OVER (с репликами врага по числу смертей)
// ----------------------------------------------------------------------------
const DEATH_QUIPS = {
    puzzles: ['Mr. Puzzles: «ВОТ ЭТО ДРАМА! ЗРИТЕЛИ В ВОСТОРГЕ!»', 'Mr. Puzzles: «ТЫ УЖЕ ВТОРОЙ РАЗ. ЭТО ТАКОЙ ЖАНР?»', 'Mr. Puzzles: «Я НАЧИНАЮ ПЕРЕЖИВАТЬ ЗА ТВОЙ РЕЙТИНГ».', 'Mr. Puzzles: «МОЖЕТ, ПОПРОБУЕШЬ ПОАПЛОДИРОВАТЬ?»'],
    wpnz: ['WPNZ: «...Извини».', 'WPNZ: «Я не хотел. Ладно, хотел. Но не так сильно».', 'WPNZ: «Попробуй не стоять на траектории. Подсказка».', 'WPNZ: «Ты упрямая. Мне нравится. Не говори никому».'],
    duo: ['Mr. Puzzles: «МЫ ПОБЕДИЛИ?!» WPNZ: «Похоже на то».', 'Mr. Puzzles: «ЭТО БЫЛА МОЯ ЗАСЛУГА!» WPNZ: «Нет».', 'WPNZ: «Двое против одной — нечестно. Но ты справишься».', 'Mr. Puzzles и WPNZ хором: «Просто предложи ужин».'],
    chef: ['Шеф Гриль: «Подгорело? Так задумано!»', 'Шеф Гриль: «Добавим к тебе специй и повторим!»', 'Шеф Гриль: «Помогла бы мне сразу — ели бы вместе».', 'Шеф Гриль: «Держись подальше от огня, золотце».'],
    dj: ['DJ Баг: «Фальшивишь, детка. Ещё раз!»', 'DJ Баг: «Ты не в ритме, но стараешься».', 'DJ Баг: «Следи за линиями на полу. Бит предупреждает».', 'DJ Баг: «Сыграем в тишине — вернёшься?»'],
    claper: ['Клэпер: «СТОП! Сцена не получилась. Дубль два!»', 'Клэпер: «Ты слишком близко к кадру!»', 'Клэпер: «Посмотри на планки: они сначала мигают».', 'Клэпер: «Хочешь дублёра?»']
};
const GENERIC_DEATH = ['Эфир прерван. Надя, не теряй РЕШИМОСТИ!', 'Ты не можешь сдаться. Ещё есть что сказать зрителям!', 'Падение номер {n}. Кто считает? Все считают.', 'Это просто дубль. Настоящий кадр впереди.', 'Помни: пицца лечит. Почти всё.'];
const gameOverSystem = {
    timer: 0, shards: [], choiceIndex: 0, quip: '', sub: '',
    trigger(sx, sy, enemy) {
        gameState.mode = 'GAMEOVER'; this.timer = 0; this.choiceIndex = 0; audio.playShatter();
        gameState.stats.deaths++; gameState.stats.lastDeathBy = enemy;
        const n = gameState.stats.deaths;
        const arr = DEATH_QUIPS[enemy] || DEATH_QUIPS.puzzles;
        this.quip = arr[(n - 1) % arr.length];
        this.sub = pick(GENERIC_DEATH, 'gd').replace('{n}', n);
        if (n === 1) this.sub = 'Эфир прерван. Надя, не теряй РЕШИМОСТИ!';
        if (n === 5) this.sub = 'Пять смертей. Вы официально сериал.';
        if (n >= 10 && n % 10 === 0) this.sub = n + ' смертей! Mr. Puzzles предлагает вам почётную табличку.';
        this.shards = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.3, sp = 35 + Math.random() * 45; return { x: sx, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 35 }; });
    },
    update(dt) {
        this.timer += dt;
        this.shards.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 95 * dt; });
        if (this.timer > 1.2) {
            if (justPressed['ArrowUp'] || justPressed['KeyW'] || justPressed['ArrowDown'] || justPressed['KeyS']) { this.choiceIndex ^= 1; audio.playMenuMove(); }
            else if (isConfirm()) {
                audio.playMenuConfirm();
                gameState.hp = gameState.maxHp;
                if (this.choiceIndex === 0 && gameState.lastSave) {
                    const save = gameState.lastSave, d = gameState.stats.deaths;
                    applySnapshot(save); gameState.stats.deaths = d;
                    switchRoom(save.room, save.x, save.y, true);
                } else {
                    resetProgress(); switchRoom('hall', 230, 176, true);
                    if (this.choiceIndex === 1) cutsceneSystem.startIntro();
                }
                gameState.mode = gameState.mode === 'GAMEOVER' ? 'OVERWORLD' : gameState.mode;
            }
        }
    },
    draw() {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
        ctx.fillStyle = '#ff2a2a'; this.shards.forEach(s => ctx.fillRect(Math.round(s.x), Math.round(s.y), 4, 4));
        ctx.textAlign = 'center';
        if (this.timer > 0.6) {
            ctx.font = '24px "Press Start 2P", monospace'; ctx.fillStyle = '#fff'; ctx.fillText('GAME OVER', 240, 86);
            ctx.font = '18px "VT323", monospace'; ctx.fillStyle = '#ff0'; ctx.fillText(this.sub, 240, 124);
            ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#9ad0ff'; ctx.fillText(this.quip, 240, 148);
        }
        ctx.textAlign = 'left';
        if (this.timer > 1.2) {
            const loc = gameState.lastSave ? ROOM_NAMES[gameState.lastSave.room] : 'нет сохранения';
            const opts = [gameState.lastSave ? `Загрузить с сохранения (${loc})` : 'Начать с начала', 'Начать сначала'];
            ctx.font = '17px "VT323", monospace';
            opts.forEach((o, i) => {
                const oy = 190 + i * 24;
                hit(100, oy - 13, 290, 20, 'go' + i, () => { this.choiceIndex = i; }, () => { this.choiceIndex = i; clickZ(); });
                if (this.choiceIndex === i) { drawPixelHeart(112, oy - 8, 8); ctx.fillStyle = '#ff0'; } else ctx.fillStyle = '#fff';
                ctx.fillText(o, 128, oy);
            });
        }
    }
};
