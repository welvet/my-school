import './ui/ui.css';
import * as L from './logic.js';
import { G, save, saved, paused, lookAt } from './ui/game.js';
import { createSim, createWorld, makeThumbs } from './ui/parts.js';
import { initHud, updateHud } from './ui/hud.js';
import { initPanels, updatePanels } from './ui/panels.js';
import { initTools, updateTools, drop } from './ui/tools.js';
import { updateBubble } from './ui/actions.js';
import { play } from './ui/sound.js';

async function boot() {
  L.load(saved() || L.newState()); await makeThumbs(144);
  const cv = document.querySelector('#view'), sim = G.sim = createSim(), world = G.world = createWorld(cv);
  initHud(); initPanels(); initTools(cv); sim.sync(); G.panel = 'start'; lookAt(22, 15, 62); world.jump?.();
  sim.on('bell', () => play('bell')); sim.on('fx', e => world.fx(e.icon, e.x, e.y, e.z, e.f));
  sim.on('dayEnd', r => { drop(); G.tray = null; G.panel = 'evening'; G.arg = r; G.dirty = true; save(); });
  addEventListener('resize', () => world.resize()); addEventListener('pagehide', save); setInterval(() => G.dirty && save(), 1000);
  window.school = { L, sim, world, G };
  let last = performance.now();
  const frame = now => { requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
    if (!paused()) sim.step(dt); updateTools(dt); world.render(dt, sim); updateHud(dt); updatePanels(); if (G.eye && G.panel !== 'room') { world.focus(G.eye.wx, G.eye.wz); G.eye = null; } updateBubble(dt); };
  requestAnimationFrame(frame);
}
boot();
