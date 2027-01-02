/*
 * Procedural black-and-white outline art.
 *
 * Every drawing is generated as SVG for the item's real size, in inches,
 * inside a box from (0,0) to (w,h). The front of an item (the side facing
 * the audience) is the bottom edge (y = h). Because the art is vector and
 * redrawn at the actual size, it stays sharp at any zoom or print size.
 *
 * To use your own artwork instead, give a library item an `img` (see
 * js/library.js and assets/gear/README.md). Images are stretched to the
 * item's real width and depth.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const INK = '#111';

  const f = (n) => (Math.round(n * 100) / 100).toString();
  const st = (sw, fill = '#fff') =>
    ` fill="${fill}" stroke="${INK}" stroke-width="${f(sw)}" stroke-linejoin="round" stroke-linecap="round"`;
  const ln = (sw) => st(sw, 'none');

  const rect = (x, y, w, h, s, rx = 0) =>
    `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(w, 0.01))}" height="${f(Math.max(h, 0.01))}"${rx ? ` rx="${f(rx)}"` : ''}${s}/>`;
  const circ = (cx, cy, r, s) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(Math.max(r, 0.01))}"${s}/>`;
  const ell = (cx, cy, rx, ry, s) =>
    `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(Math.max(rx, 0.01))}" ry="${f(Math.max(ry, 0.01))}"${s}/>`;
  const line = (x1, y1, x2, y2, s) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"${s}/>`;
  const path = (d, s) => `<path d="${d}"${s}/>`;
  const poly = (pts, s) => `<polygon points="${pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' ')}"${s}/>`;
  const pline = (pts, s) => `<polyline points="${pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' ')}"${s}/>`;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function text(x, y, t, size, opts = {}) {
    return `<text x="${f(x)}" y="${f(y)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(size)}" font-weight="${opts.bold ? 'bold' : 'normal'}" text-anchor="middle" dominant-baseline="central" fill="${opts.fill || INK}">${esc(t)}</text>`;
  }
  // Label that fits inside a w x h box.
  function fitText(x, y, t, w, h, max = 99, fill) {
    const size = Math.min(max, h * 0.42, (w * 1.7) / Math.max(String(t).length, 1));
    return size > 0.6 ? text(x, y, t, size, { bold: true, fill }) : '';
  }

  // Map a path written in 0..1 coordinates into a box.
  function np(d, ox, oy, bw, bh) {
    let i = 0;
    return d.replace(/-?\d*\.?\d+/g, (m) => {
      const v = parseFloat(m);
      const out = i % 2 === 0 ? ox + v * bw : oy + v * bh;
      i++;
      return f(out);
    });
  }

  const BODY_ELECTRIC =
    'M .30 .05 C .20 0 .05 .05 .08 .25 C .10 .40 .02 .55 .02 .70 C .02 .92 .25 1 .5 1 C .75 1 .98 .92 .98 .70 C .98 .55 .90 .40 .92 .25 C .95 .05 .80 0 .70 .05 C .62 .12 .58 .18 .5 .18 C .42 .18 .38 .12 .30 .05 Z';
  const BODY_ACOUSTIC =
    'M .5 0 C .25 0 .15 .08 .18 .22 C .20 .32 .28 .38 .22 .45 C .05 .55 0 .65 .02 .78 C .06 .95 .30 1 .5 1 C .70 1 .94 .95 .98 .78 C 1 .65 .95 .55 .78 .45 C .72 .38 .80 .32 .82 .22 C .85 .08 .75 0 .5 0 Z';
  const GRAND =
    'M 0 1 L 0 .08 C 0 .02 .04 0 .12 0 C .30 0 .38 .10 .42 .25 C .46 .40 .55 .45 .80 .52 C .95 .56 1 .65 1 .75 L 1 1 Z';

  // Stroke width that suits the size of the item.
  const swFor = (w, h) => Math.max(0.3, Math.min(1.1, Math.min(w, h) / 22));

  function guitarLike(w, h, sw, o) {
    const bodyTop = h * o.bodyStart;
    const neckW = w * o.neck;
    const cx = w / 2;
    let s = '';
    // headstock
    s += rect(cx - w * o.head / 2, 0, w * o.head, h * 0.09, st(sw), w * 0.03);
    for (let i = 0; i < o.tuners; i++) {
      const y = h * (0.015 + (i % Math.ceil(o.tuners / 2)) * (0.07 / Math.ceil(o.tuners / 2)));
      const left = i < Math.ceil(o.tuners / 2);
      s += circ(left ? cx - w * o.head / 2 - sw : cx + w * o.head / 2 + sw, y + h * 0.01, sw * 0.9, st(sw * 0.6));
    }
    // neck
    s += rect(cx - neckW / 2, h * 0.085, neckW, bodyTop - h * 0.085 + h * 0.06, st(sw));
    for (let i = 1; i < 8; i++) {
      const y = h * 0.11 + i * ((bodyTop - h * 0.11) / 8);
      s += line(cx - neckW / 2, y, cx + neckW / 2, y, ln(sw * 0.4));
    }
    // body
    s += path(np(o.acoustic ? BODY_ACOUSTIC : BODY_ELECTRIC, 0, bodyTop, w, h - bodyTop), st(sw));
    const bh = h - bodyTop;
    if (o.acoustic) {
      s += circ(cx, bodyTop + bh * 0.42, Math.min(w, bh) * 0.14, st(sw * 0.8));
      s += rect(cx - w * 0.2, bodyTop + bh * 0.72, w * 0.4, bh * 0.05, st(sw * 0.7), 0.5);
    } else {
      s += rect(cx - neckW * 0.8, bodyTop + bh * 0.32, neckW * 1.6, bh * 0.07, st(sw * 0.7), 0.3);
      if (!o.bass) s += rect(cx - neckW * 0.8, bodyTop + bh * 0.48, neckW * 1.6, bh * 0.07, st(sw * 0.7), 0.3);
      s += rect(cx - neckW * 0.7, bodyTop + bh * 0.72, neckW * 1.4, bh * 0.06, st(sw * 0.7), 0.3);
      s += circ(w * 0.78, bodyTop + bh * 0.8, w * 0.04, st(sw * 0.6));
      s += circ(w * 0.7, bodyTop + bh * 0.88, w * 0.04, st(sw * 0.6));
    }
    return s;
  }

  function drumShell(cx, cy, r, sw, kind) {
    let s = circ(cx, cy, r, st(sw)) + circ(cx, cy, r * 0.86, ln(sw * 0.5));
    const lugs = kind === 'snare' ? 10 : 8;
    for (let i = 0; i < lugs; i++) {
      const a = (i / lugs) * Math.PI * 2;
      s += circ(cx + Math.cos(a) * r * 0.93, cy + Math.sin(a) * r * 0.93, r * 0.03 + sw * 0.2, st(sw * 0.4, INK));
    }
    if (kind === 'snare') s += line(cx - r * 0.5, cy + r * 0.55, cx + r * 0.5, cy + r * 0.55, ln(sw * 0.5));
    if (kind === 'floor') for (let i = 0; i < 3; i++) {
      const a = Math.PI * 0.25 + (i * Math.PI * 2) / 3;
      s += circ(cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08, r * 0.06, st(sw * 0.6));
    }
    return s;
  }
  function cymbal(cx, cy, r, sw) {
    return circ(cx, cy, r, st(sw * 0.7)) + circ(cx, cy, r * 0.62, ln(sw * 0.3)) + circ(cx, cy, r * 0.22, st(sw * 0.6)) + circ(cx, cy, Math.max(r * 0.05, 0.3), st(sw * 0.3, INK));
  }
  function kick(x, y, w, h, sw, pedal = true) {
    // y..y+h; pedal on the upstage side (top)
    const ph = pedal ? h * 0.22 : 0;
    let s = '';
    if (pedal) {
      s += rect(x + w * 0.4, y, w * 0.2, ph + h * 0.02, st(sw * 0.7), 0.5);
      s += line(x + w * 0.5, y + ph * 0.2, x + w * 0.5, y + ph, ln(sw * 0.5));
    }
    const ky = y + ph, kh = h - ph;
    s += rect(x, ky, w, kh, st(sw), Math.min(w, kh) * 0.05);
    s += line(x, ky + kh * 0.08, x + w, ky + kh * 0.08, ln(sw * 0.6));
    s += line(x, ky + kh * 0.92, x + w, ky + kh * 0.92, ln(sw * 0.6));
    for (let i = 1; i < 6; i++) {
      const lx = x + (w * i) / 6;
      s += line(lx, ky + kh * 0.08, lx, ky + kh * 0.92, ln(sw * 0.25));
    }
    // spurs
    s += line(x, ky + kh * 0.75, x - w * 0.12, ky + kh * 0.95, ln(sw * 0.7));
    s += line(x + w, ky + kh * 0.75, x + w + w * 0.12, ky + kh * 0.95, ln(sw * 0.7));
    return s;
  }

  function personTop(w, h, sw, o = {}) {
    const cx = w / 2;
    let s = '';
    if (o.seated) {
      s += rect(w * 0.12, h * 0.02, w * 0.76, h * 0.96, st(sw * 0.7), w * 0.06);
      s += rect(w * 0.12, h * 0.02, w * 0.76, h * 0.12, st(sw * 0.7), w * 0.04);
    }
    const sy = o.seated ? h * 0.42 : h * 0.5;
    const sh = o.seated ? h * 0.32 : h * 0.62;
    // arms
    if (o.arms === 'forward') {
      s += path(`M ${f(w * 0.12)} ${f(sy)} C ${f(w * 0.08)} ${f(h * 0.85)} ${f(w * 0.28)} ${f(h)} ${f(w * 0.38)} ${f(h * 0.98)}`, ln(sw * 1.6));
      s += path(`M ${f(w * 0.88)} ${f(sy)} C ${f(w * 0.92)} ${f(h * 0.85)} ${f(w * 0.72)} ${f(h)} ${f(w * 0.62)} ${f(h * 0.98)}`, ln(sw * 1.6));
    }
    s += ell(cx, sy, w * 0.46, sh / 2, st(sw));
    const hr = Math.min(w * 0.17, h * 0.26);
    s += circ(cx, sy + sh * 0.02, hr, st(sw));
    // nose shows facing direction (front = down)
    s += poly([[cx - hr * 0.25, sy + hr * 0.9], [cx + hr * 0.25, sy + hr * 0.9], [cx, sy + hr * 1.35]], st(sw * 0.7));
    return s;
  }

  function wedgeTop(w, h, sw) {
    // speaker face points upstage (top), toward the performer
    let s = poly([[0, h * 0.15], [w, h * 0.15], [w * 0.94, h], [w * 0.06, h]], st(sw));
    s += rect(w * 0.06, 0, w * 0.88, h * 0.3, st(sw), w * 0.03);
    for (let i = 1; i < 8; i++) s += line(w * 0.06 + (w * 0.88 * i) / 8, h * 0.03, w * 0.06 + (w * 0.88 * i) / 8, h * 0.27, ln(sw * 0.3));
    s += line(w * 0.03, h * 0.55, w * 0.97, h * 0.55, ln(sw * 0.4));
    return s;
  }

  function speakerTop(w, h, sw, o = {}) {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.06);
    s += rect(w * 0.04, h * 0.84, w * 0.92, h * 0.12, st(sw * 0.6), 0.5);
    for (let i = 1; i < 10; i++) s += line(w * 0.04 + (w * 0.92 * i) / 10, h * 0.85, w * 0.04 + (w * 0.92 * i) / 10, h * 0.95, ln(sw * 0.25));
    if (o.horn) s += poly([[w * 0.3, h * 0.84], [w * 0.7, h * 0.84], [w * 0.56, h * 0.55], [w * 0.44, h * 0.55]], st(sw * 0.6));
    if (o.sub) { s += line(w * 0.1, h * 0.1, w * 0.9, h * 0.78, ln(sw * 0.4)); s += line(w * 0.9, h * 0.1, w * 0.1, h * 0.78, ln(sw * 0.4)); }
    if (o.label) s += fitText(w / 2, o.horn ? h * 0.3 : h * 0.44, o.label, w * 0.8, h * 0.4);
    return s;
  }

  function ampTop(w, h, sw, o = {}) {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.08);
    // front grille edge
    s += rect(w * 0.03, h * 0.82, w * 0.94, h * 0.13, st(sw * 0.5), 0.4);
    for (let i = 1; i < 12; i++) s += line(w * 0.03 + (w * 0.94 * i) / 12, h * 0.83, w * 0.03 + (w * 0.94 * i) / 12, h * 0.94, ln(sw * 0.25));
    // handle
    s += rect(w * 0.33, h * 0.36, w * 0.34, h * 0.14, st(sw * 0.8), h * 0.06);
    if (o.knobs) for (let i = 0; i < o.knobs; i++) s += circ(w * 0.12 + (w * 0.76 * i) / Math.max(o.knobs - 1, 1), h * 0.16, Math.min(w, h) * 0.035, st(sw * 0.5));
    if (o.corners) {
      const c = Math.min(w, h) * 0.12;
      [[0, 0], [w - c, 0], [0, h - c], [w - c, h - c]].forEach(([x, y]) => (s += rect(x, y, c, c, st(sw * 0.5), c * 0.2)));
    }
    if (o.label) s += fitText(w / 2, h * 0.64, o.label, w * 0.7, h * 0.24);
    return s;
  }

  function keyboardTop(w, h, sw, o = {}) {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.08);
    const kx = w * 0.04, kw = w * 0.92, ky = h * 0.45, kh = h * 0.5;
    s += rect(kx, ky, kw, kh, st(sw * 0.6));
    const whites = o.whites || 52;
    const ww = kw / whites;
    for (let i = 1; i < whites; i++) s += line(kx + ww * i, ky, kx + ww * i, ky + kh, ln(sw * 0.2));
    // black keys pattern per octave: after white keys 0,1,3,4,5 (C D F G A)
    const pat = [1, 1, 0, 1, 1, 1, 0];
    for (let i = 0; i < whites - 1; i++) {
      if (pat[(i + (o.startA ? 5 : 0)) % 7]) s += rect(kx + ww * (i + 1) - ww * 0.3, ky, ww * 0.6, kh * 0.6, st(sw * 0.15, INK));
    }
    // panel
    const knobs = Math.max(3, Math.round(w / 6));
    for (let i = 0; i < knobs; i++) s += circ(w * 0.08 + (w * 0.5 * i) / knobs, h * 0.22, Math.min(h * 0.07, 0.9), st(sw * 0.4));
    s += rect(w * 0.64, h * 0.1, w * 0.18, h * 0.22, st(sw * 0.5), 0.3);
    return s;
  }

  function micStand(w, h, sw, o = {}) {
    // boom arm reaches upstage (top) toward the performer
    const cx = w * (o.boom ? 0.35 : 0.5), cy = h * (o.boom ? 0.6 : 0.5);
    const r = Math.min(w, h) * (o.boom ? 0.32 : 0.42);
    let s = '';
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
      s += line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, ln(sw * 0.9));
      s += circ(cx + Math.cos(a) * r, cy + Math.sin(a) * r, sw * 0.8, st(sw * 0.5));
    }
    s += circ(cx, cy, Math.min(w, h) * 0.06, st(sw * 0.7));
    if (o.boom) {
      const ex = w * 0.86, ey = h * 0.1;
      s += line(cx, cy, ex, ey, ln(sw * 1.1));
      s += circ(cx - (ex - cx) * 0.2, cy - (ey - cy) * 0.2, Math.min(w, h) * 0.05, st(sw * 0.7, INK));
      s += ell(ex, ey, Math.min(w, h) * 0.06, Math.min(w, h) * 0.06, st(sw * 0.8));
    } else {
      s += circ(cx, cy, Math.min(w, h) * 0.12, st(sw * 0.8));
    }
    return s;
  }

  function trussStraight(w, h, sw) {
    let s = rect(0, 0, w, h, st(sw * 0.4, '#fff'));
    s += line(0, 0, w, 0, ln(sw * 1.2)) + line(0, h, w, h, ln(sw * 1.2));
    const n = Math.max(2, Math.round(w / h));
    for (let i = 0; i < n; i++) {
      const x1 = (w * i) / n, x2 = (w * (i + 1)) / n;
      s += line(x1, 0, x2, h, ln(sw * 0.5)) + line(x1, h, x2, 0, ln(sw * 0.3));
    }
    s += line(0, 0, 0, h, ln(sw * 1.2)) + line(w, 0, w, h, ln(sw * 1.2));
    return s;
  }

  function riserTop(w, h, sw, o = {}) {
    let s = rect(0, 0, w, h, st(sw * 1.4));
    s += rect(2, 2, w - 4, h - 4, ln(sw * 0.4));
    s += line(2, 2, w - 2, h - 2, ln(sw * 0.3)) + line(w - 2, 2, 2, h - 2, ln(sw * 0.3));
    [[4, 4], [w - 4, 4], [4, h - 4], [w - 4, h - 4]].forEach(([x, y]) => (s += circ(x, y, 1.2, st(sw * 0.5))));
    if (o.wheels) [[8, h - 6], [w - 8, h - 6], [8, 6], [w - 8, 6]].forEach(([x, y]) => (s += rect(x - 2, y - 1.2, 4, 2.4, st(sw * 0.4, INK), 1)));
    // in feet, or in metres when that's what is on show
    const metric = (o.u || (SP.units && SP.units.current())) === 'm';
    const side = (n) => {
      if (metric) return (n / 39.3701).toFixed(2);
      const v = Math.round((n / 12) * 10) / 10;
      return (Number.isInteger(v) ? v : v.toFixed(1)) + "'";
    };
    const sides = [w, h, ...(o.height ? [o.height] : [])].map(side).join(' × ');
    const label = (o.label ? o.label + ' ' : '') + sides + (metric ? ' m' : '');
    // dimensions sit along the front edge so gear on top doesn't hide them
    const size = Math.min(7, h * 0.16, (w * 1.5) / label.length);
    const ly = h - size * 1.1;
    s += `<rect x="${f(w / 2 - (label.length * size) / 3.4)}" y="${f(ly - size * 0.65)}" width="${f((label.length * size) / 1.7)}" height="${f(size * 1.3)}" fill="#fff"/>`;
    s += text(w / 2, ly, label, size, { bold: true });
    return s;
  }

  function stagePiece(w, h, sw, shape) {
    const s1 = st(sw * 2.2);
    switch (shape) {
      case 'angled': return poly([[0, 0], [w, 0], [w * 0.75, h], [w * 0.25, h]], s1);
      case 'roundend': return path(`M 0 0 L ${f(w)} 0 L ${f(w)} ${f(h - w / 2)} A ${f(w / 2)} ${f(w / 2)} 0 0 1 0 ${f(h - w / 2)} Z`, s1);
      case 'roundfront': return path(`M 0 0 L ${f(w)} 0 C ${f(w)} ${f(h * 1.33)} 0 ${f(h * 1.33)} 0 0 Z`, s1);
      case 'pointed': return poly([[0, 0], [w, 0], [w / 2, h]], s1);
      case 'round': return ell(w / 2, h / 2, w / 2, h / 2, s1);
      default: return rect(0, 0, w, h, s1);
    }
  }

  const A = {};

  A.box = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.1);
    if (o.label) s += fitText(w / 2, h / 2, o.label, w * 0.86, h * 0.9, 12);
    return s;
  };
  A.case = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 0.5);
    const c = Math.min(w, h) * 0.14;
    [[0, 0], [w - c, 0], [0, h - c], [w - c, h - c]].forEach(([x, y]) => (s += rect(x, y, c, c, st(sw * 0.6), c * 0.3)));
    s += rect(w * 0.4, h * 0.04, w * 0.2, h * 0.06, st(sw * 0.5), 0.4) + rect(w * 0.4, h * 0.9, w * 0.2, h * 0.06, st(sw * 0.5), 0.4);
    if (o.label) s += fitText(w / 2, h / 2, o.label, w * 0.7, h * 0.5, 10);
    return s;
  };
  A.amp = (w, h, sw, o) => ampTop(w, h, sw, { knobs: o.knobs ?? 6, label: o.label });
  A.cab = (w, h, sw, o) => ampTop(w, h, sw, { corners: true, label: o.label });
  A.head = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.12);
    s += rect(w * 0.03, h * 0.62, w * 0.94, h * 0.32, st(sw * 0.5), 0.3);
    const n = o.knobs || 8;
    for (let i = 0; i < n; i++) s += circ(w * 0.1 + (w * 0.8 * i) / (n - 1), h * 0.78, Math.min(h * 0.1, 0.8), st(sw * 0.5));
    s += rect(w * 0.33, h * 0.18, w * 0.34, h * 0.22, st(sw * 0.8), h * 0.1);
    if (o.label) s += fitText(w / 2, h * 0.47, o.label, w * 0.5, h * 0.2);
    return s;
  };
  A.guitar = (w, h, sw) => guitarLike(w, h, sw, { bodyStart: 0.52, neck: 0.15, head: 0.2, tuners: 6 });
  A.bass = (w, h, sw) => guitarLike(w, h, sw, { bodyStart: 0.6, neck: 0.15, head: 0.22, tuners: 4, bass: true });
  A.acoustic = (w, h, sw) => guitarLike(w, h, sw, { bodyStart: 0.44, neck: 0.13, head: 0.18, tuners: 6, acoustic: true });
  A.smallstring = (w, h, sw, o) => {
    // violin family / mandolin / ukulele
    let s = guitarLike(w, h, sw, { bodyStart: o.bodyStart || 0.4, neck: 0.16, head: 0.16, tuners: 4, acoustic: !o.fholes });
    if (o.fholes) {
      const bt = h * (o.bodyStart || 0.4), bh = h - bt;
      s += path(`M ${f(w * 0.32)} ${f(bt + bh * 0.45)} C ${f(w * 0.28)} ${f(bt + bh * 0.55)} ${f(w * 0.36)} ${f(bt + bh * 0.6)} ${f(w * 0.32)} ${f(bt + bh * 0.7)}`, ln(sw * 0.6));
      s += path(`M ${f(w * 0.68)} ${f(bt + bh * 0.45)} C ${f(w * 0.72)} ${f(bt + bh * 0.55)} ${f(w * 0.64)} ${f(bt + bh * 0.6)} ${f(w * 0.68)} ${f(bt + bh * 0.7)}`, ln(sw * 0.6));
      s += rect(w * 0.42, bt + bh * 0.82, w * 0.16, bh * 0.04, st(sw * 0.5));
    }
    if (o.endpin) s += line(w / 2, h * 0.98, w / 2, h, ln(sw));
    return s;
  };
  A.banjo = (w, h, sw) => {
    let s = rect(w * 0.42, 0, w * 0.16, h * 0.08, st(sw), 0.4);
    s += rect(w * 0.45, h * 0.07, w * 0.1, h * 0.6, st(sw));
    s += circ(w / 2, h - w / 2, w / 2, st(sw)) + circ(w / 2, h - w / 2, w * 0.42, ln(sw * 0.5));
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; s += circ(w / 2 + Math.cos(a) * w * 0.46, h - w / 2 + Math.sin(a) * w * 0.46, 0.3, st(sw * 0.3, INK)); }
    return s;
  };
  A.guitarstand = (w, h, sw) => {
    let s = line(w * 0.1, h * 0.9, w * 0.5, h * 0.2, ln(sw)) + line(w * 0.9, h * 0.9, w * 0.5, h * 0.2, ln(sw));
    s += line(w * 0.5, h * 0.2, w * 0.5, 0, ln(sw)) + line(w * 0.1, h * 0.9, w * 0.9, h * 0.9, ln(sw * 0.6));
    s += circ(w * 0.1, h * 0.9, sw, st(sw * 0.5)) + circ(w * 0.9, h * 0.9, sw, st(sw * 0.5));
    return s;
  };
  A.guitarrack = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    const n = o.slots || 5;
    for (let i = 0; i < n; i++) s += rect(w * 0.05 + (w * 0.9 * i) / n + w * 0.02, h * 0.2, (w * 0.9) / n - w * 0.04, h * 0.6, st(sw * 0.5), 1);
    return s;
  };
  A.pedalboard = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    const n = o.pedals || Math.max(2, Math.round(w / 4));
    const pw = (w * 0.9) / n;
    for (let i = 0; i < n; i++) {
      const x = w * 0.05 + pw * i + pw * 0.08;
      s += rect(x, h * 0.15, pw * 0.84, h * 0.7, st(sw * 0.5), 0.5);
      s += circ(x + pw * 0.42, h * 0.32, Math.min(pw, h) * 0.08, st(sw * 0.3));
      s += circ(x + pw * 0.42, h * 0.66, Math.min(pw, h) * 0.12, st(sw * 0.3));
    }
    if (o.label) s += fitText(w / 2, h * 0.5, o.label, w * 0.5, h * 0.3);
    return s;
  };

  A.drum = (w, h, sw, o) => drumShell(w / 2, h / 2, Math.min(w, h) / 2 - (o.kind === 'floor' ? Math.min(w, h) * 0.07 : 0), sw, o.kind);
  A.kick = (w, h, sw, o) => kick(w * 0.1, 0, w * 0.8, h, sw, o.pedal !== false);
  A.cymbal = (w, h, sw) => cymbal(w / 2, h / 2, Math.min(w, h) / 2, sw);
  A.hihat = (w, h, sw) => {
    const r = Math.min(w, h * 0.8) / 2;
    return rect(w / 2 - r * 0.25, 0, r * 0.5, h * 0.22, st(sw * 0.6), 0.5) + cymbal(w / 2, h - r, r, sw);
  };
  A.throne = (w, h, sw) => circ(w / 2, h / 2, Math.min(w, h) / 2, st(sw)) + circ(w / 2, h / 2, Math.min(w, h) * 0.38, ln(sw * 0.4));
  A.drumkit = (w, h, sw, o) => {
    const m = Math.min(w, h);
    const X = (x) => (o.lefty ? w - x * w : x * w);
    let s = '';
    s += circ(X(0.5), h * 0.1, m * 0.1, st(sw)) + circ(X(0.5), h * 0.1, m * 0.075, ln(sw * 0.4));
    s += kick(X(0.5) - w * 0.15, h * 0.2, w * 0.3, h * 0.48, sw);
    s += drumShell(X(0.25), h * 0.34, m * 0.11, sw, 'floor');
    if (o.toms > 1) s += drumShell(X(0.4), h * 0.46, m * 0.075, sw);
    s += drumShell(o.toms > 1 ? X(0.58) : X(0.5), h * 0.46, m * 0.08, sw);
    if (o.toms > 2) s += drumShell(X(0.13), h * 0.5, m * 0.1, sw, 'floor');
    s += drumShell(X(0.64), h * 0.3, m * 0.09, sw, 'snare');
    s += rect(X(0.84) - m * 0.03, h * 0.12, m * 0.06, h * 0.08, st(sw * 0.5), 0.4);
    s += cymbal(X(0.84), h * 0.28, m * 0.1, sw);
    s += cymbal(X(0.16), h * 0.7, m * 0.14, sw);
    s += cymbal(X(0.78), h * 0.68, m * 0.12, sw);
    if (o.toms > 1) s += cymbal(X(0.38), h * 0.84, m * 0.11, sw);
    return s;
  };
  A.ekit = (w, h, sw) => {
    let s = circ(w / 2, h * 0.1, Math.min(w, h) * 0.1, st(sw));
    s += rect(w * 0.42, h * 0.32, w * 0.16, h * 0.18, st(sw), 1);
    [[0.3, 0.3], [0.68, 0.32], [0.42, 0.6], [0.58, 0.6], [0.22, 0.5]].forEach(([x, y]) => (s += circ(w * x, h * y, Math.min(w, h) * 0.08, st(sw)) + circ(w * x, h * y, Math.min(w, h) * 0.06, ln(sw * 0.3))));
    [[0.82, 0.35, 0.09], [0.15, 0.75, 0.12], [0.8, 0.75, 0.1]].forEach(([x, y, r]) => (s += cymbal(w * x, h * y, Math.min(w, h) * r, sw)));
    s += rect(w * 0.42, h * 0.75, w * 0.16, h * 0.12, st(sw * 0.7), 0.5);
    return s;
  };
  A.drummat = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw * 0.8), 1) + rect(3, 3, w - 6, h - 6, ln(sw * 0.3));
    for (let x = 2; x < w; x += 3) s += line(x, 0, x, -2, ln(sw * 0.3)) + line(x, h, x, h + 2, ln(sw * 0.3));
    return s;
  };
  A.shield = (w, h, sw, o) => {
    // a U shape that wraps around the front of the kit (ends point upstage)
    const n = o.panels || 5;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI;
      pts.push([w / 2 - Math.cos(a) * (w / 2 - 1), 1 + Math.sin(a) * (h - 2)]);
    }
    let s = pline(pts, ln(sw * 1.4));
    pts.forEach(([x, y]) => (s += circ(x, y, sw * 0.9, st(sw * 0.5, INK))));
    return s;
  };

  A.keyboard = (w, h, sw, o) => keyboardTop(w, h, sw, { whites: o.whites, startA: o.whites === 52 });
  A.kbstand = (w, h, sw) => {
    let s = line(0, h * 0.15, w, h * 0.85, ln(sw * 1.2)) + line(0, h * 0.85, w, h * 0.15, ln(sw * 1.2));
    s += rect(w * 0.05, 0, w * 0.06, h, st(sw * 0.5)) + rect(w * 0.89, 0, w * 0.06, h, st(sw * 0.5));
    return s;
  };
  A.piano = (w, h, sw) => {
    let s = rect(0, 0, w, h * 0.62, st(sw), 1);
    s += keyboardTop(w * 0.92, h * 0.38, sw, { whites: 52, startA: true }).replace(/^/, `<g transform="translate(${f(w * 0.04)} ${f(h * 0.6)})">`) + '</g>';
    s += rect(w * 0.02, h * 0.62, w * 0.03, h * 0.34, st(sw * 0.6)) + rect(w * 0.95, h * 0.62, w * 0.03, h * 0.34, st(sw * 0.6));
    return s;
  };
  A.grand = (w, h, sw) => {
    const kh = h * 0.16;
    let s = path(np(GRAND, 0, 0, w, h - kh), st(sw));
    s += line(w * 0.08, (h - kh) * 0.2, w * 0.8, (h - kh) * 0.95, ln(sw * 0.3));
    s += `<g transform="translate(${f(w * 0.02)} ${f(h - kh - 0.5)})">` + keyboardTop(w * 0.96, kh, sw, { whites: 52, startA: true }) + '</g>';
    return s;
  };
  A.organ = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    s += `<g transform="translate(${f(w * 0.05)} ${f(h * 0.32)})">` + keyboardTop(w * 0.9, h * 0.3, sw * 0.8, { whites: 35 }) + '</g>';
    s += `<g transform="translate(${f(w * 0.05)} ${f(h * 0.64)})">` + keyboardTop(w * 0.9, h * 0.3, sw * 0.8, { whites: 35 }) + '</g>';
    for (let i = 0; i < 9; i++) s += rect(w * 0.1 + i * w * 0.035, h * 0.08, w * 0.02, h * 0.16, st(sw * 0.4));
    return s;
  };
  A.leslie = (w, h, sw) => speakerTop(w, h, sw, { label: 'ROTARY' }) + circ(w / 2, h * 0.4, Math.min(w, h) * 0.26, ln(sw * 0.5));
  A.bench = (w, h, sw) => rect(0, 0, w, h, st(sw), 2) + rect(w * 0.05, h * 0.15, w * 0.9, h * 0.7, ln(sw * 0.4), 1.5);

  A.mic = (w, h, sw) => micStand(w, h, sw, { boom: true });
  A.micstraight = (w, h, sw) => micStand(w, h, sw, {});
  A.handheld = (w, h, sw) => {
    let s = rect(w * 0.25, h * 0.3, w * 0.5, h * 0.7, st(sw), w * 0.25);
    s += circ(w / 2, h * 0.2, w / 2, st(sw)) + line(w * 0.1, h * 0.2, w * 0.9, h * 0.2, ln(sw * 0.4));
    return s;
  };
  A.clipmic = (w, h, sw) => circ(w / 2, h / 2, Math.min(w, h) * 0.32, st(sw)) + line(w / 2, h / 2, w, h, ln(sw)) + circ(w / 2, h / 2, Math.min(w, h) * 0.12, st(sw * 0.5, INK));
  A.overheads = (w, h, sw) => {
    let s = micStand(w * 0.5, h, sw, { boom: true });
    s += `<g transform="translate(${f(w)} 0) scale(-1 1)">` + micStand(w * 0.5, h, sw, { boom: true }) + '</g>';
    return s;
  };

  A.wedge = (w, h, sw) => wedgeTop(w, h, sw);
  A.speaker = (w, h, sw, o) => speakerTop(w, h, sw, { horn: o.horn !== false, label: o.label });
  A.sub = (w, h, sw, o) => speakerTop(w, h, sw, { sub: true, label: o.label || 'SUB' });
  A.linearray = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    s += poly([[w * 0.15, h], [w * 0.85, h], [w * 0.6, h * 0.45], [w * 0.4, h * 0.45]], st(sw * 0.6));
    s += rect(w * 0.06, h * 0.08, w * 0.2, h * 0.5, ln(sw * 0.4)) + rect(w * 0.74, h * 0.08, w * 0.2, h * 0.5, ln(sw * 0.4));
    if (o.label) s += fitText(w / 2, h * 0.2, o.label, w * 0.4, h * 0.25);
    return s;
  };
  A.column = (w, h, sw) => rect(0, 0, w, h, st(sw), 1) + circ(w / 2, h / 2, Math.min(w, h) * 0.32, st(sw * 0.6)) + circ(w / 2, h / 2, Math.min(w, h) * 0.12, st(sw * 0.4, INK));
  A.iem = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.2);
    s += line(w * 0.8, 0, w * 0.8, -h * 0.4, ln(sw));
    s += fitText(w / 2, h * 0.55, o.label || 'IEM', w * 0.7, h * 0.6);
    return s;
  };

  // a riser's skirt seen from above: a wavy line just outside the deck, as pleats
  function skirtLine(w, h) {
    const out = 1.5, wave = 1.6, step = 4.5;
    let d = `M ${f(-out)} ${f(-out)}`;
    const side = (x0, y0, x1, y1, nx, ny) => {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let i = 1; i <= n; i++) {
        const m = (i - 0.5) / n, push = i % 2 ? wave : -wave;
        d += ` Q ${f(x0 + (x1 - x0) * m + nx * push)} ${f(y0 + (y1 - y0) * m + ny * push)} ${f(x0 + ((x1 - x0) * i) / n)} ${f(y0 + ((y1 - y0) * i) / n)}`;
      }
    };
    side(-out, -out, w + out, -out, 0, -1);
    side(w + out, -out, w + out, h + out, 1, 0);
    side(w + out, h + out, -out, h + out, 0, 1);
    side(-out, h + out, -out, -out, -1, 0);
    return `<path d="${d} Z" fill="none" stroke="${INK}" stroke-width="0.9" pointer-events="none"/>`;
  }
  // a rock to stand on is drawn as a rock; an angled deck gets arrows down the slope
  A.riser = (w, h, sw, o) => {
    if (o.rock) return A.rock(w, h, sw);
    let s = riserTop(w, h, sw, o);
    if (o.skirt) s += skirtLine(w, h);
    if (o.rake) [0.3, 0.7].forEach((x) => [0.3, 0.45].forEach((y) => (s += pline([[w * x - 4, h * y], [w * x, h * y + 4], [w * x + 4, h * y]], ln(sw * 0.9)))));
    return s;
  };
  A.stairs = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw * 1.2));
    const n = o.steps || 3;
    for (let i = 1; i < n; i++) s += line(0, (h * i) / n, w, (h * i) / n, ln(sw * 0.8));
    s += line(w / 2, h * 0.92, w / 2, h * 0.15, ln(sw * 0.7));
    s += pline([[w * 0.38, h * 0.3], [w / 2, h * 0.12], [w * 0.62, h * 0.3]], ln(sw * 0.7));
    s += fitText(w * 0.75, h * 0.5, 'UP', w * 0.3, h * 0.25);
    return s;
  };
  A.stage = (w, h, sw, o) => stagePiece(w, h, sw, o.shape);
  A.barrier = (w, h, sw) => {
    let s = rect(0, h * 0.1, w, h * 0.12, st(sw), 0.5);
    s += poly([[w * 0.05, h * 0.22], [w * 0.95, h * 0.22], [w * 0.95, h], [w * 0.05, h]], st(sw * 0.6));
    for (let i = 1; i < 6; i++) s += line(w * 0.05 + (w * 0.9 * i) / 6, h * 0.22, w * 0.05 + (w * 0.9 * i) / 6, h, ln(sw * 0.3));
    return s;
  };

  A.truss = (w, h, sw) => trussStraight(w, h, sw);
  A.trusscorner = (w, h, sw) => rect(0, 0, w, h, st(sw * 1.2)) + line(0, 0, w, h, ln(sw * 0.5)) + line(w, 0, 0, h, ln(sw * 0.5)) + rect(w * 0.25, h * 0.25, w * 0.5, h * 0.5, ln(sw * 0.4));
  A.trusscircle = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = circ(w / 2, h / 2, r - 0.5, ln(sw * 1.2)) + circ(w / 2, h / 2, r - 12, ln(sw * 1.2));
    const n = Math.round((Math.PI * 2 * r) / 14);
    for (let i = 0; i < n; i++) {
      const a1 = (i / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
      s += line(w / 2 + Math.cos(a1) * (r - 0.5), h / 2 + Math.sin(a1) * (r - 0.5), w / 2 + Math.cos(a2) * (r - 12), h / 2 + Math.sin(a2) * (r - 12), ln(sw * 0.4));
    }
    return s;
  };
  A.totem = (w, h, sw) => rect(0, 0, w, h, st(sw * 0.7), 0.5) + `<g transform="translate(${f(w * 0.3)} ${f(h * 0.3)})">` + A.trusscorner(w * 0.4, h * 0.4, sw) + '</g>';
  A.tbar = (w, h, sw, o) => {
    let s = line(w / 2, h * 0.2, w / 2, h * 0.8, ln(sw)) + line(w * 0.2, h * 0.8, w / 2, h / 2, ln(sw)) + line(w * 0.8, h * 0.8, w / 2, h / 2, ln(sw)) + line(w / 2, h * 0.2, w / 2, h / 2, ln(sw));
    s += rect(0, h * 0.42, w, h * 0.06, st(sw * 0.6));
    const n = o.heads || 4;
    for (let i = 0; i < n; i++) {
      const cx = w * 0.08 + (w * 0.84 * i) / (n - 1);
      s += circ(cx, h * 0.45, Math.min(w / (n * 2.4), h * 0.2), st(sw * 0.8)) + circ(cx, h * 0.45, Math.min(w / (n * 2.4), h * 0.2) * 0.6, ln(sw * 0.4));
    }
    return s;
  };
  A.par = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    return line(0, h / 2, w, h / 2, ln(sw)) + circ(w / 2, h / 2, r * 0.88, st(sw)) + circ(w / 2, h / 2, r * 0.6, ln(sw * 0.5)) + circ(w / 2, h / 2, r * 0.25, ln(sw * 0.3));
  };
  A.ledpar = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = line(0, h / 2, w, h / 2, ln(sw)) + circ(w / 2, h / 2, r * 0.88, st(sw));
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rr = i === 6 ? 0 : r * 0.45;
      s += circ(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr, r * 0.14, st(sw * 0.3));
    }
    return s;
  };
  A.movinghead = (w, h, sw, o) => {
    let s = rect(w * 0.15, h * 0.55, w * 0.7, h * 0.45, st(sw), 1);
    s += rect(w * 0.05, h * 0.2, w * 0.12, h * 0.45, st(sw * 0.7)) + rect(w * 0.83, h * 0.2, w * 0.12, h * 0.45, st(sw * 0.7));
    s += circ(w / 2, h * 0.38, Math.min(w, h) * 0.32, st(sw));
    s += circ(w / 2, h * 0.38, Math.min(w, h) * 0.2, ln(sw * 0.5));
    if (o.wash) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s += circ(w / 2 + Math.cos(a) * Math.min(w, h) * 0.12, h * 0.38 + Math.sin(a) * Math.min(w, h) * 0.12, Math.min(w, h) * 0.04, ln(sw * 0.3)); }
    return s;
  };
  A.batten = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.3);
    const n = Math.max(4, Math.round(w / (h * 1.2)));
    for (let i = 0; i < n; i++) s += circ((w * (i + 0.5)) / n, h / 2, Math.min(h * 0.32, w / n / 2.4), ln(sw * 0.5));
    return s;
  };
  A.profile = (w, h, sw) => {
    let s = rect(w * 0.15, h * 0.25, w * 0.7, h * 0.75, st(sw), 1);
    s += rect(w * 0.25, 0, w * 0.5, h * 0.27, st(sw), 0.5);
    s += line(0, h * 0.6, w, h * 0.6, ln(sw));
    for (let i = 0; i < 4; i++) s += line(w * 0.15, h * (0.4 + i * 0.06), w * 0.05, h * (0.4 + i * 0.06), ln(sw * 0.6));
    return s;
  };
  A.fresnel = (w, h, sw) => {
    let s = rect(w * 0.08, h * 0.25, w * 0.84, h * 0.75, st(sw), 1.5) + line(0, h * 0.6, w, h * 0.6, ln(sw));
    s += rect(w * 0.15, 0, w * 0.7, h * 0.28, st(sw), 1);
    for (let i = 1; i < 4; i++) s += line(w * 0.15 + (w * 0.7 * i) / 4, 0, w * 0.15 + (w * 0.7 * i) / 4, h * 0.28, ln(sw * 0.3));
    return s;
  };
  A.followspot = (w, h, sw) => {
    let s = '';
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 3; s += line(w / 2, h * 0.6, w / 2 + Math.cos(a) * w * 0.48, h * 0.6 + Math.sin(a) * w * 0.48, ln(sw)); }
    s += rect(w * 0.3, 0, w * 0.4, h, st(sw), 1.5) + circ(w / 2, h - w * 0.2, w * 0.15, ln(sw * 0.5));
    return s;
  };
  A.blinder = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    const n = o.cells || 2;
    for (let i = 0; i < n; i++) s += circ((w * (i + 0.5)) / n, h / 2, Math.min(h * 0.38, w / n / 2.3), st(sw * 0.6)) + circ((w * (i + 0.5)) / n, h / 2, Math.min(h * 0.38, w / n / 2.3) * 0.4, ln(sw * 0.3));
    return s;
  };
  A.strobe = (w, h, sw) => rect(0, 0, w, h, st(sw), 1) + rect(w * 0.06, h * 0.25, w * 0.88, h * 0.5, st(sw * 0.5), h * 0.25) + line(w * 0.1, h / 2, w * 0.9, h / 2, ln(sw * 0.5));
  A.hazer = (w, h, sw, o) => {
    let s = rect(0, 0, w, h * 0.8, st(sw), 1) + rect(w * 0.4, h * 0.8, w * 0.2, h * 0.08, st(sw * 0.6));
    [[0.5, 0.95, 0.06], [0.4, 1.02, 0.05], [0.62, 1.04, 0.05]].forEach(([x, y, r]) => (s += circ(w * x, h * y, Math.min(w, h) * r, ln(sw * 0.4))));
    s += fitText(w / 2, h * 0.4, o.label || 'HAZE', w * 0.7, h * 0.5);
    return s;
  };
  A.fan = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = circ(w / 2, h / 2, r * 0.95, st(sw));
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; s += path(`M ${f(w / 2)} ${f(h / 2)} Q ${f(w / 2 + Math.cos(a) * r * 0.9)} ${f(h / 2 + Math.sin(a) * r * 0.3)} ${f(w / 2 + Math.cos(a + 0.6) * r * 0.75)} ${f(h / 2 + Math.sin(a + 0.6) * r * 0.75)} Z`, st(sw * 0.5)); }
    return s + circ(w / 2, h / 2, r * 0.1, st(sw * 0.5, INK));
  };
  A.mirrorball = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = circ(w / 2, h / 2, r * 0.95, st(sw));
    for (let i = 1; i < 5; i++) s += ell(w / 2, h / 2, r * 0.95 * Math.sin((i * Math.PI) / 10), r * 0.95, ln(sw * 0.25)) + line(w / 2 - r * 0.95, h / 2 - r * 0.95 + (r * 1.9 * i) / 5, w / 2 + r * 0.95, h / 2 - r * 0.95 + (r * 1.9 * i) / 5, ln(sw * 0.25));
    return s;
  };

  A.person = (w, h, sw, o) => personTop(w, h, sw, o);
  A.chair = (w, h, sw) => rect(0, h * 0.12, w, h * 0.88, st(sw), w * 0.12) + rect(0, 0, w, h * 0.2, st(sw), w * 0.06) + rect(w * 0.1, h * 0.3, w * 0.8, h * 0.6, ln(sw * 0.3), w * 0.1);
  A.stool = (w, h, sw) => circ(w / 2, h / 2, Math.min(w, h) / 2, st(sw)) + circ(w / 2, h / 2, Math.min(w, h) * 0.3, ln(sw * 0.4));
  A.table = (w, h, sw, o) => (o.round ? ell(w / 2, h / 2, w / 2, h / 2, st(sw)) + ell(w / 2, h / 2, w * 0.45, h * 0.45, ln(sw * 0.3)) : rect(0, 0, w, h, st(sw), 1) + rect(1.5, 1.5, w - 3, h - 3, ln(sw * 0.3), 0.5)) + (o.label ? fitText(w / 2, h / 2, o.label, w * 0.7, h * 0.5, 10) : '');
  A.sofa = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), 3) + rect(0, 0, w, h * 0.28, st(sw), 3);
    s += rect(0, 0, w * 0.12, h, st(sw), 3) + rect(w * 0.88, 0, w * 0.12, h, st(sw), 3);
    s += line(w / 2, h * 0.28, w / 2, h, ln(sw * 0.5));
    return s;
  };
  // Extras seen from above: trees, plants, rocks, fire and set pieces
  // a lumpy outline round an ellipse, `n` bumps
  const bumps = (cx, cy, rx, ry, n, s, out = 1.22) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * rx * 0.86, y = cy + Math.sin(a) * ry * 0.86;
      if (!i) d += `M ${f(x)} ${f(y)}`;
      else {
        const m = ((i - 0.5) / n) * Math.PI * 2;
        d += ` Q ${f(cx + Math.cos(m) * rx * out * 0.93)} ${f(cy + Math.sin(m) * ry * out * 0.93)} ${f(x)} ${f(y)}`;
      }
    }
    return path(d + ' Z', s);
  };
  A.tree = (w, h, sw) => {
    const cx = w / 2, cy = h / 2;
    let s = bumps(cx, cy, w / 2, h / 2, 14, st(sw));
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4, c = Math.cos(a), n = Math.sin(a);
      s += line(cx, cy, cx + c * w * 0.3, cy + n * h * 0.3, ln(sw * 0.6));
      s += line(cx + c * w * 0.18, cy + n * h * 0.18, cx + Math.cos(a + 0.45) * w * 0.29, cy + Math.sin(a + 0.45) * h * 0.29, ln(sw * 0.4));
    }
    return s + circ(cx, cy, Math.min(w, h) * 0.07, st(sw));
  };
  A.palm = (w, h, sw) => {
    const cx = w / 2, cy = h / 2;
    let s = '';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2, c = Math.cos(a), n = Math.sin(a);
      const tx = cx + c * w * 0.49, ty = cy + n * h * 0.49, px = -n * w * 0.11, py = c * h * 0.11;
      const mx = cx + c * w * 0.25, my = cy + n * h * 0.25;
      s += path(`M ${f(cx)} ${f(cy)} Q ${f(mx + px)} ${f(my + py)} ${f(tx)} ${f(ty)} Q ${f(mx - px)} ${f(my - py)} ${f(cx)} ${f(cy)} Z`, st(sw * 0.7));
      s += line(cx, cy, cx + c * w * 0.4, cy + n * h * 0.4, ln(sw * 0.3));
    }
    return s + circ(cx, cy, Math.min(w, h) * 0.08, st(sw));
  };
  A.bush = (w, h, sw) => {
    const cx = w / 2, cy = h / 2;
    let s = bumps(cx, cy, w / 2, h / 2, 11, st(sw), 1.3);
    s += bumps(cx - w * 0.06, cy - h * 0.04, w * 0.27, h * 0.27, 8, ln(sw * 0.45), 1.3);
    return s + circ(cx + w * 0.02, cy + h * 0.02, Math.min(w, h) * 0.07, ln(sw * 0.5));
  };
  A.hedge = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.12);
    const n = Math.max(3, Math.round(w / Math.max(h * 0.55, 4)));
    for (let i = 0; i < n; i++) s += bumps((w * (i + 0.5)) / n, h / 2, (w / n) * 0.52, h * 0.42, 7, ln(sw * 0.45), 1.3);
    return s;
  };
  A.rock = (w, h, sw) => {
    const pts = [[0.02, 0.45], [0.16, 0.12], [0.46, 0.02], [0.78, 0.1], [0.98, 0.42], [0.9, 0.8], [0.62, 0.98], [0.28, 0.93], [0.07, 0.74]].map(([x, y]) => [x * w, y * h]);
    let s = poly(pts, st(sw));
    s += pline([[0.16 * w, 0.12 * h], [0.38 * w, 0.4 * h], [0.36 * w, 0.68 * h], [0.28 * w, 0.93 * h]], ln(sw * 0.5));
    s += pline([[0.38 * w, 0.4 * h], [0.7 * w, 0.34 * h], [0.98 * w, 0.42 * h]], ln(sw * 0.5));
    return s + pline([[0.7 * w, 0.34 * h], [0.68 * w, 0.66 * h], [0.9 * w, 0.8 * h]], ln(sw * 0.4));
  };
  A.log = (w, h, sw) => {
    const r = Math.min(h / 2, w * 0.14);
    let s = rect(r * 0.6, h * 0.04, w - r * 1.2, h * 0.92, st(sw), h * 0.12);
    [[0.3, 0.32, 0.5], [0.58, 0.62, 0.85], [0.2, 0.7, 0.42]].forEach(([y, a, b]) => (s += line(w * a, h * y, w * b, h * y, ln(sw * 0.4))));
    s += ell(w - r * 0.6, h / 2, r * 0.6, h * 0.46, st(sw));
    s += ell(w - r * 0.6, h / 2, r * 0.36, h * 0.28, ln(sw * 0.4));
    return s + ell(w - r * 0.6, h / 2, r * 0.13, h * 0.1, ln(sw * 0.4));
  };
  A.fire = (w, h, sw) => {
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2;
    let s = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      s += circ(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82, r * 0.17, st(sw * 0.7));
    }
    [0.7, -0.7].forEach((a) => (s += `<g transform="rotate(${f((a * 180) / Math.PI)} ${f(cx)} ${f(cy)})">` + rect(cx - r * 0.56, cy - r * 0.1, r * 1.12, r * 0.2, st(sw * 0.7), r * 0.08) + '</g>'));
    return s + path(`M ${f(cx)} ${f(cy - r * 0.42)} Q ${f(cx + r * 0.36)} ${f(cy + r * 0.02)} ${f(cx + r * 0.14)} ${f(cy + r * 0.26)} Q ${f(cx)} ${f(cy + r * 0.34)} ${f(cx - r * 0.14)} ${f(cy + r * 0.26)} Q ${f(cx - r * 0.36)} ${f(cy + r * 0.02)} ${f(cx)} ${f(cy - r * 0.42)} Z`, st(sw * 0.8));
  };
  // a flat or other standing scenery: its face along the front, braces behind
  A.setflat = (w, h, sw, o) => {
    const t = Math.min(h * 0.3, 3);
    // unpainted, but still there to tap
    const area = rect(0, 0, w, h, ' fill="none" stroke="none" pointer-events="all"');
    const brace = (x, from) => line(x, from, x, h * 0.04, ln(sw * 0.6)) + rect(x - Math.min(w * 0.06, 4), 0, Math.min(w * 0.12, 8), Math.min(h * 0.18, 5), st(sw * 0.6), 0.6);
    switch (o.shape) {
      case 'angled':
        return area + poly([[0, h - t], [w / 2, h * 0.3], [w, h - t], [w, h], [w / 2, h * 0.3 + t * 1.4], [0, h]], st(sw)) + line(w / 2, h * 0.3, w / 2, h * 0.04, ln(sw * 0.6)) + brace(w * 0.2, h * 0.68) + brace(w * 0.8, h * 0.68);
      case 'arch':
        return rect(0, 0, w * 0.2, h, st(sw), 0.6) + rect(w * 0.8, 0, w * 0.2, h, st(sw), 0.6) + rect(w * 0.2, h * 0.2, w * 0.6, h * 0.6, ln(sw * 0.5));
      case 'fence': {
        let s = rect(0, h * 0.35, w, h * 0.3, st(sw));
        const n = Math.max(4, Math.round(w / 8));
        for (let i = 0; i < n; i++) s += rect((w * (i + 0.5)) / n - 1.2, h * 0.15, 2.4, h * 0.7, st(sw * 0.6), 0.4);
        return s + rect(0, 0, 3, h, st(sw * 0.8), 0.5) + rect(w - 3, 0, 3, h, st(sw * 0.8), 0.5);
      }
      case 'rope': {
        const r = Math.min(h / 2, 6);
        const post = (x) => circ(x, h / 2, r, st(sw)) + circ(x, h / 2, r * 0.3, st(sw * 0.7));
        return area + path(`M ${f(r)} ${f(h / 2)} Q ${f(w / 2)} ${f(h * 0.78)} ${f(w - r)} ${f(h / 2)}`, ln(sw * 1.6)) + post(r) + post(w - r);
      }
      default: {
        const xs = w > 60 ? [0.22, 0.78] : [0.5];
        return area + rect(0, h - t, w, t, st(sw)) + xs.map((x) => brace(w * x, h - t)).join('');
      }
    }
  };

  A.rug = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw * 0.7)) + rect(4, 4, w - 8, h - 8, ln(sw * 0.3)) + rect(8, 8, w - 16, h - 16, ln(sw * 0.3));
    for (let y = 2; y < h; y += 3) s += line(0, y, -2.5, y, ln(sw * 0.3)) + line(w, y, w + 2.5, y, ln(sw * 0.3));
    return s;
  };
  A.lamp = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = circ(w / 2, h / 2, r * 0.6, st(sw)) + circ(w / 2, h / 2, r * 0.2, st(sw * 0.5));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += line(w / 2 + Math.cos(a) * r * 0.72, h / 2 + Math.sin(a) * r * 0.72, w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, ln(sw * 0.5)); }
    return s;
  };
  A.plant = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = circ(w / 2, h / 2, r * 0.45, st(sw));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; s += ell(w / 2 + Math.cos(a) * r * 0.6, h / 2 + Math.sin(a) * r * 0.6, r * 0.32, r * 0.2, st(sw * 0.5)).replace('/>', ` transform="rotate(${f((a * 180) / Math.PI)} ${f(w / 2 + Math.cos(a) * r * 0.6)} ${f(h / 2 + Math.sin(a) * r * 0.6)})"/>`); }
    return s;
  };
  A.musicstand = (w, h, sw) => {
    let s = '';
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 3; s += line(w / 2, h * 0.6, w / 2 + Math.cos(a) * w * 0.3, h * 0.6 + Math.sin(a) * w * 0.3, ln(sw * 0.7)); }
    s += rect(0, h * 0.2, w, h * 0.16, st(sw), 0.5) + circ(w / 2, h * 0.6, Math.min(w, h) * 0.05, st(sw * 0.5, INK));
    return s;
  };
  A.lectern = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 1) + rect(w * 0.08, h * 0.1, w * 0.84, h * 0.55, st(sw * 0.6), 0.5) + line(w * 0.08, h * 0.65, w * 0.92, h * 0.65, ln(sw));
    if (o.label) s += fitText(w / 2, h * 0.82, o.label, w * 0.7, h * 0.25);
    return s;
  };
  A.choir = (w, h, sw, o) => {
    const tiers = o.tiers || 3;
    let s = '';
    for (let i = 0; i < tiers; i++) {
      const r1 = h - (h * i) / tiers, r2 = h - (h * (i + 1)) / tiers;
      const k = w / 2 / h;
      s += path(`M ${f(w / 2 - r1 * k)} ${f(h)} A ${f(r1 * k)} ${f(r1)} 0 0 1 ${f(w / 2 + r1 * k)} ${f(h)} L ${f(w / 2 + r2 * k)} ${f(h)} ${r2 > 0.1 ? `A ${f(r2 * k)} ${f(r2)} 0 0 0 ${f(w / 2 - r2 * k)} ${f(h)}` : ''} Z`, st(sw));
    }
    // arcs open toward the audience: flip so the curve bows upstage
    return `<g transform="translate(0 ${f(h)}) scale(1 -1) translate(0 ${f(-h)})">${s}</g>`.replace(/translate\(0 [^)]+\) scale\(1 -1\) translate\(0 [^)]+\)/, `matrix(1 0 0 -1 0 ${f(h)})`);
  };

  A.cdj = (w, h, sw) => rect(0, 0, w, h, st(sw), 1) + circ(w / 2, h * 0.6, Math.min(w, h) * 0.3, st(sw * 0.8)) + circ(w / 2, h * 0.6, Math.min(w, h) * 0.08, ln(sw * 0.4)) + rect(w * 0.25, h * 0.06, w * 0.5, h * 0.16, st(sw * 0.5), 0.3);
  A.turntable = (w, h, sw) => rect(0, 0, w, h, st(sw), 1) + circ(w * 0.42, h / 2, Math.min(w, h) * 0.42, st(sw * 0.8)) + circ(w * 0.42, h / 2, Math.min(w, h) * 0.06, ln(sw * 0.4)) + line(w * 0.9, h * 0.15, w * 0.62, h * 0.65, ln(sw * 0.9)) + circ(w * 0.9, h * 0.15, Math.min(w, h) * 0.05, st(sw * 0.5));
  A.mixer = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    const n = o.ch || Math.max(2, Math.round(w / 1.6));
    for (let i = 0; i < n; i++) {
      const x = w * 0.08 + ((w * 0.84) * (i + 0.5)) / n;
      for (let k = 0; k < 3; k++) s += circ(x, h * (0.12 + k * 0.1), Math.min(w / n / 3.2, h * 0.04), ln(sw * 0.3));
      s += line(x, h * 0.5, x, h * 0.9, ln(sw * 0.3)) + rect(x - Math.min(w / n / 3, 0.8), h * 0.66, Math.min(w / n / 1.5, 1.6), h * 0.06, st(sw * 0.3, INK));
    }
    return s;
  };
  A.laptop = (w, h, sw) => rect(0, 0, w, h * 0.45, st(sw), 0.5) + rect(0, h * 0.45, w, h * 0.55, st(sw), 0.5) + rect(w * 0.06, h * 0.52, w * 0.88, h * 0.26, ln(sw * 0.3)) + rect(w * 0.36, h * 0.82, w * 0.28, h * 0.12, ln(sw * 0.3));
  A.tablet = (w, h, sw) => rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.1) + rect(w * 0.08, h * 0.08, w * 0.84, h * 0.84, ln(sw * 0.4), 0.3);
  A.stagebox = (w, h, sw, o) => {
    // a stage box from above: side cheeks, XLR inputs and returns, the gland at one end
    const n = o.ch || (o.cols || 8) * (o.rows || 2);
    const { cols, rows, ret } = SP.stageBox ? SP.stageBox(n) : { cols: 4, rows: 4, ret: 0 };
    let s = rect(0, 0, w, h, st(sw), 0.5) + line(0, h * 0.07, w, h * 0.07, ln(sw * 0.5)) + line(0, h * 0.93, w, h * 0.93, ln(sw * 0.5));
    s += rect(-w * 0.07, h * 0.42, w * 0.07, h * 0.16, st(sw * 0.6, INK));
    const lab = w * 0.14, all = cols + ret, cx = (w - lab - w * 0.02) / all, cz = (h * 0.84) / rows;
    // the box colour on its cheeks and label strip, as the cable runs are read by it
    if (/^#[0-9a-f]{6}$/i.test(o.stripe || '') && o.stripe.toLowerCase() !== '#1a1a1c') {
      s += [[0, 0, w, h * 0.07], [0, h * 0.93, w, h * 0.07], [0, h * 0.07, lab * 0.8, h * 0.86]].map((r) => rect(...r, st(sw * 0.5, o.stripe))).join('');
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < all; c++) {
      if (c < cols && r * cols + c >= n) continue;
      const x = lab + cx * (c + 0.5), y = h * 0.08 + cz * (r + 0.5), R = Math.min(cx, cz) * 0.36;
      s += circ(x, y, R, st(sw * 0.4));
      if (c >= cols) s += circ(x, y, R * 0.45, st(sw * 0.3, INK));
    }
    return s;
  };
  A.screen = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 0.5) + rect(w * 0.01, h * 0.25, w * 0.98, h * 0.5, st(sw * 0.3, '#eee'));
    s += fitText(w / 2, h / 2, o.label || 'SCREEN', w * 0.5, h * 0.8);
    return s;
  };
  A.ledwall = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw));
    const n = Math.max(2, Math.round(w / 20));
    for (let i = 1; i < n; i++) s += line((w * i) / n, 0, (w * i) / n, h, ln(sw * 0.4));
    s += fitText(w / 2, h / 2, 'LED WALL', w * 0.4, h * 0.7);
    return s;
  };
  A.tv = (w, h, sw, o) => {
    let s = poly([[w * 0.1, h * 0.95], [w * 0.5, h * 0.55], [w * 0.9, h * 0.95]], ln(sw * 0.8));
    s += rect(0, h * 0.3, w, h * 0.22, st(sw), 0.5);
    s += fitText(w / 2, h * 0.41, o.label || 'TV', w * 0.6, h * 0.2);
    return s;
  };
  A.projector = (w, h, sw) => rect(0, 0, w, h, st(sw), 1) + circ(w * 0.3, h * 0.82, Math.min(w, h) * 0.16, st(sw * 0.8)) + circ(w * 0.3, h * 0.82, Math.min(w, h) * 0.08, ln(sw * 0.4)) + line(w * 0.55, h * 0.3, w * 0.9, h * 0.3, ln(sw * 0.4)) + line(w * 0.55, h * 0.45, w * 0.9, h * 0.45, ln(sw * 0.4));
  A.camera = (w, h, sw) => {
    let s = '';
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 3; s += line(w / 2, h / 2, w / 2 + Math.cos(a) * w * 0.46, h / 2 + Math.sin(a) * h * 0.46, ln(sw)); }
    s += rect(w * 0.35, h * 0.25, w * 0.3, h * 0.45, st(sw), 1) + rect(w * 0.4, h * 0.7, w * 0.2, h * 0.18, st(sw * 0.8), 0.5);
    return s;
  };
  A.confidence = (w, h, sw) => poly([[0, 0], [w, 0], [w * 0.95, h], [w * 0.05, h]], st(sw)) + rect(w * 0.06, h * 0.1, w * 0.88, h * 0.5, st(sw * 0.4, '#eee')) + fitText(w / 2, h * 0.8, 'MON', w * 0.4, h * 0.3);

  A.congas = (w, h, sw, o) => {
    const n = o.n || 2;
    let s = '';
    const r = Math.min(w / n / 2, h / 2);
    for (let i = 0; i < n; i++) {
      const rr = r * (1 - i * 0.08);
      const cx = r + ((w - 2 * r) * i) / Math.max(n - 1, 1);
      s += circ(cx, h / 2, rr, st(sw)) + circ(cx, h / 2, rr * 0.82, ln(sw * 0.4));
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; s += circ(cx + Math.cos(a) * rr * 0.91, h / 2 + Math.sin(a) * rr * 0.91, rr * 0.05, st(sw * 0.3, INK)); }
    }
    return s;
  };
  A.bongos = (w, h, sw) => circ(h / 2, h / 2, h / 2, st(sw)) + circ(w - h * 0.42, h / 2, h * 0.42, st(sw)) + rect(h * 0.9, h * 0.38, w - h * 1.7, h * 0.24, st(sw * 0.7)) + circ(h / 2, h / 2, h * 0.38, ln(sw * 0.3)) + circ(w - h * 0.42, h / 2, h * 0.31, ln(sw * 0.3));
  A.cajon = (w, h, sw) => rect(0, 0, w, h, st(sw), 0.8) + rect(w * 0.06, h * 0.06, w * 0.88, h * 0.88, ln(sw * 0.3), 0.5) + line(0, h * 0.94, w, h * 0.94, ln(sw));
  A.timpani = (w, h, sw) => drumShell(w / 2, h / 2, Math.min(w, h) / 2 * 0.92, sw) + rect(w * 0.44, h * 0.9, w * 0.12, h * 0.1, st(sw * 0.6));
  A.mallets = (w, h, sw, o) => {
    let s = poly([[0, 0], [w, h * 0.25], [w, h * 0.75], [0, h]], st(sw));
    const n = o.bars || Math.round(w / 2.2);
    for (let i = 0; i < n; i++) {
      const x = w * 0.03 + ((w * 0.94) * (i + 0.5)) / n;
      const len = h * (0.92 - (0.42 * i) / n);
      const bw = Math.max(((w * 0.94) / n) * 0.7, 0.2);
      s += rect(x - bw / 2, h / 2 - len / 2, bw, len, st(sw * 0.3));
    }
    return s;
  };
  A.gong = (w, h, sw) => rect(0, 0, w, h, ln(sw)) + rect(w * 0.02, h * 0.3, w * 0.96, h * 0.4, ln(sw * 0.5)) + ell(w / 2, h / 2, w * 0.4, h * 0.12, st(sw)) + rect(0, 0, w * 0.06, h, st(sw)) + rect(w * 0.94, 0, w * 0.06, h, st(sw));
  A.chimes = (w, h, sw) => {
    let s = rect(0, 0, w, h, ln(sw)) + rect(w * 0.02, h * 0.3, w * 0.96, h * 0.12, st(sw * 0.6));
    const n = 18;
    for (let i = 0; i < n; i++) s += circ(w * 0.06 + ((w * 0.88) * i) / (n - 1), h * 0.36, Math.min(w / n / 2.6, h * 0.05), st(sw * 0.4));
    return s;
  };
  A.tambourine = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = circ(w / 2, h / 2, r * 0.95, st(sw)) + circ(w / 2, h / 2, r * 0.72, ln(sw * 0.4));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; s += rect(w / 2 + Math.cos(a) * r * 0.84 - r * 0.08, h / 2 + Math.sin(a) * r * 0.84 - r * 0.08, r * 0.16, r * 0.16, st(sw * 0.3, INK)); }
    return s;
  };
  A.djembe = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    let s = circ(w / 2, h / 2, r * 0.95, st(sw)) + circ(w / 2, h / 2, r * 0.8, ln(sw * 0.4));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += line(w / 2 + Math.cos(a) * r * 0.8, h / 2 + Math.sin(a) * r * 0.8, w / 2 + Math.cos(a + 0.26) * r * 0.95, h / 2 + Math.sin(a + 0.26) * r * 0.95, ln(sw * 0.3)); }
    return s;
  };
  A.harp = (w, h, sw) => poly([[w * 0.1, h * 0.9], [w * 0.9, h * 0.05], [w * 0.95, h * 0.95]], st(sw)) + line(w * 0.3, h * 0.7, w * 0.8, h * 0.9, ln(sw * 0.3)) + line(w * 0.55, h * 0.45, w * 0.86, h * 0.55, ln(sw * 0.3)) + rect(w * 0.7, h * 0.8, w * 0.3, h * 0.2, st(sw), 1);
  A.sax = (w, h, sw) => {
    let s = '';
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 3; s += line(w / 2, h / 2, w / 2 + Math.cos(a) * w * 0.45, h / 2 + Math.sin(a) * h * 0.45, ln(sw * 0.7)); }
    s += path(`M ${f(w * 0.35)} ${f(h * 0.1)} C ${f(w * 0.3)} ${f(h * 0.6)} ${f(w * 0.4)} ${f(h * 0.85)} ${f(w * 0.6)} ${f(h * 0.8)} C ${f(w * 0.75)} ${f(h * 0.75)} ${f(w * 0.75)} ${f(h * 0.55)} ${f(w * 0.7)} ${f(h * 0.45)}`, ln(sw * 1.6));
    s += circ(w * 0.7, h * 0.42, Math.min(w, h) * 0.14, st(sw));
    return s;
  };
  A.brass = (w, h, sw, o) => {
    let s = circ(w / 2, h - w / 2, w / 2 * 0.95, st(sw)) + circ(w / 2, h - w / 2, w * 0.2, ln(sw * 0.4));
    s += line(w / 2, 0, w / 2, h - w, ln(sw * 1.2));
    if (o.slide) s += rect(w * 0.35, h * 0.05, w * 0.3, h * 0.5, ln(sw * 0.7));
    else s += rect(w * 0.38, h * 0.3, w * 0.24, h * 0.18, st(sw * 0.7), 0.4);
    return s;
  };
  A.horn = (w, h, sw) => {
    const r = Math.min(w, h) / 2;
    return circ(w / 2, h / 2, r * 0.95, st(sw)) + circ(w / 2, h / 2, r * 0.6, ln(sw * 0.6)) + circ(w / 2, h / 2, r * 0.3, ln(sw * 0.4));
  };
  A.woodwind = (w, h, sw) => {
    let s = rect(w * 0.3, 0, w * 0.4, h, st(sw), w * 0.2);
    for (let i = 1; i < 7; i++) s += circ(w / 2, (h * i) / 8, w * 0.12, st(sw * 0.3, INK));
    return s;
  };
  A.accordion = (w, h, sw) => {
    let s = rect(0, 0, w * 0.22, h, st(sw), 0.5) + rect(w * 0.78, 0, w * 0.22, h, st(sw), 0.5);
    for (let i = 0; i < 8; i++) s += line(w * 0.22 + (w * 0.56 * i) / 7, h * 0.1, w * 0.22 + (w * 0.56 * (i + 0.5)) / 7, h * 0.9, ln(sw * 0.5));
    s += line(w * 0.22, h * 0.05, w * 0.78, h * 0.05, ln(sw * 0.6)) + line(w * 0.22, h * 0.95, w * 0.78, h * 0.95, ln(sw * 0.6));
    return s;
  };

  A.extinguisher = (w, h, sw) => circ(w / 2, h / 2, Math.min(w, h) / 2 * 0.9, st(sw)) + fitText(w / 2, h / 2, 'FE', w * 0.6, h * 0.6);
  A.firstaid = (w, h, sw) => rect(0, 0, w, h, st(sw), 1) + rect(w * 0.42, h * 0.18, w * 0.16, h * 0.64, st(sw * 0.2, INK)) + rect(w / 2 - h * 0.32, h * 0.42, h * 0.64, h * 0.16, st(sw * 0.2, INK));
  A.exit = (w, h, sw) => rect(0, 0, w, h, st(sw), 0.5) + fitText(w / 2, h / 2, 'EXIT', w * 0.8, h * 0.9);
  A.cableramp = (w, h, sw) => {
    let s = poly([[0, 0], [w, 0], [w, h], [0, h]], st(sw));
    for (let i = 1; i < 5; i++) s += line((w * i) / 5, 0, (w * i) / 5, h, ln(sw * 0.4));
    s += line(0, h * 0.2, w, h * 0.2, ln(sw * 0.3)) + line(0, h * 0.8, w, h * 0.8, ln(sw * 0.3));
    return s;
  };
  A.cable = (w, h, sw) => path(`M 0 ${f(h / 2)} C ${f(w * 0.25)} 0 ${f(w * 0.5)} ${f(h)} ${f(w * 0.75)} ${f(h * 0.3)} S ${f(w)} ${f(h / 2)} ${f(w)} ${f(h / 2)}`, ln(sw * 0.8)) + circ(0, h / 2, sw * 1.4, st(sw * 0.4, INK)) + circ(w, h / 2, sw * 1.4, st(sw * 0.4, INK));
  A.sandbag = (w, h, sw) => rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.4) + line(w * 0.2, h / 2, w * 0.8, h / 2, ln(sw * 0.3));
  A.number = (w, h, sw, o) => circ(w / 2, h / 2, Math.min(w, h) / 2 * 0.95, st(sw * 1.2)) + fitText(w / 2, h / 2 + Math.min(w, h) * 0.02, o.text || '1', w * 0.8, h * 1.6, 999);
  A.arrow = (w, h, sw) => poly([[0, h * 0.35], [w * 0.65, h * 0.35], [w * 0.65, 0], [w, h / 2], [w * 0.65, h], [w * 0.65, h * 0.65], [0, h * 0.65]], st(sw * 0.8));
  A.power = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.12);
    const n = o.outlets || 4;
    const cols = n > 2 ? 2 : n, rows = Math.ceil(n / cols);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cx = (w * (c + 0.5)) / cols, cy = h * 0.3 + ((h * 0.65) * (r + 0.5)) / rows;
      const rr = Math.min(w / cols, (h * 0.65) / rows) * 0.32;
      s += circ(cx, cy, rr, st(sw * 0.4)) + line(cx - rr * 0.35, cy - rr * 0.3, cx - rr * 0.35, cy + rr * 0.2, ln(sw * 0.4)) + line(cx + rr * 0.35, cy - rr * 0.3, cx + rr * 0.35, cy + rr * 0.2, ln(sw * 0.4));
    }
    s += fitText(w / 2, h * 0.14, o.label || 'AC', w * 0.9, h * 0.22);
    return s;
  };
  A.powerstrip = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.3);
    const n = o.outlets || 6;
    for (let i = 0; i < n; i++) s += circ(w * 0.18 + ((w * 0.78) * (i + 0.5)) / n, h / 2, Math.min(h * 0.3, (w * 0.78) / n / 2.5), st(sw * 0.4));
    s += fitText(w * 0.09, h / 2, 'AC', w * 0.12, h * 0.8);
    return s;
  };
  A.di = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), Math.min(w, h) * 0.12);
    s += circ(w * 0.3, h * 0.12, Math.min(w, h) * 0.08, st(sw * 0.4)) + circ(w * 0.7, h * 0.12, Math.min(w, h) * 0.08, st(sw * 0.4));
    if (o.stereo) s += circ(w * 0.3, h * 0.88, Math.min(w, h) * 0.08, st(sw * 0.4)) + circ(w * 0.7, h * 0.88, Math.min(w, h) * 0.08, st(sw * 0.4));
    else s += circ(w * 0.5, h * 0.88, Math.min(w, h) * 0.08, st(sw * 0.4));
    s += fitText(w / 2, h / 2, o.label || 'DI', w * 0.8, h * 0.5);
    return s;
  };

  // Text and area are drawn specially by the renderer, but give them art for thumbnails.
  // o.chip puts the words on a white tag, so they read over a black riser too
  A.text = (w, h, sw, o) => {
    const t = o.text || 'Text';
    const words = fitText(w / 2, h / 2, t, w, h * 2, 999, o.textColor);
    if (!o.chip) return words;
    const size = Math.min(h * 0.84, (w * 1.7) / Math.max(String(t).length, 1));
    const cw = String(t).length * size * 0.6 + size * 0.8, ch = size * 1.45;
    return `<rect x="${f(w / 2 - cw / 2)}" y="${f(h / 2 - ch / 2)}" width="${f(cw)}" height="${f(ch)}" rx="${f(size * 0.35)}" fill="#fff" fill-opacity="0.92" stroke="#999" stroke-width="${f(sw * 0.4)}"/>` + words;
  };
  // Warning tape: black and yellow diagonal stripes over the whole box.
  function hazardStripes(w, h, band) {
    let s = `<rect x="0" y="0" width="${f(w)}" height="${f(h)}" fill="#f5c400"/>`;
    for (let x = -h; x < w + h; x += band * 2) {
      s += `<path d="M ${f(x)} 0 L ${f(x + h)} ${f(h)}" stroke="#111" stroke-width="${f(band)}" fill="none"/>`;
    }
    return s;
  }
  // Area: an outlined box with an optional fill colour, a label in its own colour,
  // and a warning pattern. o.hazard 'border' = tape round the edge, 'fill' = whole box.
  A.area = (w, h, sw, o) => {
    const ink = o.textColor || INK;
    const fillCol = o.fill && o.fill !== 'none' ? o.fill : null;
    const hz = o.hazard === 'border' || o.hazard === 'fill';
    let s = '';
    if (hz) {
      const tape = o.hazard === 'fill' ? 0 : Math.max(sw * 3, Math.min(w, h) * 0.12);
      const id = `hz${Math.round(w * 10)}_${Math.round(h * 10)}_${tape > 0 ? 'b' : 'f'}_${Math.round(tape * 10)}`;
      const frame = tape > 0
        ? `M0 0 H${f(w)} V${f(h)} H0 Z M${f(tape)} ${f(tape)} V${f(h - tape)} H${f(w - tape)} V${f(tape)} Z`
        : `M0 0 H${f(w)} V${f(h)} H0 Z`;
      s += `<defs><clipPath id="${id}"><path d="${frame}" clip-rule="evenodd"/></clipPath></defs>`;
      s += `<g clip-path="url(#${id})">${hazardStripes(w, h, Math.max(sw * 2, Math.min(w, h) * 0.06))}</g>`;
      if (tape > 0 && fillCol) s += `<rect x="${f(tape)}" y="${f(tape)}" width="${f(w - 2 * tape)}" height="${f(h - 2 * tape)}" fill="${fillCol}"/>`;
      s += rect(0, 0, w, h, st(sw, 'none'), 0);
    } else {
      if (fillCol) s += `<rect x="0" y="0" width="${f(w)}" height="${f(h)}" fill="${fillCol}"/>`;
      s += rect(0, 0, w, h, st(sw * 0.8, 'none').replace('stroke-linecap="round"', `stroke-dasharray="${f(sw * 5)} ${f(sw * 3)}"`), 2);
    }
    if (o.text) {
      const tw = w * 0.8, th = h * 0.4;
      const size = Math.min(14, th * 0.42, (tw * 1.7) / Math.max(String(o.text).length, 1));
      if (size > 0.6) {
        if (hz) {
          // text sits on a white chip so it reads over the tape
          const cw = String(o.text).length * size * 0.62 + size * 1.2, ch = size * 1.6;
          s += `<rect x="${f(w / 2 - cw / 2)}" y="${f(h / 2 - ch / 2)}" width="${f(cw)}" height="${f(ch)}" rx="${f(size * 0.3)}" fill="#fff" stroke="#111" stroke-width="${f(sw * 0.6)}"/>`;
        }
        s += text(w / 2, h / 2, o.text, size, { bold: true, fill: ink });
      }
    }
    return s;
  };

  // A simplified drawing made from a model's own parts (SP.models.planShapes),
  // lowest first, so what is on top covers what is under it.
  function planParts(shapes, sw) {
    const dot = (p, r) => circ(p[0], p[1], r, st(sw * 0.4, INK));
    // a tilted circle seen from above, scaled by k: from two of its radii
    const oval = (p, k, s) => {
      const [ux, uy] = p.u, [vx, vy] = p.v;
      const xx = ux * ux + vx * vx, yy = uy * uy + vy * vy, xy = ux * uy + vx * vy;
      const mid = (xx + yy) / 2, d = Math.hypot((xx - yy) / 2, xy);
      const rx = Math.sqrt(mid + d) * k, ry = Math.sqrt(Math.max(mid - d, 0)) * k;
      if (rx - ry < 0.05) return circ(p.c[0], p.c[1], rx, s);
      const deg = (Math.atan2(2 * xy, xx - yy) / 2) * (180 / Math.PI);
      return `<ellipse cx="${f(p.c[0])}" cy="${f(p.c[1])}" rx="${f(rx)}" ry="${f(Math.max(ry, 0.05))}" transform="rotate(${f(deg)} ${f(p.c[0])} ${f(p.c[1])})"${s}/>`;
    };
    const on = (p, a, k) => [p.c[0] + (p.u[0] * Math.cos(a) + p.v[0] * Math.sin(a)) * k, p.c[1] + (p.u[1] * Math.cos(a) + p.v[1] * Math.sin(a)) * k];
    return shapes.map((p) => {
      switch (p.k) {
        case 'drum': {
          let s = oval(p, 1, st(sw)) + oval(p, 0.86, ln(sw * 0.45));
          for (let i = 0; i < p.lugs; i++) s += dot(on(p, ((i + 0.5) / p.lugs) * Math.PI * 2, 1.04), sw * 0.45);
          return s;
        }
        case 'cym':
          return oval(p, 1, st(sw * 0.7)) + oval(p, 0.62, ln(sw * 0.3)) + (p.china ? oval(p, 0.84, ln(sw * 0.3)) : '') + oval(p, p.bell, st(sw * 0.5)) + dot(p.c, sw * 0.4);
        case 'seat':
          // filled, so the stool never reads as another drum
          return oval(p, 1, st(sw, '#3a3a3a'));
        case 'kick': {
          const [ax, ay] = p.a, [bx, by] = p.b;
          const len = Math.hypot(bx - ax, by - ay) || 1;
          const nx = (-(by - ay) / len) * p.r, ny = ((bx - ax) / len) * p.r;
          const pt = (t, k) => [ax + (bx - ax) * t + nx * k, ay + (by - ay) * t + ny * k];
          let s = poly([pt(0, 1), pt(1, 1), pt(1, -1), pt(0, -1)], st(sw));
          const hoop = p.hoops ? 0.09 : 0.14;
          [hoop, 1 - hoop].forEach((t) => (s += line(...pt(t, 1), ...pt(t, -1), ln(sw * 0.7))));
          [-0.7, -0.3, 0.3, 0.7].forEach((k) => (s += line(...pt(hoop, k), ...pt(1 - hoop, k), ln(sw * 0.3))));
          return s;
        }
        case 'box':
          return poly(p.pts, st(sw * 0.6));
        case 'foot':
          return dot(p.c, sw * 0.8);
        case 'tube':
          return line(...p.a, ...p.b, ln(Math.max(sw * 1.8, 1.2)));
        default:
          return line(...p.a, ...p.b, ln(sw * (p.k === 'leg' ? 0.9 : 0.7)));
      }
    }).join('');
  }

  SP.art = A;
  SP.artUtil = {
    planParts,
    swFor, fitText, text, esc, f, np, INK, st, ln, rect, circ, ell, line, path, poly, pline,
    guitarLike, drumShell, cymbal, kick, personTop, wedgeTop, speakerTop, ampTop, keyboardTop, micStand, trussStraight, skirtLine,
  };

  // Draw a library-style item at its size. Returns an SVG string of the art.
  SP.drawArt = function (kind, w, h, opts = {}) {
    const fn = A[kind] || A.box;
    return fn(w, h, opts.sw || swFor(w, h), opts);
  };
})();
