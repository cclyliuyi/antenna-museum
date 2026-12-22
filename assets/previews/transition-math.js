// Pure hover-entry transition kinematics & color blending helpers.
// Used by the 3D hover preview engine and verified via node:test.
(function (root) {
  function clamp01(x) {
    return x <= 0 ? 0 : x >= 1 ? 1 : x;
  }

  function smoothstep(edge0, edge1, x) {
    if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function mixRgb(a, b, t) {
    const k = clamp01(t);
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
    ];
  }

  /**
   * Computes smooth, zero-jump entry kinematics for a 3D hover preview.
   * - During [0, holdSec], the model stays locked at its cover-matched pose
   *   with zero angular velocity and pure physical hardware (enter = 0).
   * - After holdSec, spin velocity eases smoothly from 0 (C1 continuous),
   *   and physics overlays (currents, aperture E-field, beams) bloom in.
   */
  function computeHoverKinematics(elapsed, cfg) {
    const t = Math.max(0, Number(elapsed) || 0);
    const holdSec = cfg && cfg.holdSec != null ? cfg.holdSec : 0.16;
    const spinTau = cfg && cfg.spinTau != null ? cfg.spinTau : 0.52;
    const spinRate = cfg && cfg.spinRate != null ? cfg.spinRate : 0.72;
    const yawSwing = cfg && cfg.yawSwing != null ? cfg.yawSwing : null;
    const swingRate = cfg && cfg.swingRate != null ? cfg.swingRate : 0.55;

    const u = Math.max(0, t - holdSec);
    const enter = smoothstep(0.18, 0.78, t);
    const bobEase = smoothstep(0.18, 0.96, t);
    const pointerEase = smoothstep(0.28, 1.05, t);
    const hudAlpha = smoothstep(0.30, 0.76, t);

    let spinDelta = 0;
    if (yawSwing != null) {
      spinDelta = Math.sin(u * swingRate) * yawSwing * bobEase;
    } else if (u > 0) {
      // Integral of spinRate * (1 - exp(-s / spinTau)) from 0 to u:
      // At u = 0, both spinDelta = 0 and d(spinDelta)/du = 0.
      spinDelta = spinRate * (u - spinTau * (1 - Math.exp(-u / spinTau)));
    }

    const pitchBob = Math.sin(u * 0.55) * 0.065 * bobEase;
    const pitchDrift = (cfg && cfg.pitchDrift ? cfg.pitchDrift : 0) * bobEase;
    const yawDrift = (cfg && cfg.yawDrift ? cfg.yawDrift : 0) * bobEase;

    return {
      enter,
      bobEase,
      pointerEase,
      hudAlpha,
      spinDelta,
      pitchBob,
      pitchDrift,
      yawDrift,
    };
  }

  const api = {
    clamp01,
    smoothstep,
    mixRgb,
    computeHoverKinematics,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.__ANTENNA_TRANSITION = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
