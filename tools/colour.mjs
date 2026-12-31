// The same pictures every round, for judging colour in every weather and on every storey. About 40 seconds.
//   node tools/colour.mjs <folder> [names]     names: classroom,school,outside,yard,street,crowd,lesson,snow,snowyard,morning,evening,fireworks,storey2..storey5,roofs,things,thingsyard
// <folder>/all.png shows them together. Under each: mean chroma, share of loud pixels, share of burnt whites.
import puppeteer from 'puppeteer-core'; import { page as build } from '../build.mjs'; import { existsSync, writeFileSync, readFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { tmpdir } from 'node:os'; import { pathToFileURL } from 'node:url';
const [out = 'shots/colour', only = ''] = process.argv.slice(2), want = only.split(',').filter(Boolean), dir = mkdtempSync(join(tmpdir(), 'colour-')), file = join(dir, 'world.html'), w = t => new Promise(r => setTimeout(r, t)), notes = {}, t0 = Date.now(); mkdirSync(out, { recursive: true });
// [name, x, z, distance, storey or 'out', frames]
const JOBS = [
  { stage: 'full', at: 610, shots: [['classroom', 13, 8, 15, 0], ['school', 20, 13, 38, 0], ['outside', 20, 14, 34, 'out'], ['yard', 36, 9, 17, 0], ['street', 22, -4, 34, 0], ['crowd', 'kids', 0, 13, 0]] },
  { stage: 'full', at: 700, snow: 1, shots: [['lesson', 13, 8, 15, 0], ['snow', 20, 13, 38, 0], ['snowyard', 36, 9, 17, 0]] },
  { stage: 'full', at: 462, shots: [['morning', 20, 16, 34, 0]] },
  { stage: 'full', at: 880, shots: [['evening', 20, 13, 38, 0], ['fireworks', 20, 14, 38, 'out', 110]] },
  { stage: 'five', shots: [['storey2', 20, 12, 27, 1], ['storey3', 20, 12, 27, 2], ['storey4', 20, 12, 27, 3], ['storey5', 20, 12, 27, 4], ['roofs', 20, 8, 52, 'out']] },
  { stage: 'gallery', shots: [['things', 18, 8, 20, 0], ['thingsyard', 36, 6, 16, 0]] },
];
process.on('uncaughtException', e => { if (e.code !== 'EPERM') { console.log(e); process.exit(1); } }); // Windows sometimes holds on to a file of the closed browser
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 120000, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function run(job) {
  const shots = job.shots.filter(s => !want.length || want.includes(s[0])); if (!shots.length) return;
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 }); p.on('pageerror', e => { console.log('PAGE ERROR', e.message); process.exitCode = 1; }); p.on('console', m => m.text().startsWith('left out') && console.log(m.text()));
  await p.evaluateOnNewDocument(() => { let n = 5; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647; }); await p.goto(pathToFileURL(file).href); await p.waitForFunction('window.world && window.sim'); await w(600);
  await p.evaluate(({ stage, at, snow }) => {
    run = false; show(stage === 'gallery' ? 'walls' : stage);
    if (stage === 'gallery') { const miss = []; L.addRoom('class', 0, 26, 5, 5, 5); // every decoration once, side by side on one floor and one lawn
      for (const [k, T] of Object.entries(window.THINGS || {})) { if (T.through) continue; let ok = false;
        if (T.place === 'yard') for (let z = 2; z < 27 && !ok; z++) for (let x = 32; x < 42 && !ok; x++) ok = L.addOut(k, x, z).ok;
        else if (T.place === 'floor') { for (const z of [7, 10, 13, 8, 9, 11]) for (const x of [10, 13, 16, 19, 22, 24, 27, 29, 26, 28]) if (!ok) ok = L.addItem(k, 0, x, z).ok; }
        else for (let x = 9.5; x < 31 && !ok; x++) ok = L.addWallThing(k, 0, x, 5.1).ok;
        if (!ok) miss.push(k); } if (miss.length) console.log('left out ' + miss.join(' ')); }
    if (stage === 'full') { for (const [k, x, z] of [['dog', 34, 17], ['picnic', 3, 20], ['hopscotch', 37, 13], ['trampoline', 32, 20], ['gnome', 7, 18]]) L.addOut(k, x, z); for (const [k, x, z] of [['drawings', 11.5, 5.1], ['clock', 13.2, 5.1], ['worldmap', 16.5, 5.1]]) L.addWallThing(k, 0, x, z); }
    if (snow) L.s.today = 'snow'; if (at) live(at); if (snow) L.s.today = 'snow'; for (let i = 0; i < 100; i++) world.render(.05, sim);
  }, job);
  for (const [name, x, z, d, view, frames = 50] of shots) {
    await p.evaluate((name, x, z, d, v, n) => { if (x === 'kids') { const a = sim.agents.filter(q => !q.f && !q.hidden); let best = [0, 20, 12]; for (const q of a) { const c = a.filter(r => Math.hypot(r.x - q.x, r.z - q.z) < 4.5).length; if (c > best[0]) best = [c, q.x, q.z]; } [, x, z] = best; }
      if (name === 'fireworks') world.fireworks(12); world.setView(v); world.look(x, z, d); for (let i = 0; i < n; i++) world.render(.05, sim); }, name, x, z, d, view, frames);
    await w(150); await p.screenshot({ path: resolve(out, name + '.png') });
  }
  await p.close();
}
try {
  writeFileSync(file, (await build('world-page')).replace('window.world = world;', 'window.world = world; window.THINGS = THINGS;')); const failed = await Promise.allSettled(JOBS.map(run)); for (const r of failed) if (r.reason) { console.log('FAILED', r.reason.message, (r.reason.stack || '').split('\n').find(l => /world.html/.test(l))); process.exitCode = 1; }
  const names = JOBS.flatMap(j => j.shots.map(s => s[0])).filter(n => (!want.length || want.includes(n)) && existsSync(resolve(out, n + '.png'))), p = await b.newPage(), cols = Math.min(3, names.length); await p.setViewport({ width: cols * 720, height: 500 });
  await p.setContent(`<style>body{margin:0;background:#fff;display:grid;grid-template-columns:repeat(${cols},720px);font:16px sans-serif}img{width:720px;display:block}</style>` + names.map(n => `<div><img id="${n}" src="data:image/png;base64,${readFileSync(resolve(out, n + '.png')).toString('base64')}"><span>${n}</span></div>`).join(''));
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  Object.assign(notes, await p.evaluate(() => Object.fromEntries([...document.images].map(im => { const c = document.createElement('canvas'); c.width = 360; c.height = 225; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 360, 225); const a = g.getImageData(0, 0, 360, 225).data, lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; let sum = 0, loud = 0, burnt = 0, n = 0;
    for (let i = 0; i < a.length; i += 4, n++) { const r = lin(a[i]), q = lin(a[i + 1]), u = lin(a[i + 2]), l = Math.cbrt(.4122 * r + .5363 * q + .0515 * u), m = Math.cbrt(.2119 * r + .6807 * q + .1074 * u), s = Math.cbrt(.0883 * r + .2817 * q + .63 * u), k = Math.hypot(1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s); sum += k; loud += k > .12; burnt += a[i] > 252 && a[i + 1] > 246; }
    const t = `chroma ${(sum / n).toFixed(3)}, loud ${(100 * loud / n).toFixed(0)}%, burnt ${(100 * burnt / n).toFixed(1)}%`; im.nextSibling.textContent += '   ' + t; return [im.id, t]; }))));
  await p.screenshot({ path: resolve(out, 'all.png'), fullPage: true });
} finally { await b.close(); rmSync(dir, { recursive: true, force: true }); }
for (const k in notes) console.log(k.padEnd(11), notes[k]); console.log('saved in', out, Math.round((Date.now() - t0) / 1000) + ' s');
