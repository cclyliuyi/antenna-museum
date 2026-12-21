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

  function heatColor(t) {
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

  function shade([r, g, b], k) {
    const c = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return `rgb(${c(r * k)},${c(g * k)},${c(b * k)})`;
  }

  function drawArrow(ctx, p1, p2, dir, alpha, scale) {
    if (alpha < 0.08) return;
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
    ctx.globalAlpha = Math.min(0.96, alpha);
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
    ctx.save();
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

  // Per-antenna 3D scene builders
  const SCENES = {
    // NO.001 赫兹电基本振子 — uniform current + brass end-loading spheres
    '001': {
      yaw0: 0.35, pitch0: 0.22, dist: 5.2, shadowY: -0.72,
      render({ ctx, proj, items, elapsed, wt, inst, colorEnv, W }) {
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
          // Brass end-loading capacitive sphere
          const sp = proj(side * (halfLen + 0.20), 0, 0);
          items.push({
            z: sp.z,
            draw: () => drawSphere(ctx, sp, 0.23 * sp.s, BRASS),
          });
        }
        // Central spark glow
        const gp = proj(0, 0, 0);
        items.push({
          z: gp.z - 0.05,
          draw: () => {
            const r = (0.065 + 0.03 * Math.abs(inst)) * gp.s;
            const g = ctx.createRadialGradient(gp.sx, gp.sy, 0, gp.sx, gp.sy, r * 2.2);
            g.addColorStop(0, `rgba(255, 250, 220, ${(0.55 + 0.45 * Math.abs(inst)).toFixed(2)})`);
            g.addColorStop(0.45, `rgba(245, 158, 11, ${(0.40 + 0.45 * Math.abs(inst)).toFixed(2)})`);
            g.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(gp.sx, gp.sy, r * 2.2, 0, Math.PI * 2);
            ctx.fill();
          },
        });
      },
    },

    // NO.002 中心馈电半波振子 — sinusoidal standing wave + center coax balun
    '002': {
      yaw0: 0.25, pitch0: 0.18, dist: 5.2, shadowY: -0.78,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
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
          addLine(items, proj, ctx, [u0 * halfSpan, 0.1, 0], [u1 * halfSpan, 0.1, 0], 0.048, rgb);
        }
        for (const tu of [-0.68, -0.34, 0.34, 0.68]) {
          const mag = Math.cos(Math.PI * 0.49 * tu);
          const mid = proj(tu * halfSpan, 0.1, 0);
          items.push({
            z: mid.z - 0.06,
            draw: () => drawArrow(ctx, proj((tu - 0.11) * halfSpan, 0.1, 0), proj((tu + 0.11) * halfSpan, 0.1, 0), inst >= 0 ? 1 : -1, Math.abs(mag) * (0.35 + 0.85 * Math.abs(inst))),
          });
        }
        // Feed insulator + vertical coax stem + brass connector
        addLine(items, proj, ctx, [0, 0.02, 0], [0, -0.66, 0], 0.036, BRASS, 0.02);
        const hub = proj(0, 0.1, 0);
        items.push({
          z: hub.z - 0.08,
          draw: () => drawHubBox(ctx, proj, [0, 0.1, 0], 0.24, 0.20, '#e2e8f0', false, 0.55 + 0.45 * Math.abs(inst)),
        });
      },
    },

    // NO.003 折合半波振子 — exact verified flagship design
    '003': {
      yaw0: 0.22, pitch0: 0.16, dist: 5.4, shadowY: -0.78,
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

    // NO.004 四斜地网垂直单极子 — vertical whip + 4 sloping 45° ground radials
    '004': {
      yaw0: 0.45, pitch0: 0.22, dist: 5.4, shadowY: -0.92,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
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
        addLine(items, proj, ctx, [0, yHub - 0.08, 0], [0, -0.88, 0], 0.028, DARK_METAL, 0.02);
        const hub = proj(0, yHub, 0);
        items.push({ z: hub.z - 0.08, draw: () => drawHubBox(ctx, proj, [0, yHub, 0], 0.19, 0.15, '#94a3b8', false, 0.6 + 0.4 * Math.abs(inst)) });
      },
    },

    // NO.005 同轴套筒偶极子 — thin upper whip + thicker lower coaxial sleeve skirt
    '005': {
      yaw0: 0.3, pitch0: 0.16, dist: 5.0, shadowY: -1.04,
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
        // Thin white PTFE insulator collar & lower coax feedline
        addLine(items, proj, ctx, [0, -0.06, 0], [0, 0.06, 0], 0.068, [226, 232, 240], -0.02);
        addLine(items, proj, ctx, [0, -0.92, 0], [0, -1.16, 0], 0.028, DARK_METAL, 0.03);
      },
    },

    // NO.006 经典八木—宇田引向阵 — upgraded from Scheme A video to live Scheme B!
    '006': {
      yaw0: 0.72, pitch0: 0.24, dist: 5.8, shadowY: -0.82,
      render({ ctx, proj, items, elapsed, wt, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.82, 0.36);
        // End-fire traveling wave arcs propagating toward +z (directors side)
        for (let wi = 0; wi < 3; wi++) {
          const wp = (elapsed * 0.65 + wi / 3) % 1;
          const zArc = 0.65 + wp * 1.45;
          const wArc = 0.35 + wp * 0.85;
          const alpha = Math.sin(wp * Math.PI) * 0.28;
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
        // Smooth longitudinal boom & vertical mounting mast
        addLine(items, proj, ctx, [0, 0.16, -1.28], [0, 0.16, 1.38], 0.032, STEEL, 0.04);
        addLine(items, proj, ctx, [0, 0.16, -0.25], [0, -0.78, -0.25], 0.034, DARK_METAL, 0.05);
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

    // NO.007 电小磁环与屏蔽测向环 — uniform circular copper loop + top cap + inner coupling loop
    '007': {
      yaw0: 0.35, pitch0: 0.14, dist: 5.3, shadowY: -0.96,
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

    // NO.008 边中馈电全波方环 — 45° rotated DIAMOND quad loop + pale fiberglass X-spreader cross + lower-left side feed!
    '008': {
      yaw0: 0.34, pitch0: 0.14, dist: 5.5, shadowY: -1.04,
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

    // NO.009 十字交叉正交蝙蝠翼天线 — WIDE scalloped butterfly-wing outer contours + curved inner ribs + thick central mast!
    '009': {
      yaw0: 0.44, pitch0: 0.18, dist: 5.7, shadowY: -1.06,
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

    // NO.010 轴向模螺旋天线 — ground reflector disc + traveling wave climbing 5.5-turn helix
    '010': {
      yaw0: 0.5, pitch0: 0.24, dist: 5.7, shadowY: -1.04,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -1.04, 0.30);
        // Ground reflector disc
        const disc = proj(0, -0.86, 0);
        items.push({
          z: disc.z + 0.15,
          draw: () => drawDiscPlate(ctx, proj, 0, -0.86, 0, 0.72, 'rgba(203,213,225,0.92)', '#64748b', 36),
        });
        // Helical end-fire wave rings spiraling off the top
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.62 + wi * 0.5) % 1;
          const yw = 0.88 + wp * 0.65;
          const rw = 0.24 + wp * 0.42;
          const alpha = Math.sin(wp * Math.PI) * 0.26;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a + elapsed * 3) * rw, yw, Math.sin(a + elapsed * 3) * rw], 28, `rgba(15,118,110,${alpha.toFixed(3)})`, 1.35, [4, 4]);
        }
        // 5.5-turn helix with traveling wave cos(wt - k*s)
        const turns = 5.5;
        const totalSegs = 96;
        const rH = 0.38;
        const yStart = -0.80;
        const yEnd = 0.86;
        const pts = [];
        for (let i = 0; i <= totalSegs; i++) {
          const t = i / totalSegs;
          const ang = t * turns * Math.PI * 2;
          pts.push([Math.cos(ang) * rH, yStart + t * (yEnd - yStart), Math.sin(ang) * rH]);
        }
        for (let i = 0; i < totalSegs; i++) {
          const t = i / totalSegs;
          const tw = Math.cos(wt * 1.4 - t * 14.0);
          const rgb = heatColor(0.28 + 0.72 * Math.abs(tw));
          addLine(items, proj, ctx, pts[i], pts[i + 1], 0.032, rgb);
          if (i % 14 === 6) {
            const a = pts[i];
            const b = pts[i + 2];
            const mid = proj((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
            items.push({
              z: mid.z - 0.06,
              draw: () => drawArrow(ctx, proj(a[0], a[1], a[2]), proj(b[0], b[1], b[2]), tw >= 0 ? 1 : -1, 0.35 + 0.65 * Math.abs(tw), 0.76),
            });
          }
        }
        // Central dielectric support rod
        addLine(items, proj, ctx, [0, -0.86, 0], [0, 0.86, 0], 0.022, [203, 213, 225], 0.01);
      },
    },

    // NO.101 铁氧体磁棒天线 — raised ferrite rod on twin cradles above beige desktop tuning box w/ round dark dial!
    '101': {
      yaw0: 0.36, pitch0: 0.16, dist: 5.4, shadowY: -0.96,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.96, 0.34);
        const yRod = 0.28;
        const fluxPulse = 0.16 + 0.20 * Math.abs(inst);
        for (const sign of [-1, 1]) {
          for (const rad of [0.32, 0.54]) {
            drawEllipseRing(
              ctx, proj,
              (a) => [Math.cos(a) * (1.05 + rad * 0.48), yRod + sign * (0.14 + Math.sin(a) * rad * 0.48), 0],
              36, `rgba(14,116,144,${fluxPulse.toFixed(3)})`, 1.2, [4, 5]
            );
          }
        }
        // Twin cradle posts supporting the ferrite rod above beige desktop tuning box
        for (const sx of [-0.42, 0.42]) {
          addLine(items, proj, ctx, [sx, -0.22, 0], [sx, yRod - 0.10, 0], 0.036, [224, 214, 192], 0.04);
        }
        // Beige/cream desktop tuning box w/ round dark tuning dial & gold side jack (exact cover landmark!)
        const bp = proj(0, -0.44, 0);
        items.push({
          z: bp.z + 0.06,
          draw: () => {
            const c = proj(0, -0.44, 0);
            const bw = 0.92 * c.s, bh = 0.44 * c.s;
            ctx.save();
            const grad = ctx.createLinearGradient(c.sx, c.sy - bh * 0.5, c.sx, c.sy + bh * 0.5);
            grad.addColorStop(0, '#f3e8d2');
            grad.addColorStop(1, '#d8c7a8');
            ctx.fillStyle = grad;
            ctx.strokeStyle = '#9c8b6e';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(c.sx - bw * 0.5, c.sy - bh * 0.5, bw, bh, 5);
            ctx.fill();
            ctx.stroke();
            // Center round dark dial knob w/ white pointer
            const kr = bh * 0.30;
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.arc(c.sx, c.sy, kr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(c.sx, c.sy);
            ctx.lineTo(c.sx + kr * 0.65, c.sy - kr * 0.45);
            ctx.stroke();
            // Small gold jack on left
            ctx.fillStyle = '#d4a038';
            ctx.beginPath();
            ctx.arc(c.sx - bw * 0.32, c.sy, bh * 0.13, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          },
        });
        // Dark matte ferrite rod core
        addLine(items, proj, ctx, [-1.05, yRod, 0], [1.05, yRod, 0], 0.125, FERRITE, 0.01);
        for (const sx of [-1.06, 1.06]) {
          addLine(items, proj, ctx, [sx, yRod, 0], [sx * 1.02, yRod, 0], 0.132, DARK_METAL);
        }
        // Three copper windings matching cover photo
        const coils = [
          { x0: -0.92, x1: -0.50, turns: 10, phase: 1.0 },
          { x0: -0.15, x1: 0.15, turns: 7, phase: 0.88 },
          { x0: 0.50, x1: 0.92, turns: 10, phase: 1.0 },
        ];
        const rC = 0.165;
        for (const coil of coils) {
          const totalSegs = coil.turns * 10;
          const uRgb = heatColor(0.92 * coil.phase * colorEnv);
          let prev = null;
          for (let i = 0; i <= totalSegs; i++) {
            const t = i / totalSegs;
            const x = coil.x0 + t * (coil.x1 - coil.x0);
            const ang = t * coil.turns * Math.PI * 2;
            const cur = [x, yRod + Math.cos(ang) * rC, Math.sin(ang) * rC];
            if (prev) addLine(items, proj, ctx, prev, cur, 0.022, uRgb);
            prev = cur;
          }
          const tx = (coil.x0 + coil.x1) * 0.5;
          const mid = proj(tx, yRod + rC, 0);
          items.push({
            z: mid.z - 0.1,
            draw: () => drawArrow(ctx, proj(tx, yRod + rC, -0.09), proj(tx, yRod + rC, 0.09), inst >= 0 ? 1 : -1, 0.42 + 0.65 * Math.abs(inst), 0.72),
          });
        }
      },
    },

    // NO.104 法向模螺旋加感鞭状天线 — gold SMA base + translucent black rubber cutaway shroud over glowing coil!
    '104': {
      yaw0: 0.28, pitch0: 0.16, dist: 5.1, shadowY: -1.12,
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
            const wBot = Math.max(8, 0.115 * pBotS.s), wTop = Math.max(6, 0.082 * pTopS.s);
            ctx.save();
            ctx.fillStyle = 'rgba(24, 30, 38, 0.24)';
            ctx.strokeStyle = 'rgba(30, 41, 59, 0.62)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(pBotS.sx - wBot, pBotS.sy);
            ctx.lineTo(pTopS.sx - wTop, pTopS.sy);
            ctx.arc(pTopS.sx, pTopS.sy, wTop, Math.PI, 0, false);
            ctx.lineTo(pBotS.sx + wBot, pBotS.sy);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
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
          const r = 0.084 * (1 - 0.26 * t);
          const ang = t * turns * Math.PI * 2;
          const cur = [Math.cos(ang) * r, y, Math.sin(ang) * r];
          const mag = Math.cos(Math.PI * 0.48 * t);
          if (prev) addLine(items, proj, ctx, prev, cur, 0.022, heatColor(Math.abs(mag) * colorEnv));
          prev = cur;
        }
        const tp = proj(0, 0.96, 0);
        items.push({ z: tp.z, draw: () => drawSphere(ctx, tp, 0.068 * tp.s, [34, 40, 48]) });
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

    // NO.105 三叶草 / 斜叶轮圆极化天线 — 3 skewed 120° wire lobes
    '105': {
      yaw0: 0.42, pitch0: 0.34, dist: 5.2, shadowY: -0.96,
      render({ ctx, proj, items, elapsed, wt, colorEnv, W }) {
        drawShadow(ctx, proj, W, -0.96, 0.28);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.56 + wi * 0.5) % 1;
          const r = 0.36 + wp * 1.12;
          const alpha = Math.sin(wp * Math.PI) * 0.20;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.18, Math.sin(a) * r], 36, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.3, [4, 5]);
        }
        // Central coax stem + brass hub
        addLine(items, proj, ctx, [0, -0.88, 0], [0, 0.18, 0], 0.032, COPPER, 0.03);
        const hub = proj(0, 0.18, 0);
        items.push({ z: hub.z - 0.06, draw: () => drawSphere(ctx, hub, 0.075 * hub.s, BRASS) });

        // 3 skewed cloverleaf lobes spaced by 120°, tilted ~45°
        for (let k = 0; k < 3; k++) {
          const az = (k / 3) * Math.PI * 2;
          const ph = az;
          const lInst = Math.cos(wt + ph);
          const segs = 28;
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const s = i / segs;
            const a = s * Math.PI; // arch from 0 out to rMax and back
            const rad = Math.sin(a) * 0.78;
            const y = 0.18 + Math.sin(a) * Math.cos(a * 1.15) * 0.58 + (s - 0.5) * 0.10;
            const twist = az + (s - 0.5) * 1.32;
            pts.push([Math.cos(twist) * rad, y, Math.sin(twist) * rad]);
          }
          for (let i = 0; i < segs; i++) {
            const s = (i + 0.5) / segs;
            const tw = Math.cos(wt * 1.2 - s * 3.1 + ph);
            addLine(items, proj, ctx, pts[i], pts[i + 1], 0.026, heatColor(0.32 + 0.68 * Math.abs(tw)));
          }
          const mid = proj(...pts[14]);
          items.push({
            z: mid.z - 0.06,
            draw: () => drawArrow(ctx, proj(...pts[12]), proj(...pts[16]), lInst >= 0 ? 1 : -1, 0.36 + 0.70 * Math.abs(lInst), 0.78),
          });
        }
      },
    },

    // NO.122 高增益同轴共线全向阵 — 6 stacked in-phase half-wave segments + faint radome
    '122': {
      yaw0: 0.25, pitch0: 0.14, dist: 5.5, shadowY: -1.16,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.16, 0.20);
        // Tight flat pancake equatorial wave rings
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.60 + wi * 0.5) % 1;
          const r = 0.28 + wp * 1.28;
          const alpha = Math.sin(wp * Math.PI) * 0.24;
          drawEllipseRing(ctx, proj, (a) => [Math.cos(a) * r, 0.02, Math.sin(a) * r], 40, `rgba(14,116,144,${alpha.toFixed(3)})`, 1.4, [4, 5]);
        }
        // Subtle mounting flange
        const flange = proj(0, -1.04, 0);
        items.push({ z: flange.z + 0.04, draw: () => drawDiscPlate(ctx, proj, 0, -1.04, 0, 0.16, 'rgba(148,163,184,0.88)', '#475569', 20) });

        // 5 stacked collinear half-wave segments all pulsing IN PHASE (matches 五节同轴共线全向阵)!
        const nSeg = 5;
        const yMin = -0.96;
        const segH = 0.35;
        const gap = 0.055;
        for (let s = 0; s < nSeg; s++) {
          const y0 = yMin + s * (segH + gap);
          const sub = 6;
          for (let i = 0; i < sub; i++) {
            const u0 = -1 + (2 * i) / sub;
            const u1 = -1 + (2 * (i + 1)) / sub;
            const mag = Math.cos(Math.PI * 0.44 * ((u0 + u1) * 0.5));
            addLine(items, proj, ctx, [0, y0 + (u0 + 1) * 0.5 * segH, 0], [0, y0 + (u1 + 1) * 0.5 * segH, 0], 0.036, heatColor(Math.abs(mag) * colorEnv));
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
            addLine(items, proj, ctx, [0, y0 + segH, 0], [0, y0 + segH + gap, 0], 0.044, [226, 232, 240]);
          }
        }
        // Ultra-faint translucent fiberglass radome outline
        ctx.save();
        const pTop = proj(0, 1.08, 0);
        const pBot = proj(0, -1.02, 0);
        const halfW = Math.max(8, 0.088 * ((pTop.s + pBot.s) * 0.5));
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.fillStyle = 'rgba(241, 245, 249, 0.18)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.roundRect(pTop.sx - halfW, pTop.sy - 6, halfW * 2, pBot.sy - pTop.sy + 8, halfW);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },

    // NO.130 三轴正交各向同性 EMC 场强探头 — HORIZONTAL black handle (left) + clear glass sphere (right) matching cover!
    '130': {
      yaw0: 0.32, pitch0: 0.16, dist: 5.5, shadowY: -0.92,
      render({ ctx, proj, items, elapsed, wt, W }) {
        drawShadow(ctx, proj, W, -0.92, 0.32);
        const cx = 0.50, cy = 0.02;
        const ex = Math.cos(wt * 0.7), ey = Math.sin(wt * 0.45) * 0.7, ez = Math.sin(wt * 0.7);
        const elen = Math.hypot(ex, ey, ez) || 1;
        const eVec = [ex / elen, ey / elen, ez / elen];

        // Horizontal matte-black cylindrical handle on the left + silver transition collar
        addLine(items, proj, ctx, [-1.26, cy, 0], [-0.14, cy, 0], 0.095, [34, 40, 48], 0.02);
        addLine(items, proj, ctx, [-0.22, cy, 0], [-0.04, cy, 0], 0.108, [186, 196, 208], 0.01);
        addLine(items, proj, ctx, [-0.06, cy, 0], [cx - 0.10, cy, 0], 0.036, STEEL, 0.01);

        // Clear translucent spherical glass radome on the right enclosing 3 orthogonal sensor dipoles!
        const sph = proj(cx, cy, 0);
        items.push({
          z: sph.z - 0.16,
          draw: () => {
            const Rpx = 0.66 * sph.s;
            ctx.save();
            const g = ctx.createRadialGradient(sph.sx - Rpx * 0.28, sph.sy - Rpx * 0.30, Rpx * 0.08, sph.sx, sph.sy, Rpx);
            g.addColorStop(0.0, 'rgba(255, 255, 255, 0.55)');
            g.addColorStop(0.55, 'rgba(226, 238, 248, 0.16)');
            g.addColorStop(0.88, 'rgba(148, 163, 184, 0.24)');
            g.addColorStop(1.0, 'rgba(100, 116, 139, 0.42)');
            ctx.fillStyle = g;
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.56)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(sph.sx, sph.sy, Rpx, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          },
        });

        const head = proj(cx, cy, 0);
        items.push({ z: head.z, draw: () => drawSphere(ctx, head, 0.10 * head.s, DARK_METAL) });

        // 3 mutually orthogonal glowing sensor dipoles inside the clear glass sphere
        const s2 = Math.SQRT1_2, s3 = 1 / Math.sqrt(3), s6 = 1 / Math.sqrt(6);
        const axes = [
          [Math.sqrt(2 / 3), s3, 0],
          [-s6, s3, s2],
          [-s6, s3, -s2],
        ];
        const armL = 0.48;
        for (const ax of axes) {
          const dot = ax[0] * eVec[0] + ax[1] * eVec[1] + ax[2] * eVec[2];
          const resp = Math.abs(dot);
          const rgb = heatColor(0.18 + 0.82 * resp);
          for (const side of [-1, 1]) {
            const p0 = [cx + ax[0] * side * 0.09, cy + ax[1] * side * 0.09, ax[2] * side * 0.09];
            const p1 = [cx + ax[0] * side * armL, cy + ax[1] * side * armL, ax[2] * side * armL];
            addLine(items, proj, ctx, p0, p1, 0.022, rgb);
            const tip = proj(p1[0], p1[1], p1[2]);
            items.push({ z: tip.z, draw: () => drawSphere(ctx, tip, 0.042 * tip.s, GOLD) });
            const mid = proj((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5);
            items.push({
              z: mid.z - 0.06,
              draw: () => drawArrow(ctx, proj(p0[0], p0[1], p0[2]), proj(p1[0], p1[1], p1[2]), dot >= 0 ? side : -side, 0.25 + 0.75 * resp, 0.66),
            });
          }
        }
      },
    },

    // NO.166 旅行者号铍铜卷展管式 V 形接收天线 — tall golden cylindrical MLI hub + true ±45° (90°) V-dipole tubes!
    '166': {
      yaw0: 0.30, pitch0: 0.18, dist: 5.7, shadowY: -1.04,
      render({ ctx, proj, items, elapsed, inst, colorEnv, W }) {
        drawShadow(ctx, proj, W, -1.04, 0.30);
        for (let wi = 0; wi < 2; wi++) {
          const wp = (elapsed * 0.44 + wi * 0.5) % 1;
          const zw = -1.1 + wp * 2.2;
          const alpha = Math.sin(wp * Math.PI) * 0.22;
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
        // Tall golden cylindrical MLI spacecraft hub at bottom (exact cover silhouette!)
        addLine(items, proj, ctx, [0, -0.86, 0], [0, -0.26, 0], 0.21, [202, 162, 68], 0.03);
        addLine(items, proj, ctx, [0, -0.92, 0], [0, -0.78, 0], 0.23, DARK_METAL, 0.04);
        // True ±45° (90° included angle) V-dipole beryllium-copper STEM tubes rising from hub top!
        const armL = 1.48;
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

  window.__mountWireAntenna3D = function mountWireAntenna3D(id, canvas, trackEl) {
    const scene = SCENES[id];
    if (!scene || !canvas) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let rafId = 0;
    let alive = true;
    const t0 = performance.now();
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;

    const host = trackEl || canvas;
    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      targetMx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      targetMy = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onLeaveMove = () => { targetMx = 0; targetMy = 0; };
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

    const frame = (now) => {
      if (!alive) return;
      const { w: W, h: H } = resize();
      const elapsed = (now - t0) / 1000;
      mx += (targetMx - mx) * 0.1;
      my += (targetMy - my) * 0.1;

      const yaw = scene.yawSwing != null
        ? (scene.yaw0 || 0.3) + Math.sin(elapsed * (scene.swingRate || 0.55)) * scene.yawSwing + mx * 0.85
        : (scene.yaw0 || 0.3) + elapsed * (scene.spinRate != null ? scene.spinRate : 0.82) + mx * 0.85;
      const pitch = (scene.pitch0 || 0.18) + Math.sin(elapsed * 0.55) * 0.07 - my * 0.42;
      const wt = elapsed * 3.1;
      const inst = Math.cos(wt);
      const colorEnv = 0.58 + 0.42 * Math.abs(inst);

      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const dist = scene.dist || 5.4;
      const focal = Math.min(W, H) * 1.48;

      const proj = (x, y, z) => {
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const s = focal / (dist + z2);
        return { sx: W * 0.5 + x1 * s, sy: H * 0.48 - y2 * s, z: z2, s };
      };

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      const items = [];
      scene.render({ ctx, proj, items, elapsed, wt, inst, colorEnv, W, H });

      items.sort((a, b) => b.z - a.z);
      for (const it of items) it.draw();

      const deg = Math.round(((wt * 180) / Math.PI) % 360);
      const customHud = typeof scene.hudText === 'function' ? scene.hudText({ elapsed, wt, deg }) : null;
      const isRichHud = Boolean(customHud || scene.fieldMode === 'aperture');
      ctx.save();
      ctx.font = isRichHud
        ? '500 11px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", ui-sans-serif, system-ui, -apple-system, sans-serif'
        : '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = scene.hudColor || (scene.fieldMode === 'aperture' ? 'rgba(15, 118, 110, 0.88)' : 'rgba(100, 116, 139, 0.82)');
      ctx.fillText(customHud || (scene.fieldMode === 'aperture' ? `口径场 · ωt = ${deg}°` : `ωt = ${deg}°`), 12, H - 11);
      ctx.restore();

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
