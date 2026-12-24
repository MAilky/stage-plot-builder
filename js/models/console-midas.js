/*
 * Midas PRO control centres, drawn as seen from above (see consoles.js).
 * u is mm from the operator's left edge, v mm from the back edge. Sizes are
 * the maker's published ones; control positions are measured from the figures
 * in their manuals and product pictures. The artwork is original and carries
 * no logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { specs, channel, dca } = kit;

  const YEL = '#ffd62e', RED = '#ea2f3c', GRN = '#3ddc5c', CYN = '#37c8ee', PNK = '#f46aa6', ORG = '#f59a23', BLU = '#3a62e8', WHT = '#e1e5ea';
  const SKIN = { body: '#3d5870', surface: '#54708a', plate: '#48637c', cheek: '#48647d', text: '#f0f4f9', dim: '#c3cfdb', accent: CYN };
  const LINE = 'rgba(228,236,246,0.45)';
  const lit = (P, p) => P.r() < p;
  const key = (P, u, v, c, on, w = 13, h = 9, round) => P.btn(u, v, w, h, { c, lit: on, round });
  const panel = (P, u, v, w, h) => {
    P.rect(u, v, w, h, 'rgba(8,16,28,0.12)', 6);
    P.frame(u, v, w, h, LINE, 0.9, 6);
  };
  const screen = (P, u, v, w, h, page, seed, n) => P.screen(u, v, w, h, { style: 'midas', page, seed, n, bezel: 9, frame: '#1b2430', raise: 9 });
  // a knob with a coloured cap, the Midas way
  const cap = (P, u, v, col, r = 7.6) => P.knob(u, v, r, { body: '#15171c', top: col || '#3a3e48', ptr: '#f4f4f4', h: 15 });
  // the square LCD select button with a channel name in it
  function lcdKey(P, u, v, col, name, w = 24, h = 18) {
    P.plate(u - w / 2 - 1.5, v - h / 2 - 1.5, w + 3, h + 3, '#0b0d12', 2);
    P.lcd(u - w / 2, v - h / 2, w, h, { bg: col, name });
  }
  // mute over solo with a small meter beside them
  function muteSolo(P, u, v) {
    key(P, u - 4, v - 8, RED, lit(P, 0.35), 13, 10);
    key(P, u - 4, v + 8, YEL, lit(P, 0.12), 13, 10);
    P.meter(u + 6, v - 15, 4, 30, { segs: 9 });
  }
  // black fader cap with a white line, over its printed scale
  function fader(P, u, v0, v1, col) {
    [0, 0.14, 0.27, 0.4, 0.53, 0.66, 0.79, 0.9, 1].forEach((f) => P.rect(u - 9.5, v0 + 7 + (v1 - v0 - 14) * f - 0.45, 19, 0.9, 'rgba(236,242,250,0.5)'));
    P.fader(u, v0, v1 - v0, { cap: col || '#17181d', line: '#f6f6f6', cw: 15, cl: 27, tick: 'rgba(0,0,0,0)' });
  }
  const vents = (P, u0, u1, v) => {
    for (let u = u0; u < u1; u += 9) P.rect(u, v, 4.6, 16, '#101820', 2);
  };
  const trackball = (P, u, v, r) => {
    P.dot(u, v, r * 1.35, '#11151c');
    P.knob(u, v, r, { body: '#0b0c10', top: '#20242c', ptr: '#20242c', h: r * 0.8 });
    P.dot(u - r * 0.3, v - r * 0.3, r * 0.22, 'rgba(255,255,255,0.55)');
  };
  const COLS = [CYN, CYN, CYN, CYN, CYN, CYN, CYN, CYN, PNK, PNK, YEL, YEL, GRN, GRN, BLU, BLU, ORG, ORG, PNK, PNK, GRN, GRN, RED, RED];

  /* The front half shared by PRO1 and PRO2: fader bays either side of a trackball. */

  /* --------------------------------------------------------------- PRO1 */

  function pro1() {
    const W = 685, D = 722;
    const G = Array.from({ length: 8 }, (_, i) => 107 + i * 25.15);
    const I = Array.from({ length: 8 }, (_, i) => 399 + i * 25.15);
    function plan(P) {
      vents(P, 402, 608, 46);
      screen(P, 76, 82, 310, 228, 'channels', 1, 8);
      // the channel strip beside the screen
      [[400, 72, 86, 26], [400, 100, 86, 36], [400, 141, 86, 62], [400, 206, 86, 18], [400, 227, 86, 48], [400, 278, 86, 40]].forEach(([u, v, w, h]) => panel(P, u, v, w, h));
      [[425, 118, '#3a3e48'], [442, 118, '#3a3e48'], [461, 117, ORG], [445, 155, BLU], [426, 166, BLU], [464, 166, BLU], [445, 176, BLU], [426, 188, BLU], [432, 245, GRN], [450, 260, GRN], [426, 267, GRN], [428, 303, RED], [460, 303, RED], [465, 217, '#3a3e48']].forEach(([u, v, c]) => cap(P, u, v, c, 6.4));
      [408, 418].forEach((u) => [85, 100, 114, 130, 190, 213, 232, 262, 290].forEach((v, i) => i % 2 === (u > 410 ? 1 : 0) && key(P, u + 2, v, WHT, lit(P, 0.3), 10, 7)));
      [85, 96, 108, 119, 137, 148, 159, 171, 188, 200, 211, 223, 239, 262, 274, 289].forEach((v, i) => [493, 508].forEach((u) => key(P, u, v, i < 4 ? GRN : WHT, lit(P, i < 4 ? 0.5 : 0.12), 10, 7)));
      // master, monitor and talk columns
      [[515, 550], [551, 586]].forEach(([a, b], n) => {
        panel(P, a, 74, b - a - 1, 240);
        const c = (a + b) / 2;
        P.plate(c - 11, 80, 22, 62, '#080a0e', 2);
        P.meter(c - 8, 83, 5, 56, { segs: 12 });
        P.meter(c + 3, 83, 5, 56, { segs: 12 });
        [c - 7, c + 7].forEach((u) => {
          key(P, u, 150, WHT, lit(P, 0.3), 11, 10);
          key(P, u, 163, n ? YEL : RED, lit(P, 0.2), 11, 8);
        });
        fader(P, c, 200, 296, n ? '#e8852c' : '#d63a34');
      });
      panel(P, 588, 74, 30, 240);
      P.dot(603, 93, 14, '#0c0d10');
      P.dot(603, 93, 9, '#b9bec6');
      P.dot(603, 93, 4, '#16181c');
      [116, 135, 154].forEach((v) => cap(P, 603, v, '#3a3e48', 6.4));
      [170, 181, 228, 240, 250, 293, 304].forEach((v) => key(P, 603, v, WHT, false, 11, 7));
      cap(P, 603, 274, '#c9ccd2', 9);
      // assignable rotaries, navigation and the LCD scene keys
      panel(P, 88, 344, 232, 44);
      for (let i = 0; i < 8; i++) {
        cap(P, 108 + i * 25, 357, '#3a3e48', 7);
        key(P, 108 + i * 25, 376, WHT, lit(P, 0.15), 10, 7);
      }
      [359, 376].forEach((v) => key(P, 93, v, WHT, false, 9, 9));
      [[0, -14], [14, 0], [0, 14], [-14, 0]].forEach(([a, b]) => key(P, 341 + a, 368 + b, WHT, false, 11, 11));
      panel(P, 386, 345, 230, 40);
      [399, 424, 450, 475, 500, 525].forEach((u, i) => lcdKey(P, u, 365, [WHT, WHT, GRN, WHT, BLU, BLU][i], ['Intro', 'Verse', 'Mid 8', 'Outro', '', ''][i], 19, 17));
      [547, 562, 577].forEach((u) => [359, 374].forEach((v) => key(P, u, v, v < 365 ? WHT : YEL, lit(P, 0.2), 11, 7)));
      P.rect(594, 361, 16, 7, '#0a0b0e', 2);
      P.text(341, 404, 'PRO1', 14, '#ffffff', 'center', 800);
      [85, 306, 376, 598].forEach((u) => key(P, u, 400, WHT, false, 12, 14));
      [...G, ...I].forEach((u, i) => {
        lcdKey(P, u, 400, COLS[i], channel(i).name, 21, 17);
        panel(P, u - 12, 416, 24, 38);
        muteSolo(P, u, 435);
        panel(P, u - 12, 458, 24, 130);
        fader(P, u, 470, 582);
      });
      // the trackball block between the two bays
      panel(P, 307, 416, 68, 186);
      [314, 340, 362].forEach((u, i) => key(P, u, 432 + (i === 1 ? 6 : 0), WHT, lit(P, 0.2), 13, 9));
      for (let i = 0; i < 6; i++) P.dot(319, 468 + i * 11, 2.6, i === 0 ? GRN : '#d8dde4');
      [328, 353].forEach((u) => key(P, u, 539, WHT, false, 16, 11));
      trackball(P, 341, 574, 20);
      [430, 443, 456, 469, 481, 494].forEach((v, i) => key(P, 602, v, i ? WHT : BLU, !i, 14, 9));
    }
    return {
      W, D, H: 289, skin: SKIN,
      rest: { d: 102, h: 100, col: '#465f77', gloss: true },
      cheek: { t: 65, lift: 18, col: '#4d6983', metal: 0.5, rough: 0.34, outline: [[34, 0], [4, 36], [2, 74], [28, 108], [102, 122], [392, 154], [682, 298], [712, 296], [722, 270], [722, 0]] },
      deck: [[102, 100], [392, 130], [682, 280]],
      rear: [[702, 286], [722, 266], [722, 0]],
      plan,
    };
  }
  specs['m-pro1'] = pro1();

  /* --------------------------------------------------------------- PRO2 */

  function pro2() {
    const W = 1180, D = 730;
    const A = Array.from({ length: 8 }, (_, i) => 125 + i * 29.7);
    const B = Array.from({ length: 8 }, (_, i) => 421 + i * 29.7);
    const M = Array.from({ length: 8 }, (_, i) => 747 + i * 27);
    function plan(P) {
      vents(P, 125, 420, 10);
      vents(P, 742, 1085, 10);
      // the blank panel where a second screen can go
      P.plate(68, 40, 296, 256, '#101216', 16);
      P.frame(78, 50, 276, 236, 'rgba(255,255,255,0.07)', 2, 10);
      [122, 206].forEach((v) => P.rect(84, v, 264, 3, 'rgba(255,255,255,0.05)'));
      screen(P, 402, 46, 302, 230, 'channels', 2, 8);
      // the selected-channel strip
      [[733, 42, 122, 30], [733, 76, 122, 34], [733, 113, 122, 62], [733, 178, 122, 24], [733, 205, 122, 54], [733, 262, 122, 36]].forEach(([u, v, w, h]) => panel(P, u, v, w, h));
      [[752, 94, '#3a3e48'], [775, 94, '#3a3e48'], [800, 92, '#3a3e48'], [756, 132, GRN], [790, 122, GRN], [830, 132, GRN], [756, 158, BLU], [790, 148, BLU], [790, 166, RED], [838, 192, '#3a3e48'], [770, 217, BLU], [800, 236, BLU], [756, 240, BLU], [762, 282, ORG], [820, 282, RED]].forEach(([u, v, c]) => cap(P, u, v, c, 8));
      [46, 56].forEach((v) => [744, 772, 800, 828].forEach((u) => key(P, u + 2, v + 2, v < 50 ? RED : YEL, lit(P, 0.25), 15, 7)));
      [[842, 84], [842, 125], [842, 155], [740, 126], [740, 215], [740, 250], [842, 228]].forEach(([u, v]) => key(P, u, v, WHT, lit(P, 0.25), 11, 9));
      for (let i = 0; i < 6; i++) {
        cap(P, 872 - 25, 56 + i * 40, [RED, RED, GRN, GRN, YEL, BLU][i], 7);
        key(P, 872 - 40, 56 + i * 40, BLU, lit(P, 0.4), 10, 8);
      }
      // aux and matrix sends: three rows of eight
      [50, 123, 196].forEach((v, row) => {
        for (let i = 0; i < 8; i++) {
          const u = 869 + i * 24.2;
          P.rect(u - 11, v - 6, 22, 70, 'rgba(236,242,250,0.82)', 3);
          key(P, u - 2, v, GRN, lit(P, 0.3), 12, 6);
          key(P, u - 2, v + 11, RED, lit(P, 0.45), 13, 9);
          key(P, u - 2, v + 28, YEL, lit(P, 0.2), 13, 9);
          key(P, u - 2, v + 42, '#8f98a6', false, 13, 8);
          P.meter(u + 6, v - 2, 3.4, 40, { segs: 10 });
          P.text(u, v + 57, (row < 2 ? 'aux ' : 'mtx ') + (row === 1 ? i + 9 : i + 1), 6, '#17202c', 'center', 700);
        }
      });
      [885, 936, 987, 1035, 1099].forEach((u) => key(P, u, 288, WHT, false, 20, 14));
      P.dot(1092, 62, 14, '#0c0d10');
      P.dot(1092, 62, 9, '#b9bec6');
      P.dot(1092, 62, 4, '#16181c');
      [[1095, 90], [1097, 112], [1097, 134]].forEach(([u, v]) => cap(P, u, v, '#3a3e48', 7));
      key(P, 1098, 174, '#e2b08c', true, 28, 26);
      key(P, 1100, 208, YEL, false, 18, 10);
      cap(P, 1102, 242, RED, 11);
      // eight assignable rotaries over the second bay, and navigation
      panel(P, 392, 308, 262, 30);
      B.forEach((u) => {
        cap(P, u, 318, '#3a3e48', 8);
        key(P, u, 334, WHT, lit(P, 0.15), 14, 7);
      });
      [[0, -13], [15, 0], [0, 13], [-15, 0]].forEach(([a, b]) => key(P, 690 + a, 326 + b, WHT, false, 13, 11));
      [742, 771, 801, 830, 859, 888].forEach((u, i) => lcdKey(P, u, 322, [WHT, WHT, GRN, WHT, BLU, BLU][i], ['Intro', 'Verse', 'Mid 8', 'Outro', '', ''][i], 23, 17));
      [916, 930, 944].forEach((u) => [316, 329].forEach((v) => key(P, u, v, RED, lit(P, 0.3), 10, 8)));
      P.text(690, 358, 'PRO2', 17, '#ffffff', 'center', 800);
      [101, 357, 395, 653, 716, 956].forEach((u) => key(P, u, 352, WHT, false, 17, 14));
      [...A, ...B].forEach((u, i) => lcdKey(P, u, 352, COLS[i], channel(i).name));
      M.forEach((u, i) => lcdKey(P, u, 352, [CYN, PNK, GRN, YEL, RED, '#4aa0c0', RED, BLU][i], dca(i).name));
      [985, 1012, 1040].forEach((u, i) => lcdKey(P, u, 352, [GRN, PNK, RED][i], ['Vox', 'Gtr', 'Main'][i], 23, 18));
      P.plate(1056, 312, 46, 66, '#080a0e', 4);
      [1062, 1071, 1083, 1092].forEach((u) => P.meter(u, 318, 5, 54, { segs: 14 }));
      [[A, 108, 252], [B, 404, 252], [M, 731, 232]].forEach(([bay, u, w]) => {
        panel(P, u, 366, w, 40);
        bay.forEach((x) => {
          muteSolo(P, x, 387);
          P.text(x, 412, 'channel', 6, '#e6edf5', 'center', 600);
          panel(P, x - 13.4, 405, 26.8, 148);
          fader(P, x, 420, 542);
        });
      });
      panel(P, 970, 366, 125, 40);
      [985, 1012, 1040, 1076].forEach((x, i) => {
        muteSolo(P, x, 387);
        panel(P, x - 13, 405, 26, 148);
        fader(P, x, 420, 542, ['#c4302e', '#c4302e', '#e3b526', '#e8852c'][i]);
      });
      // screen access keys and the trackball
      panel(P, 655, 368, 80, 196);
      [374, 386].forEach((v) => [668, 696, 722].forEach((u) => key(P, u, v, v > 380 && u > 710 ? BLU : WHT, v > 380 && u > 710, 17, 9)));
      for (let i = 0; i < 6; i++) {
        P.dot(668, 414 + i * 11.5, 4.2, '#dfe5ec');
        P.rect(677, 413 + i * 11.5, 30 + ((i * 7) % 16), 2, 'rgba(236,242,250,0.65)');
      }
      [672, 715].forEach((u) => key(P, u, 486, WHT, false, 22, 15));
      trackball(P, 694, 524, 23);
    }
    return {
      W, D, H: 275, skin: SKIN,
      rest: { d: 160, h: 100, col: '#465f77', gloss: true },
      cheek: { t: 58, lift: 14, col: '#4d6983', metal: 0.5, rough: 0.34, outline: [[44, 0], [4, 36], [6, 76], [40, 106], [160, 122], [430, 150], [690, 280], [716, 284], [730, 262], [730, 0]] },
      deck: [[160, 102], [430, 128], [690, 262]],
      rear: [[710, 272], [730, 254], [730, 0]],
      plan,
    };
  }
  specs['m-pro2'] = pro2();

  /* ------------------------------------------- PRO3, PRO6, PRO9 and PRO X */

  function proBig(model, D, H) {
    const W = 1365;
    const off = 940 - D; // the drawing is measured on the PRO X
    const LEFT = [122, 150, 177, 204, 237, 263, 288, 312, 346, 370, 394, 417];
    const RIGHT = [1158, 1184, 1211, 1237];
    function strips(P, us, from) {
      us.forEach((u, i) => {
        const n = from + i;
        cap(P, u, 274, '#2c3038', 8);
        key(P, u - 5, 300, RED, lit(P, 0.25), 10, 7);
        key(P, u + 6, 300, WHT, lit(P, 0.2), 10, 7);
        key(P, u - 5, 315, WHT, lit(P, 0.2), 10, 7);
        key(P, u + 6, 315, YEL, lit(P, 0.3), 10, 7);
        [[330, 26], [362, 22], [390, 34]].forEach(([v, h]) => {
          P.rect(u - 11.5, v, 23, h, '#e9edf2', 2);
          P.rect(u - 8, v + 3, 16, 3, lit(P, 0.5) ? BLU : RED);
          P.rect(u - 7, v + h - 8, 14, 4, '#7d8796');
        });
        key(P, u - 5, 437, BLU, lit(P, 0.3), 10, 7);
        key(P, u + 6, 437, WHT, lit(P, 0.2), 10, 7);
        key(P, u - 5, 453, YEL, lit(P, 0.45), 10, 9);
        key(P, u + 6, 453, WHT, false, 10, 9);
        cap(P, u, 489, RED, 8.6);
        lcdKey(P, u, 528, GRN, channel(n).name, 22, 18);
        key(P, u, 556, RED, lit(P, 0.35), 17, 12);
        key(P, u, 575, YEL, lit(P, 0.15), 17, 10);
        P.meter(u + 10.5, 546, 2.6, 38, { segs: 8 });
        fader(P, u, 626, 752);
      });
    }
    function meterBlock(P, u0, u1) {
      P.plate(u0, 188, u1 - u0, 52, '#0a0d12', 4);
      const n = 4, step = (u1 - u0) / n;
      for (let i = 0; i < n; i++) {
        P.meter(u0 + step * i + 6, 193, 4.5, 42, { segs: 10 });
        P.meter(u0 + step * i + 13, 193, 4.5, 42, { segs: 10 });
      }
    }
    // the processing strip each side of the centre
    function section(P, u, digits) {
      panel(P, u, 248, 92, 196);
      [[14, 268, RED], [38, 262, ORG], [64, 264, '#3a3e48'], [14, 300, GRN], [40, 296, GRN], [66, 306, GRN], [16, 340, BLU], [42, 334, BLU], [68, 346, BLU], [20, 378, BLU], [48, 376, BLU], [18, 414, YEL], [46, 418, RED]].forEach(([x, v, c]) => cap(P, u + x, v, c, 8.6));
      for (let i = 0; i < 9; i++) key(P, u + 84, 260 + i * 20, i % 3 === 0 ? BLU : WHT, lit(P, 0.3), 11, 8);
      P.plate(u + 26, 440, 40, 24, '#0a0a0c', 3);
      P.text(u + 46, 453, digits, 17, '#ffb020', 'center', 800);
      panel(P, u, 468, 92, 52);
      [u + 30, u + 62].forEach((x) => [482, 504].forEach((v) => key(P, x, v, WHT, false, 17, 12)));
      panel(P, u, 524, 92, 62);
      [u + 30, u + 62].forEach((x) => key(P, x, 566, WHT, false, 17, 14));
    }
    function draw(P) {
      [466, 792, 1094].forEach((u) => P.rect(u, 180, 2.6, 590, 'rgba(8,14,24,0.55)'));
      P.rect(60, 596, W - 120, 2.6, 'rgba(8,14,24,0.55)');
      // input bays at both ends
      meterBlock(P, 170, 264);
      meterBlock(P, 270, 364);
      meterBlock(P, 370, 462);
      meterBlock(P, 1104, 1250);
      [[108, 108], [222, 106], [333, 100], [1144, 108]].forEach(([u, w]) => {
        panel(P, u, 250, w, 340);
        panel(P, u, 606, w, 156);
      });
      strips(P, LEFT, 0);
      strips(P, RIGHT, 12);
      section(P, 470, '07');
      section(P, 992, '12');
      // mix busses: three rows of eight
      panel(P, 578, 246, 202, 196);
      [258, 322, 388].forEach((v, row) => {
        for (let i = 0; i < 8; i++) {
          const u = 599 + i * 22.6;
          lcdKey(P, u, v, [[RED, RED, GRN, GRN, YEL, YEL, CYN, CYN], [RED, RED, GRN, GRN, YEL, YEL, CYN, CYN], [RED, RED, GRN, GRN, YEL, YEL, CYN, CYN]][row][i], 'Aux ' + (row * 8 + i + 1), 19, 14);
          key(P, u - 4, v + 19, RED, lit(P, 0.35), 9, 9);
          key(P, u - 4, v + 33, YEL, lit(P, 0.3), 9, 9);
          P.meter(u + 3, v + 12, 3.4, 27, { segs: 8 });
        }
      });
      [600, 640, 680, 720, 757].forEach((u) => key(P, u, 462, WHT, lit(P, 0.1), 24, 11));
      for (let i = 0; i < 8; i++) lcdKey(P, 597 + i * 23.8, 490, GRN, 'POP ' + (i + 1), 20, 14);
      [...Array(10).keys()].forEach((i) => {
        const u = 547 + i * 24.7;
        lcdKey(P, u, 524, GRN, 'VCA ' + (i + 1), 21, 17);
        key(P, u, 555, RED, lit(P, 0.3), 16, 11);
        key(P, u, 576, YEL, lit(P, 0.12), 16, 11);
        fader(P, u - 8, 626, 752);
      });
      [492, 506, 520].forEach((u) => [632, 647, 662, 677].forEach((v) => key(P, u, v, WHT, false, 11, 10)));
      key(P, 494, 702, BLU, true, 15, 11);
      [512, 494, 512].forEach((u, i) => key(P, u, i ? 718 : 702, WHT, false, 15, 11));
      // masters and monitors
      panel(P, 800, 248, 186, 340);
      [806, 868, 930].forEach((u) => {
        P.plate(u, 256, 50, 64, '#0a0d12', 4);
        [u + 8, u + 18, u + 32].forEach((x) => P.meter(x, 261, 6, 54, { segs: 14 }));
      });
      for (let i = 0; i < 8; i++) cap(P, 813 + i * 23.4, 345, '#2c3038', 8);
      [812, 830, 848].forEach((u) => [372, 388].forEach((v) => key(P, u, v, v < 380 ? BLU : RED, lit(P, 0.3), 14, 11)));
      [812, 830, 848].forEach((u) => key(P, u, 420, YEL, lit(P, 0.3), 14, 12));
      [816, 833, 850].forEach((u, i) => fader(P, u, 436, 576, ['#c4302e', '#c4302e', '#e3b526'][i]));
      fader(P, 884, 440, 576, '#e8852c');
      fader(P, 974, 440, 576, '#e8852c');
      [908, 932, 956].forEach((u) => {
        cap(P, u, 400, u === 932 ? '#c9ccd2' : RED, 9);
        cap(P, u, 470, '#2c3038', 8);
      });
      [904, 920, 944, 960].forEach((u) => [432, 500, 522, 540, 562].forEach((v) => key(P, u, v, lit(P, 0.3) ? YEL : WHT, lit(P, 0.2), 13, 10)));
      // automation, assignable keys and the twin trackballs
      panel(P, 800, 606, 60, 156);
      [818, 840].forEach((u) => [620, 638, 656].forEach((v) => key(P, u, v, WHT, false, 16, 12)));
      lcdKey(P, 836, 684, YEL, 'Go', 28, 20);
      cap(P, 838, 732, '#101216', 17);
      for (let i = 0; i < 8; i++) lcdKey(P, 888 + i * 23, 632, RED, String(i + 1), 17, 10);
      P.rect(880, 652, 190, 112, '#c3c9d2', 14);
      P.frame(882, 654, 186, 108, 'rgba(255,255,255,0.6)', 1.6, 12);
      trackball(P, 915, 692, 21);
      trackball(P, 1032, 692, 21);
      [658, 672, 686, 700, 714].forEach((v) => P.dot(974, v, 3, '#5b6472'));
      [900, 932, 1012, 1044].forEach((u) => key(P, u, 742, '#8d96a4', false, 18, 11));
      [1078, 1092, 1106].forEach((u) => [632, 647, 662, 677].forEach((v) => key(P, u + 2, v, WHT, false, 11, 10)));
      key(P, 1082, 702, BLU, true, 15, 11);
      [1100, 1082, 1100].forEach((u, i) => key(P, u, i ? 718 : 702, WHT, false, 15, 11));
    }
    const top = H - 3;
    return {
      W, D, H, skin: SKIN,
      rest: { d: 180, h: 106, col: '#465f77', gloss: true },
      cheek: { t: 48, lift: 14, col: '#4d6983', metal: 0.5, rough: 0.34, outline: [[50, 0], [4, 40], [8, 82], [46, 110], [180, 126], [430, 172], [D - 170, 244], [D - 60, 236], [D, 190], [D, 0]] },
      deck: [[180, 110], [430, 158], [D - 168, 228]],
      rear: [[D - 140, 232], [D, 232], [D, 0]],
      plan: (P) => P.plan(0, -off, 1, 1, draw),
      // the raised bridge with its two screens
      humps: [{
        x0: 226, x1: 1150, col: '#47627b', rough: 0.34, metal: 0.5, surface: '#111820', edge: 14,
        top: [[D - 164, 226], [D - 146, 244], [D - 86, top - 10], [D - 62, top], [D - 16, top - 8]],
        face: (P, sp, i) => {
          if (i !== 1) return;
          screen(P, 250, 14, 264, P.l - 30, 'channels', 5, 14);
          screen(P, 576, 14, 264, P.l - 30, 'eq', 9);
          P.text(96, P.l * 0.5, model, 42, '#f2b23a', 'center', 800);
          P.text(96, P.l * 0.72, 'LIVE AUDIO SYSTEM', 10.5, '#d6dde6', 'center', 700);
          P.dot(208, 40, 15, '#0c0d10');
          P.dot(208, 40, 10, '#b9bec6');
          P.dot(208, 40, 4, '#16181c');
          [82, 120].forEach((v) => {
            P.rect(198, v, 20, 9, '#05070a', 2);
            P.dot(208, v + 20, 2.6, BLU);
          });
        },
      }],
    };
  }
  specs['m-pro3'] = proBig('PRO3', 924, 431);
  specs['m-pro6'] = proBig('PRO6', 924, 431);
  specs['m-pro9'] = proBig('PRO9', 945, 431);
  specs['m-prox'] = proBig('PRO X', 940, 434);
  /* --------------------------------------------------------------- HD96 */

  function hd96() {
    const W = 1028, D = 719;
    const CH = [80, 106, 133, 159, 186, 212, 238, 265, 302, 329, 355, 382, 408, 434, 460, 487, 652, 679, 705, 731, 757, 784, 810, 836, 875, 901, 927, 954];
    const TEAL = '#2f8fc0';
    const knobB = (P, u, v, r = 7.4) => P.knob(u, v, r, { body: '#10151c', top: '#2c6a96', ptr: '#f4f8ff', h: 15 });
    function plan(P) {
      screen(P, 52, 30, 510, 238, 'channels', 3, 16);
      // USB, the assignable column, the channel strip and the master section
      P.plate(582, 26, 56, 40, '#0b111a', 4);
      P.rect(601, 40, 18, 8, '#e4e8ee', 1);
      panel(P, 582, 70, 56, 206);
      for (let i = 0; i < 9; i++) {
        knobB(P, 598, 86 + i * 21, 7);
        key(P, 624, 86 + i * 21, GRN, lit(P, 0.45), 13, 8);
      }
      [[642, 26, 216, 46], [642, 75, 108, 201], [752, 75, 106, 134], [752, 212, 106, 64]].forEach(([u, v, w, h]) => panel(P, u, v, w, h));
      [695, 724].forEach((u) => [40, 60].forEach((v) => key(P, u, v, TEAL, lit(P, 0.6), 14, 8)));
      [757, 783, 811, 837].forEach((u) => {
        knobB(P, u, 40);
        key(P, u, 60, TEAL, lit(P, 0.3), 13, 8);
      });
      [96, 140, 186, 232].forEach((v, i) => {
        key(P, 728, v - 8, TEAL, lit(P, 0.5), 14, 8);
        knobB(P, 661, v + 24, 7.6);
        knobB(P, 696, v + 6, 8.6);
        knobB(P, 731, v + 24, 7.6);
      });
      [759, 772].forEach((u) => P.meter(u, 84, 5, 30, { segs: 9 }));
      [803, 838].forEach((u) => key(P, u, 91, TEAL, lit(P, 0.5), 17, 9));
      [[766, 145], [802, 134], [837, 145], [766, 170], [802, 158], [802, 180], [837, 188]].forEach(([u, v]) => knobB(P, u, v));
      [[766, 123], [766, 190], [766, 202], [802, 202], [837, 202]].forEach(([u, v]) => key(P, u, v, TEAL, lit(P, 0.3), 14, 8));
      [766, 802, 837].forEach((u) => {
        knobB(P, u, 236);
        key(P, u, 258, TEAL, lit(P, 0.3), 14, 8);
      });
      panel(P, 861, 26, 108, 250);
      [875, 901].forEach((u) => knobB(P, u, 40, 9));
      knobB(P, 928, 52, 9);
      P.dot(953, 43, 12, '#0c0d10');
      P.dot(953, 43, 8, '#b9bec6');
      P.dot(953, 43, 3.6, '#16181c');
      [875, 901, 928, 953].forEach((u, i) => {
        [60, 91, 106, 122, 138, 154, 170].forEach((v, j) => (i < 2 ? j < 5 : j > 0) && key(P, u, v, j % 3 === 2 ? PNK : WHT, lit(P, 0.2), 14, 8));
        P.meter(u - 8, 184, 4.6, 46, { segs: 12 });
        P.meter(u + 2, 184, 4.6, 46, { segs: 12 });
        knobB(P, u, 242, 8.4);
        key(P, u, 260, i === 3 ? PNK : WHT, i === 3, 13, 8);
      });
      // the ridge where the screen panel meets the faders
      P.rect(24, 295, W - 48, 9, '#3f6b98', 3);
      // assignable rotaries over every fader, with the little screen between
      panel(P, 64, 316, 900, 52);
      CH.forEach((u) => {
        knobB(P, u, 334, 7.6);
        key(P, u, 357, ORG, lit(P, 0.3), 14, 8);
      });
      screen(P, 516, 324, 46, 36, 'eq', 7);
      [[590, 330], [590, 356], [576, 343], [606, 343]].forEach(([u, v]) => key(P, u, v, ORG, false, 12, 9));
      // fader banks of 8, 8, 8 and 4
      [[68, 208], [290, 208], [640, 208], [863, 104]].forEach(([u, w]) => panel(P, u, 372, w, 252));
      CH.forEach((u, i) => {
        P.lcd(u - 11.5, 378, 23, 19, { bg: COLS[i % COLS.length], name: i > 23 ? dca(i - 24).name : channel(i).name });
        key(P, u, 413, ORG, lit(P, 0.25), 11, 11, true);
        P.meter(u - 7, 424, 4, 30, { segs: 9 });
        P.meter(u + 2, 424, 4, 30, { segs: 9 });
        key(P, u, 464, RED, lit(P, 0.2), 14, 9);
        key(P, u, 481, YEL, lit(P, 0.12), 14, 9);
        fader(P, u, 497, 612, '#20242b');
      });
      // global shortcut keys between the banks
      panel(P, 508, 372, 126, 252);
      [378, 505].forEach((v) => [540, 604].forEach((u) => lcdKey(P, u, v + 11, TEAL, '', 46, 18)));
      [413, 447, 548].forEach((v) => [532, 558, 584, 610].forEach((u, i) => key(P, u, v, i ? RED : WHT, !i, 12, 12, true)));
      [532, 558, 584, 610].forEach((u, i) => key(P, u, 570, ORG, i % 3 === 0, 16, 10));
      P.text(571, 606, 'HD96-24', 15, '#ff8a3c', 'center', 800);
    }
    return {
      W, D, H: 352,
      skin: { body: '#152f4e', surface: '#1b3c62', plate: '#234a74', cheek: '#16171b', text: '#eef3f9', dim: '#a9bdd4', accent: '#f0b429' },
      // the wooden armrest and black end pieces
      rest: { d: 80, h: 92, col: '#4a2b20', gloss: true },
      cheek: { t: 22, lift: 12, col: '#17181c', metal: 0.55, rough: 0.3, outline: [[30, 0], [3, 28], [1, 66], [12, 94], [79, 108], [419, 144], [690, 354], [712, 351], [719, 320], [719, 0]] },
      deck: [[80, 94], [419, 130], [690, 340]],
      rear: [[708, 345], [719, 322], [719, 0]],
      plan,
    };
  }
  specs['m-hd96'] = hd96();
})();
