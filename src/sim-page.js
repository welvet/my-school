// Show page of the living day. In the page: go(minute, view, x, z, zoom) runs the day up to that minute and looks there.
import * as L from './logic.js'; import { createWorld } from './world.js'; import { createSim } from './sim.js'; import { giveWindows, furnish, autoPlan, staff, helper } from '../test/helpers.js'; import { THINGS } from './things/index.js';
document.head.append(Object.assign(document.createElement('style'), { textContent: 'html,body{margin:0;height:100%;overflow:hidden}#view{width:100vw;height:100vh;display:block}' }));
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } };
const must = r => { if (r?.ok === false) console.log('refused', r.msg); return r; };
const door = r => { for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) for (const k in r.cells) { const [a, b] = k.split(',').map(Number); if (!L.linked(r) && !L.inRoom(r, a + dx, b + dz) && L.isFloor(r.f, a + dx, b + dz) && !L.roomAt(r.f, a + dx, b + dz)) L.addWallThing('door', r.f, a + .5 + dx * .35, b + .5 + dz * .35); } };
const room = (t, f, x, z, w, h, g) => { const p = must(L.addRoom(t, f, x, z, w, h)), r = L.s.rooms.find(q => q.id === p.id); if (!r) return; if (t !== 'stairs') { door(r); furnish(r); giveWindows(r, 4); } if (g !== undefined) L.openClass(r, g); };
L.load(L.newState({ all: true, litter: 'lots' })); L.s.money = 1e6;
must(L.addFloor(0, 6, 3, 24, 14)); walls(0); must(L.addDoor(17.5, 17)); must(L.addRoom('stairs', 0, 28, 3));
room('canteen', 0, 20, 10, 8, 7); room('dish', 0, 22, 3, 3, 4); room('wc', 0, 25, 3, 3, 3); room('class', 0, 6, 3, 5, 6, 1); room('class', 0, 11, 3, 5, 6, 2); room('fklass', 0, 16, 3, 5, 6, 0); room('class', 0, 11, 11, 5, 6, 3); room('staff', 0, 6, 12, 4, 4);
L.openFloor(1); must(L.addFloor(1, 6, 3, 24, 14)); walls(1); room('gym', 1, 21, 3, 6, 6); room('music', 1, 11, 11, 5, 6); room('work', 1, 22, 11, 6, 6); room('class', 1, 6, 3, 5, 6, 5); room('class', 1, 11, 3, 5, 6, 6); room('class', 1, 16, 3, 5, 6, 9);
for (const a of [['swing', 32, 2], ['slide', 36, 2], ['carousel', 32, 6], ['sandbox', 36, 6], ['stadium', 31, 10], ['seat', 14, 20], ['obin', 20, 20], ['busstop', 5, 28], ['truck', 14, 26], ['cars', 24, 26], ['tree', 3, 8], ['tree', 28, 21]]) must(L.addOut(...a)); for (let z = 17; z < 30; z++) L.addOut('path', 17, z);
['washer', 'cleaner', 'rektor'].forEach(helper); staff(12); ['math', 'read', 'art', 'music', 'sport', 'work', 'eng', 'nature'].forEach((subj, i) => { L.s.teachers[i].subj = subj; });
L.s.classes.forEach(autoPlan);
// one of each thing, somewhere it fits
window.things = () => { let n = 0; for (const k in THINGS) { const T = THINGS[k]; if (T.through) continue; n++; let r; for (let i = 0; i < 700 && !r?.ok; i++) { const X = (i * 7 + n * 5) % 43, Z = (i * 3 + n * 2) % 28; r = T.place === 'yard' ? L.addOut(k, X, Z, 0) : T.place === 'wall' ? L.addWallThing(k, 0, X + .5, Z + .1) : L.addItem(k, 0, X, Z); } if (!r?.ok) console.log('no place', k, r?.msg); } };
const world = window.world = createWorld(document.getElementById('view')), sim = window.sim = createSim(); window.L = L; world.resize?.();
sim.on('fx', e => world.fx(e.icon, e.x, e.y, e.z, e.f)); let live = true;
const frame = dt => { sim.step(dt); world.render(dt, sim); };
window.plan = (i, list) => L.s.classes.forEach((c, k) => { const w = list[k % list.length]; if (!['play', 'lunch', 'free'].includes(w)) { const t = L.s.teachers.find(t => t.subj === w); if (t) L.s.classes.forEach(o => { if (o.plan[i]?.t === t.id) o.plan[i] = null; }); c.plan[i] = t ? { k: 'lesson', t: t.id } : null; } else c.plan[i] = { k: w }; });
window.go = (min, view, x, z, zoom) => { live = false; if (!sim.clock.on) sim.startDay(); while (sim.clock.on && sim.clock.min < min) sim.step(1 / 20); world.setView(view); if (x != null) world.focus(x, z); if (zoom) world.zoom(zoom); for (let i = 0; i < 70; i++) frame(1 / 30); };
window.run = s => { for (let i = 0; i < s * 30; i++) frame(1 / 30); };
let t0 = performance.now(); requestAnimationFrame(function loop(t) { if (live) frame(Math.min(.1, (t - t0) / 1000)); t0 = t; requestAnimationFrame(loop); });
