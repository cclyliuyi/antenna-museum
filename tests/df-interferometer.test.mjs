import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/previews/df-interferometer-math.js';

const df = globalThis.__DF_INTERFEROMETER_MATH;

test('short baseline (0.48 lambda) produces exactly 1 unambiguous candidate across FOV', () => {
  const res = df.simulateInterferometer({
    trueAngleDeg: 28,
    activeMask: [true, true, false, false, false],
    noiseStdDeg: 0,
  });
  assert.equal(res.shortestPair.dLambda, 0.48);
  assert.equal(res.shortestPair.unambiguous, true);
  assert.equal(res.shortestPair.candidates.length, 1);
  assert.ok(Math.abs(res.shortestPair.candidates[0].angleDeg - 28) < 0.05);
  assert.equal(res.ambiguous, false);
});

test('long baseline alone (P1 + P5 = 4.80 lambda) exhibits severe phase ambiguity (multiple equal peaks)', () => {
  const res = df.simulateInterferometer({
    trueAngleDeg: 28,
    activeMask: [true, false, false, false, true],
    noiseStdDeg: 0,
  });
  assert.equal(res.longestPair.dLambda, 4.8);
  assert.equal(res.longestPair.unambiguous, false);
  assert.ok(res.longestPair.candidates.length >= 7, `expected >=7 ambiguous candidates, got ${res.longestPair.candidates.length}`);
  assert.equal(res.ambiguous, true);
  assert.ok(res.peaks.length >= 7, `expected >=7 equal spectrum peaks, got ${res.peaks.length}`);
});

test('full 5-element non-uniform array resolves ambiguity and estimates true azimuth accurately under noise', () => {
  const res = df.simulateInterferometer({
    trueAngleDeg: -34,
    activeMask: [true, true, true, true, true],
    noiseStdDeg: 8,
    noiseSeed: 3,
  });
  assert.equal(res.ambiguous, false);
  assert.equal(res.peaks.length, 1);
  assert.ok(res.errorDeg < 1.2, `expected <1.2 deg error with 5 elements, got ${res.errorDeg}`);
  assert.ok(Math.abs(res.disambiguatedAngleDeg - -34) < 1.5);
});

test('fewer than 2 active patches reports insufficient baseline without crashing', () => {
  const res = df.simulateInterferometer({
    trueAngleDeg: 15,
    activeMask: [true, false, false, false, false],
  });
  assert.equal(res.activeCount, 1);
  assert.equal(res.ambiguous, true);
  assert.equal(res.estimatedAngleDeg, null);
});
