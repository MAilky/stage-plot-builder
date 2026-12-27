/*
 * Front-panel painter for the rack builder. Everything is drawn in inches on
 * a 19" wide panel (1U = 1.75"), y down from the top of the unit, so a unit
 * can be laid out straight from a photo's proportions. Knobs, faders, lamps
 * and handles are also noted down so the 3D rack can stand them proud of the
 * panel. Original artwork only: no maker logos or wordmarks.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const PI = Math.PI;
  const UH = 1.75;

  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  const rngFrom = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (k >= 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= 1 + k; g *= 1 + k; b *= 1 + k; }
    return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  }

  // knob caps: [skirt, cap, pointer]
  const CAPS = {
    black: ['#141415', '#232326', '#f3f3f0'],
    silver: ['#8d9196', '#d9dbde', '#1c1c1e'],
    grey: ['#6d747c', '#a9aeb4', '#ffffff'],
    red: ['#6d1015', '#b7242c', '#ffffff'],
    maroon: ['#4b0d14', '#8f1c27', '#f2f2f2'],
    navy: ['#141d33', '#263a63', '#ffffff'],
    white: ['#b9b8b2', '#f4f2ec', '#222222'],
    blue: ['#1c4f86', '#2f74c0', '#ffffff'],
    sky: ['#2b7fa8', '#46b0d8', '#ffffff'],
    smoke: ['#53575d', '#8b9096', '#141518'],
    green: ['#155d36', '#22a05c', '#ffffff'],
    purple: ['#4a2668', '#7b42a8', '#ffffff'],
    yellow: ['#a57a0d', '#e0b020', '#111111'],
    orange: ['#9a4a0c', '#e2711d', '#111111'],
  };

  function painter(ctx, ppi, w, h, seed) {
    const rnd = rngFrom(seed);
    const knobs = [];
    const c = ctx;
    const P = {
      w, h, u: Math.round(h / UH), rnd, knobs, c,
      // ---- basic shapes (inches) ----
      rect(x, y, rw, rh, fill, o = {}) {
        c.beginPath();
        const r = Math.min(o.r || 0, rw / 2, rh / 2);
        if (r && c.roundRect) c.roundRect(x, y, rw, rh, r);
        else c.rect(x, y, rw, rh);
        if (fill) { c.fillStyle = fill; c.fill(); }
        if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.sw || 0.02; c.stroke(); }
      },
      circle(x, y, r, fill, o = {}) {
        c.beginPath();
        c.arc(x, y, r, 0, PI * 2);
        if (fill) { c.fillStyle = fill; c.fill(); }
        if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.sw || 0.02; c.stroke(); }
      },
      line(x1, y1, x2, y2, col, lw = 0.02) {
        c.strokeStyle = col; c.lineWidth = lw;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      },
      grad(x0, y0, x1, y1, stops) {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        stops.forEach(([t, col]) => g.addColorStop(t, col));
        return g;
      },
      radial(x, y, r, stops, off = 0.3) {
        const g = c.createRadialGradient(x - r * off, y - r * off, r * 0.05, x, y, r);
        stops.forEach(([t, col]) => g.addColorStop(t, col));
        return g;
      },
      // text is set in pixels so small sizes stay sharp; size is the cap height in inches
      text(str, x, y, size, col, o = {}) {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        const px = size * ppi * 1.38;
        const fam = o.font === 'serif' ? 'Georgia, "Times New Roman", serif' : o.font === 'mono' ? '"DejaVu Sans Mono", Consolas, monospace' : o.font === 'cond' ? '"Arial Narrow", "Roboto Condensed", Arial, sans-serif' : 'Helvetica, Arial, sans-serif';
        c.font = `${o.italic ? 'italic ' : ''}${o.bold === false ? '' : 'bold '}${px}px ${fam}`;
        c.textAlign = o.align || 'center';
        c.textBaseline = 'middle';
        c.fillStyle = col;
        if (o.spacing && 'letterSpacing' in c) c.letterSpacing = `${o.spacing * ppi}px`;
        const max = o.max ? o.max * ppi : undefined;
        if (o.angle) { c.translate(x * ppi, y * ppi); c.rotate((o.angle * Math.PI) / 180); c.fillText(str, 0, 0, max); } else c.fillText(str, x * ppi, y * ppi, max);
        c.restore();
      },

      // ---- the panel itself ----
      panel(col, o = {}) {
        const finish = o.finish || 'matte';
        P.rect(0, 0, w, h, col);
        if (finish === 'brushed' || finish === 'satin') {
          const n = Math.round(h * (finish === 'brushed' ? 70 : 30));
          for (let i = 0; i < n; i++) {
            const y = rnd() * h;
            c.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${0.035 + rnd() * 0.05})` : `rgba(0,0,0,${0.03 + rnd() * 0.05})`;
            c.fillRect(rnd() * w * 0.3 - 0.5, y, w * (0.5 + rnd()), 0.008 + rnd() * 0.012);
          }
        } else if (finish === 'matte') {
          for (let i = 0; i < w * h * 26; i++) {
            c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
            c.fillRect(rnd() * w, rnd() * h, 0.025, 0.025);
          }
        }
        // soft light from above, and the edges of the panel
        P.rect(0, 0, w, h, P.grad(0, 0, 0, h, [[0, 'rgba(255,255,255,0.12)'], [0.25, 'rgba(255,255,255,0.02)'], [1, 'rgba(0,0,0,0.16)']]));
        c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(0, 0, w, 0.03);
        c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, h - 0.04, w, 0.04);
      },
      // rack screws through the ears
      ears(o = {}) {
        const ys = P.u > 1 ? [0.28, h - 0.28] : [0.3, h - 0.3];
        if (P.u >= 3) ys.push(h / 2);
        const xs = w > 12 ? [0.31, w - 0.31] : [0.2, w - 0.2];
        xs.forEach((x) => ys.forEach((y) => {
          c.fillStyle = 'rgba(0,0,0,0.75)';
          P.rect(x - 0.17, y - 0.1, 0.34, 0.2, 'rgba(0,0,0,0.75)', { r: 0.1 });
          if (!o.bare) P.screw(x, y, 0.13);
        }));
        if (o.line !== false && w > 12) {
          P.line(0.64, 0, 0.64, h, 'rgba(0,0,0,0.25)', 0.02);
          P.line(w - 0.64, 0, w - 0.64, h, 'rgba(0,0,0,0.25)', 0.02);
        }
      },
      screw(x, y, r = 0.1, col = '#b9bcc0') {
        P.circle(x, y, r, P.radial(x, y, r, [[0, '#ffffff'], [0.35, col], [1, shade(col, -0.55)]]));
        const a = rnd() * PI;
        P.line(x - Math.cos(a) * r * 0.62, y - Math.sin(a) * r * 0.62, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, 'rgba(0,0,0,0.6)', r * 0.22);
        P.line(x + Math.sin(a) * r * 0.62, y - Math.cos(a) * r * 0.62, x - Math.sin(a) * r * 0.62, y + Math.cos(a) * r * 0.62, 'rgba(0,0,0,0.6)', r * 0.22);
      },

      // ---- controls ----
      // style: 'flat' (plain cap), 'skirt' (a wider skirt under the cap), 'chicken' (pointer),
      // 'metal' (machined silver), 'ring' (cap with a silver ring), 'cream' (big numbered dial)
      knob(x, y, r, kind = 'black', o = {}) {
        const [skirt, cap, ptr] = CAPS[kind] || CAPS.black;
        const style = o.style || (kind === 'silver' ? 'metal' : 'skirt');
        const a = ((o.a !== undefined ? o.a : Math.round(rnd() * 200 - 100)) * PI) / 180;
        if (o.scale !== false) {
          const col = o.scaleCol || 'rgba(235,235,230,0.85)';
          const n = o.steps || 11;
          const r1 = r * (o.scaleR || 1.22);
          for (let i = 0; i < n; i++) {
            const t = ((-135 + (270 * i) / (n - 1)) * PI) / 180;
            P.line(x + Math.sin(t) * r1, y - Math.cos(t) * r1, x + Math.sin(t) * (r1 + r * 0.16), y - Math.cos(t) * (r1 + r * 0.16), col, Math.max(0.014, r * 0.055));
          }
          if (o.nums) {
            o.nums.forEach((s, i) => {
              const t = ((-135 + (270 * i) / (o.nums.length - 1)) * PI) / 180;
              P.text(s, x + Math.sin(t) * (r1 + r * 0.45), y - Math.cos(t) * (r1 + r * 0.45), Math.max(0.07, r * 0.22), col);
            });
          }
        }
        // the shadow on the panel
        P.circle(x + r * 0.1, y + r * 0.2, r * 1.03, 'rgba(0,0,0,0.42)');
        if (style === 'chicken') {
          P.circle(x, y, r * 0.78, P.radial(x, y, r * 0.78, [[0, shade(skirt, 0.25)], [1, shade(skirt, -0.3)]]));
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.fillStyle = shade(cap, 0.04);
          c.beginPath();
          c.moveTo(-r * 0.34, r * 0.6); c.lineTo(-r * 0.3, -r * 0.35); c.lineTo(0, -r * 1.12); c.lineTo(r * 0.3, -r * 0.35); c.lineTo(r * 0.34, r * 0.6);
          c.closePath(); c.fill();
          c.fillStyle = ptr; c.fillRect(-r * 0.05, -r * 0.95, r * 0.1, r * 0.55);
          c.restore();
        } else if (style === 'metal') {
          P.circle(x, y, r, P.grad(x - r, y - r, x + r, y + r, [[0, '#f7f8fa'], [0.45, cap], [1, shade(skirt, -0.25)]]));
          for (let i = 0; i < 28; i++) {
            const t = (i / 28) * PI * 2;
            P.line(x + Math.cos(t) * r * 0.82, y + Math.sin(t) * r * 0.82, x + Math.cos(t) * r * 0.99, y + Math.sin(t) * r * 0.99, 'rgba(60,62,66,0.55)', r * 0.06);
          }
          P.circle(x, y, r * 0.76, P.radial(x, y, r * 0.76, [[0, '#ffffff'], [0.6, cap], [1, skirt]]));
          P.line(x + Math.sin(a) * r * 0.15, y - Math.cos(a) * r * 0.15, x + Math.sin(a) * r * 0.74, y - Math.cos(a) * r * 0.74, ptr, r * 0.13);
        } else if (style === 'dial') {
          // a clear numbered dial turning under a fixed index, with a cream cap
          // that has a black ring; o.a is how far the dial has turned (deg)
          const turn = o.a !== undefined ? o.a : 150;
          const at = (d, rr) => [x + Math.sin((d * PI) / 180) * rr, y - Math.cos((d * PI) / 180) * rr];
          P.circle(x, y, r, P.radial(x, y, r, [[0, '#ffffff'], [0.78, '#e9e9e4'], [1, '#babcb7']]), { stroke: 'rgba(0,0,0,0.4)', sw: r * 0.025 });
          for (let i = 0; i <= 50; i++) {
            const d = turn - 6 * i, long = i % 5 === 0;
            const [x1, y1] = at(d, r * 0.97), [x2, y2] = at(d, r * (long ? 0.83 : 0.89));
            P.line(x1, y1, x2, y2, '#1c1c1c', r * (long ? 0.04 : 0.02));
          }
          for (let n = 0; n <= 10; n++) {
            const d = turn - 30 * n, [tx, ty] = at(d, r * 0.71);
            P.text(String(n), tx, ty, r * 0.13, '#151515', { angle: ((d % 360) + 360) % 360 || 360 });
          }
          P.circle(x + r * 0.03, y + r * 0.07, r * 0.57, 'rgba(0,0,0,0.3)');
          P.circle(x, y, r * 0.56, P.radial(x - r * 0.1, y - r * 0.14, r * 0.66, [[0, '#fbfaf5'], [0.75, '#e3e0d4'], [1, '#aeaba0']]));
          P.circle(x, y, r * 0.45, '#161617');
          P.circle(x, y, r * 0.36, P.radial(x - r * 0.08, y - r * 0.1, r * 0.44, [[0, '#fdfcf7'], [1, '#d8d4c4']]));
        } else if (style === 'cream') {
          P.circle(x, y, r, P.radial(x, y, r, [[0, '#fbf8ee'], [0.8, '#ddd6c2'], [1, '#a59d88']]));
          for (let i = 0; i < 21; i++) {
            const t = a + ((-135 + 13.5 * i) * PI) / 180;
            P.line(x + Math.sin(t) * r * 0.66, y - Math.cos(t) * r * 0.66, x + Math.sin(t) * r * 0.82, y - Math.cos(t) * r * 0.82, '#2a2a2a', r * 0.035);
          }
          P.circle(x, y, r * 0.5, P.radial(x, y, r * 0.5, [[0, '#4a4a4d'], [1, '#0c0c0d']]));
          P.line(x, y, x + Math.sin(a) * r * 0.46, y - Math.cos(a) * r * 0.46, '#ffffff', r * 0.09);
        } else {
          if (style !== 'flat') P.circle(x, y, r, P.radial(x, y, r, [[0, shade(skirt, 0.22)], [0.75, skirt], [1, shade(skirt, -0.35)]]));
          const cr = style === 'flat' ? r : r * 0.68;
          P.circle(x, y, cr, P.radial(x, y, cr, [[0, shade(cap, 0.3)], [0.55, cap], [1, shade(cap, -0.35)]]));
          if (style === 'ring') P.circle(x, y, cr * 0.99, null, { stroke: '#cfd2d6', sw: r * 0.1 });
          P.line(x + Math.sin(a) * cr * (o.dot ? 0.6 : 0.08), y - Math.cos(a) * cr * (o.dot ? 0.6 : 0.08), x + Math.sin(a) * r * 0.94, y - Math.cos(a) * r * 0.94, ptr, r * (o.dot ? 0.2 : 0.14));
        }
        knobs.push({ x, y, r: style === 'cream' || style === 'dial' ? r * 0.55 : style === 'chicken' ? r * 0.7 : r * 0.86, col: style === 'cream' ? '#19191b' : style === 'dial' ? '#e6e3d8' : style === 'metal' ? '#c9ccd0' : cap });
        if (o.label) P.text(o.label, x, y + (o.labelAt || r * 1.62), o.size || 0.12, o.labelCol || o.scaleCol || '#e8e8e4', { max: r * 3.6 });
      },
      led(x, y, col, r = 0.07, on = true) {
        if (on) P.circle(x, y, r * 2.4, P.radial(x, y, r * 2.4, [[0, col + 'aa'], [1, col + '00']], 0));
        P.circle(x, y, r, P.radial(x, y, r, [[0, on ? '#ffffff' : shade(col, -0.3)], [0.4, on ? col : shade(col, -0.55)], [1, shade(col, -0.65)]]));
      },
      // a row or column of little meter LEDs
      ladder(x, y, n, step, o = {}) {
        const vert = o.vert;
        const size = o.size || step * 0.66;
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1 || 1);
          const col = o.cols ? o.cols[Math.min(o.cols.length - 1, Math.floor(t * o.cols.length))] : t < 0.6 ? '#35e06a' : t < 0.85 ? '#f4c331' : '#f0453a';
          const lit = o.lit === undefined ? i < n * 0.7 : i < o.lit;
          const px = vert ? x : x + i * step, py = vert ? y - i * step : y;
          P.rect(px - size / 2, py - size / 2, o.wide ? o.wide : size, size, lit ? col : shade(col, -0.7), { r: size * 0.25 });
        }
      },
      // VU or gain-reduction meter
      vu(x, y, mw, mh, o = {}) {
        const faces = { cream: ['#fbf0cd', '#e9d79c', '#2a2620'], amber: ['#ffd27a', '#e99a2c', '#3a2406'], white: ['#fbfbf6', '#e3e3da', '#222222'], black: ['#2a2b2e', '#141416', '#e8e8e6'], blue: ['#4f7fd8', '#1c3a7a', '#ffffff'], orange: ['#ffb64a', '#f07c12', '#3a1c02'] };
        const [f0, f1, ink] = faces[o.face || 'cream'];
        const b = o.bezel === undefined ? 0.09 : o.bezel;
        P.rect(x - b, y - b, mw + b * 2, mh + b * 2, o.bezelCol || '#151517', { r: o.round || 0.08, stroke: 'rgba(255,255,255,0.18)', sw: 0.015 });
        c.save();
        c.beginPath(); c.rect(x, y, mw, mh); c.clip();
        P.rect(x, y, mw, mh, P.radial(x + mw / 2, y + mh * 0.55, Math.max(mw, mh) * 0.75, [[0, f0], [1, f1]], 0));
        const cx = x + mw / 2, cy = y + mh * 1.12, R = mh * 0.86;
        c.strokeStyle = ink; c.lineWidth = 0.018;
        c.beginPath(); c.arc(cx, cy, R, -PI / 2 - 0.72, -PI / 2 + 0.3); c.stroke();
        c.strokeStyle = '#c0261c'; c.lineWidth = 0.055;
        c.beginPath(); c.arc(cx, cy, R, -PI / 2 + 0.3, -PI / 2 + 0.74); c.stroke();
        for (let i = 0; i <= 10; i++) {
          const t = -0.72 + i * 0.146;
          P.line(cx + Math.sin(t) * R, cy - Math.cos(t) * R, cx + Math.sin(t) * (R + mh * (i % 2 ? 0.06 : 0.1)), cy - Math.cos(t) * (R + mh * (i % 2 ? 0.06 : 0.1)), t > 0.3 ? '#c0261c' : ink, 0.016);
        }
        ['20', '10', '7', '5', '3', '0', '3+'].forEach((s, i) => { const t = -0.72 + i * 0.243; P.text(s, cx + Math.sin(t) * (R + mh * 0.2), cy - Math.cos(t) * (R + mh * 0.2), mh * 0.075, ink, { bold: false }); });
        P.text(o.label || 'VU', cx, y + mh * 0.68, mh * 0.13, ink, { font: 'serif' });
        const t = (o.needle !== undefined ? o.needle : -0.25 + rnd() * 0.35);
        P.line(cx, cy, cx + Math.sin(t) * (R + mh * 0.14), cy - Math.cos(t) * (R + mh * 0.14), o.needleCol || '#141414', 0.028);
        P.rect(x, y + mh * 0.86, mw, mh * 0.14, o.foot || 'rgba(20,20,22,0.85)');
        P.rect(x, y, mw, mh, P.grad(x, y, x + mw * 0.3, y + mh, [[0, 'rgba(255,255,255,0.22)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.08)']]));
        c.restore();
      },
      button(x, y, bw, bh, col = '#e8e6df', o = {}) {
        if (o.lit) P.circle(x, y, Math.max(bw, bh), P.radial(x, y, Math.max(bw, bh), [[0, col + '66'], [1, col + '00']], 0));
        P.rect(x - bw / 2 + 0.03, y - bh / 2 + 0.05, bw, bh, 'rgba(0,0,0,0.45)', { r: Math.min(bw, bh) * 0.18 });
        P.rect(x - bw / 2, y - bh / 2, bw, bh, P.grad(x, y - bh / 2, x, y + bh / 2, [[0, shade(col, 0.28)], [0.5, col], [1, shade(col, -0.32)]]), { r: Math.min(bw, bh) * 0.18, stroke: 'rgba(0,0,0,0.5)', sw: 0.012 });
        if (o.label) P.text(o.label, x, y + bh / 2 + (o.size || 0.11), o.size || 0.11, o.labelCol || '#e8e8e4', { max: bw * 2.4 });
      },
      dot(x, y, r, col = '#d9dbde', o = {}) {
        P.circle(x + 0.02, y + 0.04, r, 'rgba(0,0,0,0.45)');
        P.circle(x, y, r, P.radial(x, y, r, [[0, shade(col, 0.45)], [0.55, col], [1, shade(col, -0.4)]]));
        if (o.label) P.text(o.label, x, y + r + 0.14, o.size || 0.1, o.labelCol || '#e8e8e4');
      },
      toggle(x, y, o = {}) {
        P.circle(x, y, 0.17, P.radial(x, y, 0.17, [[0, '#f4f5f7'], [0.5, '#a9adb2'], [1, '#55585c']]), { stroke: '#2a2a2c', sw: 0.015 });
        const dy = o.up === false ? 0.3 : -0.3;
        P.line(x + 0.04, y + 0.05, x + 0.05, y + dy + 0.06, 'rgba(0,0,0,0.4)', 0.13);
        P.line(x, y, x, y + dy, '#c9ccd1', 0.11);
        P.circle(x, y + dy, 0.085, P.radial(x, y + dy, 0.085, [[0, '#ffffff'], [1, '#7b7f85']]));
        if (o.label) P.text(o.label, x, y + 0.56, o.size || 0.1, o.labelCol || '#e8e8e4');
      },
      lamp(x, y, r, col = '#e2442f') {
        P.circle(x, y, r * 1.45, P.radial(x, y, r * 1.45, [[0, '#e9ebee'], [1, '#5c6066']]));
        P.circle(x, y, r * 2.6, P.radial(x, y, r * 2.6, [[0, col + '55'], [1, col + '00']], 0));
        P.circle(x, y, r, P.radial(x, y, r, [[0, '#fff2d0'], [0.35, col], [1, shade(col, -0.5)]]));
        knobs.push({ x, y, r: r * 0.9, col, lamp: true });
      },
      rocker(x, y, rw = 0.42, rh = 0.66, col = '#141416') {
        P.rect(x - rw / 2 - 0.05, y - rh / 2 - 0.05, rw + 0.1, rh + 0.1, '#050506', { r: 0.05 });
        P.rect(x - rw / 2, y - rh / 2, rw, rh, P.grad(x, y - rh / 2, x, y + rh / 2, [[0, shade(col, 0.3)], [0.48, col], [0.52, shade(col, -0.4)], [1, col]]), { r: 0.03 });
        P.text('I', x, y - rh * 0.22, 0.09, '#e8e8e4');
        P.text('O', x, y + rh * 0.24, 0.09, '#8a8a8a');
      },
      lcd(x, y, lw, lh, o = {}) {
        const bg = o.bg || '#0c2a3f', fg = o.fg || '#bfe4ff';
        P.rect(x - 0.07, y - 0.07, lw + 0.14, lh + 0.14, '#08080a', { r: 0.06, stroke: 'rgba(255,255,255,0.16)', sw: 0.012 });
        P.rect(x, y, lw, lh, bg);
        const lines = o.lines || [];
        const step = lh / (lines.length + 0.35);
        lines.forEach((s, i) => P.text(s, x + 0.08, y + step * (i + 0.72), Math.min(step * 0.62, o.size || 0.2), o.cols ? o.cols[i] || fg : fg, { align: 'left', font: 'mono', max: lw - 0.16 }));
        P.rect(x, y, lw, lh, P.grad(x, y, x + lw * 0.25, y + lh, [[0, 'rgba(255,255,255,0.12)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.1)']]));
      },
      // a touch screen with coloured blocks and meters
      screen(x, y, sw, sh, o = {}) {
        P.rect(x - 0.08, y - 0.08, sw + 0.16, sh + 0.16, '#050506', { r: 0.07, stroke: 'rgba(255,255,255,0.16)', sw: 0.012 });
        P.rect(x, y, sw, sh, o.bg || '#0b1622');
        P.rect(x, y, sw, sh * 0.16, o.bar || '#1d3550');
        const cols = o.cols || ['#2f7fd0', '#38b26a', '#e0a229', '#c8463c'];
        const n = o.n || 8;
        for (let i = 0; i < n; i++) {
          const bx = x + 0.08 + (i * (sw - 0.16)) / n, bwid = ((sw - 0.16) / n) * 0.7;
          P.rect(bx, y + sh * 0.24, bwid, sh * 0.16, cols[i % cols.length]);
          const lv = 0.25 + rnd() * 0.6;
          P.rect(bx, y + sh * (0.92 - lv * 0.44), bwid, sh * lv * 0.44, '#46d67c');
        }
        if (o.title) P.text(o.title, x + 0.1, y + sh * 0.085, sh * 0.09, '#dfeeff', { align: 'left', max: sw - 0.2 });
        P.rect(x, y, sw, sh, P.grad(x, y, x + sw * 0.3, y + sh, [[0, 'rgba(255,255,255,0.13)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.1)']]));
      },
      wheel(x, y, r, col = '#c9cbcf') {
        P.circle(x + r * 0.08, y + r * 0.14, r * 1.02, 'rgba(0,0,0,0.45)');
        P.circle(x, y, r, P.grad(x - r, y - r, x + r, y + r, [[0, shade(col, 0.5)], [0.5, col], [1, shade(col, -0.45)]]));
        P.circle(x, y, r * 0.82, P.radial(x, y, r * 0.82, [[0, shade(col, 0.25)], [1, shade(col, -0.12)]]));
        P.circle(x + r * 0.34, y - r * 0.34, r * 0.17, P.radial(x + r * 0.34, y - r * 0.34, r * 0.17, [[0, shade(col, -0.45)], [1, shade(col, 0.1)]], -0.4));
        knobs.push({ x, y, r: r * 0.9, col, wheel: true });
      },
      slider(x, y0, y1, pos, o = {}) {
        P.rect(x - 0.035, y0, 0.07, y1 - y0, '#050506', { r: 0.03 });
        const y = y0 + (y1 - y0) * (1 - pos);
        P.rect(x - (o.w || 0.14) / 2 + 0.02, y - 0.09 + 0.04, o.w || 0.14, 0.2, 'rgba(0,0,0,0.45)', { r: 0.02 });
        P.rect(x - (o.w || 0.14) / 2, y - 0.1, o.w || 0.14, 0.2, o.col || '#d9dbde', { r: 0.02 });
        P.line(x - (o.w || 0.14) / 2, y, x + (o.w || 0.14) / 2, y, '#222', 0.025);
        knobs.push({ x, y, r: (o.w || 0.14) / 2, col: o.col || '#d9dbde', slider: true });
      },
      jack(x, y, r = 0.17) {
        P.circle(x, y, r, P.radial(x, y, r, [[0, '#f0f1f3'], [0.6, '#9da1a6'], [1, '#4b4e52']]));
        P.circle(x, y, r * 0.56, '#060607');
      },
      xlr(x, y, r = 0.36, o = {}) {
        P.circle(x, y, r, P.radial(x, y, r, [[0, '#d8dadd'], [0.7, '#8d9196'], [1, '#43464a']]));
        P.circle(x, y, r * 0.76, '#101113');
        if (o.combo) P.circle(x, y, r * 0.3, '#000000', { stroke: '#9da1a6', sw: 0.02 });
        [[-0.36, -0.18], [0.36, -0.18], [0, 0.4]].forEach(([dx, dy]) => P.circle(x + dx * r, y + dy * r, r * 0.11, o.male ? '#e5e6e8' : '#9da1a6'));
      },
      vents(x, y, vw, vh, o = {}) {
        const sw = o.sw || 0.09, gap = o.gap || 0.11;
        for (let i = x; i < x + vw - sw / 2; i += sw + gap) P.rect(i, y, sw, vh, o.col || '#030304', { r: sw / 2 });
      },
      perf(x, y, pw, ph, col = '#050506') {
        for (let j = 0, yy = y; yy <= y + ph; yy += 0.14, j++) for (let xx = x + (j % 2) * 0.08; xx <= x + pw; xx += 0.16) P.circle(xx, yy, 0.052, col);
      },
      handle(x, y0, y1, o = {}) {
        const hw = o.w || 0.3;
        P.rect(x - hw / 2 + 0.07, y0 + 0.08, hw, y1 - y0, 'rgba(0,0,0,0.45)', { r: hw / 2 });
        P.rect(x - hw / 2, y0, hw, y1 - y0, P.grad(x - hw / 2, y0, x + hw / 2, y0, o.col === 'black' ? [[0, '#1b1b1d'], [0.4, '#5a5a5e'], [1, '#0c0c0d']] : [[0, '#8b8f94'], [0.4, '#f2f3f5'], [1, '#6a6e73']]), { r: hw / 2 });
        knobs.push({ x, y: (y0 + y1) / 2, r: hw / 2, len: y1 - y0, col: o.col === 'black' ? '#242427' : '#c9ccd0', handle: true });
      },
      // thin printed box around a group of controls, with its name on top
      group(x, y, gw, gh, name, col = 'rgba(235,235,230,0.75)', size = 0.12) {
        c.strokeStyle = col; c.lineWidth = 0.018;
        c.beginPath();
        c.moveTo(x + gw * 0.5 - (name ? name.length * size * 0.42 + 0.08 : 0), y);
        c.lineTo(x, y); c.lineTo(x, y + gh); c.lineTo(x + gw, y + gh); c.lineTo(x + gw, y);
        c.lineTo(x + gw * 0.5 + (name ? name.length * size * 0.42 + 0.08 : 0), y);
        c.stroke();
        if (name) P.text(name, x + gw / 2, y, size, col);
      },
    };
    return P;
  }

  /* Paint one unit. Returns a canvas w*ppi by u*1.75*ppi, plus the raised parts. */
  function paint(unit, ppi) {
    const w = unit.half ? 9.5 : 19;
    const h = unit.u * UH;
    const cv = document.createElement('canvas');
    cv.width = Math.round(w * ppi);
    cv.height = Math.round(h * ppi);
    const ctx = cv.getContext('2d');
    ctx.setTransform(ppi, 0, 0, ppi, 0, 0);
    ctx.lineCap = 'round';
    const p = painter(ctx, ppi, w, h, hash(unit.id));
    unit.draw(p);
    return { canvas: cv, knobs: p.knobs, w, h };
  }

  SP.rackPaint = paint;
  SP.rackShade = shade;
})();
