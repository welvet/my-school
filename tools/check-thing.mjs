// node tools/check-thing.mjs           checks every thing
// node tools/check-thing.mjs globe     checks one. Says what is wrong and how to mend it
import { pathToFileURL, fileURLToPath } from 'node:url'; import { existsSync } from 'node:fs'; import { keys, writeIndex } from './things.mjs';
import * as THREE from 'three'; import { thingKit, assemble, Kit } from '../src/art/kit.js'; import { ANIMS } from '../src/art/people.js'; import { ROOMS } from '../src/data.js';
const KNOWN = 'name cost place size rooms back max solid unlock model parts move use hole through outer text'.split(' '), only = process.argv[2], dir = fileURLToPath(new URL('../src/things/', import.meta.url));
const OLD = new Set('desk tdesk board shelf plant bin toilet sink table counter stove fridge sofa hoop mat piano chair bench tree seat flowers swing slide sandbox carousel stadium busstop truck cars rink climb pond moose path bus car floor wall erase'.split(' '));
export async function check(key) {
  const bad = [], hint = [], say = (ok, text) => { if (!ok) bad.push(text); return ok; }, num = v => typeof v === 'number' && isFinite(v);
  if (!say(existsSync(dir + key + '.js'), `there is no file src/things/${key}.js`)) return { bad, hint };
  let T; try { T = (await import(pathToFileURL(dir + key + '.js'))).default; } catch (e) { bad.push(`the file cannot be read: ${e.message}`); return { bad, hint }; }
  if (!say(T && typeof T === 'object', 'the file must say: export default { ... }')) return { bad, hint };
  for (const f of Object.keys(T)) say(KNOWN.includes(f), `"${f}" means nothing here. Known: ${KNOWN.join(' ')}`);
  say(!OLD.has(key), `the game already has a "${key}": choose another file name`);
  say(typeof T.name === 'string' && T.name.length > 1, 'name: a short Russian word'); if (T.name?.length > 14) hint.push('the name is long for a button, at most 14 letters is good'); if (/[a-z]/i.test(T.name || '')) hint.push('the name should be Russian');
  say(num(T.cost) && T.cost >= 0, 'cost: a number, 0 is free');
  if (!say(['floor', 'wall', 'yard'].includes(T.place), "place: 'floor', 'wall' or 'yard'")) return { bad, hint };
  const wall = T.place === 'wall', n = wall ? 1 : 2; if (!say(Array.isArray(T.size) && T.size.length === n && T.size.every(v => Number.isInteger(v) && v > 0), wall ? 'size: [width] in whole wall pieces, for example [1]' : 'size: [width, depth] in whole cells, for example [2, 1]')) return { bad, hint };
  if (T.rooms) { say(Array.isArray(T.rooms) && T.rooms.length, "rooms: a list, for example ['class']; leave it out for every room"); for (const r of T.rooms) say(ROOMS[r] || r === 'corridor' || r === 'rektor', `there is no room "${r}". Rooms: ${Object.keys(ROOMS).join(' ')}`); if (T.place === 'yard') hint.push('rooms means nothing in the yard'); }
  if (T.back && T.place !== 'floor') hint.push('back is only for things on the floor'); if (T.through) say(T.hole && [T.hole.w, T.hole.y0, T.hole.y1].every(num), 'through needs hole: { w, y0, y1 }');
  const build = (what, fn) => { try { const g = assemble([fn(thingKit())], 0); const p = g.attributes.position.array; for (let i = 0; i < p.length; i++) if (!isFinite(p[i])) throw new Error('a measure is missing or not a number'); return g; } catch (e) { const m = /mergeGeometries|attributes|undefined \(reading 'length'\)/.test(e.message) ? 'nothing was built: model must return a list of bricks (forgot return or the brackets?)' : e.message; bad.push(`${what}: ${m}`); return null; } };
  const warn = console.warn; console.warn = (...a) => { if (/Unknown color|color/i.test(a[0])) bad.push(`unknown colour: ${a.slice(1).join(' ') || a[0]}. Use '#d63a2e' or one of k.C`); };
  if (!say(typeof T.model === 'function', 'model: k => [ bricks ]')) { console.warn = warn; return { bad, hint }; }
  const add = Kit.prototype.add; Kit.prototype.add = function (g, c, ...rest) { if (typeof c !== 'string') bad.push(`a brick has no colour (got ${c}). Colours: ${Object.keys(thingKit().C).join(' ')}`); return add.call(this, g, typeof c === 'string' ? c : '#f0f', ...rest); };
  const g = build('model', T.model), box = g?.boundingBox?.clone(); let tris = g ? g.attributes.position.count / 3 : 0;
  let P = {}; if (T.parts) try { P = Object.fromEntries(Object.entries(T.parts(thingKit())).map(([n, p]) => [n, Array.isArray(p) ? { model: p } : p])); for (const [name, p] of Object.entries(P)) { if (p.at) say(p.at.length === 3 && p.at.every(num), `parts.${name}.at: three numbers`); const q = build(`parts.${name}`, () => p.model); if (q) { tris += q.attributes.position.count / 3; box?.union(q.boundingBox.clone().translate(new THREE.Vector3(...p.at || [0, 0, 0]))); } } } catch (e) { bad.push('parts: ' + e.message); }
  Kit.prototype.add = add; console.warn = warn;
  if (T.parts && !T.move) hint.push('parts without move: they stand still, so put them into model'); if (T.move) { say(T.parts, 'move needs parts: only parts can move'); for (const busy of [false, true]) for (const t of [0, .7, 13.3]) try { for (const [name, m] of Object.entries(T.move(t, busy) || {})) { say(P[name], `move speaks of "${name}", parts has: ${Object.keys(P).join(' ')}`); for (const [k, v] of Object.entries(m)) say('x y z rx ry rz s'.split(' ').includes(k) && num(v), `move.${name}.${k}: only x y z rx ry rz s, and only numbers`); } } catch (e) { bad.push('move: ' + e.message); } }
  if (box) { const W = T.size[0] / 2 + .12, D = wall ? 0 : T.size[1] / 2 + .12, f = v => v.toFixed(2);
    say(box.min.x > -W && box.max.x < W, `wider than its place: x goes from ${f(box.min.x)} to ${f(box.max.x)}, allowed is ${f(-W)} to ${f(W)}. Make it smaller or size bigger`);
    if (wall) { if (!T.through) say(box.min.z > -.03 && box.max.z < .5, `on the wall z goes from 0 (the wall) to about .4 (into the room), here ${f(box.min.z)} to ${f(box.max.z)}`); say(box.max.y < 1.8, `higher than the wall: ${f(box.max.y)}, allowed is 1.8`); }
    else { say(box.min.z > -D && box.max.z < D, `deeper than its place: z goes from ${f(box.min.z)} to ${f(box.max.z)}, allowed is ${f(-D)} to ${f(D)}`); say(Math.abs(box.min.y) < .08, box.min.y > 0 ? `it floats ${f(box.min.y)} above the ground` : `it sinks ${f(-box.min.y)} into the ground`); }
    if (box.max.y - box.min.y < .1 && wall === false) hint.push('very flat: hard to see from above'); }
  if (tris > 2500) hint.push(`${Math.round(tris)} triangles is a lot, under 2500 is good: use slab for small bricks, { seg: 6 } or { rough: 1 } for small balls`);
  if (T.use) { const u = T.use; if (say(Array.isArray(u.spots) && u.spots.length, 'use.spots: a list of places to stand')) for (const [i, q] of u.spots.entries()) { say(num(q.x) && num(q.z), `spot ${i}: x and z are numbers from the middle of the thing`); say(ANIMS.includes(q.anim || 'idle'), `spot ${i}: there is no movement "${q.anim}". There are: ${ANIMS.join(' ')}`); if (T.solid && !q.seat && Math.abs(q.x) < T.size[0] / 2 && Math.abs(q.z) < T.size[1] / 2 && box && box.max.y > .4 && !q.y) hint.push(`spot ${i} is inside the cells of a solid thing: children may not get there`); if (wall) say(q.z > .15, `spot ${i} is inside the wall, z must be about .45`); } say(num(u.seconds) && u.seconds > 0, 'use.seconds: how long, for example 6'); for (const w of u.say || []) if (w.split(' ').length > 4) hint.push(`"${w}" is long: at most 4 words`); }
  return { bad: [...new Set(bad)], hint: [...new Set(hint)], tris };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let wrong = 0; for (const k of only ? [only] : keys()) { const { bad, hint, tris } = await check(k); if (bad.length) wrong++; console.log(`${bad.length ? 'WRONG' : 'good '}  ${k}${tris ? ` (${Math.round(tris)} triangles)` : ''}`); for (const b of bad) console.log('   - ' + b); for (const h of hint) console.log('   (perhaps: ' + h + ')'); }
  if (!wrong) { writeIndex(); console.log(only ? `look at it:  node tools/shot.mjs thing-page shots/${only}.png --js "show('${only}')"` : 'all good'); } process.exitCode = wrong ? 1 : 0;
}
