// A small box of building bricks: everything is made of bevelled boxes, turned pieces and balls with vertex colours.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { C } from './palette.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Box with cut edges. top: [sx, sz] scales the upper end.
export function chamfer(w, h, d, r = .02, top) {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const H = [w / 2, h / 2, d / 2], out = [];
  const P = (c, a) => { const v = c.map((s, i) => s * (i === a ? H[i] : H[i] - r)); if (top && v[1] > 0) { v[0] *= top[0]; v[2] *= top[1]; } return V(...v); };
  const tri = (a, b, c) => { const n = b.clone().sub(a).cross(c.clone().sub(a)); n.dot(V(0, 0, 0).add(a).add(b).add(c)) < 0 ? out.push(a, c, b) : out.push(a, b, c); };
  const quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3;
    for (const s of [-1, 1]) { const q = (u, v) => { const k = []; k[a] = s; k[b] = u; k[c] = v; return P(k, a); }; quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)); }
    for (const u of [-1, 1]) for (const v of [-1, 1]) { const q = (s, ax) => { const k = []; k[a] = s; k[b] = u; k[c] = v; return P(k, ax); }; quad(q(-1, b), q(1, b), q(1, c), q(-1, c)); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(P([x, y, z], 0), P([x, y, z], 1), P([x, y, z], 2));
  const g = new THREE.BufferGeometry().setFromPoints(out); g.computeVertexNormals(); return g;
}
const FONT = { Q: '111101101111001', W: '101101111111101', X: '101101010101101', Z: '111001010100111', '!': '010010010000010', '?': '111001011000010', '.': '000000000000010', V: '101101101101010', G: '111100101101111', D: '110101101101110', F: '111100110100100', C: '111100100100111', J: '001001001101111', Y: '101101010010010', S: '111100111001111', K: '101101110101101', O: '111101101101111', L: '100100100100111', A: '010101111101101', B: '110101110101110', U: '101101101101111', M: '101111111101101', T: '111010010010010', P: '111101111100100', H: '101101111101101', I: '111010010010111', N: '110101101101101', R: '110101110101101', E: '111100110100111', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001011001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111', '+': '000010111010000', '=': '000111000111000', '-': '000000111000000', ':': '000010000010000' };

export class Kit {
  list = []; m = new THREE.Matrix4();
  // o: rx ry rz, s (number or [x,y,z])
  add(g, color, x = 0, y = 0, z = 0, o = {}) {
    if (g.index) g = g.toNonIndexed(); else g = g.clone();
    for (const k in g.attributes) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const s = o.s ?? 1, m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s));
    g.applyMatrix4(m.premultiply(this.m));
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.list.push(g); return this;
  }
  box(w, h, d, x, y, z, color, o = {}) { return this.add(o.r === 0 ? new THREE.BoxGeometry(w, h, d) : chamfer(w, h, d, o.r ?? Math.min(.025, w / 4, h / 4, d / 4), o.top), color, x, y, z, o); }
  // Plain box for tiny and flat things
  slab(w, h, d, x, y, z, color, o = {}) { return this.box(w, h, d, x, y, z, color, { ...o, r: 0 }); }
  cyl(r1, r2, h, x, y, z, color, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, o.seg || 12, 1, !!o.open), color, x, y, z, o); }
  ball(r, x, y, z, color, o = {}) { return this.add(o.rough ? new THREE.IcosahedronGeometry(r, o.rough - 1) : new THREE.SphereGeometry(r, o.seg || 12, Math.round((o.seg || 12) * .7)), color, x, y, z, o); }
  ring(r, t, x, y, z, color, o = {}) { return this.add(new THREE.TorusGeometry(r, t, o.seg || 6, o.n || 18, o.arc || Math.PI * 2), color, x, y, z, o); }
  // Bar between two points
  bar(a, b, t, color, o = {}) { const A = V(...a), D = V(...b).sub(A), g = o.square ? new THREE.BoxGeometry(t * 2, D.length(), t * 2) : new THREE.CylinderGeometry(t, t, D.length(), o.seg || 7);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), D.clone().normalize())); const c = A.addScaledVector(D, .5); return this.add(g, color, c.x, c.y, c.z); }
  // Triangular roof, ridge along x, open sides closed; y is the eaves
  prism(w, h, d, x, y, z, color, o = {}) { const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]), g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return this.add(g, color, x, y, z, o); }
  text(str, x, y, z, px, color, o = {}) { str = String(str).toUpperCase(); for (const ch of str) if (!/[ VÄÖÅ]/.test(ch) && !FONT[ch]) console.warn('no letter', ch); // small brick letters on a wall that faces south
    const w = (str.length * 4 - 1) * px; this.at(x, y, z, o.ry || 0, () => [...str].forEach((ch, i) => { if (ch === 'V') { for (const s of [-1, 1]) this.slab(px * .95, px * 5.05, px * .5, (i * 4 + 1.5 + s * .62) * px - w / 2, 0, 0, color, { rz: -s * .24 }); return; } const f = FONT[{ Ä: 'A', Ö: 'O', Å: 'A' }[ch] || ch]; if (ch === 'Å') this.slab(px * .95, px * .85, px * .5, (i * 4 + 1.5) * px - w / 2, 3.7 * px, 0, color); if (ch === 'Ä' || ch === 'Ö') for (const d of [.4, 2.6]) this.slab(px * .85, px * .85, px * .5, (i * 4 + d) * px - w / 2, 3.7 * px, 0, color); if (f) for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (f[r * 3 + c] === '1') this.slab(px * 1.02, px * 1.02, px * .5, (i * 4 + c + .5) * px - w / 2, (2 - r) * px, 0, color); }), o.rx); return this;
  }
  at(x, y, z, ry, fn, rx = 0) { const old = this.m; this.m = old.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), V(1, 1, 1))); fn(); this.m = old; return this; }
  // ao: a soft darkening near the ground so that things sit on the floor
  build(ao = .2) {
    const g = mergeGeometries(this.list); const p = g.attributes.position, c = g.attributes.color, n = g.attributes.normal;
    if (ao) for (let i = 0; i < p.count; i++) { const k = 1 - ao * Math.exp(-Math.max(0, p.getY(i)) * 7) - (n.getY(i) < -.5 ? .15 : 0); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
    g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}

// The kit as files in src/things see it: every brick returns the list of what it made, so bricks can be sorted into parts.
// k.C are the colours, k.random(seed) gives the same "random" numbers every time.
export function thingKit() {
  const kit = new Kit(), k = { C, random: n => () => (n = (n * 16807) % 2147483647) / 2147483647 };
  for (const name of ['add', 'box', 'slab', 'cyl', 'ball', 'ring', 'bar', 'prism', 'text', 'at']) k[name] = (...a) => { const n = kit.list.length; kit[name](...a); return kit.list.slice(n); };
  k.disc = (r, x, y, z, color, o = {}) => k.add(new THREE.CircleGeometry(r, o.seg || 14), color, x, y, z, o);
  return k;
}
export const assemble = (pieces, ao = .2) => { const kit = new Kit(); kit.list = pieces.flat(Infinity).filter(Boolean); return kit.build(ao); };
