// Täby around the school: lawn, road, neighbours, forest, a train behind the trees. Nothing here can be clicked.
import * as THREE from 'three';
import { GX, GZ, isFloor, thingAt, s } from '../logic.js';
import { model, MAT } from './art.js';
import { Batch, solid, at, shade, outMat, snow } from './mesh.js';
const rnd = (seed => () => (seed = seed * 16807 % 2147483647) / 2147483647)(4242);
const noise = (x, z) => .5 + .25 * Math.sin(x * .31 + z * .17) + .25 * Math.sin(x * .13 - z * .37 + 2);
export function createPlace(scene) {
  const flat = new Batch(), b = new Batch(), chunks = new Map(), chunk = (x, z) => { const k = Math.floor(x / 18) + ',' + Math.floor(z / 14); if (!chunks.has(k)) chunks.set(k, new Batch()); return chunks.get(k); }, // drawn only when in view
     X0 = -56, X1 = 100, Z0 = -62, Z1 = 66;
  const rect = (x0, z0, x1, z1, y, c) => { const n = flat.n, k = new THREE.Color(c); for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]) flat.vert(x, y, z, 0, 1, 0, k); flat.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  // meadow, darker towards the forest
  for (let z = Z0; z < Z1; z += 4) for (let x = X0; x < X1; x += 4) {
    const n = flat.n;
    for (const [a, c] of [[x, z], [x, z + 4], [x + 4, z + 4], [x + 4, z]]) { const k = new THREE.Color('#6fae45').lerp(new THREE.Color('#548f3c'), Math.min(1, Math.max(0, -c / 34)) * .8 + .28 * noise(a, c)); flat.vert(a, 0, c, 0, 1, 0, k); }
    flat.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { const n = flat.n, X = q => q / 12 * (GX + .7) - .35, Z = q => q / 8 * 30.35 - .35; for (const [a, c] of [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) flat.vert(X(a), .006, Z(c), 0, 1, 0, new THREE.Color('#7cbb4d').lerp(new THREE.Color('#70ae45'), noise(X(a) * 2, Z(c) * 2))); flat.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  rect(X0, 30, X1, 32, .012, '#d2cbbd'); for (let x = X0; x < X1; x += 2) rect(x, 30, x + .05, 32, .016, '#bdb6a8');
  b.box(X0, 0, 31.85, X1, .08, 32.05, '#e9e4d8'); b.box(X0, 0, 36.95, X1, .08, 37.15, '#e9e4d8');
  rect(X0, 32, X1, 37, .01, '#5b6066'); for (let x = X0; x < X1; x += 3) rect(x, 34.42, x + 1.5, 34.56, .02, '#f2efe6');
  rect(X0, 37.1, X1, 39.2, .012, '#cfc8ba');
  for (let i = 0; i < 6; i++) rect(20.3 + i * .72, 32.25, 20.7 + i * .72, 36.8, .022, '#f2efe6');
  // a low white fence round the lot
  const post = (x, z) => b.box(x - .07, 0, z - .07, x + .07, .62, z + .07, '#fffdf4');
  for (let x = 0; x <= GX; x += 2) post(x, -.35); for (let z = 1; z <= 28; z += 1.93) { post(-.35, z); post(GX + .35, z); }
  for (const y of [.22, .44]) { b.box(-.35, y, -.38, GX + .35, y + .09, -.32, '#fffdf4'); for (const x of [-.35, GX + .35]) b.box(x - .03, y, -.35, x + .03, y + .09, 28.1, '#fffdf4'); }
  const put = (key, x, z, rot = 0, k = 1, tint) => chunk(x, z).geo(model(key), at(x, 0, z, rot, k), tint);
  const spots = [], far = (x, z, d) => spots.every(p => Math.hypot(p[0] - x, p[1] - z) > d + p[2]), keep = (x, z, r) => spots.push([x, z, r]);
  // neighbours: rows to the north, to both sides and across the road
  const homes = [[-9, 3], [-10, 14], [-8, 24], [-21, 6], [-22, 18], [53, 4], [54, 15], [52, 25], [66, 8], [66, 20], [5, -8], [17, -9.5], [29, -8], [41, -9.5], [54, -8], [-8, -9], [-3, 45], [9, 46], [22, 45.5], [35, 46], [48, 45], [60, 46], [-16, 45], [-22, -8], [68, -7]];
  homes.forEach(([x, z], i) => { put('house' + (1 + i * 2 % 3), x, z, z > 40 ? Math.PI : x < 0 ? .12 : x > GX ? -.12 : 0); keep(x, z, 4.4);
    const gz = z > 40 ? z - 4 : z + 4; for (let k = -3; k < 3; k++) if (k !== 0) chunk(x, z).box(x + k + .04, 0, gz - .2, x + k + .96, .5 + rnd() * .08, gz + .2, shade('#4b8a3c', .92 + rnd() * .16)); });
  // railway
  rect(X0, -19.4, X1, -16.4, .015, '#a59c8c'); for (let x = X0; x < X1; x += .9) b.box(x, .015, -18.9, x + .34, .07, -16.9, '#7a5f48'); for (const z of [-18.5, -17.35]) b.box(X0, .07, z, X1, .15, z + .09, '#c5cace');
  const scatter = (n, x0, z0, x1, z1, keys, d, k0 = .8, k1 = 1.35) => { for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (x > -1.6 && x < GX + 1.6 && z > -1.6 && z < 31 || z > 28.5 && z < 41 || z > -21 && z < -15 || !far(x, z, d)) continue; keep(x, z, d); put(keys[Math.floor(rnd() * keys.length)], x, z, rnd() * 6.28, k0 + rnd() * (k1 - k0)); } };
  scatter(420, X0, Z0 + 20, X1, -21, ['pine', 'pine', 'pine', 'birch', 'rock'], .95, 1, 1.6); scatter(150, X0, -15, X1, -2, ['birch', 'pine', 'birch', 'rock'], .9);
  scatter(150, X0, -2, -2, 28, ['birch', 'pine', 'birch', 'rock'], 1); scatter(150, GX + 2, -2, X1, 28, ['birch', 'pine', 'birch', 'rock'], 1); scatter(70, X0, 47, X1, 60, ['birch', 'pine'], 1.2);
  for (let x = -40; x < 90; x += 11) put('lamp', x, 37.7, Math.PI);
  put('flag', -2.2, 27.6);
  const ground = solid(flat, outMat); ground.castShadow = false; scene.add(ground); const stuff = solid(b, outMat); scene.add(stuff); for (const c of chunks.values()) scene.add(solid(c, stuff.material));
  // grass blades on the lot; they make room for anything that is built
  const blade = new Batch(); for (const [x, z, h, a] of [[0, 0, .2, .3], [.09, .04, .15, -.4], [-.08, .05, .16, .1]]) blade.tri([x - .035, 0, z], [x + .035, 0, z], [x + a * .15, h, z], '#ffffff');
  const N = 420, tufts = new THREE.InstancedMesh(blade.build(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N), list = [], m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const p = { x: .3 + rnd() * (GX - .6), z: .3 + rnd() * (GZ - .8), k: .7 + rnd() * .8 }; list.push(p); tufts.setColorAt(i, i % 9 ? c.set(i % 2 ? '#8fcf5c' : '#5f9c3c') : c.set(i % 2 ? '#ffffff' : '#ffd84a')); }
  tufts.receiveShadow = true; tufts.frustumCulled = false; scene.add(tufts);
  const train = new THREE.Mesh(model('train'), MAT); train.castShadow = true; train.rotation.y = Math.PI / 2; train.position.set(-90, .1, -17.9); scene.add(train); let wait = 6;
  return {
    refresh() { list.forEach((p, i) => { const x = Math.floor(p.x), z = Math.floor(p.z), k = isFloor(0, x, z) || thingAt(0, x, z) || s.paths[x + ',' + z] ? 0 : p.k; m.makeScale(k, k, k).setPosition(p.x, 0, p.z); tufts.setMatrixAt(i, m); }); tufts.instanceMatrix.needsUpdate = true; },
    update(dt) { tufts.visible = snow.value < .4; if (wait > 0) { wait -= dt; return; } train.position.x += dt * 13; if (train.position.x > 135) { train.position.x = -90; wait = 25; } },
  };
}
