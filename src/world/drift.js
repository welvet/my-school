// What falls from the sky: snow, leaves, petals, rain. All of it moves on the graphics card. It falls round the houses: nothing comes down in an open storey or through a roof.
import * as THREE from 'three';
import { SEASON as S, C } from '../art/palette.js';
import * as L from '../logic.js';
const N = 1400, BOX = [84, 20, 64], c3 = c => new THREE.Color(c);
// n: how many at most. v: how fast it falls. sway, wind: cells. size: cells
const KIND = {
  snow: { n: 1400, v: 1.5, sway: .55, wind: .45, size: .27, colors: ['#ffffff', '#ffffff', S.snow], shape: 0, edge: S.drift },
  leaf: { n: 210, v: .95, sway: 1.1, wind: .8, size: .46, colors: [S.leafYellow, S.leafOrange, S.leafRed], shape: 1 },
  petal: { n: 330, v: .6, sway: .9, wind: .5, size: .26, colors: [S.blossom, S.blossomPink, S.blossom], shape: 1 },
  rain: { n: 800, v: 15, sway: 0, wind: 1.6, size: .9, colors: [S.rain, S.rain, '#ffffff'], shape: 2 },
};
export function createDrift(scene) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(N * 3), b = new Float32Array(N * 3); let seed = 77; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < N * 3; i++) { a[i] = rnd(); b[i] = rnd(); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('aOwn', new THREE.BufferAttribute(b, 3));
  // how high it is built on each cell, in quarters of a cell: 255 = an open storey, nothing falls there
  const W = L.GX, H = L.GZ, high = new Uint8Array(W * H), map = new THREE.DataTexture(high, W, H, THREE.RedFormat, THREE.UnsignedByteType); map.needsUpdate = true;
  const shared = { uT: { value: 0 }, uAt: { value: new THREE.Vector3() }, uScale: { value: 900 }, uHigh: { value: map }, uFloor: { value: 0 }, uDim: { value: 1 } }, all = {};
  for (const k in KIND) { const K = KIND[k], m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...shared, uV: { value: new THREE.Vector4(K.v, K.sway, K.wind, K.size) }, uA: { value: c3(K.colors[0]) }, uB: { value: c3(K.colors[1]) }, uC: { value: c3(K.colors[2]) }, uEdge: { value: c3(K.edge || K.colors[0]) }, uK: { value: 0 } }, defines: { SHAPE: K.shape },
    vertexShader: `attribute vec3 aOwn; uniform float uT,uScale,uFloor,uK; uniform vec3 uAt,uA,uB,uC; uniform vec4 uV; uniform sampler2D uHigh; varying vec3 vC; varying vec4 vS;
      float built(vec2 p){ return p.x<0.||p.y<0.||p.x>=${W}.||p.y>=${H}. ? 0. : texture2D(uHigh,p/vec2(${W}.,${H}.)).r*255./4.; }
      void main(){ vec3 box=vec3(${BOX.map(v => v.toFixed(1)).join()}), p=position*box; float q=.7+.6*aOwn.x, t=uT*q;
        p.x+=uT*uV.z+sin(t*1.3+aOwn.y*40.)*uV.y; p.z+=cos(t*.9+aOwn.z*40.)*uV.y*.5; p.xz=uAt.xz+mod(p.xz-uAt.xz,box.xz)-box.xz*.5; float y=mod(p.y-uT*uV.x*q,box.y); p.y=uAt.y+y;
        vec3 d=p-cameraPosition; vec2 on=p.xz-d.xz/d.y*(p.y-uFloor-.1); float seen=built(p.xz)>p.y||built(on)>60.?0.:1.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); float z=gl_Position.w, edge=smoothstep(0.,2.,y)*smoothstep(box.y,box.y-3.,y); if(seen<.5||edge<.01||uK<=0.) gl_Position=vec4(9.,9.,9.,1.);
        gl_PointSize=max(${K.shape === 2 ? '5.' : '2.4'},uV.w*(.65+.7*aOwn.y)*uScale/z); vC=aOwn.z<.34?uA:aOwn.z<.67?uB:uC; float r=aOwn.y*6.28+t*(aOwn.x>.5?1.9:-1.6); vS=vec4(cos(r),sin(r),.35+.65*abs(cos(t*2.3+aOwn.z*9.)),edge*uK); }`,
    fragmentShader: `uniform vec3 uEdge; varying vec3 vC; varying vec4 vS; void main(){ vec2 p=gl_PointCoord*2.-1.; float a; vec3 c=vC;
      #if SHAPE==0
        float r=length(p); a=1.-smoothstep(.72,.98,r); c=mix(c,uEdge,smoothstep(.45,.95,r)*.55);
      #elif SHAPE==1
        p=vec2(p.x*vS.x+p.y*vS.y,p.y*vS.x-p.x*vS.y); p.y/=vS.z; float w=.52*(1.-p.x*p.x)*(1.+.35*p.x); a=(1.-smoothstep(w-.1,w+.06,abs(p.y)))*step(abs(p.x),1.); c*=1.-.22*(1.-smoothstep(.02,.1,abs(p.y)))-.12*step(0.,p.y);
      #else
        a=(1.-smoothstep(.04,.13,abs(p.x+p.y*.1)))*(1.-p.y*p.y)*.62;
      #endif
      if(a<.02) discard; gl_FragColor=vec4(c,a*vS.w); #include <colorspace_fragment>
      }`.replace('; #include', ';\n      #include') });
    const geo = g.clone(); geo.attributes = g.attributes; const p = new THREE.Points(geo, m); p.frustumCulled = p.visible = false; p.renderOrder = 8; scene.add(p); all[k] = { p, K, m }; }
  let sig = '';
  return {
    // amount: { snow, leaf, petal, rain }, 0 to 1. view: the storey that is open, or 'out'. tall: height of a storey. scale: how many pixels a cell has at distance 1
    update(t, at, amount, view, tall, scale) {
      const f = view === 'out' ? 0 : view, k = L.version + ':' + view; shared.uT.value = t; shared.uAt.value.set(at.x, f * tall, at.z - 4); shared.uFloor.value = f * tall; shared.uScale.value = scale; let some = false;
      for (const n in all) { const { p, K, m } = all[n], q = amount[n] || 0; p.visible = q > .02; if (!p.visible) continue; some = true; p.geometry.setDrawRange(0, Math.round(K.n * Math.min(1, .12 + q * .88))); m.uniforms.uK.value = Math.min(1, q * 4); }
      if (!some || sig === k) return; sig = k; high.fill(0); for (const B of L.buildings()) { const open = view !== 'out' && B.height > view; for (const [x, z] of B.cells) high[z * W + x] = open ? 255 : Math.min(230, Math.round((B.height * tall + 1.4) * 4)); } map.needsUpdate = true;
    },
  };
}
