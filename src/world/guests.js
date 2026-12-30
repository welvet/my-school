// Where today's surprise stands in the yard. Pure (no three), so the simulation can send children there.
import * as L from '../logic.js';
let key = '', now = { moose: null, snowmen: [] };
const free = (x, z) => x >= 1 && z >= 1 && x < L.GX - 1 && z < L.GZ - 1 && !L.isFloor(0, x, z) && !L.thingAt(0, x, z) && !L.s.paths[x + ',' + z] && !L.s.doors.some(d => Math.abs(d.x + d.dx - x) < 2 && Math.abs(d.z + d.dz - z) < 2);
const room = (x, z, r) => { for (let a = x - r; a < x + r; a++) for (let c = z - r; c < z + r; c++) if (!free(a, c)) return false; return true; };
// x, z: the middle, on a cell corner. The square of r cells on each side is empty.
function near(px, pz, r, taken) { let best = null, bd = 1e9; for (let z = 2; z < L.GZ - 1; z++) for (let x = 2; x < L.GX - 1; x++) { const d = Math.hypot(x - px, z - pz); if (d < bd && taken.every(q => Math.hypot(q.x - x, q.z - z) > q.r + r + .5) && room(x, z, r)) { bd = d; best = { x, z, r }; } } return best; }
export function guests() {
  const k = L.version + ':' + L.s.today + ':' + L.s.day; if (k === key) return now; key = k; now = { moose: null, snowmen: [] };
  const d = L.s.doors[0], x = d ? d.x + d.dx * 6 : 22, z = d ? d.z + d.dz * 6 : 15, side = d && d.x > L.GX / 2 ? -1 : 1;
  if (L.s.today === 'moose') { const p = near(x + side * 5, z, 2, []) || near(x + side * 5, z, 1, []); if (p) now.moose = { ...p, rot: -side * .9 }; }
  if (L.s.today === 'snow') { const taken = []; for (const [a, c] of [[3, -1], [-4, 0], [7, 2], [-8, 3]]) { const p = near(x + a, z + c, 1, taken); if (p) { taken.push(p); now.snowmen.push({ ...p, rot: a * -.06 }); } } }
  return now;
}
