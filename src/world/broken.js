// Things that are broken for a while (L.broken()): how each one misbehaves, the round sign over it, the moment of breaking and of mending.
// The thing keeps its own model: a matrix bends it, on the graphics card for what is in a layer (popIt in mesh.js), here for its moving parts.
import * as THREE from 'three';
import { thingKit, assemble } from '../art/kit.js'; import { soccer } from '../things/lib/soccer.js';
import { model, MAT, soften } from './art.js';
import { time, touch, back, clamp, mix } from './touch.js';
import { C, LIGHT, LOOK } from './look.js';

const MAX = 3, HEAL = .7, sick = new Map(), { sin, cos, abs, max, min, PI, exp } = Math, M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();
// turned about a point; leaning like a shed whose ground stays where it is
const turn = (x, y, z, rx, rz) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(M.makeRotationFromEuler(E.set(rx, 0, rz))).multiply(M.makeTranslation(-x, -y, -z)), lean = (x, z = 0, y = 1) => new THREE.Matrix4().set(1, x, 0, 0, 0, y, 0, 0, 0, z, 1, 0, 0, 0, 0, 1);
const spell = (t, every, on) => { const u = t % every; return u < on ? sin(u / on * PI) : 0; }; // now and then, and a rest between
const rock = t => { const u = t % 3.4, go = v => 1 - 2 * clamp(v / .38) ** 2 * (3 - 2 * clamp(v / .38)), v = u < 2 ? u - 1.1 : u - 2, land = v - .38; return (u < 2 ? go(v) : -go(v)) * (land > 0 ? 1 - .3 * exp(-6 * land) * abs(sin(land * 13)) : 1); };
// what stands on a table slides to the low side: [height of the top, how far, only what is behind this z (the back of the chair stays), what lies this near to the middle goes along as a whole]
const SLIDE = { desk: [.502, .13, .05, .38], bench: [.502, .13, .1, .38], table: [.502, .3, 9, .6], lowtable: [.457, .17, 9, .46], picnic: [.522, .16, 9, .8] }, slid = t => -rock(t - .13);
// k: 0 whole, 1 broken, more than 1 while it still goes boing. b: the box of the model. Answers a matrix in the thing's own frame, or null when only a part misbehaves
export const WAYS = {
  spray: (t, k, b) => turn(0, 0, 0, 0, sin(t * 23) * .008 * k),
  tilt: (t, k, b, key) => { const a = sin(t * 1.9) * .045 + sin(t * 3.1) * .015; if (b.min.y < .1) return lean((key === 'hoop' ? .26 : key === 'goal' ? .22 : .14) * k + a * k, 0, 1 - .05 * k); const w = b.max.x - b.min.x; return turn(b.min.x + .1, b.max.y - .1, 0, 0, -(w > 1.5 ? .24 : .4) * k + a * 1.4 * k); }, // from its left corner, or on its feet
  wobble: (t, k, b) => { const w = b.max.x * .85, d = b.max.z * .8, r = min(.26, .2 / w), a = rock(t) * r * k, c = .3 * cos(t * .7) * r * .6 * k; return turn(0, 0, Math.sign(c) * d, c, 0).multiply(turn(-Math.sign(a) * w, 0, 0, 0, a)); }, // one leg is too short: it lies on one side, tips over to the other and back
  tumble: (t, k, b, key) => b.min.y < .1 && b.max.z > .3 && b.max.y < 1.2 ? turn(b.min.x, 0, 0, 0, ((key === 'trophies' ? .15 : .05) + sin(t * 2.2) * .02) * k) : turn(b.min.x, 0, 0, 0, (.05 + sin(t * 2.2) * .02) * k), // one end up: things slide off
  stuck: (t, k, b, key) => key === 'tree' ? lean(sin(t * 9) * .035 * spell(t, 2.6, .9) * k, cos(t * 8) * .02 * spell(t, 2.6, .9) * k) : null,
  squeak: (t, k, b, key) => key === 'door' ? null : turn(b.min.x * .8, .1, 0, 0, (.2 + .08 * sin(t * 9) * spell(t, 2.8, 1.9)) * k),
  note: (t, k) => { const u = t % 2.4, j = u < .5 ? sin(u / .5 * PI * 3) * (1 - u / .5) : 0; return turn(0, 0, 0, 0, j * .035 * k).multiply(lean(j * .05 * k, 0, 1 + j * .05 * k)); },
};
// the same for parts that move by themselves: added to where the part is
function bend(o, name, s) {
  const t = time.value, k = s.k;
  if (s.t === 'door') { const j = spell(t, 2.6, 1.3) * abs(sin(t * 13)); o.rotation.y += (.3 + .35 * j) * k; o.rotation.z -= .1 * k; o.position.y += .035 * k; }
  else if (s.t === 'carousel') { const u = t % 2.2, j = u < .25 ? u / .25 : u < 1.1 ? exp(-(u - .25) * 5) * cos((u - .25) * 20) : 0; o.rotation.set(.0, o.rotation.y + j * .3 * k, .13 * k); o.position.y += .17 * k; }
  else if (s.t === 'flagpole' && name[0] === 'f') { const x = o.position.x + .37, q = .85 + sin(t * 1.7) * .1, c = cos(q * k), n = sin(q * k); o.position.x = x * c - .37; o.position.y -= x * n + 1.1 * k; o.rotation.z -= q * k; }
  else if (s.t === 'swing' && name === 'seat1') o.visible = s.heal != null; // it hangs down on one rope, see extras
  else if (s.t === 'trophies' && name === 'boot') { o.rotation.y *= 1 - k; o.rotation.z -= 1.5 * k; o.position.y += .13 * k; o.position.x -= .1 * k; }
  else if (s.t === 'pingpong' && name === 'ball') o.position.x += (slid(t) * .3 - .15) * k;
  else if (SLIDE[s.t]) o.position.x += slid(t) * SLIDE[s.t][1] * k;
}
// for movers.js: how the group of this thing stands now, and its parts
export const ail = { of: id => { const s = sick.get(id); return s && s.k ? s : null; }, bend };

// things that lie about, the sign
const kitted = f => assemble([f(thingKit())], .1);
const book = () => kitted(k => [k.box(.2, .07, .27, 0, .035, 0, '#ffffff', { r: .025, n: 1 }), k.box(.17, .045, .02, .01, .035, .13, k.C.cream, { r: .005, n: 1 })]);
const hat = () => kitted(k => [k.pillow(.32, .28, .28, 0, .12, 0, '#ffffff', { p: 2.3, sx: 10, sy: 6 }), k.ring(.135, .045, 0, .05, 0, k.C.cream, { rx: PI / 2, seg: 6, n: 10 }), k.ball(.07, 0, .29, 0, k.C.cream, { seg: 8 })]);
const cup = () => kitted(k => [k.cyl(.08, .11, .07, 0, .035, 0, k.C.dark, { seg: 10 }), k.cyl(.04, .05, .1, 0, .11, 0, '#ffffff', { seg: 6 }), k.cyl(.145, .065, .21, 0, .25, 0, '#ffffff', { seg: 14 }), [-1, 1].map(s => k.ring(.06, .026, s * .135, .26, 0, '#ffffff', { seg: 5, n: 8 }))]);
const note = () => kitted(k => [k.pillow(.25, .18, .13, -.05, 0, 0, '#ffffff', { p: 2, sx: 10, sy: 6, rz: .35 }), k.bar([.055, .03, 0], [.055, .44, 0], .034, '#ffffff', { own: 1, seg: 8 }), k.bar([.055, .43, 0], [.2, .3, 0], .036, '#ffffff', { own: 1, seg: 8 }), k.bar([.2, .3, 0], [.18, .2, 0], .028, '#ffffff', { own: 1, seg: 8 })]);
const brick = () => kitted(k => [k.pad(.17, .13, .17, 0, .065, 0, '#ffffff', { r: .025, R: .035, n: 1, nR: 2 })]);
const apple = () => kitted(k => [k.pillow(.17, .16, .17, 0, .08, 0, '#ffffff', { p: 2.3, sx: 10, sy: 7 }), k.bar([0, .14, 0], [.025, .2, 0], .018, k.C.woodDark, { own: 1, seg: 5 }), k.pillow(.08, .025, .05, .06, .18, 0, k.C.leafLight, { p: 2, sx: 6, sy: 4 })]);
// the seat of the swing on its left rope; the other rope has come off the bar and trails on the ground
const hanging = () => kitted(k => { const q = { own: 1, seg: 6 }, m = k.C.metalDark || k.C.dark; return [k.bar([0, 0, 0], [0, -1.02, 0], .03, m, q), k.pad(.52, .1, .27, 0, -1.28, 0, k.C.blue, { R: .1, rz: PI / 2 }), k.bar([0, -1.5, 0], [.12, -1.62, .06], .03, m, q), k.bar([.12, -1.62, .06], [.36, -1.63, .16], .03, m, q), k.bar([.36, -1.63, .16], [.55, -1.63, .02], .03, m, q), k.bar([.55, -1.63, .02], [.74, -1.63, .14], .03, m, q)]; });
const stub = () => kitted(k => [k.bar([0, 0, 0], [.03, -.26, 0], .03, k.C.metalDark || k.C.dark, { own: 1, seg: 6 })]);
// the net of the goal: it holds on to one corner only and lies before the posts
const netting = () => kitted(k => { const at = (u, v) => { const x = -1.2 + u * 2.1, top = 1 - .93 * min(1, u * 1.35) ** .8, h = top * (1 - v); return [x, max(.03, h + .05 * sin(u * 9 + v * 4) * (h > .1 ? 1 : .3)), -.4 + v * (.25 + .75 * u) + .06 * sin(u * 14)]; }, q = { own: 1, seg: 4 }, o = []; for (let i = 0; i <= 8; i++) for (let j = 0; j < 5; j++) o.push(k.bar(at(i / 8, j / 5), at(i / 8, (j + 1) / 5), .022, k.C.white, q)); for (let j = 0; j <= 5; j++) for (let i = 0; i < 8; i++) o.push(k.bar(at(i / 8, j / 5), at((i + 1) / 8, j / 5), j % 5 ? .022 : .04, k.C.white, q)); return o; });
const HUES = [C.red, C.teal, C.yellow, C.blue, C.green, C.orange], FRUIT = [C.red, C.green, C.yellow], GOLD = [C.flagYellow, C.metal, C.flagYellow, C.brick];
// [which, how many, where from (height, front)]
const FALL = { shelf: ['book', 6, .95, -.05], booknook: ['book', 6, .55, -.5], hatshelf: ['hat', 4, 1.4, .3], trophies: ['cup', 4, .6, .3], desk: ['book', 2, .5, .1], bench: ['brick', 2, .5, .1], lowtable: ['brick', 5, .46, .2], table: ['apple', 3, .5, .2], picnic: ['apple', 3, .55, .2] };
function sign() { // a round board with a spanner, and a small tip that says where
  const c = document.createElement('canvas'), n = 192; c.width = c.height = n; const g = c.getContext('2d'), disc = (y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(96, y, r, 0, 7); g.fill(); };
  g.fillStyle = C.woodDark; g.beginPath(); g.moveTo(66, 150); g.lineTo(126, 150); g.quadraticCurveTo(108, 170, 101, 187); g.quadraticCurveTo(96, 192, 91, 187); g.quadraticCurveTo(84, 170, 66, 150); g.fill();
  disc(90, 80, C.woodDark); disc(83, 80, C.wood); disc(83, 65, '#' + new THREE.Color(C.wood).lerp(new THREE.Color(C.woodDark), .6).getHexString()); disc(86, 64, C.cream);
  g.translate(96, 85); g.rotate(PI / 4); g.scale(1.12, 1.12); g.fillStyle = C.blue; g.beginPath(); g.roundRect(-9, -26, 18, 56, 9); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(0, s * 31, 18.5, 0, 7); g.fill(); } g.fillStyle = C.cream; g.beginPath(); g.roundRect(-7.5, -56, 15, 29, 7); g.fill(); g.beginPath(); g.arc(0, 31, 7.5, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const rnd = (i, q = 0) => abs(sin(i * 127.1 + q * 311.7) * 43758.5) % 1;

export function createBroken(scene) {
  const mesh = (g, m, n, o = {}) => { const q = new THREE.InstancedMesh(g, m, n); q.setColorAt(0, new THREE.Color('#fff')); q.count = 0; q.visible = q.frustumCulled = false; q.castShadow = !!o.shadow; q.receiveShadow = true; scene.add(q); return q; };
  const wet = soften(new THREE.MeshLambertMaterial(), { ...LIGHT, rim: .4 }), ball = new THREE.IcosahedronGeometry(1, 2), pool = new THREE.CylinderGeometry(.93, 1, 1, 36).translate(0, .5, 0), made = {}, MAKE = { book, hat, cup, note, brick, apple, hanging, stub, netting, ball: () => kitted(k => soccer(k, .19)) };
  const drops = mesh(ball, wet, 90, { shadow: 1 }), pools = mesh(pool, wet, 9), loose = k => made[k] ||= mesh(MAKE[k](), MAT, 24, { shadow: 1 }), col = Object.fromEntries([...HUES, ...GOLD, C.water, LOOK.waterLight, C.white].map(c => [c, new THREE.Color(c)]));
  const puddle = new THREE.Color(C.water).lerp(new THREE.Color(LOOK.waterLight), .8), face = sign(), signs = Array.from({ length: MAX }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: face, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.center.set(.5, .02); s.renderOrder = 8; s.visible = false; scene.add(s); return s; });
  const put = (m, x, y, z, s, c, rx = 0, ry = 0, rz = 0, sy = s, sz = s) => { if (abs(s) < .003 || m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(s, sy, sz))); m.setColorAt(m.count++, c); };
  const U = touch.uniforms, hits = new Map(); let pointed = null, seen = -1;
  const world = (s, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(s.W);
  function extras(s, t, k, heal) { // what flies and lies about; k: how much of it is there
    const away = heal == null ? 0 : clamp(heal / .4), ry = s.ry, at = (m, x, y, z, ...a) => { const p = world(s, x, y, z); put(m, p.x, p.y, p.z, ...a); }, b = s.box, age = heal == null ? t - s.born : 9;
    if (s.how === 'spray') {
      const taps = [[0, s.t === 'basin' ? .72 : .74, s.t === 'basin' ? -.02 : -.18]], full = clamp(age / 2.5) ** .5 * (heal == null ? 1 : 1 - clamp(heal / HEAL) ** 2), g = 3.6, front = b.max.z + .5;
      for (let i = 0; i < 3; i++) at(pools, [0, -.34, .36][i], .003 + i * .001, front + [0, .1, -.06][i], [.5, .3, .26][i] * full * (1 + .02 * sin(t * 2 + i)), puddle, 0, ry, 0, .012, [.36, .24, .22][i] * full);
      if (heal == null) for (const [x, y, z] of taps) for (let i = 0; i < 28; i++) { const u = (t * .62 + i / 28) % 1, n = Math.floor(t * .62 + i / 28) * 28 + i, T = u * 1.6, a = (rnd(n) - .5) * 1.1, vy = 2.25 + rnd(n, 1) * .5, vz = .3 + rnd(n, 2) * .55, Y = y + vy * T - g / 2 * T * T; if (age < T || Y < .02) continue; at(drops, x + a * T * .62, Y, z + vz * T, (.05 + .035 * rnd(n, 3)) * min(1, u * 6), i % 3 ? col[LOOK.waterLight] : i % 2 ? col[C.white] : col[C.water], 0, 0, 0, (.06 + .035 * rnd(n, 3)) * min(1, u * 6)); }
      if (heal == null) for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; at(drops, (rnd(i, 7) - .5) * .5, .02, front + (rnd(i, 8) - .5) * .3, .07 * sin(u * PI), col[LOOK.waterLight], 0, 0, 0, .02); }
    }
    if (FALL[s.t]) { const [what, n, y0, z0] = FALL[s.t], m = loose(what), w = (b.max.x - b.min.x) / 2 - .15, hues = what === 'cup' ? GOLD : what === 'apple' ? FRUIT : HUES;
      const lie = i => { const v = (i + .5) / n * 2 - 1; return [v * w * 1.05 + (rnd(i, 1) - .5) * .12, (s.t === 'booknook' ? .55 : max(b.max.z, .1) + .2) + rnd(i, 2) * .38, (rnd(i, 3) - .5) * 2.6]; }, flat = ['book', 'brick', 'apple'].includes(what) ? 0 : 1.45, low = what === 'brick' || what === 'apple' ? 0 : what === 'book' ? s.t === 'booknook' ? .04 : 0 : .13;
      for (let i = 0; i < n; i++) { const [x, z, r] = lie(i), start = i * .13, last = i === n - 1; let u = clamp((age - start) / .42); if (last && age > 3) { const v = t % 3.4; u = v < .5 ? v / .42 : 1; if (u > 1) u = 1; } // the last one is put back by nobody and falls again and again
        u *= 1 - away; const h = u < 1 ? mix(y0, low, u * u) + sin(u * PI) * .22 : low + (what === 'book' && i % 2 ? .0 : 0), bounce = u >= 1 && last ? abs(sin(clamp((t % 3.4 - .42) / .35) * PI)) * .08 : 0; if (u <= 0) continue;
        at(m, mix(x * .8, x, u), h + bounce, mix(z0, z, u), min(1, u * 5) * (1 - away ** 4), col[hues[i % hues.length]], flat * u + (what === 'book' ? (1 - u) * 1.4 : 0), ry + r * u, (1 - u) * 1.2); } }
    if (s.t === 'swing' && heal == null) { const bar = q => { const p = world(s, q, 1.7, 0).applyMatrix4(s.A); return [p.x, p.y, p.z]; }, a = (.1 * sin(t * 1.7) + .03 * sin(t * 2.9)); put(loose('hanging'), ...bar(.53), .97, col[C.white], 0, ry, a); put(loose('stub'), ...bar(.87), 1, col[C.white], 0, ry, -a * 2); }
    if (s.t === 'goal') at(loose('netting'), 0, 0, 0, 1 - away, col[C.white], 0, ry, 0, (1 - away) * (1 + .03 * sin(t * 1.9)), 1 - away);
    if (s.t === 'tree') { const m = loose('ball'), j = spell(t, 2.6, .9), d = heal ?? 0; if (heal == null) at(m, .16 + sin(t * 26) * .025 * j, 1.62 + clamp(age / .3) * .0, .52, back(age / .3) * (1 + .06 * sin(t * 20) * j), col[C.white], t % 100 * 0 + j * .3, .5, 0); else { const y = max(.19, 1.62 - 6 * d * d) + (d > .49 ? abs(sin((d - .49) * 9)) * .25 : 0); at(m, .16 + d * .5, y, .52 + d * 1.1, 1 - clamp((d - .5) / .2) ** 2, col[C.white], d * 9, .5, 0); } }
    if (s.how === 'note' && heal == null) for (let i = 0; i < 2; i++) { const u = ((t - i * 1.2) % 2.4 + 2.4) % 2.4 / 2, x = i ? .4 : -.35; if (u < 1 && age > i * 1.2) at(loose('note'), x + sin(u * 9) * .1, 1.2 + .8 * sin(min(1, u * 1.5) * PI * .5) - max(0, u - .66) * 1.3, .15 + u * .3, 1.15 * back(u * 5) * (1 - clamp((u - .8) / .2)), col[i ? C.orange : C.blue], -.5, 0, sin(u * 12) * .3 + max(0, u - .5) * 4.5); }
  }
  return {
    sick,
    // jobs: L.broken(); where(it): { W, x, y, z, f, out, side } how the thing is drawn, null while it is in the hand; alive(id): still there
    update(jobs, where, alive, { view, far, version, fresh, sim, seenBy, stars, high }) {
      const t = time.value; if (fresh) sick.clear(); const on = new Set(jobs.map(j => j.id));
      for (const j of jobs) { const s = sick.get(j.id); if (!s || s.heal != null) { sick.set(j.id, { id: j.id, t: j.it.t, how: j.how, born: fresh ? -99 : t, heal: null, k: 0, ver: -1, new: !fresh }); } }
      for (const [id, s] of sick) { if (on.has(id) || s.heal != null) { if (s.heal != null && (t - s.heal > HEAL || !alive(id))) sick.delete(id); continue; } if (!alive(id) || !s.W) { sick.delete(id); continue; } s.heal = t; touch.jump(s.x, s.z); if (s.shown) stars(s.mid.x, s.mid.y, s.mid.z); }
      for (const m of [drops, pools, ...Object.values(made)]) m.count = 0; let n = 0; hits.clear();
      for (const [id, s] of sick) {
        if (s.ver !== version) { const it = alive(id), w = it && where(it); s.ver = version; s.W = null; if (w) { Object.assign(s, w); const g = model(s.t); if (!g.boundingBox) g.computeBoundingBox(); s.box = g.boundingBox; s.inv = s.W.clone().invert(); s.ry = Math.atan2(s.W.elements[8], s.W.elements[10]); const c = s.box.getCenter(new THREE.Vector3()); s.mid = c.clone().applyMatrix4(s.W); const B = new THREE.Box3().copy(s.box).applyMatrix4(s.W); s.top = B.max.y; s.far = s.t === 'flagpole' ? s.mid.z : mix(s.mid.z, B.min.z, .85); } }
        const i = n++, e = t - s.born, h = s.heal == null ? null : t - s.heal, u = U.uSick.value[i]; s.shown = !!s.W && (s.out || view === s.f); if (i >= MAX || !s.W) { if (u) u.w = 0; if (signs[i]) signs[i].visible = false; s.k = 0; continue; }
        s.k = h != null ? exp(-6 * h) * cos(h * 19) * (1 - h / HEAL) : e < 1.4 ? 1 - exp(-3.6 * e) * cos(e * 15) : 1; const up = h == null && e < .45 ? .22 * sin(e / .45 * PI) : 0, L = WAYS[s.how](t, s.k, s.box, s.t);
        if (s.new) { s.new = false; if (s.shown) touch.puffs(s.mid.x, s.W.elements[13], s.mid.z, .5); }
        s.A = L ? s.W.clone().multiply(L).multiply(s.inv) : new THREE.Matrix4(); s.A.elements[13] += L ? up : 0; u.set(s.x, s.y, s.z, L ? 1 : 0); U.uAil.value[i].copy(s.A);
        const E4 = s.W.elements, S4 = U.uSlip.value[i], G4 = U.uSag.value[i], sl = SLIDE[s.t]; S4.set(0, 0, 0, 0); // see popIt: things slide on a table, a post of the goal is sunk
        if (sl) { const v = slid(t) * sl[1] * s.k; S4.set(E4[0] * v, E4[2] * v, E4[13] + sl[0], .5 + sl[3]); G4.set(-E4[8], -E4[10], sl[2] + E4[12] * E4[8] + E4[14] * E4[10]); } else if (s.t === 'goal') { const v = .24 * s.k; S4.set(0, 0, E4[13], 2); G4.set(E4[0] * v, E4[2] * v, -(E4[12] * E4[0] + E4[14] * E4[2]) * v + 1.25 * v); } U.uSide.value[i].set(...(s.side || [0, 0, 1]));
        if (s.shown) extras(s, t, s.k, h);
        // the sign: over the thing, a little larger the farther we are, never hidden by anything of the world
        const q = signs[i], size = clamp(far * .026, .62, 1.7) * (h != null ? 1 - clamp(h / .2) : back((e - .25) / .35)), ask = (s.shown || view === 'out') && size > .01; q.visible = ask; const hop = s.hop = clamp((s.hop || 0) + (pointed === id ? .12 : -.08)), lift = hop * abs(sin(t * 7)) * .26 * size;
        q.position.set(s.mid.x, (view === 'out' && !s.out ? max(s.top, high(s.x, s.z)) : s.top) + .12 + .05 * sin(t * 2.1 + id) + lift + (s.how === 'spray' ? .25 : 0) + (s.how === 'note' ? .55 : s.t === 'trophies' ? .45 : 0), s.far); q.scale.setScalar(max(.001, size * (1 + .14 * hop))); if (h == null && ask) hits.set(id, { s, y: q.position.y - lift + size * .52, r: size * .5 });
      }
      for (let i = n; i < MAX; i++) { U.uSick.value[i].w = 0; signs[i].visible = false; }
      for (const m of [drops, pools, ...Object.values(made)]) { m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
      // hammer and spanner: a small puff at every knock (times from people.js)
      for (const a of sim?.agents || []) if (a.anim === 'repair') { const w = a.repairing ||= { t0: t, last: -1 }, u = (t - w.t0) % 4, B = a.fix?.tool === 'spanner' ? [1, 2, 3.05] : [.5, 1.15, 1.8, 3.2, 3.52], k = B.findLastIndex(b => u >= b); if (k !== w.last) { w.last = k; if (k >= 0 && seenBy(a)) { const y = a.y + (a.fix?.y ?? .4); touch.puffs(a.x + sin(a.rot) * .42, y - .09, a.z + cos(a.rot) * .42, .07); } } } else if (a.repairing) a.repairing = null;
    },
    over(px, py, project, u) { for (const [id, h] of hits) { const p = project(h.s.mid.x, h.y, h.s.far); if (Math.hypot(px - p.px, py - p.py) < max(14, h.r * u)) return id; } return null; },
    point(id) { pointed = id; },
  };
}
