import { THINGS } from './things/index.js';
// All game content lives here: change prices, names and tasks without touching the rules.
// seats: [thing, children per thing] makes it the home of a class. fklass is for grade 0 (förskoleklass: FA, FB), class for the others.
// good: the size a click without a pull gives. min: the smallest where everything needed fits, wherever the door is (tried in test/logic.test.js).
export const ROOMS = {
  class:   { name: 'Класс', icon: '🏫', min: [4, 4], good: [6, 5], color: '#f5d596', need: { board: 1, tdesk: 1, desk: 4 }, seats: ['desk', 1], to: 'в класс', about: 'Тут учатся дети' },
  fklass:  { name: 'Нулевой класс', icon: '🧸', min: [5, 6], good: [6, 7], color: '#c5e2cf', need: { ring: 1, lowtable: 2, toybox: 1 }, seats: ['lowtable', 4], to: 'в нулевой класс', about: 'Тут играют и учатся. Детям 6 лет' },
  wc:      { name: 'Туалет', icon: '🚽', min: [2, 2], good: [3, 3], color: '#a4d6ee', need: { toilet: 1, sink: 1 }, to: 'в туалет', about: 'Нужен всем' },
  canteen: { name: 'Столовая', icon: '🍽️', min: [5, 5], good: [5, 6], color: '#f5b6a3', need: { table: 2, basin: 1 }, to: 'в столовую', about: 'Тут едят' },
  dish:    { name: 'Маленькая кухня', icon: '🧼', min: [2, 3], good: [3, 4], color: '#cfe3e0', need: { counter: 1, sink: 1 }, to: 'в маленькую кухню', about: 'Еду привозят. Тут моют посуду' },
  kitchen: { name: 'Большая кухня', icon: '🍳', min: [3, 4], good: [4, 5], color: '#bfdfb8', need: { stove: 1, fridge: 1, sink: 1 }, to: 'в большую кухню', about: 'Повар готовит сам. Еда дешевле' },
  staff:   { name: 'Комната учителей', icon: '☕', min: [3, 3], good: [4, 4], color: '#d4c0e2', need: { sofa: 1 }, to: 'в комнату учителей', about: 'Тут учителя отдыхают' },
  gym:     { name: 'Спортзал', icon: '🏀', min: [5, 6], good: [6, 7], color: '#e8ba8d', need: { hoop: 1, mat: 2 }, to: 'в спортзал', about: 'Для спорта, с 5 класса' },
  music:   { name: 'Музыка', icon: '🎵', min: [4, 4], good: [5, 5], color: '#eebac9', need: { piano: 1, chair: 4 }, to: 'в кабинет музыки', about: 'Для музыки, с 5 класса' },
  work:    { name: 'Мастерская', icon: '🔨', min: [4, 4], good: [5, 5], color: '#cdb69c', need: { bench: 4 }, to: 'в мастерскую', about: 'Дерево и металл, с 5 класса' },
  rektor:  { name: 'Директор', icon: '👔', min: [3, 3], good: [4, 4], color: '#9fb5dd', need: { tdesk: 1, sofa: 1, plant: 1 }, to: 'в кабинет директора', about: 'Тут работает директор' },
  stairs:  { name: 'Лестница', icon: '🪜', min: [2, 3], good: [2, 3], color: '#d2d5e1', need: {}, about: 'Путь на второй этаж', fixed: true },
};
// w,d: size in cells before turning. back: stands with its back to a wall. hang: also covers that piece of the wall. max: per room.
// rooms left out: everywhere, the corridor too. Things from src/things are added below.
export const ITEMS = {
  desk:    { name: 'Парта', cost: 20, w: 1, d: 1, rooms: ['class'] },
  board:   { name: 'Доска', cost: 60, w: 2, d: 1, rooms: ['class', 'fklass'], back: 1, hang: 1, max: 1, thin: 1 },
  tdesk:   { name: 'Стол учителя', cost: 40, w: 1, d: 1, max: 1, rooms: ['class', 'rektor'] },
  shelf:   { name: 'Шкаф', cost: 30, w: 1, d: 1, rooms: ['class', 'staff', 'work', 'rektor', 'fklass'], back: 1, decor: 1 },
  plant:   { name: 'Цветок', cost: 15, w: 1, d: 1, decor: 1 },
  bin:     { name: 'Мусорка', cost: 15, w: 1, d: 1 },
  toilet:  { name: 'Унитаз', cost: 40, w: 1, d: 1, rooms: ['wc'], back: 1 },
  sink:    { name: 'Раковина', cost: 30, w: 1, d: 1, rooms: ['wc', 'dish', 'kitchen'], back: 1 },
  table:   { name: 'Обеденный стол', cost: 50, w: 2, d: 2, rooms: ['canteen'] },
  counter: { name: 'Кухонный стол', cost: 40, w: 1, d: 1, rooms: ['dish', 'kitchen'], back: 1 },
  stove:   { name: 'Плита', cost: 120, w: 1, d: 1, rooms: ['kitchen'], back: 1 },
  fridge:  { name: 'Холодильник', cost: 90, w: 1, d: 1, rooms: ['kitchen'], back: 1 },
  sofa:    { name: 'Диван', cost: 60, w: 2, d: 1, rooms: ['staff', 'rektor'], back: 1 },
  hoop:    { name: 'Кольцо', cost: 80, w: 1, d: 1, rooms: ['gym'], back: 1, hang: 1 },
  mat:     { name: 'Мат', cost: 30, w: 1, d: 1, rooms: ['gym'], flat: 1 },
  piano:   { name: 'Пианино', cost: 200, w: 2, d: 1, rooms: ['music'], back: 1 },
  chair:   { name: 'Стул', cost: 15, w: 1, d: 1, rooms: ['music'] },
  bench:   { name: 'Верстак', cost: 45, w: 1, d: 1, rooms: ['work'] },
};
// called: its name in a sentence, where the name on the card is not enough. road: snaps to the road. play: how many children can play on it at once.
export const OUT = {
  sandbox:  { name: 'Песочница', cost: 80, w: 3, d: 3, play: 4 },
  swing:    { name: 'Качели', cost: 120, w: 3, d: 2, play: 2 },
  slide:    { name: 'Горка', cost: 150, w: 4, d: 2, play: 4 },
  carousel: { name: 'Карусель', cost: 200, w: 3, d: 3, play: 6 },
  stadium:  { name: 'Стадион', cost: 900, w: 13, d: 8, play: 14 },
  busstop:  { name: 'Остановка', cost: 200, w: 4, d: 2, road: 1 },
  truck:    { name: 'Для грузовика', cost: 200, w: 4, d: 4, road: 1, called: 'Парковка' },
  cars:     { name: 'Для машин', cost: 250, w: 8, d: 4, road: 1, called: 'Парковка' },
  tree:     { name: 'Дерево', cost: 20, w: 1, d: 1, solid: 1, decor: 1 },
  flowers:  { name: 'Цветы', cost: 10, w: 1, d: 1, decor: 1, solid: 1 },
  seat:     { name: 'Скамейка', cost: 25, w: 2, d: 1, solid: 1, decor: 1 },
  obin:     { name: 'Мусорка', cost: 15, w: 1, d: 1, solid: 1 },
  rink:     { name: 'Каток', cost: 1500, w: 8, d: 5, play: 8 },
  climb:    { name: 'Скалодром', cost: 1200, w: 4, d: 2, play: 4 },
  pond:     { name: 'Пруд', cost: 800, w: 4, d: 3, solid: 1, decor: 1 },
  moose:    { name: 'Статуя лося', cost: 2000, w: 2, d: 2, solid: 1, decor: 1 },
  path:     { name: 'Дорожка', cost: 2, w: 1, d: 1, paint: 1 },
};
// One file per thing in src/things: they become ordinary ITEMS (place 'floor' or 'wall') and OUT (place 'yard').
for (const o of Object.values(ITEMS)) o.place = 'floor'; for (const o of Object.values(OUT)) o.place = 'yard';
// What a room needs is furniture, not decoration.
const NEEDED = new Set(Object.values(ROOMS).flatMap(r => Object.keys(r.need)));
/* Things of a festival or a guest. The only table of them: the file src/things/<key>.js brings the model and says the same name, cost, place, size and solid (test/seasons.test.js compares).
   Until that file is there the game leaves the thing out. feast: its season, guest: its guest ('all': the sign), main: the one big thing in the yard.
   They stand on no usual shelf. size as everywhere: [width, depth], on a wall [width]. solid: nobody walks through it. */
const F = (feast, name, place, size, cost, more) => ({ feast, name, place, size, cost, ...more }), Q = (guest, name, place = 'floor', size = [1, 1], more = { solid: true }) => ({ guest, name, place, size, cost: 0, max: 1, rooms: ['class', 'fklass'], ...more }), solid = true;
export const FESTIVE = {
  giantbun:     F('autumn', 'Большая булочка', 'yard', [3, 3], 60, { solid, main: 1 }),  // a cinnamon bun as high as a child
  bunstall:     F('autumn', 'Прилавок булочек', 'yard', [2, 1], 50, { solid }),
  funnypumpkin: F('autumn', 'Смешная тыква', 'yard', [1, 1], 20, { solid }),
  bunbasket:    F('autumn', 'Корзина булочек', 'floor', [1, 1], 30, { solid }),
  leafgarland:  F('autumn', 'Гирлянда листьев', 'wall', [2], 25),
  xmastree:     F('winter', 'Большая ёлка', 'yard', [3, 3], 60, { solid, main: 1 }),
  santa:        F('winter', 'Санта Клаус', 'yard', [1, 1], 50, { solid }),
  strawgoat:    F('winter', 'Соломенный козёл', 'yard', [2, 1], 40, { solid }),          // julbock, straw with red ribbons
  gingerhouse:  F('winter', 'Пряничный домик', 'floor', [1, 1], 40, { solid }),
  advent:       F('winter', 'Звезда', 'wall', [1], 25),                                  // adventsstjärna, a paper star that shines
  bigegg:       F('spring', 'Большое яйцо', 'yard', [2, 2], 60, { solid, main: 1 }),
  easterhare:   F('spring', 'Пасхальный заяц', 'yard', [1, 1], 40, { solid }),
  feathertwigs: F('spring', 'Пасхальные ветки', 'floor', [1, 1], 30, { solid }),
  chicks:       F('spring', 'Цыплята', 'floor', [1, 1], 30, { solid }),
  egggarland:   F('spring', 'Гирлянда яиц', 'wall', [2], 25),
  flowerarch:   F('summer', 'Цветочная арка', 'yard', [3, 1], 50),                       // one walks through it
  bigfrog:      F('summer', 'Большая лягушка', 'yard', [2, 2], 40, { solid }),
  berrycake:    F('summer', 'Клубничный торт', 'floor', [1, 1], 30, { solid }),
  flowergarland: F('summer', 'Гирлянда цветов', 'wall', [2], 25),
  sickbear:     Q('doctor', 'Мишка болеет'),                                             // a teddy in a little bed, to be made well
  firehose:     Q('firefighter', 'Пожарный шланг'),
  storychair:   Q('writer', 'Кресло сказок'),
  labtable:     Q('scientist', 'Стол опытов'),
  drumkit:      Q('musician', 'Барабаны'),
  puppybed:     Q('vet', 'Домик щенка'),
  foreststump:  Q('ranger', 'Лесной пень'),
  rocket:       Q('astronaut', 'Ракета'),
  welcome:      Q('all', 'Плакат гостю', 'wall', [2], {}),                               // the children's sign VÄLKOMMEN
};
// The year, 12 days a season: 1 to 10 school, 11 festival, 12 holidays. Guests come on days 2 to 7, from day 8 on one decorates. things: the main one first.
const feast = (id, name, icon, main) => ({ id, name, icon, main, things: [main, ...Object.keys(FESTIVE).filter(k => FESTIVE[k].feast === id && k !== main)] });
export const SEASON_DAYS = 12, FEAST_DAY = 11, DECORATE_FROM = 8, VISIT_DAYS = [2, 7], FEAST_GOAL = 5, FEAST_COINS = 200, VISIT_COINS = 60;
export const SEASONS = [
  { id: 'autumn', name: 'Осень', icon: '🍂', feast: feast('autumn', 'День булочек', '🧁', 'giantbun') },
  { id: 'winter', name: 'Зима', icon: '❄️', feast: feast('winter', 'Люсия и Рождество', '🎄', 'xmastree') },
  { id: 'spring', name: 'Весна', icon: '🌷', feast: feast('spring', 'Пасха', '🥚', 'bigegg') },
  { id: 'summer', name: 'Лето', icon: '☀️', feast: feast('summer', 'Мидсоммар', '🌼', 'maypole') }, // the maypole is an ordinary thing too, so it never goes into the box
];
// thing: what the class puts up for this guest, beside the sign. Who comes again begins with the first.
export const SIGN = 'welcome';
export const GUESTS = [
  { id: 'doctor', name: 'Врач', icon: '🩺', thing: 'sickbear' },
  { id: 'firefighter', name: 'Пожарный', icon: '🚒', thing: 'firehose' },
  { id: 'writer', name: 'Писатель', icon: '📚', thing: 'storychair' },
  { id: 'scientist', name: 'Учёный', icon: '🔬', thing: 'labtable' },
  { id: 'musician', name: 'Музыкант', icon: '🎸', thing: 'drumkit' },
  { id: 'vet', name: 'Ветеринар', icon: '🐶', thing: 'puppybed' },
  { id: 'ranger', name: 'Лесник', icon: '🌲', thing: 'foreststump' },
  { id: 'astronaut', name: 'Космонавт', icon: '🚀', thing: 'rocket' },
];
export function addThing(k, T) {
  const { name, cost, place, size, rooms, back, max, solid, unlock, use, through, outer } = T, D = { name, cost, place, w: size[0], d: size[1] || 1, thing: 1, ...(through || NEEDED.has(k) ? {} : { decor: 1 }) };
  for (const [q, v] of Object.entries({ rooms, back, max, unlock, use, through, outer })) if (v !== undefined && v !== false) D[q] = v;
  if (place === 'floor' && !solid) D.flat = 1; if (place === 'yard' && solid) D.solid = 1;
  const own = FESTIVE[k]; if (own) { for (const q of ['feast', 'guest', 'main']) if (own[q]) D[q] = own[q]; if (own.guest) { D.max = 1; D.rooms = own.rooms; delete D.decor; } }
  (place === 'yard' ? OUT : ITEMS)[k] = D;
}
for (const [k, T] of Object.entries(THINGS)) addThing(k, T);
// many: one wants several of them, so it stays in the hand after a click. Everything else leaves the hand.
for (const k of [...Object.values(ROOMS).flatMap(r => Object.keys(r.need).filter(t => r.need[t] > 1)), 'plant', 'window', 'poster', 'drawings', 'tree', 'flowers', 'path']) (ITEMS[k] || OUT[k]).many = 1;
// What a child in the queue may like: one thing that children play with.
export const LIKES = Object.entries({ ...ITEMS, ...OUT }).filter(([k, D]) => (THINGS[k]?.use || D.play) && !D.unlock && !FESTIVE[k] && !NEEDED.has(k)).map(([k]) => k);
/* What can break and how it looks. how: the few ways the world knows: spray (little fountain), tilt (hangs askew), wobble, tumble (small things fall out), stuck, squeak, note (a false one).
   y: height of the spot above the floor, tool: 'hammer' or 'spanner', text: what one sees, broke: for the task and the evening. A thing in src/things may say it itself: breaks: { how, y, tool, text, broke }. */
const B = (how, y, tool, text, broke) => ({ how, y, tool, text, broke });
export const BREAKS = {
  sink:     B('spray', .7, 'spanner', 'Кран брызгает', 'Сломался кран'),
  basin:    B('spray', .7, 'spanner', 'Кран брызгает', 'Сломался кран'),
  board:    B('tilt', 1.1, 'hammer', 'Доска криво', 'Сломалась доска'),
  poster:   B('tilt', 1.1, 'hammer', 'Плакат криво', 'Плакат криво'),
  worldmap: B('tilt', 1.1, 'hammer', 'Карта криво', 'Карта криво'),
  classphoto: B('tilt', 1.1, 'hammer', 'Фото криво', 'Фото криво'),
  clock:    B('tilt', 1.1, 'hammer', 'Часы криво', 'Сломались часы'),
  hoop:     B('tilt', 1.3, 'spanner', 'Кольцо криво', 'Сломалось кольцо'),
  swing:    B('tilt', .5, 'spanner', 'Качели криво', 'Сломались качели'),
  goal:     B('tilt', .9, 'spanner', 'Ворота криво', 'Сломались ворота'),
  desk:     B('wobble', .35, 'hammer', 'Парта качается', 'Сломалась парта'),
  table:    B('wobble', .35, 'hammer', 'Стол качается', 'Сломался стол'),
  lowtable: B('wobble', .3, 'hammer', 'Стол качается', 'Сломался стол'),
  chair:    B('wobble', .3, 'hammer', 'Стул качается', 'Сломался стул'),
  bench:    B('wobble', .35, 'spanner', 'Верстак качается', 'Сломался верстак'),
  pingpong: B('wobble', .35, 'spanner', 'Стол качается', 'Сломался стол'),
  seat:     B('wobble', .3, 'hammer', 'Скамейка качается', 'Сломалась скамейка'),
  picnic:   B('wobble', .35, 'hammer', 'Стол качается', 'Сломался стол'),
  shelf:    B('tumble', .8, 'hammer', 'Книги падают', 'Сломался шкаф'),
  booknook: B('tumble', .5, 'hammer', 'Книги падают', 'Сломалась полка'),
  hatshelf: B('tumble', 1.25, 'hammer', 'Шапки падают', 'Сломалась вешалка'),
  trophies: B('tumble', .6, 'hammer', 'Кубки падают', 'Упали кубки'),
  tree:     B('stuck', 1.4, 'hammer', 'Мяч застрял', 'Застрял мяч'),
  flagpole: B('stuck', 1.3, 'spanner', 'Флаг застрял', 'Застрял флаг'),
  carousel: B('stuck', .3, 'spanner', 'Карусель застряла', 'Сломалась карусель'),
  door:     B('squeak', .7, 'spanner', 'Дверь скрипит', 'Скрипит дверь'),
  trampoline: B('squeak', .35, 'spanner', 'Батут скрипит', 'Сломался батут'),
  piano:    B('note', .7, 'spanner', 'Пианино фальшивит', 'Сломалось пианино'),
  ...Object.fromEntries(Object.entries(THINGS).filter(([, T]) => T.breaks).map(([k, T]) => [k, T.breaks])),
};
export const FLOOR_GOOD = [14, 10]; // the floor a click without a pull gives
export const PRICE = { floor: 5, wall: 5, door: 50, room: 8, stairs: 150 };
// min: the first grade that has it
export const SUBJ = {
  math:  { name: 'Математика', icon: '➕', color: '#3876be', fx: ['➕', '✖️', '🔢'] },
  read:  { name: 'Шведский', icon: '📖', color: '#d24d45', fx: ['📖', '✏️', '🔤'] },
  nature:{ name: 'Природа', icon: '🌱', color: '#52ab69', fx: ['🌱', '🦋', '🌍'] },
  art:   { name: 'Рисование', icon: '🎨', color: '#f5974b', fx: ['🎨', '🖍️', '🖌️'] },
  eng:   { name: 'Английский', icon: '💬', color: '#a786d3', fx: ['👋', '💬', '🔤'], min: 1 },
  music: { name: 'Музыка', icon: '🎵', color: '#e888af', fx: ['🎵', '🎶'], room: 'music', prop: 'chair' },
  sport: { name: 'Спорт', icon: '⚽', color: '#53babf', fx: ['💪', '🏀'], room: 'gym' },
  work:  { name: 'Труд', icon: '🔨', color: '#7b4f30', fx: ['🔨', '🔩', '🪵'], room: 'work', prop: 'bench', min: 5 },
};
export const ACT = {
  lunch: { name: 'Обед', icon: '🍲', color: '#f8cb58' },
  play:  { name: 'Игры', icon: '🛝', color: '#98cd75' },
  free:  { name: 'Отдых', icon: '😌', color: '#b5bed2' },
};
export const FOOD = {
  soup:  { name: 'Суп', icon: '🍲', cost: 4, joy: 4, smart: 2 },
  pasta: { name: 'Фрикадельки', icon: '🍝', cost: 6, joy: 8, smart: 0 },
  fish:  { name: 'Рыба', icon: '🐟', cost: 8, joy: 5, smart: 5 },
  pancake:{ name: 'Блинчики', icon: '🥞', cost: 10, joy: 11, smart: 0 },
  pizza: { name: 'Тако', icon: '🌮', cost: 12, joy: 14, smart: 0 },
};
// from: with so many classes one more is wanted. room: without it nobody is.
export const WORKERS = {
  washer:  { name: 'Мойщик посуды', icon: '🧼', pay: 40, from: [0, 5], room: 'dish', about: 'Для маленькой кухни' },
  cook:    { name: 'Повар', icon: '👨‍🍳', pay: 70, from: [0, 5], room: 'kitchen', about: 'Для большой кухни' },
  rektor:  { name: 'Директор', icon: '👔', pay: 90, from: [0], room: 'rektor', about: 'Помогает всем учиться' },
  cleaner: { name: 'Мастер', icon: '🧹', pay: 40, from: [0, 4, 8], about: 'Чинит и убирает' },
};
const n = (s, pred) => s.classes.filter(pred || (() => true)).length;
const has = (c, b) => [c ? 1 : 0, 1, b];
const worker = (s, role) => s.workers.some(w => w.role === role) ? 1 : 0;
// The shell may be undone after its reward: point at the first part that is missing.
// One finished house is enough to go on, however many more are begun.
const walled = L => L.buildings().filter(b => L.wallsDone(0, b)), shell = then => (s, L) => !L.cells(0) ? ['build', 'floor'] : !walled(L).length ? ['build', 'wall'] : !walled(L).some(b => b.doors.length) ? ['build', 'door'] : then;
// start(s) runs when the task appears. point may be a function (s, L).
// check(s, L) returns [done, wanted]. unlock happens when the task appears.
// point: which buttons blink, so a child sees where to click. Text: at most 6 words.
// kids: while it is open, at least 4 children of this grade ('any': of one grade) wait in the queue. staff: so many teachers can be had.
// was: the text in older saves (they remember the task by its text)
export const TASKS = [
  { text: 'Нарисуй пол школы', done: 'Пол школы готов!', check: (s, L) => [L.cells(0), 60], pay: 50, unlock: ['c:build', 'floor'], point: ['build', 'floor'] },
  { text: 'Подними все стены', done: 'Стены стоят!', check: (s, L) => has(walled(L).length), pay: 50, unlock: ['wall'], point: shell(['build', 'wall']) },
  { text: 'Поставь входную дверь', done: 'Школа открыта!', check: s => has(s.doors.length), pay: 50, unlock: ['door'], point: shell(['build', 'door']) },
  { text: 'Построй первый класс', done: 'Первый класс построен!', check: (s, L) => has(L.count('class')), pay: 50, unlock: ['c:rooms', 'class'], point: shell(['rooms', 'class']) },
  { text: 'Поставь дверь в класс', done: 'Дверь на месте!', check: (s, L) => has(s.rooms.some(r => r.type === 'class' && L.linked(r))), pay: 50, unlock: ['c:walls'], point: shell(['walls', 'door']) },
  { text: 'Повесь 2 окна в классе', was: 'Повесь 2 окна', done: 'Окна на месте!', check: (s, L) => [L.classWindows(), 2], pay: 50, unlock: [], point: ['walls', 'window'] },
  { text: 'Поставь доску, стол и 4 парты', done: 'Класс готов!', check: (s, L) => has(L.ready('class')), pay: 100, unlock: ['c:items', 'desk', 'board', 'tdesk', 'shelf', 'plant'], point: ['items', 'desk'] },
  { text: 'Найми двух учителей', done: 'Учителя пришли!', check: s => [s.teachers.length, 2], pay: 100, unlock: ['c:people'], staff: 2, point: ['people'] },
  { text: 'Открой класс 1A', done: 'Класс 1A открыт!', was: 'Нажми на класс. Открой 1A', check: s => [Math.min(1, n(s, c => c.grade > 0)), 1], pay: 100, staff: 2, kids: 1, unlock: ['open'] },
  { text: 'Заполни план: 3 урока и игры', was: 'План: 3 урока и игры', done: 'План готов!', check: (s, L) => [Math.max(0, ...s.classes.map(c => L.planReady(c).a)), 6], pay: 100, staff: 2, unlock: ['c:plan'], point: ['plan'] },
  { text: 'Начни первый день', done: 'Первый день начался!', check: s => has(s.day > 1 || s.min != null), pay: 150, unlock: ['day', 'bin', 'cleaner', 'fklass'], point: ['day'] },
  { text: 'Укрась класс: 3 вещи', done: 'Класс украшен!', check: (s, L) => [Math.max(0, ...s.classes.map(c => L.decorIn(c))), 3], pay: 100, unlock: [], point: ['walls', 'poster'] },
  { text: 'Поставь 2 игры во дворе', done: 'Игры стоят!', check: (s, L) => [L.outs(o => ['sandbox', 'swing', 'slide', 'carousel'].includes(o.t)), 2], pay: 150, unlock: ['c:out', 'sandbox', 'swing', 'slide', 'tree', 'flowers', 'path', 'obin'], point: ['out', 'swing'] },
  { text: 'Найми мастера и поставь мусорку', was: ['Найми уборщика и поставь мусорку', 'Найми уборщика и поставь урну'], done: 'Теперь будет чисто!', skip: s => s.opts.litter === 'none', check: (s, L) => [worker(s, 'cleaner') + (L.outs(o => o.t === 'obin') + s.items.filter(i => i.t === 'bin').length ? 1 : 0), 2], pay: 150, unlock: [], point: s => worker(s, 'cleaner') ? ['out', 'obin'] : ['people', 'cleaner'] },
  { text: 'Построй остановку для автобуса', done: 'Остановка готова!', check: (s, L) => [L.outs(o => o.t === 'busstop'), 1], pay: 150, unlock: ['busstop', 'seat'], point: ['out', 'busstop'] },
  { text: 'Сделай туалет с раковиной', done: 'Туалет готов!', check: (s, L) => has(L.ready('wc')), pay: 150, unlock: ['wc', 'toilet', 'sink'], point: ['rooms', 'wc'] },
  { text: 'Построй комнату учителей', was: 'Построй учительскую', done: 'Комната готова!', check: (s, L) => has(L.ready('staff')), pay: 150, unlock: ['staff', 'sofa'], point: ['rooms', 'staff'] },
  { text: 'Открой ещё один класс', done: 'Новый класс открыт!', check: s => [n(s), 2], pay: 250, kids: 'any', unlock: ['g2'], point: ['rooms', 'class'] },
  { text: 'Построй парковку для грузовика', done: 'Парковка готова!', check: (s, L) => [L.outs(o => o.t === 'truck'), 1], pay: 150, unlock: ['truck'], point: ['out', 'truck'] },
  { text: 'Нужны столовая, кухня и мойщик', done: 'Столовая готова!', was: 'Столовая, маленькая кухня и мойщик', check: (s, L) => [(L.ready('canteen') ? 1 : 0) + (L.ready('dish') || L.ready('kitchen') ? 1 : 0) + (s.workers.some(w => w.role !== 'cleaner') ? 1 : 0), 3], pay: 400, unlock: ['canteen', 'dish', 'table', 'counter', 'washer'], point: ['rooms', 'canteen'] },
  // The first thing that breaks, see L.breakFirst. `say` names it: «Сломался кран! Найми мастера».
  { text: 'Вещь сломалась! Нужен мастер', say: (s, L) => L.firstBroken(), done: 'Снова как новое!', start: (s, L) => L.breakFirst(), check: (s, L) => has(!L.isBroken(s.mend.first?.id)), pay: 100, unlock: ['cleaner'],
    point: (s, L) => { const o = L.broken().find(b => b.id === s.mend.first?.id); return !worker(s, 'cleaner') ? ['people', 'cleaner'] : o?.room ? ['room', o.room] : ['day']; } },
  { text: 'Город просит: 5 звёзд за учёбу', was: 'Коммуна просит: 5 звёзд за учёбу', done: '5 звёзд за учёбу!', how: 'Помогут разные уроки', check: (s, L) => [Math.max(0, ...s.classes.map(L.stars)), 5], pay: 250, unlock: ['g3', 'carousel'], point: (s, L) => { const h = L.smartHint(); return h?.soon ? ['day'] : h?.point || ['plan']; } },
  // A tall house or many low ones: both ways are open. `show` is what the player reads, `text` stays the name of the task in the saves.
  { text: 'Построй лестницу', show: 'Построй лестницу или второй дом', done: 'Школа растёт!', check: (s, L) => has(s.stairs || L.buildings().length > 1), pay: 150, unlock: ['stairs'], point: ['build', 'stairs'] },
  { text: 'Построй второй этаж', show: 'Второй этаж или второй дом', done: 'Школа стала больше!', check: (s, L) => [L.storeys(), 2], pay: 300, unlock: [], point: ['build', 'floor'] },
  { text: 'Пусть будет 3 класса', done: 'Уже 3 класса!', check: s => [n(s), 3], pay: 300, kids: 'any', unlock: ['g4', 'fountain'], point: ['rooms', 'class'] },
  { text: 'Построй парковку для машин', done: 'Парковка готова!', check: (s, L) => [L.outs(o => o.t === 'cars'), 1], pay: 200, unlock: ['cars'], point: ['out', 'cars'] },
  { text: 'Подними радость до 5 звёзд', done: '5 звёзд за радость!', how: 'Помогут игры и обед', was: 'Коммуна просит: настроение 5 звёзд', check: (s, L) => [L.avgHappyStars(), 5], pay: 300, unlock: [], point: ['out'] },
  { text: 'Построй спортзал', done: 'Спортзал готов!', check: (s, L) => has(L.ready('gym')), pay: 350, unlock: ['gym', 'hoop', 'mat'], point: ['rooms', 'gym'] },
  { text: 'Открой класс 5A', done: 'Класс 5A открыт!', check: s => [Math.min(1, n(s, c => c.grade >= 5)), 1], pay: 400, kids: 5, unlock: ['g5'], point: ['rooms', 'class'] },
  { text: 'Большая кухня и повар', done: 'Большая кухня готова!', check: (s, L) => [(L.ready('kitchen') ? 1 : 0) + worker(s, 'cook'), 2], pay: 350, unlock: ['kitchen', 'stove', 'fridge', 'cook'], point: ['rooms', 'kitchen'] },
  { text: 'Сделай кабинет и найми директора', done: 'Директор пришёл!', check: (s, L) => [(L.ready('rektor') ? 1 : 0) + worker(s, 'rektor'), 2], pay: 350, unlock: ['rektor'], point: (s, L) => L.ready('rektor') ? ['people', 'rektor'] : ['rooms', 'rektor'] },
  { text: 'Город просит: 2 чистых дня', was: 'Коммуна просит: 2 чистых дня', done: 'Два дня чисто!', start: s => { s.clean = 0; }, skip: s => s.opts.litter === 'none', check: s => [s.clean || 0, 2], pay: 300, unlock: [], point: ['people'] },
  { text: 'Построй кабинет музыки', done: 'Кабинет музыки готов!', check: (s, L) => has(L.ready('music')), pay: 350, unlock: ['music', 'piano', 'chair', 'g6'], point: ['rooms', 'music'] },
  { text: 'Построй мастерскую', done: 'Мастерская готова!', check: (s, L) => has(L.ready('work')), pay: 350, unlock: ['work', 'bench', 'g7'], point: ['rooms', 'work'] },
  { text: 'Построй стадион', done: 'Стадион готов!', check: (s, L) => [L.outs(o => o.t === 'stadium'), 1], pay: 500, unlock: ['stadium'], point: ['out', 'stadium'] },
  { text: 'Пусть учатся 50 детей', done: 'Уже 50 детей!', check: (s, L) => [L.kids(), 50], pay: 600, kids: 'any', unlock: ['g8', 'rink', 'climb', 'pond', 'moose'], point: ['rooms', 'class'] },
  { text: 'Город просит: всем 4 звезды', was: 'Коммуна просит: всем 4 звезды', done: 'У всех 4 звезды!', how: 'Помогут разные уроки', check: (s, L) => [s.classes.filter(c => L.stars(c) >= 4).length, Math.max(1, s.classes.length)], pay: 500, unlock: [], point: (s, L) => L.advice().find(a => a.key === 'teachers' || a.key === 'lessons')?.point || ['plan'] },
  { text: 'Открой класс 9A', done: 'Класс 9A открыт!', check: s => [n(s, c => c.grade === 9), 1], pay: 700, kids: 9, unlock: ['g9'], point: ['rooms', 'class'] },
  { text: 'Построй все 5 этажей', show: 'Построй 5 этажей во всех домах', done: 'Все 5 этажей готовы!', check: (s, L) => [L.storeys(), 5], pay: 2000, unlock: [], point: ['build', 'floor'] },
];
// Where the tasks of a first-version save (33 of them) are now.
export const V1_TASKS = [0, 1, 2, 3, 6, 7, 8, 9, 10, 12, 13, 14, 15, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39];
// season: only then. old: begins no more, but a save may still ask it. Rare small choices. One choice is always free. money, happy and smart are added; no money field means free.
export const EVENTS = [
  { id: 'snow', season: 'winter',  icon: '🌨️', text: 'Много снега!', choices: [{ icon: '⛄', text: 'Лепить', happy: 15, after: 'Во дворе снеговики' }, { icon: '📖', text: 'Учиться', smart: 6, after: 'В классах тепло' }] },
  { id: 'window', icon: '🪟', text: 'Мяч разбил окно', choices: [{ icon: '🔨', text: 'Чинить', money: -100, after: 'Окно как новое' }, { icon: '📦', text: 'Картон', happy: -8, after: 'Немного дует' }] },
  { id: 'buns',   icon: '🧁', text: 'Класс испёк булочки', choices: [{ icon: '🪙', text: 'Продать', money: 200, after: 'Родители всё купили' }, { icon: '😋', text: 'Съесть', happy: 12, after: 'Осталось 0 булочек' }] },
  { id: 'dog',    icon: '🐕', text: 'В школу пришла собака', choices: [{ icon: '🎾', text: 'Играть', happy: 14, smart: -3, after: 'Собака съела тетрадь' }, { icon: '🏠', text: 'Домой', money: 100, after: 'Хозяин сказал спасибо' }] },
  { id: 'moose',  icon: '🫎', text: 'Во дворе лось', choices: [{ icon: '👀', text: 'Смотреть', happy: 12, after: 'Лось смотрел в ответ' }, { icon: '✏️', text: 'Рисовать', smart: 6, after: 'Все нарисовали рога' }] },
  { id: 'lucia', old: 1, icon: '🕯️', text: 'Скоро праздник Люсия', choices: [{ icon: '🎶', text: 'Праздник', money: -150, happy: 20, after: 'Дети пели со свечами' }, { icon: '📖', text: 'Уроки', smart: 4, after: 'Песню спели тихо' }] },
];
export const NAMES = {
  girl: ['Эльса', 'Альва', 'Майя', 'Вильма', 'Сага', 'Астрид', 'Фрейя', 'Алиса', 'Ингрид', 'Стина', 'Лейла', 'Нора', 'Эбба', 'Тува', 'Амина', 'Лив', 'Сельма', 'Юлия'],
  boy: ['Хуго', 'Нильс', 'Омар', 'Лиам', 'Вильям', 'Оскар', 'Аксель', 'Лео', 'Эмиль', 'Альфред', 'Адам', 'Эллиот', 'Тео', 'Али', 'Арвид', 'Густав', 'Мельвин', 'Сикстен'],
  woman: ['Анна', 'Карин', 'Малин', 'Йенни', 'Сара', 'Линда', 'Эва', 'Хелена', 'Ханна', 'Самира', 'Улла', 'Марта', 'Кристина', 'Моника', 'Ингер', 'Гунилла', 'Лена', 'Биргитта', 'Мария', 'София', 'Йоханна', 'Катарина', 'Фатима', 'Зейнаб', 'Сив'],
  man: ['Эрик', 'Андерс', 'Юхан', 'Магнус', 'Ларс', 'Хассан', 'Петер', 'Бьёрн', 'Матс', 'Стефан', 'Даниэль', 'Хенрик', 'Свен', 'Гуннар', 'Йоран', 'Оке', 'Мартин', 'Йонас', 'Фредрик', 'Томас', 'Микаэль', 'Мустафа', 'Ибрагим', 'Рольф', 'Бенгт'],
};
