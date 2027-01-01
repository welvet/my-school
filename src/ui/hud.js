// Always on the screen: the purse, the day, the shelf with everything one can take, storeys, marks above rooms.
import { ROOMS, ITEMS, OUT, PRICE, SUBJ, ACT, FOOD, WORKERS } from '../data.js';
import { G, SPEEDS, spotOf, aim, floorNow, paused, clearTray, showSchool, rem, homeRoom, goal } from './game.js';
import { el, put, btn, coins, num, icon, mark } from './dom.js';
import { queue } from './kids.js';
import { spanner, pic, who, DISH, helper, adult, planPic, undoPic, subj, ACT_PIC } from './pictures.js';
import { canTurn, drawn } from './tools.js'; import { tabOf, kindOf, YARD, SHELF, roomTabs } from './tabs.js'; import { missing, blocked } from './go.js'; import { taskHere } from './panels.js'; import { feastNow, feastSay, startWord, stepWord } from './year.js';
const L = G.L; let top, right, tray, floors, marks, gift, money = null, shelfKey = '', freshT;
export function initHud() { [marks, top, right, floors, tray, gift] = ['marks', 'stats', 'right', 'floors', 'tray', 'gift'].map(c => el(c)); }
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
  if (G.page == null) G.page = Math.max(0, p.findIndex(q => q.some(t => t.at || t.mine))); G.page = Math.max(0, Math.min(p.length - 1, G.page)); if (p.length < 2) return p[0].map(t => t.html).join('');
  const hot = p.findIndex(q => q.some(t => t.at)), prev = `<span class="next">${btn('page:-1', `round ${G.page ? '' : 'off'} ${hot >= 0 && hot < G.page ? 'hot' : ''}`, icon.left)}<span></span></span>`, next = `<span class="next">${btn('page:1', `round ${G.page < p.length - 1 ? '' : 'off'} ${hot > G.page ? 'hot' : ''}`, icon.right)}<span>${p.length > 4 ? `${G.page + 1} из ${p.length}` : p.map((_, i) => `<u class="${i === G.page ? 'on' : ''}"></u>`).join('')}</span></span>`;
  return prev + p[G.page].map(t => t.html).join('') + next; // the arrows only turn pages, the cross puts the shelf away
}
// The eraser and undo are not goods: they stand on a small shelf of their own.
const tools = T => '</div></div><div class="plank kit">' + thing('cat:erase', T?.tool === 'erase' ? 'on' : '', pic('tool:erase'), 'Ластик') + thing('undo', `${G.oops > performance.now() && L.canUndo() ? 'hot' : ''} ${L.canUndo() || L.canRedo() || G.draft ? '' : 'off'}`, undoPic, 'Отменить');
const sep = '<span class="sep"></span>';
function drawShelf(a, T) {
  let h = '', ears = '', low = '', p = G.panel, cl = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0], key = [G.tray, G.room, G.group, p === 'plan' || p === 'people' ? p : ''].join(); const s = L.s;
  if (p === 'plan') h = row([...Object.entries(ACT).map(([k, A]) => ({ w: 7.4, html: thing('card:' + k, '', pic(ACT_PIC[k]), A.name, null, '', 7.4) })), ...s.classes.length ? planTeachers() : []], 0), low = 'two', key += G.tip ? G.slot : '', ears = cl && s.teachers.length && !cl.plan.every(Boolean) ? `<div class="ears"><b class="ear on say">Что будет ${['первым', 'вторым', 'третьим', 'четвёртым', 'пятым', 'шестым'][G.slot]}?</b></div>` : '';
  else if (p === 'kids') { const q = queue(); if (q.say) ears = `<div class="ears"><b class="ear on say">${q.say}</b></div>`; key += JSON.stringify(G.kids); if (q.list.length) h = row(q.list.map(k => { const w = Math.max(9, wide(k.name, k.sub)); return { w, html: thing('accept:' + k.id, 'duo', who(k.look) + pic(k.like), k.name, k.sub, '', w) }; }), 0); low = 'two'; }
  else if (p === 'people') { const jobs = G.side === 'jobs', l = jobs ? s.workers.map(w => [w, WORKERS[w.role].name]) : s.teachers.map(t => [t, SUBJ[t.subj].name]); if (l.length) ears = `<div class="ears"><b class="ear on say">${jobs ? 'Помогают в школе' : 'Учат в школе'}: ${l.length}</b></div>`; key += G.side; h = row(l.map(([t, sub]) => { const w = Math.max(8, wide(t.name, sub)); return { w, html: thing('ask:fire:' + t.id, '', adult(t), t.name, sub, '', w) }; }), 0), low = 'two'; }
  else if (G.tray) {
    let l, need = null, names = 0; const r = G.tray === 'room' && homeRoom(), has = t => need ? t[1] === need[1] : t[1] === a[1] && (a[0] === G.tray || G.tray === 'room');
    const F = G.tray === 'feast' && feastNow(); if (F) { // what there is for this festival: the main thing first, what is in the box costs nothing
      const R = L.feastReady(); ears = `<div class="ears"><b class="ear on say">${feastSay(F)}</b></div>`; l = F.list; key += F.main; need = [0, a[0] === 'feast' ? a[1] : R.done ? '' : R.main ? '' : F.main]; names = 0;
    } else if (G.tray === 'room') { // the shelf of a room: what it needs, furniture, walls, the lunch
      const T = roomTabs(r), left = r ? T.need.filter(t => t[2] < t[3]).length : 0; if (!T[G.tab]) G.tab = r ? 'need' : 'items'; const own = r && taskHere(r) && goal().point[1], guest = G.tab === 'guest' && T.guest.find(t => t[2] < t[3]); need = guest ? [0, guest[1]] : G.tab === 'guest' ? null : own ? [0, own] : r && missing(r); key = 'room' + G.tab; const on = need && Object.keys(T).find(k => T[k].some(t => t[1] === need[1]));
      ears = `<div class="ears">${TABS.filter(([k]) => T[k]).map(([k, n, th]) => `<button class="ear ${k === G.tab ? 'on' : ''} ${k !== G.tab && !G.tool && (k === on || k === 'guest' && T.guest.some(t => t[2] < t[3]) || k === 'food' && !need && L.ready('canteen') && !L.kitchen()) ? 'hot' : ''}" data-do="room_tab:${k}">${th ? pic(th) : ''}<b>${n}</b>${k === 'need' && left ? `<em>${left}</em>` : ''}</button>`).join('')}</div>`; l = T[G.tab].map(good);
    } else { l = shelfOf(G.tray);
      if (G.tray === 'out') { const g = YARD.map(([n, th]) => [n, l.filter(t => kindOf(t[1]) === n), null, th]).filter(q => q[1].length); if (g.length > 1 && l.length > 6) { const hot = a[1] ? tabOf(g, a[1]) : -1, want = G.want ? tabOf(g, G.want) : -1; if (want >= 0) G.group = want; if (!g[G.group]) G.group = Math.max(0, hot);
        names = g.reduce((n, q) => n + q[0].length * .8 + 5.6, 0); ears = `<div class="ears">${g.map(([n, , , th], i) => `<button class="ear ${i === G.group ? 'on' : ''} ${i !== G.group && i === hot && !T ? 'hot' : ''}" data-do="group:${i}">${pic(th)}<b>${n}</b></button>`).join('')}</div>`; l = g[G.group][1]; } } }
    const away = a[0] && a[0] !== G.tray && a[0] !== 'view' && !['room', 'feast'].includes(G.tray) && !T, cards = F ? l.map(q => feastCard(q, T, has, s.money)) : G.tray === 'room' && G.tab === 'food' ? lunch() : l.map(t => { const [tool, k, name, th, cost, each, have, n] = t, on = T?.key === k && T.tool === tool, w = wide(name, each ? '5 за клетку' : ''), full = have >= n, look = has(t) && !T && !full; return { w, at: look, mine: on, html: thing(`pick:${tool}:${k}`, on ? 'on' : !each && cost > s.money ? 'off' : look ? 'hot' : '', pic(th), name, each ? cost + ' за клетку' : cost ? coins(cost) : 'даром', n ? full ? mark(1) : `<em class="need">${have} из ${n}</em>` : '', w) }; });
    h = btn('leave', 'round back ' + (away ? 'hot' : ''), icon.close) + row(cards, 20.5) + tools(T);
    if (names > innerWidth / rem() - 24 - (T ? 12 : 0)) ears = ears.replace('"ears"', '"ears short"'); // not wider than the shelf: only the open tab keeps its word
    if (T && (T.tool === 'item' || T.tool === 'out') && canTurn(T.key)) ears = (ears || '<div class="ears"></div>').replace(/<\/div>$/, `<button class="ear spin" data-do="turn">${icon.turn}Повернуть</button></div>`);
    low = 'two';
  } else {
    const blank = L.unlocked('c:plan') && s.classes.some(c => c.plan.some(p => !p)), lead = s.teachers[0] || s.cands[0], F = innerWidth / rem() > 70 && feastNow(), have = [...(F ? [['feast', 'Праздник', F.main]] : []), ...CATS.filter(([k]) => L.unlocked(k === 'kids' ? 'open' : 'c:' + k))], tight = { feast: 7.3, build: 6.2, rooms: 6.7, walls: 6.8, items: 5.8, out: 5.3, kids: 5, people: 7.1, plan: 5 }, w = innerWidth / rem() < 70 ? 5.9 : 6.8; // on a narrow screen only the card leads to the festival
    const one = ([k, name, th]) => thing('cat:' + k, a[0] === k && !T || k === 'plan' && blank && a[0] !== 'day' && !a[0] ? 'hot' : '', th ? pic(th) : k === 'plan' ? planPic : k === 'kids' ? who((s.queue[0] || s.classes[0]?.kids[0] || {}).look) : lead ? adult(lead) : '', name, null, '', F ? tight[k] : w), world = have.filter(q => q[2]), rest = have.filter(q => !q[2]);
    h = world.map(one).join('') + (rest.length ? sep + rest.map(one).join('') : '') + (have.length ? tools(T) : ''); low = 'low';
  }
  const lost = G.draft || document.body.classList.contains('drawing') && drawn(T) || p && !['plan', 'people', 'kids'].includes(p) || !h; tray.className = `tray ${low} ${lost ? 'away' : ''} ${tray.classList.contains('fresh') ? 'fresh' : ''}`;
  if (key + G.page !== shelfKey) { shelfKey = key + G.page; tray.classList.remove('fresh'); void tray.offsetWidth; tray.classList.add('fresh'); clearTimeout(freshT); freshT = setTimeout(() => tray.classList.remove('fresh'), 700); }
  G.want = null; if (h) put(tray, `<div class="planks"><div class="goods">${ears}<div class="plank">${h}</div>${/plank kit/.test(h) ? '' : '</div>'}</div>`);
}
function feastCard({ t, tool, name, cost, free, placed, main }, T, has, money) {
  const on = T?.key === t, sub = free ? 'в коробке: ' + free : placed && main ? 'стоит' : cost, w = Math.max(wide(name, free ? sub : ''), main && !placed ? 8.6 : 0), look = has([tool, t]) && !T;
  return { w, at: look, mine: on, html: thing(`pick:${tool}:${t}`, on ? 'on' : !free && !(main && placed) && cost > money ? 'off' : look ? 'hot' : '', pic(t), name, free ? 'даром, ' + sub : sub === cost ? coins(cost) : sub, main ? placed ? mark(1) : `<em class="need chief">${icon.star}главная</em>` : placed ? `<em class="need">стоит ${placed}</em>` : '', w) };
}
// The lunch: the dishes, or what is still missing for one. Each missing card is a door.
function lunch() {
  const card = (act, c, art, name, sub, more) => { const w = wide(name, sub); return { w, html: thing(act, c, art, name, sub, more, w) }; };
  if (L.kitchen()) return Object.entries(FOOD).map(([q, F]) => card('food:' + q, L.s.food === q ? 'chosen' : '', DISH[q], F.name, coins(F.cost), L.s.food === q ? mark(1) : ''));
  const cook = L.s.rooms.find(r => r.type === 'kitchen' || r.type === 'dish'), big = cook?.type === 'kitchen', role = big ? 'cook' : 'washer', any = r => L.s.workers.some(w => w.role === r);
  return [['room_tab:need', L.ready('canteen'), pic('room:canteen'), 'Столовая'], [cook ? 'go:room:' + cook.id : 'go:rooms:dish', L.ready('dish') || L.ready('kitchen'), pic('room:dish'), 'Кухня'], ['go:out:truck', L.outs(o => o.t === 'truck'), pic('truck'), 'Грузовик'], ['go:people:' + role, any(role) || any('washer') && L.ready('dish'), helper(role), big ? 'Повар' : 'Мойщик']].map(([act, ok, art, n]) => card(act, ok ? 'have' : '', art, n, ok ? 'есть' : 'Показать', mark(ok)));
}
const TABS = [['need', 'Нужно'], ['items', 'Мебель', 'shelf'], ['walls', 'На стены', 'window'], ['guest', 'Для гостя', 'welcome'], ['food', 'Обед', 'table']];
const planTeachers = () => { const c = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0]; return L.s.teachers.filter(t => !(c && L.isF(c) && SUBJ[t.subj].min)).map(t => [t, L.canTeach(c, G.slot, t)]).sort((a, b) => !!b[1].ok - !!a[1].ok).map(([t, ok]) => { const S = SUBJ[t.subj], sub = ok.ok ? t.name : ok.msg, w = Math.max(9.4, wide(S.name, sub)), at = G.tip && G.tip.slot === G.slot && G.tip.name === S.name; return { w, at, html: thing('card:lesson:' + t.id, 'duo ' + (at ? 'hot ' : '') + (ok.ok ? '' : 'off'), adult(t) + subj(t.subj), S.name, sub, '', w) }; }); };

export function updateHud(dt) {
  if (G.tray === 'feast' && !L.feastShelf().length) { G.tray = null; G.hint = null; }
  const s = L.s, on = G.started; document.body.classList.toggle('playing', on); document.body.dataset.panel = G.panel || ''; document.body.classList.toggle('home', G.tray === 'room' && !G.panel); if (!on) return title();
  const clock = G.sim.clock, a = aim(), T = G.tool, done = L.progress()?.done;
  if (money == null || Math.abs(s.money - money) < 1) money = s.money; else money += (s.money - money) * Math.min(1, dt * 7);
  put(top, `<div class="piece still purse">${icon.coin}<b>${num(money)}</b></div>`);
  const pace = Math.max(0, SPEEDS.indexOf(clock.speed || G.speed));
  // the day: the clock with six lessons, stop and go, one button for how fast
  const day = clock.on ? (clock.kind === 'holiday' ? '' : `<div class="piece still clock"><b class="time"></b>${clock.kind === 'school' ? `<span>${Array.from({ length: 6 }, (_, i) => `<u class="${i < clock.slot ? 'gone' : i === clock.slot ? 'now' : ''}"></u>`).join('')}</span>` : clock.kind === 'feast' ? `<b class="step">${stepWord()}</b>` : ''}</div>`) + btn('pause', 'round ' + (clock.speed ? '' : 'hot'), clock.speed ? icon.pause : icon.play) + (clock.kind === 'holiday' ? btn('end_day', 'day main', 'Закончить день') : btn('speed:' + SPEEDS[(pace + 1) % 3], 'round', icon.speed(pace + 1)))
    : G.eve ? btn('evening', 'day late hot', icon.moon + 'Вечер') : L.unlocked('day') ? btn('day', `day ${done || !s.classes.length ? '' : 'sky'} ${a[0] === 'day' ? 'hot' : ''}`, icon.sun + startWord()) : '';
  put(right, day + btn('menu', 'round', icon.menu));
  if (clock.on && clock.kind !== 'holiday') { const e = right.querySelector('.time'), m = Math.floor(clock.min / 5) * 5, x = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; if (e.textContent !== x) e.textContent = x; }
  // the storeys, drawn as a little house: the roof shows the school from outside
  const n = s.floors.length, max = n && n < L.MAXF && L.canFloor(n) ? n + 1 : n; let fl = ''; const sick = L.broken();
  if (max > 1 || L.buildings().length > 1) { fl = `<button class="roof ${G.world.view === 'out' ? 'on' : ''}" data-do="view:out"><svg viewBox="0 0 80 40"><path d="M9 34L40 8l31 26z"/></svg></button>`; for (let i = max - 1; i >= 0; i--) fl += `<button class="storey ${G.world.view === i ? 'on' : ''} ${i >= n ? 'new' : ''} ${a[0] === 'view' && a[1] === i ? 'hot' : ''}" data-do="view:${i}">${i + 1}<i>этаж</i>${G.world.view !== i && sick.some(b => b.f === i) ? spanner : ''}</button>`; }
  put(floors, fl);
  drawShelf(a, T);
  if (G.refit) { G.refit = false; showSchool(); } // now the height of the board is known
  clearTray(tray); drawMarks(); drawGift(); if (G.thanks) drawThanks();
}
// The title is the board, one button and the living school behind them. No shelf.
function title() { tray.className = 'tray away'; }
// On the back wall of a room, where nothing stands: what is missing, or an empty class that waits for children.
const onWall = (r, f, w) => { // the free stretch of w cells nearest to the middle
  let best = r.x, bb = 1e9; for (let x = r.x; x <= r.x + r.w - w; x++) { let bad = Math.abs(x + w / 2 - r.x - r.w / 2); for (let i = 0; i < w; i++) if (!L.inRoom(r, x + i, r.z)) bad += 99; else if (L.thingAt(f, x + i, r.z)) bad += 20; if (bad < bb) { bb = bad; best = x; } }
  return G.world.toScreen(best + w / 2, f * 2.2 + 1.1, r.z);
};
function drawMarks() {
  const f = floorNow(), at = x => G.world.toScreen(x, f * 2.2, 10).px, cell = at(21) - at(20), list = paused() || G.tool || G.world.view === 'out' ? [] : L.s.rooms.filter(r => r.f === f && r.type !== 'stairs' && !(G.tray === 'room' && G.room === r.id)).map(r => {
    const m = missing(r), wide = r.w * cell > 10.5 * rem(); if (m) return [r, 'go:room:' + r.id, pic(m[1]) + `<b>${wide ? 'Что нужно?' : '?'}</b>`, wide ? 'go' : ''];
    if (blocked(r)) return [r, 'go:room:' + r.id, pic('door') + `<b>${wide ? 'Что нужно?' : '?'}</b>`, wide ? 'go' : ''];
    return L.isHome(r) && !L.classOf(r) && L.unlocked('open') ? [r, 'kids:' + r.id, wide ? '<b>Позвать детей</b>' : who((L.s.queue[0] || {}).look) + '<b>+</b>', wide ? 'hot go' : 'hot call'] : null;
  }).filter(Boolean);
  const low = tray.getBoundingClientRect().top - 20, side = floors.firstChild && floors.getBoundingClientRect(); // the storey buttons stay free: a mark that would cover them moves down or to the left, whichever is nearer
  put(marks, list.map(([, act, h, c]) => btn(act, 'mark ' + c, h)).join(''));
  list.forEach(([r], i) => { const q = onWall(r, f, Math.min(r.w, marks.children[i].classList.contains('go') ? 4 : 1)), d = marks.children[i]; d.style.left = q.px + 'px'; d.style.top = (Math.abs(q.px - innerWidth / 2) < innerWidth * .32 ? Math.max(q.py, (G.top || 0) + 2 * rem()) : q.py) + 'px'; if (side) { const w = d.offsetWidth / 2 + 14, h = d.offsetHeight / 2 + 6, y = parseFloat(d.style.top), left = q.px + w - side.left, down = side.bottom + h - y; if (left > 0 && down > 0 && y + h > side.top) d.style[left < down ? 'left' : 'top'] = (left < down ? q.px - left : y + down) + 'px'; } const y = document.querySelector('.year').getBoundingClientRect(), W = d.offsetWidth / 2, T = parseFloat(d.style.top); if (parseFloat(d.style.left) - W < y.right + 8 && T - d.offsetHeight / 2 < y.bottom + 6 && T + d.offsetHeight / 2 > y.top) d.style.left = y.right + 8 + W + 'px'; d.style.display = q.py > low || G.world.toScreen(r.x + r.w / 2, f * 2.2, r.z + r.h).py < (G.top || 0) + 3 * rem() ? 'none' : ''; });
}
// What was mended after a call says thank you: five coins and a star fly from it to the purse. Seen from another storey they come out of its button.
function drawThanks() {
  const { n, id } = G.thanks, q = spotOf(id), b = top.getBoundingClientRect(), v = G.world.view, e = q && v !== 'out' && v !== q.f && floors.querySelector(`[data-do="view:${q.f}"]`)?.getBoundingClientRect(); G.thanks = null; if (!q) return;
  const s = e ? { px: e.x + e.width / 2, py: e.y } : G.world.toScreen(q.x, q.f * 2.2 + .8, q.z), x = Math.max(60, Math.min(innerWidth - 60, s.px)), y = Math.max(60, Math.min(innerHeight - 60, s.py)) - 3 * rem(), own = el('gift');
  put(own, Array.from({ length: n + 1 }, (_, i) => `<span class="${i === n ? 'big' : ''}" style="--x:${x + (i % 3) * 34 - 46}px;--y:${y + i % 2 * 22}px;--u:${b.left + 24}px;--v:${b.top + 12}px;animation-delay:${i * 90}ms">${i === n ? icon.star : icon.coin}</span>`).join('')); setTimeout(() => own.remove(), 2600);
}
function drawGift() { // coins fly from the board to the purse, or from the purse to what was built
  if (G.spend) { const b = top.getBoundingClientRect(), { x, y } = G.spend; G.spend = null; put(gift, Array.from({ length: 9 }, (_, i) => `<span style="--x:${b.left + 24}px;--y:${b.top + 12}px;--u:${x + (i % 3) * 40 - 40}px;--v:${y + (i % 2) * 30 - 15}px;animation-delay:${i * 45}ms">${icon.coin}</span>`).join('')); setTimeout(() => put(gift, ''), 1500); }
  if (!G.gift || G.gift.seen) return; G.gift.seen = true; const b = top.getBoundingClientRect(), x = innerWidth / 2;
  put(gift, Array.from({ length: 12 }, (_, i) => `<span style="--x:${x + (i % 4) * 26 - 40}px;--y:${G.top - 40}px;--u:${b.left + 24}px;--v:${b.top + 12}px;animation-delay:${i * 55}ms">${icon.coin}</span>`).join('') + `<b class="plus" style="left:${b.left + 40}px;top:${Math.max(b.bottom, 4.1 * rem()) + 14}px">+ ${G.gift.n}</b>`);
  setTimeout(() => put(gift, ''), 5200);
}
