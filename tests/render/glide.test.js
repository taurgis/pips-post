import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera } from 'three';
import { createGlide, fitCamera } from '../../src/render/scene/fit.js';

const HOUSES = [[-3.5, 0, 2.7], [3.5, 0, 2.7], [-3.5, 3, -0.2], [3.5, 3, -0.2]];
const TALL = { left: 8, top: 80, right: 367, bottom: 470 };
const SHORT = { left: 8, top: 80, right: 367, bottom: 240, whole: true };

function view() {
  const camera = new PerspectiveCamera(22, 1, 1, 200);
  const fit = (room) => () => fitCamera(camera, HOUSES, room, 375, 667);
  const now = () => [...camera.position.toArray(), camera.view.offsetX, camera.view.offsetY];
  return { camera, fit, now, glide: createGlide(camera) };
}

test('a soft fit starts where the view was and ends where a plain fit puts it', () => {
  const { fit, now, glide } = view();
  fit(SHORT)();
  const short = now();
  glide.to(fit(TALL), false);
  const tall = now();
  assert.equal(glide.busy, false);
  glide.to(fit(SHORT), true);
  assert.deepEqual(now(), tall);
  glide.step(0.2);
  assert.ok(glide.busy);
  assert.notDeepEqual(now(), tall);
  assert.notDeepEqual(now(), short);
  glide.step(0.3);
  assert.equal(glide.busy, false);
  now().forEach((value, i) => assert.ok(Math.abs(value - short[i]) < 1e-6));
});

test('a plain fit on the way there does not make the view jump', () => {
  const { fit, now, glide } = view();
  glide.to(fit(TALL), false);
  glide.to(fit(SHORT), true);
  glide.step(0.2);
  const half = now();
  glide.to(fit(SHORT), false);
  now().forEach((value, i) => assert.ok(Math.abs(value - half[i]) < 1e-6));
  assert.ok(glide.busy);
  glide.stop();
  assert.equal(glide.busy, false);
});

test('the first fit has nowhere to come from', () => {
  const { fit, glide } = view();
  glide.to(fit(TALL), true);
  assert.equal(glide.busy, false);
});
