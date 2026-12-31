// Decides when a surprise comes and which one. Pure numbers: no three, no school. Rules: wiki/add-a-surprise.md.
export const EVERY = { first: [12, 35], small: [42, 78], firstLarge: [100, 190], large: [230, 330] }; // seconds the child can see, from one start to the next. A game day is about 250
export function createDirector({ list, rnd = Math.random, calm = false }) { // list: { key: { large, often } }. calm: the child's computer asks for less motion
  const slow = calm ? 2.5 : 1, between = ([a, b], k = slow) => (a + rnd() * (b - a)) * k, seen = {}; const recent = []; let wait = [between(EVERY.first, 1), between(EVERY.firstLarge, calm ? 1.4 : 1)];
  // running: keys that are on stage now · start(key): tries to begin, false when there is no place for it just now
  return { wait, step(dt, running, start) {
    let began = null;
    for (const i of [1, 0]) { // 1: the large ones, 0: the small ones
      const large = !!i; if ((wait[i] -= dt) > 0 || began) continue;
      if (running.length > 1 || large && running.some(k => list[k].large)) { wait[i] = 4; continue; }
      const least = Math.min(...Object.keys(list).filter(k => !!list[k].large === large).map(k => seen[k] || 0));
      const l = Object.keys(list).filter(k => !!list[k].large === large && !recent.slice(large ? -3 : -5).includes(k) && !running.includes(k)).map(k => [k, Math.log(rnd() || 1e-9) / ((list[k].often || 1) / (1 + 4 * ((seen[k] || 0) - least)))]).sort((a, b) => b[1] - a[1]); // a draw with weights: what was seen often comes late
      for (const [k] of l) if (start(k)) { began = k; recent.push(k); seen[k] = (seen[k] || 0) + 1; break; }
      wait[i] = began ? between(large ? EVERY.large : EVERY.small) : 5; if (began && large) wait[0] = Math.max(wait[0], 15); // the large one has the stage to itself for a moment
    } return began;
  } };
}
