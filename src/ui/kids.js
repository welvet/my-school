// The board «Дети»: tabs of classes, the places of one class, and on the shelf the queue of children who want to come.
import { ROOMS, ITEMS, OUT } from '../data.js';
import { G, rem } from './game.js';
import { btn, icon } from './dom.js';
import { pic, who } from './pictures.js';
const L = G.L, close = btn('close', 'round', icon.close), byId = id => L.s.rooms.find(r => r.id === id);
const same = (a, b) => a && b && (a.cls ? a.cls === b.cls : a.room ? a.room === b.room && a.grade === b.grade : !b.cls && !b.room && a.grade === b.grade);
// The open tab. When its first child has come, the empty room is a class: the tab stays on it.
export function target() {
  const l = L.kidTabs(); let t = l.find(t => same(t, G.kids)); if (!t && G.kids?.room) t = l.find(t => t.room === G.kids.room) || l.find(t => t.cls && L.s.classes.find(c => c.id === t.cls).room === G.kids.room); return G.kids = t || l.find(t => t.room) || l.find(t => t.cls && seats(t).free && L.waiting(t.grade).length) || l[0] || null;
}
const classOf = t => L.s.classes.find(c => c.id === t.cls), seats = t => t.cls ? L.places(classOf(t)) : t.room ? L.places(byId(t.room)) : { have: 0, free: 0 };
export const likeOf = k => (ITEMS[k.like] || OUT[k.like])?.name || '';
export const kidName = t => L.className(t);
// FA is the room for the smallest: its picture stands beside the letters wherever they name a class.
export const tabName = t => t.grade === 0 ? pic('room:fklass') + L.className(t) : L.className(t);
export function sheet(won) {
  const t = target(), s = L.s; if (!t) return { h: `<header><h2>Дети</h2><span class="room"></span>${close}</header><div class="mid"><h3>Пока никто не ждёт</h3></div>`, go: btn('close', 'main big', 'Готово') };
  const tabs = L.kidTabs(), max = Math.max(3, Math.floor(Math.min(74, innerWidth / rem() - 6) / 6.2) - 4), at = tabs.findIndex(q => same(q, t)), page = tabs.length > max ? G.kidPage ?? Math.floor(at / max) * max : 0;
  const shown = tabs.slice(page, page + max), tab = q => btn(`kid_tab:${q.cls || 0}:${q.room || 0}:${q.grade}`, `tab ${same(q, t) ? 'on' : ''} ${!same(q, t) && q.cls && seats(q).free && L.waiting(q.grade).length ? 'hot' : ''}`, tabName(q));
  const c = t.cls && classOf(t), p = seats(t), r = byId(c ? c.room : t.room), wait = L.waiting(t.grade).length, seat = r && ROOMS[r.type].seats, n = Math.min(p.free, wait), name = kidName(t), holes = c && L.unlocked('c:plan') && s.teachers.length && c.plan.some(q => !q);
  const place = k => `<button class="place" data-do="ask:kid:${k.id}">${who(k.look, c.happy)}<b>${k.name}</b></button>`, free = `<div class="place empty">${seat ? pic(seat[0]) : ''}</div>`;
  const cards = r ? [...(c ? c.kids.map(place) : []), ...Array.from({ length: p.free }, () => free), p.have < L.CLASS_MAX ? `<button class="card more-desks" data-do="go:items:${seat[0]}:${r.id}">${pic(seat[0])}<b>+ ${ITEMS[seat[0]].name}</b></button>` : ''].join('') : '';
  // one yellow button, the first that fits
  const go = won || (n ? btn('accept_all', 'main big', 'Принять ' + n) : holes ? btn('toPlan:' + c.id, 'main big', 'План ' + name) : wait && !p.free ? next(t) : btn('close', 'main big', 'Готово'));
  return { h: `<header><h2>${t.grade === 0 && r ? 'Нулевой класс' : 'Дети'}</h2>${shown.map(tab).join('')}${tabs.length > max ? btn('kid_page:' + (page + max < tabs.length ? page + max : 0), 'round', icon.right) : ''}<span class="room"></span>${c ? btn('ask:closeClass:' + c.id, 'small', 'Закрыть класс') : ''}${close}</header>${r ? `<div class="places">${cards}</div>` : `<div class="mid"><h3>${t.grade === 0 ? `Нулевой класс ${name}` : `Нужен новый класс ${name}`}</h3></div>`}`, go };
}
// Nobody can sit and somebody waits: a room for the next class, or the one that stands there already.
function next(t) {
  const l = L.kidTabs().filter(q => !q.cls && q.grade === t.grade), q = l.find(q => q.room) || l[0]; if (!q) return btn('close', 'main big', 'Готово');
  return q.room ? btn(`kid_tab:0:${q.room}:${q.grade}`, 'main big', 'Открыть ' + kidName(q)) : btn('go:rooms:' + (t.grade === 0 ? 'fklass' : 'class'), 'main big', 'Построить ' + (t.grade === 0 ? 'нулевой класс' : kidName(q)));
}
// The queue for the shelf: { say, list: [{ id, look, name, like, sub }] }
export function queue() {
  const t = target(); if (!t) return { say: '', list: [] }; const l = L.waiting(t.grade);
  return { say: l.length ? `${t.grade === 0 ? 'Хотят в нулевой класс' : `Хотят в ${t.grade} класс`}: ${l.length}` : 'Новые дети придут вечером', list: l.map(k => ({ ...k, sub: likeOf(k) })) };
}
