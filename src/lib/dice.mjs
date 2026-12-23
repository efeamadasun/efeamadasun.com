// The maths behind the dice on the home page. Used at build time to draw them at rest, and in the browser to roll them.
// Coordinates lie on the mat: x to the right, y towards the reader, z up.
export const SIZE = 84;
const H = SIZE / 2, Q = Math.PI / 2;

const mul = (a, b) => a.map((r) => [0, 1, 2].map((c) => r[0] * b[0][c] + r[1] * b[1][c] + r[2] * b[2][c]));
// Turn by angle t around a unit axis.
const turn = ([x, y, z], t) => {
  const c = Math.cos(t), s = Math.sin(t), k = 1 - c;
  return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
};
// Which way each face points on an unturned die. Opposite faces add up to seven.
export const normals = { 1: [0, 0, 1], 2: [0, 1, 0], 3: [1, 0, 0], 4: [-1, 0, 0], 5: [0, -1, 0], 6: [0, 0, -1] };
export const faceTurns = { 1: '', 2: 'rotateX(-90deg)', 3: 'rotateY(90deg)', 4: 'rotateY(-90deg)', 5: 'rotateX(90deg)', 6: 'rotateY(180deg)' };
const upright = { 1: [[1, 0, 0], 0], 2: [[1, 0, 0], Q], 3: [[0, 1, 0], -Q], 4: [[0, 1, 0], Q], 5: [[1, 0, 0], -Q], 6: [[1, 0, 0], 2 * Q] };

const LIGHT = [-0.42, 0.3, 0.86];
export const looks = {
  blue: { lit: [38, 84, 224], dark: [9, 30, 104] },
  white: { lit: [255, 255, 255], dark: [168, 176, 198] },
};

// die: { look, x, y, yaw, from (direction it came from, in radians), quarters (how many quarter turns it rolls), hop }
// value: the number that ends on top. t: 0 (just thrown) to 1 (at rest).
export function pose(die, value, t = 1) {
  const left = (1 - t) ** 1.7;
  const dir = [Math.cos(die.from), Math.sin(die.from)];
  const angle = die.quarters * Q * left;
  const far = die.quarters * SIZE * 0.92 * left;
  const rest = mul(turn([0, 0, 1], die.yaw + left * 1.3), turn(...upright[value]));
  const r = mul(turn([-dir[1], dir[0], 0], -angle), rest);
  // Lift the die so that its lowest corner just touches the mat, then add the hops.
  const drop = H * (Math.abs(r[2][0]) + Math.abs(r[2][1]) + Math.abs(r[2][2]));
  const hop = die.hop * Math.abs(Math.cos(Math.PI * 2.5 * t)) * (1 - t) ** 1.6;
  const x = die.x - dir[0] * far, y = die.y - dir[1] * far, z = drop + hop;
  const n = (v) => +v.toFixed(4);
  const { lit, dark } = looks[die.look];
  const shade = {};
  for (const f in normals) {
    const w = r.map((row) => row[0] * normals[f][0] + row[1] * normals[f][1] + row[2] * normals[f][2]);
    const b = Math.max(0, Math.min(1, 0.28 + 0.8 * (w[0] * LIGHT[0] + w[1] * LIGHT[1] + w[2] * LIGHT[2])));
    shade[f] = `rgb(${lit.map((c, i) => Math.round(dark[i] + (c - dark[i]) * b)).join(' ')})`;
  }
  return {
    cube: `matrix3d(${[0, 1, 2].map((c) => `${n(r[0][c])},${n(r[1][c])},${n(r[2][c])},0`).join()},${n(x)},${n(y)},${n(z)},1)`,
    shadow: `translate(${n(x + 10 + hop * 0.35)}px,${n(y - 6 - hop * 0.25)}px) rotate(${n(die.yaw)}rad) scale(${n(1 + hop / 320)})`,
    fade: n(Math.max(0.25, 1 - hop / 170)),
    shade,
  };
}

// They are thrown from the right, on lanes that never cross.
export const table = [
  { look: 'blue', x: 190, y: 192, yaw: 0.42, from: Math.PI + 0.1, quarters: 6, hop: 110 },
  { look: 'white', x: 335, y: 135, yaw: -0.3, from: Math.PI - 0.12, quarters: 8, hop: 90 },
];

// Where the dots go, on a 3 by 3 grid.
export const dots = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
