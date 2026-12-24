/*
 * The X32, Midas M32 and Wing surfaces, traced from the makers' dimension
 * drawings, manuals and straight-on product pictures (see consoles.js). Control
 * positions are written in the pixels of the drawing they were read from, then
 * scaled to the published size. The artwork is original and carries no logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { specs, channel, dca } = kit;
  const PI = Math.PI;

  /* ------------------------------------------------------------ helpers */

  const LINE = 'rgba(228,232,240,0.36)';
  const lit = (P, p) => P.r() < p;
  // a frame in drawing pixels: (x0, y0) is the desk's back left corner
  const traced = (x0, y0, sx, sy, draw) => (P) => P.plan(-x0 * sx, -y0 * sy, sx, sy, draw);

  // a rubber key centred on x, y; on = the colour it glows
  const key = (P, x, y, w, h, on, off = '#85898f', label, fg) => P.btn(x, y, w, h, { c: on || off, lit: !!on, dim: 0, label, fg });
  // an encoder, its ring of lamps printed round it
  const enc = (P, x, y, r, o = {}) => P.knob(x, y, r, { body: o.body || '#111214', top: o.top || '#34373d', ptr: '#f2f4f7', h: r * 1.7, scale: o.scale !== false, ring: o.ring, collar: o.collar });
  // a fader over its printed slot, cap y0..y1 is the travel of the slot
  const fader = (P, x, y0, y1, o) => P.fader(x, y0, y1 - y0, { cap: o.cap, line: o.line, cw: o.cw, cl: o.cl, ch: o.cl * 0.46, tick: o.tick, pos: o.pos });
  const box = (P, x0, y0, x1, y1, col, title, size = 9, tcol = '#e8ebf0') => {
    if (col) P.rect(x0, y0, x1 - x0, y1 - y0, col, 6);
    P.frame(x0, y0, x1 - x0, y1 - y0, LINE, 1, 6);
    if (title) P.text((x0 + x1) / 2, y0 + size * 0.95, title, size, tcol, 'center', 700);
  };
  const vents = (P, x0, y0, x1, y1) => {
    for (let y = y0, row = 0; y < y1; y += 7.6, row++) for (let x = x0 + (row % 2) * 3.8; x < x1; x += 7.6) P.dot(x, y, 2.4, '#08090b');
  };
  const screws = (P, list, r = 4) => list.forEach(([x, y]) => P.screw(x, y, r));
  const xlr = (P, x, y, r) => {
    P.dot(x, y, r, '#c3c8cf');
    P.dot(x, y, r * 0.72, '#15161a');
    [[0, -0.34], [-0.3, 0.2], [0.3, 0.2]].forEach(([a, b]) => P.dot(x + a * r, y + b * r, r * 0.12, '#b9bec6'));
  };
  const usb = (P, x, y, w = 20, h = 9) => {
    P.rect(x - w / 2, y - h / 2, w, h, '#0b0c0e', 2);
    P.rect(x - w / 2 + 3, y - h / 2 + 2.5, w - 6, h - 5, '#c8ccd2', 1);
  };
  const words = (P, list) => list.forEach(([x, y, s, size, col]) => P.text(x, y, s, size || 8, col || '#d7dae0', 'center', 700));

  /* ------------------------------------------- X32, X32 Compact, Producer */

  const X32 = { body: '#232427', surface: '#4a4b4f', plate: '#2a2b2e', cheek: '#141517', text: '#eef0f3', dim: '#c0c4ca', accent: '#ff9b1f' };
  const BOX = '#2b2c30', STRIP_A = '#3a3b3f', STRIP_B = '#55565b';
  const CAP = { cap: '#dfe2e7', line: '#2b2e34' };
  const GRN = '#3ee487', AMB = '#ffb52e', RED = '#ff5148', YEL = '#ffd23a';
  const SCRIB = '#2458d8';
  const DCA_BG = ['#5a3cc0', '#5a3cc0', '#23a35a', '#2a62d8', '#23a35a', '#23a35a', '#2a62d8', '#2a62d8'];

  // one input or group strip of the X32 family
  function x32Strip(P, x, k, y) {
    const { sel, meter, solo, mute, lcd, f0, f1, capW, capL, w, kw, kh } = y;
    key(P, x, sel, kw, kh, lit(P, 0.18) && GRN);
    P.meter(x - 8, meter[0], 8, meter[1] - meter[0], { segs: 9 });
    for (let i = 0; i < 4; i++) P.rect(x + 4, meter[0] + 2 + i * ((meter[1] - meter[0]) / 4.3), 9, 2.2, 'rgba(232,236,242,0.55)');
    key(P, x, solo, kw, kh, lit(P, 0.14) && AMB);
    if (lcd) P.lcd(x - w / 2, lcd[0], w, lcd[1] - lcd[0], { bg: k.bg, name: k.name, num: k.num, fg: '#ffffff' });
    key(P, x, mute, kw, kh, lit(P, 0.14) && RED);
    fader(P, x, f0, f1, { ...CAP, cw: capW, cl: capL });
  }

  // the three meter columns beside the X32 screen
  function mainMeters(P, x, y0, y1, gap) {
    [0, 1, 1.8].forEach((i, n) => {
      P.meter(x + i * gap, y0, 8, y1 - y0, { segs: 18 });
      P.text(x + i * gap + 4, y1 + 9, ['M/C', 'L', 'R'][n], 6.5, '#cfd3da');
    });
  }
  const PAGES = ['HOME', 'METERS', 'ROUTING', 'SETUP', 'LIBRARY', 'EFFECTS', 'MUTE GRP', 'UTILITY'];
  const PAGE_LIT = { HOME: GRN, METERS: AMB, 'MUTE GRP': RED, UTILITY: GRN };

  /* ---------- X32 ---------- */

  const x32A = Array.from({ length: 16 }, (_, i) => 144.7 + i * 33.85);
  const x32B = Array.from({ length: 8 }, (_, i) => 727 + i * 33.85);
  const X32Y = { sel: 318.5, meter: [335, 381], solo: 396, lcd: [413.5, 434], mute: 456.5, f0: 494, f1: 648, capW: 19, capL: 33, w: 29, kw: 20, kh: 16 };

  function x32Draw(P) {
    vents(P, 139, 13, 578, 42);
    vents(P, 729, 13, 1168, 42);
    // the selected channel
    box(P, 108, 117, 276, 204, BOX, 'CONFIG / PREAMP', 8);
    box(P, 108, 208, 186, 292, BOX, 'GATE', 8);
    box(P, 189, 208, 276, 292, BOX, 'DYNAMICS', 8);
    box(P, 280, 117, 484, 292, BOX, 'EQUALIZER', 8);
    box(P, 488, 117, 587, 292, BOX, 'BUS SENDS', 8);
    box(P, 591, 117, 655, 292, BOX, 'MAIN BUS', 8);
    box(P, 578, 60, 660, 112, BOX, 'USB RECORDER', 7);
    P.text(310, 86, 'X32', 34, '#ffffff', 'center', 800);
    usb(P, 608, 75);
    P.dot(603, 100, 3.4, RED);
    key(P, 649, 96, 14, 11);
    enc(P, 139, 143, 10, { ring: AMB });
    enc(P, 231, 143, 10, { ring: AMB });
    P.meter(181, 126, 8, 40, { segs: 8 });
    [[122, null], [156, AMB]].forEach(([x, on]) => key(P, x, 180, 20, 15, on));
    key(P, 231, 180, 20, 15, AMB);
    key(P, 262, 188, 13, 11);
    // EQ: the curve selector and three encoders
    P.rect(294, 149, 13, 63, '#0c0d10', 2);
    [160, 180, 201].forEach((y) => P.line(297, y + 3, 304, y - 3, '#dfe3ea', 1.2));
    key(P, 323, 180, 20, 15, null);
    enc(P, 364, 141, 10, { ring: AMB });
    enc(P, 398, 196, 10, { ring: AMB });
    enc(P, 340, 233, 10, { ring: AMB });
    key(P, 340, 272, 20, 15, AMB);
    [157, 188, 219, 250].forEach((y, i) => key(P, 449, y, 20, 15, i === 0 && AMB));
    key(P, 475, 280, 13, 11);
    // gate and compressor
    enc(P, 139, 233, 10, { ring: AMB });
    enc(P, 231, 233, 10, { ring: AMB });
    P.meter(181, 215, 8, 40, { segs: 8 });
    [139, 231].forEach((x) => key(P, x, 272, 20, 15, null));
    [171, 262].forEach((x) => key(P, x, 279, 13, 11));
    // bus sends and the main bus
    [141, 184, 226, 270].forEach((y) => enc(P, 517, y, 9, { ring: AMB }));
    [157, 188, 219, 250].forEach((y, i) => key(P, 561, y, 20, 15, i === 2 && AMB));
    key(P, 578, 280, 13, 11);
    enc(P, 628, 141, 10, { ring: AMB });
    enc(P, 628, 232, 10, { ring: AMB });
    key(P, 628, 181, 20, 15, null);
    key(P, 628, 263, 20, 15, AMB);
    key(P, 649, 280, 13, 11);
    // monitor and talkback
    box(P, 1090, 60, 1144, 292, BOX, 'MONITOR', 7.5);
    box(P, 1158, 60, 1214, 292, BOX, 'TALKBACK', 7.5);
    [131, 186].forEach((y) => enc(P, 1113, y, 8.5, { scale: false }));
    key(P, 1113, 232, 21, 16, AMB);
    key(P, 1113, 264, 21, 16);
    key(P, 1136, 280, 13, 11);
    xlr(P, 1185, 81, 14);
    xlr(P, 1185, 129, 15);
    enc(P, 1185, 186, 8.5, { scale: false });
    [232, 263].forEach((y) => key(P, 1185, y, 21, 16));
    key(P, 1207, 280, 13, 11);
    words(P, [[1185, 101, 'LAMP', 6], [1185, 150, 'EXT MIC', 6], [1113, 147, 'LEVEL', 6], [1113, 202, 'PHONES', 6], [1185, 202, 'TALK', 6], [1113, 247, 'MONO', 6], [1185, 247, 'TALK A', 6], [628, 196, 'MONO', 6]]);
    // the fader bays: sixteen inputs, eight groups and the main
    x32A.forEach((x, i) => P.rect(x - 16.4, 306, 32.8, 350, i % 2 ? STRIP_A : STRIP_B, 9));
    x32B.forEach((x, i) => P.rect(x - 16.4, 306, 32.8, 350, i % 2 ? STRIP_A : STRIP_B, 9));
    P.rect(992, 306, 33, 350, STRIP_A, 9);
    x32A.forEach((x, i) => x32Strip(P, x, { bg: SCRIB, name: channel(i).name, num: i + 1 }, X32Y));
    x32B.forEach((x, i) => x32Strip(P, x, { bg: DCA_BG[i], name: 'DCA ' + (i + 1) }, X32Y));
    key(P, 1008.5, 318.5, 20, 16);
    P.dot(1006, 340, 3, '#5b1b17');
    key(P, 1008.5, 368, 20, 16);
    key(P, 1008.5, 396, 20, 16);
    P.lcd(994, 413.5, 29, 20.5, { bg: '#17a2c8', name: 'MAIN', fg: '#ffffff' });
    key(P, 1008.5, 456.5, 20, 16);
    fader(P, 1008.5, 494, 648, { ...CAP, cw: 19, cl: 33, pos: 0.66 });
    // layer keys
    [[110, 328], [110, 466], [110, 501], [110, 536], [110, 571], [693, 328], [693, 466], [693, 501], [693, 536], [693, 571]].forEach(([x, y], i) => key(P, x, y, 20, 17, (i === 0 || i === 5) && GRN));
    words(P, [[110, 343, 'CH 1-16', 6], [110, 481, 'CH 17-32', 6], [110, 516, 'AUX / FX', 6], [110, 551, 'BUS MST', 6], [693, 343, 'DCA 1-8', 6], [693, 481, 'BUS 1-8', 6], [693, 516, 'BUS 9-16', 6], [693, 551, 'MTX', 6]]);
    // scenes, assignable controls and mute groups
    box(P, 1040, 306, 1224, 345, BOX);
    box(P, 1040, 350, 1224, 548, BOX, 'ASSIGN', 8);
    box(P, 1040, 553, 1102, 660, BOX, 'MUTE GROUPS', 6);
    [1058.5, 1090.5].forEach((x) => key(P, x, 328.5, 15, 11));
    [1126, 1170.5].forEach((x) => key(P, x, 328.5, 21, 16));
    key(P, 1207, 341, 13, 10);
    [1059, 1103.5, 1148, 1193].forEach((x, i) => {
      enc(P, x, 384.5, 11, { ring: AMB });
      P.lcd(x - 15, 413.5, 30, 21, { bg: '#1f8d4f', name: 'FX' + (i + 1), fg: '#d9ffe8' });
      key(P, x, 456.5, 20, 16, i === 1 && AMB);
      key(P, x, 487.5, 20, 16, i > 0 && i < 3 && AMB);
    });
    [1081, 1126, 1170.5].forEach((x, i) => key(P, x, 521.5, 14, 11, i === 0 && RED));
    key(P, 1207, 541, 13, 10);
    [1055.5, 1088.5].forEach((x) => [582.5, 613, 644.5].forEach((y, i) => key(P, x, y, 20, 16, x < 1070 && i === 1 && RED)));
    // the rubber wrist pad at the front right
    P.rect(1117, 553, 102, 212, '#141517', 12);
    for (let y = 566; y < 752; y += 7.4) for (let x = 1126; x < 1212; x += 7.4) P.dot(x, y, 1.7, '#3a3b40');
  }

  // the screen module, raised out of the back of the desk
  function x32Screen(P) {
    P.rect(670, 24, 408, 272, '#101113', 18);
    P.frame(672, 26, 404, 268, 'rgba(255,255,255,0.12)', 1.2, 17);
    P.screen(704, 84, 228, 132, { style: 'x32', page: 'x32home', bezel: 8, frame: '#050506', raise: 2 });
    mainMeters(P, 945, 94, 204, 19);
    PAGES.forEach((t, i) => key(P, 1026, 89 + i * 17.6, 37, 14, PAGE_LIT[t], '#54575e', t, PAGE_LIT[t] ? '#0b0c0e' : '#e6e9ee'));
    [728, 765, 802, 839, 875, 911].forEach((x) => enc(P, x, 247, 12, { scale: false }));
    [233, 254].forEach((y) => key(P, 977, y, 15, 17));
    [1014, 1038].forEach((x) => key(P, x, 244, 19, 15));
    [696, 701, 706].forEach((x) => P.dot(x, 278, 1.6, '#8a8e95'));
    words(P, [[977, 215, 'LAYER', 6], [1026, 228, 'PAGE', 6]]);
  }

  const x32 = (draw) => traced(4.8, 7.2, 900 / 1296, 527 / 758.6, draw);
  specs['b-x32'] = {
    W: 900, D: 528, H: 200, skin: X32,
    rest: { d: 23, h: 48, col: '#1d1e21' },
    front: [[43, 0], [23, 12]],
    deck: [[23, 46], [496, 167]],
    rear: [[516, 163], [527, 150], [528, 0]],
    rearD: 527, rearH: 150,
    cheek: { t: 42, col: '#1a1b1e', metal: 0.22, rough: 0.42, outline: [[40, 0], [8, 8], [0, 24], [4, 42], [20, 51], [495, 172], [516, 170], [527, 156], [528, 10], [518, 0]] },
    plan: x32(x32Draw),
    humps: [{ x0: (668 - 4.8) * (900 / 1296), x1: (1079 - 4.8) * (900 / 1296), top: [[328, 124], [333, 138], [481, 199], [502, 170]], col: '#1d1e22', surface: '#101113', edge: 6, plan: x32(x32Screen) }],
  };

  /* ---------- X32 Compact ---------- */

  const x32cA = [192.5, 237, 282, 327, 371.5, 416.5, 461, 506];
  const x32cB = [603, 647.5, 692.5, 737, 782, 826.5, 871.5, 916.5];
  const X32CY = { sel: 436.5, meter: [458, 517], solo: 539.5, lcd: [561.5, 589.5], mute: 619, f0: 670, f1: 872, capW: 24, capL: 50, w: 39, kw: 27, kh: 21 };

  function x32cDraw(P) {
    vents(P, 195, 30, 562, 68);
    vents(P, 692, 30, 1052, 68);
    box(P, 126, 108, 500, 170, BOX);
    box(P, 505, 100, 594, 170, BOX, 'USB', 8);
    box(P, 128, 172, 316, 296, BOX, 'CONFIG / PREAMP', 9);
    box(P, 128, 299, 222, 404, BOX, 'GATE', 9);
    box(P, 225, 299, 316, 404, BOX, 'DYNAMICS', 9);
    box(P, 320, 172, 505, 404, BOX, 'EQUALIZER', 9);
    box(P, 512, 172, 594, 404, BOX, 'BUS MIXES', 8);
    words(P, [[196, 96, 'X32', 26, '#ffffff'], [268, 99, 'COMPACT', 14, '#ffffff'], [169, 119, 'TALKBACK', 8], [342, 119, 'MONITOR', 8]]);
    [151, 187].forEach((x) => key(P, x, 137, 27, 21, null));
    [237, 342, 442].forEach((x) => enc(P, x, 130, 11, { scale: false }));
    key(P, 392, 137, 27, 21);
    usb(P, 532, 115, 30, 15);
    P.dot(525, 148, 4, AMB);
    [490, 575].forEach((x) => key(P, x, 146, 19, 15));
    key(P, 575, 196, 19, 15, GRN);
    enc(P, 169, 204, 14, { ring: AMB });
    enc(P, 264, 204, 14, { ring: AMB });
    P.meter(211, 175, 10, 56, { segs: 8 });
    key(P, 151, 259, 27, 21, AMB);
    [187, 246].forEach((x) => key(P, x, 259, 27, 21));
    key(P, 288, 268, 19, 15);
    P.rect(324, 213, 17, 82, '#0c0d10', 2);
    [227, 254, 281].forEach((y) => P.line(328, y + 4, 337, y - 4, '#dfe3ea', 1.4));
    enc(P, 392, 204, 14, { ring: AMB });
    enc(P, 414, 281, 14, { ring: AMB });
    enc(P, 363, 328, 14, { ring: AMB });
    [218, 259, 300, 342].forEach((y, i) => key(P, 477, y, 27, 21, i === 0 && AMB));
    key(P, 345, 384, 27, 21, AMB);
    key(P, 381, 384, 27, 21);
    key(P, 490, 392, 19, 15, GRN);
    enc(P, 551, 237, 14, { ring: AMB });
    enc(P, 551, 328, 14, { ring: AMB });
    key(P, 533, 283, 27, 21);
    key(P, 533, 384, 27, 21);
    key(P, 575, 392, 19, 15);
    enc(P, 169, 328, 14, { ring: AMB });
    enc(P, 264, 328, 14, { ring: AMB });
    P.meter(211, 300, 10, 56, { segs: 8 });
    key(P, 151, 384, 27, 21);
    key(P, 246, 384, 27, 21, AMB);
    [198, 288].forEach((x) => key(P, x, 393, 19, 15, x > 250 && GRN));
    x32cA.forEach((x, i) => P.rect(x - 21.6, 424, 43.2, 466, i % 2 ? STRIP_A : STRIP_B, 11));
    x32cB.forEach((x, i) => P.rect(x - 21.6, 424, 43.2, 466, i % 2 ? STRIP_A : STRIP_B, 11));
    P.rect(954, 424, 44, 466, STRIP_A, 11);
    x32cA.forEach((x, i) => x32Strip(P, x, { bg: SCRIB, name: channel(i).name, num: i + 1 }, X32CY));
    x32cB.forEach((x, i) => x32Strip(P, x, { bg: DCA_BG[i], name: 'DCA ' + (i + 1) }, X32CY));
    key(P, 976, 436.5, 27, 21, GRN);
    P.dot(973, 464, 3.6, '#5b1b17');
    key(P, 976, 502, 27, 21);
    key(P, 976, 539.5, 27, 21);
    P.lcd(956, 561.5, 40, 28, { bg: '#17a2c8', name: 'MAIN', fg: '#ffffff' });
    key(P, 976, 619, 27, 21);
    fader(P, 976, 670, 872, { ...CAP, cw: 24, cl: 50, pos: 0.66 });
    [460, 506.5, 553.5, 600, 647.5, 694, 740.5, 787.5].forEach((y, i) => key(P, 147.5, y, 26, 21, (i === 1 || i === 4) && GRN));
    [460, 553.5, 647.5, 694, 740.5, 787.5].forEach((y, i) => key(P, 558, y, 26, 21, i === 5 && AMB));
    words(P, [[147.5, 432, 'INPUTS', 8], [558, 432, 'DAW', 8], [558, 576, 'DCA 1-8', 8], [558, 670, 'BUS 1-8', 8], [558, 716, 'BUS 9-16', 8], [558, 763, 'MATRIX', 8]]);
    box(P, 1028, 424, 1116, 548, BOX, 'SCENES', 8);
    box(P, 1028, 565, 1116, 752, BOX, 'ASSIGN', 8);
    box(P, 1028, 775, 1116, 896, BOX, 'MUTE GROUPS', 7);
    key(P, 1047.5, 455, 29, 22, RED);
    key(P, 1091, 455, 29, 22);
    [1047.5, 1091].forEach((x) => key(P, x, 492, 19, 16));
    [591.5, 629, 666.5, 704].forEach((y, r) => [1047.5, 1091].forEach((x, i) => key(P, x, y, 29, 22, (r === 0 && GRN) || (r === 2 && i === 0 && RED))));
    [1105.5].forEach((x) => [535.5, 745].forEach((y) => key(P, x, y, 19, 15)));
    [801.5, 838.5, 876].forEach((y, r) => [1047.5, 1091].forEach((x, i) => key(P, x, y, 29, 22, r === 0 && i === 0 && RED)));
    screws(P, [[121, 116], [121, 259], [121, 396], [282, 412], [416, 412], [558, 412], [693, 412], [827, 412], [976, 412], [215, 646], [349, 646], [483, 646], [625, 646], [760, 646], [894, 646], [215, 930], [349, 930], [483, 930], [625, 930], [760, 930], [894, 930], [1130, 455], [1130, 646], [1130, 876], [121, 624], [121, 822], [558, 822]], 4.5);
  }

  function x32cScreen(P) {
    P.rect(603, 64, 542, 342, '#101113', 24);
    P.frame(606, 67, 536, 336, 'rgba(255,255,255,0.12)', 1.6, 22);
    P.screen(658, 132, 292, 154, { style: 'x32', page: 'x32home', bezel: 10, frame: '#050506', raise: 3 });
    mainMeters(P, 975, 142, 276, 18);
    PAGES.forEach((t, i) => key(P, 1075, 131 + i * 23.4, 46, 19, PAGE_LIT[t], '#54575e', t, PAGE_LIT[t] ? '#0b0c0e' : '#e6e9ee'));
    [682, 730, 778, 827, 875, 924].forEach((x) => enc(P, x, 347, 14, { scale: false }));
    [325, 352].forEach((y) => key(P, 1012, y, 20, 22));
    [1061, 1088].forEach((x) => key(P, x, 337, 24, 20));
    [630, 637, 644].forEach((x) => P.dot(x, 383, 2.2, '#8a8e95'));
    words(P, [[1012, 301, 'LAYER', 8], [1074, 315, 'PAGE', 8]]);
  }

  const x32c = (draw) => traced(22, 24, 625 / 1206, 510 / 978, draw);
  const feet = (us, ds, h) => us.flatMap((u) => ds.map((d) => ({ pts: [[u, d], [u + 42, d], [u + 42, d + 42], [u, d + 42]], y0: 0, y1: h + 6, bevel: 3, col: '#0d0e10' })));
  specs['b-x32c'] = {
    W: 625, D: 510, H: 215, skin: X32,
    front: [[34, 16], [6, 28], [0, 44], [5, 56]],
    deck: [[18, 61], [476, 180]],
    rear: [[497, 174], [510, 158], [510, 16]],
    rearD: 510, rearH: 150,
    cheek: { t: 30, col: '#1a1b1e', metal: 0.22, rough: 0.42, outline: [[36, 14], [6, 25], [0, 43], [6, 58], [18, 65], [476, 185], [498, 180], [510, 163], [510, 24], [500, 14]] },
    plan: x32c(x32cDraw),
    blocks: feet([28, 555], [46, 420], 16),
    humps: [{ x0: (603 - 22) * (625 / 1206), x1: (1145 - 22) * (625 / 1206), top: [[314, 137], [319, 150], [463, 214], [486, 182]], col: '#1d1e22', surface: '#101113', edge: 5, plan: x32c(x32cScreen) }],
  };

  /* ---------- X32 Producer ---------- */

  const x32pA = [155, 202, 248.5, 295.5, 342, 389, 436, 483];
  const x32pB = [589, 636, 682, 728.5, 775, 821.5, 868, 916];
  const X32PY = { sel: 509, meter: [534, 604], solo: 629, lcd: null, mute: 671, f0: 730, f1: 967, capW: 28, capL: 57, w: 0, kw: 31, kh: 25 };

  function x32pDraw(P) {
    vents(P, 82, 28, 1004, 58);
    box(P, 85, 72, 512, 170, BOX);
    box(P, 516, 92, 562, 320, BOX, 'USB', 9);
    box(P, 88, 175, 283, 322, BOX, 'CONFIG / PREAMP', 10);
    box(P, 88, 325, 182, 448, BOX, 'GATE', 10);
    box(P, 186, 325, 283, 448, BOX, 'DYNAMICS', 10);
    box(P, 288, 175, 505, 448, BOX, 'EQUALIZER', 10);
    box(P, 516, 325, 712, 448, BOX, 'MAIN BUS', 10);
    box(P, 718, 320, 1006, 448, BOX);
    words(P, [[190, 90, 'X32 PRODUCER', 24, '#ffffff'], [130, 118, 'TALKBACK', 9], [386, 118, 'MONITOR', 9], [985, 334, 'ASSIGN', 9]]);
    [108, 150].forEach((x, i) => key(P, x, 147, 31, 24, i === 1 && AMB));
    [237, 325, 438].forEach((x) => enc(P, x, 131, 13, { scale: false }));
    key(P, 382, 147, 31, 24, AMB);
    key(P, 488, 157, 22, 17);
    usb(P, 538, 130, 30, 16);
    P.dot(538, 157, 5, '#3b1512');
    [223, 297].forEach((y) => key(P, 538, y, 22, 17));
    enc(P, 129, 224, 16, { ring: AMB });
    enc(P, 236, 224, 16, { ring: AMB });
    P.meter(177, 197, 12, 60, { segs: 8 });
    [108, 150].forEach((x) => key(P, x, 287, 31, 24));
    key(P, 216, 287, 31, 24);
    key(P, 264, 297, 22, 17);
    P.rect(304, 233, 20, 94, '#0c0d10', 2);
    [249, 280, 311].forEach((y) => P.line(309, y + 4, 319, y - 4, '#dfe3ea', 1.6));
    enc(P, 382, 224, 16, { ring: AMB });
    enc(P, 407, 309, 16, { ring: AMB });
    enc(P, 349, 363, 16, { ring: AMB });
    [240, 287, 333.5, 380].forEach((y, i) => key(P, 479, y, 31, 24, i === 1 && AMB));
    [329, 370].forEach((x) => key(P, x, 427, 31, 24));
    key(P, 488, 437, 22, 17);
    enc(P, 129, 363, 16, { ring: AMB });
    enc(P, 236, 363, 16, { ring: AMB });
    P.meter(177, 332, 12, 62, { segs: 8 });
    key(P, 108, 427, 31, 24);
    key(P, 216, 427, 31, 24, AMB);
    [162, 264].forEach((x) => key(P, x, 437, 22, 17));
    enc(P, 557, 363, 16, { ring: AMB });
    enc(P, 666, 363, 16, { ring: AMB });
    key(P, 538, 427, 31, 24);
    key(P, 646, 427, 31, 24);
    key(P, 693, 437, 22, 17);
    [759, 884].forEach((x, q) =>
      [334, 368, 402.5, 437].forEach((y, i) => {
        P.rect(x + 15, y - 14, 84, 27, '#8d9297', 4);
        key(P, x, y, 22, 18, (i + q * 2) % 3 === 0 && AMB);
        P.text(x - 24, y, String(i + 1 + q * 4), 9, '#e8ebf0');
      }),
    );
    key(P, 992, 437, 22, 17);
    // the screen, flush in the raised back
    P.rect(570, 68, 440, 240, '#101113', 18);
    P.frame(573, 71, 434, 234, 'rgba(255,255,255,0.12)', 1.6, 16);
    P.screen(644, 103, 232, 135, { style: 'x32', page: 'x32home', bezel: 9, frame: '#050506', raise: 3 });
    mainMeters(P, 903, 106, 226, 16);
    ['HOME', 'METERS', 'ROUTING', 'LIBRARY', 'EFFECTS'].forEach((t, i) => key(P, 606, 117 + i * 26.7, 39, 19, PAGE_LIT[t], '#54575e', t, PAGE_LIT[t] ? '#0b0c0e' : '#e6e9ee'));
    ['SETUP', 'MONITOR', 'SCENES', 'MUTE GRP', 'UTILITY'].forEach((t, i) => key(P, 973, 117 + i * 26.7, 39, 19, PAGE_LIT[t], '#54575e', t, PAGE_LIT[t] ? '#0b0c0e' : '#e6e9ee'));
    [623, 678, 733, 788, 843, 898].forEach((x) => enc(P, x, 280, 16, { scale: false }));
    P.rect(930, 250, 62, 44, '#0c0d10', 9);
    [[961, 259], [961, 285], [943, 272], [979, 272]].forEach(([x, y]) => key(P, x, y, 15, 12));
    // the fader bays
    x32pA.forEach((x, i) => P.rect(x - 22.4, 494, 44.8, 494, i % 2 ? STRIP_A : STRIP_B, 11));
    x32pB.forEach((x, i) => P.rect(x - 22.4, 494, 44.8, 494, i % 2 ? STRIP_A : STRIP_B, 11));
    P.rect(954, 494, 47, 494, STRIP_A, 11);
    x32pA.forEach((x, i) => {
      x32Strip(P, x, {}, X32PY);
      P.text(x, 980, String(i + 1), 10, '#cfd3da');
    });
    x32pB.forEach((x, i) => {
      x32Strip(P, x, {}, X32PY);
      P.text(x, 980, String(i + 1), 10, '#cfd3da');
    });
    key(P, 977, 509, 31, 25, GRN);
    P.dot(974, 540, 4, '#5b1b17');
    key(P, 977, 584, 31, 25);
    key(P, 977, 629, 31, 25);
    key(P, 977, 671, 31, 25);
    fader(P, 977, 730, 967, { ...CAP, cw: 28, cl: 57, pos: 0.66 });
    [536, 590.5, 645, 700, 754, 808.5, 863, 917].forEach((y, i) => key(P, 106, y, 30, 24, (i === 2 || i === 6) && GRN));
    [536, 645, 754, 809, 863, 918].forEach((y, i) => key(P, 539, y, 30, 24, i === 3 && AMB));
    words(P, [[106, 506, 'INPUTS', 9], [539, 506, 'DAW', 9], [539, 676, 'DCA 1-8', 9], [539, 786, 'BUS 1-8', 9], [539, 894, 'MATRIX', 9], [977, 980, 'MAIN', 10]]);
    screws(P, [[96, 120], [353, 114], [96, 258], [407, 263], [557, 263], [612, 362], [799, 350], [991, 350], [96, 462], [272, 481], [348, 462], [460, 481], [561, 462], [752, 481], [800, 462], [944, 481], [1007, 462], [178, 1035], [318, 1035], [458, 1035], [612, 1035], [752, 1035], [893, 1035], [178, 702], [318, 702], [458, 702], [612, 702], [752, 702], [893, 702]], 5);
  }

  specs['b-x32p'] = {
    W: 490, D: 506, H: 163, skin: { ...X32, surface: '#55565a' },
    front: [[50, 0], [44, 14], [8, 20], [0, 32], [3, 45]],
    deck: [[12, 48], [302, 109], [479, 155]],
    rear: [[498, 150], [506, 132], [506, 6]],
    rearD: 506, rearH: 125,
    cheek: { t: 25, col: '#1a1b1e', metal: 0.22, rough: 0.42, outline: [[52, 0], [8, 13], [0, 31], [2, 47], [12, 53], [302, 113], [479, 160], [498, 156], [506, 140], [506, 4], [498, 0]] },
    plan: traced(18, 22, 490 / 1056, 506 / 1100, x32pDraw),
  };

  /* ---------------------------------------------------------- Midas M32 */

  const M32 = { body: '#1d1e22', surface: '#232428', plate: '#2a2c31', cheek: '#141518', text: '#eef1f5', dim: '#a9afb9', accent: '#6fa8ff' };
  const SEL = '#6fa8ff', SOLO = '#ffe35a', MUTE = '#ff9b96', WARM = '#ffc39a';
  const MCAP = { cap: '#c4c9d1', line: '#14161a', tick: 'rgba(240,243,248,0.55)' };
  const grey = '#9a9ea7';
  const silverKnob = (P, x, y, r, ring) => enc(P, x, y, r, { body: '#1b1d22', top: '#aab2be', ring: ring || '#ffd23a', scale: true });
  const round = (P, x, y, r, on) => P.btn(x, y, r * 2, r * 2, { c: on || grey, lit: !!on, round: true, dim: 0 });
  const pill = (P, x, y, w, h, on, off = '#b0aca4', label) => P.btn(x, y, w, h, { c: on || off, lit: !!on, dim: 0, label, fg: '#1b1c20' });
  const frameBox = (P, x0, y0, x1, y1, title, size) => box(P, x0, y0, x1, y1, null, title, size);

  const m32A = [192, 243.5, 295, 347, 398.5, 450, 501.5, 553];
  const m32B = [630, 681.5, 733, 784, 835.5, 887, 938.5, 990];
  const m32C = [1102, 1153.5, 1205, 1256.5, 1308, 1359.5, 1411, 1462.5];

  function m32Strip(P, x, name, col) {
    P.frame(x - 24.5, 572, 49, 170, 'rgba(228,232,240,0.3)', 1, 7);
    P.frame(x - 24.5, 824, 49, 344, 'rgba(228,232,240,0.3)', 1, 7);
    round(P, x, 590, 15, lit(P, 0.1) && SEL);
    P.meter(x - 11, 624, 7, 66, { segs: 8 });
    for (let i = 0; i < 4; i++) P.rect(x + 2, 628 + i * 15, 10, 2.4, 'rgba(232,236,242,0.5)');
    pill(P, x, 718, 30, 24, lit(P, 0.6) && SOLO, '#c9c5a8');
    P.lcd(x - 23, 754, 46, 54, { bg: col, name, fg: '#dff1ff' });
    pill(P, x, 842, 30, 24, lit(P, 0.55) && MUTE, '#b79593');
    fader(P, x, 920, 1160, { ...MCAP, cw: 26, cl: 60 });
  }

  function m32Draw(P) {
    // the raised bridge: preamp, dynamics, EQ, sends
    frameBox(P, 126, 272, 432, 390, 'CONFIG / PREAMP', 9);
    frameBox(P, 126, 394, 246, 500, 'GATE', 9);
    frameBox(P, 250, 394, 432, 500, 'DYNAMICS', 9);
    frameBox(P, 436, 272, 660, 500, 'EQUALISER', 9);
    frameBox(P, 668, 272, 852, 500, 'BUS SENDS', 9);
    frameBox(P, 856, 272, 1024, 336, 'RECORDER', 9);
    frameBox(P, 856, 340, 1024, 500, 'MAIN BUS', 9);
    frameBox(P, 1648, 272, 1764, 500, 'MONITOR', 9);
    frameBox(P, 1772, 272, 1892, 500, 'TALKBACK', 9);
    silverKnob(P, 186, 314, 15);
    silverKnob(P, 328, 314, 15);
    P.meter(252, 308, 10, 42, { segs: 8 });
    pill(P, 160, 351, 30, 17, MUTE);
    pill(P, 211, 351, 30, 17, WARM);
    pill(P, 328, 351, 30, 17, WARM);
    round(P, 372, 368, 13);
    silverKnob(P, 186, 421, 15);
    silverKnob(P, 328, 421, 15);
    P.meter(252, 418, 10, 42, { segs: 8 });
    [186, 328].forEach((x) => pill(P, x, 461, 30, 17, WARM));
    [231, 373].forEach((x) => round(P, x, 478, 13));
    P.rect(442, 331, 18, 64, '#0c0d10', 2);
    [342, 362, 383].forEach((y) => P.line(446, y + 4, 456, y - 4, '#e3c25a', 1.4));
    pill(P, 451, 438, 30, 17, WARM);
    [312, 366, 420].forEach((y) => silverKnob(P, 520, y, 15));
    pill(P, 520, 461, 30, 17, WARM);
    [343, 375, 407, 438].forEach((y, i) => pill(P, 617, y, 30, 17, i === 1 && WARM));
    round(P, 617, 478, 13);
    [312, 366, 420, 473].forEach((y) => silverKnob(P, 711, y, 15));
    [343, 375, 407, 438].forEach((y, i) => pill(P, 804, y, 30, 17, i === 1 && WARM));
    round(P, 803, 478, 13);
    usb(P, 898, 297, 34, 13);
    P.dot(898, 314, 4, '#3b2a12');
    round(P, 991, 312, 13);
    [368, 421].forEach((y) => silverKnob(P, 898, y, 15));
    [376, 430].forEach((y) => pill(P, 991, y, 30, 17, y < 400 && WARM));
    round(P, 991, 478, 13);
    // screen module
    P.rect(1035, 279, 576, 222, '#0f1013', 10);
    P.frame(1037, 281, 572, 218, 'rgba(255,255,255,0.14)', 1.4, 9);
    P.screen(1068, 312, 340, 126, { style: 'x32', page: 'rta', bezel: 7, frame: '#050506', raise: 2 });
    [1432, 1458, 1482].forEach((x) => P.meter(x, 314, 10, 118, { segs: 16 }));
    PAGES.forEach((t, i) => key(P, 1561, 310 + i * 23.3, 52, 18, t === 'HOME' ? AMB : t === 'MUTE GRP' ? RED : null, '#4a4d55', t, t === 'HOME' || t === 'MUTE GRP' ? '#0b0c0e' : '#e6e9ee'));
    [1101, 1156, 1212, 1267, 1323, 1379].forEach((x) => silverKnob(P, x, 480, 14, '#e8ebf0'));
    P.rect(1435, 456, 76, 36, '#08090b', 10);
    [[1473, 464], [1473, 485], [1448, 474], [1497, 474]].forEach(([x, y]) => key(P, x, y, 15, 9));
    P.dot(1062, 482, 7, '#8a8e95');
    P.text(1322, 294, 'M32', 17, '#e9edf2', 'center', 800);
    // monitor and talkback
    [333, 388].forEach((y) => silverKnob(P, 1689, y, 14, '#e8ebf0'));
    pill(P, 1689, 421, 30, 17, WARM);
    pill(P, 1689, 451, 30, 17, WARM);
    round(P, 1722, 478, 13);
    xlr(P, 1822, 320, 21);
    silverKnob(P, 1821, 388, 14, '#e8ebf0');
    [421, 451].forEach((y) => pill(P, 1821, y, 30, 17, WARM));
    round(P, 1855, 478, 13);
    words(P, [[1689, 360, 'MONITOR', 8], [1689, 407, 'PHONES', 8], [1822, 350, 'EXT MIC', 8], [1821, 407, 'TALK', 8]]);
    // the fader bays
    [[160, 425], [598, 425], [1070, 425], [1511, 69]].forEach(([x, w]) => {
      frameBox(P, x, 566, x + w, 1168);
      P.rect(x, 746, w, 70, '#07080b', 4);
    });
    m32A.forEach((x, i) => m32Strip(P, x, channel(i).name, '#1f57c4'));
    m32B.forEach((x, i) => m32Strip(P, x, channel(i + 8).name, '#1f57c4'));
    m32C.forEach((x, i) => m32Strip(P, x, dca(i).name, ['#4b2fb0', '#4b2fb0', '#1c8a4c', '#2358c8', '#1c8a4c', '#1c8a4c', '#2358c8', '#2358c8'][i]));
    round(P, 1545, 590, 15);
    P.dot(1539, 629, 4, '#3b1512');
    pill(P, 1545, 674, 30, 24, lit(P, 0.3) && SOLO);
    pill(P, 1545, 718, 30, 24, SOLO);
    P.lcd(1522, 754, 46, 54, { bg: '#1782b0', name: 'MAIN', fg: '#ffffff' });
    pill(P, 1545, 842, 30, 24, lit(P, 0.3) && MUTE, '#b79593');
    fader(P, 1545, 920, 1160, { ...MCAP, cw: 26, cl: 60, pos: 0.66 });
    [657, 956, 1012, 1067, 1123].forEach((y, i) => pill(P, i ? 137 : 137, y, 30, 25, (i === 0 || i === 1) && WARM));
    [657, 956, 1012, 1067, 1123].forEach((y, i) => pill(P, 1046, y, 30, 25, i === 2 && WARM));
    words(P, [[137, 688, 'REM', 8], [1046, 688, 'FLIP', 8]]);
    // show control, assignables, mute groups
    frameBox(P, 1606, 572, 1884, 636);
    [1640, 1696, 1752, 1809].forEach((x, i) => pill(P, x, 592, 32, 22, i === 3 && WARM));
    round(P, 1855, 624, 13);
    frameBox(P, 1606, 660, 1884, 992, 'ASSIGN', 8);
    [1640, 1708, 1776, 1844].forEach((x, i) => {
      silverKnob(P, x, 705, 19);
      P.lcd(x - 30, 758, 60, 46, { bg: '#1b8a45', name: 'FX ' + (i + 1), fg: '#e0ffe9' });
      pill(P, x, 842, 32, 23, lit(P, 0.5) && WARM);
      pill(P, x, 906, 32, 23, lit(P, 0.5) && WARM);
    });
    [1674, 1742, 1810].forEach((x, i) => pill(P, x, 970, 32, 23, i === 1 && WARM));
    round(P, 1855, 1003, 13);
    frameBox(P, 1606, 1028, 1884, 1168, 'MUTE GROUPS', 8);
    [1077, 1141].forEach((y) => [1674, 1742, 1810].forEach((x) => pill(P, x, y, 32, 23, lit(P, 0.3) && MUTE, '#b79593')));
    screws(P, [[80, 304], [80, 473], [1910, 304], [1910, 473], [80, 657], [80, 920], [80, 1183], [1910, 657], [1910, 920], [1910, 1183]], 5);
    // carbon fibre armrest along the front
    P.rect(40, 1265, 1900, 116, '#1a1b1f');
    for (let y = 1266; y < 1378; y += 6) for (let x = 42 + (((y - 1266) / 6) % 2) * 6; x < 1936; x += 12) P.rect(x, y, 6, 5, 'rgba(255,255,255,0.055)');
    P.line(40, 1266, 1940, 1266, 'rgba(255,255,255,0.22)', 2);
  }

  // slots in the back of the bridge
  function m32Back(P) {
    for (let i = 0; i < 4; i++) P.rect(P.w * 0.06 + i * P.w * 0.19, P.l * 0.2, P.w * 0.15, P.l * 0.55, '#07080a', 6);
  }

  specs['m-m32'] = {
    W: 891, D: 612, H: 256, skin: M32,
    front: [[104, 15], [92, 36], [72, 50], [20, 52], [4, 62], [0, 76], [4, 90], [18, 99]],
    deck: [[22, 100], [384, 100], [502, 240]],
    rear: [[520, 254], [546, 256], [562, 244], [558, 226], [540, 190], [612, 161], [612, 15]],
    rearD: 612, rearH: 150,
    cheek: { t: 42, lift: 4, col: '#17181c', metal: 0.3, rough: 0.46, trim: '#c3c8d0', trimW: 3.5, outline: [[102, 14], [70, 46], [22, 48], [5, 60], [0, 76], [4, 94], [18, 104], [382, 104], [398, 112], [500, 244], [520, 256], [548, 256], [564, 244], [560, 224], [542, 192], [612, 163], [612, 14]] },
    plan: traced(16, 16, 891 / 1955, 612 / 1357, m32Draw),
    humps: [{ x0: 240, x1: 651, top: [[541, 190], [610, 163]], col: '#1d1e22', surface: '#202126', face: m32Back }],
  };

  /* ---------- M32R ---------- */

  // drawn from the manual figure, which is flat: the raised part foreshortens
  const m32rA = Array.from({ length: 8 }, (_, i) => 78 + i * 76.9);
  const m32rB = Array.from({ length: 8 }, (_, i) => 732 + i * 76.9);
  const bigRound = (P, x, y, r, on) => round(P, x, y, r, on);
  const cap2 = (P, x, y, w, h, on, label) => P.btn(x, y, w, h, { c: on || '#5a5e67', lit: !!on, dim: 0, label, fg: on ? '#1b1c20' : '#eef1f5' });
  const bigKnob = (P, x, y, r, ring) => enc(P, x, y, r, { body: '#17191e', top: '#aab2be', ring: ring || '#ffd23a', scale: true });

  function m32rUpper(P) {
    frameBox(P, 38, 170, 350, 310, 'TALKBACK', 17);
    frameBox(P, 358, 170, 660, 310, 'MONITOR', 17);
    frameBox(P, 668, 170, 754, 412, 'REC', 17);
    frameBox(P, 38, 316, 350, 540, 'CONFIG / PREAMP', 17);
    frameBox(P, 356, 320, 660, 800, 'EQUALISER', 17);
    frameBox(P, 668, 422, 754, 510, 'BUS SEND', 13);
    frameBox(P, 38, 546, 196, 800, 'GATE', 17);
    frameBox(P, 200, 546, 350, 800, 'DYNAMICS', 17);
    frameBox(P, 668, 528, 872, 800, 'ASSIGN', 17);
    frameBox(P, 878, 528, 1128, 800, 'MAIN BUS', 17);
    frameBox(P, 1136, 528, 1426, 800, 'FADER LAYER', 17);
    cap2(P, 80, 260, 50, 38, WARM, 'TALK A');
    cap2(P, 155, 260, 50, 38, WARM, 'TALK B');
    [282, 401, 557].forEach((x) => bigKnob(P, x, 236, 26, '#e8ebf0'));
    cap2(P, 479, 260, 50, 38, null, 'DIM');
    bigRound(P, 630, 277, 21);
    usb(P, 711, 254, 52, 24);
    P.dot(711, 306, 7, '#c99a3a');
    bigRound(P, 711, 382, 22);
    bigRound(P, 711, 478, 22);
    bigKnob(P, 118, 396, 40);
    bigKnob(P, 283, 396, 40);
    P.meter(192, 342, 18, 106, { segs: 8 });
    cap2(P, 80, 494, 48, 36, MUTE, '48V');
    cap2(P, 156, 494, 48, 36, WARM, 'Ø');
    cap2(P, 242, 494, 48, 36, WARM, 'LOW CUT');
    bigRound(P, 318, 509, 20, SEL);
    bigKnob(P, 118, 628, 40);
    bigKnob(P, 283, 628, 40);
    P.meter(192, 576, 18, 104, { segs: 8 });
    cap2(P, 80, 730, 48, 36, WARM, 'GATE');
    cap2(P, 242, 730, 48, 36, WARM, 'COMP');
    [170, 318].forEach((x) => bigRound(P, x, 770, 20));
    P.rect(388, 386, 30, 146, '#0c0d10', 4);
    [412, 459, 506].forEach((y) => P.line(394, y + 9, 412, y - 9, '#e3c25a', 3));
    cap2(P, 402, 628, 48, 38, WARM, 'MODE');
    [395, 511, 628].forEach((y) => bigKnob(P, 523, y, 40));
    cap2(P, 523, 728, 48, 38, WARM, 'EQ');
    ['HIGH', 'HI MID', 'LO MID', 'LOW'].forEach((t, i) => cap2(P, 628, [418, 490, 563, 635][i], 46, 36, i === 1 && WARM, t));
    bigRound(P, 628, 770, 20);
    [570, 636, 703, 769].forEach((y, r) => [700, 769].forEach((x, i) => bigRound(P, x, y, 22, r < 2 && SEL)));
    bigRound(P, 840, 769, 20);
    [932, 1056].forEach((x) => bigKnob(P, x, 628, 40));
    cap2(P, 932, 730, 52, 38, null, 'MONO');
    cap2(P, 1017, 730, 52, 38, WARM, 'MAIN ST');
    bigRound(P, 1098, 770, 20);
    [['IN 1-8', 1175, 583, WARM], ['IN 9-16', 1246, 583], ['DCA 1-8', 1388, 583], ['IN 17-24', 1175, 646], ['IN 25-32', 1246, 646], ['BUS 1-8', 1388, 646, WARM], ['AUX IN', 1175, 708], ['FX RET', 1246, 708, WARM], ['BUS 9-16', 1388, 708], ['BUS 1-8', 1175, 771, WARM], ['BUS 9-16', 1246, 771, MUTE], ['MTX', 1388, 771], ['REM', 1316, 615], ['FLIP', 1316, 740]].forEach(([t, x, y, on]) => cap2(P, x, y, 46, 38, on, t));
    // screen module
    P.rect(765, 140, 656, 376, '#0f1013', 24);
    P.frame(768, 143, 650, 370, 'rgba(255,255,255,0.14)', 2.4, 22);
    P.screen(868, 196, 386, 210, { style: 'x32', page: 'rta', bezel: 10, frame: '#050506', raise: 3 });
    [1270, 1296, 1316].forEach((x) => P.meter(x, 202, 11, 196, { segs: 18 }));
    ['HOME', 'METERS', 'ROUTING', 'LIBRARY', 'EFFECTS'].forEach((t, i) => cap2(P, 818, 216 + i * 41.6, 56, 28, i === 0 && AMB, t));
    ['SETUP', 'MONITOR', 'SCENES', 'MUTE GRP', 'UTILITY'].forEach((t, i) => cap2(P, 1376, 216 + i * 41.6, 56, 28, t === 'MUTE GRP' && RED, t));
    [845, 928, 1012, 1095, 1178, 1262].forEach((x) => bigKnob(P, x, 468, 24, '#e8ebf0'));
    P.rect(1308, 427, 100, 64, '#08090b', 14);
    [[1358, 440], [1358, 478], [1329, 458], [1386, 458]].forEach(([x, y]) => cap2(P, x, y, 24, 18));
    P.text(1097, 168, 'M32R', 30, '#e9edf2', 'center', 800);
    words(P, [[282, 290, 'TALK LEVEL', 14], [401, 290, 'MONITOR', 14], [557, 290, 'PHONES', 14], [118, 452, 'GAIN', 14], [283, 452, 'FREQUENCY', 14], [118, 683, 'THRESHOLD', 14], [283, 683, 'THRESHOLD', 14], [932, 686, 'M/C LEVEL', 14], [1056, 686, 'PAN / BAL', 14], [523, 450, 'WIDTH', 14], [523, 566, 'FREQUENCY', 14], [523, 682, 'GAIN', 14]]);
  }

  function m32rStrip(P, x, name, col) {
    P.frame(x - 37, 850, 74, 250, 'rgba(228,232,240,0.32)', 2, 10);
    P.frame(x - 37, 1222, 74, 594, 'rgba(228,232,240,0.32)', 2, 10);
    bigRound(P, x, 878, 22, lit(P, 0.1) && SEL);
    P.meter(x - 20, 924, 13, 100, { segs: 8 });
    for (let i = 0; i < 5; i++) P.rect(x + 1, 930 + i * 20, 17, 3.4, 'rgba(232,236,242,0.5)');
    cap2(P, x, 1067, 48, 36, lit(P, 0.55) && SOLO, 'SOLO');
    P.lcd(x - 35, 1120, 70, 84, { bg: col, name, fg: '#e3f3ff' });
    cap2(P, x, 1253, 48, 36, lit(P, 0.55) && MUTE, 'MUTE');
    fader(P, x, 1372, 1728, { ...MCAP, cw: 40, cl: 82 });
  }

  function m32rLower(P) {
    [[30, 636], [682, 640], [1336, 105]].forEach(([x, w]) => {
      frameBox(P, x, 842, x + w, 1824);
      P.rect(x, 1110, w, 104, '#07080b', 6);
    });
    m32rA.forEach((x, i) => m32rStrip(P, x, channel(i).name, '#1f57c4'));
    m32rB.forEach((x, i) => m32rStrip(P, x, channel(i + 8).name, '#1f57c4'));
    bigRound(P, 1386, 878, 22);
    P.dot(1377, 933, 7, '#3b1512');
    cap2(P, 1386, 1000, 48, 36, lit(P, 0.3) && SOLO, 'CLR');
    cap2(P, 1386, 1067, 48, 36, SOLO, 'SOLO');
    P.lcd(1351, 1120, 70, 84, { bg: '#1782b0', name: 'MAIN', fg: '#ffffff' });
    cap2(P, 1386, 1253, 48, 36, lit(P, 0.3) && MUTE, 'MUTE');
    fader(P, 1386, 1372, 1728, { ...MCAP, cw: 40, cl: 82, pos: 0.66 });
    // carbon fibre armrest
    P.rect(-90, 1832, 1650, 170, '#1a1b1f');
    for (let y = 1836; y < 2000; y += 9) for (let x = -88 + (((y - 1836) / 9) % 2) * 9; x < 1556; x += 18) P.rect(x, y, 9, 8, 'rgba(255,255,255,0.055)');
    P.line(-90, 1834, 1560, 1834, 'rgba(255,255,255,0.22)', 3);
  }

  specs['m-m32r'] = {
    W: 478, D: 617, H: 208, skin: M32,
    front: [[82, 0], [72, 14], [54, 24], [18, 30], [3, 40], [0, 54], [5, 64], [16, 67]],
    deck: [[20, 68], [384, 68], [545, 200]],
    rear: [[562, 207], [580, 204], [590, 192], [572, 160], [617, 130], [617, 0]],
    rearD: 617, rearH: 120,
    cheek: { t: 30, lift: 4, col: '#17181c', metal: 0.3, rough: 0.46, trim: '#c3c8d0', trimW: 3, outline: [[84, 0], [20, 28], [3, 40], [0, 54], [5, 68], [16, 73], [382, 73], [398, 82], [544, 205], [564, 208], [582, 207], [592, 192], [574, 162], [617, 134], [617, 0]] },
    plan: (P) => {
      P.plan(30 - 14 * 0.2907, 201 * 0.226, 0.2907, 0.226, m32rUpper);
      P.plan(30 - 14 * 0.2907, -28.5 * 0.2907, 0.2907, 0.2907, m32rLower);
    },
  };

  /* ------------------------------------------------------ Behringer Wing */

  // the screen module both Wings share, in its own millimetres
  function wingScreen(P) {
    P.rect(1, 1, 309, 205, '#131417', 7);
    P.frame(2, 2, 307, 203, 'rgba(255,255,255,0.14)', 1, 6);
    ['HOME', 'EFFECTS', 'METERS', 'ROUTING', 'SETUP', 'LIBRARY', 'UTILITY'].forEach((t, i) => key(P, 19, 30 + i * 20.6, 18, 11, i === 0 && GRN, '#d6d9df', t, '#0e1013'));
    P.screen(46, 23, 219, 136, { style: 'wing', page: 'wing', bezel: 4, frame: '#050506', raise: 1.5 });
    key(P, 291, 29, 18, 11, null, '#d6d9df', 'CLR', '#0e1013');
    P.meter(286, 50, 4, 62, { segs: 14 });
    P.meter(293, 50, 4, 62, { segs: 14 });
    enc(P, 291, 133, 8, { scale: false });
    key(P, 291, 155, 18, 11, null, '#d6d9df');
    [68, 102.5, 138, 172.5, 207.5, 242].forEach((x) => enc(P, x, 184, 8, { scale: false }));
  }
  // the module stands open on its hinge above the desk
  function wingPod(u0, hingeD, hingeH, tilt) {
    const a = (tilt * PI) / 180, L = 207, t = 22;
    const top = [hingeD + L * Math.cos(a), hingeH + L * Math.sin(a)];
    const off = [t * Math.sin(a), -t * Math.cos(a)];
    return { x0: u0, x1: u0 + 311, edge: 0, col: '#141518', surface: '#131417', top: [[hingeD, hingeH], top], close: [[top[0] + off[0], top[1] + off[1]], [hingeD + off[0], hingeH + off[1]]], face: wingScreen };
  }
  // a stay behind each side of the open screen
  const wingStay = (us, d, y0, y1) => (shell, { Z, sp }) => {
    const mat = S.util.std('#17181b', 0.45, 0.4, { key: 'wingStay' });
    us.forEach((u) => S.util.add(shell, new window.THREE.BoxGeometry(10, y1 - y0, 10), mat, u - sp.W / 2, (y0 + y1) / 2, Z(d)));
  };
  // the padded wooden armrest, bowed at the ends
  const armrest = (u0, u1, y1) => ({ pts: [[u0, 8], [u0 + 8, 2, u0, 2], [u1 - 8, 2], [u1, 8, u1, 2], [u1, 38], [u1 - 6, 43, u1, 43], [u0 + 6, 43], [u0, 38, u0, 43]], y0: 34, y1, col: '#8b4526', rough: 0.35, metal: 0.05, bevel: 9 });

  const WING = { body: '#c3c6cb', surface: '#d2d5d9', plate: '#2f3136', cheek: '#141517', text: '#1a1c20', dim: '#4a4e57', accent: '#1fc3ff' };
  const DARK = '#35373c';
  const COLS = ['#ff7a2e', '#46c8ff', '#ff5a5a', '#ffe14a', '#46c8ff', '#ff5a5a', '#ffe14a', '#4be06a', '#4be06a', '#46c8ff', '#ff5a5a', '#46c8ff'];
  const white = '#dde0e5';
  const wkey = (P, x, y, w, h, on) => key(P, x, y, w, h, on, white);
  const view = (P, x, y, r = 15) => {
    P.dot(x, y, r + 3, '#0d0e10');
    P.btn(x, y, r * 2, r * 2, { c: '#5ef08a', lit: true, round: true });
  };
  const wknob = (P, x, y, r, ring) => enc(P, x, y, r, { body: '#141518', top: '#3a3d44', ring, scale: false });

  function wingDraw(P) {
    // the recess the screen lies in when it is shut
    P.rect(362, 30, 627, 410, '#222327', 8);
    // left: name, talkback and headphones
    P.text(190, 118, 'WING', 58, '#2a2c31', 'center', 800);
    P.text(190, 160, 'PERSONAL MIXING CONSOLE', 9, '#4a4e57', 'center', 700);
    P.rect(52, 244, 300, 196, DARK, 10);
    view(P, 95, 275);
    P.rect(185, 278, 76, 34, '#141518', 5);
    usb(P, 205, 297, 28, 14);
    [152, 222, 294].forEach((x) => wknob(P, x, 362, 14));
    [128, 175, 270, 318].forEach((x, i) => wkey(P, x, 415, 22, 20, i === 0 && AMB));
    words(P, [[152, 340, 'TALK', 9], [222, 340, 'PHONES', 9], [294, 340, 'MONITOR', 9]]);
    // the channel strip and custom controls on the right
    P.rect(995, 108, 500, 334, DARK, 10);
    P.lcd(1006, 119, 472, 84, { bg: '#10131c' });
    for (let i = 0; i < 6; i++) {
      P.rect(1014 + i * 77, 126, 68, 8, COLS[i]);
      P.text(1048 + i * 77, 150, ['GAIN', 'GATE', 'EQ', 'DYN', 'INSERT', 'PAN'][i], 12, '#dfe3ea');
      P.rect(1026 + i * 77, 166, 44, 22, '#2b3b63', 3);
    }
    view(P, 1030, 235);
    [1078, 1153, 1227, 1301, 1375, 1449].forEach((x, i) => wknob(P, x, 247, 15, COLS[i]));
    [1078, 1153, 1227, 1301, 1375, 1449].forEach((x, i) => wkey(P, x, 300, 34, 22, i === 2 && GRN));
    [1153, 1227, 1301, 1375, 1449].forEach((x, i) => wknob(P, x, 362, 15, COLS[i + 1]));
    wkey(P, 1079, 362, 20, 20);
    wkey(P, 1078, 415, 34, 22);
    [1152, 1375].forEach((x) => P.lcd(x - 27, 408, 54, 15, { bg: '#2b3b63' }));
    [1217, 1264, 1311].forEach((x) => wkey(P, x, 415, 22, 20));
    wkey(P, 1449, 415, 34, 22, AMB);
    P.rect(1530, 168, 222, 276, DARK, 10);
    [193, 232].forEach((y, r) => [1567, 1614, 1661, 1708].forEach((x, i) => wkey(P, x, y, 34, 22, r === 0 && i === 0 && AMB)));
    P.lcd(1541, 268, 195, 42, { bg: '#22305a', name: 'USER 1', fg: '#e8ecf8' });
    [1567, 1614, 1661, 1708].forEach((x) => wknob(P, x, 362, 13));
    [1567, 1614, 1661, 1708].forEach((x, i) => wkey(P, x, 415, 23, 22, i === 1 && GRN));
    // the scribble screens, one per block of four
    [[124, 321], [335, 532], [546, 743], [813, 1010], [1024, 1221], [1280, 1477], [1540, 1737]].forEach(([a, b], n) => {
      P.rect(a, 476, b - a, 70, '#0b0c10', 6);
      const w = (b - a) / 4;
      for (let i = 0; i < 4; i++) {
        const ch = channel((n * 4 + i) % 24);
        P.rect(a + i * w + 9, 482, w - 18, 7, COLS[(n * 4 + i) % 12], 3);
        P.lcd(a + i * w + 3, 508, w - 6, 32, { bg: '#2b2c5c', name: ch.name, fg: '#e3e7ff' });
      }
    });
    [95, 784, 1250, 1510].forEach((x) => view(P, x, 511));
    // fader blocks of four
    const groups = [[152, 199, 246, 293], [363, 410, 457, 504], [573, 620, 668, 715], [840, 887, 935, 982], [1052, 1099, 1146, 1193], [1567, 1614, 1661, 1708]];
    groups.forEach((g) => {
      P.rect(g[0] - 19, 656, g[3] - g[0] + 38, 66, '#0b0c10', 6);
      g.forEach((x) => {
        wkey(P, x, 595, 34, 22, lit(P, 0.14) && GRN);
        wkey(P, x, 633, 34, 22, lit(P, 0.1) && YEL);
        P.meter(x - 9, 662, 6, 54, { segs: 9 });
        P.meter(x + 3, 662, 6, 54, { segs: 9 });
        wkey(P, x, 743, 34, 22, lit(P, 0.16) && RED);
        fader(P, x, 806, 1030, { cap: '#17181c', line: '#f4f6f8', cw: 26, cl: 46, tick: 'rgba(30,32,38,0.6)' });
      });
    });
    [95, 783, 1510].forEach((x, q) => [613, 652, 690, 729, 767, 805, 843, 881, 919].forEach((y, i) => wkey(P, x, y, 31, 22, i === [0, 1, 2][q] && AMB)));
    // the assignable block with its wheel
    P.rect(1228, 552, 262, 380, DARK, 10);
    [1307, 1354, 1401, 1449].forEach((x, i) => wknob(P, x, 598, 13, COLS[i]));
    P.rect(1232, 559, 36, 28, '#0b0c10', 3);
    [652, 690].forEach((y) => [1250, 1307, 1354, 1401, 1449].forEach((x, i) => wkey(P, x, y, i ? 22 : 33, 22, y < 670 && i === 1 && GRN)));
    [1250, 1307, 1346, 1401, 1449].forEach((x, i) => wkey(P, x, 743, i ? 31 : 33, 22, i === 0 && AMB));
    view(P, 1250, 795);
    P.lcd(1281, 772, 195, 44, { bg: '#22305a', name: 'CUSTOM CONTROLS', fg: '#e8ecf8' });
    [864, 902].forEach((y) => [1307, 1354, 1401, 1449].forEach((x) => wkey(P, x, y, 22, 22)));
    wkey(P, 1250, 883, 34, 22);
    [[1278, 955], [1250, 983], [1306, 983], [1278, 1011]].forEach(([x, y]) => wkey(P, x, y, 22, 22));
    P.knob(1412, 1007, 62, { body: '#101114', top: '#24262b', ptr: '#24262b', h: 46, collar: '#08090a' });
    P.dot(1394, 1040, 13, '#0b0c0e');
  }

  const wingX = 870 / 1751;
  specs['b-wing'] = {
    W: 870, D: 575, H: 201, skin: WING,
    front: [[80, 16], [80, 38], [17, 24]],
    deck: [[6, 60], [561, 199]],
    rear: [[575, 163], [511, 147], [511, 16]],
    rearD: 511, rearH: 1,
    cheek: { t: 13, col: '#141517', metal: 0.2, rough: 0.4, outline: [[17, 21], [4, 61], [8, 65], [561, 204], [575, 196], [575, 162]] },
    plan: traced(30, 24, wingX, 574 / 1175, wingDraw),
    humps: [{ x0: 195, x1: 675, top: [[80, 38], [511, 146]], col: '#1c1d20', edge: 0 }, wingPod((362 - 30) * wingX, 372, 152, 38)],
    blocks: [armrest(49, 822, 73), ...feet([215, 613], [110, 440], 12)],
    extra: (shell, o) => {
      wingStay([210, 430], 482, 178, 214)(shell, o);
      kit.rearPanel(shell, 470, o.Z(511), 120);
    },
  };

  /* ---------- Wing Compact ---------- */

  const wcA = [99, 139.5, 179.5, 220, 280.5, 321, 361, 401.5, 461.5, 502, 542.5, 583];
  const wcKey = (P, x, y, on, label, w = 27, h = 18) => key(P, x, y, w, h, on, '#e3e6eb', label, '#101216');

  function wingcDraw(P) {
    P.rect(72, 8, 538, 356, '#141518', 6);
    // headphones, talkback and monitor
    P.text(692, 80, 'WING', 30, '#e9ebf0', 'center', 800);
    P.text(692, 101, 'COMPACT', 11, '#9aa0aa', 'center', 700);
    xlr(P, 690, 161, 18);
    P.dot(752, 14, 6, '#8a8e95');
    P.rect(616, 205, 148, 154, '#1d1e22', 7);
    P.frame(616, 205, 148, 154, LINE, 1, 7);
    view(P, 643, 232, 12);
    P.rect(682, 217, 66, 30, '#0c0d10', 4);
    usb(P, 697, 234, 22, 12);
    P.dot(728, 234, 4, AMB);
    [645, 690, 734].forEach((x) => wknob(P, x, 287, 11.5));
    [[634, AMB, 'A'], [671, null, 'B'], [708.5, AMB, 'DIM'], [745.5, null, 'MONO']].forEach(([x, on, t]) => wcKey(P, x, 333, on, t, 20, 19));
    // the silver column of layer keys
    P.rect(24, 386, 44, 508, '#6c6e74', 5);
    view(P, 45.5, 418, 12);
    ['1-12', '13-24', '25-36', 'AUX', 'BUS', 'MTX', 'DCA', 'USER 1', 'USER 2', '< 4', '4 >'].forEach((t, i) => wcKey(P, 46, 504.5 + i * 32.8, i === 0 && AMB, t));
    // three blocks of four channels
    [76, 257, 438.5].forEach((x) => {
      P.rect(x, 387, 168, 59, '#0b0c10', 5);
    });
    [250, 431.5].forEach((x) => P.rect(x - 0.7, 384, 1.4, 530, 'rgba(228,232,240,0.3)'));
    [541.5].forEach((y) => [76, 257, 438.5].forEach((x) => P.rect(x + 7, y, 154, 56, '#0b0c10', 4)));
    wcA.forEach((x, i) => {
      const ch = channel(i);
      P.rect(x - 16, 394, 32, 7, COLS[i], 3);
      P.lcd(x - 19, 416, 38, 27, { bg: '#2b2c5c', name: ch.name, fg: '#e3e7ff' });
      wcKey(P, x, 488.5, i === 0 && GRN, 'SEL');
      wcKey(P, x, 521.5, i === 6 && YEL, 'SOLO');
      P.meter(x - 9, 546, 7, 46, { segs: 8 });
      P.meter(x + 2, 546, 7, 46, { segs: 8 });
      wcKey(P, x, 616, (i === 2 || i > 7) && RED, 'MUTE');
      fader(P, x, 670, 862, { ...CAP, cw: 24, cl: 36 });
    });
    // the master section in its white border
    P.frame(617, 380, 146, 520, '#e7eaf0', 2.4, 6);
    [[642.5, 400.5, 'BUS'], [677.5, 400.5, 'DCA'], [642.5, 433.5, 'MTX'], [677.5, 433.5, 'USER']].forEach(([x, y, t]) => wcKey(P, x, y, null, t));
    view(P, 738, 417, 12);
    P.rect(625, 479, 69, 92, '#0b0c10', 3);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) P.rect(629 + j * 32, 484 + i * 9.4, 29, 7.6, i ? ['#35a9c9', '#f08030', '#e040d0', '#e040d0', '#9ac832', '#8a3cd8', '#8a3cd8', '#8a3cd8'][i - 1] : '#3f8ab0', 1);
    [604, 636.5, 669, 702, 734.5, 767, 800, 832.5].forEach((y, r) => [642.5, 677.5].forEach((x, i) => wcKey(P, x, y, r === 6 && i === 0 && AMB, String(r * 2 + i + 1))));
    wcKey(P, 738, 488.5, null, 'SEL');
    wcKey(P, 738, 521.5, null, 'SOLO');
    P.meter(731, 546, 7, 46, { segs: 8 });
    P.meter(741, 546, 7, 46, { segs: 8 });
    wcKey(P, 738, 616, RED, 'MUTE');
    fader(P, 738, 670, 862, { ...CAP, cw: 24, cl: 36, pos: 0.7 });
  }

  const wcX = 453 / 777;
  specs['b-wingc'] = {
    W: 453, D: 574, H: 225, skin: { ...WING, body: '#1c1d20', surface: '#222327', text: '#e9ebef', dim: '#9aa0aa' },
    front: [[80, 16], [80, 42], [17, 27]],
    deck: [[6, 67], [561, 222]],
    rear: [[574, 182], [511, 164], [511, 16]],
    rearD: 511, rearH: 1,
    cheek: { t: 9, col: '#101113', metal: 0.2, rough: 0.4, outline: [[17, 24], [4, 68], [8, 72], [561, 226], [574, 218], [574, 181]] },
    plan: traced(3, 3, wcX, 574 / 1000, wingcDraw),
    humps: [{ x0: 22, x1: 431, top: [[80, 42], [511, 163]], col: '#1c1d20', edge: 0 }, wingPod((75 - 3) * wcX, 371, 169, 36)],
    blocks: [armrest(27, 425, 81), ...feet([34, 377], [110, 440], 12)],
    extra: (shell, o) => {
      wingStay([78, 344], 481, 200, 222)(shell, o);
      kit.rearPanel(shell, 400, o.Z(511), 135);
    },
  };
})();
