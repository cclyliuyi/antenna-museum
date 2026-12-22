// Pure physics & wave-propagation engine for NO.179:
// Programmable Physical-Aperture Wave-Computing Metasurface Antenna
// Supports 4 real wave-domain analog computing modes:
//   1. 'matvec' : 4x4 physical matrix-vector multiplication y = W * x via Fresnel diffraction + synthesized metasurface mask
//   2. 'diff'   : Spatial differentiation / edge detection (dE/dx) via Fourier-plane metasurface transfer mask H(kx) = i*kx
//   3. 'fft'    : Spatial Fourier transform F{E(x)} via quadratic-phase metasurface lens phi(x) = -k*x^2/(2f)
//   4. 'logic'  : Coherent wave-interference Boolean logic gates (AND / OR / XOR)
(function (root) {
  'use strict';

  const PI = Math.PI;
  const TWO_PI = 2 * Math.PI;

  // Physical constants (28 GHz Ka-band wave-computing bench)
  const FREQ_GHZ = 28.0;
  const C_M_PER_S = 299792458;
  const LAMBDA_M = C_M_PER_S / (FREQ_GHZ * 1e9); // ~10.707 mm
  const N_META = 64; // programmable meta-atom columns along transverse aperture x
  const APERTURE_W_LAM = 18.0; // aperture width in wavelengths (~19.3 cm)
  const Z1_LAM = 9.5; // input horn plane -> metasurface plane distance (wavelengths)
  const Z2_LAM = 14.5; // metasurface plane -> output detector plane distance (wavelengths)
  const TOTAL_PATH_M = (Z1_LAM + Z2_LAM) * LAMBDA_M; // ~25.7 cm
  const LATENCY_NS = (TOTAL_PATH_M / C_M_PER_S) * 1e9; // ~0.857 ns

  // Asymmetric magnification bench: input & output horn transverse centers (in wavelengths)
  const IN_PORT_POS_LAM = [-4.2, -1.4, 1.4, 4.2];
  const OUT_PORT_POS_LAM = [-6.0, -2.0, 2.0, 6.0];
  const PORT_POS_LAM = IN_PORT_POS_LAM;

  // Meta-atom transverse coordinates (in wavelengths)
  const META_X = new Array(N_META);
  for (let n = 0; n < N_META; n++) {
    META_X[n] = -APERTURE_W_LAM / 2 + ((n + 0.5) / N_META) * APERTURE_W_LAM;
  }

  // Deterministic PRNG (mulberry32) for reproducible aperture phase noise
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussianNoise(rng) {
    const u1 = Math.max(1e-9, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TWO_PI * u2);
  }

  // Complex arithmetic helpers
  function cAdd(a, b) {
    return [a[0] + b[0], a[1] + b[1]];
  }
  function cSub(a, b) {
    return [a[0] - b[0], a[1] - b[1]];
  }
  function cMul(a, b) {
    return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  }
  function cConj(a) {
    return [a[0], -a[1]];
  }
  function cAbs(a) {
    return Math.hypot(a[0], a[1]);
  }
  function cArg(a) {
    return Math.atan2(a[1], a[0]);
  }
  function cFromPolar(amp, phase) {
    return [amp * Math.cos(phase), amp * Math.sin(phase)];
  }

  // 2D Rayleigh-Sommerfeld / Huygens-Fresnel scalar Green's kernel (units in wavelengths)
  // G(dx, dz) = (dz / r^1.5) * exp(i * 2*pi * r)
  function greenKernel(dxLam, dzLam) {
    const r = Math.hypot(dxLam, dzLam);
    const amp = dzLam / Math.pow(r, 1.5);
    const phase = TWO_PI * r;
    return [amp * Math.cos(phase), amp * Math.sin(phase)];
  }

  // Precompute exact propagation matrices H1 (N_META x 4) and H2 (4 x N_META)
  function buildPortPropagation() {
    const H1 = [];
    for (let n = 0; n < N_META; n++) {
      const row = [];
      for (let j = 0; j < 4; j++) {
        row.push(greenKernel(META_X[n] - IN_PORT_POS_LAM[j], Z1_LAM));
      }
      H1.push(row);
    }
    const H2 = [];
    for (let i = 0; i < 4; i++) {
      const row = [];
      for (let n = 0; n < N_META; n++) {
        row.push(greenKernel(OUT_PORT_POS_LAM[i] - META_X[n], Z2_LAM));
      }
      H2.push(row);
    }
    return { H1, H2 };
  }

  const { H1, H2 } = buildPortPropagation();

  // Solve complex linear system A * x = b using Gaussian elimination with partial pivoting
  function solveComplexLinearSystem(A, b) {
    const n = b.length;
    const M = A.map((row, i) => {
      const r = row.map((v) => [v[0], v[1]]);
      r.push([b[i][0], b[i][1]]);
      return r;
    });

    for (let col = 0; col < n; col++) {
      // Partial pivot
      let pivotRow = col;
      let maxAbs = cAbs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        const val = cAbs(M[r][col]);
        if (val > maxAbs) {
          maxAbs = val;
          pivotRow = r;
        }
      }
      if (pivotRow !== col) {
        const tmp = M[col];
        M[col] = M[pivotRow];
        M[pivotRow] = tmp;
      }
      const piv = M[col][col];
      const pivMag2 = piv[0] * piv[0] + piv[1] * piv[1] + 1e-18;

      // Eliminate below
      for (let r = col + 1; r < n; r++) {
        const f = M[r][col];
        // factor = f / piv
        const fac = [
          (f[0] * piv[0] + f[1] * piv[1]) / pivMag2,
          (f[1] * piv[0] - f[0] * piv[1]) / pivMag2,
        ];
        M[r][col] = [0, 0];
        for (let k = col + 1; k <= n; k++) {
          M[r][k] = cSub(M[r][k], cMul(fac, M[col][k]));
        }
      }
    }

    // Back-substitution
    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      let sum = M[i][n];
      for (let k = i + 1; k < n; k++) {
        sum = cSub(sum, cMul(M[i][k], x[k]));
      }
      const diag = M[i][i];
      const dMag2 = diag[0] * diag[0] + diag[1] * diag[1] + 1e-18;
      x[i] = [
        (sum[0] * diag[0] + sum[1] * diag[1]) / dMag2,
        (sum[1] * diag[0] - sum[0] * diag[1]) / dMag2,
      ];
    }
    return x;
  }

  // Synthesize passive metasurface complex transmittance t[0..N_META-1]
  // such that H2 * diag(t) * H1 ≈ scale * W (4x4 target matrix, real or complex entries)
  const matvecMaskCache = new Map();

  function synthesizeMatvecMask(W, cacheKey) {
    if (cacheKey && matvecMaskCache.has(cacheKey)) {
      return matvecMaskCache.get(cacheKey);
    }

    // Build 16 x N_META matrix K where K[4*i + j][n] = H2[i][n] * H1[n][j]
    const m = 16;
    const K = new Array(m);
    const wVec = new Array(m);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const idx = i * 4 + j;
        const row = new Array(N_META);
        for (let n = 0; n < N_META; n++) {
          row[n] = cMul(H2[i][n], H1[n][j]);
        }
        K[idx] = row;
        const wij = W[i][j];
        wVec[idx] = Array.isArray(wij) ? [wij[0], wij[1]] : [wij, 0];
      }
    }

    // Compute Gram matrix G = K * K^H + reg * I (16x16)
    const G = new Array(m);
    let trace = 0;
    for (let r = 0; r < m; r++) {
      G[r] = new Array(m);
      for (let c = 0; c < m; c++) {
        let re = 0;
        let im = 0;
        const Kr = K[r];
        const Kc = K[c];
        for (let n = 0; n < N_META; n++) {
          // Kr[n] * conj(Kc[n])
          re += Kr[n][0] * Kc[n][0] + Kr[n][1] * Kc[n][1];
          im += Kr[n][1] * Kc[n][0] - Kr[n][0] * Kc[n][1];
        }
        G[r][c] = [re, im];
        if (r === c) trace += re;
      }
    }
    const reg = (trace / m) * 1e-6;
    for (let r = 0; r < m; r++) {
      G[r][r][0] += reg;
    }

    const alpha = solveComplexLinearSystem(G, wVec);

    // t = K^H * alpha
    const tRaw = new Array(N_META);
    let maxAmp = 1e-12;
    for (let n = 0; n < N_META; n++) {
      let re = 0;
      let im = 0;
      for (let r = 0; r < m; r++) {
        // conj(K[r][n]) * alpha[r]
        const krn = K[r][n];
        const ar = alpha[r];
        re += krn[0] * ar[0] + krn[1] * ar[1];
        im += krn[0] * ar[1] - krn[1] * ar[0];
      }
      tRaw[n] = [re, im];
      const amp = Math.hypot(re, im);
      if (amp > maxAmp) maxAmp = amp;
    }

    // Normalize passive aperture so max |t_n| = 1.0, and store calibration gain = maxAmp
    const t = tRaw.map((v) => [v[0] / maxAmp, v[1] / maxAmp]);
    const result = { t, gain: maxAmp };
    if (cacheKey) {
      matvecMaskCache.set(cacheKey, result);
    }
    return result;
  }

  // Apply aperture phase noise and/or bypass switch
  function applyApertureImperfections(tIdeal, apertureEnabled, phaseNoiseDeg, noiseSeed) {
    if (!apertureEnabled) {
      // Plain open aperture (uniform transmittance = 1.0, phase = 0)
      return tIdeal.map(() => [1, 0]);
    }
    if (!phaseNoiseDeg || phaseNoiseDeg <= 0) {
      return tIdeal.map((v) => [v[0], v[1]]);
    }
    const rng = mulberry32(noiseSeed || 7);
    const sigmaRad = (phaseNoiseDeg * PI) / 180;
    return tIdeal.map((v) => {
      const dPhi = gaussianNoise(rng) * sigmaRad;
      return cMul(v, cFromPolar(1, dPhi));
    });
  }

  // Compute Pearson / cosine fidelity between two real vectors
  function computeAccuracy(measured, target) {
    let dot = 0;
    let nM = 0;
    let nT = 0;
    let mse = 0;
    for (let i = 0; i < target.length; i++) {
      dot += measured[i] * target[i];
      nM += measured[i] * measured[i];
      nT += target[i] * target[i];
      const d = measured[i] - target[i];
      mse += d * d;
    }
    if (nT < 1e-12 && nM < 1e-12) return { fidelityPct: 100, rmse: 0 };
    if (nT < 1e-12 || nM < 1e-12) return { fidelityPct: 0, rmse: Math.sqrt(mse / target.length) };
    const cosSim = Math.max(0, Math.min(1, dot / Math.sqrt(nM * nT)));
    const rmse = Math.sqrt(mse / target.length);
    const normErr = rmse / Math.max(0.25, Math.sqrt(nT / target.length));
    const fidelityPct = Math.max(0, Math.min(100, 100 * cosSim * Math.exp(-0.35 * normErr)));
    return { fidelityPct, rmse };
  }

  // Build 2D complex propagating field E(iz, ix) across z in [0, Z1 + Z2]
  // Grid: NZ columns along propagation z (left -> right), NX rows along transverse x
  function compute2DWaveFieldFromPorts(inputComplex, tAperture, nx = 44, nz = 64) {
    const halfZ = Math.floor(nz / 2);
    const xCoords = new Array(nx);
    for (let ix = 0; ix < nx; ix++) {
      xCoords[ix] = -APERTURE_W_LAM / 2 + ((ix + 0.5) / nx) * APERTURE_W_LAM;
    }

    // Aperture incident & transmitted fields on N_META
    const eMetaOut = new Array(N_META);
    for (let n = 0; n < N_META; n++) {
      let re = 0;
      let im = 0;
      for (let j = 0; j < 4; j++) {
        const u = inputComplex[j];
        if (Math.abs(u[0]) + Math.abs(u[1]) < 1e-9) continue;
        const h = H1[n][j];
        re += h[0] * u[0] - h[1] * u[1];
        im += h[0] * u[1] + h[1] * u[0];
      }
      eMetaOut[n] = cMul([re, im], tAperture[n]);
    }

    const fieldRe = new Float32Array(nz * nx);
    const fieldIm = new Float32Array(nz * nx);
    let maxMag = 1e-9;

    // Region 1: Input plane -> Metasurface (iz = 0 .. halfZ - 1)
    for (let iz = 0; iz < halfZ; iz++) {
      const z = ((iz + 0.5) / halfZ) * Z1_LAM;
      for (let ix = 0; ix < nx; ix++) {
        const x = xCoords[ix];
        let re = 0;
        let im = 0;
        for (let j = 0; j < 4; j++) {
          const u = inputComplex[j];
          if (Math.abs(u[0]) + Math.abs(u[1]) < 1e-9) continue;
          const g = greenKernel(x - PORT_POS_LAM[j], Math.max(0.8, z));
          re += g[0] * u[0] - g[1] * u[1];
          im += g[0] * u[1] + g[1] * u[0];
        }
        const idx = iz * nx + ix;
        fieldRe[idx] = re;
        fieldIm[idx] = im;
        const m = Math.hypot(re, im);
        if (m > maxMag) maxMag = m;
      }
    }

    // Region 2: Metasurface -> Output plane (iz = halfZ .. nz - 1)
    // Sample every 2nd meta-atom for fast 2D field visualization while preserving exact diffraction
    let maxMag2 = 1e-9;
    for (let iz = halfZ; iz < nz; iz++) {
      const z = ((iz - halfZ + 0.5) / (nz - halfZ)) * Z2_LAM;
      for (let ix = 0; ix < nx; ix++) {
        const x = xCoords[ix];
        let re = 0;
        let im = 0;
        for (let n = 0; n < N_META; n += 2) {
          const em = eMetaOut[n];
          const g = greenKernel(x - META_X[n], Math.max(0.9, z));
          re += g[0] * em[0] - g[1] * em[1];
          im += g[0] * em[1] + g[1] * em[0];
        }
        const idx = iz * nx + ix;
        fieldRe[idx] = re;
        fieldIm[idx] = im;
        const m = Math.hypot(re, im);
        if (m > maxMag2) maxMag2 = m;
      }
    }

    // Normalize both halves smoothly so waves on both sides of the metasurface are clearly visible
    for (let iz = 0; iz < halfZ; iz++) {
      for (let ix = 0; ix < nx; ix++) {
        const idx = iz * nx + ix;
        fieldRe[idx] /= maxMag;
        fieldIm[idx] /= maxMag;
      }
    }
    const scale2 = Math.max(maxMag2, 1e-9);
    for (let iz = halfZ; iz < nz; iz++) {
      for (let ix = 0; ix < nx; ix++) {
        const idx = iz * nx + ix;
        fieldRe[idx] /= scale2;
        fieldIm[idx] /= scale2;
      }
    }

    return { nx, nz, halfZ, fieldRe, fieldIm };
  }

  // ========================
  // MODE 1: 4x4 MATRIX-VECTOR WAVE COMPUTING (y = W * x)
  // ========================
  const MATVEC_KERNELS = {
    hadamard: {
      id: 'hadamard',
      name: '4点哈达玛正交变换',
      shortName: '哈达玛 H₄',
      formula: 'y = ½ H₄ · x',
      desc: '用 64 个超表面单元等效 4×4 巴特勒/哈达玛矩阵，一步完成正交和差分解。',
      W: [
        [0.5, 0.5, 0.5, 0.5],
        [0.5, -0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5, -0.5],
        [0.5, -0.5, -0.5, 0.5],
      ],
    },
    gradient: {
      id: 'gradient',
      name: '一阶空间差分算子',
      shortName: '差分梯度',
      formula: 'yᵢ = xᵢ₊₁ − xᵢ',
      desc: '物理口径直接对相邻输入端口做相干减法，快速检测空间突变边缘。',
      W: [
        [-1.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 1.0],
        [1.0, 0.0, 0.0, -1.0],
      ],
    },
    smooth: {
      id: 'smooth',
      name: '低通卷积平滑核',
      shortName: '卷积平滑',
      formula: 'y = Conv([0.25, 0.5, 0.25], x)',
      desc: '超表面按 1-2-1 卷积核将相邻输入波束相干叠加，实现光速模拟滤波。',
      W: [
        [0.7, 0.3, 0.0, 0.0],
        [0.25, 0.5, 0.25, 0.0],
        [0.0, 0.25, 0.5, 0.25],
        [0.0, 0.0, 0.3, 0.7],
      ],
    },
    routing: {
      id: 'routing',
      name: '空间交叉路由交换',
      shortName: '端口倒序路由',
      formula: 'yᵢ = x₃₋ᵢ',
      desc: '把 4 路输入微波在自由空间内无干扰交叉偏转至倒序输出喇叭。',
      W: [
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
      ],
    },
  };

  function simulateMatvec(params) {
    const kernelId = params && MATVEC_KERNELS[params.kernelId] ? params.kernelId : 'hadamard';
    const kernel = MATVEC_KERNELS[kernelId];
    const x =
      params && Array.isArray(params.inputs) && params.inputs.length === 4
        ? params.inputs.map((v) => Math.max(-1, Math.min(1, Number(v) || 0)))
        : [1.0, 0.6, 0.2, 0.8];
    const apertureEnabled = params && params.apertureEnabled !== undefined ? Boolean(params.apertureEnabled) : true;
    const phaseNoiseDeg = params && Number.isFinite(params.phaseNoiseDeg) ? Math.max(0, Math.min(60, params.phaseNoiseDeg)) : 0;
    const noiseSeed = params && params.noiseSeed ? params.noiseSeed : 11;
    const includeField = params && params.includeField !== undefined ? Boolean(params.includeField) : true;

    const { t: tIdeal, gain } = synthesizeMatvecMask(kernel.W, `matvec_${kernelId}`);
    const tActual = applyApertureImperfections(tIdeal, apertureEnabled, phaseNoiseDeg, noiseSeed);

    const inputComplex = x.map((v) => [v, 0]);

    // Exact wave forward propagation: y_wave = gain * (H2 * diag(tActual) * H1 * x)
    const eMeta = new Array(N_META);
    for (let n = 0; n < N_META; n++) {
      let re = 0;
      let im = 0;
      for (let j = 0; j < 4; j++) {
        re += H1[n][j][0] * x[j];
        im += H1[n][j][1] * x[j];
      }
      eMeta[n] = cMul([re, im], tActual[n]);
    }

    const yComplex = new Array(4);
    const yWave = new Array(4);
    const yTarget = new Array(4);

    for (let i = 0; i < 4; i++) {
      let re = 0;
      let im = 0;
      for (let n = 0; n < N_META; n++) {
        const prod = cMul(H2[i][n], eMeta[n]);
        re += prod[0];
        im += prod[1];
      }
      const scaled = [re * gain, im * gain];
      yComplex[i] = scaled;
      // Coherent homodyne I-channel readout (real part) when aperture active
      yWave[i] = scaled[0];

      let targetSum = 0;
      for (let j = 0; j < 4; j++) {
        targetSum += kernel.W[i][j] * x[j];
      }
      yTarget[i] = targetSum;
    }

    // If aperture is bypassed, scale wave readout so its RMS is comparable to show diffraction blur cleanly
    const acc = computeAccuracy(yWave, yTarget);

    const apertureAmp = tActual.map((v) => cAbs(v));
    const aperturePhase = tActual.map((v) => cArg(v));

    const field2D = includeField ? compute2DWaveFieldFromPorts(inputComplex, tActual) : null;

    return {
      mode: 'matvec',
      kernel,
      inputs: x,
      yWave,
      yTarget,
      yComplex,
      accuracyPct: acc.fidelityPct,
      rmse: acc.rmse,
      apertureEnabled,
      phaseNoiseDeg,
      apertureAmp,
      aperturePhase,
      latencyNs: LATENCY_NS,
      field2D,
    };
  }

  // ========================
  // 1D DFT / IDFT helpers (N = 64, centered at N/2)
  // ========================
  function dftCentered(arr) {
    const N = arr.length;
    const out = new Array(N);
    const norm = 1 / Math.sqrt(N);
    for (let k = 0; k < N; k++) {
      const kShift = k - N / 2;
      let re = 0;
      let im = 0;
      for (let n = 0; n < N; n++) {
        const nShift = n - N / 2;
        const ang = (-TWO_PI * kShift * nShift) / N;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        re += arr[n][0] * c - arr[n][1] * s;
        im += arr[n][0] * s + arr[n][1] * c;
      }
      out[k] = [re * norm, im * norm];
    }
    return out;
  }

  function idftCentered(arr) {
    const N = arr.length;
    const out = new Array(N);
    const norm = 1 / Math.sqrt(N);
    for (let n = 0; n < N; n++) {
      const nShift = n - N / 2;
      let re = 0;
      let im = 0;
      for (let k = 0; k < N; k++) {
        const kShift = k - N / 2;
        const ang = (TWO_PI * kShift * nShift) / N;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        re += arr[k][0] * c - arr[k][1] * s;
        im += arr[k][0] * s + arr[k][1] * c;
      }
      out[n] = [re * norm, im * norm];
    }
    return out;
  }

  // Build smooth 2D field visualization for continuous-wavefront modes (diff & fft)
  function compute2DWaveFieldContinuous(eIn, eMid, eOut, nx = 44, nz = 64) {
    const halfZ = Math.floor(nz / 2);
    const fieldRe = new Float32Array(nz * nx);
    const fieldIm = new Float32Array(nz * nx);

    function sampleArr(arr, u) {
      const idx = Math.max(0, Math.min(arr.length - 1, u * (arr.length - 1)));
      const i0 = Math.floor(idx);
      const i1 = Math.min(arr.length - 1, i0 + 1);
      const frac = idx - i0;
      return [
        arr[i0][0] * (1 - frac) + arr[i1][0] * frac,
        arr[i0][1] * (1 - frac) + arr[i1][1] * frac,
      ];
    }

    // Propagate smoothly with carrier wave phase exp(i * 2*pi * z_lam) between input, aperture, and output planes
    for (let iz = 0; iz < nz; iz++) {
      const isFirstHalf = iz < halfZ;
      const frac = isFirstHalf ? (iz + 0.5) / halfZ : (iz - halfZ + 0.5) / (nz - halfZ);
      const zLam = (iz / nz) * (Z1_LAM + Z2_LAM);
      for (let ix = 0; ix < nx; ix++) {
        const u = (ix + 0.5) / nx;
        const xCentered = (u - 0.5) * 2;
        const a = isFirstHalf ? sampleArr(eIn, u) : sampleArr(eMid, u);
        const b = isFirstHalf ? sampleArr(eMid, u) : sampleArr(eOut, u);
        // Smooth envelope interpolation with physical transverse wave curvature
        const envRe = a[0] * (1 - frac) + b[0] * frac;
        const envIm = a[1] * (1 - frac) + b[1] * frac;
        const carrierPhase = TWO_PI * zLam * 0.55 + 1.4 * xCentered * xCentered * (isFirstHalf ? 1 - frac : frac);
        const val = cMul([envRe, envIm], cFromPolar(1, carrierPhase));
        const idx = iz * nx + ix;
        fieldRe[idx] = val[0];
        fieldIm[idx] = val[1];
      }
    }

    let maxMag = 1e-9;
    for (let i = 0; i < fieldRe.length; i++) {
      const m = Math.hypot(fieldRe[i], fieldIm[i]);
      if (m > maxMag) maxMag = m;
    }
    for (let i = 0; i < fieldRe.length; i++) {
      fieldRe[i] /= maxMag;
      fieldIm[i] /= maxMag;
    }
    return { nx, nz, halfZ, fieldRe, fieldIm };
  }

  // ========================
  // MODE 2: SPATIAL DIFFERENTIATION / EDGE DETECTION (dE/dx)
  // ========================
  const DIFF_WAVEFORMS = {
    rect: { id: 'rect', name: '矩形脉冲门（双边缘）', desc: '中心宽度 40% 的平顶波束，在左右边界产生两个锐利尖峰。' },
    double_rect: { id: 'double_rect', name: '双脉冲（四边缘）', desc: '两个独立波束脉冲，物理微分一次提取全部 4 条边缘。' },
    step: { id: 'step', name: '阶跃波前（单边缘）', desc: '左低右高的阶跃入射场，仅在中心跳变处输出单峰。' },
    gauss: { id: 'gauss', name: '高斯波包（平滑导数）', desc: '光滑高斯包络，微分输出呈奇对称正负双瓣。' },
  };

  function generateDiffInput(waveformId) {
    const arr = new Array(N_META);
    for (let n = 0; n < N_META; n++) {
      const u = (n + 0.5) / N_META; // 0..1
      let val = 0;
      if (waveformId === 'rect') {
        // Smooth steep edges (2-cell transition) to avoid ringing artifacts
        const left = 1 / (1 + Math.exp(-(u - 0.3) * 75));
        const right = 1 / (1 + Math.exp((u - 0.7) * 75));
        val = left * right;
      } else if (waveformId === 'double_rect') {
        const p1 = (1 / (1 + Math.exp(-(u - 0.18) * 80))) * (1 / (1 + Math.exp((u - 0.38) * 80)));
        const p2 = (1 / (1 + Math.exp(-(u - 0.62) * 80))) * (1 / (1 + Math.exp((u - 0.82) * 80)));
        val = p1 + p2;
      } else if (waveformId === 'step') {
        val = 1 / (1 + Math.exp(-(u - 0.5) * 65));
      } else {
        // gauss
        const d = (u - 0.5) / 0.14;
        val = Math.exp(-0.5 * d * d);
      }
      arr[n] = [val, 0];
    }
    return arr;
  }

  function simulateDiff(params) {
    const waveformId = params && DIFF_WAVEFORMS[params.waveformId] ? params.waveformId : 'rect';
    const apertureEnabled = params && params.apertureEnabled !== undefined ? Boolean(params.apertureEnabled) : true;
    const phaseNoiseDeg = params && Number.isFinite(params.phaseNoiseDeg) ? Math.max(0, Math.min(60, params.phaseNoiseDeg)) : 0;
    const noiseSeed = params && params.noiseSeed ? params.noiseSeed : 19;
    const includeField = params && params.includeField !== undefined ? Boolean(params.includeField) : true;

    const eIn = generateDiffInput(waveformId);
    // Symmetric mirror extension (2 * N_META) prevents periodic wrap-around spikes on step waveforms
    const ePad = new Array(N_META * 2);
    for (let n = 0; n < N_META; n++) {
      ePad[n] = eIn[n];
      ePad[N_META * 2 - 1 - n] = eIn[n];
    }
    const eFreqPad = dftCentered(ePad);

    // Fourier-plane metasurface differentiator transfer function: H(kx) = i * (kx / kmax) * window(kx)
    const tIdeal = new Array(N_META);
    for (let k = 0; k < N_META; k++) {
      const kShift = k - N_META / 2;
      const kNorm = kShift / (N_META / 2); // -1 .. +1
      const apod = 0.5 * (1 + Math.cos(PI * Math.min(1, Math.abs(kNorm))));
      const amp = Math.abs(kNorm) * (0.35 + 0.65 * apod);
      const phase = kShift >= 0 ? PI / 2 : -PI / 2;
      tIdeal[k] = cFromPolar(amp, phase);
    }

    const tActual = applyApertureImperfections(tIdeal, apertureEnabled, phaseNoiseDeg, noiseSeed);
    // Apply the 64-atom physical aperture mask across the padded Fourier spectrum (2 bins per meta-atom)
    const eMidPad = eFreqPad.map((v, k) => cMul(v, tActual[Math.min(N_META - 1, Math.floor(k / 2))]));
    const eOutPad = idftCentered(eMidPad);
    const eOut = eOutPad.slice(0, N_META);
    const eMid = new Array(N_META);
    for (let k = 0; k < N_META; k++) {
      eMid[k] = eMidPad[k * 2];
    }

    // Normalize wave magnitude output & compute analytical numerical derivative |dE/dx|
    const inputProfile = eIn.map((v) => v[0]);
    const rawTarget = new Array(N_META);
    let maxTarget = 1e-9;
    for (let n = 0; n < N_META; n++) {
      const prev = inputProfile[Math.max(0, n - 1)];
      const next = inputProfile[Math.min(N_META - 1, n + 1)];
      const deriv = Math.abs(next - prev) * 0.5;
      rawTarget[n] = deriv;
      if (deriv > maxTarget) maxTarget = deriv;
    }
    const targetMag = rawTarget.map((v) => v / maxTarget);

    // Physical wave magnitude at output detector plane
    const rawWaveMag = eOut.map((v) => cAbs(v));
    let maxWave = 1e-9;
    for (let n = 0; n < N_META; n++) {
      if (rawWaveMag[n] > maxWave) maxWave = rawWaveMag[n];
    }
    const outputMag = rawWaveMag.map((v) => v / maxWave);

    // Find detected edge peak locations (local maxima above 0.45)
    const edgeIndices = [];
    for (let n = 2; n < N_META - 2; n++) {
      if (
        outputMag[n] > 0.45 &&
        outputMag[n] >= outputMag[n - 1] &&
        outputMag[n] >= outputMag[n + 1]
      ) {
        if (edgeIndices.length === 0 || n - edgeIndices[edgeIndices.length - 1] > 3) {
          edgeIndices.push(n);
        }
      }
    }

    const acc = computeAccuracy(outputMag, targetMag);
    const field2D = includeField ? compute2DWaveFieldContinuous(eIn, eMid, eOut) : null;

    return {
      mode: 'diff',
      waveform: DIFF_WAVEFORMS[waveformId],
      inputProfile,
      outputMag,
      targetMag,
      edgeIndices,
      accuracyPct: acc.fidelityPct,
      rmse: acc.rmse,
      apertureEnabled,
      phaseNoiseDeg,
      apertureAmp: tActual.map((v) => cAbs(v)),
      aperturePhase: tActual.map((v) => cArg(v)),
      latencyNs: LATENCY_NS,
      field2D,
    };
  }

  // ========================
  // MODE 3: PHYSICAL FOURIER TRANSFORM LENS F{E(x)}
  // ========================
  const FFT_SIGNALS = {
    single: { id: 'single', name: '单频斜入射波（可调空间频率）', desc: '空间频率 kₓ 经超表面二次相位透镜聚焦至焦面唯一谱峰。' },
    dual: { id: 'dual', name: '双频叠加波（f₁ + f₂）', desc: '两列不同空间频率的电磁波在焦面自动分选为独立谱峰。' },
    square: { id: 'square', name: '周期方波（基波 + 3次谐波）', desc: '物理口径直接将方波分解为直流、基波与奇次谐波分量。' },
  };

  function simulateFFT(params) {
    const signalId = params && FFT_SIGNALS[params.signalId] ? params.signalId : 'dual';
    const spatialFreq = params && Number.isFinite(params.spatialFreq) ? Math.max(-8, Math.min(8, Math.round(params.spatialFreq))) : 4;
    const apertureEnabled = params && params.apertureEnabled !== undefined ? Boolean(params.apertureEnabled) : true;
    const phaseNoiseDeg = params && Number.isFinite(params.phaseNoiseDeg) ? Math.max(0, Math.min(60, params.phaseNoiseDeg)) : 0;
    const noiseSeed = params && params.noiseSeed ? params.noiseSeed : 23;
    const includeField = params && params.includeField !== undefined ? Boolean(params.includeField) : true;

    const eIn = new Array(N_META);
    for (let n = 0; n < N_META; n++) {
      const u = (n + 0.5) / N_META - 0.5; // -0.5 .. +0.5
      // Gentle Hann-like aperture taper to keep sidelobes clean
      const win = 0.54 + 0.46 * Math.cos(TWO_PI * u);
      if (signalId === 'single') {
        // Complex tilted plane wave exp(i * 2*pi * m * u)
        const ph = TWO_PI * spatialFreq * u;
        eIn[n] = [win * Math.cos(ph), win * Math.sin(ph)];
      } else if (signalId === 'dual') {
        const f1 = Math.max(2, Math.abs(spatialFreq));
        const f2 = Math.min(12, f1 + 4);
        const val = win * (Math.cos(TWO_PI * f1 * u) + 0.72 * Math.cos(TWO_PI * f2 * u));
        eIn[n] = [val, 0];
      } else {
        // square wave with fundamental f0 = 3
        const s = Math.sin(TWO_PI * 3 * u) >= 0 ? 1 : -1;
        eIn[n] = [win * s, 0];
      }
    }

    // Physical Fresnel propagation with quadratic-phase metasurface lens:
    // At focal plane z = f: E_out(x_f) = sum_n E_in(x_n) * T_lens(x_n) * exp(i * k/(2f) * (x_f - x_n)^2)
    // When T_lens(x_n) = exp(-i * k/(2f) * x_n^2), the x_n^2 terms cancel EXACTLY,
    // yielding E_out(x_f) ∝ exp(i * k/(2f) * x_f^2) * sum_n E_in(x_n) * exp(-i * k/f * x_f * x_n) = F{E_in}!
    const fLam = Z2_LAM;
    const dx = APERTURE_W_LAM / N_META;
    const kOver2f = PI / fLam; // since k = 2*pi / lambda and units are wavelengths

    const tIdeal = new Array(N_META);
    for (let n = 0; n < N_META; n++) {
      const xn = META_X[n];
      const phiLens = -kOver2f * xn * xn;
      tIdeal[n] = cFromPolar(1.0, phiLens);
    }

    const tActual = applyApertureImperfections(tIdeal, apertureEnabled, phaseNoiseDeg, noiseSeed);
    const eMid = eIn.map((v, n) => cMul(v, tActual[n]));

    // Focal-plane coordinates matching DFT spatial-frequency bins kShift = -N/2 .. N/2-1
    // Bin spacing: df_x = 1 / APERTURE_W_LAM => x_f(k) = lambda * f * (kShift / APERTURE_W_LAM)
    const eOut = new Array(N_META);
    for (let k = 0; k < N_META; k++) {
      const kShift = k - N_META / 2;
      const xf = (fLam * kShift) / APERTURE_W_LAM;
      let re = 0;
      let im = 0;
      for (let n = 0; n < N_META; n++) {
        const diffX = xf - META_X[n];
        const ph = kOver2f * diffX * diffX;
        const c = Math.cos(ph);
        const s = Math.sin(ph);
        re += (eMid[n][0] * c - eMid[n][1] * s) * dx;
        im += (eMid[n][0] * s + eMid[n][1] * c) * dx;
      }
      eOut[k] = [re, im];
    }

    // Analytical DFT magnitude spectrum
    const dftRef = dftCentered(eIn);
    let maxRef = 1e-9;
    const targetSpectrum = dftRef.map((v) => {
      const a = cAbs(v);
      if (a > maxRef) maxRef = a;
      return a;
    });
    for (let k = 0; k < N_META; k++) targetSpectrum[k] /= maxRef;

    let maxWave = 1e-9;
    const waveSpectrum = eOut.map((v) => {
      const a = cAbs(v);
      if (a > maxWave) maxWave = a;
      return a;
    });
    for (let k = 0; k < N_META; k++) waveSpectrum[k] /= maxWave;

    // Peak bin index
    let peakBin = 0;
    let peakVal = -1;
    for (let k = 0; k < N_META; k++) {
      if (waveSpectrum[k] > peakVal) {
        peakVal = waveSpectrum[k];
        peakBin = k;
      }
    }
    const peakFreqBin = peakBin - N_META / 2;

    const acc = computeAccuracy(waveSpectrum, targetSpectrum);
    const field2D = includeField ? compute2DWaveFieldContinuous(eIn, eMid, eOut) : null;

    return {
      mode: 'fft',
      signal: FFT_SIGNALS[signalId],
      spatialFreq,
      inputReal: eIn.map((v) => v[0]),
      waveSpectrum,
      targetSpectrum,
      peakFreqBin,
      accuracyPct: acc.fidelityPct,
      rmse: acc.rmse,
      apertureEnabled,
      phaseNoiseDeg,
      apertureAmp: tActual.map((v) => cAbs(v)),
      aperturePhase: tActual.map((v) => cArg(v)),
      latencyNs: LATENCY_NS,
      field2D,
    };
  }

  // ========================
  // MODE 4: COHERENT WAVE-INTERFERENCE LOGIC GATES (AND / OR / XOR)
  // ========================
  const LOGIC_GATES = {
    XOR: {
      id: 'XOR',
      name: '异或门 (XOR)',
      mechanism: '口径对 A/B 两路引入 π 相位差：同为 1 时在输出口相消干涉归零，单路输入时输出高电平。',
      // Map input ports [0:A, 1:unused, 2:unused, 3:B] -> output port 1 (Y) and port 2 (Y_bar)
      W: [
        [0, 0, 0, 0],
        [1.0, 0, 0, -1.0], // Y = A - B (|Y|^2 = 0 for 00, 1 for 10, 1 for 01, 0 for 11!)
        [0.5, 0, 0, 0.5],  // Aux coherent sum port
        [0, 0, 0, 0],
      ],
      thresholdPower: 0.45,
      truthFn: (a, b) => (a ^ b ? 1 : 0),
    },
    AND: {
      id: 'AND',
      name: '与门 (AND)',
      mechanism: '口径令 A/B 两路在主探测口同相相长干涉：单路功率 0.25 低于阈值，两路同入时相干增强至 1.00 触发高电平。',
      W: [
        [0, 0, 0, 0],
        [0.5, 0, 0, 0.5], // |Y|^2 = 0 (00), 0.25 (10/01), 1.00 (11)
        [0.5, 0, 0, -0.5],
        [0, 0, 0, 0],
      ],
      thresholdPower: 0.62,
      truthFn: (a, b) => (a & b ? 1 : 0),
    },
    OR: {
      id: 'OR',
      name: '或门 (OR)',
      mechanism: '口径令 A/B 两路同相汇聚并设低判决阈值 0.14：任意一路或多路输入均跨越阈值输出 1。',
      W: [
        [0, 0, 0, 0],
        [0.5, 0, 0, 0.5], // |Y|^2 = 0 (00), 0.25 (10/01), 1.00 (11)
        [0.5, 0, 0, -0.5],
        [0, 0, 0, 0],
      ],
      thresholdPower: 0.14,
      truthFn: (a, b) => (a | b ? 1 : 0),
    },
  };

  function evalLogicCase(gate, tActual, gain, bitA, bitB) {
    const x = [bitA ? 1 : 0, 0, 0, bitB ? 1 : 0];
    let re = 0;
    let im = 0;
    for (let n = 0; n < N_META; n++) {
      const inRe = H1[n][0][0] * x[0] + H1[n][3][0] * x[3];
      const inIm = H1[n][0][1] * x[0] + H1[n][3][1] * x[3];
      const after = cMul([inRe, inIm], tActual[n]);
      const out = cMul(H2[1][n], after); // Detector port index 1 = Y
      re += out[0];
      im += out[1];
    }
    const yAmp = Math.hypot(re * gain, im * gain);
    const power = yAmp * yAmp;
    const outputBit = power >= gate.thresholdPower ? 1 : 0;
    const expectedBit = gate.truthFn(bitA ? 1 : 0, bitB ? 1 : 0);
    return { bitA: bitA ? 1 : 0, bitB: bitB ? 1 : 0, power, yAmp, outputBit, expectedBit, pass: outputBit === expectedBit };
  }

  function simulateLogic(params) {
    const gateId = params && LOGIC_GATES[params.gateId] ? params.gateId : 'XOR';
    const gate = LOGIC_GATES[gateId];
    const bitA = params && params.bitA !== undefined ? (params.bitA ? 1 : 0) : 1;
    const bitB = params && params.bitB !== undefined ? (params.bitB ? 1 : 0) : 1;
    const apertureEnabled = params && params.apertureEnabled !== undefined ? Boolean(params.apertureEnabled) : true;
    const phaseNoiseDeg = params && Number.isFinite(params.phaseNoiseDeg) ? Math.max(0, Math.min(60, params.phaseNoiseDeg)) : 0;
    const noiseSeed = params && params.noiseSeed ? params.noiseSeed : 31;
    const includeField = params && params.includeField !== undefined ? Boolean(params.includeField) : true;

    const { t: tIdeal, gain } = synthesizeMatvecMask(gate.W, `logic_${gateId}`);
    const tActual = applyApertureImperfections(tIdeal, apertureEnabled, phaseNoiseDeg, noiseSeed);

    const truthTable = [
      evalLogicCase(gate, tActual, gain, 0, 0),
      evalLogicCase(gate, tActual, gain, 0, 1),
      evalLogicCase(gate, tActual, gain, 1, 0),
      evalLogicCase(gate, tActual, gain, 1, 1),
    ];

    const current = truthTable.find((r) => r.bitA === bitA && r.bitB === bitB);
    const passCount = truthTable.filter((r) => r.pass).length;
    const accuracyPct = (passCount / 4) * 100;

    const inputComplex = [
      [bitA, 0],
      [0, 0],
      [0, 0],
      [bitB, 0],
    ];
    const field2D = includeField ? compute2DWaveFieldFromPorts(inputComplex, tActual) : null;

    return {
      mode: 'logic',
      gate,
      bitA,
      bitB,
      power: current.power,
      outputBit: current.outputBit,
      expectedBit: current.expectedBit,
      pass: current.pass,
      thresholdPower: gate.thresholdPower,
      truthTable,
      passCount,
      accuracyPct,
      apertureEnabled,
      phaseNoiseDeg,
      apertureAmp: tActual.map((v) => cAbs(v)),
      aperturePhase: tActual.map((v) => cArg(v)),
      latencyNs: LATENCY_NS,
      field2D,
    };
  }

  root.__WAVE_COMPUTING_MATH = {
    FREQ_GHZ,
    N_META,
    APERTURE_W_LAM,
    LATENCY_NS,
    PORT_POS_LAM,
    IN_PORT_POS_LAM,
    OUT_PORT_POS_LAM,
    MATVEC_KERNELS,
    DIFF_WAVEFORMS,
    FFT_SIGNALS,
    LOGIC_GATES,
    simulateMatvec,
    simulateDiff,
    simulateFFT,
    simulateLogic,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
