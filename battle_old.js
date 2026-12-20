
// ----------------------------------------------------------------------------
// 11. БОИ: Puzzles / WPNZ / дуэт / Шеф Гриль / DJ Баг / Клэпер
// ----------------------------------------------------------------------------
const STATIC_COLORS = ['#ff5ca8', '#42e8ff', '#ffff00', '#52ff8c', '#b48cff'];
const FIRE_COLORS = ['#ff6a00', '#ffb02a', '#ffe36a', '#ff3b1a'];

const ENEMIES = {
    puzzles: {
        name: 'Mr. Puzzles', portraits: ['puzzles'], maxHp: 25, kind: 'puzzles',
        intro: '* Mr. Puzzles включил софиты. Эфир пошёл!',
        ready: '* Экран Puzzles мерцает довольными цветами. Он готов закончить шоу.',
        flavor: ['* Puzzles нервно переключает каналы у себя на голове.', '* На экране Puzzles мелькает надпись «ПРЯМОЙ ЭФИР».', '* Puzzles поправляет бабочку. Бабочка обиженно молчит.',
            '* В студии гудит свет. Это либо софиты, либо судьба.', '* Puzzles шепчет: «Только не мигай на камеру».'],
        hit: ['* Puzzles вскрикивает: «ЭТО НЕ ПО СЦЕНАРИЮ!»', '* Экран Puzzles на секунду идёт полосами.', '* «РЕЙТИНГ!» — стонет Puzzles.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* Mr. Puzzles — АТК 5, ЗАЩ: экран. Обожает, когда его замечают.', '* Puzzles всё ещё АТК 5. Рейтинг не изменился.', '* Вы оцениваете Puzzles в третий раз. Он начинает подозревать, что вы — критик.'] },
            { label: 'Поаплодировать', good: true, texts: ['* Вы зааплодировали. Экран Puzzles вспыхнул довольными цветами!', '* Второй раз аплодисменты звучат искренне. Puzzles сияет.', '* Вы хлопаете снова. Puzzles кланяется. Бабочка кланяется тоже.'] },
            { label: 'Попросить автограф', good: true, texts: ['* Puzzles смущённо подписал вам салфетку. Похоже, о таком его давно не просили.', '* Второй автограф. Подпись уже с завитушкой и сердечком.', '* У вас уже целая коллекция. Puzzles предлагает открыть музей.'] },
            { label: 'Переключить канал', good: false, texts: ['* Вы изобразили нажатие на пульт. Puzzles возмущён: «ЭФИР НЕ СМЕТЬ ПЕРЕКЛЮЧАТЬ!»', '* Опять «щёлк». Puzzles хватается за экран: «ХВАТИТ! Я ТАК ПОТЕРЯЮ ЗРИТЕЛЕЙ!»', '* Вы жмёте воображаемую кнопку. Puzzles уже просто рыдает рекламой.'] }
        ],
        early: ['* Puzzles ещё не готов принять пощаду! Попробуйте ДЕЙСТВИЕ.', '* Puzzles упрямо мотает головой: «Эфир не заканчивается!»', '* Эфир ещё не кончился. Попробуйте поаплодировать, например.']
    },
    wpnz: {
        name: 'WPNZ', portraits: ['wpnz'], maxHp: 35, kind: 'wpnz',
        intro: '* WPNZ щёлкнул затвором. Рация на его поясе потрескивает.',
        ready: '* WPNZ опустил оружие. Кажется, его можно пощадить.',
        flavor: ['* Рация WPNZ шипит: «…приём?..» Никто не отвечает.', '* WPNZ перезаряжает что-то громкое.', '* WPNZ молча смотрит. Это его самый громкий аргумент.',
            '* Из рации едва слышно: «…WPNZ… вернись…» Он делает вид, что ничего не слышал.', '* WPNZ поправляет куртку. Синие полоски на рукавах блестят.'],
        hit: ['* WPNZ крякает и отступает на шаг.', '* «Неплохо», — хрипит WPNZ.', '* WPNZ потирает плечо. Металлическое плечо звенит.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* WPNZ — киборг-наёмник. АТК 8, ЗАЩ 4. Выглядит уставшим.', '* WPNZ всё ещё АТК 8. Уставшим он выглядит ещё сильнее.', '* Вы оцениваете WPNZ снова. Он закатывает глаза. Металлические глаза закатываются со скрипом.'] },
            { label: 'Предложить передохнуть', good: true, texts: ['* WPNZ неловко замер. Давно никто не предлагал ему просто посидеть.', '* Второе предложение отдохнуть. WPNZ почти сел. Почти.', '* «Скамейка рядом», — тихо замечаете вы. WPNZ смотрит на скамейку слишком долго.'] },
            { label: 'Похвалить куртку', good: true, texts: ['* «Классная куртка!» — WPNZ коротко кашлянул. Ему явно приятно.', '* «Правда, очень стильные полоски». WPNZ тихо: «…знаю».', '* Вы хвалите куртку в третий раз. WPNZ делает вид, что ему всё равно, но краснеет железом.'] },
            { label: 'Позвать по рации', good: false, texts: ['* Из рации донеслось только шипение: «...Puzzles?..» WPNZ напрягся.', '* Вы снова вызываете по рации. WPNZ мрачно: «Там никого нет. Давно».', '* Рация молчит. WPNZ тоже. Неловкая тишина.'] }
        ],
        early: ['* WPNZ ещё не готов принять пощаду! Попробуйте ДЕЙСТВИЕ.', '* WPNZ качает головой. Пока рано.', '* WPNZ: «Не торопись. Сначала поговори со мной нормально».']
    },
    duo: {
        name: 'Puzzles и WPNZ', portraits: ['puzzles', 'wpnz'], maxHp: 45, kind: 'duo',
        intro: '* Puzzles и WPNZ встали плечом к плечу... ну, почти.',
        ready: '* Puzzles и WPNZ переглянулись и опустили руки. Они готовы остановиться.',
        flavor: ['* Puzzles и WPNZ спорят, кто будет целиться первым.', '* WPNZ тихо: «Не мешай». Puzzles: «Это МОЁ шоу!»', '* Puzzles и WPNZ синхронно моргают. Получилось случайно.',
            '* Рация WPNZ пищит. Puzzles делает вид, что это не он.'],
        hit: ['* Puzzles и WPNZ одновременно вздрагивают.', '* «Ай!» — «Не ай, а эфир!»', '* Дуэт теряет ритм, но не достоинство.'],
        acts: [
            { label: 'Оценить', good: false, texts: ['* Puzzles и WPNZ — идеальный дуэт. Если бы не вечные споры.', '* Всё тот же дуэт. Спорят всё так же.', '* Вы оцениваете дуэт в третий раз. WPNZ: «Мы поняли».'] },
            { label: 'Предложить ужин вместе', good: true, texts: ['* Вы предложили всем сесть за стол. Puzzles и WPNZ переглянулись.', '* «Стол накрыт, а вы стоите», — напомнили вы. WPNZ почти кивнул.', '* Вы снова про ужин. Puzzles уже придумывает меню.'] },
            { label: 'Напомнить, что они друзья', good: true, texts: ['* «Вы лучше друг друга знаете, чем думаете». Оба заметно сбавили обороты.', '* «Вы же вместе пережили много». Puzzles опустил микрофон.', '* Вы третий раз про дружбу. WPNZ шепчет: «…ладно. Она права».'] },
            { label: 'Поссорить их', good: false, texts: ['* Вы указали на их разногласия. Оба разозлились ещё сильнее. Так делать не стоило.', '* Вы снова подлили масла в огонь. Puzzles и WPNZ заговорили хором: «НЕ НАДО».', '* Вы продолжаете. Это уже не бой, а реалити-шоу.'] }
        ],
        early: ['* Они ещё не готовы остановиться! Попробуйте ДЕЙСТВИЕ.', '* Puzzles и WPNZ хором: «Ещё рано».', '* Дуэт упрямо качает головой. Эфир продолжается.']
    },
    chef: {
        name: 'Шеф Гриль', portraits: ['chef'], maxHp: 30, kind: 'chef',
        intro: '* Шеф Гриль раздул угли. Пахнет жареным. И не только едой.',
        ready: '* Шеф Гриль вытер лоб колпаком. Он готов отдать кнопку.',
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
        ready: '* DJ Баг опустил наушники. Он готов поделиться антенной.',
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
        name: 'Клэпер', portraits: ['claper'], maxHp: 40, kind: 'claper',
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

const battleSystem = {
    enemyType: 'puzzles', enemy: null, enemyHp: 25, enemyMaxHp: 25, phase: 'MENU', menuIndex: 0, subIndex: 0,
    actsDone: [], actUse: {}, mercyReady: false, statusText: '', dodgeTimer: 0, dodgeDuration: 7.5, spawnTimer: 0,
    waveCount: 0, invulnTimer: 0, earlyMercy: 0, fightCount: 0, turn: 0, hurtThisFight: 0,
    box: { x: 175, y: 112, w: 130, h: 98 }, soul: { x: 236, y: 156, size: 8, speed: 115 }, bullets: [],

    start(type) {
        audio.playEncounterStart();
        gameState.mode = 'BATTLE';
        this.enemyType = type; this.enemy = ENEMIES[type];
        this.enemyMaxHp = this.enemy.maxHp; this.enemyHp = this.enemyMaxHp;
        this.phase = 'MENU'; this.menuIndex = 0; this.subIndex = 0;
        this.actsDone = []; this.actUse = {}; this.mercyReady = false; this.earlyMercy = 0; this.fightCount = 0; this.turn = 0; this.hurtThisFight = 0;
        this.bullets = []; this.waveCount = 0; this.invulnTimer = 0;
        this.statusText = this.enemy.intro;
    },
    startDodge() {
        this.phase = 'DODGE'; this.dodgeTimer = 0; this.spawnTimer = 0.3; this.bullets = []; this.turn++;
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
        this.startDodge();
    },
    useItem() {
        const left = gameState.items.pizza || 0;
        if (left <= 0) {
            this.statusText = pick(['* В инвентаре нет еды. Остаётся только воображаемая.', '* Вы шарите по карманам. Только фантики и пара пикселей.', '* Пиццы нет. Желудок разочарован, но экран не видит.'], 'noitem');
            return;
        }
        gameState.items.pizza--; gameState.stats.pizzaEaten++;
        const full = gameState.hp >= gameState.maxHp;
        const heal = Math.min(12, gameState.maxHp - gameState.hp);
        gameState.hp += heal; audio.playPickup();
        const eaten = gameState.stats.pizzaEaten;
        this.statusText = full ? pick(['* HP и так полное, но пицца есть пицца. Вы съели кусок ради удовольствия.', '* Вы доели кусок на всякий случай. HP не изменилось, настроение выросло.'], 'pz1')
            : `* Вы съели кусок пиццы. HP +${heal}. ` + (eaten === 1 ? 'Вкус как у обычного кружочка — но с сыром.' : eaten === 3 ? 'Начинаете подозревать, что это самая надёжная еда в эфире.' : pick(['Вкусно.', 'Ещё тёплая.', 'Сыр тянется, как сюжет.'], 'pz2'));
        this.startDodge();
    },

    update(dt) {
        if (this.invulnTimer > 0) this.invulnTimer -= dt;
        if (this.phase === 'MENU') {
            if (justPressed['ArrowLeft'] || justPressed['KeyA']) { this.menuIndex = (this.menuIndex + 3) % 4; audio.playMenuMove(); }
            else if (justPressed['ArrowRight'] || justPressed['KeyD']) { this.menuIndex = (this.menuIndex + 1) % 4; audio.playMenuMove(); }
            else if (isConfirm()) {
                audio.playMenuConfirm();
                if (this.menuIndex === 0) this.doFight();
                else if (this.menuIndex === 1) { this.phase = 'SUBMENU'; this.subIndex = 0; }
                else if (this.menuIndex === 2) this.useItem();
                else this.doMercy();
            }
            return;
        }
        if (this.phase === 'SUBMENU') {
            const acts = this.enemy.acts;
            if (justPressed['ArrowUp'] || justPressed['KeyW']) { this.subIndex = (this.subIndex + acts.length - 1) % acts.length; audio.playMenuMove(); }
            else if (justPressed['ArrowDown'] || justPressed['KeyS']) { this.subIndex = (this.subIndex + 1) % acts.length; audio.playMenuMove(); }
            else if (isCancel()) this.phase = 'MENU';
            else if (isConfirm()) { audio.playMenuConfirm(); this.performAct(this.subIndex); }
            return;
        }
        this.updateDodge(dt);
    },
    doFight() {
        this.fightCount++;
        const dmg = 9 + Math.floor(Math.random() * 5);
        this.enemyHp = Math.max(0, this.enemyHp - dmg); audio.playHurt();
        if (this.enemyHp <= 0) { this.finishVictory(true); return; }
        const lowTxt = this.enemyHp < this.enemyMaxHp * 0.4 ? ' ' + pick(['Противник держится из последних сил.', 'Ему явно нехорошо.', 'Вы почти победили. Но сердце подсказывает, что есть вариант получше.'], 'low') : '';
        const first = this.fightCount === 1 ? ' ' + pick(this.enemy.hit, 'hit') : (this.fightCount === 3 ? ' ' + 'Вы бьёте уже в третий раз. Совесть тихо покашливает.' : ' ' + pick(this.enemy.hit, 'hit'));
        this.statusText = `* Вы нанесли ${dmg} ед. урона!` + first + lowTxt;
        this.startDodge();
    },
    doMercy() {
        if (this.mercyReady) { this.finishVictory(false); return; }
        const arr = this.enemy.early;
        this.statusText = arr[Math.min(this.earlyMercy, arr.length - 1)];
        this.earlyMercy++;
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
            } else { bl.x += bl.vx * dt; bl.y += bl.vy * dt; }
            const dang = bl.type !== 'beam' || bl.live_now;
            if (dang && this.invulnTimer <= 0 && s.x + 1 < bl.x + bl.w && s.x + s.size - 1 > bl.x && s.y + 1 < bl.y + bl.h && s.y + s.size - 1 > bl.y) {
                gameState.hp = Math.max(0, gameState.hp - 4); this.invulnTimer = 0.75; audio.playHurt(); this.hurtThisFight++;
                if (gameState.hp <= 0) { gameOverSystem.trigger(s.x, s.y, this.enemyType); return; }
            }
            if (bl.type !== 'beam' && (bl.x < 80 || bl.x > 400 || bl.y < 50 || bl.y > 250)) this.bullets.splice(i, 1);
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
        const push = (o) => this.bullets.push(o);
        if (kind === 'puzzles') {
            if (wave % 3 === 2) {
                for (let k = 0; k < 4; k++) push({ type: 'static', x: bx + 8 + Math.random() * (bw - 24), y: by - 10 - k * 6, w: 8, h: 8, vx: 0, vy: 92 + Math.random() * 24, color: STATIC_COLORS[(wave + k) % 5] });
                this.spawnTimer = 1.0;
            } else {
                const fromLeft = Math.random() < 0.5, gapY = by + 16 + Math.random() * (bh - 48), gapH = 30, sp = fromLeft ? 96 : -96, sx = fromLeft ? bx - 10 : bx + bw + 2, color = STATIC_COLORS[wave % 5];
                push({ type: 'bar', x: sx, y: by + 2, w: 7, h: Math.max(8, gapY - by - 2), vx: sp, vy: 0, color });
                push({ type: 'bar', x: sx, y: gapY + gapH, w: 7, h: Math.max(8, by + bh - 2 - (gapY + gapH)), vx: sp, vy: 0, color });
                this.spawnTimer = 1.05;
            }
        } else if (kind === 'wpnz') {
            for (let k = 0; k < 2; k++) {
                const side = Math.floor(Math.random() * 3); let sx, sy;
                if (side === 0) { sx = bx - 8; sy = by + 8 + Math.random() * (bh - 16); }
                else if (side === 1) { sx = bx + bw + 2; sy = by + 8 + Math.random() * (bh - 16); }
                else { sx = bx + 8 + Math.random() * (bw - 16); sy = by - 8; }
                const tx = this.soul.x + 4 + (Math.random() * 20 - 10), ty = this.soul.y + 4 + (Math.random() * 20 - 10);
                const dx = tx - sx, dy = ty - sy, len = Math.max(1, Math.hypot(dx, dy));
                push({ type: 'shot', x: sx, y: sy, w: 6, h: 6, vx: dx / len * 88, vy: dy / len * 88 });
            }
            this.spawnTimer = 0.85;
        } else if (kind === 'chef') {
            if (wave % 2 === 0) {
                for (let k = 0; k < 5; k++) push({ type: 'ember', x: bx + 6 + Math.random() * (bw - 18), y: by - 8 - k * 10, w: 6, h: 6, vx: (Math.random() - .5) * 24, vy: 70 + Math.random() * 40, color: FIRE_COLORS[k % 4] });
                this.spawnTimer = 1.0;
            } else {
                const gapX = bx + 10 + Math.random() * (bw - 56), gapW = 36;
                push({ type: 'bar', x: bx + 2, y: by - 8, w: Math.max(6, gapX - bx - 2), h: 8, vx: 0, vy: 74, color: '#ff6a00' });
                push({ type: 'bar', x: gapX + gapW, y: by - 8, w: Math.max(6, bx + bw - 2 - (gapX + gapW)), h: 8, vx: 0, vy: 74, color: '#ff6a00' });
                this.spawnTimer = 1.15;
            }
        } else if (kind === 'dj') {
            const cols = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, 3);
            cols.forEach(c => push({ type: 'beam', x: bx + 4 + c * 20, y: by + 2, w: 14, h: bh - 4, t: 0, warn: 0.7, live: 0.35, color: ['#ff3fa4', '#2fe8c0', '#8a4fe8'][c % 3] }));
            for (let k = 0; k < 2; k++) push({ type: 'static', x: bx - 8, y: by + 8 + Math.random() * (bh - 20), w: 7, h: 7, vx: 70, vy: 0, color: '#ffe94a' });
            this.spawnTimer = 1.5;
        } else if (kind === 'claper') {
            if (wave % 2 === 0) {
                const gy = by + 14 + Math.random() * (bh - 54), gh = 26;
                push({ type: 'beam', x: bx + 2, y: by + 2, w: bw - 4, h: Math.max(6, gy - by - 2), t: 0, warn: 0.75, live: 0.4, color: '#f2f2f2' });
                push({ type: 'beam', x: bx + 2, y: gy + gh, w: bw - 4, h: Math.max(6, by + bh - 2 - (gy + gh)), t: 0, warn: 0.75, live: 0.4, color: '#f2f2f2' });
            } else {
                const gx = bx + 14 + Math.random() * (bw - 54), gw = 28;
                push({ type: 'beam', x: bx + 2, y: by + 2, w: Math.max(6, gx - bx - 2), h: bh - 4, t: 0, warn: 0.75, live: 0.4, color: '#f2f2f2' });
                push({ type: 'beam', x: gx + gw, y: by + 2, w: Math.max(6, bx + bw - 2 - (gx + gw)), h: bh - 4, t: 0, warn: 0.75, live: 0.4, color: '#f2f2f2' });
            }
            for (let k = 0; k < 2; k++) push({ type: 'static', x: bx + 8 + Math.random() * (bw - 20), y: by - 8 - k * 14, w: 6, h: 8, vx: 0, vy: 80, color: '#ffe94a' });
            this.spawnTimer = 1.7;
        }
    },

    finishVictory(byFight) {
        audio.playVictory();
        gameState.stats[byFight ? 'fights' : 'mercies']++;
        const t = this.enemyType;
        const fightLine = (a, b) => (byFight ? a : b);
        if (t === 'puzzles') {
            setF('puzzlesDone');
            dialogueSystem.start(fightLine([
                L('puzzles', '* ВОТ ЭТО ТЕЛЕ-ЭКШН! ТВОЙ РЕЙТИНГ ЗАШКАЛИВАЕТ, НАДЯ! ПРОХОДИ НАПРАВО — WPNZ УЖЕ ЖДЁТ.', 'glitch')],
                [L('puzzles', '* ТЫ... ПОЩАДИЛА ВЕДУЩЕГО?! ТАКОЙ ПОВОРОТ СЮЖЕТА НЕ БЫЛ ЗАПЛАНИРОВАН! ПРОХОДИ НАПРАВО, НАДЯ.'),
                    L('puzzles', '* ЗРИТЕЛИ ПЛАЧУТ ОТ УМИЛЕНИЯ. ВИДИШЬ? ТЕЛЕФОН ЗВОНИТ НЕ ПЕРЕСТАЁТ.', 'glitch')]));
        } else if (t === 'wpnz') {
            setF('wpnzDone');
            dialogueSystem.start(fightLine([L('wpnz', '* ХОРОШИЙ БОЙ, НАДЯ. Я ОТСТУПАЮ. ПУТЬ В ОБЕДЕННЫЙ ЗАЛ ОТКРЫТ.')],
                [L('wpnz', '* ... ТЫ ПОЩАДИЛА МЕНЯ. ДАВНО ТАКОГО НЕ БЫЛО. ПРОХОДИ. ТАМ ВСЁ НЕ ОТРАВЛЕНО. ПОЧТИ.'),
                    L('nadya', '* Рада, что мы договорились.', 'happy')]));
        } else if (t === 'duo') {
            setF('duoDone');
            dialogueSystem.start([
                fightLine(L('wpnz', '* ... ВИЖУ, СИЛЫ У ТЕБЯ ХВАТАЕТ. НО Я БЫ ПРЕДПОЧЁЛ УЖИН.'), L('wpnz', '* НАДЯ. ТЫ ОСТАВИЛА НАМ ШАНС. ЭТО... НЕОЖИДАННО.')),
                L('puzzles', '* ВОТ ЭТО ФИНАЛ! Я ДАЖЕ НЕ ЗАПЛАНИРОВАЛ ТАКОЙ ТИТР. УЖИН — ДЛЯ ВСЕХ! WPNZ, СЯДЬ. И НЕ ЦЕЛЬСЯ В ГОСТЕЙ.', 'glitch'),
                L('wpnz', '* ... ЛАДНО.'),
                NAD('* Спасибо, что не стали злодеями хотя бы на один вечер!', 'happy'),
                L('puzzles', '* КСТАТИ. У НАС ПРОБЛЕМА. МОЙ {cyan}ПУЛЬТ ЭФИРА{/cyan} СЛОМАЛСЯ — ПОЭТОМУ Я НЕ МОГУ ПЕРЕКЛЮЧИТЬ ТЕБЯ ОБРАТНО НА КАНАЛ «ДОМ».', 'normal'),
                L('wpnz', '* ТРЕХ ДЕТАЛЕЙ НЕ ХВАТАЕТ: {yellow}КНОПКИ{/yellow}, {yellow}АНТЕННЫ{/yellow} И {yellow}БАТАРЕЕК{/yellow}. ВСЁ РАЗБРОСАНО ПО ЗАЛАМ СЕТКИ ВЕЩАНИЯ.'),
                L('puzzles', '* ПРОХОДИ ДАЛЬШЕ, В {cyan}ЗАЛ КАНАЛОВ{/cyan}. ТАМ ЖИВЁТ БУФЕР — ОН ПОКАЖЕТ ДОРОГУ. ПОТОМ — В ПУЛЬТОВУЮ, ЗА КУЛИСАМИ.', 'glitch'),
                NA('* {yellow}Новая цель:{/yellow} соберите 3 детали пульта (в HUD сверху). Восточная дверь открыта.')
            ]);
        } else if (t === 'chef') {
            setF('chefDone'); gameState.parts.button = true; audio.playPickup();
            dialogueSystem.start(fightLine([
                L('chef', '* Ладно, ладно! Хватит! Ты разделала меня как индейку! Держи свою кнопку.', 'alt'),
                NA('* Получено: {yellow}КНОПКА ПИТАНИЯ{/yellow}!')],
                [L('chef', '* Ты не тронула мою кухню... Ты даже не кинула в меня сковородкой. Держи кнопку, золотце.'),
                    L('chef', '* Только возвращайся, когда будешь голодная! Я приготовлю тебе макароны с сюрпризом.'),
                    NA('* Получено: {yellow}КНОПКА ПИТАНИЯ{/yellow}!')]));
        } else if (t === 'dj') {
            setF('djDone'); gameState.parts.antenna = true; audio.playPickup();
            dialogueSystem.start(fightLine([
                L('djbug', '* Ауч! Это был сильный бит! Бери антенну, ты заслужила.', 'alt'),
                NA('* Получено: {yellow}АНТЕННА{/yellow}!')],
                [L('djbug', '* Ты не сломала мой бит. Ты стала частью трека! Держи антенну, детка.'),
                    NA('* Получено: {yellow}АНТЕННА{/yellow}!')]));
        } else if (t === 'claper') {
            setF('clapperDone');
            dialogueSystem.start(fightLine([
                L('claper', '* СТОП! ЭТО НЕ ПО СЦЕНАРИЮ! ...но кадр был красивый. Проходи в пультовую, актриса.', 'alt'),
                NA('* Дверь в {cyan}Пультовую{/cyan} открыта.')],
                [L('claper', '* Ты... отказалась от драки в финальной сцене. Это же ПОЛНОЕ нарушение жанра! И мне нравится.'),
                    L('claper', '* Проходи. Пультовая за дверью. И... хороших тебе дублей.'),
                    NA('* Дверь в {cyan}Пультовую{/cyan} открыта.')]));
        }
    },

    drawBullet(b) {
        if (b.type === 'beam') {
            ctx.fillStyle = b.color;
            if (b.live_now) { ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(b.x) + 1, Math.round(b.y) + 1, Math.max(1, b.w - 2), 1); }
            else if (Math.floor(b.t * 14) % 2 === 0) {
                ctx.globalAlpha = 0.45; ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h); ctx.globalAlpha = 1;
                ctx.strokeStyle = b.color; ctx.lineWidth = 1; ctx.strokeRect(Math.round(b.x) + .5, Math.round(b.y) + .5, b.w - 1, b.h - 1);
            }
            return;
        }
        ctx.fillStyle = b.color || '#ffe44d';
        ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h);
        if (b.type === 'shot') { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(b.x) + 2, Math.round(b.y) + 2, 2, 2); }
    },

    draw() {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
        const ps = this.enemy.portraits;
        if (ps.length === 2) { drawPortrait(150, 16, 56, ps[0], 'normal'); drawPortrait(274, 16, 56, ps[1], 'normal'); }
        else drawPortrait(212, 16, 56, ps[0], this.invulnTimer > 0 ? 'alt' : 'normal');
        ctx.font = '14px "VT323", monospace'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
        ctx.fillText(this.enemy.name, 240, 94); ctx.textAlign = 'left';
        ctx.fillStyle = '#333'; ctx.fillRect(190, 98, 100, 6);
        ctx.fillStyle = '#00ff44'; ctx.fillRect(190, 98, Math.round(100 * (this.enemyHp / this.enemyMaxHp)), 6);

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
            if (this.phase === 'SUBMENU') {
                this.enemy.acts.forEach((act, i) => {
                    const ay = 134 + i * 16;
                    if (i === this.subIndex) { drawPixelHeart(48, ay - 8, 8); ctx.fillStyle = '#ff0'; } else ctx.fillStyle = '#fff';
                    ctx.fillText(act.label, 64, ay);
                });
            } else {
                ctx.fillStyle = '#fff';
                let line = '', ly = 134;
                for (const word of this.statusText.split(' ')) {
                    const test = line ? line + ' ' + word : word;
                    if (ctx.measureText(test).width > 392 && line) { ctx.fillText(line, 46, ly); line = word; ly += 16; } else line = test;
                }
                if (line) ctx.fillText(line, 46, ly);
            }
        }
        ctx.font = '16px "VT323", monospace'; ctx.fillStyle = '#fff'; ctx.fillText(`${gameState.name}   LV ${gameState.lv}`, 34, 222);
        ctx.fillStyle = '#ff0'; ctx.fillText('HP', 176, 222);
        ctx.fillStyle = '#ff2a2a'; ctx.fillRect(202, 211, 64, 12);
        ctx.fillStyle = '#ff0'; ctx.fillRect(202, 211, Math.round(64 * (gameState.hp / gameState.maxHp)), 12);
        ctx.fillStyle = '#fff'; ctx.fillText(`${gameState.hp} / ${gameState.maxHp}`, 276, 222);
        ctx.fillStyle = '#ffb02a'; ctx.fillText('x' + (gameState.items.pizza || 0), 398, 222);
        drawSpr('pizza_icon', 0, 416, 208);
        ['БИТВА', 'ДЕЙСТВИЕ', 'ВЕЩЬ', 'ПОЩАДА'].forEach((label, idx) => {
            const bx = 34 + idx * 106, by = 234, active = this.phase === 'MENU' && this.menuIndex === idx;
            ctx.strokeStyle = active ? '#ff0' : '#ff7b00'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, 94, 24);
            if (active) { drawPixelHeart(bx + 8, by + 8, 8); ctx.fillStyle = '#ff0'; } else ctx.fillStyle = (idx === 3 && this.mercyReady) ? '#ff0' : '#ff7b00';
            ctx.font = '14px "VT323", monospace'; ctx.fillText(label, bx + 20, by + 17);
        });
    }
};

// ----------------------------------------------------------------------------
// 12. GAME OVER (с репликами врага по числу падений)
// ----------------------------------------------------------------------------
const DEATH_QUIPS = {
    puzzles: ['Mr. Puzzles: «ВОТ ЭТО ДРАМА! ЗРИТЕЛИ В ВОСТОРГЕ!»', 'Mr. Puzzles: «ТЫ УЖЕ ВТОРОЙ РАЗ. ЭТО ТАКОЙ ЖАНР?»', 'Mr. Puzzles: «Я НАЧИНАЮ ПЕРЕЖИВАТЬ ЗА ТВОЙ РЕЙТИНГ».', 'Mr. Puzzles: «МОЖЕТ, ПОПРОБУЕШЬ ПОАПЛОДИРОВАТЬ?»'],
    wpnz: ['WPNZ: «...Извини».', 'WPNZ: «Я не хотел. Ладно, хотел. Но не так сильно».', 'WPNZ: «Попробуй не стоять на траектории. Подсказка».', 'WPNZ: «Ты упрямая. Мне нравится. Не говори никому».'],
    duo: ['Puzzles: «МЫ ПОБЕДИЛИ?!» WPNZ: «Похоже на то».', 'Puzzles: «ЭТО БЫЛА МОЯ ЗАСЛУГА!» WPNZ: «Нет».', 'WPNZ: «Двое против одной — нечестно. Но ты справишься».', 'Puzzles и WPNZ хором: «Просто предложи ужин».'],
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
        if (n === 5) this.sub = 'Пять падений. Вы официально сериал.';
        if (n >= 10 && n % 10 === 0) this.sub = n + ' падений! Mr. Puzzles предлагает вам почётную табличку.';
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
                    resetProgress(); switchRoom('studio', 96, 136, true);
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
                if (this.choiceIndex === i) { drawPixelHeart(112, oy - 8, 8); ctx.fillStyle = '#ff0'; } else ctx.fillStyle = '#fff';
                ctx.fillText(o, 128, oy);
            });
        }
    }
};
