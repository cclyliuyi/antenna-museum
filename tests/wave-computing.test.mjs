import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/previews/wave-computing-math.js';

const wc = globalThis.__WAVE_COMPUTING_MATH;

test('wave-computing math exports core constants and simulators', () => {
  assert.ok(wc, 'globalThis.__WAVE_COMPUTING_MATH should be defined');
  assert.equal(wc.N_META, 64);
  assert.ok(wc.LATENCY_NS > 0.5 && wc.LATENCY_NS < 1.5, '28 GHz bench latency ~0.86 ns');
});

test('matvec mode physically reproduces all 4x4 kernels with >99% fidelity', () => {
  const testInput = [0.9, 0.3, 0.7, 0.1];
  for (const kernelId of ['hadamard', 'gradient', 'smooth', 'routing']) {
    const res = wc.simulateMatvec({ kernelId, inputs: testInput, apertureEnabled: true, phaseNoiseDeg: 0, includeField: false });
    assert.ok(res.accuracyPct > 99.0, `${kernelId} accuracy should exceed 99%, got ${res.accuracyPct}`);
    for (let i = 0; i < 4; i++) {
      assert.ok(
        Math.abs(res.yWave[i] - res.yTarget[i]) < 0.02,
        `${kernelId} port ${i}: wave=${res.yWave[i]} target=${res.yTarget[i]}`
      );
    }
  }
});

test('matvec bypass degrades computation accuracy dramatically', () => {
  const testInput = [1.0, 0.0, 0.2, 0.8];
  const on = wc.simulateMatvec({ kernelId: 'routing', inputs: testInput, apertureEnabled: true, includeField: false });
  const off = wc.simulateMatvec({ kernelId: 'routing', inputs: testInput, apertureEnabled: false, includeField: false });
  assert.ok(on.accuracyPct > 99.0);
  assert.ok(off.accuracyPct < 75.0, `bypass accuracy should collapse, got ${off.accuracyPct}`);
});

test('spatial differentiation detects exact double edges of rect pulse and single edge of step', () => {
  const rectRes = wc.simulateDiff({ waveformId: 'rect', apertureEnabled: true, includeField: false });
  assert.equal(rectRes.edgeIndices.length, 2, `rect should yield 2 edge peaks, got ${rectRes.edgeIndices}`);
  // Edges around 30% (~19) and 70% (~45) of N=64
  assert.ok(Math.abs(rectRes.edgeIndices[0] - 19) <= 2);
  assert.ok(Math.abs(rectRes.edgeIndices[1] - 45) <= 2);
  assert.ok(rectRes.accuracyPct > 85);

  const stepRes = wc.simulateDiff({ waveformId: 'step', apertureEnabled: true, includeField: false });
  assert.equal(stepRes.edgeIndices.length, 1, `step should yield 1 edge peak, got ${stepRes.edgeIndices}`);
  assert.ok(Math.abs(stepRes.edgeIndices[0] - 32) <= 2);
});

test('physical Fourier lens focuses single-tone tilted wave onto exact spatial frequency bin', () => {
  for (const freq of [-5, 3, 6]) {
    const res = wc.simulateFFT({ signalId: 'single', spatialFreq: freq, apertureEnabled: true, includeField: false });
    assert.equal(res.peakFreqBin, freq, `expected focal peak at bin ${freq}, got ${res.peakFreqBin}`);
    assert.ok(res.accuracyPct > 95, `FFT lens fidelity should exceed 95%, got ${res.accuracyPct}`);
  }
  const off = wc.simulateFFT({ signalId: 'single', spatialFreq: 5, apertureEnabled: false, includeField: false });
  assert.ok(off.accuracyPct < 60, `bypassing quadratic lens should blur focal spectrum, got ${off.accuracyPct}`);
});

test('coherent wave-interference logic gates pass all 4 truth-table rows for AND, OR, XOR', () => {
  for (const gateId of ['XOR', 'AND', 'OR']) {
    const res = wc.simulateLogic({ gateId, bitA: 1, bitB: 1, apertureEnabled: true, includeField: false });
    assert.equal(res.passCount, 4, `${gateId} must satisfy all 4 truth-table rows`);
    assert.equal(res.accuracyPct, 100);
    if (gateId === 'XOR') {
      // Destructive interference at (1,1) -> near-zero power!
      assert.ok(res.power < 0.01, `XOR(1,1) should destructively cancel, power=${res.power}`);
      assert.equal(res.outputBit, 0);
    }
    if (gateId === 'AND') {
      // Constructive interference at (1,1) -> ~1.0 power
      assert.ok(res.power > 0.95, `AND(1,1) should constructively add, power=${res.power}`);
      assert.equal(res.outputBit, 1);
    }
  }
});
