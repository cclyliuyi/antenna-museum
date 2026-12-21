// Paradigm Showcase 3D Hover Preview Scenes (6 representative exhibits):
//   1. NO.060 — 和差波束 (Σ / Δ): All-brass 2x2 monopulse pyramidal horn cluster + rear comparator magic-T manifold
//   2. NO.081 — 相控阵波束扫描: Shallow silver 64T64R frame tray + 8×8 ±45° gold X-dipoles + bottom RF ports + sweeping beam
//   3. NO.091 — 智能超表面反射调控: Dark-green PCB w/ white perimeter silkscreen + 10×10 1-bit gold/cyan patches + steered beam
//   4. NO.094 — OAM 涡旋电磁波: Solid CIRCULAR dark-green PCB disc + 8 radial gold-rimmed patches + 3D corkscrew wavefront
//   5. NO.069 — 介质谐振器内部模场 (DRA): Black anodized bezel + warm copper ground + gold SMA + tall white ceramic cylinder w/ HEM11δ core
//   6. NO.131 — 旋转磁偶极子 (AMEBA): Horizontal desktop aluminum rig + black DC motor + bearing blocks + clear acrylic cylinder + spinning red/blue magnet
//
// Registered into window.__registerAntenna3DScenes alongside wire, extended, and aperture scenes.
(function () {
  if (typeof window === 'undefined' || !window.__ANTENNA_3D_HELPERS || !window.__registerAntenna3DScenes) return;

  const { shade, drawSphere, BRASS, DARK_METAL } = window.__ANTENNA_3D_HELPERS;

  const ALU = [196, 206, 218];
  const ALU_LIGHT = [226, 232, 240];
  const ALU_DARK = [112, 126, 144];
  const BRASS_RAW = [214, 174, 86];
  const BRASS_DARK = [166, 124, 46];
  const GOLD_PATCH = [232, 192, 92];
  const COPPER_PLATE = [208, 134, 86];
  const PCB_DARK = [24, 78, 52];
  const PCB_RIM = [18, 58, 38];
  const BLACK_ANO = [34, 38, 46];
  const MOTOR_BLK = [42, 46, 54];

  function polyNormal(pts) {
    if (pts.length < 3) return [0, 1, 0];
    const a = pts[0], b = pts[1], c = pts[2];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  }

  function lambertRGB(base, nx, ny, nz, minL = 0.50, maxL = 1.18) {
    const len = Math.hypot(nx, ny, nz) || 1;
    const dot = (-0.42 * nx + 0.72 * ny - 0.55 * nz) / len;
    const k = minL + (maxL - minL) * Math.max(0, Math.min(1, dot * 0.5 + 0.5));
    return shade(base, k);
  }

  function addQuad(items, proj, ctx, pts3, fill, stroke, lw = 0.7, zBias = 0) {
    let zSum = 0;
    const p2 = pts3.map((p) => {
      const q = proj(p[0], p[1], p[2]);
      zSum += q.z;
      return q;
    });
    items.push({
      z: zSum / pts3.length + zBias,
      draw: () => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p2[0].sx, p2[0].sy);
        for (let i = 1; i < p2.length; i++) ctx.lineTo(p2[i].sx, p2[i].sy);
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw;
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.restore();
      },
    });
  }

  function addShadedQuad(items, proj, ctx, pts3, rgb, stroke, lw = 0.65, zBias = 0, minL = 0.52, maxL = 1.16) {
    const n = polyNormal(pts3);
    addQuad(items, proj, ctx, pts3, lambertRGB(rgb, n[0], n[1], n[2], minL, maxL), stroke, lw, zBias);
  }

  function addBox(items, proj, ctx, cx, cy, cz, sx, sy, sz, rgb, stroke = 'rgba(51,65,85,0.34)', zBias = 0.1) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const v = [
      [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz],
    ];
    const faces = [
      [0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7],
      [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0],
    ];
    for (const f of faces) {
      addShadedQuad(items, proj, ctx, [v[f[0]], v[f[1]], v[f[2]], v[f[3]]], rgb, stroke, 0.65, zBias);
    }
  }

  function addLine(items, proj, ctx, a, b, color, lw = 1.8, zBias = 0, dash = null) {
    const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
    items.push({
      z: mid.z + zBias,
      draw: () => {
        const p1 = proj(a[0], a[1], a[2]);
        const p2 = proj(b[0], b[1], b[2]);
        if (!Number.isFinite(p1.sx) || !Number.isFinite(p2.sx)) return;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
        ctx.restore();
      },
    });
  }

  function addArrow3D(items, proj, ctx, a, b, color, lw = 2.0, headLen = 6.5, zBias = -0.1) {
    const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
    items.push({
      z: mid.z + zBias,
      draw: () => {
        const p1 = proj(a[0], a[1], a[2]);
        const p2 = proj(b[0], b[1], b[2]);
        const dx = p2.sx - p1.sx, dy = p2.sy - p1.sy;
        const len = Math.hypot(dx, dy);
        if (len < 3) return;
        const ux = dx / len, uy = dy / len;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
        const hx = p2.sx, hy = p2.sy;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx - ux * headLen - uy * headLen * 0.48, hy - uy * headLen + ux * headLen * 0.48);
        ctx.lineTo(hx - ux * headLen + uy * headLen * 0.48, hy - uy * headLen - ux * headLen * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
    });
  }

  // Horizontal cylinder along X axis (used for DC motor, drive shaft, acrylic housing, and spinning magnet in NO.131)
  function addCylX(items, proj, ctx, x0, x1, cy, cz, r, nt, fillOrRgb, stroke, zBias = 0.05, caps = true) {
    const isTranslucent = typeof fillOrRgb === 'string';
    for (let i = 0; i < nt; i++) {
      const a0 = (i / nt) * Math.PI * 2;
      const a1 = ((i + 1) / nt) * Math.PI * 2;
      const pts = [
        [x0, cy + Math.cos(a0) * r, cz + Math.sin(a0) * r],
        [x1, cy + Math.cos(a0) * r, cz + Math.sin(a0) * r],
        [x1, cy + Math.cos(a1) * r, cz + Math.sin(a1) * r],
        [x0, cy + Math.cos(a1) * r, cz + Math.sin(a1) * r],
      ];
      if (isTranslucent) {
        addQuad(items, proj, ctx, pts, fillOrRgb, stroke, 0.45, zBias);
      } else {
        addShadedQuad(items, proj, ctx, pts, fillOrRgb, stroke, 0.45, zBias, 0.48, 1.15);
      }
    }
    if (caps) {
      for (const xEnd of [x0, x1]) {
        const capPts = [];
        for (let i = 0; i < nt; i++) {
          const a = (i / nt) * Math.PI * 2;
          capPts.push([xEnd, cy + Math.cos(a) * r, cz + Math.sin(a) * r]);
        }
        if (isTranslucent) {
          addQuad(items, proj, ctx, capPts, fillOrRgb, stroke, 0.65, zBias);
        } else {
          addShadedQuad(items, proj, ctx, capPts, fillOrRgb, stroke, 0.65, zBias);
        }
      }
    }
  }

  // Solid circular PCB disc facing -z (with rim thickness)
  function addCircDiscZ(items, proj, ctx, cx, cy, zFront, thickness, R, nt, frontRgb, rimRgb, stroke, zBias = 0.18) {
    const zBack = zFront + thickness;
    const frontPts = [];
    const backPts = [];
    for (let i = 0; i < nt; i++) {
      const a = (i / nt) * Math.PI * 2;
      frontPts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, zFront]);
      backPts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, zBack]);
    }
    addShadedQuad(items, proj, ctx, backPts.slice().reverse(), rimRgb, stroke, 0.55, zBias + 0.08, 0.55, 0.92);
    for (let i = 0; i < nt; i++) {
      const j = (i + 1) % nt;
      addShadedQuad(items, proj, ctx, [frontPts[i], frontPts[j], backPts[j], backPts[i]], rimRgb, 'rgba(15,23,42,0.22)', 0.45, zBias + 0.04, 0.52, 1.05);
    }
    addShadedQuad(items, proj, ctx, frontPts, frontRgb, stroke, 0.85, zBias, 0.78, 1.08);
  }

  function drawShadow(ctx, proj, x, y, z, rx, rz, alpha = 0.08) {
    const sc = proj(x, y, z);
    const pr = proj(x + rx, y, z);
    const rPx = Math.max(24, Math.hypot(pr.sx - sc.sx, pr.sy - sc.sy));
    const ratio = Math.max(0.18, Math.min(0.45, (rz / rx) * 0.45));
    ctx.save();
    ctx.translate(sc.sx, sc.sy);
    ctx.scale(1, ratio);
    const sg = ctx.createRadialGradient(0, 0, rPx * 0.08, 0, 0, rPx);
    sg.addColorStop(0, `rgba(15, 23, 42, ${alpha.toFixed(3)})`);
    sg.addColorStop(0.58, `rgba(15, 23, 42, ${(alpha * 0.35).toFixed(3)})`);
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Smooth translucent 3D teardrop radiation lobe along arbitrary unit direction
  function addBeamLobe(items, proj, ctx, origin, dir, length, width, fillColor, strokeColor, zBias = -0.18) {
    const dLen = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const fx = dir[0] / dLen, fy = dir[1] / dLen, fz = dir[2] / dLen;
    const up = Math.abs(fy) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let ux = up[1] * fz - up[2] * fy;
    let uy = up[2] * fx - up[0] * fz;
    let uz = up[0] * fy - up[1] * fx;
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = fy * uz - fz * uy;
    const vy = fz * ux - fx * uz;
    const vz = fx * uy - fy * ux;

    const segU = 10, segP = 18;
    const ptAt = (s, phi) => {
      const r = width * Math.sin(s * Math.PI) * Math.pow(Math.sin(s * Math.PI * 0.85 + 0.12), 0.75);
      const ax = s * length;
      return [
        origin[0] + fx * ax + (ux * Math.cos(phi) + vx * Math.sin(phi)) * r,
        origin[1] + fy * ax + (uy * Math.cos(phi) + vy * Math.sin(phi)) * r,
        origin[2] + fz * ax + (uz * Math.cos(phi) + vz * Math.sin(phi)) * r,
      ];
    };
    for (let i = 0; i < segU; i++) {
      const s0 = i / segU, s1 = (i + 1) / segU;
      for (let j = 0; j < segP; j++) {
        const p0 = (j / segP) * Math.PI * 2;
        const p1 = ((j + 1) / segP) * Math.PI * 2;
        addQuad(items, proj, ctx,
          [ptAt(s0, p0), ptAt(s1, p0), ptAt(s1, p1), ptAt(s0, p1)],
          fillColor, (i % 3 === 0 || j % 6 === 0) ? strokeColor : null, 0.55, zBias);
      }
    }
  }

  // Machined brass pyramidal horn with thick metallic rim lip for 2x2 monopulse cluster
  function addBrassMiniHorn(items, proj, ctx, cx, cy, zBack, zFront, w0, h0, w1, h1, faceColor) {
    const stroke = 'rgba(120, 82, 24, 0.48)';
    const t = [
      [cx - w0 * 0.5, cy - h0 * 0.5, zBack],
      [cx + w0 * 0.5, cy - h0 * 0.5, zBack],
      [cx + w0 * 0.5, cy + h0 * 0.5, zBack],
      [cx - w0 * 0.5, cy + h0 * 0.5, zBack],
    ];
    const m = [
      [cx - w1 * 0.5, cy - h1 * 0.5, zFront],
      [cx + w1 * 0.5, cy - h1 * 0.5, zFront],
      [cx + w1 * 0.5, cy + h1 * 0.5, zFront],
      [cx - w1 * 0.5, cy + h1 * 0.5, zFront],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      addShadedQuad(items, proj, ctx, [t[i], t[j], m[j], m[i]], BRASS_RAW, stroke, 0.75, 0.08, 0.58, 1.18);
    }
    const lip = 0.048;
    const outer = [
      [cx - w1 * 0.5 - lip, cy - h1 * 0.5 - lip, zFront],
      [cx + w1 * 0.5 + lip, cy - h1 * 0.5 - lip, zFront],
      [cx + w1 * 0.5 + lip, cy + h1 * 0.5 + lip, zFront],
      [cx - w1 * 0.5 - lip, cy + h1 * 0.5 + lip, zFront],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      addShadedQuad(items, proj, ctx, [m[i], m[j], outer[j], outer[i]], GOLD_PATCH, stroke, 0.65, -0.02, 0.72, 1.18);
    }
    addQuad(items, proj, ctx, m, faceColor, 'rgba(120, 74, 18, 0.75)', 0.95, -0.05);
  }

  const SHOWCASE_SCENES = {
    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 1: 和差波束 (Σ / Δ) — NO.060 单脉冲四喇叭和差跟踪馈源 (全黄铜匹配实物)
    // ════════════════════════════════════════════════════════════════════════
    '060': {
      yaw0: 0.56,
      pitch0: -0.18,
      yawSwing: 0.36,
      swingRate: 0.55,
      dist: 6.4,
      hudColor: 'rgba(15, 118, 110, 0.90)',
      hudText: ({ elapsed, deg }) => {
        const isSum = Math.sin(elapsed * 1.15) >= 0;
        return isSum ? `Σ 和波束 · 同相相加 · ωt = ${deg}°` : `Δ 差波束 · 反相零深 · ωt = ${deg}°`;
      },
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.06, 0.25, 1.42, 0.76, 0.06);
        const bStroke = 'rgba(116, 78, 22, 0.52)';
        // Detailed machined-brass comparator magic-T rear waveguide manifold (matches cover!)
        for (const [ox, oy] of [[-0.36, 0.34], [0.36, 0.34], [-0.36, -0.34], [0.36, -0.34]]) {
          addBox(items, proj, ctx, ox, oy, 0.86, 0.26, 0.22, 0.34, BRASS_DARK, bStroke, 0.20);
        }
        addBox(items, proj, ctx, 0, 0.34, 1.06, 0.96, 0.22, 0.22, BRASS_RAW, bStroke, 0.24);
        addBox(items, proj, ctx, 0, -0.34, 1.06, 0.96, 0.22, 0.22, BRASS_RAW, bStroke, 0.24);
        addBox(items, proj, ctx, 0, 0, 1.16, 0.36, 0.86, 0.32, BRASS_RAW, bStroke, 0.26);
        // Upper Σ vertical waveguide port + square bolted brass flange
        addBox(items, proj, ctx, 0, 0.62, 1.16, 0.28, 0.34, 0.22, BRASS_RAW, bStroke, 0.28);
        addBox(items, proj, ctx, 0, 0.81, 1.16, 0.46, 0.07, 0.38, GOLD_PATCH, bStroke, 0.26);
        // Rear/side Δ waveguide port + bolted brass flange
        addBox(items, proj, ctx, 0.42, 0, 1.24, 0.42, 0.24, 0.22, BRASS_RAW, bStroke, 0.28);
        addBox(items, proj, ctx, 0.64, 0, 1.24, 0.07, 0.42, 0.38, GOLD_PATCH, bStroke, 0.26);
        // Rear central Σ exit flange
        addBox(items, proj, ctx, 0, 0, 1.44, 0.30, 0.22, 0.28, BRASS_DARK, bStroke, 0.30);
        addBox(items, proj, ctx, 0, 0, 1.60, 0.46, 0.40, 0.07, GOLD_PATCH, bStroke, 0.30);

        const modeVal = Math.sin(elapsed * 1.15);
        const isSum = modeVal >= 0;
        const blend = Math.min(1, Math.abs(modeVal) * 2.4);
        const pulse = 0.52 + 0.48 * Math.abs(Math.cos(wt));

        const offs = [
          [-0.36, 0.34, +1], [0.36, 0.34, -1],
          [-0.36, -0.34, +1], [0.36, -0.34, -1],
        ];
        for (const [ox, oy, side] of offs) {
          const fill = isSum
            ? `rgba(20, 184, 166, ${(0.34 + 0.50 * pulse).toFixed(2)})`
            : side > 0
              ? `rgba(14, 165, 233, ${(0.36 + 0.50 * pulse).toFixed(2)})`
              : `rgba(244, 63, 94, ${(0.36 + 0.50 * pulse).toFixed(2)})`;
          addBrassMiniHorn(items, proj, ctx, ox, oy, 0.72, -0.14, 0.26, 0.22, 0.62, 0.56, fill);
        }

        if (isSum) {
          addBeamLobe(items, proj, ctx, [0, 0, -0.20], [0, 0, -1], 1.72 * (0.78 + 0.22 * blend), 0.46,
            'rgba(20, 184, 166, 0.22)', 'rgba(13, 148, 136, 0.42)', -0.22);
          addArrow3D(items, proj, ctx, [0, 0, -0.16], [0, 0, -1.96], 'rgba(15, 118, 110, 0.85)', 2.1, 7, -0.35);
        } else {
          addBeamLobe(items, proj, ctx, [-0.18, 0, -0.20], [-0.42, 0, -0.91], 1.48 * (0.78 + 0.22 * blend), 0.34,
            'rgba(14, 165, 233, 0.22)', 'rgba(2, 132, 199, 0.42)', -0.22);
          addBeamLobe(items, proj, ctx, [0.18, 0, -0.20], [0.42, 0, -0.91], 1.48 * (0.78 + 0.22 * blend), 0.34,
            'rgba(244, 63, 94, 0.22)', 'rgba(225, 29, 72, 0.42)', -0.22);
          addLine(items, proj, ctx, [0, 0, -0.14], [0, 0, -1.98], 'rgba(15, 23, 42, 0.55)', 1.4, -0.35, [5, 5]);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 2: 相控阵波束扫描 — NO.081 5G 宏基站 64T64R Massive MIMO AAU
    // ════════════════════════════════════════════════════════════════════════
    '081': {
      yaw0: 0.48,
      pitch0: -0.20,
      yawSwing: 0.34,
      swingRate: 0.50,
      dist: 6.5,
      hudColor: 'rgba(2, 132, 199, 0.90)',
      hudText: ({ elapsed }) => {
        const theta = Math.round(Math.sin(elapsed * 0.95) * 36);
        return `64T64R 扫描 · θ₀ = ${theta >= 0 ? '+' : ''}${theta}°`;
      },
      render({ ctx, proj, items, elapsed }) {
        drawShadow(ctx, proj, 0, -1.35, 0.32, 1.38, 0.66, 0.06);
        const W = 2.02, H = 1.88;
        // Shallow silver-aluminum rectangular frame tray (no pole!)
        addBox(items, proj, ctx, 0, 0.04, 0.48, W, H, 0.22, ALU, 'rgba(71,85,105,0.38)', 0.36);
        addQuad(items, proj, ctx,
          [[-W * 0.46, -H * 0.46 + 0.04, 0.355], [W * 0.46, -H * 0.46 + 0.04, 0.355], [W * 0.46, H * 0.46 + 0.04, 0.355], [-W * 0.46, H * 0.46 + 0.04, 0.355]],
          'rgb(236, 240, 246)', 'rgba(100,116,139,0.45)', 0.9, 0.24);
        // Raised outer brushed-aluminum perimeter frame lips
        addBox(items, proj, ctx, -W * 0.48, 0.04, 0.30, 0.09, H, 0.14, ALU_LIGHT, 'rgba(71,85,105,0.42)', 0.16);
        addBox(items, proj, ctx, W * 0.48, 0.04, 0.30, 0.09, H, 0.14, ALU_LIGHT, 'rgba(71,85,105,0.42)', 0.16);
        addBox(items, proj, ctx, 0, H * 0.48 + 0.04, 0.30, W, 0.09, 0.14, ALU_LIGHT, 'rgba(71,85,105,0.42)', 0.16);
        addBox(items, proj, ctx, 0, -H * 0.48 + 0.04, 0.30, W, 0.09, 0.14, ALU_LIGHT, 'rgba(71,85,105,0.42)', 0.16);
        // Bottom row of metallic RF connectors / cooling fins
        for (let i = 0; i < 8; i++) {
          const cx = -0.78 + i * (1.56 / 7);
          addBox(items, proj, ctx, cx, -H * 0.5 - 0.04, 0.44, 0.08, 0.14, 0.09, ALU_DARK, 'rgba(30,41,59,0.48)', 0.20);
        }

        const thetaRad = Math.sin(elapsed * 0.95) * (36 * Math.PI / 180);
        const cols = 8, rows = 8;
        const dx = 0.21, dy = 0.195;
        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) * 0.5) * dx;
          const phase = ((c - (cols - 1) * 0.5) * Math.sin(thetaRad) * 2.1 + 10 * Math.PI) % (2 * Math.PI);
          const pNorm = phase / (2 * Math.PI);
          const hue = Math.round(192 - pNorm * 145);
          const armCol = `hsl(${hue}, 82%, 44%)`;
          for (let r = 0; r < rows; r++) {
            const y = 0.04 + (r - (rows - 1) * 0.5) * dy;
            const s = 0.064;
            addLine(items, proj, ctx, [x - s, y - s, 0.32], [x + s, y + s, 0.32], armCol, 2.0, 0.08);
            addLine(items, proj, ctx, [x - s, y + s, 0.32], [x + s, y - s, 0.32], armCol, 2.0, 0.08);
            const ctr = proj(x, y, 0.31);
            items.push({ z: ctr.z + 0.04, draw: () => drawSphere(ctx, ctr, 0.024 * ctr.s, BRASS) });
          }
        }

        const dir = [Math.sin(thetaRad), 0, -Math.cos(thetaRad)];
        addBeamLobe(items, proj, ctx, [0, 0.04, 0.22], dir, 2.12, 0.42,
          'rgba(14, 165, 233, 0.22)', 'rgba(2, 132, 199, 0.46)', -0.22);
        addArrow3D(items, proj, ctx, [0, 0.04, 0.22],
          [dir[0] * 2.26, 0.04, 0.22 + dir[2] * 2.26],
          'rgba(2, 132, 199, 0.88)', 2.1, 7, -0.35);

        const arcPts = [];
        for (let i = 0; i <= 20; i++) {
          const a = (-38 + (76 * i) / 20) * Math.PI / 180;
          arcPts.push([Math.sin(a) * 1.98, 0.04, 0.22 - Math.cos(a) * 1.98]);
        }
        for (let i = 0; i < arcPts.length - 1; i++) {
          addLine(items, proj, ctx, arcPts[i], arcPts[i + 1], 'rgba(100,116,139,0.42)', 1.2, -0.1, [3, 4]);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 3: 智能超表面调控 — NO.091 1-bit 可编程超表面 (RIS)
    // ════════════════════════════════════════════════════════════════════════
    '091': {
      yaw0: 0.48,
      pitch0: -0.20,
      yawSwing: 0.34,
      swingRate: 0.48,
      dist: 6.5,
      hudColor: 'rgba(180, 83, 9, 0.92)',
      hudText: ({ elapsed }) => {
        const thetaR = Math.round(Math.sin(elapsed * 0.85) * 40);
        return `1-bit 相位编码 · θr = ${thetaR >= 0 ? '+' : ''}${thetaR}°`;
      },
      render({ ctx, proj, items, elapsed }) {
        drawShadow(ctx, proj, 0, -1.28, 0.28, 1.38, 0.64, 0.06);
        const S = 2.04;
        addBox(items, proj, ctx, 0, 0.02, 0.46, S, S, 0.11, PCB_DARK, 'rgba(15,23,42,0.52)', 0.36);
        // Crisp thin white silkscreen border framing the dark-green RIS PCB
        const wb = S * 0.485;
        const wPts = [[-wb, -wb + 0.02, 0.395], [wb, -wb + 0.02, 0.395], [wb, wb + 0.02, 0.395], [-wb, wb + 0.02, 0.395]];
        for (let i = 0; i < 4; i++) {
          addLine(items, proj, ctx, wPts[i], wPts[(i + 1) % 4], 'rgba(241, 245, 249, 0.82)', 1.5, 0.24);
        }

        const thetaR = Math.sin(elapsed * 0.85) * (40 * Math.PI / 180);
        const thetaI = -24 * Math.PI / 180;
        const kGrad = 4.2 * (Math.sin(thetaR) - Math.sin(thetaI));

        // Dense 10×10 fine gold/cyan 1-bit programmable unit cells
        const n = 10;
        const step = 0.184;
        const pHalf = 0.072;
        for (let ix = 0; ix < n; ix++) {
          const x = (ix - (n - 1) * 0.5) * step;
          const phiCont = x * kGrad;
          const bit = Math.cos(phiCont) >= 0 ? 1 : 0;
          const fill = bit === 1 ? 'rgba(232, 184, 62, 0.96)' : 'rgba(56, 189, 248, 0.92)';
          const st = bit === 1 ? 'rgba(146, 86, 14, 0.72)' : 'rgba(3, 105, 161, 0.72)';
          for (let iy = 0; iy < n; iy++) {
            const y = 0.02 + (iy - (n - 1) * 0.5) * step;
            addQuad(items, proj, ctx, [
              [x - pHalf, y - pHalf, 0.39], [x + pHalf, y - pHalf, 0.39],
              [x + pHalf, y + pHalf, 0.39], [x - pHalf, y + pHalf, 0.39],
            ], fill, st, 0.6, 0.18);
            const dPt = proj(x, y, 0.38);
            items.push({ z: dPt.z + 0.14, draw: () => drawSphere(ctx, dPt, 0.015 * dPt.s, bit === 1 ? [146, 64, 14] : [12, 74, 110]) });
          }
        }

        const incOrigin = [Math.sin(thetaI) * 2.05, 0.42, 0.36 - Math.cos(thetaI) * 2.05];
        addArrow3D(items, proj, ctx, incOrigin, [0, 0.08, 0.32], 'rgba(100, 116, 139, 0.72)', 1.8, 6, -0.18);
        for (let w = 0; w < 3; w++) {
          const f = (elapsed * 0.65 + w / 3) % 1;
          const cx = incOrigin[0] * (1 - f), cy = incOrigin[1] * (1 - f) + 0.08 * f, cz = incOrigin[2] * (1 - f) + 0.32 * f;
          const px = Math.cos(thetaI) * 0.28, pz = Math.sin(thetaI) * 0.28;
          addLine(items, proj, ctx, [cx - px, cy, cz - pz], [cx + px, cy, cz + pz],
            `rgba(100,116,139,${(Math.sin(f * Math.PI) * 0.55).toFixed(2)})`, 1.4, -0.14);
        }

        const rDir = [Math.sin(thetaR), 0, -Math.cos(thetaR)];
        addBeamLobe(items, proj, ctx, [0, 0.02, 0.34], rDir, 2.08, 0.40,
          'rgba(245, 158, 11, 0.22)', 'rgba(217, 119, 6, 0.48)', -0.22);
        addArrow3D(items, proj, ctx, [0, 0.02, 0.34],
          [rDir[0] * 2.22, 0.02, 0.34 + rDir[2] * 2.22],
          'rgba(217, 119, 6, 0.90)', 2.2, 7.5, -0.35);
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 4: OAM 涡旋电磁波 — NO.094 轨道角动量圆环阵 (圆形深绿 PCB 匹配实物!)
    // ════════════════════════════════════════════════════════════════════════
    '094': {
      yaw0: 0.54,
      pitch0: -0.20,
      yawSwing: 0.34,
      swingRate: 0.48,
      dist: 6.4,
      hudColor: 'rgba(124, 58, 237, 0.90)',
      hudText: ({ deg }) => `OAM ℓ = +1 · 涡旋波前 · ωt = ${deg}°`,
      render({ ctx, proj, items, wt }) {
        drawShadow(ctx, proj, 0, -1.32, 0.42, 1.24, 0.64, 0.06);
        const Rdisc = 1.18;
        // Solid CIRCULAR dark-green PCB disc (exact match to circular PCB cover!)
        addCircDiscZ(items, proj, ctx, 0, 0, 0.56, 0.10, Rdisc, 36, PCB_DARK, PCB_RIM, 'rgba(15,23,42,0.55)', 0.32);

        // 4 silver mounting holes around outer PCB perimeter
        for (let m = 0; m < 4; m++) {
          const ma = (m / 4) * Math.PI * 2 + Math.PI / 4;
          const hp = proj(Math.cos(ma) * (Rdisc - 0.10), Math.sin(ma) * (Rdisc - 0.10), 0.54);
          items.push({ z: hp.z + 0.16, draw: () => drawSphere(ctx, hp, 0.036 * hp.s, ALU_LIGHT) });
        }

        // Subtle copper feed trace ring on PCB surface
        const Rring = 0.80;
        for (let i = 0; i < 32; i++) {
          const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
          addLine(items, proj, ctx,
            [Math.cos(a0) * 0.56, Math.sin(a0) * 0.56, 0.545],
            [Math.cos(a1) * 0.56, Math.sin(a1) * 0.56, 0.545],
            'rgba(218, 174, 82, 0.55)', 1.2, 0.24);
        }

        // 8 radially aligned golden-bordered rectangular patches colored by live OAM phase 0→2π
        const N = 8;
        const pw = 0.155, ph = 0.125;
        for (let k = 0; k < N; k++) {
          const ang = (k / N) * Math.PI * 2;
          const cx = Math.cos(ang) * Rring, cy = Math.sin(ang) * Rring;
          const phase = ((ang - wt * 0.9) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
          const hue = Math.round((phase / (2 * Math.PI)) * 360);
          const ux = Math.cos(ang), uy = Math.sin(ang);
          const vx = -uy, vy = ux;
          const rect = [
            [cx - ux * pw - vx * ph, cy - uy * pw - vy * ph, 0.54],
            [cx + ux * pw - vx * ph, cy + uy * pw - vy * ph, 0.54],
            [cx + ux * pw + vx * ph, cy + uy * pw + vy * ph, 0.54],
            [cx - ux * pw + vx * ph, cy - uy * pw + vy * ph, 0.54],
          ];
          addQuad(items, proj, ctx, rect, `hsla(${hue}, 82%, 48%, 0.92)`, 'rgb(232, 192, 92)', 1.7, 0.18);
          addLine(items, proj, ctx, [cx * 0.70, cy * 0.70, 0.545], [cx * 0.85, cy * 0.85, 0.545], 'rgba(232, 192, 92, 0.82)', 1.4, 0.20);
        }

        // 3D corkscrew helical equiphase wavefront ribbon (ℓ = +1) advancing along -z
        const nPhi = 44;
        const rIn = 0.26, rOut = 0.88;
        const zStart = 0.34, pitchZ = 1.48;
        const phaseShift = wt * 0.9;
        for (let i = 0; i < nPhi; i++) {
          const t0 = i / nPhi, t1 = (i + 1) / nPhi;
          const a0 = t0 * Math.PI * 2 + phaseShift;
          const a1 = t1 * Math.PI * 2 + phaseShift;
          const z0 = zStart - t0 * pitchZ;
          const z1 = zStart - t1 * pitchZ;
          const hue = Math.round(t0 * 360);
          const pts = [
            [Math.cos(a0) * rIn, Math.sin(a0) * rIn, z0],
            [Math.cos(a0) * rOut, Math.sin(a0) * rOut, z0],
            [Math.cos(a1) * rOut, Math.sin(a1) * rOut, z1],
            [Math.cos(a1) * rIn, Math.sin(a1) * rIn, z1],
          ];
          addQuad(items, proj, ctx, pts, `hsla(${hue}, 82%, 56%, 0.44)`, `hsla(${hue}, 78%, 40%, 0.56)`, 0.65, -0.14);
        }
        addLine(items, proj, ctx, [0, 0, 0.52], [0, 0, -1.48], 'rgba(15, 23, 42, 0.38)', 1.4, -0.25, [4, 5]);
        const aTip = phaseShift + Math.PI * 0.25;
        addArrow3D(items, proj, ctx,
          [Math.cos(aTip) * 0.98, Math.sin(aTip) * 0.98, -0.78],
          [Math.cos(aTip + 0.55) * 0.98, Math.sin(aTip + 0.55) * 0.98, -0.92],
          'rgba(124, 58, 237, 0.90)', 2.1, 7, -0.35);
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 5: 介质内部谐振模式 — NO.069 介质谐振器天线 (DRA)
    // ════════════════════════════════════════════════════════════════════════
    '069': {
      yaw0: 0.56,
      pitch0: -0.34,
      yawSwing: 0.38,
      swingRate: 0.48,
      dist: 5.5,
      hudColor: 'rgba(190, 18, 60, 0.90)',
      hudText: ({ deg }) => `HEM₁₁δ 谐振模 · ωt = ${deg}°`,
      render({ ctx, proj, items, wt }) {
        drawShadow(ctx, proj, 0, -0.78, 0, 1.38, 1.12, 0.06);
        // Square black anodized aluminum outer bezel + warm copper ground plane plate
        addBox(items, proj, ctx, 0, -0.58, 0, 2.28, 0.14, 2.28, BLACK_ANO, 'rgba(15,23,42,0.65)', 0.42);
        addBox(items, proj, ctx, 0, -0.49, 0, 1.98, 0.06, 1.98, COPPER_PLATE, 'rgba(120,60,20,0.48)', 0.34);
        // Right-edge gold SMA coaxial connector + brass microstrip feed line
        addBox(items, proj, ctx, 1.24, -0.52, 0, 0.22, 0.16, 0.16, BRASS_RAW, 'rgba(116,78,22,0.55)', 0.22);
        addQuad(items, proj, ctx,
          [[0.58, -0.45, -0.05], [1.14, -0.45, -0.05], [1.14, -0.45, 0.05], [0.58, -0.45, 0.05]],
          'rgb(220, 178, 84)', 'rgba(120, 74, 18, 0.65)', 0.85, 0.16);
        // Vertical brass side-feed strip climbing cylinder side wall
        addQuad(items, proj, ctx,
          [[0.61, -0.45, -0.045], [0.61, -0.45, 0.045], [0.61, 0.18, 0.045], [0.61, 0.18, -0.045]],
          'rgb(226, 184, 88)', 'rgba(120, 74, 18, 0.65)', 0.85, 0.02);

        const R = 0.60, yBot = -0.46, yTop = 0.68, nt = 26;
        const osc = Math.cos(wt);
        const pulse = Math.abs(osc);

        // Pulsing volumetric HEM₁₁δ internal core glow
        const coreCenter = proj(0, 0.10, 0);
        items.push({
          z: coreCenter.z + 0.02,
          draw: () => {
            const rPx = 0.56 * coreCenter.s;
            ctx.save();
            const g = ctx.createRadialGradient(coreCenter.sx, coreCenter.sy, rPx * 0.06, coreCenter.sx, coreCenter.sy, rPx);
            g.addColorStop(0.0, `rgba(225, 29, 72, ${(0.28 + 0.44 * pulse).toFixed(2)})`);
            g.addColorStop(0.45, `rgba(245, 158, 11, ${(0.18 + 0.28 * pulse).toFixed(2)})`);
            g.addColorStop(1.0, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(coreCenter.sx, coreCenter.sy, rPx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          },
        });

        // Matte-white translucent ceramic cylinder wall (revealing internal HEM11δ mode)
        for (let i = 0; i < nt; i++) {
          const a0 = (i / nt) * Math.PI * 2, a1 = ((i + 1) / nt) * Math.PI * 2;
          addQuad(items, proj, ctx, [
            [Math.cos(a0) * R, yBot, Math.sin(a0) * R],
            [Math.cos(a1) * R, yBot, Math.sin(a1) * R],
            [Math.cos(a1) * R, yTop, Math.sin(a1) * R],
            [Math.cos(a0) * R, yTop, Math.sin(a0) * R],
          ], 'rgba(245, 243, 238, 0.42)', 'rgba(148, 163, 184, 0.26)', 0.45, 0.08);
        }
        const topPts = [];
        for (let i = 0; i < nt; i++) {
          const a = (i / nt) * Math.PI * 2;
          topPts.push([Math.cos(a) * R, yTop, Math.sin(a) * R]);
        }
        addQuad(items, proj, ctx, topPts, 'rgba(250, 248, 244, 0.48)', 'rgba(100, 116, 139, 0.52)', 1.1, 0.04);

        const sgn = osc >= 0 ? 1 : -1;
        const eAlpha = (0.38 + 0.56 * pulse).toFixed(2);
        const eCol = `rgba(225, 29, 72, ${eAlpha})`;
        for (const zSlice of [-0.26, 0, 0.26]) {
          const rScale = Math.sqrt(Math.max(0.2, 1 - (zSlice / R) * (zSlice / R)));
          const pts = [];
          const segs = 14;
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const ang = Math.PI * (1 - u);
            const x = Math.cos(ang) * 0.44 * rScale;
            const y = yBot + Math.sin(ang) * 1.38 * rScale;
            pts.push([x, y, zSlice]);
          }
          for (let i = 0; i < segs; i++) {
            addLine(items, proj, ctx, pts[i], pts[i + 1], eCol, 1.9, -0.08);
          }
          const aMid = sgn > 0 ? pts[6] : pts[8];
          const bMid = sgn > 0 ? pts[8] : pts[6];
          addArrow3D(items, proj, ctx, aMid, bMid, eCol, 2.0, 6, -0.14);
        }

        const mAlpha = (0.32 + 0.48 * pulse).toFixed(2);
        for (const my of [0.02, 0.34]) {
          const mSegs = 22;
          for (let i = 0; i < mSegs; i++) {
            const a0 = (i / mSegs) * Math.PI * 2, a1 = ((i + 1) / mSegs) * Math.PI * 2;
            addLine(items, proj, ctx,
              [Math.cos(a0) * 0.36, my, Math.sin(a0) * 0.36],
              [Math.cos(a1) * 0.36, my, Math.sin(a1) * 0.36],
              `rgba(14, 165, 233, ${mAlpha})`, 1.4, -0.05, [3, 3]);
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 6: 旋转磁偶极子 — NO.131 机械天线 AMEBA (水平桌面实验台完整还原实物!)
    // ════════════════════════════════════════════════════════════════════════
    '131': {
      yaw0: 0.44,
      pitch0: -0.22,
      yawSwing: 0.24,
      swingRate: 0.38,
      dist: 6.1,
      hudColor: 'rgba(185, 28, 28, 0.90)',
      hudText: ({ elapsed }) => {
        const deg = Math.round(((elapsed * 115) % 360 + 360) % 360);
        return `旋转磁偶极 · θ = ${deg}°`;
      },
      render({ ctx, proj, items, elapsed }) {
        drawShadow(ctx, proj, 0, -0.84, 0, 1.92, 0.72, 0.06);
        const yBase = -0.62, yAxis = -0.04;

        // 1. Thick machined aluminum optical baseplate + 4 black rubber feet
        addBox(items, proj, ctx, 0.04, yBase, 0, 2.66, 0.16, 1.08, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.42);
        for (const fx of [-1.14, 1.14]) {
          for (const fz of [-0.42, 0.42]) {
            addBox(items, proj, ctx, fx + 0.04, yBase - 0.12, fz, 0.18, 0.09, 0.18, BLACK_ANO, 'rgba(15,23,42,0.55)', 0.46);
          }
        }

        // 2. Left black cylindrical DC drive motor + upright aluminum motor cradle
        addBox(items, proj, ctx, -0.96, -0.30, 0, 0.44, 0.48, 0.56, ALU_DARK, 'rgba(51,65,85,0.45)', 0.28);
        addCylX(items, proj, ctx, -1.36, -0.64, yAxis, 0, 0.32, 18, MOTOR_BLK, 'rgba(15,23,42,0.55)', 0.16, true);
        // Silver shaft coupler between motor & magnet rotor
        addCylX(items, proj, ctx, -0.64, -0.30, yAxis, 0, 0.075, 12, ALU, 'rgba(51,65,85,0.45)', 0.12, false);
        addCylX(items, proj, ctx, -0.54, -0.38, yAxis, 0, 0.125, 12, ALU_LIGHT, 'rgba(51,65,85,0.48)', 0.10, true);

        // 3. Twin upright machined aluminum pillow-block bearing supports cradling rotor shaft
        addBox(items, proj, ctx, -0.22, -0.26, 0, 0.14, 0.58, 0.44, ALU, 'rgba(71,85,105,0.45)', 0.20);
        addBox(items, proj, ctx, 1.04, -0.26, 0, 0.14, 0.58, 0.44, ALU, 'rgba(71,85,105,0.45)', 0.20);
        addCylX(items, proj, ctx, -0.30, 1.12, yAxis, 0, 0.055, 10, ALU_LIGHT, 'rgba(51,65,85,0.42)', 0.14, false);

        // 4. Clear translucent acrylic cylindrical protective shroud around magnet rotor!
        addCylX(items, proj, ctx, -0.08, 0.90, yAxis, 0, 0.44, 20, 'rgba(226, 236, 246, 0.20)', 'rgba(148, 163, 184, 0.40)', -0.02, false);
        for (const xRim of [-0.08, 0.90]) {
          for (let i = 0; i < 24; i++) {
            const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
            addLine(items, proj, ctx,
              [xRim, yAxis + Math.cos(a0) * 0.44, Math.sin(a0) * 0.44],
              [xRim, yAxis + Math.cos(a1) * 0.44, Math.sin(a1) * 0.44],
              'rgba(148, 163, 184, 0.62)', 1.3, -0.04);
          }
        }

        // 5. Horizontal spinning cylindrical axially-split NdFeB magnet (Red N half / Blue S half rotating about X axis!)
        const phi = elapsed * 2.0;
        const xM0 = 0.08, xM1 = 0.74, rMag = 0.27;
        const ntM = 20;
        for (let i = 0; i < ntM; i++) {
          const a0 = phi + (i / ntM) * Math.PI * 2;
          const a1 = phi + ((i + 1) / ntM) * Math.PI * 2;
          const isNorth = i < ntM / 2;
          const rgb = isNorth ? [220, 38, 38] : [37, 99, 235];
          const stroke = isNorth ? 'rgba(153, 27, 27, 0.48)' : 'rgba(30, 58, 138, 0.48)';
          addShadedQuad(items, proj, ctx, [
            [xM0, yAxis + Math.cos(a0) * rMag, Math.sin(a0) * rMag],
            [xM1, yAxis + Math.cos(a0) * rMag, Math.sin(a0) * rMag],
            [xM1, yAxis + Math.cos(a1) * rMag, Math.sin(a1) * rMag],
            [xM0, yAxis + Math.cos(a1) * rMag, Math.sin(a1) * rMag],
          ], rgb, stroke, 0.55, 0.04, 0.56, 1.15);
        }
        // End cap rings on magnet drum
        for (const xCap of [xM0, xM1]) {
          for (let h = 0; h < 2; h++) {
            const capPts = [[xCap, yAxis, 0]];
            for (let i = 0; i <= 10; i++) {
              const a = phi + h * Math.PI + (i / 10) * Math.PI;
              capPts.push([xCap, yAxis + Math.cos(a) * rMag, Math.sin(a) * rMag]);
            }
            addShadedQuad(items, proj, ctx, capPts, h === 0 ? [220, 38, 38] : [37, 99, 235], 'rgba(30,41,59,0.35)', 0.55, 0.05);
          }
        }
        // Crisp N / S pole labels riding the spinning drum
        const xMid = (xM0 + xM1) * 0.5;
        const pN = proj(xMid, yAxis + Math.cos(phi + Math.PI * 0.5) * (rMag + 0.04), Math.sin(phi + Math.PI * 0.5) * (rMag + 0.04));
        const pS = proj(xMid, yAxis + Math.cos(phi + Math.PI * 1.5) * (rMag + 0.04), Math.sin(phi + Math.PI * 1.5) * (rMag + 0.04));
        items.push({
          z: pN.z - 0.16,
          draw: () => {
            ctx.save();
            ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('N', pN.sx, pN.sy);
            ctx.restore();
          },
        });
        items.push({
          z: pS.z - 0.16,
          draw: () => {
            ctx.save();
            ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('S', pS.sx, pS.sy);
            ctx.restore();
          },
        });

        // 6. Rotating 3D dipole magnetic B-field loops emanating from the spinning N → S poles!
        const nDip = [0, Math.cos(phi + Math.PI * 0.5), Math.sin(phi + Math.PI * 0.5)];
        const tPerp1 = [1, 0, 0];
        const tPerp2 = [0, -Math.sin(phi + Math.PI * 0.5), Math.cos(phi + Math.PI * 0.5)];
        const planes = [
          [tPerp1, 0.86, 'rgba(14, 165, 233, 0.56)'],
          [tPerp2, 0.96, 'rgba(20, 184, 166, 0.52)'],
        ];
        for (const [perp, Rmax, col] of planes) {
          for (const side of [-1, 1]) {
            const pts = [];
            const segs = 22;
            for (let i = 0; i <= segs; i++) {
              const theta = 0.28 + (i / segs) * (Math.PI - 0.56);
              const r = Rmax * Math.sin(theta) * Math.sin(theta);
              const ax = r * Math.cos(theta);
              const rad = r * Math.sin(theta) * side;
              pts.push([
                xMid + nDip[0] * ax + perp[0] * rad,
                yAxis + nDip[1] * ax + perp[1] * rad,
                nDip[2] * ax + perp[2] * rad,
              ]);
            }
            for (let i = 0; i < segs; i++) {
              addLine(items, proj, ctx, pts[i], pts[i + 1], col, 1.55, -0.06);
            }
            addArrow3D(items, proj, ctx, pts[10], pts[12], 'rgba(2, 132, 199, 0.85)', 1.6, 5.5, -0.10);
          }
        }
        // Subtle expanding ULF magnetic induction rings radiating outward from rotor
        for (let k = 0; k < 2; k++) {
          const f = (elapsed * 0.45 + k * 0.5) % 1;
          const rW = 0.58 + f * 0.78;
          const alpha = Math.sin(f * Math.PI) * 0.24;
          for (let i = 0; i < 24; i++) {
            const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
            addLine(items, proj, ctx,
              [xMid + Math.cos(a0) * rW, yAxis + Math.sin(a0) * rW, 0],
              [xMid + Math.cos(a1) * rW, yAxis + Math.sin(a1) * rW, 0],
              `rgba(225, 29, 72, ${alpha.toFixed(3)})`, 1.25, -0.14, [4, 4]);
          }
        }
      },
    },
  };

  window.__registerAntenna3DScenes(SHOWCASE_SCENES);
})();
