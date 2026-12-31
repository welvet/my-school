// Moving parts of placed things: swings, globes, door leaves, ducks. One group per thing, standing and turned like the thing itself.
import * as THREE from 'three';
import { THINGS } from '../things/index.js';
import { parts, motion, pose, MAT } from './art.js';
import { time, DROP, PUFF, MOVE } from './mesh.js';
import { ail } from './broken.js';
import { touch, landing, back, clamp, T } from './touch.js';
export class Movers {
  constructor(parent) { this.group = new THREE.Group(); this.map = new Map(); parent.add(this.group); }
  // list: [{ id, key, m }], m = the matrix the thing itself is drawn with. fates: how the thing itself arrives (from its layer)
  set(list, animate, fates) {
    const seen = new Set();
    for (const o of list) {
      if (!parts(o.key).length) continue; const name = o.id + ':' + o.key; seen.add(name); let g = this.map.get(name);
      if (!g) { g = new THREE.Group(); for (const p of parts(o.key)) { const m = new THREE.Mesh(p.geometry, MAT); p.geometry.boundingSphere || p.geometry.computeBoundingSphere(); m.castShadow = p.geometry.boundingSphere.radius > .3; m.receiveShadow = true; m.userData.p = p; /* tiny parts throw no shadow */ g.add(m); } this.map.set(name, g); this.group.add(g); }
      o.m.decompose(g.position, g.quaternion, g.scale); g.userData.k = g.scale.x; g.userData.fate = fates?.get(o.id) || null; g.userData.p = g.position.clone(); g.userData.q = g.quaternion.clone(); g.userData.id = o.id; g.userData.key = o.key;
    }
    for (const [k, g] of this.map) if (!seen.has(k)) { this.group.remove(g); this.map.delete(k); }
  }
  // state(id): what the simulation says about it; busy(id, key, position): somebody uses it
  update(state, busy) {
    const t = time.value;
    for (const g of this.group.children) {
      const u = g.userData, own = !!THINGS[u.key] || u.key.startsWith('school'); arrive(g, u, t); for (const o of g.children) o.visible = true; const s = ail.of(u.id); if (s) { g.matrixAutoUpdate = false; g.updateMatrix(); g.matrix.premultiply(s.A); g.matrixWorldNeedsUpdate = true; } else g.matrixAutoUpdate = true;
      const q = state(u.id), m = own ? motion(u.key, t, busy(u.id, u.key, u.p)) : null;
      for (const o of g.children) { const p = o.userData.p;
        if (own) pose(o, p, m?.[p.name]);
        else { o.position.set(p.x, p.y, p.z); if (p.name.startsWith('seat')) o.rotation.x = q?.seats?.[+p.name.slice(4)] || 0; else if (p.name.startsWith('duck')) swim(o, +p.name.slice(4), t); else if (p.name === 'ball') { if (q?.ball) o.position.set(q.ball.x, q.ball.y, q.ball.z); } else o.rotation.set(0, q?.a || 0, 0); } if (s) { if (p.name.startsWith('seat')) o.rotation.z = 0; ail.bend(o, p.name, s); } else if (p.name.startsWith('seat')) o.rotation.z = 0; }
    }
  }
}
// The part goes the way its thing goes: falls, flies, pops up, hops with the neighbours, rises under the mouse.
const Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion();
function arrive(g, u, t) {
  const f = u.fate, e = f ? t - f.born : 9, h = touch.at(u.p.x, u.p.z); let x = 0, y = h.up, z = 0, s = h.s, w = h.w; g.quaternion.copy(u.q);
  if (e < 1 && f.kind === DROP) { const l = landing(Math.max(0, e)); x = l.x; y += l.y; z = l.z; s *= l.s; w *= l.w; }
  else if (e < 1 && f.kind === PUFF) s *= Math.max(.001, back(e / T.undo.s)), w = s;
  else if (e < 1 && f.kind === MOVE) { const m = touch.uniforms.uMove.value, k = clamp(e / T.undo.s), q = 1 - k * k * (3 - 2 * k); x = m.x * q; z = m.z * q; y += m.y * Math.sin(k * Math.PI); g.quaternion.premultiply(Q.setFromAxisAngle(Y, m.w * (1 - back(k)))); }
  g.position.set(u.p.x + x, u.p.y + y, u.p.z + z); g.scale.set(u.k * w, u.k * s, u.k * w);
}
function swim(m, i, T) { // three ducks go round the pond, stop to look about, and dive head first now and then
  const t = T * .32 + i * 2.1 + Math.sin(T * .4 + i * 2) * .5, rx = 1.15 - i * .16, rz = .72 - i * .12, dive = Math.max(0, Math.sin(T * .55 + i * 2.2) - .86) / .14;
  m.position.set(Math.cos(t) * rx, m.userData.p.y + Math.sin(T * 2.4 + i) * .012, Math.sin(t) * rz); m.rotation.set(dive * 1.3, Math.atan2(-Math.sin(t) * rx, Math.cos(t) * rz), 0, 'YXZ');
}
