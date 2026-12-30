// Moving parts of placed things: swings, globes, door leaves, ducks. One group per thing, standing and turned like the thing itself.
import * as THREE from 'three';
import { THINGS } from '../things/index.js';
import { parts, motion, pose, MAT } from './art.js';
import { time } from './mesh.js';
export class Movers {
  constructor(parent) { this.group = new THREE.Group(); this.map = new Map(); parent.add(this.group); }
  // list: [{ id, key, m }], m = the matrix the thing itself is drawn with
  set(list, animate) {
    const seen = new Set();
    for (const o of list) {
      if (!parts(o.key).length) continue; const name = o.id + ':' + o.key; seen.add(name); let g = this.map.get(name);
      if (!g) { g = new THREE.Group(); for (const p of parts(o.key)) { const m = new THREE.Mesh(p.geometry, MAT); p.geometry.boundingSphere || p.geometry.computeBoundingSphere(); m.castShadow = p.geometry.boundingSphere.radius > .3; m.receiveShadow = true; m.userData.p = p; /* tiny parts throw no shadow */ g.add(m); } g.userData.born = animate ? time.value + .3 : -9; this.map.set(name, g); this.group.add(g); }
      o.m.decompose(g.position, g.quaternion, g.scale); g.userData.k = g.scale.x; g.userData.id = o.id; g.userData.key = o.key;
    }
    for (const [k, g] of this.map) if (!seen.has(k)) { this.group.remove(g); this.map.delete(k); }
  }
  // state(id): what the simulation says about it; busy(id, key, position): somebody uses it
  update(state, busy) {
    const t = time.value;
    for (const g of this.group.children) {
      const u = g.userData, own = !!THINGS[u.key] || u.key.startsWith('school'); g.scale.setScalar(u.k * Math.max(.001, Math.min(1, (t - u.born) / .3)));
      const q = state(u.id), m = own ? motion(u.key, t, busy(u.id, u.key, g.position)) : null;
      for (const o of g.children) { const p = o.userData.p;
        if (own) pose(o, p, m?.[p.name]);
        else { o.position.set(p.x, p.y, p.z); if (p.name.startsWith('seat')) o.rotation.x = q?.seats?.[+p.name.slice(4)] || 0; else if (p.name.startsWith('duck')) swim(o, +p.name.slice(4), t); else if (p.name === 'ball') { if (q?.ball) o.position.set(q.ball.x, q.ball.y, q.ball.z); } else o.rotation.y = q?.a || 0; } }
    }
  }
}
function swim(m, i, T) { // three ducks go round the pond, stop to look about, and dive head first now and then
  const t = T * .32 + i * 2.1 + Math.sin(T * .4 + i * 2) * .5, rx = 1.15 - i * .16, rz = .72 - i * .12, dive = Math.max(0, Math.sin(T * .55 + i * 2.2) - .86) / .14;
  m.position.set(Math.cos(t) * rx, m.userData.p.y + Math.sin(T * 2.4 + i) * .012, Math.sin(t) * rz); m.rotation.set(dive * 1.3, Math.atan2(-Math.sin(t) * rx, Math.cos(t) * rz), 0, 'YXZ');
}
