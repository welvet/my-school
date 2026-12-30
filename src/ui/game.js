// Shared state of the interface. One object, so every part sees the same thing.
import * as L from '../logic.js';
import { ROOMS, OUT, WORKERS } from '../data.js';
export const G = { L, sim: null, world: null, tool: null, tray: null, panel: null, arg: null, slot: 0, cls: null, dirty: false, started: false };
const KEY = 'my-school-1';
export const saved = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.floors ? s : null; } catch { return null; } };
export function save() { G.dirty = false; if (!G.started) return; const c = G.sim.clock; L.s.min = c.on ? Math.floor(c.min) : null; try { localStorage.setItem(KEY, JSON.stringify(L.s)); } catch {} }
export const floorNow = () => G.world.view === 'out' ? 0 : G.world.view;
export const lookAt = (x, z, d) => { G.world.focus(x, z); if (d) { G.world.zoom(100); G.world.zoom(13 / d); } }; // 13 is the closest the camera goes
// Puts the school in the free part of the screen, between the board and the big buttons.
// With lost = true it only moves when the school is out of sight.
export function showSchool(least = 26, lost) {
  const c = Object.keys(L.s.floors[0].cells).map(k => k.split(',').map(Number)); if (!c.length) return lookAt(22, 15, 40);
  const side = i => { const v = c.map(q => q[i]); return [Math.min(...v), Math.max(...v) + 1]; }, [a, b] = side(0), [n, m] = side(1);
  if (G.world.view === 'out') return lookAt((a + b) / 2, (n + m) / 2 + 1, Math.max(least, ((m - n + 3) * .79 + (L.s.floors.length * 2.2 + 3) * .62) / .36, (b - a + 6) / .8));
  const p = G.world.toScreen((a + b) / 2, floorNow() * 2.2, (n + m) / 2), x = p.px / innerWidth, y = p.py / innerHeight; if (lost && x > .2 && x < .8 && y > .2 && y < .7) return;
  const h = floorNow() * 2.2; // a higher storey is nearer to the camera and further up on the screen
  lookAt((a + b) / 2, (n + m) / 2 + .5 - h * .78, Math.max(least, (m - n + 3) / .46, (b - a + 4) / .85) + h * .79);
}
export const paused = () => !G.started || !!G.panel;
// The part of the task the finger should point at now: [category, key] or ['view', floor]. Looks at what is still missing,
// so a task with several parts never points at a part that is ready.
export function aim() {
  if (G.hint) return G.hint; // a tip from the evening or the morning wins over the task
  const t = L.task(), s = L.s; if (!t || L.progress()?.done) return [];
  const p = (typeof t.point === 'function' ? t.point(s, L) : t.point) || [];
  const f = floorNow();
  if (p[0] === 'rooms' && L.cells(f) && !L.wallsDone(f)) return ['build', 'wall'];
  if (p[0] === 'rooms' && L.cells(0) && !s.doors.length) return ['build', 'door'];
  if (p[0] === 'items') { const r = s.rooms.find(r => !L.furnished(r)); return r ? furnishing(r) : p; }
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
const furnishing = r => { if (r.f !== floorNow()) return ['view', r.f]; const m = Object.entries(ROOMS[r.type].need).find(([k, n]) => L.have(r, k) < n); return m ? ['items', m[0]] : []; };
const roomAim = k => { const r = L.s.rooms.find(r => r.type === k && !L.furnished(r)); return r ? furnishing(r) : ['rooms', k]; };
