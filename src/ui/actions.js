// Everything a click can do. Buttons carry data-do="name:a:b".
import { ROOMS, WORKERS, ACT } from '../data.js';
import { G, save, saved, floorNow, paused, showSchool } from './game.js';
import { el, put } from './dom.js';
import { play, speak, toggleSound } from './sound.js';
import { pickTool, drop } from './tools.js';
const L = G.L; let toastEl, toastT, bubble, talk = null;
export const hush = () => toastEl?.classList.remove('on');
export const setup = { litter: 'grow', all: '' };
export function toast(msg) { toastEl ||= el('toast'); toastEl.textContent = msg; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }
const room = () => L.s.rooms.find(r => r.id === G.arg), cls = () => L.s.classes.find(c => c.id === G.cls) || L.s.classes[0];
const show = (panel, arg = null) => { drop(); G.tray = null; G.panel = panel; G.arg = arg; };
const change = () => { G.sim.sync(); G.dirty = true; };
function begin(state) { L.load(state); G.started = true; G.cls = null; G.slot = 0; show(null); G.sim.sync(); G.world.setView(0); showSchool(); save(); }
const asks = {
  eraseRoom: id => ({ text: 'Убрать со всей мебелью?', yes: 'Убрать', do() { const r = L.s.rooms.find(q => q.id === id), i = L.itemsIn(r); let c = [r.x, r.z]; for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) if (!i.some(q => L.thingAt(r.f, x, z))) c = [x, z]; for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) if (!L.thingAt(r.f, x, z)) c = [x, z]; const p = L.erase(r.f, ...c); play(p.ok ? 'erase' : 'no'); if (!p.ok) toast(p.msg); } }),
  fire: id => ({ text: `${[...L.s.teachers, ...L.s.workers].find(t => t.id === id)?.name} уйдёт из школы?`, yes: 'Да, уйдёт', do() { L.fire(id); play('erase'); change(); } }),
  closeClass: id => ({ text: 'Класс уйдёт из школы?', yes: 'Да, уйдёт', do() { L.closeClass(L.s.classes.find(c => c.id === id)); play('erase'); change(); } }),
  newGame: () => ({ text: 'Старая школа пропадёт.', yes: 'Начать новую', no: 'Нет, стой', do() { G.back = null; act.create(); } }),
};
export const asking = () => asks[G.arg.what](G.arg.id);

export const act = {
  cat(k) {
    play('click'); if (k === 'people' || k === 'plan') { const was = G.panel === k; show(was ? null : k); if (k === 'plan' && !was) act.first(); return; }
    if (k === 'erase') { G.tray = null; G.panel = null; return pickTool('erase'); }
    drop(); G.panel = null; G.tray = G.tray === k ? null : k; if (G.tray === 'out' && G.world.stats().distance < 40) showSchool(44); // room for the yard
    if (G.tray && G.tray !== 'out' && L.cells(0)) showSchool(34, true);
  },
  pick(tool, k) { play('click'); G.panel = null; pickTool(tool, k); },
  back() { if (!G.started) { if (G.panel === 'options') G.panel = 'start'; return; } if (G.panel === 'ask') return act.no(); if (G.panel === 'evening' || G.panel === 'event') return; if (G.panel) return act.close(); if (G.tool) return drop(); G.tray = null; },
  close() { play('click'); G.panel = null; },
  undo() { if (G.sim && L.undo()) { play('erase'); G.dirty = true; if (floorNow() >= L.s.floors.length) G.world.setView(L.s.floors.length - 1); } else play('no'); },
  view(v) { play('click'); drop(); if (v === 'out') return G.world.setView('out'); v = +v; if (!L.s.floors[v]) { if (!L.canFloor(v)) return toast('Сначала достань стены'); L.openFloor(v); G.dirty = true; play('build'); } G.world.setView(v); },
  zoom(d) { G.world.zoom(d > 0 ? 1.25 : .8, innerWidth / 2, innerHeight / 2); },
  mute() { toggleSound(); play('click'); }, say() { speak(L.task()?.text || ''); },
  menu() { play('click'); save(); show('menu'); },
  reward() { const n = L.claim(); if (!n) return; play('win'); setTimeout(() => play('coin'), 700); G.dirty = true; G.gift = { n, t: performance.now() }; if (G.panel !== 'evening') G.panel = null; drop(); G.tray = null; },
  day() {
    if (!L.s.classes.length && L.s.money > 300) { play('no'); return toast('Сначала открой класс'); }
    if (L.s.classes.length && !L.s.classes.some(c => c.plan.some(p => p?.k === 'lesson'))) { play('no'); toast('Сначала составь план'); show('plan'); return act.first(); }
    G.event = L.rollEvent(); G.said = null; if (G.event) { play('coin'); G.dirty = true; return show('event'); } act.morning();
  },
  morning() { show(null); // the first day is seen from close by
    if (L.s.day === 1) { G.world.setView(0); showSchool(); }
    play('bell'); G.sim.clock.speed ||= 1; G.sim.startDay(); save(); },
  answer(i) { const r = L.answerEvent(+i); if (!r.ok) { play('no'); return toast(r.msg); } play('win'); G.said = r; G.dirty = true; },
  pause() { const c = G.sim.clock; if (c.speed) { G.speed = c.speed; c.speed = 0; } else c.speed = G.speed || 1; play('click'); },
  speed(n) { G.sim.clock.speed = +n; play('click'); },
  room(id) { show('room', +id); G.world.view !== floorNow() && G.world.setView(0); const r = room(), p = G.world.toScreen(r.x, r.f * 2.2, r.z); if (p.px < innerWidth * .32) { G.eye = G.world.ground(innerWidth / 2, innerHeight / 2); G.world.focus(r.x + r.w / 2 - 3, G.eye.wz); } },
  furnish(id) { const r = L.s.rooms.find(q => q.id === +id), p = L.furnish(r); play(p.ok ? 'build' : 'no'); if (!p.ok) toast(p.msg); G.dirty = true; },
  open(g) { const c = L.openClass(room(), +g); if (!c) return play('no'); play('win'); G.cls = c.id; change(); },
  food(k) { L.s.food = k; play('pick'); G.dirty = true; },
  toPlan(id) { play('click'); G.cls = +id; show('plan'); act.first(); },
  hire(id) { L.hire(+id); play('coin'); change(); }, work(role) { L.hireWorker(role); play('coin'); change(); },
  tab(id) { G.cls = +id; play('click'); act.first(); },
  first() { const i = cls()?.plan.findIndex(p => !p) ?? 0; G.slot = i < 0 ? 0 : i; },
  slot(i) { G.slot = +i; play('click'); },
  card(k, t) {
    const c = cls(), i = G.slot; if (!c) return; if (k === 'lesson') { const p = L.canTeach(c, i, L.teacherById(+t)); if (!p.ok) { play('no'); return toast(p.msg); } }
    c.plan[i] = k === 'lesson' ? { k, t: +t } : { k }; play('put'); G.dirty = true; const next = c.plan.findIndex((p, j) => j > i && !p); G.slot = next > 0 ? next : Math.min(5, i + 1);
  },
  auto() { if (!L.s.teachers.length) { play('no'); return toast('Сначала найми учителя'); } L.autoPlan(cls()); play('win'); G.dirty = true; },
  ask(what, id) { play('click'); drop(); G.back = [G.panel, G.arg]; G.asked = what; G.panel = 'ask'; G.arg = { what, id: +id }; },
  yes() { const a = asking(), b = G.back; [G.panel, G.arg] = b; const w = G.asked; a.do(); G.dirty = true; if (w === 'eraseRoom') pickTool('erase'); }, no() { play('click'); [G.panel, G.arg] = G.back; if (G.asked === 'eraseRoom') pickTool('erase'); },
  next() { play('click'); G.panel = null; }, 
  options() { play('click'); G.panel = 'options'; }, set(k, v) { setup[k] = v; play('click'); },
  start() { play('click'); G.panel = 'start'; },
  go() { play('click'); saved() ? act.ask('newGame', 0) : act.create(); },
  create() { play('win'); begin(L.newState({ litter: setup.litter, all: !!setup.all })); },
  resume() { play('win'); begin(saved()); },
  think(id) { const a = G.sim.agents.find(q => q.id === id), t = G.sim.thought(id); if (a && t) talk = { a, t: 3 }, bubble ||= el('bubble'), put(bubble, `<i>${t.icon}</i>${t.text}`); },
};
export function updateBubble(dt) {
  if (!bubble) return; if (talk && ((talk.t -= dt) < 0 || talk.a.hidden || talk.a.f !== floorNow() || G.panel)) talk = null;
  bubble.style.display = talk ? 'flex' : 'none'; if (!talk) return;
  const a = talk.a, p = G.world.toScreen(a.x, a.y + 1.15, a.z); bubble.style.transform = `translate(${p.px}px,${p.py}px) translate(-50%,-100%)`;
}
addEventListener('click', e => { const b = e.target.closest?.('[data-do]'); if (!b || b.disabled) return; const [n, ...a] = b.dataset.do.split(':'); act[n]?.(...a); b.blur(); });
