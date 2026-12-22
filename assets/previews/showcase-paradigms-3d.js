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

  // Smooth translucent 3D polar radiation lobe r(theta) = L * cos^p(theta) with a 100% ROUNDED apex (dr/dtheta = 0 at tip!)
  function addBeamLobe(items, proj, ctx, origin, dir, length, width, fillColor, strokeColor, zBias = -0.18, power = 2.4) {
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

    // Peak of cos^p(theta)*sin(theta) occurs at sin(theta*) = 1/sqrt(p+1)
    const p = Math.max(1.2, power);
    const maxLat = Math.pow(p / (p + 1), p * 0.5) / Math.sqrt(p + 1);
    const wScale = width / Math.max(1e-4, maxLat);

    // Non-uniform theta spacing packs extra rings near theta=0 so the rounded dome apex is silky smooth!
    const segU = 14, segP = 20;
    const thetaAt = (i) => {
      const u = i / segU; // 0 = base (theta = PI/2), 1 = apex (theta = 0)
      return (Math.PI * 0.5) * Math.pow(1 - u, 1.35);
    };
    const ptAt = (theta, phi) => {
      const c = Math.cos(theta), s = Math.sin(theta);
      const cp = Math.pow(Math.max(0, c), p);
      const ax = length * cp * c;
      const r = wScale * cp * s;
      return [
        origin[0] + fx * ax + (ux * Math.cos(phi) + vx * Math.sin(phi)) * r,
        origin[1] + fy * ax + (uy * Math.cos(phi) + vy * Math.sin(phi)) * r,
        origin[2] + fz * ax + (uz * Math.cos(phi) + vz * Math.sin(phi)) * r,
      ];
    };
    for (let i = 0; i < segU; i++) {
      const th0 = thetaAt(i), th1 = thetaAt(i + 1);
      for (let j = 0; j < segP; j++) {
        const p0 = (j / segP) * Math.PI * 2;
        const p1 = ((j + 1) / segP) * Math.PI * 2;
        const drawWire = (i === 3 || i === 7 || i === 11 || j % 5 === 0) ? strokeColor : null;
        addQuad(items, proj, ctx,
          [ptAt(th0, p0), ptAt(th1, p0), ptAt(th1, p1), ptAt(th0, p1)],
          fillColor, drawWire, 0.52, zBias);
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
    // Paradigm 1: 和差波束 (Σ / Δ) — NO.060 单脉冲四喇叭和差跟踪馈源 (全黄铜匹配实物角度 + 圆滑极坐标波束)
    // ════════════════════════════════════════════════════════════════════════
    '060': {
      yaw0: -0.60,
      pitch0: -0.22,
      yawSwing: 0.30,
      swingRate: 0.50,
      dist: 4.55,
      hudColor: 'rgba(15, 118, 110, 0.90)',
      hudText: ({ elapsed, deg }) => {
        const isSum = Math.sin(elapsed * 1.15) >= 0;
        return isSum ? `Σ 和波束 · 同相相加 · ωt = ${deg}°` : `Δ 差波束 · 反相零深 · ωt = ${deg}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.96, 0.25, 1.38, 0.72, 0.06);
        const bStroke = 'rgba(116, 78, 22, 0.52)';
        // Detailed machined-brass comparator magic-T rear waveguide manifold (matches cover!)
        for (const [ox, oy] of [[-0.36, 0.34], [0.36, 0.34], [-0.36, -0.34], [0.36, -0.34]]) {
          addBox(items, proj, ctx, ox, oy, 0.84, 0.28, 0.24, 0.34, BRASS_DARK, bStroke, 0.20);
        }
        addBox(items, proj, ctx, 0, 0.34, 1.04, 0.96, 0.22, 0.22, BRASS_RAW, bStroke, 0.24);
        addBox(items, proj, ctx, 0, -0.34, 1.04, 0.96, 0.22, 0.22, BRASS_RAW, bStroke, 0.24);
        addBox(items, proj, ctx, 0, 0, 1.14, 0.36, 0.86, 0.32, BRASS_RAW, bStroke, 0.26);
        // Upper Σ vertical waveguide port + square bolted brass flange
        addBox(items, proj, ctx, 0, 0.62, 1.14, 0.28, 0.34, 0.22, BRASS_RAW, bStroke, 0.28);
        addBox(items, proj, ctx, 0, 0.81, 1.14, 0.46, 0.07, 0.38, GOLD_PATCH, bStroke, 0.26);
        // Side Δ waveguide port + bolted brass flange
        addBox(items, proj, ctx, 0.42, 0, 1.22, 0.42, 0.24, 0.22, BRASS_RAW, bStroke, 0.28);
        addBox(items, proj, ctx, 0.64, 0, 1.22, 0.07, 0.42, 0.38, GOLD_PATCH, bStroke, 0.26);
        // Rear central Σ exit flange
        addBox(items, proj, ctx, 0, 0, 1.42, 0.30, 0.22, 0.28, BRASS_DARK, bStroke, 0.30);
        addBox(items, proj, ctx, 0, 0, 1.58, 0.46, 0.40, 0.07, GOLD_PATCH, bStroke, 0.30);

        const modeVal = Math.sin(elapsed * 1.15);
        const isSum = modeVal >= 0;
        const blend = Math.min(1, Math.abs(modeVal) * 2.4);
        const pulse = 0.52 + 0.48 * Math.abs(Math.cos(wt));

        const offs = [
          [-0.36, 0.34, +1], [0.36, 0.34, -1],
          [-0.36, -0.34, +1], [0.36, -0.34, -1],
        ];
        for (const [ox, oy, side] of offs) {
          const baseInterior = 'rgba(136, 98, 38, 0.94)';
          const fieldOverlay = isSum
            ? `rgba(20, 184, 166, ${((0.36 + 0.48 * pulse) * e).toFixed(2)})`
            : side > 0
              ? `rgba(14, 165, 233, ${((0.38 + 0.48 * pulse) * e).toFixed(2)})`
              : `rgba(244, 63, 94, ${((0.38 + 0.48 * pulse) * e).toFixed(2)})`;
          addBrassMiniHorn(items, proj, ctx, ox, oy, 0.70, -0.18, 0.26, 0.22, 0.64, 0.58, e < 0.06 ? baseInterior : fieldOverlay);
        }

        if (e > 0.04) {
          if (isSum) {
            const sumLen = 1.62 * (0.80 + 0.20 * blend) * (0.4 + 0.6 * e);
            addBeamLobe(items, proj, ctx, [0, 0, -0.22], [0, 0, -1], sumLen, 0.44,
              `rgba(20, 184, 166, ${(0.22 * e).toFixed(3)})`, `rgba(13, 148, 136, ${(0.42 * e).toFixed(3)})`, -0.82, 2.2);
            // Subtle boresight axis staying cleanly inside the smooth rounded lobe apex
            addLine(items, proj, ctx, [0, 0, -0.22], [0, 0, -0.22 - sumLen * 0.94], `rgba(15, 118, 110, ${(0.52 * e).toFixed(2)})`, 1.4, -0.90, [4, 4]);
          } else {
            const dLen = 1.46 * (0.80 + 0.20 * blend) * (0.4 + 0.6 * e);
            addBeamLobe(items, proj, ctx, [-0.14, 0, -0.22], [-0.42, 0, -0.91], dLen, 0.31,
              `rgba(14, 165, 233, ${(0.22 * e).toFixed(3)})`, `rgba(2, 132, 199, ${(0.42 * e).toFixed(3)})`, -0.82, 2.5);
            addBeamLobe(items, proj, ctx, [0.14, 0, -0.22], [0.42, 0, -0.91], dLen, 0.31,
              `rgba(244, 63, 94, ${(0.22 * e).toFixed(3)})`, `rgba(225, 29, 72, ${(0.42 * e).toFixed(3)})`, -0.82, 2.5);
            addLine(items, proj, ctx, [0, 0, -0.18], [0, 0, -1.82], `rgba(15, 23, 42, ${(0.55 * e).toFixed(2)})`, 1.4, -0.90, [5, 5]);
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 2: 相控阵波束扫描 — NO.081 5G Massive MIMO (完整 8×8 交叉振子 + 纤细圆头笔形波束!)
    // ════════════════════════════════════════════════════════════════════════
    '081': {
      yaw0: -0.62,
      pitch0: -0.64,
      yawSwing: 0.26,
      swingRate: 0.44,
      dist: 4.48,
      offsetY: 0.06,
      hudColor: 'rgba(2, 132, 199, 0.90)',
      hudText: ({ elapsed }) => {
        const theta = Math.round(Math.sin(elapsed * 0.95) * 34);
        return `64T64R 笔形波束扫描 · θ₀ = ${theta >= 0 ? '+' : ''}${theta}°`;
      },
      render({ ctx, proj, items, elapsed, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.36, 0, 1.56, 1.56, 0.07);
        const W = 1.66, L = 2.28, yTray = -0.10;
        // Tier 1 (Hardware chassis & backplane — pushed cleanly behind all 64 dipoles with high zBias!)
        addBox(items, proj, ctx, 0, yTray - 0.12, 0, W, 0.22, L, ALU, 'rgba(71,85,105,0.42)', 2.45);
        // Subtle lower heatsink cooling ribs along front/right underside matching cover_081
        for (let f = 0; f < 7; f++) {
          const fx = -0.68 + f * (1.36 / 6);
          addBox(items, proj, ctx, fx, yTray - 0.25, -L * 0.42, 0.045, 0.09, 0.26, ALU_DARK, 'rgba(51,65,85,0.35)', 2.55);
        }
        // Light metallic reflector backplane inside tray (zBias +1.95 guarantees ZERO dipole clipping!)
        addQuad(items, proj, ctx,
          [[-W * 0.455, yTray + 0.01, -L * 0.465], [W * 0.455, yTray + 0.01, -L * 0.465],
           [W * 0.455, yTray + 0.01, L * 0.465], [-W * 0.455, yTray + 0.01, L * 0.465]],
          'rgb(238, 241, 246)', 'rgba(100,116,139,0.42)', 0.9, 1.95);
        // Raised outer brushed-aluminum perimeter frame lips
        addBox(items, proj, ctx, -W * 0.475, yTray + 0.06, 0, 0.085, 0.14, L, ALU_LIGHT, 'rgba(71,85,105,0.42)', 1.45);
        addBox(items, proj, ctx, W * 0.475, yTray + 0.06, 0, 0.085, 0.14, L, ALU_LIGHT, 'rgba(71,85,105,0.42)', 1.45);
        addBox(items, proj, ctx, 0, yTray + 0.06, L * 0.48, W, 0.14, 0.085, ALU_LIGHT, 'rgba(71,85,105,0.42)', 1.50);
        addBox(items, proj, ctx, 0, yTray + 0.06, -L * 0.48, W, 0.14, 0.085, ALU_LIGHT, 'rgba(71,85,105,0.42)', -0.05);
        // Bottom-left row of metallic RF connectors along z = -L/2 (iconic cover landmark!)
        for (let i = 0; i < 8; i++) {
          const cx = -0.66 + i * (1.32 / 7);
          addBox(items, proj, ctx, cx, yTray - 0.08, -L * 0.5 - 0.08, 0.078, 0.088, 0.16, ALU_DARK, 'rgba(30,41,59,0.48)', 1.40);
          const pPort = proj(cx, yTray - 0.08, -L * 0.5 - 0.165);
          items.push({ z: pPort.z + 1.32, draw: () => drawSphere(ctx, pPort, 0.032 * pPort.s, ALU_LIGHT) });
        }

        // Tier 2 (ALL 8×8 = 64 ±45° crossed dipoles + dark vertical balun stalks — negative zBias so 100% visible!)
        const thetaRad = Math.sin(elapsed * 0.95) * (34 * Math.PI / 180) * e;
        const cols = 8, rows = 8;
        const dx = 0.180, dz = 0.242;
        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) * 0.5) * dx;
          const phase = ((c - (cols - 1) * 0.5) * Math.sin(thetaRad) * 2.1 + 10 * Math.PI) % (2 * Math.PI);
          const pNorm = phase / (2 * Math.PI);
          const hue = Math.round(192 - pNorm * 145);
          const armCol = e < 0.08 ? 'rgb(206, 166, 72)' : `hsl(${Math.round(42 * (1 - e) + hue * e)}, ${Math.round(62 + 20 * e)}%, 45%)`;
          for (let r = 0; r < rows; r++) {
            const z = (r - (rows - 1) * 0.5) * dz;
            const yBot = yTray + 0.02;
            const yTop = yTray + 0.11;
            const s = 0.056;
            // Dark balun stalk underneath each crossed dipole (matching cover_081!)
            addLine(items, proj, ctx, [x, yBot, z], [x, yTop, z], 'rgba(51, 65, 85, 0.82)', 2.1, -0.32);
            // ±45° crossed dipole arms
            addLine(items, proj, ctx, [x - s, yTop, z - s], [x + s, yTop, z + s], armCol, 2.0, -0.42);
            addLine(items, proj, ctx, [x - s, yTop, z + s], [x + s, yTop, z - s], armCol, 2.0, -0.42);
            const ctr = proj(x, yTop + 0.01, z);
            items.push({ z: ctr.z - 0.46, draw: () => drawSphere(ctx, ctr, 0.020 * ctr.s, BRASS) });
          }
        }

        // Tier 3 (Slender high-gain PENCIL BEAM with smooth rounded tip + tiny sidelobes!)
        if (e > 0.04) {
          const dir = [Math.sin(thetaRad), Math.cos(thetaRad), 0];
          const bLen = 1.38 * (0.38 + 0.62 * e);
          const bOrigin = [0, yTray + 0.14, 0];
          // Narrow, elongated, smooth-tipped pencil beam (width 0.155 vs length 1.38 -> crisp pencil lobe!)
          addBeamLobe(items, proj, ctx, bOrigin, dir, bLen, 0.155,
            `rgba(14, 165, 233, ${(0.26 * e).toFixed(3)})`, `rgba(2, 132, 199, ${(0.56 * e).toFixed(3)})`, -1.25, 2.4);
          // Subtle minor sidelobes flanking the pencil beam (classic 8×8 phased-array pattern!)
          for (const slAng of [-0.46, 0.46]) {
            const aS = thetaRad + slAng;
            addBeamLobe(items, proj, ctx, bOrigin, [Math.sin(aS), Math.cos(aS), 0], 0.34 * e, 0.068,
              `rgba(14, 165, 233, ${(0.14 * e).toFixed(3)})`, `rgba(2, 132, 199, ${(0.28 * e).toFixed(3)})`, -1.18, 2.0);
          }
          // Subtle dashed steering axis staying neatly inside the smooth rounded pencil tip (no spiky dart!)
          addLine(items, proj, ctx, bOrigin,
            [dir[0] * (bLen * 0.91), yTray + 0.14 + dir[1] * (bLen * 0.91), 0],
            `rgba(2, 132, 199, ${(0.64 * e).toFixed(2)})`, 1.4, -1.35, [4, 4]);

          const arcPts = [];
          for (let i = 0; i <= 18; i++) {
            const a = (-36 + (72 * i) / 18) * Math.PI / 180;
            arcPts.push([Math.sin(a) * 1.32, yTray + 0.14 + Math.cos(a) * 1.32, 0]);
          }
          for (let i = 0; i < arcPts.length - 1; i++) {
            addLine(items, proj, ctx, arcPts[i], arcPts[i + 1], `rgba(100,116,139,${(0.42 * e).toFixed(2)})`, 1.2, -1.10, [3, 4]);
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 3: 智能超表面调控 — NO.091 1-bit RIS (平放等轴深绿 PCB 板完全匹配实物!)
    // ════════════════════════════════════════════════════════════════════════
    '091': {
      yaw0: -0.64,
      pitch0: -0.68,
      yawSwing: 0.30,
      swingRate: 0.46,
      dist: 4.5,
      hudColor: 'rgba(180, 83, 9, 0.92)',
      hudText: ({ elapsed }) => {
        const thetaR = Math.round(Math.sin(elapsed * 0.85) * 40);
        return `1-bit 相位编码 · θr = ${thetaR >= 0 ? '+' : ''}${thetaR}°`;
      },
      render({ ctx, proj, items, elapsed, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.32, 0, 1.55, 1.55, 0.07);
        const S = 2.08, yPcb = -0.10;
        addBox(items, proj, ctx, 0, yPcb - 0.05, 0, S, 0.10, S, PCB_DARK, 'rgba(15,23,42,0.52)', 1.65);
        // Crisp thin white silkscreen border framing the dark-green RIS PCB
        const wb = S * 0.486;
        const wPts = [[-wb, yPcb + 0.008, -wb], [wb, yPcb + 0.008, -wb], [wb, yPcb + 0.008, wb], [-wb, yPcb + 0.008, wb]];
        for (let i = 0; i < 4; i++) {
          addLine(items, proj, ctx, wPts[i], wPts[(i + 1) % 4], 'rgba(241, 245, 249, 0.84)', 1.5, 0.20);
        }

        const thetaR = Math.sin(elapsed * 0.85) * (40 * Math.PI / 180) * e;
        const thetaI = -24 * Math.PI / 180;
        const kGrad = 4.2 * (Math.sin(thetaR) - Math.sin(thetaI));

        // Dense 10×10 fine gold/cyan 1-bit programmable unit cells laid flat on XZ PCB top
        const n = 10;
        const step = 0.186;
        const pHalf = 0.074;
        for (let ix = 0; ix < n; ix++) {
          const x = (ix - (n - 1) * 0.5) * step;
          const phiCont = x * kGrad;
          const bit = Math.cos(phiCont) >= 0 ? 1 : 0;
          // Pure gold copper cells at enter=0, smoothly revealing cyan 0-bit phase stripes as enter→1
          const rC = bit === 1 ? 228 : Math.round(228 * (1 - e) + 56 * e);
          const gC = bit === 1 ? 182 : Math.round(182 * (1 - e) + 189 * e);
          const bC = bit === 1 ? 66 : Math.round(66 * (1 - e) + 248 * e);
          const fill = `rgba(${rC}, ${gC}, ${bC}, 0.96)`;
          const st = bit === 1 || e < 0.3 ? 'rgba(146, 86, 14, 0.68)' : 'rgba(3, 105, 161, 0.68)';
          for (let iz = 0; iz < n; iz++) {
            const z = (iz - (n - 1) * 0.5) * step;
            addQuad(items, proj, ctx, [
              [x - pHalf, yPcb + 0.014, z - pHalf], [x + pHalf, yPcb + 0.014, z - pHalf],
              [x + pHalf, yPcb + 0.014, z + pHalf], [x - pHalf, yPcb + 0.014, z + pHalf],
            ], fill, st, 0.6, -0.08);
          }
        }

        if (e > 0.04) {
          const incOrigin = [Math.sin(thetaI) * 1.65, yPcb + 0.04 + Math.cos(thetaI) * 1.65, 0];
          addArrow3D(items, proj, ctx, incOrigin, [0, yPcb + 0.08, 0], `rgba(100, 116, 139, ${(0.72 * e).toFixed(2)})`, 1.8, 6, -0.18);
          for (let w = 0; w < 3; w++) {
            const f = (elapsed * 0.65 + w / 3) % 1;
            const cx = incOrigin[0] * (1 - f), cy = incOrigin[1] * (1 - f) + (yPcb + 0.08) * f;
            const px = Math.cos(thetaI) * 0.24, py = -Math.sin(thetaI) * 0.24;
            addLine(items, proj, ctx, [cx - px, cy - py, 0], [cx + px, cy + py, 0],
              `rgba(100,116,139,${(Math.sin(f * Math.PI) * 0.55 * e).toFixed(2)})`, 1.4, -0.14);
          }

          const rDir = [Math.sin(thetaR), Math.cos(thetaR), 0];
          const bLen = 1.66 * (0.35 + 0.65 * e);
          addBeamLobe(items, proj, ctx, [0, yPcb + 0.06, 0], rDir, bLen, 0.36,
            `rgba(245, 158, 11, ${(0.22 * e).toFixed(3)})`, `rgba(217, 119, 6, ${(0.48 * e).toFixed(3)})`, -0.22);
          addArrow3D(items, proj, ctx, [0, yPcb + 0.06, 0],
            [rDir[0] * (bLen + 0.14), yPcb + 0.06 + rDir[1] * (bLen + 0.14), 0],
            `rgba(217, 119, 6, ${(0.90 * e).toFixed(2)})`, 2.2, 7.5, -0.35);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 4: OAM 涡旋电磁波 — NO.094 (首帧正视圆形绿盘完全对齐封面，再平滑倾转绽放涡旋波前!)
    // ════════════════════════════════════════════════════════════════════════
    '094': {
      yaw0: 0.0,
      pitch0: 0.0,
      yawDrift: 0.48,
      pitchDrift: -0.24,
      yawSwing: 0.30,
      swingRate: 0.46,
      dist: 4.15,
      hudColor: 'rgba(124, 58, 237, 0.90)',
      hudText: ({ deg }) => `OAM ℓ = +1 · 涡旋波前 · ωt = ${deg}°`,
      render({ ctx, proj, items, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -1.24, 0.25, 1.18, 0.56, 0.05 * e);
        const Rdisc = 1.12;
        // Solid CIRCULAR dark-green PCB disc (exact match to circular PCB cover!)
        addCircDiscZ(items, proj, ctx, 0, 0, 0.18, 0.10, Rdisc, 36, PCB_DARK, PCB_RIM, 'rgba(15,23,42,0.55)', 0.32);

        // 4 silver mounting holes around outer PCB perimeter
        for (let m = 0; m < 4; m++) {
          const ma = (m / 4) * Math.PI * 2 + Math.PI / 4;
          const hp = proj(Math.cos(ma) * (Rdisc - 0.10), Math.sin(ma) * (Rdisc - 0.10), 0.16);
          items.push({ z: hp.z + 0.16, draw: () => drawSphere(ctx, hp, 0.036 * hp.s, ALU_LIGHT) });
        }

        // 8 golden rectangular patches arranged on circle (pure gold at enter=0, OAM phase rainbow at enter→1!)
        const Rring = 0.76;
        const N = 8;
        const pw = 0.155, ph = 0.13;
        for (let k = 0; k < N; k++) {
          const ang = (k / N) * Math.PI * 2;
          const cx = Math.cos(ang) * Rring, cy = Math.sin(ang) * Rring;
          const phase = ((ang - wt * 0.9) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
          const hue = Math.round((phase / (2 * Math.PI)) * 360);
          const rect = [
            [cx - pw, cy - ph, 0.16],
            [cx + pw, cy - ph, 0.16],
            [cx + pw, cy + ph, 0.16],
            [cx - pw, cy + ph, 0.16],
          ];
          const fillCol = e < 0.08
            ? 'rgb(228, 192, 92)'
            : `hsla(${hue}, ${Math.round(52 + 32 * e)}%, ${Math.round(60 - 10 * e)}%, ${(0.94).toFixed(2)})`;
          addQuad(items, proj, ctx, rect, fillCol, 'rgb(226, 186, 86)', 1.5, 0.18);
        }

        // 3D corkscrew helical equiphase wavefront ribbon (ℓ = +1) blooming out along -z
        if (e > 0.04) {
          const nPhi = 44;
          const rIn = 0.24, rOut = 0.84;
          const zStart = 0.04, pitchZ = 1.38 * (0.25 + 0.75 * e);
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
            addQuad(items, proj, ctx, pts, `hsla(${hue}, 82%, 56%, ${(0.46 * e).toFixed(3)})`, `hsla(${hue}, 78%, 40%, ${(0.56 * e).toFixed(3)})`, 0.65, -0.14);
          }
          addLine(items, proj, ctx, [0, 0, 0.14], [0, 0, -1.42 * e], `rgba(15, 23, 42, ${(0.38 * e).toFixed(2)})`, 1.4, -0.25, [4, 5]);
          const aTip = phaseShift + Math.PI * 0.25;
          addArrow3D(items, proj, ctx,
            [Math.cos(aTip) * 0.92, Math.sin(aTip) * 0.92, -0.68 * e],
            [Math.cos(aTip + 0.55) * 0.92, Math.sin(aTip + 0.55) * 0.92, -0.86 * e],
            `rgba(124, 58, 237, ${(0.90 * e).toFixed(2)})`, 2.1, 7, -0.35);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 5: 介质内部谐振模式 — NO.069 DRA (首帧实心瓷柱对齐封面，再透视揭露 HEM₁₁δ 内场!)
    // ════════════════════════════════════════════════════════════════════════
    '069': {
      yaw0: 0.62,
      pitch0: -0.48,
      yawSwing: 0.34,
      swingRate: 0.46,
      dist: 4.35,
      hudColor: 'rgba(190, 18, 60, 0.90)',
      hudText: ({ deg }) => `HEM₁₁δ 谐振模 · ωt = ${deg}°`,
      render({ ctx, proj, items, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.76, 0, 1.42, 1.15, 0.07);
        // Square black anodized aluminum outer bezel + warm copper ground plane plate
        addBox(items, proj, ctx, 0, -0.58, 0, 2.28, 0.14, 2.28, BLACK_ANO, 'rgba(15,23,42,0.65)', 0.42);
        addBox(items, proj, ctx, 0, -0.49, 0, 1.98, 0.06, 1.98, COPPER_PLATE, 'rgba(120,60,20,0.48)', 0.34);
        // Bottom-right gold SMA coaxial connector + brass microstrip feed line
        addBox(items, proj, ctx, 1.24, -0.52, 0, 0.24, 0.16, 0.16, BRASS_RAW, 'rgba(116,78,22,0.55)', 0.22);
        addQuad(items, proj, ctx,
          [[0.62, -0.45, -0.055], [1.14, -0.45, -0.055], [1.14, -0.45, 0.055], [0.62, -0.45, 0.055]],
          'rgb(220, 178, 84)', 'rgba(120, 74, 18, 0.65)', 0.85, 0.16);
        // Vertical brass side-feed strip climbing cylinder side wall
        addQuad(items, proj, ctx,
          [[0.65, -0.45, -0.05], [0.65, -0.45, 0.05], [0.65, 0.20, 0.05], [0.65, 0.20, -0.05]],
          'rgb(226, 184, 88)', 'rgba(120, 74, 18, 0.65)', 0.85, 0.02);

        const R = 0.66, yBot = -0.46, yTop = 0.66, nt = 28;
        const osc = Math.cos(wt);
        const pulse = Math.abs(osc);

        // Pulsing volumetric HEM₁₁δ internal core glow (blooms in as ceramic turns translucent)
        if (e > 0.05) {
          const coreCenter = proj(0, 0.10, 0);
          items.push({
            z: coreCenter.z + 0.02,
            draw: () => {
              const rPx = 0.58 * coreCenter.s;
              ctx.save();
              const g = ctx.createRadialGradient(coreCenter.sx, coreCenter.sy, rPx * 0.06, coreCenter.sx, coreCenter.sy, rPx);
              g.addColorStop(0.0, `rgba(225, 29, 72, ${((0.28 + 0.44 * pulse) * e).toFixed(2)})`);
              g.addColorStop(0.45, `rgba(245, 158, 11, ${((0.18 + 0.28 * pulse) * e).toFixed(2)})`);
              g.addColorStop(1.0, 'rgba(245, 158, 11, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(coreCenter.sx, coreCenter.sy, rPx, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            },
          });
        }

        // Ceramic cylinder wall: rich matte-white ceramic at enter=0 (0.94), smoothly cutaway to 0.36 at enter=1!
        const wallAlpha = 0.94 - 0.56 * e;
        const topAlpha = 0.96 - 0.50 * e;
        for (let i = 0; i < nt; i++) {
          const a0 = (i / nt) * Math.PI * 2, a1 = ((i + 1) / nt) * Math.PI * 2;
          const am = (a0 + a1) * 0.5;
          const lum = Math.round(228 + 20 * Math.cos(am - 0.6));
          addQuad(items, proj, ctx, [
            [Math.cos(a0) * R, yBot, Math.sin(a0) * R],
            [Math.cos(a1) * R, yBot, Math.sin(a1) * R],
            [Math.cos(a1) * R, yTop, Math.sin(a1) * R],
            [Math.cos(a0) * R, yTop, Math.sin(a0) * R],
          ], `rgba(${lum}, ${lum - 2}, ${lum - 7}, ${wallAlpha.toFixed(2)})`, 'rgba(148, 163, 184, 0.24)', 0.45, 0.08);
        }
        const topPts = [];
        for (let i = 0; i < nt; i++) {
          const a = (i / nt) * Math.PI * 2;
          topPts.push([Math.cos(a) * R, yTop, Math.sin(a) * R]);
        }
        addQuad(items, proj, ctx, topPts, `rgba(248, 246, 242, ${topAlpha.toFixed(2)})`, 'rgba(148, 163, 184, 0.45)', 1.0, 0.04);

        if (e > 0.06) {
          const sgn = osc >= 0 ? 1 : -1;
          const eAlpha = ((0.38 + 0.56 * pulse) * e).toFixed(2);
          const eCol = `rgba(225, 29, 72, ${eAlpha})`;
          for (const zSlice of [-0.28, 0, 0.28]) {
            const rScale = Math.sqrt(Math.max(0.2, 1 - (zSlice / R) * (zSlice / R)));
            const pts = [];
            const segs = 14;
            for (let i = 0; i <= segs; i++) {
              const u = i / segs;
              const ang = Math.PI * (1 - u);
              const x = Math.cos(ang) * 0.46 * rScale;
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

          const mAlpha = ((0.32 + 0.48 * pulse) * e).toFixed(2);
          for (const my of [0.02, 0.34]) {
            const mSegs = 22;
            for (let i = 0; i < mSegs; i++) {
              const a0 = (i / mSegs) * Math.PI * 2, a1 = ((i + 1) / mSegs) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * 0.38, my, Math.sin(a0) * 0.38],
                [Math.cos(a1) * 0.38, my, Math.sin(a1) * 0.38],
                `rgba(14, 165, 233, ${mAlpha})`, 1.4, -0.05, [3, 3]);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 6: 旋转磁偶极子 — NO.131 机械天线 AMEBA (近景高精度水平铝台 + 渐进启动旋转磁场!)
    // ════════════════════════════════════════════════════════════════════════
    '131': {
      yaw0: -0.26,
      pitch0: -0.24,
      yawSwing: 0.22,
      swingRate: 0.36,
      dist: 4.35,
      hudColor: 'rgba(185, 28, 28, 0.90)',
      hudText: ({ elapsed }) => {
        const u = Math.max(0, elapsed - 0.16);
        const deg = Math.round(((u * 115) % 360 + 360) % 360);
        return `旋转磁偶极 · θ = ${deg}°`;
      },
      render({ ctx, proj, items, elapsed, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.82, 0, 1.86, 0.72, 0.06);
        const yBase = -0.58, yAxis = -0.02;

        // 1. Thick machined aluminum optical baseplate + 4 rubber feet
        addBox(items, proj, ctx, 0.04, yBase, 0, 2.52, 0.18, 1.06, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.42);
        for (const fx of [-1.08, 1.08]) {
          for (const fz of [-0.40, 0.40]) {
            addBox(items, proj, ctx, fx + 0.04, yBase - 0.12, fz, 0.18, 0.08, 0.18, BLACK_ANO, 'rgba(15,23,42,0.55)', 0.46);
          }
        }

        // 2. Left black cylindrical DC drive motor + upright silver aluminum L-bracket
        addBox(items, proj, ctx, -0.88, -0.26, 0, 0.22, 0.56, 0.58, ALU, 'rgba(71,85,105,0.45)', 0.28);
        addCylX(items, proj, ctx, -1.32, -0.68, yAxis, 0, 0.30, 18, MOTOR_BLK, 'rgba(15,23,42,0.55)', 0.16, true);
        // Silver shaft coupler between motor & magnet rotor
        addCylX(items, proj, ctx, -0.68, -0.28, yAxis, 0, 0.07, 12, ALU, 'rgba(51,65,85,0.45)', 0.12, false);
        addCylX(items, proj, ctx, -0.56, -0.40, yAxis, 0, 0.125, 12, ALU_LIGHT, 'rgba(51,65,85,0.48)', 0.10, true);

        // 3. Twin upright machined aluminum pillow-block bearing supports cradling rotor shaft
        addBox(items, proj, ctx, -0.22, -0.24, 0, 0.14, 0.56, 0.44, ALU, 'rgba(71,85,105,0.45)', 0.20);
        addBox(items, proj, ctx, 1.00, -0.24, 0, 0.14, 0.56, 0.44, ALU, 'rgba(71,85,105,0.45)', 0.20);
        addCylX(items, proj, ctx, -0.30, 1.08, yAxis, 0, 0.055, 10, ALU_LIGHT, 'rgba(51,65,85,0.42)', 0.14, false);

        // 4. Clear translucent acrylic cylindrical protective shroud around magnet rotor!
        addCylX(items, proj, ctx, -0.06, 0.88, yAxis, 0, 0.44, 20, 'rgba(226, 236, 246, 0.22)', 'rgba(148, 163, 184, 0.42)', -0.02, false);
        for (const xRim of [-0.06, 0.88]) {
          for (let i = 0; i < 24; i++) {
            const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
            addLine(items, proj, ctx,
              [xRim, yAxis + Math.cos(a0) * 0.44, Math.sin(a0) * 0.44],
              [xRim, yAxis + Math.cos(a1) * 0.44, Math.sin(a1) * 0.44],
              'rgba(148, 163, 184, 0.62)', 1.3, -0.04);
          }
        }

        // 5. Smoothly accelerating horizontal cylindrical axially-split NdFeB magnet (Red top / Blue bottom at t=0!)
        const uRot = Math.max(0, elapsed - 0.16);
        const phi = -Math.PI * 0.5 + 2.0 * (uRot - 0.45 * (1 - Math.exp(-uRot / 0.45)));
        const xM0 = 0.08, xM1 = 0.72, rMag = 0.27;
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
        const xMid = (xM0 + xM1) * 0.5;
        if (e > 0.15) {
          const pN = proj(xMid, yAxis + Math.cos(phi + Math.PI * 0.5) * (rMag + 0.04), Math.sin(phi + Math.PI * 0.5) * (rMag + 0.04));
          const pS = proj(xMid, yAxis + Math.cos(phi + Math.PI * 1.5) * (rMag + 0.04), Math.sin(phi + Math.PI * 1.5) * (rMag + 0.04));
          items.push({
            z: pN.z - 0.16,
            draw: () => {
              ctx.save(); ctx.globalAlpha = e;
              ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
              ctx.fillText('N', pN.sx, pN.sy);
              ctx.restore();
            },
          });
          items.push({
            z: pS.z - 0.16,
            draw: () => {
              ctx.save(); ctx.globalAlpha = e;
              ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
              ctx.fillText('S', pS.sx, pS.sy);
              ctx.restore();
            },
          });
        }

        // 6. Rotating 3D dipole magnetic B-field loops blooming in cleanly with enter!
        if (e > 0.04) {
          const nDip = [0, Math.cos(phi + Math.PI * 0.5), Math.sin(phi + Math.PI * 0.5)];
          const tPerp1 = [1, 0, 0];
          const tPerp2 = [0, -Math.sin(phi + Math.PI * 0.5), Math.cos(phi + Math.PI * 0.5)];
          const planes = [
            [tPerp1, 0.84, `rgba(14, 165, 233, ${(0.56 * e).toFixed(3)})`],
            [tPerp2, 0.94, `rgba(20, 184, 166, ${(0.52 * e).toFixed(3)})`],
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
              addArrow3D(items, proj, ctx, pts[10], pts[12], `rgba(2, 132, 199, ${(0.85 * e).toFixed(2)})`, 1.6, 5.5, -0.10);
            }
          }
          for (let k = 0; k < 2; k++) {
            const f = (elapsed * 0.45 + k * 0.5) % 1;
            const rW = 0.56 + f * 0.74;
            const alpha = Math.sin(f * Math.PI) * 0.24 * e;
            for (let i = 0; i < 24; i++) {
              const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
              addLine(items, proj, ctx,
                [xMid + Math.cos(a0) * rW, yAxis + Math.sin(a0) * rW, 0],
                [xMid + Math.cos(a1) * rW, yAxis + Math.sin(a1) * rW, 0],
                `rgba(225, 29, 72, ${alpha.toFixed(3)})`, 1.25, -0.14, [4, 4]);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 7: 外壳剖面透视 — NO.097 太赫兹硅透镜集成片上蝴蝶结天线
    //   悬停后平滑切开暗色高阻硅超半球外壳剖面，显露底部芯片上的金色蝴蝶结天线与太赫兹聚焦波前！
    // ════════════════════════════════════════════════════════════════════════
    '097': {
      yaw0: -0.56,
      pitch0: -0.54,
      yawSwing: 0.20,
      swingRate: 0.38,
      dist: 3.72,
      offsetY: -0.10,
      hudColor: 'rgba(180, 83, 9, 0.92)',
      hudText: ({ deg }) => `硅透镜剖面 · 片上蝴蝶结 THz 辐射 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.68, 0, 1.62, 1.32, 0.08);

        const yBase = -0.44;
        const S = 2.04;
        const bStroke = 'rgba(128, 86, 24, 0.52)';

        // 1. Machined brushed-brass square mounting block + 4 corner hex screws (exact cover match!)
        addBox(items, proj, ctx, 0, yBase - 0.09, 0, S, 0.18, S, BRASS_RAW, bStroke, 1.90);
        addShadedQuad(items, proj, ctx, [
          [-S * 0.49, yBase + 0.005, -S * 0.49], [S * 0.49, yBase + 0.005, -S * 0.49],
          [S * 0.49, yBase + 0.005, S * 0.49], [-S * 0.49, yBase + 0.005, S * 0.49],
        ], GOLD_PATCH, bStroke, 0.8, 1.72, 0.80, 1.12);

        for (const sx of [-0.82, 0.82]) {
          for (const sz of [-0.82, 0.82]) {
            addBox(items, proj, ctx, sx, yBase + 0.055, sz, 0.13, 0.09, 0.13, ALU_LIGHT, 'rgba(71,85,105,0.55)', 1.40);
          }
        }

        // Circular machined gold retaining collar ring around the silicon lens base
        const RringIn = 0.82, RringOut = 0.91, nt = 36;
        for (let i = 0; i < nt; i++) {
          const a0 = (i / nt) * Math.PI * 2, a1 = ((i + 1) / nt) * Math.PI * 2;
          const ptsTop = [
            [Math.cos(a0) * RringIn, yBase + 0.06, Math.sin(a0) * RringIn],
            [Math.cos(a0) * RringOut, yBase + 0.06, Math.sin(a0) * RringOut],
            [Math.cos(a1) * RringOut, yBase + 0.06, Math.sin(a1) * RringOut],
            [Math.cos(a1) * RringIn, yBase + 0.06, Math.sin(a1) * RringIn],
          ];
          addShadedQuad(items, proj, ctx, ptsTop, GOLD_PATCH, 'rgba(128,86,24,0.32)', 0.55, 1.25, 0.72, 1.18);
          const ptsOut = [
            [Math.cos(a0) * RringOut, yBase, Math.sin(a0) * RringOut],
            [Math.cos(a1) * RringOut, yBase, Math.sin(a1) * RringOut],
            [Math.cos(a1) * RringOut, yBase + 0.06, Math.sin(a1) * RringOut],
            [Math.cos(a0) * RringOut, yBase + 0.06, Math.sin(a0) * RringOut],
          ];
          addShadedQuad(items, proj, ctx, ptsOut, BRASS_DARK, null, 0.4, 1.28, 0.55, 1.05);
        }

        // 2. Interior semiconductor chip + PROMINENT ON-CHIP GOLD BOWTIE (蝴蝶结) ANTENNA seated at focal bottom plane!
        const yChip = yBase + 0.04;
        if (e > 0.03) {
          // Dark LT-GaAs / silicon photoconductive wafer chip with crisp silver die rim
          addQuad(items, proj, ctx, [
            [-0.52, yChip, -0.52], [0.52, yChip, -0.52],
            [0.52, yChip, 0.52], [-0.52, yChip, 0.52],
          ], 'rgba(30, 38, 50, 0.96)', 'rgba(148, 163, 184, 0.75)', 1.0, -0.18);

          const osc = Math.cos(wt);
          const pulse = Math.abs(osc);
          const hot = 0.35 + 0.65 * pulse;
          const bowFill = `rgb(${Math.round(244 + 10 * hot)}, ${Math.round(196 - 44 * hot)}, ${Math.round(64 - 22 * hot)})`;
          const bowStroke = 'rgba(146, 64, 14, 0.95)';

          // Left & right bold golden triangular bowtie flare wings meeting tip-to-tip at central micrometer feed gap!
          const gHalf = 0.032, wLen = 0.44, wSpan = 0.30;
          const yBow = yChip + 0.016;
          addQuad(items, proj, ctx, [
            [-gHalf, yBow, -0.025], [-wLen, yBow, -wSpan],
            [-wLen, yBow, wSpan], [-gHalf, yBow, 0.025],
          ], bowFill, bowStroke, 1.25, -0.44);
          addQuad(items, proj, ctx, [
            [gHalf, yBow, -0.025], [wLen, yBow, -wSpan],
            [wLen, yBow, wSpan], [gHalf, yBow, 0.025],
          ], bowFill, bowStroke, 1.25, -0.44);
          // Thin gold DC bias electrodes extending to wafer edges
          addLine(items, proj, ctx, [-wLen, yBow, 0], [-0.50, yBow, 0], 'rgb(245, 198, 76)', 2.4, -0.40);
          addLine(items, proj, ctx, [wLen, yBow, 0], [0.50, yBow, 0], 'rgb(245, 198, 76)', 2.4, -0.40);

          // Pulsing femtosecond optical pump laser spot exciting the micrometer center gap!
          const pGap = proj(0, yBow + 0.015, 0);
          items.push({
            z: pGap.z - 0.58,
            draw: () => {
              const rPx = (0.082 + 0.036 * pulse) * pGap.s;
              ctx.save();
              const g = ctx.createRadialGradient(pGap.sx, pGap.sy, rPx * 0.08, pGap.sx, pGap.sy, rPx);
              g.addColorStop(0.0, `rgba(255, 255, 255, ${(0.96 * e).toFixed(2)})`);
              g.addColorStop(0.35, `rgba(56, 189, 248, ${(0.90 * e).toFixed(2)})`);
              g.addColorStop(0.75, `rgba(139, 92, 246, ${(0.45 * e).toFixed(2)})`);
              g.addColorStop(1.0, 'rgba(139, 92, 246, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(pGap.sx, pGap.sy, rPx, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            },
          });

          // Oscillating bowtie current arrow
          const sgn = osc >= 0 ? 1 : -1;
          addArrow3D(items, proj, ctx, [-0.16 * sgn, yBow + 0.025, 0], [0.16 * sgn, yBow + 0.025, 0],
            `rgba(255, 255, 255, ${(0.92 * e).toFixed(2)})`, 1.85, 5.4, -0.62);

          // Expanding THz wavefront arcs propagating UP through the high-index silicon lens & collimating out the top!
          for (let k = 0; k < 4; k++) {
            const f = (elapsed * 0.56 + k * 0.25) % 1;
            const yW = yBow + 0.08 + f * 1.42;
            const inLens = yW < yBase + 0.94;
            const rW = inLens ? (0.15 + f * 0.58) : (0.48 + (f - 0.55) * 0.52);
            const alpha = Math.sin(f * Math.PI) * (inLens ? 0.70 : 0.48) * e;
            const col = inLens ? `rgba(20, 184, 166, ${alpha.toFixed(3)})` : `rgba(14, 165, 233, ${alpha.toFixed(3)})`;
            const segs = 22;
            for (let i = 0; i < segs; i++) {
              const a0 = -Math.PI * 0.92 + (i / segs) * Math.PI * 1.25;
              const a1 = -Math.PI * 0.92 + ((i + 1) / segs) * Math.PI * 1.25;
              const domeLift = inLens ? Math.cos((rW / 0.85) * 0.55) * 0.08 : 0;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rW, yW + domeLift, Math.sin(a0) * rW],
                [Math.cos(a1) * rW, yW + domeLift, Math.sin(a1) * rW],
                col, inLens ? 2.0 : 1.65, -0.82);
            }
          }
        }

        // 3. Dark-charcoal hyper-hemispherical high-resistivity silicon lens WITH SMOOTH 3D FRONT CUTAWAY!
        const R = 0.82, yCylTop = yBase + 0.34;
        // Front-facing cutaway center angle matching yaw0 = -0.56 (closest quadrant facing camera!)
        const aCutCenter = -Math.PI * 0.5 + 0.56;
        const cutHalf = 1.12 * Math.pow(e, 0.78); // smoothly slices open ~128° front cutaway wedge on hover!
        const nLat = 9, nLon = 30;
        const siDark = [54, 60, 70];

        const aStart = aCutCenter + cutHalf;
        const aEnd = aCutCenter + Math.PI * 2 - cutHalf;
        const span = Math.max(0.05, aEnd - aStart);

        // Outer hyper-hemispherical shell (cylindrical skirt + spherical dome)
        for (let j = 0; j < nLon; j++) {
          const a0 = aStart + (j / nLon) * span;
          const a1 = aStart + ((j + 1) / nLon) * span;
          const ca0 = Math.cos(a0), sa0 = Math.sin(a0);
          const ca1 = Math.cos(a1), sa1 = Math.sin(a1);
          const cylPts = [
            [ca0 * R, yBase + 0.04, sa0 * R],
            [ca1 * R, yBase + 0.04, sa1 * R],
            [ca1 * R, yCylTop, sa1 * R],
            [ca0 * R, yCylTop, sa0 * R],
          ];
          addShadedQuad(items, proj, ctx, cylPts, siDark, 'rgba(42, 48, 58, 0.72)', 0.65, 0.16, 0.42, 1.15);
          for (let i = 0; i < nLat; i++) {
            const lat0 = (i / nLat) * Math.PI * 0.5;
            const lat1 = ((i + 1) / nLat) * Math.PI * 0.5;
            const r0 = R * Math.cos(lat0), y0 = yCylTop + R * Math.sin(lat0);
            const r1 = R * Math.cos(lat1), y1 = yCylTop + R * Math.sin(lat1);
            const quad = [
              [ca0 * r0, y0, sa0 * r0],
              [ca1 * r0, y0, sa1 * r0],
              [ca1 * r1, y1, sa1 * r1],
              [ca0 * r1, y1, sa0 * r1],
            ];
            addShadedQuad(items, proj, ctx, quad, siDark, 'rgba(42, 48, 58, 0.72)', 0.65, 0.16, 0.40, 1.24);
          }
        }

        // Exposed vertical cutaway cross-section walls (translucent crystalline silicon section with crisp silver-white cut rim!)
        if (cutHalf > 0.05) {
          for (const side of [-1, 1]) {
            const aWall = aCutCenter + side * cutHalf;
            const ca = Math.cos(aWall), sa = Math.sin(aWall);
            const profile = [[0, yBase + 0.04, 0], [ca * R, yBase + 0.04, sa * R]];
            for (let i = 0; i <= nLat; i++) {
              const lat = (i / nLat) * Math.PI * 0.5;
              profile.push([ca * R * Math.cos(lat), yCylTop + R * Math.sin(lat), sa * R * Math.cos(lat)]);
            }
            const cutFill = side < 0 ? 'rgba(72, 88, 110, 0.52)' : 'rgba(58, 72, 92, 0.56)';
            addQuad(items, proj, ctx, profile, cutFill, 'rgba(226, 232, 240, 0.88)', 1.45, 0.08);
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 8: 量子微波感知 — NO.102 里德堡原子微波电场探头
    //   玻璃气室内半透明大小不同波尔半径的原子（激光激发膨胀为大波尔半径里德堡态）+ 波导口发射电磁波！
    // ════════════════════════════════════════════════════════════════════════
    '102': {
      yaw0: -0.24,
      pitch0: -0.30,
      yawSwing: 0.20,
      swingRate: 0.36,
      dist: 4.45,
      hudColor: 'rgba(124, 58, 237, 0.90)',
      hudText: ({ deg }) => `里德堡激发态 (大波尔半径) · 68.64 GHz 微波耦合 · ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.82, 0, 1.82, 0.96, 0.06);

        const yCell = -0.04;
        const Rcell = 0.34;
        const xL = -0.86, xR = 0.86;

        // 1. Optical bench mounts: twin V-block glass cell cradles + left/right laser heads & dichroic mirrors
        for (const xm of [-0.54, 0.54]) {
          addBox(items, proj, ctx, xm, -0.58, 0, 0.34, 0.10, 0.56, ALU, 'rgba(71,85,105,0.45)', 1.20);
          addBox(items, proj, ctx, xm, -0.44, 0, 0.22, 0.18, 0.40, BLACK_ANO, 'rgba(15,23,42,0.55)', 1.05);
        }
        // Left & right cylindrical black laser collimators + tilted cyan dichroic mirrors
        for (const side of [-1, 1]) {
          const xMir = side * 1.22;
          // Mirror post + base
          addBox(items, proj, ctx, xMir, -0.60, 0, 0.24, 0.08, 0.24, BLACK_ANO, 'rgba(15,23,42,0.5)', 0.95);
          addLine(items, proj, ctx, [xMir, -0.56, 0], [xMir, yCell - 0.16, 0], 'rgb(148,163,184)', 4.0, 0.90);
          // Translucent cyan dichroic mirror plate tilted 45°
          const d = 0.16;
          addQuad(items, proj, ctx, [
            [xMir - d * 0.65, yCell - 0.20, -d], [xMir + d * 0.65, yCell - 0.20, d],
            [xMir + d * 0.65, yCell + 0.20, d], [xMir - d * 0.65, yCell + 0.20, -d],
          ], 'rgba(125, 211, 252, 0.42)', 'rgba(56, 189, 248, 0.82)', 1.15, 0.35);
          // Black laser barrels with gold trim
          const xLas = side * 1.48;
          addBox(items, proj, ctx, xLas, -0.60, -0.26, 0.22, 0.08, 0.22, BLACK_ANO, 'rgba(15,23,42,0.5)', 0.95);
          addLine(items, proj, ctx, [xLas, -0.56, -0.26], [xLas, yCell, -0.26], 'rgb(148,163,184)', 3.6, 0.90);
          addCylX(items, proj, ctx, xLas - 0.11, xLas + 0.11, yCell, -0.26, 0.11, 14, MOTOR_BLK, 'rgba(15,23,42,0.45)', 0.45, true);
        }

        // 2. Overhead rear brass WR-12 microwave waveguide horn + 4-bolt circular brass flange (matches cover!)
        const wx = 0.14, wy = 0.56, wz = 0.34;
        const bStroke = 'rgba(120, 82, 24, 0.55)';
        // Circular brass flange behind waveguide
        addCircDiscZ(items, proj, ctx, wx, wy + 0.10, wz + 0.22, 0.09, 0.30, 24, GOLD_PATCH, BRASS_DARK, bStroke, 0.85);
        for (const [bx, by] of [[-0.17, 0.17], [0.17, 0.17], [-0.17, -0.17], [0.17, -0.17]]) {
          const bp = proj(wx + bx, wy + 0.10 + by, wz + 0.20);
          items.push({ z: bp.z + 0.78, draw: () => drawSphere(ctx, bp, 0.036 * bp.s, ALU_LIGHT) });
        }
        // Rectangular brass waveguide extending forward toward the vapor cell + HOLLOW dark waveguide aperture!
        addBox(items, proj, ctx, wx, wy + 0.04, wz, 0.32, 0.20, 0.38, BRASS_RAW, bStroke, 0.65);
        addQuad(items, proj, ctx, [
          [wx - 0.115, wy - 0.025, wz - 0.195], [wx + 0.115, wy - 0.025, wz - 0.195],
          [wx + 0.115, wy + 0.105, wz - 0.195], [wx - 0.115, wy + 0.105, wz - 0.195],
        ], 'rgb(36, 26, 12)', 'rgb(232, 192, 92)', 1.4, 0.40);
        // Waveguide pedestal post
        addBox(items, proj, ctx, wx, -0.02, wz + 0.10, 0.16, 0.72, 0.16, ALU_DARK, 'rgba(51,65,85,0.45)', 1.12);
        addBox(items, proj, ctx, wx, -0.44, wz + 0.10, 0.38, 0.10, 0.36, ALU, 'rgba(71,85,105,0.45)', 1.18);

        // 3. BACK HALF of transparent borosilicate glass Rb vapor cell (drawn behind atoms!)
        const nSeg = 22;
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2;
          const a1 = ((i + 1) / nSeg) * Math.PI * 2;
          const am = (a0 + a1) * 0.5;
          if (Math.sin(am) < 0) continue; // back half only (z >= 0)
          addQuad(items, proj, ctx, [
            [xL, yCell + Math.cos(a0) * Rcell, Math.sin(a0) * Rcell],
            [xR, yCell + Math.cos(a0) * Rcell, Math.sin(a0) * Rcell],
            [xR, yCell + Math.cos(a1) * Rcell, Math.sin(a1) * Rcell],
            [xL, yCell + Math.cos(a1) * Rcell, Math.sin(a1) * Rcell],
          ], 'rgba(216, 230, 244, 0.18)', null, 0.3, 0.45);
        }

        // 4. Counter-propagating Red (780 nm probe) & Blue (480 nm coupling) lasers through cell axis!
        addLine(items, proj, ctx, [-1.22, yCell + 0.018, 0], [1.22, yCell + 0.018, 0], 'rgba(59, 130, 246, 0.85)', 2.1, -0.04);
        addLine(items, proj, ctx, [-1.22, yCell - 0.018, 0], [1.22, yCell - 0.018, 0], 'rgba(239, 68, 68, 0.85)', 2.1, -0.05);
        // Laser beam soft glow corridor inside the glass vapor cell
        if (e > 0.05) {
          addLine(items, proj, ctx, [xL + 0.04, yCell, 0], [xR - 0.04, yCell, 0], `rgba(168, 85, 247, ${(0.18 * e).toFixed(3)})`, 9.5, 0.04);
        }

        // 5. TRANSLUCENT RUBIDIUM-85 ATOMS SUSPENDED INSIDE THE GLASS CELL!
        //    - Outside laser corridor: SMALL Bohr radius ground-state atoms (cool ice-cyan, ultra-translucent)
        //    - Along laser corridor: SWOLLEN LARGE Bohr radius Rydberg-excited atoms (warm amber-gold & violet translucent clouds!)
        if (e > 0.03) {
          const atoms = [
            // Excited Rydberg atoms along/near the counter-propagating laser beams (large Bohr radius!)
            { x: -0.62, y: 0.01, z: 0.02, ryd: true, state: 0, ph: 0.2, spd: 0.7 },
            { x: -0.36, y: -0.02, z: -0.02, ryd: true, state: 1, ph: 1.4, spd: 0.6 },
            { x: -0.14, y: 0.02, z: 0.03, ryd: true, state: 0, ph: 2.3, spd: 0.8 },
            { x: 0.08, y: -0.01, z: -0.01, ryd: true, state: 1, ph: 3.1, spd: 0.75 },
            { x: 0.28, y: 0.02, z: 0.02, ryd: true, state: 0, ph: 4.0, spd: 0.65 },
            { x: 0.50, y: -0.02, z: -0.02, ryd: true, state: 1, ph: 5.1, spd: 0.7 },
            { x: 0.68, y: 0.01, z: 0.01, ryd: true, state: 0, ph: 0.9, spd: 0.6 },
            { x: -0.02, y: -0.04, z: 0.04, ryd: true, state: 1, ph: 2.8, spd: 0.85 },
            // Ground-state Rb atoms floating elsewhere inside glass cylinder (SMALL Bohr radius!)
            { x: -0.70, y: 0.16, z: 0.08, ryd: false, ph: 0.5, spd: 0.9 },
            { x: -0.52, y: -0.17, z: 0.11, ryd: false, ph: 1.8, spd: 0.8 },
            { x: -0.44, y: 0.19, z: -0.09, ryd: false, ph: 2.7, spd: 0.7 },
            { x: -0.24, y: -0.18, z: -0.12, ryd: false, ph: 3.5, spd: 0.95 },
            { x: -0.18, y: 0.17, z: 0.14, ryd: false, ph: 4.4, spd: 0.75 },
            { x: 0.02, y: 0.20, z: -0.08, ryd: false, ph: 5.3, spd: 0.85 },
            { x: 0.16, y: -0.19, z: 0.10, ryd: false, ph: 1.1, spd: 0.8 },
            { x: 0.34, y: 0.18, z: 0.12, ryd: false, ph: 2.1, spd: 0.9 },
            { x: 0.42, y: -0.17, z: -0.11, ryd: false, ph: 3.9, spd: 0.7 },
            { x: 0.60, y: 0.16, z: -0.08, ryd: false, ph: 4.8, spd: 0.85 },
            { x: 0.72, y: -0.15, z: 0.07, ryd: false, ph: 5.9, spd: 0.75 },
            { x: -0.60, y: -0.12, z: -0.16, ryd: false, ph: 0.3, spd: 0.8 },
            { x: -0.08, y: -0.16, z: -0.14, ryd: false, ph: 2.4, spd: 0.7 },
            { x: 0.24, y: 0.15, z: -0.15, ryd: false, ph: 4.1, spd: 0.85 },
          ];

          for (const a of atoms) {
            const dx = Math.sin(elapsed * a.spd + a.ph) * 0.035;
            const dy = Math.cos(elapsed * a.spd * 0.85 + a.ph * 1.3) * 0.022;
            const dz = Math.sin(elapsed * a.spd * 0.7 + a.ph * 2.1) * 0.022;
            const px = a.x + dx, py = yCell + a.y + dy, pz = a.z + dz;
            const p = proj(px, py, pz);

            if (a.ryd) {
              // Excited Rydberg atom: visibly SWOLLEN Bohr radius pulsing gently with incoming microwave E-field!
              const mwBreath = 1.0 + 0.14 * Math.sin(wt * 1.15 - a.x * 2.2 + a.ph);
              const bohrR = (0.048 + 0.074 * e) * mwBreath;
              const isAmber = a.state === 0;
              items.push({
                z: p.z - 0.14,
                draw: () => {
                  const rPx = Math.max(5.5, bohrR * p.s);
                  ctx.save();
                  // Translucent electron probability cloud so it feels delicately suspended INSIDE the glass cell!
                  const g = ctx.createRadialGradient(p.sx - rPx * 0.22, p.sy - rPx * 0.22, rPx * 0.05, p.sx, p.sy, rPx);
                  if (isAmber) {
                    g.addColorStop(0.0, `rgba(254, 243, 199, ${(0.72 * e).toFixed(2)})`);
                    g.addColorStop(0.42, `rgba(245, 158, 11, ${(0.40 * e).toFixed(2)})`);
                    g.addColorStop(0.80, `rgba(234, 88, 12, ${(0.20 * e).toFixed(2)})`);
                    g.addColorStop(1.0, 'rgba(234, 88, 12, 0)');
                  } else {
                    g.addColorStop(0.0, `rgba(243, 232, 255, ${(0.72 * e).toFixed(2)})`);
                    g.addColorStop(0.42, `rgba(168, 85, 247, ${(0.40 * e).toFixed(2)})`);
                    g.addColorStop(0.80, `rgba(124, 58, 237, ${(0.20 * e).toFixed(2)})`);
                    g.addColorStop(1.0, 'rgba(124, 58, 237, 0)');
                  }
                  ctx.fillStyle = g;
                  ctx.beginPath();
                  ctx.arc(p.sx, p.sy, rPx, 0, Math.PI * 2);
                  ctx.fill();

                  // Crisp delicate translucent Bohr-radius shell boundary ring + orbiting valence electron!
                  ctx.strokeStyle = isAmber ? `rgba(217, 119, 6, ${(0.56 * e).toFixed(2)})` : `rgba(147, 51, 234, ${(0.56 * e).toFixed(2)})`;
                  ctx.lineWidth = 1.05;
                  ctx.beginPath();
                  ctx.arc(p.sx, p.sy, rPx * 0.86, 0, Math.PI * 2);
                  ctx.stroke();

                  // Orbiting Rydberg valence electron dot
                  const eAng = elapsed * 2.8 + a.ph * 2.0;
                  const ex = p.sx + Math.cos(eAng) * rPx * 0.86;
                  const ey = p.sy + Math.sin(eAng) * rPx * 0.86;
                  ctx.fillStyle = isAmber ? `rgba(251, 191, 36, ${(0.90 * e).toFixed(2)})` : `rgba(192, 132, 252, ${(0.90 * e).toFixed(2)})`;
                  ctx.beginPath();
                  ctx.arc(ex, ey, Math.max(1.8, rPx * 0.15), 0, Math.PI * 2);
                  ctx.fill();

                  // Tiny inner Rb+ ionic core
                  ctx.fillStyle = isAmber ? `rgba(180, 83, 9, ${(0.78 * e).toFixed(2)})` : `rgba(109, 40, 217, ${(0.78 * e).toFixed(2)})`;
                  ctx.beginPath();
                  ctx.arc(p.sx, p.sy, Math.max(2.0, rPx * 0.18), 0, Math.PI * 2);
                  ctx.fill();
                  ctx.restore();
                },
              });
            } else {
              // Ground-state Rb atom: noticeably SMALLER translucent Bohr radius (cool soft cyan-blue)
              items.push({
                z: p.z - 0.10,
                draw: () => {
                  const rPx = Math.max(2.8, 0.036 * p.s);
                  ctx.save();
                  const g = ctx.createRadialGradient(p.sx - rPx * 0.25, p.sy - rPx * 0.25, rPx * 0.08, p.sx, p.sy, rPx);
                  g.addColorStop(0.0, `rgba(224, 242, 254, ${(0.68 * e).toFixed(2)})`);
                  g.addColorStop(0.55, `rgba(56, 189, 248, ${(0.44 * e).toFixed(2)})`);
                  g.addColorStop(1.0, 'rgba(14, 165, 233, 0)');
                  ctx.fillStyle = g;
                  ctx.beginPath();
                  ctx.arc(p.sx, p.sy, rPx, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.strokeStyle = `rgba(14, 165, 233, ${(0.48 * e).toFixed(2)})`;
                  ctx.lineWidth = 0.85;
                  ctx.beginPath();
                  ctx.arc(p.sx, p.sy, rPx * 0.82, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.restore();
                },
              });
            }
          }
        }

        // 6. EMITTED 68.64 GHz MICROWAVE ELECTROMAGNETIC WAVES FROM THE BRASS WAVEGUIDE MOUTH!
        if (e > 0.04) {
          const mMouth = [wx, wy + 0.02, wz - 0.20];
          const dX = -0.10, dY = -0.62, dZ = -0.44;
          const dL = Math.hypot(dX, dY, dZ);
          const dirW = [dX / dL, dY / dL, dZ / dL];
          for (let k = 0; k < 5; k++) {
            const f = (elapsed * 0.62 + k * 0.20) % 1;
            const distW = 0.06 + f * 0.90;
            const spread = 0.14 + f * 0.44;
            const alpha = Math.sin(f * Math.PI) * 0.86 * e;
            const cx = mMouth[0] + dirW[0] * distW;
            const cy = mMouth[1] + dirW[1] * distW;
            const cz = mMouth[2] + dirW[2] * distW;
            const arcSegs = 16;
            const ptsA = [], ptsB = [];
            for (let i = 0; i <= arcSegs; i++) {
              const u = (i / arcSegs) * 2 - 1;
              const bow = (1 - u * u) * 0.10 * (0.4 + f);
              const px = cx + u * spread;
              const py = cy + dirW[1] * bow;
              const pz = cz + dirW[2] * bow;
              ptsA.push([px, py + 0.042, pz]);
              ptsB.push([px, py - 0.042, pz]);
            }
            for (let i = 0; i < arcSegs; i++) {
              addQuad(items, proj, ctx, [ptsA[i], ptsA[i + 1], ptsB[i + 1], ptsB[i]],
                `rgba(20, 184, 166, ${(alpha * 0.40).toFixed(3)})`, null, 0.3, -0.34);
              addLine(items, proj, ctx,
                [(ptsA[i][0] + ptsB[i][0]) * 0.5, (ptsA[i][1] + ptsB[i][1]) * 0.5, (ptsA[i][2] + ptsB[i][2]) * 0.5],
                [(ptsA[i + 1][0] + ptsB[i + 1][0]) * 0.5, (ptsA[i + 1][1] + ptsB[i + 1][1]) * 0.5, (ptsA[i + 1][2] + ptsB[i + 1][2]) * 0.5],
                `rgba(13, 148, 136, ${(alpha * 0.96).toFixed(3)})`, 2.2, -0.38);
            }
          }
          // Oscillating E-field sine carrier thread connecting waveguide mouth into cell
          const nSine = 26;
          let prevS = null;
          for (let i = 0; i <= nSine; i++) {
            const u = i / nSine;
            const distS = 0.04 + u * 0.78;
            const amp = Math.sin(u * Math.PI) * 0.08 * Math.sin(u * 15 - wt * 1.8);
            const pt = [
              mMouth[0] + dirW[0] * distS + amp,
              mMouth[1] + dirW[1] * distS,
              mMouth[2] + dirW[2] * distS,
            ];
            if (prevS) addLine(items, proj, ctx, prevS, pt, `rgba(14, 165, 233, ${(0.68 * e).toFixed(2)})`, 1.7, -0.36);
            prevS = pt;
          }
        }

        // 7. FRONT HALF OF TRANSPARENT GLASS VAPOR CELL + GLASS RIM RINGS + TOP GLASS STEM
        //    Drawn OVER the atoms (zBias = -0.60) with subtle specular sheen so atoms clearly feel INSIDE the glass!
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2;
          const a1 = ((i + 1) / nSeg) * Math.PI * 2;
          const am = (a0 + a1) * 0.5;
          if (Math.sin(am) >= 0) continue; // front half only (z < 0)
          // Specular glass highlight band near upper-front ridge
          const isGlint = Math.cos(am) > 0.45 && Math.cos(am) < 0.85;
          const fill = isGlint ? 'rgba(255, 255, 255, 0.34)' : 'rgba(226, 238, 248, 0.11)';
          addQuad(items, proj, ctx, [
            [xL, yCell + Math.cos(a0) * Rcell, Math.sin(a0) * Rcell],
            [xR, yCell + Math.cos(a0) * Rcell, Math.sin(a0) * Rcell],
            [xR, yCell + Math.cos(a1) * Rcell, Math.sin(a1) * Rcell],
            [xL, yCell + Math.cos(a1) * Rcell, Math.sin(a1) * Rcell],
          ], fill, null, 0.3, -0.58);
        }
        // Crisp borosilicate glass cylinder top/bottom silhouette outlines & circular end-caps
        addLine(items, proj, ctx, [xL, yCell + Rcell, 0], [xR, yCell + Rcell, 0], 'rgba(148, 163, 184, 0.62)', 1.35, -0.62);
        addLine(items, proj, ctx, [xL, yCell - Rcell, 0], [xR, yCell - Rcell, 0], 'rgba(148, 163, 184, 0.55)', 1.35, -0.62);
        for (const xEnd of [xL, xR]) {
          for (let i = 0; i < 24; i++) {
            const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
            addLine(items, proj, ctx,
              [xEnd, yCell + Math.cos(a0) * Rcell, Math.sin(a0) * Rcell],
              [xEnd, yCell + Math.cos(a1) * Rcell, Math.sin(a1) * Rcell],
              'rgba(100, 116, 139, 0.65)', 1.55, -0.64);
          }
        }
        // Iconic small vertical glass pinch-off stem on top of the Rb vapor cell (matching cover!)
        const stemX = -0.10, rStem = 0.055;
        addLine(items, proj, ctx, [stemX - rStem, yCell + Rcell, 0], [stemX - rStem, yCell + Rcell + 0.16, 0], 'rgba(148,163,184,0.70)', 1.2, -0.64);
        addLine(items, proj, ctx, [stemX + rStem, yCell + Rcell, 0], [stemX + rStem, yCell + Rcell + 0.16, 0], 'rgba(148,163,184,0.70)', 1.2, -0.64);
        for (let i = 0; i < 12; i++) {
          const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2;
          addLine(items, proj, ctx,
            [stemX + Math.cos(a0) * rStem, yCell + Rcell + 0.16, Math.sin(a0) * rStem],
            [stemX + Math.cos(a1) * rStem, yCell + Rcell + 0.16, Math.sin(a1) * rStem],
            'rgba(148,163,184,0.72)', 1.1, -0.65);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 9: 可重构折纸机械形变 — NO.140 双铜带折纸螺旋天线
    //   鼠标放上去立刻呈压缩折叠状态，再沿 Kresling 折纸扭转运动学缓慢展开为高增益双螺旋！
    // ════════════════════════════════════════════════════════════════════════
    '140': {
      yaw0: 0.42,
      pitch0: -0.24,
      yawSwing: 0.22,
      swingRate: 0.36,
      dist: 4.55,
      hudColor: 'rgba(194, 65, 12, 0.92)',
      hudText: ({ elapsed }) => {
        const cycle = elapsed % 6.8;
        let deploy = 0.16;
        if (cycle < 1.15) deploy = 0.16;
        else if (cycle < 4.05) {
          const u = (cycle - 1.15) / 2.90;
          deploy = 0.16 + 0.84 * (u * u * (3 - 2 * u));
        } else if (cycle < 5.45) deploy = 1.0;
        else {
          const u = (cycle - 5.45) / 1.35;
          deploy = 1.0 - 0.84 * (u * u * (3 - 2 * u));
        }
        const pct = Math.round(deploy * 100);
        if (deploy < 0.26) return `折纸压折态 · 2.14 GHz 宽波束 · 展开 ${pct}%`;
        if (deploy > 0.92) return `完全展开态 · 860 MHz 轴向模 · 展开 ${pct}%`;
        return `Kresling 缓慢展开中 · 展开 ${pct}%`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        const yGround = -0.92;
        drawShadow(ctx, proj, 0, yGround - 0.08, 0, 1.35, 0.78, 0.07);

        // Square satin aluminum/white ground plane (exact match to cover!)
        const G = 1.56;
        addBox(items, proj, ctx, 0, yGround - 0.03, 0, G, 0.055, G, ALU_LIGHT, 'rgba(148,163,184,0.52)', 1.50);

        // Kresling fold -> slow smooth deploy timeline:
        // Starts FOLDED when hovered (0..1.15s), slowly deploys upward (1.15..4.05s), holds (4.05..5.45s), refolds (5.45..6.8s)
        const cycle = elapsed % 6.8;
        let deploy = 0.16;
        if (cycle < 1.15) {
          deploy = 0.16;
        } else if (cycle < 4.05) {
          const u = (cycle - 1.15) / 2.90;
          deploy = 0.16 + 0.84 * (u * u * (3 - 2 * u));
        } else if (cycle < 5.45) {
          deploy = 1.0;
        } else {
          const u = (cycle - 5.45) / 1.35;
          deploy = 1.0 - 0.84 * (u * u * (3 - 2 * u));
        }

        // True Kresling triangulated origami cylinder (8-sided, 9 pleated tiers)
        const N = 8;
        const nTiers = 9;
        const R = 0.275 + 0.068 * (1 - deploy); // slight radial expansion when compressed!
        const hTier = 0.044 + 0.162 * deploy;   // compresses to 0.40 tall, deploys to 1.85 tall!
        const dPhi = 0.58 - 0.24 * deploy;      // coupled Kresling origami twist!

        const paperRgb = [238, 241, 245];
        const creaseStroke = 'rgba(148, 163, 184, 0.50)';

        const ringPt = (tier, idx, rScale = 1.0) => {
          const a = (idx / N) * Math.PI * 2 + tier * dPhi;
          return [Math.cos(a) * R * rScale, yGround + 0.01 + tier * hTier, Math.sin(a) * R * rScale];
        };

        for (let t = 0; t < nTiers; t++) {
          for (let i = 0; i < N; i++) {
            const p00 = ringPt(t, i);
            const p01 = ringPt(t, i + 1);
            const p10 = ringPt(t + 1, i);
            const p11 = ringPt(t + 1, i + 1);
            // Split each Kresling panel along diagonal into two crisp origami triangles
            addShadedQuad(items, proj, ctx, [p00, p01, p11], paperRgb, creaseStroke, 0.55, 0.15, 0.68, 1.08);
            addShadedQuad(items, proj, ctx, [p00, p11, p10], paperRgb, creaseStroke, 0.55, 0.15, 0.62, 1.04);
          }
        }
        // Dark hollow open top rim of origami paper cylinder
        const topRim = [];
        for (let i = 0; i < N; i++) topRim.push(ringPt(nTiers, i, 0.94));
        addQuad(items, proj, ctx, topRim, 'rgba(148, 163, 184, 0.48)', 'rgba(100,116,139,0.62)', 0.9, 0.22);

        // Two rich orange-copper helical tape strips bonded onto the moving origami cylinder!
        const ribbonW = 0.042 + 0.020 * deploy;
        for (const arm of [0, 1]) {
          const baseOff = arm * Math.PI;
          const totalSub = nTiers * 4;
          for (let s = 0; s < totalSub; s++) {
            const u0 = s / totalSub, u1 = (s + 1) / totalSub;
            const y0 = yGround + 0.02 + u0 * nTiers * hTier;
            const y1 = yGround + 0.02 + u1 * nTiers * hTier;
            const turns = 2.65;
            const a0 = baseOff + u0 * turns * Math.PI * 2 + u0 * nTiers * (dPhi - 0.34);
            const a1 = baseOff + u1 * turns * Math.PI * 2 + u1 * nTiers * (dPhi - 0.34);
            const rTape = R * 1.035;
            const tw = Math.cos(wt * 1.3 - u0 * 9.5 + arm * Math.PI);
            const glow = 0.35 + 0.65 * Math.abs(tw) * e;
            const tapeRgb = [
              Math.round(224 + 26 * glow),
              Math.round(124 + 22 * (1 - glow)),
              Math.round(58 - 18 * glow),
            ];
            const quad = [
              [Math.cos(a0) * rTape, y0 - ribbonW * 0.5, Math.sin(a0) * rTape],
              [Math.cos(a1) * rTape, y1 - ribbonW * 0.5, Math.sin(a1) * rTape],
              [Math.cos(a1) * rTape, y1 + ribbonW * 0.5, Math.sin(a1) * rTape],
              [Math.cos(a0) * rTape, y0 + ribbonW * 0.5, Math.sin(a0) * rTape],
            ];
            addShadedQuad(items, proj, ctx, quad, tapeRgb, 'rgba(154, 52, 18, 0.52)', 0.55, -0.10, 0.72, 1.15);
          }
        }

        // Subtle mode-shifting radiation wavefront rings (broadside at folded 2.14 GHz -> axial upward at deployed 860 MHz!)
        if (e > 0.06) {
          const yTop = yGround + 0.02 + nTiers * hTier;
          for (let k = 0; k < 2; k++) {
            const f = (elapsed * 0.58 + k * 0.5) % 1;
            const alpha = Math.sin(f * Math.PI) * 0.42 * e;
            const rRing = deploy > 0.55
              ? (0.28 + f * 0.46)
              : (0.48 + f * 0.72);
            const yRing = deploy > 0.55
              ? (yTop + 0.08 + f * 0.62)
              : (yGround + 0.18 + nTiers * hTier * 0.55 + f * 0.24);
            const col = deploy > 0.55
              ? `rgba(13, 148, 136, ${alpha.toFixed(3)})`
              : `rgba(234, 88, 12, ${alpha.toFixed(3)})`;
            const segs = 24;
            for (let i = 0; i < segs; i++) {
              const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rRing, yRing, Math.sin(a0) * rRing],
                [Math.cos(a1) * rRing, yRing, Math.sin(a1) * rRing],
                col, 1.5, -0.45, [4, 4]);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 10: 拓扑界面导波与漏波 — NO.141 片上太赫兹拓扑漏波天线
    //   中间拓扑畴壁通道从左端馈入电磁波，边沿中心传输边向斜上方连续漏波辐射！
    // ════════════════════════════════════════════════════════════════════════
    '141': {
      yaw0: 0.34,
      pitch0: -0.68,
      yawSwing: 0.22,
      swingRate: 0.38,
      dist: 4.05,
      hudColor: 'rgba(13, 148, 136, 0.92)',
      hudText: ({ deg }) => `拓扑界面导波 · 边传输边漏波 · 320 GHz · ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.34, 0, 1.72, 1.24, 0.07);

        const yChip = -0.10;
        const W = 1.92, D = 1.50;
        const siChip = [74, 86, 102];
        const siBorder = [62, 74, 90];

        // Rotate chip along lower-left -> upper-right diagonal to match cover_141!
        const rot = 0.18;
        const cr = Math.cos(rot), sr = Math.sin(rot);
        const Rpt = (lx, ly, lz) => [lx * cr - lz * sr, ly, lx * sr + lz * cr];

        // 1. Dark high-resistivity silicon photonic-crystal chip slab (zBias +2.10 cleanly behind lattice & fields!)
        const hx = W * 0.5, hz = D * 0.5, th = 0.085;
        const cTop = [Rpt(-hx, yChip, -hz), Rpt(hx, yChip, -hz), Rpt(hx, yChip, hz), Rpt(-hx, yChip, hz)];
        const cBot = [Rpt(-hx, yChip - th, -hz), Rpt(hx, yChip - th, -hz), Rpt(hx, yChip - th, hz), Rpt(-hx, yChip - th, hz)];
        addShadedQuad(items, proj, ctx, cTop, siChip, 'rgba(30,41,59,0.58)', 0.95, 2.05, 0.72, 1.06);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          addShadedQuad(items, proj, ctx, [cBot[i], cBot[j], cTop[j], cTop[i]], siBorder, 'rgba(15,23,42,0.52)', 0.75, 2.15, 0.48, 0.92);
        }

        // Left & right tapered silicon coupling feed/exit needles (exact cover landmark!)
        for (const side of [-1, 1]) {
          const xBase = side * hx, xTip = side * (hx + 0.64);
          const wN = 0.036;
          addShadedQuad(items, proj, ctx, [
            Rpt(xBase, yChip + 0.002, -wN), Rpt(xTip, yChip + 0.002, 0),
            Rpt(xBase, yChip + 0.002, wN),
          ], [84, 98, 116], 'rgba(30,41,59,0.65)', 0.8, 1.65, 0.78, 1.10);
        }

        // 2. Valley Photonic-Crystal Lattice: crisp etched dark triangular air holes (▲ upper domain, ▼ lower domain)
        const nCol = 17, nRowHalf = 4;
        const dx = (W - 0.14) / (nCol - 1);
        const dz = 0.118;
        const triR = 0.038;
        for (const dom of [-1, 1]) {
          for (let r = 0; r < nRowHalf; r++) {
            const lz = dom * (0.095 + r * dz);
            const stagger = (r % 2) * dx * 0.5;
            for (let c = 0; c < nCol; c++) {
              const lx = -hx + 0.08 + c * dx + (c < nCol - 1 ? stagger : 0);
              if (lx > hx - 0.06 || lx < -hx + 0.05) continue;
              // Inverted triangles across z = 0 create the Valley Photonic Crystal topological domain wall!
              const sgn = dom;
              const p1 = Rpt(lx, yChip + 0.004, lz + sgn * triR);
              const p2 = Rpt(lx - triR * 0.88, yChip + 0.004, lz - sgn * triR * 0.68);
              const p3 = Rpt(lx + triR * 0.88, yChip + 0.004, lz - sgn * triR * 0.68);
              addQuad(items, proj, ctx, [p1, p2, p3], 'rgba(22, 28, 38, 0.90)', null, 0.3, 1.35);
            }
          }
        }

        // Subtle glowing guide line along the central topological domain-wall interface (z = 0)
        addLine(items, proj, ctx, Rpt(-hx - 0.56, yChip + 0.01, 0), Rpt(hx + 0.15, yChip + 0.01, 0),
          `rgba(45, 212, 191, ${(0.22 + 0.34 * e).toFixed(2)})`, 1.8, -0.10);

        // 3. CENTRAL GUIDED TOPOLOGICAL WAVE FIELD (left -> right along z = 0, decaying as energy leaks!)
        if (e > 0.03) {
          const nNodes = 30;
          const kGuide = 11.2;
          const phaseRate = wt * 1.55;
          for (let i = 0; i < nNodes; i++) {
            const u = i / (nNodes - 1);
            const lx = -hx - 0.34 + u * (W + 0.28);
            const decay = u < 0.14 ? (u / 0.14) : Math.exp(-1.05 * (u - 0.14));
            const val = Math.sin(kGuide * (lx + hx) - phaseRate);
            const mag = Math.abs(val) * decay;
            if (mag < 0.05) continue;
            const isPos = val >= 0;
            const rCore = (0.058 + 0.078 * mag) * e;
            const pt = proj(...Rpt(lx, yChip + 0.03, 0));
            items.push({
              z: pt.z - 0.48,
              draw: () => {
                const rPx = Math.max(3.5, rCore * pt.s);
                ctx.save();
                const g = ctx.createRadialGradient(pt.sx, pt.sy, rPx * 0.08, pt.sx, pt.sy, rPx * 1.55);
                if (isPos) {
                  g.addColorStop(0.0, `rgba(224, 242, 254, ${(0.96 * mag * e).toFixed(2)})`);
                  g.addColorStop(0.45, `rgba(6, 182, 212, ${(0.82 * mag * e).toFixed(2)})`);
                  g.addColorStop(1.0, 'rgba(6, 182, 212, 0)');
                } else {
                  g.addColorStop(0.0, `rgba(254, 243, 199, ${(0.96 * mag * e).toFixed(2)})`);
                  g.addColorStop(0.45, `rgba(245, 158, 11, ${(0.82 * mag * e).toFixed(2)})`);
                  g.addColorStop(1.0, 'rgba(245, 158, 11, 0)');
                }
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(pt.sx, pt.sy, rPx * 1.55, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              },
            });
          }

          // 4. CONTINUOUS PHASE-LOCKED LEAKY-WAVE RADIATION PEELING DIAGONALLY UPWARD OFF THE INTERFACE!
          const thetaL = 0.60;
          const dirLx = Math.sin(thetaL), dirLy = Math.cos(thetaL);
          const lamG = (2 * Math.PI) / kGuide;
          const xPhaseOff = ((phaseRate / kGuide) % lamG + lamG) % lamG;

          for (let m = -1; m <= 5; m++) {
            const xCrest = -hx + 0.04 + xPhaseOff + m * lamG;
            if (xCrest < -hx - 0.05 || xCrest > hx - 0.04) continue;
            const uPos = (xCrest + hx) / W;
            const srcDecay = Math.exp(-0.92 * Math.max(0, uPos));

            for (let step = 0; step < 3; step++) {
              const hProg = ((elapsed * 0.72 + step / 3 + uPos * 0.4) % 1);
              const rise = 0.06 + hProg * 1.08;
              const wx0 = xCrest + dirLx * rise;
              const wy0 = yChip + 0.04 + dirLy * rise;
              const wAlpha = Math.sin(hProg * Math.PI) * srcDecay * 0.85 * e;
              if (wAlpha < 0.04) continue;

              const spanZ = 0.18 + hProg * 0.48;
              const segs = 12;
              const ribbonUp = [], ribbonDn = [];
              for (let s = 0; s <= segs; s++) {
                const v = (s / segs) * 2 - 1;
                const arch = (1 - v * v) * 0.10 * (0.4 + hProg);
                const px = wx0 + dirLx * arch;
                const py = wy0 + dirLy * arch;
                const pz = v * spanZ;
                ribbonUp.push(Rpt(px + 0.042 * dirLx, py + 0.042 * dirLy, pz));
                ribbonDn.push(Rpt(px - 0.042 * dirLx, py - 0.042 * dirLy, pz));
              }
              for (let s = 0; s < segs; s++) {
                addQuad(items, proj, ctx, [ribbonUp[s], ribbonUp[s + 1], ribbonDn[s + 1], ribbonDn[s]],
                  `rgba(20, 184, 166, ${(wAlpha * 0.46).toFixed(3)})`, null, 0.3, -0.78);
                addLine(items, proj, ctx,
                  [(ribbonUp[s][0] + ribbonDn[s][0]) * 0.5, (ribbonUp[s][1] + ribbonDn[s][1]) * 0.5, (ribbonUp[s][2] + ribbonDn[s][2]) * 0.5],
                  [(ribbonUp[s + 1][0] + ribbonDn[s + 1][0]) * 0.5, (ribbonUp[s + 1][1] + ribbonDn[s + 1][1]) * 0.5, (ribbonUp[s + 1][2] + ribbonDn[s + 1][2]) * 0.5],
                  `rgba(6, 182, 212, ${(wAlpha * 0.98).toFixed(3)})`, 2.25, -0.86);
              }
            }
          }

          // Clean angled leaky-wave beam propagation ray arrows rising off the central channel
          for (const xRay of [-0.52, -0.04, 0.44]) {
            const uR = (xRay + hx) / W;
            const lenR = (1.14 - 0.32 * uR) * (0.4 + 0.6 * e);
            addArrow3D(items, proj, ctx,
              Rpt(xRay, yChip + 0.05, 0),
              Rpt(xRay + dirLx * lenR, yChip + 0.05 + dirLy * lenR, 0),
              `rgba(13, 148, 136, ${(0.84 * Math.exp(-0.55 * uR) * e).toFixed(2)})`, 2.0, 6.6, -0.96);
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 11: 多频段分层测向阵 — NO.172 多频段分层全向测向天线阵（华日/R&S 构型）
    //   底层：有源 PCB 印刷振子+LNA 匹配盒；中下层：径向 Vivaldi 渐变槽 PCB 阵；
    //   中上层：双脊宽带金属喇叭阵；顶层：毫米波微型金字塔喇叭冠环
    // ════════════════════════════════════════════════════════════════════════
    '172': {
      yaw0: 0.06,
      pitch0: -0.15,
      yawSwing: 0.22,
      swingRate: 0.34,
      dist: 5.05,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed }) => {
        const tiers = [
          '底层 · 有源 PCB 印刷振子+LNA (20–300 MHz)',
          '中下层 · 径向 Vivaldi 渐变槽阵 (0.3–3 GHz)',
          '中上层 · 双脊宽带金属喇叭阵 (3–18 GHz)',
          '顶层 · 毫米波微型喇叭冠环 (18–40 GHz)',
        ];
        const idx = Math.floor((elapsed * 0.42) % 4);
        const az = Math.round(((elapsed * 52) % 360 + 360) % 360);
        return `${tiers[idx]} · AoA ${az}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -1.28, 0, 1.05, 0.85, 0.09);

        const activeTier = Math.floor((elapsed * 0.42) % 4);
        const yBase = -1.24;

        const addRingY = (yc, h, r, nt, rgb, stroke, zBias) => {
          const top = [], bot = [];
          for (let i = 0; i < nt; i++) {
            const a = (i / nt) * Math.PI * 2;
            top.push([Math.cos(a) * r, yc + h, Math.sin(a) * r]);
            bot.push([Math.cos(a) * r, yc, Math.sin(a) * r]);
          }
          for (let i = 0; i < nt; i++) {
            const j = (i + 1) % nt;
            addShadedQuad(items, proj, ctx, [bot[i], bot[j], top[j], top[i]], rgb, stroke, 0.5, zBias, 0.52, 1.15);
          }
          addShadedQuad(items, proj, ctx, top, rgb, stroke, 0.65, zBias - 0.02, 0.68, 1.14);
        };

        // 1. Machined silver aluminum bolted flange base + bottom green RF distribution disc
        addRingY(yBase, 0.11, 0.46, 18, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.45);
        addRingY(yBase + 0.11, 0.12, 0.25, 16, ALU, 'rgba(71,85,105,0.45)', 0.40);
        addRingY(yBase + 0.22, 0.035, 0.68, 20, PCB_DARK, 'rgba(15,23,42,0.45)', 0.30);

        // 2. Central matte-black RF switch column
        addRingY(yBase + 0.22, 2.08, 0.095, 12, BLACK_ANO, 'rgba(15,23,42,0.58)', 0.18);

        // 3. Cutaway white fiberglass radome shell (back 220° arc, leaving clean front cutaway)
        const rRadome = 0.82;
        const yBotRad = yBase + 0.06;
        const yTopRad = yBase + 2.04;
        const nSeg = 18;
        const aStart = -Math.PI * 0.10;
        const aEnd = Math.PI * 1.10;
        const radWhite = [238, 241, 245];
        const radInner = [214, 218, 224];
        for (let i = 0; i < nSeg; i++) {
          const a0 = aStart + (i / nSeg) * (aEnd - aStart);
          const a1 = aStart + ((i + 1) / nSeg) * (aEnd - aStart);
          const p0b = [Math.cos(a0) * rRadome, yBotRad, Math.sin(a0) * rRadome];
          const p1b = [Math.cos(a1) * rRadome, yBotRad, Math.sin(a1) * rRadome];
          const p1t = [Math.cos(a1) * rRadome, yTopRad, Math.sin(a1) * rRadome];
          const p0t = [Math.cos(a0) * rRadome, yTopRad, Math.sin(a0) * rRadome];
          addShadedQuad(items, proj, ctx, [p0b, p1b, p1t, p0t], radInner, 'rgba(148,163,184,0.28)', 0.45, 0.95, 0.65, 1.02);
          const rMid = rRadome * 0.70;
          const yDome1 = yTopRad + 0.20;
          const yDome2 = yTopRad + 0.30;
          addShadedQuad(items, proj, ctx, [
            p0t, p1t,
            [Math.cos(a1) * rMid, yDome1, Math.sin(a1) * rMid],
            [Math.cos(a0) * rMid, yDome1, Math.sin(a0) * rMid],
          ], radWhite, 'rgba(148,163,184,0.24)', 0.4, 0.85, 0.72, 1.06);
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * rMid, yDome1, Math.sin(a0) * rMid],
            [Math.cos(a1) * rMid, yDome1, Math.sin(a1) * rMid],
            [0, yDome2, 0],
            [0, yDome2, 0],
          ], radWhite, null, 0.3, 0.80, 0.76, 1.06);
        }
        for (const aEdge of [aStart, aEnd]) {
          addLine(items, proj, ctx,
            [Math.cos(aEdge) * rRadome, yBotRad, Math.sin(aEdge) * rRadome],
            [Math.cos(aEdge) * rRadome, yTopRad, Math.sin(aEdge) * rRadome],
            'rgba(100,116,139,0.72)', 2.4, 0.25);
        }

        // 4. TIER 1 (Bottom): HF/VHF 8 vertical green active PCB printed dipole boards + shielded LNA/matching blocks
        const yT1 = yBase + 0.26;
        const rT1 = 0.56;
        const hiT1 = activeTier === 0 && e > 0.08;
        const pcbGreen = [34, 128, 76];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.24;
          const ca = Math.cos(a), sa = Math.sin(a);
          const tx = -sa, tz = ca; // tangential board width
          const bw = 0.13, bh = 0.52;
          const cx = ca * rT1, cz = sa * rT1;
          // Green FR4 active printed dipole board
          addShadedQuad(items, proj, ctx, [
            [cx - tx * bw, yT1, cz - tz * bw],
            [cx + tx * bw, yT1, cz + tz * bw],
            [cx + tx * bw, yT1 + bh, cz + tz * bw],
            [cx - tx * bw, yT1 + bh, cz - tz * bw],
          ], hiT1 ? [20, 178, 166] : pcbGreen, 'rgba(15,62,38,0.68)', 0.8, -0.02, 0.65, 1.15);
          // Gold etched dipole top pad + silver shielded LNA matching can at center
          addBox(items, proj, ctx, cx, yT1 + bh * 0.48, cz, 0.08, 0.09, 0.08, ALU_LIGHT, 'rgba(71,85,105,0.6)', -0.08);
          addLine(items, proj, ctx, [cx * 0.85, yT1 + 0.22, cz * 0.85], [ca * 0.11, yT1 + 0.12, sa * 0.11],
            'rgba(196, 134, 84, 0.90)', 1.5, 0.02);
        }

        // 5. TIER 2 (Lower-Middle): UHF/S 9 radially oriented vertical Vivaldi tapered-slot PCB antennas!
        const yT2 = yBase + 1.08;
        const hiT2 = activeTier === 1 && e > 0.08;
        const rogersIvory = [232, 224, 198];
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + 0.1;
          const ca = Math.cos(a), sa = Math.sin(a);
          const rIn = 0.16, rOut = 0.68, hIn = 0.14, hOut = 0.22;
          // Vertical radial Vivaldi PCB blade (in r-y plane!)
          addShadedQuad(items, proj, ctx, [
            [ca * rIn, yT2 - hIn, sa * rIn],
            [ca * rOut, yT2 - hOut, sa * rOut],
            [ca * rOut, yT2 + hOut, sa * rOut],
            [ca * rIn, yT2 + hIn, sa * rIn],
          ], rogersIvory, 'rgba(120,82,22,0.58)', 0.75, -0.05, 0.70, 1.12);
          // Upper & lower exponential copper Vivaldi flare wings etched onto each blade
          addShadedQuad(items, proj, ctx, [
            [ca * (rIn + 0.03), yT2 + 0.02, sa * (rIn + 0.03)],
            [ca * (rOut - 0.02), yT2 + hOut * 0.82, sa * (rOut - 0.02)],
            [ca * (rOut - 0.02), yT2 + 0.08, sa * (rOut - 0.02)],
            [ca * (rIn + 0.03), yT2 + 0.01, sa * (rIn + 0.03)],
          ], hiT2 ? [14, 165, 233] : COPPER_PLATE, 'rgba(120,53,15,0.5)', 0.5, -0.08, 0.72, 1.16);
          addShadedQuad(items, proj, ctx, [
            [ca * (rIn + 0.03), yT2 - 0.01, sa * (rIn + 0.03)],
            [ca * (rOut - 0.02), yT2 - 0.08, sa * (rOut - 0.02)],
            [ca * (rOut - 0.02), yT2 - hOut * 0.82, sa * (rOut - 0.02)],
            [ca * (rIn + 0.03), yT2 - 0.02, sa * (rIn + 0.03)],
          ], hiT2 ? [14, 165, 233] : COPPER_PLATE, 'rgba(120,53,15,0.5)', 0.5, -0.08, 0.72, 1.16);
        }

        // 6. TIER 3 (Upper-Middle): SHF 12-element machined gold double-ridged wideband horns pointing radially outward
        const yT3 = yBase + 1.58;
        const hiT3 = activeTier === 2 && e > 0.08;
        addRingY(yT3 - 0.04, 0.08, 0.28, 16, BLACK_ANO, 'rgba(15,23,42,0.5)', 0.04);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const x = ca * 0.44, z = sa * 0.44;
          addBox(items, proj, ctx, x, yT3, z, 0.14, 0.12, 0.14,
            hiT3 ? [34, 211, 238] : BRASS_RAW, 'rgba(113,63,18,0.68)', -0.10);
        }

        // 7. TIER 4 (Top): Millimeter-wave compact crown ring of 14 gold pyramidal mini-horns
        const yT4 = yBase + 1.96;
        const hiT4 = activeTier === 3 && e > 0.08;
        addRingY(yT4 - 0.035, 0.03, 0.42, 18, PCB_DARK, 'rgba(15,23,42,0.35)', 0.04);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + 0.12;
          const x = Math.cos(a) * 0.34, z = Math.sin(a) * 0.34;
          addBox(items, proj, ctx, x, yT4 + 0.03, z, 0.075, 0.09, 0.075,
            hiT4 ? [251, 191, 36] : GOLD_PATCH, 'rgba(113,63,18,0.68)', -0.12);
        }

        // 8. Animated 360° AoA direction-finding wave pulse + azimuth lock arrow on active tier
        if (e > 0.04) {
          const tierYs = [yT1 + 0.28, yT2, yT3, yT4 + 0.03];
          const tierRs = [0.76, 0.78, 0.62, 0.48];
          const yAct = tierYs[activeTier];
          const rAct = tierRs[activeTier];
          const azRad = (elapsed * 0.92) % (Math.PI * 2);

          const nC = 28;
          for (let i = 0; i < nC; i++) {
            const a0 = (i / nC) * Math.PI * 2, a1 = ((i + 1) / nC) * Math.PI * 2;
            addLine(items, proj, ctx,
              [Math.cos(a0) * (rAct + 0.12), yAct, Math.sin(a0) * (rAct + 0.12)],
              [Math.cos(a1) * (rAct + 0.12), yAct, Math.sin(a1) * (rAct + 0.12)],
              `rgba(13, 148, 136, ${(0.56 * e).toFixed(2)})`, 1.7, -0.35, [4, 4]);
          }
          const rOuter = rAct + 0.64;
          const rInner = rAct + 0.06;
          addArrow3D(items, proj, ctx,
            [Math.cos(azRad) * rOuter, yAct, Math.sin(azRad) * rOuter],
            [Math.cos(azRad) * rInner, yAct, Math.sin(azRad) * rInner],
            `rgba(14, 165, 233, ${(0.95 * e).toFixed(2)})`, 2.6, 7.5, -0.55);

          const px = -Math.sin(azRad), pz = Math.cos(azRad);
          for (let k = 0; k < 3; k++) {
            const u = ((elapsed * 0.9 + k / 3) % 1);
            const rW = rOuter - u * (rOuter - rInner);
            const alpha = Math.sin(u * Math.PI) * 0.88 * e;
            const hw = 0.24;
            addLine(items, proj, ctx,
              [Math.cos(azRad) * rW - px * hw, yAct, Math.sin(azRad) * rW - pz * hw],
              [Math.cos(azRad) * rW + px * hw, yAct, Math.sin(azRad) * rW + pz * hw],
              `rgba(6, 182, 212, ${alpha.toFixed(2)})`, 2.1, -0.50);
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 12: 压电声学机械谐振 — NO.173 铌酸锂高 Q 压电谐振超长波天线
    //   Nature Communications (2019) SLAC 单晶 LiNbO3 乳白陶瓷质感棒 + 均压环 + 中心节点夹具
    // ════════════════════════════════════════════════════════════════════════
    '173': {
      yaw0: 0.46,
      pitch0: -0.38,
      yawSwing: 0.22,
      swingRate: 0.36,
      dist: 4.15,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `LiNbO₃ 纵波谐振 · 35.5 kHz · Q > 10⁵ · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.52, 0, 1.54, 1.04, 0.08);

        // 1. CNC brushed-aluminum lab baseplate (exact bottom-left -> top-right cover framing)
        const yBase = -0.40;
        addBox(items, proj, ctx, 0, yBase, 0.0, 2.28, 0.16, 1.38, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.55);

        // 2. Central dark-anodized + white PTFE acoustic nodal clamp pedestal (STATIONARY node!)
        const yAxis = 0.18;
        addBox(items, proj, ctx, 0, yBase + 0.24, 0.0, 0.34, 0.38, 0.54, BLACK_ANO, 'rgba(15,23,42,0.58)', 0.22);
        addBox(items, proj, ctx, 0, yBase + 0.24, 0.0, 0.12, 0.40, 0.56, [238, 240, 244], 'rgba(100,116,139,0.42)', 0.20);
        addCylX(items, proj, ctx, -0.14, 0.14, yAxis, 0.0, 0.275, 18, BLACK_ANO, 'rgba(15,23,42,0.52)', 0.12, true);
        addCylX(items, proj, ctx, -0.055, 0.055, yAxis, 0.0, 0.288, 18, [242, 244, 248], 'rgba(148,163,184,0.48)', 0.10, false);

        // 3. Longitudinal piezoelectric acoustic breathing displacement
        const strain = Math.sin(wt * 1.65) * 0.12 * e;
        const halfLen = 0.96 + strain;
        const rRod = 0.17 - strain * 0.10;

        // SOLID OPAQUE satin-white / milky-ivory lapped LiNbO3 ceramic-like crystal rod (NOT clear glass!)
        const ceramicWhite = [240, 238, 232];
        addCylX(items, proj, ctx, -halfLen, halfLen, yAxis, 0.0, rRod, 20,
          ceramicWhite, 'rgba(148, 163, 184, 0.42)', 0.02, false);

        // 4. Sputtered metallic sleeves + polished torus high-voltage corona grading rings at both rod tips!
        const pol = Math.sin(wt * 1.65);
        const leftHot = pol >= 0;
        const cPos = [239, 68, 68], cNeg = [14, 165, 233];
        const mixC = (base, target, t) => [
          Math.round(base[0] + (target[0] - base[0]) * t),
          Math.round(base[1] + (target[1] - base[1]) * t),
          Math.round(base[2] + (target[2] - base[2]) * t),
        ];
        const glowAmt = Math.abs(pol) * 0.52 * e;
        const leftRgb = mixC([202, 194, 176], leftHot ? cPos : cNeg, glowAmt);
        const rightRgb = mixC([202, 194, 176], leftHot ? cNeg : cPos, glowAmt);

        // Metallic endcap sleeves
        addCylX(items, proj, ctx, -halfLen - 0.09, -halfLen + 0.02, yAxis, 0.0, rRod + 0.012, 18, leftRgb, 'rgba(71,85,105,0.55)', -0.05, true);
        addCylX(items, proj, ctx, halfLen - 0.02, halfLen + 0.09, yAxis, 0.0, rRod + 0.012, 18, rightRgb, 'rgba(71,85,105,0.55)', -0.05, true);

        // High-voltage metallic corona grading rings (torus rings capping each end just like cover v2 & SLAC paper!)
        const drawCoronaRing = (xPos, rgb) => {
          const rRing = rRod + 0.075;
          for (let i = 0; i < 18; i++) {
            const a0 = (i / 18) * Math.PI * 2;
            const a1 = ((i + 1) / 18) * Math.PI * 2;
            addLine(items, proj, ctx,
              [xPos, yAxis + Math.cos(a0) * rRing, Math.sin(a0) * rRing],
              [xPos, yAxis + Math.cos(a1) * rRing, Math.sin(a1) * rRing],
              `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`, 6.5, -0.09);
          }
        };
        drawCoronaRing(-halfLen - 0.10, mixC(ALU_LIGHT, leftHot ? cPos : cNeg, glowAmt));
        drawCoronaRing(halfLen + 0.10, mixC(ALU_LIGHT, leftHot ? cNeg : cPos, glowAmt));

        // 5. FRONT-LEFT (-z is front!) compact DAM RF drive PCB + gold SMA connector + copper toroid
        const zFront = -0.44;
        addBox(items, proj, ctx, -0.66, yBase + 0.10, zFront, 0.62, 0.05, 0.42, [218, 222, 228], 'rgba(71,85,105,0.55)', -0.05);
        addBox(items, proj, ctx, -1.00, yBase + 0.12, zFront, 0.15, 0.11, 0.15, BRASS_RAW, 'rgba(113,63,18,0.68)', -0.08);
        addCylX(items, proj, ctx, -1.26, -1.06, yBase + 0.12, zFront, 0.068, 14, BRASS_RAW, 'rgba(113,63,18,0.68)', -0.10, true);
        const tx = -0.64, tz = zFront, tr = 0.115;
        for (let i = 0; i < 16; i++) {
          const a0 = (i / 16) * Math.PI * 2, a1 = ((i + 1) / 16) * Math.PI * 2;
          addLine(items, proj, ctx,
            [tx + Math.cos(a0) * tr, yBase + 0.15, tz + Math.sin(a0) * tr],
            [tx + Math.cos(a1) * tr, yBase + 0.15, tz + Math.sin(a1) * tr],
            'rgba(176, 88, 40, 0.96)', 4.5, -0.09);
        }
        // Fine silver-copper leads routing from DAM board to central nodal drive electrodes
        addLine(items, proj, ctx, [-0.40, yBase + 0.14, zFront + 0.06], [-0.05, yAxis - 0.14, -0.14], 'rgba(148,163,184,0.95)', 1.7, -0.10);
        addLine(items, proj, ctx, [-0.38, yBase + 0.14, zFront - 0.04], [0.04, yAxis - 0.14, -0.14], 'rgba(148,163,184,0.95)', 1.7, -0.10);

        // 6. Animated longitudinal acoustic strain wave arrows + expanding VLF electric-dipole field rings!
        if (e > 0.04) {
          const dir = pol >= 0 ? 1 : -1;
          const aLen = (0.20 + 0.14 * Math.abs(pol)) * e;
          addArrow3D(items, proj, ctx,
            [-halfLen - 0.22, yAxis + 0.02, 0], [-halfLen - 0.22 - dir * aLen, yAxis + 0.02, 0],
            `rgba(13, 148, 136, ${(0.90 * e).toFixed(2)})`, 2.2, 6.2, -0.35);
          addArrow3D(items, proj, ctx,
            [halfLen + 0.22, yAxis + 0.02, 0], [halfLen + 0.22 + dir * aLen, yAxis + 0.02, 0],
            `rgba(13, 148, 136, ${(0.90 * e).toFixed(2)})`, 2.2, 6.2, -0.35);

          for (let k = 0; k < 3; k++) {
            const u = ((elapsed * 0.58 + k / 3) % 1);
            const rx = 0.44 + u * 0.94;
            const ry = 0.34 + u * 0.76;
            const alpha = Math.sin(u * Math.PI) * 0.72 * e;
            const segs = 22;
            for (let s = 0; s < segs; s++) {
              const th0 = -Math.PI * 0.38 + (s / segs) * Math.PI * 0.76;
              const th1 = -Math.PI * 0.38 + ((s + 1) / segs) * Math.PI * 0.76;
              addLine(items, proj, ctx,
                [Math.sin(th0) * rx, yAxis + Math.cos(th0) * ry, 0],
                [Math.sin(th1) * rx, yAxis + Math.cos(th1) * ry, 0],
                `rgba(6, 182, 212, ${alpha.toFixed(2)})`, 1.8, -0.45, [5, 4]);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 13: 长短基线非均匀干涉仪测向 — NO.174 非均匀长短基线微带贴片测向阵
    //   5 元非均匀微带贴片 [0.48, 0.96, 1.44, 1.92] λ：短基线无模糊锁扇区，长基线 10x 提精度！
    // ════════════════════════════════════════════════════════════════════════
    '174': {
      yaw0: 0.42,
      pitch0: -0.56,
      yawSwing: 0.20,
      swingRate: 0.36,
      dist: 4.35,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed }) => {
        const thetaDeg = Math.round(Math.sin(elapsed * 0.72) * 32);
        const sgn = thetaDeg >= 0 ? '+' : '';
        return `长短基线干涉测向 · d₁=0.48λ / d₄=4.80λ · θ = ${sgn}${thetaDeg}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.34, 0, 1.86, 1.05, 0.08);

        const yPcb = -0.10;
        const W = 2.86, D = 1.04, th = 0.08;
        const hx = W * 0.5, hz = D * 0.5;
        const rogersCream = [236, 232, 214];
        const rogersEdge = [196, 186, 162];

        // 1. Cream-ivory Rogers microwave laminate PCB + copper perimeter ground rim (matches photo!)
        const topQ = [[-hx, yPcb, -hz], [hx, yPcb, -hz], [hx, yPcb, hz], [-hx, yPcb, hz]];
        const botQ = [[-hx, yPcb - th, -hz], [hx, yPcb - th, -hz], [hx, yPcb - th, hz], [-hx, yPcb - th, hz]];
        addShadedQuad(items, proj, ctx, topQ, COPPER_PLATE, 'rgba(138,76,34,0.68)', 1.2, 1.48, 0.76, 1.08);
        const inset = 0.085;
        const innerQ = [
          [-hx + inset, yPcb + 0.003, -hz + inset],
          [hx - inset, yPcb + 0.003, -hz + inset],
          [hx - inset, yPcb + 0.003, hz - inset],
          [-hx + inset, yPcb + 0.003, hz - inset],
        ];
        addShadedQuad(items, proj, ctx, innerQ, rogersCream, 'rgba(180,110,64,0.45)', 0.7, 1.40, 0.86, 1.04);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          addShadedQuad(items, proj, ctx, [botQ[i], botQ[j], topQ[j], topQ[i]], rogersEdge, 'rgba(100,116,139,0.45)', 0.65, 1.55, 0.55, 0.95);
        }

        // 2. Five identical square brushed-copper inset-fed microstrip patches with CLEAR NON-UNIFORM spacing (ZERO overlap!)
        // Exact visual match to cover photo: narrowest gap between patch 1 & 2, widening progressively toward patch 5
        const xs = [-1.10, -0.74, -0.22, 0.40, 1.12];
        const normX = [0, 0.48, 1.44, 2.88, 4.80];
        const pw = 0.27, pd = 0.27;
        const zPatch = 0.06;
        const theta0 = Math.sin(elapsed * 0.72) * 0.56; // animated AoA angle in radians

        for (let k = 0; k < xs.length; k++) {
          const px = xs[k];
          // Progressive phase shift across the 5 non-uniform elements for incoming angle theta0!
          const phi = 2 * Math.PI * normX[k] * Math.sin(theta0) - wt * 1.45;
          const phaseNorm = 0.5 + 0.5 * Math.cos(phi);
          const patchRgb = e > 0.05 ? [
            Math.round(COPPER_PLATE[0] * (1 - 0.42 * e) + (40 + 205 * phaseNorm) * 0.42 * e),
            Math.round(COPPER_PLATE[1] * (1 - 0.42 * e) + (175 - 35 * phaseNorm) * 0.42 * e),
            Math.round(COPPER_PLATE[2] * (1 - 0.42 * e) + (220 - 155 * phaseNorm) * 0.42 * e),
          ] : COPPER_PLATE;

          // Square copper microstrip patch
          addShadedQuad(items, proj, ctx, [
            [px - pw * 0.5, yPcb + 0.007, zPatch - pd * 0.5],
            [px + pw * 0.5, yPcb + 0.007, zPatch - pd * 0.5],
            [px + pw * 0.5, yPcb + 0.007, zPatch + pd * 0.5],
            [px - pw * 0.5, yPcb + 0.007, zPatch + pd * 0.5],
          ], patchRgb, 'rgba(124,62,24,0.68)', 0.9, 0.92, 0.78, 1.12);

          // 50-ohm inset microstrip feed trace extending to FRONT edge (-z is front!) + gold SMA connector!
          addLine(items, proj, ctx, [px, yPcb + 0.009, zPatch - pd * 0.32], [px, yPcb + 0.009, -hz - 0.02],
            'rgba(184, 112, 64, 0.96)', 2.4, 0.75);
          addBox(items, proj, ctx, px, yPcb - 0.01, -hz - 0.08, 0.12, 0.10, 0.15,
            BRASS_RAW, 'rgba(113,63,18,0.70)', 0.55);
          addBox(items, proj, ctx, px, yPcb - 0.01, -hz - 0.21, 0.075, 0.075, 0.12,
            GOLD_PATCH, 'rgba(113,63,18,0.70)', 0.48);
        }

        // 3. Visual baseline callout brackets (short unambiguous baseline d1 vs long precision baseline d4!) + synthesized sharp DF beam!
        if (e > 0.04) {
          const yBr = yPcb + 0.025;
          // Short baseline bracket (patch 1 <-> patch 2, amber/gold) cleanly behind patches
          const zShort = hz - 0.10;
          addLine(items, proj, ctx, [xs[0], yBr, zShort], [xs[1], yBr, zShort],
            `rgba(245, 158, 11, ${(0.96 * e).toFixed(2)})`, 2.8, -0.15);
          addLine(items, proj, ctx, [xs[0], yBr, zShort - 0.05], [xs[0], yBr, zShort + 0.05],
            `rgba(245, 158, 11, ${(0.96 * e).toFixed(2)})`, 2.2, -0.15);
          addLine(items, proj, ctx, [xs[1], yBr, zShort - 0.05], [xs[1], yBr, zShort + 0.05],
            `rgba(245, 158, 11, ${(0.96 * e).toFixed(2)})`, 2.2, -0.15);

          // Long baseline bracket (patch 1 <-> patch 5, teal) cleanly along rear edge
          const zLong = hz + 0.13;
          addLine(items, proj, ctx, [xs[0], yBr, zLong], [xs[4], yBr, zLong],
            `rgba(13, 148, 136, ${(0.94 * e).toFixed(2)})`, 2.3, -0.18, [5, 3]);
          addLine(items, proj, ctx, [xs[0], yBr, zLong - 0.06], [xs[0], yBr, zLong + 0.06],
            `rgba(13, 148, 136, ${(0.94 * e).toFixed(2)})`, 2.1, -0.18);
          addLine(items, proj, ctx, [xs[4], yBr, zLong - 0.06], [xs[4], yBr, zLong + 0.06],
            `rgba(13, 148, 136, ${(0.94 * e).toFixed(2)})`, 2.1, -0.18);

          // Synthesized sharp AoA interferometer mainlobe beam steering cleanly with theta0 (rounded apex!)
          const bx = Math.sin(theta0), by = Math.cos(theta0);
          addBeamLobe(items, proj, ctx,
            [0, yPcb + 0.04, zPatch],
            [bx, by, 0],
            1.42 * (0.35 + 0.65 * e),
            0.25 * (0.35 + 0.65 * e),
            `rgba(14, 165, 233, ${(0.24 * e).toFixed(2)})`,
            `rgba(13, 148, 136, ${(0.58 * e).toFixed(2)})`,
            -0.42, 4.6);

          // Crisp AoA direction arrow along synthesized mainlobe axis
          addArrow3D(items, proj, ctx,
            [0, yPcb + 0.04, zPatch],
            [bx * 1.54 * e, yPcb + 0.04 + by * 1.54 * e, zPatch],
            `rgba(13, 148, 136, ${(0.95 * e).toFixed(2)})`, 2.4, 7.2, -0.60);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 14: 液态金属流体天线 — NO.175 微流道液态金属流体天线 (FAS)
    //   透明 PDMS 微流道内 EGaIn 液态金属柱在压电微泵驱动下连续移位，主动追踪空间衰落波峰！
    // ════════════════════════════════════════════════════════════════════════
    '175': {
      yaw0: 0.48,
      pitch0: -0.54,
      yawSwing: 0.22,
      swingRate: 0.36,
      dist: 4.15,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed }) => {
        const u = 0.5 + 0.42 * Math.sin(elapsed * 0.95);
        const posLam = (u * 1.6).toFixed(2);
        return `EGaIn 流体端口追踪 · x = ${posLam}λ · 锁定空间衰落波峰`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.34, 0, 1.82, 1.08, 0.08);

        const yPcb = -0.14;
        const rogersGreen = [42, 92, 74];
        const rogersSide = [28, 64, 52];
        // 1. Rogers microwave PCB substrate + copper ground plane + left gold SMA connector
        addBox(items, proj, ctx, -0.12, yPcb - 0.04, 0, 2.30, 0.08, 1.18, rogersGreen, 'rgba(15,41,34,0.55)', 1.50);
        addBox(items, proj, ctx, -1.33, yPcb - 0.02, 0, 0.16, 0.14, 0.18, BRASS_RAW, 'rgba(113,63,18,0.68)', 1.20);
        addCylX(items, proj, ctx, -1.56, -1.39, yPcb - 0.02, 0, 0.068, 12, GOLD_PATCH, 'rgba(113,63,18,0.68)', 1.10, true);
        // Microstrip capacitive coupling line running under PDMS channel
        addLine(items, proj, ctx, [-1.25, yPcb + 0.006, 0], [0.58, yPcb + 0.006, 0], 'rgba(217, 152, 68, 0.95)', 3.2, 0.95);

        // 2. Right silver piezo micro-pump cylinder + silicone supply tube
        addCylY(items, proj, ctx, 1.24, yPcb - 0.02, yPcb + 0.36, 0, 0.24, 18, ALU_LIGHT, 'rgba(71,85,105,0.55)', 0.55, true);
        addCylY(items, proj, ctx, 1.24, yPcb + 0.36, yPcb + 0.43, 0, 0.16, 14, ALU, 'rgba(71,85,105,0.50)', 0.48, true);
        addLine(items, proj, ctx, [1.02, yPcb + 0.18, -0.14], [0.76, yPcb + 0.14, -0.22], 'rgba(148,163,184,0.88)', 3.0, 0.38);
        addLine(items, proj, ctx, [1.02, yPcb + 0.18, 0.14], [0.76, yPcb + 0.14, 0.22], 'rgba(148,163,184,0.88)', 3.0, 0.38);

        // 3. Crystal-clear translucent PDMS microfluidic block
        const bx0 = -0.94, bx1 = 0.78, by0 = yPcb + 0.01, by1 = yPcb + 0.28, bz = 0.44;
        addBox(items, proj, ctx, (bx0 + bx1) * 0.5, (by0 + by1) * 0.5, 0, bx1 - bx0, by1 - by0, bz * 2,
          'rgba(226, 240, 250, 0.34)', 'rgba(100, 145, 180, 0.52)', 0.10);

        // 4. U-shaped empty microfluidic capillary channel + animated gleaming silver EGaIn liquid metal slug!
        const chY = yPcb + 0.14;
        const pathPts = [];
        for (let i = 0; i <= 14; i++) pathPts.push([0.72 - (i / 14) * 1.46, chY, -0.22]);
        for (let i = 1; i <= 8; i++) {
          const a = -Math.PI * 0.5 - (i / 8) * Math.PI;
          pathPts.push([-0.74 + Math.cos(a) * 0.14, chY, Math.sin(a) * 0.22]);
        }
        for (let i = 1; i <= 14; i++) pathPts.push([-0.74 + (i / 14) * 1.46, chY, 0.22]);

        // Subtle glass channel outline
        for (let i = 0; i < pathPts.length - 1; i++) {
          addLine(items, proj, ctx, pathPts[i], pathPts[i + 1], 'rgba(148, 163, 184, 0.45)', 5.2, 0.02);
        }

        // Sliding liquid-metal radiator segment smoothly tracking fading peak
        const frac = 0.5 + 0.36 * Math.sin(elapsed * 0.95);
        const startIdx = Math.max(0, Math.min(pathPts.length - 10, Math.floor(frac * (pathPts.length - 10))));
        const endIdx = Math.min(pathPts.length - 1, startIdx + 9);
        for (let i = startIdx; i < endIdx; i++) {
          addLine(items, proj, ctx, pathPts[i], pathPts[i + 1], 'rgba(226, 232, 240, 0.98)', 6.6, -0.06);
          addLine(items, proj, ctx, pathPts[i], pathPts[i + 1], 'rgba(15, 118, 110, 0.52)', 2.4, -0.08);
        }

        // 5. Spatial fading envelope wave above the channel + radiation arcs centered on active liquid-metal port!
        if (e > 0.04) {
          const midPt = pathPts[Math.floor((startIdx + endIdx) * 0.5)];
          // Fading standing-wave signal envelope along x
          const envPts = [];
          for (let i = 0; i <= 24; i++) {
            const u = i / 24;
            const x = -0.84 + u * 1.60;
            const peakX = midPt[0];
            const amp = 0.20 + 0.36 * Math.exp(-Math.pow((x - peakX) / 0.34, 2)) + 0.08 * Math.sin(u * 12 + elapsed * 1.5);
            envPts.push([x, by1 + 0.16 + amp * e, 0]);
          }
          for (let i = 0; i < envPts.length - 1; i++) {
            addLine(items, proj, ctx, envPts[i], envPts[i + 1], `rgba(14, 165, 233, ${(0.72 * e).toFixed(2)})`, 1.8, -0.25);
          }

          // Expanding RF radiation arcs from active liquid metal radiator
          for (let k = 0; k < 3; k++) {
            const f = (elapsed * 0.62 + k / 3) % 1;
            const r = 0.16 + f * 0.72;
            const alpha = Math.sin(f * Math.PI) * 0.76 * e;
            const segs = 16;
            for (let s = 0; s < segs; s++) {
              const a0 = -Math.PI * 0.35 + (s / segs) * Math.PI * 0.70;
              const a1 = -Math.PI * 0.35 + ((s + 1) / segs) * Math.PI * 0.70;
              addLine(items, proj, ctx,
                [midPt[0] + Math.sin(a0) * r, by1 + Math.cos(a0) * r, midPt[2]],
                [midPt[0] + Math.sin(a1) * r, by1 + Math.cos(a1) * r, midPt[2]],
                `rgba(13, 148, 136, ${alpha.toFixed(2)})`, 2.0, -0.38);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 15: 卫星定位可移动天线 — NO.176 卫星定位可移动合成孔径天线
    //   双轴精密丝杠带动圆极化陶瓷卫星贴片在 XY 平面移动合成大口径，显著压缩定位误差椭圆！
    // ════════════════════════════════════════════════════════════════════════
    '176': {
      yaw0: 0.52,
      pitch0: -0.56,
      yawSwing: 0.22,
      swingRate: 0.34,
      dist: 4.35,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed }) => {
        const gainPct = Math.round(35 + 48 * (0.5 + 0.5 * Math.sin(elapsed * 0.7)));
        return `XY 合成孔径移动 · 多径抑制 & CRB 误差压缩 −${gainPct}%`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.44, 0, 1.78, 1.38, 0.08);

        const yBase = -0.30;
        // 1. Machined silver anodized aluminum baseplate + XY rails + stepper motors
        addBox(items, proj, ctx, 0, yBase - 0.05, 0, 2.24, 0.10, 2.04, ALU_LIGHT, 'rgba(71,85,105,0.48)', 1.70);
        // X-axis twin guide rails & lead screw
        for (const rz of [-0.72, 0.72]) {
          addCylX(items, proj, ctx, -0.96, 0.96, yBase + 0.08, rz, 0.042, 10, ALU, 'rgba(51,65,85,0.45)', 1.25, false);
        }
        addCylX(items, proj, ctx, -1.04, 0.98, yBase + 0.08, 0, 0.036, 10, BRASS_RAW, 'rgba(113,63,18,0.48)', 1.20, false);
        // X-axis stepper motor block on left
        addBox(items, proj, ctx, -1.24, yBase + 0.12, 0, 0.34, 0.32, 0.36, MOTOR_BLK, 'rgba(15,23,42,0.58)', 1.15);

        // Animated XY synthetic-aperture scan motion (smooth figure-8 / Lissajous scan)
        const mx = 0.58 * Math.sin(elapsed * 0.85) * e;
        const mz = 0.48 * Math.sin(elapsed * 1.70) * e;

        // 2. Moving Y-bridge gantry + Y lead screw + Y stepper motor
        addBox(items, proj, ctx, mx, yBase + 0.16, 0, 0.24, 0.12, 1.74, ALU, 'rgba(51,65,85,0.52)', 0.72);
        addBox(items, proj, ctx, mx, yBase + 0.20, -1.02, 0.28, 0.26, 0.28, MOTOR_BLK, 'rgba(15,23,42,0.58)', 0.65);

        // 3. Sliding black carriage + beige/silver ceramic L-band GNSS circularly-polarized patch!
        const yPatch = yBase + 0.32;
        addBox(items, proj, ctx, mx, yPatch - 0.05, mz, 0.52, 0.10, 0.52, BLACK_ANO, 'rgba(15,23,42,0.55)', 0.28);
        // Ceramic dielectric substrate (warm beige)
        addBox(items, proj, ctx, mx, yPatch + 0.04, mz, 0.44, 0.08, 0.44, [232, 224, 198], 'rgba(148,136,110,0.58)', 0.14);
        // Silver-plated truncated-corner circular-polarization patch top
        addShadedQuad(items, proj, ctx, [
          [mx - 0.17, yPatch + 0.085, mz - 0.17],
          [mx + 0.17, yPatch + 0.085, mz - 0.17],
          [mx + 0.17, yPatch + 0.085, mz + 0.17],
          [mx - 0.17, yPatch + 0.085, mz + 0.17],
        ], [216, 224, 232], 'rgba(71,85,105,0.58)', 0.9, 0.05, 0.75, 1.15);

        // 4. Synthetic aperture trail + incoming satellite plane wavefronts + shrinking CRB error ellipse!
        if (e > 0.04) {
          // Dotted synthetic-aperture trajectory trace
          const nTr = 36;
          for (let i = 0; i < nTr; i++) {
            const t0 = (i / nTr) * Math.PI * 2;
            const t1 = ((i + 1) / nTr) * Math.PI * 2;
            addLine(items, proj, ctx,
              [0.58 * Math.sin(t0), yPatch + 0.09, 0.48 * Math.sin(2 * t0)],
              [0.58 * Math.sin(t1), yPatch + 0.09, 0.48 * Math.sin(2 * t1)],
              `rgba(245, 158, 11, ${(0.56 * e).toFixed(2)})`, 1.4, -0.05, [3, 3]);
          }

          // Incoming GNSS / LEO satellite wavefront rings from upper sky
          for (let k = 0; k < 3; k++) {
            const f = (elapsed * 0.55 + k / 3) % 1;
            const yWave = yPatch + 1.18 - f * 0.92;
            const rW = 0.58 - f * 0.24;
            const alpha = Math.sin(f * Math.PI) * 0.65 * e;
            for (let s = 0; s < 20; s++) {
              const a0 = (s / 20) * Math.PI * 2, a1 = ((s + 1) / 20) * Math.PI * 2;
              addLine(items, proj, ctx,
                [mx * 0.5 + Math.cos(a0) * rW, yWave, mz * 0.5 + Math.sin(a0) * rW],
                [mx * 0.5 + Math.cos(a1) * rW, yWave, mz * 0.5 + Math.sin(a1) * rW],
                `rgba(14, 165, 233, ${alpha.toFixed(2)})`, 1.6, -0.35);
            }
          }

          // Dual satellite sightline rays converging onto the moving ceramic patch
          addArrow3D(items, proj, ctx, [-0.88, yPatch + 1.24, -0.42], [mx, yPatch + 0.14, mz],
            `rgba(13, 148, 136, ${(0.88 * e).toFixed(2)})`, 2.0, 6.0, -0.45);
          addArrow3D(items, proj, ctx, [0.92, yPatch + 1.18, 0.36], [mx, yPatch + 0.14, mz],
            `rgba(2, 132, 199, ${(0.84 * e).toFixed(2)})`, 2.0, 6.0, -0.45);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 16: 共形电子皮肤 — NO.177 共形电子皮肤无线传感天线 (e-Skin)
    //   超薄半透明弹性体薄膜与四象限蛇形金丝线圈贴合弯曲腕部曲面，在形变中维持稳定无线耦合！
    // ════════════════════════════════════════════════════════════════════════
    '177': {
      yaw0: 0.44,
      pitch0: -0.50,
      yawSwing: 0.24,
      swingRate: 0.36,
      dist: 4.10,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ elapsed }) => {
        const strain = Math.round(14 + 12 * Math.sin(elapsed * 1.1));
        return `共形电子皮肤 · 蛇形金丝应变 ε = ${strain}% · 13.56 MHz / 2.4 GHz`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.62, 0, 1.72, 1.06, 0.08);

        // Gentle breathing / wrist-flex radius modulation
        const flex = 1 + 0.045 * Math.sin(elapsed * 1.1) * e;
        const R = 0.62 * flex;
        const yAxis = -0.34;
        const skinRgb = [238, 224, 210];

        // 1. Curved warm-ivory cylindrical wrist/forearm phantom along X axis
        addCylX(items, proj, ctx, -1.26, 1.26, yAxis, 0, R, 26, skinRgb, 'rgba(180,156,136,0.34)', 0.55, true);

        // 2. Ultra-thin translucent conformal elastomer membrane draped across top half of cylinder
        const rMem = R + 0.018;
        const nxM = 8, naM = 12;
        for (let ix = 0; ix < nxM; ix++) {
          const x0 = -0.78 + (ix / nxM) * 1.56;
          const x1 = -0.78 + ((ix + 1) / nxM) * 1.56;
          for (let ia = 0; ia < naM; ia++) {
            const a0 = -0.82 + (ia / naM) * 1.64;
            const a1 = -0.82 + ((ia + 1) / naM) * 1.64;
            addQuad(items, proj, ctx, [
              [x0, yAxis + Math.cos(a0) * rMem, Math.sin(a0) * rMem],
              [x1, yAxis + Math.cos(a0) * rMem, Math.sin(a0) * rMem],
              [x1, yAxis + Math.cos(a1) * rMem, Math.sin(a1) * rMem],
              [x0, yAxis + Math.cos(a1) * rMem, Math.sin(a1) * rMem],
            ], 'rgba(255, 252, 245, 0.42)', 'rgba(203, 213, 225, 0.22)', 0.5, 0.10);
          }
        }

        // 3. Four-quadrant conformal gold serpentine filamentary mesh coils wrapping the cylinder!
        const rTrace = R + 0.028;
        const goldStroke = 'rgba(217, 152, 26, 0.96)';
        for (const sx of [-1, 1]) {
          for (const sa of [-1, 1]) {
            const pts = [];
            const turns = 18;
            for (let k = 0; k <= turns; k++) {
              const u = k / turns;
              const baseX = sx * (0.14 + u * 0.54);
              const baseA = sa * (0.12 + u * 0.54);
              // Serpentine meander wave along local tangent
              const wig = 0.048 * Math.sin(u * Math.PI * 10);
              const px = baseX + wig * 0.85;
              const pa = baseA + wig * 1.05;
              pts.push([px, yAxis + Math.cos(pa) * rTrace, Math.sin(pa) * rTrace]);
            }
            for (let k = 0; k < pts.length - 1; k++) {
              addLine(items, proj, ctx, pts[k], pts[k + 1], goldStroke, 2.2, -0.08);
            }
          }
        }
        // Perimeter gold serpentine loop frame
        for (let i = 0; i < 32; i++) {
          const u0 = i / 32, u1 = (i + 1) / 32;
          const x0 = -0.68 + u0 * 1.36, x1 = -0.68 + u1 * 1.36;
          for (const aRim of [-0.68, 0.68]) {
            const w0 = 0.028 * Math.sin(u0 * Math.PI * 18);
            const w1 = 0.028 * Math.sin(u1 * Math.PI * 18);
            addLine(items, proj, ctx,
              [x0, yAxis + Math.cos(aRim + w0) * rTrace, Math.sin(aRim + w0) * rTrace],
              [x1, yAxis + Math.cos(aRim + w1) * rTrace, Math.sin(aRim + w1) * rTrace],
              goldStroke, 1.9, -0.10);
          }
        }

        // Central bare-die BLE/NFC silicon chip
        addBox(items, proj, ctx, 0, yAxis + rTrace + 0.015, 0, 0.16, 0.04, 0.16, [30, 41, 59], 'rgba(217,152,26,0.85)', -0.18);

        // 4. Conformal NFC / BLE wireless telemetry arcs rising from the e-Skin chip!
        if (e > 0.04) {
          for (let k = 0; k < 3; k++) {
            const f = (elapsed * 0.65 + k / 3) % 1;
            const rArc = 0.20 + f * 0.78;
            const alpha = Math.sin(f * Math.PI) * 0.78 * e;
            const segs = 20;
            for (let s = 0; s < segs; s++) {
              const th0 = -Math.PI * 0.36 + (s / segs) * Math.PI * 0.72;
              const th1 = -Math.PI * 0.36 + ((s + 1) / segs) * Math.PI * 0.72;
              addLine(items, proj, ctx,
                [Math.sin(th0) * rArc, yAxis + rTrace + Math.cos(th0) * rArc * 0.85, 0],
                [Math.sin(th1) * rArc, yAxis + rTrace + Math.cos(th1) * rArc * 0.85, 0],
                `rgba(13, 148, 136, ${alpha.toFixed(2)})`, 2.0, -0.38);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 17: 流体连续口径 — NO.178 流体连续口径表面天线 (Fluid CAPA)
    //   无离散阵元间隙的液态金属连续电流口径，激发连续电磁驻波纹理并辐射高自由度全息波束！
    // ════════════════════════════════════════════════════════════════════════
    '178': {
      yaw0: 0.46,
      pitch0: -0.58,
      yawSwing: 0.22,
      swingRate: 0.35,
      dist: 4.30,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `连续电流口径 J(r) · 突破 λ/2 离散采样 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.38, 0, 1.75, 1.42, 0.08);

        const yFrame = -0.14;
        const S = 2.06;
        // 1. Square machined silver aluminum chamber frame + perimeter gold SMA feed manifold
        addBox(items, proj, ctx, 0, yFrame - 0.06, 0, S, 0.16, S, ALU_LIGHT, 'rgba(71,85,105,0.52)', 1.55);
        for (const p of [-0.54, 0, 0.54]) {
          addBox(items, proj, ctx, p, yFrame - 0.04, -S * 0.5 - 0.11, 0.11, 0.10, 0.16, BRASS_RAW, 'rgba(113,63,18,0.68)', 1.25);
          addBox(items, proj, ctx, p, yFrame - 0.04, S * 0.5 + 0.11, 0.11, 0.10, 0.16, BRASS_RAW, 'rgba(113,63,18,0.68)', 1.25);
          addBox(items, proj, ctx, -S * 0.5 - 0.11, yFrame - 0.04, p, 0.16, 0.10, 0.11, BRASS_RAW, 'rgba(113,63,18,0.68)', 1.25);
          addBox(items, proj, ctx, S * 0.5 + 0.11, yFrame - 0.04, p, 0.16, 0.10, 0.11, BRASS_RAW, 'rgba(113,63,18,0.68)', 1.25);
        }

        // 2. Seamless continuous iridescent liquid-metal electromagnetic surface mesh with live standing-wave ripples!
        const N = 12;
        const inner = S * 0.84;
        const h0 = -inner * 0.5;
        const step = inner / N;
        const zSurf = (x, z) => {
          const r = Math.hypot(x, z);
          const wave = Math.cos(r * 7.2 - wt * 1.65) * 0.045 + Math.cos((x - z) * 4.5 + wt) * 0.025;
          return yFrame + 0.045 + wave * (0.25 + 0.75 * e);
        };

        for (let ix = 0; ix < N; ix++) {
          for (let iz = 0; iz < N; iz++) {
            const x0 = h0 + ix * step, x1 = x0 + step;
            const z0 = h0 + iz * step, z1 = z0 + step;
            const xc = (x0 + x1) * 0.5, zc = (z0 + z1) * 0.5;
            const val = 0.5 + 0.5 * Math.cos(Math.hypot(xc, zc) * 7.2 - wt * 1.65);
            // Sleek silver-mercury with subtle teal/cyan iridescent current sheen
            const rgb = [
              Math.round(182 + 44 * val - 48 * val * e),
              Math.round(196 + 34 * val + 12 * val * e),
              Math.round(212 + 24 * val + 16 * val * e),
            ];
            addShadedQuad(items, proj, ctx, [
              [x0, zSurf(x0, z0), z0],
              [x1, zSurf(x1, z0), z0],
              [x1, zSurf(x1, z1), z1],
              [x0, zSurf(x0, z1), z1],
            ], rgb, 'rgba(100,116,139,0.22)', 0.45, 0.35, 0.72, 1.18);
          }
        }

        // 3. Focused holographic beam rising smoothly off the continuous aperture
        if (e > 0.04) {
          const steerX = Math.sin(elapsed * 0.65) * 0.34;
          const steerZ = Math.cos(elapsed * 0.65) * 0.24;
          const norm = Math.hypot(steerX, 1.0, steerZ);
          addBeamLobe(items, proj, ctx,
            [0, yFrame + 0.08, 0],
            [steerX / norm, 1.0 / norm, steerZ / norm],
            1.42 * (0.35 + 0.65 * e),
            0.28 * (0.35 + 0.65 * e),
            `rgba(20, 184, 166, ${(0.24 * e).toFixed(2)})`,
            `rgba(14, 165, 233, ${(0.56 * e).toFixed(2)})`,
            -0.38, 4.4);
          addArrow3D(items, proj, ctx,
            [0, yFrame + 0.08, 0],
            [(steerX / norm) * 1.52 * e, yFrame + 0.08 + (1.0 / norm) * 1.52 * e, (steerZ / norm) * 1.52 * e],
            `rgba(15, 118, 110, ${(0.94 * e).toFixed(2)})`, 2.3, 6.8, -0.55);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 18: 物理口径波计算 — NO.179 可编程物理口径波计算超表面天线
    //   左4喇叭输入 → 中间 12×12 可编程变容超表面实时调控相位 → 右4探测器光速完成矩阵/微分/逻辑运算！
    // ════════════════════════════════════════════════════════════════════════
    '179': {
      yaw0: 0.40,
      pitch0: -0.46,
      yawSwing: 0.22,
      swingRate: 0.34,
      dist: 4.50,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `28 GHz 物理口径波计算 · 0.86 ns 光速矩阵运算 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.56, 0, 2.10, 1.04, 0.08);

        const yRail = -0.44;
        // 1. Black anodized optical bench rail + 3 mounting pedestals (exact match to cover photo!)
        addBox(items, proj, ctx, 0, yRail, 0, 2.74, 0.12, 0.44, BLACK_ANO, 'rgba(15,23,42,0.58)', 1.55);
        for (const px of [-1.06, 0, 1.06]) {
          addBox(items, proj, ctx, px, yRail + 0.14, 0, 0.18, 0.20, 0.30, ALU, 'rgba(71,85,105,0.50)', 1.15);
        }

        // 2. Left 4-port gold waveguide horn launcher array + Right 4-port output detector array
        const hornPos = [
          [-0.22, -0.22], [0.22, -0.22],
          [-0.22, 0.22], [0.22, 0.22],
        ];
        const yMid = 0.20;
        const benchPlate = [48, 58, 72];
        // Left mounting plate + 4 horns pointing right (+x)
        addBox(items, proj, ctx, -1.08, yMid, 0, 0.08, 0.86, 0.86, benchPlate, 'rgba(15,23,42,0.55)', 0.90);
        // Right mounting plate + 4 detector horns facing left (-x)
        addBox(items, proj, ctx, 1.08, yMid, 0, 0.08, 0.86, 0.86, benchPlate, 'rgba(15,23,42,0.55)', 0.90);

        for (let k = 0; k < 4; k++) {
          const [hz, hy] = hornPos[k];
          addBox(items, proj, ctx, -0.92, yMid + hy, hz, 0.24, 0.26, 0.26, GOLD_PATCH, 'rgba(120,53,15,0.65)', 0.62);
          addBox(items, proj, ctx, -1.20, yMid + hy, hz, 0.16, 0.10, 0.10, BRASS_RAW, 'rgba(120,53,15,0.65)', 0.95);
          addBox(items, proj, ctx, 0.92, yMid + hy, hz, 0.24, 0.26, 0.26, GOLD_PATCH, 'rgba(120,53,15,0.65)', 0.62);
          addBox(items, proj, ctx, 1.20, yMid + hy, hz, 0.16, 0.10, 0.10, BRASS_RAW, 'rgba(120,53,15,0.65)', 0.95);
        }

        // 3. Center upright dark-green Rogers programmable metasurface aperture (8x8 visual grid of meta-atoms!)
        addBox(items, proj, ctx, 0, yMid, 0, 0.06, 1.18, 1.18, [26, 68, 54], 'rgba(15,41,34,0.68)', 0.36);
        const G = 8;
        const span = 0.98;
        const cell = span / G;
        for (let iy = 0; iy < G; iy++) {
          for (let iz = 0; iz < G; iz++) {
            const cy = yMid - span * 0.5 + (iy + 0.5) * cell;
            const cz = -span * 0.5 + (iz + 0.5) * cell;
            const ph = 0.5 + 0.5 * Math.sin(iy * 0.72 + iz * 0.58 - wt * 1.4);
            const blend = 0.28 + 0.55 * e;
            const rgb = [
              Math.round(212 * (1 - blend) + (20 + 215 * ph) * blend),
              Math.round(168 * (1 - blend) + (178 - 38 * ph) * blend),
              Math.round(82 * (1 - blend) + (165 - 110 * ph) * blend),
            ];
            const s2 = cell * 0.38;
            addShadedQuad(items, proj, ctx, [
              [0.036, cy - s2, cz - s2],
              [0.036, cy + s2, cz - s2],
              [0.036, cy + s2, cz + s2],
              [0.036, cy - s2, cz + s2],
            ], rgb, 'rgba(15,41,34,0.45)', 0.45, 0.22, 0.80, 1.15);
          }
        }

        // 4. Live diffracting electromagnetic wave beams refracting through the metasurface aperture!
        const beamVis = Math.max(0.38, e);
        for (let k = 0; k < 4; k++) {
          const [hz, hy] = hornPos[k];
          const [tz, ty] = hornPos[(k + 1) % 4];
          const midZ = (hz + tz) * 0.42;
          const midY = yMid + (hy + ty) * 0.42;
          addLine(items, proj, ctx, [-0.78, yMid + hy, hz], [-0.04, midY, midZ],
            `rgba(245, 158, 11, ${(0.68 * beamVis).toFixed(2)})`, 1.9, -0.22);
          addArrow3D(items, proj, ctx, [0.05, midY, midZ], [0.78, yMid + ty, tz],
            `rgba(13, 148, 136, ${(0.90 * beamVis).toFixed(2)})`, 2.1, 5.8, -0.28);
        }
        for (let p = 0; p < 3; p++) {
          const f = (elapsed * 0.65 + p / 3) % 1;
          const wx = -0.76 + f * 1.52;
          const rW = 0.28 + Math.sin(f * Math.PI) * 0.22;
          const col = wx < 0
            ? `rgba(245, 158, 11, ${(Math.sin(f * Math.PI) * 0.72 * beamVis).toFixed(2)})`
            : `rgba(13, 148, 136, ${(Math.sin(f * Math.PI) * 0.78 * beamVis).toFixed(2)})`;
          for (let s = 0; s < 16; s++) {
            const a0 = (s / 16) * Math.PI * 2, a1 = ((s + 1) / 16) * Math.PI * 2;
            addLine(items, proj, ctx,
              [wx, yMid + Math.cos(a0) * rW, Math.sin(a0) * rW],
              [wx, yMid + Math.cos(a1) * rW, Math.sin(a1) * rW],
              col, 1.65, -0.35);
          }
        }
      },
    },
  };

  window.__registerAntenna3DScenes(SHOWCASE_SCENES);
})();
