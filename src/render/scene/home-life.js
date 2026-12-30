/**
 * @file What lives round the house of the start screen: butterflies that go from flower to flower and a snail
 * along the path (pips-engine's `world/life/`), in the places where they belong. Never during a round: there
 * nothing moves but the street and Pip.
 */

import { Group } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { snail } from 'pips-engine/world/life/snails.js';
import { CITIES, TOWNS, VILLAGES } from '../places/index.js';

/** Where it is too cold, too dry, at sea or on the moon for them. */
const NONE = new Set([VILLAGES.christmas, VILLAGES.igloos, VILLAGES.desert, VILLAGES.beach, VILLAGES.pirates, VILLAGES.moon,
  TOWNS.winter, CITIES.tram, CITIES.harbour]);
/** They are flat drawings: turned up to the camera as the number plates are. */
const TIP = -0.3;
/** Where a butterfly sits: on the roof, the window box, the letter box and in the grass before the path. */
const SPOTS = /** @type {[number, number][]} */ ([[-1.15, 1.75], [1.35, 1.2], [-1.45, 0.35], [1.75, 0.2], [-0.75, 2.3], [1.5, 2.05]]);

/** Laid over the colours of the snail: its skin becomes pink and its shell red. */
const PINK = /** @type {const} */ ([1, 0.36, 1.25]);

export function createHomeLife() {
  const group = new Group();
  const flying = butterflies({ spots: SPOTS, kinds: [0, 1], size: 0.85, seed: 3 });
  flying.object.position.z = 1.15;
  const creeping = snail({ size: 1.15, seed: 2 });
  creeping.object.position.set(-1.62, 0.02, 2.45);
  // The sandy skin of the engine's snail is the colour of our paths: here it is pink.
  creeping.object.material.color.setRGB(...PINK);
  for (const { object } of [flying, creeping]) {
    object.rotation.x = TIP;
    group.add(object);
  }
  group.visible = false;
  let time = 0;
  return {
    group,
    /** @param {import('../places/village.js').Place | null} look the place of the start screen; null in a round */
    show(look) { group.visible = look !== null && !NONE.has(look); },
    /** @param {number} dt seconds @param {boolean} calm */
    update(dt, calm) {
      if (!group.visible) return;
      time += dt;
      flying.update(time, calm);
      creeping.update(time, calm);
    },
    dispose() {
      flying.dispose();
      creeping.dispose();
    },
  };
}
