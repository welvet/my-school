// The town around the school: nothing solid stands on a road, path, rail or in a house, and nobody walks or drives through anything.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
globalThis.document ||= { createElement: () => ({ getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }) }) };
import { covered, cells, near, audit } from './town.js'; import * as L from '../src/logic.js'; import { stream, inStream, SIDE } from '../src/world/street.js';
const { createPlace } = await import('../src/world/place.js'), { createSurprises } = await import('../src/world/surprises.js'), { SURPRISES } = await import('../src/surprises/index.js');
L.load(L.newState({ all: true })); const place = createPlace(new THREE.Scene()), { town } = place, map = covered(town.solids);
// they stand there on purpose: stones in the water, the lamps of the far pavement
const meant = l => /^stream: rock/.test(l) || /^far pavement: lamp/.test(l);

test('no house, hedge, tree, lamp or car stands on a road, path, rail or in another', () => { assert.ok(town.solids.length > 600 && town.ways.length > 25); assert.deepEqual(audit(place).filter(l => !meant(l)), []); });
test('half a metre between a path and any wall, porch or step', () => {
  for (const w of town.ways) { if (w.kind === 'drive') continue; const [end, z] = w.pts.at(-1), hit = new Set(); for (const [x, y] of cells(w, .5)) { const h = map.get(Math.round(x / .1) * 10000 + Math.round(y / .1)); if (h && /villa|flats|tennis|shop|row|bakery|kiosk|crane|church/.test(h) && Math.hypot(x - end, y - z) > 1.4) hit.add(h); } assert.deepEqual([...hit], [], JSON.stringify(w.pts)); } // a path may end at a door; the square lies before the station
});
test('the walker, the dog and the bicycle stay on their way and touch nothing', () => {
  const cycle = town.ways.filter(w => w.kind === 'cycle'), on = (x, z) => Math.abs(x - stream(z)) < 1.9 || cycle.some(w => x > w.pts[0][0] && x < w.pts[1][0] && Math.abs(z - w.pts[0][1] - (w.pts[1][1] - w.pts[0][1]) * (x - w.pts[0][0]) / (w.pts[1][0] - w.pts[0][0])) < w.w / 2 - .2);
  for (let t = 0; t < 400; t += .2) { const l = place.ahead(t), folk = place.folk(t), rider = folk.find(a => a.id === 'town:rider'), walker = folk.find(a => a.id === 'town:walker'); assert.ok(Math.hypot(rider.x - l[2].x, rider.z - l[2].z) + Math.hypot(walker.x - l[0].x, walker.z - l[0].z) < 1e-9);
    assert.ok(on(rider.x, rider.z), `the bicycle leaves the path at ${rider.x.toFixed(1)}`); for (const q of [-.6, 0, .6]) assert.deepEqual([...near(map, rider.x + q, rider.z, .3)], []);
    for (const { x, z } of l.slice(0, 2)) { assert.ok(z > 37.6 && z < 39.1); assert.deepEqual([...near(map, x, z, .25)], [], `at ${x.toFixed(1)}`); } }
});
test('the people of the shops, the station and the gardens stand in nothing but their own place', () => {
  for (let t = 0; t < 30; t += .5) for (const a of place.folk(t)) for (const h of near(map, a.x, a.z, .2)) assert.ok(/tennis|shop|bakery|kiosk|station|crane/.test(h), `${a.id} in ${h}`);
});
test('a surprise that walks the town touches nothing, and does not come when a neighbour is on its way', () => {
  const fun = createSurprises(new THREE.Scene(), { auto: false }), sim = { agents: [], vehicles: [], clock: { on: false, slot: 1, min: 600 }, fun: { halt: null } }, view = z => ({ cam: { x: 22, z, d: 44, aspect: 16 / 9 }, view: 'out', top: 3 }); let some = 0;
  for (const z of [6, 34]) for (const key in SURPRISES) { const D = SURPRISES[key]; if (!D.large) continue;
    for (let i = 0; i < 6; i++) { let ahead = () => []; fun.clear(); fun.update(.01, sim, { ...view(z), ahead: t => ahead(t) }); if (!fun.show(key)) continue; const { plan } = fun.running.at(-1);
      for (let t = 0; t < 60; t += .3) { const b = D.move(t, plan, 99); if (!b) break; const out = [b].flat().filter(b => !b.fly && !b.quiet && b.s !== 0 && (b.y || 0) < 1.5 && (b.z < -.6 || b.z > 30)); for (const o of out) { some++; const hit = [...near(map, o.x, o.z, .35)]; assert.deepEqual(hit.filter(h => !/^lamp/.test(h)), [], key); }
        if (out.length && i === 0) { const o = out[0]; ahead = s => s >= t - .01 ? [{ x: o.x, z: o.z }] : []; fun.update(.01, sim, { ...view(z), ahead: s => ahead(s) }); assert.ok(fun.meets(D, plan), key + ' walks into a neighbour'); break; } } } }
  assert.ok(some > 100, 'some walk through the town');
});
test('the crossing signs: clear of the kerb, the walkers and the queue, and they give way to what the player builds', () => {
  const signs = town.solids.filter(o => o.key === 'sign'), GZ = L.GZ; assert.deepEqual(signs.map(o => [o.x, o.z]), [[19.7, 29.7], [24.9, 29.7]]);
  for (const o of signs) assert.ok(31.9 - .75 - o.z > 1 && GZ + .4 - .3 - o.z > .3 && o.z - (GZ - .85) > .5); // a car at the kerb, feet on the pavement, the children who wait (gate.js)
  for (const t of ['busstop', 'truck', 'cars']) { const w = L.dims(t, 0)[0], d = L.dims(t, 0)[1]; for (let x = 12; x < 28; x++) { L.load(L.newState({ all: true })); L.s.money = 1e6; assert.ok(L.addOut(t, x, GZ - d).ok, `${t} at ${x}`); place.refresh(); for (const o of signs) assert.ok(o.gone || o.x < x - .6 || o.x > x + w + .6, `${t} at ${x}, sign at ${o.x}`); } }
  L.load(L.newState({ all: true })); place.refresh(); assert.deepEqual(signs.map(o => [o.x, !!o.gone]), [[19.7, false], [24.9, false]]);
});
test('the stream is crossed only by bridges', () => { for (const w of town.ways) for (const [x, z] of cells(w)) if (inStream(z) && w.kind !== 'cycle') assert.ok(Math.abs(x - stream(z)) > 1.2, `${w.pts[0]} at ${x},${z}`); assert.ok(SIDE.x0 > 46); });
