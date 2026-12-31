// Everything a click can do. Buttons carry data-do="name:a:b".
import { ROOMS, WORKERS, ACT } from '../data.js';
import { G, save, saved, savedUndo, floorNow, paused, showSchool, photo } from './game.js';
import { el, put, nudge } from './dom.js';
import { art, adult, known } from './pictures.js';
import { play, setSounds, setMusic, startMusic } from './sound.js';
import { pickTool, drop, turn } from './tools.js';
import { fly } from './panels.js';
const L = G.L; let toastEl, toastT, bubble, talk = null;
export const hush = () => toastEl?.classList.remove('on');
// Before the day starts only a plan that teaches nothing is worth a question.
const morningTip = () => { if (!L.s.classes.length) return { icon: '🏫', text: 'Нет ни одного класса', point: ['rooms', 'class'] }; 
  const c = L.s.classes.find(c => c.plan.some(p => !p) || c.plan.filter(p => p?.k === 'lesson').length < 2);
  return c && ((L.advice?.() || []).find(a => /door|lessons|teachers/.test(a.key)) || { icon: '📅', text: 'План не готов: ' + L.className(c), point: ['plan'], cls: c.id }); };
export const setup = { litter: 'grow', all: '' };
// A message stays until an eight-year-old has read it: at least four seconds.
const readTime = t => Math.max(4000, 1500 + t.length * 130);
export function toast(msg) { toastEl ||= el('toast'); toastEl.textContent = msg; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), readTime(msg)); }
const room = () => L.s.rooms.find(r => r.id === G.arg), cls = () => L.s.classes.find(c => c.id === G.cls) || L.s.classes[0];
const show = (panel, arg = null) => { drop(); G.tray = G.page = null; G.side = ''; G.had = L.progress()?.done ? L.s.task : -1; G.panel = panel; G.arg = arg; };
const change = () => { G.sim.sync(); G.dirty = true; };
function begin(state, undo) { L.load(state, undo); G.started = true; G.cls = G.hint = G.follow = null; G.slot = 0; const min = state.min, still = state.still; show(null); G.sim.sync(); G.world.setView(0); showSchool(); G.refit = true; if (min) { G.sim.clock.speed = 1; G.sim.startDay({ min }); if (still) G.sim.clock.speed = 0; } save(); }
const asks = {
  fire: id => ({ art: adult([...L.s.teachers, ...L.s.workers].find(t => t.id === id), 20), text: `${[...L.s.teachers, ...L.s.workers].find(t => t.id === id)?.name} уйдёт из школы?`, yes: 'Да, уйдёт', do() { L.fire(id); play('erase'); change(); } }),
  closeClass: id => ({ text: 'Класс уйдёт из школы?', yes: 'Да, уйдёт', do() { L.closeClass(L.s.classes.find(c => c.id === id)); play('erase'); change(); } }),
  newGame: () => ({ text: 'Старая школа пропадёт.', yes: 'Начать новую', no: 'Нет, стой', do() { G.back = null; act.create(); } }),
};
export const asking = () => asks[G.arg.what](G.arg.id);

export const act = {
  cat(k) { G.sel = null; if (G.tray !== k) G.group = G.page = null;
    play('click'); if (k === 'people' || k === 'plan') { const was = G.panel === k; show(was ? null : k); if (k === 'plan' && !was) act.first(); return; }
    if (k === 'erase') { G.tray = null; G.panel = null; return pickTool('erase'); }
    drop(); G.panel = null; G.tray = G.tray === k ? null : k;
  },
  group(i) { play('click'); G.group = +i; G.page = 0; }, page(d) { play('click'); G.page += +d; },
  turn() { turn(); },
  shrink(id) { play('click'); G.panel = null; pickTool('shrink'); G.teach = +id; }, bigger(k, id) { G.panel = null; G.tray = 'rooms'; G.group = G.page = null; act.pick('room', k); G.teach = +id; },
  pick(tool, k) { play('click'); G.panel = null; G.hint = null; G.follow = null; G.tray ||= { item: 'items', hang: 'walls', out: 'out', room: k === 'stairs' ? 'build' : 'rooms' }[tool] || 'build'; pickTool(tool, k); },
  back() { if (!G.started) { if (G.panel === 'ask') return act.no(); if (G.panel === 'options') act.start(); return; } if (G.panel === 'ask') return act.no(); if (G.panel === 'evening' || G.panel === 'event' || G.panel === 'trophy') return; if (G.panel) return act.close(); if (G.tool) return drop(); G.tray = null; },
  finale() { photo(G.sim); show('trophy'); G.world.setView('out'); G.refit = true; G.sim.party?.(); G.world.fireworks?.(25); play('party'); },
  close() { play('click'); G.panel = null; G.hint = null; },
  undo() { if (G.sim && L.undo()) { play('erase'); G.oops = 0; G.sel = null; G.sim.sync(); G.dirty = true; if (floorNow() >= L.s.floors.length) G.world.setView(L.s.floors.length - 1); } else play('no'); },
  view(v) { play('click'); drop(); G.follow = null; if (v === 'out') return G.world.setView('out'); v = +v; if (G.hint?.[0] === 'view') G.hint = null; const far = G.world.view === 'out'; if (!L.s.floors[v]) { if (!L.canFloor(v)) return toast('Сначала подними все стены'); L.openFloor(v); G.dirty = true; play('build'); } G.world.setView(v); far ? showSchool() : showSchool(26, true); },
  sounds(n) { setSounds(+n); play('coin'); }, music(n) { setMusic(+n); play('click'); }, // the coin lets you hear how loud it is
  menu() { play('click'); save(); show('menu'); },
  reward() { const n = L.claim(); if (!n) return; play('win'); setTimeout(() => play('coin'), 700); G.dirty = true; G.gift = { n, t: performance.now() }; if (G.panel !== 'evening') G.panel = null; drop(); G.tray = G.hint = null; if (L.finale?.()) { G.gift = null; act.finale(); } },
  // A tip leads to the button that helps: point = [category, key].
  lead(k, v) {
    if (k === 'day' || !k) return act.close(); play('click'); G.hint = v ? [k, v] : [k];
    if (k === 'people' || k === 'plan') { show(k); if (k === 'plan') { if (+v) G.cls = +v; G.hint = null; act.first(); } return; }
    if (k === 'view') return show(null), act.view(v); if (k === 'room') return G.hint = null, act.room(v);
    show(null); G.tray = k; G.group = G.page = null;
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
  side(k) { G.side = k; play('click'); }, hop() { play('hop'); },
  pause() { const c = G.sim.clock; if (c.speed) { G.speed = c.speed; c.speed = 0; } else c.speed = G.speed || 1; play('click'); },
  speed(n) { G.speed = +n; if (G.sim.clock.speed) G.sim.clock.speed = +n; play('click'); },
  room(id) { G.near = +id; show('room', +id); if (G.world.view !== room().f) G.world.setView(room().f); G.seek = true; },
  open(g) { const c = L.openClass(room(), +g); if (!c) return play('no'); play('win'); G.cls = c.id; change(); },
  food(k) { L.s.food = k; play('pick'); G.dirty = true; },
  toPlan(id) { play('click'); G.cls = +id; show('plan'); act.first(); },
  hire(id) { G.hint = null; L.hire(+id); play('coin'); change(); }, work(role) { G.hint = null; const r = L.hireWorker(role); if (r?.ok === false) { play('no'); return toast(r.msg); } play('coin'); change(); },
  tab(id) { G.cls = +id; play('click'); act.first(); },
  first() { const i = cls()?.plan.findIndex(p => !p) ?? 0; G.slot = i < 0 ? 0 : i; },
  slot(i) { G.slot = +i; play('click'); },
  card(k, t) {
    const from = document.querySelector(`.thing[data-do="card:${k}${t ? ':' + t : ''}"] .art`)?.getBoundingClientRect(), c = cls(), i = G.slot; if (!c) return; if (k === 'lesson') { const p = L.canTeach(c, i, L.teacherById(+t)); if (!p.ok) { play('no'); return toast(p.msg); } }
    c.plan[i] = k === 'lesson' ? { k, t: +t } : { k }; play('put'); G.dirty = true; fly(from, i); const next = c.plan.findIndex((p, j) => j > i && !p); G.slot = next > 0 ? next : Math.min(5, i + 1);
  },
  clear(i) { cls().plan[i] = null; G.slot = +i; play('erase'); G.dirty = true; },
  ask(what, id) { play('click'); drop(); G.back = [G.panel, G.arg]; G.panel = 'ask'; G.arg = { what, id: +id }; },
  yes() { const a = asking(), b = G.back; [G.panel, G.arg] = b; a.do(); G.dirty = true; }, no() { play('click'); [G.panel, G.arg] = G.back; },
  next() { play('click'); G.panel = null; }, 
  options() { play('click'); G.panel = 'options'; }, set(k, v) { setup[k] = v; play('click'); },
  start() { play('click'); G.panel = 'start'; },
  go() { play('click'); saved() ? act.ask('newGame', 0) : act.create(); },
  create() { play('win'); begin(L.newState({ litter: setup.litter, all: !!setup.all })); },
  resume() { play('win'); begin(saved(), savedUndo()); },
  think(id) { const a = G.sim.agents.find(q => q.id === id), t = G.sim.thought(id); if (a && t) talk = { a, t: readTime(t.text) / 1000 }, bubble ||= el('bubble'), put(bubble, `${known(t.icon) ? `<span class="art">${art(t.icon)}</span>` : ''}${t.text}`); },
};
export function updateBubble(dt) {
  if (!bubble) return; if (talk && ((talk.t -= dt) < 0 || talk.a.hidden || talk.a.f !== floorNow() || G.panel)) talk = null;
  bubble.style.display = talk ? 'flex' : 'none'; if (!talk) return;
  const a = talk.a, p = G.world.toScreen(a.x, a.y + 1.15, a.z); bubble.style.transform = `translate(${p.px}px,${p.py}px) translate(-50%,-100%)`;
}
addEventListener('click', e => { const b = e.target.closest?.('[data-do]'); if (!b || b.disabled) return; const [n, ...a] = b.dataset.do.split(':'); b.blur();
  if (b.classList.contains('off') && n !== 'card') { play('no'); nudge(b); return n === 'pick' && nudge(document.querySelector('.purse'), 'hop'); } act[n]?.(...a); });
addEventListener('click', e => { const b = e.target.closest?.('.toys .thing'); if (b) nudge(b, 'jump'); });
