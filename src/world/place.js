// Täby around the school: hills, a stream, homes with gardens, shops, a station with its train. Nothing here can be clicked.
import * as THREE from 'three';
import { GX, GZ, isFloor, thingAt, s } from '../logic.js';
import { height, water } from '../ground.js';
import { model, parts, motion, pose, townsfolk, MAT } from './art.js';
import { Batch, solid, at, shade, col, outMat, snow, time } from './mesh.js';
import { PLACES, SIDE, stream, inStream } from './street.js';
const rnd = (seed => () => (seed = seed * 16807 % 2147483647) / 2147483647)(4242), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const noise = (x, z) => .5 + .25 * Math.sin(x * .31 + z * .17) + .25 * Math.sin(x * .13 - z * .37 + 2);
const X0 = -58, X1 = 102, Z0 = -58, Z1 = 66, ASPHALT = '#5b6066', PAVE = '#d2cbbd', GRAVEL = '#cdb892', WHITE = '#fffdf4';
const GRASS = ['#6fae45', '#4f8a39', '#86b84c'].map(col), LAWN = ['#7fbe50', '#6cab43', '#93c95c'].map(col), SOIL = col('#8d7a55'), mixed = new THREE.Color();
// darker in hollows and towards the forest, lighter and drier on the tops
const tone = (P, x, y, z, k) => mixed.copy(P[0]).lerp(P[1], clamp(.55 * noise(x, z) + k, 0, 1)).lerp(P[2], clamp(y * .55 + .3 * noise(z * 1.7, x), 0, .75));
const slope = (x, z, e, k) => new THREE.Vector3((height(x - e, z) - height(x + e, z)) * k, 2 * e, (height(x, z - e) - height(x, z + e)) * k).normalize(); // a little steeper than it is, so that the light shows it

export function createPlace(scene) {
  const b = new Batch(), flat = new Batch(), chunks = new Map(), LITTLE = /hedge|mailboxes|bicycle|rock|stroller|bikerack/, chunk = (x, z, key = '') => { const k = Math.floor(x / 18) + ',' + Math.floor(z / 14) + (LITTLE.test(key) ? 's' : ''); if (!chunks.has(k)) chunks.set(k, new Batch()); return chunks.get(k); }; // drawn only when in view
  const put = (key, x, z, rot = 0, k = 1, tint, y = height(x, z)) => chunk(x, z, key).geo(model(key), at(x, y, z, rot, k), tint);
  const spots = [], far = (x, z, d) => spots.every(p => Math.hypot(Math.max(p[0] - x, 0, x - p[2]), Math.max(p[1] - z, 0, z - p[3])) > d), keep = (x0, z0, x1, z1) => spots.push([x0, z0, x1, z1]);

  /* ---------- the land ---------- */
  const line = (from, to, step) => { const l = []; for (let v = from; v < to - .01; v += step) l.push(v); return l; };
  const xs = [...line(X0, -9, 2), ...line(-9, -1, .5), ...line(-1, 0, 1), ...line(0, 66, 1), ...line(66, X1 + 2, 2.4)], zs = [...line(Z0, -20, 2), ...line(-20, 52, 1), ...line(52, Z1 + 2, 2)], land = new Batch();
  for (const z of zs) for (const x of xs) { const y = height(x, z), n = slope(x, z, .6, 1.7), wet = Math.abs(x - stream(z)) < 1.5 && inStream(z) ? .75 : 0; land.vert(x, y, z, n.x, n.y, n.z, tone(GRASS, x, y, z, clamp(-z / 40, 0, .8)).lerp(SOIL, wet * clamp(1.9 - Math.abs(x - stream(z)), 0, 1))); }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { if (xs[i] >= 0 && xs[i] < GX && zs[j] >= 0 && zs[j] < GZ) continue; const n = j * xs.length + i, m = n + xs.length; land.idx.push(n, m, n + 1, n + 1, m, m + 1); }
  // the height of the drawn triangles, so that nothing laid on them is cut through
  const under = (l, v) => { let a = 0, b = l.length - 2; while (a < b) { const m = (a + b + 1) >> 1; l[m] <= v ? a = m : b = m - 1; } return a; };
  const lay = (x, z) => { const i = under(xs, x), j = under(zs, z), u = (x - xs[i]) / (xs[i + 1] - xs[i]), v = (z - zs[j]) / (zs[j + 1] - zs[j]), y = (a, c) => land.pos[((j + c) * xs.length + i + a) * 3 + 1]; return u + v < 1 ? y(0, 0) * (1 - u - v) + y(1, 0) * u + y(0, 1) * v : y(1, 1) * (u + v - 1) + y(0, 1) * (1 - u) + y(1, 0) * (1 - v); };
  // the school's own ground changes with everything that is built
  const lot = new Batch(), W = GX + 1; for (let z = 0; z <= GZ; z++) for (let x = 0; x <= GX; x++) lot.vert(x, 0, z, 0, 1, 0, LAWN[0]);
  for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) { const n = z * W + x, m = n + W; lot.idx.push(n, m, n + 1, n + 1, m, m + 1); }
  const yard = solid(lot, outMat); yard.castShadow = false; yard.frustumCulled = false; scene.add(yard);
  const lines = []; for (let z = 0; z <= GZ; z++) for (let x = 0; x <= GX; x++) { const n = z * W + x; if (x < GX) lines.push(n, n + 1); if (z < GZ) lines.push(n, n + W); }
  const grid = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', yard.geometry.attributes.position).setIndex(lines), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); grid.position.y = .03; grid.frustumCulled = false; scene.add(grid);

  /* ---------- streets, paths, railway ---------- */
  const rect = (x0, z0, x1, z1, y, c) => { const n = flat.n, k = col(c); for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]) flat.vert(x, y, z, 0, 1, 0, k); flat.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  // a strip that follows the land
  const strip = (pts, w, c, up = .035, edge) => { const P = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .5)); for (let j = i ? 1 : 0; j <= n; j++) P.push([ax + (bx - ax) * j / n, az + (bz - az) * j / n]); }
    const ribbon = (w, c, up) => { const n0 = flat.n, k = col(c), m = Math.max(2, Math.ceil(w / .5)); P.forEach(([x, z], i) => { const a = P[Math.max(0, i - 1)], e = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, nx = -(e[1] - a[1]) / l * w, nz = (e[0] - a[0]) / l * w; for (let q = 0; q <= m; q++) { const X = x + nx * (q / m - .5), Z = z + nz * (q / m - .5); flat.vert(X, lay(X, Z) + up, Z, 0, 1, 0, k); } if (i) for (let q = 0; q < m; q++) { const n = n0 + i * (m + 1) + q, o = n - m - 1; flat.idx.push(o, o + 1, n, o + 1, n + 1, n); } }); };
    if (edge) ribbon(w + .3, edge, up - .015); ribbon(w, c, up); for (const [x, z] of P) keep(x - w / 2, z - w / 2, x + w / 2, z + w / 2); };
  rect(X0, 30, X1, 32, .012, PAVE); for (let x = X0; x < X1; x += 2) rect(x, 30, x + .05, 32, .016, '#bdb6a8'); rect(X0, 32, X1, 37, .01, ASPHALT); for (let x = X0; x < X1; x += 3) rect(x, 34.42, x + 1.5, 34.56, .02, '#f2efe6'); rect(X0, 37.1, X1, 39.2, .012, '#cfc8ba');
  b.box(X0, 0, 31.85, SIDE.x0 - .4, .08, 32.05, '#e9e4d8'); b.box(SIDE.x1 + .4, 0, 31.85, X1, .08, 32.05, '#e9e4d8'); b.box(X0, 0, 36.95, X1, .08, 37.15, '#e9e4d8');
  for (let i = 0; i < 6; i++) rect(20.3 + i * .72, 32.25, 20.7 + i * .72, 36.8, .022, '#f2efe6');
  const sx = (SIDE.x0 + SIDE.x1) / 2, sw = SIDE.x1 - SIDE.x0; // the side road, its own pavement, a square before the station
  strip([[sx, 32.05], [sx, SIDE.z0]], sw, ASPHALT, .05, '#e9e4d8'); strip([[sx + 1, -11.2], [26, -11.2]], 2.9, GRAVEL, .045, '#b7a47f'); for (let z = 26; z > -8; z -= 3) rect(sx - .06, z, sx + .06, z + 1.4, .075 + height(sx, z), '#f2efe6'); for (let i = 0; i < 4; i++) rect(SIDE.x0 + .25 + i * .85, 28.4, SIDE.x0 + .7 + i * .85, 29.7, .06, '#f2efe6');
  strip([[SIDE.x1 + 1, 30], [SIDE.x1 + 1, -4]], 1.1, PAVE, .05); strip([[-40, -1.6], [-6.4, -1.6], [45.8, -1.75]], 1.25, ASPHALT, .045, '#cfc8ba'); // the cycle path behind the school
  strip([[-8.4, 30], [-8.3, 20], [-8.6, 15.4], [-16, 15.2], [-16, 14]], 1.1, GRAVEL); strip([[-8.5, 16], [-8.2, 4], [-7.6, -1.4]], 1.1, GRAVEL); strip([[-22, 15.2], [-32, 14.6], [-32, 13]], 1.1, GRAVEL); strip([[-16, 15.2], [-22, 15.2]], 1.1, GRAVEL);
  rect(X0, -19.4, X1, -16.4, .015, '#a59c8c'); for (let x = X0; x < X1; x += .9) b.box(x, .015, -18.9, x + .34, .07, -16.9, '#7a5f48'); for (const z of [-18.5, -17.35]) b.box(X0, .07, z, X1, .15, z + .09, '#c5cace');
  for (let x = -50; x < X1; x += 12) if (x < 24 || x > 46) { b.box(x - .07, 0, -19.75, x + .07, 4.2, -19.6, '#6b737a'); b.box(x - .05, 3.7, -19.7, x + .05, 3.8, -17.8, '#6b737a'); } b.box(X0, 3.72, -17.93, X1, 3.745, -17.9, '#59616a'); // the wire
  // a low white fence round the school's ground
  const post = (x, z) => b.box(x - .07, 0, z - .07, x + .07, .62, z + .07, WHITE); for (let x = 0; x <= GX; x += 2) post(x, -.35); for (let z = 1; z <= 28; z += 1.93) { post(-.35, z); post(GX + .35, z); }
  for (const y of [.22, .44]) { b.box(-.35, y, -.38, GX + .35, y + .09, -.32, WHITE); for (const x of [-.35, GX + .35]) b.box(x - .03, y, -.35, x + .03, y + .09, 28.1, WHITE); }

  /* ---------- the stream ---------- */
  const wet = new Batch(), WC = [col('#4fa3c4'), col('#79c3d8')]; let last = null;
  for (let z = -16.3; z <= 66; z += .5) { if (!inStream(z)) { last = null; continue; } const x = stream(z), y = water(z), n = wet.n; for (const q of [-1.25, 0, 1.25]) wet.vert(x + q, y, z, 0, 1, 0, WC[q ? 0 : 1]); if (last != null) for (const q of [0, 1]) wet.idx.push(last + q, n + q, last + q + 1, last + q + 1, n + q, n + q + 1); last = n; }
  const brook = new THREE.Mesh(wet.build(), new THREE.MeshLambertMaterial({ vertexColors: true })); brook.receiveShadow = true; scene.add(brook);
  for (let z = -15.5; z < 64; z += .55 + rnd() * .9) if (inStream(z) && Math.abs(z + 1.6) > 1.2) { const q = (rnd() < .5 ? -1 : 1) * (1 + rnd() * .75), x = stream(z) + q, k = .16 + rnd() * .34; put('rock', x, z, rnd() * 6, k, null, height(x, z) - k * .1); }
  for (const z of [-15.9, 29.1, 40.3]) { const x = stream(z), y = water(z), d = z === 29.1 ? 1 : -1; b.box(x - 1.3, y - .5, z - .2, x + 1.3, .5, z + .2, '#a7a59d'); b.box(x - 1.45, .5, z - .28, x + 1.45, .62, z + .28, '#c4c2b8'); b.box(x - .6, y - .3, z - d * .24, x + .6, y + .42, z - d * .2, '#2f3a40'); }
  { const z = -1.6, x = stream(z), y = height(x - 2, z); for (let i = 0; i < 11; i++) chunk(x, z).box(x - 1.9 + i * .36, y + .03 + .16 * Math.sin((i + .5) / 11 * 3.14), z - .72, x - 1.58 + i * .36, y + .12 + .16 * Math.sin((i + .5) / 11 * 3.14), z + .72, i % 2 ? '#c98f4e' : '#b57d3f'); // a wooden bridge
    for (const q of [-.7, .7]) { for (const u of [-1.8, -.6, .6, 1.8]) chunk(x, z).box(x + u - .05, y - .1, z + q - .05, x + u + .05, y + .78, z + q + .05, '#8c5a34'); chunk(x, z).box(x - 1.95, y + .7, z + q - .05, x + 1.95, y + .79, z + q + .05, '#c98f4e'); } }
  const glint = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, .01, .3), new THREE.MeshBasicMaterial({ color: '#a5dbe9' }), 60); glint.frustumCulled = false; scene.add(glint);

  /* ---------- homes and other places ---------- */
  const alive = [], cars = ['#c23a2e', '#2f6fae', '#e8e6df', '#3d9a4c', '#33383f', '#e0a92e']; let nCar = 0; const auto = (x, z, rot) => { chunk(x, z).geo(model('v:car', cars[nCar++ % 6]), at(x, height(x, z) + .04, z, rot)); keep(x - .9, z - 1.4, x + .9, z + 1.4); };
  for (const p of PLACES) {
    const { key, x, z, rot, w, d, garden } = p, c = Math.abs(Math.sin(rot)) > .7, hw = (c ? d : w) / 2, hd = (c ? w : d) / 2, y = height(x, z); put(key, x, z, rot, 1, null, y); keep(x - hw, z - hd, x + hw, z + hd);
    if (parts(key).length) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; g.userData.key = key; for (const q of parts(key)) { const m = new THREE.Mesh(q.geometry, MAT); m.castShadow = true; m.userData.p = q; g.add(m); } scene.add(g); alive.push(g); }
    if (!/villa/.test(key)) continue; const l = Math.cos(rot), t = Math.sin(rot), put2 = (k, u, v, r = 0, s = 1) => { const a = x + u * l + v * t, e = z - u * t + v * l; put(k, a, e, rot + r, s); keep(a - .6, e - .6, a + .6, e + .6); }, i = nCar;
    const front = d / 2 + .15; for (let u = -w / 2 + .5; u < w / 2; u++) if (Math.abs(u) > .8 && !(u > w / 2 - 2.2)) put2('hedge', u, front); // hedge with a gate, and a place for the car
    { const u = w / 2 - .9, a = x + u * l + (d / 2 - 1.6) * t, e = z - u * t + (d / 2 - 1.6) * l, a2 = x + u * l + (d / 2 + 1) * t, e2 = z - u * t + (d / 2 + 1) * l; if (z > -20) { strip([[a, e], [a2, e2]], 1.5, GRAVEL); auto(a, e, rot + (i % 3 ? 0 : Math.PI)); } }
    put2('mailboxes', .2 - w / 2 + 1, d / 2 + .62, 0, .8); const back = z > 40 ? -1 : garden ? -1 : 0; if (!back) continue;
    // behind the house: apple trees, a shed, and whatever this family likes
    const gz = -d / 2 - .8; put2('appletree', -w / 2 + 1.1, gz + .3, i, .9); if (z > 40) { put2('appletree', w / 2 - 1, gz - 2.2, i * 2, 1); put2(i % 2 ? 'trampoline' : 'shed', -.6, gz - 1.6, Math.PI); for (let u = -w / 2 + .5; u < w / 2; u++) put2('hedge', u, gz - 4.4); for (const q of [-1, 1]) for (let v = -4; v < 0; v++) put2('hedge', q * w / 2, gz + v, Math.PI / 2); put2('bicycle', 1.6, gz - .6, 1.2); } else if (i % 2) put2('shed', w / 2 - 1.3, gz + .4); else put2('trampoline', w / 2 - 1.3, gz + .2);
  }
  put('bikerack', 28.5, -12.6, 0); put('bikerack', 44, -12.6, 0); auto(31, -9, -Math.PI / 2); auto(37, -9, Math.PI / 2); auto(52.5, 19.8, .02); auto(61.4, 19.9, Math.PI); auto(SIDE.x1 - .8, 8, 0); auto(SIDE.x0 + .8, -3.5, Math.PI); put('bicycle', -9.6, 27.8, .9); put('bicycle', -18.6, 28.5, -.7); put('stroller', -17.2, 28.6, .5);
  keep(26, -13, 47, -9.6); for (const [x, z] of [[-9.3, -.3], [-9.6, 13.9], [45.4, 26], [45.4, 12], [45.4, -.4]]) put('lamp', x, z, Math.PI / 2);
  for (let x = -40; x < 90; x += 11) put('lamp', x, 37.7, Math.PI); for (let x = 1; x < 45; x += 14) put('lamp', x, -2.8, 0); put('flag', -2.2, 27.6); keep(-3.2, 26.6, -1.2, 28.6);
  const board = (x, z, c) => { b.box(x - .03, 0, z - .03, x + .03, 1.75, z + .03, '#8b949b'); b.box(x - .3, 1.3, z + .02, x + .3, 1.9, z + .06, c); }; // crossing signs
  for (const x of [19.7, 24.9]) { board(x, 31.4, '#1f5fa8'); b.tri([x - .2, 1.4, 31.48], [x + .2, 1.4, 31.48], [x, 1.8, 31.48], '#ffffff'); }

  /* ---------- woods and meadows ---------- */
  const ok = (x, z, d) => !(x > -1.4 && x < GX + 1.4 && z > -1.4 && z < 31) && !(z > 28.6 && z < 40.6) && !(z > -20.8 && z < -15.4) && !(inStream(z) && Math.abs(x - stream(z)) < 1 + d) && far(x, z, d);
  const scatter = (n, x0, z0, x1, z1, keys, d, k0 = .8, k1 = 1.35) => { for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (!ok(x, z, d)) continue; keep(x - .3, z - .3, x + .3, z + .3); const key = keys[Math.floor(rnd() * keys.length)], k = k0 + rnd() * (k1 - k0); put(key, x, z, rnd() * 6.28, k, null, height(x, z) - .06 * k); } };
  // rocks smoothed by the ice, half sunk in the grass, as everywhere in Täby
  for (const [x, z, k] of [[-9.5, 4.5, 1.1], [-7.4, 9, .7], [-24, 17.5, 1.7], [-22.6, 18.6, 1], [52, -13, 1.2], [63, 6, 1.6], [64.4, 7.2, .9], [20, -24, 2.4], [22.6, -23, 1.5], [36, -25, 2.8], [39, -24, 1.6], [2, -24, 2], [-20, -26, 2.6], [-1, 47.5, 1.3], [10.5, 53, 1.8], [30.6, 52, 1.6], [51.4, 52, 1.9], [8.9, -13.6, .8]]) { put('rock', x, z, x, k, null, height(x, z) - .16 * k); keep(x - k, z - k * .7, x + k, z + k * .7); }
  scatter(330, X0, -56, X1, -21, ['pine', 'pine', 'pine', 'birch', 'rock'], 1, 1, 1.7); scatter(110, X0, -15, X1, -2, ['birch', 'pine', 'birch'], .8, .7, 1.1); scatter(80, X0, -2, -7, 28.6, ['birch', 'pine', 'birch', 'rock'], .9); scatter(60, 62, -2, X1, 28, ['birch', 'pine', 'birch', 'rock'], .9); scatter(150, X0, 50, X1, 65, ['birch', 'pine', 'pine'], 1.1, .9, 1.5); scatter(40, X0, 40.6, X1, 50, ['birch', 'appletree'], .8, .7, 1);
  const meadow = new Batch(); for (let i = 0; i < 1500; i++) { const x = -30 + rnd() * 100, z = -15 + rnd() * 66; if (!ok(x, z, .25)) continue; const y = height(x, z), k = .5 + noise(x * 2, z * 2) * .9, c = ['#8fcf5c', '#5f9c3c', '#a9cf63', '#5f9c3c', '#8fcf5c', ['#ffffff', '#ffd84a', '#8b6fd0'][Math.floor(noise(z, x) * 2.99)]][i % 6]; for (const a of [-.1, .02, .12]) meadow.tri([x + a - .04, y, z], [x + a + .04, y, z], [x + a * 1.9, y + (.2 + Math.abs(a)) * k, z + .05], c); }
  const grass = new THREE.Mesh(meadow.build(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); grass.receiveShadow = true; scene.add(grass);

  const earth = solid(land, outMat); earth.castShadow = false; scene.add(earth); const ways = solid(flat, outMat); ways.castShadow = false; scene.add(ways); scene.add(solid(b, outMat)); for (const [k, c] of chunks) { const m = solid(c, outMat); m.castShadow = !k.endsWith('s'); scene.add(m); } // the little ones throw no shadow
  // grass blades on the lot; they make room for anything that is built
  const blade = new Batch(); for (const [x, z, h, a] of [[0, 0, .2, .3], [.09, .04, .15, -.4], [-.08, .05, .16, .1]]) blade.tri([x - .035, 0, z], [x + .035, 0, z], [x + a * .15, h, z], '#ffffff');
  const N = 420, tufts = new THREE.InstancedMesh(blade.build(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N), list = [], m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const p = { x: .3 + rnd() * (GX - .6), z: .3 + rnd() * (GZ - .8), k: .7 + rnd() * .8 }; list.push(p); tufts.setColorAt(i, i % 9 ? c.set(i % 2 ? '#8fcf5c' : '#5f9c3c') : c.set(i % 2 ? '#ffffff' : '#ffd84a')); }
  tufts.receiveShadow = true; tufts.frustumCulled = false; scene.add(tufts);

  /* ---------- what moves ---------- */
  const train = new THREE.Mesh(model('train'), MAT); train.castShadow = true; train.rotation.y = Math.PI / 2; train.position.set(-95, .1, -17.9); scene.add(train); let wait = 4, speed = 13; const STOP = PLACES.find(p => p.key === 'station').x;
  const folk = PLACES.filter(p => /tennis|shop|bakery|kiosk|station|crane/.test(p.key));
  return {
    grid,
    refresh() {
      const p = yard.geometry.attributes.position, q = yard.geometry.attributes.normal, k = yard.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = height(x, z), n = slope(x, z, 1, 2.3), t = tone(LAWN, x * 2, y * 2.4, z * 2, 0); p.setY(i, y); q.setXYZ(i, n.x, n.y, n.z); k.setXYZ(i, t.r, t.g, t.b); } p.needsUpdate = q.needsUpdate = k.needsUpdate = true;
      list.forEach((p, i) => { const x = Math.floor(p.x), z = Math.floor(p.z), k = isFloor(0, x, z) || thingAt(0, x, z) || s.paths[x + ',' + z] ? 0 : p.k; m.makeScale(k, k, k).setPosition(p.x, height(p.x, p.z), p.z); tufts.setMatrixAt(i, m); }); tufts.instanceMatrix.needsUpdate = true;
    },
    // the people of the shops, the station and the tennis court; they are not in the simulation
    folk: t => folk.flatMap(p => townsfolk(p.key, t, p.x, p.z, p.rot)),
    update(dt, t, near = 30) {
      tufts.visible = grass.visible = snow.value < .4;
      for (const g of alive) { const m = motion(g.userData.key, t); for (const o of g.children) pose(o, o.userData.p, m?.[o.userData.p.name]); }
      for (let i = 0; i < 60; i++) { let z = -16 + (i * 1.37 + t * .9 * (.8 + i % 5 * .1)) % 82; const x = stream(z) + Math.sin(i * 7.3) * .5; m.makeRotationY(Math.atan((stream(z + .2) - stream(z)) * 5)).setPosition(x, inStream(z) ? water(z) + .012 : -5, z); glint.setMatrixAt(i, m); } glint.instanceMatrix.needsUpdate = true;
      if (wait > 0) { wait -= dt; return; } // the train slows down, stops at Täby, goes on
      const x = train.position.x, left = STOP - x; if (left > 0 && left < 45) speed = Math.max(.6, Math.min(speed, Math.sqrt(left * 3.6))); else speed = Math.min(13, speed + dt * 2.4);
      train.position.x += dt * speed; if (left > 0 && train.position.x >= STOP - .05) { train.position.x = STOP + .01; speed = 0; wait = 7; } if (x > 125) { train.position.x = -95; speed = 13; wait = 22; }
    },
  };
}
