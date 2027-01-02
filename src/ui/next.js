// What opens by itself: the quiet card «Дальше» at the right, and the glad sign at the top that goes away alone. Neither leads anywhere.
import { ROOMS, ITEMS, OUT, WORKERS } from '../data.js';
import { G } from './game.js';
import { el, put } from './dom.js';
import { pic, helper } from './pictures.js';
import { play } from './sound.js';
const L = G.L, LONG = 5, GAP = 1.5; // seconds that a sign is seen, and between two
let card, sign, now = null, wait = 2, asked = 0, next = null;
const grade = k => /^g\d$/.test(k) && k[1];
const picOf = k => grade(k) ? `<span class="grade">${grade(k)}</span>` : WORKERS[k] && !ROOMS[k] ? helper(k, 1) : pic(ROOMS[k] ? 'room:' + k : k), nameOf = k => grade(k) ? grade(k) + ' класс' : (ROOMS[k] || ITEMS[k] || OUT[k] || WORKERS[k]).name;
const few = (l, n) => l.filter((k, i) => l.findIndex(q => nameOf(q) === nameOf(k)) === i).slice(0, n); // two bins are told once
export function initNext() { card = el('coming-next'); sign = el('opened'); G.news = []; try { G.small = localStorage.getItem('my-school-next') === 'small'; } catch { G.small = false; } }
export function updateNext(dt) {
  const calm = G.started && !G.panel && !G.draft && !G.eve && !document.body.classList.contains('drawing');
  if (calm && (wait -= dt) < 0) { // one after the other
    now = null; wait = .5; const o = G.news.shift() || L.open();
    if (o) { now = o.id ? `<b>Открылось!</b><span>${few(o.things, 4).map(k => `<i>${picOf(k)}<u>${nameOf(k)}</u></i>`).join('')}</span>` : `<b>${o.text}</b>`; wait = LONG + GAP; asked = 0; play('star'); G.dirty = true; }
  }
  const on = calm && now && wait > GAP; if (on) put(sign, now); sign.classList.toggle('on', !!on);
  if ((asked -= dt) < 0) { asked = .5; next = G.started ? L.nextOpening() : null; }
  const p = next, show = p && !G.panel && !(G.tool && innerWidth < 1100); card.classList.toggle('away', !show); if (!p) return put(card, '');
  put(card, `<button class="${G.small ? 'small' : ''}" data-do="fold" aria-label="Дальше">${G.small ? picOf(p.things[0]) : `<b>Дальше</b><span class="pics">${few(p.things, 3).map(picOf).join('')}</span><span class="when">${p.text}${p.b > 1 ? `<i>${p.a} из ${p.b}</i>` : ''}</span>`}</button>`);
}
