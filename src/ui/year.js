// The year on the screen: the calendar under the purse, the small card of a guest or festival, the board of a new season, what the evening says of them. Rules: wiki/seasons.md.
import { SEASONS, GUESTS } from '../data.js';
import { G, floorNow, showSpot, lookAt, rem } from './game.js';
import { el, put, btn, coins, icon, mark } from './dom.js';
import { pic, who } from './pictures.js';
import { workerFace } from './parts.js';
import { play } from './sound.js';
import { toolOf } from './go.js';
const L = G.L, here = new Set(); let box; // here: classes where the guest is just now
const s = (d, more = '') => `<svg class="ic sea" viewBox="0 0 48 48">${d}${more}</svg>`, petal = [0, 72, 144, 216, 288].map(a => `<ellipse cx="24" cy="12" rx="7.500" ry="9.500" transform="rotate(${a} 24 24)" fill="#e9a0ad"/>`).join('');
export const SEASON_PIC = {
  autumn: s('<g transform="rotate(38 24 24)"><path d="M24 4c3 5 5 6 9 5 0 4 1 6 7 7-3 4-3 6 0 11-6 0-8 2-8 6-4-2-6-1-8 1-2-2-4-3-8-1 0-4-2-6-8-6 3-5 3-7 0-11 6-1 7-3 7-7 4 1 6 0 9-5z" fill="#d9813f" stroke="#d9813f" stroke-width="3" stroke-linejoin="round"/><path d="M24 15v28M24 27l-7-6M24 27l7-6" fill="none" stroke="#9c5527" stroke-width="2.500" stroke-linecap="round"/></g>'),
  winter: s(`<g stroke="#5b9bb6" stroke-width="4" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<path transform="rotate(${a} 24 24)" d="M24 4v40M18 8l6 6 6-6M18 40l6-6 6 6"/>`).join('')}</g>`),
  spring: s(petal + '<circle cx="24" cy="24" r="6" fill="#f2c14e"/>'), summer: s(`<g stroke="#e0a838" stroke-width="5" stroke-linecap="round">${[0, 45, 90, 135].map(a => `<path transform="rotate(${a} 24 24)" d="M24 3v5M24 40v5"/>`).join('')}</g><circle cx="24" cy="24" r="12" fill="#f2c14e"/>`),
};
const trunk = s('<path d="M17 14v-4a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4" fill="none" stroke="#7d5330" stroke-width="4"/><rect x="4" y="13" width="40" height="29" rx="7" fill="#b9753f"/><path d="M14 13v29M34 13v29" stroke="#7d5330" stroke-width="4"/>'); // holidays: a suitcase
const CAME = { autumn: 'Пришла осень!', winter: 'Пришла зима!', spring: 'Пришла весна!', summer: 'Пришло лето!' };
export const seasonOf = day => SEASONS.find(q => q.id === L.calendar(day).season);
export const guestPic = id => `<span class="face">${workerFace(id)}</span>`, feastPic = (day = L.s.day) => pic(seasonOf(day).feast.main);
const guestName = id => GUESTS.find(g => g.id === id).name, low = t => t[0].toLowerCase() + t.slice(1), classNo = id => L.className(L.s.classes.find(c => c.id === id));
const visitNow = () => G.sim.clock.on && L.visits().find(v => here.has(v.cls) && !v.in && !v.over); // the guest is in the class at this moment

/* ---------- the day ---------- */
// What the button of the morning says, and the steps of a festival in a word or two.
export const startWord = () => ({ feast: 'Начать праздник', holiday: 'Начать каникулы' })[G.sim.clock.kind] || 'Начать день';
const STEP = { come: 'Все идут', parade: 'Шествие', dance: 'Хоровод', food: 'Угощение', cheer: 'Ура!', home: 'Пора домой' }, SHOW = { autumn: 'Булочки', winter: 'Подарки', spring: 'Ищем яйца', summer: 'Лягушки' };
export const stepWord = () => { const q = G.sim.feast.step; return q === 'show' ? SHOW[L.calendar().season] : STEP[q] || ''; };

/* ---------- the calendar and the card under it ---------- */
// Ten small squares, the festival, the holiday; today is yellow.
const strip = (C, big) => Array.from({ length: 12 }, (_, i) => `<u class="${i + 1 < C.day ? 'gone' : i + 1 === C.day ? 'now' : ''} ${i > 9 ? 'big' : ''}">${i === 10 ? pic(seasonOf(L.s.day).feast.main) : i === 11 ? trunk : big ? i + 1 : ''}</u>`).join('');
// What the card says: { face, title, line, more, go }. Big while nothing is in the hand, else only pictures.
function card() {
  const q = L.side(), C = L.calendar(), v = visitNow(), on = G.sim.clock.on;
  if (v) return { c: 'live', face: guestPic(v.guest), line: `${guestName(v.guest)} уже в ${classNo(v.cls)}`, more: '<span class="lead">Посмотри!</span>' };
  if (q?.kind === 'guest') { const w = L.visits().find(v => v.cls === q.cls && v.guest === q.guest && !v.over), m = q.text.match(/^(\S+) (.*)$/);
    return { c: w.ready ? 'ready' : '', face: guestPic(q.guest), title: m[1], line: m[2][0].toUpperCase() + m[2].slice(1), more: w.ready ? `<span class="lead">${mark(1)}Класс готов</span>` : `<span class="lead">Поставь в класс</span><span class="two">${w.needs.map(n => `<span class="${n.done ? 'has' : ''}">${pic(n.t)}${n.done ? mark(1) : ''}</span>`).join('')}</span>` }; }
  if (q) { const R = L.feastReady(), F = seasonOf(L.s.day).feast, live = on && G.sim.feast.step, n = Math.min(R.n, R.want);
    return { c: R.done ? 'ready' : '', face: pic(F.main), title: live ? 'Праздник' : C.left ? ['', 'Завтра', 'Через 2 дня', 'Через 3 дня'][C.left] : 'Сегодня', line: F.name, more: live ? (G.sim.feast.plan?.m ? '<span class="lead">Посмотри!</span>' : '') : R.done ? `<span class="lead">${mark(1)}Школа украшена</span>` : `<span class="lead">Укрась школу</span><span class="pips">${[R.main, ...Array.from({ length: R.want }, (_, i) => i < n)].map((d, i) => `<i class="${d ? 'on' : ''} ${i ? '' : 'first'}"></i>`).join('')}</span>` }; }
  if (C.kind === 'holiday') return { c: 'rest', face: trunk, title: 'Каникулы', line: 'Школа пустая. Можно строить' };
  return null;
}
export function initYear() { box = el('year'); }
let askedFor = 0;
export function updateYear(dt, free) {
  if (!G.started) { put(box, ''); return; } const C = L.calendar(), q = card(), small = !!(G.tray || G.tool), S = seasonOf(L.s.day);
  put(box, `<button class="piece cal" data-do="season"><span class="nm">${SEASON_PIC[S.id]}<b>${S.name}</b></span><span class="dots">${strip(C)}</span></button>` + (q && !(small && q.c === 'rest') ? `<button class="mission ${q.c} ${small ? 'small' : ''}" ${q.c === 'rest' ? '' : 'data-do="mission"'}><span class="who"><span class="pc">${q.face}${small && q.c === 'ready' ? mark(1) : ''}</span><span>${q.title ? `<b>${q.title}</b>` : ''}<i>${q.line}</i></span></span>${q.more ? `<span class="do">${q.more}</span>` : ''}</button>` : ''));
  // never under the board: where the board is wide the column begins below it
  const u = rem(), b = document.querySelector('.board'), wide = parseFloat(b.style.left) < u + box.offsetWidth + .8 * u; box.style.top = Math.max(5.4 * u, wide ? (G.top || 0) + .9 * u : 0) + 'px';
  if (free && C.day === 1) { const key = C.year * 4 + SEASONS.indexOf(S); if (L.s.seenSeason !== key) { L.s.seenSeason = key; G.dirty = true; G.news = true; return 'season'; } }
  toFeast(dt, free);
}
// Once a festival the view goes to the dance; not while the player does something or has just moved the view.
function toFeast(dt, free) {
  const F = G.sim.feast, m = F.plan?.m; if (!m || !['parade', 'dance', 'show'].includes(F.step) || askedFor === L.s.day || !G.sim.clock.on) return;
  if (!free || performance.now() - (G.movedAt || -1e9) < 12000) return; askedFor = L.s.day; lookFeast();
}
const lookFeast = () => { const m = G.sim.feast.plan?.m; if (!m) return; if (G.world.view !== 'out' && floorNow()) G.world.setView(0); lookAt(m.x, m.z, 34); };
// A press on the card: { point, room, f } for the one door go(), or nothing when it only looks.
export function mission() {
  const v = visitNow(), q = L.side(); if (v) { const r = L.s.rooms.find(r => r.id === v.room); G.world.setView(r.f); showSpot(r.x + r.w / 2, r.z + r.h / 2, r.w, r.h); return null; }
  if (q?.kind === 'feast' && G.sim.feast.step) { lookFeast(); return null; }
  // For a festival always another thing: the one that stands least often, from the box first.
  if (q?.kind === 'feast' && q.point && L.feastReady().main) { const l = L.feastShelf().filter(e => !e.main && (e.free || e.cost <= L.s.money)).sort((a, b) => a.placed - b.placed || b.free - a.free); if (l[0]) q.point = ['feast', l[0].t]; }
  return q && { point: q.point || (q.kind === 'feast' ? ['feast'] : ['guest']), room: q.room, f: q.f };
}

/* ---------- the shelf of the festival ---------- */
export const feastNow = () => { const l = L.feastShelf(); return l.length ? { name: seasonOf(L.s.day).feast.name, main: seasonOf(L.s.day).feast.main, list: l.map(q => ({ ...q, tool: toolOf(q.t) })) } : null; };
export const feastSay = F => { const R = L.feastReady(); return `${F.name}: ${R.done ? 'школа украшена!' : !R.main ? 'поставь главную вещь' : `ещё ${R.want - R.n}`}`; };

/* ---------- boards ---------- */
export function seasonSheet() {
  const S = seasonOf(L.s.day), C = L.calendar(), fresh = G.news;
  return { h: `<header><h2>${fresh ? CAME[S.id] : S.name}</h2><span class="room"></span><b class="told">День ${C.day} из 12</b></header><div class="season"><span class="scene">${SEASON_PIC[S.id]}</span><div class="told"><div class="days">${strip(C, 1)}</div><div class="marked"><span>${pic(S.feast.main)}<b>${S.feast.name}</b></span><span>${trunk}<b>Каникулы</b></span></div></div></div>`, go: btn('close', 'main big', 'Дальше') };
}
// The evening: a small line for the guests of the day.
export function visitNote(l) {
  if (!l?.length) return ''; const sum = l.reduce((n, v) => n + v.coins, 0), at = l.map(v => classNo(v.cls));
  return `<div class="note flat"><span class="faces">${l.slice(0, 4).map(v => guestPic(v.guest)).join('')}</span><b>${l.length > 1 ? 'Гости были в ' + at.join(', ') : `Гость в ${at[0]}: ${low(guestName(l[0].guest))}`}</b>${sum ? coins(sum) : ''}</div>`;
}
export const boxNote = n => n ? `<div class="note flat"><span class="art">${pic('lostbox')}</span><b>Украшений в коробке: ${n}. Достанем через год</b></div>` : '';
// The picture of a mood: the guest, the festival. null: an ordinary one.
export const moodPic = (m, e, q) => m.text === 'Был праздник' ? feastPic(L.s.day - 1) : m.text === 'Приходил гость' ? guestPic(e.visits.find(v => v.cls === q.c.id)?.guest || 'doctor') : null;
export function feastEvening(e) {
  const F = seasonOf(L.s.day - 1).feast, n = e.feast.n;
  return `<div class="won"><span class="scene">${pic(F.main)}</span><h2>${F.name}</h2></div><div class="signs">${e.rows.map(q => `<span>${L.className(q.c)}${who(q.c.kids[0]?.look, q.c.happy)}</span>`).join('')}</div><h3>Все рады празднику!</h3>${n ? `<div class="note flat"><span class="art">${feastPic(L.s.day - 1)}</span><b>${e.feast.star ? 'Школа украшена!' : 'Украшений: ' + n}</b>${e.feast.coins ? icon.star + coins(e.feast.coins) : ''}</div>` : ''}`;
}
export const restEvening = e => `<div class="won"><span class="scene">${trunk}</span><h2>Каникулы</h2></div><h3>Все хорошо отдохнули!</h3>${boxNote(e.boxed)}`;

/* ---------- sounds: soft, from what there is ---------- */
const soft = (l, gap = .13) => play('', l.map((f, i) => [f, i * gap, .24, .045, 'sine'])); // no name: only the melody
export function hear(sim) {
  sim.on('visit', e => { e.on ? here.add(e.cls) : here.delete(e.cls); G.dirty = true; if (e.on) soft([523, 659, 784]); else if (e.coins) play('coin'); });
  sim.on('feast', e => { if (e.step === 'parade') soft([392, 523, 659, 523, 784]); else if (e.step === 'dance') soft([523, 587, 659, 784, 659, 784, 1047], .16); else if (e.step === 'food') soft([659, 523]); else if (e.step === 'cheer') soft([784, 988, 1175, 1568], .1); });
}
