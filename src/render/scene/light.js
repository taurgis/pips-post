/**
 * @file The richer light of the street, from pips-engine: a shade with the colour of the sky, a darker foot,
 * a narrow rim, its outline, and a soft shade on the ground under Pip and the houses. Battery saver shows
 * none of it.
 * The ground has no darker foot here: that is painted into its colours, up to where the far things begin
 * (places/tone.js).
 */

import { contactShade } from 'pips-engine/look/contact.js';
import { actorInk, plainMaterial, sceneryMaterial } from 'pips-engine/look/materials.js';
import { createRichLight } from 'pips-engine/look/rich-light.js';

const SHADE = { cool: '#a9a0e6', warm: '#ffedcb', k: 0.62 };
/** The ground lies in the sun all over: as warm as a figure and grass turns yellow. */
const ON_GROUND = { ...SHADE, warm: '#fff6e6' };
const GROUND = { bounce: '#a8b060', high: 0.55, dark: 0.55, mix: 0.13 };
const RIM = { sky: '#fff6dc', k: 0.45, from: 0.6, to: 0.78 };
/** The line round a figure, a little thinner and warmer beside that rim, and as the engine has it. */
const LINE = { width: 0.022 * 0.92, dark: 0.085 };
const PLAIN = { width: actorInk.uniforms.uThickness.value, dark: actorInk.uniforms.uDark.value };
/** Sides of the round shades: the saved triangles are not seen. */
const AROUND = 16;
const DARK = 0.76;
/** Just above the path and its edge. */
const LIE = 0.021;

/** The shade under a house and its letter box. */
export function houseShade() {
  const shade = contactShade({ dark: DARK, around: AROUND });
  shade.scale.set(1.5, 1, 1.3);
  shade.position.set(0.05, LIE, 0.1);
  shade.renderOrder = -1;
  return shade;
}

/** The shade under Pip. It is not a part of him: it stays on the ground when he hops. */
function pipShade() {
  const shade = contactShade({ dark: DARK, around: AROUND });
  shade.scale.set(0.5, 1, 0.42);
  shade.renderOrder = -1;
  return shade;
}

/**
 * @param {ReturnType<typeof import('../engine/Engine.js').createEngine>} engine
 * @param {import('three').Object3D} pip
 */
export function createLight(engine, pip) {
  const { renderer } = engine;
  const figures = createRichLight({ shade: SHADE, ground: GROUND, rim: RIM }, { renderer });
  const ground = createRichLight({ shade: ON_GROUND, rim: RIM }, { renderer });
  let worn = false;
  /**
   * Not before a quality asks for it: a material that wears it draws a little slower, also with it off, and
   * Battery saver need not pay that. Chosen later, it takes new programs, as the shadows do then.
   */
  function wear() {
    if (worn) return;
    worn = true;
    figures.wear(plainMaterial);
    figures.wear(pip);
    ground.wear(sceneryMaterial);
  }
  const shade = pipShade();
  return {
    /** To be put in the scene. */
    shade,
    /** @param {string} preset */
    show(preset) {
      const on = preset !== 'saver';
      if (on) wear();
      figures.show(on);
      ground.show(on);
      const line = on ? LINE : PLAIN;
      actorInk.uniforms.uThickness.value = line.width;
      actorInk.uniforms.uDark.value = line.dark;
      shade.visible = on;
    },
    /** The shade under Pip goes where he goes. */
    follow() {
      shade.position.set(pip.position.x + 0.03, LIE + 0.002, pip.position.z + 0.02);
    },
  };
}
