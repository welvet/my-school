// The writing on the blackboards of the storey in view: one small texture per board, painted again only when something was written.
import * as THREE from 'three';
import * as L from '../logic.js';
import { drawing, W, H } from '../chalk.js';
import { TURN } from './hang.js'; import { ail } from './broken.js';
import { FH, TOP, stand } from './building.js';
import { BOARD } from '../art/models.js';                    // where the green is, just in front of it
const INK = { w: '#fbf7ec', y: '#f6d982', r: '#f9bfb2', g: '#c2e4ac', b: '#b8dcf2' };
const wob = (a, s) => Math.sin(a * .071 + s) * .9 + Math.sin(a * .19 + s * 2.3) * .5; // a hand is never quite steady
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
let grain = null; // tiny holes where the chalk did not touch the board
function holes() { if (grain) return grain; grain = document.createElement('canvas'); grain.width = W; grain.height = H; const g = grain.getContext('2d'), R = seeded(77); for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(0,0,0,${.25 + R() * .55})`; g.fillRect(R() * W, R() * H, .7 + R() * 1.7, .7 + R() * 1.5); } return grain; }
function paint(g, B) {
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); if (!B) return; g.lineCap = g.lineJoin = 'round'; let n = 0;
  for (const d of drawing(B)) {
    const all = d.list.reduce((s, l) => s + l.length - 1, 0); let left = d.part * all; g.strokeStyle = INK[d.color];
    for (const l of d.list) { if (left <= 0) break; n++; const m = Math.min(l.length - 1, left); left -= l.length - 1;
      for (const [width, alpha, dx] of [[9.6, .5, .8], [7.2, .95, 0]]) { g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); for (let i = 0; i <= Math.ceil(m); i++) { const k = Math.min(1, m - i + 1), q = l[i], p = l[Math.max(0, i - 1)], x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k; g[i ? 'lineTo' : 'moveTo'](x + dx + wob(y + n * 9, n), y + dx + wob(x + n * 5, n + 1)); } g.stroke(); } }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.drawImage(holes(), 0, 0);
  if (B.wipe) { g.fillStyle = '#000'; g.fillRect(0, 0, W * B.wipe, H); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(247,245,234,.07)'; for (let i = 0; i < 4; i++) g.fillRect(0, 12 + i * 60, W * B.wipe, 44); }
}
const sign = B => B ? [B.subj, B.grade, B.n, B.done, Math.ceil(B.part * 14), B.ans, Math.ceil(B.apart * 8), B.face, Math.ceil(B.wipe * 8)].join() : '';
export function createBoards(scene) {
  const live = new Map(), spare = [], geo = new THREE.PlaneGeometry(BOARD.w, BOARD.h).translate(0, BOARD.y, BOARD.z);
  function sheet() { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.userData = { g: c.getContext('2d'), t, sig: null }; scene.add(m); return m; }
  return {
    painted: 0,
    update(boards, view, lifted) {
      const now = new Set();
      if (view !== 'out' && boards?.size) for (const i of L.s.items) if (i.t === 'board' && i.f === view && i.id !== lifted) {
        const B = boards.get(L.roomAt(i.f, i.x, i.z)?.id); if (!B) continue; now.add(i.id); let m = live.get(i.id); if (!m) { m = spare.pop() || sheet(); m.visible = true; live.set(i.id, m); }
        const [x, z] = stand(i), u = m.userData, s = sign(B); m.position.set(x, i.f * FH + TOP + .01, z); m.rotation.set(0, (i.rot || 0) * TURN, 0); m.scale.setScalar(1); const s0 = ail.of(i.id); if (s0) m.applyMatrix4(s0.A);
        if (u.sig !== s) { u.sig = s; paint(u.g, B); u.t.needsUpdate = true; this.painted++; }
      }
      for (const [id, m] of live) if (!now.has(id)) { m.visible = false; live.delete(id); spare.push(m); }
    },
  };
}
