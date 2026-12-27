/*
 * Preamps, converters and interfaces for the rack builder, laid out from
 * front-on and rear photos where there are any. Fronts are in photo pixels
 * across a 1200px panel, as in units.js; each back is listed part by part
 * (see `layout` in rear.js). Model names only, no maker names or logos; the
 * `find` words are never shown.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const add = SP.rackUnits.add;
  const PRE = 'Preamps & channel strips';
  const IO = 'Interfaces & converters';
  const PI = Math.PI;
  const WHITE = '#eef0ee';
  const FAINT = 'rgba(232,234,232,0.74)';

  /* ------------------------------------------------------------ helpers */

  const txt = (F, s, x, y, size = 5.5, col = FAINT, o) => F.text(s, x, y, size, col, o);
  const left = (F, s, x, y, size = 5.2, col = FAINT, o = {}) => F.text(s, x, y, size, col, { align: 'left', ...o });
  const right = (F, s, x, y, size = 5.2, col = FAINT) => F.text(s, x, y, size, col, { align: 'right' });
  const rule = (F, pts, col = FAINT, lw = 1) => { for (let i = 1; i < pts.length; i++) F.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, lw); };
  const shadeDown = (F, stops) => F.rect(0, 0, 1200, F.H, F.p.grad(0, 0, 0, F.H * F.k, stops));
  // a raised round part, recorded so the 3D rack can stand it off the panel
  const raise = (F, x, y, r, col) => F.p.knobs.push({ x: x * F.k, y: y * F.k, r: r * F.k, col });
  // an encoder cap with no pointer, with an optional bright ring around it
  const cap = (F, x, y, r, col = '#141518', ring, ringW = 3) => {
    F.circle(x + r * 0.08, y + r * 0.16, r * 1.05, 'rgba(0,0,0,0.45)');
    if (ring) F.circle(x, y, r + ringW * 0.6, ring);
    F.circle(x, y, r, col, { stroke: '#3c3f45', sw: 1.2 });
    F.circle(x - r * 0.12, y - r * 0.14, r * 0.66, 'rgba(255,255,255,0.07)');
    raise(F, x, y, r * 0.92, col);
  };
  const arc = (F, x, y, r, from, to, col, lw) => {
    const c = F.p.c, k = F.k;
    c.strokeStyle = col; c.lineWidth = lw * k;
    c.beginPath(); c.arc(x * k, y * k, r * k, ((from - 90) * PI) / 180, ((to - 90) * PI) / 180); c.stroke();
  };
  // a status lamp shaped as a short bar
  const bar = (F, x, y, on, col = '#ffb021', w = 14) => {
    if (on) F.rect(x - w / 2 - 2, y - 4.4, w + 4, 8.8, col + '44', { r: 3 });
    F.rect(x - w / 2, y - 2.2, w, 4.4, on ? col : '#2a2b30', { r: 1.5 });
  };
  const lamp = (F, x, y, on, col = '#ff3b30', r = 3.2) => (on ? F.led(x, y, col, r) : F.offled(x, y, col, r));
  // a quarter-inch socket on a panel, with its hexagonal nut
  const nut = (F, x, y, r = 14) => {
    F.circle(x, y, r, '#17181b', { stroke: '#54575e', sw: 1.4 });
    F.circle(x, y, r * 0.78, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#f0f1f3'], [0.6, '#9da1a6'], [1, '#4b4e52']]));
    F.circle(x, y, r * 0.46, '#050506');
  };
  // a combined XLR and jack socket
  const combo = (F, x, y, r = 27) => {
    F.circle(x, y, r + 2.5, '#0b0b0d');
    F.circle(x, y, r, '#1d1e22', { stroke: '#4a4d54', sw: 2.4 });
    F.circle(x, y, r * 0.72, '#0d0e10');
    F.circle(x, y, r * 0.3, '#000000', { stroke: '#63666d', sw: 1.4 });
    [[-0.48, -0.2], [0.48, -0.2], [0, 0.52]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.1, '#000000', { stroke: '#6b6e75', sw: 1 }));
    F.rect(x - r * 0.18, y - r * 0.92, r * 0.36, r * 0.16, '#575a61', { r: 1.5 });
  };
  const phones = (F, x, y, col = FAINT) => {
    arc(F, x, y + 2, 8, -90, 90, col, 1.8);
    F.rect(x - 10, y + 1, 4, 8, col, { r: 1.5 });
    F.rect(x + 6, y + 1, 4, 8, col, { r: 1.5 });
  };
  const padlock = (F, x, y, col = FAINT) => {
    arc(F, x, y - 3, 3.4, -90, 90, col, 1.5);
    F.rect(x - 5, y - 3, 10, 8, col, { r: 1.5 });
  };
  const led = (F, x, y, col, lit, r = 7) => {
    F.circle(x, y, r + 2.5, '#17181c', { stroke: '#383a40', sw: 1 });
    if (lit) F.led(x, y, col, r * 0.62); else F.offled(x, y, col, r * 0.62);
  };
  // the standard rack screws, without the ear seam
  const ears = (F, extra) => F.ears(extra || [], { line: false });

  /* -------------------------------------------- network audio (red ends) */

  // the five share their ends, window, badge and network lamps
  const redNet = (model, opts, body) => (F) => {
    F.panel('#c8262d', { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(255,170,170,0.2)'], [0.3, 'rgba(255,80,80,0)'], [1, 'rgba(60,0,0,0.3)']]);
    [105, 1095].forEach((x) => { F.line(x, 2, x, 108, 'rgba(80,0,0,0.65)', 2.4); F.line(x + 2.6, 2, x + 2.6, 108, 'rgba(255,200,200,0.3)', 1.2); });
    [1, 1193].forEach((x) => F.rect(x, 39, 6, 34, 'rgba(255,190,190,0.3)', { r: 2 }));
    F.rect(281, 14.5, 640, 81, 'rgba(255,190,190,0.28)', { r: 21 });
    F.rect(284, 17, 635, 76, '#0a0a0c', { r: 19 });
    txt(F, 'REDNET', 320, 35, 8.6, '#cfd2d7', { spacing: 1 });
    txt(F, model, 320, 46.5, 11.5, '#f4f5f7');
    F.rect(296, 55, 48, 3.6, '#9a9ea6', { r: 1 });
    [['PSU A', 69, true], ['PSU B', 81, false]].forEach(([t, y, on]) => { bar(F, 305, y, on, '#9cf23c'); left(F, t, 317, y, 4.8); });
    txt(F, 'NETWORK', 372, 28, 5.2, WHITE);
    [['PRIMARY', 41, opts.net], ['SECONDARY', 61, opts.net], ['LOCKED', 81, opts.locked]].forEach(([t, y, on]) => { bar(F, 354, y, on, '#9cf23c'); left(F, t, 363.5, y, 4.4, FAINT, { max: 36 }); });
    txt(F, 'SAMPLE RATE', 426, 28, 5.2, WHITE);
    [['44.1 kHz', 41], ['48 kHz', 51, true], ['x2', 61, opts.x2], ['x4', 71], ['PULL', 81]].forEach(([t, y, on]) => { bar(F, 408, y, on); left(F, t, 419, y, 4.6); });
    body(F);
    F.rect(1045, 37.5, 50, 36, '#260a0c', { r: 8 });
    F.rect(1048, 40, 44, 31, '#121214', { r: 6 });
    txt(F, 'ON', 1070, 56, 10.5, '#8f9298');
    ears(F);
  };
  const clockList = (F, head, x, items) => {
    txt(F, head, x + 22, 28, 5.2, WHITE);
    items.forEach(([t, y, on]) => { bar(F, x, y, on); left(F, t, x + 11, y, 4.8); });
  };
  const slots8 = (F, xs, y0, y1) => xs.forEach((x) => F.line(x, y0, x, y1, '#6a6d73', 1.3));

  // the back shared by the five: two supplies, then the two network sockets
  const redBack = (name, parts) => ({
    kind: 'layout', src: 121,
    parts: [
      ['iec', 78, 63], ['iec', 224, 63], ['text', 78, 17, 'PSU A', 7], ['text', 224, 17, 'PSU B', 7], ['text', 151, 13, '100-240V', 5.5],
      ['led', 345, 80], ['led', 345, 93, '#37e05a'], ['ethercon', 391, 68], ['ethercon', 466, 68],
      ['text', 391, 112, 'PRIMARY', 6.5], ['text', 466, 112, 'SECONDARY', 6.5], ['led', 511, 80], ['led', 511, 93, '#37e05a'],
      ['text', 429, 13, 'NETWORK', 6], ['text', 317, 26, name, 8], ['warn', 66, 101, 96, 16],
      ...parts,
    ],
  });

  add('rn-mp8r', IO, 'RedNet MP8R mic preamp', 1, redNet('MP8R', {}, (F) => {
    slots8(F, [458, 484, 510, 536, 562, 587.5, 613, 638.5, 664], 21, 62);
    for (let c = 0; c < 8; c++) {
      const x = 471 + c * 25.7;
      [23, 30.5, 38, 45.5, 53, 60].forEach((y) => F.rect(x - 4, y - 1.4, 8, 2.8, '#27282c'));
      txt(F, String(c + 1), x, 66.5, 4.8);
      F.circle(x, 79.5, 7.8, '#1d0d0f');
      F.led(x, 79.5, '#ff2d24', 4.8);
    }
    ['0dB', '-3dB', '-6dB', '-12dB', '-18dB', '-30dB'].forEach((t, i) => left(F, t, 669, 23 + i * 7.4, 3.6));
    txt(F, 'ON', 741, 35, 4.8, '#49e36a');
    txt(F, '65dB', 742, 58, 14, '#ffffff', { font: 'cond' });
    txt(F, 'Ch.4', 742, 76, 5.6, WHITE);
    [['INFO', 788, 39, false], ['2.4k\u03a9', 814, 39, true], ['-20dB', 840, 39, true], ['+48V', 788, 71.5, true], ['\u2310', 814, 71.5, true], ['\u00f8', 840, 71.5, true]].forEach(([t, x, y, on]) => {
      F.circle(x, y, 8, '#191a1e', { stroke: '#3a3c42', sw: 1 });
      if (on) F.led(x, y, '#ffbe2e', 3.8);
      txt(F, t, x, y < 55 ? 23.5 : 86.5, 4.2);
    });
    cap(F, 885, 56, 18.5, '#111215');
  }), {
    find: 'focusrite rednet mp8r mic preamp dante 8 channel network',
    rear: redBack('REDNET MP8R', [
      ...[595, 672, 750, 827, 904, 981, 1057, 1134].flatMap((x, i) => [['xlrf', x, 70], ['text', x + 27, 29, String(8 - i), 6]]),
      ['text', 864, 18, 'INPUT', 7], ['sticker', 1174, 14, 18, 96],
    ]),
  });

  add('rn-a16r', IO, 'RedNet A16R MkII analogue I/O', 1, redNet('A16R', {}, (F) => {
    const xs = [529, 555, 580.5, 606, 631.5, 657, 683, 708.5];
    xs.forEach((x, i) => {
      txt(F, String(i + 1), x, 30, 4.8); txt(F, String(i + 9), x, 80.5, 4.8);
      [40.5, 50.5, 61, 71].forEach((y) => F.rect(x - 6, y - 1.6, 12, 3.2, '#232428'));
    });
    slots8(F, [542, 568, 593.5, 619, 644.5, 670, 695.5, 721], 33, 77);
    [['INPUTS', 40.5], ['OUTPUTS', 50.5], ['INPUTS', 61], ['OUTPUTS', 71]].forEach(([t, y]) => right(F, t, 517, y, 4.4));
    clockList(F, 'AES3', 776, [['IN', 41], ['OUT', 51]]);
    clockList(F, 'CLOCK SOURCE', 828, [['INTERNAL', 41, true], ['WORD CLOCK', 51], ['DARS', 61]]);
  }), {
    find: 'focusrite rednet a16r mk2 mkii analogue interface dante 16 in out converter',
    rear: redBack('REDNET A16R', [
      ['bnc', 563, 32], ['bnc', 563, 79], ['text', 532, 14, 'OUT'], ['text', 532, 62, 'IN'], ['text', 562, 110, 'WORD CLOCK', 6],
      ['xlrm', 646, 66], ['xlrf', 724, 66], ['text', 646, 14, 'OUT'], ['text', 723, 14, 'IN (DARS)'], ['text', 685, 110, 'AES3', 6],
      ['db25', 859, 32], ['db25', 859, 82], ['db25', 1049, 32], ['db25', 1049, 82],
      ['text', 859, 11, '9-16'], ['text', 859, 58, '1-8'], ['text', 1049, 11, '9-16'], ['text', 1049, 58, '1-8'],
      ['text', 859, 110, 'ANALOGUE OUTPUTS', 6], ['text', 1049, 110, 'ANALOGUE INPUTS', 6], ['sticker', 1150, 16, 22, 88],
    ]),
  });

  add('rn-d16r', IO, 'RedNet D16R MkII AES3 I/O', 1, redNet('D16R', { locked: true }, (F) => {
    [528, 553.5, 579, 605, 631, 657, 682.5, 708].forEach((x, i) => {
      txt(F, `${i * 2 + 1}-${i * 2 + 2}`, x, 55, 5, WHITE);
      bar(F, x, 37, false, '#ffb021', 12); bar(F, x, 73, false, '#ffb021', 12);
    });
    slots8(F, [541, 567, 592.5, 618, 644, 670, 695.5], 34, 75);
    txt(F, 'IN', 506, 37, 4.8); txt(F, 'OUT', 503, 73, 4.8);
    clockList(F, 'CLOCK SOURCE', 833, [['WORD CLOCK', 41], ['DARS', 51], ['INPUT 1-2', 61], ['INPUT 9-10', 71], ['INTERNAL', 81, true]]);
  }), {
    find: 'focusrite rednet d16r mk2 mkii aes3 aes ebu digital interface dante converter',
    rear: redBack('REDNET D16R', [
      ['bnc', 544, 78], ['bnc', 618, 78], ['text', 544, 49, 'OUT'], ['text', 618, 49, 'IN'], ['text', 581, 22, 'WORD CLOCK', 6],
      ['rca', 694, 41], ['rca', 694, 79], ['text', 694, 15, 'S/PDIF', 5.5], ['text', 661, 41, 'OUT'], ['text', 661, 79, 'IN'],
      ['xlrm', 787, 63], ['xlrf', 868, 63], ['text', 915, 12, 'AES3', 6], ['text', 754, 15, 'OUT'], ['text', 832, 15, 'IN (DARS)'],
      ['db25', 1003, 29], ['db25', 1003, 82], ['text', 922, 29, '1-8'], ['text', 920, 82, '9-16'], ['text', 1003, 57, 'IN & OUT'],
      ['sticker', 1088, 80, 100, 18],
    ]),
  });

  add('rn-d64r', IO, 'RedNet D64R MADI bridge', 1, redNet('D64R', { locked: true }, (F) => {
    clockList(F, 'CLOCK SOURCE', 520, [['INTERNAL', 43, true], ['MADI INPUT', 57], ['WORD CLOCK', 72]]);
    clockList(F, 'MADI INPUT', 624, [['COAXIAL', 43, true], ['OPTICAL', 57], ['AUTO', 72]]);
    clockList(F, 'MADI CLOCK', 722, [['SRC', 43, true], ['REDNET', 50], ['MADI INPUT', 57, true], ['WORD CLOCK', 65]]);
    clockList(F, 'SIGNAL', 823, [['IN', 43], ['OUT', 57], ['VARISPEED', 72, true]]);
  }), {
    find: 'focusrite rednet d64r madi bridge dante 64 channel',
    rear: redBack('REDNET D64R', [
      ['bnc', 641, 78], ['bnc', 750, 78], ['text', 641, 48, 'OUT'], ['text', 750, 48, 'IN'], ['text', 695, 33, 'MADI COAXIAL', 6],
      ['sfp', 858, 82], ['text', 858, 33, 'MADI OPTICAL', 6], ['text', 840, 52, 'OUT'], ['text', 878, 52, 'IN'],
      ['bnc', 968, 78], ['bnc', 1077, 78], ['text', 968, 48, 'OUT'], ['text', 1077, 48, 'IN'], ['text', 1022, 33, 'WORD CLOCK', 6],
      ['warn', 505, 74, 98, 26], ['sticker', 1168, 12, 22, 92],
    ]),
  });

  add('rn-hd32r', IO, 'RedNet HD32R HD bridge', 1, redNet('HD32R', { net: true, locked: true, x2: true }, (F) => {
    const top = [1, 1, 0, 1, 0, 0, 1, 0], bot = [1, 0, 1, 1, 0, 1, 1, 0];
    [530, 556, 582, 607.5, 633, 658.5, 684, 709.5].forEach((x, i) => {
      txt(F, `${i * 4 + 1}-${i * 4 + 4}`, x, 55, 4.8, WHITE);
      bar(F, x, 38, !!top[i], '#9cf23c', 12); bar(F, x, 74, !!bot[i], '#9cf23c', 12);
    });
    slots8(F, [543, 569, 595, 620.5, 646, 671.5, 697], 35, 77);
    right(F, 'FROM DAW', 515, 38, 4.4); right(F, 'TO DAW', 515, 74, 4.4);
    clockList(F, 'CLOCK SOURCE', 833, [['INTERNAL', 42, true], ['WORD CLOCK', 52], ['LOOP SYNC', 62], ['DAW MASTER', 72, true]]);
  }), {
    find: 'focusrite rednet hd32r pro tools hd bridge dante digilink',
    rear: redBack('REDNET HD32R', [
      ['warn', 610, 14, 92, 24], ['mini', 601, 95, 62], ['mini', 697, 95, 62], ['text', 601, 72, 'PRIMARY'], ['text', 697, 72, 'EXPANSION'],
      ['bnc', 792, 81], ['bnc', 895, 81], ['text', 792, 49, 'OUT'], ['text', 895, 49, 'IN'], ['text', 843, 35, 'WORD CLOCK', 6],
      ['bnc', 997, 81], ['bnc', 1102, 81], ['text', 997, 49, 'OUT'], ['text', 1102, 49, 'IN'], ['text', 1049, 35, 'LOOP SYNC', 6],
      ['sticker', 1170, 12, 22, 92],
    ]),
  });

  /* ------------------------------------------------- red line interfaces */

  // Red 4Pre and 8Pre share this face: 'pre' is how many mic channels
  const redLine = (n, pre = 0) => (F) => {
    const wide = n === 16;
    F.panel('#ae1a25', { finish: 'brushed' });
    shadeDown(F, [[0, 'rgba(255,140,140,0.14)'], [0.4, 'rgba(255,60,60,0)'], [1, 'rgba(40,0,0,0.3)']]);
    // the big etched number beside the instrument sockets
    F.text(String(pre || n), wide ? 68 : 66, 53, wide ? 44 : 52, 'rgba(50,0,6,0.5)', { bold: false });
    F.text(String(pre || n), wide ? 70 : 68, 51, wide ? 44 : 52, 'rgba(255,150,150,0.2)', { bold: false });
    [37, 77].forEach((y, i) => { nut(F, 127, y, 15); txt(F, String(i + 1), 152, y, 5, WHITE); });
    txt(F, 'INST', 160, 57, 4.8, WHITE);
    const keys = pre === 8 ? [215, 248, 281, 314].flatMap((x, i) => [[x, 37, 10, i === 0], [x, 78, 10, false]])
      : pre ? [[270, 37, 12, true], [308, 37, 9.5, false], [270, 78, 9.5, false], [308, 78, 9.5, false]]
        : [[270, 37, 12, false], [308, 37, 9.5, false], [270, 78, 12, true], [308, 78, 9.5, false]];
    keys.forEach(([x, y, r, on]) => {
      F.circle(x, y, r + 2, '#5c0b12');
      if (on) F.circle(x, y, r * 2, F.p.radial(x * F.k, y * F.k, r * 2 * F.k, [[0, '#ff6a6acc'], [1, '#ff6a6a00']], 0));
      F.circle(x, y, r, on ? '#ff3846' : '#d8202c', { stroke: 'rgba(255,210,210,0.35)', sw: 1 });
      raise(F, x, y, r * 0.8, '#d8202c');
    });
    if (pre) keys.forEach(([x, y]) => { const i = pre === 8 ? [215, 248, 281, 314].indexOf(x) + (y > 50 ? 4 : 0) : (x > 290 ? 1 : 0) + (y > 50 ? 2 : 0); txt(F, String(i + 1), x + 14, y, 4, WHITE); });
    else { txt(F, wide ? 'INPUT' : 'ANALOGUE', 306, 17, 4.6, WHITE); txt(F, wide ? 'OUTPUT' : 'DIGITAL', 306, 98, 4.6, WHITE); }
    txt(F, 'SELECT', pre === 8 ? 264 : 289, 57.5, 4.6, WHITE);
    const x0 = wide ? 379 : 372;
    F.rect(x0, 0, 834 - x0, F.H, '#0a0a0c');
    // gain screen
    F.rect(420, 16, 100, 86, '#16171c');
    arc(F, 452, 37, 14, -135, 135, '#3a3b42', 3.4); arc(F, 452, 37, 14, -135, 20, '#e8323c', 3.4); txt(F, '26', 452, 37, 7, WHITE);
    arc(F, 452, 79, 14, -135, 135, '#3a3b42', 3.4); arc(F, 452, 79, 14, -135, -20, WHITE, 3.4); txt(F, '11', 452, 79, 7, WHITE);
    [[24, 'Mic'], [41, '48V'], [66, 'Mic'], [83, '48V']].forEach(([y, t], i) => { F.rect(478, y, 38, 13, null, { stroke: i % 2 ? '#c2323c' : '#dfe2e6', sw: 1 }); txt(F, t, 497, y + 6.8, 5, WHITE); });
    // meter screen
    F.rect(548, 16, 108, 86, '#101116');
    txt(F, pre ? `Analogue Inputs 1-${pre}` : 'Analogue Inputs 1-2', 602, 25, 5.2, WHITE);
    if (pre) for (let i = 0; i < pre; i++) { const x = 602 + (i - (pre - 1) / 2) * 9, h = [42, 26, 34, 52, 45, 24, 38, 30][i]; txt(F, String(i + 1), x, 36, 4.2, WHITE); F.rect(x - 3, 94 - h, 6, h, '#8fe86a'); if (i === 3) F.rect(x - 3, 40, 6, 5, '#ff3b30'); }
    else { txt(F, '1', 595, 36, 5, WHITE); txt(F, '2', 611, 36, 5, WHITE); F.rect(590, 42, 10, 5, '#ff3b30'); F.rect(590, 48, 10, 46, '#8fe86a'); F.rect(606, 55, 10, 39, '#8fe86a'); }
    ['0', '-6', '-12', '-18', '-30', '-42'].forEach((t, i) => txt(F, t, pre === 8 ? 558 : 579, 45 + i * 9.6, 3.2));
    // status screen
    F.rect(690, 16, 100, 86, '#141926');
    right(F, 'Thunderbolt', 766, 25, 5, WHITE); F.rect(772, 22, 12, 6, '#ff4a40', { r: 1 });
    right(F, 'L R  Internal', 766, 36, 5, WHITE); F.rect(772, 33, 12, 6, '#59e071', { r: 1 });
    txt(F, wide ? 'Monitor' : 'Headphone 1', 764, 52, 5, WHITE);
    arc(F, 764, 77, 15, -135, 135, '#3a4460', 3.6); arc(F, 764, 77, 15, -135, -60, WHITE, 3.6); txt(F, wide ? '-74' : '0', 764, 77, 6.6, WHITE);
    F.rect(708, 72, 30, 18, '#dfe4ee', { r: 1 }); txt(F, 'HIGH', 723, 77, 3.8, '#14192a'); txt(F, 'Gain', 723, 85, 3.8, '#14192a');
    [376, 836].forEach((x) => cap(F, x, 59, 29, '#0d0e10', '#e6e9ee', 4));
    [[902, 39, false], [941, 39, false], [902, 79, true], [941, 79, false]].forEach(([x, y, on]) => {
      F.circle(x, y, 12, '#5c0b12');
      if (on) F.circle(x, y, 20, F.p.radial(x * F.k, y * F.k, 20 * F.k, [[0, '#ffe066cc'], [1, '#ffe06600']], 0));
      F.circle(x, y, 9.5, on ? '#ffd83a' : '#d9881e', { stroke: 'rgba(255,230,180,0.4)', sw: 1 });
      raise(F, x, y, 8, '#d9881e');
    });
    txt(F, 'METER', 902, 18, 4.6, WHITE); txt(F, 'GLOBAL', 868, 59, 4.6, WHITE); txt(F, 'MONITOR', 902, 99, 4.6, WHITE);
    rule(F, [[889, 39], [872, 39], [872, 52]]); rule(F, [[872, 66], [872, 79], [889, 79]]);
    [39, 79].forEach((y, i) => {
      txt(F, String(i + 1), 962, y, 4.6, WHITE); phones(F, 976, y - 3, WHITE);
      F.line(990, y, 1006, y, FAINT, 1); nut(F, 1025, y, 14);
    });
    F.circle(1098, 59, 29, '#5e0b12');
    F.circle(1098, 59, 25, F.p.grad(1070 * F.k, 30 * F.k, 1126 * F.k, 88 * F.k, [[0, '#f6f7f9'], [0.5, '#b9bdc4'], [1, '#6e7279']]));
    F.circle(1098, 59, 12, F.p.radial(1098 * F.k, 59 * F.k, 12 * F.k, [[0, '#e9ebee'], [1, '#a3a7ae']]), { stroke: '#8c9097', sw: 1 });
    raise(F, 1098, 59, 23, '#b9bdc4');
    txt(F, pre ? `Red ${pre}Pre` : wide ? 'Red 16Line' : 'Red 8Line', 1160, 59, 6, WHITE, { max: 66 });
    ears(F);
  };
  const lineBack = (n) => {
    const wide = n === 16;
    const parts = [
      ['inlet', 52, 61], ['text', 80, 12, '100-240V', 5], ['text', wide ? 181 : 178, 27, wide ? 'Red 16Line' : 'Red 8Line', 10],
      ['rj45', 157, 83], ['rj45', 200, 83], ['text', 157, 55, '1'], ['text', 200, 55, '2'], ['text', 178, 110, 'Dante', 6.5],
      ...[[0, 32], [0, 78], [49, 32], [49, 78]].map(([dx, y]) => ['bnc', (wide ? 256 : 252) + dx, y]),
      ['text', wide ? 256 : 252, 109, 'WORD CLOCK', 4.8], ['text', wide ? 305 : 299, 109, 'LOOP SYNC', 4.8], ['text', wide ? 332 : 328, 15, 'IN'], ['text', wide ? 334 : 330, 60, 'OUT'],
      ...(wide ? [401, 470] : [395, 464]).map((x) => ['tbolt', x, 36]),
      ...(wide ? [361, 395, 439, 474] : [354, 390, 432, 469]).map((x) => ['tos', x, 90]),
      ['text', wide ? 378 : 372, 110, 'OPTICAL 9-16', 4.8], ['text', wide ? 456 : 450, 110, 'OPTICAL 1-8', 4.8],
      ['rca', wide ? 519 : 512, 80], ['rca', wide ? 556 : 550, 80], ['text', wide ? 537 : 531, 110, 'S/PDIF', 5.5],
      ['mini', wide ? 545 : 537, 48, 60], ['mini', wide ? 641 : 633, 48, 60], ['text', wide ? 593 : 584, 29, 'PRIMARY PORT', 5.5],
      ['jack', wide ? 610 : 604, 83], ['jack', wide ? 664 : 658, 83], ['text', wide ? 637 : 630, 110, 'MONITOR OUTPUTS', 5],
    ];
    if (wide) {
      parts.push(['db25', 775, 31], ['db25', 775, 83], ['db25', 940, 31], ['db25', 940, 83], ['text', 775, 58, 'LINE OUTPUTS 9-16', 4.6], ['text', 775, 109, 'LINE OUTPUTS 1-8', 4.6], ['text', 940, 58, 'LINE INPUTS 9-16', 4.6], ['text', 940, 109, 'LINE INPUTS 1-8', 4.6]);
    } else {
      parts.push(['db25', 770, 82], ['db25', 934, 82], ['text', 770, 110, 'LINE OUTPUTS 1-8', 5], ['text', 934, 110, 'LINE INPUTS 1-8', 5]);
    }
    parts.push(['xlrf', 1050, 66], ['xlrf', 1127, 66], ['text', 1076, 27, '2'], ['text', 1153, 27, '1'], ['text', 1089, 110, 'MIC INPUTS', 5.5], ['sticker', 1170, 14, 22, 92]);
    return { kind: 'layout', src: 123, parts };
  };
  // the Pres: Dante, clock, Thunderbolt, DigiLink, D25 line I/O, the mic inputs, optical, S/PDIF, monitors
  const preBack = (pre) => ({
    kind: 'layout', src: 123,
    parts: [
      ['inlet', 52, 61], ['text', 80, 12, '100-240V', 5], ['text', 160, 16, `Red ${pre}Pre`, 9],
      ['rj45', 138, 66], ['rj45', 181, 66], ['text', 160, 108, 'Dante', 6],
      ['bnc', 232, 34], ['bnc', 232, 86], ['bnc', 277, 60], ['text', 232, 111, 'WORD CLOCK', 4.6], ['text', 260, 14, 'IN / OUT', 4.2], ['text', 277, 90, 'LOOP', 4.2],
      ['tbolt', 328, 36], ['tbolt', 378, 36], ['text', 354, 68, 'THUNDERBOLT', 4], ['mini', 354, 92, 66], ['text', 354, 111, 'DIGILINK', 4.4],
      ...(pre === 8 ? [['db25', 500, 34], ['db25', 500, 86], ['text', 500, 58, 'LINE OUTPUTS 9-16', 4.4], ['text', 500, 110, 'LINE OUTPUTS 1-8', 4.4], ['db25', 668, 60], ['text', 668, 86, 'LINE INPUTS 9-16', 4.6], ['db25', 852, 60], ['text', 852, 86, 'MIC / LINE INPUTS 1-8', 4.6]]
        : [['db25', 500, 60], ['text', 500, 86, 'LINE OUTPUTS 1-8', 4.6], ['db25', 655, 60], ['text', 655, 86, 'LINE INPUTS 1-8', 4.6], ...[777, 844, 911, 978].flatMap((x, i) => [['xlrf', x, 66], ['text', x, 25, `MIC ${i + 1}`, 4.6]])]),
      ['tos', 1038, 36], ['tos', 1038, 86], ['text', 1038, 62, 'ADAT', 4.4], ['rca', 1090, 36], ['rca', 1090, 86], ['text', 1090, 62, 'S/PDIF', 4.4],
      ['jack', 1146, 36], ['jack', 1146, 86], ['text', 1146, 62, 'MONITOR', 4.2], ['text', 1146, 112, 'L / R', 4.2],
    ],
  });
  add('red4pre', IO, 'Red 4Pre interface', 1, redLine(8, 4), { find: 'focusrite red 4pre 4 pre thunderbolt dante digilink interface mic preamp', rear: preBack(4) });
  add('red8pre', IO, 'Red 8Pre interface', 1, redLine(8, 8), { find: 'focusrite red 8pre 8 pre thunderbolt dante digilink interface mic preamp', rear: preBack(8) });
  add('red8line', IO, 'Red 8 Line interface', 1, redLine(8), { find: 'focusrite red 8line 8 line thunderbolt dante interface converter', rear: lineBack(8) });
  add('red16line', IO, 'Red 16 Line interface', 1, redLine(16), { find: 'focusrite red 16line 16 line thunderbolt dante interface converter', rear: lineBack(16) });

  /* ------------------------------------------ Clarett+ and Scarlett (1U) */

  const clarettFace = (F) => {
    F.panel('#b71f29', { finish: 'brushed' });
    shadeDown(F, [[0, 'rgba(255,150,150,0.14)'], [0.4, 'rgba(255,70,70,0)'], [1, 'rgba(50,0,0,0.26)']]);
    [0, 1143].forEach((x) => F.rect(x, 0, 57, F.H, F.p.grad(0, 0, 0, F.H * F.k, [[0, '#2a2b2e'], [1, '#101113']])));
    F.line(57, 0, 57, F.H, 'rgba(0,0,0,0.6)', 2); F.line(1143, 0, 1143, F.H, 'rgba(0,0,0,0.6)', 2);
    ears(F);
    txt(F, '1', 114, 19, 4.8, WHITE); txt(F, 'INPUTS', 145, 19, 4.8, WHITE); txt(F, '2', 176, 19, 4.8, WHITE);
    combo(F, 110, 55, 28); combo(F, 178, 55, 28);
    txt(F, '48V', 234, 18, 4.8, WHITE);
    [[35, '1-4', 53], [73, '5-8', 92]].forEach(([y, t, ly]) => { F.circle(234, y, 8, '#24252a', { stroke: '#585b62', sw: 1.2 }); raise(F, 234, y, 7, '#24252a'); txt(F, t, 216, y, 4.4, WHITE); F.led(234, ly, '#ff3b30', 2.6); });
  };
  const meterWindow = (F, x, w, xs, names, lit) => {
    F.rect(x, 13, w, 85, '#0d0e10', { r: 4, stroke: 'rgba(0,0,0,0.6)', sw: 1.4 });
    txt(F, 'dB', x + 10, 29, 4.4, WHITE);
    names.forEach((t, i) => txt(F, t, xs[i], 29, 4.4, WHITE));
    const cols = ['#ff3b30', '#ff9d1f', '#ff9d1f', '#52e04a', '#52e04a', '#52e04a'];
    ['0', '-3', '-6', '-12', '-18', '-42'].forEach((t, j) => {
      const y = 39 + j * 8;
      txt(F, t, x + 10, y, 3.6, WHITE);
      xs.forEach((mx, i) => F.rect(mx - 6, y - 2.2, 12, 4.4, j >= 6 - (lit[i] || 0) ? cols[j] : '#232428'));
    });
  };
  const powerSide = (F, x) => { txt(F, 'POWER', x, 17, 5, WHITE); F.led(x, 27, '#c8f23a', 3); F.rocker(x, 66, 32, 54, '#151517'); };

  add('clarett8', IO, 'Clarett+ 8Pre interface', 1, (F) => {
    clarettFace(F);
    const xs = [278, 331, 385, 438.5, 492, 546, 600, 655];
    xs.forEach((x, i) => { txt(F, String(i + 1), x, 16.5, 4.8, WHITE); F.knob(x, 42, 17, 'black', { scale: false, a: 150 }); txt(F, '0', x - 12, 63, 4.2, WHITE); txt(F, '10', x + 13, 63, 4.2, WHITE); });
    [279, 297, 322, 340, 385, 438.5, 492, 546, 600, 655].forEach((x) => F.offled(x, 84, '#ff9d1f', 2.6));
    txt(F, 'INST', 279, 97.5, 4.2, WHITE); txt(F, 'AIR', 299, 97.5, 4.2, WHITE); txt(F, 'INST', 324, 97.5, 4.2, WHITE);
    F.line(340, 98, 478, 98, FAINT, 1); txt(F, 'AIR', 495, 97.5, 4.2, WHITE); F.line(512, 98, 658, 98, FAINT, 1);
    F.offled(692, 28, '#37e05a', 3); txt(F, '\u21c4', 692, 41, 6, WHITE); F.offled(692, 56, '#37e05a', 3); txt(F, 'MIDI', 692, 68, 4.2, WHITE); F.led(692, 83, '#7cf03a', 3.4); padlock(F, 692, 97, WHITE);
    meterWindow(F, 713, 237, [736, 751, 766.5, 782, 798, 813.5, 829, 844.5, 862, 877], ['1', '2', '3', '4', '5', '6', '7', '8', 'L', 'R'], [6, 6]);
    F.line(853, 24, 853, 35, FAINT, 1);
    txt(F, 'MONITOR', 917, 21, 4.6, WHITE); F.knob(917, 44, 15, 'black', { scale: false, a: 150 });
    txt(F, 'DIM', 901, 69, 4.2, WHITE); txt(F, 'MUTE', 932, 69, 4.2, WHITE);
    led(F, 901, 85, '#ffb021', true, 7); led(F, 931, 85, '#ffb021', false, 7);
    [990, 1041].forEach((x, i) => { txt(F, String(i + 1), x, 9, 4.4, WHITE); F.knob(x, 32, 15, 'grey', { style: 'metal', scale: false, a: 150 }); txt(F, '0', x - 12, 52, 4, WHITE); txt(F, '10', x + 12, 52, 4, WHITE); nut(F, x - 2, 79, 15); });
    phones(F, 1014, 74, WHITE);
    powerSide(F, 1095);
    txt(F, 'Clarett+ 8Pre', 128, 98, 9.4, WHITE);
  }, {
    find: 'focusrite clarett plus 8pre usb interface',
    rear: {
      kind: 'layout', src: 121,
      parts: [
        ['warn', 58, 8, 150, 13], ['iec', 79, 61], ['rca', 171, 45], ['rca', 171, 84], ['text', 197, 45, 'OUT'], ['text', 197, 84, 'IN'], ['text', 171, 110, 'S/PDIF', 5.5],
        ['din', 227, 74], ['din', 285, 74], ['text', 227, 110, 'MIDI OUT', 5], ['text', 285, 110, 'MIDI IN', 5],
        ['text', 255, 24, 'Clarett+ 8Pre', 10], ['usbc', 356, 52], ['text', 356, 37, 'USB'],
        ['tos', 356, 87, '#e9e9e4'], ['tos', 408, 87], ['text', 356, 68, 'OUT'], ['text', 408, 68, 'IN'], ['text', 382, 110, 'OPTICAL', 5.5],
        ['bnc', 462, 84], ['text', 462, 42, 'WORD CLOCK OUT', 4.6],
        ...[516, 563, 613, 661, 712].flatMap((x, i) => [['jack', x, 31], ['jack', x, 85], ['text', x + 22, 12, String(i * 2 + 1), 4.6], ['text', x + 22, 66, String(i * 2 + 2), 4.6]]),
        ['text', 516, 110, 'MONITOR', 5], ['text', 638, 110, 'LINE OUTPUTS', 5],
        ...[776, 850, 925, 999, 1072, 1148].flatMap((x, i) => [['combo', x, 59], ['text', x, 17, String(8 - i), 6]]),
        ['text', 962, 110, 'MIC / LINE INPUTS', 5.5],
      ],
    },
  });

  add('clarett-octo', PRE, 'Clarett+ OctoPre preamp', 1, (F) => {
    clarettFace(F);
    [278, 334, 387.5, 441, 496, 550, 604, 659].forEach((x, i) => {
      txt(F, String(i + 1), x, 15.5, 4.8, WHITE); F.knob(x, 41, 17, 'black', { scale: false, a: 150 }); txt(F, '0', x - 12, 62, 4.2, WHITE); txt(F, '10', x + 13, 62, 4.2, WHITE);
      lamp(F, x - 21, 27, i === 2, '#ff3b30', 2.6); txt(F, 'OL', x - 21, 18, 3.2);
      F.circle(x, 85, 9.6, '#1f2024', { stroke: '#4c4f56', sw: 1.2 }); raise(F, x, 85, 8, '#1f2024'); F.led(x + 20, 85, '#ffc11f', 3.4);
    });
    F.line(270, 99, 455, 99, FAINT, 1); txt(F, 'INSERT/AIR', 489, 99, 4.2, WHITE); F.line(524, 99, 662, 99, FAINT, 1);
    padlock(F, 695, 74, WHITE); F.led(695, 85, '#ffc11f', 3.4);
    meterWindow(F, 718, 237, [742, 757.5, 773, 788.5, 804, 819.5, 835, 850.5], ['1', '2', '3', '4', '5', '6', '7', '8'], [0, 0, 6, 1]);
    F.line(869, 17, 869, 94, FAINT, 1); F.line(869, 57, 953, 57, FAINT, 1);
    txt(F, 'INSERT', 897, 23, 4.2, WHITE); txt(F, 'AIR', 934, 23, 4.2, WHITE);
    led(F, 897, 39, '#ffc11f', false, 9); led(F, 934, 39, '#ffc11f', true, 9);
    led(F, 897, 72, '#ff3b30', true, 9); led(F, 934, 72, '#ff3b30', true, 9);
    txt(F, 'INST 1', 897, 87, 4.2, WHITE); txt(F, 'INST 2', 934, 87, 4.2, WHITE);
    txt(F, 'INTERNAL', 981, 16, 3.8, WHITE); txt(F, '44.1', 1009, 16, 3.8, WHITE); txt(F, '48', 1029, 16, 3.8, WHITE);
    txt(F, 'ADAT', 981, 33, 3.8, WHITE); txt(F, '88.2', 1009, 33, 3.8, WHITE); txt(F, '96', 1029, 33, 3.8, WHITE);
    txt(F, 'W/CLOCK', 981, 50, 3.8, WHITE); txt(F, '176.4', 1009, 50, 3.8, WHITE); txt(F, '192', 1029, 50, 3.8, WHITE);
    [[981, 24, true], [981, 41], [981, 58], [1009, 24], [1029, 24], [1009, 41, true], [1029, 41], [1009, 58], [1029, 58]].forEach(([x, y, on]) => lamp(F, x, y, on, on ? '#ffc11f' : '#ff3b30', 2.6));
    [[981, 'SYNC'], [1019, 'SAMPLE RATE'], [1057, 'ADAT\u2192LINE']].forEach(([x, t]) => { F.circle(x, 77, 9, '#1f2024', { stroke: '#4c4f56', sw: 1.2 }); raise(F, x, 77, 7.6, '#1f2024'); txt(F, t, x, 97, 3.6, WHITE, { max: 36 }); });
    lamp(F, 1057, 59, false, '#ff3b30', 2.6);
    powerSide(F, 1100);
    txt(F, 'Clarett+ OctoPre', 139, 98, 9, WHITE, { max: 160 });
  }, {
    find: 'focusrite clarett plus octopre 8 channel mic preamp adat',
    rear: {
      kind: 'layout', src: 120,
      parts: [
        ['inlet', 51, 58], ['tos', 126, 48, '#e2711d'], ['tos', 175, 48, '#e2711d'], ['tos', 126, 82], ['tos', 175, 82], ['text', 150, 48, 'OUT', 4.6], ['text', 150, 82, 'IN', 4.6], ['text', 150, 110, 'ADAT', 6],
        ['text', 150, 17, '48: 1-8  96: 1-4  192: 1-2', 4], ['bnc', 223, 42], ['bnc', 223, 82], ['text', 252, 24, 'OUT'], ['text', 252, 100, 'IN'], ['text', 223, 110, 'WORD CLOCK', 5],
        ['db25', 322, 83, 0.92], ['text', 322, 110, 'LINE OUTPUTS', 5], ['text', 322, 26, 'Clarett+ OctoPre', 9],
        ...[421, 542, 663, 784, 905, 1031].flatMap((x, i) => [['jack', x, 83], ['text', x, 54, `INSERT ${8 - i}`, 4.6]]),
        ...[483, 604, 725, 846, 966, 1089].flatMap((x, i) => [['combo', x, 59], ['text', x, 18, String(8 - i), 6]]),
        ['jack', 1152, 30], ['jack', 1152, 83], ['text', 1150, 111, 'INSERT 1/2', 4.6], ['text', 787, 13, 'MIC / LINE INPUTS', 5.5],
      ],
    },
  });

  add('scar18i20', IO, 'Scarlett 18i20 interface', 1, (F) => {
    F.panel('#a51f2a', { finish: 'satin' });
    F.rect(8, 5, 1184, 100.5, '#1b1c20', { r: 7 });
    shadeDown(F, [[0, 'rgba(255,255,255,0.06)'], [1, 'rgba(0,0,0,0.12)']]);
    combo(F, 60, 62, 27); combo(F, 137, 62, 27);
    txt(F, '1', 60, 23, 5); txt(F, 'Inputs', 99, 23, 5); txt(F, '2', 137, 23, 5);
    const soft = (x, y, r = 9.5) => { F.circle(x, y, r, '#2b2d32', { stroke: '#3f4249', sw: 1 }); raise(F, x, y, r * 0.9, '#2b2d32'); };
    [198, 234, 271, 308].forEach((x, i) => { txt(F, String(i + 1), x, 23, 5); soft(x, 39); txt(F, String(i + 5), x, 65, 5); soft(x, 80); });
    cap(F, 365, 62, 36, '#202126'); arc(F, 365, 62, 39, 135, 250, '#e8eaee', 2);
    txt(F, 'Input', 365, 14, 5, WHITE);
    [['Link', 424, 39], ['48V', 462, 39], ['Inst', 499, 39], ['Auto', 424, 80], ['Safe', 462, 80], ['Air', 499, 80]].forEach(([t, x, y]) => { txt(F, t, x, y - 17, 4.4); soft(x, y); });
    [531, 544.5, 558, 571.5, 585, 598.5, 612, 625.5, 651, 664].forEach((x, i) => {
      const lit = i === 0 ? 1 : i >= 8 ? 0.86 : 0;
      F.rect(x - 2.4, 29, 4.8, 55, '#2c2e33', { r: 2 });
      if (lit) F.rect(x - 2.4, 29 + 55 * (1 - lit), 4.8, 55 * lit, F.p.grad(0, 29 * F.k, 0, 84 * F.k, [[0, '#ffb021'], [0.35, '#e8e83a'], [0.55, '#3fe08a'], [1, '#2fd0b0']]), { r: 2 });
      txt(F, i < 8 ? String(i + 1) : i === 8 ? 'L' : 'R', x, 94, 4.2);
    });
    F.line(638.5, 27, 638.5, 98, 'rgba(255,255,255,0.14)', 1);
    ['0', '-6', '-12', '-18', '-24', '-30', '-42'].forEach((t, i) => txt(F, t, 678, 30 + i * 8.8, 3.6));
    [['Alt', 723, 39], ['Dim', 760, 39], ['Output', 723, 80], ['Mute', 760, 80]].forEach(([t, x, y]) => { txt(F, t, x, y - 17, 4.4); soft(x, y); });
    cap(F, 830, 62, 36, '#202126'); arc(F, 830, 62, 39, 110, 250, '#e8eaee', 2); txt(F, 'Output', 830, 14, 5, WHITE);
    txt(F, '\u21c4', 912, 23, 7); padlock(F, 912, 37, '#59e071');
    soft(969, 80); txt(F, 'Talk', 969, 63, 4.4);
    [1018, 1081].forEach((x, i) => {
      arc(F, x, 34, 22, -135, 45, '#40d977', 3); arc(F, x, 34, 22, 45, 135, '#f09a2c', 3);
      cap(F, x, 34, 17, '#202126'); txt(F, String(i + 1), x, 61, 4.6); nut(F, x, 84, 14);
    });
    phones(F, 1049, 56);
    F.rect(1130, 34, 23, 52, '#0c0d0f', { r: 11.5, stroke: '#41444b', sw: 1.6 }); F.rect(1134, 39, 15, 25, '#24262b', { r: 7.5 });
    F.rect(785, 100, 92, 10, '#111215'); txt(F, 'Scarlett 18i20', 831, 104.5, 5.6, WHITE);
    ears(F);
  }, {
    find: 'focusrite scarlett 18i20 usb audio interface 4th gen',
    rear: {
      kind: 'layout', src: 126,
      parts: [
        ['inlet', 48, 60], ['text', 164, 13, 'S/PDIF', 5.5], ['rca', 144, 35], ['rca', 184, 35], ['text', 248, 13, 'OPTICAL', 5.5],
        ['tos', 230, 34, '#e9e9e4'], ['tos', 266, 34, '#e9e9e4'], ['tos', 230, 88], ['tos', 266, 88], ['bnc', 184, 86], ['text', 184, 62, 'WORD CLOCK OUT', 4.4],
        ['usbc', 119, 97], ['text', 119, 80, 'USB'], ['din', 316, 75], ['din', 373, 75], ['text', 344, 43, 'MIDI', 5.5], ['text', 316, 54, 'OUT', 4.4], ['text', 373, 54, 'IN', 4.4],
        ...[427, 475, 523, 571, 621].flatMap((x, i) => [['jack', x, 28], ['jack', x, 85], ['text', x - 26, 12, String(9 - i * 2), 4.6], ['text', x - 26, 68, String(10 - i * 2), 4.6]]),
        ['text', 475, 113, 'OUTPUTS', 5], ['text', 571, 113, 'ALT', 5], ['text', 621, 113, 'MAIN', 5],
        ...[683, 748, 814, 878, 945, 1010, 1075, 1142].flatMap((x, i) => [['combo', x, 68], ['text', x, 29, String(8 - i), 6]]),
        ['text', 914, 15, 'Scarlett 18i20', 10], ['text', 914, 112, 'INPUTS', 5.5],
      ],
    },
  });

  /* -------------------------------------------- blue transformer preamps */

  const BLUE = '#2a3a94', PLATE = '#7d8b91';
  const blueFace = (F) => {
    F.panel(BLUE, { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(180,200,255,0.12)'], [0.5, 'rgba(80,100,200,0)'], [1, 'rgba(0,0,30,0.22)']]);
  };
  const darkScrews = (F, pts) => pts.forEach(([x, y]) => { F.circle(x, y, 9, '#111216', { stroke: 'rgba(255,255,255,0.22)', sw: 1 }); F.line(x - 4, y - 4, x + 4, y + 4, '#000000', 2); });
  // a knob with a pale skirt and a coloured cap, as on these preamps
  const paleKnob = (F, x, y, r, col, a = 0) => {
    F.circle(x + 2, y + 4, r * 1.04, 'rgba(0,0,0,0.4)');
    F.circle(x, y, r, F.p.grad((x - r) * F.k, (y - r) * F.k, (x + r) * F.k, (y + r) * F.k, [[0, '#f7f8f8'], [0.6, '#c3c9cc'], [1, '#8b9296']]));
    F.knob(x, y, r * (col === 'white' ? 0.82 : 0.7), col, { style: 'flat', scale: false, a });
  };
  const scaleArc = (F, x, y, r, labels, from = -120, to = 120, size = 3.4) => {
    arc(F, x, y, r, from, to, 'rgba(235,238,240,0.6)', 0.9);
    labels.forEach((t, i) => { const th = ((from + ((to - from) * i) / (labels.length - 1 || 1)) * PI) / 180; txt(F, t, x + Math.sin(th) * (r + 6), y - Math.cos(th) * (r + 6), size, WHITE); });
  };
  const sw = (F, x, y, col, lit, r = 7.5) => {
    F.circle(x, y, r + 2, '#22252e');
    if (lit) F.circle(x, y, r * 2, F.p.radial(x * F.k, y * F.k, r * 2 * F.k, [[0, col + 'bb'], [1, col + '00']], 0));
    F.circle(x, y, r, lit ? col : '#8a9096', { stroke: 'rgba(0,0,0,0.4)', sw: 1 });
    raise(F, x, y, r * 0.85, lit ? col : '#8a9096');
  };
  const black = (F, x, y, r = 8) => { F.circle(x, y, r, '#121317', { stroke: '#44474f', sw: 1.2 }); raise(F, x, y, r * 0.85, '#121317'); };
  const serif = { font: 'serif' };

  add('isa-two', PRE, 'ISA Two dual preamp', 1, (F) => {
    blueFace(F);
    F.rect(77, 6, 46, 102, null, { r: 4, stroke: 'rgba(235,238,245,0.4)', sw: 1 });
    txt(F, 'Instrument', 100, 11.5, 4, WHITE); txt(F, 'Inputs', 100, 18, 4, WHITE);
    [40, 81].forEach((y, i) => { nut(F, 98, y, 15); txt(F, String(i + 1), 119, y - 13, 4.6, WHITE); });
    [0, 379].forEach((dx, ch) => {
      F.rect(143 + dx, 6, 371, 102, PLATE, { r: 6 });
      F.rect(145 + dx, 8, 53, 55, BLUE, { r: 4 }); F.rect(145 + dx, 65, 53, 41, BLUE, { r: 4 });
      txt(F, 'Z In', 160 + dx, 23, 4.2, WHITE); black(F, 159 + dx, 38, 8.5);
      ['Low', 'ISA 110', 'Med', 'High'].forEach((t, i) => { const y = 17 + i * 12.4; right(F, t, 184 + dx, y, 3.4, WHITE); lamp(F, 191 + dx, y, i === 0, '#ff3b30', 3); });
      txt(F, 'Input', 160 + dx, 69, 4.2, WHITE); black(F, 159 + dx, 86, 8.5);
      ['Mic', 'Line', 'Inst'].forEach((t, i) => { const y = 72 + i * 12.4; right(F, t, 184 + dx, y, 3.4, WHITE); lamp(F, 191 + dx, y, i === 0, '#ff3b30', 3); });
      [['30-60', 28, '#f5d51f'], ['+48V', 59, '#ff3b48'], ['Phase', 90, '#f5d51f']].forEach(([t, y, c]) => { txt(F, t, 215 + dx, y - 13, 3.6, WHITE); sw(F, 215 + dx, y, c, true); });
      txt(F, 'Gain', 282 + dx, 13, 4.2, WHITE); scaleArc(F, 280 + dx, 62, 33, ['0-30\u00a0Mic', '10-40', '20-50', '30-60'], -110, 5);
      paleKnob(F, 280 + dx, 62, 27, 'white', 0);
      txt(F, 'Trim', 361 + dx, 13, 4.2, WHITE); scaleArc(F, 359 + dx, 62, 35, ['0', '+10', '+20', '+30', '+40'], -140, 140);
      paleKnob(F, 359 + dx, 62, 28, 'yellow', 0);
      txt(F, 'High Pass Filter', 447 + dx, 24, 4.2, WHITE); scaleArc(F, 446 + dx, 62, 33, ['16', '74', '210', '420'], -140, 140);
      paleKnob(F, 446 + dx, 62, 27, 'yellow', 8);
      txt(F, 'Filter', 500 + dx, 22, 4, WHITE); sw(F, 500 + dx, 37, '#ff3b48', true, 8);
      txt(F, 'Insert', 500 + dx, 69, 4, WHITE); sw(F, 500 + dx, 85, '#ff3b48', true, 8);
      txt(F, `Channel ${ch + 1}`, 284 + dx, 100, 5, WHITE);
    });
    F.rect(897, 6, 66, 102, null, { r: 5, stroke: 'rgba(235,238,245,0.4)', sw: 1 });
    [['1', 906], ['2', 955]].forEach(([t, x]) => { F.rect(x - 6, 14, 12, 12, PLATE, { r: 1 }); txt(F, t, x, 20, 5, WHITE); });
    [15, 27, 38, 49, 61, 71.5, 82, 93].forEach((y, i) => {
      const col = i === 0 ? '#ff3b30' : i < 5 ? '#f4c331' : '#6cf03a';
      [919, 942].forEach((x) => lamp(F, x, y, i >= 5, col, 3));
      txt(F, ['0', '-1', '-2', '-3', '-6', '-12', '-18', '-42'][i], 930.5, y, 3.2, WHITE);
    });
    txt(F, 'Output dBFS', 930, 103, 3.6, WHITE);
    F.rect(968, 6, 117, 102, PLATE, { r: 6 }); txt(F, 'Dual Mono Mic Pre', 1026.5, 44, 6.4, WHITE, { max: 108 });
    txt(F, 'Power', 1114, 24, 4.4, WHITE); F.rocker(1114, 58, 40, 50, '#141416');
    txt(F, 'ISA Two', 1161, 76, 8.6, WHITE, serif);
    ears(F);
  }, {
    find: 'focusrite isa two 2 dual mono mic preamp transformer',
    rear: {
      kind: 'layout', src: 119,
      parts: [
        ['iec', 85, 60], ['text', 94, 12, 'AC 100-240V', 5], ['warn', 222, 13, 92, 34], ['text', 537, 62, 'ISA Two', 18],
        ['hole', 636, 82], ['text', 636, 105, 'PEAK METER CAL', 4.4], ['line', 663, 4, 663, 115], ['line', 920, 4, 920, 115],
        ...[[0, '2'], [257, '1']].flatMap(([dx, n]) => [
          ['xlrm', 703 + dx, 68], ['text', 703 + dx, 28, 'OUTPUT', 5], ['jack', 765 + dx, 29], ['jack', 765 + dx, 86], ['text', 765 + dx, 57, 'SEND', 4.6], ['text', 765 + dx, 111, 'RETURN', 4.6],
          ['jack', 819 + dx, 83], ['text', 819 + dx, 56, 'LINE INPUT', 4.6], ['xlrf', 881 + dx, 68], ['text', 884 + dx, 14, 'MIC INPUT', 5], ['text', 826 + dx, 14, `CHANNEL ${n}`, 5],
        ]),
      ],
    },
  });

  add('isa428', PRE, 'ISA 428 MkII 4-channel preamp', 2, (F) => {
    blueFace(F);
    txt(F, 'Instrument', 92, 36, 4.2, WHITE); txt(F, 'Inputs', 92, 45, 4.2, WHITE);
    [65, 108, 150, 192].forEach((y, i) => { nut(F, 105, y, 15); txt(F, String(i + 1), 122, y - 14, 4.6, WHITE); });
    [0, 1, 2, 3].forEach((n) => {
      const dx = n * 199.5;
      F.rect(133 + dx, 7, 29, 213, null, { r: 4, stroke: 'rgba(235,238,245,0.3)', sw: 1 });
      [[32, '30-60', '#9aa0a6', false], [62, '+48V', '#ff3b48', true], [92, 'Phase', '#f5d51f', true], [138, 'Filter', '#ff3b48', true], [190, 'Insert', '#9aa0a6', false]].forEach(([y, t, c, lit]) => { sw(F, 148 + dx, y, c, lit, 8); txt(F, t, 148 + dx, y + 15, 3.4, WHITE); });
      F.rect(166 + dx, 7, 160, 213, PLATE, { r: 7 });
      F.rect(264 + dx, 9, 60, 114, null, { r: 5, stroke: 'rgba(235,238,245,0.45)', sw: 1 });
      F.rect(299 + dx, 11, 23, 16, BLUE, { r: 2 }); txt(F, String(n + 1), 310.5 + dx, 19, 7, WHITE);
      [25, 42, 60, 80, 97].forEach((y, i) => { lamp(F, 281 + dx, y, false, '#ff3b30', 3); lamp(F, 310 + dx, y + 2, i === 2, '#ff3b30', 3); });
      txt(F, 'Low', 281 + dx, 33, 3, WHITE); txt(F, 'ISA 110', 281 + dx, 50, 3, WHITE); txt(F, 'Med', 281 + dx, 68, 3, WHITE); txt(F, 'Line', 310 + dx, 68, 3, WHITE); txt(F, 'Inst', 310 + dx, 88, 3, WHITE);
      black(F, 282 + dx, 108, 9); black(F, 311 + dx, 108, 9); txt(F, 'Z In', 282 + dx, 122, 3.6, WHITE); txt(F, 'Input', 311 + dx, 122, 3.6, WHITE);
      scaleArc(F, 225 + dx, 82, 37, ['0-30', '10-40', '20-50', '30-60'], -115, 20); txt(F, 'Gain', 240 + dx, 36, 4, WHITE);
      paleKnob(F, 225 + dx, 82, 32, 'white', 0);
      scaleArc(F, 202 + dx, 170, 27, ['16', '420'], -140, 140); txt(F, 'Filter', 202 + dx, 136, 4, WHITE); paleKnob(F, 202 + dx, 170, 21, 'yellow', -30);
      scaleArc(F, 290 + dx, 170, 27, ['0', '+10', '+20', '+30', '+40'], -140, 140); txt(F, 'Trim', 290 + dx, 136, 4, WHITE); paleKnob(F, 290 + dx, 170, 21, 'yellow', -30);
    });
    F.rect(928, 7, 61, 213, null, { r: 5, stroke: 'rgba(235,238,245,0.45)', sw: 1 });
    txt(F, 'Clock', 946, 42, 3.6, WHITE); txt(F, 'Select', 946, 50, 3.6, WHITE); black(F, 942, 68, 8.5);
    ['HQ', '176.4', '96', '88.2', '48', '44.1'].forEach((t, i) => { lamp(F, 960, 34 + i * 12.6, i === 4, '#ff3b30', 3); left(F, t, 967, 34 + i * 12.6, 3.2, WHITE); });
    txt(F, 'Ext', 944, 130, 3.6, WHITE); black(F, 942, 148, 8.5);
    ['Lock', 'Word', 'Digit'].forEach((t, i) => { lamp(F, 960, 137 + i * 11.5, false, '#ff3b30', 3); left(F, t, 967, 137 + i * 11.5, 3.2, WHITE); });
    txt(F, 'Digital Options', 958.5, 212, 3.6, WHITE, { max: 56 });
    F.rect(993, 7, 104, 213, null, { r: 5, stroke: 'rgba(235,238,245,0.45)', sw: 1 });
    [1008, 1033, 1058, 1083].forEach((x, i) => {
      [[24, i + 1], [135, i + 5]].forEach(([y, n]) => { F.rect(x - 8, y - 7, 16, 14, PLATE, { r: 2 }); txt(F, String(n), x, y, 5, WHITE); });
      [37, 49, 61, 73, 85.5, 98].forEach((y, j) => { const col = j === 0 ? '#ff3b30' : j === 1 ? '#f4c331' : '#6cf03a'; lamp(F, x, y, j > 0, col, 3.4); });
      [147, 159, 171, 185, 198, 210].forEach((y, j) => { const col = j === 0 ? '#ff3b30' : j === 1 ? '#f4c331' : '#6cf03a'; lamp(F, x, y, j > 3, col, 3.4); });
    });
    ['0', '-6', '-12', '-18', '-42'].forEach((t, i) => { txt(F, t, 1045.5, 37 + i * 15, 3, WHITE); txt(F, t, 1045.5, 147 + i * 15.6, 3, WHITE); });
    txt(F, 'Output dBFS', 1045, 216, 3.4, WHITE);
    txt(F, 'Power', 1120, 89, 4.4, WHITE); F.rocker(1120, 122, 38, 54, '#141416');
    txt(F, 'ISA428', 1164, 138, 8, WHITE, serif); txt(F, 'MkII', 1167, 158, 5.4, WHITE, serif);
    darkScrews(F, [[67, 37], [67, 187], [1133, 40], [1133, 188]]);
    ears(F);
  }, {
    find: 'focusrite isa 428 mk2 mkii four 4 channel mic preamp transformer',
    rear: {
      kind: 'layout', src: 237,
      parts: [
        ['plate', 43, 22, 412, 62], ['screw', 51, 103], ['screw', 444, 103], ['warn', 68, 88, 122, 30], ['text', 250, 89, 'DIGITAL OUTPUT', 7],
        ['slots', 182, 106, 52, 40], ['slots', 250, 106, 52, 40], ['slots', 318, 106, 52, 40], ['inlet', 121, 160], ['text', 232, 158, '100-240V', 5], ['text', 339, 162, 'DO NOT OBSTRUCT AIR VENTS', 4.4],
        ['warn', 250, 190, 150, 24], ['text', 568, 219, 'ISA 428 MkII', 11], ['box', 464, 20, 692, 188], ['line', 464, 113, 1156, 113],
        ...[[0, '7', '5', '3', '1'], [87, '8', '6', '4', '2']].flatMap(([dy, a, b, c, d]) => [
          ['xlrf', 500, 76 + dy], ['xlrf', 569, 76 + dy], ['text', 500, 30 + dy, a, 5], ['text', 569, 30 + dy, b, 5], ['text', 534, 29 + dy, 'ADC', 5],
          ...[[0, c], [276, d]].flatMap(([dx, n]) => [
            ['xlrm', 640 + dx, 76 + dy], ['text', 640 + dx, 29 + dy, 'OUTPUT', 4.4], ['jack', 697 + dx, 94 + dy], ['jack', 744 + dx, 94 + dy], ['jack', 790 + dx, 94 + dy],
            ['text', 697 + dx, 66 + dy, 'RETURN', 4], ['text', 744 + dx, 66 + dy, 'SEND', 4], ['text', 790 + dx, 66 + dy, 'LINE', 4], ['xlrf', 846 + dx, 76 + dy], ['text', 846 + dx, 29 + dy, 'MIC', 4.4], ['text', 744 + dx, 29 + dy, `CHANNEL ${n}`, 4.4],
          ]),
        ]),
      ],
    },
  });

  add('isa828', PRE, 'ISA 828 MkII 8-channel preamp', 2, (F) => {
    blueFace(F);
    txt(F, 'Instrument', 92, 36, 4.2, WHITE); txt(F, 'Inputs', 92, 45, 4.2, WHITE);
    [62, 105, 146, 188].forEach((y, i) => { nut(F, 105, y, 15); txt(F, String(i + 1), 122, y - 14, 4.6, WHITE); });
    txt(F, '8 Channel Pre', 66, 136, 6, '#e9d34a', { max: 62 });
    for (let n = 0; n < 8; n++) {
      const x = 132 + n * 113.6;
      F.rect(x, 7, 109, 213, null, { r: 4, stroke: 'rgba(235,238,245,0.4)', sw: 1 });
      F.rect(x + 30, 9, 77, 209, PLATE, { r: 5 });
      txt(F, String(n + 1), x + 14, 17, 7.4, WHITE);
      [[39, '30-60', '#ffb62e'], [76, '+48V', '#ff3b30'], [113, 'Phase', '#ffb62e'], [150, 'HPF', '#ff6a2a'], [188, 'Insert', '#ffb62e']].forEach(([y, t, c]) => { sw(F, x + 18, y, c, true, 7); txt(F, t, x + 18, y + 14, 3.2, WHITE); });
      txt(F, 'Gain', x + 47, 58, 3.6, WHITE); scaleArc(F, x + 67, 42, 19, ['', '', '', ''], -130, 20, 2);
      txt(F, '30-60  20-50', x + 60, 16, 3, WHITE);
      paleKnob(F, x + 67, 42, 15, 'yellow', -90);
      scaleArc(F, x + 58, 101, 21, ['', '', '', '', ''], -140, 140, 2); txt(F, '+10 +20 +40', x + 58, 129, 3, WHITE);
      paleKnob(F, x + 58, 101, 16, 'yellow', -30);
      [40, 54, 67, 80, 93].forEach((y, i) => { lamp(F, x + 98, y, i > 2, i === 0 ? '#ff3b30' : '#6cf03a', 2.6); txt(F, ['0', '-3', '-6', '-12', '-18'][i], x + 88, y, 3, WHITE); });
      black(F, x + 68, 145, 8.5); txt(F, 'Z In', x + 68, 161, 3.4, WHITE);
      ['Low', 'ISA 110', 'Med', 'High'].forEach((t, i) => { const y = 119 + i * 12.6; right(F, t, x + 91, y, 3, WHITE); lamp(F, x + 98, y, i === 1, '#ff3b30', 2.6); });
      black(F, x + 68, 189, 8.5); txt(F, 'Input', x + 68, 205, 3.4, WHITE);
      (n < 4 ? ['Mic', 'Line', 'Inst'] : ['Mic', 'Line']).forEach((t, i) => { const y = 176 + i * 12; right(F, t, x + 91, y, 3, WHITE); lamp(F, x + 98, y, i === 0, '#ff3b30', 2.6); });
    }
    F.rect(1041, 7, 56, 52, null, { r: 4, stroke: 'rgba(235,238,245,0.4)', sw: 1 });
    txt(F, 'Master', 1062, 17, 3.6, '#e9d34a'); txt(F, 'Pre A-D', 1062, 25, 3.6, '#e9d34a'); sw(F, 1055, 41, '#ff3b30', true, 7.5);
    F.rect(1041, 63, 56, 157, null, { r: 4, stroke: 'rgba(235,238,245,0.4)', sw: 1 });
    txt(F, 'Clock', 1055, 88, 3.6, WHITE); txt(F, 'Select', 1055, 96, 3.6, WHITE); black(F, 1053, 113, 8.5);
    ['HQ', '176.4', '96', '88.2', '48', '44.1'].forEach((t, i) => { lamp(F, 1086, 80 + i * 12.6, i === 4, '#ff3b30', 2.6); right(F, t, 1079, 80 + i * 12.6, 3, WHITE); });
    txt(F, 'Ext', 1053, 172, 3.6, WHITE); black(F, 1053, 189, 8.5);
    ['Lock', 'Word', 'Digit'].forEach((t, i) => { lamp(F, 1086, 176 + i * 12.6, false, '#ff3b30', 2.6); right(F, t, 1079, 176 + i * 12.6, 3, WHITE); });
    txt(F, 'POWER', 1117, 80, 4.4, WHITE); F.rocker(1115, 118, 38, 54, '#141416');
    txt(F, 'ISA828', 1164, 140, 8, WHITE, serif); txt(F, 'MkII', 1167, 160, 5.4, WHITE, serif);
    darkScrews(F, [[67, 37], [67, 187], [1133, 37], [1133, 187]]);
    ears(F);
  }, {
    find: 'focusrite isa 828 mk2 mkii eight 8 channel mic preamp transformer',
    rear: {
      kind: 'layout', src: 230,
      parts: [
        ['plate', 41, 18, 416, 61], ['screw', 23, 37], ['screw', 1176, 37], ['screw', 51, 87], ['screw', 444, 87], ['text', 316, 85, 'DIGITAL OUTPUT', 7],
        ['text', 46, 136, 'AC ONLY', 6], ['text', 46, 150, '100-240V', 6], ['text', 46, 164, '40W', 6], ['inlet', 114, 152], ['sticker', 176, 122, 112, 58], ['warn', 74, 196, 100, 26],
        ['text', 485, 56, 'METER TRIM', 4.4], ['hole', 485, 80], ['db25', 584, 30], ['db25', 584, 82], ['text', 584, 52, 'A-D INPUTS', 4.4], ['text', 584, 103, 'ANALOGUE OUTPUTS', 4.4],
        ['text', 584, 160, 'ISA 828 MkII', 18], ['text', 771, 14, 'LINE INPUTS', 7], ['text', 1018, 12, 'MIC INPUTS', 7],
        ...[694, 745, 796, 847].flatMap((x, i) => [['jack', x, 79], ['jack', x, 171], ['text', x, 50, String(7 - i * 2), 5], ['text', x, 141, String(8 - i * 2), 5]]),
        ...[911, 982, 1052, 1121].flatMap((x, i) => [['xlrf', x, 71], ['xlrf', x, 164], ['text', x, 26, String(7 - i * 2), 5], ['text', x, 118, String(8 - i * 2), 5]]),
      ],
    },
  });

  add('isac8x', IO, 'ISA C8X preamp interface', 2, (F) => {
    F.panel('#1b4690', { finish: 'brushed' });
    shadeDown(F, [[0, 'rgba(160,200,255,0.16)'], [0.45, 'rgba(60,110,200,0)'], [1, 'rgba(0,0,30,0.35)']]);
    const well = (x, y, w, h) => F.rect(x, y, w, h, '#0c1526', { r: 4 });
    const small = (x, y, t, lit = true) => { F.rect(x - 14, y - 8, 28, 16, '#111828', { r: 3, stroke: '#3a4a6e', sw: 1 }); txt(F, t, x, y - 1.5, 3.4, WHITE, { max: 24 }); if (lit) F.rect(x - 7, y + 4, 14, 2.4, '#ffc02e'); };
    const meterPair = (x0, w, names, xs) => { well(x0, 27, w, 98); xs.forEach((x, i) => { F.rect(x - 3, 33, 6, 78, '#4a5468'); F.rect(x - 3, 33 + 78 * (0.45 + (i % 3) * 0.08), 6, 78 * (0.55 - (i % 3) * 0.08), '#5ee07a'); txt(F, names[i], x, 119, 4.2, WHITE); }); };
    const dbs = (x) => ['0', '-6', '-12', '-18', '-24', '-36', '-48'].forEach((t, i) => txt(F, t, x, 36 + i * 11.5, 3.2, WHITE));
    txt(F, 'ISA C8X', 122, 66, 11, '#f2f4f8');
    txt(F, '1', 97, 166, 4.4, WHITE); txt(F, 'ISA Inst', 123, 166, 4.4, WHITE); txt(F, '2', 149, 166, 4.4, WHITE);
    nut(F, 97, 188, 13); nut(F, 148, 188, 13);
    txt(F, 'Stepped  -  ISA Gain  -  Fine', 268, 30, 4.6, WHITE);
    [[227, ['30', '40', '50', '60', '70']], [302, ['4', '5', '6', '7', '8', '9']]].forEach(([x, n]) => {
      F.circle(x, 74, 29, null, { stroke: '#e9edf4', sw: 1.4 });
      n.forEach((t, i) => { const th = ((-120 + (240 * i) / (n.length - 1)) * PI) / 180; txt(F, t, x + Math.sin(th) * 37, 74 - Math.cos(th) * 37, 3.4, WHITE); });
      F.knob(x, 74, 24, 'yellow', { style: 'metal', scale: false, a: -60 });
    });
    meterPair(349, 62, ['ISA1', 'ISA2'], [364, 397]); dbs(354);
    [['Input', 217, 144], ['48V', 251, 144], ['HPF', 286, 144], ['Auto', 217, 166], ['450', 251, 166], ['Insert', 286, 166], ['\u2229', 217, 189], ['Console', 251, 189]].forEach(([t, x, y]) => small(x, y, t));
    txt(F, 'ISA1', 326, 141, 3.6, WHITE); black(F, 325, 154, 8); txt(F, 'ISA2', 326, 176, 3.6, WHITE); black(F, 325, 189, 8);
    well(349, 137, 62, 62);
    [['Mic +48V', 146], ['Line +10', 159], ['Inst CSL', 172], ['L   M', 188]].forEach(([t, y]) => { txt(F, t, 365, y, 3, WHITE); txt(F, t, 395, y, 3, WHITE); });
    [427, 722].forEach((x) => F.line(x, 22, x, 204, 'rgba(235,240,250,0.35)', 1.2));
    txt(F, 'Input Gain', 474, 28, 4.6, WHITE);
    const amber = (x, y, r) => { arc(F, x, y, r + 5, -135, 135, '#ffb63a', 2.6); cap(F, x, y, r, '#2b2f38'); };
    amber(473, 72, 25);
    meterPair(519, 183, ['3', '4', '5', '6', '7', '8'], [536, 565, 593, 623, 653, 684]); dbs(525);
    [['Input', 457, 144], ['48V', 491, 144], ['Auto', 457, 166], ['Air', 491, 166], ['Drive', 491, 189]].forEach(([t, x, y]) => small(x, y, t));
    well(519, 137, 183, 34);
    [536, 565, 593, 623, 653, 684].forEach((x, i) => { txt(F, 'Mic 48V', x, 146, 3, WHITE); txt(F, 'Line Air', x, 154, 3, WHITE); txt(F, 'Drv', x, 162, 3, '#ffc02e'); black(F, x, 189, 8); txt(F, String(i + 3), x, 176, 3.6, WHITE); });
    meterPair(730, 65, ['L', 'R'], [752, 781]); dbs(737);
    [['Dim', 752, 144], ['Mute', 786, 144], ['Mono', 752, 166], ['Talk', 786, 166], ['\u21c4', 752, 189]].forEach(([t, x, y]) => small(x, y, t));
    txt(F, 'Monitor', 841, 28, 4.6, WHITE); amber(841, 72, 26);
    [['Main', 144], ['Alt 1', 166], ['Alt 2', 189]].forEach(([t, y]) => small(841, y, t));
    txt(F, 'Headphones', 940, 28, 4.6, WHITE);
    [909, 969].forEach((x, i) => { cap(F, x, 65, 17, '#2b2f38', '#7a86a0', 2); txt(F, String(i + 1), x, 101, 4.4, WHITE); small(x, 144, 'Mute'); nut(F, x, 190, 13); });
    F.circle(1074, 166, 21, '#10224a'); F.circle(1074, 166, 17, '#2a63c8', { stroke: '#79a8ff', sw: 1.4 }); raise(F, 1074, 166, 14, '#2a63c8'); txt(F, 'Power', 1074, 201, 4.2, WHITE);
    ears(F);
  }, {
    find: 'focusrite isa c8x usb audio interface preamp',
    rear: {
      kind: 'layout', src: 241,
      parts: [
        ['text', 66, 30, 'ISA C8X', 16], ['warn', 14, 60, 90, 24], ['inlet', 54, 162], ['sticker', 20, 218, 86, 18],
        ['usbc', 145, 214], ['text', 145, 198, 'USB'], ['bnc', 196, 142], ['bnc', 256, 142], ['text', 224, 111, 'Out  Word Clock  In', 4.6],
        ['din', 320, 134], ['din', 383, 134], ['text', 351, 107, 'Out  MIDI  In', 4.6], ['rca', 181, 204], ['rca', 223, 204], ['text', 202, 182, 'Out  S/PDIF  In', 4.2],
        ['tos', 269, 205, '#e9e9e4'], ['tos', 306, 205, '#e9e9e4'], ['tos', 352, 205], ['tos', 387, 205], ['text', 327, 176, 'Optical', 5],
        ['line', 208, 13, 915, 13], ['line', 935, 13, 1160, 13], ['text', 564, 13, 'Inputs', 6], ['text', 1047, 13, 'ISA Inputs', 6],
        ...[229, 349, 471, 592, 713, 833, 953, 1071].flatMap((x, i) => [['jack', x, 78], ['text', x, 50, 'Line', 4.4], ['xlrf', x + 64, 60], ['text', x + 4, 24, String(8 - i), 5]]),
        ['text', 679, 113, 'Outputs', 6],
        ...[455, 505, 555, 599, 646].flatMap((x, i) => [['jack', x, 151], ['jack', x, 204], ['text', x - 20, 130, String(11 - i * 2), 4.4], ['text', x - 20, 183, String(12 - i * 2), 4.4]]),
        ['jack', 717, 204], ['xlrm', 773, 182], ['jack', 829, 204], ['xlrm', 892, 182], ['text', 745, 126, '2', 5], ['text', 857, 126, '1', 5],
        ['line', 951, 140, 951, 232], ['line', 1071, 140, 1071, 232],
        ...[1012, 1124].flatMap((x) => [['jack', x, 150], ['jack', x, 203], ['text', x - 26, 127, 'Send', 4.4], ['text', x - 28, 178, 'Return', 4.4]]),
      ],
    },
  });

  /* ------------------------------------------------------------- XL series */

  // a valve seen through a window in the panel
  const valve = (F, x, y0, y1, w) => {
    F.rect(x - w / 2 - 3, y0 - 2, w + 6, y1 - y0 + 4, '#06131f', { r: 8 });
    F.rect(x - w / 2, y0, w, y1 - y0, F.p.grad((x - w / 2) * F.k, 0, (x + w / 2) * F.k, 0, [[0, 'rgba(210,225,240,0.55)'], [0.25, 'rgba(90,60,40,0.85)'], [0.75, 'rgba(90,60,40,0.85)'], [1, 'rgba(210,225,240,0.55)']]), { r: w * 0.45 });
    F.rect(x - w / 2 + 2, y0, w - 4, 18, F.p.grad(0, y0 * F.k, 0, (y0 + 18) * F.k, [[0, '#f4f6f8'], [1, '#7d848c']]), { r: 8 });
    F.rect(x - w * 0.22, y0 + 30, w * 0.44, y1 - y0 - 52, '#3a2a22');
    for (let i = 0; i < 6; i++) F.rect(x - w * 0.28, y0 + 38 + i * 13, w * 0.56, 2.4, '#c9a27a');
    F.circle(x, y1 - 34, w * 0.42, F.p.radial(x * F.k, (y1 - 34) * F.k, w * 0.42 * F.k, [[0, 'rgba(255,150,40,0.85)'], [1, 'rgba(255,120,20,0)']], 0));
    F.rect(x - w / 2, y1 - 12, w, 12, '#c6cbd1', { r: 3 });
  };
  add('xl4-2', PRE, 'XL4-2 tube preamp', 2, (F) => {
    F.panel('#1673b6', { finish: 'brushed' });
    shadeDown(F, [[0, 'rgba(190,230,255,0.16)'], [0.45, 'rgba(80,160,230,0)'], [1, 'rgba(0,20,50,0.3)']]);
    [[123, 325], [456, 228], [692, 329]].forEach(([x, w]) => F.rect(x, 8, w, 208, null, { r: 6, stroke: 'rgba(235,245,255,0.75)', sw: 1.6 }));
    F.text('XL4-2', 65, 113, 19, '#eef4fa', { italic: true, max: 76 });
    darkScrews(F, [[93, 50], [95, 174], [1104, 47], [1104, 174]]);
    txt(F, '1', 217, 112, 15, '#ffffff'); txt(F, '2', 925, 111, 15, '#ffffff');
    const silverBtn = (x, y, ring) => {
      F.circle(x, y, 13, ring || '#10151c');
      F.circle(x, y, 9, F.p.radial(x * F.k, y * F.k, 9 * F.k, [[0, '#f5f7f8'], [0.55, '#9aa1a8'], [1, '#3d434a']]));
      raise(F, x, y, 8, '#b9bfc5');
    };
    ['PAD', '48V', 'LOW CUT', '\u00f8', 'AIR'].forEach((t, i) => {
      silverBtn([147, 183, 218.5, 254, 290][i], 177);
      silverBtn([853, 889.5, 926, 962, 999][i], 177, [null, null, '#f0b400', '#d9252e', '#eef0f2'][i]);
      txt(F, t, [147, 183, 218.5, 254, 290][i], 154, 4.6, '#ffffff'); txt(F, t, [853, 889.5, 926, 962, 999][i], 154, 4.6, '#ffffff');
    });
    [337, 726].forEach((x) => { F.rect(x - 4, 14, 87, 86, '#0e1014', { r: 8 }); F.vu(x + 2, 22, 75, 70, { face: 'orange', bezel: 0, needle: -0.3 }); });
    const marks = ['20', '21', '22', '23', '24', '25', '26', '27', '29', '31', '33', '36', '39', '42', '45', '48', '50', '53', '56', '60', '66', '72'];
    [376, 765].forEach((x) => {
      marks.forEach((t, i) => { const th = ((-150 + (300 * i) / (marks.length - 1)) * PI) / 180; txt(F, t, x + Math.sin(th) * 50, 163 - Math.cos(th) * 50, 4, '#ffffff'); });
      F.circle(x, 163, 40, '#0c1d2c');
      F.knob(x, 163, 36, 'black', { style: 'skirt', scale: false, a: -42 });
    });
    valve(F, 492, 46, 176, 44); valve(F, 651, 46, 176, 44);
    txt(F, 'TUBE MICROPHONE PREAMPLIFIER', 571, 198, 7, '#ffffff', { max: 210 });
    F.lamp(1054, 58, 17, '#ff5a1f');
    F.circle(1054, 163, 25, F.p.radial(1054 * F.k, 163 * F.k, 25 * F.k, [[0, '#e9ebee'], [0.6, '#8e949b'], [1, '#43484f']]));
    F.circle(1054, 163, 14, '#2a2e34'); F.line(1054, 166, 1052, 142, '#dfe3e7', 9); F.circle(1052, 141, 8, '#f2f4f6'); raise(F, 1054, 160, 12, '#c9ccd0');
    txt(F, 'POWER', 1052, 198, 5.4, '#ffffff');
    ears(F);
  }, {
    find: 'midas xl4-2 xl42 xl4 2 channel tube valve mic preamp',
    rear: {
      kind: 'layout', src: 221,
      parts: [
        ['text', 115, 50, 'AC INPUT', 8], ['text', 115, 64, '100-240V  T1A', 5.5], ['inlet', 120, 128], ['text', 297, 74, 'XL4-2', 22],
        ...[419, 592, 697, 809, 981].map((x) => ['line', x, 8, x, 208]),
        ...[[0, '2'], [387, '1']].flatMap(([dx, n]) => [['text', 506 + dx, 93, `OUTPUT ${n}`, 7], ['xlrm', 471 + dx, 152], ['jack', 546 + dx, 177], ['text', 644 + dx, 93, `INPUT ${n}`, 7], ['xlrf', 644 + dx, 152]]),
        ['text', 754, 146, 'GND / LIFT', 5.5], ['hole', 752, 172],
      ],
    },
  });

  // XL42: two XL4 channels, each a grey gain strip, a cream equaliser and a grey output strip
  const xlKnob = (F, x, y, r, ring, col, a = 0, ptr = '#ffffff') => {
    F.circle(x + 1.6, y + 3, r + 1, 'rgba(0,0,0,0.35)');
    F.circle(x, y, r, ring, { stroke: '#202326', sw: 0.8 });
    for (let i = 0; i < 20; i++) { const t = (i / 20) * PI * 2; F.line(x + Math.cos(t) * r * 0.74, y + Math.sin(t) * r * 0.74, x + Math.cos(t) * r * 0.96, y + Math.sin(t) * r * 0.96, 'rgba(0,0,0,0.28)', 1); }
    F.circle(x, y, r * 0.64, col, { stroke: 'rgba(0,0,0,0.45)', sw: 0.8 });
    F.circle(x - r * 0.12, y - r * 0.14, r * 0.34, 'rgba(255,255,255,0.14)');
    const t = (a * PI) / 180;
    F.line(x + Math.sin(t) * r * 0.08, y - Math.cos(t) * r * 0.08, x + Math.sin(t) * r * 0.9, y - Math.cos(t) * r * 0.9, ptr, r * 0.13);
    raise(F, x, y, r * 0.64, col);
  };
  const xlTicks = (F, x, y, r, col) => { for (let i = 0; i < 9; i++) { const t = ((-135 + (270 * i) / 8) * PI) / 180; F.line(x + Math.sin(t) * (r + 2), y - Math.cos(t) * (r + 2), x + Math.sin(t) * (r + 4.6), y - Math.cos(t) * (r + 4.6), col, 0.9); } };
  const xlBtn = (F, x, y, t, col = '#f1f2ee', ink = '#1d2022') => {
    F.rect(x - 9, y - 7.5, 18, 15, '#17191b', { r: 1.5 });
    F.rect(x - 8, y - 6.5, 16, 12, col, { r: 1.2 });
    txt(F, t, x, y - 0.2, 3.6, ink, { max: 14 });
  };
  add('xl42', PRE, 'XL42 preamp and equaliser', 1, (F) => {
    F.panel('#56615c', { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(255,255,255,0.08)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.2)']]);
    const ink = '#3a3f43', W2 = '#e6e9e6';
    [0, 500].forEach((dx, ch) => {
      const c = F.p.c, k = F.k;
      c.fillStyle = '#dde0d9'; c.beginPath();
      [[146, 1], [446, 1], [446, 62], [439, 70], [439, 110], [150, 110], [150, 70], [141, 62], [141, 6]].forEach(([x, y]) => c.lineTo((x + dx) * k, y * k));
      c.closePath(); c.fill();
      // gain strip, with the width key once at the left
      if (!ch) {
        txt(F, 'width', 44, 45, 4.4, W2); txt(F, '0.5 1', 44, 54, 4, W2); txt(F, '0.1 2', 44, 79, 4, W2);
        F.circle(44, 66, 6, null, { stroke: W2, sw: 1.2 }); F.circle(44, 66, 2.4, W2); F.line(44, 66, 44, 59, W2, 1.2);
      }
      xlTicks(F, 96 + dx, 40, 19, W2);
      xlKnob(F, 96 + dx, 40, 19, '#e4e6e3', '#3d4043', [-20, 24][ch]);
      [['+35', 72, 17], ['+55', 122, 17], ['+15', 70, 58], ['+70', 125, 58]].forEach(([t, x, y]) => txt(F, t, x + dx, y, 3.8, W2));
      txt(F, 'mic/line gain', 97 + dx, 64, 4.4, W2);
      [['PAD', 80.5], ['48V', 100.5], ['\u00f8', 120.5]].forEach(([t, x]) => xlBtn(F, x + dx, 79, t));
      txt(F, 'line/pad', 83 + dx, 98, 4.6, W2); txt(F, 'phase', 122 + dx, 98, 4.6, W2);
      // equaliser
      xlTicks(F, 162 + dx, 36, 15, ink); xlKnob(F, 162 + dx, 36, 15, '#4e5155', '#3f4245', [-60, -100][ch]); txt(F, 'freq', 162 + dx, 56, 3.8, ink);
      F.rect(154 + dx, 72, 17, 13, '#f7f7f3', { r: 1.5, stroke: '#17191b', sw: 1.4 });
      F.line(158 + dx, 82, 161 + dx, 79, '#17191b', 1); F.line(161 + dx, 79, 167 + dx, 76, '#17191b', 1);
      txt(F, 'lo-cut', 163 + dx, 99, 4.4, ink);
      [[219, '#4a4d51'], [284, '#1a78b8'], [346, '#1a78b8'], [408, '#e9eae4']].forEach(([x, col], i) => {
        xlTicks(F, x + dx, 37, 19.5, ink);
        xlKnob(F, x + dx, 37, 19.5, '#505357', col, [-148, 26, 24, -142][i], col === '#e9eae4' ? '#1a1c1e' : '#ffffff');
        txt(F, '0', x + dx, 9, 3.8, ink); txt(F, '-15', x - 25 + dx, 56, 3.4, ink); txt(F, '+15', x + 25 + dx, 56, 3.4, ink);
      });
      [[195, '#43464a', 'Hz'], [254, '#1a78b8', 'kHz'], [319, '#1a78b8', 'kHz'], [381, '#e9eae4', 'kHz']].forEach(([x, col, hz], i) => {
        xlKnob(F, x + dx, 82, 14.5, '#56595d', col, [-140, -136, -138, -150][i], col === '#e9eae4' ? '#1a1c1e' : '#ffffff');
        txt(F, hz, x + 17 + dx, 100, 3.2, ink);
      });
      [226, 412].forEach((x) => { F.circle(x + dx, 77, 8, '#1a1c1f', { stroke: '#8d9096', sw: 1.2 }); raise(F, x + dx, 77, 6.4, '#202226'); txt(F, 'bell', x + dx, 99, 4.4, ink); });
      F.circle(287 + dx, 78, 9, '#c9252c', { stroke: '#2a2c30', sw: 1.6 }); F.circle(285 + dx, 76, 3.4, 'rgba(255,255,255,0.35)'); raise(F, 287 + dx, 78, 7, '#c9252c');
      txt(F, 'eq', 287 + dx, 99, 4.6, ink);
      // output strip
      xlTicks(F, 479 + dx, 40, 19, W2); xlKnob(F, 479 + dx, 40, 19, '#e4e6e3', '#5c6064', [-52, 14][ch]);
      txt(F, '0', 479 + dx, 13, 3.8, W2); txt(F, '-\u221e', 455 + dx, 56, 3.8, W2); txt(F, '+10', 505 + dx, 56, 3.8, W2);
      txt(F, 'level/pan', 479 + dx, 64, 4.4, W2);
      xlBtn(F, 460 + dx, 79, 'INS'); xlBtn(F, 479.5 + dx, 79, 'PAN'); xlBtn(F, 499 + dx, 79, 'MUTE', '#c9252c', '#ffffff');
      F.circle(477 + dx, 99, 5, null, { stroke: W2, sw: 1.2 }); F.circle(477 + dx, 99, 1.8, W2); txt(F, 'level', 458 + dx, 99, 4.4, W2); txt(F, 'pan', 496 + dx, 99, 4.4, W2);
      F.rect(525 + dx, 11, 9, 80, '#24292a', { r: 1.5 });
      ['+15', '+12', '+9', '+6', '+3', '0', '-3', '-6', '-9', '-12'].forEach((t, i) => {
        const y = 15 + i * 8, col = i === 0 ? '#ff3b30' : i < 4 ? '#ffc02e' : '#3fd15a';
        F.rect(526.5 + dx, y - 2.6, 6, 5.2, i > 4 ? col : col + '66', { r: 1 });
        right(F, t, 522 + dx, y, 3.4, W2);
      });
    });
    [545, 1044].forEach((x) => rule(F, [[x, 1], [x, 62], [x - 7, 70], [x - 7, 110]], '#f0f1ee', 2.4));
    F.text('XL42', 1103, 40, 22, '#f4f5f3', { font: 'serif', italic: true, max: 90 });
    lamp(F, 1056, 76, true, '#ff3b30', 4.4);
    F.rect(1079, 68, 32, 17, '#7d0f12', { r: 2 });
    F.rect(1081, 69, 28, 13, F.p.grad(0, 69 * F.k, 0, 82 * F.k, [[0, '#ff5a50'], [1, '#c4161c']]), { r: 2 });
    raise(F, 1095, 76, 7, '#d4252b');
    ears(F);
  }, {
    find: 'midas xl42 xl-42 xl4 dual channel strip microphone preamp pre equaliser eq',
    rear: {
      kind: 'layout', src: 121,
      parts: [
        ['text', 80, 18, 'INPUT 1', 4.4], ['text', 168, 18, 'INPUT 2', 4.4], ['xlrf', 80, 68], ['xlrf', 168, 68],
        ['text', 318, 18, 'LINK INPUT', 4.4], ['xlrf', 274, 68], ['xlrf', 362, 68], ['text', 274, 108, 'L', 4.4], ['text', 362, 108, 'R', 4.4],
        ['text', 468, 18, 'OUTPUT 1', 4.4], ['text', 556, 18, 'OUTPUT 2', 4.4], ['xlrm', 468, 68], ['xlrm', 556, 68],
        ['text', 652, 18, 'INSERT 1', 4.2], ['text', 714, 18, 'INSERT 2', 4.2], ['jack', 652, 46], ['jack', 652, 90], ['jack', 714, 46], ['jack', 714, 90], ['text', 683, 68, 'SEND / RETURN', 3.6],
        ['text', 806, 18, 'AUTOMUTE ASSIGN', 3.6],
        ...[[0, '1'], [44, '2']].flatMap(([dy, n]) => [['plate', 768, 36 + dy, 76, 22, '#1d4f91'], ['text', 758, 47 + dy, n, 4], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ['plate', 771 + i * 9, 40 + dy + (i === 2 ? 6 : 0), 6, 8, '#f2f3f4'])]),
        ['text', 902, 18, 'AUTOMUTE IN / LINK', 3.6], ['db9', 902, 46], ['db9', 902, 90],
        ['plate', 970, 46, 44, 40, '#2b2d32'], ['screw', 992, 72], ['text', 992, 56, '230V', 4.2], ['text', 992, 18, 'SUPPLY', 3.8], ['text', 992, 27, 'SELECT', 3.8],
        ['inlet', 1096, 66], ['text', 1096, 18, 'AC INPUT', 4.4], ['text', 1096, 106, '50-60 Hz', 3.8],
      ],
    },
  });

  /* --------------------------------------------- Scarlett OctoPre (1U) */

  const scKnob = (F, x, y, r, a) => {
    F.circle(x + 1.4, y + 2.8, r + 1, 'rgba(0,0,0,0.5)');
    F.circle(x, y, r, '#2a2b2f', { stroke: '#55575e', sw: 1 });
    F.circle(x, y, r * 0.74, F.p.radial(x * F.k, y * F.k, r * 0.74 * F.k, [[0, '#46484f'], [1, '#141518']]));
    const t = (a * PI) / 180;
    F.line(x + Math.sin(t) * r * 0.14, y - Math.cos(t) * r * 0.14, x + Math.sin(t) * r * 0.92, y - Math.cos(t) * r * 0.92, '#e8323a', 2);
    for (let i = 0; i < 11; i++) { const u = ((-135 + 27 * i) * PI) / 180; F.circle(x + Math.sin(u) * (r + 4), y - Math.cos(u) * (r + 4), 0.9, '#dfe1e4'); }
    raise(F, x, y, r * 0.8, '#26272b');
  };
  const scBtn = (F, x, y, r = 6.6) => { F.circle(x, y, r + 1.6, '#000000'); F.circle(x, y, r, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#ffffff'], [1, '#c9ccd2']])); raise(F, x, y, r * 0.8, '#dfe2e6'); };
  const scDot = (F, x, y, col, lit = true) => { F.circle(x, y, 3.6, '#000000'); F.circle(x, y, 2.6, lit ? col : '#3a1c1e'); };
  const scName = (F, x, y, extra) => {
    const small = (t, px, w) => left(F, t, px, y, 6.4, '#ffffff', { max: w });
    small('Scarlett', x, 44);
    F.rect(x + 46, y - 6.5, 29, 13, '#c6202c', { r: 1.5 }); small('Octo', x + 49, 24); small('Pre', x + 78, 20);
    if (extra) small(extra, x + 100, 44);
  };
  const scMeters = (F, x0) => {
    F.rect(x0, 13, 150, 92, '#050506', { r: 3, stroke: '#3a3c42', sw: 1 });
    txt(F, 'dB', x0 + 10, 21, 3.8, WHITE);
    for (let i = 0; i < 8; i++) txt(F, String(i + 1), x0 + 28 + i * 16, 21, 4.2, WHITE);
    [['0', '#ff3b30'], ['-3', '#ffd21f'], ['-6', '#3fe05a'], ['-18', '#3fe05a'], ['-42', '#3fe05a']].forEach(([t, col], r) => {
      const y = 33 + r * 11.4;
      right(F, t, x0 + 17, y, 3.6, WHITE);
      for (let i = 0; i < 8; i++) F.rect(x0 + 22 + i * 16, y - 3, 12, 6, r < 2 && (i + r) % 3 === 0 ? col : r < 2 ? col + '55' : col, { r: 1 });
    });
    txt(F, 'INPUTS', x0 + 75, 84, 3.8, WHITE); padlock(F, x0 + 127, 85, WHITE); scDot(F, x0 + 139, 85, '#3fe05a');
  };
  const scPower = (F, x) => { scDot(F, x - 11, 19, '#3fe05a'); left(F, 'POWER', x - 4, 19, 4, WHITE); F.rocker(x, 60, 28, 44, '#141416'); txt(F, 'O', x, 51, 5, WHITE); txt(F, 'I', x, 70, 5, WHITE); };

  add('scar-octopre', PRE, 'Scarlett OctoPre preamp', 1, (F) => {
    F.panel('#151518', { finish: 'matte' });
    [[115, 1], [189, 2]].forEach(([x, n]) => { combo(F, x, 60, 27); txt(F, String(n), x, 17, 5, WHITE); });
    txt(F, 'INPUTS', 152, 17, 4.6, WHITE);
    txt(F, 'MIC', 246, 11, 3.8, WHITE); txt(F, '48V', 246, 19, 3.8, WHITE);
    scBtn(F, 246, 32); scDot(F, 246, 49, '#ff4a40'); txt(F, '1-4', 246, 60, 3.6, WHITE); scBtn(F, 246, 80); scDot(F, 246, 96, '#ff4a40'); txt(F, '5-8', 246, 105, 3.6, WHITE);
    [261, 325, 400, 515, 628, 733].forEach((x) => F.line(x, 8, x, 103, 'rgba(235,238,240,0.55)', 1));
    [[293, 38, 1], [355, 38, 2], [428, 38, 3], [543, 38, 5], [657, 38, 7], [485, 80, 4], [601, 80, 6], [714, 80, 8]].forEach(([x, y, n], i) => {
      txt(F, String(n), x - 24, y - 26, 4.8, WHITE); scKnob(F, x, y, 17, [-20, 8, -46, 22, -12, 34, -30, 16][i]);
      txt(F, '0', x - 14, y + 23, 3.6, WHITE); txt(F, '10', x + 15, y + 23, 3.6, WHITE);
    });
    [485, 601, 714].forEach((x) => { scBtn(F, x, 23); scDot(F, x, 40, '#ff4a40'); txt(F, 'PAD', x + 14, 40, 3.6, WHITE); });
    [[278, 'INST', '#3fe05a'], [307, 'PAD', '#ff4a40'], [343, 'INST', '#3fe05a'], [371, 'PAD', '#ff4a40'], [428, 'PAD', '#ff4a40'], [543, 'PAD', '#ff4a40'], [657, 'PAD', '#ff4a40']].forEach(([x, t, col]) => { scBtn(F, x, 80); scDot(F, x, 96, col, t === 'PAD'); txt(F, t, x, 105.5, 3.6, WHITE); });
    scMeters(F, 750); scName(F, 778, 96);
    scDot(F, 934, 17, '#ff4a40'); txt(F, 'INTERNAL', 934, 27, 3.4, WHITE); scDot(F, 934, 44, '#ff4a40', false); txt(F, 'WORD', 934, 54, 3.4, WHITE); txt(F, 'CLOCK', 934, 61, 3.4, WHITE);
    [['44.1', 964, 17], ['48', 985, 17], ['88.2', 964, 40], ['96', 985, 40], ['176.4', 964, 63], ['192', 985, 63]].forEach(([t, x, y]) => { scDot(F, x, y, '#3fe05a', t === '48'); txt(F, t, x, y + 9, 3.2, WHITE); });
    scBtn(F, 934, 82); txt(F, 'SYNC', 934, 99, 3.4, WHITE); scBtn(F, 976, 82); txt(F, 'SAMPLE', 976, 97, 3.4, WHITE); txt(F, 'RATE', 976, 104, 3.4, WHITE);
    scPower(F, 1111);
    ears(F);
  }, {
    find: 'focusrite scarlett octopre 8 channel mic preamp adat',
    rear: {
      kind: 'layout', src: 121,
      parts: [
        ['inlet', 56, 58], ['text', 56, 108, '100-240V', 4], ['text', 154, 26, 'Scarlett OctoPre', 7],
        ['tos', 136, 84], ['tos', 171, 84], ['text', 153, 108, 'ADAT OUT', 4],
        ['bnc', 300, 74], ['bnc', 356, 74], ['text', 300, 42, 'IN', 4], ['text', 356, 42, 'OUT', 4], ['text', 328, 108, 'WORD CLOCK', 4],
        ...[411, 460, 509, 558].flatMap((x, i) => [['jack', x, 34], ['text', x - 18, 16, String(2 * i + 1), 3.8], ['jack', x, 84], ['text', x - 18, 68, String(2 * i + 2), 3.8]]), ['text', 484, 112, 'LINE OUTPUTS', 4],
        ...[768, 842, 916, 991, 1062, 1142].flatMap((x, i) => [['combo', x, 58], ['text', x + 24, 18, String(8 - i), 4]]), ['text', 954, 112, 'MIC / LINE INPUTS 3-8', 4],
      ],
    },
  });

  add('scar-octopre-dyn', PRE, 'Scarlett OctoPre Dynamic preamp and compressor', 1, (F) => {
    F.panel('#151518', { finish: 'matte' });
    for (let i = 0; i < 8; i++) {
      const dx = i * 85.6;
      txt(F, String(i + 1), 58 + dx, 12, 4.8, WHITE);
      scKnob(F, 78 + dx, 35, 17.5, [-30, 14, -8, 26, -18, 4, -40, 20][i]);
      txt(F, '0', 64 + dx, 59, 3.6, WHITE); txt(F, '10', 94 + dx, 59, 3.6, WHITE);
      right(F, 'O/L', 121 + dx, 21, 3.6, WHITE); scDot(F, 127 + dx, 21, '#ff4a40', i % 3 === 0);
      right(F, 'COMP', 121 + dx, 40, 3.6, WHITE); scDot(F, 127 + dx, 40, '#ffd21f');
      txt(F, 'MORE', 78 + dx, 73, 3.6, WHITE); scBtn(F, 78 + dx, 87); scDot(F, 78 + dx, 102, '#ff4a40', i % 4 === 1);
      scKnob(F, 112 + dx, 78, 16.5, [-64, -20, -96, 8, -52, -74, -36, -88][i]);
      txt(F, 'OFF', 98 + dx, 101, 3.4, WHITE); txt(F, 'MAX', 128 + dx, 101, 3.4, WHITE); txt(F, 'COMPRESS', 112 + dx, 108.5, 3.2, WHITE);
      if (i < 7) F.line(135 + dx, 8, 135 + dx, 60, 'rgba(235,238,240,0.55)', 1);
    }
    scMeters(F, 751); scName(F, 755, 96, 'Dynamic');
    [['INTERNAL', 16, '#ff4a40', false], ['ADAT', 37, '#ff4a40', true], ['W/CLOCK', 58, '#ff4a40', false]].forEach(([t, y, col, lit]) => { scDot(F, 932, y, col, lit); txt(F, t, 932, y + 9.5, 3.2, WHITE); });
    [['44.1', 961, 16], ['48', 982, 16], ['88.2', 961, 37], ['96', 982, 37], ['176.4', 961, 58], ['192', 982, 58]].forEach(([t, x, y]) => { scDot(F, x, y, '#3fe05a', t === '96'); txt(F, t, x, y + 9.5, 3, WHITE); });
    scBtn(F, 932, 81); txt(F, 'SYNC', 932, 98, 3.4, WHITE); scBtn(F, 971, 81); txt(F, 'SAMPLE', 971, 97, 3.4, WHITE); txt(F, 'RATE', 971, 104, 3.4, WHITE);
    txt(F, 'MIC 48V', 1012, 19, 3.4, WHITE); scBtn(F, 1012, 36); scDot(F, 1012, 52, '#ff4a40'); txt(F, '1-4', 1012, 61, 3.4, WHITE);
    txt(F, 'INST', 1043, 19, 3.4, WHITE); scBtn(F, 1043, 36); scDot(F, 1043, 52, '#3fe05a'); txt(F, '1', 1043, 61, 3.4, WHITE);
    scBtn(F, 1012, 81); scDot(F, 1012, 96, '#ff4a40'); txt(F, '5-8', 1012, 105, 3.4, WHITE); scBtn(F, 1043, 81); scDot(F, 1043, 96, '#3fe05a'); txt(F, '2', 1043, 105, 3.4, WHITE);
    scBtn(F, 1073, 81); scDot(F, 1073, 96, '#ff4a40'); txt(F, 'ADAT/LINE', 1073, 105, 3, WHITE);
    scPower(F, 1111);
    ears(F);
  }, {
    find: 'focusrite scarlett octopre dynamic 8 channel mic preamp compressor adat',
    rear: {
      kind: 'layout', src: 121,
      parts: [
        ['inlet', 56, 58], ['text', 56, 108, '100-240V', 4], ['text', 178, 26, 'OctoPre Dynamic', 7],
        ['tos', 136, 84], ['tos', 171, 84], ['text', 153, 108, 'ADAT OUT', 4], ['tos', 210, 84], ['tos', 247, 84], ['text', 228, 108, 'ADAT IN', 4],
        ['bnc', 303, 74], ['bnc', 355, 74], ['text', 303, 42, 'IN', 4], ['text', 355, 42, 'OUT', 4], ['text', 329, 108, 'WORD CLOCK', 4],
        ...[411, 460, 509, 558].flatMap((x, i) => [['jack', x, 34], ['text', x - 18, 16, String(2 * i + 1), 3.8], ['jack', x, 84], ['text', x - 18, 68, String(2 * i + 2), 3.8]]), ['text', 484, 112, 'LINE OUTPUTS', 4],
        ...[625, 701, 776, 849, 924, 997, 1070, 1147].flatMap((x, i) => [['combo', x, 58], ['text', x + 24, 18, String(8 - i), 4]]), ['text', 849, 112, 'MIC / LINE INPUTS 3-8', 4], ['text', 1108, 112, 'INST 1-2', 4],
      ],
    },
  });

  /* ------------------------------------------------ ISA 430 MkII (2U) */

  const isaKnob = (F, x, y, r, col, a = 0, ring = true) => {
    if (ring) { arc(F, x, y, r + 3.6, -135, 135, 'rgba(235,238,245,0.55)', 0.8); for (let i = 0; i < 7; i++) { const t = ((-135 + 45 * i) * PI) / 180; F.line(x + Math.sin(t) * (r + 3.6), y - Math.cos(t) * (r + 3.6), x + Math.sin(t) * (r + 6), y - Math.cos(t) * (r + 6), 'rgba(235,238,245,0.7)', 0.8); } }
    F.circle(x + 1.6, y + 3, r + 0.6, 'rgba(0,0,0,0.35)');
    F.circle(x, y, r, F.p.grad((x - r) * F.k, (y - r) * F.k, (x + r) * F.k, (y + r) * F.k, [[0, '#f1f1ee'], [0.55, '#c9c9c4'], [1, '#86868a']]));
    F.circle(x, y, r * 0.72, col, { stroke: 'rgba(0,0,0,0.25)', sw: 0.8 });
    F.circle(x - r * 0.14, y - r * 0.16, r * 0.34, 'rgba(255,255,255,0.2)');
    const t = (a * PI) / 180;
    F.line(x + Math.sin(t) * r * 0.06, y - Math.cos(t) * r * 0.06, x + Math.sin(t) * r * 0.72, y - Math.cos(t) * r * 0.72, '#17171a', r * 0.13);
    raise(F, x, y, r * 0.86, col);
  };
  const isaBtn = (F, x, y, col = '#c6a4a9', r = 7.6) => { F.circle(x, y, r + 1.8, 'rgba(10,12,30,0.55)'); F.circle(x, y, r, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#ffffff'], [0.3, col], [1, col]])); raise(F, x, y, r * 0.82, col); };
  const isaDot = (F, x, y, col = '#ff5048', r = 3.2) => { F.circle(x, y, r + 1.2, '#1a1420'); F.circle(x, y, r, col); };
  add('isa430', PRE, 'ISA 430 MkII channel strip', 2, (F) => {
    F.panel('#525a99', { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(210,220,255,0.12)'], [0.5, 'rgba(120,130,220,0)'], [1, 'rgba(0,0,40,0.22)']]);
    const Y = 'rgba(240,242,248,0.6)', yel = '#f3d61c', grey = '#96958f', small = (t, x, y, col = WHITE, size = 4) => txt(F, t, x, y, size, col);
    const box = (x, y, w, h, fill) => F.rect(x, y, w, h, fill || null, { r: 6, stroke: Y, sw: 1.1 });
    [[64, 39], [69, 186], [1136, 31], [1133, 184]].forEach(([x, y]) => { F.circle(x, y, 11, '#17181d', { stroke: 'rgba(255,255,255,0.25)', sw: 1 }); F.line(x - 5, y - 4, x + 5, y + 4, '#000000', 2.4); F.line(x + 5, y - 4, x - 5, y + 4, '#000000', 2.4); });
    // meter, instrument input, meter source
    box(80, 8, 168, 206);
    F.rect(92, 22, 147, 91, '#1a1a1c', { r: 2 });
    F.rect(95, 25, 141, 85, F.p.grad(0, 25 * F.k, 0, 110 * F.k, [[0, '#d9c88e'], [1, '#c9b376']]));
    for (let i = 0; i <= 20; i++) { const t = ((-45 + 4.5 * i) * PI) / 180, red = i > 14; F.line(166 + Math.sin(t) * 82, 128 - Math.cos(t) * 82, 166 + Math.sin(t) * (i % 2 ? 87 : 91), 128 - Math.cos(t) * (i % 2 ? 87 : 91), red ? '#b0231c' : '#232020', 0.9); }
    arc(F, 166, 128, 82, -45, 18, '#232020', 1); arc(F, 166, 128, 82, 18, 45, '#b0231c', 2.8);
    ['20', '10', '7', '5', '3', '1', '0', '1', '3'].forEach((t, i) => { const a = ((-42 + [0, 14, 24, 33, 43, 54, 61, 68, 80][i]) * PI) / 180; txt(F, t, 166 + Math.sin(a) * 98, 128 - Math.cos(a) * 98, 3.8, i > 6 ? '#b0231c' : '#232020'); });
    txt(F, 'VU', 177, 72, 10, '#232020'); F.line(166, 122, 122, 46, '#151314', 1.4); F.rect(146, 108, 40, 5, '#3a3632');
    F.p.knobs.push({ x: 166 * F.k, y: 106 * F.k, r: 5 * F.k, col: '#3a3632' });
    F.rect(134, 134, 62, 12, '#c9b352', { r: 2 }); small('PRODUCER PACK', 165, 140.5, '#3a3050', 4.2);
    box(86, 158, 44, 52, '#8d8d93'); small('INST INPUT', 108, 164, '#20212a', 3.6); nut(F, 108, 190, 13);
    [['+4dBu', 163], ['+18dBu', 176]].forEach(([t, y]) => { isaDot(F, 152, y); small(t, 139, y, WHITE, 3.4); });
    small('Meter 0 VU', 172, 155); isaBtn(F, 171, 171, '#17181c', 9);
    ['Listen', 'Input', 'Insert 1', 'Insert 2', 'Comp'].forEach((t, i) => { const y = 157 + i * 12.4; isaDot(F, 213, y); right(F, t, 207, y, 3.4, WHITE); });
    small('Meter source', 231, 155, WHITE, 3.6); isaBtn(F, 232, 171, '#17181c', 9);
    box(92, 194, 42, 13, '#8d8d93'); isaDot(F, 99, 200.5); small('Auto O/L', 118, 200.5, '#20212a', 3.4);
    // mic pre
    box(253, 5, 165, 110);
    ['0-30', '10-40', '20-50', '30-60 Mic', '+10 Line', '-10'].forEach((t, i) => small(t, [263, 262, 271, 303, 301, 272][i], [50, 30, 15, 9, 20, 34][i], WHITE, 3.6));
    arc(F, 285, 42, 18, -140, 60, Y, 0.9);
    cap(F, 285, 42, 14, '#141518', '#3b3d44', 2.6); F.line(285, 42, 276, 33, '#e9ebee', 1.4);
    small('Gain', 265, 58); isaBtn(F, 327, 35, '#c8c39a'); small('30-60', 327, 50); isaBtn(F, 356, 35, '#c6a4a9'); small('+48V', 356, 50);
    small('+25', 391, 9); small('+10', 368, 56); small('+40', 415, 56); small('Trim', 391, 68, WHITE, 3.8);
    isaKnob(F, 391, 37, 17, '#8e8e90', 8);
    isaBtn(F, 266, 92, '#17181c', 9); small('Select', 266, 78);
    ['Mic', 'Line', 'Inst'].forEach((t, i) => { const y = 79 + i * 12.6; isaDot(F, 286, y); left(F, t, 291, y, 3.6, WHITE); });
    box(306, 61, 82, 48, '#8d8d93'); small('Impedance', 320, 75, '#20212a', 3.4); isaBtn(F, 320, 91, '#17181c', 9);
    ['Low', 'ISA 110', 'Med', 'High'].forEach((t, i) => { const y = 67 + i * 12.4; isaDot(F, 340, y); left(F, t, 345, y, 3.2, '#20212a', { max: 26 }); });
    small('Mic Air', 373, 74, '#20212a', 3.6); isaBtn(F, 373, 91, '#c6a4a9');
    small('Phase', 406, 76); isaBtn(F, 406, 91, '#c8c39a');
    box(421, 5, 30, 110); small('Insert 1', 436, 12, WHITE, 3.8); isaBtn(F, 434, 33, '#c6a4a9'); small('EQ Split', 436, 74, WHITE, 3.6); isaBtn(F, 434, 91, '#c6a4a9');
    // the grey equaliser and dynamics blocks
    F.rect(454, 3, 144, 112, grey, { r: 6 }); F.rect(598, 3, 200, 112, grey, { r: 0 }); F.rect(798, 3, 249, 112, grey, { r: 6 });
    F.line(798, 8, 798, 80, '#525a99', 4); F.line(798, 80, 812, 96, '#525a99', 4); F.line(812, 96, 812, 115, '#525a99', 4);
    const k = (t, x, y) => small(t, x, y, '#2c2b33', 3.6);
    k('All EQ', 463, 18); isaBtn(F, 463, 33); k('Filter In', 494, 18); isaBtn(F, 494, 33);
    k('800', 514, 16); k('5k', 552, 16); k('400', 513, 54); k('22k', 553, 54); isaKnob(F, 533, 36, 14, yel, -12);
    k('60', 462, 66); k('500', 498, 66); k('20', 462, 103); k('1k6', 500, 103); isaKnob(F, 481, 84, 14, yel, 34);
    k('Comp', 522, 66); isaBtn(F, 522, 85, '#c8c39a'); k('Gate', 552, 66); isaBtn(F, 552, 85, '#9fba9f');
    k('Param', 584, 12); k('EQ in', 584, 20); isaBtn(F, 584, 33); isaKnob(F, 594, 83, 14, yel, -4);
    const bigK = (x, y, r, a) => { arc(F, x, y, r + 4.6, -140, 140, 'rgba(235,238,245,0.7)', 0.8); F.circle(x + 2, y + 4, r, 'rgba(0,0,0,0.35)'); F.circle(x, y, r, F.p.grad((x - r) * F.k, (y - r) * F.k, (x + r) * F.k, (y + r) * F.k, [[0, '#f3f3ef'], [0.6, '#cfcfc9'], [1, '#8d8d90']])); F.circle(x, y, r * 0.8, '#d8d8d2'); const t = (a * PI) / 180; F.line(x + Math.sin(t) * r * 0.1, y - Math.cos(t) * r * 0.1, x + Math.sin(t) * r * 0.84, y - Math.cos(t) * r * 0.84, '#1b1b1e', 2); raise(F, x, y, r * 0.9, '#d2d2cc'); };
    bigK(631, 41, 23, 18); bigK(763, 40, 23, 0); k('Comp', 681, 14); isaBtn(F, 681, 35, '#c8c39a'); k('Gate', 712, 14); isaBtn(F, 712, 35, '#9fba9f');
    isaBtn(F, 633, 92, '#c8c39a'); k('x3', 633, 75); isaKnob(F, 672, 87, 14, yel, 8); isaKnob(F, 723, 87, 14, yel, -52); isaBtn(F, 760, 91, '#c8c39a'); k('x3', 760, 74); isaKnob(F, 802, 87, 14, yel, 56);
    k('170', 655, 70); k('2k2', 691, 70); k('1k5', 786, 68); k('15k', 820, 68);
    k('Shelving', 817, 12); k('EQ in', 817, 20); isaBtn(F, 817, 34); k('Comp', 846, 14); isaBtn(F, 846, 35, '#c8c39a'); k('Gate', 876, 14); isaBtn(F, 876, 35, '#9fba9f');
    bigK(931, 40, 26, 0); k('\u227b', 962, 19); k('\u227a', 988, 19); arc(F, 1031, 38, 23, -150, 130, 'rgba(235,238,245,0.7)', 0.9); isaKnob(F, 1031, 38, 15, yel, -62, false);
    isaKnob(F, 888, 87, 14, yel, -18); k('Hi Range', 926, 72); isaBtn(F, 926, 89, '#c8c39a'); isaKnob(F, 985, 85, 14, yel, 2); k('Hi Range', 1021, 72); isaBtn(F, 1021, 89, '#c8c39a');
    k('56', 861, 70); k('160', 884, 65); k('460', 907, 68); k('1k5', 956, 68); k('4k8', 978, 64); k('15', 1003, 66);
    // dynamics row
    box(255, 119, 35, 96); small('Insert 2', 272, 125, WHITE, 3.6); isaBtn(F, 268, 139); small('Post Dyn', 270, 154, WHITE, 3.4); isaBtn(F, 269, 168, '#c8c39a'); small('Dyn Split', 270, 183, WHITE, 3.4); isaBtn(F, 269, 197, '#c8c39a');
    box(294, 119, 24, 96); small('Dyn', 306, 125, WHITE, 3.6); isaBtn(F, 298, 137, '#17181c', 9); [['Pre', 165], ['Post', 178]].forEach(([t, y]) => { isaDot(F, 293, y, '#e6c23a'); left(F, t, 298, y, 3.2, WHITE); });
    F.rect(320, 119, 228, 96, grey, { r: 6 }); F.rect(550, 119, 208, 96, grey, { r: 0 }); F.rect(758, 119, 75, 96, grey, { r: 6 }); F.rect(836, 119, 24, 45, grey, { r: 5 }); F.rect(860, 119, 70, 96, grey, { r: 6 });
    k('Vintage', 329, 124); isaBtn(F, 328, 137, '#17181c', 9); isaDot(F, 347, 131, '#e6c23a'); isaDot(F, 347, 144, '#e6c23a'); left(F, 'Comp', 352, 131, 3.2, '#2c2b33'); left(F, 'Lim', 352, 144, 3.2, '#2c2b33');
    k('Listen', 328, 154); isaBtn(F, 328, 170); k('Comp In', 330, 184); isaBtn(F, 328, 198, '#c8c39a');
    k('1.5 Ratio 10', 388, 161); isaKnob(F, 388, 141, 14, yel, -10); k('F Attack S', 457, 161); isaKnob(F, 457, 141, 14, yel, 12); k('Dry Mix Comp', 519, 161); isaKnob(F, 519, 140, 14, yel, -36);
    isaKnob(F, 355, 186, 14, yel, -18); k('Makeup', 355, 208); isaBtn(F, 393, 191); k('Ext Key', 393, 176); isaKnob(F, 423, 186, 14, yel, -26); k('Threshold', 423, 208); isaBtn(F, 462, 190, '#c8c39a'); k('Auto Rel', 462, 176); isaKnob(F, 492, 186, 14, yel, 6); k('Release', 492, 208); isaBtn(F, 529, 190, '#c8c39a'); k('Blend', 529, 176);
    k('Gate In', 562, 122); isaBtn(F, 562, 133, '#9fba9f'); k('Expand', 594, 122); isaBtn(F, 594, 133, '#9fba9f');
    ['-30', '-20', '-15', '-10', '-5'].forEach((t, i) => { k(t, 561 + i * 10, 148); isaDot(F, 561 + i * 10, 155, '#3fd15a', 2.6); });
    isaKnob(F, 573, 183, 14, yel, -52); k('Range', 573, 208);
    k('Listen', 628, 123); isaBtn(F, 628, 139); k('Ext Key', 660, 123); isaBtn(F, 660, 139); k('Fast Att', 693, 123); isaBtn(F, 693, 139, '#9fba9f'); k('Hyst', 725, 123); isaBtn(F, 725, 139, '#9fba9f');
    isaKnob(F, 621, 185, 14, yel, -72); k('Threshold', 621, 208); isaKnob(F, 669, 185, 14, yel, -28); k('Hold', 669, 208); isaKnob(F, 718, 185, 14, yel, 52); k('Release', 718, 208);
    k('De-Ess', 775, 123); isaBtn(F, 775, 137); isaKnob(F, 809, 142, 14, yel, -138); k('Freq', 809, 164); isaDot(F, 768, 162); left(F, 'Active', 773, 162, 3.2, '#2c2b33');
    isaKnob(F, 790, 187, 14, yel, 150); k('Threshold', 790, 208); isaBtn(F, 818, 193); k('Listen', 818, 178);
    k('Bypass', 848, 123); isaBtn(F, 848, 139);
    k('Ext Sum', 874, 123); isaBtn(F, 874, 138, '#c8c39a'); isaKnob(F, 911, 141, 14, yel, 2); k('Ext Level', 911, 163);
    isaKnob(F, 872, 186, 16, yel, -114); k('Output', 874, 208); isaBtn(F, 910, 192); k('Mute', 910, 177);
    // clock and A-D block
    box(933, 119, 122, 96);
    [['192', 176, 124], ['96', 176, 137], ['48', 176, 149]].forEach(([t, , y]) => { isaDot(F, 950, y); right(F, t, 945, y, 3.4, WHITE); });
    [['176.4', 124], ['88.2', 137], ['44.1', 149]].forEach(([t, y]) => { isaDot(F, 977, y); right(F, t, 972, y, 3.4, WHITE); });
    small('Clock', 997, 123, WHITE, 3.6); isaBtn(F, 997, 137, '#17181c', 9);
    [['24', 124], ['20', 137], ['16', 149]].forEach(([t, y]) => { isaDot(F, 1024, y); right(F, t, 1019, y, 3.4, WHITE); }); small('Bits', 1043, 123, WHITE, 3.6); isaBtn(F, 1043, 137, '#17181c', 9);
    [['Lock', 179], ['Word', 192], ['256X', 204]].forEach(([t, y]) => { isaDot(F, 956, y); right(F, t, 951, y, 3.2, WHITE); });
    small('Ext Sync', 977, 176, WHITE, 3.4); isaBtn(F, 977, 190, '#17181c', 9); small('Soft Limiter', 1014, 176, WHITE, 3.4); isaBtn(F, 1014, 190);
    isaBtn(F, 1038, 190, '#c6a4a9', 6.6); isaBtn(F, 1052, 204, '#c6a4a9', 5.4); small('ADC In', 1024, 209, WHITE, 3.4);
    box(1058, 5, 45, 160);
    small('ADC Level', 1080, 11, WHITE, 3.6); small('Out  In', 1080, 20, WHITE, 3.4);
    ['0', '-2', '-4', '-6', '-8', '-10', '-12', '-18', '-24', '-32', '-42'].forEach((t, i) => { const y = 30 + i * 12, col = i === 0 ? '#ff3b30' : i < 4 ? '#e6c23a' : '#3fd15a'; isaDot(F, 1069, y, col, 3); isaDot(F, 1092, y, col, 3); small(t, 1080.5, y, WHITE, 3.2); });
    // power and badge
    small('POWER', 1121, 74, WHITE, 4.4); F.rocker(1121, 104, 30, 46, '#131315'); small('O', 1121, 96, WHITE, 5); small('I', 1121, 113, WHITE, 5);
    txt(F, 'ISA430', 1152, 140, 12, '#ffffff', { max: 72 }); F.rect(1137, 152, 30, 11, '#c9b352', { r: 2 }); small('MKII', 1152, 157.8, '#3a3050', 4);
    ears(F);
  }, {
    find: 'focusrite isa 430 mkii producer pack channel strip preamp compressor eq gate de-esser',
    rear: {
      kind: 'layout', src: 243,
      parts: [
        ['box', 34, 16, 416, 76], ['screw', 46, 26], ['screw', 436, 26], ['screw', 46, 82], ['screw', 436, 82], ['text', 242, 54, 'DIGITAL OPTION SLOT', 4.4],
        ['text', 92, 110, 'AC ONLY ~ 50/60 Hz  75 W', 3.8], ['plate', 58, 140, 36, 52, '#0e0e10'], ['inlet', 142, 165], ['warn', 76, 202, 62, 26], ['sticker', 298, 196, 66, 44],
        ['hex', 222, 118, 190, 58], ['hex', 718, 118, 92, 58], ['hex', 746, 200, 130, 36],
        ['text', 562, 12, 'MAIN OUTPUT', 4], ['xlrm', 562, 56], ['text', 671, 12, 'INSERT 1', 4], ['text', 636, 24, 'RETURN', 3.4], ['text', 706, 24, 'SEND', 3.4], ['xlrf', 636, 56], ['xlrm', 706, 56],
        ['text', 815, 12, 'INSERT 2', 4], ['text', 780, 24, 'RETURN', 3.4], ['text', 850, 24, 'SEND', 3.4], ['xlrf', 780, 56], ['xlrm', 850, 56],
        ['text', 924, 12, 'POST MIC OUTPUT', 4], ['xlrm', 924, 56], ['text', 992, 24, 'HI Z INPUT', 3.6], ['jack', 992, 56], ['text', 1058, 12, 'LINE INPUT', 4], ['xlrf', 1058, 56], ['text', 1128, 12, 'MIC INPUT', 4], ['xlrf', 1128, 56],
        ['text', 671, 112, 'ADC INPUT 1 / 2', 4], ['xlrf', 636, 158], ['xlrf', 706, 158],
        ['text', 990, 128, 'GATE', 4], ['text', 1052, 128, 'COMP', 4], ['text', 1112, 128, 'DYNAMIC LINK', 4], ['jack', 990, 160], ['jack', 1052, 160], ['jack', 1112, 160], ['text', 1021, 190, 'KEY INPUTS', 3.6],
        ['text', 1172, 190, 'CE', 7], ['text', 1090, 226, 'MADE IN ENGLAND', 3.8],
      ],
    },
  });

  /* -------------------------------------- the claret Red units (2U) */

  const CLARET = '#a11420';
  // a groove cut into the panel, dark with a lit lower edge
  const groove = (F, pts) => { rule(F, pts, 'rgba(36,0,4,0.62)', 2.8); rule(F, pts.map(([x, y]) => [x + 1.8, y + 1.8]), 'rgba(255,170,170,0.28)', 1.1); };
  // a socket-head screw
  const hexScrew = (F, x, y) => {
    F.circle(x, y, 10, '#38040a');
    F.circle(x, y, 8.4, F.p.radial(x * F.k, y * F.k, 8.4 * F.k, [[0, '#f2f3f5'], [0.6, '#a7abb1'], [1, '#585c63']]));
    const c = F.p.c, k = F.k; c.beginPath();
    for (let i = 0; i < 6; i++) { const t = (i / 6) * PI * 2 + 0.3; c.lineTo((x + Math.cos(t) * 4.4) * k, (y + Math.sin(t) * 4.4) * k); }
    c.closePath(); c.fillStyle = '#2b2d31'; c.fill();
  };
  // the silver knob with a raised bar across it
  const redKnob = (F, x, y, r, a = 0) => {
    F.circle(x + 2.4, y + 4.4, r * 1.06, 'rgba(0,0,0,0.45)');
    F.circle(x, y, r, F.p.grad((x - r) * F.k, (y - r) * F.k, (x + r) * F.k, (y + r) * F.k, [[0, '#f7f8f9'], [0.5, '#b4b9bf'], [1, '#62676e']]));
    F.circle(x, y, r * 0.82, F.p.radial(x * F.k, y * F.k, r * 0.82 * F.k, [[0, '#dfe2e6'], [1, '#8f949b']]));
    const c = F.p.c, k = F.k;
    c.save(); c.translate(x * k, y * k); c.rotate((a * PI) / 180);
    c.beginPath(); if (c.roundRect) c.roundRect(-r * 0.27 * k, -r * 1.04 * k, r * 0.54 * k, r * 1.9 * k, r * 0.22 * k); else c.rect(-r * 0.27 * k, -r * 1.04 * k, r * 0.54 * k, r * 1.9 * k);
    const g = c.createLinearGradient(-r * 0.27 * k, 0, r * 0.27 * k, 0); g.addColorStop(0, '#f4f5f7'); g.addColorStop(0.55, '#c6cad0'); g.addColorStop(1, '#73787f');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(30,32,36,0.6)'; c.lineWidth = 0.9 * k; c.stroke();
    c.fillStyle = '#2c2f34'; c.fillRect(-r * 0.045 * k, -r * 0.98 * k, r * 0.09 * k, r * 0.55 * k);
    c.restore();
    raise(F, x, y, r * 0.86, '#c6cad0');
  };
  const redBtn = (F, x, y, col = '#d9252e', r = 9) => {
    F.circle(x, y, r + 4, 'rgba(36,0,4,0.75)');
    F.circle(x, y, r + 1.6, '#100a0b');
    F.circle(x, y, r, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#fff1d8'], [0.28, col], [1, col]]));
    F.circle(x, y, r, null, { stroke: 'rgba(0,0,0,0.45)', sw: 1.4 });
    raise(F, x, y, r * 0.8, col);
  };
  // the big red power button
  const redPower = (F, x, y, r = 21) => {
    F.circle(x, y, r + 6, '#3d060b'); F.circle(x, y, r + 2.5, '#130608');
    F.circle(x, y, r, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#ff6a55'], [0.7, '#d81f22'], [1, '#8c0d12']]));
    raise(F, x, y, r * 0.84, '#d52022');
  };
  // a round meter, cream above and grey below
  const vuRound = (F, x, y, r, a = -24) => {
    F.circle(x, y, r + 7, '#560710'); F.circle(x, y, r + 7, null, { stroke: 'rgba(255,170,170,0.3)', sw: 1.2 });
    F.circle(x, y, r + 2.4, '#1a1012');
    const c = F.p.c, k = F.k;
    c.save(); c.beginPath(); c.arc(x * k, y * k, r * k, 0, PI * 2); c.clip();
    F.rect(x - r, y - r, r * 2, r * 2, F.p.grad(0, (y - r) * F.k, 0, (y + r) * F.k, [[0, '#f6efcf'], [0.55, '#e6dcb2'], [1, '#d8cda0']]));
    F.rect(x - r, y + r * 0.14, r * 2, r, '#5b5f66');
    const px = x, py = y + r * 0.2;
    for (let i = 0; i <= 12; i++) { const t = ((-50 + (100 * i) / 12) * PI) / 180, red = i > 8, r0 = r * 0.74, r1 = r * (i % 2 ? 0.82 : 0.88); F.line(px + Math.sin(t) * r0, py - Math.cos(t) * r0, px + Math.sin(t) * r1, py - Math.cos(t) * r1, red ? '#c0261e' : '#232323', 0.9); }
    arc(F, px, py, r * 0.74, -50, 16, '#232323', 1); arc(F, px, py, r * 0.74, 16, 50, '#c0261e', 2.6);
    ['20', '10', '7', '5', '3', '0', '3'].forEach((t, i) => txt(F, t, x + [-30, -19, -11, -4, 3, 15, 27][i] * (r / 46), y - r * 0.62 + [9, 3, 1, 0, 0, 2, 7][i] * (r / 46), r * 0.085, i > 4 ? '#c0261e' : '#232323'));
    txt(F, 'VU', x, y - r * 0.22, r * 0.14, '#232323');
    const t = (a * PI) / 180;
    F.line(px, py, px + Math.sin(t) * r * 0.86, py - Math.cos(t) * r * 0.86, '#141416', 1.3);
    F.circle(px, py, r * 0.13, '#2a2c30');
    c.restore();
    F.circle(x - r * 0.28, y - r * 0.42, r * 0.3, 'rgba(255,255,255,0.12)');
    F.p.knobs.push({ x: x * k, y: y * k, r: r * k * 0.98, col: '#d8cda0' });
  };
  // the round white window beside each channel's controls
  const redDisc = (F, x, y, r = 30) => {
    F.circle(x, y, r + 6, '#4a060c'); F.circle(x, y, r + 1.5, '#8a1a20');
    F.circle(x, y, r, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#fffdf6'], [0.75, '#efe9dc'], [1, '#c9c0b0']]));
  };
  const redFace = (F, num, sub, at) => {
    F.panel(CLARET, { finish: 'brushed' });
    shadeDown(F, [[0, 'rgba(255,150,140,0.16)'], [0.4, 'rgba(255,60,60,0)'], [1, 'rgba(40,0,0,0.34)']]);
    const [nx, ny, mx, my, px, py] = at;
    F.text(num, nx - 1.8, ny - 1.8, 56, 'rgba(36,0,4,0.62)', { bold: false });
    F.text(num, nx + 1.4, ny + 1.4, 56, 'rgba(255,150,150,0.3)', { bold: false });
    F.text(num, nx, ny, 56, '#850d17', { bold: false });
    F.text(`Red ${num}`, mx, my, 17, '#f6efe8', { font: 'serif', max: 110 });
    sub.forEach((t, i) => left(F, t, mx - 36, my + 18 + i * 10.5, 5.2, '#f2e7e2', { max: 92 }));
    redPower(F, px, py);
  };

  // the XLR backs, claret like the front
  const redRear = (parts) => ({ kind: 'layout', src: 243, col: CLARET, parts });
  const redMains = (x, unit) => [['inlet', x, 127], ['text', x + 100, 108, 'Voltage', 4.4], ['text', x + 100, 120, 'select', 4.4], ['plate', x + 80, 134, 40, 30, '#2a0306'], ['plate', x + 93, 139, 13, 20, '#c9252c'], ['text', x + 100, 188, unit, 4.6], ['sticker', x - 32, 180, 66, 18]];
  const wiring = ['text', 366, 208, 'All XLR connectors wired as follows:   pin 1 screen   pin 2 live   pin 3 return', 4];
  const pairs = (list) => list.flatMap(([x, y, male, a, b]) => [['text', x, y - 56, a, 4.6], ['text', x, y - 44, b, 4.6], [male ? 'xlrm' : 'xlrf', x, y]]);

  add('red1', PRE, 'Red 1 quad mic preamp', 2, (F) => {
    redFace(F, '1', ['Quad mic-pre'], [146, 72, 130, 141, 176, 188]);
    [204, 430, 654, 878, 1100].forEach((x) => groove(F, [[x, 6], [x, 215]]));
    [[90, 46], [114, 190], [1114, 46], [1090, 186]].forEach(([x, y]) => hexScrew(F, x, y));
    [0, 222, 442, 662].forEach((dx, i) => {
      vuRound(F, 286 + dx, 86, 44, [-30, -12, -20, -36][i]);
      redDisc(F, 382 + dx, 74, 30);
      redBtn(F, 270 + dx, 188, '#f2b818', 8.5); redBtn(F, 318 + dx, 188, '#c51f27', 8.5);
      txt(F, '\u00f8', 270 + dx, 168, 5.6, WHITE); txt(F, '+48', 318 + dx, 168, 5.2, WHITE);
      [['0', -34, 24], ['pad', -25, 34], ['6', -19, 29], ['12', -40, -6], ['24', -12, -34], ['36', 24, -34], ['48', 40, -6], ['60', 34, 24]].forEach(([t, ox, oy]) => txt(F, t, 386 + dx + ox, 153 + oy, 4, WHITE));
      redKnob(F, 386 + dx, 153, 24, [-18, 20, 42, 36][i]);
      F.line(376 + dx, 199, 398 + dx, 194, WHITE, 1.6); F.line(376 + dx, 199, 398 + dx, 200, WHITE, 1.6);
    });
    ears(F);
  }, {
    find: 'focusrite red 1 quad four channel microphone preamp mic pre rupert neve',
    rear: redRear([
      ...redMains(96, 'Red 1'),
      ...pairs([0, 1, 2, 3].flatMap((n) => { const x = 328 + n * 214; return [[x, 128, false, `Channel ${4 - n}`, 'Mic Input'], [x + 96, 128, true, `Channel ${4 - n}`, 'Line Output']]; })),
      wiring,
    ]),
  });

  add('red2', 'Equalisers', 'Red 2 dual equaliser', 2, (F) => {
    redFace(F, '2', ['Dual equaliser'], [148, 72, 112, 136, 150, 187]);
    [194, 261, 335, 464, 638, 815, 946, 1010].forEach((x) => groove(F, [[x, 6], [x, 215]]));
    groove(F, [[196, 111], [1102, 111]]);
    [[89, 40], [89, 184], [1113, 41], [1113, 184]].forEach(([x, y]) => hexScrew(F, x, y));
    const marks = (x, y, list, r) => list.forEach(([t, a]) => { const th = (a * PI) / 180; txt(F, t, x + Math.sin(th) * (r + 11), y - Math.cos(th) * (r + 9), 3.6, WHITE); });
    const freq = (x, y, list, a) => { marks(x, y, list.map((t, i) => [t, -135 + (270 * i) / (list.length - 1)]), 17); redKnob(F, x, y, 16.5, a); };
    const gain = (x, y, a) => { txt(F, '\u2212 \u2022 +', x, y - 31, 5, WHITE); redKnob(F, x, y, 22, a); };
    [0, 108].forEach((dy, ch) => {
      const s = ch ? -1 : 1;
      redBtn(F, 225, 76 + dy, '#d9252e', 8); txt(F, 'In', 225, 57 + dy, 4.8, WHITE);
      freq(298, 33 + dy, ['330', '185', '105', '60', '36', '0'], -32 * s); txt(F, '\u0393', 295, 89 + dy, 8, WHITE, serif);
      gain(375, 77 + dy, 6 * s); freq(426, 33 + dy, ['460', '270', '160', '95', '56', '33'], 38 * s); txt(F, '\u2283', 423, 89 + dy, 8, WHITE);
      [[500, 551, 603, ['40', '120', '400', '1k2']], [676, 727, 776, ['600', '1k8', '6k', '18k']]].forEach(([gx, fx, qx, list], i) => {
        gain(gx, 79 + dy, (i ? -8 : 4) * s);
        marks(fx, 40 + dy, [[list[0], -112], [list[1], -140], [list[2], 112], [list[3], 140]], 17);
        redKnob(F, fx, 40 + dy, 16.5, (i ? -20 : 24) * s);
        redBtn(F, qx, 34 + dy, '#f2b818', 8); txt(F, 'x3', qx + 20, 34 + dy, 3.8, WHITE);
        redKnob(F, qx, 79 + dy, 16.5, (i ? 52 : -48) * s); txt(F, 'Q', qx + 24, 70 + dy, 4, WHITE);
        F.rect((gx + qx) / 2 - 5, 86 + dy, 10, 8, null, { stroke: WHITE, sw: 1.3 }); rule(F, [[(gx + qx) / 2 - 14, 90 + dy], [(gx + qx) / 2 - 5, 90 + dy]], WHITE, 1.3); rule(F, [[(gx + qx) / 2 + 5, 90 + dy], [(gx + qx) / 2 + 14, 90 + dy]], WHITE, 1.3);
      });
      gain(849, 79 + dy, -5 * s); freq(907, 33 + dy, ['18', '15', '10', '6k8', '4k7', '3k'], -44 * s); txt(F, '\u2282', 901, 89 + dy, 8, WHITE);
      freq(977, 33 + dy, ['5k', '8k', '12', '16', '22', '\u221e'], 30 * s); txt(F, '\u2510', 975, 89 + dy, 8, WHITE, serif);
      gain(1051, 79 + dy, 3 * s); F.line(1036, 30 + dy, 1066, 24 + dy, WHITE, 1.8); F.line(1036, 30 + dy, 1066, 32 + dy, WHITE, 1.8);
    });
    ears(F);
  }, {
    find: 'focusrite red 2 dual equaliser equalizer eq stereo',
    rear: redRear([
      ...redMains(1000, 'Red 2'),
      ...pairs([[70, 101, false, 'Upper channel', 'Line Input'], [170, 140, false, 'Lower channel', 'Line Input'], [270, 101, true, 'Upper channel', 'Line Output'], [370, 140, true, 'Lower channel', 'Line Output']]),
      wiring,
    ]),
  });

  add('red3', 'Compressors & gates', 'Red 3 dual compressor / limiter', 2, (F) => {
    redFace(F, '3', ['Dual compressor', 'limiter'], [138, 66, 130, 126, 148, 188]);
    [193, 291, 490, 626, 932].forEach((x) => groove(F, [[x, 6], [x, 215]]));
    groove(F, [[195, 111], [626, 111]]); groove(F, [[934, 111], [1100, 111]]);
    groove(F, [[626, 111], [760, 111], [788, 104], [806, 80], [818, 64]]); groove(F, [[742, 172], [770, 164], [786, 138], [800, 122], [830, 111], [932, 111]]);
    [[78, 41], [80, 179], [1112, 33], [1109, 174]].forEach(([x, y]) => hexScrew(F, x, y));
    [0, 101].forEach((dy, ch) => {
      redBtn(F, 223, 76 + dy, '#f2b818'); redBtn(F, 260, 76 + dy, '#d9252e');
      txt(F, 'In', 223, 55 + dy, 5, WHITE); txt(F, '0\u2014', 260, 55 + dy, 5, WHITE);
      F.line(313, 52 + dy, 341, 45 + dy, WHITE, 1.6); F.line(313, 52 + dy, 341, 54 + dy, WHITE, 1.6);
      redKnob(F, 328, 80 + dy, 24, ch ? -122 : -128);
      txt(F, '10:1', 357, 33 + dy, 4.4, WHITE); redKnob(F, 389, 38 + dy, 18, ch ? -30 : -78); txt(F, '1.5:1', 423, 33 + dy, 4.4, WHITE);
      txt(F, 'Threshold', 455, 49 + dy, 4.6, WHITE); [['\u2212', 458, 59], ['12', 424, 68], ['24', 424, 98], ['+', 481, 80], ['12', 481, 98]].forEach(([t, x, y]) => txt(F, t, x, y + dy, 4, WHITE));
      redKnob(F, 454, 78 + dy, 19, ch ? -62 : -54);
      redKnob(F, 527, 40 + dy, 19, ch ? -40 : -58); txt(F, 'F', 503, 56 + dy, 4.4, WHITE); txt(F, 'S', 551, 56 + dy, 4.4, WHITE); txt(F, 'Attack', 529, 69 + dy, 4.6, WHITE);
      txt(F, 'Release', 558, 82 + dy, 4.6, WHITE); redKnob(F, 592, 78 + dy, 19, ch ? -64 : -72); txt(F, '0.1s', 564, 99 + dy, 4, WHITE); txt(F, '4s', 618, 99 + dy, 4, WHITE);
      redBtn(F, 592, 34 + dy, '#f2b818'); txt(F, 'Auto', 615, 20 + dy, 4.4, WHITE);
      redBtn(F, 1003, 40 + dy, '#d9252e'); txt(F, 'Limit', 977, 24 + dy, 4.6, WHITE);
      redBtn(F, 964, 72 + dy, '#f2b818'); txt(F, 'In', 964, 53 + dy, 4.8, WHITE);
      txt(F, 'Threshold', 1049, 46 + dy, 4.6, WHITE); redKnob(F, 1049, 76 + dy, 21, ch ? -36 : -30); txt(F, '0', 1023, 98 + dy, 4, WHITE); txt(F, '+18', 1079, 98 + dy, 4, WHITE);
    });
    redBtn(F, 662, 40, '#d9252e'); txt(F, 'Gain Change', 660, 17, 4.6, WHITE); txt(F, 'Meters', 706, 42, 4.6, WHITE); redBtn(F, 750, 40, '#f2b818'); txt(F, '+14dB', 750, 17, 4.6, WHITE);
    vuRound(F, 724, 129, 45, -30); vuRound(F, 839, 72, 45, -20);
    txt(F, 'Stereo', 852, 165, 4.6, WHITE); txt(F, 'lower controls only', 845, 178, 4, WHITE); redBtn(F, 902, 171, '#d9252e');
    ears(F);
  }, {
    find: 'focusrite red 3 dual compressor limiter stereo bus',
    rear: redRear([
      ...redMains(1000, 'Red 3'), ['text', 1127, 56, 'CE', 8],
      ...pairs([[70, 88, false, 'Upper channel', 'Line Input'], [166, 140, false, 'Lower channel', 'Line Input'], [266, 88, false, 'Upper channel', 'Key Input'], [364, 140, false, 'Lower channel', 'Key Input'], [464, 88, true, 'Upper channel', 'Line Output'], [564, 140, true, 'Lower channel', 'Line Output']]),
      ['text', 716, 112, 'Internal', 4.6], ['text', 716, 124, 'Operating', 4.6], ['text', 716, 136, 'Level', 4.6], ['plate', 690, 148, 52, 34, '#22040a'], ['plate', 700, 154, 18, 22, '#101012'], ['text', 668, 166, '0dB', 4.6], ['text', 766, 166, '\u22126dB', 4.6],
      wiring,
    ]),
  });

  add('red7', PRE, 'Red 7 mic pre and dynamics', 2, (F) => {
    redFace(F, '7', ['Mic-pre &', 'dynamics'], [146, 68, 112, 138, 158, 183]);
    [210, 405, 613, 700, 930, 1022].forEach((x) => groove(F, [[x, 6], [x, x === 613 || x === 700 ? 104 : 215]]));
    groove(F, [[212, 116], [560, 116], [590, 128], [600, 150], [600, 215]]); groove(F, [[684, 215], [684, 150], [694, 128], [724, 116], [1100, 116]]);
    [[85, 44], [94, 182], [1118, 44], [1110, 182]].forEach(([x, y]) => hexScrew(F, x, y));
    redDisc(F, 274, 62, 30); redDisc(F, 888, 64, 30);
    redBtn(F, 361, 81, '#c51f27'); txt(F, '+48', 361, 103, 4.8, WHITE);
    redBtn(F, 437, 81, '#f2b818'); txt(F, '24 ~ 60', 437, 103, 4.6, WHITE);
    [['\u22126', 456, 44], ['24', 456, 57], ['24', 520, 44], ['60', 520, 57]].forEach(([t, x, y]) => txt(F, t, x, y, 4.2, WHITE));
    redKnob(F, 487, 45, 22, -48); redBtn(F, 535, 81, '#c51f27');
    vuRound(F, 642, 87, 44, -28);
    redBtn(F, 749, 81, '#1d9a74'); txt(F, '\u2212', 749, 103, 6, WHITE);
    redKnob(F, 798, 47, 22, 8); F.line(784, 88, 814, 80, WHITE, 1.6); F.line(784, 88, 814, 89, WHITE, 1.6);
    redBtn(F, 988, 50, '#f2b818'); txt(F, '\u00f8', 988, 73, 5.6, WHITE);
    redKnob(F, 1051, 47, 26, -92); [['0', 1093, 32], ['+6', 1090, 62], ['\u221e', 1012, 62]].forEach(([t, x, y]) => txt(F, t, x, y, 4.2, WHITE)); F.line(1036, 96, 1066, 89, WHITE, 1.6); F.line(1036, 96, 1066, 98, WHITE, 1.6);
    F.line(238, 141, 268, 135, WHITE, 1.6); F.line(238, 141, 268, 143, WHITE, 1.6);
    redKnob(F, 252, 180, 25, -58);
    redKnob(F, 310, 150, 19, -36); txt(F, '1.5:1', 296, 172, 4, WHITE); txt(F, '10:1', 338, 172, 4, WHITE);
    txt(F, 'Threshold', 368, 149, 4.4, WHITE); redKnob(F, 365, 182, 19, -50); txt(F, '\u221224', 338, 201, 4, WHITE); txt(F, '+12', 393, 201, 4, WHITE);
    redKnob(F, 437, 149, 19, 34); txt(F, 'F', 418, 170, 4, WHITE); txt(F, 'S', 458, 170, 4, WHITE); txt(F, 'Attack', 437, 180, 4.4, WHITE);
    txt(F, 'Release', 488, 150, 4.4, WHITE); redKnob(F, 486, 182, 19, 30); txt(F, '0.1s', 462, 202, 4, WHITE); txt(F, '4s', 510, 202, 4, WHITE);
    redBtn(F, 535, 151, '#f2b818'); txt(F, 'Auto', 535, 171, 4.4, WHITE);
    redBtn(F, 575, 181, '#c51f27'); txt(F, 'In', 575, 204, 4.4, WHITE);
    redBtn(F, 642, 181, '#c51f27'); txt(F, 'Gain Change', 642, 204, 4.4, WHITE);
    redBtn(F, 708, 181, '#c51f27'); txt(F, 'In', 708, 204, 4.4, WHITE);
    redKnob(F, 757, 149, 19, -20); txt(F, '1k', 732, 164, 4.2, WHITE); txt(F, '10k', 785, 164, 4.2, WHITE); rule(F, [[742, 190], [750, 190], [755, 176], [759, 176], [764, 190], [772, 190]], WHITE, 1.4);
    redBtn(F, 808, 182, '#1d9a74'); txt(F, 'de-ess', 808, 204, 4.4, WHITE);
    redBtn(F, 847, 151, '#c51f27'); txt(F, 'excite', 847, 171, 4.4, WHITE);
    redKnob(F, 897, 186, 24, -54); txt(F, '\u2022', 866, 208, 6, WHITE); F.line(918, 206, 938, 201, WHITE, 1.4); F.line(918, 206, 938, 207, WHITE, 1.4);
    redBtn(F, 983, 182, '#c51f27'); txt(F, 'In', 983, 204, 4.4, WHITE);
    redKnob(F, 1051, 149, 22, -38); txt(F, '0', 1018, 168, 4.2, WHITE); txt(F, '330', 1084, 168, 4.2, WHITE); rule(F, [[1042, 198], [1048, 184], [1064, 184]], WHITE, 1.4);
    ears(F);
  }, {
    find: 'focusrite red 7 mic pre preamp and dynamics compressor de-esser channel strip',
    rear: redRear([
      ...redMains(1000, 'Red 7'),
      ...pairs([[96, 128, false, 'Mic', 'Input'], [216, 128, false, 'Line', 'Input'], [336, 128, false, 'Key', 'Input'], [456, 128, true, 'Line', 'Output']]),
      wiring,
    ]),
  });

  add('red8', PRE, 'Red 8 dual mic preamp', 2, (F) => {
    redFace(F, '8', ['Dual mic-pre'], [150, 70, 130, 138, 170, 184]);
    [210, 1008].forEach((x) => groove(F, [[x, 6], [x, 215]]));
    [[88, 45], [106, 184], [1112, 45], [1092, 184]].forEach(([x, y]) => hexScrew(F, x, y));
    [[297, 74, 384, 162, 525, 476, 523, -24], [905, 74, 812, 166, 692, 690, 737, -34]].forEach(([dx, dy, kx, ky, vx, bx, bx2, a]) => {
      F.circle(dx, dy + 8, 48, null, { stroke: 'rgba(36,0,4,0.5)', sw: 2.4 });
      redDisc(F, dx, dy, 30);
      [-9, 0, 9].forEach((o) => F.circle(dx + o, dy + 40, 2, '#ff6a50'));
      [['0', -36, 24], ['12', -42, -6], ['24', -14, -36], ['36', 26, -36], ['48', 42, -6], ['60', 36, 24]].forEach(([t, ox, oy]) => txt(F, t, kx + ox, ky + oy, 4, WHITE));
      redKnob(F, kx, ky, 25, kx < 600 ? -26 : 40);
      vuRound(F, vx, 94, 44, a);
      [-9, 0, 9].forEach((o) => F.circle(vx + o, 148, 2, '#ff6a50'));
      redBtn(F, bx, 188, '#f2b818', 8.5); redBtn(F, bx2, 188, '#c51f27', 8.5);
      txt(F, '\u00f8', bx, 168, 5.6, WHITE); txt(F, '+48', bx2, 168, 5.2, WHITE);
    });
    ears(F);
  }, {
    find: 'focusrite red 8 dual two channel microphone preamp mic pre',
    rear: redRear([
      ...redMains(1000, 'Red 8'),
      ...pairs([[190, 128, false, 'Channel 2', 'Mic Input'], [296, 128, true, 'Channel 2', 'Line Output'], [576, 128, false, 'Channel 1', 'Mic Input'], [682, 128, true, 'Channel 1', 'Line Output']]),
      wiring,
    ]),
  });

  /* -------------------------------------------------- MADI/Dante boxes */

  const TEAL = '#4fd1b0';
  // a smooth line through the given points, in photo pixels
  const swoosh = (F, pts, col = TEAL, lw = 2) => {
    const c = F.p.c, k = F.k, at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    c.strokeStyle = col; c.lineWidth = lw * k; c.beginPath(); c.moveTo(pts[0][0] * k, pts[0][1] * k);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      c.bezierCurveTo((p1[0] + (p2[0] - p0[0]) / 6) * k, (p1[1] + (p2[1] - p0[1]) / 6) * k, (p2[0] - (p3[0] - p1[0]) / 6) * k, (p2[1] - (p3[1] - p1[1]) / 6) * k, p2[0] * k, p2[1] * k);
    }
    c.stroke();
  };
  const darkFace = (F) => {
    F.panel('#212328', { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(255,255,255,0.07)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.35)']]);
  };
  const g = '#9cf23c';

  // 32 channels of conversion: four banks of lamps, a status block, two handles
  const andiamo = (dante) => (F) => {
    darkFace(F);
    [67, 1130].forEach((x) => { F.rect(x - 22, 11, 44, 90, '#0f1012', { r: 9 }); F.handle(x, 17, 95, { w: 20, col: 'black' }); });
    left(F, 'ANDIAMO', 104, 15, 6.6, WHITE); left(F, '|  ANALOG AUDIO CONVERTER', 154, 15, 4.8);
    const hot = [[6, 7], [2, 3], [1, 2, 3, 4, 5], [1, 6, 7]];
    [112, 323, 534, 745].forEach((x0, n) => {
      const x1 = x0 + 7 * 24.9, mid = (x0 + x1) / 2, from = n * 8 + 1;
      [[30.5, 'INPUT', 34], [61, 'OUTPUT', 64.5]].forEach(([y, t, tick]) => {
        txt(F, `${t} ${from} - ${from + 7}`, mid, y, 4.4, WHITE);
        rule(F, [[x0 - 7, tick], [x0 - 7, y], [mid - 32, y]]); rule(F, [[mid + 32, y], [x1 + 7, y], [x1 + 7, tick]]);
      });
      for (let i = 0; i < 8; i++) {
        const x = x0 + i * 24.9, on = hot[n].includes(i);
        lamp(F, x, 41, on, '#ff4a2a', 3.4);
        lamp(F, x, 52.5, (i + n) % 5 !== 3, g, 3.4);
        lamp(F, x, 72, true, g, 3.4);
        txt(F, String(from + i), x, 83, 3.8, WHITE);
      }
      if (n < 3) [[41, 'OVR'], [52.5, 'SIG'], [72, 'SIG']].forEach(([y, t]) => txt(F, t, x1 + 16, y, 3.4, WHITE));
    });
    swoosh(F, [[92, 97], [284, 86], [597, 90], [806, 103], [1100, 92]], TEAL, 1.8);
    [['SELECT', 37], ['SET', 74]].forEach(([t, y]) => { F.circle(958, y, 10, '#0c0d0f', { stroke: '#4a4d54', sw: 1.4 }); raise(F, 958, y, 8, '#18191c'); txt(F, t, 958, y + 14.5, 3.8, WHITE); });
    [1033, 1071].forEach((x, i) => { lamp(F, x, 17, true, g, 3); left(F, `PSU ${i + 1}`, x + 6, 17, 3.4, WHITE); });
    [[995, 'SYNC', 29], [1040, 'FACTOR', 29], [1077, 'SOURCE', 29], [1040, 'RATE', 64], [1077, 'BANK', 64]].forEach(([x, t, y]) => { txt(F, t, x + 4, y, 3.6, WHITE); F.line(x - 8, y + 4.5, x + 24, y + 4.5, FAINT, 0.8); });
    ['WCK', 'NET', 'MADI 1', 'MADI 2', 'INT'].forEach((t, i) => { const y = 40 + i * 11.8; lamp(F, 993, y, i < 2, g, 2.8); left(F, t, 998.5, y, 3.3, WHITE); });
    [[1033, 40, '2 FS', true, '#ffd23a'], [1033, 52, '4 FS', false, '#eef0f2'], [1033, 75, '44.1k', false, g], [1033, 87, '48k', true, g], [1071, 40, 'NET', true, g], [1071, 52, 'MADI', false, g], [1071, 75, '01..32', true, g], [1071, 87, '33..64', false, g]]
      .forEach(([x, y, t, on, col]) => { lamp(F, x, y, on, col, 2.8); left(F, t, x + 5.5, y, 3.3, WHITE); });
    if (dante) { F.rect(1156, 48, 32, 17, '#101114', { r: 3, stroke: '#50535a', sw: 1 }); txt(F, 'Dante', 1172, 57, 5.4, '#ffffff', { max: 28 }); }
    ears(F);
  };
  const andiamoBack = {
    kind: 'layout', src: 127,
    parts: [
      ['text', 82, 17, 'CE', 7], ['inlet', 86, 44], ['plate', 56, 73, 60, 30, '#141518'], ['text', 86, 112, 'T1 AH 250V', 3.6],
      ['text', 140, 36, '1', 6], ['rocker', 172, 36], ['text', 172, 62, 'PSU', 5], ['rocker', 172, 88], ['text', 140, 88, '2', 6],
      ['inlet', 262, 44], ['plate', 232, 73, 60, 30, '#141518'],
      ['text', 378, 13, 'WCK', 5], ['bnc', 355, 38], ['bnc', 401, 38], ['text', 355, 61, 'OUT', 4], ['text', 401, 61, 'IN', 4],
      ['sfp', 452, 36], ['sfp', 504, 36], ['text', 478, 13, 'MADI', 5],
      ['rj45', 379, 90], ['text', 379, 115, 'MGMT', 4], ['text', 476, 63, 'AUDIO NETWORK', 4.2], ['rj45', 451, 90], ['rj45', 501, 90], ['text', 451, 115, 'PORT 2', 4], ['text', 501, 115, 'PORT 1', 4],
      ['text', 862, 13, 'ANALOG OUTPUT', 5], ['text', 862, 66, 'ANALOG INPUT', 5],
      ...[615, 779, 946, 1112].flatMap((x, i) => [['db25', x, 36], ['text', x, 57, ['25..32', '17..24', '9..16', '1..8'][i], 4.2], ['db25', x, 88]]),
      ['text', 611, 110, 'I/O LEVEL   +15   +18   +24 dBu', 4], ['text', 1068, 110, 'MADE IN GERMANY', 4.2],
    ],
  };
  add('andiamo', IO, 'ANDIAMO 32-channel MADI converter', 1, andiamo(false), { find: 'directout direct out andiamo madi converter ad da 32', rear: andiamoBack });
  add('andiamo-dante', IO, 'ANDIAMO Dante converter', 1, andiamo(true), { find: 'directout direct out andiamo dante madi converter ad da 32', rear: andiamoBack });

  // a 31cm box on a rack kit: a plain plate each side of it
  add('ace', IO, 'ACE headphone and monitor interface', 1, (F) => {
    F.panel('#141518', { finish: 'matte' });
    F.rect(215, 1, 770, F.H - 2, F.p.grad(0, 0, 0, F.H * F.k, [[0, '#2a2c31'], [0.5, '#202226'], [1, '#17181b']]), { r: 4, stroke: '#43464e', sw: 1.2 });
    swoosh(F, [[216, 53], [300, 48], [388, 45.5], [486, 46], [592, 51]]);
    swoosh(F, [[854, 59], [920, 56], [983, 51]]);
    left(F, 'ACE', 246, 12.5, 6, WHITE); left(F, '|  MY SMART PLATFORM', 268, 12.5, 4.8);
    txt(F, '1 (alt.)', 268, 56, 3.6, WHITE);
    F.circle(267, 75, 8, '#c9ccd0'); F.circle(267, 75, 4.5, '#050506');
    [306, 356, 405.5, 455].forEach((x, i) => { txt(F, String(i + 1), x, 56, 3.8, WHITE); nut(F, x, 75, 12); });
    rule(F, [[250, 93], [250, 98], [346, 98]]); rule(F, [[384, 98], [480, 98], [480, 93]]); txt(F, 'PHONES', 365, 98, 4, WHITE);
    [['MENU', 38, 55], ['BACK', 80, 98]].forEach(([t, y, ly]) => { F.rect(522, y - 8, 30, 16, '#0d0e10', { r: 8, stroke: '#4a4d54', sw: 1.4 }); raise(F, 537, y, 8, '#1a1b1e'); txt(F, t, 537, ly, 3.8, WHITE); });
    F.rect(593, 9, 260, 95, '#090a0c', { r: 4, stroke: '#2b2e34', sw: 1.4 });
    txt(F, 'ACE', 723, 40, 26, '#f4f6f8', { spacing: 4 });
    F.rect(642, 63, 163, 20, null, { r: 3, stroke: '#cfd3da', sw: 1 }); txt(F, 'PRODIGY', 723.5, 73.5, 8, '#eef0f2');
    [0, 1, 2, 3, 4].forEach((i) => F.circle(711 + i * 6.2, 91, 1.8, i ? '#565a62' : '#ffffff'));
    txt(F, 'POWER', 919, 13, 3.8, WHITE); rule(F, [[866, 17], [866, 13], [898, 13]]); rule(F, [[940, 13], [970, 13], [970, 17]]);
    lamp(F, 879, 23, true, '#4aff8a', 3.6); txt(F, '1', 879, 34, 3.4, WHITE); lamp(F, 958, 23, false, '#ffffff', 3.6); txt(F, '2', 958, 34, 3.4, WHITE);
    cap(F, 920, 58, 31, '#1b1c20', '#0b0c0e', 2);
    txt(F, 'CONTROL', 920, 99, 3.8, WHITE);
    arc(F, 958, 84, 5.6, 40, 320, WHITE, 1.6); F.line(958, 76.5, 958, 83, WHITE, 1.6); txt(F, 'PRESS 3s', 958, 99, 3.6, WHITE);
    ears(F);
  }, {
    find: 'directout direct out ace my smart platform headphone monitor interface dante madi aes',
    rear: {
      kind: 'layout', src: 172, body: [176, 848],
      parts: [
        ['text', 208, 24, '20 V DC', 4.2], ['text', 208, 36, 'MAX. 60 W', 4.2], ['text', 267, 14, 'POWER', 4.6],
        ['usbc', 247, 56], ['usbc', 288, 56], ['text', 247, 76, '2', 4.2], ['text', 288, 76, '1', 4.2],
        ['usbc', 247, 134], ['usba', 288, 110, true], ['text', 268, 156, 'USB', 4.6],
        ['rj45', 334, 113], ['text', 334, 152, 'MGMT', 4.4],
        ['plate', 394, 28, 54, 32, '#202227'], ['text', 421, 44, 'Dante', 6],
        ['text', 421, 75, 'AUDIO NETWORK', 4.2], ['rj45', 395, 113], ['rj45', 447, 113], ['text', 395, 152, 'PORT 2', 4.2], ['text', 447, 152, 'PORT 1', 4.2],
        ['sfp', 510, 44], ['sfp', 564, 44], ['text', 510, 78, 'MADI 2', 4.2], ['text', 564, 78, 'MADI 1', 4.2],
        ['sfp', 510, 118], ['sfp', 564, 118], ['text', 510, 152, 'MADI 4', 4.2], ['text', 564, 152, 'MADI 3', 4.2],
        ['text', 640, 76, 'WCK', 4.6], ['bnc', 618, 116], ['bnc', 663, 116], ['text', 618, 152, 'OUT', 4.2], ['text', 663, 152, 'IN', 4.2],
        ['db9', 747, 119], ['text', 747, 152, 'GPIO', 4.4],
        ['db25', 884, 46], ['text', 884, 78, 'MIC/LINE IN / LINE OUT', 4.2], ['db25', 884, 119], ['text', 884, 152, 'AES3 IN / OUT', 4.2],
        ['text', 989, 30, 'MADE IN', 4], ['text', 989, 40, 'GERMANY', 4], ['sticker', 984, 82, 22, 70],
      ],
    },
  });

  // sixteen XLR inputs on a panel, joined to two D25s at the back
  const xlrIn = (F, x, y, r) => {
    F.circle(x + 1, y + 2, r + 3, 'rgba(0,0,0,0.4)');
    F.circle(x, y, r + 3, F.p.radial(x * F.k, y * F.k, (r + 3) * F.k, [[0, '#f0f2f4'], [0.75, '#b5b9be'], [1, '#6f747a']]));
    F.circle(x, y, r - 1.5, '#15161a');
    [[-0.4, -0.16], [0.4, -0.16], [0, 0.44]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.13, '#000000', { stroke: '#5c6068', sw: 1 }));
    F.rect(x - 8, y - r - 8, 16, 13, '#80848b', { r: 5 });
    [[-1, 1], [1, -1]].forEach(([sx, sy]) => { F.circle(x + sx * (r + 2), y + sy * (r - 3), 3.6, '#0e0f11', { stroke: '#54575e', sw: 0.8 }); });
  };
  add('brk-an16i', 'XLR splits & multipin', 'BREAKOUT.AN16i 16-input XLR panel', 1, (F) => {
    F.panel('#2a2c2f', { finish: 'satin' });
    swoosh(F, [[46, 55], [300, 49], [600, 48], [900, 50], [1154, 46]], TEAL, 1.6);
    for (let i = 0; i < 16; i++) { const x = 105 + i * 66; xlrIn(F, x, 55, 24); txt(F, String(i + 1).padStart(2, '0'), x, 95, 4.4, WHITE); }
    right(F, 'BREAKOUT.AN16i', 1150, 12, 4.6, WHITE);
    ears(F);
  }, {
    find: 'directout direct out breakout an16i xlr sub-d db25 panel madi andiamo',
    faceIO: true,
    rear: {
      kind: 'layout', src: 110,
      parts: [
        ['db25', 330, 66, 1], ['db25', 870, 66, 1], ['text', 330, 40, 'ANALOG IN 09..16', 5], ['text', 870, 40, 'ANALOG IN 01..08', 5],
        ['line', 420, 18, 780, 18], ['line', 420, 27, 780, 27], ['text', 600, 66, 'AN16i', 8], ['text', 600, 92, 'PINOUT AES59 COMPLIANT', 4.2],
        ['text', 86, 96, 'BREAKOUT', 8], ['text', 1128, 96, 'MADE IN GERMANY', 4.2], ['box', 1102, 12, 62, 24],
      ],
    },
  });

  // PRODIGY: modular 2U converters with a touch screen and two grips each side
  const prodigyFace = (kind) => (F) => {
    const mp = kind === 'mp', mx = kind === 'mx';
    F.panel('#3b3e43', { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(255,255,255,0.11)'], [0.35, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.34)']]);
    // the corner plates round the rack screws
    [[1, 1], [1199, 1], [1, F.H - 1], [1199, F.H - 1]].forEach(([x, y]) => { const sx = x < 600 ? 1 : -1, sy = y < 100 ? 1 : -1; rule(F, [[x + 44 * sx, y], [x + 44 * sx, y + 23 * sy], [x + 34 * sx, y + 33 * sy], [x, y + 33 * sy]], 'rgba(0,0,0,0.6)', 1.6); });
    swoosh(F, [[92, 93], [195, 87], [356, 85], [516, 89], [598, 92]], TEAL, 1.8);
    swoosh(F, mx ? [[914, 118], [1000, 114], [1060, 108], [1104, 103]] : [[935, 102], [1043, 99], [1110, 94]], TEAL, 1.8);
    [74, mx ? 1121 : 1131].forEach((x) => [[7, 104], [116, 213]].forEach(([y0, y1]) => { F.rect(x - 19, y0, 38, y1 - y0, '#131416', { r: 9 }); F.handle(x, y0 + 5, y1 - 5, { w: 24, col: 'black' }); }));
    left(F, mx ? 'PRODIGY.MX' : mp ? 'PRODIGY.MP' : 'PRODIGY.MC', 106, 16, 7.4, '#ffffff', { max: 80 });
    left(F, `|  ${mx ? 'MULTIFORMAT AUDIO MATRIX' : mp ? 'MULTIFUNCTION AUDIO PROCESSOR' : 'MODULAR AUDIO CONVERTER'}`, 178, 16, 6, WHITE, { max: 170 });
    F.circle(181.5, 109, 9, '#c9ccd0'); F.circle(181.5, 109, 5, '#050506'); txt(F, 'PHONES 2', 181.5, 126, 4.4, WHITE);
    nut(F, 181.5, 154, 14); txt(F, 'PHONES 1', 181.5, 175, 4.4, WHITE);
    if (mp) { F.rect(227, 130, 19, 33, '#c9ccd1', { r: 2 }); F.rect(231, 134, 11, 25, '#111214'); F.rect(233, 136, 4, 21, '#2f62c0'); txt(F, 'USB', 236.5, 175, 4.4, WHITE); }
    const bracket = (x0, x1, y, t) => { const m = (x0 + x1) / 2, h = t.length * 1.9 + 5; rule(F, [[x0, y + 5], [x0, y], [m - h, y]], FAINT, 0.9); rule(F, [[m + h, y], [x1, y], [x1, y + 5]], FAINT, 0.9); txt(F, t, m, y, 4.2, WHITE); };
    const row = (list, y, ly) => list.forEach(([x, t]) => { lamp(F, x, y, true, g, 4.6); t.split('\n').forEach((part, i) => txt(F, part, x, ly + i * 8, 4.4, WHITE, { max: 29 })); });
    if (mx) {
      bracket(265, 326, 103, 'POWER');
      bracket(354, 442, 103, 'SYNC');
      row([[280, 'PSU 1'], [310, 'PSU 2'], [338, 'MGMT'], [368, 'MADI 1'], [398, 'MADI 2'], [427, 'WCK\nVIDEO']], 115, 126);
      bracket(265, 442, 152, 'SYNC / STATUS');
      row([1, 2, 3, 4, 5, 6].map((n) => [[280, 310, 338, 368, 398, 427][n - 1], `NET ${n}`]), 163, 175);
    } else {
      bracket(mp ? 265 : 295, mp ? 326 : 356, 103, 'POWER');
      row(mp ? [[280, 'PSU 1'], [310, 'PSU 2']] : [[310, 'PSU 1'], [340, 'PSU 2']], 115, 126);
      bracket(385, mp ? 474 : 443, 103, 'NETWORK');
      row(mp ? [[399, 'MGMT'], [429, 'AUDIO 1'], [459, 'AUDIO 2']] : [[399, 'MGMT'], [429, 'AUDIO']], 115, 126);
      bracket(mp ? 265 : 295, mp ? 474 : 443, 152, 'SYNC');
      row(mp ? [[280, 'MADI 1'], [310, 'MADI 2'], [340, 'WCK 1'], [369, 'WCK 2\nVIDEO'], [399, 'NET 1'], [429, 'NET 2'], [459, 'AES']]
        : [[310, 'MADI 1'], [340, 'MADI 2'], [369, 'WCK'], [399, 'NET'], [429, 'AES']], 163, 175);
    }
    [['HOME', 110, 126], ['BACK', 159, 175]].forEach(([t, y, ly]) => {
      F.circle(536, y + 3, 9, 'rgba(0,0,0,0.45)');
      F.rect(520, y - 8.5, 32, 17, F.p.grad(520 * F.k, (y - 8) * F.k, 552 * F.k, (y + 8) * F.k, [[0, '#f1f2f4'], [0.45, '#9a9ea5'], [1, '#3e4046']]), { r: 8.5, stroke: '#141518', sw: 1 });
      raise(F, 536, y, 7.5, '#8a8e95');
      txt(F, t, 536, ly, 4.4, WHITE);
    });
    // the touch screen
    F.rect(mx ? 596 : 598, 12, mx ? 318 : 337, 194, '#030304', { r: 9, stroke: '#1d1e22', sw: 1.6 });
    F.rect(mx ? 623 : 626, 34, mx ? 264 : 272, 150, F.p.grad(0, 34 * F.k, 0, 184 * F.k, [[0, '#2f3136'], [1, '#222327']]));
    [50, 55, 60].forEach((y) => F.rect(645, y - 1.4, 12, 2.8, '#ffffff', { r: 1 }));
    arc(F, 669, 56, 6, -90, 90, '#ffffff', 2.2); F.rect(662, 55, 3.4, 7, '#ffffff', { r: 1 }); F.rect(672.6, 55, 3.4, 7, '#ffffff', { r: 1 });
    [11, 13, 7, 9].forEach((h, i) => F.rect(679 + i * 4.4, 62 - h, 2.4, h, '#3fd12f'));
    [[705, 49.5, 'Device', mx ? 'PRODIGY.MX' : mp ? 'PRODIGY.MP' : 'PRODIGY.MC'], [705, 60, 'Clock Master', mx ? 'INT' : mp ? 'NET 2' : 'NET 1'], [768, 49.5, 'Mgmt IP', '192.168.1.10'], [768, 60, 'Sample Rate', '48 kHz'], [829, 49.5, 'Temperature', '44 °C'], [829, 60, 'LTC', '00:15:22:04']]
      .forEach(([x, y, k, v]) => { const w = k.length * 1.9 + 2; left(F, `${k}:`, x, y, 3.1, '#9da1a8', { max: w }); left(F, v, x + w + 2, y, 3.1, '#ffffff', { max: 34 }); });
    const cols = [669.5, 730.5, 791.5, 852.5];
    const group = (x, base, name, seed) => {
      for (let i = 0; i < 8; i++) {
        const h = 3 + ((seed * 7 + i * 5 + i * i * 3) % 11), bx = x - 23 + i * 6.3;
        F.rect(bx, base - 17, 2.6, 17, '#3f4249');
        F.rect(bx, base - h - 2, 2.6, h + 2, '#3fd12f');
        if (h > 9) F.rect(bx, base - h - 2, 2.6, 3, '#e6e23a');
      }
      txt(F, name, x, base + 5, 3, '#f2f3f4', { max: 50 });
    };
    if (mx) {
      [['Sync', '#3fd12f', '48 kHz', 'RAVENNA', 'SLOT 1 - RAV.IO'], ['Lock, SRC active', '#f2d32c', '192 kHz', 'Dante', 'SLOT 2 - DANTE.IO'], ['Sync, Master', '#3d9be9', '48 kHz', 'Milan', 'SLOT 3 - MILAN.IO'], ['No signal, Master', '#ff3b30', '48 kHz', 'MADI', 'MADI 1 - SC'],
        ['Sync', '#3fd12f', '96 kHz', 'MADI', 'SLOT 4 - MADI2.SRC.IO'], ['Lock, SRC active', '#f2d32c', '192 kHz', 'MADI', 'SLOT 5 - MADI4.SRC.IO'], ['No signal', '#8b8f96', '0 kHz', 'SoundGrid', 'SLOT 6 - SG.SRC.IO'], ['Lock, SRC active', '#f2d32c', '44.1 kHz', 'MADI', 'MADI 2 - BNC']]
        .forEach(([sync, col, rate, name, slot], i) => {
          const x = 641 + (i % 4) * 61.2, y = i < 4 ? 68 : 124;
          F.rect(x, y, 56, 44, '#2a2b2f', { stroke: '#d5d7da', sw: 0.9 });
          F.circle(x + 5, y + 6.5, 2.3, col);
          left(F, sync, x + 9, y + 6.5, 3, '#ffffff', { max: 45 });
          left(F, `Sample Rate: ${rate}`, x + 3, y + 14, 2.7, '#a6aab1', { max: 51 });
          left(F, name, x + 3, y + 34, 6.4, '#ffffff', { max: 50 });
          txt(F, slot, x + 28, y + 49, 2.9, '#f2f3f4', { max: 58 });
        });
    } else if (mp) {
      const names = [['IN 1: MIC8.HD (1-8)', 'IN 2: AN8.IO (9-16)', 'IN 3: AES4.IO (17-24)', 'IN 4: AES4.IO (25-32)'], ['OUT 1: MIC8.HD (1-8)', 'OUT 2: AN8.IO (9-16)', 'OUT 3: AES4.IO (17-24)', 'OUT 4: AES4.IO (25-32)']];
      names.forEach((n, r) => n.forEach((t, i) => group(cols[i], 84 + r * 31, t, r * 4 + i + 2)));
      [['MUTE ALL', 644, 130], ['MUTE SLOTS', 705, 130], ['MUTE NET 1', 766, 130], ['MUTE NET 2', 827, 130], ['MUTE MADI 1', 705, 156], ['MUTE MADI 2', 766, 156], ['MUTE DSP', 827, 156]]
        .forEach(([t, x, y], i) => { F.rect(x, y, 51, 16, null, { r: 2, stroke: i ? '#d5d7da' : '#ff3b30', sw: 1.6 }); txt(F, t, x + 25.5, y + 8.5, 3.6, '#ffffff', { max: 46 }); });
    } else {
      const names = ['IN 1: MIC8.HD (1-8)', 'IN 2: MIC8.HD (9-16)', 'IN 3: MIC8.IO (17-24)', 'IN 4: MIC8.IO (25-32)', 'IN 5: AN8.IO (33-40)', 'IN 6: AN8.IO (41-48)', 'IN 7: AES4.IO (49-56)', 'IN 8: AES4.SRC (57-64)',
        'OUT 1: MIC8.HD (1-8)', 'OUT 2: MIC8.HD (9-16)', 'OUT 3: MIC8.IO (17-24)', 'OUT 4: MIC8.IO (25-32)', 'OUT 5: AN8.IO (33-40)', 'OUT 6: AN8.IO (41-48)', 'OUT 7: AES4.IO (49-56)', 'OUT 8: AES4.SRC (57-64)'];
      names.forEach((t, i) => group(cols[i % 4], [83, 110, 140, 167.5][Math.floor(i / 4)], t, i + 1));
    }
    F.rect(626, 34, 110, 150, F.p.grad(626 * F.k, 34 * F.k, 736 * F.k, 120 * F.k, [[0, 'rgba(255,255,255,0.06)'], [1, 'rgba(255,255,255,0)']]));
    // the control knob
    const kx = mx ? 995 : 1009;
    F.circle(kx + 3, 117, 40, 'rgba(0,0,0,0.45)');
    F.circle(kx, 111, 38, F.p.grad((kx - 34) * F.k, 77 * F.k, (kx + 34) * F.k, 145 * F.k, [[0, '#e9ebee'], [0.45, '#73767d'], [1, '#2c2e33']]), { stroke: '#101114', sw: 1.2 });
    F.circle(kx, 111, 30, F.p.radial(kx * F.k, 111 * F.k, 30 * F.k, [[0, '#a7abb2'], [1, '#4a4d54']]));
    raise(F, kx, 111, 34, '#6b6e75');
    txt(F, 'CONTROL', kx, 175, 4.4, WHITE);
    ears(F);
  };
  // the back: two supplies on the left, then the option slots
  const prodigyPower = [
    ...[0, 1].flatMap((n) => { const y = n * 130; return [['plate', 8, 16 + y, 137, 84, '#121316'], ['inlet', 49, 54 + y], ['plate', 66, 30 + y, 28, 52, '#26272b'], ['rocker', 119, 57 + y], ['vtext', 153, 58 + y, `PSU ${n + 1}`, 4.6]]; }),
    ['text', 66, 112, '85-264 V ~ AC  47-63 Hz', 4], ['text', 66, 123, 'MAX. 0.4-0.2 A  FUSE T4A 250V', 3.8], ['text', 66, 134, 'MADE IN GERMANY', 3.8], ['gnd', 129, 118],
  ];
  const prodigyMadi = [
    ['plate', 156, 141, 106, 92, '#2c2e33'], ['text', 185, 148, 'OUT', 4], ['text', 209, 148, 'MADI 2', 4], ['text', 235, 148, 'IN', 4], ['screw', 188, 164], ['screw', 232, 164], ['bnc', 185, 202], ['bnc', 235, 202],
    ['plate', 265, 141, 110, 92, '#2c2e33'], ['text', 291, 148, 'OUT', 4], ['text', 319, 148, 'MADI 1', 4], ['text', 348, 148, 'IN', 4], ['screw', 291, 164], ['screw', 348, 164], ['plate', 284, 188, 70, 30, '#0b0b0d'], ['hole', 303, 203], ['hole', 335, 203],
  ];
  const prodigySide = [['text', 1143, 30, 'SERIAL NO.', 3.6], ['box', 1121, 10, 44, 14], ['text', 1152, 58, 'USB', 4], ['usba', 1152, 82, true], ['text', 1152, 115, 'GPIO', 4], ['db9v', 1152, 181]];
  const card = (x, y, name, pair) => [
    ['plate', x, y, 180, 108, '#2e3035'], ['text', x + 91, y + 8, name, 4.4],
    ['screw', x + 4, y + 36], ['screw', x + 4, y + 76],
    ...(pair ? [['db25', x + 91, y + 28, 0.86], ['text', x + 91, y + 48, 'LINE OUTPUT', 3.8], ['db25', x + 91, y + 76, 0.86], ['text', x + 91, y + 96, 'MIC / LINE INPUT', 3.8]]
      : [['db25', x + 91, y + 76, 0.86], ['text', x + 91, y + 96, 'AES3 INPUT / OUTPUT', 3.8]]),
  ];
  const prodigyMcBack = {
    kind: 'layout', src: 240,
    parts: [
      ...prodigyPower,
      ['plate', 156, 12, 219, 70, '#2c2e33'], ['text', 209, 17, 'NETWORK', 3.6], ['sfp', 209, 50], ['rj45', 265, 48], ['rj45', 319, 48], ['text', 265, 19, 'RAV.IO', 4], ['text', 319, 19, 'SRC', 4],
      ['screw', 170, 34], ['screw', 362, 34], ['text', 209, 74, 'PORT 3', 3.8], ['text', 265, 74, 'PORT 2', 3.8], ['text', 319, 74, 'PORT 1', 3.8],
      ['text', 214, 90, 'MGMT', 4], ['rj45', 214, 116], ['text', 319, 90, 'WCK', 4], ['text', 295, 90, 'OUT', 4], ['text', 343, 90, 'IN', 4], ['bnc', 295, 116], ['bnc', 343, 116],
      ...prodigyMadi,
      ...card(388, 12, 'MIC8.HD.IO', true), ...card(570, 12, 'MIC8.HD.IO', true), ...card(751, 12, 'AES4.SRC.IO', false), ...card(932, 12, 'AES4.IO', false),
      ...card(388, 124, 'MIC8.LINE.IO', true), ...card(570, 124, 'MIC8.LINE.IO', true), ...card(751, 124, 'AN8.IO', true), ...card(932, 124, 'AN8.IO', true),
      ['vtext', 1120, 66, 'SLOT 1..4', 4], ['vtext', 1120, 178, 'SLOT 5..8', 4],
      ...prodigySide,
    ],
  };
  const prodigyMpBack = {
    kind: 'layout', src: 240,
    parts: [
      ...prodigyPower,
      ['text', 268, 14, 'MANAGEMENT', 4.2], ['sfp', 209, 50], ['rj45', 265, 48], ['rj45', 319, 48], ['text', 209, 74, 'PORT 3', 3.8], ['text', 265, 74, 'PORT 2', 3.8], ['text', 319, 74, 'PORT 1', 3.8], ['screw', 170, 58], ['screw', 359, 58],
      ['text', 453, 14, 'MIDI', 4.2], ['text', 420, 26, 'OUT', 3.8], ['text', 487, 26, 'IN', 3.8], ['din', 420, 54], ['din', 487, 54],
      ['text', 181, 106, 'SERIAL NO.', 3.6], ['box', 156, 112, 52, 16], ['text', 243, 112, 'MADE IN', 3.6], ['text', 243, 122, 'GERMANY', 3.6], ['text', 292, 118, 'CE', 6],
      ...prodigyMadi,
      ['text', 420, 130, 'WCK 2 / VIDEO', 3.6], ['text', 488, 130, 'WCK 1', 3.6], ['bnc', 421, 152], ['bnc', 488, 152], ['bnc', 421, 202], ['bnc', 488, 202], ['text', 397, 177, 'IN', 3.6], ['text', 397, 202, 'OUT', 3.6], ['text', 421, 222, 'WCK 2', 3.6], ['text', 488, 222, 'WCK 1', 3.6],
      ['text', 633, 16, 'AUDIO NETWORK 1', 4.2], ['plate', 525, 48, 218, 76, '#2c2e33'], ['sfp', 576, 93], ['rj45', 633, 88], ['rj45', 688, 88], ['text', 633, 58, 'RAV.IO', 4], ['text', 688, 58, 'SRC', 4], ['text', 576, 115, 'PORT 3', 3.6], ['text', 633, 115, 'PORT 2', 3.6], ['text', 688, 115, 'PORT 1', 3.6], ['screw', 540, 78], ['screw', 728, 78],
      ['text', 633, 130, 'AUDIO NETWORK 2', 4.2], ['plate', 525, 160, 218, 76, '#2c2e33'], ['text', 576, 178, 'Dante', 5], ['text', 633, 170, 'DANTE.IO', 4], ['text', 688, 170, 'SRC', 4], ['sfp', 576, 204], ['rj45', 633, 200], ['rj45', 688, 200], ['text', 576, 227, 'PRI / SEC (3)', 3.4], ['text', 633, 227, 'SEC (2)', 3.6], ['text', 688, 227, 'PRI (1)', 3.6], ['screw', 540, 192], ['screw', 728, 192],
      ...card(751, 12, 'AES4.IO', false), ...card(932, 12, 'AES4.IO', false), ...card(751, 124, 'MIC8.LINE.IO', true), ...card(932, 124, 'MIC8.LINE.IO', true),
      ['vtext', 1120, 66, 'SLOT 1..2', 4], ['vtext', 1120, 178, 'SLOT 3..4', 4],
      ...prodigySide,
    ],
  };
  // the matrix: management, word clock and two MADI ports, then six network slots
  const netCard = (n, x, y, type) => {
    const parts = [['text', x + 108, y - 11, `AUDIO NETWORK ${n}`, 4.2], ['plate', x, y, 217, 73, '#2c2e33'], ...[[10, 20], [10, 56], [207, 20], [207, 56]].map(([dx, dy]) => ['screw', x + dx, y + dy])];
    if (type === 'madi') {
      parts.push(['text', x + 101, y + 8, 'MADI4.IO', 4], ['text', x + 168, y + 8, 'SRC', 4]);
      [0, 1, 2, 3].forEach((i) => {
        const cx = x + 49 + i * 40.3;
        parts.push(['text', cx - 9, y + 22, 'OUT', 3.4], ['text', cx + 9, y + 22, 'IN', 3.4], ['plate', cx - 18, y + 31, 36, 28, '#b9bdc3'], ['plate', cx - 14, y + 36, 28, 18, '#0a0b0c'], ['plate', cx - 1, y + 36, 2, 18, '#55585e'], ['text', cx, y + 65, `MADI ${4 - i}`, 3.4]);
      });
    } else {
      const dante = type === 'dante';
      parts.push(['text', x + 94, y + 8, dante ? 'DANTE.IO' : 'RAV.IO', 4], ['text', x + 162, y + 8, 'SRC', 4], ['text', x + 45, y + 12, dante ? 'Dante' : 'RAVENNA', 4.6],
        ['sfp', x + 52, y + 39], ['rj45', x + 108, y + 36], ['rj45', x + 162, y + 36],
        ['text', x + 52, y + 64, dante ? 'PRI / SEC (3)' : 'PORT 3', 3.6], ['text', x + 108, y + 64, dante ? 'SEC (2)' : 'PORT 2', 3.6], ['text', x + 162, y + 64, dante ? 'PRI (1)' : 'PORT 1', 3.6]);
    }
    return parts;
  };
  const prodigyMxBack = {
    kind: 'layout', src: 240,
    parts: [
      ...prodigyPower,
      ['text', 268, 14, 'MANAGEMENT', 4.2], ['sfp', 213, 46], ['rj45', 267, 43], ['rj45', 323, 43], ['text', 213, 72, 'PORT 3', 3.8], ['text', 267, 72, 'PORT 2', 3.8], ['text', 323, 72, 'PORT 1', 3.8], ['screw', 170, 54], ['screw', 362, 54],
      ['text', 214, 89, 'WCK OUT 1..6', 3.8], ['db9', 214, 116], ['text', 322, 89, 'WCK / VIDEO (IN)', 3.8], ['bnc', 301, 117], ['bnc', 343, 117], ['text', 301, 135, 'OUT', 3.6], ['text', 343, 135, 'IN', 3.6],
      ...[[158, 'MADI 2'], [268, 'MADI 1']].flatMap(([x, t]) => [['plate', x, 141, 108, 92, '#2c2e33'], ['text', x + 27, 149, 'OUT', 4], ['text', x + 54, 149, t, 4], ['text', x + 80, 149, 'IN', 4], ['screw', x + 29, 168], ['screw', x + 79, 168], ['plate', x + 19, 188, 70, 30, '#0b0b0d'], ['hole', x + 38, 203], ['hole', x + 70, 203]]),
      ...netCard(3, 413, 52, 'rav'), ...netCard(2, 647, 52, 'madi'), ...netCard(1, 883, 52, 'madi'),
      ...netCard(6, 413, 165, 'rav'), ...netCard(5, 647, 165, 'dante'), ...netCard(4, 883, 165, 'dante'),
      ['vtext', 1115, 88, 'SLOT 1..3', 4], ['vtext', 1115, 200, 'SLOT 4..6', 4],
      ...prodigySide,
    ],
  };
  add('prodigy-mc', IO, 'PRODIGY.MC modular converter', 2, prodigyFace('mc'), { find: 'directout direct out prodigy mc modular converter madi dante ravenna ad da mic pre', rear: prodigyMcBack });
  add('prodigy-mp', IO, 'PRODIGY.MP audio processor', 2, prodigyFace('mp'), { find: 'directout direct out prodigy mp multifunction audio processor matrix madi dante ravenna midi', rear: prodigyMpBack });
  add('prodigy-mx', IO, 'PRODIGY.MX audio matrix', 2, prodigyFace('mx'), { find: 'directout direct out prodigy mx multiformat audio matrix router madi dante ravenna milan soundgrid', rear: prodigyMxBack });

  /* --------------------------------------------- gold and black converters */

  const GOLD = '#d8a955', INKD = '#1d1810';
  const goldFace = (F) => {
    F.panel(GOLD, { finish: 'brushed' });
    shadeDown(F, [[0, 'rgba(255,240,190,0.3)'], [0.5, 'rgba(255,225,150,0.04)'], [1, 'rgba(90,60,0,0.2)']]);
  };
  const eye = (F, x, y, r, on) => {
    F.circle(x, y, r + 1.8, 'rgba(70,52,16,0.75)');
    if (on) F.led(x, y, '#86ff3c', r * 0.72); else { F.circle(x, y, r, '#2a2416'); F.circle(x - r * 0.3, y - r * 0.3, r * 0.3, 'rgba(255,255,255,0.18)'); }
  };
  const powerBtn = (F, x, y, r, col = '#eef0ee') => {
    F.circle(x, y, r + 2, 'rgba(70,52,16,0.8)');
    F.circle(x, y, r, '#131211');
    raise(F, x, y, r * 0.86, '#1b1a18');
    arc(F, x, y + 1, r * 0.44, 35, 325, col, 1.8);
    F.line(x, y - r * 0.56, x, y - r * 0.02, col, 1.8);
  };
  const slot = (F, x, y, w, col = '#15110a') => F.rect(x, y, w, 9.5, col, { r: 4.75 });

  add('ax32', IO, 'AX32 AD/DA converter', 2, (F) => {
    goldFace(F);
    txt(F, 'AD', 374, 92, 6.6, INKD); txt(F, 'DA', 374, 128, 6.6, INKD);
    for (let i = 0; i < 16; i++) {
      const x = 401 + i * 25.6;
      eye(F, x, 92, 5, false); eye(F, x, 128, 5, i < 8);
      txt(F, i === 15 ? '16/32' : String(i + 1), x, 170, 5.4, INKD);
    }
    [['OL/', 86], ['Signal', 98], ['Signal/', 122], ['Carrier', 134]].forEach(([t, y]) => left(F, t, 806, y, 5, INKD));
    [['Setting', 92], ['Up', 118], ['Down', 144], ['Page', 170]].forEach(([t, y]) => {
      F.circle(871, y, 9.5, '#0d0c0a', { stroke: '#8a6a2c', sw: 1.6 }); raise(F, 871, y, 7.5, '#161513'); left(F, t, 885, y, 4.8, INKD);
    });
    F.rect(919, 76, 198, 106, '#8d6c2c', { r: 5 });
    F.rect(924, 81, 188, 96, '#071214', { r: 2 });
    [['Sample Rate >', '192', 92], ['SRate Adapt', 'Intern', 105.5], ['Sync Source', 'Intern', 119], ['1:', ': SyncOK', 132.5]].forEach(([a, b, y]) => {
      left(F, a, 929, y, 6.2, '#62e8d8', { font: 'mono' }); right(F, b, 1107, y, 6.2, '#62e8d8');
    });
    F.rect(924, 144, 188, 33, '#a91519');
    left(F, 'AD/DA/DD Converter System', 930, 162, 4.6, '#f6e6c6');
    F.text('AX32', 1088, 161, 11.5, '#16237a', { italic: true });
    ears(F);
  }, {
    find: 'digital audio denmark dad ntp ax32 converter matrix madi dante aes',
    rear: {
      kind: 'layout', src: 233, metal: true, ink: '#17181b',
      parts: [
        ['iec', 73, 58], ['text', 18, 110, '1', 6], ['plate', 172, 14, 86, 88, '#b9bdc1'], ['rocker', 214, 57], ['text', 214, 22, 'ON', 4.4], ['screw', 363, 58],
        ['text', 332, 76, '100-240 VAC, 50/60 Hz', 4.4], ['text', 332, 87, 'Max. 100 VA', 4.4], ['text', 332, 98, 'Fuse T1AH/250VAC', 4.4], ['hex', 386, 12, 146, 100],
        ['text', 88, 126, 'AES/EBU I/O 1-4', 4.4], ['db25', 88, 147], ['text', 88, 178, 'AES/EBU I/O 5-8', 4.4], ['db25', 88, 199],
        ['text', 195, 125, 'MADI', 4.4], ['bnc', 195, 157], ['bnc', 195, 199], ['text', 170, 157, 'in', 4.4], ['text', 168, 199, 'out', 4.4],
        ['text', 303, 125, 'Optional I/O', 4.4], ['plate', 248, 137, 111, 28, '#9da1a6'], ['plate', 238, 201, 56, 13, '#8f9398'], ['plate', 312, 201, 56, 13, '#8f9398'],
        ['text', 408, 125, 'WC/VBB', 4.4], ['bnc', 408, 157], ['bnc', 408, 199], ['text', 381, 157, 'in', 4.4], ['text', 380, 199, 'out', 4.4],
        ['text', 477, 141, 'AES11 in', 4.4], ['xlrf', 477, 184], ['text', 576, 171, 'Net 1    Net 2', 4.4], ['rj45', 554, 198], ['rj45', 597, 198], ['hole', 652, 206],
        ['text', 704, 219, 'Optional Dante', 4.4], ['text', 962, 219, 'FC CE', 6],
        ['hex', 660, 172, 508, 34],
        ...[590, 670, 750, 830, 908, 988, 1068, 1148].flatMap((x, i) => [['plate', x - 39, 14, 78, 148, '#c9cdd1'], ['screw', x - 18, 21], ['screw', x - 18, 154], ['text', x, 7, String(8 - i), 4.4]]),
      ],
    },
  });

  add('ax64', IO, 'AX64 converter', 2, (F) => {
    goldFace(F);
    eye(F, 325, 82, 4.6, false); left(F, 'Int.', 333, 82, 4.4, INKD);
    eye(F, 325, 101, 4.6, true); left(F, 'Ext.', 333, 101, 4.4, INKD);
    eye(F, 366, 101, 4.6, false); left(F, 'Err.', 374, 101, 4.4, INKD);
    powerBtn(F, 331, 129, 15);
    left(F, 'AX 64', 356, 133, 11, INKD, { bold: true });
    [[426, 557], [571, 701], [715, 810], [824, 955], [969, 1100]].forEach(([a, b], n) => { for (let r = 0; r < (n === 4 ? 4 : 5); r++) slot(F, a, 76 + r * 15.4, b - a); });
    ears(F);
  }, {
    find: 'digital audio denmark dad ntp ax64 converter matrix madi dante',
    rear: {
      kind: 'layout', src: 233, metal: true, ink: '#17181b',
      parts: [
        ['iec', 66, 64], ['text', 22, 103, '1', 6], ['sticker', 150, 20, 100, 42], ['text', 202, 78, '100-240 VAC, 50/60 Hz', 4.6], ['text', 202, 90, 'Max. 100 VA', 4.6], ['text', 202, 102, 'Fuse T1AH/250VAC', 4.6],
        ['plate', 290, 8, 78, 96, '#1c1d20'], ['screw', 303, 56], ['screw', 355, 56], ['hex', 390, 18, 142, 58],
        ['text', 91, 124, 'EXPANSION', 4.6], ['sfp', 63, 155], ['sfp', 119, 155], ['text', 76, 181, 'NET 1', 4.6], ['text', 122, 181, 'NET 2', 4.6], ['rj45', 74, 204], ['rj45', 119, 204],
        ['usbcv', 196, 149], ['usbcv', 196, 192], ['text', 177, 149, '2', 4.6], ['text', 177, 192, '1', 4.6], ['text', 196, 223, 'THUNDERBOLT', 4.6],
        ['text', 261, 127, 'WC IN', 4.6], ['bnc', 261, 159], ['bnc', 261, 199], ['text', 261, 224, 'WC OUT', 4.6],
        ['text', 320, 127, 'MADI IN', 4.6], ['bnc', 320, 159], ['bnc', 320, 199], ['text', 320, 224, 'MADI OUT', 4.6],
        ['text', 414, 127, '1  ADAT OUT  2', 4.6], ['tos', 388, 161], ['tos', 442, 161], ['tos', 388, 196], ['tos', 442, 196], ['text', 414, 224, '1  ADAT IN  2', 4.6],
        ['hex', 556, 172, 614, 36], ['text', 1058, 222, 'FC CE', 6],
        ...[589, 670, 750, 829, 908, 986, 1064, 1143].flatMap((x, i) => {
          const open = i === 1 ? false : [3, 5, 6].includes(i) && i !== 6 ? true : i === 6;
          return [['text', x, 8, String(8 - i), 4.6], ['plate', x - 38, 16, 76, 144, open ? '#24262a' : '#17181b'], ['screw', x, 23], ['screw', x, 153],
            ...(open ? [['hex', x - 30, 30, 60, 116]] : [['db25v', x + 10, 88], ['text', x - 20, 88, i === 7 ? 'IN' : 'OUT', 4.6, '#eef0f2']])];
        }),
      ],
    },
  });

  add('ax-center', IO, 'AX Center interface', 1, (F) => {
    goldFace(F);
    eye(F, 327, 28, 4.2, false); left(F, 'Int.', 335, 28, 4.2, INKD);
    eye(F, 327, 47, 4.2, true); left(F, 'Ext.', 335, 47, 4.2, INKD);
    eye(F, 369, 46, 4.2, false); left(F, 'Err.', 377, 46, 4.2, INKD);
    powerBtn(F, 334, 77, 14);
    left(F, 'AX Center', 392, 78, 9.6, INKD, { bold: true });
    txt(F, 'Mic / Inst', 590, 24, 4.6, INKD); txt(F, '1', 551, 24, 4.6, INKD); txt(F, '2', 631, 24, 4.6, INKD);
    ['P48', 'Mic', 'Inst'].forEach((t, i) => { const y = 64 + i * 11.6; right(F, t, 503, y, 4, INKD); eye(F, 513, y, 3.4, i === 1); eye(F, 592, y, 3.4, i === 1); });
    combo(F, 550, 67, 29); combo(F, 630, 67, 29);
    txt(F, '1', 716, 24, 4.6, INKD); txt(F, 'HP', 741, 24, 4.6, INKD); txt(F, '2', 766, 24, 4.6, INKD);
    nut(F, 716, 81, 14); nut(F, 765, 81, 14);
    [[827, 957], [971, 1101]].forEach(([a, b]) => [18, 33.5, 49, 64, 79].forEach((y) => slot(F, a, y, b - a)));
    ears(F);
  }, {
    find: 'digital audio denmark dad ntp ax center centre interface monitor thunderbolt dante',
    rear: {
      kind: 'layout', src: 121, metal: true, ink: '#17181b',
      parts: [
        ['iec', 67, 58], ['hex', 140, 34, 34, 52], ['text', 232, 12, 'EXPANSION', 4.2], ['sfp', 205, 31], ['sfp', 257, 31], ['text', 212, 55, 'NET 1', 4.2], ['text', 251, 55, 'NET 2', 4.2], ['rj45', 211, 85], ['rj45', 250, 85], ['hole', 188, 108],
        ['usbcv', 331, 31], ['usbcv', 331, 77], ['text', 312, 31, '2', 4.4], ['text', 312, 77, '1', 4.4], ['text', 325, 110, 'THUNDERBOLT', 4.2],
        ['text', 398, 12, 'WC/VBB IN', 4.2], ['bnc', 398, 39], ['bnc', 398, 81], ['text', 398, 109, 'WC OUT', 4.2],
        ['text', 453, 12, 'MADI IN', 4.2], ['bnc', 453, 39], ['bnc', 453, 81], ['text', 453, 109, 'MADI OUT', 4.2],
        ['text', 549, 11, '1  ADAT OUT  2', 4.2], ['tos', 521, 43], ['tos', 576, 43], ['tos', 521, 82], ['tos', 576, 82], ['text', 549, 112, '1  ADAT IN  2', 4.2],
        ['text', 649, 12, 'MONITOR 1', 4.2], ['text', 711, 12, 'MONITOR 2', 4.2], ['jack', 649, 40], ['jack', 704, 40], ['jack', 649, 85], ['jack', 704, 85], ['text', 676, 52, '1/L', 4.2], ['text', 676, 80, '2/R', 4.2],
        ['hex', 748, 20, 44, 86], ['hex', 820, 6, 130, 24], ['hex', 820, 92, 360, 24], ['hex', 1052, 6, 128, 24],
        ['db25', 866, 58], ['db25', 1096, 58], ['text', 1018, 80, 'SLOT 1', 4.6],
      ],
    },
  });

  add('core256', IO, 'Core 256 interface', 1, (F) => {
    F.panel('#141416', { finish: 'matte' });
    // the box itself, about 215mm wide, on its half of the mount
    F.rect(33, 1, 534, F.H - 2, F.p.grad(0, 0, 0, F.H * F.k, [[0, '#3a3b3e'], [0.45, '#27282b'], [1, '#17181a']]), { r: 4, stroke: '#4a4d52', sw: 1.2 });
    for (let y = 4; y < 106; y += 2.6) F.line(36, y, 564, y, 'rgba(255,255,255,0.035)', 1);
    eye(F, 303, 36, 4.6, false); left(F, 'Int.', 312, 36, 4.6, '#dfe2e6');
    eye(F, 303, 54, 4.6, true); left(F, 'Ext.', 312, 54, 4.6, '#dfe2e6');
    eye(F, 345, 54, 4.6, false); left(F, 'Err.', 354, 54, 4.6, '#dfe2e6');
    powerBtn(F, 310, 82, 15);
    left(F, 'Core 256', 336, 84, 12, '#eee8d8', { font: 'serif' });
    [27, 43, 59, 74].forEach((y) => slot(F, 452, y, 102, '#050506'));
    ears(F);
  }, {
    half: true, ref: 1200,
    find: 'digital audio denmark dad ntp core 256 interface thunderbolt dante madi half rack',
    rear: {
      kind: 'layout', src: 250, metal: true, ink: '#17181b', body: [46, 1108],
      parts: [
        ['hex', 66, 62, 94, 148], ['dc', 189, 193], ['text', 196, 96, '- ( + ) +', 9], ['text', 196, 131, '12V DC', 11], ['hole', 260, 190],
        ['text', 413, 22, 'EXPANSION', 10], ['sfp', 361, 74], ['sfp', 465, 74], ['text', 386, 118, 'NET 1', 10], ['text', 458, 118, 'NET 2', 10], ['rj45', 374, 172], ['rj45', 443, 172],
        ['usbcv', 576, 66], ['usbcv', 576, 156], ['text', 546, 68, '2', 11], ['text', 546, 160, '1', 11], ['text', 580, 222, 'THUNDERBOLT', 10],
        ['text', 704, 32, 'WC/VBB IN', 10], ['bnc', 704, 93], ['bnc', 704, 180], ['text', 704, 222, 'WC OUT', 10],
        ['text', 808, 32, 'MADI IN', 10], ['bnc', 808, 93], ['bnc', 808, 180], ['text', 808, 222, 'MADI OUT', 10],
        ['text', 978, 32, '1  ADAT OUT  2', 10], ['tos', 933, 100], ['tos', 1036, 100], ['tos', 933, 175], ['tos', 1036, 175], ['text', 978, 222, '1  ADAT IN  2', 10],
        ['hex', 1076, 42, 58, 146],
      ],
    },
  });

  add('penta720', IO, 'Penta 720 modular router', 2, (F) => {
    F.panel('#d9dcde', { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(255,255,255,0.3)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(40,50,60,0.14)']]);
    [[0, 45], [1155, 45]].forEach(([x, w]) => F.rect(x, 0, w, F.H, '#141416'));
    [15, 1185].forEach((x) => { F.circle(x, 112, 12, '#8f949a'); F.circle(x, 112, 8, '#c9ced3'); F.line(x - 5, 107, x + 5, 117, '#4a4d52', 2.4); F.line(x + 5, 107, x - 5, 117, '#4a4d52', 2.4); });
    [[145, 348], [382, 585], [618, 818]].forEach(([a, b]) => { for (let r = 0; r < 5; r++) slot(F, a, 22 + r * 14, b - a); });
    [1076, 1060, 1044, 1026, 1006].forEach((b, r) => slot(F, 852, 22 + r * 14, b - 852));
    [['Ready', 511], ['Error', 536], ['PSU OK', 561]].forEach(([t, x]) => { F.text(t, x + 3, 168, 4.2, '#22252a', { align: 'left', angle: -55 }); F.circle(x, 189, 5.6, '#53575d', { stroke: '#8c9198', sw: 1 }); });
    txt(F, 'Penta 720 Modular I/O', 851, 185, 9, '#17191d');
    ears(F);
  }, {
    find: 'digital audio denmark dad ntp penta 720 router modular io',
    rear: {
      kind: 'layout', src: 238, ink: '#e7eaee',
      parts: [
        ['plate', 6, 6, 1188, 226, '#3e454c'],
        ['iec', 66, 66], ['iec', 233, 66], ['text', 44, 106, '1', 6], ['text', 322, 32, '230/110 VAC 50/60 Hz', 4.6], ['text', 322, 45, '0.2/0.6 A RMS', 4.6], ['text', 322, 58, 'Fuse 1A Slow Blow', 4.6], ['text', 338, 86, 'CE', 10],
        ['hex', 420, 22, 118, 92],
        ['text', 88, 126, 'AES/EBU I/O ch. 1-8', 4.4], ['db25', 88, 150], ['text', 88, 180, 'AES/EBU I/O ch. 9-16', 4.4], ['db25', 88, 205],
        ['text', 192, 126, 'MADI', 4.4], ['bnc', 192, 162], ['bnc', 192, 209], ['text', 166, 152, 'in', 4.4], ['text', 164, 198, 'out', 4.4],
        ['text', 300, 126, 'Optical I/O', 4.4], ['plate', 246, 134, 114, 52, '#22262b'],
        ['text', 406, 126, 'WC/VBB', 4.4], ['bnc', 406, 162], ['bnc', 406, 209], ['text', 380, 152, 'in', 4.4], ['text', 378, 198, 'out', 4.4],
        ['text', 479, 141, 'AES11 in', 4.4], ['xlrf', 479, 186], ['text', 556, 176, 'Primary', 4.2], ['text', 596, 176, 'Secondary', 4.2], ['rj45', 553, 201], ['rj45', 593, 201],
        ['plate', 544, 14, 76, 170, '#3e454c'], ['hex', 556, 34, 48, 130],
        ...[[668, '7'], [746, '6'], [825, '5'], [905, '4'], [983, '3'], [1060, '2'], [1137, '1']].flatMap(([x, n]) => [['plate', x - 37, 18, 74, 148, '#111214'], ['text', x, 11, n, 4.6], ['screw', x - 30, 26], ['screw', x - 30, 158]]),
        ['sfp', 676, 56], ['bnc', 662, 132], ['bnc', 690, 140], ['hex', 716, 36, 58, 116], ['bnc', 822, 52], ['bnc', 846, 86], ['bnc', 822, 118], ['bnc', 846, 150],
        ['db25v', 918, 92], ['db25v', 996, 92], ['rj45', 1056, 68], ['rj45', 1056, 112], ['db25v', 1146, 92],
        ['text', 647, 92, 'MADI I/O', 4], ['text', 792, 92, 'SPQ', 4.4], ['text', 886, 140, '8 ch. OUT', 4], ['text', 964, 140, '8 ch. IN', 4], ['text', 1056, 148, 'DANTE', 4], ['text', 1124, 150, 'AES/EBU', 4],
      ],
    },
  });

  add('penta721s', IO, 'Penta 721s modular interface', 1, (F) => {
    F.panel('#121214', { finish: 'satin' });
    shadeDown(F, [[0, 'rgba(255,255,255,0.07)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.3)']]);
    F.text('721s', 140, 66, 11, WHITE, { angle: -90 });
    left(F, 'Penta', 160, 62, 27, '#f4f5f7');
    [['Ready', 511], ['Error', 536], ['PSU OK', 561]].forEach(([t, x]) => { F.text(t, x + 3, 74, 4.2, WHITE, { align: 'left', angle: -55 }); F.circle(x, 88, 5, '#26282c', { stroke: '#4b4f55', sw: 1 }); });
    txt(F, 'Modular Audio Interface', 815, 56, 6, WHITE);
    [16, 30, 44, 58, 72].forEach((y, i) => slot(F, 890, y, [190, 176, 164, 150, 132][i], '#050506'));
    ears(F);
  }, {
    find: 'digital audio denmark dad ntp penta 721s interface modular',
    rear: {
      kind: 'layout', src: 129, metal: true, ink: '#17181b',
      parts: [
        ['iec', 70, 62], ['iec', 222, 62], ['text', 16, 108, '1', 5.5],
        ['text', 368, 12, 'AES/EBU I/O 1-4', 4.2], ['db25', 368, 33], ['text', 368, 61, 'AES/EBU I/O 5-8', 4.2], ['db25', 368, 85],
        ['text', 462, 12, 'MADI', 4.2], ['bnc', 462, 46], ['bnc', 462, 88], ['text', 440, 34, 'in', 4.2], ['text', 438, 76, 'out', 4.2],
        ['text', 572, 12, 'Optical I/O', 4.2], ['plate', 516, 20, 114, 30, '#b3b7bb'], ['text', 572, 74, '100-240 VAC, 50/60 Hz', 4.2], ['text', 572, 86, '0.45 - 0.20 A', 4.2], ['text', 572, 98, 'Fuse T1AH/250VAC', 4.2],
        ['text', 678, 12, 'WC/VBB', 4.2], ['bnc', 678, 46], ['bnc', 678, 88], ['text', 656, 34, 'in', 4.2], ['text', 654, 76, 'out', 4.2],
        ['text', 746, 24, 'AES11 in', 4.2], ['xlrf', 747, 68], ['hex', 800, 6, 200, 36], ['text', 822, 54, 'Net 1', 4.2], ['text', 869, 54, 'Net 2', 4.2], ['rj45', 822, 80], ['rj45', 868, 80], ['text', 912, 76, 'Dante', 4.6], ['hole', 920, 98],
        ['text', 1076, 12, 'Slot 1', 4.2], ['plate', 1000, 26, 146, 76, '#b3b7bb'], ['hex', 1006, 30, 134, 68], ['text', 1173, 80, 'CE', 7], ['text', 1173, 102, 'FC', 7],
      ],
    },
  });
})();
