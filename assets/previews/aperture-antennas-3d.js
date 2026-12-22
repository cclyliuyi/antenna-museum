// Aperture-field Scheme B real-time 3D hover preview scenes (27 antennas):
//   - Group 04 Horns & Waveguide Apertures (11 new; 108 in extended-antennas-3d.js):
//     031, 032, 033, 034, 035, 036, 037, 038, 039, 040, 126
//   - Group 05 Reflectors & Lenses (16):
//     041, 042, 043, 044, 045, 046, 047, 048, 049, 050, 110, 111, 112, 123, 125, 165
// Design principle:
//   - At frame 0 (enter=0): 100% pure, cover-aligned physical hardware (NO conductor current
//     heatmaps, NO premature E-field veil) so hover morphs seamlessly from the cover photo.
//   - As hover engages (enter 0->1): luminous translucent aperture E-field distributions,
//     polarization vectors, and collimated wavefront arcs bloom smoothly into view.
// Projection convention from wire-antennas-3d.js:
//   - Larger z2 = farther from camera (sorted b.z - a.z).
//   - Negative pitch0 views gently from above.
//   - For an aperture facing -z (rear body at +z):
//       yaw0 > 0 points front mouth RIGHT (+x1) and rear body LEFT (-x1).
//       yaw0 < 0 points front mouth LEFT  (-x1) and rear body RIGHT (+x1).
(function () {
  if (typeof window === 'undefined' || !window.__ANTENNA_3D_HELPERS || !window.__registerAntenna3DScenes) return;

  const {
    shade,
    getEnter,
    drawSphere,
    DARK_METAL,
    BRASS,
  } = window.__ANTENNA_3D_HELPERS;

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

  // ── Hardware material palettes ──
  const ALU = [196, 204, 214];
  const ALU_LIGHT = [222, 228, 236];
  const ALU_DARK = [118, 130, 144];
  const TI = [148, 160, 174];
  const ZINC = [156, 170, 180];
  const PTFE = [242, 244, 246];
  const WHITE_DISH = [238, 240, 244];
  const WHITE_DISH_BACK = [204, 210, 218];
  const GOLD_MESH = [196, 158, 72];
  const CARBON = [54, 62, 74];
  const BRASS_RAW = [214, 174, 86];
  const BRASS_DARK = [162, 120, 44];
  const BRASS_INNER = [132, 92, 28];
  const PCB_DARK = [26, 82, 54];
  const WOOD_DARK = [118, 74, 42];
  const ABSORBER_BLK = [36, 40, 48];
  const KARST_GREEN = [116, 148, 112];
  const KARST_EARTH = [184, 174, 156];

  // ── Aperture E-field scientific colormap (sky → cyan → teal → amber → rose) ──
  const FIELD_STOPS = [
    [0.0, [224, 242, 254]],
    [0.25, [56, 189, 248]],
    [0.52, [20, 184, 166]],
    [0.76, [245, 158, 11]],
    [1.0, [225, 29, 72]],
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

  function lambertRGB(base, nx, ny, nz, minLight = 0.48, maxLight = 1.18) {
    const len = Math.hypot(nx, ny, nz) || 1;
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
      [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]],
      [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]],
      [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]],
      [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]],
      [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
      [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]],
    ];
    for (const f of faces) addShadedQuad(items, proj, ctx, f, baseRgb, stroke, 0.7, zBias, 0.52, 1.12);
  }

  function drawEArrow(ctx, p0, p1, scale = 1, color = 'rgba(15,23,42,0.78)', lw = 1.45, alphaMul = 1) {
    if (alphaMul < 0.02) return;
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
    ctx.globalAlpha = alphaMul;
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
    const e = getEnter();
    if (e < 0.02) return;
    for (let k = 0; k < count; k++) {
      const f = ((elapsed * 0.62 + k / count) % 1);
      const z = zStart + dir * f * travel;
      const alpha = (1 - f) * 0.42 * e;
      const grow = 1 + f * 0.14;
      const segs = 32;
      const pMid = proj(cx, cy, z);
      items.push({
        z: pMid.z - 2.65,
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
    const e = getEnter();
    if (e < 0.02) return;
    for (let k = 0; k < count; k++) {
      const f = ((elapsed * 0.6 + k / count) % 1);
      const y = yStart + dir * f * travel;
      const alpha = (1 - f) * 0.42 * e;
      const grow = 1 + f * 0.15;
      const segs = 32;
      const pMid = proj(cx, y, cz);
      items.push({
        z: pMid.z - 2.65,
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

  // Rectangular aperture E-field plane facing -z (always cleanly layered in front of housing/reflector!)
  function addRectApertureFieldZ(items, proj, ctx, cx, cy, z, w, h, opts) {
    const e = getEnter();
    if (e < 0.02) return;
    const {
      nx = 12,
      ny = 10,
      ampFn = (u) => Math.cos(u * Math.PI * 0.5),
      phaseFn = () => 0,
      wt = 0,
      alphaBase = 0.72,
      arrowCols = 5,
      arrowRows = 3,
      polDir = [0, 1],
      zBias = -1.65,
      borderColor = 'rgba(15,118,110,0.68)',
    } = opts || {};
    const effZ = Math.min(zBias, -1.65);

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
        const col = apertureColor(val, alphaBase * e * (0.28 + 0.72 * a));
        addQuad(
          items, proj, ctx,
          [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]],
          col, col, 0.35, effZ
        );
      }
    }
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
        z: m.z + effZ - 0.08,
        draw: () => {
          const p0 = proj(a[0], a[1], a[2]), p1 = proj(b[0], b[1], b[2]);
          ctx.save();
          ctx.globalAlpha = e;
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
            z: mid.z + effZ - 0.18,
            draw: () => {
              const p0 = proj(ax - polDir[0] * len * sgn, ay - polDir[1] * len * sgn, z - 0.03);
              const p1 = proj(ax + polDir[0] * len * sgn, ay + polDir[1] * len * sgn, z - 0.03);
              drawEArrow(ctx, p0, p1, 1, 'rgba(15,23,42,0.82)', 1.4, e);
            },
          });
        }
      }
    }
  }

  // Circular / annular aperture E-field disc (blooms cleanly with getEnter())
  function addCircApertureField(items, proj, ctx, opts) {
    const e = getEnter();
    if (e < 0.02) return;
    const {
      cx = 0, cy = 0, cz = 0,
      plane = 'xy',
      R = 1.0,
      innerR = 0,
      nr = 8,
      nt = 24,
      ampFn = (rn) => Math.max(0.08, 1 - 0.62 * rn * rn),
      phaseFn = () => 0,
      wt = 0,
      alphaBase = 0.72,
      zBias = -1.65,
      cpMode = false,
      arrowRing = true,
      arrowStep = 0.42,
      polAngle = Math.PI * 0.5,
      borderColor = 'rgba(15,118,110,0.68)',
    } = opts || {};
    const effZ = Math.min(zBias, -1.65);

    const toW = (u, v) => (
      plane === 'xy' ? [cx + u, cy + v, cz] :
      plane === 'yz' ? [cx, cy + v, cz + u] :
      [cx + u, cy, cz + v]
    );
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
        const col = apertureColor(val, alphaBase * e * (0.24 + 0.76 * a));
        const pts = [
          toW(Math.cos(t0) * r0, Math.sin(t0) * r0),
          toW(Math.cos(t0) * r1, Math.sin(t0) * r1),
          toW(Math.cos(t1) * r1, Math.sin(t1) * r1),
          toW(Math.cos(t1) * r0, Math.sin(t1) * r0),
        ];
        addQuad(items, proj, ctx, pts, col, col, 0.3, effZ);
      }
    }

    const pRim = proj(cx, cy, cz);
    items.push({
      z: pRim.z + effZ - 0.08,
      draw: () => {
        ctx.save();
        ctx.globalAlpha = e;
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

    if (arrowRing) {
      const samplePts = [];
      if (innerR < 0.08) samplePts.push([0, 0]);
      const rMid = innerR > 0.08 ? innerR + (R - innerR) * 0.52 : R * 0.54;
      const nAng = 6;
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
        const off = plane === 'xy' ? [0, 0, -0.03] : plane === 'yz' ? [0.03, 0, 0] : [0, 0.03, 0];
        const pm = proj((p0w[0] + p1w[0]) * 0.5 + off[0], (p0w[1] + p1w[1]) * 0.5 + off[1], (p0w[2] + p1w[2]) * 0.5 + off[2]);
        items.push({
          z: pm.z + effZ - 0.18,
          draw: () => {
            drawEArrow(
              ctx,
              proj(p0w[0] + off[0], p0w[1] + off[1], p0w[2] + off[2]),
              proj(p1w[0] + off[0], p1w[1] + off[1], p1w[2] + off[2]),
              1, 'rgba(15,23,42,0.82)', 1.4, e
            );
          },
        });
      }
    }
  }

  // Rectangular waveguide flare with authentic recessed sunlit hollow brass interior & real wall thickness!
  function addRectHornBody(items, proj, ctx, zBack, zThroat, zFront, w0, h0, w1, h1, baseRgb = ALU) {
    const isBrass = baseRgb === BRASS_RAW;
    const stroke = isBrass ? 'rgba(128,86,24,0.44)' : 'rgba(51,65,85,0.34)';
    const throatRgb = isBrass ? BRASS_DARK : ALU_DARK;
    const lipRgb = isBrass ? [240, 204, 114] : ALU_LIGHT;
    const innerRgb = isBrass ? [196, 154, 66] : [132, 144, 158];
    const cx = 0, cy = 0;
    const wlen = zBack - zThroat;
    if (wlen > 0.02) {
      addBox(items, proj, ctx, cx, cy, (zBack + zThroat) * 0.5, w0, h0, wlen, throatRgb, stroke, 0.08);
      addBox(items, proj, ctx, cx, cy, zBack, w0 * 1.54, h0 * 1.74, 0.09, BRASS_RAW, 'rgba(120,80,20,0.48)', 0.12);
      for (const sx of [-0.56, 0.56]) {
        for (const sy of [-0.62, 0.62]) {
          const bp = proj(w0 * sx, h0 * sy, zBack - 0.05);
          items.push({ z: bp.z + 0.06, draw: () => drawSphere(ctx, bp, 0.024 * bp.s, DARK_METAL) });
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
    // Physically inset inner wall vertices so inner cavity sits cleanly inside outer shell with zero Z-fighting!
    const ins = 0.04;
    const tIn = [
      [-w0 * 0.44, -h0 * 0.44, zThroat - 0.02],
      [w0 * 0.44, -h0 * 0.44, zThroat - 0.02],
      [w0 * 0.44, h0 * 0.44, zThroat - 0.02],
      [-w0 * 0.44, h0 * 0.44, zThroat - 0.02],
    ];
    const mIn = [
      [-w1 * 0.5 + ins, -h1 * 0.5 + ins, zFront + 0.01],
      [w1 * 0.5 - ins, -h1 * 0.5 + ins, zFront + 0.01],
      [w1 * 0.5 - ins, h1 * 0.5 - ins, zFront + 0.01],
      [-w1 * 0.5 + ins, h1 * 0.5 - ins, zFront + 0.01],
    ];
    // Recessed dark throat cavity opening at the deep back of the horn
    addQuad(items, proj, ctx, tIn, isBrass ? 'rgb(64,42,12)' : 'rgb(34,40,50)', stroke, 0.6, 0.05);
    // Subdivide each wall into 3 depth strips for smooth metallic gradient & accurate painter depth sort!
    const nDep = 3;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      for (let d = 0; d < nDep; d++) {
        const f0 = d / nDep, f1 = (d + 1) / nDep;
        const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
        // Outer sunlit brass wall
        addShadedQuad(items, proj, ctx, [
          lerp(t[i], m[i], f0), lerp(t[j], m[j], f0), lerp(t[j], m[j], f1), lerp(t[i], m[i], f1),
        ], baseRgb, 'rgba(116,78,22,0.18)', 0.45, 0.04, 0.68, 1.18);
        // Inner concave tapered brass wall (brighter near mouth, deeper warm bronze near throat)
        const depthMul = 0.62 + 0.42 * ((f0 + f1) * 0.5);
        const wallInner = [Math.round(innerRgb[0] * depthMul), Math.round(innerRgb[1] * depthMul), Math.round(innerRgb[2] * depthMul)];
        addShadedQuad(items, proj, ctx, [
          lerp(tIn[i], mIn[i], f0), lerp(tIn[j], mIn[j], f0), lerp(tIn[j], mIn[j], f1), lerp(tIn[i], mIn[i], f1),
        ], wallInner, 'rgba(116,78,22,0.16)', 0.4, 0.02, 0.64, 1.12);
      }
      // Crisp corner rib along inner tapered seam
      addLine(items, proj, ctx, tIn[i], mIn[i], isBrass ? 'rgba(120,80,22,0.45)' : 'rgba(51,65,85,0.40)', 1.0, 0.01);
    }
    const lip = 0.045;
    const fOut = [
      [-w1 * 0.5 - lip, -h1 * 0.5 - lip, zFront],
      [w1 * 0.5 + lip, -h1 * 0.5 - lip, zFront],
      [w1 * 0.5 + lip, h1 * 0.5 + lip, zFront],
      [-w1 * 0.5 - lip, h1 * 0.5 + lip, zFront],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      addShadedQuad(items, proj, ctx, [mIn[i], mIn[j], fOut[j], fOut[i]], lipRgb, stroke, 0.75, -0.01);
    }
  }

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
      yOffset = 0,
      plane = 'xy',
      zBias = 0.12,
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
          // True 2D screen-space winding determines concave front vs convex rear cleanly with zero center smudges!
          const p0 = proj(pts[0][0], pts[0][1], pts[0][2]);
          const p1 = proj(pts[1][0], pts[1][1], pts[1][2]);
          const p2 = proj(pts[2][0], pts[2][1], pts[2][2]);
          const cross2D = (p1.sx - p0.sx) * (p2.sy - p0.sy) - (p1.sy - p0.sy) * (p2.sx - p0.sx);
          const isBack = plane === 'xy' && cross2D > 0;
          const useRgb = isBack ? backRgb : baseRgb;
          addQuad(items, proj, ctx, pts, lambertRGB(useRgb, n[0], n[1], n[2], 0.66, 1.14), 'rgba(71,85,105,0.16)', 0.35, zBias);
        }
      }
    } else {
      for (let ir = 0; ir < nr; ir++) {
        const f0 = ir / nr, f1 = (ir + 1) / nr;
        const r0 = f0 * R, r1 = f1 * R;
        const d0 = -f0 * f0 * depth, d1 = -f1 * f1 * depth;
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
          const pts = [toPt(r0, t0, d0), toPt(r1, t0, d1), toPt(r1, t1, d1), toPt(r0, t1, d0)];
          addQuad(items, proj, ctx, pts, 'rgba(217,178,86,0.34)', 'rgba(161,120,40,0.44)', 0.5, zBias);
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
          addLine(items, proj, ctx, a, b, 'rgb(48,56,68)', 1.8, zBias - 0.04);
        }
      }
    }

    const dRim = (plane === 'xz' ? 1 : -1) * depth;
    const segs = 48;
    for (let i = 0; i < segs; i++) {
      const a = toPt(R, (i / segs) * Math.PI * 2, dRim);
      const b = toPt(R, ((i + 1) / segs) * Math.PI * 2, dRim);
      addLine(items, proj, ctx, a, b, rimColor, 1.8, zBias - 0.08);
    }
  }

  // Conical horn shell with true hollow 3D tapered inner wall & inner corrugation rings (NO opaque front blocker!)
  function addConicalHorn(items, proj, ctx, zBack, zThroat, zFront, r0, r1, rings = 8, corrugated = false, baseRgb = ALU) {
    const nt = 26;
    const isBrass = baseRgb === BRASS_RAW;
    const valleyRgb = isBrass ? BRASS_DARK : ALU_DARK;
    const stroke = isBrass ? 'rgba(116,78,22,0.24)' : 'rgba(51,65,85,0.22)';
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
    // Outer conical flare shell
    for (let ir = 0; ir < rings; ir++) {
      const f0 = ir / rings, f1 = (ir + 1) / rings;
      const za = zThroat + (zFront - zThroat) * f0;
      const zb = zThroat + (zFront - zThroat) * f1;
      const corr = corrugated ? (ir % 2 === 0 ? 0.052 : -0.015) : 0;
      const ra = r0 + (r1 - r0) * f0 + corr;
      const rb = r0 + (r1 - r0) * f1 + (corrugated ? (ir % 2 === 0 ? -0.015 : 0.052) : 0);
      for (let it = 0; it < nt; it++) {
        const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
        const pts = [
          [Math.cos(t0) * ra, Math.sin(t0) * ra, za],
          [Math.cos(t1) * ra, Math.sin(t1) * ra, za],
          [Math.cos(t1) * rb, Math.sin(t1) * rb, zb],
          [Math.cos(t0) * rb, Math.sin(t0) * rb, zb],
        ];
        const rgb = corrugated && ir % 2 === 0 ? valleyRgb : baseRgb;
        addShadedQuad(items, proj, ctx, pts, rgb, stroke, 0.35, 0.06, 0.64, 1.18);
      }
    }
    // True HOLLOW 3D concave inner cone rings + inner corrugation ridges + deep recessed throat opening!
    if (r1 > 0.35) {
      const nIn = corrugated ? 12 : 6;
      const wallT = 0.045;
      addCircCap(items, proj, ctx, 0, 0, zThroat - 0.02, r0 * 0.92, isBrass ? [64, 42, 12] : [36, 42, 52], stroke, 0.06);
      for (let k = 0; k < nIn; k++) {
        const f0 = k / nIn, f1 = (k + 1) / nIn;
        const zA = zThroat + (zFront - zThroat) * f0;
        const zB = zThroat + (zFront - zThroat) * f1;
        const rInA = Math.max(0.08, (r0 + (r1 - r0) * f0) - wallT);
        const rInB = Math.max(0.08, (r0 + (r1 - r0) * f1) - wallT);
        const isGroove = corrugated && k % 2 === 1;
        const depthMul = (0.54 + 0.48 * ((f0 + f1) * 0.5)) * (isGroove ? 0.68 : 1.06);
        const inRgb = isBrass
          ? [Math.round(218 * depthMul), Math.round(172 * depthMul), Math.round(74 * depthMul)]
          : [Math.round(158 * depthMul), Math.round(168 * depthMul), Math.round(180 * depthMul)];
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
          const pts = [
            [Math.cos(t0) * rInA, Math.sin(t0) * rInA, zA],
            [Math.cos(t0) * rInB, Math.sin(t0) * rInB, zB],
            [Math.cos(t1) * rInB, Math.sin(t1) * rInB, zB],
            [Math.cos(t1) * rInA, Math.sin(t1) * rInA, zA],
          ];
          addShadedQuad(items, proj, ctx, pts, inRgb, isGroove ? 'rgba(92,58,12,0.34)' : 'rgba(128,86,24,0.16)', 0.35, 0.03, 0.62, 1.15);
        }
      }
      // Machined thick beveled brass front lip annulus
      const rInMouth = r1 - wallT;
      for (let it = 0; it < nt; it++) {
        const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
        addShadedQuad(items, proj, ctx, [
          [Math.cos(t0) * rInMouth, Math.sin(t0) * rInMouth, zFront],
          [Math.cos(t0) * (r1 + 0.03), Math.sin(t0) * (r1 + 0.03), zFront],
          [Math.cos(t1) * (r1 + 0.03), Math.sin(t1) * (r1 + 0.03), zFront],
          [Math.cos(t1) * rInMouth, Math.sin(t1) * rInMouth, zFront],
        ], isBrass ? [238, 200, 108] : ALU_LIGHT, stroke, 0.5, -0.01);
      }
    }
    addCircCap(items, proj, ctx, 0, 0, zBack, r0 * 1.48, BRASS_RAW, 'rgba(120,80,20,0.46)', 0.12);
    const lipStroke = isBrass ? 'rgb(186,140,48)' : 'rgb(71,85,105)';
    for (let it = 0; it < nt; it++) {
      const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
      addLine(items, proj, ctx,
        [Math.cos(t0) * r1, Math.sin(t0) * r1, zFront],
        [Math.cos(t1) * r1, Math.sin(t1) * r1, zFront],
        lipStroke, 2.0, -0.02);
    }
  }

  function addCircCap(items, proj, ctx, cx, cy, z, r, baseRgb, stroke, zBias = 0) {
    const nt = 26;
    const pts = [];
    for (let i = 0; i < nt; i++) {
      const a = (i / nt) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
    }
    addShadedQuad(items, proj, ctx, pts, baseRgb, stroke, 0.7, zBias);
  }

  function addPanelZ(items, proj, ctx, w, h, z0, tz, rgb, stroke = 'rgba(51,65,85,0.34)', zBias = 0.25) {
    addBox(items, proj, ctx, 0, 0, z0 + tz * 0.5, w, h, tz, rgb, stroke, zBias);
  }

  // Oriented corrugated conical horn along arbitrary 3D axis (used for Offset Gregorian low feed horn!)
  function addTiltedCorrugatedHorn(items, proj, ctx, origin, dir, len, r0, r1, rings = 10, baseRgb = BRASS_RAW, zBias = -2.1) {
    const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const ax = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
    const upRef = Math.abs(ax[0]) < 0.85 ? [1, 0, 0] : [0, 1, 0];
    // u = normalize(cross(upRef, ax)), v = cross(ax, u)
    let ux = upRef[1] * ax[2] - upRef[2] * ax[1];
    let uy = upRef[2] * ax[0] - upRef[0] * ax[2];
    let uz = upRef[0] * ax[1] - upRef[1] * ax[0];
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = ax[1] * uz - ax[2] * uy;
    const vy = ax[2] * ux - ax[0] * uz;
    const vz = ax[0] * uy - ax[1] * ux;
    const pt = (s, ang, rad) => [
      origin[0] + ax[0] * s + (ux * Math.cos(ang) + vx * Math.sin(ang)) * rad,
      origin[1] + ax[1] * s + (uy * Math.cos(ang) + vy * Math.sin(ang)) * rad,
      origin[2] + ax[2] * s + (uz * Math.cos(ang) + vz * Math.sin(ang)) * rad,
    ];
    const nt = 20;
    const stroke = 'rgba(116,78,22,0.28)';
    for (let ir = 0; ir < rings; ir++) {
      const f0 = ir / rings, f1 = (ir + 1) / rings;
      const s0 = f0 * len, s1 = f1 * len;
      const c0 = ir > 1 ? (ir % 2 === 0 ? 0.022 : -0.008) : 0;
      const c1 = ir > 1 ? (ir % 2 === 0 ? -0.008 : 0.022) : 0;
      const ra = r0 + (r1 - r0) * f0 + c0;
      const rb = r0 + (r1 - r0) * f1 + c1;
      const rgb = ir > 1 && ir % 2 === 0 ? BRASS_DARK : baseRgb;
      for (let it = 0; it < nt; it++) {
        const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
        addShadedQuad(items, proj, ctx, [
          pt(s0, t0, ra), pt(s0, t1, ra), pt(s1, t1, rb), pt(s1, t0, rb),
        ], rgb, stroke, 0.35, zBias, 0.62, 1.18);
      }
    }
    // Hollow dark gold-bronze mouth cavity at front of horn
    const mouthPts = [];
    for (let it = 0; it < nt; it++) mouthPts.push(pt(len + 0.004, (it / nt) * Math.PI * 2, r1 * 0.86));
    addQuad(items, proj, ctx, mouthPts, 'rgb(104,70,20)', 'rgb(228,188,92)', 1.6, zBias - 0.04);
  }

  const APERTURE_SCENES = {
    // ════════════════════════════════════════════════════════════════════════
    // 04 喇叭与波导口径天线 (11 scenes)
    // ════════════════════════════════════════════════════════════════════════

    // NO.031 矩形波导角锥喇叭 — mouth LEFT-FRONT, flange RIGHT (exact cover!)
    '031': {
      fieldMode: 'aperture',
      yaw0: -0.48,
      pitch0: -0.14,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.50,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.96, 0, 1.32, 0.65, 0.06);
        addRectHornBody(items, proj, ctx, 1.18, 0.54, -0.76, 0.48, 0.28, 1.56, 1.36, BRASS_RAW);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.78, 1.50, 1.30, {
          nx: 13, ny: 9,
          ampFn: (u) => Math.max(0.05, Math.cos(u * Math.PI * 0.5)),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.78, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.90, 0.72, 0.58, elapsed, 3, 1.02, -1);
      },
    },

    // NO.032 波纹圆锥喇叭 — throat LEFT, corrugated brass mouth RIGHT (exact cover!)
    '032': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.12,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.45,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.04, 0, 1.25, 0.62, 0.06);
        addConicalHorn(items, proj, ctx, 1.22, 0.58, -0.76, 0.28, 0.96, 16, true, BRASS_RAW);
        addCircApertureField(items, proj, ctx, {
          cz: -0.79, R: 0.91, nr: 8, nt: 26,
          ampFn: (rn) => Math.max(0.06, Math.cos(rn * Math.PI * 0.46)),
          wt, alphaBase: 0.80, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.90, 0.72, 0.72, elapsed, 3, 1.05, -1);
      },
    },

    // NO.033 多模波特双模喇叭 — throat LEFT, smooth flared brass mouth RIGHT (exact cover!)
    '033': {
      fieldMode: 'aperture',
      yaw0: 0.56,
      pitch0: -0.12,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.35,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.02, 0, 1.22, 0.60, 0.06);
        addConicalHorn(items, proj, ctx, 1.28, 0.54, -0.78, 0.28, 0.98, 9, false, BRASS_RAW);
        addConicalHorn(items, proj, ctx, 0.92, 0.66, 0.52, 0.34, 0.36, 2, false, BRASS_DARK);
        addCircApertureField(items, proj, ctx, {
          cz: -0.81, R: 0.92, nr: 8, nt: 26,
          ampFn: (rn) => Math.max(0.04, Math.pow(Math.cos(rn * Math.PI * 0.48), 1.35)),
          wt, alphaBase: 0.82, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.92, 0.70, 0.70, elapsed, 3, 1.08, -1);
      },
    },

    // NO.034 H面扇形喇叭 — bolted flange UPPER-LEFT, wide brass rectangular mouth RIGHT-FRONT (exact cover!)
    '034': {
      fieldMode: 'aperture',
      yaw0: 0.54,
      pitch0: -0.14,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.60,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.82, 0, 1.56, 0.64, 0.06);
        addRectHornBody(items, proj, ctx, 1.22, 0.62, -0.74, 0.44, 0.34, 1.98, 0.76, BRASS_RAW);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.77, 1.92, 0.70, {
          nx: 16, ny: 5,
          ampFn: (u) => Math.max(0.05, Math.cos(u * Math.PI * 0.5)),
          phaseFn: (u) => u * u * 0.9,
          wt, arrowCols: 7, arrowRows: 1, polDir: [0, 1], alphaBase: 0.84, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.90, 0.82, 0.44, elapsed, 3, 1.12, -1);
      },
    },

    // NO.035 偏置喇叭反射天线 (Hog-Horn) — REBUILT 3/4 side-profile brushed-aluminum parabolic scoop!
    // Horizontal bottom-left cylindrical waveguide + flange -> sweeping curved parabolic rear -> angled open rectangular mouth upper-right!
    '035': {
      fieldMode: 'aperture',
      yaw0: 0.42,
      pitch0: -0.32,
      yawSwing: 0.24,
      swingRate: 0.52,
      dist: 4.45,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -1.04, 0, 1.32, 0.72, 0.06);
        const st = 'rgba(71,85,105,0.34)';

        // 1. Bottom-left horizontal cylindrical feed waveguide + small circular flange (-X)
        const nt = 18;
        for (let it = 0; it < nt; it++) {
          const a0 = (it / nt) * Math.PI * 2, a1 = ((it + 1) / nt) * Math.PI * 2;
          const rW = 0.16;
          addShadedQuad(items, proj, ctx, [
            [-1.16, -0.74 + Math.cos(a0) * rW, Math.sin(a0) * rW],
            [-1.16, -0.74 + Math.cos(a1) * rW, Math.sin(a1) * rW],
            [-0.48, -0.74 + Math.cos(a1) * rW, Math.sin(a1) * rW],
            [-0.48, -0.74 + Math.cos(a0) * rW, Math.sin(a0) * rW],
          ], ALU_DARK, 'rgba(51,65,85,0.22)', 0.4, 0.08);
        }
        // Small vertical circular flange cap on left waveguide port + support foot
        const flPts = [];
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          flPts.push([-1.18, -0.74 + Math.cos(a) * 0.24, Math.sin(a) * 0.24]);
        }
        addShadedQuad(items, proj, ctx, flPts, ALU_LIGHT, st, 0.8, 0.04);
        addBox(items, proj, ctx, -1.04, -0.94, 0, 0.16, 0.22, 0.26, ALU_DARK, st, 0.10);

        // 2. Sweeping brushed-aluminum parabolic scoop body with prominent angled open upper-right mouth!
        const hz = 0.54;
        const pBL = [-0.54, -0.88]; // bottom-left throat
        const pBR = [0.14, -0.92];  // bottom corner
        const pTR = [1.02, 0.68];   // upper-right mouth tip
        const pTL = [-0.46, 0.36];  // upper-left mouth corner (tilted cleanly so rectangular opening faces camera!)
        const pMid = [-0.54, -0.44]; // throat upper shoulder

        // Parabolic curved right/rear reflector wall (8 smooth segments from pBR to pTR)
        const rearPts = [];
        const nCurve = 8;
        for (let i = 0; i <= nCurve; i++) {
          const t = i / nCurve;
          const x = pBR[0] + (pTR[0] - pBR[0]) * Math.pow(t, 0.82) + Math.sin(t * Math.PI) * 0.14;
          const y = pBR[1] + (pTR[1] - pBR[1]) * t - Math.sin(t * Math.PI) * 0.10;
          rearPts.push([x, y]);
        }
        for (let i = 0; i < nCurve; i++) {
          addShadedQuad(items, proj, ctx, [
            [rearPts[i][0], rearPts[i][1], -hz],
            [rearPts[i][0], rearPts[i][1], hz],
            [rearPts[i + 1][0], rearPts[i + 1][1], hz],
            [rearPts[i + 1][0], rearPts[i + 1][1], -hz],
          ], ALU_LIGHT, st, 0.6, 0.08, 0.62, 1.15);
        }
        // Bottom base wall + left vertical throat flare wall
        addShadedQuad(items, proj, ctx, [
          [pBL[0], pBL[1], -hz], [pBR[0], pBR[1], -hz], [pBR[0], pBR[1], hz], [pBL[0], pBL[1], hz],
        ], ALU_DARK, st, 0.75, 0.10);
        addShadedQuad(items, proj, ctx, [
          [pBL[0], pBL[1], -hz], [pBL[0], pBL[1], hz], [pTL[0], pTL[1], hz], [pTL[0], pTL[1], -hz],
        ], ALU, st, 0.75, 0.06);

        // Two flat brushed-aluminum polygonal side walls (z = -hz front, z = +hz back)
        for (const sz of [-hz, hz]) {
          const poly = [
            [pBL[0], pBL[1], sz],
            [pBR[0], pBR[1], sz],
            ...rearPts.slice(1).map((p) => [p[0], p[1], sz]),
            [pTL[0], pTL[1], sz],
            [pMid[0], pMid[1], sz],
          ];
          addShadedQuad(items, proj, ctx, poly, sz < 0 ? ALU_LIGHT : ALU, st, 0.85, sz < 0 ? 0.04 : 0.16, 0.66, 1.16);
        }
        // Dark hollow interior recess inside the angled rectangular mouth (clearly visible at enter=0!)
        addQuad(items, proj, ctx, [
          [pTL[0] + 0.04, pTL[1] - 0.02, -hz + 0.04],
          [pTR[0] - 0.04, pTR[1] - 0.02, -hz + 0.04],
          [pTR[0] - 0.04, pTR[1] - 0.02, hz - 0.04],
          [pTL[0] + 0.04, pTL[1] - 0.02, hz - 0.04],
        ], 'rgba(54,64,76,0.94)', 'rgba(202,210,220,0.85)', 1.5, -0.02);
        // Thick bright aluminum mouth rim lip
        addLine(items, proj, ctx, [pTL[0], pTL[1], -hz], [pTR[0], pTR[1], -hz], 'rgb(226,232,240)', 2.6, -0.02);
        addLine(items, proj, ctx, [pTL[0], pTL[1], hz], [pTR[0], pTR[1], hz], 'rgb(200,210,220)', 2.4, -0.01);
        addLine(items, proj, ctx, [pTL[0], pTL[1], -hz], [pTL[0], pTL[1], hz], 'rgb(212,220,228)', 2.5, -0.02);
        addLine(items, proj, ctx, [pTR[0], pTR[1], -hz], [pTR[0], pTR[1], hz], 'rgb(212,220,228)', 2.5, -0.02);

        // 3. Aperture E-field blooming right across the angled top mouth as enter->1 (100% complete, unclipped foreground layer!)
        if (enter > 0.02) {
          const nx = 10, nz = 8;
          const sgn = Math.cos(wt) >= 0 ? 1 : -1;
          for (let ix = 0; ix < nx; ix++) {
            const u0 = ix / nx, u1 = (ix + 1) / nx, um = (u0 + u1) - 1;
            const x0 = pTL[0] + (pTR[0] - pTL[0]) * u0;
            const x1 = pTL[0] + (pTR[0] - pTL[0]) * u1;
            const y0 = pTL[1] + (pTR[1] - pTL[1]) * u0 + 0.03;
            const y1 = pTL[1] + (pTR[1] - pTL[1]) * u1 + 0.03;
            for (let iz = 0; iz < nz; iz++) {
              const v0 = (iz / nz) * 2 - 1, v1 = ((iz + 1) / nz) * 2 - 1, vm = (v0 + v1) * 0.5;
              const z0 = v0 * (hz - 0.04), z1 = v1 * (hz - 0.04);
              const amp = Math.max(0.08, Math.cos(um * Math.PI * 0.46) * Math.cos(vm * Math.PI * 0.46));
              const pulse = Math.abs(Math.cos(wt));
              const col = apertureColor(amp * (0.44 + 0.56 * pulse), 0.78 * enter * (0.30 + 0.70 * amp));
              addQuad(items, proj, ctx, [[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col, col, 0.35, -1.75);
            }
          }
          // Crisp aperture outline frame & polarization arrows cleanly on top of grid
          const mPts = [
            [pTL[0], pTL[1] + 0.03, -(hz - 0.04)],
            [pTR[0], pTR[1] + 0.03, -(hz - 0.04)],
            [pTR[0], pTR[1] + 0.03, (hz - 0.04)],
            [pTL[0], pTL[1] + 0.03, (hz - 0.04)],
          ];
          for (let i = 0; i < 4; i++) {
            addLine(items, proj, ctx, mPts[i], mPts[(i + 1) % 4], `rgba(15,118,110,${(0.68 * enter).toFixed(3)})`, 1.3, -1.82);
          }
          for (const uf of [0.26, 0.50, 0.74]) {
            const ax = pTL[0] + (pTR[0] - pTL[0]) * uf;
            const ay = pTL[1] + (pTR[1] - pTL[1]) * uf + 0.05;
            const dz = 0.16 * (0.45 + 0.55 * Math.abs(Math.cos(wt)));
            const pm = proj(ax, ay, 0);
            items.push({
              z: pm.z - 1.92,
              draw: () => drawEArrow(ctx, proj(ax, ay, -dz * sgn), proj(ax, ay, dz * sgn), 1, 'rgba(15,23,42,0.82)', 1.35, enter),
            });
          }
          addWaveRingsY(items, proj, ctx, 0.82, 0.58, elapsed, 3, 0.88, 1, 0.28, 0);
        }
      },
    },

    // NO.036 矩形波导宽壁交错纵缝线阵 — diagonal brushed-brass WR-90 waveguide + HOLLOW open end flanges + 4 bolt holes + 8 staggered broad-wall slots!
    '036': {
      fieldMode: 'aperture',
      yaw0: 0.56,
      pitch0: -0.44,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.55,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -0.48, 0, 1.80, 0.56, 0.06);
        const stB = 'rgba(116,78,22,0.48)';
        // Main horizontal rectangular WR-90 brass waveguide body
        addBox(items, proj, ctx, 0, 0, 0, 2.90, 0.30, 0.58, BRASS_RAW, stB, 0.34);

        // Helper: build a true HOLLOW rectangular WR-90 brass flange with 4 corner bolt holes & recessed open interior mouth!
        const addHollowFlange = (fx, isFront) => {
          const fw = 0.095;
          const outY = 0.27, outZ = 0.41;
          const inY = 0.115, inZ = 0.235;
          const xOut = fx + (isFront ? -fw * 0.5 : fw * 0.5);
          const xIn = fx + (isFront ? fw * 0.5 : -fw * 0.5);
          const zb = isFront ? -0.10 : 0.22;
          // 4 solid brass perimeter bezel bars forming the hollow rectangular flange (top, bottom, left, right)
          addBox(items, proj, ctx, fx, (outY + inY) * 0.5, 0, fw, outY - inY, outZ * 2, BRASS_RAW, stB, zb);
          addBox(items, proj, ctx, fx, -(outY + inY) * 0.5, 0, fw, outY - inY, outZ * 2, BRASS_RAW, stB, zb);
          addBox(items, proj, ctx, fx, 0, (outZ + inZ) * 0.5, fw, inY * 2, outZ - inZ, BRASS_RAW, stB, zb);
          addBox(items, proj, ctx, fx, 0, -(outZ + inZ) * 0.5, fw, inY * 2, outZ - inZ, BRASS_RAW, stB, zb);
          // 4 recessed corner bolt holes on the outer flange face
          for (const sy of [-0.195, 0.195]) {
            for (const sz of [-0.325, 0.325]) {
              const bp = proj(xOut + (isFront ? -0.004 : 0.004), sy, sz);
              items.push({ z: bp.z + zb - 0.12, draw: () => drawSphere(ctx, bp, 0.028 * bp.s, [68, 46, 16]) });
            }
          }
          // Recessed hollow dark-bronze WR-90 waveguide opening strictly inside flange depth (zero bleed-through on top wall!)
          const xRec = isFront ? xOut + 0.055 : xOut - 0.055;
          const mouth = [
            [xOut, -inY, -inZ], [xOut, -inY, inZ], [xOut, inY, inZ], [xOut, inY, -inZ],
          ];
          const inner = [
            [xRec, -inY * 0.72, -inZ * 0.76], [xRec, -inY * 0.72, inZ * 0.76],
            [xRec, inY * 0.72, inZ * 0.76], [xRec, inY * 0.72, -inZ * 0.76],
          ];
          // Outer dark opening backing + 4 crisp chamfered inner bronze bevel walls + deep hollow rectangular core!
          addQuad(items, proj, ctx, mouth, 'rgb(26,16,5)', 'rgba(134,94,30,0.85)', 1.1, zb - 0.07);
          addShadedQuad(items, proj, ctx, [mouth[0], mouth[1], inner[1], inner[0]], [116, 78, 22], 'rgba(72,46,12,0.55)', 0.55, zb - 0.08, 0.58, 1.06);
          addShadedQuad(items, proj, ctx, [mouth[1], mouth[2], inner[2], inner[1]], [92, 60, 16], 'rgba(72,46,12,0.55)', 0.55, zb - 0.08, 0.50, 0.98);
          addShadedQuad(items, proj, ctx, [mouth[2], mouth[3], inner[3], inner[2]], [78, 52, 14], 'rgba(72,46,12,0.55)', 0.55, zb - 0.08, 0.48, 0.95);
          addShadedQuad(items, proj, ctx, [mouth[3], mouth[0], inner[0], inner[3]], [148, 106, 38], 'rgba(72,46,12,0.55)', 0.55, zb - 0.08, 0.64, 1.12);
          addQuad(items, proj, ctx, inner, 'rgb(14,8,3)', 'rgba(54,36,12,0.6)', 0.6, zb - 0.09);
          // Crisp bright chamfer rim around the hollow rectangular waveguide opening
          for (let i = 0; i < 4; i++) {
            addLine(items, proj, ctx, mouth[i], mouth[(i + 1) % 4], 'rgb(236,198,108)', 1.5, zb - 0.14);
          }
        };
        addHollowFlange(-1.49, true);
        addHollowFlange(1.49, false);

        // 8 staggered longitudinal broad-wall slots on top face (cleanly layered above top brass wall!)
        const nSlots = 8;
        const pulse = Math.abs(Math.cos(wt));
        const sgn = Math.cos(wt) >= 0 ? 1 : -1;
        for (let i = 0; i < nSlots; i++) {
          const sx = -1.14 + i * 0.325;
          const sz = (i % 2 === 0 ? 1 : -1) * 0.115;
          const taper = 0.68 + 0.32 * Math.sin(((i + 0.5) / nSlots) * Math.PI);
          const fill = apertureColor(taper * (0.45 + 0.55 * pulse), 0.92 * enter);
          // Crisp milled dark hollow slot cutout (always visible on top broad wall!)
          addQuad(items, proj, ctx,
            [[sx - 0.105, 0.158, sz - 0.036], [sx + 0.105, 0.158, sz - 0.036], [sx + 0.105, 0.158, sz + 0.036], [sx - 0.105, 0.158, sz + 0.036]],
            'rgba(44,28,10,0.95)', 'rgba(134,96,34,0.85)', 0.9, -1.45);
          if (enter >= 0.02) {
            addQuad(items, proj, ctx,
              [[sx - 0.105, 0.164, sz - 0.036], [sx + 0.105, 0.164, sz - 0.036], [sx + 0.105, 0.164, sz + 0.036], [sx - 0.105, 0.164, sz + 0.036]],
              fill, fill, 0.5, -1.65);
            const mid = proj(sx, 0.21, sz);
            const zA = 0.12 * taper * (0.42 + 0.58 * pulse);
            items.push({
              z: mid.z - 1.90,
              draw: () => drawEArrow(ctx, proj(sx, 0.21, sz - zA * sgn), proj(sx, 0.21, sz + zA * sgn), 1, 'rgba(15,23,42,0.84)', 1.3, enter),
            });
          }
        }
        addWaveRingsY(items, proj, ctx, 0.28, 1.18, elapsed, 3, 0.95, 1);
      },
    },

    // NO.037 径向线圆极化缝隙阵 (RLSA) — dense 7-turn concentric Archimedean spiral orthogonal slot pairs matching cover photo!
    '037': {
      fieldMode: 'aperture',
      yaw0: 0.72,
      pitch0: -0.04,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.68,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.36, 0, 1.10, 0.52, 0.05);
        const R = 1.24;
        const nt = 40;
        // Rear coaxial feed connector protruding out back (+Z -> left)
        addBox(items, proj, ctx, 0, 0, 0.28, 0.18, 0.18, 0.32, ALU_DARK, 'rgba(51,65,85,0.45)', 0.90);
        // Back cap & cylindrical silver rim skirt (in XY plane, thickness z = -0.06 .. +0.12)
        addCircCap(items, proj, ctx, 0, 0, 0.12, R, ALU_DARK, 'rgba(71,85,105,0.45)', 0.88);
        for (let i = 0; i < nt; i++) {
          const a0 = (i / nt) * Math.PI * 2, a1 = ((i + 1) / nt) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * R, Math.sin(a0) * R, 0.12],
            [Math.cos(a1) * R, Math.sin(a1) * R, 0.12],
            [Math.cos(a1) * R, Math.sin(a1) * R, -0.06],
            [Math.cos(a0) * R, Math.sin(a0) * R, -0.06],
          ], ALU, 'rgba(71,85,105,0.22)', 0.45, 0.78);
        }
        // Bright brushed-silver vertical front aperture plate + machined bezel ring & 8 tiny perimeter fasteners
        addCircCap(items, proj, ctx, 0, 0, -0.06, R, [226, 232, 240], 'rgba(100,116,139,0.68)', 0.72);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.2;
          const sp = proj(Math.cos(a) * (R - 0.045), Math.sin(a) * (R - 0.045), -0.068);
          items.push({ z: sp.z - 0.25, draw: () => drawSphere(ctx, sp, 0.016 * sp.s, ALU_DARK) });
        }

        // Dense 7-turn concentric Archimedean spiral of ~185 orthogonal V-pair radiating slots (matches cover density!)
        // Leaves authentic clean brushed-silver center hub (r < 0.24) and draws true non-crossing orthogonal slot pairs!
        const nRings = 7;
        const rStart = 0.27;
        const rStep = (R - 0.10 - rStart) / (nRings - 1);
        const slotHalf = 0.040;
        const pairSep = 0.026;
        for (let ring = 0; ring < nRings; ring++) {
          const rBase = rStart + ring * rStep;
          const nPairs = Math.round(11 + ring * 6.5); // 11, 18, 24, 31, 37, 44, 50 -> 215 crisp orthogonal slot pairs!
          for (let j = 0; j < nPairs; j++) {
            const frac = j / nPairs;
            const th = frac * Math.PI * 2 + ring * 0.22;
            const r = rBase + frac * rStep * 0.86;
            if (r > R - 0.085) continue;
            const ux = Math.cos(th), uy = Math.sin(th);
            const tx = -uy, ty = ux;
            // Unit-cell center
            const cx = ux * r, cy = uy * r;
            // Slot A: tilted +45 deg, slightly inner-tangential offset
            const ax = cx - ux * pairSep * 0.65 - tx * pairSep * 0.55;
            const ay = cy - uy * pairSep * 0.65 - ty * pairSep * 0.55;
            const aDx = (ux + tx) * 0.7071 * slotHalf;
            const aDy = (uy + ty) * 0.7071 * slotHalf;
            // Slot B: tilted -45 deg (orthogonal to Slot A!), slightly outer-tangential offset
            const bx = cx + ux * pairSep * 0.65 + tx * pairSep * 0.55;
            const by = cy + uy * pairSep * 0.65 + ty * pairSep * 0.55;
            const bDx = (ux - tx) * 0.7071 * slotHalf;
            const bDy = (uy - ty) * 0.7071 * slotHalf;
            addLine(items, proj, ctx, [ax - aDx, ay - aDy, -0.075], [ax + aDx, ay + aDy, -0.075], 'rgba(42,50,62,0.82)', 1.15, -0.45);
            addLine(items, proj, ctx, [bx - bDx, by - bDy, -0.075], [bx + bDx, by + bDy, -0.075], 'rgba(42,50,62,0.82)', 1.15, -0.45);
          }
        }

        // Translucent CP aperture E-field blooming forward (-Z) cleanly in front of plate while keeping dense slots crisp!
        addCircApertureField(items, proj, ctx, {
          plane: 'xy', cz: -0.14, R: R * 0.96, nr: 7, nt: 28,
          ampFn: (rn) => 0.36 + 0.60 * Math.pow(Math.max(0, 1 - rn * rn * 0.72), 0.9),
          phaseFn: (rn) => rn * 1.6,
          wt, cpMode: true, alphaBase: 0.56, zBias: -1.65, arrowStep: 0.38,
        });
        addWaveRingsZ(items, proj, ctx, -0.34, 1.02, 1.02, elapsed, 3, 0.95, -1);
      },
    },

    // NO.038 介质棒端射波导天线 (Polyrod) — REBUILT orientation: brass launcher UPPER-LEFT (-X) -> sleek frosted-white tapered rod BOTTOM-RIGHT (+X)!
    '038': {
      fieldMode: 'aperture',
      yaw0: -0.58,
      pitch0: -0.44,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.50,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -0.54, 0, 1.50, 0.56, 0.06);
        // Square-flanged brass rectangular waveguide launcher at UPPER-LEFT (-X)
        addBox(items, proj, ctx, -1.04, 0, 0, 0.56, 0.32, 0.42, BRASS_RAW, 'rgba(116,78,22,0.48)', 0.08);
        addBox(items, proj, ctx, -1.32, 0, 0, 0.08, 0.52, 0.62, BRASS_RAW, 'rgba(116,78,22,0.52)', 0.10);

        // Long sleek frosted-white PTFE tapered dielectric rod pointing BOTTOM-RIGHT (+X)
        const segs = 12, nt = 20;
        for (let i = 0; i < segs; i++) {
          const f0 = i / segs, f1 = (i + 1) / segs;
          const x0 = -0.76 + f0 * 2.18, x1 = -0.76 + f1 * 2.18;
          const r0 = 0.17 * (1 - 0.84 * f0), r1 = 0.17 * (1 - 0.84 * f1);
          for (let it = 0; it < nt; it++) {
            const a0 = (it / nt) * Math.PI * 2, a1 = ((it + 1) / nt) * Math.PI * 2;
            addShadedQuad(items, proj, ctx, [
              [x0, Math.cos(a0) * r0, Math.sin(a0) * r0],
              [x0, Math.cos(a1) * r0, Math.sin(a1) * r0],
              [x1, Math.cos(a1) * r1, Math.sin(a1) * r1],
              [x1, Math.cos(a0) * r1, Math.sin(a0) * r1],
            ], PTFE, 'rgba(148,163,184,0.22)', 0.4, 0.06, 0.82, 1.06);
          }
        }

        // Traveling dielectric surface-wave rings & end-fire aperture bloom ONLY when enter > 0
        if (enter > 0.02) {
          for (let k = 0; k < 4; k++) {
            const f = ((elapsed * 0.65 + k / 4) % 1);
            const x = -0.68 + f * 2.06;
            const rRing = 0.34 + f * 0.24;
            const amp = Math.sin(f * Math.PI * 0.85 + 0.15);
            const pMid = proj(x, 0, 0);
            items.push({
              z: pMid.z - 2.35,
              draw: () => {
                ctx.save();
                ctx.strokeStyle = apertureColor(0.3 + 0.7 * amp, 0.65 * enter * (1 - f * 0.35));
                ctx.lineWidth = 2.0;
                ctx.beginPath();
                for (let j = 0; j <= 32; j++) {
                  const a = (j / 32) * Math.PI * 2;
                  const p = proj(x, Math.cos(a) * rRing, Math.sin(a) * rRing);
                  if (j === 0) ctx.moveTo(p.sx, p.sy);
                  else ctx.lineTo(p.sx, p.sy);
                }
                ctx.stroke();
                ctx.restore();
              },
            });
          }
          addCircApertureField(items, proj, ctx, {
            plane: 'yz', cx: 1.44, cy: 0, cz: 0, R: 0.68, nr: 6, nt: 24,
            ampFn: (rn) => Math.max(0.05, Math.exp(-rn * rn * 2.2)),
            wt, alphaBase: 0.62, polAngle: Math.PI * 0.5, zBias: -1.65,
          });
        }
      },
    },

    // NO.039 基片集成波导 (SIW) 缝隙阵 — horizontal gold-plated PCB strip + left gold SMA + double via fence + crisp dark slots!
    '039': {
      fieldMode: 'aperture',
      yaw0: 0.04,
      pitch0: -0.56,
      yawSwing: 0.26,
      swingRate: 0.52,
      dist: 4.50,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -0.46, 0, 1.78, 0.58, 0.05);
        addBox(items, proj, ctx, 0, -0.02, 0, 2.74, 0.08, 0.78, PCB_DARK, 'rgba(15,23,42,0.45)', 0.55);
        addQuad(items, proj, ctx, [[-1.35, 0.025, -0.37], [1.35, 0.025, -0.37], [1.35, 0.025, 0.37], [-1.35, 0.025, 0.37]], lambertRGB([224, 192, 112], 0, 1, 0, 0.88, 1.12), 'rgba(138,100,32,0.52)', 0.8, 0.32);
        // Left gold SMA connector
        addBox(items, proj, ctx, -1.50, 0.02, 0, 0.28, 0.14, 0.16, BRASS_RAW, 'rgba(116,78,22,0.55)', 0.24);
        for (let i = 0; i < 20; i++) {
          const x = -1.26 + i * (2.52 / 19);
          for (const z of [-0.28, 0.28]) {
            const p = proj(x, 0.036, z);
            items.push({ z: p.z - 0.05, draw: () => drawSphere(ctx, p, 0.022 * p.s, DARK_METAL) });
          }
        }
        const pulse = Math.abs(Math.cos(wt));
        const sgn = Math.cos(wt) >= 0 ? 1 : -1;
        for (let i = 0; i < 8; i++) {
          const sx = -1.00 + i * 0.285;
          const sz = (i % 2 === 0 ? 1 : -1) * 0.082;
          const taper = 0.68 + 0.32 * Math.sin(((i + 0.5) / 8) * Math.PI);
          // Dark etched slot at enter=0 -> luminous aperture field as enter->1
          addQuad(items, proj, ctx,
            [[sx - 0.095, 0.042, sz - 0.034], [sx + 0.095, 0.042, sz - 0.034], [sx + 0.095, 0.042, sz + 0.034], [sx - 0.095, 0.042, sz + 0.034]],
            'rgba(48,38,24,0.90)', 'rgba(92,68,26,0.65)', 0.7, -1.45);
          if (enter > 0.02) {
            addQuad(items, proj, ctx,
              [[sx - 0.095, 0.048, sz - 0.038], [sx + 0.095, 0.048, sz - 0.038], [sx + 0.095, 0.048, sz + 0.038], [sx - 0.095, 0.048, sz + 0.038]],
              apertureColor(taper * (0.48 + 0.52 * pulse), 0.94 * enter), 'rgba(15,23,42,0.55)', 0.7, -1.65);
            const pM = proj(sx, 0.11, sz);
            const zLen = 0.15 * taper * (0.44 + 0.56 * pulse);
            items.push({
              z: pM.z - 1.90,
              draw: () => drawEArrow(ctx, proj(sx, 0.14, sz - zLen * sgn), proj(sx, 0.14, sz + zLen * sgn), 1, 'rgba(15,23,42,0.86)', 1.35, enter),
            });
          }
        }
        addWaveRingsY(items, proj, ctx, 0.24, 0.92, elapsed, 3, 0.92, 1);
      },
    },

    // NO.040 背腔微带/波导共形缝隙天线 — thick machined silver aluminum cavity block + 8 screws + recessed center slot + bottom-right gold SMA!
    '040': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.52,
      yawSwing: 0.26,
      swingRate: 0.52,
      dist: 4.35,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -0.52, 0, 1.36, 1.02, 0.06);
        addBox(items, proj, ctx, 0, -0.10, 0, 1.98, 0.48, 1.36, ALU_LIGHT, 'rgba(100,116,139,0.44)', 0.34);
        for (const [bx, bz] of [[-0.82, -0.50], [0, -0.50], [0.82, -0.50], [-0.82, 0.50], [0, 0.50], [0.82, 0.50], [-0.82, 0], [0.82, 0]]) {
          const sp = proj(bx, 0.145, bz);
          items.push({ z: sp.z + 0.06, draw: () => drawSphere(ctx, sp, 0.042 * sp.s, ALU_DARK) });
        }
        // Bottom-right gold SMA connector (-Z side, points bottom-right with yaw0=+0.58!)
        addBox(items, proj, ctx, 0.34, -0.10, -0.80, 0.16, 0.16, 0.24, BRASS_RAW, 'rgba(116,78,22,0.52)', 0.12);

        // Recessed hollow aluminum cavity slot (clean silver/grey slot at enter=0, glowing E-field as enter->1!)
        addQuad(items, proj, ctx, [[-0.58, 0.144, -0.14], [0.58, 0.144, -0.14], [0.58, 0.144, 0.14], [-0.58, 0.144, 0.14]], 'rgba(134,144,156,0.95)', 'rgba(71,85,105,0.68)', 0.9, -1.45);
        if (enter > 0.02) {
          const nx = 10;
          const pulse = Math.abs(Math.cos(wt));
          const sgn = Math.cos(wt) >= 0 ? 1 : -1;
          for (let ix = 0; ix < nx; ix++) {
            const u0 = (ix / nx) * 2 - 1, u1 = ((ix + 1) / nx) * 2 - 1;
            const x0 = u0 * 0.56, x1 = u1 * 0.56;
            const amp = Math.max(0.10, Math.cos(((u0 + u1) * 0.5) * Math.PI * 0.48));
            addQuad(items, proj, ctx,
              [[x0, 0.152, -0.135], [x1, 0.152, -0.135], [x1, 0.152, 0.135], [x0, 0.152, 0.135]],
              apertureColor(amp * (0.44 + 0.56 * pulse), 0.92 * enter), 'rgba(30,41,59,0.45)', 0.65, -1.65);
          }
          for (const xa of [-0.36, -0.18, 0, 0.18, 0.36]) {
            const amp = Math.max(0.25, Math.cos((xa / 0.56) * Math.PI * 0.48));
            const mid = proj(xa, 0.21, 0);
            const dz = 0.14 * amp * (0.45 + 0.55 * pulse);
            items.push({
              z: mid.z - 1.90,
              draw: () => drawEArrow(ctx, proj(xa, 0.21, -dz * sgn), proj(xa, 0.21, dz * sgn), 1, 'rgba(15,23,42,0.85)', 1.35, enter),
            });
          }
        }
        addWaveRingsY(items, proj, ctx, 0.30, 0.86, elapsed, 3, 1.02, 1);
      },
    },

    // NO.126 开口矩形波导近场测量探头 — brass flange + black RF absorber collar + black pedestal LEFT, brass rectangular mouth RIGHT!
    '126': {
      fieldMode: 'aperture',
      yaw0: 0.58,
      pitch0: -0.14,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.50,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.12, 0.12, 1.18, 0.56, 0.06);
        addBox(items, proj, ctx, 0, -0.60, 0.20, 0.18, 0.78, 0.18, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.24);
        addBox(items, proj, ctx, 0, -1.02, 0.20, 0.66, 0.10, 0.66, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addRectHornBody(items, proj, ctx, 1.16, -0.78, -0.94, 0.76, 0.42, 0.74, 0.40, BRASS_RAW);
        addBox(items, proj, ctx, 0, 0, 0.88, 1.18, 0.82, 0.10, BRASS_RAW, 'rgba(120,80,20,0.48)', 0.14);
        addBox(items, proj, ctx, 0, 0, 0.20, 1.12, 0.78, 0.58, ABSORBER_BLK, 'rgba(15,23,42,0.65)', 0.02);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.97, 0.70, 0.36, {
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

    // NO.041 前馈对称旋转抛物面 — sleek brushed-silver dish facing right-front + 3 silver tripod struts + small central silver feed capsule
    '041': {
      fieldMode: 'aperture',
      yaw0: 0.26,
      pitch0: -0.10,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.35,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.26, 0, 1.22, 0.62, 0.05);
        addDishShell(items, proj, ctx, { zVertex: 0.58, R: 1.28, depth: 0.50, baseRgb: ALU_LIGHT, backRgb: ALU_DARK });
        const fPt = [0, 0, -0.58];
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.PI * 0.5;
          addLine(items, proj, ctx, [Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.12], fPt, 'rgb(148,158,172)', 2.1, -2.15);
        }
        const fp = proj(0, 0, -0.58);
        items.push({ z: fp.z - 2.25, draw: () => drawSphere(ctx, fp, 0.11 * fp.s, ALU_DARK) });
        addCircApertureField(items, proj, ctx, {
          cz: -0.02, R: 1.24, innerR: 0.24, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.18, 1 - 0.58 * rn * rn),
          wt, alphaBase: 0.72, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.82, 1.04, 1.04, elapsed, 3, 1.0, -1);
      },
    },

    // NO.042 卡塞格伦双反射面天线 — matte-white dish + white conical pedestal facing LEFT-FRONT + gold vertex horn + 3 slim struts
    '042': {
      fieldMode: 'aperture',
      yaw0: -0.36,
      pitch0: -0.12,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.55,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.44, 0.42, 1.28, 0.66, 0.06);
        addBox(items, proj, ctx, 0, -0.82, 0.76, 0.32, 1.04, 0.32, WHITE_DISH, 'rgba(120,132,146,0.34)', 0.34);
        addBox(items, proj, ctx, 0, -1.34, 0.76, 0.86, 0.14, 0.78, WHITE_DISH, 'rgba(120,132,146,0.38)', 0.38);
        addDishShell(items, proj, ctx, { zVertex: 0.62, R: 1.30, depth: 0.48, baseRgb: WHITE_DISH, backRgb: WHITE_DISH_BACK });
        addConicalHorn(items, proj, ctx, 0.68, 0.54, 0.22, 0.11, 0.22, 3, false, BRASS_RAW);
        const subZ = -0.66;
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
          addLine(items, proj, ctx, [Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0.18], [Math.cos(a) * 0.22, Math.sin(a) * 0.22, subZ], 'rgb(148,158,172)', 2.0, -2.15);
        }
        addDishShell(items, proj, ctx, { zVertex: subZ + 0.05, R: 0.26, depth: 0.10, nr: 3, nt: 18, baseRgb: ALU_LIGHT, backRgb: TI, zBias: -2.14 });
        addCircApertureField(items, proj, ctx, {
          cz: 0.0, R: 1.26, innerR: 0.28, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.22, 1 - 0.52 * rn * rn),
          wt, alphaBase: 0.72, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.90, 1.06, 1.06, elapsed, 3, 1.0, -1);
      },
    },

    // NO.043 偏置格里高利双反射面 (Offset Gregorian) — matches original cover: white offset dish LEFT, straight diagonal silver boom, GOLD CORRUGATED FEED HORN mounted LOW on boom pointing UP-RIGHT at subreflector!
    '043': {
      fieldMode: 'aperture',
      yaw0: 1.12,
      pitch0: -0.05,
      yawSwing: 0.22,
      swingRate: 0.52,
      dist: 4.55,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.24, 0, 1.28, 0.62, 0.05);
        // Smooth matte-white offset main dish (LEFT at +z)
        addDishShell(items, proj, ctx, { cy: 0.24, zVertex: 0.76, R: 1.14, depth: 0.34, baseRgb: WHITE_DISH, backRgb: WHITE_DISH_BACK });
        // Straight brushed-aluminum diagonal lower boom from very bottom edge of main dish rising smoothly to subreflector bracket (exact cover!)
        addLine(items, proj, ctx, [0, -0.94, 0.56], [0, -0.34, -0.96], 'rgb(154,164,176)', 4.4, -2.06);
        addLine(items, proj, ctx, [0, -0.34, -0.96], [0, -0.04, -1.10], 'rgb(138,148,162)', 4.0, -2.06);
        // Gold mounting collar bolted low on the diagonal boom near the bottom of the main dish
        addBox(items, proj, ctx, 0, -0.84, 0.30, 0.14, 0.10, 0.16, BRASS_DARK, 'rgba(116,78,22,0.52)', -2.08);
        // Gold corrugated feed horn mounted LOW on the boom, tilted UPWARD-RIGHT directly toward the concave subreflector!
        addTiltedCorrugatedHorn(items, proj, ctx, [0, -0.78, 0.30], [0, 0.58, -0.81], 0.52, 0.072, 0.175, 10, BRASS_RAW, -2.14);
        // White concave ellipsoidal sub-reflector on the RIGHT (-z)
        addDishShell(items, proj, ctx, { cy: -0.04, zVertex: -1.12, R: 0.36, depth: -0.14, nr: 4, nt: 20, baseRgb: WHITE_DISH, backRgb: WHITE_DISH_BACK, zBias: -2.12 });

        // Clean UNBLOCKED circular aperture field blooming across main dish as enter->1
        addCircApertureField(items, proj, ctx, {
          cy: 0.24, cz: 0.30, R: 1.10, innerR: 0, nr: 8, nt: 28,
          ampFn: (rn) => Math.max(0.14, 1 - 0.60 * rn * rn),
          wt, alphaBase: 0.72, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.05, 0.94, 0.94, elapsed, 3, 1.0, -1, 0, 0.24);
      },
    },

    // NO.044 偏馈单抛物面卫星接收天线 — 3/4 SIDE PROFILE (white oval offset dish LEFT, curved white lower boom + white LNB RIGHT!)
    '044': {
      fieldMode: 'aperture',
      yaw0: 0.92,
      pitch0: -0.12,
      yawSwing: 0.24,
      swingRate: 0.52,
      dist: 4.50,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.22, 0, 1.18, 0.62, 0.05);
        addDishShell(items, proj, ctx, { cy: 0.16, zVertex: 0.64, R: 1.16, depth: 0.32, baseRgb: WHITE_DISH, backRgb: WHITE_DISH_BACK });
        addLine(items, proj, ctx, [0, -0.88, 0.42], [0, -1.04, -0.14], 'rgb(168,176,188)', 3.6, -2.08);
        addLine(items, proj, ctx, [0, -1.04, -0.14], [0, -0.56, -0.86], 'rgb(168,176,188)', 3.2, -2.08);
        addBox(items, proj, ctx, 0, -0.46, -0.90, 0.20, 0.20, 0.28, WHITE_DISH, 'rgba(100,116,139,0.42)', -2.14);

        addCircApertureField(items, proj, ctx, {
          cy: 0.16, cz: 0.20, R: 1.12, innerR: 0, nr: 8, nt: 28,
          ampFn: (rn) => Math.max(0.14, 1 - 0.58 * rn * rn),
          wt, alphaBase: 0.74, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.10, 0.96, 0.96, elapsed, 3, 1.0, -1, 0, 0.16);
      },
    },

    // NO.045 角反射器天线 — clean 90° dihedral brushed-aluminum grid (10 rods/wing, top & bottom rails ONLY — no extra crossbar!) + cantilevered vertical folded dipole
    '045': {
      fieldMode: 'aperture',
      yaw0: -0.06,
      pitch0: -0.08,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 3.30,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.02, 0, 1.48, 0.72, 0.05);
        const zv = 0.68, wWing = 1.38, hWing = 1.62;
        const leftEdge = [-wWing * 0.707, 0, zv - wWing * 0.707];
        const rightEdge = [wWing * 0.707, 0, zv - wWing * 0.707];
        addLine(items, proj, ctx, [0, -hWing * 0.50, zv], [0, hWing * 0.50, zv], 'rgb(148,158,170)', 4.2, 0.16);
        for (const side of [-1, 1]) {
          const ex = side * wWing * 0.707, ez = zv - wWing * 0.707;
          for (const cyBar of [-hWing * 0.42, hWing * 0.42]) {
            addLine(items, proj, ctx, [0, cyBar, zv], [ex, cyBar, ez], 'rgb(142,152,166)', 4.0, 0.14);
          }
          for (let i = 1; i <= 10; i++) {
            const f = i / 10;
            const px = side * wWing * 0.707 * f, pz = zv - wWing * 0.707 * f;
            addLine(items, proj, ctx, [px, -hWing * 0.50, pz], [px, hWing * 0.50, pz], 'rgb(174,184,196)', 2.2, 0.13);
          }
        }
        const zf = 0.02, yTop = 0.36, yBot = -0.52, dxLoop = 0.075, xDip = -0.14;
        addLine(items, proj, ctx, [0, -0.06, zv], [xDip + dxLoop, -0.06, zf], 'rgb(138,148,162)', 3.6, -2.05);
        addLine(items, proj, ctx, [xDip - dxLoop, yBot, zf], [xDip - dxLoop, yTop, zf], 'rgb(192,202,214)', 3.0, -2.14);
        addLine(items, proj, ctx, [xDip + dxLoop, yBot, zf], [xDip + dxLoop, yTop, zf], 'rgb(192,202,214)', 3.0, -2.14);
        addLine(items, proj, ctx, [xDip - dxLoop, yTop, zf], [xDip + dxLoop, yTop, zf], 'rgb(192,202,214)', 3.0, -2.15);
        addLine(items, proj, ctx, [xDip - dxLoop, yBot, zf], [xDip + dxLoop, yBot, zf], 'rgb(192,202,214)', 3.0, -2.15);
        addBox(items, proj, ctx, xDip + dxLoop, -0.08, zf, 0.13, 0.20, 0.12, ABSORBER_BLK, 'rgba(15,23,42,0.68)', -2.18);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.18, (rightEdge[0] - leftEdge[0]) * 0.96, hWing * 0.92, {
          nx: 12, ny: 9,
          ampFn: (u, v) => Math.max(0.05, Math.cos(u * Math.PI * 0.5) * Math.cos(v * Math.PI * 0.42)),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.68, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.36, 0.80, 0.62, elapsed, 3, 1.0, -1);
      },
    },

    // NO.046 余割平方赋形波束反射面 — open silver ribbed orange-peel lattice dish curving upper-left to bottom-right + upper-left gold feed boom!
    '046': {
      fieldMode: 'aperture',
      yaw0: -0.52,
      pitch0: -0.36,
      yawSwing: 0.26,
      swingRate: 0.54,
      dist: 4.65,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -0.96, 0, 1.50, 0.68, 0.05);
        const nx = 14, ny = 8;
        const Wd = 2.44, Ht = 1.24;
        const zf = (u, v) => 0.62 - 0.34 * u * u - 0.22 * v * v + (v > 0 ? -0.14 * v * v * v : 0);
        for (let ix = 0; ix < nx; ix++) {
          const u0 = (ix / nx) * 2 - 1, u1 = ((ix + 1) / nx) * 2 - 1;
          const x0 = u0 * Wd * 0.5, x1 = u1 * Wd * 0.5;
          for (let iy = 0; iy < ny; iy++) {
            const v0 = (iy / ny) * 2 - 1, v1 = ((iy + 1) / ny) * 2 - 1;
            const y0 = v0 * Ht * 0.5, y1 = v1 * Ht * 0.5;
            addQuad(items, proj, ctx, [
              [x0, y0, zf(u0, v0)], [x1, y0, zf(u1, v0)], [x1, y1, zf(u1, v1)], [x0, y1, zf(u0, v1)],
            ], 'rgba(216, 222, 230, 0.46)', 'rgba(100, 114, 130, 0.58)', 0.9, 0.14);
          }
        }
        for (let ix = 0; ix <= nx; ix += 2) {
          const u = (ix / nx) * 2 - 1, x = u * Wd * 0.5;
          for (let iy = 0; iy < ny; iy++) {
            const v0 = (iy / ny) * 2 - 1, v1 = ((iy + 1) / ny) * 2 - 1;
            addLine(items, proj, ctx, [x, v0 * Ht * 0.5, zf(u, v0)], [x, v1 * Ht * 0.5, zf(u, v1)], 'rgb(96,108,124)', 1.5, 0.12);
          }
        }
        addLine(items, proj, ctx, [-0.56, 0.52, 0.28], [-0.46, 0.72, -0.58], 'rgb(92,102,116)', 3.0, -2.08);
        addBox(items, proj, ctx, -0.44, 0.74, -0.62, 0.20, 0.18, 0.24, BRASS_RAW, 'rgba(116,78,22,0.55)', -2.14);
        addRectApertureFieldZ(items, proj, ctx, 0, 0, 0.04, Wd * 0.94, Ht * 0.92, {
          nx: 14, ny: 8,
          ampFn: (u, v) => Math.max(0.06, Math.cos(u * Math.PI * 0.46) * (0.45 + 0.55 * Math.exp(-Math.pow((v + 0.28) / 0.72, 2)))),
          phaseFn: (u, v) => (v > 0 ? 1.8 * v * v : 0),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.72, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.35, 1.02, 0.56, elapsed, 3, 1.0, -1);
      },
    },

    // NO.047 FAST 五百米口径球面射电望远镜 — photorealistic architectural karst cutaway + front V-notch showing ring truss & actuators + geodesic silver dish + 6 tapered steel truss towers + white/gold feed cabin!
    '047': {
      fieldMode: 'aperture',
      yaw0: 0.04,
      pitch0: -0.60,
      yawSwing: 0.22,
      swingRate: 0.48,
      dist: 4.55,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -0.88, 0, 1.60, 0.92, 0.06);
        const Rbowl = 1.16, Rmid = 1.38, Rkarst = 1.56, depth = 0.44;
        const yBot = -0.76;
        const nt = 42;
        const aimAngle = elapsed * 0.42;
        const ax = Math.cos(aimAngle) * 0.16;
        const az = Math.sin(aimAngle) * 0.16;
        const rActive = 0.70;

        // Deterministic sculpted karst elevation + dramatic front V-notch cutaway at front azimuth (-PI/2 -> -Z)
        const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
        const notchFactor = (th) => {
          const d = Math.abs(angDiff(th, -Math.PI * 0.5));
          if (d >= 0.54) return 0;
          const u = 1 - d / 0.54;
          return u * u * (3 - 2 * u);
        };
        const karstOuterY = (th) => {
          const nf = notchFactor(th);
          const ridge = 0.08 + 0.075 * Math.sin(th * 5 + 0.6) + 0.055 * Math.cos(th * 3 - 0.4) + 0.03 * Math.sin(th * 9);
          return ridge * (1 - nf) + (-0.64) * nf;
        };
        const karstMidY = (th) => {
          const nf = notchFactor(th);
          const ridge = 0.04 + 0.045 * Math.cos(th * 6 + 1.1) + 0.03 * Math.sin(th * 4);
          return ridge * (1 - nf) + (-0.54) * nf;
        };
        const karstInnerY = (th) => {
          const nf = notchFactor(th);
          return -0.02 * (1 - nf) + (-0.48) * nf;
        };

        // 1. Warm limestone cylindrical cutaway drum + dark under-dish depression floor inside front V-notch
        const KARST_SAGE = [132, 174, 158];
        const KARST_SAGE_DEEP = [104, 144, 128];
        const KARST_BEIGE = [202, 194, 176];
        const addSealedTri = (pts, rgb, zBias, amb = 0.72, hi = 1.10) => {
          const n = polyNormal(pts);
          const col = lambertRGB(rgb, n[0], n[1], n[2], amb, hi);
          addQuad(items, proj, ctx, pts, col, col, 0.85, zBias);
        };
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2;
          const t1 = ((it + 1) / nt) * Math.PI * 2;
          const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
          const ho0 = karstOuterY(t0), ho1 = karstOuterY(t1);
          const hm0 = karstMidY(t0), hm1 = karstMidY(t1);
          const hi0 = karstInnerY(t0), hi1 = karstInnerY(t1);

          // Cylindrical beige geological cutaway outer wall (sealed edge-to-edge)
          const wallPts = [
            [c0 * Rkarst, yBot, s0 * Rkarst],
            [c1 * Rkarst, yBot, s1 * Rkarst],
            [c1 * Rkarst, ho1, s1 * Rkarst],
            [c0 * Rkarst, ho0, s0 * Rkarst],
          ];
          const nw = polyNormal(wallPts);
          const wallCol = lambertRGB(KARST_BEIGE, nw[0], nw[1], nw[2], 0.76, 1.06);
          addQuad(items, proj, ctx, wallPts, wallCol, wallCol, 0.75, 0.34);

          // Faceted triangulated sage-mint karst hills (sealed seams — zero white wireframe cracks!)
          const pO0 = [c0 * Rkarst, ho0, s0 * Rkarst];
          const pO1 = [c1 * Rkarst, ho1, s1 * Rkarst];
          const pM0 = [c0 * Rmid, hm0, s0 * Rmid];
          const pM1 = [c1 * Rmid, hm1, s1 * Rmid];
          const pI0 = [c0 * (Rbowl + 0.02), hi0, s0 * (Rbowl + 0.02)];
          const pI1 = [c1 * (Rbowl + 0.02), hi1, s1 * (Rbowl + 0.02)];
          const isNotch = notchFactor((t0 + t1) * 0.5) > 0.25;
          const terrCol = isNotch ? KARST_SAGE_DEEP : KARST_SAGE;
          addSealedTri([pO0, pO1, pM1], terrCol, 0.28, 0.72, 1.12);
          addSealedTri([pO0, pM1, pM0], terrCol, 0.28, 0.68, 1.10);
          addSealedTri([pM0, pM1, pI1], terrCol, 0.25, 0.68, 1.10);
          addSealedTri([pM0, pI1, pI0], terrCol, 0.25, 0.64, 1.08);

          // Dark under-dish shadow cavern + perimeter steel ring-beam truss & vertical actuator tie-downs exposed in front V-notch!
          const nfMid = notchFactor((t0 + t1) * 0.5);
          if (nfMid > 0.05) {
            // Solid dark under-dish shadow backdrop behind vertical actuators so NO white background leaks through!
            const pBackT0 = [c0 * (Rbowl - 0.06), -0.02, s0 * (Rbowl - 0.06)];
            const pBackT1 = [c1 * (Rbowl - 0.06), -0.02, s1 * (Rbowl - 0.06)];
            const pBackB0 = [c0 * (Rbowl - 0.06), -0.56, s0 * (Rbowl - 0.06)];
            const pBackB1 = [c1 * (Rbowl - 0.06), -0.56, s1 * (Rbowl - 0.06)];
            addQuad(items, proj, ctx, [pBackT0, pBackT1, pBackB1, pBackB0], 'rgb(42,58,52)', 'rgb(42,58,52)', 0.7, 0.26);
            addQuad(items, proj, ctx, [pI0, pI1, pBackB1, pBackB0], 'rgb(62,88,78)', 'rgb(62,88,78)', 0.7, 0.27);
            // Perimeter steel ring-beam truss (top chord at y=0.0, bottom chord at y=-0.10, zigzag diagonals)
            const ptT0 = [c0 * Rbowl, 0.0, s0 * Rbowl];
            const ptT1 = [c1 * Rbowl, 0.0, s1 * Rbowl];
            const ptB0 = [c0 * Rbowl, -0.10, s0 * Rbowl];
            const ptB1 = [c1 * Rbowl, -0.10, s1 * Rbowl];
            addQuad(items, proj, ctx, [ptT0, ptT1, ptB1, ptB0], 'rgba(34,42,52,0.78)', null, 0, 0.18);
            addLine(items, proj, ctx, ptB0, ptB1, 'rgb(226,232,240)', 1.25, 0.04);
            addLine(items, proj, ctx, ptT0, ptB1, 'rgba(214,222,232,0.90)', 0.9, 0.04);
            addLine(items, proj, ctx, ptT0, ptB0, 'rgba(226,232,240,0.94)', 1.0, 0.04);
            // Vertical silver steel actuator cables descending from dish underside to tiny brass anchor piers
            const yAnc = Math.min(hi0, -0.46);
            addLine(items, proj, ctx, [c0 * Rbowl, -0.10, s0 * Rbowl], [c0 * Rbowl, yAnc, s0 * Rbowl], 'rgba(202,212,224,0.88)', 0.95, 0.07);
            addLine(items, proj, ctx, [c0 * (Rbowl - 0.10), -0.14, s0 * (Rbowl - 0.10)], [c0 * (Rbowl - 0.10), -0.52, s0 * (Rbowl - 0.10)], 'rgba(156,170,184,0.72)', 0.75, 0.12);
            const ap = proj(c0 * Rbowl, yAnc, s0 * Rbowl);
            items.push({ z: ap.z + 0.08, draw: () => drawSphere(ctx, ap, 0.014 * ap.s, BRASS_RAW) });
          }
        }

        // 2. High-resolution gleaming silver GEODESIC TRIANGULAR spherical reflector bowl (matches ref_047.webp!)
        const nr = 8;
        for (let ir = 0; ir < nr; ir++) {
          const f0 = ir / nr, f1 = (ir + 1) / nr;
          const r0 = f0 * Rbowl, r1 = f1 * Rbowl;
          const y0 = -depth * (1 - f0 * f0), y1 = -depth * (1 - f1 * f1);
          const nSec = ir === 0 ? 14 : (ir === 1 ? 21 : nt);
          for (let it = 0; it < nSec; it++) {
            const t0 = (it / nSec) * Math.PI * 2, t1 = ((it + 1) / nSec) * Math.PI * 2;
            const p00 = [Math.cos(t0) * r0, y0, Math.sin(t0) * r0];
            const p10 = [Math.cos(t0) * r1, y1, Math.sin(t0) * r1];
            const p11 = [Math.cos(t1) * r1, y1, Math.sin(t1) * r1];
            const p01 = [Math.cos(t1) * r0, y0, Math.sin(t1) * r0];
            const tm = (t0 + t1) * 0.5, rm = (r0 + r1) * 0.5;
            const mx = Math.cos(tm) * rm, mz = Math.sin(tm) * rm;
            const fillA = lambertRGB([234, 240, 248], -mx * 0.52, 1.0, -mz * 0.52, 0.74, 1.12);
            const fillB = lambertRGB([226, 234, 244], -mx * 0.44, 1.0, -mz * 0.44, 0.74, 1.12);
            const meshStroke = 'rgba(92,106,124,0.34)';
            if (ir === 0) {
              addQuad(items, proj, ctx, [p00, p10, p11], fillA, meshStroke, 0.45, 0.16);
            } else {
              // Diagonal triangulation creates authentic FAST triangular geodesic panel pattern!
              addQuad(items, proj, ctx, [p00, p10, p11], fillA, meshStroke, 0.42, 0.16);
              addQuad(items, proj, ctx, [p00, p11, p01], fillB, meshStroke, 0.42, 0.16);
            }
          }
        }
        // Crisp bright white-silver ring-beam rim lip crowning the 500m bowl
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
          addLine(items, proj, ctx,
            [Math.cos(t0) * Rbowl, 0.005, Math.sin(t0) * Rbowl],
            [Math.cos(t1) * Rbowl, 0.005, Math.sin(t1) * Rbowl],
            'rgb(242,246,252)', 2.2, 0.02);
        }

        // 3. Complete, 100% UNCLIPPED active-300m circular parabolic aperture E-field over the dish!
        addCircApertureField(items, proj, ctx, {
          plane: 'xz', cx: ax, cy: -0.05, cz: az, R: rActive, nr: 6, nt: 26,
          ampFn: (rn) => Math.max(0.16, 1 - 0.62 * rn * rn),
          wt, alphaBase: 0.64, polAngle: 0.35, zBias: -1.65,
        });

        // 4. Six realistic TAPERED WHITE STEEL LATTICE TRUSS TOWERS framing the V-notch + 6 taut cables + white-and-gold feed cabin!
        const cabin = [ax * 0.65 * enter, 0.22, az * 0.65 * enter];
        const addLatticeTower = (tx, tyBase, tz, height, isFront) => {
          const w0 = 0.064, w1 = 0.024;
          const tiers = 7;
          const zb = isFront ? -2.26 : -0.18;
          const cPts = (y, hw) => [
            [tx - hw, y, tz - hw], [tx + hw, y, tz - hw],
            [tx + hw, y, tz + hw], [tx - hw, y, tz + hw],
          ];
          const bC = cPts(tyBase, w0), tC = cPts(tyBase + height, w1);
          for (let i = 0; i < 4; i++) {
            addLine(items, proj, ctx, bC[i], tC[i], i < 2 ? 'rgb(234,240,246)' : 'rgb(164,174,186)', 1.5, zb);
          }
          for (let j = 0; j < tiers; j++) {
            const f0 = j / tiers, f1 = (j + 1) / tiers;
            const y0 = tyBase + height * f0, y1 = tyBase + height * f1;
            const hw0 = w0 + (w1 - w0) * f0, hw1 = w0 + (w1 - w0) * f1;
            const rA = cPts(y0, hw0), rB = cPts(y1, hw1);
            for (let i = 0; i < 4; i++) {
              const ni = (i + 1) % 4;
              addLine(items, proj, ctx, rA[i], rA[ni], 'rgba(210,218,228,0.88)', 0.85, zb + 0.02);
              addLine(items, proj, ctx, rA[i], rB[ni], 'rgba(148,160,176,0.78)', 0.8, zb + 0.02);
            }
          }
          // Sleek small cylindrical white cap perched on tower peak
          const cap = proj(tx, tyBase + height + 0.012, tz);
          items.push({ z: cap.z + zb - 0.04, draw: () => drawSphere(ctx, cap, 0.022 * cap.s, [238, 242, 248]) });
        };

        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2; // 2 front towers flank left/right shoulders of V-notch (-120° & -60°) — exact ref_047.webp!
          const Rtw = Rbowl + 0.15;
          const bx = Math.cos(a) * Rtw, bz = Math.sin(a) * Rtw;
          const by = Math.max(-0.04, karstMidY(a) - 0.02);
          const isFront = bz < -0.15;
          addLatticeTower(bx, by, bz, 0.72, isFront);
          addLine(items, proj, ctx, [bx, by + 0.70, bz], cabin, 'rgba(66,76,88,0.84)', 1.15, -2.28);
        }

        // Detailed octagonal white-and-gold FAST feed cabin (white dome top + warm gold receiver panels!)
        const [cx, cy, cz] = cabin;
        addBox(items, proj, ctx, cx, cy - 0.015, cz, 0.135, 0.075, 0.135, BRASS_RAW, 'rgba(116,78,22,0.58)', -2.35);
        addBox(items, proj, ctx, cx, cy + 0.042, cz, 0.095, 0.042, 0.095, [244, 246, 250], 'rgba(100,116,139,0.45)', -2.38);
        addWaveRingsY(items, proj, ctx, 0.24, rActive * 0.84, elapsed, 3, 1.02, 1, ax, az);
      },
    },

    // NO.048 可展开星载碳纤维金属网伞状面 — translucent golden mesh dish + 12 dark carbon-fiber ribs facing LEFT-FRONT!
    '048': {
      fieldMode: 'aperture',
      yaw0: -0.38,
      pitch0: -0.12,
      yawSwing: 0.26,
      swingRate: 0.52,
      dist: 4.45,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.28, 0, 1.28, 0.60, 0.04);
        addDishShell(items, proj, ctx, { zVertex: 0.62, R: 1.32, depth: 0.42, nr: 6, nt: 24, meshOnly: true, ribCount: 12, rimColor: 'rgb(55,65,81)' });
        addBox(items, proj, ctx, 0, 0, 0.66, 0.22, 0.22, 0.16, CARBON, 'rgba(30,41,59,0.55)', 0.08);
        addLine(items, proj, ctx, [0, -0.92, 0.38], [0, -0.60, -0.64], 'rgb(55,65,81)', 2.4, -2.10);
        const fd = proj(0, -0.56, -0.66);
        items.push({ z: fd.z - 2.18, draw: () => drawSphere(ctx, fd, 0.085 * fd.s, GOLD_MESH) });
        addCircApertureField(items, proj, ctx, {
          cz: 0.10, R: 1.26, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.14, 1 - 0.58 * rn * rn),
          wt, cpMode: true, alphaBase: 0.66, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.35, 1.04, 1.04, elapsed, 3, 1.0, -1);
      },
    },

    // NO.049 龙伯渐变折射率球形透镜 — TRUE 3D octant-cutaway matte-white sphere with ZERO-GAP flush concentric GRIN dielectric shells + matte-black base + left arc w/ twin pyramidal brass feed horns!
    '049': {
      fieldMode: 'aperture',
      yaw0: -0.06,
      pitch0: -0.22,
      yawSwing: 0.22,
      swingRate: 0.50,
      dist: 4.35,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -1.16, 0, 1.14, 0.56, 0.06);
        const cy = 0.08;
        const R = 0.96;

        // 1. Solid matte-black circular puck pedestal base (sealed top cap + beveled skirt cleanly supporting sphere!)
        const nBase = 32;
        const rBase = 0.68;
        const baseTopPts = [];
        for (let i = 0; i < nBase; i++) {
          const a0 = (i / nBase) * Math.PI * 2, a1 = ((i + 1) / nBase) * Math.PI * 2;
          baseTopPts.push([Math.cos(a0) * rBase, -0.88, Math.sin(a0) * rBase]);
          const qPts = [
            [Math.cos(a0) * rBase, -1.07, Math.sin(a0) * rBase],
            [Math.cos(a1) * rBase, -1.07, Math.sin(a1) * rBase],
            [Math.cos(a1) * rBase, -0.88, Math.sin(a1) * rBase],
            [Math.cos(a0) * rBase, -0.88, Math.sin(a0) * rBase],
          ];
          const nb = polyNormal(qPts);
          const colB = lambertRGB([32, 36, 44], nb[0], nb[1], nb[2], 0.58, 1.04);
          addQuad(items, proj, ctx, qPts, colB, colB, 0.7, 0.42);
        }
        addQuad(items, proj, ctx, baseTopPts, 'rgb(28,32,40)', 'rgb(42,48,58)', 0.9, 0.44);

        // 2. TRUE 3D OCTANT-CUTAWAY PORCELAIN SPHERE (octant phi in [phiA, phiB], lat in [0, PI/2] removed!)
        // Convention: phi=0 is straight FRONT (-Z), phi=+PI/2 is RIGHT (+X), phi=-PI/2 is LEFT (-X)
        const phiA = -0.34;
        const phiB = phiA + Math.PI * 0.5; // exact 90-degree front-upper-right octant cutaway!
        const sphPt = (r, lat, phi) => [
          r * Math.cos(lat) * Math.sin(phi),
          cy + r * Math.sin(lat),
          -r * Math.cos(lat) * Math.cos(phi),
        ];
        const PORCELAIN = [246, 245, 241];
        const nLat = 12;
        // Build outer sphere surface cleanly aligned with exact phiA and phiB boundaries (zero jagged cutaway edges!)
        const lonStops = [];
        const addStops = (a0, a1, steps) => {
          for (let i = 0; i < steps; i++) lonStops.push(a0 + (a1 - a0) * (i / steps));
        };
        addStops(phiA, phiB, 8);
        addStops(phiB, phiA + Math.PI * 2, 22);
        lonStops.push(phiA + Math.PI * 2);

        for (let il = 0; il < nLat; il++) {
          const lat0 = -Math.PI * 0.5 + (il / nLat) * Math.PI;
          const lat1 = -Math.PI * 0.5 + ((il + 1) / nLat) * Math.PI;
          const isUpper = (lat0 + lat1) * 0.5 > 0;
          for (let ip = 0; ip < lonStops.length - 1; ip++) {
            const p0 = lonStops[ip], p1 = lonStops[ip + 1];
            const pm = (p0 + p1) * 0.5;
            const inCutaway = isUpper && pm >= phiA - 1e-4 && pm <= phiB + 1e-4;
            if (inCutaway) continue;
            const pts = [
              sphPt(R, lat0, p0), sphPt(R, lat0, p1),
              sphPt(R, lat1, p1), sphPt(R, lat1, p0),
            ];
            const lm = (lat0 + lat1) * 0.5;
            const nx = Math.cos(lm) * Math.sin(pm);
            const ny = Math.sin(lm);
            const nz = -Math.cos(lm) * Math.cos(pm);
            const fill = lambertRGB(PORCELAIN, nx, ny, nz, 0.80, 1.05);
            addQuad(items, proj, ctx, pts, fill, fill, 0.65, 0.14);
          }
        }

        // 3. ZERO-GAP FLUSH CONCENTRIC GRIN DIELECTRIC SHELLS on all 3 orthogonal cutaway planes!
        // Exact contiguous shared radii [r0..r1] with ZERO air gap & same-color edge sealing so dielectric layers sit 100% tight!
        const grinRadii = [0.00, 0.34, 0.50, 0.64, 0.77, 0.87, R];
        const grinColors = [
          [194, 142, 74],  // warm golden-amber high-index core (n = sqrt(2))
          [226, 202, 158], // honey-cream layer 2
          [236, 222, 190], // champagne-ivory layer 3
          [242, 234, 212], // pale ivory layer 4
          [246, 241, 228], // off-white layer 5
          [246, 245, 241], // outer matte-white dielectric skin (n -> 1)
        ];
        const nCutSeg = 14;
        // (a) Horizontal equatorial cutaway floor (y = cy, normal = [0, +1, 0])
        for (let s = 0; s < grinColors.length; s++) {
          const r0 = grinRadii[s], r1 = grinRadii[s + 1];
          const fillFloor = lambertRGB(grinColors[s], 0.0, 1.0, -0.15, 0.88, 1.04);
          const sepStroke = s < grinColors.length - 1 ? 'rgba(156,128,86,0.28)' : null;
          for (let j = 0; j < nCutSeg; j++) {
            const a0 = phiA + (phiB - phiA) * (j / nCutSeg);
            const a1 = phiA + (phiB - phiA) * ((j + 1) / nCutSeg);
            const pts = [
              sphPt(r0, 0, a0), sphPt(r1, 0, a0),
              sphPt(r1, 0, a1), sphPt(r0, 0, a1),
            ];
            addQuad(items, proj, ctx, pts, fillFloor, fillFloor, 0.8, 0.02);
            if (sepStroke) {
              addLine(items, proj, ctx, sphPt(r1, 0, a0), sphPt(r1, 0, a1), sepStroke, 0.65, -0.01);
            }
          }
        }
        // (b) Left vertical cutaway wall (phi = phiA, normal pointing toward +phi)
        const nLA = [Math.cos(phiA), 0, Math.sin(phiA)];
        const nLB = [-Math.cos(phiB), 0, -Math.sin(phiB)];
        for (const [phiWall, nWall, zWall] of [[phiA, nLA, 0.01], [phiB, nLB, 0.01]]) {
          for (let s = 0; s < grinColors.length; s++) {
            const r0 = grinRadii[s], r1 = grinRadii[s + 1];
            const fillWall = lambertRGB(grinColors[s], nWall[0], nWall[1], nWall[2], 0.78, 1.04);
            const sepStroke = s < grinColors.length - 1 ? 'rgba(148,118,76,0.32)' : null;
            for (let j = 0; j < nCutSeg; j++) {
              const l0 = (Math.PI * 0.5) * (j / nCutSeg);
              const l1 = (Math.PI * 0.5) * ((j + 1) / nCutSeg);
              const pts = [
                sphPt(r0, l0, phiWall), sphPt(r1, l0, phiWall),
                sphPt(r1, l1, phiWall), sphPt(r0, l1, phiWall),
              ];
              addQuad(items, proj, ctx, pts, fillWall, fillWall, 0.8, zWall);
              if (sepStroke) {
                addLine(items, proj, ctx, sphPt(r1, l0, phiWall), sphPt(r1, l1, phiWall), sepStroke, 0.65, -0.02);
              }
            }
          }
        }
        // Crisp inner corner crease lines where the 3 orthogonal cutaway planes meet cleanly at the sphere center
        addLine(items, proj, ctx, [0, cy, 0], [0, cy + R, 0], 'rgba(132,102,64,0.42)', 1.0, -0.03);
        addLine(items, proj, ctx, [0, cy, 0], sphPt(R, 0, phiA), 'rgba(132,102,64,0.38)', 0.95, -0.03);
        addLine(items, proj, ctx, [0, cy, 0], sphPt(R, 0, phiB), 'rgba(132,102,64,0.38)', 0.95, -0.03);

        // 4. Curved matte-black mounting arc on the LEFT (-X) holding TWO PYRAMIDAL BRASS FEED HORNS with gold SMA connectors!
        const phiArc = -1.48;
        const arcR = R + 0.16;
        for (let i = 0; i < 16; i++) {
          const l0 = -0.80 + (i / 16) * 1.60;
          const l1 = -0.80 + ((i + 1) / 16) * 1.60;
          addLine(items, proj, ctx, sphPt(arcR, l0, phiArc), sphPt(arcR, l1, phiArc), 'rgb(24,28,34)', 7.2, -0.18);
          addLine(items, proj, ctx, sphPt(arcR - 0.025, l0, phiArc), sphPt(arcR - 0.025, l1, phiArc), 'rgb(58,64,74)', 2.0, -0.19);
        }
        // Helper: solid pyramidal brass feed horn hugging sphere cleanly & flaring radially through the left black arc w/ gold SMA port!
        const addRadialBrassHorn = (latH) => {
          const ur = [Math.cos(latH) * Math.sin(phiArc), Math.sin(latH), -Math.cos(latH) * Math.cos(phiArc)];
          const uLat = [-Math.sin(latH) * Math.sin(phiArc), Math.cos(latH), Math.sin(latH) * Math.cos(phiArc)];
          const uPhi = [Math.cos(phiArc), 0, Math.sin(phiArc)];
          const pLocal = (rr, aLat, aPhi) => [
            ur[0] * rr + uLat[0] * aLat + uPhi[0] * aPhi,
            cy + ur[1] * rr + uLat[1] * aLat + uPhi[1] * aPhi,
            ur[2] * rr + uLat[2] * aLat + uPhi[2] * aPhi,
          ];
          const rMouth = R - 0.03, rNeck = arcR + 0.09, rSma = arcR + 0.28;
          const hM = 0.165, wM = 0.145, hN = 0.058, wN = 0.056;
          const mC = [pLocal(rMouth, -hM, -wM), pLocal(rMouth, -hM, wM), pLocal(rMouth, hM, wM), pLocal(rMouth, hM, -wM)];
          const nC = [pLocal(rNeck, -hN, -wN), pLocal(rNeck, -hN, wN), pLocal(rNeck, hN, wN), pLocal(rNeck, hN, -wN)];
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            addShadedQuad(items, proj, ctx, [mC[i], mC[j], nC[j], nC[i]], BRASS_RAW, 'rgba(116,78,22,0.56)', 0.8, -0.26, 0.64, 1.18);
          }
          addShadedQuad(items, proj, ctx, nC, BRASS_DARK, 'rgba(116,78,22,0.58)', 0.75, -0.27);
          // Gold SMA coax barrel + threaded nut extending outward from the horn throat
          addLine(items, proj, ctx, pLocal(rNeck, 0, 0), pLocal(rSma, 0, 0), 'rgb(212,170,76)', 5.4, -0.28);
          const sp = proj(...pLocal(rSma, 0, 0));
          items.push({ z: sp.z - 0.30, draw: () => drawSphere(ctx, sp, 0.038 * sp.s, BRASS_RAW) });
        };
        addRadialBrassHorn(0.54);
        addRadialBrassHorn(-0.46);

        // 5. Collimated exit aperture E-field on the RIGHT (+X, opposite the left feed horns!) — obeys real Luneburg optics & never obscures the cutaway!
        if (enter > 0.02) {
          for (const dy of [-0.52, -0.18, 0.18, 0.52]) {
            addLine(items, proj, ctx, [-0.88, cy + dy * 0.42, 0.04], [0.98, cy + dy, 0.04], `rgba(13,148,136,${(0.32 * enter).toFixed(3)})`, 1.05, -0.10);
          }
          addCircApertureField(items, proj, ctx, {
            plane: 'yz', cx: 1.08, cy, cz: 0, R: 0.80, nr: 6, nt: 24,
            ampFn: (rn) => Math.max(0.14, Math.cos(rn * Math.PI * 0.46)),
            wt, alphaBase: 0.70, polAngle: Math.PI * 0.5, zBias: -1.65,
          });
          // Subtle collimated exit wavefront rings propagating along +X
          for (let k = 0; k < 3; k++) {
            const f = ((elapsed * 0.62 + k / 3) % 1);
            const wx = 1.16 + f * 0.55;
            const wr = 0.68 * (0.94 + 0.14 * f);
            const pm = proj(wx, cy, 0);
            items.push({
              z: pm.z - 2.65,
              draw: () => {
                ctx.save();
                ctx.strokeStyle = `rgba(13,148,136,${((1 - f) * 0.34 * enter).toFixed(3)})`;
                ctx.lineWidth = 1.3;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                for (let j = 0; j <= 32; j++) {
                  const a = (j / 32) * Math.PI * 2;
                  const p = proj(wx, cy + Math.cos(a) * wr, Math.sin(a) * wr);
                  if (j === 0) ctx.moveTo(p.sx, p.sy);
                  else ctx.lineTo(p.sx, p.sy);
                }
                ctx.stroke();
                ctx.restore();
              },
            });
          }
        }
      },
    },

    // NO.050 单馈变尺寸方片反射阵 — exact ref_050.jpg match: matte-black frame + emerald-green PCB + dense golden Fresnel-ring & corner square patches + 4 black struts + 4-bolt brass flange + PYRAMIDAL brass feed horn + coax cable!
    '050': {
      fieldMode: 'aperture',
      yaw0: 0.78,
      pitch0: -0.08,
      yawSwing: 0.22,
      swingRate: 0.52,
      dist: 4.68,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.24, 0, 1.28, 0.62, 0.05);
        const zFace = 0.44;
        const PCB_EMERALD = [16, 86, 52];

        // 1. Matte-black anodized square frame + deep emerald-green PCB substrate
        addPanelZ(items, proj, ctx, 2.14, 2.14, 0.50, 0.13, ABSORBER_BLK, 'rgba(15,23,42,0.65)', 0.44);
        addPanelZ(items, proj, ctx, 1.96, 1.96, 0.46, 0.05, PCB_EMERALD, 'rgba(10,54,32,0.60)', 0.36);

        const addGoldPatch = (px, py, sz) => {
          const h = sz * 0.5;
          addQuad(items, proj, ctx, [
            [px - h, py - h, zFace], [px + h, py - h, zFace],
            [px + h, py + h, zFace], [px - h, py + h, zFace],
          ], 'rgb(228,186,86)', 'rgba(138,98,26,0.42)', 0.4, -0.30);
        };

        // 2. Dense authentic golden reflectarray patch layout matching ref_050.jpg!
        // (a) Outer square perimeter border of 16x16 varied-size golden patches
        const edgeN = 15;
        for (let i = 0; i <= edgeN; i++) {
          const u = -0.87 + (i / edgeN) * 1.74;
          const szEdge = 0.072 + 0.016 * Math.cos((i / edgeN) * Math.PI * 2);
          addGoldPatch(u, 0.87, szEdge);
          addGoldPatch(u, -0.87, szEdge);
          if (i > 0 && i < edgeN) {
            addGoldPatch(-0.87, u, szEdge);
            addGoldPatch(0.87, u, szEdge);
          }
        }
        // (b) Dense corner square patch clusters (all 4 corners just inside the perimeter border)
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            const offsets = [
              [0.74, 0.74, 0.088], [0.62, 0.74, 0.080], [0.74, 0.62, 0.080],
              [0.51, 0.74, 0.064], [0.74, 0.51, 0.064], [0.62, 0.62, 0.072],
            ];
            for (const [ox, oy, sz] of offsets) addGoldPatch(sx * ox, sy * oy, sz);
          }
        }
        // (c) 5 Dense concentric circular Fresnel-zone rings of varied-size golden square patches!
        const fresnelRings = [
          { r: 0.22, n: 16, sz: 0.036 },
          { r: 0.33, n: 22, sz: 0.048 },
          { r: 0.45, n: 28, sz: 0.058 },
          { r: 0.58, n: 34, sz: 0.068 },
          { r: 0.72, n: 40, sz: 0.078 },
        ];
        for (const ring of fresnelRings) {
          for (let j = 0; j < ring.n; j++) {
            const a0 = (j / ring.n) * Math.PI * 2;
            const a1 = ((j + 1) / ring.n) * Math.PI * 2;
            const px = Math.cos(a0) * ring.r, py = Math.sin(a0) * ring.r;
            // Subtle phase-quantized patch-size variation around each Fresnel ring
            const sz = ring.sz * (0.88 + 0.24 * (0.5 + 0.5 * Math.cos(a0 * 4)));
            addGoldPatch(px, py, sz);
            addLine(items, proj, ctx,
              [px, py, zFace + 0.002],
              [Math.cos(a1) * ring.r, Math.sin(a1) * ring.r, zFace + 0.002],
              'rgba(214,174,78,0.45)', 0.6, -0.26);
          }
        }

        // 3. Complete translucent aperture E-field cleanly layered over the PCB (while keeping dense gold patches visible!)
        addRectApertureFieldZ(items, proj, ctx, 0, 0, 0.16, 1.92, 1.92, {
          nx: 11, ny: 11,
          ampFn: (u, v) => Math.max(0.14, 1 - 0.46 * (u * u + v * v) * 0.5),
          wt, arrowCols: 5, arrowRows: 5, polDir: [0, 1], alphaBase: 0.56, zBias: -1.65,
        });

        // 4. Foreground hardware (all zBias -2.14..-2.30 cleanly in front of the aperture field!)
        // 4 slim matte-black carbon struts from the 4 bezel corners converging to the square brass mounting flange
        const flangeZ = -1.04;
        for (const [cx, cy] of [[-0.99, -0.99], [0.99, -0.99], [0.99, 0.99], [-0.99, 0.99]]) {
          addLine(items, proj, ctx, [cx, cy, 0.46], [cx * 0.14, cy * 0.14, flangeZ], 'rgb(30,34,42)', 3.0, -2.16);
        }
        // Thick square brass mounting flange with 4 corner bolt holes
        addBox(items, proj, ctx, 0, 0, flangeZ, 0.34, 0.34, 0.08, BRASS_RAW, 'rgba(116,78,22,0.58)', -2.22);
        for (const [bx, by] of [[-0.11, -0.11], [0.11, -0.11], [0.11, 0.11], [-0.11, 0.11]]) {
          const bp = proj(bx, by, flangeZ - 0.045);
          items.push({ z: bp.z - 2.26, draw: () => drawSphere(ctx, bp, 0.022 * bp.s, [78, 52, 18]) });
        }
        // Narrow brass waveguide neck + PYRAMIDAL rectangular brass feed horn flaring toward PCB (+Z)!
        addBox(items, proj, ctx, 0, 0, flangeZ + 0.14, 0.11, 0.11, 0.22, BRASS_RAW, 'rgba(116,78,22,0.52)', -2.22);
        const zNeck = flangeZ + 0.24, zMouth = flangeZ + 0.56;
        const nC = [[-0.06, -0.06, zNeck], [0.06, -0.06, zNeck], [0.06, 0.06, zNeck], [-0.06, 0.06, zNeck]];
        const mC = [[-0.22, -0.18, zMouth], [0.22, -0.18, zMouth], [0.22, 0.18, zMouth], [-0.22, 0.18, zMouth]];
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          addShadedQuad(items, proj, ctx, [nC[i], nC[j], mC[j], mC[i]], BRASS_RAW, 'rgba(116,78,22,0.55)', 0.8, -2.24, 0.62, 1.18);
        }
        addQuad(items, proj, ctx, mC, 'rgb(96,64,18)', 'rgb(232,192,94)', 1.2, -2.25);
        // Gold SMA connector + black strain relief + braided tan coax cable extending behind flange (-Z)
        addLine(items, proj, ctx, [0, 0, flangeZ - 0.04], [0, 0, flangeZ - 0.18], 'rgb(212,170,76)', 4.8, -2.26);
        addLine(items, proj, ctx, [0, 0, flangeZ - 0.18], [0, 0, flangeZ - 0.34], 'rgb(30,34,42)', 3.6, -2.26);
        addLine(items, proj, ctx, [0, 0, flangeZ - 0.34], [0, -0.04, flangeZ - 0.64], 'rgb(206,178,150)', 2.4, -2.26);

        addWaveRingsZ(items, proj, ctx, -0.22, 0.92, 0.92, elapsed, 3, 1.0, -1);
      },
    },

    // NO.110 三层圆片透射阵天线 — REBUILT 3/4 SIDE VIEW (yaw0=-0.84): circular dark-green golden-dot PCB disc LEFT (-Z), conical brass feed horn RIGHT (+Z)!
    '110': {
      fieldMode: 'aperture',
      yaw0: -0.84,
      pitch0: -0.14,
      yawSwing: 0.24,
      swingRate: 0.52,
      dist: 4.65,
      render({ ctx, proj, items, elapsed, wt, enter }) {
        drawShadow(ctx, proj, 0, -1.24, 0, 1.24, 0.66, 0.05);
        // Conical gold feed horn on RIGHT (+Z) aiming left into the 3-layer circular PCB!
        addConicalHorn(items, proj, ctx, 1.46, 1.20, 0.84, 0.14, 0.30, 3, false, BRASS_RAW);
        if (enter > 0.02) {
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
            addLine(items, proj, ctx, [0, 0, 0.84], [Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0.08], `rgba(13,148,136,${(0.40 * enter).toFixed(3)})`, 1.2, 0.24);
          }
        }
        const Rdisc = 1.12;
        addCircCap(items, proj, ctx, 0, 0, 0.10, Rdisc, PCB_DARK, 'rgba(180,210,192,0.45)', 0.78);
        addCircCap(items, proj, ctx, 0, 0, 0.01, Rdisc, PCB_DARK, 'rgba(180,210,192,0.45)', 0.68);
        addCircCap(items, proj, ctx, 0, 0, -0.08, Rdisc, PCB_DARK, 'rgba(180,210,192,0.48)', 0.58);
        for (let ix = -5; ix <= 5; ix++) {
          for (let iy = -5; iy <= 5; iy++) {
            const x = ix * 0.18, y = iy * 0.18;
            if (Math.hypot(x, y) > Rdisc - 0.14) continue;
            const sz = 0.062 + 0.042 * (0.5 + 0.5 * Math.cos(Math.hypot(x, y) * 5.2));
            addQuad(items, proj, ctx,
              [[x - sz, y - sz, -0.10], [x + sz, y - sz, -0.10], [x + sz, y + sz, -0.10], [x - sz, y + sz, -0.10]],
              lambertRGB(BRASS_RAW, 0, 0, -1, 0.88, 1.14), 'rgba(120,82,20,0.45)', 0.4, -0.45);
          }
        }
        addCircApertureField(items, proj, ctx, {
          cz: -0.26, R: Rdisc * 0.94, nr: 8, nt: 28,
          ampFn: (rn) => Math.max(0.14, Math.cos(rn * Math.PI * 0.44)),
          wt, alphaBase: 0.62, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.48, 0.94, 0.94, elapsed, 3, 1.0, -1);
      },
    },

    // NO.111 四级介质菲涅耳透镜 (FZP) — REBUILT 3/4 SIDE VIEW (yaw0=+0.94): gold feed horn + black rail LEFT (+Z), white stepped Fresnel lens in black ring RIGHT (-Z)!
    '111': {
      fieldMode: 'aperture',
      yaw0: 0.94,
      pitch0: -0.14,
      yawSwing: 0.24,
      swingRate: 0.52,
      dist: 4.70,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.36, 0.42, 1.38, 0.70, 0.06);
        // Black optical rail bench + feed post + lens cradle
        addBox(items, proj, ctx, 0, -1.26, 0.52, 0.46, 0.12, 1.94, ABSORBER_BLK, 'rgba(15,23,42,0.58)', 0.34);
        addBox(items, proj, ctx, 0, -0.76, 1.24, 0.18, 0.92, 0.18, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addBox(items, proj, ctx, 0, -1.16, -0.16, 0.42, 0.22, 0.22, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addConicalHorn(items, proj, ctx, 1.48, 1.24, 0.90, 0.13, 0.27, 3, false, BRASS_RAW);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          addLine(items, proj, ctx, [Math.cos(a) * 0.26, Math.sin(a) * 0.26, 1.20], [Math.cos(a) * 1.18, Math.sin(a) * 1.18, -0.14], 'rgb(48,54,64)', 2.0, 0.12);
        }
        // Thick matte-black retaining ring around the white stepped Fresnel plate
        for (let i = 0; i < 32; i++) {
          const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
          addLine(items, proj, ctx, [Math.cos(a0) * 1.22, Math.sin(a0) * 1.22, -0.14], [Math.cos(a1) * 1.22, Math.sin(a1) * 1.22, -0.14], 'rgb(34,38,46)', 6.0, 0.08);
        }
        // Concentric white stepped PTFE Fresnel zone rings (clearly visible at enter=0!)
        const ringRadii = [1.16, 0.98, 0.78, 0.56, 0.34];
        for (let i = 0; i < ringRadii.length; i++) {
          const R = ringRadii[i];
          const zOff = (i % 2 === 0 ? -0.12 : -0.20);
          addCircCap(items, proj, ctx, 0, 0, zOff, R, i % 2 === 0 ? PTFE : [216, 222, 230], 'rgba(100,116,139,0.52)', 0.14 - i * 0.018);
        }
        addCircApertureField(items, proj, ctx, {
          cz: -0.28, R: 1.14, nr: 9, nt: 28,
          ampFn: (rn) => 0.28 + 0.68 * (0.55 + 0.45 * Math.cos(rn * Math.PI * 5.0)) * Math.max(0.25, 1 - 0.38 * rn * rn),
          wt, alphaBase: 0.68, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.52, 0.96, 0.96, elapsed, 3, 1.0, -1);
      },
    },

    // NO.112 充气式薄膜抛物面天线 — gleaming silver-mylar inflatable torus & dish LEFT (+Z) + black stand + gold feed RIGHT (-Z)!
    '112': {
      fieldMode: 'aperture',
      yaw0: 0.66,
      pitch0: -0.12,
      yawSwing: 0.24,
      swingRate: 0.52,
      dist: 4.60,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.42, 0.24, 1.28, 0.64, 0.06);
        addBox(items, proj, ctx, 0, -1.32, 0.24, 0.80, 0.14, 0.64, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.32);
        const R = 1.28;
        const segs = 36;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          const p0 = [Math.cos(a0) * R, Math.sin(a0) * R, 0.14];
          const p1 = [Math.cos(a1) * R, Math.sin(a1) * R, 0.14];
          addLine(items, proj, ctx, p0, p1, 'rgb(124,136,152)', 8.2, 0.08);
          addLine(items, proj, ctx, p0, p1, 'rgb(230,236,244)', 5.2, 0.05);
        }
        addDishShell(items, proj, ctx, { zVertex: 0.56, R: 1.24, depth: 0.42, baseRgb: [232, 238, 244], backRgb: [164, 176, 190], rimColor: 'rgb(148,163,184)' });
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.PI * 0.5;
          addLine(items, proj, ctx, [Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.14], [0, 0, -0.72], 'rgb(156,168,182)', 2.4, -2.12);
        }
        addBox(items, proj, ctx, 0, 0, -0.74, 0.24, 0.24, 0.24, BRASS_RAW, 'rgba(116,78,22,0.55)', -2.20);
        addCircApertureField(items, proj, ctx, {
          cz: 0.0, R: 1.20, innerR: 0.18, nr: 7, nt: 28,
          ampFn: (rn) => Math.max(0.18, 1 - 0.56 * rn * rn),
          wt, cpMode: true, alphaBase: 0.68, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.92, 1.00, 1.00, elapsed, 3, 1.0, -1);
      },
    },

    // NO.123 短背射天线 (Short Backfire Cavity-Reflector, SBA) — REBUILT 3/4 view looking cleanly into brushed-silver bowl + 3 silver radial struts + black bottom-left foot!
    '123': {
      fieldMode: 'aperture',
      yaw0: -0.34,
      pitch0: -0.38,
      yawSwing: 0.26,
      swingRate: 0.52,
      dist: 4.35,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.16, 0, 1.18, 0.56, 0.05);
        // Dark circular pedestal foot protruding at bottom-left rear (exact cover!)
        addCircCap(items, proj, ctx, -0.44, -0.82, 0.56, 0.36, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.34);
        addLine(items, proj, ctx, [-0.44, -0.82, 0.56], [-0.10, -0.16, 0.34], 'rgb(44,50,60)', 6.0, 0.28);

        // Main circular brushed-silver reflector bowl backplate + shallow cylindrical rim wall
        const R = 1.16;
        addCircCap(items, proj, ctx, 0, 0, 0.34, R, ALU_LIGHT, 'rgba(71,85,105,0.42)', 0.22);
        const nt = 32;
        for (let i = 0; i < nt; i++) {
          const a0 = (i / nt) * Math.PI * 2, a1 = ((i + 1) / nt) * Math.PI * 2;
          addShadedQuad(items, proj, ctx, [
            [Math.cos(a0) * R, Math.sin(a0) * R, 0.34],
            [Math.cos(a1) * R, Math.sin(a1) * R, 0.34],
            [Math.cos(a1) * R, Math.sin(a1) * R, -0.22],
            [Math.cos(a0) * R, Math.sin(a0) * R, -0.22],
          ], ALU, 'rgba(71,85,105,0.22)', 0.45, 0.14);
        }
        // Crisp bright aluminum rim lip
        for (let i = 0; i < nt; i++) {
          const a0 = (i / nt) * Math.PI * 2, a1 = ((i + 1) / nt) * Math.PI * 2;
          addLine(items, proj, ctx, [Math.cos(a0) * R, Math.sin(a0) * R, -0.22], [Math.cos(a1) * R, Math.sin(a1) * R, -0.22], 'rgb(206,214,224)', 2.4, 0.04);
        }
        // 3 clean brushed-silver radial struts meeting central sub-reflector disc (exact cover!)
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 + 0.52;
          addLine(items, proj, ctx, [Math.cos(a) * (R - 0.04), Math.sin(a) * (R - 0.04), -0.06], [0, 0, -0.26], 'rgb(186,196,208)', 2.6, -2.12);
        }
        addLine(items, proj, ctx, [0, 0, 0.34], [0, 0, -0.26], 'rgb(148,158,172)', 3.2, -2.08);
        addCircCap(items, proj, ctx, 0, 0, -0.28, 0.24, ALU_LIGHT, 'rgba(71,85,105,0.55)', -2.20);

        // Luminous annular resonant cavity aperture field blooming as enter->1
        addCircApertureField(items, proj, ctx, {
          cz: -0.22, R: R * 0.96, innerR: 0.28, nr: 6, nt: 28,
          ampFn: (rn) => Math.max(0.24, Math.sin(((rn - 0.22) / 0.78) * Math.PI * 0.92 + 0.15)),
          wt, alphaBase: 0.74, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.44, 0.94, 0.94, elapsed, 3, 1.0, -1);
      },
    },

    // NO.125 平面出射双曲面透镜 — REBUILT 3/4 SIDE VIEW (yaw0=+0.96): gold feed horn on black optical rail LEFT (+Z), thick white convex PTFE lens in black ring RIGHT (-Z)!
    '125': {
      fieldMode: 'aperture',
      yaw0: 0.96,
      pitch0: -0.16,
      yawSwing: 0.24,
      swingRate: 0.52,
      dist: 4.75,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.36, 0.42, 1.42, 0.68, 0.06);
        // Long sleek matte-black optical rail bench + sliding feed/lens mounts
        addBox(items, proj, ctx, 0, -1.26, 0.48, 0.44, 0.14, 2.08, ABSORBER_BLK, 'rgba(15,23,42,0.58)', 0.34);
        addBox(items, proj, ctx, 0, -0.76, 1.24, 0.16, 0.92, 0.16, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        addBox(items, proj, ctx, 0, -1.16, -0.22, 0.42, 0.24, 0.22, ABSORBER_BLK, 'rgba(15,23,42,0.55)', 0.28);
        // Gold conical feed horn on the LEFT (+Z)
        addConicalHorn(items, proj, ctx, 1.50, 1.26, 0.90, 0.13, 0.27, 3, false, BRASS_RAW);
        // Thick convex white PTFE hyperbolic lens on the RIGHT (-Z)
        const R = 1.12, nr = 6, nt = 26;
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
            ], PTFE, 'rgba(148,163,184,0.22)', 0.4, 0.18, 0.84, 1.06);
          }
        }
        // Flat white exit face of dielectric lens (visible cleanly at enter=0!)
        addCircCap(items, proj, ctx, 0, 0, -0.22, R, PTFE, 'rgba(148,163,184,0.42)', 0.10);
        // Thick black circular lens holder ring
        for (let it = 0; it < nt; it++) {
          const t0 = (it / nt) * Math.PI * 2, t1 = ((it + 1) / nt) * Math.PI * 2;
          addLine(items, proj, ctx,
            [Math.cos(t0) * (R + 0.04), Math.sin(t0) * (R + 0.04), -0.20],
            [Math.cos(t1) * (R + 0.04), Math.sin(t1) * (R + 0.04), -0.20],
            'rgb(34,38,46)', 6.0, 0.02);
        }
        addCircApertureField(items, proj, ctx, {
          cz: -0.28, R: R * 0.96, nr: 8, nt: 26,
          ampFn: (rn) => Math.max(0.14, Math.cos(rn * Math.PI * 0.46)),
          wt, alphaBase: 0.74, polAngle: Math.PI * 0.5, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.46, 0.94, 0.94, elapsed, 3, 1.0, -1);
      },
    },

    // NO.165 赫兹 1888 火花隙偶极子与锌板抛物柱面天线 — upright zinc sheet framed by dark walnut arch rails facing RIGHT-FRONT + brass spark-gap dipole!
    '165': {
      fieldMode: 'aperture',
      yaw0: 0.30,
      pitch0: -0.06,
      yawSwing: 0.26,
      swingRate: 0.52,
      dist: 4.50,
      render({ ctx, proj, items, elapsed, wt }) {
        drawShadow(ctx, proj, 0, -1.24, 0, 1.24, 0.72, 0.06);
        const nx = 14, ny = 8;
        const Wd = 1.56, Ht = 1.98;
        for (let ix = 0; ix < nx; ix++) {
          const u0 = (ix / nx) * 2 - 1, u1 = ((ix + 1) / nx) * 2 - 1;
          const x0 = u0 * Wd * 0.5, x1 = u1 * Wd * 0.5;
          const z0 = 0.60 - 0.74 * u0 * u0, z1 = 0.60 - 0.74 * u1 * u1;
          for (let iy = 0; iy < ny; iy++) {
            const y0 = -Ht * 0.5 + (Ht * iy) / ny;
            const y1 = -Ht * 0.5 + (Ht * (iy + 1)) / ny;
            addShadedQuad(items, proj, ctx,
              [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]],
              ZINC, 'rgba(51,65,85,0.28)', 0.45, 0.14, 0.58, 1.12);
          }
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
        for (const sx of [-Wd * 0.5 - 0.04, Wd * 0.5 + 0.04]) {
          addBox(items, proj, ctx, sx, -0.06, -0.14, 0.10, Ht + 0.34, 0.12, WOOD_DARK, 'rgba(58,34,18,0.55)', 0.06);
        }
        addBox(items, proj, ctx, 0, -Ht * 0.5 - 0.14, 0.60, 0.12, 0.24, 0.12, WOOD_DARK, 'rgba(58,34,18,0.55)', 0.18);

        addLine(items, proj, ctx, [0, -0.46, 0.08], [0, -0.06, 0.08], 'rgb(180,124,52)', 4.8, -2.14);
        addLine(items, proj, ctx, [0, 0.06, 0.08], [0, 0.46, 0.08], 'rgb(180,124,52)', 4.8, -2.14);
        const topBall = proj(0, 0.50, 0.08), botBall = proj(0, -0.50, 0.08);
        items.push({ z: topBall.z - 2.20, draw: () => drawSphere(ctx, topBall, 0.095 * topBall.s, BRASS) });
        items.push({ z: botBall.z - 2.20, draw: () => drawSphere(ctx, botBall, 0.095 * botBall.s, BRASS) });

        addRectApertureFieldZ(items, proj, ctx, 0, 0, -0.22, Wd * 0.92, Ht * 0.90, {
          nx: 12, ny: 10,
          ampFn: (u, v) => Math.max(0.08, Math.cos(u * Math.PI * 0.46) * (0.42 + 0.58 * Math.cos(v * Math.PI * 0.44))),
          wt, arrowCols: 5, arrowRows: 3, polDir: [0, 1], alphaBase: 0.70, zBias: -1.65,
        });
        addWaveRingsZ(items, proj, ctx, -0.42, 0.76, 0.92, elapsed, 3, 1.0, -1);
      },
    },
  };

  // Enforce gentle small-arc sway across EVERY unidirectional / aperture antenna scene (never 360° spin!)
  for (const cfg of Object.values(APERTURE_SCENES)) {
    if (!cfg.yawSwing) cfg.yawSwing = 0.25;
    if (!cfg.swingRate) cfg.swingRate = 0.52;
    delete cfg.spinRate;
  }

  window.__registerAntenna3DScenes(APERTURE_SCENES);
})();
