// Merged geometry whose pieces pop in and out on the graphics card: one draw call, any number of moving pieces.
import * as THREE from 'three';
import { soften } from './art.js';
import { SEASON } from '../art/palette.js';
import { calm, LIGHT } from './look.js';
import { U, CORNER, GLSL, PAINT } from './season.js';
import { touch, time, T as TT } from './touch.js';
export { time };
export const NONE = 0, RISE = 1, TILE = 2, DROP = 3, PUFF = 4, GONE = 5, STAND = 6, MOVE = 7, BACK = 8;
const cache = new Map();
export const col = c => { if (c.isColor) return c; let v = cache.get(c); if (!v) cache.set(c, v = new THREE.Color(calm(c))); return v; };
export const shade = (c, k) => new THREE.Color(calm(c)).multiplyScalar(k);

// The same movements as in touch.js, on the graphics card. A thing that has landed (STAND) still answers: it hops, rises under the mouse, blushes.
const HEAD = `attribute vec3 aPiv; attribute vec2 aPop; uniform float uTime; uniform vec4 uHop[4]; uniform float uRed; uniform vec4 uHover, uBlush, uFall, uMove, uJump, uSick[3], uSlip[3]; uniform mat4 uAil[3]; uniform vec3 uSide[3], uSag[3]; varying float vBlush;
float backOut(float t){ t=clamp(t,0.,1.)-1.; return 1.+t*t*(2.7*t+1.7); }
bool same(vec2 p){ return abs(aPiv.x-p.x)+abs(aPiv.z-p.y)<.03; }
vec3 popIt(vec3 p){
  if(aPop.y>.5) for(int i=0;i<3;i++) if(uSick[i].w>.5&&same(uSick[i].xz)&&abs(aPiv.y-uSick[i].y)<.7&&dot(p.xz,uSide[i].xy)+uSide[i].z>-.01){ float w=dot(p.xz,uSag[i].xy)+uSag[i].z; if(uSlip[i].w>1.5) p.y=uSlip[i].z+(p.y-uSlip[i].z)*(1.-max(0.,w)); else if(uSlip[i].w>.5&&w>0.&&(p.y>uSlip[i].z||p.y>uSlip[i].z-.012&&distance(p.xz,aPiv.xz)<uSlip[i].w-.5)) p.xz+=uSlip[i].xy; p=(uAil[i]*vec4(p,1.)).xyz; break; }
  float k=aPop.y, e=uTime-aPop.x, up=0.; vec3 s=vec3(1.), go=vec3(0.), q=p-aPiv; vBlush=0.;
  if(k<.5) return p;
  if(k>4.5&&k<5.5){ float t=clamp(e/.26,0.,1.); t*=t; vBlush=clamp(e/.07,0.,1.)*.75*uRed; s=t>=1.?vec3(0.):vec3(1.+.22*t,1.-.97*t,1.+.22*t); }
  else if(k>7.5){ float t=clamp(e/.32,0.,1.); s=vec3(1.-t*t); go=vec3(0.,0.,3.2*t*t); up=1.5*sin(t*2.4); }
  else if(e<=0.&&k<5.5) return aPiv;
  else if(k<1.5) s=vec3(1.,backOut(e/.42),1.);
  else if(k<2.5){ float t=backOut(e/.24); s=vec3(t); up=.3*(1.-clamp(e/.24,0.,1.)); }
  else if(k<3.5){ float f=clamp(e/.11,0.,1.); f*=f; go=vec3(uFall.x,0.,uFall.z)*(1.-f); up=uFall.y*(1.-f); s=vec3(1.-.03*sin(f*3.14),1.+.06*sin(f*3.14),1.-.03*sin(f*3.14));
    if(e>.11){ float h=clamp((e-.11)/.06,0.,1.), r=clamp((e-.17)/.24,0.,1.), w=e<.17?h:(r>=1.?0.:exp(-4.2*r)*cos(r*9.42)); s=vec3(1.+.09*w,1.-.18*w,1.+.09*w); } }
  else if(k<4.5) s=vec3(backOut(e/.32));
  else if(k<6.5) {}
  else { float t=clamp(e/.32,0.,1.), b=1.-backOut(t), a=uMove.w*b, c=cos(a), n=sin(a); q=vec3(c*q.x+n*q.z,q.y,c*q.z-n*q.x); go=vec3(uMove.x,0.,uMove.z)*(1.-t*t*(3.-2.*t)); up=uMove.y*sin(t*3.14); }
  if(k>2.5&&k<7.5&&(k<4.5||k>5.5)){
    for(int i=0;i<4;i++){ vec4 h=uHop[i]; float d=distance(aPiv.xz,h.xy); if(d>.05&&d<2.2){ float t=(uTime-h.z-d*.035)/.18; if(t>0.&&t<1.){ float u=sin(t*3.14); up+=h.w*u; s*=vec3(1.-.02*u,1.+.05*u,1.-.02*u); } } }
    if(same(uHover.xy)){ up+=.07*uHover.z; s*=1.+.03*uHover.z; }
    if(same(uJump.xy)){ float t=(uTime-uJump.z)/.34; if(t>0.&&t<1.){ float w=sin(t*6.283-.971)*sin(t*3.1416); up+=.26*max(0.,sin(clamp((t-.15)/.7,0.,1.)*3.1416)); s*=vec3(1.-.07*w,1.+.12*w,1.-.07*w); } }
    if(same(uBlush.xy)) vBlush=uBlush.z;
  }
  return aPiv+go+q*s+vec3(0.,up,0.);
}
`;
// Soft shadow edges cost 17 looks into the shadow picture for every pixel. Most pixels are wholly in the light or wholly in the shade: five looks are enough to know that.
{ const K = THREE.ShaderChunk, i = K.shadowmap_pars_fragment.indexOf('shadow = (', K.shadowmap_pars_fragment.indexOf('SHADOWMAP_TYPE_PCF )')), end = ') * ( 1.0 / 17.0 );', j = K.shadowmap_pars_fragment.indexOf(end, i); if (i > 0 && j > i) { const tap = (x, y) => `texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ), shadowCoord.z )`, all = K.shadowmap_pars_fragment.slice(i, j + end.length);
  K.shadowmap_pars_fragment = K.shadowmap_pars_fragment.slice(0, i) + `shadow = ${['dx0,dy0', 'dx1,dy0', 'dx0,dy1', 'dx1,dy1', '0.0,0.0'].map(q => tap(...q.split(','))).join(' + ')}; if (shadow > .5 && shadow < 4.5) { ${all} } else shadow *= .2;` + K.shadowmap_pars_fragment.slice(j + end.length); } }
export const snow = U.uSnow, dusk = { value: 0 };
// pop: pieces may grow. out: stands outdoors, so snow lies on it and its windows shine in the evening. more: other changes to the shader
const WARM = `vec3(${new THREE.Color(SEASON.window).toArray().map(v => v.toFixed(3))})`, SNOW = `vec3(${new THREE.Color(SEASON.snow).toArray().map(v => v.toFixed(3))})`;
const patch = (m, pop = true, out = false, name = '', more, land) => { m.onBeforeCompile = s => {
  Object.assign(s.uniforms, { uTime: time, uDusk: dusk, ...U, ...touch.uniforms });
  if (pop) { s.vertexShader = (out ? '' : 'varying float vLow;\n') + HEAD + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = popIt(position);' + (out ? '' : ' vLow = transformed.y;')); s.fragmentShader = 'varying float vBlush;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .13, .1), vBlush * .7);'); }
  if (out) {
    s.vertexShader = 'varying vec4 vOut;\n' + (land ? '' : CORNER) + s.vertexShader.replace('#include <project_vertex>', 'vOut = vec4((modelMatrix * vec4(transformed, 1.)).xyz, normal.y);\n' + (land ? '' : 'mark(vColor.rgb, vOut.xyz, vOut.w);\n') + '#include <project_vertex>');
    s.fragmentShader = 'varying vec4 vOut; uniform float uDusk;\n' + (land ? '' : 'varying vec4 vMark;\n') + GLSL + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float glass = step(diffuseColor.r * 1.35, diffuseColor.b) * step(.4, diffuseColor.g) * step(abs(vOut.w), .2), lamp = glass * max(uDusk, uGlow * .85);
    ${PAINT(!!land)}
    diffuseColor.rgb = mix(diffuseColor.rgb, ${WARM}, glass * uGlow); diffuseColor.rgb *= 1. - .75 * lamp; // by day in winter the lamps behind the windows are on`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += lamp * vec3(1.15, .68, .24);');
  }
  else s.fragmentShader = 'uniform float uDusk;\n' + (pop ? 'varying float vLow;\n' + GLSL : '') + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + (pop ? `
    if (vLow < .5 && diffuseColor.g > diffuseColor.r * 1.1) { float k = greens(diffuseColor.rgb).y; diffuseColor.rgb = mix(herb(diffuseColor.rgb, k), ${SNOW}, k * smoothstep(.3, .8, uSnow)); } // the tufts at the foot of the wall` : '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.5, .37, .02) * uDusk;'); // indoors the lamps are lit
  more?.(s);
}; m.customProgramCacheKey = () => 'world' + pop + out + name; return m; };
const lambert = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), soften_ = m => soften(m, LIGHT);
export const popMat = soften_(patch(lambert({ shadowSide: THREE.DoubleSide }))), popOutMat = soften_(patch(lambert({ shadowSide: THREE.DoubleSide }), true, true)), outMat = soften_(patch(lambert({ shadowSide: THREE.DoubleSide }), false, true)), landMat = (name, more, land = true) => patch(lambert(), false, true, name, more, land);
const popDepth = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
// Dark patches under things and along walls: the vertex alpha says how dark
export const patchMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
patchMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= diffuseColor.a * (3. - 2. * diffuseColor.a); diffuseColor.a *= ' + LIGHT.patch.toFixed(2) + ';'); };

const V = new THREE.Vector3(), N = new THREE.Vector3(), NM = new THREE.Matrix3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), T = new THREE.Vector3();
export const at = (x, y, z, rot = 0, s = 1) => M.compose(T.set(x, y, z), Q.setFromEuler(E.set(0, rot, 0)), S.set(s, s, s));
const FACES = [[0, 1, 1, 1, 0], [0, -1, 1, 0, 0], [1, 1, 0, 1, 0], [1, -1, 0, 1, 0], [2, 1, 0, 1, 0], [2, -1, 0, 1, 0]];

export class Batch {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.idx = []; this.pieces = []; this.now = null; }
  get n() { return this.pos.length / 3; }
  // everything added after this call belongs to one piece that grows from (x,y,z)
  piece(key, x, y, z, kind = PUFF, late = 0) { this.now = { key, x, y, z, kind, late, a: this.n, b: this.n }; this.pieces.push(this.now); return this; }
  // this piece is a thing: its id, how it is turned, how far it reaches
  // so flat that its shadow is seen only from near
  low() { this.now.low = 1; return this; }
  // seen by nobody: it only throws the shadow of what is low
  only() { this.now.low = -1; return this; }
  who(id, rot = 0, r = .5) { Object.assign(this.now, { id, rot, r }); return this; }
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

// A finished part, ready to be put together with others: a building that did not change is not made again. Where every piece has its triangles: ia to ib.
export function freeze(b) {
  const idx = Uint32Array.from(b.idx), P = b.pieces; let i = 0; P.forEach((p, k) => { const end = P[k + 1]?.a ?? Infinity; p.ia = i; while (i < idx.length && idx[i] < end) i += 3; p.ib = i; });
  return { frozen: true, n: b.n, pieces: P, pos: new Float32Array(b.pos), nor: new Float32Array(b.nor), col: new Float32Array(b.col), idx, dark: b.shade ? { p: new Float32Array(b.shade.p), c: new Float32Array(b.shade.c), i: Uint32Array.from(b.shade.i) } : null };
}
const flow = (l, k) => { if (l.length === 1) return l[0][k]; const a = new Float32Array(l.reduce((n, e) => n + e[k].length, 0)); let i = 0; for (const e of l) { a.set(e[k], i); i += e[k].length; } return a; };
const steps = (l, k, count) => { if (l.length === 1) return l[0][k]; const a = new Uint32Array(l.reduce((n, e) => n + e[k].length, 0)); let i = 0, v = 0; for (const e of l) { const s = e[k]; for (let j = 0; j < s.length; j++) a[i++] = s[j] + v; v += count(e); } return a; };
export function join(parts) {
  const pieces = [], dark = parts.map(p => p.dark).filter(Boolean); let v = 0, t = 0; for (const e of parts) { for (const p of e.pieces) pieces.push({ ...p, a: p.a + v, b: p.b + v, ia: p.ia + t, ib: p.ib + t }); v += e.n; t += e.idx.length; }
  return { joined: true, n: v, pieces, pos: flow(parts, 'pos'), nor: flow(parts, 'nor'), col: flow(parts, 'col'), idx: steps(parts, 'idx', e => e.n), dark: dark.length ? { p: flow(dark, 'p'), c: flow(dark, 'c'), i: steps(dark, 'i', e => e.p.length / 3) } : null };
}
const attr = (g, k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(a, n));
export const far = { on: false }; // seen from far away the flat pieces throw no shadow. In the index: low pieces, the others, the plain shapes that are only shadows
function shape(o, piv, pop) {
  const g = new THREE.BufferGeometry(), idx = new (o.n > 65535 ? Uint32Array : Uint16Array)(o.idx.length); let i = 0; const ends = [1, 0, -1].map(low => { for (const p of o.pieces) if ((p.low || 0) === low && p.ib > p.ia) { idx.set(o.idx.subarray(p.ia, p.ib), i); i += p.ib - p.ia; } return i; }); g.userData.ends = ends; g.setDrawRange(0, ends[1]);
  attr(g, 'position', o.pos, 3); attr(g, 'normal', o.nor, 3); attr(g, 'color', o.col, 3); g.setIndex(new THREE.BufferAttribute(idx, 1)); attr(g, 'aPiv', piv, 3); attr(g, 'aPop', pop, 2); return g;
}

// A part of the world that is rebuilt as a whole but only animates what is new or gone.
// p.id: a thing the child may hold. It falls when it is put, flies when it only changed its place, crumbles when it is erased, and comes back from crumbs.
export const going = { back: false }; // this change is a step back (undo)
let quiet = null; export const inHand = id => { quiet = id; }; // what is lifted just leaves
const settled = p => p.id != null ? STAND : NONE;
export class Layer {
  constructor(parent, mat = popMat) { this.mat = mat; this.group = new THREE.Group(); parent.add(this.group); this.born = new Map(); this.mesh = this.dying = null; this.sig = null; this.batch = null; this.dead = new Set(); this.shade = new THREE.Mesh(new THREE.BufferGeometry(), patchMat); this.shade.renderOrder = 1; this.shade.frustumCulled = false; this.group.add(this.shade); }
  set(batch, animate, gone = false) { // batch: a Batch or what join() made. gone: what is taken away is gone at once
    if (!batch.joined) batch = join([freeze(batch)]);
    const now = time.value, piv = new Float32Array(batch.n * 3), pop = new Float32Array(batch.n * 2), born = new Map(), old = animate && !gone && this.batch, was = new Map(); if (old) for (const p of old.pieces) if (p.id != null) was.set(p.id, p);
    const fresh = animate ? batch.pieces.filter(p => !this.born.has(p.key)) : [], many = fresh.reduce((n, p) => n + (p.id != null), 0) > 6, flat = many ? fresh : fresh.filter(p => p.id == null), kept = new Set(batch.pieces.map(p => p.id));
    let lo = Infinity, hi = -Infinity; for (const p of flat) { const d = p.x + p.z; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const spread = Math.min(TT.tile.most, flat.length * TT.tile.each), F = new Set(fresh); let puffs = 0;
    for (const p of fresh) if (many) { if (p.kind === DROP) p.kind = PUFF; } else if (p.id != null) { const o = was.get(p.id);
      if (o) { p.kind = MOVE; const m = Math.hypot(o.x - p.x, o.z - p.z) > .1; let a = (o.rot || 0) - (p.rot || 0); a = Math.atan2(Math.sin(a), Math.cos(a)); touch.uniforms.uMove.value.set(o.x - p.x, m ? TT.undo.up : TT.turn.up, o.z - p.z, a); }
      else if (this.dead.delete(p.id)) { p.kind = PUFF; p.late = 0; if (puffs++ < 12) touch.crumbs(p.x, p.y, p.z, .5, true); }
      else if (p.kind === DROP) { p.late = 0; if (puffs++ < 6) { touch.hop(p.x, p.z, TT.hop.up, TT.land.fall); touch.puffs(p.x, p.y, p.z, (p.r || .5) * .9, TT.land.fall); } } }
    for (const p of batch.pieces) {
      const b = F.has(p) ? now + p.late + (p.id != null && !many ? 0 : (p.x + p.z - lo) / (hi - lo || 1) * spread) : this.born.get(p.key) ?? -9;
      born.set(p.key, b); const age = now - b, kind = age > 1 ? settled(p) : F.has(p) ? p.kind : this.kinds?.get(p.key) ?? p.kind; (p.kindNow = kind);
      for (let i = p.a; i < p.b; i++) { piv[i * 3] = p.x; piv[i * 3 + 1] = p.y; piv[i * 3 + 2] = p.z; pop[i * 2] = b; pop[i * 2 + 1] = kind; }
    }
    this.kinds = new Map(batch.pieces.map(p => [p.key, p.kindNow])); this.fates = new Map(batch.pieces.filter(p => p.id != null).map(p => [p.id, { kind: p.kindNow, born: born.get(p.key) }]));
    this.kill(this.dying); this.dying = null;
    if (old) { // what has just been removed goes flat and becomes crumbs
      const o = this.batch, d = new Batch(), dp = [], dq = []; let n = 0, low = 1e9, top = -1e9; for (const p of o.pieces) if (!born.has(p.key) && p.id == null) { low = Math.min(low, p.x + p.z); top = Math.max(top, p.x + p.z); } const span = top - low || 1; // floors go one tile after another; what is taken back flies to the shelf it came from 
      for (const p of o.pieces) if (!born.has(p.key) && p.b > p.a) { if (p.id != null) { if (kept.has(p.id) || p.id === quiet) continue; this.dead.add(p.id); if (going.back) p.home = 1; else if (n++ < 12) { touch.crumbs(p.x, p.y, p.z, (p.r || .5) * .7); if (n < 3) touch.hop(p.x, p.z, TT.hop.small, .2); } }
        const base = d.n; for (let i = p.a; i < p.b; i++) { d.vert(...o.pos.slice(i * 3, i * 3 + 3), ...o.nor.slice(i * 3, i * 3 + 3), { r: o.col[i * 3], g: o.col[i * 3 + 1], b: o.col[i * 3 + 2] }); dp.push(p.x, p.y, p.z); dq.push(p.id != null ? now : now + ((p.x + p.z) - low) / span * .2, p.home ? BACK : GONE); } p.shift = base - p.a; p.dead = 1; }
      if (d.n) { const dead = o.pieces.filter(p => p.dead).sort((a, b) => a.a - b.a); const tri = o.idx;
        for (const p of dead) for (let i = p.ia; i < p.ib; i += 3) if (tri[i] < p.b) d.idx.push(tri[i] + p.shift, tri[i + 1] + p.shift, tri[i + 2] + p.shift);
        this.dying = this.show(d.build([dp, dq])); setTimeout(m => { if (this.dying === m) this.dying = null; this.kill(m); }, 520, this.dying); }
    }
    this.kill(this.mesh); this.mesh = batch.n ? this.show(shape(batch, piv, pop)) : null; this.born = born; this.batch = batch;
    this.shade.geometry.dispose(); const S = batch.dark, g = this.shade.geometry = new THREE.BufferGeometry(); this.shade.visible = !!S?.i.length; if (S) { attr(g, 'position', S.p, 3); attr(g, 'color', S.c, 4); g.setIndex(new THREE.BufferAttribute(S.i, 1)); }
  }
  show(g) { const m = new THREE.Mesh(g, this.mat); m.customDepthMaterial = popDepth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const n = g.userData.ends; if (n) { m.onBeforeShadow = () => { if (far.on) g.setDrawRange(n[0], n[2] - n[0]); }; m.onAfterShadow = () => g.setDrawRange(0, n[1]); } this.group.add(m); return m; }
  kill(m) { if (m) { this.group.remove(m); m.geometry.dispose(); } }
}
