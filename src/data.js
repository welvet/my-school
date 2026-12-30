// All game content lives here: change prices, names and tasks without touching the rules.
export const ROOMS = {
  class:   { name: 'Класс', icon: '🏫', min: [4, 4], color: '#f6cf8b', need: { board: 1, tdesk: 1, desk: 4 }, auto: { board: 1, tdesk: 1, desk: 8, shelf: 1, plant: 1 }, to: 'в класс', about: 'Тут учатся дети' },
  wc:      { name: 'Туалет', icon: '🚽', min: [2, 2], color: '#a9dcf2', need: { toilet: 1, sink: 1 }, auto: { toilet: 2, sink: 1 }, to: 'в туалет', about: 'Нужен всем' },
  canteen: { name: 'Столовая', icon: '🍽️', min: [4, 4], color: '#ffc6a5', need: { table: 2 }, auto: { table: 6, plant: 1 }, to: 'в столовую', about: 'Тут едят' },
  dish:    { name: 'Маленькая кухня', icon: '🧼', min: [2, 3], color: '#cfe3ea', need: { counter: 1, sink: 1 }, auto: { counter: 1, sink: 1 }, to: 'в маленькую кухню', about: 'Еду привозят. Тут моют посуду' },
  kitchen: { name: 'Большая кухня', icon: '🍳', min: [3, 4], color: '#d9ecd0', need: { stove: 1, fridge: 1, sink: 1 }, auto: { stove: 1, fridge: 1, sink: 1, counter: 1 }, to: 'в большую кухню', about: 'Повар готовит сам. Еда дешевле' },
  staff:   { name: 'Учительская', icon: '☕', min: [3, 3], color: '#d9c2ec', need: { sofa: 1 }, auto: { sofa: 1, shelf: 1, plant: 1 }, to: 'в учительскую', about: 'Тут учителя отдыхают' },
  gym:     { name: 'Спортзал', icon: '🏀', min: [5, 6], color: '#f0a765', need: { hoop: 1, mat: 2 }, auto: { hoop: 1, mat: 3 }, to: 'в спортзал', about: 'Для спорта, с 5 класса' },
  music:   { name: 'Музыка', icon: '🎵', min: [4, 4], color: '#f3b5d0', need: { piano: 1, chair: 4 }, auto: { piano: 1, chair: 8, plant: 1 }, to: 'в кабинет музыки', about: 'Для музыки, с 5 класса' },
  work:    { name: 'Мастерская', icon: '🔨', min: [4, 4], color: '#cdb79c', need: { bench: 4 }, auto: { bench: 8, shelf: 1 }, to: 'в мастерскую', about: 'Дерево и металл, с 5 класса' },
  stairs:  { name: 'Лестница', icon: '🪜', min: [2, 3], color: '#c9ced6', need: {}, auto: {}, about: 'Путь на второй этаж', fixed: true },
};
// w,d: size in cells. wall: stands at the back wall. any: may also stand in a corridor.
export const ITEMS = {
  desk:    { name: 'Парта', cost: 20, w: 1, d: 1, rooms: ['class'] },
  board:   { name: 'Доска', cost: 60, w: 2, d: 1, rooms: ['class'], wall: 1, thin: 1 },
  tdesk:   { name: 'Стол учителя', cost: 40, w: 1, d: 1, rooms: ['class'] },
  shelf:   { name: 'Шкаф', cost: 30, w: 1, d: 1, rooms: ['class', 'staff', 'work'], wall: 1, decor: 1 },
  plant:   { name: 'Цветок', cost: 15, w: 1, d: 1, any: 1, decor: 1 },
  bin:     { name: 'Урна', cost: 15, w: 1, d: 1, any: 1 },
  toilet:  { name: 'Унитаз', cost: 40, w: 1, d: 1, rooms: ['wc'], wall: 1 },
  sink:    { name: 'Раковина', cost: 30, w: 1, d: 1, rooms: ['wc', 'dish', 'kitchen'], wall: 1 },
  table:   { name: 'Обеденный стол', cost: 50, w: 2, d: 2, rooms: ['canteen'] },
  counter: { name: 'Кухонный стол', cost: 40, w: 1, d: 1, rooms: ['dish', 'kitchen'], wall: 1 },
  stove:   { name: 'Плита', cost: 120, w: 1, d: 1, rooms: ['kitchen'], wall: 1 },
  fridge:  { name: 'Холодильник', cost: 90, w: 1, d: 1, rooms: ['kitchen'], wall: 1 },
  sofa:    { name: 'Диван', cost: 60, w: 2, d: 1, rooms: ['staff'], wall: 1 },
  hoop:    { name: 'Кольцо', cost: 80, w: 1, d: 1, rooms: ['gym'], wall: 1 },
  mat:     { name: 'Мат', cost: 30, w: 1, d: 1, rooms: ['gym'], flat: 1 },
  piano:   { name: 'Пианино', cost: 200, w: 2, d: 1, rooms: ['music'], wall: 1 },
  chair:   { name: 'Стул', cost: 15, w: 1, d: 1, rooms: ['music'] },
  bench:   { name: 'Верстак', cost: 45, w: 1, d: 1, rooms: ['work'] },
};
// road: snaps to the road. play: how many children can play on it at once.
export const OUT = {
  sandbox:  { name: 'Песочница', cost: 80, w: 3, d: 3, play: 4 },
  swing:    { name: 'Качели', cost: 120, w: 3, d: 2, play: 2 },
  slide:    { name: 'Горка', cost: 150, w: 4, d: 2, play: 4 },
  carousel: { name: 'Карусель', cost: 200, w: 3, d: 3, play: 6 },
  stadium:  { name: 'Стадион', cost: 900, w: 13, d: 8, play: 14 },
  busstop:  { name: 'Остановка', cost: 200, w: 4, d: 2, road: 1 },
  truck:    { name: 'Для грузовика', cost: 200, w: 4, d: 4, road: 1 },
  cars:     { name: 'Для машин', cost: 250, w: 8, d: 4, road: 1 },
  tree:     { name: 'Дерево', cost: 20, w: 1, d: 1, solid: 1, decor: 1 },
  flowers:  { name: 'Клумба', cost: 10, w: 1, d: 1, decor: 1, solid: 1 },
  seat:     { name: 'Скамейка', cost: 25, w: 2, d: 1, solid: 1, decor: 1 },
  obin:     { name: 'Урна', cost: 15, w: 1, d: 1, solid: 1 },
  fountain: { name: 'Фонтан', cost: 400, w: 3, d: 3, solid: 1, decor: 1 },
  rink:     { name: 'Каток', cost: 1500, w: 8, d: 5, play: 8 },
  climb:    { name: 'Скалодром', cost: 1200, w: 4, d: 2, play: 4 },
  pond:     { name: 'Пруд', cost: 800, w: 4, d: 3, solid: 1, decor: 1 },
  moose:    { name: 'Статуя лося', cost: 2000, w: 2, d: 2, solid: 1, decor: 1 },
  path:     { name: 'Дорожка', cost: 2, w: 1, d: 1, paint: 1 },
};
export const PRICE = { floor: 5, wall: 5, door: 50, room: 8, stairs: 150 };
export const SUBJ = {
  math:  { name: 'Математика', icon: '➕', color: '#4f8df0', fx: ['➕', '✖️', '🔢'] },
  read:  { name: 'Шведский', icon: '📖', color: '#e2574c', fx: ['📖', '✏️', '🇸🇪'] },
  nature:{ name: 'Природа', icon: '🌱', color: '#3fa65a', fx: ['🌱', '🦋', '🌍'] },
  art:   { name: 'Рисование', icon: '🎨', color: '#f08a24', fx: ['🎨', '🖍️', '🖌️'] },
  eng:   { name: 'Английский', icon: '💬', color: '#8a63d2', fx: ['👋', '💬', '🔤'] },
  music: { name: 'Музыка', icon: '🎵', color: '#dd5a98', fx: ['🎵', '🎶'], room: 'music', prop: 'chair' },
  sport: { name: 'Спорт', icon: '⚽', color: '#17a2a2', fx: ['💪', '🏀'], room: 'gym' },
  work:  { name: 'Труд', icon: '🔨', color: '#91663f', fx: ['🔨', '🔩', '🪵'], room: 'work', prop: 'bench', min: 5 },
};
export const ACT = {
  lunch: { name: 'Обед', icon: '🍲', color: '#f2b632' },
  play:  { name: 'Игры', icon: '🛝', color: '#6cc04a' },
  free:  { name: 'Отдых', icon: '😌', color: '#9aa7b5' },
};
export const FOOD = {
  soup:  { name: 'Суп', icon: '🍲', cost: 4, joy: 4, smart: 2 },
  pasta: { name: 'Фрикадельки', icon: '🍝', cost: 6, joy: 8, smart: 0 },
  fish:  { name: 'Рыба', icon: '🐟', cost: 8, joy: 5, smart: 5 },
  pancake:{ name: 'Блинчики', icon: '🥞', cost: 10, joy: 11, smart: 0 },
  pizza: { name: 'Тако', icon: '🌮', cost: 12, joy: 14, smart: 0 },
};
export const WORKERS = {
  washer:  { name: 'Мойщик посуды', icon: '🧼', pay: 40, about: 'Для маленькой кухни' },
  cook:    { name: 'Повар', icon: '👨‍🍳', pay: 70, about: 'Для большой кухни' },
  cleaner: { name: 'Уборщик', icon: '🧹', pay: 40, about: 'Собирает мусор' },
};
const n = (s, pred) => s.classes.filter(pred || (() => true)).length;
const has = (c, b) => [c ? 1 : 0, 1, b];
const worker = (s, role) => s.workers.some(w => w.role === role) ? 1 : 0;
const lessonsAndPlay = c => Math.min(3, c.plan.filter(p => p?.k === 'lesson').length) + (c.plan.some(p => p?.k === 'play') ? 1 : 0);
// The shell may be undone after its reward: point at the first part that is missing.
const shell = then => (s, L) => !L.cells(0) ? ['build', 'floor'] : !L.wallsDone(0) ? ['build', 'wall'] : !s.doors.length ? ['build', 'door'] : then;
// start(s) runs when the task appears. point may be a function (s, L).
// check(s, L) returns [done, wanted]. unlock happens when the task appears.
// point: which buttons blink, so a child sees where to click. Text: at most 6 words.
export const TASKS = [
  { text: 'Нарисуй пол школы', check: (s, L) => [L.cells(0), 60], pay: 50, unlock: ['c:build', 'floor'], point: ['build', 'floor'] },
  { text: 'Подними все стены', check: (s, L) => has(L.wallsDone(0)), pay: 50, unlock: ['wall'], point: shell(['build', 'wall']) },
  { text: 'Поставь входную дверь', check: s => has(s.doors.length), pay: 50, unlock: ['door'], point: shell(['build', 'door']) },
  { text: 'Построй первый класс', check: (s, L) => has(L.count('class')), pay: 50, unlock: ['c:rooms', 'class'], point: shell(['rooms', 'class']) },
  { text: 'Поставь доску, стол и 4 парты', check: (s, L) => has(L.ready('class')), pay: 100, unlock: ['c:items', 'desk', 'board', 'tdesk', 'shelf', 'plant'], point: ['items', 'desk'] },
  { text: 'Найми двух учителей', check: s => [s.teachers.length, 2], pay: 100, unlock: ['c:people'], point: ['people'] },
  { text: 'Нажми на класс. Открой 1A', check: s => [n(s), 1], pay: 100, unlock: ['open'] },
  { text: 'План: 3 урока и игры', check: s => [Math.max(0, ...s.classes.map(lessonsAndPlay)), 4], pay: 100, unlock: ['c:plan'], point: ['plan'] },
  { text: 'Начни первый день', check: s => has(s.day > 1 || s.min != null), pay: 150, unlock: ['day', 'bin', 'cleaner'], point: ['day'] },
  { text: 'Поставь 2 игры во дворе', check: (s, L) => [L.outs(o => ['sandbox', 'swing', 'slide', 'carousel'].includes(o.t)), 2], pay: 150, unlock: ['c:out', 'sandbox', 'swing', 'slide', 'tree', 'flowers', 'path', 'obin'], point: ['out', 'swing'] },
  { text: 'Найми уборщика и поставь урну', skip: s => s.opts.litter === 'none', check: (s, L) => [worker(s, 'cleaner') + (L.outs(o => o.t === 'obin') + s.items.filter(i => i.t === 'bin').length ? 1 : 0), 2], pay: 150, unlock: [], point: s => worker(s, 'cleaner') ? ['out', 'obin'] : ['people', 'cleaner'] },
  { text: 'Построй остановку для автобуса', check: (s, L) => [L.outs(o => o.t === 'busstop'), 1], pay: 150, unlock: ['busstop', 'seat'], point: ['out', 'busstop'] },
  { text: 'Сделай туалет с раковиной', check: (s, L) => has(L.ready('wc')), pay: 150, unlock: ['wc', 'toilet', 'sink'], point: ['rooms', 'wc'] },
  { text: 'Открой ещё один класс', check: s => [n(s), 2], pay: 250, unlock: ['g2'], point: ['rooms', 'class'] },
  { text: 'Построй парковку для грузовика', check: (s, L) => [L.outs(o => o.t === 'truck'), 1], pay: 150, unlock: ['truck'], point: ['out', 'truck'] },
  { text: 'Столовая, маленькая кухня и мойщик', check: (s, L) => [(L.ready('canteen') ? 1 : 0) + (L.ready('dish') || L.ready('kitchen') ? 1 : 0) + (s.workers.some(w => w.role !== 'cleaner') ? 1 : 0), 3], pay: 300, unlock: ['canteen', 'dish', 'table', 'counter', 'washer'], point: ['rooms', 'canteen'] },
  { text: 'Коммуна просит: 5 звёзд за учёбу', check: (s, L) => [L.avgStars(), 5], pay: 250, unlock: ['g3', 'carousel'], point: ['plan'] },
  { text: 'Построй лестницу', check: s => has(s.stairs), pay: 150, unlock: ['stairs'], point: ['build', 'stairs'] },
  { text: 'Построй второй этаж', check: (s, L) => has(L.cells(1) > 20 && L.wallsDone(1)), pay: 300, unlock: [], point: ['build', 'floor'] },
  { text: 'Пусть будет 3 класса', check: s => [n(s), 3], pay: 300, unlock: ['g4', 'fountain'], point: ['rooms', 'class'] },
  { text: 'Построй учительскую и парковку машин', check: (s, L) => [(L.ready('staff') ? 1 : 0) + (L.outs(o => o.t === 'cars') ? 1 : 0), 2], pay: 250, unlock: ['staff', 'sofa', 'cars'], point: ['rooms', 'staff'] },
  { text: 'Коммуна просит: настроение 5 звёзд', check: (s, L) => [L.avgHappyStars(), 5], pay: 300, unlock: [], point: ['out'] },
  { text: 'Построй спортзал', check: (s, L) => has(L.ready('gym')), pay: 350, unlock: ['gym', 'hoop', 'mat'], point: ['rooms', 'gym'] },
  { text: 'Открой класс 5A', check: s => [Math.min(1, n(s, c => c.grade >= 5)), 1], pay: 400, unlock: ['g5'], point: ['rooms', 'class'] },
  { text: 'Большая кухня и повар', check: (s, L) => [(L.ready('kitchen') ? 1 : 0) + worker(s, 'cook'), 2], pay: 350, unlock: ['kitchen', 'stove', 'fridge', 'cook'], point: ['rooms', 'kitchen'] },
  { text: 'Коммуна просит: 2 чистых дня', start: s => { s.clean = 0; }, skip: s => s.opts.litter === 'none', check: s => [s.clean || 0, 2], pay: 300, unlock: [], point: ['people'] },
  { text: 'Построй кабинет музыки', check: (s, L) => has(L.ready('music')), pay: 350, unlock: ['music', 'piano', 'chair', 'g6'], point: ['rooms', 'music'] },
  { text: 'Построй мастерскую', check: (s, L) => has(L.ready('work')), pay: 350, unlock: ['work', 'bench', 'g7'], point: ['rooms', 'work'] },
  { text: 'Построй стадион', check: (s, L) => [L.outs(o => o.t === 'stadium'), 1], pay: 500, unlock: ['stadium'], point: ['out', 'stadium'] },
  { text: 'Пусть учатся 50 детей', check: (s, L) => [L.kids(), 50], pay: 600, unlock: ['g8', 'rink', 'climb', 'pond', 'moose'], point: ['rooms', 'class'] },
  { text: 'Коммуна просит: всем 4 звезды', check: (s, L) => [s.classes.filter(c => L.stars(c) >= 4).length, Math.max(1, s.classes.length)], pay: 500, unlock: [], point: (s, L) => L.advice().find(a => a.key === 'teachers' || a.key === 'lessons')?.point || ['plan'] },
  { text: 'Открой класс 9A', check: s => [n(s, c => c.grade === 9), 1], pay: 700, unlock: ['g9'], point: ['rooms', 'class'] },
  { text: 'Построй все 5 этажей', check: (s, L) => [[0, 1, 2, 3, 4].filter(f => L.cells(f) > 20 && L.wallsDone(f)).length, 5], pay: 2000, unlock: [], point: ['build', 'floor'] },
];
// Rare small choices. One choice is always free. money, happy and smart are added; no money field means free.
export const EVENTS = [
  { id: 'snow',   icon: '🌨️', text: 'Много снега!', choices: [{ icon: '⛄', text: 'Лепить', happy: 15, after: 'Во дворе снеговики' }, { icon: '📖', text: 'Учиться', smart: 6, after: 'В классах тепло' }] },
  { id: 'window', icon: '🪟', text: 'Мяч разбил окно', choices: [{ icon: '🔨', text: 'Чинить', money: -100, after: 'Окно как новое' }, { icon: '📦', text: 'Картон', happy: -8, after: 'Немного дует' }] },
  { id: 'buns',   icon: '🧁', text: 'Класс испёк булочки', choices: [{ icon: '🪙', text: 'Продать', money: 200, after: 'Родители всё купили' }, { icon: '😋', text: 'Съесть', happy: 12, after: 'Осталось 0 булочек' }] },
  { id: 'dog',    icon: '🐕', text: 'В школу пришла собака', choices: [{ icon: '🎾', text: 'Играть', happy: 14, smart: -3, after: 'Собака съела тетрадь' }, { icon: '🏠', text: 'Домой', money: 100, after: 'Хозяин сказал спасибо' }] },
  { id: 'moose',  icon: '🫎', text: 'Во дворе лось', choices: [{ icon: '👀', text: 'Смотреть', happy: 12, after: 'Лось смотрел в ответ' }, { icon: '✏️', text: 'Рисовать', smart: 6, after: 'Все нарисовали рога' }] },
  { id: 'lucia',  icon: '🕯️', text: 'Скоро праздник Люсия', choices: [{ icon: '🎶', text: 'Праздник', money: -150, happy: 20, after: 'Дети пели со свечами' }, { icon: '📖', text: 'Уроки', smart: 4, after: 'Песню спели тихо' }] },
];
export const NAMES = {
  girl: ['Эльса', 'Альва', 'Майя', 'Вильма', 'Сага', 'Астрид', 'Фрейя', 'Алиса', 'Ингрид', 'Стина', 'Лейла', 'Нора', 'Эбба', 'Тува', 'Амина', 'Лив', 'Сельма', 'Юлия'],
  boy: ['Хуго', 'Нильс', 'Омар', 'Лиам', 'Вильям', 'Оскар', 'Аксель', 'Лео', 'Эмиль', 'Альфред', 'Адам', 'Эллиот', 'Тео', 'Али', 'Арвид', 'Густав', 'Мельвин', 'Сикстен'],
  woman: ['Анна', 'Карин', 'Малин', 'Йенни', 'Сара', 'Линда', 'Эва', 'Хелена', 'Ханна', 'Самира', 'Улла', 'Марта'],
  man: ['Эрик', 'Андерс', 'Юхан', 'Магнус', 'Ларс', 'Хассан', 'Петер', 'Бьёрн', 'Матс', 'Стефан', 'Даниэль', 'Хенрик'],
};
