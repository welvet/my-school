// Where a thing on a wall is drawn. w: { t, x, z, dx, dz } as in s.wall.
import * as THREE from 'three';
import * as L from '../logic.js';
import { ITEMS, FESTIVE } from '../data.js';
import { model } from './art.js';
import { at } from './mesh.js';
export const WALL = .2, TURN = Math.PI / 2; // thickness of the outer wall, a quarter turn
// between two floors, not on the outside of the house
export const inside = w => L.isFloor(w.f, w.x + w.dx, w.z + w.dz);
// a window in an outer wall that is cut off low: only a slice of it is seen. Between two rooms it stands whole on the low wall, as a door does
export const low = w => w.t === 'window' && w.dz >= 0 && !inside(w);
const box = t => { const g = model(t); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; }, A = new THREE.Matrix4();
// y: the floor. inner: a wall between two rooms, not an outer one. cut: how high a wall to the south stands in the open house.
// Pictures on such a low wall would be seen from behind, so they lean on its top and look at the child, a little smaller.
export function onWall(w, y, inner, cut) {
  const c = L.wallMiddle(w), through = ITEMS[w.t].through, off = through ? inner ? 0 : WALL / 2 : inner ? -WALL / 2 : 0;
  // what is hung up for a festival hangs from the top of the low wall, down its front; the south side of the wall is the one that is seen
  if (w.dz > 0 && !through && cut < 9 && FESTIVE[w.t]) { const b = box(w.t), k = Math.min(.85, (cut + .12) / (b.max.y - b.min.y)); return at(c.x, y + cut + .08 - b.max.y * k, c.z + (inner ? WALL / 2 : WALL) + .015 - Math.min(0, b.min.z) * k, 0, k).clone(); }
  if (w.dz > 0 && !through && cut < 9) { const b = box(w.t), k = Math.min(.72, .8 / (b.max.y - b.min.y)); return at(c.x, y + cut + .02, c.z + (inner ? .02 : WALL / 2), 0, k).clone().multiply(A.makeRotationX(-.85)).multiply(A.makeTranslation(0, -b.min.y, 0)); }
  return at(c.x + w.dx * off, y, c.z + w.dz * off, Math.atan2(-w.dx, -w.dz)).clone();
}
