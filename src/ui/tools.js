// The mouse on the world: drawing, putting, erasing, clicking on people and rooms. And the arrow keys.
import { ROOMS, ITEMS, OUT } from '../data.js';
import { G, floorNow, paused, moved, zoomBy, showSpot } from './game.js'; import { drawRing } from './ring.js';
import { el, coins, icon, put, btn } from './dom.js';
import { play } from './sound.js';
import { act, toast, hush, sure, again, fix } from './actions.js';
import * as D from './draft.js';
// Everything of the yard is put here, a path cell by cell too.
const putOut = (k, p) => done(L.addOut(k, p.x, p.z, p.rot), 'put');
let cv, tag, turner, m = { px: 0, py: 0, over: false }, drag = null, pan = null, plan = null, key = '', keys = new Set(), shake = -9, painted = '', rest = null, quiet = '', carry = null, press = null, mid = null, grips = [], soundAt = 0;
const L = G.L;

const oops = () => { toast('Убрали', 'undo'); G.sim.sync(); }; // a lot went away at once
export function drop(keep) { if (keep !== true) G.sel = null; G.tool = G.draft = null; drag = press = null; plan = null; key = ''; G.world.ghost(null); }
// What is drawn and not carried: it becomes a draft first.
export const drawn = T => ['floor', 'room', 'size'].includes(T?.tool), typeOf = T => T.tool === 'floor' ? 'floor' : T.key;
export function pickTool(tool, k) {
  if (G.tool?.tool === tool && G.tool.key === k) return drop(); G.draft = press = null;
  if (G.world.view === 'out' || (tool === 'out' || tool === 'door') && G.world.view !== 0) G.world.setView(0);
  G.tool = { tool, key: k }; G.rot = G.sel = null; drag = null; key = '';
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
  if (r?.ok) { play(sound); hush(); G.dirty = true; quiet = cell(); } else if (r?.msg) { play('no'); shake = .35; G.world.nope?.(); }
  key = ''; return !!r?.ok;
}
function commit(g) {
  const { tool, key: k } = G.tool, f = floorNow(), p = plan; if (!p) return;
  if (tool === 'wall' && done(L.addWall(f, g.wx, g.wz), 'build') && L.wallsDone(f)) drop(); // no gap is left
  if (tool === 'door' && done(L.addDoor(g.wx, g.wz), 'build')) drop();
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
  const T = G.tool, f = floorNow(), h = under(); hush(); if (h) return press = { ...h, was: G.draft };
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
  const d = G.draft; if (!d) return; const q = G.world.toScreen(d.x + d.w / 2, d.f * 2.2, d.z + d.h / 2), r = D.build(d); if (!r.ok) { play('no'); G.world.nope?.(); return; }
  if (r.cost > 0) G.spend = { x: q.px, y: q.py }; if (r.cost < 0) G.gift = { n: -r.cost, x: q.px, y: q.py }; done(r, 'build'); if (r.lostMsg) toast(r.lostMsg); G.near = r.id || G.near; drop();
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

const pickLitter = id => { play('pick'); G.sim.pickLitter(id); G.dirty = true; };
// Without a tool a pressed and dragged thing comes along with the mouse.
// Something broken under the mouse. With a tool in the hand only its sign counts: the thing itself can still be erased or drawn over.
const sick = () => { const h = G.started && L.broken().length && G.world.hit(m.px, m.py); return h?.broken && (!G.tool || h.sign) ? h : null; };
function lift(e) {
  const w = wallHit(pan.x0, pan.y0), d = !w && doorHit(pan.x0, pan.y0); if (d) { carry = { t: d, entrance: true }; pan = null; G.panel = G.sel = null; hush(); return true; }
  const h = w ? { kind: 'hang', id: w.id } : G.world.hit(pan.x0, pan.y0), t = L.movePlan && ['item', 'out', 'hang'].includes(h?.kind) && [...L.s.items, ...L.s.out, ...(L.s.wall || [])].find(q => q.id === h.id); if (!t) return false;
  const g = G.world.ground(pan.x0, pan.y0); carry = { t, dx: g.wx - t.x, dz: g.wz - t.z }; pan = null; G.panel = G.sel = null; hush(); return true;
}
const carryPlan = () => { if (carry.entrance) { const g = G.world.ground(m.px, m.py); return { ...L.movePlan(carry.t.id, 0, g.wx, g.wz), px: g.wx, pz: g.wz }; } if (carry.t.dx || carry.t.dz) { const w = wallPoint(); return { ...L.movePlan(carry.t.id, floorNow(), w.px, w.pz), ...w }; } const g = G.world.ground(m.px, m.py); return near(g.wx - carry.dx, g.wz - carry.dz); };
// The cell under the hand, else a free one within half a cell of it.
function near(x, z) { const l = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const X = Math.round(x) + a, Z = Math.round(z) + b, d = Math.max(Math.abs(X - x), Math.abs(Z - z)); if (d < .85) l.push([a || b ? d : 0, X, Z]); } let one; for (const [, X, Z] of l.sort((p, q) => p[0] - q[0])) { const p = L.movePlan(carry.t.id, carry.t.f || 0, X, Z, carry.rot); one ||= p; if (p.ok) return { ...p }; } return { ...one }; }
function letGo(ok) { // over a bad place the thing stays in the hand; the next click tries again, Escape brings it back
  if (!carry) return; const p = ok && carryPlan(); if (p) { const id = carry.t.id, was = JSON.stringify(carry.t), r = p.px != null ? L.moveThing(id, floorNow(), p.px, p.pz) : L.moveThing(id, carry.t.f || 0, p.x ?? carry.t.x, p.z ?? carry.t.z, p.rot ?? carry.rot); if (!r?.ok) { play('no'); shake = .35; G.world.nope?.(); if (r?.msg) toast(r.msg); return; } if (was !== JSON.stringify([...L.s.items, ...L.s.out, ...L.s.wall, ...L.s.doors].find(q => q.id === id))) done(r, 'put'); G.sel = id; } carry = null; quiet = ''; key = ''; G.world.ghost(null); }

// The middle button drags the view and does nothing else. What the left hand holds waits for it, and goes on from the mouse afterwards.
const held = () => [[pan, 'x0', 'y0'], [press, 'x0', 'y0'], [drag?.at, 'px', 'py']].filter(([o, x]) => o?.[x] != null);
const onScreen = g => G.world.toScreen(g.wx, floorNow() * 2.2, g.wz);
function takeView() { mid = { px: m.px, py: m.py, on: held().map(([o, x, y]) => { const g = G.world.ground(o[x], o[y]), q = onScreen(g); return { o, x, y, g, dx: o[x] - q.px, dy: o[y] - q.py }; }) }; }
function pullView() {
  if (!mid.moved && Math.hypot(m.px - mid.px, m.py - mid.py) < 4) return; mid.moved = true; moved();
  const a = G.world.ground(mid.px, mid.py), b = G.world.ground(m.px, m.py); G.world.pan(a.wx - b.wx, a.wz - b.wz); mid.px = m.px; mid.py = m.py;
}
function leaveView() {
  const { moved: far, on } = mid; mid = null; key = ''; if (pan) { pan.px = m.px; pan.py = m.py; } if (!far || !(pan || press || drag || carry)) return;
  G.world.jump(); for (const { o, x, y, g, dx, dy } of on) { const q = onScreen(g); o[x] = q.px + dx; o[y] = q.py + dy; } // the camera stands still at once, and a press stays on the ground where it was made
}
export function initTools(canvas) {
  cv = canvas; tag = el('tag'); turner = el('turner');
  const at = e => { m.px = e.clientX; m.py = e.clientY; m.over = e.target === cv; };
  addEventListener('mousedown', e => {
    if (e.button !== 1) return mid && (e.preventDefault(), e.stopImmediatePropagation()); if (!e.target.closest?.('#view,.turner')) return;
    e.preventDefault(); /* no scrolling circle */ at(e); if (G.started) takeView();
  }, true);
  addEventListener('auxclick', e => e.button === 1 && e.preventDefault());
  addEventListener('mousemove', e => {
    at(e); if (mid) { if (e.buttons & 4) return pullView(); leaveView(); } if (drag?.list) rub(); if (!pan) return; const far = Math.hypot(e.clientX - pan.x0, e.clientY - pan.y0) > (pan.sick ? 16 : 6); if (!pan.moved && !G.tool && !pan.sign && far && lift(e)) return; // a press on something broken may tremble
    const a = G.world.ground(pan.px, pan.py), b = G.world.ground(e.clientX, e.clientY); if (far) pan.moved = true;
    if (a && b && pan.moved) moved(), G.world.pan(a.wx - b.wx, a.wz - b.wz); pan.px = e.clientX; pan.py = e.clientY;
  });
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
  const low = roofHit(); if (low) { act.view(low.height - 1); showSpot(low.x + low.w / 2, low.z + low.h / 2, low.w + 1, low.h + 1); return; } // down to that house: its roof comes off
  if (G.world.poke(m.px, m.py) || honk()) return;
  const h = G.world.hit(m.px, m.py); if (h?.kind === 'out') answer(h.id); if (!h?.kind) { G.sel = null; return; }
  if (h.kind === 'agent') { if (G.sim.agents.find(a => a.id === h.id)?.veil) return; /* in the toilet nobody is disturbed */ play('hop'); G.sim.hop(h.id); act.think(h.id); }
  else if (h.kind === 'litter') pickLitter(h.id);
  else { choose(h.kind === 'item' || h.kind === 'out' ? h.id : null); const id = h.room?.id ?? h.room ?? (h.kind === 'room' ? h.id : null), r = L.s.rooms.find(q => q.id === id); if (r && r.type !== 'stairs') { play('click'); act.room(r.id); } }
}

export function updateTools(dt) {
  drawRing(); document.body.classList.toggle('drawing', !!drag || !!press); document.body.classList.toggle('carrying', !!carry || !!pan?.moved || !!mid?.moved); document.body.classList.toggle('panning', !!mid); const v = 15 * dt, on = (...c) => c.some(k => keys.has(k)), dx = on('ArrowRight', 'KeyD') - on('ArrowLeft', 'KeyA'), dz = on('ArrowDown', 'KeyS') - on('ArrowUp', 'KeyW');
  if ((dx || dz) && G.started) moved(), G.world.pan(dx * v, dz * v);
  if (mid) { tag.style.display = 'none'; drawTurner(); drawGrips(!!G.draft && G.world.view !== 'out'); return; }
  drawTurner(); shake -= dt; cv.style.cursor = G.tool ? 'crosshair' : pan?.moved ? 'grabbing' : 'default';
  if (carry) { const p = carryPlan(); cv.style.cursor = 'grabbing'; G.world.ghost({ tool: 'move', key: carry.t.t || 'door', id: carry.t.id, plan: p, f: carry.t.f || 0 });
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
