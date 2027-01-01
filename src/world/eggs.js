// The painted eggs that the small witches look for in the grass at the spring festival (sim.feast.eggs: { x, z, c, by, gone }).
import * as THREE from 'three';
import { C, LIGHT } from './look.js';
import { soften } from './art.js';
import { height } from '../ground.js';
const MAX = 80, COLORS = [C.red, C.yellow, C.blue, C.cream, C.orange, C.teal];
export function createEggs(scene) {
  const g = new THREE.SphereGeometry(.12, 12, 9), p = g.attributes.position, n = p.count, paint = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 - y * .9), y * 1.3 + .13, p.getZ(i) * (1 - y * .9)); paint.fill(Math.abs(y) < .035 ? 2.2 : 1, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(paint, 3)); g.computeVertexNormals(); // a light band round the middle
  const m = new THREE.InstancedMesh(g, soften(new THREE.MeshLambertMaterial({ vertexColors: true }), LIGHT), MAX), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.visible = false; scene.add(m); const born = new Map(); let T = 0;
  return { update(dt, list = []) {
    T += dt; if (!list.length) { if (m.visible) { m.visible = false; m.count = 0; born.clear(); } return; } let k = 0;
    for (const o of list) { if (!born.has(o)) born.set(o, T + o.id % 9 * .08); const a = Math.max(0, Math.min(1, (T - born.get(o)) / .35)); if (o.gone || !a || k >= MAX) continue; const u = (T + o.id * 1.7) % 4, w = u < .5 ? Math.sin(u / .5 * Math.PI * 4) * .22 * (1 - u / .5) : 0; /* now and then one wiggles: here I am */ m.setMatrixAt(k, M.compose(at.set(o.x, height(o.x, o.z), o.z), q.setFromEuler(e.set(0, o.id, w)), s.setScalar(a * (1 + .25 * Math.sin(a * Math.PI))))); m.setColorAt(k++, c.set(COLORS[o.c % COLORS.length])); }
    m.count = k; m.visible = k > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  } };
}
