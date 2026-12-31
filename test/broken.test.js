// Broken things in the world: every kind has its look, whole means exactly as before.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
import { BREAKS } from '../src/data.js'; import { WAYS, ail } from '../src/world/broken.js'; import { model } from '../src/world/art.js'; import { time } from '../src/world/touch.js';

const boxOf = key => { const g = model(key); g.computeBoundingBox(); return g.boundingBox; }, one = new THREE.Matrix4();
test('every way to break can be drawn, stays calm and near its place', () => {
  for (const [key, { how }] of Object.entries(BREAKS)) { const way = WAYS[how], b = boxOf(key); assert.ok(way, `${key}: ${how}`);
    for (let t = 0; t < 12; t += .1) { const m = way(t, 1, b, key); if (!m) continue; const c = new THREE.Box3().copy(b).applyMatrix4(m); assert.ok(c.min.y > -.35, `${key} sinks ${c.min.y}`); assert.ok(c.max.y < b.max.y + .8, `${key} flies`); assert.ok(Math.abs(c.getCenter(new THREE.Vector3()).x - b.getCenter(new THREE.Vector3()).x) < .6, `${key} leaves its place`); } }
});
test('mended means exactly as before', () => {
  for (const [key, { how }] of Object.entries(BREAKS)) for (const t of [.3, 1.7, 4]) { const m = WAYS[how](t, 0, boxOf(key), key); if (m) m.elements.forEach((v, i) => assert.ok(Math.abs(v - one.elements[i]) < 1e-9, key)); }
  for (const [t, part] of [['door', 'leaf'], ['carousel', 'top'], ['flagpole', 'f2'], ['swing', 'seat1']]) { const o = new THREE.Object3D(); o.position.set(.4, 2, .1); o.rotation.set(0, .3, 0); time.value = 1.3; ail.bend(o, part, { t, k: 0 }); assert.ok(Math.abs(o.position.x - .4) + Math.abs(o.position.y - 2) + Math.abs(o.rotation.y - .3) + Math.abs(o.rotation.z) < 1e-9, t); }
});
