/** @file The shapes of what flies up from a right house, each about one unit across. The star, leaf and drop are the engine's. */

const { cos, sin, PI } = Math;

/** @param {import('three').Shape} shape @param {number[][]} points */
const along = (shape, points) => {
  points.forEach(([x, y], i) => shape[i ? 'lineTo' : 'moveTo'](x, y));
  return shape;
};

/** A star with `points` rays: round for a flower, thin for a flake of snow. */
const rays = (shape, points, inner) => along(shape, Array.from({ length: points * 2 }, (_, i) => {
  const radius = i % 2 ? inner : 0.56;
  const angle = (i / (points * 2)) * PI * 2 + PI / 2;
  return [radius * cos(angle), radius * sin(angle)];
}));

/** A five-pointed star of radius `r`. */
const star = (shape, r) => along(shape, Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 ? r * 0.45 : r;
  const angle = (i / 10) * PI * 2 + PI / 2;
  return [radius * cos(angle), radius * sin(angle)];
}));

/** @type {Record<string, (shape: import('three').Shape) => import('three').Shape | import('three').Shape[]>} */
export const BITS = {
  flower(shape) {
    for (let i = 0; i <= 40; i += 1) {
      const angle = (i / 40) * PI * 2;
      const radius = 0.36 + 0.2 * Math.abs(cos(angle * 2.5));
      shape[i ? 'lineTo' : 'moveTo'](radius * cos(angle), radius * sin(angle));
    }
    return shape;
  },
  flake: (shape) => rays(shape, 6, 0.18),
  round(shape) {
    shape.absarc(0, 0, 0.45, 0, PI * 2);
    return shape;
  },
  ring(shape) {
    shape.absarc(0, 0, 0.5, 0, PI * 2);
    const hole = new shape.constructor();
    hole.absarc(0, 0, 0.32, 0, PI * 2);
    shape.holes.push(hole);
    return shape;
  },
  square: (shape) => along(shape, [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]),
  sprinkle(shape) {
    shape.absarc(0, 0.34, 0.17, 0, PI);
    shape.absarc(0, -0.34, 0.17, PI, PI * 2);
    return shape;
  },
  heart(shape) {
    shape.moveTo(0, -0.5);
    shape.bezierCurveTo(-0.9, 0.05, -0.45, 0.75, 0, 0.3);
    shape.bezierCurveTo(0.45, 0.75, 0.9, 0.05, 0, -0.5);
    return shape;
  },
  note(shape) {
    shape.absarc(-0.12, -0.3, 0.24, 0.45, PI * 2);
    along(shape, [[0.12, -0.2]]);
    for (const [x, y] of [[0.12, 0.56], [0.48, 0.34], [0.48, 0.14], [0.22, 0.3], [0.22, -0.2]]) shape.lineTo(x, y);
    return shape;
  },
  ghost(shape) {
    shape.moveTo(-0.38, -0.48);
    shape.lineTo(-0.38, 0.12);
    shape.bezierCurveTo(-0.38, 0.66, 0.38, 0.66, 0.38, 0.12);
    for (const [x, y] of [[0.38, -0.48], [0.19, -0.3], [0, -0.48], [-0.19, -0.3]]) shape.lineTo(x, y);
    // Two eyes, seen through him.
    for (const x of [-0.14, 0.14]) {
      const eye = new shape.constructor();
      eye.absarc(x, 0.16, 0.08, 0, PI * 2);
      shape.holes.push(eye);
    }
    return shape;
  },
  // A round belly with two ribs, a cap above and below, and a tassel: several shapes drawn as one.
  lantern(shape) {
    shape.absellipse(0, 0.04, 0.4, 0.3, 0, PI * 2);
    for (const side of [-1, 1]) {
      const rib = new shape.constructor();
      rib.absellipse(side * 0.17, 0.04, 0.04, 0.22, 0, PI * 2);
      shape.holes.push(rib);
    }
    const piece = (points) => along(new shape.constructor(), points);
    return [
      shape,
      piece([[-0.2, 0.37], [0.2, 0.37], [0.2, 0.5], [-0.2, 0.5]]),
      piece([[-0.2, -0.36], [0.2, -0.36], [0.2, -0.29], [-0.2, -0.29]]),
      piece([[-0.03, -0.5], [0.03, -0.5], [0.03, -0.37], [-0.03, -0.37]]),
      piece([[-0.06, -0.46], [0.06, -0.46], [0.16, -0.72], [0, -0.66], [-0.16, -0.72]]),
    ];
  },
  // A rim round a disc with a star cut out of it.
  coin(shape) {
    shape.absarc(0, 0, 0.52, 0, PI * 2);
    const gap = new shape.constructor();
    gap.absarc(0, 0, 0.4, 0, PI * 2);
    shape.holes.push(gap);
    const face = new shape.constructor();
    face.absarc(0, 0, 0.31, 0, PI * 2);
    face.holes.push(star(new shape.constructor(), 0.2));
    return [shape, face];
  },
  butterfly(shape) {
    shape.moveTo(0, 0.1);
    shape.bezierCurveTo(0.3, 0.62, 0.66, 0.42, 0.44, 0.06);
    shape.bezierCurveTo(0.62, -0.28, 0.24, -0.52, 0, -0.14);
    shape.bezierCurveTo(-0.24, -0.52, -0.62, -0.28, -0.44, 0.06);
    shape.bezierCurveTo(-0.66, 0.42, -0.3, 0.62, 0, 0.1);
    return shape;
  },
  bat: (shape) => along(shape, [[0, 0.12], [0.08, 0.26], [0.14, 0.12], [0.34, 0.26], [0.6, 0.18], [0.5, -0.14], [0.38, 0.02], [0.24, -0.16], [0.12, -0.04], [0, -0.22], [-0.12, -0.04], [-0.24, -0.16], [-0.38, 0.02], [-0.5, -0.14], [-0.6, 0.18], [-0.34, 0.26], [-0.14, 0.12], [-0.08, 0.26]]),
  fish(shape) {
    shape.moveTo(-0.24, 0);
    shape.quadraticCurveTo(0.14, 0.46, 0.54, 0);
    shape.quadraticCurveTo(0.14, -0.46, -0.24, 0);
    for (const [x, y] of [[-0.54, -0.26], [-0.54, 0.26], [-0.24, 0]]) shape.lineTo(x, y);
    const eye = new shape.constructor();
    eye.absarc(0.3, 0.07, 0.07, 0, PI * 2);
    shape.holes.push(eye);
    return shape;
  },
  moon(shape) {
    shape.absarc(0, 0, 0.5, PI * 0.35, PI * 1.65, false);
    shape.absarc(0.3, 0, 0.42, PI * 1.55, PI * 0.45, true);
    return shape;
  },
};
