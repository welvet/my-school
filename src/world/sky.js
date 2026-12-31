// Things in the air: snowfall and fireworks.
import * as THREE from 'three';
const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a);
export function createSky(scene) {
  /* snowfall: a box of flakes that follows the camera */
  const N = 650, BX = 60, BY = 22, BZ = 44, seed = Array.from({ length: N }, () => [R(0, BX), R(0, BY), R(0, BZ), R(.7, 1.3)]), pos = new Float32Array(N * 3);
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), d = g.createRadialGradient(16, 16, 4, 16, 16, 15); d.addColorStop(0, '#fff'); d.addColorStop(1, '#ffffff00'); g.fillStyle = d; g.fillRect(0, 0, 32, 32);
  const flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: .26, transparent: true, depthWrite: false })); flakes.frustumCulled = flakes.visible = false; scene.add(flakes);
  const mod = (a, n) => ((a % n) + n) % n;
  function snowfall(t, k, x, y, z) {
    flakes.visible = k > .02; if (!flakes.visible) return; flakes.material.opacity = k * .95;
    seed.forEach(([a, b, e, v], i) => { pos[i * 3] = x - BX / 2 + mod(a + Math.sin(t * v + i) * .5 + t * .5 - x, BX); pos[i * 3 + 1] = y + mod(b - t * 1.7 * v, BY); pos[i * 3 + 2] = z - BZ / 2 + mod(e - z, BZ); }); flakes.geometry.attributes.position.needsUpdate = true;
  }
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
  return { snowfall, update, fireworks(s = 8) { left = Math.max(left, s); next = 0; } };
}
