// Always on the screen: task board, money, clock, big buttons, trays, floors, marks above rooms.
import { ROOMS, ITEMS, OUT, PRICE, TASKS } from '../data.js';
import { G, aim, floorNow, paused, noDoor, clearTray, showSchool } from './game.js';
import { el, put, btn, coins, icon, feel, $ } from './dom.js';
import { thumb } from './parts.js';
import { canSpeak } from './sound.js';
import { canTurn } from './tools.js';
const L = G.L; let top, chalk, right, bar, tray, floors, marks, gift, money = null, was = {};
export const pic = k => `<img src="${thumb(k)}" alt="" draggable="false">`;
export function initHud() { marks = el('marks'); const line = el('top'); [top, chalk, right] = ['stats', 'chalk', 'right'].map(c => el(c, line)); [floors, tray, bar, gift] = ['floors', 'tray', 'bar', 'gift'].map(c => el(c)); }
const CATS = [['build', 'Стройка', 'tool:wall'], ['rooms', 'Комнаты', 'room:class'], ['walls', 'На стены', 'window'], ['items', 'Мебель', 'desk'], ['out', 'Улица', 'swing'], ['people', 'Люди', null], ['plan', 'План', null]];
const inTray = {
  build: () => [['floor', 'floor', 'Пол', 'tool:floor', PRICE.floor], ['wall', 'wall', 'Стены', 'tool:wall', PRICE.wall], ['door', 'door', 'Дверь', 'tool:door', PRICE.door], ['room', 'stairs', ROOMS.stairs.name, 'room:stairs', PRICE.stairs]],
  rooms: () => Object.keys(ROOMS).filter(k => k !== 'stairs').map(k => ['room', k, ROOMS[k].name, 'room:' + k, PRICE.room * ROOMS[k].min[0] * ROOMS[k].min[1]]),
  walls: () => { const l = Object.entries(ITEMS).filter(([, D]) => D.place === 'wall').map(([k, D]) => ['hang', k, D.name, k, D.cost, k === 'door' ? L.s.rooms.filter(r => r.f === floorNow() && noDoor(r)).length : 0]); return groups([['Окна и двери', 'door', l.filter(t => ITEMS[t[1]].through)], ['Украшения', 'poster', l.filter(t => !ITEMS[t[1]].through)]]); },
  items: () => { const have = new Set(L.s.rooms.filter(r => r.f === floorNow()).map(r => r.type)); const l = Object.entries(ITEMS).filter(([, D]) => D.place !== 'wall' && (!D.rooms || D.rooms.some(r => have.has(r)))).map(([k, D]) => ['item', k, D.name, k, D.cost, L.s.rooms.filter(r => r.f === floorNow()).reduce((n, r) => n + Math.max(0, (ROOMS[r.type].need[k] || 0) - L.have(r, k)), 0)]);
    return groups([...[...have].filter(t => t !== 'stairs').map(t => [ROOMS[t].name, 'room:' + t, l.filter(i => ITEMS[i[1]].rooms?.includes(t)), t]), ['Везде', 'plant', l.filter(i => !ITEMS[i[1]].rooms)]]); },
  out: () => { const l = Object.entries(OUT).map(([k, D]) => ['out', k, D.name, k, D.cost]), kind = k => OUT[k].road || OUT[k].paint ? 2 : OUT[k].play || OUT[k].use ? 0 : 1; return groups([['Игры', 'swing', 0], ['Красота', 'tree', 1], ['Дороги', 'busstop', 2]].map(([n, th, i]) => [n, th, l.filter(t => kind(t[1]) === i)])); },
};
// A tray is one row of big tiles. More of them come in groups with a tab each, and in pages with arrows.
const PAGE = 7, open = ([tool, k]) => { return tool === 'hang' && k === 'door' || L.unlocked(k); };
const groups = l => { l = l.map(([n, th, t, r]) => [n, th, t.filter(open), r]).filter(g => g[2].length); const all = [...new Map(l.flatMap(g => g[2]).map(t => [t[1], t])).values()]; return all.length <= PAGE ? all : { l }; };
function drawTray(a, T) {
  if (!G.tray) return put(tray, ''); let L0 = inTray[G.tray](), tabs = '';
  const has = t => t[1] === a[1] && !T;
  if (L0.l) { const l = L0.l, hot = l.findIndex(g => g[2].some(has)), here = L.s.rooms.find(r => r.id === G.near)?.type; if (G.group == null || !l[G.group]) G.group = hot >= 0 ? hot : Math.max(0, here ? l.findIndex(g => g[3] === here) : l.findIndex(g => g[2].some(q => q[5])));
    tabs = `<div class="groups">${l.map(([n, th, t], i) => btn('group:' + i, `${i === G.group ? 'on' : ''} ${i !== G.group && hot >= 0 && !l[G.group][2].some(has) && i === hot ? 'pulse' : ''}`, pic(th) + `<span>${n}</span>` + (i !== G.group && t.some(q => q[5]) ? '<em class="dot">!</em>' : ''))).join('')}</div>`; G.kind = l[G.group][3]; L0 = l[G.group][2]; }
  else { G.kind = null; L0 = L0.filter(open); }
  const n = Math.ceil(L0.length / PAGE), at = L0.findIndex(has); if (G.page == null) G.page = Math.max(0, Math.floor(at / PAGE)); G.page = Math.max(0, Math.min(G.page, n - 1));
  const arrow = (d, ic) => n > 1 ? btn('page:' + d, 'tile arrow ' + (at >= 0 && Math.sign(Math.floor(at / PAGE) - G.page) === d ? 'pulse' : ''), ic, G.page + d < 0 || G.page + d >= n) : '';
  put(tray, tabs + `<div class="tiles">${arrow(-1, icon.left)}${L0.slice(G.page * PAGE, G.page * PAGE + PAGE).map(([tool, k, name, th, cost, miss]) => btn(`pick:${tool}:${k}`, `tile ${T?.key === k ? 'on' : ''} ${a[1] === k && !T ? 'pulse' : ''}`, pic(th) + `<span>${name}</span>` + (cost ? coins(cost) : '') + (miss ? `<em class="dot">${miss}</em>` : ''))).join('')}${arrow(1, icon.right)}${T && (T.tool === 'item' || T.tool === 'out') && canTurn(T.key) ? btn('turn', 'tile turnit', icon.turn + '<b>R</b>') : ''}</div>`);
}
export function updateHud(dt) {
  const s = L.s, on = G.started; document.body.classList.toggle('playing', on); document.body.classList.toggle('arriving', !!G.follow && !G.panel); if (!on) return;
  const clock = G.sim.clock, a = aim(), T = G.tool;
  if (money == null || Math.abs(s.money - money) < 1) money = s.money; else money += (s.money - money) * Math.min(1, dt * 7);
  put(top, `<div class="chip big">${icon.coin}<b>${Math.round(money)}</b></div><div class="chip">${icon.kids}<b>${L.kids()}</b></div>${s.classes.length ? `<div class="chip"><i>${feel(L.avgHappyStars(), L.avgStars())}</i>${icon.star}<b>${L.avgStars()}</b></div>` : ''}`);
  const t = L.task(), p = L.progress();
  const going = t && !p.done && clock.on && /звёзд|чист|день/i.test(t.text); // these are counted only in the evening
  if (t) put(chalk, `<div class="board ${p.done ? 'won' : ''}">${canSpeak() ? btn('say', 'say', icon.read) : ''}<div class="what"><b>${t.text}</b><div class="steps">${p.done ? '' : p.b > 1 && p.b <= 8 ? `<span class="ticks">${Array.from({ length: p.b }, (_, i) => `<u class="${i < p.a ? 'ok' : ''}">${i < p.a ? icon.check : ''}</u>`).join('')}</span>` : p.b > 8 ? `<span class="line"><u style="width:${p.a / p.b * 100}%"></u><em>${p.a} из ${p.b}</em></span>` : ''}${going ? `<span class="line"><u style="width:${Math.round((clock.min - 450) / 400 * 20) * 5}%"></u><em>День идёт. Жди вечера</em></span>` : ''}</div></div>${p.done ? btn('reward', 'reward pulse', 'Забрать ' + coins(t.pay)) : `<span class="prize">${coins(t.pay)}</span>`}</div>`);
  else put(chalk, `<div class="board">${icon.cup}<b>Школа готова. Строй дальше</b></div>`);
  // day
  const day = clock.on ? `<div class="clock"><b class="time"></b><span class="slots">${Array.from({ length: 6 }, (_, i) => `<u class="${i < clock.slot ? 'gone' : i === clock.slot ? 'now' : ''}"></u>`).join('')}</span></div>` + '<div class="speeds">' + btn('pause', 'sq ' + (clock.speed ? '' : 'on'), icon.pause) + `${[1, 2, 4].map(n => btn('speed:' + n, 'sq ' + (clock.speed === n ? 'on' : ''), icon['fast' + n])).join('')}</div>`
    : L.unlocked('day') ? btn('day', 'day ' + (a[0] === 'day' && !G.panel ? 'pulse' : ''), icon.sun + `<span>Начать день ${s.day}</span>`) : `<div class="chip">День<b>${s.day}</b></div>`;
  put(right, day + btn('menu', 'sq grey', icon.menu));
  if (clock.on) { const e = right.querySelector('.time'), m = Math.floor(clock.min / 5) * 5, x = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; if (e.textContent !== x) e.textContent = x; }
  // floors
  const n = s.floors.length, max = s.stairs && L.canFloor(n) && n < L.MAXF ? n + 1 : n; let fl = '';
  if (s.stairs) { fl = btn('view:out', 'sq fl ' + (G.world.view === 'out' ? 'on' : ''), icon.house); for (let i = max - 1; i >= 0; i--) fl += btn('view:' + i, `sq fl ${G.world.view === i ? 'on' : ''} ${a[0] === 'view' && a[1] === i ? 'new pulse' : ''}`, i + 1); }
  put(floors, fl + btn('zoom:1', 'sq grey', icon.plus) + btn('zoom:-1', 'sq grey', icon.minus));
  // big buttons
  const lead = s.teachers[0]?.look, hot = k => a[0] === k && G.tray !== k && G.panel !== k && !(T && G.tray === k) ? 'pulse' : '';
  const blank = L.unlocked('c:plan') && s.classes.some(c => c.plan.some(p => !p));
  put(bar, CATS.map(([k, name, th]) => !L.unlocked('c:' + k) ? '<span class="later"></span>' : btn('cat:' + k, `cat c-${k} ${hot(k)} ${G.tray === k || G.panel === k ? 'on' : ''}`, (th ? pic(th) : k === 'plan' ? icon.plan : `<span class="kidsic">${icon.kids}</span>`) + `<span>${name}</span>` + (k === 'plan' && blank ? '<em class="dot">!</em>' : ''))).join('')
    + (L.unlocked('c:build') ? '<div class="gap"></div>' + btn('cat:erase', 'cat c-erase ' + (T?.tool === 'erase' ? 'on' : ''), pic('tool:erase') + '<span>Снести</span>') + btn('undo', 'cat c-undo ' + (G.oops > performance.now() && L.canUndo() ? 'pulse' : ''), icon.undo + '<span>Отменить</span>', !L.canUndo()) : ''));
  drawTray(a, T);
  tray.style.display = G.tray ? 'flex' : 'none';
  tray.classList.toggle('slim', !!T || !!G.placed); // a lower strip while something is being placed; Esc or the big button brings the whole tray back
  if (G.refit) { G.refit = false; showSchool(); } // now the height of the board is known
  clearTray(tray); drawMarks(); drawGift();
}
// On the back wall of a room, where nothing stands: what is missing, or an empty class that waits for children.
const onWall = (r, f, w) => { // the free stretch of w cells nearest to the middle
  let best = r.x, bb = 1e9; for (let x = r.x; x <= r.x + r.w - w; x++) { let bad = Math.abs(x + w / 2 - r.x - r.w / 2); for (let i = 0; i < w; i++) if (!L.inRoom(r, x + i, r.z)) bad += 99; else if (L.thingAt(f, x + i, r.z)) bad += 20; if (bad < bb) { bb = bad; best = x; } }
  return G.world.toScreen(best + w / 2, f * 2.2 + 1.1, r.z);
};
function drawMarks() {
  const f = floorNow(), list = paused() || G.tool || G.world.view === 'out' ? [] : L.s.rooms.filter(r => r.f === f && r.type !== 'stairs').map(r => {
    if (noDoor(r)) return [r, pic('door') + '<b>?</b>', ''];
    if (!L.furnished(r)) { const k = Object.entries(ROOMS[r.type].need).find(([t, n]) => L.have(r, t) < n)[0]; return [r, pic(k) + '<b>?</b>', '']; }
    return r.type === 'class' && !L.classOf(r) && L.unlocked('open') ? [r, '<b>Открыть</b>', 'pulse go'] : null;
  }).filter(Boolean);
  const low = (G.tray ? tray : bar).getBoundingClientRect().top - 20;
  put(marks, list.map(([r, h, c]) => btn('room:' + r.id, 'mark ' + c, h)).join(''));
  list.forEach(([r], i) => { const q = onWall(r, f, Math.min(r.w, marks.children[i].classList.contains('go') ? 3 : 1)), d = marks.children[i]; d.style.left = q.px + 'px'; d.style.top = q.py + 'px'; d.style.display = q.py > low ? 'none' : ''; });
}
function drawGift() { // coins fly from the board to the purse
  if (!G.gift || G.gift.seen) return; G.gift.seen = true; const a = chalk.getBoundingClientRect(), b = top.getBoundingClientRect();
  put(gift, Array.from({ length: 12 }, (_, i) => `<span style="--x:${a.left + a.width * .5 + (i % 4) * 26}px;--y:${a.bottom - 40}px;--u:${b.left + 24}px;--v:${b.top + 12}px;animation-delay:${i * 55}ms">${icon.coin}</span>`).join('') + `<b class="plus" style="left:${b.left + 40}px;top:${b.bottom + 14}px">+ ${G.gift.n}</b>`);
  setTimeout(() => put(gift, ''), 2200);
}
