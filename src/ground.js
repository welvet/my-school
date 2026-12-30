// How high the earth is at any point. Pure numbers, no three. Flat under everything that is built; the simulation never asks.
import * as L from './logic.js';
import { OUT } from './data.js';
import { PLACES, RAIL, ROAD, stream, inStream } from './world/street.js';
const { GX, GZ } = L, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, sin = Math.sin;
const away = (x, z, x0, z0, x1, z1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
const lot = (x, z) => away(x, z, -.4, -.4, GX + .4, GZ);
// 0 on the street and the railway, 1 in the hills
const wild = (x, z) => smooth(.5, 9, lot(x, z)) * smooth(0, 5, Math.max(ROAD[0] - z, z - ROAD[1])) * smooth(0, 4, Math.max(RAIL[0] - z, z - RAIL[1]));
const hills = (x, z) => .5 + sin(x * .13 + 1.2) * sin(z * .17 + .5) * .75 + sin(x * .27 - z * .11) * .35
  + smooth(-22, -44, z) * (3.6 + 1.6 * sin(x * .09)) + smooth(-9, -34, x) * 1.7 + smooth(60, 84, x) * 2 + smooth(48, 62, z) * (1.2 + .5 * sin(x * .12));
const raw = (x, z) => wild(x, z) * hills(x, z);
// the cycle path behind the school lies as level as a street
const track = (x, z) => 1 - (1 - smooth(1, 2.6, Math.abs(z + 1.7))) * smooth(-9.5, -6.5, x) * (1 - smooth(45, 48, x));
const pads = PLACES.map(p => { const c = Math.abs(sin(p.rot)) > .7, w = (c ? p.d : p.w) / 2, d = (c ? p.w : p.d) / 2; return { x0: p.x - w, x1: p.x + w, z0: p.z - d, z1: p.z + d, y: p.key === 'station' ? 0 : raw(p.x, p.z) }; });
// outside the fence; never changes
function land(x, z) {
  let h = raw(x, z); for (const p of pads) if (x > p.x0 - 3 && x < p.x1 + 3 && z > p.z0 - 3 && z < p.z1 + 3) h += (p.y - h) * (1 - smooth(0, 3, away(x, z, p.x0, p.z0, p.x1, p.z1)));
  h *= smooth(0, 1.4, Math.max(ROAD[0] - z, z - ROAD[1])) * smooth(0, 1.2, Math.max(RAIL[0] - z, z - RAIL[1]))* track(x, z); // the street, the railway and the cycle path stay level whatever stands beside them
  if (Math.abs(x + 5) < 6 && inStream(z)) h -= .75 * (1 - smooth(.35, 1.9, Math.abs(x - stream(z)))); return h;
}
export const water = z => land(stream(z), z) + .3; // the surface of the stream

// inside the fence: gentle rises, level for three cells around anything that is built
const rise = (x, z) => .37 * smooth(.2, 4, Math.min(x, GX - x, z, GZ - z)) * smooth(-.35, .75, sin(x * .42 + 1.9) * sin(z * .47 + .6) + .45 * sin(x * .19 - z * .23));
const W = GX + 1, open = new Float32Array(W * (GZ + 1)); let seen = -1, state = null;
function settle() {
  seen = L.version; state = L.s; open.fill(1); const list = [], mark = (x, z, w, d) => list.push([x, z, x + w, z + d]);
  if (state) {
    for (const k in state.floors[0].cells) { const [x, z] = k.split(',').map(Number); mark(x, z, 1, 1); }
    for (const o of state.out) { const [w, d] = L.dims ? L.dims(o.t, o.rot || 0) : [OUT[o.t].w, OUT[o.t].d]; if (w * d > 1) mark(o.x, o.z, w, d); } // a tree or a flower bed may stand on a rise
  }
  for (const [x0, z0, x1, z1] of list) for (let z = Math.max(0, z0 - 3); z <= Math.min(GZ, z1 + 3); z++) for (let x = Math.max(0, x0 - 3); x <= Math.min(GX, x1 + 3); x++) { const i = z * W + x; open[i] = Math.min(open[i], smooth(.5, 3.4, away(x, z, x0, z0, x1, z1))); }
}
function yard(x, z) { // between the corners of a cell the ground is the two triangles that are drawn
  if (seen !== L.version || state !== L.s) settle();
  const a = Math.min(GX - 1, Math.floor(x)), c = Math.min(GZ - 1, Math.floor(z)), u = x - a, v = z - c, h = (i, j) => { const o = open[j * W + i]; return o && o * rise(i, j); };
  return u + v < 1 ? h(a, c) * (1 - u - v) + h(a + 1, c) * u + h(a, c + 1) * v : h(a + 1, c + 1) * (u + v - 1) + h(a, c + 1) * (1 - u) + h(a + 1, c) * (1 - v);
}
export const height = (x, z) => x >= 0 && z >= 0 && x <= GX && z <= GZ ? yard(x, z) : land(x, z);
