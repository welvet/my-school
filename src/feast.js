// The day of a festival: no lessons. All come in costume, a procession goes round the yard to the main thing, a ring dance, then what belongs to
// this festival, something to eat, cheers, and home with the parents. X: what sim.js lends, see there.
// Everybody has one place in the dance, { R, i } in F.seat; where it is now says placeOf(). All times are seconds of the day, without speed.
import * as L from './logic.js'; import { FESTIVE, SEASONS } from './data.js'; import { centre, dims } from './spots.js';
const PI = Math.PI, TAU = PI * 2, turn = d => Math.atan2(Math.sin(d), Math.cos(d)), { GX, GZ } = L;
export const COSTUME = { autumn: 'bun', winter: 'lucia', spring: 'easter', summer: 'midsummer' };
export const STEPS = [['come', 31], ['parade', 33], ['dance', 25], ['show', 27], ['food', 19], ['cheer', 6]], LAST = 345; // then 'home'. LAST: minutes of the clock up to there
const SUM = STEPS.reduce((n, s) => n + s[1], 0), RATE = LAST / SUM, GAP = .62, LANES = .88, FLY = 3.1;

export function createFeast(X) {
  const { clock, agents, go, fx, emit, pick, rand, chance, shuffle, setJob, release, OPEN } = X; let F = null;
  const fresh = () => ({ step: 'come', si: 0, t: 0, v: -1, P: null, seat: new Map(), next: 0, calls: new Map(), led: false, depart: 0, got: new Set(), eggs: [], phase: 0, best: null, groups: null, sat: new Map(), out: 0 });
  const season = () => L.calendar().season, feast = () => SEASONS.find(q => q.id === season()).feast, grown = a => a.kind === 'teacher' || a.kind === 'worker';
  const here = a => !a.hidden && !a.gone && !a.leaving && !a.dead, secs = min => (min - OPEN) / RATE;

  /* ---------- clothes ---------- */
  function dress() {
    const s = season(), kids = agents.filter(a => a.kind === 'kid' && !a.dead); for (const a of agents) { a.costume = a.kind === 'parent' ? s === 'summer' ? 'midsummer' : undefined : COSTUME[s]; a.part = undefined; a.hold = undefined; } if (s !== 'winter') return;
    const day = [...kids].sort((a, b) => (a.id * 7919 + L.s.day * 31) % 997 - (b.id * 7919 + L.s.day * 31) % 997), big = day.filter(a => a.c.grade > 1), n = kids.length; // the same children all day, also after loading
    const give = (l, part, k) => { for (const a of l) if (k > 0 && !a.part) { a.part = part; k--; } }; give([...big, ...day], 'crown', 1); give([...day].reverse().filter(a => a.c.grade > 1), 'star', n > 5 ? Math.min(6, Math.ceil(n / 12)) : 0); give(day.filter(a => a.c.grade < 3), 'tomte', n > 5 ? Math.min(6, Math.ceil(n / 12)) : 0);
    const men = agents.filter(a => grown(a) && !a.dead); give([...men.filter(a => a.ref.role === 'cleaner'), ...men.filter(a => a.kind === 'teacher' && a.look.style !== 1 && a.look.style !== 2), ...men], 'tomte', 1);
  }
  const undress = () => { for (const a of agents) { a.costume = a.part = undefined; a.hold = undefined; a.ring = null; a.gait = undefined; } };

  /* ---------- the ground ---------- */
  function ground() {
    const G = X.G, shut = new Set(), cell = (x, z) => z * GX + x, arch = []; for (const c of G.busy) shut.add(c); for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) if (L.isFloor(0, x, z) || G.solid[cell(x, z)] === 1) shut.add(cell(x, z));
    for (const o of L.s.out) if (o.t === 'flowerarch') { const m = centre(o); shut.delete(cell(Math.floor(m.x), Math.floor(m.z))); arch.push({ x: m.x, z: m.z, turned: (o.rot || 0) % 2 }); } // one walks through the middle
    const clear = (x, z, skip, most = 2) => { let b = Math.min(most, x, z, GX - x, GZ - .6 - z); const n = Math.ceil(most), X0 = Math.floor(x), Z0 = Math.floor(z); if (b <= 0) return -1; for (let j = Z0 - n; j <= Z0 + n; j++) for (let i = X0 - n; i <= X0 + n; i++) { if (i < 0 || j < 0 || i >= GX || j >= GZ) continue; const c = cell(i, j); if (!shut.has(c) || skip?.has(c)) continue; const d = Math.hypot(Math.max(i - x, 0, x - i - 1), Math.max(j - z, 0, z - j - 1)); if (d < b) b = d; } return b; };
    const D = L.s.doors[0], first = D ? [D.x + D.dx, D.z + D.dz] : [22, GZ - 2], reach = new Set(), q = [first]; reach.add(cell(...first)); for (const [x, z] of q) for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const i = x + a, j = z + b; if (i < 0 || j < 0 || i >= GX || j >= GZ || shut.has(cell(i, j)) || reach.has(cell(i, j))) continue; reach.add(cell(i, j)); q.push([i, j]); }
    const open = (x, z, r = .32, skip) => { const c = cell(Math.floor(x), Math.floor(z)); return (reach.has(c) || skip?.has(c)) && clear(x, z, skip, 1) >= r; };
    return { shut, clear, reach, open, door: { x: first[0] + .5, z: first[1] + .5 }, arch, cell };
  }
  // Rings round m, one outside the other, until n people have a place. Where something stands in the way a ring is only a piece of one.
  function rings(E, m, r0, n, skip) {
    const all = []; let room = 0; for (let r = r0; r < 8.2 && room < n; r += LANES) {
      const N = Math.ceil(TAU * r / .22), ok = Array.from({ length: N }, (_, j) => E.open(m.x + Math.sin(j / N * TAU) * r, m.z + Math.cos(j / N * TAU) * r, .25, skip));
      if (ok.every(Boolean)) { const c = TAU * r; all.push({ m, r, whole: true, from: 0, len: c, most: Math.floor(c / .57), best: Math.round(c / .66), list: [] }); room += Math.floor(c / .57); continue; }
      const s = ok.indexOf(false); for (let j = 1; j <= N; j++) if (ok[(s + j) % N]) { let k = j; while (ok[(s + k + 1) % N] && k < N) k++; const len = (k - j) / N * TAU * r, most = Math.floor((len - 1.1) / GAP) + 1; if (most >= 3) { all.push({ m, r, whole: false, from: (s + j) / N * TAU, len, most, list: [] }); room += most; } j = k; }
    }
    return { all, room };
  }
  function share(all, n) { // how many in each ring: all closed if possible, else the outermost is an open chain
    const whole = all.length && all.every(R => R.whole), low = R => Math.ceil(R.len / .74); for (const R of all) R.n = 0;
    if (whole && n >= all.reduce((s, R) => s + low(R), 0)) { const sum = all.reduce((s, R) => s + R.r, 0); let left = n; for (const R of all) { R.n = Math.min(R.most, Math.round(n * R.r / sum)); left -= R.n; } for (let i = all.length - 1; left && i >= 0; i--) { const d = left > 0 ? Math.min(left, all[i].most - all[i].n) : Math.max(left, low(all[i]) - all[i].n); all[i].n += d; left -= d; } }
    else { let left = n; for (const R of all) { R.n = Math.min(left, R.whole && left > R.best ? R.best : R.most); left -= R.n; } for (const R of all) { const d = Math.min(left, R.most - R.n); R.n += d; left -= d; } if (left) all.short = left; }
    all.forEach((R, k) => { R.k = k; R.closed = R.whole && R.len / Math.max(1, R.n) <= .745; R.gap = R.closed ? R.len / R.n : GAP; R.dir = k % 2 ? -1 : 1; });
  }
  function design() {
    const E = ground(), s = season(), fe = feast(), o = L.s.out.find(o => o.t === fe.main), folk = agents.filter(a => (a.kind === 'kid' || grown(a)) && !a.leaving && !a.dead), n = folk.length;
    let m, r0, skip = new Set(), lane = 0; if (o) { m = centre(o); const D = dims(o), h = Math.hypot(D.w, D.d) / 2; for (let z = o.z; z < o.z + D.d; z++) for (let x = o.x; x < o.x + D.w; x++) skip.add(E.cell(x, z)); lane = h + .26; r0 = lane + .86; }
    const place = not => { let b = null, bs = -1e9; for (const c of E.reach) { const x = c % GX + .5, z = Math.floor(c / GX) + .5; if (not && Math.hypot(not.x - x, not.z - z) < not.R + 2) continue; const e = E.clear(x, z, null, 6), v = e - Math.hypot(x - E.door.x, z - E.door.z) * .07; if (v > bs) { bs = v; b = { x, z }; } } return b || E.door; };
    if (!o) { m = place(); lane = 1.05; r0 = 1.9; }
    let { all, room } = rings(E, m, r0, n, skip); const own = all.filter(R => R.whole).length, R0 = Math.max(r0, ...all.map(R => R.r));
    if (room < n) { const q = place({ ...m, R: Math.min(R0, 5) }), two = rings(E, q, 1.5, n - room, null); two.all = two.all.filter(R => Math.hypot(q.x - m.x, q.z - m.z) > R.r + R0 + .5 || !all.some(A => hits(A, R))); all = [...all, ...two.all]; }
    const N = Math.ceil(TAU * lane / .25), way = Array.from({ length: N }, (_, j) => E.open(m.x + Math.sin(j / N * TAU) * lane, m.z + Math.cos(j / N * TAU) * lane, .2, skip)), free = way.every(Boolean); // the lane between the main thing and the rings
    let bay = null; if (!free) for (let j = 0; j < N; j++) if (way[j] && !way[(j + N - 1) % N]) { let k = j; while (way[(k + 1) % N]) k++; if (!bay || k - j > bay.n) bay = { n: k - j, ends: [j / N * TAU + 2.1 / lane, k / N * TAU - 2.1 / lane], len: (k - j) / N * TAU * lane }; }
    if (bay) bay.q = bay.len < 5 ? (bay.ends[0] + bay.ends[1]) / 2 : bay.ends.reduce((a, b) => Math.cos(b) > Math.cos(a) ? b : a); // where we see them
    const crew = free ? leaders(folk, s, own ? 3 : 1) : bay?.len > 3.5 ? leaders(folk, s, 3) : []; share(all, n - crew.length); const P = { E, n, m, o, lane, bay, skip, crew, rings: all, R: Math.max(lane, ...all.filter(R => R.m === m && R.n).map(R => R.r)) }; P.route = route(E, P); P.racks = []; P.racks = grid(E, .7, (x, z) => offRoute(P, x, z, 1.1) && !inRings(P, x, z, 1.2) && Math.hypot(x - E.door.x, z - E.door.z) > 3 ? GZ - z + Math.hypot(x - m.x, z - m.z) * .15 : null).reduce((l, p) => { if (l.length < 30 && l.every(q => Math.hypot(q.x - p.x, q.z - p.z) > 1.35)) l.push(p); return l; }, []); P.wait = waits(E, P); P.edge = edge(E, P); return P;
  }
  const hits = (A, B) => { for (let j = 0; j < 40; j++) { const q = B.from + B.len / B.r * j / 40, x = B.m.x + Math.sin(q) * B.r, z = B.m.z + Math.cos(q) * B.r; if (Math.abs(Math.hypot(x - A.m.x, z - A.m.z) - A.r) < .7) return true; } return false; };
  // Those at the head go round the main thing itself: the crown with two star boys, bakers, somebody with a guitar.
  function leaders(folk, s, n) { if (folk.length < 8) n = 1; const staff = folk.filter(a => grown(a) && a.part !== 'tomte').sort((a, b) => (a.kind === 'worker') - (b.kind === 'worker') || a.id - b.id); return s === 'winter' ? [...folk.filter(a => a.part === 'crown'), ...folk.filter(a => a.part === 'star').slice(0, n - 1)] : staff.slice(0, s === 'spring' ? 1 : Math.min(2, n)); }

  /* The way of the procession: from the entrance round the outermost ring, as far as the yard lets them, and in. A line of points .25 apart. */
  function route(E, P, arch = E.arch[0]) {
    const W = GX * 2, H = GZ * 2, C = new Float32Array(W * H).fill(-1), used = new Float32Array(W * H), at = (x, z) => Math.round(z * 2) * W + Math.round(x * 2), { m, R } = P;
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W; i++) { const x = i / 2, z = j / 2, c = E.clear(x, z, null, 1); if (c < .36 || !E.reach.has(E.cell(Math.floor(x), Math.floor(z)))) continue; C[j * W + i] = 1 + (c < .75 ? 2.5 : 0) + (Math.hypot(x - m.x, z - m.z) < R + .55 ? 7 : 0); }
    const near = (x, z, most = 3) => { let b = -1, d = most; for (let j = Math.max(0, Math.floor((z - most) * 2)); j <= Math.min(H - 1, (z + most) * 2); j++) for (let i = Math.max(0, Math.floor((x - most) * 2)); i <= Math.min(W - 1, (x + most) * 2); i++) if (C[j * W + i] >= 0) { const e = Math.hypot(i / 2 - x, j / 2 - z); if (e < d) { d = e; b = j * W + i; } } return b; };
    const way = (a, b) => { const D = new Float32Array(W * H).fill(1e9), F = new Int32Array(W * H).fill(-1), B = [[a]]; D[a] = 0; for (let d = 0; d < B.length && d < 2400; d++) for (const c of B[d] || []) { if (c === b) { const l = []; for (let k = c; k >= 0; k = F[k]) l.push(k); return l.reverse(); } if (D[c] < d / 4 - .3) continue; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = c + j * W + i; if (!(C[n] >= 0) || i && j && !(C[c + i] >= 0 && C[c + j * W] >= 0)) continue; const e = D[c] + (C[n] + used[n]) * (i && j ? 1.41 : 1); if (e < D[n] - 1e-3) { D[n] = e; F[n] = c; (B[Math.round(e * 4)] ||= []).push(n); } } } return null; };
    let s = near(E.door.x, E.door.z, 9); if (s < 0) return null; const xz = c => ({ x: c % W / 2, z: Math.floor(c / W) / 2 }), line = [xz(s)], q0 = Math.atan2(E.door.x - m.x, E.door.z - m.z), loop = dir => { const l = []; for (let k = 1; k <= 7; k++) { const q = q0 + dir * k * PI / 4, c = near(m.x + Math.sin(q) * (R + 1.15), m.z + Math.cos(q) * (R + 1.15), .9); if (c >= 0) l.push(c); } return l; }, run = l => { let n = 0, a = s; for (const c of l) { const A = xz(a), B = xz(c); if (a !== s && Math.hypot(A.x - B.x, A.z - B.z) > R * 1.6 + 1.5) break; a = c; n++; } return n; }, A = loop(1), Z = loop(-1), stops = run(A) >= run(Z) ? A : Z; P.dir = stops === A ? 1 : -1;
    const gate = arch ? near(arch.x, arch.z, .6) : -1; if (gate >= 0) stops.unshift(gate); if (!stops.length) { const c = near(m.x + Math.sin(q0) * (R + .6), m.z + Math.cos(q0) * (R + .6), 5); if (c >= 0) stops.push(c); }
    let len = 0, got = 0; for (const c of stops) { const l = c === s ? null : way(s, c); if (!l) continue; const A = xz(s), B = xz(c), d = l.reduce((n, k, i) => { const q = xz(l[i - 1] ?? k), e = xz(k); return n + Math.hypot(e.x - q.x, e.z - q.z); }, 0); if (len && d > Math.hypot(A.x - B.x, A.z - B.z) * 1.5 + 4) continue; /* only the long way round the school leads there */ for (const k of l) for (const d of [0, 1, -1, W, -W]) used[k + d] += 2.5; for (const k of l.slice(1)) { const p = xz(k), q = line.at(-1); len += Math.hypot(p.x - q.x, p.z - q.z); line.push(p); } s = c; if (c !== gate) got++; if (len > 44) break; }
    if (gate >= 0 && !got) return route(E, P, null); // an arch far off: the procession would end there and not at the main thing
    if (line.length < 2) line.push({ ...line[0], x: line[0].x + .01 }); let pts = [line[0]]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / .25)); for (let k = 1; k <= n; k++) pts.push({ x: a.x + (b.x - a.x) * k / n, z: a.z + (b.z - a.z) * k / n }); }
    for (let n = 0; n < 9; n++) pts = pts.map((p, i) => { if (i < 2 || i > pts.length - 3) return p; const q = { x: (pts[i - 2].x + pts[i - 1].x + p.x + pts[i + 1].x + pts[i + 2].x) / 5, z: (pts[i - 2].z + pts[i - 1].z + p.z + pts[i + 1].z + pts[i + 2].z) / 5 }; return E.clear(q.x, q.z, null, 1) > .36 ? q : p; });
    let d = 0; pts.forEach((p, i) => { if (i) d += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z); p.d = d; p.c = E.clear(p.x, p.z, null, 1); });
    const most = Math.max(14, 2.5 * (STEPS[1][1] - 6) - Math.ceil(P.n / (P.n > 22 ? 2 : 1)) * .86), cut = d - most; if (cut > 0) { pts = pts.filter(p => p.d >= cut); const d0 = pts[0].d; for (const p of pts) p.d -= d0; d -= d0; } // too long for so many: it begins nearer to the main thing
    return { pts, len: d };
  }
  function along(T, s, side) { // where somebody is who has gone s, side: -1, 1 of a pair, 0 alone
    const l = T.pts; let a = 0, b = l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (l[m].d <= s) a = m; else b = m; } const p = l[a], q = l[b], k = Math.max(0, Math.min(1, (s - p.d) / (q.d - p.d || 1))), rot = Math.atan2(q.x - p.x, q.z - p.z), c = p.c + (q.c - p.c) * k, o = side * Math.max(0, Math.min(.31, c - .3)); return { x: p.x + (q.x - p.x) * k + Math.cos(rot) * o, z: p.z + (q.z - p.z) * k - Math.sin(rot) * o, rot };
  }
  const offRoute = (P, x, z, r) => !P.route || P.route.pts.every((p, i) => i % 2 || Math.abs(p.x - x) > r || Math.abs(p.z - z) > r || Math.hypot(p.x - x, p.z - z) > r);
  const inRings = (P, x, z, more = .5) => P.rings.some(R => R.n && Math.hypot(R.m.x - x, R.m.z - z) < R.r + more);
  // Where one waits for the procession (near the entrance), and where the parents stand and look (round the rings).
  function grid(E, step, f) { const l = []; for (let z = .6; z < GZ - 1.2; z += step) for (let x = .6; x < GX - .5; x += step) if (E.open(x, z, .34)) { const v = f(x, z); if (v !== null) l.push({ x, z, v }); } return l.sort((a, b) => a.v - b.v); }
  const noBike = (P, x, z) => P.racks.every(q => Math.hypot(q.x - x, q.z - z) > .95); const waits = (E, P) => { const d = P.route?.pts[0] || E.door, l = grid(E, .8, (x, z) => offRoute(P, x, z, .8) && noBike(P, x, z) && Math.hypot(x - d.x, z - d.z) > 1.3 ? Math.hypot(x - d.x, z - d.z) + (inRings(P, x, z) ? 4 : 0) : null); return l.slice(0, 120); };
  const edge = (E, P) => grid(E, .85, (x, z) => offRoute(P, x, z, .95) && noBike(P, x, z) && !inRings(P, x, z, .75) ? Math.hypot(x - P.m.x, z - P.m.z) - (z > P.m.z ? 0 : 1.5) : null).slice(0, 110); // rather behind the rings, so that they hide nobody

  /* ---------- the places in the dance ---------- */
  function seatOf(a) { let s = F.seat.get(a); if (s && s.v === F.v) return s; const P = F.P, k = P.crew.indexOf(a); if (k >= 0) s = { lane: true, i: k, v: F.v }; else { for (const R of P.rings) { let i = R.list.length; for (let j = 0; j < R.list.length; j++) if (!R.list[j]) { i = j; break; } if (i < R.n) { R.list[i] = a; s = { R, i, v: F.v }; break; } } if (!s || s.v !== F.v) s = { v: F.v, out: P.edge[P.edge.length - 1 - F.out++ % Math.max(1, P.edge.length)] || P.E.door }; } F.seat.set(a, s); return s; }
  const angle = (R, i) => R.closed ? F.enter + F.P.dir * (TAU * (R.n - 1 - i) / R.n) + R.q : R.whole ? F.enter + F.P.dir * (R.n - 1 - i) * R.gap / R.r + R.q : R.from + (R.len / 2 + (i - (R.n - 1) / 2) * R.gap) / R.r + R.q;
  function placeOf(s) { if (s.out) return { x: s.out.x, z: s.out.z, rot: Math.atan2(F.P.m.x - s.out.x, F.P.m.z - s.out.z) }; const { m, lane } = F.P, c = s.lane ? m : s.R.m, r = s.lane ? lane : s.R.r, b = F.P.bay, q = !s.lane ? angle(s.R, s.i) : b ? b.q + ((s.i % 2 ? 1 : -1) * Math.ceil(s.i / 2) * .95 + Math.sin(F.phase * .9) * Math.min(.8, b.len / 2 - 1.3)) / lane : F.enter - F.P.dir * (F.round + s.i * .85 / lane); return { x: c.x + Math.sin(q) * r, z: c.z + Math.cos(q) * r, q, r, rot: s.lane ? b ? q : q - F.P.dir * PI / 2 : q + PI }; }
  function spin(dt) { // the rings turn, neighbours against each other, and change their mind every eight seconds
    const P = F.P, fly = F.step === 'show' && season() === 'spring' && F.t < WHIRL, frog = F.step === 'show' && season() === 'summer', on = F.step === 'dance' || fly || frog; F.round += dt * (on ? .75 : F.step === 'parade' ? .0 : 0) / P.lane; F.phase += on ? dt : 0;
    for (const R of P.rings) { R.q ??= 0; const w = Math.max(-1, Math.min(1, Math.sin(F.phase / 8 * PI) * 4)); if (!on) continue; if (R.whole) R.q += dt * R.dir * (fly ? FLY * Math.min(1, F.t) : w * (frog ? .28 : .78)) / R.r; else R.q = Math.sin(F.phase * .9) * Math.min(.42, (R.len - (R.n - 1) * R.gap) / 2 - .05) / R.r * R.dir; }
    for (const R of P.rings) for (let i = 0; i < R.n; i++) { const a = R.list[i]; if (!a) continue; const by = k => { const o = R.list[R.closed ? (k + R.n) % R.n : k]; return o && o !== a && o.inring && a.inring && Math.hypot(o.x - a.x, o.z - a.z) < .95 ? o : null; }, p = by(i - 1), n = by(i + 1), up = R.whole ? F.P.dir < 0 : true; a.ring = up ? [p, n] : [n, p]; } // left: the smaller angle
  }

  /* ---------- jobs ---------- */
  function step3(a, x, z, d) { const X_ = x - a.x, Z = z - a.z, l = Math.hypot(X_, Z); if (l <= d) { a.x = x; a.z = z; } else { a.x += X_ / l * d; a.z += Z / l * d; } a.cell = X.cellAt(0, a.x, a.z); a.seg = null; a.y = 0; a.at = null; return l <= d + .02; }
  const cellOf = p => ({ x: p.x, z: p.z, y: 0, cell: X.cellAt(0, p.x, p.z), rot: p.rot }), same = v => F && F.v === v;
  const straight = (a, p) => { const d = Math.hypot(p.x - a.x, p.z - a.z); if (d < 1.2) return true; for (let e = .3; e < d; e += .3) if (!F.P.E.open(a.x + (p.x - a.x) * e / d, a.z + (p.z - a.z) * e / d, .25, F.P.skip)) return false; return !a.inside && !a.f; };
  // Goes to the own place and stays in it while the ring turns; pose(t): what to do there.
  function* inPlace(a, pose, until = () => false, v = 2.5) {
    const s = seatOf(a), no = F.v; if (!F.P) { yield 1; return; } let p = placeOf(s); a.inring = false; if (Math.hypot(p.x - a.x, p.z - a.z) > .9 || a.inside || a.f) { for (let n = 0; n < 3; n++) { if (yield go(a, cellOf(p), v)) break; yield .3; if (!same(no)) return; p = placeOf(s); } if (!straight(a, p)) { a.anim = 'wave'; yield .6; return; } } // no way there just now: never through a house, tries again
    let t = 0; yield dt => { if (!same(no)) return true; t += dt; const q = placeOf(s), fast = s.lane || F.step === 'show' && season() === 'spring' ? 3.6 : 2.3, there = step3(a, q.x, q.z, fast * dt); a.inring = there; a.face = there ? q.rot : Math.atan2(q.x - a.x, q.z - a.z); const e = there ? pose(t, q) : 'walk'; if (e) a.anim = e; return until(t); }; a.inring = false; a.ring = null;
  }
  function* looks(a, much) { // what the child who plays has put up, indoors too
    const s = season(), is = o => FESTIVE[o.t]?.feast === s && !FESTIVE[o.t].main, old = a.say; if (yield* X.admire(a, is, a.hurry - .4, much)) return true; a.say = old; return false;
  }
  function* comes(a) {
    a.say = 'feast'; a.bag = false; F.tries ||= new Map(); const n = F.tries.get(a) || 0; F.tries.set(a, n + 1); if (n < 3 && F.t < 24 && (yield* looks(a, 4))) return; release(a); a.say = 'feast'; const l = F.P.wait, g = l.length && (F.spotOf ||= new Map()).get(a) || l[F.next++ % Math.max(1, l.length)]; if (!g) { yield 1; return; } F.spotOf?.set(a, g); if (!(yield go(a, { ...cellOf(g), rot: rand(-.7, .7) }, a.pace + .4))) { F.spotOf?.delete(a); yield .5; return; } yield* merry(a);
  }
  function* merry(a, n = 99) { const s = season(); while (n-- > 0) { a.face = rand(-.8, .8); a.anim = pick(['idle', 'wave', 'jump', 'cheer', 'whisper', 'sway', 'star']); if (chance(.14)) fx(pick({ autumn: ['🥮', '🧁', '😋'], winter: ['🎄', '⭐', '🎶'], spring: ['🥚', '🐣', '🧹'], summer: ['🌼', '🐸', '🌞'] }[s]), a); yield rand(.9, 1.8); } }
  // The order of the procession: leaders, then the children, those near by first, star boys, tomtar, the grown-ups.
  function order() {
    const P = F.P, e = P.route?.pts[0] || P.E.door, near = a => !a.hidden && !a.tied && !a.f && !a.inside && Math.hypot(a.x - e.x, a.z - e.z) < 16; P.crew.forEach((a, i) => { if (near(a)) return; const b = agents.find(b => b.kind === a.kind && !P.crew.includes(b) && near(b) && !b.leaving && !b.dead); if (b) { [a.part, b.part] = [b.part, a.part]; P.crew[i] = b; } }); F.lag = 0;
    const d = a => Math.hypot(a.x - e.x, a.z - e.z) + a.f * 20 + (a.inside ? 5 : 0) + (a.tied || a.hidden ? 40 : 0), rank = a => grown(a) ? a.part ? 90 : 80 : a.part === 'tomte' ? 60 : a.part === 'star' ? 50 : 0, l = agents.filter(a => (a.kind === 'kid' || grown(a)) && !a.leaving && !a.dead && !(a.gone && a.kind === 'kid' && !a.outside) && !P.crew.includes(a)).sort((a, b) => rank(a) - rank(b) || d(a) - d(b));
    const pairs = l.length > 22, len = P.route?.len || 1, rows = P.crew.length + Math.ceil(l.length / (pairs ? 2 : 1)); F.v0 = Math.max(1.35, Math.min(2.5, (len + rows * .86) / (STEPS[1][1] - 4))); F.calls = new Map(); P.crew.forEach((a, i) => F.calls.set(a, { t: .4 + i * .9 / F.v0, side: 0 })); l.forEach((a, i) => F.calls.set(a, { t: .4 + (P.crew.length + 1 + Math.floor(i / (pairs ? 2 : 1))) * .86 / F.v0, side: pairs ? i % 2 ? 1 : -1 : 0 }));
  }
  const HELD = { autumn: () => 'bun', winter: a => a.part ? undefined : 'candle', spring: () => undefined, summer: a => a.n % 3 ? undefined : 'flag' };
  function* marches(a) {
    a.say = 'parade'; a.bag = false; const P = F.P, T = P.route, v = F.v, me = F.calls.get(a) || { t: F.t, side: 0 }; release(a); a.hold = grown(a) && season() === 'summer' ? 'guitar' : HELD[season()](a);
    if (!T || F.t > STEPS[1][1] - T.len / F.v0 * .5 - 1) return yield* sings(a); const e = along(T, 0, me.side), far = Math.hypot(a.x - e.x, a.z - e.z); // too late for the procession: straight to the place
    while (F.t < me.t + F.lag - far / 2.6 - .2) { a.anim = pick(['idle', 'wave', 'sway', 'clap', 'jump']); yield Math.min(rand(.5, 1.1), Math.max(.05, me.t + F.lag - far / 2.6 - F.t)); } if (!same(v)) return;
    if (!(yield go(a, cellOf(e), 2.9))) return yield* sings(a); const first = P.crew[0]; for (let n = 0; n < 12 && first && first !== a && !F.led; n++) { a.anim = 'idle'; yield .2; }
    while (F.t < me.t) { a.anim = 'parade'; yield .05; } const key = 'd' + me.side, t0 = Math.max(F.t, (F[key] || 0) + .86 / F.v0); F[key] = t0; F.led = true; F.lag = Math.max(F.lag, t0 - me.t); while (F.t < t0) { a.anim = 'idle'; yield .05; } if (!same(v)) return;
    let s = 0; yield dt => { if (!same(v) || F.step !== 'parade') return true; s = Math.min(T.len, s + F.v0 * dt); const q = along(T, s, me.side); step3(a, q.x, q.z, 4 * dt); a.face = q.rot; a.anim = 'parade'; return s >= T.len; }; if (!same(v)) return;
    const S = seatOf(a), c = S.lane ? P.m : S.R?.m; if (c === P.m && (S.lane || S.R.whole)) { // in, and round the ring to the place: the first one goes farthest
      const r = S.lane ? P.lane : S.R.r, q0 = Math.atan2(a.x - c.x, a.z - c.z), D = -P.dir, turnBy = S.lane ? 0 : ((angle(S.R, S.i) - q0) * P.dir % TAU + TAU) % TAU; let R = Math.hypot(a.x - c.x, a.z - c.z), q = q0, left = turnBy > TAU - .25 ? 0 : turnBy, ok = true; for (let e = R; e > r; e -= .3) ok &&= P.E.open(c.x + Math.sin(q0) * e, c.z + Math.cos(q0) * e, .3, P.skip);
      if (ok) yield dt => { if (!same(v)) return true; let d = F.v0 * 1.15 * dt; if (R > r) { const k = Math.min(d, R - r); R -= k; d -= k; } else if (R < r) R = r; if (d > 0 && left > 0) { const k = Math.min(left, d / r); q += P.dir * k; left -= k; } const x = c.x + Math.sin(q) * R, z = c.z + Math.cos(q) * R, f = Math.atan2(x - a.x, z - a.z); if (Math.hypot(x - a.x, z - a.z) > .001) a.face = f; step3(a, x, z, 5 * dt); a.anim = 'parade'; return R <= r && left <= 0 || F.step !== 'parade'; };
    }
    yield* sings(a);
  }
  function* sings(a) { a.say = 'dance'; const s = seatOf(a); yield* inPlace(a, () => s.lane ? F.step === 'dance' ? 'parade' : 'idle' : s.out ? null : 'ring', () => false); }
  function* dances(a) { a.say = 'dance'; a.bag = false; release(a); const s = seatOf(a), sm = season(); a.hold = s.lane ? sm === 'summer' ? 'guitar' : sm === 'autumn' ? 'bun' : undefined : false; if (s.out) return yield* aloof(a, s); yield* inPlace(a, () => s.lane ? 'parade' : 'ring', () => F.step !== 'dance'); yield .05; }
  function* aloof(a, s) { if (!(yield go(a, cellOf(placeOf(s)), 2.6))) { yield 1; return; } for (;;) { a.face = placeOf(s).rot; a.anim = pick(['clap', 'sway', 'clap', 'cheer']); yield rand(1, 2); } }

  /* ---------- what belongs to the festival ---------- */
  const WHIRL = 9;
  function* shows(a) { a.say = 'show'; a.bag = false; release(a); a.ring = null; const s = season(); if (seatOf(a).out && s !== 'spring') return yield* aloof(a, seatOf(a)); yield* { autumn: buns, winter: gifts, spring: witches, summer: frogs }[s](a); }
  // Everybody eats a bun, the buns go up in a wave round the ring, and the best one is found.
  function* buns(a) {
    const s = seatOf(a), v = F.v; a.hold = 'bun'; if (F.t < 8) yield* inPlace(a, () => 'eat', () => F.t > 7.5); if (!same(v)) return;
    if (F.t < 17) yield* inPlace(a, (t, q) => { const w = turn((F.t - 8) * 2.1 - (q.q || 0)); return s.lane ? 'clap' : Math.abs(w) < .55 ? 'cheer' : 'idle'; }, () => F.t > 16.5); if (!same(v)) return; if (!F.best || !here(F.best)) { const R = F.P.rings[0], l = R?.list.filter(k => k && k.kind === 'kid' && here(k)) || []; F.best = l.length ? l.reduce((b, k) => k.z > b.z ? k : b) : a; }
    const w = F.best, m = F.P.m; if (a === w) { a.say = 'best'; if (!s.lane) { const q = placeOf(s).q, r = F.P.lane; yield go(a, cellOf({ x: m.x + Math.sin(q) * r, z: m.z + Math.cos(q) * r, rot: q }), 2); } fx('🏆', a, 'Самая вкусная!'); for (;;) { a.hold = 'bun'; a.face = placeOf(s).q ?? 0; a.anim = pick(['cheer', 'cheer', 'star', 'jump']); if (chance(.5)) fx(pick(['🥇', '🧁', '⭐']), a); yield 1.3; } }
    if (s.lane) a.hold = undefined; for (;;) { a.face = Math.atan2(w.x - a.x, w.z - a.z); a.anim = pick(['clap', 'clap', 'cheer', 'jump']); if (chance(.1)) fx(pick(['👏', '😋']), a); yield rand(.9, 1.6); }
  }
  // The tomtar go round between the main thing and the rings and give; whoever has a present hands another one on to the ring behind.
  const wants = (a, o) => here(o) && o !== a && !F.got.has(o) && !o.taken && (o.kind === 'kid' || grown(o)) && o.part !== 'tomte' && o.say === 'show' && o.wait?.t !== undefined && !o.f;
  function* gifts(a) {
    const v = F.v; if (a.part === 'tomte') return yield* brings(a); a.hold = false;
    while (same(v)) {
      const S = seatOf(a), p = placeOf(S); if (Math.hypot(a.x - p.x, a.z - p.z) > .35 && !a.taken) { if (!(yield go(a, cellOf(p), 2.3))) yield .4; continue; }
      if (a.taken) { const g = a.taken; a.face = Math.atan2(g.x - a.x, g.z - a.z); a.anim = 'take'; yield .2; if (a.taken && (a.taken.dead || a.taken.gift !== a)) a.taken = null; continue; }
      if (F.got.has(a)) { if (a.passed === undefined && F.t < STEPS[3][1] - 5) { a.hold = 'gift'; a.anim = 'take'; yield .8; a.passed = true; const o = behind(a); if (o) { yield* hands(a, o, true); a.hold = 'gift'; } } else { a.hold = 'gift'; a.anim = pick(['take', 'take', 'jump', 'cheer', 'whisper']); if (chance(.12)) fx(pick(['🎁', '🤩', '❤️']), a); a.face = p.rot; yield rand(.9, 1.6); } continue; }
      a.face = S.lane ? p.q : p.rot; a.anim = pick(['idle', 'idle', 'jump', 'sway']); yield .35;
    }
  }
  const behind = a => { const p = F.P.m, r = Math.hypot(a.x - p.x, a.z - p.z); let b = null, bd = 1.25; for (const o of agents) if (wants(a, o)) { const d = Math.hypot(o.x - a.x, o.z - a.z); if (d < bd && d > .4 && Math.hypot(o.x - p.x, o.z - p.z) > r + .2) { bd = d; b = o; } } return b; };
  function* hands(a, o, quick) { // the present goes from one to the other, face to face
    o.taken = a; a.gift = o; o.wait.t = 0; a.face = Math.atan2(o.x - a.x, o.z - a.z); a.hold = 'gift'; a.anim = 'idle'; yield .05; a.anim = 'give'; yield .75; if (o.taken === a && here(o)) { F.got.add(o); o.hold = 'gift'; o.passed = undefined; if (chance(.35)) fx(pick(['🎁', '😍', '🤩']), o); } a.hold = undefined; o.taken = null; a.gift = null; yield quick ? .15 : .3;
  }
  function* brings(a) {
    const P = F.P, v = F.v; a.hold = undefined; while (same(v) && F.step === 'show') {
      let b = null, bd = 1e9; for (const o of agents) if (wants(a, o)) { const s = F.seat.get(o); if (F.t < 17 && s?.R?.k > 0 && s.R.m === P.m) continue; /* behind: gets it from the one in front */ const d = Math.hypot(o.x - a.x, o.z - a.z) + (s?.R ? s.R.r * 3 : 0); if (d < bd) { bd = d; b = o; } } if (!b) { a.anim = pick(['cheer', 'wave', 'jump', 'sway']); yield .8; if (!P) return; continue; }
      b.taken = a; a.gift = b; const q = Math.atan2(b.x - P.m.x, b.z - P.m.z), out = [-1, 1].map(k => ({ x: b.x + Math.sin(q) * .76 * k, z: b.z + Math.cos(q) * .76 * k })).find(p => P.E.open(p.x, p.z, .3)); if (!out || !(yield go(a, cellOf(out), 3.1))) { F.got.add(b); b.taken = null; b.hold = 'gift'; yield .2; continue; } yield* hands(a, b);
    }
  }
  // On brooms round the ring, then everywhere over the yard: who finds the eggs?
  function hide() { if (F.eggs.length) return; const P = F.P, n = Math.min(70, F.seat.size + 12), l = grid(P.E, 1.15, (x, z) => offRoute(P, x, z, 0) && Math.hypot(x - P.m.x, z - P.m.z) > P.lane + .6 && Math.hypot(x - P.m.x, z - P.m.z) < 15 ? rnd2(x, z) + Math.abs(Math.hypot(x - P.m.x, z - P.m.z) - 5) * .09 : null); F.hides = l; F.eggs = l.slice(0, n).map((p, i) => ({ id: i, x: p.x + (rnd2(z2(p), i) - .5) * .5, z: p.z, c: i % 6, by: null, gone: false })); }
  function more(e) { F.eggs.splice(F.eggs.indexOf(e), 1); for (let n = 0; n < 12; n++) { const p = pick(F.hides); if (F.eggs.every(o => Math.hypot(o.x - p.x, o.z - p.z) > .9) && agents.every(a => a.hidden || a.f || Math.hypot(a.x - p.x, a.z - p.z) > 1.1)) { F.eggs.push({ id: F.eggNo = (F.eggNo || 100) + 1, x: p.x, z: p.z, c: F.eggNo % 6, by: null, gone: false }); return; } } }
  const rnd2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7 + L.s.day) * 43758.5; return s - Math.floor(s); }, z2 = p => p.z * 3 + p.x;
  function* witches(a) {
    const v = F.v, S = seatOf(a); if (F.t < WHIRL - 1.5 && !S.out) { yield* inPlace(a, (t, q) => { a.face = q.q + (S.lane ? F.P.bay ? Math.cos(F.phase * .9) > 0 ? 1 : -1 : -F.P.dir : S.R.whole ? S.R.dir : Math.cos(F.phase * .9) * S.R.dir > 0 ? 1 : -1) * PI / 2; return 'fly'; }, () => F.t > WHIRL + S.i * .03, 3); } if (!same(v)) return;
    hide(); for (let n = 0; F.step === 'show' && same(v); n++) {
      if (F.t > STEPS[3][1] - 2.5 || n > 5) { a.gait = undefined; a.hold = n ? 'eggs' : undefined; a.anim = pick(['cheer', 'jump', 'star']); yield 1; continue; }
      const free = F.eggs.filter(e => !e.by).map(e => ({ e, d: Math.hypot(e.x - a.x, e.z - a.z) + rand(0, 3) })).sort((p, q) => p.d - q.d)[0]?.e; if (!free) { a.gait = undefined; a.anim = pick(['cheer', 'jump']); yield 1; n = 3; continue; } free.by = a;
      const d = Math.hypot(free.x - a.x, free.z - a.z), ux = (a.x - free.x) / (d || 1), uz = (a.z - free.z) / (d || 1), stand = [[ux, uz], [0, 1], [1, 0], [-1, 0], [0, -1]].map(([x, z]) => ({ x: free.x + x * .36, z: free.z + z * .36, rot: Math.atan2(-x, -z) })).find(p => F.P.E.open(p.x, p.z, .3)) || { x: free.x, z: free.z, rot: 0 };
      a.hold = n ? 'eggs' : undefined; a.gait = d > 4.5 ? 'fly' : 'seek'; if (d > 4.5) { const k = 1.7 / d, p = { x: free.x + (a.x - free.x) * k, z: free.z + (a.z - free.z) * k }; if (F.P.E.open(p.x, p.z, .34) && F.P.E.open((p.x + free.x) / 2, (p.z + free.z) / 2, .34)) { yield go(a, cellOf(p), FLY); a.gait = 'seek'; } }
      a.hold = 'eggs'; const ok = yield go(a, cellOf(stand), a.gait === 'seek' ? 1.15 : FLY); a.gait = undefined; if (!ok) { free.by = null; yield .3; continue; } if (!same(v)) return; a.anim = 'find'; yield .45; free.gone = true; more(free); yield .55; fx(pick(['🥚', '🐣', '🤩']), a); yield .6;
    }
  }
  // Small frogs are funny to look at: all hop at the same time, and the parents too.
  function* frogs(a) { const s = seatOf(a); a.hold = s.lane ? undefined : false; yield* inPlace(a, () => s.lane && a.n !== undefined ? 'frog' : 'frog', () => F.t > STEPS[3][1] - 4); while (F.step === 'show') { a.anim = pick(['jump', 'cheer', 'star', 'clap']); if (chance(.2)) fx(pick(['🐸', '😂', '🌼']), a); yield rand(.9, 1.5); } yield .05; }

  /* ---------- food, cheers, home ---------- */
  function tables() { // small circles on the grass
    const P = F.P, n = F.seat.size + 4, l = grid(P.E, .5, (x, z) => { const d = Math.hypot(x - P.m.x, z - P.m.z); return P.E.open(x, z, .95) ? d : null; }), got = []; for (const p of l) { if (got.length * 6 >= n + 6) break; if (got.every(q => Math.hypot(q.x - p.x, q.z - p.z) >= 2.05)) got.push({ ...p, n: 0 }); } F.groups = got;
  }
  function* eats(a) {
    a.say = 'food'; a.bag = false; a.ring = null; a.gait = undefined; a.taken = a.gift = null; a.passed = undefined; release(a); const v = F.v; if (!F.groups) tables();
    if (F.t < 10 || X.instant) {
      let g = F.sat.get(a); if (!g) { const l = F.groups.filter(g => g.n < 6).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; if (l) { const q = l.n++ * TAU / 6 + l.x; g = { x: l.x + Math.sin(q) * .66, z: l.z + Math.cos(q) * .66, rot: q + PI }; F.sat.set(a, g); } }
      a.hold = false; if (g && (yield go(a, cellOf(g), 2.3))) { const sits = a.kind === 'kid'; a.face = g.rot; a.hold = 'bun'; const end = 11 + a.phase * 2.5; while (F.t < end) { a.floor = sits; a.anim = pick(['eat', 'eat', 'eat', sits ? 'sit' : 'idle', 'sway']); if (chance(.07)) fx(pick(['😋', '🥮', '🧃']), a); yield rand(1.1, 2); } } else yield .5; a.floor = false; a.hold = undefined; if (!same(v)) return; if (F.t < 9) return;
    }
    if (F.t < 14 && chance(.6) && (yield* looks(a, 3))) { a.say = 'food'; } release(a); a.say = 'food'; yield* merry(a, 2);
  }
  function* cheers(a) { a.say = 'party'; a.bag = false; a.ring = null; a.floor = false; a.gait = undefined; a.hold = season() === 'winter' && F.got.has(a) ? 'gift' : undefined; release(a); if (a.inside && (yield go(a, X.outside(a), a.hurry))) a.face = 0; for (;;) { a.face = rand(-.6, .6); a.anim = pick(['cheer', 'cheer', 'jump', 'star', 'clap']); if (chance(.2)) fx(pick(['🎉', '🥳', feast().icon, '❤️']), a); yield rand(.8, 1.5); } }
  // The staff locks up and goes too: tomorrow are holidays.
  function* homeward(a) { a.say = 'home'; a.ring = null; a.floor = false; a.gait = undefined; release(a); a.hold = undefined; a.anim = 'wave'; yield rand(1, 4); a.bag = a.kind !== 'worker'; a.left = chance(.5); for (let i = 0; i < 5; i++) if (yield go(a, X.spot(X.ci(0, a.left ? 0 : GX - 1, GZ)), 2.7)) break; else yield .5; yield dt => { a.x += (a.left ? -1 : 1) * dt * 2.5; a.face = a.left ? -PI / 2 : PI / 2; a.anim = 'walk'; return a.x < -1.6 || a.x > GX + 1.6; }; a.hidden = a.gone = a.outside = true; for (;;) yield 60; }
  // A parent who has brought the child stays: looks on, sings, hops with the frogs.
  function* stays(a) {
    a.say = 'stay'; a.hand = 0; const P = F.P, l = P.edge, v = F.v; F.stand ||= new Map(); let g = F.stand.get(a); if (!g || g.v !== v) { g = l.length ? { ...l[F.stand.size % l.length], v } : null; if (!g) { yield 1; return; } F.stand.set(a, g); } const look = () => Math.atan2(P.m.x - g.x, P.m.z - g.z);
    if (Math.hypot(a.x - g.x, a.z - g.z) > .1 && !(yield go(a, cellOf(g), 2.5))) { yield .7; return; }
    while (F.step !== 'home' && same(v)) { a.face = look(); const s = F.step; if (s === 'show' && season() === 'summer' && F.t < STEPS[3][1] - 4) a.anim = 'frog'; else a.anim = pick({ come: ['idle', 'wave', 'idle'], parade: ['wave', 'clap', 'point', 'idle'], dance: ['clap', 'sway', 'clap'], show: ['idle', 'clap', 'cheer', 'point'], food: ['idle', 'idle', 'wave'], cheer: ['cheer', 'clap', 'jump'] }[s] || ['idle']); if (chance(.05)) fx(pick(['📷', '❤️', '😊']), a); yield a.anim === 'frog' ? .5 : rand(1, 2); }
  }

  /* ---------- the day ---------- */
  function job(a) {
    need(); if (a.kind === 'parent') return stays(a); if (F.step === 'home') return grown(a) ? homeward(a) : null; if (a.stepNo !== F.si) { a.stepNo = F.si; a.floor = false; a.gait = undefined; }
    return { come: comes, parade: marches, dance: dances, show: shows, food: eats, cheer: cheers }[F.step](a);
  }
  function need() { // the yard was changed: everybody gets a new place
    if (F.v === L.version && F.P) return; F.v = L.version; F.P = design(); F.seat.clear(); F.groups = F.eggs.length ? F.groups : null; F.groups = null; F.sat.clear(); F.eggs = []; F.spotOf = null; F.stand = null; F.led = false; F.out = 0; F.round ??= 0; F.d0 = F['d1'] = F['d-1'] = 0; const e = F.P.route?.pts.at(-1); F.enter = e ? Math.atan2(e.x - F.P.m.x, e.z - F.P.m.z) : 0; for (const R of F.P.rings) R.q = 0; if (F.step === 'parade') order(); if (F.step !== 'come' && F.step !== 'home') for (const a of agents) if (F.P.crew.includes(a) || a.kind === 'kid' && here(a) || grown(a) && here(a)) if (F.step !== 'parade') seatOf(a);
  }
  function enterStep(i) { F.si = i; F.step = STEPS[i]?.[0] || 'home'; F.t = 0; emit('feast', { step: F.step }); if (F.step === 'parade') { need(); order(); } for (const a of agents) { a.taken = a.gift = null; a.inring = false; if (!a.tied && !a.outside && !a.leaving && !a.hidden && a.kind !== 'parent') { if (a.kind === 'kid' && F.step === 'home') { a.ring = null; a.hold = undefined; a.floor = false; a.gait = undefined; } release(a); setJob(a, null); } else if (a.kind === 'parent' && a.say === 'stay' && a.wait?.t !== undefined) a.wait.t = rand(0, .4); } }
  function start(min, hush) { F = fresh(); F.round = 0; let s = secs(min), i = 0; while (i < STEPS.length && s >= STEPS[i][1]) s -= STEPS[i++][1]; F.si = i; F.step = STEPS[i]?.[0] || 'home'; F.t = s; dress(); if (i) { need(); if (F.step === 'parade') order(); } if (!hush) emit('feast', { step: F.step }); if (F.step === 'show' && season() === 'spring' && s > WHIRL) hide(); return F.step; }
  // dt seconds further; gives the minutes that the clock moves, and says when it is time to go home
  function tick(dt) { need(); if (F.step === 'home') return dt * .8; F.t += dt; spin(dt); if (F.t >= STEPS[F.si][1]) enterStep(F.si + 1); return dt * RATE; }
  // where a parent leaves the bicycle on this day: near the street, out of the way
  function rack(a) { need(); const l = F.P.racks; for (const p of a.left ? l : [...l].reverse()) if (!agents.some(o => o !== a && (o.bike && Math.hypot(o.bike.x - p.x, o.bike.z - p.z) < 1 || o.wait?.goal?.rack === p))) return { ...cellOf(p), rot: a.left ? PI / 2 : -PI / 2, rack: p }; return null; }
  return { rack, start, tick, job, dress, undress, stop() { F = null; undress(); }, get on() { return !!F; }, get step() { return F?.step || null; }, get eggs() { return F?.step === 'show' ? F.eggs : []; }, get plan() { return F?.P; }, get state() { return F; } };
}
