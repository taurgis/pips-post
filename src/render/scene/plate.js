/** @file The number plate of a house: a picture with up to four digits, drawn once for each new number. */

import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

const [WIDE, HIGH] = [256, 144];
const FACE = '"Bricolage Grotesque Variable", "Arial Rounded MT Bold", sans-serif';
const EDGE = 10;

/** `CanvasRenderingContext2D.roundRect` only came with Safari 16. */
function rounded(pen, x, y, w, h, r) {
  pen.beginPath();
  pen.moveTo(x + r, y);
  pen.arcTo(x + w, y, x + w, y + h, r);
  pen.arcTo(x + w, y + h, x, y + h, r);
  pen.arcTo(x, y + h, x, y, r);
  pen.arcTo(x, y, x + w, y, r);
  pen.closePath();
}

export function createPlate() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDE;
  canvas.height = HIGH;
  const pen = canvas.getContext('2d');
  const picture = new CanvasTexture(canvas);
  picture.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map: picture, transparent: true, toneMapped: false });
  const mesh = new Mesh(new PlaneGeometry(1.24, 1.24 * (HIGH / WIDE)), material);
  let shown = null;
  return {
    mesh,
    /** @param {string} text up to four digits, or `?` */
    write(text) {
      if (text === shown) return;
      shown = text;
      pen.clearRect(0, 0, WIDE, HIGH);
      rounded(pen, EDGE, EDGE, WIDE - 2 * EDGE, HIGH - 2 * EDGE, 34);
      pen.fillStyle = '#fffaf0';
      pen.fill();
      pen.lineWidth = EDGE;
      pen.strokeStyle = '#173f45';
      pen.stroke();
      pen.fillStyle = '#173f45';
      pen.font = `800 ${text.length > 3 ? 88 : 108}px ${FACE}`;
      pen.textAlign = 'center';
      pen.textBaseline = 'alphabetic';
      pen.fillText(text, WIDE / 2, HIGH / 2 + (text.length > 3 ? 32 : 39));
      picture.needsUpdate = true;
    },
    dispose() {
      picture.dispose();
      material.dispose();
      mesh.geometry.dispose();
    },
  };
}
