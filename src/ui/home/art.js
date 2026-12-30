/** @file The drawings of the start screen: the sign on the button that opens Choose sums, and a stamp. */

const SVG = 'http://www.w3.org/2000/svg';
const INK = '#173f45';

/** @param {string} viewBox @param {string} name @param {[string, Record<string, string|number>][]} shapes */
function picture(viewBox, name, shapes) {
  const svg = document.createElementNS(SVG, 'svg');
  for (const [key, value] of Object.entries({ viewBox, class: name, 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(key, value);
  svg.append(...shapes.map(([tag, attributes]) => {
    const node = document.createElementNS(SVG, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    return node;
  }));
  return svg;
}

const line = (d, stroke, width) => /** @type {[string, Record<string, string|number>]} */ (['path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]);

/** Two letters, one behind the other, with a plus and a times sign on them: other sums to choose. */
export const sumsSign = () => picture('0 0 48 48', 'home-sign', [
  ['rect', { x: 14, y: 5, width: 30, height: 22, rx: 4, fill: '#bfe3f2', stroke: INK, 'stroke-width': 2.5, transform: 'rotate(8 29 16)' }],
  line('M34 10l6 6M40.500 10.500l-6.500 5.500', INK, 2.8),
  ['rect', { x: 4, y: 18, width: 34, height: 25, rx: 4, fill: '#fffbf1', stroke: INK, 'stroke-width': 2.5 }],
  line('M21 24v13M14.500 30.500h13', '#e4573d', 4.5),
]);
