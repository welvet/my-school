// Shared state of the interface. One object, so every part sees the same thing.
import * as L from '../logic.js';
import { missing, wanted } from './go.js';
export const G = { L, sim: null, world: null, tool: null, tray: null, panel: null, arg: null, slot: 0, cls: null, dirty: false, started: false };
// How fast the day goes: slow enough to watch the children, as it was made, twice that. A new game and a loaded one begin with the first; afterwards it stays as the player set it.
export const SPEEDS = [.6, 1, 2];
const KEY = 'my-school-1';
export const saved = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.floors ? s : null; } catch { return null; } };
export function save() { G.dirty = false; if (!G.started) return; const c = G.sim.clock; L.s.min = c.on ? Math.floor(c.min) : null; L.s.still = c.on && !c.speed ? 1 : 0; try { localStorage.setItem(KEY, JSON.stringify(L.s)); localStorage.setItem(KEY + '-undo', JSON.stringify(L.undoData().slice(-10))); } catch { localStorage.removeItem(KEY + '-undo'); } }
export const savedUndo = () => { try { return JSON.parse(localStorage.getItem(KEY + '-undo')); } catch { return null; } };
export const floorNow = () => G.world.view === 'out' ? 0 : G.world.view;
export const lookAt = (x, z, d) => { G.own = false; G.world.focus(x, z); if (d) { G.world.zoom(100); G.world.zoom(13 / d); } }; // 13 is the closest the camera goes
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
const school = () => { const f = floorNow(), of = f && !L.cells(f) ? f - 1 : f, c = Object.keys(L.s.floors[of]?.cells || {}).map(k => k.split(',').map(Number)); if (!c.length) return null; const X = c.map(q => q[0]), Z = c.map(q => q[1]); return { a: Math.min(...X) - .3, b: Math.max(...X) + 1.3, n: Math.min(...Z) - .2, m: Math.max(...Z) + 1.8 }; };
const around = r => ({ a: r.x - .8, b: r.x + r.w + .8, n: r.z - .3, m: r.z + r.h + 1.2 });
// Is it seen as a whole now, and how many pixels wide is a cell?
function seen(q) {
  const y = floorNow() * 2.2, at = G.world.toScreen, f = free(), p = [at(q.a, y + .01, q.m), at(q.b, y + .01, q.m), at(q.a, y + 1.95, q.n), at(q.b, y + 1.95, q.n)];
  return p.every(e => e.px > 0 && e.px < innerWidth && e.py > f.t * innerHeight - 4 && e.py < f.b * innerHeight + 14) && (p[1].px - p[0].px) / (q.b - q.a) / innerHeight * 768;
}
const inSight = q => { const p = G.world.toScreen((q.a + q.b) / 2, floorNow() * 2.2, (q.n + q.m) / 2), x = p.px / innerWidth, y = p.py / innerHeight; return x > .2 && x < .8 && y > .2 && y < .7; };
// The whole storey between the board and the big buttons. With lost = true the camera only moves when the school is out of sight.
export function showSchool(least = 26, lost) {
  if (G.world.view === 'out') { G.lift = null; return G.world.fit(least, free()); } const q = school(); if (!q) return lookAt(22, 15, 40);
  if (lost && inSight(q)) return;
  G.lift = null; const e = frame(q, least); lookAt(e.x, e.z, e.d);
}
// The child moved the camera: it stays there. What the interface moves is only for the moment: afterwards the camera goes back to the child's own place, or to the school.
export const moved = () => { G.movedAt = performance.now(); G.lift = null; G.own = true; G.aimed = false; };
// Where the camera looks: the point of the screen's middle on two heights gives the slope, and so the point on the floor.
function camera() {
  const W = innerWidth / 2, H = innerHeight / 2, at = G.world.toScreen, near = G.world.ground(W, H).wz, on = y => { let a = near - 8, b = near + 8; for (let i = 0; i < 30; i++) { const z = (a + b) / 2; at(0, y, z).py < H ? a = z : b = z; } return a; };
  const z = on(3), p = at(0, 3, z).px, q = at(1, 3, z).px; return { own: G.own, x: (W - p) / (q - p), z: z - (on(4) - z) * (3 - floorNow() * 2.2), d: G.world.stats().distance };
}
// The room whose shelf is open. Another one only when another is pressed.
export const homeRoom = () => G.tray === 'room' && L.s.rooms.find(r => r.id === G.room && r.f === floorNow()) || null;
// For "Мебель" and "На стены": the room used last on this storey, else one that is not finished, else a class, else any.
export function roomHere() { const l = L.s.rooms.filter(r => r.f === floorNow() && r.type !== 'stairs'); return l.find(r => r.id === G.near) || l.find(missing) || l.find(L.isHome) || l[0] || null; }
// An open tray must not hide the school, and a room that is being furnished comes near. When the tray closes the camera goes back.
let sizeWas = '', trayWas = '', trayTop = 0, boardLow = 0, home = null, homeUntil = 0, panelWas = null;
// A place of the ground that is spoken of: the camera goes there when it is hidden or out of sight.
export function showSpot(x, z, w = 2, h = 2) {
  trayWas = sign(); trayTop = 0; boardLow = 1e5; const y = floorNow() * 2.2, f = free(), at = (a, b) => G.world.toScreen(a, y, b), p = [at(x - w / 2, z - h / 2), at(x + w / 2, z + h / 2), G.world.toScreen(x, y + (G.tray === 'out' ? 2.4 : 0), z - h / 2)]; // a swing is tall: its top too
  if (p.every(e => e.px > innerWidth * .04 && e.px < innerWidth * .94 && e.py > f.t * innerHeight && e.py < f.b * innerHeight)) return;
  const d = Math.max(26, Math.min(46, G.world.stats().distance)), e = frame({ a: x - w, b: x + w, n: z - h, m: z + h }, 0, d); G.lift ||= camera(); lookAt(e.x, e.z, e.d);
}
const sign = () => G.tray && G.world.view !== 'out' ? [G.tray, G.world.view, G.group, G.room].join() : '';
export function clearTray(tray) {
  const size = [G.top | 0, tray.offsetTop].join(); if (G.panel !== panelWas || size !== sizeWas) { panelWas = G.panel; sizeWas = size; return; } // board and shelf have their new size only in the next picture
  const w = G.world, out = w.view === 'out';
  const key = sign(), top = key ? tray.offsetTop : 0, now = performance.now(); const low = G.top || 0; if (!key && !trayWas || key === trayWas && top >= trayTop - 4 && low <= boardLow + 4) return;
  if (key && key === trayWas && G.own) { trayTop = top; boardLow = low; return; } // the child moved the view meanwhile
  if (G.aimed) return; // the camera goes to the place that is pointed at
  trayWas = key; trayTop = top; boardLow = low;
  if (!key) { const h = G.lift; G.lift = null; if (!h || out) return; home = h; homeUntil = now + 900; lookAt(h.x, h.z, h.d); G.own = h.own; if (!h.own) showSchool(26); return; }
  // A small school is shown whole, with its entrance; only in a large one the camera goes to the room.
  let r = homeRoom(), q = r ? around(r) : school(); if (!q) return; if (r && frame(school(), 21).d < 38) { r = null; q = school(); } const back = now < homeUntil ? home : null, px = seen(q), yard = G.tray === 'out' && w.stats().distance < 40;
  const e = frame(q, r ? 21 : yard ? 44 : homeRoom() ? 21 : G.lift?.d || w.stats().distance);
  if (!back && !yard && px && !w.moving) return;
  if (!r && !yard && !back && w.toScreen(q.b, 0, q.m).px - w.toScreen(q.a, 0, q.m).px > innerWidth) return; // the child came close on purpose
  G.lift ||= back || camera(); lookAt(e.x, e.z, e.d);
}
// The + and - keys: nearer to the room that is being furnished or was touched last, else to the middle of the free part.
let near = 0, nearT = 0;
export function zoomBy(k) {
  moved(); const f = free(), r = k > 1 && (homeRoom() || L.s.rooms.find(r => r.id === G.near && r.f === floorNow())), now = performance.now(), d = now - nearT < 800 ? near : G.world.stats().distance, p = r && G.world.view !== 'out' && G.world.toScreen(r.x + r.w / 2, floorNow() * 2.2, r.z + r.h / 2);
  near = Math.max(13, Math.min(74, d / k)); nearT = now;
  if (p && p.px > 0 && p.px < innerWidth && p.py > 0 && p.py < innerHeight) { const e = frame(around(r), 13, near); return lookAt(e.x, e.z, e.d); }
  G.world.zoom(k, innerWidth / 2, (f.t + f.b) / 2 * innerHeight);
}
// A real picture of the school for the evening. Call it before the frame is drawn: the camera goes there and back unseen.
export function photo(sim, at) { // at: { x, z }, the middle of a festival
  const w = G.world, q = w.view !== 'out' && (at ? { a: at.x - 7, b: at.x + 7, n: at.z - 4, m: at.z + 4 } : school()), v = document.querySelector('#view'), W = v.width, H = Math.min(v.height, W / 1.62), cut = H / v.height; if (q) { const c = camera(), e = frame(q, 16, 0, { l: .04, r: .96, t: (1 - cut) / 2 + .05 * cut, b: (1 + cut) / 2 - .05 * cut }); w.look(e.x, e.z, e.d); w.render(0, sim); q.back = c; } else w.render(0, sim);
  const p = document.createElement('canvas'); p.width = 900; p.height = Math.round(900 / 1.62); p.getContext('2d').drawImage(v, 0, (v.height - H) / 2, W, H, 0, 0, p.width, p.height); G.photo = p.toDataURL('image/jpeg', .9); if (q) w.look(q.back.x, q.back.z, q.back.d);
}
// Where something stands or hangs: its middle and its storey.
export function spotOf(id) { const w = L.s.wall.find(q => q.id === id); if (w) return { ...L.wallMiddle(w), f: w.f }; const o = [...L.s.items, ...L.s.out].find(q => q.id === id); if (!o) return null; const [a, b] = L.dims(o.t, o.rot); return { x: o.x + a / 2, z: o.z + b / 2, f: o.f || 0 }; }
export const paused = () => !G.started || !!G.panel;
// What a tip or the task points at now: [kind, key] or ['view', storey]. A tip from the evening or the morning wins over the task.
// G.move: the entrance is in the way of new floor and shall be carried aside; over when something else is taken.
export const goal = () => G.move && (G.tool || G.tray || G.panel) ? (G.move = null, goal()) : G.move ? { point: ['entrance', G.move.id] } : G.hint ? { point: G.hint } : wanted(floorNow());
export function aim() { const w = goal(); return !w || w.point[0] === 'room' ? [] : w.f != null && w.f !== floorNow() ? ['view', w.f] : w.point; }
