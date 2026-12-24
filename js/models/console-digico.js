/*
 * DiGiCo SD range, traced from DiGiCo's outline drawings (see consoles.js):
 * sizes, side profiles and control positions are theirs, the artwork is ours.
 * No logos; the model name is plain text. Colours follow their photos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { std, add, profileX } = S.util;
  const T = window.THREE;
  const PI = Math.PI;

  // draw in the pixels of a drawing: (x0, y0) = the desk's back left corner, s = mm per pixel
  const traced = (x0, y0, s, draw) => (P, sp, seg) => P.plan(-x0 * s, -y0 * s, s, s, (Q) => draw(Q, sp, seg));

  const range = (n) => Array.from({ length: n }, (_, i) => i);

  /* ------------------------------------------------------------- controls */

  // a tall encoder with a metal cap
  const encoder = (P, x, y, r, st) => P.knob(x, y, r, { body: st.encBody, top: st.encTop, ptr: st.encPtr, h: r * 2, collar: '#0a0a0c' });
  // a small round push button with a lamp in it
  const dotKey = (P, x, y, r, st, lit) => P.knob(x, y, r, { body: st.btnBody, top: st.btnTop, ptr: lit ? '#ff6a5c' : st.btnDot, h: r * 0.8, collar: '#0a0a0c', ang: PI });
  // an empty round bezel
  function ring(P, x, y, r, col) {
    P.dot(x, y, r, '#08090a');
    P.arc(x, y, r * 0.8, col || 'rgba(225,230,238,0.5)', r * 0.22, 0, 2 * PI);
  }
  // a square display button (the little screens DiGiCo uses as keys)
  function lcdKey(P, x, y, w, h, col, lit) {
    P.rect(x - w / 2, y - h / 2, w, h, '#0b0c0f', 3);
    P.frame(x - w / 2 + 0.8, y - h / 2 + 0.8, w - 1.6, h - 1.6, 'rgba(235,238,245,0.55)', 1.2, 3);
    P.rect(x - w / 2 + 3.2, y - h / 2 + 3.2, w - 6.4, h - 6.4, lit ? col : kit.mix(col, '#15171c', 0.72), 2);
    P.rect(x - w * 0.24, y - 1, w * 0.48, 1.8, lit ? 'rgba(12,14,20,0.55)' : 'rgba(220,225,235,0.35)');
  }
  const key = (P, x, y, w, h, col, lit) => P.btn(x, y, w, h, { c: col, lit: !!lit, dim: 0 });

  // a column of the meter's LEDs from y0 to y1
  function ledDots(P, x, y0, y1, n, r) {
    const level = P.r() < 0.25 ? 0 : 0.12 + P.r() * 0.5;
    range(n).forEach((i) => {
      const f = 1 - i / (n - 1);
      const on = f < level;
      P.dot(x, y0 + ((y1 - y0) * i) / (n - 1), r, on ? (f > 0.56 ? '#e8b12c' : '#31b85a') : '#1d3326');
    });
  }

  /*
   * One bank of faders: LCD key, solo key, mute key, then the fader with its
   * meter beside it. b: { x (first fader), n }, g: the desk's strip geometry.
   */
  function bankOfFaders(P, b, g, st) {
    range(b.n).forEach((i) => {
      const x = b.x + i * g.pitch;
      if (st.strip) st.strip(P, x, g);
      lcdKey(P, x + g.lcdDx, g.lcdY, g.lcdW, g.lcdH, st.lcd[(b.seed + i) % st.lcd.length], P.r() < st.lcdLit);
      dotKey(P, x + g.lcdDx, g.knobY, g.knobR, st, P.r() < 0.1);
      key(P, x + g.lcdDx, g.btnY, g.btnW, g.btnH, P.r() < 0.14 ? '#ff4a3d' : st.mute, false);
      P.dot(x, g.dotY, g.dotR, '#08090a');
      P.dot(x, g.dotY, g.dotR * 0.5, st.ink);
      fader(P, x, g, st);
      ledDots(P, x + g.meterDx, g.meterTop, g.meterBot, 20, g.ledR);
    });
  }
  function fader(P, x, g, st) {
    P.fader(x, g.slotTop, g.slotBot - g.slotTop, { cw: g.capW, cl: g.capL, ch: g.capW * 0.8, cap: st.cap, line: st.capLine, tick: st.tick, pos: 0.28 + P.r() * 0.5 });
  }

  // the three rows of encoders over each bank, each with its push button below left
  function encoderGrid(P, g, x, st) {
    g.rows.forEach(([enc, push], r) => {
      range(12).forEach((i) => {
        encoder(P, x + i * g.pitch, enc, g.r, st);
        dotKey(P, x + g.pushDx + i * g.pitch, push, g.pushR, st, (i * 3 + r) % 11 === 4);
      });
    });
  }

  /* ----------------------------------------------------------- SD8 / SD10 */

  // the two share one frame: three bays of 12 faders, a master, one screen
  function sdBay(P, G, st) {
    const g = G.strip;
    G.banks.forEach((x, b) => bankOfFaders(P, { x, n: 12, seed: b * 5 }, g, st));
    // the master fader with a meter either side
    const mx = G.master.x;
    P.dot(mx, g.dotY, g.dotR, '#08090a');
    P.dot(mx, g.dotY, g.dotR * 0.5, st.ink);
    fader(P, mx, g, st);
    G.master.meters.forEach((x) => {
      if (st.window) st.window(P, x, g);
      ledDots(P, x, g.meterTop, g.meterBot, 20, g.ledR);
    });
    // bank keys down the right of each bank
    G.bankKeys.x.forEach((x, b) => G.bankKeys.y.forEach((y, i) => {
      lcdKey(P, x, y, g.lcdW, g.lcdH, st.bank[b][i], true);
      dotKey(P, x + G.bankKeys.dx, y - 1, g.knobR, st, false);
    }));
    G.keys.forEach(([x, y]) => key(P, x, y, g.btnW, g.btnH, st.mute, false));
    G.rings.forEach(([x, y]) => ring(P, x, y, g.knobR, st.ink));
    // encoder rows over the three bays, their bank keys, and the knobs at each end
    const e = G.grid;
    e.x.forEach((x, b) => {
      encoderGrid(P, e, x, st);
      e.ends.y.forEach((y) => dotKey(P, e.ends.x[b], y, e.pushR, st, false));
      e.keys.y.forEach((y, i) => {
        lcdKey(P, e.keys.x[b], y, g.lcdW, g.lcdH, st.bank[b][i], true);
        dotKey(P, e.keys.x[b] + e.keys.dx, y - 1, g.knobR, st, false);
      });
    });
    // screen, the encoders above it and the channel strip to its right
    const c = G.screen;
    P.screen(c.x, c.y, c.w, c.h, { style: 'digico', page: 'channels', n: 12, seed: 3, bezel: c.b, frame: st.screenFrame, raise: c.b * 0.6 });
    range(12).forEach((i) => {
      encoder(P, G.top.x + i * e.pitch, G.top.y, e.r, st);
      dotKey(P, G.top.x + e.pushDx + i * e.pitch, G.top.push, e.pushR, st, false);
    });
    G.cluster.enc.forEach(([x, y]) => encoder(P, x, y, e.r, st));
    G.cluster.push.forEach(([x, y], i) => dotKey(P, x, y, e.pushR, st, i % 7 === 2));
    G.cluster.rings.forEach(([x, y]) => ring(P, x, y, e.pushR, st.ink));
    G.cluster.keys.forEach(([x, y]) => key(P, x, y, g.btnW, g.btnH, st.mute, false));
    const [jx, jy, jr] = G.cluster.stick;
    P.rect(jx - jr * 1.9, jy - jr * 1.8, jr * 3.8, jr * 3.6, '#101114', jr * 0.4);
    [[-1.3, -1.2], [1.3, -1.2], [-1.3, 1.2], [1.3, 1.2]].forEach(([a, b]) => P.screw(jx + a * jr, jy + b * jr, jr * 0.3));
    P.knob(jx, jy, jr, { h: jr * 3, body: '#2a2c31', top: '#8d9199', ptr: '#8d9199' });
    const [ux, uy, uw, uh] = G.cluster.usb;
    P.rect(ux, uy, uw, uh, '#08090a', 2);
    P.rect(ux + 2, uy + uh * 0.3, uw - 4, uh * 0.35, '#8d9199');
  }

  // print small headings the way the control blocks are titled
  const caption = (P, x, y, t, col, size) => P.text(x, y, t, size, col, 'left', 700);

  /* ------------------------------------------------------------------ SD10 */

  // pixels of DiGiCo's SD10 outline drawing, plan view (1398 mm = 1987 px)
  const SD10 = {
    strip: { pitch: 37.89, lcdDx: 12, lcdY: 785.5, lcdW: 27, lcdH: 21, knobY: 809.5, knobR: 7.6, btnY: 834.5, btnW: 20, btnH: 18, dotY: 867, dotR: 5, slotTop: 875, slotBot: 1042, capW: 16, capL: 34, meterDx: 19, meterTop: 881, meterBot: 1018, ledR: 2.3 },
    banks: [138.2, 721.8, 1380.2],
    master: { x: 1287.6, meters: [1264.7, 1307.3] },
    bankKeys: { x: [617, 1201, 1859], y: [877.5, 924, 970.5, 1017], dx: 30.6 },
    keys: [[609.8, 791.3], [646.2, 791.3], [617, 834.5], [1193.8, 791.6], [1298.5, 786], [1201, 834.5], [1287.6, 834.5], [1851.8, 791.3], [1888.2, 791.3], [1859, 834.5]],
    rings: [[119.3, 784.4], [703, 784.4], [1255.3, 791.6], [1361.3, 784.4]],
    grid: {
      x: [166.2, 749.8, 1406.2], pitch: 36.1, r: 9.6, pushDx: -14.6, pushR: 7.6,
      rows: [[537, 559], [581, 603], [625, 647]],
      ends: { x: [119, 703, 1359], y: [549, 576, 603] },
      keys: { x: [617, 1201, 1857], y: [551, 595, 639], dx: 31 },
    },
    screen: { x: 726, y: 186, w: 435, h: 308, b: 7 },
    top: { x: 749.8, y: 133, push: 146.5 },
    cluster: {
      enc: [...[197.5, 224.7, 251.6, 278.9, 306, 333, 359.6, 387, 414, 441].map((y) => [1237, y]), ...[265, 319, 373, 428].map((y) => [1204.4, y]), ...[260, 286.9, 313.8].map((y) => [1305.5, y]), [1204.4, 133], [1262.5, 133], [1305.8, 553]],
      push: [[1220.7, 170], [1204.4, 194], [1204.4, 221], [1269.5, 226.5], [1269.5, 257], [1269.5, 311.6], [1269.5, 342], [1305.5, 226.5], [1305.5, 342], [1287.6, 361.8], [1287.6, 446], [1269.5, 473.8], [1305.5, 473.8], [1204.4, 343.3], [703, 131], [703, 146]],
      rings: [[1204.4, 289], [1204.4, 397.5], [1276.7, 551]],
      keys: [[1287, 602], [1273, 629], [1301, 629]],
      stick: [1287.6, 405.8, 10],
      usb: [1293, 124, 21, 11],
    },
  };

  const SD10_STYLE = {
    ink: 'rgba(228,232,240,0.75)', encBody: '#5d626b', encTop: '#b9bec6', encPtr: '#22242a',
    btnBody: '#1d1e23', btnTop: '#3a3d45', btnDot: '#c9cdd4', cap: '#c9ced6', capLine: '#2a2d33', tick: 'rgba(232,236,244,0.3)',
    mute: '#2b2d33', lcd: ['#e8eeff'], lcdLit: 0.85, screenFrame: '#c2c6ce',
    bank: [['#e8eeff', '#e8eeff', '#e8eeff', '#e8eeff'], ['#ffd83a', '#ff5247', '#48c8ff', '#48c8ff'], ['#e8eeff', '#e8eeff', '#e8eeff', '#fff2b0']],
    strip(P, x, g) {
      P.frame(x - 8.5, g.dotY - 9, 34, g.slotBot - g.dotY + 18, 'rgba(225,230,240,0.34)', 1, 9);
    },
  };

  // the right hand panel: macro keys, the snapshot and automation keys
  function sd10Right(P, st) {
    const at = (x, y) => [(x + 3680) / 2.75, (y + 280) / 2.75];
    [391, 781, 1172].forEach((x) => ring(P, ...at(x, 441), 6, st.ink));
    ['#f4f6fb', '#bdea52', '#f4f6fb', '#f4f6fb', '#2f9be8', '#f5d22e', '#e8483c', '#f5d22e', '#f4f6fb', '#2f9be8'].forEach((col, i) => {
      const [x, y] = at(406 + i * 121, 564);
      P.rect(x - 18, y - 16.5, 36, 33, '#0b0c0f', 3);
      P.frame(x - 17, y - 15.5, 34, 31, 'rgba(235,238,245,0.4)', 1, 3);
      P.btn(x, y + 2, 28, 22, { c: col, lit: true });
    });
    const push = [[123, 509], [243, 509], [123, 621], [243, 621], [57, 743], [57, 839], [57, 935], [166, 794], [266, 794], [166, 896], [266, 948], [593, 851], [697, 771], [777, 771], [856, 771], [1054, 771], [1134, 771], [1213, 771], [1293, 771], [816, 851], [1054, 851], [1134, 851], [1213, 851], [1293, 851], [697, 935], [777, 935], [856, 935],
      [434, 1037], [518, 1037], [603, 1037], [687, 1037], [772, 1037], [856, 1037], [940, 1037], [1025, 1037], [1407, 739], [1407, 837], [1407, 893], [1407, 953], [1516, 953], [1407, 1052], [1407, 1116]];
    push.forEach(([x, y], i) => dotKey(P, ...at(x, y), 7.6, st, i % 9 === 5));
    [[183, 565], [419, 744], [266, 879], [339, 911], [419, 953], [514, 851], [1094, 935], [1174, 935], [1253, 935], [355, 1037]].forEach(([x, y]) => ring(P, ...at(x, y), 8, st.ink));
    [[936, 781], [936, 944], [1516, 748], [1516, 845], [1516, 1098]].forEach(([x, y]) => encoder(P, ...at(x, y), 9.6, st));
    lcdKey(P, ...at(419, 853), 27, 20, '#ffffff', true);
    const line = 'rgba(225,230,240,0.32)';
    [[36, 700, 500, 290], [660, 735, 320, 240], [1020, 735, 310, 140], [1375, 700, 180, 450], [96, 480, 180, 175]].forEach(([x, y, w, h]) => {
      const [a, b] = at(x, y);
      P.frame(a, b, w / 2.75, h / 2.75, line, 1, 5);
    });
    caption(P, ...at(380, 489), 'MACROS', st.ink, 9);
    caption(P, ...at(380, 700), 'SNAPSHOTS', st.ink, 9);
    caption(P, ...at(680, 718), 'LAYOUT', st.ink, 9);
    caption(P, ...at(1040, 718), 'SOLO', st.ink, 9);
    caption(P, ...at(1390, 690), 'TALK', st.ink, 9);
  }

  function sd10Draw(P) {
    const st = SD10_STYLE;
    const line = 'rgba(225,230,240,0.28)';
    // the glossy inset bays
    [[99, 110, 574, 555], [685, 110, 645, 555], [1341, 110, 574, 555], [99, 731, 574, 350], [685, 731, 645, 350], [1341, 731, 574, 350]].forEach(([x, y, w, h]) => {
      P.rect(x, y, w, h, '#121317', 14);
      P.frame(x, y, w, h, line, 1.6, 14);
    });
    [152, 578, 1004, 1430, 1857].forEach((x) => [98, 677, 720, 1092].forEach((y) => P.screw(x, y, 4.5)));
    P.screw(679, 258, 4.5);
    P.screw(1356, 258, 4.5);
    P.line(72, 694, 1938, 694, 'rgba(230,233,240,0.22)', 2);
    P.line(72, 89, 1938, 89, 'rgba(230,233,240,0.22)', 2);
    // frames round the encoder blocks
    [110, 697, 1350].forEach((x) => P.frame(x, 518, x < 1300 ? 540 : 552, 142, line, 1, 8));
    P.frame(1190, 112, 120, 390, line, 1, 6);
    sdBay(P, SD10, st);
    sd10Right(P, st);
    P.text(1868, 165, 'SD10', 40, '#e9ecf3', 'right', 300);
  }

  /* ------------------------------------------------------------------- SD8 */

  // pixels of DiGiCo's SD8 outline drawing, plan view (1347 mm = 3602 px)
  const row = (x0, n, pitch, y) => range(n).map((i) => [x0 + i * pitch, y]);
  const SD8 = {
    strip: { pitch: 71.3, lcdDx: 17, lcdY: 1491, lcdW: 61, lcdH: 54, knobY: 1538, knobR: 14, btnY: 1586, btnW: 38, btnH: 33, dotY: 1637, dotR: 9, slotTop: 1650, slotBot: 1943, capW: 31, capL: 70, meterDx: 33, meterTop: 1660, meterBot: 1935, ledR: 4.6 },
    banks: [203, 1335, 2603],
    master: { x: 2394, meters: [2354, 2433] },
    bankKeys: { x: [1099, 2231, 3499], y: [1664, 1752, 1840, 1928], dx: 58 },
    keys: [[1085, 1504], [1153, 1504], [1099, 1586], [2217, 1504], [2414, 1494], [2231, 1586], [2394, 1586], [3485, 1504], [3553, 1504], [3499, 1586]],
    rings: [[162, 1491], [1294, 1491], [2333, 1504], [2562, 1491]],
    grid: {
      x: [223, 1355, 2623], pitch: 67.9, r: 14.5, pushDx: 27, pushR: 10.5,
      rows: [[1136, 1090], [1221, 1175], [1306, 1260]],
      ends: { x: [162, 1294, 2562], y: [1116, 1168, 1221] },
      keys: { x: [1099, 2231, 3499], y: [1120, 1205, 1289], dx: 58 },
    },
    screen: { x: 1335, y: 414, w: 817, h: 589, b: 12 },
    top: { x: 1355, y: 343, push: 310 },
    cluster: {
      enc: [[2268, 389], ...[435, 487, 617, 722, 826].map((y) => [2237, y]), [2360, 497], [2428, 497], [2360, 555], [2360, 660], [2360, 718], [2428, 718], [2394, 757], [2394, 921], [2360, 973], [2428, 973], [2373, 1123]],
      push: [...[565, 669, 774, 878].map((y) => [2237, y]), ...[435, 487, 539, 591, 643, 696, 748, 800, 852, 904].map((y) => [2298, y]), [2428, 555], [2428, 607], [2428, 660], [2427, 1123], [1304, 310], [1304, 343], [2237, 310], [2346, 310]],
      rings: [],
      keys: [[2394, 1221], [2367, 1273], [2421, 1273]],
      stick: [2394, 842, 17],
      usb: [2404, 300, 40, 20],
    },
  };

  const SILVER = '#bfc2c8';
  const SD8_STYLE = {
    ink: '#2a2d33', encBody: '#0e0f12', encTop: '#33363e', encPtr: '#eef0f4',
    btnBody: '#111216', btnTop: '#2b2e35', btnDot: '#d8453c', cap: '#1c1d22', capLine: '#eef0f4', tick: 'rgba(25,27,32,0.65)',
    mute: '#22242a', lcd: ['#9a7dff', '#9a7dff', '#7cc8ff'], lcdLit: 0.95, screenFrame: '#c6c9cf',
    bank: [['#b18cff', '#b18cff', '#48c8ff', '#48c8ff'], ['#b18cff', '#e8ea4a', '#48c8ff', '#48c8ff'], ['#ffd83a', '#48c8ff', '#ff5247', '#48d8d0']],
    strip(P, x, g) {
      P.rect(x - 13, g.dotY - 17, 62, g.slotBot - g.dotY + 34, '#aeb2b9', 16);
      this.window(P, x + g.meterDx, g);
    },
    // the dark window each row of meter lamps shows through
    window(P, x, g) {
      P.rect(x - 11, g.meterTop - 8, 22, g.meterBot - g.meterTop + 16, '#15171b', 5);
    },
  };

  function silver(P, x, y, w, h, r) {
    P.rect(x + 2, y + 4, w, h, 'rgba(0,0,0,0.55)', r || 14);
    P.rect(x, y, w, h, SILVER, r || 14);
    P.frame(x + 1, y + 1, w - 2, h - 2, 'rgba(255,255,255,0.45)', 2, r || 14);
  }

  function sd8Draw(P) {
    const st = SD8_STYLE;
    // bay seams
    [[96, 223, 1130, 1161], [1226, 223, 1270, 1161], [2496, 223, 1130, 1161], [96, 1384, 1130, 677], [1226, 1384, 1270, 677], [2496, 1384, 1130, 677]].forEach(([x, y, w, h]) => {
      P.frame(x, y, w, h, 'rgba(210,214,222,0.3)', 2.5);
      [x + 138, x + w / 2, x + w - 138].forEach((sx) => [y + 20, y + h - 20].forEach((sy) => P.screw(sx, sy, 8)));
    });
    // brushed silver panels under the controls
    [[140, 1062, 1062, 292], [1270, 1062, 1075, 292], [2540, 1062, 1066, 292]].forEach(([x, y, w, h]) => silver(P, x, y, w, h));
    silver(P, 1270, 283, 900, 90);
    silver(P, 2190, 370, 280, 660, 20);
    silver(P, 2185, 285, 260, 60);
    silver(P, 2340, 1090, 120, 220, 10);
    silver(P, 2532, 735, 1078, 322);
    [[140, 1445, 1062, 572], [1270, 1445, 1040, 572], [2325, 1462, 156, 555], [2540, 1445, 1066, 572]].forEach(([x, y, w, h]) => silver(P, x, y, w, h, 10));
    // the small glossy panel over the output controls
    P.rect(2581, 313, 960, 386, '#08090b', 6);
    P.frame(2581, 313, 960, 386, 'rgba(225,230,240,0.45)', 3, 6);
    P.frame(2640, 420, 842, 170, 'rgba(225,230,240,0.55)', 4, 14);
    P.text(3061, 508, 'SD8', 112, '#eef0f5', 'center', 800);
    sdBay(P, SD8, st);
    // output and automation keys
    const push = [[2562, 777], [2562, 844], [2562, 911], [2637, 813], [2704, 813], [2637, 885], [2704, 872], [2704, 921], [2755, 895], [2810, 777], [2810, 924], [2874, 852], [2928, 852], [3081, 852],
      ...[3000, 3054, 3108, 3163, 3244, 3298, 3353, 3407].map((x) => [x, 797]), ...[3244, 3298, 3353, 3407].map((x) => [x, 852]), ...[3000, 3054, 3108, 3163, 3271, 3325, 3380].map((x) => [x, 911]),
      ...row(2766, 9, 57.3, 982), [3485, 774], [3485, 842], [3485, 882], [3485, 924], [3485, 992], [3485, 1038]];
    push.forEach(([x, y], i) => dotKey(P, x, y, 13.5, st, i % 11 === 6));
    [[3560, 774], [3560, 842], [3560, 924], [3560, 1019]].forEach(([x, y]) => encoder(P, x, y, 14.5, st));
    lcdKey(P, 2810, 852, 61, 54, '#c46bff', true);
    [[2545, 750, 300, 195], [2980, 765, 205, 165], [3225, 765, 200, 120], [3455, 750, 140, 310]].forEach(([x, y, w, h]) => P.frame(x, y, w, h, 'rgba(30,33,40,0.55)', 2.5, 10));
    caption(P, 2545, 750, 'SNAPSHOTS', st.ink, 22);
    caption(P, 2990, 758, 'LAYOUT', st.ink, 22);
    caption(P, 3235, 758, 'SOLO', st.ink, 22);
    P.text(3590, 270, 'SD8', 62, '#e9ecf3', 'right', 300);
  }

  /* ------------------------------------------------------------------- SD9 */

  // pixels of DiGiCo's SD9 outline drawing, plan view (878 mm = 1975 px)
  function sd9Draw(P) {
    const st = SD9_STYLE;
    const line = 'rgba(225,230,240,0.3)';
    const enc = (x, y) => encoder(P, x, y, 14, st);
    const dot = (x, y, lit) => dotKey(P, x, y, 12.5, st, lit);
    const plain = (x, y) => P.knob(x, y, 12, { body: st.btnBody, top: st.btnTop, ptr: st.btnTop, h: 9, collar: '#0a0a0c' });
    const sq = (x, y, w, h, col) => key(P, x, y, w, h, col || st.key, false);
    // the two inset panels and their screws
    [[133, 169, 1746, 674], [133, 943, 1746, 714]].forEach(([x, y, w, h]) => {
      P.rect(x, y, w, h, '#2e2f34', 22);
      P.frame(x, y, w, h, line, 2, 22);
    });
    [154, 858, 927, 1673].forEach((y) => [331, 1006, 1681].forEach((x) => P.screw(x, y, 7)));
    P.screw(219, 1673, 7);
    P.screw(1794, 1673, 7);
    P.line(113, 886, 1899, 886, 'rgba(0,0,0,0.6)', 5);
    // screen and the keys beside it
    P.screen(662, 218, 686, 484, { style: 'digico', page: 'channels', n: 12, seed: 7, bezel: 9, frame: st.screenFrame, raise: 5 });
    [247, 291, 348, 394, 431, 542, 631].forEach((y, i) => sq(571, y, 31, 27, i === 2 ? '#c8333c' : null));
    // left of the screen
    [[175, 516], [233, 516], [175, 576], [358, 554]].forEach(([x, y], i) => dot(x, y, i === 1));
    [[233, 576], [415, 500], [415, 554], [473, 554], [415, 608], [633, 758], [633, 801]].forEach(([x, y]) => plain(x, y));
    [181, 221, 261, 301, 341, 381, 421, 461].forEach((x, i) => dot(x, 780, i === 0));
    dot(518, 737);
    dot(518, 780);
    // under the screen
    [701, 759, 816, 873, 930, 987, 1044, 1101, 1158, 1216, 1273, 1330, 1467].forEach((x) => enc(x, 771));
    [679, 736, 794, 851, 908, 965, 1022, 1079, 1136, 1193, 1251, 1308, 1445].forEach((x, i) => dot(x, 801, i === 4));
    // the channel strip column to the right of the screen
    [286, 329, 521].forEach((y) => dot(1445, y));
    [400, 485, 570, 655].forEach((y) => enc(1445, y));
    [437, 608].forEach((y) => plain(1445, y));
    [291, 334, 377, 420, 463, 505, 549, 592, 634, 678].forEach((y) => enc(1496, y));
    [[1559, 286], [1616, 286], [1559, 334], [1559, 420], [1587, 468], [1587, 511], [1587, 554]].forEach(([x, y], i) => dot(x, y, i === 5));
    [[1616, 340], [1616, 383], [1616, 425]].forEach(([x, y]) => enc(x, y));
    plain(1559, 608);
    plain(1616, 608);
    // master and monitor controls
    [[1662, 215], [1754, 215], [1805, 293], [1805, 366], [1839, 458], [1839, 548], [1724, 699], [1805, 699]].forEach(([x, y]) => enc(x, y));
    [[1742, 286], [1742, 361], [1702, 452], [1748, 452], [1794, 452], [1771, 495], [1702, 543], [1748, 543], [1794, 543]].forEach(([x, y], i) => dot(x, y, i === 3));
    [692, 720].forEach((y) => ring(P, 1839, y, 6, st.ink));
    P.rect(1815, 203, 36, 16, '#08090a', 2);
    P.rect(1818, 208, 30, 5, '#8d9199');
    sq(1599, 748, 33, 28);
    sq(1828, 801, 34, 27);
    sq(1828, 979, 34, 28);
    // 24 faders in two blocks of 12: meter, label screen, solo, mute, fader
    const xs = [...range(12).map((i) => 310 + i * 60), ...range(12).map((i) => 1042 + i * 60)];
    xs.forEach((x, i) => {
      ledDots(P, x, 1000, 1076, 8, 3.6);
      lcdKey(P, x, 1139, 40, 31, st.lcd[i % st.lcd.length], P.r() < st.lcdLit);
      dot(x, 1189, P.r() < 0.08);
      sq(x, 1230, 32, 28, st.mute);
      P.frame(x - 21, 1257, 42, 303, 'rgba(226,170,182,0.5)', 1.6, 20);
      P.dot(x, 1274, 7.5, '#08090a');
      P.dot(x, 1274, 3.8, st.ink);
      P.fader(x, 1286, 262, { cw: 26, cl: 56, ch: 22, cap: st.cap, line: st.capLine, tick: st.tick, pos: 0.25 + P.r() * 0.5 });
    });
    // the bank keys down both ends
    [196, 1776].forEach((x, side) => {
      [1295, 1369, 1443, 1517].forEach((y, i) => {
        lcdKey(P, x, y, 40, 31, st.bank[side][i], true);
        plain(x + 52, y);
      });
      sq(x, 1230, 32, 28);
    });
    plain(247, 1139);
    plain(1764, 1139);
    P.text(1560, 222, 'SD9', 46, '#e9ecf3', 'center', 300);
  }

  const SD9_STYLE = {
    ink: 'rgba(228,232,240,0.8)', encBody: '#101114', encTop: '#2c2f36', encPtr: '#eef0f4',
    btnBody: '#111216', btnTop: '#24262c', btnDot: '#e0564c', cap: '#17181c', capLine: '#eef0f4', tick: 'rgba(232,236,244,0.34)',
    key: '#1b1c21', mute: '#c22c36', lcd: ['#f4c9d4', '#f4f6fb', '#f4c9d4'], lcdLit: 0.85, screenFrame: '#8f959e',
    bank: [['#f4f6fb', '#f5b98a', '#a9d8ff', '#f4c9d4'], ['#f4f6fb', '#f4c9d4', '#a9d8ff', '#f4f6fb']],
  };

  // the black bar your wrists rest on, the rails along the cheeks and the side fans
  function sd9Extra(shell, { Z, inner, sp }) {
    const at = (list) => list.map(([d, h]) => [Z(d), h]);
    const gloss = std('#0b0c0f', 0.2, 0.45, { key: 'sd9gloss' });
    profileX(shell, at([[34, 60], [7, 61], [2, 74], [3, 88], [10, 98], [24, 103.5], [52, 105], [52, 98], [34, 90]]), inner, gloss, 3);
    const rim = std('#3b3e45', 0.35, 0.7, { key: 'sd9rim' });
    [-1, 1].forEach((sx) => {
      const rail = profileX(shell, at([[448, 148], [646, 220], [650, 208], [452, 136]]), 20, gloss, 3);
      rail.position.x = sx * (sp.W / 2 - sp.cheek.t / 2);
      const x = sx * (sp.W / 2 + 0.6);
      const disc = add(shell, new T.CylinderGeometry(44, 44, 2, 36), gloss, x, 108, Z(668));
      disc.rotation.z = PI / 2;
      [38, 29, 20, 11].forEach((r) => {
        const t = add(shell, new T.TorusGeometry(r, 1.6, 6, 36), rim, x + sx * 1.2, 108, Z(668));
        t.rotation.y = PI / 2;
      });
    });
  }

  /* ------------------------------------------------------------------- S21 */

  // the triangular select keys: an outline with its lamp in the middle
  function tri(P, x, y, r, dir, lamp) {
    const a = { down: PI / 2, up: -PI / 2, left: PI, right: 0 }[dir];
    const pt = (k) => [x + Math.cos(a + (k * 2 * PI) / 3) * r, y + Math.sin(a + (k * 2 * PI) / 3) * r];
    [0, 1, 2].forEach((k) => P.line(...pt(k), ...pt(k + 1), '#8f949c', r * 0.2));
    P.dot(x, y, r * 0.36, lamp || '#3a3d45');
  }

  // pixels of DiGiCo's S21 outline drawing, plan view (763 mm = 1963 px)
  function s21Draw(P) {
    const st = S21_STYLE;
    // the brushed hood along the back, ribbed like the armrest at the front
    const bar = (y0, y1, ribs) => {
      P.rect(113, y0, 1777, y1 - y0, '#adb1b8');
      ribs.forEach(([y, h, c]) => P.rect(113, y, 1777, h, c));
    };
    bar(28, 272, [[30, 26, '#c9cdd3'], [57, 7, '#1a1b20'], [93, 8, '#1a1b20'], [101, 102, '#9a9ea6'], [204, 7, '#1a1b20'], [232, 8, '#1a1b20']]);
    P.rect(113, 273, 1777, 1127, '#121317');
    [255, 752, 1251, 1748].forEach((x) => [281, 1380].forEach((y) => P.screw(x, y, 8)));
    P.rect(113, 716, 1777, 24, '#050608');
    P.line(113, 741, 1890, 741, 'rgba(230,233,240,0.25)', 2);
    P.rect(1610, 1372, 22, 15, '#8d9199', 2);
    P.rect(177, 344, 20, 29, '#08090a', 3);
    P.rect(181, 348, 12, 11, '#8d9199', 2);
    [232, 902].forEach((x, i) => P.screen(x, 347, 562, 269, { style: 'digico', page: 'channels', n: 10, seed: 11 + i, bezel: 6, frame: '#2b2e34', raise: 4 }));
    // the encoders beside the right hand screen, with their coloured collars
    ['#d8343c', '#d8343c', '#36c46a', '#36c46a', '#f0c930', '#f0c930'].forEach((collar, i) => {
      P.knob(1545 + (i % 2) * 56, 394 + i * 43, 16, { body: st.encBody, top: st.encTop, ptr: st.encPtr, h: 38, collar });
    });
    P.knob(1741, 695, 16, { body: st.encBody, top: st.encTop, ptr: st.encPtr, h: 38, collar: '#d8343c' });
    // main meters and the name
    [1800, 1826].forEach((x) => ledDots(P, x, 372, 660, 24, 4.6));
    P.text(1813, 322, 'S21', 44, '#e9ecf3', 'center', 700);
    const banks = [...range(10).map((i) => 262 + i * 55.8), ...range(10).map((i) => 932 + i * 55.8)];
    banks.forEach((x, i) => {
      P.knob(x, 695, 16, { body: st.encBody, top: st.encTop, ptr: st.encPtr, h: 38, collar: '#c8333b' });
      tri(P, x, 840, 22, 'down', i % 9 === 2 ? '#ff4a3d' : i % 7 === 5 ? '#49e06a' : null);
      key(P, x, 895, 33, 28, i % 8 === 6 ? '#b92c34' : st.key, false);
    });
    [...banks, 1741].forEach((x) => {
      P.line(x, 978, x, 1268, 'rgba(170,176,188,0.45)', 7);
      P.line(x, 978, x, 1268, '#030304', 4);
      P.dot(x, 959, 9, '#08090a');
      P.dot(x, 959, 4, st.ink);
      P.fader(x, 970, 302, { cw: 30, cl: 62, ch: 25, cap: st.cap, line: st.capLine, tick: st.tick, pos: 0.25 + P.r() * 0.55 });
    });
    key(P, 1741, 895, 33, 28, st.key, false);
    tri(P, 1545, 840, 24, 'left');
    tri(P, 1663, 840, 24, 'right');
    tri(P, 1601, 988, 24, 'up', '#3aa0ff');
    tri(P, 1601, 1160, 24, 'down', '#3aa0ff');
    [1047, 1102].forEach((y) => key(P, 1545, y, 33, 28, st.key, false));
    // armrest
    bar(1400, 1538, [[1406, 12, '#d2d6dc'], [1421, 7, '#1a1b20'], [1455, 7, '#1a1b20'], [1470, 24, '#c2c6cc'], [1497, 7, '#1a1b20'], [1514, 8, '#1a1b20']]);
  }

  const S21_STYLE = {
    ink: 'rgba(228,232,240,0.8)', encBody: '#121317', encTop: '#33363e', encPtr: '#eef0f4',
    cap: '#dfe2e7', capLine: '#2a2d33', tick: 'rgba(232,236,244,0.3)', key: '#1d1e24',
  };

  /* ------------------------------------------------------------------ SD11 */

  // pixels of DiGiCo's SD11 drawing with end cheeks, plan view (496.8 mm = 1547 px)
  function sd11Draw(P) {
    const st = SD11_STYLE;
    const yellow = '#e8c62c';
    const enc = (x, y) => encoder(P, x, y, 19, st);
    const dot = (x, y, lit) => dotKey(P, x, y, 17, st, lit);
    const plain = (x, y) => P.knob(x, y, 16, { body: st.btnBody, top: st.btnTop, ptr: st.btnTop, h: 12, collar: '#0a0a0c' });
    const sq = (x, y, col) => key(P, x, y, 44, 40, col || st.key, false);
    const box = (x, y, w, h) => P.frame(x, y, w, h, yellow, 3, 12);
    // the grey bars front and back, and the screws of the face panel
    P.rect(114, 0, 1355, 157, '#3b3e44');
    P.rect(114, 1883, 1355, 130, '#3b3e44');
    [[396, 171], [1187, 171], [396, 1867], [1187, 1867], ...[312, 720, 1284, 1699].flatMap((y) => [[128, y], [1456, y]])].forEach(([x, y]) => P.screw(x, y, 9));
    // top row: talkback, solo and macro keys
    [173, 307, 438, 478, 517, 648, 707, 747, 787, 909, 948, 988, 1027, 1067, 1107, 1146, 1186].forEach((x, i) => dot(x, 218, i === 2));
    [235, 362, 569, 838].forEach((x) => enc(x, 222));
    [[150, 254, 265], [420, 192, 180], [690, 192, 180], [886, 192, 322]].forEach(([x, y, w]) => P.line(x, 258, x + w, 258, yellow, 3));
    P.rect(1240, 205, 50, 28, '#08090a', 3);
    P.rect(1244, 214, 42, 8, '#8d9199');
    enc(1411, 232);
    enc(1411, 279);
    // the screen with the quick select keys beside it
    P.screen(262, 317, 954, 702, { style: 'digico', page: 'channels', n: 12, seed: 5, bezel: 10, frame: '#4a4e56', raise: 7 });
    [358, 422, 470, 573, 625, 788, 916].forEach((y, i) => sq(173, y, i === 0 ? '#d8343c' : '#3a1a1e'));
    box(140, 325, 68, 180);
    box(140, 540, 68, 120);
    // the channel strip to the right of the screen
    [[1300, 348], [1300, 410], [1411, 565], [1300, 682], [1411, 690], [1411, 752], [1411, 815], [1355, 993]].forEach(([x, y], i) => dot(x, y, i === 3));
    [[1356, 350], [1356, 413], [1411, 444], [1356, 475], [1411, 506], [1300, 513], [1356, 537], [1356, 599], [1300, 622], [1411, 630], [1356, 662], [1356, 724], [1300, 767], [1356, 787], [1356, 848], [1300, 895], [1356, 911]].forEach(([x, y]) => enc(x, y));
    [[1300, 565], [1300, 818], [1308, 1025], [1403, 1025]].forEach(([x, y]) => plain(x, y));
    box(1262, 318, 186, 640);
    // beside the screen on the left
    [1063, 1111].forEach((y) => plain(173, y));
    [1161, 1208].forEach((y) => dot(173, y));
    plain(228, 1231);
    // the encoders and keys under the screen
    range(12).forEach((i) => {
      const x = 302 + i * 79.1;
      enc(x + 16, 1090);
      dot(x - 16, 1138, i === 7);
    });
    enc(1285, 1090);
    enc(1411, 1090);
    plain(1253, 1138);
    P.line(250, 1176, 1215, 1176, yellow, 3);
    // twelve faders in their capsules
    range(12).forEach((i) => {
      const x = 302 + i * 79.1;
      lcdKey(P, x, 1232, 56, 40, st.lcd[i % st.lcd.length], true);
      plain(x, 1286);
      sq(x, 1340, i === 7 || i === 8 || i === 11 ? '#d8343c' : st.key);
      P.rect(x - 30, 1376, 66, 440, i % 2 ? '#9c9ea3' : '#e4e2d6', 33);
      P.frame(x - 30, 1376, 66, 440, yellow, 3, 33);
      P.line(x, 1418, x, 1790, '#0b0b0d', 9);
      P.dot(x, 1400, 11, '#08090a');
      range(8).forEach((k) => P.dot(x + 25, 1440 + k * 16, 5, k < 2 ? '#e0452f' : k < 3 ? '#e8b12c' : '#2fae55'));
      P.fader(x, 1600 - 180 * ((i * 7) % 11) / 11, 230, { cw: 36, cl: 82, ch: 30, cap: st.cap, line: st.capLine, pos: 0.5 });
    });
    // headphone socket
    P.dot(217, 1395, 28, '#08090a');
    P.arc(217, 1395, 20, '#8d9199', 6, 0, 2 * PI);
    // layer, master screen and fader bank keys
    plain(1340, 1231);
    sq(1411, 1231);
    sq(1340, 1340);
    sq(1411, 1340, '#3a1a1e');
    [1441, 1542, 1643, 1744].forEach((y, i) => {
      lcdKey(P, 1340, y, 58, 40, ['#e8c62c', '#f4f6fb', '#f4f6fb', '#48c8ff'][i], true);
      plain(1411, y);
    });
    box(1296, 1200, 150, 590);
    P.text(1420, 1843, 'SD11', 44, '#eef0f5', 'right', 700);
  }

  const SD11_STYLE = {
    ink: '#e8c62c', encBody: '#101114', encTop: '#2c2f36', encPtr: '#eef0f4',
    btnBody: '#1b1c21', btnTop: '#8a8e96', btnDot: '#e0564c', cap: '#141519', capLine: '#eef0f4',
    key: '#1d1e24', lcd: ['#cfe3ff', '#f4f6fb'],
  };

  // the grey padded bars at the front and back
  function sd11Extra(shell, { Z, inner }) {
    const at = (list) => list.map(([d, h]) => [Z(d), h]);
    const grey = std('#383b41', 0.6, 0.15, { key: 'sd11bar' });
    profileX(shell, at([[26, 80], [11, 80.3], [2.7, 94.6], [-0.6, 127.6], [10.8, 147.6], [19.3, 149.8], [38, 153], [38, 134], [27, 112]]), inner + 1, grey, 2);
    profileX(shell, at([[592, 250.8], [611, 254], [623.3, 254], [634.6, 237.5], [639.3, 206], [624.4, 185.4], [592, 177]]), inner + 1, grey, 2);
  }

  /* ------------------------------------------------------------------- SD5 */

  // pixels of DiGiCo's SD5 outline drawing, plan view (1465 mm = 1956 px)
  function sd5Draw(P) {
    const st = SD5_STYLE;
    const line = 'rgba(214,220,232,0.3)';
    const enc = (x, y) => encoder(P, x, y, 11.5, st);
    const dot = (x, y, lit) => dotKey(P, x, y, 9, st, lit);
    const sq = (x, y, w, h, col) => key(P, x, y, w, h, col || st.key, false);
    const lcd = (x, y, w, h, i) => lcdKey(P, x, y, w, h, st.lcd[i % st.lcd.length], P.r() < 0.8);
    const fad = (x, i) => {
      P.line(x, 866, x, 1022, 'rgba(170,176,190,0.4)', 7);
      P.line(x, 866, x, 1022, '#030304', 4);
      P.dot(x, 864, 6.5, '#08090a');
      P.dot(x, 1024, 6.5, '#08090a');
      P.fader(x, 870, 150, { cw: 17, cl: 36, ch: 15, cap: st.cap, line: st.capLine, pos: 0.25 + ((i * 5) % 9) / 18 });
    };
    // panels and seams
    [[72, 230, 610, 525], [1306, 230, 612, 525], [72, 760, 610, 320], [686, 760, 616, 320], [1306, 760, 612, 320], [686, 548, 616, 207]].forEach(([x, y, w, h]) => {
      P.rect(x + 3, y + 3, w - 6, h - 6, st.panel, 6);
      P.frame(x + 3, y + 3, w - 6, h - 6, line, 2, 6);
    });
    [146, 379, 613, 1376, 1610, 1843].forEach((x) => [243, 746, 770, 1069].forEach((y) => P.screw(x, y, 6)));
    [761, 995, 1228].forEach((x) => [746, 770, 1069].forEach((y) => P.screw(x, y, 6)));
    // the two side bays are the same layout
    [0, 1231].forEach((dx, side) => {
      ring(P, 103 + dx, 264, 8, st.ink);
      dot(103 + dx, 285);
      [312, 338, 358, 401, 421, 489, 543].forEach((y, i) => sq(103 + dx, y, 21, 17, i === 3 ? '#c8333c' : null));
      P.screen(145 + dx, 296, 407, 291, { style: 'digico', page: 'channels', n: 12, seed: 2 + side * 9, bezel: 7, frame: '#2b2e36', raise: 5 });
      [[623, 264], [627, 282], [650, 282], [627, 307], [650, 307]].forEach(([x, y]) => dot(x + dx, y));
      [332, 357, 383, 408, 433, 459, 484, 509, 542, 567, 592].forEach((y) => enc(650 + dx, y));
      [345, 395, 446, 497].forEach((y) => enc(604 + dx, y));
      [354, 405, 456, 506, 555, 597].forEach((y) => dot(627 + dx, y, y === 405));
      dot(593 + dx, 526);
      P.rect(595 + dx, 545, 8, 32, '#08090a', 3);
      [596, 608, 620].forEach((x) => dot(x + dx, 596));
      [622, 642, 662].forEach((y) => dot(603 + dx, y));
      lcd(630 + dx, 637, 32, 30, side);
      [[602, 696], [657, 696], [602, 719], [657, 719], [103, 623], [125, 623], [113, 673], [113, 708]].forEach(([x, y]) => dot(x + dx, y));
      lcd(568 + dx, 652, 36, 30, 1);
      lcd(568 + dx, 702, 36, 30, 2);
      lcd(630 + dx, 702, 36, 30, 3);
      range(12).forEach((i) => {
        const x = 165 + dx + i * 33.4;
        enc(x, 640);
        dot(x, 665, (i + side) % 7 === 3);
        enc(x, 690);
        dot(x, 715);
      });
      // faders
      dot(110 + dx, 827);
      range(12).forEach((i) => {
        const x = 154 + dx + i * 35.2;
        sq(x, 797, 21, 18, i % 9 === 4 + side ? '#c8333c' : null);
        lcd(x, 827, 31, 33, i + side);
        fad(x, i + side * 3);
      });
      sq(590 + dx, 858, 20, 16);
      [893, 927, 961, 995, 1030].forEach((y, i) => lcd(590 + dx, y, 34, 31, i));
    });
    // the middle bay: master controls, faders and a master fader
    [716, 746, 788, 841, 868, 894, 920, 965, 1008, 1035, 1062, 1088, 1158, 1184, 1237, 1265].forEach((x, i) => dot(x, 570, i === 0));
    [[731, 600], [767, 600], [749, 618], [731, 636], [767, 636]].forEach(([x, y]) => dot(x, y));
    range(10).forEach((i) => lcd(840 + i * 41.5, 618, 37, 31, i + 4));
    [616, 642, 666].forEach((y) => dot(1269, y));
    [717, 749, 781, 813, 845].forEach((x) => [670, 693].forEach((y) => dot(x, y)));
    [[880, 676], [880, 698], [880, 721], [995, 702], [1112, 664], [1112, 688], [1228, 676]].forEach(([x, y]) => dot(x, y));
    [[925, 684], [995, 676], [1090, 688]].forEach(([x, y]) => enc(x, y));
    lcd(1171, 688, 36, 31, 0);
    [741, 768, 795, 821, 880, 912, 939, 979, 1011, 1043, 1071, 1112, 1152, 1189].forEach((x) => dot(x, 721));
    sq(1269, 721, 20, 16);
    P.frame(694, 776, 602, 286, line, 2, 8);
    dot(712, 827);
    range(12).forEach((i) => {
      const x = 769 + i * 35.2;
      sq(x, 797, 21, 18);
      lcd(x, 827, 31, 33, i + 6);
      fad(x, i + 7);
    });
    sq(1206, 797, 30, 24, '#3a3d45');
    sq(1254, 797, 24, 20);
    lcd(1254, 827, 31, 33, 0);
    fad(1254, 3);
    sq(1206, 858, 20, 16);
    [893, 927, 961, 995, 1030].forEach((y, i) => lcd(1206, y, 34, 31, i + 2));
    // armrest
    P.rect(72, 1082, 1846, 66, '#1b1d23', 12);
    P.line(72, 1100, 1918, 1100, 'rgba(220,226,238,0.22)', 3);
  }

  const SD5_STYLE = {
    ink: 'rgba(228,232,240,0.75)', panel: '#1a1d25', encBody: '#41464f', encTop: '#aab0ba', encPtr: '#15171c',
    btnBody: '#0f1014', btnTop: '#2b2e36', btnDot: '#aab0bb', cap: '#c3c7ce', capLine: '#23252b', key: '#23252d',
    lcd: ['#e8eeff', '#e8eeff', '#9a7dff', '#48c8ff'],
  };

  // the meter screens under the hood, the hood's lip and the side handles
  function sd5Extra(shell, { Z, inner, sp }) {
    const at = (list) => list.map(([d, h]) => [Z(d), h]);
    profileX(shell, at([[714, 428], [731, 425], [731, 458], [722, 454], [714, 437]]), inner, std('#23262e', 0.3, 0.6, { key: 'sd5lip' }), 2);
    const rail = std('#8b919c', 0.3, 0.85, { key: 'sd5rail' });
    [-1, 1].forEach((sx) => {
      const c = profileX(shell, at([[3, 171], [19, 185], [289, 195.5], [707, 330], [746, 408], [744, 402], [704, 325], [288, 190], [19, 179.5], [4, 167]]), 3, rail, 0);
      c.position.x = sx * (sp.W / 2 - 1);
      const x = sx * (inner / 2 + 0.6);
      const hole = add(shell, new T.BoxGeometry(2, 88, 128), std('#08090b', 0.6, 0.2, { key: 'sd5hole' }), x, 58, Z(652));
      hole.castShadow = false;
      add(shell, new T.BoxGeometry(5, 16, 108), rail, x + sx * 2, 92, Z(652));
    });
  }

  /* ---------------------------------------------------------------- Q225DS */

  // pixels of DiGiCo's Quantum 225 line drawing, plan view (1123.6 mm = 1772 px);
  // the DS carries a second screen bay where the 225 has its monitor arm
  function q225dsDraw(P) {
    const st = Q225_STYLE;
    const red = '#b01e2c';
    const enc = (x, y, collar) => P.knob(x, y, 13, { body: st.encBody, top: st.encTop, ptr: st.encPtr, h: 27, collar: collar || '#0a0a0c' });
    const dot = (x, y, lit) => dotKey(P, x, y, 11.5, st, lit);
    const plain = (x, y) => P.knob(x, y, 11, { body: st.btnBody, top: st.btnTop, ptr: st.btnTop, h: 9, collar: '#0a0a0c' });
    const sq = (x, y, w, h, col) => key(P, x, y, w, h, col || st.key, false);
    const panel = (x, y, w, h) => {
      P.rect(x, y, w, h, st.panel, 6);
      P.frame(x + 4, y + 4, w - 8, h - 8, red, 3, 6);
    };
    panel(76, 289, 734, 456);
    panel(815, 289, 911, 456);
    panel(76, 752, 734, 440);
    panel(815, 752, 911, 440);
    [120, 335, 550, 765, 860, 1133, 1406, 1679].forEach((x) => [735, 762, 1182].forEach((y) => P.screw(x, y, 6)));
    const screw = (x) => [304, 1182].forEach((y) => P.screw(x, y, 6));
    screw(760);
    // the two screen bays, the left one a copy of the right
    [739, 0].forEach((off, bay) => {
      const at = (x) => x - off;
      P.screen(at(860), 296, 534, 328, { style: 'digico', page: 'channels', n: 12, seed: 6 + bay * 13, bezel: 10, frame: '#c9ccd2', raise: 5 });
      [313, 429, 551, 605].forEach((y) => dot(at(1455), y));
      [['#d8343c', 355], ['#3fd06a', 407], ['#f0d22e', 458], ['#3fd06a', 510]].forEach(([c, y]) => enc(at(1455), y, c));
      [361, 413, 465, 517].forEach((y) => plain(at(1483), y));
      const collars = ['#d8343c', '#2f7dff', '#2f7dff', '#3fd06a', '#3fd06a', '#f0d22e', '#f0d22e', '#d8343c', '#d8343c', '#2f7dff', '#3fd06a', '#f0d22e', '#d8343c'];
      [318, 344, 370, 396, 422, 448, 474, 500, 526, 558, 584, 610].forEach((y, i) => enc(at(1513), y, collars[i + 1]));
      [676, 702].forEach((y) => {
        plain(at(836), y);
        dot(at(868), y);
      });
      range(12).forEach((i) => {
        P.frame(at(889 + i * 42), 659, 42, 58, 'rgba(176,30,44,0.75)', 2, 4);
        enc(at(910 + i * 42), 683, '#2f6dff');
        dot(at(910 + i * 42), 704, i === 4 && bay === 0);
      });
      lcdKey(P, at(1424), 664, 30, 24, '#e8b12c', true);
    });
    // master controls down the right
    [[1616, 287], [1664, 287], [1616, 338], [1664, 338]].forEach(([x, y], i) => lcdKey(P, x, y, 34, 30, ['#3fd06a', '#c46bff', '#48c8ff', '#f0d22e'][i], true));
    [[1576, 308], [1703, 308], [1576, 361], [1703, 361], [1576, 406], [1608, 577], [1671, 577], [1703, 577], [1576, 613], [1624, 613], [1655, 613], [1574, 652]].forEach(([x, y]) => plain(x, y));
    [[1608, 406], [1640, 406], [1671, 406], [1703, 406], [1592, 439], [1624, 439], [1655, 439], [1640, 465], [1592, 491], [1624, 491], [1655, 491], [1608, 540], [1671, 540], [1703, 540], [1577, 577], [1668, 641], [1668, 663]].forEach(([x, y], i) => dot(x, y, i === 7));
    enc(1686, 445);
    enc(1686, 498);
    enc(1604, 658, '#3fd06a');
    enc(1698, 658);
    lcdKey(P, 1640, 553, 30, 20, '#101828', true);
    tri(P, 1590, 701, 24, 'left', '#ff4a3d');
    tri(P, 1690, 701, 24, 'right', '#3a6dff');
    // faders: two banks of twelve and a master
    const bank = (x0) => range(12).map((i) => x0 + i * 44);
    [...bank(159), ...bank(899), 1640].forEach((x, i) => {
      tri(P, x, 851, 20, 'down', i % 3 === 0 ? '#46d066' : null);
      sq(x, 880, 30, 24, i % 7 === 2 ? '#b01e2c' : null);
      P.rect(x - 17, 905, 34, 228, 'rgba(176,30,44,0.16)', 6);
      P.line(x, 938, x, 1112, '#030304', 6);
      P.dot(x, 927, 7, '#08090a');
      P.dot(x, 927, 3, st.ink);
      P.fader(x, 935, 180, { cw: 22, cl: 40, ch: 18, cap: st.cap, line: st.capLine, tick: st.tick, pos: 0.2 + ((i * 7) % 11) / 18 });
    });
    ledDots(P, 1672, 930, 1110, 16, 4);
    [115, 703, 735, 854, 1444, 1475].forEach((x) => plain(x, 812));
    [774, 1514].forEach((x) => sq(x, 812, 36, 28));
    [760, 1500].forEach((x, side) => [880, 937, 993, 1050, 1106].forEach((y, i) => {
      lcdKey(P, x - 34, y, 30, 24, i === 1 ? '#f0d22e' : '#1d1e24', i === 1);
      plain(x, y);
    }));
    lcdKey(P, 1640, 801, 40, 18, '#1d1e24', true);
    sq(1689, 812, 34, 26);
    sq(1640, 880, 30, 24);
    P.text(1716, 1172, 'Quantum 225DS', 30, '#e9ecf3', 'right', 300);
  }

  const Q225_STYLE = {
    ink: 'rgba(228,232,240,0.75)', panel: '#121216', encBody: '#101114', encTop: '#2c2f36', encPtr: '#eef0f4',
    btnBody: '#111216', btnTop: '#8c919b', btnDot: '#c9cdd4', cap: '#1c1d22', capLine: '#eef0f4', tick: 'rgba(232,236,244,0.22)', key: '#1b1c21',
  };

  // red edging along the cheeks and the ribbed armrest
  function q225Extra(shell, { Z, inner, sp }) {
    const at = (list) => list.map(([d, h]) => [Z(d), h]);
    const red = std('#c0182a', 0.3, 0.5, { key: 'q225red' });
    [-1, 1].forEach((sx) => {
      const c = profileX(shell, at([[2, 93], [37, 104.5], [342, 126.7], [380, 137.5], [688, 356.6], [699, 378], [694.5, 394], [678.5, 405], [645, 419.5], [643, 414], [674, 401], [689, 391], [692, 378], [683, 360], [377, 141], [340, 130.5], [37, 108.5]]), 6, red, 0);
      c.position.x = sx * (sp.W / 2 - 3);
    });
    const rib = std('#2a2c31', 0.35, 0.6, { key: 'q225rib' });
    [[10, 98.5], [24, 101.5], [38, 104], [52, 105]].forEach(([d, h]) => add(shell, new T.BoxGeometry(inner, 4, 6), rib, 0, h, Z(d)));
  }

  /* ----------------------------------------------------------------- specs */

  const BLACK = { body: '#111216', surface: '#15161a', plate: '#1d1f25', cheek: '#0e0f12', text: '#eceef3', dim: '#8d93a0', accent: '#3aa0ff' };

  kit.specs['dg-sd10'] = {
    W: 1398, D: 818, H: 285, skin: BLACK,
    front: [[34, 3], [34, 36], [19, 36.5], [0, 67], [8, 84], [26, 95], [48, 93]],
    deck: [[48, 93], [299, 114], [343, 120], [740, 262]],
    rear: [[752, 272], [776, 284], [790, 280], [799, 244], [799, 190], [793, 182], [793, 3]],
    rearD: 793, rearH: 180,
    cheek: {
      t: 42, col: '#101114', metal: 0.3, rough: 0.28,
      outline: [[19, 36.5], [0, 67], [3, 80], [12, 92], [26, 96], [87, 101], [261, 117], [299, 119], [339, 124], [358, 131], [362, 127], [685, 250], [748, 273], [760, 279], [774, 286], [784, 282], [799, 241], [799, 190], [793, 182], [393, 36.5]],
    },
    // the sockets standing off the back
    blocks: [{ pts: [[70, 790], [1328, 790], [1328, 818], [70, 818]], y0: 45, y1: 185, col: '#191a1e', bevel: 5 }],
    plan: traced(11, -9.3, 1398 / 1987, sd10Draw),
  };

  kit.specs['dg-sd8'] = {
    W: 1347, D: 813, H: 254, skin: BLACK,
    front: [[274, 4], [200, 24], [110, 45], [40, 68], [0, 84], [0, 96], [5, 106], [24, 116]],
    deck: [[54, 117], [306, 126], [742, 250]],
    rear: [[760, 251], [773, 243], [810, 110], [810, 84], [790, 54], [774, 47], [774, 4]],
    rearD: 774, rearH: 110,
    cheek: {
      t: 12, col: '#9fa3aa', metal: 0.85, rough: 0.32,
      outline: [[0, 84], [0, 93], [3, 105], [10, 112], [25, 116], [306, 127], [757, 254], [769, 251], [774, 243], [810, 110], [812, 101], [810, 84], [802, 67], [789, 54], [772, 44], [750, 41], [711, 58], [655, 97], [608, 118], [543, 132], [492, 127], [449, 116], [393, 93], [350, 71], [307, 50], [264, 32], [212, 25], [169, 28], [113, 41], [48, 60], [10, 71]],
    },
    plan: traced(60, 34.6, 1347 / 3602, sd8Draw),
  };
  kit.specs['dg-sd9'] = {
    W: 878, D: 785, H: 262, skin: { ...BLACK, body: '#17181c', surface: '#26272c' },
    front: [[36.7, 7.5], [36.7, 41], [24, 44], [14, 52], [11, 73], [13, 86], [19, 94], [28, 99.5]],
    deck: [[28, 99.5], [87, 104], [90, 100], [368, 123], [412, 128], [712, 237], [735, 245]],
    rear: [[732, 254], [755, 261.5], [763, 257], [778, 216], [778, 49], [771, 41], [771, 7.5]],
    rearD: 778, rearH: 170,
    cheek: {
      t: 42, col: '#8d1a27', metal: 0.15, rough: 0.34,
      outline: [[22.5, 41.2], [6.5, 49.8], [3, 73.5], [6.5, 86.5], [13.8, 95], [28, 99.5], [87, 104.5], [90, 100.5], [333, 121], [333, 126], [411, 134], [431, 140], [434, 137], [664, 221], [663, 226], [731, 252], [755, 262], [763, 258], [778, 216], [778, 49], [770, 41]],
    },
    plan: traced(19, 4.4, 878 / 1975, sd9Draw),
    extra: sd9Extra,
  };
  kit.specs['dg-s21'] = {
    W: 763, D: 586, H: 295, skin: { ...BLACK, body: '#121316', surface: '#121317' },
    front: [[70, 6], [61, 42], [16.6, 41.2], [6, 45], [0, 57.6]],
    deck: [[2.4, 66.7], [6.9, 71.8], [40, 92], [310, 111], [314, 112.5], [479, 251.4], [486, 278.7], [516, 294.5], [558, 295], [575, 286.8]],
    rear: [[585, 274], [586, 268], [586, 236], [527, 187], [527, 6]],
    rearD: 527, rearH: 180,
    cheek: {
      t: 36, col: '#141519', metal: 0.2, rough: 0.45,
      outline: [[16.6, 41.2], [6, 45], [0, 57.6], [2.4, 66.7], [6.9, 72], [34, 90.6], [40, 92.6], [310, 111.6], [314, 113], [479, 252], [480.5, 255], [480.5, 271], [486, 279], [505.6, 292], [516, 295], [558, 295], [575, 287], [585, 274], [586, 268], [586, 236], [374.8, 58.5], [361.6, 53.3]],
    },
    // the little lamps under the hood
    glows: range(5).map((i) => ({ u0: 120 + i * 128, u1: 134 + i * 128, h: 268, d: 479.5, col: '#e8f2ff', t: 4, w: 2 })),
    plan: traced(20, 27, 763 / 1963, s21Draw),
  };
  kit.specs['dg-sd11'] = {
    W: 496.8, D: 638.7, H: 253, skin: { ...BLACK, body: '#121316', surface: '#121317' },
    front: [[57, 0], [41, 82], [26, 80.7], [11.4, 81], [3.3, 95], [0, 127.6], [11.4, 147]],
    deck: [[19.5, 149], [38, 152.3], [592, 249.8], [611, 253]],
    rear: [[623, 253], [634, 237], [638.7, 206], [624, 186], [592, 178], [548, 163], [548, 0]],
    rearD: 548, rearH: 165,
    cheek: {
      t: 31, col: '#3a3d43', metal: 0.12, rough: 0.6,
      outline: [[26, 80.7], [11.4, 81], [3.3, 95], [0, 127.6], [11.4, 147.5], [19.5, 149.5], [611, 253], [623, 253.2], [634, 237], [638.7, 206], [624, 186], [565, 169], [554, 173], [525, 191], [432, 176], [400, 135], [382, 118], [360, 104], [320, 98], [211, 94], [195, 100], [184, 111], [93, 105.5], [66.7, 84]],
    },
    plan: traced(18, 10, 496.8 / 1547, sd11Draw),
    extra: sd11Extra,
  };
  // the side bays stand proud of the sunken middle one
  const sd5Bay = (x0, x1) => ({ x0, x1, top: [[445, 247.5], [706.7, 332], [730, 339]], edge: 0, col: '#16181e', plan: (P) => traced(16, 25, 1465 / 1956, sd5Draw)(P) });

  kit.specs['dg-sd5'] = {
    W: 1465, D: 838, H: 458, skin: { ...BLACK, body: '#16181e', surface: '#111319' },
    front: [[199, 3], [168, 73], [66, 73], [66, 115], [28, 115.7], [15, 119.6], [5.7, 130.4], [1.3, 165.4], [2.5, 173.6]],
    deck: [[18.4, 186.3], [288.9, 196.5], [445, 247], [640, 250], [700, 300], [730, 340]],
    rear: [[730, 430], [723, 452.9], [736, 458], [796, 458], [809, 451.6], [838, 400.7], [839, 384.8], [796, 127], [764.5, 105], [753, 105], [753, 3]],
    rearD: 796, rearH: 130,
    cheek: {
      t: 35, col: '#121318', metal: 0.3, rough: 0.42,
      outline: [[1.3, 165.4], [5.7, 130.4], [15, 119.6], [28, 115.7], [155, 104.9], [764.5, 104.9], [790, 120.8], [796, 127], [839, 384.8], [838, 400.7], [809, 451.6], [796, 458], [736, 458], [723, 452.9], [714, 435.7], [717, 427], [746.8, 408], [706.7, 332], [288.9, 197], [18.4, 186.8], [2.5, 173.6]],
    },
    humps: [sd5Bay(35, 535), sd5Bay(930, 1430)],
    pods: [
      { x: 0, d: 648, h: 249, w: 332, ht: 204, tilt: 65, bezel: 12, t: 22, screen: { style: 'digico', page: 'channels', n: 12, seed: 21 } },
      { x: 249 - 732.5, d: 726, h: 344, w: 316, ht: 80, tilt: 90, bezel: 6, t: 8, screen: { style: 'digico', page: 'bridge', n: 18, seed: 4 } },
      { x: 1171 - 732.5, d: 726, h: 344, w: 316, ht: 80, tilt: 90, bezel: 6, t: 8, screen: { style: 'digico', page: 'bridge', n: 18, seed: 11 } },
    ],
    plan: traced(16, 25, 1465 / 1956, sd5Draw),
    extra: sd5Extra,
  };
  kit.specs['dg-q225ds'] = {
    W: 1123.6, D: 799.9, H: 436, skin: { ...BLACK, body: '#111215', surface: '#121216' },
    front: [[132, 3], [70, 46], [13, 73], [0, 92], [11, 99.7]],
    deck: [[36.8, 103.5], [341.6, 125.7], [379.8, 136.5], [688, 355.6]],
    rear: [[698.5, 377.8], [694, 393.7], [678, 404.5], [645, 419], [642, 427], [659, 435.7], [736.6, 423.5], [769.7, 392.4], [766, 343], [754, 336.6], [758, 3]],
    rearD: 758, rearH: 260,
    cheek: {
      t: 37, col: '#0e0f12', metal: 0.35, rough: 0.3,
      outline: [[0, 92], [11, 99.7], [36.8, 104], [341.6, 126], [379.8, 137], [688, 356], [698.5, 378], [694, 394], [678, 405], [645, 419], [642, 427], [659, 435.7], [736.6, 423.5], [769.7, 392.4], [766, 343], [754, 336.6], [691, 289], [532, 181], [462, 133], [430, 86], [417, 60], [373, 54], [247, 53], [120, 48], [69, 51], [13, 73]],
    },
    plan: traced(14, 38.4, 1123.6 / 1772, q225dsDraw),
    extra: q225Extra,
  };
})();
