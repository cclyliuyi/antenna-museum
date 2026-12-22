// Pure physics & signal-processing math for NO.174 Non-Uniform Long/Short-Baseline
// Microstrip Patch Interferometer Direction-Finding (DF) Array.
// Works both in browser (window.__DF_INTERFEROMETER_MATH) and Node ESM tests.
(function (root) {
  const PATCH_POSITIONS_LAMBDA = [0, 0.48, 1.44, 2.88, 4.80];

  function degToRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function radToDeg(rad) {
    return (rad * 180) / Math.PI;
  }

  // Wrap phase angle in radians to (-PI, PI]
  function wrapRad(rad) {
    let r = ((rad + Math.PI) % (2 * Math.PI));
    if (r < 0) r += 2 * Math.PI;
    return r - Math.PI;
  }

  function wrapDeg(deg) {
    return radToDeg(wrapRad(degToRad(deg)));
  }

  // Deterministic pseudo-noise per channel for reproducible interactive phase jitter
  function channelNoiseRad(index, noiseStdDeg, seed) {
    if (!noiseStdDeg) return 0;
    const x = Math.sin((index + 1) * 12.9898 + (seed || 0) * 78.233) * 43758.5453;
    const u1 = x - Math.floor(x);
    const y = Math.sin((index + 1) * 93.9898 + (seed || 0) * 19.191) * 24634.6345;
    const u2 = y - Math.floor(y);
    // Approximate Gaussian in [-2.2, 2.2]
    const g = (u1 + u2 - 1) * 1.85;
    return degToRad(g * noiseStdDeg);
  }

  // Compute all periodic azimuth angle candidates (in degrees) consistent with a
  // measured wrapped phase difference dPhiRad across a single baseline dLambda.
  function baselineCandidatesDeg(dPhiRad, dLambda, maxAngleDeg = 75) {
    if (dLambda <= 0) return [];
    const maxSin = Math.sin(degToRad(maxAngleDeg));
    const baseRatio = dPhiRad / (2 * Math.PI);
    const maxM = Math.ceil(dLambda * maxSin + 1);
    const out = [];
    for (let m = -maxM; m <= maxM; m++) {
      const s = (baseRatio + m) / dLambda;
      if (Math.abs(s) <= maxSin) {
        out.push({ m, angleDeg: radToDeg(Math.asin(s)) });
      }
    }
    out.sort((a, b) => a.angleDeg - b.angleDeg);
    return out;
  }

  // Full interferometer simulation for a given true azimuth angle, active patch mask, and noise.
  function simulateInterferometer({
    trueAngleDeg = 22,
    activeMask = [true, true, true, true, true],
    noiseStdDeg = 0,
    noiseSeed = 1,
    scanMinDeg = -70,
    scanMaxDeg = 70,
    scanStepDeg = 0.5,
  } = {}) {
    const sinTrue = Math.sin(degToRad(trueAngleDeg));
    const channels = PATCH_POSITIONS_LAMBDA.map((posLambda, idx) => {
      const truePhaseRad = 2 * Math.PI * posLambda * sinTrue;
      const noiseRad = channelNoiseRad(idx, noiseStdDeg, noiseSeed);
      const measPhaseRad = wrapRad(truePhaseRad + noiseRad);
      return {
        index: idx,
        label: `P${idx + 1}`,
        posLambda,
        active: Boolean(activeMask[idx]),
        truePhaseRad,
        truePhaseDeg: radToDeg(truePhaseRad),
        measPhaseRad,
        measPhaseDeg: radToDeg(measPhaseRad),
        noiseDeg: radToDeg(noiseRad),
      };
    });

    const activeChannels = channels.filter((c) => c.active);
    const ref = activeChannels.length > 0 ? activeChannels[0] : null;

    // Relative measured phases wrt first active element
    const relPhases = activeChannels.map((c) => ({
      ...c,
      dLambda: +(c.posLambda - ref.posLambda).toFixed(4),
      dPhiRad: wrapRad(c.measPhaseRad - ref.measPhaseRad),
      dPhiDeg: wrapDeg(c.measPhaseDeg - ref.measPhaseDeg),
    }));

    // Pairwise baseline summary (shortest & longest active baselines)
    const pairs = [];
    for (let i = 0; i < activeChannels.length; i++) {
      for (let j = i + 1; j < activeChannels.length; j++) {
        const a = activeChannels[i];
        const b = activeChannels[j];
        const dLambda = +(b.posLambda - a.posLambda).toFixed(4);
        const dPhiRad = wrapRad(b.measPhaseRad - a.measPhaseRad);
        const candidates = baselineCandidatesDeg(dPhiRad, dLambda, 75);
        pairs.push({
          from: a.label,
          to: b.label,
          fromIdx: a.index,
          toIdx: b.index,
          dLambda,
          dPhiRad,
          dPhiDeg: radToDeg(dPhiRad),
          unambiguous: dLambda <= 0.5,
          candidates,
        });
      }
    }
    pairs.sort((a, b) => a.dLambda - b.dLambda);
    const shortestPair = pairs.length > 0 ? pairs[0] : null;
    const longestPair = pairs.length > 0 ? pairs[pairs.length - 1] : null;

    // Correlative interferometer spatial spectrum across [scanMinDeg, scanMaxDeg]
    // P(theta) = | (1/M) sum_{k in active} exp(j * (measPhase_k - 2*pi*x_k*sin(theta))) |
    const spectrum = [];
    let bestAngleDeg = 0;
    let bestScore = -1;
    const M = activeChannels.length;

    for (let a = scanMinDeg; a <= scanMaxDeg + 1e-9; a += scanStepDeg) {
      const ang = Math.round(a * 100) / 100;
      let score = 0;
      if (M >= 2) {
        const s = Math.sin(degToRad(ang));
        let re = 0;
        let im = 0;
        for (let k = 0; k < M; k++) {
          const ch = activeChannels[k];
          const err = ch.measPhaseRad - 2 * Math.PI * ch.posLambda * s;
          re += Math.cos(err);
          im += Math.sin(err);
        }
        score = Math.hypot(re, im) / M;
      } else if (M === 1) {
        score = 1;
      }
      spectrum.push({ angleDeg: ang, score });
      if (score > bestScore) {
        bestScore = score;
        bestAngleDeg = ang;
      }
    }

    // Detect secondary peaks (grating lobes / ambiguities) above 0.85 * bestScore
    const peaks = [];
    for (let i = 1; i < spectrum.length - 1; i++) {
      const prev = spectrum[i - 1].score;
      const cur = spectrum[i].score;
      const next = spectrum[i + 1].score;
      if (cur >= prev && cur > next && cur >= 0.82 * bestScore) {
        peaks.push(spectrum[i]);
      }
    }

    const ambiguous = M < 2 || peaks.length > 1;
    // Progressive long/short disambiguation estimate (when shortest <= 0.5 lambda and longest > shortest)
    let disambiguatedAngleDeg = null;
    if (shortestPair && shortestPair.unambiguous && shortestPair.candidates.length === 1 && longestPair) {
      const coarse = shortestPair.candidates[0].angleDeg;
      let nearest = longestPair.candidates[0];
      let minDist = Infinity;
      for (const cand of longestPair.candidates) {
        const d = Math.abs(cand.angleDeg - coarse);
        if (d < minDist) {
          minDist = d;
          nearest = cand;
        }
      }
      disambiguatedAngleDeg = nearest ? nearest.angleDeg : coarse;
    }

    // Refine final angle via fine local search around bestScore peak (if unambiguous)
    const estimatedAngleDeg = M >= 2 ? bestAngleDeg : null;
    const errorDeg = estimatedAngleDeg == null ? null : Math.abs(estimatedAngleDeg - trueAngleDeg);

    return {
      trueAngleDeg,
      activeCount: M,
      channels,
      relPhases,
      pairs,
      shortestPair,
      longestPair,
      spectrum,
      peaks,
      ambiguous,
      estimatedAngleDeg,
      disambiguatedAngleDeg,
      errorDeg,
    };
  }

  const api = {
    PATCH_POSITIONS_LAMBDA,
    degToRad,
    radToDeg,
    wrapRad,
    wrapDeg,
    baselineCandidatesDeg,
    simulateInterferometer,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.__DF_INTERFEROMETER_MATH = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
