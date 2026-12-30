/** @file The rounded block that every place and the letter box are built from. */

import { box, soft } from 'pips-engine/look/geo.js';

const DETAIL = { box: 1 };

/** A rounded block. @param {number[]} c its middle @param {number[]} size @param {number} radius @param {string} colour */
export const block = (c, size, radius, colour) => box({ c, size, radius, detail: DETAIL }, soft(colour));
