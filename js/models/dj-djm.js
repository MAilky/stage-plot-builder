/*
 * Pioneer DJ mixers, drawn from the maker's top views (published W x D x H):
 *   DJM-900NXS2 333 x 414 x 108, DJM-A9 407.4 x 458.3 x 107.9,
 *   DJM-V10 437.6 x 467 x 107.9.
 * Positions are pixels of the view each was traced from (frame() in dj.js).
 * Original artwork only: no logos or maker pictures.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.djKit) return;
  const T = window.THREE;
  const { rbox, cyl, MAT } = S.util;
  const K = S.consoleKit;
  const { unit, panel, paint, frame, pen, brushed } = S.djKit;
  const PI = Math.PI;

  const INK = '#e4e7ec', DIM = '#a5abb6', BLUE = '#3fa9ff', ORANGE = '#ff9a2b';
  const LED = { red: '#ff3347', amber: '#ffa01f', yellow: '#dce62a', green: '#3fe060', white: '#eef2f6' };
  const TOP = 85;

  /* ------------------------------------------------------------ pieces */

  // the steel case: feet, a slightly inset base and sockets along the back
  function body(G, W, D, rear, plugs) {
    const black = paint(0x121317, 0.5, 0.35);
    const zc = rear / 2;
    [[18, 18], [W - 18, 18], [18, D - rear - 18], [W - 18, D - rear - 18]].forEach(([x, y]) => cyl(G, 11, 12, 6, paint(0x08080a, 0.95), x - W / 2, 0, y - D / 2 + rear, 20));
    rbox(G, W - 6, 12, D - rear - 8, 3, paint(0x0a0b0d, 0.7), 0, 11, zc);
    rbox(G, W, TOP - 16, D - rear, 5, black, 0, 16 + (TOP - 16) / 2, zc);
    const z = -D / 2 + rear;
    const out = (r, len, x, y, mat) => cyl(G, r, r, len, mat, x - W / 2, y - len / 2, z - len / 2 + 0.5, 20).rotation.x = PI / 2;
    plugs.forEach(([kind, x]) => {
      if (kind === 'rca') {
        out(5.4, rear * 0.62, x, 62, paint(0xd8aa45, 0.28, 0.9));
        out(5.4, rear * 0.62, x, 42, paint(0xd8aa45, 0.28, 0.9));
      } else if (kind === 'xlr') {
        out(12.5, Math.min(rear, 13), x, 56, paint(0xc4c8cf, 0.3, 0.9));
        out(8, Math.min(rear, 13) + 1, x, 56, paint(0x151618, 0.6, 0.3));
      } else if (kind === 'jack') out(7.5, Math.min(rear, 12) * 0.7, x, 56, paint(0x1a1b1f, 0.4, 0.5));
      else if (kind === 'iec') rbox(G, 30, 24, 4, 2, paint(0x060607, 0.8), x - W / 2, 46, z - 1);
      else if (kind === 'usb') rbox(G, 14, 12, 4, 1, paint(0x1d5fbf, 0.4, 0.3), x - W / 2, 52, z - 1.6);
    });
  }

  // a ladder of round LEDs from the top (loudest) down
  function ladder(U, px, y0, step, colours, from, r = 4.4) {
    colours.forEach((col, i) => {
      const on = i >= from;
      U.rect(px - r, y0 + i * step - r * 1.5, px + r, y0 + i * step + r * 1.5, on ? col : 'rgba(255,255,255,0.1)', r * 0.6);
    });
  }
  // a slide switch: its slot and the thumb piece (off = -1, 0 or 1 along it)
  function slide(U, px0, py0, px1, py1, off = 0, vertical = false) {
    U.rect(px0, py0, px1, py1, '#050506', 3);
    U.frame(px0 - 2, py0 - 2, px1 + 2, py1 + 2, '#43464e', 1.6, 4);
    const w = px1 - px0, h = py1 - py0;
    const cx = (px0 + px1) / 2 + (vertical ? 0 : off * w * 0.22), cy = (py0 + py1) / 2 + (vertical ? off * h * 0.22 : 0);
    U.part('nub', cx, cy, vertical ? { w: U.l(w * 0.62), h: U.l(h * 0.34), th: 5 } : { w: U.l(w * 0.34), h: U.l(h * 0.62), th: 5 });
  }
  // the printed scale of a channel fader, 10 at the top
  function scale(U, cx, y0, y1, half) {
    for (let i = 0; i <= 10; i++) {
      const py = y0 + ((y1 - y0) * i) / 10;
      U.line(cx - half, py, cx - 9, py, '#c9ced6', i % 5 ? 1.3 : 2.2);
      U.line(cx + 9, py, cx + half, py, '#c9ced6', i % 5 ? 1.3 : 2.2);
    }
  }
  // a channel fader with its scale
  function upfader(U, cx, y0, y1, o = {}) {
    scale(U, cx, y0, y1, o.half || 50);
    U.fader(cx, y0 - (o.over || 14), y1 - y0 + 2 * (o.over || 14), { cl: U.l(o.cl || 28), cw: U.l(o.cw || 66), ch: 11, cap: '#34373e', line: '#f4f5f7', pos: o.pos != null ? o.pos : 0.5, tick: 'rgba(0,0,0,0)' });
  }
  // the crossfader lies across the desk
  function crossfader(U, cx, py, half, o = {}) {
    for (let i = -5; i <= 5; i++) U.line(cx + (i * half) / 6.2, py - (o.tall || 42), cx + (i * half) / 6.2, py + (o.tall || 42), '#c9ced6', i % 5 ? 1 : 2);
    U.rect(cx - half - 8, py - 5, cx + half + 8, py + 5, '#030304', 5);
    U.P.caps.push({ x: U.x(cx + (o.off || 0)), y: U.y(py), w: U.l(o.w || 70), l: U.l(o.l || 20), h: 13, col: '#4a4e57', line: '#f4f5f7', rot: true });
  }
  // a knob with its dots
  const k = (U, px, py, r, o = {}) => U.knob(px, py, r, { h: U.l(r) * 1.75, ...o }, o.dots === false ? false : true);
  const silver = { top: '#c3c7ce', body: '#1a1b1f', ptr: '#151515' };
  const grey = { top: '#7b7f87', body: '#202226', ptr: '#f4f4f4' };

  /* ------------------------------------------------------------ screens */

  const { txt, box, edge, wave } = S.djKit.gfx;

  K.pages.djm900fx = (c, W, H) => {
    box(c, 0, 0, W, H, '#020203');
    const ink = '#e9f2ff';
    txt(c, W * 0.5, H * 0.13, 'PINGPONG', H * 0.21, ink);
    edge(c, W * 0.06, H * 0.27, W * 0.25, H * 0.1, ink, 0.7);
    txt(c, W * 0.185, H * 0.323, 'AUTO', H * 0.08, ink);
    txt(c, W * 0.185, H * 0.43, 'QUANTIZE', H * 0.075, ink);
    txt(c, W * 0.6, H * 0.37, '120', H * 0.23, ink);
    txt(c, W * 0.86, H * 0.4, 'BPM', H * 0.1, ink);
    edge(c, W * 0.04, H * 0.54, W * 0.92, H * 0.22, ink, 0.8);
    txt(c, W * 0.2, H * 0.655, '1/2', H * 0.17, ink);
    box(c, W * 0.36, H * 0.555, W * 0.28, H * 0.19, ink);
    txt(c, W * 0.5, H * 0.655, '3/4', H * 0.17, '#000');
    txt(c, W * 0.8, H * 0.655, '1', H * 0.17, ink);
    txt(c, W * 0.5, H * 0.82, 'BEAT', H * 0.07, ink);
    box(c, W * 0.04, H * 0.9, W * 0.62, H * 0.035, ink);
    edge(c, W * 0.04, H * 0.9, W * 0.92, H * 0.035, ink, 0.5);
  };
  K.pages.djma9fx = (c, W, H) => {
    box(c, 0, 0, W, H, '#020203');
    edge(c, W * 0.1, H * 0.03, W * 0.24, H * 0.085, '#ff6a2b', 1);
    txt(c, W * 0.22, H * 0.074, 'QUANTIZE', H * 0.055, '#ff6a2b');
    box(c, W * 0.37, H * 0.03, W * 0.13, H * 0.085, '#f0f2f6');
    txt(c, W * 0.435, H * 0.074, 'AUTO', H * 0.055, '#000');
    txt(c, W * 0.7, H * 0.078, '120.0', H * 0.11, '#fff');
    txt(c, W * 0.91, H * 0.092, 'BPM', H * 0.055, '#fff');
    txt(c, W * 0.5, H * 0.21, 'MOBIUS', H * 0.13, '#fff');
    edge(c, W * 0.09, H * 0.3, W * 0.82, H * 0.16, '#fff', 0.7);
    txt(c, W * 0.22, H * 0.385, '1/2', H * 0.1, '#fff');
    box(c, W * 0.36, H * 0.3, W * 0.28, H * 0.16, '#fff');
    txt(c, W * 0.5, H * 0.385, '1', H * 0.11, '#000');
    txt(c, W * 0.78, H * 0.385, '2', H * 0.1, '#fff');
    txt(c, W * 0.5, H * 0.54, 'TIME  500 msec', H * 0.075, '#fff');
    box(c, W * 0.1, H * 0.61, W * 0.8, H * 0.08, '#6a2bff');
    txt(c, W * 0.5, H * 0.652, 'X-PAD', H * 0.06, '#fff');
    c.strokeStyle = '#fff';
    c.lineWidth = 1;
    [[[0.14, 0.86], [0.14, 0.75], [0.2, 0.75], [0.2, 0.86], [0.26, 0.86], [0.26, 0.75]], [[0.45, 0.75], [0.56, 0.86]], [[0.77, 0.86], [0.83, 0.75], [0.89, 0.86]]].forEach((path) => {
      c.beginPath();
      path.forEach(([x, y], i) => (i ? c.lineTo(W * x, H * y) : c.moveTo(W * x, H * y)));
      c.stroke();
    });
  };
  K.pages.djmv10fx = (c, W, H) => {
    box(c, 0, 0, W, H, '#1d1e20');
    const ink = '#f1f3f5';
    const tab = (x, w, lines, col) => {
      edge(c, x, H * 0.02, w, H * 0.135, col, 1);
      lines.forEach((t, i) => txt(c, x + w / 2, H * (0.055 + i * 0.065), t, H * 0.06, col));
    };
    tab(W * 0.04, W * 0.16, ['AUTO', 'TAP'], ink);
    tab(W * 0.22, W * 0.17, ['QUAN-', 'TIZE'], '#ff4a3d');
    tab(W * 0.41, W * 0.36, [''], ink);
    tab(W * 0.8, W * 0.16, [''], ink);
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(W * 0.45, H * 0.13);
    c.lineTo(W * 0.55, H * 0.045);
    c.lineTo(W * 0.55, H * 0.13);
    c.fill();
    edge(c, W * 0.64, H * 0.05, W * 0.08, H * 0.08, ink, 1.4);
    txt(c, W * 0.88, H * 0.09, '✱', H * 0.12, ink);
    box(c, W * 0.04, H * 0.19, W * 0.09, H * 0.06, ink);
    txt(c, W * 0.085, H * 0.222, 'MST', H * 0.045, '#000');
    txt(c, W * 0.43, H * 0.225, 'SHIMMER', H * 0.11, ink);
    txt(c, W * 0.85, H * 0.235, '120', H * 0.14, ink);
    txt(c, W * 0.87, H * 0.335, 'BPM', H * 0.055, ink);
    ['10', '25', '50', '75', '90'].forEach((t, i) => {
      if (i === 2) box(c, W * (0.04 + i * 0.145), H * 0.29, W * 0.135, H * 0.095, ink);
      txt(c, W * (0.108 + i * 0.145), H * 0.34, t, H * 0.078, i === 2 ? '#000' : ink);
    });
    box(c, W * 0.04, H * 0.4, W * 0.72, 1, ink);
    txt(c, W * 0.5, H * 0.445, 'X-PAD', H * 0.045, ink);
    txt(c, W * 0.1, H * 0.505, 'MIN', H * 0.045, ink);
    txt(c, W * 0.5, H * 0.505, 'OVERTONE', H * 0.045, ink);
    txt(c, W * 0.9, H * 0.505, 'MAX', H * 0.045, ink);
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.beginPath();
    c.moveTo(W * 0.1, H * 0.93);
    c.lineTo(W * 0.5, H * 0.76);
    c.lineTo(W * 0.5, H * 0.93);
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(W * 0.1, H * 0.54);
    c.lineTo(W * 0.1, H * 0.93);
    c.lineTo(W * 0.9, H * 0.93);
    c.lineTo(W * 0.9, H * 0.54);
    c.lineTo(W * 0.1, H * 0.93);
    c.stroke();
    box(c, W * 0.497, H * 0.53, W * 0.008, H * 0.41, ink);
  };

  /* -------------------------------------------------------- DJM-900NXS2 */

  unit('djm900', 333, 414, 108, (G, lod) => {
    const W = 333, D = 414, rear = 15;
    body(G, W, D, rear, [['iec', 24], ['jack', 40], ['xlr', 64], ['rca', 82], ['rca', 96], ['rca', 122], ['rca', 136], ['rca', 154], ['rca', 168], ['rca', 202], ['rca', 216], ['xlr', 255], ['usb', 292]]);
    panel(G, 'djm900', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      brushed(P, '#0a0b0d');
      const U = pen(P, frame(1, 42, 3.6, 1, 1));
      const head = (x0, x1, y, t) => {
        U.rect(x0, y - 10, x1, y + 10, '#55585f');
        for (let x = x0 + 4; x < x1; x += 9) U.dot(x, y - 4, 1.2, 'rgba(255,255,255,0.25)'), U.dot(x + 4, y + 4, 1.2, 'rgba(255,255,255,0.25)');
        U.text((x0 + x1) / 2, y, t, 16, '#fff');
      };
      // dividers
      [213, 842, 957].forEach((x) => U.line(x, 100, x, 1390, '#e9ecf0', 3));
      [373, 528, 683].forEach((x) => {
        U.line(x, 126, x, 915, '#c9ced6', 2.4);
        U.line(x, 935, x, 1310, '#c9ced6', 2.4);
      });
      [[25, 84], [373, 84], [818, 84], [25, 590], [528, 652], [25, 1043], [1176, 84], [1176, 932], [1176, 1120], [1176, 1430], [1055, 1430]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(11)));

      // USB and MIDI
      head(18, 206, 110, 'USB');
      [[27, 'A', 58], [132, 'B', 165]].forEach(([x0, t, cx]) => {
        U.rect(x0, 140, x0 + 66, 231, '#060607', 8);
        U.rect(x0 + 8, 148, x0 + 58, 204, '#3f4248', 5);
        U.rect(x0 + 8, 219, x0 + 58, 227, '#b6e332', 3);
        U.text(cx, 243, t, 15);
        U.part('lit', cx + (t === 'A' ? 2 : 0), 272, { w: U.l(42), h: U.l(28), col: 0x2b2e24, glow: 0.25, label: '━', fg: '#d8ff3f', th: 2.2 });
      });
      U.text(113, 266, 'MIDI', 11);
      U.text(113, 279, 'ON/OFF', 11);
      // microphones
      head(18, 206, 305, 'MIC');
      U.text(113, 327, 'LEVEL', 13);
      U.line(68, 327, 90, 327);
      U.line(136, 327, 156, 327);
      U.text(68, 341, 'MIC 1', 12);
      U.text(156, 341, 'MIC 2', 12);
      k(U, 68, 380, 23, grey);
      k(U, 155, 380, 23, grey);
      [[68, 40, 92], [155, 127, 179]].forEach(([, a, b]) => {
        U.text(a, 409, '-∞', 12);
        U.text(b, 409, '0', 12);
      });
      k(U, 111, 452, 23);
      k(U, 111, 515, 23);
      U.text(67, 453, 'HI', 13);
      U.text(60, 513, 'LOW', 13);
      U.text(163, 483, 'EQ', 13);
      U.line(146, 452, 160, 452), U.line(160, 452, 160, 473), U.line(160, 494, 160, 515), U.line(146, 515, 160, 515);
      [480, 543].forEach((y) => (U.text(84, y, '-12', 11), U.text(139, y, '+12', 11)));
      U.text(82, 559, 'OFF', 11), U.text(111, 559, 'ON', 11), U.text(153, 559, 'TALK OVER', 11);
      U.dot(190, 560, 6, LED.red);
      slide(U, 82, 578, 146, 602, 0.6);
      U.part('lit', 112, 632, { w: U.l(74), h: U.l(16), col: 0x2a78ff, label: 'BEAT FX', fg: '#fff', th: 1.6 });
      // sound colour effects
      U.rect(18, 674, 206, 916, '#232529', 4);
      for (let y = 682; y < 912; y += 9) for (let x = 24; x < 202; x += 9) U.dot(x, y, 1, 'rgba(255,255,255,0.16)');
      [['SPACE', 50, 706], ['DUB|ECHO', 112, 706], ['SWEEP', 173, 706], ['NOISE', 50, 779], ['CRUSH', 112, 779], ['FILTER', 173, 779]].forEach(([t, x, y]) => {
        U.rect(x - 24, y - 18, x + 24, y + 18, '#c2c6cc', 6);
        U.part('lit', x, y, { w: U.l(40), h: U.l(30), col: 0x1a1c20, glow: 0, label: t.replace('|', '\n'), fg: '#fff', th: 2.4 });
      });
      U.rect(40, 731, 186, 753, '#232529');
      U.text(112, 742, 'SOUND COLOR FX', 14, '#fff');
      U.text(112, 820, 'PARAMETER', 13);
      k(U, 111, 868, 25, { top: '#d0d4da', body: '#121316' });
      U.text(80, 905, 'MIN', 11), U.text(146, 905, 'MAX', 11);
      head(18, 206, 934, 'LINK');
      U.part('lit', 112, 966, { w: U.l(74), h: U.l(34), col: 0xf26b00, label: 'CUE' });
      // headphones
      head(18, 206, 1001, 'HEADPHONES');
      U.text(70, 1023, 'MONO SPLIT •', 10.5), U.text(143, 1023, '• STEREO', 10.5);
      slide(U, 90, 1033, 136, 1057, 0.6);
      U.text(111, 1083, 'MIXING', 12);
      k(U, 110, 1128, 27);
      U.text(79, 1171, 'CUE', 11), U.text(153, 1171, 'MASTER', 11);
      U.text(111, 1187, 'LEVEL', 12);
      k(U, 110, 1233, 27);
      U.text(78, 1274, '-∞', 12), U.text(137, 1274, '0', 12);
      U.text(111, 1303, 'PHONES', 12);
      U.part('jack', 111, 1345, { r: U.l(17) });
      U.part('jack', 111, 1410, { r: U.l(20), gold: true });

      // the four channels
      const inks = [LED.red, LED.amber, LED.amber, LED.amber, LED.amber].concat(Array(10).fill(LED.yellow));
      [295, 450, 605, 760].forEach((cx, i) => {
        U.text(cx - 15, 125, 'DIGITAL', 10.5), U.text(cx + 22, 125, 'LINE', 10.5);
        U.text(cx - 61, 141, 'A', 10.5), U.text(cx - 39, 141, 'B', 10.5);
        U.frame(cx - 48, 120, cx - 40, 128, INK, 1.2, 1);
        U.text(cx + 53, 140, 'PHONO', 10.5), U.text(cx + 62, 156, 'RETURN', 10), U.text(cx + 62, 167, 'AUX', 10);
        [[-52, 146], [-32, 145], [-15, 133], [17, 133], [33, 144], [40, 159]].forEach(([dx, y]) => U.line(cx + dx * 0.6, (y + 170) / 2, cx + dx, y, DIM, 1.1));
        k(U, cx, 171, 27, { dots: false, ang: 0.35 });
        U.text(cx + 55, 199, String(i + 1), 44, '#f4f5f7', 'center', 700);
        U.rect(cx - 70, 228, cx - 28, 243, '#170405', 2);
        U.text(cx - 49, 236, 'CLIP', 10.5, '#ff5a5a', 'center', 700);
        U.text(cx, 235, 'TRIM', 13);
        U.text(cx + 47, 235, `DECK ${['3/C', '1/A', '2/B', '4/D'][i]}`, 9.5, DIM);
        k(U, cx, 277, 26, grey);
        U.text(cx - 27, 310, '-∞', 12), U.text(cx + 27, 310, '+9', 11);
        [['HI', 336, 383], ['MID', 445, 492], ['LOW', 555, 602]].forEach(([t, ty, y]) => {
          U.text(cx, ty, t, 13);
          k(U, cx, y, 29);
          U.text(cx - 34, y + 40, '-26/', 10.5), U.text(cx - 13, y + 40, '-∞', 11), U.text(cx + 29, y + 40, '+6', 11);
          U.frame(cx - 24, y + 33, cx - 2, y + 47, DIM, 1, 1);
        });
        U.line(cx + 46, 383, cx + 59, 383), U.line(cx + 59, 383, cx + 59, 480), U.line(cx + 59, 508, cx + 59, 602), U.line(cx + 46, 602, cx + 59, 602);
        U.text(cx + 57, 488, 'EQ/', 11), U.rect(cx + 46, 494, cx + 68, 505, '#e8ebef', 2), U.text(cx + 57, 500, 'ISO', 9, '#111', 'center', 700);
        // level meter
        U.rect(cx - 72, 272, cx - 60, 628, '#050506', 6);
        ladder(U, cx - 66, 287, 23.3, inks, 1);
        ['12', '9', '6', '3', '0', '-3', '-6', '-9', '-12', '-15', '-18', '-21', '-24', '-27', '-30'].forEach((t, j) => U.text(cx - 52, 287 + j * 23.3, t, 9.5, DIM));
        U.text(cx - 52, 636, 'dB', 9.5, DIM);
        // colour knob in its dotted panel
        U.rect(cx - 74, 674, cx + 73, 803, '#25272b', 4);
        for (let y = 680; y < 800; y += 9) for (let x = cx - 68; x < cx + 70; x += 9) U.dot(x, y, 1, 'rgba(255,255,255,0.15)');
        U.dot(cx, 742, 47, '#121316');
        U.arc(cx, 742, 45, PI * 0.75, PI * 2.25, '#eef1f5', 3);
        U.text(cx, 690, 'COLOR', 13);
        k(U, cx, 742, 36, { ...silver, dots: false });
        U.text(cx - 37, 787, 'LOW', 10.5), U.text(cx + 38, 787, 'HI', 10.5);
        U.part('lit', cx, 835, { w: U.l(76), h: U.l(34), col: 0xf26b00, label: 'CUE' });
        U.part('lit', cx, 889, { w: U.l(74), h: U.l(15), col: 0x2a78ff, label: 'BEAT FX', fg: '#fff', th: 1.6 });
      });
      // fader plate
      U.rect(222, 925, 835, 1475, '#0c0d0f', 8);
      U.frame(222, 925, 835, 1475, '#2e3036', 2, 8);
      [[241, 948], [812, 948], [241, 1426], [812, 1426], [527, 1262]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(11)));
      [295, 450, 605, 760].forEach((cx) => {
        upfader(U, cx, 997, 1156);
        U.text(cx - 27, 1230, 'A', 11), U.text(cx, 1230, 'THRU', 11), U.text(cx + 27, 1230, 'B', 11);
        [-13, 0, 13].forEach((dx) => U.dot(cx + dx, 1241, 2, INK));
        slide(U, cx - 27, 1249, cx + 27, 1281);
      });
      [372, 527, 682].forEach((x) => ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0'].forEach((t, i) => U.text(x, 997 + i * 15.9, t, 11)));
      U.line(266, 1313, 446, 1313), U.line(609, 1313, 790, 1313), U.line(266, 1306, 266, 1313), U.line(790, 1306, 790, 1313);
      U.text(527, 1313, 'CROSS FADER ASSIGN', 11);
      crossfader(U, 527, 1398, 90, { off: 0 });
      U.text(381, 1398, '‹A', 18), U.text(675, 1398, 'B›', 18);

      // master column
      head(850, 950, 109, 'MASTER');
      U.text(904, 127, 'LEVEL', 13);
      k(U, 904, 172, 28, grey);
      U.text(874, 214, '-∞', 12), U.text(928, 214, '0', 12);
      U.rect(884, 228, 926, 243, '#170405', 2);
      U.text(905, 236, 'CLIP', 10.5, '#ff5a5a', 'center', 700);
      const mm = [LED.red, LED.red, LED.amber, LED.amber, LED.amber, LED.amber].concat(Array(9).fill(LED.yellow));
      [877, 931].forEach((x) => (U.rect(x - 6, 272, x + 6, 628, '#050506', 6), ladder(U, x, 287, 23.3, mm, 2)));
      ['15', '12', '9', '6', '3', '0', '-3', '-6', '-9', '-12', '-15', '-18', '-21', '-24', '-27'].forEach((t, j) => U.text(904, 287 + j * 23.3, t, 10));
      U.text(877, 645, 'L', 11), U.text(904, 645, 'dB', 11), U.text(931, 645, 'R', 11);
      U.text(904, 695, 'BALANCE', 12);
      k(U, 904, 741, 28);
      U.text(878, 782, 'L', 12), U.text(930, 782, 'R', 12);
      U.part('lit', 904, 835, { w: U.l(75), h: U.l(34), col: 0xf26b00, label: 'CUE' });
      U.part('lit', 904, 889, { w: U.l(72), h: U.l(15), col: 0x2a78ff, label: 'BEAT FX', fg: '#fff', th: 1.6 });
      U.text(900, 938, 'BOOTH MONITOR', 11);
      k(U, 904, 983, 28);
      U.text(877, 1025, '-∞', 12), U.text(928, 1025, '0', 12);
      U.line(850, 1036, 950, 1036);
      U.text(903, 1052, 'EQ CURVE', 11);
      U.rect(850, 1060, 902, 1074, '#e8ebef', 2), U.text(876, 1067, 'ISOLATOR', 9, '#111', 'center', 700), U.text(921, 1067, 'EQ', 10);
      slide(U, 878, 1081, 930, 1114, 0.5);
      U.text(903, 1135, 'CH FADER', 11);
      slide(U, 878, 1163, 930, 1197);
      U.text(903, 1217, 'CROSS FADER', 11);
      slide(U, 878, 1247, 930, 1281);
      U.text(918, 1443, 'PROFESSIONAL MIXER', 10.5, DIM);
      U.text(1071, 1440, 'DJM-900NXS2', 18, '#f4f5f8', 'center', 700);

      // send/return and beat effects
      head(965, 1176, 107, 'SEND / RETURN');
      U.text(1028, 128, '1/4" JACK •  • USB', 10);
      slide(U, 1006, 138, 1054, 162, -0.4);
      U.text(1028, 174, 'RETURN TYPE', 10), U.text(1028, 185, 'AUX •  • INSERT', 10);
      slide(U, 1006, 192, 1054, 216, -0.4);
      U.rect(1097, 124, 1170, 215, '#060607', 8), U.rect(1105, 132, 1162, 188, '#3f4248', 5), U.rect(1108, 203, 1158, 211, '#b6e332', 3);
      U.text(1028, 235, 'LEVEL', 12), U.text(1135, 235, 'ON/OFF', 12);
      k(U, 1028, 286, 31);
      U.text(997, 322, 'MIN', 11), U.text(1062, 322, 'MAX', 11);
      U.part('button', 1135, 286, { r: U.l(39), col: 0x1a5fd8, glow: 0.5, h: 4 });
      U.part('hoop', 1135, 286, { r: U.l(42), tube: 0.9, z: 2.4 });
      head(965, 1176, 339, 'BEAT FX');
      U.rect(972, 350, 1172, 526, '#08090a', 4);
      P.screen(U.x(1008), U.y(378), U.l(128), U.l(102), { bezel: U.l(4), raise: 1, page: 'djm900fx', ppm: 6, frame: '#050506' });
      U.text(1072, 516, 'X-PAD', 12);
      U.rect(975, 535, 1170, 648, '#101115', 6);
      U.frame(975, 535, 1170, 648, '#3d4048', 2.5, 6);
      [['1/16', 1001, 564], ['1/8', 1048, 564], ['1/4', 1095, 564], ['1/2', 1141, 564], ['3/4', 1001, 618], ['1', 1048, 618], ['2', 1095, 618], ['4', 1141, 618]].forEach(([t, x, y]) => {
        U.frame(x - 20, y - 18, x + 20, y + 18, '#6b7079', 1, 2);
        U.text(x, y, t, 13);
      });
      U.rect(984, 584, 1161, 596, '#c9ced6', 6);
      U.text(985, 590, '‹', 20, '#111'), U.text(1160, 590, '›', 20, '#111');
      U.part('lit', 1010, 683, { w: U.l(62), h: U.l(30), col: 0x202228, glow: 0, label: '◀', fg: '#fff' });
      U.part('lit', 1136, 683, { w: U.l(62), h: U.l(30), col: 0x202228, glow: 0, label: '▶', fg: '#fff' });
      U.text(1072, 683, 'BEAT', 12), U.line(1048, 670, 1096, 670), U.line(1048, 697, 1096, 697);
      U.text(1002, 718, 'AUTO', 10.5), U.text(1002, 730, '/TAP', 10.5);
      U.button(1002, 755, 14, { col: 0x202228, h: 3.5 });
      U.button(1071, 745, 31, { col: 0x0e0f12, lit: 0x2fe25a, icon: 'TAP', fg: '#4cf06e', h: 4 });
      U.text(1137, 718, 'QUANTIZE', 10), U.text(1139, 729, '– UTILITY', 10, DIM);
      U.button(1142, 755, 13, { col: 0x202228, h: 3.5, icon: '●', fg: LED.red });
      U.rect(1121, 775, 1163, 787, '#8d929b', 2), U.text(1142, 781, 'WAKE UP', 8.5, '#111', 'center', 700);
      U.text(1071, 807, 'FX FREQUENCY', 12);
      [['LOW', 1001], ['MID', 1071], ['HI', 1142]].forEach(([t, x]) => {
        U.rect(x - 26, 818, x + 26, 854, '#2a86ff', 5);
        U.part('lit', x, 836, { w: U.l(44), h: U.l(28), col: 0x10203c, glow: 0.35, label: t, fg: '#8fd0ff' });
      });
      [['DELAY', 1030, 966], ['ECHO', 1022, 952], ['PING PONG', 1004, 937], ['SPIRAL', 1015, 922], ['REVERB', 1017, 907], ['TRANS', 1031, 893], ['FILTER', 1049, 880], ['FLANGER', 1096, 880], ['PHASER', 1116, 893], ['PITCH', 1123, 907], ['SLIP ROLL', 1137, 922], ['ROLL', 1125, 937], ['VINYL BRAKE', 1134, 951], ['HELIX', 1110, 966]].forEach(([t, x, y]) => U.text(x, y, t, 9.5));
      k(U, 1070, 930, 27, { dots: false, ang: 1.45 });
      [['CROSS', 1003, 1027], ['FADER', 1003, 1038], ['A', 1027, 1025], ['B', 1027, 1040], ['MIC', 1027, 1008], ['1', 1047, 995], ['2', 1063, 989], ['3', 1080, 989], ['4', 1095, 995], ['MASTER', 1128, 1008]].forEach(([t, x, y]) => U.text(x, y, t, 9.5));
      k(U, 1070, 1030, 27, { dots: false, ang: 0.6 });
      U.text(1072, 1096, 'TIME', 12);
      U.part('dial', 1071, 1140, { r: U.l(27), h: 15, top: 0x24262c });
      U.text(1072, 1216, 'LEVEL / DEPTH', 12);
      k(U, 1071, 1262, 30);
      U.text(1041, 1305, 'MIN', 11), U.text(1103, 1305, 'MAX', 11);
      U.text(1071, 1328, 'ON/OFF', 12);
      U.part('button', 1071, 1378, { r: U.l(39), col: 0x1a5fd8, glow: 0.5, h: 4 });
      U.part('hoop', 1071, 1378, { r: U.l(42), tube: 0.9, z: 2.4 });
      U.text(1062, 73, 'POWER ┘', 11);
    }, lod);
  });

  /* ------------------------------------------------------------- DJM-A9 */

  unit('djm-a9', 407.4, 458.3, 108, (G, lod) => {
    const W = 407.4, D = 458.3, rear = 34.5;
    body(G, W, D, rear, [['iec', 28], ['usb', 58], ['usb', 76], ['jack', 100], ['jack', 118], ['xlr', 146], ['rca', 128], ['rca', 166], ['rca', 186], ['rca', 214], ['rca', 232], ['rca', 256], ['rca', 274], ['rca', 296], ['rca', 314], ['xlr', 278], ['jack', 328], ['jack', 346]]);
    // the Bluetooth aerial
    cyl(G, 4.5, 4.5, 36, paint(0x141518, 0.5, 0.4), 26 - W / 2, 70, -D / 2 + 8, 16);
    cyl(G, 3, 4.5, 10, paint(0x141518, 0.5, 0.4), 26 - W / 2, 106, -D / 2 + 8, 16);
    rbox(G, 8, 8, rear - 8, 2, paint(0xc9a24a, 0.3, 0.9), 26 - W / 2, 68, -D / 2 + 8 + (rear - 8) / 2);
    panel(G, 'djm-a9', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      brushed(P, '#090a0c');
      const U = pen(P, frame(364, 150, 2.607, 1, 1));
      const sw = (x, y, on, o = {}) => U.part('lit', x, y, { w: U.l(o.w || 35), h: U.l(o.h || 24), col: o.col || 0x14213a, glow: on != null ? on : 0.3, label: o.label, fg: o.fg || '#7fc4ff', th: o.th || 2.2 });
      const ring = (x, y, w, h, col) => U.rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, col, 5);
      // section lines
      [494, 624, 1086, 1196].forEach((x) => U.line(x, x === 494 ? 290 : 190, x, x === 1196 ? 1200 : 1180, '#d9dde3', 2.4));
      [741, 853, 965].forEach((x) => (U.line(x, 220, x, 625, '#aab0b9', 1.8), U.line(x, 645, x, 735, '#aab0b9', 1.8), U.line(x, 750, x, 848, '#aab0b9', 1.8), U.line(x, 860, x, 1125, '#aab0b9', 1.8)));
      [636, 742].forEach((y) => U.line(626, y, 1077, y, '#c9ced6', 2));
      U.line(508, 550, 620, 550), U.line(508, 896, 620, 896), U.line(1100, 1034, 1190, 1034);
      [[386, 175], [686, 175], [1103, 175], [1404, 175], [386, 581], [604, 828], [386, 870], [852, 828], [852, 608], [1217, 828], [1404, 828], [386, 1216], [488, 1216], [615, 1216], [647, 1216], [1060, 1216], [1092, 1216], [1404, 1216], [852, 1100]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(8)));

      // USB
      U.text(493, 185, 'USB', 14);
      U.text(435, 200, '▭ A', 11), U.text(555, 200, '▭ B', 11);
      U.rect(388, 214, 601, 281, '#07080a', 6);
      [[393, 475], [512, 595]].forEach(([a, b]) => (U.rect(a, 220, b, 262, '#35383e', 4), U.rect(a, 269, b, 276, '#1e6cff', 2)));
      // microphones
      U.text(433, 299, 'MIC', 12);
      [[336, '1'], [399, '2']].forEach(([y, t]) => (k(U, 433, y, 17, grey), U.text(398, y + 2, t, 10), U.text(412, y + 22, '-∞', 10), U.text(453, y + 22, '0', 10)));
      U.text(471, 370, 'LEVEL', 10), U.line(466, 336, 470, 336), U.line(470, 336, 470, 362), U.line(470, 378, 470, 399), U.line(466, 399, 470, 399);
      k(U, 433, 470, 17), k(U, 433, 533, 17);
      U.text(401, 473, 'HI', 11), U.text(397, 535, 'LOW', 11), U.text(470, 505, 'EQ', 11);
      [495, 558].forEach((y) => (U.text(413, y, '-12', 9), U.text(453, y, '+12', 9)));
      U.text(433, 582, 'TALKOVER', 11);
      U.button(433, 605, 11, { col: 0x202228, icon: '●', fg: LED.red, h: 3 });
      U.text(433, 642, 'MIC FX', 11);
      U.line(433, 680, 433, 806, '#c9ced6', 1.5);
      [['ECHO', 667], ['PITCH', 721], ['MEGA\nPHONE', 775]].forEach(([t, y]) => (ring(433, y, 40, 28, '#1f7cff'), sw(433, y, 0.3, { label: t })));
      const param = (x, y, a, b) => {
        U.text(x, y - 34, 'PARAMETER', 10.5);
        U.dot(x, y, 26, '#33363c');
        k(U, x, y, 21, { top: '#24262b' });
        U.text(x - 25, y + 26, a, 9), U.text(x + 25, y + 26, b, 9);
      };
      param(433, 849, 'LOW', 'HI');
      U.text(433, 911, 'MIC REVERB', 10.5);
      ring(433, 937, 40, 28, '#1f7cff'), sw(433, 937, 0.35, { label: 'ON' });
      param(433, 1001, 'MIN', 'MAX');
      U.text(433, 1067, 'BEAT FX', 9), U.rect(427, 1081, 439, 1087, BLUE, 2);
      U.text(433, 1111, 'MIC', 11), U.text(433, 1125, '– PUSH TO TALK', 8.5);
      U.button(433, 1153, 16, { col: 0x10213f, lit: 0x1f7cff, icon: 'ON', fg: '#8fd0ff', h: 3 });
      // phantom, bluetooth, MIDI, colour effects
      U.text(559, 301, '— MIC 1 PHANTOM —', 9.5), U.text(559, 316, '– ON/OFF', 9);
      ring(559, 337, 40, 28, '#ff3b30'), sw(559, 337, 0.55, { col: 0x8c1a14, label: '+48V', fg: '#fff' });
      U.text(559, 370, '— BLUETOOTH —', 9.5), U.text(559, 381, '– PAIRING', 9);
      sw(559, 402, 0, { col: 0x202228, label: 'ᛒ', fg: BLUE });
      U.text(559, 434, '— MIDI —', 9.5), U.text(559, 450, 'ON/OFF', 10);
      sw(559, 471, 0, { col: 0x202228, label: '━', fg: BLUE });
      U.text(559, 503, 'START/STOP', 10);
      sw(559, 524, 0, { col: 0x202228, label: '▶/■', fg: BLUE });
      U.text(559, 563, 'SOUND COLOR FX', 11.5, '#fff');
      U.frame(512, 576, 609, 591, INK, 1.4, 3), U.text(551, 584, 'CENTER LOCK', 9.5), U.rect(590, 579, 605, 588, INK, 3);
      U.text(559, 598, 'OFF •  • ON', 9);
      slide(U, 543, 606, 576, 624, 0.5);
      [['SPACE', 531, 668], ['DUB\nECHO', 586, 668], ['CRUSH', 531, 721], ['SWEEP', 586, 721], ['NOISE', 531, 774], ['FILTER', 586, 774]].forEach(([t, x, y]) => (ring(x, y, 39, 26, '#cdd1d8'), sw(x, y, 0, { col: 0x17191d, label: t, fg: '#fff', w: 34, h: 21 })));
      param(559, 849, 'MIN', 'MAX');
      U.text(559, 911, 'HEADPHONES A', 11.5, '#fff');
      [['LINK\nCUE', 532], ['MONO\nSPLIT', 586]].forEach(([t, x]) => (ring(x, 937, 37, 27, '#d99021'), sw(x, 937, 0, { col: 0x17191d, label: t, fg: '#ffb02e', w: 32, h: 22 })));
      U.text(558, 969, 'MIX', 11);
      k(U, 558, 1000, 20), U.text(535, 1032, 'CUE', 9.5), U.text(590, 1032, 'MASTER', 9.5);
      U.text(558, 1043, 'LEVEL', 11);
      k(U, 558, 1075, 20), U.text(535, 1106, '-∞', 10), U.text(577, 1106, '0', 10);
      U.text(558, 1124, 'PHONES A', 10.5);
      U.part('jack', 558, 1158, { r: U.l(12) });
      U.part('jack', 558, 1205, { r: U.l(14), gold: true });

      // four channels
      const meter = [LED.red, LED.amber, LED.amber, LED.amber, LED.amber].concat(Array(10).fill(LED.green));
      [686, 798, 910, 1022].forEach((cx, i) => {
        U.text(cx - 26, 222, 'DIGITAL', 8), U.text(cx + 1, 222, 'LINE', 8), U.text(cx + 27, 222, 'PHONO', 8);
        U.text(cx - 30, 236, '▭ B', 8), U.text(cx - 30, 250, '▭ A', 8), U.text(cx - 33, 262, 'ᛒ', 9);
        U.text(cx + 35, 236, 'RETURN', 8), U.text(cx + 35, 250, '▯USB', 8);
        k(U, cx, 247, 18, { dots: false, ang: 0.3 });
        U.text(cx - 30, 292, String(i + 1), 28, '#f4f5f7', 'center', 700);
        U.text(cx, 296, 'TRIM', 10);
        k(U, cx, 325, 19, grey);
        U.text(cx - 20, 350, '-∞', 10), U.text(cx + 19, 350, '+9', 9);
        U.text(cx - 23, 364, 'EQ/', 8.5), U.text(cx - 23, 373, 'ISO', 8.5);
        [['HI', 373, 408], ['MID', 458, 492], ['LOW', 542, 577]].forEach(([t, ty, y]) => (U.text(cx, ty, t, 10), k(U, cx, y, 22), U.text(cx - 20, y + 30, '-26/-∞', 8), U.text(cx + 19, y + 30, '+6', 9)));
        U.rect(cx - 57, 307, cx - 47, 562, '#050506', 5);
        ladder(U, cx - 52, 315, 17, meter, 1, 3.4);
        ['12', '9', '6', '3', '0', '-3', '-6', '-9', '-12', '-15', '-18', '-21', '-24', '-27', '-30'].forEach((t, j) => U.text(cx - 41, 315 + j * 17, t, 7.5, DIM));
        U.text(cx - 41, 569, 'dB', 7.5, DIM);
        U.text(cx, 648, 'COLOR', 10), U.rect(cx - 10, 655, cx + 10, 664, '#e8ebef', 2), U.text(cx, 660, 'LOCK', 7, '#111');
        U.dot(cx, 693, 33, '#0a0b0d');
        for (let a = 0; a <= 10; a++) U.dot(cx + Math.cos(PI * (0.75 + 0.15 * a)) * 37, 693 + Math.sin(PI * (0.75 + 0.15 * a)) * 37, 1.6, INK);
        k(U, cx, 693, 29, { ...silver, dots: false });
        U.text(cx - 28, 726, 'LOW', 9), U.text(cx + 27, 726, 'HI', 9);
        U.text(cx - 37, 769, 'A', 10), U.text(cx + 29, 769, 'B', 10);
        U.part('lit', cx - 21, 789, { w: U.l(46), h: U.l(23), col: 0xf26b00, label: 'CUE' });
        ring(cx + 29, 789, 33, 25, '#e0901c'), U.part('lit', cx + 29, 789, { w: U.l(28), h: U.l(20), col: 0x1a1509, glow: 0.2, label: 'CUE', fg: '#ffb02e' });
        U.rect(cx - 28, 825, cx - 16, 832, BLUE, 2), U.text(cx + 8, 829, 'BEAT FX', 9);
      });
      U.rect(633, 855, 1077, 1240, '#0a0b0d', 6), U.frame(633, 855, 1077, 1240, '#2c2e34', 1.6, 6);
      [[648, 871], [1062, 871], [648, 1216], [1062, 1216]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(8)));
      [686, 798, 910, 1022].forEach((cx) => {
        upfader(U, cx, 906, 1022, { half: 37, cl: 23, cw: 52, over: 10 });
        U.text(cx - 20, 1075, 'A', 9), U.text(cx, 1075, 'THRU', 9), U.text(cx + 20, 1075, 'B', 9);
        [-10, 0, 10].forEach((dx) => U.dot(cx + dx, 1083, 1.5, INK));
        slide(U, cx - 20, 1090, cx + 20, 1111);
      });
      [740, 852, 964].forEach((x) => ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0'].forEach((t, i) => U.text(x, 906 + i * 11.6, t, 8.5)));
      U.line(665, 1136, 798, 1136), U.line(910, 1136, 1044, 1136), U.line(665, 1131, 665, 1136), U.line(1044, 1131, 1044, 1136);
      U.text(854, 1136, 'CROSSFADER ASSIGN', 9);
      crossfader(U, 855, 1197, 66, { tall: 31, w: 52, l: 24 });
      U.text(750, 1197, '‹A', 13), U.text(960, 1197, 'B›', 13);

      // master
      U.text(1146, 185, 'MASTER', 13, '#fff');
      U.text(1146, 199, 'LEVEL', 10);
      k(U, 1146, 232, 22, { ...grey, ang: -1.1 });
      U.text(1178, 215, '0dB', 8), U.text(1125, 261, '-∞', 10), U.text(1168, 261, '+5dB', 8);
      U.rect(1131, 273, 1162, 284, '#170405', 2), U.text(1146, 279, 'CLIP', 8, '#ff5a5a');
      U.text(1119, 297, 'L', 9), U.text(1146, 297, 'dB', 9), U.text(1174, 297, 'R', 9);
      const mm = [LED.red, LED.red, LED.amber, LED.amber, LED.amber, LED.amber].concat(Array(9).fill(LED.green));
      [1119, 1174].forEach((x) => (U.rect(x - 5, 307, x + 5, 562, '#050506', 5), ladder(U, x, 315, 17, mm, 2, 3.4)));
      ['9', '6', '3', '0', '-3', '-6', '-9', '-12', '-15', '-18', '-21', '-24', '-27', '-30', '-33'].forEach((t, j) => U.text(1146, 316 + j * 17, t, 8.5));
      U.text(1146, 580, 'BOOTH EQ', 10);
      k(U, 1146, 609, 16), U.text(1113, 608, 'HI', 9.5), U.text(1127, 627, '-12', 8), U.text(1163, 627, '+6', 8);
      k(U, 1146, 660, 16), U.text(1110, 660, 'LOW', 9.5), U.text(1127, 678, '-12', 8), U.text(1163, 678, '+6', 8);
      U.text(1146, 690, 'BOOTH LEVEL', 9.5);
      k(U, 1146, 723, 22), U.text(1121, 748, '-∞', 10), U.text(1167, 748, '0', 10);
      U.text(1110, 769, 'A', 10), U.text(1165, 769, 'B', 10);
      U.part('lit', 1125, 789, { w: U.l(46), h: U.l(23), col: 0xf26b00, label: 'CUE' });
      ring(1175, 789, 33, 25, '#e0901c'), U.part('lit', 1175, 789, { w: U.l(28), h: U.l(20), col: 0x1a1509, glow: 0.2, label: 'CUE', fg: '#ffb02e' });
      U.rect(1118, 825, 1130, 832, BLUE, 2), U.text(1155, 829, 'BEAT FX', 9);
      U.text(1146, 860, 'HEADPHONES B', 10.5, '#fff');
      [['LINK\nCUE', 1117], ['MONO\nSPLIT', 1175]].forEach(([t, x]) => (ring(x, 884, 34, 26, '#d99021'), sw(x, 884, 0, { col: 0x17191d, label: t, fg: '#ffb02e', w: 29, h: 21 })));
      U.text(1146, 913, 'MIX', 10), k(U, 1146, 940, 16), U.text(1124, 960, 'CUE', 8), U.text(1172, 960, 'MASTER', 8);
      U.text(1146, 976, 'LEVEL', 10), k(U, 1146, 1003, 16), U.text(1127, 1023, '-∞', 9), U.text(1163, 1023, '0', 9);
      U.text(1146, 1044, 'EQ CURVE', 9.5), U.text(1115, 1065, 'ISO', 9), U.text(1177, 1065, 'EQ', 9);
      slide(U, 1132, 1056, 1161, 1075, 0.4);
      U.text(1146, 1085, 'CH FADER', 9.5), slide(U, 1132, 1108, 1161, 1126);
      U.text(1146, 1138, 'CROSSFADER', 9.5), slide(U, 1132, 1160, 1161, 1180);

      // multi I/O and beat effects
      U.text(1310, 185, 'MULTI I/O', 13, '#fff');
      U.text(1240, 205, 'SEND CH', 9.5), U.text(1310, 205, 'INSERT SOURCE', 8.5), U.text(1310, 216, 'RETURN', 8.5);
      [['MIC', 1227, 217], ['CF.A', 1250, 217], ['CF.B', 1265, 227], ['MASTER', 1272, 237], ['4', 1215, 226], ['3', 1215, 237], ['2', 1215, 248], ['1', 1215, 259]].forEach(([t, x, y]) => U.text(x, y, t, 7.5));
      k(U, 1240, 241, 19, { dots: false, ang: 2.3 });
      slide(U, 1301, 228, 1319, 260, -0.4, true), U.text(1310, 269, '▯USB', 8.5);
      U.text(1372, 205, '▯USB', 9.5), U.rect(1350, 215, 1395, 270, '#060607', 5), U.rect(1356, 221, 1389, 262, '#3f4248', 3);
      U.text(1381, 282, '5V⎓2.1A', 7.5), U.rect(1364, 316, 1377, 323, BLUE, 2);
      U.text(1241, 285, 'SEND LEVEL', 9.5), k(U, 1241, 318, 22), U.text(1220, 346, 'MIN', 8), U.text(1263, 346, 'MAX', 8);
      U.text(1310, 292, 'INSERT', 9.5), U.button(1310, 320, 16, { col: 0x14213a, icon: '●', fg: '#2f8fff', h: 3.5 });
      U.text(1312, 357, 'BEAT FX', 13, '#fff');
      U.rect(1218, 368, 1402, 526, '#07080a', 4);
      P.screen(U.x(1228), U.y(391), U.l(168), U.l(128), { bezel: U.l(5), raise: 1, page: 'djma9fx', ppm: 5, frame: '#050506' });
      U.text(1310, 535, 'X-PAD', 10.5);
      U.rect(1222, 545, 1398, 585, '#2c2e33', 4), U.rect(1228, 551, 1392, 556, '#1e6cff', 2);
      for (let x = 1232; x < 1392; x += 26) U.line(x, 560, x, 578, '#8b9099', 1);
      sw(1264, 618, 0, { col: 0x202228, label: '◀', fg: '#fff', w: 39, h: 20 }), sw(1356, 618, 0, { col: 0x202228, label: '▶', fg: '#fff', w: 39, h: 20 });
      U.text(1310, 618, 'BEAT', 10), U.line(1292, 608, 1328, 608), U.line(1292, 628, 1328, 628);
      U.text(1259, 644, 'AUTO', 8.5), U.text(1259, 653, '/TAP', 8.5), U.button(1259, 670, 11, { col: 0x202228, h: 3 });
      U.button(1310, 663, 22, { col: 0x0e0f12, lit: 0x2fe25a, icon: 'TAP', fg: '#4cf06e', h: 3.5 });
      U.text(1361, 644, 'QUANTIZE', 8.5), U.text(1359, 653, '– UTILITY', 8.5, DIM), U.button(1360, 670, 11, { col: 0x202228, icon: '●', fg: LED.red, h: 3 });
      U.rect(1344, 684, 1376, 694, '#8d929b', 2), U.text(1360, 689, 'WAKE UP', 6.5, '#111');
      U.text(1310, 708, 'FX FREQUENCY', 10);
      [['LOW', 1259], ['MID', 1310], ['HI', 1361]].forEach(([t, x]) => (ring(x, 729, 39, 25, '#2a86ff'), sw(x, 729, 0.35, { col: 0x10203c, label: t, fg: '#8fd0ff', w: 34, h: 20 })));
      [['FLANGER', 1290, 760], ['PHASER', 1328, 760], ['REVERB', 1279, 770], ['FILTER', 1341, 770], ['HELIX', 1273, 780], ['TRIPLET FILTER', 1361, 780], ['SPIRAL', 1268, 791], ['TRANS', 1351, 791], ['PING PONG', 1261, 802], ['ROLL', 1349, 802], ['ECHO', 1274, 812], ['TRIPLET ROLL', 1360, 812], ['DELAY', 1281, 822], ['MOBIUS', 1342, 822]].forEach(([t, x, y]) => U.text(x, y, t, 7.2));
      k(U, 1310, 797, 21, { dots: false, ang: -2.5 });
      ['1', '2', '3', '4'].forEach((t, i) => (ring(1248 + i * 41.5, 873, 28, 19, '#1f7cff'), sw(1248 + i * 41.5, 873, 0.3, { label: t, w: 24, h: 15 })));
      U.text(1310, 897, 'CH SELECT', 9.5);
      ['MIC', 'CF.A', 'CF.B', 'MST'].forEach((t, i) => (ring(1248 + i * 41.5, 921, 28, 19, '#1f7cff'), sw(1248 + i * 41.5, 921, 0.3, { label: t, w: 24, h: 15 })));
      U.text(1310, 964, 'TIME', 10), U.part('dial', 1310, 997, { r: U.l(21), h: 15, top: 0x24262c });
      U.text(1310, 1051, 'LEVEL / DEPTH', 10), k(U, 1310, 1084, 22), U.text(1288, 1116, 'MIN', 9), U.text(1333, 1116, 'MAX', 9);
      U.text(1310, 1140, 'ON/OFF', 10);
      U.part('button', 1310, 1178, { r: U.l(26), col: 0x1a5fd8, glow: 0.5, h: 4 });
      U.part('hoop', 1310, 1178, { r: U.l(29), tube: 0.9, z: 2.4 });
      U.text(1275, 1228, 'PROFESSIONAL MIXER', 8.5, DIM), U.text(1352, 1226, 'DJM-A9', 14, '#f4f5f8', 'center', 700);
    }, lod);
  });

  /* ------------------------------------------------------------ DJM-V10 */

  unit('djm-v10', 437.6, 467, 108, (G, lod) => {
    const W = 437.6, D = 467, rear = 14.3;
    body(G, W, D, rear, [['iec', 26], ['jack', 45], ['xlr', 72], ['rca', 96], ['rca', 110], ['rca', 124], ['rca', 137], ['rca', 164], ['rca', 178], ['rca', 205], ['rca', 219], ['rca', 246], ['rca', 273], ['rca', 287], ['jack', 312], ['jack', 334], ['jack', 357], ['xlr', 385], ['usb', 404]]);
    panel(G, 'djm-v10', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      brushed(P, '#090a0c');
      const U = pen(P, frame(91, 145, 3.866, 1, 1));
      const dotRow = (cx, cy, r) => {
        for (let i = 0; i < 9; i++) {
          const a = PI * (0.75 + (1.5 * i) / 8);
          U.dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2 + (i * 3.4) / 8, INK);
        }
      };
      const press = (x, y, r, o = {}) => U.button(x, y, r, { col: o.col || 0x17181c, h: o.h || 3.4, ...o });
      const lamp = (x, y, col) => (U.button(x, y, 17, { col: 0x17181c, h: 3 }), U.part('button', x, y, { r: U.l(6), col, glow: 0.9, h: 4.6 }));
      // frame lines round the sections
      const ln = (a, b, c, d) => U.line(a, b, c, d, '#e3e6ea', 2.6);
      ln(352, 196, 352, 800), ln(352, 812, 352, 905), ln(112, 434, 340, 434), ln(112, 810, 352, 810), ln(112, 1024, 340, 1024), ln(112, 1515, 352, 1515);
      ln(353, 906, 1283, 906), ln(353, 1024, 1283, 1024), ln(353, 1120, 1283, 1120), ln(353, 1238, 1283, 1238), ln(353, 1025, 353, 1119), ln(353, 1239, 353, 1876);
      ln(1296, 196, 1296, 1186), ln(1436, 196, 1436, 1186), ln(1296, 1186, 1436, 1186), ln(1308, 906, 1422, 906), ln(1308, 1024, 1422, 1024), ln(1308, 1120, 1422, 1120);
      ln(1436, 250, 1436, 852), ln(1608, 196, 1608, 855), ln(1296, 1196, 1296, 1840), ln(1436, 1196, 1436, 1840), ln(1308, 1500, 1422, 1500), ln(352, 1530, 352, 1840);
      [515, 670, 824, 979, 1134].forEach((x) => (ln(x, 214, x, 894), ln(x, 915, x, 1015), ln(x, 1035, x, 1108), ln(x, 1130, x, 1228), ln(x, 1248, x, 1300), ln(x, 1330, x, 1370), ln(x, 1578, x, 1698)));
      [[124, 180], [665, 180], [1207, 180], [1748, 180], [124, 587], [1276, 544], [124, 986], [822, 933], [370, 1214], [823, 1214], [1277, 1214], [1748, 619], [1748, 759], [1478, 1529], [1748, 1334], [124, 1252], [125, 1838], [334, 1838], [379, 1838], [1268, 1838], [1313, 1838], [1748, 1838], [379, 1337], [823, 1337], [1268, 1337]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(12)));

      // USB and MIDI
      U.text(228, 203, 'USB/MIDI', 18, '#fff');
      U.text(172, 226, 'A', 14), U.text(284, 226, 'B', 14), U.text(228, 224, '▭', 16);
      [[137, 207], [249, 320]].forEach(([a, b]) => (U.rect(a, 240, b, 334, '#060607', 8), U.rect(a + 8, 248, b - 8, 306, '#3f4248', 5), U.rect(a + 8, 321, b - 8, 330, LED.amber, 3)));
      U.text(172, 357, 'ON', 11), U.text(284, 357, 'START / STOP', 11), U.text(228, 387, 'MIDI', 11);
      U.line(192, 387, 210, 387), U.line(246, 387, 264, 387);
      lamp(172, 387, LED.amber), lamp(284, 387, LED.red);
      U.rect(258, 413, 312, 425, '#b9bec6', 2), U.text(285, 419, 'WAKE UP', 9, '#111', 'center', 700);
      // microphones
      U.text(228, 447, 'MIC', 18, '#fff');
      U.text(228, 468, 'LEVEL', 11), U.line(182, 468, 204, 468), U.line(252, 468, 274, 468);
      U.text(182, 483, 'MIC 1', 11), U.text(275, 483, 'MIC 2', 11);
      [182, 274].forEach((x) => (k(U, x, 522, 24, grey), U.text(x - 32, 556, '-∞', 12), U.text(x + 23, 556, '0', 12)));
      U.text(228, 575, 'EQ', 11), U.line(181, 575, 214, 575), U.line(242, 575, 275, 575);
      U.text(182, 590, 'LOW', 11), U.text(275, 590, 'HI', 11);
      [182, 274].forEach((x) => (k(U, x, 629, 24), U.text(x - 31, 662, '–12', 11), U.text(x + 28, 662, '+12', 11)));
      U.button(176, 708, 6, { col: 0xff3b30, glow: 0.9, h: 2 });
      U.text(145, 724, 'OFF', 11), U.text(176, 724, 'ON', 11), U.text(213, 712, 'TALK', 10), U.text(220, 724, 'OVER', 10);
      slide(U, 143, 744, 208, 772);
      U.text(284, 706, 'BEAT FX', 11), U.text(284, 718, 'ASSIGN', 11);
      press(284, 758, 24, { lit: 0xff4d45 });
      // filter, sends, built-in effects
      U.text(228, 823, 'FILTER', 17, '#fff');
      press(172, 861, 24, { icon: 'LPF' }), press(283, 861, 24, { icon: 'HPF' });
      U.text(228, 923, 'RESONANCE', 12);
      k(U, 227, 973, 22, { top: '#24262b' }), U.part('hoop', 227, 973, { r: U.l(23), tube: 0.8 });
      U.text(191, 1010, 'MIN', 10), U.text(266, 1010, 'MAX', 10);
      U.text(228, 1038, 'SEND', 17, '#fff');
      [['SHORT|DELAY', 149, 1077], ['LONG|DELAY', 228, 1077], ['EXT 1', 306, 1077], ['DUB|ECHO', 149, 1168], ['REVERB', 228, 1168], ['EXT 2', 306, 1168]].forEach(([t, x, y]) => {
        U.dot(x, y, 27, '#2b2d33');
        press(x, y, 23, {});
        U.part('lit', x, y, { w: U.l(36), h: U.l(26), col: 0x17181c, glow: 0, label: t.replace('|', '\n'), fg: '#fff', th: 3.6 });
      });
      U.line(170, 1098, 184, 1111), U.line(206, 1098, 192, 1111), U.line(170, 1145, 184, 1132), U.line(206, 1145, 192, 1132);
      U.text(188, 1122, 'BUILT-IN', 11, ORANGE), U.text(306, 1122, 'EXTERNAL', 11, ORANGE);
      U.frame(182, 1209, 274, 1225, INK, 1.4, 2), U.text(228, 1217, 'MASTER MIX', 11);
      lamp(228, 1249, LED.amber);
      U.text(169, 1273, 'SIZE /', 11), U.text(169, 1286, 'FEEDBACK', 11), U.text(286, 1286, 'TIME', 11);
      [[168, 1337], [285, 1337], [168, 1457], [285, 1457]].forEach(([x, y]) => k(U, x, y, 30));
      [[1383, 'MIN', 'MAX'], [1503, 'LOW', 'HI']].forEach(([y, a, b]) => (U.text(136, y, a, 10), U.text(203, y, b, 10)));
      U.text(253, 1383, 'MIN', 10), U.text(321, 1383, 'MAX', 10), U.text(253, 1503, 'MIN', 10), U.text(321, 1503, 'MAX', 10);
      U.text(169, 1407, 'TONE', 11), U.frame(232, 1399, 341, 1415, INK, 1.4, 2), U.text(286, 1407, 'MASTER MIX LEVEL', 10);
      // headphones A
      U.text(228, 1530, 'HEADPHONES A', 16, '#fff');
      U.text(160, 1549, 'LINK', 11), U.text(228, 1549, 'PRE EQ', 11), U.text(296, 1549, 'MONO SPLIT', 11);
      press(160, 1578, 18, { icon: 'CUE', fg: '#ffb02e' }), lamp(228, 1578, LED.amber), lamp(296, 1578, LED.amber);
      U.text(160, 1622, 'MIX', 11), U.text(295, 1622, 'LEVEL', 11);
      k(U, 160, 1671, 32), k(U, 295, 1671, 32);
      U.text(125, 1718, 'CUE', 10), U.text(196, 1718, 'MASTER', 10), U.text(259, 1718, '–∞', 12), U.text(322, 1718, '0', 12);
      U.text(228, 1785, 'PHONES A', 11);
      U.part('jack', 193, 1822, { r: U.l(20), gold: true });
      U.part('jack', 262, 1822, { r: U.l(17) });

      // six channels
      const meter = [LED.red, LED.white, LED.white, LED.white, LED.white].concat(Array(10).fill(LED.amber));
      [437, 592, 746, 901, 1056, 1211].forEach((cx, i) => {
        const phono = i !== 1 && i !== 4;
        U.text(cx - 37, 221, 'DIGITAL', 9), U.text(cx + 1, 221, 'LINE', 9);
        U.text(cx + 45, 221, phono ? 'PHONO' : 'MULTI I/O', 9);
        if (phono) U.frame(cx + 26, 214, cx + 66, 228, INK, 1.2, 2);
        U.text(cx - 46, 242, '▭ B', 9), U.text(cx - 46, 263, '▭ A', 9);
        U.text(cx + 50, 242, 'BUILT-IN', 8.5, ORANGE), U.text(cx + 48, 263, i === 5 ? 'EXT 2' : 'EXT 1', 8.5, ORANGE);
        U.text(cx + 52, 284, i === 0 || i === 5 ? 'BUILT-IN' : 'EXT 2', 8.5, ORANGE);
        if (i === 0 || i === 5) U.text(cx + 52, 295, 'EXT 1', 8.5, ORANGE), U.text(cx + 52, 305, 'EXT 2', 8.5, ORANGE), U.frame(cx + 36, 278, cx + 70, 310, ORANGE, 1, 3);
        k(U, cx, 262, 24, { dots: false });
        U.text(cx - 32, 312, 'TRIM', 11), U.text(cx + 42, 358, 'COMP', 11);
        k(U, cx - 34, 355, 24, grey), U.text(cx - 61, 392, '-∞', 11), U.text(cx - 5, 392, '+9', 10);
        dotRow(cx + 41, 399, 26);
        k(U, cx + 41, 399, 17, { dots: false, ang: 2.5, ptr: '#ffd23a' });
        U.text(cx - 51, 432, String(i + 1), 32, '#f4f5f7', 'center', 700);
        [['EQ', 'HI', 485], ['HI', 'MID', 602], ['LOW', 'MID', 720], ['LOW', '', 838]].forEach(([a, b, y], j) => {
          if (j === 0) U.text(cx + 48, 449, 'EQ', 11), U.text(cx + 46, 469, 'HI', 10);
          else if (j === 3) U.text(cx + 52, 802, 'LOW', 10);
          else U.text(cx + 46, y - 36, a, 10), U.text(cx + 46, y - 23, b, 10);
          k(U, cx, y, 31);
          U.text(cx - 30, y + 44, j === 0 || j === 3 ? '-∞' : '-26', 10.5), U.text(cx + 29, y + 44, '+6', 10.5);
        });
        U.rect(cx - 72, 466, cx - 59, 862, '#55585f', 6);
        ladder(U, cx - 65, 487, 25.1, meter, 1, 4);
        ['12', '9', '6', '3', '0', '-3', '-6', '-9', '-12', '-15', '-18', '-21', '-24', '-27', '-30'].forEach((t, j) => U.text(cx - 50, 487 + j * 25.1, t, 8, DIM));
        U.text(cx - 49, 860, 'dB', 8, DIM);
        // filter, effect assign, send, cue
        U.text(cx - 52, 924, 'FILTER', 10.5);
        dotRow(cx, 974, 42);
        k(U, cx, 974, 24, { dots: false, ang: 2.5, top: '#2a2d33' }), U.part('hoop', cx, 974, { r: U.l(17), tube: 0.9, z: U.l(48) });
        U.text(cx - 51, 1041, 'BEAT FX', 9), U.text(cx - 52, 1052, 'ASSIGN', 9);
        press(cx, 1076, 24, { lit: 0xff4d45 });
        U.text(cx - 53, 1136, 'SEND', 10.5);
        dotRow(cx, 1178, 43);
        k(U, cx, 1178, 30, { dots: false, ang: 2.5 });
        U.text(cx - 2, 1255, 'A', 10), U.text(cx + 50, 1255, 'B', 10);
        press(cx - 35, 1277, 24, { lit: 0xffb02e, icon: 'CUE', fg: '#ffb02e' });
        lamp(cx + 35, 1286, LED.amber);
      });
      U.rect(359, 1315, 1283, 1876, '#0a0b0d', 6);
      [[379, 1337], [823, 1337], [1268, 1337]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(12)));
      [437, 592, 746, 901, 1056, 1211].forEach((cx, i) => {
        U.text(cx - 3, 1345, String(i + 1), 30, '#f4f5f7', 'center', 700);
        upfader(U, cx, 1390, 1560, { half: 50, cl: 34, cw: 78, over: 14, pos: 0.5 });
        U.text(cx - 29, 1640, 'A', 10), U.text(cx, 1640, 'THRU', 10), U.text(cx + 29, 1640, 'B', 10);
        [-13, 0, 13].forEach((dx) => U.dot(cx + dx, 1651, 2, INK));
        slide(U, cx - 30, 1660, cx + 30, 1694);
      });
      [513, 668, 823, 978, 1133].forEach((x) => ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0'].forEach((t, i) => U.text(x, 1390 + i * 17, t, 10)));
      U.line(406, 1722, 737, 1722), U.line(912, 1722, 1242, 1722), U.line(406, 1714, 406, 1722), U.line(1242, 1714, 1242, 1722);
      U.text(824, 1723, 'CROSSFADER ASSIGN', 11);
      crossfader(U, 824, 1810, 98, { tall: 46, w: 80, l: 42 });
      U.text(673, 1810, 'A', 18), U.text(975, 1810, 'B', 18);

      // master, isolator, booth
      U.text(1435, 216, 'MASTER', 22, '#fff');
      U.text(1366, 254, 'LEVEL', 16), U.text(1519, 254, 'ISOLATOR', 16);
      k(U, 1366, 357, 30, { ...grey, ang: -1.1 });
      U.text(1412, 333, '0dB', 9), U.text(1334, 401, '–∞', 12), U.text(1401, 401, '+5dB', 9);
      U.rect(1343, 424, 1391, 439, '#170405', 2), U.text(1367, 431, 'CLIP', 9, '#ff5a5a');
      const mm = [LED.red, LED.red, LED.white, LED.white, LED.white, LED.white].concat(Array(9).fill(LED.amber));
      [1336, 1394].forEach((x) => (U.rect(x - 7, 466, x + 7, 862, '#222429', 6), ladder(U, x, 487, 25.1, mm, 2, 4)));
      ['9', '6', '3', '0', '-3', '-6', '-9', '-12', '-15', '-18', '-21', '-24', '-27', '-30', '-33'].forEach((t, j) => U.text(1365, 487 + j * 25.1, t, 10));
      U.text(1336, 878, 'L', 11), U.text(1365, 878, 'dB', 11), U.text(1394, 878, 'R', 11);
      U.text(1520, 295, 'ON', 12), press(1520, 331, 19, { icon: '●', fg: LED.red });
      [['HI', 366, 442], ['MID', 541, 617], ['LOW', 716, 792]].forEach(([t, ty, y]) => {
        U.text(1520, ty, t, 13);
        dots(U, 1520, y, 61);
        U.part('dial', 1520, y, { r: U.l(46), h: 17, top: 0x2a2c32 });
        U.text(1470, y + 60, '–∞', 13), U.text(1568, y + 60, '+9', 11);
      });
      U.text(1331, 923, 'FILTER', 10.5);
      dotRow(1366, 974, 42), k(U, 1366, 974, 24, { dots: false, ang: 2.5 }), U.part('hoop', 1366, 974, { r: U.l(17), tube: 0.9, z: U.l(48) });
      U.text(1326, 1041, 'BEAT FX', 9), U.text(1326, 1052, 'ASSIGN', 9), press(1366, 1076, 24, { lit: 0xff4d45 });
      U.text(1362, 1131, 'A', 10), U.text(1416, 1131, 'B', 10);
      press(1331, 1150, 24, { lit: 0xffb02e, icon: 'CUE', fg: '#ffb02e' }), lamp(1401, 1158, LED.amber);
      U.text(1367, 1197, 'BOOTH', 15, '#fff'), U.text(1366, 1215, 'HI', 11);
      k(U, 1366, 1255, 21), U.text(1366, 1301, 'LOW', 11), k(U, 1366, 1341, 21), U.text(1415, 1300, 'EQ', 11);
      U.text(1336, 1285, '–12', 10), U.text(1393, 1285, '+6', 10), U.text(1336, 1371, '–12', 10), U.text(1393, 1371, '+6', 10);
      U.text(1366, 1395, 'LEVEL', 11), k(U, 1366, 1445, 31), U.text(1330, 1489, '–∞', 12), U.text(1393, 1489, '0', 12);
      U.text(1366, 1511, 'HEADPHONES B', 12, '#fff'), U.text(1366, 1530, 'LINK', 11), press(1366, 1560, 18, { icon: 'CUE', fg: '#ffb02e' });
      U.text(1366, 1612, 'MIX', 11), k(U, 1366, 1664, 31), U.text(1331, 1708, 'CUE', 10), U.text(1402, 1708, 'MASTER', 10);
      U.text(1366, 1738, 'LEVEL', 11), k(U, 1366, 1788, 31), U.text(1342, 1833, '–∞', 12), U.text(1393, 1833, '0', 12);

      // multi I/O and beat effects
      U.text(1685, 202, 'MULTI I/O', 16, '#fff');
      U.rect(1645, 222, 1727, 321, '#060607', 8), U.rect(1653, 230, 1719, 290, '#3f4248', 5), U.rect(1657, 295, 1715, 304, LED.amber, 3);
      U.text(1685, 337, 'MODE', 13);
      [360, 392].forEach((y, i) => (U.rect(1652, y - 9, 1720, y + 9, '#e8ebef', 9), U.text(1686, y, ['USB', '1/4"JACK'][i], 9, '#111', 'center', 700), U.dot(1660, y, 6, LED.amber), U.dot(1712, y, 6, LED.amber)));
      U.text(1638, 376, 'CH 2/CH 5', 9), U.text(1727, 376, 'INSERT', 9), U.line(1686, 405, 1686, 425);
      press(1686, 443, 17, {});
      U.text(1686, 485, 'CH SELECT', 12);
      [['MIC', 1642, 550], ['1', 1650, 532], ['2', 1660, 517], ['3', 1676, 505], ['4', 1694, 505], ['5', 1711, 513], ['6', 1722, 532], ['MASTER', 1735, 550]].forEach(([t, x, y]) => U.text(x, y, t, 9.5));
      k(U, 1685, 540, 24, { dots: false, ang: 1.35 });
      U.text(1685, 630, 'LEVEL', 12), k(U, 1685, 682, 31), U.text(1652, 724, 'MIN', 10), U.text(1720, 724, 'MAX', 10);
      U.text(1685, 778, 'ON/OFF', 12);
      press(1685, 817, 24, { lit: 0xffb02e });
      U.text(1490, 887, 'BEAT FX', 16, '#fff'), U.text(1640, 888, 'MY SETTINGS / UTILITY', 11.5);
      U.rect(1449, 910, 1733, 1150, '#0b0c0e', 6), U.frame(1449, 910, 1733, 1150, '#5a5e66', 2.5, 6);
      P.screen(U.x(1458), U.y(930), U.l(266), U.l(202), { bezel: U.l(4), raise: 1, page: 'djmv10fx', ppm: 5, frame: '#050506' });
      U.text(1590, 1164, 'BEAT', 11), U.line(1514, 1164, 1566, 1164), U.line(1614, 1164, 1668, 1164), U.line(1514, 1164, 1514, 1172), U.line(1668, 1164, 1668, 1172);
      press(1512, 1211, 26, { icon: 'back', fg: '#fff' }), press(1591, 1211, 26, { icon: 'TAP', fg: '#ff4d45' }), press(1669, 1211, 26, { icon: 'fwd', fg: '#fff' });
      U.text(1590, 1269, 'FX FREQUENCY', 12);
      [['LOW', 1512], ['MID', 1590], ['HI', 1669]].forEach(([t, x]) => press(x, 1308, 26, { icon: t, fg: '#ff4d45' }));
      [['SHIMMER', 1558, 1363], ['FLANGER', 1616, 1363], ['REVERB', 1544, 1377], ['PHASER', 1638, 1377], ['HELIX', 1538, 1393], ['FILTER', 1647, 1393], ['SPIRAL', 1529, 1408], ['TRANS', 1652, 1408], ['PING PONG', 1518, 1424], ['ROLL', 1648, 1424], ['ECHO', 1537, 1440], ['PITCH', 1646, 1440], ['DELAY', 1547, 1455], ['VINYL BRAKE', 1652, 1455]].forEach(([t, x, y]) => U.text(x, y, t, 9.5));
      k(U, 1591, 1415, 30, { dots: false, ang: 0.2 });
      U.text(1591, 1485, 'TIME', 12), U.part('dial', 1591, 1531, { r: U.l(30), h: 15, top: 0x24262c });
      U.text(1591, 1613, 'LEVEL / DEPTH', 12), k(U, 1591, 1665, 31), U.text(1558, 1708, 'MIN', 10), U.text(1625, 1708, 'MAX', 10);
      U.text(1591, 1733, 'ON/OFF', 12);
      U.dot(1591, 1790, 44, '#050506');
      press(1591, 1790, 36, { lit: 0xff4d45, col: 0x202228, h: 4.5 });
      U.text(1529, 1861, 'PROFESSIONAL MIXER', 10.5, DIM), U.text(1665, 1858, 'DJM-V10', 18, '#f4f5f8', 'center', 700);
      U.text(1302, 161, 'EXT 1', 10, ORANGE), U.text(1390, 161, 'EXT 2', 10, ORANGE), U.text(1477, 161, 'MULTI I/O', 10), U.text(1665, 160, '⏻', 14);
    }, lod);
  });

  // the dots round the big isolator dials
  function dots(U, px, py, r) {
    for (let i = 0; i < 11; i++) {
      const a = PI * (0.75 + 0.15 * i);
      U.dot(px + Math.cos(a) * r, py + Math.sin(a) * r, 2.6, INK);
    }
  }
})();
