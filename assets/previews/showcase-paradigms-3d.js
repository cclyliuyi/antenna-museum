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
      dist: 5.35,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed }) => {
        const tiers = [
          '底层 · 8元辐射臂垂直有源偶极子 (20–300 MHz)',
          '二层 · 8元轮辐环垂直宽带偶极子 (0.3–1.3 GHz)',
          '罩内下层 · 侧向径向 Vivaldi 渐变槽阵 (1.3–8 GHz)',
          '罩内顶层 · 侧向水平毫米波喇叭阵 (8–40 GHz)',
        ];
        const idx = Math.floor((elapsed * 0.42) % 4);
        const az = Math.round(((elapsed * 52) % 360 + 360) % 360);
        return `${tiers[idx]} · AoA ${az}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -1.24, 0, 1.38, 1.05, 0.08);

        const activeTier = Math.floor((elapsed * 0.42) % 4);
        const yBase = -1.20;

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

        // 1. Machined aluminum base flange + central vertical support mast (Huari ZK402 architecture)
        addRingY(yBase, 0.08, 0.24, 16, ALU_LIGHT, 'rgba(71,85,105,0.48)', 0.40);
        addRingY(yBase + 0.06, 2.26, 0.105, 14, ALU, 'rgba(71,85,105,0.46)', 0.20);

        // 2. TIER 1 (Bottom, wide radius): 8 braced radial horizontal booms + vertical active VHF dipoles (side-looking 360°)
        const yArm = yBase + 0.58;
        const rArm = 1.24;
        const hiT1 = activeTier === 0 && e > 0.08;
        addRingY(yArm - 0.07, 0.14, 0.145, 12, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.14);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.22;
          const ca = Math.cos(a), sa = Math.sin(a);
          const xOut = ca * rArm, zOut = sa * rArm;
          const xMid = ca * (rArm * 0.54), zMid = sa * (rArm * 0.54);
          // Horizontal radial boom + diagonal lower brace strut
          addLine(items, proj, ctx, [ca * 0.12, yArm, sa * 0.12], [xOut, yArm, zOut],
            'rgba(148,163,184,0.92)', 3.2, 0.08);
          addLine(items, proj, ctx, [ca * 0.11, yBase + 0.10, sa * 0.11], [xMid, yArm - 0.02, zMid],
            'rgba(120,136,156,0.86)', 2.4, 0.10);
          // Square aluminum feed/LNA housing at outer tip
          addBox(items, proj, ctx, xOut, yArm, zOut, 0.11, 0.11, 0.11,
            hiT1 ? [20, 178, 166] : ALU_LIGHT, 'rgba(51,65,85,0.62)', -0.05);
          // Vertical active dipole rod (radiating horizontally sideways 360°)
          addLine(items, proj, ctx, [xOut, yArm - 0.38, zOut], [xOut, yArm + 0.42, zOut],
            hiT1 ? 'rgba(13, 148, 136, 0.98)' : 'rgba(148, 163, 184, 0.96)', 2.6, -0.08);
        }

        // 3. TIER 2 (Middle, medium radius): machined spoked circular ring + 8 vertical black UHF dipole rods (side-looking 360°)
        const yRing = yBase + 1.32;
        const rT2 = 0.56;
        const hiT2 = activeTier === 1 && e > 0.08;
        addRingY(yRing - 0.05, 0.10, 0.15, 12, ALU, 'rgba(71,85,105,0.45)', 0.14);
        for (let i = 0; i < 8; i++) {
          const a0 = (i / 8) * Math.PI * 2 + 0.16;
          const a1 = ((i + 1) / 8) * Math.PI * 2 + 0.16;
          const c0 = Math.cos(a0), s0 = Math.sin(a0);
          const c1 = Math.cos(a1), s1 = Math.sin(a1);
          // Outer mounting ring segment + radial spoke
          addLine(items, proj, ctx, [c0 * rT2, yRing, s0 * rT2], [c1 * rT2, yRing, s1 * rT2],
            'rgba(148,163,184,0.88)', 2.2, 0.06);
          addLine(items, proj, ctx, [c0 * 0.14, yRing, s0 * 0.14], [c0 * rT2, yRing, s0 * rT2],
            'rgba(148,163,184,0.80)', 1.7, 0.08);
          // Vertical matte-black wideband dipole rod hanging below the ring
          addBox(items, proj, ctx, c0 * rT2, yRing + 0.04, s0 * rT2, 0.055, 0.075, 0.055,
            ALU_LIGHT, 'rgba(51,65,85,0.55)', -0.02);
          addLine(items, proj, ctx, [c0 * rT2, yRing + 0.02, s0 * rT2], [c0 * rT2, yRing - 0.62, s0 * rT2],
            hiT2 ? 'rgba(14, 165, 233, 0.98)' : 'rgba(24, 30, 42, 0.96)', 3.4, -0.06);
        }

        // 4. Upper Huari fiberglass dome radome collar (CNC heatsink base + royal-blue waist band + cutaway white dome)
        const rRadome = 0.50;
        const yCollar = yBase + 1.54;
        const yBotRad = yCollar + 0.18;
        const yTopRad = yBotRad + 0.56;
        const huariBlue = [26, 68, 146];
        addRingY(yCollar, 0.11, rRadome * 0.94, 18, ALU_LIGHT, 'rgba(71,85,105,0.48)', 0.22);
        addRingY(yCollar + 0.11, 0.07, rRadome * 0.98, 18, huariBlue, 'rgba(15,23,42,0.42)', 0.20);

        const nSeg = 16;
        const aStart = -Math.PI * 0.08;
        const aEnd = Math.PI * 1.08;
        const radWhite = [240, 243, 247];
        const radInner = [218, 222, 228];
        for (let i = 0; i < nSeg; i++) {
          const a0 = aStart + (i / nSeg) * (aEnd - aStart);
          const a1 = aStart + ((i + 1) / nSeg) * (aEnd - aStart);
          const p0b = [Math.cos(a0) * rRadome, yBotRad, Math.sin(a0) * rRadome];
          const p1b = [Math.cos(a1) * rRadome, yBotRad, Math.sin(a1) * rRadome];
          const p1t = [Math.cos(a1) * rRadome, yTopRad, Math.sin(a1) * rRadome];
          const p0t = [Math.cos(a0) * rRadome, yTopRad, Math.sin(a0) * rRadome];
          addShadedQuad(items, proj, ctx, [p0b, p1b, p1t, p0t], radInner, 'rgba(148,163,184,0.28)', 0.45, 0.90, 0.65, 1.02);
          const rMid = rRadome * 0.68;
          const yDome1 = yTopRad + 0.14;
          const yDome2 = yTopRad + 0.22;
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
            'rgba(100,116,139,0.72)', 2.0, 0.25);
        }

        // 5. TIER 3 (Lower internal dome tier, SHF 1.3–8 GHz): 8 radially outward-facing Vivaldi tapered-slot blades (strictly horizontal)
        const yT3 = yBotRad + 0.14;
        const hiT3 = activeTier === 2 && e > 0.08;
        const rogersIvory = [232, 224, 198];
        addRingY(yT3 - 0.05, 0.10, 0.13, 12, ALU_LIGHT, 'rgba(71,85,105,0.42)', 0.08);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.12;
          const ca = Math.cos(a), sa = Math.sin(a);
          const rIn = 0.12, rOut = 0.42, hIn = 0.055, hOut = 0.105;
          addShadedQuad(items, proj, ctx, [
            [ca * rIn, yT3 - hIn, sa * rIn],
            [ca * rOut, yT3 - hOut, sa * rOut],
            [ca * rOut, yT3 + hOut, sa * rOut],
            [ca * rIn, yT3 + hIn, sa * rIn],
          ], rogersIvory, 'rgba(120,82,22,0.52)', 0.65, -0.05, 0.70, 1.12);
          addShadedQuad(items, proj, ctx, [
            [ca * (rIn + 0.02), yT3 + 0.012, sa * (rIn + 0.02)],
            [ca * (rOut - 0.01), yT3 + hOut * 0.84, sa * (rOut - 0.01)],
            [ca * (rOut - 0.01), yT3 + 0.032, sa * (rOut - 0.01)],
            [ca * (rIn + 0.02), yT3 + 0.005, sa * (rIn + 0.02)],
          ], hiT3 ? [34, 211, 238] : COPPER_PLATE, 'rgba(120,53,15,0.48)', 0.45, -0.08, 0.72, 1.16);
          addShadedQuad(items, proj, ctx, [
            [ca * (rIn + 0.02), yT3 - 0.005, sa * (rIn + 0.02)],
            [ca * (rOut - 0.01), yT3 - 0.032, sa * (rOut - 0.01)],
            [ca * (rOut - 0.01), yT3 - hOut * 0.84, sa * (rOut - 0.01)],
            [ca * (rIn + 0.02), yT3 - 0.012, sa * (rIn + 0.02)],
          ], hiT3 ? [34, 211, 238] : COPPER_PLATE, 'rgba(120,53,15,0.48)', 0.45, -0.08, 0.72, 1.16);
        }

        // 6. TIER 4 (Top internal dome tier, mmWave 8–40 GHz): 8 flared gold pyramidal horns mounted STRICTLY HORIZONTALLY radially outward (0° elevation)
        const yT4 = yBotRad + 0.42;
        const hiT4 = activeTier === 3 && e > 0.08;
        addRingY(yT4 - 0.09, 0.18, 0.13, 12, ALU, 'rgba(71,85,105,0.48)', 0.06);
        const hornRgb = hiT4 ? [251, 191, 36] : GOLD_PATCH;
        const hornCavity = [62, 42, 14];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.30;
          const ca = Math.cos(a), sa = Math.sin(a);
          const tx = -sa, tz = ca;
          const rIn = 0.13, rOut = 0.41;
          const wIn = 0.034, hIn = 0.030;
          const wOut = 0.082, hOut = 0.070;
          // 4 inner throat vertices & 4 outer flared mouth vertices (strictly horizontal!)
          const iTL = [ca * rIn - tx * wIn, yT4 + hIn, sa * rIn - tz * wIn];
          const iTR = [ca * rIn + tx * wIn, yT4 + hIn, sa * rIn + tz * wIn];
          const iBR = [ca * rIn + tx * wIn, yT4 - hIn, sa * rIn + tz * wIn];
          const iBL = [ca * rIn - tx * wIn, yT4 - hIn, sa * rIn - tz * wIn];
          const oTL = [ca * rOut - tx * wOut, yT4 + hOut, sa * rOut - tz * wOut];
          const oTR = [ca * rOut + tx * wOut, yT4 + hOut, sa * rOut + tz * wOut];
          const oBR = [ca * rOut + tx * wOut, yT4 - hOut, sa * rOut + tz * wOut];
          const oBL = [ca * rOut - tx * wOut, yT4 - hOut, sa * rOut - tz * wOut];
          // Pyramidal horn walls flaring horizontally outward
          addShadedQuad(items, proj, ctx, [iTL, iTR, oTR, oTL], hornRgb, 'rgba(113,63,18,0.62)', 0.55, -0.09, 0.76, 1.18);
          addShadedQuad(items, proj, ctx, [iBL, oBL, oBR, iBR], hornRgb, 'rgba(113,63,18,0.62)', 0.55, -0.09, 0.54, 1.02);
          addShadedQuad(items, proj, ctx, [iTL, oTL, oBL, iBL], hornRgb, 'rgba(113,63,18,0.62)', 0.55, -0.09, 0.62, 1.10);
          addShadedQuad(items, proj, ctx, [iTR, iBR, oBR, oTR], hornRgb, 'rgba(113,63,18,0.62)', 0.55, -0.09, 0.68, 1.14);
          // Dark open horn aperture facing strictly radially outward sideways
          addShadedQuad(items, proj, ctx, [oTL, oTR, oBR, oBL], hornCavity, 'rgba(180,120,24,0.88)', 0.9, -0.11, 0.45, 0.85);
          // Semi-rigid copper coax jumper from throat down to central RF hub
          addLine(items, proj, ctx, [ca * (rIn + 0.04), yT4 - hIn, sa * (rIn + 0.04)], [ca * 0.11, yT4 - 0.14, sa * 0.11],
            'rgba(196, 134, 84, 0.92)', 1.5, -0.04);
        }

        // 7. Animated 360° horizontal AoA direction-finding wave pulse + azimuth lock arrow on active tier
        if (e > 0.04) {
          const tierYs = [yArm, yRing - 0.26, yT3, yT4];
          const tierRs = [1.32, 0.68, 0.56, 0.54];
          const yAct = tierYs[activeTier];
          const rAct = tierRs[activeTier];
          const azRad = (elapsed * 0.92) % (Math.PI * 2);

          const nC = 28;
          for (let i = 0; i < nC; i++) {
            const a0 = (i / nC) * Math.PI * 2, a1 = ((i + 1) / nC) * Math.PI * 2;
            addLine(items, proj, ctx,
              [Math.cos(a0) * (rAct + 0.10), yAct, Math.sin(a0) * (rAct + 0.10)],
              [Math.cos(a1) * (rAct + 0.10), yAct, Math.sin(a1) * (rAct + 0.10)],
              `rgba(13, 148, 136, ${(0.56 * e).toFixed(2)})`, 1.7, -0.35, [4, 4]);
          }
          const rOuter = rAct + 0.54;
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
            const hw = 0.22;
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
    //   1:1 对应实物：CNC 铝壳密封腔 + 黑橡胶 O 型圈 + 透明光学视窗 + 双侧微泵硅胶流管 + 真实液态金属 (EGaIn) 连续流体变形口径 + 全息波束！
    // ════════════════════════════════════════════════════════════════════════
    '178': {
      yaw0: 0.62,
      pitch0: -0.58,
      yawSwing: 0.14,
      swingRate: 0.32,
      dist: 5.35,
      offsetY: -0.05,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed, deg }) => {
        const flow = Math.round(50 + 38 * Math.sin(elapsed * 0.95));
        return `EGaIn 液态金属连续口径 J(r) · 微泵液形调控 ${flow}% · ωt = ${deg}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, -0.04, -0.40, -0.04, 2.08, 1.62, 0.08);

        const yFrame = -0.14;
        const S = 1.88;
        const hS = S * 0.5;
        const inner = S * 0.78;
        const hIn = inner * 0.5;
        const rimW = (S - inner) * 0.5;

        // Local Z-axis cylinder helper for front-right stainless fluidic bulkhead fittings
        const addCylZ = (cx, cy, z0, z1, r, nt, rgb, stroke, zBias) => {
          for (let i = 0; i < nt; i++) {
            const a0 = (i / nt) * Math.PI * 2;
            const a1 = ((i + 1) / nt) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z0],
              [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z1],
              [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z1],
              [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z0],
            ], rgb, stroke, 0.45, zBias, 0.50, 1.18);
          }
          const cap = [];
          for (let i = 0; i < nt; i++) {
            const a = (i / nt) * Math.PI * 2;
            cap.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z1]);
          }
          addShadedQuad(items, proj, ctx, cap, rgb, stroke, 0.55, zBias - 0.01);
        };

        // Helper for realistic curved translucent silicone micro-tubing with live EGaIn liquid-metal flow
        const addFluidTube = (p0, p1, p2, p3, phaseShift) => {
          const segs = 18;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const mt = 1 - t;
            const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
            const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
            const z = mt * mt * mt * p0[2] + 3 * mt * mt * t * p1[2] + 3 * mt * t * t * p2[2] + t * t * t * p3[2];
            pts.push([x, y, z]);
          }
          for (let i = 0; i < segs; i++) {
            const u = (i + 0.5) / segs;
            const pulse = 0.5 + 0.5 * Math.sin(u * 10 - elapsed * 2.8 + phaseShift);
            addLine(items, proj, ctx, pts[i], pts[i + 1], 'rgba(148, 163, 184, 0.62)', 6.2, 0.42);
            const lum = Math.round(196 + 44 * pulse);
            addLine(items, proj, ctx, pts[i], pts[i + 1], `rgba(${lum}, ${lum + 6}, ${Math.min(255, lum + 12)}, 0.90)`, 3.6, 0.36);
            addLine(items, proj, ctx,
              [pts[i][0], pts[i][1] + 0.016, pts[i][2]],
              [pts[i + 1][0], pts[i + 1][1] + 0.016, pts[i + 1][2]],
              'rgba(255, 255, 255, 0.78)', 1.15, 0.32);
          }
        };

        // 1. Stepped CNC brushed-aluminum mounting baseplate + main square chamber housing
        addBox(items, proj, ctx, 0, yFrame - 0.16, 0, S + 0.14, 0.06, S + 0.14, ALU, 'rgba(71,85,105,0.48)', 2.15);
        addBox(items, proj, ctx, 0, yFrame - 0.05, 0, S, 0.20, S, ALU_LIGHT, 'rgba(71,85,105,0.48)', 1.85);

        // Raised perimeter clamping bezel walls framing the recessed optical cavity
        const yRim = yFrame + 0.07;
        addBox(items, proj, ctx, -hS + rimW * 0.5, yRim, 0, rimW, 0.06, S, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.95);
        addBox(items, proj, ctx, hS - rimW * 0.5, yRim, 0, rimW, 0.06, S, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.95);
        addBox(items, proj, ctx, 0, yRim, -hS + rimW * 0.5, inner, 0.06, rimW, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.95);
        addBox(items, proj, ctx, 0, yRim, hS - rimW * 0.5, inner, 0.06, rimW, ALU_LIGHT, 'rgba(71,85,105,0.45)', 0.95);

        // 12 stainless socket-head clamping screws along the aluminum top flange
        const boltSpan = hS - rimW * 0.45;
        const boltCoords = [
          [-boltSpan, -boltSpan], [0, -boltSpan], [boltSpan, -boltSpan],
          [-boltSpan, boltSpan], [0, boltSpan], [boltSpan, boltSpan],
          [-boltSpan, -0.34], [-boltSpan, 0.34],
          [boltSpan, -0.34], [boltSpan, 0.34],
          [-0.36, -boltSpan], [0.36, -boltSpan],
        ];
        for (const [bx, bz] of boltCoords) {
          const bp = proj(bx, yRim + 0.036, bz);
          items.push({ z: bp.z + 0.60, draw: () => drawSphere(ctx, bp, 0.025 * bp.s, ALU_DARK) });
        }

        // 2. Recessed dark-slate RF coupling substrate + matte-black rubber O-ring perimeter gasket
        const ySub = yFrame + 0.045;
        addShadedQuad(items, proj, ctx, [
          [-hIn, ySub, -hIn], [hIn, ySub, -hIn], [hIn, ySub, hIn], [-hIn, ySub, hIn],
        ], [62, 78, 94], 'rgba(30,41,59,0.65)', 1.0, 1.35, 0.72, 1.05);

        // Continuous matte-black O-ring seal seated right around the inner cavity perimeter
        const rO = hIn + 0.024;
        const oPts = [[-rO, yRim + 0.028, -rO], [rO, yRim + 0.028, -rO], [rO, yRim + 0.028, rO], [-rO, yRim + 0.028, rO]];
        for (let i = 0; i < 4; i++) {
          addLine(items, proj, ctx, oPts[i], oPts[(i + 1) % 4], 'rgba(24, 28, 36, 0.94)', 3.4, 0.55);
        }

        // Internal silver capillary feed micro-channels on substrate connecting perimeter feed ports to liquid-metal pool
        const yCap = ySub + 0.008;
        for (const side of [-1, 1]) {
          const xWall = side * (hIn - 0.04);
          const xPool = side * 0.38;
          for (const zOff of [-0.26, 0, 0.26]) {
            addLine(items, proj, ctx, [xWall, yCap, zOff], [xWall - side * 0.14, yCap, zOff], 'rgba(196, 210, 224, 0.88)', 1.9, 0.86);
            addLine(items, proj, ctx, [xWall - side * 0.14, yCap, zOff], [xPool, yCap, 0], 'rgba(196, 210, 224, 0.88)', 1.9, 0.86);
            const np = proj(xWall, yCap + 0.006, zOff);
            items.push({ z: np.z + 0.82, draw: () => drawSphere(ctx, np, 0.019 * np.s, BRASS_RAW) });
          }
        }

        // 3. Front-left (x = -hS) & Back-right (x = +hS) rows of 4 cylindrical gold SMA RF connectors
        for (const zSma of [-0.44, -0.15, 0.15, 0.44]) {
          addBox(items, proj, ctx, -hS - 0.024, yFrame - 0.04, zSma, 0.048, 0.105, 0.105, BRASS_RAW, 'rgba(113,63,18,0.65)', 0.90);
          addCylX(items, proj, ctx, -hS - 0.18, -hS - 0.048, yFrame - 0.04, zSma, 0.042, 10, GOLD_PATCH, 'rgba(113,63,18,0.62)', 0.82, true);
          addBox(items, proj, ctx, hS + 0.024, yFrame - 0.04, zSma, 0.048, 0.105, 0.105, BRASS_RAW, 'rgba(113,63,18,0.65)', 1.25);
          addCylX(items, proj, ctx, hS + 0.048, hS + 0.18, yFrame - 0.04, zSma, 0.042, 10, GOLD_PATCH, 'rgba(113,63,18,0.62)', 1.20, true);
        }

        // 4. Twin compact aluminum/black piezoelectric micro-pumps + stainless barbed ports + curved clear silicone tubing
        // Left micro-pump (tucked cleanly within frame bounds, matching cover composition)
        const yPump = yFrame - 0.06;
        addBox(items, proj, ctx, -1.36, yPump, 0.42, 0.30, 0.22, 0.26, ALU_LIGHT, 'rgba(71,85,105,0.52)', 1.05);
        addBox(items, proj, ctx, -1.56, yPump, 0.42, 0.16, 0.20, 0.24, MOTOR_BLK, 'rgba(15,23,42,0.62)', 1.12);
        addCylX(items, proj, ctx, -hS - 0.16, -hS, yFrame - 0.04, 0.68, 0.045, 10, ALU, 'rgba(51,65,85,0.55)', 0.76, true);
        addFluidTube(
          [-1.21, yPump, 0.42],
          [-1.18, yPump - 0.02, 0.86],
          [-1.12, yPump - 0.02, 0.88],
          [-hS - 0.15, yFrame - 0.04, 0.68],
          0.0
        );

        // Right micro-pump (tucked cleanly within frame bounds, matching cover composition)
        addBox(items, proj, ctx, 0.28, yPump, -1.38, 0.28, 0.22, 0.30, ALU_LIGHT, 'rgba(71,85,105,0.52)', 0.62);
        addBox(items, proj, ctx, 0.48, yPump, -1.38, 0.16, 0.20, 0.28, MOTOR_BLK, 'rgba(15,23,42,0.62)', 0.68);
        addCylZ(-0.44, yFrame - 0.04, -hS, -hS - 0.16, 0.045, 10, ALU, 'rgba(51,65,85,0.55)', 0.68);
        addCylZ(0.44, yFrame - 0.04, -hS, -hS - 0.16, 0.045, 10, ALU, 'rgba(51,65,85,0.55)', 0.68);
        addFluidTube(
          [-0.44, yFrame - 0.04, -hS - 0.15],
          [-0.38, yPump - 0.02, -1.36],
          [-0.08, yPump - 0.02, -1.42],
          [0.14, yPump, -1.38],
          1.8
        );
        addFluidTube(
          [0.44, yFrame - 0.04, -hS - 0.15],
          [0.52, yPump - 0.01, -1.16],
          [0.46, yPump - 0.01, -1.20],
          [0.36, yPump, -1.23],
          3.4
        );

        // 5. SEAMLESS MIRROR-SILVER EGaIn LIQUID-METAL CONTINUOUS FLUID SHEET!
        //    Rendered as a single smooth high-surface-tension mercury-like meniscus path with multi-stop
        //    chrome shading + soft contact shadow + glossy top specular band — ZERO polygon mesh seams!
        const nAng = 72;
        const flowPhase = elapsed * 0.95 * e;
        const lobeAmp = 0.125 + 0.042 * Math.sin(flowPhase);
        const shiftX = 0.055 * Math.sin(flowPhase * 0.85) * e;
        const shiftZ = 0.045 * Math.cos(flowPhase * 0.85) * e;

        const fluidRadius = (ang) => {
          const base = 0.54 + lobeAmp * Math.cos(4 * (ang - Math.PI * 0.25)) + 0.028 * Math.sin(2 * ang + flowPhase) * e;
          return Math.min(hIn - 0.08, base);
        };

        const basePts2 = [];
        const topPts2 = [];
        const innerHiPts2 = [];
        let minSx = Infinity, maxSx = -Infinity, minSy = Infinity, maxSy = -Infinity;
        for (let ia = 0; ia < nAng; ia++) {
          const a = (ia / nAng) * Math.PI * 2;
          const r = fluidRadius(a);
          const bx = shiftX + Math.cos(a) * r;
          const bz = shiftZ + Math.sin(a) * r;
          const pBase = proj(bx, ySub + 0.014, bz);
          const pTop = proj(shiftX + Math.cos(a) * r * 0.93, ySub + 0.058, shiftZ + Math.sin(a) * r * 0.93);
          const pHi = proj(shiftX + Math.cos(a) * r * 0.72, ySub + 0.064, shiftZ + Math.sin(a) * r * 0.72);
          basePts2.push(pBase);
          topPts2.push(pTop);
          innerHiPts2.push(pHi);
          if (pBase.sx < minSx) minSx = pBase.sx;
          if (pBase.sx > maxSx) maxSx = pBase.sx;
          if (pBase.sy < minSy) minSy = pBase.sy;
          if (pBase.sy > maxSy) maxSy = pBase.sy;
        }
        const cPool = proj(shiftX, ySub + 0.04, shiftZ);

        const traceClosed = (pts) => {
          ctx.beginPath();
          ctx.moveTo(pts[0].sx, pts[0].sy);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
          ctx.closePath();
        };

        items.push({
          z: cPool.z + 0.26,
          draw: () => {
            ctx.save();
            // (a) Soft contact shadow beneath the thick convex liquid-metal meniscus
            ctx.save();
            ctx.translate(1.2, 2.8);
            traceClosed(basePts2);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
            ctx.fill();
            ctx.restore();

            // (b) Rounded metallic meniscus rim wall (gives unmistakable liquid thickness & surface tension!)
            traceClosed(basePts2);
            const rimGrad = ctx.createLinearGradient(minSx, minSy, maxSx, maxSy);
            rimGrad.addColorStop(0.0, '#d8e1ec');
            rimGrad.addColorStop(0.32, '#8b9aaf');
            rimGrad.addColorStop(0.65, '#f1f5f9');
            rimGrad.addColorStop(1.0, '#475569');
            ctx.fillStyle = rimGrad;
            ctx.fill();
            ctx.strokeStyle = 'rgba(51, 65, 85, 0.78)';
            ctx.lineWidth = 1.25;
            ctx.stroke();

            // (c) Glossy mirror-silver EGaIn continuous top surface (chrome studio reflection)
            traceClosed(topPts2);
            const sweep = 0.08 * Math.sin(wt * 0.9) * e;
            const chromeGrad = ctx.createLinearGradient(minSx, minSy, maxSx, maxSy);
            chromeGrad.addColorStop(0.0, '#f8fafc');
            chromeGrad.addColorStop(Math.max(0.12, Math.min(0.40, 0.26 + sweep)), '#cbd5e1');
            chromeGrad.addColorStop(Math.max(0.42, Math.min(0.66, 0.52 + sweep)), '#ffffff');
            chromeGrad.addColorStop(0.78, '#b8c5d4');
            chromeGrad.addColorStop(1.0, '#e2e8f0');
            ctx.fillStyle = chromeGrad;
            ctx.fill();

            // Subtle white specular rim catch-light along top shoulder of the liquid meniscus
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.lineWidth = 1.4;
            ctx.stroke();

            // (d) Refined surface-current J(r) cyan-teal standing shimmer on the liquid sheet when live
            if (e > 0.05) {
              ctx.save();
              traceClosed(topPts2);
              ctx.clip();
              const cxR = cPool.sx + Math.sin(wt * 1.1) * 8;
              const cyR = cPool.sy + Math.cos(wt * 1.1) * 5;
              const rad = Math.max(12, (maxSx - minSx) * 0.48);
              const jGrad = ctx.createRadialGradient(cxR, cyR, 2, cPool.sx, cPool.sy, rad);
              jGrad.addColorStop(0.0, `rgba(20, 184, 166, ${(0.24 * e).toFixed(2)})`);
              jGrad.addColorStop(0.45, `rgba(56, 189, 248, ${(0.12 * e).toFixed(2)})`);
              jGrad.addColorStop(1.0, 'rgba(20, 184, 166, 0)');
              ctx.fillStyle = jGrad;
              ctx.fillRect(minSx - 4, minSy - 4, (maxSx - minSx) + 8, (maxSy - minSy) + 8);
              ctx.restore();
            }

            // (e) Soft mirror-like dome specular reflection patch on top of liquid pool
            traceClosed(innerHiPts2);
            const domeGrad = ctx.createRadialGradient(
              cPool.sx - (maxSx - minSx) * 0.14,
              cPool.sy - (maxSy - minSy) * 0.16,
              2,
              cPool.sx,
              cPool.sy,
              Math.max(10, (maxSx - minSx) * 0.42)
            );
            domeGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.72)');
            domeGrad.addColorStop(0.52, 'rgba(241, 245, 249, 0.22)');
            domeGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = domeGrad;
            ctx.fill();

            ctx.restore();
          },
        });

        // 6. Crystal-clear beveled optical quartz/acrylic top viewing window over the sealed liquid chamber
        const yGlass = yRim + 0.032;
        addQuad(items, proj, ctx, [
          [-hIn, yGlass, -hIn], [hIn, yGlass, -hIn], [hIn, yGlass, hIn], [-hIn, yGlass, hIn],
        ], 'rgba(235, 246, 255, 0.12)', 'rgba(203, 224, 240, 0.68)', 1.3, -0.02);
        addLine(items, proj, ctx, [-hIn + 0.14, yGlass + 0.002, hIn - 0.22], [hIn - 0.36, yGlass + 0.002, -hIn + 0.14],
          'rgba(255, 255, 255, 0.34)', 3.0, -0.04);

        // 7. Focused holographic beam rising smoothly off the morphing liquid-metal continuous aperture
        if (e > 0.04) {
          const steerX = Math.sin(flowPhase * 0.85) * 0.36;
          const steerZ = Math.cos(flowPhase * 0.85) * 0.26;
          const norm = Math.hypot(steerX, 1.0, steerZ);
          addBeamLobe(items, proj, ctx,
            [shiftX, yGlass + 0.03, shiftZ],
            [steerX / norm, 1.0 / norm, steerZ / norm],
            1.36 * (0.35 + 0.65 * e),
            0.25 * (0.35 + 0.65 * e),
            `rgba(20, 184, 166, ${(0.22 * e).toFixed(2)})`,
            `rgba(14, 165, 233, ${(0.54 * e).toFixed(2)})`,
            -0.42, 4.4);
          addArrow3D(items, proj, ctx,
            [shiftX, yGlass + 0.03, shiftZ],
            [shiftX + (steerX / norm) * 1.44 * e, yGlass + 0.03 + (1.0 / norm) * 1.44 * e, shiftZ + (steerZ / norm) * 1.44 * e],
            `rgba(15, 118, 110, ${(0.92 * e).toFixed(2)})`, 2.2, 6.4, -0.58);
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

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 19: LTCC 陶瓷贴片天线 — NO.180 多层低温共烧陶瓷贴片天线
    //   绿色评估板 + 净空区 + 半透明陶瓷体内部 3D 螺旋银钯电极 + CPW 馈线与 SMA + 全向环形波前！
    // ════════════════════════════════════════════════════════════════════════
    '180': {
      yaw0: 0.62,
      pitch0: -0.52,
      yawSwing: 0.24,
      swingRate: 0.36,
      dist: 4.55,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `2.45 GHz LTCC 陶瓷贴片 · εr≈20 三维螺旋缩尺 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.34, 0, 2.05, 1.38, 0.08);

        const yPcb = -0.18;
        // 1. Matte-green RF evaluation PCB + ground clearance keepout outline + gold CPW feed + SMA port
        addBox(items, proj, ctx, 0, yPcb, 0, 2.40, 0.10, 1.56, PCB_DARK, 'rgba(15,41,34,0.62)', 1.55);
        // Copper-free keepout region around LTCC chip on left half
        const yTop = yPcb + 0.056;
        addQuad(items, proj, ctx, [
          [-1.08, yTop, -0.56], [-0.14, yTop, -0.56], [-0.14, yTop, 0.56], [-1.08, yTop, 0.56],
        ], 'rgba(34, 110, 74, 0.72)', 'rgba(241, 245, 249, 0.85)', 1.5, 0.92);
        // Gold 50-ohm CPW feed line + pi-network 0402 SMD pads + right-edge gold SMA connector
        addQuad(items, proj, ctx, [
          [-0.22, yTop + 0.004, -0.07], [1.14, yTop + 0.004, -0.07],
          [1.14, yTop + 0.004, 0.07], [-0.22, yTop + 0.004, 0.07],
        ], 'rgba(232, 192, 92, 0.95)', 'rgba(146, 64, 14, 0.50)', 0.7, 0.76);
        // Miniature 0402 pi-network matching components
        for (const [mx, mz] of [[0.22, 0], [0.46, 0.16], [0.46, -0.16]]) {
          addBox(items, proj, ctx, mx, yTop + 0.028, mz, 0.11, 0.05, 0.07, [148, 120, 96], 'rgba(51,65,85,0.55)', 0.52);
        }
        // Gold SMA edge connector on right edge
        addBox(items, proj, ctx, 1.20, yPcb + 0.03, 0, 0.14, 0.20, 0.24, BRASS_RAW, 'rgba(113,63,18,0.62)', 0.72);
        addCylX(items, proj, ctx, 1.27, 1.54, yPcb + 0.03, 0, 0.09, 10, GOLD_PATCH, 'rgba(113,63,18,0.62)', 0.65, true);

        // 2. Cream-white translucent LTCC SMD ceramic chip body + silver metallized end terminations
        const cx = -0.60, cz = 0;
        const yChip = yTop + 0.14;
        addBox(items, proj, ctx, cx - 0.36, yChip, cz, 0.11, 0.28, 0.44, ALU_LIGHT, 'rgba(71,85,105,0.58)', 0.42);
        addBox(items, proj, ctx, cx + 0.36, yChip, cz, 0.11, 0.28, 0.44, ALU_LIGHT, 'rgba(71,85,105,0.58)', 0.42);
        // Translucent high-er ceramic body cutaway so internal 3D helical electrode shines through!
        addQuad(items, proj, ctx, [
          [cx - 0.30, yTop + 0.02, cz - 0.21], [cx + 0.30, yTop + 0.02, cz - 0.21],
          [cx + 0.30, yTop + 0.27, cz - 0.21], [cx - 0.30, yTop + 0.27, cz - 0.21],
        ], 'rgba(248, 244, 232, 0.56)', 'rgba(148, 163, 184, 0.65)', 1.0, 0.26);
        addQuad(items, proj, ctx, [
          [cx - 0.30, yTop + 0.27, cz - 0.21], [cx + 0.30, yTop + 0.27, cz - 0.21],
          [cx + 0.30, yTop + 0.27, cz + 0.21], [cx - 0.30, yTop + 0.27, cz + 0.21],
        ], 'rgba(248, 244, 232, 0.42)', 'rgba(148, 163, 184, 0.65)', 1.0, 0.18);

        // 3. Internal 3D stacked silver-palladium helical meander coil carrying live standing current!
        const turns = 42;
        for (let i = 0; i < turns; i++) {
          const t0 = i / turns, t1 = (i + 1) / turns;
          const a0 = t0 * Math.PI * 10, a1 = t1 * Math.PI * 10;
          const x0 = cx - 0.28 + t0 * 0.56, x1 = cx - 0.28 + t1 * 0.56;
          const p0 = [x0, yChip + Math.sin(a0) * 0.085, cz + Math.cos(a0) * 0.14];
          const p1 = [x1, yChip + Math.sin(a1) * 0.085, cz + Math.cos(a1) * 0.14];
          const cur = Math.sin(t0 * Math.PI) * Math.cos(wt * 1.4 - t0 * 2.2);
          const col = e > 0.05
            ? (cur >= 0 ? `rgba(20, 184, 166, ${(0.45 + 0.50 * Math.abs(cur) * e).toFixed(2)})`
                        : `rgba(245, 158, 11, ${(0.45 + 0.50 * Math.abs(cur) * e).toFixed(2)})`)
            : 'rgba(148, 163, 184, 0.92)';
          addLine(items, proj, ctx, p0, p1, col, 2.4, 0.30);
        }

        // 4. Expanding quasi-omnidirectional 2.4 GHz radiation wavefront rings around the LTCC chip
        if (e > 0.05) {
          for (let w = 0; w < 3; w++) {
            const ph = (elapsed * 0.58 + w / 3) % 1;
            const r = 0.35 + ph * 1.15;
            const alpha = Math.sin(ph * Math.PI) * 0.62 * e;
            for (let s = 0; s < 24; s++) {
              const a0 = (s / 24) * Math.PI * 2, a1 = ((s + 1) / 24) * Math.PI * 2;
              addLine(items, proj, ctx,
                [cx + Math.cos(a0) * r, yChip + 0.12 + Math.sin(a0) * 0.16, cz + Math.sin(a0) * r],
                [cx + Math.cos(a1) * r, yChip + 0.12 + Math.sin(a1) * 0.16, cz + Math.sin(a1) * r],
                `rgba(14, 165, 233, ${alpha.toFixed(2)})`, 1.7, -0.25);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 20: 机载 VICTS 平板阵 — NO.181 机载变倾角连续横向枝节平板阵 (VICTS)
    //   精确对齐 ThinKom 官方 5 层爆炸构型：黑底板 → 铝馈电盘 → 双层平行直线 CTS 相对旋转圆盘 → 顶部黑环 + 真时延扫束！
    // ════════════════════════════════════════════════════════════════════════
    '181': {
      yaw0: 0.56,
      pitch0: -0.44,
      yawSwing: 0.18,
      swingRate: 0.30,
      dist: 4.95,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed, deg }) => {
        const az = Math.round(((elapsed * 36) % 360));
        return `ThinKom VICTS · 平行直线 CTS 双圆盘相对旋转 ${az}° · 真时延扫束 · ωt = ${deg}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.84, 0, 2.05, 1.50, 0.08);

        const segs = 28;
        const rotA = elapsed * 0.62 * e;
        const rotB = -elapsed * 0.44 * e;
        const R = 0.96;

        // 1. Bottom matte-black square baseplate with circular bearing track & keyhole aperture
        const y0 = -0.74;
        addBox(items, proj, ctx, 0, y0, 0, 2.04, 0.045, 2.04, BLACK_ANO, 'rgba(15,23,42,0.72)', 1.95);
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          addLine(items, proj, ctx,
            [Math.cos(a0) * 0.78, y0 + 0.03, Math.sin(a0) * 0.78],
            [Math.cos(a1) * 0.78, y0 + 0.03, Math.sin(a1) * 0.78],
            'rgba(100, 116, 139, 0.75)', 1.6, 1.65);
        }

        // Helper for exploded circular platter ring + face
        const drawPlatter = (y, rOuter, rFace, faceRgb, ringRgb, zBias, ctsAngle) => {
          const ringPts = [];
          const facePts = [];
          for (let i = 0; i < segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            ringPts.push([Math.cos(a) * rOuter, y, Math.sin(a) * rOuter]);
            facePts.push([Math.cos(a) * rFace, y + 0.012, Math.sin(a) * rFace]);
          }
          addShadedQuad(items, proj, ctx, ringPts, ringRgb, 'rgba(71,85,105,0.62)', 0.9, zBias + 0.08, 0.76, 1.12);
          addShadedQuad(items, proj, ctx, facePts, faceRgb, 'rgba(120,80,35,0.48)', 0.8, zBias, 0.78, 1.15);
          // Fine straight PARALLEL Continuous Transverse Stub (CTS) linear grooves across the platter!
          if (ctsAngle !== null) {
            const ca = Math.cos(ctsAngle), sa = Math.sin(ctsAngle);
            for (let s = -7; s <= 7; s++) {
              const u = s * (rFace / 7.8);
              const half = Math.sqrt(Math.max(0, (rFace - 0.04) * (rFace - 0.04) - u * u));
              if (half < 0.08) continue;
              const x0 = -half * ca - u * sa, z0 = -half * sa + u * ca;
              const x1 = half * ca - u * sa, z1 = half * sa + u * ca;
              addLine(items, proj, ctx, [x0, y + 0.018, z0], [x1, y + 0.018, z1],
                'rgba(146, 98, 42, 0.65)', 1.25, zBias - 0.05);
            }
          }
        };

        // 2. Lower brushed-aluminum corporate parallel-plate feed platter
        drawPlatter(-0.38, R, R - 0.14, [218, 224, 232], ALU, 1.35, null);

        // 3. Middle variable-inclination tan-gold platter with rotating parallel straight CTS grooves
        drawPlatter(-0.04, R, R - 0.13, [224, 186, 120], ALU_LIGHT, 0.95, rotB);

        // 4. Upper radiating tan-gold platter with counter-rotating parallel straight CTS grooves
        drawPlatter(0.30, R, R - 0.13, [232, 194, 128], ALU_LIGHT, 0.55, rotA);

        // 5. Top matte-black anodized cylindrical mounting collar ring
        const yCol = 0.60;
        const rCol = R - 0.06;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * rCol, yCol - 0.10, Math.sin(a0) * rCol],
            [Math.cos(a1) * rCol, yCol - 0.10, Math.sin(a1) * rCol],
            [Math.cos(a1) * rCol, yCol + 0.06, Math.sin(a1) * rCol],
            [Math.cos(a0) * rCol, yCol + 0.06, Math.sin(a0) * rCol],
          ], BLACK_ANO, 'rgba(15,23,42,0.58)', 0.5, 0.28);
        }

        // 6. Steered Ku/Ka-band true-time-delay pencil beam tracking satellite via platter relative rotation!
        if (e > 0.05) {
          const tilt = 0.42;
          const bx = Math.cos(rotA - rotB) * tilt, bz = Math.sin(rotA - rotB) * tilt;
          const bn = Math.hypot(bx, 1.0, bz);
          addBeamLobe(items, proj, ctx,
            [0, yCol + 0.05, 0], [bx / bn, 1.0 / bn, bz / bn],
            1.28 * (0.35 + 0.65 * e), 0.21 * (0.35 + 0.65 * e),
            `rgba(14, 165, 233, ${(0.24 * e).toFixed(2)})`,
            `rgba(15, 118, 110, ${(0.58 * e).toFixed(2)})`, -0.45, 5.2);
          addArrow3D(items, proj, ctx,
            [0, yCol + 0.05, 0],
            [(bx / bn) * 1.36 * e, yCol + 0.05 + (1.0 / bn) * 1.36 * e, (bz / bn) * 1.36 * e],
            `rgba(15, 118, 110, ${(0.92 * e).toFixed(2)})`, 2.2, 6.4, -0.58);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 21: 火星立方星反射阵 — NO.182 NASA MarCO 火星立方星折叠平板反射阵
    //   精确对齐 NASA JPL 飞行件：底部金色 MLI 6U 立方星 + 侧翼太阳帆 + 后缘直立三片微带方片反射阵 + 星顶翻折平面微带馈源板！
    // ════════════════════════════════════════════════════════════════════════
    '182': {
      yaw0: 0.48,
      pitch0: -0.36,
      yawSwing: 0.22,
      swingRate: 0.32,
      dist: 5.05,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ deg }) => `8.4 GHz NASA MarCO 火星立方星反射阵 · 平面馈源照亮三片方片阵 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.78, 0, 2.25, 1.25, 0.07);

        // 1. Horizontal 6U CubeSat spacecraft bus wrapped in gold Kapton MLI foil + left deployed solar wing
        const yBus = -0.46;
        addBox(items, proj, ctx, 0, yBus, 0.28, 1.18, 0.36, 0.84, [212, 152, 42], 'rgba(113,63,18,0.65)', 0.92);
        // Front silver avionics/patch panel face on +z side of bus
        addBox(items, proj, ctx, 0, yBus, 0.71, 0.98, 0.28, 0.02, ALU_LIGHT, 'rgba(51,65,85,0.62)', 0.72);
        // Deployed dark-blue solar panel wing extending to the left (-x)
        addShadedQuad(items, proj, ctx, [
          [-0.60, yBus + 0.06, 0.02], [-1.34, yBus - 0.06, 0.14],
          [-1.34, yBus - 0.06, 0.64], [-0.60, yBus + 0.06, 0.54],
        ], [26, 62, 108], 'rgba(15,23,42,0.72)', 1.0, 1.05);

        // 2. Upright 3-panel hinged X-band reflectarray mounted along the rear long edge (-z) of the CubeSat!
        const zArr = -0.18;
        const yArr = 0.38;
        const pH = 1.16;
        const panels = [
          { cx: -0.76, w: 0.70 },
          { cx: 0.00, w: 0.78 },
          { cx: 0.76, w: 0.70 },
        ];
        for (const pan of panels) {
          addBox(items, proj, ctx, pan.cx, yArr, zArr, pan.w, pH, 0.045, [244, 238, 222], 'rgba(100,116,139,0.58)', 0.65);
        }
        // Small silver micro-hinges joining the 3 panels + bus bottom edge
        for (const hx of [-0.40, 0.40]) {
          for (const hy of [-0.26, 0.34]) {
            addBox(items, proj, ctx, hx, yArr + hy, zArr + 0.028, 0.09, 0.12, 0.03, ALU_LIGHT, 'rgba(51,65,85,0.65)', 0.45);
          }
        }
        // Dense orange-copper variable-size square microstrip Fresnel phase-shifting patches on the +z face!
        for (let ix = -5; ix <= 5; ix++) {
          for (let iy = -3; iy <= 3; iy++) {
            const px = ix * 0.19;
            const py = yArr + iy * 0.15;
            if (Math.abs(Math.abs(px) - 0.40) < 0.05) continue;
            const distR = Math.hypot(px, py - yArr);
            const sz = 0.042 + 0.024 * (0.5 + 0.5 * Math.cos(distR * 6.8));
            addShadedQuad(items, proj, ctx, [
              [px - sz, py - sz, zArr + 0.03], [px + sz, py - sz, zArr + 0.03],
              [px + sz, py + sz, zArr + 0.03], [px - sz, py + sz, zArr + 0.03],
            ], [216, 118, 48], 'rgba(146,64,14,0.40)', 0.4, 0.36, 0.82, 1.18);
          }
        }

        // 3. Authentic flip-up flat rectangular silver-white planar microstrip feed panel on the CubeSat top deck!
        const fBotZ = 0.52, fTopZ = 0.42;
        const fBotY = yBus + 0.18, fTopY = yBus + 0.56;
        addShadedQuad(items, proj, ctx, [
          [-0.14, fBotY, fBotZ], [0.14, fBotY, fBotZ],
          [0.14, fTopY, fTopZ], [-0.14, fTopY, fTopZ],
        ], [234, 238, 244], 'rgba(71,85,105,0.72)', 1.1, 0.22);
        const feedCenter = [0, (fBotY + fTopY) * 0.5, (fBotZ + fTopZ) * 0.5 - 0.02];

        // 4. Spherical illumination rays from flip-up planar feed -> collimated 8.4 GHz deep-space pencil beam (+z)!
        if (e > 0.05) {
          for (const [tx, ty] of [[-0.78, 0.72], [0, 0.80], [0.78, 0.72], [-0.72, 0.08], [0.72, 0.08]]) {
            addLine(items, proj, ctx, feedCenter, [tx, ty, zArr + 0.04],
              `rgba(245, 158, 11, ${(0.56 * e).toFixed(2)})`, 1.4, -0.10, [4, 4]);
          }
          addBeamLobe(items, proj, ctx,
            [0, yArr + 0.08, zArr + 0.06], [0, 0.24, 0.97],
            1.42 * (0.35 + 0.65 * e), 0.22 * (0.35 + 0.65 * e),
            `rgba(245, 158, 11, ${(0.22 * e).toFixed(2)})`,
            `rgba(14, 165, 233, ${(0.56 * e).toFixed(2)})`, -0.45, 5.5);
          addArrow3D(items, proj, ctx,
            [0, yArr + 0.08, zArr + 0.06],
            [0, yArr + 0.08 + 0.36 * e, zArr + 0.06 + 1.48 * e],
            `rgba(180, 83, 9, ${(0.92 * e).toFixed(2)})`, 2.2, 6.4, -0.58);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 22: 探地雷达屏蔽领结 — NO.183 探地雷达电阻渐变加载屏蔽领结天线 (Wu–King)
    //   铝屏蔽腔 + 黑色角锥吸波海绵 + 分段铜领结 + 径向贴片电阻锥削加载 + 无振铃超宽带脉冲波前！
    // ════════════════════════════════════════════════════════════════════════
    '183': {
      yaw0: 0.54,
      pitch0: -0.60,
      yawSwing: 0.20,
      swingRate: 0.34,
      dist: 4.80,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ deg }) => `GPR Wu-King 电阻锥削加载 · 消除末端振铃拖尾 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.44, 0, 2.20, 1.62, 0.08);

        const yCav = -0.18;
        const W = 2.16, D = 1.58, H = 0.36;
        // 1. CNC aluminum shielding cavity walls + dark-charcoal RF absorber lining inside!
        addBox(items, proj, ctx, 0, yCav - H * 0.5, 0, W, 0.06, D, ALU, 'rgba(71,85,105,0.52)', 1.95);
        addBox(items, proj, ctx, -W * 0.5 + 0.06, yCav, 0, 0.12, H, D, ALU_LIGHT, 'rgba(71,85,105,0.52)', 1.25);
        addBox(items, proj, ctx, W * 0.5 - 0.06, yCav, 0, 0.12, H, D, ALU_LIGHT, 'rgba(71,85,105,0.52)', 1.25);
        addBox(items, proj, ctx, 0, yCav, -D * 0.5 + 0.06, W - 0.24, H, 0.12, ALU_LIGHT, 'rgba(71,85,105,0.52)', 1.25);
        addBox(items, proj, ctx, 0, yCav, D * 0.5 - 0.06, W - 0.24, H, 0.12, ALU_LIGHT, 'rgba(71,85,105,0.52)', 1.25);

        // Inner dark absorber border strip + cream Rogers RF PCB holding the Wu-King bow-tie
        const yPcb = yCav + 0.02;
        addBox(items, proj, ctx, 0, yPcb - 0.04, 0, W - 0.28, 0.18, D - 0.28, BLACK_ANO, 'rgba(15,23,42,0.68)', 1.45);
        addBox(items, proj, ctx, 0, yPcb + 0.06, 0, W - 0.56, 0.04, D - 0.54, [238, 232, 208], 'rgba(100,116,139,0.55)', 0.92);

        // Gold SMA + central coaxial balun feed on rear wall
        addCylZ_inline: {
          addBox(items, proj, ctx, 0, yPcb + 0.08, D * 0.5 + 0.04, 0.14, 0.14, 0.14, GOLD_PATCH, 'rgba(113,63,18,0.65)', 0.85);
          addLine(items, proj, ctx, [0, yPcb + 0.09, D * 0.5 - 0.05], [0, yPcb + 0.09, 0.04], 'rgba(214, 158, 66, 0.95)', 3.2, 0.52);
        }

        // 2. Concentrically segmented copper bow-tie flares + radial rows of SMD Wu-King chip resistors!
        const yCu = yPcb + 0.086;
        const segs = 6;
        for (const side of [-1, 1]) {
          for (let k = 0; k < segs; k++) {
            const u0 = 0.06 + (k / segs) * 0.66;
            const u1 = 0.06 + ((k + 0.78) / segs) * 0.66;
            const z0 = u0 * 0.58, z1 = u1 * 0.58;
            // Traveling-wave pulse along bow-tie arms damped cleanly to 0 at outer edge (Wu-King taper!)
            const env = Math.pow(1 - k / segs, 1.15);
            const pulse = 0.5 + 0.5 * Math.cos(k * 0.9 - wt * 1.8);
            const rgb = e > 0.05
              ? [Math.round(212 + 38 * pulse * env * e), Math.round(134 + 62 * pulse * env * e), Math.round(86 - 30 * pulse * env * e)]
              : COPPER_PLATE;
            addShadedQuad(items, proj, ctx, [
              [side * u0, yCu, -z0], [side * u1, yCu, -z1],
              [side * u1, yCu, z1], [side * u0, yCu, z0],
            ], rgb, 'rgba(120,53,15,0.48)', 0.6, 0.55, 0.78, 1.16);
            // Black precision SMD chip resistor bridging the radial gap between copper segments
            if (k < segs - 1) {
              const um = (u1 + 0.06 + ((k + 1) / segs) * 0.66) * 0.5;
              addBox(items, proj, ctx, side * um, yCu + 0.016, 0, 0.045, 0.025, 0.06, MOTOR_BLK, 'rgba(15,23,42,0.8)', 0.42);
            }
          }
        }

        // 3. Clean ring-free UWB monocycle impulse wavefront radiating cleanly upward out of the shielded cavity!
        if (e > 0.05) {
          for (let w = 0; w < 3; w++) {
            const ph = (elapsed * 0.65 + w / 3) % 1;
            const yy = yCu + 0.14 + ph * 1.15;
            const rx = 0.34 + ph * 0.62, rz = 0.24 + ph * 0.45;
            const alpha = Math.sin(ph * Math.PI) * 0.78 * e;
            for (let s = 0; s < 22; s++) {
              const a0 = (s / 22) * Math.PI * 2, a1 = ((s + 1) / 22) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rx, yy, Math.sin(a0) * rz],
                [Math.cos(a1) * rx, yy, Math.sin(a1) * rz],
                `rgba(20, 184, 166, ${alpha.toFixed(2)})`, 2.0, -0.35);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 23: 太赫兹光电导开关 — NO.184 太赫兹光电导开关天线 (PCA / Auston Switch)
    //   黄铜圆形光学底座 + LT-GaAs 芯片 + 金 H 形微缝电极 + 显微物镜射出飞秒红激光脉冲 + 单周期太赫兹波！
    // ════════════════════════════════════════════════════════════════════════
    '184': {
      yaw0: 0.52,
      pitch0: -0.48,
      yawSwing: 0.22,
      swingRate: 0.34,
      dist: 4.70,
      hudColor: 'rgba(190, 24, 93, 0.94)',
      hudText: ({ deg }) => `0.1–4 THz 光电导开关 · 飞秒激光激发超快光电流 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.44, 0, 1.95, 1.50, 0.08);

        const yBase = -0.22;
        const R = 1.02;
        const segs = 28;
        // 1. Brushed-brass circular optical fixture mount + side gold SMA bias port
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * R, yBase - 0.14, Math.sin(a0) * R],
            [Math.cos(a1) * R, yBase - 0.14, Math.sin(a1) * R],
            [Math.cos(a1) * R, yBase + 0.06, Math.sin(a1) * R],
            [Math.cos(a0) * R, yBase + 0.06, Math.sin(a0) * R],
          ], BRASS_RAW, 'rgba(113,63,18,0.45)', 0.5, 1.45);
        }
        const topDisk = [];
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          topDisk.push([Math.cos(a) * R, yBase + 0.06, Math.sin(a) * R]);
        }
        addShadedQuad(items, proj, ctx, topDisk, BRASS_RAW, 'rgba(113,63,18,0.52)', 0.8, 1.20, 0.72, 1.15);
        addCylX(items, proj, ctx, R - 0.02, R + 0.24, yBase - 0.04, 0.22, 0.09, 10, GOLD_PATCH, 'rgba(113,63,18,0.65)', 0.85, true);

        // 2. Dark metallic-grey square LT-GaAs semiconductor chip + gold stripline H-dipole with 5 µm Auston gap
        const yChip = yBase + 0.11;
        addBox(items, proj, ctx, 0, yChip, 0, 0.96, 0.09, 0.96, [118, 128, 140], 'rgba(30,41,59,0.68)', 0.72);
        const yAu = yChip + 0.052;
        // Twin tapered gold bias striplines meeting at microscopic central photoconductive gap
        for (const sgn of [-1, 1]) {
          addShadedQuad(items, proj, ctx, [
            [-0.46, yAu, sgn * 0.12], [-0.14, yAu, sgn * 0.12],
            [-0.03, yAu, sgn * 0.03], [-0.03, yAu, sgn * 0.07],
            [-0.14, yAu, sgn * 0.18], [-0.46, yAu, sgn * 0.18],
          ], GOLD_PATCH, 'rgba(146,64,14,0.45)', 0.5, 0.45);
          addShadedQuad(items, proj, ctx, [
            [0.46, yAu, sgn * 0.12], [0.14, yAu, sgn * 0.12],
            [0.03, yAu, sgn * 0.03], [0.03, yAu, sgn * 0.07],
            [0.14, yAu, sgn * 0.18], [0.46, yAu, sgn * 0.18],
          ], GOLD_PATCH, 'rgba(146,64,14,0.45)', 0.5, 0.45);
        }

        // 3. Angled black anodized microscope objective lens firing focused crimson femtosecond laser onto gap!
        const objTip = [0.36, yAu + 0.72, -0.24];
        const objTop = [0.64, yAu + 1.24, -0.42];
        addLine(items, proj, ctx, objTop, objTip, 'rgba(24, 28, 36, 0.96)', 20, -0.15);
        addLine(items, proj, ctx, objTop, objTip, 'rgba(71, 85, 105, 0.55)', 6, -0.18);
        // Focused ruby-red femtosecond optical pump beam descending straight to Auston gap [0, yAu, 0]
        const flash = 0.65 + 0.35 * Math.sin(wt * 2.2);
        addLine(items, proj, ctx, objTip, [0, yAu + 0.01, 0], `rgba(225, 29, 72, ${(0.88 * flash).toFixed(2)})`, 2.6, -0.28);
        addLine(items, proj, ctx, objTip, [0, yAu + 0.01, 0], `rgba(255, 200, 215, ${(0.70 * flash).toFixed(2)})`, 1.0, -0.32);
        const gp = proj(0, yAu + 0.01, 0);
        items.push({ z: gp.z - 0.34, draw: () => drawSphere(ctx, gp, (0.042 + 0.016 * flash * e) * gp.s, [244, 63, 94]) });

        // 4. Expanding single-cycle broadband Terahertz electromagnetic pulse rings launched from gap!
        if (e > 0.05) {
          for (let w = 0; w < 3; w++) {
            const ph = (elapsed * 0.72 + w / 3) % 1;
            const r = 0.14 + ph * 0.92;
            const alpha = Math.sin(ph * Math.PI) * 0.76 * e;
            for (let s = 0; s < 24; s++) {
              const a0 = (s / 24) * Math.PI * 2, a1 = ((s + 1) / 24) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * r, yAu + 0.08 + ph * 0.56, Math.sin(a0) * r],
                [Math.cos(a1) * r, yAu + 0.08 + ph * 0.56, Math.sin(a1) * r],
                `rgba(14, 165, 233, ${alpha.toFixed(2)})`, 1.9, -0.36);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 24: 透反一体超表面 — NO.185 透反一体全空间智能超表面 (STAR-RIS)
    //   直立半透明翡翠石英双面惠更斯超表面 + 铝底座 + 入射波同时分裂为独立可控反射波束与透射波束 (360° 全空间)！
    // ════════════════════════════════════════════════════════════════════════
    '185': {
      yaw0: 1.12,
      pitch0: -0.20,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 3.95,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `STAR-RIS 透反一体全空间 · 独立调控反射 R + 透射 T 双波束 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.68, 0, 2.00, 1.38, 0.08);

        const yBase = -0.58;
        // 1. Minimal brushed-aluminum laboratory pedestal & twin side clamp rails
        addBox(items, proj, ctx, 0, yBase, 0, 0.42, 0.08, 1.76, ALU_LIGHT, 'rgba(71,85,105,0.52)', 1.25);
        addBox(items, proj, ctx, 0, yBase + 0.38, -0.78, 0.14, 0.72, 0.08, ALU, 'rgba(71,85,105,0.52)', 0.80);
        addBox(items, proj, ctx, 0, yBase + 0.38, 0.78, 0.14, 0.72, 0.08, ALU, 'rgba(71,85,105,0.52)', 0.80);
        // Bottom dark-green FPGA bias control header strip
        addBox(items, proj, ctx, 0, yBase + 0.12, 0, 0.12, 0.14, 0.54, PCB_DARK, 'rgba(15,41,34,0.72)', 0.58);

        // 2. Upright semi-translucent pale-emerald quartz STAR-RIS dielectric panel + 6x6 Huygens gold split-ring array!
        const yMid = 0.16;
        const pH = 1.38, pW = 1.44;
        addQuad(items, proj, ctx, [
          [0, yMid - pH * 0.5, -pW * 0.5], [0, yMid + pH * 0.5, -pW * 0.5],
          [0, yMid + pH * 0.5, pW * 0.5], [0, yMid - pH * 0.5, pW * 0.5],
        ], 'rgba(167, 243, 208, 0.28)', 'rgba(16, 185, 129, 0.58)', 1.6, 0.35);

        const G = 6;
        const span = 1.16;
        const step = span / G;
        for (let iy = 0; iy < G; iy++) {
          for (let iz = 0; iz < G; iz++) {
            const cy = yMid - span * 0.5 + (iy + 0.5) * step;
            const cz = -span * 0.5 + (iz + 0.5) * step;
            const ph = 0.5 + 0.5 * Math.sin(iy * 0.65 + iz * 0.75 - wt * 1.4);
            const r = step * 0.32;
            const rgb = e > 0.05
              ? [Math.round(224 - 110 * ph * e), Math.round(186 + 15 * ph * e), Math.round(86 + 100 * ph * e)]
              : GOLD_PATCH;
            // Dual-sided Huygens gold unit cell ring + black SMD PIN diode chip
            addShadedQuad(items, proj, ctx, [
              [0.018, cy - r, cz - r], [0.018, cy + r, cz - r],
              [0.018, cy + r, cz + r], [0.018, cy - r, cz + r],
            ], rgb, 'rgba(120,53,15,0.45)', 0.5, 0.24, 0.80, 1.15);
            const dp = proj(0.022, cy - r * 0.9, cz);
            items.push({ z: dp.z + 0.20, draw: () => drawSphere(ctx, dp, 0.018 * dp.s, MOTOR_BLK) });
          }
        }

        // 3. Full-space 360° beam splitting: Incident wave (left) -> Reflected beam (front-left, amber) + Transmitted beam (rear-right, teal-cyan)!
        if (e > 0.04) {
          const sweep = Math.sin(elapsed * 0.85) * 0.34;
          // Incoming wave arrow from front-left (-x)
          addArrow3D(items, proj, ctx,
            [-1.32, yMid + 0.36, -0.34], [-0.08, yMid + 0.04, -0.04],
            `rgba(100, 116, 139, ${(0.88 * e).toFixed(2)})`, 2.0, 6.0, -0.25);

          // Reflected beam (R) steered cleanly in front half-space (-x)
          const rDir = [-0.88, 0.26 + sweep * 0.6, 0.42];
          const rN = Math.hypot(...rDir);
          addBeamLobe(items, proj, ctx,
            [-0.04, yMid + 0.02, 0], [rDir[0] / rN, rDir[1] / rN, rDir[2] / rN],
            1.30 * (0.35 + 0.65 * e), 0.22 * (0.35 + 0.65 * e),
            `rgba(245, 158, 11, ${(0.22 * e).toFixed(2)})`,
            `rgba(217, 119, 6, ${(0.56 * e).toFixed(2)})`, -0.38, 4.8);
          addArrow3D(items, proj, ctx,
            [-0.04, yMid + 0.02, 0],
            [-0.04 + (rDir[0] / rN) * 1.38 * e, yMid + 0.02 + (rDir[1] / rN) * 1.38 * e, (rDir[2] / rN) * 1.38 * e],
            `rgba(180, 83, 9, ${(0.92 * e).toFixed(2)})`, 2.1, 6.2, -0.48);

          // Transmitted beam (T) simultaneously refracted into rear half-space (+x)!
          const tDir = [0.90, -0.18 - sweep * 0.6, 0.38];
          const tN = Math.hypot(...tDir);
          addBeamLobe(items, proj, ctx,
            [0.04, yMid + 0.02, 0], [tDir[0] / tN, tDir[1] / tN, tDir[2] / tN],
            1.34 * (0.35 + 0.65 * e), 0.22 * (0.35 + 0.65 * e),
            `rgba(20, 184, 166, ${(0.24 * e).toFixed(2)})`,
            `rgba(14, 165, 233, ${(0.58 * e).toFixed(2)})`, -0.38, 4.8);
          addArrow3D(items, proj, ctx,
            [0.04, yMid + 0.02, 0],
            [0.04 + (tDir[0] / tN) * 1.42 * e, yMid + 0.02 + (tDir[1] / tN) * 1.42 * e, (tDir[2] / tN) * 1.42 * e],
            `rgba(15, 118, 110, ${(0.94 * e).toFixed(2)})`, 2.1, 6.2, -0.48);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 25: 无源逆向反射 — NO.186 范阿塔无源逆向反射阵 (Van Atta Array)
    //   米色 Rogers PCB + 4 元嵌馈金贴片 + 外侧 1↔4 直通 45° 切角 U 形外环 + 内侧 2↔3 嵌套等长蛇形延迟线（单层零交叉）+ 广角来波自动原路弹回！
    // ════════════════════════════════════════════════════════════════════════
    '186': {
      yaw0: 0.36,
      pitch0: -0.72,
      yawSwing: 0.22,
      swingRate: 0.34,
      dist: 4.30,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ elapsed }) => {
        const theta = Math.round(Math.sin(elapsed * 0.75) * 38);
        return `范阿塔纯无源逆向反射 · 外直(1↔4)内曲(2↔3)等长零交叉 · θᵢ=${theta}° → θᵣ=${theta}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.44, 0, 2.26, 1.66, 0.07);

        const yPcb = -0.26;
        const ROGERS_CREAM = [234, 226, 206];
        const COPPER_GND = [194, 134, 86];
        // 1. Cream Rogers rectangular PCB + thin copper ground plane underside (larger zBias = further back in painter order)
        addBox(items, proj, ctx, 0, yPcb - 0.055, 0, 2.24, 0.032, 1.72, COPPER_GND, 'rgba(120,70,34,0.45)', 1.6);
        addBox(items, proj, ctx, 0, yPcb, 0, 2.24, 0.082, 1.72, ROGERS_CREAM, 'rgba(140,126,98,0.48)', 1.1);

        // 2. Four identical inset-fed gold microstrip patch radiators along upper-back row (matching cover 1:1)
        const yAu = yPcb + 0.048;
        const xs = [-0.75, -0.25, 0.25, 0.75];
        const zPatch = 0.50;
        const pw = 0.36, pd = 0.32;
        const notchW = 0.075, notchD = 0.095;
        const theta = Math.sin(elapsed * 0.75) * 0.62; // sweeping incident angle ±36°

        for (let i = 0; i < 4; i++) {
          const cx = xs[i];
          const ph = 0.5 + 0.5 * Math.sin(wt * 1.6 - i * 1.25 * Math.sin(theta));
          const col = e > 0.05
            ? [Math.round(236 + 15 * ph * e), Math.round(196 - 34 * ph * e), Math.round(92 - 20 * ph * e)]
            : GOLD_PATCH;
          addShadedQuad(items, proj, ctx, [
            [cx - pw * 0.5, yAu, zPatch - pd * 0.5],
            [cx + pw * 0.5, yAu, zPatch - pd * 0.5],
            [cx + pw * 0.5, yAu, zPatch + pd * 0.5],
            [cx - pw * 0.5, yAu, zPatch + pd * 0.5],
          ], col, 'rgba(146,96,18,0.68)', 0.95, 0.25, 0.78, 1.15);
          // Inset-feed dielectric notch cutout on lower-front center edge of patch
          addShadedQuad(items, proj, ctx, [
            [cx - notchW * 0.5, yAu + 0.002, zPatch - pd * 0.5 - 0.004],
            [cx + notchW * 0.5, yAu + 0.002, zPatch - pd * 0.5 - 0.004],
            [cx + notchW * 0.5, yAu + 0.002, zPatch - pd * 0.5 + notchD],
            [cx - notchW * 0.5, yAu + 0.002, zPatch - pd * 0.5 + notchD],
          ], ROGERS_CREAM, 'rgba(154,112,32,0.45)', 0.6, 0.20, 0.75, 1.0);
        }

        // 3. Strictly non-crossing, equal-length single-layer 50Ω gold microstrip interconnects:
        //    - Outer pair (P1↔P4): clean straight U-shaped perimeter trace with 45° mitered bends (ZERO meanders!)
        //    - Inner pair (P2↔P3): nested central 4-bottom-U / 3-top-U symmetrical serpentine meander (L_inner === L_outer!)
        const zFeed = zPatch - pd * 0.5 + notchD - 0.01;
        const outerPts = [
          [xs[0], zFeed],
          [xs[0], -0.52],
          [xs[0] + 0.14, -0.66],
          [xs[3] - 0.14, -0.66],
          [xs[3], -0.52],
          [xs[3], zFeed],
        ];
        // Symmetrical central serpentine between xs[1]=-0.25 and xs[2]=+0.25 (8 vertical legs, 4 bottom U-turns, 3 top U-turns)
        const zTopM = 0.10;
        const zBotM = -0.42;
        const mx = [-0.25, -0.178, -0.107, -0.036, 0.036, 0.107, 0.178, 0.25];
        const innerPts = [
          [mx[0], zFeed],
          [mx[0], zBotM], [mx[1], zBotM],
          [mx[1], zTopM], [mx[2], zTopM],
          [mx[2], zBotM], [mx[3], zBotM],
          [mx[3], zTopM], [mx[4], zTopM],
          [mx[4], zBotM], [mx[5], zBotM],
          [mx[5], zTopM], [mx[6], zTopM],
          [mx[6], zBotM], [mx[7], zBotM],
          [mx[7], zFeed],
        ];

        const traceCol = 'rgb(218, 170, 56)';
        const drawTrace = (pts, col, lw = 2.6) => {
          for (let k = 0; k < pts.length - 1; k++) {
            addLine(items, proj, ctx, [pts[k][0], yAu + 0.006, pts[k][1]], [pts[k + 1][0], yAu + 0.006, pts[k + 1][1]], col, lw, 0.14);
          }
        };
        drawTrace(outerPts, traceCol, 2.7);
        drawTrace(innerPts, traceCol, 2.5);

        // Helper to sample point along polyline at normalized arc-length fraction u in [0,1]
        const samplePath = (pts, u) => {
          let total = 0;
          const segs = [];
          for (let k = 0; k < pts.length - 1; k++) {
            const dx = pts[k + 1][0] - pts[k][0];
            const dz = pts[k + 1][1] - pts[k][1];
            const len = Math.hypot(dx, dz);
            segs.push(len);
            total += len;
          }
          let target = Math.max(0, Math.min(1, u)) * total;
          for (let k = 0; k < segs.length; k++) {
            if (target <= segs[k] || k === segs.length - 1) {
              const t = segs[k] > 1e-6 ? target / segs[k] : 0;
              return [
                pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t,
                pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t,
              ];
            }
            target -= segs[k];
          }
          return pts[pts.length - 1];
        };

        // Synchronized traveling RF phase-conjugate pulses along BOTH equal-length lines
        if (e > 0.08) {
          const forward = theta >= 0;
          const drawBead = (pt, rad) => {
            const p = proj([pt[0], yAu + 0.016, pt[1]]);
            items.push({
              z: p.z - 0.14,
              draw() {
                ctx.save();
                ctx.beginPath();
                ctx.arc(p.x, p.y, rad * 1.9, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(245, 130, 18, ${(0.28 * e).toFixed(2)})`;
                ctx.fill();
                ctx.beginPath();
                ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(234, 88, 12, ${(0.95 * e).toFixed(2)})`;
                ctx.fill();
                ctx.strokeStyle = `rgba(255, 247, 237, ${(0.85 * e).toFixed(2)})`;
                ctx.lineWidth = 0.9;
                ctx.stroke();
                ctx.restore();
              },
            });
          };
          for (let b = 0; b < 3; b++) {
            const rawU = (elapsed * 0.55 + b / 3) % 1;
            const u = forward ? rawU : 1 - rawU;
            drawBead(samplePath(outerPts, u), 3.6);
            drawBead(samplePath(innerPts, u), 3.4);
          }
        }

        // 4. Sweeping incident wave (cool slate-blue) & exact collinear retroreflected beam (warm amber) returning along same θ!
        if (e > 0.04) {
          const dir = [Math.sin(theta), Math.cos(theta), 0];
          const L = 1.48 * (0.35 + 0.65 * e);
          const origin = [0, yAu + 0.08, zPatch];
          // Incident ray arriving from dir
          addArrow3D(items, proj, ctx,
            [origin[0] + dir[0] * (L + 0.20) - 0.14 * dir[1], origin[1] + dir[1] * (L + 0.20) + 0.14 * dir[0], zPatch],
            [origin[0] - 0.14 * dir[1], origin[1] + 0.14 * dir[0], zPatch],
            `rgba(14, 165, 233, ${(0.88 * e).toFixed(2)})`, 2.0, 6.2, -0.35);
          // Retroreflected beam lobe locking strictly back along the exact same direction!
          addBeamLobe(items, proj, ctx, origin, dir, L, 0.26 * (0.35 + 0.65 * e),
            `rgba(245, 158, 11, ${(0.24 * e).toFixed(2)})`, `rgba(217, 119, 6, ${(0.60 * e).toFixed(2)})`, -0.30, 5.2);
          addArrow3D(items, proj, ctx,
            [origin[0] + 0.14 * dir[1], origin[1] - 0.14 * dir[0], zPatch],
            [origin[0] + dir[0] * (L + 0.16) + 0.14 * dir[1], origin[1] + dir[1] * (L + 0.16) - 0.14 * dir[0], zPatch],
            `rgba(180, 83, 9, ${(0.95 * e).toFixed(2)})`, 2.3, 6.8, -0.42);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 26: 超宽带脉冲反射面 — NO.187 脉冲辐射抛物面天线 (IRA)
    //   铝抛物面反射锅 + 后置三脚底座 + 四条 ±45° 铜锥形 TEM 馈臂 + 边缘 200 Ω 匹配电阻 + 准直皮秒冲击波前！
    // ════════════════════════════════════════════════════════════════════════
    '187': {
      yaw0: -0.56,
      pitch0: -0.18,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 4.35,
      hudColor: 'rgba(185, 28, 28, 0.94)',
      hudText: ({ deg }) => `IRA 脉冲辐射抛物面 · 4 臂锥形 TEM 馈电 + 边缘电阻匹配 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, -0.06, -1.24, 0, 1.56, 0.92, 0.08);

        const yC = 0.06;
        const Rdish = 1.06;
        const zVtx = -0.34;
        const F = 0.86; // focal length -> dish depth at rim = R^2 / (4F) ≈ 0.326
        const zFocus = zVtx + F;

        // 1. Dark anodized laboratory tripod pedestal under dish
        addBox(items, proj, ctx, 0, -1.04, zVtx + 0.08, 0.34, 0.24, 0.34, BLACK_ANO, 'rgba(15,23,42,0.58)', 0.95);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
          addLine(items, proj, ctx,
            [0, -1.08, zVtx + 0.08],
            [Math.cos(a) * 0.72, -1.20, zVtx + 0.08 + Math.sin(a) * 0.62],
            'rgb(48, 54, 64)', 6.5, 0.92);
        }

        // 2. Spun satin-silver aluminum parabolic reflector dish (centered at yC, opening toward +z)
        const nRing = 5, nSeg = 28;
        for (let ir = 0; ir < nRing; ir++) {
          const r0 = (ir / nRing) * Rdish, r1 = ((ir + 1) / nRing) * Rdish;
          const z0 = zVtx + (r0 * r0) / (4 * F);
          const z1 = zVtx + (r1 * r1) / (4 * F);
          for (let j = 0; j < nSeg; j++) {
            const a0 = (j / nSeg) * Math.PI * 2, a1 = ((j + 1) / nSeg) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [Math.cos(a0) * r0, yC + Math.sin(a0) * r0, z0],
              [Math.cos(a0) * r1, yC + Math.sin(a0) * r1, z1],
              [Math.cos(a1) * r1, yC + Math.sin(a1) * r1, z1],
              [Math.cos(a1) * r0, yC + Math.sin(a1) * r0, z0],
            ], ALU_LIGHT, 'rgba(100,116,139,0.22)', 0.45, 0.45, 0.56, 1.18);
          }
        }

        // 3. Central coaxial feed stem + focal apex HV feed block + 4 diagonal ±45° tapered copper TEM arms + rim resistors!
        addLine(items, proj, ctx, [0, yC, zVtx], [0, yC, zFocus], 'rgb(148, 163, 184)', 4.2, -0.05);
        addBox(items, proj, ctx, 0, yC, zFocus, 0.16, 0.16, 0.16, ALU_LIGHT, 'rgba(51,65,85,0.65)', -0.18);
        const zRim = zVtx + (Rdish * Rdish) / (4 * F);
        const armAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
        for (const ang of armAngles) {
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const tx = -sa, ty = ca;
          const tip = [ca * 0.08, yC + sa * 0.08, zFocus];
          const rim = [ca * (Rdish - 0.04), yC + sa * (Rdish - 0.04), zRim + 0.02];
          // Tapered triangular copper flat-plate conical TEM arm
          addShadedQuad(items, proj, ctx, [
            [tip[0] - tx * 0.018, tip[1] - ty * 0.018, tip[2]],
            [tip[0] + tx * 0.018, tip[1] + ty * 0.018, tip[2]],
            [rim[0] + tx * 0.075, rim[1] + ty * 0.075, rim[2]],
            [rim[0] - tx * 0.075, rim[1] - ty * 0.075, rim[2]],
          ], COPPER_PLATE, 'rgba(120,53,15,0.62)', 0.9, -0.22, 0.72, 1.16);
          // Cylindrical 200 Ω matching resistor termination block bridging arm tip to outer dish rim
          const resOuter = [ca * (Rdish + 0.11), yC + sa * (Rdish + 0.11), zRim - 0.02];
          addLine(items, proj, ctx, rim, resOuter, 'rgb(64, 72, 84)', 6.5, -0.20);
          addLine(items, proj, ctx, rim, resOuter, 'rgb(148, 163, 184)', 1.4, -0.22);
        }

        // 4. Ultra-wideband transient impulse wavefront rings collimated forward along +z!
        if (e > 0.05) {
          const fp = proj(0, yC, zFocus);
          const flash = 0.55 + 0.45 * Math.sin(wt * 2.4);
          items.push({ z: fp.z - 0.30, draw: () => drawSphere(ctx, fp, (0.048 + 0.020 * flash * e) * fp.s, [239, 68, 68]) });
          for (let k = 0; k < 3; k++) {
            const ph = (elapsed * 0.78 + k / 3) % 1;
            const zW = zFocus + 0.14 + ph * 1.18;
            const rW = Rdish * (0.82 + 0.18 * ph);
            const alpha = Math.sin(ph * Math.PI) * 0.80 * e;
            for (let s = 0; s < 26; s++) {
              const a0 = (s / 26) * Math.PI * 2, a1 = ((s + 1) / 26) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rW, yC + Math.sin(a0) * rW, zW],
                [Math.cos(a1) * rW, yC + Math.sin(a1) * rW, zW],
                `rgba(220, 38, 38, ${alpha.toFixed(2)})`, 2.0, -0.40);
            }
          }
          addArrow3D(items, proj, ctx,
            [0, yC, zFocus + 0.18], [0, yC, zFocus + 1.38 * e],
            `rgba(185, 28, 28, ${(0.92 * e).toFixed(2)})`, 2.2, 7.0, -0.45);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 27: 逼近朱兰成极限 — NO.188 球面折叠多臂螺旋电小天线 (Best FSH)
    //   圆形拉丝铜地板 + 前缘金 SMA 接头 + 中央白聚四氟乙烯套管 + 4 臂空心球面裸铜螺旋笼 + 全向甜甜圈电场！
    // ════════════════════════════════════════════════════════════════════════
    '188': {
      yaw0: 0.36,
      pitch0: -0.34,
      yawSwing: 0.38,
      swingRate: 0.42,
      dist: 4.15,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ deg }) => `Best 四臂球面螺旋 · ka ≈ 0.26 自谐振 50 Ω · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.84, 0, 1.56, 1.18, 0.08);

        const yGnd = -0.68;
        const Rgnd = 1.16;
        const nSeg = 32;
        // 1. Flat circular brushed-copper ground plane disc + front gold SMA connector + white PTFE bushing
        const discTop = [];
        for (let i = 0; i < nSeg; i++) {
          const a = (i / nSeg) * Math.PI * 2;
          discTop.push([Math.cos(a) * Rgnd, yGnd, Math.sin(a) * Rgnd]);
        }
        addShadedQuad(items, proj, ctx, discTop, COPPER_PLATE, 'rgba(120,53,15,0.62)', 1.1, 0.65, 0.72, 1.16);
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * Rgnd, yGnd - 0.07, Math.sin(a0) * Rgnd],
            [Math.cos(a1) * Rgnd, yGnd - 0.07, Math.sin(a1) * Rgnd],
            [Math.cos(a1) * Rgnd, yGnd, Math.sin(a1) * Rgnd],
            [Math.cos(a0) * Rgnd, yGnd, Math.sin(a0) * Rgnd],
          ], [176, 102, 56], 'rgba(120,53,15,0.4)', 0.4, 0.68);
        }
        // Front gold SMA connector + white PTFE central feed bushing
        addBox(items, proj, ctx, 0, yGnd - 0.02, Rgnd + 0.04, 0.22, 0.16, 0.18, GOLD_PATCH, 'rgba(120,74,18,0.65)', 0.42);
        addBox(items, proj, ctx, 0, yGnd + 0.05, 0, 0.16, 0.10, 0.16, [242, 244, 248], 'rgba(148,163,184,0.65)', 0.25);

        // 2. Steven R. Best 4-arm folded spherical bare-copper wire helix cage + top silver solder cap!
        const Rsph = 0.78;
        const yCenter = yGnd + 0.86;
        const yTop = yCenter + Rsph * 0.96;
        const steps = 30;
        const osc = Math.cos(wt);
        const curBoost = Math.abs(osc) * e;
        const wireCol = `rgb(${Math.round(204 + 44 * curBoost)}, ${Math.round(118 - 18 * curBoost)}, ${Math.round(62 - 22 * curBoost)})`;

        // Central vertical feed rod through PTFE bushing up to top cap
        addLine(items, proj, ctx, [0, yGnd + 0.08, 0], [0, yTop, 0], wireCol, 2.8, 0.04);

        for (let arm = 0; arm < 4; arm++) {
          const phi0 = (arm / 4) * Math.PI * 2;
          let prev = [Math.cos(phi0) * 0.56, yGnd + 0.01, Math.sin(phi0) * 0.56];
          for (let s = 1; s <= steps; s++) {
            const u = s / steps; // 0 (bottom) -> 1 (top pole)
            const theta = Math.PI * (0.94 - 0.88 * u); // latitude from near south to north pole
            const phi = phi0 + u * Math.PI * 2.15;     // ~1.08 helical turns per arm around sphere
            const r = Rsph * Math.sin(theta);
            const pt = [Math.cos(phi) * r, yCenter + Rsph * Math.cos(theta), Math.sin(phi) * r];
            addLine(items, proj, ctx, prev, pt, wireCol, 2.7, -0.02);
            prev = pt;
          }
          addLine(items, proj, ctx, prev, [0, yTop, 0], wireCol, 2.6, -0.04);
        }
        // Top circular solder apex cap uniting all 4 arms
        const pTop = proj(0, yTop, 0);
        items.push({ z: pTop.z - 0.08, draw: () => drawSphere(ctx, pTop, 0.068 * pTop.s, ALU_LIGHT) });

        // 3. Expanding omnidirectional vertical-dipole toroidal E-field wavefronts around the spherical cage!
        if (e > 0.05) {
          for (let k = 0; k < 3; k++) {
            const ph = (elapsed * 0.58 + k / 3) % 1;
            const rW = Rsph * 1.05 + ph * 0.72;
            const alpha = Math.sin(ph * Math.PI) * 0.72 * e;
            for (let s = 0; s < 28; s++) {
              const a0 = (s / 28) * Math.PI * 2, a1 = ((s + 1) / 28) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rW, yCenter, Math.sin(a0) * rW],
                [Math.cos(a1) * rW, yCenter, Math.sin(a1) * rW],
                `rgba(14, 165, 233, ${alpha.toFixed(2)})`, 1.8, -0.25);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 28: 非欧曲面测地透镜 — NO.189 全金属调制测地线透镜天线 (Water-Drop Geodesic Lens)
    //   CNC 全铝水滴波纹双层平行板测地穹顶 + 外圈 9 个黄铜 WR-28 矩形波导馈口 + 切换馈口多波束扫描！
    // ════════════════════════════════════════════════════════════════════════
    '189': {
      yaw0: 0.46,
      pitch0: -0.58,
      yawSwing: 0.28,
      swingRate: 0.34,
      dist: 4.30,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed }) => {
        const idx = Math.floor(((elapsed * 0.65) % 5 + 5) % 5);
        const angs = [-44, -22, 0, 22, 44];
        return `全金属水滴测地线透镜 · 馈口 #${idx + 1} 激活 → 零损耗扫束 ${angs[idx]}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.56, 0, 2.28, 1.54, 0.08);

        const yBase = -0.34;
        const Rflange = 1.24;
        const Rdome = 0.96;
        const nSeg = 32;

        // 1. Lower & upper parallel-plate outer aluminum flange rings with visible uniform radiating air gap!
        for (const [yPlate, hPlate, col] of [[yBase - 0.10, 0.07, ALU_DARK], [yBase + 0.02, 0.07, ALU_LIGHT]]) {
          for (let i = 0; i < nSeg; i++) {
            const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [Math.cos(a0) * Rflange, yPlate, Math.sin(a0) * Rflange],
              [Math.cos(a1) * Rflange, yPlate, Math.sin(a1) * Rflange],
              [Math.cos(a1) * Rflange, yPlate + hPlate, Math.sin(a1) * Rflange],
              [Math.cos(a0) * Rflange, yPlate + hPlate, Math.sin(a0) * Rflange],
            ], col, 'rgba(71,85,105,0.35)', 0.45, 0.72);
          }
        }
        // Flat top shelf of outer flange ring
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * Rdome, yBase + 0.09, Math.sin(a0) * Rdome],
            [Math.cos(a0) * Rflange, yBase + 0.09, Math.sin(a0) * Rflange],
            [Math.cos(a1) * Rflange, yBase + 0.09, Math.sin(a1) * Rflange],
            [Math.cos(a1) * Rdome, yBase + 0.09, Math.sin(a1) * Rdome],
          ], ALU_LIGHT, 'rgba(100,116,139,0.22)', 0.4, 0.56, 0.68, 1.15);
        }

        // 2. Sculptural CNC aluminum "water-drop" modulated geodesic dome profile: central crest + annular valley + outer lip!
        const domeY = (rNorm) => {
          // Iconic water-drop modulated profile: smooth peak at r=0, concave valley around r=0.62, outer rim shoulder
          const peak = 0.56 * Math.exp(-rNorm * rNorm * 5.2);
          const ripple = 0.16 * Math.cos(rNorm * Math.PI * 2.05) * (1 - 0.35 * rNorm);
          return yBase + 0.24 + peak + ripple;
        };
        const nRad = 10;
        for (let ir = 0; ir < nRad; ir++) {
          const rn0 = ir / nRad, rn1 = (ir + 1) / nRad;
          const r0 = rn0 * Rdome, r1 = rn1 * Rdome;
          const y0 = domeY(rn0), y1 = domeY(rn1);
          for (let j = 0; j < nSeg; j++) {
            const a0 = (j / nSeg) * Math.PI * 2, a1 = ((j + 1) / nSeg) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [Math.cos(a0) * r0, y0, Math.sin(a0) * r0],
              [Math.cos(a0) * r1, y1, Math.sin(a0) * r1],
              [Math.cos(a1) * r1, y1, Math.sin(a1) * r1],
              [Math.cos(a1) * r0, y0, Math.sin(a1) * r0],
            ], ALU_LIGHT, 'rgba(100,116,139,0.18)', 0.35, 0.28, 0.54, 1.22);
          }
        }

        // 3. Radial array of 7 brass WR-28 rectangular waveguide feed ports around the front-right perimeter flange!
        const nPorts = 7;
        const activePort = Math.floor(((elapsed * 0.65) % 5 + 5) % 5) + 1;
        let activeAng = 0;
        for (let p = 0; p < nPorts; p++) {
          const ang = -0.35 + (p / (nPorts - 1)) * 2.15;
          const isAct = p === activePort && e > 0.06;
          if (p === activePort) activeAng = ang;
          const px = Math.cos(ang) * (Rdome + 0.14);
          const pz = Math.sin(ang) * (Rdome + 0.14);
          addBox(items, proj, ctx, px, yBase + 0.13, pz, 0.16, 0.07, 0.16, isAct ? [245, 158, 11] : BRASS_RAW, 'rgba(120,74,18,0.65)', 0.18);
          addBox(items, proj, ctx, px, yBase + 0.168, pz, 0.08, 0.02, 0.05, [38, 28, 14], null, 0.14);
        }

        // 4. Geodesic curved ray paths hugging the aluminum water-drop dome & emerging as collimated pencil beam opposite active port!
        if (e > 0.05) {
          const outAng = activeAng + Math.PI;
          const ox = Math.cos(outAng), oz = Math.sin(outAng);
          const tx = -oz, tz = ox;
          // 5 curved rays traversing the geodesic surface from active feed port to opposite radiating aperture
          for (const uOff of [-0.46, -0.23, 0, 0.23, 0.46]) {
            let prev = null;
            for (let s = 0; s <= 14; s++) {
              const t = s / 14;
              const along = -Rdome + t * (2 * Rdome);
              const lat = uOff * Rdome * Math.sin(t * Math.PI * 0.5);
              const rx = ox * along + tx * lat;
              const rz = oz * along + tz * lat;
              const rn = Math.min(1, Math.hypot(rx, rz) / Rdome);
              const pt = [rx, domeY(rn) + 0.05, rz];
              if (prev) addLine(items, proj, ctx, prev, pt, `rgba(20, 184, 166, ${(0.72 * e).toFixed(2)})`, 1.7, -0.22);
              prev = pt;
            }
          }
          // Collimated millimeter-wave output beam radiating straight out opposite perimeter air gap
          const bStart = [ox * Rflange, yBase + 0.02, oz * Rflange];
          addBeamLobe(items, proj, ctx, bStart, [ox, 0.04, oz], 1.25 * (0.35 + 0.65 * e), 0.24 * (0.35 + 0.65 * e),
            `rgba(20, 184, 166, ${(0.24 * e).toFixed(2)})`, `rgba(14, 165, 233, ${(0.60 * e).toFixed(2)})`, -0.35, 5.0);
          addArrow3D(items, proj, ctx, bStart,
            [bStart[0] + ox * 1.32 * e, bStart[1] + 0.05, bStart[2] + oz * 1.32 * e],
            `rgba(15, 118, 110, ${(0.94 * e).toFixed(2)})`, 2.2, 6.8, -0.42);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 29: 波域光速计算 — NO.190 堆叠智能超表面波域预编码天线 (SIM)
    //   透明亚克力+拉丝铝滑轨底座 + 4 层平行深绿金格可编程透射超表面 + 后置银色角锥馈源喇叭 + 逐层衍射多流波束！
    // ════════════════════════════════════════════════════════════════════════
    '190': {
      yaw0: 0.72,
      pitch0: -0.26,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 4.45,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `4 层 SIM 堆叠超表面 · Φ⁴W⁴…Φ¹ 波域光速预编码 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.78, 0, 2.38, 1.38, 0.08);

        const yRail = -0.64;
        // 1. Clear optical acrylic & brushed-aluminum slotted base rail matching cover 1:1
        addBox(items, proj, ctx, 0, yRail, 0, 2.48, 0.12, 1.16, ALU_LIGHT, 'rgba(71,85,105,0.48)', 1.25);
        addQuad(items, proj, ctx, [
          [-1.16, yRail + 0.07, -0.46], [1.16, yRail + 0.07, -0.46],
          [1.16, yRail + 0.07, 0.46], [-1.16, yRail + 0.07, 0.46],
        ], 'rgba(219, 234, 254, 0.36)', 'rgba(148, 163, 184, 0.52)', 1.0, 1.05);

        // 2. Rear silver pyramidal microwave feed horn launcher at +x end of rail
        const xHorn = 1.00, yAxis = 0.06;
        addShadedQuad(items, proj, ctx, [
          [xHorn + 0.24, yAxis - 0.12, -0.14], [xHorn + 0.24, yAxis + 0.12, -0.14],
          [xHorn - 0.20, yAxis + 0.36, -0.34], [xHorn - 0.20, yAxis - 0.36, -0.34],
        ], ALU_LIGHT, 'rgba(71,85,105,0.52)', 0.8, 0.55);
        addShadedQuad(items, proj, ctx, [
          [xHorn + 0.24, yAxis + 0.12, -0.14], [xHorn + 0.24, yAxis + 0.12, 0.14],
          [xHorn - 0.20, yAxis + 0.36, 0.34], [xHorn - 0.20, yAxis + 0.36, -0.34],
        ], ALU, 'rgba(71,85,105,0.52)', 0.8, 0.55);
        addShadedQuad(items, proj, ctx, [
          [xHorn + 0.24, yAxis - 0.12, 0.14], [xHorn + 0.24, yAxis + 0.12, 0.14],
          [xHorn - 0.20, yAxis + 0.36, 0.34], [xHorn - 0.20, yAxis - 0.36, 0.34],
        ], ALU_LIGHT, 'rgba(71,85,105,0.52)', 0.8, 0.55);

        // 3. Four parallel upright dark-emerald-green PCB metasurface layers with 6x6 programmable gold meta-atoms!
        const xLayers = [0.42, 0.04, -0.34, -0.72];
        const pH = 1.18, pW = 1.18;
        const G = 6;
        const span = 0.94, step = span / G;

        for (let L = 0; L < 4; L++) {
          const xl = xLayers[L];
          addBox(items, proj, ctx, xl, yAxis, 0, 0.045, pH, pW, PCB_DARK, 'rgba(15,41,34,0.72)', 0.45 - L * 0.06);
          // Bottom gold-finger bias connector tab
          addBox(items, proj, ctx, xl, yAxis - pH * 0.5 - 0.04, 0, 0.05, 0.09, 0.54, GOLD_PATCH, 'rgba(120,74,18,0.55)', 0.46 - L * 0.06);
          // 6x6 gold meta-atoms on outer/front face (-x face)
          for (let iy = 0; iy < G; iy++) {
            for (let iz = 0; iz < G; iz++) {
              const cy = yAxis - span * 0.5 + (iy + 0.5) * step;
              const cz = -span * 0.5 + (iz + 0.5) * step;
              const ph = 0.5 + 0.5 * Math.sin(L * 1.1 + iy * 0.7 + iz * 0.6 - wt * 1.5);
              const r = step * 0.33;
              const rgb = e > 0.05
                ? [Math.round(226 - 98 * ph * e), Math.round(188 + 18 * ph * e), Math.round(82 + 110 * ph * e)]
                : GOLD_PATCH;
              addShadedQuad(items, proj, ctx, [
                [xl - 0.026, cy - r, cz - r], [xl - 0.026, cy + r, cz - r],
                [xl - 0.026, cy + r, cz + r], [xl - 0.026, cy - r, cz + r],
              ], rgb, 'rgba(120,53,15,0.38)', 0.4, 0.34 - L * 0.06, 0.80, 1.15);
            }
          }
        }

        // 4. Inter-layer Rayleigh-Sommerfeld diffraction links + dual independent wave-domain precoded beams exiting front (-x)!
        if (e > 0.05) {
          for (let L = 0; L < 3; L++) {
            for (const oy of [-0.26, 0, 0.26]) {
              addLine(items, proj, ctx,
                [xLayers[L] - 0.04, yAxis + oy, 0],
                [xLayers[L + 1] + 0.04, yAxis - oy * 0.6, 0],
                `rgba(56, 189, 248, ${(0.42 * e).toFixed(2)})`, 1.25, -0.20, [3, 3]);
            }
          }
          const sweep = Math.sin(elapsed * 0.85) * 0.22;
          const b1 = [-0.90, 0.34 + sweep, -0.26];
          const n1 = Math.hypot(...b1);
          const b2 = [-0.90, -0.28 - sweep, 0.34];
          const n2 = Math.hypot(...b2);
          const xOut = xLayers[3] - 0.06;
          addBeamLobe(items, proj, ctx, [xOut, yAxis + 0.14, -0.10], [b1[0] / n1, b1[1] / n1, b1[2] / n1],
            1.15 * (0.35 + 0.65 * e), 0.18 * (0.35 + 0.65 * e),
            `rgba(20, 184, 166, ${(0.24 * e).toFixed(2)})`, `rgba(14, 165, 233, ${(0.58 * e).toFixed(2)})`, -0.38, 5.0);
          addBeamLobe(items, proj, ctx, [xOut, yAxis - 0.14, 0.10], [b2[0] / n2, b2[1] / n2, b2[2] / n2],
            1.15 * (0.35 + 0.65 * e), 0.18 * (0.35 + 0.65 * e),
            `rgba(245, 158, 11, ${(0.22 * e).toFixed(2)})`, `rgba(217, 119, 6, ${(0.56 * e).toFixed(2)})`, -0.38, 5.0);
          addArrow3D(items, proj, ctx, [xOut, yAxis + 0.14, -0.10],
            [xOut + (b1[0] / n1) * 1.20 * e, yAxis + 0.14 + (b1[1] / n1) * 1.20 * e, -0.10 + (b1[2] / n1) * 1.20 * e],
            `rgba(15, 118, 110, ${(0.94 * e).toFixed(2)})`, 2.0, 6.2, -0.45);
          addArrow3D(items, proj, ctx, [xOut, yAxis - 0.14, 0.10],
            [xOut + (b2[0] / n2) * 1.20 * e, yAxis - 0.14 + (b2[1] / n2) * 1.20 * e, 0.10 + (b2[2] / n2) * 1.20 * e],
            `rgba(180, 83, 9, ${(0.92 * e).toFixed(2)})`, 2.0, 6.2, -0.45);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 30: 拓扑斯格明子电磁脉冲 — NO.191 时空“甜甜圈”环形电磁脉冲喇叭天线
    //   CNC 银色铝同轴圆锥喇叭 + 内置聚四氟乙烯环悬持渐变金属中心锥 + 飞行甜甜圈脉冲（径向 E + 轴向强纵场 E_z）！
    // ════════════════════════════════════════════════════════════════════════
    '191': {
      yaw0: -0.58,
      pitch0: -0.16,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 4.15,
      hudColor: 'rgba(124, 58, 237, 0.94)',
      hudText: ({ deg }) => `1.3–10 GHz 甜甜圈脉冲喇叭 · 径向 Eᵣ + 轴心强纵场 E_z · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -1.04, 0, 1.88, 1.18, 0.08);

        const yAxis = 0.04;
        const Rdrum = 0.86;
        const xBack = 0.68, xFront = -0.52;
        const nSeg = 28;

        // 1. Minimal low matte-gray aluminum cradle base under cylindrical drum
        addBox(items, proj, ctx, 0.08, -0.88, 0, 0.92, 0.18, 0.88, ALU_DARK, 'rgba(51,65,85,0.52)', 1.15);

        // 2. CNC brushed-silver aluminum cylindrical outer drum housing (mouth faces -x)
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [xBack, yAxis + Math.cos(a0) * Rdrum, Math.sin(a0) * Rdrum],
            [xFront, yAxis + Math.cos(a0) * Rdrum, Math.sin(a0) * Rdrum],
            [xFront, yAxis + Math.cos(a1) * Rdrum, Math.sin(a1) * Rdrum],
            [xBack, yAxis + Math.cos(a1) * Rdrum, Math.sin(a1) * Rdrum],
          ], ALU_LIGHT, 'rgba(100,116,139,0.22)', 0.45, 0.55, 0.54, 1.18);
        }
        // Rear N-type brass/silver coaxial RF connector on flat rear plate
        addCylX(items, proj, ctx, xBack, xBack + 0.30, yAxis, 0, 0.13, 12, BRASS_RAW, 'rgba(113,63,18,0.58)', 0.62, true);

        // 3. Flared inner conical metal horn wall + white PTFE throat ring + concentric tapered solid metal center cone!
        const Rmouth = 0.78, Rthroat = 0.34, xThroat = 0.18;
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
          // Inner flared metallic cone wall
          addShadedQuad(items, proj, ctx, [
            [xFront, yAxis + Math.cos(a0) * Rmouth, Math.sin(a0) * Rmouth],
            [xThroat, yAxis + Math.cos(a0) * Rthroat, Math.sin(a0) * Rthroat],
            [xThroat, yAxis + Math.cos(a1) * Rthroat, Math.sin(a1) * Rthroat],
            [xFront, yAxis + Math.cos(a1) * Rmouth, Math.sin(a1) * Rmouth],
          ], ALU, 'rgba(71,85,105,0.18)', 0.4, 0.36, 0.46, 1.14);
          // Crisp white PTFE dielectric support ring seated inside throat
          addQuad(items, proj, ctx, [
            [xThroat - 0.02, yAxis + Math.cos(a0) * (Rthroat + 0.03), Math.sin(a0) * (Rthroat + 0.03)],
            [xThroat - 0.02, yAxis + Math.cos(a0) * (Rthroat - 0.06), Math.sin(a0) * (Rthroat - 0.06)],
            [xThroat - 0.02, yAxis + Math.cos(a1) * (Rthroat - 0.06), Math.sin(a1) * (Rthroat - 0.06)],
            [xThroat - 0.02, yAxis + Math.cos(a1) * (Rthroat + 0.03), Math.sin(a1) * (Rthroat + 0.03)],
          ], 'rgba(246, 248, 252, 0.96)', 'rgba(148,163,184,0.45)', 0.5, 0.22);
        }
        // Concentric tapered solid aluminum center cone extending forward along axis
        const xTip = xFront - 0.04;
        const rBaseCone = 0.32, rTipCone = 0.15;
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [xThroat, yAxis + Math.cos(a0) * rBaseCone, Math.sin(a0) * rBaseCone],
            [xTip, yAxis + Math.cos(a0) * rTipCone, Math.sin(a0) * rTipCone],
            [xTip, yAxis + Math.cos(a1) * rTipCone, Math.sin(a1) * rTipCone],
            [xThroat, yAxis + Math.cos(a1) * rBaseCone, Math.sin(a1) * rBaseCone],
          ], ALU_LIGHT, 'rgba(71,85,105,0.22)', 0.4, 0.12, 0.58, 1.22);
        }
        const tipCap = [];
        for (let i = 0; i < nSeg; i++) {
          const a = (i / nSeg) * Math.PI * 2;
          tipCap.push([xTip - 0.04, yAxis + Math.cos(a) * rTipCone, Math.sin(a) * rTipCone]);
        }
        addShadedQuad(items, proj, ctx, tipCap, ALU_LIGHT, 'rgba(71,85,105,0.35)', 0.7, 0.06, 0.74, 1.18);

        // 4. Propagating Toroidal "Flying Doughnut" skyrmion electromagnetic pulses launched out the mouth (-x)!
        if (e > 0.05) {
          for (let k = 0; k < 2; k++) {
            const ph = (elapsed * 0.62 + k * 0.5) % 1;
            const xD = xFront - 0.14 - ph * 1.18;
            const Rtor = 0.48 + ph * 0.24;
            const rTube = 0.13 + ph * 0.04;
            const alpha = Math.sin(ph * Math.PI) * 0.88 * e;

            // Closed azimuthal magnetic H-field doughnut ring (violet-indigo)
            for (let s = 0; s < 26; s++) {
              const a0 = (s / 26) * Math.PI * 2, a1 = ((s + 1) / 26) * Math.PI * 2;
              addLine(items, proj, ctx,
                [xD, yAxis + Math.cos(a0) * Rtor, Math.sin(a0) * Rtor],
                [xD, yAxis + Math.cos(a1) * Rtor, Math.sin(a1) * Rtor],
                `rgba(124, 58, 237, ${alpha.toFixed(2)})`, 4.8, -0.34);
              addLine(items, proj, ctx,
                [xD, yAxis + Math.cos(a0) * Rtor, Math.sin(a0) * Rtor],
                [xD, yAxis + Math.cos(a1) * Rtor, Math.sin(a1) * Rtor],
                `rgba(196, 181, 253, ${(alpha * 0.9).toFixed(2)})`, 1.4, -0.36);
            }
            // Radial skyrmionic E-field loops curling around the doughnut cross-section (teal-cyan)
            for (let sp = 0; sp < 8; sp++) {
              const a = (sp / 8) * Math.PI * 2 + wt * 0.15;
              const ca = Math.cos(a), sa = Math.sin(a);
              addArrow3D(items, proj, ctx,
                [xD + rTube * 0.8, yAxis + ca * (Rtor - rTube), sa * (Rtor - rTube)],
                [xD - rTube * 0.8, yAxis + ca * (Rtor + rTube), sa * (Rtor + rTube)],
                `rgba(14, 165, 233, ${(alpha * 0.92).toFixed(2)})`, 1.65, 5.2, -0.40);
            }
            // Signature strong axial longitudinal E_z arrow right through the hollow doughnut core!
            addArrow3D(items, proj, ctx,
              [xD + 0.24, yAxis, 0], [xD - 0.28, yAxis, 0],
              `rgba(225, 29, 72, ${(alpha * 0.96).toFixed(2)})`, 2.6, 7.2, -0.48);
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 31: 扁平准光学药盒 — NO.192 药盒多波束平行板反射面天线 (Pillbox Antenna)
    //   D 形铝平行板薄腔 + 后置抛物柱面反射壁 + 前缘 5 路黄铜 WR-28 波导馈口 + 焦线切口扫描窄扇形波束！
    // ════════════════════════════════════════════════════════════════════════
    '192': {
      yaw0: 0.48,
      pitch0: -0.54,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 4.35,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ elapsed }) => {
        const idx = Math.floor(((elapsed * 0.65) % 5 + 5) % 5);
        const angs = [-30, -15, 0, 15, 30];
        return `药盒平行板反射面 · 馈口 #${idx + 1} 激励 → 抛物壁准直扫束 ${angs[idx]}°`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.48, 0, 2.35, 1.50, 0.08);

        const yBot = -0.34, yTop = 0.06;
        const W = 1.24; // half-width along x
        const zFront = 0.44;
        const depth = 1.22; // curved parabolic back wall extends to zFront - depth
        const nSeg = 22;

        // Helper for parabolic back-wall z(x): z = zFront - depth * (1 - (x/W)^2)
        const zBack = (x) => zFront - depth * (1 - (x / W) * (x / W));

        // 1. Bottom and top D-shaped CNC aluminum parallel plates
        const botPoly = [], topPoly = [];
        for (let i = 0; i <= nSeg; i++) {
          const x = -W + (i / nSeg) * (2 * W);
          const zb = zBack(x);
          botPoly.push([x, yBot, zb]);
          topPoly.push([x, yTop, zb]);
        }
        addShadedQuad(items, proj, ctx, botPoly, ALU, 'rgba(71,85,105,0.45)', 0.7, 0.72, 0.62, 1.10);
        // Curved parabolic rear reflector wall between bottom & top plates
        for (let i = 0; i < nSeg; i++) {
          const x0 = -W + (i / nSeg) * (2 * W), x1 = -W + ((i + 1) / nSeg) * (2 * W);
          const z0 = zBack(x0), z1 = zBack(x1);
          addShadedQuad(items, proj, ctx, [
            [x0, yBot, z0], [x1, yBot, z1], [x1, yTop, z1], [x0, yTop, z0],
          ], ALU_DARK, 'rgba(51,65,85,0.42)', 0.5, 0.56);
        }
        // Top aluminum plate (semi-translucent on hover so parabolic reflection rays inside cavity shine through!)
        const topAlpha = (0.94 - 0.52 * e).toFixed(2);
        addQuad(items, proj, ctx, topPoly, `rgba(218, 226, 236, ${topAlpha})`, 'rgba(71,85,105,0.68)', 1.1, 0.16);
        // Perimeter socket-head screw dots along curved rim
        for (let i = 1; i < nSeg; i += 2) {
          const x = -W + (i / nSeg) * (2 * W);
          const sp = proj(x * 0.94, yTop + 0.01, zBack(x) + 0.06);
          items.push({ z: sp.z + 0.10, draw: () => drawSphere(ctx, sp, 0.025 * sp.s, ALU_DARK) });
        }

        // 2. Five brass WR-28 waveguide feed ports arrayed along front focal rail
        const activeIdx = Math.floor(((elapsed * 0.65) % 5 + 5) % 5);
        const portXs = [-0.72, -0.36, 0, 0.36, 0.72];
        for (let p = 0; p < 5; p++) {
          const px = portXs[p];
          const isAct = p === activeIdx && e > 0.05;
          addBox(items, proj, ctx, px, yBot - 0.06, zFront + 0.14, 0.18, 0.16, 0.22,
            isAct ? [245, 158, 11] : BRASS_RAW, 'rgba(120,74,18,0.65)', 0.12);
          addBox(items, proj, ctx, px, yBot - 0.06, zFront + 0.255, 0.09, 0.055, 0.02, [34, 24, 12], null, 0.08);
        }

        // 3. Quasi-optical rays bouncing from active focal port off parabolic rear wall & launching collimated fan beam!
        if (e > 0.05) {
          const fx = portXs[activeIdx];
          const steer = -fx * 0.52; // off-axis focal displacement steers reflected beam angle!
          const bDir = [Math.sin(steer), 0.04, Math.cos(steer)];
          const yMid = (yBot + yTop) * 0.5;
          for (const rx of [-0.88, -0.44, 0, 0.44, 0.88]) {
            const rz = zBack(rx);
            addLine(items, proj, ctx, [fx, yMid, zFront], [rx, yMid, rz], `rgba(245, 158, 11, ${(0.68 * e).toFixed(2)})`, 1.45, -0.04, [3, 3]);
            addLine(items, proj, ctx, [rx, yMid, rz], [rx + bDir[0] * 1.15, yMid, rz + bDir[2] * 1.15],
              `rgba(20, 184, 166, ${(0.76 * e).toFixed(2)})`, 1.65, -0.10);
          }
          addBeamLobe(items, proj, ctx, [0, yMid, zFront + 0.04], bDir, 1.32 * (0.35 + 0.65 * e), 0.24 * (0.35 + 0.65 * e),
            `rgba(20, 184, 166, ${(0.24 * e).toFixed(2)})`, `rgba(14, 165, 233, ${(0.58 * e).toFixed(2)})`, -0.32, 5.0);
          addArrow3D(items, proj, ctx, [0, yMid, zFront + 0.04],
            [bDir[0] * 1.38 * e, yMid + 0.05, zFront + 0.04 + bDir[2] * 1.38 * e],
            `rgba(15, 118, 110, ${(0.95 * e).toFixed(2)})`, 2.2, 6.8, -0.40);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 32: 超宽带水滴单极子 — NO.193 火山烟雾超宽带单极子天线 (Kraus Volcano Smoke)
    //   圆形拉丝铝地板 + 前缘金 SMA + 中央白聚四氟乙烯套环 + 旋压实心黄铜“火山烟雾”水滴振子 + 宽带全向球面波！
    // ════════════════════════════════════════════════════════════════════════
    '193': {
      yaw0: 0.32,
      pitch0: -0.28,
      yawSwing: 0.28,
      swingRate: 0.36,
      dist: 4.15,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ deg }) => `Kraus 火山烟雾单极子 · 5:1 超宽带连续渐变匹配 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.92, 0, 1.66, 1.18, 0.08);

        const yGnd = -0.74;
        const Rgnd = 1.18;
        const nSeg = 32;
        // 1. Flat circular satin-silver aluminum ground plane disc + front gold SMA + white PTFE center collar
        const discTop = [];
        for (let i = 0; i < nSeg; i++) {
          const a = (i / nSeg) * Math.PI * 2;
          discTop.push([Math.cos(a) * Rgnd, yGnd, Math.sin(a) * Rgnd]);
        }
        addShadedQuad(items, proj, ctx, discTop, ALU_LIGHT, 'rgba(100,116,139,0.52)', 1.0, 0.72, 0.68, 1.16);
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * Rgnd, yGnd - 0.07, Math.sin(a0) * Rgnd],
            [Math.cos(a1) * Rgnd, yGnd - 0.07, Math.sin(a1) * Rgnd],
            [Math.cos(a1) * Rgnd, yGnd, Math.sin(a1) * Rgnd],
            [Math.cos(a0) * Rgnd, yGnd, Math.sin(a0) * Rgnd],
          ], ALU_DARK, 'rgba(71,85,105,0.35)', 0.4, 0.74);
        }
        addBox(items, proj, ctx, 0.42, yGnd - 0.04, Rgnd * 0.94, 0.20, 0.14, 0.18, GOLD_PATCH, 'rgba(120,74,18,0.65)', 0.44);
        addBox(items, proj, ctx, 0, yGnd + 0.04, 0, 0.18, 0.08, 0.18, [244, 246, 250], 'rgba(148,163,184,0.65)', 0.28);

        // 2. Spun solid brass teardrop "Volcano Smoke" radiator profile: narrow concave neck flaring to smooth rounded bulb!
        const H = 1.62;
        const profR = (u) => {
          // u in [0, 1]: smooth volcano-smoke teardrop radius
          if (u < 0.74) {
            const t = u / 0.74;
            return 0.065 + 0.345 * Math.pow(t, 1.75) * (1.22 - 0.22 * t);
          }
          const s = (u - 0.74) / 0.26;
          return 0.41 * Math.sqrt(Math.max(0, 1 - s * s));
        };
        const nLat = 16;
        const osc = Math.cos(wt);
        const pulse = Math.abs(osc) * e;
        const brassDyn = [
          Math.min(250, Math.round(BRASS_RAW[0] + 22 * pulse)),
          Math.round(BRASS_RAW[1] + 8 * pulse),
          Math.max(40, Math.round(BRASS_RAW[2] - 12 * pulse)),
        ];
        for (let il = 0; il < nLat; il++) {
          const u0 = il / nLat, u1 = (il + 1) / nLat;
          const r0 = profR(u0), r1 = profR(u1);
          const y0 = yGnd + 0.06 + u0 * H, y1 = yGnd + 0.06 + u1 * H;
          for (let j = 0; j < nSeg; j++) {
            const a0 = (j / nSeg) * Math.PI * 2, a1 = ((j + 1) / nSeg) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [Math.cos(a0) * r0, y0, Math.sin(a0) * r0],
              [Math.cos(a1) * r0, y0, Math.sin(a1) * r0],
              [Math.cos(a1) * r1, y1, Math.sin(a1) * r1],
              [Math.cos(a0) * r1, y1, Math.sin(a0) * r1],
            ], brassDyn, 'rgba(113,63,18,0.16)', 0.35, 0.08, 0.48, 1.24);
          }
        }

        // 3. Expanding ultra-wideband omnidirectional toroidal wavefronts radiating cleanly off the curved contour!
        if (e > 0.05) {
          for (let k = 0; k < 3; k++) {
            const ph = (elapsed * 0.62 + k / 3) % 1;
            const rW = 0.56 + ph * 0.92;
            const alpha = Math.sin(ph * Math.PI) * 0.78 * e;
            const yW = yGnd + 0.72 + Math.sin(ph * Math.PI) * 0.16;
            for (let s = 0; s < 28; s++) {
              const a0 = (s / 28) * Math.PI * 2, a1 = ((s + 1) / 28) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rW, yW, Math.sin(a0) * rW],
                [Math.cos(a1) * rW, yW, Math.sin(a1) * rW],
                `rgba(217, 119, 6, ${alpha.toFixed(2)})`, 1.9, -0.26);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 33: 钉床间隙波导 — NO.194 间隙波导“钉床”全金属毫米波缝隙阵 (Kildal Gap Waveguide)
    //   下层铝板 λ/4 方形铝柱“钉床”AMC 禁带 + 中央 H 树脊波导 + 悬空上层缝隙辐射铝板 + 零漏波笔形高增益波束！
    // ════════════════════════════════════════════════════════════════════════
    '194': {
      yaw0: 0.68,
      pitch0: -0.52,
      yawSwing: 0.24,
      swingRate: 0.32,
      dist: 4.55,
      hudColor: 'rgba(14, 116, 144, 0.94)',
      hudText: ({ deg }) => `60 GHz 间隙波导钉床 · AMC 禁带阻断缝隙漏波 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.82, 0, 2.26, 1.56, 0.08);

        const yBot = -0.62;
        const S = 1.96;
        // 1. Thick lower CNC billet aluminum baseplate + 4 corner stainless alignment pins
        addBox(items, proj, ctx, 0, yBot, 0, S, 0.14, S, ALU, 'rgba(71,85,105,0.52)', 1.25);
        for (const sx of [-0.88, 0.88]) {
          for (const sz of [-0.88, 0.88]) {
            addLine(items, proj, ctx, [sx, yBot + 0.07, sz], [sx, yBot + 0.88, sz], 'rgb(148,163,184)', 2.4, 0.52);
          }
        }

        // 2. Gleaming periodic "Bed of Nails" (7x7 grid of square vertical aluminum EBG pins) + central raised ridge waveguide!
        const yPinBase = yBot + 0.07;
        const pinH = 0.22;
        const N = 7;
        const pSpan = 1.48;
        const pStep = pSpan / (N - 1);
        for (let ix = 0; ix < N; ix++) {
          for (let iz = 0; iz < N; iz++) {
            const px = -pSpan * 0.5 + ix * pStep;
            const pz = -pSpan * 0.5 + iz * pStep;
            // Carve out central H-tree ridge waveguide corridor (no pins right on ridge channel)
            const onCenterX = Math.abs(px) < 0.14;
            const onBranchZ = Math.abs(Math.abs(pz) - 0.48) < 0.14 && Math.abs(px) < 0.58;
            if (onCenterX || onBranchZ) continue;
            addBox(items, proj, ctx, px, yPinBase + pinH * 0.5, pz, 0.095, pinH, 0.095, ALU_LIGHT, 'rgba(71,85,105,0.48)', 0.62);
          }
        }
        // Central raised H-tree corporate ridge waveguide feed channel guided cleanly by the surrounding pin bed!
        const ridgeGlow = e > 0.06
          ? [Math.round(196 - 110 * e), Math.round(206 + 15 * e), Math.round(218 + 30 * e)]
          : ALU_LIGHT;
        addBox(items, proj, ctx, 0, yPinBase + 0.10, 0, 0.11, 0.20, 1.04, ridgeGlow, 'rgba(14,116,144,0.58)', 0.48);
        addBox(items, proj, ctx, 0, yPinBase + 0.10, -0.48, 1.08, 0.20, 0.11, ridgeGlow, 'rgba(14,116,144,0.58)', 0.48);
        addBox(items, proj, ctx, 0, yPinBase + 0.10, 0.48, 1.08, 0.20, 0.11, ridgeGlow, 'rgba(14,116,144,0.58)', 0.48);

        // 3. Exploded upper aluminum slotted radiating faceplate poised neatly above the pin bed!
        const yTopPlate = yBot + 0.72 + 0.10 * e;
        addBox(items, proj, ctx, 0, yTopPlate, 0, S, 0.075, S, ALU_LIGHT, 'rgba(71,85,105,0.55)', 0.12);
        // 5x5 precision rectangular radiating slots pierced through top aluminum plate
        const nS = 5, sSpan = 1.28, sStep = sSpan / (nS - 1);
        for (let ix = 0; ix < nS; ix++) {
          for (let iz = 0; iz < nS; iz++) {
            const sx = -sSpan * 0.5 + ix * sStep;
            const sz = -sSpan * 0.5 + iz * sStep;
            const ph = 0.5 + 0.5 * Math.sin(wt * 1.8);
            const slotCol = e > 0.06
              ? `rgba(14, 165, 233, ${(0.35 + 0.55 * ph * e).toFixed(2)})`
              : 'rgb(52, 62, 74)';
            addQuad(items, proj, ctx, [
              [sx - 0.09, yTopPlate + 0.042, sz - 0.045],
              [sx + 0.09, yTopPlate + 0.042, sz - 0.045],
              [sx + 0.09, yTopPlate + 0.042, sz + 0.045],
              [sx - 0.09, yTopPlate + 0.042, sz + 0.045],
            ], slotCol, 'rgba(71,85,105,0.65)', 0.75, 0.04);
          }
        }

        // 4. High-gain broadside millimeter-wave pencil beam emerging cleanly upward from the 60 GHz slots!
        if (e > 0.05) {
          addBeamLobe(items, proj, ctx, [0, yTopPlate + 0.06, 0], [0, 1, 0], 1.18 * (0.35 + 0.65 * e), 0.24 * (0.35 + 0.65 * e),
            `rgba(14, 165, 233, ${(0.24 * e).toFixed(2)})`, `rgba(2, 132, 199, ${(0.60 * e).toFixed(2)})`, -0.34, 5.2);
          addArrow3D(items, proj, ctx, [0, yTopPlate + 0.06, 0], [0, yTopPlate + 1.26 * e, 0],
            `rgba(14, 116, 144, ${(0.95 * e).toFixed(2)})`, 2.2, 6.8, -0.42);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 34: 打破互易定理 — NO.195 无磁时空调制非互易全双工天线 (Alù Magnet-Free Circulator)
    //   六边形深绿 Rogers PCB + 120° 三端口金 SMA + 三重对称变容金环谐振器 + 旋转合成角动量单向环行波！
    // ════════════════════════════════════════════════════════════════════════
    '195': {
      yaw0: 0.36,
      pitch0: -0.66,
      yawSwing: 0.22,
      swingRate: 0.34,
      dist: 4.20,
      hudColor: 'rgba(124, 58, 237, 0.94)',
      hudText: ({ deg }) => `无磁时空调制非互易 · 0°/120°/240° 旋转偏置 → 单向环行 · ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.44, 0, 2.08, 1.56, 0.08);

        const yPcb = -0.22;
        const Rhex = 1.18;
        // 1. Hexagonal dark-emerald-green Rogers microwave PCB matching cover 1:1
        const hexTop = [], hexBot = [];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          hexTop.push([Math.cos(a) * Rhex, yPcb + 0.05, Math.sin(a) * Rhex]);
          hexBot.push([Math.cos(a) * Rhex, yPcb - 0.05, Math.sin(a) * Rhex]);
        }
        addShadedQuad(items, proj, ctx, hexTop, PCB_DARK, 'rgba(15,41,34,0.75)', 1.1, 0.85, 0.72, 1.12);
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          addShadedQuad(items, proj, ctx, [hexBot[i], hexBot[j], hexTop[j], hexTop[i]], PCB_RIM, 'rgba(15,41,34,0.55)', 0.5, 0.88);
        }

        // 2. Three 120°-symmetric radial gold microstrip feed lines + edge-launch gold SMA ports + central gold ring resonator!
        const yAu = yPcb + 0.058;
        const RringIn = 0.42, RringOut = 0.58;
        const nSeg = 36;
        for (let i = 0; i < nSeg; i++) {
          const a0 = (i / nSeg) * Math.PI * 2, a1 = ((i + 1) / nSeg) * Math.PI * 2;
          const am = (a0 + a1) * 0.5;
          // Rotating spatiotemporal modulation wave (synthetic angular momentum bias!)
          const wave = 0.5 + 0.5 * Math.cos(am - wt * 1.8);
          const col = e > 0.05
            ? [Math.round(230 - 90 * wave * e), Math.round(188 - 80 * wave * e), Math.round(86 + 150 * wave * e)]
            : GOLD_PATCH;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * RringIn, yAu, Math.sin(a0) * RringIn],
            [Math.cos(a0) * RringOut, yAu, Math.sin(a0) * RringOut],
            [Math.cos(a1) * RringOut, yAu, Math.sin(a1) * RringOut],
            [Math.cos(a1) * RringIn, yAu, Math.sin(a1) * RringIn],
          ], col, 'rgba(120,74,18,0.32)', 0.4, 0.25, 0.78, 1.16);
        }
        for (let p = 0; p < 3; p++) {
          const a = -Math.PI * 0.5 + (p * 2 * Math.PI) / 3;
          const ca = Math.cos(a), sa = Math.sin(a);
          const tx = -sa * 0.055, tz = ca * 0.055;
          // Radial gold microstrip line to edge SMA port
          addShadedQuad(items, proj, ctx, [
            [ca * RringOut - tx, yAu, sa * RringOut - tz],
            [ca * (Rhex * 0.90) - tx, yAu, sa * (Rhex * 0.90) - tz],
            [ca * (Rhex * 0.90) + tx, yAu, sa * (Rhex * 0.90) + tz],
            [ca * RringOut + tx, yAu, sa * RringOut + tz],
          ], GOLD_PATCH, 'rgba(120,74,18,0.55)', 0.7, 0.22);
          // Gold edge-launch SMA connector block at 120° perimeter face
          addBox(items, proj, ctx, ca * (Rhex * 0.96), yPcb + 0.03, sa * (Rhex * 0.96), 0.22, 0.16, 0.22, GOLD_PATCH, 'rgba(113,63,18,0.68)', 0.16);
          // Miniature SMD varactor modulation tank inside ring at 120° symmetry
          addBox(items, proj, ctx, ca * 0.34, yAu + 0.03, sa * 0.34, 0.11, 0.06, 0.08, [120, 96, 78], 'rgba(30,41,59,0.65)', 0.10);
        }

        // 3. One-way non-reciprocal circulation arrows spinning clockwise above the ring (breaking reciprocity with ZERO magnets!)
        if (e > 0.05) {
          for (let k = 0; k < 3; k++) {
            const aStart = wt * 1.4 + (k * 2 * Math.PI) / 3;
            const aEnd = aStart + 0.82;
            const Rarc = 0.76;
            const yArc = yAu + 0.24 * e;
            let prev = null;
            for (let s = 0; s <= 10; s++) {
              const a = aStart + (s / 10) * (aEnd - aStart);
              const pt = [Math.cos(a) * Rarc, yArc, Math.sin(a) * Rarc];
              if (prev) addLine(items, proj, ctx, prev, pt, `rgba(124, 58, 237, ${(0.88 * e).toFixed(2)})`, 2.4, -0.32);
              prev = pt;
            }
            const aPre = aEnd - 0.16;
            addArrow3D(items, proj, ctx,
              [Math.cos(aPre) * Rarc, yArc, Math.sin(aPre) * Rarc],
              [Math.cos(aEnd) * Rarc, yArc, Math.sin(aEnd) * Rarc],
              `rgba(124, 58, 237, ${(0.96 * e).toFixed(2)})`, 2.4, 7.0, -0.36);
          }
          // Non-reciprocal broadside emission arrow rising from ring center
          addArrow3D(items, proj, ctx, [0, yAu + 0.08, 0], [0, yAu + 1.05 * e, 0],
            `rgba(14, 165, 233, ${(0.90 * e).toFixed(2)})`, 2.1, 6.4, -0.40);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 35: 三维力学屈曲重构 — NO.196 三维力学屈曲弹出式可拉伸共形天线 (Rogers Pop-Up)
    //   透明 PDMS 硅胶基底 + 双侧拉丝铝拉伸夹具 + 随拉伸实时上下弹起/舒展的三维金聚酰亚胺螺旋穹顶微带！
    // ════════════════════════════════════════════════════════════════════════
    '196': {
      yaw0: 0.56,
      pitch0: -0.46,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 4.25,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ elapsed }) => {
        const strain = Math.round((0.5 - 0.5 * Math.cos(elapsed * 1.15)) * 35);
        const fGHz = (6.8 + strain * 0.11).toFixed(1);
        return `力学屈曲弹出 3D 天线 · 拉伸应变 ${strain}% → 实时调频 ${fGHz} GHz`;
      },
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.64, 0, 2.38, 1.56, 0.07);

        // Live mechanical stretching / buckling cycle! (0 = compressed high pop-up dome, 1 = stretched flatter dome)
        const stretch = e * (0.5 - 0.5 * Math.cos(elapsed * 1.15)) * 0.42;
        const ySlab = -0.46;
        const halfX = 1.02 + stretch * 0.42;
        const halfZ = 0.86;

        // 1. Crystal-clear optical PDMS silicone elastomer slab + twin brushed-aluminum stretcher clamp jaws + edge SMA
        addQuad(items, proj, ctx, [
          [-halfX, ySlab + 0.07, -halfZ], [halfX, ySlab + 0.07, -halfZ],
          [halfX, ySlab + 0.07, halfZ], [-halfX, ySlab + 0.07, halfZ],
        ], 'rgba(226, 240, 252, 0.46)', 'rgba(148, 163, 184, 0.65)', 1.2, 0.72);
        addBox(items, proj, ctx, -halfX - 0.14, ySlab + 0.02, 0, 0.26, 0.22, halfZ * 2.08, ALU_LIGHT, 'rgba(71,85,105,0.52)', 0.55);
        addBox(items, proj, ctx, halfX + 0.14, ySlab + 0.02, 0, 0.26, 0.22, halfZ * 2.08, ALU_LIGHT, 'rgba(71,85,105,0.52)', 0.55);
        // Gold edge-launch SMA connector on left aluminum clamp face
        addCylX(items, proj, ctx, -halfX - 0.46, -halfX - 0.24, ySlab + 0.03, 0, 0.10, 12, GOLD_PATCH, 'rgba(113,63,18,0.68)', 0.36, true);

        // 2. Serpentine stretchable gold microstrip feed line across PDMS top surface
        const ySurf = ySlab + 0.08;
        let prevS = [-halfX, ySurf, 0];
        for (let i = 1; i <= 10; i++) {
          const t = i / 10;
          const sx = -halfX + t * (halfX * 0.62);
          const sz = (i % 2 === 0 ? 1 : -1) * 0.11 * (1 - t * 0.3);
          const pt = [sx, ySurf, sz];
          addLine(items, proj, ctx, prevS, pt, 'rgb(218, 174, 62)', 2.2, 0.30);
          prevS = pt;
        }

        // 3. 3D compressive-buckling golden polyimide micro-ribbon helical dome popping up from 4 anchor pads!
        const Ranc = 0.54 + stretch * 0.34;
        const domeH = 0.96 - stretch * 0.72; // pops up tall when compressed, flattens smoothly when stretched!
        const steps = 26;
        for (let arm = 0; arm < 4; arm++) {
          const phi0 = (arm / 4) * Math.PI * 2 + Math.PI * 0.25;
          const ax = Math.cos(phi0) * Ranc, az = Math.sin(phi0) * Ranc;
          // Flat gold anchor pad bonded to silicone surface
          addShadedQuad(items, proj, ctx, [
            [ax - 0.09, ySurf + 0.005, az - 0.09], [ax + 0.09, ySurf + 0.005, az - 0.09],
            [ax + 0.09, ySurf + 0.005, az + 0.09], [ax - 0.09, ySurf + 0.005, az + 0.09],
          ], GOLD_PATCH, 'rgba(120,74,18,0.65)', 0.7, 0.22);

          // Buckled helical ribbon rising from anchor pad up to crown apex
          let prev = [ax, ySurf + 0.01, az];
          for (let s = 1; s <= steps; s++) {
            const u = s / steps;
            const r = Ranc * Math.cos(u * Math.PI * 0.46) * (1.0 + 0.16 * Math.sin(u * Math.PI));
            const phi = phi0 + u * Math.PI * 1.45;
            const y = ySurf + 0.01 + domeH * Math.sin(u * Math.PI * 0.5);
            const pt = [Math.cos(phi) * r, y, Math.sin(phi) * r];
            addLine(items, proj, ctx, prev, pt, 'rgb(226, 176, 46)', 3.6, -0.05);
            addLine(items, proj, ctx, prev, pt, 'rgb(252, 224, 128)', 1.2, -0.07);
            prev = pt;
          }
        }

        // 4. Live stretch-force arrows + rising frequency-tuned wavefront rings
        if (e > 0.05) {
          addArrow3D(items, proj, ctx, [-halfX - 0.34, ySlab + 0.18, halfZ * 0.65], [-halfX - 0.68, ySlab + 0.18, halfZ * 0.65],
            `rgba(14, 165, 233, ${(0.82 * e).toFixed(2)})`, 1.8, 5.5, -0.25);
          addArrow3D(items, proj, ctx, [halfX + 0.34, ySlab + 0.18, halfZ * 0.65], [halfX + 0.68, ySlab + 0.18, halfZ * 0.65],
            `rgba(14, 165, 233, ${(0.82 * e).toFixed(2)})`, 1.8, 5.5, -0.25);
          for (let k = 0; k < 2; k++) {
            const ph = (elapsed * 0.68 + k * 0.5) % 1;
            const yW = ySurf + domeH * 0.7 + ph * 0.85;
            const rW = 0.24 + ph * 0.56;
            const alpha = Math.sin(ph * Math.PI) * 0.74 * e;
            for (let s = 0; s < 22; s++) {
              const a0 = (s / 22) * Math.PI * 2, a1 = ((s + 1) / 22) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rW, yW, Math.sin(a0) * rW],
                [Math.cos(a1) * rW, yW, Math.sin(a1) * rW],
                `rgba(245, 158, 11, ${alpha.toFixed(2)})`, 1.8, -0.32);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // Paradigm 36: 拓扑谷霍尔边界态 — NO.197 拓扑谷霍尔边界态抗缺陷天线 (Valley-Hall VPC)
    //   CNC 全铝正/倒三角柱蜂窝谷光子晶体 + 中部 Z 形 120° 急弯拓扑畴壁 + 零背向散射穿弯波包 + 渐变三角喇叭端射！
    // ════════════════════════════════════════════════════════════════════════
    '197': {
      yaw0: 0.52,
      pitch0: -0.60,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 4.50,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `谷霍尔拓扑边界态 · 120° Z 形急弯零反射传输 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.44, 0, 2.52, 1.56, 0.08);

        const yBase = -0.26;
        // 1. CNC milled rectangular satin-aluminum photonic crystal baseplate + left gold SMA feed + right flared triangular horn!
        addBox(items, proj, ctx, -0.06, yBase, 0, 2.18, 0.16, 1.38, ALU, 'rgba(71,85,105,0.52)', 1.25);
        // Left gold 4-bolt edge-launch SMA feed launcher
        addBox(items, proj, ctx, -1.24, yBase + 0.04, 0.22, 0.22, 0.16, 0.24, GOLD_PATCH, 'rgba(113,63,18,0.68)', 0.55);
        addCylX(items, proj, ctx, -1.52, -1.32, yBase + 0.04, 0.22, 0.085, 10, GOLD_PATCH, 'rgba(113,63,18,0.68)', 0.50, true);
        // Right flared metallic triangular end-fire radiating horn lip
        const ySurf = yBase + 0.085;
        const hP = 0.22;
        addShadedQuad(items, proj, ctx, [
          [0.98, ySurf, -0.28], [1.46, ySurf, -0.52], [1.46, ySurf + hP, -0.52], [0.98, ySurf + hP, -0.28],
        ], ALU_LIGHT, 'rgba(71,85,105,0.55)', 0.8, 0.35);
        addShadedQuad(items, proj, ctx, [
          [0.98, ySurf, -0.14], [1.46, ySurf, 0.08], [1.46, ySurf + hP, 0.08], [0.98, ySurf + hP, -0.14],
        ], ALU_LIGHT, 'rgba(71,85,105,0.55)', 0.8, 0.35);

        // 2. Z-shaped topological domain-wall centerline (zWall(x)) separating upper (+valley) & lower (-valley) triangular pillar domains!
        const zWall = (x) => {
          if (x < -0.18) return 0.22;
          if (x > 0.24) return -0.22;
          return 0.22 - ((x + 0.18) / 0.42) * 0.44;
        };

        // Hexagonal lattice of machined aluminum equilateral triangular prism pillars (upward above Z-wall, inverted below!)
        const rows = 7, cols = 10;
        const dx = 0.195, dz = 0.18;
        const rTri = 0.068;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const px = -0.94 + c * dx + (r % 2) * (dx * 0.5);
            const pz = -0.54 + r * dz;
            const zw = zWall(px);
            if (Math.abs(pz - zw) < 0.115) continue; // crisp Z-shaped topological channel
            const isUpper = pz < zw;
            const dir = isUpper ? -1 : 1; // inverted orientation breaks inversion symmetry -> opposite Berry curvature!
            const triTop = [];
            for (let v = 0; v < 3; v++) {
              const a = (v * 2 * Math.PI) / 3 + (dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
              triTop.push([px + Math.cos(a) * rTri, ySurf + hP * 0.72, pz + Math.sin(a) * rTri]);
            }
            addShadedQuad(items, proj, ctx, triTop, ALU_LIGHT, 'rgba(71,85,105,0.55)', 0.65, 0.38, 0.68, 1.20);
            // Front vertical pillar face for crisp 3D machined prism height
            addShadedQuad(items, proj, ctx, [
              [triTop[0][0], ySurf, triTop[0][2]],
              [triTop[1][0], ySurf, triTop[1][2]],
              triTop[1], triTop[0],
            ], ALU_DARK, 'rgba(71,85,105,0.35)', 0.4, 0.42);
          }
        }

        // 3. Topologically protected valley-Hall edge-state pulse zipping around BOTH razor-sharp 120° Z-bends with ZERO backscattering!
        const zPath = [
          [-1.14, ySurf + 0.09, 0.22],
          [-0.18, ySurf + 0.09, 0.22],
          [0.24, ySurf + 0.09, -0.22],
          [1.24, ySurf + 0.09, -0.22],
        ];
        if (e > 0.04) {
          for (let i = 0; i < zPath.length - 1; i++) {
            addLine(items, proj, ctx, zPath[i], zPath[i + 1], `rgba(20, 184, 166, ${(0.88 * e).toFixed(2)})`, 3.6, -0.18);
            addLine(items, proj, ctx, zPath[i], zPath[i + 1], `rgba(167, 243, 208, ${(0.90 * e).toFixed(2)})`, 1.2, -0.20);
          }
          // Glowing wave-packet beads racing continuously along the Z-shaped topological highway!
          const segLens = [0.96, Math.hypot(0.42, 0.44), 1.00];
          const totLen = segLens[0] + segLens[1] + segLens[2];
          for (let b = 0; b < 4; b++) {
            let d = ((elapsed * 0.95 + b * 0.25) % 1) * totLen;
            let pt = zPath[0];
            for (let s = 0; s < 3; s++) {
              if (d <= segLens[s] || s === 2) {
                const u = Math.min(1, Math.max(0, d / segLens[s]));
                pt = [
                  zPath[s][0] + (zPath[s + 1][0] - zPath[s][0]) * u,
                  zPath[s][1],
                  zPath[s][2] + (zPath[s + 1][2] - zPath[s][2]) * u,
                ];
                break;
              }
              d -= segLens[s];
            }
            const bp = proj(pt[0], pt[1], pt[2]);
            items.push({ z: bp.z - 0.30, draw: () => drawSphere(ctx, bp, (0.056 * e) * bp.s, [14, 165, 233]) });
          }
          // Clean end-fire beam emerging from flared right triangular horn!
          addBeamLobe(items, proj, ctx, [1.34, ySurf + 0.09, -0.22], [1, 0.04, 0],
            1.02 * (0.35 + 0.65 * e), 0.22 * (0.35 + 0.65 * e),
            `rgba(20, 184, 166, ${(0.24 * e).toFixed(2)})`, `rgba(14, 165, 233, ${(0.60 * e).toFixed(2)})`, -0.34, 4.8);
          addArrow3D(items, proj, ctx, [1.34, ySurf + 0.09, -0.22], [1.34 + 1.08 * e, ySurf + 0.13, -0.22],
            `rgba(15, 118, 110, ${(0.95 * e).toFixed(2)})`, 2.2, 6.8, -0.42);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // NO.198 — 磁共振成像（MRI）鸟笼射频容积线圈 (Hayes 1985 Birdcage RF Coil)
    // 12 copper rungs + top/bottom segmented end-rings w/ chip capacitors +
    // translucent acrylic bore + rotating uniform circularly-polarized B1+ field!
    // ════════════════════════════════════════════════════════════════════════
    '198': {
      yaw0: 0.48,
      pitch0: -0.44,
      yawSwing: 0.28,
      swingRate: 0.34,
      dist: 5.15,
      hudColor: 'rgba(14, 116, 144, 0.94)',
      hudText: ({ deg }) => `MRI 鸟笼容积线圈 · m=1 余弦电流 · 旋转均匀圆极化 B1+ · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.76, 0, 1.70, 1.70, 0.08);

        const R = 0.62;
        const yBot = -0.54, yTop = 0.54;
        const N = 12;

        // 1. Subtle translucent acrylic cylindrical coil former
        const segs = 24;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const rA = R - 0.035;
          addQuad(items, proj, ctx, [
            [Math.cos(a0) * rA, yBot, Math.sin(a0) * rA],
            [Math.cos(a1) * rA, yBot, Math.sin(a1) * rA],
            [Math.cos(a1) * rA, yTop, Math.sin(a1) * rA],
            [Math.cos(a0) * rA, yTop, Math.sin(a0) * rA],
          ], 'rgba(203, 213, 225, 0.14)', 'rgba(148, 163, 184, 0.18)', 0.45, 0.35);
        }

        // 2. Top & bottom copper end-rings segmented by non-magnetic high-Q ceramic chip capacitors
        const bandH = 0.07;
        for (let i = 0; i < N; i++) {
          const a0 = (i / N) * Math.PI * 2;
          const a1 = ((i + 1) / N) * Math.PI * 2;
          const am = (a0 + a1) * 0.5;
          const daCap = 0.075;
          for (const yr of [yBot, yTop]) {
            // Left and right copper arc segments flanking each end-ring capacitor
            for (const [s0, s1] of [[a0, am - daCap], [am + daCap, a1]]) {
              addShadedQuad(items, proj, ctx, [
                [Math.cos(s0) * R, yr - bandH * 0.5, Math.sin(s0) * R],
                [Math.cos(s1) * R, yr - bandH * 0.5, Math.sin(s1) * R],
                [Math.cos(s1) * R, yr + bandH * 0.5, Math.sin(s1) * R],
                [Math.cos(s0) * R, yr + bandH * 0.5, Math.sin(s0) * R],
              ], COPPER_PLATE, 'rgba(124,45,18,0.52)', 0.6, 0.05);
            }
            // Non-magnetic ceramic chip capacitor straddling end-ring gap
            const cx = Math.cos(am) * (R + 0.015), cz = Math.sin(am) * (R + 0.015);
            addBox(items, proj, ctx, cx, yr, cz, 0.085, 0.085, 0.085, [216, 230, 238], 'rgba(71,85,105,0.65)', -0.02);
          }

          // 3. Vertical copper birdcage rungs with live m=1 cosine current I_n(t) = cos(phi_n - wt)
          const wRung = 0.055;
          const c0 = Math.cos(a0 - wRung), s0 = Math.sin(a0 - wRung);
          const c1 = Math.cos(a0 + wRung), s1 = Math.sin(a0 + wRung);
          addShadedQuad(items, proj, ctx, [
            [c0 * R, yBot, s0 * R],
            [c1 * R, yBot, s1 * R],
            [c1 * R, yTop, s1 * R],
            [c0 * R, yTop, s0 * R],
          ], COPPER_PLATE, 'rgba(124,45,18,0.55)', 0.65, 0.06);

          // Live current arrow along each rung proportional to cos(a0 - wt)
          if (e > 0.06) {
            const curr = Math.cos(a0 - wt);
            if (Math.abs(curr) > 0.16) {
              const rOut = R + 0.055;
              const rx = Math.cos(a0) * rOut, rz = Math.sin(a0) * rOut;
              const halfL = 0.34 * Math.abs(curr) * e;
              const dir = curr > 0 ? 1 : -1;
              const col = curr > 0
                ? `rgba(234, 88, 12, ${(0.88 * Math.abs(curr) * e).toFixed(2)})`
                : `rgba(2, 132, 199, ${(0.88 * Math.abs(curr) * e).toFixed(2)})`;
              addArrow3D(items, proj, ctx, [rx, -halfL * dir, rz], [rx, halfL * dir, rz], col, 2.0, 5.5, -0.14);
            }
          }
        }

        // 4. Quadrature dual-port 0° / 90° coax BNC/SMA feed connectors at bottom ring
        for (const ang of [0, Math.PI * 0.5]) {
          const px = Math.cos(ang) * (R + 0.14), pz = Math.sin(ang) * (R + 0.14);
          addBox(items, proj, ctx, px, yBot - 0.06, pz, 0.15, 0.11, 0.15, GOLD_PATCH, 'rgba(113,63,18,0.65)', 0.02);
          addLine(items, proj, ctx, [Math.cos(ang) * R, yBot, Math.sin(ang) * R], [px, yBot - 0.06, pz], 'rgba(180,83,9,0.85)', 2.4, 0.0);
        }

        // 5. Uniform rotating circularly-polarized transverse B1+ magnetic field inside hollow bore!
        const bVis = Math.max(0.55, e);
        const bx = Math.cos(wt), bz = Math.sin(wt);
        const halfB = 0.38 * bVis;
        for (const yy of [-0.28, 0, 0.28]) {
          for (const off of [-0.18, 0, 0.18]) {
            const ox = -bz * off, oz = bx * off;
            addArrow3D(items, proj, ctx,
              [ox - bx * halfB, yy, oz - bz * halfB],
              [ox + bx * halfB, yy, oz + bz * halfB],
              `rgba(2, 132, 199, ${(0.95 * bVis).toFixed(2)})`, 2.4, 6.2, -0.45);
          }
        }
        // Reference circle indicating smooth circular rotation of B1+ in the transverse plane
        for (let k = 0; k < 24; k++) {
          const p0 = (k / 24) * Math.PI * 2, p1 = ((k + 1) / 24) * Math.PI * 2;
          addLine(items, proj, ctx,
            [Math.cos(p0) * 0.40, 0, Math.sin(p0) * 0.40],
            [Math.cos(p1) * 0.40, 0, Math.sin(p1) * 0.40],
            `rgba(20, 184, 166, ${(0.55 * bVis).toFixed(2)})`, 1.4, -0.30);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // NO.199 — 贝尔实验室金属板人工介质凹透镜天线 (Kock 1946 Metal-Plate Lens, n < 1)
    // Parallel concave aluminum waveguide plates + rear brass pyramidal feed horn +
    // spherical wave entering -> accelerated outer channels -> flat collimated plane wave!
    // ════════════════════════════════════════════════════════════════════════
    '199': {
      yaw0: 0.52,
      pitch0: -0.32,
      yawSwing: 0.24,
      swingRate: 0.32,
      dist: 4.95,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `Kock 金属板凹透镜 · n < 1 (vp > c) 边缘加速准直 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.96, 0, 2.55, 1.50, 0.08);

        // 1. Dark lab mounting base & outer square lens frame at x = 0.05
        const xLens = 0.08;
        addBox(items, proj, ctx, xLens, -0.88, 0, 0.62, 0.12, 1.38, BLACK_ANO, 'rgba(15,23,42,0.55)', 0.9);
        // Top & bottom aluminum frame rails holding parallel plates
        addBox(items, proj, ctx, xLens, 0.74, 0, 0.84, 0.07, 1.32, ALU_DARK, 'rgba(51,65,85,0.55)', 0.35);
        addBox(items, proj, ctx, xLens, -0.74, 0, 0.84, 0.07, 1.32, ALU_DARK, 'rgba(51,65,85,0.55)', 0.35);

        // 2. Stack of 11 parallel vertical brushed aluminum concave waveguide plates!
        // Each plate is thin at y=0 (center) and wide at y=±0.68 (concave lens profile for n < 1 focusing!)
        const nPlates = 11;
        const ySegs = 8;
        const halfH = 0.69;
        for (let p = 0; p < nPlates; p++) {
          const pz = -0.58 + (p / (nPlates - 1)) * 1.16;
          for (let s = 0; s < ySegs; s++) {
            const u0 = -1 + (2 * s) / ySegs;
            const u1 = -1 + (2 * (s + 1)) / ySegs;
            const y0 = u0 * halfH, y1 = u1 * halfH;
            // Concave profile: back face parabolic concave, front face flat or mildly concave
            const xFront = xLens + 0.36;
            const xBack0 = xLens + 0.14 - 0.54 * (u0 * u0);
            const xBack1 = xLens + 0.14 - 0.54 * (u1 * u1);
            addShadedQuad(items, proj, ctx, [
              [xBack0, y0, pz], [xFront, y0, pz], [xFront, y1, pz], [xBack1, y1, pz],
            ], p % 2 === 0 ? ALU_LIGHT : ALU, 'rgba(71,85,105,0.44)', 0.55, 0.18);
          }
        }

        // 3. Rear pyramidal brass feed horn illuminating the concave face from focal point x = -1.32
        const xFeed = -1.32;
        addBox(items, proj, ctx, xFeed - 0.18, 0, 0, 0.24, 0.20, 0.22, BRASS_DARK, 'rgba(113,63,18,0.65)', 0.35);
        const hW0 = 0.10, hW1 = 0.25;
        const hPts = [
          [xFeed - 0.06, -hW0, -hW0], [xFeed - 0.06, hW0, -hW0], [xFeed - 0.06, hW0, hW0], [xFeed - 0.06, -hW0, hW0],
          [xFeed + 0.24, -hW1, -hW1], [xFeed + 0.24, hW1, -hW1], [xFeed + 0.24, hW1, hW1], [xFeed + 0.24, -hW1, hW1],
        ];
        for (const f of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) {
          addShadedQuad(items, proj, ctx, f.map((i) => hPts[i]), BRASS_RAW, 'rgba(113,63,18,0.6)', 0.65, 0.25);
        }
        // Feed pedestal
        addBox(items, proj, ctx, xFeed - 0.12, -0.49, 0, 0.08, 0.78, 0.08, BLACK_ANO, 'rgba(15,23,42,0.5)', 0.65);

        // 4. Spherical wavefronts from horn -> accelerated inside thick outer channels -> flat plane waves!
        const wVis = Math.max(0.65, e);
        const ph = (elapsed * 1.1) % 1;
        // Curved spherical wavefronts approaching concave rear face
        for (let k = 0; k < 3; k++) {
          const rad = 0.28 + ((k + ph) / 3) * 0.82;
          const alpha = (0.88 * (1 - rad / 1.45) * wVis).toFixed(2);
          for (let a = -5; a < 5; a++) {
            const t0 = (a / 5) * 0.56, t1 = ((a + 1) / 5) * 0.56;
            addLine(items, proj, ctx,
              [xFeed + 0.12 + Math.cos(t0) * rad, Math.sin(t0) * rad, 0],
              [xFeed + 0.12 + Math.cos(t1) * rad, Math.sin(t1) * rad, 0],
              `rgba(234, 88, 12, ${alpha})`, 2.3, -0.30);
          }
        }
        // Collimated flat plane wavefronts emerging from front face (+X)
        for (let k = 0; k < 3; k++) {
          const xw = xLens + 0.52 + ((k + ph) / 3) * 0.92;
          const alpha = (0.90 * (1 - ((k + ph) / 3) * 0.45) * wVis).toFixed(2);
          addLine(items, proj, ctx, [xw, -0.58, 0], [xw, 0.58, 0], `rgba(15, 118, 110, ${alpha})`, 2.6, -0.34);
          addLine(items, proj, ctx, [xw, 0, -0.50], [xw, 0, 0.50], `rgba(2, 132, 199, ${alpha})`, 2.0, -0.34);
        }
        addBeamLobe(items, proj, ctx, [xLens + 0.44, 0, 0], [1, 0, 0],
          1.12 * (0.45 + 0.55 * wVis), 0.25 * (0.45 + 0.55 * wVis),
          `rgba(20, 184, 166, ${(0.26 * wVis).toFixed(2)})`, `rgba(14, 165, 233, ${(0.62 * wVis).toFixed(2)})`, -0.38, 5.2);
        addArrow3D(items, proj, ctx, [xLens + 0.44, 0, 0], [xLens + 0.44 + 1.15 * wVis, 0, 0],
          `rgba(15, 118, 110, ${(0.95 * wVis).toFixed(2)})`, 2.4, 7.0, -0.45);
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // NO.200 — 阿尔福德水平极化全向环天线（航空 VOR Alford Loop）
    // 4-fold symmetric re-entrant folded aluminum square loop + central PTFE hub +
    // in-phase outer loop currents + cancelling diagonal feed currents + 360° H-pol omni!
    // ════════════════════════════════════════════════════════════════════════
    '200': {
      yaw0: 0.42,
      pitch0: -0.58,
      yawSwing: 0.28,
      swingRate: 0.34,
      dist: 4.35,
      hudColor: 'rgba(15, 118, 110, 0.94)',
      hudText: ({ deg }) => `航空 VOR 阿尔福德环 · 外框同相环流 · 360° 纯水平极化全向 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.78, 0, 2.25, 2.25, 0.08);

        const yLoop = 0.06;
        // 1. Vertical aluminum mast & mounting base
        addBox(items, proj, ctx, 0, -0.70, 0, 0.56, 0.09, 0.56, ALU_DARK, 'rgba(51,65,85,0.55)', 1.0);
        addBox(items, proj, ctx, 0, -0.34, 0, 0.14, 0.68, 0.14, ALU, 'rgba(71,85,105,0.5)', 0.7);
        // Central PTFE insulating hub & brass coaxial feed block
        addBox(items, proj, ctx, 0, yLoop, 0, 0.28, 0.18, 0.28, [238, 242, 246], 'rgba(100,116,139,0.55)', 0.22);
        addBox(items, proj, ctx, 0, yLoop + 0.10, 0, 0.14, 0.07, 0.14, GOLD_PATCH, 'rgba(113,63,18,0.65)', 0.12);

        // 2. Four identical L/re-entrant aluminum radiator segments forming the iconic Alford square loop
        const L = 0.84;
        const gap = 0.075;
        const barW = 0.12;
        const barH = 0.09;
        // 4 outer sides (slightly gapped at corners where they fold inward along diagonals)
        const outerBars = [
          { cx: 0, cz: L, sx: (L - gap) * 2, sz: barW, dir: [1, 0] },
          { cx: L, cz: 0, sx: barW, sz: (L - gap) * 2, dir: [0, -1] },
          { cx: 0, cz: -L, sx: (L - gap) * 2, sz: barW, dir: [-1, 0] },
          { cx: -L, cz: 0, sx: barW, sz: (L - gap) * 2, dir: [0, 1] },
        ];
        for (const b of outerBars) {
          addBox(items, proj, ctx, b.cx, yLoop, b.cz, b.sx, barH, b.sz, ALU_LIGHT, 'rgba(71,85,105,0.58)', 0.15);
        }

        // 4 pairs of closely-spaced parallel re-entrant diagonal feed arms connecting corners back to center hub
        const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
        for (const [sx, sz] of corners) {
          const inv = 1 / Math.SQRT2;
          const nx = -sz * inv, nz = sx * inv; // perpendicular to diagonal
          for (const side of [-1, 1]) {
            const off = side * 0.055;
            const pA = [sx * 0.15 + nx * off, yLoop, sz * 0.15 + nz * off];
            const pB = [sx * (L - 0.04) + nx * off, yLoop, sz * (L - 0.04) + nz * off];
            const hw = 0.028;
            addShadedQuad(items, proj, ctx, [
              [pA[0] - nx * hw, yLoop + barH * 0.45, pA[2] - nz * hw],
              [pA[0] + nx * hw, yLoop + barH * 0.45, pA[2] + nz * hw],
              [pB[0] + nx * hw, yLoop + barH * 0.45, pB[2] + nz * hw],
              [pB[0] - nx * hw, yLoop + barH * 0.45, pB[2] - nz * hw],
            ], ALU, 'rgba(71,85,105,0.55)', 0.55, 0.14);
          }
        }

        // 3. Live physics: In-phase outer loop currents + cancelling opposing inner diagonal currents + 360° H-pol waves!
        if (e > 0.05) {
          const phaseSign = Math.cos(wt) >= 0 ? 1 : -1;
          const mag = (0.35 + 0.65 * Math.abs(Math.cos(wt))) * e;
          // In-phase outer loop current arrows (all flowing same rotational sense -> pure H-pol omni!)
          for (const b of outerBars) {
            const dLen = 0.44 * mag * phaseSign;
            addArrow3D(items, proj, ctx,
              [b.cx - b.dir[0] * dLen, yLoop + 0.12, b.cz - b.dir[1] * dLen],
              [b.cx + b.dir[0] * dLen, yLoop + 0.12, b.cz + b.dir[1] * dLen],
              `rgba(234, 88, 12, ${(0.92 * e).toFixed(2)})`, 2.4, 6.5, -0.18);
          }
          // Opposing cancelling currents along each diagonal re-entrant pair
          for (const [sx, sz] of corners) {
            const inv = 1 / Math.SQRT2;
            const nx = -sz * inv, nz = sx * inv;
            for (const side of [-1, 1]) {
              const off = side * 0.065;
              const r0 = 0.28, r1 = 0.64;
              const a = [sx * r0 + nx * off, yLoop + 0.09, sz * r0 + nz * off];
              const b = [sx * r1 + nx * off, yLoop + 0.09, sz * r1 + nz * off];
              const col = `rgba(100, 116, 139, ${(0.65 * e).toFixed(2)})`;
              addArrow3D(items, proj, ctx, side > 0 ? a : b, side > 0 ? b : a, col, 1.3, 4.2, -0.06);
            }
          }
          // Expanding 360° horizontal-polarization omnidirectional radiation rings
          const ph = (elapsed * 0.85) % 1;
          for (let ring = 0; ring < 3; ring++) {
            const rr = 1.04 + ((ring + ph) / 3) * 0.66;
            const al = (0.68 * (1 - ((ring + ph) / 3)) * e).toFixed(2);
            const segs = 36;
            for (let k = 0; k < segs; k++) {
              const a0 = (k / segs) * Math.PI * 2, a1 = ((k + 1) / segs) * Math.PI * 2;
              addLine(items, proj, ctx,
                [Math.cos(a0) * rr, yLoop, Math.sin(a0) * rr],
                [Math.cos(a1) * rr, yLoop, Math.sin(a1) * rr],
                `rgba(20, 184, 166, ${al})`, 2.0, -0.22);
            }
          }
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // NO.201 — 环面多星同步通信反射面天线 (Parabolic Torus / Simulsat Multi-Beam)
    // Wide-screen parabolic-elevation × circular-azimuth stationary aluminum reflector +
    // curved focal feed-arc rail holding 5 corrugated brass horns -> 5 simultaneous satellite beams!
    // ════════════════════════════════════════════════════════════════════════
    '201': {
      yaw0: 0.36,
      pitch0: -0.36,
      yawSwing: 0.28,
      swingRate: 0.30,
      dist: 4.95,
      hudColor: 'rgba(14, 116, 144, 0.94)',
      hudText: ({ deg }) => `抛物环面多星天线 · 静止宽银幕铝镜 · 5 路同步卫星并发波束 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        const bVis = Math.max(0.65, e);
        drawShadow(ctx, proj, 0, -0.88, 0, 2.85, 1.75, 0.08);

        // 1. Parabolic-elevation × circular-azimuth wide-screen reflector facing CAMERA (-Z)!
        // Center of circular azimuth sweep at (0, 0, -1.42) in front of viewer; dish sits at +Z curving concave toward -Z!
        const azSegs = 14, elSegs = 6;
        const azMax = 0.62;
        const elMin = -0.48, elMax = 0.62;
        const R0 = 1.98;
        const zC = -1.42;
        const dishPt = (az, el) => {
          const r = R0 - 0.34 * (el * el) + 0.10 * el;
          return [Math.sin(az) * r, el + 0.06, zC + Math.cos(az) * r];
        };

        for (let i = 0; i < azSegs; i++) {
          const az0 = -azMax + (2 * azMax * i) / azSegs;
          const az1 = -azMax + (2 * azMax * (i + 1)) / azSegs;
          for (let j = 0; j < elSegs; j++) {
            const el0 = elMin + ((elMax - elMin) * j) / elSegs;
            const el1 = elMin + ((elMax - elMin) * (j + 1)) / elSegs;
            addShadedQuad(items, proj, ctx, [
              dishPt(az0, el0), dishPt(az0, el1), dishPt(az1, el1), dishPt(az1, el0),
            ], (i + j) % 2 === 0 ? ALU_LIGHT : ALU, 'rgba(71,85,105,0.38)', 0.55, 0.45);
          }
        }

        // Steel pedestal & backing support frame (behind dish at +Z)
        addBox(items, proj, ctx, 0, -0.80, 0.35, 1.60, 0.10, 0.95, ALU_DARK, 'rgba(30,41,59,0.55)', 1.15);
        for (const sx of [-0.62, 0, 0.62]) {
          addLine(items, proj, ctx, [sx, -0.76, 0.62], [sx * 1.12, 0.04, 0.64], 'rgba(51,65,85,0.85)', 3.2, 0.90);
          addLine(items, proj, ctx, [sx, -0.76, -0.04], [sx * 0.90, -0.24, 0.44], 'rgba(71,85,105,0.8)', 2.4, 0.85);
        }

        // 2. Curved focal feed-arc rail clearly in FRONT of the concave dish (toward -Z camera!)
        const Rf = 1.02;
        const yArc = -0.34;
        const arcPt = (az) => [Math.sin(az) * Rf, yArc, zC + Math.cos(az) * Rf];
        for (let i = 0; i < 12; i++) {
          const a0 = -0.50 + (1.00 * i) / 12;
          const a1 = -0.50 + (1.00 * (i + 1)) / 12;
          addLine(items, proj, ctx, arcPt(a0), arcPt(a1), 'rgba(30,41,59,0.95)', 4.5, -0.10);
        }
        for (const azLeg of [-0.46, 0.46]) {
          const ap = arcPt(azLeg);
          addLine(items, proj, ctx, ap, [ap[0], -0.80, ap[2] + 0.14], 'rgba(51,65,85,0.9)', 3.0, 0.10);
        }

        // 3. Five distinct corrugated brass feed horns along focal arc -> 5 simultaneous GEO satellite beams!
        const feedAzs = [-0.42, -0.21, 0, 0.21, 0.42];
        const beamCols = [
          ['rgba(20, 184, 166, ', 'rgba(15, 118, 110, '],
          ['rgba(14, 165, 233, ', 'rgba(2, 132, 199, '],
          ['rgba(245, 158, 11, ', 'rgba(217, 119, 6, '],
          ['rgba(14, 165, 233, ', 'rgba(2, 132, 199, '],
          ['rgba(20, 184, 166, ', 'rgba(15, 118, 110, '],
        ];
        for (let f = 0; f < feedAzs.length; f++) {
          const az = feedAzs[f];
          const fp = arcPt(az);
          // Corrugated brass feed horn clearly visible in foreground pointing toward the torus mirror
          addBox(items, proj, ctx, fp[0], fp[1] + 0.06, fp[2], 0.15, 0.14, 0.22, BRASS_RAW, 'rgba(113,63,18,0.72)', -0.18);
          const hit = dishPt(az, 0.12);
          const pulse = 0.65 + 0.35 * Math.sin(wt + f * 1.1);
          addLine(items, proj, ctx, [fp[0], fp[1] + 0.10, fp[2] + 0.08], hit,
            `${beamCols[f][1]}${(0.55 * bVis).toFixed(2)})`, 1.6, -0.22, [4, 4]);
          // Independent high-gain satellite beam reflecting forward & skyward (-Z, +Y) along azimuth az
          const dir = [Math.sin(az) * 0.90, 0.48, -Math.cos(az) * 0.90];
          const dNorm = Math.hypot(dir[0], dir[1], dir[2]);
          const uDir = [dir[0] / dNorm, dir[1] / dNorm, dir[2] / dNorm];
          const lenB = (0.94 + 0.12 * pulse) * (0.45 + 0.55 * bVis);
          addBeamLobe(items, proj, ctx, hit, uDir, lenB, 0.12 * (0.45 + 0.55 * bVis),
            `${beamCols[f][0]}${(0.24 * bVis).toFixed(2)})`, `${beamCols[f][1]}${(0.62 * bVis).toFixed(2)})`, -0.35, 5.6);
          addArrow3D(items, proj, ctx, hit,
            [hit[0] + uDir[0] * (lenB + 0.14), hit[1] + uDir[1] * (lenB + 0.14), hit[2] + uDir[2] * (lenB + 0.14)],
            `${beamCols[f][1]}${(0.95 * bVis).toFixed(2)})`, 2.0, 5.8, -0.42);
        }
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // NO.202 — 古鲍单导线表面波喇叭激励器（Goubau Single-Wire G-Line Launcher）
    // Twin facing spun-brass conical mode-converter horns on lab rail +
    // single dielectric-coated copper wire + bound TM01 radial-axial surface-wave rings!
    // ════════════════════════════════════════════════════════════════════════
    '202': {
      yaw0: 0.42,
      pitch0: -0.34,
      yawSwing: 0.24,
      swingRate: 0.34,
      dist: 4.45,
      hudColor: 'rgba(180, 83, 9, 0.94)',
      hudText: ({ deg }) => `古鲍单导线表面波 (G-Line) · TM01 紧束缚表面波导行 · ωt = ${deg}°`,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        const e = enter == null ? 1 : enter;
        drawShadow(ctx, proj, 0, -0.82, 0, 2.85, 1.15, 0.08);

        const yAxis = 0.08;
        // 1. Dark anodized laboratory optical/RF rail bench
        addBox(items, proj, ctx, 0, -0.74, 0, 2.75, 0.10, 0.56, BLACK_ANO, 'rgba(15,23,42,0.55)', 1.0);
        addBox(items, proj, ctx, 0, -0.68, 0, 2.65, 0.05, 0.22, ALU_DARK, 'rgba(51,65,85,0.5)', 0.85);

        // Helper to draw a facing spun-brass conical Goubau mode-converter horn
        const drawConicalHorn = (xThroat, xMouth, dir) => {
          const r0 = 0.085, r1 = 0.42;
          const segs = 16;
          for (let i = 0; i < segs; i++) {
            const a0 = (i / segs) * Math.PI * 2;
            const a1 = ((i + 1) / segs) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [xThroat, yAxis + Math.cos(a0) * r0, Math.sin(a0) * r0],
              [xThroat, yAxis + Math.cos(a1) * r0, Math.sin(a1) * r0],
              [xMouth, yAxis + Math.cos(a1) * r1, Math.sin(a1) * r1],
              [xMouth, yAxis + Math.cos(a0) * r1, Math.sin(a0) * r1],
            ], BRASS_RAW, 'rgba(113,63,18,0.42)', 0.5, 0.14);
          }
          // Rear gold coaxial connector & vertical pedestal post
          const xBack = xThroat - dir * 0.20;
          addCylX(items, proj, ctx, Math.min(xBack, xThroat), Math.max(xBack, xThroat), yAxis, 0, 0.082, 10, GOLD_PATCH, 'rgba(113,63,18,0.65)', 0.25, true);
          addBox(items, proj, ctx, (xThroat + xMouth) * 0.5, -0.34, 0, 0.11, 0.68, 0.11, ALU_DARK, 'rgba(51,65,85,0.55)', 0.48);
          addBox(items, proj, ctx, (xThroat + xMouth) * 0.5, -0.64, 0, 0.26, 0.09, 0.28, BLACK_ANO, 'rgba(15,23,42,0.55)', 0.52);
        };

        // Left launcher horn (opens +X) and right receiver horn (opens -X)
        drawConicalHorn(-1.26, -0.76, 1);
        drawConicalHorn(1.26, 0.76, -1);

        // 2. The iconic SINGLE dielectric-coated copper wire bridging both conical horns!
        addLine(items, proj, ctx, [-1.26, yAxis, 0], [1.26, yAxis, 0], 'rgba(203, 213, 225, 0.65)', 5.2, 0.02);
        addLine(items, proj, ctx, [-1.26, yAxis, 0], [1.26, yAxis, 0], 'rgba(180, 83, 9, 0.96)', 2.4, -0.02);

        // 3. Bound TM01 surface-wave field rings (concentric H-phi rings + radial E-rho spokes) sliding smoothly along the single wire!
        if (e > 0.04) {
          const nWaves = 5;
          const ph = (elapsed * 0.85) % 1;
          for (let w = 0; w < nWaves; w++) {
            const u = ((w + ph) / nWaves);
            const wx = -0.82 + u * 1.64;
            const env = Math.sin(u * Math.PI); // smoothly enters from left horn & exits into right horn
            const al = (0.85 * Math.pow(env, 0.45) * e).toFixed(2);
            const rRing = 0.26;
            const segs = 20;
            // Concentric magnetic field H_phi ring encircling the single wire
            for (let k = 0; k < segs; k++) {
              const a0 = (k / segs) * Math.PI * 2, a1 = ((k + 1) / segs) * Math.PI * 2;
              addLine(items, proj, ctx,
                [wx, yAxis + Math.cos(a0) * rRing, Math.sin(a0) * rRing],
                [wx, yAxis + Math.cos(a1) * rRing, Math.sin(a1) * rRing],
                `rgba(20, 184, 166, ${al})`, 2.0, -0.18);
            }
            // Radial TM01 electric field spokes extending cleanly from the coated wire surface
            for (let sp = 0; sp < 6; sp++) {
              const ang = (sp / 6) * Math.PI * 2 + wt * 0.2;
              const rOut = 0.34;
              addArrow3D(items, proj, ctx,
                [wx, yAxis + Math.cos(ang) * 0.05, Math.sin(ang) * 0.05],
                [wx + 0.06, yAxis + Math.cos(ang) * rOut, Math.sin(ang) * rOut],
                `rgba(14, 165, 233, ${al})`, 1.4, 4.0, -0.22);
            }
          }
          // Propagation direction indicator arrow along the wire
          addArrow3D(items, proj, ctx, [-0.36, yAxis + 0.48, 0], [0.36, yAxis + 0.48, 0],
            `rgba(180, 83, 9, ${(0.92 * e).toFixed(2)})`, 2.2, 6.2, -0.32);
        }
      },
    },
  };

  window.__registerAntenna3DScenes(SHOWCASE_SCENES);
})();
