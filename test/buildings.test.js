// Several school buildings on screen: each with its own roof, open or closed by the storey in view, and nothing left over when they join and part.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
globalThis.document ||= { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => k === 'measureText' ? () => ({ width: 10 }) : () => ({ addColorStop() {} }), set: () => true }) }) };
const L = await import('../src/logic.js'), { createBuilding, FH } = await import('../src/world/building.js'), { time } = await import('../src/world/mesh.js');
const walls = f => { for (const e of L.missingWalls(f)) L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); }, start = () => { L.load(L.newState({ all: true })); L.s.money = 1e6; };
const run = (b, n = 40) => { for (let i = 0; i < n; i++) { time.value += .05; b.update(.05, false, false, 34, []); } };
const open = view => { const scene = new THREE.Scene(), b = createBuilding(scene); b.setView(view); time.value += .05; b.update(.05, true, true, 34, []); run(b); return { scene, b }; };
// all points that are drawn, over the cells x0..x1, z0..z1
function points(scene, x0, z0, x1, z1) { const l = []; scene.updateMatrixWorld(true); scene.traverse(o => { if (!o.isMesh || !o.geometry.attributes.aPiv) return; for (let q = o; q; q = q.parent) if (!q.visible) return; const P = o.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (v.x > x0 && v.x < x1 && v.z > z0 && v.z < z1) l.push([v.x, v.y, v.z]); } }); return l; }
const high = (...a) => points(...a).reduce((m, p) => Math.max(m, p[1]), -9);

test('two houses two cells apart: two roofs, and one sees the way through', () => {
  start(); L.addFloor(0, 5, 5, 5, 5); L.addFloor(0, 12, 5, 3, 5); walls(0); L.addDoor(7.5, 10); L.addDoor(13.5, 10); const { scene } = open('out');
  assert.equal(L.buildings().length, 2); for (const x of [5, 12]) assert.ok(high(scene, x, 5, x + 3, 10) > FH + .6, 'a roof at ' + x);
  assert.equal(points(scene, 10.7, 3, 11.3, 12).filter(p => p[1] > .5).length, 0, 'nothing hangs over the way between them');
});
test('a house without all walls stays open, the finished one beside it has its roof', () => {
  start(); L.addFloor(0, 5, 5, 5, 5); walls(0); L.addFloor(0, 13, 5, 5, 5); const { scene, b } = open('out'); assert.ok(high(scene, 5, 5, 10, 10) > FH); assert.ok(high(scene, 13, 5, 18, 10) < .5);
  walls(0); run(b); assert.ok(high(scene, 13, 5, 18, 10) > FH);
});
test('storey 2: the tall house is open there, the low one stands under its roof; storey 1 opens both', () => {
  start(); L.addFloor(0, 5, 5, 8, 8); L.addFloor(0, 20, 5, 5, 5); walls(0); L.addDoor(8.5, 13); L.addRoom('stairs', 0, 11, 5, 2, 4); L.openFloor(1); L.addFloor(1, 5, 5, 8, 8); walls(1); assert.deepEqual(L.buildings().map(b => b.height), [2, 1]);
  const { scene, b } = open(1); assert.ok(high(scene, 5.5, 6, 10, 12) < FH + .5, 'one looks into the storey'); assert.ok(high(scene, 20, 5, 25, 10) > FH + .6); b.setView(0); run(b); assert.ok(high(scene, 20.5, 6, 24, 9) < .5); b.setView('out'); run(b); assert.ok(high(scene, 5, 5, 13, 13) > 2 * FH + 1);
});
test('joining, parting and undo leave the same picture as a school drawn at once', async () => {
  start(); const { scene, b } = open('out'), sum = s => points(s, -99, -99, 99, 99).reduce((n, p) => n + p[0] + p[1] * 3 + p[2] * 7, 0).toFixed(1);
  const same = async (view, what) => { b.setView(view); run(b); await new Promise(r => setTimeout(r, 560)); run(b, 1); assert.equal(sum(scene), sum(open(view).scene), what + ' ' + view); }, both = async what => { await same('out', what); await same(0, what); };
  L.addFloor(0, 5, 5, 6, 5); L.addFloor(0, 13, 5, 4, 5); walls(0); L.addDoor(7.5, 10); L.addDoor(14.5, 10); await both('two'); assert.ok(L.addFloor(0, 11, 6, 2, 3).ok); assert.equal(L.buildings().length, 1); await both('joined'); walls(0); await both('joined, walls');
  assert.ok(L.eraseMany(0, [[11, 6], [12, 6], [11, 7], [12, 7], [11, 8], [12, 8]], 'floor').ok); assert.equal(L.buildings().length, 2); await both('parted'); L.undo(); assert.equal(L.buildings().length, 1); await both('undone');
});
