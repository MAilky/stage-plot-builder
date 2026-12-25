/*
 * Pioneer DJ controllers, drawn from the maker's top views (published
 * W x D x H): DDJ-FLX10 716 x 400.3 x 73.4, DDJ-FLX4 482 x 272.8 x 59.2.
 * Positions are pixels of the view each was traced from (frame() in dj.js).
 * Original artwork only: no logos or maker pictures.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.djKit) return;
  const { rbox, cyl } = S.util;
  const { unit, panel, paint, frame, pen, brushed, gfx, jog } = S.djKit;
  const { txt, box, wave } = gfx;
  const { JOGS, circ, hoop, grooves, gloss, dimples, words } = jog;
  const PI = Math.PI;

  const INK = '#e4e7ec', DIM = '#a5abb6', AMBER = '#ff9a1f', RED = '#ff453a', GREEN = '#43e06a';

  /* ---------------------------------------------------------- jog wheels */

  // the FLX10 wheel: a gripped rim round a polished platter
  const flx10Face = (ring) => (c, R) => {
    circ(c, R, 1, '#121316');
    dimples(c, R, 22, 0.885, 0.1, 0.07);
    circ(c, R, 0.8, '#0a0b0d');
    hoop(c, R, 0.785, ring, 0.022);
    circ(c, R, 0.77, '#0d0e11');
    grooves(c, R, 0.34, 0.75, 5);
    gloss(c, R, 0.76, 0.17);
    words(c, R, [['DECK', -90, DIM], ['BEAT SYNC', 90, DIM]], 0.36, 0.045);
  };
  const flx10Screen = (n, sec) => (c, R) => {
    circ(c, R, 1, '#06070b');
    txt(c, R, R * 0.3, `DECK  ${n}`, R * 0.11, '#cfd3dc');
    txt(c, R * 0.55, R * 0.62, 'MT', R * 0.11, '#ff8a3a');
    txt(c, R, R * 0.68, '128.32', R * 0.25, '#fff', 'center', 700);
    txt(c, R * 1.55, R * 0.62, '0.0%', R * 0.12, '#fff');
    wave(c, R * 0.18, R * 0.98, R * 1.64, R * 0.13, (u) => (u < 0.45 ? ['#ff8a1c', '#ffe08a'] : ['#2f7bff', '#e8eefc']), 19 + n, 2.6);
    box(c, R * 0.99, R * 0.82, R * 0.02, R * 0.32, '#fff');
    wave(c, R * 0.18, R * 1.27, R * 1.64, R * 0.1, () => ['#ff8a1c', '#ffd23a'], 47 + n, 2.6);
    txt(c, R, R * 1.58, sec, R * 0.2, '#fff', 'center', 600);
    words(c, R, [['SYNC', 140, '#cfd3dc'], ['MASTER', 40, '#ffa21f']], 0.82, 0.08);
  };
  JOGS.flx10a = { disp: 0.315, h: 12, side: 0x1b1c20, rim: [], face: flx10Face('#eef0ff'), screen: flx10Screen(1, '-04:31') };
  JOGS.flx10b = { disp: 0.315, h: 12, side: 0x1b1c20, rim: [], face: flx10Face('#2fe8c4'), screen: flx10Screen(2, '-02:16') };
  // the FLX4 wheel: a deep rim with round grips and a plain ringed centre
  JOGS.flx4 = {
    disp: 0.36, h: 11, side: 0x202125, rim: [],
    face: (c, R) => {
      circ(c, R, 1, '#1c1d21');
      dimples(c, R, 24, 0.885, 0.072, 0.072);
      circ(c, R, 0.79, '#141518');
      hoop(c, R, 0.785, '#3a3c42', 0.012);
      gloss(c, R, 0.77, 0.07);
    },
    screen: (c, R) => {
      circ(c, R, 1, '#151619');
      hoop(c, R, 0.86, '#c9ccd2', 0.09);
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * 2 * PI;
        c.strokeStyle = '#9aa0a8';
        c.lineWidth = R * 0.016;
        c.beginPath();
        c.moveTo(R + Math.cos(a) * R * 0.64, R + Math.sin(a) * R * 0.64);
        c.lineTo(R + Math.cos(a) * R * 0.74, R + Math.sin(a) * R * 0.74);
        c.stroke();
      }
      circ(c, R, 0.46, '#101114');
      hoop(c, R, 0.24, '#8d929b', 0.07);
      circ(c, R, 0.09, '#8d929b');
    },
  };

  /* ------------------------------------------------------------ helpers */

  const k = (U, px, py, r, o = {}) => U.knob(px, py, r, { h: U.l(r) * 1.75, body: '#0b0c0e', top: '#1b1c20', ang: o.ang || 0, ptr: '#f5f6f8' }, o.scale !== false);
  // a square lit key: its legend is on the key itself
  const key = (U, px, py, w, h, col, label, o = {}) => U.part('lit', px, py, { w: U.l(w), h: U.l(h), col, glow: o.glow != null ? o.glow : 0.6, label, fg: o.fg || '#101114', th: o.th || 2.4 });
  // a dark key with a lit outline printed round it
  const outlined = (U, px, py, w, h, col, label, ink) => {
    U.frame(px - w / 2 - 3, py - h / 2 - 3, px + w / 2 + 3, py + h / 2 + 3, col, 2.6, 3);
    U.part('lit', px, py, { w: U.l(w), h: U.l(h), col: 0x2a2b30, glow: 0.02, label, fg: ink || col, th: 2.2 });
  };
  const fader = (U, x, y0, y1, pos, cw, cl) => {
    U.rect(x - 4, y0, x + 4, y1, '#050506', 4);
    U.frame(x - 5, y0 - 1, x + 5, y1 + 1, 'rgba(255,255,255,0.14)', 1.2, 5);
    U.fader(x, y0 + 4, y1 - y0 - 8, { cl: U.l(cl), cw: U.l(cw), ch: 12, cap: '#1b1c20', line: '#eef0f3', pos, tick: 'rgba(0,0,0,0)' });
  };
  const ticks = (U, x, y0, y1, n, half) => {
    for (let i = 0; i < n; i++) {
      const y = y0 + ((y1 - y0) * i) / (n - 1);
      U.line(x - half, y, x - 8, y, DIM, 1.2), U.line(x + 8, y, x + half, y, DIM, 1.2);
    }
  };
  const xfader = (U, x0, x1, y, cx, w, l) => {
    U.rect(x0, y - 4, x1, y + 4, '#050506', 4);
    U.frame(x0 - 1, y - 5, x1 + 1, y + 5, 'rgba(255,255,255,0.14)', 1.2, 5);
    U.P.caps.push({ x: U.x(cx), y: U.y(y), w: U.l(w), l: U.l(l), h: 14, col: '#1f2024', line: '#eef0f3', rot: true });
  };
  const box3d = (G, W, D, H, TOP, rear) => {
    [[24, 20], [W - 24, 20], [24, D - rear - 20], [W - 24, D - rear - 20]].forEach(([x, y]) => cyl(G, 9, 10, 5, paint(0x08080a, 0.95), x - W / 2, 0, y - D / 2 + rear, 20));
    rbox(G, W, TOP - 5, D - rear, 5, paint(0x131417, 0.55, 0.25), 0, 5 + (TOP - 5) / 2, rear / 2);
  };
  // sockets on the back edge
  const back = (G, W, D, TOP, rear, list) => {
    const z = -D / 2 + rear;
    list.forEach(([kind, x]) => {
      const c = kind === 'gold' ? paint(0xd8aa45, 0.28, 0.9) : kind === 'dark' ? paint(0x2a2c31, 0.4, 0.5) : paint(0xc6cad1, 0.25, 0.9);
      const r = kind === 'dark' ? 6 : 4.8;
      cyl(G, r, r, rear, c, x - W / 2, TOP * 0.62 - rear / 2, z - rear / 2 + 0.6, 18).rotation.x = PI / 2;
    });
  };
  // the headphone sockets on the front edge
  const front = (G, W, D, TOP, x) => {
    cyl(G, 6, 6, 2, paint(0xd8aa45, 0.28, 0.9), x - W / 2, TOP * 0.45 - 1, D / 2, 20).rotation.x = PI / 2;
    cyl(G, 3.4, 3.4, 2.4, paint(0x050506, 0.9), x - W / 2, TOP * 0.45 - 1.2, D / 2 + 0.1, 20).rotation.x = PI / 2;
    cyl(G, 3.6, 3.6, 2, paint(0x2a2c31, 0.4, 0.5), x + 22 - W / 2, TOP * 0.45 - 1, D / 2, 20).rotation.x = PI / 2;
  };

  /* ----------------------------------------------------------- DDJ-FLX10 */

  function flx10Deck(U, right) {
    const dx = right ? 1045.5 : 0;
    const t = (x, y, s, size = 9, col = INK, align = 'center') => U.text(x + dx, y, s, size, col, align, 600);
    const line = (x0, y0, x1, y1) => U.line(x0 + dx, y0, x1 + dx, y1, DIM, 1.2);
    // stems, loops and reverse
    [[43, 'DRUMS', 0x1f6bff], [99, 'VOCAL', 0x1fbf98], [156, 'INST', 0xe2382f]].forEach(([x, s, col]) => key(U, x + dx, 72, 43, 16, col, s, { fg: '#fff' }));
    line(65, 72, 77, 72), line(121, 72, 134, 72), line(178, 72, 198, 72), t(229, 72, 'ACTIVE PART', 8.5);
    line(22, 86, 56, 86), line(140, 86, 176, 86), t(98, 87, '··PART INSTANT DOUBLES', 6.6, DIM);
    t(42, 106, 'IN · 1/2X', 8), t(99, 106, 'OUT · 2X', 8), t(155, 106, '4 BEAT / EXIT', 8), t(213, 132, 'LOOP', 9);
    line(64, 132, 78, 132), line(120, 132, 136, 132), line(175, 132, 196, 132);
    [42, 99].forEach((x) => U.button(x + dx, 132, 20, { col: 0xf2a020, glow: 0.75, h: 3.4 }));
    U.button(155 + dx, 132, 17, { col: 0x141518, lit: 0xf2a020, band: 0.14, h: 3.4, icon: '4', fg: '#ffa21f' });
    t(40, 159, 'IN ADJUST', 6.6, DIM), t(99, 159, 'OUT ADJUST / RELOOP', 5.6, DIM), t(156, 159, 'ACTIVE', 6.6, DIM);
    outlined(U, 48 + dx, 192, 50, 13, RED, 'SLIP REVERSE', '#ff6a60'), t(48, 208, 'REVERSE', 6.6, DIM);
    t(41, 228, 'DECK', 8.5), t(41, 238, 'SELECT', 8.5), U.button(41 + dx, 262, 16, { col: 0x141518, h: 3, icon: right ? '2/4' : '3/1' }), t(41, 286, 'DUAL', 6.6, DIM);
    // memory, mix point and browse
    U.button(330 + dx, 71, 10, { col: 0x141518, icon: 'prev', h: 3 }), U.button(377 + dx, 71, 10, { col: 0x141518, icon: 'play', h: 3 });
    line(342, 71, 366, 71), line(389, 71, 399, 71), t(354, 61, 'CALL', 8), t(425, 72, 'CUE/LOOP', 8.5), t(330, 89, 'MEMORY', 6.4, DIM), t(377, 89, 'DELETE', 6.4, DIM);
    t(354, 112, 'MIX POINT', 8), t(354, 122, 'SELECT', 8);
    U.button(330 + dx, 132, 10, { col: 0x141518, icon: 'prev', h: 3 }), U.button(377 + dx, 132, 10, { col: 0x141518, icon: 'play', h: 3 });
    U.button(425 + dx, 132, 13, { col: 0x141518, lit: 0xa6e12f, band: 0.16, h: 3, icon: 'LINK', fg: '#c8f55a' });
    t(330, 149, 'EXIT', 6.4, DIM), t(377, 149, 'DECK', 6.4, DIM), t(425, 149, 'SILENT', 6.4, DIM);
    U.part('dial', 496 + dx, 72, { r: U.l(27), h: 15, top: 0x1c1d21 });
    t(498, 109, '· LOAD / ·· INST. DOUBLES', 6, DIM), t(518, 119, '– TAG TRACK', 6, DIM);
    key(U, 475 + dx, 132, 32, 14, 0x3a3c42, 'BACK', { glow: 0, fg: '#f2f3f5' }), key(U, 517 + dx, 132, 32, 14, 0x3a3c42, 'VIEW', { glow: 0, fg: '#f2f3f5' });
    t(475, 147, 'PLAYLIST', 6, DIM), t(475, 155, 'PALETTE', 6, DIM), t(517, 147, 'RELATED', 6, DIM), t(517, 155, 'TRACKS', 6, DIM);
    outlined(U, 475 + dx, 192, 30, 13, RED, 'QUANTIZE', '#ff6a60'), outlined(U, 517 + dx, 192, 30, 13, RED, 'SLIP', '#ff6a60');
    t(475, 208, 'WAKE UP', 6, DIM), t(517, 208, 'VINYL', 6, DIM);
    t(512, 232, 'JOG FEEL', 8.5), k(U, 511 + dx, 262, 15, { ang: -0.9, scale: false }), t(497, 286, 'LIGHT', 6, DIM), t(527, 286, 'HEAVY', 6, DIM);
    // the jog wheel and its light ring
    U.arc(280 + dx, 412, 242, PI * 1.22, PI * 1.37, DIM, 1.4);
    U.part('jog', 280 + dx, 412, { r: U.l(236), style: right ? 'flx10b' : 'flx10a' });
    U.part('hoop', 280 + dx, 412, { r: U.l(185), tube: U.l(3.2), col: right ? 0x39e8c8 : 0xeef0ff, z: 13.1 });
    // transport
    t(50, 565, '·· DIGI MARKER ON/OFF', 5.6, DIM), key(U, 48 + dx, 579, 30, 13, 0x3a3c42, 'SHIFT', { glow: 0, fg: '#f2f3f5' });
    t(70, 617, '· 4 BEAT JUMP / – SEARCH', 6.6);
    U.button(52 + dx, 639, 12, { col: 0x141518, icon: 'prev', h: 3.4 }), U.button(90 + dx, 639, 12, { col: 0x141518, icon: 'play', h: 3.4 }), t(70, 661, '16 BEAT JUMP', 6, DIM);
    U.button(70 + dx, 718, 38, { col: 0x101114, lit: 0xff8c00, band: 0.085, h: 4, icon: 'CUE', fg: '#f4f5f7' });
    t(70, 773, 'PLAY / PAUSE', 7.6);
    U.button(70 + dx, 821, 37, { col: 0x101114, lit: 0x12d046, band: 0.085, h: 4, icon: 'play', fg: '#f4f5f7' });
    // pad modes and pads
    line(140, 676, 215, 676), line(268, 676, 343, 676), t(241, 676, 'PAD MODE', 8), t(384, 676, 'PAGE', 8);
    [[160, 'HOT CUE', 'KEYBOARD'], [214, 'PAD FX1', 'PAD FX 2'], [269, 'BEAT JUMP', 'BEAT LOOP'], [323, 'SAMPLER', 'KEY SHIFT']].forEach(([x, s, sub]) => (outlined(U, x + dx, 693, 38, 12, AMBER, s), t(x, 710, sub, 6, DIM)));
    outlined(U, 367 + dx, 693, 19, 12, RED, '◀', '#ff6a60'), outlined(U, 401 + dx, 693, 19, 12, RED, '▶', '#ff6a60');
    t(385, 710, '◀ DISPLAY MODE ▶', 5.4, DIM), t(385, 719, '– PAD INFO', 5.4, DIM);
    const rims = [[0x2a7bff, 0x34c93c, 0x9d6dff, 0x2cc3ea], [0x2cc3ea, 0x6b4dff, 0x45d3e6, 0x1f63ff]];
    rims.forEach((row, j) => row.forEach((rim, i) => U.part('pad', 170 + i * 71.6 + dx, 759 + j * 71.5, { w: U.l(58), h: U.l(58), rim })));
    // tempo
    t(451, 638, '– SYNC RATE', 5.6, DIM), key(U, 451 + dx, 655, 29, 19, 0xdfe2e8, 'BEAT\nSYNC'), t(451, 672, 'MASTER', 6, DIM);
    t(451, 694, 'TEMPO', 7.4), t(451, 703, 'RESET', 7.4);
    U.button(451 + dx, 725, 11, { col: 0x141518, lit: 0xc8e838, band: 0.22, h: 3.4 });
    t(451, 747, 'TEMPO', 6, DIM), t(451, 756, 'RANGE', 6, DIM), t(451, 771, '– MASTER', 5.6, DIM), t(451, 779, 'TEMPO', 5.6, DIM);
    key(U, 451 + dx, 796, 29, 19, 0x2f7fe8, 'KEY\nSYNC', { fg: '#fff' }), t(451, 812, 'KEY RESET', 5.6, DIM);
    U.rect(477 + dx, 584, 527 + dx, 866, '#08090b', 10), U.frame(477 + dx, 584, 527 + dx, 866, '#34363d', 1.4, 10);
    ticks(U, 502 + dx, 606, 838, 25, 19);
    fader(U, 502 + dx, 600, 846, 0.5, 42, 46);
    t(502, 854, 'TEMPO', 8.5);
  }

  unit('ddjflx10', 716, 400.3, 73.4, (G, lod) => {
    const W = 716, D = 400.3, rear = 11, TOP = 55;
    box3d(G, W, D, 73.4, TOP, rear);
    back(G, W, D, TOP, rear, [['dark', 40], ['dark', 80], ['dark', 118], ['dark', 152], ['gold', 300], ['gold', 312], ['gold', 334], ['gold', 346], ['gold', 368], ['gold', 380], ['gold', 402], ['gold', 414], ['steel', 448], ['dark', 484], ['dark', 512], ['gold', 540], ['gold', 552]]);
    front(G, W, D, TOP, 318);
    panel(G, 'ddjflx10', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      brushed(P, '#0e0f12');
      const U = pen(P, frame(3, 0, 2.224, 1, 12));
      const t = (x, y, s, size = 9, col = INK, align = 'center') => U.text(x, y, s, size, col, align, 600);
      // the two deck plates and the glossy mixer between them
      U.rect(549, 24, 1051, 890, '#06070a');
      U.line(549, 24, 549, 890, '#2e3037', 2), U.line(1051, 24, 1051, 890, '#2e3037', 2);
      t(277, 40, 'MIC', 8), t(180, 40, '⏻', 9);
      flx10Deck(U, false);
      flx10Deck(U, true);
      // mic strip
      t(594, 40, 'DMX OUT', 7.6), t(594, 80, 'MIC', 9.5);
      [[130, 'MIC 1'], [180, 'MIC 2'], [230, 'HI'], [280, 'LOW']].forEach(([y, s], i) => {
        t(594, y - 25, s, 8), k(U, 595, y, 14, { ang: i < 2 ? -1.1 : 0 });
        t(577, y + 19, i < 2 ? '-∞' : '-12', 6, DIM), t(612, y + 19, i < 2 ? '0' : '+12', 6, DIM);
      });
      t(627, 154, 'LEVEL', 7), t(627, 256, 'EQ', 7);
      t(574, 325, 'OFF', 6.4), t(594, 325, 'ON', 6.4), t(617, 325, 'TALKOVER', 5.6), U.dot(594, 318, 3, RED);
      U.rect(576, 336, 614, 352, '#030304', 3), U.part('nub', 601, 344, { w: U.l(16), h: U.l(12), th: 5 });
      // four channels, in the order 3 1 2 4
      U.frame(638, 63, 961, 384, '#3a3d45', 1.4, 6);
      [719, 800, 880].forEach((x) => (U.line(x, 68, x, 378, '#3a3d45', 1.2), U.line(x, 394, x, 458, '#3a3d45', 1.2), U.line(x, 476, x, 772, '#3a3d45', 1.2)));
      [[679, '3', 0.55], [759, '1', 0.66], [840, '2', 0.6], [920, '4', 0.52]].forEach(([x, n, pos], i) => {
        t(x, 68, i === 0 || i === 3 ? 'PHONO/' : '', 6.6), t(x, 76, '⌨A  LINE  ⌨B', 5.8, DIM);
        U.rect(x - 20, 86, x + 20, 102, '#030304', 3), U.part('nub', x - 7, 94, { w: U.l(18), h: U.l(12), th: 5 });
        [[140, 'TRIM', '-∞', '+9'], [207, 'HI', '-26', '+6'], [275, 'MID', '-26', '+6'], [343, 'LOW', '-26', '+6']].forEach(([y, s, a, b]) => {
          t(x, y - 26, s, 7.6), k(U, x, y, 17, { ang: [0.3, -0.2, 0.1, -0.3][i] });
          t(x - 20, y + 25, a, 6, DIM), t(x + 20, y + 25, b, 6, DIM);
        });
        for (let j = 0; j < 14; j++) U.rect(x - 34, 312 - j * 10.6, x - 30, 320 - j * 10.6, j > 11 ? RED : j > 8 ? '#ffa21f' : j < 9 - i ? '#c6e43c' : '#2a3112');
        U.frame(x - 36, 394, x + 36, 462, '#3a3d45', 1.3, 8);
        t(x, 404, 'COLOR', 7.6), k(U, x, 432, 21, { scale: false }), U.arc(x, 432, 27, PI * 0.75, PI * 2.25, '#c9ced6', 1.8), t(x - 21, 455, 'LOW', 6, DIM), t(x + 21, 455, 'HI', 6, DIM);
        t(x, 488, n, 17);
        outlined(U, x, 517, 36, 11, AMBER, 'CUE'), key(U, x, 533, 38, 9, 0x2a2b30, 'PART ISO', { glow: 0, fg: '#c9ced6', th: 1.6 });
        U.dot(x - 17, 552, 4, '#2f8bff'), t(x + 8, 552, 'BEAT FX', 7);
        for (let j = 0; j < 11; j++) U.line(x - 27, 596 + j * 10, x - 12, 596 + j * 10, DIM, 1.1), U.line(x + 12, 596 + j * 10, x + 27, 596 + j * 10, DIM, 1.1);
        if (i < 4) for (let j = 0; j < 11; j++) t(x + 40, 596 + j * 10, String(10 - j), 6, DIM);
        fader(U, x, 588, 704, pos, 40, 13);
        t(x - 17, 731, 'A', 6.4), t(x, 731, 'THRU', 6.4), t(x + 17, 731, 'B', 6.4);
        U.rect(x - 22, 746, x + 22, 770, '#030304', 4), U.part('nub', x, 758, { w: U.l(13), h: U.l(19), th: 6 });
      });
      t(800, 784, 'CROSSFADER ASSIGN', 7.6), U.line(651, 784, 748, 784, DIM, 1), U.line(852, 784, 948, 784, DIM, 1);
      for (let i = -4; i <= 4; i++) if (i) U.line(800 + i * 12, 818, 800 + i * 12, 832, DIM, 1.2), U.line(800 + i * 12, 852, 800 + i * 12, 866, DIM, 1.2);
      xfader(U, 740, 860, 842, 800, 48, 15);
      t(719, 842, 'A', 11), t(881, 842, 'B', 11);
      t(599, 826, 'PERFORMANCE', 6.6, INK), t(599, 835, 'DJ CONTROLLER', 6.6, INK), U.text(610, 850, 'DDJ-FLX10', 9.5, INK, 'center', 700);
      // sound colour effects, sampler and headphones
      t(594, 376, 'SOUND COLOR FX', 6.8), U.line(560, 366, 636, 366, '#3a3d45', 1), U.line(560, 486, 636, 486, '#3a3d45', 1);
      [[576, 394, 'SPACE'], [612, 394, 'D.ECHO'], [576, 431, 'CRUSH'], [612, 431, 'PITCH'], [576, 468, 'NOISE'], [612, 468, 'FILTER']].forEach(([x, y, s]) => key(U, x, y, 23, 14, 0xc9ced6, s, { glow: 0.25, th: 2.2 }));
      t(594, 499, 'SAMPLER', 8.5), outlined(U, 594, 517, 36, 11, AMBER, 'CUE');
      t(594, 551, 'SAMPLER VOL', 7), k(U, 594, 578, 20, { ang: 0.5 }), t(575, 603, '-∞', 6, DIM), t(613, 603, '0', 6, DIM);
      t(595, 641, 'HEADPHONES', 8), t(594, 655, 'MIX', 7.4), k(U, 594, 683, 18), t(575, 709, 'CUE', 6, DIM), t(612, 709, 'MASTER', 6, DIM);
      t(594, 726, 'LEVEL', 7.4), k(U, 594, 752, 18, { ang: -0.6 }), t(575, 779, '-∞', 6, DIM), t(613, 779, '0', 6, DIM);
      // master, effects and the stem selector
      t(1005, 35, 'MASTER', 8), t(1005, 45, 'LEVEL', 8), k(U, 1005, 68, 17, { ang: 1.2 }), t(985, 92, '-∞', 6, DIM), t(1027, 92, '+5dB', 6, DIM);
      t(1006, 101, 'BOOTH LEVEL', 7), k(U, 1005, 130, 17, { ang: -1 }), t(985, 152, '-∞', 6, DIM), t(1025, 152, '0', 6, DIM);
      t(1005, 162, 'CLIP', 6, RED);
      ['12', '9', '6', '3', '0', '-3', '-6', '-15', '-24'].forEach((s, i) => t(1005, 177 + i * 17.2, s, 6.6, INK));
      for (let j = 0; j < 15; j++) [990, 1022].forEach((x) => U.rect(x - 2, 312 - j * 10, x + 2, 319 - j * 10, j > 12 ? RED : j > 9 ? '#ffa21f' : j < 9 ? '#c6e43c' : '#2a3112'));
      t(990, 328, 'L', 6.6), t(1005, 328, 'dB', 6, DIM), t(1022, 328, 'R', 6.6), outlined(U, 1005, 347, 36, 11, AMBER, 'CUE');
      t(1005, 376, 'FX PART SELECT', 6.8);
      U.arc(1005, 429, 35, PI * 1.17, PI * 1.83, '#22c8a0', 16), U.arc(1005, 429, 35, PI * 1.9, PI * 2.56, '#e2385a', 16), U.arc(1005, 429, 35, PI * 0.5, PI * 1.1, '#1f6bff', 16);
      t(1005, 397, 'VOCAL', 6.8, '#04120e'), t(1030, 445, 'INST', 6.8, '#fff'), t(980, 445, 'DRUMS', 6.4, '#fff');
      U.part('button', 1005, 429, { r: U.l(16), col: 0x141518, h: 4, lit: 0xdfe2e8, band: 0.08 });
      U.line(968, 486, 1042, 486, '#3a3d45', 1), t(1005, 502, 'BEAT FX', 8.5);
      U.rect(968, 519, 1042, 548, '#05070c', 2), t(1005, 527, 'STRETCH', 9.5, '#fff'), t(982, 541, '120', 6.4, DIM), t(1005, 540, '2', 9, '#fff'), t(1029, 541, 'CH 1', 6.4, DIM);
      t(1005, 562, 'BEAT', 7.4), key(U, 989, 578, 20, 13, 0x3a3c42, '◀', { glow: 0, fg: '#fff' }), key(U, 1021, 578, 20, 13, 0x3a3c42, '▶', { glow: 0, fg: '#fff' });
      t(989, 594, 'AUTO', 6, DIM), t(1021, 594, 'TAP', 6, DIM);
      ['ENIGMA JET', 'TRANS', 'REVERB', 'SPIRAL', 'MT DELAY', 'ECHO', 'LOW CUT'].forEach((s, i) => t(978, 608 + i * 7.4, s, 4.6, DIM));
      ['FLANGER', 'PHASER', 'STRETCH', 'SLIP ROLL', 'ROLL', 'MOBIUS'].forEach((s, i) => t(1031, 610 + i * 7.4, s, 4.6, DIM));
      U.part('dial', 1003, 636, { r: U.l(17), h: 16, ang: -1 });
      t(983, 699, 'MIC', 6, DIM), t(983, 710, 'SP', 6, DIM), t(1030, 699, 'MST', 6, DIM), t(1002, 686, '1  2', 6, DIM), k(U, 1003, 705, 17, { ang: 0.6, scale: false });
      t(1005, 746, 'LEVEL / DEPTH', 7), k(U, 1003, 775, 19, { ang: -0.4 }), t(985, 801, 'MIN', 6, DIM), t(1024, 801, 'MAX', 6, DIM);
      t(1005, 811, 'ON/OFF', 7), U.button(1005, 843, 22, { col: 0x2f6fe8, glow: 0.8, h: 4 }), t(1005, 877, 'RELEASE FX', 6, DIM);
    }, lod);
  });

  /* ------------------------------------------------------------ DDJ-FLX4 */

  function flx4Deck(U, right) {
    const dx = right ? 1045 : 0;
    const t = (x, y, s, size = 11, col = INK, align = 'center') => U.text(x + dx, y, s, size, col, align, 600);
    const line = (x0, y0, x1, y1) => U.line(x0 + dx, y0, x1 + dx, y1, DIM, 1.6);
    t(76, 68, 'IN', 11.5), t(160, 68, 'OUT', 11.5), t(244, 75, '4 BEAT/EXIT', 10), t(364, 75, 'CUE/LOOP', 10), t(364, 91, 'CALL', 10), t(481, 75, '– MASTER', 10);
    line(104, 108, 132, 108), line(188, 108, 222, 108), line(345, 108, 383, 108);
    [76, 160].forEach((x) => U.button(x + dx, 108, 24, { col: 0xf29a1c, glow: 0.8, h: 4 }));
    U.button(244 + dx, 108, 17, { col: 0x141518, lit: 0x3a3c42, band: 0.14, h: 4 });
    U.button(329 + dx, 108, 14, { col: 0x141518, icon: 'prev', h: 4 }), U.button(399 + dx, 108, 14, { col: 0x141518, icon: 'play', h: 4 });
    U.button(478 + dx, 108, 21, { col: 0x141518, lit: 0xf29a1c, band: 0.14, h: 4, icon: 'BEAT\nSYNC', fg: '#ffa21f' });
    [[76, 'IN ADJ', 150], [160, 'OUT ADJ', 150], [244, 'ACTIVE', 142], [364, 'LOOP', 128], [329, 'DEL', 142], [399, 'MEMORY', 142], [478, 'TEMPO RANGE', 142]].forEach(([x, s, y]) => (U.rect(x - s.length * 3.6 - 3 + dx, y - 7, x + s.length * 3.6 + 3 + dx, y + 7, '#c9ced6', 2), t(x, y + 0.5, s, 7.6, '#101114')));
    t(329, 128, '1/2X', 8), t(399, 128, '2X', 8);
    // the jog wheel
    U.arc(277 + dx, 388, 242, PI * 1.17, PI * 1.33, DIM, 1.4);
    U.part('jog', 277 + dx, 388, { r: U.l(235), style: 'flx4' });
    // shift, transport and pads
    U.rect(56 + dx, 606, 95 + dx, 636, '#050506', 3), t(75, 591, 'SHIFT', 9.5), key(U, 75 + dx, 621, 28, 24, 0x26272c, '', { glow: 0, th: 4 });
    U.button(75 + dx, 710, 40, { col: 0x101114, lit: 0x3d3f46, band: 0.14, h: 4.4, icon: 'CUE', fg: '#ffa21f' });
    U.button(75 + dx, 803, 40, { col: 0x101114, lit: 0x3d3f46, band: 0.14, h: 4.4, icon: 'play', fg: '#c8ee3a' });
    t(75, 857, 'PLAY/PAUSE', 10.5);
    [[167, 'HOT CUE', 'KEYBOARD'], [241, 'PAD FX1', 'PAD FX2'], [314, 'BEAT JUMP', 'BEAT LOOP'], [388, 'SAMPLER', 'KEY SHIFT']].forEach(([x, s, sub]) => (outlined(U, x + dx, 670, 52, 16, AMBER, s), t(x, 692, sub, 7.6, DIM)));
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) U.part('pad', 167 + i * 73.6 + dx, 746 + j * 74, { w: U.l(61), h: U.l(59), rim: 0xf28a1c });
    ticks(U, 479 + dx, 624, 820, 13, 30);
    fader(U, 479 + dx, 610, 830, 0.5, 58, 46);
    t(435, 621, '–', 14), t(435, 721, '0', 11), t(435, 820, '+', 14), t(479, 857, 'TEMPO', 10.5);
  }

  unit('ddjflx4', 482, 272.8, 59.2, (G, lod) => {
    const W = 482, D = 272.8, rear = 5.4, TOP = 42;
    box3d(G, W, D, 59.2, TOP, rear);
    back(G, W, D, TOP, rear, [['dark', 118], ['dark', 133], ['gold', 167], ['gold', 180]]);
    front(G, W, D, TOP, 150);
    panel(G, 'ddjflx4', W - 2, 0, D / 2 - 1, TOP + 0.5, -D / 2 + rear + 1, TOP + 0.5, (P) => {
      P.surface('#1b1c20');
      const U = pen(P, frame(2, 0, 3.311, 1, 6.4));
      const t = (x, y, s, size = 11, col = INK, align = 'center') => U.text(x, y, s, size, col, align, 600);
      // the mixer's own plate, with its fine grain
      U.rect(545, 20, 1055, 903, '#141518');
      for (let i = 0; i < 1800; i++) U.dot(547 + P.r() * 506, 22 + P.r() * 878, 0.9, P.r() < 0.5 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.35)');
      U.line(545, 20, 545, 903, '#050506', 2.4), U.line(1055, 20, 1055, 903, '#050506', 2.4);
      flx4Deck(U, false);
      flx4Deck(U, true);
      t(610, 126, 'PERFORMANCE', 8.6), t(610, 137, 'DJ CONTROLLER', 8.6), U.text(610, 156, 'DDJ-FLX4', 14, INK, 'center', 700);
      // load and browse
      [[693, 'LOAD', '↗'], [907, 'LOAD', 'VIEW']].forEach(([x, s, sub]) => (t(x, 53, s, 10), key(U, x, 73, 46, 20, 0x2a2b30, '', { glow: 0, th: 3.4 }), t(x, 98, sub, 8, DIM)));
      U.part('dial', 800, 62, { r: U.l(25), h: 15 }), t(800, 103, 'BACK', 8, DIM);
      // two channels
      U.line(673, 122, 673, 790, '#2e3037', 1.6), U.line(928, 122, 928, 790, '#2e3037', 1.6);
      [[733, '1', 0.55], [866, '2', 0.55]].forEach(([x, n, pos], i) => {
        t(x, 112, 'TRIM', 9.5), k(U, x, 142, 18, { ang: 0.2, scale: false }), U.arc(x, 142, 25, PI * 0.75, PI * 2.25, DIM, 1.4), t(x - 26, 170, '-∞', 8), t(x + 24, 170, '+9', 8);
        [[224, 'HI', '-26', '+6'], [306, 'MID', '-26', '+6'], [386, 'LOW', '-26', '+6'], [468, 'CFX', 'LOW', 'HI']].forEach(([y, s, a, b], j) => {
          t(x, y - 37, s, 9.5), k(U, x, y, 26, { ang: j === 3 ? 0 : i ? -0.2 : 0.2, scale: false }), U.arc(x, y, 33, PI * 0.75, PI * 2.25, DIM, 1.8);
          t(x - 29, y + 36, a, 8), t(x + 29, y + 36, b, 8);
        });
        outlined(U, x, 551, 44, 17, AMBER, 'CUE'), t(x, 583, n, 16);
        ticks(U, x, 622, 750, 9, 37);
        fader(U, x, 612, 758, pos, 66, 20);
      });
      t(800, 184, 'MIDI', 7.6), U.rect(791, 193, 809, 201, '#b9e636', 3);
      for (let j = 0; j < 6; j++) [785, 815].forEach((x) => U.rect(x - 3, 241 + j * 23, x + 3, 259 + j * 23, j === 0 ? '#ff4a3a' : j < 3 ? '#ff9a1f' : '#b9e636', 2));
      U.line(640, 468, 702, 468, DIM, 1.4), U.line(765, 468, 834, 468, DIM, 1.4);
      // mic and headphones
      t(610, 263, 'MIC LEVEL', 10), k(U, 610, 306, 22, { ang: -1.4, scale: false }), U.arc(610, 306, 29, PI * 0.75, PI * 2.25, DIM, 1.4), t(582, 337, '-∞', 8), t(634, 337, '0', 8);
      U.button(610, 468, 19, { col: 0x141518, lit: 0xf29a1c, band: 0.14, h: 3.4, icon: 'SMART\nCFX', fg: '#ffa21f' }), t(610, 503, 'FX SELECT', 7.6, DIM);
      t(610, 525, '🎧 MIX', 9.5), k(U, 610, 565, 23, { scale: false }), t(582, 598, 'CUE', 7.6), t(639, 598, 'MST', 7.6);
      t(610, 619, '🎧 LEVEL', 9.5), k(U, 610, 652, 23, { ang: -0.6, scale: false }), t(582, 685, '-∞', 8), t(634, 685, '0', 8);
      U.button(610, 750, 19, { col: 0x141518, lit: 0xf29a1c, band: 0.14, h: 3.4, icon: 'SMART\nFADER', fg: '#ffa21f' });
      // master and beat effects
      t(989, 102, 'MASTER LEVEL', 9.5), k(U, 989, 143, 26, { ang: -0.6, scale: false }), U.arc(989, 143, 33, PI * 0.75, PI * 2.25, DIM, 1.6), t(959, 174, '-∞', 8), t(1012, 174, '0', 8);
      U.line(989, 176, 989, 206, DIM, 1.4), outlined(U, 989, 224, 44, 17, AMBER, 'CUE');
      t(989, 306, 'BEAT FX', 13);
      t(989, 361, '1   2  1&2', 9), [975, 989, 1003].forEach((x) => U.dot(x, 371, 2, INK));
      U.rect(961, 376, 1018, 399, '#050506', 3), U.part('nub', 989, 387, { w: U.l(17), h: U.l(19), th: 6 });
      t(989, 448, 'FX SELECT', 8.6), key(U, 989, 468, 48, 20, 0x2a2b30, '▼', { glow: 0, fg: '#fff', th: 3 }), t(989, 491, '▲', 7, DIM);
      t(989, 529, 'BEAT', 9.5), key(U, 965, 551, 30, 21, 0x2a2b30, '◀', { glow: 0, fg: '#fff', th: 3 }), key(U, 1013, 551, 30, 21, 0x2a2b30, '▶', { glow: 0, fg: '#fff', th: 3 });
      t(965, 573, 'AUTO', 7.6, DIM), t(1013, 573, 'TAP', 7.6, DIM);
      t(989, 614, 'LEVEL/DEPTH', 9), k(U, 989, 654, 26, { ang: -0.3, scale: false }), U.arc(989, 654, 33, PI * 0.75, PI * 2.25, DIM, 1.6), t(958, 685, 'MIN', 8), t(1020, 685, 'MAX', 8);
      t(989, 712, 'ON/OFF', 9.5), U.button(989, 750, 22, { col: 0xf29a1c, glow: 0.8, h: 4 }), t(989, 789, 'RELEASE FX', 7.6, DIM);
      // crossfader
      [[735, 733], [866, 866]].forEach(([x]) => U.line(x, 806, x, 880, DIM, 1.6));
      xfader(U, 728, 872, 843, 800, 72, 22);
    }, lod);
  });
})();
