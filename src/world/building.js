// The school itself. For every floor: `cut` is the open dollhouse, `shell` the outside walls when a higher floor is viewed,
// `deck` the flat top one can draw the next floor on, `roof` the tiles of the whole-building view.
import * as THREE from 'three';
import { ITEMS } from '../data.js';
import { THINGS } from '../things/index.js';
import { ROOM_FLOOR } from '../art/palette.js';
import { C as P, LOOK } from './look.js';
import * as L from '../logic.js';
import { model } from './art.js';
import { Movers } from './movers.js';
import { onWall, WALL as W, TURN, low, inside } from './hang.js';
import { Batch, Layer, freeze, join, at, shade, col, time, popMat, popOutMat, RISE, TILE, DROP, PUFF } from './mesh.js';
import { T, CAPH, pad, knob, bar, wall, post, bead, lip, lipTurn, tube, fat, arch, face, keep, Shade, isRound, above } from './bricks.js';
import { cookie } from './art.js';
import { TUFT2 } from './place.js';
import { height } from '../ground.js';
import { plaque, fontReady } from './signs.js';
export const FH = 2.2, TOP = .018;
const C = { out: LOOK.facade, in: P.wallIn, cap: P.white, white: P.white, plinth: shade(P.pavement, .97), glass: P.glass, door: P.teal, tile: P.roofRed, deck: P.pavement, step: P.wood, rail: P.red, knob: P.yellow };
const BACK = 1.9, SIDE = .8;
export const FRONT = .5, IN = .76;
const tall = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.max.y; };
const wallKey = L.edgeKey, seed = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
const split = k => k.split(',').map(Number);
const LABEL = { fklass: 'F-KLASS', wc: 'WC', canteen: 'MATSAL', dish: 'DISK', kitchen: 'KÖK', staff: 'PERSONAL', gym: 'IDROTT', music: 'MUSIK', work: 'SLÖJD', rektor: 'REKTOR' };

const PAINT = { out: C.out, ins: C.in, cap: C.cap }, INNER = { out: C.in, ins: C.in, cap: C.cap };
const alongX = e => e.dz ? 0 : Math.PI / 2; // how a brick made for a north or south wall is turned
// A window in a wall that is cut off low: a slice of it, standing on the cut.
export function slice(b, e, h) { const x = e.x + .5 + e.dx * (.5 + W / 2), z = e.z + .5 + e.dz * (.5 + W / 2), y = e.y + h - .05, ry = alongX(e); pad(b, .78, .17, .32, x, y, z, C.white, { R: .1, r: .07, ry }); pad(b, .54, .2, .15, x, y, z, C.glass, { R: .05, r: .03, ry }); }
// How high an outer wall that is not at the back stands in the open house.
export const lowTop = w => w.dx ? Math.max(SIDE, onWalls(w.f).get(wallKey(w.x, w.z, w.dx, w.dz))?.high || 0) : FRONT;
// Both ends of the edge of a cell, on the grid.
const ends = e => { if (e.dz) { const l = e.dz > 0 ? e.z + 1 : e.z; return [[e.x, l], [e.x + 1, l]]; } const l = e.dx > 0 ? e.x + 1 : e.x; return [[l, e.z], [l, e.z + 1]]; };
// Which buildings the part being made shows: null = all of them, or a set of their numbers (L.buildings()).
let only = null; const houseAt = (x, z) => L.buildingAt(x, z)?.n, mine = (x, z) => !only || only.has(houseAt(x, z)), hangs = w => mine(w.x, w.z) || mine(w.x + w.dx, w.z + w.dz), roomIn = r => !only || mine(...split(Object.keys(r.cells)[0]));
const rim = f => only ? L.perimeter(f).filter(e => mine(e.x, e.z)) : L.perimeter(f), tilesOf = f => { const k = Object.keys(L.s.floors[f].cells); return only ? k.filter(c => mine(...split(c))) : k; }, doorsOf = f => f ? [] : L.s.doors.filter(d => mine(d.x, d.z));
// The stairs of a storey, one or more in every building, and whether they lead on.
const flights = f => L.s.rooms.filter(r => r.type === 'stairs' && r.f === f && mine(r.x, r.z)), leads = r => L.s.rooms.some(q => q.type === 'stairs' && q.f === r.f + 1 && q.x === r.x && q.z === r.z);
// The outer walls of a storey: pieces with their middle line, and the posts where they turn, end or change height. high(e) = null: no wall there
function around(f, high) {
  const at = new Map(), all = rim(f).map(e => ({ ...e, h: high(e), q: ends(e) })), pieces = [], posts = new Map();
  for (const e of all) for (const v of e.q) { const k = v.join(); (at.get(k) || at.set(k, []).get(k)).push(e); }
  for (const e of all) { const p = [0, 1].map(i => { const v = e.q[i], more = at.get(v.join()).filter(o => o !== e), o = more.length > 1 ? more.find(o => o.x === e.x && o.z === e.z) : more[0], turn = o && !(o.dx === e.dx && o.dz === e.dz), c = [v[0] + (e.dx + (turn ? o.dx : 0)) * W / 2, v[1] + (e.dz + (turn ? o.dz : 0)) * W / 2];
      if (e.h != null && e.h !== 'door' && (turn || !o || o.h == null || o.h !== e.h && o.h !== 'door')) { const k = c.map(n => n.toFixed(2)).join(), h = Math.max(e.h, typeof o?.h === 'number' ? o.h : 0); if (!(posts.get(k)?.h >= h)) posts.set(k, { x: c[0], z: c[1], h, v, turn, round: turn && o.x === e.x && o.z === e.z, dz: e.dz || o?.dz || 1, dx: e.dx || o?.dx || 1 }); }
      return c; }); e.a = p[0]; e.b = p[1]; e.mid = .5 + (e.dz ? e.q[0][0] - p[0][0] : e.q[0][1] - p[0][1]); if (e.h != null && e.h !== 'door') pieces.push(e); }
  return { pieces, posts: [...posts.values()] };
}
const holeOf = (v, y, mid) => v?.hole && { w: v.hole.w, y0: y + v.hole.y0, y1: y + v.hole.y1, r: v.hole.r, door: v.hole.y0 <= 0, at: mid };
// What hangs on every piece of wall: the hole through it, and how high the wall must stand to carry the thing.
function onWalls(f, h = held) { const own = h && h.f === f ? [h] : [], hung = own.filter(w => w.dx != null), stood = own.filter(w => w.dx == null);
  const m = new Map(), get = k => { let v = m.get(k); if (!v) m.set(k, v = { hole: null, high: 0, t: null }); return v; };
  for (const w of [...L.s.wall, ...hung]) if (w.f === f && w.id !== lifted) { const D = THINGS[w.t]; for (const p of L.wallPieces(w)) { const v = get(wallKey(p.x, p.z, p.dx, p.dz)); if (D.hole) { if (w.bad) continue; v.hole = D.hole; v.t = w.t; } else if (p.dz <= 0) v.high = Math.max(v.high, Math.min(BACK, height(w.t) + .06)); } }
  for (const i of [...L.s.items, ...stood]) if (i.f === f && i.id !== lifted && ITEMS[i.t].hang && tall(i.t) > 1 && i.rot !== 2) { const [w, d] = L.dims(i.t, i.rot), [dx, dz] = L.FRONT[i.rot || 0]; for (let x = i.x; x < i.x + w; x++) for (let z = i.z; z < i.z + d; z++) { const v = get(wallKey(x, z, -dx, -dz)); v.high = Math.max(v.high, Math.min(1.62, height(i.t) + .04)); } } // the wall carries the board, the mirror, the hoop
  return m;
}
// The entrance: a fat arch with two half-round leaves.
const LEAF = () => cookie([[0, .03, .04], [.43, .03, .04], [.43, 1.5, .03], ...[.75, .5, .25].map(q => { const a = q * Math.PI / 2; return [.43 - .43 * Math.cos(a), 1.07 + .43 * Math.sin(a), .1]; }), [0, 1.07, .1]], .1, { r: .035, n: 2 });
function entrance(b, d, y, low) {
  const cx = d.x + .5 + d.dx * (.5 + W / 2), cz = d.z + .5 + d.dz * (.5 + W / 2), ax = d.dz ? [1, 0] : [0, 1], r = faceTo(d.dx, d.dz), M = at(cx, y, cz, r).clone(); b.piece('e' + wallKey(d.x, d.z, d.dx, d.dz) + (low ? 'l' : ''), cx, y, cz, RISE, .1);
  tube(b, arch(cx, y - .05, cz, ax, 1.1, 1.72), [d.dx, 0, d.dz], fat(.4, .2, .075), C.white);
  const put = (g, x, py, z, ry, c) => b.geo(g, new THREE.Matrix4().copy(M).multiply(at(x, py, z, ry)), c), leaf = keep('leaf', LEAF), pane = keep('pane', () => cookie([[-.12, -.2, .08], [.12, -.2, .08], [.12, .2, .12], [-.12, .2, .12]], .125, { r: .02, n: 1 })), ball = keep('ball', () => new THREE.SphereGeometry(.065, 10, 7));
  for (const s of [-1, 1]) { const ry = low ? s * -1.75 : 0, c = Math.cos(ry), n = Math.sin(ry), q = (u, h, w) => [s * .45 + (-s * u) * c + w * n, h, (low ? .16 : .02) + s * u * n + w * c]; put(s > 0 ? keep('leaf2', () => mirror(LEAF())) : leaf, s * .45, 0, low ? .16 : .02, ry, C.door); put(pane, ...q(.23, 1, 0), ry, C.glass); for (const w of [-.08, .08]) put(ball, ...q(.36, .68, w), ry, C.knob); }
  pad(b, d.dz ? 1.5 : .8, .12, d.dz ? .8 : 1.5, cx + d.dx * .42, y - .07, cz + d.dz * .42, P.pavement, { R: .2, r: .05 });
  if (!low) { const a = W + .01; b.geo(L.buildingAt(d.x, d.z)?.main ? model('school:porch') : porch2(+(d.dz > 0)), at(cx + d.dx * (a - W / 2), y, cz + d.dz * (a - W / 2), r)); }
}
const mirror = g => { const p = g.attributes.position, n = g.attributes.normal, i = g.index; for (let k = 0; k < p.count; k++) { p.setX(k, -p.getX(k)); n.setX(k, -n.getX(k)); } for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } return g; };
function stairs(b, r, y, up) {
  const { x, z } = r, k = 'st' + r.f; b.piece(k, x + .5, y, z + 2.5, RISE, .2); const n = 11, za = z + 2.72, zb = z + .5, H = t => y + t * FH, Z = t => za + (zb - za) * t, post = (px, pz, y0, y1) => { bar(b, [px, y0, pz], [px, y1, pz], .05, C.white, 8); knob(b, .075, .075, .13, px, y1, pz, C.rail, { seg: 10, r: .06 }); };
  if (up) {
    for (let i = 0; i < n; i++) pad(b, .8, .16, .3, x + .5, y + (i + .7) * FH / n - .13, z + 2.52 - i * .2, i % 2 ? C.step : P.woodLight, { r: .05, R: .07, open: false });
    for (const sx of [x + .07, x + .93]) { bar(b, [sx, H(.02) + .04, Z(.02)], [sx, H(1) - .04, Z(1)], .085, C.white, 8); bar(b, [sx, H(.03) + .62, Z(.03)], [sx, H(.97) + .62, Z(.97)], .06, C.rail, 8); for (const t of [.34, .66]) bar(b, [sx, H(t), Z(t)], [sx, H(t) + .6, Z(t)], .045, C.white, 7); post(sx, Z(.02), y, H(.02) + .66); post(sx, Z(.98), H(.98), H(.98) + .64); }
  }
  if (r.f > 0 && !up) { // railing round the hole
    b.piece(k + 'r', x + 1, y, z + 1.5, RISE, .3); const A = [x + .94, z + 1.04], B = [x + .94, z + 1.98], D = [x + .06, z + 1.98]; for (const h of [.28, .56]) { bar(b, [A[0], y + h, A[1]], [B[0], y + h, B[1]], .05, C.rail); bar(b, [B[0], y + h, B[1]], [D[0], y + h, D[1]], .05, C.rail); } for (const [px, pz] of [A, B, D]) post(px, pz, y, y + .6);
  }
}
// A floor tile: crisp, with a thin joint round it
const UP = [0, 1, 0]; function tile(b, x, z, y, c) { const g = .013, h = .012, k = col(c), j = { r: k.r * .8, g: k.g * .78, b: k.b * .8 }, q = (a, e, d, f, n) => face(b, [a, e, d, f], [n, n, n, n], [n === UP ? k : j]), A = [x + g, y, z + g], B = [x + 1 - g, y, z + g], D = [x + 1 - g, y, z + 1 - g], E = [x + g, y, z + 1 - g], a = [x, y - h, z], e = [x + 1, y - h, z], d = [x + 1, y - h, z + 1], f = [x, y - h, z + 1]; q(A, B, D, E, UP); q(a, e, B, A, [0, .6, -.8]); q(e, d, D, B, [.8, .6, 0]); q(d, f, E, D, [0, .6, .8]); q(f, a, A, E, [-.8, .6, 0]); b.now.b = b.n; }
// The round lip of the slab the storey stands on.
function slab(b, f, y) { const w = f ? W + .03 : W + .17, lift = f ? .004 : .04, h = f ? .16 : .24, c = f ? C.white : shade(C.deck, 1.04), r = f ? .06 : .08, seen = new Set(); if (!f) foot(b); const edge = rim(f); for (const e of edge) { const [p, q] = ends(e), n = [e.dx, e.dz]; b.piece('l' + e.k, e.x + .5, y, e.z + .5, TILE); lip(b, p, q, n, y + lift, w, h, c, r); for (const v of [p, q]) for (const o of edge) if (o !== e && o.x === e.x && o.z === e.z && o.dx * e.dx + o.dz * e.dz === 0 && ends(o).some(u => u[0] === v[0] && u[1] === v[1])) { const k = v.join() + e.x + ',' + e.z; if (seen.has(k)) continue; seen.add(k); lipTurn(b, v[0], v[1], n, [o.dx, o.dz], y + lift, w, h, c, r); } } }
// Grass grows up against the foot of the school here and there, never where something stands or leads in
function foot(b) { for (const e of rim(0)) { const X = e.x + e.dx, Z = e.z + e.dz, h = Math.abs(Math.sin(e.x * 12.9 + e.z * 78.2 + e.dx * 3.1) * 43758.5) % 1; if (h > (L.buildingAt(e.x, e.z)?.main ? .42 : .24) || L.s.paths[X + ',' + Z] || L.thingAt(0, X, Z) || L.s.doors.some(d => Math.abs(d.x - e.x) + Math.abs(d.z - e.z) < 2)) continue; b.piece('f' + e.k, X + .5, 0, Z + .5, TILE).low(); for (let i = 0; i < 3; i++) { const u = (h * 7.3 + i * .27) % 1 - .5, o = -.27 + .09 * ((i * 5 + Math.floor(h * 99)) % 3), x = X + .5 + e.dx * o + (e.dz ? u : 0), z = Z + .5 + e.dz * o + (e.dx ? u : 0); b.geo(TUFT2, at(x, height(x, z) - .02, z, (h - .2) * 2, .75 + ((h * 31 + i * .37) % 1) * .6), shade(LOOK.tuft[i % 2], 1)); } } }
function floorTiles(b, f, y) {
  const wells = new Set(f ? flights(f).map(r => r.x + ',' + (r.z + 1)) : []); slab(b, f, y);
  for (const k of tilesOf(f)) {
    const [x, z] = split(k); if (wells.has(k)) continue;
    const r = L.roomAt(f, x, z), k2 = (x + z) % 2 ? 1 : .955;
    b.piece('t' + k, x + .5, y, z + .5, TILE).low(); if (r) face(b, [[x, y + .005, z], [x + 1, y + .005, z], [x + 1, y + .005, z + 1], [x, y + .005, z + 1]], [UP, UP, UP, UP], [col(ROOM_FLOOR.corridor)]), b.now.b = b.n; else tile(b, x, z, y + TOP, shade(ROOM_FLOOR.corridor, k2));
    if (r) { b.piece(`t${k}:${r.type}`, x + .5, y + .02, z + .5, TILE).low(); tile(b, x, z, y + TOP + .01, shade(ROOM_FLOOR[r.type], k2)); } // new colour lands on top of the old floor
  }
  const hall = (x, z) => L.isFloor(f, x, z) && !L.roomAt(f, x, z) && mine(x, z); inlay(b, 'h' + f, L.s.floors[f].cells, hall, y + TOP + .012, .3, .13, INLAY);
  for (const id in L.s.floors[f].cells) { const [x, z] = split(id); if (!hall(x, z) || !hall(x - 1, z) || !hall(x, z - 1) || !hall(x - 1, z - 1)) continue; const q = .15, h = y + TOP + .012; b.piece('o' + id, x, y, z, TILE).low(); face(b, [[x - q, h, z], [x, h, z - q], [x + q, h, z], [x, h, z + q]], [UP, UP, UP, UP], [INLAY]); b.now.b = b.n; }
  for (const r of L.s.rooms) if (r.f === f && r.type === 'gym' && roomIn(r)) court(b, r, y + TOP + .022);
}
const INLAY = col(ROOM_FLOOR.corridor).clone().lerp(col(P.wood), .42);
// A line that follows the edge of an area of any shape, off away from it
function inlay(b, key, cells, has, y, off, w, c) {
  const k = [col(c)]; for (const id in cells) { const [x, z] = split(id); if (!has(x, z)) continue; b.piece('i' + key + id, x + .5, y, z + .5, TILE).low();
    for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!has(x + dx, z + dz)) { const [tx, tz] = [Math.abs(dz), Math.abs(dx)], end = s => .5 + (has(x + tx * s, z + tz * s) ? has(x + tx * s + dx, z + tz * s + dz) ? off + w / 2 : 0 : w / 2 - off), m = .5 - off, X = x + .5 + dx * m, Z = z + .5 + dz * m;
      const [x0, x1, z0, z1] = dz ? [X - end(-1), X + end(1), Z - w / 2, Z + w / 2] : [X - w / 2, X + w / 2, Z - end(-1), Z + end(1)]; face(b, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [UP, UP, UP, UP], k); } b.now.b = b.n; }
}
// The lines of a sports hall: round the edge, a coloured circle where there is most room, and a line through it
function court(b, r, y) {
  const has = (x, z) => !!r.cells[x + ',' + z], line = shade(C.white, .97), room = (x, z) => { let d = 9; for (let a = Math.floor(x) - 9; a <= x + 9; a++) for (let c = Math.floor(z) - 9; c <= z + 9; c++) if (!has(a, c)) d = Math.min(d, Math.hypot(Math.max(a - x, 0, x - a - 1), Math.max(c - z, 0, z - c - 1))); return d; };
  inlay(b, r.id, r.cells, has, y, .3, .075, line); const ids = Object.keys(r.cells).map(split), mx = ids.reduce((a, p) => a + p[0] + .5, 0) / ids.length, mz = ids.reduce((a, p) => a + p[1] + .5, 0) / ids.length;
  let best = null; for (const [x, z] of ids) for (const u of [0, .5]) for (const v of [0, .5]) { const X = x + u, Z = z + v, d = room(X, Z), score = Math.min(d, 2) - Math.hypot(X - mx, Z - mz) * .1; if (!best || score > best.score) best = { X, Z, d, score }; }
  const { X, Z, d } = best, R = Math.min(1.35, d - .5); if (R < .45) return; b.piece('court' + r.id, X, y, Z, TILE).low(); const disc = (r0, r1, h, c) => { for (let i = 0; i < 36; i++) { const p = (q, r) => [X + Math.cos(q / 18 * Math.PI) * r, h, Z + Math.sin(q / 18 * Math.PI) * r]; face(b, [p(i, r0), p(i, r1), p(i + 1, r1), p(i + 1, r0)], [UP, UP, UP, UP], [col(c)]); } };
  disc(0, R - .03, y, col(P.teal).clone().lerp(col(C.white), .16)); disc(R - .04, R + .04, y + .004, line);
  let run = [0, 0]; const wide = Math.max(...ids.map(p => p[0])) - Math.min(...ids.map(p => p[0])) >= Math.max(...ids.map(p => p[1])) - Math.min(...ids.map(p => p[1])), step = (s, q) => wide ? has(Math.floor(X - 1e-3), Math.floor(Z + s * q)) && has(Math.floor(X + 1e-3), Math.floor(Z + s * q)) : has(Math.floor(X + s * q), Math.floor(Z - 1e-3)) && has(Math.floor(X + s * q), Math.floor(Z + 1e-3));
  run = [-1, 1].map(s => { let q = 0; while (step(s, q + .05)) q += .05; return q - .3; }); const h = .0375, box = (a, c, e, g) => face(b, [[a, y + .008, c], [e, y + .008, c], [e, y + .008, g], [a, y + .008, g]], [UP, UP, UP, UP], [col(line)]); if (wide) box(X - h, Z - run[0], X + h, Z + run[1]); else box(X - run[0], Z - h, X + run[1], Z + h); b.now.b = b.n;
}
// Walls between rooms, with a post wherever they meet, turn, end or change height.
function roomWalls(b, f, y, on, outside) {
  const done = new Map(), nodes = new Map();
  for (const r of L.s.rooms) if (r.f === f && roomIn(r)) { const trim = shade(ROOM_FLOOR[r.type], .8);
    for (const c in r.cells) { const [x, z] = split(c); for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      if (!L.isFloor(f, x + dx, z + dz) || !L.hasWall(f, x, z, dx, dz)) continue;
      const k = wallKey(x, z, dx, dz); if (opened.has(f + k)) continue; const v = on.get(k), h = Math.max(IN, v?.high || 0), px = x + .5 + dx / 2, pz = z + .5 + dz / 2, e = { k, x, z, dx, dz, v, h, px, pz, q: ends({ x, z, dx, dz }) };
      if (!done.has(k)) { done.set(k, e); for (const q of e.q) { const id = q.join(); (nodes.get(id) || nodes.set(id, []).get(id)).push(e); } }
      const n = [-dx, -dz], g = T / 2, A = e.q.map(q => [q[0] + n[0] * g, q[1] + n[1] * g]), hole = v?.hole;
      if (!hole || hole.y0) { b.piece(`j${k}${dx + dz}`, px, y, pz, RISE, .12); bead(b, A[0], A[1], n, y, .13, .03, trim); } b.shade.along(A[0], A[1], n, y + TOP + .016, .3, .75);
    } } }
  for (const e of done.values()) { const n = e.dz ? [0, 1] : [1, 0], d = e.dz ? [1, 0] : [0, 1], end = (i, s) => { const q = e.q[i], more = nodes.get(q.join()).length; return outside.has(q.join()) ? [q[0] + d[0] * s * .06, q[1] + d[1] * s * .06] : q; }, a = end(0, -1), z = end(1, 1), H = e.v?.hole; b.piece(`i${e.k}:${e.h.toFixed(1)}${e.v?.t || ''}`, e.px, y, e.pz, RISE, .12);
    if (!H) wall(b, a, z, n, y, y + e.h, INNER); else { const w = H.w / 2 + .02, m = [e.px, e.pz]; wall(b, a, [m[0] - d[0] * w, m[1] - d[1] * w], n, y, y + e.h, INNER); wall(b, [m[0] + d[0] * w, m[1] + d[1] * w], z, n, y, y + e.h, INNER);
      if (H.y0) wall(b, [m[0] - d[0] * w, m[1] - d[1] * w], [m[0] + d[0] * w, m[1] + d[1] * w], n, y, y + H.y0, { ...INNER, flat: true }); } } // under a window the wall goes on, up to the sill
  for (const [id, l] of nodes) if (!outside.has(id)) { const [x, z] = split(id), [a, c] = l; if (l.length === 2 && !a.dz === !c.dz && a.h === c.h) continue; const h = Math.max(...l.map(e => e.h)); b.piece(`n${id}:${h.toFixed(1)}`, x, y, z, RISE, .12); post(b, x, z, y, y + h, INNER); }
}
const mid = i => { const [w, d] = L.dims(i.t, i.rot || 0); return [i.x + w / 2, i.z + d / 2]; };
const box = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; };
// A thing beside a wall between rooms moves off it by what would sink into the wall.
export function stand(i) {
  const [w, d] = L.dims(i.t, i.rot || 0), [x, z] = mid(i), b = box(i.t), r = i.rot || 0, reach = [[-b.min.x, b.max.x, -b.min.z, b.max.z], [-b.min.z, b.max.z, b.max.x, -b.min.x], [b.max.x, -b.min.x, b.max.z, -b.min.z], [b.max.z, -b.min.z, -b.min.x, b.max.x]][r], out = [x, z]; // west east north south
  [[-1, 0, w], [1, 0, w], [0, -1, d], [0, 1, d]].forEach(([dx, dz, l], k) => { let hit = false; for (let a = 0; a < w; a++) for (let c = 0; c < d; c++) { const X = i.x + a, Z = i.z + c; if ((dx ? a === (dx > 0 ? w - 1 : 0) : c === (dz > 0 ? d - 1 : 0)) && L.isFloor(i.f, X + dx, Z + dz) && L.hasWall(i.f, X, Z, dx, dz)) hit = true; } const over = reach[k] - (l / 2 - T / 2 - .012); if (hit && over > 0) out[dx ? 0 : 1] -= (dx || dz) * Math.min(over, .16); });
  return out;
}
// Everything that stands or hangs in the open storey. Returns the ones with moving parts.
function things(b, f, y, on) {
  const list = [];
  for (const i of L.s.items) if (i.f === f && i.id !== lifted && mine(i.x, i.z)) { const [x, z] = stand(i), rot = (i.rot || 0) * TURN, B = box(i.t), w = B.max.x - B.min.x, d = B.max.z - B.min.z, r = Math.min(.8, Math.hypot(w, d) / 2), c = Math.cos(rot), s = Math.sin(rot), u = (B.min.x + B.max.x) / 2, v = (B.min.z + B.max.z) / 2; b.piece(`o${i.id}:${i.x},${i.z},${i.rot || 0},${x.toFixed(2)},${z.toFixed(2)}`, x, y + TOP + .01, z, DROP, .1).who(i.id, rot, r).geo(model(i.t, null, i.id), at(x, y + TOP + .01, z, rot)); b.shade.under(x + u * c + v * s, y + TOP + .012, z - u * s + v * c, w, d, rot, ITEMS[i.t].flat ? .4 : 1, .24, isRound(model(i.t))); list.push({ id: i.id, key: i.t, m: at(x, y + TOP + .01, z, rot).clone(), drop: true }); }
  for (const w of L.s.wall) if (w.f === f && w.id !== lifted && hangs(w) && !L.wallPieces(w).some(p => opened.has(f + wallKey(p.x, p.z, p.dx, p.dz)))) {
    const inner = L.isFloor(f, w.x + w.dx, w.z + w.dz), key = `g${w.id}:${w.x},${w.z},${w.dx},${w.dz}`, c = L.wallMiddle(w);
    if (low(w)) { b.piece(key, c.x, y, c.z, PUFF).who(w.id).low(); slice(b, { x: w.x, z: w.z, dx: w.dx, dz: w.dz, y }, w.dx ? Math.max(SIDE, on.get(wallKey(w.x, w.z, w.dx, w.dz))?.high || 0) : FRONT); continue; }
    const m = onWall(w, y, inner, inner ? IN : FRONT); b.piece(key, c.x, y + .5, c.z, PUFF).who(w.id).geo(model(w.t), m); list.push({ id: w.id, key: w.t, m });
  }
  return list;
}
function cut(b, f) {
  const y = f * FH, W0 = L.s.floors[f].walls, doors = doorsOf(f), dk = new Set(doors.map(d => wallKey(d.x, d.z, d.dx, d.dz))), on = onWalls(f), outside = new Set();
  floorTiles(b, f, y);
  const { pieces, posts } = around(f, e => dk.has(e.k) ? 'door' : !W0[e.k] ? null : e.dz < 0 ? BACK : Math.max(e.dx ? SIDE : FRONT, on.get(e.k)?.high || 0));
  for (const e of pieces) { const v = on.get(e.k), n = [e.dx, e.dz], In = [-e.dx, -e.dz]; e.q.forEach(q => outside.add(q.join())); b.piece('w' + e.k + (e.dz < 0 && v?.t || '') + e.h, e.x + .5 + e.dx / 2, y - .1, e.z + .5 + e.dz / 2, RISE); wall(b, e.a, e.b, n, y - .12, y + e.h, { ...PAINT, hole: e.dz < 0 ? holeOf(v, y, e.mid) : null }); b.shade.along(e.q[0], e.q[1], In, y + TOP + .016, .34, .8); if (!f) b.shade.along(...e.q.map(q => [q[0] + n[0] * (W + .15), q[1] + n[1] * (W + .15)]), n, .02, .4, .8); }
  for (const p of posts) { b.piece('p' + p.x.toFixed(1) + ',' + p.z.toFixed(1) + p.h.toFixed(1), p.x, y - .1, p.z, RISE, .1); post(b, p.x, p.z, y - .12, y + p.h, { ...PAINT, out: C.cap }); }
  for (const d of doors) entrance(b, d, y, true);
  roomWalls(b, f, y, on, outside); for (const st of flights(f)) stairs(b, st, y, f === 0 || leads(st));
  return things(b, f, y, on);
}
const faceTo = (dx, dz) => Math.atan2(dx, dz);
// A window seen from outside only: without what is behind the glass (its front looks into the room), two thirds less to draw.
let paned = null; const pane = () => {
  if (paned) return paned; const g = paned = model('window').clone(), P = g.attributes.position, I = g.index, keep = [], v = [0, 1, 2].map(() => new THREE.Vector3()), a = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < I.count; i += 3) { v.forEach((e, k) => e.fromBufferAttribute(P, I.getX(i + k))); const n = a.subVectors(v[1], v[0]).cross(c.subVectors(v[2], v[0])).normalize(); if (n.z < .05 && n.y > -.6 && (v[0].z + v[1].z + v[2].z) / 3 < .08) keep.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); }
  const ids = [...new Set(keep)], at = new Map(ids.map((e, i) => [e, i])); for (const k in g.attributes) { const A = g.attributes[k]; g.setAttribute(k, new THREE.Float32BufferAttribute(ids.flatMap(e => Array.from({ length: A.itemSize }, (_, j) => A.getComponent(e, j))), A.itemSize)); } g.setIndex(keep.map(e => at.get(e))); return g;
};
// The outside of a whole storey, as high as it is.
function shell(b, f) {
  const y = f * FH, W0 = L.s.floors[f].walls, doors = doorsOf(f), dk = new Set(doors.map(d => wallKey(d.x, d.z, d.dx, d.dz))), on = onWalls(f), whole = { ...PAINT, flat: true };
  slab(b, f, y); const { pieces, posts } = around(f, e => W0[e.k] || dk.has(e.k) ? FH : null);
  for (const e of pieces) { const door = dk.has(e.k), n = [e.dx, e.dz], q = [e.a, e.b].map(p => [p[0] + n[0] * W / 2, p[1] + n[1] * W / 2]); b.piece('w' + e.k + (on.get(e.k)?.t || ''), e.x + .5 + e.dx / 2, y - .1, e.z + .5 + e.dz / 2, RISE); wall(b, e.a, e.b, n, y - .1, y + FH, { ...whole, hole: door ? { w: .98, y0: y, y1: y + 1.66, r: .49, door: true, at: e.mid } : holeOf(on.get(e.k), y, e.mid) });
    bead(b, q[0], q[1], n, y + FH - .32, .16, .07, C.white); if (!door) bead(b, q[0], q[1], n, y - .04, f ? .12 : .3, .06, f ? C.white : C.plinth); if (!f) b.shade.along(...q.map(p => [p[0] + n[0] * .1, p[1] + n[1] * .1]), n, .02, .5, .9); }
  // the camera always looks north: nobody sees what hangs outside on a north wall
  for (const w of L.s.wall) if (w.f === f && w.id !== lifted && hangs(w) && THINGS[w.t].outer && !inside(w) && w.dz >= 0) { const c = L.wallMiddle(w); b.piece('g' + w.id, c.x, y + 1, c.z, PUFF).low().who(w.id).geo(w.t === 'window' ? pane() : model(w.t), onWall(w, y, false, 9)); }
  for (const p of posts) { b.piece('p' + p.x.toFixed(1) + ',' + p.z.toFixed(1), p.x, y, p.z, RISE); post(b, p.x, p.z, y - .1, y + FH - .02, { ...whole, out: C.white }, T / 2 + .07); if (p.round && (p.dz < 0 || (p.v[0] + p.v[1]) % 2)) b.geo(model('school:pipe'), at(p.x - p.dx * .34, y, p.z + p.dz * (T / 2 + .01), faceTo(0, p.dz))); }
  for (const d of doors) entrance(b, d, y, false);
  for (const st of flights(f)) if (leads(st)) stairs(b, st, y, true);
}
function deck(b, f) {
  const y = (f + 1) * FH, open = (x, z) => L.isFloor(f, x, z) && !L.isFloor(f + 1, x, z);
  for (const k of tilesOf(f)) { const [x, z] = split(k); if (!open(x, z)) continue; b.piece('k' + k, x + .5, y, z + .5, TILE); tile(b, x, z, y, shade(C.deck, (x + z) % 2 ? 1 : .965)); }
  const { pieces, posts } = around(f, e => open(e.x, e.z) ? .17 : null); for (const e of pieces) { b.piece('d' + e.k, e.x + .5, y, e.z + .5, TILE); wall(b, e.a, e.b, [e.dx, e.dz], y - .1, y + .17, { out: C.white, ins: C.white, cap: C.cap }); }
  for (const p of posts) { b.piece('e' + p.x.toFixed(1) + ',' + p.z.toFixed(1), p.x, y, p.z, TILE); post(b, p.x, p.z, y - .1, y + .17, { out: C.white, cap: C.cap }); }
}
export const SLOPE = .5, CAP = 7; const TIPPED = new THREE.Matrix4().makeRotationX(-.3), EAVE = .42, ROW = .92, LIFT = .2, TILT = new THREE.Matrix4(), LEAN = new THREE.Matrix4().makeRotationX(Math.atan(SLOPE));
// Fat rows of tiles. d: how far in from the eaves. Every row begins with a round nose and grows thin towards the next one.
const NOSE = [[0, 0, 1], [.03, LIFT * .55, .9], [.09, LIFT * .88, .6], [.18, LIFT, 0], [1, 0, 0]].map(([t, h, n]) => [t * ROW, h, n]); // [d in the row, height, how much it looks down the slope]
// The lower edge of every row is made of round scales, BROAD wide, half a scale further in every second row. swell: how far the edge draws back at u; corners: where a scale is cut into flat strips.
const BROAD = .8, DEEP = .3, ARC = 6, swell = (u, row) => { const t = ((u / BROAD + (row & 1) / 2) % 1 + 1) % 1 * 2 - 1; return DEEP * (1 - Math.sqrt(Math.max(0, 1 - t * t))); };
const corners = (lo, hi, row) => { const out = [lo], o = (row & 1) / 2, n = Math.floor(lo / BROAD + o) - 1; for (let i = n; (i - o) * BROAD < hi; i++) for (let j = 0; j < ARC; j++) { const u = (i - o + .5 - Math.cos(j / ARC * Math.PI) / 2) * BROAD; if (u > lo + 1e-3 && u < hi - 1e-3) out.push(u); } out.push(hi); return out; };
const MOSS = col(LOOK.lawn[0]), CAPS = shade(C.tile, .86), TILES = [shade(C.tile, 1.03), shade(C.tile, .93)], FOLD = TILES.map(c => shade(c, .78));
function roof(b, f, cap, B) { // B: the building it covers
  const y = (f + 1) * FH + .1, F = (x, z) => L.isFloor(f, x, z), open = (x, z) => F(x, z) && !L.isFloor(f + 1, x, z), R = Math.ceil(cap) + 1, memo = new Map(), look = B.main || f < B.height - 1 ? null : lookOf(B, f), A = look?.saddle;
  const dist = (px, pz) => { if (A) return Math.max(0, A.x ? Math.min(pz - A.z0, A.z1 - pz) : Math.min(px - A.x0, A.x1 - px)); const id = px * 1000 + pz; if (memo.has(id)) return memo.get(id); let d = cap; for (let z = Math.floor(pz) - R; z <= pz + R; z++) for (let x = Math.floor(px) - R; x <= px + R; x++) if (!F(x, z)) d = Math.min(d, Math.max(x - px, px - x - 1, z - pz, pz - z - 1, 0)); memo.set(id, d); return d; };
  // [x, z, d]: at the eaves the roof goes on over the wall
  const vert = (px, pz) => { const d = dist(px, pz); if (A) { const o = (v, a, e) => v <= a ? -EAVE : v >= e ? EAVE : 0; return [px + o(px, A.x0, A.x1), pz + o(pz, A.z0, A.z1), d > 0 ? d : -EAVE]; } if (d > 0) return [px, pz, d];
    let ox = 0, oz = 0; for (const [a, c] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) if (F(Math.floor(px + a), Math.floor(pz + c))) { ox -= a; oz -= c; }
    return [px + Math.sign(Math.round(ox * 8)) * EAVE, pz + Math.sign(Math.round(oz * 8)) * EAVE, -EAVE]; };
  // cuts a triangle into scales and lifts them
  const half = (P, w, up) => { const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = w(p) * up, c = w(q) * up; if (a >= 0) out.push(p); if (a >= 0 !== c >= 0 && Math.abs(a - c) > 1e-9) { const t = a / (a - c); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); } } return out; };
  const slate = (A, B, D) => { const det = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]); if (Math.abs(det) < 1e-6) return; const gx = ((B[2] - A[2]) * (D[1] - A[1]) - (D[2] - A[2]) * (B[1] - A[1])) / det, gz = ((D[2] - A[2]) * (B[0] - A[0]) - (B[2] - A[2]) * (D[0] - A[0])) / det, lo = Math.min(A[2], B[2], D[2]) + EAVE, hi = Math.max(A[2], B[2], D[2]) + EAVE, g = Math.hypot(gx, gz);
    const fan = (P, lift, norm, tint) => { if (P.length < 3) return; const i = b.n; for (const p of P) b.vert(p[0], y + p[2] * SLOPE + lift(p), p[1], ...norm(p), tint(p)); for (let k = 1; k < P.length - 1; k++) det > 0 ? b.idx.push(i, i + k + 1, i + k) : b.idx.push(i, i + k, i + k + 1); };
    if (hi - lo < 1e-4) return fan([A, B, D], () => .06, () => [0, 1, 0], () => MOSS); // where a roof would get too high it is flat and grass grows on it
    const ax = Math.abs(gx) > Math.abs(gz) ? 1 : 0, u = p => p[ax], u0 = Math.min(u(A), u(B), u(D)), u1 = Math.max(u(A), u(B), u(D)), up = l => [-gx * SLOPE * l, 1, -gz * SLOPE * l];
    if (lo < DEEP) fan(half([A, B, D], p => p[2] + EAVE - DEEP - .05, -1), () => -.02, () => up(1), () => FOLD[0]); // seen between the scales at the eaves
    for (let row = Math.max(0, Math.floor((lo - DEEP) / ROW + 1e-4)); row * ROW < hi - 1e-4; row++) { const base = row * ROW - EAVE, cut = corners(u0, u1, row), c = TILES[row & 1], fold = FOLD[row & 1];
      for (let s = 0; s < cut.length - 1; s++) { const a = cut[s], e = cut[s + 1], w0 = swell(a + 1e-5, row), w1 = swell(e - 1e-5, row), k = (w1 - w0) / (e - a), d = p => p[2] - base - w0 - (u(p) - a) * k, strip = half(half([A, B, D], p => u(p) - a, 1), p => u(p) - e, -1), v0 = swell(a + 1e-5, row + 1), v1 = swell(e - 1e-5, row + 1), end = p => p[2] - base - ROW - v0 - (u(p) - a) * (v1 - v0) / (e - a) - .02; if (strip.length < 3) continue;
        const kk = v => { const t = Math.max(-1.6, Math.min(1.6, k * v)); return t; };
        for (let j = 0; j < 4; j++) { const [d0, h0, n0] = NOSE[j], [d1, h1, n1] = NOSE[j + 1], last = j === 3; const P = half(half(strip, p => d(p) - d0, 1), last ? end : p => d(p) - d1, -1), T = p => Math.max(0, Math.min(1, (d(p) - d0) / (d1 - d0)));
          fan(P, p => h0 + (h1 - h0) * T(p), p => { const t = T(p), n = n0 + (n1 - n0) * t, down = (SLOPE - .08) * (1 - n) + n * 1.6, q = kk(n), nx = -gx * down + (ax ? 0 : q * n), nz = -gz * down + (ax ? q * n : 0), l = Math.hypot(nx, 1, nz); return [nx / l, 1 / l, nz / l]; }, p => j === 0 && T(p) < .5 || last && T(p) > .9 ? fold : c); } } } };
  let best = null; const m = middle(f), gate = B.main && B.doors[0] ? L.s.doors[0].x : 1e3, creases = [], plain = [], key0 = `roof${f}:${B.x},${B.z},${B.w},${B.h}`, grow = (k, late = .3) => b.piece(key0 + k, B.x + B.w / 2, y, B.z + B.h / 2, PUFF, late); grow('').low(); // a roof that is new grows when its walls stand
  const lie = (key, x, z, turn = 0) => b.geo(model(key), TILT.copy(at(x, y + dist(x, z) * SLOPE + .07, z, turn)).multiply(LEAN)); // on a slope that falls to the south, turned
  for (const k of tilesOf(f)) { const [cx, cz] = split(k); if (!open(cx, cz)) continue;
    for (const [hx, hz] of [[0, 0], [.5, 0], [0, .5], [.5, .5]]) {
      const x = cx + hx, z = cz + hz, p = [vert(x, z), vert(x + .5, z), vert(x + .5, z + .5), vert(x, z + .5)]; plain.push(p); const main = Math.abs(p[0][2] - p[2][2]) >= Math.abs(p[1][2] - p[3][2]); if (main) { slate(p[0], p[3], p[2]); slate(p[0], p[2], p[1]); } else { slate(p[0], p[3], p[1]); slate(p[1], p[3], p[2]); }
      if (p[1][2] + p[3][2] < p[0][2] + p[2][2] - .4 && Math.abs(p[0][2] - p[2][2]) > .1) creases.push([p[0], p[2]]); else if (p[0][2] + p[2][2] < p[1][2] + p[3][2] - .4 && Math.abs(p[1][2] - p[3][2]) > .1) creases.push([p[1], p[3]]); // hips: they climb, a valley between two wings does not
      const top = (a, c, s, t) => { const v = (a[2] + c[2]) / 2; if (dist(s[0], s[1]) < v - .2 && dist(t[0], t[1]) < v - .2) creases.push([a, c]); else if (v > cap - .01 && Math.min(dist(s[0], s[1]), dist(t[0], t[1])) < v - .2) creases.push([a, c]); }; top(p[0], p[1], [x + .25, z - .5], [x + .25, z + .5]); top(p[0], p[3], [x - .5, z + .25], [x + .5, z + .25]); // the ridge
    }
  }
  b.now.b = b.n; grow('s').only(); for (const p of plain) face(b, p.map(v => [v[0], y + v[2] * SLOPE + .05, v[1]]), [UP, UP, UP, UP], [MOSS]); // from far away the plain slopes throw the shadow, not every tile
  b.now.b = b.n; grow('x');
  for (const k of tilesOf(f)) { const [cx, cz] = split(k); if (!open(cx, cz)) continue;
    for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!F(cx + dx, cz + dz) && !(A && (A.x ? dx : dz))) { // a fat white board under the eaves
      const [u, v] = ends({ x: cx, z: cz, dx, dz }), side = q => F(cx + (dz ? q : 0), cz + (dx ? q : 0)) ? 0 : EAVE, yy = y - EAVE * SLOPE, E = EAVE - .06, a = dz ? [u[0] - side(-1), u[1] + dz * E] : [u[0] + dx * E, u[1] - side(-1)], c = dz ? [v[0] + side(1), v[1] + dz * E] : [v[0] + dx * E, v[1] + side(1)], n = [dx, dz];
      bar(b, [a[0], yy - .03, a[1]], [c[0], yy - .03, c[1]], .1, C.white, 8); if (dz > 0 && Math.abs(cx - gate) > 1 && Math.abs(cx - gate) < 6) b.geo(model('school:bunting'), at(cx + .5, yy - .1, cz + 1 + E + .1)); const w = o => [[u[0] + dx * o, yy - .04, u[1] + dz * o], [v[0] + dx * o, yy - .04, v[1] + dz * o]], [p0, p1] = w(W / 2), [q0, q1] = w(E); face(b, [p0, p1, q1, q0], [[0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0]], [col(shade(C.white, .82))]); }
    const X = cx + .5, Z = cz + .5, d = dist(X, Z); if (dist(cx, cz) + dist(cx + 1, cz + 1) + dist(cx + 1, cz) > cap * 3 - .01) for (const q of [0, 1]) { const h = Math.abs(Math.sin(cx * 12.9 + cz * 78.2 + q * 5) * 437.5) % 1; if (h > .45) b.geo(TUFT2, at(cx + .2 + h * .6, y + d * SLOPE + .05, cz + .2 + (h * 7 % 1) * .6, h * 6, .8 + h * .4), col(LOOK.tuft[q])); } const south = dist(X, cz + 1) < dist(X, cz) - .9, side = cx - Math.floor(m.x);
    if (south && (!look || look.big) && dist(cx, cz + 1) > .9 && d > 1 && d < 4) { if (side > 2 && side < 8 && dist(cx + 1, cz + .5) >= d) { lie('school:solar', cx + .5, cz + .28); lie('school:solar', cx + .5, cz + .86); } else if (side < -2 && d > 1 && d < 2 && !((side - 1) % 4)) sprout(b, 'school:dormer', X, y + d * SLOPE + .22, Z, 0, -.22, 1.2, .83, .8, .3); }
    if (!look && !(side % 5) && side && d > 2.4 && d < 3.5 && (south && side < 0)) b.geo(model('school:vent'), at(X, y + d * SLOPE, Z));
    if (!best || d > best.d + .01 || d > best.d - .01 && Math.abs(cx - m.x) < Math.abs(best.x - m.x)) best = { d, x: cx, z: cz };
  }
  // creases that go on in the same direction become one fat round bar
  const key = p => p[0].toFixed(2) + ',' + p[1].toFixed(2), from = new Map(creases.map(c => [key(c[0]) + dirOf(c), c])), used = new Set();
  function dirOf([a, c]) { return '|' + Math.sign(+(c[0] - a[0]).toFixed(2)) + Math.sign(+(c[1] - a[1]).toFixed(2)) + Math.sign(+(c[2] - a[2]).toFixed(2)); }
  const into = new Set(creases.map(c => key(c[1]) + dirOf(c))); for (const c of creases) { const D = dirOf(c), id = key(c[0]) + D; if (used.has(id) || into.has(id)) continue; let e = c; used.add(id); for (let q; (q = from.get(key(e[1]) + D)) && !used.has(key(e[1]) + D);) { used.add(key(e[1]) + D); e = q; } const P = p => [p[0], y + p[2] * SLOPE + .1, p[1]]; bar(b, P(c[0]), P(e[1]), .23, CAPS, 10); }
  if (look) adorn(b, B, f, y, look, dist, best, lie); else if (best?.d > 2) { const x = best.x - 4, z = best.z; if (open(x, z) && dist(x + .5, z + .5) > 1.4) b.geo(model('school:chimney'), at(x + .5, y + dist(x + .5, z + .5) * SLOPE, z + .5)); }
  if (best) Object.assign(best, { y: y + best.d * SLOPE, facing: d => !A || !!(A.x ? d.dz : d.dx) }); return best; // facing: does the roof fall towards this door, or is there a gable
}
// The camera looks down to the north: a triangle that looks north or down is seen by nobody.
const unseen = (p, t) => { const [a, c, d] = t.map(i => new THREE.Vector3().fromBufferAttribute(p, i)), n = c.sub(a).cross(d.sub(a)).normalize(); return n.z < -.05 && n.y < .5 || n.y < -.3; };
// The other buildings have no tower. What they have on the roof, and how it is made, follows from where they stand: ten houses are a village, not ten copies.
const bare = []; const porch2 = south => { if (bare[south]) return bare[south]; const g = model('school:porch').clone(), p = g.attributes.position, idx = [], on = i => Math.abs(p.getX(i)) < .95 && p.getZ(i) > 1.66 && p.getY(i) > 1.66 && p.getY(i) < 2.3; for (let k = 0; k < g.index.count; k += 3) { const t = [0, 1, 2].map(q => g.index.getX(k + q)); if (!t.every(on) && !(south && unseen(p, t))) idx.push(...t); } g.setIndex(idx); return bare[south] = g; }; // without the name: SKOLA stands on the main one
function lookOf(B, f) {
  const c = tilesOf(f).map(split), xs = c.map(q => q[0]), zs = c.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, z0 = Math.min(...zs), z1 = Math.max(...zs) + 1, w = x1 - x0, h = z1 - z0, n = Math.floor(seed(B.x * 3 + B.w, B.z * 5 + B.h) * 997);
  const box = c.length === w * h && Math.min(w, h) <= 8, along = w === h ? n % 2 : w > h; // a plain house may have a saddle roof with two gables, its ridge along the longer side
  return { n, w, h, big: w * h > 60, saddle: box && n % 5 > 1 ? { x: along, x0, x1, z0, z1 } : null };
}
function adorn(b, B, f, y, look, dist, best, lie) {
  const { n, saddle: A } = look, pick = (n >> 3) % 4, on = (x, z) => y + dist(x, z) * SLOPE; if (!best) return;
  if (A) for (const s of [-1, 1]) { // the gables: a wall with a round window, and a fat board along the edge of the roof
    const n = A.x ? [s, 0] : [0, s], e = A.x ? (s > 0 ? A.x1 : A.x0) : s > 0 ? A.z1 : A.z0, [p, q] = A.x ? [A.z0, A.z1] : [A.x0, A.x1], m = (p + q) / 2, H = (q - p) / 2 * SLOPE, P = (o, u, v) => A.x ? [e + s * o, v, u] : [u, v, e + s * o], up = y + H + .06, c = col(C.out);
    const T = [P(W, p - W, y - .16), P(W, q + W, y - .16), P(W, q + W, y - W * SLOPE + .02), P(W, m, up - .08), P(W, p - W, y - W * SLOPE + .02)], N = [n[0], 0, n[1]], flip = A.x ? s > 0 : s < 0; face(b, flip ? [T[4], T[3], T[1], T[0]] : [T[0], T[1], T[3], T[4]], [N, N, N, N], [c]); face(b, flip ? [T[3], T[2], T[1], T[1]] : [T[1], T[1], T[2], T[3]], [N, N, N, N], [c]);
    for (const [a, g] of [[p, -1], [q, 1]]) bar(b, P(EAVE, a + g * EAVE, y - EAVE * SLOPE), P(EAVE, m, up), .13, C.white, 9);
    if (H > .9 && !(!f && B.doors.some(d => (A.x ? d.dx : d.dz) === s && Math.abs((A.x ? d.z : d.x) + .5 - m) < 2.3))) { const [x, v, z] = P(W + .02, m, y + H * .42), ry = Math.atan2(n[0], n[1]), M = at(x, v, z, ry, Math.min(1, H * .62)).clone(); b.geo(keep('eye', () => new THREE.TorusGeometry(.3, .075, 8, 20)), M, col(C.white)); b.geo(keep('eyeglass', () => new THREE.CircleGeometry(.3, 20)), M, col(C.glass)); const X = A.x ? [0, 0, 1] : [1, 0, 0], r = .28 * Math.min(1, H * .62); bar(b, [x - X[0] * r, v, z - X[2] * r], [x + X[0] * r, v, z + X[2] * r], .03, C.white, 6); bar(b, [x, v - r, z], [x, v + r, z], .03, C.white, 6); }
  }
  const S = Math.min(look.w, look.h), k = n >> 5 & 1 ? 1 : -1, X = best.x + .5, Z = best.z + .5, ew = A ? A.x : look.w >= look.h; if (S < 4) return; // a very small house: the roof alone is enough
  if (pick < 2) { const x = ew ? X + k * Math.min(2, look.w / 2 - 1.6) : X + .7 * k, z = ew ? Z - .7 : Z - Math.min(1.5, look.h / 2 - 1.8); if (L.isFloor(f, Math.floor(x), Math.floor(z)) && dist(x, z) > .6) b.geo(model('school:chimney'), at(x, on(x, z) - .25, z, 0, .85)); }
  else if (pick === 2) { const z = Z + dist(X, Z) - 1; if (ew) for (const q of look.w > 6 ? [-1.5, 1.5] : [k * .6]) if (Math.abs(dist(X + q, z) - 1) < .1) lie('school:skylight', X + q, z); }
}
const middle = f => { const k = tilesOf(f).map(split); return { x: k.reduce((a, c) => a + c[0], 0) / k.length + .5 }; };
// A small roof that grows out of the big one. The big one is at height h over the model's z = 0; ridge, k: height and fall of the small one, x: half its width. Cut along the big roof, a round valley covers the seam.
const sprouts = new Map(); function sprout(b, key, x0, y0, z0, turn, h, ridge, k, x, front) {
  let g = sprouts.get(key); if (!g) sprouts.set(key, g = above(model(key), h + LIFT + .07, -SLOPE)); b.geo(g, at(x0, y0, z0, turn)); const c = Math.cos(turn), s = Math.sin(turn), H = h + LIFT + .03, P = (u, v, w) => [x0 + u * c + w * s, y0 + v, z0 - u * s + w * c];
  const w1 = Math.min(front, (H - ridge + k * x) / SLOPE), u1 = (ridge - H + SLOPE * w1) / k, top = (H - ridge) / SLOPE; for (const q of [-1, 1]) bar(b, P(0, ridge + .07, top), P(q * u1, H - SLOPE * w1 + .07, w1), .19, CAPS, 10);
}
function turret(b, p) { // a bell and a flag: a school is seen from far away
  const x = p.x + .5, z = p.z + .5, y = p.y - .1; b.piece(`turret${x},${z}`, x, y, z, PUFF, .5).geo(model('school:belltower'), at(x, y, z)); const Y = y + 2.9, m = TILT.copy(at(x, y + .76, z + .84, 0, 1.3)).multiply(TIPPED).clone(); b.geo(model('school:clock'), m);
  bar(b, [x, Y, z], [x, Y + 1.7, z], .045, P.white); knob(b, .08, .08, .14, x, Y + 1.7, z, C.knob, { r: .06, seg: 10 }); const fx = x + .05, fy = Y + .95; b.box(fx, fy, z - .02, fx + 1.05, fy + .65, z + .02, P.flagBlue); b.box(fx + .3, fy, z - .026, fx + .43, fy + .65, z + .026, P.flagYellow); b.box(fx, fy + .26, z - .026, fx + 1.05, fy + .39, z + .026, P.flagYellow); return m;
}
// A gable over the entrance, with the school clock in it. Returns the clock's place.
function gable(b, f, d) {
  const { x, z, dx, dz } = d, along = q => [x + (dz ? q : 0), z + (dx ? q : 0)]; for (const q of [-2, -1, 0, 1, 2]) { const [a, c] = along(q); if (!L.isFloor(f, a, c) || L.isFloor(f, a + dx, c + dz)) return null; }
  const X = x + .5 + dx * W / 2, Z = z + .5 + dz * W / 2, y = (f + 1) * FH, r = faceTo(dx, dz), out = q => [X + dx * q, Z + dz * q]; b.piece(`gable${X},${Z}`, X, y, Z, PUFF, .5);
  if (!f) { sprout(b, 'school:porchroof', X, 0, Z, r, FH + .1 - SLOPE * W / 2, 3.12, .586, 1.6, EAVE + .1); return true; } // the roof of the porch runs up into the big one
  sprout(b, 'school:gable', X, y - .12, Z, r, .22 - SLOPE * W / 2, 2.06, .765, 2, EAVE + .1); const [a, c] = out(EAVE + .07), m = at(a, y + .72, c, r, 1.15); b.geo(model('school:clock'), m); return m.clone();
}

var opened = new Set(); // edges of walls that a growing room would lose, not drawn while the child draws it
var held = null; // what the hand holds against a wall: the wall already stands as it will when the thing is there
var lifted = null; // the thing in the child's hand is not drawn at its old place
const ease = t => 1 - (1 - t) ** 3, back = t => { t -= 1; return 1 + t * t * (2.2 * t + 1.2); };
export function createBuilding(scene) {
  const floors = [0, 1, 2, 3, 4].map(f => ({ f, cut: slot(popMat), shell: slot(), deck: slot() })), tops = [1, 2, 3, 4, 5].map(() => slot()); let view = 0; // tops[h - 1]: the roofs of the buildings with h storeys
  function slot(mat = popOutMat) { const l = new Layer(scene, mat); l.movers = new Movers(l.group); l.shown = 0; l.want = false; l.ver = -1; l.group.visible = false; l.signs = new THREE.Group(); l.group.add(l.signs); return l; }
  fontReady?.then(ok => { if (ok) for (const o of floors) o.cut.signSig = o.shell.signSig = null; });
  const finished = (f, B) => B.height > f && L.wallsDone(f, B);
  // Which parts can be seen from here, and of which buildings: layer -> null (all that are so high) or a set of numbers.
  // A building with the storey in view is open there; a lower one stands as it does in the view of the whole school: closed and with its roof on, or open where its walls are not finished.
  let need = new Map(), asked = null, askedOf = null;
  function wanted() {
    const key = L.version + ':' + view, all = L.buildings(); if (asked === key && askedOf === L.s) return need; asked = key; askedOf = L.s; need = new Map();
    const put = (l, B) => { if (!need.has(l)) need.set(l, new Set()); if (B) need.get(l).add(B.n); }, main = view === 'out' ? 0 : view; if (L.s.floors[main] && (view !== 'out' || !all.length)) put(floors[main].cut);
    for (const B of all) { const open = view !== 'out' && B.height > view; if (!open && finished(0, B)) put(tops[B.height - 1], B);
      for (let f = 0; f < B.height; f++) { const o = floors[f]; if (open) { if (f === view) put(o.cut, B); else if (f < view) { put(o.shell, B); put(o.deck, B); } } else if (finished(f, B)) put(o.shell, B); else { put(o.cut, B); if (f) put(floors[f - 1].deck, B); } } }
    for (const o of floors) for (const l of [o.cut, o.shell, o.deck]) if (need.get(l)?.size === all.filter(B => B.height > o.f).length) need.set(l, null); return need;
  }
  // Every building is a part of its own: what did not change is taken as it is. sigs: what each of them is made of.
  function make(l, kind, f, houses, sigs) {
    const old = l.parts || new Map(), one = L.buildings().length === 1; l.parts = new Map();
    houses.forEach((B, i) => { const k = sigs[i]; let e = old.get(k); if (!e) { const b = new Batch(); b.shade = new Shade(); only = one ? null : new Set([B.n]); const list = (kind === 'top' ? cover(b, B) : { cut, shell, deck }[kind](b, f)) || []; e = { part: freeze(b), list }; only = null; } l.parts.set(k, e); });
    const all = [...l.parts.values()], b = join(all.map(e => e.part)); b.list = all.flatMap(e => e.list); return b;
  }
  function cover(b, B) { // the roofs of one building
    let best = null; const last = B.height - 1, list = []; for (let i = 0; i <= last; i++) if (finished(i, B) && (i === last || finished(i + 1, B))) { const r = roof(b, i, i === last ? CAP : 3, B); if (i === last) best = r; }
    if (B.main && best?.d > 1) { const T0 = turret(b, best); let m = null; for (let i = last; i >= 0 && !m && B.doors.length; i--) m = gable(b, i, L.s.doors[0]); const own = k => b.pieces.find(p => p.key.startsWith(k)).key; list.push({ id: 'clock', key: 'school:clock', m: T0, on: own('turret') }); if (m?.isMatrix4) list.push({ id: 'clock2', key: 'school:clock', m, on: own('gable') }); }
    else if (!B.main && !last && B.doors[0] && best?.facing(B.doors[0])) gable(b, 0, B.doors[0]); return list;
  }
  // a building as long as it stands on the same cells
  const named = which => which && L.buildings().filter(B => which.has(B.n)).map(B => [B.x, B.z, B.w, B.h, B.cells.length].join());
  // what a building is made of in a part; nothing is made again while this stays the same
  function sign(kind, f, B) {
    const s = L.s, on = i => (s.floors[i] ? B.cells.filter(c => s.floors[i].cells[c.join()]) : []).join(' '), many = L.buildings().length > 1; if (kind === 'top') return JSON.stringify([B.main, B.doors, s.floors.slice(0, B.height).map((_, i) => [finished(i, B), on(i)])]);
    only = many ? new Set([B.n]) : null; const W = s.floors[f].walls, edge = rim(f), r = JSON.stringify([B.main, on(f), on(f + 1), edge.map(e => [e.k, W[e.k] ? 1 : 0, f ? 0 : L.s.paths[(e.x + e.dx) + ',' + (e.z + e.dz)] || L.thingAt(0, e.x + e.dx, e.z + e.dz) ? 1 : 0]), s.rooms.filter(r => r.type === 'stairs' && r.f <= f + 1 && r.f >= f && mine(r.x, r.z)).map(r => [r.f, r.x, r.z]), f ? 0 : B.doors, s.wall.filter(w => w.f === f && w.id !== lifted && hangs(w)), kind === 'cut' ? [held?.f === f && mine(held.x, held.z) ? wallSig(f) : 0, [...opened], s.rooms.filter(r => r.f === f && roomIn(r)), s.items.filter(i => i.f === f && i.id !== lifted && mine(i.x, i.z))] : 0]); only = null; return r;
  }
  // what the held thing changes in the walls: mostly nothing, then nothing is built anew
  const wallSig = f => { if (held?.f !== f) return 0; const a = onWalls(f, null), r = []; for (const [k, v] of onWalls(f)) { const o = a.get(k); if (v.high > Math.max(SIDE, o?.high || 0) || v.high > Math.max(IN, o?.high || 0) || v.t !== (o?.t ?? null)) r.push(k, v.high, v.t); } return r.length ? r : 0; };
  const south = f => [...L.s.wall, ...held?.dz > 0 && !held.bad ? [held] : []].filter(w => w.f === f && w.dz > 0 && w.id !== lifted);
  const boards = f => L.s.items.filter(i => i.f === f && i.id !== lifted && ITEMS[i.t].hang && !i.rot); // on a north wall
  // rooms with a window to the south that stands whole on an inner wall: the cell north of it
  const panes = f => L.s.wall.filter(w => w.f === f && w.id !== lifted && w.t === 'window' && w.dz && inside(w)).map(w => w.x + ',' + (w.dz > 0 ? w.z : w.z - 1));
  const signSig = f => JSON.stringify([panes(f), boards(f).map(i => [i.t, i.x, i.z]), L.s.rooms.filter(r => r.f === f).map(r => [r.id, r.cells, r.door, L.classOf(r) && L.className(L.classOf(r))]), f ? 0 : L.s.doors, south(f).map(w => [w.t, w.x, w.z])]);
  function signs(l, kind, f, which) {
    const k = kind + signSig(f) + (which ? named(which) : ''); only = which; if (l.signSig === k) return; l.signSig = k; const old = new Map(l.signs.children.map(m => [m.name, m.userData.born])); l.signs.clear(); const y = f * FH;
    // Hangs on the wall whose face is at z, its upper edge at high. x: where it begins, dir: to which side it goes from there (0 = both). wide, tall: the room it has
    const add = (name, text, h, x, dir, high, z, wide, tall, ...c) => { const m = plaque(text, h * .92, ...c); m.name = name; m.position.set(x, high, z); m.rotation.x = -.36; const [sx, sy] = m.userData.size; m.userData = { fade: m.userData.fade, born: old.get(name) ?? time.value + .45, sx, x, dir, most: Math.max(.6, Math.min(wide / sx, tall / sy)) }; l.signs.add(m); };
    if (kind === 'cut') for (const r of L.s.rooms) if (r.f === f && r.type !== 'stairs' && roomIn(r)) {
      const c = L.classOf(r), text = c ? L.className(c) : LABEL[r.type]; if (!text) continue; const style = [P.cream, P.dark, c ? P.red : P.wood], h = c ? .56 : .46, name = 'r' + r.id + text;
      // It hangs on a south wall of the room, beside the door, on the side where nobody is hidden by it.
      const runs = [], hung = new Set([...panes(f), ...south(f).filter(w => !THINGS[w.t].through).flatMap(w => L.wallPieces(w).map(p => p.x + ',' + p.z))]);
      // what hangs on the north wall of the next room stands up in front of this one: the sign steps aside
      for (const i of boards(f)) for (let x = i.x; x < i.x + L.dims(i.t, i.rot)[0]; x++) { hung.add(x + ',' + (i.z - 1)); hung.add(x + ',' + (i.z - 2)); }
      for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) { if (!L.inRoom(r, x, z) || L.inRoom(r, x, z + 1)) continue; const kind = !L.isFloor(f, x, z + 1) ? hung.has(x + ',' + z) ? 'hung' : 'out' : L.roomAt(f, x, z + 1) ? 'room' : hung.has(x + ',' + z) ? 'hung' : 'hall', q = runs.at(-1), door = r.door && r.door.dz > 0 && r.door.x === x && r.door.z === z; if (q && !door && !q.door && q.z === z && q.x1 === x && q.kind === kind) q.x1++; else runs.push({ x0: x, x1: x + 1, z, kind, door }); }
      const D = r.door, good = runs.filter(q => (q.kind === 'hall' || q.kind === 'out') && !q.door), near = q => (D ? Math.max(q.x0 - D.x - 1, D.x - q.x1, 0) + Math.abs(q.z - D.z) : 0) - Math.min(4, q.x1 - q.x0) - q.z * .1, q = good.sort((a, c) => near(a) - near(c))[0];
      if (q) { const right = D ? D.x < (q.x0 + q.x1) / 2 : true, out = q.kind === 'out'; add(name, text, h, right ? q.x0 + .2 : q.x1 - .2, right ? 1 : -1, y + (out ? FRONT : IN) - .1, q.z + 1 + (out ? W : T / 2) + .05, q.x1 - q.x0 - .4, out ? .52 : .7, ...style); }
      else { const e = D || { x: runs[0].x0, z: runs[0].z, dx: 0, dz: 1 }; add(name, text, h, e.x + .5 + e.dx * .5, 0, y + 1.72, e.z + .5 + e.dz * .5 + .2, 2, .5, ...style); } // another room begins right there: over the door instead
    }
    if (!f && kind === 'cut') { const d = L.s.doors[0]; if (d && mine(d.x, d.z)) add('skola', 'SKOLA', .6, d.x + .5 + d.dx * .6, 0, 1.98, d.z + .5 + d.dz * .6 + .24, 9, .9, P.flagBlue, P.white, P.flagYellow); } only = null;
  }
  return {
    movers(state, busy) { for (const o of floors) if (o.cut.group.visible) o.cut.movers.update(state, busy); for (const top of tops) if (top.group.visible) top.movers.update(state, busy); },
    get height() { return L.s.floors.length * FH; }, heightAt: (x, z) => (L.buildingAt(Math.floor(x), Math.floor(z))?.height || 1) * FH,
    // the highest thing on a storey, for what flies: the open storey, or the roof of a lower building
    get top() { return view === 'out' ? this.height + CAP * SLOPE : Math.max((view + 1) * FH, ...L.buildings().filter(B => B.height <= view).map(B => B.height * FH + Math.min(CAP, B.w / 2, B.h / 2) * SLOPE)); },
    setView(v) { view = v; },
    lift(id) { lifted = id; },
    hold(w) { held = w; },
    open(keys) { opened = new Set(keys); },
    update(dt, changed, fresh, far = 34, crowd = [], quiet = false) { // quiet: only the walls behind the held thing change, nothing pops
      const big = Math.max(.72, Math.min(1.5, far / 34)); // signs stay readable from far away
      const list = wanted(), each = (l, kind, f) => {
        // another view may show other buildings: they are simply there, nothing pops
        const on = list.has(l), which = list.get(l) ?? null; if (on && (l.ver !== L.version || fresh || changed || l.need !== list)) { const live = l.ver >= 0 && l.shown > 0 || fresh, houses = L.buildings().filter(B => which ? which.has(B.n) : B.height > f), sigs = houses.map(B => sign(kind, f, B)), k = sigs.join('|'), here = l.view === view || fresh; l.need = list; l.view = view; l.ver = L.version; if (fresh || l.plan !== k) { l.plan = k; const b = make(l, kind, f, houses, sigs), pop = live && here && !quiet && (kind !== 'top' || !fresh); l.set(b, pop, kind === 'top'); l.movers.set(b.list, pop, kind === 'top' ? new Map(b.list.map(o => [o.id, { kind: PUFF, born: l.born.get(o.on) }])) : l.fates); } }
        if (on && (kind === 'cut' || kind === 'shell')) signs(l, kind, f, which);
        if (on !== l.want) { l.want = on; if (on && fresh) l.shown = 1; }
        l.shown = Math.max(0, Math.min(1, l.shown + dt * (on ? 2.6 : -6))); l.group.visible = l.shown > 0 && (on || kind === 'cut' && f > (view === 'out' ? 9 : view) || kind === 'top');
        const g = l.group, t = l.shown; g.position.y = 0; g.scale.y = 1;
        if (kind === 'shell') { const q = .35 + .65 * ease(t); g.scale.y = q; g.position.y = f * FH * (1 - q); } else if (kind === 'top') g.position.y = (1 - back(t)) * 5; else g.position.y = (1 - ease(t)) * (kind === 'cut' ? 2.4 : .3);
        for (const m of l.signs.children) { const u = m.userData, k = Math.min(big, u.most) * back(Math.max(0, Math.min(1, (time.value - u.born) / .35))) + 1e-4; m.scale.setScalar(k); m.position.x = u.x + u.dir * u.sx * k / 2;
          // somebody small stands there: the sign lets him be seen
          const over = m.name !== 'skola' && crowd.some(a => !a.hidden && Math.abs(a.y - f * FH) < 1 && Math.abs(a.x - m.position.x) < u.sx * k / 2 + .12 && a.z > m.position.z - .5 && a.z < m.position.z + 1.1); u.clear = (u.clear ?? 1) + ((over ? .42 : 1) - (u.clear ?? 1)) * Math.min(1, dt * 7); m.userData.fade(u.clear); }
      };
      for (const o of floors) { each(o.cut, 'cut', o.f); each(o.shell, 'shell', o.f); each(o.deck, 'deck', o.f); } tops.forEach((l, i) => each(l, 'top', i));
    },
  };
}
