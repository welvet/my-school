import './ui/ui.css';
import * as L from './logic.js';
import { G, save, saved, paused, lookAt, showSchool, photo } from './ui/game.js';
import { createSim, createWorld, makeThumbs } from './ui/parts.js';
import { initHud, updateHud } from './ui/hud.js';
import { initPanels, updatePanels } from './ui/panels.js';
import { initTools, updateTools, drop } from './ui/tools.js';
import { updateBubble } from './ui/actions.js';
import { play, startMusic, setMood } from './ui/sound.js';
import { promise, live } from './ui/promise.js';
import { measure } from './ui/pictures.js';

// In the morning the camera meets the children and brings them to the door. Any camera move of the child ends it.
function follow(dt) {
  const w = G.follow; if (!w || paused() || !G.sim.clock.speed) return; w.t += dt * G.sim.clock.speed;
  const all = G.sim.agents.filter(a => a.kind === 'kid'), out = all.filter(a => !a.hidden && !a.inside), stop = L.s.out.find(o => o.t === 'busstop');
  if (out.length) { const mid = k => out.reduce((n, a) => n + a[k], 0) / out.length; const z = mid('z'), road = z > 26; if (w.road !== road) lookAt(mid('x'), z, road ? 46 : 32); w.near = true; w.road = road; G.world.focus(mid('x'), z + 1); }
  else if (stop && !w.near) { if (!w.stop) lookAt(stop.x + 2, stop.z + 2, 46); w.stop = true; }
  if (w.near && all.filter(a => a.inside).length > all.length * .6 || w.t > 75 || G.sim.clock.slot > 0) { G.follow = null; showSchool(); }
}

// The signs over the heads (hearts, brooms) belong to the day: none may hang over the evening board.
const clean = world => world.scene.children.filter(o => o.isSprite && o.renderOrder === 9).forEach(o => world.scene.remove(o));
const title = world => { world.setView('out'); lookAt(21.5, 12.8, 47); world.jump?.(); };

async function boot() {
  // The title shows the child's own school, or one that could be built.
  const demo = !saved(); if (demo) promise(); else L.load(saved()); await measure(await makeThumbs(192));
  const cv = document.querySelector('#view'), sim = G.sim = createSim(), world = G.world = createWorld(cv);
  initHud(); initPanels(); initTools(cv); sim.sync(); G.panel = 'start'; if (demo) live(sim); title(world);
  sim.on('bell', () => play('bell')); sim.on('fx', e => world.fx(e.icon, e.x, e.y, e.z, e.f));
  sim.on('dayEnd', r => { drop(); G.tray = null; G.panel = 'evening'; G.arg = r; G.dirty = true; if (G.follow) showSchool(); G.follow = null; save(); });
  addEventListener('click', startMusic); addEventListener('resize', () => world.resize()); addEventListener('pagehide', save); setInterval(() => G.dirty && save(), 1000);
  world.onSound(play); const { wait } = world.surprises.director; // seconds until the next small and the next large surprise
  window.school = { L, sim, world, G };
  let last = performance.now(), shotOf = 0;
  const frame = now => { requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
    if (!G.started) { wait[0] = Math.max(wait[0], 12); wait[1] = Math.max(wait[1], 100); } // none behind the title
    if (!paused() || G.panel === 'trophy') sim.step(dt); else if (demo && !G.started) { live(sim); sim.step(dt); } follow(dt); updateTools(dt); if (G.started && (sim.clock.on ? shotOf !== L.s.day && sim.clock.slot > 1 && !G.tool : G.panel === 'evening' && shotOf !== L.s.day - 1)) { shotOf = sim.clock.on ? L.s.day : L.s.day - 1; photo(sim); if (!sim.clock.on) showSchool(); }
    if (G.panel === 'evening') clean(world); world.render(dt, sim); updateHud(dt); updatePanels(); setMood(G.panel === 'evening' ? 'evening' : G.started && sim.clock.on ? 'day' : 'building'); if (G.eye && G.panel !== 'room') { lookAt(G.eye.wx, G.eye.wz, G.eye.d); G.eye = null; } updateBubble(dt); };
  requestAnimationFrame(frame);
}
boot();
