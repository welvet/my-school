// The lock for a grown-up, inside the menu: a multiplication, then coins for the purse. No page needed: tested in test/lock.test.js.
// The sum is worked out only when an answer is given, so it stands nowhere.
import * as L from '../logic.js';
const MAX = 7; // digits that can be typed
let two = [12, 13], step = '', text = '';
const factor = rnd => { const n = 12 + Math.floor(rnd() * 28); return n % 10 ? n : factor(rnd); }; // 12 to 39, no multiple of 10
export const lock = () => ({ step, text, ask: step === 'sum' ? two.join(' × ') : '' });
export function newLock(rnd = Math.random) { const was = two.join(); do two = [factor(rnd), factor(rnd)]; while (two.join() === was); step = 'sum'; text = ''; }
export const shutLock = () => { step = text = ''; };
export const typeIn = d => { if (text.length < MAX) text = String(+(text + d)); };
export const wipe = () => { text = text.slice(0, -1); };
// to 'coins': the answer was right; 'menu': back there, n: so many coins came; '': nothing typed yet, or no such amount.
export function enter() {
  const n = +text; if (!text || step === 'coins' && !(n >= 1 && n <= 1e6)) return { to: '' };
  if (step === 'sum' && n === two[0] * two[1]) { step = 'coins'; text = ''; return { to: 'coins' }; }
  const add = step === 'coins'; shutLock(); return { to: 'menu', n: add ? L.addMoney(n) : 0 };
}
