/** @file Every letter box. A box knows nothing of the house beside it, so every village can have every box. */

import { beehive, birdhouse, cat, fish, frog, owl, snail } from './animals.js';
import { apple, boot, cactus, pumpkin, stump, toadstool } from './garden.js';
import { chest, classic, milkcan, pillar, present, teapot } from './things.js';
import { lighthouse, robot, rocket, snowman, tower } from './wonders.js';

/** @type {Record<string, import('./kit.js').Box>} */
export const BOXES = {
  classic, pillar, birdhouse, toadstool, frog, owl, robot, rocket, chest, pumpkin, teapot, boot,
  beehive, fish, tower, stump, present, snail, cactus, milkcan, apple, lighthouse, snowman, cat,
};
