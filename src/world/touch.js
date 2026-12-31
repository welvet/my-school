// How things feel: one table of times and sizes, the curves, neighbours that hop, puffs and crumbs. Used by the shader in mesh.js, the hand and the moving parts.
import * as THREE from 'three';
export const time = { value: 0 };
export const T = { // cells and seconds
  hover: { up: .07, scale: .03, s: .12 }, lift: { squash: .9, dip: .06, up: .6, stretch: 1.08, s: .2 }, carry: { lag: .09, pull: .7, tilt: .16, bob: .02 },
  land: { fall: .11, squash: .82, wide: 1.09, hit: .06, settle: .24 }, no: { s: .26, sway: .1, hang: .2, up: .12 }, turn: { s: .22, up: .12 },
  hop: { up: .11, small: .05, s: .18, perCell: .035, reach: 2.2 }, puff: { n: 7, s: .32, r: .11 }, pad: { s: .16 }, tile: { each: .025, most: .4 }, undo: { s: .32, up: 1.1 }, jump: .34,
};
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, outQ = t => 1 - (1 - t) ** 3;
export const back = t => { t = clamp(t) - 1; return 1 + t * t * (2.7 * t + 1.7); }; // goes a little too far and comes back
const V4 = () => new THREE.Vector4();
// what the shader reads. hop: x z time height · hover, blush: x z amount · fall: where a thing comes from when it leaves the hand · move: dx, height of the arc, dz, turn
const uniforms = { uHop: { value: [V4(), V4(), V4(), V4()].map(v => v.set(0, 0, -9, 0)) }, uHover: { value: V4().set(-99, 0, 0, 0) }, uBlush: { value: V4().set(-99, 0, 0, 0) }, uFall: { value: V4().set(0, T.lift.up, 0, 0) }, uRed: { value: 0 }, uJump: { value: V4().set(-99, 0, -9, 0) }, uMove: { value: V4() },
  uAil: { value: [0, 1, 2].map(() => new THREE.Matrix4()) }, uSick: { value: [0, 1, 2].map(() => V4().set(0, 0, 0, 0)) }, uSlip: { value: [0, 1, 2].map(() => V4().set(0, 0, 0, 0)) }, uSag: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, uSide: { value: [0, 1, 2].map(() => new THREE.Vector3(0, 0, 1)) } }; // broken things: how they are bent, their pivot, the side of the wall they hang on
// something was clicked: it ducks, jumps and lands. t: seconds since then. Height, stretch, width
export const jump = t => { const k = t / T.jump; if (!(k > 0 && k < 1)) return { up: 0, s: 1, w: 1 }; const q = Math.sin(k * Math.PI * 2 - Math.PI / 2 + .6) * Math.sin(k * Math.PI); return { up: .26 * Math.max(0, Math.sin((k - .15) / .7 * Math.PI)) * (k > .15 && k < .85 ? 1 : 0), s: 1 + .12 * q, w: 1 - .07 * q }; };
let n = 0; const bits = []; // puffs and crumbs in the air
export const touch = {
  uniforms,
  jump(x, z) { uniforms.uJump.value.set(x, z, time.value, 0); },
  hop(x, z, up = T.hop.up, late = 0) { uniforms.uHop.value[n++ % 4].set(x, z, time.value + late, up); },
  puffs(x, y, z, r = .42, late = 0) { for (let i = 0; i < T.puff.n; i++) { const a = i / T.puff.n * Math.PI * 2 + .3; bits.push({ x: x + Math.cos(a) * r, y: y + .09, z: z + Math.sin(a) * r, dx: Math.cos(a) * .44, dy: .1, dz: Math.sin(a) * .44, r: T.puff.r, born: time.value + late, s: T.puff.s, c: 0 }); } },
  crumbs(x, y, z, r = .3, back = false) { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * (.4 + .6 * (i * 7 % 9) / 9); bits.push({ x: x + Math.cos(a) * q, y: y + .06, z: z + Math.sin(a) * q, dx: Math.cos(a) * .35, dy: .22, dz: Math.sin(a) * .35, r: .045 + .02 * (i % 3), born: time.value + (back ? 0 : .16), s: back ? .26 : .42, c: 1 + i % 2, back }); } },
  // the same as in the shader, for parts that are meshes of their own: up, height, width
  at(x, z) { let up = 0, s = 1, w = 1; for (const h of uniforms.uHop.value) { const d = Math.hypot(x - h.x, z - h.y); if (d <= .05 || d >= T.hop.reach) continue; const t = (time.value - h.z - d * T.hop.perCell) / T.hop.s; if (t > 0 && t < 1) { const u = Math.sin(t * Math.PI); up += h.w * u; s += .05 * u; w -= .02 * u; } }
    const v = uniforms.uHover.value; if (Math.abs(v.x - x) + Math.abs(v.y - z) < .03) { up += T.hover.up * v.z; s += T.hover.scale * v.z; w += T.hover.scale * v.z; } const j = uniforms.uJump.value; if (Math.abs(j.x - x) + Math.abs(j.y - z) < .03) { const q = jump(time.value - j.z); up += q.up; s *= q.s; w *= q.w; } return { up, s, w }; },
};
export function landing(t) { const L = T.land, f = uniforms.uFall.value; if (t < L.fall) { const k = clamp(t / L.fall) ** 2; return { x: f.x * (1 - k), y: f.y * (1 - k), z: f.z * (1 - k), s: 1 + .06 * Math.sin(k * Math.PI), w: 1 - .03 * Math.sin(k * Math.PI) }; }
  const h = clamp((t - L.fall) / L.hit), r = clamp((t - L.fall - L.hit) / L.settle), w = h < 1 ? h : r >= 1 ? 0 : Math.exp(-4.2 * r) * Math.cos(r * 9.42); return { x: 0, y: 0, z: 0, s: 1 - (1 - L.squash) * w, w: 1 + (L.wide - 1) * w }; }
export function lifting(t) { const L = T.lift; if (t < L.dip) { const k = Math.sin(clamp(t / L.dip) * Math.PI / 2); return { y: 0, s: mix(1, L.squash, k), w: mix(1, 1.05, k) }; } const k = clamp((t - L.dip) / L.s); return { y: L.up * back(k), s: k < 1 ? 1 + (L.stretch - 1) * Math.sin(k * Math.PI) - (1 - L.squash) * (1 - k) ** 6 : 1, w: 1 }; }
// draws the puffs and crumbs, one call for all
export function createBits(scene, colors) {
  const MAX = 260, g = new THREE.IcosahedronGeometry(1, 2), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), MAX), M = new THREE.Matrix4(), c = colors.map(q => new THREE.Color(q)); g.computeVertexNormals(); m.setColorAt(0, c[0]); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; scene.add(m);
  return () => { let k = 0; for (let i = bits.length; i--;) { const b = bits[i], t = (time.value - b.born) / b.s; if (t >= 1 || t < -9) { bits.splice(i, 1); continue; } if (t <= 0 || k >= MAX) continue; const q = b.back ? 1 - t : outQ(t), s = b.r * (b.back ? 1 : t < .15 ? t / .15 : 1 - ((t - .15) / .85) ** 2); if (s < .002) continue;
    M.makeScale(s, s, s).setPosition(b.x + b.dx * q, b.y + b.dy * (b.c ? Math.sin(q * 3.14) + .1 : q), b.z + b.dz * q); m.setMatrixAt(k, M); m.setColorAt(k++, c[b.c]); }
    m.count = k; m.visible = k > 0; if (k) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
}
