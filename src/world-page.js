// Show page: a sample school built through logic.js. In the page: show('full', view), then look.
import * as L from './logic.js'; import { createWorld } from './world.js'; import { createSim } from './sim.js'; import '@fontsource/nunito/900.css';
document.head.append(Object.assign(document.createElement('style'), { textContent: 'html,body{margin:0;height:100%;overflow:hidden}#view{width:100vw;height:100vh;display:block}' }));
const world = createWorld(document.getElementById('view'));
const must = r => { if (r && r.ok === false) console.log('refused:', r.msg, JSON.stringify(r)); return r; };
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; must(L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } };
const room = (t, f, x, z, w, h, g) => { const id = must(L.addRoom(t, f, x, z, w, h)).id, r = L.s.rooms.find(q => q.id === id); if (!r) return; if (t !== 'stairs') must(L.furnish(r)); if (g) L.openClass(r, g); };
const stage = {
  bare() {},
  floor() { must(L.addFloor(0, 9, 5, 22, 13)); },
  half() { stage.floor(); for (let i = 0; i < 2; i++) { const e = L.missingWalls(0)[0]; L.addWall(0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } },
  walls() { stage.floor(); walls(0); must(L.addDoor(21.5, 18)); },
  full() {
    stage.walls(); room('class', 0, 9, 5, 5, 5, 1); room('class', 0, 14, 5, 5, 5, 1); room('canteen', 0, 19, 5, 6, 5); room('dish', 0, 25, 5, 2, 3); room('wc', 0, 9, 14, 3, 3); room('gym', 0, 13, 12, 6, 6); room('stairs', 0, 28, 5); room('staff', 0, 25, 14, 4, 4);
    for (const a of [['swing', 33, 3], ['slide', 38, 3], ['carousel', 33, 7], ['sandbox', 38, 7], ['busstop', 2, 0], ['truck', 8, 0], ['cars', 26, 0], ['fountain', 3, 14], ['seat', 34, 12], ['obin', 36, 12], ['tree', 2, 4], ['tree', 4, 7], ['tree', 33, 14], ['flowers', 19, 19], ['flowers', 23, 19]]) must(L.addOut(...a)); for (let z = 18; z < 30; z++) must(L.addOut('path', 21, z));
  },
  three() {
    stage.full(); L.openFloor(1); must(L.addFloor(1, 9, 5, 22, 13)); walls(1); room('class', 1, 9, 5, 5, 5, 5); room('music', 1, 14, 5, 5, 5); room('work', 1, 20, 5, 6, 5); room('class', 1, 9, 12, 6, 6, 6); room('kitchen', 1, 17, 13, 4, 4);
    L.openFloor(2); must(L.addFloor(2, 17, 5, 14, 9)); walls(2); room('class', 2, 18, 5, 5, 5, 9);
  },
  five() { must(L.addFloor(0, 12, 6, 16, 14)); walls(0); must(L.addDoor(20.5, 20)); room('stairs', 0, 26, 6); for (let f = 0; f < 5; f++) { if (f) { L.openFloor(f); must(L.addFloor(f, 12, 6, 16, 14)); walls(f); } room('class', f, 12, 6, 5, 5, f + 1); room('class', f, 17, 6, 5, 5, f + 1); room('wc', f, 12, 17, 2, 3); room('canteen', f, 15, 14, 4, 6); } },
  extra() { stage.full(); for (const [k, x, z] of [['rink', 1, 18], ['climb', 33, 14], ['pond', 28, 20], ['moose', 25, 20]]) must(L.addOut(k, x, z)); },
};
window.L = L; window.world = world; 
window.show = (name, view = 0) => { L.load(L.newState({ all: true })); L.s.money = 1e6; stage[name](); world.setView(view); window.sim?.sync(); };
const sim = window.sim = createSim();
// The school at a given minute of the day: live(570) is the first lesson
window.live = min => { for (const [i, t] of ['math', 'read', 'nature', 'art', 'eng', 'music', 'sport', 'work'].entries()) if (i < 6 + L.s.classes.length) { L.s.cands[0].subj = t; L.hire(L.s.cands[0].id); } for (const w of ['cook', 'washer', 'cleaner']) L.hireWorker(w); L.s.classes.forEach(L.autoPlan); sim.sync(); sim.startDay(); sim.clock.speed = 1; for (let i = 0; i < 60000 && sim.clock.min < min; i++) sim.step(.05); };
sim.on('fx', e => world.fx(e.icon, e.x, e.y, e.z, e.f));
window.run = true; show('full'); let t0 = performance.now(), times = window.times = []; requestAnimationFrame(function go(t) { const a = performance.now(), dt = Math.min(.1, (t - t0) / 1000); if (sim.clock.on && run) sim.step(dt); world.render(dt, sim); t0 = t; times.push(performance.now() - a); requestAnimationFrame(go); });
