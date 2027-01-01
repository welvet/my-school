// Everything a click can do. Buttons carry data-do="name:a:b".
import { ROOMS, SUBJ, WORKERS, FESTIVE } from '../data.js';
import { G, SPEEDS, save, saved, savedUndo, floorNow, showSchool, showSpot, spotOf, photo, goal, roomHere, homeRoom } from './game.js';
import { where, stairsDoor, shellFor, houses, workAt, FIRST } from './go.js'; import { size as newSize, entranceIn, firstFor } from './draft.js';
import { el, put, nudge, btn } from './dom.js';
import { art, who, adult, known, pic } from './pictures.js';
import { play, setSounds, setMusic } from './sound.js';
import { pickTool, drop, turn, buildDraft } from './tools.js';
import { fly, toShelf } from './panels.js'; import { target, likeOf } from './kids.js'; import { mission } from './year.js'; import { missing } from './go.js';
const L = G.L; let toastEl, toastT, bubble, talk = null;
export const hush = () => toastEl?.classList.remove('on');
export const setup = { litter: 'grow', all: '' };
// A message stays until an eight-year-old has read it: at least four seconds.
const readTime = t => Math.max(4000, 1500 + t.length * 130);
export function toast(msg, more, word = 'Вернуть') { toastEl ||= el('toast'); toastEl.innerHTML = `<b>${msg}</b>${more ? btn(more, '', word) : ''}`; toastEl.classList.toggle('more', !!more); toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), readTime(msg)); }
const cls = () => L.s.classes.find(c => c.id === G.cls) || L.s.classes[0];
const show = (panel, arg = null) => { G.tip = null; hush(); G.claimed = -1; G.wait = G.just = null; drop(); G.tray = G.page = null; G.side = ''; G.had = L.progress()?.done ? L.s.task : -1; G.panel = panel; G.arg = arg; };
// The one door: a tip { point, room?, cls? } leads to the very tab, room or class, and a thing that it names is put in the hand.
const cellOf = r => Object.keys(r.cells)[0].split(',').map(Number);
export function go(t) {
  const w = t && where(t, floorNow(), G.near), take = w?.take; if (!w) return play('no');
  { const r = t.room && L.s.rooms.find(r => r.id === +t.room); if (r) workAt(...cellOf(r)); }
  if (w.home === 'day') { if (G.panel) act.close(); play('click'); return nudge(document.querySelector('.day'), 'hop'); }
  if (w.home === 'thing') { play('click'); show(null); const q = spotOf(w.id); if (G.world.view !== q.f) { G.world.setView(q.f); showSchool(26); } showSpot(q.x, q.z, 3, 3); G.point = true; return; }
  if (w.home === 'view') { if (G.panel) show(null); return act.view(w.f); }
  play('click');
  if (w.home === 'size') { show(null); if (w.f !== floorNow() || G.world.view === 'out') { G.world.setView(w.f); showSchool(26); } act.room(w.room); act.size(w.room); G.grown = w.room; return; }
  if (w.home === 'people') { show('people'); G.side = w.side; return; }
  if (w.home === 'kids') { show('kids'); G.kids = w.cls ? { cls: w.cls } : w.room ? { room: w.room } : null; G.kidPage = null; return; }
  if (w.home === 'plan') { if (w.cls) G.cls = w.cls; show('plan'); act.first(); if (w.slot != null) { G.slot = w.slot; G.tip = { cls: cls()?.id, slot: w.slot, name: w.name }; } return; }
  if (take && !G.panel && G.tool?.tool === take[0] && G.tool.key === take[1] && (w.home !== 'room' || w.room === G.room)) return G.point = G.aimed = true; // it is in the hand already: show where
  const key = G.hint; show(null); G.hint = key; if (w.f != null && (w.f !== floorNow() || G.world.view === 'out')) { const far = G.world.view === 'out'; if (!storey(w.f)) return wallFirst(gapUnder(w.f)); G.world.setView(w.f); showSchool(26, !far); }
  const q = take?.[0] === 'room' && shellFor(take[1], floorNow()); if (q) return shellFirst(q, homeOf(take[1])); if (take?.[1] === 'stairs' && doorFirst()) return;
  if (w.home === 'room') { G.tray = 'room'; G.near = G.room = w.room || roomHere()?.id || null; G.tab = w.tab; } else G.tray = w.tray; G.group = G.page = null;
  if (take) { G.want = take[1]; take[0] === 'room' && !roomThere(take[1]) || pickTool(...take); G.point = G.aimed = true; }
}
// A new storey opens at the first visit. False: the walls below have a gap.
const showEntrance = () => { const e = G.move; if (G.world.view !== 0) { G.world.setView(0); showSchool(26); } showSpot(e.x + .5, e.z + .5, 6, 4); };
const storey = v => { if (L.s.floors[v]) return true; const b = houses(v - 1).find(b => L.canFloor(v, b)); if (!b) return false; L.openFloor(v, b); G.dirty = true; play('build'); return true; };
// A press on something broken: the caretaker comes at once. Pressed again it only hops: nothing new to say.
export function fix(id) {
  const r = L.callFix(id); G.dirty = true; if (r.point) { play('no'); return toast('Нужен мастер', 'go:' + r.point.join(':'), 'Нанять'); } if (!r.ok) return;
  play('hop'); if (r.first) { play('pick'); toast(G.sim.clock.on && G.sim.clock.kind !== 'school' ? 'Сегодня отдых. Мастер придёт позже' : 'Мастер бежит!'); }
}
// Something needs all walls first: the camera, the hand and the tool go to the missing piece; when it stands, back to what was wanted.
const homeOf = k => [k === 'floor' || k === 'stairs' ? 'build' : 'rooms', k], shellFirst = (q, then) => q.door ? doorAt(q, then) : wallFirst(q, then);
// Below a new storey: the gap in the house whose stairs lead there.
const gapUnder = v => { const l = houses(v - 1), b = l.find(b => b.stairs.length && L.wallGap(v - 1, b)) || l.find(b => L.wallGap(v - 1, b)); return b ? L.wallGap(v - 1, b) : null; };
// This house has no entrance yet: the same with the door.
function doorAt(q, then) { play('no'); toast(FIRST.door); drop(); G.panel = null; workAt(q.x, q.z); if (G.world.view !== 0) { G.world.setView(0); showSchool(26, true); } G.tray = 'build'; G.group = G.page = null; G.hint = ['build', 'door']; pickTool('door', 'door'); G.after = then || null; G.point = G.aimed = true; }
function wallFirst(q, then) {
  play('no'); toast(FIRST.walls); drop(); G.panel = null; if (!q) return; const { f } = q; workAt(q.x, q.z); if (f !== floorNow() || G.world.view === 'out') { G.world.setView(f); showSchool(26, true); }
  G.tray = 'build'; G.group = G.page = null; G.hint = ['build', 'wall']; pickTool('wall', 'wall'); G.after = then || null; G.point = G.aimed = true;
}
// The stairs would stand where nobody can walk: first the door.
function doorFirst() { const w = stairsDoor(floorNow()); if (!w) return false; toast('Сначала сделай сюда дверь'); G.hint = null; go({ point: ['walls', 'door'], room: w.room, f: w.f }); return true; }
// No place for a new room: nothing goes into the hand, the words say what to do and "Показать" leads there.
const roomThere = k => { if (L.roomFits(k, floorNow())) return true; play('no'); drop(); G.panel = null; G.tray = 'build'; G.group = G.page = null; G.hint = ['build', 'floor']; pickTool('floor', 'floor'); G.after = ['rooms', k]; G.point = G.aimed = true; return false; };
export const MORE = 'Сначала построй ещё пол';
const faceOf = act => document.querySelector(`[data-do="${act}"]`)?.closest('.card').querySelector('.face');
const toDesk = l => requestAnimationFrame(() => requestAnimationFrame(() => l.forEach(([a, id], i) => { const e = document.querySelector(`[data-do="ask:kid:${id}"] .face`), b = e?.getBoundingClientRect(); if (a && b) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 380, delay: i * 70, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1.15)' }); })));
const shown = () => { G.oops = 0; G.sel = null; G.sim.sync(); G.dirty = true; if (floorNow() >= L.s.floors.length) G.world.setView(L.s.floors.length - 1); }; // after a step back or forth
const change = () => { G.sim.sync(); G.dirty = true; };
function begin(state, undo) { L.load(state, undo); workAt(); G.started = true; G.cls = G.hint = null; G.slot = 0; const min = state.min, still = state.still; show(null); G.sim.sync(); G.world.setView(0); showSchool(); G.refit = true; G.sim.clock.speed = G.speed = SPEEDS[0]; if (min) { G.sim.startDay({ min }); if (still) G.sim.clock.speed = 0; } save(); }
// What stands empty when a teacher goes.
const lessonsLeft = id => { const n = L.s.classes.reduce((n, c) => n + c.plan.filter(p => p?.k === 'lesson' && p.t === id).length, 0); return !n ? '' : n === 1 ? '1 урок останется без учителя' : `${n} ${n < 5 ? 'урока' : 'уроков'} останутся без учителя`; };
const asks = {
  fire: id => { const t = [...L.s.teachers, ...L.s.workers].find(t => t.id === id); return { art: adult(t), text: t.name, sub: (SUBJ[t.subj] || WORKERS[t.role]).name, pay: t.pay || WORKERS[t.role].pay, left: lessonsLeft(id), yes: 'Уволить', do() { const r = L.fire(id); play('erase'); change(); toast(r.msg, 'undo'); } }; },
  // o: { art, text, sub, do }
  erase: o => ({ yes: 'Убрать', ...o }),
  closeClass: id => ({ text: `Закрыть класс ${L.className(L.s.classes.find(c => c.id === id))}?`, sub: 'Дети вернутся в очередь', yes: 'Да, закрыть', do() { L.closeClass(L.s.classes.find(c => c.id === id)); play('erase'); change(); } }),
  kid: id => { const c = L.s.classes.find(c => c.kids.some(k => k.id === id)), k = c.kids.find(k => k.id === id); return { art: who(k.look, c.happy), text: k.name, sub: 'Любит: ' + likeOf(k), like: pic(k.like), yes: 'Вернуть в очередь', do() { const r = L.sendBack(id); if (!r.ok) { play('no'); return toast(r.msg); } play('hop'); change(); } }; },
  newGame: () => ({ text: 'Старая школа пропадёт.', yes: 'Начать новую', no: 'Нет, стой', do() { G.back = null; act.create(); } }),
};
export const asking = () => asks[G.arg.what](G.arg.id);

// Asks before a furnished room goes. p: the plan of the eraser, run: what takes it away.
export function sure(p, run) {
  const r = p.rooms[0], c = p.classes?.[0], n = p.things?.length || 0; play('click'); drop(); G.back = [null, null]; G.panel = 'ask';
  G.arg = { what: 'erase', id: { art: pic('room:' + r.type), text: p.rooms.length > 1 ? 'Убрать часть школы?' : c ? `Убрать класс ${L.className(c)}?` : `Убрать: ${ROOMS[r.type].name}?`, sub: c ? 'Дети вернутся в очередь' : n ? 'Вещи тоже уйдут' : '', do: run } };
}

// Far ways are told as an idea, and again only after three days.
const farIdea = () => { const a = L.advice().find(a => a.key === 'far'); if (!a || L.s.seenFar > L.s.day - 3) return null; L.s.seenFar = L.s.day; return { icon: a.icon, go: 'go:' + a.point.join(':'), text: a.point[1] === 'wc' ? 'Туалет далеко. Можно построить ещё' : 'Столовая далеко. Можно построить ещё' }; };
export const act = {
  cat(k) { G.sel = null;
    play('click'); if (k === 'people' || k === 'plan' || k === 'kids') { const was = G.panel === k; show(was ? null : k); if (k === 'plan' && !was) act.first(); if (k === 'kids') G.kids = G.kidPage = null; return; }
    if (k === 'erase') { G.tray = null; G.panel = null; return pickTool('erase'); }
    drop(); G.panel = null; G.group = G.page = null; if (k !== 'items' && k !== 'walls') { G.tray = k; return; } if (G.world.view === 'out') { G.world.setView(0); showSchool(); } G.tray = 'room'; G.room = G.near = roomHere()?.id || null; G.tab = k;
  },
  room_tab(k) { play('click'); if (G.tab !== k) { drop(); G.tab = k; G.page = null; } },
  // A press on a room: its shelf opens, nothing is put into the hand.
  room(id) { const r = L.s.rooms.find(r => r.id === +id); if (!r) return; const same = G.tray === 'room' && G.room === r.id; G.panel = null; G.near = G.room = r.id; workAt(...cellOf(r)); if (same) return; if (G.tool) drop(); G.tray = 'room'; G.tab = r.type === 'canteen' && !missing(r) ? 'food' : 'need'; G.page = null; G.claimed = -1; },
  shut() { play('click'); drop(); G.tray = null; G.hint = null; },
  kids(room) { go({ point: ['kids'], room: +room }); }, kids_of(cls) { go({ point: ['kids'], cls: +cls }); },
  kid_tab(cls, room, grade) { play('click'); G.kids = +cls ? { cls: +cls } : +room ? { room: +room, grade: +grade } : { grade: +grade }; }, kid_page(n) { play('click'); G.kidPage = +n; },
  // The children fly from the queue to their places; the first one opens the class.
  accept(id) {
    const t = target(), from = document.querySelector(`[data-do="accept:${id}"] .face`), r = L.accept(+id, t); if (!r.ok) { play('no'); nudge(document.querySelector(`[data-do="accept:${id}"]`)); return toast(r.msg); }
    G.kids = { cls: r.cls }; G.hint = null; play(r.opened ? 'win' : 'put'); change(); toDesk([[from?.getBoundingClientRect(), +id]]);
  },
  accept_all() {
    const t = target(), at = new Map([...document.querySelectorAll('[data-do^="accept:"]')].map(b => [+b.dataset.do.split(':')[1], b.querySelector('.face').getBoundingClientRect()])), r = L.acceptAll(t); if (!r.ok) { play('no'); return toast(r.msg); }
    G.kids = { cls: r.cls }; G.hint = null; play(r.opened ? 'win' : 'put'); change(); toDesk(r.kids.map(id => [at.get(id), id]));
  },
  group(i) { play('click'); G.group = +i; G.page = 0; }, page(d) { play('click'); G.page = Math.max(0, G.page + +d); },
  turn() { turn(); },
  build() { buildDraft(); },
  // The draft waits for walls or an entrance: to that very place, then back to what was drawn.
  lead() { const d = G.draft, q = d && firstFor(d); if (q) { play('click'); shellFirst(q, homeOf(d.type)); } }, cancel() { play('click'); const id = G.draft?.id; if (id) { drop(); act.sized(id); } else G.draft = null; },
  size(id) { play('click'); const r = L.s.rooms.find(r => r.id === +id); G.panel = null; pickTool('size', r.id); G.draft = newSize(r); }, sized(id) { G.tray = null; act.room(id); const next = G.grown === +id && L.advice().find(a => a.key === 'basin' && a.room === +id && a.point[0] === 'items'); G.grown = null; if (next) go(next); },
  pick(tool, k) {
    play('click'); G.panel = null; G.hint = null;
    const q = tool === 'room' && G.tool?.key !== k && shellFor(k, floorNow()); if (q) return shellFirst(q, homeOf(k)); if (k === 'stairs' && G.tool?.key !== k && doorFirst()) return;
    if (FESTIVE[k]?.main && L.feastReady().main && !G.tool) { const o = L.s.out.find(o => o.t === k), [w, h] = L.dims(k, o.rot); if (G.world.view !== 0) G.world.setView(0); showSpot(o.x + w / 2, o.z + h / 2, w, h); return G.world.hop?.(o.id); } // there is only one: it shows itself
    if (tool === 'room' && G.tool?.key !== k && !roomThere(k)) return; pickTool(tool, k); if (G.tool && (G.tray === 'feast' || G.tab === 'guest' && G.tray === 'room')) { G.hint = [G.tray === 'feast' ? 'feast' : tool === 'hang' ? 'walls' : 'items', k]; G.point = G.aimed = true; } if (tool === 'wall' && G.tool && L.wallGap(floorNow())) G.point = G.aimed = true; },
  back() { if (!G.started) { if (G.panel === 'ask') return act.no(); if (G.panel === 'options') act.start(); return; } if (G.panel === 'ask') return act.no(); if (G.panel === 'evening' || G.panel === 'event' || G.panel === 'trophy') return; if (G.panel) return act.close(); if (G.draft) return act.cancel(); if (G.tool) return drop(); if (G.tray) G.hint = null; G.tray = null; },
  finale() { photo(G.sim); show('trophy'); G.world.setView('out'); G.refit = true; G.sim.party?.(); G.world.fireworks?.(25); play('party'); },
  // The cross on the shelf puts it away, together with what is in the hand. A second click in the same place does nothing.
  leave() { play('click'); if (G.draft) return act.cancel(); drop(); G.hint = G.tray = null; G.calm = performance.now() + 700; },
  close() { play('click'); G.panel = null; G.hint = null; G.news = false; },
  undo() { if (G.draft) return act.cancel(); const why = L.undoMsg(); if (why) { play('no'); return toast(why, !L.canUndo() && L.canRedo() ? 'redo' : ''); } const r = G.sim && L.undo(); if (r) { play('erase'); toast(r.msg || 'Шаг назад', L.canRedo() && !/^Снова/.test(r.msg) ? 'redo' : ''); shown(); } else play('no'); },
  redo() { const why = L.redoMsg(); if (why) { play('no'); return toast(why); } const r = L.redo(); if (!r) return play('no'); play('put'); toast(r.msg || 'Вернули', L.canRedo() ? 'redo' : ''); shown(); },
  view(v) { play('click'); drop(); if (v === 'out') return G.world.setView('out'); v = +v; if (G.hint?.[0] === 'view') G.hint = null; const far = G.world.view === 'out', fresh = !L.s.floors[v]; if (!storey(v)) return wallFirst(gapUnder(v)); G.world.setView(v); far ? showSchool() : showSchool(26, true); if (G.tray === 'room' && !homeRoom()) G.room = roomHere()?.id || null; if (fresh) { G.tray = 'build'; G.group = G.page = null; pickTool('floor', 'floor'); G.point = G.aimed = true; } },
  sounds(n) { setSounds(+n); play('coin'); }, music(n) { setMusic(+n); play('click'); }, // the coin lets you hear how loud it is
  menu() { play('click'); save(); show('menu'); },
  reward() { const n = L.claim(); if (!n) return; play('win'); setTimeout(() => play('coin'), 700); G.dirty = true; G.gift = { n, t: performance.now() }; G.hint = null; G.claimed = G.panel !== 'evening' && L.s.task; if (L.finale?.()) { G.gift = null; act.finale(); } },
  // A button that leads somewhere carries the tip in its name.
  go(k, v, room, cls, f, slot, name) { if (!k) return act.close(); G.hint = ['walls', 'items', 'out', 'build', 'rooms', 'people', 'feast'].includes(k) ? v ? [k, v] : [k] : null; go({ point: v ? [k, v] : [k], room: +room || 0, cls: +cls || 0, ...(f ? { f: +f } : {}), ...(slot ? { slot: +slot, name } : {}) }); },
  show() { if (G.move) return G.point = !showEntrance(); go(goal() || L.nextStep() || L.advice()[0]); },
  // New floor cannot be drawn before the entrance: it is carried aside, then the drawing goes on where it was.
  aside() { const d = G.draft, e = d && entranceIn(d); if (!e) return; play('click'); const { type, f, x, z, w, h } = d; drop(); G.tray = G.panel = null; G.move = { id: e.id, x: e.x, z: e.z, dx: e.dx, dz: e.dz, draft: { type, f, x, z, w, h } }; showEntrance(); G.point = true; },
  stay() { play('click'); G.move = null; },
  // The card of a guest or a festival: to the thing that is wanted next, or only a look.
  mission() { play('click'); const t = mission(); if (!t) return; G.hint = t.point[1] ? t.point : null; go(t); },
  season() { play('click'); G.news = false; show('season'); },
  // Holidays end when the child wants it.
  end_day() { photo(G.sim); if (!G.sim.endNow()) return play('no'); play('click'); act.evening(); },
  // The evening waits until the child has finished: nothing in the hand, no shelf open. Its sign opens it at once.
  evening() { const e = G.eve; if (!e) return; G.eve = null; e.far = farIdea(); show('evening', e); G.hint = null; G.dirty = true; save(); },
  day() {
    if (G.eve) return act.evening();
    const w = L.dayCheck(); if (w) { play('no'); return show('warn', w); } act.start_day();
  },
  start_day() {
    G.event = L.rollEvent(); G.said = null; if (G.event) { play('coin'); G.dirty = true; return show('event'); } act.morning();
  },
  morning() { show(null); G.hint = null; G.world.setView(0); showSchool(26, true);
    if (G.sim.clock.kind === 'school') play('bell'); G.sim.clock.speed = G.speed || SPEEDS[0]; G.sim.startDay(); save(); },
  answer(i) { const r = L.answerEvent(+i); if (!r.ok) { play('no'); return toast(r.msg); } play(r.money < 0 ? 'coin' : 'win'); G.said = r; G.dirty = true; },
  side(k) { G.side = k; G.page = null; play('click'); },
  pause() { const c = G.sim.clock; if (c.speed) { G.speed = c.speed; c.speed = 0; } else c.speed = G.speed || SPEEDS[0]; play('click'); },
  speed(n) { G.speed = +n; if (G.sim.clock.speed) G.sim.clock.speed = +n; play('click'); },
  food(k) { L.s.food = k; play('pick'); G.dirty = true; },
  toPlan(id) { play('click'); G.cls = +id; show('plan'); act.first(); },
  hire(id) { const face = faceOf('hire:' + id); G.hint = null; if (!L.hire(+id).ok) return; play('coin'); change(); toShelf(face); },
  work(role) { if (G.just?.[role] > performance.now()) return; const face = faceOf('work:' + role); G.hint = null; const r = L.hireWorker(role); if (r?.ok === false) { play('no'); return toast(r.msg); } (G.just ||= {})[role] = performance.now() + 3000; play('coin'); change(); toShelf(face); },
  tab(id) { G.cls = +id; play('click'); act.first(); },
  first() { const i = cls()?.plan.findIndex(p => !p) ?? 0; G.slot = i < 0 ? 0 : i; },
  slot(i) { G.slot = +i; play('click'); },
  card(k, t) {
    const from = document.querySelector(`.thing[data-do="card:${k}${t ? ':' + t : ''}"] .art`)?.getBoundingClientRect(), c = cls(), i = G.slot; if (!c) return; const r = L.setPlan(c, i, k === 'lesson' ? { k, t: +t } : { k }); if (!r.ok) { play('no'); return toast(r.msg); } play('put'); if (G.tip?.slot === i) G.tip = null; G.dirty = true; fly(from, i); const next = c.plan.findIndex((p, j) => j > i && !p); G.slot = next > 0 ? next : Math.min(5, i + 1);
  },
  clear(i) { L.setPlan(cls(), +i, null); G.slot = +i; play('erase'); G.dirty = true; },
  ask(what, id) { play('click'); drop(); G.back = [G.panel, G.arg]; G.panel = 'ask'; G.arg = { what, id: +id }; },
  yes() { const a = asking(), b = G.back; [G.panel, G.arg] = b; a.do(); G.dirty = true; }, no() { play('click'); [G.panel, G.arg] = G.back; },
  next() { play('click'); G.panel = null; }, 
  options() { play('click'); G.panel = 'options'; }, set(k, v) { setup[k] = v; play('click'); },
  start() { play('click'); G.panel = 'start'; },
  new_game() { play('click'); saved() ? act.ask('newGame', 0) : act.create(); },
  create() { play('win'); begin(L.newState({ litter: setup.litter, all: !!setup.all })); },
  resume() { play('win'); begin(saved(), savedUndo()); },
  think(id) { const a = G.sim.agents.find(q => q.id === id), t = G.sim.thought(id); if (a && t && !a.veil) talk = { a, t: readTime(t.text) / 1000 }, bubble ||= el('bubble'), put(bubble, `${known(t.icon) ? `<span class="art">${art(t.icon)}</span>` : ''}${t.text}`); },
};
export function updateBubble(dt) {
  if (!bubble) return; if (talk && ((talk.t -= dt) < 0 || talk.a.hidden || talk.a.veil || talk.a.f !== floorNow() || G.panel)) talk = null;
  bubble.style.display = talk ? 'flex' : 'none'; if (!talk) return;
  const a = talk.a, p = G.world.toScreen(a.x, a.y + 1.15, a.z); bubble.style.transform = `translate(${p.px}px,${p.py}px) translate(-50%,-100%)`;
}
let spot = [0, 0]; // where the last button was pressed
// Is it the second click of an impatient pair, in the place where a button was a moment ago? The canvas and new buttons do not answer it.
export const again = e => performance.now() - spot[2] < 450 && Math.hypot(e.clientX - spot[0], e.clientY - spot[1]) < 24;
addEventListener('click', e => { const b = e.target.closest?.('[data-do]'); if (!b || b.disabled || G.calm > performance.now() && Math.hypot(e.clientX - spot[0], e.clientY - spot[1]) < 60) return;
  // An impatient second click must not press the button that has just come to the same place.
  const now = performance.now(), same = spot[3] === b.dataset.do; if (!same && again(e)) return; spot = [e.clientX, e.clientY, now, b.dataset.do]; const [n, ...a] = b.dataset.do.split(':'); b.blur();
  if (b.classList.contains('off') && n !== 'card' && n !== 'undo') { play('no'); nudge(b); return (n === 'pick' || n === 'build' && G.draft?.plan.poor) && nudge(document.querySelector('.purse'), 'hop'); } act[n]?.(...a); });
