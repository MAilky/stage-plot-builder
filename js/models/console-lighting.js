/*
 * Lighting consoles (Mike, 27 Dec): grandMA3, Titan, Hog and MagicQ desks,
 * drawn with the same desk kit as the mixing consoles. Sizes are the makers'
 * published W x D x H in mm, screens open. Original artwork only: no logos or
 * maker pictures, and model names are plain text.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { specs, alpha } = kit;
  const { rng } = S.util;
  const PI = Math.PI;

  /* ------------------------------------------------------- controls */

  // a key cap, with a short lit legend stripe when the desk backlights them
  function key(P, x, y, w, h, o = {}) {
    P.btn(x, y, w, h, { c: o.c || '#2b2e34', lit: o.lit, label: o.label, fg: o.fg });
    if (o.mark && !o.label) P.rect(x - w * 0.24, y - h * 0.08, w * 0.48, Math.max(0.9, h * 0.16), o.mark);
  }
  // a grid of keys from x, y (top left) with pitch cw x ch
  function pad(P, x, y, cols, rows, cw, ch, o = {}) {
    for (let r = 0; r < rows; r++)
      for (let q = 0; q < cols; q++) {
        if (o.skip && o.skip(q, r)) continue;
        const lit = o.lit && o.lit(q, r);
        key(P, x + q * cw + cw / 2, y + r * ch + ch / 2, cw * (o.kw || 0.8), ch * (o.kh || 0.72), { ...o, lit: !!lit, c: lit || o.c, label: o.labels ? o.labels[r * cols + q] : null });
      }
  }
  // n faders from x; rgb(i) lights a slot, pos(i) sets the cap height
  function faders(P, x, y, n, pitch, len, o = {}) {
    for (let i = 0; i < n; i++) {
      const cx = x + pitch * (i + 0.5);
      const glow = o.rgb ? o.rgb(i) : null;
      if (glow) P.rect(cx - 3.8, y - 1, 7.6, len + 2, alpha(glow, 0.55), 2);
      const pos = o.pos ? o.pos(i) : P.r() < 0.72 ? 0.03 : 0.25 + P.r() * 0.75;
      P.fader(cx, y, len, { cw: o.cw || Math.min(12.5, pitch * 0.58), cl: o.cl || 16, ch: 11, cap: o.cap || '#2a2d33', line: o.line || '#e9ebef', glow, pos });
    }
  }
  // grandMA3 dual encoder: an outer ring round a smaller knob
  function dualEncoder(P, x, y, r) {
    P.dot(x, y, r * 1.22, '#050506');
    P.knob(x, y, r, { h: 9, body: '#17181c', top: '#34373e', ptr: '#34373e', ang: 0 });
    P.knob(x, y, r * 0.64, { h: 17, body: '#0c0d0f', top: '#1d1f24', ptr: '#1d1f24', ang: 0, collar: '#050506' });
  }
  // a flat wheel with finger dimples (Titan and Hog)
  function dimpled(P, x, y, r, o = {}) {
    if (o.ring) P.dot(x, y, r * 1.24, o.ring);
    const top = o.top || '#2d3037', h = o.h || 9;
    P.knob(x, y, r, { h, body: o.body || '#141519', top, ptr: top, ang: 0, collar: o.collar || '#050506' });
    (o.dots || [[-0.4, -0.12], [0.26, 0.36]]).forEach(([dx, dy]) => {
      const d = o.dimple || '#08090b';
      P.knob(x + dx * r, y + dy * r, r * 0.23, { z: h, h: 1.6, body: d, top: d, ptr: d, ang: 0, collar: 'rgba(0,0,0,0.35)' });
    });
  }
  // MagicQ attribute wheel: a silver knob in a ring of blue light
  function silver(P, x, y, r) {
    P.dot(x, y, r * 1.62, 'rgba(47,127,255,0.35)');
    P.dot(x, y, r * 1.34, '#2f86ff');
    P.knob(x, y, r, { h: r * 0.9, body: '#a9adb4', top: '#dfe2e6', ptr: '#5c6068', ang: -0.7, collar: '#101114' });
  }
  // a thumb wheel seen from above
  function thumbWheel(P, x, y, w, h) {
    P.rect(x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, '#050506', 3);
    P.slab(x - w / 2, y - h / 2, w, h, 7, '#1b1c21');
    for (let i = 1; i < 7; i++) P.slab(x - w / 2, y - h / 2 + (h * i) / 7 - 1, w, 2, 8.6, '#474a52');
  }
  function trackball(P, x, y, r, col) {
    P.dot(x, y, r * 1.75, '#0b0c0e');
    P.arc(x, y, r * 1.45, 'rgba(255,255,255,0.22)', r * 0.14, 0, 2 * PI);
    P.knob(x, y, r, { h: r * 0.55, body: kit.shade(col, -0.35), top: col, ptr: col, ang: 0 });
    P.knob(x, y, r * 0.72, { z: r * 0.55, h: r * 0.3, body: col, top: kit.shade(col, 0.18), ptr: kit.shade(col, 0.18), ang: 0, collar: 'rgba(0,0,0,0)' });
  }
  const screen = (P, x, y, w, h, page, seed, o = {}) => P.screen(x, y, w, h, { page, style: 'lx', seed, bezel: o.bezel != null ? o.bezel : 5, raise: o.raise != null ? o.raise : 3 });

  /* -------------------------------------------------------- screens */

  const COLS = ['#ff3b30', '#ff9f0a', '#ffd60a', '#32d74b', '#30d5c8', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff2d95', '#f2f2f7'];
  const F = (c, x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const PAGE = {
    // the visualiser: a truss, coloured beams and a floor grid
    stage(c, x, y, w, h, r) {
      F(c, x, y, w, h, '#05060a');
      c.strokeStyle = 'rgba(120,135,170,0.3)';
      c.lineWidth = Math.max(0.3, h * 0.004);
      for (let i = 0; i <= 8; i++) {
        c.beginPath();
        c.moveTo(x + w * (0.5 + (i - 4) * 0.06), y + h * 0.6);
        c.lineTo(x + w * (0.5 + (i - 4) * 0.13), y + h * 0.9);
        c.stroke();
      }
      [0.6, 0.66, 0.75, 0.9].forEach((f) => {
        c.beginPath();
        c.moveTo(x + w * 0.04, y + h * f);
        c.lineTo(x + w * 0.96, y + h * f);
        c.stroke();
      });
      const picks = [COLS[0], COLS[5], COLS[8]];
      for (let i = 0; i < 6; i++) {
        const sx = x + w * (0.14 + i * 0.144), col = picks[(i + (r() < 0.5 ? 1 : 0)) % 3];
        const ex = x + w * (0.5 + (r() - 0.5) * 0.66), ey = y + h * (0.66 + r() * 0.2);
        const g = c.createLinearGradient(sx, y + h * 0.12, ex, ey);
        g.addColorStop(0, alpha(col, 0.95));
        g.addColorStop(1, alpha(col, 0.08));
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(sx - w * 0.01, y + h * 0.12);
        c.lineTo(sx + w * 0.01, y + h * 0.12);
        c.lineTo(ex + w * 0.07, ey);
        c.lineTo(ex - w * 0.07, ey);
        c.fill();
      }
      F(c, x + w * 0.08, y + h * 0.09, w * 0.84, h * 0.03, '#50555f');
      for (let i = 0; i < 6; i++) F(c, x + w * (0.125 + i * 0.144), y + h * 0.1, w * 0.03, h * 0.045, '#c9ccd2');
      F(c, x, y + h * 0.91, w, h * 0.09, '#141a28');
      for (let i = 0; i < 10; i++) F(c, x + w * (0.01 + i * 0.099), y + h * 0.925, w * 0.085, h * 0.055, i % 3 ? '#2c3a58' : '#3f6fc4');
    },
    // the fixture sheet: rows of values, a few selected
    sheet(c, x, y, w, h, r) {
      F(c, x, y, w, h, '#0b0c0f');
      F(c, x, y, w, h * 0.07, '#22252d');
      for (let i = 0; i < 6; i++) F(c, x + w * (0.02 + i * 0.16), y + h * 0.018, w * 0.11, h * 0.035, i === 1 ? '#0a84ff' : '#4a4f5a');
      const rows = 16, rh = (h * 0.9) / rows;
      for (let i = 0; i < rows; i++) {
        const yy = y + h * 0.08 + i * rh;
        const sel = i > 2 && i < 8;
        F(c, x + w * 0.01, yy, w * 0.98, rh * 0.82, sel ? '#2b2a12' : i % 2 ? '#121419' : '#0f1014');
        F(c, x + w * 0.02, yy + rh * 0.2, w * 0.05, rh * 0.45, sel ? '#ffd60a' : '#8e939c');
        for (let k = 0; k < 7; k++) {
          if (r() < 0.45) continue;
          F(c, x + w * (0.1 + k * 0.125), yy + rh * 0.22, w * (0.03 + r() * 0.06), rh * 0.4, k < 2 ? (sel ? '#ffe96a' : '#c7cbd4') : k < 4 ? COLS[(i + k) % 9] : '#6d7480');
        }
      }
    },
    // preset and group pools with a colour picker
    pools(c, x, y, w, h, r) {
      F(c, x, y, w, h, '#0c0d11');
      F(c, x, y, w, h * 0.07, '#20232b');
      for (let i = 0; i < 4; i++) F(c, x + w * (0.02 + i * 0.12), y + h * 0.018, w * 0.09, h * 0.035, i ? '#444a56' : '#32d74b');
      const cw = (w * 0.56) / 6, ch = (h * 0.56) / 4;
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 6; i++) {
          const px = x + w * 0.02 + i * cw, py = y + h * 0.1 + j * ch;
          F(c, px, py, cw * 0.9, ch * 0.88, j % 2 ? '#1d2a4a' : '#22311c');
          F(c, px + cw * 0.24, py + ch * 0.18, cw * 0.42, ch * 0.4, COLS[(i + j * 2) % 10]);
          F(c, px + cw * 0.12, py + ch * 0.68, cw * 0.66, ch * 0.08, '#9aa0ab');
        }
      // colour picker: hue across, white down
      const gx = x + w * 0.62, gy = y + h * 0.1, gw = w * 0.36, gh = h * 0.56;
      const hue = c.createLinearGradient(gx, 0, gx + gw, 0);
      COLS.slice(0, 9).forEach((col, i) => hue.addColorStop(i / 8, col));
      c.fillStyle = hue;
      c.fillRect(gx, gy, gw, gh);
      const white = c.createLinearGradient(0, gy, 0, gy + gh);
      white.addColorStop(0, 'rgba(255,255,255,0.95)');
      white.addColorStop(0.55, 'rgba(255,255,255,0)');
      white.addColorStop(1, 'rgba(0,0,0,0.6)');
      c.fillStyle = white;
      c.fillRect(gx, gy, gw, gh);
      // executor strip along the bottom
      for (let i = 0; i < 9; i++) {
        const px = x + w * (0.02 + i * 0.108);
        F(c, px, y + h * 0.71, w * 0.096, h * 0.26, '#16181e');
        F(c, px, y + h * 0.71, w * 0.096, h * 0.05, COLS[(i * 3) % 9]);
        F(c, px + w * 0.012, y + h * 0.8, w * (0.02 + r() * 0.05), h * 0.035, '#c7cbd4');
        F(c, px + w * 0.012, y + h * 0.89, w * 0.07, h * 0.04, '#2c323d');
      }
    },
    // letterbox: the labels over a row of executors
    exec(c, x, y, w, h, r) {
      F(c, x, y, w, h, '#060709');
      const n = Math.max(3, Math.round(w / 36));
      for (let i = 0; i < n; i++) {
        const px = x + (w * i) / n + w * 0.004, cw = w / n - w * 0.008;
        F(c, px, y + h * 0.1, cw, h * 0.82, '#101218');
        const col = COLS[(i * 2 + Math.floor(r() * 3)) % 9];
        F(c, px, y + h * 0.1, cw, h * 0.14, r() < 0.7 ? col : '#3a3f49');
        F(c, px + cw * 0.12, y + h * 0.36, cw * (0.35 + r() * 0.4), h * 0.1, '#d5d9e0');
        F(c, px + cw * 0.12, y + h * 0.56, cw * 0.55, h * 0.08, '#4ba14f');
        F(c, px + cw * 0.12, y + h * 0.74, cw * 0.3, h * 0.08, '#6d7480');
      }
    },
    // letterbox: the encoder toolbar
    tool(c, x, y, w, h) {
      F(c, x, y, w, h, '#08090c');
      for (let i = 0; i < 9; i++) F(c, x + w * (0.015 + i * 0.109), y + h * 0.08, w * 0.096, h * 0.18, i === 3 ? '#e9c132' : '#262a33');
      for (let i = 0; i < 5; i++) {
        const cx = x + w * (0.1 + i * 0.2), cy = y + h * 0.66;
        F(c, cx - w * 0.06, y + h * 0.36, w * 0.12, h * 0.09, '#9aa0ab');
        c.strokeStyle = '#3f8cff';
        c.lineWidth = h * 0.05;
        c.beginPath();
        c.arc(cx, cy, h * 0.17, 0.75 * PI, 2.0 * PI);
        c.stroke();
        F(c, cx - w * 0.035, y + h * 0.88, w * 0.07, h * 0.07, '#d5d9e0');
      }
    },
    // command screen: colour mix bars
    rgb(c, x, y, w, h) {
      F(c, x, y, w, h, '#101318');
      F(c, x, y, w, h * 0.09, '#20242d');
      ['#d92f26', '#2bbb3c', '#2458d8', '#9fe8f2', '#f4a6dd', '#f7ef8a'].forEach((col, i) => {
        const bx = x + w * (0.07 + i * 0.13 + (i > 2 ? 0.05 : 0));
        F(c, bx, y + h * 0.2, w * 0.1, h * 0.66, '#05070a');
        const lv = [0.78, 0.62, 0.86, 0.5, 0.5, 0.5][i];
        F(c, bx, y + h * (0.86 - 0.66 * lv), w * 0.1, h * 0.66 * lv, col);
      });
      F(c, x + w * 0.9, y + h * 0.14, w * 0.07, h * 0.78, '#2a2f39');
    },
    // command screen: the colour gamut triangle
    gamut(c, x, y, w, h) {
      F(c, x, y, w, h, '#101318');
      F(c, x, y, w, h * 0.09, '#20242d');
      const tri = () => {
        c.beginPath();
        c.moveTo(x + w * 0.18, y + h * 0.16);
        c.lineTo(x + w * 0.76, y + h * 0.56);
        c.lineTo(x + w * 0.24, y + h * 0.88);
        c.closePath();
      };
      [['#27d136', 0.22, 0.24], ['#ff2b2b', 0.7, 0.56], ['#2d3cff', 0.26, 0.82]].forEach(([col, px, py]) => {
        const g = c.createRadialGradient(x + w * px, y + h * py, 0, x + w * px, y + h * py, w * 0.5);
        g.addColorStop(0, col);
        g.addColorStop(1, alpha(col, 0));
        tri();
        c.fillStyle = g;
        c.fill();
      });
      F(c, x + w * 0.86, y + h * 0.18, w * 0.08, h * 0.7, '#3a5c3a');
    },
    // a cue list, as Hog and MagicQ show it
    list(c, x, y, w, h, r) {
      F(c, x, y, w, h, '#0a0c12');
      F(c, x, y, w, h * 0.08, '#1f4fa8');
      for (let i = 0; i < 8; i++) F(c, x + w * (0.01 + i * 0.124), y + h * 0.1, w * 0.11, h * 0.07, i === 2 ? '#2f86ff' : '#232833');
      const rows = 12, rh = (h * 0.62) / rows;
      for (let i = 0; i < rows; i++) {
        const yy = y + h * 0.2 + i * rh;
        F(c, x + w * 0.01, yy, w * 0.98, rh * 0.86, i === 3 ? '#8c1f22' : i % 2 ? '#141823' : '#10131c');
        F(c, x + w * 0.03, yy + rh * 0.22, w * 0.05, rh * 0.42, '#e9ebef');
        F(c, x + w * 0.11, yy + rh * 0.22, w * (0.1 + r() * 0.16), rh * 0.42, i === 3 ? '#ffffff' : '#b9c0cc');
        for (let k = 0; k < 5; k++) F(c, x + w * (0.42 + k * 0.11), yy + rh * 0.22, w * (0.02 + r() * 0.05), rh * 0.4, '#6d7480');
      }
      for (let i = 0; i < 8; i++) F(c, x + w * (0.01 + i * 0.124), y + h * 0.86, w * 0.11, h * 0.12, i % 3 === 0 ? '#c0353a' : '#2a303d');
    },
    // Hog's LCD function keys: four coloured cells each
    fkeys(c, x, y, w, h, r) {
      F(c, x, y, w, h, '#353941');
      const col = ['#8e6ae0', '#c0392b', '#2e6fd0', '#8e6ae0'][Math.floor(r() * 4)];
      F(c, x + w * 0.08, y + h * 0.1, w * (0.4 + r() * 0.45), h * 0.3, col);
      c.fillStyle = '#f2f3f5';
      c.beginPath();
      c.moveTo(x + w * 0.16, y + h * 0.56); c.lineTo(x + w * 0.38, y + h * 0.72); c.lineTo(x + w * 0.16, y + h * 0.88);
      c.closePath();
      c.fill();
    },
    keys(c, x, y, w, h, r) {
      F(c, x, y, w, h, '#0a0b0e');
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) F(c, x + w * (0.05 + i * 0.47), y + h * (0.07 + j * 0.46), w * 0.43, h * 0.4, COLS[Math.floor(r() * 10)]);
    },
  };
  Object.keys(PAGE).forEach((k) => {
    kit.pages['lx-' + k] = (c, W, H, s) => PAGE[k](c, 0, 0, W, H, rng(7 + String(s.seed || '').length * 31 + Math.round(W)));
  });
  // a screen lid: seed lists the pages side by side; '-' is a blank panel
  kit.pages['lx-wing'] = (c, W, H, s) => {
    const list = String(s.seed || 'pools').split(',');
    F(c, 0, 0, W, H, '#050506');
    const gap = Math.min(W * 0.03, 26), pw = (W - gap * (list.length + 1)) / list.length;
    list.forEach((name, i) => {
      const x = gap + i * (pw + gap);
      if (name === '-') {
        F(c, x, H * 0.04, pw, H * 0.9, '#0f1012');
        return;
      }
      F(c, x - 3, H * 0.05 - 3, pw + 6, H * 0.88 + 6, '#15161a');
      PAGE[name](c, x, H * 0.05, pw, H * 0.88, rng(11 + i * 17 + Math.round(W)));
    });
  };

  // MagicQ stadium lids: the big screens, a column for the encoders, and on
  // the MQ250 a small touch screen at the end
  const lid = (screens) => (c, W, H) => {
    F(c, 0, 0, W, H, '#0e0f13');
    screens.forEach(([x0, x1, y0, y1, name], i) => {
      F(c, W * x0 - 3, H * y0 - 3, W * (x1 - x0) + 6, H * (y1 - y0) + 6, '#050506');
      PAGE[name](c, W * x0, H * y0, W * (x1 - x0), H * (y1 - y0), rng(23 + i * 5 + Math.round(W)));
    });
  };
  kit.pages['lx-mq500'] = lid([[0.015, 0.455, 0.07, 0.9, 'list'], [0.468, 0.91, 0.07, 0.9, 'sheet']]);
  kit.pages['lx-mq250'] = lid([[0.03, 0.62, 0.08, 0.9, 'list'], [0.74, 0.96, 0.42, 0.68, 'tool']]);

  /* -------------------------------------------------------- grandMA3 */

  const MA = { body: '#131417', surface: '#17181c', cheek: '#0c0d10', key: '#2a2d33', fg: '#cfd3da' };
  const AMBER = '#e2a23c';

  // five faders with their key rows, as on every grandMA3 bank
  function maBank(P, x, n, pitch, gap) {
    for (let g = 0; g * 5 < n; g++) {
      const gx = x + g * (pitch * 5 + gap);
      for (let i = 0; i < 5; i++) P.dot(gx + pitch * (i + 0.5), 17, 2.1, g === 0 && i === 0 ? '#ffb02e' : '#5b4a2a');
      pad(P, gx, 30, 5, 1, pitch, 20, { c: MA.key });
      for (let i = 0; i < 5; i++) P.dot(gx + pitch * (i + 0.5), 62, 2.1, g === 0 && i === 0 ? '#ffb02e' : '#4a4d55');
      pad(P, gx, 72, 5, 1, pitch, 20, { c: MA.key });
      faders(P, gx, 112, 5, pitch, 100, { rgb: g === 0 ? () => AMBER : null });
      pad(P, gx, 224, 5, 1, pitch, 24, { c: MA.key });
      pad(P, gx, 252, 5, 1, pitch, 24, { c: MA.key });
    }
  }
  function maAB(P, x) {
    faders(P, x, 76, 2, 18, 122, { cl: 20, pos: () => 0.02 });
    pad(P, x, 226, 2, 2, 18, 26, { c: MA.key });
  }
  // the command area: executor keys, five dual encoders, screens and keypad
  function maRight(P, x0) {
    pad(P, x0 + 4, 6, 2, 3, 17, 17, { c: MA.key });
    pad(P, x0 + 4, 64, 1, 8, 17, 27, { c: MA.key, kh: 0.58 });
    for (let i = 0; i < 5; i++) dualEncoder(P, x0 + 96 + i * 65, 31, 25);
    screen(P, x0 + 42, 80, 150, 86, 'lx-rgb');
    screen(P, x0 + 262, 80, 150, 86, 'lx-gamut');
    pad(P, x0 + 204, 76, 2, 5, 22, 19.5, { c: MA.key });
    for (let i = 0; i < 8; i++) P.dot(x0 + 52 + i * 19 + (i > 3 ? 8 : 0), 184, 1.9, '#4a4d55');
    pad(P, x0 + 40, 192, 4, 2, 21, 23, { c: MA.key });
    pad(P, x0 + 128, 192, 4, 2, 21, 23, { c: MA.key });
    pad(P, x0 + 40, 246, 9, 2, 19.5, 22, { c: MA.key });
    pad(P, x0 + 232, 192, 3, 2, 22, 23, { c: MA.key });
    pad(P, x0 + 304, 192, 4, 5, 20, 21.5, { c: MA.key, labels: ['7', '8', '9', '+', '4', '5', '6', '-', '1', '2', '3', '@', '0', '.', 'Ch', 'Th', 'Fx', 'Gr', 'Clr', 'Ent'] });
    pad(P, x0 + 386, 192, 1, 2, 20, 22, { c: MA.key });
    thumbWheel(P, x0 + 398, 262, 14, 44);
  }
  // compact and compact XT: no command screens, a deeper keypad
  function maCompactRight(P, x0) {
    pad(P, x0 + 2, 6, 2, 3, 16, 17, { c: MA.key });
    for (let i = 0; i < 5; i++) dualEncoder(P, x0 + 56 + i * 60, 31, 23);
    pad(P, x0 + 2, 70, 2, 10, 18, 22.5, { c: MA.key });
    pad(P, x0 + 46, 70, 5, 3, 22, 23, { c: MA.key });
    pad(P, x0 + 46, 144, 4, 3, 22, 25, { c: MA.key });
    pad(P, x0 + 46, 224, 4, 2, 22, 27, { c: MA.key });
    pad(P, x0 + 160, 70, 5, 3, 22, 23, { c: MA.key });
    pad(P, x0 + 150, 146, 4, 5, 22, 22, { c: MA.key, labels: ['7', '8', '9', '+', '4', '5', '6', '-', '1', '2', '3', '@', '0', '.', 'Ch', 'Th', 'Fx', 'Gr', 'Clr', 'Ent'] });
    pad(P, x0 + 246, 146, 2, 3, 23, 27, { c: MA.key });
    thumbWheel(P, x0 + 308, 244, 13, 46);
  }
  // side arms that carry the screen lid
  const arms = (W, d0, d1, y0, y1, col = '#0d0e11') =>
    [[0, 18], [W - 18, W]].map(([a, b]) => ({ pts: [[a, d0], [b, d0], [b, d1], [a, d1]], y0, y1, col, bevel: 6 }));

  function ma(id, o) {
    const W = o.W;
    specs[id] = {
      W, D: o.D || 584, H: o.H || 409, skin: MA,
      rest: { d: 108, h: 62, col: '#141519' },
      cheek: { t: 22, lift: 8, col: MA.cheek, metal: 0.3 },
      deck: [[108, 66], [o.open ? 420 : 430, 112], [506, 148]],
      rear: [[539, 148], [539, 0]], rearD: 539, rearH: 140,
      layouts: [
        (P) => {
          P.surface(MA.surface);
          o.layout(P);
        },
        (P) => {
          P.surface('#0d0e11');
          (o.letter || []).forEach(([x, w, page, seed]) => screen(P, x, 9, w, P.l - 20, page, seed, { bezel: 4, raise: 2 }));
        },
      ],
      pods: [{ x: 0, d: 508, h: 150, tilt: 78, w: W - 6, ht: o.lid || 244, t: 30, bezel: 10, col: '#0b0c0f', screen: { page: 'lx-wing', style: 'lx', seed: o.wing } }],
      blocks: arms(W, 470, 540, 100, 196),
    };
  }
  // full size: two banks of fifteen with a wheel column between them
  ma('lx-ma3-full', {
    W: 1256, wing: 'stage,sheet,pools',
    layout: (P) => {
      maBank(P, 14, 15, 19.3, 6);
      for (const y of [30, 98]) {
        P.knob(369, y, 17, { h: 18, body: '#141519', top: '#282b31', ptr: '#282b31' });
        pad(P, 346, y + 24, 3, 1, 15.4, 18, { c: MA.key });
      }
      thumbWheel(P, 357, 180, 14, 60);
      thumbWheel(P, 382, 180, 14, 60);
      pad(P, 346, 224, 2, 2, 23, 27, { c: MA.key });
      maBank(P, 417, 15, 19.3, 6);
      maAB(P, 742);
      maRight(P, 787);
    },
    letter: [[12, 384, 'lx-exec', 1], [420, 378, 'lx-exec', 2], [826, 372, 'lx-tool', 3]],
  });
  ma('lx-ma3-light', {
    W: 854, wing: 'sheet,pools',
    layout: (P) => {
      maBank(P, 12, 15, 19.3, 6);
      maAB(P, 338);
      maRight(P, 385);
    },
    letter: [[12, 368, 'lx-exec', 1], [400, 394, 'lx-tool', 3]],
  });
  ma('lx-ma3-xt', {
    W: 845, D: 563, H: 370, lid: 222, wing: 'stage,pools',
    layout: (P) => {
      maBank(P, 12, 15, 21, 10);
      maAB(P, 420);
      maCompactRight(P, 466);
    },
  });
  ma('lx-ma3-compact', {
    W: 661, D: 563, H: 370, lid: 222, wing: '-,pools',
    layout: (P) => {
      maBank(P, 10, 10, 19.6, 7);
      maAB(P, 232);
      maCompactRight(P, 284);
    },
  });

  /* --------------------------------------------- Titan (Diamond, Arena) */

  const AVO = { body: '#383b41', surface: '#26282d', cheek: '#383b41', key: '#1b1c20', mark: '#e2373f' };
  const D7SKIN = { body: '#141519', surface: '#1a1b20', cheek: '#111216', key: '#1e1f25', mark: '#e2373f' };
  const red = { c: '#1b1c20', mark: '#e2373f' };

  // fifteen playbacks: a small encoder, three keys and a motorised fader each
  function titanBank(P, x, n, pitch, y = 0, len = 96) {
    for (let i = 0; i < n; i++) {
      const cx = x + pitch * (i + 0.5);
      P.knob(cx, y + 26, Math.min(7.4, pitch * 0.34), { h: 9, body: '#1a1b1f', top: '#8d9198', ptr: '#1a1b1f' });
    }
    pad(P, x, y + 40, n, 3, pitch, 23, { ...red, kh: 0.62 });
    faders(P, x, y + 116, n, pitch, len, { cap: '#3a3d44' });
    pad(P, x, y + 116 + len + 6, n, 1, pitch, 24, red);
  }
  const attribute = (P, x, y, r) => dimpled(P, x, y, r, { top: '#b9bdc4', body: '#8f949b', dimple: '#4b4e55', ring: '#b4262e' });
  const numbers = ['7', '8', '9', '@', '4', '5', '6', '/', '1', '2', '3', 'Clr', 'Exit', '0', 'Ent', '.'];

  // Diamond 9 control deck; x0 is where the area right of the banks starts
  function d9Right(P, x0) {
    screen(P, x0, 20, 48, 34, 'lx-list', 4);
    pad(P, x0 - 2, 62, 3, 2, 17, 18, red);
    const s = x0 - 12;
    P.rect(s + 1, 130, 6, 96, '#050506', 2);
    P.slab(s, 150, 8, 8, 22, '#1b1c20');
    P.slab(s - 18, 148, 44, 12, 28, '#c3c6cc');
    faders(P, x0 + 22, 132, 2, 24, 100, { cap: '#3a3d44', pos: () => 0.05 });
    pad(P, x0 - 6, 244, 2, 2, 20, 22, red);
    pad(P, x0 + 34, 244, 2, 2, 20, 22, red);
    pad(P, x0 + 62, 10, 2, 2, 19, 20, red);
    pad(P, x0 + 112, 8, 5, 3, 18, 19, red);
    screen(P, x0 + 112, 80, 100, 170, 'lx-pools', 2);
    for (let i = 0; i < 5; i++) attribute(P, x0 + 246 + i * 47, 34, 21);
    pad(P, x0 + 224, 66, 10, 1, 23, 22, red);
    pad(P, x0 + 224, 96, 4, 2, 24, 21, red);
    pad(P, x0 + 328, 96, 4, 2, 23, 21, red);
    pad(P, x0 + 224, 156, 4, 5, 23, 22, { ...red, mark: null, labels: numbers.concat(['Fix', 'Grp', 'Pal', 'Cue']) });
    pad(P, x0 + 322, 156, 2, 5, 23, 22, red);
    trackball(P, x0 + 416, 196, 27, '#d9252c');
    pad(P, x0 + 394, 252, 2, 1, 27, 24, red);
  }
  // the screen panel of a Diamond 9: encoder rows, preview screens, main screens
  function d9Upper(banks, previews, screens, narrow, knobs) {
    return (P, sp, i) => {
      if (i) return;
      banks.forEach((x) => {
        for (let k = 0; k < 16; k++) P.knob(x + k * 20.6 + 10, 30, 7, { h: 9, body: '#1a1b1f', top: '#8d9198', ptr: '#1a1b1f' });
        pad(P, x, 42, 16, 2, 20.6, 22, { ...red, kh: 0.62 });
      });
      previews.forEach(([x, seed]) => screen(P, x, 38, 92, 52, 'lx-stage', seed, { bezel: 4 }));
      screens.forEach(([x, w, page]) => screen(P, x, 118, w, 200, page, x, { bezel: 8 }));
      screen(P, narrow, 122, 56, 148, 'lx-list', 5);
      pad(P, narrow - 6, 286, 4, 2, 17, 18, red);
      knobs.forEach((x) => {
        for (let k = 0; k < 7; k++) P.knob(x, 136 + k * 29, 7.5, { h: 12, body: '#111216', top: '#9a9ea5', ptr: '#111216' });
      });
    };
  }
  function d9(id, W, layout, upper) {
    specs[id] = {
      W, D: 640, H: 455, skin: AVO,
      rest: { d: 78, h: 66, col: '#454950', full: true },
      cheek: { t: 46, lift: 9, col: AVO.cheek, metal: 0.35, rough: 0.42 },
      deck: [[78, 70], [368, 128]],
      rear: [[372, 122], [520, 108], [640, 96], [640, 0]],
      layouts: [
        (P) => {
          P.surface(AVO.surface);
          layout(P);
        },
      ],
      humps: [{ x0: 0, x1: W, top: [[368, 128], [521, 440]], close: [[552, 428], [398, 116]], col: '#34373d', surface: '#26282d', face: upper }],
    };
  }
  d9('lx-avo-d9-330', 1380,
    (P) => {
      titanBank(P, 33, 15, 21.8);
      screen(P, 384, 20, 46, 34, 'lx-exec', 2);
      pad(P, 382, 62, 3, 2, 17, 18, red);
      pad(P, 386, 150, 2, 3, 22, 24, red);
      titanBank(P, 448, 15, 21.8);
      d9Right(P, 822);
    },
    d9Upper([82, 494], [[935, 1], [1060, 2], [1186, 3]], [[68, 372, 'lx-stage'], [459, 372, 'lx-sheet'], [938, 372, 'lx-pools']], 857, [40, 1334]));
  d9('lx-avo-d9-215', 995,
    (P) => {
      titanBank(P, 24, 15, 21.8);
      pad(P, 366, 150, 2, 3, 22, 24, red);
      d9Right(P, 424);
    },
    d9Upper([82], [[552, 1], [676, 2], [800, 3]], [[68, 372, 'lx-stage'], [537, 372, 'lx-pools']], 460, [40, 949]));

  // Diamond 7: a flat control deck with the screens in a folding lid
  function d7Right(P, x0) {
    for (let i = 0; i < 5; i++) attribute(P, x0 + 22 + i * 40, 27, 17);
    pad(P, x0, 52, 9, 2, 22, 20, red);
    pad(P, x0, 98, 4, 2, 22, 20, red);
    pad(P, x0, 146, 4, 4, 21, 21, { ...red, mark: null, labels: numbers });
    screen(P, x0 + 98, 102, 66, 44, 'lx-list', 3, { bezel: 3 });
    thumbWheel(P, x0 + 186, 126, 12, 46);
    pad(P, x0 + 94, 158, 5, 2, 20.4, 22, red);
    pad(P, x0 + 94, 206, 3, 1, 34, 22, red);
  }
  function d7(id, W, banks, wing, pitch = 23.6) {
    specs[id] = {
      W, D: 360, H: 420, skin: D7SKIN,
      rest: { d: 54, h: 50, col: '#17181c' },
      cheek: { t: 22, lift: 8, col: D7SKIN.cheek, metal: 0.35 },
      deck: [[54, 54], [292, 98], [318, 104]],
      rear: [[360, 104], [360, 0]], rearH: 96,
      layouts: [
        (P) => {
          P.surface(D7SKIN.surface);
          banks.forEach((x) => titanBank(P, x, 15, pitch, -14, 80));
          const end = banks[banks.length - 1] + 15 * pitch;
          faders(P, end + 8, 70, 2, 20, 90, { cap: '#3a3d44', pos: () => 0.05 });
          pad(P, end + 6, 176, 2, 2, 22, 26, red);
          d7Right(P, P.w - 214);
        },
        (P) => {
          P.surface('#101115');
          P.rect(8, 6, P.w - 16, P.l - 12, '#07080a', 4);
        },
      ],
      pods: [{ x: 0, d: 312, h: 102, tilt: 80, w: W - 6, ht: 296, t: 28, bezel: 14, col: '#121317', screen: { page: 'lx-wing', style: 'lx', seed: wing } }],
      blocks: arms(W, 286, 344, 70, 140, '#1a1b20'),
    };
  }
  d7('lx-avo-d7-330', 1000, [8, 346], 'stage,sheet,pools', 22);
  d7('lx-avo-d7-215', 680, [10], 'stage,pools');

  // T3: a slim playback wing
  specs['lx-avo-t3'] = {
    W: 402, D: 270, H: 50, skin: { body: '#101115', surface: '#141519', cheek: '#0d0e11' },
    cheek: { t: 9, lift: 2, col: '#0d0e11' },
    front: [[10, 0], [2, 14]],
    deck: [[8, 26], [262, 46]], rear: [[270, 44], [270, 0]],
    layouts: [
      (P) => {
        P.surface('#141519');
        const blue = { c: '#1b1c22', mark: '#4c7dff' };
        pad(P, 12, 36, 1, 3, 26, 22, blue);
        [50, 164, 272].forEach((x, k) => pad(P, x, k === 2 ? 14 : k ? 22 : 30, 5, 2, 20, 20, blue));
        pad(P, 28, 96, 20, 1, 17.4, 26, blue);
        faders(P, 28, 128, 20, 17.4, 76, { cap: '#b9b3ad', line: '#2a2d33' });
        pad(P, 28, 214, 20, 1, 17.4, 26, blue);
      },
    ],
  };

  // Arena, Tiger Touch II and Quartz have pale surfaces. Their parts are placed
  // in pixels of each surface straightened from a photo; sx and sy are mm a pixel.
  const AK = { white: { c: '#efede6' }, grey: { c: '#6d7177' }, dark: { c: '#44474e' }, blue: { c: '#2e6fd0' }, red: { c: '#c4242c' } };
  function paleKit(sx, sy) {
    const A = (v) => v * sx, B = (v) => v * sy;
    const k = (P, x, y, w, h, o) => {
      if (o === AK.white) P.rect(A(x) - 0.7, B(y) - 0.7, A(w) + 1.4, B(h) + 1.6, '#8e9298', 2); // edged, to show on the pale surface
      key(P, A(x + w / 2), B(y + h / 2), A(w), B(h), o);
    };
    const keys = (P, xs, y, w, h, o) => xs.forEach((x) => k(P, x, y, w, h, o));
    const grid = (P, x, y, cols, rows, px, py, w, h, o) => {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) k(P, x + c * px, y + r * py, w, h, o);
    };
    // a fader centred on x, its slot running from y down len
    const fader = (P, x, y, len, cap = '#4a4d54') => faders(P, A(x) - 10, B(y), 1, 20, B(len), { cap, line: '#e9ebef', pos: () => 0.04 });
    const wheel = (P, x, y, r) => dimpled(P, A(x), B(y), r, { top: '#d4d7dc', body: '#9a9ea5', dimple: '#7b7f86', collar: '#8b8f95', dots: [[0, -0.5]] });
    return { A, B, k, keys, grid, fader, wheel };
  }

  // Arena: three blue label strips over each bank of playbacks, a 15.6 in
  // touch screen, ten more faders and the three wheels. Photo 2000 x 800.
  specs['lx-avo-arena'] = (() => {
    const { A, B, k, keys, grid, fader, wheel } = paleKit(0.481, 0.4825);
    const { white, grey, dark, blue: bluek, red: redk } = AK;
    // groups of blue-over-grey select keys with a fader under each
    const bank = (P, xs, ky) => xs.forEach((x) => {
      k(P, x - 15, ky, 30, 33, bluek);
      k(P, x - 15, ky + 34, 30, 33, grey);
      fader(P, x, ky + 108, 150);
    });
    const strip = (P, x, y, w, h) => {
      P.rect(A(x), B(y), A(w), B(h), '#5f646b', 3);
      [0, 1, 2].forEach((i) => {
        const x0 = A(x + 8 + (i * (w - 16)) / 3 + 4), y0 = B(y + 7), ww = A((w - 16) / 3 - 8), hh = B(h - 14);
        P.lcd(x0, y0, ww, hh, { bg: '#8ea6e2' });
        for (let j = 0; j < 5; j++) P.rect(x0 + 1.5 + j * (ww / 5), y0 + hh * 0.55, ww / 5 - 2.5, 1.1, 'rgba(20,30,70,0.75)');
        P.rect(x0 + 2, y0 + 2.4, ww * 0.7, 1.1, 'rgba(20,30,70,0.6)');
      });
    };
    return {
      W: 1072, D: 428, H: 150, skin: { body: '#1b1c20', surface: '#dcdee1', cheek: '#74777d' },
      cheek: { t: 55, lift: 10, col: '#74777d', metal: 0.6, rough: 0.38 },
      rest: { d: 34, h: 38, col: '#6b6e74', full: true, gloss: true },
      deck: [[34, 34], [404, 134]], rear: [[428, 128], [428, 60], [380, 0]], rearH: 56,
      layouts: [
        (P) => {
          P.surface('#dcdee1');
          P.text(A(96), B(17), 'Arena', 8, '#55585f', 'left', 700);
          strip(P, 88, 33, 668, 70);
          strip(P, 66, 372, 685, 74);
          bank(P, [112, 155, 194, 232, 268, 341, 381, 417, 456, 494, 569, 607, 645, 683, 720], 127);
          bank(P, [90, 130, 170, 210, 248, 325, 364, 401, 440, 478, 556, 595, 634, 672, 712], 470);
          // the little page keys down the left edge
          k(P, 36, 124, 36, 28, white); k(P, 34, 182, 38, 62, white);
          k(P, 12, 470, 40, 34, white); k(P, 10, 528, 40, 62, white);
          grid(P, 2, 640, 1, 2, 0, 32, 38, 32, dark);
          // the main screen and the ten faders under it
          screen(P, A(800), B(46), A(690), B(372), 'lx-pools', 11, { bezel: 8 });
          keys(P, [795, 833], 466, 34, 34, white);
          k(P, 814, 520, 30, 34, bluek);
          fader(P, 827, 578, 150);
          bank(P, [897, 940, 985, 1027, 1072, 1113, 1158, 1204, 1250, 1295], 470);
          // the three optical wheels and the keys among them
          wheel(P, 1470, 566, 23); wheel(P, 1390, 668, 23); wheel(P, 1553, 668, 23);
          keys(P, [1353, 1390, 1427], 475, 36, 34, white);
          keys(P, [1438, 1478], 728, 38, 34, white); k(P, 1456, 690, 38, 34, white);
          // the column of keys beside the screen, the key switch and lamps
          grid(P, 1527, 58, 1, 6, 0, 40, 38, 36, grey);
          P.rect(A(1530), B(18), A(24), B(10), '#2e6fd0', 1);
          P.rect(A(1537), B(408), A(22), B(38), '#0b0c0e', 1.5);
          [412, 430, 447].forEach((y) => P.dot(A(1575), B(y), 1.6, '#9aa0a8'));
          // the 7 in screen, its four rotary encoders and the keys below
          screen(P, A(1610), B(27), A(312), B(160), 'lx-list', 12, { bezel: 6 });
          [12, 60, 108, 158].forEach((y) => P.knob(A(1950), B(y + 4), 5.6, { h: 9, body: '#d9dbdf', top: '#f4f5f6', ptr: '#55585f' }));
          P.dot(A(1968), B(240), 5.5, '#b4b8bf'); P.dot(A(1970), B(272), 2.6, '#33363d');
          grid(P, 1614, 226, 9, 2, 35, 34, 30, 30, grey);
          // the command keys, the keypad and the red keys
          grid(P, 1618, 316, 7, 2, 36.6, 34, 33, 32, white);
          grid(P, 1877, 318, 2, 2, 37, 34, 34, 32, grey);
          k(P, 1620, 413, 34, 32, dark); k(P, 1620, 447, 34, 32, white);
          grid(P, 1657, 413, 4, 2, 45, 34, 41, 32, white);
          grid(P, 1882, 413, 2, 2, 37, 34, 34, 32, grey);
          grid(P, 1718, 514, 4, 2, 37, 36, 34, 34, dark);
          grid(P, 1625, 606, 2, 3, 38, 36, 35, 33, white); keys(P, [1625, 1663], 714, 35, 33, dark);
          grid(P, 1714, 606, 4, 4, 37, 36, 34, 33, white);
          k(P, 1648, 753, 36, 34, redk);
          grid(P, 1890, 645, 2, 2, 38, 34, 36, 32, dark);
          k(P, 1890, 713, 36, 32, grey); k(P, 1933, 715, 36, 32, redk);
        },
      ],
    };
  })();

  // Tiger Touch II: a 15.6 in screen over ten playbacks, the three wheels, and
  // ten more faders over the keys on the right. Photo 1800 x 1180.
  specs['lx-avo-tiger2'] = (() => {
    const { A, B, k, keys, grid, fader, wheel } = paleKit(0.325, 0.326);
    const { white, grey, dark, blue: bluek, red: redk } = AK;
    return {
      W: 675, D: 435, H: 147, skin: { body: '#1b1c20', surface: '#dfe1e4', cheek: '#45484f' },
      cheek: { t: 45, lift: 10, col: '#45484f', metal: 0.3, rough: 0.55 },
      rest: { d: 40, h: 38, col: '#404349', full: true },
      deck: [[40, 34], [424, 130]], rear: [[435, 124], [435, 56], [392, 0]], rearH: 52,
      layouts: [
        (P) => {
          P.surface('#dfe1e4');
          P.text(A(52), B(33), 'Tiger Touch II', 9, '#4b4e55', 'left', 700);
          screen(P, A(56), B(62), A(998), B(556), 'lx-pools', 21, { bezel: 6 });
          // ten playbacks and the master beneath the screen
          keys(P, [40, 92], 706, 50, 46, white); k(P, 72, 774, 42, 52, bluek);
          fader(P, 92, 868, 222, '#9a9ea5');
          [192, 255, 320, 383, 448, 512, 577, 642, 707, 772].forEach((x) => {
            k(P, x - 21, 700, 42, 52, bluek); k(P, x - 21, 755, 42, 48, grey);
            fader(P, x, 868, 222, '#9a9ea5');
          });
          // keys and wheels in the middle
          grid(P, 856, 692, 3, 1, 54, 0, 50, 50, white);
          wheel(P, 1012, 815, 25); wheel(P, 893, 968, 25); wheel(P, 1132, 968, 25);
          k(P, 998, 1008, 54, 50, white); keys(P, [973, 1028], 1063, 52, 48, white);
          P.rect(A(1108), B(16), A(44), B(22), '#0b0c0e', 1.5);
          grid(P, 1102, 68, 1, 9, 0, 40.6, 54, 37, white);
          P.rect(A(1128), B(584), A(30), B(48), '#0b0c0e', 1.5);
          [592, 610, 628].forEach((y) => P.dot(A(1170), B(y), 1.4, '#9aa0a8'));
          // the right-hand faders and their keys
          [1224, 1280, 1336, 1392, 1448, 1503, 1558, 1614, 1669, 1724].forEach((x) => {
            fader(P, x - 10, 22, 165, '#33363d');
            k(P, x - 21, 230, 40, 55, bluek); k(P, x - 21, 288, 40, 46, grey);
            k(P, x - 21, 372, 40, 52, bluek);
          });
          grid(P, 1251, 462, 7, 2, 53.5, 52, 50, 48, white); k(P, 1572, 514, 50, 48, grey);
          grid(P, 1642, 466, 2, 2, 55, 52, 51, 48, dark);
          grid(P, 1251, 602, 6, 2, 53.5, 52, 50, 48, white); k(P, 1251, 602, 50, 48, dark);
          grid(P, 1640, 606, 2, 2, 55, 52, 51, 48, dark);
          grid(P, 1390, 750, 4, 2, 53.5, 52, 50, 49, dark);
          grid(P, 1390, 884, 4, 4, 53.5, 53.5, 50, 50, white);
          grid(P, 1251, 884, 2, 3, 53.5, 53.5, 50, 50, white); grid(P, 1251, 1046, 2, 1, 53.5, 0, 50, 48, dark);
          k(P, 1278, 1100, 52, 48, redk);
          grid(P, 1640, 940, 2, 3, 55, 52, 51, 49, dark); k(P, 1695, 1044, 51, 49, redk);
        },
      ],
    };
  })();

  // Quartz: a small desk with its 12.1 in screen on the raised back half,
  // three wheels, ten playbacks and the keypad in front. Photo 1200 x 1440,
  // the screen half ending at y 815.
  specs['lx-avo-quartz'] = (() => {
    const { A, B, k, keys, grid, fader, wheel } = paleKit(0.292, 0.288);
    const { white, grey, dark, blue: bluek, red: redk } = AK;
    const Y = (v) => v - 815;
    return {
      W: 425, D: 466, H: 194, skin: { body: '#1b1c20', surface: '#dee0e3', cheek: '#666a70' },
      cheek: { t: 38, lift: 14, col: '#666a70', metal: 0.55, rough: 0.4 },
      rest: { d: 34, h: 42, col: '#5d6066', full: true, gloss: true },
      deck: [[34, 38], [212, 70], [430, 164]], rear: [[462, 158], [466, 70], [424, 0]], rearH: 90,
      layouts: [
        (P) => {
          P.surface('#dee0e3');
          [122, 310, 500].forEach((x) => wheel(P, x, Y(900), 22));
          keys(P, [186, 376, 568], Y(958), 44, 36, bluek);
          [655, 704, 753, 802, 851, 900, 949, 998, 1047, 1096].forEach((x) => { k(P, x, Y(896), 40, 34, grey); k(P, x, Y(932), 40, 34, grey); });
          grid(P, 62, Y(1018), 2, 2, 50, 38, 45, 35, dark);
          grid(P, 184, Y(1018), 7, 2, 57, 38, 52, 35, white); k(P, 526, Y(1056), 52, 35, dark);
          grid(P, 612, Y(1018), 6, 2, 57.5, 38, 52, 35, white); k(P, 612, Y(1018), 52, 35, dark);
          grid(P, 984, Y(1018), 2, 2, 50, 38, 45, 35, dark);
          [80, 136, 192, 248, 304, 360, 416, 472, 528, 581].forEach((x) => {
            k(P, x - 23, Y(1113), 46, 40, bluek); k(P, x - 23, Y(1155), 46, 38, grey);
            fader(P, x, Y(1222), 135);
          });
          grid(P, 642, Y(1122), 2, 2, 57, 38, 52, 35, white);
          grid(P, 642, Y(1214), 2, 2, 57, 39, 52, 36, white);
          grid(P, 642, Y(1294), 2, 1, 57, 0, 52, 34, dark);
          k(P, 668, Y(1332), 60, 36, redk);
          grid(P, 844, Y(1140), 4, 1, 58, 0, 54, 35, dark);
          grid(P, 844, Y(1178), 4, 4, 58, 38, 54, 36, white);
          grid(P, 844, Y(1332), 4, 1, 58, 0, 54, 34, dark);
          k(P, 1112, Y(1308), 60, 42, redk);
        },
        (P) => {
          P.surface('#dee0e3');
          P.text(A(45), B(56), 'Quartz', 10, '#4b4e55', 'left', 700);
          screen(P, A(76), B(108), A(812), B(680), 'lx-pools', 31, { bezel: 9 });
          grid(P, 931, 94, 1, 7, 0, 76, 44, 70, grey);
          // the sockets beside the screen: a lamp XLR, buttons, MIDI and USB
          P.dot(A(1082), B(80), A(42), '#9a9ea5'); P.dot(A(1082), B(80), A(30), '#141416');
          [[1070, 70], [1096, 76], [1078, 94]].forEach(([x, y]) => P.dot(A(x), B(y), A(5), '#c9ccd2'));
          P.dot(A(1082), B(186), A(14), '#2b2d32'); P.dot(A(1139), B(186), A(14), '#2b2d32');
          P.dot(A(1082), B(262), A(27), '#9a9ea5'); P.dot(A(1082), B(262), A(20), '#141416');
          P.rect(A(1114), B(336), A(28), B(60), '#0b0c0e', 1);
          P.rect(A(1118), B(346), A(8), B(40), '#2e6fd0', 0.5);
        },
      ],
    };
  })();

  /* ------------------------------------------------------------- Hog */

  const HOG = { body: '#15171b', surface: '#1a1d22', cheek: '#15161a', key: '#14151a' };
  const blue = { c: '#14151a', mark: '#6d8cff' };
  const RGB = ['#ff3b30', '#ff3b30', '#bf5af2', '#4c7dff', '#4c7dff', '#32d74b', '#ff9f0a', '#ffd60a', '#30d5c8', '#ff2d95'];
  const wheelHog = (P, x, y, r) => {
    dimpled(P, x, y, r, { top: '#23252b', dots: [[0, -0.46], [-0.4, 0.26], [0.4, 0.26]] });
    P.dot(x, y + r * 1.6, 3.4, '#8fa4ff');
  };
  // ten playbacks with choose, go, pause and back keys over each fader
  function hogBank(P, x, pitch, o = {}) {
    for (let g = 0; g < 2; g++) {
      const gx = x + g * (pitch * 5 + 14);
      pad(P, gx, 38, 5, 4, pitch, 21.5, { ...blue, kh: 0.7 });
      faders(P, gx, 140, 5, pitch, 96, { rgb: (i) => RGB[g * 5 + i], cap: '#1d1f25', pos: o.pos });
      pad(P, gx, 248, 5, 1, pitch, 26, blue);
    }
  }
  // keys, five encoders and the keypad to the right of the playbacks
  function hogCommand(P, x0, lcd) {
    for (let i = 0; i < 5; i++) wheelHog(P, x0 + 22 + i * 46, 38, 19);
    pad(P, x0 + 2, 96, 3, 3, 21, 22, blue);
    pad(P, x0 + 74, 96, 4, 3, 21, 22, blue);
    pad(P, x0 + 2, 174, 3, 2, 21, 25, blue);
    pad(P, x0 + 2, 236, 3, 2, 21, 25, blue);
    pad(P, x0 + 74, 174, 4, 5, 21, 23, { ...blue, mark: null, labels: ['<', '/', '-', '+', '7', '8', '9', 'Th', '4', '5', '6', '@', '1', '2', '3', 'Fu', '0', '.', 'En', 'En'] });
    pad(P, x0 + 168, 96, 1, 7, 21, 27, { ...blue, kh: 0.62 });
    if (lcd)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 2; i++) {
          screen(P, lcd + i * 40, 102 + j * 60, 32, 28, 'lx-fkeys', 1 + j * 2 + i, { bezel: 2, raise: 4 });
          pad(P, lcd + i * 40, 136 + j * 60, 2, 1, 16, 18, blue);
        }
  }
  // the control surface shared by the current Hog consoles
  function hogSurface(P) {
    P.surface(HOG.surface);
    pad(P, 16, 34, 1, 6, 20, 34, blue);
    hogBank(P, 44, 22.6);
    pad(P, 302, 96, 1, 3, 24, 30, blue);
    pad(P, 298, 200, 1, 2, 30, 34, blue);
    hogCommand(P, 340, P.w - 90);
  }
  function hog(id, o) {
    specs[id] = {
      W: o.W, D: o.D, H: o.H, skin: HOG,
      rest: { d: o.rest || 74, h: o.restH || 52, col: '#17181d' },
      cheek: { t: o.t || 22, lift: 10, col: o.cheek || HOG.cheek, metal: 0.45, rough: 0.4 },
      deck: o.deck, rear: o.rear, rearH: o.rearH,
      layouts: o.layouts,
      pods: o.pods, blocks: o.blocks,
    };
  }
  hog('lx-hog-flex', {
    W: 737, D: 384, H: 121,
    deck: [[74, 56], [372, 104]], rear: [[384, 100], [384, 0]],
    layouts: [hogSurface],
  });
  // Tour Hog: the same surface with two dashboards and a 23.8 in screen
  hog('lx-hog-tour', {
    W: 784, D: 547, H: 525,
    deck: [[74, 56], [372, 108], [486, 150]], rear: [[547, 150], [547, 0]], rearH: 120,
    layouts: [
      hogSurface,
      (P) => {
        P.surface(HOG.surface);
        screen(P, P.w / 2 - 290, 12, 276, P.l - 30, 'lx-pools', 2);
        screen(P, P.w / 2 + 14, 12, 276, P.l - 30, 'lx-list', 3);
      },
    ],
    pods: [{ x: 0, d: 500, h: 178, tilt: 80, w: 560, ht: 336, t: 34, bezel: 16, col: '#111216', post: 140, screen: { page: 'lx-wing', style: 'lx', seed: 'sheet' } }],
    // the carrying handles either side of the screen
    blocks: [[8, 112, 8], [672, 776, 750]].flatMap(([a, b, post]) => [
      { pts: [[a, 504], [b, 504], [b, 534], [a, 534]], y0: 252, y1: 282, col: '#101115', bevel: 9 },
      { pts: [[post, 504], [post + 26, 504], [post + 26, 534], [post, 534]], y0: 130, y1: 262, col: '#101115', bevel: 9 },
    ]),
  });
  // Stage Hog: two dashboards on a raised back, with a mount at each rear corner
  hog('lx-hog-stage', {
    W: 737, D: 579, H: 202,
    deck: [[74, 56], [378, 108], [556, 184]], rear: [[579, 176], [579, 0]], rearH: 120,
    layouts: [
      hogSurface,
      (P) => {
        P.surface(HOG.surface);
        screen(P, P.w / 2 - 322, 24, 312, P.l - 52, 'lx-pools', 4, { bezel: 9 });
        screen(P, P.w / 2 + 10, 24, 312, P.l - 52, 'lx-list', 5, { bezel: 9 });
      },
    ],
    blocks: [[22, 62], [675, 715]].map(([a, b]) => ({ pts: [[a, 542], [b, 542], [b, 576], [a, 576]], y0: 170, y1: 202, col: '#1b1c21', bevel: 8 })),
  });
  // the Hog 4 family, older but still in most rental stock
  const HOG4 = { body: '#24272d', surface: '#2a2d33', cheek: '#16181c' };
  function hog4Surface(P, o) {
    P.surface(HOG4.surface);
    const x = o.x || 18;
    pad(P, x, 34, 1, 6, 20, 34, blue);
    hogBank(P, x + 30, 22.6, { pos: o.pos });
    hogCommand(P, x + 330, o.lcd ? P.w - 92 : null);
    if (o.mid) {
      screen(P, o.mid, 40, 200, 140, 'lx-pools', 6, { bezel: 7 });
      pad(P, o.mid, 196, 7, 2, 25, 24, blue);
    }
    if (o.ball) trackball(P, o.ball, 236, 22, '#c9ccd2');
  }
  // the silver stripe along the bottom of each end
  const stripes = (W, D) => [[-1.5, 3], [W - 3, W + 1.5]].map(([a, b]) => ({ pts: [[a, 60], [b, 60], [b, D - 40], [a, D - 40]], y0: 7, y1: 40, col: '#c3c7cd', metal: 0.55, rough: 0.35, bevel: 3 }));
  function hog4(id, o) {
    specs[id] = {
      W: o.W, D: o.D, H: o.H, skin: HOG4,
      rest: { d: 96, h: 62, col: '#1b1c21' },
      cheek: { t: o.t || 30, lift: 14, col: HOG4.cheek, metal: 0.5, rough: 0.4 },
      deck: o.deck, rear: o.rear, rearH: o.rearH, rearD: o.rearD,
      layouts: [(P) => hog4Surface(P, o), (P) => P.surface('#1d1f24')],
      pods: o.pods,
      blocks: stripes(o.W, o.D),
    };
  }
  const lidPod = (W, d, h, ht, list) => [{ x: 0, d, h, tilt: 72, w: W, ht, t: 30, bezel: 14, col: '#15171b', screen: { page: 'lx-wing', style: 'lx', seed: list } }];
  hog4('lx-hog4', { W: 1029, D: 724, H: 417, lcd: true, mid: 630, ball: 842, x: 40, deck: [[96, 66], [420, 130], [520, 150]], rear: [[724, 120], [724, 0]], pods: lidPod(940, 516, 152, 272, 'sheet,pools') });
  // Full Boar 4, Road Hog 4 and HedgeHog 4X have their screens built into a
  // sloped back half (the HedgeHog's nearly flat). Shapes from the maker's
  // side drawings.
  function hogSloped(id, o) {
    specs[id] = {
      W: o.W, D: o.D, H: o.H, skin: HOG4,
      rest: { d: o.rest, h: o.restH, col: '#1b1c21' },
      cheek: { t: o.t, lift: o.lift || 10, col: HOG4.cheek, metal: 0.5, rough: 0.4 },
      deck: o.deck, rear: o.rear, rearH: o.rearH,
      layouts: o.layouts.map((draw) => (P) => { P.surface(HOG4.surface); draw(P); }),
      blocks: stripes(o.W, o.D),
    };
  }
  const bigWheels = (P, x, y, n, pitch, r) => { for (let i = 0; i < n; i++) wheelHog(P, x + i * pitch, y, r); };
  const keypad = (P, x, y, cw, ch) => pad(P, x, y, 4, 5, cw, ch, { ...blue, mark: null, labels: numbers.concat(['<', '>', 'Th', 'En']) });
  hogSloped('lx-hog-fullboar', {
    W: 902, D: 610, H: 244, t: 26, rest: 44, restH: 50,
    deck: [[44, 52], [306, 104], [452, 228]], rear: [[484, 226], [568, 116], [610, 66], [610, 0]], rearH: 60,
    layouts: [
      (P) => {
        // grand master and blackout, then the ten motorised playbacks
        faders(P, 18, 84, 1, 30, 100, { cap: '#1d1f25', pos: () => 0.04 });
        pad(P, 18, 200, 1, 2, 30, 26, blue);
        pad(P, 16, 26, 2, 2, 22, 22, blue);
        pad(P, 66, 30, 10, 3, 23, 22, { ...blue, kh: 0.66 });
        faders(P, 66, 100, 10, 23, 98, { rgb: (i) => RGB[i], cap: '#1d1f25' });
        pad(P, 66, 208, 10, 2, 23, 24, blue);
        pad(P, 304, 30, 1, 8, 22, 26, blue);
        // five encoders over the command keys and the keypad
        bigWheels(P, 352, 40, 5, 48, 19);
        pad(P, 334, 78, 3, 3, 22, 22, blue);
        pad(P, 408, 78, 4, 3, 22, 22, blue);
        pad(P, 334, 156, 3, 4, 22, 24, blue);
        keypad(P, 408, 156, 22, 22);
        pad(P, 506, 78, 2, 7, 22, 26, blue);
        // the trackball with its keys, and the function keys with displays
        pad(P, 566, 80, 4, 2, 24, 26, blue);
        trackball(P, 614, 178, 26, '#c9ccd2');
        pad(P, 556, 222, 5, 1, 24, 28, blue);
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 3; i++) {
            screen(P, P.w - 148 + i * 46, 60 + j * 62, 36, 26, 'lx-fkeys', 1 + j * 3 + i, { bezel: 2, raise: 4 });
            pad(P, P.w - 148 + i * 46, 92 + j * 62, 2, 1, 18, 18, blue);
          }
      },
      (P) => {
        const w = 352, y = (P.l - 204) / 2 + 2;
        screen(P, P.w / 2 - w - 14, y, w, 198, 'lx-sheet', 6, { bezel: 9 });
        screen(P, P.w / 2 + 14, y, w, 198, 'lx-pools', 7, { bezel: 9 });
      },
    ],
  });
  hogSloped('lx-hog-road', {
    W: 678, D: 701, H: 206, t: 20, rest: 40, restH: 40,
    deck: [[40, 42], [252, 90], [548, 190]], rear: [[576, 188], [662, 104], [701, 66], [701, 0]], rearH: 62,
    layouts: [
      (P) => {
        pad(P, 8, 22, 1, 6, 24, 28, blue);
        pad(P, 40, 18, 10, 2, 24, 21, { ...blue, kh: 0.66 });
        faders(P, 40, 64, 10, 24, 82, { rgb: (i) => RGB[i], cap: '#1d1f25' });
        pad(P, 40, 154, 10, 2, 24, 24, blue);
        bigWheels(P, 318, 34, 4, 56, 21);
        pad(P, 292, 70, 3, 3, 21, 21, blue);
        pad(P, 362, 70, 4, 3, 21, 21, blue);
        pad(P, 292, 138, 3, 3, 21, 24, blue);
        keypad(P, 362, 126, 21, 17);
        pad(P, 456, 70, 4, 5, 24, 22, blue);
        pad(P, P.w - 36, 20, 1, 7, 24, 28, blue);
      },
      (P) => {
        const w = 480, y = (P.l - 276) / 2;
        screen(P, (P.w - w) / 2 + 14, y + 4, w, 270, 'lx-pools', 8, { bezel: 9 });
        pad(P, 22, P.l - 120, 1, 3, 30, 30, blue);
        P.rect(24, 40, 22, 44, '#0b0c0e', 2);
        P.dot(35, 52, 5, '#2e6fd0');
      },
    ],
  });
  // HedgeHog 4X: ten manual playbacks in two rows of five, four encoders and a
  // 12 in screen set into the surface
  hogSloped('lx-hog-hedge', {
    W: 527, D: 555, H: 101, t: 20, rest: 40, restH: 36, lift: 6,
    deck: [[40, 36], [292, 78], [478, 96]], rear: [[510, 92], [555, 56], [555, 0]], rearH: 44,
    layouts: [
      (P) => {
        pad(P, 8, 24, 1, 6, 20, 30, blue);
        pad(P, 40, 66, 5, 3, 22, 18, { ...blue, kh: 0.66 });
        faders(P, 40, 124, 5, 22, 80, { cap: '#1d1f25' });
        pad(P, 40, 214, 5, 1, 22, 26, blue);
        bigWheels(P, 200, 36, 4, 54, 20);
        pad(P, 164, 74, 3, 3, 21, 21, blue);
        pad(P, 236, 74, 4, 3, 21, 21, blue);
        pad(P, 164, 146, 3, 4, 21, 24, blue);
        keypad(P, 236, 144, 21, 20);
        pad(P, 330, 74, 4, 6, 22, 24, blue);
        pad(P, P.w - 58, 24, 2, 7, 23, 26, blue);
      },
      (P) => {
        pad(P, 40, 14, 5, 2, 22, 18, { ...blue, kh: 0.66 });
        faders(P, 40, 58, 5, 22, 78, { cap: '#1d1f25' });
        pad(P, 40, 150, 5, 1, 22, 24, blue);
        screen(P, 176, 14, 262, 164, 'lx-pools', 9, { bezel: 8 });
        pad(P, P.w - 36, 30, 1, 4, 24, 26, blue);
      },
    ],
  });

  /* ------------------------------------------------------------ MagicQ */

  const MQ = { body: '#141519', surface: '#1b1c21', cheek: '#101115' };
  const NAVY = { body: '#141620', surface: '#1a2452', cheek: '#121318' };
  const mqKeys = { c: '#121317' };
  const mqRGB = (i) => (i === 0 ? '#ff2d95' : i < 5 ? '#22c7ff' : '#f4f067');
  // playbacks with a small knob and two keys above each fader
  function mqBank(P, x, n, pitch) {
    for (let i = 0; i < n; i++) P.knob(x + pitch * (i + 0.5), 20, Math.min(6.8, pitch * 0.3), { h: 10, body: '#0f1013', top: '#2b2e34', ptr: '#5aa0ff' });
    pad(P, x, 32, n, 3, pitch, 17, { ...mqKeys, kh: 0.66 });
    faders(P, x, 88, n, pitch, 104, { rgb: (i) => mqRGB(i), cap: '#202228' });
    pad(P, x, 200, n, 2, pitch, 25, mqKeys);
  }
  function mqNumbers(P, x, y, cw, ch) {
    pad(P, x, y, 4, 5, cw, ch, { c: '#121317', labels: ['7', '8', '9', '+', '4', '5', '6', 'Full', '1', '2', '3', '@', '0', '.', '-', 'Thru', 'Clr', 'Upd', 'Rec', 'Ent'] });
  }
  function mqScreens(id, o) {
    specs[id] = {
      W: o.W, D: o.D, H: o.H, skin: MQ,
      rest: { d: 78, h: 58, col: '#16171b' },
      cheek: { t: 30, lift: 12, col: MQ.cheek, metal: 0.25, rough: 0.55 },
      deck: [[78, 64], [o.hinge - 20, o.top]], rear: [[o.hinge + 10, o.top - 2], [o.D, o.top - 34], [o.D, 0]], rearH: o.top - 40,
      layouts: [o.layout],
      pods: [{ x: 0, d: o.hinge - 6, h: o.top + 6, tilt: 66, w: o.W - 40, ht: o.lid, t: 30, bezel: 14, col: '#101115', screen: { page: o.page, style: 'lx' } }],
      extra: (shell, c) => {
        // the four side encoders on the screen panel
        o.panelKnobs(shell, c);
      },
    };
  }
  // four knobs in a column beside the screens, on the tilted panel itself
  function panelKnobs(x, hinge, h, tilt, ht) {
    return (shell, { Z }) => {
      const T = window.THREE;
      const g = new T.Group();
      g.position.set(x, h, Z(hinge));
      g.rotation.x = -((90 - tilt) * PI) / 180;
      shell.add(g);
      const body = S.util.std('#b9bdc4', 0.3, 0.8, { key: 'mqPanelKnob' });
      const glow = S.util.std('#2f86ff', 0.4, 0.2, { key: 'mqPanelGlow' });
      for (let i = 0; i < 4; i++) {
        const y = ht * (0.34 + i * 0.16);
        const ring = new T.Mesh(new T.CylinderGeometry(17, 17, 3, 24), glow);
        ring.rotation.x = PI / 2;
        ring.position.set(0, y, 2);
        g.add(ring);
        const knob = new T.Mesh(new T.CylinderGeometry(12, 13, 20, 24), body);
        knob.rotation.x = PI / 2;
        knob.position.set(0, y, 11);
        g.add(knob);
      }
    };
  }
  mqScreens('lx-mq500', {
    W: 860, D: 585, H: 450, hinge: 390, top: 120, lid: 318, page: 'lx-mq500',
    layout: (P) => {
      P.surface(MQ.surface);
      mqBank(P, 14, 15, 24);
      pad(P, 390, 24, 3, 2, 26, 22, mqKeys);
      pad(P, 390, 84, 5, 3, 23, 23, mqKeys);
      pad(P, 390, 170, 5, 4, 23, 24, mqKeys);
      for (let i = 0; i < 4; i++) silver(P, 505 + i * 62 + (i > 1 ? 16 : 0), 30, 19);
      pad(P, 518, 70, 4, 4, 23, 23, mqKeys);
      pad(P, 518, 176, 4, 4, 23, 23, mqKeys);
      pad(P, 624, 70, 3, 3, 24, 23, mqKeys);
      mqNumbers(P, 618, 150, 24, 22);
      faders(P, 724, 70, 2, 22, 150, { rgb: (i) => (i ? '#22c7ff' : '#ff4d5a'), cap: '#202228', pos: () => 0.04 });
    },
    panelKnobs: panelKnobs(372, 384, 126, 66, 318),
  });
  mqScreens('lx-mq250', {
    W: 680, D: 416, H: 390, hinge: 290, top: 112, lid: 286, page: 'lx-mq250',
    layout: (P) => {
      P.surface(MQ.surface);
      pad(P, 8, 26, 1, 6, 24, 30, mqKeys);
      mqBank(P, 36, 10, 24);
      pad(P, 286, 20, 3, 2, 24, 22, mqKeys);
      pad(P, 286, 76, 3, 4, 24, 23, mqKeys);
      for (let i = 0; i < 4; i++) silver(P, 386 + i * 48 + (i > 1 ? 14 : 0), 30, 17);
      pad(P, 368, 60, 4, 3, 23, 23, mqKeys);
      pad(P, 472, 60, 3, 3, 23, 23, mqKeys);
      mqNumbers(P, 460, 130, 23, 21);
      pad(P, 368, 140, 3, 4, 24, 24, mqKeys);
      faders(P, 564, 66, 2, 22, 140, { rgb: (i) => (i ? '#22c7ff' : '#ff4d5a'), cap: '#202228', pos: () => 0.04 });
    },
    panelKnobs: panelKnobs(112, 284, 118, 66, 286),
  });
  // MQ70 and MQ50: one navy surface with the screen set into it
  function mqCompact(id, blueFaders) {
    specs[id] = {
      W: 525, D: 350, H: 60, skin: NAVY,
      cheek: { t: 15, lift: 6, col: NAVY.cheek, metal: 0.2, rough: 0.55 },
      front: [[14, 0], [4, 16]],
      deck: [[12, 30], [340, 56]], rear: [[350, 52], [350, 0]],
      layouts: [
        (P) => {
          P.surface(NAVY.surface);
          screen(P, 60, 22, 222, 130, 'lx-list', 4, { bezel: 9, raise: 3 });
          for (let i = 0; i < 4; i++) silver(P, 26, 30 + i * 36, 10.5);
          for (let i = 0; i < 2; i++) silver(P, 312, 30 + i * 38, 10.5);
          pad(P, 352, 10, 6, 2, 22.6, 22, mqKeys);
          silver(P, 374, 100, 19);
          silver(P, 438, 100, 19);
          pad(P, 362, 58, 2, 1, 24, 20, mqKeys);
          pad(P, 462, 72, 2, 3, 15, 19, mqKeys);
          pad(P, 8, 164, 2, 2, 19, 20, mqKeys);
          faders(P, 8, 214, 1, 30, 90, { rgb: blueFaders ? () => '#2f86ff' : null, cap: '#111216', pos: () => 0.95 });
          pad(P, 42, 164, 10, 2, 22, 21, mqKeys);
          faders(P, 42, 212, 10, 22, 90, { rgb: blueFaders ? () => '#2f86ff' : null, cap: '#111216', pos: () => 0.04 });
          pad(P, 264, 164, 2, 2, 19, 21, mqKeys);
          faders(P, 266, 214, 1, 34, 90, { rgb: blueFaders ? () => '#2f86ff' : null, cap: '#111216', pos: () => 0.04 });
          pad(P, 308, 164, 4, 2, 21, 21, mqKeys);
          pad(P, 304, 214, 3, 4, 22, 23, mqKeys);
          mqNumbers(P, 376, 210, 29, 21);
        },
      ],
    };
  }
  mqCompact('lx-mq70', true);
  mqCompact('lx-mq50', false);
})();
