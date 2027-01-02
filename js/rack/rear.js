/*
 * The backs of the rack units, for the builder's rear view and the 3D rack:
 * the chassis inside the rails, its connectors, power inlet and vents, laid
 * out the way that kind of unit usually is. Drawn with the front painter, in
 * inches. Original artwork only.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const PI = Math.PI;
  const UH = 1.75;

  /* ----------------------------------------------------- connectors */

  const ink = '#d9dbdf';
  function label(p, t, x, y, size = 0.085) {
    if (t) p.text(t, x, y, size, ink, { font: 'cond', max: 1.3 });
  }
  // a D-series panel socket: XLR (m = male pins) with its two screws
  function xlr(p, x, y, male, t, small) {
    const s = small ? 0.8 : 1;
    p.rect(x - 0.47 * s, y - 0.56 * s, 0.94 * s, 1.12 * s, p.grad(x - 0.47, y - 0.56, x + 0.47, y + 0.56, [[0, '#dfe2e6'], [1, '#9ea2a9']]), { r: 0.14 * s });
    p.circle(x, y, 0.37 * s, '#2a2c30');
    p.circle(x, y, 0.29 * s, male ? '#111214' : '#0b0c0d');
    [[-0.11, -0.07], [0.11, -0.07], [0, 0.13]].forEach(([dx, dy]) => p.circle(x + dx * s, y + dy * s, male ? 0.045 * s : 0.038 * s, male ? '#e4e6ea' : '#4a4d52'));
    if (!male) p.rect(x - 0.08 * s, y - 0.42 * s, 0.16 * s, 0.09 * s, '#6c7077', { r: 0.02 });
    p.screw(x - 0.34 * s, y - 0.44 * s, 0.05 * s);
    p.screw(x + 0.34 * s, y + 0.44 * s, 0.05 * s);
    label(p, t, x, y + 0.7 * s);
  }
  function jack(p, x, y, t) {
    p.circle(x, y, 0.23, p.radial(x, y, 0.23, [[0, '#f2f3f5'], [0.6, '#a9adb3'], [1, '#55585d']]));
    p.circle(x, y, 0.13, '#060607');
    p.circle(x, y, 0.23, null, { stroke: '#2b2d31', sw: 0.02 });
    label(p, t, x, y + 0.42);
  }
  function iec(p, x, y, t = 'AC IN', sw = true) {
    p.rect(x - 0.55, y - 0.42, 1.1, 0.84, '#0b0b0c', { r: 0.12, stroke: '#565a60', sw: 0.025 });
    p.rect(x - 0.36, y - 0.26, 0.72, 0.52, '#1b1c1f', { r: 0.1 });
    [[-0.17, 0.02], [0.17, 0.02], [0, -0.12]].forEach(([dx, dy]) => p.rect(x + dx - 0.035, y + dy - 0.08, 0.07, 0.16, '#c9ccd1'));
    if (sw) p.rocker(x + 0.95, y, 0.34, 0.56);
    label(p, t, x, y + 0.6);
  }
  function speakon(p, x, y, t) {
    p.rect(x - 0.6, y - 0.62, 1.2, 1.24, '#141519', { r: 0.18, stroke: '#3c3f45', sw: 0.02 });
    p.circle(x, y, 0.48, p.radial(x, y, 0.48, [[0, '#2d3f73'], [0.7, '#1b274a'], [1, '#0d1326']]));
    p.circle(x, y, 0.33, '#0b0d14');
    p.circle(x, y, 0.17, '#1b2545', { stroke: '#4863ad', sw: 0.03 });
    [0, 1, 2, 3].forEach((k) => { const a = (k * PI) / 2 + PI / 4; p.circle(x + Math.cos(a) * 0.25, y + Math.sin(a) * 0.25, 0.04, '#9aa0aa'); });
    p.screw(x - 0.47, y - 0.49, 0.06);
    p.screw(x + 0.47, y + 0.49, 0.06);
    label(p, t, x, y + 0.77);
  }
  function powercon(p, x, y, col = '#2b64b8', t = 'MAINS') {
    p.circle(x, y, 0.62, '#1a1b1f', { stroke: '#4a4e55', sw: 0.03 });
    p.circle(x, y, 0.45, p.radial(x, y, 0.45, [[0, col], [1, '#10223f']]));
    p.circle(x, y, 0.26, '#0a0c12');
    [[-0.11, 0], [0.11, 0], [0, -0.12]].forEach(([dx, dy]) => p.rect(x + dx - 0.03, y + dy - 0.05, 0.06, 0.1, '#cfd2d8'));
    label(p, t, x, y + 0.79);
  }
  // a plug-in terminal block with n screw terminals, starting at x; returns its end
  function euro(p, x, y, n, t) {
    const w = n * 0.2 + 0.08;
    p.rect(x, y - 0.24, w, 0.48, '#121316', { r: 0.04, stroke: '#565a61', sw: 0.02 });
    for (let i = 0; i < n; i++) {
      p.screw(x + 0.14 + i * 0.2, y - 0.09, 0.065, '#c9ccd1');
      p.rect(x + 0.09 + i * 0.2, y + 0.06, 0.1, 0.11, '#000000', { stroke: '#3a3d43', sw: 0.01 });
    }
    label(p, t, x + w / 2, y + 0.45);
    return x + w;
  }
  function ethercon(p, x, y, t) {
    p.rect(x - 0.47, y - 0.56, 0.94, 1.12, p.grad(x - 0.47, y - 0.56, x + 0.47, y + 0.56, [[0, '#dfe2e6'], [1, '#9ea2a9']]), { r: 0.14 });
    p.circle(x, y, 0.37, '#17181b');
    p.rect(x - 0.22, y - 0.17, 0.44, 0.34, '#050506', { r: 0.02 });
    p.rect(x - 0.09, y - 0.24, 0.18, 0.09, '#050506');
    for (let i = 0; i < 6; i++) p.rect(x - 0.16 + i * 0.06, y + 0.05, 0.02, 0.1, '#c9a54a');
    p.screw(x - 0.34, y - 0.44, 0.05);
    p.screw(x + 0.34, y + 0.44, 0.05);
    label(p, t, x, y + 0.7);
  }
  function rj45(p, x, y, t) {
    p.rect(x - 0.3, y - 0.24, 0.6, 0.48, '#0a0a0b', { stroke: '#8f949b', sw: 0.03 });
    p.rect(x - 0.1, y - 0.32, 0.2, 0.09, '#0a0a0b');
    for (let i = 0; i < 6; i++) p.rect(x - 0.17 + i * 0.065, y + 0.06, 0.025, 0.12, '#c9a54a');
    label(p, t, x, y + 0.42);
  }
  function bnc(p, x, y, t, dy = 0.45) {
    p.circle(x, y, 0.28, p.radial(x, y, 0.28, [[0, '#f4f5f7'], [0.6, '#aeb2b8'], [1, '#60646a']]));
    p.circle(x, y, 0.18, '#e9e4d8');
    p.circle(x, y, 0.06, '#b08a3c');
    [-1, 1].forEach((s) => p.circle(x + s * 0.27, y, 0.05, '#c9ccd1'));
    label(p, t, x, y + dy);
  }
  function usb(p, x, y, t) {
    p.rect(x - 0.26, y - 0.13, 0.52, 0.26, '#c9ccd1', { r: 0.03 });
    p.rect(x - 0.2, y - 0.08, 0.4, 0.1, '#111214');
    label(p, t, x, y + 0.32);
  }
  // video sockets on a computer's back: HDMI, and DisplayPort with its cut corner
  function hdmi(p, x, y) {
    const c = p.c;
    const shape = (w, h) => { c.beginPath(); c.moveTo(x - w, y - h); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.lineTo(x + w * 0.7, y + h); c.lineTo(x - w * 0.7, y + h); c.lineTo(x - w, y); c.closePath(); };
    shape(0.33, 0.14); c.fillStyle = '#c9ccd1'; c.fill();
    shape(0.27, 0.09); c.fillStyle = '#111214'; c.fill();
  }
  function dp(p, x, y) {
    const c = p.c;
    const shape = (w, h) => { c.beginPath(); c.moveTo(x - w, y - h); c.lineTo(x + w, y - h); c.lineTo(x + w, y + h); c.lineTo(x - w * 0.6, y + h); c.lineTo(x - w, y + h * 0.1); c.closePath(); };
    shape(0.32, 0.14); c.fillStyle = '#c9ccd1'; c.fill();
    shape(0.26, 0.09); c.fillStyle = '#111214'; c.fill();
  }
  function db25(p, x, y, t, s = 1) {
    const c = p.c;
    c.beginPath();
    c.moveTo(x - 0.95 * s, y - 0.24 * s); c.lineTo(x + 0.95 * s, y - 0.24 * s); c.lineTo(x + 0.82 * s, y + 0.24 * s); c.lineTo(x - 0.82 * s, y + 0.24 * s); c.closePath();
    c.fillStyle = '#c9ccd2'; c.fill();
    p.rect(x - 0.72 * s, y - 0.13 * s, 1.44 * s, 0.26 * s, '#15171b', { r: 0.1 * s });
    for (let i = 0; i < 13; i++) p.circle(x + (-0.62 + i * 0.104) * s, y - 0.05 * s, 0.022 * s, '#c9a54a');
    for (let i = 0; i < 12; i++) p.circle(x + (-0.57 + i * 0.104) * s, y + 0.05 * s, 0.022 * s, '#c9a54a');
    [-1, 1].forEach((side) => p.circle(x + side * 1.1 * s, y, 0.09 * s, '#9aa0a8', { stroke: '#41454b', sw: 0.02 }));
    label(p, t, x, y + 0.45 * s);
  }
  function din(p, x, y, t) {
    p.circle(x, y, 0.3, '#9ea2a9');
    p.circle(x, y, 0.23, '#0e0f11');
    [-60, -30, 0, 30, 60].forEach((a) => p.circle(x + Math.sin((a * PI) / 180) * 0.14, y + Math.cos((a * PI) / 180) * 0.14 - 0.02, 0.025, '#c9ccd1'));
    label(p, t, x, y + 0.47);
  }
  function fan(p, x, y, r) {
    p.circle(x, y, r, '#08090a');
    const c = p.c;
    c.strokeStyle = '#1b1d21';
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * PI * 2;
      c.lineWidth = r * 0.24;
      c.beginPath(); c.arc(x, y, r * 0.55, a, a + 0.55); c.stroke();
    }
    c.strokeStyle = '#a7abb2'; c.lineWidth = 0.03;
    [0.28, 0.52, 0.76, 1].forEach((k) => { c.beginPath(); c.arc(x, y, r * k, 0, PI * 2); c.stroke(); });
    [0, 1, 2, 3].forEach((k) => { const a = (k * PI) / 2 + PI / 4; p.line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, '#a7abb2', 0.03); p.screw(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22, 0.06); });
    p.circle(x, y, r * 0.18, '#3a3d43');
  }
  // a mains socket on a power strip or conditioner: IEC C13
  function c13(p, x, y, t) {
    p.rect(x - 0.45, y - 0.34, 0.9, 0.68, '#0c0d0e', { r: 0.1, stroke: '#8a8e96', sw: 0.03 });
    p.rect(x - 0.33, y - 0.24, 0.66, 0.48, '#25272b', { r: 0.09 });
    [[-0.14, 0.03], [0.14, 0.03], [0, -0.11]].forEach(([dx, dy]) => p.rect(x + dx - 0.035, y + dy - 0.07, 0.07, 0.14, '#000000', { stroke: '#70747b', sw: 0.012 }));
    label(p, t, x, y + 0.5);
  }
  function lug(p, x, y) {
    p.circle(x, y, 0.14, '#c9a54a');
    p.screw(x, y, 0.09);
    label(p, '⏚', x, y + 0.34, 0.14);
  }
  function serial(p, x, y, name) {
    p.rect(x, y, 1.6, 0.55, '#e9e9e4', { r: 0.03 });
    p.text(name.slice(0, 22), x + 0.8, y + 0.15, 0.085, '#17181b', { font: 'cond', max: 1.5 });
    for (let i = 0, cx = x + 0.12; cx < x + 1.48; i++) { const bw = 0.015 + ((i * 7) % 3) * 0.014; p.rect(cx, y + 0.29, bw, 0.18, '#17181b'); cx += bw + 0.022; }
  }

  // an industrial appliance inlet (male pins in a shroud), blue 230V or red 400V
  function inlet(p, x, y, r, col, t) {
    p.circle(x, y, r, col, { stroke: '#0a1c3d', sw: 0.04 });
    p.circle(x, y, r * 0.74, 'rgba(0,0,0,0.45)');
    p.circle(x, y, r * 0.58, col === '#b3262a' ? '#7c1a1d' : '#17468c');
    const n = col === '#b3262a' ? 5 : 3;
    for (let i = 0; i < n; i++) { const a = -PI / 2 + (i / n) * PI * 2; p.circle(x + Math.cos(a) * r * 0.32, y + Math.sin(a) * r * 0.32, r * 0.09, '#d9b864'); }
    label(p, t, x, y + r + 0.16);
  }
  // the back of a round multipin: its backshell, gland and the cable leaving it
  function tail(p, x, y, r, t, floor) {
    p.rect(x - r * 0.24, y, r * 0.48, floor - y, '#1c1d20');
    p.line(x - r * 0.1, y, x - r * 0.1, floor, 'rgba(255,255,255,0.12)', 0.03);
    p.circle(x, y, r, '#8d9197', { stroke: '#3c3f45', sw: 0.04 });
    p.circle(x, y, r * 0.72, '#55595f');
    p.circle(x, y, r * 0.42, '#1c1d20', { stroke: '#2e3036', sw: 0.05 });
    label(p, t, x, y - r - 0.14);
  }

  // more sockets, for the backs laid out part by part (see `layout`)
  // a mains inlet in its flange, with the two screws beside it
  function iecFlange(p, x, y) {
    p.rect(x - 0.98, y - 0.36, 1.96, 0.72, '#b9bcc2', { r: 0.36 });
    p.rect(x - 0.62, y - 0.5, 1.24, 1.0, '#c6c9cf', { r: 0.16, stroke: '#6b6f76', sw: 0.02 });
    p.rect(x - 0.48, y - 0.34, 0.96, 0.68, '#0b0b0c', { r: 0.14 });
    [[-0.19, 0.04], [0.19, 0.04], [0, -0.13]].forEach(([dx, dy]) => p.rect(x + dx - 0.035, y + dy - 0.09, 0.07, 0.18, '#d5d8de'));
    [-0.82, 0.82].forEach((dx) => p.screw(x + dx, y, 0.09, '#c9ccd1'));
  }
  function combo(p, x, y) {
    p.circle(x, y, 0.5, '#0c0d0f', { stroke: '#41444a', sw: 0.04 });
    p.circle(x, y, 0.36, '#17181b');
    p.circle(x, y, 0.13, '#050506', { stroke: '#666a71', sw: 0.025 });
    [[-0.22, -0.08], [0.22, -0.08], [0, 0.24]].forEach(([dx, dy]) => p.circle(x + dx, y + dy, 0.045, '#050506', { stroke: '#6b6f76', sw: 0.012 }));
    p.screw(x - 0.4, y - 0.42, 0.05);
    p.screw(x + 0.4, y + 0.42, 0.05);
  }
  function nut(p, x, y, r = 0.3) {
    const c = p.c;
    c.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k * PI) / 3 + PI / 6; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath();
    c.fillStyle = '#121316'; c.fill();
    p.circle(x, y, r * 0.72, '#24262a', { stroke: '#4a4d53', sw: 0.02 });
    p.circle(x, y, r * 0.4, '#040405');
  }
  function rca(p, x, y, col = '#e9e7e2') {
    p.circle(x, y, 0.24, '#8e9298');
    p.circle(x, y, 0.18, col);
    p.circle(x, y, 0.08, '#0a0a0b');
  }
  function toslink(p, x, y, col = '#141518') {
    p.rect(x - 0.3, y - 0.34, 0.6, 0.68, '#2a2c30', { r: 0.06, stroke: '#505359', sw: 0.02 });
    p.rect(x - 0.19, y - 0.22, 0.38, 0.44, col, { r: 0.03 });
    p.rect(x - 0.09, y - 0.1, 0.18, 0.2, '#050506');
  }
  function sfp(p, x, y) {
    p.rect(x - 0.34, y - 0.26, 0.68, 0.52, '#b9bdc3', { r: 0.03 });
    p.rect(x - 0.27, y - 0.19, 0.54, 0.38, '#0a0b0c');
  }
  function mini(p, x, y, w = 1.0) {
    p.rect(x - w / 2, y - 0.14, w, 0.28, '#b9bdc3', { r: 0.1 });
    p.rect(x - w / 2 + 0.16, y - 0.07, w - 0.32, 0.14, '#141518', { r: 0.05 });
    [-1, 1].forEach((k) => p.circle(x + k * (w / 2 + 0.07), y, 0.06, '#9ea2a9', { stroke: '#41444a', sw: 0.015 }));
  }
  function db9(p, x, y) {
    p.rect(x - 0.6, y - 0.24, 1.2, 0.48, '#c9ccd2', { r: 0.12 });
    p.rect(x - 0.36, y - 0.13, 0.72, 0.26, '#15171b', { r: 0.08 });
    for (let i = 0; i < 5; i++) p.circle(x - 0.24 + i * 0.12, y - 0.045, 0.022, '#c9a54a');
    for (let i = 0; i < 4; i++) p.circle(x - 0.18 + i * 0.12, y + 0.05, 0.022, '#c9a54a');
    [-0.76, 0.76].forEach((dx) => p.circle(x + dx, y, 0.09, '#9aa0a8', { stroke: '#41454b', sw: 0.02 }));
  }
  function usbc(p, x, y) {
    p.rect(x - 0.22, y - 0.09, 0.44, 0.18, '#c9ccd1', { r: 0.09 });
    p.rect(x - 0.16, y - 0.045, 0.32, 0.09, '#111214', { r: 0.045 });
  }
  function usbb(p, x, y) {
    p.rect(x - 0.24, y - 0.24, 0.48, 0.48, '#c9ccd1', { r: 0.03 });
    p.rect(x - 0.16, y - 0.14, 0.32, 0.28, '#111214', { r: 0.05 });
  }
  function usba(p, x, y, up) {
    const w = up ? 0.26 : 0.6, h = up ? 0.62 : 0.26;
    p.rect(x - w / 2, y - h / 2, w, h, '#c9ccd1', { r: 0.03 });
    p.rect(x - w / 2 + 0.05, y - h / 2 + 0.05, w - 0.1, h - 0.1, '#111214');
    p.rect(x - w / 2 + (up ? 0.09 : 0.08), y - h / 2 + (up ? 0.1 : 0.09), up ? 0.05 : w - 0.18, up ? h - 0.2 : 0.05, '#2f62c0');
  }
  // the white stickers: a serial number with its bar code, or a warning
  function sticker(p, x, y, w, h, warn) {
    p.rect(x, y, w, h, '#e6e6e0', { r: 0.02 });
    if (warn) {
      const tri = (cx) => { const c = p.c; c.beginPath(); c.moveTo(cx, y + h * 0.12); c.lineTo(cx + h * 0.4, y + h * 0.88); c.lineTo(cx - h * 0.4, y + h * 0.88); c.closePath(); c.fillStyle = '#17181b'; c.fill(); };
      tri(x + h * 0.5); tri(x + w - h * 0.5);
      p.text('CAUTION', x + w / 2, y + h * 0.3, h * 0.2, '#17181b', { font: 'cond', max: w - h * 2 });
      for (let k = 0; k < 2; k++) p.rect(x + h, y + h * (0.56 + k * 0.2), w - h * 2, h * 0.07, '#55585e');
      return;
    }
    const tall = h > w;
    for (let i = 0, t = 0.08; t < (tall ? h : w) - 0.12; i++) {
      const bw = 0.015 + ((i * 7) % 3) * 0.012;
      if (tall) p.rect(x + w * 0.2, y + t, w * 0.6, bw, '#17181b');
      else p.rect(x + t, y + h * 0.2, bw, h * 0.6, '#17181b');
      t += bw + 0.022;
    }
  }
  /*
   * A back laid out part by part from a photo. x runs 0..1200 across the
   * chassis and y runs 0..src down it, both as the photo shows them from
   * behind. Each part is [type, x, y, ...].
   */
  // a patch of honeycomb vent holes
  function hexVents(p, x, y, w, h, r = 0.11) {
    const c = p.c, sx = r * 1.85, sy = r * 1.65;
    c.fillStyle = '#0b0c0d';
    for (let j = 0, yy = y + r; yy <= y + h - r * 0.6; j++, yy += sy) {
      for (let xx = x + r + (j % 2) * sx / 2; xx <= x + w - r * 0.6; xx += sx) {
        c.beginPath();
        for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k; c.lineTo(xx + Math.cos(a) * r * 0.86, yy + Math.sin(a) * r * 0.86); }
        c.closePath(); c.fill();
      }
    }
  }
  // the same part turned a quarter turn about its middle
  const quarter = (p, x, y, draw) => { const c = p.c; c.save(); c.translate(x, y); c.rotate(Math.PI / 2); draw(); c.restore(); };

  // mains outlets and inlets as on UPS backs: C13 (set upright), C19, C20
  function c13up(p, x, y, col = '#141518') {
    p.rect(x - 0.38, y - 0.53, 0.76, 1.06, '#2a2b2f', { r: 0.08, stroke: '#08080a', sw: 0.03 });
    const c = p.c;
    c.beginPath();
    [[-0.28, -0.45], [0.13, -0.45], [0.29, -0.29], [0.29, 0.29], [0.13, 0.45], [-0.28, 0.45]].forEach(([dx, dy], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)));
    c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#000000'; c.lineWidth = 0.025; c.stroke();
    [[-0.08, -0.22], [0.08, 0], [-0.08, 0.22]].forEach(([dx, dy]) => p.rect(x + dx - 0.11, y + dy - 0.035, 0.22, 0.07, '#050506', { r: 0.015 }));
  }
  function c19(p, x, y) {
    p.rect(x - 0.62, y - 0.52, 1.24, 1.04, '#2a2b2f', { r: 0.1, stroke: '#08080a', sw: 0.03 });
    p.rect(x - 0.48, y - 0.39, 0.96, 0.78, '#141518', { r: 0.06 });
    p.rect(x - 0.2, y - 0.24, 0.4, 0.09, '#050506');
    [-0.3, 0.21].forEach((dx) => p.rect(x + dx, y + 0.01, 0.09, 0.26, '#050506'));
  }
  function c20(p, x, y) {
    p.rect(x - 0.84, y - 0.64, 1.68, 1.28, '#b9bdc2', { r: 0.18, stroke: '#6b6f75', sw: 0.03 });
    p.rect(x - 0.6, y - 0.47, 1.2, 0.94, '#0d0d0e', { r: 0.08 });
    p.rect(x - 0.2, y - 0.25, 0.4, 0.09, '#c9ccd1');
    [-0.33, 0.24].forEach((dx) => p.rect(x + dx, y + 0.01, 0.09, 0.27, '#c9ccd1'));
    [-0.73, 0.73].forEach((dx) => p.screw(x + dx, y, 0.06, '#8b9096'));
  }
  // a push-to-reset overload button
  function breaker(p, x, y) {
    p.circle(x, y, 0.36, p.radial(x, y, 0.36, [[0, '#777b81'], [1, '#3a3d43']]));
    p.circle(x, y, 0.21, '#17181b');
    p.circle(x - 0.06, y - 0.06, 0.06, 'rgba(255,255,255,0.22)');
  }

  function layout(p, spec, x0, x1, h) {
    const kx = (x1 - x0) / 1200, ky = h / spec.src;
    const X = (v) => x0 + v * kx, Y = (v) => v * ky;
    const INK = spec.ink || ink;
    // a bare galvanised back rather than the usual dark one
    const steel = () => p.grad(0, 0, 0, h, [[0, '#dadde0'], [0.5, '#c3c7cb'], [1, '#aeb2b7']]);
    // a painted back, such as the claret units
    if (spec.col) {
      p.rect(x0, 0.04, x1 - x0, h - 0.08, p.grad(0, 0, 0, h, [[0, '#c0303a'], [0.12, spec.col], [1, '#6f0c15']]), { r: 0.05 });
      [x0 + 0.18, x1 - 0.18].forEach((x) => [0.22, h - 0.22].forEach((sy) => p.screw(x, sy, 0.09, '#b9bcc0')));
    }
    if (spec.metal && !spec.body) {
      p.rect(x0, 0.04, x1 - x0, h - 0.08, steel(), { r: 0.05 });
      [x0 + 0.18, x1 - 0.18].forEach((x) => [0.22, h - 0.22].forEach((sy) => p.screw(x, sy, 0.08, '#8b9096')));
    }
    // a box narrower than the rack: dark space either side of it
    if (spec.body) {
      p.rect(x0, 0.04, x1 - x0, h - 0.08, '#0c0d0f', { r: 0.05 });
      p.rect(X(spec.body[0]), 0.05, spec.body[1] * kx, h - 0.1, spec.metal ? steel() : p.grad(0, 0, 0, h, [[0, '#4a4d53'], [0.08, '#35373c'], [1, '#222327']]), { r: 0.05, stroke: '#55595f', sw: 0.02 });
      [spec.body[0] + 12, spec.body[0] + spec.body[1] - 12].forEach((v) => [0.2, h - 0.2].forEach((sy) => p.screw(X(v), sy, 0.07, '#9ea2a9')));
    }
    spec.parts.forEach(([type, a, b, c, d, e]) => {
      const x = X(a), y = Y(b);
      switch (type) {
        case 'text': p.text(c, x, y, (d || 5.5) * kx, e || INK, { font: 'cond', max: 6 }); break;
        case 'vtext': p.text(c, x, y, (d || 5.5) * kx, e || INK, { font: 'cond', max: 6, angle: -90 }); break;
        case 'iec': iecFlange(p, x, y); break;
        case 'inlet': iec(p, x, y, '', false); break;
        case 'rocker': p.rocker(x, y, 0.6, 0.72, '#141416'); break;
        case 'xlrf': xlr(p, x, y, false, ''); break;
        case 'xlrm': xlr(p, x, y, true, ''); break;
        case 'combo': combo(p, x, y); break;
        case 'jack': nut(p, x, y); break;
        case 'rca': rca(p, x, y, c); break;
        case 'bnc': bnc(p, x, y, ''); break;
        case 'rj45': rj45(p, x, y, ''); break;
        case 'ethercon': ethercon(p, x, y, ''); break;
        case 'db25': db25(p, x, y, '', c || 0.86); break;
        case 'db9': db9(p, x, y); break;
        case 'din': din(p, x, y, ''); break;
        case 'tos': toslink(p, x, y, c); break;
        case 'sfp': sfp(p, x, y); break;
        case 'hdmi': hdmi(p, x, y); break;
        case 'dp': dp(p, x, y); break;
        case 'mini': mini(p, x, y, (c || 68) * kx); break;
        case 'usbc': usbc(p, x, y); break;
        case 'usbb': usbb(p, x, y); break;
        case 'usba': usba(p, x, y, c); break;
        case 'led': p.led(x, y, c || '#f4c331', 0.06); break;
        case 'hole': p.circle(x, y, 0.16, '#050506', { stroke: '#6b6f76', sw: 0.04 }); break;
        case 'screw': p.screw(x, y, 0.09, '#9ea2a9'); break;
        case 'lug': lug(p, x, y); break;
        case 'sticker': sticker(p, x, y, c * kx, d * ky, false); break;
        case 'warn': sticker(p, x, y, c * kx, d * ky, true); break;
        case 'line': p.line(x, y, X(c), Y(d), spec.ink || 'rgba(225,228,232,0.6)', 0.025); break;
        case 'box': p.rect(x, y, c * kx, d * ky, null, { r: 0.08, stroke: spec.ink || 'rgba(225,228,232,0.6)', sw: 0.02 }); break;
        case 'hex': hexVents(p, x, y, c * kx, d * ky); break;
        case 'c13': c13up(p, x, y, c); break;
        case 'c19': c19(p, x, y); break;
        case 'c20': c20(p, x, y); break;
        case 'breaker': breaker(p, x, y); break;
        case 'dots': for (let yy = y; yy <= y + d * ky; yy += 0.34) for (let xx = x; xx <= x + c * kx; xx += 0.34) p.circle(xx, yy, 0.05, '#2a2c30'); break;
        case 'gnd': p.screw(x, y, 0.1, '#9ea2a9'); [[0.22, 0.22], [0.27, 0.15], [0.32, 0.08]].forEach(([dy, w]) => p.rect(x - w / 2, y + dy, w, 0.025, INK)); break;
        case 'db25v': quarter(p, x, y, () => db25(p, 0, 0, '', c || 0.86)); break;
        case 'db9v': quarter(p, x, y, () => db9(p, 0, 0)); break;
        case 'usbcv': quarter(p, x, y, () => usbc(p, 0, 0)); break;
        case 'dc': p.circle(x, y, 0.21, p.radial(x, y, 0.21, [[0, '#f0f1f3'], [0.6, '#a9adb3'], [1, '#55585d']])); p.circle(x, y, 0.12, '#0a0a0b'); p.circle(x, y, 0.035, '#c9ccd1'); break;
        case 'plate': p.rect(x, y, c * kx, d * ky, e || '#2b2d32', { r: 0.04, stroke: '#55595f', sw: 0.02 }); break;
        case 'slots': for (let k = 0; k < 3; k++) p.rect(x, y + (d * ky * k) / 3, c * kx, (d * ky) / 6, '#050506', { r: 0.03 }); break;
        // a help-page code square: c wide, white modules on the dark plate
        case 'qr': {
          const m = (c * kx) / 11;
          for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) {
            // three corner markers, each a small ring with a blank margin
            const eye = [[0, 0], [8, 0], [0, 8]].find(([u, v]) => i >= u - 1 && i <= u + 3 && j >= v - 1 && j <= v + 3);
            const du = eye ? i - eye[0] : 0, dv = eye ? j - eye[1] : 0;
            const on = eye ? du >= 0 && du < 3 && dv >= 0 && dv < 3 && !(du === 1 && dv === 1) : (i * 7 + j * 3 + i * j) % 5 < 2;
            if (on) p.rect(x + i * m, y + j * m, m * 1.04, m * 1.04, '#e4e5e1');
          }
          break;
        }
        // a small computer seen from behind, c by d, painted e; and its
        // figure-of-eight mains socket
        case 'mac': p.rect(x, y, c * kx, d * ky, p.grad(0, y, 0, y + d * ky, [[0, e[0]], [0.1, e[1]], [1, e[2]]]), { r: 0.28, stroke: '#3c3e42', sw: 0.03 }); break;
        case 'c7':
          p.rect(x - 0.38, y - 0.21, 0.76, 0.42, '#141518', { r: 0.2 });
          [-0.13, 0.13].forEach((dx) => { p.circle(x + dx, y, 0.12, '#050506', { stroke: '#4a4d53', sw: 0.02 }); p.circle(x + dx, y, 0.04, '#c9ccd1'); });
          break;
        // a knurled captive screw, big enough to turn by hand
        case 'thumb':
          p.circle(x, y, 0.25, p.radial(x - 0.05, y - 0.06, 0.3, [[0, '#f2f3f5'], [0.55, '#b4b8bf'], [1, '#61656c']]), { stroke: '#2e3035', sw: 0.04 });
          p.circle(x, y, 0.15, '#c4c7cd', { stroke: '#7d818a', sw: 0.015 });
          p.line(x - 0.09, y + 0.09, x + 0.09, y - 0.09, '#54585f', 0.045);
          break;
        case 'fan': fan(p, x, y, c * kx); break;
        case 'tbolt': {
          p.rect(x - 0.34, y - 0.44, 0.68, 0.88, '#e9e9e4', { r: 0.02 });
          const g = p.c; g.beginPath();
          [[0.06, -0.36], [-0.14, -0.04], [-0.02, -0.04], [-0.08, 0.2], [0.15, -0.14], [0.03, -0.14]].forEach(([dx, dy]) => g.lineTo(x + dx, y + dy));
          g.closePath(); g.fillStyle = '#17181b'; g.fill();
          usbc(p, x, y + 0.29);
          break;
        }
        default: break;
      }
    });
  }

  /* -------------------------------------------------------- layouts */

  const DEFAULT = { kind: 'io', ch: 2 };
  const SPEC = {
    'shelford-channel': { kind: 'strip' }, 'newton-channel': { kind: 'strip' }, '1073spx': { kind: 'strip' }, 'neve-8801': { kind: 'strip' }, vt737: { kind: 'strip' }, 'dbx-286s': { kind: 'strip' }, ta1vp: { kind: 'strip' },
    'orbit-5057': { kind: 'sum', db: 2 }, 'satellite-5059': { kind: 'sum', db: 2 }, mbc: { kind: 'digital' },
    'rmp-d8': { kind: 'multi', ch: 8, net: true }, '1073opx': { kind: 'multi', ch: 8 },
    'ua-1176': { ch: 1, terminals: true }, wa2a: { ch: 1, terminals: true }, kt2a: { ch: 1 }, wa76: { ch: 1 }, cl1b: { ch: 1 }, 'neve-2254': { ch: 1 }, p5045: { ch: 2 }, 'dbx-160a': { ch: 1 }, 'dbx-160sl': { ch: 2 }, el8x: { ch: 1 }, el8xxx: { ch: 1 }, 'mike-e': { kind: 'strip' }, comp2a: { ch: 1 }, herchild: { ch: 1 },
    'dbx-266xs': { ch: 2 }, ds201: { ch: 2 }, mdx4600: { kind: 'quad' }, c2: { ch: 2, scXlr: true }, gml8900: { ch: 2, dc: 'PSU IN' },
    lm44: { kind: 'dsp', ins: 4, outs: 4 }, lm26: { kind: 'dsp', ins: 2, outs: 6 }, lmx48: { kind: 'dsp', ins: 4, outs: 8 }, lmx88: { kind: 'dsp', ins: 8, outs: 8 }, pa2: { kind: 'dsp', ins: 2, outs: 6, plain: true },
    m7: { kind: 'fx', wc: true }, h9000: { kind: 'fx', wc: true, net: true, midi: true }, pcm96: { kind: 'fx', wc: true, midi: true }, m350: { kind: 'fx', midi: true },
    'amp-d80': { kind: 'amp', out: 4 }, 'amp-d40': { kind: 'amp', out: 4 }, 'amp-d20': { kind: 'amp', out: 4 }, 'amp-la12x': { kind: 'amp', out: 4, nl8: true }, 'amp-la8': { kind: 'amp', out: 4, nl8: true }, 'amp-la4x': { kind: 'amp', out: 4 }, 'amp-la716': { kind: 'amp', out: 2, multi: true }, 'amp-plm20000q': { kind: 'amp', out: 4 }, 'amp-x8': { kind: 'amp', out: 8 }, 'amp-x4': { kind: 'amp', out: 4 },
    'rx-ad4q': { kind: 'rx', ch: 4 }, 'rx-ad4d': { kind: 'rx', ch: 2 }, 'rx-ulxd4q': { kind: 'rx', ch: 4 }, 'rx-ulxd4d': { kind: 'rx', ch: 2 }, 'rx-emdx4': { kind: 'rx', ch: 4 },
    'iem-p10t': { kind: 'iem', ch: 2 }, 'iem-adtq': { kind: 'iem', ch: 4 }, 'iem-srg4': { kind: 'halfiem' }, spectera: { kind: 'spectera' },
    pa821b: { kind: 'combiner' }, ua845: { kind: 'distro' }, axt600: { kind: 'manager' },
    'rx-slxd4dp': { kind: 'halfrx', ch: 2 }, 'rx-slxd4': { kind: 'halfrx', ch: 1 }, 'rx-qlxd4': { kind: 'halfrx', ch: 1 }, 'rx-blx4r': { kind: 'halfrx', ch: 1 }, 'rx-emdx2': { kind: 'halfrx', ch: 2 }, 'rx-ewdem': { kind: 'halfrx', ch: 1 },
    'rx-slxd4qp': { kind: 'rx', ch: 4 }, 'rx-em6000': { kind: 'rx', ch: 2 }, 'rx-em9046': { kind: 'rx', ch: 8 }, 'rx-em2050': { kind: 'rx', ch: 2 }, 'rx-mrk980': { kind: 'wisyrx' }, 'rx-mrk16': { kind: 'wisy16' }, 'rx-mrk960': { kind: 'wisyrx' },
    'iem-p9t': { kind: 'halfiem' }, 'iem-p3t': { kind: 'halfiem' }, 'iem-adtd': { kind: 'iem', ch: 2 }, 'iem-sr2050': { kind: 'iem', ch: 2 }, 'tx-mtk982': { kind: 'wisytx' }, 'tx-mtk952': { kind: 'wisytx' },
    'rx-ulxd4': { kind: 'halfrx', ch: 1 }, 'rx-emg4': { kind: 'halfrx', ch: 1 }, asa3000: { kind: 'distro', n: 8 }, asa1: { kind: 'distro', n: 4 },
    ua844: { kind: 'distro', n: 4 }, axt630: { kind: 'distro', n: 4 }, spl2216: { kind: 'distro', n: 5 }, 'asa-ewd': { kind: 'halfdistro' },
    pa421b: { kind: 'combiner', n: 4 }, ac3200: { kind: 'combiner', n: 8 }, csi16t: { kind: 'combiner', n: 16 }, ac41: { kind: 'halfdistro', combine: true },
    ad600: { kind: 'manager' }, mat244: { kind: 'manager' }, sbrc: { kind: 'charger' }, 'chg-l6000': { kind: 'charger' },
    // L-Acoustics install amps (their terminal blocks), processor and converter
    'amp-la2xi': { kind: 'install', tb: [[3, 'IN 1'], [3, 'IN 2'], [3, 'IN 3'], [3, 'IN 4'], [3, 'LINK'], [3, 'LINK'], [4, 'OUT 1-2'], [4, 'OUT 3-4'], [10, 'GPIO'], [2, '24V']] },
    'amp-la116i': { kind: 'install', tb: [[12, 'IN / LINK / GPIO']].concat(Array.from({ length: 8 }, (_, i) => [4, `OUT ${i * 2 + 1}-${i * 2 + 2}`])) },
    'amp-la716i': { kind: 'install', rows: 2, mains: '32a', tb: [[12, 'IN / LINK / GPIO']].concat(Array.from({ length: 8 }, (_, i) => [4, `OUT ${i * 2 + 1}-${i * 2 + 2}`])) },
    'la-p1': { kind: 'p1' }, 'la-lc16d': { kind: 'lc16d' },
    'power-cond': { kind: 'outlets', n: 8 }, 'power-1u': { kind: 'outlets', n: 10, inlet: 'C20 16A IN' },
    'patch-xlr-12': { kind: 'patch', n: 12 }, 'patch-xlr-24': { kind: 'patch', n: 24 }, 'patch-rj45-8': { kind: 'patch', n: 8, type: 'rj45' }, 'patch-nl4-8': { kind: 'patch', n: 8, type: 'nl4' }, 'net-switch': { kind: 'switch' }, 'charger-shelf': { kind: 'charger' },
    'drawer-2u': { kind: 'drawer' }, 'drawer-3u': { kind: 'drawer' }, 'blank-1u': { kind: 'blank' }, 'blank-2u': { kind: 'blank' }, 'blank-3u': { kind: 'blank' }, 'vent-1u': { kind: 'blank', vents: 'louvre' }, 'vent-2u': { kind: 'blank', vents: 'louvre' }, 'perf-1u': { kind: 'blank', vents: 'perf' }, 'perf-2u': { kind: 'blank', vents: 'perf' }, 'brush-1u': { kind: 'blank', brush: true },
    'shelf-1u': { kind: 'shelf' }, 'shelf-2u': { kind: 'shelf' }, 'shelf-slide-1u': { kind: 'shelf', slides: true }, 'light-1u': { kind: 'light' }, 'fan-1u': { kind: 'fan' },
    r10: { kind: 'r10' },
    // desk I/O racks and stage boxes
    'io-sdrack': { kind: 'sdrack' }, 'io-d2': { kind: 'd2plain' }, 'io-mq': { kind: 'qplain' }, 'io-dq': { kind: 'qplain' }, 'io-drack': { kind: 'stage', psu: 2, bnc: 4, fans: 2 }, 'io-sdmini': { kind: 'sdminiback' }, 'io-sdnano': { kind: 'stage', psu: 2 },
    'io-dm0': { kind: 'dlfan', type: 'dm0', model: 'DM0' }, 'io-dm32': { kind: 'dlfan', model: 'DM32' }, 'io-dm48': { kind: 'dlfan', model: 'DM48' }, 'io-dm64': { kind: 'dlfan', model: 'DM64' },
    'io-cdm32': { kind: 'dlfan', type: 'cdm', model: 'CDM32' }, 'io-cdm48': { kind: 'dlfan', type: 'cdm', model: 'CDM48' }, 'io-cdm64': { kind: 'dlfan', type: 'cdm', model: 'CDM64' },
    'io-dx168': { kind: 'stage', psu: 1 }, 'io-dx32': { kind: 'stage', fans: 2 }, 'io-gx4816': { kind: 'stage', fans: 2 }, 'io-ar2412': { kind: 'stage', psu: 1, fans: 1 }, 'io-ar84': { kind: 'stage', psu: 1 },
    'io-rio3224': { kind: 'stage', psu: 1, net: ['PRIMARY', 'SECONDARY'], fans: 2 }, 'io-rio1608': { kind: 'stage', psu: 1, net: ['PRIMARY', 'SECONDARY'], fans: 1 }, 'io-tio1608': { kind: 'stage', psu: 1, net: ['PRIMARY', 'SECONDARY'] }, 'io-ri8': { kind: 'stage', psu: 1, net: ['PRIMARY', 'SECONDARY'] }, 'io-ro8': { kind: 'stage', psu: 1, net: ['PRIMARY', 'SECONDARY'] },
    'io-dl32': { kind: 'stage', psu: 1, net: ['AES50 A', 'AES50 B', 'ULTRANET'], midi: true, usb: true, fans: 1 }, 'io-s32': { kind: 'stage', psu: 1, net: ['AES50 A', 'AES50 B', 'ULTRANET'], midi: true, usb: true, fans: 1 },
    'io-dl16': { kind: 'stage', psu: 1, net: ['AES50 A', 'AES50 B', 'ULTRANET'], midi: true, usb: true }, 'io-s16': { kind: 'stage', psu: 1, net: ['AES50 A', 'AES50 B', 'ULTRANET'], midi: true, usb: true },
    'io-mini32': { kind: 'stage', psu: 1, net: ['MADI'], optic: 2 }, 'io-dl151': { kind: 'stagexlr', ins: 24, outs: 0 }, 'io-dl251': { kind: 'stagexlr', ins: 48, outs: 16 },
    'io-stage16': { kind: 'stage', psu: 2, net: ['AVB A', 'AVB B'], bnc: 2, fans: 2 }, 'io-stage32': { kind: 'stage', psu: 2, net: ['AVB A', 'AVB B'], bnc: 2, fans: 2 }, 'io-stage48': { kind: 'stage', psu: 2, net: ['AVB A', 'AVB B'], bnc: 2, fans: 3 }, 'io-stage64': { kind: 'stage', psu: 2, net: ['AVB A', 'AVB B'], bnc: 2, fans: 3 },
    // splits, multipins and mains
    'split-2u': { kind: 'split', way: 8 }, 'split-6u': { kind: 'split', way: 24 }, 'split-12u': { kind: 'split', way: 48 }, 'lk-5': { kind: 'tails', n: 5 }, 'ww-w4': { kind: 'tails', n: 2, per: 56 },
    'distro-strip': { kind: 'lead' }, 'distro-13a': { kind: 'mains', inlet: 'cee16' }, 'distro-true1': { kind: 'mains', inlet: 'true1' }, 'distro-16a': { kind: 'mains', inlet: 'cee16' }, 'distro-32a': { kind: 'mains', inlet: 'cee32' }, 'distro-63a': { kind: 'mains', inlet: 'cee63' },
  };
  const specFor = (unit) => {
    const id = unit.id.split(/[:~]/)[0];
    if (unit.rear) return unit.rear;
    if (SPEC[id]) return SPEC[id];
    if (/radio|in-ears/i.test(unit.group)) return { kind: 'rx', ch: 2 };
    if (/amplifiers/i.test(unit.group)) return { kind: 'amp', out: 4 };
    return { ch: unit.half ? 1 : 2 };
  };

  // evenly spread along the panel
  const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n);

  function draw(p, unit, spec) {
    const w = p.w, h = unit.u * UH;
    const half = w < 12;
    const x0 = half ? 0.25 : 0.87, x1 = w - x0;
    const kind = spec.kind || 'io';
    const y = h / 2 - 0.04;
    // The plain sides of the DiGiCo-made racks, which face the front of the
    // case (their connectors are drawn in io.js). Laid out from photos.
    if (kind === 'sdrack') {
      p.rect(x0, 0.02, x1 - x0, h - 0.04, '#17181b', { r: 0.1 });
      // the vented top, with the wiring and boards seen through the mesh
      p.rect(x0 + 0.1, 0.1, x1 - x0 - 0.2, 5.1, '#1e1f23', { r: 0.1, stroke: '#3a3d43', sw: 0.03 });
      [[2.04, 4.87], [5.96, 8.92], [9.9, 12.86], [13.95, 16.93]].forEach(([a0, b0], i) => {
        p.rect(a0, 1.16, b0 - a0, 3.34, '#0a0b0c', { r: 0.2 });
        if (i === 1 || i === 2) {
          p.rect(a0 + 0.3, 1.4, b0 - a0 - 0.6, 1.7, '#1d8347');
          for (let k = 0; k < 14; k++) p.rect(a0 + 0.5 + (k % 7) * 0.3, 1.65 + Math.floor(k / 7) * 0.8, 0.14, 0.34, '#c9b46a');
          p.rect(a0 + 0.3, 3.1, b0 - a0 - 0.6, 1.2, '#aebbb9');
          for (let k = 0; k < 16; k++) p.line(a0 + 0.42 + k * 0.14, 3.15, a0 + 0.42 + k * 0.14, 4.25, '#6c7876', 0.035);
        } else {
          p.rect(a0 + 0.55, 2.55, b0 - a0 - 1.1, 0.75, '#c9c2a2', { r: 0.06 });
          ['#c8372c', '#e0a02c', '#2f62c0', '#2aa060', '#e7e7e2', '#7a3db8', '#c8372c', '#2f62c0'].forEach((col, k) => {
            const x = a0 + 0.62 + k * 0.22;
            p.line(x, 1.3, x + (k % 3 - 1) * 0.28, 2.6, col, 0.075);
            p.line(x, 3.3, x + (k % 2 ? 0.3 : -0.25), 4.4, col, 0.075);
          });
        }
        // the honeycomb mesh over it
        for (let j = 0, yy = 1.28; yy < 4.42; j++, yy += 0.2) for (let x = a0 + 0.12 + (j % 2) * 0.115; x < b0 - 0.08; x += 0.23) p.circle(x, yy, 0.108, null, { stroke: '#232529', sw: 0.05 });
      });
      for (let x = 1.55; x < 17.6; x += 1.45) p.screw(x, 4.92, 0.07, '#7a7e85');
      p.rect(x0, 5.25, x1 - x0, 0.09, '#050506');
      // the fan on its raised plate
      p.rect(3.48, 5.95, 11.96, 5.95, '#1d1e22', { r: 0.12, stroke: '#3e4148', sw: 0.035 });
      [[3.8, 6.3], [15.1, 6.3], [3.8, 11.55], [15.1, 11.55]].forEach(([x, yy]) => p.screw(x, yy, 0.09, '#8a8e96'));
      p.rect(7.2, 6.65, 4.55, 4.55, '#0a0b0c', { r: 0.55 });
      fan(p, 9.47, 8.92, 2.0);
      p.text('DO NOT RESTRICT AIRFLOW', 9.47, 12.3, 0.16, ink);
      p.text('192 kHz', 9.5, 14.55, 0.95, '#eef0ee');
      // the temperature and power supply lamps
      p.rect(16.52, 12.92, 0.1, 0.34, ink, { r: 0.05 });
      p.circle(16.57, 13.3, 0.095, ink);
      p.led(17.05, 13.15, '#ff3b30', 0.085, false);
      [['PSU 1', 13.85], ['PSU 2', 14.3]].forEach(([t, yy]) => { p.text(t, 16.45, yy, 0.13, ink); p.led(17.05, yy, '#2fe05a', 0.085); });
      p.text('SD-Rack', 15.7, 16.35, 0.3, '#eef0ee');
      serial(p, 2.9, 15.95, 'SD-Rack');
      return;
    }
    if (kind === 'd2plain') {
      p.rect(x0, 0.02, x1 - x0, h - 0.04, '#131417', { r: 0.1 });
      // upright vent slots in groups along the top, under the seam and at the bottom
      const slots = (yy, hh) => [[2.0, 4.6], [5.4, 8.0], [8.8, 11.4], [12.2, 14.8], [15.6, 17.2]].forEach(([a0, b0]) => { for (let x = a0; x < b0; x += 0.17) p.rect(x, yy, 0.075, hh, '#020203', { r: 0.03 }); });
      slots(0.42, 0.8);
      p.rect(x0, 1.46, x1 - x0, 0.07, '#050506');
      slots(1.95, 1.05);
      [1.6, 6.4, 12.6, 17.4].forEach((x) => p.screw(x, 1.75, 0.08, '#8a8e96'));
      p.text('96 kHz', 9.5, 11.9, 0.95, '#eef0ee');
      [['PSU 1', 11.2], ['PSU 2', 11.68]].forEach(([t, yy]) => { p.text(t, 16.4, yy, 0.13, ink); p.led(16.95, yy, '#ff3b30', 0.085); });
      p.text('D2-Rack', 16.3, 13.55, 0.3, '#eef0ee');
      slots(14.45, 0.85);
      [1.6, 6.4, 12.6, 17.4].forEach((x) => p.screw(x, 14.1, 0.08, '#8a8e96'));
      return;
    }
    if (kind === 'qplain') {
      p.rect(x0, 0.02, x1 - x0, h - 0.04, '#222327', { r: 0.1 });
      // a block of vents in each corner
      [[1.9, 0.65], [11.3, 0.65], [1.9, 9.0], [11.3, 9.0]].forEach(([a0, yy]) => {
        for (let r = 0; r < 3; r++) for (let x = a0 + (r % 2) * 0.18; x < a0 + 5; x += 0.36) p.rect(x, yy + r * 0.24, 0.26, 0.13, '#030304', { r: 0.065 });
      });
      for (let k = 0; k < 8; k++) p.circle(2.2 + k * 2.1, 2.25 + (k % 3) * 0.12, 0.05, '#0b0c0d');
      p.text(unit.name.split(' ')[0], 9.5, 4.5, 0.75, '#e6e7e9');
      [['PSU A', 13.7, '#2fe05a'], ['PSU B', 14.45, '#2fe05a'], ['LINK', 15.3, '#ff9d1f']].forEach(([t, x, col]) => { p.text(t, x, 5.95, 0.11, ink); p.led(x, 6.3, col, 0.1); });
      serial(p, 2.3, 8.1, unit.name.split(' ')[0]);
      return;
    }
    // the fan end of the desk engines (their maker calls it the front), from
    // the maker's drawings
    if (kind === 'dlfan') {
      const vent = '#030304', white = '#eef0ee';
      const warn = (x, y) => ['DO NOT OBSTRUCT VENTILATION OPENINGS', 'NE PAS OBSTRUER LES OUVERTURES DE VENTILATION'].forEach((t, i) => p.text(t, x, y + i * 0.24, 0.13, ink, { font: 'cond', max: 4.6 }));
      // status lamps, then the slot for an anti-theft lock
      const lamps = (x, y, names) => names.forEach((t, i) => { p.led(x + i * 0.68, y, '#2fe05a', 0.09); p.text(t, x + i * 0.68, y + 0.32, 0.1, ink, { font: 'cond' }); });
      const lock = (x, y) => {
        p.rect(x - 0.19, y - 0.07, 0.38, 0.14, vent, { r: 0.07, stroke: '#8a8e96', sw: 0.025 });
        p.circle(x, y - 0.3, 0.07, null, { stroke: ink, sw: 0.03 });
        p.rect(x - 0.1, y - 0.3, 0.2, 0.13, ink, { r: 0.02 });
      };
      p.rect(x0, 0.02, x1 - x0, h - 0.04, '#1c1d21', { r: 0.12 });
      if (spec.type === 'cdm') {
        // columns of slots, two raised ribs, one big fan
        for (let i = 0; i < 5; i++) for (let y = 0.97 + (i % 2) * 0.56; y < h - 1.7; y += 1.12) p.rect(1.96 + i * 0.26, y, 0.1, 0.92, vent, { r: 0.05 });
        [5.32, 8.66].forEach((x) => p.rect(x, 0.92, 1.13, Math.min(h * 0.8, h - 2.2) - 0.92, p.grad(x, 0, x + 1.13, 0, [[0, '#25272c'], [0.5, '#3a3d44'], [1, '#1f2126']]), { r: 0.1, stroke: '#4a4d54', sw: 0.03 }));
        const cy = h * 0.53;
        warn(14.6, cy - 2.85);
        fan(p, 14.6, cy, 2.2);
        p.text(spec.model, 5.9, h - 1.35, 0.85, white);
        [2.2, 7.3, 11.65, 16.75].forEach((x) => p.screw(x, h - 0.32, 0.09, '#8a8e96'));
      } else if (spec.type === 'dm0') {
        const X = (v) => x0 + ((v - 24) * (x1 - x0)) / 1352, Y = (v) => (v * h) / 550;
        const slot = (v, top) => p.rect(X(v) - 0.06, Y(top), 0.12, Y(72), vent, { r: 0.06 });
        for (let v = 150; v <= 780; v += 31.6) slot(v, 48);
        for (let i = 0, v = 495; v <= 780; v += 15.8, i++) (i % 2 ? [104, 214, 324] : [159, 269]).forEach((top) => slot(v, top));
        for (let v = 276; v <= 780; v += 31.6) slot(v, 380);
        fan(p, X(1070), Y(222), 2.25);
        warn(X(1070), Y(440));
        lamps(X(125), Y(440), ['READY', 'PSU 1', 'PSU 2']);
        p.text(spec.model, X(255), Y(265), 0.95, white);
        lock(X(1296), Y(401));
        [101, 495, 903, 1298].forEach((v) => p.screw(X(v), Y(530), 0.1, '#8a8e96'));
      } else {
        const X = (v) => x0 + ((v - 162) * (x1 - x0)) / 1034;
        warn(X(655), h * 0.38);
        fan(p, X(953), h * 0.39, 2.2);
        lamps(X(232), h - 2.0, ['PSU 1', 'PSU 2', 'READY']);
        p.text(spec.model, X(935), h - 2.15, 0.95, white);
        lock(X(1120), h - 1.9);
        [237, 511, 845, 1120].forEach((v) => [0.95, h - 0.95].forEach((y) => p.screw(X(v), y, 0.11, '#8a8e96')));
      }
      return;
    }
    if (kind === 'sdminiback') {
      const X = (v) => x0 + ((v - 80) * (x1 - x0)) / 1039, Y = (v) => ((v - 145) * h) / 435;
      p.rect(x0, 0.03, x1 - x0, h - 0.06, '#141518', { r: 0.08 });
      [[128, 160], [415, 645], [915, 1040]].forEach(([a0, b0]) => { for (let x = X(a0); x < X(b0); x += 0.15) p.rect(x, Y(205), 0.07, Y(256) - Y(205), '#020203', { r: 0.03 }); });
      // two supplies, each with its switch and inlet
      [[215, 282, 'PSU 1'], [718, 785, 'PSU 2']].forEach(([sw, inlet, t]) => {
        p.rect(X(sw) - 0.5, Y(225) - 0.45, X(inlet) - X(sw) + 1.1, 0.9, '#08080a', { r: 0.08, stroke: '#4a4d53', sw: 0.03 });
        p.rocker(X(sw), Y(225), 0.7, 0.62, '#141416');
        iec(p, X(inlet), Y(225), '', false);
        p.text(t, X(sw), Y(272), 0.14, ink);
      });
      // the latches that hold the supplies' leads
      [365, 875].forEach((v) => {
        p.rect(X(v) - 0.16, Y(188), 0.32, Y(280) - Y(188), '#0b0b0d', { r: 0.14, stroke: '#3a3d43', sw: 0.025 });
        p.circle(X(v), Y(222), 0.11, '#2c2e33');
      });
      [[170, 320], [420, 578], [675, 830]].forEach(([a0, b0], i) => {
        p.rect(X(a0), Y(360), X(b0) - X(a0), Y(442) - Y(360), null, { stroke: '#d9dbdf', sw: 0.02 });
        (i === 1 ? ['WARNING', 'UNPLUG BOTH SUPPLY CORDS', 'TO DE-ENERGISE'] : ['WARNING', 'GROUND PIN MUST BE MAINTAINED', 'INPUT: 100-240VAC 47-63 Hz']).forEach((t, k) => p.text(t, (X(a0) + X(b0)) / 2, Y(376 + k * 26), 0.1, ink, { font: 'cond', max: X(b0) - X(a0) - 0.1 }));
      });
      serial(p, X(890), Y(505), 'SD-MINI RACK');
      [[275, 343], [560, 343], [782, 343], [1058, 343], [275, 530], [560, 530], [782, 530], [1094, 188], [1094, 305]].forEach(([a0, b0]) => p.screw(X(a0), Y(b0), 0.09, '#aeb2b8'));
      return;
    }
    if (kind === 'blank') {
      p.rect(x0, 0.02, x1 - x0, h - 0.04, p.grad(0, 0, 0, h, [[0, '#2f3135'], [1, '#1d1f22']]));
      // the bent flanges along the top and bottom
      p.line(x0, 0.08, x1, 0.08, 'rgba(255,255,255,0.14)', 0.04);
      p.line(x0, h - 0.1, x1, h - 0.1, 'rgba(0,0,0,0.6)', 0.06);
      const mid = w / 2;
      if (spec.vents === 'louvre') {
        for (let r = 0; r < unit.u; r++) [-5.9, 0, 5.9].forEach((dx) => {
          const cy = UH * (r + 0.5);
          p.rect(mid + dx - 2.15, cy - 0.36, 4.3, 0.72, '#3a3d43', { r: 0.36 });
          p.rect(mid + dx - 1.95, cy - 0.2, 3.9, 0.28, '#050506', { r: 0.14 });
        });
      } else if (spec.vents === 'perf') {
        for (let j = 0, y0 = 0.42; y0 < h - 0.38; j++, y0 += 0.22) {
          for (let x = mid - 8.2 + (j % 2) * 0.13; x < mid + 8.2; x += 0.27) p.circle(x, y0, 0.085, '#050506');
        }
      } else if (spec.vents) p.vents(x0 + 0.8, h * 0.22, x1 - x0 - 1.6, h * 0.56, { col: '#4c5058' });
      if (spec.brush) {
        const bx = (w - 13.8) / 2;
        p.rect(bx, h / 2 - 0.5, 13.8, 1, '#0b0b0d', { r: 0.5, stroke: '#4c5058', sw: 0.05 });
        for (let x = bx + 0.3; x < bx + 13.5; x += 0.08) p.line(x, h / 2 - 0.42, x, h / 2 + 0.42, p.rnd() < 0.5 ? '#2c2d31' : '#17181a', 0.03);
      }
      return;
    }
    if (kind === 'shelf') {
      // open from behind too: the side walls, the floor's back edge, and slides
      p.rect(x0, 0.02, x1 - x0, h - 0.04, '#0b0b0d');
      [x0, x1 - 0.22].forEach((x) => p.rect(x, h * 0.45, 0.22, h * 0.55 - 0.08, '#3a3d43'));
      p.rect(x0, h - 0.26, x1 - x0, 0.18, p.grad(0, h - 0.26, 0, h - 0.08, [[0, '#55595f'], [1, '#1c1d20']]));
      for (let x = x0 + 1; x < x1 - 1; x += 0.36) p.rect(x, h - 0.32, 0.14, 0.05, 'rgba(170,175,185,0.3)');
      if (spec.slides) [x0 + 0.22, x1 - 0.72].forEach((x) => p.rect(x, h * 0.35, 0.5, h * 0.3, '#aeb2b8', { r: 0.05 }));
      return;
    }
    // the chassis: folded steel with screws at the corners
    p.rect(x0, 0.04, x1 - x0, h - 0.08, p.grad(0, 0, 0, h, [[0, '#4a4d53'], [0.08, '#35373c'], [1, '#222327']]), { r: 0.05 });
    p.line(x0, 0.06, x1, 0.06, 'rgba(255,255,255,0.18)', 0.02);
    [x0 + 0.18, x1 - 0.18].forEach((x) => [0.22, h - 0.22].forEach((sy) => p.screw(x, sy, 0.08, '#9ea2a9')));
    const L = x0 + 0.4, R = x1 - 0.4;
    const tall = h > 3;
    const row = tall ? h * 0.36 : y, row2 = tall ? h * 0.72 : y;
    if (kind === 'layout') { layout(p, spec, x0, x1, h); return; }
    if (kind === 'custom') { spec.draw(p); return; } // a distro's own back panel
    if (kind === 'stage') {
      const small = h <= 3.6, line = small ? y : h * 0.18;
      let x = L + 0.5;
      (spec.net || []).forEach((t) => { ethercon(p, x, line, t); x += 1.2; });
      for (let i = 0; i < (spec.optic || 0); i++) { p.circle(x, line, 0.36, '#8e939a'); p.circle(x, line, 0.27, '#121316'); p.circle(x, line, 0.09, '#2a2d33'); label(p, i ? '' : 'OPTICAL', x, line + 0.5); x += 0.95; }
      for (let i = 0; i < (spec.bnc || 0); i++) { bnc(p, x, line, i ? '' : 'MADI / CLOCK'); x += 0.75; }
      if (spec.usb) { usb(p, x + 0.2, line, 'USB'); x += 1.1; }
      if (spec.midi) { din(p, x + 0.2, line, 'MIDI'); x += 1.1; }
      const py = small ? y : h - 0.85;
      for (let i = 0; i < (spec.psu || 0); i++) {
        const px = small ? R - 1.1 - i * 2.3 : L + 0.9 + i * 2.5;
        iec(p, px, py, spec.psu > 1 ? `PSU ${i + 1}` : 'AC IN', true);
      }
      const nf = spec.fans || 0;
      if (nf) {
        const r = small ? h * 0.3 : Math.min(1.35, h * 0.2);
        const from = small ? Math.max(x + 0.3, L + 7.4) : L + (spec.psu ? 5.6 : 1.2);
        const to = small ? R - 0.3 - (spec.psu || 0) * 2.3 : R - 0.3;
        if (to - from > nf * r * 2.5) spread(from, to, nf).forEach((fx) => fan(p, fx, small ? y : h * 0.55, r));
      }
      if (!small) serial(p, R - 2, h - 0.8, unit.name);
      return;
    }
    if (kind === 'stagexlr') {
      // the boxes whose sockets are all on the back
      const rows = Math.ceil(spec.ins / 12), outs = spec.outs || 0;
      const gap = (h - 1.3) / Math.max(rows, 2);
      for (let i = 0; i < spec.ins; i++) xlr(p, L + 0.3 + (i % 12) * 0.76, 0.5 + Math.floor(i / 12) * gap + gap * 0.2, false, '', true);
      for (let i = 0; i < outs; i++) xlr(p, L + 9.9 + (i % 8) * 0.76, 0.5 + Math.floor(i / 8) * gap + gap * 0.2, true, '', true);
      const by = h - 0.82;
      ethercon(p, R - 4.9, by, 'AES50 A');
      ethercon(p, R - 3.7, by, 'AES50 B');
      iec(p, R - 1.3, outs ? by : y, 'AC IN', true);
      label(p, 'MIC / LINE IN', L + 3, h - 0.3);
      return;
    }
    if (kind === 'split') {
      if (spec.way === 8) {
        for (let k = 0; k < 2; k++) {
          spread(L + 1.6, R, 8).forEach((x, i) => xlr(p, x, h * (k ? 0.73 : 0.28), true, '', true));
          label(p, `ISO ${k + 1}`, L + 0.6, h * (k ? 0.73 : 0.28));
        }
        return;
      }
      if (spec.way === 24) {
        spread(L, R, 4).forEach((x, i) => {
          p.rect(x - 1.55, h * 0.5 - 1.75, 3.1, 3.5, '#1c1d20', { r: 0.2, stroke: '#565a61', sw: 0.04 });
          p.circle(x, h * 0.5, 1.15, '#959aa2');
          p.circle(x, h * 0.5, 0.86, '#111215');
          for (let n = 0; n < 18; n++) { const a = (n / 18) * PI * 2; p.circle(x + Math.cos(a) * 0.62, h * 0.5 + Math.sin(a) * 0.62, 0.05, '#d0b56a'); }
          for (let n = 0; n < 10; n++) { const a = (n / 10) * PI * 2; p.circle(x + Math.cos(a) * 0.34, h * 0.5 + Math.sin(a) * 0.34, 0.05, '#d0b56a'); }
          label(p, `${i < 2 ? 'MONITORS' : 'RECORD'} ${i % 2 ? '13-24' : '1-12'}`, x, h * 0.5 + 2.05, 0.14);
        });
        return;
      }
      // the big split is closed at the back: steel, slots, earth and its plate
      for (let k = 0; k < 4; k++) p.vents(L + 0.8, h * (0.12 + k * 0.2), R - L - 1.6, h * 0.07, { col: '#4c5058' });
      lug(p, L + 1.2, h - 0.9);
      serial(p, R - 2.4, h - 1.1, unit.name);
      return;
    }
    if (kind === 'tails') {
      const n = spec.n || 5;
      spread(L + 0.2, R - 0.2, n).forEach((x, i) => tail(p, x, h * 0.46, Math.min(1.05, h * 0.3), `CH ${i * (spec.per || 12) + 1}-${(i + 1) * (spec.per || 12)}`, h - 0.04));
      return;
    }
    if (kind === 'mains') {
      const id = spec.inlet, ix = R - 1.6;
      const r = Math.min(1.15, h * 0.36);
      if (id === 'iec') iec(p, ix, y, 'INPUT 13A', false);
      else if (id === 'true1') powercon(p, ix, y, '#3a3d43', 'INPUT 16A');
      else inlet(p, ix, h > 3 ? h * 0.42 : y, r, id === 'cee63' ? '#b3262a' : '#1f5fbf', id === 'cee63' ? '63A 3PH IN' : `${id.slice(3)}A INPUT`);
      if (h > 3) {
        inlet(p, ix - 3, h * 0.42, r * 0.9, id === 'cee63' ? '#b3262a' : '#1f5fbf', 'LINK OUT');
        p.vents(L + 0.6, h * 0.2, 7, h * 0.5, { col: '#4c5058' });
      } else p.vents(L + 0.6, h * 0.25, 6, h * 0.5, { col: '#4c5058' });
      lug(p, L + 8.2, y);
      serial(p, L + 9, Math.max(0.2, y - 0.3), unit.name);
      return;
    }
    if (kind === 'drawer') {
      p.rect(x0 + 0.5, 0.3, x1 - x0 - 1, h - 0.6, '#1c1d20', { r: 0.1, stroke: '#4a4d53', sw: 0.04 });
      [x0 + 0.2, x1 - 0.55].forEach((x) => p.rect(x, y - 0.14, 0.35, 0.28, '#aeb2b8'));
      // cable gland knock-outs in the back of the drawer box
      [x0 + 3, x1 - 3].forEach((x) => p.circle(x, y, Math.min(0.62, h * 0.2), '#141518', { stroke: '#5c6066', sw: 0.05 }));
      return;
    }
    if (kind === 'lead') {
      // a socket strip's sockets are all on the front: the back is its lead
      p.rect(x0, 0.05, x1 - x0, h - 0.1, p.grad(0, 0, 0, h, [[0, '#35373c'], [1, '#1c1d21']]), { r: 0.04 });
      p.circle(x0 + 1.5, y, 0.34, '#0c0d0e', { stroke: '#7b7f86', sw: 0.08 });
      p.rect(x0 + 1.38, y, 0.24, h - y - 0.02, '#141416');
      lug(p, x0 + 3, y);
      serial(p, x0 + 4, y - 0.28, unit.name);
      return;
    }
    if (kind === 'light' || kind === 'fan') {
      p.rect(x0, 0.05, x1 - x0, h - 0.1, p.grad(0, 0, 0, h, [[0, '#2f3136'], [1, '#1b1c1f']]), { r: 0.04 });
      const socket = (x, t) => { p.circle(x, y, 0.24, '#101113', { stroke: '#8f949b', sw: 0.05 }); p.circle(x, y, 0.07, '#c9ccd1'); label(p, t, x, y + 0.45); };
      socket(x1 - 1.3, 'DC IN');
      if (kind === 'fan') { socket(x1 - 2.4, 'DC OUT'); socket(x1 - 3.5, 'SENSOR'); p.vents(x0 + 0.8, h * 0.25, 7, h * 0.5, { col: '#4c5058' }); }
      return;
    }
    if (kind === 'outlets') {
      spread(L + 0.2, R - 3.4, spec.n || 8).forEach((x, i) => c13(p, x, y, String(i + 1)));
      iec(p, R - 2.4, y, spec.inlet || 'INPUT 16A', false);
      p.rocker(R - 0.9, y, 0.4, 0.7, '#7c1515');
      return;
    }
    if (kind === 'patch') {
      const n = spec.n, rows = n > 12 ? 2 : 1, per = n / rows;
      for (let r = 0; r < rows; r++) spread(L + 0.1, R - 0.1, per).forEach((x, i) => {
        const yy = rows === 1 ? y : h * (r ? 0.72 : 0.3);
        if (spec.type === 'rj45') { rj45(p, x, yy, String(i + 1)); return; }
        if (spec.type === 'nl4') {
          p.circle(x, yy, 0.48, '#22386a', { stroke: '#8f949b', sw: 0.05 });
          p.circle(x, yy, 0.24, '#0b0e18');
          [0, 1, 2, 3].forEach((k) => p.rect(x + Math.cos(k * PI / 2) * 0.33 - 0.05, yy + Math.sin(k * PI / 2) * 0.33 - 0.05, 0.1, 0.1, '#d5b26a'));
          label(p, String(i + 1), x, yy + 0.66);
          return;
        }
        p.circle(x, yy, 0.4, '#9ea2a9');
        p.circle(x, yy, 0.3, '#1b1c1f');
        [[-0.12, -0.08], [0.12, -0.08], [0, 0.13]].forEach(([dx, dy]) => p.rect(x + dx - 0.03, yy + dy - 0.07, 0.06, 0.14, '#d5b26a'));
        label(p, String(r * per + i + 1), x, yy + 0.55);
      });
      p.rect(L, h - 0.22, R - L, 0.09, '#8d9197'); // cable tie bar
      return;
    }
    if (kind === 'switch') {
      iec(p, R - 1.5, y);
      p.vents(L + 0.5, h * 0.25, 5, h * 0.5);
      lug(p, L + 6.4, y);
      serial(p, L + 7.4, h * 0.28, unit.name);
      return;
    }
    if (kind === 'charger') {
      iec(p, R - 1.5, y);
      p.vents(L + 0.6, h * 0.3, 9, h * 0.4);
      serial(p, L + 10.4, h * 0.34, unit.name);
      return;
    }
    if (kind === 'install') {
      // network sockets, then the plug-in terminal blocks
      const two = spec.rows === 2 && h > 3;
      const y1 = two ? h * 0.3 : y, y2 = two ? h * 0.72 : y;
      let x = L + 0.5;
      [1, 2].forEach((n) => { ethercon(p, x, y1, `AVB ${n}`); x += 1.05; });
      x -= 0.3;
      spec.tb.forEach(([n, t], i) => {
        if (two && i === 1) { p.vents(x + 0.4, y1 - 0.4, R - 2 - x - 0.4, 0.8); x = L + 0.1; }
        x = euro(p, x, two && i ? y2 : y1, n, t) + 0.2;
      });
      if (spec.mains === '32a') powercon(p, R - 0.7, y1, '#2b64b8', '32A MAINS');
      else iec(p, R - 0.8, y, 'AC IN', false);
      return;
    }
    if (kind === 'p1') {
      let x = L + 0.45;
      [[4, false, 'LINE IN '], [2, false, 'AES IN '], [4, true, 'OUT '], [2, true, 'AES OUT ']].forEach(([n, male, t]) => {
        for (let i = 0; i < n; i++) { xlr(p, x, y, male, t + (i + 1)); x += 0.96; }
        x += 0.12;
      });
      [1, 2].forEach((n) => { ethercon(p, x + 0.03, y, `AVB ${n}`); x += 1.05; });
      iec(p, R - 1.5, y, 'AC IN', true);
      return;
    }
    if (kind === 'lc16d') {
      let x = L + 0.55;
      [1, 2].forEach((n) => { ethercon(p, x, y, `AVB ${n}`); x += 1.05; });
      db25(p, x + 0.75, y, 'AES/EBU 1-8');
      x += 2.4;
      ['MADI IN', 'MADI OUT', 'WORD CLK'].forEach((t) => { bnc(p, x, y, t); x += 0.95; });
      x = euro(p, x + 0.1, y, 10, 'GPIO') + 0.4;
      p.vents(x, h * 0.25, R - 2 - x, h * 0.5);
      iec(p, R - 0.8, y, 'AC IN', false);
      return;
    }
    if (kind === 'amp') {
      // fans either side of the connector field
      const fr = Math.min(1.25, h * 0.36);
      fan(p, L + fr * 1.3, y, fr);
      powercon(p, R - 0.7, y, '#2b64b8', '32A MAINS');
      let x = L + fr * 2.9;
      const n = spec.out || 4;
      if (spec.multi) { p.rect(x, y - 0.55, 3.2, 1.1, '#17181b', { r: 0.2, stroke: '#8f949b', sw: 0.04 }); for (let i = 0; i < 16; i++) p.circle(x + 0.3 + (i % 8) * 0.37, y - 0.18 + Math.floor(i / 8) * 0.36, 0.08, '#c9a54a'); label(p, 'OUTPUTS 1-16', x + 1.6, y + 0.77); x += 3.8; }
      else if (n > 4) { spread(x, x + 5.6, 4).forEach((cx, i) => speakon(p, cx, y, `OUT ${i * 2 + 1}+${i * 2 + 2}`)); x += 6; }
      else { spread(x, x + (spec.nl8 ? 6 : 5.4), n).forEach((cx, i) => speakon(p, cx, y, `OUT ${i + 1}`)); x += spec.nl8 ? 6.3 : 5.7; }
      // inputs above, links below
      const ins = Math.min(4, Math.ceil((R - 1.6 - x) / 1.2) || 4);
      spread(x, x + ins * 1.05, ins).forEach((cx, i) => xlr(p, cx, tall ? row : h * 0.3, false, `IN ${'ABCD'[i]}`, true));
      spread(x, x + ins * 1.05, ins).forEach((cx, i) => xlr(p, cx, tall ? row2 : h * 0.72, true, '', true));
      const nx = x + ins * 1.05 + 0.6;
      ethercon(p, nx, h * 0.3, 'NET 1');
      ethercon(p, nx, h * 0.72, 'NET 2');
      return;
    }
    if (kind === 'wisy16') {
      // DC inlet, control and Dante ports, D-subs for audio, a fan and the four RF inputs
      const X = (v) => x0 + (v * (x1 - x0)) / 1800, Y = (v) => ((v - 115) * h) / 188;
      const sma = (x, yy, t) => {
        p.circle(x, yy, 0.19, p.radial(x, yy, 0.19, [[0, '#f7e3a6'], [0.7, '#c7a04a'], [1, '#6f5620']]));
        p.circle(x, yy, 0.09, '#e9e4d8'); p.circle(x, yy, 0.03, '#8a6a2a');
        label(p, t, x, yy + 0.33);
      };
      label(p, 'DC - INPUT', X(150), Y(130), 0.1);
      p.circle(X(145), Y(192), 0.42, '#23252a', { stroke: '#8a8e96', sw: 0.03 }); p.circle(X(145), Y(192), 0.3, '#0b0c0d');
      [[-0.11, -0.11], [0.11, -0.11], [-0.11, 0.11], [0.11, 0.11]].forEach(([dx, dy]) => p.circle(X(145) + dx, Y(192) + dy, 0.042, '#d8b45a'));
      lug(p, X(92), Y(240));
      p.circle(X(135), Y(268), 0.17, '#9aa0a8'); p.circle(X(135), Y(268), 0.11, '#111214');
      label(p, 'POE  CONTROL', X(288), Y(127));
      [[258, 171], [318, 171], [258, 231], [318, 231]].forEach(([a0, b0]) => rj45(p, X(a0), Y(b0), ''));
      label(p, 'Dante  POE++', X(288), Y(272));
      p.rect(X(378), Y(208), 0.11, 0.46, '#c9ccd1', { r: 0.05 }); p.rect(X(378) + 0.03, Y(208) + 0.05, 0.05, 0.36, '#111214', { r: 0.02 });
      label(p, 'USB', X(385), Y(268));
      db25(p, X(487), Y(153), 'AES59', 0.82);
      rj45(p, X(450), Y(230), ''); rj45(p, X(530), Y(230), '');
      label(p, 'DIGITAL AUDIO OUT', X(486), Y(282));
      sma(X(695), Y(153), 'BT');
      db25(p, X(695), Y(228), 'RX 1-8', 0.82);
      db25(p, X(945), Y(228), 'RX 9-16', 0.82);
      label(p, 'ANALOG AUDIO OUT', X(820), Y(282));
      p.rect(X(862), Y(130), X(1028) - X(862), Y(176) - Y(130), '#0a0b0c', { r: 0.1 });
      [843, 1048].forEach((v) => p.screw(X(v), Y(153), 0.09, '#9ea2a9'));
      label(p, 'GPIO', X(945), Y(188));
      fan(p, X(1170), Y(192), 0.6);
      p.rect(X(1290), Y(126), X(1690) - X(1290), Y(204) - Y(126), 'rgba(255,255,255,0.05)', { r: 0.03, stroke: '#14151a', sw: 0.03 });
      [1303, 1678].forEach((v) => p.screw(X(v), Y(166), 0.07, '#9ea2a9'));
      sma(X(1293), Y(256), 'B');
      [1368, 1447, 1540, 1618].forEach((v) => bnc(p, X(v), Y(256), ''));
      [[1408, '1  2'], [1579, '2  1']].forEach(([v, t]) => label(p, t, X(v), Y(290), 0.075));
      sma(X(1695), Y(256), 'A');
      label(p, 'RF OUT', X(1297), Y(220)); label(p, 'RF IN  B', X(1408), Y(218)); label(p, 'A  RF IN', X(1579), Y(218)); label(p, 'RF OUT', X(1695), Y(220));
      label(p, '12V', X(1494), Y(256), 0.07);
      return;
    }
    if (kind === 'wisyrx' || kind === 'wisytx') {
      const top = kind === 'wisyrx' ? 74 : 15, high = kind === 'wisyrx' ? 186 : 190;
      const X = (v) => x0 + (v * (x1 - x0)) / 1800, Y = (v) => ((v - top) * h) / high;
      const silver = kind === 'wisyrx';
      // the receiver's back is bare aluminium with black lettering
      if (silver) p.rect(x0 + 0.3, 0.06, x1 - x0 - 0.6, h - 0.12, p.grad(0, 0, 0, h, [[0, '#d4d6da'], [1, '#aeb1b7']]), { r: 0.04 });
      const txt = (t, x, yy, size = 0.09) => p.text(t, X(x), Y(yy), size, silver ? '#17181b' : ink, { font: 'cond', max: 1.3 });
      const rule = (x, y1, y2) => p.line(X(x), Y(y1), X(x), Y(y2), silver ? '#4a4d52' : 'rgba(255,255,255,0.28)', 0.016);
      // the four-pin DC inlet beside the mains socket
      const dc4 = (v, yy) => {
        p.circle(X(v), Y(yy), 0.45, '#c9ccd1', { stroke: '#4a4d52', sw: 0.03 }); p.circle(X(v), Y(yy), 0.34, '#0b0c0d');
        [[-0.11, -0.11], [0.11, -0.11], [-0.11, 0.11], [0.11, 0.11]].forEach(([dx, dy]) => p.circle(X(v) + dx, Y(yy) + dy, 0.045, '#d8b45a'));
      };
      const sma = (v, yy) => {
        p.circle(X(v), Y(yy), 0.17, p.radial(X(v), Y(yy), 0.17, [[0, '#f7e3a6'], [0.7, '#c7a04a'], [1, '#6f5620']]));
        p.circle(X(v), Y(yy), 0.07, '#e9e4d8');
      };
      if (silver) {
        txt('~ LINE', 205, 90); txt('90-264V  1.5A MAX', 130, 245, 0.072); iec(p, X(195), Y(148), '', false);
        txt('DC - INPUT', 360, 90); dc4(360, 155); txt('10-28V  6A MAX', 360, 243, 0.072);
        bnc(p, X(453), Y(114), ''); bnc(p, X(453), Y(212), ''); txt('WORD CLOCK', 436, 165, 0.064); txt('IN', 494, 90, 0.07); txt('OUT', 498, 243, 0.07);
        txt('Dante 2  CTRL 2', 592, 88, 0.075); txt('Dante 1  CTRL 1', 592, 243, 0.075);
        [[562, 129], [625, 129], [562, 190], [625, 190]].forEach(([a0, b0]) => rj45(p, X(a0), Y(b0), ''));
        txt('AES 3', 718, 85); xlr(p, X(718), Y(152), true, ''); txt('DIGITAL AUDIO', 718, 241, 0.072);
        [[838, 'AUX OUT'], [945, 'MAIN OUT'], [1145, 'MAIN OUT'], [1255, 'AUX OUT']].forEach(([v, t]) => { txt(t, v, 85, 0.078); xlr(p, X(v), Y(152), true, ''); });
        jack(p, X(1045), Y(112), ''); jack(p, X(1045), Y(184), ''); txt('14dBu', 1045, 228, 0.072);
        txt('2', 912, 240, 0.16); txt('1', 1180, 240, 0.16);
        p.screw(X(1737), Y(106), 0.11);
        [[1405, 'RF IN+DC'], [1495, 'RF OUT'], [1585, 'RF OUT'], [1675, 'RF IN+DC']].forEach(([v, t]) => { txt(t, v, 176, 0.064); bnc(p, X(v), Y(212), ''); });
        txt('B', 1450, 243, 0.13); txt('A', 1630, 243, 0.13); txt('DC 12V', 1340, 212, 0.064);
        [272, 420, 510, 665, 775, 1312].forEach((v) => rule(v, 80, 252));
      } else {
        lug(p, X(123), Y(50)); txt('~ LINE', 225, 34); iec(p, X(215), Y(102), '', false); txt('90-264V  1.5A MAX', 270, 178, 0.072);
        txt('DC - INPUT', 388, 36); dc4(390, 102); txt('10-28Vdc 6A MAX', 388, 188, 0.072); p.circle(X(462), Y(112), 0.17, '#9aa0a8'); p.circle(X(462), Y(112), 0.11, '#111214');
        txt('NETWORK', 612, 55, 0.08); rj45(p, X(612), Y(124), ''); txt('STATUS  LINK', 612, 172, 0.07);
        txt('AES / EBU', 783, 34); xlr(p, X(733), Y(102), false, ''); xlr(p, X(833), Y(102), false, '');
        txt('TX2', 733, 170, 0.08); txt('TX1', 833, 170, 0.08); txt('DIGITAL IN', 783, 193, 0.072);
        // combination XLR and jack sockets
        const combo = (v, t) => {
          xlr(p, X(v), Y(102), false, '');
          p.circle(X(v), Y(102) + 0.02, 0.12, '#000000', { stroke: '#6c7077', sw: 0.02 });
          p.rect(X(v) - 0.16, Y(102) - 0.55, 0.32, 0.13, '#e9ebee', { r: 0.04 });
          txt(t, v, 170, 0.08);
        };
        [[932, 'L (I)'], [1032, 'R (II)'], [1268, 'L (I)'], [1370, 'R (II)']].forEach(([v, t]) => combo(v, t));
        txt('AF TX2', 982, 34); txt('AF TX1', 1320, 34); txt('ANALOG IN', 982, 193, 0.072); txt('ANALOG IN', 1320, 193, 0.072);
        txt('LOOP OUT', 1151, 34, 0.078); [[1122, 66], [1180, 66], [1122, 134], [1180, 134]].forEach(([a0, b0]) => jack(p, X(a0), Y(b0), ''));
        txt('TX2  TX1', 1151, 190, 0.072);
        txt('RF OUT', 1557, 36); txt('LINK', 1557, 118, 0.075);
        bnc(p, X(1460), Y(156), ''); sma(1525, 156); sma(1590, 156); bnc(p, X(1655), Y(156), '');
        txt('TX2', 1460, 108, 0.08); txt('TX1', 1655, 108, 0.08);
        [300, 520, 680, 880, 1082, 1218, 1425].forEach((v) => rule(v, 25, 198));
      }
      return;
    }
    if (kind === 'rx') {
      bnc(p, L + 0.45, h * 0.3, 'ANT A', -0.38);
      bnc(p, L + 1.3, h * 0.3, 'ANT B', -0.38);
      bnc(p, L + 0.45, h * 0.72, 'OUT A', 0.37);
      bnc(p, L + 1.3, h * 0.72, 'OUT B', 0.37);
      const n = spec.ch || 2, sp = n > 4 ? 0.85 : 1.25;
      spread(L + 2.2, L + 2.2 + n * sp, n).forEach((x, i) => xlr(p, x, y, true, `OUT ${i + 1}`, n > 4));
      const x = L + 2.6 + n * sp;
      ethercon(p, x + 0.3, y, 'NET');
      ethercon(p, x + 1.45, y, 'DANTE');
      lug(p, x + 2.5, y);
      iec(p, R - 1.55, y);
      return;
    }
    if (kind === 'iem') {
      const n = spec.ch || 2;
      let x = L + 0.4;
      for (let i = 0; i < n; i++) {
        xlr(p, x, h / 2 - 0.05, false, `${i + 1} L`, n > 2);
        xlr(p, x + (n > 2 ? 0.85 : 1.05), h / 2 - 0.05, false, `${i + 1} R`, n > 2);
        x += n > 2 ? 1.95 : 2.5;
      }
      for (let i = 0; i < (n > 2 ? 2 : n); i++) bnc(p, x + 0.3 + i * 0.85, y, `RF OUT ${i + 1}`);
      ethercon(p, x + 2.6, y, 'NET');
      iec(p, R - 1.55, y);
      return;
    }
    if (kind === 'halfiem') {
      xlr(p, L + 0.45, y, false, 'IN L', true);
      xlr(p, L + 1.35, y, false, 'IN R', true);
      jack(p, L + 2.3, y, 'LOOP');
      bnc(p, L + 3.2, y, 'RF OUT');
      rj45(p, L + 4.2, y, 'NET');
      label(p, 'DC 12V', R - 0.9, y + 0.45);
      p.circle(R - 0.9, y, 0.24, '#141416', { stroke: '#8f949b', sw: 0.04 });
      p.circle(R - 0.9, y, 0.07, '#c9ccd1');
      return;
    }
    if (kind === 'halfrx') {
      bnc(p, L + 0.3, y, 'ANT A');
      const n = spec.ch || 1;
      for (let i = 0; i < n; i++) xlr(p, L + 1.3 + i * 0.95, y, true, n > 1 ? `OUT ${i + 1}` : 'BAL OUT', true);
      jack(p, L + 1.35 + n * 0.95, y, 'UNBAL');
      rj45(p, L + 2.25 + n * 0.95, y, 'NET');
      p.circle(R - 1.35, y, 0.24, '#141416', { stroke: '#8f949b', sw: 0.04 });
      p.circle(R - 1.35, y, 0.07, '#c9ccd1');
      label(p, 'DC 15V', R - 1.35, y + 0.45);
      bnc(p, R - 0.3, y, 'ANT B');
      return;
    }
    if (kind === 'halfdistro') {
      if (spec.combine) { for (let i = 0; i < 4; i++) bnc(p, L + 0.3 + i * 0.8, y, `TX ${i + 1}`); bnc(p, L + 3.8, y, 'ANT'); }
      else { bnc(p, L + 0.3, y, 'ANT A'); bnc(p, L + 1.15, y, 'ANT B'); for (let i = 0; i < 4; i++) bnc(p, L + 2.2 + i * 0.75, y, i % 2 ? 'B' : 'A'); }
      p.circle(R - 0.5, y, 0.24, '#141416', { stroke: '#8f949b', sw: 0.04 });
      p.circle(R - 0.5, y, 0.07, '#c9ccd1');
      label(p, 'DC IN', R - 0.5, y + 0.45);
      return;
    }
    if (kind === 'spectera') {
      spread(L, L + 4.2, 4).forEach((x, i) => ethercon(p, x, y, `ANT ${i + 1}`));
      rj45(p, L + 4.7, h * 0.32, 'DANTE P');
      rj45(p, L + 4.7, h * 0.74, 'DANTE S');
      [5.7, 7.5].forEach((dx, i) => { p.rect(L + dx, h * 0.2, 1.6, h * 0.6, '#1b1c1f', { stroke: '#80848b', sw: 0.03 }); label(p, `MADI ${i + 1}`, L + dx + 0.8, h * 0.5); });
      bnc(p, L + 9.8, y, 'WC IN');
      bnc(p, L + 10.6, y, 'WC OUT');
      rj45(p, L + 11.5, y, 'CTRL');
      [12.35, 13.15].forEach((dx) => p.rect(L + dx, y - 0.2, 0.62, 0.4, '#0a0a0b', { stroke: '#aeb2b8', sw: 0.03 }));
      label(p, 'SFP+', L + 13.05, y + 0.45);
      iec(p, R - 1.0, y, 'AC IN', false);
      return;
    }
    if (kind === 'combiner') {
      const nc = spec.n || 8;
      if (nc > 8) spread(L, L + 9.6, nc / 2).forEach((x, i) => { bnc(p, x, h * 0.26, ''); bnc(p, x, h * 0.64, `${i + 1} / ${i + 9}`); });
      else spread(L, L + nc * 1.2, nc).forEach((x, i) => bnc(p, x, y, `TX ${i + 1}`));
      bnc(p, L + 10.6, y, 'ANT OUT');
      spread(L + 11.4, L + 13.6, 4).forEach((x) => p.circle(x, y, 0.2, '#141416', { stroke: '#8f949b', sw: 0.04 }));
      label(p, 'DC OUT', L + 12.5, y + 0.42);
      iec(p, R - 1.0, y, 'AC IN', false);
      return;
    }
    if (kind === 'distro') {
      bnc(p, L + 0.45, y, 'ANT A');
      bnc(p, L + 1.4, y, 'ANT B');
      const nd = spec.n || 5;
      if (nd > 5) {
        // the A side along the top, the B side along the bottom
        spread(L + 2.3, L + 11.5, nd).forEach((x, i) => { bnc(p, x, h * 0.27, ''); bnc(p, x, h * 0.73, ''); label(p, String(i + 1), x, h * 0.5); });
        label(p, 'OUT A', L + 12.1, h * 0.27);
        label(p, 'OUT B', L + 12.1, h * 0.73);
        iec(p, R - 1.0, y, 'AC IN', false);
        return;
      }
      spread(L + 2.2, L + 2.2 + nd * 1.2, nd).forEach((x, i) => { bnc(p, x - 0.3, h * 0.3, ''); bnc(p, x + 0.3, h * 0.3, ''); label(p, `OUT ${i + 1} A/B`, x, h * 0.62); });
      spread(L + 8.8, L + 12.4, nd).forEach((x) => p.circle(x, y, 0.18, '#141416', { stroke: '#8f949b', sw: 0.04 }));
      label(p, 'DC POWER TO RECEIVERS', L + 10.6, y + 0.45);
      iec(p, R - 1.0, y, 'AC IN', false);
      return;
    }
    if (kind === 'manager') {
      bnc(p, L + 0.6, y, 'ANT A');
      bnc(p, L + 1.6, y, 'ANT B');
      ethercon(p, L + 3, y, 'NET 1');
      ethercon(p, L + 4.2, y, 'NET 2');
      p.vents(L + 5.4, h * 0.25, 5, h * 0.5);
      iec(p, R - 1.55, y);
      return;
    }
    if (kind === 'dsp') {
      const ins = spec.ins, outs = spec.outs;
      const big = ins + outs > 10;
      const gap = Math.min(1.1, 11 / (ins + outs));
      let x = L + 0.45;
      for (let i = 0; i < ins; i++) { xlr(p, x, tall ? row : y, false, `IN ${'ABCDEFGH'[i]}`, big); x += gap; }
      x += 0.25;
      for (let i = 0; i < outs; i++) { xlr(p, x, tall ? row2 : y, true, `OUT ${i + 1}`, big); x += gap; }
      if (!spec.plain) { ethercon(p, x + 0.4, y, 'NET 1'); if (!big) ethercon(p, x + 1.55, y, 'NET 2'); }
      else usb(p, x + 0.4, y, 'USB');
      iec(p, R - (spec.plain ? 1.55 : 0.8), y, 'AC IN', !!spec.plain);
      return;
    }
    if (kind === 'fx') {
      ['IN L', 'IN R', 'OUT L', 'OUT R'].forEach((t, i) => xlr(p, L + 0.45 + i * 1.05, y, i > 1, t));
      xlr(p, L + 4.9, y, false, 'AES IN');
      xlr(p, L + 5.95, y, true, 'AES OUT');
      let x = L + 7;
      if (spec.wc) { bnc(p, x, y, 'WC'); x += 0.85; }
      if (spec.midi) { din(p, x + 0.1, y, 'MIDI IN'); din(p, x + 0.95, y, 'MIDI OUT'); x += 1.95; }
      if (spec.net) { rj45(p, x, y, 'LAN'); x += 0.8; }
      usb(p, x, y, 'USB');
      iec(p, R - 1.55, y);
      return;
    }
    if (kind === 'digital') {
      xlr(p, L + 0.45, y, false, 'IN L');
      xlr(p, L + 1.5, y, false, 'IN R');
      xlr(p, L + 2.6, y, true, 'AES OUT');
      p.circle(L + 3.65, y, 0.24, '#e2442f', { stroke: '#8f949b', sw: 0.05 });
      label(p, 'S/PDIF', L + 3.65, y + 0.45);
      p.rect(L + 4.4, y - 0.18, 0.55, 0.36, '#0a0a0b', { stroke: '#8f949b', sw: 0.03 });
      label(p, 'TOSLINK', L + 4.67, y + 0.45);
      bnc(p, L + 6, y, 'WC IN');
      bnc(p, L + 6.85, y, 'WC OUT');
      iec(p, R - 1.55, y);
      return;
    }
    if (kind === 'sum') {
      const n = spec.db || 2;
      for (let i = 0; i < n; i++) db25(p, L + 1.3 + i * 2.6, tall ? row : y, `CH ${i * 8 + 1}-${i * 8 + 8}`);
      const x = L + 1.3 + n * 2.6;
      xlr(p, x, y, true, 'MIX L');
      xlr(p, x + 1.05, y, true, 'MIX R');
      jack(p, x + 2, y, 'LINK');
      iec(p, R - 1.55, y);
      return;
    }
    if (kind === 'multi') {
      spread(L, L + 8.4, spec.ch || 8).forEach((x, i) => xlr(p, x, tall ? row : y, false, `IN ${i + 1}`, true));
      const x = tall ? L : L + 8.8;
      db25(p, x + 1.1, tall ? row2 : h * 0.3, 'LINE OUT 1-8');
      if (tall) { db25(p, x + 3.8, row2, 'INSERTS'); if (spec.net) ethercon(p, x + 6, row2, 'DANTE'); }
      else if (spec.net) ethercon(p, x + 3, y, 'DANTE');
      iec(p, R - 1.55, tall ? row2 : y);
      return;
    }
    if (kind === 'r10') {
      spread(L, R, 10).forEach((x, i) => { xlr(p, x, h * 0.26, false, `IN ${i + 1}`, true); xlr(p, x, h * 0.58, true, `OUT ${i + 1}`, true); });
      iec(p, L + 1.2, h * 0.86, 'POWER');
      p.vents(L + 3.4, h * 0.8, 6, h * 0.12);
      serial(p, R - 2, h * 0.8, unit.name);
      return;
    }
    if (kind === 'quad') {
      for (let i = 0; i < 4; i++) {
        const x = L + 0.45 + i * 2.55;
        xlr(p, x, y, false, `IN ${i + 1}`, true);
        xlr(p, x + 0.85, y, true, `OUT ${i + 1}`, true);
        jack(p, x + 1.6, y - 0.2, 'SC');
      }
      iec(p, R - 1.55, y);
      return;
    }
    if (kind === 'strip') {
      xlr(p, L + 0.45, y, false, 'MIC IN');
      xlr(p, L + 1.55, y, false, 'LINE IN');
      xlr(p, L + 2.65, y, true, 'LINE OUT');
      // one unit high has no room to stack two jacks with their names
      if (h < 2) { jack(p, L + 3.75, y, 'SEND'); jack(p, L + 4.55, y, 'RTN'); jack(p, L + 5.35, y, 'LINK'); }
      else { jack(p, L + 3.7, h * 0.32, 'INS SEND'); jack(p, L + 3.7, h * 0.72, 'INS RTN'); jack(p, L + 4.6, y, 'LINK'); }
      p.vents(L + 5.9, h * 0.22, 3.7, h * 0.5);
      lug(p, L + 10.3, y);
      if (!half) serial(p, L + 11, h / 2 - 0.3, unit.name);
      iec(p, R - 1.55, y);
      return;
    }
    // compressors, equalisers and anything else: in and out per channel
    const ch = spec.ch || 2;
    let x = L + 0.45;
    for (let c = 0; c < ch; c++) {
      const tag = ch > 1 ? ` ${c ? 'B' : 'A'}` : '';
      xlr(p, x, y, false, `IN${tag}`);
      xlr(p, x + 1.05, y, true, `OUT${tag}`);
      x += 2.2;
    }
    if (!half && spec.scXlr) {
      // sidechain inputs on their own XLRs
      for (let c = 0; c < ch; c++) { xlr(p, x, y, false, `SC ${c ? 'B' : 'A'}`); x += 1.05; }
      if (R - 2.6 - x > 2) { p.vents(x + 0.3, h * 0.22, R - 3.3 - x - 0.3, h * 0.5); }
      if (R - 2.6 - x > 4.6) serial(p, x + 0.6, h / 2 - 0.3, unit.name);
      lug(p, R - 2.7, y);
    } else if (!half) {
      if (h < 2) { jack(p, x + 0.2, y, 'SC IN'); jack(p, x + 1.05, y, 'LINK'); x += 1.75; }
      else { jack(p, x + 0.1, h * 0.32, 'SC IN'); jack(p, x + 0.1, h * 0.72, 'LINK'); x += 0.9; }
      if (spec.terminals) {
        p.rect(x, h * 0.25, 2.4, h * 0.45, '#111214', { stroke: '#4a4d53', sw: 0.02 });
        for (let i = 0; i < 8; i++) p.screw(x + 0.18 + i * 0.29, h * 0.47, 0.085, '#c9a54a');
        label(p, 'TERMINALS', x + 1.2, h * 0.82);
        x += 2.8;
      }
      if (R - 2.6 - x > 2) { p.vents(x + 0.3, h * 0.22, R - 3.3 - x - 0.3, h * 0.5); }
      if (R - 2.6 - x > 4.6) serial(p, x + 0.6, h / 2 - 0.3, unit.name);
      lug(p, R - 2.7, y);
    }
    if (spec.dc) {
      // power comes from an outside supply: a multipin socket, not a mains inlet
      const dx = R - 1.4;
      p.circle(dx, y, 0.46, p.radial(dx, y, 0.46, [[0, '#f0f1f3'], [0.55, '#a9adb3'], [1, '#55585d']]));
      p.circle(dx, y, 0.3, '#0a0a0b');
      for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; p.circle(dx + Math.sin(t) * 0.17, y - Math.cos(t) * 0.17, 0.04, '#c9a54a'); }
      p.circle(dx, y, 0.04, '#c9a54a');
      label(p, spec.dc, dx, Math.min(h - 0.2, y + 0.66));
      return;
    }
    iec(p, R - (half ? 0.8 : 1.55), y, 'AC IN', !half);
  }

  // the connectors, for unit files that draw their own backs (mixers, switches)
  SP.rearKit = { label, xlr, jack, iec, speakon, powercon, ethercon, rj45, bnc, usb, hdmi, din, fan, lug, serial, inlet, combo, rca, toslink, sfp, usbc, usbb, usba, hexVents, sticker };

  const cache = new Map();
  // one painted back, like SP.rackFace for the fronts
  // a unit turned round on its rails: its back panel, with the ears moved to that end
  const turned = new Map();
  SP.rackTurned = (ref, ppi = 24) => {
    const key = ref + '@' + ppi;
    let f = turned.get(key);
    if (!f) {
      const u = SP.rackUnits.byId(ref), rear = u && SP.rackRear(ref, ppi);
      if (!rear) return null;
      f = SP.rackPaint({
        id: 'turned:' + ref, u: u.u, half: u.half,
        draw: (p) => {
          const lip = u.half ? 0.25 : 0.87;
          [0, p.w - lip].forEach((x) => p.rect(x, 0.02, lip, p.h - 0.04, p.grad(0, 0, 0, p.h, [[0, '#2b2d31'], [1, '#161719']]), { r: 0.04 }));
          p.ears({ line: false });
          p.c.drawImage(rear.canvas, 0, 0, p.w, p.h);
        },
      }, ppi);
      turned.set(key, f);
      if (turned.size > 100) turned.delete(turned.keys().next().value);
    }
    return f;
  };
  SP.rackRearForget = (id) => {
    [cache, turned].forEach((m) => [...m.keys()].forEach((k) => { if (k.startsWith(`${id}@`)) m.delete(k); }));
  };
  SP.rackRear = (ref, ppi = 24) => {
    const key = ref + '@' + ppi;
    let f = cache.get(key);
    if (!f) {
      const u = SP.rackUnits.byId(ref);
      if (!u) return null;
      f = SP.rackPaint({ id: 'rear:' + ref, u: u.u, half: u.half, draw: (p) => draw(p, u, specFor(u)) }, ppi);
      cache.set(key, f);
      if (cache.size > 200) cache.delete(cache.keys().next().value);
    }
    return f;
  };
})();
