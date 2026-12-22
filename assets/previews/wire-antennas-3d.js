// Lightweight single-instance real-time 3D hover preview engine for all 16 antennas
// in "01 经典线天线" (Scheme B). Zero external dependencies; starts RAF only while
// hovered and disposes cleanly on pointer leave.
(function () {
  // Inject subtle resting micro-glint keyframes once (ultra-restrained museum cue)
  if (typeof document !== 'undefined' && !document.getElementById('wire-3d-glint-style')) {
    const style = document.createElement('style');
    style.id = 'wire-3d-glint-style';
    style.textContent = `
      @keyframes wire3dGlint {
        0%, 100% { opacity: 0.16; transform: scale(0.94); }
        50% { opacity: 0.42; transform: scale(1.06); }
      }
      .wire3d-glint {
        animation: wire3dGlint 5.6s ease-in-out infinite;
        transform-origin: center;
      }
    `;
    document.head.appendChild(style);
  }

  let _enter = 1;
  let _metalRgb = null;

  function mixRgb(a, b, t) {
    const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
    ];
  }

  function rawHeatColor(t) {
    t = Math.max(0, Math.min(1, t));
    const stops = [
      [0.00, [20, 68, 212]],
      [0.25, [10, 152, 224]],
      [0.50, [26, 186, 118]],
      [0.75, [242, 198, 28]],
      [1.00, [226, 48, 38]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (t >= t0 && t <= t1) {
        const f = (t - t0) / (t1 - t0);
        return [
          Math.round(c0[0] + (c1[0] - c0[0]) * f),
          Math.round(c0[1] + (c1[1] - c0[1]) * f),
          Math.round(c0[2] + (c1[2] - c0[2]) * f),
        ];
      }
    }
    return [226, 48, 38];
  }

  function heatColor(t) {
    const h = rawHeatColor(t);
    if (_metalRgb && _enter < 0.999) return mixRgb(_metalRgb, h, _enter);
    return h;
  }

  function shade([r, g, b], k) {
    const c = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return `rgb(${c(r * k)},${c(g * k)},${c(b * k)})`;
  }

  function drawArrow(ctx, p1, p2, dir, alpha, scale) {
    const a = (alpha || 0) * _enter;
    if (a < 0.05) return;
    const mx0 = (p1.sx + p2.sx) * 0.5;
    const my0 = (p1.sy + p2.sy) * 0.5;
    const dx = (p2.sx - p1.sx) * dir;
    const dy = (p2.sy - p1.sy) * dir;
    const len = Math.hypot(dx, dy);
    if (len < 1.2) return;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;
    const sz = scale || 1;
    const arm = 5.0 * sz;
    const head = 5.2 * sz;
    const wing = 3.0 * sz;
    ctx.save();
    ctx.globalAlpha = Math.min(0.96, a);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(mx0 - ux * arm, my0 - uy * arm);
    ctx.lineTo(mx0 + ux * arm, my0 + uy * arm);
    ctx.moveTo(mx0 + ux * arm - ux * head + px * wing, my0 + uy * arm - uy * head + py * wing);
    ctx.lineTo(mx0 + ux * arm, my0 + uy * arm);
    ctx.lineTo(mx0 + ux * arm - ux * head - px * wing, my0 + uy * arm - uy * head - py * wing);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.lineWidth = 3.0 * sz;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.75 * sz;
    ctx.stroke();
    ctx.restore();
  }

  function drawTubeSeg(ctx, p1, p2, rPx, rgb) {
    const dx = p2.sx - p1.sx;
    const dy = p2.sy - p1.sy;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const cx = (p1.sx + p2.sx) * 0.5;
    const cy = (p1.sy + p2.sy) * 0.5;
    const r = Math.max(1.2, rPx);
    const g = ctx.createLinearGradient(cx - nx * r, cy - ny * r, cx + nx * r, cy + ny * r);
    g.addColorStop(0.0, shade(rgb, 1.24));
    g.addColorStop(0.32, shade(rgb, 1.06));
    g.addColorStop(0.76, shade(rgb, 0.72));
    g.addColorStop(1.0, shade(rgb, 0.54));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.strokeStyle = g;
    ctx.lineWidth = Math.max(1.8, r * 2);
    ctx.stroke();
  }

  function drawSphere(ctx, p, rPx, rgb) {
    const r = Math.max(2, rPx);
    const g = ctx.createRadialGradient(p.sx - r * 0.32, p.sy - r * 0.34, r * 0.08, p.sx, p.sy, r);
    g.addColorStop(0.0, shade(rgb, 1.45));
    g.addColorStop(0.45, shade(rgb, 1.02));
    g.addColorStop(0.85, shade(rgb, 0.62));
    g.addColorStop(1.0, shade(rgb, 0.42));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawShadow(ctx, proj, W, y, rScale) {
    ctx.save();
    const sc = proj(0, y, 0);
    ctx.translate(sc.sx, sc.sy);
    ctx.scale(1, 0.22);
    const R = W * (rScale || 0.32);
    const sg = ctx.createRadialGradient(0, 0, 8, 0, 0, R);
    sg.addColorStop(0, 'rgba(15, 23, 42, 0.10)');
    sg.addColorStop(0.55, 'rgba(15, 23, 42, 0.035)');
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEllipseRing(ctx, proj, fn, segs, color, lw, dash) {
    if (_enter < 0.02) return;
    ctx.save();
    ctx.globalAlpha = _enter;
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1.3;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const [x, y, z] = fn(a);
      const pt = proj(x, y, z);
      if (i === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPolylineTube(ctx, items, proj, pts, rTube, getRgb, arrowIndices, getArrowDir, getArrowAlpha, arrowScale) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (!a || !b) continue;
      const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
      const rgb = getRgb(i, pts.length - 1);
      items.push({
        z: mid.z,
        draw: () => {
          const p1 = proj(a[0], a[1], a[2]);
          const p2 = proj(b[0], b[1], b[2]);
          drawTubeSeg(ctx, p1, p2, rTube * ((p1.s + p2.s) * 0.5), rgb);
        },
      });
    }
    if (arrowIndices) {
      for (const idx of arrowIndices) {
        if (idx < 0 || idx >= pts.length - 1) continue;
        const i0 = Math.max(0, idx - 1);
        const i1 = Math.min(pts.length - 1, idx + 1);
        const a = pts[i0];
        const b = pts[i1];
        const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
        const dir = getArrowDir(idx);
        const alpha = getArrowAlpha(idx);
        items.push({
          z: mid.z - 0.06,
          draw: () => drawArrow(ctx, proj(a[0], a[1], a[2]), proj(b[0], b[1], b[2]), dir, alpha, arrowScale),
        });
      }
    }
  }

  function drawHubBox(ctx, proj, pos, w, h, rgb, screws, dotPulse) {
    const bp = proj(pos[0], pos[1], pos[2]);
    const s = bp.s;
    const bw = w * s;
    const bh = h * s;
    ctx.fillStyle = rgb || '#272f3b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(bp.sx - bw * 0.5, bp.sy - bh * 0.5, bw, bh, Math.max(2.5, 0.025 * s));
    ctx.fill();
    ctx.stroke();
    if (screws) {
      for (const off of [-w * 0.28, w * 0.28]) {
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(bp.sx + off * s, bp.sy - h * 0.2 * s, Math.max(1.9, 0.024 * s), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    if (dotPulse !== undefined) {
      ctx.fillStyle = `rgba(244, 63, 94, ${Math.max(0.25, Math.min(1, dotPulse)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bp.sx, bp.sy + (screws ? h * 0.2 : 0) * s, Math.max(1.8, 0.022 * s), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDiscPlate(ctx, proj, cx, cy, cz, r, fill, stroke, segs) {
    segs = segs || 36;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const pt = proj(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r);
      if (i === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  const STEEL = [148, 163, 184];
  const DARK_METAL = [71, 85, 105];
  const BRASS = [196, 152, 68];
  const COPPER = [196, 114, 64];
  const GOLD = [212, 168, 66];
  const FERRITE = [51, 65, 85];

  function addLine(items, proj, ctx, a, b, rTube, rgb, zBias) {
    const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
    items.push({
      z: mid.z + (zBias || 0),
      draw: () => {
        const p1 = proj(a[0], a[1], a[2]);
        const p2 = proj(b[0], b[1], b[2]);
        drawTubeSeg(ctx, p1, p2, rTube * ((p1.s + p2.s) * 0.5), rgb);
      },
    });
  }

  function addPoly3D(items, proj, ctx, pts, fill, stroke, lw, zBias, cullBack) {
    const ps = pts.map((p) => proj(p[0], p[1], p[2]));
    if (cullBack && ps.length >= 3) {
      const cross = (ps[1].sx - ps[0].sx) * (ps[2].sy - ps[0].sy) - (ps[1].sy - ps[0].sy) * (ps[2].sx - ps[0].sx);
      if (cross >= 0) return;
    }
    let zAvg = 0;
    for (const p of ps) zAvg += p.z;
    zAvg /= ps.length;
    items.push({
      z: zAvg + (zBias || 0),
      draw: () => {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < ps.length; i++) {
          if (i === 0) ctx.moveTo(ps[i].sx, ps[i].sy);
          else ctx.lineTo(ps[i].sx, ps[i].sy);
        }
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw || 0.9;
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.restore();
      },
    });
  }

  function addBox3D(items, proj, ctx, x0, x1, y0, y1, z0, z1, colors, stroke, zBias) {
    const faces = [
      { pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], c: colors.front },
      { pts: [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], c: colors.back || colors.front },
      { pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c: colors.top },
      { pts: [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], c: colors.bottom || colors.side },
      { pts: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], c: colors.right || colors.side },
      { pts: [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], c: colors.left || colors.side },
    ];
    for (const f of faces) {
      addPoly3D(items, proj, ctx, f.pts, f.c, stroke, 0.85, zBias, true);
    }
  }

  // Per-antenna 3D scene builders
  const SCENES = {
    // NO.001 赫兹电基本振子 — uniform current + brass end-loading spheres
    '001': {
      yaw0: 0.02, pitch0: 0.02, dist: 4.35, shadowY: -0.72, metalRgb: BRASS,
      render({ ctx, proj, items, elapsed, wt, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.72, 0.30);
        // Broadside E-field rings (zero along X axis)
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.52 + wi * 0.5) % 1;
          const ry = 0.32 + wp * 0.92;
          const rz = 0.32 + wp * 0.92;
          const alpha = Math.sin(wp * Math.PI) * 0.24;
          drawEllipseRing(ctx, proj, (a) => [0, Math.cos(a) * ry, Math.sin(a) * rz], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const halfLen = 0.92;
        const rTube = 0.044;
        const uRgb = heatColor(0.95 * colorEnv);
        // Left & right short arms separated by central spark gap
        for (const side of [-1, 1]) {
          const segs = 10;
          for (let i = 0; i < segs; i++) {
            const x0 = side * (0.08 + (i / segs) * (halfLen - 0.08));
            const x1 = side * (0.08 + ((i + 1) / segs) * (halfLen - 0.08));
            addLine(items, proj, ctx, [x0, 0, 0], [x1, 0, 0], rTube, uRgb);
          }
          // Uniform current arrows pointing same direction along both arms
          const ax = side * 0.52;
          const mid = proj(ax, 0, 0);
          items.push({
            z: mid.z - 0.07,
            draw: () => drawArrow(ctx, proj(ax - 0.16, 0, 0), proj(ax + 0.16, 0, 0), inst >= 0 ? 1 : -1, 0.38 + 0.85 * Math.abs(inst)),
          });
          // Small inner spark-gap beads
          const bIn = proj(side * 0.09, 0, 0);
          items.push({ z: bIn.z - 0.01, draw: () => drawSphere(ctx, bIn, 0.052 * bIn.s, BRASS) });
          // Brass end-loading capacitive sphere
          const sp = proj(side * (halfLen + 0.20), 0, 0);
          items.push({
            z: sp.z,
            draw: () => drawSphere(ctx, sp, 0.24 * sp.s, BRASS),
          });
        }
        // Central spark glow (blooms in cleanly with enter)
        if (enter > 0.04) {
          const gp = proj(0, 0, 0);
          items.push({
            z: gp.z - 0.05,
            draw: () => {
              const r = (0.065 + 0.03 * Math.abs(inst)) * gp.s;
              const g = ctx.createRadialGradient(gp.sx, gp.sy, 0, gp.sx, gp.sy, r * 2.2);
              g.addColorStop(0, `rgba(255, 250, 220, ${((0.55 + 0.45 * Math.abs(inst)) * enter).toFixed(2)})`);
              g.addColorStop(0.45, `rgba(245, 158, 11, ${((0.40 + 0.45 * Math.abs(inst)) * enter).toFixed(2)})`);
              g.addColorStop(1, 'rgba(245, 158, 11, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(gp.sx, gp.sy, r * 2.2, 0, Math.PI * 2);
              ctx.fill();
            },
          });
        }
      },
    },

    // NO.002 中心馈电半波振子 — sinusoidal standing wave + center coax balun
    '002': {
      yaw0: 0.02, pitch0: 0.02, dist: 4.35, shadowY: -0.78, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.55 + wi * 0.5) % 1;
          const r = 0.28 + wp * 1.08;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, Math.cos(a) * r, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const halfSpan = 1.48;
        const segs = 28;
        for (let i = 0; i < segs; i++) {
          const u0 = -1 + (2 * i) / segs;
          const u1 = -1 + (2 * (i + 1)) / segs;
          const um = (u0 + u1) * 0.5;
          if (Math.abs(um) < 0.05) continue;
          const mag = Math.cos(Math.PI * 0.49 * um);
          const rgb = heatColor(Math.abs(mag) * colorEnv);
          addLine(items, proj, ctx, [u0 * halfSpan, 0.1, 0], [u1 * halfSpan, 0.1, 0], 0.052, rgb);
        }
        for (const tu of [-0.68, -0.34, 0.34, 0.68]) {
          const mag = Math.cos(Math.PI * 0.49 * tu);
          const mid = proj(tu * halfSpan, 0.1, 0);
          items.push({
            z: mid.z - 0.06,
            draw: () => drawArrow(ctx, proj((tu - 0.11) * halfSpan, 0.1, 0), proj((tu + 0.11) * halfSpan, 0.1, 0), inst >= 0 ? 1 : -1, Math.abs(mag) * (0.35 + 0.85 * Math.abs(inst))),
          });
        }
        // Feed insulator + vertical coax stem + brass SMA connector at bottom
        addLine(items, proj, ctx, [0, 0.02, 0], [0, -0.66, 0], 0.042, BRASS, 0.02);
        addLine(items, proj, ctx, [0, -0.60, 0], [0, -0.74, 0], 0.068, GOLD, 0.01);
        const hub = proj(0, 0.1, 0);
        items.push({
          z: hub.z - 0.08,
          draw: () => drawHubBox(ctx, proj, [0, 0.1, 0], 0.28, 0.24, '#cbd5e1', false, enter > 0.15 ? (0.55 + 0.45 * Math.abs(inst)) * enter : undefined),
        });
      },
    },

    // NO.003 折合半波振子 — exact verified flagship design
    '003': {
      yaw0: 0.02, pitch0: 0.02, dist: 4.35, shadowY: -0.78, metalRgb: STEEL,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.78, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.55 + wi * 0.5) % 1;
          const rz = 0.28 + wp * 1.15;
          const rx = 0.55 + wp * 0.85;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * rx, 0, Math.sin(a) * rz], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.4, [4, 5]);
        }
        const halfSpan = 1.42;
        const halfGap = 0.185;
        const segs = 28;
        const rTube = 0.046;
        for (const yOff of [halfGap, -halfGap]) {
          for (let i = 0; i < segs; i++) {
            const u0 = -1 + (2 * i) / segs;
            const u1 = -1 + (2 * (i + 1)) / segs;
            if (yOff < 0 && Math.abs((u0 + u1) * 0.5) * halfSpan < 0.06) continue;
            const mag = Math.cos(Math.PI * 0.45 * ((u0 + u1) * 0.5));
            const rgb = heatColor((Math.abs(mag) * colorEnv) / 0.90);
            addLine(items, proj, ctx, [u0 * halfSpan, yOff, 0], [u1 * halfSpan, yOff, 0], rTube, rgb);
          }
          for (const tu of [-0.66, -0.32, 0.0, 0.32, 0.66]) {
            if (yOff < 0 && Math.abs(tu) < 0.12) continue;
            const mag = Math.cos(Math.PI * 0.45 * tu);
            const mid = proj(tu * halfSpan, yOff, 0);
            items.push({
              z: mid.z - 0.06,
              draw: () => drawArrow(ctx, proj((tu - 0.11) * halfSpan, yOff, 0), proj((tu + 0.11) * halfSpan, yOff, 0), mag * inst >= 0 ? 1 : -1, Math.abs(mag) * (0.35 + 0.85 * Math.abs(inst))),
            });
          }
        }
        for (const side of [-1, 1]) {
          const bSegs = 14;
          for (let i = 0; i < bSegs; i++) {
            const a0 = -Math.PI * 0.5 + (i / bSegs) * Math.PI;
            const a1 = -Math.PI * 0.5 + ((i + 1) / bSegs) * Math.PI;
            const x0 = side * (halfSpan + Math.cos(a0) * halfGap);
            const y0 = Math.sin(a0) * halfGap;
            const x1 = side * (halfSpan + Math.cos(a1) * halfGap);
            const y1 = Math.sin(a1) * halfGap;
            const rgb = heatColor((0.156 * colorEnv) / 0.90);
            addLine(items, proj, ctx, [x0, y0, 0], [x1, y1, 0], rTube, rgb);
          }
          const midB = proj(side * (halfSpan + halfGap), 0, 0);
          items.push({
            z: midB.z - 0.06,
            draw: () => drawArrow(ctx, proj(side * (halfSpan + halfGap), -0.08, 0), proj(side * (halfSpan + halfGap), 0.08, 0), (side > 0 ? -1 : 1) * (inst >= 0 ? 1 : -1), 0.24 + 0.52 * Math.abs(inst)),
          });
        }
        for (const fx of [-0.048, 0.048]) {
          addLine(items, proj, ctx, [fx, -0.32, 0], [fx, -0.66, 0], 0.018, STEEL, 0.01);
        }
        const bp = proj(0, -halfGap - 0.055, 0);
        items.push({
          z: bp.z - 0.08,
          draw: () => drawHubBox(ctx, proj, [0, -halfGap - 0.055, 0], 0.25, 0.22, '#272f3b', true, 0.65 + 0.35 * Math.abs(inst)),
        });
      },
    },

    // NO.004 四斜地网垂直单极子 — vertical whip + 4 sloping 45° ground radials + square base plate
    '004': {
      yaw0: 0.08, pitch0: 0.04, dist: 4.35, shadowY: -0.92, metalRgb: STEEL,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.92, 0.34);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.55 + wi * 0.5) % 1;
          const r = 0.38 + wp * 1.15;
          const alpha = Math.sin(wp * Math.PI) * 0.20;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, -0.10, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const yHub = -0.16;
        const whipLen = 1.26;
        const segs = 18;
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs;
          const u1 = (i + 1) / segs;
          const mag = Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
          const rgb = heatColor(Math.abs(mag) * colorEnv);
          addLine(items, proj, ctx, [0, yHub + u0 * whipLen, 0], [0, yHub + u1 * whipLen, 0], 0.036, rgb);
        }
        for (const tu of [0.24, 0.54]) {
          const mid = proj(0, yHub + tu * whipLen, 0);
          items.push({
            z: mid.z - 0.06,
            draw: () => drawArrow(ctx, proj(0, yHub + (tu - 0.1) * whipLen, 0), proj(0, yHub + (tu + 0.1) * whipLen, 0), inst >= 0 ? 1 : -1, Math.cos(Math.PI * 0.48 * tu) * (0.38 + 0.8 * Math.abs(inst))),
          });
        }
        // 4 downward-sloping 45° ground radials (each carries ~1/4 current)
        const radLen = 1.04;
        for (let k = 0; k < 4; k++) {
          const ang = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
          const dx = Math.cos(ang);
          const dz = Math.sin(ang);
          const rSegs = 10;
          for (let i = 0; i < rSegs; i++) {
            const u0 = i / rSegs;
            const u1 = (i + 1) / rSegs;
            const mag = 0.58 * Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
            const rgb = heatColor(Math.abs(mag) * colorEnv);
            addLine(
              items, proj, ctx,
              [dx * radLen * 0.72 * u0, yHub - radLen * 0.62 * u0, dz * radLen * 0.72 * u0],
              [dx * radLen * 0.72 * u1, yHub - radLen * 0.62 * u1, dz * radLen * 0.72 * u1],
              0.025, rgb
            );
          }
          const midR = proj(dx * radLen * 0.34, yHub - radLen * 0.29, dz * radLen * 0.34);
          items.push({
            z: midR.z - 0.05,
            draw: () => drawArrow(
              ctx,
              proj(dx * radLen * 0.22, yHub - radLen * 0.19, dz * radLen * 0.22),
              proj(dx * radLen * 0.48, yHub - radLen * 0.41, dz * radLen * 0.48),
              inst >= 0 ? -1 : 1,
              0.30 + 0.55 * Math.abs(inst),
              0.82
            ),
          });
        }
        addLine(items, proj, ctx, [0, yHub - 0.08, 0], [0, -0.86, 0], 0.028, STEEL, 0.02);
        // Square metallic base plate matching cover photo
        addLine(items, proj, ctx, [-0.24, -0.88, 0], [0.24, -0.88, 0], 0.028, [186, 196, 208], 0.03);
        const hub = proj(0, yHub, 0);
        items.push({ z: hub.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, yHub, 0], 0.19, 0.15, '#94a3b8', false, enter > 0.15 ? (0.6 + 0.4 * Math.abs(inst)) * enter : undefined) });
      },
    },

    // NO.005 同轴套筒偶极子 — thin upper whip + thicker lower coaxial sleeve skirt + circular base flange
    '005': {
      yaw0: 0.02, pitch0: 0.02, dist: 4.15, shadowY: -1.04, metalRgb: STEEL,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.04, 0.24);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.55 + wi * 0.5) % 1;
          const r = 0.28 + wp * 1.15;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.02, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const halfL = 0.96;
        const segs = 16;
        // Upper thin whip
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs;
          const u1 = (i + 1) / segs;
          const mag = Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
          addLine(items, proj, ctx, [0, 0.07 + u0 * halfL, 0], [0, 0.07 + u1 * halfL, 0], 0.036, heatColor(Math.abs(mag) * colorEnv));
        }
        // Lower thick hollow metallic sleeve skirt
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs;
          const u1 = (i + 1) / segs;
          const mag = Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
          addLine(items, proj, ctx, [0, -0.07 - u0 * halfL * 0.88, 0], [0, -0.07 - u1 * halfL * 0.88, 0], 0.115, heatColor(Math.abs(mag) * colorEnv));
        }
        // Arrows showing continuous dipole phase across gap
        for (const ty of [0.40, 0.72, -0.38, -0.68]) {
          const mag = Math.cos(Math.PI * 0.48 * Math.min(1, Math.abs(ty)));
          const mid = proj(0, ty, 0);
          items.push({
            z: mid.z - 0.14,
            draw: () => drawArrow(ctx, proj(0, ty - 0.12, 0), proj(0, ty + 0.12, 0), inst >= 0 ? 1 : -1, Math.abs(mag) * (0.36 + 0.85 * Math.abs(inst))),
          });
        }
        // Thin white PTFE insulator collar + brushed circular mounting flange & brass SMA nut
        addLine(items, proj, ctx, [0, -0.06, 0], [0, 0.06, 0], 0.068, [226, 232, 240], -0.02);
        addLine(items, proj, ctx, [0, -0.90, 0], [0, -1.04, 0], 0.055, GOLD, 0.03);
        const fl5 = proj(0, -0.96, 0);
        items.push({ z: fl5.z + 0.02, draw: () => drawDiscPlate(ctx, proj, 0, -0.96, 0, 0.22, 'rgba(203,213,225,0.95)', '#64748b', 24) });
      },
    },

    // NO.006 经典八木—宇田引向阵 — cover-aligned orientation (directors bottom-right, thick vertical silver mast)
    '006': {
      yaw0: -0.62, pitch0: -0.14, dist: 4.55, shadowY: -0.82, metalRgb: STEEL,
      render({ ctx, proj, items, elapsed, wt, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.82, 0.36);
        // End-fire traveling wave arcs propagating toward +z (directors side)
        if (enter > 0.04) {
          for (let wi = 0; wi < 3; wi++) {
            const wp = (elapsed * 0.65 + wi / 3) % 1;
            const zArc = 0.65 + wp * 1.45;
            const wArc = 0.35 + wp * 0.85;
            const alpha = Math.sin(wp * Math.PI) * 0.28 * enter;
            ctx.save();
            ctx.strokeStyle = `rgba(15, 118, 110, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let i = -14; i <= 14; i++) {
              const a = (i / 14) * 0.92;
              const pt = proj(Math.sin(a) * wArc, 0.16, zArc + Math.cos(a) * 0.34 - 0.34);
              if (i === -14) ctx.moveTo(pt.sx, pt.sy);
              else ctx.lineTo(pt.sx, pt.sy);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        // Smooth longitudinal boom & thicker vertical silver mounting mast matching cover
        addLine(items, proj, ctx, [0, 0.16, -1.28], [0, 0.16, 1.38], 0.036, STEEL, 0.04);
        addLine(items, proj, ctx, [0, 0.16, -0.45], [0, -0.86, -0.45], 0.058, [186, 196, 208], 0.05);
        // [zPos, halfWidth, amp, phaseLag]
        const elems = [
          [-1.18, 1.18, 0.72, 2.72, false], // Reflector
          [-0.58, 1.06, 1.00, 0.00, true],  // Driven folded-style element
          [0.02, 0.92, 0.86, -1.05, false], // D1
          [0.48, 0.86, 0.76, -1.95, false], // D2
          [0.92, 0.82, 0.68, -2.85, false], // D3
          [1.32, 0.77, 0.60, -3.72, false], // D4
        ];
        for (const [zp, hw, amp, ph, isDriven] of elems) {
          const eInst = Math.cos(wt + ph);
          const eEnv = 0.56 + 0.44 * Math.abs(eInst);
          const segs = 16;
          for (let i = 0; i < segs; i++) {
            const u0 = -1 + (2 * i) / segs;
            const u1 = -1 + (2 * (i + 1)) / segs;
            const mag = amp * Math.cos(Math.PI * 0.48 * ((u0 + u1) * 0.5));
            const rgb = heatColor(Math.abs(mag) * eEnv);
            addLine(items, proj, ctx, [u0 * hw, 0.16, zp], [u1 * hw, 0.16, zp], isDriven ? 0.038 : 0.028, rgb);
          }
          // Arrows on each element
          for (const tu of [-0.42, 0.42]) {
            const mid = proj(tu * hw, 0.16, zp);
            items.push({
              z: mid.z - 0.06,
              draw: () => drawArrow(ctx, proj((tu - 0.18) * hw, 0.16, zp), proj((tu + 0.18) * hw, 0.16, zp), eInst >= 0 ? 1 : -1, amp * (0.30 + 0.78 * Math.abs(eInst)), 0.85),
            });
          }
          if (isDriven) {
            const bp = proj(0, 0.16, zp);
            items.push({ z: bp.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, 0.16, zp], 0.18, 0.14, '#272f3b', false, 0.6 + 0.4 * Math.abs(eInst)) });
          }
        }
      },
    },

    // NO.007 电小磁环与屏蔽测向环 — cover-aligned front elevation copper loop + top cap + silver tuning box
    '007': {
      yaw0: 0.0, pitch0: 0.02, dist: 4.05, shadowY: -0.96, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.96, 0.28);
        // Magnetic flux rings threading through the center of the loop along Z
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.50 + wi * 0.5) % 1;
          const rz = 0.26 + wp * 0.78;
          const ry = 0.20 + wp * 0.45;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [0, 0.14 + Math.sin(a) * ry, Math.cos(a) * rz], 32, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.3, [4, 5]);
        }
        const R = 0.78;
        const cy = 0.14;
        const segs = 36;
        const uRgb = heatColor(0.92 * colorEnv);
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const am = (a0 + a1) * 0.5;
          // Small top capacitor gap
          if (Math.sin(am) > 0.985) continue;
          addLine(items, proj, ctx, [Math.cos(a0) * R, cy + Math.sin(a0) * R, 0], [Math.cos(a1) * R, cy + Math.sin(a1) * R, 0], 0.044, uRgb);
        }
        // Flowing directional arrows around the ring
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + 0.18;
          if (Math.sin(a) > 0.92) continue;
          const mid = proj(Math.cos(a) * R, cy + Math.sin(a) * R, 0);
          items.push({
            z: mid.z - 0.06,
            draw: () => drawArrow(
              ctx,
              proj(Math.cos(a - 0.16) * R, cy + Math.sin(a - 0.16) * R, 0),
              proj(Math.cos(a + 0.16) * R, cy + Math.sin(a + 0.16) * R, 0),
              inst >= 0 ? 1 : -1,
              0.38 + 0.80 * Math.abs(inst),
              0.9
            ),
          });
        }
        // Top multi-plate brass variable capacitor + twin white PTFE insulators + black thumb-knob (matches cover!)
        addLine(items, proj, ctx, [-0.14, cy + R, 0], [0.14, cy + R, 0], 0.018, BRASS, -0.02);
        for (const cxOff of [-0.10, 0.10]) {
          addLine(items, proj, ctx, [cxOff, cy + R - 0.10, 0], [cxOff, cy + R + 0.10, 0], 0.022, [242, 245, 249], -0.02);
        }
        for (const cxOff of [-0.04, 0.0, 0.04]) {
          addLine(items, proj, ctx, [cxOff, cy + R - 0.08, 0], [cxOff, cy + R + 0.08, 0], 0.016, GOLD, -0.03);
        }
        addLine(items, proj, ctx, [0.05, cy + R + 0.08, 0], [0.05, cy + R + 0.16, 0], 0.014, [242, 245, 249], -0.02);
        addLine(items, proj, ctx, [-0.01, cy + R + 0.17, 0], [0.11, cy + R + 0.17, 0], 0.032, DARK_METAL, -0.03);
        // Inner small coupling loop at bottom
        const rIn = 0.21;
        const cInY = cy - R + 0.26;
        const cRgb = heatColor(0.62 * colorEnv);
        for (let i = 0; i < 20; i++) {
          const a0 = (i / 20) * Math.PI * 2;
          const a1 = ((i + 1) / 20) * Math.PI * 2;
          addLine(items, proj, ctx, [Math.cos(a0) * rIn, cInY + Math.sin(a0) * rIn, 0], [Math.cos(a1) * rIn, cInY + Math.sin(a1) * rIn, 0], 0.022, cRgb);
        }
        // White PTFE bushing between loop bottom and brushed silver tuning box
        addLine(items, proj, ctx, [0, cy - R - 0.04, 0], [0, cy - R + 0.07, 0], 0.075, [242, 245, 249], -0.04);
        // Brushed silver rectangular base tuning box w/ gold SMA jack (left), black knob (right), 2 rubber feet!
        const boxY = cy - R - 0.18;
        const bp = proj(0, boxY, 0);
        items.push({
          z: bp.z - 0.08,
          draw: () => {
            const c = proj(0, boxY, 0);
            const bw = 0.62 * c.s, bh = 0.30 * c.s;
            ctx.save();
            // 2 black rubber feet
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(c.sx - bw * 0.36, c.sy + bh * 0.46, bw * 0.14, bh * 0.16);
            ctx.fillRect(c.sx + bw * 0.22, c.sy + bh * 0.46, bw * 0.14, bh * 0.16);
            // Brushed aluminum enclosure
            const grad = ctx.createLinearGradient(c.sx, c.sy - bh * 0.5, c.sx, c.sy + bh * 0.5);
            grad.addColorStop(0, '#e2e8f0');
            grad.addColorStop(0.5, '#cbd5e1');
            grad.addColorStop(1, '#94a3b8');
            ctx.fillStyle = grad;
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(c.sx - bw * 0.5, c.sy - bh * 0.5, bw, bh, 4);
            ctx.fill();
            ctx.stroke();
            // Gold SMA jack on left
            ctx.fillStyle = '#d4a038';
            ctx.strokeStyle = '#855812';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(c.sx - bw * 0.24, c.sy + bh * 0.04, bh * 0.20, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Black rotary tuning knob w/ white pointer tick on right
            const kx = c.sx + bw * 0.22, ky = c.sy + bh * 0.04, kr = bh * 0.28;
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.arc(kx, ky, kr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(kx, ky - kr * 0.15);
            ctx.lineTo(kx, ky - kr * 0.82);
            ctx.stroke();
            ctx.restore();
          },
        });
      },
    },

    // NO.008 边中馈电全波方环 — cover-aligned front 45° diamond copper loop + pale fiberglass X-spreader
    '008': {
      yaw0: 0.0, pitch0: 0.02, dist: 4.05, shadowY: -1.04, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.04, 0.30);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.55 + wi * 0.5) % 1;
          const r = 0.34 + wp * 1.02;
          const alpha = Math.sin(wp * Math.PI) * 0.20;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.04, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        const R = 0.94;
        const cy = 0.04;
        // Pale cream diagonal fiberglass X-spreader cross spanning diamond corners (iconic cover landmark!)
        addLine(items, proj, ctx, [0, cy - R, 0.015], [0, cy + R, 0.015], 0.022, [232, 228, 212], 0.04);
        addLine(items, proj, ctx, [-R, cy, 0.015], [R, cy, 0.015], 0.022, [232, 228, 212], 0.04);
        const ctr = proj(0, cy, 0.015);
        items.push({ z: ctr.z + 0.02, draw: () => drawSphere(ctx, ctr, 0.048 * ctr.s, STEEL) });

        // 45°-rotated diamond vertices: Bottom -> Right -> Top -> Left
        const corners = [
          [0, cy - R, 0],
          [R, cy, 0],
          [0, cy + R, 0],
          [-R, cy, 0],
        ];
        const segs = 12;
        const pts = [];
        for (let e = 0; e < 4; e++) {
          const a = corners[e], b = corners[(e + 1) % 4];
          for (let i = 0; i < segs; i++) {
            const t = i / segs;
            pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0]);
          }
        }
        pts.push(pts[0]);

        // Side-midpoint feed on lower-left edge (sFrac = 0.875) -> maxima at lower-left & upper-right sides!
        for (let i = 0; i < pts.length - 1; i++) {
          const sFrac = (i + 0.5) / (pts.length - 1);
          const mag = Math.cos(Math.PI * 2 * (sFrac - 0.875));
          const rgb = heatColor(Math.abs(mag) * colorEnv);
          addLine(items, proj, ctx, pts[i], pts[i + 1], 0.036, rgb);
        }
        // Co-phased current arrows along the lower-left and upper-right edges
        for (const [pA, pB] of [[[-0.64, cy - 0.30, 0], [-0.30, cy - 0.64, 0]], [[0.30, cy + 0.64, 0], [0.64, cy + 0.30, 0]]]) {
          const mid = proj((pA[0] + pB[0]) * 0.5, (pA[1] + pB[1]) * 0.5, 0);
          items.push({
            z: mid.z - 0.07,
            draw: () => drawArrow(ctx, proj(...pA), proj(...pB), inst >= 0 ? 1 : -1, 0.38 + 0.78 * Math.abs(inst)),
          });
        }
        // Feed balun box at lower-left side midpoint
        const fx = -R * 0.5, fy = cy - R * 0.5;
        const fp = proj(fx, fy, 0);
        items.push({ z: fp.z - 0.08, draw: () => drawHubBox(ctx, proj, [fx, fy, 0], 0.16, 0.13, '#272f3b', false, 0.65 + 0.35 * Math.abs(inst)) });
      },
    },

    // NO.009 十字交叉正交蝙蝠翼天线 — cover-aligned front silver batwing + wide scalloped butterfly wings
    '009': {
      yaw0: 0.08, pitch0: 0.02, dist: 4.15, shadowY: -1.06, metalRgb: STEEL,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -1.06, 0.30);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.58 + wi * 0.5) % 1;
          const r = 0.42 + wp * 1.15;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.04, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.35, [4, 5]);
        }
        // Thick vertical brushed-silver central mast
        addLine(items, proj, ctx, [0, -1.04, 0], [0, 1.04, 0], 0.056, [186, 196, 208], 0.02);
        // Two orthogonal batwing planes with wide scalloped butterfly-wing outer contours (matching cover!)
        const segW = 14;
        for (const [planeIdx, phaseOff] of [[0, 0], [1, Math.PI * 0.5]]) {
          const pInst = Math.cos(wt + phaseOff);
          const pEnv = 0.50 + 0.50 * Math.abs(pInst);
          const pt3 = (r, y) => (planeIdx === 0 ? [r, y, 0] : [0, y, r]);
          for (const side of [-1, 1]) {
            // Wide scalloped butterfly-wing outer contour: flared top & bottom tips (r up to 1.06), pinched waist (r=0.58)
            const outerPts = [];
            for (let i = 0; i <= segW; i++) {
              const u = (i / segW) * 2 - 1; // -1..+1 vertically
              const y = u * 0.62;
              const flare = 0.60 + 0.44 * Math.pow(Math.abs(u), 1.35) * (1 - 0.12 * Math.pow(u, 4));
              outerPts.push([side * flare, y]);
            }
            for (let i = 0; i < segW; i++) {
              addLine(items, proj, ctx, pt3(outerPts[i][0], outerPts[i][1]), pt3(outerPts[i + 1][0], outerPts[i + 1][1]), 0.024, heatColor(0.76 * pEnv));
            }
            // Top & bottom curved return arches back into mast
            addLine(items, proj, ctx, pt3(side * 0.14, 0.34), pt3(outerPts[segW][0], outerPts[segW][1]), 0.022, heatColor(0.68 * pEnv));
            addLine(items, proj, ctx, pt3(side * 0.14, -0.34), pt3(outerPts[0][0], outerPts[0][1]), 0.022, heatColor(0.68 * pEnv));
            // Inner vertical feed bus bar near mast
            addLine(items, proj, ctx, pt3(side * 0.14, -0.44), pt3(side * 0.14, 0.44), 0.024, STEEL);
            // 5 horizontal lattice bars spanning from inner bus to wide scalloped wing edge
            const barIdx = [2, 4, 7, 10, 12];
            for (const bi of barIdx) {
              const [rx, ry] = outerPts[bi];
              const mag = bi === 7 ? 0.98 : (bi === 4 || bi === 10 ? 0.80 : 0.62);
              addLine(items, proj, ctx, pt3(side * 0.12, ry), pt3(rx, ry), 0.026, heatColor(mag * pEnv));
              if (bi === 7) {
                const mid = proj(...pt3(rx * 0.56, ry));
                items.push({
                  z: mid.z - 0.06,
                  draw: () => drawArrow(ctx, proj(...pt3(side * 0.18, ry)), proj(...pt3(rx * 0.92, ry)), pInst >= 0 ? 1 : -1, 0.32 + 0.70 * Math.abs(pInst), 0.76),
                });
              }
            }
            // Inner curved lattice rib
            for (let i = 2; i < segW - 2; i += 2) {
              addLine(items, proj, ctx, pt3(outerPts[i][0] * 0.55, outerPts[i][1] * 0.88), pt3(outerPts[i + 2][0] * 0.55, outerPts[i + 2][1] * 0.88), 0.017, STEEL);
            }
          }
        }
      },
    },

    // NO.010 轴向模螺旋天线 — REBUILT tilted 42° diagonal copper helix on thick brushed-silver circular reflector disc!
    '010': {
      yaw0: 0.12, pitch0: -0.06, dist: 4.25, shadowY: -1.02, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, wt, enter, W }) {
        drawShadow(ctx, proj, W, -1.02, 0.34);
        // Tilted helical axis rising bottom-left (-0.75, -0.58) to top-right (+0.82, +0.76) matching cover!
        const tilt = 0.68; // ~39° from horizontal
        const cT = Math.cos(tilt), sT = Math.sin(tilt);
        // Orthonormal basis along helix axis (ax) and radial plane (u, v)
        const hPt = (s, ang, rad) => {
          const ax = -0.68 + s * 1.56;
          const rCos = Math.cos(ang) * rad;
          const rSin = Math.sin(ang) * rad;
          // Rotate local (ax, rCos, rSin) by tilt in XY plane
          return [
            ax * cT - rCos * sT,
            ax * sT + rCos * cT - 0.04,
            rSin,
          ];
        };

        // Thick machined brushed-silver circular ground reflector disc perpendicular to helix axis at s = 0
        const rDisc = 0.56;
        const discBack = [];
        const discFront = [];
        const dSegs = 32;
        for (let i = 0; i <= dSegs; i++) {
          const a = (i / dSegs) * Math.PI * 2;
          discBack.push(hPt(-0.06, a, rDisc));
          discFront.push(hPt(0.0, a, rDisc));
        }
        const dc = proj(...hPt(-0.03, 0, 0));
        items.push({
          z: dc.z + 0.08,
          draw: () => {
            ctx.save();
            // Back rim
            ctx.beginPath();
            for (let i = 0; i <= dSegs; i++) {
              const p = proj(...discBack[i]);
              if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
            }
            ctx.closePath();
            ctx.fillStyle = '#94a3b8';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.2;
            ctx.fill();
            ctx.stroke();
            // Front brushed-silver face
            ctx.beginPath();
            for (let i = 0; i <= dSegs; i++) {
              const p = proj(...discFront[i]);
              if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
            }
            ctx.closePath();
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.3;
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          },
        });
        // Gold SMA feed connector protruding behind reflector disc center
        addLine(items, proj, ctx, hPt(-0.06, 0, 0), hPt(-0.22, 0, 0), 0.065, GOLD, 0.05);
        addLine(items, proj, ctx, hPt(-0.02, 0, 0), hPt(0.06, 0, 0), 0.08, BRASS, 0.02);

        // End-fire circularly polarized wave rings spiraling off the upper-right tip
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const sw = 1.06 + wp * 0.42;
          const rw = 0.24 + wp * 0.36;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => hPt(sw, a + elapsed * 3, rw), 28, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
        }

        // 7-turn polished thick copper helix with traveling wave cos(wt - k*s)
        const turns = 7.0;
        const totalSegs = 126;
        const rH = 0.39;
        const pts = [];
        for (let i = 0; i <= totalSegs; i++) {
          const t = i / totalSegs;
          const ang = t * turns * Math.PI * 2;
          pts.push(hPt(0.04 + t * 0.96, ang, rH));
        }
        for (let i = 0; i < totalSegs; i++) {
          const t = i / totalSegs;
          const tw = Math.cos(wt * 1.4 - t * 14.0);
          const rgb = heatColor(0.28 + 0.72 * Math.abs(tw));
          addLine(items, proj, ctx, pts[i], pts[i + 1], 0.036, rgb);
          if (i % 18 === 8) {
            const a = pts[i];
            const b = pts[i + 2];
            const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
            items.push({
              z: mid.z - 0.06,
              draw: () => drawArrow(ctx, proj(a[0], a[1], a[2]), proj(b[0], b[1], b[2]), tw >= 0 ? 1 : -1, 0.35 + 0.65 * Math.abs(tw), 0.74),
            });
          }
        }
        // Subtle clear acrylic support strut under lower coil matching cover
        addLine(items, proj, ctx, hPt(0.45, Math.PI, rH), [0.18, -0.84, 0], 0.018, [226, 232, 240], 0.06);
      },
    },

    // NO.101 铁氧体磁棒三绕组接收天线 — cover-faithful beige tuning box + phenolic bar + 2 white clamps + 3 fine multi-turn copper coils + right brass jack
    '101': {
      yaw0: -0.18, pitch0: -0.19, dist: 3.85, yawSwing: 0.20, swingRate: 0.42, shadowY: -0.88, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -0.88, 0.36);
        const yRod = 0.24;
        const fluxPulse = (0.14 + 0.18 * Math.abs(inst)) * enter;
        if (fluxPulse > 0.015) {
          for (const sign of [-1, 1]) {
            for (const rad of [0.30, 0.52]) {
              drawEllipseRing(
                ctx, proj,
                (a) => [Math.cos(a) * (1.20 + rad * 0.46), yRod + sign * (0.12 + Math.sin(a) * rad * 0.44), 0],
                40, `rgba(14,116,144,${fluxPulse.toFixed(3)})`, 1.15, [4, 5]
              );
            }
          }
        }

        // 1. Creamy-beige 3D desktop tuning enclosure underneath
        const bx0 = -0.58, bx1 = 0.58, by0 = -0.78, by1 = -0.14, bz0 = -0.32, bz1 = 0.30;
        addBox3D(items, proj, ctx, bx0, bx1, by0, by1, bz0, bz1, {
          top: '#f3ead6',
          front: '#e4d8be',
          right: '#d2c2a3',
          left: '#cbb997',
          back: '#c8b694',
          bottom: '#bba784',
        }, 'rgba(138, 121, 93, 0.42)', 0.18);

        // Front circular matte-black tuning dial bezel + pale steel-blue dial face + dark pointer needle
        const dCx = -0.02, dCy = -0.47, dZ = bz0 - 0.015;
        const dialPts = (r, zOff) => {
          const out = [];
          for (let i = 0; i < 28; i++) {
            const a = (i / 28) * Math.PI * 2;
            out.push([dCx + Math.cos(a) * r, dCy + Math.sin(a) * r, dZ + zOff]);
          }
          return out;
        };
        // Bezel barrel thickness + dark face ring + pale blue-grey dial disc
        addPoly3D(items, proj, ctx, dialPts(0.205, 0.005), '#252b33', '#151920', 1.0, 0.06, false);
        addPoly3D(items, proj, ctx, dialPts(0.202, -0.055), '#2e353f', '#191e26', 1.1, 0.03, false);
        addPoly3D(items, proj, ctx, dialPts(0.155, -0.060), '#c8d6e3', '#8ca0b4', 0.85, 0.01, false);
        // Dark pointer needle on the dial face
        const pNeedle0 = [dCx - 0.012, dCy - 0.014, dZ - 0.066];
        const pNeedle1 = [dCx + 0.068, dCy + 0.088, dZ - 0.066];
        addLine(items, proj, ctx, pNeedle0, pNeedle1, 0.014, [30, 36, 44], -0.01);

        // Gleaming brass threaded coaxial jack protruding horizontally from the RIGHT side of the box!
        const jy = -0.36, jz = 0.02;
        addLine(items, proj, ctx, [bx1 - 0.01, jy, jz], [bx1 + 0.07, jy, jz], 0.082, [196, 152, 54], 0.04);
        addLine(items, proj, ctx, [bx1 + 0.06, jy, jz], [bx1 + 0.21, jy, jz], 0.060, [216, 174, 68], 0.02);
        // Fine thread grooves on the brass coaxial barrel
        for (let ti = 0; ti < 4; ti++) {
          const tx = bx1 + 0.09 + ti * 0.028;
          addLine(items, proj, ctx, [tx, jy - 0.058, jz], [tx, jy + 0.058, jz], 0.006, [138, 102, 28], 0.01);
        }
        // Dark center dielectric & pin at right end of coaxial jack
        const jEnd = proj(bx1 + 0.215, jy, jz);
        items.push({
          z: jEnd.z - 0.01,
          draw: () => {
            ctx.save();
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#926d22';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(jEnd.sx, jEnd.sy, Math.max(2.5, 0.036 * jEnd.s), Math.max(3.5, 0.050 * jEnd.s), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.arc(jEnd.sx, jEnd.sy, Math.max(1.4, 0.018 * jEnd.s), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          },
        });

        // 2. Long horizontal warm-brown phenolic/bakelite mounting bar resting across the top of the box
        addBox3D(items, proj, ctx, -1.24, 1.24, -0.14, 0.05, -0.11, 0.11, {
          top: '#a97349',
          front: '#895834',
          right: '#6d4325',
          left: '#734828',
          back: '#714626',
          bottom: '#5c371d',
        }, 'rgba(82, 49, 25, 0.45)', 0.12);

        // 3. Long horizontal matte dark-charcoal cylindrical ferrite rod resting above the phenolic bar
        const rodRgb = [54, 60, 68];
        const rodSegs = 16;
        for (let i = 0; i < rodSegs; i++) {
          const x0 = -1.20 + (i / rodSegs) * 2.40;
          const x1 = -1.20 + ((i + 1) / rodSegs) * 2.40;
          addLine(items, proj, ctx, [x0, yRod, 0], [x1, yRod, 0], 0.114, rodRgb, 0.03);
        }
        // Crisp dark cylindrical end-caps of the ferrite rod
        for (const sx of [-1.20, 1.20]) {
          const capPts = [];
          for (let i = 0; i < 20; i++) {
            const a = (i / 20) * Math.PI * 2;
            capPts.push([sx, yRod + Math.cos(a) * 0.110, Math.sin(a) * 0.110]);
          }
          addPoly3D(items, proj, ctx, capPts, sx > 0 ? '#454d58' : '#2d333b', '#1e242b', 0.9, 0.01, false);
        }

        // 4. Two ivory/white U-shaped nylon clamping straps + mounting feet seated on the phenolic bar
        for (const cx of [-0.41, 0.44]) {
          // Mounting foot block on front & top of phenolic bar
          addBox3D(items, proj, ctx, cx - 0.048, cx + 0.048, -0.02, 0.13, -0.125, 0.125, {
            top: '#ece8dc',
            front: '#dad4c5',
            right: '#c4bda9',
            left: '#c8c1ae',
            back: '#bdb5a1',
            bottom: '#b4ac98',
          }, 'rgba(130, 124, 108, 0.45)', -0.02);
          // U-strap arcing tightly over the ferrite rod
          const uSegs = 14;
          let prevU = null;
          for (let i = 0; i <= uSegs; i++) {
            const ang = -Math.PI * 0.12 + (i / uSegs) * Math.PI * 1.24;
            const cur = [cx, yRod + Math.sin(ang) * 0.130, -Math.cos(ang) * 0.130];
            if (prevU) addLine(items, proj, ctx, prevU, cur, 0.020, [232, 228, 216], -0.03);
            prevU = cur;
          }
        }

        // 5. Three tight, glossy enameled copper multi-turn coils on thin cream paper coil formers
        const coils = [
          { x0: -1.07, x1: -0.57, turns: 17, phase: 1.00 },
          { x0: -0.15, x1: 0.11, turns: 8, phase: 0.90 },
          { x0: 0.57, x1: 1.07, turns: 16, phase: 1.00 },
        ];
        const rFormer = 0.124;
        const rWire = 0.138;
        const copperGloss = [194, 118, 68];
        for (const coil of coils) {
          // Cream paper bobbin end-rings protruding slightly past each winding
          for (const ex of [coil.x0 - 0.018, coil.x1 + 0.018]) {
            const pSegs = 16;
            let prevP = null;
            for (let i = 0; i <= pSegs; i++) {
              const a = (i / pSegs) * Math.PI * 2;
              const cur = [ex, yRod + Math.cos(a) * rFormer, Math.sin(a) * rFormer];
              if (prevP) addLine(items, proj, ctx, prevP, cur, 0.015, [232, 224, 198], 0.01);
              prevP = cur;
            }
          }
          // Fine, dense multi-turn copper windings (blending smoothly from glossy enamel copper into live RF induced current)
          const hRgb = heatColor(0.88 * coil.phase * colorEnv);
          const uRgb = mixRgb(copperGloss, hRgb, enter * 0.72);
          const totalSegs = coil.turns * 10;
          let prev = null;
          for (let i = 0; i <= totalSegs; i++) {
            const t = i / totalSegs;
            const x = coil.x0 + t * (coil.x1 - coil.x0);
            const ang = t * coil.turns * Math.PI * 2;
            const cur = [x, yRod + Math.cos(ang) * rWire, Math.sin(ang) * rWire];
            if (prev) addLine(items, proj, ctx, prev, cur, 0.014, uRgb, -0.01);
            prev = cur;
          }
          // Subtle induced-current arrow riding the top of each coil
          const tx = (coil.x0 + coil.x1) * 0.5;
          const mid = proj(tx, yRod + rWire + 0.02, 0);
          items.push({
            z: mid.z - 0.14,
            draw: () => drawArrow(ctx, proj(tx, yRod + rWire + 0.02, -0.10), proj(tx, yRod + rWire + 0.02, 0.10), inst >= 0 ? 1 : -1, 0.38 + 0.62 * Math.abs(inst), 0.72),
          });
        }

        // 6. Neat enamelled copper lead wires routing along the front face of the brown bar down into the base
        const leadColor = [184, 108, 60];
        const leads = [
          [[-1.06, 0.10, -0.115], [-0.46, -0.06, -0.118], [-0.14, -0.13, -0.120]],
          [[-0.58, 0.10, -0.115], [-0.36, -0.05, -0.118], [-0.12, -0.13, -0.120]],
          [[-0.14, 0.10, -0.115], [-0.08, -0.07, -0.118], [0.06, -0.13, -0.120]],
          [[0.10, 0.10, -0.115], [0.16, -0.06, -0.118], [0.22, -0.13, -0.120]],
          [[0.58, 0.10, -0.115], [0.42, -0.07, -0.118], [0.24, -0.13, -0.120]],
          [[1.04, 0.10, -0.115], [0.58, -0.08, -0.118], [0.26, -0.13, -0.120]],
        ];
        for (const wire of leads) {
          for (let i = 0; i < wire.length - 1; i++) {
            addLine(items, proj, ctx, wire[i], wire[i + 1], 0.008, leadColor, -0.04);
          }
        }
      },
    },

    // NO.104 法向模螺旋加感鞭状天线 — dead-on front elevation matching cover rubber cutaway whip
    '104': {
      yaw0: 0.0, pitch0: 0.0, dist: 4.05, shadowY: -1.12, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.12, 0.20);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.54 + wi * 0.5) % 1;
          const r = 0.26 + wp * 1.12;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.05, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.3, [4, 5]);
        }
        // Threaded GOLD SMA connector at bottom + black rubber strain-relief collar (exact cover landmark!)
        addLine(items, proj, ctx, [0, -1.04, 0], [0, -0.82, 0], 0.088, GOLD, 0.02);
        addLine(items, proj, ctx, [0, -0.86, 0], [0, -0.56, 0], 0.125, [34, 40, 48], 0.01);
        // Sleek translucent matte-black rubber whip cutaway shroud behind/around inner normal-mode coil
        const pTopS = proj(0, 0.98, 0), pBotS = proj(0, -0.58, 0);
        items.push({
          z: pTopS.z + 0.08,
          draw: () => {
            const wBot = Math.max(8, 0.128 * pBotS.s), wTop = Math.max(6, 0.095 * pTopS.s);
            ctx.save();
            ctx.fillStyle = 'rgba(24, 30, 38, 0.72)';
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(pBotS.sx - wBot, pBotS.sy);
            ctx.lineTo(pTopS.sx - wTop, pTopS.sy);
            ctx.arc(pTopS.sx, pTopS.sy, wTop, Math.PI, 0, false);
            ctx.lineTo(pBotS.sx + wBot, pBotS.sy);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // White cutaway slot window revealing the inner helical coil
            ctx.fillStyle = 'rgba(248, 250, 252, 0.76)';
            ctx.fillRect(pTopS.sx - wTop * 0.56, pTopS.sy + wTop * 0.6, wTop * 1.12, (pBotS.sy - pTopS.sy) * 0.84);
            ctx.restore();
          },
        });
        // Tight normal-mode helical coil tapering softly upward
        const turns = 12;
        const totalSegs = 120;
        let prev = null;
        for (let i = 0; i <= totalSegs; i++) {
          const t = i / totalSegs;
          const y = -0.54 + t * 1.48;
          const r = 0.072 * (1 - 0.18 * t);
          const ang = t * turns * Math.PI * 2;
          const cur = [Math.cos(ang) * r, y, Math.sin(ang) * r];
          const mag = Math.cos(Math.PI * 0.48 * t);
          if (prev) addLine(items, proj, ctx, prev, cur, 0.022, heatColor(Math.abs(mag) * colorEnv));
          prev = cur;
        }
        const tp = proj(0, 0.96, 0);
        items.push({ z: tp.z, draw: () => drawSphere(ctx, tp, 0.088 * tp.s, [34, 40, 48]) });
        for (const ty of [-0.26, 0.20, 0.62]) {
          const t = (ty + 0.54) / 1.48;
          const mid = proj(0, ty, 0);
          items.push({
            z: mid.z - 0.14,
            draw: () => drawArrow(ctx, proj(0, ty - 0.12, 0), proj(0, ty + 0.12, 0), inst >= 0 ? 1 : -1, Math.cos(Math.PI * 0.48 * t) * (0.38 + 0.80 * Math.abs(inst)), 0.85),
          });
        }
      },
    },

    // NO.105 三叶草 / 斜叶轮圆极化天线 — cover-faithful 3 skewed 45° copper wire cloverleaf lobes from top silver solder ball to black heat-shrink coax shield + gold SMA
    '105': {
      yaw0: 0.16, pitch0: -0.10, dist: 4.18, shadowY: -1.12, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, wt, enter, W }) {
        drawShadow(ctx, proj, W, -1.12, 0.26);
        if (enter > 0.03) {
          for (let wi = 0; wi < 2; wi++) {
            const wp = (elapsed * 0.56 + wi * 0.5) % 1;
            const r = 0.42 + wp * 1.05;
            const alpha = Math.sin(wp * Math.PI) * 0.22 * enter;
            drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.48, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.25, [4, 5]);
          }
        }

        // 1. Chunky threaded gold SMA male connector at base
        const ySma0 = -1.06, ySma1 = -0.78;
        addLine(items, proj, ctx, [0, ySma0, 0], [0, ySma1, 0], 0.100, [218, 178, 72], 0.03);
        // True 3D cylindrical thread rings wrapping cleanly around the SMA barrel
        for (let ti = 0; ti < 6; ti++) {
          const yt = ySma0 + 0.03 + ti * 0.042;
          const rTh = 0.103;
          const rSegs = 12;
          for (let si = 0; si < rSegs; si++) {
            const a0 = (si / rSegs) * Math.PI * 2;
            const a1 = ((si + 1) / rSegs) * Math.PI * 2;
            addLine(items, proj, ctx, [Math.cos(a0) * rTh, yt, Math.sin(a0) * rTh], [Math.cos(a1) * rTh, yt, Math.sin(a1) * rTh], 0.006, [156, 118, 34], 0.01);
          }
        }
        // Gold shoulder collar
        addLine(items, proj, ctx, [0, ySma1 - 0.02, 0], [0, -0.71, 0], 0.082, [202, 162, 62], 0.02);

        // 2. Lower stepped black heat-shrink boot
        addLine(items, proj, ctx, [0, -0.72, 0], [0, -0.56, 0], 0.064, [30, 34, 40], 0.02);
        addLine(items, proj, ctx, [0, -0.57, 0], [0, -0.44, 0], 0.052, [34, 38, 46], 0.02);

        // 3. Vertical rose-copper braided semi-rigid coax stem (RG402)
        addLine(items, proj, ctx, [0, -0.45, 0], [0, 0.06, 0], 0.038, [214, 146, 114], 0.02);

        // 4. Upper stepped black heat-shrink sleeve + gold outer-shield rim collar
        addLine(items, proj, ctx, [0, 0.05, 0], [0, 0.18, 0], 0.052, [32, 36, 44], 0.02);
        addLine(items, proj, ctx, [0, 0.17, 0], [0, 0.34, 0], 0.062, [28, 32, 40], 0.02);
        // Gold shield collar rim at top of upper sleeve
        addLine(items, proj, ctx, [0, 0.335, 0], [0, 0.360, 0], 0.054, [206, 168, 72], 0.00);

        // 5. Bare copper center conductor rising straight to top chrome-silver solder ball
        const yTop = 0.62;
        addLine(items, proj, ctx, [0, 0.355, 0], [0, yTop, 0], 0.017, [198, 128, 86], 0.01);
        const topBall = proj(0, yTop, 0);
        items.push({
          z: topBall.z - 0.05,
          draw: () => drawSphere(ctx, topBall, 0.056 * topBall.s, [216, 224, 232]),
        });

        // 6. Three large, crisp 45°-skewed copper wire cloverleaf lobes spaced 120° apart
        // Sweeping gracefully high above the solder ball and low beside the black sleeve (matching ref_105.png!)
        const copperWire = [204, 134, 86];
        const yBot = 0.345;
        const rRet = 0.052;
        for (let k = 0; k < 3; k++) {
          const az = (k / 3) * Math.PI * 2 + 0.42;
          const uR = [Math.cos(az), 0, Math.sin(az)];
          const uT = [-Math.sin(az), 0, Math.cos(az)];
          // 50° skew plane basis for a fuller, rounder, taller cloverleaf basket matching ref_105.png
          const cSk = Math.cos(0.86), sSk = Math.sin(0.86);
          const uP = [uT[0] * cSk, sSk, uT[2] * cSk];

          const yMid = 0.48;
          const pStart = [0, yTop, 0];
          const pEnd = [uR[0] * rRet - uT[0] * 0.022, yBot, uR[2] * rRet - uT[2] * 0.022];

          const sDot = proj(pEnd[0], pEnd[1], pEnd[2]);
          items.push({
            z: sDot.z - 0.03,
            draw: () => drawSphere(ctx, sDot, 0.022 * sDot.s, [218, 224, 232]),
          });

          const arcCx = 0.25, arcR = 0.46;
          const a0 = Math.PI * 0.70, a1 = -Math.PI * 0.68;
          const ptOnArc = (ang) => {
            const rOff = arcCx + Math.cos(ang) * arcR;
            const pOff = Math.sin(ang) * arcR;
            return [
              uR[0] * rOff + uP[0] * pOff,
              yMid + uP[1] * pOff,
              uR[2] * rOff + uP[2] * pOff,
            ];
          };
          const pArc0 = ptOnArc(a0);
          const pArc1 = ptOnArc(a1);

          const segs = 36;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const s = i / segs;
            if (s < 0.20) {
              const f = s / 0.20;
              pts.push([
                pStart[0] + (pArc0[0] - pStart[0]) * f,
                pStart[1] + (pArc0[1] - pStart[1]) * f,
                pStart[2] + (pArc0[2] - pStart[2]) * f,
              ]);
            } else if (s <= 0.80) {
              const f = (s - 0.20) / 0.60;
              pts.push(ptOnArc(a0 + (a1 - a0) * f));
            } else {
              const f = (s - 0.80) / 0.20;
              pts.push([
                pArc1[0] + (pEnd[0] - pArc1[0]) * f,
                pArc1[1] + (pEnd[1] - pArc1[1]) * f,
                pArc1[2] + (pEnd[2] - pArc1[2]) * f,
              ]);
            }
          }

          const ph = (k / 3) * Math.PI * 2;
          const lInst = Math.cos(wt + ph);
          for (let i = 0; i < segs; i++) {
            const s = (i + 0.5) / segs;
            const tw = Math.cos(wt * 1.25 - s * 3.14 + ph);
            const col = mixRgb(copperWire, heatColor(0.24 + 0.76 * Math.abs(tw)), enter * 0.78);
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.019, col, 0.00);
          }
          const mid = proj(...pts[18]);
          items.push({
            z: mid.z - 0.08,
            draw: () => drawArrow(ctx, proj(...pts[16]), proj(...pts[20]), lInst >= 0 ? 1 : -1, 0.36 + 0.64 * Math.abs(lInst), 0.76),
          });
        }
      },
    },

    // NO.122 高增益同轴共线全向阵 — front elevation matching cover glass radome + copper sleeves + gold SMA
    '122': {
      yaw0: 0.0, pitch0: 0.0, dist: 3.95, shadowY: -1.16, metalRgb: COPPER,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.16, 0.20);
        // Tight flat pancake equatorial wave rings
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const r = 0.28 + wp * 1.28;
          const alpha = Math.sin(wp * Math.PI) * 0.24;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.02, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.4, [4, 5]);
        }
        // Subtle grey mounting collar + gold SMA connector at base matching cover
        addLine(items, proj, ctx, [0, -1.12, 0], [0, -0.96, 0], 0.072, GOLD, 0.03);
        addLine(items, proj, ctx, [0, -0.98, 0], [0, -0.82, 0], 0.125, STEEL, 0.02);

        // 4 stacked collinear half-wave copper segments all pulsing IN PHASE (matching cover!)
        const nSeg = 4;
        const yMin = -0.80;
        const segH = 0.42;
        const gap = 0.06;
        for (let s = 0; s < nSeg; s++) {
          const y0 = yMin + s * (segH + gap);
          const sub = 6;
          for (let i = 0; i < sub; i++) {
            const u0 = -1 + (2 * i) / sub;
            const u1 = -1 + (2 * (i + 1)) / sub;
            const mag = Math.cos(Math.PI * 0.44 * ((u0 + u1) * 0.5));
            addLine(items, proj, ctx, [0, y0 + (u0 + 1) * 0.5 * segH, 0], [0, y0 + (u1 + 1) * 0.5 * segH, 0], 0.056, heatColor(Math.abs(mag) * colorEnv));
          }
          // In-phase arrows on alternating midpoints
          const yc = y0 + segH * 0.5;
          const mid = proj(0, yc, 0);
          items.push({
            z: mid.z - 0.1,
            draw: () => drawArrow(ctx, proj(0, yc - 0.08, 0), proj(0, yc + 0.08, 0), inst >= 0 ? 1 : -1, 0.38 + 0.72 * Math.abs(inst), 0.72),
          });
          // Crossover phasing collar ring between segments
          if (s < nSeg - 1) {
            addLine(items, proj, ctx, [0, y0 + segH, 0], [0, y0 + segH + gap, 0], 0.062, [226, 232, 240]);
          }
        }
        // Translucent frosted glass radome outline
        ctx.save();
        const pTop = proj(0, 1.10, 0);
        const pBot = proj(0, -0.86, 0);
        const halfW = Math.max(10, 0.105 * ((pTop.s + pBot.s) * 0.5));
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.48)';
        ctx.fillStyle = 'rgba(241, 245, 249, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(pTop.sx - halfW, pTop.sy - 6, halfW * 2, pBot.sy - pTop.sy + 8, halfW);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },

    // NO.130 三轴正交电场强度探头 — cover-faithful angled matte-black handle + orange fiber tail + clear acrylic cradle + clear glass sphere enclosing 3-fin white ceramic pyramid w/ green lines & 3 orthogonal golden dipoles
    '130': {
      yaw0: 0.15, pitch0: -0.14, dist: 3.92, yawSwing: 0.22, swingRate: 0.42, shadowY: -0.84, metalRgb: GOLD,
      render({ ctx, proj, items, elapsed, wt, enter, W }) {
        drawShadow(ctx, proj, W, -0.84, 0.36);

        // Probe tilted axis (sloping gently downward-right, matching cover photo)
        const tilt = -0.18;
        const axU = [Math.cos(tilt), Math.sin(tilt), 0];   // along probe toward sphere
        const axV = [-Math.sin(tilt), Math.cos(tilt), 0];  // upward perpendicular
        const axW = [0, 0, 1];                              // depth perpendicular
        const orig = [0.02, 0.08, 0];
        const ptA = (s, v, w) => [
          orig[0] + axU[0] * s + axV[0] * v + axW[0] * w,
          orig[1] + axU[1] * s + axV[1] * v + axW[1] * w,
          orig[2] + axU[2] * s + axV[2] * v + axW[2] * w,
        ];

        // Rotating 3D incident electric field vector E(t)
        const ex = Math.cos(wt * 0.72), ey = Math.sin(wt * 0.48) * 0.72, ez = Math.sin(wt * 0.72);
        const elen = Math.hypot(ex, ey, ez) || 1;
        const eVec = [ex / elen, ey / elen, ez / elen];

        // 1. Clear acrylic display cradle stand underneath (subtle studio glass look)
        const basePlate = [
          [-0.78, -0.60, -0.24],
          [0.52, -0.78, -0.24],
          [0.52, -0.78, 0.24],
          [-0.78, -0.60, 0.24],
        ];
        addPoly3D(items, proj, ctx, basePlate, 'rgba(226, 232, 240, 0.26)', 'rgba(148, 163, 184, 0.44)', 1.0, 0.56, false);
        // Left & right translucent acrylic upright brackets cradling handle & glass sphere
        addPoly3D(items, proj, ctx, [
          [-0.76, -0.60, -0.18], [-0.66, -0.61, -0.18], [-0.66, 0.14, -0.18], [-0.76, 0.14, -0.18],
        ], 'rgba(241, 245, 249, 0.30)', 'rgba(148, 163, 184, 0.48)', 0.9, 0.54, false);
        addPoly3D(items, proj, ctx, [
          [0.42, -0.76, -0.18], [0.52, -0.78, -0.18], [0.52, -0.46, -0.18], [0.42, -0.46, -0.18],
        ], 'rgba(241, 245, 249, 0.28)', 'rgba(148, 163, 184, 0.44)', 0.9, 0.54, false);

        // 2. Far-left orange + white optical fiber tail & tiny black optical plug
        addLine(items, proj, ctx, ptA(-1.58, 0.04, 0), ptA(-1.38, 0.01, 0), 0.016, [238, 118, 36], 0.14);
        addLine(items, proj, ctx, ptA(-1.39, 0.01, 0), ptA(-1.22, 0, 0), 0.022, [232, 236, 240], 0.12);
        addLine(items, proj, ctx, ptA(-1.24, 0, 0), ptA(-1.14, 0, 0), 0.056, [34, 38, 44], 0.10);

        // 3. Matte-black cylindrical handle (left side) + subtle rear seam
        addLine(items, proj, ctx, ptA(-1.14, 0, 0), ptA(-0.20, 0, 0), 0.132, [44, 48, 55], 0.08);
        addLine(items, proj, ctx, ptA(-1.05, 0, 0), ptA(-1.03, 0, 0), 0.136, [24, 28, 34], 0.06);

        // 4. Inner dark stem + clear acrylic cylindrical neck sleeve connecting handle into glass sphere
        addLine(items, proj, ctx, ptA(-0.22, 0, 0), ptA(0.18, 0, 0), 0.072, [68, 76, 86], 0.05);
        const nkA = proj(...ptA(-0.20, 0, 0)), nkB = proj(...ptA(0.12, 0, 0));
        items.push({
          z: (nkA.z + nkB.z) * 0.5 - 0.18,
          draw: () => {
            const dx = nkB.sx - nkA.sx, dy = nkB.sy - nkA.sy;
            const ang = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
            const r = 0.144 * ((nkA.s + nkB.s) * 0.5);
            ctx.save();
            ctx.translate(nkA.sx, nkA.sy);
            ctx.rotate(ang);
            const g = ctx.createLinearGradient(0, -r, 0, r);
            g.addColorStop(0.0, 'rgba(255, 255, 255, 0.55)');
            g.addColorStop(0.28, 'rgba(226, 236, 246, 0.14)');
            g.addColorStop(0.75, 'rgba(148, 163, 184, 0.18)');
            g.addColorStop(1.0, 'rgba(100, 116, 139, 0.34)');
            ctx.fillStyle = g;
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.52)';
            ctx.lineWidth = 1.05;
            ctx.fillRect(0, -r, len, r * 2);
            ctx.strokeRect(0, -r, len, r * 2);
            ctx.restore();
          },
        });

        // 5. Large crystal-clear hollow glass sphere centered on the right
        const cSph = ptA(0.54, 0, 0);
        const sph = proj(...cSph);
        const rSphW = 0.58;
        // Back glass wall (drawn BEHIND internal white ceramic carrier & golden dipoles)
        items.push({
          z: sph.z + 0.62,
          draw: () => {
            const Rpx = rSphW * sph.s;
            ctx.save();
            const g = ctx.createRadialGradient(sph.sx - Rpx * 0.15, sph.sy - Rpx * 0.15, Rpx * 0.1, sph.sx, sph.sy, Rpx);
            g.addColorStop(0.0, 'rgba(248, 250, 252, 0.18)');
            g.addColorStop(0.76, 'rgba(226, 234, 244, 0.16)');
            g.addColorStop(0.94, 'rgba(148, 163, 184, 0.28)');
            g.addColorStop(1.0, 'rgba(100, 116, 139, 0.42)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(sph.sx, sph.sy, Rpx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          },
        });

        // 6. Inside the glass sphere: 3-fin WHITE CERAMIC orthogonal triangular carrier + green resistive lines + 3 golden printed dipoles!
        const sBase = 0.14;
        const sTip = 0.59;
        const rTri = 0.31;
        const rRoot = 0.082;
        const triVerts = [];
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2 + 0.48;
          const cv = Math.cos(ang), sw = Math.sin(ang);
          const vOuter = ptA(sTip, cv * rTri, sw * rTri);
          const vInner = ptA(sBase, cv * rRoot, sw * rRoot);
          const vAxis0 = ptA(sBase, 0, 0);
          const vAxis1 = ptA(sTip - 0.09, 0, 0);
          triVerts.push({ ang, cv, sw, vOuter, vInner });

          // White ceramic fin radiating from center axis out to outer corner
          const finFill = k === 0 ? '#f8f9f6' : k === 1 ? '#eef0eb' : '#e2e6df';
          addPoly3D(items, proj, ctx, [vAxis0, vAxis1, vOuter, vInner], finFill, 'rgba(120, 130, 126, 0.52)', 0.9, 0.02, false);

          // Twin dark-green thick-film resistive lines painted along each white ceramic fin (signature EF0391 detail!)
          for (const gOff of [0.36, 0.64]) {
            const gA = [
              vAxis0[0] + (vInner[0] - vAxis0[0]) * gOff,
              vAxis0[1] + (vInner[1] - vAxis0[1]) * gOff,
              vAxis0[2] + (vInner[2] - vAxis0[2]) * gOff,
            ];
            const gB = [
              vAxis1[0] + (vOuter[0] - vAxis1[0]) * gOff,
              vAxis1[1] + (vOuter[1] - vAxis1[1]) * gOff,
              vAxis1[2] + (vOuter[2] - vAxis1[2]) * gOff,
            ];
            addLine(items, proj, ctx, gA, gB, 0.009, [26, 94, 56], -0.01);
          }
        }

        // Front equilateral triangular white ceramic face-plate edges + 3 mutually orthogonal GOLDEN printed folded-loop dipoles!
        const goldBase = [216, 172, 62];
        for (let k = 0; k < 3; k++) {
          const aV = triVerts[k].vOuter;
          const bV = triVerts[(k + 1) % 3].vOuter;
          // Edge midpoint & unit tangent along the triangle edge
          const midE = [(aV[0] + bV[0]) * 0.5, (aV[1] + bV[1]) * 0.5, (aV[2] + bV[2]) * 0.5];
          const edgeVec = [bV[0] - aV[0], bV[1] - aV[1], bV[2] - aV[2]];
          const eLen = Math.hypot(edgeVec[0], edgeVec[1], edgeVec[2]) || 1;
          const uEdge = [edgeVec[0] / eLen, edgeVec[1] / eLen, edgeVec[2] / eLen];
          // Outward face normal in the triangle edge plane
          const outV = [midE[0] - cSph[0], midE[1] - cSph[1], midE[2] - cSph[2]];
          const oLen = Math.hypot(outV[0], outV[1], outV[2]) || 1;
          const uOut = [outV[0] / oLen, outV[1] / oLen, outV[2] / oLen];

          // Small beveled white ceramic mounting strip along the outer triangle edge
          const sW = 0.042;
          const stripPts = [
            [aV[0] - axU[0] * sW, aV[1] - axU[1] * sW, aV[2] - axU[2] * sW],
            [bV[0] - axU[0] * sW, bV[1] - axU[1] * sW, bV[2] - axU[2] * sW],
            [bV[0] + axU[0] * sW, bV[1] + axU[1] * sW, bV[2] + axU[2] * sW],
            [aV[0] + axU[0] * sW, aV[1] + axU[1] * sW, aV[2] + axU[2] * sW],
          ];
          addPoly3D(items, proj, ctx, stripPts, '#eff1ec', 'rgba(130, 140, 134, 0.5)', 0.75, 0.00, false);

          // Isotropic dipole response proportional to |E · uEdge|
          const dot = uEdge[0] * eVec[0] + uEdge[1] * eVec[1] + uEdge[2] * eVec[2];
          const resp = Math.abs(dot);
          const dipCol = mixRgb(goldBase, heatColor(0.22 + 0.78 * resp), enter * 0.80);

          // Elongated golden printed folded-loop dipole mounted along the outer edge
          const halfL = eLen * 0.37;
          const loopW = 0.028;
          const dCenter = [midE[0] + uOut[0] * 0.032, midE[1] + uOut[1] * 0.032, midE[2] + uOut[2] * 0.032];
          const pA1 = [dCenter[0] - uEdge[0] * halfL + axU[0] * loopW, dCenter[1] - uEdge[1] * halfL + axU[1] * loopW, dCenter[2] - uEdge[2] * halfL + axU[2] * loopW];
          const pB1 = [dCenter[0] + uEdge[0] * halfL + axU[0] * loopW, dCenter[1] + uEdge[1] * halfL + axU[1] * loopW, dCenter[2] + uEdge[2] * halfL + axU[2] * loopW];
          const pB2 = [dCenter[0] + uEdge[0] * halfL - axU[0] * loopW, dCenter[1] + uEdge[1] * halfL - axU[1] * loopW, dCenter[2] + uEdge[2] * halfL - axU[2] * loopW];
          const pA2 = [dCenter[0] - uEdge[0] * halfL - axU[0] * loopW, dCenter[1] - uEdge[1] * halfL - axU[1] * loopW, dCenter[2] - uEdge[2] * halfL - axU[2] * loopW];
          addLine(items, proj, ctx, pA1, pB1, 0.013, dipCol, -0.04);
          addLine(items, proj, ctx, pB1, pB2, 0.013, dipCol, -0.04);
          addLine(items, proj, ctx, pB2, pA2, 0.013, dipCol, -0.04);
          addLine(items, proj, ctx, pA2, pA1, 0.013, dipCol, -0.04);

          // Tiny matte-black center Schottky detector diode chip right at dipole midpoint
          const dMid = proj(...dCenter);
          items.push({
            z: dMid.z - 0.08,
            draw: () => drawSphere(ctx, dMid, 0.028 * dMid.s, [26, 30, 36]),
          });

          // Subtle live RF current arrow along dipole arm when hovered
          items.push({
            z: dMid.z - 0.11,
            draw: () => drawArrow(ctx, proj(...pA1), proj(...pB1), dot >= 0 ? 1 : -1, (0.28 + 0.72 * resp), 0.62),
          });
        }

        // 7. Front crystal-clear glass sphere specular shell (drawn OVER internal ceramic sensor!)
        items.push({
          z: sph.z - 0.68,
          draw: () => {
            const Rpx = rSphW * sph.s;
            ctx.save();
            // Subtle Fresnel rim gradient leaving center crystal-clear so internal pyramid & gold dipoles stay ultra sharp
            const g = ctx.createRadialGradient(sph.sx - Rpx * 0.24, sph.sy - Rpx * 0.28, Rpx * 0.18, sph.sx, sph.sy, Rpx);
            g.addColorStop(0.0, 'rgba(255, 255, 255, 0.20)');
            g.addColorStop(0.55, 'rgba(255, 255, 255, 0.03)');
            g.addColorStop(0.84, 'rgba(186, 202, 218, 0.14)');
            g.addColorStop(0.95, 'rgba(120, 136, 154, 0.30)');
            g.addColorStop(1.0, 'rgba(84, 98, 114, 0.48)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(sph.sx, sph.sy, Rpx, 0, Math.PI * 2);
            ctx.fill();

            // Crisp studio crescent reflection on upper-left dome
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.76)';
            ctx.lineWidth = Math.max(2.0, Rpx * 0.065);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(sph.sx, sph.sy, Rpx * 0.84, -Math.PI * 0.82, -Math.PI * 0.38);
            ctx.stroke();

            // Delicate outer optical glass rim
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.54)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(sph.sx, sph.sy, Rpx, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          },
        });

        // 8. Delicate rotating incident E-field vector arc outside the sphere (only after hover entry)
        if (enter > 0.04) {
          const eStart = [cSph[0] + eVec[0] * 0.64, cSph[1] + eVec[1] * 0.64, cSph[2] + eVec[2] * 0.64];
          const eTip = [cSph[0] + eVec[0] * 0.96, cSph[1] + eVec[1] * 0.96, cSph[2] + eVec[2] * 0.96];
          const pe0 = proj(...eStart), pe1 = proj(...eTip);
          items.push({
            z: (pe0.z + pe1.z) * 0.5 - 0.72,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = 0.72 * enter;
              ctx.strokeStyle = '#0e7490';
              ctx.lineWidth = 2.0;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(pe0.sx, pe0.sy);
              ctx.lineTo(pe1.sx, pe1.sy);
              ctx.stroke();
              const dx = pe1.sx - pe0.sx, dy = pe1.sy - pe0.sy, l = Math.hypot(dx, dy) || 1;
              const ux = dx / l, uy = dy / l, px = -uy, py = ux;
              ctx.fillStyle = '#0e7490';
              ctx.beginPath();
              ctx.moveTo(pe1.sx, pe1.sy);
              ctx.lineTo(pe1.sx - ux * 8 + px * 4, pe1.sy - uy * 8 + py * 4);
              ctx.lineTo(pe1.sx - ux * 8 - px * 4, pe1.sy - uy * 8 - py * 4);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            },
          });
        }
      },
    },

    // NO.166 旅行者号铍铜卷展管式 V 形接收天线 — cover-aligned front golden cylindrical hub + ±45° gold V-dipole tubes
    '166': {
      yaw0: 0.0, pitch0: 0.0, dist: 4.05, shadowY: -1.04, metalRgb: GOLD,
      render({ ctx, proj, items, elapsed, inst, colorEnv, enter, W }) {
        drawShadow(ctx, proj, W, -1.04, 0.30);
        if (enter > 0.04) {
          for (let wi = 0; wi < 2; wi++) {
            const wp = (elapsed * 0.44 + wi * 0.5) % 1;
            const zw = -1.1 + wp * 2.2;
            const alpha = Math.sin(wp * Math.PI) * 0.22 * enter;
            ctx.save();
            ctx.strokeStyle = `rgba(14, 116, 144, ${alpha.toFixed(3)})`;
            ctx.setLineDash([5, 6]);
            ctx.lineWidth = 1.3;
            const pL = proj(-1.25, 0.38, zw);
            const pR = proj(1.25, 0.38, zw);
            ctx.beginPath();
            ctx.moveTo(pL.sx, pL.sy);
            ctx.lineTo(pR.sx, pR.sy);
            ctx.stroke();
            ctx.restore();
          }
        }
        // Tall golden cylindrical MLI spacecraft hub at bottom (exact cover silhouette!)
        addLine(items, proj, ctx, [0, -0.88, 0], [0, -0.26, 0], 0.23, [202, 162, 68], 0.03);
        addLine(items, proj, ctx, [0, -0.94, 0], [0, -0.80, 0], 0.25, DARK_METAL, 0.04);
        // True ±45° (90° included angle) V-dipole beryllium-copper STEM tubes rising from hub top!
        const armL = 1.56;
        const segs = 20;
        const yHub = -0.34;
        for (const side of [-1, 1]) {
          const dx = side * Math.SQRT1_2;
          const dy = Math.SQRT1_2;
          // Golden launch collar sleeve at base of each arm
          addLine(items, proj, ctx, [dx * 0.10, yHub + dy * 0.10, 0], [dx * 0.26, yHub + dy * 0.26, 0], 0.044, BRASS, -0.01);
          for (let i = 0; i < segs; i++) {
            const u0 = i / segs, u1 = (i + 1) / segs;
            const mag = 1 - ((u0 + u1) * 0.5) * 0.92;
            addLine(
              items, proj, ctx,
              [dx * (0.20 + u0 * (armL - 0.20)), yHub + dy * (0.20 + u0 * (armL - 0.20)), 0],
              [dx * (0.20 + u1 * (armL - 0.20)), yHub + dy * (0.20 + u1 * (armL - 0.20)), 0],
              0.026, heatColor(mag * colorEnv)
            );
          }
          for (const tu of [0.34, 0.66]) {
            const r = 0.20 + tu * (armL - 0.20);
            const mid = proj(dx * r, yHub + dy * r, 0);
            items.push({
              z: mid.z - 0.06,
              draw: () => drawArrow(
                ctx,
                proj(dx * (r - 0.15), yHub + dy * (r - 0.15), 0),
                proj(dx * (r + 0.15), yHub + dy * (r + 0.15), 0),
                side * (inst >= 0 ? 1 : -1),
                (1 - tu * 0.78) * (0.38 + 0.78 * Math.abs(inst)),
                0.82
              ),
            });
          }
          const tip = proj(dx * armL, yHub + dy * armL, 0);
          items.push({ z: tip.z, draw: () => drawSphere(ctx, tip, 0.036 * tip.s, BRASS) });
        }
      },
    },
  };

  window.__ANTENNA_3D_HELPERS = {
    heatColor,
    rawHeatColor,
    mixRgb,
    getEnter: () => _enter,
    shade,
    drawArrow,
    drawTubeSeg,
    drawSphere,
    drawShadow,
    drawEllipseRing,
    drawPolylineTube,
    drawHubBox,
    drawDiscPlate,
    addLine,
    STEEL,
    DARK_METAL,
    BRASS,
    COPPER,
    GOLD,
    FERRITE,
  };

  window.__WIRE_3D_IDS = Object.keys(SCENES);
  window.__WIRE_3D_SET = new Set(window.__WIRE_3D_IDS);

  window.__registerAntenna3DScenes = function registerAntenna3DScenes(extraScenes) {
    if (!extraScenes || typeof extraScenes !== 'object') return;
    Object.assign(SCENES, extraScenes);
    window.__WIRE_3D_IDS = Object.keys(SCENES);
    window.__WIRE_3D_SET = new Set(window.__WIRE_3D_IDS);
  };

  function sampleCoverBg(host) {
    try {
      const img = host && host.querySelector ? host.querySelector('img') : null;
      if (!img || !img.complete || !img.naturalWidth) return '#ffffff';
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = 4;
      const g = c.getContext('2d');
      if (!g) return '#ffffff';
      g.drawImage(img, 0, 0, 4, 4);
      const d = g.getImageData(0, 0, 1, 1).data;
      if (d[3] > 200 && d[0] >= 225 && d[1] >= 225 && d[2] >= 225) {
        return `rgb(${d[0]},${d[1]},${d[2]})`;
      }
    } catch (_) {}
    return '#ffffff';
  }

  window.__mountWireAntenna3D = function mountWireAntenna3D(id, canvas, trackEl) {
    const scene = SCENES[id];
    if (!scene || !canvas) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let rafId = 0;
    let alive = true;
    let lastNow = performance.now();
    let simTime = 0;
    let entryMx = null;
    let entryMy = null;
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;

    const host = trackEl || canvas;
    const bgFill = sampleCoverBg(host);

    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (entryMx === null) {
        entryMx = nx;
        entryMy = ny;
      }
      targetMx = Math.max(-1, Math.min(1, nx - entryMx));
      targetMy = Math.max(-1, Math.min(1, ny - entryMy));
    };
    const onLeaveMove = () => {
      targetMx = 0;
      targetMy = 0;
    };
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeaveMove, { passive: true });

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || 420));
      const h = Math.max(180, Math.round(rect.height || 315));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const kinFn = (window.__ANTENNA_TRANSITION && window.__ANTENNA_TRANSITION.computeHoverKinematics) || ((elapsed, cfg) => ({
      enter: Math.min(1, Math.max(0, (elapsed - 0.18) / 0.6)),
      bobEase: Math.min(1, Math.max(0, (elapsed - 0.18) / 0.78)),
      pointerEase: Math.min(1, Math.max(0, (elapsed - 0.28) / 0.77)),
      hudAlpha: Math.min(1, Math.max(0, (elapsed - 0.30) / 0.46)),
      spinDelta: cfg && cfg.yawSwing != null
        ? Math.sin(Math.max(0, elapsed - 0.16) * (cfg.swingRate || 0.55)) * cfg.yawSwing
        : Math.max(0, elapsed - 0.16) * (cfg && cfg.spinRate != null ? cfg.spinRate : 0.72),
      pitchBob: Math.sin(Math.max(0, elapsed - 0.16) * 0.55) * 0.065,
      pitchDrift: (cfg && cfg.pitchDrift ? cfg.pitchDrift : 0) * Math.min(1, elapsed),
      yawDrift: (cfg && cfg.yawDrift ? cfg.yawDrift : 0) * Math.min(1, elapsed),
    }));

    const frame = (now) => {
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      const leaving = canvas.dataset && canvas.dataset.leaving === '1';
      simTime += dt * (leaving ? 0.22 : 1.0);
      const elapsed = simTime;

      const { w: W, h: H } = resize();
      const kin = kinFn(elapsed, scene);

      mx += (targetMx - mx) * 0.08;
      my += (targetMy - my) * 0.08;

      const yaw = (scene.yaw0 != null ? scene.yaw0 : 0.3) + kin.spinDelta + kin.yawDrift + mx * 0.68 * kin.pointerEase;
      const pitch = (scene.pitch0 != null ? scene.pitch0 : 0.18) + kin.pitchBob + kin.pitchDrift - my * 0.36 * kin.pointerEase;
      const wt = elapsed * 3.1;
      const inst = Math.cos(wt);
      const colorEnv = 0.58 + 0.42 * Math.abs(inst);

      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const dist = scene.dist || 5.4;
      const focal = Math.min(W, H) * 1.48;
      const cxOff = W * (0.5 + (scene.offsetX || 0));
      const cyOff = H * (0.48 + (scene.offsetY || 0));

      const proj = (x, y, z) => {
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const s = focal / (dist + z2);
        return { sx: cxOff + x1 * s, sy: cyOff - y2 * s, z: z2, s };
      };

      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, W, H);

      _enter = kin.enter;
      _metalRgb = scene.metalRgb || null;
      const items = [];
      scene.render({ ctx, proj, items, elapsed, wt, inst, colorEnv, enter: kin.enter, W, H });

      items.sort((a, b) => b.z - a.z);
      for (const it of items) it.draw();
      _enter = 1;
      _metalRgb = null;

      if (kin.hudAlpha > 0.02) {
        const deg = Math.round(((wt * 180) / Math.PI) % 360);
        const customHud = typeof scene.hudText === 'function' ? scene.hudText({ elapsed, wt, deg }) : null;
        const isRichHud = Boolean(customHud || scene.fieldMode === 'aperture');
        ctx.save();
        ctx.globalAlpha = kin.hudAlpha;
        ctx.font = isRichHud
          ? '500 11px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", ui-sans-serif, system-ui, -apple-system, sans-serif'
          : '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = scene.hudColor || (scene.fieldMode === 'aperture' ? 'rgba(15, 118, 110, 0.88)' : 'rgba(100, 116, 139, 0.82)');
        ctx.fillText(customHud || (scene.fieldMode === 'aperture' ? `口径场 · ωt = ${deg}°` : `ωt = ${deg}°`), 12, H - 11);
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeaveMove);
    };
  };

  // Back-compat alias for any external caller
  window.__mountFoldedDipole3D = (canvas, trackEl) => window.__mountWireAntenna3D('003', canvas, trackEl);
})();
