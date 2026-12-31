// Shared state of the interface. One object, so every part sees the same thing.
import * as L from '../logic.js';
import { ROOMS, OUT, WORKERS } from '../data.js';
export const G = { L, sim: null, world: null, tool: null, tray: null, panel: null, arg: null, slot: 0, cls: null, dirty: false, started: false };
const KEY = 'my-school-1';
export const saved = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.floors ? s : null; } catch { return null; } };
export function save() { G.dirty = false; if (!G.started) return; const c = G.sim.clock; L.s.min = c.on ? Math.floor(c.min) : null; L.s.still = c.on && !c.speed ? 1 : 0; try { localStorage.setItem(KEY, JSON.stringify(L.s)); localStorage.setItem(KEY + '-undo', JSON.stringify(L.undoData().slice(-10))); } catch { localStorage.removeItem(KEY + '-undo'); } }
export const savedUndo = () => { try { return JSON.parse(localStorage.getItem(KEY + '-undo')); } catch { return null; } };
export const floorNow = () => G.world.view === 'out' ? 0 : G.world.view;
export const lookAt = (x, z, d) => { G.world.focus(x, z); if (d) { G.world.zoom(100); G.world.zoom(13 / d); } }; // 13 is the closest the camera goes
/* ---------- the camera of the interface ---------- */
// The part of the screen between the board (G.top: its lower edge) and the shelf, in shares of the screen.
const PITCH = 52 * Math.PI / 180; // as in world.js
export const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
export function free() {
  const low = document.querySelector('.tray').offsetTop || innerHeight * .8, top = Math.max(G.top || 0, innerHeight * .1);
  return { l: .05, r: .92, t: (top + 10) / innerHeight, b: (low - 24) / innerHeight };
}
// Where to look so that a piece of a storey { a, b (x), n, m (z) } stands in the middle of the free part. d: this near, also when it does not fit.
function frame(q, least, d0, f = free()) {
  const tan = Math.tan(Math.PI / 12), sp = Math.sin(PITCH), cp = Math.cos(PITCH), as = innerWidth / innerHeight, wx = f.r + f.l - 1, wy = 1 - f.t - f.b; let x = (q.a + q.b) / 2, z = (q.n + q.m) / 2;
  for (let d = d0 || Math.max(13, least); ; d *= 1.03) { let e;
    for (let i = 0; i < 9; i++) { e = [9, -9, 9, -9]; for (const X of [q.a, q.b]) for (const [Y, Z] of [[0, q.m], [1.95, q.n]]) { const k = (d - Y * sp - (Z - z) * cp) * tan, u = (X - x) / (k * as), v = (Y * cp - (Z - z) * sp) / k; e = [Math.min(e[0], u), Math.max(e[1], u), Math.min(e[2], v), Math.max(e[3], v)]; }
      x += ((e[0] + e[1]) / 2 - wx) * d * tan * as; z -= (e[3] - e[2] > 2 * (f.b - f.t) ? e[3] - 1 + 2 * f.t : (e[2] + e[3]) / 2 - wy) * d * tan / sp; } // too big: the back wall stays in sight
    if (d0 || d > 74 || e[1] - e[0] <= 2 * (f.r - f.l) && e[3] - e[2] <= 2 * (f.b - f.t)) return { x, z, d };
  }
}
const school = () => { const c = Object.keys(L.s.floors[floorNow()]?.cells || {}).map(k => k.split(',').map(Number)); if (!c.length) return null; const X = c.map(q => q[0]), Z = c.map(q => q[1]); return { a: Math.min(...X) - .3, b: Math.max(...X) + 1.3, n: Math.min(...Z) - .2, m: Math.max(...Z) + 1.8 }; };
const around = r => ({ a: r.x - .8, b: r.x + r.w + .8, n: r.z - .3, m: r.z + r.h + 1.2 });
// Is it seen as a whole now, and how many pixels wide is a cell?
function seen(q) {
  const y = floorNow() * 2.2, at = G.world.toScreen, f = free(), p = [at(q.a, y + .01, q.m), at(q.b, y + .01, q.m), at(q.a, y + 1.95, q.n), at(q.b, y + 1.95, q.n)];
  return p.every(e => e.px > 0 && e.px < innerWidth && e.py > f.t * innerHeight - 14 && e.py < f.b * innerHeight + 14) && (p[1].px - p[0].px) / (q.b - q.a) / innerHeight * 768;
}
// The whole storey between the board and the big buttons. With lost = true the camera only moves when the school is out of sight.
export function showSchool(least = 26, lost) {
  if (G.world.view === 'out') { G.lift = null; return G.world.fit(least, free()); } const q = school(); if (!q) return lookAt(22, 15, 40);
  const p = G.world.toScreen((q.a + q.b) / 2, floorNow() * 2.2, (q.n + q.m) / 2), x = p.px / innerWidth, y = p.py / innerHeight; if (lost && x > .2 && x < .8 && y > .2 && y < .7) return;
  G.lift = null; const e = frame(q, least); lookAt(e.x, e.z, e.d);
}
// The morning walk ends where the camera is now, at the first touch of the child.
// Stopped over the empty lawn by a mere click, it goes to the school when the mouse has rested for three seconds.
export function halt() { const now = performance.now(); if (G.lost) G.lost = now + 3000; if (!G.follow) return; moved(); const c = camera(); lookAt(c.x, c.z, c.d); G.lost = now + 3000; }
// The child moved the camera: it stays there.
export const moved = () => { G.follow = G.lift = null; G.lost = 0; };
// Where the camera looks: the point of the screen's middle on two heights gives the slope, and so the point on the floor.
function camera() {
  const W = innerWidth / 2, H = innerHeight / 2, at = G.world.toScreen, near = G.world.ground(W, H).wz, on = y => { let a = near - 8, b = near + 8; for (let i = 0; i < 30; i++) { const z = (a + b) / 2; at(0, y, z).py < H ? a = z : b = z; } return a; };
  const z = on(3), p = at(0, 3, z).px, q = at(1, 3, z).px; return { x: (W - p) / (q - p), z: z - (on(4) - z) * (3 - floorNow() * 2.2), d: G.world.stats().distance };
}
// The room that is being furnished: the one touched last, one that is not ready, or the only one of its kind.
export function working() {
  if (G.tray !== 'items' && G.tray !== 'walls') return null; const kind = G.tray === 'items' && G.kind, l = L.s.rooms.filter(r => r.f === floorNow() && r.type !== 'stairs' && (!kind || r.type === kind));
  return l.find(r => r.id === G.near) || l.find(r => noDoor(r) || !L.furnished(r)) || (l.length === 1 ? l[0] : null);
}
// An open tray must not hide the school, and a room that is being furnished comes near. When the tray closes the camera goes back.
let trayWas = '', trayTop = 0, home = null, homeUntil = 0, from = null;
export function clearTray(tray) {
  if (G.tray || G.panel || G.follow) G.lost = 0; else if (G.lost && performance.now() > G.lost) { G.lost = 0; showSchool(26, true); }
  const w = G.world, out = w.view === 'out'; if (G.tray && G.eye) { from = G.eye; G.eye = G.lift = null; } // from the board of a room to a shelf: stay with that room, and afterwards go back to the place before the board
  if (G.fresh > performance.now() && G.tray) return; // the board of a room was open: when it has gone up and its place is free, look at the room anew, also on the same shelf
  const fresh = G.fresh; G.fresh = 0; if (from) { const q = school(); G.lift = !from.walk ? { x: from.wx, z: from.wz, d: from.d } : q && frame(q, 26); from = null; } // not back to the middle of the morning walk
  const key = G.tray && !out ? [G.tray, w.view, G.group].join() : '', top = key ? tray.offsetTop : 0, now = performance.now(); if (G.follow || !key && !trayWas || !fresh && key === trayWas && top >= trayTop - 4) return;
  trayWas = key; trayTop = top;
  if (!key) { const h = G.lift; G.lift = null; if (!h || out) return; if (G.panel === 'room') return G.eye = { wx: h.x, wz: h.z, d: h.d }; home = h; homeUntil = now + 900; return lookAt(h.x, h.z, h.d); }
  // A small school is shown whole, with its entrance; only in a large one the camera goes to the room.
  let r = working(), q = r ? around(r) : school(); if (!q) return; if (r && frame(school(), 21).d < 38) { r = null; q = school(); } const back = now < homeUntil ? home : null, px = seen(q), yard = G.tray === 'out' && w.stats().distance < 40;
  const e = frame(q, r ? 21 : yard ? 44 : working() ? 21 : G.lift?.d || w.stats().distance);
  if (!back && !yard && (r ? px > 40 : px)) return;
  if (!r && !yard && !back && w.toScreen(q.b, 0, q.m).px - w.toScreen(q.a, 0, q.m).px > innerWidth) return; // the child came close on purpose
  G.lift ||= back || camera(); lookAt(e.x, e.z, e.d);
}
// The + and - keys: nearer to the room that is being furnished or was touched last, else to the middle of the free part.
let near = 0, nearT = 0;
export function zoomBy(k) {
  moved(); const f = free(), r = k > 1 && (working() || L.s.rooms.find(r => r.id === G.near && r.f === floorNow())), now = performance.now(), d = now - nearT < 800 ? near : G.world.stats().distance, p = r && G.world.view !== 'out' && G.world.toScreen(r.x + r.w / 2, floorNow() * 2.2, r.z + r.h / 2);
  near = Math.max(13, Math.min(74, d / k)); nearT = now;
  if (p && p.px > 0 && p.px < innerWidth && p.py > 0 && p.py < innerHeight) { const e = frame(around(r), 13, near); return lookAt(e.x, e.z, e.d); }
  G.world.zoom(k, innerWidth / 2, (f.t + f.b) / 2 * innerHeight);
}
// The place of a room on the screen, in pixels.
export function roomBox(r) { const y = floorNow() * 2.2, at = G.world.toScreen, p = [[r.x, 0, r.z + r.h + .6], [r.x + r.w, 0, r.z + r.h + .6], [r.x, 1.95, r.z], [r.x + r.w, 1.95, r.z]].map(([X, Y, Z]) => at(X, y + Y, Z)), X = p.map(q => q.px), Y = p.map(q => q.py); return { l: Math.min(...X), r: Math.max(...X), t: Math.min(...Y), b: Math.max(...Y) }; }
// A room that was clicked must be seen under its board, with as little going sideways as possible. main.js brings the camera back when the board closes.
export function showRoom(r) { if (!r || G.world.view === 'out' || seen(around(r))) return; const c = camera(), e = frame(around(r), Math.max(21, Math.min(34, c.d))), free = Math.max(0, .36 * e.d * Math.tan(Math.PI / 12) * 2 * innerWidth / innerHeight - r.w / 2), mid = r.x + r.w / 2; e.x = Math.max(mid - free, Math.min(mid + free, c.x)); G.eye ||= { wx: c.x, wz: c.z, d: c.d, walk: !!G.follow }; lookAt(e.x, e.z, e.d); }
// A real picture of the school for the evening. Call it before the frame is drawn: the camera goes there and back unseen.
export function photo(sim) {
  const w = G.world, q = w.view !== 'out' && school(), v = document.querySelector('#view'), W = v.width, H = Math.min(v.height, W / 1.62), cut = H / v.height; if (q) { const c = camera(), e = frame(q, 16, 0, { l: .04, r: .96, t: (1 - cut) / 2 + .05 * cut, b: (1 + cut) / 2 - .05 * cut }); w.look(e.x, e.z, e.d); w.render(0, sim); q.back = c; } else w.render(0, sim);
  const p = document.createElement('canvas'); p.width = 900; p.height = Math.round(900 / 1.62); p.getContext('2d').drawImage(v, 0, (v.height - H) / 2, W, H, 0, 0, p.width, p.height); G.photo = p.toDataURL('image/jpeg', .9); if (q) w.look(q.back.x, q.back.z, q.back.d);
}
export const paused = () => !G.started || !!G.panel;
// The part of the task the finger should point at now: [category, key] or ['view', floor]. Looks at what is still missing,
// so a task with several parts never points at a part that is ready.
export function aim() {
  if (G.hint) return G.hint; // a tip from the evening or the morning wins over the task
  const t = L.task(), s = L.s; if (!t || L.progress()?.done) return [];
  const p = (typeof t.point === 'function' ? t.point(s, L) : t.point) || [];
  if (p[0] === 'day') return p; const f = floorNow();
  if (p[0] === 'rooms' && L.cells(f) && !L.wallsDone(f)) return ['build', 'wall'];
  if (p[0] === 'rooms' && L.cells(0) && !s.doors.length) return ['build', 'door'];
  if (p[0] === 'items') { const r = s.rooms.find(r => !L.furnished(r)); return r ? furnishing(r) : p; }
  if (p[0] === 'plan' && !p[1] && s.classes.length && s.classes.every(c => c.plan.every(Boolean))) return []; // nothing is empty there
  if (p[0] === 'build' && p[1] === 'floor' && s.stairs) {
    for (let f = 0; f < L.MAXF; f++) { const big = L.cells(f) > 20; if (big && L.wallsDone(f)) continue; return floorNow() !== f || !s.floors[f] ? ['view', f] : ['build', big ? 'wall' : 'floor']; }
    return p;
  }
  for (const k of [p[1], ...t.unlock]) {
    if (k === 'class') return s.rooms.some(r => r.type === k && L.furnished(r) && !L.classOf(r)) ? [] : roomAim(k);
    if (ROOMS[k] && k !== 'stairs') { if (!L.ready(k) && !(k === 'dish' && L.ready('kitchen'))) return roomAim(k); }
    else if (OUT[k]?.road) { if (!L.outs(o => o.t === k)) return ['out', k]; }
    else if (WORKERS[k]) { if (!s.workers.some(w => w.role === k)) return ['people', k]; }
    else if (k === 'bin' && !s.items.some(i => i.t === k) && !L.outs(o => o.t === 'obin')) return ['out', 'obin'];
  }
  return p;
}
export const noDoor = r => r.type !== 'stairs' && !L.doorsOf(r).length;
const furnishing = r => { if (r.f !== floorNow()) return ['view', r.f]; if (noDoor(r)) return ['walls', 'door']; const m = Object.entries(ROOMS[r.type].need).find(([k, n]) => L.have(r, k) < n); return m ? ['items', m[0], r.type] : []; };
const roomAim = k => { const r = L.s.rooms.find(r => r.type === k && (!L.furnished(r) || noDoor(r))); return r ? furnishing(r) : ['rooms', k]; };
