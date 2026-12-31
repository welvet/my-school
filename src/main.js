import './ui/ui.css';
import * as L from './logic.js';
import { G, save, saved, paused, lookAt, showSchool, photo } from './ui/game.js';
import { createSim, createWorld, makeThumbs } from './ui/parts.js';
import { initHud, updateHud } from './ui/hud.js';
import { initPanels, updatePanels } from './ui/panels.js';
import { initTools, updateTools, busy } from './ui/tools.js';
import { act, hush, updateBubble } from './ui/actions.js';
import { play, startMusic, setMood } from './ui/sound.js';
import { promise, live } from './ui/promise.js';
import { measure } from './ui/pictures.js';

// The signs over the heads (hearts, brooms) belong to the day: none may hang over the evening board.
const clean = world => world.scene.children.filter(o => o.isSprite && o.renderOrder === 9).forEach(o => world.scene.remove(o));
const title = world => { world.setView('out'); lookAt(21.5, 12.8, 47); world.jump?.(); };

async function boot() {
  // The title shows the child's own school, or one that could be built.
  const demo = !saved(); if (demo) promise(); else L.load(saved()); await measure(await makeThumbs(192));
  const cv = document.querySelector('#view'), sim = G.sim = createSim(), world = G.world = createWorld(cv);
  initHud(); initPanels(); initTools(cv); sim.sync(); G.panel = 'start'; if (demo) live(sim); title(world);
  sim.on('bell', () => play('bell')); sim.on('fx', e => world.fx(e.icon, e.x, e.y, e.z, e.f));
  sim.on('mended', e => { if (e.coins) { hush(); G.thanks = { n: e.coins, id: e.id }; play('star'); } G.dirty = true; });
  sim.on('dayEnd', r => { G.eve = r; G.dirty = true; save(); play('bell'); });
  addEventListener('click', startMusic); addEventListener('resize', () => world.resize()); addEventListener('pagehide', save); setInterval(() => G.dirty && save(), 1000);
  world.onSound(play); const { wait } = world.surprises.director; // seconds until the next small and the next large surprise
  window.school = { L, sim, world, G };
  let last = performance.now(), shotOf = 0, free = 0;
  const frame = now => { requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
    if (!G.started) { wait[0] = Math.max(wait[0], 12); wait[1] = Math.max(wait[1], 100); } // none behind the title
    if (!paused() || G.panel === 'trophy') sim.step(dt); else if (demo && !G.started) { live(sim); sim.step(dt); } updateTools(dt); free = G.eve && !busy() ? free + dt : 0; if (free > .5) act.evening(); if (G.started && (sim.clock.on ? shotOf !== L.s.day && sim.clock.slot > 1 && !G.tool : G.panel === 'evening' && shotOf !== L.s.day - 1)) { shotOf = sim.clock.on ? L.s.day : L.s.day - 1; photo(sim); if (!sim.clock.on) showSchool(); }
    if (G.panel === 'evening') clean(world); world.render(dt, sim); updateHud(dt); updatePanels(); setMood(G.panel === 'evening' ? 'evening' : G.started && sim.clock.on ? 'day' : 'building'); updateBubble(dt); };
  requestAnimationFrame(frame);
}
boot();
