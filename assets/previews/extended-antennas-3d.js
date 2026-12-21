// Extended Scheme B real-time 3D hover preview scenes:
//   - Group 02 (11): 011, 012, 013, 014, 016, 017, 018, 019, 020, 106, 107
//   - Group 03  (8): 021, 022, 023, 024, 025, 027, 028, 088
//   - Group 07  (6): 061, 062, 064, 066, 068, 108
// Plugs directly into window.__registerAntenna3DScenes provided by wire-antennas-3d.js.
(function () {
  if (typeof window === 'undefined' || !window.__ANTENNA_3D_HELPERS || !window.__registerAntenna3DScenes) return;

  const {
    heatColor,
    shade,
    drawArrow,
    drawSphere,
    drawShadow,
    drawEllipseRing,
    drawHubBox,
    drawDiscPlate,
    addLine,
    STEEL,
    DARK_METAL,
    BRASS,
    COPPER,
    GOLD,
  } = window.__ANTENNA_3D_HELPERS;

  const WOOD = [146, 102, 62];
  const TERM_RED = [185, 28, 28];
  const SLATE = [100, 116, 139];
  const PCB_BASE = [206, 224, 210];
  const CERAMIC = [235, 224, 198];

  function addQuad(items, proj, ctx, pts, fill, stroke, lw, zBias) {
    let zSum = 0;
    for (let i = 0; i < pts.length; i++) zSum += proj(pts[i][0], pts[i][1], pts[i][2]).z;
    items.push({
      z: zSum / pts.length + (zBias || 0),
      draw: () => {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const p = proj(pts[i][0], pts[i][1], pts[i][2]);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw || 0.9;
          ctx.stroke();
        }
        ctx.restore();
      },
    });
  }

  function addSlab(items, proj, ctx, x0, x1, y0, y1, z0, z1, topFill, sideFill, stroke, layerBias) {
    const b = layerBias || 0;
    const xm = (x0 + x1) * 0.5;
    const ym = (y0 + y1) * 0.5;
    const zm = (z0 + z1) * 0.5;
    const cZ = proj(xm, ym, zm).z;
    // Draw only front-facing vertical side faces (facing camera => smaller z than center)
    const sides = [
      { n: [0, 0, 1], c: [xm, ym, z1], pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
      { n: [0, 0, -1], c: [xm, ym, z0], pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]] },
      { n: [-1, 0, 0], c: [x0, ym, zm], pts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
      { n: [1, 0, 0], c: [x1, ym, zm], pts: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]] },
    ];
    for (const s of sides) {
      if (proj(s.c[0] + s.n[0] * 0.05, s.c[1] + s.n[1] * 0.05, s.c[2] + s.n[2] * 0.05).z < proj(s.c[0], s.c[1], s.c[2]).z) {
        addQuad(items, proj, ctx, s.pts, sideFill, stroke, 0.75, b + 0.04);
      }
    }
    if (topFill) {
      const tZ = proj(xm, y1, zm).z;
      addQuad(items, proj, ctx, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], topFill, stroke, 0.9, b + (cZ >= tZ ? -0.02 : 0.02));
    }
  }

  function drawGroundGrid(ctx, proj, xHalf, zHalf, y, nx, nz, color) {
    ctx.save();
    ctx.strokeStyle = color || 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 0.85;
    for (let i = 0; i <= nx; i++) {
      const x = -xHalf + (2 * xHalf * i) / nx;
      const a = proj(x, y, -zHalf);
      const b = proj(x, y, zHalf);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
    }
    for (let j = 0; j <= nz; j++) {
      const z = -zHalf + (2 * zHalf * j) / nz;
      const a = proj(-xHalf, y, z);
      const b = proj(xHalf, y, z);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawArcWave(ctx, proj, fn, segs, color, lw, dash) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1.35;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const [x, y, z] = fn(t);
      const p = proj(x, y, z);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function rgba(rgb, a) {
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`;
  }

  // Draws a subdivided flat surface heatmap on y=yTop in XZ plane, skipping any cell excluded by maskFn(xc, zc)
  function addPatchHeatGrid(items, proj, ctx, x0, x1, z0, z1, yTop, nx, nz, valFn, maskFn, zBias) {
    const dx = (x1 - x0) / nx;
    const dz = (z1 - z0) / nz;
    for (let ix = 0; ix < nx; ix++) {
      for (let iz = 0; iz < nz; iz++) {
        const ax = x0 + ix * dx;
        const bx = ax + dx;
        const az = z0 + iz * dz;
        const bz = az + dz;
        const cx = (ax + bx) * 0.5;
        const cz = (az + bz) * 0.5;
        if (maskFn && !maskFn(cx, cz)) continue;
        const v = valFn(cx, cz);
        const rgb = heatColor(v);
        addQuad(
          items, proj, ctx,
          [[ax, yTop, az], [bx, yTop, az], [bx, yTop, bz], [ax, yTop, bz]],
          shade(rgb, 1.02),
          shade(rgb, 1.00),
          0.9,
          zBias !== undefined ? zBias : -0.6
        );
      }
    }
  }

  const EXT_SCENES = {
    // =========================================================================
    // GROUP 02 — 02 短波与超长波大型天线 (11 款)
    // =========================================================================

    // NO.011 高频菱形行波天线 — 4 corner masts, diamond wires w/ symmetric traveling waves toward terminating resistor
    '011': {
      yaw0: 0.42, pitch0: -0.36, dist: 5.8, spinRate: 0.65,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        drawGroundGrid(ctx, proj, 1.35, 1.45, -0.76, 4, 4, 'rgba(148,163,184,0.24)');

        // Forward end-fire wave arcs radiating past terminating end (+Z)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const zc = 1.05 + wp * 0.72;
          const r = 0.24 + wp * 0.46;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.9 + t * 1.8;
            return [Math.sin(a) * r, 0.08 + Math.cos(a) * r * 0.25, zc + Math.cos(a) * r * 0.35];
          }, 18, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }

        const hw = 0.88;
        const hl = 1.18;
        const yW = 0.16;
        const corners = [
          [0, yW, -hl],   // feed apex
          [hw, yW, 0],    // right
          [0, yW, hl],    // terminator apex
          [-hw, yW, 0],   // left
        ];
        // 4 timber masts
        for (const [cx, , cz] of corners) {
          addLine(items, proj, ctx, [cx, -0.76, cz], [cx, yW + 0.06, cz], 0.028, WOOD, 0.02);
        }
        // Symmetric traveling wave along left & right arms from feed (-Z) to terminator (+Z)
        const paths = [
          [[0, yW, -hl], [hw, yW, 0], [0, yW, hl]],
          [[0, yW, -hl], [-hw, yW, 0], [0, yW, hl]],
        ];
        for (const pList of paths) {
          const segPerLeg = 14;
          for (let leg = 0; leg < 2; leg++) {
            const pA = pList[leg];
            const pB = pList[leg + 1];
            for (let i = 0; i < segPerLeg; i++) {
              const t0 = i / segPerLeg;
              const t1 = (i + 1) / segPerLeg;
              const s = (leg + (t0 + t1) * 0.5) * 0.5; // 0 at feed -> 1 at resistor
              const tw = Math.cos(wt * 1.35 - s * 8.4);
              const env = 0.55 + 0.45 * Math.abs(tw);
              const a = [pA[0] + (pB[0] - pA[0]) * t0, yW, pA[2] + (pB[2] - pA[2]) * t0];
              const b = [pA[0] + (pB[0] - pA[0]) * t1, yW, pA[2] + (pB[2] - pA[2]) * t1];
              addLine(items, proj, ctx, a, b, 0.026, heatColor((0.28 + 0.72 * Math.abs(tw)) * env * 1.05));
              if (i === 7) {
                const mid = proj((a[0] + b[0]) * 0.5, yW, (a[2] + b[2]) * 0.5);
                items.push({
                  z: mid.z - 0.08,
                  draw: () => drawArrow(ctx, proj(a[0], yW, a[2]), proj(b[0], yW, b[2]), 1, 0.45 + 0.55 * Math.abs(tw), 0.85),
                });
              }
            }
          }
        }
        // Feed box (-Z) and red terminating resistor (+Z)
        const fp = proj(0, yW, -hl);
        items.push({ z: fp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, yW, -hl], 0.16, 0.12, '#272f3b', false, 0.85) });
        const tp = proj(0, yW, hl);
        items.push({ z: tp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, yW, hl], 0.18, 0.11, '#991b1b', false, 0.55) });
      },
    },

    // NO.012 倒 V 形偶极子 — central mast, 110° apex angle drooping λ/4 arms
    '012': {
      yaw0: 0.34, pitch0: -0.22, dist: 5.4,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.84, 0.34);
        drawGroundGrid(ctx, proj, 1.35, 0.9, -0.82, 4, 2, 'rgba(148,163,184,0.22)');
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.54 + wi * 0.5) % 1;
          const r = 0.32 + wp * 0.98;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, 0.08 + Math.cos(a) * r * 0.72, Math.sin(a) * r], 34, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.3, [4, 5]);
        }
        // Central steel mast
        addLine(items, proj, ctx, [0, -0.82, 0], [0, 0.80, 0], 0.032, STEEL, 0.03);
        const apexY = 0.76;
        const armDx = 1.24; // ~110° apex angle (55° from vertical)
        const armDy = -0.87;
        for (const side of [-1, 1]) {
          const segs = 12;
          for (let i = 0; i < segs; i++) {
            const u0 = i / segs;
            const u1 = (i + 1) / segs;
            const mag = Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
            const a = [side * armDx * (0.04 + u0 * 0.96), apexY + armDy * (0.04 + u0 * 0.96), 0];
            const b = [side * armDx * (0.04 + u1 * 0.96), apexY + armDy * (0.04 + u1 * 0.96), 0];
            addLine(items, proj, ctx, a, b, 0.032, heatColor(Math.abs(mag) * colorEnv));
            if (i === 4) {
              const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, 0);
              items.push({
                z: mid.z - 0.08,
                draw: () => drawArrow(ctx, proj(a[0], a[1], 0), proj(b[0], b[1], 0), side * (inst >= 0 ? 1 : -1), 0.36 + 0.80 * Math.abs(inst), 0.86),
              });
            }
          }
          // Guy rope to ground anchor from wire tip
          const tip = [side * armDx, apexY + armDy, 0];
          addLine(items, proj, ctx, tip, [side * (armDx + 0.22), -0.82, 0], 0.014, [203, 213, 225]);
          const ins = proj(tip[0], tip[1], 0);
          items.push({ z: ins.z - 0.04, draw: () => drawSphere(ctx, ins, 0.042 * ins.s, BRASS) });
        }
        const bp = proj(0, apexY, 0);
        items.push({ z: bp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, apexY, 0], 0.16, 0.13, '#272f3b', true, 0.65 + 0.35 * Math.abs(inst)) });
      },
    },

    // NO.013 高频笼形宽带偶极子 — dual 6-wire cylindrical cages converging to central feed hub
    '013': {
      yaw0: 0.34, pitch0: -0.18, dist: 5.5,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.55 + wi * 0.5) % 1;
          const r = 0.36 + wp * 0.92;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, Math.cos(a) * r, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const nW = 6;
        const rC = 0.21;
        const xIn = 0.16;
        const xMid = 0.38;
        const xOut = 1.24;
        for (const side of [-1, 1]) {
          // End spider rings
          for (const xr of [xMid, xOut]) {
            drawEllipseRing(ctx, proj, (a) => [side * xr, Math.cos(a) * rC, Math.sin(a) * rC], 24, 'rgba(148,163,184,0.85)', 1.5);
          }
          // 6 parallel cage wires tapering from center feed cones into cylinder
          for (let k = 0; k < nW; k++) {
            const ang = (k / nW) * Math.PI * 2;
            const yk = Math.cos(ang) * rC;
            const zk = Math.sin(ang) * rC;
            // Taper cone wire
            addLine(items, proj, ctx, [side * xIn, 0, 0], [side * xMid, yk, zk], 0.015, heatColor(0.95 * colorEnv));
            // Parallel segmented cage wire
            const segs = 6;
            for (let i = 0; i < segs; i++) {
              const u0 = i / segs;
              const u1 = (i + 1) / segs;
              const mag = Math.cos(Math.PI * 0.48 * (0.14 + ((u0 + u1) * 0.5) * 0.86));
              addLine(
                items, proj, ctx,
                [side * (xMid + u0 * (xOut - xMid)), yk, zk],
                [side * (xMid + u1 * (xOut - xMid)), yk, zk],
                0.018, heatColor(Math.abs(mag) * colorEnv)
              );
            }
          }
          // Center-cage directional arrow
          const mid = proj(side * 0.72, 0.24, 0);
          items.push({
            z: mid.z - 0.12,
            draw: () => drawArrow(ctx, proj(side * 0.52, 0.24, 0), proj(side * 0.92, 0.24, 0), side * (inst >= 0 ? 1 : -1), 0.40 + 0.78 * Math.abs(inst), 0.88),
          });
        }
        // Central coax mast + feed insulator hub
        addLine(items, proj, ctx, [0, -0.78, 0], [0, -0.06, 0], 0.028, DARK_METAL, 0.02);
        const bp = proj(0, 0, 0);
        items.push({ z: bp.z - 0.1, draw: () => drawHubBox(ctx, proj, [0, 0, 0], 0.24, 0.16, '#272f3b', true, 0.65 + 0.35 * Math.abs(inst)) });
      },
    },

    // NO.014 扇形/鱼骨行波接收天线 — central twin-wire spine + 9 cross herringbone elements + traveling wave
    '014': {
      yaw0: 0.46, pitch0: -0.36, dist: 5.9, spinRate: 0.65,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.74, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.65 + wi * 0.5) % 1;
          const zc = 1.24 + wp * 0.62;
          const r = 0.22 + wp * 0.44;
          const alpha = Math.sin(wp * Math.PI) * 0.25;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [Math.sin(a) * r, 0.14, zc + Math.cos(a) * r * 0.35];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        const yW = 0.14;
        const zMin = -1.16;
        const zMax = 1.16;
        const nPairs = 9;
        // Support posts at ends and middle
        for (const zp of [zMin, 0, zMax]) {
          addLine(items, proj, ctx, [0, -0.74, zp], [0, yW, zp], 0.024, WOOD, 0.03);
        }
        // Twin backbone line with traveling wave from feed (-Z) to terminator (+Z)
        for (const ox of [-0.045, 0.045]) {
          const segs = 18;
          for (let i = 0; i < segs; i++) {
            const t0 = i / segs;
            const t1 = (i + 1) / segs;
            const tw = Math.cos(wt * 1.3 - (t0 + t1) * 0.5 * 8.5);
            const zA = zMin + t0 * (zMax - zMin);
            const zB = zMin + t1 * (zMax - zMin);
            addLine(items, proj, ctx, [ox, yW, zA], [ox, yW, zB], 0.018, heatColor(0.30 + 0.70 * Math.abs(tw)));
          }
        }
        // 9 symmetrical herringbone cross dipoles w/ progressive phase lag
        for (let k = 0; k < nPairs; k++) {
          const frac = (k + 0.5) / nPairs;
          const z = zMin + frac * (zMax - zMin);
          const halfW = 0.52;
          const ph = frac * 8.5;
          const elInst = Math.cos(wt * 1.3 - ph);
          const env = 0.54 + 0.46 * Math.abs(elInst);
          for (const side of [-1, 1]) {
            addLine(items, proj, ctx, [side * 0.045, yW, z], [side * halfW, yW, z], 0.018, heatColor((0.25 + 0.75 * Math.abs(elInst)) * env));
          }
          if (k === 2 || k === 5) {
            const mid = proj(0, yW + 0.08, z);
            items.push({
              z: mid.z - 0.1,
              draw: () => drawArrow(ctx, proj(0, yW + 0.08, z - 0.16), proj(0, yW + 0.08, z + 0.16), 1, 0.42 + 0.58 * Math.abs(elInst), 0.78),
            });
          }
        }
        const fp = proj(0, yW, zMin);
        items.push({ z: fp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, yW, zMin], 0.16, 0.12, '#272f3b', false, 0.85) });
        const tp = proj(0, yW, zMax);
        items.push({ z: tp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, yW, zMax], 0.16, 0.12, '#991b1b', false, 0.55) });
      },
    },

    // NO.016 高频近垂直入射天波天线 (NVIS) — low horizontal dipole over earth grid + mirror image + zenith dome arcs
    '016': {
      yaw0: 0.36, pitch0: -0.28, dist: 5.5,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.52, 0.34);
        drawGroundGrid(ctx, proj, 1.38, 0.92, -0.46, 5, 3, 'rgba(100,116,139,0.28)');
        // Subtle green-earth translucent plane
        addQuad(items, proj, ctx, [[-1.38, -0.46, -0.92], [1.38, -0.46, -0.92], [1.38, -0.46, 0.92], [-1.38, -0.46, 0.92]], 'rgba(220,235,222,0.28)', 'rgba(148,163,184,0.32)', 0.8, 3.0);

        // Straight-UP zenith skywave dome arcs reflecting off ionosphere
        for (let wi = 0; wi < 3; wi++) {
          const wp = (elapsed * 0.58 + wi / 3) % 1;
          const yc = -0.10 + wp * 1.18;
          const rx = 0.24 + wp * 0.72;
          const rz = 0.22 + wp * 0.62;
          const alpha = Math.sin(wp * Math.PI) * 0.30;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * rx, yc, Math.sin(a) * rz], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.45, [4, 4]);
        }

        const yW = -0.08;
        const hw = 1.06;
        // Two short field masts
        for (const side of [-1, 1]) {
          addLine(items, proj, ctx, [side * hw, -0.46, 0], [side * hw, yW + 0.04, 0], 0.025, WOOD, 0.02);
        }
        // Main low horizontal dipole
        const segs = 14;
        for (let i = 0; i < segs; i++) {
          const u0 = -1 + (2 * i) / segs;
          const u1 = -1 + (2 * (i + 1)) / segs;
          const mag = Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
          addLine(items, proj, ctx, [u0 * hw, yW, 0], [u1 * hw, yW, 0], 0.032, heatColor(Math.abs(mag) * colorEnv));
        }
        for (const xu of [-0.42, 0.42]) {
          const mid = proj(xu, yW, 0);
          items.push({ z: mid.z - 0.08, draw: () => drawArrow(ctx, proj(xu - 0.16, yW, 0), proj(xu + 0.16, yW, 0), inst >= 0 ? 1 : -1, 0.38 + 0.78 * Math.abs(inst), 0.85) });
        }
        const bp = proj(0, yW, 0);
        items.push({ z: bp.z - 0.1, draw: () => drawHubBox(ctx, proj, [0, yW, 0], 0.14, 0.10, '#272f3b', false, 0.7) });
        // Faint dashed antiphase mirror image below ground
        drawArcWave(ctx, proj, (t) => [-hw + t * 2 * hw, -0.82, 0], 12, 'rgba(100,116,139,0.34)', 1.5, [4, 4]);
      },
    },

    // NO.017 贝弗里奇低架行波接收天线 — very long low horizontal wire on short posts + terminator stake
    '017': {
      yaw0: 0.30, pitch0: -0.28, dist: 5.8, spinRate: 0.58,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.50, 0.36);
        drawGroundGrid(ctx, proj, 1.55, 0.75, -0.44, 6, 3, 'rgba(148,163,184,0.28)');
        // Low-elevation forward wave arcs skimming horizon (+X)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const xc = 1.38 + wp * 0.58;
          const r = 0.20 + wp * 0.42;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [xc + Math.cos(a) * r * 0.32, -0.10 + Math.cos(a) * r * 0.35, Math.sin(a) * r];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        const yW = -0.14;
        const x0 = -1.36;
        const x1 = 1.36;
        // 7 short wooden support poles
        for (let i = 0; i <= 6; i++) {
          const xp = x0 + (i / 6) * (x1 - x0);
          addLine(items, proj, ctx, [xp, -0.44, 0], [xp, yW + 0.04, 0], 0.02, WOOD, 0.02);
        }
        // Long horizontal wire with traveling wave
        const segs = 28;
        for (let i = 0; i < segs; i++) {
          const t0 = i / segs;
          const t1 = (i + 1) / segs;
          const tw = Math.cos(wt * 1.4 - (t0 + t1) * 0.5 * 11.5);
          const a = [x0 + t0 * (x1 - x0), yW, 0];
          const b = [x0 + t1 * (x1 - x0), yW, 0];
          addLine(items, proj, ctx, a, b, 0.026, heatColor(0.28 + 0.72 * Math.abs(tw)));
          if (i % 7 === 3) {
            const mid = proj((a[0] + b[0]) * 0.5, yW, 0);
            items.push({ z: mid.z - 0.08, draw: () => drawArrow(ctx, proj(a[0], yW, 0), proj(b[0], yW, 0), 1, 0.48 + 0.52 * Math.abs(tw), 0.85) });
          }
        }
        // Feed transformer (-X) and terminating resistor + ground stake (+X)
        const fp = proj(x0, yW - 0.08, 0);
        items.push({ z: fp.z - 0.08, draw: () => drawHubBox(ctx, proj, [x0, yW - 0.08, 0], 0.16, 0.14, '#272f3b', false, 0.8) });
        const tp = proj(x1, yW - 0.08, 0);
        items.push({ z: tp.z - 0.08, draw: () => drawHubBox(ctx, proj, [x1, yW - 0.08, 0], 0.16, 0.14, '#991b1b', false, 0.55) });
      },
    },

    // NO.018 中波广播拉线式防衰落铁塔 — tall 0.58λ guyed lattice tower w/ bright mid-height peak & horizon wave rings
    '018': {
      yaw0: 0.40, pitch0: -0.18, dist: 5.5,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.08, 0.28);
        // Ultra-flat low-elevation ground wave rings hugging the horizon
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const r = 0.28 + wp * 1.24;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.96, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.45, [4, 5]);
        }
        const yB = -1.04;
        const yT = 1.06;
        // Ceramic base insulator
        addLine(items, proj, ctx, [0, yB, 0], [0, yB + 0.10, 0], 0.052, [226, 232, 240]);
        // Two tiers of 3 diagonal guy wires
        for (const [gy, gr] of [[-0.20, 0.72], [0.56, 0.96]]) {
          for (let k = 0; k < 3; k++) {
            const ang = (k / 3) * Math.PI * 2 + 0.3;
            addLine(items, proj, ctx, [0, gy, 0], [Math.cos(ang) * gr, yB, Math.sin(ang) * gr], 0.011, [148, 163, 184], 0.02);
          }
        }
        // Anti-fading tower current distribution (~0.58λ): peak around mid-upper height, dip near base/node
        const segs = 20;
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs;
          const u1 = (i + 1) / segs;
          const u = (u0 + u1) * 0.5;
          const mag = Math.abs(Math.sin(Math.PI * 1.15 * (1 - u)));
          const rT = 0.048 * (1 - 0.35 * u);
          addLine(items, proj, ctx, [0, yB + 0.10 + u0 * (yT - yB - 0.10), 0], [0, yB + 0.10 + u1 * (yT - yB - 0.10), 0], rT, heatColor(mag * colorEnv));
          if (i === 12 || i === 5) {
            const yy = yB + 0.10 + u * (yT - yB - 0.10);
            const mid = proj(0, yy, 0);
            items.push({ z: mid.z - 0.12, draw: () => drawArrow(ctx, proj(0, yy - 0.11, 0), proj(0, yy + 0.11, 0), inst >= 0 ? 1 : -1, Math.max(0.32, mag) * (0.38 + 0.78 * Math.abs(inst)), 0.80) });
          }
        }
        // Red aviation beacon at tower peak
        const tip = proj(0, yT + 0.04, 0);
        items.push({ z: tip.z - 0.06, draw: () => drawSphere(ctx, tip, 0.055 * tip.s, TERM_RED) });
      },
    },

    // NO.019 伞形顶加载超长波对潜发射阵 — uniform high-current VLF tower + 8 drooping umbrella cables
    '019': {
      yaw0: 0.42, pitch0: -0.24, dist: 5.7,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.96, 0.36);
        // Massive low-elevation VLF ground waves
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.48 + wi * 0.5) % 1;
          const r = 0.42 + wp * 1.18;
          const alpha = Math.sin(wp * Math.PI) * 0.24;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.88, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.5, [5, 5]);
        }
        const yB = -0.92;
        const yT = 0.90;
        // Faint radial ground screen
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          addLine(items, proj, ctx, [0, yB, 0], [Math.cos(a) * 1.12, yB, Math.sin(a) * 1.12], 0.008, [203, 213, 225], 0.2);
        }
        // Uniform high current up entire vertical mast (top-hat loading keeps I high!)
        const segs = 12;
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs;
          const u1 = (i + 1) / segs;
          const mag = 0.98 - 0.14 * ((u0 + u1) * 0.5);
          addLine(items, proj, ctx, [0, yB + u0 * (yT - yB), 0], [0, yB + u1 * (yT - yB), 0], 0.044, heatColor(mag * colorEnv));
        }
        for (const ty of [-0.45, 0.08, 0.54]) {
          const mid = proj(0, ty, 0);
          items.push({ z: mid.z - 0.12, draw: () => drawArrow(ctx, proj(0, ty - 0.10, 0), proj(0, ty + 0.10, 0), inst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(inst), 0.78) });
        }
        // 8 drooping umbrella top-hat cables fanning outward with tapering current
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const rx = Math.cos(a) * 1.12;
          const rz = Math.sin(a) * 1.12;
          const cSegs = 8;
          for (let i = 0; i < cSegs; i++) {
            const t0 = i / cSegs;
            const t1 = (i + 1) / cSegs;
            const sag0 = -0.18 * Math.sin(t0 * Math.PI);
            const sag1 = -0.18 * Math.sin(t1 * Math.PI);
            const mag = 0.82 * (1 - ((t0 + t1) * 0.5) * 0.82);
            addLine(
              items, proj, ctx,
              [rx * t0, yT - t0 * 0.72 + sag0, rz * t0],
              [rx * t1, yT - t1 * 0.72 + sag1, rz * t1],
              0.017, heatColor(mag * colorEnv)
            );
          }
          // Non-conductive guy anchor segment down to earth
          addLine(items, proj, ctx, [rx, yT - 0.72, rz], [rx * 1.16, yB, rz * 1.16], 0.010, [148, 163, 184]);
        }
      },
    },

    // NO.020 山谷悬索式超长波天线 — twin ridges, catenary cable, 10 vertical in-phase downleads
    '020': {
      yaw0: 0.36, pitch0: -0.24, dist: 5.9, spinRate: 0.56,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.36);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.50 + wi * 0.5) % 1;
          const r = 0.42 + wp * 1.12;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.68, Math.sin(a) * r * 0.7], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.4, [4, 5]);
        }
        // Subtle stylized valley mountain ridges flanking left (-X) and right (+X)
        const ridgeColor = 'rgba(148,163,184,0.22)';
        const ridgeStroke = 'rgba(100,116,139,0.42)';
        addQuad(items, proj, ctx, [[-1.48, -0.74, -0.58], [-1.18, 0.76, 0], [-1.48, -0.74, 0.58]], ridgeColor, ridgeStroke, 1.0, 2.0);
        addQuad(items, proj, ctx, [[1.48, -0.74, -0.58], [1.18, 0.76, 0], [1.48, -0.74, 0.58]], ridgeColor, ridgeStroke, 1.0, 2.0);
        drawGroundGrid(ctx, proj, 1.32, 0.52, -0.74, 6, 2, 'rgba(148,163,184,0.22)');

        // Catenary suspension cable draped across the valley
        const catY = (x) => 0.44 + 0.32 * (x / 1.18) * (x / 1.18);
        const cSegs = 22;
        for (let i = 0; i < cSegs; i++) {
          const x0 = -1.18 + (2.36 * i) / cSegs;
          const x1 = -1.18 + (2.36 * (i + 1)) / cSegs;
          addLine(items, proj, ctx, [x0, catY(x0), 0], [x1, catY(x1), 0], 0.022, DARK_METAL);
        }
        // Exactly 10 equivalent vertical downleads pulsing in exact phase (matches 十路等效引下线)
        const nDown = 10;
        for (let k = 0; k < nDown; k++) {
          const x = -0.92 + (1.84 * k) / (nDown - 1);
          const yt = catY(x);
          const yb = -0.74;
          addLine(items, proj, ctx, [x, yb, 0], [x, yt, 0], 0.020, heatColor(0.92 * colorEnv));
          if (k === 1 || k === 4 || k === 8) {
            const yc = (yb + yt) * 0.5;
            const mid = proj(x, yc, 0);
            items.push({ z: mid.z - 0.1, draw: () => drawArrow(ctx, proj(x, yc - 0.10, 0), proj(x, yc + 0.10, 0), inst >= 0 ? 1 : -1, 0.40 + 0.72 * Math.abs(inst), 0.72) });
          }
        }
      },
    },

    // NO.106 四元阿德科克测向天线阵 (Adcock) — 4 vertical dipoles in square, antiphase pairs, figure-8 lobe sketch
    '106': {
      yaw0: 0.48, pitch0: -0.30, dist: 5.5,
      render({ ctx, proj, items, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.88, 0.34);
        // Horizontal figure-8 difference lobe sketch on ground plane
        const lobeAlpha = 0.22 + 0.16 * Math.abs(inst);
        drawEllipseRing(ctx, proj, (a) => {
          const r = 1.18 * Math.abs(Math.cos(a));
          return [Math.cos(a) * r, -0.68, Math.sin(a) * r];
        }, 64, `rgba(14,116,144,${lobeAlpha.toFixed(3)})`, 1.4, [4, 4]);

        // Shielded horizontal cross feed arms
        const d = 0.62;
        addLine(items, proj, ctx, [-d, 0, -d], [d, 0, d], 0.024, STEEL, 0.02);
        addLine(items, proj, ctx, [-d, 0, d], [d, 0, -d], 0.024, STEEL, 0.02);
        addLine(items, proj, ctx, [0, -0.86, 0], [0, 0, 0], 0.036, DARK_METAL, 0.02);

        // 4 vertical corner dipoles: opposite diagonal pairs in antiphase!
        const corners = [
          [-d, -d, +1],
          [d, d, -1],
          [-d, d, +1],
          [d, -d, -1],
        ];
        for (const [cx, cz, sign] of corners) {
          const phInst = inst * sign;
          const segs = 10;
          for (let i = 0; i < segs; i++) {
            const u0 = -1 + (2 * i) / segs;
            const u1 = -1 + (2 * (i + 1)) / segs;
            const mag = Math.cos(Math.PI * 0.44 * ((u0 + u1) * 0.5));
            addLine(items, proj, ctx, [cx, u0 * 0.72, cz], [cx, u1 * 0.72, cz], 0.028, heatColor(Math.abs(mag) * (0.55 + 0.45 * Math.abs(phInst))));
          }
          const mid = proj(cx, 0, cz);
          items.push({ z: mid.z - 0.1, draw: () => drawArrow(ctx, proj(cx, -0.16, cz), proj(cx, 0.16, cz), phInst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(phInst), 0.80) });
          const hp = proj(cx, 0, cz);
          items.push({ z: hp.z - 0.06, draw: () => drawSphere(ctx, hp, 0.044 * hp.s, sign > 0 ? [226, 48, 38] : [20, 68, 212]) });
        }
        const bp = proj(0, 0, 0);
        items.push({ z: bp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, 0, 0], 0.22, 0.16, '#272f3b', true, 0.7) });
      },
    },

    // NO.107 拖曳式浮线接收天线 — pale sea plane, tow-body node, long floating horizontal trailing wire
    '107': {
      yaw0: 0.36, pitch0: -0.32, dist: 5.8, spinRate: 0.54,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.58, 0.36);
        // Translucent sea surface plane with gentle animated ripples
        addQuad(items, proj, ctx, [[-1.56, -0.02, -0.78], [1.56, -0.02, -0.78], [1.56, -0.02, 0.78], [-1.56, -0.02, 0.78]], 'rgba(186,230,253,0.34)', 'rgba(14,116,144,0.28)', 0.9, 2.8);
        for (let r = 0; r < 3; r++) {
          const zLine = -0.46 + r * 0.46;
          drawArcWave(ctx, proj, (t) => {
            const x = -1.48 + t * 2.96;
            return [x, -0.01 + Math.sin(x * 4 - elapsed * 3.5 + r) * 0.02, zLine];
          }, 26, 'rgba(14,116,144,0.22)', 1.0);
        }
        // Small dark submarine/tow-body anchor beneath water at -X
        addLine(items, proj, ctx, [-1.42, -0.28, 0], [-0.94, -0.28, 0], 0.11, [30, 41, 59], 0.2);
        addLine(items, proj, ctx, [-1.16, -0.28, 0], [-1.16, -0.10, 0], 0.036, [51, 65, 85], 0.2);
        // Curved buoyant lead-up + long floating horizontal wire along water surface
        const pts = [];
        for (let i = 0; i <= 28; i++) {
          const t = i / 28;
          const x = -0.94 + t * 2.42;
          const y = t < 0.18 ? -0.28 + (t / 0.18) * 0.30 : 0.02 + Math.sin(x * 3.2 - elapsed * 2.8) * 0.022;
          pts.push([x, y, Math.sin(t * 2.5 - elapsed * 1.4) * 0.06 * t]);
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const t = i / (pts.length - 1);
          const tw = Math.cos(wt * 1.25 - t * 8.5);
          const env = 0.42 + 0.58 * (1 - t * 0.35);
          addLine(items, proj, ctx, pts[i], pts[i + 1], 0.028, heatColor((0.28 + 0.72 * Math.abs(tw)) * env), -0.5);
          if (i === 9 || i === 18) {
            const mid = proj(pts[i][0], pts[i][1] + 0.06, pts[i][2]);
            items.push({ z: mid.z - 1.0, draw: () => drawArrow(ctx, proj(pts[i][0], pts[i][1] + 0.06, pts[i][2]), proj(pts[i + 1][0], pts[i + 1][1] + 0.06, pts[i + 1][2]), 1, 0.46 + 0.54 * Math.abs(tw), 0.84) });
          }
        }
        // Bright orange float buoy at far tail end
        const tail = pts[pts.length - 1];
        const bp = proj(tail[0], tail[1], tail[2]);
        items.push({ z: bp.z - 1.0, draw: () => drawSphere(ctx, bp, 0.052 * bp.s, [234, 88, 12]) });
      },
    },

    // =========================================================================
    // GROUP 03 — 03 超宽带与非频变天线 / 螺旋 (8 款)
    // =========================================================================

    // NO.021 对数周期偶极子阵 (LPDA) — 13 tapering dipoles w/ glowing active region near middle + end-fire waves
    '021': {
      yaw0: 0.48, pitch0: -0.28, dist: 5.8, spinRate: 0.72,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        // End-fire wave arcs shooting off the SHORT-element front end (+Z)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.65 + wi * 0.5) % 1;
          const zc = 1.12 + wp * 0.68;
          const r = 0.22 + wp * 0.42;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [Math.sin(a) * r, 0.08, zc + Math.cos(a) * r * 0.34];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.45, [4, 4]);
        }
        // Twin parallel aluminum boom rails
        addLine(items, proj, ctx, [0, 0.14, -1.08], [0, 0.14, 1.06], 0.020, STEEL);
        addLine(items, proj, ctx, [0, 0.00, -1.08], [0, 0.00, 1.06], 0.020, STEEL);
        // 13 alternating log-periodic dipoles (τ = 0.84) with active-region Gaussian glow near middle
        const nEl = 13;
        const activeIdx = 6.2 + Math.sin(elapsed * 0.9) * 1.8; // slowly sweeps frequency across active zone!
        let zCur = -1.04;
        let halfLen = 0.96;
        for (let i = 0; i < nEl; i++) {
          const distAct = (i - activeIdx) / 2.2;
          const amp = Math.exp(-distAct * distAct * 0.72);
          const eInst = Math.cos(wt * 1.2 - i * 0.95);
          const yEl = i % 2 === 0 ? 0.14 : 0.00;
          const rgb = heatColor(0.18 + 0.82 * amp * (0.58 + 0.42 * Math.abs(eInst)));
          const rT = 0.016 + 0.014 * (halfLen / 0.96);
          addLine(items, proj, ctx, [-halfLen, yEl, zCur], [halfLen, yEl, zCur], rT, rgb);
          if (amp > 0.65 && halfLen > 0.28) {
            const mid = proj(0, yEl, zCur);
            items.push({ z: mid.z - 0.1, draw: () => drawArrow(ctx, proj(-0.18, yEl, zCur), proj(0.18, yEl, zCur), eInst >= 0 ? 1 : -1, amp * (0.45 + 0.55 * Math.abs(eInst)), 0.76) });
          }
          zCur += Math.max(0.08, 0.265 * (halfLen / 0.96));
          halfLen *= 0.84;
        }
        // Mounting stub
        addLine(items, proj, ctx, [0, -0.74, -0.30], [0, 0.00, -0.30], 0.032, DARK_METAL, 0.03);
      },
    },

    // NO.022 双锥宽带天线 — twin opposing conical wire cages + central feed hub
    '022': {
      yaw0: 0.34, pitch0: -0.20, dist: 5.4,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.76, 0.32);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.56 + wi * 0.5) % 1;
          const r = 0.38 + wp * 0.92;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, Math.cos(a) * r, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const nRib = 8;
        const rMax = 0.42;
        const xIn = 0.12;
        const xOut = 1.04;
        for (const side of [-1, 1]) {
          // Outer cone rim ring
          drawEllipseRing(ctx, proj, (a) => [side * xOut, Math.cos(a) * rMax, Math.sin(a) * rMax], 28, shade(heatColor(0.26 * colorEnv), 0.92), 2.2);
          // Mid support ring
          drawEllipseRing(ctx, proj, (a) => [side * 0.58, Math.cos(a) * rMax * 0.5, Math.sin(a) * rMax * 0.5], 24, 'rgba(148,163,184,0.55)', 1.2);
          for (let k = 0; k < nRib; k++) {
            const ang = (k / nRib) * Math.PI * 2;
            const segs = 6;
            for (let i = 0; i < segs; i++) {
              const t0 = i / segs;
              const t1 = (i + 1) / segs;
              const mag = 1 - ((t0 + t1) * 0.5) * 0.80;
              addLine(
                items, proj, ctx,
                [side * (xIn + t0 * (xOut - xIn)), Math.cos(ang) * rMax * t0, Math.sin(ang) * rMax * t0],
                [side * (xIn + t1 * (xOut - xIn)), Math.cos(ang) * rMax * t1, Math.sin(ang) * rMax * t1],
                0.018, heatColor(mag * colorEnv)
              );
            }
          }
          const mid = proj(side * 0.56, rMax * 0.52, 0);
          items.push({ z: mid.z - 0.12, draw: () => drawArrow(ctx, proj(side * 0.40, rMax * 0.34, 0), proj(side * 0.72, rMax * 0.68, 0), side * (inst >= 0 ? 1 : -1), 0.40 + 0.75 * Math.abs(inst), 0.82) });
        }
        addLine(items, proj, ctx, [0, -0.76, 0], [0, -0.06, 0], 0.028, DARK_METAL, 0.02);
        const bp = proj(0, 0, 0);
        items.push({ z: bp.z - 0.1, draw: () => drawHubBox(ctx, proj, [0, 0, 0], 0.22, 0.18, '#272f3b', true, 0.75) });
      },
    },

    // NO.023 盘锥天线 (Discone) — 8 radial horizontal disc wires + 8 sloping skirt cone rods
    '023': {
      yaw0: 0.40, pitch0: -0.24, dist: 5.4,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.98, 0.32);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.56 + wi * 0.5) % 1;
          const r = 0.44 + wp * 1.05;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.14, Math.sin(a) * r], 38, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const yDisc = 0.48;
        const yConeTop = 0.36;
        const yConeBot = -0.68;
        const rDisc = 0.66;
        const rSkirt = 0.84;
        const nRod = 8;

        // Top radial disc hub + 8 spokes
        const discHub = proj(0, yDisc, 0);
        items.push({ z: discHub.z - 0.06, draw: () => drawDiscPlate(ctx, proj, 0, yDisc, 0, 0.12, 'rgba(226,232,240,0.95)', '#475569', 20) });
        for (let k = 0; k < nRod; k++) {
          const a = (k / nRod) * Math.PI * 2;
          const segs = 5;
          for (let i = 0; i < segs; i++) {
            const t0 = i / segs;
            const t1 = (i + 1) / segs;
            const mag = 0.96 - ((t0 + t1) * 0.5) * 0.72;
            addLine(items, proj, ctx, [Math.cos(a) * rDisc * t0, yDisc, Math.sin(a) * rDisc * t0], [Math.cos(a) * rDisc * t1, yDisc, Math.sin(a) * rDisc * t1], 0.019, heatColor(mag * colorEnv));
          }
          // Skirt cone sloping rod
          for (let i = 0; i < segs; i++) {
            const t0 = i / segs;
            const t1 = (i + 1) / segs;
            const mag = 0.96 - ((t0 + t1) * 0.5) * 0.78;
            addLine(
              items, proj, ctx,
              [Math.cos(a) * (0.08 + rSkirt * t0), yConeTop + (yConeBot - yConeTop) * t0, Math.sin(a) * (0.08 + rSkirt * t0)],
              [Math.cos(a) * (0.08 + rSkirt * t1), yConeTop + (yConeBot - yConeTop) * t1, Math.sin(a) * (0.08 + rSkirt * t1)],
              0.020, heatColor(mag * colorEnv)
            );
          }
          if (k === 0 || k === 4) {
            const mid = proj(Math.cos(a) * 0.44, -0.14, Math.sin(a) * 0.44);
            items.push({ z: mid.z - 0.1, draw: () => drawArrow(ctx, proj(Math.cos(a) * 0.30, 0.04, Math.sin(a) * 0.30), proj(Math.cos(a) * 0.58, -0.32, Math.sin(a) * 0.58), inst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(inst), 0.78) });
          }
        }
        // Bottom skirt stabilization ring + center coax stem
        drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * (0.08 + rSkirt), yConeBot, Math.sin(a) * (0.08 + rSkirt)], 32, 'rgba(148,163,184,0.48)', 1.2, [4, 4]);
        addLine(items, proj, ctx, [0, -0.98, 0], [0, yConeTop, 0], 0.028, DARK_METAL, 0.03);
      },
    },

    // NO.024 平面领结偶极子 (Bowtie) — twin flat wings of 13 radial wires each, hot feed apex
    '024': {
      yaw0: 0.32, pitch0: -0.30, dist: 5.4,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const r = 0.36 + wp * 0.96;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, Math.cos(a) * r, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const xIn = 0.09;
        const xOut = 1.18;
        const zHalf = 0.62;
        const nWire = 13; // matches spec: 每翼由 13 条互耦细线近似
        for (const side of [-1, 1]) {
          // Subtle translucent copper wing backing plate
          addQuad(
            items, proj, ctx,
            [[side * xIn, 0, -0.04], [side * xOut, 0, -zHalf], [side * xOut, 0, zHalf], [side * xIn, 0, 0.04]],
            'rgba(241,245,249,0.55)', 'rgba(148,163,184,0.45)', 0.9, 1.8
          );
          for (let k = 0; k < nWire; k++) {
            const f = (k / (nWire - 1)) * 2 - 1; // -1..1
            const zEnd = f * zHalf;
            const zStart = f * 0.04;
            const segs = 5;
            for (let i = 0; i < segs; i++) {
              const t0 = i / segs;
              const t1 = (i + 1) / segs;
              const u = (t0 + t1) * 0.5;
              // Stronger current near feed apex and outer flaring edges
              const edgeBoost = 0.14 * Math.abs(f);
              const mag = Math.min(1, (1 - u * 0.78) + edgeBoost);
              addLine(
                items, proj, ctx,
                [side * (xIn + t0 * (xOut - xIn)), 0.01, zStart + t0 * (zEnd - zStart)],
                [side * (xIn + t1 * (xOut - xIn)), 0.01, zStart + t1 * (zEnd - zStart)],
                0.015, heatColor(mag * colorEnv), -0.4
              );
            }
          }
          const mid = proj(side * 0.58, 0.06, 0);
          items.push({ z: mid.z - 1.2, draw: () => drawArrow(ctx, proj(side * 0.36, 0.06, 0), proj(side * 0.80, 0.06, 0), side * (inst >= 0 ? 1 : -1), 0.42 + 0.76 * Math.abs(inst), 0.88) });
        }
        const bp = proj(0, 0, 0);
        items.push({ z: bp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, 0, 0], 0.14, 0.12, '#272f3b', false, 0.8) });
      },
    },

    // NO.025 平面阿基米德螺旋天线 — cavity backing + 2 interleaved r = aφ arms w/ rotating traveling wave
    '025': {
      yaw0: 0.25, pitch0: -0.44, dist: 5.3, spinRate: 0.65,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        // Dark absorber cavity backing cylinder
        drawDiscPlate(ctx, proj, 0, -0.24, 0, 0.96, 'rgba(51,65,85,0.92)', '#1e293b', 40);
        drawDiscPlate(ctx, proj, 0, -0.04, 0, 0.96, 'rgba(248,250,252,0.96)', '#94a3b8', 40);
        // Rising circularly-polarized wave rings lifting off the spiral face
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const yw = 0.08 + wp * 0.98;
          const rw = 0.32 + wp * 0.52;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 3.2) * rw, yw, Math.sin(a + elapsed * 3.2) * rw], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Two self-complementary Archimedean spiral arms r = a * phi
        const turns = 3.5;
        const segs = 100;
        const rMax = 0.86;
        for (let arm = 0; arm < 2; arm++) {
          const aOff = arm * Math.PI;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const phi = t * turns * Math.PI * 2;
            const r = 0.06 + t * (rMax - 0.06);
            pts.push([Math.cos(phi + aOff) * r, 0.00, Math.sin(phi + aOff) * r]);
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.4 - t * 11.0 + aOff);
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.025, heatColor(0.28 + 0.72 * Math.abs(tw)), -0.02);
          }
        }
        const bp = proj(0, 0.02, 0);
        items.push({ z: bp.z - 0.08, draw: () => drawSphere(ctx, bp, 0.055 * bp.s, GOLD) });
      },
    },

    // NO.027 锥面四臂对数螺旋天线 — 4 self-similar arms wrapping a frustum cone, backward CP beam off narrow apex!
    '027': {
      yaw0: 0.42, pitch0: -0.26, dist: 5.5, spinRate: 0.72,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.96, 0.34);
        // Backward end-fire CP wave rings shooting straight off the NARROW TOP APEX
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.65 + wi * 0.5) % 1;
          const yw = 0.88 + wp * 0.64;
          const rw = 0.20 + wp * 0.44;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 3.6) * rw, yw, Math.sin(a + elapsed * 3.6) * rw], 28, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Subtle cone base & top wireframe rims
        drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * 0.78, -0.78, Math.sin(a) * 0.78], 32, 'rgba(148,163,184,0.34)', 1.1);
        drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * 0.20, 0.78, Math.sin(a) * 0.20], 24, 'rgba(148,163,184,0.42)', 1.1);
        // 4 arms in progressive 90° quadrature
        const segs = 72;
        const turns = 1.65;
        for (let arm = 0; arm < 4; arm++) {
          const aOff = (arm / 4) * Math.PI * 2;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs; // 0 = top narrow apex -> 1 = wide bottom base
            const r = 0.20 + Math.pow(t, 1.15) * 0.58;
            const y = 0.78 - t * 1.56;
            const ang = aOff + t * turns * Math.PI * 2;
            pts.push([Math.cos(ang) * r, y, Math.sin(ang) * r]);
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.4 - t * 9.5 + aOff);
            const activeBand = Math.exp(-Math.pow((t - 0.45) / 0.34, 2));
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.025, heatColor(0.24 + 0.76 * (0.45 + 0.55 * activeBand) * Math.abs(tw)));
          }
        }
      },
    },

    // NO.028 四臂对数正弦天线 (Sinuous) — 4 zigzagging sinuous arms on circular disc, orthogonal dual-pol active pair
    '028': {
      yaw0: 0.28, pitch0: -0.44, dist: 5.3, spinRate: 0.62,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        drawDiscPlate(ctx, proj, 0, -0.18, 0, 0.96, 'rgba(51,65,85,0.88)', '#1e293b', 40);
        drawDiscPlate(ctx, proj, 0, -0.02, 0, 0.96, 'rgba(248,250,252,0.96)', '#94a3b8', 40);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const yw = 0.08 + wp * 0.92;
          const rw = 0.30 + wp * 0.54;
          const alpha = Math.sin(wp * Math.PI) * 0.24;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * rw, yw, Math.sin(a) * rw], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
        }
        // 4 sinuous arms: phi(r) = alpha * sin(pi * ln(r/r0) / ln(tau))
        const alphaAmp = 0.56;
        const tau = 0.72;
        const r0 = 0.09;
        const rMax = 0.86;
        const segs = 76;
        for (let arm = 0; arm < 4; arm++) {
          const baseAng = (arm / 4) * Math.PI * 2;
          const isPairA = arm % 2 === 0;
          const pairInst = isPairA ? Math.cos(wt) : Math.cos(wt + Math.PI * 0.5);
          const pairEnv = isPairA ? 0.62 + 0.38 * Math.abs(pairInst) : 0.34 + 0.38 * Math.abs(pairInst);
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const r = r0 * Math.pow(rMax / r0, t);
            const phi = baseAng + alphaAmp * Math.sin((Math.PI * Math.log(r / r0)) / Math.log(tau));
            pts.push([Math.cos(phi) * r, 0.01, Math.sin(phi) * r]);
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.25 - t * 6.5 + (isPairA ? 0 : Math.PI * 0.5));
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.022, heatColor((0.26 + 0.74 * Math.abs(tw)) * pairEnv), -0.02);
          }
        }
        const bp = proj(0, 0.02, 0);
        items.push({ z: bp.z - 0.08, draw: () => drawSphere(ctx, bp, 0.05 * bp.s, GOLD) });
      },
    },

    // NO.088 四臂螺旋卫星手持电话天线 (QHA) — 4 half-turn helical arms in 90° quadrature + wide cardioid sky rings
    '088': {
      yaw0: 0.45, pitch0: -0.24, dist: 5.2,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -1.04, 0.24);
        // Wide cardioid hemisphere skywave arcs
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const yw = 0.28 + wp * 0.86;
          const rw = 0.36 + wp * 0.68;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 2.8) * rw, yw, Math.sin(a + elapsed * 2.8) * rw], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
        }
        // Bottom handheld stub & collar
        addLine(items, proj, ctx, [0, -0.98, 0], [0, -0.56, 0], 0.095, [39, 47, 59], 0.02);
        addLine(items, proj, ctx, [0, -0.60, 0], [0, -0.50, 0], 0.14, STEEL);
        // Top & bottom rings joining 4 half-turn arms
        const rH = 0.24;
        const yBot = -0.48;
        const yTop = 0.66;
        drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * rH, yTop, Math.sin(a) * rH], 24, 'rgba(148,163,184,0.85)', 2.0);
        drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * rH, yBot, Math.sin(a) * rH], 24, 'rgba(148,163,184,0.85)', 2.0);
        // 4 arms each twisting 180° (half turn!) in 90° progressive quadrature
        const segs = 28;
        for (let arm = 0; arm < 4; arm++) {
          const aOff = (arm / 4) * Math.PI * 2;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const ang = aOff + t * Math.PI;
            pts.push([Math.cos(ang) * rH, yBot + t * (yTop - yBot), Math.sin(ang) * rH]);
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.3 - t * 3.14 + aOff);
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.026, heatColor(0.28 + 0.72 * Math.abs(tw)));
          }
          const mid = proj(...pts[14]);
          items.push({ z: mid.z - 0.08, draw: () => drawArrow(ctx, proj(...pts[11]), proj(...pts[17]), 1, 0.45 + 0.55 * Math.abs(Math.cos(wt * 1.3 + aOff)), 0.74) });
        }
        // Cross top bars
        addLine(items, proj, ctx, [-rH, yTop, 0], [rH, yTop, 0], 0.018, BRASS);
        addLine(items, proj, ctx, [0, yTop, -rH], [0, yTop, rH], 0.018, BRASS);
      },
    },

    // =========================================================================
    // GROUP 07 — 07 平面贴片入门经典 (6 款 — animated surface current heatmaps!)
    // =========================================================================

    // NO.061 经典矩形微带贴片天线 — inset-fed patch w/ sinusoidal surface current + fringing E-field arrows
    '061': {
      yaw0: 0.42, pitch0: -0.44, dist: 5.2, spinRate: 0.62,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        // Broadside upward wave rings radiating from patch face
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const yw = 0.22 + wp * 0.96;
          const r = 0.30 + wp * 0.58;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, yw, Math.sin(a) * r], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Ground plane + FR4 dielectric substrate slab (strict vertical painter's layers)
        addSlab(items, proj, ctx, -1.16, 1.16, -0.22, -0.14, -0.96, 0.96, 'rgba(203,213,225,0.92)', 'rgba(148,163,184,0.88)', '#64748b', 4.0);
        addSlab(items, proj, ctx, -1.14, 1.14, -0.14, 0.02, -0.94, 0.94, rgba(PCB_BASE, 0.94), 'rgba(167,196,174,0.92)', '#64748b', 2.0);

        // Subdivided patch surface current heatmap (TM10: max along center z=0, zero at front/back z=±0.54)
        addPatchHeatGrid(
          items, proj, ctx,
          -0.66, 0.66, -0.54, 0.54, 0.032, 10, 10,
          (cx, cz) => {
            const jMag = Math.cos((Math.PI * cz) / 1.16);
            return Math.max(0.10, Math.abs(jMag) * colorEnv);
          },
          (cx, cz) => !(cz > 0.28 && Math.abs(cx) > 0.075 && Math.abs(cx) < 0.165), // twin inset notches!
          -0.8
        );
        // Microstrip inset feed line
        addQuad(items, proj, ctx, [[-0.065, 0.034, 0.26], [0.065, 0.034, 0.26], [0.065, 0.034, 0.94], [-0.065, 0.034, 0.94]], shade(COPPER, 1.12), '#7c2d12', 0.85, -1.2);

        // Co-phased surface current arrows along resonant Z axis
        for (const ox of [-0.36, 0, 0.36]) {
          const mid = proj(ox, 0.06, 0);
          items.push({ z: mid.z - 2.0, draw: () => drawArrow(ctx, proj(ox, 0.06, -0.22), proj(ox, 0.06, 0.22), inst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(inst), 0.82) });
        }
        // Glowing fringing E-field indicator bars at the two radiating open edges (z = ±0.57)
        addLine(items, proj, ctx, [-0.66, 0.04, -0.57], [0.66, 0.04, -0.57], 0.022, heatColor(0.92 * colorEnv), -1.4);
        addLine(items, proj, ctx, [-0.66, 0.04, 0.57], [0.66, 0.04, 0.57], 0.022, heatColor(0.92 * colorEnv), -1.4);
      },
    },

    // NO.062 切角单馈圆极化微带贴片 — ceramic thick block, truncated diagonal corners, rotating CP surface mode!
    '062': {
      yaw0: 0.42, pitch0: -0.44, dist: 5.2, spinRate: 0.58,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.32);
        // Rotating circularly-polarized sky rings
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const yw = 0.26 + wp * 0.96;
          const r = 0.26 + wp * 0.56;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 3.4) * r, yw, Math.sin(a + elapsed * 3.4) * r], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Dark-green square PCB base w/ gold perimeter via stitches + thick white ceramic patch block (matches cover!)
        addSlab(items, proj, ctx, -1.06, 1.06, -0.26, -0.16, -1.06, 1.06, 'rgba(22,78,52,0.96)', 'rgba(14,52,34,0.96)', '#0f291c', 4.0);
        for (let vi = -4; vi <= 4; vi++) {
          const v = vi * 0.23;
          for (const [vx, vz] of [[v, -0.96], [v, 0.96], [-0.96, v], [0.96, v]]) {
            const vp = proj(vx, -0.15, vz);
            items.push({ z: vp.z + 2.8, draw: () => drawSphere(ctx, vp, 0.022 * vp.s, GOLD) });
          }
        }
        addSlab(items, proj, ctx, -0.74, 0.74, -0.16, 0.12, -0.74, 0.74, 'rgba(246,245,240,0.98)', 'rgba(224,222,214,0.96)', '#94a3b8', 2.0);

        const ang = wt * 1.15;
        const ux = Math.cos(ang), uz = Math.sin(ang);
        addPatchHeatGrid(
          items, proj, ctx,
          -0.66, 0.66, -0.66, 0.66, 0.132, 12, 12,
          (cx, cz) => {
            const projCoord = cx * ux + cz * uz;
            return Math.max(0.14, Math.abs(Math.cos(projCoord * 2.15)) * 0.98);
          },
          (cx, cz) => {
            if (cx - cz > 1.02) return false;
            if (cz - cx > 1.02) return false;
            return true;
          },
          -0.8
        );
        const mid = proj(0, 0.18, 0);
        items.push({ z: mid.z - 2.0, draw: () => drawArrow(ctx, proj(-ux * 0.28, 0.18, -uz * 0.28), proj(ux * 0.28, 0.18, uz * 0.28), 1, 0.95, 1.02) });
        const fp = proj(0, 0.15, 0.34);
        items.push({ z: fp.z - 1.6, draw: () => drawSphere(ctx, fp, 0.044 * fp.s, BRASS) });
      },
    },

    // NO.064 U 形槽宽带贴片 (Huynh–Lee) — thick air/foam substrate + U-slot cutout + dual-mode coupled current
    '064': {
      yaw0: 0.44, pitch0: -0.44, dist: 5.3, spinRate: 0.60,
      render({ ctx, proj, items, elapsed, wt, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const yw = 0.24 + wp * 0.92;
          const r = 0.30 + wp * 0.56;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, yw, Math.sin(a) * r], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Warm copper ground plate + 4 crisp corner vertical standoff posts cleanly air-suspending the U-slot patch (exact cover!)
        addSlab(items, proj, ctx, -1.16, 1.16, -0.28, -0.20, -0.96, 0.96, 'rgba(212,142,96,0.96)', 'rgba(174,104,64,0.94)', '#7c2d12', 4.0);
        for (const [px, pz] of [[-0.70, -0.52], [0.70, -0.52], [0.70, 0.52], [-0.70, 0.52]]) {
          addLine(items, proj, ctx, [px, -0.20, pz], [px, 0.095, pz], 0.022, [224, 232, 240], 1.2);
        }
        // Vertical brass probe stem underneath
        addLine(items, proj, ctx, [0, -0.20, 0.06], [0, 0.095, 0.06], 0.026, BRASS, 0.6);

        const tongueInst = Math.cos(wt + 0.72);
        addPatchHeatGrid(
          items, proj, ctx,
          -0.76, 0.76, -0.58, 0.58, 0.095, 12, 10,
          (cx, cz) => {
            const inTongue = Math.abs(cx) < 0.26 && cz > -0.20 && cz < 0.36;
            if (inTongue) return Math.max(0.24, Math.abs(Math.cos(cz * 2.2)) * (0.58 + 0.42 * Math.abs(tongueInst)));
            return Math.max(0.12, Math.abs(Math.cos((Math.PI * cz) / 1.24)) * colorEnv);
          },
          (cx, cz) => {
            const leftArm = cx > -0.39 && cx < -0.25 && cz > -0.24 && cz < 0.38;
            const rightArm = cx > 0.25 && cx < 0.39 && cz > -0.24 && cz < 0.38;
            const bottomBar = Math.abs(cx) <= 0.39 && cz > -0.34 && cz < -0.20;
            return !(leftArm || rightArm || bottomBar);
          },
          -0.8
        );
        const fp = proj(0, 0.12, 0.06);
        items.push({ z: fp.z - 1.6, draw: () => drawSphere(ctx, fp, 0.048 * fp.s, BRASS) });
        const mMid = proj(0, 0.14, 0.22);
        items.push({ z: mMid.z - 2.0, draw: () => drawArrow(ctx, proj(0, 0.14, 0.06), proj(0, 0.14, 0.36), tongueInst >= 0 ? 1 : -1, 0.45 + 0.55 * Math.abs(tongueInst), 0.78) });
        for (const sx of [-0.56, 0.56]) {
          const om = proj(sx, 0.14, 0);
          items.push({ z: om.z - 2.0, draw: () => drawArrow(ctx, proj(sx, 0.14, -0.20), proj(sx, 0.14, 0.20), inst >= 0 ? 1 : -1, 0.42 + 0.65 * Math.abs(inst), 0.78) });
        }
      },
    },

    // NO.066 开槽平面倒 F 天线 (PIFA) — dark-anodized square bezel + warm copper ground plate under elevated slotted PIFA!
    '066': {
      yaw0: 0.48, pitch0: -0.38, dist: 5.3, spinRate: 0.62,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.32);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const yw = 0.28 + wp * 0.88;
          const r = 0.32 + wp * 0.62;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, yw, Math.sin(a) * r], 32, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.3, [4, 4]);
        }
        // Square dark-anodized bezel + warm copper ground plate (exact cover match!)
        addSlab(items, proj, ctx, -1.10, 1.10, -0.30, -0.20, -1.04, 1.04, 'rgba(38,44,54,0.96)', 'rgba(24,28,36,0.98)', '#0f172a', 4.6);
        addSlab(items, proj, ctx, -0.98, 0.98, -0.20, -0.15, -0.92, 0.92, 'rgba(212,140,92,0.96)', 'rgba(176,108,66,0.95)', '#7c2d12', 3.4);

        // Vertical shorting wall & separate brass feed pin
        addQuad(items, proj, ctx, [[-0.64, -0.15, -0.32], [-0.64, -0.15, 0.16], [-0.64, 0.20, 0.16], [-0.64, 0.20, -0.32]], shade(heatColor(0.95 * colorEnv), 1.0), '#7c2d12', 1.0, 0.5);
        addLine(items, proj, ctx, [-0.42, -0.15, 0.24], [-0.42, 0.20, 0.24], 0.030, BRASS, 0.4);

        // Raised rectangular top plate with L-shaped tuning slot; λ/4 current max at short (-X) -> zero at open (+X)
        addPatchHeatGrid(
          items, proj, ctx,
          -0.64, 0.68, -0.46, 0.46, 0.21, 12, 8,
          (cx) => {
            const u = (cx + 0.64) / 1.32; // 0 at short -> 1 at open end
            return Math.max(0.08, Math.cos(Math.PI * 0.48 * u) * colorEnv);
          },
          (cx, cz) => {
            // Slotted meander cutout
            const s1 = cx > -0.14 && cx < 0.02 && cz > -0.20 && cz < 0.44;
            const s2 = cx >= 0.02 && cx < 0.40 && cz > -0.22 && cz < -0.06;
            return !(s1 || s2);
          },
          -1.0
        );
        // Arrows flowing from shorting end toward open tip
        for (const [xa, za] of [[-0.38, -0.10], [0.22, 0.18]]) {
          const mid = proj(xa, 0.26, za);
          items.push({ z: mid.z - 2.0, draw: () => drawArrow(ctx, proj(xa - 0.16, 0.26, za), proj(xa + 0.16, 0.26, za), inst >= 0 ? 1 : -1, 0.42 + 0.68 * Math.abs(inst), 0.80) });
        }
      },
    },

    // NO.068 微带准八木平面端射天线 — PCB substrate, ground reflector, balun feed, printed dipole & director, in-plane end-fire!
    '068': {
      yaw0: 0.46, pitch0: -0.42, dist: 5.5, spinRate: 0.62,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        // In-plane forward end-fire wave arcs shooting off the director edge (+Z)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.66 + wi * 0.5) % 1;
          const zc = 1.06 + wp * 0.68;
          const r = 0.24 + wp * 0.48;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [Math.sin(a) * r, 0.04, zc + Math.cos(a) * r * 0.35];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.45, [4, 4]);
        }
        // Truncated metallic ground reflector on back half (-Z, bottom layer)
        addQuad(items, proj, ctx, [[-0.86, -0.065, -1.02], [0.86, -0.065, -1.02], [0.86, -0.065, -0.14], [-0.86, -0.065, -0.14]], 'rgba(204,136,88,0.90)', '#7c2d12', 0.9, 4.0);
        // Pale cream Rogers/PTFE high-frequency dielectric substrate (exact cover color!)
        addSlab(items, proj, ctx, -0.86, 0.86, -0.06, 0.02, -1.02, 1.04, 'rgba(244,240,224,0.96)', 'rgba(218,212,190,0.94)', '#94a3b8', 2.0);
        // Rear gold SMA end-launch connector
        addLine(items, proj, ctx, [0, 0.02, -1.02], [0, 0.02, -1.24], 0.062, GOLD, 0.4);

        // Microstrip feed + λ/4 delay balun loop
        const fRgb = heatColor(0.76 + 0.24 * Math.abs(Math.cos(wt)));
        addLine(items, proj, ctx, [0, 0.035, -1.00], [0, 0.035, -0.38], 0.028, fRgb, -1.0);
        addLine(items, proj, ctx, [-0.12, 0.035, -0.38], [0.12, 0.035, -0.38], 0.024, fRgb, -1.0);
        addLine(items, proj, ctx, [-0.12, 0.035, -0.38], [-0.12, 0.035, 0.08], 0.022, fRgb, -1.0);
        addLine(items, proj, ctx, [0.12, 0.035, -0.38], [0.12, 0.035, 0.08], 0.022, fRgb, -1.0);

        // Printed driven dipole (z = 0.08)
        const dInst = Math.cos(wt * 1.3);
        for (let i = 0; i < 12; i++) {
          const x0 = -0.64 + (1.28 * i) / 12, x1 = -0.64 + (1.28 * (i + 1)) / 12;
          const mag = Math.cos(Math.PI * 0.46 * ((x0 + x1) * 0.5 / 0.64));
          addLine(items, proj, ctx, [x0, 0.038, 0.08], [x1, 0.038, 0.08], 0.034, heatColor(Math.abs(mag) * (0.58 + 0.42 * Math.abs(dInst))), -1.2);
        }
        // TWO parallel printed director strips (z = 0.52 and z = 0.86, matching cover 双引向条!)
        for (const [zDir, halfW, phLag] of [[0.52, 0.48, 1.2], [0.86, 0.40, 2.3]]) {
          const dirInst = Math.cos(wt * 1.3 - phLag);
          for (let i = 0; i < 10; i++) {
            const x0 = -halfW + (2 * halfW * i) / 10, x1 = -halfW + (2 * halfW * (i + 1)) / 10;
            const mag = Math.cos(Math.PI * 0.46 * ((x0 + x1) * 0.5 / halfW));
            addLine(items, proj, ctx, [x0, 0.038, zDir], [x1, 0.038, zDir], 0.030, heatColor(Math.abs(mag) * 0.88 * (0.58 + 0.42 * Math.abs(dirInst))), -1.2);
          }
          const mD = proj(0, 0.09, zDir);
          items.push({ z: mD.z - 2.0, draw: () => drawArrow(ctx, proj(-0.14, 0.09, zDir), proj(0.14, 0.09, zDir), dirInst >= 0 ? 1 : -1, 0.38 + 0.54 * Math.abs(dirInst), 0.72) });
        }
        const m1 = proj(0, 0.09, 0.08);
        items.push({ z: m1.z - 2.0, draw: () => drawArrow(ctx, proj(-0.20, 0.09, 0.08), proj(0.20, 0.09, 0.08), dInst >= 0 ? 1 : -1, 0.44 + 0.56 * Math.abs(dInst), 0.78) });
      },
    },

    // NO.108 巴比涅互补半波缝隙天线 — tall portrait BRASS/GOLD plate + bottom coax cable matching cover!
    '108': {
      yaw0: 0.42, pitch0: -0.18, dist: 5.5,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.08, 0.28);
        for (const zDir of [-1, 1]) {
          for (let wi = 0; wi < 2; wi++) {
            const wp = (elapsed * 0.56 + wi * 0.5) % 1;
            const zc = zDir * (0.24 + wp * 0.92);
            const r = 0.24 + wp * 0.44;
            const alpha = Math.sin(wp * Math.PI) * 0.26;
            drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, Math.sin(a) * r, zc], 28, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
          }
        }
        // Tall portrait brushed-BRASS/GOLD conducting plate (hw=0.68, hh=1.00 — matches portrait brass sheet cover!)
        const hw = 0.68, hh = 1.00;
        const pFill = 'rgba(216, 182, 102, 0.96)';
        const pStroke = '#926720';
        addQuad(items, proj, ctx, [[-hw, -hh, 0], [-0.075, -hh, 0], [-0.075, hh, 0], [-hw, hh, 0]], pFill, pStroke, 1.0, 0.5);
        addQuad(items, proj, ctx, [[0.075, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [0.075, hh, 0]], pFill, pStroke, 1.0, 0.5);
        addQuad(items, proj, ctx, [[-0.075, 0.62, 0], [0.075, 0.62, 0], [0.075, hh, 0], [-0.075, hh, 0]], pFill, pStroke, 0.8, 0.5);
        addQuad(items, proj, ctx, [[-0.075, -hh, 0], [0.075, -hh, 0], [0.075, -0.62, 0], [-0.075, -0.62, 0]], pFill, pStroke, 0.8, 0.5);
        // Bottom coax feed cable rising to slot midpoint + SMA base connector
        addLine(items, proj, ctx, [0, -hh - 0.08, 0.04], [0, -0.04, 0.04], 0.026, [118, 96, 62], -0.15);
        addLine(items, proj, ctx, [0, -hh - 0.14, 0.04], [0, -hh, 0.04], 0.042, GOLD, -0.15);

        const segs = 14;
        for (let i = 0; i < segs; i++) {
          const y0 = -0.62 + (1.24 * i) / segs, y1 = -0.62 + (1.24 * (i + 1)) / segs;
          const ym = (y0 + y1) * 0.5;
          const mag = Math.cos((Math.PI * ym) / 1.28);
          const rgb = heatColor(Math.max(0.12, Math.abs(mag) * colorEnv));
          addQuad(items, proj, ctx, [[-0.075, y0, 0], [0.075, y0, 0], [0.075, y1, 0], [-0.075, y1, 0]], shade(rgb, 1.04), shade(rgb, 0.98), 0.8, -0.2);
        }
        const zSide = proj(0, 0, 0.04).z < proj(0, 0, -0.04).z ? 0.04 : -0.04;
        for (const ya of [-0.34, 0, 0.34]) {
          const mag = Math.cos((Math.PI * ya) / 1.28);
          const mid = proj(0, ya, zSide);
          items.push({ z: mid.z - 1.5, draw: () => drawArrow(ctx, proj(-0.20, ya, zSide), proj(0.20, ya, zSide), inst >= 0 ? 1 : -1, Math.max(0.32, mag) * (0.42 + 0.72 * Math.abs(inst)), 0.84) });
        }
      },
    },
  };

  window.__registerAntenna3DScenes(EXT_SCENES);
})();
