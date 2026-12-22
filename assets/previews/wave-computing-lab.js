// Interactive Physical-Aperture Wave-Computing Demonstrator for NO.179
// Allows performing live wave-domain analog computing directly in the UI:
//   1. 4x4 Matrix-Vector Multiplication (y = W * x)
//   2. Spatial Differentiation / Edge Detection (dE/dx)
//   3. Physical Fourier Transform Meta-Lens F{E(x)}
//   4. Coherent Wave-Interference Logic Gates (AND / OR / XOR)
(function () {
  if (typeof window === 'undefined') return;

  const MODES = [
    { id: 'matvec', label: '矩阵乘法 W·x' },
    { id: 'diff', label: '空间微分 ∂E/∂x' },
    { id: 'fft', label: '物理傅里叶 ℱ{E}' },
    { id: 'logic', label: '波域逻辑门' },
  ];

  function setupCanvas(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 480));
    const h = Math.max(100, Math.round(rect.height || 200));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function phaseToCss(rad, amp) {
    // Map phase [-pi, pi] -> clean scientific hue (teal -> cyan -> indigo -> amber -> teal)
    const norm = (rad + Math.PI) / (2 * Math.PI);
    const hue = Math.round((175 + norm * 230) % 360);
    const sat = Math.round(45 + 38 * Math.min(1, amp));
    const light = Math.round(78 - 34 * Math.min(1, amp));
    return `hsl(${hue}, ${sat}%, ${light}%)`;
  }

  function fmtSigned(v, digits = 2) {
    const s = v >= 0 ? '+' : '';
    return `${s}${v.toFixed(digits)}`;
  }

  window.__mountWaveComputingLab = function mountWaveComputingLab(root) {
    const math = window.__WAVE_COMPUTING_MATH;
    if (!root || !math) return () => {};

    const state = {
      mode: 'matvec',
      kernelId: 'hadamard',
      inputs: [1.0, 0.5, -0.5, 0.8],
      waveformId: 'rect',
      signalId: 'dual',
      spatialFreq: 4,
      gateId: 'XOR',
      bitA: 1,
      bitB: 1,
      apertureEnabled: true,
      phaseNoiseDeg: 0,
      noiseSeed: 13,
      waveTime: 0,
    };

    if (!document.getElementById('wc179-lab-styles')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'wc179-lab-styles';
      styleEl.textContent = `
        .wc179-lab { display: flex; flex-direction: column; gap: 7px; padding: 10px 14px; background: #fff; color: #1e293b; user-select: none; }
        .wc179-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 7px; }
        .wc179-tabs { display: flex; flex-wrap: wrap; gap: 5px; }
        .wc179-btn { font-size: 11.5px; line-height: 1.2; padding: 5px 9px; border: 1px solid #cbd5e1; background: #fff; color: #334155 !important; cursor: pointer; transition: background-color 140ms, border-color 140ms, color 140ms; font-weight: 500; }
        .wc179-btn:hover { background: #f8fafc; border-color: #94a3b8; }
        .wc179-btn[data-active="true"] { background: #0f766e !important; border-color: #0f766e !important; color: #ffffff !important; font-weight: 600; }
        .wc179-btn-warn[data-bypass="true"] { background: #fef3c7 !important; border-color: #d97706 !important; color: #92400e !important; font-weight: 600; }
        .wc179-btn-bit { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; padding: 5px 12px; font-weight: 700; min-width: 96px; }
        .wc179-kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
        .wc179-kpi { border: 1px solid #e2e8f0; background: #f8fafc; padding: 5px 8px; text-align: center; }
        .wc179-kpi-accent { background: #f0fdfa; border-color: #99f6e4; }
        .wc179-kpi-label { font-size: 10.5px; color: #64748b; }
        .wc179-kpi-val { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; font-weight: 700; color: #0f172a; margin-top: 1px; white-space: nowrap; }
        .wc179-card { border: 1px solid #e2e8f0; background: #fff; padding: 7px 10px; }
        .wc179-card-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px; }
        .wc179-card-title { font-size: 11.5px; font-weight: 600; color: #0f172a; }
        .wc179-card-sub { font-size: 10.5px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #64748b; }
        .wc179-ctrl-panel { display: flex; flex-direction: column; gap: 6px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 7px 10px; }
        .wc179-ctrl-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
        .wc179-sliders-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
        .wc179-sliders-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .wc179-slider-box { display: flex; flex-direction: column; gap: 2px; font-size: 11px; color: #334155; }
        .wc179-slider-head { display: flex; justify-content: space-between; align-items: center; gap: 4px; }
        .wc179-range { width: 100%; accent-color: #0f766e; cursor: pointer; }
        .wc179-2col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .wc179-insight { border: 1px solid #99f6e4; background: #f0fdfa; padding: 6px 10px; font-size: 11.5px; line-height: 1.5; color: #134e4a; }
        .wc179-insight[data-warn="true"] { border-color: #fcd34d; background: #fffbeb; color: #78350f; }
        @media (max-width: 720px) {
          .wc179-kpi-grid, .wc179-2col, .wc179-sliders-2 { grid-template-columns: 1fr; }
          .wc179-sliders-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
      `;
      document.head.appendChild(styleEl);
    }

    root.innerHTML = `
      <div class="wc179-lab" data-testid="wave-computing-lab">
        <div class="wc179-topbar">
          <div class="wc179-tabs" role="tablist" aria-label="波计算模式" data-mode-tabs></div>
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
            <button type="button" class="wc179-btn wc179-btn-warn" data-aperture-toggle>口径编程：开启</button>
            <button type="button" class="wc179-btn" data-randomize>随机样本</button>
          </div>
        </div>

        <div class="wc179-kpi-grid">
          <div class="wc179-kpi">
            <div class="wc179-kpi-label">当前波域算子</div>
            <div class="wc179-kpi-val" data-kpi-op>—</div>
          </div>
          <div class="wc179-kpi wc179-kpi-accent">
            <div class="wc179-kpi-label" style="color:#0f766e">物理口径计算输出</div>
            <div class="wc179-kpi-val" style="color:#115e59" data-kpi-out>—</div>
          </div>
          <div class="wc179-kpi">
            <div class="wc179-kpi-label">光速延迟 · 计算保真度</div>
            <div class="wc179-kpi-val" data-kpi-acc>—</div>
          </div>
        </div>

        <div class="wc179-card" style="background: rgba(248,250,252,0.55)">
          <div class="wc179-card-head">
            <span class="wc179-card-title">1. 28 GHz 物理口径实时电磁波传播与衍射计算场 Re{E(x, z, t)}</span>
            <span class="wc179-card-sub" data-field-badge>输入馈源 → 64单元可编程超表面 → 输出探测面</span>
          </div>
          <canvas data-field-canvas data-testid="wc179-field-canvas" class="w-full block" style="height:178px"></canvas>
        </div>

        <div class="wc179-ctrl-panel" data-controls-panel></div>

        <div class="wc179-2col">
          <div class="wc179-card">
            <div class="wc179-card-head">
              <span class="wc179-card-title">2. 超表面物理口径相位 / 幅度编程分布</span>
              <span class="wc179-card-sub">64 变容单元 · φ(x) ∈ [−π, π]</span>
            </div>
            <canvas data-aperture-canvas class="w-full block" style="height:102px"></canvas>
          </div>
          <div class="wc179-card">
            <div class="wc179-card-head">
              <span class="wc179-card-title" data-result-title>3. 物理波输出 vs 数字理论值对照</span>
              <span class="wc179-card-sub" data-result-sub>零延迟模拟读出</span>
            </div>
            <canvas data-result-canvas class="w-full block" style="height:102px"></canvas>
          </div>
        </div>

        <div class="wc179-insight" data-insight></div>
      </div>
    `;

    const modeTabsEl = root.querySelector('[data-mode-tabs]');
    const apertureToggleBtn = root.querySelector('[data-aperture-toggle]');
    const randomizeBtn = root.querySelector('[data-randomize]');
    const kpiOpEl = root.querySelector('[data-kpi-op]');
    const kpiOutEl = root.querySelector('[data-kpi-out]');
    const kpiAccEl = root.querySelector('[data-kpi-acc]');
    const fieldBadgeEl = root.querySelector('[data-field-badge]');
    const controlsEl = root.querySelector('[data-controls-panel]');
    const resultTitleEl = root.querySelector('[data-result-title]');
    const resultSubEl = root.querySelector('[data-result-sub]');
    const insightEl = root.querySelector('[data-insight]');

    const fieldCanvas = root.querySelector('[data-field-canvas]');
    const apertureCanvas = root.querySelector('[data-aperture-canvas]');
    const resultCanvas = root.querySelector('[data-result-canvas]');

    // Offscreen tiny bitmap for silky-smooth real-time 2D wave field rendering
    const offCanvas = document.createElement('canvas');
    offCanvas.width = 64;
    offCanvas.height = 44;
    const offCtx = offCanvas.getContext('2d');
    let offImg = offCtx.createImageData(64, 44);

    let simCache = null;
    let dirtyStatic = true;

    function runSimulation() {
      if (state.mode === 'matvec') {
        simCache = math.simulateMatvec({
          kernelId: state.kernelId,
          inputs: state.inputs,
          apertureEnabled: state.apertureEnabled,
          phaseNoiseDeg: state.phaseNoiseDeg,
          noiseSeed: state.noiseSeed,
          includeField: true,
        });
      } else if (state.mode === 'diff') {
        simCache = math.simulateDiff({
          waveformId: state.waveformId,
          apertureEnabled: state.apertureEnabled,
          phaseNoiseDeg: state.phaseNoiseDeg,
          noiseSeed: state.noiseSeed,
          includeField: true,
        });
      } else if (state.mode === 'fft') {
        simCache = math.simulateFFT({
          signalId: state.signalId,
          spatialFreq: state.spatialFreq,
          apertureEnabled: state.apertureEnabled,
          phaseNoiseDeg: state.phaseNoiseDeg,
          noiseSeed: state.noiseSeed,
          includeField: true,
        });
      } else {
        simCache = math.simulateLogic({
          gateId: state.gateId,
          bitA: state.bitA,
          bitB: state.bitB,
          apertureEnabled: state.apertureEnabled,
          phaseNoiseDeg: state.phaseNoiseDeg,
          noiseSeed: state.noiseSeed,
          includeField: true,
        });
      }
      dirtyStatic = true;
      updateKPIsAndInsight();
    }

    function renderModeTabs() {
      modeTabsEl.innerHTML = '';
      for (const m of MODES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.role = 'tab';
        btn.className = 'wc179-btn';
        btn.dataset.active = String(state.mode === m.id);
        btn.setAttribute('aria-selected', String(state.mode === m.id));
        btn.textContent = m.label;
        btn.addEventListener('click', () => {
          if (state.mode === m.id) return;
          state.mode = m.id;
          renderModeTabs();
          renderControls();
          runSimulation();
        });
        modeTabsEl.appendChild(btn);
      }
    }

    function syncTopButtons() {
      apertureToggleBtn.textContent = state.apertureEnabled ? '口径编程：已开启' : '口径编程：已旁路 (裸孔)';
      apertureToggleBtn.dataset.bypass = String(!state.apertureEnabled);
    }

    function renderControls() {
      controlsEl.innerHTML = '';

      if (state.mode === 'matvec') {
        const row1 = document.createElement('div');
        row1.className = 'wc179-ctrl-row';
        const btnWrap = document.createElement('div');
        btnWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
        const lbl = document.createElement('span');
        lbl.style.cssText = 'font-size:11.5px;font-weight:600;color:#475569;margin-right:2px;';
        lbl.textContent = '目标矩阵核 W：';
        btnWrap.appendChild(lbl);
        for (const kId of Object.keys(math.MATVEC_KERNELS)) {
          const k = math.MATVEC_KERNELS[kId];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'wc179-btn';
          b.dataset.active = String(state.kernelId === kId);
          b.textContent = k.shortName;
          b.addEventListener('click', () => {
            state.kernelId = kId;
            renderControls();
            runSimulation();
          });
          btnWrap.appendChild(b);
        }
        row1.appendChild(btnWrap);
        row1.appendChild(makeNoiseSlider());
        controlsEl.appendChild(row1);

        const grid = document.createElement('div');
        grid.className = 'wc179-sliders-4';
        for (let j = 0; j < 4; j++) {
          const box = document.createElement('label');
          box.className = 'wc179-slider-box';
          const head = document.createElement('div');
          head.className = 'wc179-slider-head';
          const name = document.createElement('span');
          name.textContent = `输入喇叭 x${j + 1}`;
          const valSpan = document.createElement('span');
          valSpan.style.cssText = 'font-family:ui-monospace,monospace;font-weight:700;color:#0f766e;';
          valSpan.textContent = fmtSigned(state.inputs[j], 1);
          head.appendChild(name);
          head.appendChild(valSpan);

          const inp = document.createElement('input');
          inp.type = 'range';
          inp.min = '-1';
          inp.max = '1';
          inp.step = '0.1';
          inp.value = String(state.inputs[j]);
          inp.className = 'wc179-range';
          inp.addEventListener('input', () => {
            state.inputs[j] = Number(inp.value);
            valSpan.textContent = fmtSigned(state.inputs[j], 1);
            runSimulation();
          });
          box.appendChild(head);
          box.appendChild(inp);
          grid.appendChild(box);
        }
        controlsEl.appendChild(grid);
      } else if (state.mode === 'diff') {
        const row = document.createElement('div');
        row.className = 'wc179-ctrl-row';
        const btnWrap = document.createElement('div');
        btnWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
        const lbl = document.createElement('span');
        lbl.style.cssText = 'font-size:11.5px;font-weight:600;color:#475569;margin-right:2px;';
        lbl.textContent = '入射波前轮廓 E_in(x)：';
        btnWrap.appendChild(lbl);
        for (const wId of Object.keys(math.DIFF_WAVEFORMS)) {
          const w = math.DIFF_WAVEFORMS[wId];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'wc179-btn';
          b.dataset.active = String(state.waveformId === wId);
          b.textContent = w.name;
          b.addEventListener('click', () => {
            state.waveformId = wId;
            renderControls();
            runSimulation();
          });
          btnWrap.appendChild(b);
        }
        row.appendChild(btnWrap);
        row.appendChild(makeNoiseSlider());
        controlsEl.appendChild(row);
      } else if (state.mode === 'fft') {
        const row = document.createElement('div');
        row.className = 'wc179-ctrl-row';
        const btnWrap = document.createElement('div');
        btnWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
        const lbl = document.createElement('span');
        lbl.style.cssText = 'font-size:11.5px;font-weight:600;color:#475569;margin-right:2px;';
        lbl.textContent = '入射空间信号：';
        btnWrap.appendChild(lbl);
        for (const sId of Object.keys(math.FFT_SIGNALS)) {
          const s = math.FFT_SIGNALS[sId];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'wc179-btn';
          b.dataset.active = String(state.signalId === sId);
          b.textContent = s.name;
          b.addEventListener('click', () => {
            state.signalId = sId;
            renderControls();
            runSimulation();
          });
          btnWrap.appendChild(b);
        }
        row.appendChild(btnWrap);
        controlsEl.appendChild(row);

        const sGrid = document.createElement('div');
        sGrid.className = 'wc179-sliders-2';
        const fBox = document.createElement('label');
        fBox.className = 'wc179-slider-box';
        const fHead = document.createElement('div');
        fHead.className = 'wc179-slider-head';
        const fLbl = document.createElement('span');
        fLbl.textContent = state.signalId === 'dual' ? '主空间频率 f₁ (另一频 f₂ = f₁+4)' : '斜入射空间频率 kₓ 通道';
        const fVal = document.createElement('span');
        fVal.style.cssText = 'font-family:ui-monospace,monospace;font-weight:700;color:#0f766e;';
        fVal.textContent = state.spatialFreq > 0 ? `+${state.spatialFreq}` : String(state.spatialFreq);
        fHead.appendChild(fLbl);
        fHead.appendChild(fVal);
        const fInp = document.createElement('input');
        fInp.type = 'range';
        fInp.min = state.signalId === 'dual' ? '2' : '-8';
        fInp.max = '8';
        fInp.step = '1';
        fInp.value = String(state.spatialFreq);
        fInp.className = 'wc179-range';
        fInp.disabled = state.signalId === 'square';
        fInp.addEventListener('input', () => {
          state.spatialFreq = Number(fInp.value);
          fVal.textContent = state.spatialFreq > 0 ? `+${state.spatialFreq}` : String(state.spatialFreq);
          runSimulation();
        });
        fBox.appendChild(fHead);
        fBox.appendChild(fInp);
        sGrid.appendChild(fBox);
        sGrid.appendChild(makeNoiseSlider(true));
        controlsEl.appendChild(sGrid);
      } else {
        const row = document.createElement('div');
        row.className = 'wc179-ctrl-row';
        const gateWrap = document.createElement('div');
        gateWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
        const lbl = document.createElement('span');
        lbl.style.cssText = 'font-size:11.5px;font-weight:600;color:#475569;margin-right:2px;';
        lbl.textContent = '波域逻辑门：';
        gateWrap.appendChild(lbl);
        for (const gId of ['XOR', 'AND', 'OR']) {
          const g = math.LOGIC_GATES[gId];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'wc179-btn';
          b.dataset.active = String(state.gateId === gId);
          b.textContent = g.name;
          b.addEventListener('click', () => {
            state.gateId = gId;
            renderControls();
            runSimulation();
          });
          gateWrap.appendChild(b);
        }

        const bitWrap = document.createElement('div');
        bitWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
        const btnA = document.createElement('button');
        btnA.type = 'button';
        btnA.className = 'wc179-btn wc179-btn-bit';
        btnA.dataset.active = String(state.bitA === 1);
        btnA.textContent = `输入 A = ${state.bitA}`;
        btnA.addEventListener('click', () => {
          state.bitA = state.bitA ? 0 : 1;
          renderControls();
          runSimulation();
        });

        const btnB = document.createElement('button');
        btnB.type = 'button';
        btnB.className = 'wc179-btn wc179-btn-bit';
        btnB.dataset.active = String(state.bitB === 1);
        btnB.textContent = `输入 B = ${state.bitB}`;
        btnB.addEventListener('click', () => {
          state.bitB = state.bitB ? 0 : 1;
          renderControls();
          runSimulation();
        });

        bitWrap.appendChild(btnA);
        bitWrap.appendChild(btnB);
        row.appendChild(gateWrap);
        row.appendChild(bitWrap);
        row.appendChild(makeNoiseSlider());
        controlsEl.appendChild(row);
      }
    }

    function makeNoiseSlider(fullWidth) {
      const box = document.createElement('label');
      box.className = 'wc179-slider-box';
      if (!fullWidth) box.style.minWidth = '168px';
      const head = document.createElement('div');
      head.className = 'wc179-slider-head';
      const lbl = document.createElement('span');
      lbl.textContent = '口径相位量化误差 σ';
      const val = document.createElement('span');
      val.style.cssText = 'font-family:ui-monospace,monospace;font-weight:700;color:#475569;';
      val.textContent = `${state.phaseNoiseDeg}°`;
      head.appendChild(lbl);
      head.appendChild(val);

      const inp = document.createElement('input');
      inp.type = 'range';
      inp.min = '0';
      inp.max = '45';
      inp.step = '3';
      inp.value = String(state.phaseNoiseDeg);
      inp.className = 'wc179-range';
      inp.addEventListener('input', () => {
        state.phaseNoiseDeg = Number(inp.value);
        val.textContent = `${state.phaseNoiseDeg}°`;
        runSimulation();
      });
      box.appendChild(head);
      box.appendChild(inp);
      return box;
    }

    function updateKPIsAndInsight() {
      const s = simCache;
      if (!s) return;

      const accColor = !s.apertureEnabled || s.accuracyPct < 75 ? '#b45309' : '#0f766e';
      kpiAccEl.style.color = accColor;
      kpiAccEl.textContent = `${s.latencyNs.toFixed(2)} ns · ${s.accuracyPct.toFixed(1)}%`;

      insightEl.dataset.warn = String(!s.apertureEnabled || s.accuracyPct < 75);

      if (s.mode === 'matvec') {
        kpiOpEl.textContent = s.kernel.formula;
        kpiOutEl.textContent = `[${s.yWave.map((v) => fmtSigned(v, 2)).join(', ')}]`;
        kpiOutEl.style.fontSize = '11.5px';
        fieldBadgeEl.textContent = `4输入喇叭 → 64元可编程超表面(${s.kernel.shortName}) → 4输出探测喇叭`;
        resultTitleEl.textContent = '3. 4端口波计算输出 y_wave vs 数字理论值 W·x';
        resultSubEl.textContent = `RMSE = ${s.rmse.toFixed(3)}`;
        insightEl.textContent = !s.apertureEnabled
          ? '当前已旁路超表面相位调制（裸孔自由衍射），电磁波无法按目标矩阵核 W 精确干涉聚焦，输出保真度骤降；重新开启口径编程即可恢复光速矩阵运算。'
          : `物理机理：${s.kernel.desc}电磁波穿过 25.7 cm 自由空间与 64 单元变容超表面仅耗时 ${s.latencyNs.toFixed(2)} ns，无需 ADC 采样或数字乘加器即完成全部 16 次复数乘加运算。`;
      } else if (s.mode === 'diff') {
        kpiOutEl.style.fontSize = '12.5px';
        kpiOpEl.textContent = 'H(kₓ) = i·kₓ (空间微分)';
        kpiOutEl.textContent = `检出 ${s.edgeIndices.length} 条显著边缘峰`;
        fieldBadgeEl.textContent = `入射波前(${s.waveform.name}) → 傅里叶面 π 相位跳变超表面 → 边缘输出面`;
        resultTitleEl.textContent = '3. 空间微分输出 |E_out(x)| vs 理论导数 |∂E/∂x|';
        resultSubEl.textContent = `边缘峰值数 = ${s.edgeIndices.length}`;
        insightEl.textContent = !s.apertureEnabled
          ? '超表面微分核已旁路（传递函数退化为 1），入射波前直接透射而未提取边缘；开启口径后，kₓ=0 处的 π 相位跳变令平坦区相消归零、跳变边缘相长成峰。'
          : `物理机理：${s.waveform.desc}超表面在空间频谱中心引入 π 相位跃变并按 |kₓ| 线性加权，波包平顶区相消归零，仅在空间跳变边缘处输出尖锐亮峰。`;
      } else if (s.mode === 'fft') {
        kpiOpEl.textContent = 'φ(x) = −kx² / 2f (物理透镜)';
        kpiOutEl.textContent = `焦面主谱峰 k = ${s.peakFreqBin > 0 ? '+' : ''}${s.peakFreqBin}`;
        fieldBadgeEl.textContent = `空间信号输入 → 二次相位超表面透镜 → 焦面频谱探测阵`;
        resultTitleEl.textContent = '3. 焦面电磁波谱 |E_out(x_f)| vs 离散傅里叶 DFT';
        resultSubEl.textContent = `主峰通道 k = ${s.peakFreqBin}`;
        insightEl.textContent = !s.apertureEnabled
          ? '二次相位透镜已旁路，电磁波在焦面无法抵消菲涅尔二次相位项，频谱弥散无法分辨频率分量；开启口径编程即可恢复物理傅里叶变换。'
          : `物理机理：${s.signal.desc}超表面施加 −kx²/(2f) 二次相位补偿，恰好抵消菲涅尔衍射积分中的二次相位因子，使焦面场分布自然等于入射场的连续傅里叶变换。`;
      } else {
        kpiOpEl.textContent = `${s.gate.name} · 阈值 ${s.thresholdPower.toFixed(2)}`;
        kpiOutEl.textContent = `A=${s.bitA}, B=${s.bitB} → Y = ${s.outputBit} (P=${s.power.toFixed(2)})`;
        fieldBadgeEl.textContent = `A/B 微波激励口 → 干涉超表面(${s.gate.id}) → 探测口 Y`;
        resultTitleEl.textContent = '3. 四组输入真值表功率响应与判决阈值';
        resultSubEl.textContent = `真值表通过 ${s.passCount}/4`;
        insightEl.textContent = !s.apertureEnabled
          ? '干涉口径编程已旁路，A/B 两路波在探测口丧失精确相位关系，逻辑判决出错；开启口径即可恢复相干干涉真值表。'
          : `物理机理：${s.gate.mechanism}当前输入 (A=${s.bitA}, B=${s.bitB}) 在探测口产生归一化功率 ${s.power.toFixed(2)}，判决输出 Y = ${s.outputBit}（理论值 ${s.expectedBit}）。`;
      }
    }

    // ========================
    // CANVAS 1: LIVE 2D WAVE PROPAGATION FIELD
    // ========================
    function drawFieldCanvas() {
      const s = simCache;
      if (!s || !s.field2D) return;
      const { ctx, w, h } = setupCanvas(fieldCanvas);

      const padL = 56;
      const padR = 56;
      const padT = 18;
      const padB = 22;
      const plotW = Math.max(120, w - padL - padR);
      const plotH = Math.max(80, h - padT - padB);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      // Render animated complex field Re{E(x,z) * exp(-i*wt)} into offscreen bitmap
      const { nx, nz, fieldRe, fieldIm } = s.field2D;
      if (offCanvas.width !== nz || offCanvas.height !== nx) {
        offCanvas.width = nz;
        offCanvas.height = nx;
        offImg = offCtx.createImageData(nz, nx);
      }
      const data = offImg.data;
      const cosT = Math.cos(-state.waveTime);
      const sinT = Math.sin(-state.waveTime);

      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          const fIdx = iz * nx + ix;
          const re = fieldRe[fIdx];
          const im = fieldIm[fIdx];
          const inst = re * cosT - im * sinT; // instantaneous E-field wave crest/trough
          const mag = Math.hypot(re, im);
          const v = Math.max(-1, Math.min(1, inst * 1.15));
          const env = Math.min(1, Math.pow(mag, 0.72));

          // Clean white-paper scientific diverging colormap:
          // positive wave crest -> rich teal (#0d9488), negative trough -> warm amber/coral (#ea580c), zero -> soft alabaster (#f8fafc)
          let r = 248;
          let g = 250;
          let b = 252;
          if (v >= 0) {
            const t = Math.min(1, v * (0.45 + 0.55 * env));
            r = Math.round(248 * (1 - t) + 13 * t);
            g = Math.round(250 * (1 - t) + 148 * t);
            b = Math.round(252 * (1 - t) + 136 * t);
          } else {
            const t = Math.min(1, -v * (0.45 + 0.55 * env));
            r = Math.round(248 * (1 - t) + 234 * t);
            g = Math.round(250 * (1 - t) + 88 * t);
            b = Math.round(252 * (1 - t) + 12 * t);
          }
          const pIdx = (ix * nz + iz) * 4;
          data[pIdx] = r;
          data[pIdx + 1] = g;
          data[pIdx + 2] = b;
          data[pIdx + 3] = 255;
        }
      }
      offCtx.putImageData(offImg, 0, 0);

      // Blit wave field smoothly inside plot box
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(offCanvas, padL, padT, plotW, plotH);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.strokeRect(padL, padT, plotW, plotH);
      ctx.restore();

      // Draw central programmable metasurface aperture plane (64 varactor meta-atoms)
      const midX = padL + plotW * 0.5;
      const stripW = 10;
      ctx.fillStyle = s.apertureEnabled ? '#0f2922' : '#94a3b8';
      ctx.fillRect(midX - stripW / 2 - 2, padT - 2, stripW + 4, plotH + 4);
      const cellH = plotH / math.N_META;
      for (let n = 0; n < math.N_META; n++) {
        const cy = padT + n * cellH;
        ctx.fillStyle = s.apertureEnabled
          ? phaseToCss(s.aperturePhase[n], s.apertureAmp[n])
          : '#cbd5e1';
        ctx.fillRect(midX - stripW / 2, cy, stripW, Math.max(1.2, cellH - 0.35));
      }

      // Draw Left Input Plane & Right Output Plane hardware elements
      const mapPortY = (xLam) => padT + ((xLam + math.APERTURE_W_LAM / 2) / math.APERTURE_W_LAM) * plotH;

      if (s.mode === 'matvec' || s.mode === 'logic') {
        const inVals = s.mode === 'matvec' ? s.inputs : [s.bitA, 0, 0, s.bitB];
        const inLabels = s.mode === 'matvec' ? ['x₁', 'x₂', 'x₃', 'x₄'] : ['A', '', '', 'B'];
        for (let j = 0; j < 4; j++) {
          if (s.mode === 'logic' && (j === 1 || j === 2)) continue;
          const py = mapPortY(math.IN_PORT_POS_LAM[j]);
          const amp = Math.abs(inVals[j]);
          // Gold waveguide feed horn trapezoid
          ctx.beginPath();
          ctx.moveTo(padL - 22, py - 7);
          ctx.lineTo(padL - 2, py - 12);
          ctx.lineTo(padL - 2, py + 12);
          ctx.lineTo(padL - 22, py + 7);
          ctx.closePath();
          ctx.fillStyle = amp > 0.05 ? '#f59e0b' : '#cbd5e1';
          ctx.fill();
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(inLabels[j], padL - 26, py);
        }

        // Right output detector horns
        for (let i = 0; i < 4; i++) {
          if (s.mode === 'logic' && i !== 1) continue;
          const py = mapPortY(math.OUT_PORT_POS_LAM[i]);
          const mag = s.mode === 'matvec' ? Math.min(1, Math.abs(s.yWave[i]) / 1.4) : Math.min(1, s.power);
          const isHigh = s.mode === 'logic' ? s.outputBit === 1 : mag > 0.2;
          ctx.beginPath();
          ctx.moveTo(padL + plotW + 2, py - 12);
          ctx.lineTo(padL + plotW + 22, py - 7);
          ctx.lineTo(padL + plotW + 22, py + 7);
          ctx.lineTo(padL + plotW + 2, py + 12);
          ctx.closePath();
          ctx.fillStyle = isHigh ? '#0d9488' : '#cbd5e1';
          ctx.fill();
          ctx.strokeStyle = '#134e4a';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          const outLbl = s.mode === 'matvec' ? `y${i + 1}` : `Y=${s.outputBit}`;
          ctx.fillText(outLbl, padL + plotW + 25, py);
        }
      } else {
        // Continuous wavefront bar on left (input) and right (output)
        const inArr = s.mode === 'diff' ? s.inputProfile : s.inputReal;
        const outArr = s.mode === 'diff' ? s.outputMag : s.waveSpectrum;
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let n = 0; n < inArr.length; n++) {
          const py = padT + ((n + 0.5) / inArr.length) * plotH;
          const px = padL - 6 - Math.max(0, Math.abs(inArr[n])) * 34;
          if (n === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let n = 0; n < outArr.length; n++) {
          const py = padT + ((n + 0.5) / outArr.length) * plotH;
          const px = padL + plotW + 6 + Math.max(0, outArr[n]) * 38;
          if (n === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Plane captions
      ctx.fillStyle = '#475569';
      ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.fillText('输入馈源面 (z=0)', padL, padT - 5);
      ctx.textAlign = 'center';
      ctx.fillStyle = s.apertureEnabled ? '#0f766e' : '#b45309';
      ctx.fillText(s.apertureEnabled ? '可编程超表面物理口径 (64元)' : '裸孔旁路 (无相位编程)', midX, padT - 5);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#475569';
      ctx.fillText('输出探测面 (z=24λ)', padL + plotW, padT - 5);

      // Legend bottom
      ctx.font = '10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f766e';
      ctx.fillText('■ +E 波峰', padL, h - 6);
      ctx.fillStyle = '#ea580c';
      ctx.fillText('■ −E 波谷', padL + 72, h - 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#64748b';
      ctx.fillText(`f₀ = 28 GHz · λ = 10.7 mm · 传播耗时 ${s.latencyNs.toFixed(2)} ns`, padL + plotW, h - 6);
    }

    // ========================
    // CANVAS 2: APERTURE PHASE & AMPLITUDE PROFILE (STATIC)
    // ========================
    function drawApertureCanvas() {
      const s = simCache;
      if (!s) return;
      const { ctx, w, h } = setupCanvas(apertureCanvas);
      ctx.clearRect(0, 0, w, h);

      const padL = 34;
      const padR = 14;
      const padT = 12;
      const padB = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      // Grid lines (+pi, 0, -pi)
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (const frac of [0, 0.5, 1]) {
        const y = padT + frac * plotH;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#64748b';
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('+π', padL - 5, padT);
      ctx.fillText('0', padL - 5, padT + plotH * 0.5);
      ctx.fillText('−π', padL - 5, padT + plotH);

      const N = s.aperturePhase.length;
      const stepX = plotW / N;

      // Draw amplitude bars faintly behind
      for (let n = 0; n < N; n++) {
        const x = padL + n * stepX;
        const ampH = s.apertureAmp[n] * plotH * 0.92;
        ctx.fillStyle = s.apertureEnabled ? 'rgba(217, 119, 6, 0.16)' : 'rgba(148, 163, 184, 0.18)';
        ctx.fillRect(x, padT + plotH - ampH, Math.max(1.5, stepX - 0.8), ampH);
      }

      // Draw phase curve φ(x) in teal (breaking cleanly at +/-pi wraps)
      ctx.strokeStyle = s.apertureEnabled ? '#0f766e' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let n = 0; n < N; n++) {
        const x = padL + (n + 0.5) * stepX;
        const y = padT + (0.5 - s.aperturePhase[n] / (2 * Math.PI)) * plotH;
        if (n === 0 || Math.abs(s.aperturePhase[n] - s.aperturePhase[n - 1]) > Math.PI * 1.1) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Bottom legend
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#0f766e';
      ctx.fillText('— 相位分布 φ(x)', padL, h - 5);
      ctx.fillStyle = '#b45309';
      ctx.fillText('■ 幅度透过率 |T(x)|', padL + 105, h - 5);
    }

    // ========================
    // CANVAS 3: COMPUTATION OUTPUT READOUT VS TARGET (STATIC)
    // ========================
    function drawResultCanvas() {
      const s = simCache;
      if (!s) return;
      const { ctx, w, h } = setupCanvas(resultCanvas);
      ctx.clearRect(0, 0, w, h);

      const padL = 34;
      const padR = 14;
      const padT = 14;
      const padB = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      if (s.mode === 'matvec') {
        const maxVal = Math.max(
          1.2,
          ...s.yWave.map((v) => Math.abs(v)),
          ...s.yTarget.map((v) => Math.abs(v))
        );
        const zeroY = padT + plotH * 0.5;

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, zeroY);
        ctx.lineTo(padL + plotW, zeroY);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`+${maxVal.toFixed(1)}`, padL - 4, padT);
        ctx.fillText('0', padL - 4, zeroY);
        ctx.fillText(`−${maxVal.toFixed(1)}`, padL - 4, padT + plotH);

        const groupW = plotW / 4;
        const barW = Math.min(26, groupW * 0.30);

        for (let i = 0; i < 4; i++) {
          const cx = padL + (i + 0.5) * groupW;
          const hTarget = (s.yTarget[i] / maxVal) * (plotH * 0.46);
          const hWave = (s.yWave[i] / maxVal) * (plotH * 0.46);

          // Target bar (slate)
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(cx - barW - 2, hTarget >= 0 ? zeroY - hTarget : zeroY, barW, Math.abs(hTarget));

          // Physical wave bar (teal)
          ctx.fillStyle = s.apertureEnabled ? '#0f766e' : '#d97706';
          ctx.fillRect(cx + 2, hWave >= 0 ? zeroY - hWave : zeroY, barW, Math.abs(hWave));

          // Label below
          ctx.fillStyle = '#334155';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillText(`y${i + 1}=${fmtSigned(s.yWave[i], 2)}`, cx, h - 5);
        }

        // Top right legend
        ctx.textAlign = 'right';
        ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
        ctx.fillStyle = '#0f766e';
        ctx.fillText('■ 物理波输出', padL + plotW - 72, padT - 2);
        ctx.fillStyle = '#64748b';
        ctx.fillText('■ 数字理论值', padL + plotW, padT - 2);
      } else if (s.mode === 'diff' || s.mode === 'fft') {
        const waveArr = s.mode === 'diff' ? s.outputMag : s.waveSpectrum;
        const refArr = s.mode === 'diff' ? s.targetMag : s.targetSpectrum;
        const N = waveArr.length;

        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.strokeRect(padL, padT, plotW, plotH);

        // Optional light input silhouette in diff mode
        if (s.mode === 'diff') {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
          ctx.beginPath();
          ctx.moveTo(padL, padT + plotH);
          for (let n = 0; n < N; n++) {
            const x = padL + (n / (N - 1)) * plotW;
            const y = padT + (1 - s.inputProfile[n] * 0.9) * plotH;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(padL + plotW, padT + plotH);
          ctx.closePath();
          ctx.fill();
        }

        // Analytical reference dashed line
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let n = 0; n < N; n++) {
          const x = padL + (n / (N - 1)) * plotW;
          const y = padT + (1 - refArr[n] * 0.92) * plotH;
          if (n === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Physical wave output curve
        ctx.strokeStyle = s.apertureEnabled ? '#0f766e' : '#d97706';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let n = 0; n < N; n++) {
          const x = padL + (n / (N - 1)) * plotW;
          const y = padT + (1 - waveArr[n] * 0.92) * plotH;
          if (n === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Highlight detected peaks
        if (s.mode === 'diff') {
          for (const idx of s.edgeIndices) {
            const px = padL + (idx / (N - 1)) * plotW;
            const py = padT + (1 - waveArr[idx] * 0.92) * plotH;
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.arc(px, py, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.fillStyle = '#64748b';
        ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText('1.0', padL - 4, padT + 4);
        ctx.fillText('0.0', padL - 4, padT + plotH);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#0f766e';
        ctx.fillText('— 物理波输出', padL, h - 5);
        ctx.fillStyle = '#64748b';
        ctx.fillText('--- 理论参考', padL + 84, h - 5);
      } else {
        // Logic gate 4-row truth-table power bars + threshold dashed line
        const maxP = Math.max(1.15, ...s.truthTable.map((r) => r.power));
        const thY = padT + (1 - s.thresholdPower / maxP) * plotH;

        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.strokeRect(padL, padT, plotW, plotH);

        const groupW = plotW / 4;
        const barW = Math.min(34, groupW * 0.54);

        for (let i = 0; i < 4; i++) {
          const row = s.truthTable[i];
          const isCur = row.bitA === s.bitA && row.bitB === s.bitB;
          const cx = padL + (i + 0.5) * groupW;
          const bh = Math.min(1, row.power / maxP) * plotH;

          if (isCur) {
            ctx.fillStyle = 'rgba(20, 184, 166, 0.11)';
            ctx.fillRect(padL + i * groupW + 2, padT + 1, groupW - 4, plotH - 2);
          }

          ctx.fillStyle = row.pass ? (row.outputBit ? '#0f766e' : '#94a3b8') : '#dc2626';
          ctx.fillRect(cx - barW / 2, padT + plotH - bh, barW, bh);

          ctx.fillStyle = isCur ? '#0f172a' : '#475569';
          ctx.font = isCur ? '700 10.5px ui-monospace,monospace' : '500 10px ui-monospace,monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(`(${row.bitA},${row.bitB})→${row.outputBit}`, cx, h - 5);

          ctx.fillStyle = '#334155';
          ctx.font = '10px ui-monospace,monospace';
          ctx.fillText(row.power.toFixed(2), cx, Math.max(padT + 10, padT + plotH - bh - 3));
        }

        // Threshold dashed line
        ctx.save();
        ctx.setLineDash([5, 3]);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(padL, thY);
        ctx.lineTo(padL + plotW, thY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#b45309';
        ctx.font = '600 10px ui-monospace,monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`判决阈值 ${s.thresholdPower.toFixed(2)}`, padL + plotW - 4, Math.max(padT + 10, thY - 4));
      }
    }

    // Event bindings
    apertureToggleBtn.addEventListener('click', () => {
      state.apertureEnabled = !state.apertureEnabled;
      syncTopButtons();
      runSimulation();
    });

    randomizeBtn.addEventListener('click', () => {
      state.noiseSeed = (state.noiseSeed * 1664525 + 1013904223) >>> 0;
      if (state.mode === 'matvec') {
        state.inputs = [0, 1, 2, 3].map(() => Math.round((Math.random() * 2 - 1) * 10) / 10);
      } else if (state.mode === 'diff') {
        const ids = Object.keys(math.DIFF_WAVEFORMS);
        const idx = ids.indexOf(state.waveformId);
        state.waveformId = ids[(idx + 1) % ids.length];
      } else if (state.mode === 'fft') {
        state.spatialFreq = state.signalId === 'dual' ? 2 + Math.floor(Math.random() * 6) : Math.floor(Math.random() * 15) - 7;
      } else {
        const nextPair = ((state.bitA * 2 + state.bitB + 1) % 4);
        state.bitA = (nextPair >> 1) & 1;
        state.bitB = nextPair & 1;
      }
      renderControls();
      runSimulation();
    });

    renderModeTabs();
    syncTopButtons();
    renderControls();
    runSimulation();

    // Animation loop (~30fps for live propagating wave field; static plots only on dirtyStatic)
    let rafId = 0;
    let lastPaint = 0;
    let disposed = false;

    const onResize = () => {
      dirtyStatic = true;
    };
    window.addEventListener('resize', onResize);

    function frame(now) {
      if (disposed) return;
      if (!lastPaint || now - lastPaint >= 33) {
        const dt = lastPaint ? Math.min(0.08, (now - lastPaint) / 1000) : 0.033;
        lastPaint = now;
        state.waveTime = (state.waveTime + dt * 5.2) % (Math.PI * 2);
        drawFieldCanvas();
        if (dirtyStatic) {
          drawApertureCanvas();
          drawResultCanvas();
          dirtyStatic = false;
        }
      }
      rafId = window.requestAnimationFrame(frame);
    }
    rafId = window.requestAnimationFrame(frame);

    return function cleanup() {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  };
})();
