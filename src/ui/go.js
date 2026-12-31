// One door for everything: where a thing that is wanted has its home. Only thinks, touches no page: tested in test/go.test.js.
// The homes: shelf (tray, take), room (room, tab, take), size (room), people (side, role), plan (cls), kids (cls), view (f), day.
import { ROOMS, ITEMS, OUT, WORKERS } from '../data.js';
import * as L from '../logic.js';
// A room without a door, or one that nobody can walk to: one more door in the right wall helps.
export const noDoor = r => r.type !== 'stairs' && (!L.doorsOf(r).length || way(r)?.x != null && !below(r));
// Where the missing door goes, or { msg, at } when something else must happen first. Asked in every picture, so it is remembered.
let wayAt = -1, ways = new Map();
export const way = r => { if (L.linked(r)) return null; if (wayAt !== L.version) { wayAt = L.version; ways = new Map(); } if (!ways.has(r.id)) ways.set(r.id, L.wayDoor(r)); return ways.get(r.id); };
const below = r => { const w = way(r); return w?.x != null && w.f != null && w.f !== r.f ? w : null; };
// What keeps a room from the way when no door of its own helps: { msg, at?, to? }. to: where the button leads.
export const blocked = r => { if (!r || r.type === 'stairs' || !L.doorsOf(r).length) return null; const w = below(r); if (w) return { msg: 'Нужна дверь у лестницы', to: { point: ['walls', 'door'], room: w.room, f: w.f } }; const q = way(r); return q?.msg ? { ...q, to: /коридор/i.test(q.msg) ? { point: ['build', 'floor'], f: q.f ?? r.f } : null } : null; };
// The stairs find place only where nobody can walk yet: the door that opens the way there, as wayDoor() gives it; else null.
let stairsAt = '', stairsIs = null;
export function stairsDoor(f) {
  const key = L.version + '/' + f; if (key === stairsAt) return stairsIs; stairsAt = key; stairsIs = null; let shut = null;
  for (const c of Object.keys(L.s.floors[f]?.cells || {})) { const [x, z] = c.split(',').map(Number), p = L.roomPlan('stairs', f, x, z, 2, 3); if (p.ok || p.poor) return null; if (!shut && /дверь/.test(p.msg)) shut = [x + 1, z + 3]; }
  if (shut) { const [x, z] = shut, w = L.wayDoor({ id: 'stairs' + shut, type: 'floor', f, x, z, w: 1, h: 1, cells: { [shut.join()]: 1 } }); if (w?.x != null) stairsIs = w; } return stairsIs;
}
// The first thing a room still needs: [tool, key], the door first. null when nothing is missing.
export const missing = r => { if (noDoor(r)) return ['hang', 'door']; const m = Object.entries(L.needs(r)).find(([k, n]) => L.have(r, k) < n); return m ? [toolOf(m[0]), m[0]] : null; };
export const toolOf = k => k === 'door' || ITEMS[k]?.place === 'wall' ? 'hang' : ITEMS[k] ? 'item' : 'out';
// Does the room need more of this thing? The key may come from a task, so it can be a room, a helper or nothing at all.
export const lacks = (r, k) => k === 'door' ? noDoor(r) : !!ITEMS[k] && (L.needs(r)[k] || 0) > L.have(r, k);
// What the rules advise about washing hands in this canteen, or undefined. Asked in every picture, so it is remembered.
let handsAt = '', handsIs = [];
export const handsTip = r => { if (r?.type !== 'canteen' || missing(r)) return; const key = L.version + '/' + L.s.day; if (key !== handsAt) { handsAt = key; handsIs = L.advice().filter(a => ['basin', 'tap'].includes(a.key)); } return handsIs.find(a => a.room === r.id); };
// A canteen that is too full for a basin has to grow first.
const noPlace = r => handsTip(r)?.point[0] === 'room';
const byId = id => L.s.rooms.find(r => r.id === id);
const open = (list, k) => list.filter(r => r.type === k);
const at_ = t => t.f != null ? { f: t.f } : {};
// t: { point: [kind, key], room?, cls? }, f: the storey that is seen, near: the room touched last.
export function where(t, f = 0, near = null) {
  const s = L.s, [k, v, type] = t?.point || []; if (!k) return null;
  const real = s.rooms.filter(r => r.type !== 'stairs'), at = r => ({ f: r.f, room: r.id }), need = r => { const m = missing(r); return { home: 'room', ...at(r), tab: m ? 'need' : r.type === 'canteen' ? 'food' : 'items', take: m }; };
  // the room touched last, one on this storey, any
  const best = l => l.find(r => r.id === near) || l.find(r => r.f === f) || l[0], own = t.room && byId(t.room);
  if (k === 'day') return { home: 'day' };
  if (k === 'thing') { const b = L.broken().find(b => b.id === +v); return b ? { home: 'thing', id: b.id, f: b.f } : null; } // something broken: only to be seen and pressed
  if (k === 'view') return { home: 'view', f: +v };
  if (k === 'people') return { home: 'people', side: WORKERS[v] ? 'jobs' : '', role: WORKERS[v] ? v : null };
  if (k === 'plan') return { home: 'plan', cls: t.cls || (byId(+v) ? null : +v) || null, slot: t.slot ?? null, name: t.slot == null ? null : t.name || t.text?.split(': ').at(-1) || null };
  if (k === 'kids') return { home: 'kids', cls: t.cls || null, room: t.room || null };
  if (k === 'food') { const r = best(open(real, 'canteen')); return r ? { ...need(r), tab: 'food', take: null } : where({ point: ['rooms', 'canteen'] }, f, near); }
  if (k === 'room') { const r = byId(+v); return r ? noPlace(r) ? { home: 'size', ...at(r) } : need(r) : null; }
  if (k === 'out') return { home: 'shelf', tray: 'out', f: 0, take: OUT[v] ? ['out', v] : null };
  if (k === 'build') return v === 'stairs' ? { home: 'shelf', tray: 'build', ...at_(t), take: ['room', 'stairs'] } : { home: 'shelf', tray: 'build', ...(v === 'door' ? { f: 0 } : at_(t)), take: v ? [v, v] : null };
  if (k === 'rooms') { // a room of this kind that is not finished is finished first
    if (own) return need(own); const r = best(open(real, v).filter(missing)); if (r) return need(r);
    return { home: 'shelf', tray: 'rooms', ...(t.f != null ? { f: t.f } : {}), take: ROOMS[v] ? ['room', v] : null };
  }
  if (k === 'items') { const r = own || best(real.filter(r => (!type || r.type === type) && missing(r)?.[1] === v)) || best(real.filter(r => (!type || r.type === type) && (!v || lacks(r, v)))) || best(real.filter(r => ITEMS[v]?.rooms?.includes(r.type))) || null;
    if (!r && ITEMS[v]?.rooms) return where({ point: ['rooms', ITEMS[v].rooms[0]] }, f, near);
    return r && missing(r) ? { ...need(r), ...(lacks(r, v) && v !== 'door' ? { take: [toolOf(v), v] } : {}) } : { home: 'room', ...(r ? at(r) : { room: null }), tab: r && L.needs(r)[v] ? 'need' : 'items', take: v ? ['item', v] : null }; }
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
// The one next useful thing for the learning of a class. Asked in every picture, so it thinks again only when something is different.
let hintKey = '', hintIs = null;
export function starHint() {
  const s = L.s, key = [L.version, Math.floor(s.money), s.day, s.food, s.workers.length, s.teachers.map(t => t.id), s.cands.map(t => t.id), s.classes.map(c => [c.id, c.smart, c.happy, c.kids.length, c.plan.map(p => p ? p.t || p.k : 0)])].join();
  if (key !== hintKey) { hintKey = key; hintIs = L.smartHint(); } return hintIs;
}
export const starTask = () => /звёзд за учёбу/.test(L.task()?.text || '') && !L.progress()?.done ? starHint() : null;
// The broken thing of the task, when somebody is there to mend it: the child may call for it.
export const firstBroken = () => L.task()?.say && L.s.workers.some(w => w.role === 'cleaner') ? L.broken().find(b => b.id === L.s.mend.first?.id) || null : null;
// What the task wants next: { point, room?, f? }. Looks at what is still missing, so a task with several parts never points at a part that is ready.
export function wanted(now = 0) {
  const t = L.task(), s = L.s; if (!t || L.progress()?.done) return null;
  const sick = firstBroken(); if (sick) return { point: ['thing', sick.id], f: sick.f };
  const p = (typeof t.point === 'function' ? t.point(s, L) : t.point) || [], shell = L.cells(now) && !L.wallsDone(now) ? { point: ['build', 'wall'] } : L.cells(0) && !s.doors.length ? { point: ['build', 'door'], f: 0 } : null;
  const fill = r => { const [tool, k] = missing(r) || []; return { point: k ? [tool === 'hang' ? 'walls' : 'items', k, r.type] : ['room', r.id], room: r.id, f: r.f }; };
  const invite = r => { const b = blocked(r); return b ? { ...(b.to || { point: ['room', r.id], room: r.id, f: r.f }), why: b.msg } : { point: ['kids'], room: r.id }; };
  const make = k => { const r = s.rooms.find(r => r.type === k && missing(r)); return r ? fill(r) : shell && L.wallGap(now) ? { ...shell, why: 'Сначала подними все стены' } : s.classes.length ? L.needFloor(k) ? { point: ['build', 'floor'], why: 'Сначала построй ещё пол' } : L.roomFits(k, now) ? { point: ['rooms', k] } : { point: ['rooms', k], f: s.floors.findIndex((_, f) => L.roomFits(k, f)) } : shell || { point: ['rooms', k] }; }; // later walls may wait, the morning asks for them
  if (p[0] === 'day') return { point: p }; const star = starTask(); if (star) return star.soon || !star.point ? { point: ['day'] } : star;
  if (/детей/.test(t.text) && s.classes.some(c => L.places(c).free && L.waiting(c.grade).length)) return { point: ['kids'] };
  if (p[0] === 'items') { const r = s.rooms.find(r => r.type !== 'stairs' && missing(r)); return r ? fill(r) : { point: p }; }
  if (p[0] === 'build' && p[1] === 'floor' && s.stairs) for (let f = 0; f < L.MAXF; f++) { const big = L.cells(f) > 20; if (big && L.wallsDone(f)) continue; return { point: ['build', big ? 'wall' : 'floor'], f }; }
  for (const k of [p[1], ...t.unlock]) {
    if (k === 'class') { const r = s.rooms.find(r => r.type === k && !missing(r) && !L.classOf(r)); return r ? invite(r) : make(k); }
    if (ROOMS[k] && k !== 'stairs') { if (!L.ready(k) && !(k === 'dish' && L.ready('kitchen'))) return make(k); }
    else if (OUT[k]?.road) { if (!L.outs(o => o.t === k)) return { point: ['out', k] }; }
    else if (WORKERS[k]) { if (!s.workers.some(w => w.role === k)) return { point: ['people', k] }; }
    else if (k === 'open' && !p[0]) { const r = s.rooms.find(r => r.type === 'class' && !missing(r) && !L.classOf(r)); return r ? invite(r) : make('class'); }
  }
  if (p[0] === 'rooms') return ROOMS[p[1]] ? make(p[1]) : shell || { point: p };
  if (p[0] === 'plan') return { point: p, cls: s.classes.find(c => !L.planReady(c).ok)?.id };
  if (p[1] === 'stairs') { const w = !(shell && L.wallGap(now)) && stairsDoor(now); if (w) return { point: ['walls', 'door'], room: w.room, f: w.f, why: 'Сначала сделай сюда дверь' }; }
  return p[0] ? { point: p } : null;
}
