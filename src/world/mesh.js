// Merged geometry whose pieces pop in and out on the graphics card: one draw call, any number of moving pieces.
import * as THREE from 'three';
export const time = { value: 0 };
export const NONE = 0, RISE = 1, TILE = 2, DROP = 3, PUFF = 4, GONE = 5;
const cache = new Map();
export const col = c => { if (c.isColor) return c; let v = cache.get(c); if (!v) cache.set(c, v = new THREE.Color(c)); return v; };
export const shade = (c, k) => new THREE.Color(c).multiplyScalar(k);

const HEAD = `attribute vec3 aPiv; attribute vec2 aPop; uniform float uTime;
float backOut(float t){ t=clamp(t,0.,1.)-1.; return 1.+t*t*(2.7*t+1.7); }
vec3 popIt(vec3 p){
  float k=aPop.y, e=uTime-aPop.x; vec3 s=vec3(1.); float up=0.;
  if(k<.5) return p;
  if(k>4.5){ float q=1.-smoothstep(0.,.2,e); s=vec3(q); up=(1.-q)*.3; }
  else if(e<=0.) return aPiv;
  else if(k<1.5){ float q=backOut(e/.42); s=vec3(1.,q,1.); }
  else if(k<2.5){ float q=backOut(e/.34); s=vec3(q); up=.5*(1.-clamp(e/.34,0.,1.)); }
  else if(k<3.5){ float f=clamp(e/.22,0.,1.); up=1.8*(1.-f*f); float b=clamp((e-.22)/.38,0.,1.), w=sin(b*9.4)*(1.-b)*(1.-b); s=mix(vec3(.5),vec3(1.),clamp(e/.12,0.,1.)); if(e>.22) s*=vec3(1.+.22*w,1.-.34*w,1.+.22*w); }
  else s=vec3(backOut(e/.4));
  return aPiv+(p-aPiv)*s+vec3(0.,up,0.);
}
`;
export const snow = { value: 0 }, dusk = { value: 0 };
// pop: pieces may grow. out: stands outdoors, so snow lies on it and its windows shine in the evening.
const patch = (m, pop = true, out = false) => { m.onBeforeCompile = s => {
  Object.assign(s.uniforms, { uTime: time, uSnow: snow, uDusk: dusk }); if (pop) s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = popIt(position);');
  if (!out) return;
  s.vertexShader = 'varying vec4 vOut;\n' + s.vertexShader.replace('#include <project_vertex>', 'vOut = vec4((modelMatrix * vec4(transformed, 1.)).xyz, normal.y);\n#include <project_vertex>');
  s.fragmentShader = 'varying vec4 vOut; uniform float uSnow, uDusk;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float hard = (1. - step(.45, vOut.y)) * step(diffuseColor.g, diffuseColor.r * 1.25); // road, paving, sand: swept, so they can still be told apart
    float glass = step(diffuseColor.r * 1.35, diffuseColor.b) * step(.4, diffuseColor.g) * step(abs(vOut.w), .2);
    float lie = uSnow * smoothstep(.3, .65, vOut.w) * (1. - .6 * hard) * (.93 + .07 * sin(vOut.x * 1.3) * sin(vOut.z * 1.7));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.74, .8, .88), lie);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += glass * uDusk * vec3(1., .66, .22);');
}; m.customProgramCacheKey = () => 'world' + pop + out; return m; };
const lambert = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
export const popMat = patch(lambert({ shadowSide: THREE.DoubleSide })), popOutMat = patch(lambert({ shadowSide: THREE.DoubleSide }), true, true), outMat = patch(lambert(), false, true);
const popDepth = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));

const V = new THREE.Vector3(), N = new THREE.Vector3(), NM = new THREE.Matrix3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), T = new THREE.Vector3();
export const at = (x, y, z, rot = 0, s = 1) => M.compose(T.set(x, y, z), Q.setFromEuler(E.set(0, rot, 0)), S.set(s, s, s));
const FACES = [[0, 1, 1, 1, 0], [0, -1, 1, 0, 0], [1, 1, 0, 1, 0], [1, -1, 0, 1, 0], [2, 1, 0, 1, 0], [2, -1, 0, 1, 0]];

export class Batch {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.idx = []; this.pieces = []; this.now = null; }
  get n() { return this.pos.length / 3; }
  // everything added after this call belongs to one piece that grows from (x,y,z)
  piece(key, x, y, z, kind = PUFF, late = 0) { this.now = { key, x, y, z, kind, late, a: this.n, b: this.n }; this.pieces.push(this.now); return this; }
  vert(x, y, z, nx, ny, nz, c) { this.pos.push(x, y, z); this.nor.push(nx, ny, nz); this.col.push(c.r, c.g, c.b); }
  // c: one colour, or six: east west top bottom south north
  box(x0, y0, z0, x1, y1, z1, c) {
    const lo = [x0, y0, z0], hi = [x1, y1, z1];
    for (let i = 0; i < 6; i++) {
      const cc = Array.isArray(c) ? c[i] : c; if (!cc) continue;
      const ax = i >> 1, sg = i & 1 ? -1 : 1, u = (ax + 1) % 3, v = (ax + 2) % 3, a = this.n, n = [0, 0, 0]; n[ax] = sg;
      for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const w = [0, 0, 0]; w[ax] = sg > 0 ? hi[ax] : lo[ax]; w[u] = p ? hi[u] : lo[u]; w[v] = q ? hi[v] : lo[v]; this.vert(...w, ...n, col(cc)); }
      sg > 0 ? this.idx.push(a, a + 1, a + 2, a, a + 2, a + 3) : this.idx.push(a, a + 2, a + 1, a, a + 3, a + 2);
    }
    if (this.now) this.now.b = this.n; return this;
  }
  tri(a, b, c, color) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    N.set(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize(); const i = this.n, k = col(color);
    for (const p of [a, b, c]) this.vert(p[0], p[1], p[2], N.x, N.y, N.z, k); this.idx.push(i, i + 1, i + 2); if (this.now) this.now.b = this.n;
  }
  quad(a, b, c, d, color) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
  geo(g, m, tint) {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, a = this.n, t = tint && col(tint); NM.getNormalMatrix(m);
    const e = m.elements; if (!t && c && e[0] === 1 && e[5] === 1 && e[10] === 1 && !e[8] && p.array && !p.isInterleavedBufferAttribute) { // only moved: copy, which is what most things are
      const P = p.array, n3 = n.array, c3 = c.array; for (let i = 0; i < P.length; i += 3) { this.pos.push(P[i] + e[12], P[i + 1] + e[13], P[i + 2] + e[14]); this.nor.push(n3[i], n3[i + 1], n3[i + 2]); this.col.push(c3[i], c3[i + 1], c3[i + 2]); }
    } else for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(m); N.fromBufferAttribute(n, i).applyMatrix3(NM).normalize();
      this.pos.push(V.x, V.y, V.z); this.nor.push(N.x, N.y, N.z);
      const r = c ? c.getX(i) : 1, gg = c ? c.getY(i) : 1, b = c ? c.getZ(i) : 1; t ? this.col.push(r * t.r, gg * t.g, b * t.b) : this.col.push(r, gg, b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(a + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.idx.push(a + i);
    if (this.now) this.now.b = this.n; return this;
  }
  build(pop) {
    const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n));
    f('position', this.pos, 3); f('normal', this.nor, 3); f('color', this.col, 3); g.setIndex(this.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.idx), 1) : new THREE.BufferAttribute(new Uint16Array(this.idx), 1));
    if (pop) { f('aPiv', pop[0], 3); f('aPop', pop[1], 2); } return g;
  }
}
export function solid(batch, mat = new THREE.MeshLambertMaterial({ vertexColors: true })) { const m = new THREE.Mesh(batch.build(), mat); m.castShadow = m.receiveShadow = true; return m; }

// A part of the world that is rebuilt as a whole but only animates what is new or gone.
export class Layer {
  constructor(parent, mat = popMat) { this.mat = mat; this.group = new THREE.Group(); parent.add(this.group); this.born = new Map(); this.mesh = this.dying = null; this.sig = null; this.batch = null; }
  set(batch, animate) {
    const now = time.value, piv = new Float32Array(batch.n * 3), pop = new Float32Array(batch.n * 2), born = new Map();
    const fresh = animate ? batch.pieces.filter(p => !this.born.has(p.key)) : [];
    let lo = Infinity, hi = -Infinity; for (const p of fresh) { const d = p.x + p.z; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const spread = Math.min(.75, fresh.length * .035), F = new Set(fresh);
    for (const p of batch.pieces) {
      const b = F.has(p) ? now + p.late + (p.x + p.z - lo) / (hi - lo || 1) * spread : this.born.get(p.key) ?? -9;
      born.set(p.key, b);
      for (let i = p.a; i < p.b; i++) { piv[i * 3] = p.x; piv[i * 3 + 1] = p.y; piv[i * 3 + 2] = p.z; pop[i * 2] = b; pop[i * 2 + 1] = now - b > 2 ? NONE : p.kind; }
    }
    this.kill(this.dying); this.dying = null;
    if (animate && this.batch) { // what has just been removed shrinks away
      const o = this.batch, d = new Batch(), dp = [], dq = [];
      for (const p of o.pieces) if (!born.has(p.key) && p.b > p.a) { const base = d.n; for (let i = p.a; i < p.b; i++) { d.vert(...o.pos.slice(i * 3, i * 3 + 3), ...o.nor.slice(i * 3, i * 3 + 3), { r: o.col[i * 3], g: o.col[i * 3 + 1], b: o.col[i * 3 + 2] }); dp.push(p.x, p.y, p.z); dq.push(now, GONE); } p.shift = base - p.a; p.dead = 1; }
      if (d.n) { const dead = o.pieces.filter(p => p.dead).sort((a, b) => a.a - b.a); let k = 0; const tri = o.idx; // triangles come in the same order as pieces
        for (let i = 0; i < tri.length; i += 3) { while (k < dead.length && tri[i] >= dead[k].b) k++; if (k === dead.length) break; if (tri[i] >= dead[k].a) d.idx.push(tri[i] + dead[k].shift, tri[i + 1] + dead[k].shift, tri[i + 2] + dead[k].shift); }
        this.dying = this.show(d.build([dp, dq])); setTimeout(m => { if (this.dying === m) this.dying = null; this.kill(m); }, 400, this.dying); }
    }
    this.kill(this.mesh); this.mesh = batch.n ? this.show(batch.build([piv, pop])) : null; this.born = born; this.batch = batch;
  }
  show(g) { const m = new THREE.Mesh(g, this.mat); m.customDepthMaterial = popDepth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.group.add(m); return m; }
  kill(m) { if (m) { this.group.remove(m); m.geometry.dispose(); } }
}
