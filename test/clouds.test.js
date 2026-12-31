import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
import { cloudShape } from '../src/world/clouds.js'; import { model } from '../src/art/models.js';
test('the cloud holds the whole toilet and a child in front of it, and stays on this side of the wall', () => {
  const g = cloudShape(), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), mid = new THREE.Vector3(0, .55, .28), ray = new THREE.Raycaster(), out = []; g.computeBoundingBox(); const b = g.boundingBox;
  const inside = (x, y, z) => { const v = new THREE.Vector3(x, Math.max(y, .02), z).sub(mid), d = v.length(); ray.set(mid, v.normalize()); return ray.intersectObject(m)[0].distance - d; };
  const P = model('toilet').attributes.position; let least = 9; for (let i = 0; i < P.count; i++) least = Math.min(least, inside(P.getX(i), P.getY(i), P.getZ(i)));
  console.log('cloud', b.min.toArray().map(v => v.toFixed(2)).join(), b.max.toArray().map(v => v.toFixed(2)).join(), 'least over the toilet', least.toFixed(3), 'triangles', (g.index?.count || g.attributes.position.count) / 3);
  assert.ok(least > .01); for (const [x, y] of [[0, 1], [.2, .85], [-.2, .85], [.2, .3], [-.2, .3]]) assert.ok(inside(x, y, .6) > 0, `child ${x} ${y}`); assert.ok(b.min.z > -.6 && b.max.x < .62 && b.min.x > -.62);
});
