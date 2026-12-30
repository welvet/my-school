// Show page of the living day. In the page: go(minute, view, x, z, zoom) runs the day up to that minute and looks there.
import * as L from './logic.js'; import { createWorld } from './world.js'; import { createSim } from './sim.js';
document.head.append(Object.assign(document.createElement('style'), { textContent: 'html,body{margin:0;height:100%;overflow:hidden}#view{width:100vw;height:100vh;display:block}' }));
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } };
const must = r => { if (r?.ok === false) console.log('refused', r.msg); return r; };
const room = (t, f, x, z, w, h, g) => { const p = must(L.addRoom(t, f, x, z, w, h)), r = L.s.rooms.find(q => q.id === p.id); if (!r) return; if (t !== 'stairs') L.furnish(r); if (g) L.openClass(r, g); };
L.load(L.newState({ all: true, litter: 'lots' })); L.s.money = 1e6;
must(L.addFloor(0, 6, 3, 24, 14)); walls(0); must(L.addDoor(17.5, 17)); must(L.addRoom('stairs', 0, 28, 3));
room('canteen', 0, 20, 10, 8, 7); room('dish', 0, 22, 3, 3, 4); room('wc', 0, 25, 3, 3, 3); room('class', 0, 6, 3, 5, 6, 1); room('class', 0, 11, 3, 5, 6, 2); room('class', 0, 16, 3, 5, 6, 1); room('class', 0, 11, 11, 5, 6, 3); room('staff', 0, 6, 12, 4, 4);
L.openFloor(1); must(L.addFloor(1, 6, 3, 24, 14)); walls(1); room('gym', 1, 21, 3, 6, 6); room('music', 1, 11, 11, 5, 6); room('work', 1, 22, 11, 6, 6); room('class', 1, 6, 3, 5, 6, 5); room('class', 1, 11, 3, 5, 6, 6); room('class', 1, 16, 3, 5, 6, 9);
for (const a of [['swing', 32, 2], ['slide', 36, 2], ['carousel', 32, 6], ['sandbox', 36, 6], ['stadium', 31, 10], ['seat', 14, 20], ['obin', 20, 20], ['busstop', 5, 0], ['truck', 14, 0], ['cars', 24, 0], ['tree', 3, 8], ['tree', 28, 21]]) must(L.addOut(...a)); for (let z = 17; z < 30; z++) L.addOut('path', 17, z);
['washer', 'cleaner'].forEach(L.hireWorker); for (const subj of ['math', 'read', 'art', 'music', 'sport', 'work', 'eng', 'nature']) { L.s.cands[0].subj = subj; L.hire(L.s.cands[0].id); }
L.s.classes.forEach(L.autoPlan);
const world = window.world = createWorld(document.getElementById('view')), sim = window.sim = createSim(); window.L = L; world.resize?.();
sim.on('fx', e => world.fx(e.icon, e.x, e.y, e.z, e.f)); let live = true;
const frame = dt => { sim.step(dt); world.render(dt, sim); };
window.plan = (i, list) => L.s.classes.forEach((c, k) => { const w = list[k % list.length]; if (w.length > 4 || !['play', 'lunch', 'free'].includes(w)) { const t = L.s.teachers.find(t => t.subj === w); if (t) L.s.classes.forEach(o => { if (o.plan[i]?.t === t.id) o.plan[i] = null; }); c.plan[i] = t ? { k: 'lesson', t: t.id } : null; } else c.plan[i] = { k: w }; });
window.go = (min, view, x, z, zoom) => { live = false; if (!sim.clock.on) sim.startDay(); while (sim.clock.on && sim.clock.min < min) sim.step(1 / 20); world.setView(view); if (x != null) world.focus(x, z); if (zoom) world.zoom(zoom); for (let i = 0; i < 70; i++) frame(1 / 30); };
window.run = s => { for (let i = 0; i < s * 30; i++) frame(1 / 30); };
let t0 = performance.now(); requestAnimationFrame(function loop(t) { if (live) frame(Math.min(.1, (t - t0) / 1000)); t0 = t; requestAnimationFrame(loop); });
