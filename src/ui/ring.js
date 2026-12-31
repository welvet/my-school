// The yellow line round the room that is open. It lies on the walls: on the floor a low wall would hide half of it, and the floor of a class is yellow too.
import * as THREE from 'three';
import { T as W } from '../world/bricks.js';
import { FH, TOP, FRONT, IN, lowTop } from '../world/building.js';
import { G, floorNow, homeRoom } from './game.js';
const L = G.L, BACK = 1.9, H = .15, mat = new THREE.MeshBasicMaterial({ color: '#f5b52e', side: THREE.DoubleSide }); let mesh, was = '';
export function drawRing() {
  const r = !G.panel && !G.draft && G.world.view !== 'out' && homeRoom(), f = floorNow(), on = (x, z, a, b) => L.hasWall(f, x, z, a, b), D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const E = r ? Object.keys(r.cells).flatMap(k => { const [x, z] = k.split(',').map(Number); return D.filter(([a, b]) => !r.cells[`${x + a},${z + b}`]).map(([a, b]) => { const out = !L.isFloor(f, x + a, z + b); return [x, z, a, b, out && on(x, z, a, b) ? W / 2 : 0, !on(x, z, a, b) ? TOP : !out ? IN : b < 0 ? BACK : a ? lowTop({ x, z, dx: a, dz: b, f }) : FRONT]; }); }) : [], sig = E.join('|') + f;
  if (sig === was) return; was = sig; if (mesh) { G.world.scene.remove(mesh); mesh.geometry.dispose(); mesh = null; } if (!E.length) return;
  const P = [], ends = new Map(), quad = (...q) => { for (const i of [0, 1, 2, 0, 2, 3]) P.push(...q[i]); };
  for (const [x, z, a, b, o, h] of E) { const y = f * FH + h + .03, X = x + .5 + a * (.5 + o), Z = z + .5 + b * (.5 + o), u = b ? .5 + H : H, v = b ? H : .5 + H;
    quad([X - u, y, Z - v], [X + u, y, Z - v], [X + u, y, Z + v], [X - u, y, Z + v]);
    for (const s of [-1, 1]) { const k = b ? [x + .5 + s * .5, z + .5 + b * .5] : [x + .5 + a * .5, z + .5 + s * .5]; (ends.get(k.join()) || ends.set(k.join(), []).get(k.join())).push([y, b ? k[0] : X, b ? Z : k[1]]); } }
  // where a low wall meets a high one the line goes up
  for (const l of ends.values()) if (l.length > 1) { const lo = Math.min(...l.map(e => e[0])), hi = l.reduce((a, e) => e[0] > a[0] ? e : a); if (hi[0] - lo > .05) quad([hi[1] - H, lo, hi[2] + H], [hi[1] + H, lo, hi[2] + H], [hi[1] + H, hi[0], hi[2] + H], [hi[1] - H, hi[0], hi[2] + H]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); mesh = new THREE.Mesh(g, mat); G.world.scene.add(mesh);
}
