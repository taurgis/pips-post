/**
 * @file A flat piece of ground in tiles: large ones, and small ones only where something stands on it, so
 * that the shade there has points to lie on. A large tile beside a small one takes up its points: no seam
 * where the sky could show through.
 */

/** Lines of the large tiles from left to right: closely only where it can be seen. */
const ACROSS = [-45, -20, ...Array.from({ length: 21 }, (_, i) => -13 + i * 1.3), 20, 45];
/** A large tile is split into so many small ones each way. */
const SPLIT = 3;
const LARGE = 1.35;

/** The lines from front to back. */
function along(z0, z1) {
  const far = Math.min(z1, 8.4);
  const count = Math.max(1, Math.round((far - z0) / LARGE));
  const lines = Array.from({ length: count + 1 }, (_, i) => z0 + ((far - z0) * i) / count);
  return z1 > far ? [...lines, z1] : lines;
}

/**
 * @param {number} z0 the back @param {number} z1 the front
 * @param {(x0: number, x1: number, z0: number, z1: number) => boolean} busy whether something stands there
 * @returns {{ points: [number, number][], index: number[] }} points as `[x, z]`, and triangles that look up
 */
export function tiles(z0, z1, busy) {
  const deep = along(z0, z1);
  const small = ACROSS.slice(1).map((x1, i) => deep.slice(1).map((b, k) => Math.abs(ACROSS[i] + x1) < 26 && b - deep[k] < 2 && busy(ACROSS[i], x1, deep[k], b)));
  const points = [];
  const index = [];
  const seen = new Map();
  const point = (x, z) => {
    const key = `${Math.round(x * 1000)},${Math.round(z * 1000)}`;
    if (!seen.has(key)) seen.set(key, points.push([x, z]) - 1);
    return seen.get(key);
  };
  const between = (a, b, k) => a + ((b - a) * k) / SPLIT;
  small.forEach((column, i) => column.forEach((split, k) => {
    const [x0, x1, a, b] = [ACROSS[i], ACROSS[i + 1], deep[k], deep[k + 1]];
    if (split) {
      for (let u = 0; u < SPLIT; u += 1) {
        for (let v = 0; v < SPLIT; v += 1) {
          const at = (du, dv) => point(between(x0, x1, u + du), between(a, b, v + dv));
          index.push(at(0, 0), at(0, 1), at(1, 1), at(0, 0), at(1, 1), at(1, 0));
        }
      }
      return;
    }
    // Round the tile, with the points of a split neighbour on the side it shares.
    const thirds = (use) => (use ? [1, 2] : []);
    const rim = [
      point(x0, a), ...thirds(small[i - 1]?.[k]).map((n) => point(x0, between(a, b, n))),
      point(x0, b), ...thirds(column[k + 1]).map((n) => point(between(x0, x1, n), b)),
      point(x1, b), ...thirds(small[i + 1]?.[k]).reverse().map((n) => point(x1, between(a, b, n))),
      point(x1, a), ...thirds(column[k - 1]).reverse().map((n) => point(between(x0, x1, n), a)),
    ];
    if (rim.length === 4) {
      index.push(rim[0], rim[1], rim[2], rim[0], rim[2], rim[3]);
      return;
    }
    const middle = point((x0 + x1) / 2, (a + b) / 2);
    rim.forEach((from, n) => index.push(middle, from, rim[(n + 1) % rim.length]));
  }));
  return { points, index };
}
