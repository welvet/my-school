// Always on the screen: the purse, the day, the shelf with everything one can take, storeys, marks above rooms.
import { ROOMS, ITEMS, OUT, PRICE, SUBJ, ACT, WORKERS } from '../data.js';
import { G, aim, floorNow, paused, noDoor, clearTray, showSchool, rem } from './game.js';
import { el, put, btn, coins, num, icon } from './dom.js';
import { pic, adult, planPic, undoPic, subj, ACT_PIC } from './pictures.js';
import { canTurn } from './tools.js'; import { tabOf } from './tabs.js';
const L = G.L; let top, right, tray, floors, marks, gift, money = null, shelfKey = '', freshT;
export function initHud() { [marks, top, right, floors, tray, gift] = ['marks', 'stats', 'right', 'floors', 'tray', 'gift'].map(c => el(c)); }
const CATS = [['build', 'Стройка', 'tool:wall'], ['rooms', 'Комнаты', 'room:class'], ['walls', 'На стены', 'window'], ['items', 'Мебель', 'desk'], ['out', 'Улица', 'swing'], ['people', 'Люди'], ['plan', 'План']];
// The yard by kinds, each fits on one page. A new thing without a kind goes to the games, the roads or the garden.
const YARD = [['Игры', 'swing', 'sandbox swing slide carousel trampoline hopscotch bigchess'], ['Спорт', 'basket', 'stadium rink climb balls basket goal'], ['Сад', 'tree', 'tree flowers vegbed pond fountain seat obin'],
  ['Звери', 'dog', 'dog hedgehog beehotel birdbath moose'], ['Праздник', 'icecream', 'picnic icecream maypole flagpole snowlantern gnome'], ['Дороги', 'busstop', 'path busstop truck cars bikerack postbox']];
// One thing of a category: [tool, key, name, picture, price, how many are missing]
const inTray = {
  build: () => [['floor', 'floor', 'Пол', 'tool:floor', PRICE.floor], ['wall', 'wall', 'Стены', 'tool:wall', PRICE.wall], ['door', 'door', 'Дверь', 'tool:door', PRICE.door], ['room', 'stairs', ROOMS.stairs.name, 'room:stairs', PRICE.stairs]],
  rooms: () => Object.keys(ROOMS).filter(k => k !== 'stairs').map(k => ['room', k, ROOMS[k].name, 'room:' + k, PRICE.room * ROOMS[k].min[0] * ROOMS[k].min[1]]),
  walls: () => { const l = Object.entries(ITEMS).filter(([, D]) => D.place === 'wall').map(([k, D]) => ['hang', k, D.name, k, D.cost, k === 'door' ? L.s.rooms.filter(r => r.f === floorNow() && noDoor(r)).length : 0]); return groups([['Окна и двери', l.filter(t => ITEMS[t[1]].through), null, 'window'], ['Украшения', l.filter(t => !ITEMS[t[1]].through), null, 'poster']]); },
  items: () => { const have = new Set(L.s.rooms.filter(r => r.f === floorNow()).map(r => r.type)); const l = Object.entries(ITEMS).filter(([, D]) => D.place !== 'wall' && (!D.rooms || D.rooms.some(r => have.has(r)))).map(([k, D]) => ['item', k, D.name, k, D.cost, 0]), lack = (i, t) => { const n = [...i]; n[5] = L.s.rooms.filter(r => r.f === floorNow() && (!t || r.type === t)).reduce((n, r) => n + Math.max(0, (ROOMS[r.type].need[i[1]] || 0) - L.have(r, i[1])), 0); return n; };
    return groups([...[...have].filter(t => t !== 'stairs').map(t => [ROOMS[t].name, l.filter(i => ITEMS[i[1]].rooms?.includes(t)).map(i => lack(i, t)).sort((a, b) => first(b[1], t) - first(a[1], t)), t, 'room:' + t]), ['Везде', l.filter(i => !ITEMS[i[1]].rooms).map(i => lack(i)), null, 'plant']]); },
  out: () => { const l = Object.entries(OUT).map(([k, D]) => ['out', k, D.name, k, D.cost]), kind = k => YARD.find(q => q[2].split(' ').includes(k))?.[0] || (OUT[k].road ? 'Дороги' : OUT[k].play ? 'Игры' : 'Сад'); return groups(YARD.map(([n, th]) => [n, l.filter(t => kind(t[1]) === n), null, th])); },
};
const open = ([tool, k]) => tool === 'hang' && k === 'door' || L.unlocked(k);
const groups = l => { l = l.map(([n, t, r, th]) => [n, t.filter(open), r, th]).filter(g => g[1].length); const all = [...new Map(l.flatMap(g => g[1]).map(t => [t[1], t])).values()]; return all.length <= 6 ? all : { l }; };

// On the tab of a room: first what it needs, then what belongs only there, then the rest.
const first = (k, t) => ROOMS[t].need[k] ? 2 : ITEMS[k].rooms.length < 2 ? 1 : 0;

/* ---------- the shelf: one plank, always at the bottom edge ---------- */
// A thing that stands on it: picture, name and price on the front lip.
const thing = (act, c, art, name, sub, more = '', w) => `<button class="thing ${c}" data-do="${act}" style="width:${w || wide(name, sub)}rem"><span class="art">${art}</span><span class="lip"><b>${name}</b>${sub ? `<i>${sub}</i>` : ''}</span>${more}</button>`;
const wide = (name, sub) => Math.max(7.4, name.length * .8 + 1, sub && !/</.test(sub) ? sub.length * .67 + .9 : 0), badge = n => `<em class="need">${n}</em>`;
// As many as fit side by side; the rest is on the next page.
function pages(list, room) { const out = [[]]; let at = 0; for (const t of list) { if (out.at(-1).length && (at + t.w > room || out.at(-1).length > 7)) { out.push([]); at = 0; } out.at(-1).push(t); at += t.w; } return out; }
function row(list, taken) {
  const all = innerWidth / rem() - 5 - taken; let p = pages(list, all); if (p.length > 1) p = pages(list, all - 4.6);
  if (G.page == null) G.page = Math.max(0, p.findIndex(q => q.some(t => t.at || t.mine))); G.page = (G.page + p.length) % p.length;
  const hot = p.findIndex(q => q.some(t => t.at)), next = `<span class="next">${btn('page:1', 'round ' + (hot >= 0 && hot !== G.page ? 'hot' : ''), icon.right)}<span>${p.length > 4 ? `${G.page + 1} из ${p.length}` : p.map((_, i) => `<u class="${i === G.page ? 'on' : ''}"></u>`).join('')}</span></span>`;
  return p[G.page].map(t => t.html).join('') + (p.length > 1 ? next : ''); // one button goes round the pages, the dots show where we are
}
// The eraser and undo are not goods: they stand on a small shelf of their own.
const tools = T => '</div></div><div class="plank kit">' + thing('cat:erase', T?.tool === 'erase' ? 'on' : '', pic('tool:erase'), 'Ластик') + thing('undo', `${G.oops > performance.now() && L.canUndo() ? 'hot' : ''} ${L.canUndo() ? '' : 'off'}`, undoPic, 'Отменить');
const sep = '<span class="sep"></span>';
function drawShelf(a, T) {
  let h = '', ears = '', low = '', p = G.panel, cl = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0], key = [G.tray, G.group, p === 'plan' || p === 'people' ? p : ''].join(); const s = L.s;
  if (p === 'plan') h = row([...Object.entries(ACT).map(([k, A]) => ({ w: 7.4, html: thing('card:' + k, '', pic(ACT_PIC[k]), A.name, null, '', 7.4) })), ...s.classes.length ? planTeachers() : []], 0), low = 'two', ears = cl && s.teachers.length && !cl.plan.every(Boolean) ? `<div class="ears"><b class="ear on say">Что будет ${['первым', 'вторым', 'третьим', 'четвёртым', 'пятым', 'шестым'][G.slot]}?</b></div>` : '';
  else if (p === 'people') h = row([...s.teachers.map(t => [t, SUBJ[t.subj].name]), ...s.workers.map(w => [w, WORKERS[w.role].name])].map(([t, sub]) => { const w = Math.max(8, wide(t.name, sub)); return { w, html: thing('ask:fire:' + t.id, '', adult(t), t.name, sub, '', w) }; }), 0), low = 'two';
  else if (G.tray) {
    let names = 0, l = inTray[G.tray](); const has = t => t[1] === a[1] && (G.tray === a[0] || !a[0] || t[0] === 'item' || t[0] === 'hang');
    if (l.l) { const g = l.l, here = s.rooms.find(r => r.id === G.near)?.type, hot = a[1] && g.some(q => q[1].some(has)) ? tabOf(g, a[1], a[2]) : -1; if (G.want) { const i = tabOf(g, G.want, here); G.want = null; if (i >= 0) G.group = i; } if (G.group == null || !g[G.group]) G.group = hot >= 0 ? hot : Math.max(0, here ? g.findIndex(q => q[2] === here) : g.findIndex(q => q[1].some(t => t[5])));
      names = g.reduce((n, q) => n + q[0].length * .8 + 5.6, 0); ears = `<div class="ears">${g.map(([n, t, , th], i) => `<button class="ear ${i === G.group ? 'on' : ''} ${i !== G.group && (i === hot && !T && !g[G.group][1].some(has) || t.some(q => q[5])) ? 'hot' : ''}" data-do="group:${i}">${pic(th)}<b>${n}</b></button>`).join('')}</div>`; G.kind = g[G.group][2]; l = g[G.group][1]; }
    else { G.kind = null; l = l.filter(open); }
    const away = a[0] && a[0] !== G.tray && a[0] !== 'view' && !T;
    h = btn('leave', 'round back ' + (away ? 'hot' : ''), icon.left) + row(l.map(t => { const [tool, k, name, th, cost, miss] = t, on = T?.key === k && T.tool === tool, w = wide(name); return { w, at: !T && has(t), mine: on, html: thing(`pick:${tool}:${k}`, on ? 'on' : cost > s.money ? 'off' : has(t) && !T ? 'hot' : '', pic(th), name, cost ? coins(cost) : 'даром', miss ? badge(miss) : '', w) }; }), 20.5) + tools(T);
    if (names > innerWidth / rem() - 24 - (T ? 12 : 0)) ears = ears.replace('"ears"', '"ears short"'); // not wider than the shelf: only the open tab keeps its word
    if (T && (T.tool === 'item' || T.tool === 'out') && canTurn(T.key)) ears = (ears || '<div class="ears"></div>').replace(/<\/div>$/, `<button class="ear spin" data-do="turn">${icon.turn}Повернуть</button></div>`);
    low = 'two';
  } else {
    const blank = L.unlocked('c:plan') && s.classes.some(c => c.plan.some(p => !p)), lead = s.teachers[0] || s.cands[0], have = CATS.filter(([k]) => L.unlocked('c:' + k)), w = innerWidth / rem() < 70 ? 6.3 : 7;
    const one = ([k, name, th]) => thing('cat:' + k, a[0] === k && !T || k === 'plan' && blank && a[0] !== 'day' && !a[0] ? 'hot' : '', th ? pic(th) : k === 'plan' ? planPic : lead ? adult(lead) : '', name, null, '', w), world = have.filter(q => q[2]), rest = have.filter(q => !q[2]);
    h = world.map(one).join('') + (rest.length ? sep + rest.map(one).join('') : '') + (have.length ? tools(T) : ''); low = 'low';
  }
  const lost = p && !['plan', 'people', 'room'].includes(p) || !h; tray.className = `tray ${low} ${lost ? 'away' : ''} ${tray.classList.contains('fresh') ? 'fresh' : ''}`;
  if (key + G.page !== shelfKey) { shelfKey = key + G.page; tray.classList.remove('fresh'); void tray.offsetWidth; tray.classList.add('fresh'); clearTimeout(freshT); freshT = setTimeout(() => tray.classList.remove('fresh'), 700); }
  G.want = null; if (h) put(tray, `<div class="planks"><div class="goods">${ears}<div class="plank">${h}</div>${/plank kit/.test(h) ? '' : '</div>'}</div>`);
}
const planTeachers = () => { const c = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0]; return L.s.teachers.filter(t => !(c && L.isF(c) && SUBJ[t.subj].min)).map(t => [t, L.canTeach(c, G.slot, t)]).sort((a, b) => !!b[1].ok - !!a[1].ok).map(([t, ok]) => { const S = SUBJ[t.subj], sub = ok.ok ? t.name : ok.msg, w = Math.max(9.4, wide(S.name, sub)); return { w, html: thing('card:lesson:' + t.id, 'duo ' + (ok.ok ? '' : 'off'), adult(t) + subj(t.subj), S.name, sub, '', w) }; }); };

export function updateHud(dt) {
  const s = L.s, on = G.started; document.body.classList.toggle('playing', on); document.body.classList.toggle('arriving', !!G.follow && !G.panel); document.body.dataset.panel = G.panel || ''; if (!on) return title();
  const clock = G.sim.clock, a = aim(), T = G.tool, done = L.progress()?.done;
  if (money == null || Math.abs(s.money - money) < 1) money = s.money; else money += (s.money - money) * Math.min(1, dt * 7);
  put(top, `<div class="piece still purse">${icon.coin}<b>${num(money)}</b></div>`);
  // the day: the clock with six lessons, stop and go, one button for how fast
  const day = clock.on ? `<div class="piece still clock"><b class="time"></b><span>${Array.from({ length: 6 }, (_, i) => `<u class="${i < clock.slot ? 'gone' : i === clock.slot ? 'now' : ''}"></u>`).join('')}</span></div>` + btn('pause', 'round ' + (clock.speed ? '' : 'hot'), clock.speed ? icon.pause : icon.play) + btn('speed:' + ({ 1: 2, 2: 4, 4: 1 }[clock.speed || G.speed || 1]), 'round', icon.speed({ 1: 1, 2: 2, 4: 3 }[clock.speed || G.speed || 1]))
    : L.unlocked('day') ? btn('day', `day ${done || !s.classes.length ? '' : 'sky'} ${a[0] === 'day' ? 'hot' : ''}`, icon.sun + 'Начать день') : '';
  put(right, day + btn('menu', 'round', icon.menu));
  if (clock.on) { const e = right.querySelector('.time'), m = Math.floor(clock.min / 5) * 5, x = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; if (e.textContent !== x) e.textContent = x; }
  // the storeys, drawn as a little house: the roof shows the school from outside
  const n = s.floors.length, max = s.stairs && L.canFloor(n) && n < L.MAXF ? n + 1 : n; let fl = '';
  if (s.stairs) { fl = `<button class="roof ${G.world.view === 'out' ? 'on' : ''}" data-do="view:out"><svg viewBox="0 0 80 40"><path d="M9 34L40 8l31 26z"/></svg></button>`; for (let i = max - 1; i >= 0; i--) fl += `<button class="storey ${G.world.view === i ? 'on' : ''} ${i >= n ? 'new' : ''} ${a[0] === 'view' && a[1] === i ? 'hot' : ''}" data-do="view:${i}">${i + 1}</button>`; }
  put(floors, fl);
  drawShelf(a, T);
  if (G.refit) { G.refit = false; showSchool(); } // now the height of the board is known
  clearTray(tray); drawMarks(); drawGift();
}
// The title is the board, one button and the living school behind them. No shelf.
function title() { tray.className = 'tray away'; }
// On the back wall of a room, where nothing stands: what is missing, or an empty class that waits for children.
const onWall = (r, f, w) => { // the free stretch of w cells nearest to the middle
  let best = r.x, bb = 1e9; for (let x = r.x; x <= r.x + r.w - w; x++) { let bad = Math.abs(x + w / 2 - r.x - r.w / 2); for (let i = 0; i < w; i++) if (!L.inRoom(r, x + i, r.z)) bad += 99; else if (L.thingAt(f, x + i, r.z)) bad += 20; if (bad < bb) { bb = bad; best = x; } }
  return G.world.toScreen(best + w / 2, f * 2.2 + 1.1, r.z);
};
function drawMarks() {
  const f = floorNow(), list = paused() || G.tool || G.world.view === 'out' ? [] : L.s.rooms.filter(r => r.f === f && r.type !== 'stairs').map(r => {
    if (noDoor(r)) return [r, pic('door') + '<b>?</b>', ''];
    if (!L.furnished(r)) { const k = Object.entries(ROOMS[r.type].need).find(([t, n]) => L.have(r, t) < n)[0]; return [r, pic(k) + '<b>?</b>', '']; }
    return L.isHome(r) && !L.classOf(r) && L.unlocked('open') ? [r, '<b>Открыть</b>', 'hot go'] : null;
  }).filter(Boolean);
  const low = tray.getBoundingClientRect().top - 20;
  put(marks, list.map(([r, h, c]) => btn('room:' + r.id, 'mark ' + c, h)).join(''));
  list.forEach(([r], i) => { const q = onWall(r, f, Math.min(r.w, marks.children[i].classList.contains('go') ? 3 : 1)), d = marks.children[i]; d.style.left = q.px + 'px'; d.style.top = q.py + 'px'; d.style.display = q.py > low ? 'none' : ''; });
}
function drawGift() { // coins fly from the board to the purse
  if (!G.gift || G.gift.seen) return; G.gift.seen = true; const b = top.getBoundingClientRect(), x = innerWidth / 2;
  put(gift, Array.from({ length: 12 }, (_, i) => `<span style="--x:${x + (i % 4) * 26 - 40}px;--y:${G.top - 40}px;--u:${b.left + 24}px;--v:${b.top + 12}px;animation-delay:${i * 55}ms">${icon.coin}</span>`).join('') + `<b class="plus" style="left:${b.left + 40}px;top:${b.bottom + 14}px">+ ${G.gift.n}</b>`);
  setTimeout(() => put(gift, ''), 5200);
}
