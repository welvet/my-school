// All game content lives here: change prices, names and tasks without touching the rules.
export const ROOMS = {
  class:   { name: 'Класс', icon: '🏫', min: [4, 4], color: '#f6cf8b', need: { board: 1, tdesk: 1, desk: 4 }, auto: { board: 1, tdesk: 1, desk: 8, shelf: 1, plant: 1 }, about: 'Тут учатся дети' },
  wc:      { name: 'Туалет', icon: '🚽', min: [2, 2], color: '#a9dcf2', need: { toilet: 1, sink: 1 }, auto: { toilet: 2, sink: 1 }, about: 'Он нужен всем' },
  canteen: { name: 'Столовая', icon: '🍽️', min: [4, 4], color: '#ffc6a5', need: { table: 2 }, auto: { table: 6, plant: 1 }, about: 'Тут дети обедают' },
  dish:    { name: 'Маленькая кухня', icon: '🧼', min: [2, 3], color: '#cfe3ea', need: { counter: 1, sink: 1 }, auto: { counter: 1, sink: 1 }, about: 'Еду привозят готовой, тут моют посуду' },
  kitchen: { name: 'Большая кухня', icon: '🍳', min: [3, 4], color: '#d9ecd0', need: { stove: 1, fridge: 1, sink: 1 }, auto: { stove: 1, fridge: 1, sink: 1, counter: 1 }, about: 'Повар готовит сам, так дешевле' },
  staff:   { name: 'Учительская', icon: '☕', min: [3, 3], color: '#d9c2ec', need: { sofa: 1 }, auto: { sofa: 1, shelf: 1, plant: 1 }, about: 'Тут учителя отдыхают' },
  gym:     { name: 'Спортзал', icon: '🏀', min: [5, 6], color: '#f0a765', need: { hoop: 1, mat: 2 }, auto: { hoop: 1, mat: 3 }, about: 'Для физкультуры, нужен с 5 класса' },
  music:   { name: 'Музыка', icon: '🎵', min: [4, 4], color: '#f3b5d0', need: { piano: 1, chair: 4 }, auto: { piano: 1, chair: 8, plant: 1 }, about: 'Для музыки, нужна с 5 класса' },
  work:    { name: 'Мастерская', icon: '🔨', min: [4, 4], color: '#cdb79c', need: { bench: 4 }, auto: { bench: 8, shelf: 1 }, about: 'Дерево и металл, с 5 класса' },
  stairs:  { name: 'Лестница', icon: '🪜', min: [2, 3], color: '#c9ced6', need: {}, auto: {}, about: 'Чтобы строить второй этаж', fixed: true },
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
  counter: { name: 'Стол для еды', cost: 40, w: 1, d: 1, rooms: ['dish', 'kitchen'], wall: 1 },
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
  truck:    { name: 'Парковка грузовика', cost: 200, w: 4, d: 4, road: 1 },
  cars:     { name: 'Парковка машин', cost: 250, w: 8, d: 4, road: 1 },
  tree:     { name: 'Дерево', cost: 20, w: 1, d: 1, solid: 1, decor: 1 },
  flowers:  { name: 'Клумба', cost: 10, w: 1, d: 1, decor: 1, solid: 1 },
  seat:     { name: 'Скамейка', cost: 25, w: 2, d: 1, solid: 1, decor: 1 },
  obin:     { name: 'Урна', cost: 15, w: 1, d: 1, solid: 1 },
  fountain: { name: 'Фонтан', cost: 400, w: 3, d: 3, solid: 1, decor: 1 },
  path:     { name: 'Дорожка', cost: 2, w: 1, d: 1, paint: 1 },
};
export const PRICE = { floor: 5, wall: 5, door: 50, room: 8, stairs: 150 };
export const SUBJ = {
  math:  { name: 'Математика', icon: '➕', color: '#4f8df0', fx: ['➕', '✖️', '🔢'] },
  read:  { name: 'Чтение', icon: '📖', color: '#e2574c', fx: ['📖', '🔤', '✏️'] },
  nature:{ name: 'Природа', icon: '🌱', color: '#3fa65a', fx: ['🌱', '🦋', '🌍'] },
  art:   { name: 'Рисование', icon: '🎨', color: '#f08a24', fx: ['🎨', '🖍️', '🖌️'] },
  eng:   { name: 'Английский', icon: '💬', color: '#8a63d2', fx: ['👋', '💬', '🔤'] },
  music: { name: 'Музыка', icon: '🎵', color: '#dd5a98', fx: ['🎵', '🎶'], room: 'music', prop: 'chair' },
  sport: { name: 'Физкультура', icon: '⚽', color: '#17a2a2', fx: ['💪', '🏀'], room: 'gym' },
  work:  { name: 'Труд', icon: '🔨', color: '#91663f', fx: ['🔨', '🔩', '🪵'], room: 'work', prop: 'bench', min: 5 },
};
export const ACT = {
  lunch: { name: 'Обед', icon: '🍲', color: '#f2b632' },
  play:  { name: 'Игры', icon: '🛝', color: '#6cc04a' },
  free:  { name: 'Отдых', icon: '😌', color: '#9aa7b5' },
};
export const FOOD = {
  soup:  { name: 'Суп', icon: '🍲', cost: 4, joy: 4, smart: 2 },
  pasta: { name: 'Макароны', icon: '🍝', cost: 6, joy: 8, smart: 0 },
  fish:  { name: 'Рыба и овощи', icon: '🐟', cost: 8, joy: 5, smart: 5 },
  pizza: { name: 'Пицца', icon: '🍕', cost: 11, joy: 14, smart: 0 },
};
export const WORKERS = {
  washer:  { name: 'Мойщик посуды', icon: '🧼', pay: 40, about: 'Для маленькой кухни' },
  cook:    { name: 'Повар', icon: '👨‍🍳', pay: 70, about: 'Для большой кухни' },
  cleaner: { name: 'Уборщик', icon: '🧹', pay: 40, about: 'Собирает мусор' },
};
const n = (s, pred) => s.classes.filter(pred || (() => true)).length;
const has = (c, b) => [c ? 1 : 0, 1, b];
// check(s, L) returns [done, wanted]. unlock happens when the task appears.
// point: which buttons blink, so a child sees where to click.
export const TASKS = [
  { text: 'Нарисуй пол школы: зажми мышку и тяни', check: (s, L) => [L.cells(0), 60], pay: 100, unlock: ['c:build', 'floor'], point: ['build', 'floor'] },
  { text: 'Подними стены: нажми на каждую сторону', check: (s, L) => [L.wallsDone(0) ? 1 : 0, 1], pay: 100, unlock: ['wall'], point: ['build', 'wall'] },
  { text: 'Поставь входную дверь', check: s => has(s.doors.length), pay: 100, unlock: ['door'], point: ['build', 'door'] },
  { text: 'Построй внутри первый класс', check: (s, L) => has(L.count('class')), pay: 100, unlock: ['c:rooms', 'class'], point: ['rooms', 'class'] },
  { text: 'Поставь в класс доску, стол учителя и 4 парты', check: (s, L) => has(L.ready('class')), pay: 200, unlock: ['c:items', 'desk', 'board', 'tdesk', 'shelf', 'plant'], point: ['items', 'desk'] },
  { text: 'Найми двух учителей', check: s => [s.teachers.length, 2], pay: 200, unlock: ['c:people'], point: ['people'] },
  { text: 'Нажми на класс в школе и открой 1А', check: s => [n(s), 1], pay: 200, unlock: ['open'] },
  { text: 'Составь расписание: 3 урока и 1 раз игры', check: s => [Math.max(0, ...s.classes.map(c => Math.min(3, c.plan.filter(p => p?.k === 'lesson').length) + (c.plan.some(p => p?.k === 'play') ? 1 : 0))), 4], pay: 200, unlock: ['c:plan'], point: ['plan'] },
  { text: 'Нажми «Начать день» и смотри, как учатся дети', check: s => [Math.min(1, s.day - 1), 1], pay: 300, unlock: ['day'], point: ['day'] },
  { text: 'Построй на улице площадку: 2 игры', check: (s, L) => [L.outs(o => ['sandbox', 'swing', 'slide', 'carousel'].includes(o.t)), 2], pay: 300, unlock: ['c:out', 'sandbox', 'swing', 'slide', 'tree', 'flowers', 'path'], point: ['out', 'swing'] },
  { text: 'Построй остановку для школьного автобуса', check: (s, L) => [L.outs(o => o.t === 'busstop'), 1], pay: 300, unlock: ['busstop', 'seat'], point: ['out', 'busstop'] },
  { text: 'Построй туалет и поставь туда всё нужное', check: (s, L) => has(L.ready('wc')), pay: 300, unlock: ['wc', 'toilet', 'sink'], point: ['rooms', 'wc'] },
  { text: 'Открой ещё один класс. Теперь можно и второй!', check: s => [n(s), 2], pay: 500, unlock: ['g2'], point: ['rooms', 'class'] },
  { text: 'Для еды нужен грузовик. Построй ему парковку', check: (s, L) => [L.outs(o => o.t === 'truck'), 1], pay: 300, unlock: ['truck'], point: ['out', 'truck'] },
  { text: 'Построй столовую и маленькую кухню, найми мойщика', check: (s, L) => [(L.ready('canteen') ? 1 : 0) + (L.ready('dish') || L.ready('kitchen') ? 1 : 0) + (s.workers.some(w => w.role !== 'cleaner') ? 1 : 0), 3], pay: 600, unlock: ['canteen', 'dish', 'table', 'counter', 'washer'], point: ['rooms', 'canteen'] },
  { text: 'Найми уборщика и поставь урну', skip: s => s.opts.litter === 'none', check: (s, L) => [(s.workers.some(w => w.role === 'cleaner') ? 1 : 0) + (L.outs(o => o.t === 'obin') + s.items.filter(i => i.t === 'bin').length ? 1 : 0), 2], pay: 300, unlock: ['cleaner', 'bin', 'obin'], point: ['people'] },
  { text: 'Государство просит: средняя оценка 4 или выше', check: (s, L) => [L.avgMark() >= 4 ? 1 : 0, 1], pay: 500, unlock: ['g3', 'carousel'], point: ['plan'] },
  { text: 'Построй лестницу на второй этаж', check: s => has(s.stairs), pay: 300, unlock: ['stairs'], point: ['build', 'stairs'] },
  { text: 'Нажми справа на этаж 2 и построй там пол и стены', check: (s, L) => has(L.cells(1) > 20 && L.wallsDone(1)), pay: 700, unlock: [], point: ['build', 'floor'] },
  { text: 'Пусть в школе будет 3 класса', check: s => [n(s), 3], pay: 600, unlock: ['g4', 'fountain'], point: ['rooms', 'class'] },
  { text: 'Сделай учительскую и парковку для машин', check: (s, L) => [(L.ready('staff') ? 1 : 0) + (L.outs(o => o.t === 'cars') ? 1 : 0), 2], pay: 500, unlock: ['staff', 'sofa', 'cars'], point: ['rooms', 'staff'] },
  { text: 'Построй спортзал: скоро придёт пятый класс', check: (s, L) => has(L.ready('gym')), pay: 700, unlock: ['gym', 'hoop', 'mat'], point: ['rooms', 'gym'] },
  { text: 'Открой пятый класс', check: s => [n(s, c => c.grade >= 5), 1], pay: 800, unlock: ['g5'], point: ['rooms', 'class'] },
  { text: 'Построй большую кухню и найми повара', check: (s, L) => [(L.ready('kitchen') ? 1 : 0) + (s.workers.some(w => w.role === 'cook') ? 1 : 0), 2], pay: 700, unlock: ['kitchen', 'stove', 'fridge', 'cook'], point: ['rooms', 'kitchen'] },
  { text: 'Построй кабинет музыки', check: (s, L) => has(L.ready('music')), pay: 700, unlock: ['music', 'piano', 'chair', 'g6'], point: ['rooms', 'music'] },
  { text: 'Построй мастерскую для уроков труда', check: (s, L) => has(L.ready('work')), pay: 700, unlock: ['work', 'bench', 'g7'], point: ['rooms', 'work'] },
  { text: 'Построй стадион!', check: (s, L) => [L.outs(o => o.t === 'stadium'), 1], pay: 1000, unlock: ['stadium'], point: ['out', 'stadium'] },
  { text: 'Пусть в школе учится 50 детей', check: (s, L) => [L.kids(), 50], pay: 1500, unlock: ['g8'], point: ['rooms', 'class'] },
  { text: 'Открой девятый класс', check: s => [n(s, c => c.grade === 9), 1], pay: 1500, unlock: ['g9'], point: ['rooms', 'class'] },
  { text: 'Построй все 5 этажей', check: (s, L) => [[0, 1, 2, 3, 4].filter(f => L.cells(f) > 20 && L.wallsDone(f)).length, 5], pay: 3000, unlock: [], point: ['build', 'floor'] },
];
export const NAMES = {
  girl: ['Аня', 'Маша', 'Соня', 'Катя', 'Лиза', 'Даша', 'Вика', 'Оля', 'Мила', 'Ева', 'Полина', 'Алиса', 'Варя', 'Нина', 'Юля', 'Рита'],
  boy: ['Миша', 'Саша', 'Петя', 'Ваня', 'Лёша', 'Дима', 'Артём', 'Коля', 'Тимур', 'Максим', 'Егор', 'Лев', 'Марк', 'Илья', 'Паша', 'Рома'],
  woman: ['Анна', 'Елена', 'Мария', 'Ольга', 'Ирина', 'Татьяна', 'Вера', 'Нина', 'Светлана'],
  man: ['Иван', 'Пётр', 'Сергей', 'Андрей', 'Павел', 'Николай', 'Олег', 'Виктор'],
  pw: ['Петровна', 'Ивановна', 'Сергеевна', 'Андреевна', 'Павловна', 'Олеговна'],
  pm: ['Петрович', 'Иванович', 'Сергеевич', 'Андреевич', 'Павлович', 'Олегович'],
};
