// The twelfth day of a season: the school is empty and the neighbourhood comes out to play. Scenery only, the simulation knows nothing of it.
// Everybody looks for a way round what is built; when something new stands there, for a new one.
import * as THREE from 'three';
import * as L from '../logic.js';
import { height, water } from '../ground.js';
import { createYard } from '../surprises/lib/yard.js';
import { SEASON as S, C, SHIRT, PANTS } from '../art/palette.js';
import { Batch, outMat, landMat, at, shade, col } from './mesh.js';
import { soft } from './art.js';
import { knob } from './bricks.js';
import { stream } from './street.js';
import { lap, RIDE } from './neighbours.js';
const SKINS = ['#ffd9b8', '#f6c39a', '#e0a878', '#b97f55', '#8d5a3b'], HAIRS = ['#e0b04f', '#c7522a', '#3b2a20', '#6b4426', '#22222b', '#a8672f'], ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const HILLS = [[9, 7, 1.95], [7, 6, 1.6], [5.5, 5, 1.25]]; // width, depth, height
export function createHoliday(scene) {
  let kind = '', list = [], ver = '', T = 0, hill = null, caps = []; const rnd = Math.random, pick = l => l[Math.floor(rnd() * l.length)];
  const who = (i, kid, o) => ({ id: 'holiday:' + i, kind: kid ? 'kid' : 'parent', ref: {}, look: { skin: pick(SKINS), hair: pick(HAIRS), style: Math.floor(rnd() * 4), shirt: pick(SHIRT), pants: pick(PANTS) }, size: kid ? .8 + rnd() * .12 : 1.1, phase: rnd(), mood: 95, x: 0, y: 0, z: 0, f: 0, rot: 0, inside: false, anim: 'idle', hidden: true, n: i, t: 0, late: i * .7, ...o });
  const yard = () => createYard({ cam: { x: 6 + rnd() * 32, z: 8 + rnd() * 18, d: 62, aspect: 1.5 }, sim: null, view: 'out', rnd });
  const inHill = (x, z, m = .2) => hill && Math.abs(x - hill.x) < hill.w / 2 + m && Math.abs(z - hill.z) < hill.d / 2 + m;
  const openAt = (x, z) => !(x >= 0 && x < L.GX && z >= 0 && z < L.GZ && (L.isFloor(0, Math.floor(x), Math.floor(z)) || L.thingAt(0, Math.floor(x), Math.floor(z))));

  /* the hill of snow: as large as there is room for, not on a path */
  const shape = (u, v) => { const r = Math.min(1, Math.hypot(u, v > 0 ? v * .98 : v * 1.05)); return (1 - r * r) ** 1.7 * (1 + .1 * Math.sin(u * 5 + v * 3) * r); }; // u, v: -1 to 1, v to the south
  const dome = new Batch(); { const W = col(S.snow), N = 40, M = 14, slope = (u, v) => { const e = .02, nx = -(shape(u + e, v) - shape(u - e, v)) / (2 * e) * .43, nz = -(shape(u, v + e) - shape(u, v - e)) / (2 * e) * .55, l = Math.hypot(nx, 1, nz); return [nx / l, 1 / l, nz / l]; };
    for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) { const r = j / M, a = i / N * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r; dome.vert(u / 2, shape(u, v) - (j === M ? .05 : 0), v / 2, ...slope(u, v), W); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; dome.idx.push(a, b, a + N, b, b + N, a + N); } }
  const mound = new THREE.Mesh(dome.build(), landMat('hill', null, true));
  // the tracks of the sledges run down its south side and out over the lawn
  const ruts = new Batch(); { const W = col(S.snowLow).clone().multiplyScalar(.93); for (let q = -2; q <= 2; q++) for (const e of [-1, 1]) { const b = ruts.pos.length / 3, N = 16; for (let j = 0; j <= N; j++) { const s = j / N, v = -.06 + s * 1.38, u = q * .15 * (1 + s * .5) + e * .022, w = .006 * (1 - Math.max(0, s - .8) * 4); for (const g of [-1, 1]) ruts.vert((u + g * w) / 2, shape(u, v) + .016, v / 2, 0, 1, .2, W); } for (let j = 0; j < N; j++) { const a = b + j * 2; ruts.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } }
  const tracks = new THREE.Mesh(ruts.build(), new THREE.MeshLambertMaterial({ vertexColors: true })); tracks.receiveShadow = true; mound.add(tracks); mound.castShadow = mound.receiveShadow = true; mound.visible = false; scene.add(mound);
  const rise = (x, z) => hill ? shape((x - hill.x) / hill.w * 2, (z - hill.z) / hill.d * 2) * hill.h * hill.k : 0;
  function findHill() {
    for (const [w, d, h] of HILLS) { let best = null, bd = 1e9; for (let z = Math.ceil(d / 2) + 1; z < L.GZ - d / 2 - 4; z += .5) for (let x = Math.ceil(w / 2) + 1; x < L.GX - w / 2 - 1; x += .5) { const q = Math.hypot(x - 22, (z - 17) * 1.3); if (q >= bd) continue; let ok = true; for (let a = x - w / 2 - .4; ok && a <= x + w / 2 + .4; a += .5) for (let c = z - d / 2 - .8; c <= z + d / 2 + 2.6; c += .5) if (!openAt(a, c) || L.s.paths[Math.floor(a) + ',' + Math.floor(c)]) { ok = false; break; } if (ok) { bd = q; best = { x, z, w, d, h, k: 0 }; } } if (best) return best; } return null;
  }

  /* mushrooms, which are picked and grow again somewhere else */
  const mb = new Batch(); knob(mb, .035, .05, .16, 0, 0, 0, C.cream, { seg: 7, r: .02, n: 1 }); knob(mb, .13, .06, .1, 0, .13, 0, C.white, { seg: 10, r: .05, n: 2 }); const shrooms = new THREE.InstancedMesh(mb.build(), outMat, 9); shrooms.frustumCulled = false; shrooms.castShadow = true; shrooms.visible = false; for (let i = 0; i < 9; i++) shrooms.setColorAt(i, shade([C.orange, C.red, C.wood][i % 3], 1.05)); scene.add(shrooms);

  /* walking */
  const V = { walk: 1, run: 2.3, ski: 3.1, kite: 1.9 };
  function aim(a, y, test) { // a new way; without one the person begins again at the edge
    for (let i = 0; i < 5; i++) { if (a.hidden) { const e = y.edge(rnd() < .5 ? -1 : 1); if (!e) continue; a.x = e[0]; a.z = e[1]; } const to = y.spot(.6, (x, z) => !inHill(x, z, .8) && Math.hypot(x - a.x, z - a.z) > (a.far || 5) && !list.some(o => o !== a && o.to && Math.hypot(o.to[0] - x, o.to[1] - z) < 2) && (!test || test(x, z))), w = to && y.way([a.x, a.z], to); if (w && !crosses(w)) { a.way = w; a.to = to; a.d = 0; a.hidden = false; return true; } }
    a.hidden = !openAt(a.x, a.z) || a.hidden; a.rest = 1.5; return false;
  }
  const crosses = w => { if (hill) for (let d = 0; d < w.length; d += .5) { const p = w.at(d); if (inHill(p.x, p.z)) return true; } return false; };
  const go = (a, dt, v) => { a.d += dt * v; const p = a.way.at(a.d); let turn = p.ry - a.rot; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); a.rot += turn * Math.min(1, dt * 8); a.x = p.x; a.z = p.z; if (a.d < a.way.length) return true; a.way = null; return false; };
  const STEP = {
    picker(a, dt, y) { if (a.rest > 0) { a.rest -= dt; if (a.spot && a.rest < 1.1) { a.spot.k = 0; a.spot.back = 7; a.spot = null; } return; } if (!a.way && !aim(a, y)) return; if (!a.d && !a.spot) { const m = caps.find(q => !q.by && q.back <= 0) || null; if (m) { const p = a.way.at(a.way.length), e = a.way.at(a.way.length - .1); m.by = a; m.x = p.x + Math.sin(e.ry) * .42; m.z = p.z + Math.cos(e.ry) * .42; m.want = 1; a.spot = m; } } a.anim = 'walk'; if (!go(a, dt, V.walk * (a.kind === 'kid' ? 1.1 : .95))) { a.anim = a.spot ? 'seek' : 'idle'; a.rest = 1.6 + rnd() * 1.6; } },
    skier(a, dt, y) { if (a.rest > 0) { a.rest -= dt; return; } if (!a.way && !aim(a, y)) return; a.anim = 'ski'; go(a, dt, V.ski); },
    runner(a, dt, y) { if (a.rest > 0) { a.rest -= dt; return; } if (!a.way && !aim(a, y)) return; a.anim = 'run'; if (!go(a, dt, V.run)) { a.anim = pick(['jump', 'cheer', 'eat', 'wave']); a.rest = 1.5 + rnd() * 3; } },
    kite(a, dt, y) { a.wind = .9 + Math.sin(T * .13) * .5; a.anim = 'kite'; if (a.rest > 0) { a.rest -= dt; return; } if (!a.way && !aim(a, y)) return; if (!go(a, dt, V.kite)) a.rest = 2 + rnd() * 4; },
    rider(a) { const [x, z, rot] = lap(T + 3 + a.gap, ...RIDE), near = x - stream(-1.6); a.hidden = false; a.anim = 'ride'; a.x = x; a.z = z; a.rot = rot; a.top = Math.abs(near) < 1.9 ? height(stream(-1.6) - 2, -1.6) + .13 + .2 * Math.cos(near * .87) : height(x, z) + .045; },
    // up at the back, down on the sledge, home round the side
    sledge(a, dt) { if (!hill) { a.hidden = true; return; } a.hidden = false; a.t += dt; const { x, z, w, d } = hill, side = a.n % 2 ? 1 : -1, lane = ((a.n % 5) - 2) * w * .075, top = z - d * .04, end = z + d / 2 + 1.9, back = z - d / 2 - .4, out = x + side * (w / 2 + .35), P = [[x + lane, back], [x + lane, top]], up = (top - back) / .8; let t = a.t % a.round; a.slope = 0;
      if (t < up) { a.x = P[0][0]; a.z = back + t * .8; a.rot = 0; a.anim = 'walk'; } else if ((t -= up) < 1.3) { a.x = P[1][0]; a.z = top; a.rot = 0; a.anim = 'sledge'; } else if ((t -= 1.3) < 2.1) { const k = t / 2.1, s = k * k * (2.2 - 1.2 * k); a.x = x + lane * (1 + s * .5); a.z = top + (end - top) * s; a.rot = lane * .05; a.anim = 'sledge'; a.slope = Math.atan((rise(a.x, a.z - .15) - rise(a.x, a.z + .15)) / .3); } else if ((t -= 2.1) < 1) { a.anim = 'cheer'; a.x = x + lane * 1.5; a.z = end; }
      else { t -= 1; const Q = [[x + lane * 1.5, end], [out, end - .2], [out, back], [P[0][0], back]]; let m = t * 1.5; a.anim = 'run'; for (let i = 1; i < 4; i++) { const dx = Q[i][0] - Q[i - 1][0], dz = Q[i][1] - Q[i - 1][1], l = Math.hypot(dx, dz); if (m <= l || i === 3) { const q = Math.min(1, m / l); a.x = Q[i - 1][0] + dx * q; a.z = Q[i - 1][1] + dz * q; a.rot = Math.atan2(dx, dz); if (i === 3 && q === 1) a.round = a.t % a.round + .01, a.t = 0; break; } m -= l; } }
      a.y = rise(a.x, a.z); },
    // down the stream in a rubber ring, then back along the bank
    bather(a, dt) { a.hidden = false; a.t += dt; const Z0 = 1.2, Z1 = 27.4, long = (Z1 - Z0) / .75; let t = a.t % (long + (Z1 - Z0) / 2.1 + 1.6); if (t < long) { const z = Z0 + t * .75, x = stream(z) + Math.sin(a.n * 2.3 + T * .4) * .35; a.anim = 'tube'; a.x = x; a.z = z; a.rot += dt * .35 * (a.n % 2 ? 1 : -1); a.top = water(z) + .01; a.late = 0; } else { t -= long; const z = Z1 - Math.max(0, t - .8) * 2.1, q = ease(t / .8) * ease((long + (Z1 - Z0) / 2.1 + 1.6 - long - t) / .8); a.z = Math.max(Z0, z); a.x = stream(a.z) + 1.85 * q; a.top = height(a.x, a.z); a.rot = t < .8 ? Math.PI / 2 : z <= Z0 ? -Math.PI / 2 : Math.PI; a.anim = 'run'; } },
  };
  const CAST = {
    autumn: () => Array.from({ length: 9 }, (_, i) => who(i, i % 3 > 0, { do: 'picker', hold: 'mushrooms' })),
    winter: () => [...Array.from({ length: 6 }, (_, i) => who(i, i % 3 === 2, { do: 'skier', far: 9 })), ...Array.from({ length: 6 }, (_, i) => who(6 + i, i < 5, { do: 'sledge', t: i * 2.6, round: 99, n: i }))],
    spring: () => [...Array.from({ length: 6 }, (_, i) => who(i, i % 4 > 0, { do: 'kite', far: 6 })), ...[9, 19, 27, 37].map((gap, i) => who(6 + i, 0, { do: 'rider', gap }))],
    summer: () => [...Array.from({ length: 6 }, (_, i) => who(i, i % 3 > 0, { do: 'bather', t: i * 8.1 })), ...Array.from({ length: 5 }, (_, i) => who(6 + i, 1, { do: 'runner', far: 6 }))],
  };
  return {
    get folk() { return list; },
    // which surprises come all the time on this day
    shows: { autumn: 'moosewalk', winter: 'skier', spring: 'hares', summer: 'icecream' },
    update(dt, t, season, day) { // season: its name on a day of holidays, else null. t: the clock of the world
      T = t; const now = season || ''; if (now !== kind) { kind = now; list = kind ? CAST[kind]() : []; caps = kind === 'autumn' ? Array.from({ length: 9 }, () => ({ k: 0, want: 0, back: 0, x: 0, z: 0 })) : []; ver = ''; }
      if (mound.visible || hill) { if (kind !== 'winter' && hill) { hill.k -= dt * .8; if (hill.k <= 0) hill = null; } else if (hill) hill.k = Math.min(1, hill.k + dt * .7); mound.visible = !!hill; if (hill) { const k = ease(hill.k); mound.position.set(hill.x, height(hill.x, hill.z), hill.z); mound.scale.set(hill.w, Math.max(.001, hill.h * k), hill.d); } }
      if (!kind) { shrooms.visible = false; return; }
      const v = L.version + ''; if (v !== ver) { ver = v; if (kind === 'winter' && (!hill || !fits())) hill = findHill() || null; if (hill && !mound.visible) mound.visible = true; for (const a of list) if (a.way) { let bad = !openAt(a.x, a.z) || [-.4, .4].some(e => !openAt(a.to[0] + e, a.to[1]) || !openAt(a.to[0], a.to[1] + e)); for (let d = a.d; !bad && d < a.way.length; d += .4) { const p = a.way.at(d); bad = !openAt(p.x, p.z) || !openAt(p.x + .25, p.z + .25) || !openAt(p.x - .25, p.z - .25) || inHill(p.x, p.z, 0) && a.do !== 'sledge'; } if (bad) { a.way = null; a.rest = 0; if (!openAt(a.x, a.z)) a.hidden = true; free(a); } } else if (!openAt(a.x, a.z) && /picker|skier|runner|kite/.test(a.do)) { a.hidden = true; a.rest = 0; free(a); } }
      let y = null; for (const a of list) { if (a.late > 0 && !/rider|sledge|bather/.test(a.do)) { a.late -= dt; continue; } if (!a.way && !(a.rest > 0) && /picker|skier|runner|kite/.test(a.do)) { if (y === 0) continue; y = yard(); STEP[a.do](a, dt, y); y = 0; } else STEP[a.do](a, dt, null); } // one new way a picture
      if (caps.length) { const M = new THREE.Matrix4(); shrooms.visible = true; caps.forEach((q, i) => { if (q.back > 0 && (q.back -= dt) <= 0) { q.by = null; q.want = 0; } q.k += ((q.by && !(q.back > 0) ? q.want : 0) - q.k) * Math.min(1, dt * 5); shrooms.setMatrixAt(i, M.copy(at(q.x, height(q.x, q.z), q.z, i, Math.max(.001, q.k * 1.25)))); }); shrooms.instanceMatrix.needsUpdate = true; } else shrooms.visible = false;
    },
  };
  function free(a) { if (a.spot) { a.spot.by = null; a.spot.want = 0; a.spot = null; } }
  function fits() { for (let x = hill.x - hill.w / 2; x <= hill.x + hill.w / 2; x += .5) for (let z = hill.z - hill.d / 2; z <= hill.z + hill.d / 2 + 2; z += .5) if (!openAt(x, z) || L.s.paths[Math.floor(x) + ',' + Math.floor(z)]) return false; return true; }
}
