// The school itself. For every floor: `cut` is the open dollhouse, `shell` the outside walls when a higher floor is viewed,
// `deck` the flat top one can draw the next floor on, `roof` the tiles of the whole-building view.
import * as THREE from 'three';
import { ITEMS } from '../data.js';
import { THINGS } from '../things/index.js';
import { ROOM_FLOOR } from '../art/palette.js';
import * as L from '../logic.js';
import { model } from './art.js';
import { Movers } from './movers.js';
import { onWall, WALL as W, TURN } from './hang.js';
import { Batch, Layer, at, shade, time, popMat, popOutMat, RISE, TILE, DROP, PUFF } from './mesh.js';
import { sign, fontReady } from './signs.js';
export const FH = 2.2, TOP = .018;
const C = { out: '#f0b63f', out2: '#e9ab33', in: '#fdf1da', cap: '#fffaf0', white: '#fffdf6', plinth: '#9b5a45', glass: '#9fd6ee', glass2: '#7fc0e0', door: '#2f7d6b', tile: '#b9472c', deck: '#cbc7bd', step: '#c98f4e', step2: '#dda862', rail: '#e8584a' };
const BACK = 1.9, SIDE = .8, FRONT = .46, IN = .76;
const height = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.max.y; };
const wallKey = L.edgeKey, seed = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
const split = k => k.split(',').map(Number);
const LABEL = { wc: 'WC', canteen: 'MATSAL', dish: 'DISK', kitchen: 'KÖK', staff: 'PERSONAL', gym: 'IDROTT', music: 'MUSIK', work: 'SLÖJD', rektor: 'REKTOR' };

// A box along the edge of a cell. o0,o1: across the edge, outwards is positive. u0,u1: along it, 0..1 (may go beyond).
function span(b, e, u0, u1, y0, y1, o0, o1, outside, inside, top) {
  const { x, z, dx, dz } = e;
  if (dz) { const l = dz > 0 ? z + 1 : z, a = l + dz * o0, c = l + dz * o1; b.box(x + u0, y0, Math.min(a, c), x + u1, y1, Math.max(a, c), [outside, outside, top, null, dz > 0 ? outside : inside, dz > 0 ? inside : outside]); }
  else { const l = dx > 0 ? x + 1 : x, a = l + dx * o0, c = l + dx * o1; b.box(Math.min(a, c), y0, z + u0, Math.max(a, c), y1, z + u1, [dx > 0 ? outside : inside, dx > 0 ? inside : outside, top, null, outside, outside]); }
}
// One piece of wall with a hole in the middle: { w, y0, y1 }. A wall that ends below the hole stays whole.
function wallPiece(b, e, y0, h, o0, o1, hole, out, ins, u0 = 0, u1 = 1) {
  const part = (a, c, lo, hi) => { if (hi > lo + .001 && c > a) span(b, e, a, c, lo, hi, o0, o1, out, ins, C.cap); };
  if (!hole || hole.y0 >= h - .01) return part(u0, u1, y0, e.y + h);
  const a = .5 - hole.w / 2, c = .5 + hole.w / 2, lo = e.y + hole.y0, hi = e.y + Math.min(hole.y1, h); part(u0, a, y0, e.y + h); part(c, u1, y0, e.y + h); part(a, c, y0, lo); part(a, c, hi, e.y + h);
}
// A window in a wall that is cut off low: a slice of it, standing on the cut.
function slice(b, e, h) { const y = e.y + h, w = C.white, o = [-.02, W + .04]; span(b, e, .16, .84, y - .02, y + .035, ...o, w, w, w); for (const a of [.17, .78]) span(b, e, a, a + .05, y, y + .17, .03, W - .03, w, w, w); span(b, e, .2, .8, y + .03, y + .15, .05, .1, C.glass, C.glass, '#c9ecf7'); }
// What hangs on every piece of wall: the hole through it, and how high the wall must stand to carry the thing.
function onWalls(f) {
  const m = new Map(), get = k => { let v = m.get(k); if (!v) m.set(k, v = { hole: null, high: 0, t: null }); return v; };
  for (const w of L.s.wall) if (w.f === f && w.id !== lifted) { const D = THINGS[w.t]; for (const p of L.wallPieces(w)) { const v = get(wallKey(p.x, p.z, p.dx, p.dz)); if (D.hole) { v.hole = D.hole; v.t = w.t; } else if (p.dz <= 0) v.high = Math.max(v.high, Math.min(BACK, height(w.t) + .06)); } }
  for (const i of L.s.items) if (i.f === f && i.id !== lifted && ITEMS[i.t].hang && height(i.t) > 1 && i.rot !== 2) { const [w, d] = L.dims(i.t, i.rot), [dx, dz] = L.FRONT[i.rot || 0]; for (let x = i.x; x < i.x + w; x++) for (let z = i.z; z < i.z + d; z++) { const v = get(wallKey(x, z, -dx, -dz)); v.high = Math.max(v.high, Math.min(1.62, height(i.t) + .04)); } } // the wall carries the board, the mirror, the hoop
  return m;
}
// White posts where the outside wall turns a corner.
function corners(b, f, y, height, pipes) {
  const W0 = L.s.floors[f].walls, seen = new Set();
  for (const k in L.s.floors[f].cells) { const [cx, cz] = split(k); for (const [vx, vz] of [[cx, cz], [cx + 1, cz], [cx, cz + 1], [cx + 1, cz + 1]]) {
    const id = vx + ',' + vz; if (seen.has(id)) continue; seen.add(id);
    const q = [[-1, -1], [0, -1], [-1, 0], [0, 0]].map(([a, c]) => L.isFloor(f, vx + a, vz + c)), n = q.filter(Boolean).length; if (n !== 1 && n !== 3) continue;
    const i = q.indexOf(n === 1), sx = i % 2 ? 1 : -1, sz = i > 1 ? 1 : -1, ox = n === 1 ? -sx : sx, oz = n === 1 ? -sz : sz;
    const hk = `h${ox * (n === 1 ? -1 : 1) > 0 ? vx : vx - 1},${vz}`, hk2 = `h${vx},${vz}`, hk3 = `h${vx - 1},${vz}`, v1 = `v${vx},${vz}`, v2 = `v${vx},${vz - 1}`;
    if (!(W0[hk] || W0[hk2] || W0[hk3]) || !(W0[v1] || W0[v2])) continue;
    const northWall = n === 1 ? sz > 0 : sz < 0, h = height(northWall) + .03, px = vx + ox * W / 2, pz = vz + oz * W / 2;
    b.piece('p' + id, px, y, pz, RISE, .25).box(px - .13, y - (f ? 0 : .1), pz - .13, px + .13, y + h, pz + .13, C.white);
    if (pipes && n === 1 && (sz < 0 || (vx + vz) % 2)) b.geo(model('school:pipe'), at(px + sx * .34, y, vz + oz * (W + .01), faceTo(0, oz)));
  } }
}
function entrance(b, d, y, low) {
  const e = d, k = 'e' + wallKey(d.x, d.z, d.dx, d.dz), cx = d.x + .5 + d.dx * .5, cz = d.z + .5 + d.dz * .5; b.piece(k, cx, y, cz, RISE, .1);
  span(b, e, -.1, .08, y, y + 1.62, -.1, W + .12, C.white, C.white, C.white); span(b, e, .92, 1.1, y, y + 1.62, -.1, W + .12, C.white, C.white, C.white);
  span(b, e, -.1, 1.1, y + 1.5, y + 1.66, -.1, W + .12, C.white, C.white, C.white);
  span(b, e, -.1, 1.1, y - .02, y + .06, W, .82, '#b9b4a8', '#b9b4a8', '#d8d3c6');
  if (!low) { span(b, e, .08, .92, y, y + 1.5, .02, .06, C.door, C.door, C.door); span(b, e, .2, .8, y + .55, y + 1.35, .05, .08, C.glass, C.glass, C.glass); span(b, e, .47, .53, y, y + 1.5, .05, .1, C.white, C.white, C.white); span(b, e, 0, 1, y + 1.66, y + FH, 0, W, C.out, C.in, C.cap); const a = W + .01, r = faceTo(d.dx, d.dz); b.geo(model('school:porch'), at(cx + d.dx * a, y, cz + d.dz * a, r)); for (const q of [-.82, .82]) b.geo(model('school:lamp'), at(cx + d.dx * a + d.dz * q, y, cz + d.dz * a + d.dx * q, r)); }
  else { span(b, e, .06, .12, y, y + 1.45, .12, .62, C.door, C.door, C.door); span(b, e, .88, .94, y, y + 1.45, .12, .62, C.door, C.door, C.door); }
}
function stairs(b, r, y, up) {
  const { x, z } = r, k = 'st' + r.f; b.piece(k, x + .5, y, z + 2.5, RISE, .2);
  const n = 11; if (up) {
    for (let i = 0; i < n; i++) { const z1 = z + 2.62 - i * .2, h = y + (i + .7) * FH / n; b.box(x + .14, h - .1, z1 - .24, x + .86, h, z1, [C.step, C.step, C.step2, C.step, '#b57d3f', C.step]); }
    for (const sx of [x + .06, x + .87]) for (let i = 0; i < 24; i++) { const t0 = i / 24, t1 = (i + 1) / 24, za = z + 2.7 - t0 * 2.2, zb = z + 2.7 - t1 * 2.2, h = y + t0 * FH; b.box(sx, h - .02, zb, sx + .08, h + .13, za, C.white); if (i % 6 === 2) b.box(sx + .02, h, zb + .02, sx + .06, h + .62, zb + .06, C.white); b.box(sx, h + .6, zb, sx + .08, h + .7, za, C.rail); }
  }
  if (r.f > 0) { // railing round the hole
    const hz = z + 1, g = (x0, z0, x1, z1) => { b.box(x0, y + .5, z0, x1, y + .58, z1, C.rail); }; b.piece(k + 'r', x + 1, y, z + 1.5, RISE, .3);
    if (!up) { g(x + .92, hz, x + 1, hz + 1.0); g(x, hz + .96, x + 1, hz + 1.04); for (const [a, c] of [[x + .93, hz + .02], [x + .93, hz + .93], [x + .04, hz + .96], [x + .5, hz + .96]]) b.box(a, y, c, a + .06, y + .5, c + .06, C.white); }
  }
}
function floorTiles(b, f, y) {
  const st = L.s.stairs;
  for (const k in L.s.floors[f].cells) {
    const [x, z] = split(k); if (f && st && x === st.x && z === st.z + 1) continue;
    const r = L.roomAt(f, x, z), e = f ? '#8f8a80' : C.plinth, k2 = (x + z) % 2 ? 1 : .955;
    b.piece('t' + k, x + .5, y, z + .5, TILE).box(x, y - .14, z, x + 1, y + TOP, z + 1, [e, e, shade(ROOM_FLOOR.corridor, k2), null, e, e]);
    if (r) { const c = shade(ROOM_FLOOR[r.type], k2); b.piece(`t${k}:${r.type}`, x + .5, y + .02, z + .5, TILE).box(x, y - .02, z, x + 1, y + TOP + .01, z + 1, [c, c, c, null, c, c]); } // new colour lands on top of the old floor
  }
}
function roomWalls(b, f, y, on) {
  const done = new Set();
  for (const r of L.s.rooms) if (r.f === f) { const trim = shade(ROOM_FLOOR[r.type], .72);
    for (const c in r.cells) { const [x, z] = split(c); for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      if (!L.isFloor(f, x + dx, z + dz) || !L.hasWall(f, x, z, dx, dz)) continue;
      const k = wallKey(x, z, dx, dz); if (opened.has(f + k)) continue; const e = { x, z, dx, dz, y }, v = on.get(k), h = Math.max(IN, v?.high || 0), px = x + .5 + dx / 2, pz = z + .5 + dz / 2;
      if (!done.has(k)) { done.add(k); b.piece(`i${k}:${h.toFixed(1)}${v?.t || ''}`, px, y, pz, RISE, .12); const door = v?.hole; if (door) { const a = .5 - door.w / 2 - .04; span(b, e, -.05, a, y, y + h, -.05, .05, C.in, C.in, C.cap); span(b, e, 1 - a, 1.05, y, y + h, -.05, .05, C.in, C.in, C.cap); } else span(b, e, -.05, 1.05, y, y + h, -.05, .05, C.in, C.in, C.cap); }
      if (!v?.hole) b.piece(`j${k}${dx + dz}`, px, y, pz, RISE, .12), span(b, e, 0, 1, y, y + .12, -.07, -.05, trim, trim, trim);
    } } }
}
const mid = i => { const [w, d] = L.dims(i.t, i.rot || 0); return [i.x + w / 2, i.z + d / 2]; };
// Everything that stands or hangs in the open storey. Returns the ones with moving parts.
function things(b, f, y, on) {
  const list = [];
  for (const i of L.s.items) if (i.f === f && i.id !== lifted) { const [x, z] = mid(i), rot = (i.rot || 0) * TURN; b.piece(`o${i.id}:${i.x},${i.z},${i.rot || 0}`, x, y, z, DROP, .1).geo(model(i.t), at(x, y + TOP, z, rot)); list.push({ id: i.id, key: i.t, m: at(x, y + TOP, z, rot).clone() }); }
  for (const w of L.s.wall) if (w.f === f && w.id !== lifted && !L.wallPieces(w).some(p => opened.has(f + wallKey(p.x, p.z, p.dx, p.dz)))) {
    const inner = L.isFloor(f, w.x + w.dx, w.z + w.dz), key = `g${w.id}:${w.x},${w.z},${w.dx},${w.dz}`, c = L.wallMiddle(w);
    if (w.t === 'window' && w.dz >= 0) { b.piece(key, c.x, y, c.z, PUFF, .1); slice(b, { x: w.x, z: w.z, dx: w.dx, dz: w.dz, y }, w.dx ? Math.max(SIDE, on.get(wallKey(w.x, w.z, w.dx, w.dz))?.high || 0) : FRONT); continue; }
    const m = onWall(w, y, inner, inner ? IN : FRONT); b.piece(key, c.x, y + .5, c.z, PUFF, .15).geo(model(w.t), m); list.push({ id: w.id, key: w.t, m });
  }
  return list;
}
function cut(b, f) {
  const y = f * FH, W0 = L.s.floors[f].walls, doors = f ? [] : L.s.doors, dk = new Set(doors.map(d => wallKey(d.x, d.z, d.dx, d.dz))), on = onWalls(f);
  floorTiles(b, f, y);
  for (const e of L.perimeter(f)) if (W0[e.k] && !dk.has(e.k)) {
    const v = on.get(e.k), h = e.dz < 0 ? BACK : Math.max(e.dx ? SIDE : FRONT, v?.high || 0); e.y = y;
    b.piece('w' + e.k + (v?.t || '') + h, e.x + .5 + e.dx / 2, y - .1, e.z + .5 + e.dz / 2, RISE); wallPiece(b, e, y - (f ? .14 : .1), h, 0, W, e.dz < 0 ? v?.hole : null, C.out, C.in);
  }
  corners(b, f, y, n => n ? BACK : SIDE); for (const d of doors) entrance(b, d, y, true);
  roomWalls(b, f, y, on); const st = L.s.rooms.find(r => r.type === 'stairs' && r.f === f); if (st) stairs(b, st, y, f === 0 || !!L.s.floors[f + 1]);
  return things(b, f, y, on);
}
const faceTo = (dx, dz) => Math.atan2(dx, dz);
function shell(b, f) {
  const y = f * FH, W0 = L.s.floors[f].walls, doors = f ? [] : L.s.doors, dk = new Set(doors.map(d => wallKey(d.x, d.z, d.dx, d.dz))), on = onWalls(f), last = !L.s.floors[f + 1];
  for (const e of L.perimeter(f)) if (W0[e.k] && !dk.has(e.k)) {
    const v = on.get(e.k); e.y = y; b.piece('w' + e.k + (v?.t || ''), e.x + .5 + e.dx / 2, y - .1, e.z + .5 + e.dz / 2, RISE); wallPiece(b, e, y, FH, 0, W, v?.hole, C.out, C.in);
    span(b, e, 0, 1, y + FH - .3, y + FH - .17, 0, W + .05, C.white, C.white, C.white); if (!f) span(b, e, 0, 1, -.1, .26, 0, W + .05, C.plinth, C.plinth, shade(C.plinth, 1.15)); else span(b, e, 0, 1, y - .05, y + .06, 0, W + .04, C.white, C.white, C.white);
  }
  for (const w of L.s.wall) if (w.f === f && w.id !== lifted && THINGS[w.t].outer) { const c = L.wallMiddle(w); b.piece('g' + w.id, c.x, y + 1, c.z, PUFF, .1).geo(model(w.t), onWall(w, y, false, 9)); if (w.dz >= 0) { const e = { x: w.x, z: w.z, dx: w.dx, dz: w.dz }; span(b, e, .12, .88, y + .5, y + .6, W, W + .1, C.white, C.white, C.white); } }
  corners(b, f, y, () => FH - .16, true); for (const d of doors) entrance(b, d, y, false);
  const st = L.s.rooms.find(r => r.type === 'stairs' && r.f === f); if (st && L.s.floors[f + 1]) stairs(b, st, y, true);
}
function deck(b, f) {
  const y = (f + 1) * FH, open = (x, z) => L.isFloor(f, x, z) && !L.isFloor(f + 1, x, z);
  for (const k in L.s.floors[f].cells) { const [x, z] = split(k); if (!open(x, z)) continue; const c = shade(C.deck, (x + z) % 2 ? 1 : .95);
    b.piece('k' + k, x + .5, y, z + .5, TILE).box(x, y - .1, z, x + 1, y, z + 1, c);
    for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!L.isFloor(f, x + dx, z + dz)) span(b, { x, z, dx, dz }, -.1, 1.1, y - .06, y + .16, -.05, W + .06, C.white, C.white, C.cap); }
}
export const SLOPE = .5, CAP = 7; const EAVE = .42, TILT = new THREE.Matrix4(), LEAN = new THREE.Matrix4().makeRotationX(Math.atan(SLOPE));
function roof(b, f, cap) {
  const y = (f + 1) * FH + .1, F = (x, z) => L.isFloor(f, x, z), open = (x, z) => F(x, z) && !L.isFloor(f + 1, x, z), R = Math.ceil(cap) + 1, memo = new Map();
  const dist = (px, pz) => { const id = px * 1000 + pz; if (memo.has(id)) return memo.get(id); let d = cap; for (let z = Math.floor(pz) - R; z <= pz + R; z++) for (let x = Math.floor(px) - R; x <= px + R; x++) if (!F(x, z)) d = Math.min(d, Math.max(x - px, px - x - 1, z - pz, pz - z - 1, 0)); memo.set(id, d); return d; };
  const vert = (px, pz) => { const d = dist(px, pz); if (d > 0) return [px, y + d * SLOPE, pz];
    let ox = 0, oz = 0; for (const [a, c] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) if (F(Math.floor(px + a), Math.floor(pz + c))) { ox -= a; oz -= c; }
    return [px + Math.sign(Math.round(ox * 8)) * EAVE, y - EAVE * SLOPE, pz + Math.sign(Math.round(oz * 8)) * EAVE]; };
  let best = null; const m = middle(f); b.piece('roof' + f, 0, y, 0, 0);
  const lie = (key, x, z, turn = 0) => b.geo(model(key), TILT.copy(at(x, y + dist(x, z) * SLOPE, z, turn)).multiply(LEAN)); // on a slope that falls to the south, turned
  for (const k in L.s.floors[f].cells) { const [cx, cz] = split(k); if (!open(cx, cz)) continue;
    for (const [hx, hz] of [[0, 0], [.5, 0], [0, .5], [.5, .5]]) {
      const x = cx + hx, z = cz + hz, p = [vert(x, z), vert(x + .5, z), vert(x + .5, z + .5), vert(x, z + .5)], row = Math.floor(Math.max(...p.map(q => q[1])) / SLOPE * 2 + .1); // rows of tiles run along the eaves
      const c = shade(C.tile, (row % 2 ? 1.05 : .93) + .05 * seed(row, Math.floor((p[0][1] === p[1][1] ? x : z) * 2)));
      if (Math.abs(p[0][1] - p[2][1]) >= Math.abs(p[1][1] - p[3][1])) { b.tri(p[0], p[3], p[2], c); b.tri(p[0], p[2], p[1], c); } else { b.tri(p[0], p[3], p[1], c); b.tri(p[1], p[3], p[2], c); }
    }
    for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!F(cx + dx, cz + dz)) { // white board and a gutter under the tiles
      const e = { x: cx, z: cz, dx, dz }, yy = y - EAVE * SLOPE; span(b, e, -.4, 1.4, yy - .16, yy - .005, W, EAVE - .02, C.white, C.white, null); b.geo(model('school:gutter'), at(cx + .5 + dx * (.5 + EAVE - .04), yy - .04, cz + .5 + dz * (.5 + EAVE - .04), faceTo(dx, dz))); }
    const X = cx + .5, Z = cz + .5, d = dist(X, Z), south = dist(X, cz + 1) < dist(X, cz) - .9, north = dist(X, cz + 1) > dist(X, cz) + .9, side = cx - Math.floor(m.x);
    if (south && dist(cx, cz + 1) > .9 && d > 1 && d < 4) { if (side > 2 && side < 8 && dist(cx + 1, cz + .5) >= d) { lie('school:solar', cx + .5, cz + .28); lie('school:solar', cx + .5, cz + .86); } else if (side < -2 && d > 1 && d < 2 && !(side % 3)) lie('school:skylight', X, Z); }
    if (north && d > 1 && d < 2 && !(side % 4)) lie('school:skylight', X, Z, Math.PI); if (!(side % 5) && side && d > 2.4 && d < 3.5 && (south && side < 0)) b.geo(model('school:vent'), at(X, y + d * SLOPE, Z));
    if (!best || d > best.d + .01 || d > best.d - .01 && Math.abs(cx - m.x) < Math.abs(best.x - m.x)) best = { d, x: cx, z: cz };
  }
  if (best?.d > 2) { const x = best.x - 4, z = best.z; if (open(x, z) && dist(x + .5, z + .5) > 1.4) b.geo(model('school:chimney'), at(x + .5, y + dist(x + .5, z + .5) * SLOPE, z + .5)); }
  if (best) best.y = y + best.d * SLOPE; return best;
}
const middle = f => { const k = Object.keys(L.s.floors[f].cells).map(split); return { x: k.reduce((a, c) => a + c[0], 0) / k.length + .5 }; };
function turret(b, p) { // a bell and a flag: a school is seen from far away
  const x = p.x + .5, z = p.z + .5, y = p.y - .1; b.piece('turret', x, y, z, 0).geo(model('school:belltower'), at(x, y, z)); const Y = y + 2.9;
  b.box(x - .03, Y, z - .03, x + .03, Y + 1.7, z + .03, '#f4f1e8'); const fx = x + .03, fy = Y + .95; b.box(fx, fy, z - .015, fx + 1.05, fy + .65, z + .015, '#1f5fa8'); b.box(fx + .3, fy, z - .02, fx + .43, fy + .65, z + .02, '#ffcd2e'); b.box(fx, fy + .26, z - .02, fx + 1.05, fy + .39, z + .02, '#ffcd2e');
}
// A gable over the entrance, with the school clock in it. Returns the clock's place.
function gable(b, f) {
  const d = L.s.doors[0], { x, z, dx, dz } = d, along = q => [x + (dz ? q : 0), z + (dx ? q : 0)]; for (const q of [-2, -1, 0, 1, 2]) { const [a, c] = along(q); if (!L.isFloor(f, a, c) || L.isFloor(f, a + dx, c + dz)) return null; }
  const y = (f + 1) * FH - .12, cx = x + .5 + dx * .5, cz = z + .5 + dz * .5, H = 1.3, w = 1.75, up = .5, o = EAVE + .06, P = (u, v, q) => [cx + dx * q + dz * u, y + v + (v < -.2 ? 0 : up), cz + dz * q - dx * u]; b.piece('gable', cx, y, cz, 0);
  const wall = shade(C.out, 1.02), back = -(H + up + .3) / SLOPE, over = .3, k = H / w;
  b.tri(P(-w, 0, o), P(w, 0, o), P(0, H, o), wall); b.quad(P(-w, -.3, o), P(w, -.3, o), P(w, 0, o), P(-w, 0, o), C.white); b.quad(P(w, -.3, o), P(-w, -.3, o), P(-w, -.3, W), P(w, -.3, W), C.white);
  for (const q of [-1, 1]) { const side = (a, c, e, g, col) => q > 0 ? b.quad(a, c, e, g, col) : b.quad(g, e, c, a, col); side(P(q * w, -.3, o), P(q * w, -.3, 0), P(q * w, 0, 0), P(q * w, 0, o), wall);
    for (let i = 0; i < 7; i++) { const a = i / 7, c = (i + 1) / 7, U = 1 + over / w, p = t => [q * w * U * (1 - t), H - w * U * (1 - t) * k + .1]; const [u0, v0] = p(a), [u1, v1] = p(c); side(P(u0, v0, o + .28), P(u0, v0, back), P(u1, v1, back), P(u1, v1, o + .28), shade(C.tile, i % 2 ? 1.05 : .93)); side(P(u0, v0 - .16, o + .3), P(u0, v0, o + .3), P(u1, v1, o + .3), P(u1, v1 - .16, o + .3), C.white); } }
  const c = P(0, .32, o + .01); b.geo(model('school:clock'), at(...c, faceTo(dx, dz), 1.15)); return at(...c, faceTo(dx, dz), 1.15).clone();
}

var opened = new Set(); // edges of walls that a growing room would lose, not drawn while the child draws it
var lifted = null; // the thing in the child's hand is not drawn at its old place
const ease = t => 1 - (1 - t) ** 3, back = t => { t -= 1; return 1 + t * t * (2.2 * t + 1.2); };
export function createBuilding(scene) {
  const floors = [0, 1, 2, 3, 4].map(f => ({ f, cut: slot(popMat), shell: slot(), deck: slot() })), top = slot(); let view = 0;
  function slot(mat = popOutMat) { const l = new Layer(scene, mat); l.movers = new Movers(l.group); l.shown = 0; l.want = false; l.ver = -1; l.group.visible = false; l.signs = new THREE.Group(); l.group.add(l.signs); return l; }
  fontReady?.then(ok => { if (ok) for (const o of floors) o.cut.signSig = o.shell.signSig = null; });
  const finished = f => !!L.s.floors[f] && L.wallsDone(f);
  function wanted() { // which parts can be seen from here
    const list = new Set(), n = L.s.floors.length;
    for (let f = 0; f < n; f++) { const o = floors[f]; if (view === 'out') { finished(f) ? list.add(o.shell) : list.add(o.cut); if (!finished(f) && f) list.add(floors[f - 1].deck); } else if (f === view) list.add(o.cut); else if (f < view) { list.add(o.shell); list.add(o.deck); } }
    if (view === 'out' && finished(0)) list.add(top); return list;
  }
  function make(l, kind, f) {
    const b = new Batch(); let list = [];
    if (kind === 'top') { let best = null; L.s.floors.forEach((_, i) => { if (!finished(i) || L.s.floors[i + 1] && !finished(i + 1)) return; const last = !L.s.floors[i + 1], r = roof(b, i, last ? CAP : 3); if (last) best = [r, i]; }); if (best?.[0]?.d > 1) { turret(b, best[0]); let m = null; for (let i = best[1]; i >= 0 && !m && L.s.doors.length; i--) m = gable(b, i); if (m) list = [{ id: 'clock', key: 'school:clock', m }]; } }
    else if (L.s.floors[f]) list = { cut, shell, deck }[kind](b, f) || [];
    b.list = list;
    return b;
  }
  // what a part is made of; nothing is rebuilt while this stays the same
  const plan = (kind, f) => { const s = L.s; return JSON.stringify(kind === 'top' ? s.floors : [s.floors[f], s.stairs, !!s.floors[f + 1], f ? 0 : s.doors, s.wall.filter(w => w.f === f), lifted, kind === 'cut' ? [[...opened],s.rooms.filter(r => r.f === f), s.items.filter(i => i.f === f)] : kind === 'deck' ? s.floors[f + 1]?.cells : 0]); };
  const signSig = f => JSON.stringify([L.s.rooms.filter(r => r.f === f).map(r => [r.id, r.cells, r.door, L.classOf(r) && L.className(L.classOf(r))]), f ? 0 : L.s.doors, L.s.wall.filter(w => w.f === f && w.dz > 0)]);
  function signs(l, kind, f) {
    const k = kind + signSig(f); if (l.signSig === k) return; l.signSig = k; const old = new Map(l.signs.children.map(m => [m.name, m.userData.born])); l.signs.clear(); const y = f * FH;
    // x: where the board begins, dir: to which side it goes from there (0 = both), low: its lower edge
    const add = (name, text, h, x, dir, low, z, tilt, wide, ...c) => { const m = sign(text, h, ...c); m.name = name; m.position.set(x, low, z); m.rotation.x = -tilt; m.userData = { born: old.get(name) ?? time.value + .45, sx: m.scale.x, sy: m.scale.y, x, dir, low, wide, rise: Math.cos(tilt) / 2 }; l.signs.add(m); };
    if (kind === 'cut') for (const r of L.s.rooms) if (r.f === f && r.type !== 'stairs') {
      const c = L.classOf(r), text = c ? L.className(c) : LABEL[r.type]; if (!text) continue; const style = [c ? '#ffffff' : '#fff6df', '#23303c', c ? '#d8452f' : '#23303c'], h = c ? .72 : .5, name = 'r' + r.id + text;
      // The name hangs on a south wall of the room, beside the door, so it never hides what is inside.
      const runs = [], hung = new Set(L.s.wall.filter(w => w.f === f && w.dz > 0 && !THINGS[w.t].through).flatMap(w => L.wallPieces(w).map(p => p.x + ',' + p.z))); for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) { if (!L.inRoom(r, x, z) || L.inRoom(r, x, z + 1)) continue; const kind = !L.isFloor(f, x, z + 1) ? hung.has(x + ',' + z) ? 'hung' : 'out' : L.roomAt(f, x, z + 1) ? 'room' : hung.has(x + ',' + z) ? 'hung' : 'hall', q = runs.at(-1), door = r.door && r.door.dz > 0 && r.door.x === x && r.door.z === z; if (q && !door && !q.door && q.z === z && q.x1 === x && q.kind === kind) q.x1++; else runs.push({ x0: x, x1: x + 1, z, kind, door }); }
      const D = r.door, good = runs.filter(q => (q.kind === 'hall' || q.kind === 'out') && !q.door), near = q => (D ? Math.max(q.x0 - D.x - 1, D.x - q.x1, 0) + Math.abs(q.z - D.z) : 0) - Math.min(4, q.x1 - q.x0) - q.z * .1, q = good.sort((a, c) => near(a) - near(c))[0];
      if (q) { const right = D ? D.x < (q.x0 + q.x1) / 2 : true, out = q.kind === 'out'; add(name, text, h, right ? q.x0 + .08 : q.x1 - .08, right ? 1 : -1, y + (out ? -.02 : .1), q.z + 1 + (out ? .3 : .16), .45, q.x1 - q.x0 - .1, ...style); } // on the wall, or on the front of the school
      else { const e = D || { x: runs[0].x0, z: runs[0].z, dx: 0, dz: 1 }; add(name, text, h, e.x + .5 + e.dx * .5, 0, y + 1.42, e.z + .6 + e.dz * .5, .75, 9, ...style); } // another room begins right there: over the door instead
    }
    if (!f && kind === 'cut') { const d = L.s.doors[0]; if (d) add('skola', 'SKOLA', .66, d.x + .5 + d.dx * .62, 0, d.dz < 0 && kind !== 'cut' ? 2.2 : 1.66, d.z + .5 + d.dz * .62 + (kind === 'cut' ? .12 : .3), kind === 'cut' ? .75 : .25, 9, '#1f5fa8', '#ffffff', '#ffcd2e'); }
  }
  return {
    movers(state, busy) { for (const o of floors) if (o.cut.group.visible) o.cut.movers.update(state, busy); if (top.group.visible) top.movers.update(state, busy); },
    get height() { return L.s.floors.length * FH; },
    setView(v) { view = v; },
    lift(id) { lifted = id; },
    open(keys) { opened = new Set(keys); },
    update(dt, changed, fresh, far = 34) {
      const big = Math.max(.72, Math.min(1.5, far / 34)); // signs stay readable from far away
      const list = wanted(), each = (l, kind, f) => {
        const on = list.has(l); if (on && (l.ver !== L.version || fresh || changed)) { const live = l.ver >= 0 && l.shown > 0 || fresh, k = plan(kind, f); l.ver = L.version; if (fresh || l.plan !== k) { l.plan = k; const b = make(l, kind, f), pop = live && kind !== 'top'; l.set(b, pop); l.movers.set(b.list, pop); } }
        if (on && (kind === 'cut' || kind === 'shell')) signs(l, kind, f);
        if (on !== l.want) { l.want = on; if (on && fresh) l.shown = 1; }
        l.shown = Math.max(0, Math.min(1, l.shown + dt * (on ? 2.6 : -6))); l.group.visible = l.shown > 0 && (on || kind === 'cut' && f > (view === 'out' ? 9 : view) || kind === 'top');
        const g = l.group, t = l.shown; g.position.y = 0; g.scale.y = 1;
        if (kind === 'shell') { const q = .35 + .65 * ease(t); g.scale.y = q; g.position.y = f * FH * (1 - q); } else if (kind === 'top') g.position.y = (1 - back(t)) * 5; else g.position.y = (1 - ease(t)) * (kind === 'cut' ? 2.4 : .3);
        for (const m of l.signs.children) { const q = back(Math.max(0, Math.min(1, (time.value - m.userData.born) / .35))); const u = m.userData, k = Math.min(big, u.wide / u.sx); m.scale.set(u.sx * q * k + 1e-4, u.sy * q * k + 1e-4, 1); m.position.x = u.x + u.dir * u.sx * k / 2; m.position.y = u.low + u.sy * k * u.rise; }
      };
      for (const o of floors) { each(o.cut, 'cut', o.f); each(o.shell, 'shell', o.f); each(o.deck, 'deck', o.f); } each(top, 'top', 0);
    },
  };
}
