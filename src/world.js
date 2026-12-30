// The world on screen. Reads logic.js and the simulation, never changes them.
import * as THREE from 'three';
import * as L from './logic.js';
import { ITEMS, OUT, ROOMS } from './data.js';
import { model, parts, People, personHeight, MAT } from './world/art.js';
import { Batch, Layer, at, solid, time, DROP, TILE } from './world/mesh.js';
import { createBuilding, FH, TOP } from './world/building.js';
import { createPlace } from './world/place.js';
import { emojiMat } from './world/signs.js';

const PITCH = 52 * Math.PI / 180, MIN = 13, MAX = 74, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export function createWorld(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfe6ee'); scene.fog = new THREE.Fog('#cfe3e2', 90, 190);
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 260); cam.rotation.x = -PITCH;
  const sun = new THREE.DirectionalLight('#fff', 2.6), sky = new THREE.HemisphereLight('#dcecff', '#c9b58e', 1.55); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target, sky);
  const place = createPlace(scene), building = createBuilding(scene), yard = new Layer(scene), people = new People(scene, 160);
  const now = { x: 22, z: 17, y: 0, d: 34 }, goal = { ...now }; let W = 1, H = 1, view = 0, seen = -1, state = null, simNow = null, min = 585, T = 0, yardSig = '', last = { x: 0, z: 0 };

  /* ---------- camera ---------- */
  const limit = () => { goal.d = clamp(goal.d, MIN, MAX); const p = clamp(goal.d * .12, 1, 8); goal.x = clamp(goal.x, p, L.GX - p); goal.z = clamp(goal.z, p * .6, 34 - p); };
  const level = () => view === 'out' ? building.height * .5 : view * FH;
  function aim() { cam.position.set(now.x, now.y + Math.sin(PITCH) * now.d, now.z + Math.cos(PITCH) * now.d); cam.updateMatrixWorld(); }
  function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); aim(); }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), P = new THREE.Vector3();
  const shoot = (px, py) => { ray.setFromCamera(v2.set(px / W * 2 - 1, 1 - py / H * 2), cam); return ray.ray; };
  const onPlane = (r, y) => { const t = (y - r.origin.y) / r.direction.y; return [r.origin.x + r.direction.x * t, r.origin.z + r.direction.z * t]; };
  const project = (x, y, z) => { P.set(x, y, z).project(cam); return { px: (P.x + 1) / 2 * W, py: (1 - P.y) / 2 * H }; };
  function ground(px, py) { const f = view === 'out' ? 0 : view, [wx, wz] = onPlane(shoot(px, py), f * FH + TOP); return last = { x: Math.floor(wx), z: Math.floor(wz), wx, wz, f }; }

  /* ---------- what is under the mouse ---------- */
  const visible = a => { if (a.hidden) return false; if (!a.inside) return true; if (view === 'out') return false; const d = a.y - view * FH; return d > -1 && d < 1.7; };
  const tall = {}, top = t => tall[t] ??= (model(t).computeBoundingBox(), model(t).boundingBox.max.y);
  function hit(px, py) {
    const no = { kind: null, id: null, room: null }; let best = null, bd = 1e9; const u = H / (2 * Math.tan(Math.PI / 12) * now.d);
    for (const a of simNow?.agents || []) if (visible(a)) { const h = personHeight(a), p = project(a.x, a.y, a.z), q = project(a.x, a.y + h, a.z), t = clamp((py - p.py) / (q.py - p.py || 1), 0, 1), d = Math.hypot(px - mix(p.px, q.px, t), py - mix(p.py, q.py, t)); if (d < Math.max(9, u * .27) && d < bd) { bd = d; best = a; } }
    if (best) return { ...no, kind: 'agent', id: best.id };
    for (const l of L.s.litter) if (litterSeen(l)) { const p = project(l.x, l.f * FH, l.z), d = Math.hypot(px - p.px, py - p.py); if (d < Math.max(14, u * .35) && d < bd) { bd = d; best = l; } }
    if (best) return { ...no, kind: 'litter', id: best.id };
    const r = shoot(px, py), f = view === 'out' ? 0 : view;
    for (let h = 2; h > -.01; h -= .1) { const [x, z] = onPlane(r, f * FH + h).map(Math.floor), t = L.thingAt(f, x, z), inn = L.isFloor(f, x, z); if (t && !(inn && view === 'out') && top(t.t) >= h - .05) return { kind: ITEMS[t.t] ? 'item' : 'out', id: t.id, room: L.roomAt(f, x, z) || null }; }
    const [x, z] = onPlane(r, f * FH + TOP).map(Math.floor), q = view !== 'out' && L.roomAt(f, x, z); if (q) return { kind: 'room', id: q.id, room: q };
    if (f && !L.isFloor(f, x, z)) { const [a, c] = onPlane(r, 0).map(Math.floor), t = !L.isFloor(0, a, c) && L.thingAt(0, a, c); if (t) return { kind: 'out', id: t.id, room: null }; }
    return no;
  }

  /* ---------- things outside: standing ones in one mesh, moving parts apart ---------- */
  const moving = new THREE.Group(); scene.add(moving);
  function buildYard(animate) {
    const b = new Batch();
    for (const k in L.s.paths) { const [x, z] = k.split(',').map(Number); b.piece('q' + k, x + .5, 0, z + .5, TILE); const c = (x * 3 + z) % 4; for (const [i, a, e, g, h] of [[0, .03, .03, .62, .47], [1, .66, .03, .97, .47], [2, .03, .51, .36, .97], [3, .4, .51, .97, .97]]) b.box(x + a, -.02, z + e, x + g, .022, z + h, ['#d9cfb9', '#cfc4ac', '#e2d9c6', '#d3c8b2'][(i + c) % 4]); }
    for (const o of L.s.out) { const D = OUT[o.t], x = o.x + D.w / 2, z = o.z + D.d / 2; b.piece('y' + o.id, x, 0, z, DROP).geo(model(o.t), at(x, .012, z)); }
    yard.set(b, animate); const keep = new Map(moving.children.map(m => [m.name, m])); moving.clear();
    for (const o of L.s.out) for (const p of parts(o.t)) { const name = o.id + p.name, D = OUT[o.t], m = keep.get(name) || new THREE.Mesh(p.geometry, MAT); if (!keep.has(name)) { m.name = name; m.castShadow = m.receiveShadow = true; m.userData.born = animate ? T + .3 : -9; } m.userData.o = o.id; m.userData.p = p; m.userData.c = [o.x + D.w / 2, o.z + D.d / 2]; m.position.set(m.userData.c[0] + p.x, p.y, m.userData.c[1] + p.z); moving.add(m); }
  }
  function moveParts(sim) {
    for (const m of moving.children) { const u = m.userData, q = sim?.moving?.[u.o]; m.scale.setScalar(clamp((T - u.born) / .3, .001, 1));
      if (u.p.name.startsWith('seat')) m.rotation.x = q?.seats?.[+u.p.name.slice(4)] || 0; else if (u.p.name === 'ball') { const b = q?.ball; if (b) m.position.set(u.c[0] + b.x, b.y, u.c[1] + b.z); } else m.rotation.y = q?.a || 0; }
  }

  /* ---------- litter and vehicles ---------- */
  const litterSeen = l => view === 'out' ? !L.isFloor(l.f, Math.floor(l.x), Math.floor(l.z)) : l.f === view || l.f === 0 && !L.isFloor(0, Math.floor(l.x), Math.floor(l.z));
  const litter = {}, LM = new THREE.Matrix4(), born = new Map();
  for (const k of ['paper', 'peel', 'can']) { const m = litter[k] = new THREE.InstancedMesh(model('litter:' + k), MAT, 120); m.count = 0; m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  function drawLitter() { for (const k in litter) litter[k].count = 0; for (const l of L.s.litter) { const m = litter[l.kind] || litter.paper; if (!litterSeen(l) || m.count >= 120) continue; if (!born.has(l.id)) born.set(l.id, T); m.setMatrixAt(m.count++, LM.copy(at(l.x, l.f * FH + TOP, l.z, l.id * 2.4, clamp((T - born.get(l.id)) / .2, .01, 1)))); } for (const k in litter) litter[k].instanceMatrix.needsUpdate = true; }
  const cars = new Map();
  function drawCars(list) {
    for (const v of list) { let m = cars.get(v.id); if (!m) { m = new THREE.Mesh(tinted(v), MAT); m.castShadow = m.receiveShadow = true; cars.set(v.id, m); scene.add(m); } m.visible = !v.hidden; m.position.set(v.x, 0, v.z); m.rotation.y = v.rot || 0; }
    if (cars.size > list.length) for (const [id, m] of cars) if (!list.some(v => v.id === id)) { scene.remove(m); cars.delete(id); }
  }
  const tinted = v => model('v:' + v.kind, v.color);

  /* ---------- little pictures that float up ---------- */
  const icons = [];
  function fx(icon, x, y, z, f = 0) { if (icons.length > 40) scene.remove(icons.shift()); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiMat(icon), depthTest: false, transparent: true, toneMapped: false })); m.position.set(x, y, z); m.userData = { t: 0, y, f }; m.renderOrder = 9; icons.push(m); scene.add(m); }
  function drawFx(dt) { for (let i = icons.length; i--;) { const m = icons[i], u = m.userData; u.t += dt; const k = u.t / 1.6; if (k >= 1) { scene.remove(m); m.material.dispose(); icons.splice(i, 1); continue; }
    const q = Math.min(1, u.t / .22) * (1 + .25 * Math.max(0, 1 - u.t / .35)), size = clamp(now.d * .017, .42, 1.1); m.scale.setScalar(size * q); m.position.y = u.y + .3 + ease(k) * 1.1; m.material.opacity = k > .7 ? (1 - k) / .3 : 1; m.visible = view === 'out' ? !u.f && !L.isFloor(0, Math.floor(m.position.x), Math.floor(m.position.z)) : u.f === view || !u.f && !L.isFloor(0, Math.floor(m.position.x), Math.floor(m.position.z)); } }
  const ease = t => 1 - (1 - t) ** 2;

  /* ---------- what the tool in the hand would do ---------- */
  const GOOD = '#35d07f', BAD = '#ff4a3d', hand = new THREE.Group(); scene.add(hand); let handSig = '';
  const paint = o => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), soft = paint(.42), firm = paint(.85);
  const grid = (() => { const p = []; for (let x = 0; x <= L.GX; x++) p.push(x, 0, 0, x, 0, L.GZ); for (let z = 0; z <= L.GZ; z++) p.push(0, 0, z, L.GX, 0, z); const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.position.y = .025; scene.add(m); return m; })();
  let gridOn = false;
  function ghost(g) {
    const sig = g && g.plan ? JSON.stringify([g, last.x, last.z]) : ''; gridOn = !!g && ['floor', 'room', 'out', 'item', 'wall'].includes(g.tool) && (g.f || 0) === 0; if (sig === handSig) return; handSig = sig;
    for (const m of [...hand.children]) { hand.remove(m); if (m.userData.own) m.geometry.dispose(); } if (!sig) return;
    const { tool, key, plan: p } = g, y = (g.f || 0) * FH, c = p.ok ? GOOD : BAD, a = new Batch(), b = new Batch();
    const frame = (x, z, w, h, yy = y) => { a.box(x, yy + .05, z, x + w, yy + .09, z + h, c); const t = .07; for (const q of [[x, z, x + w, z + t], [x, z + h - t, x + w, z + h], [x, z, x + t, z + h], [x + w - t, z, x + w, z + h]]) b.box(q[0], yy + .06, q[1], q[2], yy + .16, q[3], c); };
    const edge = (e, h, w = .11, col = c) => { const x = e.x + .5 + e.dx / 2, z = e.z + .5 + e.dz / 2, l = .5, dx = e.dx ? w : l, dz = e.dz ? w : l; b.box(x - dx, y, z - dz, x + dx, y + h, z + dz, col); };
    if (tool === 'floor') for (const [x, z] of p.list || []) { a.box(x, y + .05, z, x + 1, y + .1, z + 1, c); b.box(x + .06, y + .07, z + .06, x + .94, y + .12, z + .94, c); }
    else if (tool === 'wall') for (const e of p.list || []) edge(e, 1);
    else if (tool === 'door') { if (p.e) { edge(p.e, 1.5, .16); const { x, z, dx, dz } = p.e; frame(x + dx, z + dz, 1, 1); } }
    else if (tool === 'room') { if (p.w) { frame(p.x, p.z, p.w, p.h); if (p.door) edge(p.door, 1.25, .12, '#ffffff'); } }
    else if (tool === 'erase') { const it = p.it, r = p.r, D = it && (ITEMS[it.t] || OUT[it.t]), x = g.x ?? last.x, z = g.z ?? last.z; if (it) { a.box(it.x, y + .02, it.z, it.x + D.w, y + Math.max(.3, top(it.t)) + .1, it.z + D.d, BAD); } else if (r) a.box(r.x, y + .05, r.z, r.x + r.w, y + .8, r.z + r.h, BAD); else if (p.ok) a.box(x, y + .03, z, x + 1, y + (p.what === 'door' ? 1.6 : .12), z + 1, BAD); }
    else if (key === 'path') frame(p.x, p.z, 1, 1);
    else if (key && p.x != null) { const D = (tool === 'out' ? OUT : ITEMS)[key], m = new THREE.Mesh(model(key), p.ok ? MAT : badMat); m.position.set(p.x + D.w / 2, y + TOP, p.z + D.d / 2); m.castShadow = true; hand.add(m); for (const q of parts(key)) { const k = new THREE.Mesh(q.geometry, m.material); k.position.set(m.position.x + q.x, y + TOP + q.y, m.position.z + q.z); hand.add(k); } frame(p.x, p.z, D.w, D.d); }
    for (const [k, mat] of [[a, soft], [b, firm]]) if (k.n) { const m = new THREE.Mesh(k.build(), mat); m.userData.own = true; m.renderOrder = 5; hand.add(m); }
  }
  const badMat = MAT.clone(); badMat.color?.set('#ff8b80'); badMat.transparent = true; badMat.opacity = .8;

  /* ---------- light: low northern sun going from east to west behind the camera ---------- */
  const noon = new THREE.Color('#fff6e6'), warm = new THREE.Color('#ffc98a'), dawn = new THREE.Color('#ffe2b8');
  function light(dt, clock) {
    const want = clock?.on ? clock.min : 585; min += (want - min) * (1 - Math.exp(-dt * 1.5)); const t = clamp((min - 450) / 450, 0, 1), az = mix(.95, -1.05, t), el = mix(.5, .72, Math.sin(t * Math.PI));
    sun.color.copy(noon).lerp(t < .5 ? dawn : warm, Math.abs(t - .5) ** 1.6 * 2.6); sun.intensity = mix(2.5, 2.85, Math.sin(t * Math.PI));
    const s = clamp(now.d * .55, 12, 40), tx = s * 2 / 2048; sun.shadow.camera.left = sun.shadow.camera.bottom = -s; sun.shadow.camera.right = sun.shadow.camera.top = s; sun.shadow.camera.near = 1; sun.shadow.camera.far = 150; sun.shadow.camera.updateProjectionMatrix();
    const cx = Math.round(now.x / tx / 8) * tx * 8, cz = Math.round((now.z - 2) / tx / 8) * tx * 8; sun.target.position.set(cx, now.y, cz); sun.position.set(cx + Math.sin(az) * Math.cos(el) * 70, now.y + Math.sin(el) * 70, cz + Math.cos(az) * Math.cos(el) * 70);
  }

  /* ---------- a frame ---------- */
  const out = {
    get view() { return view; },
    setView(v) { view = v; building.setView(v); handSig = ''; ghost(null); },
    render(dt, sim) {
      dt = Math.min(dt, .1); T += dt; time.value = T; simNow = sim; if (!L.s) return;
      const fresh = state !== L.s, changed = fresh || seen !== L.version;
      if (changed) { if (fresh) born.clear(); const y = JSON.stringify([L.s.out, L.s.paths]); if (fresh || y !== yardSig) { yardSig = y; buildYard(true); } place.refresh(); state = L.s; seen = L.version; }
      building.update(dt, changed, fresh, now.d); place.update(dt); goal.y = level();
      const k = 1 - Math.exp(-dt * 9); for (const i in now) now[i] += (goal[i] - now[i]) * k; aim(); light(dt, sim?.clock);
      people.update(sim?.agents || [], T, visible); moveParts(sim); drawCars(sim?.vehicles || []); drawLitter(); drawFx(dt);
      soft.opacity = .4 + .1 * Math.sin(T * 5); grid.material.opacity += ((gridOn && view === 0 ? .3 : 0) - grid.material.opacity) * k; grid.visible = grid.material.opacity > .01;
      R.info.reset(); R.render(scene, cam);
    },
    ground, hit, ghost, fx, resize, people,
    pan(dx, dz) { goal.x += dx; goal.z += dz; limit(); },
    zoom(k, px, py) { const d0 = goal.d; goal.d = clamp(goal.d / k, MIN, MAX); if (px != null) { const [wx, wz] = onPlane(shoot(px, py), goal.y), q = 1 - goal.d / d0; goal.x += (wx - goal.x) * q; goal.z += (wz - goal.z) * q; } limit(); },
    focus(x, z) { goal.x = x; goal.z = z; limit(); },
    jump() { Object.assign(now, goal, { y: goal.y = level() }); aim(); },
    toScreen: project,
    stats: () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, geometries: R.info.memory.geometries, distance: now.d }),
  };
  resize(); addEventListener('resize', resize); return out;
}
