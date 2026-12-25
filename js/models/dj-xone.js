/*
 * Allen & Heath Xone mixers, drawn from the maker's front views (published
 * W x D x H): Xone:96 336 x 410 x 109, Xone:92 320 x 376 x 106,
 * Xone:PX5 320 x 375.6 x 110, Xone:43 320 x 370 x 110.
 * Positions are pixels of the view each was traced from (frame() in dj.js).
 * Original artwork only: no logos or maker pictures; model names are plain.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.djKit) return;
  const T = window.THREE;
  const { add, rbox, cyl, std } = S.util;
  const K = S.consoleKit;
  const { unit, panel, paint, frame, pen, brushed, gfx, PART } = S.djKit;
  const { txt, box } = gfx;
  const PI = Math.PI;
  const TOP = 84;

  const RED = '#ff3b30', BLUE = '#3fa9ff', GREEN = '#43e06a', AMBER = '#ffa21f';

  /* ------------------------------------------------------------ parts */

  // a pointer knob (source selectors), tipped by ang
  PART.chicken = (g, p, x, y) => {
    const q = new T.Group();
    q.position.set(x, y, 0.8);
    q.rotation.z = p.ang || 0;
    g.add(q);
    add(q, new T.CylinderGeometry(p.r, p.r * 1.08, 7, 24).rotateX(PI / 2), paint(0x121316, 0.45, 0.3), 0, 0, 3.5);
    const nose = new T.Shape([[-p.r * 0.45, -p.r * 0.95], [p.r * 0.45, -p.r * 0.95], [p.r * 0.34, p.r * 0.5], [0, p.r * 1.5], [-p.r * 0.34, p.r * 0.5]].map(([a, b]) => new T.Vector2(a, b)));
    add(q, new T.ExtrudeGeometry(nose, { depth: 7, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.8 }), paint(0x17181c, 0.35, 0.35), 0, 0, 6);
    add(q, new T.BoxGeometry(p.r * 0.22, p.r * 0.95, 0.5), std(0xd8261c, 0.4, 0, { key: 'xoneptr' }), 0, p.r * 0.75, 14.2);
  };

  /* ------------------------------------------------------------ pieces */

  function chassis(G, W, D, rear, plugs, col) {
    const black = paint(0x141518, 0.5, 0.35);
    [[16, 16], [W - 16, 16], [16, D - rear - 16], [W - 16, D - rear - 16]].forEach(([x, y]) => cyl(G, 10, 11, 7, paint(0x08080a, 0.95), x - W / 2, 0, y - D / 2 + rear, 20));
    rbox(G, W, TOP - 7, D - rear, 4, black, 0, 7 + (TOP - 7) / 2, rear / 2);
    // the slotted side cheeks
    [-1, 1].forEach((side) => {
      for (let i = 0; i < 9; i++) rbox(G, 1.2, 30, 5, 0.4, paint(0x050506, 0.8), side * (W / 2 + 0.2), 34, -D / 2 + rear + 40 + i * 13);
    });
    const z = -D / 2 + rear;
    const out = (r, len, x, y, mat) => cyl(G, r, r, len, mat, x - W / 2, y - len / 2, z - len / 2 + 0.5, 18).rotation.x = PI / 2;
    plugs.forEach(([kind, x]) => {
      if (kind === 'rca') {
        out(4.8, rear * 0.62, x, 64, paint(0xe4e6ea, 0.3, 0.9));
        out(4.8, rear * 0.62, x, 46, paint(0xd8aa45, 0.28, 0.9));
      } else if (kind === 'xlr') {
        out(11.5, Math.min(rear, 9), x, 52, paint(0xc4c8cf, 0.3, 0.9));
        out(7.5, Math.min(rear, 9) + 0.8, x, 52, paint(0x151618, 0.6, 0.3));
      } else if (kind === 'jack') out(7, Math.min(rear, 9), x, 56, paint(0xc4c8cf, 0.3, 0.9));
      else if (kind === 'post') cyl(G, 6.5, 6.5, 16, paint(0xc9ccd2, 0.25, 0.9), x - W / 2, TOP - 12, z - 5, 20);
      else if (kind === 'iec') rbox(G, 28, 22, 3, 2, paint(0x060607, 0.8), x - W / 2, 42, z - 0.8);
    });
  }
  // scale ticks round a knob
  function ticks(U, px, py, r, col, n = 11) {
    for (let i = 0; i < n; i++) {
      const a = PI * 0.75 + (PI * 1.5 * i) / (n - 1), big = i === 0 || i === n - 1 || i === (n - 1) / 2;
      U.line(px + Math.cos(a) * r * 1.18, py + Math.sin(a) * r * 1.18, px + Math.cos(a) * r * (big ? 1.56 : 1.42), py + Math.sin(a) * r * (big ? 1.56 : 1.42), col, big ? 2 : 1.3);
    }
  }
  // the usual Xone knob: black, with a white line
  const knob = (U, px, py, r, col, o = {}) => {
    if (o.ticks !== false) ticks(U, px, py, r, col);
    U.knob(px, py, r, { h: U.l(r) * 1.75, body: o.body || '#0c0d0f', top: o.top || '#1a1b1f', ang: o.ang != null ? o.ang : 0, ptr: o.ptr || '#f7f7f7' });
  };
  const toggle = (U, x, y, o = {}) => U.part('lever', x, y, { r: U.l(o.r || 9), len: U.l(o.len || 30), dir: o.dir || 0, across: o.across });
  const push = (U, x, y, r, o = {}) => {
    U.button(x, y, r, { col: o.col || 0x101114, lit: o.lit, band: o.band || 0.2, h: o.h || 3.2 });
    U.part('hoop', x, y, { r: U.l(r * 1.14), tube: U.l(r * 0.09), col: 0x767b84, z: 1.7 });
  };
  const led = (U, x, y, r, col) => U.dot(x, y, r, col);
  const slot = (U, x, y0, y1) => (groove(U, x - 5, y0, x + 5, y1), U.dot(x, y0 - 8, 9, '#0b0c0e'), U.dot(x, y1 + 8, 9, '#0b0c0e'));
  // a fader slot, with the light catching its edge
  const groove = (U, x0, y0, x1, y1) => (U.rect(x0, y0, x1, y1, '#050506', 5), U.frame(x0 - 1, y0 - 1, x1 + 1, y1 + 1, 'rgba(255,255,255,0.16)', 1.3, 6));
  // a channel fader: its slot is painted, the cap is a solid part
  function fader(U, x, y0, y1, pos, o = {}) {
    U.fader(x, y0, y1 - y0, { cl: U.l(o.cl || 34), cw: U.l(o.cw || 62), ch: 14, cap: '#191a1e', line: '#f4f5f7', pos, tick: 'rgba(0,0,0,0)' });
  }
  function crossfader(U, x0, x1, y, cx, o = {}) {
    groove(U, x0, y - 5, x1, y + 5);
    U.P.caps.push({ x: U.x(cx), y: U.y(y), w: U.l(o.w || 74), l: U.l(o.l || 24), h: 15, col: '#1f2024', line: '#f4f5f7', rot: true });
  }

  // lettering that runs up the panel
  function vtext(P, U, px, py, s, size, col) {
    const c = P.c;
    c.save();
    c.translate(U.x(px), U.y(py));
    c.rotate(-PI / 2);
    P.text(0, 0, s, U.l(size), col, 'center', 700);
    c.restore();
  }

  /* ------------------------------------------------------------ screens */

  // the little colour display of the PX5's effects
  K.pages.px5 = (c, W, H) => {
    box(c, 0, 0, W, H, '#050505');
    box(c, W * 0.08, H * 0.05, W * 0.84, H * 0.22, '#ff8a1f');
    txt(c, W * 0.5, H * 0.165, 'FLANGER', H * 0.14, '#141008', 'center', 700);
    txt(c, W * 0.3, H * 0.37, 'AUTO', H * 0.11, '#ff5a1f', 'center', 700);
    box(c, W * 0.62, H * 0.32, W * 0.1, H * 0.1, '#ff8a1f');
    box(c, W * 0.78, H * 0.32, W * 0.1, H * 0.1, '#e82a1f');
    txt(c, W * 0.34, H * 0.57, '132.9', H * 0.2, '#ff7a1f', 'center', 700);
    txt(c, W * 0.74, H * 0.55, 'BPM', H * 0.1, '#ff5a1f', 'center', 700);
    txt(c, W * 0.28, H * 0.82, '1/2', H * 0.2, '#fff', 'center', 700);
    txt(c, W * 0.68, H * 0.82, 'BEAT', H * 0.12, '#fff', 'center', 700);
  };

  /* ------------------------------------------------------------ Xone:96 */

  unit('xone96', 336, 410, 109, (G, lod) => {
    const W = 336, D = 410, rear = 19;
    chassis(G, W, D, rear, [['iec', 24], ['xlr', 52], ['xlr', 82], ['post', 98], ['jack', 112], ['rca', 132], ['rca', 146], ['rca', 170], ['rca', 184], ['rca', 208], ['rca', 222], ['rca', 244], ['post', 262], ['jack', 280], ['jack', 298]]);
    panel(G, 'xone96', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      P.surface('#b4b9be');
      const U = pen(P, frame(36, 53, 3.193, 1, 1));
      const ink = '#1b1c20', soft = '#4a4d54';
      const t = (x, y, s, size = 12, col = ink, align = 'center') => U.text(x, y, s, size, col, align, 700);
      const sep = (x, y0, y1) => U.line(x, y0, x, y1, '#3b3e44', 1.6);
      [178, 290, 400, 512, 625, 737, 848].forEach((x) => sep(x, 112, x === 290 || x === 848 ? 560 : 700));
      sep(65, 112, 860), sep(972, 112, 1100), sep(178, 710, 860), sep(400, 710, 895), sep(512, 710, 895), sep(625, 710, 895), sep(737, 710, 895);
      [[241, 72], [902, 72], [55, 292], [1090, 292], [54, 1058], [1090, 1058], [240, 1278], [902, 1278]].forEach(([x, y]) => (U.dot(x, y, 11, '#0c0d0f'), U.dot(x, y, 4, '#3a3d44')));
      const tag = (x, y, s) => (U.frame(x - 9, y - 9, x + 9, y + 9, ink, 1.4, 2), t(x, y, s, 12));
      // A and B: stereo channels
      [[120, 'A', '9 - 10', 'MIC A', 'RTN A'], [233, 'B', '11 - 12', 'MIC B', 'RTN B']].forEach(([x, n, pair, mic, rtn], i) => {
        tag(x - 45, 124, n);
        t(x - 17, 118, 'SEND', 9), t(x - 17, 128, '1', 9);
        knob(U, x + 10, 135, 21, ink, { ang: i ? 2.4 : 2.1 }), push(U, x + 2, 174, 8, { h: 4 }), t(x + 22, 176, 'PRE', 10);
        t(x - 17, 198, 'SEND', 9), t(x - 17, 208, '2', 9), knob(U, x + 8, 213, 20, ink, { ang: 2.2 });
        U.part('chicken', x + 2, 284, { r: U.l(17), ang: 1.35 });
        t(x - 37, 279, '⇠', 12), t(x - 30, 297, pair, 10);
        ['USB 1', mic, rtn, 'USB 2'].forEach((s, j) => t(x + 42, 268 + j * 13, s, 8.5));
        led(U, x - 37, 331, 6, '#1b1c20'), t(x - 25, 333, 'PK!', 9), t(x + 28, 332, 'GAIN', 10);
        knob(U, x - 2, 361, 20, ink, { ang: 0.4 }), t(x - 22, 383, '∞', 10), t(x + 22, 383, '+10', 8.5);
        t(x - 35, 404, 'HI', 11), knob(U, x, 428, 26, ink), t(x - 26, 458, '∞', 10), t(x + 27, 458, '+6', 9);
        t(x - 32, 483, 'FREQ', 9), U.rect(x - 45, 477, x - 19, 490, ink, 2), t(x - 32, 484, 'FREQ', 9, '#f4f5f7'), t(x, 478, '550Hz', 8, soft);
        knob(U, x, 508, 21, ink), t(x - 31, 536, '100Hz', 8, soft), t(x + 31, 536, '2.7Hz', 8, soft);
        U.rect(x - 43, 555, x - 22, 567, ink, 2), t(x - 32, 562, 'MID', 8.5, '#f4f5f7');
        knob(U, x, 591, 26, ink), t(x - 29, 621, '-24', 8), t(x + 29, 621, '+12', 8);
        t(x - 35, 645, 'LO', 11), knob(U, x, 670, 26, ink), t(x - 26, 700, '∞', 10), t(x + 27, 700, '+6', 9);
        toggle(U, x, 725, { across: true }), t(x - 17, 725, '2', 8), t(x + 17, 725, '1', 8), t(x, 742, 'OFF', 8);
        t(x - 25, 762, 'CUE', 11);
        push(U, x + 5, 795, 25, { lit: i ? null : 0xe8332a });
        slot(U, x + 10, 852, 1092);
        for (let j = 0; j < 9; j++) {
          const y = 884 + j * 17.6;
          led(U, x - 37, y, 4.6, j < 6 ? '#1b1c20' : j < 9 ? '#6bdc7a' : '#1b1c20');
          t(x - 50, y, ['+10', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20'][j], 7, soft);
        }
        for (let j = 0; j < 17; j++) U.line(x - 22, 866 + j * 13.5, x - 11, 866 + j * 13.5, soft, 1);
        fader(U, x + 10, 866, 1080, i ? 0.18 : 0.72, { cw: 44, cl: 70 });
        t(x - 37, 1068, n, 17);
      });
      t(175, 725, 'FILTER', 9);
      // C and D: the two returns
      [[343, 'C', 0], [343, 'D', 229]].forEach(([x, n, dy]) => {
        tag(298, 123 + dy, n);
        t(x, 117 + dy, 'ON/OFF', 9);
        push(U, x, 146 + dy, 22, { h: 4 });
        if (n === 'C') U.part('button', x, 146, { r: U.l(7), col: 0x2fe25a, glow: 0.9, h: 4.4 });
        else U.dot(x, 146 + dy, 9, '#3a3d44');
        led(U, x - 36, 186 + dy, 6, '#1b1c20'), t(x - 22, 187 + dy, 'SIG', 9), t(x + 32, 188 + dy, 'LEVEL', 9);
        knob(U, x, 218 + dy, 21, ink, { ang: 0.6 }), t(x - 25, 244 + dy, '∞', 10), t(x + 22, 244 + dy, '+10', 8.5);
        t(x - 28, 271 + dy, 'CUE', 11);
        push(U, x + 5, 298 + dy, 26, { lit: n === 'C' ? 0xe8332a : null });
      });
      U.line(290, 330, 290, 560, '#3b3e44', 1.4);
      // the two filter sections
      const filter = (x, left) => {
        const x0 = left ? 291 : 857, x1 = left ? 398 : 940;
        U.line(x0, 680, x0, 1003, ink, 1.6), U.line(x0, 680, left ? 323 : 874, 680, ink, 1.6), U.line(left ? 368 : 940, 680, x1, 680, ink, 1.6);
        U.line(x0, 590, x0, 615, ink, 1.6), U.line(x0, 590, x0 + 9, 590, ink, 1.6), U.line(x0, 615, x0, 660, ink, 1.6);
        led(U, left ? 306 : 871, 590, 7, left ? RED : '#1b1c20');
        t(left ? 343 : 908, 591, 'CRUNCH', 11);
        knob(U, x - 4, 633, 21, ink, { ang: left ? -2.2 : 1 }), t(x - 24, 657, '0', 9), t(x + 16, 657, '10', 9);
        t(x + 37, 696, 'RES', 9.5);
        knob(U, x - 6, 716, 27, ink, { ang: left ? 0 : 0.2 }), t(x - 30, 750, 'MILD', 8.5), t(x + 18, 750, 'WILD', 8.5);
        [['HPF', 810, left ? 0xf2b01e : null, '⌒'], ['BPF', 884, null, '∩'], ['LPF', 958, left ? null : 0xf2b01e, '⌓']].forEach(([s, y, lit]) => {
          t(x - 33, y - 30, s, 10), U.arc(x - 33, y - 10, 10, PI, 2 * PI, ink, 1.6);
          push(U, x + 1, y, 27, { lit, band: 0.18 });
        });
        U.line(x + 1, 840, x + 1, 854, ink, 1.6), U.line(x + 1, 914, x + 1, 928, ink, 1.6);
        t(x - 27, 1015, 'FREQ', 10);
        for (let j = 0; j < 7; j++) {
          const a = PI * (0.75 + 0.25 * j);
          U.dot(x + 1 + Math.cos(a) * 38, 1056 + Math.sin(a) * 38, 3 + j * 1.4, '#17181b');
        }
        knob(U, x, 1056, 23, ink, { ang: left ? 0.3 : -0.4, ticks: false });
        push(U, x + 2, 1155, 26, { lit: 0x2f7fe8, band: 0.18 });
        U.line(x0, 1072, x0, 1198, ink, 1.6), U.line(x0, 1198, x0 + 28, 1198, ink, 1.6), U.line(x0, 1072, x0 + 10, 1072, ink, 1.6);
        t(x + 2, 1200, left ? 'FILTER 1' : 'FILTER 2', 12);
      };
      filter(346, true);
      filter(912, false);
      // four mono channels
      [[457, '1', '1 - 2'], [569, '2', '3 - 4'], [681, '3', '5 - 6'], [793, '4', '7 - 8']].forEach(([x, n, pair], i) => {
        tag(x - 46, 124, n);
        t(x - 19, 118, 'SEND', 9), t(x - 19, 128, '1', 9);
        knob(U, x + 10, 135, 21, ink, { ang: [1, 2.4, 2.4, 2.3][i] }), push(U, x + 1, 174, 8, { h: 4 }), t(x + 21, 176, 'PRE', 10);
        t(x - 19, 198, 'SEND', 9), t(x - 19, 208, '2', 9), knob(U, x + 10, 213, 20, ink, { ang: 2.2 });
        U.part('chicken', x + 8, 285, { r: U.l(17), ang: 1.35 });
        t(x - 33, 279, '⇠', 12), t(x - 31, 297, pair, 10);
        ['USB 1', 'PH', 'LN', 'USB 2'].forEach((s, j) => t(x + 46, 269 + j * 13, s, 8.5));
        led(U, x - 35, 331, 6, '#1b1c20'), t(x - 23, 333, 'PK!', 9), t(x + 28, 332, 'GAIN', 10);
        knob(U, x, 361, 20, ink, { ang: 0.6 }), t(x - 21, 383, '∞', 10), t(x + 23, 383, '+10', 8.5);
        [['HI', 427, '+6'], ['HI|MID', 507, '+10'], ['LO|MID', 588, '+10'], ['LO', 668, '+6']].forEach(([s, y, hi]) => {
          s.split('|').forEach((w, j) => t(x - 38, y - 31 + j * 11, w, 10));
          knob(U, x, y, 27, ink);
          t(x - 27, y + 30, hi === '+10' ? '-27' : '∞', 8.5), t(x + 28, y + 30, hi, 8.5);
        });
        toggle(U, x, 724, { across: true }), t(x - 17, 724, '2', 8), t(x + 17, 724, '1', 8), t(x, 740, 'OFF', 8);
        toggle(U, x, 757, { across: true }), t(x - 17, 757, 'X', 8), t(x + 17, 757, 'Y', 8), t(x, 774, 'OFF', 8);
        t(x - 27, 795, 'CUE', 11);
        push(U, x + 4, 826, 26, { lit: i === 3 ? 0xe8332a : null });
        const fx = x + 11;
        slot(U, fx, 884, 1126);
        for (let j = 0; j < 9; j++) {
          const y = 915 + j * 17.6;
          led(U, x - 35, y, 5, j < 4 || (i !== 1 && j === 4) ? '#1b1c20' : i === 1 && j < 4 ? BLUE : '#7ee08c');
          if (i === 1 && (j === 2 || j === 3)) led(U, x - 35, y, 5, BLUE);
          t(x - 48, y, ['+10', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20'][j], 7, soft);
        }
        for (let j = 0; j < 17; j++) U.line(x - 22, 898 + j * 13.5, x - 11, 898 + j * 13.5, soft, 1);
        fader(U, fx, 892, 1118, 0.79, { cw: 62, cl: 30 });
        t(x - 36, 1100, n, 17);
      });
      t(512, 725, 'FILTER', 9.5), t(512, 763, 'XFADER', 9.5), t(737, 725, 'FILTER', 9.5), t(737, 763, 'XFADER', 9.5);
      // the second set of numbers, master meters, USB and MIDI
      U.text(905, 268, ':96', 46, ink, 'center', 700);
      t(903, 127, 'ACTIVE', 10);
      U.text(872, 92, '▲', 8, ink), U.text(934, 92, '▲', 8, ink), t(872, 106, 'USB 1', 8), t(934, 106, 'USB 2', 8);
      led(U, 871, 144, 6, BLUE), led(U, 934, 144, 6, BLUE), t(903, 160, 'MIDI', 9.5);
      [[871, '1'], [934, '2']].forEach(([x, n]) => {
        push(U, x, 190, 23, { h: 4 });
        U.part('button', x, 190, { r: U.l(11), col: 0x9ff0a8, glow: 0.65, h: 4.4, icon: n, fg: '#0d5a1c' });
      });
      ['PK', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20', '-25', '-30'].forEach((s, j) => {
        const y = 330 + j * 17.6;
        [871, 934].forEach((x) => led(U, x, y, 6.5, j < 6 ? '#141518' : '#7ee08c'));
        t(903, y, s, 8, soft);
      });
      t(872, 526, 'L', 9), t(903, 526, 'MST', 8), t(934, 526, 'R', 9), t(872, 538, 'CUE', 9), t(903, 538, 'SPLIT', 7.5), t(934, 538, 'PRG', 9);
      // master column
      [['MASTER 1', 147], ['MASTER 2', 226]].forEach(([s, y]) => (t(1032, y - 34, s, 10.5), knob(U, 1032, y, 22, ink, { ang: -1.1 }), t(1013, y + 29, '0', 8), t(1049, y + 29, '10', 8)));
      t(1019, 275, 'USB', 8.5), t(1019, 285, '11/12', 8.5), push(U, 1019, 298, 9, { h: 4 });
      t(1019, 319, 'MST/SEND1', 8.5), push(U, 1019, 349, 9, { h: 4 }), t(1020, 367, 'STEREO/MONO', 8);
      [['HI', 405], ['MID', 468], ['LO', 528]].forEach(([s, y]) => (t(1005, y - 25, s, 9), knob(U, 1029, y, 20, ink), t(1010, y + 26, '∞', 9), t(1048, y + 26, '+6', 8)));
      knob(U, 1029, 601, 22, ink, { ang: -1.2 });
      U.line(1040, 351, 1070, 351, ink, 1.4), U.line(1070, 351, 1070, 666, ink, 1.4), U.line(1045, 666, 1070, 666, ink, 1.4);
      U.rect(1063, 478, 1077, 545, '#b4b9be'), vtext(P, U, 1070, 512, 'BOOTH', 10, ink);
      push(U, 1019, 666, 22, { h: 4 }), t(1055, 678, 'MUTE', 8);
      t(1019, 707, '/  )  (', 9), toggle(U, 1019, 724), t(1019, 743, 'CHANNEL FADER', 7.5), toggle(U, 1019, 769), t(1019, 787, 'XFADER', 7.5);
      led(U, 1000, 812, 8, RED), t(1000, 830, 'ACTIVE', 8);
      U.line(1012, 812, 1070, 812, ink, 1.4), U.line(1070, 812, 1070, 1187, ink, 1.4), U.line(1028, 1187, 1070, 1187, ink, 1.4);
      U.rect(1063, 925, 1077, 1000, '#b4b9be'), vtext(P, U, 1070, 962, 'MONITOR', 10, ink);
      U.line(58, 405, 70, 405, ink, 1.4), U.line(58, 405, 58, 452, ink, 1.4), U.line(58, 578, 58, 625, ink, 1.4), U.line(58, 625, 70, 625, ink, 1.4), vtext(P, U, 58, 515, 'PARAMETRIC EQ', 9.5, ink);
      push(U, 1019, 854, 9, { h: 4 }), t(1043, 850, 'POST', 8), t(1043, 860, 'EQ', 8);
      push(U, 1019, 895, 9, { h: 4 }), t(1043, 891, 'SPLIT', 8), t(1043, 901, 'CUE', 8);
      knob(U, 1031, 947, 20, ink, { ang: -0.3 }), t(1012, 974, 'CUE', 8), t(1048, 974, 'MST', 8);
      knob(U, 1031, 1040, 20, ink, { ang: 1.2 }), t(1012, 1066, '0', 8), t(1048, 1066, '10', 8);
      U.part('jack', 1027, 1125, { r: U.l(23), chrome: true });
      U.part('jack', 1008, 1188, { r: U.l(9), chrome: true });
      U.arc(1050, 1166, 12, PI, 2 * PI, ink, 2.4), U.rect(1036, 1164, 1043, 1176, ink, 2), U.rect(1057, 1164, 1064, 1176, ink, 2);
      // crossfader
      t(511, 1219, 'X', 15), t(757, 1219, 'Y', 15);
      U.dot(532, 1219, 9, '#0c0d0f'), U.dot(740, 1219, 9, '#0c0d0f');
      crossfader(U, 540, 732, 1219, 635);
      // second headphones and the name
      t(92, 1150, '✳', 30), U.text(188, 1150, 'XONE:96', 34, ink, 'center', 700);
      U.part('chicken', 114, 1228, { r: U.l(18), ang: -0.6 });
      [['4', 117, 1198], ['A', 137, 1196], ['B', 153, 1204], ['C', 157, 1222], ['D', 154, 1241], ['3', 92, 1205], ['2', 83, 1220], ['1', 82, 1236], ['MST', 87, 1253]].forEach(([s, x, y]) => t(x, y, s, 8));
      knob(U, 184, 1228, 20, ink, { ticks: false }), knob(U, 257, 1228, 20, ink, { ang: 0.7 });
      t(163, 1253, 'CUE', 8), t(203, 1253, 'MST', 8), t(186, 1270, '🎧 PHONES 2', 8);
      U.line(115, 1262, 258, 1262, ink, 1.2);
    }, lod);
  });

  /* ------------------------------------------------------------ Xone:92 */

  unit('xone92', 320, 376, 106, (G, lod) => {
    const W = 320, D = 376, rear = 17;
    chassis(G, W, D, rear, [['iec', 22], ['xlr', 46], ['xlr', 70], ['post', 89], ['jack', 108], ['rca', 122], ['rca', 136], ['rca', 154], ['rca', 168], ['rca', 186], ['rca', 200], ['rca', 216], ['rca', 232], ['jack', 260], ['jack', 280], ['jack', 298]]);
    panel(G, 'xone92', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      P.surface('#2f3b3c');
      const U = pen(P, frame(15, 55, 3.469, 1, 1));
      const ink = '#f2f4f6', soft = '#c9ced6';
      const t = (x, y, s, size = 10, col = ink, align = 'center') => U.text(x, y, s, size, col, align, 700);
      const k = (x, y, r, o = {}) => knob(U, x, y, r, ink, o);
      // the black side plates
      U.rect(50, 97, 218, 1258, '#0f1012', 8), U.rect(953, 97, 1095, 1258, '#0f1012', 8);
      [[222, 76], [915, 76], [36, 264], [1103, 264], [36, 1089], [1103, 1089], [222, 1276], [915, 1276]].forEach(([x, y]) => (U.dot(x, y, 9, '#08090a'), U.dot(x, y, 3.5, '#555960')));
      [451, 573, 695].forEach((x) => (U.line(x, 100, x, 270, ink, 2), U.line(x, 290, x, 700, ink, 2), U.line(x, 716, x, 890, ink, 2)));
      // mic and return channels
      [[99, 0], [178, 1]].forEach(([x, i]) => {
        [[135, '1'], [225, '2']].forEach(([y, n]) => {
          t(x - 35, y - 12, 'AUX', 8.5), t(x - 35, y - 2, n, 8.5), k(x, y, 21, { ang: 0.4 });
          push(U, x - 11, y + 47, 8, { h: 4 }), t(x + 8, y + 48, 'PRE', 8);
        });
        push(U, x - 11, 307, 12, { h: 4 }), led(U, x - 30, 310, 5.5, i ? '#5a1614' : RED);
        t(x + 17, 302, '▲ MIC', 8), t(x + 17, 314, '▼ RTN', 8);
        [['LEVEL', 355, '∞', '+10'], ['HI', 422, '-15', '+15'], ['HM', 488, '-15', '+15'], ['LM', 555, '-15', '+15'], ['LO', 621, '-15', '+15']].forEach(([s, y, a, b]) => {
          t(x - 33, y - 19, s, 8.5), k(x, y, 21, { ang: i ? 0.5 : -0.4 }), t(x - 22, y + 24, a, 8), t(x + 22, y + 24, b, 8);
        });
        push(U, x - 11, 680, 12, { h: 4 }), led(U, x - 30, 679, 5.5, RED), t(x + 16, 681, 'CUE', 9);
        t(x - 20, 742, 'DUCK', 8.5), toggle(U, x - 20, 763, {}), t(x + 2, 764, 'OFF', 8), t(x - 20, 783, 'ON', 8.5);
        led(U, x - 29, 825, 4.5, '#3a3d44'), t(x - 14, 820, 'ON', 7.5), t(x - 14, 830, 'PK!', 7.5);
        const fx = x - 4;
        slot(U, fx, 892, 1122);
        for (let j = 0; j < 17; j++) U.line(fx - 34, 905 + j * 12.6, fx - 18, 905 + j * 12.6, soft, 1.2);
        t(fx - 22, 1118, '∞', 12);
        fader(U, fx, 898, 1110, 0.5, { cw: 46, cl: 88 });
        t(x - 7, 860, i ? '2' : '1', 12);
      });
      t(135, 860, 'MIC / RTN', 10);
      t(100, 1219, '✳', 18), t(150, 1221, 'XONE:92', 20);
      // filters either side of the channels
      const lfoSide = (x0, x1, c, right) => {
        U.line(x0, 292, x0 + 30, 292, ink, 1.8), U.line(x1 - 30, 292, x1, 292, ink, 1.8);
        U.line(right ? x0 : x1, 292, right ? x0 : x1, 745, ink, 1.8), U.line(right ? x0 : x1, 765, right ? x0 : x1, 1180, ink, 1.8);
        U.line(x0 + (right ? 0 : 0), 745, x0 + 14, 745, ink, 1.8), U.line(right ? x0 : x1 - 14, 765, right ? x0 + 14 : x1, 765, ink, 1.8);
        t(c, 307, 'LFO', 12), k(c + 2, 355, 27, { ang: right ? 0 : -0.2 }), t(c - 26, 394, 'MIN', 8.5), t(c + 28, 394, 'MAX', 8.5);
        push(U, c - 10, 433, 15, { h: 4 }), led(U, c - 30, 434, 6, RED), t(c + 18, 428, 'LFO', 8.5), t(c + 18, 438, 'ON', 8.5);
        push(U, c - 10, 497, 15, { h: 4 }), led(U, c - 30, 498, 6, '#5a1614'), t(c + 20, 492, 'X2', 8.5), t(c + 20, 503, 'TEMPO', 8.5);
        push(U, c - 14, 545, 25, { lit: 0xe8332a, band: 0.22 }), t(c + 27, 571, 'TAP', 10);
        t(c - 25, 625, 'RES', 10), k(c + 2, 660, 27, { ang: 0.1 }), t(c - 24, 697, 'MILD', 8), t(c + 30, 697, 'WILD', 8);
        t(c, 759, right ? 'FILTER 2' : 'FILTER 1', 13);
        if (right) push(U, c - 12, 818, 13, { h: 4 }), led(U, c - 32, 820, 5.5, '#5a1614'), t(c + 21, 813, 'VCF', 7.5), t(c + 21, 823, 'LINK 2-1', 7.5);
        push(U, c - 12, 856, 13, { h: 4 }), led(U, c - 32, 857, 5.5, RED), t(c + 21, 851, 'VCF TO', 7.5), t(c + 21, 861, 'XFADE', 7.5);
        [['HPF', 912], ['BPF', 981], ['LPF', 1051]].forEach(([s, y]) => {
          push(U, c - 17, y, 26, { lit: s === 'LPF' ? 0xf2a01e : null, band: 0.16 });
          t(c + 27, y - 18, s, 10), U.arc(c + 27, y + 6, 9, PI, 2 * PI, ink, 1.6);
        });
        t(c - 30, 1091, 'FREQ', 9.5);
        for (let j = 0; j < 7; j++) {
          const a = PI * (0.75 + 0.25 * j);
          U.dot(c + Math.cos(a) * 38, 1131 + Math.sin(a) * 38, 3 + j * 1.3, ink);
        }
        k(c, 1131, 24, { ang: right ? 0.5 : 0.3, ticks: false });
        t(c - 16, 1180, 'FILTER ON', 9.5);
        push(U, c - 16, 1220, 27, { lit: 0x3f6fff, band: 0.2 });
      };
      lfoSide(234, 340, 283, false);
      lfoSide(825, 935, 888, true);
      t(335, 1248, '✕  ⊓', 9), t(335, 1262, 'XFADE CURVE', 7.5), U.knob(335, 1222, 18, { h: U.l(18) * 1.6, body: '#0c0d0f', top: '#1a1b1f', ang: -0.7 });
      t(802, 1250, '╱ ╱ ╱', 9), t(802, 1263, 'CH CURVE', 7.5), U.knob(802, 1210, 20, { h: U.l(20) * 1.6, body: '#0c0d0f', top: '#1a1b1f', ang: 0.9 });
      // four channels
      [[390, 401, 420], [511, 523, 541], [633, 645, 662], [755, 767, 784]].forEach(([x, xa, fx], i) => {
        [[135, '1'], [225, '2']].forEach(([y, n]) => {
          t(x - 28, y - 14, 'AUX', 8.5), t(x - 28, y - 4, n, 8.5), k(xa, y, 21, { ang: 0.4 });
          push(U, x + 1, y + 47, 8, { h: 4 }), t(x + 21, y + 48, 'PRE', 8);
        });
        push(U, x + 1, 308, 12, { h: 4 }), led(U, x - 19, 310, 5.5, i === 1 || i === 2 ? '#8ce02a' : RED), t(x + 29, 303, '▲ PH', 8), t(x + 29, 314, '▼ LN', 8);
        t(x - 22, 335, 'LEVEL', 8.5), k(xa, 354, 21, { ang: 0.4 }), t(x - 12, 378, '∞', 9), t(x + 34, 378, '+10', 8);
        [['HI', 422, '+6'], ['HM', 503, '+6'], ['LM', 582, '+6'], ['LO', 661, '+6']].forEach(([s, y, b]) => {
          t(x - 33, y - 31, s, 10), k(x, y, 29), t(x - 19, y + 36, y < 450 || y > 650 ? '∞' : '-30', 8.5), t(x + 25, y + 36, b, 8.5);
        });
        toggle(U, x + 1, 722, { across: true }), t(x - 22, 722, '1', 10), t(x + 24, 722, '2', 10), t(x, 739, 'OFF', 8);
        toggle(U, x + 1, 770, { across: true }), t(x - 22, 770, 'X', 10), t(x + 24, 770, 'Y', 10), t(x, 787, 'OFF', 8);
        push(U, x - 5, 827, 27, { h: 4 }), t(x + 30, 846, 'CUE', 9), t(x + 3, 870, String(i + 1), 17);
        slot(U, fx, 884, 1150);
        for (let j = 0; j < 17; j++) U.line(fx - 24, 892 + j * 14.3, fx - 11, 892 + j * 14.3, soft, 1.2);
        for (let j = 0; j < 9; j++) {
          const y = 897 + j * 17.8;
          led(U, x - 19, y, 5.5, j === 0 ? '#e8503f' : j < 4 ? '#8b9096' : '#2f9a46');
          t(x - 36, y, ['+10', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20'][j], 6.5);
        }
        t(fx - 27, 1127, '∞', 12);
        fader(U, fx, 898, 1140, 0.52, { cw: 72, cl: 32 });
      });
      t(450, 722, 'FILTER', 10), t(450, 770, 'XFADE', 10), t(695, 722, 'FILTER', 10), t(695, 770, 'XFADE', 10);
      // crossfader
      U.rect(365, 1198, 735, 1262, '#272f31', 6);
      ['1', '2', '3', '4'].forEach((s, i) => (t(543 + i * 18, 1174, s, 7.5), led(U, 543 + i * 18, 1188, 4.5, '#2f9a46')));
      [418, 457, 681, 721].forEach((x) => (U.dot(x, 1237, 9, '#0b0c0e'), U.dot(x, 1237, 3, '#666a72')));
      t(391, 1237, 'X', 16), t(748, 1237, 'Y', 16);
      crossfader(U, 478, 660, 1237, 571, { w: 82, l: 26 });
      // MIDI
      t(850, 107, 'TEMPO ADJ', 9), k(888, 137, 21, { ang: -0.5 }), t(837, 160, 'MIDI', 9.5);
      t(872, 192, 'START/STOP', 9), push(U, 871, 225, 27, { h: 4.5 });
      // master panel
      for (let j = 0; j < 9; j++) {
        const y = 145 + j * 17.6, col = j === 0 ? '#e8503f' : j < 4 ? '#8b9096' : '#2f9a46';
        led(U, 983, y, 5.5, col), led(U, 1027, y, 5.5, col), t(1005, y, ['+10', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20'][j], 6.8);
      }
      t(985, 305, 'L ─', 8), t(1027, 305, 'R', 8), t(1058, 305, '─ MIX', 8), t(985, 318, 'CUE', 8), t(1030, 318, 'PRG ─ SPLIT', 8);
      k(1018, 410, 27, { ang: 0.8 }), t(1018, 446, 'MIX 1', 8), k(1018, 495, 27, { ang: 1.1 }), t(1018, 532, 'MIX 2', 8);
      U.line(1054, 394, 1078, 394, ink, 1.4), U.line(1078, 394, 1078, 517, ink, 1.4), U.line(1054, 517, 1078, 517, ink, 1.4);
      U.rect(1071, 420, 1085, 485, '#0f1012'), vtext(P, U, 1078, 455, 'MASTER', 10, ink);
      push(U, 1006, 565, 10, { h: 4 }), t(1038, 565, 'MONO', 8), k(1018, 620, 27, { ang: 0.2 }), push(U, 1003, 683, 13, { h: 4 }), led(U, 985, 684, 4.5, '#5a1614'), t(1036, 684, 'MUTE', 8);
      U.line(1054, 565, 1078, 565, ink, 1.4), U.line(1078, 565, 1078, 684, ink, 1.4), U.line(1058, 684, 1078, 684, ink, 1.4);
      U.rect(1071, 596, 1085, 660, '#0f1012'), vtext(P, U, 1078, 628, 'BOOTH', 10, ink);
      led(U, 983, 725, 9, RED), t(1020, 726, 'CUE ACTIVE', 8);
      U.line(1042, 725, 1078, 725, ink, 1.4), U.line(1078, 725, 1078, 1187, ink, 1.4), U.line(1018, 1187, 1078, 1187, ink, 1.4);
      U.rect(1071, 905, 1085, 975, '#0f1012'), vtext(P, U, 1078, 940, 'MONITOR', 10, ink);
      [['POST EQ', 757], ['SPLIT CUE', 793], ['AUX 1', 835], ['AUX 2', 871]].forEach(([s, y]) => (push(U, 1006, y, 9, { h: 4 }), t(1041, y, s, 7.5)));
      k(1018, 935, 22, { ang: -0.6 }), t(996, 966, 'CUE', 8), t(1044, 966, 'ADD MIX', 7.5);
      k(1018, 1012, 24, { ang: 0.9 }), t(1018, 1049, 'LEVEL', 8);
      U.part('jack', 1013, 1118, { r: U.l(23), chrome: true });
      U.part('jack', 992, 1187, { r: U.l(10), chrome: true });
      U.arc(1052, 1160, 13, PI, 2 * PI, ink, 2.4), U.rect(1037, 1158, 1044, 1172, ink, 2), U.rect(1060, 1158, 1067, 1172, ink, 2);
      // the model number
      U.text(288, 187, '92', 66, ink, 'center', 'italic 700');
    }, lod);
  });

  /* ----------------------------------------------------------- Xone:PX5 */

  unit('xonepx5', 320, 375.6, 110, (G, lod) => {
    const W = 320, D = 375.6, rear = 12;
    chassis(G, W, D, rear, [['iec', 22], ['xlr', 46], ['xlr', 70], ['jack', 100], ['jack', 116], ['rca', 134], ['rca', 148], ['rca', 166], ['rca', 180], ['rca', 198], ['rca', 212], ['rca', 232], ['rca', 246], ['post', 264], ['jack', 284], ['jack', 300]]);
    panel(G, 'xonepx5', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      brushed(P, '#0c0d0f');
      const U = pen(P, frame(0, 22, 3.544, 1, 1));
      const ink = '#eef0f4', soft = '#aab0b9';
      const t = (x, y, s, size = 10, col = ink, align = 'center') => U.text(x, y, s, size, col, align, 700);
      const k = (x, y, r, o = {}) => knob(U, x, y, r, soft, o);
      const sw = (x, y, on) => (U.rect(x - 22, y - 16, x + 22, y + 16, '#050506', 3), U.frame(x - 23, y - 17, x + 23, y + 17, '#3d4048', 1.2, 3), U.part('nub', x + on * 9, y, { w: U.l(17), h: U.l(26), th: 5 }));
      const lit = (x, y, w, h, col, label, o = {}) => U.part('lit', x, y, { w: U.l(w), h: U.l(h), col, glow: o.glow != null ? o.glow : 0.6, label, fg: o.fg || '#141519', th: 2.6 });
      [[238, 44], [881, 44], [9, 274], [1110, 274], [8, 1054], [1110, 1052], [238, 1283], [881, 1282]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(12)));
      [158, 315, 472, 628, 784].forEach((x) => U.line(x, 80, x, 1108, '#c9ced6', 1.6));
      U.rect(910, 82, 1094, 300, '#17181b', 4), U.rect(910, 304, 1094, 565, '#17181b', 4), U.rect(910, 570, 1094, 1128, '#17181b', 4);
      [[80, 'A', true], [237, '1'], [393, '2'], [549, '3'], [706, '4']].forEach(([x, n, first]) => {
        U.rect(x - 66, 88, x + 68, 208, '#141518', 4);
        U.dot(x + 63, 90, 10, '#e8ebef'), t(x + 63, 91, n, 9, '#101113');
        t(x, 93, 'DUAL', 8.5), t(x - 40, 118, 'INT', 8), t(x + 40, 118, 'EXT', 8), sw(x, 118, 0);
        t(x - 55, 177, 'FX', 12), t(x + 42, 154, 'SEND', 8), k(x, 177, 22, { ang: 0.6 }), t(x - 22, 203, '∞', 9), t(x + 22, 203, '+10', 8);
        t(x, 214, 'USB', 8.5), t(x - 45, 236, first ? 'MIC' : 'PHONO', 7.5), t(x + 40, 236, 'LINE', 8), sw(x, 236, first ? 0 : -1);
        t(x, 262, '0', 7.5), t(x + 41, 272, 'GAIN', 8), k(x, 293, 22, { ang: first ? 0.6 : 0 }), t(x - 22, 321, '∞', 9), t(x + 23, 321, '+12', 8);
        if (first) led(U, x + 49, 311, 5, '#5a1614'), t(x + 49, 298, 'PK', 7);
        [['HF', 384], ['MF', 482], ['LF', 578]].forEach(([s, y]) => {
          t(x + 57, y - 26, s, 9.5), U.text(x, y - 39, '▼', 8, ink);
          k(x, y, 29, { ticks: false });
          U.arc(x, y, 37, PI * 0.75, PI * 2.25, soft, 1.6), t(x - 35, y + 31, '∞', 9), t(x + 35, y + 31, '+6', 8.5);
        });
        if (first) t(x, 630, 'CH', 8.5), t(x - 40, 653, 'ON', 8), t(x + 42, 653, 'OFF', 8), sw(x, 653, -1);
        else t(x, 629, 'OFF', 8.5), t(x - 40, 653, 'X', 9), t(x + 40, 653, 'Y', 9), sw(x, 653, 0), t(x, 678, 'X-FADE', 8);
        lit(x, 712, 58, 32, 0x9db6f8, 'FILTER', { fg: '#14236a', glow: 0.55 });
        lit(x, 776, 58, 32, 0xc9ced6, 'CUE', { glow: 0.3 });
      });
      // the four mono channel faders and their meters
      [[195, 262], [351, 417], [508, 573], [664, 729]].forEach(([mx, fx]) => {
        U.rect(mx - 17, 840, mx + 17, 1016, '#050506', 5), U.frame(mx - 17, 840, mx + 17, 1016, '#3d4048', 1.2, 5);
        for (let j = 0; j < 12; j++) {
          const y = 850 + j * 14.3, col = j < 4 ? 'rgba(255,255,255,0.14)' : j === 4 ? BLUE : GREEN;
          U.rect(mx - 9, y - 4.5, mx + 9, y + 4.5, col, 2);
          t(mx - 24, y, ['+10', '+8', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20', '-25', '-30'][j], 5.6, soft);
        }
        U.dot(fx, 832, 10, '#0c0d0f'), U.dot(fx, 832, 4, '#d8dbe0'), U.dot(fx, 1118, 10, '#0c0d0f'), U.dot(fx, 1118, 4, '#d8dbe0');
        groove(U, fx - 5, 852, fx + 5, 1102);
        for (let j = 0; j < 17; j++) U.line(fx - 25, 866 + j * 14.5, fx - 12, 866 + j * 14.5, soft, 1.2);
        fader(U, fx, 862, 1096, 0.69, { cw: 68, cl: 24 });
      });
      // headphones block
      U.rect(22, 826, 138, 1246, '#1a1b1f', 4);
      for (let y = 832; y < 1242; y += 10) for (let x = 28; x < 136; x += 10) U.dot(x, y, 1, 'rgba(255,255,255,0.14)');
      t(80, 842, 'SPLIT', 8.5), t(42, 865, 'ON', 8), t(119, 865, 'OFF', 8), sw(80, 865, 0);
      k(80, 958, 24, { ang: 0.7 }), t(55, 990, 'CUE', 7.5), t(108, 990, 'MST', 7.5);
      k(80, 1058, 24, { ang: 0.6 }), t(80, 1093, 'PHONES', 8);
      U.part('jack', 80, 1150, { r: U.l(21), chrome: true });
      U.part('jack', 61, 1222, { r: U.l(9), gold: true }), U.line(73, 1222, 104, 1222, soft), U.line(116, 1178, 116, 1205, soft), t(118, 1222, '🎧', 11);
      t(461, 1168, '✳', 24), U.text(520, 1168, 'XONE:PX5', 36, ink, 'left', 700);
      t(362, 1232, 'X', 15), t(636, 1232, 'Y', 15);
      U.dot(312, 1232, 10, '#0c0d0f'), U.dot(677, 1232, 10, '#0c0d0f');
      crossfader(U, 405, 590, 1232, 494, { w: 80, l: 22 });
      // master column
      t(852, 214, 'MASTER', 8), k(852, 178, 24, { ang: 0.7 }), t(836, 205, '0', 7.5), t(871, 205, '10', 7.5);
      t(852, 303, 'BOOTH', 8), k(852, 268, 24, { ang: 0.6 });
      t(827, 334, 'L ─', 7.5), t(852, 334, 'MIX', 7.5), t(877, 334, '─ R', 7.5);
      [826, 877].forEach((mx) => {
        U.rect(mx - 13, 350, mx + 13, 528, '#050506', 4), U.frame(mx - 13, 350, mx + 13, 528, '#3d4048', 1.2, 4);
        for (let j = 0; j < 12; j++) {
          const y = 360 + j * 14.3, col = j < 4 ? 'rgba(255,255,255,0.14)' : j === 4 ? BLUE : GREEN;
          U.rect(mx - 9, y - 4.5, mx + 9, y + 4.5, col, 2);
        }
      });
      ['+10', '+8', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20', '-25', '-30'].forEach((s, j) => t(852, 360 + j * 14.3, s, 5.6, soft));
      t(852, 545, 'CUE ─ SPLIT ─ PRG', 6.5);
      k(852, 610, 24, { ang: 0.5 }), t(852, 648, 'EXT', 8), t(852, 661, 'RTN', 8), U.line(852, 670, 852, 690, soft);
      lit(852, 712, 58, 32, 0x9db6f8, 'FILTER', { fg: '#14236a', glow: 0.55 });
      U.line(852, 732, 852, 748, soft), t(852, 756, 'RESONANCE', 7.5);
      k(852, 806, 29, { ang: 0.7 }), t(826, 834, 'MILD', 8), t(880, 834, 'WILD', 8);
      [['HPF', 894], ['BPF', 977], ['LPF', 1059]].forEach(([s, y]) => (lit(852, y, 58, 34, 0xd98a78, s, { glow: 0.45 }), U.arc(852, y + 14, 7, PI, 2 * PI, '#141519', 1.4)));
      t(829, 1097, 'FREQ', 8);
      for (let j = 0; j < 7; j++) {
        const a = PI * (0.75 + 0.25 * j);
        U.dot(854 + Math.cos(a) * 41, 1158 + Math.sin(a) * 41, 3 + j * 1.6, ink);
      }
      k(854, 1158, 24, { ang: 0.1, ticks: false }), t(829, 1189, '20Hz', 7), t(884, 1189, '20kHz', 7);
      lit(852, 1233, 56, 32, 0x49c98a, 'ON', { glow: 0.5 });
      // effects
      t(1002, 95, 'XONE : FX', 9.5);
      t(962, 143, 'PRE', 8), sw(963, 168, 0), t(962, 219, 'POST', 8), U.text(934, 180, 'SEND', 7.5, ink, 'center', 700);
      U.arc(1040, 165, 34, PI * 0.85, PI * 2.05, soft, 1.4);
      ['X', '1', '2', '3', '4', 'FILTER', 'CRSH'].forEach((s, j) => {
        const a = PI * (0.85 + 0.2 * j);
        t(1040 + Math.cos(a) * 45, 165 + Math.sin(a) * 45, s, 6.2);
      });
      k(1048, 170, 26, { ang: -1.2, ticks: false }), t(1040, 219, 'FX ASSIGN', 8);
      t(1001, 239, 'OFF', 8), t(961, 261, 'X', 9), t(1041, 261, 'Y', 9), sw(1001, 261, 0), t(1001, 286, 'FX X-FADE', 8);
      U.rect(923, 318, 1014, 412, '#030303', 3);
      P.screen(U.x(933), U.y(327), U.l(73), U.l(78), { bezel: U.l(5), raise: 0.8, page: 'px5', ppm: 6, frame: '#050505' });
      U.part('dial', 1072, 357, { r: U.l(21), h: 15, top: 0x1f2024 }), t(1062, 405, 'FX SELECT', 8), t(1062, 417, '(HOLD) CONFIG ▼', 6, soft);
      t(1001, 440, 'BEAT', 7), U.line(961, 446, 983, 446, soft), U.line(1019, 446, 1041, 446, soft), U.line(961, 446, 961, 455, soft), U.line(1041, 446, 1041, 455, soft);
      lit(962, 477, 58, 34, 0xd9dce2, '◀ ■', { glow: 0.35 }), lit(1043, 477, 58, 34, 0xd9dce2, '▶ ON', { glow: 0.35 });
      lit(962, 530, 58, 34, 0xd9dce2, 'MODE', { glow: 0.35 }), lit(1043, 530, 58, 34, 0xd9b0a8, 'TAP', { glow: 0.4 });
      t(1043, 556, '(HOLD) AUTO', 6, soft);
      const fxk = (y, s, ptr) => (ticks(U, 1009, y, 20, soft, 9), U.knob(1009, y, 20, { h: U.l(20) * 1.75, body: '#0c0d0f', top: '#1a1b1f', ang: -0.1, ptr }), t(1001, y + 40, s, 8));
      fxk(614, 'INTERVAL', '#f7f7f7'), fxk(713, 'DECAY', '#ff453a'), fxk(819, 'FOCUS', '#3f7bff'), fxk(928, 'LEVEL', '#41d6e8');
      lit(1002, 1029, 56, 32, 0x49c98a, 'ON', { glow: 0.5 }), lit(1002, 1105, 56, 32, 0xd97878, 'CUE', { glow: 0.45 });
      t(994, 1159, '╱ ╱ (', 8), sw(993, 1188, 0), t(1055, 1190, 'CH FADER', 7.5), t(994, 1217, '✕ ⊓ ⊓', 8), sw(993, 1243, 0), t(1055, 1243, 'XFADER', 7.5);
    }, lod);
  });

  /* ------------------------------------------------------------ Xone:43 */

  unit('xone43', 320, 370, 110, (G, lod) => {
    const W = 320, D = 370, rear = 11;
    chassis(G, W, D, rear, [['iec', 22], ['xlr', 46], ['xlr', 70], ['jack', 100], ['jack', 118], ['rca', 140], ['rca', 154], ['rca', 172], ['rca', 186], ['rca', 204], ['rca', 218], ['rca', 236], ['rca', 250], ['post', 276]]);
    panel(G, 'xone43', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      brushed(P, '#111215');
      const U = pen(P, frame(11, 47, 3.484, 1, 1));
      const ink = '#eef0f4', soft = '#aab0b9', orange = '#e8741c';
      const t = (x, y, s, size = 10, col = ink, align = 'center') => U.text(x, y, s, size, col, align, 700);
      const k = (x, y, r, o = {}) => knob(U, x, y, r, soft, o);
      const slider = (x, y, on) => (U.rect(x - 22, y - 8, x + 22, y + 8, orange, 2), U.part('nub', x + on * 9, y, { w: U.l(20), h: U.l(14), th: 4.5 }));
      const lit = (x, y, col, label, o = {}) => U.part('lit', x, y, { w: U.l(o.w || 56), h: U.l(o.h || 32), col, glow: o.glow != null ? o.glow : 0.45, label, fg: '#141519', th: 2.6 });
      [[291, 70], [845, 70], [33, 326], [1101, 327], [33, 1054], [1101, 1051], [371, 1217], [727, 1217]].forEach(([x, y]) => P.screw(U.x(x), U.y(y), U.l(11)));
      // mic channel
      U.dot(109, 135, 36, '#2a2b30'), U.dot(109, 135, 27, '#050506'), [[99, 128], [119, 128], [109, 147]].forEach(([x, y]) => U.dot(x, y, 4.5, '#c9a24a'));
      U.part('hoop', 109, 135, { r: U.l(32), tube: U.l(4), col: 0x44474e, z: 1.6 });
      t(155, 99, 'MIC', 8), P.screw(U.x(75), U.y(99), U.l(9)), P.screw(U.x(143), U.y(170), U.l(9));
      t(155, 201, 'AUX', 8), [[82, '#e8e8ea'], [133, '#d8261c']].forEach(([x, col]) => (U.dot(x, 227, 17, col), U.dot(x, 227, 8, '#08090a'))), t(82, 256, 'L', 8), t(133, 256, 'R', 8);
      U.line(110, 270, 110, 305, soft, 1.4), t(67, 326, 'MIC ◀', 7.5), t(152, 326, '▶ AUX', 7.5), slider(110, 326, -1);
      t(110, 362, 'GAIN', 8.5), k(108, 403, 23, { ang: 1 }), t(84, 429, '0', 7), t(135, 429, '10', 7);
      t(139, 448, 'HF', 8), k(108, 470, 23, { ang: 0.3 }), t(84, 496, '-15', 7), t(136, 496, '+15', 7);
      t(139, 520, 'LF', 8), k(108, 543, 23, { ang: 0.4 }), t(84, 569, '-15', 7), t(136, 569, '+15', 7);
      U.line(110, 580, 110, 645, soft, 1.4);
      lit(110, 676, 0xd98a96, 'CUE', { glow: 0.55 }), lit(110, 752, 0x9fd28a, 'CH ON', { glow: 0.45 });
      // headphones box
      U.frame(52, 795, 170, 1238, soft, 1.5, 8);
      t(110, 810, 'SPLIT', 8), t(70, 830, 'ON ◀', 7.5), t(152, 830, '▶ OFF', 7.5), slider(110, 830, 0);
      k(108, 913, 23, { ang: 0.9 }), t(90, 942, 'CUE', 7.5), t(131, 942, 'MIX', 7.5), k(108, 1022, 23, { ang: 0.9 }), t(110, 1052, 'PHONES', 8), t(89, 1042, '0', 6), t(130, 1042, '10', 6);
      U.part('jack', 110, 1124, { r: U.l(24), chrome: true }), U.part('jack', 90, 1195, { r: U.l(12) }), t(90, 1215, 'PHONES', 6, soft);
      // the EQ frame over the four channels
      U.frame(208, 232, 905, 550, ink, 2, 10);
      [357, 549, 741].forEach((x) => U.line(x, 250, x, 530, ink, 1.6));
      vtext(P, U, 222, 488, 'Total Kill EQ', 11, soft);
      [[263, 264], [455, 456], [647, 648], [838, 839]].forEach(([x], i) => {
        t(x - 5, 100, '0', 6.5), t(x + 26, 103, 'TRIM', 8), k(x - 1, 130, 22, { ang: -1.1 }), t(x - 27, 159, '-10', 7), t(x + 28, 159, '+10', 7);
        t(x - 56, 196, 'PHONO ◀', 7), t(x + 46, 196, '▶ LINE', 7), slider(x - 2, 196, i % 2 ? 0 : -1);
        [['HF', 289], ['MF', 394], ['LF', 497]].forEach(([s, y]) => {
          U.text(x, y - 43, '▼', 8, ink), t(x + 49, y - 40, s, 9);
          U.arc(x, y, 39, PI * 0.75, PI * 2.25, soft, 1.6);
          k(x, y, 29, { ticks: false }), t(x - 36, y + 34, '✱', 8, soft), t(x + 36, y + 34, '+6', 8);
        });
        U.arc(x, 605, 44, PI * 0.75, PI * 2.25, soft, 2);
        U.knob(x, 605, 37, { h: U.l(37) * 1.3, body: '#08090b', top: '#17181c', ang: 2.4 }), t(x - 30, 645, 'DRY', 8), t(x + 29, 645, 'WET', 8);
        t(x, 668, 'OFF', 8), t(x - 36, 686, 'X ◀', 8), t(x + 38, 686, '▶ Y', 8), slider(x, 686, 0), t(x, 710, 'XFADE', 8);
        lit(x, 752, 0x9fb4e8, 'FILTER', { glow: 0.5 }), lit(x, 828, i === 3 ? 0xd98a96 : 0xc9ced6, 'CUE', { glow: i === 3 ? 0.55 : 0.3 });
      });
      [[360, '1'], [551, '2'], [743, '3']].forEach(([x]) => {
        U.rect(x - 38, 590, x + 36, 622, '#20160c', 2), U.rect(x - 36, 592, x + 34, 596, orange), U.rect(x - 36, 616, x + 34, 620, orange), t(x - 1, 606, 'X:FX', 9, orange);
      });
      [357, 549, 741].forEach((x) => U.line(x, 640, x, 1080, soft, 1.3));
      [[225, 300], [416, 493], [606, 685], [798, 877]].forEach(([mx, fx], i) => {
        U.frame(mx - 25, 873, mx + 25, 1120, soft, 1.4, 6);
        for (let j = 0; j < 9; j++) {
          const y = 890 + j * 26.4;
          t(mx - 10, y, ['+10', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20'][j], 7);
          const col = j < 3 ? (i === 2 && j > 0 ? '#ff8a6a' : '#aebcf0') : j === 3 ? '#f0a898' : '#d6e8a8';
          U.rect(mx + 7, y - 8, mx + 17, y + 8, col, 2);
        }
        U.dot(fx, 881, 8, '#08090a'), U.dot(fx, 881, 3, '#666a72'), U.dot(fx, 1076, 8, '#08090a'), U.dot(fx, 1076, 3, '#666a72');
        groove(U, fx - 4, 895, fx + 4, 1064);
        for (let j = 0; j < 12; j++) U.line(fx - 26, 903 + j * 14.2, fx - 9, 903 + j * 14.2, soft, 1.3);
        fader(U, fx, 900, 1060, 0.55, { cw: 70, cl: 22 });
      });
      // the meters, master and filter
      U.frame(958, 132, 1035, 405, soft, 1.4, 8), t(996, 144, 'L ─ MIX ─ R', 7);
      for (let j = 0; j < 9; j++) {
        const y = 163 + j * 26.2, col = j < 3 ? '#aebcf0' : j === 3 ? '#f0a898' : '#d6e8a8';
        U.rect(968, y - 8, 977, y + 8, col, 2), U.rect(1014, y - 8, 1023, y + 8, col, 2), t(996, y, ['+10', '+6', '+3', '0', '-3', '-6', '-10', '-15', '-20'][j], 7);
      }
      t(996, 396, 'CUE ─ SPLIT ─ PRG', 5.8);
      k(1000, 450, 23, { ang: -1.1 }), t(995, 491, 'MASTER', 8), k(1000, 541, 23, { ang: -1.1 }), t(995, 582, 'BOOTH', 8);
      U.frame(938, 612, 1055, 1155, soft, 1.5, 8);
      t(996, 627, 'RESONANCE', 7.5), U.arc(995, 672, 32, PI * 0.75, PI * 2.25, orange, 3);
      k(995, 672, 25, { ang: 0.1, ticks: false }), t(971, 712, 'MILD', 7), t(1018, 712, 'WILD', 7);
      lit(995, 752, 0xd98a96, 'X:FX', { glow: 0.55 });
      [['HPF', 828], ['BPF', 905], ['LPF', 982]].forEach(([s, y]) => (lit(995, y, s === 'LPF' ? 0xe8b0a0 : 0xd9dce2, s, { glow: s === 'LPF' ? 0.45 : 0.3 }), U.arc(995, y + 13, 7, PI, 2 * PI, '#141519', 1.4)));
      t(966, 1040, 'FREQ', 7.5);
      for (let j = 0; j < 7; j++) {
        const a = PI * (0.75 + 0.25 * j);
        U.dot(995 + Math.cos(a) * 40, 1096 + Math.sin(a) * 40, 3 + j * 1.6, orange);
      }
      k(995, 1096, 22, { ang: 0.5, ticks: false }), t(970, 1131, '20Hz', 7), t(1025, 1131, '20kHz', 7);
      t(995, 1170, '✕  ⊤  ⊓', 8), slider(995, 1192, 0), t(995, 1218, 'XFADER', 8);
      U.text(1045, 94, 'DJ MIXER', 15, ink, 'right', 700);
      t(440, 1160, '✳', 24), U.text(478, 1160, 'XONE:43', 34, ink, 'left', 700);
      t(417, 1219, 'X', 15), t(683, 1219, 'Y', 15);
      crossfader(U, 455, 640, 1219, 478, { w: 78, l: 30 });
    }, lod);
  });
})();
