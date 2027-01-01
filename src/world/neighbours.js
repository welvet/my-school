// People of the town who go about their own day: a walk with the dog, a ride on the bicycle, watering, sweeping. Decoration, the simulation knows nothing of them.
import * as THREE from 'three';
import { model, MAT } from './art.js';
import { C } from './look.js';
import { height } from '../ground.js';
import { stream } from './street.js';

const who = (id, look, o) => ({ id: 'town:' + id, kind: 'adult', ref: {}, look, size: 1.12, phase: id.length * .37 % 1, mood: 85, x: 0, y: 0, z: 0, f: 0, rot: 0, anim: 'walk', ...o });
const look = (skin, hair, style, shirt, pants, skirt = 0) => ({ skin, hair, style, shirt, pants, skirt });
// There and back again on a long loop: east on the south side, west on the north side
export function lap(t, x0, x1, z, r, v) {
  const l = x1 - x0, c = Math.PI * r, d = (t * v) % (2 * (l + c));
  if (d < l) return [x0 + d, z + r, Math.PI / 2]; if (d >= l + c && d < 2 * l + c) return [x1 - (d - l - c), z - r, -Math.PI / 2];
  const a = (d < l + c ? d - l : d - 2 * l - c) / r, s = d < l + c ? 1 : -1; return [(s > 0 ? x1 : x0) + s * r * Math.sin(a), z + s * r * Math.cos(a), Math.atan2(s * Math.cos(a), -s * Math.sin(a))];
}
export const RIDE = [-38, 44.5, -1.62, .28, 2.9], WALK = [-30, 60, 38.52, .3, .95]; // west, east, middle, half the distance between there and back, speed
export function createNeighbours(scene) {
  const walker = who('walker', look('#f6c39a', '#e0b04f', 2, C.orange, C.flagBlue), { size: 1.1, hand: 1 }), rider = who('rider', look('#e0a878', '#3b2a20', 0, C.teal, C.dark), { anim: 'ride' });
  const gardener = who('gardener', look('#ffd9b8', '#d9d4cc', 1, C.yellow, C.green, 1), { anim: 'wash', x: 10.3, z: 42.6, rot: Math.PI - .2 }), broom = who('broom', look('#b97f55', '#22222b', 0, C.red, C.metalDark), { anim: 'sweep', x: -9.6, z: 28.9, rot: .5 });
  gardener.y = height(gardener.x, gardener.z); broom.y = height(broom.x, broom.z);
  const still = (key, x, y, z, rot) => { const m = new THREE.Mesh(model(key), MAT); m.position.set(x, y, z); m.rotation.y = rot; m.castShadow = true; scene.add(m); return m; }, dog = still('walkdog', 0, 0, 0, 0), can = still('watering', gardener.x, gardener.y, gardener.z, gardener.rot);
  const list = [walker, rider, gardener, broom];
  // what they do in this season: in winter the rider has skis, snow is shovelled, nobody waters
  const folk = (t, season) => { const cold = season === 'winter', dead = cold || season === 'autumn'; can.visible = !dead; gardener.anim = dead ? 'sweep' : 'wash'; rider.anim = cold ? 'ski' : 'ride';
    [walker.x, walker.z, walker.rot] = lap(t + 24, ...WALK); walker.y = .02; const [x, z, rot] = lap(t + 25, ...WALK); dog.position.set(x, .015 + Math.abs(Math.sin(t * 7)) * .035, z); dog.rotation.set(Math.sin(t * 14) * .03, rot, 0);
    [rider.x, rider.z, rider.rot] = lap(t + 3, ...RIDE); const near = rider.x - stream(-1.6); rider.y = Math.abs(near) < 1.9 ? height(stream(-1.6) - 2, -1.6) + .13 + .2 * Math.cos(near * .87) : height(rider.x, rider.z) + .045;
    return list;
  };
  // where those who are under way will be: the walker, the dog, the rider
  const spot = ([x, z, rot]) => ({ x, z, rot }); folk.at = t => [spot(lap(t + 24, ...WALK)), spot(lap(t + 25, ...WALK)), spot(lap(t + 3, ...RIDE))];
  folk.walkers = [dog]; return folk;
}
