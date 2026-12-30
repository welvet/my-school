// The school itself. For every floor: `cut` is the open dollhouse, `shell` the outside walls when a higher floor is viewed,
// `deck` the flat top one can draw the next floor on, `roof` the tiles of the whole-building view.
import * as THREE from 'three';
import { ITEMS } from '../data.js';
import { ROOM_FLOOR } from '../art/palette.js';
import * as L from '../logic.js';
import { model } from './art.js';
import { Batch, Layer, at, shade, time, popMat, popOutMat, RISE, TILE, DROP, PUFF } from './mesh.js';
import { sign, fontReady } from './signs.js';
export const FH = 2.2, TOP = .018;
const C = { out: '#f0b63f', out2: '#e9ab33', in: '#fdf1da', cap: '#fffaf0', white: '#fffdf6', plinth: '#9b5a45', glass: '#9fd6ee', glass2: '#7fc0e0', door: '#2f7d6b', tile: '#b9472c', deck: '#cbc7bd', step: '#c98f4e', step2: '#dda862', rail: '#e8584a' };
const BACK = 1.9, SIDE = .8, FRONT = .46, IN = .76, W = .15;
const height = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.max.y; };
const wallKey = L.edgeKey, seed = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
const split = k => k.split(',').map(Number);
const LABEL = { wc: 'WC', canteen: 'MATSAL', dish: 'DISK', kitchen: 'KÖK', staff: 'PERSONAL', gym: 'IDROTT', music: 'MUSIK', work: 'SLÖJD' };

// A box along the edge of a cell. o0,o1: across the edge, outwards is positive. u0,u1: along it, 0..1 (may go beyond).
function span(b, e, u0, u1, y0, y1, o0, o1, outside, inside, top) {
  const { x, z, dx, dz } = e;
  if (dz) { const l = dz > 0 ? z + 1 : z, a = l + dz * o0, c = l + dz * o1; b.box(x + u0, y0, Math.min(a, c), x + u1, y1, Math.max(a, c), [outside, outside, top, null, dz > 0 ? outside : inside, dz > 0 ? inside : outside]); }
  else { const l = dx > 0 ? x + 1 : x, a = l + dx * o0, c = l + dx * o1; b.box(Math.min(a, c), y0, z + u0, Math.max(a, c), y1, z + u1, [dx > 0 ? outside : inside, dx > 0 ? inside : outside, top, null, outside, outside]); }
}
function windowWall(b, e, y, h, out, ins) {
  const a = .2, c = .8, lo = y + .62, hi = y + Math.min(1.66, h - .22);
  span(b, e, 0, 1, y, lo, 0, W, out, ins, C.cap); span(b, e, 0, 1, hi, y + h, 0, W, out, ins, C.cap);
  span(b, e, 0, a, lo, hi, 0, W, out, ins, C.cap); span(b, e, c, 1, lo, hi, 0, W, out, ins, C.cap);
  const g = seed(e.x, e.z + y) > .5 ? C.glass : C.glass2; span(b, e, a, c, lo, hi, .05, .09, g, g, g);
  for (const [u0, u1, y0, y1] of [[a - .05, a + .03, lo, hi], [c - .03, c + .05, lo, hi], [a - .05, c + .05, hi - .03, hi + .06], [a - .08, c + .08, lo - .07, lo + .02], [.475, .525, lo, hi]]) span(b, e, u0, u1, y0, y1, -.03, W + .04, C.white, C.white, C.white);
}
// White posts where the outside wall turns a corner.
function corners(b, f, y, height) {
  const W0 = L.s.floors[f].walls, seen = new Set();
  for (const k in L.s.floors[f].cells) { const [cx, cz] = split(k); for (const [vx, vz] of [[cx, cz], [cx + 1, cz], [cx, cz + 1], [cx + 1, cz + 1]]) {
    const id = vx + ',' + vz; if (seen.has(id)) continue; seen.add(id);
    const q = [[-1, -1], [0, -1], [-1, 0], [0, 0]].map(([a, c]) => L.isFloor(f, vx + a, vz + c)), n = q.filter(Boolean).length; if (n !== 1 && n !== 3) continue;
    const i = q.indexOf(n === 1), sx = i % 2 ? 1 : -1, sz = i > 1 ? 1 : -1, ox = n === 1 ? -sx : sx, oz = n === 1 ? -sz : sz;
    const hk = `h${ox * (n === 1 ? -1 : 1) > 0 ? vx : vx - 1},${vz}`, hk2 = `h${vx},${vz}`, hk3 = `h${vx - 1},${vz}`, v1 = `v${vx},${vz}`, v2 = `v${vx},${vz - 1}`;
    if (!(W0[hk] || W0[hk2] || W0[hk3]) || !(W0[v1] || W0[v2])) continue;
    const northWall = n === 1 ? sz > 0 : sz < 0, h = height(northWall) + .03, px = vx + ox * W / 2, pz = vz + oz * W / 2;
    b.piece('p' + id, px, y, pz, RISE, .25).box(px - .13, y - (f ? 0 : .1), pz - .13, px + .13, y + h, pz + .13, C.white);
  } }
}
function entrance(b, d, y, low) {
  const e = d, k = 'e' + wallKey(d.x, d.z, d.dx, d.dz), cx = d.x + .5 + d.dx * .5, cz = d.z + .5 + d.dz * .5; b.piece(k, cx, y, cz, RISE, .1);
  span(b, e, -.1, .08, y, y + 1.62, -.1, W + .12, C.white, C.white, C.white); span(b, e, .92, 1.1, y, y + 1.62, -.1, W + .12, C.white, C.white, C.white);
  span(b, e, -.1, 1.1, y + 1.5, y + 1.66, -.1, W + .12, C.white, C.white, C.white);
  span(b, e, -.1, 1.1, y - .02, y + .06, W, .82, '#b9b4a8', '#b9b4a8', '#d8d3c6');
  if (!low) { span(b, e, .08, .92, y, y + 1.5, .02, .06, C.door, C.door, C.door); span(b, e, .2, .8, y + .55, y + 1.35, .05, .08, C.glass, C.glass, C.glass); span(b, e, .47, .53, y, y + 1.5, .05, .1, C.white, C.white, C.white); span(b, e, 0, 1, y + 1.66, y + FH, 0, W, C.out, C.in, C.cap); }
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
function roomWalls(b, f, y) {
  const done = new Set();
  for (const r of L.s.rooms) if (r.f === f) {
    const D = wallKey(r.door.x, r.door.z, r.door.dx, r.door.dz), c = ROOM_FLOOR[r.type], trim = shade(c, .72);
    for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      if (x + dx >= r.x && x + dx < r.x + r.w && z + dz >= r.z && z + dz < r.z + r.h || !L.isFloor(f, x + dx, z + dz)) continue;
      const k = wallKey(x, z, dx, dz), e = { x, z, dx, dz }; if (done.has(k)) continue; done.add(k);
      if (k === D) {
        b.piece('d' + k, x + .5 + dx / 2, y, z + .5 + dz / 2, RISE, .3); const w = C.white;
        span(b, e, 0, .1, y, y + 1.36, -.08, .08, w, w, w); span(b, e, .9, 1, y, y + 1.36, -.08, .08, w, w, w); span(b, e, 0, 1, y + 1.28, y + 1.4, -.08, .08, w, w, w);
        if (r.type !== 'stairs') { const lx = dz ? [x + .1, x + .15] : dx > 0 ? [x + .3, x + 1] : [x, x + .7], lz = dz > 0 ? [z + .3, z + 1] : dz < 0 ? [z, z + .7] : [z + .1, z + .15]; b.box(lx[0], y + .03, lz[0], lx[1], y + 1.26, lz[1], trim); }
      } else {
        const t = dz < 0 && L.thingAt(f, x, z), hi = t && ITEMS[t.t].wall && height(t.t) > 1 ? Math.min(1.62, height(t.t) + .04) : IN; // a taller piece carries the board, the mirror, the hoop
        b.piece('i' + k + hi.toFixed(1), x + .5 + dx / 2, y, z + .5 + dz / 2, RISE, .12); span(b, e, -.05, 1.05, y, y + hi, -.05, .05, C.in, C.in, C.cap); span(b, e, 0, 1, y, y + .12, -.07, -.05, trim, trim, trim);
      }
    }
  }
}
function items(b, f, y) { for (const i of L.s.items) if (i.f === f && i.id !== lifted) { const D = ITEMS[i.t], x = i.x + D.w / 2, z = i.z + D.d / 2; b.piece(`o${i.id}:${i.x},${i.z}`, x, y, z, DROP, .1).geo(model(i.t), at(x, y + TOP, z)); } }
function cut(b, f) {
  const y = f * FH, W0 = L.s.floors[f].walls, doors = f ? [] : L.s.doors, dk = new Set(doors.map(d => wallKey(d.x, d.z, d.dx, d.dz)));
  floorTiles(b, f, y);
  for (const e of L.perimeter(f)) if (W0[e.k] && !dk.has(e.k)) {
    b.piece('w' + e.k, e.x + .5 + e.dx / 2, y - .1, e.z + .5 + e.dz / 2, RISE);
    if (e.dz < 0) windowWall(b, e, y, BACK, C.out, C.in); else span(b, e, 0, 1, y - (f ? .14 : .1), y + (e.dx ? SIDE : FRONT), 0, W, C.out, C.in, C.cap);
  }
  corners(b, f, y, n => n ? BACK : SIDE); for (const d of doors) entrance(b, d, y, true);
  roomWalls(b, f, y); const st = L.s.rooms.find(r => r.type === 'stairs' && r.f === f); if (st) stairs(b, st, y, f === 0 || !!L.s.floors[f + 1]);
  items(b, f, y);
}
function shell(b, f) {
  const y = f * FH, W0 = L.s.floors[f].walls, doors = f ? [] : L.s.doors, dk = new Set(doors.map(d => wallKey(d.x, d.z, d.dx, d.dz)));
  for (const e of L.perimeter(f)) if (W0[e.k] && !dk.has(e.k)) {
    b.piece('w' + e.k, e.x + .5 + e.dx / 2, y - .1, e.z + .5 + e.dz / 2, RISE);
    if (e.dz < 0) span(b, e, 0, 1, y, y + FH, 0, W, C.out, C.in, C.cap); else windowWall(b, e, y, FH, C.out, C.in);
    span(b, e, 0, 1, y + FH - .3, y + FH - .17, 0, W + .05, C.white, C.white, C.white); if (!f) span(b, e, 0, 1, -.1, .26, 0, W + .05, C.plinth, C.plinth, shade(C.plinth, 1.15));
  }
  corners(b, f, y, () => FH - .16); for (const d of doors) entrance(b, d, y, false);
  const st = L.s.rooms.find(r => r.type === 'stairs' && r.f === f); if (st && L.s.floors[f + 1]) stairs(b, st, y, true);
}
function deck(b, f) {
  const y = (f + 1) * FH, open = (x, z) => L.isFloor(f, x, z) && !L.isFloor(f + 1, x, z);
  for (const k in L.s.floors[f].cells) { const [x, z] = split(k); if (!open(x, z)) continue; const c = shade(C.deck, (x + z) % 2 ? 1 : .95);
    b.piece('k' + k, x + .5, y, z + .5, TILE).box(x, y - .1, z, x + 1, y, z + 1, c);
    for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!L.isFloor(f, x + dx, z + dz)) span(b, { x, z, dx, dz }, -.1, 1.1, y - .06, y + .16, -.05, W + .06, C.white, C.white, C.cap); }
}
const SLOPE = .52, EAVE = .42;
function roof(b, f, cap) {
  const y = (f + 1) * FH + .1, F = (x, z) => L.isFloor(f, x, z), open = (x, z) => F(x, z) && !L.isFloor(f + 1, x, z), R = Math.ceil(cap) + 1, memo = new Map();
  const dist = (px, pz) => { const id = px * 1000 + pz; if (memo.has(id)) return memo.get(id); let d = cap; for (let z = Math.floor(pz) - R; z <= pz + R; z++) for (let x = Math.floor(px) - R; x <= px + R; x++) if (!F(x, z)) d = Math.min(d, Math.max(x - px, px - x - 1, z - pz, pz - z - 1, 0)); memo.set(id, d); return d; };
  const vert = (px, pz) => { const d = dist(px, pz); if (d > 0) return [px, y + d * SLOPE, pz];
    let ox = 0, oz = 0; for (const [a, c] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) if (F(Math.floor(px + a), Math.floor(pz + c))) { ox -= a; oz -= c; }
    return [px + Math.sign(Math.round(ox * 8)) * EAVE, y - EAVE * SLOPE, pz + Math.sign(Math.round(oz * 8)) * EAVE]; };
  let best = null; b.piece('roof' + f, 0, y, 0, 0);
  for (const k in L.s.floors[f].cells) { const [cx, cz] = split(k); if (!open(cx, cz)) continue;
    for (const [hx, hz] of [[0, 0], [.5, 0], [0, .5], [.5, .5]]) {
      const x = cx + hx, z = cz + hz, p = [vert(x, z), vert(x + .5, z), vert(x + .5, z + .5), vert(x, z + .5)], flat = dist(x + .25, z + .25) >= cap - .3 && p.every(q => q[1] > y + cap * SLOPE - .01);
      const c = flat ? '#8d8a86' : shade(C.tile, .9 + .18 * seed(Math.floor(x * 2), Math.floor(p[0][1] * 9 + z)));
      if (Math.abs(p[0][1] - p[2][1]) >= Math.abs(p[1][1] - p[3][1])) { b.tri(p[0], p[3], p[2], c); b.tri(p[0], p[2], p[1], c); } else { b.tri(p[0], p[3], p[1], c); b.tri(p[1], p[3], p[2], c); }
    }
    for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!F(cx + dx, cz + dz)) { // white board under the tiles
      const l = !F(cx - dz, cz + dx) || F(cx + dx - dz, cz + dz + dx), e = { x: cx, z: cz, dx, dz }, yy = y - EAVE * SLOPE;
      span(b, e, -.4, 1.4, yy - .16, yy - .005, W, EAVE - .02, C.white, C.white, null); }
    const d = dist(cx + .5, cz + .5), ty = y + cap * SLOPE; if (cx % 3 && cz % 2 && [0, 1, 0, 1].every((i, j) => dist(cx + i, cz + (j >> 1)) >= cap - .01)) { b.quad([cx + .04, ty + .1, cz + .9], [cx + .96, ty + .1, cz + .9], [cx + .96, ty + .5, cz + .15], [cx + .04, ty + .5, cz + .15], '#24477a'); b.box(cx + .04, ty, cz + .1, cx + .96, ty + .48, cz + .15, '#d5dbe0'); }
    if (!best || d > best.d + .01 || d > best.d - .01 && Math.abs(cx - mid(f)) < Math.abs(best.x - mid(f))) best = { d, x: cx, z: cz };
  }
  return best;
}
const mid = f => { const k = Object.keys(L.s.floors[f].cells).map(split); return k.reduce((a, c) => a + c[0], 0) / k.length; };
function turret(b, at0, f) { // clock tower with a flag: a school is seen from far away
  const x = at0.x + .5, z = at0.z + .5, y = (f + 1) * FH + at0.d * SLOPE - .3, s = .62; b.piece('turret', x, y, z, 0);
  b.box(x - s, y, z - s, x + s, y + 1.35, z + s, C.out); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(x + a * s - .07, y, z + c * s - .07, x + a * s + .07, y + 1.35, z + c * s + .07, C.white);
  b.box(x - s - .1, y + 1.35, z - s - .1, x + s + .1, y + 1.45, z + s + .1, C.white); const t = [x, y + 2.35, z], q = .8, h = y + 1.45, a = [x - q, h, z - q], c = [x + q, h, z - q], d = [x + q, h, z + q], e = [x - q, h, z + q], g = '#4d9180';
  b.tri(e, d, t, g); b.tri(d, c, t, g); b.tri(c, a, t, g); b.tri(a, e, t, g);
  const ring = 20, zz = z + s + .03; for (let i = 0; i < ring; i++) { const p = i / ring * 6.2832, r = (i + 1) / ring * 6.2832, P = (k, a) => [x + Math.sin(a) * k, y + .72 + Math.cos(a) * k, zz + (k < .43 ? .02 : 0)]; b.tri(P(0, 0), P(.42, r), P(.42, p), '#ffffff'); b.tri([x, y + .72, zz], P(.5, r), P(.5, p), '#3a4650'); }
  b.box(x - .025, y + .7, zz + .02, x + .025, y + 1.04, zz + .05, '#23303c'); b.box(x - .02, y + .69, zz + .02, x + .24, y + .74, zz + .05, '#23303c');
  b.box(x - .03, y + 2.2, z - .03, x + .03, y + 3.7, z + .03, '#f4f1e8'); const fx = x + .03, fy = y + 2.95; b.box(fx, fy, z - .015, fx + 1.05, fy + .65, z + .015, '#1f5fa8'); b.box(fx + .3, fy, z - .02, fx + .43, fy + .65, z + .02, '#ffcd2e'); b.box(fx, fy + .26, z - .02, fx + 1.05, fy + .39, z + .02, '#ffcd2e');
}

let lifted = null; // the thing in the child's hand is not drawn at its old place
const ease = t => 1 - (1 - t) ** 3, back = t => { t -= 1; return 1 + t * t * (2.2 * t + 1.2); };
export function createBuilding(scene) {
  const floors = [0, 1, 2, 3, 4].map(f => ({ f, cut: slot(popMat), shell: slot(), deck: slot() })), top = slot(); let view = 0;
  function slot(mat = popOutMat) { const l = new Layer(scene, mat); l.shown = 0; l.want = false; l.ver = -1; l.group.visible = false; l.signs = new THREE.Group(); l.group.add(l.signs); return l; }
  fontReady?.then(ok => { if (ok) for (const o of floors) o.cut.signSig = o.shell.signSig = null; });
  const finished = f => !!L.s.floors[f] && L.wallsDone(f);
  function wanted() { // which parts can be seen from here
    const list = new Set(), n = L.s.floors.length;
    for (let f = 0; f < n; f++) { const o = floors[f]; if (view === 'out') { finished(f) ? list.add(o.shell) : list.add(o.cut); if (!finished(f) && f) list.add(floors[f - 1].deck); } else if (f === view) list.add(o.cut); else if (f < view) { list.add(o.shell); list.add(o.deck); } }
    if (view === 'out' && finished(0)) list.add(top); return list;
  }
  function make(l, kind, f) {
    const b = new Batch(); if (kind === 'top') { let best = null; L.s.floors.forEach((_, i) => { if (!finished(i) || L.s.floors[i + 1] && !finished(i + 1)) return; const last = !L.s.floors[i + 1], r = roof(b, i, last ? 4.2 : 3); if (last) best = [r, i]; }); if (best?.[0] && best[0].d > 1) turret(b, ...best); }
    else if (L.s.floors[f]) ({ cut, shell, deck })[kind](b, f);
    return b;
  }
  // what a part is made of; nothing is rebuilt while this stays the same
  const plan = (kind, f) => { const s = L.s; return JSON.stringify(kind === 'top' ? s.floors : [s.floors[f], s.stairs, !!s.floors[f + 1], f ? 0 : s.doors, kind === 'cut' ? [lifted, s.rooms.filter(r => r.f === f), s.items.filter(i => i.f === f)] : kind === 'deck' ? s.floors[f + 1]?.cells : 0]); };
  const signSig = f => JSON.stringify([L.s.rooms.filter(r => r.f === f).map(r => [r.id, L.classOf(r) && L.className(L.classOf(r))]), f ? 0 : L.s.doors]);
  function signs(l, kind, f) {
    const k = kind + signSig(f); if (l.signSig === k) return; l.signSig = k; const old = new Map(l.signs.children.map(m => [m.name, m.userData.born])); l.signs.clear(); const y = f * FH;
    // x: where the board begins, dir: to which side it goes from there (0 = both), low: its lower edge
    const add = (name, text, h, x, dir, low, z, tilt, wide, ...c) => { const m = sign(text, h, ...c); m.name = name; m.position.set(x, low, z); m.rotation.x = -tilt; m.userData = { born: old.get(name) ?? time.value + .45, sx: m.scale.x, sy: m.scale.y, x, dir, low, wide, rise: Math.cos(tilt) / 2 }; l.signs.add(m); };
    if (kind === 'cut') for (const r of L.s.rooms) if (r.f === f && r.type !== 'stairs') {
      const c = L.classOf(r), text = c ? L.className(c) : LABEL[r.type]; if (!text) continue; const style = [c ? '#ffffff' : '#fff6df', '#23303c', c ? '#d8452f' : '#23303c'], h = c ? .72 : .5, name = 'r' + r.id + text;
      // The name hangs on the south wall of the room, beside the door, so it never hides what is inside.
      const zs = r.z + r.h - 1, south = r.door.dz > 0, x1 = r.x + r.w, next = Array.from({ length: r.w }, (_, i) => L.isFloor(f, r.x + i, zs + 1) ? !L.roomAt(f, r.x + i, zs + 1) : 'out'), right = south ? x1 - r.door.x - 1 > r.door.x - r.x : r.door.x < r.x + r.w / 2 - .5;
      const x = south ? r.door.x + (right ? 1.02 : -.02) : right ? r.x + .12 : x1 - .12, dir = right ? 1 : -1, cell = Math.max(0, Math.min(r.w - 1, Math.floor(x + dir * .5) - r.x));
      if (next[cell]) add(name, text, h, x, dir, y + (next[cell] === 'out' ? -.02 : .1), zs + 1 + (next[cell] === 'out' ? .3 : .16), .45, (south ? (right ? x1 - r.door.x - 1 : r.door.x - r.x) : r.w) - .1, ...style); // on the wall, or on the front of the school
      else add(name, text, h, r.door.x + .5 + r.door.dx * .5, 0, y + 1.42, r.door.z + .6 + r.door.dz * .5, .75, 9, ...style); // another room begins right there: over the door instead
    }
    if (!f) { const d = L.s.doors[0]; if (d) add('skola', 'SKOLA', .66, d.x + .5 + d.dx * .62, 0, d.dz < 0 && kind !== 'cut' ? 2.2 : 1.66, d.z + .5 + d.dz * .62 + (kind === 'cut' ? .12 : .3), kind === 'cut' ? .75 : .25, 9, '#1f5fa8', '#ffffff', '#ffcd2e'); }
  }
  return {
    get height() { return L.s.floors.length * FH; },
    setView(v) { view = v; },
    lift(id) { lifted = id; },
    update(dt, changed, fresh, far = 34) {
      const big = Math.max(.72, Math.min(1.5, far / 34)); // signs stay readable from far away
      const list = wanted(), each = (l, kind, f) => {
        const on = list.has(l); if (on && (l.ver !== L.version || fresh || changed)) { const live = l.ver >= 0 && l.shown > 0 || fresh, k = plan(kind, f); l.ver = L.version; if (fresh || l.plan !== k) { l.plan = k; l.set(make(l, kind, f), live && kind !== 'top'); } }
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
