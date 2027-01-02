// Always on the screen: the purse, the day, the shelf with everything one can take, storeys. It only waits: nothing here points or leads.
import { ROOMS, ITEMS, OUT, PRICE, SUBJ, ACT, FOOD, WORKERS } from '../data.js';
import { G, SPEEDS, spotOf, floorNow, clearTray, showSchool, rem, homeRoom } from './game.js';
import { el, put, btn, coins, num, icon, mark } from './dom.js';
import { queue } from './kids.js';
import { spanner, pic, who, DISH, helper, adult, planPic, undoPic, subj, ACT_PIC } from './pictures.js';
import { canTurn, drawn } from './tools.js'; import { tabOf, kindOf, YARD, SHELF, roomTabs, newOn } from './tabs.js'; import { missing, blocked } from './go.js'; import { feastNow, startWord, stepWord } from './year.js';
const L = G.L; let top, right, tray, floors, gift, money = null, shelfKey = '', freshT, seen = new Set();
export function initHud() { [top, right, floors, tray, gift] = ['stats', 'right', 'floors', 'tray', 'gift'].map(c => el(c)); }
const CATS = [['build', 'Стройка', 'tool:wall'], ['rooms', 'Комнаты', 'room:class'], ['walls', 'На стены', 'window'], ['items', 'Мебель', 'desk'], ['out', 'Улица', 'swing'], ['kids', 'Дети'], ['people', 'Взрослые'], ['plan', 'План']];
// One thing of a shelf: [tool, key, name, picture, price, for each cell, how many are there, how many are needed]
const PRICES = { floor: PRICE.floor, wall: PRICE.wall, door: PRICE.door, stairs: PRICE.stairs }, NAME = { floor: 'Пол', wall: 'Стены', door: 'Дверь' };
const good = ([tool, k, have, n]) => { const D = tool === 'room' ? ROOMS[k] : ITEMS[k] || OUT[k]; return tool === 'item' || tool === 'hang' || tool === 'out' ? [tool, k, D.name, k, D.cost, 0, have, n] : [tool, k, D && k !== 'door' ? D.name : NAME[k], (tool === 'room' ? 'room:' : 'tool:') + k, PRICES[k] ?? PRICE.room, tool === 'floor' || tool === 'wall' || tool === 'room' && k !== 'stairs']; };
const shelfOf = tray => SHELF[tray].filter(t => L.unlocked(t[1])).map(good);

/* ---------- the shelf: one plank, always at the bottom edge ---------- */
// A thing that stands on it: picture, name and price on the front lip.
const thing = (act, c, art, name, sub, more = '', w) => `<button class="thing ${c}" data-do="${act}" style="width:${w || wide(name, sub)}rem"><span class="art">${art}</span><span class="lip"><b>${name}</b>${sub ? `<i>${sub}</i>` : ''}</span>${more}</button>`;
const wide = (name, sub) => Math.max(7.4, name.length * .8 + 1, sub && !/</.test(sub) ? sub.length * .67 + .9 : 0);
// As many as fit side by side; the rest is on the next page.
function pages(list, room) { const out = [[]]; let at = 0; for (const t of list) { if (out.at(-1).length && (at + t.w > room || out.at(-1).length > 7)) { out.push([]); at = 0; } out.at(-1).push(t); at += t.w; } return out; }
function row(list, taken) {
  const all = innerWidth / rem() - 5 - taken; let p = pages(list, all); if (p.length > 1) p = pages(list, all - 9.2);
  if (G.page == null) G.page = Math.max(0, p.findIndex(q => q.some(t => t.mine || L.s.fresh[t.key]))); G.page = Math.max(0, Math.min(p.length - 1, G.page)); p[G.page].forEach(t => L.s.fresh[t.key] && seen.add(t.key)); if (p.length < 2) return p[0].map(t => t.html).join('');
  const prev = `<span class="next">${btn('page:-1', `round ${G.page ? '' : 'off'}`, icon.left)}<span></span></span>`, next = `<span class="next">${btn('page:1', `round ${G.page < p.length - 1 ? '' : 'off'}`, icon.right)}<span>${p.length > 4 ? `${G.page + 1} из ${p.length}` : p.map((_, i) => `<u class="${i === G.page ? 'on' : ''}"></u>`).join('')}</span></span>`;
  return prev + p[G.page].map(t => t.html).join('') + next; // the arrows only turn pages, the cross puts the shelf away
}
// The eraser and undo are not goods: they stand on a small shelf of their own.
const tools = T => '</div></div><div class="plank kit">' + thing('cat:erase', T?.tool === 'erase' ? 'on' : '', pic('tool:erase'), 'Ластик') + thing('undo', `${L.canUndo() || L.canRedo() || G.draft ? '' : 'off'}`, undoPic, 'Отменить');
const fresh = '<em class="new"></em>'; // a small mark on what has opened and was not looked at yet
const sep = '<span class="sep"></span>';
// The line of the open room, small, at its shelf: its name and what one can do with the whole room.
function roomLine(r) {
  const c = L.classOf(r), stop = blocked(r), home = !c && L.isHome(r) && !missing(r) && !stop;
  return `<span class="home"><b class="name">${c ? (L.isF(c) ? 'Нулевой класс ' : 'Класс ') + L.className(c) : ROOMS[r.type].name}</b>${stop ? `<i>${stop}</i>` : ''}${c ? btn('kids_of:' + c.id, 'small', c.kids.slice(0, 2).map(k => who(k.look, c.happy)).join('') + `${c.kids.length} из ${L.places(c).have}`) + btn('toPlan:' + c.id, 'small', 'План') : home ? btn('kids:' + r.id, 'small', 'Позвать детей') : ''}${btn('size:' + r.id, 'small', 'Размер')}</span>`;
}
function drawShelf(T) {
  const was = seen; seen = new Set();
  let h = '', ears = '', low = '', p = G.panel, cl = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0], key = [G.tray, G.room, G.group, p === 'plan' || p === 'people' ? p : ''].join(); const s = L.s;
  if (p === 'plan') h = row([...Object.entries(ACT).map(([k, A]) => ({ w: 7.4, html: thing('card:' + k, '', pic(ACT_PIC[k]), A.name, null, '', 7.4) })), ...s.classes.length ? planTeachers() : []], 0), low = 'two', ears = cl && s.teachers.length && !cl.plan.every(Boolean) ? `<div class="ears"><b class="ear on say">Что будет ${['первым', 'вторым', 'третьим', 'четвёртым', 'пятым', 'шестым'][G.slot]}?</b></div>` : '';
  else if (p === 'kids') { newOn('kids').forEach(k => seen.add(k)); const q = queue(); if (q.say) ears = `<div class="ears"><b class="ear on say">${q.say}</b></div>`; key += JSON.stringify(G.kids); if (q.list.length) h = row(q.list.map(k => { const w = Math.max(9, wide(k.name, k.sub)); return { w, html: thing('accept:' + k.id, 'duo', who(k.look) + pic(k.like), k.name, k.sub, '', w) }; }), 0); low = 'two'; }
  else if (p === 'people') { const jobs = G.side === 'jobs'; if (jobs) newOn('people').forEach(k => seen.add(k)); const l = jobs ? s.workers.map(w => [w, WORKERS[w.role].name]) : s.teachers.map(t => [t, SUBJ[t.subj].name]); if (l.length) ears = `<div class="ears"><b class="ear on say">${jobs ? 'Помогают в школе' : 'Учат в школе'}: ${l.length}</b></div>`; key += G.side; h = row(l.map(([t, sub]) => { const w = Math.max(8, wide(t.name, sub)); return { w, html: thing('ask:fire:' + t.id, '', adult(t), t.name, sub, '', w) }; }), 0), low = 'two'; }
  else if (G.tray) {
    let l, names = 0; const r = G.tray === 'room' && homeRoom();
    const F = G.tray === 'feast' && feastNow(); if (F) { // what there is for this festival: the main thing first, what is in the box costs nothing
      ears = `<div class="ears"><b class="ear on say">${F.name}</b></div>`; l = F.list; key += F.main;
    } else if (G.tray === 'room') { // the shelf of a room: what it needs, furniture, walls, the lunch
      const T = roomTabs(r); if (!T[G.tab]) G.tab = r ? 'need' : 'items'; key = 'room' + G.tab;
      ears = `<div class="ears"><span class="tabs">${TABS.filter(([k]) => T[k]).map(([k, n, th]) => `<button class="ear ${k === G.tab ? 'on' : ''}" data-do="room_tab:${k}">${th ? pic(th) : ''}<b>${n}</b>${k !== G.tab && T[k].some(t => s.fresh[t[1]]) ? fresh : ''}</button>`).join('')}</span>${r ? roomLine(r) : ''}</div>`; l = T[G.tab].map(good);
    } else { l = shelfOf(G.tray);
      if (G.tray === 'out') { const g = YARD.map(([n, th]) => [n, l.filter(t => kindOf(t[1]) === n), null, th]).filter(q => q[1].length); if (g.length > 1 && l.length > 6) { const want = G.want ? tabOf(g, G.want) : -1; if (want >= 0) G.group = want; if (!g[G.group]) G.group = Math.max(0, g.findIndex(q => q[1].some(t => s.fresh[t[1]])));
        names = g.reduce((n, q) => n + q[0].length * .8 + 5.6, 0); ears = `<div class="ears">${g.map(([n, l, , th], i) => `<button class="ear ${i === G.group ? 'on' : ''}" data-do="group:${i}">${pic(th)}<b>${n}</b>${i !== G.group && l.some(t => s.fresh[t[1]]) ? fresh : ''}</button>`).join('')}</div>`; l = g[G.group][1]; } } }
    const cards = F ? l.map(q => feastCard(q, T, s.money)) : G.tray === 'room' && G.tab === 'food' ? lunch() : l.map(t => { const [tool, k, name, th, cost, each, have, n] = t, on = T?.key === k && T.tool === tool, w = wide(name, each ? '5 за клетку' : ''), full = have >= n; return { w, key: k, mine: on, html: thing(`pick:${tool}:${k}`, on ? 'on' : !each && cost > s.money ? 'off' : '', pic(th), name, each ? cost + ' за клетку' : cost ? coins(cost) : 'даром', n ? full ? mark(1) : `<em class="need">${have} из ${n}</em>` : s.fresh[k] ? fresh : '', w) }; });
    h = btn('leave', 'round back', icon.close) + row(cards, 20.5) + tools(T);
    if (names > innerWidth / rem() - 24 - (T ? 12 : 0)) ears = ears.replace('"ears"', '"ears short"'); // not wider than the shelf: only the open tab keeps its word
    if (T && (T.tool === 'item' || T.tool === 'out') && canTurn(T.key)) ears = (ears || '<div class="ears"></div>').replace(/<\/div>$/, `<button class="ear spin" data-do="turn">${icon.turn}Повернуть</button></div>`);
    low = 'two';
  } else {
    const lead = s.teachers[0] || s.cands[0], F = innerWidth / rem() > 70 && feastNow(), have = [...(F ? [['feast', 'Праздник', F.main]] : []), ...CATS.filter(([k]) => L.unlocked(k === 'kids' ? 'open' : 'c:' + k))], tight = { feast: 7.3, build: 6.2, rooms: 6.7, walls: 6.8, items: 5.8, out: 5.3, kids: 5, people: 7.1, plan: 5 }, w = innerWidth / rem() < 70 ? 5.9 : 6.8; // on a narrow screen only the card leads to the festival
    const one = ([k, name, th]) => thing('cat:' + k, '', th ? pic(th) : k === 'plan' ? planPic : k === 'kids' ? who((s.queue[0] || s.classes[0]?.kids[0] || {}).look) : lead ? adult(lead) : '', name, null, newOn(k, floorNow()).length ? fresh : '', F ? tight[k] : w), world = have.filter(q => q[2]), rest = have.filter(q => !q[2]);
    h = world.map(one).join('') + (rest.length ? sep + rest.map(one).join('') : '') + (have.length ? tools(T) : ''); low = 'low';
  }
  const lost = G.draft || document.body.classList.contains('drawing') && drawn(T) || p && !['plan', 'people', 'kids'].includes(p) || !h; tray.className = `tray ${low} ${lost ? 'away' : ''} ${tray.classList.contains('fresh') ? 'fresh' : ''}`;
  if (key + G.page !== shelfKey) { shelfKey = key + G.page; if (was.size) { L.seen([...was].filter(k => !seen.has(k))); G.dirty = true; } tray.classList.remove('fresh'); void tray.offsetWidth; tray.classList.add('fresh'); clearTimeout(freshT); freshT = setTimeout(() => tray.classList.remove('fresh'), 700); }
  G.want = null; if (h) put(tray, `<div class="planks"><div class="goods">${ears}<div class="plank">${h}</div>${/plank kit/.test(h) ? '' : '</div>'}</div>`);
}
function feastCard({ t, tool, name, cost, free, placed, main }, T, money) {
  const on = T?.key === t, sub = free ? 'в коробке: ' + free : placed && main ? 'стоит' : cost, w = Math.max(wide(name, free ? sub : ''), main && !placed ? 8.6 : 0);
  return { w, key: t, mine: on, html: thing(`pick:${tool}:${t}`, on ? 'on' : !free && !(main && placed) && cost > money ? 'off' : '', pic(t), name, free ? 'даром, ' + sub : sub === cost ? coins(cost) : sub, main ? placed ? mark(1) : `<em class="need chief">${icon.star}главная</em>` : placed ? `<em class="need">стоит ${placed}</em>` : '', w) };
}
// The lunch: the dishes, or what is still missing for one. Each card opens the shelf where that is.
function lunch() {
  const card = (act, c, art, name, sub, more) => { const w = wide(name, sub); return { w, html: thing(act, c, art, name, sub, more, w) }; };
  if (L.kitchen()) return Object.entries(FOOD).map(([q, F]) => card('food:' + q, L.s.food === q ? 'chosen' : '', DISH[q], F.name, coins(F.cost), L.s.food === q ? mark(1) : ''));
  const any = role => L.s.workers.some(w => w.role === role), room = k => L.s.rooms.find(r => r.type === k), big = room('kitchen'), own = big || room('dish'), job = (role, name) => ['open:people:jobs', any(role), helper(role), name];
  const need = [['room_tab:need', L.ready('canteen'), pic('room:canteen'), 'Столовая'], [own ? 'room:' + own.id : 'open:rooms:dish', L.ready(big ? 'kitchen' : 'dish'), pic('room:' + (big ? 'kitchen' : 'dish')), 'Кухня'], ['open:out:truck', L.outs(o => o.t === 'truck'), pic('truck'), 'Грузовик'], ...(big ? [job('cook', 'Повар')] : []), job('washer', 'Мойщик')];
  return need.map(([act, ok, art, n], i) => card(act, ok ? 'have' : '', art, n, ok ? 'есть' : i === 4 ? 'поможет повару' : 'пока нет', ok ? mark(1) : '')); // beside a cook the one who washes up is a help, not a must
}
const TABS = [['need', 'Нужно'], ['items', 'Мебель', 'shelf'], ['walls', 'На стены', 'window'], ['guest', 'Для гостя', 'welcome'], ['food', 'Обед', 'table']];
const planTeachers = () => { const c = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0]; return L.s.teachers.filter(t => !(c && L.isF(c) && SUBJ[t.subj].min)).map(t => [t, L.canTeach(c, G.slot, t)]).sort((a, b) => !!b[1].ok - !!a[1].ok).map(([t, ok]) => { const S = SUBJ[t.subj], sub = ok.ok ? t.name : ok.msg, w = Math.max(9.4, wide(S.name, sub)); return { w, html: thing('card:lesson:' + t.id, 'duo ' + (ok.ok ? '' : 'off'), adult(t) + subj(t.subj), S.name, sub, '', w) }; }); };

export function updateHud(dt) {
  if (G.tray === 'feast' && !L.feastShelf().length) G.tray = null;
  const s = L.s, on = G.started; document.body.classList.toggle('playing', on); document.body.dataset.panel = G.panel || ''; if (!on) return title();
  const clock = G.sim.clock, T = G.tool;
  if (money == null || Math.abs(s.money - money) < 1) money = s.money; else money += (s.money - money) * Math.min(1, dt * 7);
  put(top, `<div class="piece still purse">${icon.coin}<b>${num(money)}</b></div>`);
  const pace = Math.max(0, SPEEDS.indexOf(clock.speed || G.speed));
  // the day: the clock with six lessons, stop and go, one button for how fast
  const day = clock.on ? (clock.kind === 'holiday' ? '' : `<div class="piece still clock"><b class="time"></b>${clock.kind === 'school' ? `<span>${Array.from({ length: 6 }, (_, i) => `<u class="${i < clock.slot ? 'gone' : i === clock.slot ? 'now' : ''}"></u>`).join('')}</span>` : clock.kind === 'feast' ? `<b class="step">${stepWord()}</b>` : ''}</div>`) + btn('pause', 'round', clock.speed ? icon.pause : icon.play) + (clock.kind === 'holiday' ? btn('end_day', 'day', 'Закончить день') : btn('speed:' + SPEEDS[(pace + 1) % 3], 'round', icon.speed(pace + 1)))
    : G.eve ? btn('evening', 'day late', icon.moon + 'Вечер') : L.unlocked('day') ? btn('day', 'day sky', icon.sun + startWord()) : '';
  put(right, day + btn('menu', 'round', icon.menu));
  if (clock.on && clock.kind !== 'holiday') { const e = right.querySelector('.time'), m = Math.floor(clock.min / 5) * 5, x = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; if (e.textContent !== x) e.textContent = x; }
  // the storeys, drawn as a little house: the roof shows the school from outside
  const n = s.floors.length, max = n && n < L.MAXF && L.canFloor(n) ? n + 1 : n; let fl = ''; const sick = L.broken();
  if (max > 1 || L.buildings().length > 1) { fl = `<button class="roof ${G.world.view === 'out' ? 'on' : ''}" data-do="view:out"><svg viewBox="0 0 80 40"><path d="M9 34L40 8l31 26z"/></svg></button>`; for (let i = max - 1; i >= 0; i--) fl += `<button class="storey ${G.world.view === i ? 'on' : ''} ${i >= n ? 'new' : ''}" data-do="view:${i}">${i + 1}<i>этаж</i>${G.world.view !== i && sick.some(b => b.f === i) ? spanner : ''}</button>`; }
  put(floors, fl);
  drawShelf(T);
  if (G.refit) { G.refit = false; showSchool(); } // now the height of the board is known
  clearTray(tray); drawGift(); if (G.thanks) drawThanks();
}
// The title is the board, one button and the living school behind them. No shelf.
function title() { tray.className = 'tray away'; }
// What was mended after a call says thank you: five coins and a star fly from it to the purse. Seen from another storey they come out of its button.
function drawThanks() {
  const { n, id } = G.thanks, q = spotOf(id), b = top.getBoundingClientRect(), v = G.world.view, e = q && v !== 'out' && v !== q.f && floors.querySelector(`[data-do="view:${q.f}"]`)?.getBoundingClientRect(); G.thanks = null; if (!q) return;
  const s = e ? { px: e.x + e.width / 2, py: e.y } : G.world.toScreen(q.x, q.f * 2.2 + .8, q.z), x = Math.max(60, Math.min(innerWidth - 60, s.px)), y = Math.max(60, Math.min(innerHeight - 60, s.py)) - 3 * rem(), own = el('gift');
  put(own, Array.from({ length: n + 1 }, (_, i) => `<span class="${i === n ? 'big' : ''}" style="--x:${x + (i % 3) * 34 - 46}px;--y:${y + i % 2 * 22}px;--u:${b.left + 24}px;--v:${b.top + 12}px;animation-delay:${i * 90}ms">${i === n ? icon.star : icon.coin}</span>`).join('')); setTimeout(() => own.remove(), 2600);
}
function drawGift() { // coins fly to the purse from what was given back, or from it to what was built
  if (G.spend) { const b = top.getBoundingClientRect(), { x, y } = G.spend; G.spend = null; put(gift, Array.from({ length: 9 }, (_, i) => `<span style="--x:${b.left + 24}px;--y:${b.top + 12}px;--u:${x + (i % 3) * 40 - 40}px;--v:${y + (i % 2) * 30 - 15}px;animation-delay:${i * 45}ms">${icon.coin}</span>`).join('')); setTimeout(() => put(gift, ''), 1500); }
  if (!G.gift || G.gift.seen) return; G.gift.seen = true; const b = top.getBoundingClientRect(), { x, y } = G.gift;
  put(gift, Array.from({ length: 12 }, (_, i) => `<span style="--x:${x + (i % 4) * 26 - 40}px;--y:${y}px;--u:${b.left + 24}px;--v:${b.top + 12}px;animation-delay:${i * 55}ms">${icon.coin}</span>`).join('') + `<b class="plus" style="left:${b.left + 40}px;top:${Math.max(b.bottom, 4.1 * rem()) + 14}px">+ ${G.gift.n}</b>`);
  setTimeout(() => put(gift, ''), 5200);
}
