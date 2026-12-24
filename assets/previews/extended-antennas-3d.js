// Extended Scheme B real-time 3D hover preview scenes:
//   - Group 02 (11): 011, 012, 013, 014, 016, 017, 018, 019, 020, 106, 107
//   - Group 03  (8): 021, 022, 023, 024, 025, 027, 028, 088
//   - Group 07  (6): 061, 062, 064, 066, 068, 108
// Plugs directly into window.__registerAntenna3DScenes provided by wire-antennas-3d.js.
// Calibrated to match cover silhouettes/materials at frame 0 (enter=0) and bloom into
// live surface/wire current distributions & radiation waves as hover engages (enter->1).
(function () {
  if (typeof window === 'undefined' || !window.__ANTENNA_3D_HELPERS || !window.__registerAntenna3DScenes) return;

  const {
    heatColor,
    rawHeatColor,
    mixRgb,
    getEnter,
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

  const SILVER = [194, 202, 212];
  const DARK_SLATE = [54, 62, 74];
  const RED_TOWER = [212, 54, 48];
  const WHITE_PAINT = [242, 244, 248];
  const WINCH_YELLOW = [226, 168, 42];
  const IVORY = [238, 232, 214];
  const CERAMIC = [240, 238, 232];
  const ROSE_COPPER = [208, 134, 88];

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
          ctx.lineWidth = lw || 0.85;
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
    const sides = [
      { n: [0, 0, 1], c: [xm, ym, z1], pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
      { n: [0, 0, -1], c: [xm, ym, z0], pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]] },
      { n: [-1, 0, 0], c: [x0, ym, zm], pts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
      { n: [1, 0, 0], c: [x1, ym, zm], pts: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]] },
    ];
    for (const s of sides) {
      if (proj(s.c[0] + s.n[0] * 0.05, s.c[1] + s.n[1] * 0.05, s.c[2] + s.n[2] * 0.05).z < proj(s.c[0], s.c[1], s.c[2]).z) {
        addQuad(items, proj, ctx, s.pts, sideFill, stroke, 0.72, b + 0.04);
      }
    }
    if (topFill) {
      const tZ = proj(xm, y1, zm).z;
      addQuad(items, proj, ctx, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], topFill, stroke, 0.85, b + (cZ >= tZ ? -0.02 : 0.02));
    }
  }

  // Draws a solid 3D Z-sorted metallic ring (never fades out at enter=0)
  function addMetalRing(items, proj, ctx, fn, segs, rTube, rgb, zBias) {
    let prev = fn(0);
    for (let i = 1; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const cur = fn(a);
      addLine(items, proj, ctx, prev, cur, rTube, rgb, zBias);
      prev = cur;
    }
  }

  // Draws a solid 3D tilted circular cylinder/disc (face normal along +Z tilted by tiltX around X)
  function addTiltedCylinder(items, proj, ctx, r, zBack, zFront, tiltX, rimRgb, faceFill, faceStroke, segs, zBias) {
    const n = segs || 36;
    const ct = Math.cos(tiltX);
    const st = Math.sin(tiltX);
    const xf = (x, y, z) => [x, y * ct - z * st, y * st + z * ct];
    const frontPts = [];
    const backPts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const cx = Math.cos(a) * r;
      const cy = Math.sin(a) * r;
      frontPts.push(xf(cx, cy, zFront));
      backPts.push(xf(cx, cy, zBack));
    }
    // Side rim quads with directional studio shading
    for (let i = 0; i < n; i++) {
      const ni = (i + 1) % n;
      const aMid = ((i + 0.5) / n) * Math.PI * 2;
      const lit = 0.62 + 0.38 * Math.max(0, Math.cos(aMid - 0.9));
      addQuad(
        items, proj, ctx,
        [backPts[i], backPts[ni], frontPts[ni], frontPts[i]],
        shade(rimRgb, lit),
        shade(rimRgb, lit * 0.82),
        0.55,
        (zBias || 0) + 0.25
      );
    }
    // Back cap + front cap
    addQuad(items, proj, ctx, backPts, shade(rimRgb, 0.52), shade(rimRgb, 0.42), 0.7, (zBias || 0) + 0.5);
    addQuad(items, proj, ctx, frontPts, faceFill, faceStroke, 1.0, (zBias || 0) - 0.05);
    return xf;
  }

  // Square lattice truss tower helper (used for NO.011 rhombic towers & NO.018 broadcast mast)
  function addLatticeTower(items, proj, ctx, cx, cz, yBot, yTop, wBot, wTop, tiers, getRgb, rLeg, rBrace) {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let t = 0; t < tiers; t++) {
      const f0 = t / tiers;
      const f1 = (t + 1) / tiers;
      const y0 = yBot + (yTop - yBot) * f0;
      const y1 = yBot + (yTop - yBot) * f1;
      const w0 = wBot + (wTop - wBot) * f0;
      const w1 = wBot + (wTop - wBot) * f1;
      const rgb = typeof getRgb === 'function' ? getRgb(t, tiers) : getRgb;
      for (let k = 0; k < 4; k++) {
        const nk = (k + 1) % 4;
        const p00 = [cx + corners[k][0] * w0, y0, cz + corners[k][1] * w0];
        const p10 = [cx + corners[k][0] * w1, y1, cz + corners[k][1] * w1];
        const p01 = [cx + corners[nk][0] * w0, y0, cz + corners[nk][1] * w0];
        const p11 = [cx + corners[nk][0] * w1, y1, cz + corners[nk][1] * w1];
        addLine(items, proj, ctx, p00, p10, rLeg, rgb, 0.04);
        addLine(items, proj, ctx, p00, p11, rBrace, rgb, 0.05);
        addLine(items, proj, ctx, p10, p11, rBrace * 0.9, rgb, 0.05);
      }
    }
  }

  function drawArcWave(ctx, proj, fn, segs, color, lw, dash) {
    const e = getEnter();
    if (e < 0.02) return;
    ctx.save();
    ctx.globalAlpha = e;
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

  // Draws a subdivided flat surface heatmap on y=yTop in XZ plane;
  // automatically renders crisp metallic material at enter=0 via heatColor()
  function addPatchHeatGrid(items, proj, ctx, x0, x1, z0, z1, yTop, nx, nz, valFn, maskFn, zBias, baseRgb) {
    const e = getEnter();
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
        const rgb = baseRgb ? mixRgb(baseRgb, rawHeatColor(v), e) : heatColor(v);
        // Subtle studio metallic sheen gradient across the patch at enter=0
        const sheen = 0.94 + 0.12 * (1 - (ix + iz) / (nx + nz)) * (1 - e * 0.7);
        addQuad(
          items, proj, ctx,
          [[ax, yTop, az], [bx, yTop, az], [bx, yTop, bz], [ax, yTop, bz]],
          shade(rgb, sheen),
          shade(rgb, sheen * 0.985),
          0.75,
          zBias !== undefined ? zBias : -0.6
        );
      }
    }
  }

  const EXT_SCENES = {
    // =========================================================================
    // GROUP 02 — 02 短波与超长波大型天线 (11 款)
    // =========================================================================

    // NO.011 高频菱形行波天线 — 4 brushed-silver square truss lattice towers + copper diamond wire + left feed box
    '011': {
      yaw0: 0.04, pitch0: -0.34, dist: 4.35, spinRate: 0.55, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.82, 0.36);

        // Forward end-fire wave arcs radiating past right terminating apex (+X)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const xc = 1.06 + wp * 0.58;
          const r = 0.20 + wp * 0.40;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [xc + Math.cos(a) * r * 0.35, 0.08 + Math.cos(a) * r * 0.2, Math.sin(a) * r];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }

        const hw = 1.08;
        const hd = 0.88;
        const yBot = -0.78;
        const yTop = 0.52;
        const yW = 0.14;
        const corners = [
          [-hw, 0],  // left (feed apex)
          [0, hd],   // back-top
          [hw, 0],   // right (terminator apex)
          [0, -hd],  // front-bottom
        ];
        // 4 brushed-silver lattice truss corner towers (exact cover match!)
        for (const [cx, cz] of corners) {
          addLatticeTower(items, proj, ctx, cx, cz, yBot, yTop, 0.085, 0.070, 5, SILVER, 0.016, 0.009);
          addSlab(items, proj, ctx, cx - 0.11, cx + 0.11, yBot - 0.04, yBot, cz - 0.11, cz + 0.11, 'rgba(186,194,204,0.95)', 'rgba(138,148,160,0.95)', '#64748b', 0.4);
        }
        // Small grey feed unit + coax cable at base of left tower
        addSlab(items, proj, ctx, -hw + 0.14, -hw + 0.34, yBot - 0.02, yBot + 0.14, -0.10, 0.10, 'rgba(120,130,142,0.96)', 'rgba(84,92,104,0.96)', '#334155', 0.1);
        addLine(items, proj, ctx, [-hw + 0.24, yBot + 0.14, 0], [-hw + 0.02, yW, 0], 0.012, DARK_SLATE, 0.02);

        // Symmetric copper diamond traveling-wave arms from left (-X) to right (+X)
        const paths = [
          [[-hw, yW, 0], [0, yW, hd], [hw, yW, 0]],
          [[-hw, yW, 0], [0, yW, -hd], [hw, yW, 0]],
        ];
        for (const pList of paths) {
          const segPerLeg = 14;
          for (let leg = 0; leg < 2; leg++) {
            const pA = pList[leg];
            const pB = pList[leg + 1];
            for (let i = 0; i < segPerLeg; i++) {
              const t0 = i / segPerLeg;
              const t1 = (i + 1) / segPerLeg;
              const s = (leg + (t0 + t1) * 0.5) * 0.5;
              const tw = Math.cos(wt * 1.35 - s * 8.4);
              const env = 0.55 + 0.45 * Math.abs(tw);
              const a = [pA[0] + (pB[0] - pA[0]) * t0, yW, pA[2] + (pB[2] - pA[2]) * t0];
              const b = [pA[0] + (pB[0] - pA[0]) * t1, yW, pA[2] + (pB[2] - pA[2]) * t1];
              addLine(items, proj, ctx, a, b, 0.019, heatColor((0.28 + 0.72 * Math.abs(tw)) * env * 1.05));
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
      },
    },

    // NO.012 倒 V 形偶极子 — suspended top black cylindrical balun + twin angled copper wires + white ceramic egg insulators (no mast!)
    '012': {
      yaw0: 0.04, pitch0: -0.04, dist: 4.15, spinRate: 0.62, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.84, 0.30);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.54 + wi * 0.5) % 1;
          const r = 0.30 + wp * 0.92;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, 0.06 + Math.cos(a) * r * 0.72, Math.sin(a) * r], 34, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.3, [4, 5]);
        }
        const apexY = 0.64;
        const armDx = 1.10;
        const armDy = -1.26;

        // Chunky dark charcoal cylindrical balun housing at top apex (exact cover!)
        addLine(items, proj, ctx, [0, apexY - 0.14, 0], [0, apexY + 0.16, 0], 0.105, [44, 48, 54], -0.05);
        addLine(items, proj, ctx, [0, apexY + 0.15, 0], [0, apexY + 0.22, 0], 0.065, SILVER, -0.04);
        addLine(items, proj, ctx, [0, apexY - 0.24, 0], [0, apexY - 0.14, 0], 0.048, SILVER, -0.04);

        for (const side of [-1, 1]) {
          // Small curved copper exit lead out of top balun shoulder
          addLine(items, proj, ctx, [side * 0.09, apexY + 0.08, 0], [side * 0.20, apexY - 0.02, 0], 0.020, heatColor(0.98 * colorEnv));
          const segs = 14;
          for (let i = 0; i < segs; i++) {
            const u0 = i / segs;
            const u1 = (i + 1) / segs;
            const mag = Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
            const a = [side * (0.20 + u0 * (armDx - 0.20)), (apexY - 0.02) + u0 * (armDy + 0.02), 0];
            const b = [side * (0.20 + u1 * (armDx - 0.20)), (apexY - 0.02) + u1 * (armDy + 0.02), 0];
            addLine(items, proj, ctx, a, b, 0.024, heatColor(Math.abs(mag) * colorEnv));
            if (i === 5) {
              const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, 0);
              items.push({
                z: mid.z - 0.08,
                draw: () => drawArrow(ctx, proj(a[0], a[1], 0), proj(b[0], b[1], 0), side * (inst >= 0 ? 1 : -1), 0.36 + 0.80 * Math.abs(inst), 0.86),
              });
            }
          }
          // Glossy white ceramic egg end insulator at each wire tip
          const tip = [side * armDx, apexY + armDy, 0];
          const tipOut = [side * (armDx + 0.11), apexY + armDy - 0.12, 0];
          addLine(items, proj, ctx, tip, tipOut, 0.056, WHITE_PAINT, -0.04);
          const pTip = proj(tipOut[0], tipOut[1], 0);
          items.push({ z: pTip.z - 0.04, draw: () => drawSphere(ctx, pTip, 0.055 * pTip.s, [226, 232, 238]) });
        }
      },
    },

    // NO.013 高频笼形宽带偶极子 — front-aligned twin copper 6-wire cages with 3 spacer rings + tapered end cones + chunky dark hub
    '013': {
      yaw0: 0.04, pitch0: -0.05, dist: 4.15, spinRate: 0.62, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.58, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.55 + wi * 0.5) % 1;
          const r = 0.34 + wp * 0.88;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, Math.cos(a) * r, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const nW = 6;
        const rC = 0.24;
        const xIn = 0.14;
        const xMid = 0.34;
        const xEnd = 1.06;
        const xTip = 1.24;
        for (const side of [-1, 1]) {
          // 3 solid copper cylindrical spacer rings per cage (exact cover!)
          for (const xr of [xMid, (xMid + xEnd) * 0.5, xEnd]) {
            addMetalRing(items, proj, ctx, (a) => [side * xr, Math.cos(a) * rC, Math.sin(a) * rC], 18, 0.014, COPPER, 0.01);
          }
          for (let k = 0; k < nW; k++) {
            const ang = (k / nW) * Math.PI * 2 + 0.26;
            const yk = Math.cos(ang) * rC;
            const zk = Math.sin(ang) * rC;
            // Inner taper cone
            addLine(items, proj, ctx, [side * xIn, 0, 0], [side * xMid, yk, zk], 0.016, heatColor(0.95 * colorEnv));
            // Parallel segmented cage wire
            const segs = 6;
            for (let i = 0; i < segs; i++) {
              const u0 = i / segs;
              const u1 = (i + 1) / segs;
              const mag = Math.cos(Math.PI * 0.46 * (0.12 + ((u0 + u1) * 0.5) * 0.78));
              addLine(
                items, proj, ctx,
                [side * (xMid + u0 * (xEnd - xMid)), yk, zk],
                [side * (xMid + u1 * (xEnd - xMid)), yk, zk],
                0.017, heatColor(Math.abs(mag) * colorEnv)
              );
            }
            // Outer taper cone back to tip insulator
            addLine(items, proj, ctx, [side * xEnd, yk, zk], [side * xTip, 0, 0], 0.014, heatColor(0.22 * colorEnv));
          }
          // Small ceramic end insulator cap
          const tp = proj(side * (xTip + 0.04), 0, 0);
          items.push({ z: tp.z - 0.04, draw: () => drawSphere(ctx, tp, 0.044 * tp.s, SILVER) });

          const mid = proj(side * 0.70, 0.28, 0);
          items.push({
            z: mid.z - 0.12,
            draw: () => drawArrow(ctx, proj(side * 0.50, 0.28, 0), proj(side * 0.90, 0.28, 0), side * (inst >= 0 ? 1 : -1), 0.40 + 0.78 * Math.abs(inst), 0.86),
          });
        }
        // Chunky dark-slate cylindrical feed hub & short metallic lower collar (exact cover!)
        addLine(items, proj, ctx, [0, -0.34, 0], [0, 0.04, 0], 0.115, [48, 52, 60], -0.04);
        addLine(items, proj, ctx, [0, -0.44, 0], [0, -0.32, 0], 0.068, SILVER, -0.02);
        addLine(items, proj, ctx, [-0.14, 0, 0], [0.14, 0, 0], 0.065, [62, 68, 78], -0.05);
      },
    },

    // NO.014 扇形/鱼骨行波接收天线 — sleek diagonal floating twin-boom copper fishbone (upper-left to lower-right, NO legs!)
    '014': {
      yaw0: -0.58, pitch0: -0.56, dist: 4.25, spinRate: 0.62, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.48, 0.34);
        // End-fire traveling wave arcs shooting past +X (lower-right)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.65 + wi * 0.5) % 1;
          const xc = 1.18 + wp * 0.58;
          const r = 0.22 + wp * 0.42;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [xc + Math.cos(a) * r * 0.34, 0.02, Math.sin(a) * r];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }

        const xMin = -1.14;
        const xMax = 1.14;
        const nPairs = 10;
        // Upper-left silver/slate feed termination block (-X)
        addSlab(items, proj, ctx, xMin - 0.14, xMin + 0.02, -0.06, 0.08, -0.14, 0.14, 'rgba(186,192,200,0.96)', 'rgba(130,138,148,0.96)', '#475569', -0.04);

        // Twin parallel copper backbone rails along X (upper-left -> lower-right)
        for (const oz of [-0.055, 0.055]) {
          const segs = 20;
          for (let i = 0; i < segs; i++) {
            const t0 = i / segs;
            const t1 = (i + 1) / segs;
            const tw = Math.cos(wt * 1.35 - (t0 + t1) * 0.5 * 8.6);
            const xA = xMin + t0 * (xMax - xMin);
            const xB = xMin + t1 * (xMax - xMin);
            addLine(items, proj, ctx, [xA, 0, oz], [xB, 0, oz], 0.022, heatColor(0.32 + 0.68 * Math.abs(tw)));
          }
        }
        // Small silver end cap on lower-right (+X)
        addLine(items, proj, ctx, [xMax, 0, -0.06], [xMax, 0, 0.06], 0.032, SILVER, -0.02);

        // 10 symmetrical copper herringbone cross-dipole pairs extending along ±Z
        for (let k = 0; k < nPairs; k++) {
          const frac = (k + 0.5) / nPairs;
          const x = xMin + 0.10 + frac * (xMax - xMin - 0.16);
          const halfW = 0.62;
          const ph = frac * 8.6;
          const elInst = Math.cos(wt * 1.35 - ph);
          const env = 0.54 + 0.46 * Math.abs(elInst);
          for (const side of [-1, 1]) {
            addLine(items, proj, ctx, [x, 0, side * 0.055], [x, 0, side * halfW], 0.019, heatColor((0.26 + 0.74 * Math.abs(elInst)) * env));
          }
          if (k === 2 || k === 6) {
            const mid = proj(x, 0.10, 0);
            items.push({
              z: mid.z - 0.1,
              draw: () => drawArrow(ctx, proj(x - 0.16, 0.10, 0), proj(x + 0.16, 0.10, 0), 1, 0.44 + 0.56 * Math.abs(elInst), 0.78),
            });
          }
        }
      },
    },

    // NO.016 高频近垂直入射天波天线 (NVIS) — sleek brushed-silver H-frame ground reflector + central mast + horizontal copper dipole
    '016': {
      yaw0: 0.18, pitch0: -0.16, dist: 4.15, spinRate: 0.60, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.58, 0.34);

        // Straight-UP zenith skywave dome arcs reflecting off ionosphere
        for (let wi = 0; wi < 3; wi++) {
          const wp = (elapsed * 0.58 + wi / 3) % 1;
          const yc = 0.18 + wp * 1.05;
          const rx = 0.24 + wp * 0.68;
          const rz = 0.20 + wp * 0.58;
          const alpha = Math.sin(wp * Math.PI) * 0.30;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * rx, yc, Math.sin(a) * rz], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.45, [4, 4]);
        }

        const yBase = -0.50;
        const yBar = -0.34;
        const yW = 0.30;
        const hw = 1.12;
        // Brushed-silver horizontal ground reflector cross-bar + twin end feet + central mast (exact cover!)
        addLine(items, proj, ctx, [-hw * 0.94, yBar, 0], [hw * 0.94, yBar, 0], 0.032, SILVER, 0.04);
        addLine(items, proj, ctx, [-hw * 0.94, yBase, 0], [-hw * 0.94, yBar, 0], 0.028, SILVER, 0.04);
        addLine(items, proj, ctx, [hw * 0.94, yBase, 0], [hw * 0.94, yBar, 0], 0.028, SILVER, 0.04);
        addLine(items, proj, ctx, [0, yBase - 0.04, 0], [0, yW - 0.04, 0], 0.042, SILVER, 0.02);

        // Main horizontal copper NVIS dipole
        const segs = 14;
        for (let i = 0; i < segs; i++) {
          const u0 = -1 + (2 * i) / segs;
          const u1 = -1 + (2 * (i + 1)) / segs;
          const mag = Math.cos(Math.PI * 0.46 * ((u0 + u1) * 0.5));
          addLine(items, proj, ctx, [u0 * hw, yW, 0], [u1 * hw, yW, 0], 0.028, heatColor(Math.abs(mag) * colorEnv));
        }
        // Small silver coiled end-insulator sleeves at dipole tips
        for (const side of [-1, 1]) {
          addLine(items, proj, ctx, [side * (hw - 0.08), yW, 0], [side * (hw + 0.06), yW, 0], 0.038, WHITE_PAINT, -0.02);
        }
        for (const xu of [-0.46, 0.46]) {
          const mid = proj(xu, yW, 0);
          items.push({ z: mid.z - 0.08, draw: () => drawArrow(ctx, proj(xu - 0.16, yW, 0), proj(xu + 0.16, yW, 0), inst >= 0 ? 1 : -1, 0.38 + 0.78 * Math.abs(inst), 0.85) });
        }
        const bp = proj(0, yW, 0);
        items.push({ z: bp.z - 0.1, draw: () => drawHubBox(ctx, proj, [0, yW, 0], 0.15, 0.12, '#333b48', false, 0.7) });
      },
    },

    // NO.017 贝弗里奇低架行波接收天线 — row of 7 tall dark-slate utility poles rising diagonally bottom-left to upper-right + grey matching boxes
    '017': {
      yaw0: 0.58, pitch0: -0.18, dist: 4.30, spinRate: 0.56, metalRgb: STEEL,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.68, 0.36);
        // Low-elevation forward wave arcs skimming horizon (+X)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const xc = 1.32 + wp * 0.52;
          const r = 0.20 + wp * 0.38;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [xc + Math.cos(a) * r * 0.30, 0.32 + Math.cos(a) * r * 0.28, Math.sin(a) * r];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }

        const yBot = -0.62;
        const yTop = 0.44;
        const x0 = -1.24;
        const x1 = 1.24;
        // 7 tall slender dark-slate utility poles (exact cover match!)
        for (let i = 0; i <= 6; i++) {
          const xp = x0 + (i / 6) * (x1 - x0);
          addLine(items, proj, ctx, [xp, yBot, 0], [xp, yTop + 0.04, 0], 0.022, DARK_SLATE, 0.03);
          // Tiny white ceramic pole-top insulator pin
          const ip = proj(xp, yTop + 0.05, 0);
          items.push({ z: ip.z - 0.02, draw: () => drawSphere(ctx, ip, 0.026 * ip.s, WHITE_PAINT) });
        }

        // Long overhead traveling-wave wire along pole tops
        const segs = 28;
        for (let i = 0; i < segs; i++) {
          const t0 = i / segs;
          const t1 = (i + 1) / segs;
          const tw = Math.cos(wt * 1.4 - (t0 + t1) * 0.5 * 11.5);
          const a = [x0 + t0 * (x1 - x0), yTop + 0.05, 0];
          const b = [x0 + t1 * (x1 - x0), yTop + 0.05, 0];
          addLine(items, proj, ctx, a, b, 0.019, heatColor(0.28 + 0.72 * Math.abs(tw)));
          if (i % 7 === 3) {
            const mid = proj((a[0] + b[0]) * 0.5, yTop + 0.05, 0);
            items.push({ z: mid.z - 0.08, draw: () => drawArrow(ctx, proj(a[0], yTop + 0.05, 0), proj(b[0], yTop + 0.05, 0), 1, 0.48 + 0.52 * Math.abs(tw), 0.84) });
          }
        }

        // Grey matching transformer box mounted on bottom-left pole (-X) + coiled black coax lead
        addSlab(items, proj, ctx, x0 - 0.10, x0 + 0.08, -0.14, 0.14, -0.09, 0.09, 'rgba(176,184,194,0.96)', 'rgba(128,136,148,0.96)', '#475569', -0.04);
        addLine(items, proj, ctx, [x0, 0.14, 0], [x0, yTop + 0.05, 0], 0.014, DARK_SLATE);
        addLine(items, proj, ctx, [x0 - 0.04, -0.14, 0.04], [x0 - 0.10, yBot + 0.04, 0.08], 0.014, [30, 36, 44]);

        // Small grey termination resistor box near top of far-right pole (+X)
        addSlab(items, proj, ctx, x1 - 0.06, x1 + 0.08, 0.16, 0.36, -0.07, 0.07, 'rgba(168,176,186,0.96)', 'rgba(124,132,144,0.96)', '#475569', -0.04);
      },
    },

    // NO.018 中波广播拉线式防衰落铁塔 — tall red-and-white alternating-band lattice truss broadcast tower + fine guy wires
    '018': {
      yaw0: 0.10, pitch0: -0.04, dist: 4.15, spinRate: 0.58, metalRgb: RED_TOWER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -1.06, 0.28);
        // Ultra-flat low-elevation ground wave rings hugging the horizon
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const r = 0.28 + wp * 1.18;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.96, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.45, [4, 5]);
        }
        const yB = -1.02;
        const yT = 1.06;
        // Dark conical ceramic base insulator pedestal
        addLine(items, proj, ctx, [0, yB, 0], [0, yB + 0.12, 0], 0.056, [78, 52, 42]);

        // Two tiers of fine translucent silver-grey guy wires (matching cover!)
        for (const [gy, gr] of [[-0.08, 0.72], [0.68, 0.96]]) {
          for (let k = 0; k < 3; k++) {
            const ang = (k / 3) * Math.PI * 2 + 0.52;
            addLine(items, proj, ctx, [0, gy, 0], [Math.cos(ang) * gr, yB, Math.sin(ang) * gr], 0.008, [186, 194, 204], 0.04);
          }
        }

        // Tall 14-tier red-and-white alternating aviation lattice truss tower!
        // At enter=0: crisp red/white bands; as enter->1: blends smoothly into anti-fading current heatmap!
        const tiers = 14;
        addLatticeTower(
          items, proj, ctx,
          0, 0, yB + 0.12, yT, 0.068, 0.048, tiers,
          (t, n) => {
            const u = (t + 0.5) / n;
            const band = Math.floor(u * 7) % 2 === 0 ? RED_TOWER : WHITE_PAINT;
            const mag = Math.abs(Math.sin(Math.PI * 1.15 * (1 - u)));
            return mixRgb(band, rawHeatColor(mag * colorEnv), enter);
          },
          0.014, 0.009
        );

        // Current direction arrows (appear smoothly with enter)
        for (const u of [0.32, 0.68]) {
          const yy = yB + 0.12 + u * (yT - yB - 0.12);
          const mag = Math.abs(Math.sin(Math.PI * 1.15 * (1 - u)));
          const mid = proj(0, yy, 0);
          items.push({ z: mid.z - 0.12, draw: () => drawArrow(ctx, proj(0, yy - 0.12, 0), proj(0, yy + 0.12, 0), inst >= 0 ? 1 : -1, Math.max(0.32, mag) * (0.38 + 0.78 * Math.abs(inst)), 0.80) });
        }
        // Aviation beacon at top tip
        const tip = proj(0, yT + 0.04, 0);
        items.push({ z: tip.z - 0.06, draw: () => drawSphere(ctx, tip, 0.046 * tip.s, RED_TOWER) });
      },
    },

    // NO.019 伞形顶加载超长波对潜发射阵 — large warm ivory circular radial-ground-screen disc + silver center mast + symmetrical copper umbrella wires
    '019': {
      yaw0: 0.20, pitch0: -0.66, dist: 4.25, spinRate: 0.52, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.44, 0.38);
        // Massive low-elevation VLF ground waves
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.48 + wi * 0.5) % 1;
          const r = 0.52 + wp * 1.05;
          const alpha = Math.sin(wp * Math.PI) * 0.24;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.26, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.5, [5, 5]);
        }

        const yB = -0.28;
        const yT = 0.42;
        const rDisc = 1.18;

        // Thick warm-ivory/tan circular studio ground-plane disc (exact cover match!)
        const discTop = [];
        const discBot = [];
        const nD = 40;
        for (let i = 0; i < nD; i++) {
          const a = (i / nD) * Math.PI * 2;
          discTop.push([Math.cos(a) * rDisc, yB, Math.sin(a) * rDisc]);
          discBot.push([Math.cos(a) * rDisc, yB - 0.09, Math.sin(a) * rDisc]);
        }
        for (let i = 0; i < nD; i++) {
          const ni = (i + 1) % nD;
          addQuad(items, proj, ctx, [discBot[i], discBot[ni], discTop[ni], discTop[i]], 'rgba(206,194,170,0.96)', 'rgba(170,156,134,0.75)', 0.5, 3.4);
        }
        addQuad(items, proj, ctx, discTop, 'rgba(244,234,212,0.98)', 'rgba(182,168,144,0.85)', 1.0, 3.0);

        // 24 fine copper radial ground-screen spokes etched across the ivory disc
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          addLine(items, proj, ctx, [0, yB + 0.006, 0], [Math.cos(a) * (rDisc - 0.03), yB + 0.006, Math.sin(a) * (rDisc - 0.03)], 0.006, [186, 146, 108], 2.2);
        }
        // Small silver feed house beside mast base
        addSlab(items, proj, ctx, 0.06, 0.24, yB, yB + 0.14, -0.10, 0.08, 'rgba(216,220,226,0.96)', 'rgba(168,174,184,0.96)', '#64748b', 0.8);

        // Uniform high current up brushed-silver center mast
        const segs = 10;
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs;
          const u1 = (i + 1) / segs;
          const mag = 0.98 - 0.12 * ((u0 + u1) * 0.5);
          addLine(items, proj, ctx, [0, yB + u0 * (yT - yB), 0], [0, yB + u1 * (yT - yB), 0], 0.044, heatColor(mag * colorEnv), -0.05);
        }
        for (const ty of [-0.04, 0.22]) {
          const mid = proj(0, ty, 0);
          items.push({ z: mid.z - 0.18, draw: () => drawArrow(ctx, proj(0, ty - 0.09, 0), proj(0, ty + 0.09, 0), inst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(inst), 0.78) });
        }

        // 16 slender warm-copper umbrella top-hat cables fanning gently down to disc perimeter
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          const rx = Math.cos(a) * (rDisc - 0.06);
          const rz = Math.sin(a) * (rDisc - 0.06);
          const cSegs = 6;
          for (let i = 0; i < cSegs; i++) {
            const t0 = i / cSegs;
            const t1 = (i + 1) / cSegs;
            const sag0 = -0.06 * Math.sin(t0 * Math.PI);
            const sag1 = -0.06 * Math.sin(t1 * Math.PI);
            const mag = 0.82 * (1 - ((t0 + t1) * 0.5) * 0.78);
            addLine(
              items, proj, ctx,
              [rx * t0, yT + (yB + 0.03 - yT) * t0 + sag0, rz * t0],
              [rx * t1, yT + (yB + 0.03 - yT) * t1 + sag1, rz * t1],
              0.0075, heatColor(mag * colorEnv), -0.1
            );
          }
        }
      },
    },

    // NO.020 山谷悬索式超长波天线 — architectural studio terrain diorama w/ twin dark-green ridges + 6 copper catenary spans + valley station
    '020': {
      yaw0: -0.34, pitch0: -0.52, dist: 4.35, spinRate: 0.54, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.56, 0.38);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.50 + wi * 0.5) % 1;
          const r = 0.42 + wp * 1.05;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.22, Math.sin(a) * r * 0.72], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.4, [4, 5]);
        }

        // Studio rectangular valley terrain slab (ivory-sage floor)
        addSlab(items, proj, ctx, -1.18, 1.18, -0.44, -0.34, -0.82, 0.82, 'rgba(222,226,214,0.98)', 'rgba(182,188,176,0.96)', '#94a3b8', 4.0);

        // Twin sculpted dark forest-green valley ridge walls on left (-X) and right (+X) (exact cover!)
        addSlab(items, proj, ctx, -1.18, -0.88, -0.34, 0.24, -0.82, 0.82, 'rgba(66,94,82,0.98)', 'rgba(46,72,62,0.98)', '#2d473d', 2.4);
        addSlab(items, proj, ctx, 0.88, 1.18, -0.34, 0.24, -0.82, 0.82, 'rgba(66,94,82,0.98)', 'rgba(46,72,62,0.98)', '#2d473d', 2.4);

        // Grey concrete VLF transmitter station at front-center of valley floor
        addSlab(items, proj, ctx, -0.20, 0.20, -0.34, -0.18, -0.74, -0.46, 'rgba(156,164,174,0.98)', 'rgba(116,124,136,0.98)', '#475569', 1.4);

        // 6 parallel copper catenary span cables draped across the twin ridges + vertical downleads
        const catY = (x) => 0.20 + 0.24 * (x / 0.96) * (x / 0.96);
        for (let row = 0; row < 6; row++) {
          const z = -0.64 + (row / 5) * 1.28;
          // Anchor posts on both ridge crests
          addLine(items, proj, ctx, [-0.96, 0.24, z], [-0.96, 0.44, z], 0.016, DARK_SLATE, 0.8);
          addLine(items, proj, ctx, [0.96, 0.24, z], [0.96, 0.44, z], 0.016, DARK_SLATE, 0.8);
          // Catenary wire across valley
          const cSegs = 12;
          for (let i = 0; i < cSegs; i++) {
            const x0 = -0.96 + (1.92 * i) / cSegs;
            const x1 = -0.96 + (1.92 * (i + 1)) / cSegs;
            addLine(items, proj, ctx, [x0, catY(x0), z], [x1, catY(x1), z], 0.013, heatColor(0.76 * colorEnv), 0.1);
          }
          // Vertical in-phase downlead descending from catenary center to valley feeder bus
          addLine(items, proj, ctx, [0, -0.28, z], [0, catY(0), z], 0.016, heatColor(0.96 * colorEnv), -0.1);
          if (row === 1 || row === 4) {
            const mid = proj(0, -0.04, z);
            items.push({ z: mid.z - 0.2, draw: () => drawArrow(ctx, proj(0, -0.14, z), proj(0, 0.06, z), inst >= 0 ? 1 : -1, 0.40 + 0.72 * Math.abs(inst), 0.72) });
          }
        }
        // Central valley feeder collector wire into transmitter house
        addLine(items, proj, ctx, [0, -0.28, -0.64], [0, -0.28, 0.64], 0.015, COPPER, 0.6);
      },
    },

    // NO.106 四元阿德科克测向天线阵 (Adcock) — machined silver pedestal + circular bolted base flange + 4 horizontal arms + 4 vertical dipoles w/ black feed sleeves
    '106': {
      yaw0: 0.36, pitch0: -0.14, dist: 4.15, spinRate: 0.60, metalRgb: SILVER,
      render({ ctx, proj, items, inst, enter, W }) {
        drawShadow(ctx, proj, W, -0.88, 0.34);
        // Horizontal figure-8 difference lobe sketch on ground plane (fades in with enter)
        const lobeAlpha = 0.22 + 0.16 * Math.abs(inst);
        drawEllipseRing(ctx, proj, (a) => {
          const r = 1.12 * Math.abs(Math.cos(a));
          return [Math.cos(a) * r, -0.78, Math.sin(a) * r];
        }, 64, `rgba(14,116,144,${lobeAlpha.toFixed(3)})`, 1.4, [4, 4]);

        // Heavy machined brushed-silver circular bolted base flange + central cylindrical pedestal column (exact cover!)
        addMetalRing(items, proj, ctx, (a) => [Math.cos(a) * 0.26, -0.80, Math.sin(a) * 0.26], 24, 0.036, SILVER, 0.2);
        addLine(items, proj, ctx, [0, -0.82, 0], [0, 0.10, 0], 0.115, SILVER, 0.04);
        // 4 small brass RF coax ports around lower pedestal base
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + 0.4;
          addLine(items, proj, ctx, [Math.cos(a) * 0.12, -0.62, Math.sin(a) * 0.12], [Math.cos(a) * 0.22, -0.66, Math.sin(a) * 0.22], 0.026, GOLD, -0.02);
        }
        // Central machined cross-junction collar hub
        addLine(items, proj, ctx, [0, -0.06, 0], [0, 0.16, 0], 0.145, [172, 180, 190], -0.04);

        const d = 0.66;
        // 4 thick horizontal brushed-silver radial arms at ±X, ±Z
        addLine(items, proj, ctx, [-d, 0.05, 0], [d, 0.05, 0], 0.038, SILVER, 0.02);
        addLine(items, proj, ctx, [0, 0.05, -d], [0, 0.05, d], 0.038, SILVER, 0.02);

        // 4 tall brushed-silver vertical corner dipoles w/ prominent matte-black center insulator sleeves
        const corners = [
          [-d, 0, +1],
          [d, 0, -1],
          [0, -d, +1],
          [0, d, -1],
        ];
        for (const [cx, cz, sign] of corners) {
          const phInst = inst * sign;
          const segs = 10;
          for (let i = 0; i < segs; i++) {
            const u0 = -1 + (2 * i) / segs;
            const u1 = -1 + (2 * (i + 1)) / segs;
            const mag = Math.cos(Math.PI * 0.42 * ((u0 + u1) * 0.5));
            addLine(items, proj, ctx, [cx, 0.05 + u0 * 0.76, cz], [cx, 0.05 + u1 * 0.76, cz], 0.032, heatColor(Math.abs(mag) * (0.55 + 0.45 * Math.abs(phInst))));
          }
          // Prominent matte-black center feed block (matches cover!)
          addLine(items, proj, ctx, [cx, -0.10, cz], [cx, 0.20, cz], 0.056, [34, 38, 44], -0.04);
          if (enter > 0.05) {
            const mid = proj(cx, 0.05, cz);
            items.push({ z: mid.z - 0.12, draw: () => drawArrow(ctx, proj(cx, -0.14, cz), proj(cx, 0.24, cz), phInst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(phInst), 0.80) });
          }
        }
      },
    },

    // NO.107 拖曳式浮线接收天线 — industrial yellow-ochre cable winch + grey reel drum + pulley guide tower + arching black/gold trailing cable
    '107': {
      yaw0: 0.28, pitch0: -0.22, dist: 4.20, spinRate: 0.54, metalRgb: [46, 52, 62],
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.68, 0.36);

        // Industrial yellow-ochre winch base platform & side frame on LEFT (-X) (exact cover!)
        addSlab(items, proj, ctx, -1.06, -0.26, -0.62, -0.46, -0.42, 0.42, 'rgba(224,166,42,0.98)', 'rgba(182,128,24,0.98)', '#784e0e', 1.2);
        // Side cheeks holding grey cable reel drum
        addSlab(items, proj, ctx, -1.00, -0.88, -0.46, 0.06, -0.34, 0.34, 'rgba(232,174,48,0.98)', 'rgba(186,132,26,0.98)', '#784e0e', 0.8);
        addSlab(items, proj, ctx, -0.42, -0.30, -0.46, 0.06, -0.34, 0.34, 'rgba(232,174,48,0.98)', 'rgba(186,132,26,0.98)', '#784e0e', 0.4);
        // Metallic grey wound cable drum cylinder
        addLine(items, proj, ctx, [-0.88, -0.20, 0], [-0.42, -0.20, 0], 0.24, [132, 140, 150], 0.6);
        addMetalRing(items, proj, ctx, (a) => [-0.84, -0.20 + Math.cos(a) * 0.25, Math.sin(a) * 0.25], 20, 0.022, [96, 104, 114], 0.5);
        addMetalRing(items, proj, ctx, (a) => [-0.46, -0.20 + Math.cos(a) * 0.25, Math.sin(a) * 0.25], 20, 0.022, [96, 104, 114], 0.5);

        // Vertical yellow-ochre pulley mast tower rising above front of winch
        addSlab(items, proj, ctx, -0.62, -0.38, 0.04, 0.64, -0.14, 0.14, 'rgba(232,174,48,0.98)', 'rgba(188,136,28,0.98)', '#784e0e', 0.2);
        // Top black pulley wheel
        const pul = proj(-0.50, 0.72, 0);
        items.push({ z: pul.z - 0.04, draw: () => drawSphere(ctx, pul, 0.075 * pul.s, DARK_SLATE) });

        // Long arching black/gold-banded trailing wire sweeping up from pulley and down to lower-right!
        const pts = [];
        const nPts = 32;
        for (let i = 0; i <= nPts; i++) {
          const t = i / nPts;
          let x, y, z;
          if (t < 0.28) {
            const u = t / 0.28;
            const ang = Math.PI * (1 - u * 0.82);
            x = -0.18 + Math.cos(ang) * 0.34;
            y = 0.72 + Math.sin(ang) * 0.26;
            z = 0.06 * u;
          } else if (t < 0.76) {
            const u = (t - 0.28) / 0.48;
            x = 0.10 + u * 0.68;
            y = 0.84 - u * 1.44 + Math.sin(u * Math.PI) * 0.10;
            z = 0.06 - u * 0.26;
          } else {
            const u = (t - 0.76) / 0.24;
            x = 0.78 - u * 0.68 + Math.sin(u * Math.PI) * 0.34;
            y = -0.60 - Math.sin(u * Math.PI) * 0.08;
            z = -0.20 + u * 0.52;
          }
          pts.push([x, y, z]);
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const t = i / (pts.length - 1);
          const tw = Math.cos(wt * 1.3 - t * 9.0);
          const env = 0.46 + 0.54 * (1 - t * 0.30);
          addLine(items, proj, ctx, pts[i], pts[i + 1], 0.024, heatColor((0.28 + 0.72 * Math.abs(tw)) * env), -0.2);
          if (i === 12 || i === 22) {
            const mid = proj(pts[i][0], pts[i][1] + 0.06, pts[i][2]);
            items.push({ z: mid.z - 0.6, draw: () => drawArrow(ctx, proj(pts[i][0], pts[i][1] + 0.06, pts[i][2]), proj(pts[i + 1][0], pts[i + 1][1] + 0.06, pts[i + 1][2]), 1, 0.46 + 0.54 * Math.abs(tw), 0.82) });
          }
        }
        // Bright gold-ochre weighted sensor/float tail tip
        const tail = pts[pts.length - 1];
        const bp = proj(tail[0], tail[1], tail[2]);
        items.push({ z: bp.z - 0.4, draw: () => drawSphere(ctx, bp, 0.048 * bp.s, WINCH_YELLOW) });
      },
    },

    // =========================================================================
    // GROUP 03 — 03 超宽带与非频变天线 / 螺旋 (8 款)
    // =========================================================================

    // NO.021 对数周期偶极子阵 (LPDA) — sleek diagonal brushed-silver twin-boom array (bottom-left gold SMA tip -> upper-right long dipoles, NO stand!)
    '021': {
      yaw0: -0.78, pitch0: -0.58, dist: 3.18, spinRate: 0.66, metalRgb: SILVER,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.56, 0.34);
        // End-fire wave arcs shooting off the SHORT-element front tip (-Z, bottom-left!)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.65 + wi * 0.5) % 1;
          const zc = -1.26 - wp * 0.58;
          const r = 0.18 + wp * 0.38;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [Math.sin(a) * r, 0.04, zc - Math.cos(a) * r * 0.34];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.45, [4, 4]);
        }

        // Twin parallel side-by-side brushed-aluminum square booms (-Z short tip to +Z long rear)
        addLine(items, proj, ctx, [-0.055, 0.04, -1.16], [-0.055, 0.04, 1.16], 0.030, SILVER);
        addLine(items, proj, ctx, [0.055, 0.04, -1.16], [0.055, 0.04, 1.16], 0.030, [172, 182, 194]);
        // Compact rear aluminum mounting bracket under +Z tail
        addSlab(items, proj, ctx, -0.09, 0.09, -0.14, 0.02, 0.88, 1.12, 'rgba(182,190,200,0.96)', 'rgba(142,152,164,0.96)', 'rgba(71,85,105,0.45)', 0.04);
        // Black front insulator nose + gold SMA coaxial feed connector at bottom-left tip (-Z)
        addSlab(items, proj, ctx, -0.10, 0.10, -0.04, 0.13, -1.26, -1.12, 'rgba(42,46,54,0.98)', 'rgba(26,30,36,0.98)', '#0f172a', -0.05);
        addLine(items, proj, ctx, [0, 0.04, -1.26], [0, 0.04, -1.42], 0.044, GOLD, -0.06);

        // 13 alternating log-periodic dipoles (shortest at -Z, longest at +Z, exact cover orientation!)
        const nEl = 13;
        const activeIdx = 6.0 + Math.sin(elapsed * 0.9) * 2.0;
        let zCur = 1.08;
        let halfLen = 0.96;
        for (let i = 0; i < nEl; i++) {
          const distAct = (i - activeIdx) / 2.2;
          const amp = Math.exp(-distAct * distAct * 0.72);
          const eInst = Math.cos(wt * 1.25 - i * 0.95);
          const yEl = 0.04;
          const rgb = heatColor(0.18 + 0.82 * amp * (0.58 + 0.42 * Math.abs(eInst)));
          const rT = 0.015 + 0.014 * (halfLen / 0.96);
          addLine(items, proj, ctx, [-halfLen, yEl, zCur], [halfLen, yEl, zCur], rT, rgb);
          if (amp > 0.68 && halfLen > 0.28) {
            const mid = proj(0, yEl, zCur);
            items.push({ z: mid.z - 0.1, draw: () => drawArrow(ctx, proj(-0.18, yEl, zCur), proj(0.18, yEl, zCur), eInst >= 0 ? 1 : -1, amp * (0.45 + 0.55 * Math.abs(eInst)), 0.76) });
          }
          zCur -= Math.max(0.09, 0.265 * (halfLen / 0.96));
          halfLen *= 0.84;
        }
      },
    },

    // NO.022 六杆回折式笼形双锥天线 (BBA 9106) — exact 6-rod folded-wire kite/spindle cage + central spine + tip caps + dielectric spacers + tan mast
    '022': {
      yaw0: 0.04, pitch0: -0.04, dist: 4.18, spinRate: 0.56, metalRgb: SILVER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.92, 0.28);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.56 + wi * 0.5) % 1;
          const r = 0.42 + wp * 0.92;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, Math.cos(a) * r, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const nRib = 6;
        const rMax = 0.58;
        const xFeed = 0.13;
        const xPeak = 0.92;
        const xTip = 1.28;
        for (const side of [-1, 1]) {
          // Tapered metallic feed cone collar at inner hub
          addLine(items, proj, ctx, [side * 0.08, 0, 0], [side * xFeed, 0, 0], 0.042, [156, 166, 178], -0.02);
          // Central axial metallic spine rod connecting inner feed hub to outer tip cap
          for (let i = 0; i < 6; i++) {
            const f0 = i / 6, f1 = (i + 1) / 6;
            const x0 = side * (xFeed + f0 * (xTip - xFeed));
            const x1 = side * (xFeed + f1 * (xTip - xFeed));
            const mag = Math.max(0.12, Math.cos(((f0 + f1) * 0.5) * Math.PI * 0.48));
            addLine(items, proj, ctx, [x0, 0, 0], [x1, 0, 0], 0.015, heatColor(mag * 0.85 * colorEnv));
          }
          // Outer machined metallic end-cap disc where all 6 folded wires converge
          const tipP = proj(side * xTip, 0, 0);
          items.push({ z: tipP.z - 0.05, draw: () => drawSphere(ctx, tipP, 0.048 * tipP.s, [168, 178, 190]) });

          // 6 folded kite/spindle wire ribs: flare out from feed hub to (xPeak, rMax), then fold sharply back to outer tip cap (xTip, 0)!
          for (let k = 0; k < nRib; k++) {
            const ang = (k / nRib) * Math.PI * 2 + (side < 0 ? 0.04 : Math.PI / 6 + 0.04);
            const cy = Math.cos(ang) * rMax;
            const cz = Math.sin(ang) * rMax;
            // Outward flare leg (feed -> peak vertex)
            const segOut = 5;
            for (let i = 0; i < segOut; i++) {
              const t0 = i / segOut, t1 = (i + 1) / segOut;
              const tm = (t0 + t1) * 0.5;
              const mag = Math.max(0.18, 1.0 - tm * 0.62);
              addLine(
                items, proj, ctx,
                [side * (xFeed + t0 * (xPeak - xFeed)), cy * t0, cz * t0],
                [side * (xFeed + t1 * (xPeak - xFeed)), cy * t1, cz * t1],
                0.015, heatColor(mag * colorEnv)
              );
            }
            // Folded return leg (peak vertex -> outer axial tip cap)
            const segBack = 4;
            for (let i = 0; i < segBack; i++) {
              const t0 = i / segBack, t1 = (i + 1) / segBack;
              const tm = (t0 + t1) * 0.5;
              const mag = Math.max(0.10, 0.38 * (1 - tm * 0.55));
              addLine(
                items, proj, ctx,
                [side * (xPeak + t0 * (xTip - xPeak)), cy * (1 - t0), cz * (1 - t0)],
                [side * (xPeak + t1 * (xTip - xPeak)), cy * (1 - t1), cz * (1 - t1)],
                0.015, heatColor(mag * colorEnv)
              );
            }
          }
          // Signature cream-white vertical dielectric spacer strut (upper on left cage, lower on right cage like BBA 9106 cover!)
          const spacerAng = side < 0 ? 0.04 : Math.PI + Math.PI / 6 + 0.04;
          const syPeak = Math.cos(spacerAng) * rMax;
          const szPeak = Math.sin(spacerAng) * rMax;
          addLine(items, proj, ctx, [side * xPeak, 0, 0], [side * xPeak, syPeak, szPeak], 0.017, [224, 220, 204], 0.01);

          // Current direction arrow on outward flare + reversed current arrow on folded outer leg
          const midOut = proj(side * 0.54, rMax * 0.48, 0);
          items.push({ z: midOut.z - 0.12, draw: () => drawArrow(ctx, proj(side * 0.36, rMax * 0.30, 0), proj(side * 0.72, rMax * 0.64, 0), side * (inst >= 0 ? 1 : -1), 0.40 + 0.72 * Math.abs(inst), 0.84) });
        }
        // Golden-tan vertical fiberglass handle mast + dark clamp collar + bottom silver N-connector (exact cover!)
        addLine(items, proj, ctx, [0, -0.92, 0], [0, -0.10, 0], 0.036, [202, 152, 76], 0.02);
        addLine(items, proj, ctx, [0, -0.46, 0], [0, -0.36, 0], 0.052, DARK_SLATE, -0.01);
        addLine(items, proj, ctx, [0, -0.98, 0], [0, -0.90, 0], 0.028, [186, 194, 204], 0.01);
        const bp = proj(0, 0, 0);
        items.push({ z: bp.z - 0.1, draw: () => drawHubBox(ctx, proj, [0, 0, 0], 0.18, 0.18, '#3f4752', true, 0.75) });
      },
    },

    // NO.023 盘锥天线 (Discone) — solid beveled brushed-silver circular top disc w/ rim pins + silver neck hub + 8 thick angled cone rods
    '023': {
      yaw0: 0.16, pitch0: -0.16, dist: 4.10, spinRate: 0.60, metalRgb: SILVER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.96, 0.30);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.56 + wi * 0.5) % 1;
          const r = 0.44 + wp * 1.02;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.14, Math.sin(a) * r], 38, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const yDisc = 0.58;
        const yConeTop = 0.34;
        const yConeBot = -0.84;
        const rDisc = 0.58;
        const rSkirt = 0.82;
        const nRod = 8;

        // Solid beveled brushed-silver top circular plate (exact cover!)
        const topPts = [];
        const botPts = [];
        for (let i = 0; i < 32; i++) {
          const a = (i / 32) * Math.PI * 2;
          topPts.push([Math.cos(a) * rDisc, yDisc + 0.03, Math.sin(a) * rDisc]);
          botPts.push([Math.cos(a) * (rDisc * 0.98), yDisc - 0.04, Math.sin(a) * (rDisc * 0.98)]);
        }
        const discRgb = mixRgb(SILVER, rawHeatColor(0.84 * colorEnv), enter * 0.75);
        for (let i = 0; i < 32; i++) {
          const ni = (i + 1) % 32;
          addQuad(items, proj, ctx, [botPts[i], botPts[ni], topPts[ni], topPts[i]], shade(discRgb, 0.78), shade(discRgb, 0.65), 0.5, -0.02);
        }
        addQuad(items, proj, ctx, topPts, shade(discRgb, 1.06), shade(discRgb, 0.72), 0.9, -0.08);

        // 8 short silver radial pin tips protruding from disc rim (cover detail!)
        for (let k = 0; k < nRod; k++) {
          const a = (k / nRod) * Math.PI * 2 + 0.2;
          addLine(items, proj, ctx, [Math.cos(a) * (rDisc - 0.04), yDisc, Math.sin(a) * (rDisc - 0.04)], [Math.cos(a) * (rDisc + 0.24), yDisc, Math.sin(a) * (rDisc + 0.24)], 0.015, heatColor(0.54 * colorEnv));
        }
        // Machined silver central neck hub & cone-top collar
        addLine(items, proj, ctx, [0, yConeTop - 0.06, 0], [0, yDisc - 0.04, 0], 0.11, [164, 174, 184], -0.02);
        addLine(items, proj, ctx, [0, yConeBot, 0], [0, yConeTop, 0], 0.038, SILVER, 0.03);

        // 8 thick brushed-silver angled cone rods
        for (let k = 0; k < nRod; k++) {
          const a = (k / nRod) * Math.PI * 2 + 0.2;
          const segs = 6;
          for (let i = 0; i < segs; i++) {
            const t0 = i / segs;
            const t1 = (i + 1) / segs;
            const mag = 0.96 - ((t0 + t1) * 0.5) * 0.78;
            addLine(
              items, proj, ctx,
              [Math.cos(a) * (0.10 + rSkirt * t0), yConeTop + (yConeBot - yConeTop) * t0, Math.sin(a) * (0.10 + rSkirt * t0)],
              [Math.cos(a) * (0.10 + rSkirt * t1), yConeTop + (yConeBot - yConeTop) * t1, Math.sin(a) * (0.10 + rSkirt * t1)],
              0.024, heatColor(mag * colorEnv)
            );
          }
          if (k === 0 || k === 4) {
            const mid = proj(Math.cos(a) * 0.46, -0.22, Math.sin(a) * 0.46);
            items.push({ z: mid.z - 0.1, draw: () => drawArrow(ctx, proj(Math.cos(a) * 0.30, -0.02, Math.sin(a) * 0.30), proj(Math.cos(a) * 0.62, -0.44, Math.sin(a) * 0.62), inst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(inst), 0.78) });
          }
        }
      },
    },

    // NO.024 平面领结偶极子 (Bowtie) — isometric ivory PTFE PCB slab + twin golden-copper triangular bowtie metal wings + bottom-right SMA
    '024': {
      yaw0: 0.56, pitch0: -0.58, dist: 4.10, spinRate: 0.60, metalRgb: ROSE_COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.56, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const yw = 0.16 + wp * 0.88;
          const r = 0.30 + wp * 0.62;
          const alpha = Math.sin(wp * Math.PI) * 0.24;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, yw, Math.sin(a) * r], 32, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }

        // Cream/ivory rectangular dielectric PCB substrate (exact cover!)
        addSlab(items, proj, ctx, -1.04, 1.04, -0.08, 0.02, -0.58, 0.58, 'rgba(244,238,220,0.98)', 'rgba(216,208,186,0.96)', '#b8ae96', 3.4);
        // Protruding silver/brass SMA connector at bottom-right long edge (-Z)
        addLine(items, proj, ctx, [0, -0.02, -0.58], [0, -0.02, -0.80], 0.056, SILVER, 0.2);
        addLine(items, proj, ctx, [0, -0.02, -0.78], [0, -0.02, -0.84], 0.042, GOLD, 0.1);

        // Twin razor-sharp trapezoidal/triangular bowtie wings segmented radially (ZERO jagged stair-step edges!)
        const eVal = getEnter();
        const nRad = 10, nAng = 6;
        const xMax = 0.94, zSlope = 0.50;
        for (const side of [-1, 1]) {
          for (let ir = 0; ir < nRad; ir++) {
            const u0 = 0.05 + (ir / nRad) * 0.95;
            const u1 = 0.05 + ((ir + 1) / nRad) * 0.95;
            const x0 = side * u0 * xMax;
            const x1 = side * u1 * xMax;
            const uMid = (u0 + u1) * 0.5;
            for (let ia = 0; ia < nAng; ia++) {
              const v0 = -1 + (ia / nAng) * 2;
              const v1 = -1 + ((ia + 1) / nAng) * 2;
              const vMid = Math.abs((v0 + v1) * 0.5);
              const mag = Math.min(1, Math.max(0.14, (1 - uMid * 0.74) * colorEnv + vMid * 0.16));
              const rgb = mixRgb(GOLD, rawHeatColor(mag), eVal);
              const pts = [
                [x0, 0.032, v0 * u0 * xMax * zSlope],
                [x1, 0.032, v0 * u1 * xMax * zSlope],
                [x1, 0.032, v1 * u1 * xMax * zSlope],
                [x0, 0.032, v1 * u0 * xMax * zSlope],
              ];
              addQuad(items, proj, ctx, pts, shade(rgb, 1.0), shade(rgb, 0.96), 0.35, -0.6);
            }
          }
          // Crisp golden-bronze bowtie wing perimeter outline
          const tip = [side * 0.045, 0.035, 0];
          const cA = [side * xMax, 0.035, -xMax * zSlope];
          const cB = [side * xMax, 0.035, xMax * zSlope];
          addLine(items, proj, ctx, tip, cA, 0.008, [168, 118, 38], -0.9);
          addLine(items, proj, ctx, cA, cB, 0.008, [168, 118, 38], -0.9);
          addLine(items, proj, ctx, cB, tip, 0.008, [168, 118, 38], -0.9);
        }

        // Microstrip balun feed tap from SMA to bowtie center
        addLine(items, proj, ctx, [0, 0.036, -0.56], [0, 0.036, 0], 0.022, GOLD, -1.0);

        for (const side of [-1, 1]) {
          const mid = proj(side * 0.54, 0.08, 0);
          items.push({ z: mid.z - 1.6, draw: () => drawArrow(ctx, proj(side * 0.34, 0.08, 0), proj(side * 0.76, 0.08, 0), side * (inst >= 0 ? 1 : -1), 0.42 + 0.76 * Math.abs(inst), 0.88) });
        }
      },
    },

    // NO.025 平面阿基米德螺旋天线 — face-forward dark anodized circular cavity disc + tight 5-turn golden spiral + bottom black T-handle!
    '025': {
      yaw0: 0.08, pitch0: -0.06, dist: 4.05, yawSwing: 0.30, swingRate: 0.55, metalRgb: GOLD,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -1.08, 0.28);

        const tiltX = -0.22; // gently tilted back so front spiral face looks straight at viewer (exact cover!)
        const cy = 0.16;
        const rOuter = 0.78;
        const xfBase = addTiltedCylinder(
          items, proj, ctx, rOuter, -0.18, 0.06, tiltX,
          [56, 60, 68], 'rgba(34,38,44,0.98)', '#64748b', 36, 0.6
        );
        const xf = (x, y, z) => {
          const p = xfBase(x, y, z);
          return [p[0], p[1] + cy, p[2]];
        };
        // Shift cylinder items upward by offsetting via our tilted helper: draw inner raised cylinder directly at cy
        // Wait: addTiltedCylinder drew around y=0 — let's draw the T-handle directly underneath y = -rOuter!
        // Bottom matte-black T-shaped handle/mounting bracket (exact cover!)
        addLine(items, proj, ctx, [0, -rOuter + 0.04, -0.06], [0, -rOuter - 0.26, -0.06], 0.062, [44, 48, 56], 0.2);
        addSlab(items, proj, ctx, -0.34, 0.34, -rOuter - 0.36, -rOuter - 0.20, -0.16, 0.06, 'rgba(62,68,78,0.98)', 'rgba(38,42,50,0.98)', '#1e293b', 0.1);

        // Bright brushed-silver inner chamfer bezel ring around spiral face
        addMetalRing(items, proj, ctx, (a) => xfBase(Math.cos(a) * (rOuter - 0.04), Math.sin(a) * (rOuter - 0.04), 0.068), 32, 0.024, SILVER, -0.1);

        // Circularly-polarized wave rings lifting forward (+Z) out of spiral face as enter->1
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const zw = 0.18 + wp * 0.88;
          const rw = 0.28 + wp * 0.46;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawEllipseRing(ctx, proj, (a) => xfBase(Math.cos(a + elapsed * 3.2) * rw, Math.sin(a + elapsed * 3.2) * rw, zw), 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }

        // Tight 5-turn golden dual-arm Archimedean spiral (pure gold at enter=0, traveling-wave glow as enter->1!)
        const turns = 4.6;
        const segs = 128;
        const rMax = rOuter - 0.10;
        for (let arm = 0; arm < 2; arm++) {
          const aOff = arm * Math.PI;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const phi = t * turns * Math.PI * 2;
            const r = 0.04 + t * (rMax - 0.04);
            pts.push(xfBase(Math.cos(phi + aOff) * r, Math.sin(phi + aOff) * r, 0.078));
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.4 - t * 12.0 + aOff);
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.022, heatColor(0.28 + 0.72 * Math.abs(tw)), -0.3);
          }
        }
      },
    },

    // NO.027 锥面四臂对数螺旋天线 — solid shaded matte ivory-white cone body + broad warm-copper spiral ribbon strips + bottom brass pin
    '027': {
      yaw0: 0.08, pitch0: -0.08, dist: 4.05, yawSwing: 0.30, swingRate: 0.55, metalRgb: ROSE_COPPER,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.98, 0.30);
        // Backward end-fire CP wave rings shooting straight off the NARROW TOP APEX
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.65 + wi * 0.5) % 1;
          const yw = 0.90 + wp * 0.58;
          const rw = 0.18 + wp * 0.42;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 3.6) * rw, yw, Math.sin(a + elapsed * 3.6) * rw], 28, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }

        // Solid shaded matte ivory-white frustum cone (3D faceted shell so it looks truly solid like cover!)
        const yBot = -0.82;
        const yTop = 0.84;
        const rBot = 0.64;
        const rTop = 0.13;
        const nF = 28;
        const botRing = [];
        const topRing = [];
        for (let i = 0; i < nF; i++) {
          const a = (i / nF) * Math.PI * 2;
          botRing.push([Math.cos(a) * rBot, yBot, Math.sin(a) * rBot]);
          topRing.push([Math.cos(a) * rTop, yTop, Math.sin(a) * rTop]);
        }
        for (let i = 0; i < nF; i++) {
          const ni = (i + 1) % nF;
          const aMid = ((i + 0.5) / nF) * Math.PI * 2;
          const lit = 0.78 + 0.24 * Math.cos(aMid - 0.65);
          addQuad(
            items, proj, ctx,
            [botRing[i], botRing[ni], topRing[ni], topRing[i]],
            shade(IVORY, lit),
            shade(IVORY, lit * 0.96),
            0.55,
            0.25
          );
        }
        // Rounded ivory apex cap + bottom base disc + tiny brass SMA feed pin
        addQuad(items, proj, ctx, topRing, shade(IVORY, 1.02), '#c8bfa8', 0.6, 0.2);
        addQuad(items, proj, ctx, botRing, shade(IVORY, 0.78), '#b8ae96', 0.8, 0.4);
        addLine(items, proj, ctx, [0, yBot - 0.14, 0], [0, yBot, 0], 0.036, BRASS, 0.3);

        // 4 broad warm-copper metallic spiral ribbon bands hugging the solid ivory cone surface!
        const segs = 72;
        const turns = 1.45;
        for (let arm = 0; arm < 4; arm++) {
          const aOff = (arm / 4) * Math.PI * 2;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const r = (rTop + (rBot - rTop) * t) + 0.016;
            const y = yTop - t * (yTop - yBot);
            const ang = aOff + t * turns * Math.PI * 2;
            pts.push([Math.cos(ang) * r, y, Math.sin(ang) * r]);
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.4 - t * 9.5 + aOff);
            const activeBand = Math.exp(-Math.pow((t - 0.45) / 0.36, 2));
            const width = 0.022 + 0.030 * t; // self-similar widening copper ribbon!
            addLine(items, proj, ctx, pts[i], pts[i + 1], width, heatColor(0.24 + 0.76 * (0.45 + 0.55 * activeBand) * Math.abs(tw)), -0.05);
          }
        }
      },
    },

    // NO.028 四臂对数正弦天线 (Sinuous) — face-forward silver-bezel circular cavity disc + warm ivory face + bold 4-arm gold sinuous traces!
    '028': {
      yaw0: 0.06, pitch0: -0.10, dist: 4.00, yawSwing: 0.30, swingRate: 0.55, metalRgb: GOLD,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.92, 0.32);

        const tiltX = -0.34; // tilted cleanly toward viewer like studio cover!
        const rOuter = 0.86;
        const xf = addTiltedCylinder(
          items, proj, ctx, rOuter, -0.20, 0.06, tiltX,
          [92, 98, 108], 'rgba(244,240,226,0.98)', '#64748b', 40, 0.5
        );
        // Dark metallic outer bevel ring framing the ivory PCB face
        addMetalRing(items, proj, ctx, (a) => xf(Math.cos(a) * (rOuter - 0.03), Math.sin(a) * (rOuter - 0.03), 0.070), 36, 0.034, [118, 124, 134], -0.08);

        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const zw = 0.16 + wp * 0.86;
          const rw = 0.28 + wp * 0.48;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => xf(Math.cos(a) * rw, Math.sin(a) * rw, zw), 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
        }

        // Bold 4-arm gold sinuous traces filling the ivory circular disc
        const alphaAmp = 0.66;
        const tau = 0.70;
        const r0 = 0.08;
        const rMax = rOuter - 0.12;
        const segs = 80;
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
            pts.push(xf(Math.cos(phi) * r, Math.sin(phi) * r, 0.082));
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.25 - t * 6.5 + (isPairA ? 0 : Math.PI * 0.5));
            const rW = 0.018 + 0.032 * t; // self-similar widening sinuous arms!
            addLine(items, proj, ctx, pts[i], pts[i + 1], rW, heatColor((0.26 + 0.74 * Math.abs(tw)) * pairEnv), -0.3);
          }
        }
      },
    },

    // NO.088 四臂螺旋卫星手持电话天线 (QHA) — bold thick warm-copper 4-arm intertwined helical loops + chunky brushed-silver RF connector base
    '088': {
      yaw0: 0.14, pitch0: -0.06, dist: 3.90, spinRate: 0.64, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -1.08, 0.24);
        // Wide cardioid hemisphere skywave arcs
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const yw = 0.42 + wp * 0.78;
          const rw = 0.36 + wp * 0.64;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 2.8) * rw, yw, Math.sin(a + elapsed * 2.8) * rw], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
        }

        // Chunky machined brushed-silver cylindrical connector base & collar (matches cover!)
        addLine(items, proj, ctx, [0, -1.04, 0], [0, -0.78, 0], 0.165, [138, 146, 158], 0.02);
        addLine(items, proj, ctx, [0, -0.82, 0], [0, -0.68, 0], 0.195, SILVER, 0.01);
        addLine(items, proj, ctx, [0, -0.72, 0], [0, -0.58, 0], 0.095, [82, 90, 102], 0.01);

        // Bold thick 4-arm copper intertwined helical loops (much fuller & larger matching cover!)
        const rH = 0.34;
        const yBot = -0.58;
        const yTop = 0.84;
        const segs = 30;
        for (let arm = 0; arm < 4; arm++) {
          const aOff = (arm / 4) * Math.PI * 2 + 0.35;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const ang = aOff + t * Math.PI * 1.15;
            const r = t < 0.08 ? rH * (0.35 + (t / 0.08) * 0.65) : rH;
            pts.push([Math.cos(ang) * r, yBot + t * (yTop - yBot), Math.sin(ang) * r]);
          }
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            const tw = Math.cos(wt * 1.3 - t * 3.14 + aOff);
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.036, heatColor(0.28 + 0.72 * Math.abs(tw)));
          }
          const mid = proj(...pts[15]);
          items.push({ z: mid.z - 0.08, draw: () => drawArrow(ctx, proj(...pts[12]), proj(...pts[18]), 1, 0.45 + 0.55 * Math.abs(Math.cos(wt * 1.3 + aOff)), 0.74) });
        }
        // Twin crossed copper top arches joining opposite helical arms (cover signature!)
        for (const pairAng of [0.35 + Math.PI * 1.15, 0.35 + Math.PI * 1.65]) {
          const pA = [Math.cos(pairAng) * rH, yTop, Math.sin(pairAng) * rH];
          const pB = [-Math.cos(pairAng) * rH, yTop, -Math.sin(pairAng) * rH];
          addLine(items, proj, ctx, pA, [0, yTop + 0.05, 0], 0.034, heatColor(0.76));
          addLine(items, proj, ctx, [0, yTop + 0.05, 0], pB, 0.034, heatColor(0.76));
        }
      },
    },

    // =========================================================================
    // GROUP 07 — 07 平面贴片入门经典 (6 款 — animated surface current heatmaps!)
    // =========================================================================

    // NO.061 经典矩形微带贴片天线 — cream PTFE square slab + golden inset-fed patch + bottom-left protruding gold SMA!
    '061': {
      yaw0: -0.62, pitch0: -0.56, dist: 4.10, yawSwing: 0.34, swingRate: 0.55, metalRgb: GOLD,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.68, 0.34);
        // Broadside upward wave rings radiating from patch face
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const yw = 0.22 + wp * 0.88;
          const r = 0.28 + wp * 0.56;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, yw, Math.sin(a) * r], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Thin copper bottom ground plate + cream/ivory square PTFE dielectric substrate (exact cover!)
        addSlab(items, proj, ctx, -1.04, 1.04, -0.18, -0.12, -1.04, 1.04, 'rgba(196,136,78,0.96)', 'rgba(158,104,54,0.96)', '#7c4a18', 4.0);
        addSlab(items, proj, ctx, -1.04, 1.04, -0.12, 0.02, -1.04, 1.04, 'rgba(244,238,220,0.98)', 'rgba(218,210,188,0.96)', '#b8ae96', 2.0);

        // Protruding gold SMA end-launch connector on BOTTOM-LEFT edge (-Z)!
        addSlab(items, proj, ctx, -0.14, 0.14, -0.14, 0.06, -1.16, -0.96, 'rgba(214,174,76,0.98)', 'rgba(176,136,46,0.98)', '#855814', -0.2);
        addLine(items, proj, ctx, [0, -0.04, -1.14], [0, -0.04, -1.42], 0.088, GOLD, -0.4);
        addLine(items, proj, ctx, [0, -0.04, -1.40], [0, -0.04, -1.48], 0.052, [232, 200, 112], -0.45);

        // Golden inset-fed square/rectangular patch (pure gold at enter=0, TM10 surface current heatmap as enter->1!)
        addPatchHeatGrid(
          items, proj, ctx,
          -0.64, 0.64, -0.60, 0.60, 0.032, 10, 10,
          (cx, cz) => {
            const jMag = Math.cos((Math.PI * cz) / 1.24);
            return Math.max(0.10, Math.abs(jMag) * colorEnv);
          },
          (cx, cz) => !(cz < -0.24 && Math.abs(cx) > 0.075 && Math.abs(cx) < 0.18), // twin inset notches facing -Z SMA!
          -0.8,
          GOLD
        );
        // Microstrip inset feed line running to -Z SMA connector
        const fRgb = mixRgb(GOLD, rawHeatColor(0.86 * colorEnv), enter);
        addQuad(items, proj, ctx, [[-0.065, 0.034, -1.04], [0.065, 0.034, -1.04], [0.065, 0.034, -0.22], [-0.065, 0.034, -0.22]], shade(fRgb, 1.04), '#855814', 0.75, -1.2);

        // Co-phased surface current arrows along resonant Z axis
        for (const ox of [-0.36, 0, 0.36]) {
          const mid = proj(ox, 0.06, 0);
          items.push({ z: mid.z - 2.0, draw: () => drawArrow(ctx, proj(ox, 0.06, -0.22), proj(ox, 0.06, 0.22), inst >= 0 ? 1 : -1, 0.42 + 0.72 * Math.abs(inst), 0.82) });
        }
        // Glowing fringing E-field bars at open edges (only visible as enter->1)
        if (enter > 0.04) {
          addLine(items, proj, ctx, [-0.64, 0.04, -0.63], [0.64, 0.04, -0.63], 0.020 * enter, heatColor(0.92 * colorEnv), -1.4);
          addLine(items, proj, ctx, [-0.64, 0.04, 0.63], [0.64, 0.04, 0.63], 0.020 * enter, heatColor(0.92 * colorEnv), -1.4);
        }
      },
    },

    // NO.062 切角单馈圆极化微带贴片 — dark-green gold-via PCB base + thick white truncated-corner ceramic block + rotating CP mode
    '062': {
      yaw0: -0.62, pitch0: -0.56, dist: 4.05, yawSwing: 0.34, swingRate: 0.55, metalRgb: CERAMIC,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.68, 0.32);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const yw = 0.26 + wp * 0.88;
          const r = 0.26 + wp * 0.54;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 3.4) * r, yw, Math.sin(a + elapsed * 3.4) * r], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Dark-green square PCB base w/ gold perimeter via stitches (exact cover!)
        addSlab(items, proj, ctx, -1.06, 1.06, -0.26, -0.14, -1.06, 1.06, 'rgba(30,86,58,0.98)', 'rgba(18,58,38,0.98)', '#0f291c', 4.0);
        for (let vi = -4; vi <= 4; vi++) {
          const v = vi * 0.23;
          for (const [vx, vz] of [[v, -0.95], [v, 0.95], [-0.95, v], [0.95, v]]) {
            const vp = proj(vx, -0.13, vz);
            items.push({ z: vp.z + 2.8, draw: () => drawSphere(ctx, vp, 0.024 * vp.s, GOLD) });
          }
        }
        // Thick matte-white ceramic patch block
        addSlab(items, proj, ctx, -0.78, 0.78, -0.14, 0.14, -0.78, 0.78, 'rgba(244,244,240,0.98)', 'rgba(220,220,214,0.96)', '#94a3b8', 2.0);

        const ang = wt * 1.15;
        const ux = Math.cos(ang), uz = Math.sin(ang);
        addPatchHeatGrid(
          items, proj, ctx,
          -0.70, 0.70, -0.70, 0.70, 0.152, 12, 12,
          (cx, cz) => {
            const projCoord = cx * ux + cz * uz;
            return Math.max(0.14, Math.abs(Math.cos(projCoord * 2.15)) * 0.98);
          },
          (cx, cz) => {
            if (cx - cz > 1.06) return false;
            if (cz - cx > 1.06) return false;
            return true;
          },
          -0.8,
          CERAMIC
        );
        const mid = proj(0, 0.20, 0);
        items.push({ z: mid.z - 2.0, draw: () => drawArrow(ctx, proj(-ux * 0.28, 0.20, -uz * 0.28), proj(ux * 0.28, 0.20, uz * 0.28), 1, 0.95, 1.02) });
        const fp = proj(0, 0.16, -0.34);
        items.push({ z: fp.z - 1.6, draw: () => drawSphere(ctx, fp, 0.044 * fp.s, SILVER) });
      },
    },

    // NO.064 U 形槽宽带贴片 (Huynh–Lee) — warm rose-copper ground plate + 4 corner standoffs + elevated rose-copper U-slot patch
    '064': {
      yaw0: -0.60, pitch0: -0.54, dist: 4.10, yawSwing: 0.34, swingRate: 0.55, metalRgb: ROSE_COPPER,
      render({ ctx, proj, items, elapsed, wt, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.68, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const yw = 0.26 + wp * 0.88;
          const r = 0.28 + wp * 0.54;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, yw, Math.sin(a) * r], 32, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.4, [4, 4]);
        }
        // Warm brushed rose-copper square ground plate + soft cast shadow under elevated patch + 4 corner standoffs (exact cover!)
        addSlab(items, proj, ctx, -1.08, 1.08, -0.32, -0.24, -0.96, 0.96, 'rgba(186,112,72,0.98)', 'rgba(146,84,48,0.96)', '#6c2c12', 4.4);
        // Subtle cast shadow on ground plane directly beneath the raised U-slot plate
        addQuad(items, proj, ctx, [[-0.76, -0.232, -0.60], [0.76, -0.232, -0.60], [0.76, -0.232, 0.60], [-0.76, -0.232, 0.60]], 'rgba(92,46,24,0.34)', null, 0, 3.2);
        for (const [px, pz] of [[-0.68, -0.54], [0.68, -0.54], [0.68, 0.54], [-0.68, 0.54]]) {
          addLine(items, proj, ctx, [px, -0.24, pz], [px, 0.14, pz], 0.030, [226, 230, 236], 1.2);
        }
        // Vertical brass coaxial feed probe underneath
        addLine(items, proj, ctx, [0, -0.24, 0.06], [0, 0.14, 0.06], 0.032, BRASS, 0.8);

        // Raised rose-copper U-slot patch with crisp bright sunlit copper highlight + visible metallic side edges
        const BRIGHT_COPPER = [236, 168, 122];
        const tongueInst = Math.cos(wt + 0.72);
        addPatchHeatGrid(
          items, proj, ctx,
          -0.78, 0.78, -0.62, 0.62, 0.145, 14, 12,
          (cx, cz) => {
            const inTongue = Math.abs(cx) < 0.26 && cz > -0.22 && cz < 0.38;
            if (inTongue) return Math.max(0.24, Math.abs(Math.cos(cz * 2.2)) * (0.58 + 0.42 * Math.abs(tongueInst)));
            return Math.max(0.12, Math.abs(Math.cos((Math.PI * cz) / 1.28)) * colorEnv);
          },
          (cx, cz) => {
            const leftArm = cx > -0.40 && cx < -0.24 && cz > -0.26 && cz < 0.40;
            const rightArm = cx > 0.24 && cx < 0.40 && cz > -0.26 && cz < 0.40;
            const bottomBar = Math.abs(cx) <= 0.40 && cz > -0.36 && cz < -0.20;
            return !(leftArm || rightArm || bottomBar);
          },
          -0.8,
          BRIGHT_COPPER
        );
        // Crisp machined outer border + U-slot cutout edge lines so the floating U-slot reads unmistakably at enter=0!
        const edgeCol = [132, 62, 28];
        const pOut = [[-0.78, 0.148, -0.62], [0.78, 0.148, -0.62], [0.78, 0.148, 0.62], [-0.78, 0.148, 0.62]];
        for (let i = 0; i < 4; i++) addLine(items, proj, ctx, pOut[i], pOut[(i + 1) % 4], 0.014, edgeCol, -1.2);
        const uOuter = [[-0.40, 0.148, 0.40], [-0.40, 0.148, -0.36], [0.40, 0.148, -0.36], [0.40, 0.148, 0.40]];
        const uInner = [[-0.24, 0.148, 0.40], [-0.24, 0.148, -0.20], [0.24, 0.148, -0.20], [0.24, 0.148, 0.40]];
        for (let i = 0; i < 3; i++) {
          addLine(items, proj, ctx, uOuter[i], uOuter[i + 1], 0.012, edgeCol, -1.2);
          addLine(items, proj, ctx, uInner[i], uInner[i + 1], 0.012, edgeCol, -1.2);
        }
        addLine(items, proj, ctx, uOuter[0], uInner[0], 0.012, edgeCol, -1.2);
        addLine(items, proj, ctx, uOuter[3], uInner[3], 0.012, edgeCol, -1.2);

        const fp = proj(0, 0.155, 0.06);
        items.push({ z: fp.z - 1.6, draw: () => drawSphere(ctx, fp, 0.044 * fp.s, BRASS) });
        const mMid = proj(0, 0.18, 0.22);
        items.push({ z: mMid.z - 2.0, draw: () => drawArrow(ctx, proj(0, 0.18, 0.06), proj(0, 0.18, 0.36), tongueInst >= 0 ? 1 : -1, 0.45 + 0.55 * Math.abs(tongueInst), 0.78) });
        for (const sx of [-0.56, 0.56]) {
          const om = proj(sx, 0.18, 0);
          items.push({ z: om.z - 2.0, draw: () => drawArrow(ctx, proj(sx, 0.18, -0.20), proj(sx, 0.18, 0.20), inst >= 0 ? 1 : -1, 0.42 + 0.65 * Math.abs(inst), 0.78) });
        }
      },
    },

    // NO.066 开槽平面倒 F 天线 (PIFA) — square matte-black bezel + copper ground plate + elevated brushed-gold slotted PIFA top plate!
    '066': {
      yaw0: -0.60, pitch0: -0.50, dist: 4.10, yawSwing: 0.34, swingRate: 0.55, metalRgb: GOLD,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.68, 0.32);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const yw = 0.28 + wp * 0.84;
          const r = 0.30 + wp * 0.58;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, yw, Math.sin(a) * r], 32, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.3, [4, 4]);
        }
        // Square dark-anodized bezel + warm copper ground plate (exact cover!)
        addSlab(items, proj, ctx, -1.06, 1.06, -0.32, -0.20, -1.02, 1.02, 'rgba(38,42,50,0.98)', 'rgba(24,28,34,0.98)', '#0f172a', 4.6);
        addSlab(items, proj, ctx, -0.94, 0.94, -0.20, -0.14, -0.90, 0.90, 'rgba(212,140,92,0.98)', 'rgba(176,108,66,0.96)', '#7c2d12', 3.4);

        // Vertical golden-brass shorting wall & separate brass feed pin
        const wallRgb = mixRgb(GOLD, rawHeatColor(0.95 * colorEnv), enter);
        addQuad(items, proj, ctx, [[-0.64, -0.14, -0.36], [-0.64, -0.14, 0.16], [-0.64, 0.24, 0.16], [-0.64, 0.24, -0.36]], shade(wallRgb, 0.92), '#855814', 0.9, 0.5);
        addLine(items, proj, ctx, [-0.40, -0.14, 0.26], [-0.40, 0.24, 0.26], 0.032, GOLD, 0.4);

        // Raised rectangular golden top plate with L-shaped tuning slot
        addPatchHeatGrid(
          items, proj, ctx,
          -0.64, 0.68, -0.48, 0.48, 0.25, 12, 8,
          (cx) => {
            const u = (cx + 0.64) / 1.32;
            return Math.max(0.08, Math.cos(Math.PI * 0.48 * u) * colorEnv);
          },
          (cx, cz) => {
            const s1 = cx > -0.14 && cx < 0.02 && cz > -0.22 && cz < 0.46;
            const s2 = cx >= 0.02 && cx < 0.40 && cz > -0.24 && cz < -0.06;
            return !(s1 || s2);
          },
          -1.0,
          GOLD
        );
        for (const [xa, za] of [[-0.38, -0.10], [0.22, 0.18]]) {
          const mid = proj(xa, 0.30, za);
          items.push({ z: mid.z - 2.0, draw: () => drawArrow(ctx, proj(xa - 0.16, 0.30, za), proj(xa + 0.16, 0.30, za), inst >= 0 ? 1 : -1, 0.42 + 0.68 * Math.abs(inst), 0.80) });
        }
      },
    },

    // NO.068 双引向条印刷准八木天线 — matches Figure 8 fabricated square Rogers PCB: notched copper ground reflector + inverted-L CPS driven dipole + 2 centered stepped rectangular directors + underside radial-stub microstrip feed!
    '068': {
      yaw0: -0.58, pitch0: -0.52, dist: 4.10, yawSwing: 0.34, swingRate: 0.55, metalRgb: ROSE_COPPER,
      render({ ctx, proj, items, elapsed, wt, enter, W }) {
        drawShadow(ctx, proj, W, -0.56, 0.32);
        // In-plane forward end-fire wave arcs shooting off the director edge (+X)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.66 + wi * 0.5) % 1;
          const xc = 1.04 + wp * 0.56;
          const r = 0.22 + wp * 0.42;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
          drawArcWave(ctx, proj, (t) => {
            const a = -0.85 + t * 1.7;
            return [xc + Math.cos(a) * r * 0.35, 0.04, Math.sin(a) * r];
          }, 16, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.45, [4, 4]);
        }

        // Square (1:1) woven beige Rogers/PTFE high-frequency dielectric substrate
        addSlab(items, proj, ctx, -0.96, 0.96, -0.055, 0.02, -0.96, 0.96, 'rgba(220,214,192,0.98)', 'rgba(188,181,158,0.96)', '#9e967c', 2.4);

        // 1. Rear solid copper ground/reflector plane (-0.94 to -0.34) with centered rectangular slot/notch (x: -0.66 to -0.34, z: ±0.11)
        const gFill = 'rgba(202,126,84,0.97)';
        const gStroke = '#8a4620';
        // Back continuous strip behind the slot
        addQuad(items, proj, ctx, [[-0.94, 0.025, -0.94], [-0.66, 0.025, -0.94], [-0.66, 0.025, 0.94], [-0.94, 0.025, 0.94]], gFill, gStroke, 0.6, 0.2);
        // Left & right reflector wings flanking the centered rectangular slot notch
        addQuad(items, proj, ctx, [[-0.66, 0.025, -0.94], [-0.34, 0.025, -0.94], [-0.34, 0.025, -0.11], [-0.66, 0.025, -0.11]], gFill, gStroke, 0.6, 0.2);
        addQuad(items, proj, ctx, [[-0.66, 0.025, 0.11], [-0.34, 0.025, 0.11], [-0.34, 0.025, 0.94], [-0.66, 0.025, 0.94]], gFill, gStroke, 0.6, 0.2);

        // 2. Offset inverted gold edge-launch SMA connector at rear ground edge (z = -0.18, aligned with underside microstrip feed; only outer ground tabs on top ground plane!)
        const zSma = -0.18;
        addLine(items, proj, ctx, [-0.98, -0.01, zSma], [-1.26, -0.01, zSma], 0.072, GOLD, 0.25);
        addSlab(items, proj, ctx, -1.03, -0.94, -0.08, 0.07, zSma - 0.10, zSma + 0.10, 'rgba(232,192,76,0.98)', 'rgba(196,150,42,0.96)', '#8f6514', 0.15);
        // Two outer gold ground legs soldered onto top copper ground plane (clear gap between them, no top signal pin!)
        addLine(items, proj, ctx, [-0.95, 0.036, zSma - 0.085], [-0.80, 0.036, zSma - 0.085], 0.026, GOLD, -0.4);
        addLine(items, proj, ctx, [-0.95, 0.036, zSma + 0.085], [-0.80, 0.036, zSma + 0.085], 0.026, GOLD, -0.4);

        // 2b. Underside microstrip-to-slotline balun + fan-shaped radial stub (hidden beneath board, fed from SMA bottom center pin)
        const fRgb = heatColor(0.76 + 0.24 * Math.abs(Math.cos(wt)));
        addLine(items, proj, ctx, [-0.95, -0.062, zSma], [-0.46, -0.062, zSma], 0.055, fRgb, 1.8);
        addLine(items, proj, ctx, [-0.46, -0.062, zSma], [-0.46, -0.062, 0.14], 0.036, fRgb, 1.8);
        addQuad(items, proj, ctx, [[-0.46, -0.062, 0.10], [-0.30, -0.062, 0.22], [-0.44, -0.062, 0.30], [-0.52, -0.062, 0.16]], 'rgba(196,118,74,0.88)', '#7c3f1c', 0.5, 1.9);

        // 3. Symmetrical inverted-L CPS feed legs rising from ground-slot lips + full-width horizontal driven dipole arms (x = 0.02)
        const dInst = Math.cos(wt * 1.3);
        const legRgb = heatColor(0.68 + 0.30 * Math.abs(dInst));
        // Two parallel CPS vertical feed legs flanking the central slot gap (z = ±0.14)
        addLine(items, proj, ctx, [-0.34, 0.032, -0.14], [0.02, 0.032, -0.14], 0.044, legRgb, -1.0);
        addLine(items, proj, ctx, [-0.34, 0.032, 0.14], [0.02, 0.032, 0.14], 0.044, legRgb, -1.0);
        // Symmetrical left & right horizontal driven dipole arms reaching nearly to board edges (±0.92)
        for (const sgn of [-1, 1]) {
          for (let i = 0; i < 6; i++) {
            const z0 = sgn * (0.14 + (0.78 * i) / 6);
            const z1 = sgn * (0.14 + (0.78 * (i + 1)) / 6);
            const mag = Math.cos(Math.PI * 0.45 * ((Math.abs(z0) + Math.abs(z1)) * 0.5 / 0.92));
            addLine(items, proj, ctx, [0.02, 0.034, z0], [0.02, 0.034, z1], 0.044,
              heatColor(Math.abs(mag) * (0.58 + 0.42 * Math.abs(dInst))), -1.2);
          }
        }

        // 4. TWO centered shorter stepped rectangular copper director strips ahead of the driven dipole (+X)
        for (const [xDir, halfW, thick, phLag] of [[0.38, 0.31, 0.062, 1.2], [0.68, 0.23, 0.048, 2.3]]) {
          const dirInst = Math.cos(wt * 1.3 - phLag);
          for (let i = 0; i < 8; i++) {
            const z0 = -halfW + (2 * halfW * i) / 8, z1 = -halfW + (2 * halfW * (i + 1)) / 8;
            const mag = Math.cos(Math.PI * 0.46 * ((z0 + z1) * 0.5 / halfW));
            addLine(items, proj, ctx, [xDir, 0.034, z0], [xDir, 0.034, z1], thick,
              heatColor(Math.abs(mag) * 0.88 * (0.58 + 0.42 * Math.abs(dirInst))), -1.2);
          }
          const mD = proj(xDir, 0.09, 0);
          items.push({ z: mD.z - 2.0, draw: () => drawArrow(ctx, proj(xDir, 0.09, -0.12), proj(xDir, 0.09, 0.12), dirInst >= 0 ? 1 : -1, 0.38 + 0.54 * Math.abs(dirInst), 0.72) });
        }
        const m1 = proj(0.02, 0.09, 0);
        items.push({ z: m1.z - 2.0, draw: () => drawArrow(ctx, proj(0.02, 0.09, -0.22), proj(0.02, 0.09, 0.22), dInst >= 0 ? 1 : -1, 0.44 + 0.56 * Math.abs(dInst), 0.78) });
      },
    },

    // NO.108 巴比涅互补半波缝隙天线 — tall upright portrait brushed-brass sheet w/ crisp hollow center slot (at enter=0) + bottom coax feed!
    '108': {
      yaw0: 0.06, pitch0: -0.02, dist: 3.95, yawSwing: 0.30, swingRate: 0.55, metalRgb: BRASS,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -1.08, 0.26);
        for (const zDir of [-1, 1]) {
          for (let wi = 0; wi < 2; wi++) {
            const wp = (elapsed * 0.56 + wi * 0.5) % 1;
            const zc = zDir * (0.24 + wp * 0.88);
            const r = 0.22 + wp * 0.42;
            const alpha = Math.sin(wp * Math.PI) * 0.26;
            drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, Math.sin(a) * r, zc], 28, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
          }
        }
        // Tall portrait brushed-brass/gold vertical conducting sheet (matches cover 1:1!)
        const hw = 0.58, hh = 1.02, sw = 0.055;
        const pFillL = 'rgba(214, 184, 112, 0.98)';
        const pFillR = 'rgba(196, 166, 94, 0.98)';
        const pStroke = '#9a7428';
        addQuad(items, proj, ctx, [[-hw, -hh, 0], [-sw, -hh, 0], [-sw, hh, 0], [-hw, hh, 0]], pFillL, pStroke, 0.85, 0.5);
        addQuad(items, proj, ctx, [[sw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [sw, hh, 0]], pFillR, pStroke, 0.85, 0.5);
        addQuad(items, proj, ctx, [[-sw, 0.56, 0], [sw, 0.56, 0], [sw, hh, 0], [-sw, hh, 0]], pFillL, pStroke, 0.7, 0.5);
        addQuad(items, proj, ctx, [[-sw, -hh, 0], [sw, -hh, 0], [sw, -0.56, 0], [-sw, -0.56, 0]], pFillR, pStroke, 0.7, 0.5);

        // Bottom coax feed cable rising smoothly to lower slot edge + gold SMA base connector
        addLine(items, proj, ctx, [0, -hh - 0.04, 0.03], [0, -0.06, 0.03], 0.020, [138, 98, 56], -0.15);
        addLine(items, proj, ctx, [0, -hh - 0.14, 0.03], [0, -hh + 0.02, 0.03], 0.038, GOLD, -0.18);

        // Equivalent magnetic current glow inside the hollow slot (clean empty hollow slot at enter=0, glows into heatmap as enter->1!)
        if (enter > 0.03) {
          const segs = 14;
          for (let i = 0; i < segs; i++) {
            const y0 = -0.56 + (1.12 * i) / segs, y1 = -0.56 + (1.12 * (i + 1)) / segs;
            const ym = (y0 + y1) * 0.5;
            const mag = Math.cos((Math.PI * ym) / 1.18);
            const rgb = rawHeatColor(Math.max(0.12, Math.abs(mag) * colorEnv));
            addQuad(items, proj, ctx, [[-sw, y0, 0], [sw, y0, 0], [sw, y1, 0], [-sw, y1, 0]], rgba(rgb, enter * 0.92), rgba(rgb, enter * 0.85), 0.7, -0.2);
          }
        }
        const zSide = proj(0, 0, 0.04).z < proj(0, 0, -0.04).z ? 0.04 : -0.04;
        for (const ya of [-0.30, 0, 0.30]) {
          const mag = Math.cos((Math.PI * ya) / 1.18);
          const mid = proj(0, ya, zSide);
          items.push({ z: mid.z - 1.5, draw: () => drawArrow(ctx, proj(-0.20, ya, zSide), proj(0.20, ya, zSide), inst >= 0 ? 1 : -1, Math.max(0.32, mag) * (0.42 + 0.72 * Math.abs(inst)), 0.84) });
        }
      },
    },
  };

  window.__registerAntenna3DScenes(EXT_SCENES);
})();
