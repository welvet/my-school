import test from 'node:test'; import assert from 'node:assert/strict'; import * as L from '../src/logic.js'; import { height } from '../src/ground.js';
test('the ground: gentle inside the fence, level where something is built, level streets', () => {
  L.load(L.newState({ all: true })); let hi = 0, jump = 0;
  for (let x = 0; x <= L.GX; x += .5) for (let z = 0; z <= L.GZ; z += .5) { const h = height(x, z); assert.ok(h >= 0 && h < .4); hi = Math.max(hi, h); jump = Math.max(jump, Math.abs(h - height(x + .5, z)), Math.abs(h - height(x, z + .5))); }
  assert.ok(hi > .3, 'there are rises'); assert.ok(jump < .14, 'no steps, also at the fence: ' + jump);
  assert.ok(L.addFloor(0, 9, 5, 22, 13).ok); for (let x = 9; x <= 31; x++) for (let z = 5; z <= 18; z++) assert.equal(height(x, z), 0);
  assert.ok(L.addOut('sandbox', 36, 10).ok); assert.equal(height(37.5, 11.5), 0);
  for (let x = -50; x < 95; x += 3) for (const z of [30.5, 33.3, 35.7, 38, -17.9]) if (Math.abs(x + 5) > 4) assert.ok(Math.abs(height(x, z)) < .01, x + ',' + z);
});
