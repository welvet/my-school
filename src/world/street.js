// Where everything stands around the school. Only numbers: ground.js levels the earth under them, place.js draws them.
const N = Math.PI, E = Math.PI / 2;
// key, x, z, turn, width and depth of the level ground, garden: which way the garden lies (1 south, -1 north, 0 none)
export const PLACES = [
  // along the street, on the school's side
  ['bakery', -14, 24.4, 0, 8, 8, 0], ['kiosk', -21.5, 26.4, 0, 7, 5, 0], ['row', -34, 23.6, 0, 13, 8, 0], ['shop', 57, 24.2, 0, 10, 8, 0], ['villa2', 70, 23.6, 0, 9, 8, 0],
  // west, over the stream
  ['tennis', -16, 10.5, 0, 13, 8, 0], ['flats', -32, 9.5, 0, 12, 9, 0], ['villa1', -13, -8.2, 0, 9, 8, 1], ['villa3', -24, -8.3, .06, 9, 8, 1],
  // east, behind the side road
  ['villa2', 57.8, 12.5, -E, 9, 9, 0], ['villa4', 57.8, 3, -E, 9, 10, 0], ['crane', 58, -7.5, 0, 10, 8, 0], ['villa1', 69, 12, 0, 9, 8, 1], ['villa3', 69, -1, 0, 9, 8, 1],
  // north, between the school and the railway
  ['villa1', 3.4, -7.8, 0, 9, 8, 1], ['villa2', 13, -8.2, 0, 9, 8, 1], ['villa3', 22.8, -7.8, 0, 9, 8, 1], ['station', 36, -15.45, 0, 19, 6, 0],
  // behind the railway
  ['church', 12, -28.5, 0, 14, 11, 0], ['watertower', 45, -33, 0, 9, 9, 0], ['villa2', 28, -27, 0, 9, 8, 0], ['villa1', -8, -28, .2, 9, 8, 0], ['villa3', 61, -28, 0, 9, 8, 0],
  // across the street: these look at the school, their gardens lie to the south
  ['villa3', -24, 45, N, 9, 8, 1], ['villa4', -13, 45.5, N, 8, 10, 1], ['villa2', 5, 45.4, N, 9, 9, 1], ['villa1', 15.6, 45, N, 9, 8, 1], ['villa4', 25.6, 45.5, N, 8, 10, 1], ['villa3', 36, 45, N, 9, 8, 1], ['villa2', 46, 45.4, N, 9, 9, 1], ['villa1', 56.6, 45, N, 9, 8, 1], ['villa3', 67, 45, N, 9, 8, 1],
].map(([key, x, z, rot, w, d, garden]) => ({ key, x, z, rot, w, d, garden }));
// how far the steps of a home reach to its left and right: there the hedge is open
export const GATE = { villa1: [-.8, 1.2], villa2: [-1.4, 1.4], villa3: [-.45, .45], villa4: [-.3, 2.4] };
export const RAIL = [-19.6, -16.2], ROAD = [29.6, 39.6], SIDE = { x0: 46.6, x1: 50.2, z0: -12.6 }; // the side road goes north to the station
// The stream: comes out of the railway bank, runs down past the school and under the street
export const stream = z => -4.9 + Math.sin(z * .21 + 1) * .95 + Math.sin(z * .47) * .35;
export const inStream = z => z > -16.3 && z < 29.4 || z > 39.9;
