// Show page: a sample school built through logic.js. In the page: show('full', view), then look.
import * as L from './logic.js'; import { createWorld } from './world.js'; import { furnish, autoPlan, staff } from '../test/helpers.js'; import { THINGS } from './things/index.js'; import { createSim } from './sim.js'; import '@fontsource/nunito/900.css';
document.head.append(Object.assign(document.createElement('style'), { textContent: 'html,body{margin:0;height:100%;overflow:hidden}#view{width:100vw;height:100vh;display:block}' }));
const world = createWorld(document.getElementById('view'));
const must = r => { if (r && r.ok === false) console.log('refused:', r.msg, JSON.stringify(r)); return r; };
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; must(L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } };
const room = (t, f, x, z, w, h, g, door) => { const id = must(L.addRoom(t, f, x, z, w, h)).id, r = L.s.rooms.find(q => q.id === id); if (!r) return; if (t !== 'stairs') { way(r, door); must(furnish(r)); } if (g) L.openClass(r, g); return r; };
// a door to the corridor (or where asked: [px, pz]), and windows in every outer wall
const way = (r, at) => { if (at) return must(L.addWallThing('door', r.f, ...at)); for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const k in r.cells) { const [x, z] = k.split(',').map(Number); if (L.isFloor(r.f, x + dx, z + dz) && !L.roomAt(r.f, x + dx, z + dz) && L.addWallThing('door', r.f, x + .5 + dx * .4, z + .5 + dz * .4).ok) return; } };
const windows = f => { for (const e of L.perimeter(f)) if ((e.x + e.z) % 4 !== 3) { const p = L.wallThingPlan('window', f, e.x + .5 + e.dx * .4, e.z + .5 + e.dz * .4); if (p.ok && p.x === e.x && p.z === e.z && p.dx === e.dx) L.addWallThing('window', f, e.x + .5 + e.dx * .4, e.z + .5 + e.dz * .4); } };
const stage = {
  bare() {},
  floor() { must(L.addFloor(0, 9, 5, 22, 13)); },
  half() { stage.floor(); for (let i = 0; i < 2; i++) { const e = L.missingWalls(0)[0]; L.addWall(0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } },
  walls() { stage.floor(); walls(0); must(L.addDoor(21.5, 18)); },
  full() {
    stage.walls(); room('class', 0, 9, 5, 5, 5, 1); room('class', 0, 14, 5, 5, 5, 1); room('canteen', 0, 19, 5, 6, 5); room('dish', 0, 25, 5, 2, 3); room('wc', 0, 9, 14, 3, 3); room('gym', 0, 13, 12, 6, 6); room('stairs', 0, 28, 5); room('staff', 0, 25, 14, 4, 4); windows(0);
    for (const a of [['swing', 33, 3], ['slide', 38, 3], ['carousel', 33, 7], ['sandbox', 38, 7], ['busstop', 2, 28], ['truck', 8, 26], ['cars', 26, 26], ['fountain', 3, 14], ['seat', 34, 12], ['obin', 36, 12], ['tree', 2, 4], ['tree', 4, 7], ['tree', 33, 14], ['flowers', 19, 19], ['flowers', 23, 19]]) must(L.addOut(...a)); for (let z = 18; z < 30; z++) must(L.addOut('path', 21, z));
  },
  three() {
    stage.full(); L.openFloor(1); must(L.addFloor(1, 9, 5, 22, 13)); walls(1); room('class', 1, 9, 5, 5, 5, 5); room('music', 1, 14, 5, 5, 5); room('work', 1, 20, 5, 6, 5); room('class', 1, 9, 12, 6, 6, 6); room('kitchen', 1, 17, 13, 4, 4); windows(1);
    L.openFloor(2); must(L.addFloor(2, 17, 5, 14, 9)); walls(2); room('class', 2, 18, 5, 5, 5, 9); windows(2);
  },
  five() { must(L.addFloor(0, 12, 6, 16, 14)); walls(0); must(L.addDoor(20.5, 20)); room('stairs', 0, 26, 6); for (let f = 0; f < 5; f++) { if (f) { L.openFloor(f); must(L.addFloor(f, 12, 6, 16, 14)); walls(f); } room('class', f, 12, 6, 5, 5, f + 1); room('class', f, 17, 6, 5, 5, f + 1); room('wc', f, 12, 17, 2, 3); room('canteen', f, 15, 14, 4, 6); windows(f); } },
  // every thing from src/things once, wherever it fits, in a school with ten classes
  things() {
    stage.five(); const miss = [];
    for (const [k, T] of Object.entries(THINGS)) { if (T.through) continue; let done = false;
      if (T.place === 'yard') for (let z = 1; z < 29 && !done; z++) for (let x = 1; x < 42 && !done; x++) if (!(x > 11 && x < 29 && z < 24)) done = L.addOut(k, x, z).ok;
      if (T.place === 'yard') { if (!done) miss.push(k); continue; }
      for (let f = 0; f < 5 && !done; f++) for (const c in L.s.floors[f].cells) { const [x, z] = c.split(',').map(Number); if (T.place === 'floor' ? L.addItem(k, f, x, z).ok : [[0, -1], [-1, 0], [1, 0], [0, 1]].some(([dx, dz]) => L.addWallThing(k, f, x + .5 + dx * .4, z + .5 + dz * .4).ok)) { done = true; break; } }
      if (!done) miss.push(k); }
    console.log('not placed:', miss.join(' ') || 'none');
  },
  // rooms of any shape, things turned every way, pictures on every wall
  shapes() {
    stage.walls(); room('class', 0, 9, 5, 5, 5, 1); must(L.addRoom('class', 0, 13, 5, 4, 3)); room('canteen', 0, 9, 13, 6, 5); must(L.addRoom('canteen', 0, 9, 11, 3, 3)); room('staff', 0, 25, 5, 6, 4); must(L.addRoom('staff', 0, 28, 8, 3, 5)); room('wc', 0, 25, 14, 3, 3);
    for (const [k, x, z] of [['worldmap', 20.5, 5.1], ['clock', 22.5, 5.1], ['hatshelf', 18, 5.1], ['poster', 14.1, 9.5], ['drawings', 23, 17.9], ['poster', 25.1, 16.5], ['poster', 30.9, 14.5], ['poster', 18.5, 17.9], ['drawings', 11, 9.9], ['clock', 13.5, 17.9]]) must(L.addWallThing(k, 0, x, z)); windows(0);
    for (const [k, x, z, r] of [['globe', 16, 6, 3], ['aquarium', 22, 9], ['pingpong', 18, 11, 1], ['foosball', 20, 13, 0], ['robot', 24, 11, 3]]) must(L.addItem(k, 0, x, z, r));
    for (const a of [['swing', 33, 3, 1], ['slide', 38, 3, 2], ['slide', 36, 9, 1], ['seat', 34, 15, 1], ['seat', 36, 15, 3], ['seat', 38, 15, 2], ['pond', 3, 12, 1], ['tree', 4, 7], ['tree', 6, 24], ['tree', 12, 22], ['balls', 40, 20], ['birdbath', 30, 21]]) must(L.addOut(...a)); for (let z = 18; z < 30; z++) must(L.addOut('path', 21, z)); for (let x = 22; x < 42; x++) must(L.addOut('path', x, 24));
  },
  // ten small houses: [x, z, w, h, where the entrance is, what is in it]
  village() {
    const H = [[14, 13, 8, 7, 18, 20, [['class', 14, 13, 5, 5, 1], ['wc', 19, 13, 3, 3]]], [2, 2, 6, 6, 5, 8, [['class', 2, 2, 5, 5, 2]]], [11, 2, 7, 6, 14, 8, [['canteen', 11, 2, 5, 5]]], [21, 1, 5, 8, 23, 9, [['class', 21, 1, 5, 5, 3]]], [29, 2, 3, 3, 30.5, 5, []], [35, 2, 7, 7, 38, 9, [['gym', 35, 2, 6, 5]]], [2, 13, 5, 5, 4, 18, [['staff', 2, 13, 4, 4]]], [25, 13, 5, 9, 29, 22, [['wc', 25, 13, 3, 3], ['kitchen', 25, 17, 4, 4]]], [32, 13, 9, 3, 36, 16, []], [3, 20, 6, 6, 9, 23, [['class', 3, 20, 5, 5, 4]]]];
    for (const [x, z, w, h] of H) must(L.addFloor(0, x, z, w, h)); must(L.addFloor(0, 32, 16, 4, 5)); walls(0); for (const [, , , , x, z] of H) must(L.addDoor(x === 9 ? x : x + (x % 1 ? 0 : .5), x === 9 ? z + .5 : z)); for (const [, , , , , , l] of H) for (const [t, x, z, w, h, g] of l) room(t, 0, x, z, w, h, g); windows(0);
    for (const [x, z, X, Z] of [[18, 20, 18, 29], [5, 10, 40, 10], [5, 8, 5, 10], [14, 8, 14, 10], [23, 9, 23, 10], [30, 5, 30, 10], [38, 9, 38, 10], [23, 10, 23, 23], [18, 23, 27, 23], [9, 23, 18, 23], [4, 18, 4, 19], [4, 19, 11, 19], [11, 10, 11, 23]]) for (let a = x; a <= X; a++) for (let c = z; c <= Z; c++) if (!L.isFloor(0, a, c) && !L.s.paths[a + ',' + c]) L.addOut('path', a, c);
    for (const [k, x, z] of [['tree', 9, 11], ['tree', 28, 7], ['tree', 20, 11], ['tree', 38, 18], ['flowers', 16, 21], ['swing', 30, 23], ['carousel', 36, 23], ['busstop', 23, 28]]) must(L.addOut(k, x, z));
  },
  tower() { stage.five(); for (let z = 20; z < 30; z++) must(L.addOut('path', 20, z)); },
  // a house of three storeys and three small ones round it, one of them in front
  mix() {
    must(L.addFloor(0, 14, 5, 13, 10)); must(L.addFloor(0, 2, 5, 6, 6)); must(L.addFloor(0, 31, 4, 8, 6)); must(L.addFloor(0, 12, 18, 5, 5)); walls(0); must(L.addDoor(20.5, 15)); must(L.addDoor(5, 11)); must(L.addDoor(34.5, 10)); must(L.addDoor(14.5, 23)); room('stairs', 0, 25, 5); room('stairs', 0, 37, 4);
    room('class', 0, 14, 5, 5, 5, 1); room('class', 0, 19, 5, 5, 5, 2); room('class', 0, 2, 5, 5, 5, 3); room('canteen', 0, 31, 4, 5, 5); room('wc', 0, 12, 18, 3, 3); windows(0);
    must(L.addFloor(1, 14, 5, 13, 10)); must(L.addFloor(1, 34, 4, 5, 6)); walls(1); room('class', 1, 14, 5, 5, 5, 4); room('music', 1, 19, 5, 5, 5); windows(1); must(L.addFloor(2, 19, 5, 8, 7)); walls(2); room('class', 2, 19, 5, 5, 5, 5); windows(2);
    for (let z = 15; z < 30; z++) must(L.addOut('path', 20, z)); for (let x = 5; x < 35; x++) if (!L.s.paths[x + ',16']) must(L.addOut('path', x, 16)); for (const x of [5, 34]) for (let z = 10; z < 16; z++) if (!L.isFloor(0, x, z)) L.addOut('path', x, z); for (const a of [['tree', 10, 7], ['tree', 24, 20], ['swing', 32, 20], ['busstop', 23, 28]]) must(L.addOut(...a));
  },
  // the rooms of the village in one large house
  big() {
    must(L.addFloor(0, 7, 3, 27, 14)); walls(0); must(L.addDoor(20.5, 17)); for (const [t, x, z, w, h, g] of [['class', 7, 3, 5, 5, 1], ['class', 12, 3, 5, 5, 2], ['class', 17, 3, 5, 5, 3], ['class', 22, 3, 5, 5, 4], ['canteen', 27, 3, 5, 5], ['gym', 7, 11, 6, 5], ['staff', 14, 11, 4, 4], ['wc', 24, 11, 3, 3], ['wc', 27, 11, 3, 3], ['kitchen', 30, 11, 4, 4]]) room(t, 0, x, z, w, h, g); windows(0); let n = 0; for (let z = 17; z < 27 && n < 125; z++) for (let x = 14; x < 27 && n < 125; x++) if (L.addOut('path', x, z).ok) n++;
    for (const [k, x, z] of [['tree', 4, 11], ['tree', 36, 7], ['tree', 38, 11], ['tree', 38, 18], ['flowers', 5, 21], ['swing', 30, 23], ['carousel', 36, 23], ['busstop', 23, 28]]) must(L.addOut(k, x, z));
  },
  extra() { stage.full(); for (const [k, x, z] of [['rink', 1, 18], ['climb', 33, 14], ['pond', 28, 20], ['moose', 25, 20]]) must(L.addOut(k, x, z)); },
};
window.L = L; window.world = world; 
window.show = (name, view = 0) => { L.load(L.newState({ all: true })); L.s.money = 1e6; stage[name](); world.setView(view); window.sim?.sync(); };
const sim = window.sim = createSim();
// The school at a given minute of the day: live(570) is the first lesson
window.live = min => { staff(6 + L.s.classes.length); for (const w of ['cook', 'washer', 'cleaner']) L.hireWorker(w); L.s.classes.forEach(autoPlan); sim.sync(); sim.startDay(); sim.clock.speed = 1; for (let i = 0; i < 60000 && sim.clock.min < min; i++) sim.step(.05); };
sim.on('fx', e => world.fx(e.icon, e.x, e.y, e.z, e.f));
window.run = true; show('full'); let t0 = performance.now(), times = window.times = []; requestAnimationFrame(function go(t) { const a = performance.now(), dt = Math.min(.1, (t - t0) / 1000); if (sim.clock.on && run) sim.step(dt); world.render(dt, sim); t0 = t; times.push(performance.now() - a); requestAnimationFrame(go); });
