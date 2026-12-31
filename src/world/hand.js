// What the tool in the hand would do. A thing hangs in the hand itself, above a round pad: green where it may stand, red with a cross where not. Everything that would go turns red.
import * as THREE from 'three';
import * as L from '../logic.js';
import { ITEMS, OUT } from '../data.js';
import { height } from '../ground.js';
import { model, parts, pose, motion } from './art.js';
import { Batch, at } from './mesh.js';
import { FH, TOP, FRONT, IN, stand, slice, lowTop } from './building.js';
import { region, sheet, pad, bar, wall, post, arch, tube, fat } from './bricks.js';
import { C } from './look.js';
import { onWall, TURN, WALL, low } from './hang.js';
import { touch, T, clamp, mix, back, lifting, time } from './touch.js';
const RED = new THREE.Color(.8, .1, .07), M = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion();
const top = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.max.y; };
export function createHand(scene, up) {
  const group = new THREE.Group(), marks = new THREE.Group(); scene.add(group, marks);
  const paint = o => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), soft = paint(.7), firm = paint(.95), solid = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .62 });
  const heldMat = new THREE.MeshLambertMaterial({ vertexColors: true }), body = new THREE.Group(); group.add(body);
  // h: what is in the hand now. at: where it is drawn, to: the place the plan names, mouse: the exact point under the mouse
  const h = { key: null, id: null, on: false, t0: 0, x: 0, y: 0, z: 0, vx: 0, bad: 0, no: -9, rot: 0, from: 0, turned: -9, to: null, mouse: null, ok: true, wall: false, blocks: [] }; let padAt = -9, padKey = '';
  const clear = g => { for (const m of [...g.children]) { g.remove(m); m.geometry.dispose(); } };
  const cutWindow = () => { const b = new Batch(); slice(b, { x: -.5, y: 0, z: -.5 - WALL / 2 - .5, dx: 0, dz: 1 }, .05); return b.build(); };
  function take(key, id, sliced) { h.sliced = sliced; h.v = id ?? L.s.id; // a new thing comes into the hand
    body.clear(); const put = g => { const o = new THREE.Mesh(g, heldMat); o.castShadow = true; body.add(o); return o; }; put(sliced ? cutWindow() : model(key, null, h.v)); if (!sliced) for (const q of parts(key)) { const o = put(q.geometry); pose(o, q, motion(key, 0)?.[q.name]); }
    Object.assign(h, { key, id, on: true, t0: time.value, vx: 0, bad: 0, turned: -9, no: -9 }); const own = id != null && [...L.s.items, ...L.s.out].find(i => i.id === id); if (own) { const [x, z] = own.f != null ? stand(own) : mid(own), f = own.f || 0; h.x = x; h.z = z; h.y = f ? f * FH : up(x, z); h.rot = h.from = (own.rot || 0) * TURN; h.born = false; } else { h.x = null; h.born = true; }
  }
  const mid = o => { const [w, d] = L.dims(o.t, o.rot || 0); return [o.x + w / 2, o.z + d / 2]; };
  function drop() { // it leaves the hand: whatever lands now falls from where it hung
    if (h.on && h.to && !h.wall) touch.uniforms.uFall.value.set(clamp(h.x - h.to.x, -1, 1), h.low ? h.lift : Math.max(.15, h.lift ?? T.lift.up), clamp(h.z - h.to.z, -1, 1), 0); h.on = false; h.key = h.id = h.to = null; body.clear(); group.visible = false; }

  let inUse = null; function show(g, last) { inUse = g?.tool || null; if (g) touch.uniforms.uRed.value = g.tool === 'erase' ? 1 : 0; // only the eraser makes things blush, undo does not
    clear(marks); if (!g) { drop(); touch.uniforms.uBlush.value.z = 0; h.blocks = []; padKey = ''; return; }
    const { tool, key, plan: p } = g, f = g.f || 0, c = p.ok ? C.good : C.bad, a = new Batch(), b = new Batch(), s = new Batch(), cream = C.white;
    const D = ITEMS[key] || OUT[key], base = f * FH, flat = cells => f ? base : Math.max(...cells.map(([x, z]) => Math.max(up(x + .5, z + .5), up(x, z), up(x + 1, z + 1)))) ; h.blocks = [];
    // cells as one round pad with a cream rim
    const area = (cells, c, y = flat(cells) + TOP + .03, inset = .04, rim = cream) => { if (cells.length) sheet(a, region(cells, inset, .28), y, c, rim, .075, b); };
    const rect = (x, z, w, d) => Array.from({ length: w * d }, (_, i) => [x + i % w, z + Math.floor(i / w)]), cellsOf = r => Object.keys(r.cells).map(k => k.split(',').map(Number));
    const cross = (x, y, z, k = 1) => { for (const s of [-1, 1]) { const g = Math.PI / 4 * s; pad(b, .62 * k, .012, .15 * k, x, y, z, cream, { ry: g, r: .005, R: .07 * k, n: 1 }); } };
    // a see-through wall with a round cap
    const fence = (e, h, c, y) => { const q = e.dz ? [[e.x, e.z + (e.dz > 0 ? 1 : 0)], [e.x + 1, e.z + (e.dz > 0 ? 1 : 0)]] : [[e.x + (e.dx > 0 ? 1 : 0), e.z], [e.x + (e.dx > 0 ? 1 : 0), e.z + 1]], out = L.isFloor(f, e.x + e.dx, e.z + e.dz) ? 0 : WALL / 2, [A, B] = q.map(v => [v[0] + e.dx * out, v[1] + e.dz * out]), o = { out: c, ins: c, cap: c }; wall(s, A, B, [e.dx, e.dz], y, y + h, o); for (const v of [A, B]) post(s, v[0], v[1], y, y + h, o); };
    const hung = w => { for (const e of L.wallPieces(w)) fence(e, 1.75, C.bad, w.f * FH + .01); };
    const thing = it => { const [w, d] = L.dims(it.t, it.rot || 0), y = it.f ? it.f * FH : up(it.x + w / 2, it.z + d / 2); area(rect(it.x, it.z, w, d), C.bad, y + TOP + .04); pad(s, w - .08, Math.max(.3, top(it.t)) + .08, d - .08, it.x + w / 2, y + .03, it.z + d / 2, C.bad, { R: .2, r: .09 }); };
    let held = false;
    // A draft: a green floor, over it low walls of milk glass where a new wall would stand. plan.cells: all of it, plan.gone: what a smaller room gives back.
    if (tool === 'cell') area([[p.x, p.z]], c);
    else if (tool === 'draft') {
      const S = new Set(p.cells.map(e => e.join())), r = p.id && L.s.rooms.find(q => q.id === p.id); area(p.cells, c, undefined, .03); if (p.gone.length) area(p.gone, C.orange, undefined, .06);
      const runs = new Map(); if (key !== 'floor') for (const [x, z] of p.cells) for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const X = x + dx, Z = z + dz; if (S.has(X + ',' + Z)) continue;
        if (L.isFloor(f, x, z) && !L.isFloor(f, X, Z) || L.roomAt(f, X, Z) && L.roomAt(f, X, Z) !== r || r && L.inRoom(r, x, z) && !L.inRoom(r, X, Z)) continue; const k = [dx, dz, dz ? z : x]; (runs.get(k.join()) || runs.set(k.join(), []).get(k.join())).push(dz ? x : z); }
      // one long piece for each straight side
      const g = p.ok ? cream : C.bad, o = { out: g, ins: g, cap: g }, Y = flat(p.cells) + .01, ends = new Set();
      for (const [k, l] of runs) { const [dx, dz, v] = k.split(',').map(Number), at = v + (dx + dz > 0 ? 1 : 0); l.sort((a, b) => a - b); for (let i = 0, j; i < l.length; i = j) { for (j = i + 1; j < l.length && l[j] === l[j - 1] + 1; j++); const A = l[i], B = l[j - 1] + 1, P = dz ? [[A, at], [B, at]] : [[at, A], [at, B]]; wall(s, ...P, [dx, dz], Y, Y + .62, o); for (const e of P) if (!ends.has(e.join())) { ends.add(e.join()); post(s, ...e, Y, Y + .62, o); } } } }
    else if (tool === 'floor') { if (p.list?.length) { area(p.list, c, undefined, -.06); if (!p.ok) cross(p.x + p.w / 2, flat(p.list) + .06, p.z + p.h / 2, 1.4); } }
    else if (tool === 'wall') for (const e of p.list || []) fence(e, f || e.dz < 0 ? 1 : .8, c, base + .01);
    else if (tool === 'door' || tool === 'move' && key === 'door' && p.e) { const e = p.e || (p.dx != null && p); if (e) { const cx = e.x + .5 + e.dx * (.5 + WALL / 2), cz = e.z + .5 + e.dz * (.5 + WALL / 2); tube(s, arch(cx, base, cz, e.dz ? [1, 0] : [0, 1], 1.1, 1.72), [e.dx, 0, e.dz], fat(.42, .22, .08), c); area([[e.x + e.dx, e.z + e.dz]], c); } }
    else if (tool === 'room') { const grow = p.grow && L.s.rooms.find(r => r.id === p.grow); if (p.w) { const l = grow && p.ok ? [...cellsOf(grow), ...p.list] : rect(p.x, p.z, p.w, p.h); area(l, c); if (!p.ok) cross(p.x + p.w / 2, flat(l) + .08, p.z + p.h / 2, 1.4); } }
    else if (tool === 'shrink') { if (p.w && p.r) area(p.list.length ? p.list : rect(p.x, p.z, p.w, p.h), p.ok ? C.orange : C.bad); }
    else if (tool === 'erase') { const x = g.x ?? last.x, z = g.z ?? last.z, blush = t => { const [X, Z] = t.f != null && ITEMS[t.t] ? t.dx != null ? [L.wallMiddle(t).x, L.wallMiddle(t).z] : stand(t) : mid(t); h.blocks = [[X, Z]]; };
      if (p.gone) { const by = {}; for (const e of p.gone) (by[e.f] ||= []).push([e.x, e.z]); for (const r of p.rooms || []) { const l = by[r.f] ||= [], S = new Set(l.map(e => e.join())); for (const e of cellsOf(r)) if (!S.has(e.join())) l.push(e); } for (const k in by) area(by[k], C.bad, k * FH + (+k ? TOP + .04 : flat(by[k]) + TOP + .04), .03); }
      if (p.gone || p.things || p.walls) { const all = [...(p.things || []), ...(p.walls || [])]; if (all.length === 1 && !p.gone?.length) { blush(all[0]); if (all[0].dx == null) { const [w, d] = L.dims(all[0].t, all[0].rot || 0); area(rect(all[0].x, all[0].z, w, d), C.bad); } } else { (p.things || []).forEach(thing); (p.walls || []).forEach(hung); } }
      else if (p.what === 'wall') { blush(p.it); hung(p.it); } else if (p.it) { blush(p.it); const [w, d] = L.dims(p.it.t, p.it.rot || 0); area(rect(p.it.x, p.it.z, w, d), C.bad); } else if (p.r) area(cellsOf(p.r), C.bad, base + TOP + .06); else if (p.ok) area([[x, z]], C.bad); }
    else if (key === 'path') area([[p.x, p.z]], c);
    else if (D?.place === 'wall') { if (p.dx != null) { const w = { ...p, t: key }, e = L.wallPieces(w), inner = L.isFloor(f, p.x + p.dx, p.z + p.dz); m = L.wallMiddle(w), cut = low(w); w.f = f; held = true;
      hold(key, g.id, cut ? at(m.x + p.dx * WALL / 2, base + lowTop(w) - .05, m.z + p.dz * WALL / 2, p.dx ? TURN : 0).clone() : onWall(w, base, inner, inner ? IN : FRONT), p, last, 1e-4, cut, [-p.dx, -p.dz]); if (!D.through) area(e.map(q => [q.x, q.z]), c); else for (const q of e) fence(q, .12, c, base + .01); } }
    else if (key && p.x != null) { const [w, d] = L.dims(key, p.rot || 0), x = p.x + w / 2, z = p.z + d / 2, y = f ? base : up(x, z), cells = rect(p.x, p.z, w, d), [fx, fz] = L.FRONT[p.rot || 0]; held = true;
      const [sx, sz] = D ? stand({ t: key, f, x: p.x, z: p.z, rot: p.rot || 0 }) : [x, z], flat = ITEMS[key] && top(key) < .2;
      hold(key, g.id, at(sx, y + TOP + .01, sz, (p.rot || 0) * TURN), p, last, D?.hang ? 1e-4 : D?.back || flat ? .1 : 0, false, D?.back ? [fx, fz] : null); area(cells, c, y + TOP + .03); if (p.ok) { const nx = x + fx * (w / 2 + .1), nz = z + fz * (d / 2 + .1); b.piece('nose', 0, 0, 0); pad(b, .3, .012, .3, nx, y + TOP + .03, nz, cream, { ry: Math.PI / 4, r: .005, R: .09, n: 1 }); } else { cross(x, y + TOP + .05, z, Math.min(1.5, Math.max(1, Math.min(w, d) * .8)));
        const seen = new Set(); for (const [X, Z] of cells) { const t = L.thingAt(f, X, Z); if (t && t.id !== g.id && !seen.has(t.id)) { seen.add(t.id); h.blocks.push(ITEMS[t.t] && t.f != null ? stand(t) : mid(t)); } } }
      const k = key + p.x + ',' + p.z + p.ok; if (k !== padKey) { padKey = k; padAt = time.value; } marks.userData = { x, z, y }; }
    if (!held && h.on) drop(); if (!held) padKey = '';
    for (const [k, mat] of [[a, soft], [b, firm], [s, solid]]) if (k.n) { const m = new THREE.Mesh(k.build(), mat); m.renderOrder = k === b ? 6 : 5; if (held) { m.geometry.translate(-(marks.userData.x || 0), 0, -(marks.userData.z || 0)); m.userData.pad = true; } marks.add(m); }
    if (!held) marks.userData = {};
  }
  // low: how far above its place it hangs, 0 = high in the hand. A thing of the wall stays where it will be. face: away from the wall behind it
  function hold(key, id, m, p, last, low, sliced, face) {
    if (!h.on || h.key !== key || (h.id ?? null) !== (id ?? null) || h.v !== (id ?? L.s.id) || !!h.sliced !== !!sliced) take(key, id ?? null, sliced);
    const pos = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(pos, q, s); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); if (Math.abs(Math.sin((e.y - h.rot) / 2)) > .1) { if (h.to && !h.born) { h.from = h.rot + Math.atan2(Math.sin(h.shown - h.rot), Math.cos(h.shown - h.rot)); h.turned = time.value; } h.rot = h.rot + Math.atan2(Math.sin(e.y - h.rot), Math.cos(e.y - h.rot)); if (!h.to || h.born) h.from = h.rot; }
    Object.assign(h, { to: pos, lean: e.x, size: s.x, mouse: Number.isFinite(last?.wx) ? { wx: last.wx, wz: last.wz } : { wx: pos.x, wz: pos.z }, ok: p.ok, low, wall: low === 1e-4, face });
    if (h.x == null) { h.x = pos.x; h.z = pos.z; h.y = pos.y; h.shown = h.rot; } h.born = false;
  }
  return {
    show, nope() { h.no = time.value; for (const [x, z] of h.blocks) touch.uniforms.uHop.value[3].set(x + .06, z, time.value, T.hop.up); },
    get busy() { return inUse; },
    get held() { return h.on ? h : null; },
    // t: the clock, dt: since the last picture
    pulse(t, dt = .016) {
      const B = touch.uniforms.uBlush.value, near = (v, to, s) => v + (to - v) * (1 - Math.exp(-dt / s)); if (h.blocks[0]) { if (B.x !== h.blocks[0][0] || B.y !== h.blocks[0][1]) B.set(h.blocks[0][0], h.blocks[0][1], 0, 0); B.z = near(B.z, 1, .04); } else B.z = near(B.z, 0, .04);
      soft.opacity = .7 + .07 * Math.sin(t * 4); const pk = back((t - padAt) / T.pad.s); for (const m of marks.children) if (m.userData.pad) { m.position.set(marks.userData.x || 0, 0, marks.userData.z || 0); m.scale.set(Math.max(.01, pk), 1, Math.max(.01, pk)); }
      group.visible = h.on && !!h.to; if (!group.visible) return;
      const l = h.id != null ? lifting(t - h.t0) : { y: T.lift.up * back((t - h.t0) / .2), s: back((t - h.t0) / .16), w: back((t - h.t0) / .16) }, k = 1 - Math.exp(-dt / (T.carry.lag / 2.2)), old = h.x, sure = Math.hypot(h.mouse.wx - h.to.x, h.mouse.wz - h.to.z) > 1.6 || h.wall ? 1 : T.carry.pull;
      h.x += (mix(h.mouse.wx, h.to.x, sure) - h.x) * k; h.z += (mix(h.mouse.wz, h.to.z, sure) - h.z) * k; h.y += (h.to.y - h.y) * k; h.vx = mix(h.vx, dt ? (h.x - old) / dt : 0, .25); h.bad = near(h.bad, h.ok ? 0 : 1, .04);
      const nt = (t - h.no) / T.no.s, still = h.low ? 0 : 1, sway = nt >= 0 && nt < 1 ? T.no.sway * Math.sin(nt * Math.PI * 4) * (1 - nt) * 1.6 : 0, r = (t - h.turned) / T.turn.s; h.shown = mix(h.from, h.rot, back(r)); if (r >= 1) h.from = h.rot;
      const rise = (h.low ? l.y / T.lift.up * h.low : l.y) + (still && t - h.t0 > .26 ? T.carry.bob * Math.sin(t * 3.8) : 0) + (r < 1 ? T.turn.up * Math.sin(clamp(r) * Math.PI) : 0) + T.no.up * h.bad * still; h.lift = rise;
      // on its way it flies in front of the wall, and a thing that may not hang there stays off it
      const f = h.face || [0, 0], go = Math.hypot(h.to.x - h.x, h.to.z - h.z), off = h.face ? Math.min(.3, Math.max(0, go - .01)) + .16 * h.bad : 0, front = f[1] < 0 ? -f[1] * .44 * h.bad : 0; group.position.set(h.x + sway * 1.2 + f[0] * off, h.y + rise, h.z + f[1] * off + front); // before a wall seen from behind it comes to the child's side
      group.rotation.set(0, 0, clamp(-h.vx * .03, -T.carry.tilt, T.carry.tilt) * still + sway + T.no.hang * h.bad * (h.low ? 0 : 1)); group.scale.set(l.w * h.size, l.s * h.size, l.w * h.size); body.quaternion.setFromEuler(new THREE.Euler(h.lean, h.shown, 0, 'YXZ'));
      heldMat.emissive.copy(RED).multiplyScalar(.38 * h.bad); heldMat.color.setRGB(1, 1 - .5 * h.bad, 1 - .55 * h.bad); // white things turn red too
    },
  };
}
