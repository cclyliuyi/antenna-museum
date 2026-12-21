// Aperture-field Scheme B real-time 3D hover preview scenes (27 antennas):
//   - Group 04 Horns & Waveguide Apertures (11 new; 108 already registered):
//     031, 032, 033, 034, 035, 036, 037, 038, 039, 040, 126
//   - Group 05 Reflectors & Lenses (16):
//     041, 042, 043, 044, 045, 046, 047, 048, 049, 050, 110, 111, 112, 123, 125, 165
// Design principle: clean physical hardware bodies (NO conductor current heatmaps)
// paired with luminous, physically accurate aperture E-field distributions,
// polarization arrows, blockage/phase zones, and subtle collimated wavefront arcs.
// Projection convention from wire-antennas-3d.js:
//   - Larger z2 = farther from camera (sorted b.z - a.z).
//   - Negative pitch0 views gently from above.
//   - Boresight along -z faces the viewer naturally at yaw0 ≈ +0.58.
(function () {
  if (typeof window === 'undefined' || !window.__ANTENNA_3D_HELPERS || !window.__registerAntenna3DScenes) return;

  const {
    shade,
    drawSphere,
    DARK_METAL,
    BRASS,
    COPPER,
  } = window.__ANTENNA_3D_HELPERS;

  // Crisp pixel-width 3D stroke line (matches all call sites in this module)
  function addLine(items, proj, ctx, a, b, color, lw, zBias) {
    const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
    items.push({
      z: mid.z + (zBias || 0),
      draw: () => {
        const p1 = proj(a[0], a[1], a[2]);
        const p2 = proj(b[0], b[1], b[2]);
        if (!Number.isFinite(p1.sx) || !Number.isFinite(p1.sy) || !Number.isFinite(p2.sx) || !Number.isFinite(p2.sy)) return;
        ctx.save();
        ctx.strokeStyle = color || 'rgba(71,85,105,0.8)';
        ctx.lineWidth = lw || 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
        ctx.restore();
      },
    });
  }

  // Soft elliptical ground shadow centered at world (x, y, z) with world radii (rx, rz)
  function drawShadow(ctx, proj, x, y, z, rx, rz, alpha) {
    const sc = proj(x, y, z);
    const pr = proj(x + (rx || 1.2), y, z);
    const rPx = Math.max(24, Math.hypot(pr.sx - sc.sx, pr.sy - sc.sy));
    const ratio = Math.max(0.18, Math.min(0.45, ((rz || 0.6) / (rx || 1.2)) * 0.45));
    const a = alpha == null ? 0.08 : alpha;
    ctx.save();
    ctx.translate(sc.sx, sc.sy);
    ctx.scale(1, ratio);
    const sg = ctx.createRadialGradient(0, 0, rPx * 0.08, 0, 0, rPx);
    sg.addColorStop(0, `rgba(15, 23, 42, ${a.toFixed(3)})`);
    sg.addColorStop(0.58, `rgba(15, 23, 42, ${(a * 0.35).toFixed(3)})`);
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ── Hardware material palettes (clean, no current heatmap on conductors) ──
  const ALU = [194, 204, 214];
  const ALU_LIGHT = [218, 226, 234];
  const ALU_DARK = [118, 132, 148];
  const TI = [148, 160, 174];
  const ZINC = [156, 170, 180];
  const PTFE = [238, 242, 246];
  const GOLD_MESH = [196, 158, 72];
  const CARBON = [58, 66, 78];
  const PCB = [172, 204, 186];
  const COPPER_RAW = [184, 116, 74];
  const BRASS_RAW = [214, 174, 86];
  const BRASS_DARK = [166, 124, 46];
  const FOIL_KAPTON = [212, 146, 56];
  const PCB_DARK = [26, 82, 54];
  const WOOD_DARK = [118, 74, 42];
  const ABSORBER_BLK = [36, 40, 48];
  const KARST_GREEN = [116, 148, 112];

  // ── Aperture E-field scientific colormap (indigo → cyan → teal → amber → coral) ──
  // Distinct from wire current heatmaps; translucent & airy against white backgrounds.
  const FIELD_STOPS = [
    [0.0, [224, 242, 254]],   // soft sky wash (weak edge field)
    [0.25, [56, 189, 248]],   // crisp cyan-blue
    [0.52, [20, 184, 166]],   // scientific teal
    [0.76, [245, 158, 11]],   // warm amber high-field
    [1.0, [225, 29, 72]],     // vivid rose-red aperture peak
  ];
  function apertureColor(t, alpha) {
    const v = Math.max(0, Math.min(1, t));
    let i = 0;
    while (i < FIELD_STOPS.length - 2 && v > FIELD_STOPS[i + 1][0]) i++;
    const [t0, c0] = FIELD_STOPS[i];
    const [t1, c1] = FIELD_STOPS[i + 1];
    const f = (v - t0) / (t1 - t0 || 1);
    const r = Math.round(c0[0] + (c1[0] - c0[0]) * f);
    const g = Math.round(c0[1] + (c1[1] - c0[1]) * f);
    const b = Math.round(c0[2] + (c1[2] - c0[2]) * f);
    if (alpha == null) return `rgb(${r},${g},${b})`;
    return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
  }

  // Soft directional Lambert shading for clean 3D metallic solids
  function lambertRGB(base, nx, ny, nz, minLight = 0.48, maxLight = 1.18) {
    const len = Math.hypot(nx, ny, nz) || 1;
    // Key light from upper-front-left relative to world
    const dot = (-0.42 * nx + 0.72 * ny - 0.55 * nz) / len;
    const k = minLight + (maxLight - minLight) * Math.max(0, Math.min(1, dot * 0.5 + 0.5));
    return shade(base, k);
  }

  function polyNormal(pts) {
    if (pts.length < 3) return [0, 1, 0];
    const a = pts[0], b = pts[1], c = pts[2];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  }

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
          ctx.lineWidth = lw || 0.75;
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.restore();
      },
    });
  }

  function addShadedQuad(items, proj, ctx, pts, baseRgb, stroke, lw, zBias, minL = 0.5, maxL = 1.15) {
    const n = polyNormal(pts);
    const fill = lambertRGB(baseRgb, n[0], n[1], n[2], minL, maxL);
    addQuad(items, proj, ctx, pts, fill, stroke, lw, zBias);
  }

  function addBox(items, proj, ctx, cx, cy, cz, sx, sy, sz, baseRgb, stroke = 'rgba(51,65,85,0.28)', zBias = 0) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const x0 = cx - hx, x1 = cx + hx, y0 = cy - hy, y1 = cy + hy, z0 = cz - hz, z1 = cz + hz;
    const faces = [
      [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], // -z front
      [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], // +z back
      [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], // -x
      [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], // +x
      [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], // +y top
      [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], // -y bot
    ];
    for (const f of faces) addShadedQuad(items, proj, ctx, f, baseRgb, stroke, 0.7, zBias, 0.52, 1.12);
  }

  // Crisp field-vector arrow (dark teal/slate outline so readable on both bright amber & soft cyan)
  function drawEArrow(ctx, p0, p1, scale = 1, color = 'rgba(15,23,42,0.78)', lw = 1.45) {
    const dx = p1.sx - p0.sx;
    const dy = p1.sy - p0.sy;
    const len = Math.hypot(dx, dy);
    if (len < 3) return;
    const ux = dx / len, uy = dy / len;
    const half = len * 0.5 * scale;
    const cx = (p0.sx + p1.sx) * 0.5;
    const cy = (p0.sy + p1.sy) * 0.5;
    const ax = cx - ux * half, ay = cy - uy * half;
    const bx = cx + ux * half, by = cy + uy * half;
    const head = Math.max(3.2, Math.min(6.2, half * 0.6));
    const wx = -uy * head * 0.55, wy = ux * head * 0.55;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + ux * 1.2, by + uy * 1.2);
    ctx.lineTo(bx - ux * head + wx, by - uy * head + wy);
    ctx.lineTo(bx - ux * head - wx, by - uy * head - wy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function addWaveRingsZ(items, proj, ctx, zStart, rx, ry, elapsed, count = 3, travel = 1.15, dir = -1, cx = 0, cy = 0, colorRgb = '13,148,136') {
    for (let k = 0; k < count; k++) {
      const f = ((elapsed * 0.62 + k / count) % 1);
      const z = zStart + dir * f * travel;
      const alpha = (1 - f) * 0.42;
      const grow = 1 + f * 0.14;
      const segs = 32;
      const pMid = proj(cx, cy, z);
      items.push({
        z: pMid.z - 0.12,
        draw: () => {
          ctx.save();
          ctx.strokeStyle = `rgba(${colorRgb},${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.35 - f * 0.45;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const p = proj(cx + Math.cos(a) * rx * grow, cy + Math.sin(a) * ry * grow, z);
            if (i === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.stroke();
          ctx.restore();
        },
      });
    }
  }

  function addWaveRingsY(items, proj, ctx, yStart, r, elapsed, count = 3, travel = 1.05, dir = 1, cx = 0, cz = 0, colorRgb = '13,148,136') {
    for (let k = 0; k < count; k++) {
      const f = ((elapsed * 0.6 + k / count) % 1);
      const y = yStart + dir * f * travel;
      const alpha = (1 - f) * 0.42;
      const grow = 1 + f * 0.15;
      const segs = 32;
      const pMid = proj(cx, y, cz);
      items.push({
        z: pMid.z - 0.15,
        draw: () => {
          ctx.save();
          ctx.strokeStyle = `rgba(${colorRgb},${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.35 - f * 0.45;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const p = proj(cx + Math.cos(a) * r * grow, y, cz + Math.sin(a) * r * grow);
            if (i === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.stroke();
          ctx.restore();
        },
      });
    }
  }

  // Rectangular aperture E-field plane facing -z (at given z, centered at cx, cy)
  function addRectApertureFieldZ(items, proj, ctx, cx, cy, z, w, h, opts) {
    const {
      nx = 12,
      ny = 10,
      ampFn = (u, v) => Math.cos(u * Math.PI * 0.5),
      phaseFn = () => 0,
      wt = 0,
      alphaBase = 0.72,
      arrowCols = 5,
      arrowRows = 3,
      polDir = [0, 1], // [ux, uy]
      zBias = -0.05,
      borderColor = 'rgba(15,118,110,0.68)',
    } = opts || {};

    const dx = w / nx, dy = h / ny;
    for (let ix = 0; ix < nx; ix++) {
      const u = ((ix + 0.5) / nx) * 2 - 1;
      const x0 = cx - w * 0.5 + ix * dx, x1 = x0 + dx;
      for (let iy = 0; iy < ny; iy++) {
        const v = ((iy + 0.5) / ny) * 2 - 1;
        const y0 = cy - h * 0.5 + iy * dy, y1 = y0 + dy;
        const a = Math.max(0, Math.min(1, ampFn(u, v)));
        const ph = phaseFn(u, v);
        const pulse = Math.abs(Math.cos(wt - ph));
        const val = a * (0.42 + 0.58 * pulse);
        const col = apertureColor(val, alphaBase * (0.28 + 0.72 * a));
        addQuad(
          items, proj, ctx,
          [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]],
          col, col, 0.35, zBias
        );
      }
    }
    // Crisp dashed aperture border
    const frame = [
      [cx - w * 0.5, cy - h * 0.5, z],
      [cx + w * 0.5, cy - h * 0.5, z],
      [cx + w * 0.5, cy + h * 0.5, z],
      [cx - w * 0.5, cy + h * 0.5, z],
    ];
    for (let i = 0; i < 4; i++) {
      const a = frame[i], b = frame[(i + 1) % 4];
      const m = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, z);
      items.push({
        z: m.z + zBias - 0.08,
        draw: () => {
          const p0 = proj(a[0], a[1], a[2]), p1 = proj(b[0], b[1], b[2]);
          ctx.save();
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
          ctx.restore();
        },
      });
    }
    // Pulsing polarization E-field arrows
    if (arrowCols > 0 && arrowRows > 0) {
      for (let ic = 0; ic < arrowCols; ic++) {
        const u = arrowCols === 1 ? 0 : (ic / (arrowCols - 1)) * 1.44 - 0.72;
        const ax = cx + u * w * 0.5;
        for (let ir = 0; ir < arrowRows; ir++) {
          const v = arrowRows === 1 ? 0 : (ir / (arrowRows - 1)) * 1.32 - 0.66;
          const ay = cy + v * h * 0.5;
          const a = Math.max(0, ampFn(u, v));
          if (a < 0.16) continue;
          const ph = phaseFn(u, v);
          const signed = Math.cos(wt - ph);
          const sgn = signed >= 0 ? 1 : -1;
          const len = Math.min(w, h) * 0.16 * (0.45 + 0.55 * a) * (0.35 + 0.65 * Math.abs(signed));
          const mid = proj(ax, ay, z - 0.03);
          items.push({
            z: mid.z + zBias - 0.25,
            draw: () => {
              const p0 = proj(ax - polDir[0] * len * sgn, ay - polDir[1] * len * sgn, z - 0.03);
              const p1 = proj(ax + polDir[0] * len * sgn, ay + polDir[1] * len * sgn, z - 0.03);
              drawEArrow(ctx, p0, p1, 1, 'rgba(15,23,42,0.82)', 1.4);
            },
          });
        }
      }
    }
  }

  // Circular / annular aperture E-field disc (normal along -z by default, or +y when plane='xz')
  function addCircApertureField(items, proj, ctx, opts) {
    const {
      cx = 0, cy = 0, cz = 0,
      plane = 'xy',        // 'xy' (faces -z) or 'xz' (faces +y)
      R = 1.0,
      innerR = 0,          // blockage hole radius (e.g. prime-focus / Cassegrain / SBA)
      nr = 8,
      nt = 24,
      ampFn = (rn) => Math.max(0.08, 1 - 0.62 * rn * rn),
      phaseFn = () => 0,
      wt = 0,
      alphaBase = 0.72,
      zBias = -0.05,
      cpMode = false,      // rotating circular-polarization arrows
      arrowRing = true,
      arrowStep = 0.42,
      polAngle = Math.PI * 0.5, // linear vertical in local plane
      borderColor = 'rgba(15,118,110,0.68)',
    } = opts || {};

    const toW = (u, v) => (plane === 'xy' ? [cx + u, cy + v, cz] : [cx + u, cy, cz + v]);
    const dr = (R - innerR) / nr;
    const dt = (Math.PI * 2) / nt;

    for (let ir = 0; ir < nr; ir++) {
      const r0 = innerR + ir * dr;
      const r1 = r0 + dr;
      const rm = (r0 + r1) * 0.5;
      const rn = rm / R;
      for (let it = 0; it < nt; it++) {
        const t0 = it * dt, t1 = t0 + dt;
        const tm = (t0 + t1) * 0.5;
        const a = Math.max(0, Math.min(1, ampFn(rn, tm)));
        const ph = phaseFn(rn, tm);
        const pulse = Math.abs(Math.cos(wt - ph));
        const val = a * (0.44 + 0.56 * pulse);
        const col = apertureColor(val, alphaBase * (0.24 + 0.76 * a));
        const pts = [
          toW(Math.cos(t0) * r0, Math.sin(t0) * r0),
          toW(Math.cos(t0) * r1, Math.sin(t0) * r1),
          toW(Math.cos(t1) * r1, Math.sin(t1) * r1),
          toW(Math.cos(t1) * r0, Math.sin(t1) * r0),
        ];
        addQuad(items, proj, ctx, pts, col, col, 0.3, zBias);
      }
    }

    // Outer aperture rim ring
    const pRim = proj(cx, cy, cz);
    items.push({
      z: pRim.z + zBias - 0.1,
      draw: () => {
        ctx.save();
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          const pt = toW(Math.cos(a) * R, Math.sin(a) * R);
          const p = proj(pt[0], pt[1], pt[2]);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
        if (innerR > 0.02) {
          ctx.strokeStyle = 'rgba(30,41,59,0.55)';
          ctx.fillStyle = 'rgba(30,41,59,0.14)';
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          for (let i = 0; i <= 32; i++) {
            const a = (i / 32) * Math.PI * 2;
            const pt = toW(Math.cos(a) * innerR, Math.sin(a) * innerR);
            const p = proj(pt[0], pt[1], pt[2]);
            if (i === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      },
    });

    // Polarization E-field vectors across the aperture
    if (arrowRing) {
      const samplePts = [];
      if (innerR < 0.08) samplePts.push([0, 0]);
      const rMid = innerR > 0.08 ? innerR + (R - innerR) * 0.52 : R * 0.54;
      const nAng = innerR > 0.08 ? 6 : 6;
      for (let i = 0; i < nAng; i++) {
        const a = (i / nAng) * Math.PI * 2 + Math.PI / 6;
        samplePts.push([Math.cos(a) * rMid, Math.sin(a) * rMid]);
      }
      for (const [u, v] of samplePts) {
        const rn = Math.hypot(u, v) / R;
        const th = Math.atan2(v, u);
        const amp = Math.max(0.25, ampFn(rn, th));
        const ph = phaseFn(rn, th);
        let dx, dy, mag;
        if (cpMode) {
          const ang = wt - ph + th;
          dx = Math.cos(ang);
          dy = Math.sin(ang);
          mag = 0.85 * amp;
        } else {
          const s = Math.cos(wt - ph);
          const sgn = s >= 0 ? 1 : -1;
          dx = Math.cos(polAngle) * sgn;
          dy = Math.sin(polAngle) * sgn;
          mag = (0.36 + 0.64 * Math.abs(s)) * amp;
        }
        const half = R * arrowStep * 0.34 * mag;
        const p0w = toW(u - dx * half, v - dy * half);
        const p1w = toW(u + dx * half, v + dy * half);
        const off = plane === 'xy' ? [0, 0, -0.03] : [0, 0.03, 0];
        const pm = proj((p0w[0] + p1w[0]) * 0.5 + off[0], (p0w[1] + p1w[1]) * 0.5 + off[1], (p0w[2] + p1w[2]) * 0.5 + off[2]);
        items.push({
          z: pm.z + zBias - 0.25,
          draw: () => {
            drawEArrow(
              ctx,
              proj(p0w[0] + off[0], p0w[1] + off[1], p0w[2] + off[2]),
              proj(p1w[0] + off[0], p1w[1] + off[1], p1w[2] + off[2]),
              1, 'rgba(15,23,42,0.82)', 1.4
            );
          },
        });
      }
    }
  }

  // Rectangular waveguide flare (pyramidal / sectoral / OEWG) with throat at +zBack and mouth at -zFront
  function addRectHornBody(items, proj, ctx, zBack, zThroat, zFront, w0, h0, w1, h1, baseRgb = ALU) {
    const isBrass = baseRgb === BRASS_RAW;
    const stroke = isBrass ? 'rgba(116,78,22,0.44)' : 'rgba(51,65,85,0.34)';
    const throatRgb = isBrass ? BRASS_DARK : ALU_DARK;
    const lipRgb = isBrass ? [232, 194, 102] : ALU_LIGHT;
    const cx = 0, cy = 0;
    const wlen = zBack - zThroat;
    if (wlen > 0.02) {
      addBox(items, proj, ctx, cx, cy, (zBack + zThroat) * 0.5, w0, h0, wlen, throatRgb, stroke, 0.06);
      // Bolted mounting flange collar at back
      addBox(items, proj, ctx, cx, cy, zBack, w0 * 1.52, h0 * 1.72, 0.09, BRASS_RAW, 'rgba(120,80,20,0.48)', 0.1);
      for (const sx of [-0.56, 0.56]) {
        for (const sy of [-0.62, 0.62]) {
          const bp = proj(w0 * sx, h0 * sy, zBack - 0.05);
          items.push({ z: bp.z + 0.04, draw: () => drawSphere(ctx, bp, 0.024 * bp.s, DARK_METAL) });
        }
      }
    }
    const t = [
      [-w0 * 0.5, -h0 * 0.5, zThroat],
      [w0 * 0.5, -h0 * 0.5, zThroat],
      [w0 * 0.5, h0 * 0.5, zThroat],
      [-w0 * 0.5, h0 * 0.5, zThroat],
    ];
    const m = [
      [-w1 * 0.5, -h1 * 0.5, zFront],
      [w1 * 0.5, -h1 * 0.5, zFront],
      [w1 * 0.5, h1 * 0.5, zFront],
      [-w1 * 0.5, h1 * 0.5, zFront],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      addShadedQuad(items, proj, ctx, [t[i], t[j], m[j], m[i]], baseRgb, stroke, 0.8, 0.04, 0.54, 1.16);
    }
    const lip = 0.042;
    const fOut = [
      [-w1 * 0.5 - lip, -h1 * 0.5 - lip, zFront],
      [w1 * 0.5 + lip, -h1 * 0.5 - lip, zFront],
      [w1 * 0.5 + lip, h1 * 0.5 + lip, zFront],
      [-w1 * 0.5 - lip, h1 * 0.5 + lip, zFront],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      addShadedQuad(items, proj, ctx, [m[i], m[j], fOut[j], fOut[i]], lipRgb, stroke, 0.65, -0.01);
    }
  }

  // Smooth parabolic / spherical reflector dish facing -z (vertex at zVertex, opening toward -z)
  function addDishShell(items, proj, ctx, opts) {
    const {
      cx = 0, cy = 0, zVertex = 0.65,
      R = 1.25,
      depth = 0.56,
      nr = 7, nt = 28,
      baseRgb = ALU,
      backRgb = ALU_DARK,
      meshOnly = false,
      ribCount = 0,
      rimColor = 'rgba(71,85,105,0.65)',
      yOffset = 0, // non-zero for offset parabolic cut
      plane = 'xy',
    } = opts || {};

    const toPt = (r, th, dz) => {
      if (plane === 'xz') return [cx + Math.cos(th) * r, zVertex + dz, cy + Math.sin(th) * r];
      return [cx + Math.cos(th) * r, cy + Math.sin(th) * r + yOffset * (r / R), zVertex + dz];
    };

    if (!meshOnly) {
      for (let ir = 0; ir < nr; ir++) {
        const f0 = ir / nr, f1 = (ir + 1) / nr;
        const r0 = f0 * R, r1 = f1 * R;
        const d0 = (plane === 'xz' ? 1 : -1) * f0 * f0 * depth;
        const d1 = (plane === 'xz' ? 1 : -1) * f1 * f1 * depth;
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2;
          const t1 = ((it + 1) / nt) * Math.PI * 2;
          const pts = [toPt(r0, t0, d0), toPt(r1, t0, d1), toPt(r1, t1, d1), toPt(r0, t1, d0)];
          const n = polyNormal(pts);
          const zAvg = pts.reduce((s, p) => s + proj(p[0], p[1], p[2]).z, 0) / 4;
          const pFront = proj(cx, cy, zVertex - depth * 0.15);
          const useRgb = plane === 'xy' && zAvg > pFront.z + 0.08 ? backRgb : baseRgb;
          addQuad(items, proj, ctx, pts, lambertRGB(useRgb, n[0], n[1], n[2], 0.56, 1.14), 'rgba(71,85,105,0.22)', 0.45, 0.12);
        }
      }
    } else {
      // Translucent gold-knitted mesh shell + radial carbon ribs
      for (let ir = 0; ir < nr; ir++) {
        const f0 = ir / nr, f1 = (ir + 1) / nr;
        const r0 = f0 * R, r1 = f1 * R;
        const d0 = -f0 * f0 * depth, d1 = -f1 * f1 * depth;
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
          const pts = [toPt(r0, t0, d0), toPt(r1, t0, d1), toPt(r1, t1, d1), toPt(r0, t1, d0)];
          addQuad(items, proj, ctx, pts, 'rgba(217,178,86,0.26)', 'rgba(161,120,40,0.42)', 0.5, 0.12);
        }
      }
    }

    if (ribCount > 0) {
      for (let k = 0; k < ribCount; k++) {
        const th = (k / ribCount) * Math.PI * 2;
        for (let ir = 0; ir < nr; ir++) {
          const f0 = ir / nr, f1 = (ir + 1) / nr;
          const a = toPt(f0 * R, th, -f0 * f0 * depth);
          const b = toPt(f1 * R, th, -f1 * f1 * depth);
          addLine(items, proj, ctx, a, b, 'rgb(55,65,81)', 1.7, 0.08);
        }
      }
    }

    // Crisp rim ring
    const dRim = (plane === 'xz' ? 1 : -1) * depth;
    const segs = 48;
    for (let i = 0; i < segs; i++) {
      const a = toPt(R, (i / segs) * Math.PI * 2, dRim);
      const b = toPt(R, ((i + 1) / segs) * Math.PI * 2, dRim);
      addLine(items, proj, ctx, a, b, rimColor, 1.8, 0.04);
    }
  }

  // Conical horn shell with optional corrugations (facing -z)
  function addConicalHorn(items, proj, ctx, zBack, zThroat, zFront, r0, r1, rings = 8, corrugated = false, baseRgb = ALU) {
    const nt = 26;
    const isBrass = baseRgb === BRASS_RAW;
    const valleyRgb = isBrass ? BRASS_DARK : ALU_DARK;
    const stroke = isBrass ? 'rgba(116,78,22,0.28)' : 'rgba(51,65,85,0.22)';
    for (let it = 0; it < nt; it++) {
      const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
      const pts = [
        [Math.cos(t0) * r0, Math.sin(t0) * r0, zBack],
        [Math.cos(t1) * r0, Math.sin(t1) * r0, zBack],
        [Math.cos(t1) * r0, Math.sin(t1) * r0, zThroat],
        [Math.cos(t0) * r0, Math.sin(t0) * r0, zThroat],
      ];
      addShadedQuad(items, proj, ctx, pts, valleyRgb, stroke, 0.45, 0.08);
    }
    for (let ir = 0; ir < rings; ir++) {
      const f0 = ir / rings, f1 = (ir + 1) / rings;
      const za = zThroat + (zFront - zThroat) * f0;
      const zb = zThroat + (zFront - zThroat) * f1;
      const corr = corrugated ? (ir % 2 === 0 ? 0.068 : -0.022) : 0;
      const ra = r0 + (r1 - r0) * f0 + corr;
      const rb = r0 + (r1 - r0) * f1 + (corrugated ? (ir % 2 === 0 ? -0.022 : 0.068) : 0);
      for (let it = 0; it < nt; it++) {
        const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
        const pts = [
          [Math.cos(t0) * ra, Math.sin(t0) * ra, za],
          [Math.cos(t1) * ra, Math.sin(t1) * ra, za],
          [Math.cos(t1) * rb, Math.sin(t1) * rb, zb],
          [Math.cos(t0) * rb, Math.sin(t0) * rb, zb],
        ];
        const rgb = corrugated && ir % 2 === 0 ? valleyRgb : baseRgb;
        addShadedQuad(items, proj, ctx, pts, rgb, stroke, 0.4, 0.05);
      }
    }
    addCircCap(items, proj, ctx, 0, 0, zBack, r0 * 1.48, BRASS_RAW, 'rgba(120,80,20,0.46)', 0.12);
    const lipStroke = isBrass ? 'rgb(166,120,38)' : 'rgb(71,85,105)';
    for (let it = 0; it < nt; it++) {
      const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
      addLine(items, proj, ctx,
        [Math.cos(t0) * r1, Math.sin(t0) * r1, zFront],
        [Math.cos(t1) * r1, Math.sin(t1) * r1, zFront],
        lipStroke, 2.2, 0.01);
    }
  }

  function addCircCap(items, proj, ctx, cx, cy, z, r, baseRgb, stroke, zBias = 0) {
    const nt = 24;
    const pts = [];
    for (let i = 0; i < nt; i++) {
      const a = (i / nt) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
    }
    addShadedQuad(items, proj, ctx, pts, baseRgb, stroke, 0.7, zBias);
  }

  // Flat dielectric/PCB panel helper facing -z (at z0, thickness tz toward +z)
  function addPanelZ(items, proj, ctx, w, h, z0, tz, rgb, stroke = 'rgba(51,65,85,0.34)', zBias = 0.25) {
    addBox(items, proj, ctx, 0, 0, z0 + tz * 0.5, w, h, tz, rgb, stroke, zBias);
  }

  const APERTURE_SCENES = {
    // ════════════════════════════════════════════════════════════════════════
    // 04 喇叭与波导口径天线 (11 new scenes; 108 already in extended-antennas-3d.js)
    // ════════════════════════════════════════════════════════════════════════

    // NO.031 矩形波导角锥喇叭 (Machined BRASS Pyramidal Horn matching studio cover!)
    '031': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.42,
      dist: 5.5,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.05, 0, 1.35, 0.68, 0.06);
        addRectHornBody(items, proj, ctx, 1.25, 0.62, -0.78, 0.48, 0.26, 1.72, 1.26, BRASS_RAW);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.80, 1.66, 1.20, {
          nx: 13, ny: 9,
          ampFn: (u) => Math.max(0.05, Math.cos(u * Math.PI * 0.5)),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.78, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.92, 0.76, 0.54, elapsed, 3, 1.05, -1);
      },
    },

    // NO.032 波纹圆锥喇叭 (Machined BRASS Corrugated Conical Horn matching cover!)
    '032': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.42,
      dist: 5.5,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.1, 0, 1.25, 0.65, 0.06);
        addConicalHorn(items, proj, ctx, 1.28, 0.64, -0.76, 0.26, 0.94, 16, true, BRASS_RAW);
        addCircApertureField(items, proj, ctx, {
          cz: -0.79, R: 0.90, nr: 8, nt: 26,
          ampFn: (rn) => Math.max(0.06, Math.cos(rn * Math.PI * 0.46)),
          wt, alphaBase: 0.80, polAngle: Math.PI * 0.5, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.90, 0.72, 0.72, elapsed, 3, 1.05, -1);
      },
    },

    // NO.033 多模波特双模喇叭 (Machined BRASS Potter Dual-Mode Feed Horn!)
    '033': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.42,
      dist: 5.6,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.05, 0, 1.25, 0.62, 0.06);
        addConicalHorn(items, proj, ctx, 1.32, 0.58, -0.78, 0.24, 0.92, 9, false, BRASS_RAW);
        addConicalHorn(items, proj, ctx, 0.92, 0.66, 0.54, 0.30, 0.32, 2, false, BRASS_DARK);
        addCircApertureField(items, proj, ctx, {
          cz: -0.81, R: 0.88, nr: 8, nt: 26,
          ampFn: (rn) => Math.max(0.04, Math.pow(Math.cos(rn * Math.PI * 0.48), 1.35)),
          wt, alphaBase: 0.82, polAngle: Math.PI * 0.5, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.92, 0.68, 0.68, elapsed, 3, 1.08, -1);
      },
    },

    // NO.034 H面扇形喇叭 (Machined BRASS H-Plane Sectoral Horn with balanced cover mouth ratio!)
    '034': {
      fieldMode: 'aperture',
      yaw0: 0.52,
      pitch0: -0.26,
      spinRate: 0.42,
      dist: 5.8,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.85, 0, 1.65, 0.68, 0.06);
        addRectHornBody(items, proj, ctx, 1.24, 0.66, -0.74, 0.46, 0.34, 2.18, 0.62, BRASS_RAW);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.77, 2.12, 0.56, {
          nx: 16, ny: 4,
          ampFn: (u) => Math.max(0.05, Math.cos(u * Math.PI * 0.5)),
          phaseFn: (u) => u * u * 0.9,
          wt, arrowCols: 7, arrowRows: 1, polDir: [0, 1], alphaBase: 0.84, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.90, 0.82, 0.42, elapsed, 3, 1.15, -1);
      },
    },

    // NO.035 偏置喇叭反射天线 (Angular Silver Rectangular Hog-Horn matching studio cover!)
    '035': {
      fieldMode: 'aperture',
      yaw0: 0.72,
      pitch0: -0.18,
      spinRate: 0.38,
      dist: 6.1,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.24, 0, 1.32, 0.78, 0.06);
        const st = 'rgba(51,65,85,0.34)';
        const nt = 20;
        for (let ir = 0; ir < 5; ir++) {
          const f0 = ir / 5, f1 = (ir + 1) / 5;
          const y0 = -1.16 + 0.84 * f0, y1 = -1.16 + 0.84 * f1;
          const r0 = 0.14 + 0.34 * f0, r1 = 0.14 + 0.34 * f1;
          for (let it = 0; it < nt; it++) {
            const a0 = (it / nt) * Math.PI * 2, a1 = ((it + 1) / nt) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [Math.cos(a0) * r0, y0, 0.34 + Math.sin(a0) * r0],
              [Math.cos(a1) * r0, y0, 0.34 + Math.sin(a1) * r0],
              [Math.cos(a1) * r1, y1, 0.34 + Math.sin(a1) * r1],
              [Math.cos(a0) * r1, y1, 0.34 + Math.sin(a0) * r1],
            ], ALU, 'rgba(51,65,85,0.22)', 0.42, 0.09);
          }
        }
        // Horizontal XZ brass waveguide flange at bottom of vertical feed cone
        addBox(items, proj, ctx, 0, -1.16, 0.34, 0.44, 0.07, 0.44, BRASS_RAW, 'rgba(120,80,20,0.50)', 0.10);
        // Angular flat-sided silver-aluminum rectangular hog-horn body
        const hw = 0.68, yBot = -0.32, yTop = 0.98, zFront = -0.52, zBackBot = 0.68, zBackTop = 1.02;
        for (const sx of [-hw, hw]) {
          addShadedQuad(items, proj, ctx, [
            [sx, yBot, zFront], [sx, yBot, zBackBot], [sx, yTop, zBackTop], [sx, yTop, zFront],
          ], ALU, st, 0.85, 0.08, 0.56, 1.15);
        }
        for (let i = 0; i < 6; i++) {
          const f0 = i / 6, f1 = (i + 1) / 6;
          const y0 = yBot + (yTop - yBot) * f0, y1 = yBot + (yTop - yBot) * f1;
          const z0 = zBackBot + (zBackTop - zBackBot) * f0 + Math.sin(f0 * Math.PI) * 0.12;
          const z1 = zBackBot + (zBackTop - zBackBot) * f1 + Math.sin(f1 * Math.PI) * 0.12;
          addShadedQuad(items, proj, ctx, [
            [-hw, y0, z0], [hw, y0, z0], [hw, y1, z1], [-hw, y1, z1],
          ], ALU_LIGHT, st, 0.6, 0.12, 0.58, 1.14);
        }
        addShadedQuad(items, proj, ctx, [[-hw, yTop, zFront], [hw, yTop, zFront], [hw, yTop, zBackTop], [-hw, yTop, zBackTop]], ALU_LIGHT, st, 0.8, 0.06);
        addShadedQuad(items, proj, ctx, [[-hw, yBot, zFront], [hw, yBot, zFront], [hw, yBot, zBackBot], [-hw, yBot, zBackBot]], ALU_DARK, st, 0.8, 0.10);

        addRectApertureFieldZ(items, proj, ctx, 0, (yBot + yTop) * 0.5, zFront - 0.02, hw * 1.92, (yTop - yBot) * 0.94, {
          nx: 11, ny: 11,
          ampFn: (u, v) => Math.max(0.06, Math.cos(u * Math.PI * 0.46) * Math.cos(v * Math.PI * 0.46)),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.80, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, zFront - 0.18, 0.64, 0.62, elapsed, 3, 1.05, -1, 0, (yBot + yTop) * 0.5);
      },
    },

    // NO.036 矩形波导宽壁交错纵缝线阵 — machined BRASS rectangular waveguide + staggered slot apertures!
    '036': {
      fieldMode: 'aperture',
      yaw0: 0.45,
      pitch0: -0.34,
      spinRate: 0.36,
      dist: 5.9,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.78, 0, 1.95, 0.52, 0.06);
        addPanelZ(items, proj, ctx, 3.10, 0.54, 0.0, 0.34, BRASS_RAW, 'rgba(116,78,22,0.46)', 0.32);
        addBox(items, proj, ctx, -1.58, 0, 0.17, 0.09, 0.72, 0.52, BRASS_RAW, 'rgba(116,78,22,0.52)', 0.25);
        addBox(items, proj, ctx, 1.58, 0, 0.17, 0.09, 0.72, 0.52, BRASS_RAW, 'rgba(116,78,22,0.52)', 0.25);
        const nSlots = 8;
        for (let i = 0; i < nSlots; i++) {
          const sx = -1.22 + i * 0.35;
          const sy = (i % 2 === 0 ? 1 : -1) * 0.105;
          const taper = 0.68 + 0.32 * Math.sin(((i + 0.5) / nSlots) * Math.PI);
          const pulse = Math.abs(Math.cos(wt));
          addQuad(items, proj, ctx,
            [[sx - 0.105, sy - 0.042, -0.02], [sx + 0.105, sy - 0.042, -0.02], [sx + 0.105, sy + 0.042, -0.02], [sx - 0.105, sy + 0.042, -0.02]],
            apertureColor(taper * (0.45 + 0.55 * pulse), 0.92), 'rgba(30,41,59,0.75)', 0.95, -0.15);
          const mid = proj(sx, sy, -0.06);
          const sgn = Math.cos(wt) >= 0 ? 1 : -1;
          const hA = 0.11 * taper * (0.42 + 0.58 * pulse);
          items.push({
            z: mid.z - 0.45,
            draw: () => drawEArrow(ctx, proj(sx, sy - hA * sgn, -0.06), proj(sx, sy + hA * sgn, -0.06), 1, 'rgba(15,23,42,0.82)', 1.3),
          });
        }
        addWaveRingsZ(items, proj, ctx, -0.22, 1.32, 0.36, elapsed, 3, 0.95, -1);
      },
    },

    // NO.037 径向线圆极化缝隙阵 (RLSA) — flat disc with spiral CP aperture field
    '037': {
      fieldMode: 'aperture',
      yaw0: 0.35,
      pitch0: -0.66,
      spinRate: 0.38,
      dist: 5.5,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.45, 0, 1.48, 1.48, 0.05);
        // Clean flat metallic radial waveguide cavity disc in xz plane
        addDishShell(items, proj, ctx, { cx: 0, cy: 0, zVertex: -0.10, R: 1.42, depth: 0.0, nr: 1, nt: 32, baseRgb: ALU, backRgb: ALU_DARK, plane: 'xz' });
        // Rim cylinder skirt
        for (let i = 0; i < 32; i++) {
          const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * 1.42, -0.10, Math.sin(a0) * 1.42],
            [Math.cos(a1) * 1.42, -0.10, Math.sin(a1) * 1.42],
            [Math.cos(a1) * 1.42, 0.04, Math.sin(a1) * 1.42],
            [Math.cos(a0) * 1.42, 0.04, Math.sin(a0) * 1.42],
          ], ALU_DARK, 'rgba(51,65,85,0.22)', 0.45, 0.14);
        }
        // Translucent CP aperture field hovering cleanly above disc
        addCircApertureField(items, proj, ctx, {
          plane: 'xz', cy: 0.12, R: 1.38, nr: 6, nt: 28,
          ampFn: (rn) => 0.38 + 0.58 * Math.pow(Math.max(0, 1 - rn * rn * 0.72), 0.9),
          phaseFn: (rn) => rn * 1.6,
          wt, cpMode: true, alphaBase: 0.70, zBias: -0.12, arrowStep: 0.38,
        });
        // Concentric spiral orthogonal slot pairs on metallic disc surface
        for (let s = 0; s < 32; s++) {
          const th = s * 0.56;
          const r = 0.24 + (s / 32) * 1.06;
          const x = Math.cos(th) * r, z = Math.sin(th) * r;
          const dx = Math.cos(th + 0.78) * 0.09, dz = Math.sin(th + 0.78) * 0.09;
          const nx = -dz * 0.7, nz = dx * 0.7;
          addLine(items, proj, ctx, [x - dx, 0.055, z - dz], [x + dx, 0.055, z + dz], 'rgba(30,41,59,0.72)', 1.5, -0.05);
          addLine(items, proj, ctx, [x - nx, 0.055, z - nz], [x + nx, 0.055, z + nz], 'rgba(30,41,59,0.72)', 1.5, -0.05);
        }
        // Center coaxial feed hub
        const hub = proj(0, 0.08, 0);
        items.push({ z: hub.z - 0.1, draw: () => drawSphere(ctx, hub, 0.08 * hub.s, BRASS) });
        addWaveRingsY(items, proj, ctx, 0.28, 1.12, elapsed, 3, 1.02, 1);
      },
    },

    // NO.038 介质棒端射波导天线 (Polyrod) — BRASS square-flanged launcher + sleeker frosted white PTFE tapered rod!
    '038': {
      fieldMode: 'aperture',
      yaw0: 0.62,
      pitch0: -0.18,
      spinRate: 0.42,
      dist: 5.7,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.78, 0, 1.35, 0.62, 0.06);
        addBox(items, proj, ctx, 0, 0, 1.12, 0.44, 0.34, 0.72, BRASS_RAW, 'rgba(116,78,22,0.48)', 0.08);
        addBox(items, proj, ctx, 0, 0, 1.48, 0.66, 0.56, 0.09, BRASS_RAW, 'rgba(116,78,22,0.52)', 0.10);
        const segs = 10, nt = 20;
        for (let i = 0; i < segs; i++) {
          const f0 = i / segs, f1 = (i + 1) / segs;
          const z0 = 0.76 - f0 * 1.96, z1 = 0.76 - f1 * 1.96;
          const r0 = 0.21 * (1 - 0.74 * f0), r1 = 0.21 * (1 - 0.74 * f1);
          for (let it = 0; it < nt; it++) {
            const a0 = (it / nt) * Math.PI * 2, a1 = ((it + 1) / nt) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [Math.cos(a0) * r0, Math.sin(a0) * r0, z0],
              [Math.cos(a1) * r0, Math.sin(a1) * r0, z0],
              [Math.cos(a1) * r1, Math.sin(a1) * r1, z1],
              [Math.cos(a0) * r1, Math.sin(a0) * r1, z1],
            ], PTFE, 'rgba(148,163,184,0.24)', 0.42, 0.06, 0.80, 1.06);
          }
        }
        for (let k = 0; k < 4; k++) {
          const f = ((elapsed * 0.65 + k / 4) % 1);
          const z = 0.68 - f * 1.88;
          const rRing = 0.40 + f * 0.22;
          const amp = Math.sin(f * Math.PI * 0.85 + 0.15);
          const pMid = proj(0, 0, z);
          items.push({
            z: pMid.z - 0.08,
            draw: () => {
              ctx.save();
              ctx.strokeStyle = apertureColor(0.3 + 0.7 * amp, 0.62 * (1 - f * 0.35));
              ctx.lineWidth = 2.1;
              ctx.beginPath();
              for (let j = 0; j <= 32; j++) {
                const a = (j / 32) * Math.PI * 2;
                const p = proj(Math.cos(a) * rRing, Math.sin(a) * rRing, z);
                if (j === 0) ctx.moveTo(p.sx, p.sy);
                else ctx.lineTo(p.sx, p.sy);
              }
              ctx.stroke();
              ctx.restore();
            },
          });
        }
        addCircApertureField(items, proj, ctx, {
          cz: -1.20, R: 0.76, nr: 6, nt: 24,
          ampFn: (rn) => Math.max(0.05, Math.exp(-rn * rn * 2.2)),
          wt, alphaBase: 0.62, polAngle: Math.PI * 0.5, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -1.30, 0.64, 0.64, elapsed, 2, 0.82, -1);
      },
    },

    // NO.039 基片集成波导 (SIW) 缝隙阵 — bright GOLD-PLATED top metal on dark PCB + left gold SMA end-launch connector!
    '039': {
      fieldMode: 'aperture',
      yaw0: 0.46,
      pitch0: -0.44,
      spinRate: 0.38,
      dist: 5.5,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.58, 0, 1.82, 0.62, 0.05);
        addBox(items, proj, ctx, 0, -0.02, 0, 2.86, 0.08, 0.86, PCB_DARK, 'rgba(15,23,42,0.45)', 0.55);
        addQuad(items, proj, ctx, [[-1.40, 0.024, -0.40], [1.40, 0.024, -0.40], [1.40, 0.024, 0.40], [-1.40, 0.024, 0.40]], lambertRGB(BRASS_RAW, 0, 1, 0, 0.86, 1.12), 'rgba(120,82,20,0.52)', 0.8, 0.32);
        addBox(items, proj, ctx, -1.56, 0.02, 0, 0.28, 0.16, 0.18, BRASS_RAW, 'rgba(116,78,22,0.55)', 0.24);
        for (let i = 0; i < 18; i++) {
          const x = -1.32 + i * (2.64 / 17);
          for (const z of [-0.30, 0.30]) {
            const p = proj(x, 0.036, z);
            items.push({ z: p.z - 0.05, draw: () => drawSphere(ctx, p, 0.028 * p.s, DARK_METAL) });
          }
        }
        for (let i = 0; i < 8; i++) {
          const sx = -1.06 + i * 0.30;
          const sz = (i % 2 === 0 ? 1 : -1) * 0.085;
          const taper = 0.68 + 0.32 * Math.sin(((i + 0.5) / 8) * Math.PI);
          const pulse = Math.abs(Math.cos(wt));
          addQuad(items, proj, ctx,
            [[sx - 0.105, 0.048, sz - 0.046], [sx + 0.105, 0.048, sz - 0.046], [sx + 0.105, 0.048, sz + 0.046], [sx - 0.105, 0.048, sz + 0.046]],
            apertureColor(taper * (0.48 + 0.52 * pulse), 0.96), 'rgba(15,23,42,0.85)', 0.95, -0.22);
          const sgn = Math.cos(wt) >= 0 ? 1 : -1;
          const pM = proj(sx, 0.11, sz);
          const zLen = 0.16 * taper * (0.44 + 0.56 * pulse);
          items.push({
            z: pM.z - 0.52,
            draw: () => drawEArrow(ctx, proj(sx, 0.14, sz - zLen * sgn), proj(sx, 0.14, sz + zLen * sgn), 1, 'rgba(15,23,42,0.86)', 1.35),
          });
        }
        addWaveRingsY(items, proj, ctx, 0.25, 0.95, elapsed, 3, 0.95, 1);
      },
    },

    // NO.040 背腔微带/波导共形缝隙天线 — thick machined silver aluminum rectangular cavity block lying flat in xz w/ perimeter bolts & side SMA!
    '040': {
      fieldMode: 'aperture',
      yaw0: 0.52,
      pitch0: -0.44,
      spinRate: 0.40,
      dist: 5.4,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.52, 0, 1.38, 1.05, 0.06);
        addBox(items, proj, ctx, 0, -0.10, 0, 2.08, 0.46, 1.38, ALU_LIGHT, 'rgba(71,85,105,0.44)', 0.34);
        for (const [bx, bz] of [[-0.86, -0.52], [0, -0.52], [0.86, -0.52], [-0.86, 0.52], [0, 0.52], [0.86, 0.52], [-0.86, 0], [0.86, 0]]) {
          const sp = proj(bx, 0.14, bz);
          items.push({ z: sp.z + 0.08, draw: () => drawSphere(ctx, sp, 0.036 * sp.s, ALU_DARK) });
        }
        addBox(items, proj, ctx, 0.46, -0.10, 0.80, 0.16, 0.16, 0.24, BRASS_RAW, 'rgba(116,78,22,0.52)', 0.20);
        const nx = 10;
        const pulse = Math.abs(Math.cos(wt));
        const sgn = Math.cos(wt) >= 0 ? 1 : -1;
        for (let ix = 0; ix < nx; ix++) {
          const u0 = (ix / nx) * 2 - 1, u1 = ((ix + 1) / nx) * 2 - 1;
          const x0 = u0 * 0.62, x1 = u1 * 0.62;
          const amp = Math.max(0.10, Math.cos(((u0 + u1) * 0.5) * Math.PI * 0.48));
          addQuad(items, proj, ctx,
            [[x0, 0.142, -0.15], [x1, 0.142, -0.15], [x1, 0.142, 0.15], [x0, 0.142, 0.15]],
            apertureColor(amp * (0.44 + 0.56 * pulse), 0.94), 'rgba(30,41,59,0.55)', 0.75, -0.16);
        }
        for (const xa of [-0.40, -0.20, 0, 0.20, 0.40]) {
          const amp = Math.max(0.25, Math.cos((xa / 0.62) * Math.PI * 0.48));
          const mid = proj(xa, 0.20, 0);
          const dz = 0.14 * amp * (0.45 + 0.55 * pulse);
          items.push({
            z: mid.z - 0.36,
            draw: () => drawEArrow(ctx, proj(xa, 0.20, -dz * sgn), proj(xa, 0.20, dz * sgn), 1, 'rgba(15,23,42,0.85)', 1.35),
          });
        }
        const feed = proj(0, 0.16, 0);
        items.push({ z: feed.z - 0.06, draw: () => drawSphere(ctx, feed, 0.040 * feed.s, BRASS) });
        addWaveRingsY(items, proj, ctx, 0.30, 0.88, elapsed, 3, 1.05, 1);
      },
    },

    // NO.126 开口矩形波导近场测量探头 — machined BRASS waveguide + dark RF absorber collar + black mount post!
    '126': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.42,
      dist: 5.5,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.16, 0.10, 1.22, 0.60, 0.06);
        addBox(items, proj, ctx, 0, -0.64, 0.16, 0.16, 0.82, 0.16, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.24);
        addBox(items, proj, ctx, 0, -1.08, 0.16, 0.72, 0.10, 0.72, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addRectHornBody(items, proj, ctx, 1.18, -0.78, -0.92, 0.82, 0.40, 0.78, 0.37, BRASS_RAW);
        addBox(items, proj, ctx, 0, 0, 0.90, 1.24, 0.82, 0.10, BRASS_RAW, 'rgba(120,80,20,0.48)', 0.14);
        addBox(items, proj, ctx, 0, 0, 0.16, 1.16, 0.78, 0.64, ABSORBER_BLK, 'rgba(15,23,42,0.65)', 0.02);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.95, 0.74, 0.34, {
          nx: 11, ny: 5,
          ampFn: (u) => Math.max(0.06, Math.cos(u * Math.PI * 0.5)),
          wt, arrowCols: 5, arrowRows: 1, polDir: [0, 1], alphaBase: 0.88, zBias: -0.08,
          borderColor: 'rgba(120,53,15,0.78)',
        });
        addWaveRingsZ(items, proj, ctx, -1.10, 0.56, 0.34, elapsed, 3, 0.82, -1);
      },
    },

    // ════════════════════════════════════════════════════════════════════════
    // 05 反射面与透镜高增益天线 (16 scenes)
    // ════════════════════════════════════════════════════════════════════════

    // NO.041 前馈对称旋转抛物面 (Prime-Focus Parabolic Dish) — blocked central shadow!
    '041': {
      fieldMode: 'aperture',
      yaw0: 0.60,
      pitch0: -0.22,
      spinRate: 0.40,
      dist: 5.8,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.28, 0, 1.25, 0.65, 0.05);
        addDishShell(items, proj, ctx, { zVertex: 0.62, R: 1.32, depth: 0.54, baseRgb: ALU, backRgb: ALU_DARK });
        // Tripod feed struts meeting focal horn
        const fPt = [0, 0, -0.62];
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.PI * 0.5;
          addLine(items, proj, ctx, [Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.14], fPt, 'rgb(71,85,105)', 2.1, -0.10);
        }
        // Focal feed horn cap (dark center blockage source)
        addBox(items, proj, ctx, 0, 0, -0.60, 0.28, 0.28, 0.24, DARK_METAL, 'rgba(30,41,59,0.55)', -0.18);
        // Aperture plane with central feed-blockage hole!
        addCircApertureField(items, proj, ctx, {
          cz: -0.02, R: 1.28, innerR: 0.24, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.18, 1 - 0.58 * rn * rn),
          wt, alphaBase: 0.72, polAngle: Math.PI * 0.5, zBias: -0.04,
        });
        addWaveRingsZ(items, proj, ctx, -0.82, 1.06, 1.06, elapsed, 3, 1.0, -1);
      },
    },

    // NO.042 卡塞格伦双反射面天线 — bright white dish + white pedestal base + gold vertex horn + 3 slim struts!
    '042': {
      fieldMode: 'aperture',
      yaw0: 0.62,
      pitch0: -0.20,
      spinRate: 0.38,
      dist: 6.1,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.46, 0.42, 1.32, 0.68, 0.06);
        addBox(items, proj, ctx, 0, -0.82, 0.78, 0.32, 1.08, 0.32, [236, 240, 246], 'rgba(100,116,139,0.34)', 0.34);
        addBox(items, proj, ctx, 0, -1.36, 0.78, 0.96, 0.14, 0.82, [232, 236, 242], 'rgba(100,116,139,0.38)', 0.38);
        addDishShell(items, proj, ctx, { zVertex: 0.66, R: 1.34, depth: 0.52, baseRgb: [242, 246, 250], backRgb: [212, 218, 226] });
        addConicalHorn(items, proj, ctx, 0.72, 0.58, 0.24, 0.11, 0.24, 3, false, BRASS_RAW);
        const subZ = -0.68;
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
          addLine(items, proj, ctx, [Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.18], [Math.cos(a) * 0.24, Math.sin(a) * 0.24, subZ], 'rgb(96,112,130)', 2.1, -0.10);
        }
        addDishShell(items, proj, ctx, { zVertex: subZ + 0.05, R: 0.28, depth: 0.10, nr: 3, nt: 18, baseRgb: ALU_LIGHT, backRgb: TI });
        addCircApertureField(items, proj, ctx, {
          cz: 0.0, R: 1.30, innerR: 0.30, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.22, 1 - 0.52 * rn * rn),
          wt, alphaBase: 0.72, polAngle: Math.PI * 0.5, zBias: -0.04,
        });
        addWaveRingsZ(items, proj, ctx, -0.92, 1.10, 1.10, elapsed, 3, 1.0, -1);
      },
    },

    // NO.043 偏置格里高利双反射面 (Offset Gregorian) — UNBLOCKED aperture!
    '043': {
      fieldMode: 'aperture',
      yaw0: 0.66,
      pitch0: -0.20,
      spinRate: 0.40,
      dist: 6.1,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.30, 0, 1.25, 0.68, 0.05);
        // Main offset upper dish
        addDishShell(items, proj, ctx, { cy: 0.18, zVertex: 0.68, R: 1.18, depth: 0.42, baseRgb: ALU, backRgb: ALU_DARK });
        // Lower boom arm holding concave ellipsoidal subreflector clearly below unblocked aperture
        addLine(items, proj, ctx, [0, -0.82, 0.44], [0, -1.04, -0.58], 'rgb(55,65,81)', 3.2, -0.05);
        addLine(items, proj, ctx, [0, -1.04, -0.58], [0, -0.72, -0.92], 'rgb(55,65,81)', 2.8, -0.05);
        // Offset concave ellipsoidal subreflector (lower front)
        addDishShell(items, proj, ctx, { cy: -0.66, zVertex: -0.94, R: 0.36, depth: -0.14, nr: 4, nt: 20, baseRgb: ALU_LIGHT, backRgb: TI });
        // Feed horn tucked below main aperture (zero blockage!)
        addConicalHorn(items, proj, ctx, 0.06, -0.10, -0.32, 0.10, 0.18, 3, false, COPPER_RAW);
        // Clean, UNBLOCKED circular aperture field directly across main dish
        addCircApertureField(items, proj, ctx, {
          cy: 0.18, cz: 0.16, R: 1.14, innerR: 0, nr: 8, nt: 28,
          ampFn: (rn) => Math.max(0.14, 1 - 0.60 * rn * rn),
          wt, alphaBase: 0.76, polAngle: Math.PI * 0.5, zBias: -0.05,
        });
        addWaveRingsZ(items, proj, ctx, -0.18, 0.98, 0.98, elapsed, 3, 1.05, -1, 0, 0.18);
      },
    },

    // NO.044 偏馈单抛物面卫星接收天线 (Offset-Fed Single Parabolic Dish)
    '044': {
      fieldMode: 'aperture',
      yaw0: 0.64,
      pitch0: -0.20,
      spinRate: 0.40,
      dist: 5.8,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.25, 0, 1.15, 0.62, 0.05);
        addDishShell(items, proj, ctx, { cy: 0.16, zVertex: 0.58, R: 1.18, depth: 0.36, baseRgb: ALU_LIGHT, backRgb: ALU_DARK });
        // Rear mount pedestal stub
        addBox(items, proj, ctx, 0, -0.18, 0.72, 0.24, 0.95, 0.24, ALU_DARK, 'rgba(51,65,85,0.38)', 0.25);
        // Curved lower LNB feed boom staying outside main beam path
        addLine(items, proj, ctx, [0, -0.92, 0.32], [0, -0.68, -0.64], 'rgb(55,65,81)', 3.0, -0.08);
        addLine(items, proj, ctx, [0, -0.68, -0.64], [0, -0.52, -0.78], 'rgb(55,65,81)', 2.4, -0.08);
        // Offset LNB feed horn tilted up toward dish center
        const lnb = proj(0, -0.48, -0.80);
        items.push({ z: lnb.z - 0.12, draw: () => drawSphere(ctx, lnb, 0.11 * lnb.s, DARK_METAL) });
        // Unblocked clean aperture E-field distribution!
        addCircApertureField(items, proj, ctx, {
          cy: 0.16, cz: 0.14, R: 1.14, innerR: 0, nr: 8, nt: 28,
          ampFn: (rn) => Math.max(0.14, 1 - 0.58 * rn * rn),
          wt, alphaBase: 0.76, polAngle: Math.PI * 0.5, zBias: -0.05,
        });
        addWaveRingsZ(items, proj, ctx, -0.12, 0.98, 0.98, elapsed, 3, 1.05, -1, 0, 0.16);
      },
    },

    // NO.045 角反射器天线 — OPEN parallel vertical silver rod grid (NO solid walls!) + vertical folded dipole on black center clamp!
    '045': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.24,
      spinRate: 0.42,
      dist: 5.9,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.08, 0, 1.35, 0.75, 0.05);
        const zv = 0.74, wWing = 1.22, hWing = 1.56;
        const leftEdge = [-wWing * 0.707, 0, zv - wWing * 0.707];
        const rightEdge = [wWing * 0.707, 0, zv - wWing * 0.707];
        addLine(items, proj, ctx, [0, -hWing * 0.5, zv], [0, hWing * 0.5, zv], 'rgb(120,134,150)', 2.8, 0.16);
        for (const side of [-1, 1]) {
          const ex = side * wWing * 0.707, ez = zv - wWing * 0.707;
          for (const cyBar of [-hWing * 0.48, 0, hWing * 0.48]) {
            addLine(items, proj, ctx, [0, cyBar, zv], [ex, cyBar, ez], 'rgb(112,126,142)', 2.4, 0.14);
          }
          for (let i = 1; i <= 9; i++) {
            const f = i / 9;
            const px = side * wWing * 0.707 * f, pz = zv - wWing * 0.707 * f;
            addLine(items, proj, ctx, [px, -hWing * 0.5, pz], [px, hWing * 0.5, pz], 'rgb(156,168,182)', 2.0, 0.13);
          }
        }
        addLine(items, proj, ctx, [0, 0, zv], [0, 0, 0.12], 'rgb(42,48,58)', 3.6, 0.04);
        addBox(items, proj, ctx, 0, 0, 0.14, 0.14, 0.16, 0.14, ABSORBER_BLK, 'rgba(15,23,42,0.65)', -0.02);
        const zf = 0.12, hDip = 0.56, dLoop = 0.09;
        addLine(items, proj, ctx, [0, -hDip, zf], [0, hDip, zf], 'rgb(186,196,208)', 3.0, -0.06);
        addLine(items, proj, ctx, [0, -hDip, zf - dLoop], [0, hDip, zf - dLoop], 'rgb(186,196,208)', 3.0, -0.07);
        addLine(items, proj, ctx, [0, hDip, zf], [0, hDip, zf - dLoop], 'rgb(186,196,208)', 3.0, -0.07);
        addLine(items, proj, ctx, [0, -hDip, zf], [0, -hDip, zf - dLoop], 'rgb(186,196,208)', 3.0, -0.07);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.16, (rightEdge[0] - leftEdge[0]) * 0.96, hWing * 0.92, {
          nx: 12, ny: 9,
          ampFn: (u, v) => Math.max(0.05, Math.cos(u * Math.PI * 0.5) * Math.cos(v * Math.PI * 0.42)),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.70, zBias: -0.09,
        });
        addWaveRingsZ(items, proj, ctx, -0.34, 0.80, 0.62, elapsed, 3, 1.0, -1);
      },
    },

    // NO.046 余割平方赋形波束反射面 — open metallic lattice ribbed mesh orange-peel reflector + upper feed boom & gold horn!
    '046': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.40,
      dist: 6.1,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.08, 0, 1.55, 0.72, 0.05);
        const nx = 14, ny = 8;
        const Wd = 2.52, Ht = 1.28;
        const zf = (u, v) => 0.65 - 0.34 * u * u - 0.22 * v * v + (v > 0 ? -0.14 * v * v * v : 0);
        for (let ix = 0; ix < nx; ix++) {
          const u0 = (ix / nx) * 2 - 1, u1 = ((ix + 1) / nx) * 2 - 1;
          const x0 = u0 * Wd * 0.5, x1 = u1 * Wd * 0.5;
          for (let iy = 0; iy < ny; iy++) {
            const v0 = (iy / ny) * 2 - 1, v1 = ((iy + 1) / ny) * 2 - 1;
            const y0 = v0 * Ht * 0.5, y1 = v1 * Ht * 0.5;
            addQuad(items, proj, ctx, [
              [x0, y0, zf(u0, v0)], [x1, y0, zf(u1, v0)], [x1, y1, zf(u1, v1)], [x0, y1, zf(u0, v1)],
            ], 'rgba(203, 213, 225, 0.34)', 'rgba(71, 85, 105, 0.56)', 0.9, 0.14);
          }
        }
        for (let ix = 0; ix <= nx; ix += 2) {
          const u = (ix / nx) * 2 - 1, x = u * Wd * 0.5;
          for (let iy = 0; iy < ny; iy++) {
            const v0 = (iy / ny) * 2 - 1, v1 = ((iy + 1) / ny) * 2 - 1;
            addLine(items, proj, ctx, [x, v0 * Ht * 0.5, zf(u, v0)], [x, v1 * Ht * 0.5, zf(u, v1)], 'rgb(71,85,105)', 1.5, 0.12);
          }
        }
        addLine(items, proj, ctx, [0, 0.56, 0.28], [0, 0.34, -0.72], 'rgb(55,65,81)', 3.0, -0.06);
        addBox(items, proj, ctx, 0, 0.30, -0.74, 0.22, 0.18, 0.26, BRASS_RAW, 'rgba(116,78,22,0.55)', -0.14);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, 0.04, Wd * 0.94, Ht * 0.92, {
          nx: 14, ny: 8,
          ampFn: (u, v) => Math.max(0.06, Math.cos(u * Math.PI * 0.46) * (0.45 + 0.55 * Math.exp(-Math.pow((v + 0.28) / 0.72, 2)))),
          phaseFn: (u, v) => (v > 0 ? 1.8 * v * v : 0),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.72, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.35, 1.05, 0.58, elapsed, 3, 1.0, -1);
      },
    },

    // NO.047 FAST 五百米口径球面射电望远镜 — sage-green karst rim skirt + silver bowl + moving 300m active aperture!
    '047': {
      fieldMode: 'aperture',
      yaw0: 0.36,
      pitch0: -0.58,
      spinRate: 0.28,
      dist: 6.3,
      render({ ctx, proj, items, elapsed, wt }) {
        const Rbowl = 1.54, Rkarst = 1.88, depth = 0.50;
        const nr = 8, nt = 30;
        const aimAngle = elapsed * 0.35;
        const ax = Math.cos(aimAngle) * 0.28;
        const az = Math.sin(aimAngle) * 0.28;
        const rActive = 0.92;

        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
          const h0 = 0.06 + 0.07 * Math.sin(t0 * 5) + 0.04 * Math.cos(t0 * 3);
          const h1 = 0.06 + 0.07 * Math.sin(t1 * 5) + 0.04 * Math.cos(t1 * 3);
          addShadedQuad(items, proj, ctx, [
            [Math.cos(t0) * Rbowl, 0.0, Math.sin(t0) * Rbowl],
            [Math.cos(t0) * Rkarst, h0, Math.sin(t0) * Rkarst],
            [Math.cos(t1) * Rkarst, h1, Math.sin(t1) * Rkarst],
            [Math.cos(t1) * Rbowl, 0.0, Math.sin(t1) * Rbowl],
          ], KARST_GREEN, 'rgba(72,102,68,0.28)', 0.5, 0.24, 0.68, 1.08);
        }

        for (let ir = 0; ir < nr; ir++) {
          const f0 = ir / nr, f1 = (ir + 1) / nr;
          const r0 = f0 * Rbowl, r1 = f1 * Rbowl;
          const y0 = -depth * (1 - f0 * f0), y1 = -depth * (1 - f1 * f1);
          for (let it = 0; it < nt; it++) {
            const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
            const rm = (r0 + r1) * 0.5, tm = (t0 + t1) * 0.5;
            const mx = Math.cos(tm) * rm, mz = Math.sin(tm) * rm;
            const dAim = Math.hypot(mx - ax, mz - az) / rActive;
            const pts = [
              [Math.cos(t0) * r0, y0, Math.sin(t0) * r0],
              [Math.cos(t0) * r1, y1, Math.sin(t0) * r1],
              [Math.cos(t1) * r1, y1, Math.sin(t1) * r1],
              [Math.cos(t1) * r0, y0, Math.sin(t1) * r0],
            ];
            let fill;
            if (dAim <= 1.0) {
              const amp = Math.max(0.18, 1 - 0.62 * dAim * dAim);
              const pulse = Math.abs(Math.cos(wt));
              fill = apertureColor(amp * (0.44 + 0.56 * pulse), 0.78);
            } else {
              fill = lambertRGB(ALU, -mx * 0.4, 1, -mz * 0.4, 0.72, 1.04);
            }
            addQuad(items, proj, ctx, pts, fill, 'rgba(71,85,105,0.22)', 0.4, 0.16);
          }
        }
        const cabin = [ax * 0.78, 0.86, az * 0.78];
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const bx = Math.cos(a) * (Rbowl + 0.14), bz = Math.sin(a) * (Rbowl + 0.14);
          addLine(items, proj, ctx, [bx, 0.04, bz], [bx, 0.96, bz], 'rgb(71,85,105)', 2.2, 0.02);
          addLine(items, proj, ctx, [bx, 0.94, bz], cabin, 'rgba(100,116,139,0.65)', 1.0, -0.05);
        }
        const cp = proj(cabin[0], cabin[1], cabin[2]);
        items.push({ z: cp.z - 0.25, draw: () => drawSphere(ctx, cp, 0.10 * cp.s, DARK_METAL) });
        addWaveRingsY(items, proj, ctx, 0.06, rActive * 0.85, elapsed, 3, 1.15, 1, ax, az);
      },
    },

    // NO.048 可展开星载碳纤维金属网伞状面 (Deployable Spaceborne Mesh Reflector)
    '048': {
      fieldMode: 'aperture',
      yaw0: 0.62,
      pitch0: -0.22,
      spinRate: 0.40,
      dist: 5.9,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.32, 0, 1.32, 0.62, 0.04);
        // Translucent golden knitted mesh dish with 12 dark carbon-fiber umbrella ribs
        addDishShell(items, proj, ctx, { zVertex: 0.68, R: 1.38, depth: 0.46, nr: 6, nt: 24, meshOnly: true, ribCount: 12, rimColor: 'rgb(55,65,81)' });
        // Center hub + deployment boom to side-mounted feed
        addBox(items, proj, ctx, 0, 0, 0.72, 0.24, 0.24, 0.16, CARBON, 'rgba(30,41,59,0.55)', 0.08);
        addLine(items, proj, ctx, [0, -0.95, 0.42], [0, -0.64, -0.68], 'rgb(55,65,81)', 2.4, -0.06);
        const fd = proj(0, -0.60, -0.70);
        items.push({ z: fd.z - 0.12, draw: () => drawSphere(ctx, fd, 0.09 * fd.s, GOLD_MESH) });
        // Smooth circularly polarized aperture E-field across mesh opening
        addCircApertureField(items, proj, ctx, {
          cz: 0.10, R: 1.32, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.14, 1 - 0.58 * rn * rn),
          wt, cpMode: true, alphaBase: 0.66, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.35, 1.08, 1.08, elapsed, 3, 1.0, -1);
      },
    },

    // NO.049 龙伯渐变折射率球形透镜 — matte-white sphere w/ warm ivory/tan concentric GRIN shells + dark ring base + brass feed!
    '049': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.36,
      dist: 5.6,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.24, 0, 1.15, 0.58, 0.06);
        for (let i = 0; i < 24; i++) {
          const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * 0.56, -1.14, Math.sin(a0) * 0.56],
            [Math.cos(a1) * 0.56, -1.14, Math.sin(a1) * 0.56],
            [Math.cos(a1) * 0.56, -0.84, Math.sin(a1) * 0.56],
            [Math.cos(a0) * 0.56, -0.84, Math.sin(a0) * 0.56],
          ], ABSORBER_BLK, 'rgba(15,23,42,0.35)', 0.45, 0.24);
        }
        const c = proj(0, 0, 0);
        items.push({
          z: c.z + 0.08,
          draw: () => {
            const Rpx = 0.96 * c.s;
            ctx.save();
            const g = ctx.createRadialGradient(c.sx - Rpx * 0.24, c.sy - Rpx * 0.26, Rpx * 0.06, c.sx, c.sy, Rpx);
            g.addColorStop(0.0, 'rgba(214, 178, 128, 0.92)');
            g.addColorStop(0.42, 'rgba(236, 224, 202, 0.86)');
            g.addColorStop(0.76, 'rgba(248, 245, 238, 0.78)');
            g.addColorStop(1.0, 'rgba(226, 224, 218, 0.64)');
            ctx.fillStyle = g;
            ctx.strokeStyle = 'rgba(100, 96, 88, 0.55)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(c.sx, c.sy, Rpx, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            for (const f of [0.80, 0.60, 0.40, 0.22]) {
              ctx.strokeStyle = `rgba(148, 118, 82, ${(0.28 + (1 - f) * 0.26).toFixed(2)})`;
              ctx.lineWidth = 1.05;
              ctx.beginPath();
              ctx.arc(c.sx, c.sy, Rpx * f, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
          },
        });
        addConicalHorn(items, proj, ctx, 1.38, 1.18, 0.96, 0.11, 0.20, 2, false, BRASS_RAW);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const rx = Math.cos(a) * 0.72, ry = Math.sin(a) * 0.72;
          addLine(items, proj, ctx, [0, 0, 0.96], [rx, ry, 0.0], 'rgba(13,148,136,0.30)', 1.0, 0.06);
          addLine(items, proj, ctx, [rx, ry, 0.0], [rx, ry, -0.86], 'rgba(13,148,136,0.30)', 1.0, 0.04);
        }
        addCircApertureField(items, proj, ctx, {
          cz: -0.88, R: 0.88, nr: 7, nt: 26,
          ampFn: (rn) => Math.max(0.12, Math.cos(rn * Math.PI * 0.46)),
          wt, alphaBase: 0.72, polAngle: Math.PI * 0.5, zBias: -0.10,
        });
        addWaveRingsZ(items, proj, ctx, -1.04, 0.78, 0.78, elapsed, 3, 1.0, -1);
      },
    },

    // NO.050 单馈变尺寸方片反射阵 — dark-green square PCB + golden variable-size patches + 4 black corner struts to central gold feed horn!
    '050': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.38,
      dist: 6.0,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.25, 0, 1.28, 0.62, 0.05);
        addPanelZ(items, proj, ctx, 2.28, 2.28, 0.46, 0.10, PCB_DARK, 'rgba(15,23,42,0.52)', 0.36);
        const n = 9;
        for (let ix = 0; ix < n; ix++) {
          for (let iy = 0; iy < n; iy++) {
            const x = -0.96 + ix * 0.24;
            const y = -0.96 + iy * 0.24;
            const r = Math.hypot(x, y);
            const sz = 0.095 + 0.085 * (0.5 + 0.5 * Math.cos(r * 5.2));
            addQuad(items, proj, ctx,
              [[x - sz * 0.5, y - sz * 0.5, 0.44], [x + sz * 0.5, y - sz * 0.5, 0.44], [x + sz * 0.5, y + sz * 0.5, 0.44], [x - sz * 0.5, y + sz * 0.5, 0.44]],
              lambertRGB(BRASS_RAW, 0, 0, -1, 0.84, 1.12), 'rgba(120,82,20,0.42)', 0.45, 0.22);
          }
        }
        const feedZ = -0.82;
        for (const [cx, cy] of [[-1.08, -1.08], [1.08, -1.08], [1.08, 1.08], [-1.08, 1.08]]) {
          addLine(items, proj, ctx, [cx, cy, 0.46], [cx * 0.09, cy * 0.09, feedZ], 'rgb(42,48,58)', 2.4, -0.06);
        }
        addBox(items, proj, ctx, 0, 0, feedZ, 0.26, 0.26, 0.28, BRASS_RAW, 'rgba(116,78,22,0.55)', -0.18);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, 0.20, 2.16, 2.16, {
          nx: 11, ny: 11,
          ampFn: (u, v) => Math.max(0.14, 1 - 0.46 * (u * u + v * v) * 0.5),
          wt, arrowCols: 5, arrowRows: 5, polDir: [0, 1], alphaBase: 0.62, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.18, 0.96, 0.96, elapsed, 3, 1.05, -1);
      },
    },

    // NO.110 三层圆片透射阵天线 — CIRCULAR 3-layer dark-green PCB disc + golden patches + visible gold rear feed horn + clean non-z-fighting aperture!
    '110': {
      fieldMode: 'aperture',
      yaw0: 0.72,
      pitch0: -0.20,
      spinRate: 0.38,
      dist: 6.2,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.26, 0, 1.25, 0.68, 0.05);
        addConicalHorn(items, proj, ctx, 1.56, 1.32, 0.96, 0.14, 0.30, 3, false, BRASS_RAW);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          addLine(items, proj, ctx, [0, 0, 0.96], [Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.08], 'rgba(13,148,136,0.38)', 1.2, 0.26);
        }
        const Rdisc = 1.16;
        // Strict zBias separation so 3-layer circular green PCB sits cleanly behind golden patches & translucent exit field!
        addCircCap(items, proj, ctx, 0, 0, 0.10, Rdisc, PCB_DARK, 'rgba(180,210,192,0.45)', 0.52);
        addCircCap(items, proj, ctx, 0, 0, 0.01, Rdisc, PCB_DARK, 'rgba(180,210,192,0.45)', 0.44);
        addCircCap(items, proj, ctx, 0, 0, -0.08, Rdisc, PCB_DARK, 'rgba(180,210,192,0.48)', 0.36);
        for (let ix = -4; ix <= 4; ix++) {
          for (let iy = -4; iy <= 4; iy++) {
            const x = ix * 0.22, y = iy * 0.22;
            if (Math.hypot(x, y) > Rdisc - 0.15) continue;
            const sz = 0.075 + 0.055 * (0.5 + 0.5 * Math.cos(Math.hypot(x, y) * 5.0));
            addQuad(items, proj, ctx,
              [[x - sz, y - sz, -0.10], [x + sz, y - sz, -0.10], [x + sz, y + sz, -0.10], [x - sz, y + sz, -0.10]],
              lambertRGB(BRASS_RAW, 0, 0, -1, 0.86, 1.14), 'rgba(120,82,20,0.45)', 0.45, 0.22);
          }
        }
        addCircApertureField(items, proj, ctx, {
          cz: -0.26, R: Rdisc * 0.94, nr: 8, nt: 28,
          ampFn: (rn) => Math.max(0.14, Math.cos(rn * Math.PI * 0.44)),
          wt, alphaBase: 0.62, polAngle: Math.PI * 0.5, zBias: -0.24,
        });
        addWaveRingsZ(items, proj, ctx, -0.50, 0.98, 0.98, elapsed, 3, 1.05, -1);
      },
    },

    // NO.111 四级介质菲涅耳透镜 (FZP) — black optical rail base + black circular retaining ring + 4 struts + gold feed horn!
    '111': {
      fieldMode: 'aperture',
      yaw0: 0.62,
      pitch0: -0.22,
      spinRate: 0.38,
      dist: 6.2,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.42, 0.42, 1.38, 0.74, 0.06);
        addBox(items, proj, ctx, 0, -1.34, 0.52, 0.46, 0.12, 1.92, ABSORBER_BLK, 'rgba(15,23,42,0.58)', 0.34);
        addBox(items, proj, ctx, 0, -0.82, 1.24, 0.16, 0.96, 0.16, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addBox(items, proj, ctx, 0, -1.24, -0.14, 0.42, 0.22, 0.22, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addConicalHorn(items, proj, ctx, 1.48, 1.26, 0.94, 0.12, 0.25, 3, false, BRASS_RAW);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          addLine(items, proj, ctx, [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 1.22], [Math.cos(a) * 1.24, Math.sin(a) * 1.24, -0.12], 'rgb(55,65,81)', 1.8, 0.12);
        }
        for (let i = 0; i < 32; i++) {
          const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
          addLine(items, proj, ctx, [Math.cos(a0) * 1.28, Math.sin(a0) * 1.28, -0.12], [Math.cos(a1) * 1.28, Math.sin(a1) * 1.28, -0.12], 'rgb(38,44,54)', 5.6, 0.10);
        }
        const ringRadii = [1.22, 1.04, 0.84, 0.62, 0.36];
        for (let i = 0; i < ringRadii.length; i++) {
          const R = ringRadii[i];
          const zOff = (i % 2 === 0 ? -0.10 : -0.18);
          addCircCap(items, proj, ctx, 0, 0, zOff, R, i % 2 === 0 ? PTFE : [214, 222, 232], 'rgba(100,116,139,0.45)', 0.16 - i * 0.015);
        }
        addCircApertureField(items, proj, ctx, {
          cz: -0.28, R: 1.20, nr: 9, nt: 28,
          ampFn: (rn) => 0.28 + 0.68 * (0.55 + 0.45 * Math.cos(rn * Math.PI * 5.0)) * Math.max(0.25, 1 - 0.38 * rn * rn),
          wt, alphaBase: 0.68, polAngle: Math.PI * 0.5, zBias: -0.08,
        });
        addWaveRingsZ(items, proj, ctx, -0.52, 0.98, 0.98, elapsed, 3, 1.05, -1);
      },
    },

    // NO.112 充气式薄膜抛物面天线 — bright SILVER-MYLAR inflatable torus & reflective dish + black base stand + gold feed!
    '112': {
      fieldMode: 'aperture',
      yaw0: 0.62,
      pitch0: -0.22,
      spinRate: 0.38,
      dist: 6.2,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.46, 0.25, 1.32, 0.68, 0.06);
        addBox(items, proj, ctx, 0, -1.36, 0.24, 0.84, 0.14, 0.68, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.32);
        const R = 1.34;
        const segs = 36;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          const p0 = [Math.cos(a0) * R, Math.sin(a0) * R, 0.14];
          const p1 = [Math.cos(a1) * R, Math.sin(a1) * R, 0.14];
          addLine(items, proj, ctx, p0, p1, 'rgb(118,132,148)', 8.2, 0.08);
          addLine(items, proj, ctx, p0, p1, 'rgb(226,232,240)', 5.2, 0.05);
        }
        addDishShell(items, proj, ctx, { zVertex: 0.58, R: 1.30, depth: 0.44, baseRgb: [232, 238, 244], backRgb: [164, 176, 190], rimColor: 'rgb(148,163,184)' });
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.PI * 0.5;
          addLine(items, proj, ctx, [Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0.14], [0, 0, -0.72], 'rgb(148,163,184)', 2.4, -0.08);
        }
        addBox(items, proj, ctx, 0, 0, -0.74, 0.24, 0.24, 0.24, BRASS_RAW, 'rgba(116,78,22,0.55)', -0.18);
        addCircApertureField(items, proj, ctx, {
          cz: 0.0, R: 1.24, innerR: 0.18, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.18, 1 - 0.56 * rn * rn),
          wt, cpMode: true, alphaBase: 0.68, zBias: -0.05,
        });
        addWaveRingsZ(items, proj, ctx, -0.94, 1.04, 1.04, elapsed, 3, 1.0, -1);
      },
    },

    // NO.123 短背射天线 (Short Backfire Cavity-Reflector, SBA) — annular aperture!
    '123': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.22,
      spinRate: 0.42,
      dist: 5.5,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.16, 0, 1.18, 0.56, 0.05);
        // Main circular reflector disc (at z = +0.34)
        addCircCap(items, proj, ctx, 0, 0, 0.34, 1.22, ALU, 'rgba(51,65,85,0.42)', 0.24);
        // Surrounding shallow cylindrical rim wall (height ~0.5λ)
        const nt = 28;
        for (let i = 0; i < nt; i++) {
          const a0 = (i / nt) * Math.PI * 2, a1 = ((i + 1) / nt) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * 1.22, Math.sin(a0) * 1.22, 0.34],
            [Math.cos(a1) * 1.22, Math.sin(a1) * 1.22, 0.34],
            [Math.cos(a1) * 1.22, Math.sin(a1) * 1.22, -0.22],
            [Math.cos(a0) * 1.22, Math.sin(a0) * 1.22, -0.22],
          ], ALU_DARK, 'rgba(51,65,85,0.22)', 0.45, 0.14);
        }
        // Central dipole feed (vertical brass rod) + small front subreflector disc
        addLine(items, proj, ctx, [0, -0.34, 0.06], [0, 0.34, 0.06], 'rgb(180,124,52)', 4.2, 0.0);
        addLine(items, proj, ctx, [0, 0, 0.34], [0, 0, -0.32], 'rgb(71,85,105)', 2.4, -0.02);
        addCircCap(items, proj, ctx, 0, 0, -0.32, 0.34, ALU_LIGHT, 'rgba(51,65,85,0.55)', -0.20);
        // Luminous annular resonant cavity aperture field between rim and small subreflector!
        addCircApertureField(items, proj, ctx, {
          cz: -0.22, R: 1.18, innerR: 0.36, nr: 6, nt: 28,
          ampFn: (rn) => Math.max(0.24, Math.sin(((rn - 0.25) / 0.78) * Math.PI * 0.92 + 0.15)),
          wt, alphaBase: 0.76, polAngle: Math.PI * 0.5, zBias: -0.08,
        });
        addWaveRingsZ(items, proj, ctx, -0.44, 0.98, 0.98, elapsed, 3, 1.0, -1);
      },
    },

    // NO.125 平面出射双曲面透镜 — black optical rail stand + black circular lens holder + white PTFE hyperbolic lens + gold feed horn!
    '125': {
      fieldMode: 'aperture',
      yaw0: 0.62,
      pitch0: -0.22,
      spinRate: 0.40,
      dist: 6.2,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.42, 0.42, 1.38, 0.72, 0.06);
        addBox(items, proj, ctx, 0, -1.34, 0.48, 0.46, 0.12, 1.92, ABSORBER_BLK, 'rgba(15,23,42,0.58)', 0.34);
        addBox(items, proj, ctx, 0, -0.82, 1.24, 0.16, 0.96, 0.16, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addBox(items, proj, ctx, 0, -1.22, -0.20, 0.42, 0.24, 0.22, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addConicalHorn(items, proj, ctx, 1.48, 1.26, 0.94, 0.12, 0.25, 3, false, BRASS_RAW);
        const R = 1.16, nr = 6, nt = 26;
        for (let ir = 0; ir < nr; ir++) {
          const f0 = ir / nr, f1 = (ir + 1) / nr;
          const r0 = f0 * R, r1 = f1 * R;
          const z0 = 0.24 - 0.46 * f0 * f0, z1 = 0.24 - 0.46 * f1 * f1;
          for (let it = 0; it < nt; it++) {
            const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [Math.cos(t0) * r0, Math.sin(t0) * r0, z0],
              [Math.cos(t0) * r1, Math.sin(t0) * r1, z1],
              [Math.cos(t1) * r1, Math.sin(t1) * r1, z1],
              [Math.cos(t1) * r0, Math.sin(t1) * r0, z0],
            ], PTFE, 'rgba(148,163,184,0.28)', 0.42, 0.18, 0.80, 1.05);
          }
        }
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
          addLine(items, proj, ctx,
            [Math.cos(t0) * (R + 0.04), Math.sin(t0) * (R + 0.04), -0.22],
            [Math.cos(t1) * (R + 0.04), Math.sin(t1) * (R + 0.04), -0.22],
            'rgb(38,44,54)', 5.8, 0.02);
        }
        addCircApertureField(items, proj, ctx, {
          cz: -0.26, R: 1.12, nr: 8, nt: 26,
          ampFn: (rn) => Math.max(0.14, Math.cos(rn * Math.PI * 0.46)),
          wt, alphaBase: 0.76, polAngle: Math.PI * 0.5, zBias: -0.08,
        });
        addWaveRingsZ(items, proj, ctx, -0.44, 0.96, 0.96, elapsed, 3, 1.05, -1);
      },
    },

    // NO.165 赫兹 1888 火花隙偶极子与锌板抛物柱面天线 — zinc sheet framed by sleek DARK WALNUT WOODEN arch rails & feet!
    '165': {
      fieldMode: 'aperture',
      yaw0: 0.64,
      pitch0: -0.18,
      spinRate: 0.38,
      dist: 6.2,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.26, 0, 1.28, 0.74, 0.06);
        const nx = 14, ny = 8;
        const Wd = 1.66, Ht = 2.02;
        for (let ix = 0; ix < nx; ix++) {
          const u0 = (ix / nx) * 2 - 1, u1 = ((ix + 1) / nx) * 2 - 1;
          const x0 = u0 * Wd * 0.5, x1 = u1 * Wd * 0.5;
          const z0 = 0.62 - 0.76 * u0 * u0, z1 = 0.62 - 0.76 * u1 * u1;
          for (let iy = 0; iy < ny; iy++) {
            const y0 = -Ht * 0.5 + (Ht * iy) / ny;
            const y1 = -Ht * 0.5 + (Ht * (iy + 1)) / ny;
            addShadedQuad(items, proj, ctx,
              [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]],
              ZINC, 'rgba(51,65,85,0.28)', 0.45, 0.14, 0.55, 1.12);
          }
          // Sleek dark walnut wooden top & bottom parabolic arch frame rails (matching historical cover!)
          for (const yRail of [-Ht * 0.5 - 0.04, Ht * 0.5 + 0.04]) {
            const yA = yRail - 0.055, yB = yRail + 0.055;
            addShadedQuad(items, proj, ctx,
              [[x0, yA, z0 - 0.04], [x1, yA, z1 - 0.04], [x1, yB, z1 - 0.04], [x0, yB, z0 - 0.04]],
              WOOD_DARK, 'rgba(58,34,18,0.52)', 0.7, 0.06);
            addShadedQuad(items, proj, ctx,
              [[x0, yB, z0 - 0.04], [x1, yB, z1 - 0.04], [x1, yB, z1 + 0.08], [x0, yB, z0 + 0.08]],
              WOOD_DARK, 'rgba(58,34,18,0.52)', 0.6, 0.07);
          }
        }
        // Vertical dark walnut wooden side edge posts extending neatly down as curved frame legs (no boxy slab!)
        for (const sx of [-Wd * 0.5 - 0.04, Wd * 0.5 + 0.04]) {
          addBox(items, proj, ctx, sx, -0.06, -0.14, 0.10, Ht + 0.34, 0.12, WOOD_DARK, 'rgba(58,34,18,0.55)', 0.06);
        }
        // Rear center walnut leg foot at parabola vertex
        addBox(items, proj, ctx, 0, -Ht * 0.5 - 0.14, 0.62, 0.12, 0.24, 0.12, WOOD_DARK, 'rgba(58,34,18,0.55)', 0.18);

        addLine(items, proj, ctx, [0, -0.46, 0.08], [0, -0.06, 0.08], 'rgb(180,124,52)', 4.8, -0.04);
        addLine(items, proj, ctx, [0, 0.06, 0.08], [0, 0.46, 0.08], 'rgb(180,124,52)', 4.8, -0.04);
        const topBall = proj(0, 0.50, 0.08), botBall = proj(0, -0.50, 0.08);
        items.push({ z: topBall.z - 0.08, draw: () => drawSphere(ctx, topBall, 0.095 * topBall.s, BRASS) });
        items.push({ z: botBall.z - 0.08, draw: () => drawSphere(ctx, botBall, 0.095 * botBall.s, BRASS) });
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.22, Wd * 0.92, Ht * 0.90, {
          nx: 12, ny: 10,
          ampFn: (u, v) => Math.max(0.08, Math.cos(u * Math.PI * 0.46) * (0.42 + 0.58 * Math.cos(v * Math.PI * 0.44))),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.70, zBias: -0.06,
        });
        addWaveRingsZ(items, proj, ctx, -0.42, 0.78, 0.94, elapsed, 3, 1.0, -1);
      },
    },
  };

  window.__registerAntenna3DScenes(APERTURE_SCENES);
})();
