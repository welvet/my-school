// The four seasons outside. Everything that changes with the day is a number on the graphics card: no model is made again, so a new season costs nothing.
// The year runs from 0 to 48: autumn 0 to 11, winter 12 to 23, spring 24 to 35, summer 36 to 47 (wiki/seasons.md).
import * as THREE from 'three';
import { SEASON as S } from '../art/palette.js';
import * as L from '../logic.js';
export const ORDER = ['autumn', 'winter', 'spring', 'summer'], YEAR = 48;
const col = c => new THREE.Color(c), v4 = () => ({ value: new THREE.Vector4(1, 1, 1, 0) }), num = () => ({ value: 0 });
// snow: how much lies. turn: how far the leaves have turned. frost: trees and bushes without leaves. bloom: blossom. wet: puddles. glow: lamps behind the windows by day. grass, fresh: colour and how much of it
export const U = { uSnow: num(), uTurn: num(), uFrost: v4(), uBloom: num(), uWet: num(), uGlow: num(), uGrass: v4(), uFresh: v4(), uNoise: { value: clouds() } };
// soft spots, 32 x 32 cells, the same again on every side: where snow melts first, puddles, groups of trees of one colour, single trees. Looked up, because working them out for every dot was a third of a picture's time
function clouds() {
  const N = 256, k = Math.PI * 2 / N, d = new Uint8Array(N * N * 4), sin = Math.sin, put = (i, v) => { d[i] = Math.max(0, Math.min(255, Math.round(v * 255))); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * k, z = j * k, q = (j * N + i) * 4; // whole numbers in front of x and z, so that the edges meet
    put(q, .5 + .27 * sin(4 * x + 1.3 * sin(3 * z + .7)) * sin(5 * z + 1.1 * sin(2 * x)) + .11 * sin(11 * x - 7 * z) * sin(12 * z + 4 * x) + .025 * sin(26 * x + 15 * z) * sin(24 * z - 10 * x));
    put(q + 1, .5 + .34 * sin(3 * x + .9 * sin(2 * z)) * sin(4 * z + .8 * sin(3 * x + 2)) + .2 * sin(7 * x + 2.1) * sin(8 * z + 1 + .6 * sin(4 * x)));
    put(q + 2, .5 + .5 * sin(4 * x + 1.9 * sin(2 * z + 1)) * sin(4 * z + 1.4 * sin(2 * x))); put(q + 3, .5 + .5 * sin(9 * x + 12 * z)); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// [day of the year, value], a line between them
const KEYS = {
  snow: [[11, 0], [12, .5], [13, .86], [14, 1], [23, 1], [24, .68], [25, .5], [26, .36], [27, .24], [28, .1], [29, 0]],
  turn: [[0, 0], [2, .18], [4, .55], [7, 1], [24, 1], [25, 0]],
  frost: [[8, 0], [11, .3], [12, .8], [13, 1], [24, 1], [26, .8], [28.5, 0]], // in autumn and spring: bare and brown, in winter white with frost
  rime: [[11, 0], [12.5, 1], [23, 1], [25, 0]],
  grass: [[0, .05], [4, .35], [8, .6], [12, .8], [24, .85], [26, .7], [30, .55], [36, .28], [39, 0], [47, 0]],
  fresh: [[25, 0], [26, .9], [31, .8], [36, .4], [39, 0]],
  bloom: [[27, 0], [30, .9], [31, 1], [34, 1], [36, .4], [37.5, 0]],
  wet: [[23, 0], [24, .45], [25, .9], [26, 1], [28, .55], [30, .12], [31, 0]],
  glow: [[6, 0], [11, .3], [12, .75], [23, .75], [26, .15], [28, 0]],
  flowers: [[0, .9], [2, .45], [5, .12], [7, 0], [27, 0], [29, .45], [32, 1], [47, 1]],
  tufts: [[0, 1], [10, .8], [12, .35], [13, 0], [25, 0], [28, .8], [30, 1]],
  litter: [[1, 0], [3, .22], [5, .5], [8, 1], [11, 1], [12, .35], [13, 0]], // leaves on the ground
  falling: [[1, 0], [3, .35], [5, .8], [8, 1], [10, .7], [11.5, .25], [12, 0]], petals: [[30, 0], [32, .8], [35, .8], [37, 0]],
  cold: [[10, 0], [12, .7], [14, 1], [23, 1], [26, .4], [29, 0]], gold: [[1, 0], [6, 1], [11, .8], [13, 0]], mild: [[26, 0], [29, 1], [35, .8], [38, 0]], // the light
};
const TINT = { grass: [[0, S.grassDry], [6, S.grassGold], [12, S.grassDead], [25, S.grassDead], [28, S.grassNew], [36, S.grassNew], [47, S.grassDry]].map(([t, c]) => [t, col(c)]) };
// weather of each day, 0 to 1: days of sun between them
const SNOWS = [.5, 1, 0, .4, 0, .9, .25, 0, 1, .35, .5, 0], RAINS = [0, 0, .7, 0, 0, 1, 0, .6, 0, 0, 0, 0], WET = [0, .6, 0, 0, .5, 0, 0, 0, 0, 0, 0, 0];
const line = (l, t, f) => { let i = 0; while (i < l.length && l[i][0] <= t) i++; const a = l[i - 1] || l.at(-1), b = l[i] || l[0]; if (!l[i - 1] || !l[i]) return f ? f(a[1], b[1], 0) : l[i - 1] ? a[1] : l[0][1]; const k = (t - a[0]) / (b[0] - a[0]); return f ? f(a[1], b[1], k) : a[1] + (b[1] - a[1]) * k; };
const mixed = new THREE.Color(), smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// what a day of the year looks like; t may lie between two days
export function looks(t, whole = Math.floor(t)) {
  const o = {}; for (const k in KEYS) o[k] = line(KEYS[k], t); const q = Math.floor(whole / 12) % 4, d = whole % 12; o.season = ORDER[q]; o.day = d + 1;
  o.fall = q === 1 ? SNOWS[d] : 0; o.rain = q === 0 ? RAINS[d] : q === 2 ? WET[d] : 0; o.wet = Math.max(o.wet, o.rain * .55); return o;
}
const light = (c, k) => { const l = .3 * c.r + .6 * c.g + .1 * c.b; return [c.r / l, c.g / l, c.b / l, k]; }; // only the hue: the painted lights and shades stay
export function createSeason() {
  let own = null, now = null, state = null; const warm = col(S.bare), rime = col(S.rime), leaf = col(S.leafNew);
  const out = {
    now: null, // the numbers as they are drawn just now
    get id() { return now?.season || 'summer'; }, get kind() { return own ? own.kind || (own.day === 12 ? 'holiday' : own.day === 11 ? 'feast' : 'school') : L.s ? L.calendar().kind : 'school'; },
    // for the preview pages: a season and a day that the calendar does not know. Without a season the calendar counts again
    set(id, day = 5, kind) { own = id ? { id, day, kind } : null; now = null; },
    update(dt, clock) {
      const C = own ? { season: own.id, day: own.day } : L.calendar(), whole = ORDER.indexOf(C.season) * 12 + C.day - 1, part = !own && clock?.on ? Math.max(0, Math.min(.99, (clock.min - 465) / 500)) : 0, want = looks(whole + part, whole);
      if (!own && L.s.today === 'snow') { want.fall = 1; want.snow = 1; }
      if (!now || state !== L.s) { now = want; state = L.s; } else { const k = 1 - Math.exp(-dt * 1.1); for (const q in want) now[q] = typeof want[q] === 'number' && q !== 'day' ? now[q] + (want[q] - now[q]) * k : want[q]; if (Math.abs(now.snow - want.snow) < .002) now.snow = want.snow; }
      const t = whole + part; U.uSnow.value = now.snow; U.uTurn.value = now.turn; U.uBloom.value = now.bloom; U.uWet.value = now.wet; U.uGlow.value = now.glow;
      mixed.copy(warm).lerp(rime, now.rime); U.uFrost.value.set(mixed.r, mixed.g, mixed.b, now.frost); U.uFresh.value.set(leaf.r, leaf.g, leaf.b, now.fresh); line(TINT.grass, t, (a, b, k) => mixed.copy(a).lerp(b, k)); U.uGrass.value.set(...light(mixed, now.grass)); return out.now = now;
    },
  };
  return out;
}
const vec = c => `vec3(${col(c).toArray().map(v => v.toFixed(3))})`;
// How the card tells what a colour is: leaves of trees are a fuller green than grass and tufts, pines and painted things are bluer. See wiki/seasons.md.
const UNI = 'uniform float uSnow, uTurn, uBloom, uWet, uGlow; uniform vec4 uFrost, uGrass, uFresh; uniform sampler2D uNoise;\n', GREENS = `vec2 greens(vec3 c){ float lo=min(c.r,c.b), d=c.g-lo, q=(c.b-c.r)/max(d,.001), sat=d/max(c.g,.001); float g=step(max(c.r,c.b),c.g)*smoothstep(-.97,-.85,q)*step(q,.11)*smoothstep(.28,.36,sat), t=smoothstep(.63,.69,sat); return vec2(g*t,g*(1.-t)); }
vec3 herb(vec3 c,float k){ return mix(c,dot(c,vec3(.3,.6,.1))*uGrass.rgb,uGrass.a*k); }
`;
export const GLSL = UNI + GREENS;
// Outdoors. What a thing is (leaves, road, ice, fir) is told by its colour, once for every corner: for every dot it cost a third of the picture's time. vMark: leaves, road, ice, fir
export const CORNER = UNI + GREENS + `varying vec4 vMark;
vec3 leaves(vec3 c,vec3 p){
  float l=clamp(dot(c,vec3(.3,.6,.1))/.3,.55,1.45), a=texture2D(uNoise,p.xz/32.).b, b=texture2D(uNoise,p.xz/32.+p.y*.035).a;
  vec3 r=mix(c,uFresh.rgb*l,uFresh.a*.75);
  vec3 f=mix(mix(${vec(S.leafYellow)},${vec(S.leafOrange)},smoothstep(.3,.55,a)),${vec(S.leafRed)},smoothstep(.6,.8,a)); f=mix(f,${vec(S.leafYellow)},b*.28);
  r=mix(r,f*l,smoothstep(b*.35+a*.25,b*.35+a*.25+.4,uTurn));
  return mix(r,uFrost.rgb*(.55+.45*l),uFrost.a);
}
void mark(inout vec3 c,vec3 p,float w){ vMark=vec4(0.);
  if(uGrass.a+uFresh.a+uFrost.a+uTurn+uBloom+uSnow+uWet<.01) return; vec2 g=greens(c);
  vMark=vec4(g.x,p.y<.45&&c.g<=c.r*1.25?1.:0.,c.b>=c.r*1.35&&c.g>=.4?smoothstep(.8,.95,w)*smoothstep(.15,.5,uSnow):0.,step(max(c.r,c.b)*1.12,c.g)*(1.-smoothstep(.3,.42,dot(c,vec3(.3,.6,.1))))*(1.-g.x)*(1.-g.y));
  if(g.y>0.) c=herb(c,g.y); if(g.x>0.) c=mix(c,leaves(c,p),g.x); }
`;
// land: nothing but earth, no road. In: diffuseColor, vOut (place in the world, how much the face looks up)
const BLOSSOM = `if(uBloom>.01&&vMark.x>.01){ vec3 p=vOut.xyz, c=diffuseColor.rgb; float a=textureLod(uNoise,p.xz/32.,0.).b, b=textureLod(uNoise,p.xz/32.+p.y*.035,0.).a, s=.6*sin(p.x*23.+p.y*9.)*sin(p.z*21.-p.y*11.)+.4*sin(p.y*27.+p.x*7.), e=fwidth(s)+.08;
    c=mix(c,mix(${vec(S.blossom)},${vec(S.blossomPink)},smoothstep(.0,.6,b)),vMark.x*uBloom*smoothstep(.36,.44,a)*mix(smoothstep(-e,e,s+.22),.72,smoothstep(.5,1.,e))); diffuseColor.rgb=c; }`;
const PUDDLE = `a=1.02-.27*uWet, e=.02; c=mix(c*(1.-.22*smoothstep(a-.1,a,p)),mix(${vec(S.puddle)},${vec(S.puddleLight)},smoothstep(a,a+.09,p)),smoothstep(a-e,a+e,p));`, MELT = 'float cover=1., rim=0.; if(uSnow<.995){ float m=uSnow*1.3-.15-.35*n-.65*textureLod(uNoise,vOut.xz*.0151+.3,0.).r';
export const PAINT = land => land ? `{ // in summer nothing of this is worked out
  vec3 c=herb(diffuseColor.rgb,1.); float w=vOut.w;
  if(uSnow+uWet>.01){ vec4 N=textureLod(uNoise,vOut.xz/32.,0.); float n=N.r;
    if(uWet>.01){ float p=N.g*smoothstep(.91,.95,w), ${PUDDLE} }
    if(uSnow>.005){ ${MELT}; cover=smoothstep(-.035,.035,m); rim=1.-smoothstep(.0,.12,m); }
      c=mix(c,mix(${vec(S.snowLow)},${vec(S.snow)},clamp(.02+.5*n+.95*dot(diffuseColor.rgb,vec3(.3,.6,.1))-.3*rim,0.,1.)),cover*smoothstep(.42,.72,w)); } }
  diffuseColor.rgb=c; }` : `{
  ${BLOSSOM}
  if(vOut.w>.42&&uSnow+uWet>.01){ vec3 c=diffuseColor.rgb; float w=vOut.w; vec4 N=textureLod(uNoise,vOut.xz/32.,0.); float n=N.r; // walls get nothing: most dots end here
    if(vMark.y>0.&&w>.96&&uWet>.01){ float p=N.g*vMark.y, ${PUDDLE} }
    if(uSnow>.005){ ${MELT}-.3*(1.-uSnow)*step(w,.9); cover=smoothstep(-.035,.035,m); rim=1.-smoothstep(.0,.12,m); }
      float lie=cover*smoothstep(.42,.72,w)*(1.-vMark.y*(.8-.25*smoothstep(.45,.7,n)))*(1.-vMark.z*.72); c=mix(c,${vec(S.ice)},vMark.z*.85); // road, paving and sand are swept, so they can still be told apart
      if(vMark.w>0.){ float q=sin(vOut.x*4.3+1.7*sin(vOut.y*3.1))*sin(vOut.z*4.9+1.3*sin(vOut.x*2.3))+.35*sin(vOut.y*7.3+vOut.x*3.); lie*=1.-vMark.w*(1.-smoothstep(.1,.3,q)); } // fir trees stay green under their snow
      c=mix(c,mix(${vec(S.snowLow)},${vec(S.snow)},clamp(.55+.5*n-.3*rim,0.,1.))*(.84+.16*smoothstep(.7,.97,w)),lie); }
    diffuseColor.rgb=c; } }`;
