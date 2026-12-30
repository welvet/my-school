// Everything a click can do. Buttons carry data-do="name:a:b".
import { ROOMS, WORKERS, ACT } from '../data.js';
import { G, save, saved, floorNow, paused, showSchool } from './game.js';
import { el, put } from './dom.js';
import { play, speak, toggleSound } from './sound.js';
import { pickTool, drop } from './tools.js';
import { scroller } from './panels.js';
const L = G.L; let toastEl, toastT, bubble, talk = null;
export const hush = () => toastEl?.classList.remove('on');
// Before the day starts only a plan that teaches nothing is worth a question.
const morningTip = () => { if (!L.s.classes.length) return { icon: '🏫', text: 'Нет ни одного класса', point: ['rooms', 'class'] }; return (L.advice?.() || []).find(a => /lesson|teacher|plan/.test(a.key)); };
export const setup = { litter: 'grow', all: '' };
export function toast(msg) { toastEl ||= el('toast'); toastEl.textContent = msg; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }
const room = () => L.s.rooms.find(r => r.id === G.arg), cls = () => L.s.classes.find(c => c.id === G.cls) || L.s.classes[0];
const show = (panel, arg = null) => { drop(); G.tray = null; G.panel = panel; G.arg = arg; };
const change = () => { G.sim.sync(); G.dirty = true; };
function begin(state) { L.load(state); G.started = true; G.cls = G.hint = G.short = G.old = G.follow = null; G.slot = 0; const min = state.min; show(null); G.sim.sync(); G.world.setView(0); showSchool(); if (min) { G.sim.clock.speed = 1; G.sim.startDay({ min }); } save(); }
const asks = {
  eraseRoom: id => ({ text: 'Снести со всей мебелью?', yes: 'Снести', do() { const r = L.s.rooms.find(q => q.id === id), i = L.itemsIn(r); let c = [r.x, r.z]; for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) if (!i.some(q => L.thingAt(r.f, x, z))) c = [x, z]; for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) if (!L.thingAt(r.f, x, z)) c = [x, z]; const p = L.erase(r.f, ...c); play(p.ok ? 'erase' : 'no'); if (!p.ok) toast(p.msg); } }),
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
  pick(tool, k) { play('click'); G.panel = null; G.hint = null; G.follow = null; pickTool(tool, k); },
  back() { if (!G.started) { if (G.panel === 'ask') return act.no(); if (G.panel === 'options') G.panel = 'start'; return; } if (G.panel === 'ask') return act.no(); if (G.panel === 'evening' || G.panel === 'event' || G.panel === 'trophy') return; if (G.panel) return act.close(); if (G.tool) return drop(); G.tray = null; G.hint = null; if (L.finale?.()) act.finale(); },
  finale() { show('trophy'); G.world.setView('out'); showSchool(); G.world.focus?.(G.world.ground(innerWidth * .36, innerHeight / 2).wx, G.world.ground(innerWidth / 2, innerHeight / 2).wz); G.sim.party?.(); G.world.fireworks?.(25); play('party'); },
  close() { play('click'); G.panel = null; },
  undo() { if (G.sim && L.undo()) { play('erase'); G.dirty = true; if (floorNow() >= L.s.floors.length) G.world.setView(L.s.floors.length - 1); } else play('no'); },
  view(v) { play('click'); drop(); G.follow = null; if (v === 'out') { G.world.setView('out'); return showSchool(); } v = +v; if (G.hint?.[0] === 'view') G.hint = null; const far = G.world.view === 'out'; if (!L.s.floors[v]) { if (!L.canFloor(v)) return toast('Сначала достань стены'); L.openFloor(v); G.dirty = true; play('build'); } G.world.setView(v); far ? showSchool() : showSchool(26, true); },
  zoom(d) { G.world.zoom(d > 0 ? 1.25 : .8, innerWidth / 2, innerHeight / 2); },
  mute() { toggleSound(); play('click'); }, say() { speak(L.task()?.text || ''); },
  menu() { play('click'); save(); show('menu'); },
  reward() { const n = L.claim(); if (!n) return; play('win'); setTimeout(() => play('coin'), 700); G.dirty = true; G.gift = { n, t: performance.now() }; if (G.panel !== 'evening') G.panel = null; drop(); G.tray = null; },
  // A tip leads to the button that helps: point = [category, key].
  lead(k, v) {
    if (k === 'day' || !k) return act.close(); play('click'); G.hint = v ? [k, v] : [k];
    if (k === 'people' || k === 'plan') { show(k); if (k === 'plan') { if (+v) G.cls = +v; G.hint = null; act.first(); } return; }
    if (k === 'view') return show(null), act.view(v); if (k === 'room') return G.hint = null, act.room(v);
    show(null); G.tray = k; showSchool(k === 'out' ? 44 : 34, k !== 'out');
  },
  day() {
    const w = morningTip(); if (w) { play('no'); return show('warn', w); } act.start_day();
  },
  start_day() {
    G.event = L.rollEvent(); G.said = null; if (G.event) { play('coin'); G.dirty = true; return show('event'); } act.morning();
  },
  morning() { show(null); G.hint = null; G.world.setView(0); showSchool(); G.follow = { t: 0 };
    play('bell'); G.sim.clock.speed = 1; G.sim.startDay(); save(); },
  answer(i) { const r = L.answerEvent(+i); if (!r.ok) { play('no'); return toast(r.msg); } play(r.money < 0 ? 'coin' : 'win'); G.said = r; G.dirty = true; },
  pause() { const c = G.sim.clock; if (c.speed) { G.speed = c.speed; c.speed = 0; } else c.speed = G.speed || 1; play('click'); },
  speed(n) { G.sim.clock.speed = +n; play('click'); },
  room(id) { show('room', +id); G.world.view !== floorNow() && G.world.setView(0); const r = room(), p = G.world.toScreen(r.x, r.f * 2.2, r.z); if (p.px < innerWidth * .32) { G.eye = G.world.ground(innerWidth / 2, innerHeight / 2); G.world.focus(r.x + r.w / 2 - 3, G.eye.wz); } },
  furnish(id) { const r = L.s.rooms.find(q => q.id === +id), p = L.furnish(r); play(p.ok ? 'build' : 'no'); if (!p.ok) toast(p.msg); G.dirty = true; },
  open(g) { const c = L.openClass(room(), +g); if (!c) return play('no'); play('win'); G.cls = c.id; change(); },
  food(k) { L.s.food = k; play('pick'); G.dirty = true; },
  toPlan(id) { play('click'); G.cls = +id; show('plan'); act.first(); },
  hire(id) { G.hint = G.short = null; L.hire(+id); play('coin'); change(); }, work(role) { G.hint = null; L.hireWorker(role); play('coin'); change(); },
  tab(id) { G.cls = +id; play('click'); act.first(); },
  first() { const i = cls()?.plan.findIndex(p => !p) ?? 0; G.slot = i < 0 ? 0 : i; },
  slot(i) { G.slot = +i; play('click'); },
  card(k, t) {
    const c = cls(), i = G.slot; if (!c) return; if (k === 'lesson') { const p = L.canTeach(c, i, L.teacherById(+t)); if (!p.ok) { play('no'); return toast(p.msg); } }
    c.plan[i] = k === 'lesson' ? { k, t: +t } : { k }; play('put'); G.dirty = true; const next = c.plan.findIndex((p, j) => j > i && !p); G.slot = next > 0 ? next : Math.min(5, i + 1);
  },
  auto() { if (!L.s.teachers.length) { play('no'); return toast('Сначала найми учителя'); } const c = cls(), was = [...c.plan], r = L.autoPlan(c), ok = r?.ok !== false; play(ok ? 'win' : 'put'); G.dirty = true;
    G.short = ok ? null : { id: c.id, need: r.need }; G.old = was.some(Boolean) && JSON.stringify(was) !== JSON.stringify(c.plan) ? { id: c.id, plan: was } : null; },
  putBack() { const c = cls(); if (G.old?.id === c?.id) { c.plan = G.old.plan.map(p => p?.t && !L.teacherById(p.t) ? null : p); G.old = G.short = null; play('erase'); G.dirty = true; } },
  clear(i) { cls().plan[i] = null; G.slot = +i; play('erase'); G.dirty = true; },
  more() { const e = scroller(); e?.scrollBy({ top: e.clientHeight * .7, behavior: 'smooth' }); },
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
