/*
 * Pioneer DJ players and mixers, drawn from the maker's top views (sizes in
 * mm, W x D x H, from Pioneer's specs):
 *   CDJ-3000 329 x 453 x 118, CDJ-2000NXS2 320 x 414.4 x 113.2,
 *   DJM-900NXS2 333 x 414 x 108, DJM-A9 407.4 x 458.3 x 107.9.
 * Positions are written as pixels of the top view each was traced from (see
 * frame() in dj.js). Original artwork only: no logos or maker pictures.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.djKit) return;
  const T = window.THREE;
  const { add, rbox, cyl, std, MAT, profileX } = S.util;
  const K = S.consoleKit;
  const { unit, panel, paint, lamp, frame, pen, brushed } = S.djKit;
  const PI = Math.PI;

  const BLUE = '#2fa8ff', AMBER = '#ffa21f', GREEN = '#43e06a', RED = '#ff453a', YELLOW = '#d6f23a';
  const INK = '#dfe2e8', DIM = '#a5abb6';

  /* ------------------------------------------------------------ screens */

  const { txt, box, edge, wave } = S.djKit.gfx;

  // the CDJ player screen (3000 and 2000NXS2 share the arrangement)
  function deckScreen(c, W, H, nxs) {
    box(c, 0, 0, W, H, '#05060a');
    // title bar
    box(c, 0, 0, W, H * 0.13, nxs ? '#1b2a4a' : '#0d1018');
    if (!nxs) {
      box(c, W * 0.005, H * 0.01, W * 0.065, H * 0.11, '#5a7290');
      txt(c, W * 0.038, H * 0.085, 'USB', H * 0.04, '#fff');
      box(c, W * 0.08, H * 0.015, H * 0.1, H * 0.1, '#c2267a');
      box(c, W * 0.08, H * 0.065, H * 0.1, H * 0.05, '#e88a1f');
    }
    txt(c, W * (nxs ? 0.03 : 0.155), H * 0.045, '♪ Night Drive (Original Mix)', H * 0.062, '#fff', 'left');
    if (!nxs) txt(c, W * 0.17, H * 0.1, '07:29   124.0   Cm', H * 0.05, '#e8eaf0', 'left');
    if (!nxs) ['BEAT|LOOP', 'KEY|SHIFT', 'BEAT|JUMP'].forEach((t, i) => {
      const x = W * (0.7 + i * 0.1);
      box(c, x, H * 0.015, W * 0.09, H * 0.105, '#23262e');
      t.split('|').forEach((s, k) => txt(c, x + W * 0.045, H * (0.045 + k * 0.042), s, H * 0.036, '#e8eaf0'));
    });
    // phase meter
    [['#ff8a1f', 0.18], ['#2f8fff', 0.235]].forEach(([col, yy], k) => {
      box(c, W * 0.21, H * yy, W * 0.58, H * 0.008, col);
      for (let i = 0; i < 9; i++) box(c, W * (0.23 + i * 0.067), H * (yy - 0.022), 0.5, H * 0.045, i % 4 === 1 + k ? '#ff453a' : '#c9cdd6');
    });
    // the zoomed waveform and the playhead
    const head = nxs ? 0.5 : 0.27;
    wave(c, 0, H * 0.45, W * head, H * 0.13, () => (nxs ? ['#3fa9f5', '#d8f0ff'] : ['#d9912e', '#fff4df']), 11);
    wave(c, W * head, H * 0.45, W * (1 - head), H * 0.13, () => (nxs ? ['#1d6fd8', '#8fd0ff'] : ['#1565d8', '#e09a34']), 12);
    box(c, W * head, H * 0.27, 0.8, H * 0.36, '#fff');
    for (let i = 0; i < 12; i++) box(c, W * (0.04 + i * 0.085), H * 0.295, 0.6, H * 0.025, '#ff453a');
    for (let i = 0; i < 12; i++) box(c, W * (0.04 + i * 0.085), H * 0.59, 0.6, H * 0.025, '#ff453a');
    edge(c, W * 0.9, H * 0.615, W * 0.045, H * 0.035, '#2f8fff', 0.4);
    txt(c, W * 0.922, H * 0.633, 'ZOOM', H * 0.028, '#2f8fff');
    // player information
    box(c, 0, H * 0.665, W, H * 0.335, '#08090d');
    edge(c, W * 0.015, H * 0.685, W * 0.075, H * 0.12, '#cfd3dc', 0.5);
    txt(c, W * 0.052, H * 0.71, 'PLAYER', H * 0.034, '#cfd3dc');
    txt(c, W * 0.052, H * 0.766, nxs ? '1' : '2', H * 0.075, '#fff', 'center', 700);
    txt(c, W * 0.14, H * 0.71, 'TRACK', H * 0.034, '#cfd3dc');
    txt(c, W * 0.142, H * 0.766, nxs ? '02' : '15', H * 0.075, '#fff');
    edge(c, W * 0.205, H * 0.695, W * 0.085, H * 0.045, '#ff453a', 0.5);
    txt(c, W * 0.2475, H * 0.72, 'A.HOT CUE', H * 0.03, '#ff453a');
    edge(c, W * 0.205, H * 0.75, W * 0.085, H * 0.045, '#e8eaf0', 0.5);
    txt(c, W * 0.2475, H * 0.775, 'AUTO CUE', H * 0.03, '#e8eaf0');
    txt(c, W * 0.475, H * 0.755, nxs ? '00:23.456' : '02:35.350', H * 0.11, '#fff', 'center', 400);
    txt(c, W * 0.655, H * 0.71, 'TEMPO', H * 0.034, '#cfd3dc');
    box(c, W * 0.71, H * 0.69, W * 0.055, H * 0.042, '#e8eaf0');
    txt(c, W * 0.737, H * 0.712, '±16', H * 0.036, '#0b0c10');
    txt(c, W * 0.7, H * 0.775, nxs ? '+00.00%' : '+0.55%', H * 0.07, '#fff');
    edge(c, W * 0.83, H * 0.68, W * 0.155, H * 0.135, nxs ? '#cfd3dc' : '#ff8a1f', 0.7);
    txt(c, W * 0.855, H * 0.705, 'BPM', H * 0.03, '#cfd3dc');
    txt(c, W * 0.91, H * 0.77, nxs ? '128.0' : '124.7', H * 0.085, nxs ? '#fff' : '#ff8a1f');
    // hot cue letters and the whole-track overview
    const hc = ['#ff453a', '#29d3e6', '#8ce02a', '#b77bff', '#36e05a', '#ffa21f', '#2f8fff', '#ffe14a'];
    hc.forEach((col, i) => {
      if (nxs && i > 3) return;
      box(c, W * (0.105 + i * 0.1), H * 0.825, H * 0.035, H * 0.035, col);
      txt(c, W * (0.105 + i * 0.1) + H * 0.0175, H * 0.843, 'ABCDEFGH'[i], H * 0.03, '#000');
    });
    wave(c, W * 0.095, H * 0.91, W * 0.77, H * 0.045, (u) => (u < 0.28 ? ['#4b6d9a', '#8fa6c4'] : ['#1d6fd8', '#f2a43a']), 14, 0.45);
    box(c, W * 0.095, H * 0.962, W * 0.77, H * 0.006, '#cfd3dc');
    box(c, W * 0.37, H * 0.86, 0.6, H * 0.1, '#fff');
    for (let i = 1; i < 8; i++) txt(c, W * (0.095 + i * 0.097), H * 0.98, i + ':00', H * 0.024, '#9aa0aa');
    edge(c, W * 0.01, H * 0.815, W * 0.07, H * 0.085, '#ff453a', 0.6);
    txt(c, W * 0.045, H * 0.835, 'QUANTIZE', H * 0.026, '#ff453a');
    txt(c, W * 0.045, H * 0.875, '1/2', H * 0.045, '#ff453a');
    edge(c, W * 0.01, H * 0.91, W * 0.07, H * 0.085, '#cfd3dc', 0.5);
    txt(c, W * 0.045, H * 0.93, 'BEAT JUMP', H * 0.022, '#cfd3dc');
    txt(c, W * 0.045, H * 0.97, '64', H * 0.045, '#fff');
    edge(c, W * 0.895, H * 0.83, W * 0.065, H * 0.05, '#ff453a', 0.6);
    txt(c, W * 0.928, H * 0.857, nxs ? '±10' : 'MT', H * 0.035, '#ff453a');
    txt(c, W * 0.928, H * 0.915, 'KEY', H * 0.028, '#cfd3dc');
    txt(c, W * 0.928, H * 0.96, nxs ? 'Am' : 'Cm', H * 0.05, '#fff');
  }
  K.pages.cdj3000 = (c, W, H) => deckScreen(c, W, H, false);
  K.pages.nxs2 = (c, W, H) => deckScreen(c, W, H, true);

  /* ------------------------------------------------------------ bodies */

  // the black moulded case of a player, on its four feet
  function playerBody(G, W, D, deckH) {
    const black = paint(0x101113, 0.55, 0.2), foot = paint(0xb8bcc2, 0.3, 0.9);
    [[36, 36], [W - 36, 36], [36, D - 36], [W - 36, D - 36]].forEach(([x, y]) => {
      cyl(G, 30, 31, 5, paint(0x0a0a0b, 0.95), x - W / 2, 0, y - D / 2, 32);
      cyl(G, 33, 33, 18, foot, x - W / 2, 5, y - D / 2, 40);
      cyl(G, 34, 34, 6, paint(0x141518, 0.4, 0.5), x - W / 2, 23, y - D / 2, 40);
    });
    rbox(G, W, deckH - 27.5, D, 6, black, 0, 27 + (deckH - 27.5) / 2, 0);
    // sockets on the back
    const back = -D / 2 - 0.8;
    [[-92, 0xd23a2e], [-74, 0xf2f2ee], [-48, 0xe8902a]].forEach(([x, col]) => {
      cyl(G, 6.5, 6.5, 3, MAT.chrome(), x, 46, back + 2, 20).rotation.x = PI / 2;
      cyl(G, 3.6, 3.6, 3.4, paint(col, 0.4, 0.2), x, 46, back + 1.8, 16).rotation.x = PI / 2;
    });
    rbox(G, 17, 17, 2, 1, MAT.alu(), 2, 48, back + 0.6);
    rbox(G, 13, 13, 2.4, 1, paint(0x050505, 0.8), 2, 48, back + 0.4);
    rbox(G, 12, 17, 2.4, 1, paint(0x1d5fbf, 0.4, 0.3), 78, 48, back + 0.4);
    rbox(G, 26, 20, 3, 2, paint(0x1b50c8, 0.5), -58, 34, back + 0.6);
  }

  // the raised screen section: a wedge rising toward the back
  function hood(G, D, W, x0, x1, len, yFront, yBack, key, layout, lod) {
    const Z = (y) => y - D / 2, cx = (x0 + x1) / 2 - W / 2;
    const wedge = profileX(G, [[Z(0), 60], [Z(len), 60], [Z(len), yFront - 1.4], [Z(0), yBack - 1.4]], x1 - x0, paint(0x0d0e11, 0.3, 0.4), 1.2);
    wedge.position.x = cx;
    panel(G, key, x1 - x0, cx, Z(len), yFront + 0.6, Z(0), yBack + 0.6, layout, lod);
  }

  /* ----------------------------------------------------------- CDJ-3000 */

  unit('cdj3000', 329, 453, 118, (G, lod) => {
    const W = 329, D = 453, TOP = 84;
    playerBody(G, W, D, TOP);
    const at = frame(74, 73, 3.2, 2.5, 2.5);
    panel(G, 'cdj3000', W - 5, 0, D / 2 - 2.5, TOP + 0.6, -D / 2 + 2.5, TOP + 0.6, (P) => {
      brushed(P, '#17181c');
      const U = pen(P, at);
      // media slots
      U.rect(94, 184, 162, 248, '#0a0b0d', 6);
      U.frame(96, 186, 160, 246, '#1f8fff', 3, 5);
      U.rect(108, 200, 148, 214, '#000', 2);
      U.text(128, 262, '5V ⎓ 1A', 10, DIM);
      U.text(190, 215, 'USB', 10);
      U.text(190, 228, 'STOP', 10);
      U.button(190, 262, 17, { col: 0x2a2c31, h: 5 });
      U.rect(92, 304, 213, 373, '#08090b', 9);
      U.frame(94, 306, 211, 371, '#3b3e45', 2, 8);
      U.rect(116, 362, 188, 367, '#1f9fff', 2);
      U.text(163, 392, 'SD', 12);
      U.knob(150, 447, 13, { top: '#55585f' });
      U.text(117, 441, 'TIME', 10);
      U.text(117, 453, 'MODE', 10);
      U.text(188, 441, 'AUTO', 10);
      U.text(188, 453, 'CUE', 10);
      U.btn(119, 511, 48, 26, { c: '#1d1f24', label: 'SLIP', fg: RED });
      U.btn(184, 511, 48, 26, { c: '#1d1f24', label: 'QUANTIZE', fg: RED });
      // hot cues
      U.text(133, 580, '‣CALL / DELETE', 9.5);
      U.rect(97, 592, 169, 633, '#08090b', 6);
      U.part('nub', 131, 612, { w: at.l(30), h: at.l(22), th: 4 });
      U.line(180, 612, 218, 612);
      U.line(232, 580, 562, 580);
      U.text(600, 581, 'HOT CUE', 11);
      U.line(638, 580, 968, 580);
      ['#ff5252', '#29d3e6', '#c6e32a', '#b78bff', '#36e05a', '#ffa21f', '#2f8fff', '#ffe14a'].forEach((col, i) => {
        const px = [265, 360, 455, 551, 647, 742, 838, 934][i];
        U.key(px, 612, 68, 40, { lit: col, th: 3, label: 'ABCDEFGH'[i], fg: col });
      });
      // loops
      U.text(127, 654, 'IN/CUE', 11);
      U.text(209, 654, 'OUT', 11);
      U.text(307, 654, 'RELOOP/EXIT', 11);
      U.button(127, 692, 25, { col: 0xf7a21c, glow: 0.55, h: 4.5 });
      U.button(209, 692, 25, { col: 0xf7a21c, glow: 0.55, h: 4.5 });
      U.button(307, 691, 22, { col: 0x17181b, h: 4.5, icon: '●', fg: AMBER });
      U.line(154, 692, 182, 692);
      U.line(236, 692, 280, 692);
      U.line(336, 691, 384, 691);
      U.text(406, 691, 'LOOP', 11);
      [[127, 'IN ADJUST'], [209, 'OUT ADJUST']].forEach(([px, t]) => {
        U.rect(px - 34, 724, px + 34, 739, '#cfd2d8', 4);
        U.text(px, 732, t, 9.5, '#111', 'center', 700);
      });
      U.button(127, 777, 18, { col: 0x1b1d22, icon: '4', fg: AMBER });
      U.button(209, 777, 18, { col: 0x1b1d22, icon: '8', fg: AMBER });
      U.line(148, 777, 188, 777);
      U.line(231, 777, 266, 777);
      U.text(307, 777, 'BEAT LOOP', 11);
      [[127, '1/2X'], [209, '2X']].forEach(([px, t]) => {
        U.rect(px - 14, 800, px + 14, 815, '#cfd2d8', 4);
        U.text(px, 808, t, 9.5, '#111', 'center', 700);
      });
      U.btn(127, 853, 46, 38, { c: '#24262c', label: '◀' });
      U.btn(209, 853, 46, 38, { c: '#24262c', label: '▶' });
      U.text(168, 847, 'BEAT', 10);
      U.text(168, 859, 'JUMP', 10);
      U.text(160, 913, 'DIRECTION', 11);
      U.rect(99, 927, 164, 997, '#07080a', 7);
      U.part('nub', 131, 958, { w: at.l(46), h: at.l(26), th: 6 });
      U.rect(164, 930, 219, 996, '#111318', 5);
      U.text(190, 942, 'SLIP REV', 10);
      U.text(190, 961, 'FWD', 10);
      U.text(190, 981, 'REV', 10, RED);
      // search buttons
      [[1041, 1081, 'prev', 'next', 'TRACK SEARCH'], [1127, 1167, 'rew', 'ff', 'SEARCH']].forEach(([ty, by, a, b, name]) => {
        U.text(160, ty, name, 11);
        U.rect(100, by - 28, 219, by + 28, '#0d0e11', 28);
        U.button(128, by, 22, { col: 0x24262c, icon: a, fg: AMBER, h: 4 });
        U.button(190, by, 22, { col: 0x24262c, icon: b, fg: AMBER, h: 4 });
      });
      // cue and play
      U.button(159, 1289, 49, { col: 0xaeb2b9, lit: 0xff9500, h: 5, icon: 'CUE', fg: '#17181a' });
      U.text(159, 1367, 'PLAY / PAUSE', 11);
      U.button(159, 1437, 49, { col: 0xaeb2b9, lit: 0x16c947, h: 5, icon: 'play', fg: '#17181a' });
      // cue / loop call
      U.text(776, 649, 'CUE/LOOP', 11);
      U.text(776, 663, 'CALL', 11);
      U.button(749, 691, 13, { col: 0x1b1d22, icon: 'back', fg: AMBER, h: 3.5 });
      U.button(806, 691, 13, { col: 0x1b1d22, icon: 'fwd', fg: AMBER, h: 3.5 });
      U.line(765, 691, 790, 691);
      U.text(874, 653, 'DELETE', 11);
      U.button(874, 691, 20, { col: 0x202228, h: 5 });
      U.text(932, 653, 'MEMORY', 11);
      U.button(932, 691, 13, { col: 0x202228, h: 3.5 });
      U.line(822, 691, 850, 691);
      U.line(898, 691, 915, 691);
      U.text(891, 746, 'JOG ADJUST', 11);
      U.knob(891, 788, 19, { top: '#43464d' }, true);
      U.text(869, 818, 'LIGHT', 8);
      U.text(915, 818, 'HEAVY', 8);
      // the browse encoder and its keys
      U.button(1028, 186, 11, { col: 0x24262c, h: 3 });
      U.text(1028, 166, '⏻', 14);
      U.rect(964, 222, 1076, 476, '#0a0b0e', 30);
      U.dot(1017, 348, 72, '#0d0e11');
      U.btn(993, 250, 44, 42, { c: '#202228', label: 'BACK' });
      U.btn(1045, 250, 46, 42, { c: '#202228', label: 'TAG TRACK' });
      U.btn(990, 450, 46, 42, { c: '#202228', label: 'TRACK FILTER' });
      U.btn(1045, 450, 46, 42, { c: '#202228', label: 'SHORT CUT' });
      U.part('hoop', 1017, 348, { r: at.l(40), tube: 1.1 });
      U.part('dial', 1017, 348, { r: at.l(30), h: 17, top: 0x34373f });
      U.text(1041, 510, 'MP3/AAC/WAV/', 10, INK, 'center', 700);
      U.text(1041, 524, 'AIFF/FLAC/ALAC', 10, INK, 'center', 700);
      U.text(1041, 562, 'VINYL SPEED ADJ.', 10.5);
      U.text(1041, 575, 'TOUCH / BRAKE', 9.5, DIM);
      U.knob(1041, 612, 21, { top: '#34373e' }, true);
      U.rect(982, 670, 1098, 714, '#0b0c0f', 8);
      U.text(1014, 682, 'VINYL', 11, BLUE, 'center', 700);
      U.text(1014, 701, 'CDJ', 11, YELLOW, 'center', 700);
      U.btn(1072, 692, 44, 36, { c: '#24262c', label: 'JOG MODE' });
      U.text(1041, 744, '⌐ INST. DOUBLES', 10.5);
      U.frame(981, 755, 1099, 862, '#43464e', 1.6, 7);
      U.btn(1008, 786, 46, 38, { c: '#202228', label: 'BEAT SYNC' });
      U.btn(1072, 786, 46, 38, { c: '#202228', label: 'MASTER', fg: AMBER });
      U.btn(1041, 838, 66, 26, { c: '#202228', label: 'KEY SYNC', fg: BLUE });
      U.text(1041, 908, 'TEMPO', 11);
      U.text(1041, 921, '±6 / ±10 / ±16 / WIDE', 8.5, DIM);
      U.button(1041, 944, 13, { col: 0x24262c });
      U.text(1041, 985, 'MASTER', 11);
      U.text(1041, 998, 'TEMPO', 11);
      U.button(1041, 1021, 13, { col: 0x24262c, icon: '●', fg: RED });
      // tempo slider
      U.rect(1005, 1062, 1079, 1470, '#08090b', 10);
      U.frame(1007, 1064, 1077, 1468, '#3b3e45', 1.6, 9);
      for (let i = 0; i <= 40; i++) {
        const py = 1100 + i * 8.25, w = i % 5 ? 14 : 22;
        U.line(1041 - w - 6, py, 1041 - 6, py, '#8d929b', 0.9);
        U.line(1047, py, 1047 + w, py, '#8d929b', 0.9);
      }
      U.fader(1041, 1096, 340, { cl: at.l(62), cw: at.l(56), ch: 11, cap: '#3c3f46', line: '#eef0f4', pos: 0.5, tick: 'rgba(0,0,0,0)' });
      U.text(994, 1104, '−', 15);
      U.text(994, 1425, '+', 14);
      for (let i = 0; i < 30; i++) U.dot(994, 1122 + i * 10, 1.3, '#9aa0aa');
      U.text(980, 1266, '0', 11);
      U.text(1041, 1450, 'TEMPO', 11);
      U.button(940, 1265, 18, { col: 0x202228, h: 4 });
      U.text(940, 1299, 'TEMPO', 10);
      U.text(940, 1312, 'RESET', 10);
      U.rect(970, 1262, 988, 1269, GREEN, 2);
      // the wheel
      U.part('jog', 598, 1066, { r: at.l(350), style: 'cdj3000' });
      U.arc(598, 1066, 376, PI * 0.66, PI * 0.8);
      U.arc(598, 1066, 376, PI * 0.2, PI * 0.34);
      U.text(338, 1335, '−', 14);
      U.text(338, 1354, 'REV', 11);
      U.text(862, 1335, '+', 14);
      U.text(862, 1354, 'FWD', 11);
      U.text(1102, 1489, 'CDJ-3000', 18, '#f4f5f8', 'right', 700);
      U.text(1003, 1489, 'MULTI PLAYER', 11, DIM, 'right');
      // moulded seams
      U.line(232, 570, 968, 570, '#000', 3);
      U.line(280, 1500, 920, 1500, 'rgba(255,255,255,0.12)', 2);
    }, lod);

    const hx = (px) => (px - 74) / 3.2, hy = (py) => (py - 73) / 3.2;
    hood(G, D, W, hx(236), hx(964), hy(565), 97, 118, 'cdj3000h', (P) => {
      P.surface('#0d0e12');
      const U = pen(P, frame(236, 73, 3.2));
      U.rect(234, 76, 966, 104, '#060709', 6);
      U.rect(550, 76, 650, 80, BLUE);
      U.text(889, 118, '━ UTILITY', 10);
      [['SOURCE', INK], ['BROWSE', BLUE], ['TAG LIST', BLUE], ['PLAY LIST', BLUE], ['SEARCH', BLUE], ['MENU', INK]].forEach(([t, col], i) => U.btn(310 + i * 116, 141, 94, 24, { c: '#1a1c22', label: t, fg: col }));
      U.rect(238, 166, 964, 556, '#030406', 14);
      P.screen(U.x(284), U.y(184), U.l(632), U.l(350), { bezel: U.l(12), raise: 1.6, page: 'cdj3000', ppm: 4.5, frame: '#05060a' });
    }, lod);
  });

  /* ------------------------------------------------------- CDJ-2000NXS2 */

  unit('cdj2000nxs2', 320, 414.4, 113.2, (G, lod) => {
    const W = 320, D = 414.4, TOP = 80;
    playerBody(G, W, D, TOP);
    const at = frame(2, 2, 3.55, 2.5, 2.5);
    panel(G, 'cdj2000', W - 5, 0, D / 2 - 2.5, TOP + 0.6, -D / 2 + 2.5, TOP + 0.6, (P) => {
      brushed(P, '#1b1c20');
      const U = pen(P, at);
      // the darker middle section
      U.rect(160, 70, 980, 1460, '#101114', 6);
      U.rect(20, 84, 92, 150, '#cfd2d8', 6);
      U.rect(26, 90, 86, 144, '#0a0b0d', 3);
      U.text(55, 164, '5V ⎓ 2.1A', 11, DIM);
      U.text(121, 126, 'USB', 11);
      U.text(121, 140, 'STOP', 11);
      U.button(121, 167, 16, { col: 0x2a2c31 });
      U.rect(20, 219, 145, 291, '#08090b', 10);
      U.rect(40, 280, 125, 286, '#dfe6f0', 2);
      U.text(96, 309, 'SD', 12);
      U.text(83, 359, 'HOT  CUE', 12);
      [['A', 'E', '#ff453a', 391], ['B', 'F', '#29d3e6', 480], ['C', 'G', '#ffe14a', 569], ['D', 'H', '#2f8fff', 658]].forEach(([a, b, col, py]) => {
        U.key(82, py, 76, 42, { th: 3 });
        U.text(31, py, a, 11);
        U.text(134, py, b, 11);
        U.frame(48, py - 17, 116, py + 17, col, 3, 3);
        U.part('key', 82, py, { w: at.l(64), h: at.l(32), th: 3.6, lit: col, col: 0x17181c });
      });
      [32, 133].forEach((px) => U.line(px, 415, px, 640));
      U.text(84, 714, '• CALL / DELETE', 10);
      U.rect(16, 728, 148, 766, '#0b0c0f', 19);
      U.button(36, 746, 15, { col: 0x23262d, icon: '●', fg: BLUE });
      U.part('nub', 82, 746, { w: at.l(22), h: at.l(30), th: 4 });
      U.button(128, 746, 15, { col: 0x23262d, icon: '●', fg: BLUE });
      U.text(83, 778, 'BANK', 11);
      U.text(84, 806, 'DIRECTION', 11);
      U.rect(32, 819, 93, 887, '#07080a', 6);
      U.part('nub', 62, 849, { w: at.l(46), h: at.l(26), th: 6 });
      U.text(130, 823, 'SLIP', 10);
      U.text(130, 836, 'REV', 10);
      U.text(130, 854, 'FWD', 10);
      U.rect(110, 869, 149, 887, RED, 2);
      U.text(130, 878, 'REV', 10, '#fff', 'center', 700);
      [[944, 985, 'prev', 'next', 'TRACK SEARCH'], [1039, 1080, 'rew', 'ff', 'SEARCH']].forEach(([ty, by, a, b, name]) => {
        U.text(83, ty, name, 11);
        U.button(46, by, 26, { col: 0x24262c, icon: a, fg: AMBER });
        U.button(117, by, 26, { col: 0x24262c, icon: b, fg: AMBER });
      });
      U.button(81, 1217, 56, { col: 0xb6bac1, lit: 0xff7a1a, h: 5, icon: 'CUE', fg: '#17181a' });
      U.text(82, 1305, 'PLAY / PAUSE', 11);
      U.button(81, 1380, 56, { col: 0xb6bac1, lit: 0x16c947, h: 5, icon: 'play', fg: '#17181a' });
      // under the screen: loop controls
      U.text(209, 513, 'IN/CUE', 11);
      U.text(300, 513, 'OUT', 11);
      U.text(409, 513, 'RELOOP/EXIT', 11);
      U.button(209, 551, 27, { col: 0xff8d33, glow: 0.55, h: 4.5 });
      U.button(300, 551, 27, { col: 0xff8d33, glow: 0.55, h: 4.5 });
      U.button(409, 551, 25, { col: 0x17181b, h: 4.5, icon: '●', fg: AMBER });
      U.text(357, 536, 'LOOP', 11);
      [[209, 'IN ADJUST'], [300, 'OUT ADJUST']].forEach(([px, t]) => {
        U.rect(px - 36, 587, px + 36, 601, '#cfd2d8', 4);
        U.text(px, 594, t, 9.5, '#111', 'center', 700);
      });
      U.text(209, 613, '• 4 / ━ 8BEAT', 10);
      U.button(209, 640, 19, { col: 0x202228, h: 4 });
      U.rect(171, 664, 249, 678, '#cfd2d8', 4);
      U.text(210, 671, 'LOOP CUTTER', 9.5, '#111', 'center', 700);
      U.text(209, 688, 'SLIP', 11);
      U.button(209, 710, 14, { col: 0x202228, icon: '●', fg: RED });
      U.text(770, 516, 'CUE/LOOP', 11);
      U.text(770, 533, 'CALL', 11);
      U.button(737, 551, 14, { col: 0x1b1d22, icon: 'back', fg: AMBER, h: 3.5 });
      U.button(803, 551, 14, { col: 0x1b1d22, icon: 'fwd', fg: AMBER, h: 3.5 });
      U.text(737, 580, '1/2X', 10);
      U.rect(755, 573, 790, 587, '#cfd2d8', 4);
      U.text(772, 580, 'LOOP', 9.5, '#111', 'center', 700);
      U.text(803, 580, '2X', 10);
      U.text(879, 516, 'DELETE', 11);
      U.button(879, 551, 22, { col: 0x202228, h: 5 });
      U.text(943, 516, 'MEMORY', 11);
      U.button(943, 551, 15, { col: 0x202228, h: 3.5 });
      U.text(893, 604, 'JOG ADJUST', 11);
      U.knob(893, 650, 24, { top: '#6b6f77' }, true);
      U.text(859, 682, 'LIGHT', 8);
      U.text(930, 682, 'HEAVY', 8);
      // right hand column
      U.text(1030, 80, '⏻', 15);
      U.text(1056, 108, 'STANDBY', 9.5);
      U.dot(1058, 119, 3, RED);
      U.text(1056, 141, 'DISC EJECT', 11);
      U.button(1057, 192, 33, { col: 0x1b1d22, h: 5, icon: 'eject', fg: YELLOW });
      U.text(1056, 353, 'VINYL', 11);
      U.text(1056, 366, 'SPEED ADJUST', 11);
      U.text(1056, 388, 'TOUCH / BRAKE', 9.5);
      U.knob(1056, 427, 23, { top: '#44474e' }, true);
      U.text(1056, 486, 'RELEASE / START', 9.5);
      U.knob(1056, 525, 23, { top: '#44474e' }, true);
      U.rect(990, 594, 1125, 651, '#0b0c0f', 7);
      U.btn(1020, 609, 48, 18, { c: '#3550d8', lit: true, label: 'VINYL', fg: '#fff' });
      U.btn(1020, 636, 48, 18, { c: '#b8e035', lit: true, label: 'CDJ', fg: '#111' });
      U.btn(1086, 621, 48, 40, { c: '#24262c', label: 'JOG MODE' });
      U.text(1057, 679, 'BEAT SYNC', 11);
      U.text(1064, 697, '⌐ INST. DOUBLES', 9.5);
      U.button(1021, 737, 23, { col: 0x24262c, icon: 'SYNC', fg: '#f4f4f4' });
      U.button(1093, 737, 23, { col: 0x24262c, icon: 'MSTR', fg: AMBER });
      U.text(1057, 781, 'TEMPO', 11);
      U.text(1055, 795, '±6 / ±10 / ±16 / WIDE', 8.5, DIM);
      U.button(1057, 823, 14, { col: 0x24262c });
      U.text(1057, 867, 'MASTER', 11);
      U.text(1057, 881, 'TEMPO', 11);
      U.button(1057, 908, 14, { col: 0x24262c, icon: '●', fg: RED });
      U.rect(1022, 952, 1093, 1390, '#08090b', 10);
      U.frame(1024, 954, 1091, 1388, '#3b3e45', 1.6, 9);
      for (let i = 0; i <= 44; i++) {
        const py = 990 + i * 7.9, w = i % 5 ? 13 : 20;
        U.line(1057 - w - 6, py, 1051, py, '#8d929b', 0.9);
        U.line(1063, py, 1063 + w, py, '#8d929b', 0.9);
      }
      U.fader(1057, 986, 360, { cl: at.l(60), cw: at.l(58), ch: 11, cap: '#3c3f46', line: '#eef0f4', pos: 0.5, tick: 'rgba(0,0,0,0)' });
      U.text(1007, 993, '−', 15);
      U.text(1007, 1350, '+', 14);
      for (let i = 0; i < 32; i++) U.dot(1007, 1012 + i * 10, 1.3, '#9aa0aa');
      U.text(1007, 1171, '0', 11);
      U.rect(985, 1168, 999, 1175, YELLOW, 2);
      U.text(1057, 1375, 'TEMPO', 11);
      U.button(943, 1171, 19, { col: 0x202228, h: 4 });
      U.text(943, 1204, 'TEMPO', 10);
      U.text(943, 1217, 'RESET', 10);
      U.part('jog', 569, 961, { r: at.l(380), style: 'nxs2' });
      U.arc(569, 961, 406, PI * 0.66, PI * 0.79);
      U.arc(569, 961, 406, PI * 0.21, PI * 0.34);
      U.text(285, 1268, '−', 14);
      U.text(285, 1283, 'REV', 11);
      U.text(854, 1268, '+', 14);
      U.text(854, 1283, 'FWD', 11);
      U.text(1056, 1417, 'MULTI PLAYER', 10, DIM);
      U.text(1056, 1436, 'CDJ-2000NXS2', 16, '#f4f5f8', 'center', 700);
      U.line(162, 492, 978, 492, '#000', 4);
    }, lod);

    const hx = (px) => (px - 2) / 3.55, hy = (py) => (py - 2) / 3.55;
    hood(G, D, W, hx(160), hx(978), hy(463), 93, 113, 'cdj2000h', (P) => {
      P.surface('#0e0f13');
      const U = pen(P, frame(160, 2, 3.55));
      // the lit source buttons down the left
      ['#cfd2d8', '#2f8fff', '#b8e035', '#b8e035', '#b8e035'].forEach((col, i) => {
        const py = 77 + i * 53;
        U.btn(220, py, 50, 26, { c: '#14161a', label: ['PC', 'LINK', 'USB', 'SD', 'DISC'][i], fg: col });
        U.frame(195, py - 13, 246, py + 13, col, 2, 3);
        if (i < 4) U.line(220, py + 15, 220, py + 38);
      });
      U.knob(222, 358, 13, { top: '#55585f' });
      U.text(186, 357, 'TIME', 10);
      U.text(186, 368, 'MODE', 10);
      U.text(258, 357, 'AUTO', 10);
      U.text(258, 368, 'CUE', 10);
      U.button(222, 422, 13, { col: 0x202228, icon: '●', fg: RED });
      U.text(222, 446, 'QUANTIZE', 10.5);
      [['SEARCH', 379], ['', 506], ['LINK INFO', 634], ['UTILITY', 761]].forEach(([t, px]) => t && U.text(px, 49, '━ ' + t, 11));
      [['BROWSE', 379], ['TAG LIST', 506], ['INFO', 634], ['MENU', 761]].forEach(([t, px]) => {
        U.btn(px, 77, 102, 26, { c: '#14161a', label: t, fg: '#eef2d0' });
        U.frame(px - 51, 64, px + 51, 90, YELLOW, 2, 3);
      });
      U.text(875, 96, 'BACK', 10);
      U.text(940, 90, 'TAG TRACK', 9);
      U.text(940, 101, '/ REMOVE', 9);
      U.rect(283, 115, 858, 462, '#030406', 12);
      P.screen(U.x(299), U.y(143), U.l(542), U.l(293), { bezel: U.l(12), raise: 1.6, page: 'nxs2', ppm: 4.5, frame: '#05060a' });
      U.rect(866, 118, 972, 348, '#08090b', 26);
      U.dot(919, 232, 64, '#0d0e11');
      U.btn(893, 143, 40, 44, { c: '#23252b' });
      U.btn(946, 143, 44, 44, { c: '#23252b' });
      U.btn(893, 322, 40, 44, { c: '#23252b' });
      U.btn(946, 322, 44, 44, { c: '#23252b' });
      U.part('dial', 919, 232, { r: U.l(38), h: 16, cap: 0xc9ccd2, top: 0x24262b });
      U.text(897, 357, '• TRACK FILTER', 9);
      U.text(897, 368, '━ EDIT', 9);
      U.text(949, 357, 'SHORT', 9);
      U.text(949, 368, 'CUT', 9);
      U.text(917, 430, 'MP3/AAC/WAV', 10, INK, 'center', 700);
      U.text(917, 443, 'AIFF/FLAC/ALAC', 10, INK, 'center', 700);
    }, lod);
  });
})();
