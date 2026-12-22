// Interactive Long/Short-Baseline Phase-Interferometer DF Demonstrator for NO.174
// Allows activating/deactivating individual microstrip patches P1..P5, adjusting
// incoming azimuth angle and phase noise, observing per-channel SMA waveforms &
// wrapped phases, and comparing short-baseline disambiguation vs long-baseline precision.
(function () {
  if (typeof window === 'undefined') return;

  const PRESETS = [
    { id: 'all5', label: '全部 5 贴片（长短基线联合）', mask: [true, true, true, true, true] },
    { id: 'short', label: '仅短基线 P1+P2 (0.48λ)', mask: [true, true, false, false, false] },
    { id: 'long', label: '仅长基线 P1+P5 (4.80λ · 看模糊)', mask: [true, false, false, false, true] },
    { id: 'prog', label: '三级渐进 P1+P2+P4+P5', mask: [true, true, false, true, true] },
  ];

  const CHANNEL_COLORS = ['#0f766e', '#d97706', '#0284c7', '#7c3aed', '#dc2626'];

  function setupCanvas(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 480));
    const h = Math.max(120, Math.round(rect.height || 240));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  window.__mountDFInterferometerLab = function mountDFInterferometerLab(root) {
    const math = window.__DF_INTERFEROMETER_MATH;
    if (!root || !math) return () => {};

    const state = {
      trueAngleDeg: 24,
      activeMask: [true, true, true, true, true],
      noiseStdDeg: 4,
      noiseSeed: 3,
      autoSweep: false,
      phaseTime: 0,
      patchHitboxes: [],
    };

    if (!document.getElementById('df174-lab-styles')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'df174-lab-styles';
      styleEl.textContent = `
        .df174-lab { display: flex; flex-direction: column; gap: 8px; padding: 12px 16px; background: #fff; color: #1e293b; user-select: none; }
        .df174-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
        .df174-kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; text-align: center; }
        .df174-sliders { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .df174-2col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .df174-card { border: 1px solid #e2e8f0; background: #fff; padding: 8px 10px; }
        .df174-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
        .df174-card-title { font-size: 12px; font-weight: 600; color: #1e293b; white-space: nowrap; }
        .df174-card-sub { font-size: 11px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #64748b; white-space: nowrap; }
        .df174-range { width: 100%; accent-color: #0f766e; cursor: pointer; }
        @media (max-width: 640px) {
          .df174-2col, .df174-sliders { grid-template-columns: 1fr; }
        }
      `;
      document.head.appendChild(styleEl);
    }

    root.innerHTML = `
      <div class="df174-lab">
        <div class="df174-bar">
          <div class="flex flex-wrap items-center gap-1.5" data-presets></div>
          <div class="flex items-center gap-1.5 text-xs">
            <button type="button" data-sweep class="px-2.5 py-1 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors">自动扫角</button>
            <button type="button" data-reseed class="px-2.5 py-1 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors">刷新噪声</button>
          </div>
        </div>

        <div class="df174-kpi-grid">
          <div class="border border-slate-200 bg-slate-50 py-1.5 px-2">
            <div class="text-[11px] text-slate-500">真实来波方位 θ</div>
            <div class="font-mono text-base font-semibold text-slate-900" data-kpi-true>+24.0°</div>
          </div>
          <div class="border border-slate-200 bg-teal-50 py-1.5 px-2">
            <div class="text-[11px] text-teal-800">干涉测向估计 θ̂</div>
            <div class="font-mono text-base font-semibold text-teal-900" data-kpi-est>+24.0°</div>
          </div>
          <div class="border border-slate-200 bg-white py-1.5 px-2">
            <div class="text-[11px] text-slate-500">解模糊状态 / 误差</div>
            <div class="text-xs font-semibold mt-0.5" data-kpi-status>无模糊</div>
          </div>
        </div>

        <div class="df174-card" style="background: rgba(248,250,252,0.55)">
          <div class="df174-card-head">
            <span class="df174-card-title">1. 非均匀贴片阵面与来波波前（点击贴片可开关通道）</span>
            <span class="df174-card-sub" style="color:#115e59" data-active-summary></span>
          </div>
          <canvas data-pcb-canvas class="w-full block cursor-pointer" style="height:204px"></canvas>
          <div class="mt-1.5 flex flex-wrap items-center gap-1.5" data-patch-toggles></div>
        </div>

        <div class="df174-card df174-sliders">
          <label class="flex flex-col gap-1 text-xs">
            <div class="flex justify-between">
              <span class="text-slate-600">真实来波方位角 θ</span>
              <span class="font-mono font-semibold text-teal-800" data-angle-val>+24.0°</span>
            </div>
            <input type="range" min="-60" max="60" step="0.5" value="24" data-angle-slider class="df174-range" />
          </label>
          <label class="flex flex-col gap-1 text-xs">
            <div class="flex justify-between">
              <span class="text-slate-600">通道相位噪声 σ</span>
              <span class="font-mono font-semibold text-slate-700" data-noise-val>4°</span>
            </div>
            <input type="range" min="0" max="15" step="1" value="4" data-noise-slider class="df174-range" />
          </label>
        </div>

        <div class="df174-2col">
          <div class="df174-card">
            <div class="df174-card-head">
              <span class="df174-card-title">2. 各贴片 SMA 相位差 Δφ<sub>k</sub></span>
              <span class="df174-card-sub">基准=首激活贴片</span>
            </div>
            <canvas data-wave-canvas class="w-full block" style="height:102px"></canvas>
          </div>

          <div class="df174-card">
            <div class="df174-card-head">
              <span class="df174-card-title">3. 短基线锁扇区 vs 长基线多解</span>
              <span class="df174-card-sub" data-baseline-ratio></span>
            </div>
            <canvas data-disamb-canvas class="w-full block" style="height:102px"></canvas>
          </div>
        </div>

        <div class="df174-card">
          <div class="df174-card-head">
            <span class="df174-card-title">4. 相关干涉仪空间测向谱 P(θ)</span>
            <span class="df174-card-sub" data-peak-note></span>
          </div>
          <canvas data-spec-canvas class="w-full block" style="height:106px"></canvas>
        </div>

        <div class="border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-950 leading-relaxed" data-insight></div>
      </div>
    `;

    const presetsEl = root.querySelector('[data-presets]');
    const togglesEl = root.querySelector('[data-patch-toggles]');
    const sweepBtn = root.querySelector('[data-sweep]');
    const reseedBtn = root.querySelector('[data-reseed]');
    const angleSlider = root.querySelector('[data-angle-slider]');
    const noiseSlider = root.querySelector('[data-noise-slider]');
    const angleValEl = root.querySelector('[data-angle-val]');
    const noiseValEl = root.querySelector('[data-noise-val]');
    const activeSummaryEl = root.querySelector('[data-active-summary]');
    const kpiTrueEl = root.querySelector('[data-kpi-true]');
    const kpiEstEl = root.querySelector('[data-kpi-est]');
    const kpiStatusEl = root.querySelector('[data-kpi-status]');
    const baselineRatioEl = root.querySelector('[data-baseline-ratio]');
    const peakNoteEl = root.querySelector('[data-peak-note]');
    const insightEl = root.querySelector('[data-insight]');

    const pcbCanvas = root.querySelector('[data-pcb-canvas]');
    const waveCanvas = root.querySelector('[data-wave-canvas]');
    const disambCanvas = root.querySelector('[data-disamb-canvas]');
    const specCanvas = root.querySelector('[data-spec-canvas]');

    let simCache = null;

    function fmtDeg(v, digits = 1) {
      if (v == null || Number.isNaN(v)) return '—';
      const sgn = v > 0.04 ? '+' : '';
      return `${sgn}${v.toFixed(digits)}°`;
    }

    function syncControls() {
      // Presets
      presetsEl.innerHTML = '';
      for (const p of PRESETS) {
        const match = p.mask.every((v, i) => v === state.activeMask[i]);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = p.label;
        btn.className = `px-2 py-1 text-xs border cursor-pointer transition-colors ${
          match
            ? 'bg-slate-900 text-white border-slate-900 font-medium'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
        }`;
        btn.addEventListener('click', () => {
          state.activeMask = [...p.mask];
          recompute();
          syncControls();
        });
        presetsEl.appendChild(btn);
      }

      // Per-patch toggles
      togglesEl.innerHTML = '';
      math.PATCH_POSITIONS_LAMBDA.forEach((pos, idx) => {
        const on = state.activeMask[idx];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(on));
        btn.className = `px-2 py-1 text-[11px] font-mono border cursor-pointer transition-colors flex items-center gap-1.5 ${
          on
            ? 'bg-white text-slate-900 border-teal-700 shadow-xs'
            : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
        }`;
        btn.innerHTML = `<span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:${
          on ? CHANNEL_COLORS[idx] : '#cbd5e1'
        }"></span>P${idx + 1} (${pos.toFixed(2)}λ)`;
        btn.addEventListener('click', () => {
          state.activeMask[idx] = !state.activeMask[idx];
          recompute();
          syncControls();
        });
        togglesEl.appendChild(btn);
      });

      sweepBtn.className = `px-2.5 py-1 border cursor-pointer transition-colors ${
        state.autoSweep
          ? 'bg-teal-700 text-white border-teal-700'
          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
      }`;
      sweepBtn.textContent = state.autoSweep ? '停止扫角' : '自动扫角';
    }

    function recompute() {
      simCache = math.simulateInterferometer({
        trueAngleDeg: state.trueAngleDeg,
        activeMask: state.activeMask,
        noiseStdDeg: state.noiseStdDeg,
        noiseSeed: state.noiseSeed,
      });

      const s = simCache;
      angleValEl.textContent = fmtDeg(state.trueAngleDeg, 1);
      noiseValEl.textContent = `${state.noiseStdDeg}°`;
      kpiTrueEl.textContent = fmtDeg(state.trueAngleDeg, 1);

      const actNames = s.channels.filter((c) => c.active).map((c) => c.label).join(' + ') || '无';
      activeSummaryEl.textContent = `已激活 ${s.activeCount}/5：${actNames}`;

      if (s.activeCount < 2) {
        kpiEstEl.textContent = '需 ≥2 贴片';
        kpiStatusEl.textContent = '无法构成基线';
        kpiStatusEl.className = 'text-xs font-semibold mt-0.5 text-amber-700';
        baselineRatioEl.textContent = '请至少激活 2 个贴片';
        peakNoteEl.textContent = '无基线';
        insightEl.textContent = '单贴片只能测得信号幅度，无法获取两阵元之间的到达相位差 Δφ；请点击上方至少 2 个贴片构成干涉基线。';
        return;
      }

      if (s.ambiguous) {
        kpiEstEl.textContent = `${s.peaks.length} 个等高模糊峰`;
        kpiStatusEl.textContent = '测角模糊！';
        kpiStatusEl.className = 'text-xs font-semibold mt-0.5 text-rose-700';
      } else {
        kpiEstEl.textContent = fmtDeg(s.estimatedAngleDeg, 1);
        kpiStatusEl.textContent = `无模糊 · 误差 ${s.errorDeg.toFixed(1)}°`;
        kpiStatusEl.className = 'text-xs font-semibold mt-0.5 text-teal-800';
      }

      const dMin = s.shortestPair.dLambda;
      const dMax = s.longestPair.dLambda;
      baselineRatioEl.textContent = `${dMin.toFixed(2)}λ / ${dMax.toFixed(2)}λ (${(dMax / dMin).toFixed(1)}×)`;
      peakNoteEl.textContent = s.ambiguous
        ? `检测到 ${s.peaks.length} 个周期模糊峰`
        : `单主峰锁定 ${fmtDeg(s.estimatedAngleDeg, 1)}`;

      if (s.ambiguous) {
        insightEl.innerHTML =
          `<strong>测角模糊现象：</strong>当前最短激活基线为 <b>${dMin.toFixed(2)}λ &gt; 0.5λ</b>，相位差 Δφ 在视场内卷绕超过 ±180°，` +
          `导致长基线产生 <b>${s.longestPair.candidates.length} 个等高周期候选峰</b>，接收机无法分辨哪个才是真实来波方向！试着再点亮 <b>P2 (0.48λ)</b> 引入短基线即可瞬间消歧。`;
      } else if (dMax <= 0.5) {
        insightEl.innerHTML =
          `<strong>纯短基线模式 (d = ${dMin.toFixed(2)}λ &lt; λ/2)：</strong>全视场内相位差绝不卷绕、<b>绝对无模糊</b>；但孔径太短，空间主瓣很宽，` +
          `在 ${state.noiseStdDeg}° 相位噪声下测角误差易放大（当前误差 <b>${s.errorDeg.toFixed(1)}°</b>）。再激活 <b>P5 (4.80λ)</b> 即可让主瓣收窄 10 倍！`;
      } else {
        insightEl.innerHTML =
          `<strong>长短基线联合解模糊成功：</strong>短基线 <b>${s.shortestPair.from}–${s.shortestPair.to} (${dMin.toFixed(2)}λ)</b> 率先无模糊锁定粗扇区 ` +
          `<b>${fmtDeg(s.shortestPair.candidates[0].angleDeg, 1)}</b>，随后 <b>${s.longestPair.from}–${s.longestPair.to} (${dMax.toFixed(2)}λ)</b> ` +
          `的 ${s.longestPair.candidates.length} 个高精候选解中唯有落入该窗口的一支胜出，最终输出高精度无模糊方位角 <b>${fmtDeg(s.estimatedAngleDeg, 1)}</b>（误差 <b>${s.errorDeg.toFixed(1)}°</b>）。`;
      }
    }

    function drawPcbAndWavefront() {
      const { ctx, w, h } = setupCanvas(pcbCanvas);
      const s = simCache;
      ctx.clearRect(0, 0, w, h);

      const thetaRad = math.degToRad(state.trueAngleDeg);
      const boardLeft = 28;
      const boardRight = w - 28;
      const boardW = boardRight - boardLeft;
      const boardY = Math.round(h * 0.48);
      const boardH = 44;

      // Map patch lambda positions [0..4.8] to canvas x with clean margins
      const xForLambda = (lam) => boardLeft + 34 + (lam / 4.8) * (boardW - 68);
      const cxMid = (boardLeft + boardRight) * 0.5;

      // 1. Incoming RF plane wavefronts arriving from angle theta (top region y: 4..boardY-2)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, boardY - 2);
      ctx.clip();

      // Propagation direction unit vector k (coming FROM top at angle theta toward broadside)
      // Angle theta > 0 means source is to the right (+x), so wave travels down-left (-sin(theta), +cos(theta))
      const kx = -Math.sin(thetaRad);
      const ky = Math.cos(thetaRad);
      const tx = ky;
      const ty = -kx; // wavefront tangent

      const waveSpacing = 20;
      const phaseShiftPx = ((state.phaseTime * 28) % waveSpacing);
      for (let d = -220; d <= 220; d += waveSpacing) {
        const dist = d + phaseShiftPx;
        const px = cxMid + kx * dist;
        const py = boardY * 0.45 + ky * dist;
        ctx.beginPath();
        ctx.moveTo(px - tx * 320, py - ty * 320);
        ctx.lineTo(px + tx * 320, py + ty * 320);
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.28)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Bold AoA incoming ray arrow pointing to array center
      const rayLen = Math.min(72, boardY - 18);
      const sx = cxMid - kx * rayLen;
      const sy = boardY - 8 - ky * rayLen;
      const ex = cxMid - kx * 8;
      const ey = boardY - 8 - ky * 8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Arrowhead
      const head = 8;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - kx * head + tx * 4.5, ey - ky * head + ty * 4.5);
      ctx.lineTo(ex - kx * head - tx * 4.5, ey - ky * head - ty * 4.5);
      ctx.closePath();
      ctx.fillStyle = '#0f766e';
      ctx.fill();

      // Broadside normal dashed reference line + angle label
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(cxMid, 12);
      ctx.lineTo(cxMid, boardY - 4);
      ctx.strokeStyle = 'rgba(100,116,139,0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`来波 θ = ${fmtDeg(state.trueAngleDeg, 1)}`, Math.max(12, Math.min(w - 110, sx - 26)), Math.max(16, sy + 12));
      ctx.restore();

      // 2. Rogers cream PCB board with copper perimeter border
      ctx.fillStyle = '#d38a57';
      ctx.fillRect(boardLeft, boardY, boardW, boardH);
      ctx.fillStyle = '#efe9d4';
      ctx.fillRect(boardLeft + 5, boardY + 5, boardW - 10, boardH - 10);
      ctx.strokeStyle = '#9a5b2c';
      ctx.lineWidth = 1;
      ctx.strokeRect(boardLeft, boardY, boardW, boardH);

      // 3. Draw 5 non-uniform microstrip patches + SMA ports + live phasor clocks
      const patchSize = 22;
      const patchY = boardY + 11;
      const rxBoxY = h - 28;
      state.patchHitboxes = [];

      // Receiver / Correlator bus bar at bottom
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(boardLeft + 8, rxBoxY, boardW - 16, 25);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 11px "PingFang SC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('多通道相干接收机 · 相位鉴相器 + 长短基线解模糊引擎', w * 0.5, rxBoxY + 16);
      ctx.textAlign = 'left';

      for (let i = 0; i < s.channels.length; i++) {
        const ch = s.channels[i];
        const px = xForLambda(ch.posLambda);
        const col = CHANNEL_COLORS[i];
        state.patchHitboxes.push({ idx: i, x: px - 18, y: boardY - 2, w: 36, h: boardH + 22 });

        // Coaxial SMA cable from patch to receiver bus
        ctx.beginPath();
        ctx.moveTo(px, patchY + patchSize);
        ctx.lineTo(px, rxBoxY);
        ctx.strokeStyle = ch.active ? col : '#cbd5e1';
        ctx.lineWidth = ch.active ? 2.2 : 1.2;
        ctx.stroke();

        // Animated RF pulse dot traveling down active coax cable
        if (ch.active) {
          const u = ((state.phaseTime * 1.15 - ch.truePhaseRad / (2 * Math.PI)) % 1 + 1) % 1;
          const dotY = boardY + boardH + 4 + u * (rxBoxY - (boardY + boardH + 8));
          ctx.beginPath();
          ctx.arc(px, dotY, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        }

        // Gold SMA edge connector block
        ctx.fillStyle = ch.active ? '#d4a644' : '#cbd5e1';
        ctx.fillRect(px - 5, boardY + boardH - 3, 10, 9);
        ctx.strokeStyle = ch.active ? '#855c14' : '#94a3b8';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(px - 5, boardY + boardH - 3, 10, 9);

        // Square copper microstrip patch (pulses subtly with local RF field)
        const inst = Math.cos(state.phaseTime * 4.2 + ch.measPhaseRad);
        ctx.fillStyle = ch.active ? (inst > 0 ? '#d98a52' : '#c06f3b') : '#cbd5e1';
        ctx.fillRect(px - patchSize * 0.5, patchY, patchSize, patchSize);
        ctx.strokeStyle = ch.active ? col : '#94a3b8';
        ctx.lineWidth = ch.active ? 2.0 : 1.0;
        ctx.strokeRect(px - patchSize * 0.5, patchY, patchSize, patchSize);

        // Patch label inside square
        ctx.fillStyle = ch.active ? '#ffffff' : '#64748b';
        ctx.font = '700 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ch.label, px, patchY + 15);

        // Live phasor dial beside each SMA cable
        const dialY = Math.round((boardY + boardH + rxBoxY) * 0.5 + 2);
        const dialX = px + (i === 0 ? -15 : i === 1 ? 15 : 14);
        ctx.beginPath();
        ctx.arc(dialX, dialY, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = ch.active ? '#ffffff' : '#f1f5f9';
        ctx.fill();
        ctx.strokeStyle = ch.active ? col : '#cbd5e1';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        if (ch.active) {
          const ang = -ch.measPhaseRad - state.phaseTime * 2.2;
          ctx.beginPath();
          ctx.moveTo(dialX, dialY);
          ctx.lineTo(dialX + Math.cos(ang) * 7.5, dialY + Math.sin(ang) * 7.5);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        ctx.textAlign = 'left';
      }

      // 4. Active shortest & longest baseline brackets above the PCB
      if (s.shortestPair) {
        const x0 = xForLambda(math.PATCH_POSITIONS_LAMBDA[s.shortestPair.fromIdx]);
        const x1 = xForLambda(math.PATCH_POSITIONS_LAMBDA[s.shortestPair.toIdx]);
        const yb = boardY - 10;
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, yb - 4); ctx.lineTo(x0, yb + 3);
        ctx.moveTo(x0, yb); ctx.lineTo(x1, yb);
        ctx.moveTo(x1, yb - 4); ctx.lineTo(x1, yb + 3);
        ctx.stroke();
        ctx.fillStyle = '#b45309';
        ctx.font = '600 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`d_min=${s.shortestPair.dLambda.toFixed(2)}λ`, (x0 + x1) * 0.5, yb - 6);
        ctx.textAlign = 'left';
      }
      if (s.longestPair && s.longestPair !== s.shortestPair) {
        const x0 = xForLambda(math.PATCH_POSITIONS_LAMBDA[s.longestPair.fromIdx]);
        const x1 = xForLambda(math.PATCH_POSITIONS_LAMBDA[s.longestPair.toIdx]);
        const yb = boardY - 26;
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(x0, yb); ctx.lineTo(x1, yb);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(x0, yb - 4); ctx.lineTo(x0, yb + 4);
        ctx.moveTo(x1, yb - 4); ctx.lineTo(x1, yb + 4);
        ctx.stroke();
        ctx.fillStyle = '#0f766e';
        ctx.font = '600 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`最长基线 d_max=${s.longestPair.dLambda.toFixed(2)}λ`, (x0 + x1) * 0.5, yb - 5);
        ctx.textAlign = 'left';
      }
    }

    function drawWaveforms() {
      const { ctx, w, h } = setupCanvas(waveCanvas);
      const s = simCache;
      ctx.clearRect(0, 0, w, h);

      const leftPad = 42;
      const rightPad = 76;
      const plotW = Math.max(80, w - leftPad - rightPad);
      const rows = s.channels.length;
      const rowH = h / rows;

      // Vertical reference time axis at 1/3 across waveform
      const refX = leftPad + plotW * 0.25;
      ctx.beginPath();
      ctx.setLineDash([3, 3]);
      ctx.moveTo(refX, 4);
      ctx.lineTo(refX, h - 4);
      ctx.strokeStyle = 'rgba(100,116,139,0.38)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      const relMap = new Map(s.relPhases.map((r) => [r.index, r]));

      for (let i = 0; i < rows; i++) {
        const ch = s.channels[i];
        const yc = rowH * (i + 0.5);
        const col = CHANNEL_COLORS[i];

        ctx.font = '600 10px ui-monospace, monospace';
        ctx.fillStyle = ch.active ? col : '#94a3b8';
        ctx.fillText(ch.label, 8, yc + 3.5);

        if (!ch.active) {
          ctx.beginPath();
          ctx.moveTo(leftPad, yc);
          ctx.lineTo(leftPad + plotW, yc);
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#94a3b8';
          ctx.fillText('已关闭', leftPad + plotW + 8, yc + 3.5);
          continue;
        }

        const rel = relMap.get(i);
        const amp = rowH * 0.34;
        ctx.beginPath();
        for (let px = 0; px <= plotW; px += 2) {
          const u = (px / plotW) * Math.PI * 4;
          const y = yc - Math.cos(u - state.phaseTime * 3.4 + rel.dPhiRad) * amp;
          if (px === 0) ctx.moveTo(leftPad + px, y);
          else ctx.lineTo(leftPad + px, y);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Phase readout on right
        ctx.fillStyle = col;
        const txt = rel.dLambda === 0 ? '基准 0°' : `Δφ=${fmtDeg(rel.dPhiDeg, 0)}`;
        ctx.fillText(txt, leftPad + plotW + 8, yc + 3.5);
      }
    }

    function drawDisambiguationTrack() {
      const { ctx, w, h } = setupCanvas(disambCanvas);
      const s = simCache;
      ctx.clearRect(0, 0, w, h);

      const left = 64;
      const right = w - 16;
      const spanW = right - left;
      const xForAng = (ang) => left + ((ang + 70) / 140) * spanW;

      // Angle axis ticks
      ctx.strokeStyle = '#e2e8f0';
      ctx.fillStyle = '#64748b';
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      for (const a of [-60, -30, 0, 30, 60]) {
        const x = xForAng(a);
        ctx.beginPath();
        ctx.moveTo(x, 6);
        ctx.lineTo(x, h - 16);
        ctx.stroke();
        ctx.fillText(`${a > 0 ? '+' : ''}${a}°`, x, h - 3);
      }
      ctx.textAlign = 'left';

      // True angle vertical dashed line
      const xTrue = xForAng(state.trueAngleDeg);
      ctx.beginPath();
      ctx.setLineDash([3, 3]);
      ctx.moveTo(xTrue, 4);
      ctx.lineTo(xTrue, h - 16);
      ctx.strokeStyle = 'rgba(15,23,42,0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      // Row 1: Shortest active baseline
      const y1 = Math.round(h * 0.28);
      ctx.fillStyle = '#b45309';
      ctx.font = '600 10px "PingFang SC", system-ui, sans-serif';
      ctx.fillText('短基线解', 6, y1 + 3.5);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left, y1);
      ctx.lineTo(right, y1);
      ctx.stroke();

      if (s.shortestPair) {
        for (const c of s.shortestPair.candidates) {
          if (Math.abs(c.angleDeg) > 70) continue;
          const x = xForAng(c.angleDeg);
          // Coarse sector tolerance band for unambiguous short baseline
          if (s.shortestPair.unambiguous) {
            const halfBand = Math.max(10, Math.min(24, (state.noiseStdDeg + 4) * 1.1));
            ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
            ctx.fillRect(x - halfBand, y1 - 8, halfBand * 2, 16);
          }
          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.moveTo(x, y1 - 6);
          ctx.lineTo(x + 5, y1);
          ctx.lineTo(x, y1 + 6);
          ctx.lineTo(x - 5, y1);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Row 2: Longest active baseline periodic candidates
      const y2 = Math.round(h * 0.62);
      ctx.fillStyle = '#0f766e';
      ctx.font = '600 10px "PingFang SC", system-ui, sans-serif';
      ctx.fillText('长基线多解', 6, y2 + 3.5);
      ctx.strokeStyle = '#ccfbf1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left, y2);
      ctx.lineTo(right, y2);
      ctx.stroke();

      if (s.longestPair) {
        for (const c of s.longestPair.candidates) {
          if (Math.abs(c.angleDeg) > 70) continue;
          const x = xForAng(c.angleDeg);
          const isWinner = s.disambiguatedAngleDeg != null && Math.abs(c.angleDeg - s.disambiguatedAngleDeg) < 0.05;
          ctx.beginPath();
          ctx.arc(x, y2, isWinner ? 5.2 : 3.2, 0, Math.PI * 2);
          ctx.fillStyle = isWinner ? '#0f766e' : 'rgba(225, 29, 72, 0.72)';
          ctx.fill();
          if (isWinner) {
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }
    }

    function drawSpectrum() {
      const { ctx, w, h } = setupCanvas(specCanvas);
      const s = simCache;
      ctx.clearRect(0, 0, w, h);

      const left = 32;
      const right = w - 14;
      const top = 12;
      const bottom = h - 20;
      const plotW = right - left;
      const plotH = bottom - top;
      const xForAng = (ang) => left + ((ang + 70) / 140) * plotW;
      const yForScore = (v) => bottom - v * plotH;

      // Grid
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (const lv of [0, 0.5, 1]) {
        const y = yForScore(lv);
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#64748b';
      ctx.font = '10px ui-monospace, monospace';
      ctx.fillText('1.0', 6, top + 4);
      ctx.fillText('0.5', 6, yForScore(0.5) + 3);
      ctx.fillText('0', 14, bottom + 3);

      ctx.textAlign = 'center';
      for (const a of [-60, -30, 0, 30, 60]) {
        const x = xForAng(a);
        ctx.fillText(`${a > 0 ? '+' : ''}${a}°`, x, h - 5);
      }
      ctx.textAlign = 'left';

      // True azimuth vertical line
      const xTrue = xForAng(state.trueAngleDeg);
      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.moveTo(xTrue, top);
      ctx.lineTo(xTrue, bottom);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      if (s.spectrum.length > 1) {
        ctx.beginPath();
        ctx.moveTo(xForAng(s.spectrum[0].angleDeg), bottom);
        for (const pt of s.spectrum) {
          ctx.lineTo(xForAng(pt.angleDeg), yForScore(pt.score));
        }
        ctx.lineTo(xForAng(s.spectrum[s.spectrum.length - 1].angleDeg), bottom);
        ctx.closePath();
        ctx.fillStyle = s.ambiguous ? 'rgba(225, 29, 72, 0.12)' : 'rgba(13, 148, 136, 0.14)';
        ctx.fill();

        ctx.beginPath();
        s.spectrum.forEach((pt, idx) => {
          const x = xForAng(pt.angleDeg);
          const y = yForScore(pt.score);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = s.ambiguous ? '#be123c' : '#0f766e';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Mark detected peaks (red dots if ambiguous, single bright teal dot if resolved)
        for (const pk of s.peaks) {
          const x = xForAng(pk.angleDeg);
          const y = yForScore(pk.score);
          ctx.beginPath();
          ctx.arc(x, y, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = s.ambiguous ? '#e11d48' : '#0f766e';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    let dirtyStatic = true;
    const origRecompute = recompute;
    function recomputeAndDraw() {
      origRecompute();
      dirtyStatic = true;
    }

    // Event bindings
    angleSlider.addEventListener('input', (e) => {
      state.autoSweep = false;
      state.trueAngleDeg = Number(e.target.value);
      recomputeAndDraw();
      syncControls();
    });

    noiseSlider.addEventListener('input', (e) => {
      state.noiseStdDeg = Number(e.target.value);
      recomputeAndDraw();
    });

    sweepBtn.addEventListener('click', () => {
      state.autoSweep = !state.autoSweep;
      syncControls();
    });

    reseedBtn.addEventListener('click', () => {
      state.noiseSeed += 1;
      recomputeAndDraw();
    });

    pcbCanvas.addEventListener('click', (e) => {
      const rect = pcbCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      for (const hb of state.patchHitboxes) {
        if (mx >= hb.x && mx <= hb.x + hb.w && my >= hb.y && my <= hb.y + hb.h) {
          state.activeMask[hb.idx] = !state.activeMask[hb.idx];
          recomputeAndDraw();
          syncControls();
          return;
        }
      }
    });

    const onResize = () => { dirtyStatic = true; };
    window.addEventListener('resize', onResize, { passive: true });

    recomputeAndDraw();
    syncControls();

    let alive = true;
    let rafId = 0;
    let last = performance.now();
    let lastPaint = 0;
    let lastSimRef = simCache;

    function tick(now) {
      if (!alive) return;
      rafId = requestAnimationFrame(tick);
      if (simCache !== lastSimRef) {
        lastSimRef = simCache;
        dirtyStatic = true;
      }
      if (!dirtyStatic && now - lastPaint < 33) return;
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000));
      last = now;
      lastPaint = now;
      state.phaseTime += dt;
      if (state.autoSweep) {
        state.trueAngleDeg = Math.round(Math.sin(state.phaseTime * 0.55) * 48 * 2) / 2;
        angleSlider.value = String(state.trueAngleDeg);
        recomputeAndDraw();
      }
      drawPcbAndWavefront();
      drawWaveforms();
      if (dirtyStatic) {
        dirtyStatic = false;
        drawDisambiguationTrack();
        drawSpectrum();
      }
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
      root.innerHTML = '';
    };
  };
})();
