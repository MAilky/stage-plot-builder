/*
 * Rack UPS units for the builder. APC backs are laid out from the maker's
 * user guides and photos; Eaton units are drawn from their published outlet
 * lists. Model names only, no maker names or logos; the `find` words are never
 * shown.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const add = SP.rackUnits.add;
  const GROUP = 'UPS & battery backup';
  const WHITE = '#e9ebee';

  const txt = (F, s, x, y, size = 5, col = WHITE, o) => F.text(s, x, y, size, col, o);
  const raise = (F, x, y, r, col) => F.p.knobs.push({ x: x * F.k, y: y * F.k, r: r * F.k, col });
  const vgrad = (F, a, b, stops) => F.p.grad(0, a * F.k, 0, b * F.k, stops);
  const ears = (F) => F.ears([], { line: false });

  // a flat key with a mark on it
  const key = (F, x, y, w, h, mark) => {
    F.rect(x - w / 2, y - h / 2, w, h, '#101114', { r: 3, stroke: '#4a4e55', sw: 1 });
    txt(F, mark, x, y + 0.5, Math.min(5.2, h * 0.5), '#cfd3da');
  };
  const power = (F, x, y, r = 7) => {
    const c = F.p.c, k = F.k;
    c.strokeStyle = WHITE; c.lineWidth = 1.6 * k;
    c.beginPath(); c.arc(x * k, y * k, r * k, -Math.PI * 0.35, Math.PI * 1.35); c.stroke();
    F.line(x, y - r * 1.35, x, y - r * 0.2, WHITE, 1.6);
  };
  const lcd = (F, x, y, w, h, lines, col = '#a9d4e8', ink = '#0c2331') => {
    F.rect(x - 3, y - 3, w + 6, h + 6, '#07080a', { r: 3 });
    F.rect(x, y, w, h, vgrad(F, y, y + h, [[0, col], [1, '#86b6cf']]), { r: 1.5 });
    lines.forEach(([t, size], i) => txt(F, t, x + w / 2, y + (h * (i + 0.5)) / lines.length + 0.5, size, ink, { max: w - 6 }));
  };

  /* ------------------------------------------- slatted fronts, line-interactive */

  // the black ribbed front, with its display towards the right
  const ribbed = (model) => (F) => {
    const H = F.H, two = H > 150;
    F.panel('#131315', { finish: 'matte' });
    F.rect(40, 2, 1120, H - 4, vgrad(F, 0, H, [[0, '#35363a'], [0.12, '#232427'], [1, '#151619']]), { r: 9 });
    const ribs = two ? 9 : 3, top = two ? 24 : 26, step = (H - top * 2 + 9) / ribs;
    for (let i = 0; i < ribs; i++) {
      const y = top + i * step;
      F.rect(64, y, 752, two ? 9 : 10, '#08090a', { r: 4 });
      F.line(68, y + (two ? 11.5 : 12.5), 812, y + (two ? 11.5 : 12.5), 'rgba(255,255,255,0.1)', 1.4);
    }
    F.rect(838, 5, 232, H - 10, '#1c1d20', { r: two ? 18 : 10, stroke: '#3e4046', sw: 1.6 });
    F.rect(1080, 5, 68, H - 10, vgrad(F, 0, H, [[0, '#2c2d31'], [1, '#141518']]), { r: two ? 26 : 14, stroke: '#383a40', sw: 1.2 });
    if (two) {
      F.rect(860, 26, 188, 20, '#0b0c0e', { r: 3 }); power(F, 954, 36.5, 6.5);
      ['#5cf05c', '#ff9d1e', '#ff3b30', '#ff3b30'].forEach((col, i) => { const x = 884 + i * 47; if (i) F.offled(x, 56, col, 4); else F.led(x, 56, col, 4); txt(F, ['\u223f', '\u25ad', '\u26a0', '\u2715'][i], x, 67, 5, '#b9bdc4'); });
      lcd(F, 868, 79, 172, 58, [['On Line   230 V', 8.4], ['Load 32%   26 min', 7]]);
      [[906, 158, 'Esc'], [1002, 158, '\u25b2'], [906, 185, '\u21b5'], [1002, 185, '\u25bc']].forEach(([x, y, m]) => key(F, x, y, 80, 19, m));
      raise(F, 954, 36, 9, '#0b0c0e');
      txt(F, model, 440, 12.5, 7.4, '#c9ccd2');
    } else {
      F.led(858, 40, '#5cf05c', 3.6); F.offled(858, 62, '#ff9d1e', 3.6);
      lcd(F, 876, 28, 100, 52, [['On Line', 8], ['230 V  32%', 7]]);
      [[1000, 40, 'Esc'], [1040, 40, '\u25b2'], [1000, 68, '\u21b5'], [1040, 68, '\u25bc']].forEach(([x, y, m]) => key(F, x, y, 34, 20, m));
      power(F, 1020, 92, 5);
      txt(F, model, 440, 12.5, 7, '#c9ccd2');
    }
    ears(F);
  };

  /* ------------------------------------------------- dotted fronts, on-line */

  const dotted = (model) => (F) => {
    const H = F.H;
    F.panel('#131315', { finish: 'matte' });
    F.rect(40, 2, 1120, H - 4, vgrad(F, 0, H, [[0, '#2e2f33'], [0.1, '#1f2023'], [1, '#131416']]), { r: 8 });
    for (let j = 0, y = 26; y < H - 20; j++, y += 26) for (let x = 76 + (j % 2) * 19; x < 800; x += 38) { F.circle(x, y, 7.4, '#060607'); F.line(x - 5, y + 7.6, x + 5, y + 7.6, 'rgba(255,255,255,0.12)', 1.2); }
    const top = H / 2 - 96;
    F.rect(842, top, 260, 192, '#1a1b1e', { r: 14, stroke: '#404249', sw: 1.6 });
    F.circle(972, top + 22, 11, '#0c0d0f', { stroke: '#d8dbe0', sw: 1.2 }); power(F, 972, top + 23, 5); raise(F, 972, top + 22, 10, '#0c0d0f');
    lcd(F, 870, top + 42, 204, 88, [['\u25cf\u25cf\u25cb\u25cb\u25cb      \u25ae\u25ae\u25ae', 7], ['Output 230.0 V', 12], ['\u223f  On-Line  1\u2713 2\u2713', 6.4]], '#d5e6f2', '#101c2a');
    [[920, top + 148, 'ESC'], [1024, top + 148, '\u2227'], [920, top + 174, 'OK'], [1024, top + 174, '\u2228']].forEach(([x, y, m]) => key(F, x, y, 86, 19, m));
    txt(F, model, 440, 13, 7.4, '#c9ccd2');
    ears(F);
  };

  /* --------------------------------------------- vented fronts, centre display */

  const vented = (model) => (F) => {
    const H = F.H, one = H < 150;
    F.panel('#111113', { finish: 'matte' });
    F.rect(40, 2, 1120, H - 4, vgrad(F, 0, H, [[0, '#2b2c30'], [0.12, '#1b1c1f'], [1, '#121315']]), { r: 8 });
    for (let x = 74; x < (one ? 330 : 320); x += 19) F.rect(x, H * 0.2, 7.5, H * 0.6, '#050506', { r: 3.7 });
    for (let x = 790; x < 1130; x += 19) F.rect(x, H * 0.2, 7.5, H * 0.6, '#050506', { r: 3.7 });
    if (one) {
      F.rect(392, 9, 340, H - 18, '#202125', { r: 14, stroke: '#3c3e44', sw: 1.2 });
      lcd(F, 414, 24, 148, 62, [['On-line  230 V', 8.4], ['Load 28%  \u25ae\u25ae\u25ae', 7]]);
      [[596, 'Esc'], [634, '\u25b2'], [672, '\u25bc'], [710, '\u21b5']].forEach(([x, m]) => key(F, x, 72, 30, 18, m));
      F.circle(596, 36, 11, '#0c0d0f', { stroke: '#d8dbe0', sw: 1.2 }); power(F, 596, 37, 5);
      F.led(634, 36, '#5cf05c', 3.4); F.offled(652, 36, '#ff9d1e', 3.4); F.offled(670, 36, '#ff3b30', 3.4);
    } else {
      const t = H / 2 - 101;
      F.rect(360, t, 400, 202, '#202125', { r: 34, stroke: '#3c3e44', sw: 1.6 });
      F.led(520, t + 20, '#5cf05c', 4); F.offled(560, t + 20, '#ff9d1e', 4); F.offled(600, t + 20, '#ff3b30', 4);
      lcd(F, 430, t + 35, 260, 96, [['On-line', 13], ['230 V \u2192 230 V', 9], ['Load 34%     22 min', 9]]);
      [[446, 'Esc'], [522, '\u25b2'], [598, '\u25bc'], [674, '\u21b5']].forEach(([x, m]) => key(F, x, t + 153, 62, 22, m));
      F.circle(560, t + 182, 12, '#0c0d0f', { stroke: '#d8dbe0', sw: 1.2 }); power(F, 560, t + 183, 5.4); raise(F, 560, t + 182, 11, '#0c0d0f');
    }
    txt(F, model, 190, one ? 12 : 16, one ? 7 : 8.4, '#c9ccd2');
    ears(F);
  };

  /* ------------------------------------------------------------------ backs */

  const INK = '#1b1c1f';
  const GREY = '#5c6066';
  const slotPlate = (x, y, w, h, col = '#55595f') => [['plate', x, y, w, h, col], ['plate', x + w * 0.06, y + h * 0.3, 9, h * 0.55, '#8a8e94'], ['plate', x + w * 0.92, y + h * 0.3, 9, h * 0.55, '#8a8e94'], ['screw', x + 8, y + h * 0.5], ['screw', x + w - 8, y + h * 0.5]];
  const row = (xs, y, col) => xs.map((x) => ['c13', x, y, col]);
  const screws = (pts) => pts.map(([x, y]) => ['screw', x, y]);

  const ups = (id, name, u, draw, rear, find) => add(id, GROUP, name, u, draw, { find, rear });

  ups('smt750', 'Smart-UPS SMT750 RM UPS', 2, ribbed('Smart-UPS 750'), {
    kind: 'layout', src: 236, metal: true, ink: INK,
    parts: [
      ...slotPlate(40, 11, 324, 102), ...screws([[18, 38], [18, 200], [1180, 38], [1180, 200], [579, 216], [944, 216], [101, 166]]),
      ['inlet', 455, 119], ['text', 455, 80, '220-240V', 4.6], ['breaker', 541, 116],
      ['plate', 578, 61, 277, 97, '#1a1b1e'], ...row([616, 682], 110, GREY), ...row([747, 813], 110),
      ['text', 649, 46, 'GROUP 1', 4.4], ['text', 780, 46, 'MAIN', 4.4],
      ['dots', 876, 26, 262, 158], ['gnd', 1173, 116],
      ['usba', 310, 199, false], ['rj45', 362, 194], ['rj45', 420, 196], ['text', 362, 163, 'SERIAL', 4],
    ],
  }, 'apc schneider smart-ups ups battery backup 750va uninterruptible power supply');

  ups('smt1500', 'Smart-UPS SMT1500 RM UPS', 2, ribbed('Smart-UPS 1500'), {
    kind: 'layout', src: 234, metal: true, ink: INK,
    parts: [
      ...slotPlate(37, 8, 326, 102), ['text', 440, 13, 'WARNING: category C2 UPS', 4], ['text', 440, 24, 'May cause radio interference', 3.8],
      ['text', 452, 67, '220-240V 50/60Hz', 4.6], ['inlet', 452, 118],
      ['text', 540, 76, 'OVERLOAD', 4.2], ['breaker', 540, 113], ['text', 540, 145, 'PUSH TO RESET', 4],
      ['plate', 583, 58, 272, 99, '#1a1b1e'], ...row([624, 685], 108, GREY), ...row([747, 809], 108), ['text', 650, 47, 'GROUP 1', 4.4],
      ['text', 122, 122, 'UNINTERRUPTIBLE POWER SUPPLY', 4], ['plate', 187, 152, 151, 32, '#eceee9'], ['text', 262, 160, 'MAX OUTPUT RATINGS', 3.6], ['line', 187, 167, 338, 167], ['text', 262, 176, '1500VA / 1000W   6.52A', 3.6], ['warn', 30, 162, 62, 24], ['text', 102, 202, '20', 8],
      ['text', 427, 166, 'SERIAL', 4], ['rj45', 427, 191], ['text', 480, 168, 'USB', 4], ['usbb', 480, 192],
      ...screws([[13, 36], [13, 199], [880, 36], [880, 117], [880, 199], [580, 219], [147, 161]]),
      ['line', 897, 4, 897, 230], ['fan', 1045, 117, 104], ['gnd', 880, 140],
      ['text', 730, 219, 'OUTPUT: 220-240V 50/60Hz', 4],
    ],
  }, 'apc schneider smart-ups ups battery backup 1500va uninterruptible power supply');

  ups('smt3000', 'Smart-UPS SMT3000 RM UPS', 2, ribbed('Smart-UPS 3000'), {
    kind: 'layout', src: 240, metal: true, ink: INK,
    parts: [
      ...slotPlate(22, 13, 326, 105), ['plate', 391, 6, 236, 119, '#c0c4c8'], ...screws([[377, 70], [640, 70], [272, 178], [480, 168]]),
      ['usba', 57, 176, false], ['rj45', 111, 183], ['rj45', 166, 181], ['plate', 205, 192, 45, 18, '#2f7d46'], ['text', 111, 152, 'SERIAL', 4], ['text', 227, 224, 'EPO', 4],
      ['gnd', 627, 164], ['plate', 657, 4, 503, 232, '#b6babf'], ...screws([[672, 24], [1146, 24], [672, 216], [1146, 216]]),
      ['c19', 756, 70], ['text', 756, 17, 'C19', 4.4], ['c20', 749, 175], ['text', 749, 224, '16A INPUT', 4.4], ['breaker', 829, 164],
      ['plate', 857, 24, 266, 92, '#1a1b1e'], ['plate', 857, 119, 266, 92, '#1a1b1e'],
      ...row([892, 958, 1024, 1090], 70, GREY), ...row([892, 958, 1024, 1090], 165), ['text', 990, 14, 'GROUP 1', 4.4], ['text', 990, 224, 'MAIN', 4.4],
    ],
  }, 'apc schneider smart-ups ups battery backup 3000va 2200va uninterruptible power supply');

  ups('smt1500-1u', 'Smart-UPS SMT1500 RM 1U UPS', 1, ribbed('Smart-UPS 1500'), {
    kind: 'layout', src: 119, metal: true, ink: INK,
    parts: [
      ['breaker', 52, 61], ['inlet', 121, 57],
      ['plate', 196, 14, 268, 92, '#1a1b1e'], ...row([234, 301], 60, GREY), ...row([366, 431], 60),
      ['rj45', 698, 68], ['text', 698, 106, 'SERIAL', 4], ['usbb', 750, 72], ['text', 750, 106, 'USB', 4],
      ...slotPlate(853, 10, 322, 100),
    ],
  }, 'apc schneider smart-ups ups battery backup 1500va 1u uninterruptible power supply');

  ups('srt3000', 'Smart-UPS On-Line SRT3000 UPS', 2, dotted('Smart-UPS On-Line 3000'), {
    kind: 'layout', src: 231, metal: true, ink: INK,
    parts: [
      ['usba', 43, 42, false], ['text', 43, 66, 'USB', 4], ['rj45', 43, 112], ['text', 43, 142, 'SERIAL', 4], ['plate', 70, 190, 45, 20, '#2f7d46'], ['text', 92, 222, 'EPO', 4],
      ...slotPlate(72, 10, 328, 108), ['plate', 425, 30, 136, 98, '#b6babf'], ['c20', 493, 76], ['text', 493, 142, '16A INPUT', 4.4],
      ['plate', 601, 40, 40, 62, '#6d7178'], ['plate', 601, 106, 40, 62, '#6d7178'], ['text', 621, 190, 'XBATT', 4],
      ['plate', 668, 12, 472, 214, '#b6babf'], ['plate', 690, 22, 430, 94, '#1a1b1e'], ['plate', 690, 122, 430, 94, '#1a1b1e'],
      ['c19', 765, 69], ['c19', 765, 169], ...row([868, 934, 1000, 1069], 69), ...row([868, 934, 1000, 1069], 169),
      ['text', 1130, 69, 'G1', 4.6], ['text', 1130, 169, 'G2', 4.6], ['gnd', 1172, 110],
    ],
  }, 'apc schneider smart-ups on-line online srt 3000va 2200va ups battery backup double conversion');

  ups('srt5k', 'Smart-UPS On-Line SRT5000 UPS', 3, dotted('Smart-UPS On-Line 5000'), {
    kind: 'layout', src: 348, metal: true, ink: INK,
    parts: [
      ['plate', 7, 6, 492, 336, '#b6babf'], ...screws([[22, 22], [484, 22], [22, 327], [484, 327]]),
      ['breaker', 98, 63], ['breaker', 226, 42], ['text', 134, 100, 'GROUP 2  16A', 4.4], ['text', 372, 14, 'GROUP 1  10A', 4.4],
      ['plate', 22, 118, 108, 190, '#1a1b1e'], ['plate', 166, 118, 108, 190, '#1a1b1e'], ['c19', 76, 168], ['c19', 76, 255], ['c19', 220, 168], ['c19', 220, 255],
      ['plate', 296, 24, 150, 290, '#1a1b1e'], ...row([337, 405], 70), ...row([337, 405], 164), ...row([337, 405], 258),
      ['plate', 505, 9, 118, 286, '#c0c4c8'], ['box', 514, 160, 100, 120], ['hole', 564, 226], ['text', 564, 320, 'HARDWIRE', 4.4],
      ...slotPlate(663, 4, 331, 98), ['plate', 1028, 9, 141, 52, '#e6e6e0'], ['text', 1098, 35, 'SRT5KRMXLI', 5],
      ...screws([[1178, 134], [1178, 174], [1178, 296]]), ['gnd', 740, 310],
      ['rj45', 802, 304], ['hole', 853, 322], ['rj45', 892, 304], ['usbb', 949, 306], ['rj45', 1002, 304], ['plate', 1110, 300, 48, 22, '#2f7d46'], ['text', 1134, 336, 'EPO', 4],
    ],
  }, 'apc schneider smart-ups on-line online srt 5000va 5kva 6kva ups battery backup double conversion');

  ups('eaton-5p1550', '5P 1550iR UPS', 1, vented('5P 1550'), {
    kind: 'layout', src: 119,
    parts: [
      ['inlet', 92, 56], ['text', 92, 104, 'INPUT', 4.4], ['breaker', 178, 58],
      ['plate', 244, 8, 196, 104, '#141518'], ...row([278, 342, 406], 60), ['plate', 462, 8, 196, 104, '#141518'], ...row([496, 560, 624], 60),
      ['db9', 738, 62], ['text', 738, 104, 'RS232', 4.4], ['usbb', 806, 62], ['text', 806, 104, 'USB', 4.4],
      ['plate', 872, 16, 290, 88, '#202227'], ['screw', 884, 60], ['screw', 1150, 60], ['text', 1017, 60, 'CARD SLOT', 5],
    ],
  }, 'eaton ups 5p 1550ir battery backup line interactive uninterruptible');

  const eatonCard = [['plate', 26, 12, 320, 104, '#202227'], ['screw', 40, 64], ['screw', 332, 64], ['text', 186, 64, 'CARD SLOT', 5],
    ['usbb', 62, 172], ['text', 62, 210, 'USB', 4.4], ['db9', 150, 176], ['text', 150, 210, 'RS232', 4.4], ['plate', 214, 162, 96, 30, '#2f7d46'], ['text', 262, 210, 'RPO  ROO  RELAY', 4]];

  ups('eaton-5px3000', '5PX 3000 RT2U UPS', 2, vented('5PX 3000'), {
    kind: 'layout', src: 236,
    parts: [
      ...eatonCard, ['c20', 420, 66], ['text', 420, 118, '16A INPUT', 4.4], ['breaker', 420, 172],
      ['c19', 535, 66], ['text', 535, 118, '16A', 4.4],
      ['plate', 604, 14, 268, 100, '#141518'], ['plate', 604, 122, 268, 100, '#141518'], ...row([640, 704, 768, 832], 64), ...row([640, 704, 768, 832], 172),
      ['fan', 1040, 118, 108],
    ],
  }, 'eaton ups 5px 3000i rt2u battery backup line interactive uninterruptible');

  ups('eaton-9px1500', '9PX 1500 RT2U UPS', 2, vented('9PX 1500'), {
    kind: 'layout', src: 236,
    parts: [
      ...eatonCard, ['inlet', 440, 66], ['text', 440, 116, '10A INPUT', 4.4], ['breaker', 440, 172],
      ['plate', 560, 14, 268, 100, '#141518'], ['plate', 560, 122, 268, 100, '#141518'], ...row([596, 660, 724, 788], 64), ...row([596, 660, 724, 788], 172),
      ['fan', 1030, 118, 108],
    ],
  }, 'eaton ups 9px 1500i rt2u battery backup online double conversion uninterruptible');

  ups('eaton-9px3000', '9PX 3000 RT2U UPS', 2, vented('9PX 3000'), {
    kind: 'layout', src: 236,
    parts: [
      ...eatonCard, ['c20', 420, 66], ['text', 420, 118, '16A INPUT', 4.4], ['breaker', 420, 172],
      ['c19', 535, 66], ['c19', 535, 168],
      ['plate', 604, 14, 268, 100, '#141518'], ['plate', 604, 122, 268, 100, '#141518'], ...row([640, 704, 768, 832], 64), ...row([640, 704, 768, 832], 172),
      ['fan', 1040, 118, 108],
    ],
  }, 'eaton ups 9px 3000i rt2u battery backup online double conversion uninterruptible');

  ups('eaton-9px6000', '9PX 6000 RT3U UPS', 3, vented('9PX 6000'), {
    kind: 'layout', src: 354,
    parts: [
      ['plate', 26, 14, 330, 116, '#202227'], ['screw', 40, 72], ['screw', 342, 72], ['text', 190, 72, 'NETWORK CARD', 5],
      ['usbb', 66, 204], ['text', 66, 244, 'USB', 4.4], ['db9', 156, 208], ['text', 156, 244, 'RS232', 4.4], ['plate', 220, 194, 110, 32, '#2f7d46'], ['text', 275, 244, 'RPO  ROO  RELAY', 4],
      ['plate', 390, 20, 300, 314, '#26282d'], ...screws([[404, 34], [676, 34], [404, 320], [676, 320]]), ['box', 424, 60, 232, 160], ['text', 540, 140, 'HARDWIRED', 7], ['text', 540, 166, 'INPUT / OUTPUT', 6], ['hole', 470, 278], ['hole', 610, 278],
      ['plate', 724, 24, 216, 100, '#141518'], ['plate', 724, 132, 216, 100, '#141518'], ['plate', 724, 240, 216, 100, '#141518'],
      ...row([758, 816, 874], 74), ...row([758, 816, 874], 182), ['c19', 778, 290], ['c19', 882, 290],
      ['fan', 1070, 92, 82], ['fan', 1070, 262, 82],
    ],
  }, 'eaton ups 9px 6000i rt3u battery backup online double conversion uninterruptible 6kva');
})();
