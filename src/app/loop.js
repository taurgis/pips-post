/** @file The frame loop. It stops while the page is hidden, and draws only as often as what moves needs. */

import { createPace } from 'pips-engine/look/pace.js';

/**
 * @param {Object} hooks
 * @param {(dt: number, lively: boolean) => void} hooks.draw `dt`: seconds since the last picture
 * @param {() => { lively: boolean, calm: boolean }} hooks.motion
 * @param {() => number} hooks.beat ms between two moving pictures, as `engine.beat` says
 */
export function createLoop({ draw, motion, beat }) {
  const pace = createPace();
  let frame = 0;
  function tick(now) {
    frame = window.requestAnimationFrame(tick);
    const { lively, calm } = motion();
    const dt = pace.frame(now, { lively, calm, beat: beat() });
    if (dt !== null) draw(dt, lively);
  }
  function run() {
    if (frame || document.hidden) return;
    pace.reset(window.performance.now());
    frame = window.requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      run();
      return;
    }
    window.cancelAnimationFrame(frame);
    frame = 0;
  });
  return {
    start: run,
    /** The next frame is drawn, whatever moves: something changed while everything stood still. */
    redraw: () => pace.reset(window.performance.now()),
  };
}
