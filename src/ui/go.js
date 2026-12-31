// One door for everything: where a thing that is wanted has its home. Only thinks, touches no page: tested in test/go.test.js.
// The homes: shelf (tray, take), room (room, tab, take), people (side, role), plan (cls), kids (cls), view (f), day.
import { ROOMS, ITEMS, OUT, WORKERS } from '../data.js';
import * as L from '../logic.js';
export const noDoor = r => r.type !== 'stairs' && !L.doorsOf(r).length;
// The first thing a room still needs: [tool, key], the door first. null when nothing is missing.
export const missing = r => { if (noDoor(r)) return ['hang', 'door']; const m = Object.entries(L.needs(r)).find(([k, n]) => L.have(r, k) < n); return m ? [toolOf(m[0]), m[0]] : null; };
export const toolOf = k => k === 'door' || ITEMS[k]?.place === 'wall' ? 'hang' : ITEMS[k] ? 'item' : 'out';
// Does the room need more of this thing? The key may come from a task, so it can be a room, a helper or nothing at all.
export const lacks = (r, k) => k === 'door' ? noDoor(r) : !!ITEMS[k] && (L.needs(r)[k] || 0) > L.have(r, k);
const byId = id => L.s.rooms.find(r => r.id === id);
const open = (list, k) => list.filter(r => r.type === k);
// t: { point: [kind, key], room?, cls? }, f: the storey that is seen, near: the room touched last.
export function where(t, f = 0, near = null) {
  const s = L.s, [k, v, type] = t?.point || []; if (!k) return null;
  const real = s.rooms.filter(r => r.type !== 'stairs'), at = r => ({ f: r.f, room: r.id }), need = r => { const m = missing(r); return { home: 'room', ...at(r), tab: m ? 'need' : r.type === 'canteen' ? 'food' : 'items', take: m }; };
  // the room touched last, one on this storey, any
  const best = l => l.find(r => r.id === near) || l.find(r => r.f === f) || l[0], own = t.room && byId(t.room);
  if (k === 'day') return { home: 'day' };
  if (k === 'view') return { home: 'view', f: +v };
  if (k === 'people') return { home: 'people', side: WORKERS[v] ? 'jobs' : '', role: WORKERS[v] ? v : null };
  if (k === 'plan') return { home: 'plan', cls: t.cls || (byId(+v) ? null : +v) || null };
  if (k === 'kids') return { home: 'kids', cls: t.cls || null, room: t.room || null };
  if (k === 'food') { const r = best(open(real, 'canteen')); return r ? { ...need(r), tab: 'food', take: null } : where({ point: ['rooms', 'canteen'] }, f, near); }
  if (k === 'room') { const r = byId(+v); return r ? need(r) : null; }
  if (k === 'out') return { home: 'shelf', tray: 'out', f: 0, take: OUT[v] ? ['out', v] : null };
  if (k === 'build') return v === 'stairs' ? { home: 'shelf', tray: 'build', take: ['room', 'stairs'] } : { home: 'shelf', tray: 'build', ...(v === 'door' ? { f: 0 } : {}), take: v ? [v, v] : null };
  if (k === 'rooms') { // a room of this kind that is not finished is finished first
    if (own) return need(own); const r = best(open(real, v).filter(missing)); if (r) return need(r);
    return { home: 'shelf', tray: 'rooms', ...(t.f != null ? { f: t.f } : {}), take: ROOMS[v] ? ['room', v] : null };
  }
  if (k === 'items') { const r = own || best(real.filter(r => (!type || r.type === type) && missing(r)?.[1] === v)) || best(real.filter(r => (!type || r.type === type) && (!v || lacks(r, v)))) || best(real.filter(r => ITEMS[v]?.rooms?.includes(r.type))) || null;
    if (!r && ITEMS[v]?.rooms) return where({ point: ['rooms', ITEMS[v].rooms[0]] }, f, near);
    return r && missing(r) ? { ...need(r), ...(lacks(r, v) && v !== 'door' ? { take: [toolOf(v), v] } : {}) } : { home: 'room', ...(r ? at(r) : { room: null }), tab: r && ROOMS[r.type].need[v] ? 'need' : 'items', take: v ? ['item', v] : null }; }
  if (k === 'walls') { if (own && v === 'door' && noDoor(own)) return need(own);
    const r = own || (v === 'door' ? best(real.filter(noDoor)) : best(real.filter(r => L.isHome(r) && (v !== 'window' || !L.have(r, 'window')))) || best(real.filter(r => L.isHome(r)))) || null;
    return { home: 'room', ...(r ? at(r) : { room: null }), tab: r && v === 'door' && noDoor(r) ? 'need' : 'walls', take: v ? ['hang', v] : null }; }
  return null;
}
// Does the goal g want something in this very room? A room that still lacks things speaks of those first; only the first tasks, about the first class, go before.
export function wantsHere(r, g, f = 0, near = null) {
  if (!g || !['walls', 'items'].includes(g.point[0])) return false; const k = g.point[1], lack = missing(r);
  return (!lack || L.s.task < 9 || lack[1] === k || lacks(r, k)) && where(g, f, near)?.room === r.id;
}
// What the task wants next: { point, room?, f? }. Looks at what is still missing, so a task with several parts never points at a part that is ready.
export function wanted(now = 0) {
  const t = L.task(), s = L.s; if (!t || L.progress()?.done) return null;
  const p = (typeof t.point === 'function' ? t.point(s, L) : t.point) || [], shell = L.cells(now) && !L.wallsDone(now) ? { point: ['build', 'wall'] } : L.cells(0) && !s.doors.length ? { point: ['build', 'door'], f: 0 } : null;
  const fill = r => { const [tool, k] = missing(r) || []; return { point: k ? [tool === 'hang' ? 'walls' : 'items', k, r.type] : ['room', r.id], room: r.id, f: r.f }; };
  const make = k => { const r = s.rooms.find(r => r.type === k && missing(r)); return r ? fill(r) : s.classes.length ? L.needFloor(k) ? { point: ['build', 'floor'], why: 'Сначала построй ещё пол' } : L.roomFits(k, now) ? { point: ['rooms', k] } : { point: ['rooms', k], f: s.floors.findIndex((_, f) => L.roomFits(k, f)) } : shell || { point: ['rooms', k] }; }; // later walls may wait, the morning asks for them
  if (p[0] === 'day') return { point: p };
  if (/детей/.test(t.text) && s.classes.some(c => L.places(c).free && L.waiting(c.grade).length)) return { point: ['kids'] };
  if (p[0] === 'items') { const r = s.rooms.find(r => r.type !== 'stairs' && missing(r)); return r ? fill(r) : { point: p }; }
  if (p[0] === 'build' && p[1] === 'floor' && s.stairs) for (let f = 0; f < L.MAXF; f++) { const big = L.cells(f) > 20; if (big && L.wallsDone(f)) continue; return { point: ['build', big ? 'wall' : 'floor'], f }; }
  for (const k of [p[1], ...t.unlock]) {
    if (k === 'class') { const r = s.rooms.find(r => r.type === k && !missing(r) && !L.classOf(r)); return r ? { point: ['kids'], room: r.id } : make(k); }
    if (ROOMS[k] && k !== 'stairs') { if (!L.ready(k) && !(k === 'dish' && L.ready('kitchen'))) return make(k); }
    else if (OUT[k]?.road) { if (!L.outs(o => o.t === k)) return { point: ['out', k] }; }
    else if (WORKERS[k]) { if (!s.workers.some(w => w.role === k)) return { point: ['people', k] }; }
    else if (k === 'open' && !p[0]) { const r = s.rooms.find(r => r.type === 'class' && !missing(r) && !L.classOf(r)); return r ? { point: ['kids'], room: r.id } : make('class'); }
  }
  if (p[0] === 'rooms') return ROOMS[p[1]] ? make(p[1]) : shell || { point: p };
  if (p[0] === 'plan') return { point: p, cls: s.classes.find(c => !L.planReady(c).ok)?.id };
  return p[0] ? { point: p } : null;
}
