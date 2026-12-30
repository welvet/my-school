// What the tool in the hand would do: green where it works, red where it does not, red over everything that would go.
import * as THREE from 'three';
import * as L from '../logic.js';
import { ITEMS, OUT } from '../data.js';
import { height } from '../ground.js';
import { model, parts, pose, motion, MAT } from './art.js';
import { Batch, at } from './mesh.js';
import { FH, TOP } from './building.js';
import { onWall, TURN } from './hang.js';
const GOOD = '#35d07f', BAD = '#ff4a3d', WHITE = '#ffffff', M = new THREE.Matrix4();
const top = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.max.y; };
export function createHand(scene, up) {
  const group = new THREE.Group(); scene.add(group);
  const paint = o => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), soft = paint(.42), firm = paint(.85);
  const badMat = MAT.clone(); badMat.color?.set('#ff8b80'); badMat.transparent = true; badMat.opacity = .8;
  function show(g, last) {
    for (const m of [...group.children]) { group.remove(m); if (m.userData.own) m.geometry.dispose(); } if (!g) return;
    const { tool, key, plan: p } = g, f = g.f || 0, c = p.ok ? GOOD : BAD, a = new Batch(), b = new Batch();
    // cells: [[x, z]] as one shape with a bright rim
    const area = (cells, c, y = f * FH, h = .05) => { const S = new Set(cells.map(e => e.join())), t = .07; const side = (x, z) => S.has([x, z].join()) ? null : c; for (const [x, z] of cells) { a.box(x, y + .05, z, x + 1, y + .05 + h, z + 1, [side(x + 1, z), side(x - 1, z), c, null, side(x, z + 1), side(x, z - 1)]); for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!S.has([x + dx, z + dz].join())) b.box(dx > 0 ? x + 1 - t : x, y + .06, dz > 0 ? z + 1 - t : z, dx < 0 ? x + t : x + 1, y + .16, dz < 0 ? z + t : z + 1, c); } };
    const rect = (x, z, w, d) => Array.from({ length: w * d }, (_, i) => [x + i % w, z + Math.floor(i / w)]);
    const edge = (e, h, w = .11, col = c, to = b, y = f * FH) => { const x = e.x + .5 + e.dx / 2, z = e.z + .5 + e.dz / 2, l = .5, dx = e.dx ? w : l, dz = e.dz ? w : l; to.box(x - dx, y, z - dz, x + dx, y + h, z + dz, col); };
    const whole = (key, m) => { const mat = p.ok ? MAT : badMat, put = (g, m) => { const o = new THREE.Mesh(g, mat); o.matrixAutoUpdate = false; o.matrix.copy(m); o.castShadow = true; group.add(o); return o; }; put(model(key), m); for (const q of parts(key)) { const o = put(q.geometry, m); pose(o, q, motion(key, 0)?.[q.name]); o.updateMatrix(); o.matrix.premultiply(m); } };
    // everything of a room, a storey or a thing that would go, in red, as high as it is
    const cellsOf = r => Object.keys(r.cells).map(k => k.split(',').map(Number)), thing = it => { const [w, d] = L.dims(it.t, it.rot || 0), y = (it.f || 0) * FH; a.box(it.x, y + .02, it.z, it.x + w, y + Math.max(.3, top(it.t)) + .1, it.z + d, BAD); };
    const hung = w => { for (const e of L.wallPieces(w)) edge(e, 1.75, .13, BAD, a, w.f * FH); };
    const D = ITEMS[key] || OUT[key];
    if (tool === 'floor') { for (const [x, z] of p.list || []) { a.box(x, f * FH + .05, z, x + 1, f * FH + .1, z + 1, c); b.box(x + .06, f * FH + .07, z + .06, x + .94, f * FH + .12, z + .94, c); } }
    else if (tool === 'wall') for (const e of p.list || []) edge(e, 1);
    else if (tool === 'door') { if (p.e) { edge(p.e, 1.5, .16); area([[p.e.x + p.e.dx, p.e.z + p.e.dz]], c); } }
    else if (tool === 'room') { const grow = p.grow && L.s.rooms.find(r => r.id === p.grow); if (p.w) area(grow && p.ok ? [...cellsOf(grow), ...p.list] : rect(p.x, p.z, p.w, p.h), c); }
    else if (tool === 'shrink') { if (p.w && p.r) area(p.list.length ? p.list : rect(p.x, p.z, p.w, p.h), p.ok ? '#ffb02e' : BAD); }
    else if (tool === 'erase') { const x = g.x ?? last.x, z = g.z ?? last.z;
      if (p.gone) { const by = {}; for (const e of p.gone) (by[e.f] ||= []).push([e.x, e.z]); for (const r of p.rooms || []) { const l = by[r.f] ||= [], S = new Set(l.map(e => e.join())); for (const e of cellsOf(r)) if (!S.has(e.join())) l.push(e); } for (const k in by) area(by[k], BAD, k * FH, p.gone.length > 1 || p.rooms?.length ? .7 : .1); (p.things || []).forEach(thing); (p.walls || []).forEach(hung); }
      else if (p.what === 'wall') hung(p.it); else if (p.it) thing(p.it); else if (p.r) area(cellsOf(p.r), BAD, f * FH, .8); else if (p.ok) a.box(x, f * FH + .03, z, x + 1, f * FH + (p.what === 'door' ? 1.6 : .12), z + 1, BAD); }
    else if (key === 'path') area([[p.x, p.z]], c);
    else if (D?.place === 'wall') { if (p.dx != null) { const w = { ...p, t: key }, e = L.wallPieces(w), inner = L.isFloor(f, p.x + p.dx, p.z + p.dz); for (const q of e) { edge(q, 1.75, .09, c, a); edge(q, .1, .13); } whole(key, onWall(w, f * FH + .01, inner, inner ? .76 : .46)); if (!D.through) area(e.map(q => [q.x, q.z]), c); } }
    else if (key && p.x != null) { const [w, d] = L.dims(key, p.rot || 0), x = p.x + w / 2, z = p.z + d / 2; whole(key, M.copy(at(x, (f ? f * FH : height(x, z)) + TOP, z, (p.rot || 0) * TURN)).clone()); area(rect(p.x, p.z, w, d), c); }
    if (!f) for (const k of [a, b]) for (let i = 0; i < k.n; i++) k.pos[i * 3 + 1] += up(k.pos[i * 3], k.pos[i * 3 + 2]);
    for (const [k, mat] of [[a, soft], [b, firm]]) if (k.n) { const m = new THREE.Mesh(k.build(), mat); m.userData.own = true; m.renderOrder = 5; group.add(m); }
  }
  return { show, pulse(t) { soft.opacity = .4 + .1 * Math.sin(t * 5); } };
}
