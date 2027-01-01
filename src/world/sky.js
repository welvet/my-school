// Fireworks. What falls from the sky is in drift.js.
import * as THREE from 'three';
const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a);
export function createSky(scene) {
  /* fireworks */
  const MAX = 2200, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), MAX), bits = [], mat = new THREE.Matrix4(), col = new THREE.Color();
  m.setColorAt(0, col); m.frustumCulled = false; m.count = 0; scene.add(m); const HUES = ['#ffd97a', '#ff8d7a', '#93cdf2', '#a6dc92', '#f9a9c6', '#fff1d6', '#ffb873']; let left = 0, next = 0, glow = 0;
  function burst(x, y, z) { const a = HUES[Math.floor(R(0, 7))], b = HUES[Math.floor(R(0, 7))], ring = Math.random() < .2, n = ring ? 44 : 110, v0 = R(5, 7) * far;
    for (let i = 0; i < n; i++) { const u = ring ? 0 : R(-1, 1), w = i / n * TAU * (ring ? 1 : 7.3), q = Math.sqrt(1 - u * u), v = ring ? v0 : v0 * R(.75, 1); bits.push({ x, y, z, vx: Math.cos(w) * q * v, vy: ring ? Math.sin(w) * v : u * v, vz: ring ? 0 : Math.sin(w) * q * v, t: 0, life: R(1.1, 1.8), s: (ring ? .12 : .16) * far, c: i % 3 ? a : b }); } }
  let far = 1; function update(dt, x, y, z, d) { far = Math.max(.8, d / 36); // x y z: where the camera looks
    if (left > 0) { left -= dt; if ((next -= dt) <= 0) { next = R(.08, .3); bits.push({ x: x + R(-13, 13) * far, y, z: z + R(-7, 5) * far, vx: R(-.6, .6), vy: R(9, 13), vz: 0, t: 0, life: R(.55, .8), s: .16, c: '#ffe9a8', rocket: 1 }); } }
    let n = 0; for (let i = bits.length; i--;) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); if (b.rocket) burst(b.x, b.y, b.z); continue; }
      const drag = b.rocket ? 1 : Math.exp(-dt * 1.9); b.vx *= drag; b.vz *= drag; b.vy = b.vy * drag - dt * (b.rocket ? 4 : 2.6); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.rocket && bits.length < MAX - 90) bits.push({ x: b.x, y: b.y, z: b.z, vx: R(-.4, .4), vy: 0, vz: 0, t: 0, life: .35, s: .07, c: '#ffb84a' });
      if (n < MAX) { const s = b.s * (b.rocket ? 1 : Math.min(1, 2.2 * (1 - b.t / b.life))); mat.makeScale(s, s, s).setPosition(b.x, b.y, b.z); m.setMatrixAt(n, mat); m.setColorAt(n++, col.set(b.c)); } }
    m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    glow += ((left > -.8 && (left > 0 || n) ? 1 : 0) - glow) * (1 - Math.exp(-dt * 1.6)); return glow;
  }
  return { update, fireworks(s = 8) { left = Math.max(left, s); next = 0; } };
}
