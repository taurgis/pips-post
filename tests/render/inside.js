/** Whether a point is inside a drawing that is glued from closed shapes, also where those overlap. */

/** The corners of its triangles, and the room they take. @param {import('three').BufferGeometry} geometry */
export function solidOf(geometry) {
  const at = geometry.attributes.position;
  const list = [];
  for (let i = 0; i < geometry.index.count; i += 3) {
    list.push([0, 1, 2].map((n) => {
      const v = geometry.index.getX(i + n);
      return [at.getX(v), at.getY(v), at.getZ(v)];
    }));
  }
  geometry.computeBoundingBox();
  return { list, room: geometry.boundingBox };
}

/**
 * How deep it is in there, on the way to the front; 0 outside. It counts how often a line forward goes out more
 * than in. @param {ReturnType<typeof solidOf>} solid @param {import('three').Vector3} point
 */
export function depthIn({ list, room }, point) {
  if (!room.containsPoint(point)) return 0;
  const { x, y, z } = point;
  let out = 0;
  let far = 0;
  for (const [a, b, c] of list) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-12) continue;
    const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area;
    const v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area;
    if (u < 0 || v < 0 || u + v > 1) continue;
    const at = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]);
    if (at <= z) continue;
    out += Math.sign(area);
    far = Math.max(far, at - z);
  }
  return out > 0 ? far : 0;
}
