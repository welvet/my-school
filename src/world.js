// The world on screen. Reads logic.js and the simulation, never changes them.
import * as THREE from 'three';
import * as L from './logic.js';
import { ITEMS, OUT, ROOMS } from './data.js';
import { height } from './ground.js';
import { model, parts, motion, pose, People, personHeight, MAT } from './world/art.js';
import { Movers } from './world/movers.js';
import { Batch, Layer, far, inHand, going, at, col, shade, time, snow, dusk, popOutMat, outMat, DROP, TILE } from './world/mesh.js';
import { createBuilding, FH, TOP, SLOPE, CAP, FRONT, IN, stand } from './world/building.js';
import { createPlace } from './world/place.js';
import { createSurprises } from './world/surprises.js';
import { touch, jump, T as TOUCH, createBits } from './world/touch.js'; import { LOOK, LIGHT, C } from './world/look.js'; import { pad, Shade, isRound } from './world/bricks.js'; import { outline } from './world/art.js';
import { createSky } from './world/sky.js';
import { guests } from './world/guests.js'; import { createSeason } from './world/season.js'; import { createHoliday } from './world/holiday.js'; import { createSpray } from './world/spray.js'; import { createDrift } from './world/drift.js'; import { createEggs } from './world/eggs.js'; import { SEASON } from './art/palette.js';
import { emojiMat } from './world/signs.js';
import { createBoards } from './world/chalk.js'; import { createClouds } from './world/clouds.js'; import { createBroken } from './world/broken.js'; import { createHand } from './world/hand.js'; import { onWall, TURN, inside, low as sliced } from './world/hang.js';

const PITCH = 52 * Math.PI / 180, MIN = 13, MAX = 74, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export function createWorld(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = false; let frame = 0, tris = 0;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(LOOK.back); scene.fog = new THREE.Fog(LOOK.fog, 90, 190);
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 260); cam.rotation.x = -PITCH;
  const sun = new THREE.DirectionalLight('#fff', LOOK.power), sky = new THREE.HemisphereLight(LOOK.shade, LOOK.bounce, LOOK.fill); sun.castShadow = true; sun.shadow.mapSize.set(LIGHT.shadow, LIGHT.shadow); sun.shadow.radius = LIGHT.blur; sun.shadow.intensity = LIGHT.dark; sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; scene.add(sun, sun.target, sky);
  const place = createPlace(scene), building = createBuilding(scene), yard = new Layer(scene, popOutMat), sky2 = createSky(scene), people = new People(scene, 260) /* at a festival the parents stay */, eggs = createEggs(scene), chalk = createBoards(scene), clouds = createClouds(scene, f => f * FH + TOP), broken = createBroken(scene), season = createSeason(), drift = createDrift(scene), holiday = createHoliday(scene), spray = createSpray(scene);
  const now = { x: 22, z: 17, y: 0, d: 34 }, goal = { ...now }; let evening = 0, W = 1, H = 1, view = 0, seen = -1, state = null, simNow = null, min = 585, T = 0, lifted = null, liftNow = null, today = null, back = null, yardSig = '', landSig = '', last = { x: 0, z: 0 };

  /* ---------- camera ---------- */
  const limit = () => { goal.d = clamp(goal.d, MIN, MAX); const p = clamp(goal.d * .12, 1, 8); goal.x = clamp(goal.x, p, L.GX - p); goal.z = clamp(goal.z, p * .6, 34 - p); };
  const level = () => view === 'out' ? building.height * .5 : view * FH;
  // Moves the camera so that the school (with its roof, or the storey being viewed) fits between the board and the buttons.
  function fit(least = 28, free = { l: .05, r: .92, t: .13, b: .82 }, one = null) { // one: only this building (or its n)
    const out = view === 'out', y0 = level(), pts = [], f = out ? 0 : view, box4 = c => { const xs = c.map(q => q[0]), zs = c.map(q => q[1]); return [Math.min(...xs) - .5, Math.max(...xs) + 1.5, Math.min(...zs) - .5, Math.max(...zs) + 1.8]; };
    const all = L.buildings().filter(B => !one || B === one || B.n === one), houses = all.some(B => B.height > f) ? all.filter(B => B.height > f) : all; if (!houses.length) return;
    for (const B of houses) { // every building with its own height and roof
      const [a, b, n, m] = box4(B.cells.filter(q => B.height <= f || L.isFloor(f, ...q))), hi = out || B.height <= f ? B.height * FH : view * FH + 1.95; for (const x of [a, b]) { pts.push([x, 0, m], [x, hi, n], [x, hi, out ? m : n]); } if (out && L.wallsDone(0, B)) { const top = hi + Math.min(CAP, (m - n) / 2, (b - a) / 2) * SLOPE; pts.push([a + 4, top, n + 4], [b - 4, top, n + 4]); if (B.main) pts.push([(a + b) / 2, top + 3.6, (n + m) / 2]); } }
    const mx = pts.map(q => q[0]), mz = pts.map(q => q[2]), a = Math.min(...mx), b = Math.max(...mx), n = Math.min(...mz), m = Math.max(...mz);
    const tan = Math.tan(Math.PI / 12), sp = Math.sin(PITCH), cp = Math.cos(PITCH), wx = free.r + free.l - 1, wy = 1 - free.t - free.b; let x = (a + b) / 2, z = (n + m) / 2;
    for (let d = Math.max(MIN, least); ; d *= 1.03) { let box; for (let i = 0; i < 9; i++) { box = [9, -9, 9, -9]; for (const [X, Y, Z] of pts) { const e = d - (Y - y0) * sp - (Z - z) * cp, sx = (X - x) / (e * tan * cam.aspect), sy = ((Y - y0) * cp - (Z - z) * sp) / (e * tan); box = [Math.min(box[0], sx), Math.max(box[1], sx), Math.min(box[2], sy), Math.max(box[3], sy)]; }
        x += ((box[0] + box[1]) / 2 - wx) * d * tan * cam.aspect; z -= ((box[2] + box[3]) / 2 - wy) * d * tan / sp; }
      if (d >= MAX || box[1] - box[0] <= 2 * (free.r - free.l) && box[3] - box[2] <= 2 * (free.b - free.t)) { goal.x = x; goal.z = z; goal.d = Math.min(d, MAX); return; } }
  }
  function aim() { cam.position.set(now.x, now.y + Math.sin(PITCH) * now.d, now.z + Math.cos(PITCH) * now.d); const n = Math.max(1, Math.round(now.d * .1)); if (n !== cam.near) { cam.near = n; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); } // nothing comes nearer than that, and thin things far away do not flicker
  // Weak graphics (the kind inside a processor) start with fewer pixels and draw shadows every second picture. After that the ratio changes at most a few times and only down:
  // when most pictures of four seconds came too slowly. If a step did not help (a slow screen, a busy computer) it is taken back and nothing more is tried.
  const info = R.getContext().getExtension('WEBGL_debug_renderer_info'), chip = info ? R.getContext().getParameter(info.UNMASKED_RENDERER_WEBGL) : '', weak = /Radeon\(TM\) Graphics|Radeon Graphics|Vega \d|Intel|SwiftShader|llvmpipe|Mali|Adreno/i.test(chip) && !/Arc\(TM\) [AB]\d/i.test(chip);
  let fine = weak ? 1.5 : 2, lazy = weak ? 2 : 1, lastT = 0, pics = [], before = 0, wasFine = 0, still = 300, tuning = true;
  function pace() { const t = performance.now(), d = t - lastT; lastT = t; if (!tuning || d > 120 || still-- > 0) return; pics.push(d); if (pics.length < 240) return; pics.sort((a, b) => a - b); const mid = pics[120]; pics = [];
    if (wasFine && mid > before * .92) { fine = wasFine; tuning = false; return resize(); } wasFine = 0; const now = Math.min(devicePixelRatio || 1, fine); if (mid < 19) return; if (now <= 1) { lazy = 2; tuning = false; return; } wasFine = now; before = mid; fine = now > 1.5 ? 1.5 : now > 1.25 ? 1.25 : 1; still = 60; resize(); }
  function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; if (weak) fine = Math.min(fine, Math.max(1, Math.sqrt(2.4e6 / (W * H)))); R.setPixelRatio(Math.min(devicePixelRatio || 1, fine)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); aim(); }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), P = new THREE.Vector3(), V = new THREE.Vector3();
  const shoot = (px, py) => { ray.setFromCamera(v2.set(px / W * 2 - 1, 1 - py / H * 2), cam); return ray.ray; };
  const onPlane = (r, y) => { const t = (y - r.origin.y) / r.direction.y; return [r.origin.x + r.direction.x * t, r.origin.z + r.direction.z * t]; };
  const project = (x, y, z) => { P.set(x, y, z).project(cam); return { px: (P.x + 1) / 2 * W, py: (1 - P.y) / 2 * H }; };
  const up = (x, z, f = 0) => f ? f * FH : height(x, z); // where feet stand
  const onLand = r => { let p = onPlane(r, TOP); for (let i = 0; i < 4; i++) p = onPlane(r, height(...p) + TOP); return p; };
  function ground(px, py) { const f = view === 'out' ? 0 : view, r = shoot(px, py), [wx, wz] = f ? onPlane(r, f * FH + TOP) : onLand(r); return last = { x: Math.floor(wx), z: Math.floor(wz), wx, wz, f }; }

  /* ---------- what is under the mouse ---------- */
  const feet = a => a.y + (a.inside || a.f ? 0 : height(a.x, a.z));
  const visible = a => { if (a.hidden || a.covered) return false; if (!a.inside) return true; if (view === 'out') return false; const d = a.y - view * FH; return d > -1 && d < 1.7; };
  const tall = {}, top = t => tall[t] ??= (model(t).computeBoundingBox(), model(t).boundingBox.max.y);
  // the wall thing whose picture is under the mouse; the one nearest to the child wins
  function hungAt(px, py, f) {
    let best = null; for (const w of L.s.wall) if (w.f === f && !(best && best.z > w.z)) {
      const inner = inside(w), low = sliced(w), m = onWall(w, f * FH, inner, inner ? IN : FRONT), g = model(w.t); if (!g.boundingBox) g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, q = [1e9, -1e9, 1e9, -1e9];
      for (const X of [a.x, b.x]) for (const Y of low ? [w.dz ? .4 : .7, w.dz ? .65 : 1] : [a.y, b.y]) for (const Z of [a.z, b.z]) { const p = V.set(X, Y, Z).applyMatrix4(m), s = project(p.x, p.y, p.z); q[0] = Math.min(q[0], s.px); q[1] = Math.max(q[1], s.px); q[2] = Math.min(q[2], s.py); q[3] = Math.max(q[3], s.py); }
      if (px > q[0] - 3 && px < q[1] + 3 && py > q[2] - 3 && py < q[3] + 3) best = w;
    } return best;
  }
  // broken things say so, whether the thing or its sign is under the mouse
  function hit(px, py) {
    const id = broken.over(px, py, project, H / (2 * Math.tan(Math.PI / 12) * now.d)), o = id != null && placed(id), h = o ? { kind: o.dx != null ? 'hang' : L.s.out.includes(o) ? 'out' : 'item', id, room: L.roomAt(o.f || 0, o.x, o.z) || null } : touched(px, py);
    if (['item', 'out', 'hang'].includes(h.kind) && L.isBroken(h.id)) h.broken = true; if (o) h.sign = true; broken.point(h.broken ? h.id : null); return h;
  }
  const placed = id => L.s.items.find(o => o.id === id) || L.s.out.find(o => o.id === id) || L.s.wall.find(o => o.id === id);
  // where a thing is drawn: its matrix, the pivot of its piece (see building.js, buildYard) and on which side of the wall it hangs
  function drawnAt(o) {
    if (o.id === lifted) return null; const f = o.f || 0; if (o.dx != null) { const c = L.wallMiddle(o), y = f * FH, inner = inside(o), n = [-o.dx, -o.dz], lies = o.dz > 0 || o.t === 'door'; return { W: onWall(o, y, inner, inner ? IN : FRONT), x: c.x, y: y + .5, z: c.z, f, out: false, side: lies ? [0, 0, 1] : [n[0], n[1], -(c.x * n[0] + c.z * n[1])] }; }
    if (L.s.out.includes(o)) { const [x, z] = mid(o), y = height(x, z) + .012; return { W: at(x, y, z, (o.rot || 0) * TURN).clone(), x, y, z, f, out: true }; }
    const [x, z] = stand(o), y = f * FH + TOP + .01; return { W: at(x, y, z, (o.rot || 0) * TURN).clone(), x, y, z, f, out: false };
  }
  function touched(px, py) {
    const no = { kind: null, id: null, room: null }; let best = null, bd = 1e9; const u = H / (2 * Math.tan(Math.PI / 12) * now.d), c = clouds.over(px, py, project, u); if (c) return { ...no, kind: 'cloud', id: c.id, room: L.roomAt(c.f, Math.floor(c.x), Math.floor(c.z)) || null };
    for (const a of simNow?.agents || []) if (visible(a)) { const h = personHeight(a), y = feet(a), p = project(a.x, y, a.z), q = project(a.x, y + h, a.z), t = clamp((py - p.py) / (q.py - p.py || 1), 0, 1), d = Math.hypot(px - mix(p.px, q.px, t), py - mix(p.py, q.py, t)); if (d < Math.max(9, u * .27) && d < bd) { bd = d; best = a; } }
    if (best) return { ...no, kind: 'agent', id: best.id };
    for (const l of L.s.litter) if (litterSeen(l)) { const p = project(l.x, up(l.x, l.z, l.f), l.z), d = Math.hypot(px - p.px, py - p.py); if (d < Math.max(14, u * .35) && d < bd) { bd = d; best = l; } }
    if (best) return { ...no, kind: 'litter', id: best.id };
    const r = shoot(px, py), f = view === 'out' ? 0 : view;
    if (view !== 'out') { const w = hungAt(px, py, f); if (w) return { kind: 'hang', id: w.id, room: L.roomAt(f, w.x, w.z) || L.roomAt(f, w.x + w.dx, w.z + w.dz) || null }; }
    for (let h = 2; h > -.01; h -= .1) { const [x, z] = onPlane(r, f * FH + h + (f ? 0 : height(...onLand(r)))).map(Math.floor), t = L.thingAt(f, x, z), inn = L.isFloor(f, x, z); if (t && !(inn && view === 'out') && top(t.t) >= h - .05) return { kind: ITEMS[t.t] ? 'item' : 'out', id: t.id, room: L.roomAt(f, x, z) || null }; }
    const [x, z] = (f ? onPlane(r, f * FH + TOP) : onLand(r)).map(Math.floor), q = view !== 'out' && L.roomAt(f, x, z); if (q) return { kind: 'room', id: q.id, room: q };
    if (f && !L.isFloor(f, x, z)) { const [a, c] = onLand(r).map(Math.floor), t = !L.isFloor(0, a, c) && L.thingAt(0, a, c); if (t) return { kind: 'out', id: t.id, room: null }; }
    return no;
  }

  /* ---------- things outside: standing ones in one mesh, moving parts apart ---------- */
  const mid = o => { const [w, d] = L.dims(o.t, o.rot || 0); return [o.x + w / 2, o.z + d / 2]; };
  const sight = new THREE.Frustum(), PM = new THREE.Matrix4(), toSun = new THREE.Vector3(), ball = new THREE.Sphere();
  const yardMovers = new Movers(scene), box = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; };
  // a path: a bed of gravel with round ends where it stops, fat stones on it
  const way = (x, z) => !!L.s.paths[x + ',' + z] || L.isFloor(0, x, z), trodden = (x, z) => [way(x - 1, z), way(x + 1, z), way(x, z - 1), way(x, z + 1)].map(Number).join('');
  function paving(b, x, z) {
    const [w, e, n, s] = [way(x - 1, z), way(x + 1, z), way(x, z - 1), way(x, z + 1)], g = .04, x0 = x - (w ? 0 : g), x1 = x + 1 + (e ? 0 : g), z0 = z - (n ? 0 : g), z1 = z + 1 + (s ? 0 : g), R = .3, P = outline([[x0, z0, w || n ? .001 : R], [x1, z0, e || n ? .001 : R], [x1, z1, e || s ? .001 : R], [x0, z1, w || s ? .001 : R]], R), c = col(shade(C.path, .93)), a = b.n;
    b.vert(x + .5, height(x + .5, z + .5) + .024, z + .5, 0, 1, 0, c); for (let [px, pz, nx, nz] of P) { const wob = Math.sin(px * 2.3 + pz * 1.7) * .06; if (n || s) px += wob; if (w || e) pz += wob; b.vert(px, height(px, pz) + .024, pz, 0, 1, 0, c); const o = (nx > .5 && e || nx < -.5 && w || nz > .5 && s || nz < -.5 && n) ? 0 : .07; b.vert(px + nx * o, height(px, pz) - .02, pz + nz * o, nx * .8, .6, nz * .8, c); }
    for (let i = 0; i < P.length; i++) { const p = a + 1 + i * 2, q = a + 1 + (i + 1) % P.length * 2; b.idx.push(a, q, p, p, q, p + 1, q, q + 1, p + 1); }
    const h = q => Math.abs(Math.sin(x * 12.9 + z * 78.2 + q * 5.1) * 437.5) % 1, k = Math.floor(h(9) * 4); // no two stones lie alike
    [[.27, .25, .4], [.75, .28, .3], [.24, .76, .3], [.7, .73, .42]].forEach(([u, v, W], i) => { const U = (k % 2 ? 1 - u : u) + (h(i) - .5) * .1, V = v + (h(i + 4) - .5) * .13; pad(b, W + Math.floor(h(i + 2) * 3) * .04, .06, .34 + Math.floor(h(i + 6) * 3) * .035, x + U, height(x + U, z + V) + .004, z + V, LOOK.stones[(i + k) % 4], { r: .024, R: .14, n: 1, nR: 3, ry: (h(i + 7) - .5) * .55 }); }); b.now.b = b.n;
  }
  // how high the earth is where something lies: a new house levels it, and what lies there goes along
  const lie = () => { let n = 0, i = 0; const add = (x, z) => { n += height(x, z) * (1 + ++i % 97); }; for (const k in L.s.paths) { const [x, z] = k.split(',').map(Number); add(x, z); add(x + 1, z); add(x, z + 1); add(x + 1, z + 1); } for (const o of L.s.out) add(...mid(o)); return n.toFixed(4); };
  function buildYard(animate) {
    const b = new Batch(), list = []; b.shade = new Shade();
for (const k in L.s.paths) { const [x, z] = k.split(',').map(Number); b.piece('q' + k + trodden(x, z), x + .5, height(x + .5, z + .5), z + .5, TILE).low(); paving(b, x, z); }
    for (const o of L.s.out) if (o.id !== lifted) { const [x, z] = mid(o), y = height(x, z) + .012, rot = (o.rot || 0) * TURN; const B = box(o.t), c = Math.cos(rot), q = Math.sin(rot), u = (B.min.x + B.max.x) / 2, v = (B.min.z + B.max.z) / 2, tree = B.max.y > 1.4 && o.t === 'tree', w = tree ? .5 : Math.min(B.max.x - B.min.x, 3.6), d = tree ? .5 : Math.min(B.max.z - B.min.z, 3.6); b.piece(`y${o.id}:${o.x},${o.z},${o.rot || 0}`, x, y, z, DROP).who(o.id, rot, Math.min(1.2, Math.hypot(B.max.x - B.min.x, B.max.z - B.min.z) / 2.6)).geo(model(o.t, null, o.id), at(x, y, z, rot)); if (B.max.y > .12 && (B.max.x - B.min.x) * (B.max.z - B.min.z) < 9) b.shade.under(x + u * c + v * q, (a, e) => height(a, e) + .012, z - u * q + v * c, w, d, rot, tree ? .75 : 1, tree ? .5 : LIGHT.reach, tree || isRound(model(o.t))); list.push({ id: o.id, key: o.t, m: at(x, y, z, rot).clone() }); }
    guests().snowmen.forEach((q, i) => { const y = height(q.x, q.z); b.piece(`snowman${i}:${q.x},${q.z}`, q.x, y, q.z, DROP, i * .15).geo(model('snowman'), at(q.x, y + .012, q.z, q.rot)); });
    yard.set(b, animate); yardMovers.set(list, animate, yard.fates);
  }

  let elk = null; // the live moose of today: it turns its head end slowly and is not impressed
  function drawGuests(dt) {
    const g = L.s.today ? guests().moose : null; if (g && !elk) { elk = new THREE.Mesh(model('elk'), MAT); elk.castShadow = elk.receiveShadow = true; elk.userData.k = 0; scene.add(elk); } if (!elk) return;
    const u = elk.userData; u.k = clamp(u.k + dt * (g ? 2 : -3), 0, 1); elk.visible = u.k > 0; if (g) { elk.position.set(g.x, height(g.x, g.z), g.z); u.rot = g.rot; } elk.scale.setScalar(Math.max(.001, ease(u.k))); elk.rotation.y = (u.rot || 0) + Math.sin(T * .35) * .22; elk.scale.y *= 1 + Math.sin(T * 1.7) * .012;
  }

  /* ---------- litter and vehicles ---------- */
  const litterSeen = l => view === 'out' ? !L.isFloor(l.f, Math.floor(l.x), Math.floor(l.z)) : l.f === view || l.f === 0 && !L.isFloor(0, Math.floor(l.x), Math.floor(l.z));
  const litter = {}, LM = new THREE.Matrix4(), born = new Map();
  for (const k of ['paper', 'peel', 'can']) { const m = litter[k] = new THREE.InstancedMesh(model('litter:' + k), MAT, 120); m.count = 0; m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  function drawLitter() { for (const k in litter) litter[k].count = 0; for (const l of L.s.litter) { const m = litter[l.kind] || litter.paper; if (!litterSeen(l) || m.count >= 120) continue; if (!born.has(l.id)) born.set(l.id, T); m.setMatrixAt(m.count++, LM.copy(at(l.x, up(l.x, l.z, l.f) + TOP, l.z, l.id * 2.4, clamp((T - born.get(l.id)) / .2, .01, 1)))); } for (const k in litter) litter[k].instanceMatrix.needsUpdate = true; }
  const cars = new Map(), jumps = new Map(); // id or mesh -> when it was clicked
  const heard = new WeakSet(); let say = () => {};
  function hop(id) { const i = L.s.items.find(q => q.id === id), o = !i && L.s.out.find(q => q.id === id), p = i ? stand(i) : o ? mid(o) : null; if (p) touch.jump(p[0], p[1]); else if (cars.has(id)) jumps.set(id, T); else return false; return true; }
  function pokeCloud(px, py) { const c = clouds.over(px, py, project, H / (2 * Math.tan(Math.PI / 12) * now.d)); if (c) { clouds.poke(c); say('hop'); } return !!c; }
  // what belongs to the town and not to the school: neighbours, their dog, their cars
  function pokeTown(px, py) {
    const u = H / (2 * Math.tan(Math.PI / 12) * now.d); let best = null, bd = 1; const near = (key, x, y, z, r) => { const p = project(x, y, z), d = Math.hypot(p.px - px, p.py - py) / Math.max(16, u * r); if (d < bd) { bd = d; best = key; } };
    for (const a of [...(simNow?.gate?.folk || []), ...place.folk(T, season.id), ...holiday.folk.filter(a => !a.hidden)]) near(a.id, a.x, (a.top ?? a.y + height(a.x, a.z)) + .6, a.z, .55); for (const m of place.walkers) near(m, m.position.x, m.position.y + .3, m.position.z, .5); for (const m of place.parked) near(m, m.position.x, m.position.y + .5, m.position.z, 1.1);
    if (!best) return false; jumps.set(best, T); say('hop'); return true;
  }
  function jumping(folk) { if (!jumps.size) return; for (const [k, t] of jumps) { const j = jump(T - t); if (k.isMesh) { if (place.walkers.includes(k)) k.position.y += j.up; else { k.position.y = height(k.position.x, k.position.z) + .04 + j.up; k.scale.set(j.w, j.s, j.w); } } else { const a = folk.find(a => a.id === k); if (a) a.y += j.up; } if (T - t > TOUCH.jump) jumps.delete(k); } }
  function drawCars(list) {
    for (const v of list) { let m = cars.get(v.id); if (!m) { m = new THREE.Mesh(tinted(v), outMat); m.castShadow = m.receiveShadow = true; cars.set(v.id, m); scene.add(m); } m.visible = !v.hidden; const j = jump(T - (jumps.get(v.id) ?? -9)); m.scale.set(j.w, j.s, j.w); m.position.set(v.x, height(v.x, v.z) + j.up, v.z); m.rotation.y = v.rot || 0; }
    if (cars.size > list.length) for (const [id, m] of cars) if (!list.some(v => v.id === id)) { scene.remove(m); cars.delete(id); }
  }
  const tinted = v => model('v:' + v.kind, v.color);

  /* ---------- little pictures that float up ---------- */
  const icons = [];
  function fx(icon, x, y, z, f = 0) { if (icons.length > 40) scene.remove(icons.shift()); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiMat(icon), depthTest: false, transparent: true, toneMapped: false })); if (!f) y += height(x, z); m.position.set(x, y, z); m.userData = { t: 0, y, f }; m.renderOrder = 9; icons.push(m); scene.add(m); }
  function drawFx(dt) { for (let i = icons.length; i--;) { const m = icons[i], u = m.userData; u.t += dt; const k = u.t / 1.6; if (k >= 1) { scene.remove(m); m.material.dispose(); icons.splice(i, 1); continue; }
    const q = Math.min(1, u.t / .22) * (1 + .25 * Math.max(0, 1 - u.t / .35)), size = clamp(now.d * .017, .42, 1.1); m.scale.setScalar(size * q); m.position.y = u.y + .3 + ease(k) * 1.1; m.material.opacity = k > .7 ? (1 - k) / .3 : 1; m.visible = view === 'out' ? !u.f && !L.isFloor(0, Math.floor(m.position.x), Math.floor(m.position.z)) : u.f === view || !u.f && !L.isFloor(0, Math.floor(m.position.x), Math.floor(m.position.z)); } }
  const ease = t => 1 - (1 - t) ** 2;

  /* ---------- what the tool in the hand would do ---------- */
  const hand = createHand(scene, up), drawBits = createBits(scene, [C.white, C.woodLight, C.path]), grid = place.grid; let stepsWas = 0, handSig = '', gridOn = false, openNow = '', opened = '', heldNow = '', held = '';
  // the walls between a room and the piece that would make it bigger
  const between = ({ plan: p, f = 0 }) => { const r = p.ok && p.grow && L.s.rooms.find(q => q.id === p.grow); return r ? p.list.flatMap(([x, z]) => [[0, 1], [1, 0], [-1, 0], [0, -1]].filter(([a, c]) => L.inRoom(r, x + a, z + c)).map(([a, c]) => f + L.edgeKey(x, z, a, c))).join('|') : ''; };
  // the thing in the hand, if it changes the wall behind it
  const against = ({ key: t, plan: p, f = 0 }) => { const D = ITEMS[t]; return !D || p.e || p.x == null || !(D.place === 'wall' ? p.dx != null : D.hang) ? '' : JSON.stringify({ id: 'held', t, f, x: p.x, z: p.z, bad: !p.ok, ...D.place === 'wall' ? { dx: p.dx, dz: p.dz } : { rot: p.rot || 0 } }); };
  function ghost(g) {
    // where no wall can take it, a wall thing is shown red at its old place and does not vanish from the hand
    if (g?.tool === 'move' && g.plan && !g.plan.ok && g.plan.dx == null) { const w = L.s.wall.find(q => q.id === g.id && q.f === (g.f || 0)); if (w) g = { ...g, plan: { ...g.plan, x: w.x, z: w.z, dx: w.dx, dz: w.dz } }; }
    const sig = g && g.plan ? JSON.stringify([g, last.x, last.z, L.version]) : ''; gridOn = !!g && ['floor', 'room', 'shrink', 'out', 'item', 'wall', 'move'].includes(g.tool) && (g.f || 0) === 0; liftNow = g?.tool === 'move' ? g.id ?? g.plan?.id ?? null : null; if (sig === handSig) return; handSig = sig; openNow = sig ? between(g) : ''; heldNow = sig ? against(g) : '';
    hand.show(sig ? g : null, last);
  }

  /* ---------- a thing under the mouse rises a little ---------- */
  let hovered = null, over = null, encore = 2;
  function hovering(dt) { const v = touch.uniforms.uHover.value; if (over !== hovered) { v.z = Math.max(0, v.z - dt / TOUCH.hover.s * 2); if (!v.z) { over = hovered; const i = L.s.items.find(q => q.id === over), o = !i && L.s.out.find(q => q.id === over), w = !i && !o && L.s.wall.find(q => q.id === over), p = i ? stand(i) : o ? mid(o) : w ? [L.wallMiddle(w).x, L.wallMiddle(w).z] : null; p ? v.set(p[0], p[1], 0, 0) : v.set(-99, 0, 0, 0); } } else if (over != null && !hand.held) v.z += (1 - v.z) * (1 - Math.exp(-dt / (TOUCH.hover.s / 3))); else v.z = 0; }
  // children nearby look at what is carried past them
  const watch = all => { const h = hand.held; if (!h || h.x == null) return; for (const a of all) if (a.kind === 'kid' && (a.anim === 'idle' || a.anim === 'stand') && Math.abs(a.x - h.x) < 4 && Math.abs(a.z - h.z) < 4) a.rot = Math.atan2(h.x - a.x, h.z - a.z); };

  /* ---------- light: low northern sun going from east to west behind the camera ---------- */
  const QS = Object.fromEntries(Object.entries(SEASON).map(([k, c]) => [k, new THREE.Color(c)])), BACK = new THREE.Color(LOOK.back), FOG = new THREE.Color(LOOK.fog), K = Object.fromEntries(['sun', 'sunEarly', 'sunLate', 'shade', 'night', 'moon', 'bounce'].map(k => [k, new THREE.Color(LOOK[k])]));
  // the air of the season: cool in winter, golden in autumn
  function air() {
    const q = season.now, c = q.cold, g = q.gold, rain = q.rain * shower(); sun.color.lerp(QS.sunAutumn, g * .4).lerp(QS.sunWinter, c * .8); sky.color.lerp(QS.shadeAutumn, g * .6).lerp(QS.shadeWinter, c * .8); sky.groundColor.lerp(QS.bounceWinter, c * .55); sun.intensity *= 1 - .22 * rain - .1 * q.fall * c;
    scene.background.copy(BACK).lerp(QS.backAutumn, g).lerp(QS.backSpring, q.mild).lerp(QS.backWinter, c); scene.fog.color.copy(FOG).lerp(QS.fogAutumn, g).lerp(QS.fogWinter, c);
  }
  const shower = () => clamp(Math.sin(T * .07) * 3 + 1.6, 0, 1); // rain comes and goes
  function light(dt, clock) {
    const want = clock?.on ? clock.min : 585; min += (want - min) * (1 - Math.exp(-dt * 1.5)); const t = clamp((min - 450) / 450, 0, 1), az = mix(LIGHT.east, LIGHT.west, t), rise = Math.sin(t * Math.PI), el = mix(LIGHT.low, LIGHT.high, rise);
    sun.color.copy(K.sun).lerp(t < .5 ? K.sunEarly : K.sunLate, clamp(Math.abs(t - .5) ** 1.6 * 2.6, 0, 1)); sun.intensity = LOOK.power * mix(LIGHT.dawn, LIGHT.noon, rise) * (1 - LIGHT.duskSun * dusk.value); sun.color.lerp(K.moon, dusk.value * .8); sky.intensity = LOOK.fill * (1 - LIGHT.duskFill * dusk.value); sky.color.copy(K.shade).lerp(K.night, dusk.value); sky.groundColor.copy(K.bounce).lerp(K.night, dusk.value * .6);
    air(); const s = Math.min(40, 12 * 1.25 ** Math.ceil(Math.log(Math.max(1, now.d * .55 / 12)) / Math.log(1.25) - .01)), tx = s * 2 / LIGHT.shadow; sun.shadow.camera.left = sun.shadow.camera.bottom = -s; sun.shadow.camera.right = sun.shadow.camera.top = s; sun.shadow.camera.near = 1; sun.shadow.camera.far = 150; sun.shadow.camera.updateProjectionMatrix();
    const cx = Math.round(now.x / tx / 8) * tx * 8, cz = Math.round((now.z - 2) / tx / 8) * tx * 8; sun.target.position.set(cx, now.y, cz); sun.position.set(cx + Math.sin(az) * Math.cos(el) * 70, now.y + Math.sin(el) * 70, cz + Math.cos(az) * Math.cos(el) * 70);
  }

  const fun = createSurprises(scene, { project, canvas }); // squirrels, balloons, an ice cream van

  /* ---------- a frame ---------- */
  const out = {
    get view() { return view; },
    setView(v) { const was = view; view = v; building.setView(v); handSig = null; ghost(null); if (was === v || !L.s) return;
      if (v === 'out') { back = { x: goal.x, z: goal.z, d: goal.d }; fit(); back.fit = { x: goal.x, z: goal.z, d: goal.d }; } // the whole school, then back to where the child was
      else if (was === 'out' && back) { if (Math.abs(goal.x - back.fit.x) + Math.abs(goal.z - back.fit.z) + Math.abs(goal.d - back.fit.d) < 1) { goal.x = back.x; goal.z = back.z; goal.d = back.d; } back = null; } },
    render(dt, sim) {
      dt = Math.min(dt, .1); T += dt; time.value = T; if (sim && simNow !== sim && !heard.has(sim)) { heard.add(sim); sim.on?.('clean', e => clouds.clean(e, sim)); } simNow = sim; if (!L.s) return;
      const fresh = state !== L.s, news = fresh || seen !== L.version || lifted !== liftNow || opened !== openNow || today !== L.s.today, changed = news || held !== heldNow; if (changed) { held = heldNow; building.hold(held ? JSON.parse(held) : null); }
      if (news) { if (fresh) born.clear(); lifted = liftNow; inHand(lifted); const steps = L.undoData(1e9).length; going.back = steps < stepsWas; stepsWas = steps; if (going.back) touch.uniforms.uRed.value = 0; today = L.s.today; building.lift(lifted); opened = openNow; building.open(opened ? opened.split('|') : []); const y = JSON.stringify([L.s.out, L.s.paths, lifted, guests().snowmen, lie()]); if (fresh || y !== yardSig) { yardSig = y; buildYard(true); } const land = JSON.stringify([L.s.floors[0].cells, L.s.out, L.s.paths]); if (fresh || land !== landSig) { landSig = land; place.refresh(); } state = L.s; seen = L.version; }
      broken.update(L.broken(), drawnAt, placed, { view, far: now.d, version: L.version + ':' + (lifted ?? ''), fresh, sim, seenBy: visible, stars: clouds.burst, high: building.heightAt });
      building.update(dt, changed, fresh, now.d, sim?.agents, !news); season.update(dt, sim?.clock); place.update(dt, T, now.d, season.now); goal.y = level(); drawGuests(dt); const party = sky2.update(dt, now.x, now.y, now.z, now.d); evening += ((document.querySelector('.dusk.on') ? 1 : 0) - evening) * (1 - Math.exp(-dt * 2)); dusk.value = Math.max(party, evening); // the interface lays its lilac veil: then it is evening here too
      const k = 1 - Math.exp(-dt * 9); for (const i in now) now[i] += (goal[i] - now[i]) * k; aim(); light(dt, sim?.clock); { const q = season.now; drift.update(T, now, { snow: q.fall, leaf: q.falling, petal: q.petals, rain: q.rain * shower() }, view, FH, H * R.getPixelRatio() / (2 * Math.tan(Math.PI / 12))); }
      if (sim) fun.update(dt, sim, { cam: { x: now.x, z: now.z, d: now.d, aspect: W / H }, eye: cam.position, view, top: building.top, tool: !!hand.busy, season: season.id, ahead: t => place.ahead(T + t) }); { const day = season.kind === 'holiday' ? season.id : null; holiday.update(dt, T, day, 0); const show = day && holiday.shows[day]; if (show && !fun.running.some(r => r.key === show) && (encore -= dt) < 0) { encore = 9; fun.show(show); } }
      eggs.update(dt, sim?.feast?.eggs); sim?.gate?.step(dt); const all = [...(sim?.agents || []), ...(sim?.gate?.folk || []), ...fun.folk, ...place.folk(T, season.id), ...holiday.folk], own = all.map(a => a.wear), flat = all.map(a => a.y), turned = all.map(a => a.rot); watch(all); // the simulation is flat: lift everybody for the picture only
      for (const a of all) { a.y = a.top ?? feet(a); if (!a.wear && !a.inside) a.wear = season.id; /* whoever is outdoors is dressed for the season */ if (a.bike) a.bike.y = height(a.bike.x, a.bike.z); } jumping(all); people.update(all, T, visible); spray(all, T, visible); clouds.update(dt, sim, view, visible); all.forEach((a, i) => { a.y = flat[i]; a.rot = turned[i]; a.wear = own[i]; });
      const used = new Set(), told = id => sim?.moving?.[id]; for (const a of all) if (a.place?.thing) used.add(a.place.thing.id);
      const busy = (id, key, p) => used.has(id) || key === 'door' && all.some(a => !a.hidden && Math.abs(a.x - p.x) < .8 && Math.abs(a.z - p.z) < .8 && Math.abs(a.y - p.y) < 1); yardMovers.update(told, busy); building.movers(told, busy); chalk.update(sim?.boards, view, lifted); drawCars(sim?.vehicles || []); drawLitter(); drawFx(dt);
      hand.pulse(T, dt); drawBits(); hovering(dt); grid.material.opacity += ((gridOn && view === 0 ? .3 : 0) - grid.material.opacity) * k; grid.visible = grid.material.opacity > .01;
      cam.updateMatrixWorld(); sight.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); toSun.subVectors(sun.position, sun.target.position).normalize(); for (const m of place.casters) { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); ball.copy(g.boundingSphere); if (m.userData.reach) ball.center.add(m.userData.reach); ball.center.addScaledVector(toSun, -4); ball.radius += 4; m.castShadow = sight.intersectsSphere(ball); } // houses out of sight need no shadow
      far.on = now.d > 40; pace(); R.shadowMap.needsUpdate = ++frame % ((now.d < 45 ? lazy : 3) + (weak && view === 'out' && season.now.snow + season.now.wet > .01 ? 1 : 0)) === 0; R.info.reset(); R.render(scene, cam); tris += (R.info.render.triangles - tris) * .1; // from far away shadows may be two pictures old
    },
    hover: h => { hovered = h?.id ?? null; }, nope: () => hand.nope(), surprises: fun, hop, poke: (px, py) => fun.poke(px, py) || pokeCloud(px, py) || pokeTown(px, py), onSound: f => { say = f; fun.onSound(f); }, // the interface says: the mouse is over this thing; a click where it may not land
    season: (id, day, kind) => season.set(id, day, kind), // for the preview pages: world.season('winter', 5); without a season the calendar counts again
    scene, renderer: R, sun, ground, hit, ghost, fx, resize, people, fit, fireworks: s => sky2.fireworks(s),
    pan(dx, dz) { goal.x += dx; goal.z += dz; limit(); },
    zoom(k, px, py) { const d0 = goal.d; goal.d = clamp(goal.d / k, MIN, MAX); if (px != null) { const [wx, wz] = onPlane(shoot(px, py), goal.y), q = 1 - goal.d / d0; goal.x += (wx - goal.x) * q; goal.z += (wz - goal.z) * q; } limit(); },
    focus(x, z) { goal.x = x; goal.z = z; limit(); },
    look(x, z, d) { Object.assign(goal, { x, z, d }); out.jump(); }, // for pictures: anywhere, also outside the fence
    jump() { Object.assign(now, goal, { y: goal.y = level() }); aim(); },
    toScreen: (x, y, z) => project(x, y < FH && !L.isFloor(0, Math.floor(x), Math.floor(z)) ? y + height(x, z) : y, z),
    stats: () => ({ calls: R.info.render.calls, triangles: Math.round(tris), geometries: R.info.memory.geometries, distance: now.d }),
  };
  resize(); addEventListener('resize', resize); return out;
}
