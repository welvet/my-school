// Two small shows of the guests: water from the fireman's hose and the cloud from the scientist's flask. Drawn where the people stand, nothing is kept.
import * as THREE from 'three';
import { LOOK, C } from './look.js';
import { SHIRT } from '../art/palette.js';
const N = 90, PUFF = [SHIRT[3], SHIRT[4], SHIRT[5], C.leafLight];
export function createSpray(scene) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), N), M = new THREE.Matrix4(), blue = [new THREE.Color(LOOK.waterLight), new THREE.Color(C.water), new THREE.Color('#ffffff')], puff = PUFF.map(c => new THREE.Color(c)), since = new WeakMap(); m.setColorAt(0, blue[0]); m.frustumCulled = false; m.visible = false; scene.add(m);
  return (all, t, visible) => { let n = 0; const put = (x, y, z, s, c) => { if (n >= N) return; m.setMatrixAt(n, M.makeScale(s, s, s).setPosition(x, y, z)); m.setColorAt(n++, c); };
    for (const a of all) { if (a.anim !== 'hose' && a.anim !== 'pour' || !visible(a)) { if (since.has(a)) since.delete(a); continue; } if (!since.has(a)) since.set(a, t); const age = t - since.get(a), k = a.size || 1;
      if (a.anim === 'hose') { const r = a.rot + Math.sin(t * 1.5) * .38, sx = Math.sin(r), sz = Math.cos(r), on = Math.min(1, age * 2); for (let i = 0; i < 44; i++) { const u = (t * 1.5 + i / 44) % 1, own = Math.sin(i * i * 7.13 + i), w = own * .16 * u, d = (.5 + u * 1.75) * k; put(a.x + sx * d + sz * w, a.y + (.62 + .78 * u - 1.38 * u * u) * k, a.z + sz * d - sx * w, (.03 + .045 * u) * on, blue[own > .75 ? 2 : own > 0 ? 1 : 0]); } }
      else { const x = age % 4 - 2.2; if (x > 0 && x < 1.5) for (let i = 0; i < 9; i++) { const g = i * 2.4, q = Math.min(1, x * 3.2), r = .06 + .24 * q * Math.sqrt(i / 9), s = (.17 + i % 3 * .04) * Math.sin(Math.min(1, x / 1.5 * 1.15) * Math.PI * .88 + .2) * k; if (s > .005) put(a.x + Math.sin(a.rot) * .38 * k + Math.cos(g) * r, a.y + (.8 + x * .42 + .07 * (i % 4)) * k, a.z + Math.cos(a.rot) * .38 * k + Math.sin(g) * r, s, puff[i % 4]); } } }
    m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
}
