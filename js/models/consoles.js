/*
 * Mixing consoles drawn in code. Original artwork only: no maker photos,
 * renders or logos, and model names are plain text.
 *
 * A desk is a side profile with a few sloping decks. Each deck's controls are
 * laid out in millimetres, and that one layout both paints the surface and
 * places the knobs, fader caps and screens in 3D. The desks themselves are in
 * console-specs.js (sizes from the makers' data sheets).
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { mm, std, add, profileX, rng } = S.util;
  const PI = Math.PI;
  const FONT = 'Arial, "Helvetica Neue", Helvetica, sans-serif';

  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const A = rgb(a), B = rgb(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const shade = (h, f) => mix(h, f > 0 ? '#ffffff' : '#000000', Math.min(1, Math.abs(f)));
  const alpha = (h, a) => `rgba(${rgb(h).join(',')},${a})`;

  /* names on the scribble strips and screens */
  const NAMES = [['Kick', 'd'], ['Snare', 'd'], ['Hat', 'd'], ['Tom 1', 'd'], ['Tom 2', 'd'], ['Floor', 'd'], ['OH L', 'd'], ['OH R', 'd'], ['Bass', 'b'], ['Gtr L', 'g'], ['Gtr R', 'g'], ['Acoustic', 'g'], ['Keys L', 'k'], ['Keys R', 'k'], ['Synth', 'k'], ['Trax L', 't'], ['Trax R', 't'], ['Click', 't'], ['Vox 1', 'v'], ['BV 1', 'v'], ['BV 2', 'v'], ['BV 3', 'v'], ['MD', 'm'], ['Talk', 'm'], ['Amb L', 'f'], ['Amb R', 'f'], ['Verb', 'f'], ['Delay', 'f'], ['Mon 1', 'm'], ['Mon 2', 'm'], ['IEM 1', 'k'], ['IEM 2', 'k']];
  const TINT = { d: '#f0c232', b: '#9a6bff', g: '#3fc36a', k: '#1fb2ea', t: '#f28a1e', v: '#ea4a86', m: '#e44438', f: '#a3aebd' };
  const DCAS = [['Drums', 'd'], ['Bass', 'b'], ['Gtrs', 'g'], ['Keys', 'k'], ['Trax', 't'], ['Vox', 'v'], ['FX', 'f'], ['Talk', 'm'], ['Mons', 'm'], ['Amb', 'f']];
  const channel = (i) => ({ name: NAMES[i % NAMES.length][0], col: TINT[NAMES[i % NAMES.length][1]], num: i + 1 });
  const dca = (i) => ({ name: DCAS[i % DCAS.length][0], col: TINT[DCAS[i % DCAS.length][1]], num: i + 1 });

  function roundPath(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* ----------------------------------------------------------- painter */

  // Draws one deck in mm: x from the operator's left, y from the back edge.
  // Knobs, fader caps, screens and raised blocks are collected for 3D.
  function painter(wmm, lmm, ppm, seed) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(8, Math.round(wmm * ppm));
    canvas.height = Math.max(8, Math.round(lmm * ppm));
    const c = canvas.getContext('2d');
    c.scale(canvas.width / wmm, canvas.height / lmm);
    const P = { w: wmm, l: lmm, c, canvas, r: rng(seed), knobs: [], caps: [], screens: [], slabs: [], extra: [], k: 1 };
    let depth = 0; // how many P.plan frames we are inside

    P.rect = (x, y, w, h, col, rad) => {
      c.fillStyle = col;
      if (rad) {
        roundPath(c, x, y, w, h, rad);
        c.fill();
      } else c.fillRect(x, y, w, h);
    };
    P.frame = (x, y, w, h, col, lw = 1, rad = 0) => {
      c.strokeStyle = col;
      c.lineWidth = lw;
      roundPath(c, x, y, w, h, rad);
      c.stroke();
    };
    P.line = (x1, y1, x2, y2, col, lw = 1) => {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    };
    P.dot = (x, y, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 2 * PI);
      c.fill();
    };
    P.arc = (x, y, r, col, lw, a0, a1) => {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      c.arc(x, y, r, a0, a1);
      c.stroke();
    };
    P.text = (x, y, s, size, col, align = 'center', weight = 600) => {
      if (size * P.k * ppm < 2.6) return; // too small to read at this detail level
      c.fillStyle = col;
      c.font = `${weight} ${size}px ${FONT}`;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillText(s, x, y);
    };
    // satin paint with a soft light fall and a fine grain
    P.surface = (col) => {
      const g = c.createLinearGradient(0, 0, 0, lmm);
      g.addColorStop(0, shade(col, 0.06));
      g.addColorStop(0.5, col);
      g.addColorStop(1, shade(col, -0.07));
      c.fillStyle = g;
      c.fillRect(0, 0, wmm, lmm);
      const n = Math.min(2600, Math.round((wmm * lmm) / 150));
      for (let i = 0; i < n; i++) {
        c.fillStyle = P.r() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.07)';
        c.fillRect(P.r() * wmm, P.r() * lmm, 1.5 + P.r() * 5, 0.8);
      }
    };
    // a raised or recessed panel printed on the surface, with a lit top edge
    P.plate = (x, y, w, h, col, rad = 5) => {
      P.rect(x + 0.8, y + 1.4, w, h, 'rgba(0,0,0,0.45)', rad);
      P.rect(x, y, w, h, col, rad);
      P.frame(x + 0.4, y + 0.4, w - 0.8, h - 0.8, 'rgba(255,255,255,0.09)', 0.8, rad);
    };
    P.screw = (x, y, r = 2.6) => {
      P.dot(x, y, r, '#0c0d0f');
      P.dot(x, y, r * 0.7, '#80848b');
      P.line(x - r * 0.45, y - r * 0.45, x + r * 0.45, y + r * 0.45, '#2a2c30', r * 0.22);
    };
    P.knob = (x, y, r, o = {}) => {
      P.dot(x + r * 0.18, y + r * 0.34, r * 1.16, 'rgba(0,0,0,0.45)');
      if (o.ring) {
        const a0 = 0.75 * PI, a1 = a0 + 1.5 * PI;
        P.arc(x, y, r * 1.36, 'rgba(255,255,255,0.14)', r * 0.2, a0, a1);
        P.arc(x, y, r * 1.36, o.ring, r * 0.24, a0, a0 + 1.5 * PI * (0.25 + P.r() * 0.7));
      }
      if (o.scale)
        for (let i = 0; i <= 8; i++) {
          const a = 0.75 * PI + (1.5 * PI * i) / 8;
          P.line(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55, 'rgba(230,230,235,0.55)', r * 0.1);
        }
      P.dot(x, y, r * 1.04, o.collar || '#08090a');
      P.knobs.push({ x, y, r, h: o.h || r * 1.55, z: o.z || 0, body: o.body || '#202226', top: o.top || '#4a4d55', ang: o.ang != null ? o.ang : (P.r() - 0.5) * 4.4, ptr: o.ptr || '#f4f4f4' });
    };
    // slot and scale printed on the surface; the cap is a 3D part
    P.fader = (x, y, len, o = {}) => {
      const cl = o.cl || Math.min(28, len * 0.24), cw = o.cw || 13;
      c.fillStyle = 'rgba(0,0,0,0.35)';
      c.fillRect(x - 2.4, y - 2, 4.8, len + 4);
      c.fillStyle = '#030304';
      c.fillRect(x - 1.3, y, 2.6, len);
      c.fillStyle = o.tick || 'rgba(235,238,245,0.42)';
      for (let i = 0; i <= 10; i++) {
        const yy = y + cl / 2 + ((len - cl) * i) / 10;
        const long = i % 5 === 0;
        c.fillRect(x - (long ? 8 : 6.4), yy - 0.35, long ? 5.2 : 3.6, 0.7);
        c.fillRect(x + 3, yy - 0.35, long ? 3.4 : 2.2, 0.7);
      }
      const pos = o.pos != null ? o.pos : 0.42 + P.r() * 0.34;
      const cy = y + cl / 2 + (len - cl) * (1 - pos);
      c.fillStyle = 'rgba(0,0,0,0.5)';
      roundPath(c, x - cw / 2 + 1.5, cy - cl / 2 + 4, cw, cl, 2.5);
      c.fill();
      if (o.glow) {
        c.fillStyle = alpha(o.glow, 0.55);
        c.fillRect(x - 3.4, y + 2, 1.4, len - 4);
        c.fillRect(x + 2, y + 2, 1.4, len - 4);
      }
      P.caps.push({ x, y: cy, w: cw, l: cl, h: o.ch || 13, col: o.cap || '#c6cad0', line: o.line || '#f7f7f7' });
    };
    // push button centred on x, y
    P.btn = (x, y, w, h, o = {}) => {
      const col = o.c || '#383b42';
      const rad = Math.min(w, h) * (o.round ? 0.5 : 0.18);
      P.rect(x - w / 2 + 0.7, y - h / 2 + 1.5, w, h, 'rgba(0,0,0,0.55)', rad);
      if (o.lit) {
        const g = c.createRadialGradient(x, y, 0, x, y, w * 0.95);
        g.addColorStop(0, alpha(col, 0.5));
        g.addColorStop(1, alpha(col, 0));
        c.fillStyle = g;
        c.fillRect(x - w, y - h * 1.4, w * 2, h * 2.8);
      }
      P.rect(x - w / 2, y - h / 2, w, h, o.lit ? col : mix(col, '#303238', o.dim != null ? o.dim : 0.1), rad);
      P.rect(x - w / 2 + 1, y - h / 2 + 0.6, w - 2, h * 0.2, 'rgba(255,255,255,0.22)', rad * 0.6);
      if (o.label) P.text(x, y + h * 0.06, o.label, Math.min(h * 0.6, (w * 1.55) / Math.max(3, o.label.length)), o.fg || (o.lit ? '#0c0c0e' : '#d5d8de'), 'center', 700);
    };
    // scribble strip (top-left corner)
    P.lcd = (x, y, w, h, o = {}) => {
      P.rect(x - 1, y - 1, w + 2, h + 2, '#040506', 1.5);
      const bg = o.bg || '#1c2c50';
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, shade(bg, 0.12));
      g.addColorStop(1, shade(bg, -0.18));
      c.fillStyle = g;
      c.fillRect(x, y, w, h);
      const fg = o.fg || '#0b0b0d';
      if (o.num != null && h > 11) P.text(x + 1.5, y + h * 0.24, String(o.num), h * 0.3, fg, 'left', 700);
      if (o.name) P.text(x + w / 2, y + h * (o.num != null && h > 11 ? 0.64 : 0.54), o.name, Math.min(h * 0.5, (w * 1.6) / Math.max(4, o.name.length)), fg, 'center', 700);
    };
    // LED meter ladder (top-left corner)
    P.meter = (x, y, w, h, o = {}) => {
      const segs = o.segs || Math.max(5, Math.min(16, Math.round(h / 4)));
      const level = o.level != null ? o.level : 0.3 + P.r() * 0.55;
      P.rect(x - 0.8, y - 0.8, w + 1.6, h + 1.6, '#040506');
      for (let i = 0; i < segs; i++) {
        const f = (i + 0.5) / segs;
        const on = f < level;
        c.fillStyle = on ? (f > 0.86 ? '#ff4136' : f > 0.68 ? '#ffc52e' : '#3ee466') : f > 0.86 ? '#3a1a18' : f > 0.68 ? '#383018' : '#16301f';
        c.fillRect(x, y + h - ((i + 1) * h) / segs + 0.4, w, h / segs - 0.8);
      }
    };
    // a touch screen (top-left of the glass), raised out of the deck
    P.screen = (x, y, w, h, o = {}) => {
      const b = o.bezel != null ? o.bezel : 8;
      const frame = o.frame || '#0a0b0d';
      P.rect(x - b + 2, y - b + 5, w + 2 * b, h + 2 * b, 'rgba(0,0,0,0.6)', b);
      P.rect(x - b, y - b, w + 2 * b, h + 2 * b, frame, b * 0.7);
      P.frame(x - b + 0.6, y - b + 0.6, w + 2 * b - 1.2, h + 2 * b - 1.2, 'rgba(255,255,255,0.16)', 0.9, b * 0.7);
      P.rect(x, y, w, h, '#020305');
      P.screens.push({ x, y, w, h, b, frame, raise: o.raise != null ? o.raise : 6, style: o.style || 'ah', page: o.page || 'channels', n: o.n, seed: o.seed || 0, ppm: o.ppm });
    };
    // a raised block standing on the deck (top-left corner)
    P.slab = (x, y, w, h, t, col) => {
      P.rect(x + 2, y + 4, w, h, 'rgba(0,0,0,0.5)', 3);
      P.slabs.push({ x, y, w, h, t, col });
    };
    // Draw in another frame: (u, v) lands at (tx + u * sx, ty + v * sy). Desks
    // traced from above use this, so one drawing covers every slope. 3D parts
    // that fall outside this deck are left for the deck they belong to.
    P.plan = (tx, ty, sx, sy, draw) => {
      const from = [P.knobs.length, P.caps.length, P.screens.length, P.slabs.length];
      c.save();
      c.translate(tx, ty);
      c.scale(sx, sy);
      const was = P.k;
      P.k = was * sx;
      depth++;
      draw(P);
      depth--;
      P.k = was;
      c.restore();
      const X = (x) => tx + x * sx, Y = (y) => ty + y * sy;
      // frames can be nested: only the outermost knows where the deck ends
      const keep = (list, i, map, mid) => list.splice(i, list.length - i, ...list.slice(i).map(map).filter((p) => depth || (mid(p) >= 0 && mid(p) < lmm)));
      keep(P.knobs, from[0], (k) => ({ ...k, x: X(k.x), y: Y(k.y), r: k.r * sx, h: k.h * sx, z: k.z * sx }), (p) => p.y);
      keep(P.caps, from[1], (k) => ({ ...k, x: X(k.x), y: Y(k.y), w: k.w * sx, l: k.l * sy, h: k.h * sx }), (p) => p.y);
      keep(P.screens, from[2], (k) => ({ ...k, x: X(k.x), y: Y(k.y), w: k.w * sx, h: k.h * sy, b: k.b * sx, raise: k.raise * sx }), (p) => p.y + p.h / 2);
      keep(P.slabs, from[3], (k) => ({ ...k, x: X(k.x), y: Y(k.y), w: k.w * sx, h: k.h * sy, t: k.t * sx }), (p) => p.y + p.h / 2);
    };
    P.ppm = ppm;
    return P;
  }

  /* ----------------------------------------------- strips and sections */

  // One channel strip in [x0, x0 + w] from y0 (back) to y1 (front). parts is a
  // list of [kind, height, options]; the fader takes whatever height is left.
  function strip(P, x0, y0, y1, w, parts, ch) {
    const cx = x0 + w / 2;
    const fixed = parts.reduce((a, p) => a + (p[0] === 'fader' ? 0 : p[1]), 0);
    const flex = Math.max(20, y1 - y0 - fixed);
    let y = y0;
    parts.forEach(([kind, hh, o = {}]) => {
      const opt = typeof o === 'function' ? o(ch, P) : o;
      if (kind === 'meter') P.meter(cx - (opt.w || 4) / 2, y + 1.5, opt.w || 4, hh - 3, opt);
      else if (kind === 'meter2') {
        const mw = opt.w || 3;
        P.meter(cx - mw - 1, y + 1.5, mw, hh - 3, opt);
        P.meter(cx + 1, y + 1.5, mw, hh - 3, opt);
      } else if (kind === 'lcd') P.lcd(cx - w * (opt.k || 0.43), y + 1.5, w * (opt.k || 0.43) * 2, hh - 3, { bg: opt.bg || ch.col, name: ch.name, num: opt.num === false ? null : ch.num, fg: opt.fg });
      else if (kind === 'knob') P.knob(cx, y + hh / 2, opt.r || Math.min(hh, w) * 0.27, opt);
      else if (kind === 'btn') P.btn(cx, y + hh / 2, opt.w || w * 0.66, opt.h || hh * 0.7, opt);
      else if (kind === 'num') P.text(cx, y + hh / 2, String(ch.num), hh * 0.66, opt.col || '#c7ccd6');
      else if (kind === 'name') {
        P.rect(x0 + 1.5, y + 1, w - 3, hh - 2, opt.bg || '#e9e7df', 1);
        P.text(cx, y + hh / 2 + 0.2, ch.name, Math.min(hh * 0.6, (w * 1.55) / Math.max(4, ch.name.length)), opt.fg || '#17181a', 'center', 600);
      } else if (kind === 'fader') {
        const f = { cw: Math.min(14, w * 0.46), ...opt };
        P.fader(cx, y + 4, flex - 8, f);
      } else if (kind === 'draw') opt.draw(P, cx, y, w, hh, ch);
      y += kind === 'fader' ? flex : hh;
    });
  }

  // n strips side by side from x0 at the given pitch; names(i) labels them
  function bank(P, x0, y0, y1, n, pitch, parts, names = channel, o = {}) {
    if (o.plate) P.plate(x0 - 2.5, y0 - 4, n * pitch + 5, y1 - y0 + 8, o.plate, o.rad != null ? o.rad : 5);
    for (let i = 0; i < n; i++) {
      strip(P, x0 + i * pitch, y0, y1, pitch, parts, names(i + (o.from || 0)));
      if (o.rule && i) P.line(x0 + i * pitch, y0, x0 + i * pitch, y1, o.rule, 0.6);
    }
  }

  // grid of buttons; lit(i) may return a colour to light it
  function keys(P, x, y, cols, rows, w, h, gx, gy, o = {}) {
    for (let r = 0; r < rows; r++)
      for (let q = 0; q < cols; q++) {
        const i = r * cols + q;
        const col = o.lit ? o.lit(i) : null;
        P.btn(x + q * (w + gx) + w / 2, y + r * (h + gy) + h / 2, w, h, { c: col || o.c, lit: !!col, label: o.labels ? o.labels[i] : null });
      }
  }

  // grid of knobs spaced dx, dy from the centre of the first one
  function knobs(P, x, y, cols, rows, dx, dy, r, o = {}) {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) P.knob(x + i * dx, y + j * dy, r, typeof o === 'function' ? o(i, j) : o);
  }

  /*
   * A "selected channel" block: framed groups side by side, each with knobs in a
   * grid. list: [title, cols, rows, knobOptions]; widths follow the columns.
   */
  function groups(P, x, y, w, h, list, st = {}) {
    const total = list.reduce((a, g) => a + g[1], 0);
    let gx = x;
    list.forEach(([title, cols, rows, o = {}]) => {
      const gw = (w * cols) / total;
      P.frame(gx + 1.5, y, gw - 3, h, st.line || 'rgba(210,215,225,0.35)', 0.8, 3);
      const th = Math.min(11, h * 0.12);
      P.rect(gx + 3, y + 1.5, gw - 6, th, st.head || 'rgba(255,255,255,0.08)', 2);
      P.text(gx + gw / 2, y + 1.5 + th / 2 + 0.3, title, th * 0.72, st.text || '#d9dde4', 'center', 700);
      const cw = (gw - 6) / cols, rh = (h - th - 6) / rows;
      const r = Math.min(cw * 0.3, rh * 0.26, o.r || 11);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const kx = gx + 3 + cw * (i + 0.5), ky = y + th + 4 + rh * (j + 0.45);
          P.knob(kx, ky, r, { ...(st.knob || {}), ...o });
          P.rect(kx - cw * 0.22, ky + r * 1.75, cw * 0.44, 1.4, 'rgba(215,220,230,0.45)');
        }
      gx += gw;
    });
  }

  // a big encoder wheel and four arrows round it
  function wheel(P, x, y, r, st = {}) {
    P.knob(x, y, r, { h: r * 0.9, body: st.body || '#101114', top: st.top || '#33363d', scale: true });
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => P.btn(x + dx * r * 2.3, y + dy * r * 2.3, r * 1.2, r * 0.85, { c: '#474a52' }));
  }

  // speaker-style talkback mic, headphone jacks and a USB slot
  function jacks(P, x, y, st = {}) {
    P.dot(x, y, 7, '#0a0a0b');
    P.dot(x, y, 4.6, '#8a8e95');
    P.dot(x, y, 2.6, '#050506');
    P.rect(x + 16, y - 4, 18, 8, '#0a0a0b', 2);
    P.rect(x + 18, y - 2, 14, 4, st.usb || '#2d63c8');
  }

  /* ------------------------------------------------------------ screens */

  const UI = {
    digico: { bg: '#0c1730', panel: '#152748', head: '#20355f', text: '#d4e3ff', accent: '#3aa0ff', eq: '#ff62c6' },
    yamaha: { bg: '#181a20', panel: '#262a33', head: '#343a45', text: '#e6eaf0', accent: '#2ec4ff', eq: '#ffd33a' },
    ah: { bg: '#0d0f13', panel: '#191d24', head: '#232934', text: '#e1e6ee', accent: '#1fc5f1', eq: '#27e3a6' },
    midas: { bg: '#07090c', panel: '#121720', head: '#1e2531', text: '#e6e9ef', accent: '#f0b429', eq: '#35d0ff' },
    sc: { bg: '#0a1433', panel: '#142455', head: '#1d3270', text: '#dde8ff', accent: '#3cabff', eq: '#ffb13a' },
    avid: { bg: '#121317', panel: '#1d2027', head: '#2a2e39', text: '#e0e2e8', accent: '#9d6bff', eq: '#46d597' },
    x32: { bg: '#121a27', panel: '#1f2b3d', head: '#2d3b53', text: '#f1f3f6', accent: '#ff9b1f', eq: '#4be06a' },
    waves: { bg: '#0e1013', panel: '#181d23', head: '#232a32', text: '#e3e7ed', accent: '#17a9ff', eq: '#ff705a' },
    tablet: { bg: '#20242b', panel: '#2c313a', head: '#3a404b', text: '#eef0f3', accent: '#34c3ff', eq: '#ffcc33' },
  };

  const PAGES = {}; // screens drawn by other model files

  function curve(c, x, y, w, h, r, col, fill) {
    const pts = [];
    const bands = [0.12 + r() * 0.1, 0.35 + r() * 0.1, 0.6 + r() * 0.1, 0.84 + r() * 0.08];
    const gains = bands.map(() => (r() - 0.45) * 0.7);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      let v = 0;
      bands.forEach((b, k) => (v += gains[k] * Math.exp(-(((t - b) / 0.08) ** 2))));
      if (t < 0.07) v -= (0.07 - t) * 8;
      pts.push([x + t * w, y + h / 2 - Math.max(-0.48, Math.min(0.48, v)) * h]);
    }
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    if (fill) {
      c.lineTo(x + w, y + h / 2);
      c.lineTo(x, y + h / 2);
      c.fillStyle = alpha(col, 0.28);
      c.fill();
      c.beginPath();
      pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    }
    c.strokeStyle = col;
    c.lineWidth = Math.max(0.8, h * 0.02);
    c.stroke();
    return bands.map((b) => {
      const k = pts[Math.round(b * 40)];
      return k;
    });
  }

  function screenUI(c, W, H, s) {
    if (PAGES[s.page]) return PAGES[s.page](c, W, H, s);
    const u = UI[s.style] || UI.ah;
    const r = rng(hash(s.style + s.page + Math.round(W) + 'x' + Math.round(H) + (s.seed || '')));
    const R = (x, y, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    const txt = (x, y, t, size, col, align = 'center') => {
      if (size < 2.4) return;
      c.fillStyle = col;
      c.font = `600 ${size}px ${FONT}`;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillText(t, x, y);
    };
    const arc = (x, y, rad, col, v) => {
      c.lineWidth = rad * 0.34;
      c.strokeStyle = 'rgba(255,255,255,0.14)';
      c.beginPath();
      c.arc(x, y, rad, 0.75 * PI, 2.25 * PI);
      c.stroke();
      c.strokeStyle = col;
      c.beginPath();
      c.arc(x, y, rad, 0.75 * PI, 0.75 * PI + 1.5 * PI * v);
      c.stroke();
    };
    const meter = (x, y, w, h, lv) => {
      R(x, y, w, h, '#05070a');
      R(x, y + h * (1 - lv), w, h * lv, '#3ddc66');
      if (lv > 0.72) R(x, y + h * (1 - lv), w, h * (lv - 0.72), '#ffc52e');
    };
    if (s.page === 'bridge') {
      // one screen of a meter bridge: tall meters, each with its channel colour
      R(0, 0, W, H, '#05070a');
      const n = s.n || 18, cw = W / n;
      for (let i = 0; i < n; i++) {
        meter(cw * i + cw * 0.2, H * 0.07, cw * 0.6, H * 0.72, 0.25 + r() * 0.65);
        R(cw * i + 1, H * 0.84, cw - 2, H * 0.11, channel(i + (s.seed || 0)).col);
      }
      return;
    }
    if (s.page === 'ahproc') {
      // A&H processing view: blue EQ plot with coloured bands, four band boxes below
      R(0, 0, W, H, '#c9cfd8');
      R(0, 0, W, H * 0.085, '#3b414c');
      for (let i = 0; i < 9; i++) R(W * 0.06 + i * W * 0.092, H * 0.016, W * 0.082, H * 0.055, i === 3 ? '#3cc8ff' : '#59606c');
      R(0, H * 0.085, W * 0.11, H * 0.72, '#aab4c4');
      R(W * 0.015, H * 0.12, W * 0.08, H * 0.09, '#37d64a');
      R(W * 0.015, H * 0.26, W * 0.08, H * 0.12, '#f3f4f6');
      R(W * 0.015, H * 0.44, W * 0.08, H * 0.1, '#37d64a');
      R(W * 0.015, H * 0.6, W * 0.08, H * 0.12, '#1d2430');
      meter(W * 0.93, H * 0.12, W * 0.04, H * 0.62, 0.3 + r() * 0.4);
      const gx = W * 0.125, gy = H * 0.11, gw = W * 0.79, gh = H * 0.47;
      const g = c.createLinearGradient(0, gy, 0, gy + gh);
      g.addColorStop(0, '#1f5fd0');
      g.addColorStop(1, '#63b4f4');
      R(gx, gy, gw, gh, g);
      c.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = 1; i < 10; i++) c.fillRect(gx + (gw * i) / 10, gy, 0.5, gh);
      for (let i = 1; i < 5; i++) c.fillRect(gx, gy + (gh * i) / 5, gw, 0.5);
      [['#8b5cf6', 0.16], ['#5fe0ff', 0.45], ['#3b6ef0', 0.68], ['#e4573d', 0.86]].forEach(([col, x]) => {
        c.fillStyle = alpha(col, 0.85);
        c.beginPath();
        c.ellipse(gx + gw * x, gy + gh, gw * 0.13, gh * (0.18 + r() * 0.12), 0, PI, 2 * PI);
        c.fill();
      });
      c.strokeStyle = '#ffffff';
      c.lineWidth = Math.max(1, H * 0.008);
      c.beginPath();
      const notch = 0.55 + r() * 0.2;
      for (let i = 0; i <= 50; i++) {
        const x = i / 50, y = 0.42 + 0.33 * Math.exp(-(((x - notch) / 0.05) ** 2)) - 0.12 * Math.exp(-(((x - 0.25) / 0.12) ** 2));
        const px = gx + gw * x, py = gy + gh * y;
        if (i) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
      c.stroke();
      R(gx, gy + gh + 2, gw, H * 0.2, '#e8ebf0');
      for (let i = 0; i < 4; i++) {
        const x = gx + (gw / 4) * i + 3;
        R(x, gy + gh + 5, gw / 4 - 6, H * 0.18, '#f7f8fa');
        for (let k = 0; k < 3; k++) R(x + 3 + k * (gw / 12 - 2), gy + gh + H * 0.13, gw / 12 - 6, H * 0.05, k === 1 ? '#3cc8ff' : '#9aa6b8');
      }
      ['#8b5cf6', '#37c6e8', '#3b6ef0', '#e83e9a'].forEach((col, i) => {
        const x = (W / 4) * i;
        R(x + 1, H * 0.81, W / 4 - 2, H * 0.18, '#151a24');
        R(x + 1, H * 0.81, W / 4 - 2, H * 0.045, col);
        arc(x + W / 16 + 4, H * 0.93, Math.min(W / 30, H * 0.05), '#ff6a7a', 0.3 + r() * 0.5);
        arc(x + W / 8 + W / 16, H * 0.93, Math.min(W / 30, H * 0.05), '#d6f25a', 0.3 + r() * 0.5);
      });
      return;
    }
    if (s.page === 'ahmeters') {
      // the second screen: the whole input list metering
      R(0, 0, W, H, '#c3cbd8');
      R(0, 0, W, H * 0.085, '#3b414c');
      for (let i = 0; i < 8; i++) R(W * 0.04 + i * W * 0.11, H * 0.016, W * 0.1, H * 0.055, i === 1 ? '#3cc8ff' : '#59606c');
      R(W * 0.02, H * 0.11, W * 0.84, H * 0.62, '#2a5fae');
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 32; i++) meter(W * 0.035 + (W * 0.81 * i) / 32, H * (0.14 + row * 0.3), (W * 0.81) / 46, H * 0.25, 0.15 + r() * 0.75);
      for (let i = 0; i < 6; i++) R(W * 0.88, H * (0.12 + i * 0.1), W * 0.1, H * 0.075, ['#59606c', '#3cc8ff', '#59606c', '#d6478a', '#59606c', '#8b5cf6'][i]);
      R(0, H * 0.76, W, H * 0.24, '#11161f');
      for (let i = 0; i < 40; i++) meter((W / 40) * i + 1.5, H * 0.785, W / 40 - 3, H * 0.19, 0.3 + r() * 0.65);
      return;
    }
    if (s.page === 'x32home' || s.page === 'rta') {
      // the X32 family home page (pale blue processing blocks) or its spectrogram
      const rta = s.page === 'rta';
      R(0, 0, W, H, rta ? '#1c2a4a' : '#9ac2ea');
      R(0, 0, W, H * 0.17, '#111a30');
      R(W * 0.02, H * 0.025, H * 0.12, H * 0.12, '#2f6fd0');
      R(W * 0.02 + H * 0.13, H * 0.02, H * 0.025, H * 0.13, '#e8e236');
      txt(W * 0.17, H * 0.055, '01  My Scene', H * 0.075, '#ffa21f', 'left');
      for (let i = 0; i < 3; i++) R(W * (0.43 + i * 0.13), H * 0.035, W * 0.11, H * 0.045, '#3a63b8');
      txt(W * 0.94, H * 0.07, rta ? '10:09' : '12:19', H * 0.085, '#ffa21f');
      for (let i = 0; i < 6; i++) R(W * (0.02 + i * 0.1), H * 0.115, W * 0.095, H * 0.055, i === 0 ? '#9ac2ea' : '#2b3c63');
      if (rta) {
        const gx = W * 0.025, gy = H * 0.2, gw = W * 0.95, gh = H * 0.45;
        R(gx, gy, gw, gh, '#141a5c');
        const cols = ['#24329a', '#1f7fb4', '#2fc06a', '#d8e23a', '#ffb02e'];
        for (let i = 0; i < 90; i++) {
          const x = gx + (gw * i) / 90, peak = Math.exp(-(((i - 20) / 12) ** 2)) + 0.75 * Math.exp(-(((i - 46) / 9) ** 2)) + 0.35 * Math.exp(-(((i - 70) / 14) ** 2));
          for (let k = 0; k < 14; k++) {
            const v = peak * (0.55 + r() * 0.65);
            if (v > 0.12) R(x, gy + (gh * k) / 14, gw / 90 + 0.3, gh / 14 + 0.3, alpha(cols[Math.min(4, Math.floor(v * 4.6))], Math.min(1, 0.25 + v)));
          }
        }
        ['20', '100', '1k', '10k', '20k'].forEach((t, i) => txt(gx + gw * (0.02 + i * 0.24), gy + gh + H * 0.035, t, H * 0.045, '#cfd8ee'));
        R(0, H * 0.72, W, H * 0.28, '#b9c2d4');
        for (let i = 0; i < 6; i++) {
          const x = W * (0.012 + i * 0.165);
          R(x, H * 0.75, W * 0.15, H * 0.22, '#e9edf4');
          arc(x + W * 0.035, H * 0.84, Math.min(W * 0.022, H * 0.05), '#2b3c63', 0.2 + r() * 0.7);
          R(x + W * 0.07, H * 0.81, W * 0.065, H * 0.04, '#7b879e');
          R(x + W * 0.008, H * 0.915, W * 0.134, H * 0.04, '#ffd23a');
        }
      } else {
        const blocks = [[0.02, 0.1], [0.13, 0.14], [0.28, 0.07], [0.36, 0.2], [0.57, 0.16], [0.74, 0.08]];
        blocks.forEach(([x, w], i) => {
          R(W * x, H * 0.2, W * w, H * 0.45, '#c4dcf4');
          R(W * x, H * 0.2, W * w, H * 0.065, '#5c8fd0');
          txt(W * (x + w / 2), H * 0.235, ['In', 'Gate', 'Ins', 'EQ', 'Dynamics', 'Out'][i], H * 0.05, '#0d1426');
          if (i === 1 || i === 3 || i === 4) {
            R(W * (x + 0.008), H * 0.28, W * (w - 0.016), H * 0.22, '#10172a');
            if (i === 3) curve(c, W * (x + 0.008), H * 0.29, W * (w - 0.016), H * 0.2, r, '#ffc52e', true);
            else {
              c.strokeStyle = '#ff5a36';
              c.lineWidth = Math.max(0.8, H * 0.012);
              c.beginPath();
              c.moveTo(W * (x + 0.012), H * 0.49);
              c.quadraticCurveTo(W * (x + w * 0.45), H * 0.47, W * (x + w * 0.62), H * 0.33);
              c.lineTo(W * (x + w - 0.012), H * 0.3);
              c.stroke();
            }
            R(W * (x + 0.015), H * 0.52, W * (w - 0.03), H * 0.045, '#ffd23a');
            arc(W * (x + w / 2), H * 0.61, H * 0.028, '#10172a', 0.3 + r() * 0.5);
          } else
            for (let k = 0; k < 4; k++) R(W * (x + 0.01), H * (0.29 + k * 0.085), W * (w - 0.02), H * 0.055, k === 0 && i === 0 ? '#ff9b1f' : '#f2f5fa');
        });
        R(W * 0.83, H * 0.2, W * 0.155, H * 0.45, '#10172a');
        for (let i = 0; i < 12; i++) R(W * 0.845, H * (0.215 + i * 0.035), W * (0.04 + r() * 0.08), H * 0.02, '#ffc52e');
        R(W * 0.02, H * 0.67, W * 0.96, H * 0.07, '#dbe8f7');
        txt(W * 0.075, H * 0.707, 'SAFE  DCA', H * 0.045, '#0d1426');
        for (let i = 0; i < 14; i++) R(W * (0.17 + i * 0.05 + (i > 7 ? 0.11 : 0)), H * 0.682, W * 0.034, H * 0.046, i === 2 ? '#ffd23a' : '#41557c');
        for (let i = 0; i < 6; i++) {
          const x = W * (0.012 + i * 0.165);
          R(x, H * 0.77, W * 0.15, H * 0.21, '#c4dcf4');
          arc(x + W * 0.032, H * 0.85, Math.min(W * 0.02, H * 0.05), '#10172a', 0.2 + r() * 0.7);
          R(x + W * 0.064, H * 0.815, W * 0.072, H * 0.045, '#ffffff');
          R(x, H * 0.925, W * 0.15, H * 0.055, i % 2 ? '#ffd23a' : '#22335a');
        }
      }
      return;
    }
    if (s.page === 'lv1') {
      // the LV1 mixer page, inside the black glass of the screen
      R(0, 0, W, H, '#040507');
      const ax = W * 0.035, ay = H * 0.02, aw = W * 0.93, ah = H * 0.935;
      const X = (f) => ax + aw * f, Y = (f) => ay + ah * f;
      const box = (x, y, w, h, col) => R(X(x), Y(y), aw * w, ah * h, col);
      const word = (x, y, t, size, col) => txt(X(x), Y(y), t, ah * size, col);
      box(0, 0, 1, 1, '#15171b');
      box(0.004, 0.008, 0.11, 0.05, '#a8dcee');
      word(0.059, 0.035, 'Matrix 7', 0.032, '#0c1a22');
      box(0.122, 0.008, 0.086, 0.05, '#e7eaee');
      word(0.165, 0.035, 'PRESET', 0.03, '#15171b');
      box(0.215, 0.008, 0.036, 0.055, '#23c3e8');
      [0.256, 0.292, 0.328].forEach((x) => box(x, 0.012, 0.032, 0.046, '#2b2f36'));
      ['MIXER1', 'MIXER2', 'CHANNEL', 'SHOW', 'PATCH', 'SETUP'].forEach((t, i) => {
        box(0.368 + i * 0.064, 0.008, 0.06, 0.052, i ? '#2e323a' : '#23c3e8');
        word(0.398 + i * 0.064, 0.035, t, 0.026, i ? '#cfd3da' : '#06181f');
      });
      box(0.76, 0.008, 0.16, 0.05, '#101216');
      word(0.962, 0.034, 'LV1', 0.052, '#ffffff');
      const cols = ['#d4238d', '#d4238d', '#d4238d', '#74e32d', '#74e32d', '#74e32d', '#74e32d', '#1fb4c4', '#1fb4c4', '#1fb4c4', '#1fb4c4', '#ff8a1e', '#ff8a1e', '#e8bf77', '#1fb4c4', '#1fb4c4'];
      const x0 = 0.036, cw = 0.0508;
      for (let i = 0; i < 7; i++) box(0.004, 0.075 + i * 0.052, 0.027, 0.045, '#2a2e35');
      for (let i = 0; i < 16; i++) box(0.004, 0.45 + i * 0.033, 0.027, 0.027, '#24272d');
      for (let i = 0; i < 16; i++) {
        const x = x0 + i * cw, cx = x + cw / 2;
        box(x + 0.001, 0.072, cw - 0.002, 0.052, cols[i]);
        word(cx, 0.099, channel(i).name, 0.022, '#0b0b0d');
        box(x + 0.001, 0.13, cw - 0.002, 0.3, '#1d2026');
        if (i % 7 === 3 || i === 14) box(x + 0.006, 0.137, cw - 0.012, 0.026, '#e5383d');
        word(cx, 0.183, 'PREAMP', 0.018, '#9aa1ad');
        arc(X(cx), Y(0.232), ah * 0.028, '#23c3e8', 0.2 + r() * 0.7);
        word(cx, 0.292, 'TRIM', 0.018, '#9aa1ad');
        arc(X(cx), Y(0.345), ah * 0.028, '#23c3e8', 0.45 + r() * 0.2);
        word(cx, 0.405, '0.0', 0.022, '#d7dbe2');
        box(x + 0.001, 0.437, cw - 0.002, 0.038, cols[i]);
        word(cx, 0.457, 'Ch ' + (i + 49), 0.019, '#0b0b0d');
        arc(X(cx), Y(0.515), ah * 0.022, '#9aa1ad', 0.5);
        const muted = i === 9 || i === 11;
        box(x + 0.006, 0.546, cw - 0.012, 0.032, muted ? '#e5383d' : '#2e323a');
        word(cx, 0.563, 'MUTE', 0.018, muted ? '#ffffff' : '#c9ced6');
        word(cx, 0.6, (r() * -14).toFixed(1), 0.022, '#34cdf2');
        box(x + cw * 0.34, 0.622, 0.0016, 0.285, '#050608');
        const lv = 0.2 + r() * 0.62;
        box(x + cw * 0.64, 0.625 + 0.28 * (1 - lv), cw * 0.13, 0.28 * lv, '#35dd4e');
        const cap = 0.64 + r() * 0.2;
        box(x + cw * 0.2, cap, cw * 0.3, 0.044, '#c6cbd3');
        box(x + cw * 0.2, cap + 0.021, cw * 0.3, 0.0035, '#22262d');
        box(x + 0.002, 0.916, cw - 0.004, 0.072, cols[i]);
        word(cx, 0.938, String(i + 49), 0.02, '#0b0b0d');
        box(x + 0.012, 0.956, cw - 0.024, 0.024, '#101216');
      }
      // the master strip on its pale ground
      box(0.852, 0.13, 0.062, 0.858, '#2a2e35');
      box(0.854, 0.437, 0.058, 0.551, '#7e838d');
      word(0.883, 0.47, 'MASTER', 0.022, '#101114');
      box(0.862, 0.546, 0.042, 0.032, '#22252b');
      word(0.883, 0.563, 'MUTE', 0.018, '#c9ced6');
      box(0.872, 0.62, 0.002, 0.33, '#101216');
      box(0.892, 0.69, 0.011, 0.26, '#35dd4e');
      box(0.86, 0.78, 0.024, 0.045, '#e3e6eb');
      // modes and mute groups, then the layer keys with their little meters
      ['INPUT', 'RACK', 'DYN/EQ', 'EFX 1-8', 'MON 1-8', 'MON 9-16', 'ROUTE'].forEach((t, i) => {
        box(0.918, 0.102 + i * 0.045, 0.046, 0.037, i ? '#2a2e35' : '#23c3e8');
        word(0.941, 0.122 + i * 0.045, t, 0.016, i ? '#cfd3da' : '#06181f');
      });
      word(0.941, 0.085, 'MODES', 0.017, '#9aa1ad');
      for (let i = 0; i < 8; i++) box(0.968 + (i % 2) * 0.016, 0.102 + Math.floor(i / 2) * 0.052, 0.014, 0.038, i === 0 || i === 5 ? '#e5383d' : '#2a2e35');
      ['CUSTOM', 'SPILL', 'CH 1-16', 'CH 17-32', 'CH 33-48', 'CH 49-64', 'GRP/FX', 'MONITOR', 'MASTERS', 'LINK/DCA', 'ALL'].forEach((t, i) => {
        const y = 0.43 + i * 0.0515;
        box(0.922, y, 0.074, 0.046, i === 5 ? '#23c3e8' : '#262a31');
        word(0.959, y + 0.014, t, 0.017, i === 5 ? '#06181f' : '#cfd3da');
        if (i > 1 && i < 10) for (let k = 0; k < 9; k++) box(0.932 + k * 0.006, y + 0.04 - (0.004 + r() * 0.014), 0.004, 0.004 + r() * 0.01, '#35dd4e');
      });
      return;
    }
    if (s.page === 'wing') {
      // Wing home: name bar in the channel colour, processing list and EQ
      R(0, 0, W, H, '#17181c');
      R(W * 0.02, H * 0.02, W * 0.58, H * 0.085, '#f316e8');
      txt(W * 0.05, H * 0.063, '1', H * 0.065, '#ffffff', 'left');
      txt(W * 0.2, H * 0.063, 'KICK IN', H * 0.065, '#ffffff', 'left');
      for (let i = 0; i < 3; i++) R(W * (0.62 + i * 0.06), H * 0.025, W * 0.05, H * 0.075, '#3a3d44');
      txt(W * 0.91, H * 0.063, '12:13', H * 0.06, '#eef0f4');
      ['HOME', 'OVERVIEW', 'ICON', 'NAME', 'TAGS'].forEach((t, i) => {
        R(W * (0.02 + i * 0.19), H * 0.12, W * 0.18, H * 0.065, i === 1 ? '#ffd23a' : '#33363d');
        txt(W * (0.11 + i * 0.19), H * 0.153, t, H * 0.04, i === 1 ? '#101114' : '#d9dde4');
      });
      ['#4a4d55', '#ffd23a', '#ff9b1f', '#4a4d55', '#ffd23a', '#e62ee0', '#e62ee0'].forEach((col, i) => R(W * 0.02, H * (0.2 + i * 0.11), W * 0.08, H * 0.095, col));
      ['#ff9b1f', '#3fd0ff', '#ff9b1f', '#e62ee0', '#e62ee0'].forEach((col, i) => R(W * 0.11, H * (0.2 + i * 0.12), W * 0.055, H * 0.09, col));
      R(W * 0.18, H * 0.2, W * 0.46, H * 0.36, '#2b2e35');
      txt(W * 0.41, H * 0.235, 'INPUT', H * 0.045, '#d9dde4');
      for (let i = 0; i < 2; i++) {
        arc(W * (0.36 + i * 0.15), H * 0.32, H * 0.045, '#d9dde4', 0.4 + r() * 0.3);
        txt(W * (0.45 + i * 0.15), H * 0.32, '0.0', H * 0.04, '#ffffff');
      }
      R(W * 0.21, H * 0.3, W * 0.1, H * 0.2, '#3d5a7a');
      R(W * 0.34, H * 0.4, W * 0.12, H * 0.055, '#0e0f12');
      R(W * 0.49, H * 0.4, W * 0.12, H * 0.055, '#f5f6f8');
      R(W * 0.65, H * 0.2, W * 0.14, H * 0.36, '#2b2e35');
      ['#3fd0ff', '#4a4d55', '#4a4d55'].forEach((col, i) => R(W * 0.67, H * (0.27 + i * 0.09), W * 0.1, H * 0.065, col));
      R(W * 0.8, H * 0.2, W * 0.18, H * 0.68, '#2b2e35');
      meter(W * 0.83, H * 0.3, W * 0.03, H * 0.52, 0.45 + r() * 0.3);
      R(W * 0.91, H * 0.27, W * 0.012, H * 0.55, '#0a0b0d');
      R(W * 0.91, H * 0.45, W * 0.012, H * 0.37, '#3fd0ff');
      R(W * 0.885, H * 0.43, W * 0.062, H * 0.035, '#eef0f4');
      const gx = W * 0.18, gy = H * 0.58, gw = W * 0.46, gh = H * 0.3;
      R(gx, gy, gw, gh, '#1d2a35');
      for (let i = 0; i < 46; i++) {
        const v = 0.15 + r() * 0.35 + 0.3 * Math.exp(-(((i - 12) / 6) ** 2));
        R(gx + (gw * i) / 46, gy + gh * (1 - v), gw / 60, gh * v, '#3f9bd8');
      }
      curve(c, gx, gy, gw, gh, r, '#ffd23a', true);
      R(W * 0.65, H * 0.58, W * 0.14, H * 0.3, '#2b2e35');
      arc(W * 0.72, H * 0.72, H * 0.075, '#e6ff3a', 0.55);
      for (let i = 0; i < 4; i++) {
        txt(W * (0.22 + i * 0.2), H * 0.915, ['GAIN', 'TRIM', 'LC FREQ', 'PAN'][i], H * 0.04, '#cfd4dd');
        R(W * (0.17 + i * 0.2), H * 0.955, W * 0.13, H * 0.014, i === 1 ? '#e6ff3a' : '#6a7080');
      }
      return;
    }
    R(0, 0, W, H, u.bg);
    const th = Math.min(H * 0.085, 16);
    R(0, 0, W, th, u.head);
    const tabs = Math.max(3, Math.min(8, Math.round(W / 55)));
    for (let i = 0; i < tabs; i++) R(W * 0.012 + i * ((W * 0.72) / tabs), th * 0.17, (W * 0.72) / tabs - W * 0.008, th * 0.66, i === 1 ? u.accent : u.panel);
    R(W * 0.76, th * 0.17, W * 0.22, th * 0.66, u.panel);
    txt(W * 0.87, th * 0.52, 'Scene 1', th * 0.5, u.text);
    const y0 = th + 2, hh = H - y0 - 2;

    if (s.page === 'eq') {
      // large EQ plot, a row of values under it, meters at the side
      const gx = W * 0.02, gw = W * 0.8, gh = hh * 0.56;
      R(gx, y0 + 2, gw, gh, u.panel);
      c.fillStyle = 'rgba(255,255,255,0.09)';
      for (let i = 1; i < 10; i++) c.fillRect(gx + (gw * i) / 10, y0 + 2, 0.6, gh);
      for (let i = 1; i < 6; i++) c.fillRect(gx, y0 + 2 + (gh * i) / 6, gw, 0.6);
      const dots = curve(c, gx, y0 + 2, gw, gh, r, u.eq, true);
      dots.forEach(([px, py], i) => {
        c.fillStyle = [TINT.v, TINT.t, TINT.g, TINT.k][i];
        c.beginPath();
        c.arc(px, py, gh * 0.045, 0, 2 * PI);
        c.fill();
      });
      const by = y0 + gh + 8, bh = H - by - 3;
      for (let i = 0; i < 8; i++) {
        const x = gx + (gw / 8) * i;
        R(x + 1, by, gw / 8 - 2, bh, u.panel);
        arc(x + gw / 16, by + bh * 0.42, Math.min(bh * 0.28, gw / 26), i < 4 ? u.accent : u.eq, 0.2 + r() * 0.7);
        R(x + gw / 32, by + bh * 0.8, gw / 16, bh * 0.09, 'rgba(230,235,245,0.5)');
      }
      for (let i = 0; i < 4; i++) meter(W * 0.845 + i * W * 0.036, y0 + 4, W * 0.025, hh - 6, 0.3 + r() * 0.55);
    } else if (s.page === 'meters') {
      // input meters across the top, the scene list underneath
      const n = s.n || Math.max(8, Math.round(W / 16)), mh = hh * 0.5;
      for (let i = 0; i < n; i++) {
        const x = (W / n) * i;
        meter(x + (W / n) * 0.32, y0 + 3, (W / n) * 0.34, mh - 14, 0.2 + r() * 0.6);
        const ch = channel(i + (s.seed || 0));
        R(x + 0.8, y0 + mh - 9, W / n - 1.6, 7, ch.col);
        txt(x + W / n / 2, y0 + mh - 5.5, String(ch.num), 5, '#0b0b0d');
      }
      const ly = y0 + mh + 4, rows = 6, rh = (H - ly - 3) / rows;
      const names = ['Walk in', 'Opener', 'Verse 1', 'Chorus', 'Acoustic set', 'Encore', 'Walk out', 'Soundcheck'];
      for (let i = 0; i < rows; i++) {
        R(W * 0.02, ly + i * rh, W * 0.64, rh - 1.4, i === 2 ? u.accent : u.panel);
        txt(W * 0.05, ly + i * rh + rh / 2 - 0.4, `${i + 1}.0  ${names[(i + (s.seed || 0)) % names.length]}`, rh * 0.62, i === 2 ? '#0b0b0d' : u.text, 'left');
      }
      for (let i = 0; i < 4; i++) {
        R(W * 0.69 + i * W * 0.077, ly, W * 0.068, rows * rh - 1.4, u.panel);
        meter(W * 0.69 + i * W * 0.077 + W * 0.022, ly + 3, W * 0.024, rows * rh - 8, 0.35 + r() * 0.5);
      }
    } else if (s.page === 'vist') {
      // strips of parameters; the knobs on the glass are real 3D parts
      const n = s.n || 8, cw = W / n;
      for (let i = 0; i < n; i++) {
        const x = cw * i, ch = channel(i + (s.seed || 0));
        R(x + 0.8, y0, cw - 1.6, hh, u.panel);
        R(x + 0.8, y0, cw - 1.6, hh * 0.085, ch.col);
        txt(x + cw / 2, y0 + hh * 0.045, ch.name, Math.min(hh * 0.055, cw * 0.24), '#0b0b0d');
        meter(x + cw * 0.12, y0 + hh * 0.13, cw * 0.1, hh * 0.3, 0.25 + r() * 0.6);
        curve(c, x + cw * 0.28, y0 + hh * 0.13, cw * 0.64, hh * 0.14, r, u.eq, false);
        R(x + cw * 0.3, y0 + hh * 0.31, cw * 0.6, hh * 0.04, u.head);
        R(x + cw * 0.3, y0 + hh * 0.37, cw * 0.6 * r(), hh * 0.04, u.accent);
        arc(x + cw / 2, y0 + hh * 0.52, Math.min(cw * 0.22, hh * 0.07), u.accent, 0.2 + r() * 0.7);
        txt(x + cw / 2, y0 + hh * 0.63, '+' + Math.round(r() * 12) + ' dB', Math.min(hh * 0.045, cw * 0.18), u.text);
        R(x + cw * 0.12, y0 + hh * 0.69, cw * 0.76, hh * 0.05, r() > 0.6 ? TINT.t : u.head);
      }
    } else if (s.page === 'vi' || s.page === 'vimain') {
      // Vistonics: graphs above, and under them the label tiles of the two knob rows
      const n = s.n || 8, cw = W / n;
      const tile = ['#2f8a4c', '#a8342c', '#2d62bd', '#a86428'][Math.floor((s.seed || 0) / 8) % 4];
      for (let i = 0; i < n; i++) {
        const x = cw * i, ch = channel(i + (s.seed || 0));
        R(x + 0.8, y0, cw - 1.6, H * 0.56 - y0, u.panel);
        if (s.page === 'vi') {
          R(x + 0.8, y0, cw - 1.6, H * 0.055, ch.col);
          txt(x + cw / 2, y0 + H * 0.028, ch.name, Math.min(H * 0.042, cw * 0.23), '#0b0b0d');
          R(x + cw * 0.08, y0 + H * 0.072, cw * 0.84, H * 0.15, '#060b18');
          curve(c, x + cw * 0.08, y0 + H * 0.072, cw * 0.84, H * 0.15, r, u.eq, false);
          R(x + cw * 0.08, y0 + H * 0.238, cw * 0.56, H * 0.13, '#060b18');
          c.strokeStyle = u.accent;
          c.lineWidth = Math.max(0.6, H * 0.006);
          c.beginPath();
          c.moveTo(x + cw * 0.08, y0 + H * 0.368);
          c.lineTo(x + cw * 0.4, y0 + H * (0.268 + r() * 0.03));
          c.lineTo(x + cw * 0.64, y0 + H * (0.245 + r() * 0.02));
          c.stroke();
          meter(x + cw * 0.72, y0 + H * 0.238, cw * 0.16, H * 0.13, 0.2 + r() * 0.7);
          R(x + cw * 0.08, y0 + H * 0.39, cw * 0.84, H * 0.035, u.head);
          R(x + cw * 0.08, y0 + H * 0.39, cw * 0.84 * r(), H * 0.035, u.accent);
        } else {
          // the overview screen: three meters a channel over a list
          for (let k = 0; k < 3; k++) meter(x + cw * (0.1 + k * 0.29), y0 + H * 0.04, cw * 0.19, H * 0.22, 0.15 + r() * 0.75);
          R(x + cw * 0.08, y0 + H * 0.285, cw * 0.84, H * 0.035, ch.col);
          if (i < 3) for (let k = 0; k < 4; k++) R(W * (0.04 + i * 0.32), y0 + H * (0.35 + k * 0.045), W * 0.28, H * 0.034, k === 1 && i === 0 ? u.accent : u.head);
        }
      }
      for (let i = 0; i < n; i++) {
        const x = cw * i;
        R(x + 1, H * 0.578, cw - 2, H * 0.088, tile);
        txt(x + cw / 2, H * 0.622, (s.page === 'vi' ? 'Aux ' : 'VCA ') + (i + 1), Math.min(H * 0.05, cw * 0.25), '#f4f6fa');
        R(x + 1, H * 0.793, cw - 2, H * 0.08, shade(tile, -0.3));
        txt(x + cw / 2, H * 0.834, Math.round(r() * 18 - 12) + ' dB', Math.min(H * 0.045, cw * 0.22), '#e6e9ef');
      }
      R(0, H * 0.978, W, H * 0.022, '#c9cdd4');
    } else if (s.page === 'mix') {
      // faders on screen
      const n = s.n || Math.max(8, Math.round(W / 28)), cw = W / n;
      for (let i = 0; i < n; i++) {
        const x = cw * i, ch = channel(i + (s.seed || 0));
        R(x + 0.8, y0, cw - 1.6, hh, i % 2 ? u.panel : shade(u.panel, 0.04));
        R(x + 0.8, y0, cw - 1.6, hh * 0.075, ch.col);
        txt(x + cw / 2, y0 + hh * 0.04, ch.name, Math.min(hh * 0.05, cw * 0.26), '#0b0b0d');
        for (let k = 0; k < 3; k++) R(x + cw * 0.14, y0 + hh * (0.11 + k * 0.06), cw * 0.72, hh * 0.04, k === 0 && r() > 0.5 ? u.accent : u.head);
        arc(x + cw / 2, y0 + hh * 0.33, Math.min(cw * 0.22, hh * 0.05), u.accent, 0.3 + r() * 0.4);
        const fy = y0 + hh * 0.42, fh = hh * 0.52;
        R(x + cw * 0.36, fy, 1.2, fh, '#000');
        meter(x + cw * 0.66, fy, cw * 0.13, fh, 0.25 + r() * 0.6);
        const cap = fy + fh * (0.1 + r() * 0.55);
        R(x + cw * 0.2, cap, cw * 0.34, hh * 0.05, '#c9ced6');
        R(x + cw * 0.2, cap + hh * 0.022, cw * 0.34, 0.9, '#20242c');
      }
    } else {
      // channel overview: one column per channel
      const n = s.n || Math.max(6, Math.round(W / 30)), cw = W / n;
      for (let i = 0; i < n; i++) {
        const x = cw * i, ch = channel(i + (s.seed || 0));
        R(x + 0.8, y0, cw - 1.6, hh * 0.68, u.panel);
        R(x + 0.8, y0, cw - 1.6, hh * 0.085, ch.col);
        txt(x + cw / 2, y0 + hh * 0.045, ch.name, Math.min(hh * 0.055, cw * 0.25), '#0b0b0d');
        arc(x + cw * 0.5, y0 + hh * 0.16, Math.min(cw * 0.2, hh * 0.045), u.accent, 0.2 + r() * 0.7);
        R(x + cw * 0.1, y0 + hh * 0.23, cw * 0.8, hh * 0.13, '#070a10');
        curve(c, x + cw * 0.1, y0 + hh * 0.23, cw * 0.8, hh * 0.13, r, u.eq, false);
        R(x + cw * 0.1, y0 + hh * 0.39, cw * 0.8, hh * 0.035, u.head);
        R(x + cw * 0.1, y0 + hh * 0.39, cw * 0.8 * r(), hh * 0.035, TINT.t);
        R(x + cw * 0.1, y0 + hh * 0.45, cw * 0.8, hh * 0.035, u.head);
        R(x + cw * 0.1, y0 + hh * 0.45, cw * 0.8 * r(), hh * 0.035, u.accent);
        for (let k = 0; k < 2; k++) R(x + cw * 0.14, y0 + hh * (0.52 + k * 0.07), cw * 0.72, hh * 0.048, r() > 0.55 ? shade(u.accent, -0.25) : u.head);
        // fader line and meter along the foot
        const fy = y0 + hh * 0.71, fh = hh * 0.27;
        R(x + 0.8, fy - 2, cw - 1.6, fh + 4, shade(u.panel, -0.15));
        R(x + cw * 0.34, fy, 1.1, fh, '#000');
        meter(x + cw * 0.62, fy, cw * 0.16, fh, 0.2 + r() * 0.65);
        const cap = fy + fh * (0.12 + r() * 0.55);
        R(x + cw * 0.18, cap, cw * 0.34, fh * 0.12, '#cdd2da');
      }
    }
  }

  const screenCache = new Map();
  function screenMat(s, lod) {
    const k = [s.style, s.page, Math.round(s.w), Math.round(s.h), s.n || 0, s.seed || 0, lod].join('|');
    let m = screenCache.get(k);
    if (m) return m;
    const ppm = lod === 'thumb' ? Math.min(0.6, 200 / s.w) : Math.min(s.ppm || 2.4, 900 / s.w);
    const cv = document.createElement('canvas');
    cv.width = Math.max(8, Math.round(s.w * ppm));
    cv.height = Math.max(8, Math.round(s.h * ppm));
    const c = cv.getContext('2d');
    c.scale(cv.width / s.w, cv.height / s.h);
    screenUI(c, s.w, s.h, s);
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    t.userData = { shared: true };
    m = new T.MeshBasicMaterial({ map: t, color: 0xdedede, toneMapped: false });
    m.userData.shared = true;
    S.shared.add(m);
    screenCache.set(k, m);
    return m;
  }

  /* --------------------------------------------------------- 3D parts */

  const GEO = {};
  const geo = (k, make) => GEO[k] || (GEO[k] = make());
  // knobs: unit radius and height, axis along +z
  const knobBody = () => geo('kb', () => new T.CylinderGeometry(0.84, 1, 1, 18).rotateX(PI / 2).translate(0, 0, 0.5));
  const knobTop = () => geo('kt', () => new T.CircleGeometry(0.66, 18).translate(0, 0, 1.015));
  const pointer = () => geo('kp', () => new T.BoxGeometry(0.17, 0.66, 0.1).translate(0, 0.46, 1.04));
  // fader cap: unit width, length and height, with a finger dip
  const capGeo = () =>
    geo('cap', () => {
      const s = new T.Shape();
      [[-0.5, 0], [-0.5, 0.72], [-0.36, 1], [-0.16, 0.84], [0.16, 0.84], [0.36, 1], [0.5, 0.72], [0.5, 0]].forEach(([y, z], i) => (i ? s.lineTo(y, z) : s.moveTo(y, z)));
      const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
      g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
      g.translate(-0.5, 0, 0);
      return g;
    });
  const unitBox = () => geo('box', () => new T.BoxGeometry(1, 1, 1));

  const partMat = (k, o) => {
    let m = GEO['m' + k];
    if (!m) {
      m = GEO['m' + k] = new T.MeshStandardMaterial(o);
      m.userData.shared = true;
      S.shared.add(m);
    }
    return m;
  };
  const knobMat = () => partMat('knob', { color: 0xffffff, roughness: 0.42, metalness: 0.35 });
  const capMat = () => partMat('cap', { color: 0xffffff, roughness: 0.32, metalness: 0.45 });
  const inkMat = () => partMat('ink', { color: 0xffffff, roughness: 0.5, metalness: 0, emissive: 0x555555 });

  function instances(parent, geometry, material, list, place) {
    if (!list.length) return;
    const m = new T.InstancedMesh(geometry, material, list.length);
    const mtx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(), col = new T.Color();
    list.forEach((it, i) => {
      q.identity();
      place(it, p, q, s, col, e);
      mtx.compose(p, q, s);
      m.setMatrixAt(i, mtx);
      m.setColorAt(i, col);
    });
    parent.add(m);
    return m;
  }

  function features(g, d, lod) {
    const X = (x) => x - d.w / 2, Y = (y) => d.l / 2 - y, Z = 1;
    instances(g, knobBody(), knobMat(), d.knobs, (k, p, q, s, col) => {
      p.set(X(k.x), Y(k.y), Z + k.z);
      s.set(k.r, k.r, k.h);
      col.set(k.body);
    });
    instances(g, knobTop(), capMat(), d.knobs, (k, p, q, s, col) => {
      p.set(X(k.x), Y(k.y), Z + k.z);
      s.set(k.r, k.r, k.h);
      col.set(k.top);
    });
    instances(g, pointer(), inkMat(), d.knobs, (k, p, q, s, col, e) => {
      p.set(X(k.x), Y(k.y), Z + k.z);
      q.setFromEuler(e.set(0, 0, k.ang));
      s.set(k.r, k.r, k.h);
      col.set(k.ptr);
    });
    instances(g, capGeo(), capMat(), d.caps, (c, p, q, s, col, e) => {
      p.set(X(c.x), Y(c.y), Z);
      if (c.rot) q.setFromEuler(e.set(0, 0, PI / 2));
      s.set(c.w, c.l, c.h);
      col.set(c.col);
    });
    instances(g, unitBox(), inkMat(), d.caps, (c, p, q, s, col, e) => {
      p.set(X(c.x), Y(c.y), Z + c.h * 0.86);
      if (c.rot) q.setFromEuler(e.set(0, 0, PI / 2));
      s.set(c.w * 1.04, Math.max(1.6, c.l * 0.085), c.h * 0.08);
      col.set(c.line);
    });
    d.slabs.forEach((b) => add(g, new T.BoxGeometry(b.w, b.h, b.t), std(b.col, 0.42, 0.4, { key: 'slab' + b.col }), X(b.x + b.w / 2), Y(b.y + b.h / 2), Z + b.t / 2));
    d.screens.forEach((s) => {
      const x = X(s.x + s.w / 2), y = Y(s.y + s.h / 2);
      if (s.raise > 0) add(g, new T.BoxGeometry(s.w + 2 * s.b, s.h + 2 * s.b, s.raise), std(s.frame, 0.3, 0.35, { key: 'bezel' + s.frame }), x, y, Z + s.raise / 2 - 0.4);
      add(g, new T.PlaneGeometry(s.w, s.h), screenMat(s, lod), x, y, Z + s.raise + 0.2);
    });
  }

  const deckCache = new Map();
  function painted(key, wmm, lmm, lod, layout, fine) {
    const k = [key, lod, Math.round(wmm), Math.round(lmm)].join('|');
    let d = deckCache.get(k);
    if (d) return d;
    // small gear asks for more dots per mm than a desk needs
    const ppm = lod === 'thumb' ? Math.min(0.5 * (fine ? 2 : 1), 560 / wmm) : Math.min(fine || 1.6, 2048 / wmm);
    const P = painter(wmm, lmm, ppm, hash(key));
    layout(P);
    const tex = new T.CanvasTexture(P.canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.userData = { shared: true };
    const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.1, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.14 });
    mat.userData.shared = true;
    S.shared.add(mat);
    d = { mat, w: wmm, l: lmm, knobs: P.knobs, caps: P.caps, screens: P.screens, slabs: P.slabs, extra: P.extra };
    deckCache.set(k, d);
    return d;
  }

  /*
   * Lay a deck on the slope from (z1, y1) at its front edge to (z2, y2) at the
   * back. width is its size in the parent's units; wmm x lmm the size it is
   * drawn at; unit converts mm of relief into the parent's units.
   */
  function deck(parent, o) {
    const len = Math.hypot(o.z1 - o.z2, o.y2 - o.y1);
    const ang = Math.atan2(o.y2 - o.y1, o.z1 - o.z2);
    const g = new T.Group();
    g.position.set(o.x || 0, (o.y1 + o.y2) / 2, (o.z1 + o.z2) / 2);
    g.rotation.x = -(PI / 2 - ang);
    g.scale.set(o.width / o.wmm, len / o.lmm, o.unit || 1);
    parent.add(g);
    const d = painted(o.key, o.wmm, o.lmm, o.lod || 'full', o.layout, o.ppm);
    add(g, new T.PlaneGeometry(o.wmm, o.lmm), d.mat, 0, 0, o.lift != null ? o.lift : 1.1);
    features(g, d, o.lod || 'full');
    if (o.parts) o.parts(g, d);
    return g;
  }

  /* ------------------------------------------------------------- bodies */

  // the back panel: connectors, sockets and vents, so the desk is not a black
  // slab from behind. W and h are the back face in mm, z its position.
  const rearCache = new Map();
  function rearPanel(shell, W, z, h) {
    const w = W * 0.9, ph = h * 0.78;
    if (ph < 30 || w < 100) return;
    const k = Math.round(w) + 'x' + Math.round(ph);
    let m = rearCache.get(k);
    if (!m) {
      const cv = document.createElement('canvas');
      cv.width = 768;
      cv.height = Math.max(32, Math.min(512, Math.round((768 * ph) / w)));
      const c = cv.getContext('2d');
      c.scale(cv.width / w, cv.height / ph);
      const rect = (x, y, rw, rh, col) => {
        c.fillStyle = col;
        c.fillRect(x, y, rw, rh);
      };
      const dot = (x, y, r, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, 2 * PI);
        c.fill();
      };
      rect(0, 0, w, ph, '#2a2d33');
      rect(0, 0, w, 2.5, '#4a4f58');
      // vent slots along the top
      for (let y = ph * 0.1; y < ph * 0.3; y += 8) rect(w * 0.06, y, w * 0.88, 3, '#0e0f12');
      // socket panel along the bottom
      const sy = Math.max(ph * 0.4, ph - 96), sh = ph - sy - 8;
      rect(w * 0.04, sy, w * 0.92, sh, '#383c44');
      const rows = Math.max(1, Math.floor(sh / 34));
      for (let j = 0; j < rows; j++) {
        const y = sy + (sh / rows) * (j + 0.5);
        for (let x = w * 0.04 + 20; x < w * 0.6; x += 27) {
          dot(x, y, 10, '#c9cdd4');
          dot(x, y, 6.5, '#101114');
          dot(x - 2.4, y - 1.4, 1.2, '#b9bdc4');
          dot(x + 2.4, y - 1.4, 1.2, '#b9bdc4');
          dot(x, y + 2.6, 1.2, '#b9bdc4');
        }
      }
      for (let x = w * 0.63; x < w * 0.8; x += 24) rect(x, sy + sh * 0.3, 18, 13, '#0e0f12');
      rect(w * 0.83, sy + sh * 0.2, 34, 30, '#0e0f12');
      rect(w * 0.83 + 4, sy + sh * 0.2 + 4, 26, 22, '#2b2d33');
      dot(w * 0.92, sy + sh * 0.45, 9, '#b4352c');
      const t = new T.CanvasTexture(cv);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      t.userData = { shared: true };
      m = new T.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.35, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.1 });
      m.userData.shared = true;
      S.shared.add(m);
      rearCache.set(k, m);
    }
    const p = add(shell, new T.PlaneGeometry(w, ph), m, 0, h * 0.06 + ph / 2, z - 0.8);
    p.rotation.y = PI;
  }

  // a screen on its own stand or tilting up out of the desk
  function pod(shell, D, p, lod) {
    const g = new T.Group();
    const z = D / 2 - p.d;
    g.position.set(p.x || 0, p.h, z);
    g.rotation.x = -((90 - p.tilt) * PI) / 180;
    shell.add(g);
    const b = p.bezel != null ? p.bezel : 14;
    const body = std(p.col || '#101114', 0.4, 0.35, { key: 'pod' + (p.col || '#101114') });
    add(g, new T.BoxGeometry(p.w, p.ht, p.t || 28), body, 0, p.ht / 2, -(p.t || 28) / 2);
    add(g, new T.PlaneGeometry(p.w - 2 * b, p.ht - 2 * b), screenMat({ ...p.screen, w: p.w - 2 * b, h: p.ht - 2 * b }, lod), 0, p.ht / 2, 0.6);
    if (p.post != null) {
      // stalk from the desk surface up to the back of the screen
      const top = p.h + p.ht * 0.35, bottom = p.post;
      if (top > bottom) {
        const back = z - (p.t || 28) - 14 - Math.cos((p.tilt * PI) / 180) * p.ht * 0.35;
        add(shell, new T.BoxGeometry(46, top - bottom, 30), body, p.x || 0, (top + bottom) / 2, back);
        add(shell, new T.BoxGeometry(150, 14, 110), body, p.x || 0, bottom + 7, back);
      }
    }
  }

  // A raised part standing on the desk over some of its width (a screen tower,
  // a meter bridge). h.x0..h.x1 are mm from the desk's left edge, h.top is its
  // own [depth, height] profile, and h.plan draws it as seen from above.
  function hump(shell, sp, h, key, lod) {
    const D = sp.D;
    const Z = (d) => D / 2 - d;
    const w = h.x1 - h.x0, cx = (h.x0 + h.x1) / 2 - sp.W / 2;
    const top = h.top;
    const col = h.col || sp.skin.body;
    // h.close: the rest of the outline when the part does not reach the desk
    // (a screen standing open), else it drops straight to the floor
    const prof = (h.close ? [...top, ...h.close] : [[top[0][0], 0], ...top, [top[top.length - 1][0], 0]]).map(([d, y]) => [Z(d), y]);
    const body = profileX(shell, prof, w, std(col, h.rough != null ? h.rough : 0.45, h.metal != null ? h.metal : 0.3, { key: 'hump' + col + (h.metal != null ? h.metal : '') }), 0);
    body.position.x = cx;
    for (let i = 0; i < top.length - 1; i++) {
      const [d0, y0] = top[i], [d1, y1] = top[i + 1];
      if (d1 - d0 < 6) continue; // too steep a face to carry controls
      const len = Math.hypot(d1 - d0, y1 - y0), s = len / (d1 - d0);
      const edge = h.edge != null ? h.edge : 3;
      deck(shell, {
        width: w - 2 * edge, x: cx, z1: Z(d0), y1: y0, z2: Z(d1), y2: y1, wmm: w - 2 * edge, lmm: len, key: key + '#' + i, lod,
        layout: (P) => {
          P.surface((h.cols && h.cols[i]) || h.surface || sp.skin.surface);
          if (h.face) h.face(P, sp, i); // drawn in the face's own millimetres
          else if (h.plan) P.plan(-h.x0 - edge, (d1 - D) * s, 1, s, (Q) => h.plan(Q, sp, i));
        },
      });
    }
  }

  // A block drawn from its outline seen from above ([u, d] in mm, or
  // [u, d, cu, cd] for a curve through the control point cu, cd), standing
  // between heights y0 and y1 with softened edges: curved armrests and the like
  function block(shell, sp, b) {
    const sh = new T.Shape(), X = (u) => u - sp.W / 2, Y = (d) => -(sp.D / 2 - d);
    b.pts.forEach(([u, d, cu, cd], i) => {
      if (!i) sh.moveTo(X(u), Y(d));
      else if (cu != null) sh.quadraticCurveTo(X(cu), Y(cd), X(u), Y(d));
      else sh.lineTo(X(u), Y(d));
    });
    sh.closePath();
    const r = Math.min(b.bevel != null ? b.bevel : 12, (b.y1 - b.y0) * 0.45);
    const g = new T.ExtrudeGeometry(sh, { depth: b.y1 - b.y0 - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 3, curveSegments: 16 });
    g.translate(0, 0, b.y0 + r);
    g.rotateX(-PI / 2);
    add(shell, g, std(b.col || '#111215', b.rough != null ? b.rough : 0.5, b.metal != null ? b.metal : 0.25, { key: 'block' + (b.col || '') + (b.rough || '') + (b.metal || '') }), 0, 0, 0);
  }

  function assemble(shell, sp, key, lod) {
    const D = sp.D;
    const Z = (d) => D / 2 - d;
    const path = sp.deck;
    const k = sp.skin;
    const cheek = sp.cheek || { t: 24 };
    const t = cheek.t;
    const inner = sp.W - 2 * t;
    const [dEnd, hEnd] = path[path.length - 1];
    const front = sp.front || [[path[0][0] + 20, 0], [path[0][0], 12]];
    const rear = sp.rear || (dEnd < D - 3 ? [[D, hEnd - Math.min(24, hEnd * 0.12)], [D, 0]] : [[D, 0]]);
    const pts = (list) => list.map(([d, h]) => [Z(d), h]);
    const bodyMat = std(k.body, 0.52, 0.28, { key: 'cBody' + k.body });
    profileX(shell, pts([...front, ...path, ...rear]), inner + 0.6, bodyMat, 0);

    // padded armrest, rounded on the front
    if (sp.rest) {
      const r = sp.rest, round = Math.min(r.h * 0.6, r.d * 0.5);
      const prof = [[r.d, 0], [14, 0], [2, r.h * 0.22]];
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * (PI / 2);
        prof.push([round - Math.cos(a) * round, r.h - round + Math.sin(a) * round]);
      }
      prof.push([r.d, path[0][1]]);
      profileX(shell, pts(prof), r.full ? sp.W - 2 : inner + 0.4, std(r.col || '#141416', r.gloss ? 0.45 : 0.82, 0.05, { key: 'rest' + (r.col || '') + (r.gloss ? 'g' : '') }), 0);
    }

    // end cheeks, proud of the surface
    const lift = cheek.lift != null ? cheek.lift : 10;
    const top = path.map(([d, h]) => [d, h + lift]);
    let outline = cheek.outline;
    if (!outline) {
      const nose = sp.rest ? [[0, Math.max(8, sp.rest.h - 14)], [16, sp.rest.h + lift * 0.5]] : [[path[0][0] - 12, path[0][1] - 4]];
      outline = [[nose[0][0] + 22, 0], [nose[0][0], 16], ...nose, ...top, ...rear.map(([d, h]) => [d, h > 0 ? h + lift : 0])];
    }
    const cheekCol = cheek.col || k.cheek;
    const cheekMat = std(cheekCol, cheek.rough != null ? cheek.rough : 0.36, cheek.metal != null ? cheek.metal : 0.45, { key: 'cCheek' + cheekCol + (cheek.metal != null ? cheek.metal : '') });
    [-1, 1].forEach((sx) => {
      const c = profileX(shell, pts(outline), t, cheekMat, Math.min(5, t / 4));
      c.position.x = sx * (sp.W / 2 - t / 2);
    });
    if (cheek.trim) {
      // bright strip along the top of each cheek
      const strip3 = [...top.map(([d, h]) => [d, h + 1]), ...top.slice().reverse().map(([d, h]) => [d, h - 6])];
      [-1, 1].forEach((sx) => {
        // trimW: a thin bright line near the outer edge instead of a broad strip
        const c = profileX(shell, pts(strip3), cheek.trimW || Math.max(6, t * 0.45), std(cheek.trim, 0.24, 0.85, { key: 'trim' + cheek.trim }), 0);
        c.position.x = sx * (cheek.trimW ? sp.W / 2 - cheek.trimW / 2 - Math.min(9, t * 0.2) : sp.W / 2 - t * 0.5);
      });
    }

    // the decks
    for (let i = 0; i < path.length - 1; i++) {
      const [d0, h0] = path[i], [d1, h1] = path[i + 1];
      const len = Math.hypot(d1 - d0, h1 - h0);
      let lay = sp.layouts && sp.layouts[i] ? (P) => sp.layouts[i](P, sp) : null;
      // a traced desk draws itself as seen from above: u from the left edge, v from the back
      if (sp.plan) lay = (P) => {
        P.surface((sp.cols && sp.cols[i]) || k.surface);
        const s = len / (d1 - d0);
        P.plan(-t, (d1 - D) * s, 1, s, (Q) => sp.plan(Q, sp, i));
      };
      if (!lay) continue;
      deck(shell, { width: inner, z1: Z(d0), y1: h0, z2: Z(d1), y2: h1, wmm: inner, lmm: len, key: key + '#' + i, lod, layout: lay });
    }
    (sp.pods || []).forEach((p) => pod(shell, D, p, lod));
    (sp.humps || []).forEach((h, i) => hump(shell, sp, h, key + 'h' + i, lod));
    (sp.blocks || []).forEach((b) => block(shell, sp, b));
    (sp.glows || []).forEach((g) => add(shell, new T.BoxGeometry(g.u1 - g.u0, g.t || 5, g.w || 7), partMat('glow' + g.col, { color: g.col, emissive: new T.Color(g.col), emissiveIntensity: 0.9, roughness: 0.4 }), (g.u0 + g.u1) / 2 - sp.W / 2, g.h, D / 2 - g.d));
    if (sp.extra) sp.extra(shell, { Z, inner, lod, sp });
    // rearD: where the flat back face is, when a screen panel overhangs it
    rearPanel(shell, inner, sp.rearD != null ? Z(sp.rearD) : -D / 2, sp.rearH || rear[0][1]);
  }

  const specs = {};
  S.define('console', {
    lod: true, // thumbnails ask for the light version
    build(g, o, w, h, d) {
      const sp = specs[o.desk] || specs[Object.keys(specs)[0]];
      if (!sp) return;
      const y0 = S.deskMount ? S.deskMount(g, o, w, h, d) : 0;
      const shell = new T.Group();
      shell.position.y = y0;
      shell.scale.set(w / mm(sp.W) / 25.4, Math.max(0.2, (h - y0) / mm(sp.H)) / 25.4, d / mm(sp.D) / 25.4);
      g.add(shell);
      assemble(shell, sp, o.desk, o.lod || 'full');
    },
  });

  S.consoleKit = { specs, pages: PAGES, deck, rearPanel, strip, bank, keys, knobs, groups, wheel, jacks, channel, dca, TINT, mix, shade, alpha };
})();
