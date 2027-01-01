// Where a person stands or sits at every thing. Positions are relative to the centre of the footprint; see wiki/contracts.md.
// rot: 0 looks south, PI north. from: the side [dx, dz] a person must not come from (they would walk through the table top).
// A thing from src/things brings its own spots (use.spots); one without any is only looked at.
import { ITEMS, OUT } from './data.js'; import { THINGS } from './things/index.js';
const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;
export const SEAT_H = .26;
const user = [{ x: 0, z: .6, rot: N }], work = [{ x: 0, z: .24, rot: N, not: [0, -1] }];
export const SPOTS = {
  desk: work, bench: work, chair: work,
  tdesk: [{ x: 0, z: -.24, rot: S, not: [0, 1] }],
  board: [{ x: -.5, z: .6, rot: N }, { x: .5, z: .6, rot: N }],
  table: [{ x: -.45, z: .72, rot: N, not: [0, -1] }, { x: .45, z: .72, rot: N, not: [0, -1] }, { x: -.45, z: -.72, rot: S, not: [0, 1] }, { x: .45, z: -.72, rot: S, not: [0, 1] }],
  sofa: [{ x: -.45, z: .1, rot: S, not: [0, -1] }, { x: .45, z: .1, rot: S, not: [0, -1] }],
  toilet: user, sink: user, counter: user, stove: user, fridge: user, hoop: [{ x: 0, z: 1.5, rot: N }], mat: [{ x: 0, z: 0, rot: S }],
  piano: [{ x: 0, z: .45, rot: N, not: [0, -1] }],
  swing: [{ x: -.7, z: 0, rot: S }, { x: .7, z: 0, rot: S }],
  carousel: [0, 1, 2, 3, 4, 5].map(i => ({ x: Math.sin(i * N / 3) * .95, z: Math.cos(i * N / 3) * .95, rot: i * N / 3 })),
  slide: [0, 1, 2, 3].map(() => ({ x: -1.8, z: -.2, rot: E })),
  sandbox: [{ x: -.7, z: -.7, rot: N / 4 }, { x: .7, z: -.7, rot: -N / 4 }, { x: -.7, z: .7, rot: N * .75 }, { x: .7, z: .7, rot: -N * .75 }],
  rink: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ x: Math.sin(i * N / 4) * 3.2, z: Math.cos(i * N / 4) * 1.7, rot: S, gate: true })),
  climb: [-1.4, -.5, .5, 1.4].map(x => ({ x, z: -.45, rot: N, south: true })),
  seat: [{ x: -.45, z: 0, rot: S }, { x: .45, z: 0, rot: S }],
};
export const SWING = { pivot: 1.7, rope: 1.35 }, CAROUSEL = { r: .95, deck: .2 };
export const SLIDE = { ladder: -1.5, top: [-1, 1.3], end: [1.6, .17], z: -.2, path: [[-.35, 1.19], [.75, .39], [1.15, .21], [1.6, .17]] };
export const RINK = { x: 3.2, z: 1.7, y: .03 }, CLIMB = { z: -.45, low: .2, high: 1.7 };
export const PITCH = { x: 5.9, z: 3.3, goal: 1.1 };           // half length, half width, half goal of the stadium
export const CAR_X = [-3, -1, 1, 3];                           // four places on one car park
export const LANE = { west: 33.3, east: 35.7 };                // z of the two lanes, Swedish right-hand traffic
export const size = t => { const D = ITEMS[t] || OUT[t], T = THINGS[t]; return D?.w ? D : T ? { ...T, w: T.size[0], d: T.size[1] || 1 } : D; };
// The ground a thing really takes, [x0, x1, z0, z1] round its centre, for walkers; a fifth value: a chair or a low edge, one brushes past it. What is not named here fills its cells but for a rim.
const BACK = (w, z) => [[-w, w, -.42, z]], ROUND = r => [[-r, r, -r, r]], CHAIR = [-.22, .22, .05, .47, 1];
export const HULLS = {
  desk: [[-.45, .45, -.4, .1], CHAIR], bench: [[-.48, .48, -.4, .08], [-.2, .2, .08, .42, 1]], chair: [[-.25, .25, -.4, -.08], CHAIR], tdesk: [[-.48, .48, -.08, .48], [-.28, .28, -.47, -.08, 1]],
  table: [[-.92, .92, -.43, .43], [-.9, .9, -.91, -.43, 1], [-.9, .9, .43, .91, 1]], lowtable: [[-.65, .65, -.65, .65], [-.22, .22, -.99, .99, 1], [-.99, .99, -.22, .22, 1]], piano: [[-.94, .94, -.4, .12], [-.45, .45, .2, .62, 1]], booknook: [[-.99, .99, -.91, -.25], [-.9, .9, -.22, .7, 1]],
  shelf: BACK(.5, -.01), sink: BACK(.47, .13), toilet: BACK(.45, .26), counter: BACK(.5, .26), fridge: BACK(.45, .28), hoop: BACK(.5, .18), aquarium: BACK(.92, .28), globe: BACK(.5, .15), hamster: BACK(.49, .22), lucia: BACK(.47, .21), playkitchen: BACK(.96, .25), skeleton: BACK(.32, .22), volcano: BACK(.49, .23),
  sofa: BACK(.97, .38), basin: BACK(.95, .43), foosball: [[-.69, .69, -.41, .41]], pingpong: [[-.94, .94, -.55, .55]], bin: ROUND(.22), cactus: ROUND(.35), robot: [],
};
export const hull = t => HULLS[t] || (([w, d]) => [[-w, w, -d, d]])([size(t).w / 2 - .05, size(t).d / 2 - .05]);
// rot 0..3: quarter turns, 1 faces east. A thing on a wall (it has dx, dz) looks back into the room.
export const angle = o => o.dx === undefined ? (o.rot || 0) * E : Math.atan2(-o.dx, -o.dz);
export const dims = o => { const D = size(o.t); return (o.rot || 0) % 2 ? { w: D.d, d: D.w } : { w: D.w, d: D.d }; };
export function centre(o) {
  if (o.dx !== undefined) { const k = size(o.t).w / 2; return { x: o.x + (o.dz ? k : .5) + o.dx * .45, z: o.z + (o.dx ? k : .5) + o.dz * .45 }; } // goes on to the east or south
  const D = dims(o); return { x: o.x + D.w / 2, z: o.z + D.d / 2 };
}
// from the thing's own frame to the world and back
export function at(o, x, z) { const c = centre(o), q = angle(o), s = Math.sin(q), k = Math.cos(q); return { x: c.x + x * k + z * s, z: c.z - x * s + z * k }; }
export function back(o, x, z) { const c = centre(o), q = angle(o), s = Math.sin(q), k = Math.cos(q), X = x - c.x, Z = z - c.z; return { x: X * k - Z * s, z: X * s + Z * k }; }
const own = o => { const T = THINGS[o.t]; if (SPOTS[o.t] || !T || T.through) return SPOTS[o.t] || []; return T.use?.spots || [{ x: 0, z: o.dx === undefined ? size(o.t).d / 2 + .4 : .6, rot: N, look: true }]; };
// absolute spots of a placed thing
export function spotsAt(o) {
  const q = angle(o), s = Math.round(Math.sin(q)), k = Math.round(Math.cos(q));
  return own(o).map((p, i) => ({ ...p, ...at(o, p.x, p.z), rot: (p.rot || 0) + q, ...(p.not && { not: [p.not[0] * k + p.not[1] * s, p.not[1] * k - p.not[0] * s] }), key: o.id + ':' + i, i, thing: o, f: o.f || 0 }));
}
