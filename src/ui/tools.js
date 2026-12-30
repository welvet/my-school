// The mouse on the world: drawing, putting, erasing, clicking on people and rooms. And the arrow keys.
import { ROOMS, ITEMS, OUT } from '../data.js';
import { G, floorNow, paused, aim, lookAt } from './game.js';
import { el, coins, icon, put } from './dom.js';
import { play } from './sound.js';
import { act, toast, hush } from './actions.js';
let cv, tag, hand, m = { px: 0, py: 0, over: false }, drag = null, pan = null, plan = null, key = '', keys = new Set(), idle = 0, shake = 0, painted = '', quiet = '', carry = null;
const L = G.L;

export function drop() { G.tool = null; drag = null; plan = null; key = ''; G.world.ghost(null); }
export function pickTool(tool, k) {
  if (G.tool?.tool === tool && G.tool.key === k) return drop();
  if (G.world.view === 'out' || (tool === 'out' || tool === 'door') && G.world.view !== 0) G.world.setView(0);
  G.tool = { tool, key: k }; drag = null; key = ''; idle = 0;
  if (OUT[k]?.road) lookAt(22, 30, 40);
}

// A room is never drawn too small: it grows to its smallest size in the direction of the mouse.
function rect(type, a, b) {
  let w = Math.abs(a.x - b.x) + 1, h = Math.abs(a.z - b.z) + 1;
  if (type) { const [p, q] = ROOMS[type].min; if (!(w >= p && h >= q || w >= q && h >= p)) { const one = [Math.max(w, p), Math.max(h, q)], two = [Math.max(w, q), Math.max(h, p)]; [w, h] = one[0] * one[1] <= two[0] * two[1] ? one : two; } }
  return { x: b.x < a.x ? a.x - w + 1 : a.x, z: b.z < a.z ? a.z - h + 1 : a.z, w, h };
}
function makePlan(g) {
  const { tool, key: k } = G.tool, f = floorNow();
  if (tool === 'floor') { const r = drag ? rect(null, drag, g) : { x: g.x, z: g.z, w: 1, h: 1 }; return { ...L.floorPlan(f, r.x, r.z, r.w, r.h), ...r }; }
  if (tool === 'wall') return L.wallPlan(f, g.wx, g.wz);
  if (tool === 'door') return L.doorPlan(g.wx, g.wz);
  if (tool === 'room') {
    let r; const [p, q] = ROOMS[k].min;
    if (k === 'stairs') r = { x: Math.round(g.wx - 1), z: Math.round(g.wz - 1.5), w: 2, h: 3 };
    else if (drag && (drag.x !== g.x || drag.z !== g.z)) r = rect(k, drag, g); else r = { x: Math.round(g.wx - p / 2), z: Math.round(g.wz - q / 2), w: p, h: q };
    return { ...L.roomPlan(k, f, r.x, r.z, r.w, r.h), ...r };
  }
  if (tool === 'item') { // the room under the mouse decides, so a wide thing near a wall slides inside
    const D = ITEMS[k]; let x = Math.round(g.wx - D.w / 2), z = Math.round(g.wz - D.d / 2), r = L.roomAt(f, g.x, g.z) || D.wall && (L.roomAt(f, g.x, g.z + 1) || L.roomAt(f, g.x, g.z + 2));
    if (r) { x = Math.max(r.x, Math.min(x, r.x + r.w - D.w)); z = Math.max(r.z, Math.min(z, r.z + r.h - D.d)); } return L.itemPlan(k, f, x, z);
  }
  if (tool === 'out') { const D = OUT[k]; return L.outPlan(k, Math.round(g.wx - D.w / 2), Math.round(g.wz - D.d / 2)); }
  const h = G.world.hit(m.px, m.py); if (h?.kind === 'litter') return { ok: true, what: 'litter', id: h.id, name: 'Мусор', x: g.x, z: g.z };
  return { ...L.erasePlan(f, g.x, g.z), x: g.x, z: g.z };
}
const cell = () => { const g = G.world.ground(m.px, m.py); return g ? g.x + ',' + g.z : ''; };
function done(r, sound) {
  if (r?.ok) { play(sound); hush(); G.dirty = true; G.placed = true; idle = 0; quiet = cell(); } else if (r?.msg) { play('no'); shake = .35; }
  key = ''; return !!r?.ok;
}
function commit(g) {
  const { tool, key: k } = G.tool, f = floorNow(), p = plan; if (!p) return;
  if (tool === 'floor') { if (!L.cells(f) && p.w * p.h < 6) return toast('Зажми мышку и тяни'); done(L.addFloor(f, p.x, p.z, p.w, p.h), 'build'); }
  if (tool === 'wall') done(L.addWall(f, g.wx, g.wz), 'build') && L.wallsDone(f) && drop();
  if (tool === 'door') done(L.addDoor(g.wx, g.wz), 'build') && drop();
  if (tool === 'room') done(L.addRoom(k, f, p.x, p.z, p.w, p.h), 'build') && drop();
  if (tool === 'item') done(L.addItem(k, f, p.x, p.z), 'put');
  if (tool === 'out') done(L.addOut(k, p.x, p.z), 'put') && !OUT[k].decor && k !== 'path' && drop();
  if (p.what === 'litter') return pickLitter(p.id);
  if (tool === 'erase') { if (p.ok && p.what === 'room' && L.itemsIn(p.r).length) return act.ask('eraseRoom', p.r.id); done(L.erase(f, g.x, g.z), 'erase'); }
}

const pickLitter = id => { play('pick'); G.sim.pickLitter(id); L.s.seenLitter = 1; G.dirty = true; };
// Without a tool a pressed and dragged thing comes along with the mouse.
function lift(e) {
  const h = G.world.hit(pan.x0, pan.y0), t = L.movePlan && (h?.kind === 'item' || h?.kind === 'out') && [...L.s.items, ...L.s.out].find(q => q.id === h.id); if (!t) return false;
  const g = G.world.ground(pan.x0, pan.y0); carry = { t, dx: g.wx - t.x, dz: g.wz - t.z }; pan = null; G.panel = null; hush(); return true;
}
const carryPlan = () => { const g = G.world.ground(m.px, m.py); return { ...L.movePlan(carry.t.id, carry.t.f || 0, Math.round(g.wx - carry.dx), Math.round(g.wz - carry.dz)) }; };
function letGo(ok) { if (!carry) return; const p = ok && carryPlan(); if (p) { const r = L.moveThing(carry.t.id, carry.t.f || 0, p.x ?? carry.t.x, p.z ?? carry.t.z); if (p.x !== carry.t.x || p.z !== carry.t.z) done(r, 'put'); if (!r?.ok && r?.msg) toast(r.msg); } carry = null; quiet = ''; key = ''; G.world.ghost(null); }

export function initTools(canvas) {
  cv = canvas; tag = el('tag'); hand = el('hand'); hand.innerHTML = icon.hand;
  const at = e => { m.px = e.clientX; m.py = e.clientY; m.over = e.target === cv; };
  addEventListener('mousemove', e => {
    at(e); if (!pan) return; if (!pan.moved && Math.hypot(e.clientX - pan.x0, e.clientY - pan.y0) > 6 && lift(e)) return;
    const a = G.world.ground(pan.px, pan.py), b = G.world.ground(e.clientX, e.clientY); if (Math.hypot(e.clientX - pan.x0, e.clientY - pan.y0) > 6) pan.moved = true;
    if (a && b && pan.moved) G.follow = null, G.world.pan(a.wx - b.wx, a.wz - b.wz); pan.px = e.clientX; pan.py = e.clientY;
  });
  // A mark above a room lets a drag through to what is under it; a plain click still presses the mark.
  addEventListener('mousedown', e => { if (!e.button && !G.tool && e.target.closest?.('.mark')) { at(e); pan = { px: m.px, py: m.py, x0: m.px, y0: m.py }; } });
  cv.addEventListener('mousedown', e => {
    at(e); if (paused() && G.panel !== 'room') return; if (e.button === 2) return carry ? letGo(false) : drag ? (drag = null, key = '') : act.back();
    if (e.button) return; const g = G.world.ground(m.px, m.py);
    if (!G.tool) return pan = { px: m.px, py: m.py, x0: m.px, y0: m.py }; if (!g) return;
    drag = { x: g.x, z: g.z }; hush(); key = ''; painted = '';
  });
  addEventListener('mouseup', e => {
    if (e.button) return; at(e); if (carry) return letGo(m.over);
    if (pan) { const p = pan; pan = null; if (!p.moved && m.over) look(); return; }
    if (!drag || !G.tool) return; const g = G.world.ground(m.px, m.py);
    if (g && (m.over || G.tool.tool === 'floor' || G.tool.tool === 'room')) { plan = makePlan(g); if (G.tool.key !== 'path') commit(g); }
    drag = null; key = '';
  });
  cv.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => { if (e.target === cv) G.follow = null, G.world.zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); }, { passive: true });
  addEventListener('keydown', e => {
    if (e.code === 'Escape') return carry ? letGo(false) : drag ? (drag = null, key = '') : act.back();
    if (e.ctrlKey || e.metaKey) { if (e.code === 'KeyZ' && !paused()) act.undo(); return; }
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && G.sim.clock.on && !paused()) act.pause(); return; }
    if (/^(Arrow|Key[WASD]$)/.test(e.code)) { e.preventDefault(); keys.add(e.code); }
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); letGo(false); drag = pan = null; });
}
function look() { // a click without a tool
  const h = G.world.hit(m.px, m.py); if (!h?.kind) return G.panel && act.close();
  if (h.kind === 'agent') { play('hop'); G.sim.hop(h.id); act.think(h.id); }
  else if (h.kind === 'litter') pickLitter(h.id);
  else { const id = h.room?.id ?? h.room ?? (h.kind === 'room' ? h.id : null), r = L.s.rooms.find(q => q.id === id); if (r && r.type !== 'stairs') { play('click'); act.room(r.id); } else if (G.panel) act.close(); }
}

/* ---------- the finger that shows how ---------- */
let spot = null, spotKey = '';
function search() { // a place where the chosen thing fits
  const { tool, key: k } = G.tool, f = floorNow(), mid = l => l.sort((a, b) => a.x - b.x)[l.length >> 1];
  if (tool === 'floor') {
    if (!f) return L.cells(f) ? null : { x: 15, z: 8, to: { x: 29, z: 18 } }; // on a storey: over the whole storey below
    const c = Object.keys(L.s.floors[f - 1].cells).map(k => k.split(',').map(Number)), X = c.map(q => q[0]), Z = c.map(q => q[1]); return { x: Math.min(...X) + .5, z: Math.min(...Z) + .5, to: { x: Math.max(...X) + .5, z: Math.max(...Z) + .5 } };
  }
  if (tool === 'wall') { const l = L.missingWalls(f), e = mid(l.filter(e => e.dz > 0)) || l[0]; return e && { x: e.x + .5 + e.dx / 2, z: e.z + .5 + e.dz / 2 }; }
  if (tool === 'door') { const e = mid(L.perimeter(0).filter(e => e.dz > 0 && L.doorPlan(e.x + .5, e.z + 1).ok)); return e && { x: e.x + .5, z: e.z + 1 }; }
  if (tool === 'room') { const [w, h] = ROOMS[k].min, c = Object.keys(L.s.floors[f]?.cells || {}).map(c => c.split(',').map(Number)); for (const [x, z] of c) if (L.isFloor(f, x + w - 1, z + h - 1) && !L.roomAt(f, x, z) && L.roomPlan(k, f, x, z, w, h).ok) return { x: x + w / 2, z: z + h / 2 }; }
  if (tool === 'item') { const D = ITEMS[k]; for (const r of L.s.rooms) if (r.f === f && D.rooms?.includes(r.type) && L.have(r, k) < (ROOMS[r.type].need[k] || 0)) for (let z = r.z + (['desk', 'chair', 'bench'].includes(k) ? 2 : 0); z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x += k === 'desk' ? 2 : 1) { const p = L.itemPlan(k, f, x, z); if (p.ok) return { x: p.x + D.w / 2, z: p.z + D.d / 2 }; } }
  if (tool === 'out') { const D = OUT[k], c = G.world.ground(innerWidth / 2, innerHeight * .45); let b = null, bd = 1e9; const near = (x, z) => { for (let i = x - 1; i <= x + D.w; i++) for (let j = z - 1; j <= z + D.d + 3; j++) if (L.isFloor(0, i, j)) return true; }, seen = (x, z) => { const q = G.world.toScreen(x + D.w / 2, 0, z + D.d / 2); return q.px > 60 && q.px < innerWidth - 110 && q.py > 120 && q.py < innerHeight * .7; }; for (let z = D.road ? 26 : 2; z < 28; z += 2) for (let x = 2; x < L.GX - D.w; x += 2) { const d = Math.hypot(x - c.wx, z - c.wz); if (d < bd && (D.road || !near(x, z) && seen(x, z)) && L.outPlan(k, x, z).ok) { bd = d; const p = L.outPlan(k, x, z); b = { x: p.x + D.w / 2, z: p.z + D.d / 2 }; } } return b; }
  return null;
}
function showHand(dt) {
  idle += dt; const a = aim(), T = G.tool, dirt = !T && !pan && !carry && !paused() && !G.follow && G.world.view !== 'out' && !L.s.seenLitter && L.s.litter.find(l => (l.f || 0) === floorNow());
  if (dirt) { const p = G.world.toScreen(dirt.x, floorNow() * 2.2, dirt.z), on = idle % 1.4 > .9; hand.style.cssText = `display:block;transform:translate(${p.px - 20}px,${p.py - 4}px) scale(${on ? .86 : 1})`; return; }
  const fits = T && !drag && !paused() && (a[1] === (T.key || T.tool));
  if (!fits || idle < 1.2 || G.world.moving) return hand.style.display = 'none';
  const k = T.tool + T.key + L.version + G.world.view; if (k !== spotKey) { spotKey = k; spot = search(); }
  if (!spot) return hand.style.display = 'none';
  const t = (idle % 2.6) / 2.6, u = spot.to ? Math.max(0, Math.min(1, (t - .2) / .5)) : 0, e = u * u * (3 - 2 * u), q = spot.to || spot;
  const s = G.world.toScreen(spot.x + (q.x - spot.x) * e, floorNow() * 2.2, spot.z + (q.z - spot.z) * e), press = spot.to ? t > .14 && t < .8 : t > .4 && t < .6;
  hand.style.cssText = `display:block;opacity:${t > .9 || t < .04 ? 0 : 1};transform:translate(${s.px - 20}px,${s.py - 4}px) scale(${press ? .86 : 1})`; hand.classList.toggle('press', press);
}

export function updateTools(dt) {
  document.body.classList.toggle('drawing', !!drag); document.body.classList.toggle('carrying', !!carry || !!pan?.moved); const v = 15 * dt, on = (...c) => c.some(k => keys.has(k)), dx = on('ArrowRight', 'KeyD') - on('ArrowLeft', 'KeyA'), dz = on('ArrowDown', 'KeyS') - on('ArrowUp', 'KeyW');
  if ((dx || dz) && G.started) G.follow = null, G.world.pan(dx * v, dz * v);
  showHand(dt); shake -= dt; cv.style.cursor = G.tool ? 'crosshair' : pan?.moved ? 'grabbing' : 'default';
  if (carry) { const p = carryPlan(); cv.style.cursor = 'grabbing'; hand.style.display = 'none'; G.world.ghost({ tool: 'move', key: carry.t.t, id: carry.t.id, plan: p, f: carry.t.f || 0 });
    tag.style.display = p.ok || !p.msg ? 'none' : 'flex'; tag.classList.add('bad'); put(tag, `<b>${p.msg || ''}</b>`); tag.style.transform = `translate(${Math.min(innerWidth - tag.offsetWidth - 8, m.px + 22)}px,${Math.max(8, m.py - 58)}px)`; key = ''; return; }
  if (!G.tool || paused() || !m.over && !drag) { tag.style.display = 'none'; if (key !== 'none') { key = 'none'; G.world.ghost(null); }
    if (!G.tool && m.over && !paused() && !pan) { const h = G.world.hit(m.px, m.py); if (h?.kind === 'agent' || h?.kind === 'litter' || h?.room && h.room.type !== 'stairs') cv.style.cursor = 'pointer'; } return; }
  const g = G.world.ground(m.px, m.py); if (!g) return;
  const T = G.tool, fine = ['wall', 'door'].includes(T.tool) ? 4 : 2, k = [T.tool, T.key, Math.floor(g.wx * fine), Math.floor(g.wz * fine), drag?.x, drag?.z, L.s.money, G.world.view].join() + '|';
  if (key !== k + L.version) {
    plan = makePlan(g); key = k + L.version; G.world.ghost({ tool: T.tool, key: T.key, plan, f: floorNow() });
    if (drag && T.key === 'path' && plan.ok && painted !== plan.x + ',' + plan.z) { painted = plan.x + ',' + plan.z; done(L.addOut('path', plan.x, plan.z), 'put'); }
  }
  if (quiet === g.x + ',' + g.z && !drag) { tag.style.display = 'none'; G.world.ghost(null); key = ''; return; } quiet = '';
  const size = plan.w && (T.tool === 'floor' || T.tool === 'room') && T.key !== 'stairs' && (drag || T.tool === 'room') ? `<b>${plan.w} × ${plan.h}</b>` : '';
  const price = plan.ok && plan.cost ? (plan.cost < 0 ? `<span class="back">+ ${coins(-plan.cost)}</span>` : coins(plan.cost)) : '';
  const html = (plan.ok && T.tool === 'erase' ? `<b>${plan.name}</b>` : size) + price + (plan.ok ? '' : `<b class="why">${plan.msg || ''}</b>`);
  tag.style.display = html ? 'flex' : 'none'; tag.classList.toggle('bad', !plan.ok); tag.classList.toggle('shake', shake > 0); put(tag, html);
  const W = tag.offsetWidth, x = Math.min(innerWidth - W - 8, m.px + 22), y = Math.max(8, m.py - 58); tag.style.transform = `translate(${x}px,${y}px)`;
}
