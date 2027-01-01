// Little meaningless surprises: a squirrel, a balloon, an ice cream van. One file in src/surprises is one surprise, see wiki/add-a-surprise.md.
// This file draws them, lets them be clicked, keeps them off people and walls, and fades them when a tool comes near.
import * as THREE from 'three';
import { SURPRISES } from '../surprises/index.js';
import { createDirector } from '../surprises/lib/director.js';
import { createYard, NEEDS } from '../surprises/lib/yard.js';
import { thingKit, assemble, soften, mix, dim, contactShadows, sweep, arch } from '../art/kit.js';
import { C, SHIRT } from '../art/palette.js';
import { model } from '../art/models.js';
import { face } from '../things/lib/face.js';
import * as L from '../logic.js';
import { height } from '../ground.js';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
const put = (m, q, x, y, z) => m.compose(V.set(x, y, z), Q.setFromEuler(E.set(q.rx || 0, q.ry || 0, q.rz || 0)), Array.isArray(q.s) ? S.set(...q.s) : S.setScalar(q.s ?? 1));
export const kit = () => Object.assign(thingKit(), { mix, dim, SHIRT, sweep, arch, model, FUR: mix(C.orange, C.woodDark, .5), PINK: SHIRT[5], face(...a) { return face(this, ...a); }, paint: recolour, round: (points, n = 16) => new THREE.SplineCurve(points.map(p => new THREE.Vector2(...p))).getPoints(n).map(p => [Math.max(0, p.x), p.y]) });
// Stripes: every triangle of a piece gets the colour that fn(x, y, z) names for its middle
function recolour(list, fn) { return list.map(g => { const q = g.toNonIndexed(), P = q.attributes.position, K = q.attributes.color, c = new THREE.Color(); for (let i = 0; i < P.count; i += 3) { const m = a => (P[a](i) + P[a](i + 1) + P[a](i + 2)) / 3, n = fn(m('getX'), m('getY'), m('getZ')); if (n) for (let j = 0; j < 3; j++) K.setXYZ(i + j, ...c.set(n).toArray()); } q.setIndex([...Array(P.count).keys()]); return q; }); }

// models are built once, one part at a time, so that no frame has to wait for a whole elephant
const built = new Map();
function* build(key) {
  const D = SURPRISES[key]; let M = built.get(key); if (M) return M; M = {}; const k = kit(), all = D.models(k);
  for (const m in all) { M[m] = []; for (const p in all[m]) { const q = all[m][p]; let g = typeof q.model === 'function' ? q.model() : q.model; if (!g.isBufferGeometry) g = assemble([g], q.ao ?? .12); M[m].push({ name: p, at: q.at || [0, 0, 0], on: q.on, g }); yield; } }
  built.set(key, M); return M;
}
export const triangles = key => { const g = build(key); let r; do r = g.next(); while (!r.done); return Object.fromEntries(Object.entries(r.value).map(([m, l]) => [m, l.reduce((n, p) => n + p.g.index.count / 3, 0)])); };

// onSound(f): f(name, notes). name is one of src/ui/sound.js ('hop' for a click) or 'surprise'; notes: [[freq, at, length, loudness, type, to freq], ...]
// o.project(x, y, z): place on the screen { px, py } · o.canvas: where the mouse is watched · o.auto false: only what show() asks for
export function createSurprises(scene, { project, canvas, auto = true, rnd = Math.random, calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches } = {}) {
  const group = new THREE.Group(), shade = contactShadows(40, .3), running = [], mats = [], mouse = { x: -999, y: -999 }; group.name = 'surprises'; scene.add(group, shade); shade.visible = false;
  canvas?.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true }); canvas?.addEventListener('pointerleave', () => { mouse.x = -999; });
  const paint = () => mats.find(m => !running.some(r => r.mat === m)) || (mats.push(soften(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true }))), mats.at(-1));
  const director = createDirector({ list: SURPRISES, rnd, calm }); let folk = [], yard = null, play = () => {}, state = null, town = null;
  // a surprise asks for its place first; without one it does not come
  function begin(key, force) {
    const D = SURPRISES[key]; if (!yard || !force && !(D.needs || []).every(n => NEEDS[n](yard))) return false;
    const plan = D.plan ? D.plan(yard) : {}; if (!plan) return false;
    if (!force && meets(D, plan)) return false;
    running.push({ key, D, plan, t: 0, h: 99, life: 1, stuck: 0, mat: paint(), make: build(key), cues: [...(D.cues?.(plan) || [])].sort((a, b) => a[0] - b[0]), look: [...(D.look?.(plan) || [])], meshes: null, seen: [] }); return true;
  }
  // would it walk into the neighbours, their dog or the bicycle? town(seconds from now): where they are then
  function meets(D, plan) {
    if (!town || !D.move) return false;
    for (let t = 0; t < 60; t += .25) { const b = D.move(t, plan, 99); if (!b) return false; const list = [b].flat().filter(b => !b.fly && !b.quiet && b.s !== 0 && (b.y || 0) < 1.5 && (b.z < 0 || b.z > L.GZ || b.x < 0 || b.x > L.GX)); if (!list.length) continue; for (const o of town(t)) if (list.some(b => Math.hypot(o.x - b.x, o.z - b.z) < (b.size ?? D.size ?? .4) + .6)) return true; }
    return false;
  }
  function stage(r, M) { r.M = M; r.group = new THREE.Group(); r.meshes = {}; r.mat.opacity = 0; for (const m in M) r.meshes[m] = M[m].map(p => { const n = r.D.many?.[m] || 1, q = new THREE.InstancedMesh(p.g, r.mat, n); p.g.boundingSphere || p.g.computeBoundingSphere(); q.castShadow = !!r.D.large && p.g.boundingSphere.radius > .12; q.receiveShadow = true; q.frustumCulled = false; q.count = 0; q.userData = { p, m: new THREE.Matrix4() }; r.group.add(q); return q; }); group.add(r.group); }
  function end(r) { group.remove(r.group); for (const m in r.meshes) for (const q of r.meshes[m]) q.dispose(); running.splice(running.indexOf(r), 1); }
  const pose = (r, t) => { const b = r.D.move(t, r.plan, r.h); return b && (Array.isArray(b) ? b : [b]); };
  const free = b => b.fly || (b.y || 0) > 2 || b.x < 0 || b.x > L.GX || b.z > L.GZ || !L.isFloor(0, Math.floor(b.x), Math.floor(b.z)) && (b.over || !L.thingAt(0, Math.floor(b.x), Math.floor(b.z)));
  // somebody stands where it wants to go
  const blocked = (r, now, next) => next.some((b, i) => { const a = now[i]; if (b.fly || b.over || !a || Math.hypot(b.x - a.x, b.z - a.z) < .01) return false; const near = (o, d) => { const q = Math.hypot(o.x - b.x, o.z - b.z); return q < d && q < Math.hypot(o.x - a.x, o.z - a.z); };
    return state?.agents?.some(o => !o.hidden && !o.inside && !o.f && near(o, Math.max(.6, (b.size ?? r.D.size ?? 0) * .8))) || r.D.drives && state?.vehicles?.some(v => !v.hidden && near(v, v.kind === 'car' ? 2.9 : 4.4)); });
  function draw(r, bodies, dark) {
    const M4 = new THREE.Matrix4(), first = Object.keys(r.M)[0], n = {}; r.seen = bodies;
    for (const b of bodies) { const m = b.m || first, i = n[m] = (n[m] ?? -1) + 1; if (i >= (r.D.many?.[m] || 1)) continue; const y = b.fly ? b.y : (b.y || 0) + height(b.x, b.z); b.top = y; put(M4, b, b.x, y, b.z); const done = {};
      for (const q of r.meshes[m]) { const { p } = q.userData, o = b.parts?.[p.name] || {}, from = done[p.on]; const w = put(q.userData.m, o, p.at[0] + (o.x || 0), p.at[1] + (o.y || 0), p.at[2] + (o.z || 0)).premultiply(p.on ? from : M4); done[p.name] = w.clone(); q.setMatrixAt(i, o.s === 0 || b.s === 0 ? HIDE : w); q.count = i + 1; }
      if (!r.D.large && r.D.shadow !== false && !b.quiet && !b.dark && b.s !== 0) { const up = Math.max(0, y - height(b.x, b.z)), x = b.x + up * .45, z = b.z - up * .5, w = (b.size ?? r.D.size ?? .4) * 1.7 / (1 + up * .06); if (!L.isFloor(0, Math.floor(x), Math.floor(z))) dark.push([x, height(x, z) + .01, z, w, w, 0]); } // small ones throw only a soft round shade
      if (b.dark && !b.fly) { const [w, d] = b.dark, k = Array.isArray(b.s) ? b.s[0] : b.s ?? 1; if (k > .3) dark.push([b.x, height(b.x, b.z) + .01, b.z, w * k, d * k, b.ry || 0]); } }
    for (const m in r.meshes) for (const q of r.meshes[m]) { if (n[m] === undefined) q.count = 0; q.visible = q.count > 0; q.instanceMatrix.needsUpdate = true; }
  }
  // how far the mouse is from it, in pieces of its own size; under 1 means on it
  function away(r, x, y) { let best = 9; if (!project) return best; for (const b of r.seen) { if (b.s === 0 || b.quiet) continue; const size = b.size ?? r.D.size ?? .4, mid = b.top + (b.mid ?? r.D.mid ?? size), p = project(b.x, mid, b.z), q = project(b.x + size, mid, b.z), px = Math.max(12, Math.hypot(q.px - p.px, q.py - p.py)); best = Math.min(best, Math.hypot(p.px - x, p.py - y) / px); } return best; }
  const out = {
    running, meets, get folk() { return folk; }, onSound(f) { play = f; }, director,
    // cam: { x, z, d, aspect } and its place { x, y, z } in eye · view: storey or 'out' · tool: something is in the hand
    update(dt, sim, { cam, eye, view = 0, top = 3, tool = false, ahead = null, season }) {
      town = ahead;
      state = sim; folk = []; if (!L.s) return; yard = createYard({ cam, sim, view, top, rnd, season }); const dark = [], road = [];
      if (auto) director.step(dt, running.map(r => r.key), k => begin(k));
      for (const r of [...running]) {
        if (!r.meshes) { const q = r.make.next(); if (q.done) stage(r, q.value); else continue; }
        const now = pose(r, r.t), next = now && pose(r, r.t + .3); r.h += dt;
        if (now && next && blocked(r, now, next) && r.stuck < 6) r.stuck += dt; else { r.t += dt; if (r.stuck > 0) r.stuck -= dt * .3; }
        const bodies = pose(r, r.t); if (!bodies) { end(r); continue; }
        if (bodies.some(b => b.s !== 0 && !b.quiet && !free(b))) r.leave = true; // something was built where it walks
        while (r.cues.length && r.cues[0][0] <= r.t) play('surprise', r.cues.shift()[1]);
        while (r.look.length && r.look[0][0] <= r.t) { const b = bodies.find(b => !b.quiet) || bodies[0], [, long] = r.look.shift(); sim?.lookAt?.(b.x, b.z, long); } // people stop and point
        r.life = r.leave ? r.life - dt * 3 : 1; if (r.life <= 0) { end(r); continue; } draw(r, bodies, dark);
        let want = (r.D.see ?? 1) * r.life; if (tool) { const a = away(r, mouse.x, mouse.y); if (a < 1.6) want *= mixTo(.12, 1, clamp((a - .9) / .7)); } if (eye) for (const b of bodies) if (b.fly) { const size = b.size ?? r.D.size ?? .4; want = Math.min(want, clamp((Math.hypot(b.x - eye.x, b.top - eye.y, b.z - eye.z) - size - 1.5) / 4)); }
        r.mat.opacity += (want - r.mat.opacity) * (1 - Math.exp(-dt * 10)); r.group.visible = r.mat.opacity > .01;
        for (const [i, a] of (r.D.folk?.(r.t, r.plan, r.h) || []).entries()) { const o = (r.people ||= [])[i] ||= { id: `${r.key}:${i}`, kind: a.kid ? 'kid' : 'parent', ref: {}, look: a.look, size: a.size || (a.kid ? .85 : 1.1), phase: i * .31, f: 0, inside: false, mood: 95 }; if (r.group.visible) folk.push(Object.assign(o, { x: a.x, z: a.z, y: a.fly ? a.y - height(a.x, a.z) : a.y || 0, rot: a.rot || 0, anim: a.anim || 'idle', wow: a.wow, hold: a.hold, slope: a.slope })); }
        const q = r.D.road?.(r.t, r.plan); if (q) road.push(...q); const u = r.D.treat?.(r.t, r.plan); if (u && !r.lured) { r.lured = true; sim?.lure?.(u.x, u.z, u.seconds, u.max || 8); } // children in the break run to it
      }
      shade.set(dark); shade.visible = dark.length > 0; if (sim?.fun) sim.fun.halt = road.length ? (v, x, z) => road.some(([a, c, w, d]) => Math.abs(x - a) < w && Math.abs(z - c) < d) : null;
    },
    // a click with an empty hand: true when it was on a surprise
    poke(px, py) { const r = running.filter(r => r.meshes && r.mat.opacity > .3 && r.D.move).map(r => [away(r, px, py), r]).sort((a, b) => a[0] - b[0])[0]; if (!r || r[0] > 1) return false; r[1].h = 0; play('hop', r[1].D.sound); return true; },
    over: (px, py) => running.some(r => r.meshes && away(r, px, py) < 1),
    show(key) { return begin(key, true); }, clear() { for (const r of [...running]) end(r); },
  };
  return out;
}
const mixTo = (a, b, t) => a + (b - a) * t;
