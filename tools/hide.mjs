// Finds the triangles of every model that neither the camera nor the sun can ever see, and writes them to src/art/hidden.js.
// Run it after a model has changed: node tools/hide.mjs (about two minutes), or for some keys only: node tools/hide.mjs desk shelf
// A model that has changed since then is simply drawn whole, so forgetting this costs speed and nothing else.
import { writeFileSync } from 'node:fs'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const A = new URL('../src/', import.meta.url), D = Math.PI / 180, all = [], front = [];
for (let a = 0; a < 360; a += 15) for (const e of [31, 43, 55, 68]) all.push([a * D, e * D]); // things may be turned any way
for (const a of [-29, -15, 0, 15, 29]) for (const e of [36, 45, 52, 60, 68]) front.push([a * D, e * D]); for (const a of [-62, -45, 45, 56]) for (const e of [32, 44]) front.push([a * D, e * D]); // houses that stand still, and the sun
const STILL = ['row', 'flats', 'shop', 'bakery', 'kiosk', 'tennis', 'church', 'station', 'crane'];
function seen(g, dirs) {
  const P = g.attributes.position.array, I = g.index.array, n = I.length / 3, nv = P.length / 3, vis = new Uint8Array(n); g.computeBoundingSphere(); const { center: c, radius: r } = g.boundingSphere, u = Math.min(130, 1100 / r / 2), S = Math.ceil(r * u * 2) + 4, Z = new Float32Array(S * S), T = new Int32Array(S * S), X = new Float32Array(nv), Y = new Float32Array(nv), H = new Float32Array(nv);
  for (const [az, el] of dirs) {
    const sa = Math.sin(az), ca = Math.cos(az), se = Math.sin(el), ce = Math.cos(el), small = []; Z.fill(-1e9); T.fill(-1);
    for (let i = 0; i < nv; i++) { const x = P[i * 3] - c.x, y = P[i * 3 + 1] - c.y, z = P[i * 3 + 2] - c.z, h = x * sa + z * ca; X[i] = (x * ca - z * sa) * u + S / 2; Y[i] = (y * ce - h * se) * u + S / 2; H[i] = h * ce + y * se; }
    for (let t = 0; t < n; t++) {
      const a = I[t * 3], b = I[t * 3 + 1], d = I[t * 3 + 2], ax = X[a], ay = Y[a], bx = X[b] - ax, by = Y[b] - ay, dx = X[d] - ax, dy = Y[d] - ay, w = bx * dy - by * dx; if (w <= 1e-6) continue; if (!vis[t]) small.push(t);
      const x0 = Math.ceil(ax + Math.min(0, bx, dx)), x1 = Math.floor(ax + Math.max(0, bx, dx)), y0 = Math.ceil(ay + Math.min(0, by, dy)), y1 = Math.floor(ay + Math.max(0, by, dy));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const p = ((x - ax) * dy - (y - ay) * dx) / w, q = (bx * (y - ay) - by * (x - ax)) / w; if (p < 0 || q < 0 || p + q > 1) continue; const z = H[a] + (H[b] - H[a]) * p + (H[d] - H[a]) * q; if (z > Z[y * S + x]) { Z[y * S + x] = z; T[y * S + x] = t; } }
    }
    for (const t of T) if (t >= 0) vis[t] = 1;
    for (const t of small) if (!vis[t]) { const a = I[t * 3], b = I[t * 3 + 1], d = I[t * 3 + 2], x = Math.round((X[a] + X[b] + X[d]) / 3), y = Math.round((Y[a] + Y[b] + Y[d]) / 3); if ((H[a] + H[b] + H[d]) / 3 > Z[y * S + x] - .004) vis[t] = 1; } // thinner than a pixel, but in front
  }
  return vis;
}
const only = process.argv.slice(2), { model, sign, CUT, VARIANTS, KEYS } = await import(new URL('art/models.js', A)), { HIDDEN } = await import(new URL('art/hidden.js', A)).catch(() => ({ HIDDEN: {} }));
CUT.on = false;
if (isMainThread) {
  const { TOWN } = await import(new URL('art/town.js', A)), { THINGS } = await import(new URL('things/index.js', A)), keys = [...new Set([...KEYS, ...Object.keys(TOWN), ...Object.keys(THINGS)])].filter(k => !only.length || only.includes(k)), jobs = keys.flatMap(k => Array.from({ length: THINGS[k] ? 1 : VARIANTS[k] || 1 }, (_, v) => [k, v])), out = only.length ? { ...HIDDEN } : {};
  await Promise.all(Array.from({ length: 6 }, () => new Promise((done, bad) => { const w = new Worker(new URL(import.meta.url)); const next = () => jobs.length ? w.postMessage(jobs.shift()) : (w.terminate(), done()); w.on('message', ([id, row, a, b]) => { if (row) out[id] = row; console.log(id, a, '->', b); next(); }); w.on('error', bad); next(); })));
  writeFileSync(new URL('art/hidden.js', A), `// Written by tools/hide.mjs: which triangles of a model can be seen at all. [how many, a sum to know the shape by, one bit each]\nexport const HIDDEN = {\n${Object.keys(out).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(out[k])},`).join('\n')}\n};\n`);
} else parentPort.on('message', ([k, v]) => {
  const g = model(k, null, v), n = g.index.count / 3, s = seen(g, STILL.includes(k) ? front : all), bits = Buffer.alloc(Math.ceil(n / 8)); let m = 0; for (let i = 0; i < n; i++) if (s[i]) { bits[i >> 3] |= 1 << (i & 7); m++; } parentPort.postMessage([k + (v || ''), [n, sign(g), bits.toString('base64')], n, m]);
});
