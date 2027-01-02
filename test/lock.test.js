import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import * as L from '../src/logic.js'; import { lock, newLock, shutLock, typeIn, wipe, enter } from '../src/ui/lock.js';
const write = t => { for (const d of String(t)) typeIn(d); }, answer = () => lock().ask.split(' × ').reduce((a, b) => a * b, 1);
test('the sum: two numbers from 12 to 39, no multiple of 10, another one each time', () => {
  let was = ''; for (let i = 0; i < 3000; i++) { newLock(); const q = lock().ask, l = q.split(' × ').map(Number); assert.equal(l.length, 2); for (const n of l) assert.ok(n >= 12 && n <= 39 && n % 10, q); assert.notEqual(q, was); was = q; assert.ok(!JSON.stringify(lock()).includes(answer()), 'the answer stands nowhere'); }
});
test('wrong: back to the menu without coins; right: the amount, then the lock is shut again', () => {
  L.load(L.newState()); newLock(); assert.deepEqual(enter(), { to: '' }); write(answer() + 1); assert.deepEqual(enter(), { to: 'menu', n: 0 }); assert.equal(lock().step, ''); assert.equal(L.s.money, 5000);
  newLock(); write(answer()); typeIn(7); wipe(); assert.equal(enter().to, 'coins'); assert.equal(lock().ask, ''); assert.equal(enter().to, ''); write(0); assert.equal(enter().to, '', 'no coins is no amount'); wipe(); write(1000001); assert.equal(enter().to, ''); for (let i = 0; i < 9; i++) wipe();
  write(2500); assert.deepEqual(enter(), { to: 'menu', n: 2500 }); assert.equal(L.s.money, 7500); assert.equal(lock().step, ''); newLock(); assert.equal(lock().step, 'sum'); shutLock(); assert.equal(lock().step, '');
});
test('nothing outside the menu leads to the lock', () => {
  const t = ['hud.js', 'next.js', 'year.js', 'kids.js', 'tools.js'].map(f => readFileSync(new URL('../src/ui/' + f, import.meta.url), 'utf8')).join(''), p = readFileSync(new URL('../src/ui/panels.js', import.meta.url), 'utf8'); assert.ok(!/do="lock|'lock'/.test(t)); assert.equal(p.split('data-do="lock"').length, 2);
});
