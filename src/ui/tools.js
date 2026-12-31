// The mouse on the world: drawing, putting, erasing, clicking on people and rooms. And the arrow keys.
import { missing, blocked, way as wayOf, stairsDoor, handsTip, firstBroken, houses, workAt, wanted } from './go.js';
import { ROOMS, ITEMS, OUT } from '../data.js';
import { G, spotOf, floorNow, paused, aim, moved, zoomBy, homeRoom, showSpot } from './game.js'; import { drawRing } from './ring.js';
import { el, coins, icon, put, btn } from './dom.js';
import { play } from './sound.js';
import { thumb } from './parts.js';
import { act, toast, hush, sure, again, fix } from './actions.js';
import * as D from './draft.js';
// Everything of the yard is put here, a path cell by cell too.
const putOut = (k, p) => done(L.addOut(k, p.x, p.z, p.rot), 'put');
let cv, tag, hand, turner, m = { px: 0, py: 0, over: false }, drag = null, pan = null, plan = null, key = '', keys = new Set(), idle = 0, shake = -9, painted = '', rest = null, quiet = '', carry = null, press = null, mid = null, grips = [], soundAt = 0;
const L = G.L;

const oops = () => { G.oops = performance.now() + 9000; G.sim.sync(); }; // a lot went away at once: Undo blinks
export function drop(keep) { if (keep !== true) G.sel = null; G.tool = G.draft = null; drag = press = null; plan = null; key = ''; G.world.ghost(null); }
// What is drawn and not carried: it becomes a draft first.
export const drawn = T => ['floor', 'room', 'size'].includes(T?.tool), typeOf = T => T.tool === 'floor' ? 'floor' : T.key;
export function pickTool(tool, k) {
  if (G.tool?.tool === tool && G.tool.key === k) return drop(); G.draft = press = null;
  if (G.world.view === 'out' || (tool === 'out' || tool === 'door') && G.world.view !== 0) G.world.setView(0);
  G.tool = { tool, key: k }; G.rot = G.sel = null; drag = null; key = ''; idle = 0;
  if (OUT[k]?.road) G.aimed = true; if (!['floor', 'wall', 'door'].includes(tool)) G.after = null;
}

// The wall face nearest to the mouse on the screen: a face looking at us by its middle, one looking away by the floor in front of it.
function wallPoint() {
  const f = floorNow(), g = G.world.ground(m.px, m.py), y = f * 2.2; let best = { px: g.wx, pz: g.wz }, bd = 1e9;
  for (let z = g.z - 2; z <= g.z + 4; z++) for (let x = g.x - 3; x <= g.x + 3; x++) if (L.isFloor(f, x, z)) for (const [dx, dz] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
    if (L.isFloor(f, x + dx, z + dz) && L.roomAt(f, x, z) === L.roomAt(f, x + dx, z + dz)) continue;
    const s = dz > 0 ? .25 : .45, q = G.world.toScreen(x + .5 + dx * s, y + (dz > 0 ? 0 : 1), z + .5 + dz * s), d = Math.hypot(q.px - m.px, q.py - m.py); if (d < bd) { bd = d; best = { px: x + .5 + dx * .4, pz: z + .5 + dz * .4 }; }
  }
  return best;
}
// The thing on a wall under the mouse. Those on a wall to the south lean on its low top.
function wallHit(px = m.px, py = m.py) {
  if (G.world.view === 'out') return null; const f = floorNow(), y = f * 2.2; let b = null, bd = 1e9;
  for (const w of L.s.wall) if (w.f === f) { const c = L.wallMiddle(w), q = G.world.toScreen(c.x, y + (ITEMS[w.t].through && w.dz <= 0 ? .8 : w.dz > 0 ? .5 : 1.1), c.z), r = G.world.toScreen(c.x + .5, y, c.z), o = G.world.toScreen(c.x, y, c.z), d = Math.hypot(q.px - px, q.py - py); if (d < Math.max(12, (r.px - o.px) * 1.05) && d < bd) { bd = d; b = w; } }
  return b;
}
// The entrance under the mouse: its sign, its door or its step.
function doorHit(px = m.px, py = m.py) {
  if (G.world.view !== 0) return null; const at = G.world.toScreen;
  return L.s.doors.find(d => { const x = d.x + .5 + d.dx * .55, z = d.z + .5 + d.dz * .55, a = at(x, .01, z + (d.dz > 0 ? .7 : .2)), b = at(x, 1.9, z), u = at(x + .5, 1.9, z).px - b.px; return Math.abs(px - a.px) < u * 1.5 && py < a.py + 4 && py > b.py - 4; }) || null;
}
const touched = () => wallHit()?.id || doorHit()?.id;
export const canTurn = t => { const D = ITEMS[t] || OUT[t]; return D && !D.road && !D.paint && D.place !== 'wall' && !['tree', 'flowers', 'bin', 'obin'].includes(t); };
const placed = id => [...L.s.items, ...L.s.out].find(q => q.id === id);
// R or the round button: turns what is in the hand, else the thing that was put or clicked last.
export function turn() {
  const T = G.tool; if (carry) { carry.rot = ((carry.rot ?? carry.t.rot ?? 0) + 1) % 4; return play('pick'); }
  const t = placed(G.sel);
  if (T && (T.tool === 'item' || T.tool === 'out') && (m.over || !t)) { if (canTurn(T.key)) { G.rot = ((plan?.rot ?? G.rot ?? 0) + 1) % 4; key = ''; quiet = ''; play('pick'); } return; }
  if (!t || !canTurn(t.t)) return;
  for (let i = 1; i < 4; i++) { const r = ((t.rot || 0) + i) % 4, [a, b] = L.dims(t.t, t.rot), [w, d] = L.dims(t.t, r); for (const [x, z] of [[t.x, t.z], [t.x + Math.round((a - w) / 2), t.z + Math.round((b - d) / 2)]]) if (L.movePlan(t.id, t.f || 0, x, z, r).ok && L.moveThing(t.id, t.f || 0, x, z, r).ok) { play('put'); G.dirty = true; key = ''; if (T) G.rot = r; return; } }
  play('no'); toast('Тут мало места');
}
let menuWas = '';
const menu = () => [G.tray, G.panel, G.tab, G.room, G.group, G.world.view, G.sim.clock.on].join();
const choose = id => { G.sel = id; menuWas = ''; }; // clicked: its room may open in the same moment
function drawTurner() { // the big round button above the thing that was clicked or moved: only while that thing is seen, and not after another menu
  const now = menu(); if (!G.sel || !menuWas) menuWas = now; else if (menuWas !== now) G.sel = null;
  const t = !G.tool && !carry && !drag && !pan?.moved && !G.panel && G.world.view !== 'out' && placed(G.sel); if (!t || !canTurn(t.t) || (t.f || 0) !== floorNow()) return turner.style.display = 'none';
  const [w, d] = L.dims(t.t, t.rot), y = floorNow() * 2.2, q = G.world.toScreen(t.x + w / 2, y + 1.2, t.z), on = G.world.toScreen(t.x + w / 2, y, t.z + d / 2); if (on.px < 0 || on.px > innerWidth || on.py < (G.top || 0) || on.py > document.querySelector('.tray').offsetTop) return turner.style.display = 'none'; turner.style.display = 'block'; turner.style.transform = `translate(${q.px}px,${Math.max((G.top || 0) + 90, q.py - 14)}px) translate(-50%,-100%)`; put(turner, btn('turn', 'round', icon.turn));
}
// The back wall hides what stands close behind it (its height at our slope: two cells). Such a thing moves up a little, so it is seen.
function inFront(x, z, w, d) {
  if (k0 !== L.version) { k0 = L.version; backs = {}; for (const e of Object.keys(L.s.floors[0]?.cells || {})) { const [a, b] = e.split(',').map(Number); (backs[a] ||= new Set()).add(b); } }
  let up = z; for (let a = x; a < x + w; a++) for (const b of backs[a] || []) if (b >= z + d && !backs[a].has(b - 1)) up = Math.min(up, b - 2 - d); return Math.max(0, up < z - 2 ? z : up);
}
let k0 = -1, backs = {};
export const busy = () => !!(G.tool || G.draft || G.tray || G.panel || carry || drag || press || pan || mid);
function makePlan(g) {
  const { tool, key: k } = G.tool, f = floorNow();
  if (tool === 'wall') return L.wallPlan(f, g.wx, g.wz);
  if (tool === 'door') return L.doorPlan(g.wx, g.wz);
  if (tool === 'item') { // the room under the mouse decides, so a wide thing near a wall slides inside
    const D = ITEMS[k], [w, d] = L.dims(k, G.rot); let x = Math.round(g.wx - w / 2), z = Math.round(g.wz - d / 2), r = L.roomAt(f, g.x, g.z) || D.back && (L.roomAt(f, g.x, g.z + 1) || L.roomAt(f, g.x, g.z + 2));
    if (r) { x = Math.max(r.x, Math.min(x, r.x + r.w - w)); z = Math.max(r.z, Math.min(z, r.z + r.h - d)); } return { ...L.itemPlan(k, f, x, z, false, G.rot ?? undefined) };
  }
  if (tool === 'out') { const [w, d] = L.dims(k, G.rot), x = Math.round(g.wx - w / 2), z = Math.round(g.wz - d / 2), rot = G.rot ?? undefined, up = OUT[k].road || OUT[k].paint ? z : inFront(x, z, w, d), p = up !== z && L.outPlan(k, x, up, false, rot); return { ...(p?.ok ? p : L.outPlan(k, x, z, false, rot)) }; }
  if (tool === 'hang') { const w = wallPoint(); return { ...L.wallThingPlan(k, f, w.px, w.pz), ...w }; }
  const h = !(drag?.list?.length > 1) && G.world.hit(m.px, m.py); if (h?.kind === 'litter') return { ok: true, what: 'litter', id: h.id, name: 'Мусор', x: g.x, z: g.z };
  return { ...(drag?.what ? L.eraseManyPlan(f, drag.list, drag.what) : L.erasePlan(f, g.x, g.z, touched())), x: g.x, z: g.z };
}
const cell = () => { const g = G.world.ground(m.px, m.py); return g ? g.x + ',' + g.z : ''; };
function done(r, sound) {
  if (r?.ok) { play(sound); hush(); G.dirty = true; G.hint = null; idle = 0; quiet = cell(); } else if (r?.msg) { play('no'); shake = .35; G.world.nope?.(); }
  key = ''; return !!r?.ok;
}
function commit(g) {
  const { tool, key: k } = G.tool, f = floorNow(), p = plan; if (!p) return;
  // The house whose walls stand now asks for its entrance; while another one has gaps the walls stay in the hand, unless they were only on the way to something.
  const go = () => { const then = G.after; drop(); G.after = null; if (then) G.hint = then; };
  if (tool === 'wall' && done(L.addWall(f, g.wx, g.wz), 'build')) { const e = p.list[0], b = L.buildingAt(e.x, e.z); workAt(e.x, e.z); if (L.wallsDone(f, b)) { if (G.after || L.wallsDone(f)) { const more = G.after; go(); if (!more && !b.doors.length) G.hint = ['build', 'door']; } } }
  if (tool === 'door' && done(L.addDoor(g.wx, g.wz), 'build')) { workAt(p.e.x, p.e.z); go(); }
  // One wants many desks but only one board: what one wants many of stays in the hand, the last one that a room needed leaves it.
  const n = L.s.id, t0 = tool === 'item' || tool === 'hang' ? L.roomAt(f, p.x, p.z) : null, lack = r => r && (k === 'door' ? L.doorsOf(r).length < 1 : L.have(r, k) < (L.needs(r)[k] || 0)), was = lack(t0), stays = r => (ITEMS[k] || OUT[k])?.many && !(was && !lack(r) && G.tray === 'room' && G.tab === 'need');
  if (tool === 'item' && done(L.addItem(k, f, p.x, p.z, p.rot), 'put')) { G.sel = n; G.near = t0?.id || G.near; if (!stays(t0)) drop(true); return; }
  if (tool === 'hang') { if (done(L.addWallThing(k, f, p.px, p.pz), 'put')) { G.near = t0?.id || G.near; if (!stays(t0)) drop(true); } return; }
  if (tool === 'out' && putOut(k, p)) { G.sel = n; if (!OUT[k].many) drop(true); const o = L.s.out.find(o => o.id === n); if (o) { const [w, h] = L.dims(o.t, o.rot); showSpot(o.x + w / 2, o.z + h / 2, w, h); } return; }
  if (p.lost) return done(p);
  if (tool === 'erase' && L.asksFirst(p)) { const list = drag?.what && drag.list, what = drag?.what; return sure(p, () => { const r = list ? L.eraseMany(f, list, what) : L.erase(f, p.x, p.z); if (r.ok) { play('erase'); G.dirty = true; oops(); } }); }
  if (p.what === 'litter') return pickLitter(p.id);
  if (tool === 'erase' && !p.ok && p.msg && drag?.list?.length > 1) toast(p.msg); // a stroke that takes nothing says why
  if (tool === 'erase' && done(drag?.what ? L.eraseMany(f, drag.list, drag.what) : p, 'erase')) { rest = { px: m.px, py: m.py, t: performance.now() + 1000 }; quiet = ''; if (p.what === 'room' || p.gone?.length > 1 || (p.walls || p.things || []).length > 1) oops(); }
}

/* ---------- the draft: draw, pull a corner, move, build ---------- */
const cornerAt = (cx, cz) => { const d = G.draft; return G.world.toScreen(cx > 0 ? d.x + d.w : d.x, d.f * 2.2 + .02, cz > 0 ? d.z + d.h : d.z); };
const CORNERS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
// What the mouse would take: a corner (generous, but never more than a third of the draft), the draft itself, or nothing.
function under() {
  const d = G.draft, g = G.world.ground(m.px, m.py); if (!d || !g) return null;
  if (d.type !== 'stairs' && !d.join) { const p = CORNERS.map(c => cornerAt(...c)), wide = Math.min(p[1].px - p[0].px, p[2].py - p[0].py), r = Math.max(24, Math.min(44, wide * .36)); let b = null, bd = r; p.forEach((q, i) => { const e = Math.hypot(q.px - m.px, q.py - m.py); if (e < bd) { bd = e; b = i; } }); if (b != null) { const [cx, cz] = CORNERS[b]; return { what: 'corner', i: b, cx, cz, dx: (cx > 0 ? d.x + d.w : d.x) - g.wx, dz: (cz > 0 ? d.z + d.h : d.z) - g.wz }; } }
  return !d.sides && g.x >= d.x && g.x < d.x + d.w && g.z >= d.z && g.z < d.z + d.h ? { what: 'move', dx: d.x - g.wx, dz: d.z - g.wz } : null;
}
const setDraft = d => { const was = G.draft, sig = q => q && [q.x, q.z, q.w, q.h, q.plan.ok].join(); G.draft = d; if (sig(was) !== sig(d) && performance.now() - soundAt > 70) { soundAt = performance.now(); play('pick', [[was && d.w * d.h < was.w * was.h ? 620 : 760, 0, .05, .05, 'sine', 900]]); } };
function takeUp(g) { // the mouse goes down with a floor, a room or a size in the hand
  const T = G.tool, f = floorNow(), h = under(); hush(); idle = 0; if (h) return press = { ...h, was: G.draft };
  if (T.tool === 'size' || T.tool === 'room' && !L.isFloor(f, g.x, g.z)) return pan = { px: m.px, py: m.py, x0: m.px, y0: m.py }; // beside the floor the mouse moves the garden, as always
  press = { what: 'new', a: { x: g.x, z: g.z }, x0: m.px, y0: m.py, was: G.draft };
}
function follow() { // the draft is where the mouse is, at once
  const g = press && G.world.ground(m.px, m.py); if (!g) return; const d = press.was, { dx, dz } = press;
  if (press.what === 'corner') { const x = Math.round(g.wx + dx), z = Math.round(g.wz + dz); if (press.at !== x + ',' + z) { press.at = x + ',' + z; setDraft(D.corner(d, press.cx, press.cz, x, z)); } }
  else if (press.what === 'move') { const x = Math.round(g.wx + dx), z = Math.round(g.wz + dz); if (x !== G.draft.x || z !== G.draft.z) setDraft(D.move(d, x, z)); }
  else if (press.pulled || (g.x !== press.a.x || g.z !== press.a.z) && Math.hypot(m.px - press.x0, m.py - press.y0) > 8) { press.pulled = true; const at = g.x + ',' + g.z; if (press.at !== at && G.tool.key !== 'stairs') setDraft(D.pull(typeOf(G.tool), floorNow(), press.a, g)); else if (press.at !== at) { const c = D.click('stairs', floorNow(), g.x, g.z); if (c.plan) setDraft(c); } press.at = at; }
}
// A corner under the board cannot be taken: the camera goes up a little.
const wholeDraft = () => { const d = G.draft; if (d && !press && !mid && !G.world.moving && cornerAt(-1, -1).py < (G.top || 0) + 26) showSpot(d.x + d.w / 2, d.z + d.h / 2, d.w, d.h); };
function letDraft() { // the mouse goes up: the draft stays
  follow(); const p = press; press = null; setTimeout(wholeDraft, 150); if (p.what !== 'new' || p.pulled) return;
  const d = D.click(typeOf(G.tool), floorNow(), p.a.x, p.a.z); if (d.plan) setDraft(d); else if (!p.was) { play('no'); toast(d.msg); }
}
export const cancelPull = () => { if (!press) return false; G.draft = press.was; press = null; return true; };
// «Построить»: the only press that pays.
export function buildDraft() {
  const d = G.draft; if (!d) return; const size = d.sides, q = G.world.toScreen(d.x + d.w / 2, d.f * 2.2, d.z + d.h / 2), r = D.build(d); if (!r.ok) { play('no'); G.world.nope?.(); return; }
  if (r.cost > 0) G.spend = { x: q.px, y: q.py }; if (r.cost < 0) G.gift = { n: -r.cost, t: performance.now() }; done(r, 'build'); if (r.lostMsg) toast(r.lostMsg); if (d.type === 'floor' && G.after) G.hint = G.after; workAt(d.x + (d.w >> 1), d.z + (d.h >> 1)); G.near = r.id || G.near; drop(); if (size) act.sized(d.id);
}
function drawGrips(on) { // four round yellow corners, always the same size on the screen
  if (!grips.length) grips = CORNERS.map(() => el('grip')); const d = G.draft, show = on && d.type !== 'stairs' && !d.join && press?.what !== 'new', h = show && (press || under());
  grips.forEach((e, i) => { e.style.display = show ? 'block' : 'none'; if (!show) return; const q = cornerAt(...CORNERS[i]); e.className = `grip ${d.plan.ok || d.plan.poor ? '' : 'bad'} ${h?.what === 'corner' && h.i === i ? 'on' : ''}`; e.style.left = q.px + 'px'; e.style.top = q.py + 'px'; });
}
function updateDraft() {
  if (G.draft && G.draft.f !== floorNow()) return drop(); if (press) follow(); else if (G.draft) G.draft = D.fresh(G.draft);
  const d = G.draft, g = m.over && G.world.ground(m.px, m.py), f = floorNow(), h = !press && m.over && under(); drawGrips(!!d && G.world.view !== 'out'); tag.style.display = 'none'; key = '';
  cv.style.cursor = press ? press.what === 'move' ? 'grabbing' : 'crosshair' : h ? h.what === 'move' ? 'grab' : h.cx === h.cz ? 'nwse-resize' : 'nesw-resize' : 'crosshair';
  if (d) return G.world.ghost({ tool: 'draft', key: d.type, f, plan: { ok: !!(d.plan.ok || d.plan.poor), x: d.x, z: d.z, w: d.w, h: d.h, ...D.paint(d), id: d.id } });
  const lit = g && G.tool.tool !== 'size' && (G.tool.tool === 'floor' ? !L.isFloor(f, g.x, g.z) && (!f || L.isFloor(f - 1, g.x, g.z)) : L.isFloor(f, g.x, g.z) && (!L.roomAt(f, g.x, g.z) || L.roomAt(f, g.x, g.z).type === G.tool.key)); G.world.ghost(lit ? { tool: 'cell', f, plan: { ok: true, x: g.x, z: g.z } } : null);
}

const pickLitter = id => { play('pick'); G.sim.pickLitter(id); L.s.seenLitter = 1; G.dirty = true; };
// Without a tool a pressed and dragged thing comes along with the mouse.
// Something broken under the mouse. With a tool in the hand only its sign counts: the thing itself can still be erased or drawn over.
const sick = () => { const h = G.started && L.broken().length && G.world.hit(m.px, m.py); return h?.broken && (!G.tool || h.sign) ? h : null; };
function lift(e) {
  const w = wallHit(pan.x0, pan.y0), d = !w && doorHit(pan.x0, pan.y0); if (d) { carry = { t: d, entrance: true }; pan = null; G.panel = G.sel = null; L.s.seenDrag = 1; hush(); return true; }
  const h = w ? { kind: 'hang', id: w.id } : G.world.hit(pan.x0, pan.y0), t = L.movePlan && ['item', 'out', 'hang'].includes(h?.kind) && [...L.s.items, ...L.s.out, ...(L.s.wall || [])].find(q => q.id === h.id); if (!t) return false;
  const g = G.world.ground(pan.x0, pan.y0); carry = { t, dx: g.wx - t.x, dz: g.wz - t.z }; pan = null; G.panel = G.sel = null; L.s.seenDrag = 1; hush(); return true;
}
const carryPlan = () => { if (carry.entrance) { const g = G.world.ground(m.px, m.py); return { ...L.movePlan(carry.t.id, 0, g.wx, g.wz), px: g.wx, pz: g.wz }; } if (carry.t.dx || carry.t.dz) { const w = wallPoint(); return { ...L.movePlan(carry.t.id, floorNow(), w.px, w.pz), ...w }; } const g = G.world.ground(m.px, m.py); return near(g.wx - carry.dx, g.wz - carry.dz); };
// The cell under the hand, else a free one within half a cell of it.
function near(x, z) { const l = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const X = Math.round(x) + a, Z = Math.round(z) + b, d = Math.max(Math.abs(X - x), Math.abs(Z - z)); if (d < .85) l.push([a || b ? d : 0, X, Z]); } let one; for (const [, X, Z] of l.sort((p, q) => p[0] - q[0])) { const p = L.movePlan(carry.t.id, carry.t.f || 0, X, Z, carry.rot); one ||= p; if (p.ok) return { ...p }; } return { ...one }; }
function letGo(ok) { // over a bad place the thing stays in the hand; the next click tries again, Escape brings it back
  if (!carry) return; const p = ok && carryPlan(); if (p) { const id = carry.t.id, was = JSON.stringify(carry.t), r = p.px != null ? L.moveThing(id, floorNow(), p.px, p.pz) : L.moveThing(id, carry.t.f || 0, p.x ?? carry.t.x, p.z ?? carry.t.z, p.rot ?? carry.rot); if (!r?.ok) { play('no'); shake = .35; G.world.nope?.(); if (r?.msg) toast(r.msg); return; } if (was !== JSON.stringify([...L.s.items, ...L.s.out, ...L.s.wall, ...L.s.doors].find(q => q.id === id))) done(r, 'put'); G.sel = id; } carry = null; quiet = ''; key = ''; G.world.ghost(null); goOn(); }
// The entrance was carried aside: back to the floor that was being drawn.
function goOn() { const e = G.move, d = e && L.s.doors.find(q => q.id === e.id); if (!d || d.x === e.x && d.z === e.z && d.dx === e.dx && d.dz === e.dz) return; G.move = null; G.tray = 'build'; G.group = G.page = G.sel = null; pickTool('floor', 'floor'); setDraft(D.ask({ ...e.draft })); }

// The middle button drags the view and does nothing else. What the left hand holds waits for it, and goes on from the mouse afterwards.
const held = () => [[pan, 'x0', 'y0'], [press, 'x0', 'y0'], [drag?.at, 'px', 'py']].filter(([o, x]) => o?.[x] != null);
const onScreen = g => G.world.toScreen(g.wx, floorNow() * 2.2, g.wz);
function takeView() { mid = { px: m.px, py: m.py, on: held().map(([o, x, y]) => { const g = G.world.ground(o[x], o[y]), q = onScreen(g); return { o, x, y, g, dx: o[x] - q.px, dy: o[y] - q.py }; }) }; }
function pullView() {
  if (!mid.moved && Math.hypot(m.px - mid.px, m.py - mid.py) < 4) return; mid.moved = true; moved();
  const a = G.world.ground(mid.px, mid.py), b = G.world.ground(m.px, m.py); G.world.pan(a.wx - b.wx, a.wz - b.wz); mid.px = m.px; mid.py = m.py;
}
function leaveView() {
  const { moved: far, on } = mid; mid = null; key = ''; idle = 0; if (pan) { pan.px = m.px; pan.py = m.py; } if (!far || !(pan || press || drag || carry)) return;
  G.world.jump(); for (const { o, x, y, g, dx, dy } of on) { const q = onScreen(g); o[x] = q.px + dx; o[y] = q.py + dy; } // the camera stands still at once, and a press stays on the ground where it was made
}
export function initTools(canvas) {
  cv = canvas; tag = el('tag'); hand = el('hand'); hand.innerHTML = icon.hand; turner = el('turner');
  const at = e => { m.px = e.clientX; m.py = e.clientY; m.over = e.target === cv; };
  addEventListener('mousedown', e => {
    if (e.button !== 1) return mid && (e.preventDefault(), e.stopImmediatePropagation()); if (!e.target.closest?.('#view,.mark,.turner')) return;
    e.preventDefault(); /* no scrolling circle */ at(e); if (G.started) takeView();
  }, true);
  addEventListener('auxclick', e => e.button === 1 && e.preventDefault());
  addEventListener('mousemove', e => {
    at(e); if (mid) { if (e.buttons & 4) return pullView(); leaveView(); } if (drag?.list) rub(); if (!pan) return; const far = Math.hypot(e.clientX - pan.x0, e.clientY - pan.y0) > (pan.sick ? 16 : 6); if (!pan.moved && !G.tool && !pan.sign && far && lift(e)) return; // a press on something broken may tremble
    const a = G.world.ground(pan.px, pan.py), b = G.world.ground(e.clientX, e.clientY); if (far) pan.moved = true;
    if (a && b && pan.moved) moved(), G.world.pan(a.wx - b.wx, a.wz - b.wz); pan.px = e.clientX; pan.py = e.clientY;
  });
  // A mark above a room lets a drag through to what is under it; a plain click still presses the mark.
  addEventListener('mousedown', e => { if (!e.button && !G.tool && e.target.closest?.('.mark')) { at(e); pan = { px: m.px, py: m.py, x0: m.px, y0: m.py }; } });
  cv.addEventListener('mousedown', e => {
    if (e.button === 1) return; at(e); if (e.button === 0 && again(e)) return; if (paused()) { if (G.started) act.back(); return; } if (carry && !e.button) return; if (e.button === 2) return carry ? letGo(false) : cancelPull() ? 0 : drag ? (drag = null, key = '') : act.back();
    if (e.button) return; const g = G.world.ground(m.px, m.py), ill = sick(); if (ill && G.tool) { drag = null; return fix(ill.id); }
    if (!G.tool) return pan = { px: m.px, py: m.py, x0: m.px, y0: m.py, sick: ill?.id, sign: ill?.sign }; if (!g) return; if (drawn(G.tool)) return takeUp(g);
    const erase = G.tool.tool === 'erase'; if (erase && rest && performance.now() < rest.t && Math.hypot(m.px - rest.px, m.py - rest.py) < 14) return; // a second click in the same place would take what lies behind
    drag = { x: g.x, z: g.z }; if (!erase && G.tool.key !== 'path') { quiet = ''; drag.at = { px: m.px, py: m.py, g, plan: makePlan(g) }; } if (erase) { drag.list = []; rub(); } hush(); key = ''; painted = '';
  });
  addEventListener('mouseup', e => {
    if (mid) { at(e); if (e.button === 1) leaveView(); else if (!e.button) { pan = press = drag = null; key = ''; } return; } // the left button let go meanwhile: nothing is built, what is carried stays in the hand
    if (e.button) return; at(e); if (carry) return letGo(m.over); if (press) return letDraft();
    if (pan) { const p = pan; pan = null; if (!p.moved && p.sick != null) return fix(p.sick); if (!p.moved && m.over && !drawn(G.tool)) look(); return; }
    if (!drag || !G.tool) return; const g = G.world.ground(m.px, m.py);
    if (g && (m.over || G.tool.tool === 'erase')) { const at = drag.at, here = at && Math.hypot(m.px - at.px, m.py - at.py) < 9; plan = here ? at.plan : makePlan(g); if (G.tool.key !== 'path') commit(here ? at.g : g); } // a press counts where it was made, also when the camera moves meanwhile
    drag = null; key = '';
  });
  cv.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('contextmenu', e => e.preventDefault());
  // Wheel, two fingers apart on a trackpad (the browser calls it wheel with ctrl) and the + and - keys.
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); if (e.target === cv && G.started) moved(), G.world.zoom(e.ctrlKey ? Math.exp(-e.deltaY * .012) : e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); }, { passive: false });
  addEventListener('keydown', e => {
    if (e.code === 'Enter' && G.draft && !press) { e.preventDefault(); return act.build(); }
    if (e.code === 'Escape') return carry ? letGo(false) : cancelPull() ? 0 : drag ? (drag = null, key = '') : act.back();
    if (e.ctrlKey || e.metaKey) { if (e.code === 'KeyZ' && !paused()) act.undo(); return; }
    if (e.code === 'KeyR' && !e.repeat && !paused()) return turn();
    if (/^(Equal|NumpadAdd|Minus|NumpadSubtract)$/.test(e.code) && !paused()) return zoomBy(/Add|Equal/.test(e.code) ? 1.25 : .8);
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && G.sim.clock.on && !paused()) act.pause(); return; }
    if (/^(Arrow|Key[WASD]$)/.test(e.code)) { e.preventDefault(); keys.add(e.code); }
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); if (mid) leaveView(); letGo(false); cancelPull(); drag = pan = null; });
}
// The eraser takes along what the mouse touches. The first thing says of which kind.
function rub() {
  const g = G.world.ground(m.px, m.py); if (!g) return; const id = touched(), last = drag.list.at(-1); if (last && last[0] === g.x && last[1] === g.z && last[2] === id) return;
  if (!drag.what) { drag.list = []; const p = L.erasePlan(floorNow(), g.x, g.z, id); drag.what = p.what; } drag.list.push([g.x, g.z, id]);
}
// Things of the yard and the road answer when they are clicked: a sound, a sign above them and, when the world can, a hop.
const SIGN = { dog: '🐾', hedgehog: '🐾', moose: '🌿', birdbath: '🐦', beehotel: '🐝', tree: '🍃', flowers: '🦋', pond: '🦆', fountain: '💧', truck: '📦', cars: '🚗', busstop: '🚌', icecream: '🍦', snowlantern: '✨', gnome: '👋', flagpole: '👋', vegbed: '🥕', obin: '✨', seat: '🙂', postbox: '💌' };
function answer(id) {
  const o = L.s.out.find(q => q.id === id); if (!o) return; const [w, d] = L.dims(o.t, o.rot); play('hop'); G.world.hop?.(id); G.world.fx(SIGN[o.t] || (OUT[o.t].play ? '😄' : '✨'), o.x + w / 2, 1.4, o.z + d / 2);
}
function honk() {
  if (floorNow() && G.world.view !== 'out') return false;
  const v = G.sim.vehicles.filter(v => !v.hidden && !v.gone).map(v => { const p = G.world.toScreen(v.x, .5, v.z), q = G.world.toScreen(v.x + 1, .5, v.z); return { v, d: Math.hypot(p.px - m.px, p.py - m.py) / (q.px - p.px) }; }).sort((a, b) => a.d - b.d)[0];
  if (!v || v.d > (/bus|truck/.test(v.v.kind) ? 1.9 : 1.2)) return false;
  play('hop', [[330, 0, .14, .07, 'triangle'], [330, .2, .2, .07, 'triangle']]); G.world.hop?.(v.v.id); G.world.fx('🎵', v.v.x, 1.6, v.v.z); return true;
}
// Upstairs a lower house stands closed. Its roof or wall under the mouse: that house, else null.
function roofHit() {
  const f = floorNow(); if (!f || G.world.view === 'out') return null; const at = G.world.toScreen, low = L.buildings().filter(b => b.height <= f); if (!low.length) return null;
  const g = G.world.ground(m.px, m.py); if (g && L.isFloor(f, g.x, g.z)) return null; const u = at(1, 0, 0).px - at(0, 0, 0).px;
  return low.find(b => { const y = b.height * 2.2, a = at(b.x, 0, b.z + b.h), c = at(b.x + b.w, y + 3, b.z), l = Math.min(a.px, at(b.x, y, b.z).px) - u, r = Math.max(c.px, at(b.x + b.w, 0, b.z + b.h).px) + u; if (m.px < l || m.px > r || m.py < c.py || m.py > a.py) return false;
    return b.cells.some(([x, z]) => { for (let h = 0; h <= y + 1; h += .7) { const q = at(x + .5, h, z + .5); if (Math.abs(q.px - m.px) < u * .7 && Math.abs(q.py - m.py) < u * .7) return true; } return false; }); }) || null;
}
function look() { // a click without a tool
  const low = roofHit(); if (low) { act.view(low.height - 1); workAt(...low.cells[0]); showSpot(low.x + low.w / 2, low.z + low.h / 2, low.w + 1, low.h + 1); return; } // down to that house: its roof comes off
  if (G.world.poke(m.px, m.py) || honk()) return;
  const h = G.world.hit(m.px, m.py); if (h?.kind === 'out') answer(h.id); if (!h?.kind) { G.sel = null; return; }
  if (h.kind === 'agent') { if (G.sim.agents.find(a => a.id === h.id)?.veil) return; /* in the toilet nobody is disturbed */ play('hop'); G.sim.hop(h.id); act.think(h.id); }
  else if (h.kind === 'litter') pickLitter(h.id);
  else { choose(h.kind === 'item' || h.kind === 'out' ? h.id : null); const id = h.room?.id ?? h.room ?? (h.kind === 'room' ? h.id : null), r = L.s.rooms.find(q => q.id === id); if (r && r.type !== 'stairs') { play('click'); act.room(r.id); } }
}

/* ---------- the finger that shows how ---------- */
let spot = null, spotKey = '';
// A free piece of wall for this thing, in the open room when there is one. Asked of the rules, so the hand never points at a taken place.
function hangSpot(k, f) {
  const own = homeRoom(), ok = q => q && L.wallThingPlan(k, f, q.x, q.z).ok; if (!own) { const b = L.spot('hang', k, f); return ok(b) ? b : null; }
  if (k === 'door') { const way = wayOf(own) || L.s.rooms.map(r => L.doorsOf(r).length ? wayOf(r) : null).concat(/stairs/.test([L.task()?.point]) ? stairsDoor(f) : null).find(q => q?.x != null && q.f === f && q.room === own.id); if (way?.x != null) return ok(way) ? way : null; /* also in the wall of the next room, when the way goes through it */ const b = L.spot('hang', k, f), near = b && [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]].some(([x, z]) => L.inRoom(own, Math.floor(b.x + x), Math.floor(b.z + z))); if (near && ok(b)) return b; } // a door that leads to the way
  let best = null, bd = 1e9; const cx = own.x + own.w / 2; for (const c of Object.keys(own.cells)) { const [x, z] = c.split(',').map(Number); for (const [dx, dz, far] of k === 'door' ? [[0, 1, 0], [1, 0, 9], [-1, 0, 9], [0, -1, 19]] : [[0, -1, 0], [1, 0, 9], [-1, 0, 9], [0, 1, 19]]) { const q = { x: x + .5 + dx * .4, z: z + .5 + dz * .4 }, d = far + Math.abs(x + .5 - cx); if (d < bd && !L.inRoom(own, x + dx, z + dz) && ok(q)) { bd = d; best = q; } } }
  return best;
}
// Children stand before a basin: nothing may be there.
function freeFront(r, p) { const [w, d] = L.dims('basin', p.rot), [dx, dz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][p.rot]; for (let x = p.x; x < p.x + w; x++) for (let z = p.z; z < p.z + d; z++) if (!L.inRoom(r, x + dx, z + dz) || L.itemsIn(r).some(i => { const [a, b] = L.dims(i.t, i.rot); return x + dx >= i.x && x + dx < i.x + a && z + dz >= i.z && z + dz < i.z + b; })) return false; return true; }
// A point near x, z where a press does it, also when it lands a little beside: a turned thing changes its place at the edge of a cell.
function sureSpot(x, z) {
  for (const [a, b] of [[0, 0], [0, .3], [0, -.3], [.3, 0], [-.3, 0], [.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]]) {
    const l = [[0, 0], [.15, .15], [-.15, .15], [.15, -.15], [-.15, -.15]].map(([c, d]) => { const wx = x + a + c, wz = z + b + d; return makePlan({ wx, wz, x: Math.floor(wx), z: Math.floor(wz) }); }), p = l[0];
    if (l.every(q => q.ok && q.x === p.x && q.z === p.z && q.rot === p.rot)) return { x: x + a, z: z + b, p };
  } return null;
}
// Where more floor is good: above the storey below, beside a house, else (or when the task speaks of one more house) a place of its own.
const rect = (x, z, w, h) => ({ x: x + .5, z: z + .5, to: { x: x + w - .5, z: z + h - .5 } }), boxOf = c => { const X = c.map(q => q[0]), Z = c.map(q => q[1]), a = Math.min(...X), n = Math.min(...Z); return [a, n, Math.max(...X) + 1, Math.max(...Z) + 1]; };
function floorSpot(f) {
  const R = ROOMS[G.after?.[1] || aim()[1]] || L.task()?.point?.[0] === 'rooms' && ROOMS[L.task().point[1]] || ROOMS.class, [p, q] = R.good.map(e => e + 2); let one = null;
  const put = (x, z, w, h) => { const r = one || x < 0 || z < 0 ? null : L.floorPlan(f, x, z, w, h); if (r?.ok || r?.poor) one = rect(x, z, w, h); };
  if (!f && !G.after && wanted(0)?.house && (one = ownSpot())) return one;
  if (f) for (const b of houses(f - 1)) { const [a, n, c, m] = boxOf(b.cells.filter(e => L.isFloor(f - 1, ...e))); if (L.cells(f, b) < 20) { put(a, n, c - a, m - n); for (const s of b.stairs) put(Math.max(0, s.x - 3), Math.max(0, s.z - 1), 8, 7); } if (one) return one; }
  for (const b of houses(f)) { // so large that a good room and a way to it fit
    const [a, n, c, m] = boxOf(b.cells.filter(e => L.isFloor(f, ...e))); for (const [w, h] of [[p, q], [p - 1, q - 1], [4, 4]]) { for (let z = n; z <= m - 3; z++) { put(c, z, w, h); put(a - w, z, w, h); } for (let x = a; x <= c - 3; x++) { put(x, m, w, h); put(x, n - h, w, h); } if (one) return one; }
  }
  return f ? null : ownSpot();
}
// A free place for one more house, near the others but not too near.
function ownSpot() {
  const l = houses(0), [a, n, c, m] = boxOf(l.length ? l[0].cells : [[20, 12]]);
  for (const [w, h] of [[8, 7], [6, 6], [4, 4], [3, 3]]) { const all = []; for (let x = 1; x + w < L.GX; x++) for (let z = 1; z + h < L.GZ - 3; z++) all.push([Math.hypot(x + w / 2 - (a + c) / 2, (z + h / 2 - (n + m) / 2) * 1.3), x, z]);
    for (const [, x, z] of all.sort((p, q) => p[0] - q[0])) { let free = true; for (let i = x - 2; free && i < x + w + 2; i++) for (let j = z - 2; j < z + h + 2; j++) if (L.isFloor(0, i, j)) { free = false; break; } if (!free) continue; const r = L.floorPlan(0, x, z, w, h); if (r.ok || r.poor) return rect(x, z, w, h); } }
  return null;
}
function search() { // a place where the chosen thing fits
  const { tool, key: k } = G.tool, f = floorNow(), mid = l => l.sort((a, b) => a.x - b.x)[l.length >> 1];
  if (tool === 'floor') return !f && !L.cells(f) ? { x: 15, z: 8, to: { x: 29, z: 18 } } : floorSpot(f);
  // The first house that has something to do here: the one of the last work, then its neighbours.
  if (tool === 'wall') { for (const b of houses(f)) { const l = L.missingWalls(f, b), e = G.after && l[0] || mid(l.filter(e => e.dz > 0)) || l[0]; if (e) return { x: e.x + .5 + e.dx / 2, z: e.z + .5 + e.dz / 2 }; } return null; }
  if (tool === 'door') { for (const b of [...houses(0)].sort((p, q) => !!p.doors.length - !!q.doors.length)) { const l = L.wallsDone(0, b) || !b.doors.length ? L.perimeter(0, b).filter(e => L.doorPlan(e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5).ok) : [], e = mid(l.filter(e => e.dz > 0)) || l[0]; if (e) return { x: e.x + .5 + e.dx / 2, z: e.z + .5 + e.dz / 2 }; } return null; }
  if (tool === 'room') { const c = houses(f).flatMap(b => b.cells); const [gw, gh] = ROOMS[k].good, [mw, mh] = ROOMS[k].min; for (const [w, h] of k === 'stairs' ? [[gw, gh]] : [[gw, gh], [gh, gw], [mw, mh], [mh, mw]]) for (const [x, z] of c) if (L.isFloor(f, x, z) && L.isFloor(f, x + w - 1, z + h - 1) && !L.roomAt(f, x, z)) { const p = L.roomPlan(k, f, x, z, w, h); if ((p.ok || p.poor) && !p.grow) return k === 'stairs' ? { x: x + 1, z: z + 1.5 } : { x: x + .5, z: z + .5, to: { x: x + w - .5, z: z + h - .5 } }; } }
  if (tool === 'item') { const D = ITEMS[k], own = homeRoom(), lacks = r => !own || missing(r)?.[1] !== k || L.have(r, k) < (L.needs(r)[k] || 0);
    for (const all of [false, true]) for (const r of own ? [own] : L.s.rooms) if (r.f === f && (!D.rooms || D.rooms.includes(r.type)) && lacks(r)) for (let z = r.z + (all ? 0 : ['desk', 'chair', 'bench'].includes(k) ? 2 : k === 'ring' ? 1 : 0); z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x += k === 'desk' && !all ? 2 : 1) { const q = L.itemPlan(k, f, x, z, false, G.rot ?? undefined); if (!q.ok) continue;
      const [w, d] = L.dims(k, q.rot), at = sureSpot(q.x + w / 2, q.z + d / 2); if (at && L.inRoom(r, at.p.x, at.p.z) && (all || k !== 'basin' || freeFront(r, at.p))) return at; }
    return null; }
  if (tool === 'hang') { const b = hangSpot(k, f), q = b && b.z % 1; return b && { x: b.x, z: b.z, y: q < .2 ? 1 : q > .8 ? .2 : .8 }; }
  if (tool === 'out') { const D = OUT[k], c = G.world.ground(innerWidth / 2, innerHeight * .45), b = c && L.nearestOut(k, Math.round(c.wx - D.w / 2), Math.round(c.wz - D.d / 2)); if (b && !D.road && !D.paint) { const z = inFront(b.x, b.z, b.w, b.h); if (z !== b.z && L.outPlan(k, b.x, z).ok) b.z = z; } return b && { x: b.x + b.w / 2, z: b.z + b.h / 2, w: b.w, h: b.h }; }
  return null;
}
// Once, when some things stand: a hand takes one, carries it a little and lets go.
let demo = 0, copy;
function showDrag(dt) {
  copy ||= el('copy'); const f = floorNow(), free = !G.tool && !pan && !carry && !paused() && !G.follow && !G.tray && G.world.view !== 'out' && !L.s.seenDrag && idle > 2 && !L.task()?.say && aim()[0] !== 'day' && !L.progress()?.done && L.s.items.length > 3, i = free && L.s.items.findLast(i => i.f === f && !ITEMS[i.t].back);
  if (!i) { copy.style.display = 'none'; return false; } if ((demo += dt) > 10) { L.s.seenDrag = 1; G.dirty = true; }
  const t = (demo % 3.3) / 3.3, u = Math.max(0, Math.min(1, (t - .25) / .45)), e = u * u * (3 - 2 * u), [w, d] = L.dims(i.t, i.rot), q = G.world.toScreen(i.x + w / 2, f * 2.2 + .3, i.z + d / 2), n = G.world.toScreen(i.x + w / 2 + 2.5, f * 2.2 + .3, i.z + d / 2), x = q.px + (n.px - q.px) * e, held = t > .16 && t < .82, size = (n.px - q.px) * .62;
  hand.style.cssText = `display:block;opacity:${t > .92 || t < .04 ? 0 : 1};transform:translate(${x - 20}px,${q.py - 4}px) scale(${held ? .86 : 1})`; hand.classList.toggle('press', held);
  put(copy, `<img src="${thumb(i.t)}" alt="">`); copy.style.cssText = `display:${held ? 'block' : 'none'};width:${size}px;transform:translate(${x - size / 2}px,${q.py - size * .7}px)`; return true;
}
// The first broken thing: the hand taps on it. An entrance that is in the way: the hand carries it aside.
function showPress() {
  if (G.tool || pan || carry || paused() || G.world.view === 'out' || G.world.moving || idle < 1.2) return false; const b = firstBroken();
  if (G.move) { const e = G.move, d = e.draft, at = q => ({ x: q.x + .5 + q.dx * .55, z: q.z + .5 + q.dz * .55 }), a = at(e);
    if (e.ver !== L.version) { e.ver = L.version; const shut = q => { const x = q.x + q.dx, z = q.z + q.dz; return x >= d.x - 1 && x <= d.x + d.w && z >= d.z - 1 && z <= d.z + d.h; }; e.to = L.perimeter(0, L.buildingAt(e.x, e.z) || undefined).filter(q => !shut(q)).map(at).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).find(q => L.movePlan(e.id, 0, q.x, q.z).ok) || a; }
    const t = (idle % 2.6) / 2.6, u = Math.max(0, Math.min(1, (t - .2) / .5)), k = u * u * (3 - 2 * u), s = G.world.toScreen(a.x + (e.to.x - a.x) * k, .7, a.z + (e.to.z - a.z) * k); hand.style.cssText = `display:block;opacity:${t > .9 || t < .04 ? 0 : 1};transform:translate(${s.px - 20}px,${s.py - 4}px) scale(${t > .14 && t < .8 ? .86 : 1})`; return true; }
  if (!b || b.called || b.f !== floorNow()) return false; const q = spotOf(b.id), s = G.world.toScreen(q.x, b.f * 2.2 + Math.min(1, b.y), q.z); hand.style.cssText = `display:block;transform:translate(${s.px - 20}px,${s.py - 4}px) scale(${idle % 1.4 > .9 ? .86 : 1})`; return true;
}
let hidden = false, layout = '';
function showHand(dt) {
  idle += dt; if (G.aimed === true) G.aimed = 1; /* first the shelf gets its size */ else if (G.aimed && !G.panel) { G.aimed = false; const T = G.tool; if (T && ['out', 'floor', 'room', 'wall', 'door'].includes(T.tool) && (T.tool !== 'floor' || L.cells(floorNow()))) { spotKey = ''; const s = search(), t = s?.to; if (s) showSpot(t ? (s.x + t.x) / 2 : s.x, t ? (s.z + t.z) / 2 : s.z, t ? t.x - s.x : s.w, t ? t.z - s.z : s.h); } } if (G.point) { G.point = false; idle = 1.2; } if (showPress() || showDrag(dt)) return; const a = aim(), T = G.tool, dirt = !T && !pan && !carry && !paused() && !G.follow && G.world.view !== 'out' && !L.s.seenLitter && L.s.litter.find(l => (l.f || 0) === floorNow());
  if (dirt) { const p = G.world.toScreen(dirt.x, floorNow() * 2.2, dirt.z), on = idle % 1.4 > .9; hand.style.cssText = `display:block;transform:translate(${p.px - 20}px,${p.py - 4}px) scale(${on ? .86 : 1})`; return; }
  const tap = G.tab === 'items' && handsTip(homeRoom()), at = !T && !carry && !paused() && (blocked(homeRoom()) || tap)?.at; if (at && idle > 1.2 && !G.world.moving) { const p = G.world.toScreen(at.x + .5, at.f * 2.2 + .4, at.z + .5); hand.style.cssText = `display:block;transform:translate(${p.px - 20}px,${p.py - 4}px) scale(${idle % 1.4 > .9 ? .86 : 1})`; return; } // this thing stands where the door must go, or before the basin
  const fits = T && !drag && !paused() && !G.draft && (a[1] === (T.key || T.tool) || T.tool === 'wall' && L.missingWalls(floorNow()).length || T.tool === 'floor' && floorNow() && houses(floorNow()).some(b => L.cells(floorNow(), b) < 20) || T.tool === 'door' && L.buildings().some(b => !b.doors.length) || homeRoom() && missing(homeRoom())?.[1] === T.key || T.key === 'basin' && handsTip(homeRoom())?.key === 'basin');
  if (!fits || idle < 1.2 || G.world.moving) return hand.style.display = 'none';
  const k = [T.tool, T.key, L.version, G.world.view, G.room, G.rot].join(); if (k !== spotKey) { spotKey = k; spot = search(); hidden = true; }
  // The next place lies under the board or the shelf: the camera goes there. Not before both have their new size, else it looks for a gap that is not there.
  const low = document.querySelector('.tray').offsetTop || innerHeight, now = [G.top | 0, low].join(); if (now !== layout) { layout = now; return hand.style.display = 'none'; }
  if (hidden) { hidden = false; if (spot && !G.own) { const q = spot.to || spot, s = G.world.toScreen(spot.x, floorNow() * 2.2, spot.z); if (s.py < (G.top || 0) + 20 || s.py > low - 10 || s.px < 20 || s.px > innerWidth - 20) return showSpot((spot.x + q.x) / 2, (spot.z + q.z) / 2, Math.abs(q.x - spot.x) || 2, Math.abs(q.z - spot.z) || 2); } }
  if (!spot) return hand.style.display = 'none';
  const t = (idle % 2.6) / 2.6, u = spot.to ? Math.max(0, Math.min(1, (t - .2) / .5)) : 0, e = u * u * (3 - 2 * u), q = spot.to || spot;
  const s = G.world.toScreen(spot.x + (q.x - spot.x) * e, floorNow() * 2.2 + (spot.y || 0), spot.z + (q.z - spot.z) * e), press = spot.to ? t > .14 && t < .8 : t > .4 && t < .6;
  hand.style.cssText = `display:block;opacity:${t > .9 || t < .04 ? 0 : 1};transform:translate(${s.px - 20}px,${s.py - 4}px) scale(${press ? .86 : 1})`; hand.classList.toggle('press', press);
}

export function updateTools(dt) {
  drawRing(); document.body.classList.toggle('drawing', !!drag || !!press); document.body.classList.toggle('carrying', !!carry || !!pan?.moved || !!mid?.moved); document.body.classList.toggle('panning', !!mid); const v = 15 * dt, on = (...c) => c.some(k => keys.has(k)), dx = on('ArrowRight', 'KeyD') - on('ArrowLeft', 'KeyA'), dz = on('ArrowDown', 'KeyS') - on('ArrowUp', 'KeyW');
  if ((dx || dz) && G.started) moved(), G.world.pan(dx * v, dz * v);
  if (mid) { hand.style.display = tag.style.display = 'none'; if (copy) copy.style.display = 'none'; drawTurner(); drawGrips(!!G.draft && G.world.view !== 'out'); return; }
  showHand(dt); drawTurner(); shake -= dt; cv.style.cursor = G.tool ? 'crosshair' : pan?.moved ? 'grabbing' : 'default';
  if (carry) { const p = carryPlan(); cv.style.cursor = 'grabbing'; hand.style.display = 'none'; G.world.ghost({ tool: 'move', key: carry.t.t || 'door', id: carry.t.id, plan: p, f: carry.t.f || 0 });
    tag.style.display = p.ok || !p.msg ? 'none' : 'flex'; tag.classList.add('bad'); put(tag, `<b>${p.msg || ''}</b>`); tag.style.transform = `translate(${Math.min(innerWidth - tag.offsetWidth - 8, m.px + 22)}px,${Math.max(8, m.py - 58)}px)`; key = ''; return; }
  const ill = !paused() && m.over && !pan && !drag && !press && sick(); if (ill && G.tool) { if (drawn(G.tool)) updateDraft(); else G.world.ghost(null); tag.style.display = 'none'; key = ''; cv.style.cursor = 'pointer'; return; }
  if (drawn(G.tool) && !paused()) return updateDraft(); drawGrips(false);
  if (!G.tool || paused() || !m.over && !drag) { tag.style.display = 'none'; if (key !== 'none') { key = 'none'; G.world.ghost(null); }
    let up = null; if (!G.tool && m.over && !paused() && !pan && ill) cv.style.cursor = 'pointer', up = ill.kind === 'hang' || G.world.view === 'out' ? null : ill; else if (!G.tool && m.over && !paused() && !pan && G.world.view !== 'out') { const h = G.world.hit(m.px, m.py); if (h?.kind === 'item' || h?.kind === 'out') up = h; if (G.world.surprises.over(m.px, m.py) || roofHit() || h?.kind === 'agent' || h?.kind === 'litter' || h?.room && h.room.type !== 'stairs') cv.style.cursor = 'pointer'; } G.world.hover?.(up); return; }
  G.world.hover?.(null);
  const g = G.world.ground(m.px, m.py); if (!g) return;
  const T = G.tool, fine = ['wall', 'door', 'hang'].includes(T.tool) ? 4 : 2, k = [T.tool, T.key, Math.floor(g.wx * fine), Math.floor(g.wz * fine), drag?.x, drag?.z, drag?.list?.length, T.tool === 'erase' && !drag && touched(), L.s.money, G.world.view, G.rot].join() + '|';
  if (key !== k + L.version) {
    plan = makePlan(g); key = k + L.version; G.world.ghost({ tool: T.tool, key: T.key, plan, f: floorNow() });
    if (drag && T.key === 'path' && painted !== g.x + ',' + g.z) { // a quick hand leaves no gaps
      const [a, b] = painted ? painted.split(',').map(Number) : [drag.x, drag.z], first = !painted, n = Math.max(Math.abs(g.x - a), Math.abs(g.z - b)); painted = g.x + ',' + g.z;
      for (let i = first ? 0 : 1; i <= n; i++) { const p = L.outPlan('path', Math.round(a + (g.x - a) * (n && i / n)), Math.round(b + (g.z - b) * (n && i / n)), false); if (p.ok) putOut('path', p); }
    }
  }
  if (quiet === g.x + ',' + g.z && !drag) { tag.style.display = 'none'; G.world.ghost(null); key = ''; return; } quiet = '';
  const price = plan.ok && plan.cost ? (plan.cost < 0 ? `<span class="back">+ ${coins(-plan.cost)}</span>` : coins(plan.cost)) : '';
  const lost = T.tool === 'erase' && plan.ok && plan.what !== 'room' && [...(plan.classes || []).map(L.className), ...(plan.rooms || []).filter(r => !L.classOf(r)).map(r => ROOMS[r.type].name)];
  const html = plan.lost && shake < -2 ? '' : (plan.ok && T.tool === 'erase' ? `<b>${lost?.length ? 'Пропадёт: ' + lost.slice(0, 3).join(', ') + (lost.length > 3 ? '…' : '') : plan.name}</b>` : '') + price + (plan.ok || !plan.msg ? '' : `<b class="why">${plan.msg}</b>`) + ((T.tool === 'item' || T.tool === 'out') && canTurn(T.key) ? `<span class="key">${icon.turn}<b>R</b></span>` : '');
  tag.style.display = html ? 'flex' : 'none'; tag.classList.toggle('bad', !plan.ok); tag.classList.toggle('shake', shake > 0); put(tag, html);
  const W = tag.offsetWidth, x = Math.min(innerWidth - W - 8, m.px + 22), y = Math.max(8, m.py - 58); tag.style.transform = `translate(${x}px,${y}px)`;
}
