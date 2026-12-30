// Button pictures: little renders of the real things.
import * as THREE from 'three';
import { ITEMS, OUT, ROOMS } from '../data.js';
import { THINGS } from '../things/index.js';
import { model, parts, motion, pose, MAT } from './models.js';
import { Kit } from './kit.js';
import { C, ROOM_FLOOR } from './palette.js';
const urls = {}, BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
export const thumb = key => urls[key] || BLANK;

const mesh = (g, x = 0, y = 0, z = 0, rot = 0, s = 1) => { const m = new THREE.Mesh(g, MAT); m.position.set(x, y, z); m.rotation.y = rot; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; return m; };
const kit = fn => { const k = new Kit(); fn(k); return mesh(k.build(0)); };
const thing = (key, x, z, rot, s) => { const g = new THREE.Group(); g.add(mesh(model(key))); const at = motion(key, .6); for (const p of parts(key)) { const m = mesh(p.geometry); pose(m, p, at?.[p.name]); g.add(m); } g.position.set(x || 0, 0, z || 0); g.rotation.y = rot || 0; g.scale.setScalar(s || 1); return g; };
const box = (w, d, floor, wall = C.wallIn) => kit(k => { k.slab(w, .1, d, 0, -.05, 0, floor); for (let x = 1; x < w; x++) k.slab(.02, .004, d, x - w / 2, .002, 0, C.wallIn); k.box(w + .2, 1.5, .14, 0, .7, -d / 2 - .07, wall, { r: .02 }); k.box(.14, 1.5, d + .14, -w / 2 - .07, .7, 0, wall, { r: .02 }); k.box(w + .2, .06, .18, 0, 1.47, -d / 2 - .07, C.falu, { r: .01 }); k.box(.18, .06, d + .18, -w / 2 - .07, 1.47, 0, C.falu, { r: .01 }); });
const SCENES = { // a few things that say what the room is; positions in cells from the middle
  class: [4, 3.4, [['board', .2, -1.2], ['desk', -.9, .1], ['desk', .4, .1], ['desk', -.9, 1.15], ['desk', .4, 1.15], ['plant', 1.6, -1.2]]], wc: [2.4, 2, [['toilet', -.6, -.5], ['sink', .55, -.5]]], canteen: [3, 2.8, [['table', 0, 0]]], dish: [2.4, 2, [['counter', -.6, -.5], ['sink', .55, -.5]]], kitchen: [3.2, 2.2, [['fridge', -1.05, -.6], ['stove', 0, -.6], ['counter', 1.05, -.6]]],
  rektor: [3.2, 2.4, [['tdesk', -.3, .2], ['sofa', -.4, -.75], ['plant', 1.2, -.75]]],
  staff: [3, 2.2, [['sofa', -.3, -.6], ['plant', 1.1, -.6]]], gym: [3.2, 2.8, [['hoop', .2, -.9], ['mat', -.8, .5], ['mat', .5, .7]]], music: [3, 2.6, [['piano', -.2, -.8], ['chair', -.6, .7, 0], ['chair', .6, .7, 0]]], work: [3, 2.4, [['bench', -.7, -.2], ['bench', .6, -.2], ['shelf', -.9, -.7]]], stairs: [2.2, 2.6, []],
};
function scene(key) {
  const g = new THREE.Group();
  if (key.startsWith('room:')) { const type = key.slice(5), [w, d, list] = SCENES[type] || [3, 3, []]; g.add(box(w, d, ROOM_FLOOR[type] || '#ddd')); for (const [k, x, z, r] of list) g.add(thing(k, x, z, r)); if (type === 'stairs') g.add(kit(k => { for (let i = 0; i < 7; i++) k.box(1.1, .2 * (i + 1), .3, -.3, .1 * (i + 1), 1.05 - i * .3, i % 2 ? C.woodLight : C.wood, { r: .015 }); k.bar([.35, .8, 1.1], [.35, 2, -.9], .04, C.red); for (let i = 0; i < 4; i++) k.bar([.35, .15 + i * .4, 1 - i * .6], [.35, .85 + i * .4, 1 - i * .6], .025, C.red); })); }
  else if (key === 'tool:floor') g.add(kit(k => { k.slab(3.2, .16, 3.2, 0, -.1, 0, C.grass); for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) if (x + z < 4) k.box(.88, .12, .88, x * .92 - .92, .05, z * .92 - .92, (x + z) % 2 ? C.woodLight : C.wood); k.box(.88, .12, .88, 1.1, .55, 1.1, C.yellow, { rx: .25, rz: -.3 }); }));
  else if (key === 'tool:wall') g.add(kit(k => { k.slab(3, .12, 1.8, 0, -.06, .3, C.woodLight); k.box(2.8, 1.8, .2, 0, .9, -.3, C.falu); for (let i = 0; i < 9; i++) k.slab(.02, 1.7, .01, -1.2 + i * .3, .9, -.195, C.faluDark); for (const s of [-1, 1]) k.box(.2, 1.86, .28, s * 1.38, .92, -.3, C.white); k.box(1.1, .9, .06, 0, 1.05, -.18, C.white); k.slab(.9, .7, .04, 0, 1.05, -.15, C.glass); k.slab(.06, .7, .05, 0, 1.05, -.14, C.white); k.slab(.9, .06, .05, 0, 1.12, -.14, C.white); }));
  else if (key === 'tool:door') g.add(thing('entrance'));
  else if (key === 'tool:erase') g.add(kit(k => { k.at(0, .5, 0, -.5, () => { k.box(1.5, .6, .75, -.25, 0, 0, C.blue, { r: .08 }); k.box(.75, .58, .73, .75, 0, 0, '#f58a9b', { r: .12 }); }, 0); k.slab(2.4, .02, 1.2, 0, .01, .5, '#ffffff'); for (let i = 0; i < 6; i++) k.ball(.07, -.9 + i * .3, .06, .85 + (i % 2) * .16, '#e98a97', { rough: 1 }); }));
  else if (key === 'path') g.add(kit(k => { k.slab(2.4, .14, 2.4, 0, -.07, 0, C.grass); const R = [[-.6, -.7, .55], [.15, -.45, .5], [-.35, .1, .6], [.4, .35, .55], [-.2, .85, .5], [.75, .95, .4]]; for (const [x, z, s] of R) k.box(s, .08, s * .85, x, .03, z, C.path, { ry: x * 2, r: .03 }); }));
  else if (THINGS[key]?.place === 'wall') { const T = THINGS[key], w = T.size[0] + .5, H = T.hole; g.add(thing(key, 0, T.through ? 0 : .0)); g.add(kit(k => { const wall = (x0, x1, y0, y1) => x1 > x0 && y1 > y0 && k.slab(x1 - x0, y1 - y0, .1, (x0 + x1) / 2, (y0 + y1) / 2, T.through ? 0 : -.05, '#f2dcae'); if (!H) wall(-w / 2, w / 2, 0, 1.75); else { wall(-w / 2, -H.w / 2, 0, 1.75); wall(H.w / 2, w / 2, 0, 1.75); wall(-H.w / 2, H.w / 2, H.y1, 1.75); wall(-H.w / 2, H.w / 2, 0, H.y0); } })); }
  else g.add(thing(key));
  return g;
}
const VEHICLE = { truck: ['v:truck', 0, .3, 0], cars: ['v:car', -1, 0, 0], busstop: null };
// only: a list of keys, otherwise everything
export async function makeThumbs(size = 128, only) {
  const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(size, size, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0, 0);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 200), sun = new THREE.DirectionalLight('#fff3dc', 2.6), dir = new THREE.Vector3(.5, .72, 1).normalize(), bb = new THREE.Box3(), v = new THREE.Vector3(), c = new THREE.Vector3();
  sc.add(new THREE.HemisphereLight('#eaf5ff', '#b9a58a', 1.9), sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(512, 512); sun.shadow.normalBias = .02; sun.shadow.bias = -.001;
  const keys = only || [...Object.keys(ITEMS), ...Object.keys(OUT), ...Object.keys(THINGS), ...Object.keys(ROOMS).map(k => 'room:' + k), 'tool:floor', 'tool:wall', 'tool:door', 'tool:erase', 'rink', 'climb', 'pond', 'moose', 'elk', 'snowman', 'litter:paper', 'litter:peel', 'litter:can'].filter((k, i, a) => a.indexOf(k) === i);
  let n = 0; for (const key of keys) {
    const g = scene(key); if (VEHICLE[key]) { const [k, x, z, a] = VEHICLE[key]; g.add(thing(k, x, z, a)); if (key === 'cars') { const m = mesh(model('v:car', C.yellow), 1, 0, 0); g.add(m); } }
    sc.add(g); bb.setFromObject(g); bb.getCenter(c); const R = bb.getSize(v).length() / 2;
    // put the camera exactly so far that the thing fills the picture
    cam.position.copy(c).addScaledVector(dir, R * 6); cam.lookAt(c); cam.updateMatrixWorld(); const lo = [9, 9], hi = [-9, -9]; g.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(cam); lo[0] = Math.min(lo[0], v.x); lo[1] = Math.min(lo[1], v.y); hi[0] = Math.max(hi[0], v.x); hi[1] = Math.max(hi[1], v.y); } });
    const half = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2 * 1.03, px = size; cam.setViewOffset(px, px, ((lo[0] + hi[0]) / 2 - half + 1) / 2 * px, (1 - ((lo[1] + hi[1]) / 2 + half)) / 2 * px, half * px, half * px);
    sun.position.copy(c).add(v.set(-1, 1.7, 1.1).multiplyScalar(R * 1.6)); sun.target.position.copy(c); const S = sun.shadow.camera; S.left = S.bottom = -R; S.right = S.top = R; S.near = .1; S.far = R * 6; S.updateProjectionMatrix();
    r.render(sc, cam); urls[key] = cv.toDataURL('image/png'); cam.clearViewOffset(); sc.remove(g); if (++n % 6 === 0) await new Promise(q => setTimeout(q));
  }
  r.dispose(); r.forceContextLoss(); return urls;
}
