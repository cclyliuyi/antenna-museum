import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/previews/transition-math.js';

const {
  smoothstep,
  mixRgb,
  computeHoverKinematics,
} = globalThis.__ANTENNA_TRANSITION;

test('smoothstep respects boundaries and monotonicity', () => {
  assert.equal(smoothstep(0.2, 0.8, 0.0), 0);
  assert.equal(smoothstep(0.2, 0.8, 0.2), 0);
  assert.ok(Math.abs(smoothstep(0.2, 0.8, 0.5) - 0.5) < 1e-12);
  assert.equal(smoothstep(0.2, 0.8, 0.8), 1);
  assert.equal(smoothstep(0.2, 0.8, 1.5), 1);
});

test('hover kinematics lock pose and hide overlays during initial crossfade', () => {
  const k0 = computeHoverKinematics(0, { spinRate: 0.82 });
  assert.equal(k0.enter, 0);
  assert.equal(k0.spinDelta, 0);
  assert.equal(k0.bobEase, 0);
  assert.equal(k0.pointerEase, 0);
  assert.equal(k0.hudAlpha, 0);

  const kHold = computeHoverKinematics(0.14, { spinRate: 0.82 });
  assert.equal(kHold.enter, 0);
  assert.equal(kHold.spinDelta, 0);
});

test('hover kinematics ease angular velocity smoothly from zero without jump', () => {
  const dt = 0.01;
  const kA = computeHoverKinematics(0.16, { spinRate: 0.8 });
  const kB = computeHoverKinematics(0.16 + dt, { spinRate: 0.8 });
  const initialVel = (kB.spinDelta - kA.spinDelta) / dt;
  assert.ok(initialVel >= 0 && initialVel < 0.02, `expected near-zero initial velocity, got ${initialVel}`);

  const kLateA = computeHoverKinematics(3.0, { spinRate: 0.8 });
  const kLateB = computeHoverKinematics(3.0 + dt, { spinRate: 0.8 });
  const steadyVel = (kLateB.spinDelta - kLateA.spinDelta) / dt;
  assert.ok(Math.abs(steadyVel - 0.8) < 0.02, `expected steady velocity ~0.8, got ${steadyVel}`);
  assert.equal(kLateA.enter, 1);
  assert.equal(kLateA.hudAlpha, 1);
});

test('yawSwing mode starts at zero and stays bounded', () => {
  const k0 = computeHoverKinematics(0.1, { yawSwing: 0.4, swingRate: 0.6 });
  assert.equal(k0.spinDelta, 0);
  for (let t = 0; t <= 10; t += 0.2) {
    const k = computeHoverKinematics(t, { yawSwing: 0.4, swingRate: 0.6 });
    assert.ok(Math.abs(k.spinDelta) <= 0.4001);
  }
});

test('mixRgb interpolates physical metal color to heatmap cleanly', () => {
  assert.deepEqual(mixRgb([196, 114, 64], [226, 48, 38], 0), [196, 114, 64]);
  assert.deepEqual(mixRgb([196, 114, 64], [226, 48, 38], 1), [226, 48, 38]);
  assert.deepEqual(mixRgb([100, 100, 100], [200, 150, 50], 0.5), [150, 125, 75]);
});
