// 72 children and somebody on every step of the stairs: speed, stairs, the edge of the lot.
export default async (p, shot) => { const js = (f, ...a) => p.evaluate(f, ...a), rest = t => new Promise(r => setTimeout(r, t));
  await js(() => { show('three', 0); live(600); sim.clock.on = false; const src = sim.agents.filter(a => a.look), st = L.s.stairs; sim.agents.length = 0;
    for (let i = 0; i < 72; i++) sim.agents.push({ ...src[i % src.length], id: 9000 + i, hidden: false, inside: true, f: 0, x: 15 + i % 12 * 1.1, y: 0, z: 11 + Math.floor(i / 12), anim: 'walk' });
    for (let i = 0; i < 4; i++) { const t = i / 3.4; sim.agents.push({ ...src[i], id: 9900 + i, hidden: false, inside: true, f: 0, x: st.x + .5, y: t * 2.2, z: st.z + 2.5 - t * 2, rot: Math.PI, anim: 'walk' }); } world.focus(26, 9); world.zoom(1.7); world.jump(); });
  await rest(1200); await js(() => { times.length = 0; }); await rest(2000); await shot('crowd'); console.log(await js(() => JSON.stringify({ fps: times.length / 2, cpu: times.reduce((a, b) => a + b, 0) / times.length, ...world.stats() })));
  await js(() => { for (let i = 0; i < 300; i++) { world.pan(1, 1); world.render(1 / 60, sim); } }); await shot('edge'); };
