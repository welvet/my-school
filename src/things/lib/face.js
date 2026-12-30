// One friendly face for every animal and toy, the same as the children have: tall dark eyes with a spark, set wide and low, cheeks, a small smile.
// face(k, x, y, z, size, { rx, ry, gap, nose, mouth, cheeks, eyes }): x y z is the middle between the eyes, on the skin. size: how wide the face is.
// It looks 25 degrees up by itself, because our camera looks down. nose, mouth, cheeks: false leaves them out, a colour paints them.
export const face = (k, x, y, z, s, { rx = -.45, ry = 0, gap = .25, nose = k.C.dark, mouth = k.C.dark, cheeks = k.C.red, eyes = k.C.dark, bend = .1 } = {}) => k.at(x, y, z, ry, () => {
  for (const a of [-1, 1]) {
    k.pillow(s * .19, s * .3, s * .12, a * s * gap, 0, 0, eyes, { p: 2, sx: 8, sy: 5 }); k.disc(s * .042, a * s * gap + s * .035, s * .07, s * .068, k.C.white, { seg: 6 });
    if (cheeks) k.pillow(s * .17, s * .1, s * .06, a * s * (gap + .16), -s * .19, -s * bend * .5, cheeks, { p: 2, sx: 6, sy: 4, ry: a * .4 });
  }
  if (nose) k.pillow(s * .15, s * .11, s * .12, 0, -s * .1, s * .04, nose, { p: 2, sx: 7, sy: 4 });
  if (mouth) k.ring(s * .085, Math.max(.007, s * .022), 0, -s * .19, s * .03, mouth, { arc: Math.PI, rz: Math.PI, seg: 6, n: 6, thin: 1 });
}, rx);
