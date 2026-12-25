/*
 * Pioneer DJ all-in-one systems, drawn from the maker's top views
 * (published W x D x H):
 *   XDJ-XZ 878 x 466.1 x 118.4, XDJ-RX3 728.1 x 469.5 x 118.4,
 *   OPUS-QUAD 925.7 x 499.7 x 142.
 * Positions are pixels of the view each was traced from (frame() in dj.js).
 * Original artwork only: no logos or maker pictures.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.djKit) return;
  const T = window.THREE;
  const { add, rbox, cyl, MAT, profileX } = S.util;
  const K = S.consoleKit;
  const { unit, panel, paint, lamp, frame, pen, brushed, gfx, jog } = S.djKit;
  const { txt, box, edge, wave } = gfx;
  const { JOGS, circ, hoop, grooves, gloss, dimples, words, artwork } = jog;
  const PI = Math.PI;

  const INK = '#e4e7ec', DIM = '#a5abb6', BLUE = '#3fa9ff', AMBER = '#ffa21f', GREEN = '#43e06a', RED = '#ff453a';
  const PADS = [0xff2a3a, 0x21d0f0, 0xb4e31c, 0x6a4bff, 0x1fdc55, 0xff8a1c, 0x2a7bff, 0xe8c51c];

  /* ---------------------------------------------------------- jog wheels */

  // the XDJ-XZ wheel: a ring of dimples round a brushed platter and display
  const xzFace = (c, R) => {
    circ(c, R, 1, '#1e2024');
    dimples(c, R, 22, 0.855, 0.08, 0.068, [0.79, 0.925]);
    hoop(c, R, 0.73, '#c9ced6', 0.014);
    circ(c, R, 0.72, '#0d0e11');
    grooves(c, R, 0.36, 0.71, 3);
    gloss(c, R, 0.71, 0.16);
  };
  const xzScreen = (art) => (c, R) => {
    circ(c, R, 1, '#06070a');
    if (art) {
      // a patterned sleeve
      c.save();
      c.beginPath();
      c.arc(R, R, R * 0.6, 0, 2 * PI);
      c.clip();
      const r = S.util.rng(41), cols = ['#d9a35b', '#e8d3ae', '#a5622c', '#7a7f89'];
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          const s = (R * 1.2) / 8, px = R * 0.4 + x * s + s / 2, py = R * 0.4 + y * s + s / 2;
          c.fillStyle = cols[(r() * 4) | 0];
          c.beginPath();
          if (r() < 0.5) c.arc(px, py, s * 0.4, 0, 2 * PI);
          else c.moveTo(px - s * 0.4, py - s * 0.4), c.arc(px - s * 0.4, py - s * 0.4, s * 0.8, 0, PI / 2);
          c.fill();
        }
      c.restore();
    } else {
      hoop(c, R, 0.58, '#c8202c', 0.08);
      txt(c, R, R * 0.8, '124.0', R * 0.22, '#fff', 'center', 700);
      wave(c, R * 0.45, R * 1.08, R * 1.1, R * 0.13, (u) => (u < 0.5 ? ['#e8357a', '#ffd23a'] : ['#2f7bff', '#43e06a']), 33, 2.4);
      txt(c, R, R * 1.38, '01:29', R * 0.22, '#fff', 'center', 500);
    }
    c.strokeStyle = '#fff';
    c.lineWidth = R * 0.035;
    c.beginPath();
    c.moveTo(R - R * 0.45, R + R * 0.25);
    c.lineTo(R, R);
    c.stroke();
    c.strokeStyle = '#ff2a2a';
    c.lineWidth = R * 0.025;
    c.beginPath();
    c.moveTo(R, R);
    c.lineTo(R + R * 0.55, R - R * 0.22);
    c.stroke();
    words(c, R, [['MODE', -90, '#9aa0a8'], ['SLIP', -135, '#ff5a50'], ['VINYL', -45, '#9aa0a8'], ['BEAT SYNC', 90, '#c9ced6'], ['SYNC', 135, '#f4f6fa'], ['MASTER', 45, '#ffa21f']], 0.8, 0.085);
  };
  JOGS.xz = { disp: 0.345, face: xzFace, screen: xzScreen(true), rim: [0.975] };
  JOGS.xz2 = { disp: 0.345, face: xzFace, screen: xzScreen(false), rim: [0.975] };
  // the RX3 wheel shows the same artwork display as the CDJ-3000
  JOGS.rx.screen = JOGS.cdj3000.screen;
  JOGS.rx.disp = 0.34;

  // OPUS-QUAD: a roped rim, a copper ring and a dark ticked display
  JOGS.opus.face = (c, R) => {
    circ(c, R, 1, '#101113');
    for (let k = 0; k < 72; k++) {
      c.strokeStyle = k % 2 ? 'rgba(255,255,255,0.085)' : 'rgba(0,0,0,0.55)';
      c.lineWidth = R * 0.012;
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, rr = R * (0.66 + 0.29 * t), a = (k / 72) * 2 * PI + t * 0.62;
        const x = R + Math.cos(a) * rr, y = R + Math.sin(a) * rr;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    hoop(c, R, 0.965, '#f2a84e', 0.022);
    circ(c, R, 0.655, '#141519');
    hoop(c, R, 0.65, '#3a3c42', 0.012);
    gloss(c, R, 0.64, 0.09);
  };
  JOGS.opus.screen = (c, R) => {
    circ(c, R, 1, '#0a0b0d');
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * 2 * PI;
      [[0.5, 0.84], [0.34, 0.45]].forEach(([r0, r1]) => {
        c.strokeStyle = '#3b3e46';
        c.lineWidth = R * 0.028;
        c.beginPath();
        c.moveTo(R + Math.cos(a) * R * r0, R + Math.sin(a) * R * r0);
        c.lineTo(R + Math.cos(a) * R * r1, R + Math.sin(a) * R * r1);
        c.stroke();
      });
    }
    box(c, R * 0.97, R * 0.14, R * 0.06, R * 0.1, '#ff9d2b');
    c.save();
    c.translate(R, R);
    c.rotate(-0.17);
    box(c, R * 0.56, -R * 0.045, R * 0.27, R * 0.03, '#fff');
    box(c, R * 0.56, R * 0.015, R * 0.27, R * 0.03, '#fff');
    c.restore();
    hoop(c, R, 0.245, '#f4f6fa', 0.05);
    circ(c, R, 0.2, '#08090b');
  };
  JOGS.opus.disp = 0.36;
  JOGS.opus.h = 12;
  JOGS.opus.side = 0x2a2622;
  JOGS.opus.rim = [0.985];

  /* ------------------------------------------------------------ screens */

  // two decks stacked, as on the XDJ units
  function twoDecks(c, W, H, o) {
    box(c, 0, 0, W, H, '#05060a');
    box(c, 0, 0, W, H * 0.07, '#0d0f16');
    txt(c, W * 0.06, H * 0.036, o.top, H * 0.045, '#cfd3dc', 'left');
    txt(c, W * 0.93, H * 0.036, 'INFO', H * 0.045, '#cfd3dc');
    [[0.09, o.decks[0]], [0.345, o.decks[1]]].forEach(([y, d], i) => {
      box(c, W * 0.005, H * y, W * 0.13, H * 0.23, '#20242e');
      box(c, W * 0.005, H * y, W * 0.13, H * 0.05, '#3b5a86');
      txt(c, W * 0.07, H * (y + 0.027), `DECK ${i + 1}`, H * 0.042, '#fff', 'center', 700);
      txt(c, W * 0.07, H * (y + 0.085), 'USB 2', H * 0.042, '#e8eaf0');
      txt(c, W * 0.07, H * (y + 0.14), d.key, H * 0.042, '#e8eaf0');
      txt(c, W * 0.07, H * (y + 0.2), d.bars, H * 0.048, '#ff8a3a', 'center', 700);
      wave(c, W * 0.14, H * (y + 0.12), W * 0.31, H * 0.09, () => d.cols[0], 51 + i);
      wave(c, W * 0.45, H * (y + 0.12), W * 0.38, H * 0.09, () => d.cols[1], 61 + i);
      for (let k = 0; k < 8; k++) box(c, W * (0.16 + k * 0.087), H * (y + 0.005), 0.8, H * 0.02, '#ff453a');
    });
    if (o.loop) {
      c.fillStyle = 'rgba(255,140,20,0.45)';
      c.fillRect(W * 0.31, H * 0.09, W * 0.19, H * 0.23);
    }
    box(c, W * 0.34, H * 0.09, 0.9, H * 0.49, '#fff');
    // effects column
    box(c, W * 0.845, H * 0.085, W * 0.15, H * 0.49, '#10131b');
    txt(c, W * 0.92, H * 0.115, 'BEAT FX', H * 0.04, '#cfd3dc');
    box(c, W * 0.855, H * 0.14, W * 0.13, H * 0.06, '#1a63d8');
    txt(c, W * 0.92, H * 0.172, o.fx, H * 0.042, '#fff', 'center', 700);
    txt(c, W * 0.92, H * 0.23, 'CH SELECT  1', H * 0.032, '#cfd3dc');
    txt(c, W * 0.91, H * 0.31, '124.0', H * 0.06, '#fff');
    txt(c, W * 0.91, H * 0.38, '363 ms', H * 0.042, '#fff');
    txt(c, W * 0.91, H * 0.44, '3/4 BEAT', H * 0.042, '#fff');
    edge(c, W * 0.86, H * 0.49, W * 0.055, H * 0.045, BLUE, 0.8);
    txt(c, W * 0.888, H * 0.515, 'ZOOM', H * 0.028, BLUE);
    // player panels
    o.decks.forEach((d, i) => {
      const x = W * (0.005 + i * 0.5);
      box(c, x, H * 0.6, W * 0.49, H * 0.39, '#0a0c12');
      box(c, x, H * 0.6, W * 0.49, H * 0.07, '#17305e');
      txt(c, x + W * 0.02, H * 0.637, `♪ ${d.name}`, H * 0.052, '#fff', 'left');
      txt(c, x + W * 0.05, H * 0.7, `DECK ${i + 1}`, H * 0.035, '#cfd3dc');
      txt(c, x + W * 0.05, H * 0.78, `0${i + 1}`, H * 0.075, '#fff');
      edge(c, x + W * 0.1, H * 0.69, W * 0.075, H * 0.045, RED, 0.8);
      txt(c, x + W * 0.137, H * 0.714, 'A.HOT CUE', H * 0.028, RED);
      txt(c, x + W * 0.27, H * 0.77, d.time, H * 0.095, '#fff', 'center', 400);
      edge(c, x + W * 0.39, H * 0.73, W * 0.09, H * 0.1, '#ff8a3a', 1);
      txt(c, x + W * 0.435, H * 0.778, '124.0', H * 0.055, '#ff8a3a', 'center', 700);
      wave(c, x + W * 0.02, H * 0.905, W * 0.45, H * 0.045, (u) => (u < 0.45 ? ['#5b4bd8', '#e06ad8'] : d.cols[1]), 71 + i, 0.5);
      ['#ff453a', '#8ce02a', '#2f8fff', '#ffe14a'].forEach((col, k) => box(c, x + W * (0.08 + k * 0.1), H * 0.855, W * 0.008, H * 0.02, col));
    });
  }
  K.pages.xdjxz = (c, W, H) => twoDecks(c, W, H, {
    top: 'REMAIN  00:50:51', fx: 'PING PONG',
    decks: [
      { key: '11B', bars: '27.1 Bars', name: 'Wanna (Original Mix)', time: '04:42.861', cols: [['#2f8fff', '#bfe6ff'], ['#1763c9', '#59c4ff']] },
      { key: '6A', bars: '30.2 Bars', name: 'Last Contact', time: '03:33.648', cols: [['#d8357a', '#ffb0e0'], ['#8a4bd8', '#ff6aa8']] },
    ],
  });
  K.pages.xdjrx3 = (c, W, H) => twoDecks(c, W, H, {
    top: 'REMAIN  00:50:51', fx: 'FLANGER', loop: true,
    decks: [
      { key: 'Bb', bars: '11.4 Bars', name: 'Above The Cloud', time: '04:18.761', cols: [['#e8951f', '#fff1d6'], ['#1565d8', '#e8951f']] },
      { key: 'Ebm', bars: '06.4 Bars', name: 'Rainy Season', time: '03:21.344', cols: [['#e8951f', '#fff1d6'], ['#e8951f', '#fff1d6']] },
    ],
  });
  // OPUS-QUAD's touch screen
  K.pages.opus = (c, W, H) => {
    box(c, 0, 0, W, H, '#121316');
    txt(c, W * 0.06, H * 0.05, 'WAVEFORM', H * 0.042, '#e8eaf0', 'left');
    txt(c, W * 0.87, H * 0.05, '00:00:00', H * 0.036, '#cfd3dc');
    [[0.1, '1', 'Bb', ['#1565d8', '#e8951f']], [0.33, '2', 'Ebm', ['#e8951f', '#fff1d6']]].forEach(([y, n, key, cols], i) => {
      box(c, W * 0.01, H * y, W * 0.13, H * 0.21, '#2a2c33');
      txt(c, W * 0.07, H * (y + 0.035), `DECK ${n}`, H * 0.035, i ? '#ff8a3a' : '#cfd3dc', 'center', 700);
      txt(c, W * 0.07, H * (y + 0.09), 'USB1', H * 0.038, '#e8eaf0');
      txt(c, W * 0.07, H * (y + 0.135), '124.0', H * 0.038, '#e8eaf0');
      txt(c, W * 0.07, H * (y + 0.182), key, H * 0.048, '#e8eaf0', 'center', 700);
      wave(c, W * 0.15, H * (y + 0.11), W * 0.84, H * 0.095, () => cols, 81 + i);
    });
    box(c, W * 0.33, H * 0.09, 0.9, H * 0.46, '#fff');
    [[0.005, 'Above The Cloud (Original Mix)', '01:49'], [0.505, 'Rainy Season (Original Mix)', '02:21']].forEach(([x, name, t], i) => {
      box(c, W * x, H * 0.57, W * 0.49, H * 0.24, '#23252c');
      txt(c, W * (x + 0.09), H * 0.615, name, H * 0.038, '#fff', 'left');
      txt(c, W * (x + 0.09), H * 0.655, 'SANSNAME', H * 0.034, '#cfd3dc', 'left');
      txt(c, W * (x + 0.45), H * 0.615, t, H * 0.04, '#fff');
      txt(c, W * (x + 0.04), H * 0.63, `${i + 1}`, H * 0.06, '#ff8a3a', 'center', 700);
      wave(c, W * (x + 0.02), H * 0.73, W * 0.45, H * 0.05, () => ['#1d6fd8', '#f2a43a'], 91 + i, 0.5);
      ['#c81f1f', '#1fa832', '#8a35d8', '#b8862b'].forEach((col, k) => box(c, W * (x + 0.02 + k * 0.115), H * 0.79, W * 0.11, H * 0.016, col));
    });
    [['MIC 1|MIC 2', 0.005], ['LINE|THRU', 0.155], ['DECK 1|CF.A', 0.31], ['DECK 2|CF.B', 0.465], ['Bluetooth|THRU', 0.62]].forEach(([t, x]) => {
      box(c, W * x, H * 0.825, W * 0.145, H * 0.17, '#2a2d35');
      t.split('|').forEach((s, k) => txt(c, W * (x + 0.072), H * (0.87 + k * 0.045), s, H * (k ? 0.03 : 0.042), k ? '#aab0bb' : '#fff'));
      box(c, W * (x + 0.012), H * 0.945, W * 0.12, H * 0.035, x === 0.465 ? '#aab0bb' : '#14161b');
    });
    box(c, W * 0.775, H * 0.825, W * 0.22, H * 0.17, '#1b1d22');
    txt(c, W * 0.885, H * 0.85, 'REVERB', H * 0.034, '#ff6a2b');
    txt(c, W * 0.885, H * 0.905, '124.0', H * 0.055, '#43e06a', 'center', 700);
    txt(c, W * 0.885, H * 0.955, '50%', H * 0.042, '#fff');
  };
  // and the small display above each OPUS deck
  const opusDeck = (bpm, time, key, track) => (c, W, H) => {
    box(c, 0, 0, W, H, '#08090b');
    [['BEAT LOOP', '32', 0.01], ['BEAT JUMP', '16', 0.26]].forEach(([a, b, y]) => {
      box(c, W * 0.01, H * y, W * 0.18, H * 0.235, '#1a1c22');
      txt(c, W * 0.1, H * (y + 0.055), a, H * 0.05, '#9aa0aa');
      txt(c, W * 0.1, H * (y + 0.165), b, H * 0.11, '#fff');
    });
    txt(c, W * 0.1, H * 0.6, 'Q 1/4', H * 0.08, RED);
    txt(c, W * 0.31, H * 0.2, 'TRACK', H * 0.055, '#cfd3dc');
    txt(c, W * 0.31, H * 0.29, track, H * 0.095, '#fff');
    txt(c, W * 0.31, H * 0.42, 'A.CUE', H * 0.055, '#fff');
    c.save();
    c.translate(W * 0.55, H * 0.25);
    c.scale(1, 1);
    const g = c.createLinearGradient(-W * 0.13, -H * 0.22, W * 0.13, H * 0.22);
    g.addColorStop(0, '#f0187c');
    g.addColorStop(1, '#ff9a1f');
    box(c, -W * 0.135, -H * 0.23, W * 0.27, H * 0.46, g);
    txt(c, 0, 0, 'NIGHT DRIVE', H * 0.055, '#fff');
    c.restore();
    box(c, W * 0.77, H * 0.01, W * 0.22, H * 0.23, '#1a1c22');
    txt(c, W * 0.81, H * 0.05, 'KEY', H * 0.045, '#9aa0aa');
    txt(c, W * 0.88, H * 0.15, key, H * 0.13, '#fff');
    txt(c, W * 0.88, H * 0.31, '0.00%', H * 0.085, '#fff');
    edge(c, W * 0.77, H * 0.45, W * 0.22, H * 0.23, '#cfd3dc', 1);
    txt(c, W * 0.81, H * 0.49, 'BPM', H * 0.045, '#9aa0aa');
    txt(c, W * 0.88, H * 0.59, bpm, H * 0.13, '#fff');
    txt(c, W * 0.52, H * 0.6, time, H * 0.18, '#fff', 'center', 400);
    wave(c, W * 0.01, H * 0.84, W * 0.98, H * 0.1, (u) => (u < 0.36 ? ['#5f6572', '#8b93a2'] : ['#1d6fd8', '#f2a43a']), 95, 0.5);
    box(c, W * 0.36, H * 0.72, 1, H * 0.25, '#fff');
    box(c, 0, H * 0.96, W, H * 0.012, '#cfd3dc');
  };
  K.pages.opusdeck1 = opusDeck('124.0', '1:49.254', 'Bb', '02');
  K.pages.opusdeck2 = opusDeck('124.0', '2:21.476', 'Ebm', '05');

  /* ------------------------------------------------------------ pieces */

  const k = (U, px, py, r, o = {}) => U.knob(px, py, r, { h: U.l(r) * 1.9, ...o }, o.dots === false ? false : true);
  const silver = { top: '#c3c7ce', body: '#1a1b1f', ptr: '#151515' };
  const grey = { top: '#7b7f87', body: '#202226', ptr: '#f4f4f4' };
  // small lit square key
  const sq = (U, x, y, w, h, o = {}) => U.part('lit', x, y, { w: U.l(w), h: U.l(h), col: o.col != null ? o.col : 0x202228, glow: o.glow || 0, label: o.label, fg: o.fg || '#e8eaf0', th: o.th || 2.4 });
  const frameKey = (U, x, y, w, h, col, o = {}) => (U.rect(x - w / 2 - 3, y - h / 2 - 3, x + w / 2 + 3, y + h / 2 + 3, col, 4), sq(U, x, y, w, h, o));
  const slide = (U, px0, py0, px1, py1, off = 0) => {
    U.rect(px0, py0, px1, py1, '#050506', 3);
    U.frame(px0 - 1.5, py0 - 1.5, px1 + 1.5, py1 + 1.5, '#43464e', 1, 3);
    U.part('nub', (px0 + px1) / 2 + off * (px1 - px0) * 0.22, (py0 + py1) / 2, { w: U.l((px1 - px0) * 0.34), h: U.l((py1 - py0) * 0.62), th: 5 });
  };
  function fader(U, cx, y0, y1, o = {}) {
    const half = o.half || 30;
    for (let i = 0; i <= 10; i++) {
      const py = y0 + ((y1 - y0) * i) / 10;
      U.line(cx - half, py, cx - 6, py, '#c9ced6', i % 5 ? 0.8 : 1.4);
      U.line(cx + 6, py, cx + half, py, '#c9ced6', i % 5 ? 0.8 : 1.4);
    }
    const over = o.over || 8;
    U.fader(cx, y0 - over, y1 - y0 + 2 * over, { cl: U.l(o.cl || 15), cw: U.l(o.cw || 40), ch: 10, cap: '#34373e', line: '#f4f5f7', pos: o.pos != null ? o.pos : 0.5, tick: 'rgba(0,0,0,0)' });
  }
  function crossfader(U, cx, py, half, o = {}) {
    for (let i = -5; i <= 5; i++) U.line(cx + (i * half) / 6.2, py - (o.tall || 24), cx + (i * half) / 6.2, py + (o.tall || 24), '#c9ced6', i % 5 ? 0.7 : 1.2);
    U.rect(cx - half - 5, py - 3, cx + half + 5, py + 3, '#030304', 3);
    U.P.caps.push({ x: U.x(cx), y: U.y(py), w: U.l(o.w || 40), l: U.l(o.l || 18), h: 13, col: '#4a4e57', line: '#f4f5f7', rot: true });
  }
  // the long tempo slider with its scale
  function tempo(U, x, y0, y1, o = {}) {
    U.rect(x - 20, y0, x + 20, y1, '#08090b', 7);
    U.frame(x - 19, y0 + 1, x + 19, y1 - 1, '#3b3e45', 1, 6);
    for (let i = 0; i <= 30; i++) {
      const py = y0 + 16 + ((y1 - y0 - 32) * i) / 30, w = i % 5 ? 8 : 13;
      U.line(x - 4 - w, py, x - 4, py, '#8d929b', 0.6);
      U.line(x + 4, py, x + 4 + w, py, '#8d929b', 0.6);
    }
    U.fader(x, y0 + 14, y1 - y0 - 28, { cl: U.l(o.cl || 24), cw: U.l(o.cw || 30), ch: 11, cap: '#3c3f46', line: '#eef0f4', pos: o.pos != null ? o.pos : 0.5, tick: 'rgba(0,0,0,0)' });
  }
  // eight performance pads, two rows of four
  function pads(U, xs, ys, size) {
    ys.forEach((y, j) => xs.forEach((x, i) => U.part('pad', x, y, { w: U.l(size), h: U.l(size), rim: PADS[j * 4 + i] })));
  }
  // the pad mode keys
  function modes(U, y, xs, sub) {
    ['HOT CUE', 'BEAT LOOP', 'SLIP LOOP', 'BEAT JUMP'].forEach((t, i) => {
      const col = [INK, '#ff9a2b', '#3f8bff', '#ff453a'][i];
      frameKey(U, xs[i], y, 42, 11, col, { label: t, fg: col, th: 2 });
      if (sub) U.rect(xs[i] - 24, y + 11, xs[i] + 24, y + 21, '#cfd2d8', 3), U.text(xs[i], y + 16.5, sub[i], 7, '#111', 'center', 700);
    });
  }
  const feet = (G, W, D, r, h, back = 0) => [[r + 8, back + r + 12], [W - r - 8, back + r + 12], [r + 8, D - r - 8], [W - r - 8, D - r - 8]].forEach(([x, y]) => {
    cyl(G, r, r + 1, 4, paint(0x0a0a0b, 0.95), x - W / 2, 0, y - D / 2, 32);
    cyl(G, r + 2, r + 2, h - 7, paint(0xb8bcc2, 0.3, 0.9), x - W / 2, 4, y - D / 2, 40);
    cyl(G, r + 3, r + 3, 3, paint(0x141518, 0.4, 0.5), x - W / 2, h - 3, y - D / 2, 40);
  });
  // the raised screen: a wedge rising toward the back with a panel on top
  function pod(G, D, x0, x1, y0, y1, yFront, yBack, base, key, layout, lod) {
    const Z = (y) => y - D / 2, cx = (x0 + x1) / 2;
    const wedge = profileX(G, [[Z(y0), base], [Z(y1), base], [Z(y1), yFront - 1.4], [Z(y0), yBack - 1.4]], x1 - x0, paint(0x0d0e11, 0.3, 0.4), 1.2);
    wedge.position.x = cx;
    panel(G, key, x1 - x0, cx, Z(y1), yFront + 0.6, Z(y0), yBack + 0.6, layout, lod);
  }

  /* ------------------------------------------------------------ XDJ-XZ */

  unit('xdj-xz', 878, 466.1, 118.4, (G, lod) => {
    const W = 878, D = 466.1, TOP = 72, s = 1.804;
    const X = (px) => (px - 8) / s - W / 2, Zp = (py) => (py - 10) / s - D / 2;
    feet(G, W, D, 24, 24, 23);
    rbox(G, W, TOP - 24, D - 23.3, 6, paint(0x121317, 0.45, 0.4), 0, 24 + (TOP - 24) / 2, 11.6);
    const deck = (left) => {
      const x0 = left ? 8 : 1057, x1 = left ? 545 : 1592, dx = left ? 0 : 1045.5;
      panel(G, left ? 'xzL' : 'xzR', (x1 - x0) / s - 2, X((x0 + x1) / 2), D / 2 - 1, TOP + 0.5, Zp(52) + 1, TOP + 0.5, (P) => {
        brushed(P, '#050608');
        const U = pen(P, frame(x0, 52, s, 1, 1));
        U.rect(x0 + 4, 56, x1 - 4, 196, '#040405', 4);
        U.line(x0 + 6, 199, x1 - 6, 199, '#2e3036', 3);
        if (left) {
          U.text(76, 62, '⏻', 11);
          U.line(143, 63, 298, 63, INK, 1), U.line(333, 63, 517, 63, INK, 1), U.text(315, 63, 'MIC', 10);
          [[103, '1', 83], [166, '2', 145]].forEach(([y, n, ly]) => {
            U.text(155, ly, 'OFF', 7), U.text(172, ly, 'ON', 7), U.rect(168, ly - 9, 176, ly - 6, RED);
            slide(U, 146, y - 12, 183, y + 12, 0.6);
            U.text(201, y, n, 18, '#fff', 'center', 700);
            U.text(227, y - 7, 'CLIP', 6.5, RED), U.text(227, y + 6, 'SIGNAL', 6.5, GREEN);
            U.line(218, y, 243, y), U.line(278, y, 297, y), U.line(333, y, 351, y), U.line(387, y, 405, y);
            U.text(260, y - 23, 'LEVEL', 8);
            k(U, 260, y, 13, { top: '#d3d6dc', body: '#1a1b1f', ptr: '#151515' });
            U.text(247, y + 17, '-∞', 8), U.text(273, y + 17, '0', 8);
            [315, 369, 423].forEach((x, i) => (U.text(x, y - 23, ['LOW', 'MID', 'HI'][i], 7.5), k(U, x, y, 14), U.text(x - 13, y + 19, '–12', 7), U.text(x + 14, y + 19, '+12', 7)));
            U.line(315, y - 31, 356, y - 31), U.line(383, y - 31, 423, y - 31), U.text(369, y - 31, 'EQ', 8);
          });
          U.button(202, 134, 11, { col: 0x202228, icon: '●', fg: RED, h: 3 });
          U.text(225, 130, 'TALK', 7), U.text(225, 139, 'OVER', 7);
          U.frame(458, 72, 516, 186, INK, 1, 3);
          U.text(487, 80, 'FEEDBACK', 7.5), U.text(487, 89, 'REDUCER', 7.5), U.text(487, 106, 'LIGHT •  • HEAVY', 6.5);
          slide(U, 469, 114, 506, 137, 0.6);
          sq(U, 487, 166, 37, 15, { col: 0x1fc43a, glow: 0.6, label: 'ON', fg: '#06210c' });
        } else {
          U.text(1125, 62, '▭', 10), U.text(1195, 73, 'MASTER', 10);
          U.line(1085, 73, 1170, 73, INK, 1), U.line(1222, 73, 1305, 73, INK, 1);
          U.text(1113, 87, 'LEVEL', 8), k(U, 1113, 104, 14), U.text(1100, 122, '-∞', 8), U.text(1127, 122, '0', 8);
          [97, 118].forEach((y) => {
            U.rect(1154, y - 4, 1292, y + 4, '#050506', 3);
            for (let i = 0; i < 15; i++) U.dot(1160 + i * 9, y, 2.6, i < 7 ? '#57e07a' : i < 12 ? AMBER : RED);
          });
          U.text(1224, 107, 'dB -24 -15 -9 -6 -3 0 3 6 9 12 15  CLIP', 5.6, INK);
          U.text(1146, 97, 'L', 7.5), U.text(1146, 118, 'R', 7.5);
          sq(U, 1113, 164, 36, 15, { col: 0xf26b00, glow: 0.7, label: 'CUE', fg: '#111' });
          U.line(1166, 134, 1205, 134), U.line(1233, 134, 1275, 134), U.text(1219, 134, 'EQ', 8);
          [1166, 1221, 1275].forEach((x, i) => (U.text(x, 144, ['LOW', 'MID', 'HI'][i], 7.5), k(U, x, 165, 14), U.text(x - 13, 184, '–26', 7), U.text(x + 14, 184, '+6', 7)));
          U.text(1340, 135, 'BOOTH', 7.5), U.text(1340, 143, 'LEVEL', 7.5), k(U, 1340, 164, 14), U.text(1327, 182, '-∞', 8), U.text(1354, 182, '0', 8);
          [1412, 1490].forEach((x, i) => {
            U.text(x, 73, `⇠ USB ${i + 1}`, 8), U.text(x, 83, '5 V⎓1 A', 6.5);
            U.rect(x - 20, 97, x + 20, 131, '#08090a', 3), U.frame(x - 20, 97, x + 20, 131, '#5a5e66', 1.4, 3), U.rect(x - 14, 103, x + 14, 122, '#2e3036', 2);
            U.rect(x - 8, 138, x + 8, 141, RED);
            U.text(x, 150, '— USB STOP', 7), U.button(x, 167, 8, { col: 0x202228, h: 3 });
          });
          U.text(1551, 99, 'MASTER REC', 7), U.button(1551, 113, 9, { col: 0x202228, icon: '●', fg: RED, h: 3 });
          U.rect(1537, 124, 1566, 133, '#cfd2d8', 2), U.text(1551, 129, 'WAKE UP', 6, '#111');
          U.text(1551, 151, 'TRACK MARK', 7), U.button(1551, 167, 9, { col: 0x202228, h: 3 });
          U.text(1545, 186, 'MP3/AAC/WAV/AIFF', 6.5);
        }
        // the deck
        const t = (x, y, s2, size, col, align, weight) => U.text(x + dx, y, s2, size, col, align, weight);
        const b = (x, y, r, o) => U.button(x + dx, y, r, o);
        t(51, 213, 'IN/CUE', 8), t(97, 213, 'OUT', 8), t(152, 215, 'RELOOP/EXIT', 7.5), t(201, 237, 'LOOP', 8);
        b(51, 237, 17, { col: 0xf7a21c, glow: 0.55, h: 4 }), b(97, 237, 17, { col: 0xf7a21c, glow: 0.55, h: 4 }), b(152, 237, 12, { col: 0x17181b, icon: '●', fg: AMBER, h: 4 });
        [[51, 'IN ADJUST'], [97, 'OUT ADJUST']].forEach(([x, s2]) => (U.rect(x + dx - 21, 256, x + dx + 21, 266, '#cfd2d8', 3), t(x, 261.5, s2, 6.2, '#111', 'center', 700)));
        U.line(70 + dx, 237, 79 + dx, 237), U.line(116 + dx, 237, 138 + dx, 237), U.line(166 + dx, 237, 188 + dx, 237);
        t(278, 237, 'CUE/LOOP', 8), t(347, 219, 'CALL', 8);
        b(327, 237, 9, { col: 0x202228, icon: 'back', fg: INK, h: 3 }), b(366, 237, 9, { col: 0x202228, icon: 'fwd', fg: INK, h: 3 });
        t(327, 251, '1/2X', 6.5), t(366, 251, '2X', 6.5), U.rect(336 + dx, 245, 358 + dx, 256, '#cfd2d8', 3), t(347, 251, 'LOOP', 6.5, '#111');
        t(408, 219, 'DELETE', 8), b(408, 237, 12, { col: 0x202228, h: 4 }), t(444, 219, 'MEMORY', 8), b(444, 237, 9, { col: 0x202228, h: 3 });
        t(507, 207, 'VINYL', 7.5), t(507, 216, 'SPEED ADJUST', 7), k(U, 507 + dx, 237, 13);
        t(507, 270, 'JOG MODE', 7.5), frameKey(U, 508 + dx, 291, 28, 17, '#3a3d44', { col: 0x0c1330, glow: 0.3, label: 'VINYL', fg: '#4db8ff' });
        b(51, 291, 9, { col: 0x202228, h: 4 }), t(98, 286, '• 4 / ━ 8BEAT', 7), U.rect(74 + dx, 291, 122 + dx, 300, '#cfd2d8', 3), t(98, 296, 'LOOP CUTTER', 6.2, '#111');
        b(51, 345, 12, { col: 0x202228, icon: '●', fg: RED, h: 4 }), t(80, 345, 'SLIP', 8);
        U.part('jog', 275 + dx, 459, { r: U.l(193), style: left ? 'xz' : 'xz2' });
        t(466, 313, 'JOG ADJUST', 7.5), k(U, 466 + dx, 338, 13), t(455, 357, 'LIGHT', 6), t(481, 357, 'HEAVY', 6);
        t(51, 386, 'DIRECTION', 8), frameKey(U, 51 + dx, 422, 34, 22, '#3a3d44', { col: 0xc8141c, glow: 0.45, label: 'REV', fg: '#fff' });
        t(509, 396, 'BEAT SYNC', 7.5);
        U.rect(481 + dx, 404, 537 + dx, 429, '#08090b', 12);
        b(493, 416, 10, { col: 0xd9dce2, icon: 'SYNC', fg: '#111', h: 3 }), b(522, 416, 10, { col: 0x202228, lit: 0xffa21f, icon: 'MSTR', fg: AMBER, h: 3 });
        t(510, 436, '— INST. DOUBLES', 6);
        t(501, 502, 'TEMPO', 7.5), t(501, 510, '±6/±10/±16/WIDE', 6), b(501, 523, 8, { col: 0x202228, h: 3 });
        t(501, 542, 'MASTER', 7), t(501, 550, 'TEMPO', 7), b(501, 564, 8, { col: 0x202228, icon: '●', fg: RED, h: 3 });
        sq(U, 51 + dx, 549, 36, 22, { col: 0x1d1f24, label: 'SHIFT' });
        [[580, 601, 'TRACK SEARCH', 'prev', 'next'], [623, 645, 'SEARCH', 'rew', 'ff']].forEach(([ty, by, s2, a, c2]) => {
          t(74, ty, s2, 7.5);
          U.rect(44 + dx, by - 16, 105 + dx, by + 16, '#0d0e11', 16);
          b(60, by, 13, { col: 0x202228, icon: a, fg: INK, h: 4 }), b(89, by, 13, { col: 0x202228, icon: c2, fg: INK, h: 4 });
        });
        b(75, 712, 31, { col: 0x2a2c31, lit: 0xff8c00, band: 0.13, metal: 'dark', icon: 'CUE', fg: '#eef0f4', h: 5 });
        t(75, 756, 'PLAY / PAUSE', 7.5);
        b(75, 795, 31, { col: 0x2a2c31, lit: 0x12c83f, band: 0.13, metal: 'dark', icon: 'play', fg: '#eef0f4', h: 5 });
        t(160, 634, '–', 9), t(160, 641, 'REV', 7.5), t(394, 634, '+', 9), t(394, 641, 'FWD', 7.5);
        t(278, 670, 'PAD MODE', 8), U.line(167 + dx, 670, 240 + dx, 670), U.line(318 + dx, 670, 389 + dx, 670);
        modes(U, 685, [191, 249, 306, 364].map((x) => x + dx));
        U.rect(178 + dx, 693, 204 + dx, 702, '#cfd2d8', 3), t(191, 698, 'CALL', 6.2, '#111');
        pads(U, [190, 248, 306, 364].map((x) => x + dx), [737, 795], 45);
        U.line(167 + dx, 827, 240 + dx, 827), U.line(318 + dx, 827, 389 + dx, 827), t(271, 827, 'HOT CUE', 7.5);
        U.rect(292 + dx, 822, 323 + dx, 832, '#cfd2d8', 3), t(308, 827.5, 'DELETE', 6.2, '#111');
        tempo(U, 501 + dx, 592, 822);
        t(440, 681, 'TEMPO', 6.5), t(440, 689, 'RESET', 6.5), b(440, 706, 11, { col: 0x202228, h: 4 }), U.rect(455 + dx, 704, 468 + dx, 708, '#b8e035');
        t(501, 812, 'TEMPO', 7.5);
      }, lod);
    };
    deck(true);
    deck(false);
    // the four channel mixer
    panel(G, 'xzM', (1057 - 545) / s - 1, X(801), D / 2 - 1, TOP + 0.7, Zp(250), TOP + 0.7, (P) => {
      brushed(P, '#040506');
      const U = pen(P, frame(545, 250, s, 0.5, 0));
      U.line(547, 254, 547, 848, '#2e3036', 2.5), U.line(1055, 254, 1055, 848, '#2e3036', 2.5);
      [642, 722, 800, 878, 955].forEach((x) => U.line(x, 258, x, 846, '#c9ced6', 1.4));
      U.text(596, 262, 'CH 3 INPUT', 7.5), U.text(597, 271, '▭ LINE PHONO', 6), slide(U, 582, 279, 612, 293);
      U.line(625, 286, 660, 286);
      U.text(1003, 262, 'CH 4 INPUT', 7.5), U.text(1003, 271, '▭ LINE PHONO', 6), slide(U, 988, 279, 1019, 293);
      U.line(939, 286, 975, 286);
      const inks = [RED, RED, AMBER, AMBER, AMBER, '#9be02a', '#9be02a', '#9be02a', '#9be02a', '#9be02a', '#9be02a'];
      [683, 761, 839, 916].forEach((cx, i) => {
        U.text(cx, 264, 'TRIM', 8), k(U, cx, 285, 15, grey), U.text(cx - 14, 302, '-∞', 7), U.text(cx + 14, 302, '+9', 7);
        [['HI', 313, 337], ['MID', 366, 390], ['LOW', 418, 442]].forEach(([s2, ty, y]) => (U.text(cx, ty, s2, 7.5), k(U, cx, y, 15), U.text(cx - 14, y + 18, '-26/-∞', 6), U.text(cx + 14, y + 18, '+6', 7)));
        U.line(cx + 22, 337, cx + 30, 337), U.line(cx + 30, 337, cx + 30, 376), U.line(cx + 30, 396, cx + 30, 442), U.line(cx + 22, 442, cx + 30, 442);
        U.text(cx + 29, 382, 'EQ/', 6.5), U.text(cx + 29, 390, 'ISO', 6.5);
        U.rect(cx - 36, 322, cx - 28, 463, '#050506', 3);
        inks.forEach((col, j) => U.rect(cx - 34, 327 + j * 12.6, cx - 30, 335 + j * 12.6, j > 1 ? col : 'rgba(255,255,255,0.1)', 1.5));
        ['15', '12', '9', '6', '3', '0', '-3', '-6', '-9', '-15', '-24'].forEach((s2, j) => U.text(cx - 23, 331 + j * 12.6, s2, 5.6, DIM));
        U.rect(cx - 37, 470, cx + 37, 533, '#202226', 3);
        U.text(cx, 476, 'COLOR', 7.5), U.dot(cx, 503, 23, '#0b0c0e'), U.arc(cx, 503, 22, PI * 0.75, PI * 2.25, INK, 1.6);
        k(U, cx, 503, 18, { ...silver, dots: false });
        U.text(cx - 20, 527, 'LOW', 6.5), U.text(cx + 20, 527, 'HI', 6.5);
        sq(U, cx, 549, 36, 15, { col: 0xf26b00, glow: 0.7, label: 'CUE', fg: '#111' });
        U.text(cx, 576, ['3', '1', '2', '4'][i], 18, '#fff', 'center', 700);
        fader(U, cx, 599, 681, { half: 26, cl: 14, cw: 38 });
        U.text(cx - 13, 712, 'A', 6.5), U.text(cx, 712, 'THRU', 6.5), U.text(cx + 13, 712, 'B', 6.5);
        [-7, 0, 7].forEach((d2) => U.dot(cx + d2, 719, 1.2, INK));
        slide(U, cx - 20, 726, cx + 20, 749);
      });
      [722, 800, 878].forEach((x) => ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0'].forEach((s2, i) => U.text(x - 0.5, 599 + i * 8.2, s2, 6)));
      U.line(661, 760, 757, 760), U.line(843, 760, 939, 760), U.text(800, 760, 'CROSSFADER ASSIGN', 7);
      crossfader(U, 801, 805, 45, { tall: 21, w: 40, l: 19 });
      U.text(725, 805, '‹A', 10), U.text(875, 805, 'B›', 10);
      // aux, colour effects and headphones
      U.rect(550, 312, 640, 324, '#55585f'), U.text(594, 318, 'AUX', 9);
      U.text(595, 336, 'LINE', 6), U.text(595, 344, 'OFF | PORTABLE', 6), slide(U, 581, 353, 611, 370, 0.6);
      U.text(595, 394, 'TRIM', 7), k(U, 595, 415, 13), U.text(580, 433, '-∞', 7), U.text(610, 433, '+9', 7);
      U.rect(550, 470, 640, 601, '#1c1e22', 3);
      [['SPACE', 566, 486], ['DUB\nECHO', 596, 486], ['SWEEP', 626, 486], ['NOISE', 566, 521], ['CRUSH', 596, 521], ['FILTER', 626, 521]].forEach(([s2, x, y]) => frameKey(U, x, y, 20, 13, '#c2c6cc', { col: 0x17181c, label: s2 }));
      U.text(595, 504, 'SOUND COLOR FX', 7.5, '#fff'), U.text(595, 551, 'PARAMETER', 7), k(U, 595, 575, 14, { top: '#3a3d44' });
      U.text(580, 594, 'MIN', 6), U.text(610, 594, 'MAX', 6);
      U.rect(550, 616, 640, 630, '#55585f'), U.text(595, 623, 'HEADPHONES', 7.5);
      U.text(595, 638, 'MIX', 7), k(U, 595, 662, 14), U.text(580, 682, 'CUE', 6), U.text(610, 682, 'MASTER', 6);
      U.text(595, 700, 'LEVEL', 7), k(U, 595, 724, 14), U.text(580, 744, '-∞', 7), U.text(610, 744, '0', 7);
      U.text(595, 797, 'ALL-IN-ONE DJ SYSTEM', 5.5, DIM), U.text(595, 809, 'XDJ-XZ', 11, '#fff', 'center', 700);
      // beat effects
      U.rect(960, 310, 1052, 322, '#55585f'), U.text(1005, 317, 'BEAT FX', 8), U.text(1005, 329, 'X-PAD', 7);
      U.rect(961, 338, 1050, 394, '#101115', 4), U.frame(961, 338, 1050, 394, '#3d4048', 1.5, 4);
      [['1/16', 975, 350], ['1/8', 996, 350], ['1/4', 1017, 350], ['1/2', 1038, 350], ['3/4', 975, 378], ['1', 996, 378], ['2', 1017, 378], ['4', 1038, 378]].forEach(([s2, x, y]) => (U.frame(x - 9, y - 9, x + 9, y + 9, '#6b7079', 0.6, 1), U.text(x, y, s2, 6.5)));
      U.rect(964, 361, 1047, 367, '#c9ced6', 3);
      sq(U, 976, 416, 24, 14, { label: '◀' }), sq(U, 1030, 416, 24, 14, { label: '▶' }), U.text(1003, 416, 'BEAT', 7);
      U.text(972, 434, 'AUTO', 6), U.text(972, 441, '/TAP', 6), U.button(972, 457, 8, { col: 0x202228, h: 3 });
      U.button(1003, 452, 14, { col: 0x0e0f12, lit: 0x2fe25a, icon: 'TAP', fg: '#4cf06e', h: 3.5 });
      U.text(1035, 434, 'FX QUAN-', 6), U.text(1035, 441, 'TIZE', 6), U.button(1035, 457, 8, { col: 0x202228, icon: '●', fg: RED, h: 3 });
      U.text(1003, 486, 'FX FREQUENCY', 7);
      [['LOW', 972], ['MID', 1003], ['HI', 1035]].forEach(([s2, x]) => frameKey(U, x, 504, 19, 11, '#2a86ff', { col: 0x10203c, glow: 0.35, label: s2, fg: '#8fd0ff' }));
      [['FILTER', 992, 523], ['FLANGER', 1020, 523], ['TRANS', 982, 530], ['PHASER', 1031, 530], ['REVERB', 975, 538], ['PITCH', 1034, 538], ['SPIRAL', 972, 546], ['SLIP ROLL', 1040, 546], ['PING PONG', 968, 554], ['ROLL', 1035, 554], ['ECHO', 973, 562], ['VINYL BRAKE', 1041, 562], ['DELAY', 978, 570], ['HELIX', 1029, 570]].forEach(([s2, x, y]) => U.text(x, y, s2, 5.5));
      k(U, 1003, 548, 15, { dots: false, ang: 1.45 });
      [['MIC 1/2', 988, 578], ['AUX', 1016, 578], ['MIC 2', 978, 586], ['MIC 1', 971, 593], ['3', 1022, 586], ['1', 1029, 593], ['CROSS B', 966, 601], ['FADER A', 966, 607], ['2', 1033, 601], ['4', 1033, 608], ['MASTER', 1036, 616]].forEach(([s2, x, y]) => U.text(x, y, s2, 5.5));
      k(U, 1003, 600, 15, { dots: false, ang: -1 });
      U.text(1003, 640, 'TIME', 7), U.part('dial', 1003, 661, { r: U.l(13), h: 13, top: 0x24262c });
      U.text(1003, 701, 'LEVEL / DEPTH', 7), k(U, 1003, 723, 15), U.text(988, 745, 'MIN', 6), U.text(1018, 745, 'MAX', 6);
      U.text(1003, 766, 'ON/OFF', 7);
      U.part('button', 1003, 795, { r: U.l(18), col: 0x1a5fd8, glow: 0.5, h: 4 });
      U.part('hoop', 1003, 795, { r: U.l(20), tube: 0.8, z: 2.4 });
    }, lod);
    // the screen section
    pod(G, D, X(546), X(1053), 0, (250 - 10) / s, TOP + 8, 116, TOP - 6, 'xzH', (P) => {
      P.surface('#0d0e12');
      const U = pen(P, frame(546, 10, s));
      U.rect(548, 12, 1051, 25, '#060709', 3);
      [['PC', 76, INK], ['LINK', 104, BLUE], ['USB 1', 132, '#d6f23a'], ['USB 2', 160, '#d6f23a']].forEach(([s2, y, col]) => frameKey(U, 598, y, 32, 12, col, { col: 0x14161a, label: s2, fg: col }));
      U.text(577, 192, 'TIME', 6.5), U.text(577, 200, 'MODE', 6.5), k(U, 598, 196, 7, { dots: false }), U.text(622, 192, 'AUTO', 6.5), U.text(622, 200, 'CUE', 6.5);
      U.text(598, 214, 'DECK QUANTIZE', 6.5), U.button(598, 229, 7, { col: 0x202228, icon: '●', fg: RED, h: 3 });
      U.text(703, 38, '— SEARCH', 7), U.text(896, 38, '— UTILITY', 7);
      [['BROWSE', 703], ['TAG LIST', 768], ['INFO', 833], ['MENU', 896]].forEach(([s2, x]) => frameKey(U, x, 51, 46, 11, '#d6f23a', { col: 0x14161a, label: s2, fg: '#eef2d0' }));
      U.rect(654, 70, 948, 244, '#030406', 6);
      P.screen(U.x(661), U.y(79), U.l(280), U.l(154), { bezel: U.l(5), raise: 1.2, page: 'xdjxz', ppm: 4.5, frame: '#05060a' });
      U.text(985, 55, 'BACK', 6.5), U.text(1020, 55, 'TAG TRACK', 6.5);
      sq(U, 989, 84, 26, 24, { col: 0x23252b }), sq(U, 1018, 84, 26, 24, { col: 0x23252b });
      sq(U, 989, 172, 26, 24, { col: 0x23252b }), sq(U, 1018, 172, 26, 24, { col: 0x23252b });
      U.dot(1004, 127, 34, '#08090b');
      U.part('hoop', 1004, 127, { r: U.l(24), tube: 1 });
      U.part('dial', 1004, 127, { r: U.l(18), h: 15, top: 0x34373f });
      U.text(981, 190, 'TRACK FILTER', 5.8), U.text(1022, 190, 'SHORT CUT', 5.8), U.text(1003, 204, 'LOAD', 7);
      [982, 1024].forEach((x, i) => frameKey(U, x, 220, 22, 12, '#cfd2d8', { col: 0x17181c, label: String(i + 1) }));
    }, lod);
  });

  /* ----------------------------------------------------------- XDJ-RX3 */

  unit('xdj-rx3', 728.1, 469.5, 118.4, (G, lod) => {
    const W = 728.1, D = 469.5, TOP = 70, s = 2.239;
    const X = (px) => (px - 80) / s - W / 2, Zp = (py) => (py - 130) / s - D / 2;
    feet(G, W, D, 20, 20, 94);
    rbox(G, W, TOP - 20, D - 93.8, 6, paint(0x121317, 0.45, 0.4), 0, 20 + (TOP - 20) / 2, 46.9);
    const deck = (left) => {
      const x0 = left ? 80 : 1142, x1 = left ? 650 : 1710, dx = left ? 0 : 1049;
      panel(G, left ? 'rxL' : 'rxR', (x1 - x0) / s - 2, X((x0 + x1) / 2), D / 2 - 1, TOP + 0.5, Zp(340) + 1, TOP + 0.5, (P) => {
        brushed(P, '#050608');
        const U = pen(P, frame(x0, 340, s, 1, 1));
        U.rect(x0 + 4, 344, x1 - 4, 486, '#040405', 4);
        U.line(x0 + 6, 490, x1 - 6, 490, '#2e3036', 3);
        if (left) {
          U.text(318, 354, '⏻ ┘', 9), U.line(163, 371, 330, 371), U.line(366, 371, 533, 371), U.text(348, 371, 'MIC', 9);
          U.text(175, 394, 'OFF', 6.5), U.text(198, 394, 'ON', 6.5), U.text(216, 388, 'TALK', 6.5), U.text(216, 396, 'OVER', 6.5), U.rect(227, 388, 230, 396, RED);
          slide(U, 172, 408, 224, 437, 0.5);
          U.line(281, 387, 325, 387), U.line(349, 387, 393, 387), U.text(337, 387, 'EQ', 8), U.text(471, 386, 'LEVEL', 8);
          [[303, 'LOW', '-12', '+12'], [371, 'HI', '-12', '+12'], [437, 'MIC 1', '-∞', '0'], [505, 'MIC 2', '-∞', '0']].forEach(([x, s2, a, b2]) => (U.text(x, 395, s2, 7), k(U, x, 421, 17), U.text(x - 17, 447, a, 7), U.text(x + 17, 447, b2, 7)));
        } else {
          U.text(1353, 443, 'MP3 / AAC / WAV / AIFF / FLAC', 6.2);
          [1466, 1563].forEach((x, i) => {
            U.text(x, 358, `⇠ USB ${i + 1}`, 8), U.text(x, 367, '5 V⎓1 A', 6);
            U.rect(x - 23, 374, x + 23, 417, '#08090a', 3), U.frame(x - 23, 374, x + 23, 417, '#5a5e66', 1.4, 3), U.rect(x - 16, 381, x + 16, 406, '#2e3036', 2);
            U.rect(x - 9, 424, x + 9, 427, RED), U.text(x, 440, '— USB STOP', 7), U.button(x, 460, 9, { col: 0x202228, h: 3 });
          });
          U.text(1648, 377, 'MASTER REC', 7), U.button(1648, 396, 10, { col: 0x202228, icon: '●', fg: RED, h: 3 });
          U.rect(1632, 409, 1664, 418, '#cfd2d8', 2), U.text(1648, 414, 'WAKE UP', 6, '#111');
          U.text(1648, 441, 'TRACK MARK', 7), U.button(1648, 460, 10, { col: 0x202228, h: 3 });
        }
        const t = (x, y, s2, size, col, align, weight) => U.text(x + dx, y, s2, size, col, align, weight);
        const b = (x, y, r, o) => U.button(x + dx, y, r, o);
        t(190, 502, '• IN / ━ 4BEAT', 7.5), t(247, 502, 'OUT', 8), t(315, 508, 'RELOOP/EXIT', 7), t(284, 524, 'LOOP', 7.5);
        b(189, 529, 19, { col: 0xf7a21c, glow: 0.55, h: 4 }), b(247, 529, 19, { col: 0xf7a21c, glow: 0.55, h: 4 }), b(315, 529, 13, { col: 0x17181b, icon: '●', fg: AMBER, h: 4 });
        [[189, 'IN ADJUST'], [247, 'OUT ADJUST']].forEach(([x, s2]) => (U.rect(x + dx - 24, 552, x + dx + 24, 563, '#cfd2d8', 3), t(x, 558, s2, 6, '#111', 'center', 700)));
        t(437, 508, 'CUE/LOOP', 7.5), t(437, 523, 'CALL', 7.5);
        b(413, 529, 11, { col: 0x202228, icon: 'back', fg: INK, h: 3 }), b(461, 529, 11, { col: 0x202228, icon: 'fwd', fg: INK, h: 3 });
        t(413, 546, '1/2X', 6.5), t(461, 546, '2X', 6.5), U.rect(424 + dx, 540, 450 + dx, 551, '#cfd2d8', 3), t(437, 546, 'LOOP', 6.2, '#111');
        t(513, 508, 'DELETE', 7.5), b(513, 529, 16, { col: 0x202228, h: 4.5 }), t(558, 508, 'MEMORY', 7.5), b(558, 529, 11, { col: 0x202228, h: 3 });
        t(143, 580, 'SLIP', 7.5), t(202, 580, 'QUANTIZE', 7.5);
        b(143, 601, 14, { col: 0x202228, icon: '●', fg: RED, h: 4 }), b(202, 601, 14, { col: 0x202228, icon: '●', fg: RED, h: 4 });
        t(143, 637, 'DIRECTION', 7.5), frameKey(U, 143 + dx, 661, 40, 26, '#3a3d44', { col: 0xc8141c, glow: 0.45, label: 'REV', fg: '#fff' });
        [[714, 740, 'TRACK SEARCH', 'prev', 'next'], [781, 808, 'SEARCH', 'rew', 'ff']].forEach(([ty, by, s2, a, c2]) => {
          t(143, ty, s2, 7.5);
          U.rect(106 + dx, by - 20, 181 + dx, by + 20, '#0d0e11', 20);
          b(123, by, 17, { col: 0x202228, icon: a, fg: INK, h: 4 }), b(163, by, 17, { col: 0x202228, icon: c2, fg: INK, h: 4 });
        });
        sq(U, 143 + dx, 891, 40, 24, { col: 0x1d1f24, label: 'SHIFT' });
        b(157, 1003, 39, { col: 0x2a2c31, lit: 0xff8c00, band: 0.13, metal: 'dark', icon: 'CUE', fg: '#eef0f4', h: 5 });
        t(157, 1060, 'PLAY / PAUSE', 7.5);
        b(157, 1105, 39, { col: 0x2a2c31, lit: 0x12c83f, band: 0.13, metal: 'dark', icon: 'play', fg: '#eef0f4', h: 5 });
        U.part('jog', 372 + dx, 773, { r: U.l(177), style: 'rx' });
        t(517, 572, 'JOG ADJUST', 7), k(U, 517 + dx, 601, 16), t(499, 626, 'LIGHT', 6), t(535, 626, 'HEAVY', 6);
        t(600, 571, 'VINYL SPEED ADJ.', 7), t(600, 582, 'ON / OFF', 7), b(600, 601, 14, { col: 0x202228, icon: '●', fg: RED, h: 4 });
        t(600, 637, 'JOG MODE', 7.5), frameKey(U, 600 + dx, 661, 36, 24, '#3a3d44', { col: 0x0c1330, glow: 0.3, label: 'VINYL', fg: '#4db8ff' });
        t(601, 698, 'BEAT SYNC', 7.5), U.frame(567 + dx, 705, 635 + dx, 740, '#43464e', 1, 4);
        sq(U, 582 + dx, 722, 24, 24, { col: 0xd9dce2, label: 'SYNC', fg: '#111' }), sq(U, 618 + dx, 722, 24, 24, { col: 0x3a2400, glow: 0.4, label: 'MASTER', fg: AMBER });
        t(610, 747, '— INST.DOUBLES', 6);
        t(600, 766, 'TEMPO', 7.5), t(600, 775, '±6/±10/±16/WIDE', 6), b(600, 791, 9, { col: 0x202228, h: 3 });
        t(600, 816, 'MASTER', 7), t(600, 825, 'TEMPO', 7), b(600, 842, 9, { col: 0x202228, icon: '●', fg: RED, h: 3 });
        tempo(U, 600 + dx, 870, 1152);
        t(600, 1139, 'TEMPO', 7.5), t(567, 898, '–', 10), t(567, 1122, '+', 10), t(567, 1011, '0', 8);
        t(230, 928, '–  REV', 7.5), t(513, 928, '+  FWD', 7.5);
        t(370, 975, 'PAD MODE', 8), U.line(234 + dx, 975, 322 + dx, 975), U.line(418 + dx, 975, 509 + dx, 975);
        t(260, 984, '— CALL', 6.5);
        modes(U, 998, [271, 337, 405, 472].map((x) => x + dx), ['GATE CUE', 'BEAT LOOP 2', 'RELEASE FX', 'BEAT JUMP 2']);
        pads(U, [270, 337, 404, 472].map((x) => x + dx), [1058, 1124], 53);
        U.line(234 + dx, 1165, 340 + dx, 1165), U.line(410 + dx, 1165, 509 + dx, 1165), t(360, 1165, 'HOT CUE', 7);
        U.rect(374 + dx, 1160, 404 + dx, 1170, '#cfd2d8', 3), t(389, 1165.5, 'DELETE', 6, '#111');
      }, lod);
    };
    deck(true);
    deck(false);
    panel(G, 'rxM', (1142 - 650) / s - 1, X(896), D / 2 - 1, TOP + 0.7, Zp(530), TOP + 0.7, (P) => {
      brushed(P, '#040506');
      const U = pen(P, frame(650, 530, s, 0.5, 0));
      U.line(652, 533, 652, 1178, '#2e3036', 2.5), U.line(1141, 533, 1141, 1178, '#2e3036', 2.5);
      [771, 1020].forEach((x) => U.line(x, 540, x, 1150, '#c9ced6', 1.4));
      U.line(665, 591, 765, 591), U.line(665, 783, 765, 783), U.line(665, 934, 765, 934), U.line(1025, 591, 1127, 591), U.line(1025, 660, 1127, 660);
      U.rect(856, 533, 936, 830, '#16171b', 3);
      U.text(716, 557, 'DECK1 LINE PHONO', 6.5), slide(U, 700, 567, 736, 583);
      U.text(1074, 557, 'DECK2 LINE PHONO', 6.5), slide(U, 1056, 567, 1092, 583);
      U.text(716, 598, 'AUX', 8), U.text(716, 609, 'LINE', 6), U.text(716, 617, 'OFF | PORTABLE', 6), slide(U, 700, 627, 736, 643, 0.5);
      U.rect(666, 673, 678, 677, '#b8e035'), U.text(689, 675, 'SIGNAL', 5.5), U.text(718, 668, 'TRIM', 7), k(U, 716, 697, 17), U.text(700, 722, '-∞', 7), U.text(732, 722, '+9', 7);
      [['SPACE', 679, 808], ['DUB\nECHO', 716, 808], ['SWEEP', 754, 808], ['NOISE', 679, 853], ['CRUSH', 716, 853], ['FILTER', 754, 853]].forEach(([s2, x, y]) => frameKey(U, x, y, 24, 16, '#c2c6cc', { col: 0x17181c, label: s2 }));
      U.text(716, 831, 'SOUND COLOR FX', 7.5, '#fff'), U.text(716, 877, 'PARAMETER', 7), k(U, 716, 906, 19, { top: '#3a3d44' });
      U.text(697, 928, 'MIN', 6), U.text(735, 928, 'MAX', 6);
      U.text(716, 943, 'HEADPHONES', 8), frameKey(U, 678, 964, 20, 14, '#d99021', { col: 0x17181c, label: 'CUE', fg: '#ffb02e' }), U.text(678, 980, 'LINK', 6);
      U.text(716, 972, 'MIXING', 7), k(U, 716, 999, 17), U.text(697, 1024, 'CUE', 6), U.text(737, 1024, 'MASTER', 6);
      U.text(716, 1037, 'LEVEL', 7), k(U, 716, 1064, 17), U.text(699, 1090, '-∞', 7), U.text(732, 1090, '0', 7);
      const inks = [RED, RED, AMBER, AMBER, AMBER, AMBER, '#57e07a', '#57e07a', '#57e07a', '#57e07a', '#57e07a'];
      U.text(895, 538, 'MASTER', 7), U.text(895, 546, 'LEVEL', 7), k(U, 895, 574, 20), U.text(877, 599, '-∞', 7), U.text(915, 599, '+5dB', 6);
      U.text(866, 621, 'CH 1', 6), U.text(895, 621, 'MASTER', 6), U.text(924, 621, 'CH 2', 6), U.text(895, 633, 'CLIP', 6.5, RED);
      [866, 890, 900, 924].forEach((x) => (U.rect(x - 4, 641, x + 4, 806, '#050506', 3), inks.forEach((col, j) => U.rect(x - 2.4, 646 + j * 15, x + 2.4, 655 + j * 15, j > 1 ? col : 'rgba(255,255,255,0.1)', 1.5))));
      ['15', '12', '9', '6', '3', '0', '-3', '-6', '-9', '-15', '-24'].forEach((s2, j) => [879, 912].forEach((x) => U.text(x, 650 + j * 15, s2, 5.6)));
      [817, 973].forEach((cx, i) => {
        U.text(cx, 546, 'TRIM', 8), k(U, cx, 575, 18, grey), U.text(cx - 16, 599, '-∞', 7), U.text(cx + 16, 599, '+9', 7);
        [['HI', 607, 636], ['MID', 669, 697], ['LOW', 731, 760]].forEach(([s2, ty, y]) => (U.text(cx, ty, s2, 7.5), k(U, cx, y, 18), U.text(cx - 17, y + 23, '-26', 6.5), U.text(cx + 17, y + 23, '+6', 7)));
        const side = i ? 1 : -1;
        U.line(cx + side * 26, 636, cx + side * 36, 636), U.line(cx + side * 36, 636, cx + side * 36, 683), U.line(cx + side * 36, 712, cx + side * 36, 760), U.line(cx + side * 26, 760, cx + side * 36, 760);
        U.text(cx + side * 35, 692, 'EQ/', 6.5), U.text(cx + side * 35, 701, 'ISO', 6.5);
        U.text(cx, 798, 'COLOR', 7.5), U.dot(cx, 829, 28, '#0b0c0e'), U.arc(cx, 829, 26, PI * 0.75, PI * 2.25, INK, 1.8);
        k(U, cx, 829, 21, { ...silver, dots: false });
        U.text(cx - 24, 857, 'LOW', 6.5), U.text(cx + 24, 857, 'HI', 6.5);
        sq(U, cx, 883, 43, 19, { col: 0xf26b00, glow: 0.7, label: 'CUE', fg: '#111' });
        U.text(cx, 914, String(i + 1), 20, '#fff', 'center', 700);
        fader(U, cx, 944, 1043, { half: 32, cl: 16, cw: 44 });
      });
      [780, 1010].forEach((x) => ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0'].forEach((s2, i) => U.text(x, 944 + i * 9.9, s2, 6)));
      sq(U, 895, 883, 43, 19, { col: 0xf26b00, glow: 0.7, label: 'CUE', fg: '#111' });
      U.text(895, 914, 'MASTER', 7), U.text(895, 969, 'CROSSFADER CURVE', 6.5), slide(U, 872, 981, 920, 1004, 0.2), U.text(895, 1019, 'THRU ⌒ ⊓', 6);
      crossfader(U, 895, 1133, 54, { tall: 26, w: 45, l: 20 });
      U.text(805, 1133, '‹A', 10), U.text(985, 1133, 'B›', 10);
      // booth and effects
      U.text(1075, 598, 'BOOTH MONITOR', 7), k(U, 1075, 627, 19), U.text(1057, 652, '-∞', 7), U.text(1093, 652, '0', 7);
      U.text(1075, 667, 'BEAT FX', 8), U.text(1075, 678, 'BEAT', 7), sq(U, 1055, 693, 24, 14, { label: '◀' }), sq(U, 1095, 693, 24, 14, { label: '▶' });
      U.button(1075, 736, 17, { col: 0x0e0f12, lit: 0x2fe25a, icon: 'TAP', fg: '#4cf06e', h: 3.5 });
      U.frame(1063, 757, 1087, 769, INK, 0.8, 2), U.text(1075, 763, 'AUTO', 6);
      [['FILTER', 1062, 776], ['FLANGER', 1093, 776], ['TRANS', 1053, 784], ['PHASER', 1100, 784], ['REVERB', 1044, 792], ['PITCH', 1102, 792], ['SPIRAL', 1042, 800], ['SLIP ROLL', 1110, 800], ['PING PONG', 1042, 807], ['ROLL', 1103, 807], ['ECHO', 1049, 815], ['VINYL BRAKE', 1108, 815], ['DELAY', 1053, 822], ['HELIX', 1097, 822]].forEach(([s2, x, y]) => U.text(x, y, s2, 5.5));
      k(U, 1075, 801, 18, { dots: false, ang: -0.3 });
      [['AUX', 1063, 840], ['1', 1082, 838], ['MIC', 1051, 848], ['2', 1095, 847], ['CROSS B', 1038, 860], ['FADER A', 1038, 866], ['MASTER', 1111, 860]].forEach(([s2, x, y]) => U.text(x, y, s2, 5.5));
      k(U, 1075, 864, 18, { dots: false, ang: -0.3 });
      U.text(1075, 910, 'TIME', 7), U.part('dial', 1075, 933, { r: U.l(17), h: 13, top: 0x24262c });
      U.text(1075, 980, 'LEVEL / DEPTH', 7), k(U, 1075, 1009, 19), U.text(1057, 1034, 'MIN', 6), U.text(1093, 1034, 'MAX', 6);
      U.text(1075, 1049, 'ON/OFF', 7);
      U.part('button', 1075, 1080, { r: U.l(22), col: 0x1a5fd8, glow: 0.5, h: 4 });
      U.part('hoop', 1075, 1080, { r: U.l(24), tube: 0.9, z: 2.4 });
      U.text(1075, 1141, 'ALL-IN-ONE DJ SYSTEM', 5.5, DIM), U.text(1075, 1155, 'XDJ-RX3', 11, '#fff', 'center', 700);
    }, lod);
    pod(G, D, X(617), X(1175), 0, (530 - 130) / s, TOP + 8, 116, TOP - 6, 'rxH', (P) => {
      P.surface('#0d0e12');
      const U = pen(P, frame(617, 130, s));
      U.rect(619, 133, 1173, 149, '#060709', 3);
      [['SOURCE', 693, INK], ['BROWSE', 773, BLUE], ['TAG LIST', 855, BLUE], ['PLAYLIST', 936, BLUE], ['SEARCH', 1017, BLUE], ['MENU', 1098, INK]].forEach(([s2, x, col]) => sq(U, x, 183, 62, 15, { col: 0x1a1c22, label: s2, fg: col }));
      U.rect(624, 204, 1170, 524, '#030406', 9);
      P.screen(U.x(656), U.y(214), U.l(478), U.l(287), { bezel: U.l(9), raise: 1.4, page: 'xdjrx3', ppm: 4.5, frame: '#05060a' });
    }, lod);
    // the browse column beside the screen
    pod(G, D, X(1175), X(1262), (211 - 130) / s, (480 - 130) / s, TOP + 8, 104, TOP - 6, 'rxS', (P) => {
      P.surface('#0d0e12');
      const U = pen(P, frame(1175, 211, s));
      sq(U, 1189, 264, 30, 32, { col: 0x23252b, label: 'BACK' }), sq(U, 1227, 264, 30, 32, { col: 0x23252b, label: 'TAG\nTRACK' });
      U.dot(1209, 335, 46, '#08090b');
      U.part('hoop', 1209, 335, { r: U.l(27), tube: 1.1 });
      U.part('dial', 1209, 335, { r: U.l(20), h: 15, top: 0x34373f });
      sq(U, 1189, 402, 30, 32, { col: 0x23252b, label: 'TRACK\nFILTER' }), sq(U, 1227, 402, 30, 32, { col: 0x23252b, label: 'SHORT\nCUT' });
      U.text(1209, 432, 'LOAD', 7.5);
      [1192, 1226].forEach((x, i) => frameKey(U, x, 450, 24, 17, '#cfd2d8', { col: 0x17181c, label: String(i + 1) }));
      U.text(1209, 470, 'INST.DOUBLES', 5.5);
    }, lod);
  });

  /* --------------------------------------------------------- OPUS-QUAD */

  unit('opus-quad', 925.7, 499.7, 142, (G, lod) => {
    const W = 925.7, D = 499.7, TOP = 78, s = 1.96;
    const X = (px) => (px - 92) / s - W / 2, Zp = (py) => (py - 90) / s - D / 2;
    // the body widens toward the DJ
    const shape = new T.Shape([[150, 240], [1850, 240], [1907, 1030], [1880, 1062], [119, 1062], [92, 1030]].map(([px, py]) => new T.Vector2(X(px), -Zp(py))));
    const solid = (depth, y, mat, bevel) => {
      const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }).rotateX(-PI / 2);
      add(G, geo, mat, 0, y, 0);
    };
    solid(TOP - 30, 24, paint(0x17181b, 0.6, 0.35), 3);
    [[190, 290], [1810, 290], [150, 990], [1850, 990]].forEach(([px, py]) => cyl(G, 26, 28, 24, paint(0x0c0c0e, 0.8, 0.3), X(px), 0, Zp(py), 32));
    const deck = (left) => {
      const dx = left ? 0 : 1090, x0 = left ? 100 : 1242, x1 = left ? 758 : 1900;
      panel(G, left ? 'opL' : 'opR', (x1 - x0) / s - 2, X((x0 + x1) / 2), Zp(1025), TOP + 0.5, Zp(428), TOP + 0.5, (P) => {
        brushed(P, '#1a1b1e');
        const U = pen(P, frame(x0, 428, s, 1, 0));
        // the panel is square; paint what overhangs the sloping side dark
        const t = (x, y, s2, size, col, align, weight) => U.text(x + dx, y, s2, size, col, align, weight);
        const b = (x, y, r, o) => U.button(x + dx, y, r, o);
        const white = '#e9ecf2';
        t(201, 446, 'QUANTIZE', 8), U.rect(183 + dx, 451, 219 + dx, 460, '#cfd2d8', 2), t(201, 455.5, 'WAKE UP', 6, '#111');
        b(201, 472, 10, { col: 0x202228, icon: '●', fg: RED, h: 3 }), t(201, 489, 'CALL', 7);
        t(454, 446, 'HOT CUE', 8);
        'ABCDEFGH'.split('').forEach((n, i) => U.key(265 + i * 53.8 + dx, 471, 44, 30, { lit: 0xf4f6ff, th: 3.4, label: n, col: 0x1b1d21 }));
        t(715, 446, 'VINYL SPEED', 8), k(U, 715 + dx, 471, 14);
        t(201, 509, 'BEAT LOOP', 8), U.part('hoop', 201 + dx, 537, { r: U.l(19), col: 0xc9905a, tube: 1.6 }), U.part('dial', 201 + dx, 537, { r: U.l(13), h: 13, top: 0x2a2622 });
        t(201, 565, 'RELOOP', 7), sq(U, 268 + dx, 537, 36, 18, { col: 0x1d1f24, label: 'SHIFT' });
        [179, 223].forEach((x, i) => b(x, 592, 13, { col: 0x202228, lit: 0xf2a84e, icon: ['IN', 'OUT'][i], fg: '#f2a84e', h: 3 }));
        sq(U, 639 + dx, 537, 38, 18, { col: 0xdfe4f2, glow: 0.35, label: 'VINYL', fg: '#111' });
        sq(U, 697 + dx, 537, 29, 18, { col: 0xdfe4f2, glow: 0.3, label: 'BEAT\nSYNC', fg: '#111' });
        sq(U, 734 + dx, 537, 30, 18, { col: 0x6a3a08, glow: 0.45, label: 'MASTER', fg: '#ffc36a' });
        b(715, 592, 11, { col: 0xdfe4f2, icon: 'KEY', fg: '#111', h: 3 });
        t(660, 584, 'JOG FEEL', 7.5), k(U, 660 + dx, 608, 14), t(648, 632, 'LIGHT', 6), t(674, 632, 'HEAVY', 6);
        t(201, 649, 'BEAT JUMP', 8), sq(U, 182 + dx, 668, 28, 17, { label: '◀' }), sq(U, 220 + dx, 668, 28, 17, { label: '▶' }), t(201, 687, 'VALUE', 7);
        sq(U, 201 + dx, 743, 40, 20, { col: 0xdfe4f2, glow: 0.3, label: 'SLIP REV', fg: '#111' });
        t(715, 645, 'TEMPO', 8), b(715, 662, 9, { col: 0x202228, h: 3 });
        t(715, 695, 'MASTER', 7.5), t(715, 705, 'TEMPO', 7.5), b(715, 719, 9, { col: 0x202228, icon: '●', fg: AMBER, h: 3 });
        t(670, 848, 'RESET', 7.5), b(670, 869, 11, { col: 0x202228, icon: '●', fg: white, h: 4 }), t(687, 869, '0', 7);
        tempo(U, 715 + dx, 745, 995, { cw: 34, cl: 26 });
        t(688, 770, '–', 10), t(688, 968, '+', 10);
        [[866, 'CUE'], [955, 'play']].forEach(([y, icon]) => {
          b(201, y, 33, { col: 0x202228, lit: 0xf2f5ff, icon, fg: white, h: 4.5 });
        });
        U.part('jog', 455 + dx, 741, { r: U.l(209), style: 'opus' });
      }, lod);
    };
    deck(true);
    deck(false);
    // the raised back panels with their small displays
    [true, false].forEach((left) => {
      const x0 = left ? 150 : 1338, x1 = left ? 662 : 1850;
      pod(G, D, X(x0), X(x1), (240 - 90) / s, (428 - 90) / s, TOP + 4, TOP + 12, TOP - 8, left ? 'opTL' : 'opTR', (P) => {
        brushed(P, '#1d1e22');
        const U = pen(P, frame(x0, 240, s));
        if (left) {
          U.text(201, 284, 'ZONE', 8), k(U, 201, 310, 16, { ang: -1.1 }), U.text(183, 332, '-∞', 7), U.text(221, 332, '+5dB', 6.5);
          U.text(201, 353, 'BOOTH', 8), k(U, 201, 378, 16), U.text(183, 400, '-∞', 7), U.text(219, 400, '0', 7);
          U.rect(272, 297, 658, 425, '#0a0b0d', 3);
          U.text(311, 379, 'TRACK SEARCH', 7), sq(U, 291, 396, 29, 18, { label: '⏮' }), sq(U, 330, 396, 29, 18, { label: '⏭' });
          U.frame(283, 411, 339, 421, DIM, 0.8, 2), U.text(311, 416.5, 'CUE / LOOP CALL', 5.5);
          P.screen(U.x(360), U.y(307), U.l(188), U.l(106), { bezel: U.l(3), raise: 0.8, page: 'opusdeck1', ppm: 5, frame: '#050506' });
          U.text(590, 323, 'DECK', 7.5);
          frameKey(U, 590, 341, 24, 13, '#f2a84e', { col: 0x2a1c0a, label: '1', fg: '#ffc36a' }), frameKey(U, 590, 380, 24, 13, '#dfe4f2', { col: 0x17181c, label: '3' });
        } else {
          U.rect(1340, 297, 1728, 425, '#0a0b0d', 3);
          U.text(1401, 379, 'TRACK SEARCH', 7), sq(U, 1383, 396, 29, 18, { label: '⏮' }), sq(U, 1422, 396, 29, 18, { label: '⏭' });
          U.frame(1373, 411, 1429, 421, DIM, 0.8, 2), U.text(1401, 416.5, 'CUE / LOOP CALL', 5.5);
          P.screen(U.x(1452), U.y(307), U.l(188), U.l(106), { bezel: U.l(3), raise: 0.8, page: 'opusdeck2', ppm: 5, frame: '#050506' });
          U.text(1680, 323, 'DECK', 7.5);
          frameKey(U, 1680, 341, 24, 13, '#f2a84e', { col: 0x2a1c0a, label: '2', fg: '#ffc36a' }), frameKey(U, 1680, 380, 24, 13, '#dfe4f2', { col: 0x17181c, label: '4' });
          [1750, 1805].forEach((x, i) => (U.text(x, 259, `USB ${i + 1}`, 7), U.rect(x - 18, 270, x + 18, 303, '#060607', 3), U.rect(x - 12, 276, x + 12, 294, '#2e3036', 2), U.text(x, 312, '5 V⎓1 A', 6)));
        }
      }, lod);
    });
    // mixer
    panel(G, 'opM', (1242 - 758) / s - 1, X(1000), Zp(1045), TOP + 1, Zp(437), TOP + 1, (P) => {
      brushed(P, '#101113');
      const U = pen(P, frame(758, 437, s, 0.5, 0));
      U.line(760, 440, 760, 1040, '#3a3d44', 2), U.line(1240, 440, 1240, 1040, '#3a3d44', 2);
      U.text(803, 444, 'MIC 1', 7), U.text(803, 453, 'LEVEL', 7), k(U, 803, 470, 10), U.text(790, 488, '-∞', 6), U.text(817, 488, '0', 6);
      [['HI', 496, 515], ['MID', 535, 555], ['LOW', 574, 593]].forEach(([s2, ty, y]) => (U.text(803, ty, s2, 7), k(U, 803, y, 10), U.text(789, y + 14, '-12', 5.5), U.text(817, y + 14, '+12', 5.5)));
      U.text(810, 623, 'OFF  ON  TALKOVER', 6), slide(U, 790, 630, 817, 646, 0.4);
      const inks = [RED, '#eef2f6', '#eef2f6', '#eef2f6', AMBER, AMBER, AMBER, AMBER, AMBER, AMBER];
      [884, 960, 1037, 1113].forEach((cx, i) => {
        U.text(cx, 448, 'TRIM', 7.5), k(U, cx, 470, 12), U.text(cx - 14, 490, '-∞', 6), U.text(cx + 14, 490, '+9', 6);
        [['HI', 497, 521], ['MID', 552, 576], ['LOW', 607, 631]].forEach(([s2, ty, y]) => (U.text(cx, ty, s2, 7), k(U, cx, y, 13), U.text(cx - 14, y + 18, '-26', 5.5), U.text(cx + 14, y + 18, '+6', 5.5)));
        U.rect(cx - 36, 505, cx - 30, 652, '#050506', 2);
        inks.forEach((col, j) => U.rect(cx - 35, 509 + j * 14.2, cx - 31, 518 + j * 14.2, j > 0 ? col : 'rgba(255,255,255,0.1)', 1));
        U.dot(cx, 699, 23, '#0a0b0d'), U.arc(cx, 699, 22, PI * 0.75, PI * 2.25, INK, 1.2);
        k(U, cx, 699, 15, { top: '#2a2622', body: '#1a1b1f', dots: false }), U.part('hoop', cx, 699, { r: U.l(12), col: 0xc9905a, tube: 1.1, z: U.l(30) });
        U.text(cx - 20, 723, 'LOW', 6), U.text(cx + 20, 723, 'HI', 6);
        sq(U, cx, 754, 44, 15, { col: 0xeef1ff, glow: 0.55, th: 3 });
        U.text(cx, 778, ['3', '1', '2', '4'][i], 11, '#fff');
        fader(U, cx, 806, 900, { half: 14, cl: 15, cw: 38 });
      });
      [922, 999, 1075].forEach((x) => { for (let y = 808; y <= 898; y += 9) U.dot(x, y, 1.4, '#aab0b9'); });
      U.text(999, 669, 'SOUND COLOR FX', 8, '#fff');
      [['SPACE', 785, 684], ['DUB\nECHO', 823, 684], ['CRUSH', 785, 720], ['SWEEP', 823, 720], ['NOISE', 785, 757], ['FILTER', 823, 757]].forEach(([s2, x, y]) => frameKey(U, x, y, 24, 12, '#c2c6cc', { col: 0x17181c, label: s2 }));
      U.text(803, 778, 'PARAMETER', 7), k(U, 803, 803, 14), U.text(789, 824, 'MIN', 5.5), U.text(818, 824, 'MAX', 5.5);
      U.text(803, 846, '🎧 MIX', 7), k(U, 803, 871, 14), U.text(789, 894, 'CUE', 5.5), U.text(818, 894, 'MASTER', 5.5);
      U.text(803, 905, '🎧 LEVEL', 7), k(U, 803, 928, 14), U.text(789, 951, '-∞', 6), U.text(817, 951, '0', 6);
      U.text(1194, 446, 'MASTER', 8), k(U, 1194, 469, 16, { ang: -1.1 }), U.text(1176, 491, '-∞', 6), U.text(1213, 491, '+5dB', 5.5);
      U.text(1194, 503, 'CLIP', 6.5, RED);
      const mm = [RED, RED, RED, '#eef2f6', '#eef2f6', '#eef2f6', '#eef2f6', AMBER, AMBER, AMBER, AMBER];
      [1179, 1210].forEach((x) => (U.rect(x - 4, 508, x + 4, 652, '#050506', 2), mm.forEach((col, j) => U.rect(x - 2, 511 + j * 12.8, x + 2, 520 + j * 12.8, j > 1 ? col : 'rgba(255,255,255,0.1)', 1))));
      ['9', '6', '3', '0', '-3', '-6', '-9', '-12', '-15', '-18', '-24'].forEach((s2, j) => U.text(1194, 515 + j * 12.8, s2, 5.6));
      U.text(1194, 669, 'BEAT FX', 7.5), U.text(1194, 681, 'FX SELECT', 7), U.part('dial', 1194, 703, { r: U.l(16), h: 13, top: 0x24262c });
      U.button(1194, 750, 13, { col: 0x202228, icon: 'TAP', fg: '#e8eaf0', h: 3 }), U.text(1194, 771, 'AUTO', 6);
      sq(U, 1172, 791, 28, 15, { label: '◀' }), sq(U, 1216, 791, 28, 15, { label: '▶' });
      U.text(1194, 818, 'TIME', 7), U.part('dial', 1194, 842, { r: U.l(15), h: 13, top: 0x24262c });
      U.text(1194, 883, 'LEVEL / DEPTH', 7), k(U, 1194, 909, 17), U.text(1178, 930, 'MIN', 5.5), U.text(1211, 930, 'MAX', 5.5);
      U.text(1194, 944, 'ON/OFF', 7);
      U.button(1194, 972, 18, { col: 0x202228, lit: 0xf2a84e, h: 4 });
      crossfader(U, 999, 975, 50, { tall: 24, w: 46, l: 20 });
      U.text(922, 975, 'A', 9), U.text(1076, 975, 'B', 9);
      U.text(999, 1022, 'OPUS·QUAD', 9, '#e6d9c4');
    }, lod);
    // screen section, standing proud at the back
    pod(G, D, X(662), X(1337), 0, (437 - 90) / s, TOP + 14, 140, TOP - 6, 'opH', (P) => {
      P.surface('#111216');
      const U = pen(P, frame(662, 90, s));
      [['WAVEFORM', 135], ['BEAT FX', 184], ['SHORTCUT', 234]].forEach(([s2, y]) => sq(U, 716, y, 43, 15, { col: 0x1d1f25, label: s2 }));
      U.text(716, 250, '-UTILITY', 6, DIM), U.text(716, 303, 'SMOOTH ECHO', 7), k(U, 716, 328, 18), U.text(699, 350, '-∞', 7), U.text(733, 350, '0', 7);
      frameKey(U, 716, 380, 28, 15, '#dfe4f2', { col: 0x17181c, label: 'ON' }), U.text(716, 399, '-SETTING', 6, DIM);
      U.rect(759, 108, 1240, 428, '#050608', 6);
      U.text(999, 122, 'DJ SYSTEM', 8, '#d7cdbd');
      P.screen(U.x(787), U.y(140), U.l(426), U.l(262), { bezel: U.l(10), raise: 1.2, page: 'opus', ppm: 4.5, frame: '#07080a' });
      [['SOURCE', 1268, 137], ['BROWSE', 1312, 137], ['PLAYLIST', 1268, 183], ['TAG LIST', 1312, 183]].forEach(([s2, x, y]) => sq(U, x, y, 35, 16, { col: 0x1d1f25, label: s2 }));
      U.text(1268, 211, 'BACK', 6.5), U.text(1312, 211, 'TAG TRACK', 6.5);
      U.dot(1290, 283, 46, '#08090b');
      U.part('hoop', 1290, 283, { r: U.l(27), col: 0xc9905a, tube: 2 });
      U.part('dial', 1290, 283, { r: U.l(20), h: 15, top: 0x2a2622 });
      U.text(1290, 241, '▲', 6), U.text(1290, 325, '▼', 6), U.text(1248, 283, '◀', 6), U.text(1332, 283, '▶', 6);
      U.text(1290, 362, 'LOAD', 7.5);
      [['1 / 3', 1268], ['2 / 4', 1312]].forEach(([s2, x]) => frameKey(U, x, 381, 31, 14, '#f2a84e', { col: 0x2a1c0a, label: s2, fg: '#ffc36a' }));
      U.text(1290, 399, '•• INST.DOUBLES', 5.5);
    }, lod);
  });
})();
