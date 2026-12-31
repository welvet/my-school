// The soft clouds that stand over toilets in use (which ones: sim.covered) and the star over a child with clean hands (event 'clean').
import * as THREE from 'three';
import { blob, soft, soften } from '../art/kit.js';
import { personHeight } from './art.js';
import { time, touch, back, clamp } from './touch.js';
import { C, LIGHT } from './look.js';

const MAX = 24, MID = [.55, .28], TAU = Math.PI * 2; // the middle of the cloud, seen from the toilet: up and to the front
// melted together from balls; it must hold the whole toilet (test/clouds.test.js) and reach over the wall behind by nothing
export const cloudShape = () => blob([[0, .5, 0, .35], [-.25, .36, -.4, .33], [.26, .32, -.36, .32], [-.27, .27, .16, .31], [.27, .2, .26, .31], [-.02, .14, .5, .35],
  [-.26, -.04, -.44, .34], [.25, -.04, -.44, .34], [-.3, -.4, -.42, .3], [.3, -.38, -.4, .3], [-.31, -.14, -.02, .28], [.31, -.16, .06, .28], [-.29, -.18, .46, .3], [.29, -.24, .52, .3],
  [-.3, -.42, .14, .28], [.3, -.42, .2, .28], [0, -.38, .66, .3], [0, -.35, 0, .42], [0, .27, -.41, .36], [0, -.08, -.42, .36], [0, -.42, -.42, .36], [0, -.4, .36, .42]], { flat: -MID[0], melt: 34, detail: 7 }).translate(0, MID[0], MID[1]);
const starShape = () => soft(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, r = i % 2 ? .56 : 1; return [Math.sin(a) * r, -Math.cos(a) * r, i % 2 ? .1 : .2]; }), .42, { r: .16 }).translate(0, -.21, 0).rotateX(Math.PI / 2);

export function createClouds(scene, floorAt) {
  const mesh = (g, m, n, shadow) => { const q = new THREE.InstancedMesh(g, soften(new THREE.MeshLambertMaterial(m), LIGHT), n); q.count = 0; q.visible = q.frustumCulled = false; q.castShadow = q.receiveShadow = !!shadow; scene.add(q); return q; };
  const ball = new THREE.IcosahedronGeometry(1, 3), all = [mesh(cloudShape(), { color: C.cream }, MAX, true), mesh(ball, { color: C.cream }, MAX * 3), mesh(starShape(), { color: C.yellow }, MAX * 3), mesh(ball, { color: C.glass, transparent: true, opacity: .62, depthWrite: false }, MAX * 8)];
  const [body, bits, stars, bubbles] = all; body.material.color.lerp(new THREE.Color(C.porcelain), .85); bits.material.color.copy(body.material.color);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), pokes = new Map(); let joys = [], bursts = [], now = [];
  const put = (m, x, y, z, sx, sy = sx, rx = 0, ry = 0, rz = 0) => { if (sx > .002 && m.count < m.instanceMatrix.count) m.setMatrixAt(m.count++, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sx))); };
  return {
    all,
    clean(e, sim) { const a = sim.agents.find(a => a.id === e.id); if (a) joys.push({ a, t: 0 }); },
    // whole again: stars fly out in a ring
    burst(x, y, z) { bursts.push({ x, y, z, t: 0 }); },
    // the cloud under the mouse; size: how many pixels a cell is
    over(px, py, project, size) { let b = null, bd = 1; for (const c of now) { const p = project(...c.mid), d = Math.hypot((px - p.px) / .62, (py - p.py) / .78) / size; if (d < bd) { bd = d; b = c; } } return b; },
    poke(c) { pokes.set(c.id, time.value); touch.puffs(c.mid[0], c.mid[1] + .1, c.mid[2], .6); },
    update(dt, sim, view, seen) {
      const T = time.value; for (const m of all) m.count = 0; now = [];
      if (view !== 'out') for (const c of sim?.covered?.values() || []) if (c.f === view) {
        const s = Math.sin(c.rot), k = Math.cos(c.rot), y = floorAt(c.f), q = c.id * 1.7, g = back(c.k), t = clamp((T - (pokes.get(c.id) ?? -9)) / .45), w = g * (1 + .1 * Math.sin(t * Math.PI) * (1 + .5 * Math.sin(t * 9))), breath = Math.sin(T * 1.5 + q); // it only ever swells, also when clicked, so nothing peeps out
        const at = (x, h, z, f, ...a) => f(c.x + x * k + z * s, y + h, c.z - x * s + z * k, ...a); now.push({ id: c.id, f: c.f, x: c.x, z: c.z, mid: [c.x + MID[1] * s, y + .6, c.z + MID[1] * k] });
        put(body, c.x, y, c.z, w * (1.012 + .012 * breath), w * (1.03 - .03 * breath), 0, c.rot);
        for (let i = 0; i < 3; i++) { const a = T * .32 + q + i * TAU / 3, r = 1 + .07 * Math.sin(T * .9 + i * 2), h = 1.12 + .2 * Math.sin(T * .55 + i * 1.9 + q); at(Math.sin(a) * .6 * r * g, h * g, .3 + Math.cos(a) * .74 * r * g, (...p) => put(bits, ...p, (.095 + .025 * Math.sin(T * 1.1 + i * 2.4)) * g)); }
        for (let i = 0; i < 2; i++) { const a = -T * .4 + q + i * 3.3, u = Math.max(0, Math.sin(T * 1.2 + i * 2.6 + q)); at(Math.sin(a) * .5 * g, (1.22 + .1 * Math.sin(T + i)) * g, .3 + Math.cos(a) * .5 * g, (...p) => put(stars, ...p, .1 * u * g, .1 * u * g, -.8, 0, Math.sin(T * .8 + i) * .4)); }
        for (let i = 0; i < 3; i++) { const u = (T * .24 + i / 3 + q) % 1; at(Math.sin(i * 2.2 + q + u) * .42, .8 + u * .95, .36 + Math.cos(i * 2.2 + q) * .4, (...p) => put(bubbles, ...p, .062 * Math.sin(u * Math.PI) ** .6 * g)); }
      }
      if (pokes.size) for (const [id, t] of pokes) if (T - t > 1) pokes.delete(id);
      // clean hands: the star pops up over the head, bubbles rise round it, all melts within a second; quicker when the day runs faster
      joys = joys.filter(o => (o.t += dt * Math.max(1, sim?.clock?.speed || 1)) < 1.05 && !o.a.hidden); for (const { a, t } of joys) if (seen(a)) {
        const up = back(t / .22), off = clamp((1.05 - t) / .24), y = a.y + personHeight(a) + .42 + t * .1; put(stars, a.x, y, a.z, .25 * up * off, .25 * up * off, -.75, 0, Math.sin(t * 7) * .16 * (1 - t));
        for (let i = 0; i < 5; i++) { const q = i * TAU / 5 + a.phase * 6, u = clamp((t - i * .05) / .85); if (u > 0) put(bubbles, a.x + Math.sin(q) * (.2 + .26 * u), y - .3 + u * .5 + (i % 2) * .1, a.z + Math.cos(q) * .16, (.05 + .02 * (i % 3)) * Math.sin(u * Math.PI) ** .5); }
      }
      bursts = bursts.filter(o => (o.t += dt) < .95); for (const { x, y, z, t } of bursts) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4, u = 1 - (1 - clamp(t / .9)) ** 3, r = .25 + u * .62; put(stars, x + Math.cos(a) * r, y + .15 + Math.sin(a) * r * .75 + u * .25, z + .35, (i % 2 ? .13 : .19) * back(t / .18) * (1 - clamp((t - .55) / .4)), undefined, -.75, 0, a + t * 3); }
      for (const m of all) { m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; }
    },
  };
}
