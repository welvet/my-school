// Small helpers for moves: curves in time, and walking along a way.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };          // slow start, slow end
export const part = (t, a, b) => clamp((t - a) / (b - a));                        // 0 before second a, 1 after second b
export const pop = t => { t = clamp(t) - 1; return 1 + t * t * (2.7 * t + 1.7); }; // comes up a little too far and settles
export const hop = (t, len = .3) => t > 0 && t < len ? Math.sin(t / len * Math.PI) : 0; // one jump
export const near = (a, b, t) => a + ((b - a + Math.PI * 3) % (Math.PI * 2) - Math.PI) * t; // turns the short way round
// points [[x, z], ...] become a soft line that knows its length
export function way(points) {
  let P = points; for (let n = 0; n < 2 && P.length > 2; n++) P = [P[0], ...P.slice(1).flatMap(([x, z], i) => { const [a, c] = P[i], k = Math.min(.25, .36 / (Math.hypot(x - a, z - c) || 1)); return [[a + (x - a) * k, c + (z - c) * k], [x - (x - a) * k, z - (z - c) * k]]; /* never more than a third of a cell, or the way leads through the corner of a house */ }), P.at(-1)];
  const at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const spot = d => { d = clamp(d, 0, at.at(-1)); let i = 1; while (i < P.length - 1 && at[i] < d) i++; const k = (d - at[i - 1]) / (at[i] - at[i - 1] || 1), a = P[i - 1], b = P[i] || a; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  // where one is after d cells, and which way one looks
  return { length: at.at(-1), at(d) { const [x, z] = spot(d), a = spot(d - .3), b = spot(d + .3); return { x, z, ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } };
}
