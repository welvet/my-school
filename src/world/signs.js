// Small painted boards with words, the only textures in the world.
import * as THREE from 'three';
const cache = new Map();
// The school font may arrive after the first signs: paint them again then.
export const fontReady = document.fonts?.load?.('900 92px Nunito', 'SKOLA').then(l => { if (!l.length) return false; cache.clear(); return true; });
export function board(text, bg = '#ffffff', ink = '#23303c', edge = '#23303c') {
  const k = text + bg + ink; if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = '900 92px Nunito, "Arial Rounded MT Bold", Arial, sans-serif'; g.font = font;
  const w = Math.max(128, Math.ceil(g.measureText(text).width) + 56); c.width = w; c.height = 128; g.font = font;
  g.fillStyle = edge; g.beginPath(); g.roundRect(0, 0, w, 128, 26); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, w - 16, 112, 19); g.fill();
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const r = { t, ratio: w / 128 }; cache.set(k, r); return r;
}
const geo = new THREE.PlaneGeometry(1, 1);
export function sign(text, h, bg, ink, edge) {
  const b = board(text, bg, ink, edge), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: b.t, transparent: true, alphaTest: .5, toneMapped: false }));
  m.scale.set(h * b.ratio, h, 1); return m;
}
const emoji = new Map();
export function emojiMat(icon) {
  if (emoji.has(icon)) return emoji.get(icon);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '96px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; emoji.set(icon, t); return t;
}
