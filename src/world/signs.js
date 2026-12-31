// Small painted boards with words, the only textures in the world.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cookie } from './art.js';
import { calm } from './look.js';
import { soften } from './art.js';
import { LIGHT } from './look.js';
// Signs are drawn as if they hung a little nearer, so whoever walks past goes behind them
const NEARER = '#include <project_vertex>\n { float far = length(mvPosition.xyz); vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1. - min(1.7, far * .5) / far), 1.); gl_Position.z = q.z / q.w * gl_Position.w; }';
const nearer = m => { const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was?.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', NEARER); }; return m; }, boardMat = () => nearer(soften(new THREE.MeshLambertMaterial({ vertexColors: true }), LIGHT));
const cache = new Map();
// The school font may arrive after the first signs: paint them again then.
export const fontReady = document.fonts?.load?.('900 92px Nunito', 'SKOLA').then(l => { if (!l.length) return false; cache.clear(); return true; });
function words(text, ink) {
  const k = text + ink; if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = '900 104px Nunito, "Arial Rounded MT Bold", Arial, sans-serif'; g.font = font;
  const w = Math.ceil(g.measureText(text).width) + 36; c.width = w; c.height = 128; g.font = font; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 71);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const r = { t, ratio: w / 128 }; cache.set(k, r); return r;
}
// A painted wooden plaque with a word. Its origin is the middle of its upper edge, there it hangs. size = its width and height
const wood = new Map();
export function plaque(text, h, bg, ink, edge) {
  const b = words(text, ink), w = h * Math.max(1.15, b.ratio * .86), k = [w.toFixed(2), h, bg, edge].join(), g = new THREE.Group();
  if (!wood.has(k)) { const kit = [[w, h, .07, edge, 0, .04], [w - .11, h - .11, .035, bg, .07, .03]].map(([a, c, d, color, z, r]) => { const q = cookie([[-a / 2, -c / 2], [a / 2, -c / 2], [a / 2, c / 2], [-a / 2, c / 2]], d, { r: Math.min(r, d * .48), R: Math.min(.17, c * .3) }).translate(0, -h / 2, z ? z + d / 2 - .012 : d / 2); return tinted(q, color); }); for (const s of [-1, 1]) kit.push(tinted(new THREE.SphereGeometry(.035, 8, 6).translate(s * (w / 2 - .12), -.065, .1).deleteAttribute('uv'), edge)); wood.set(k, mergeGeometries(kit)); }
  const board = new THREE.Mesh(wood.get(k), boardMat()), t = new THREE.Mesh(flat, nearer(new THREE.MeshBasicMaterial({ map: b.t, transparent: true }))); const q = h * .8; t.scale.set(q * b.ratio, q, 1); t.position.set(0, -h / 2, .1); g.add(board, t); t.renderOrder = 12; g.userData.size = [w, h]; g.userData.fade = a => { if (a > .99) a = 1; if (board.material.opacity === a) return; if (board.material.transparent !== a < 1) { board.material.transparent = a < 1; board.material.needsUpdate = true; } board.renderOrder = a < 1 ? 11 : 0; board.material.opacity = a; t.material.opacity = Math.sqrt(a); }; return g;
}
const flat = new THREE.PlaneGeometry(1, 1), tinted = (g, color) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(calm(color)); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const emoji = new Map();
export function emojiMat(icon) {
  if (emoji.has(icon)) return emoji.get(icon);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '96px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; emoji.set(icon, t); return t;
}
