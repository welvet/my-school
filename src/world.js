// The world on screen. Reads logic.js and the simulation, never changes them.
import * as THREE from 'three';
import * as L from './logic.js';
import { ITEMS, OUT, ROOMS } from './data.js';
import { height } from './ground.js';
import { model, parts, motion, pose, People, personHeight, MAT } from './world/art.js';
import { Movers } from './world/movers.js';
import { Batch, Layer, at, time, snow, dusk, popOutMat, DROP, TILE } from './world/mesh.js';
import { createBuilding, FH, TOP, SLOPE, CAP } from './world/building.js';
import { createPlace } from './world/place.js';
import { createSky } from './world/sky.js';
import { guests } from './world/guests.js';
import { emojiMat } from './world/signs.js';
import { createHand } from './world/hand.js'; import { onWall, TURN } from './world/hang.js';

const PITCH = 52 * Math.PI / 180, MIN = 13, MAX = 74, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export function createWorld(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = false; let frame = 0, tris = 0;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfe6ee'); scene.fog = new THREE.Fog('#cfe3e2', 90, 190);
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 260); cam.rotation.x = -PITCH;
  const sun = new THREE.DirectionalLight('#fff', 2.6), sky = new THREE.HemisphereLight('#dcecff', '#c9b58e', 1.55); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target, sky);
  const place = createPlace(scene), building = createBuilding(scene), yard = new Layer(scene, popOutMat), sky2 = createSky(scene), people = new People(scene, 160);
  const now = { x: 22, z: 17, y: 0, d: 34 }, goal = { ...now }; let W = 1, H = 1, view = 0, seen = -1, state = null, simNow = null, min = 585, T = 0, lifted = null, liftNow = null, today = null, back = null, yardSig = '', landSig = '', last = { x: 0, z: 0 };

  /* ---------- camera ---------- */
  const limit = () => { goal.d = clamp(goal.d, MIN, MAX); const p = clamp(goal.d * .12, 1, 8); goal.x = clamp(goal.x, p, L.GX - p); goal.z = clamp(goal.z, p * .6, 34 - p); };
  const level = () => view === 'out' ? building.height * .5 : view * FH;
  // Moves the camera so that the school (with its roof, or the storey being viewed) fits between the board and the buttons.
  function fit(least = 28, free = { l: .05, r: .92, t: .13, b: .82 }) {
    const c = Object.keys(L.s.floors[view === 'out' ? 0 : view]?.cells || L.s.floors[0].cells).map(k => k.split(',').map(Number)); if (!c.length) return;
    const xs = c.map(q => q[0]), zs = c.map(q => q[1]), a = Math.min(...xs) - .5, b = Math.max(...xs) + 1.5, n = Math.min(...zs) - .5, m = Math.max(...zs) + 1.8, y0 = level(), pts = [], out = view === 'out';
    const hi = out ? building.height : view * FH + 1.95; for (const x of [a, b]) { pts.push([x, 0, m], [x, hi, n], [x, hi, out ? m : n]); } if (out && L.wallsDone(0)) { const top = hi + Math.min(CAP, (m - n) / 2, (b - a) / 2) * SLOPE; pts.push([a + 4, top, n + 4], [b - 4, top, n + 4], [(a + b) / 2, top + 3.6, (n + m) / 2]); }
    const tan = Math.tan(Math.PI / 12), sp = Math.sin(PITCH), cp = Math.cos(PITCH), wx = free.r + free.l - 1, wy = 1 - free.t - free.b; let x = (a + b) / 2, z = (n + m) / 2;
    for (let d = Math.max(MIN, least); ; d *= 1.03) { let box; for (let i = 0; i < 9; i++) { box = [9, -9, 9, -9]; for (const [X, Y, Z] of pts) { const e = d - (Y - y0) * sp - (Z - z) * cp, sx = (X - x) / (e * tan * cam.aspect), sy = ((Y - y0) * cp - (Z - z) * sp) / (e * tan); box = [Math.min(box[0], sx), Math.max(box[1], sx), Math.min(box[2], sy), Math.max(box[3], sy)]; }
        x += ((box[0] + box[1]) / 2 - wx) * d * tan * cam.aspect; z -= ((box[2] + box[3]) / 2 - wy) * d * tan / sp; }
      if (d >= MAX || box[1] - box[0] <= 2 * (free.r - free.l) && box[3] - box[2] <= 2 * (free.b - free.t)) { goal.x = x; goal.z = z; goal.d = Math.min(d, MAX); return; } }
  }
  function aim() { cam.position.set(now.x, now.y + Math.sin(PITCH) * now.d, now.z + Math.cos(PITCH) * now.d); cam.updateMatrixWorld(); }
  function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); aim(); }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), P = new THREE.Vector3(), V = new THREE.Vector3();
  const shoot = (px, py) => { ray.setFromCamera(v2.set(px / W * 2 - 1, 1 - py / H * 2), cam); return ray.ray; };
  const onPlane = (r, y) => { const t = (y - r.origin.y) / r.direction.y; return [r.origin.x + r.direction.x * t, r.origin.z + r.direction.z * t]; };
  const project = (x, y, z) => { P.set(x, y, z).project(cam); return { px: (P.x + 1) / 2 * W, py: (1 - P.y) / 2 * H }; };
  const up = (x, z, f = 0) => f ? f * FH : height(x, z); // where feet stand
  const onLand = r => { let p = onPlane(r, TOP); for (let i = 0; i < 4; i++) p = onPlane(r, height(...p) + TOP); return p; };
  function ground(px, py) { const f = view === 'out' ? 0 : view, r = shoot(px, py), [wx, wz] = f ? onPlane(r, f * FH + TOP) : onLand(r); return last = { x: Math.floor(wx), z: Math.floor(wz), wx, wz, f }; }

  /* ---------- what is under the mouse ---------- */
  const feet = a => a.y + (a.inside || a.f ? 0 : height(a.x, a.z));
  const visible = a => { if (a.hidden) return false; if (!a.inside) return true; if (view === 'out') return false; const d = a.y - view * FH; return d > -1 && d < 1.7; };
  const tall = {}, top = t => tall[t] ??= (model(t).computeBoundingBox(), model(t).boundingBox.max.y);
  // the wall thing whose picture is under the mouse; the one nearest to the child wins
  function hungAt(px, py, f) {
    let best = null; for (const w of L.s.wall) if (w.f === f && !(best && best.z > w.z)) {
      const inner = L.isFloor(f, w.x + w.dx, w.z + w.dz), low = w.t === 'window' && w.dz >= 0, m = onWall(w, f * FH, inner, inner ? .76 : .46), g = model(w.t); if (!g.boundingBox) g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, q = [1e9, -1e9, 1e9, -1e9];
      for (const X of [a.x, b.x]) for (const Y of low ? [w.dz ? .4 : .7, w.dz ? .65 : 1] : [a.y, b.y]) for (const Z of [a.z, b.z]) { const p = V.set(X, Y, Z).applyMatrix4(m), s = project(p.x, p.y, p.z); q[0] = Math.min(q[0], s.px); q[1] = Math.max(q[1], s.px); q[2] = Math.min(q[2], s.py); q[3] = Math.max(q[3], s.py); }
      if (px > q[0] - 3 && px < q[1] + 3 && py > q[2] - 3 && py < q[3] + 3) best = w;
    } return best;
  }
  function hit(px, py) {
    const no = { kind: null, id: null, room: null }; let best = null, bd = 1e9; const u = H / (2 * Math.tan(Math.PI / 12) * now.d);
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
  const yardMovers = new Movers(scene);
  function buildYard(animate) {
    const b = new Batch(), list = [];
    for (const k in L.s.paths) { const [x, z] = k.split(',').map(Number), n = b.n; b.piece('q' + k, x + .5, height(x + .5, z + .5), z + .5, TILE); const c = (x * 3 + z) % 4; for (const [i, a, e, g, h] of [[0, .03, .03, .62, .47], [1, .66, .03, .97, .47], [2, .03, .51, .36, .97], [3, .4, .51, .97, .97]]) b.box(x + a, -.02, z + e, x + g, .022, z + h, ['#d9cfb9', '#cfc4ac', '#e2d9c6', '#d3c8b2'][(i + c) % 4]); for (let i = n; i < b.n; i++) b.pos[i * 3 + 1] += height(b.pos[i * 3], b.pos[i * 3 + 2]) + .012; } // stones follow the ground
    for (const o of L.s.out) if (o.id !== lifted) { const [x, z] = mid(o), y = height(x, z) + .012, rot = (o.rot || 0) * TURN; b.piece(`y${o.id}:${o.x},${o.z},${o.rot || 0}`, x, y, z, DROP).geo(model(o.t), at(x, y, z, rot)); list.push({ id: o.id, key: o.t, m: at(x, y, z, rot).clone() }); }
    guests().snowmen.forEach((q, i) => { const y = height(q.x, q.z); b.piece(`snowman${i}:${q.x},${q.z}`, q.x, y, q.z, DROP, i * .15).geo(model('snowman'), at(q.x, y + .012, q.z, q.rot)); });
    yard.set(b, animate); yardMovers.set(list, animate);
  }

  let elk = null; // the live moose of today: it turns its head end slowly and is not impressed
  function drawGuests(dt) {
    snow.value += ((L.s.today === 'snow' ? 1 : 0) - snow.value) * (1 - Math.exp(-dt * 1.4));
    const g = L.s.today ? guests().moose : null; if (g && !elk) { elk = new THREE.Mesh(model('elk'), MAT); elk.castShadow = elk.receiveShadow = true; elk.userData.k = 0; scene.add(elk); } if (!elk) return;
    const u = elk.userData; u.k = clamp(u.k + dt * (g ? 2 : -3), 0, 1); elk.visible = u.k > 0; if (g) { elk.position.set(g.x, height(g.x, g.z), g.z); u.rot = g.rot; } elk.scale.setScalar(Math.max(.001, ease(u.k))); elk.rotation.y = (u.rot || 0) + Math.sin(T * .35) * .22; elk.scale.y *= 1 + Math.sin(T * 1.7) * .012;
  }

  /* ---------- litter and vehicles ---------- */
  const litterSeen = l => view === 'out' ? !L.isFloor(l.f, Math.floor(l.x), Math.floor(l.z)) : l.f === view || l.f === 0 && !L.isFloor(0, Math.floor(l.x), Math.floor(l.z));
  const litter = {}, LM = new THREE.Matrix4(), born = new Map();
  for (const k of ['paper', 'peel', 'can']) { const m = litter[k] = new THREE.InstancedMesh(model('litter:' + k), MAT, 120); m.count = 0; m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  function drawLitter() { for (const k in litter) litter[k].count = 0; for (const l of L.s.litter) { const m = litter[l.kind] || litter.paper; if (!litterSeen(l) || m.count >= 120) continue; if (!born.has(l.id)) born.set(l.id, T); m.setMatrixAt(m.count++, LM.copy(at(l.x, up(l.x, l.z, l.f) + TOP, l.z, l.id * 2.4, clamp((T - born.get(l.id)) / .2, .01, 1)))); } for (const k in litter) litter[k].instanceMatrix.needsUpdate = true; }
  const cars = new Map();
  function drawCars(list) {
    for (const v of list) { let m = cars.get(v.id); if (!m) { m = new THREE.Mesh(tinted(v), MAT); m.castShadow = m.receiveShadow = true; cars.set(v.id, m); scene.add(m); } m.visible = !v.hidden; m.position.set(v.x, height(v.x, v.z), v.z); m.rotation.y = v.rot || 0; }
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
  const hand = createHand(scene, up), grid = place.grid; let handSig = '', gridOn = false, openNow = '', opened = '';
  // the walls between a room and the piece that would make it bigger
  const between = ({ plan: p, f = 0 }) => { const r = p.ok && p.grow && L.s.rooms.find(q => q.id === p.grow); return r ? p.list.flatMap(([x, z]) => [[0, 1], [1, 0], [-1, 0], [0, -1]].filter(([a, c]) => L.inRoom(r, x + a, z + c)).map(([a, c]) => f + L.edgeKey(x, z, a, c))).join('|') : ''; };
  function ghost(g) {
    const sig = g && g.plan ? JSON.stringify([g, last.x, last.z, L.version]) : ''; gridOn = !!g && ['floor', 'room', 'shrink', 'out', 'item', 'wall', 'move'].includes(g.tool) && (g.f || 0) === 0; liftNow = g?.tool === 'move' ? g.id ?? g.plan?.id ?? null : null; if (sig === handSig) return; handSig = sig; openNow = sig ? between(g) : '';
    hand.show(sig ? g : null, last);
  }

  /* ---------- light: low northern sun going from east to west behind the camera ---------- */
  const noon = new THREE.Color('#fff6e6'), warm = new THREE.Color('#ffc98a'), dawn = new THREE.Color('#ffe2b8'), day = new THREE.Color('#dcecff'), night = new THREE.Color('#5a74d6');
  function light(dt, clock) {
    const want = clock?.on ? clock.min : 585; min += (want - min) * (1 - Math.exp(-dt * 1.5)); const t = clamp((min - 450) / 450, 0, 1), az = mix(.95, -1.05, t), el = mix(.5, .72, Math.sin(t * Math.PI));
    sun.color.copy(noon).lerp(t < .5 ? dawn : warm, Math.abs(t - .5) ** 1.6 * 2.6); sun.intensity = mix(2.5, 2.85, Math.sin(t * Math.PI)) * (1 - .7 * dusk.value) * (1 - .12 * snow.value); sky.intensity = 1.55 * (1 - .2 * dusk.value); sky.color.copy(day).lerp(night, dusk.value);
    const s = clamp(now.d * .55, 12, 40), tx = s * 2 / 2048; sun.shadow.camera.left = sun.shadow.camera.bottom = -s; sun.shadow.camera.right = sun.shadow.camera.top = s; sun.shadow.camera.near = 1; sun.shadow.camera.far = 150; sun.shadow.camera.updateProjectionMatrix();
    const cx = Math.round(now.x / tx / 8) * tx * 8, cz = Math.round((now.z - 2) / tx / 8) * tx * 8; sun.target.position.set(cx, now.y, cz); sun.position.set(cx + Math.sin(az) * Math.cos(el) * 70, now.y + Math.sin(el) * 70, cz + Math.cos(az) * Math.cos(el) * 70);
  }

  /* ---------- a frame ---------- */
  const out = {
    get view() { return view; },
    setView(v) { const was = view; view = v; building.setView(v); handSig = ''; ghost(null); if (was === v || !L.s) return;
      if (v === 'out') { back = { x: goal.x, z: goal.z, d: goal.d }; fit(); back.fit = { x: goal.x, z: goal.z, d: goal.d }; } // the whole school, then back to where the child was
      else if (was === 'out' && back) { if (Math.abs(goal.x - back.fit.x) + Math.abs(goal.z - back.fit.z) + Math.abs(goal.d - back.fit.d) < 1) { goal.x = back.x; goal.z = back.z; goal.d = back.d; } back = null; } },
    render(dt, sim) {
      dt = Math.min(dt, .1); T += dt; time.value = T; simNow = sim; if (!L.s) return;
      const fresh = state !== L.s, changed = fresh || seen !== L.version || lifted !== liftNow || opened !== openNow || today !== L.s.today;
      if (changed) { if (fresh) born.clear(); lifted = liftNow; today = L.s.today; building.lift(lifted); opened = openNow; building.open(opened ? opened.split('|') : []); const y = JSON.stringify([L.s.out, L.s.paths, lifted, guests().snowmen]); if (fresh || y !== yardSig) { yardSig = y; buildYard(true); } const land = JSON.stringify([L.s.floors[0].cells, L.s.out, L.s.paths]); if (fresh || land !== landSig) { landSig = land; place.refresh(); } state = L.s; seen = L.version; }
      building.update(dt, changed, fresh, now.d); place.update(dt, T); goal.y = level(); drawGuests(dt); dusk.value = sky2.update(dt, now.x, now.y, now.z, now.d); sky2.snowfall(T, snow.value, now.x, now.y, now.z);
      const k = 1 - Math.exp(-dt * 9); for (const i in now) now[i] += (goal[i] - now[i]) * k; aim(); light(dt, sim?.clock);
      const all = [...(sim?.agents || []), ...place.folk(T)], flat = all.map(a => a.y); // the simulation is flat: lift everybody for the picture only
      for (const a of all) { a.y = feet(a); if (a.bike) a.bike.y = height(a.bike.x, a.bike.z); } people.update(all, T, visible); all.forEach((a, i) => { a.y = flat[i]; });
      const used = new Set(), told = id => sim?.moving?.[id]; for (const a of all) if (a.place?.thing) used.add(a.place.thing.id);
      const busy = (id, key, p) => used.has(id) || key === 'door' && all.some(a => !a.hidden && Math.abs(a.x - p.x) < .8 && Math.abs(a.z - p.z) < .8 && Math.abs(a.y - p.y) < 1); yardMovers.update(told, busy); building.movers(told, busy); drawCars(sim?.vehicles || []); drawLitter(); drawFx(dt);
      hand.pulse(T); grid.material.opacity += ((gridOn && view === 0 ? .3 : 0) - grid.material.opacity) * k; grid.visible = grid.material.opacity > .01;
      R.shadowMap.needsUpdate = now.d < 45 || ++frame % 3 === 0; R.info.reset(); R.render(scene, cam); tris += (R.info.render.triangles - tris) * .1; // from far away shadows may be two pictures old
    },
    ground, hit, ghost, fx, resize, people, fit, fireworks: s => sky2.fireworks(s),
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
