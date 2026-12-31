// Button pictures: little renders of the real things. Each has a thin dark line around it and one soft shadow under it,
// so the shape is clear on the cream shelf at 60 px. A room is a small open box with a few things that say what it is.
import * as THREE from 'three';
import { ITEMS, OUT, ROOMS } from '../data.js';
import { THINGS } from '../things/index.js';
import { model, parts, motion, pose, MAT } from './models.js';
import { Kit, mix, dim } from './kit.js';
import { C, ROOM_FLOOR, LOOK } from './palette.js';
const urls = {}, BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
export const thumb = key => urls[key] || BLANK;

const mesh = (g, x = 0, y = 0, z = 0, rot = 0, s = 1) => { const m = new THREE.Mesh(g, MAT); m.position.set(x, y, z); m.rotation.y = rot; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; return m; };
const kit = fn => { const k = new Kit(); fn(k); return mesh(k.build(0)); };
const thing = (key, x, z, rot, s, v = 0) => { const g = new THREE.Group(); g.add(mesh(model(key, null, v))); const at = motion(key, .6); for (const p of parts(key)) { const m = mesh(p.geometry); pose(m, p, at?.[p.name]); g.add(m); } g.position.set(x || 0, 0, z || 0); g.rotation.y = rot || 0; g.scale.setScalar(s || 1); return g; };
const H = 1.0, T = .2, wallAt = (k, w, d) => { k.wall(-w / 2, -d / 2 - T / 2, w / 2, -d / 2 - T / 2, 0, H, T, LOOK.facade, C.white, { back: C.wallIn, capH: .2, over: .045 }); k.wall(-w / 2 - T / 2, -d / 2, -w / 2 - T / 2, d / 2, 0, H, T, LOOK.facade, C.white, { back: C.wallIn, capH: .2, over: .045 }); for (const [x, z] of [[-w / 2 - T / 2, -d / 2 - T / 2], [w / 2, -d / 2 - T / 2], [-w / 2 - T / 2, d / 2]]) k.wallPost(x, z, 0, H, T + .02, C.wallIn, C.white, { capH: .2, over: .05 }); };
const box = (w, d, floor) => kit(k => { k.pad(w + .24, .2, d + .24, 0, -.1, 0, floor, { R: .2, r: .07 }); for (let x = 1; x < w; x++) k.slab(.025, .004, d, x - w / 2, .001, 0, dim(floor, .94)); for (let z = 1; z < d; z++) k.slab(w, .004, .025, 0, .001, z - d / 2, dim(floor, .94)); wallAt(k, w, d); });
const SCENES = { // a few things that say what the room is; positions in cells from the middle
  class: [2.7, 2.1, [['board', 0, -.62], ['desk', -.68, .42], ['desk', .62, .42]]], fklass: [4.1, 3.0, [['ring', -.55, .05], ['lowtable', 1.3, .65], ['toybox', 1.2, -.95]]], wc: [2.1, 1.25, [['toilet', -.5, -.2], ['sink', .5, -.2]]], canteen: [2.3, 2.1, [['table', 0, 0]]], dish: [2.1, 1.25, [['counter', -.52, -.2], ['sink', .5, -.2]]], kitchen: [2.1, 1.3, [['fridge', -.52, -.2], ['stove', .5, -.2]]],
  rektor: [1.9, 1.7, [['tdesk', -.1, .0], ['plant', .66, -.5]]], staff: [2.1, 1.35, [['sofa', 0, -.2]]], gym: [2.1, 1.8, [['hoop', 0, -.45], ['mat', .3, .36]]], music: [2.2, 1.5, [['piano', 0, -.25]]], work: [1.7, 1.6, [['bench', .15, -.1]]], stairs: [1.7, 2.3, []],
};
// Pictures that are no thing of the game: they say one word. A page, a book, paints, food.
const lines = (k, w, d, n, c) => { for (let i = 0; i < n; i++) k.slab(w * (i === n - 1 ? .6 : 1), .012, .05, i === n - 1 ? -w * .2 : 0, 0, (i - (n - 1) / 2) * d, c); };
const WORDS = {
  'pic:paper'(k) { // a page out of an exercise book, crooked, with one corner up, and a smaller piece on it
    k.at(-.1, .1, .05, .35, () => { k.pad(1.5, .07, 1.9, 0, 0, 0, C.white, { R: .1, r: .03 }); k.at(.08, .075, .05, 0, () => lines(k, 1.05, .24, 6, C.blue)); k.slab(.04, .012, 1.8, -.56, .075, 0, C.red); k.pad(.62, .07, .5, .62, .16, -.78, C.line, { R: .08, r: .03, rz: .75 }); }, .12);
    k.at(.72, .2, .75, -.5, () => { k.pad(.8, .07, .72, 0, 0, 0, C.flagYellow, { R: .1, r: .03, rz: .22 }); k.at(0, .08, 0, 0, () => lines(k, .5, .2, 3, C.red)); }, -.1);
  },
  'pic:book'(k) { // open, with a pencil on it
    k.pad(2.5, .12, 1.75, 0, .06, 0, C.red, { R: .14, r: .05 });
    for (const s of [-1, 1]) k.at(s * .6, .2, 0, 0, () => { k.pad(1.16, .16, 1.56, 0, 0, 0, C.white, { R: .1, r: .06, rz: s * .1 }); if (s < 0) { k.pad(.62, .04, .52, 0, .13, -.36, C.sky, { R: .08, r: .015, rz: s * .1 }); k.cyl(.13, .13, .03, .06, .19, -.36, C.flagYellow); k.at(0, .16, .34, 0, () => lines(k, .8, .2, 3, C.metalDark)); } else k.at(0, .16, 0, 0, () => lines(k, .8, .22, 6, C.metalDark)); });
    k.bar([.2, .42, .78], [1.15, .42, -.4], .085, C.flagYellow, { own: 1, seg: 8 }); k.bar([.2, .42, .78], [.09, .42, .92], .085, C.woodLight, { t2: .02, own: 1, seg: 8 }); k.bar([1.15, .42, -.4], [1.24, .42, -.51], .09, C.red, { own: 1, seg: 8 });
  },
  'pic:paints'(k) { // a palette with fat blobs and a brush
    k.at(0, 0, 0, 0, () => { k.pad(2.5, .16, 1.9, 0, .1, 0, C.wood, { R: .85, r: .07 }); k.pad(.42, .02, .34, .62, .19, .52, C.woodDark, { R: .16, r: .009 });
      [[-.8, .25, C.red], [-.72, -.32, C.flagYellow], [-.15, -.6, C.green], [.48, -.55, C.blue], [.92, -.08, C.orange]].forEach(([x, z, c]) => k.pillow(.46, .24, .42, x, .24, z, c, { p: 2.3 })); }, .35);
    k.bar([-.1, .42, .5], [1.1, 1.1, -.75], .075, C.woodLight, { own: 1, seg: 8 }); k.bar([-.1, .42, .5], [-.24, .34, .65], .1, C.metal, { own: 1, seg: 8 }); k.bar([-.24, .34, .65], [-.5, .2, .92], .13, C.red, { t2: .03, own: 1, seg: 8 });
  },
  'pic:lunch'(k) { // a plate with meatballs, potatoes and peas, a fork and a glass of milk
    k.pad(3.3, .1, 2.2, .1, 0, 0, C.red, { R: .2, r: .045 }); k.lathe([[0, 0], [.6, 0], [.95, .14], [.98, .18], [.9, .19], [.62, .09], [0, .08]], 0, .05, .05, C.white, { seg: 28 });
    for (const [x, y, z] of [[-.38, .25, -.12], [-.1, .25, .22], [-.44, .25, .28], [-.24, .5, .1]]) k.ball(.21, x, y, z, C.woodDark); for (const [x, z] of [[.18, -.34], [.5, -.12]]) k.pillow(.44, .32, .36, x, .27, z, C.flagYellow, { p: 2.3 });
    for (const [x, z] of [[.3, .32], [.46, .24], [.42, .42], [.56, .36], [.26, .48], [.58, .18]]) k.ball(.09, x, .2, z, C.green);
    k.bar([-1.25, .12, .75], [-1.25, .12, -.15], .06, C.metalDark, { own: 1, seg: 7 }); k.pad(.34, .09, .26, -1.25, .12, -.22, C.metalDark, { R: .08, r: .04 }); for (const x of [-.12, 0, .12]) k.bar([-1.25 + x, .12, -.3], [-1.25 + x, .12, -.68], .038, C.metalDark, { own: 1, seg: 6 });
    k.lathe([[0, 0], [.24, 0], [.3, .74], [.25, .74], [.22, .62], [0, .62]], 1.36, .05, -.5, C.line, { seg: 18 });
  },
};
function scene(key) {
  if (WORDS[key]) return kit(WORDS[key]);
  const g = new THREE.Group();
  if (key.startsWith('room:')) { const type = key.slice(5), [w, d, list] = SCENES[type] || [3, 3, []]; g.add(box(w, d, ROOM_FLOOR[type] || C.floor)); list.forEach(([k, x, z, r], i) => g.add(thing(k, x, z, r, 1, i ? 3 : 0))); if (type === 'stairs') g.add(kit(k => { for (let i = 0; i < 6; i++) k.box(1.2, .23 * (i + 1), .36, -.2, .115 * (i + 1), .95 - i * .34, i % 2 ? C.woodLight : C.wood, { r: .05, n: 1 }); k.bar([.52, .85, 1.02], [.52, 2.0, -.78], .075, C.red, { own: 1, seg: 9 }); for (let i = 0; i < 4; i++) k.bar([.52, .1 + i * .36, .98 - i * .56], [.52, .88 + i * .37, .98 - i * .56], .05, C.red, { own: 1, seg: 7 }); })); }
  else if (key === 'tool:floor') g.add(kit(k => { k.pad(3.1, .24, 3.1, 0, -.12, 0, C.grass, { R: .4, r: .1 }); for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) if (x + z < 4) k.pad(.9, .16, .9, x * .93 - .93, .06, z * .93 - .93, (x + z) % 2 ? C.woodLight : C.wood, { R: .14, r: .06 }); k.pad(.9, .16, .9, 1, .62, 1, C.flagYellow, { R: .14, r: .06, rx: .28, rz: -.32 }); }));
  else if (key === 'tool:wall') g.add(kit(k => { k.pad(3, .2, 1.8, 0, -.1, .35, C.woodLight, { R: .24, r: .08 }); k.wall(-1.3, -.3, 1.3, -.3, 0, 1.75, .28, LOOK.facade, C.white, { capH: .24, over: .06 }); for (const s of [-1, 1]) k.wallPost(s * 1.3, -.3, 0, 1.75, .3, C.white, C.white, { capH: .24, over: .06 }); k.frame([.9, .72], 0, .9, -.16, C.white, { w: .15, d: .14, R: .16 }); k.slab(.92, .74, .02, 0, .9, -.14, C.glass); k.box(.09, .74, .07, 0, .9, -.1, C.white, { r: .03, n: 1 }); k.box(.92, .09, .07, 0, .98, -.1, C.white, { r: .03, n: 1 }); }));
  else if (key === 'tool:door') g.add(thing('entrance'));
  else if (key === 'tool:erase') g.add(kit(k => { k.at(0, .55, 0, -.5, () => { k.box(1.35, .72, .85, -.3, 0, 0, C.blue, { r: .1, R: .14 }); k.box(.9, .7, .83, .72, 0, 0, mix(C.red, C.white, .5), { r: .2, R: .26, n: 3 }); }); [[-.7, 1], [-.35, 1.15], [.1, .95], [.5, 1.2]].forEach(([x, z], i) => k.pillow(.18, .13, .16, x, .06, z, mix(C.red, C.white, .4), { p: 2.4, sx: 8, sy: 5, ry: i })); }));
  else if (key === 'path') g.add(kit(k => { k.pad(2.4, .24, 2.4, 0, -.12, 0, C.grass, { R: .4, r: .1 }); const R = [[-.6, -.7, .62], [.2, -.5, .56], [-.4, .1, .66], [.45, .3, .62], [-.25, .85, .56], [.65, .95, .44]]; R.forEach(([x, z, s], i) => k.pad(s, .14, s * .85, x, .05, z, LOOK.stones[i % 4], { ry: x * 2, R: s * .3, r: .06 })); }));
  else if (key === 'cars') { g.add(kit(k => { k.pad(4.4, .1, 3.4, 0, 0, 0, C.asphalt, { R: .4, r: .045 }); for (const x of [-2, 0, 2]) k.pad(.12, .02, 2.7, x, .05, 0, C.line, { R: .05, r: .008, n: 1 }); k.bar([2, 0, -1.5], [2, 1.9, -1.5], .07, C.metalDark, { own: 1 }); k.box(.95, .95, .16, 2, 2.1, -1.5, C.flagBlue, { r: .06, R: .24 }); k.text('P', 2, 2.1, -1.4, .125, C.white); })); g.add(mesh(model('v:car', C.red), -1, .05, .1), mesh(model('v:car', C.yellow), 1, .05, .1)); }
  else g.add(thing(key));
  return g;
}
const VEHICLE = { truck: ['v:truck', 0, .3, 0] };
// only: a list of keys, otherwise everything
export async function makeThumbs(size = 128, only) {
  const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(size, size, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0, 0);
  const out = document.createElement('canvas'), ink = document.createElement('canvas'), g2 = out.getContext('2d'), gi = ink.getContext('2d'); out.width = out.height = ink.width = ink.height = size; const line = size * .011, dark = mix(C.dark, C.woodDark, .35);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 400), sun = new THREE.DirectionalLight(LOOK.sun, LOOK.power * 1.08), dir = new THREE.Vector3(.42, .66, 1).normalize(), bb = new THREE.Box3(), v = new THREE.Vector3(), c = new THREE.Vector3();
  sc.add(new THREE.HemisphereLight(LOOK.shade, LOOK.bounce, LOOK.fill), sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(512, 512); sun.shadow.normalBias = .02; sun.shadow.bias = -.001;
  const keys = only || [...Object.keys(ITEMS), ...Object.keys(OUT), ...Object.keys(THINGS), ...Object.keys(ROOMS).map(k => 'room:' + k), 'tool:floor', 'tool:wall', 'tool:door', 'tool:erase', 'rink', 'climb', 'pond', 'moose', 'elk', 'snowman', 'litter:paper', 'litter:peel', 'litter:can', ...Object.keys(WORDS)].filter((k, i, a) => a.indexOf(k) === i);
  let n = 0; for (const key of keys) {
    const g = scene(key); if (VEHICLE[key]) { const [k, x, z, a] = VEHICLE[key]; g.add(thing(k, x, z, a)); }
    sc.add(g); bb.setFromObject(g); bb.getCenter(c); const R = bb.getSize(v).length() / 2;
    // put the camera exactly so far that the thing fills the picture
    cam.position.copy(c).addScaledVector(dir, R * 6); cam.lookAt(c); cam.updateMatrixWorld(); const lo = [9, 9], hi = [-9, -9]; let flat = [9, -9, 0, 0]; // flat: what touches the ground, left, right and lowest
    g.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const low = v.y < .12; v.project(cam); lo[0] = Math.min(lo[0], v.x); lo[1] = Math.min(lo[1], v.y); hi[0] = Math.max(hi[0], v.x); hi[1] = Math.max(hi[1], v.y); if (low) { flat[0] = Math.min(flat[0], v.x); flat[1] = Math.max(flat[1], v.x); flat[2] += v.y; flat[3]++; } } });
    const half = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2 * 1.05, mx = (lo[0] + hi[0]) / 2, my = (lo[1] + hi[1]) / 2, px = size; cam.setViewOffset(px, px, (mx - half + 1) / 2 * px, (1 - (my + half)) / 2 * px, half * px, half * px);
    sun.position.copy(c).add(v.set(-1, 1.7, 1.1).multiplyScalar(R * 1.6)); sun.target.position.copy(c); const S = sun.shadow.camera; S.left = S.bottom = -R; S.right = S.top = R; S.near = .1; S.far = R * 6; S.updateProjectionMatrix(); r.render(sc, cam);
    // shadow, then the line (the shape in one dark colour, moved a little to every side), then the picture
    gi.globalCompositeOperation = 'copy'; gi.drawImage(cv, 0, 0); gi.globalCompositeOperation = 'source-in'; gi.fillStyle = dark; gi.fillRect(0, 0, px, px); g2.clearRect(0, 0, px, px);
    if (flat[3]) { const X = q => ((q - mx) / half + 1) / 2 * px, w = (X(flat[1]) - X(flat[0])) / 2 * 1.06, y = (1 - (flat[2] / flat[3] - my) / half) / 2 * px; g2.save(); g2.translate(X((flat[0] + flat[1]) / 2) + px * .02, y + px * .015); g2.scale(1, .42); const s = g2.createRadialGradient(0, 0, w * .55, 0, 0, w * 1.05); s.addColorStop(0, dark + '55'); s.addColorStop(1, dark + '00'); g2.fillStyle = s; g2.beginPath(); g2.arc(0, 0, w * 1.05, 0, 7); g2.fill(); g2.restore(); }
    g2.globalAlpha = .8; for (let i = 0; i < 12; i++) g2.drawImage(ink, Math.cos(i * Math.PI / 6) * line, Math.sin(i * Math.PI / 6) * line); g2.globalAlpha = 1; g2.drawImage(cv, 0, 0);
    urls[key] = out.toDataURL('image/png'); cam.clearViewOffset(); sc.remove(g); if (++n % 6 === 0) await new Promise(q => setTimeout(q));
  }
  r.dispose(); r.forceContextLoss(); return urls;
}
