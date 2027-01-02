/*
 * Rack units for the rack builder. Most are laid out from front-on product
 * photos: coordinates are photo pixels across a 1200px wide 19" panel (1U is
 * 110.5px tall). Names are model names only, no maker names or logos. The
 * `find` words are never shown; they let a search for a maker or a type find
 * the unit.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const UPX = 1.75 / (19 / 1200); // one rack unit in photo pixels

  // the painter, in photo pixels
  function frame(p, W = 1200) {
    const k = p.w / (p.w > 12 ? W : W / 2);
    const s = (o) => {
      if (!o) return o;
      const q = { ...o };
      ['size', 'labelAt', 'sw', 'bezel', 'round', 'w', 'h', 'r', 'max', 'spacing', 'gap', 'wide'].forEach((n) => { if (typeof q[n] === 'number') q[n] *= k; });
      return q;
    };
    const F = {
      p, k,
      W: p.w / k, H: p.h / k,
      rect: (x, y, w, h, fill, o) => p.rect(x * k, y * k, w * k, h * k, fill, s(o)),
      circle: (x, y, r, fill, o) => p.circle(x * k, y * k, r * k, fill, s(o)),
      line: (x1, y1, x2, y2, col, lw = 1.4) => p.line(x1 * k, y1 * k, x2 * k, y2 * k, col, lw * k),
      text: (str, x, y, size, col, o) => p.text(str, x * k, y * k, size * k, col, s(o)),
      knob: (x, y, r, kind, o) => p.knob(x * k, y * k, r * k, kind, s(o)),
      led: (x, y, col, r = 5) => p.led(x * k, y * k, col, r * k),
      offled: (x, y, col, r = 5) => p.led(x * k, y * k, col, r * k, false),
      ladder: (x, y, n, step, o) => p.ladder(x * k, y * k, n, step * k, s(o)),
      vu: (x, y, w, h, o) => p.vu(x * k, y * k, w * k, h * k, s(o)),
      button: (x, y, w, h, col, o) => p.button(x * k, y * k, w * k, h * k, col, s(o)),
      dot: (x, y, r, col, o) => p.dot(x * k, y * k, r * k, col, s(o)),
      toggle: (x, y, o) => p.toggle(x * k, y * k, s(o)),
      lamp: (x, y, r, col) => p.lamp(x * k, y * k, r * k, col),
      rocker: (x, y, w, h, col) => p.rocker(x * k, y * k, w * k, h * k, col),
      lcd: (x, y, w, h, o) => p.lcd(x * k, y * k, w * k, h * k, s(o)),
      screen: (x, y, w, h, o) => p.screen(x * k, y * k, w * k, h * k, s(o)),
      wheel: (x, y, r, col) => p.wheel(x * k, y * k, r * k, col),
      slider: (x, y0, y1, pos, o) => p.slider(x * k, y0 * k, y1 * k, pos, s(o)),
      jack: (x, y, r = 10) => p.jack(x * k, y * k, r * k),
      xlr: (x, y, r = 22, o) => p.xlr(x * k, y * k, r * k, o),
      vents: (x, y, w, h, o) => p.vents(x * k, y * k, w * k, h * k, s(o)),
      perf: (x, y, w, h, col) => p.perf(x * k, y * k, w * k, h * k, col),
      handle: (x, y0, y1, o) => p.handle(x * k, y0 * k, y1 * k, s(o)),
      group: (x, y, w, h, name, col, size = 8) => p.group(x * k, y * k, w * k, h * k, name, col, size * k),
      // a row of the same thing across the panel
      many: (xs, fn) => xs.forEach(fn),
      // corner screws: ears, then any extra screw heads given as [x, y]
      ears: (extra = [], o) => { p.ears(o); extra.forEach(([x, y]) => p.screw(x * k, y * k, 7 * k)); },
      panel: (col, o) => p.panel(col, o),
    };
    return F;
  }

  const LIST = [];
  const GROUPS = ['Preamps & channel strips', 'Interfaces & converters', 'Playback & MIDI', 'DI boxes & switchers', 'Compressors & gates', 'Equalisers', 'Reverb & effects', 'System processors', 'Computers & plugin servers', 'Amplifiers', 'Radio & in-ears', 'Rack mixers', 'Desk I/O racks', 'XLR splits & multipin', 'Network switches', 'Mains distros', 'UPS & battery backup', '500 series', 'Power & rack parts'];
  // faceIO: its connectors are on the face, the side it shows on its rails.
  // rev: the maker lets the rack ears move to the other end (ends: what those
  // two ends are called, the usual one first).
  const add = (id, group, name, u, draw, o = {}) => LIST.push({ id, group, name, u, half: !!o.half, find: o.find || '', faceIO: !!o.faceIO, rev: !!o.rev, ends: o.ends || null, support: !!o.support, rear: o.rear || null, short: o.short || '', draw: (p) => draw(frame(p, o.ref || 1200), p) });

  const WHITE = '#eef0ee';
  const FAINT = 'rgba(232,234,232,0.72)';
  const SHELF = '#34464f';

  /* ---------------------------------------------- preamps & channel strips */

  add('shelford-channel', 'Preamps & channel strips', 'Shelford Channel', 1, (F) => {
    F.panel(SHELF, { finish: 'satin' });
    F.ears([[73, 13], [73, 95], [618, 53], [1027, 87], [1125, 20], [1125, 95]]);
    F.text('SHELFORD', 38, 48, 9.5, WHITE, { max: 62 });
    F.text('CHANNEL', 45, 64, 8, WHITE, { spacing: 2.5 });
    F.text('THRU', 108, 12, 7, FAINT); F.jack(108, 31, 11); F.jack(108, 71, 11); F.text('DI', 108, 90, 7, FAINT);
    F.button(148, 29, 13, 13); F.text('MIC/DI', 148, 12, 7, FAINT); F.text('LINE', 148, 45, 7, FAINT);
    F.button(148, 75, 13, 13); F.text('GND LIFT', 148, 92, 7, FAINT);
    F.offled(197, 27, '#3fd060', 6); F.text('SIGNAL', 197, 13, 7, FAINT);
    F.knob(194, 65, 17, 'red', { nums: ['', '6', '18', '30', '42', '54', '66'], a: -40 });
    F.text('MIC GAIN', 195, 101, 7, FAINT);
    F.text('GAIN', 260, 12, 7, FAINT); F.knob(260, 33, 14, 'white', { a: -20 }); F.text('V-TRIM', 260, 55, 7, FAINT);
    F.led(243, 76, '#ff3b30'); F.text('48V', 243, 91, 7, FAINT); F.led(278, 76, '#ffab22'); F.text('ø', 278, 91, 9, FAINT);
    F.text('HPF', 323, 12, 7, FAINT); F.led(323, 28, '#39e75f'); F.knob(323, 71, 15, 'navy'); F.text('HPF FREQ', 323, 101, 7, FAINT);
    F.line(366, 10, 366, 100, FAINT, 2);
    F.text('EQ IN', 391, 12, 7, FAINT); F.led(391, 28, '#39e75f');
    F.knob(407, 73, 16, 'red', { a: 30 }); F.text('LF', 407, 101, 8, WHITE);
    F.knob(447, 37, 15, 'navy', { nums: ['35', '60', '100', '220'] }); F.text('LOW FREQ', 447, 58, 6.5, FAINT);
    F.button(448, 76, 12, 12); F.text('LF PEAK', 448, 92, 6.5, FAINT);
    F.button(491, 29, 12, 12); F.text('MID HI-Q', 491, 12, 6.5, FAINT);
    F.knob(490, 73, 16, 'red', { a: -15 }); F.text('MID', 490, 101, 8, WHITE);
    F.knob(533, 37, 15, 'navy', { nums: ['.2', '.7', '2', '8'] }); F.text('MID FREQ', 533, 58, 6.5, FAINT);
    F.button(533, 76, 12, 12); F.text('HF PEAK', 533, 92, 6.5, FAINT);
    F.button(575, 28, 12, 12); F.text('8K', 575, 12, 7, FAINT);
    F.knob(575, 73, 16, 'red', { a: 10 }); F.text('HF', 575, 101, 8, WHITE);
    F.text('COMP IN', 641, 12, 7, FAINT); F.led(641, 27, '#39e75f');
    F.knob(658, 72, 16, 'navy', { a: -60 }); F.text('THRESHOLD', 658, 101, 6.5, FAINT);
    F.knob(700, 36, 15, 'navy', { nums: ['1.5', '2', '4', '8'] }); F.text('RATIO', 700, 58, 6.5, FAINT);
    F.button(699, 76, 12, 12); F.text('WEIGHT', 699, 92, 6.5, FAINT);
    F.text('HPF to S/C', 741, 10, 6.5, FAINT);
    F.knob(741, 74, 16, 'red', { a: -50 }); F.text('GAIN dB', 741, 101, 6.5, FAINT);
    F.knob(783, 38, 15, 'white', { a: 40 }); F.text('TIMING', 783, 58, 6.5, FAINT);
    F.button(783, 76, 12, 12); F.text('LINK', 783, 92, 6.5, FAINT);
    F.button(825, 27, 12, 12); F.text('PRE EQ', 825, 12, 6.5, FAINT);
    F.knob(826, 74, 16, 'white', { a: 90 }); F.text('BLEND %', 826, 101, 6.5, FAINT);
    F.led(861, 27, '#ff9a22'); F.text('FAST', 861, 12, 6.5, FAINT);
    F.line(884, 10, 873, 100, WHITE, 3);
    F.text('VU SELECT', 913, 12, 6.5, FAINT); F.button(913, 28, 12, 12); F.text('OUTPUT', 913, 42, 5.5, FAINT); F.text('REDUCTION', 913, 50, 5.5, FAINT);
    F.button(890, 76, 14, 14, '#bfe6ff', { lit: true }); F.led(890, 76, '#4aa8ff', 4); F.text('SILK', 890, 95, 6.5, FAINT);
    F.knob(935, 74, 17, 'white', { a: -70 }); F.text('TEXTURE', 935, 101, 6.5, FAINT);
    F.vu(973, 11, 103, 52, { face: 'amber' });
    F.text('SHELFORD SERIES', 1020, 101, 6.5, FAINT);
    F.led(1103, 24, '#ff3b30', 5); F.text('PEAK', 1103, 12, 6, FAINT);
  }, { find: 'rupert neve designs shelford channel strip preamp eq compressor 5035' });

  add('p5025', 'Preamps & channel strips', '5025 dual mic preamp', 1, (F) => {
    F.panel('#1f2530', { finish: 'satin' });
    F.ears([[74, 16], [74, 90], [1125, 21], [1125, 90]]);
    [0, 522].forEach((dx, i) => {
      F.text('CHANNEL ' + (i + 1), 125 + dx, 16, 10, WHITE);
      F.knob(146 + dx, 70, 20, 'red', { nums: ['', '12', '24', '36', '48', '60', '72'], a: i ? -10 : -35 });
      F.text('MIC GAIN', 146 + dx, 103, 6.5, FAINT);
      F.led(173 + dx, 26, '#ff3b30', 6); F.text('MIC', 173 + dx, 11, 6, FAINT);
      F.led(232 + dx, 26, '#ffab22', 6); F.text('ø', 232 + dx, 11, 8, FAINT);
      F.led(299 + dx, 26, '#7be03a', 6); F.text('HPF', 299 + dx, 11, 6, FAINT);
      F.led(373 + dx, 26, '#3aa0ff', 6); F.text('SILK', 373 + dx, 11, 6, FAINT);
      F.knob(219 + dx, 74, 17, 'white', { a: i ? 20 : -15 }); F.text('TRIM', 219 + dx, 101, 6.5, FAINT);
      F.knob(298 + dx, 74, 17, 'navy', { a: -55 }); F.text('HPF FREQ', 298 + dx, 101, 6.5, FAINT);
      F.knob(372 + dx, 74, 17, 'white', { a: i ? -80 : 45 }); F.text('TEXTURE', 372 + dx, 101, 6.5, FAINT);
      F.vu(443 + dx, 12, 110, 52, { face: 'amber' });
      F.text('CHANNEL ' + (i + 1), 497 + dx, 98, 6.5, FAINT);
      F.led(570 + dx, 22, '#8c1f1f', 5); F.text('PEAK', 570 + dx, 10, 6, FAINT);
    });
    F.line(598, 16, 598, 94, FAINT, 2);
    F.text('5025', 62, 45, 17, WHITE);
    F.text('DUAL SHELFORD', 62, 63, 6.5, FAINT);
    F.text('MIC PRE', 62, 73, 6.5, FAINT);
  }, { find: 'rupert neve designs 5025 shelford preamp dual' });

  /* ------------------------------------------------- compressors & gates */

  add('diode-comp', 'Compressors & gates', 'Shelford Diode Bridge comp', 1, (F) => {
    F.panel('#2b333f', { finish: 'satin' });
    F.ears([[74, 16], [74, 92], [618, 91], [1123, 20], [1123, 92]]);
    F.text('SHELFORD', 48, 50, 9.5, WHITE, { max: 64 });
    F.text('DIODE BRIDGE', 48, 62, 6.5, FAINT);
    F.text('COMPRESSOR', 48, 70, 6.5, FAINT);
    [0, 692].forEach((dx, i) => {
      F.knob(134 + dx, 33, 17, 'navy', { a: -30 });
      F.led(135 + dx, 80, '#7be03a', 6); F.text('SC HPF', 135 + dx, 95, 6, FAINT);
      F.button(187 + dx, 31, 13, 13); F.text('SC INSERT', 187 + dx, 14, 6, FAINT);
      F.knob(188 + dx, 76, 16, 'navy', { a: -65 }); F.text('THRESHOLD', 188 + dx, 101, 6, FAINT);
      F.knob(236 + dx, 33, 15, 'navy', { a: 25 });
      F.led(285 + dx, 30, '#ff9a22', 6); F.text('FAST', 285 + dx, 14, 6, FAINT);
      F.knob(285 + dx, 75, 17, 'red', { a: i ? -25 : -45 }); F.text('GAIN dB', 285 + dx, 101, 6, FAINT);
      F.knob(333 + dx, 42, 15, 'white', { a: 30 }); F.text('TIMING', 333 + dx, 64, 6, FAINT);
      F.knob(382 + dx, 76, 16, 'white', { a: 110 }); F.text('BLEND %', 382 + dx, 101, 6, FAINT);
      F.vu(427 + i * 240, 13, 110, 52, { face: 'amber' });
      F.text(i ? 'RIGHT' : 'LEFT', 480 + i * 240, 101, 7, FAINT);
    });
    F.led(567, 31, '#39e75f', 6); F.text('COMP IN', 567, 14, 6, FAINT);
    F.text('MASTER', 601, 33, 9, WHITE);
    F.button(635, 31, 13, 13); F.text('LINK', 635, 14, 6, FAINT);
    F.button(566, 80, 13, 13); F.button(635, 80, 13, 13);
    F.text('OUTPUT ▲', 601, 74, 6, FAINT); F.text('REDUCTION ▼', 601, 84, 6, FAINT); F.text('VU SELECT', 601, 96, 6.5, FAINT);
    F.led(541, 90, '#ff3b30', 6); F.text('PEAK', 541, 103, 6, FAINT);
  }, { find: 'rupert neve designs shelford diode bridge compressor 5254' });


  // LED meter: a row (or column) of little segments from green into red
  const meter = (F, x, y, n, step, o = {}) => F.ladder(x, y, n, step, { size: step * 0.62, ...o });
  const slots = (F, pts) => pts.forEach(([x, y]) => F.rect(x - 13, y - 7, 26, 14, 'rgba(0,0,0,0.78)', { r: 7 }));
  const label = (F, str, x, y, col = FAINT, size = 6.5) => F.text(str, x, y, size, col);
  // black screw heads in the face of the panel
  const screwsAt = (F, pts, col = '#2b2b2e') => pts.forEach(([x, y]) => { F.circle(x, y, 7, col, { stroke: 'rgba(255,255,255,0.18)', sw: 1 }); F.line(x - 4, y - 4, x + 4, y + 4, 'rgba(0,0,0,0.7)', 1.8); });

  add('newton-channel', 'Preamps & channel strips', 'Newton Channel', 1, (F) => {
    F.panel('#3c3f43', { finish: 'satin' });
    F.ears([[73, 18], [73, 92], [1127, 18], [1127, 92], [521, 56]]);
    F.text('NEWTON', 55, 47, 12, WHITE); F.text('CHANNEL', 55, 66, 7.5, WHITE, { spacing: 2 });
    [349, 670, 937].forEach((x) => F.line(x, 12, x, 100, FAINT, 2.4));
    label(F, 'MIC PRE', 241, 17, WHITE, 8); label(F, 'EQUALIZER', 520, 17, WHITE, 8); label(F, 'COMPRESSOR', 810, 17, WHITE, 8);
    F.knob(155, 66, 18, 'red', { a: -40, nums: ['', '12', '24', '36', '48', '60', ''] }); label(F, 'MIC GAIN', 156, 32);
    F.button(114, 78, 13, 13, '#ff7a1a', { lit: true }); label(F, '48V', 114, 62);
    F.led(203, 78, '#ffc022', 6); label(F, 'ø', 203, 62, FAINT, 9);
    F.knob(238, 74, 17, 'white', { a: 25 }); label(F, 'TRIM', 238, 40);
    F.led(279, 78, '#7be03a', 6); label(F, 'HPF', 279, 62);
    F.knob(316, 74, 17, 'navy', { a: -70 }); label(F, 'FREQ', 316, 40);
    F.led(371, 78, '#d8ee3a', 6); label(F, 'EQ IN', 371, 62);
    F.knob(407, 74, 16, 'red', { a: 20 }); label(F, 'LF', 408, 40, WHITE, 8);
    F.button(447, 78, 13, 13); label(F, '8K', 447, 62);
    F.knob(488, 74, 16, 'navy', { a: -20 }); label(F, 'MID FREQ', 488, 40);
    F.knob(553, 74, 16, 'red', { a: -10 }); label(F, 'MID', 553, 40, WHITE, 8);
    F.button(594, 78, 13, 13); label(F, '8K', 594, 62);
    F.knob(636, 74, 16, 'red', { a: 35 }); label(F, 'HF', 636, 40, WHITE, 8);
    F.led(702, 79, '#d8ee3a', 6); label(F, 'COMP IN', 702, 62);
    F.knob(747, 74, 17, 'navy', { a: -55 }); label(F, 'THRESHOLD', 747, 40);
    F.knob(812, 74, 17, 'white', { a: 15 }); label(F, 'RELEASE', 812, 40); label(F, 'FAST  SLOW', 812, 101, FAINT, 5.5);
    F.knob(877, 74, 17, 'red', { a: -30 }); label(F, 'GAIN', 877, 40);
    F.button(918, 77, 13, 13); label(F, 'PRE EQ', 918, 62);
    F.button(960, 77, 17, 17, '#2f8cff', { lit: true }); label(F, 'SILK', 960, 62); label(F, 'RED/BLUE', 960, 97, FAINT, 5.5);
    F.knob(999, 76, 17, 'white', { a: -65 }); label(F, 'TEXTURE', 999, 44);
    F.led(1063, 44, '#ffd23a', 6); label(F, 'POWER', 1063, 58, FAINT, 5.5);
    meter(F, 1034, 70, 11, 6.2); meter(F, 1034, 89, 11, 6.2, { lit: 0 }); label(F, 'GR', 1105, 70, FAINT, 5); label(F, 'OUT', 1105, 89, FAINT, 5);
  }, { find: 'rupert neve designs newton channel 5034 preamp eq compressor' });

  add('p5211', 'Preamps & channel strips', '5211 dual mic preamp', 1, (F) => {
    F.panel('#24333b', { finish: 'satin' });
    F.ears([[74, 19], [74, 90], [1125, 20], [1125, 89], [601, 56]]);
    F.text('5211', 72, 49, 17, WHITE); label(F, '2 CHANNEL MIC PRE', 72, 68);
    F.line(600, 10, 600, 101, FAINT, 2.4);
    [0, 497].forEach((dx, i) => {
      label(F, 'CHANNEL ' + (i + 1), 200 + dx, 14, WHITE, 8);
      F.knob(197 + dx, 72, 23, 'red', { a: i ? -55 : 25, nums: ['12', '24', '36', '48', '60', '66'] }); label(F, 'GAIN', 197 + dx, 31);
      if (i) F.offled(248 + dx, 43, '#ff3b30', 7); else F.led(250, 43, '#ff3b30', 7);
      label(F, '48V', 249 + dx, 30);
      meter(F, 272 + dx, 26, 12, 5.6, { lit: 9 });
      F.led(355 + dx, 43, '#ffc022', 6); label(F, 'ø', 355 + dx, 29, FAINT, 9);
      F.knob(301 + dx, 77, 18, 'white', { a: 0 }); label(F, 'TRIM', 303 + dx, 43);
      F.knob(408 + dx, 77, 18, 'navy', { a: -60 }); label(F, 'FREQ', 408 + dx, 45); label(F, '20Hz  250Hz', 408 + dx, 103, FAINT, 5.5);
      F.led(461 + dx, 43, '#9be03a', 6); label(F, 'HPF', 461 + dx, 30);
      F.knob(511 + dx, 77, 18, 'white', { a: -40 }); label(F, 'TEXTURE', 511 + dx, 48); label(F, 'MIN  MAX', 511 + dx, 103, FAINT, 5.5);
      F.led(565 + dx, 43, '#ff3b30', 6); label(F, 'SILK', 565 + dx, 30);
    });
    F.led(1091, 27, '#7be03a', 6); label(F, 'POWER', 1091, 13, FAINT, 5.5);
  }, { find: 'rupert neve designs 5211 dual preamp' });

  add('p5045', 'Preamps & channel strips', '5045 source enhancer', 1, (F) => {
    const ink = '#1c2540';
    F.panel('#c6ccd6', { finish: 'brushed' });
    F.ears([[73, 18], [73, 90], [1127, 20], [1127, 90], [603, 56]]);
    F.text('5045', 45, 56, 17, ink); label(F, 'PRIMARY SOURCE', 45, 71, ink, 5.6); label(F, 'ENHANCER', 45, 80, ink, 5.6);
    [['CHANNEL A', 0], ['CHANNEL B', 488]].forEach(([t, dx], i) => {
      label(F, t, 365 + dx, 15, ink, 9);
      F.button(212 + dx, 78, 14, 14, '#2f8cff', { lit: true }); label(F, 'PROCESS', 212 + dx, 93, ink, 5.5); label(F, 'ENABLE', 212 + dx, 101, ink, 5.5);
      F.knob(272 + dx, 68, 21, 'maroon', { a: i ? -100 : -75, scale: false });
      ['A', 'B', 'C', 'D', 'E', 'F'].forEach((ch, k) => { const t2 = (-100 + k * 36) * Math.PI / 180; label(F, ch, 272 + dx + Math.sin(t2) * 32, 68 - Math.cos(t2) * 32, ink, 6); });
      label(F, 'TIME CONSTANT', 273 + dx, 101, ink, 7);
      F.button(338 + dx, 78, 14, 14, '#2f8cff', { lit: true }); label(F, 'RMS/PEAK', 338 + dx, 94, ink, 5.5);
      F.knob(414 + dx, 72, 20, 'silver', { a: i ? 30 : -25, scaleCol: ink }); label(F, 'THRESHOLD', 414 + dx, 34, ink, 7); label(F, '-18  +12', 414 + dx, 101, ink, 5.5);
      F.dot(461 + dx, 77, 6, '#1a1a1c'); label(F, 'PROCESS', 461 + dx, 92, ink, 5.5);
      F.knob(508 + dx, 72, 20, 'silver', { a: i ? -10 : 40, scaleCol: ink }); label(F, 'DEPTH', 508 + dx, 34, ink, 7); label(F, '0  20dB', 508 + dx, 101, ink, 5.5);
    });
    F.led(1086, 79, '#ff3b30', 6); label(F, 'POWER', 1086, 93, ink, 5.5);
  }, { find: 'rupert neve designs 5045 primary source enhancer' });

  add('portico2-mbp', 'Compressors & gates', 'Portico II Master Buss', 2, (F) => {
    F.panel('#26272b', { finish: 'satin' });
    F.ears([[74, 46], [74, 176], [1126, 46], [1126, 176]]);
    [[90, 335], [428, 348], [780, 182], [965, 145]].forEach(([x, w]) => F.rect(x, 8, w, 208, null, { r: 14, stroke: 'rgba(236,236,232,0.55)', sw: 1.6 }));
    F.text('PORTICO II', 45, 102, 10, WHITE); label(F, 'MASTER BUSS', 45, 115, FAINT, 5.8); label(F, 'PROCESSOR', 45, 125, FAINT, 5.8);
    [0, 346].forEach((dx, i) => {
      label(F, 'CHANNEL ' + 'AB'[i], 253 + dx, 17, WHITE, 8);
      F.knob(162 + dx, 50, 22, 'navy', { a: -60 }); label(F, 'ATTACK', 163 + dx, 82);
      F.knob(341 + dx, 50, 22, 'navy', { a: i ? -65 : -30 }); label(F, 'RELEASE', 341 + dx, 84);
      F.knob(110 + dx, 108, 19, 'white', { a: -40 }); label(F, 'GAIN dB', 112 + dx, 137);
      F.knob(214 + dx, 108, 19, 'white', { a: 30 }); label(F, 'BLEND %', 214 + dx, 137);
      F.knob(287 + dx, 108, 19, 'white', { a: -75 }); label(F, 'TEXTURE', 287 + dx, 137);
      F.knob(392 + dx, 108, 19, 'white', { a: 110 }); label(F, 'LIMIT dBu', 392 + dx, 137);
      F.knob(160 + dx, 167, 22, 'red', { a: -20 }); label(F, 'THRESHOLD', 160 + dx, 203);
      F.knob(339 + dx, 167, 22, 'red', { a: -45 }); label(F, 'RATIO', 339 + dx, 203);
      if (i) { F.button(231 + dx, 51, 12, 12, '#2a2b2f'); F.button(275 + dx, 51, 12, 12, '#2a2b2f'); F.button(231 + dx, 170, 12, 12, '#2a2b2f'); F.button(275 + dx, 170, 12, 12, '#2a2b2f'); } else {
        F.led(231, 51, '#ffc022', 6); F.led(275, 51, '#7be03a', 6); F.led(231, 169, '#ffc022', 6); F.led(275, 169, '#7be03a', 6);
      }
      label(F, 'RMS/PEAK', 231 + dx, 66, FAINT, 5.2); label(F, 'COMP IN', 275 + dx, 66, FAINT, 5.2); label(F, 'SC 125Hz', 231 + dx, 188, FAINT, 5.2); label(F, 'SC INSERT', 275 + dx, 188, FAINT, 5.2);
      F.led(163 + dx, 109, '#ffc022', 6); label(F, 'FF/FB', 163 + dx, 124, FAINT, 5.2);
      F.button(340 + dx, 110, 11, 11, '#3a3b40'); label(F, 'SILK', 340 + dx, 124, FAINT, 5.2);
    });
    F.button(428, 51, 16, 16, '#1c1c1f'); label(F, 'BYPASS ALL', 428, 66, FAINT, 5.5);
    F.button(426, 169, 15, 15, '#ff6a1a', { lit: true }); label(F, 'LINK', 426, 186, FAINT, 5.5);
    label(F, 'SFE', 866, 17, WHITE, 8);
    F.knob(820, 50, 20, 'navy', { a: -100 }); label(F, 'DEPTH EQ', 820, 82);
    F.knob(914, 50, 20, 'navy', { a: -95 }); label(F, 'WIDTH EQ', 914, 82);
    F.led(802, 110, '#5ee04a', 6); F.led(844, 110, '#3aa0ff', 8); F.led(890, 110, '#5ee04a', 6); F.led(932, 110, '#3aa0ff', 8);
    label(F, 'IN', 802, 126); label(F, 'EQ', 844, 126); label(F, 'IN', 890, 126); label(F, 'EQ', 932, 126);
    F.knob(820, 167, 22, 'navy', { a: -40 }); label(F, 'DEPTH', 820, 203);
    F.knob(910, 167, 22, 'navy', { a: -70 }); label(F, 'WIDTH', 910, 203);
    F.led(765, 169, '#ffc022', 6); label(F, 'M/S', 765, 186, FAINT, 5.5);
    F.button(1037, 46, 15, 15, '#141416'); label(F, 'POWER', 1037, 26, FAINT, 6);
    [1006, 1083].forEach((x, i) => {
      meter(F, x, 164, 18, 6, { vert: true, lit: i ? 8 : 11 });
      ['24', '18', '12', '6', '0', '-12', '-24'].forEach((t, k) => label(F, t, x - 20, 62 + k * 17, FAINT, 4.6));
      label(F, 'CH ' + 'AB'[i], x, 186, WHITE, 7);
    });
  }, { find: 'rupert neve designs portico ii master buss processor' });

  add('mbt', 'Compressors & gates', 'Master Bus Transformer', 2, (F) => {
    F.panel('#2a2b2e', { finish: 'satin' });
    F.ears([[74, 36], [74, 178], [1128, 36], [1128, 178]]);
    [[92, 151, 'INPUT'], [250, 180, 'EQUALIZER'], [434, 248, 'COLOR COMP'], [688, 107, 'WIDTH'], [803, 165, 'SUPER SILK'], [974, 128, 'OUTPUT']].forEach(([x, w, t]) => {
      F.rect(x, 8, w, 208, null, { r: 12, stroke: 'rgba(236,236,232,0.6)', sw: 1.6 });
      label(F, t, x + w / 2, 21, WHITE, 8.5);
    });
    F.text('MBT', 45, 96, 19, WHITE); label(F, 'Master Bus', 45, 118, FAINT, 6.5); label(F, 'Transformer', 45, 129, FAINT, 6.5);
    const kn = (x, y, kind, t, a, r = 20) => { F.knob(x, y, r, kind, { a }); if (t) label(F, t, x, y + r + 15); };
    label(F, 'HPF FREQ', 207, 42); kn(207, 76, 'navy', '', -55);
    F.dot(122, 96, 6, '#8d9196'); F.dot(150, 96, 6, '#8d9196'); label(F, 'L  CAL  R', 136, 82, FAINT, 5.5);
    kn(128, 162, 'red', 'INPUT TRIM', -30, 22); F.led(207, 162, '#9be03a', 7); label(F, 'HPF IN', 207, 180);
    label(F, 'LF FREQ', 290, 42); kn(290, 76, 'navy', '', -45); label(F, 'HF FREQ', 390, 42); kn(390, 76, 'navy', '', 20);
    kn(290, 162, 'red', 'LF', 0); F.led(339, 162, '#9be03a', 7); label(F, 'EQ IN', 339, 180); kn(390, 162, 'red', 'HF', 15);
    label(F, 'S/C HPF', 490, 42); kn(490, 76, 'navy', '', -80);
    label(F, 'GAIN', 558, 62); label(F, 'REDUCTION', 558, 73); F.dot(558, 90, 6, '#333438');
    label(F, 'BLEND %', 626, 42); kn(626, 76, 'white', '', -20);
    kn(468, 162, 'navy', 'THRESHOLD', -100); F.led(512, 162, '#9be03a', 7); label(F, 'COMP IN', 512, 180);
    kn(558, 162, 'white', 'RELEASE', 10); F.button(601, 162, 11, 11); label(F, 'RATIO', 601, 180); kn(646, 162, 'red', 'GAIN', -65);
    label(F, 'HPF', 742, 42); kn(742, 76, 'navy', '', 55); F.led(711, 162, '#d8ee3a', 7); label(F, 'WIDTH IN', 711, 180); kn(765, 162, 'navy', 'WIDTH', -10);
    label(F, 'BLUE', 835, 42); kn(835, 76, 'navy', '', -90); label(F, 'DRIVE', 883, 80); label(F, 'RED', 930, 42); kn(930, 76, 'red', '', 70);
    F.led(831, 162, '#b05cff', 8); label(F, 'SILK IN', 831, 180); kn(883, 162, 'white', 'HARMONICS', -30); F.led(933, 162, '#ffc022', 7); label(F, 'ZENER', 933, 180);
    F.button(1010, 82, 18, 18, '#ff3b30', { lit: true }); label(F, 'BYPASS', 1010, 58); label(F, 'ALL', 1010, 100);
    kn(1012, 162, 'red', 'OUTPUT TRIM', -20, 22);
    label(F, 'OUTPUT', 1075, 40); meter(F, 1075, 164, 16, 7, { vert: true, lit: 10 });
    ['24', '18', '12', '6', '0', '-6'].forEach((t, k) => label(F, t, 1058, 58 + k * 21, FAINT, 4.8));
    F.led(1075, 182, '#d8ee3a', 6); label(F, 'POWER', 1075, 198, FAINT, 5.5);
  }, { find: 'rupert neve designs master bus buss transformer mbt' });

  add('orbit-5057', 'Preamps & channel strips', '5057 Orbit summing', 1, (F) => {
    F.panel('#2b333d', { finish: 'satin' });
    F.ears([[73, 20], [73, 90], [603, 53], [1127, 18], [1127, 90]]);
    F.text('5057', 75, 33, 9.5, WHITE); F.text('ORBIT', 75, 52, 12, WHITE); label(F, '16 X 2 SUMMING MIXER', 75, 70, FAINT, 5.5);
    label(F, 'MONO', 303, 51, WHITE, 7);
    [197, 266, 335, 405].forEach((x, i) => { F.button(x, 75, 15, 15); label(F, `${i * 2 + 1}/${i * 2 + 2}`, x, 95, WHITE, 6.5); });
    F.button(686, 77, 16, 16, '#ff4a22', { lit: true }); label(F, 'SILK', 686, 97);
    label(F, 'TEXTURE', 740, 40); F.knob(740, 72, 20, 'white', { a: -55 }); label(F, 'MIN  MAX', 740, 101, FAINT, 5.5);
    label(F, 'SIGNAL', 822, 58); label(F, 'LEFT', 822, 68); F.offled(822, 84, '#3aff6a', 5);
    label(F, 'TRIM', 890, 22); F.knob(890, 62, 22, 'red', { a: -175, nums: ['-18', '-12', '-6', '-3', '0'] });
    label(F, 'SIGNAL', 955, 58); label(F, 'RIGHT', 955, 68); F.offled(955, 84, '#3aff6a', 5);
    F.led(1075, 86, '#7be03a', 6); label(F, 'POWER', 1075, 72, FAINT, 5.5);
  }, { find: 'rupert neve designs 5057 orbit summing mixer' });

  add('satellite-5059', 'Preamps & channel strips', '5059 Satellite summing', 2, (F) => {
    F.panel('#2f3b46', { finish: 'satin' });
    F.ears([[73, 46], [73, 176], [1127, 46], [1127, 176], [603, 138]]);
    label(F, '5059', 55, 82, WHITE, 8.5); F.text('SATELLITE', 55, 99, 9.5, WHITE); label(F, '16 x 2+2', 55, 113, FAINT, 6); label(F, 'Summing Mixer', 55, 123, FAINT, 6);
    F.rect(103, 18, 847, 184, null, { r: 6, stroke: 'rgba(236,236,232,0.65)', sw: 1.8 });
    for (let i = 0; i < 16; i++) {
      const col = i % 8, row = i >> 3, x0 = 103 + col * 105.9, y0 = row ? 110 : 18;
      if (col) F.line(x0, y0 + 4, x0, y0 + 88, 'rgba(236,236,232,0.5)', 1.4);
      label(F, String(i + 1), x0 + 74, y0 + (row ? 14 : 14), WHITE, 9);
      F.knob(x0 + 24, y0 + (row ? 20 : 35), 19, 'red', { a: ((i * 37) % 90) - 45 });
      [65, 89].forEach((bx) => F.button(row ? x0 + bx - 46 : x0 + bx, row ? y0 + 63 : y0 + 35, 12, 12));
      F.knob(x0 + 77, y0 + (row ? 63 : 72), 15, 'navy', { a: ((i * 53) % 80) - 40 });
      label(F, 'LEVEL', x0 + 24, y0 + (row ? 46 : 61), FAINT, 4.6);
    }
    F.line(103, 110, 950, 110, 'rgba(236,236,232,0.5)', 1.4);
    [[53, 0], [173, 1]].forEach(([y, i]) => {
      F.button(968, y, 15, 15, '#ff6a1a', { lit: true });
      F.knob(1003, y - 3, 17, 'white', { a: -30 }); label(F, 'TEXTURE', 1003, y + 24, FAINT, 5.5);
      F.knob(1070, y - 2, 23, 'red', { a: -20 }); label(F, 'STEREO ' + (i + 1), 1070, y + 34, FAINT, 6);
    });
    F.led(1030, 108, '#3aa0ff', 8); label(F, 'POWER', 1030, 96, FAINT, 5.5);
  }, { find: 'rupert neve designs 5059 satellite shelford summing mixer' });

  add('mbc', 'Preamps & channel strips', 'Master Buss Converter', 1, (F) => {
    F.panel('#1c1d20', { finish: 'satin' });
    F.ears([[73, 20], [73, 92], [1127, 20], [1127, 90], [533, 56]]);
    F.text('MBC', 1150, 56, 14, WHITE);
    [415, 785].forEach((x) => F.line(x, 12, x, 100, FAINT, 2));
    [0, 700].forEach((dx, i) => {
      label(F, 'CHANNEL ' + 'AB'[i], 250 + dx, 40, WHITE, 7);
      meter(F, 165 + dx, 16, 26, 7.6, { size: 5 }); meter(F, 294 + dx, 29, 10, 7.6, { size: 5, lit: 6 });
      F.button(127 + dx, 31, 17, 17, '#f2efd8', { lit: true }); label(F, 'S/C HPF', 127 + dx, 12);
      F.knob(124 + dx, 75, 18, 'navy', { a: -70 }); label(F, 'FREQ', 124 + dx, 103, FAINT, 5.5);
      F.knob(206 + dx, 75, 18, 'red', { a: 20 }); label(F, 'GAIN', 206 + dx, 103, FAINT, 5.5);
      F.knob(290 + dx, 75, 18, 'navy', { a: 65 }); label(F, 'THRESHOLD', 290 + dx, 103, FAINT, 5.5);
      F.knob(372 + dx, 75, 18, 'white', { a: -40 }); label(F, 'RELEASE', 372 + dx, 103, FAINT, 5.5);
    });
    ['44.1', '48', '88.2', '96', '176.4', '192'].forEach((t, k) => { if (k === 1) F.led(437, 20 + k * 14, '#ffd23a', 3.5); else F.offled(437, 20 + k * 14, '#ffd23a', 3.5); label(F, t, 462, 20 + k * 14, FAINT, 5); });
    label(F, 'SAMPLE RATE', 511, 12, FAINT, 5.5); F.button(511, 31, 17, 17); F.button(511, 83, 17, 17, '#f2efd8', { lit: true }); label(F, 'WORD CLOCK', 511, 102, FAINT, 5.5);
    ['-20', '-18', '-16', '-14'].forEach((t, k) => { F.offled(551, 24 + k * 20, '#ff9a22', 3.5); label(F, t + ' dBFS', 578, 24 + k * 20, FAINT, 4.6); });
    label(F, 'ADC CAL', 618, 12, FAINT, 5.5); F.button(618, 28, 16, 16); F.button(618, 82, 17, 17, '#f2efd8', { lit: true }); label(F, 'LIMITER IN', 618, 102, FAINT, 5.5);
    label(F, 'TRANSFORMER', 682, 12, FAINT, 5.5); F.button(682, 30, 18, 18, '#f7e7a8', { lit: true }); F.button(681, 82, 17, 17, '#ff5a3a', { lit: true }); label(F, 'LINK', 681, 102, FAINT, 5.5);
    F.line(696, 30, 732, 30, FAINT, 2); F.button(746, 30, 18, 18, '#3a86ff', { lit: true }); label(F, 'SILK', 746, 12, FAINT, 5.5);
    F.knob(744, 70, 16, 'white', { a: -45 }); label(F, 'TEXTURE', 744, 101, FAINT, 5.5);
  }, { find: 'rupert neve designs mbc master buss converter' });

  add('optofet', 'Compressors & gates', 'OptoFET compressor', 1, (F) => {
    F.panel('#1e2025', { finish: 'satin' });
    F.ears([[74, 20], [74, 90], [1127, 17], [1127, 91], [673, 56]]);
    F.text('OptoFET', 52, 47, 12, WHITE); label(F, 'DUAL STAGE', 52, 62, FAINT, 6); label(F, 'COMPRESSOR', 52, 73, FAINT, 6);
    [170, 505, 672, 1013].forEach((x) => F.line(x, 10, x, 101, FAINT, 2));
    F.led(128, 20, '#8a8a8a', 4); label(F, 'SIGNAL', 128, 10, FAINT, 5);
    F.knob(125, 79, 21, 'red', { a: -55 }); label(F, 'INPUT', 125, 106, FAINT, 5.5);
    [[0, 'FET'], [507, 'OPTO']].forEach(([dx, t], i) => {
      label(F, 'ATTACK', 204 + dx, 12, FAINT, 6); F.knob(204 + dx, 38, 17, 'white', { a: -50 });
      F.button(204 + dx, 82, 13, 13, '#2a2b2f'); label(F, t + ' IN', 204 + dx, 101, FAINT, 5.5);
      F.knob(259 + dx, 80, 17, 'navy', { a: -40 }); label(F, 'THRESHOLD', 259 + dx, 105, FAINT, 5.5);
      F.button(313 + dx, 82, 13, 13, '#2a2b2f'); label(F, 'SC HPF', 313 + dx, 101, FAINT, 5.5);
      label(F, t, 312 + dx, 12, WHITE, 6); meter(F, 282 + dx, 27, 9, 7.4, { size: 5, lit: 0 }); label(F, 'GR', 356 + dx, 22, FAINT, 5);
      F.knob(364 + dx, 80, 18, 'red', { a: i ? -15 : 30 }); label(F, 'GAIN', 364 + dx, 105, FAINT, 5.5);
      label(F, 'RELEASE', 419 + dx, 12, FAINT, 6); F.knob(419 + dx, 38, 17, 'white', { a: 10 });
      F.dot(418 + dx, 84, 7, '#e8e8e4'); label(F, 'RATIO', 420 + dx, 101, FAINT, 5.5);
      label(F, i ? 'BLOOM' : 'GRIT', 470 + dx, 18, FAINT, 6); F.button(470 + dx, 37, 13, 13, '#2a2b2f');
      F.knob(470 + dx, 80, 17, 'white', { a: 120 }); label(F, 'BLEND %', 470 + dx, 105, FAINT, 5.5);
    });
    label(F, 'BYPASS ALL', 535, 17, FAINT, 5.5); F.button(535, 36, 14, 14, '#2a2b2f');
    label(F, 'X-OVER IN', 590, 17, FAINT, 5.5); F.button(590, 36, 14, 14, '#2a2b2f');
    label(F, 'FLIP', 637, 14, FAINT, 5.5); F.button(637, 33, 16, 16, '#ff2d22', { lit: true });
    [0, 1].forEach((k) => { F.offled(530, 68 + k * 18, '#7be03a', 4); F.led(637, 68 + k * 18, k ? '#ffc022' : '#7be03a', 4); });
    F.knob(590, 80, 18, 'navy', { a: -20 }); label(F, 'CROSSOVER', 590, 105, FAINT, 5.5);
    label(F, 'OUTPUT', 1057, 12, FAINT, 6); meter(F, 1027, 27, 9, 7.4, { size: 5 });
    F.knob(1053, 80, 22, 'red', { a: -10 }); label(F, 'OUTPUT', 1053, 108, FAINT, 5.5);
    F.led(1094, 84, '#7be03a', 6); label(F, 'POWER', 1094, 70, FAINT, 5.5);
  }, { find: 'rupert neve designs optofet compressor' });

  add('rmp-d8', 'Preamps & channel strips', 'RMP-D8 preamp', 2, (F) => {
    F.panel('#19191c', { finish: 'matte' });
    F.ears([[73, 50], [73, 176], [1127, 50], [1127, 176]]);
    F.rect(95, 8, 1010, 206, null, { r: 4, stroke: 'rgba(0,0,0,0.6)', sw: 3 });
    F.text('RMP-D8', 1150, 114, 13, WHITE);
    F.dot(137, 144, 15, '#202124'); label(F, 'POWER', 137, 170);
    ['NETWORK', 'PRIMARY', 'SECONDARY'].forEach((t, k) => { label(F, t, 205, 48 + k * 14, FAINT, 5.5); });
    ['A', 'B'].forEach((t, k) => { label(F, t, 222, 115 + k * 13, FAINT, 5.5); }); F.led(232, 115, '#9be03a', 3.5); label(F, 'PSU', 248, 122, FAINT, 5.5);
    F.line(232, 45, 232, 140, 'rgba(236,236,232,0.4)', 1.5);
    ['44.1 kHz', '48 kHz', '88.2 kHz', '96 kHz', '176.4 kHz', '192 kHz', 'Pull-Up', 'Pull-Down'].forEach((t, k) => label(F, t, 300, 49 + k * 12.6, FAINT, 5));
    F.line(327, 45, 327, 142, 'rgba(236,236,232,0.4)', 1.5); F.led(327, 61, '#9be03a', 4);
    [['#ff3b30', '+48v', 44], ['#ffd27a', 'POLARITY', 94], ['#7be03a', 'HPF', 145]].forEach(([c, t, y]) => { F.button(389, y, 20, 20, c, { lit: true }); label(F, t, 389, y + 20, FAINT, 5.5); });
    for (let i = 0; i < 8; i++) {
      const x = 450 + i * 34.6;
      F.rect(x - 5, 40, 10, 103, '#0b0b0d', { r: 3 });
      meter(F, x, 138, 12, 8.4, { vert: true, size: 6, lit: [10, 8, 11, 7, 0, 0, 0, 0][i] });
      F.button(x, 174, 19, 19, i ? '#e8e8e4' : '#8ee060', { lit: !i }); label(F, String(i + 1), x, 196, WHITE, 8);
    }
    ['O/L', '-3', '-6', '-9', '-12', '-18', '-30', '-60'].forEach((t, k) => label(F, t, 432, 44 + k * 13.5, FAINT, 5));
    F.lcd(730, 54, 105, 74, { bg: '#08140c', fg: '#7dffb0', lines: ['+48V HPF', '+30dB', 'Channel 1'], size: 13 });
    F.button(786, 174, 16, 16); label(F, 'CONFIG', 786, 196);
    [['PAD', 44], ['LINE', 94], ['RESET', 146]].forEach(([t, y]) => { F.button(890, y, 18, 18); label(F, t, 890, y + 20, FAINT, 6); });
    F.wheel(1005, 94, 45, '#c4222b'); label(F, 'ADJUST', 1005, 168, FAINT, 7);
  }, { find: 'rupert neve designs rmp-d8 rmp d8 dante preamp' });


  // AMS style: a ring of white dots round a switched knob
  const dots = (F, x, y, r, col = '#e9eef2') => { for (let i = 0; i < 25; i++) { const t = (-150 + i * 12.5) * Math.PI / 180; F.circle(x + Math.sin(t) * r, y - Math.cos(t) * r, 1.8, col); } };
  const neveKnob = (F, x, y, r, kind, a) => { dots(F, x, y, r * 1.14); F.knob(x, y, r * 0.86, kind, { a, scale: false, style: 'skirt', dot: false }); };
  // tall white push switches, as on the desk-style preamps
  const keys = (F, x, y, h = 56) => { [y, y + h * 0.52].forEach((yy) => { F.rect(x - 11, yy, 22, h * 0.48, '#f3f1ea', { r: 3, stroke: '#1a1a1a', sw: 1.2 }); F.rect(x - 8, yy + h * 0.14, 16, 2, 'rgba(0,0,0,0.35)'); }); };
  const sevenSeg = (F, x, y, t) => { F.rect(x - 22, y - 13, 44, 26, '#1b0705', { r: 2 }); F.text(t, x, y + 1, 17, '#ff4a2e', { font: 'mono' }); };

  add('1073spx', 'Preamps & channel strips', '1073SPX preamp & EQ', 1, (F) => {
    F.panel('#2b3f55', { finish: 'satin' });
    F.ears([[65, 37], [65, 91], [1134, 40], [1134, 91]]);
    keys(F, 87, 30); keys(F, 238, 30); keys(F, 268, 30); keys(F, 816, 30); keys(F, 845, 30);
    F.xlr(164, 50, 28, { combo: true }); label(F, 'XLR: MIC I/P', 170, 87, WHITE, 5.5); label(F, 'JACK: LINE I/P', 170, 96, WHITE, 5.5);
    F.led(216, 39, '#ff3b30', 6);
    F.jack(323, 58, 12); label(F, 'DI I/P', 323, 92, WHITE, 5.5);
    neveKnob(F, 401, 58, 33, 'red', -20); label(F, 'LINE', 432, 18, WHITE, 6); label(F, 'MIC', 362, 98, WHITE, 6); label(F, 'OFF', 355, 62, WHITE, 5.5); label(F, 'OFF', 448, 98, WHITE, 5.5);
    [[494, 'grey', 0, '≺'], [580, 'grey', -35, '⋈'], [668, 'grey', 20, '≻'], [755, 'blue', -80, '⌒']].forEach(([x, k, a, g]) => { neveKnob(F, x, 60, 30, k, a); label(F, g, x, 15, WHITE, 8); });
    ['44', '48', '88', '96', '176', '192', 'WCK', 'AES', 'INT'].forEach((t, i) => { label(F, t, 892 + i * 19, 12, WHITE, 4.6); F.offled(892 + i * 19, 24, '#ff3b30', 3); });
    ['#ff3b30', '#ff9a22', '#35e06a'].forEach((c, i) => F.led(900 + i * 15, 58, c, 4));
    ['I/P', 'EQ', 'DIP'].forEach((t, i) => label(F, t, 900 + i * 15, 47, WHITE, 4.6));
    F.knob(972, 52, 17, 'silver', { a: 20, scale: false }); dots(F, 972, 52, 23); label(F, 'LEVEL', 1012, 54, WHITE, 5.5);
    meter(F, 918, 94, 8, 13, { size: 7, lit: 6, cols: ['#35e06a', '#35e06a', '#f4c331', '#ff9a22', '#f0453a'] });
    F.button(1097, 66, 36, 18); label(F, 'POWER', 1097, 82, WHITE, 5.5); F.led(1097, 94, '#ff3b30', 5);
    F.text('1073 SPX', 1152, 68, 9, WHITE);
  }, { find: 'neve ams rupert 1073 spx preamp eq' });

  add('1073dpx', 'Preamps & channel strips', '1073DPX dual preamp & EQ', 2, (F) => {
    F.panel('#2b3f55', { finish: 'satin' });
    F.ears([[65, 40], [65, 180], [1134, 40], [1134, 180]]);
    [0, 107].forEach((dy, i) => {
      keys(F, 87, 20 + dy, 72); keys(F, 238, 20 + dy, 72); keys(F, 268, 20 + dy, 72); keys(F, 816, 20 + dy, 72); keys(F, 845, 20 + dy, 72);
      F.xlr(164, 48 + dy, 28, { combo: true }); label(F, 'XLR: MIC I/P  JACK: LINE I/P', 172, 90 + dy, WHITE, 5.2);
      F.led(216, 37 + dy, '#ff3b30', 6); F.jack(323, 60 + dy, 12); label(F, 'DI I/P', 323, 88 + dy, WHITE, 5.5);
      neveKnob(F, 401, 56 + dy, 32, 'red', i ? -35 : 5); label(F, 'MIC', 362, 92 + dy, WHITE, 5.5); label(F, 'LINE', 432, 20 + dy, WHITE, 5.5);
      [[494, 'grey', 10, '≺'], [580, 'grey', -25, '⋈'], [668, 'grey', 40, '≻'], [755, 'blue', -70, '⌒']].forEach(([x, k, a, g]) => { neveKnob(F, x, 57 + dy, 30, k, a + i * 30); label(F, g, x, 14 + dy, WHITE, 8); });
      ['#ff3b30', '#ff9a22', '#35e06a'].forEach((c, k) => F.led(898 + k * 15, 55 + dy, c, 4));
      F.knob(970, 52 + dy, 18, 'silver', { a: -10 + i * 40, scale: false }); dots(F, 970, 52 + dy, 25); label(F, 'LEVEL', 970, 17 + dy, WHITE, 5.5);
      meter(F, 918, 93 + dy, 8, 13, { size: 7, lit: 5 + i, cols: ['#35e06a', '#35e06a', '#f4c331', '#ff9a22', '#f0453a'] });
    });
    F.line(100, 107, 1012, 107, 'rgba(233,238,242,0.6)', 1.6);
    label(F, 'VOLUME', 1080, 30, WHITE, 5.5); F.knob(1080, 55, 15, 'silver', { a: -30, scale: false });
    ['1', '1+2', '2'].forEach((t, k) => F.led(1018 + k * 16, 55, '#35e06a', 3.5));
    F.line(1074, 72, 1040, 112, 'rgba(233,238,242,0.6)', 1.4); F.line(1040, 112, 1040, 152, 'rgba(233,238,242,0.6)', 1.4); F.jack(1040, 168, 13);
    F.button(1097, 170, 36, 18); label(F, 'POWER', 1097, 186, WHITE, 5.5); F.led(1097, 201, '#ff3b30', 5);
    F.text('1073', 1134, 112, 12, WHITE); F.text('DPX', 1134, 132, 10, WHITE);
  }, { find: 'neve ams rupert 1073 dpx dual preamp eq' });

  add('1073opx', 'Preamps & channel strips', '1073OPX 8-channel preamp', 2, (F) => {
    F.panel('#2c4057', { finish: 'satin' });
    F.ears([[65, 45], [65, 185], [1133, 45], [1133, 185]]);
    const show = ['15', '15', '15', '12', '16', '15', '19', '18'];
    for (let i = 0; i < 8; i++) {
      const x0 = 82 + 118.3 * i;
      F.line(x0, 8, x0, 213, 'rgba(233,238,242,0.55)', 1.6);
      [['#f1efe8', 28], ['#ffe44a', 55], ['#f1efe8', 84]].forEach(([c, y]) => F.button(x0 + 14, y, 18, 18, c));
      neveKnob(F, x0 + 70, 56, 34, 'red', ((i * 41) % 120) - 70);
      sevenSeg(F, x0 + 36, 115, show[i]);
      F.led(x0 + 90, 115, '#35e06a', 4.5);
      F.xlr(x0 + 34, 167, 28, { combo: true });
      [['#f1efe8', 141], ['#ffe44a', 168], ['#ffe44a', 197]].forEach(([c, y]) => F.button(x0 + 92, y, 19, 19, c, { lit: y === 168 }));
      label(F, String(i + 1), x0 + 56, 214, WHITE, 8);
    }
    F.line(1029, 8, 1029, 213, 'rgba(233,238,242,0.55)', 1.6);
    for (let k = 0; k < 6; k++) { F.led(1042 + k * 13, 56, '#ffc022', 3.5); F.led(1042 + k * 13, 74, k < 2 ? '#3aa0ff' : '#ff3b30', 3.5); }
    F.button(1057, 106, 22, 22, '#3a7bff', { lit: true }); F.button(1087, 106, 20, 20, '#ffd3d3'); F.button(1040, 143, 20, 20, '#f1efe8');
    F.jack(1040, 182, 13); F.knob(1098, 186, 17, 'silver', { a: -40 }); label(F, 'HP LEVEL', 1098, 214, WHITE, 5.5);
    F.text('1073', 1160, 140, 11, WHITE); F.text('OPX', 1160, 160, 11, WHITE);
  }, { find: 'neve ams rupert 1073 opx octa preamp 8 channel' });

  add('neve-8801', 'Preamps & channel strips', '8801 channel strip', 1, (F) => {
    F.panel('#3d5266', { finish: 'satin' });
    F.ears([[68, 30], [68, 92], [1134, 30], [1134, 92]]);
    F.xlr(112, 57, 30, { combo: true }); label(F, 'MIC I/P', 112, 100, WHITE, 5.5);
    [[170, 30], [170, 80], [256, 30], [256, 78]].forEach(([x, y]) => F.button(x, y, 26, 24, '#f4e8c4'));
    for (let k = 0; k < 5; k++) F.led(192 + k * 10, 32, k < 3 ? '#35e06a' : '#ff3b30', 3);
    F.knob(211, 75, 20, 'red', { a: -50, nums: [] }); label(F, 'I/P GAIN', 211, 104, WHITE, 5.5);
    [[322, 36, 'blue'], [292, 75, 'blue'], [353, 77, 'silver'], [385, 36, 'maroon'], [415, 77, 'maroon'], [447, 36, 'maroon'], [478, 77, 'blue'], [510, 36, 'blue'], [541, 77, 'silver'], [571, 36, 'silver']].forEach(([x, y, k], i) => F.knob(x, y, 16, k, { a: ((i * 67) % 140) - 70, steps: 9 }));
    [[353, 25], [415, 25], [478, 25], [541, 25]].forEach(([x, y]) => F.led(x, y, '#ffc022', 4.5));
    F.led(294, 22, '#ff3b30', 4); F.led(322, 93, '#ff3b30', 4);
    [[615, 34], [648, 34], [682, 34], [682, 76], [648, 76]].forEach(([x, y], i) => F.button(x, y, 24, 24, i === 4 ? '#d9dcdf' : '#f4e2a8'));
    meter(F, 582, 72, 7, 7.5, { size: 5, lit: 5 }); meter(F, 582, 90, 7, 7.5, { size: 5, lit: 2 }); label(F, 'GR', 600, 101, WHITE, 5);
    label(F, 'DYNAMICS', 450, 8, WHITE, 6); label(F, 'EQ', 860, 8, WHITE, 6);
    [[748, 36, 'maroon'], [718, 76, 'blue'], [810, 36, 'maroon'], [780, 76, 'blue'], [873, 36, 'silver'], [840, 76, 'silver'], [938, 36, 'maroon'], [903, 76, 'blue'], [998, 36, 'maroon'], [968, 76, 'blue']].forEach(([x, y, k], i) => F.knob(x, y, 17, k, { a: ((i * 71) % 130) - 65, steps: 9, style: 'skirt' }));
    F.led(718, 24, '#ffc022', 5); F.led(966, 24, '#ffc022', 5);
    F.button(1048, 30, 26, 24, '#e8f0dd'); label(F, 'DIGITAL', 1048, 10, WHITE, 5);
    F.knob(1078, 73, 19, 'red', { a: -30, steps: 9 }); label(F, 'O/P', 1078, 101, WHITE, 5.5);
    for (let k = 0; k < 6; k++) { F.led(1025 + k * 9, 58, '#35e06a', 3); F.led(1025 + k * 9, 90, k > 3 ? '#ff3b30' : '#ffc022', 3); }
    F.text('8801', 1155, 58, 12, WHITE);
  }, { find: 'neve ams rupert 8801 channel strip' });

  add('neve-33609', 'Compressors & gates', '33609/N stereo comp', 2, (F) => {
    const ink = '#eef2f6';
    F.panel('#46576d', { finish: 'satin' });
    F.ears([[64, 40], [64, 180], [1132, 40], [1132, 180]]);
    [[80, 10, 228, 95, 'LIMIT 1'], [80, 112, 228, 98, 'LIMIT 2'], [316, 10, 370, 95, 'COMPRESS 1'], [316, 112, 370, 98, 'COMPRESS 2'], [694, 10, 90, 200, ''], [1055, 14, 63, 196, '']].forEach(([x, y, w, h, t]) => {
      F.rect(x, y, w, h, null, { r: 6, stroke: 'rgba(230,236,242,0.6)', sw: 1.4 });
      if (t) label(F, t, x + w / 2, y + h - 8, ink, 7);
    });
    [0, 94].forEach((dy, i) => {
      [[119, 'threshold dBu'], [189, 'recovery ms']].forEach(([x, t]) => { label(F, t, x, 24 + dy, ink, 5.4); F.knob(x, 57 + dy, 19, 'sky', { a: i ? -40 : -60, style: 'ring', steps: 9, scaleR: 1.25 }); });
      [[357, 'threshold dBu'], [428, 'recovery ms'], [498, 'gain'], [568, 'ratio']].forEach(([x, t], k) => { label(F, t, x, 24 + dy, ink, 5.4); F.knob(x, 57 + dy, 19, 'sky', { a: [-50, -20, -30, 10][k] + i * 8, style: 'ring', steps: 9 }); });
      [255, 290, 633, 670].forEach((x, k) => F.toggle(x, 62 + dy, { up: (k + i) % 2 === 0 }));
      F.toggle(714, 58 + dy, { up: true }); F.toggle(750, 58 + dy, { up: !i }); F.led(773, 50 + dy, '#ff7a1a', 5); F.led(733, 72 + dy, '#ff7a1a', 5);
    });
    label(F, 'bypass', 714, 30, ink, 5.4); label(F, 'mono', 750, 30, ink, 5.4); label(F, 'external', 750, 122, ink, 5.4);
    [[805, 30, 'gain reduction 1'], [930, 94, 'gain reduction 2']].forEach(([x, y, t]) => {
      label(F, t, x + 55, y - 8, ink, 5.4);
      F.rect(x - 4, y - 2, 118, 86, '#15161a', { r: 6 });
      F.vu(x + 5, y + 4, 100, 46, { face: 'black', label: 'dB', bezel: 2, foot: 'rgba(0,0,0,0)' });
    });
    F.lamp(1090, 112, 17, '#ff3b28');
    F.text('33609/N DISCRETE', 808, 170, 8, ink, { align: 'left' }); F.text('PRECISION STEREO', 808, 188, 8, ink, { align: 'left' }); F.text('LIMITER/COMPRESSOR', 808, 205, 8, ink, { align: 'left' });
  }, { find: 'neve ams rupert 33609 stereo limiter compressor' });

  add('neve-2254', 'Compressors & gates', '2254/R compressor', 1, (F) => {
    F.panel('#24394b', { finish: 'satin' });
    F.ears([[68, 22], [68, 90], [1134, 22], [1134, 90]]);
    const big = (x, a, t) => { neveKnob(F, x, 56, 34, 'grey', a); label(F, t, x, 101, WHITE, 5.4); };
    big(162, -60, 'LIMIT LEVEL dBu'); big(262, 20, 'LIMIT RECOVERY'); big(468, -30, 'COMPRESS RATIO'); big(566, -10, 'COMPRESS THRESHOLD'); big(666, -40, 'GAIN MAKEUP'); big(765, 30, 'COMPRESS RECOVERY');
    F.knob(357, 66, 16, 'grey', { a: -20, scale: false }); dots(F, 357, 66, 21); label(F, 'FAST ATTACK TIME', 357, 101, WHITE, 5);
    [[338, 'FAST ATTACK'], [387, 'LIMIT'], [825, 'COMPRESS']].forEach(([x, t]) => { F.button(x, 22, 24, 22, '#ffdc22', { lit: true }); label(F, t, x, 41, WHITE, 5); });
    F.line(410, 12, 410, 100, FAINT, 1.6); F.line(850, 12, 850, 100, FAINT, 1.6);
    F.button(877, 27, 22, 22, '#f2efe6'); F.button(878, 58, 23, 22, '#ffdc22', { lit: true }); F.button(878, 88, 23, 22, '#ffdc22', { lit: true });
    F.knob(930, 55, 13, 'grey', { a: -40 }); label(F, 'METER', 930, 80, WHITE, 5);
    F.rect(970, 10, 113, 100, '#0e0f12', { r: 4 });
    F.vu(977, 16, 99, 56, { face: 'white', label: 'dB', bezel: 1 });
    F.text('2254/R', 1150, 52, 11, WHITE); label(F, 'LIMITER', 1150, 68, FAINT, 5); label(F, 'COMPRESSOR', 1150, 76, FAINT, 5);
  }, { find: 'neve ams rupert 2254 limiter compressor' });

  add('vt737', 'Preamps & channel strips', 'VT-737sp tube channel strip', 2, (F) => {
    const ink = '#1d1e20';
    F.panel('#d4d5d7', { finish: 'brushed' });
    F.ears([[74, 32], [74, 178], [1126, 32], [1126, 178]]);
    F.rect(30, 72, 56, 66, '#111114', { r: 6, stroke: '#77797d', sw: 2 });
    F.text('VT', 58, 92, 17, '#f4f4f2', { font: 'serif', italic: true }); F.text('737sp', 58, 118, 10, '#f4f4f2', { font: 'serif' });
    const st = { scaleCol: ink, style: 'metal' };
    label(F, 'PREAMP GAIN', 124, 11, ink, 6); F.knob(124, 50, 27, 'silver', { ...st, a: -40, nums: ['26', '', '35', '42', '46', '', '56'] });
    label(F, 'INPUT', 204, 11, ink, 6); label(F, 'LINE · INST · MIC', 204, 88, ink, 5); F.knob(204, 50, 21, 'silver', { ...st, a: 40, steps: 3 });
    label(F, 'INPUT MODE', 284, 12, ink, 6);
    [['HIGH GAIN', 47], ['PHASE', 78], ['+48V', 110], ['FILTER', 142]].forEach(([t, y], k) => { F.button(284, y + 3, 26, 14, '#d5231c', { lit: k === 2 }); label(F, t, 284, y - 9, ink, 4.8); });
    F.line(272, 162, 296, 156, ink, 2);
    label(F, 'INSTRUMENT', 123, 108, ink, 5.6); label(F, 'HIGH Z INPUT', 123, 116, ink, 5); F.xlr(123, 166, 26, { combo: true }); F.jack(123, 166, 14);
    label(F, 'HIGH PASS', 202, 108, ink, 5.6); F.knob(202, 162, 21, 'silver', { ...st, a: -70, nums: ['30', '', '', '80', '', '', '140'] });
    label(F, 'THRESHOLD', 362, 11, ink, 6); F.knob(362, 48, 26, 'silver', { ...st, a: 20 });
    label(F, 'COMPRESSION', 441, 11, ink, 6); F.knob(441, 48, 26, 'silver', { ...st, a: -15 }); label(F, 'RATIO', 441, 86, ink, 5);
    [345, 382, 441].forEach((x) => F.button(x, 112, 27, 13, '#8e1d18'));
    label(F, 'ATTACK', 361, 132, ink, 6); F.knob(361, 165, 21, 'silver', { ...st, a: -50 }); label(F, 'FAST  SLOW', 361, 202, ink, 4.8);
    label(F, 'RELEASE', 440, 132, ink, 6); F.knob(440, 165, 21, 'silver', { ...st, a: 10 }); label(F, 'FAST  SLOW', 440, 202, ink, 4.8);
    F.rect(495, 12, 210, 196, 'rgba(255,255,255,0.18)', { r: 4, stroke: 'rgba(0,0,0,0.35)', sw: 2 });
    [[510, 26], [690, 26], [510, 194], [690, 194]].forEach(([x, y]) => F.p.screw(x * F.k, y * F.k, 7 * F.k));
    F.circle(600, 66, 76, null, {});
    F.p.c.save(); F.p.c.beginPath(); F.p.c.ellipse(600 * F.k, 66 * F.k, 90 * F.k, 46 * F.k, 0, 0, Math.PI * 2); F.p.c.clip();
    F.vu(508, 18, 184, 96, { face: 'cream', label: 'VU decibels', bezel: 0, foot: 'rgba(0,0,0,0)', needle: 0.18 }); F.p.c.restore();
    F.p.c.strokeStyle = '#8b8d91'; F.p.c.lineWidth = 3 * F.k; F.p.c.beginPath(); F.p.c.ellipse(600 * F.k, 66 * F.k, 91 * F.k, 47 * F.k, 0, 0, Math.PI * 2); F.p.c.stroke();
    F.text('VT-737sp', 600, 144, 15, ink, { font: 'serif' }); F.text('VACUUM TUBE', 600, 164, 8, ink, { font: 'serif', spacing: 1.2 });
    F.lamp(598, 188, 7, '#ff3b28');
    [['BASS', 760], ['LOW MID', 840], ['HIGH MID', 919], ['TREBLE', 998]].forEach(([t, x], k) => { label(F, t, x, 11, ink, 6); F.knob(x, 50, 25, 'silver', { ...st, a: [0, -10, 25, -30][k] }); F.knob(x, 163, 21, 'silver', { ...st, a: [-60, -20, 30, 40][k] }); label(F, 'Hz', x, 200, ink, 5); });
    label(F, 'OUTPUT', 1078, 11, ink, 6); F.knob(1080, 48, 21, 'silver', { ...st, a: -10 });
    [817, 857, 897, 937, 1050, 1090].forEach((x, k) => F.button(x, 108, 28, 13, '#8e1d18', { lit: k === 4 }));
    ['SHELF', 'HI-Q', 'FREQ', 'HI-Q', 'FREQ', 'SHELF'].forEach((t, k) => label(F, t, 760 + [0, 57, 97, 137, 177, 238][k], 92, ink, 4.6));
    F.rocker(1070, 162, 46, 30, '#141416'); label(F, 'POWER', 1070, 192, ink, 5);
  }, { find: 'avalon vt737 vt-737 737sp tube channel strip preamp compressor eq' });

  // the dbx-style dual dynamics: grouped knobs and LED strips on brushed silver
  const dynBox = (F, x, w, t, ink) => { F.rect(x, 16, w, 84, null, { r: 5, stroke: 'rgba(20,20,22,0.7)', sw: 1.6 }); label(F, t, x + w / 2, 103, ink, 5.6); };
  add('dbx-266xs', 'Compressors & gates', '266XS compressor/gate', 1, (F) => {
    const ink = '#17181a';
    F.panel('#cbced2', { finish: 'brushed' });
    F.ears([[70, 26], [70, 90], [600, 18], [1127, 22], [1127, 90]]);
    F.text('266xs', 1158, 46, 14, ink, { italic: true }); label(F, 'Compressor/Gate', 1158, 66, ink, 5.6);
    label(F, 'DYNAMICS', 34, 56, '#a3141c', 7);
    [0, 538].forEach((dx, i) => {
      label(F, 'CHANNEL ' + (i ? 'TWO' : 'ONE'), 130 + dx, 9, ink, 6);
      dynBox(F, 90 + dx, 118, 'EXPANDER/GATE', ink); dynBox(F, 213 + dx, 363, 'COMPRESSOR', ink);
      F.rect(100 + dx, 20, 32, 12, '#141416', { r: 2 }); F.led(112 + dx, 26, '#ff3b30', 3.5); F.offled(124 + dx, 26, '#35e06a', 3.5);
      F.rect(224 + dx, 20, 44, 12, '#141416', { r: 2 }); [0, 1, 2].forEach((k) => F.led(234 + k * 12 + dx, 26, ['#35e06a', '#ffc022', '#ff3b30'][k], 3.5));
      F.rect(368 + dx, 20, 108, 12, '#141416', { r: 2 }); meter(F, 375 + dx, 26, 10, 10.5, { size: 6.5, cols: ['#ff3b30'], lit: 6 });
      [[112, 'THRESHOLD'], [180, 'RATIO'], [246, 'THRESHOLD'], [318, 'RATIO'], [386, 'ATTACK'], [458, 'RELEASE'], [524, 'OUTPUT']].forEach(([x, t], k) => { F.knob(x + dx, 58, 17, 'black', { a: [-60, 10, -20, 30, -40, 50, 0][k] + i * 12, scaleCol: ink, steps: 9 }); label(F, t, x + dx, 90, ink, 4.8); });
      [282, 422, 562].forEach((x) => F.button(x + dx, 80, 13, 13, '#1d1e22'));
    });
  }, { find: 'dbx 266xs 266 xs compressor gate dual' });

  add('dbx-286s', 'Preamps & channel strips', '286S mic preamp/processor', 1, (F) => {
    const ink = '#17181a';
    F.panel('#d3d5d8', { finish: 'brushed' });
    F.ears([[70, 26], [70, 86], [598, 13], [598, 100], [1127, 26], [1127, 88]]);
    F.text('286s', 1158, 46, 16, ink, { italic: true }); label(F, 'Mic Preamp', 1158, 66, ink, 5.6); label(F, 'Processor', 1158, 75, ink, 5.6);
    label(F, 'DYNAMICS', 36, 56, '#a3141c', 7);
    [[95, 215, 'MIC PREAMP'], [358, 240, 'COMPRESSOR'], [604, 144, 'DE-ESSER'], [752, 120, 'ENHANCER'], [877, 145, 'EXPANDER/GATE'], [1028, 75, 'OUTPUT']].forEach(([x, w, t]) => { F.rect(x, 14, w, 86, null, { r: 5, stroke: 'rgba(20,20,22,0.7)', sw: 1.6 }); label(F, t, x + w / 2, 92, ink, 5.6); });
    [[137, 'GAIN'], [388, 'DRIVE'], [448, 'DENSITY'], [632, 'FREQUENCY'], [694, 'THRESHOLD'], [780, 'LF DETAIL'], [840, 'HF DETAIL'], [905, 'THRESHOLD'], [968, 'RATIO'], [1055, 'GAIN']].forEach(([x, t], k) => { F.knob(x, 54, 18, 'black', { a: ((k * 57) % 130) - 65, scaleCol: ink, steps: 9 }); label(F, t, x, 82, ink, 4.8); });
    F.rect(165, 66, 56, 13, '#141416', { r: 2 }); [0, 1, 2, 3].forEach((k) => F.led(174 + k * 13, 72, ['#35e06a', '#35e06a', '#ffc022', '#ff3b30'][k], 3.5));
    F.rect(482, 66, 106, 13, '#141416', { r: 2 }); meter(F, 488, 72.5, 9, 11.6, { size: 7, cols: ['#ff4f8b'], lit: 9 });
    [[237, 'PHANTOM'], [282, '80Hz HPF'], [328, 'BYPASS']].forEach(([x, t]) => { F.button(x, 74, 14, 14, '#202124'); F.offled(x + 16, 74, '#ffc022', 3.5); label(F, t, x + 6, 56, ink, 4.6); });
    F.rect(724, 72, 22, 16, '#141416', { r: 2 }); F.led(731, 80, '#35e06a', 3.5); F.offled(740, 80, '#ff3b30', 3.5);
    F.rect(998, 72, 26, 16, '#141416', { r: 2 }); F.led(1005, 80, '#35e06a', 3.5); F.led(1016, 80, '#ff3b30', 3.5);
    F.button(1090, 80, 14, 14, '#202124');
  }, { find: 'dbx 286s 286 mic preamp processor channel strip' });

  add('ua-1176', 'Compressors & gates', '1176LN limiter', 2, (F) => {
    F.panel('#17171a', { finish: 'brushed' });
    F.ears([[80, 42], [80, 170], [1117, 42], [1117, 170]]);
    const big = (x, t, a) => {
      ['∞', '48', '36', '30', '24', '18', '12', '6', '0'].forEach((s, i) => { const th = (-145 + i * 36.25) * Math.PI / 180; label(F, s, x + Math.sin(th) * 66, 119 - Math.cos(th) * 66, WHITE, 7); });
      F.knob(x, 119, 46, 'black', { a, steps: 25, scaleR: 1.1, style: 'skirt', scale: true });
      F.circle(x, 119, 24, '#c9ccd0'); F.circle(x, 119, 21, '#e8eaec'); F.line(x, 119, x + Math.sin(a * Math.PI / 180) * 20, 119 - Math.cos(a * Math.PI / 180) * 20, '#222', 3);
      label(F, t, x + 8, 196, WHITE, 7);
    };
    big(163, 'INPUT', -40); big(405, 'OUTPUT', 10);
    [['ATTACK', 71, 16], ['RELEASE', 167, 208]].forEach(([t, y, ly], i) => {
      ['1', '3', '5', '7'].forEach((s, k) => { const th = (-120 + k * 80) * Math.PI / 180; label(F, s, 597 + Math.sin(th) * 36, y - Math.cos(th) * 36, WHITE, 6.5); });
      F.knob(597, y, 19, 'silver', { a: i ? 40 : -30, steps: 7 }); label(F, t, 597, ly, WHITE, 6.5);
    });
    label(F, 'OFF', 597, 112, WHITE, 6);
    [[743, 'RATIO', ['20', '12', '8', '4'], 720], [1043, 'METER', ['GR', '+8', '+4', 'OFF'], 1083]].forEach(([x, t, vals, lx]) => {
      label(F, t, x + 9, 16, WHITE, 6.5);
      vals.forEach((s, k) => { F.rect(x - 2, 30 + k * 41, 22, 36, '#08080a', { r: 3, stroke: '#4a4c50', sw: 1.4 }); F.rect(x + 2, 34 + k * 41 + (k === (t === 'RATIO' ? 3 : 0) ? 3 : 0), 14, 28, '#2e3033', { r: 2 }); label(F, s, lx, 46 + k * 41, WHITE, 7); });
    });
    F.vu(812, 46, 184, 100, { face: 'cream', bezel: 8 });
    label(F, '1176LN  LIMITING AMPLIFIER', 905, 184, WHITE, 8);
  }, { find: 'universal audio urei 1176 1176ln limiter compressor fet' });


  // Danish blue tube units: black pointer knobs, chicken-head selectors, jewel lamps
  const BLUE = '#254a86';
  const tubeKnob = (F, x, y, r, a, o = {}) => F.knob(x, y, r, 'black', { a, style: 'skirt', scale: true, steps: 11, scaleR: 1.18, ...o });
  const head = (F, x, y, r, a) => F.knob(x, y, r, 'black', { a, style: 'chicken', scale: false });
  const nums = (F, x, y, r, list, from = -135, to = 135, size = 7, col = WHITE) => list.forEach((t, i) => { const th = (from + ((to - from) * i) / (list.length - 1)) * Math.PI / 180; F.text(t, x + Math.sin(th) * r, y - Math.cos(th) * r, size, col); });

  add('wa2a', 'Compressors & gates', 'WA-2A leveling amp', 2, (F) => {
    const y = (v) => v - 206, ink = '#1b1b1d';
    F.panel('#dadcdd', { finish: 'satin' });
    F.ears([[57, y(237)], [57, y(333)], [827, y(237)], [827, y(333)]]);
    F.text('WA-2A', 115, y(248), 15, '#c02a1e');
    F.toggle(113, y(326), { up: true }); label(F, 'LIMIT', 115, y(298), ink, 5.6); label(F, 'COMPRESS', 115, y(353), ink, 5.6);
    F.knob(172, y(326), 13, 'silver', { a: -20, scaleCol: ink, steps: 7 }); label(F, 'METER ADJUST', 172, y(353), ink, 5.4);
    [[255, 'OUTPUT GAIN', -40], [628, 'PEAK REDUCTION', 20]].forEach(([x, t, a]) => { nums(F, x, y(291), 40, ['0', '10', '20', '30', '40', '50', '60', '70', '80', '90', '100'], -150, 150, 7.5, ink); F.knob(x, y(291), 26, 'black', { a, style: 'skirt', scale: false }); F.circle(x, y(291), 10, '#d8dadd'); label(F, t, x, y(353), ink, 6); });
    F.vu(367, y(234), 150, 72, { face: 'orange', bezel: 4 });
    label(F, 'WA-2A LEVELING AMPLIFIER', 441, y(316), ink, 6.8);
    F.knob(710, y(326), 13, 'silver', { a: 30, scaleCol: ink, steps: 7 }); label(F, 'PRE-EMPHASIS', 710, y(353), ink, 5.4);
    label(F, 'GAIN REDUCTION', 768, y(214), ink, 5.6); label(F, 'OUTPUT +10', 735, y(229), ink, 5); label(F, 'OUTPUT +4', 808, y(229), ink, 5);
    F.knob(770, y(261), 22, 'black', { a: 0, style: 'skirt', scale: false }); F.circle(770, y(261), 8, '#d8dadd'); label(F, 'METER', 770, y(292), ink, 5.6);
    F.toggle(768, y(327), { up: true }); label(F, 'ON', 768, y(303), ink, 5.6); label(F, 'POWER', 768, y(353), ink, 5.6);
  }, { ref: 885, find: 'warm audio wa-2a wa2a teletronix la-2a la2a opto leveling amplifier compressor' });

  add('kt2a', 'Compressors & gates', 'KT-2A leveling amp', 2, (F) => {
    const y = (v) => v - 206, ink = '#1b1b1d';
    F.panel('#d8d6cd', { finish: 'satin' });
    F.ears([[57, y(237)], [57, y(333)], [827, y(237)], [827, y(333)]]);
    F.toggle(98, y(285), { up: true }); label(F, 'LIMIT', 98, y(261), ink, 5.6); label(F, 'COMPRESS', 98, y(310), ink, 5.6);
    F.knob(132, y(330), 8, 'silver', { a: 40, scale: false }); label(F, 'H/F SIDECHAIN', 160, y(346), ink, 4.8);
    [[237, 'OUTPUT GAIN', -30], [575, 'PEAK REDUCTION', 10]].forEach(([x, t, a]) => { nums(F, x, y(291), 39, ['0', '10', '20', '30', '40', '50', '60', '70', '80', '90', '100'], -150, 150, 7, ink); F.knob(x, y(291), 25, 'black', { a, style: 'chicken', scale: false }); label(F, t, x, y(353), ink, 6); });
    F.vu(352, y(247), 130, 66, { face: 'cream', bezel: 5 }); label(F, 'KT-2A LEVELING AMPLIFIER', 417, y(333), ink, 6);
    label(F, 'GAIN REDUCTION', 692, y(226), ink, 5.6); label(F, 'OUTPUT +10', 660, y(241), ink, 5); label(F, 'OUTPUT +4', 726, y(241), ink, 5);
    F.knob(692, y(283), 24, 'black', { a: 0, style: 'chicken', scale: false }); label(F, 'METER', 692, y(318), ink, 5.6);
    F.lamp(762, y(262), 8, '#ff9a22'); F.toggle(762, y(330), { up: true }); label(F, 'POWER', 762, y(355), ink, 5.6);
  }, { ref: 885, find: 'klark teknik kt-2a kt2a la-2a la2a opto leveling compressor' });

  add('wa76', 'Compressors & gates', 'WA76 limiter', 2, (F) => {
    const y = (v) => v - 14;
    F.panel('#1b1b1e', { finish: 'brushed' });
    F.ears([[77, y(70)], [77, y(190)], [1118, y(70)], [1118, y(190)]]);
    [[121, 74, '2.4k/600'], [121, 168, 'BYPASS'], [1078, 76, 'LINK'], [1078, 172, 'EXT SC']].forEach(([x, yy, t]) => { F.toggle(x, y(yy), { up: true }); label(F, t, x, y(yy - 32), WHITE, 6); });
    [[206, 'INPUT', -35], [397, 'OUTPUT', 0]].forEach(([x, t, a]) => { nums(F, x, y(127), 66, ['∞', '48', '36', '30', '24', '18', '12', '6', '0'], -145, 145, 7.5); F.knob(x, y(127), 43, 'black', { a, scale: true, steps: 25, scaleR: 1.1 }); F.circle(x, y(127), 22, '#d6d8db'); label(F, t, x, y(203), WHITE, 6.5); });
    [[523, 74, 'ATTACK', 'FAST  SLOW', -20], [523, 172, 'RELEASE', 'SLOW  FAST', 40]].forEach(([x, yy, t, b, a]) => { nums(F, x, y(yy), 33, ['1', '3', '5', '7'], -120, 120, 6.5); F.knob(x, y(yy), 20, 'silver', { a, steps: 7 }); label(F, t, x, y(yy - 40), WHITE, 6); label(F, b, x, y(yy + 38), WHITE, 4.8); });
    label(F, 'RATIO', 622, y(37), WHITE, 6); ['20', '12', '8', '4'].forEach((t, k) => { F.rect(612, y(51 + k * 37), 20, 33, '#0b0b0d', { r: 3, stroke: '#55575c', sw: 1.2 }); label(F, t, 598, y(68 + k * 37), WHITE, 6.5); });
    label(F, 'WA76-D LIMITING AMPLIFIER', 764, y(45), WHITE, 8.5);
    F.vu(670, y(68), 188, 84, { face: 'orange', bezel: 6 });
    F.text('WA76', 764, y(192), 18, '#ff6a1a');
    label(F, 'METER', 905, y(37), WHITE, 6); ['GR', '+8', '+4', 'OFF'].forEach((t, k) => { F.rect(894, y(51 + k * 37), 20, 33, '#0b0b0d', { r: 3, stroke: '#55575c', sw: 1.2 }); label(F, t, 930, y(68 + k * 37), WHITE, 6.5); });
    [[1011, 74, 'MIX', 'WET  DRY'], [1011, 172, 'SC HPF', '30Hz  300Hz']].forEach(([x, yy, t, b]) => { F.knob(x, y(yy), 20, 'silver', { a: -60, steps: 7 }); label(F, t, x, y(yy - 37), WHITE, 6); label(F, b, x, y(yy + 33), WHITE, 4.8); });
  }, { find: 'warm audio wa76 wa-76 1176 fet limiter compressor' });

  add('cl1b', 'Compressors & gates', 'CL 1B tube compressor', 3, (F) => {
    const y = (v) => v - 573;
    F.panel(BLUE, { finish: 'satin' });
    F.ears([[68, y(622)], [68, y(765)], [814, y(620)], [814, y(765)]], { bare: true });
    F.text('CL 1B', 68, y(676), 17, WHITE); label(F, 'COMPRESSOR', 68, y(698), WHITE, 7.5);
    nums(F, 190, y(635), 43, ['off', '-10', '0', '+10', '+20', '+30'], -135, 135, 7); tubeKnob(F, 190, y(635), 30, -40); label(F, 'GAIN', 190, y(679), WHITE, 7);
    label(F, '2:1', 275, y(662), WHITE, 7); label(F, '10:1', 361, y(662), WHITE, 7); tubeKnob(F, 318, y(635), 30, -100); label(F, 'RATIO', 318, y(679), WHITE, 7);
    nums(F, 447, y(635), 43, ['off', '0', '-10', '-20', '-30', '-40'], -135, 135, 7); tubeKnob(F, 447, y(635), 30, -10); label(F, 'THRESHOLD', 447, y(679), WHITE, 7);
    label(F, 'input', 525, y(612), WHITE, 6); label(F, 'compression', 548, y(600), WHITE, 6); label(F, 'output', 578, y(612), WHITE, 6); head(F, 550, y(640), 19, -30); label(F, 'METER', 548, y(679), WHITE, 7);
    F.vu(624, y(603), 146, 68, { face: 'cream', bezel: 5 });
    F.toggle(100, y(757), { up: false }); label(F, 'IN', 108, y(728), WHITE, 6.5);
    [[190, 'ATTACK', -60], [318, 'RELEASE', -20]].forEach(([x, t, a]) => { tubeKnob(F, x, y(750), 30, a); label(F, 'fast', x - 42, y(776), WHITE, 6); label(F, 'slow', x + 44, y(776), WHITE, 6); label(F, t, x, y(794), WHITE, 7); });
    label(F, 'fixed', 420, y(718), WHITE, 6); label(F, 'fix/man', 447, y(708), WHITE, 6); label(F, 'manual', 478, y(718), WHITE, 6); head(F, 447, y(750), 19, 40); label(F, 'attack/release SELECT', 447, y(794), WHITE, 6);
    label(F, 'off', 525, y(720), WHITE, 6); label(F, '1', 550, y(708), WHITE, 6); label(F, '2', 575, y(720), WHITE, 6); head(F, 550, y(750), 19, -35); label(F, 'sidechain BUS SELECT', 550, y(794), WHITE, 6);
    F.lamp(652, y(750), 13, '#ff6a2a');
    label(F, 'OFF', 744, y(716), WHITE, 7); label(F, 'ON', 776, y(730), WHITE, 7); F.knob(744, y(748), 20, 'black', { a: 45, scale: false });
  }, { ref: 885, find: 'tube-tech tube tech lydkraft cl1b cl 1b opto compressor' });

  add('lca2b', 'Compressors & gates', 'LCA 2B stereo compressor', 2, (F) => {
    const y = (v) => v - 831;
    F.panel(BLUE, { finish: 'satin' });
    F.ears([[68, y(860)], [68, y(962)], [815, y(860)], [815, y(962)]], { bare: true });
    F.text('LCA 2B', 45, y(897), 11, WHITE); label(F, 'COMPRESSOR', 45, y(913), WHITE, 5.6);
    [[183, 'COMPRESSOR 1'], [370, 'LIMITER 1'], [523, 'COMPRESSOR 2'], [710, 'LIMITER 2']].forEach(([x, t]) => label(F, t, x, y(838), WHITE, 6));
    [0, 343].forEach((dx) => {
      [[113, 'OUTPUT'], [180, 'RATIO'], [246, 'THRESHOLD']].forEach(([x, t], k) => { tubeKnob(F, x + dx, y(871), 20, -60 + k * 30, { scaleR: 1.2 }); label(F, t, x + dx, y(903), WHITE, 5.2); });
      meter(F, 295 + dx, y(893), 10, 4.6, { vert: true, size: 3.5, wide: 9, lit: 4, cols: ['#35e06a'] });
      F.led(336 + dx, y(853), '#ff3b30', 4); tubeKnob(F, 369 + dx, y(871), 20, 40); label(F, 'THRESHOLD', 370 + dx, y(905), WHITE, 5.2); F.toggle(333 + dx, y(898));
      [[113, 'ATTACK'], [180, 'RELEASE'], [246, 'PRESET ATT/REL']].forEach(([x, t], k) => { tubeKnob(F, x + dx, y(950), 20, -100 + k * 70); label(F, t, x + dx, y(983), WHITE, 5.2); });
      [[296, 'manual'], [350, 'link 1/2'], [388, 'bypass']].forEach(([x, t]) => { F.toggle(x + dx, y(953), { up: true }); label(F, t, x + dx, y(925), WHITE, 5); });
    });
    F.lamp(773, y(872), 12, '#ff3b28'); label(F, 'OFF', 773, y(918), WHITE, 6); F.knob(773, y(940), 19, 'black', { a: 60, scale: false });
  }, { ref: 885, find: 'tube-tech tube tech lydkraft lca2b lca 2b stereo compressor limiter' });

  add('smc2b', 'Compressors & gates', 'SMC 2B multiband', 3, (F) => {
    const y = (v) => v - 1009;
    F.panel(BLUE, { finish: 'satin' });
    F.ears([[68, y(1056)], [68, y(1200)], [815, y(1055)], [815, y(1197)]], { bare: true });
    F.text('SMC 2B', 62, y(1104), 13, WHITE); label(F, 'Stereo Multiband', 62, y(1120), WHITE, 6); label(F, 'Compressor', 62, y(1132), WHITE, 6);
    F.toggle(118, y(1132)); label(F, 'X-OVER LOW x10', 118, y(1150), WHITE, 4.8);
    tubeKnob(F, 183, y(1088), 21, 20); label(F, 'X-OVER HIGH', 183, y(1124), WHITE, 5.2);
    tubeKnob(F, 183, y(1170), 21, -40); label(F, 'X-OVER LOW', 183, y(1205), WHITE, 5.2);
    [1046, 1128, 1210].forEach((yy, r) => {
      [[261, 'THRESHOLD'], [325, 'RATIO'], [393, 'ATTACK'], [459, 'RELEASE'], [524, 'GAIN dB']].forEach(([x, t], k) => { tubeKnob(F, x, y(yy), 20, ((r * 3 + k) * 47) % 130 - 65); label(F, t, x, y(yy + 34), WHITE, 5); });
      meter(F, 578, y(yy + 22), 11, 4.4, { vert: true, size: 3.4, wide: 10, lit: 6 - r, cols: ['#35e06a'] });
      label(F, ['HIGH', 'MID', 'LOW'][r], 608, y(yy - 6), WHITE, 6); label(F, 'BAND', 608, y(yy + 6), WHITE, 6);
    });
    tubeKnob(F, 668, y(1048), 21, 0); label(F, 'BALANCE dB', 668, y(1082), WHITE, 5.2);
    tubeKnob(F, 668, y(1128), 21, -20); label(F, 'OUTPUT GAIN dB', 668, y(1162), WHITE, 5.2);
    F.toggle(669, y(1210), { up: true }); label(F, 'COMP IN', 669, y(1232), WHITE, 5.2);
    F.lamp(777, y(1086), 12, '#ff3b28'); label(F, 'OFF  ON', 776, y(1138), WHITE, 6); F.knob(776, y(1165), 19, 'black', { a: 60, scale: false });
  }, { ref: 885, find: 'tube-tech tube tech lydkraft smc2b smc 2b multiband compressor' });

  add('pe1c', 'Equalisers', 'PE 1C program EQ', 3, (F) => {
    const y = (v) => v - 1265;
    F.panel('#28517e', { finish: 'satin' });
    F.ears([[68, y(1313)], [68, y(1455)], [815, y(1313)], [815, y(1455)]], { bare: true });
    F.text('PE 1C', 100, y(1350), 18, WHITE); label(F, 'PROGRAM EQUALIZER', 100, y(1374), WHITE, 7);
    [[254, 'BOOST', -120], [367, 'ATTEN', -100], [519, 'BOOST', -60], [627, 'ATTEN', -130]].forEach(([x, t, a]) => { nums(F, x, y(1328), 44, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], -135, 135, 6.5); tubeKnob(F, x, y(1328), 31, a, { scale: false }); label(F, t, x, y(1276), WHITE, 7); });
    label(F, 'ATTEN SEL', 747, y(1277), WHITE, 7); label(F, '5', 725, y(1292), WHITE, 6); label(F, '10', 747, y(1286), WHITE, 6); label(F, '20', 770, y(1292), WHITE, 6); head(F, 747, y(1320), 19, -20);
    F.toggle(200, y(1444), { up: true }); label(F, 'IN', 200, y(1415), WHITE, 6.5);
    label(F, 'CPS', 312, y(1380), WHITE, 7); nums(F, 312, y(1442), 46, ['20', '30', '60', '100'], -60, 60, 7); head(F, 312, y(1442), 28, -60); label(F, 'LOW FREQUENCY', 312, y(1495), WHITE, 6.5);
    nums(F, 442, y(1440), 44, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], -135, 135, 6.5); tubeKnob(F, 442, y(1440), 31, -100, { scale: false }); label(F, 'BANDWIDTH', 442, y(1495), WHITE, 6.5);
    label(F, 'KCS', 573, y(1380), WHITE, 7); nums(F, 573, y(1442), 46, ['1.5', '2', '3', '4', '5', '8', '10', '12', '16'], -100, 100, 6); head(F, 573, y(1442), 28, 30); label(F, 'HIGH FREQUENCY', 573, y(1495), WHITE, 6.5);
    F.lamp(717, y(1385), 12, '#ff3b28');
    label(F, 'OFF  ON', 747, y(1410), WHITE, 6); F.knob(747, y(1440), 19, 'black', { a: 45, scale: false });
  }, { ref: 885, find: 'tube-tech tube tech lydkraft pe1c pe 1c pultec equaliser equalizer eq' });

  // grey SSL-style caps with a white pointer
  const sslKnob = (F, x, y, r, cap, a) => F.knob(x, y, r, cap, { a, style: 'ring', steps: 11, scaleR: 1.2 });

  add('buscomp', 'Compressors & gates', 'Bus Compressor Classic', 1, (F) => {
    const y = (v) => v - 254;
    F.panel('#1f1e1d', { finish: 'brushed' });
    F.ears([[80, y(270)], [80, y(345)], [1120, y(270)], [1120, y(345)]]);
    F.rect(104, y(256), 115, 104, '#0c0c0d', { r: 3 }); F.vu(113, y(262), 98, 48, { face: 'black', label: 'dB COMPRESSION', bezel: 1, foot: 'rgba(0,0,0,0)' });
    label(F, 'BUS', 44, y(296), WHITE, 9); label(F, 'DYNAMICS', 44, y(312), FAINT, 5.6);
    [['THRESHOLD', 281], ['ATTACK', 373], ['RATIO', 469], ['RELEASE', 564], ['MAKE-UP', 661], ['S/C HPF', 756], ['VCA DRIVE', 849]].forEach(([t, x], k) => { label(F, t, x, y(271), WHITE, 6); sslKnob(F, x, y(309), 21, 'grey', [-90, -30, -60, 80, -90, -10, -50][k]); });
    F.led(822, y(334), '#7be03a', 5);
    [[936, 'COMPRESSOR'], [1022, 'EXTERNAL S/C']].forEach(([x, t]) => { F.button(x, y(309), 40, 40, '#ffb21a', { lit: true }); label(F, t, x, y(271), WHITE, 6); label(F, 'IN', x, y(309), '#3a2500', 7); });
    F.line(978, y(268), 978, y(346), FAINT, 1.6);
    F.circle(1102, y(308), 18, '#d9dbdd'); F.circle(1102, y(308), 14, '#222325'); F.line(1102, y(298), 1102, y(309), '#e8eaec', 3);
    F.text('BUS COMP', 1158, y(304), 9, WHITE, { italic: true }); label(F, 'CLASSIC', 1158, y(318), FAINT, 5.6);
  }, { find: 'ssl solid state logic bus compressor classic g comp' });

  add('fusion', 'Compressors & gates', 'Fusion colour processor', 2, (F) => {
    const y = (v) => v - 382, ink = '#17181a';
    F.panel('#57595e', { finish: 'brushed' });
    F.ears([[86, y(408)], [86, y(574)], [619, y(408)], [619, y(574)], [1112, y(408)], [1112, y(574)]]);
    F.offled(118, y(422), '#ff3b30', 4); label(F, 'O/L', 135, y(422), WHITE, 5);
    label(F, 'INPUT TRIM', 121, y(445), WHITE, 5.6); tubeKnob(F, 121, y(492), 30, -5, { steps: 21 });
    label(F, 'HPF', 211, y(445), WHITE, 5.6); F.knob(211, y(492), 20, 'black', { a: -45, steps: 7 });
    const hdr = (x, t) => { F.rect(x - 54, y(416), 108, 14, '#e8e8e4', { r: 2 }); label(F, t, x, y(423), ink, 5.8); };
    hdr(330, 'VINTAGE DRIVE'); hdr(689, 'HF COMPRESSOR'); hdr(840, 'STEREO IMAGE');
    [[294, 'green', -20, 'DRIVE'], [364, 'green', -120, 'DENSITY'], [654, 'red', -50, 'THRESHOLD'], [724, 'red', 0, 'X-OVER'], [806, 'sky', -10, 'SPACE'], [876, 'sky', 40, 'WIDTH']].forEach(([x, k, a, t]) => { label(F, t, x, y(446), WHITE, 5); F.knob(x, y(492), 21, k, { a, style: 'ring' }); });
    [[470, 449, 'purple', -30], [545, 449, 'maroon', -15], [445, 528, 'purple', 0], [571, 528, 'maroon', 10]].forEach(([x, yy, k, a]) => F.knob(x, y(yy), 19, k === 'maroon' ? 'red' : k, { a, style: 'ring' }));
    label(F, 'LOW', 446, y(488), WHITE, 5.6); label(F, 'VIOLET EQ', 508, y(490), '#c9a8ff', 7); label(F, 'HIGH', 572, y(488), WHITE, 5.6);
    [329, 508, 687, 838].forEach((x) => { F.button(x, y(556), 30, 30, '#fff1a8', { lit: true }); label(F, 'IN', x, y(556), ink, 6); });
    label(F, 'OUTPUT TRIM', 957, y(445), WHITE, 5.6); tubeKnob(F, 957, y(492), 30, 10, { steps: 21 });
    F.button(908, y(556), 30, 30, '#e7a22a', { lit: true }); F.button(953, y(556), 30, 30, '#eceae2'); F.button(998, y(556), 30, 30, '#eceae2'); label(F, 'S/C', 953, y(556), ink, 5.6); label(F, 'PRE EQ', 998, y(556), ink, 5);
    F.rect(1042, y(402), 55, 130, '#0c0c0d', { r: 3 });
    meter(F, 1058, y(522), 15, 7.6, { vert: true, size: 5, wide: 9, lit: 11 }); meter(F, 1078, y(522), 15, 7.6, { vert: true, size: 5, wide: 9, lit: 9 });
    F.button(1069, y(556), 30, 30, '#ff5a4a', { lit: true }); label(F, 'BYPASS', 1069, y(576), WHITE, 5);
    F.text('FUSION', 1147, y(487), 10, WHITE); label(F, 'ANALOGUE COLOUR', 1147, y(501), FAINT, 4.6);
  }, { find: 'ssl solid state logic fusion stereo colour processor' });

  add('busplus', 'Compressors & gates', 'BUS+ compressor', 2, (F) => {
    const y = (v) => v - 620;
    F.panel('#3b3d42', { finish: 'brushed' });
    F.ears([[72, y(645)], [72, y(815)], [1112, y(645)], [1112, y(815)]]);
    [[133, '#f1efe8'], [170, '#f1efe8'], [206, '#ff8a2a']].forEach(([x, c]) => F.button(x, y(657), 24, 24, c, { lit: true }));
    [[992, '#ff8a2a'], [1028, '#f1efe8'], [1065, '#f1efe8']].forEach(([x, c]) => F.button(x, y(657), 24, 24, c, { lit: true }));
    [[293, 1], [930, 1]].forEach(([x]) => { F.led(x, y(657), '#9be03a', 4.5); F.offled(x - 24, y(657), '#9be03a', 4.5); });
    const cap = (x, yy, k, a, t) => { label(F, t, x, y(yy - 30), WHITE, 5); F.knob(x, y(yy), 20, k, { a, style: 'skirt', steps: 11 }); };
    cap(128, 718, 'blue', -40, 'THRESHOLD'); cap(202, 718, 'blue', -50, 'ATTACK'); cap(276, 718, 'blue', -20, 'MAKE-UP'); cap(352, 718, 'blue', -30, 'S/C HPF');
    cap(128, 795, 'blue', -35, 'RATIO'); cap(202, 795, 'blue', 40, 'RELEASE'); cap(276, 795, 'blue', 10, 'MIX'); cap(352, 795, 'black', 30, 'LF GAIN');
    cap(845, 718, 'blue', 40, 'S/C HPF'); cap(920, 718, 'blue', 45, 'MAKE-UP'); cap(996, 718, 'blue', 50, 'ATTACK'); cap(1070, 718, 'blue', 30, 'THRESHOLD');
    cap(845, 795, 'black', -40, 'LF GAIN'); cap(920, 795, 'blue', -60, 'MIX'); cap(996, 795, 'blue', -50, 'RELEASE'); cap(1070, 795, 'blue', -60, 'RATIO');
    [[410, 1], [676, 2]].forEach(([x]) => { F.rect(x, y(640), 116, 98, '#101114', { r: 3 }); F.vu(x + 6, y(644), 104, 52, { face: 'black', label: 'COMPRESSION', bezel: 1, foot: 'rgba(0,0,0,0)' }); F.rect(x + 6, y(702), 104, 6, '#2b3c74'); });
    [561, 599, 637].forEach((x) => F.button(x, y(657), 24, 24, '#f1efe8', { lit: x === 599 }));
    [730, 768, 805].forEach((yy) => { F.button(561, y(yy), 22, 22, '#b9bcc2'); F.button(637, y(yy), 22, 22, '#b9bcc2'); });
    F.led(613, y(684), '#d8ee3a', 5); F.line(599, y(725), 599, y(820), FAINT, 1.4);
    [428, 503, 696, 771].forEach((x, k) => { F.knob(x, y(795), 19, 'black', { a: [30, -10, 0, 20][k], steps: 9 }); });
    label(F, 'LF  D-EQ  HF', 466, y(760), WHITE, 6); label(F, 'LF  D-EQ  HF', 733, y(760), WHITE, 6);
    label(F, 'BUS', 44, y(710), WHITE, 8); label(F, 'DYNAMICS', 44, y(726), FAINT, 5.4);
    F.text('THE BUS+', 1147, y(722), 9, WHITE); label(F, '2-CHANNEL', 1147, y(738), FAINT, 4.6); label(F, 'BUS COMPRESSOR', 1147, y(748), FAINT, 4.6);
  }, { find: 'ssl solid state logic bus+ busplus compressor' });


  add('api2500', 'Compressors & gates', '2500+ bus compressor', 1, (F) => {
    F.panel('#1b1b1e', { finish: 'satin' });
    F.ears([[60, 17], [60, 92], [1140, 17], [1140, 92]]);
    [[72, 313, 'COMPRESSOR'], [390, 105, 'TONE'], [498, 94, 'LINK'], [596, 161, 'OUTPUT']].forEach(([x, w, t]) => { F.rect(x, 8, w, 96, '#2c2e32', { r: 4 }); label(F, t, x + w / 2 - (t === 'OUTPUT' ? 40 : 0), 18, WHITE, 8); });
    [[96, 'THRESH', 15, -40], [155, 'ATTACK', 18, 20], [219, 'RATIO', 18, -10], [280, 'RELEASE', 18, 40], [343, 'VARIABLE', 14, -60]].forEach(([x, t, r, a]) => { F.knob(x, x < 100 || x > 330 ? 74 : 64, r, 'silver', { a, steps: 7, scaleR: 1.3 }); label(F, t, x, 97, WHITE, 5.2); });
    for (let k = 0; k < 3; k++) { F.led(398, 40 + k * 13, ['#35e06a', '#ffc022', '#35e06a'][k], 3.5); F.led(432, 40 + k * 13, ['#35e06a', '#35e06a', '#ffc022'][k], 3.5); F.button(403 + k * 35, 77, 20, 18, '#ff8a1e', { lit: true }); label(F, ['KNEE', 'THRUST', 'TYPE'][k], 403 + k * 35, 96, WHITE, 5); }
    F.knob(525, 62, 18, 'silver', { a: 0, steps: 5 }); label(F, 'L/R LINK', 525, 97, WHITE, 5.2); F.button(573, 75, 20, 18, '#ff8a1e', { lit: true }); label(F, 'SHAPE', 573, 96, WHITE, 5);
    F.button(688, 27, 20, 20, '#35e06a', { lit: true }); F.button(720, 27, 20, 20, '#ff3b30', { lit: true });
    F.button(608, 76, 20, 18, '#ff3b30', { lit: true }); label(F, 'GAIN', 608, 97, WHITE, 5);
    F.knob(646, 72, 15, 'red', { a: 10, steps: 7 }); label(F, 'GAIN', 646, 97, WHITE, 5); F.button(688, 76, 20, 18, '#e8e6df'); label(F, 'BLEND', 688, 97, WHITE, 5); F.knob(726, 72, 15, 'blue', { a: 60, steps: 7 }); label(F, 'MIX', 726, 97, WHITE, 5);
    F.rect(760, 4, 232, 100, '#101012', { r: 3 });
    F.vu(766, 12, 104, 54, { face: 'amber', bezel: 2 }); F.vu(884, 12, 104, 54, { face: 'amber', bezel: 2 });
    label(F, 'VU', 1012, 17, WHITE, 8); ['GR', 'OUT', 'IN'].forEach((t, k) => { F.led(1004, 34 + k * 13, k ? '#35e06a' : '#ff3b30', 3.5); label(F, t, 1022, 34 + k * 13, FAINT, 4.6); }); F.button(1009, 77, 18, 18, '#e8e6df'); label(F, 'METER', 1009, 97, WHITE, 5);
    F.text('2500+', 1072, 84, 14, WHITE, { italic: true }); label(F, 'BUS COMPRESSOR', 1072, 101, FAINT, 4.8);
    F.led(1108, 70, '#3aa0ff', 6);
  }, { find: 'api 2500 2500+ bus compressor' });

  // Empirical Labs style numbered dials with their fixed index lines
  const eliDial = (F, x, y, r, turn) => { F.line(x, y - r - 7, x, y - r + 1, WHITE, 2); F.knob(x, y, r, 'silver', { style: 'dial', a: turn, scale: false }); };
  add('fatso', 'Compressors & gates', 'Fatso EL7X', 1, (F) => {
    F.panel('#131316', { finish: 'satin' });
    F.ears([[76, 21], [76, 89], [1118, 21], [1118, 89]]);
    const blue = '#3f86d6', sky = '#55a8ea';
    [0, 500].forEach((dx, i) => {
      F.rect(66 + dx, 3, 498, 104, null, { r: 16, stroke: blue, sw: 2 });
      eliDial(F, 115 + dx, 62, 41, i ? 100 : 150);
      eliDial(F, 508 + dx, 60, 41, i ? 210 : 180);
      label(F, 'INPUT', 157 + dx, 9, WHITE, 6.2); label(F, String(i + 1), 164 + dx, 20, WHITE, 6.2);
      label(F, 'OUTPUT', 466 + dx, 9, WHITE, 6.2); label(F, String(i + 1), 463 + dx, 20, WHITE, 6.2);
      // compression meter along the top and the bottom
      ['-15', '12', '10'].forEach((t, k) => { label(F, t, 236 + dx + k * 24, 10, WHITE, 4.4); F.offled(236 + dx + k * 24, 21, '#ff3b30', 3); });
      label(F, 'WARMTH', 318 + dx, 10, WHITE, 4.8);
      ['5', '3', '2', '1'].forEach((t, k) => { label(F, t, 344 + dx + k * 28, 10, WHITE, 4.4); F.offled(344 + dx + k * 28, 21, k ? '#35e06a' : '#ffc022', 3); });
      ['-20', '15', '10', '7', '5', '3', '2', '1'].forEach((t, k) => {
        const x = 232 + dx + k * 28.2;
        F.led(x, 85, k < 1 ? '#ff3b30' : k < 5 ? '#ffc022' : '#8fe03a', 3.2); label(F, t, x, 98, WHITE, 4.4);
      });
      ['BUSS', 'ELEVEN', 'TRACK'].forEach((t, k) => label(F, t, 196 + dx, 27 + k * 14, WHITE, 4.6));
      F.led(214 + dx, 27, '#8fe03a', 3.2); F.offled(214 + dx, 41, '#ffc022', 3); F.offled(214 + dx, 55, '#ff3b30', 3);
      F.led(230 + dx, 41, '#3aa0ff', 3.8); label(F, 'SPANK', 253 + dx, 41, sky, 4.8);
      // the warmth ring of seven
      [[283, 63], [281, 50], [293, 38], [308, 32], [326, 36], [338, 46], [343, 57]].forEach(([u, v], k) => { F.offled(u + dx, v, '#ffc022', 2.8); label(F, String(k + 1), u + dx + (k < 3 ? -9 : k > 3 ? 9 : 0), v - (k === 3 ? 9 : 2), WHITE, 3.8); });
      F.led(281 + dx, 50, '#8fe03a', 3.2);
      label(F, 'WARMTH', 307 + dx, 52, WHITE, 4.6);
      F.button(192 + dx, 74, 37, 21, '#9fa4ac'); label(F, 'COMP', 196 + dx, 97, WHITE, 6.2);
      F.button(306 + dx, 67, 37, 21, '#9fa4ac');
      label(F, 'To Link, press', 247 + dx, 68, WHITE, 3.8); label(F, 'both Comps', 247 + dx, 75, WHITE, 3.8);
      [['PINNED', 35], ['0VU', 51], ['LINKED', 66]].forEach(([t, v], k) => { label(F, t, 376 + dx, v, WHITE, 4.6); F.offled(398 + dx, v, k === 1 ? '#ffc022' : '#ff3b30', 3); });
      label(F, 'TRANNY', 424 + dx, 29, WHITE, 4.6); F.offled(456 + dx, 29, '#35e06a', 3);
      label(F, 'BYPASS', 428 + dx, 45, WHITE, 4.6); F.led(456 + dx, 45, '#ff3b30', 3.6);
      F.button(436 + dx, 68, 37, 21, '#26272b'); label(F, 'CH ' + (i + 1), 458 + dx, 90, WHITE, 6);
    });
    label(F, 'POWER', 1090, 9, WHITE, 6); F.rocker(1090, 56, 32, 52, '#111113');
    F.text('FATSO', 1137, 50, 12.5, WHITE, { max: 68 }); F.text('EL7x', 1138, 68, 9.5, sky, { italic: true });
  }, { find: 'empirical labs fatso el7x el7 tape compressor' });

  add('d1968', 'Compressors & gates', '1968 tube compressor', 1, (F) => {
    const gold = '#e2bb3c';
    F.panel('#131314', { finish: 'matte' });
    F.ears([[58, 17], [58, 92], [1125, 17], [1125, 92]]);
    label(F, 'DUAL CHANNEL', 36, 42, WHITE, 5); label(F, 'VACUUM TUBE', 36, 52, WHITE, 5); label(F, 'COMPRESSOR', 36, 62, WHITE, 5);
    const box = (x, w) => F.rect(x, 8, w, 96, null, { r: 8, stroke: gold, sw: 1.5 });
    [0, 526].forEach((dx, i) => {
      box(68 + dx, 236); F.rect(308 + dx, 8, 56, 96, null, { r: 8, stroke: WHITE, sw: 1.3 });
      [[98, 'THRESHOLD'], [196, 'ATTACK'], [262, 'RELEASE']].forEach(([x, t], k) => { label(F, t, x + dx, 16, gold, 5.2); F.knob(x + dx, 58, 20, 'black', { a: [-40, -10, 20][k] - i * 20, scaleCol: gold, steps: 9 }); });
      label(F, 'BIG', 142 + dx, 16, gold, 5.2); F.button(142 + dx, 58, 16, 16, '#202022'); F.led(142 + dx, 85, '#ffc022', 3.5);
      label(F, 'GAIN', 336 + dx, 16, WHITE, 5.2); F.knob(336 + dx, 58, 19, 'black', { a: 0 - i * 30, scaleCol: WHITE, steps: 9 });
    });
    label(F, 'STEREO MASTER', 186, 98, gold, 5.4);
    [[373, 'CHANNEL 1'], [899, 'CHANNEL 2']].forEach(([x, t]) => { F.vu(x, 12, 86, 52, { face: 'cream', bezel: 3, foot: 'rgba(0,0,0,0)' }); label(F, t, x + 43, 84, WHITE, 6); });
    [[470, 'METER'], [996, 'METER']].forEach(([x, t]) => { F.rect(x, 8, 76, 96, null, { r: 8, stroke: WHITE, sw: 1.3 }); label(F, t, x + 38, 16, WHITE, 5); F.toggle(x + 30, 44, {}); F.button(x + 52, 74, 12, 12, '#2a2b2f'); label(F, 'OUTPUT', x + 38, 96, WHITE, 4.8); });
    F.rect(552, 8, 34, 96, null, { r: 8, stroke: gold, sw: 1.3 }); label(F, 'STEREO', 569, 17, gold, 4.4); label(F, 'LINK', 569, 25, gold, 4.4); F.button(569, 58, 14, 14, '#e8e6df'); F.led(569, 86, '#3a6bff', 6);
    F.rect(1076, 8, 34, 96, null, { r: 8, stroke: WHITE, sw: 1.3 }); label(F, 'POWER', 1093, 16, WHITE, 4.4); F.toggle(1093, 58, {}); F.led(1093, 86, '#3a6bff', 6);
    F.text('1968', 1152, 56, 14, gold, { italic: true }); label(F, 'MKII', 1152, 72, gold, 6);
  }, { find: 'drawmer 1968 mercenary tube compressor vacuum' });

  const drawBoxes = (F, list) => list.forEach(([x, y, w, h, t]) => { F.rect(x, y, w, h, null, { r: 8, stroke: 'rgba(240,240,236,0.85)', sw: 1.6 }); if (t) label(F, t, x + w / 2, y + 7, WHITE, 6); });

  add('d1973', 'Compressors & gates', '1973 multiband compressor', 2, (F) => {
    F.panel('#121214', { finish: 'matte' });
    F.ears([[64, 50], [64, 170], [1122, 30], [1122, 190]]);
    drawBoxes(F, [[88, 14, 202, 190, 'LOW BAND'], [340, 14, 200, 190, 'MID BAND'], [590, 14, 204, 190, 'HIGH BAND'], [798, 14, 310, 108], [798, 126, 80, 78, 'METERS'], [882, 126, 144, 78, 'OUTPUT'], [1030, 126, 78, 78]]);
    [[290, 340], [540, 590]].forEach(([a, b]) => { F.line(a, 92, b, 204, WHITE, 1.6); F.line(a, 204, b, 92, WHITE, 1.6); });
    [[0, 'BIG'], [250, ''], [500, 'AIR']].forEach(([dx, t], i) => {
      if (t) { F.toggle(130 + dx + (i ? 4 : 0), 74, {}); label(F, t, 130 + dx, 34, WHITE, 5); }
      F.knob(188 + dx, 68, 29, 'black', { a: -40 + i * 15, scaleCol: WHITE, steps: 11 }); label(F, 'THRESHOLD (dB)', 188 + dx, 28, WHITE, 5);
      F.toggle(244 + dx, 74, {}); F.led(244 + dx, 95, '#ff3b30', 3.5); label(F, 'MUTE', 244 + dx, 52, WHITE, 4.6);
      meter(F, 148 + dx, 118, 12, 7.6, { size: 5, cols: ['#ff3b30'], lit: 0 }); label(F, 'G.R.', 132 + dx, 118, WHITE, 4.6);
      [[119, 'ATTACK'], [189, 'RELEASE'], [250, 'GAIN (dB)']].forEach(([x, tt], k) => { F.knob(x + dx, 160, 20, 'black', { a: [-30, 20, -10][k] + i * 14, scaleCol: WHITE, steps: 9 }); label(F, tt, x + dx, 192, WHITE, 4.8); });
    });
    [[309, 'LOW X-OVER'], [563, 'HIGH X-OVER']].forEach(([x, t]) => { label(F, t, x, 17, WHITE, 5.6); label(F, 'FREQ.', x, 27, WHITE, 5.6); F.knob(x, 70, 17, 'white', { a: -40, steps: 9, scaleCol: WHITE }); });
    F.vu(812, 26, 128, 66, { face: 'amber', bezel: 3 }); label(F, 'LEFT', 876, 108, WHITE, 6); F.vu(966, 26, 128, 66, { face: 'amber', bezel: 3 }); label(F, 'RIGHT', 1030, 108, WHITE, 6);
    F.toggle(820, 160, {}); F.toggle(860, 160, {}); label(F, 'VU +10dB', 820, 188, WHITE, 4.4); label(F, 'PEAK VU', 860, 188, WHITE, 4.4);
    F.knob(915, 164, 19, 'black', { a: 40, scaleCol: WHITE, steps: 9 }); label(F, 'MIX', 915, 196, WHITE, 4.8); F.knob(975, 164, 19, 'black', { a: -20, scaleCol: WHITE, steps: 9 }); label(F, 'GAIN (dB)', 975, 196, WHITE, 4.8);
    F.toggle(1047, 162, {}); F.toggle(1085, 162, {}); F.led(1047, 188, '#ff3b30', 4); F.led(1085, 188, '#ff3b30', 4); label(F, 'BYPASS', 1047, 140, WHITE, 4.4); label(F, 'POWER', 1085, 140, WHITE, 4.4);
    F.text('1973', 1152, 92, 17, WHITE, { italic: true }); label(F, 'THREE BAND', 1152, 140, WHITE, 5.2); label(F, 'STEREO FET', 1152, 150, WHITE, 5.2); label(F, 'COMPRESSOR', 1152, 160, WHITE, 5.2);
  }, { find: 'drawmer 1973 multiband fet compressor' });

  add('d1978', 'Compressors & gates', '1978 tone shaping compressor', 1, (F) => {
    F.panel('#121214', { finish: 'matte' });
    F.ears([[58, 17], [58, 92], [1122, 17], [1122, 92]]);
    ['STEREO', 'TONE SHAPING', 'FET', 'COMPRESSOR'].forEach((t, k) => label(F, t, 32, 36 + k * 11, WHITE, 5));
    drawBoxes(F, [[66, 6, 254, 100, 'COMPRESSION'], [328, 6, 60, 100, 'CHARACTER'], [392, 6, 54, 100, 'SATURATE'], [450, 6, 272, 100, 'SHAPING'], [728, 6, 132, 100, 'OUTPUT'], [864, 6, 238, 100, 'VU']]);
    F.knob(97, 55, 27, 'black', { a: -40, scaleCol: WHITE, steps: 11 }); label(F, 'THRESHOLD', 100, 98, WHITE, 5);
    [[178, 'RATIO'], [240, 'ATTACK'], [300, 'RELEASE']].forEach(([x, t], k) => { F.knob(x, 56, 19, 'black', { a: [-20, 30, -30][k], scaleCol: WHITE, steps: 9 }); label(F, t, x, 98, WHITE, 5); });
    meter(F, 196, 18, 12, 8.6, { size: 5, cols: ['#ff3b30'], lit: 0 });
    [[339, 38], [367, 38], [339, 75], [367, 75]].forEach(([x, y], k) => { F.button(x, y, 16, 16, '#d9dbde'); F.led(x, y - 14, '#ffc022', 2.5); label(F, ['PUNCH', 'SMOOTH', 'REL.', 'CH.'][k], x, y + 16, WHITE, 4.2); });
    F.knob(420, 60, 19, 'black', { a: -50, scaleCol: WHITE, steps: 9 }); label(F, 'LEVEL', 420, 98, WHITE, 5);
    [[487, 'FREQ.'], [548, 'LEVEL'], [612, 'FREQ.'], [676, 'LEVEL']].forEach(([x, t], k) => { F.knob(x, 57, 17, 'white', { a: [-30, 10, -60, 20][k], scaleCol: WHITE, steps: 9 }); label(F, t, x, 92, WHITE, 5); });
    label(F, 'L.F.', 517, 100, WHITE, 5); label(F, 'H.F.', 645, 100, WHITE, 5); F.button(711, 75, 14, 14, '#d9dbde'); F.led(711, 93, '#ffc022', 3);
    F.knob(757, 58, 18, 'black', { a: 20, scaleCol: WHITE, steps: 9 }); label(F, 'MIX', 757, 96, WHITE, 5); F.button(792, 75, 14, 14, '#d9dbde'); F.led(792, 93, '#ff3b30', 3); F.knob(830, 58, 18, 'black', { a: -10, scaleCol: WHITE, steps: 9 }); label(F, 'GAIN', 830, 96, WHITE, 5);
    F.vu(872, 16, 90, 52, { face: 'cream', bezel: 2, foot: 'rgba(0,0,0,0)' }); label(F, 'LEFT', 917, 84, WHITE, 6); F.vu(1003, 16, 90, 52, { face: 'cream', bezel: 2, foot: 'rgba(0,0,0,0)' }); label(F, 'RIGHT', 1048, 84, WHITE, 6); F.button(983, 70, 14, 14, '#d9dbde'); F.led(983, 92, '#ffc022', 3);
    F.text('1978', 1150, 55, 13, WHITE, { italic: true });
  }, { find: 'drawmer 1978 stereo fet compressor' });

  add('d1970', 'Compressors & gates', '1970 comp & preamp', 2, (F) => {
    F.panel('#121214', { finish: 'matte' });
    F.ears([[64, 26], [64, 196], [1125, 26], [1125, 196]]);
    drawBoxes(F, [[85, 8, 163, 204, 'INSTRUMENT'], [252, 8, 78, 204, 'MIC'], [334, 8, 124, 204, 'SOURCE'], [462, 8, 332, 204, 'COMPRESSOR'], [798, 8, 312, 204, 'OUTPUT']]);
    [[122, 'BASS', 'white'], [186, 'TREBLE', 'white']].forEach(([x, t, k]) => { F.knob(x, 60, 18, k, { a: -10, scaleCol: WHITE, steps: 9 }); label(F, t, x, 96, WHITE, 5); });
    F.led(158, 96, '#7be03a', 3); F.led(230, 96, '#7be03a', 3); F.button(160, 80, 12, 12, '#d9dbde');
    F.jack(120, 168, 17); F.knob(186, 168, 20, 'black', { a: -30, scaleCol: WHITE, steps: 9 }); label(F, 'GAIN', 186, 200, WHITE, 5);
    [60, 166].forEach((y, i) => {
      F.knob(290, y, 19, 'black', { a: -40 + i * 30, scaleCol: WHITE, steps: 9 }); label(F, 'GAIN', 290, y + 34, WHITE, 5);
      F.knob(376, y, 18, 'black', { a: 20 - i * 40, scaleCol: WHITE, steps: 5 }); label(F, 'SELECT', 376, y + 34, WHITE, 5);
      [420, 446].forEach((x, k) => { F.button(x, y + 19, 12, 12, '#d9dbde'); F.led(x, y + 35, k ? '#7be03a' : '#ff3b30', 3); });
      label(F, 'CH ' + (i + 1), 570, y - 38, WHITE, 6);
      F.knob(515, y, 26, 'black', { a: -30 + i * 20, scaleCol: WHITE, steps: 11 }); label(F, 'THRESHOLD', 515, y + 40, WHITE, 5);
      [[628, 'RATIO'], [690, 'ATTACK'], [748, 'RELEASE']].forEach(([x, t], k) => { F.knob(x, y + 2, 17, 'black', { a: [-40, 10, -15][k] + i * 20, scaleCol: WHITE, steps: 9 }); label(F, t, x, y + 34, WHITE, 5); });
      meter(F, 662, y - 36, 7, 13, { size: 7, cols: ['#ff3b30'], lit: 3 });
      F.button(560, y + 19, 12, 12, '#d9dbde'); F.button(585, y + 19, 12, 12, '#d9dbde');
    });
    F.vu(808, 22, 125, 70, { face: 'amber', bezel: 3 }); label(F, 'CHANNEL 1', 870, 108, WHITE, 6); F.vu(978, 22, 125, 70, { face: 'amber', bezel: 3 }); label(F, 'CHANNEL 2', 1040, 108, WHITE, 6);
    [835, 905, 1003, 1080].forEach((x, k) => { F.knob(x, 153, 19, 'black', { a: [20, -30, 40, -10][k], scaleCol: WHITE, steps: 9 }); label(F, k % 2 ? 'GAIN' : 'MIX', x, 188, WHITE, 5); });
    F.button(870, 176, 12, 12, '#d9dbde'); F.button(957, 176, 12, 12, '#d9dbde'); F.button(1042, 176, 12, 12, '#d9dbde'); F.led(870, 196, '#ff3b30', 3); F.led(1042, 196, '#ff3b30', 3);
    F.text('1970', 1152, 80, 17, WHITE, { italic: true }); label(F, 'DUAL F.E.T.', 1152, 130, WHITE, 5); label(F, 'COMPRESSOR &', 1152, 140, WHITE, 5); label(F, 'PRE-AMPLIFIER', 1152, 150, WHITE, 5);
  }, { find: 'drawmer 1970 compressor preamp' });

  const distressor = (F, { col, tag }) => {
    F.panel(col, { finish: 'satin' });
    F.ears([[80, 25], [80, 96], [1120, 25], [1120, 96]]);
    F.rect(66, 4, 512, 103, null, { r: 10, stroke: 'rgba(240,240,236,0.55)', sw: 1.4 });
    ['26', '23', '20', '17', '14', '12', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1'].forEach((t, k) => {
      const x = 137 + k * 18.8;
      label(F, t, x, 11, WHITE, 4.6); F.led(x, 23, k < 4 ? '#ff3b30' : k < 10 ? '#ffc022' : '#6fe03a', 3.6);
    });
    label(F, 'GAIN REDUCTION', 280, 37, WHITE, 6.6);
    F.text('Distressor', 152, 55, 17, WHITE, { italic: true, font: 'serif', max: 126 });
    F.button(242, 56, 37, 18, '#3b3d42'); label(F, 'BY', 280, 56, WHITE, 5.6); F.led(296, 56, '#ff3b30', 3.4); label(F, 'PASS', 318, 56, WHITE, 5.6);
    // the little sine wave by the distortion lamps
    const c = F.p.c, k0 = F.k;
    c.strokeStyle = WHITE; c.lineWidth = 1.4 * k0; c.beginPath();
    c.moveTo(343 * k0, 46 * k0); c.bezierCurveTo(350 * k0, 28 * k0, 356 * k0, 28 * k0, 360 * k0, 46 * k0); c.bezierCurveTo(364 * k0, 64 * k0, 370 * k0, 64 * k0, 376 * k0, 46 * k0); c.stroke();
    F.line(340, 46, 379, 46, WHITE, 1);
    F.offled(386, 39, '#ff3b30', 3.2); label(F, 'REDLINE', 413, 39, WHITE, 4.8); F.offled(386, 56, '#ffc022', 3.2); label(F, '1% THD', 411, 56, WHITE, 4.8);
    const ratios = [['Brit', 167], ['2:1', 194], ['3:1', 222], ['4:1', 251], ['6:1', 279], ['10:1', 307], ['20:1', 336], ['NUKE', 365]];
    ratios.forEach(([t, x], k) => { label(F, t, x, 77, WHITE, 4.6); if (k === 7) F.led(x, 89, '#3aa0ff', 4); else if (k === 3) F.led(x, 89, '#ffc022', 3.4); else F.offled(x, 89, '#ffc022', 3.4); });
    label(F, '1:1', 167, 99, WHITE, 4.4); label(F, 'Opto', 307, 99, WHITE, 4.4); label(F, 'RATIO', 262, 102, WHITE, 6.4);
    F.button(405, 79, 37, 19, '#9fa4ac'); label(F, 'RATIO', 405, 98, WHITE, 5.8);
    label(F, 'HP', 452, 22, WHITE, 5); label(F, 'Link', 456, 56, WHITE, 5);
    c.strokeStyle = WHITE; c.lineWidth = 1.4 * k0; c.beginPath(); c.moveTo(440 * k0, 43 * k0); c.bezierCurveTo(447 * k0, 43 * k0, 447 * k0, 33 * k0, 452 * k0, 33 * k0); c.bezierCurveTo(457 * k0, 33 * k0, 457 * k0, 43 * k0, 464 * k0, 43 * k0); c.stroke();
    ['#6fe03a', '#ffc022', '#ff3b30'].forEach((cl, k) => { F.offled(483, 22 + k * 17, cl, 3.2); });
    F.led(483, 22, '#ffc022', 3.2);
    F.button(468, 79, 37, 19, '#9fa4ac'); label(F, 'DETECTOR', 468, 98, WHITE, 5.4);
    ['HP', 'Dist 2', 'Dist 3'].forEach((t, k) => { label(F, t, 516, 22 + k * 17, WHITE, 5); F.offled(547, 22 + k * 17, k ? '#ffc022' : '#6fe03a', 3.2); });
    F.led(547, 39, '#ffc022', 3.2);
    F.button(531, 79, 37, 19, '#9fa4ac'); label(F, 'AUDIO', 531, 98, WHITE, 5.4);
    // the four big dials with their labels and index lines
    [[618, 586, 'INPUT', 150], [745, 708, 'ATTACK', 130], [867, 833, 'RELEASE', 180], [995, 962, 'OUTPUT', 165]].forEach(([x, lx, t, turn]) => {
      label(F, t, lx, 10, WHITE, 6.4);
      F.line(lx + t.length * 2.9 + 4, 10, x, 10, WHITE, 1.4); F.line(x, 10, x, 22, WHITE, 1.4);
      F.knob(x, 64, 42, 'silver', { style: 'dial', a: turn, scale: false });
    });
    [[681, ['Stereo', 'Image Link'], 'Opto(10)', 808], [807, ['British', 'Mode (1:1)'], 'Opto(5)', 931]].forEach(([x, names, opto, ox]) => {
      names.forEach((t, k) => label(F, t, x, 27 + k * 9, WHITE, 4.4));
      F.led(x, 47, '#ff3b30', 3.4); F.toggle(x, 79, {});
      label(F, opto, ox, 101, WHITE, 4.2);
    });
    label(F, 'POWER', 1083, 10, WHITE, 6.4); F.rocker(1084, 56, 32, 52, '#111113');
    tag();
  };
  add('el8x', 'Compressors & gates', 'Distressor EL8X', 1, (F) => distressor(F, { col: '#111113', tag: () => F.text('EL8-X', 1149, 67, 10.5, '#f2d21c', { italic: true, max: 62 }) }), { find: 'empirical labs distressor el8 el8x compressor' });
  add('el8xxx', 'Compressors & gates', 'Distressor EL8 XXX', 1, (F) => distressor(F, {
    col: '#8b1a22',
    tag: () => { label(F, 'ANNIVERSARY EDITION', 1147, 40, WHITE, 3.6); F.text('EL8', 1148, 58, 15, WHITE, { italic: true, max: 60 }); F.text('XXX', 1148, 79, 11, WHITE, { spacing: 2, max: 60 }); },
  }), { find: 'empirical labs distressor el8 xxx anniversary 30th compressor' });

  add('mike-e', 'Preamps & channel strips', 'Mike-E EL9 preamp & CompSat', 1, (F) => {
    F.panel('#121215', { finish: 'satin' });
    F.ears([[77, 14], [77, 95], [1147, 14], [1147, 95]]);
    const blue = '#4b98dc';
    [[66, 248], [318, 104], [426, 542], [972, 174]].forEach(([x, w]) => F.rect(x, 4, w, 102, null, { r: 10, stroke: blue, sw: 1.8 }));
    // preamp
    label(F, 'PREAMP', 196, 11, blue, 6.4); label(F, 'INST. IN', 112, 14, WHITE, 4.2); label(F, '(Hi-Z)', 112, 22, WHITE, 4.2); label(F, '(Auto Sense)', 118, 46, WHITE, 4.2);
    F.jack(119, 72, 17); F.offled(153, 24, '#ff3b30', 3); label(F, 'Bad!', 154, 14, WHITE, 4.2); label(F, 'Clip', 154, 33, WHITE, 4.2); F.offled(156, 81, '#ff3b30', 3); label(F, 'Line', 156, 92, WHITE, 4.2);
    ['10', '20', '25', '30', '35', '40', '45', '50', '55', '60'].forEach((t, k) => {
      const x = 156 + k * 16.6, y = 58 - k * 4.5;
      label(F, t, x, y - 8, WHITE, 3.8); if (k === 4) F.led(x, y, '#ffc022', 3); else F.offled(x, y, k < 4 ? '#35e06a' : '#ff3b30', 3);
    });
    label(F, 'GAIN (dB)', 238, 58, WHITE, 5);
    [[206, '◀'], [266, '▶']].forEach(([x, t]) => { F.button(x, 75, 37, 21, '#9fa4ac'); label(F, t, x, 96, blue, 6); });
    // phase, filter and phantom
    label(F, 'PHASE', 392, 11, blue, 6.2); F.button(394, 31, 37, 19, '#9fa4ac');
    F.circle(341, 24, 6, null, { stroke: WHITE, sw: 1.6 }); F.line(335, 30, 347, 18, WHITE, 1.6); label(F, '80Hz', 341, 41, WHITE, 4.6);
    F.led(362, 24, '#35e06a', 3); F.offled(362, 41, '#ffc022', 3);
    label(F, '48V!', 341, 73, WHITE, 6); label(F, '(Wait for', 341, 84, WHITE, 3.6); label(F, 'decay)', 341, 91, WHITE, 3.6); F.led(363, 73, '#ff3b30', 3.2);
    F.button(394, 75, 37, 21, '#1d1e22'); label(F, 'PHANT', 394, 97, WHITE, 5.6);
    // CompSat
    label(F, 'CompSat', 570, 10, blue, 6.6); label(F, 'Toasty', 447, 16, WHITE, 4.6); F.offled(447, 28, '#ff3b30', 3); label(F, 'Warm', 446, 56, WHITE, 4.6); F.led(446, 47, '#ffc022', 3);
    label(F, 'DRIVE', 453, 97, WHITE, 5.8); eliDial(F, 505, 62, 39, 150);
    F.led(559, 24, '#ffc022', 3); label(F, 'HF Emphasis', 594, 24, WHITE, 4.6); F.led(559, 43, '#ff3b30', 3); label(F, 'Link Comp', 590, 43, WHITE, 4.6);
    F.button(582, 73, 37, 20, '#9fa4ac'); label(F, 'COMP MODE', 584, 97, WHITE, 5.4);
    ['20', '16', '13', '10', '8', '5', '3', '1'].forEach((t, k) => { const x = 653 + k * 31.8; label(F, t, x, 13, WHITE, 4.2); F.offled(x, 23, k < 6 ? '#ffc022' : '#35e06a', 3); });
    [[640, 60, 'BYP', -13], [647, 47, '1:1', -13], [666, 36, '2:1', 0], [685, 36, '4:1', 0], [704, 47, '8:1', 12], [709, 60, 'Nuke', 16]].forEach(([x, y, t, d], k) => { if (k === 1) F.led(x, y, '#35e06a', 3); else F.offled(x, y, k === 5 ? '#3aa0ff' : '#ff3b30', 3); label(F, t, x + d, y - (d ? 2 : 9), WHITE, 3.8); });
    label(F, 'Ratio', 674, 53, blue, 5); F.button(674, 73, 37, 20, '#1d1e22'); label(F, 'RATIO', 674, 97, WHITE, 5.8);
    [[767, '.9mS'], [784, '8'], [803, '20'], [819, '100mS']].forEach(([x, t], k) => { if (!k) F.led(x, 49, '#35e06a', 3); else F.offled(x, k === 3 ? 47 : 37, '#ffc022', 3); label(F, t, x + (k === 3 ? 4 : 0), (k === 0 || k === 3) ? 39 : 27, WHITE, 3.8); });
    label(F, 'mS', 785, 55, blue, 5); F.button(785, 73, 37, 20, '#9fa4ac'); label(F, 'ATTACK', 785, 97, WHITE, 5.8);
    [[858, '.05'], [875, '.1'], [894, '.25'], [911, '.5']].forEach(([x, t], k) => { F.offled(x, (k === 0 || k === 3) ? 49 : 37, k === 3 ? '#ff3b30' : '#ffc022', 3); label(F, t, x, (k === 0 || k === 3) ? 39 : 27, WHITE, 3.8); });
    label(F, 'Sec', 876, 55, blue, 5); F.button(876, 73, 37, 20, '#9fa4ac'); label(F, 'RELEASE', 878, 97, WHITE, 5.8);
    F.knob(942, 46, 15, 'black', { a: -20, steps: 9, scaleCol: WHITE, scaleR: 1.3 }); label(F, 'Dry', 918, 70, WHITE, 3.8); label(F, 'Comp', 966, 70, WHITE, 3.8); label(F, 'MIX', 940, 83, WHITE, 5.4);
    // output
    label(F, 'OUT', 1052, 8, blue, 6.4); eliDial(F, 1025, 62, 39, 180);
    F.rocker(1095, 46, 26, 46, '#111113'); label(F, 'POWER', 1094, 86, blue, 5.6);
    F.text('Mike-e', 1167, 56, 9, blue, { italic: true, max: 52 });
  }, { find: 'empirical labs mike-e el9 mikee preamp compressor saturation channel' });

  add('tg1', 'Compressors & gates', 'TG1 limiter', 2, (F) => {
    F.panel('#33454c', { finish: 'satin' });
    F.ears([[70, 18], [70, 202], [1080, 18], [1080, 202]]);
    F.toggle(112, 108, {}); label(F, 'ON', 112, 80, WHITE, 5.4); label(F, 'OFF', 112, 140, WHITE, 5.4);
    [[166, -0.3], [322, -0.45]].forEach(([x, n]) => {
      F.rect(x, 40, 140, 140, '#0f1011', { r: 14 });
      F.vu(x + 22, 62, 96, 84, { face: 'black', label: 'GR', bezel: 1, needle: n, foot: 'rgba(0,0,0,0)', round: 30 });
      [[x + 14, 54], [x + 126, 54], [x + 14, 166], [x + 126, 166]].forEach(([sx, sy]) => F.p.screw(sx * F.k, sy * F.k, 5 * F.k));
    });
    F.toggle(520, 110, {}); label(F, 'STEREO', 520, 74, '#e2bb3c', 5); label(F, 'DUAL MONO', 520, 140, '#e2bb3c', 5);
    [65, 158].forEach((y, i) => {
      F.toggle(568, y, {}); F.toggle(617, y, { up: false }); label(F, 'THD', 568, y - 32, '#e2bb3c', 5); label(F, 'OUT', 617, y - 32, '#e2bb3c', 5); label(F, 'LIMIT', 568, y + 30, '#e2bb3c', 5); label(F, 'IN', 617, y + 30, '#e2bb3c', 5);
      F.knob(711, y - 10, 31, 'red', { a: i ? -20 : -50, scaleCol: WHITE, steps: 11 }); label(F, 'INPUT', 711, y + 35, '#e2bb3c', 6);
      F.knob(805, y - 10, 31, 'red', { a: i ? 15 : -10, scaleCol: WHITE, steps: 11 }); label(F, 'OUTPUT', 805, y + 35, '#e2bb3c', 6);
      label(F, 'COMP  LIMIT', 902, y - 44, WHITE, 5.4); F.knob(902, y - 10, 22, 'sky', { a: -30, style: 'chicken', scale: false });
      F.knob(992, y - 10, 22, 'sky', { a: -60 + i * 20, style: 'chicken', scaleCol: WHITE, steps: 6 }); label(F, 'RECOVERY', 992, y + 35, WHITE, 5.4);
    });
    F.text('TG1 LIMITER', 1132, 112, 9, '#f2c92a');
  }, { find: 'chandler emi abbey road tg1 limiter compressor' });

  add('rs124', 'Compressors & gates', 'RS124 compressor', 2, (F) => {
    const ink = '#141416';
    F.panel('#9ea3a6', { finish: 'satin' });
    F.ears([[68, 16], [68, 202], [1078, 16], [1078, 202]]);
    F.rect(108, 112, 60, 34, null, { stroke: '#e8eaec', sw: 1.5 }); label(F, 'BAL', 138, 129, '#e8eaec', 7); F.dot(132, 172, 14, '#d6d3c8'); F.dot(134, 48, 9, '#c9ccd0');
    [[259, 'INPUT', 'CONTROL', -40], [777, 'OUTPUT', 'ATTENUATOR (dB)', 20]].forEach(([x, t1, t2, a]) => { label(F, t1, x, 14, ink, 7); label(F, t2, x, 24, ink, 6); nums(F, x, 102, 62, x < 500 ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] : ['-10', '-8', '-6', '-4', '-2', '0', '1', '2', '3', '4'], -150, 150, 7, ink); F.knob(x, 102, 44, 'black', { a, style: 'chicken', scale: false }); });
    ['ATTACK', 'RECOVERY'].forEach((t, i) => { const y = i ? 152 : 56; for (let k = 0; k < 9; k++) { const th = (-120 + k * 30) * Math.PI / 180; F.circle(413 + Math.sin(th) * 34, y - Math.cos(th) * 34, 2.2, k % 2 ? '#b0201a' : ink); } F.knob(413, y, 23, 'black', { a: i ? -30 : 40, style: 'chicken', scale: false }); label(F, t, 462, i ? 206 : 12, ink, 6); });
    label(F, 'SLOW  HOLD  FAST', 418, 114, ink, 5.6);
    F.rect(520, 30, 158, 160, '#17181a', { r: 6 }); F.vu(525, 36, 147, 86, { face: 'white', label: 'dB COMPRESSION', bezel: 1, needle: 0.55, foot: 'rgba(0,0,0,0)' });
    F.lamp(880, 49, 17, '#ff3b28'); F.circle(1022, 50, 19, '#111113'); F.circle(1022, 50, 12, '#202124'); label(F, 'FUSE', 1022, 50, '#e8eaec', 5.6);
    label(F, 'OFF', 940, 130, ink, 6); label(F, 'ON', 990, 130, ink, 6); F.knob(965, 172, 20, 'black', { a: 40, style: 'chicken', scale: false });
    label(F, 'COMPRESSOR', 1130, 100, ink, 6); label(F, 'TYPE RS124', 1130, 111, ink, 6);
  }, { find: 'chandler emi abbey road rs124 compressor tube' });


  add('numu', 'Compressors & gates', 'NuMu variable-mu', 2, (F) => {
    const y = (v) => (v - 131) * 195 / 182;
    F.panel('#2f3454', { finish: 'brushed' });
    F.ears([[80, y(152)], [80, y(292)], [984, y(152)], [984, y(292)]]);
    [[96, 324], [645, 310]].forEach(([x, w]) => F.rect(x, y(146), w, 166, '#111216', { r: 70 }));
    [[208, 185, 'OUTPUT'], [286, 185, 'THRESHOLD'], [208, 262, 'ATTACK'], [286, 262, 'RECOVERY'], [778, 185, 'THRESHOLD'], [853, 185, 'OUTPUT'], [778, 262, 'RECOVERY'], [853, 262, 'ATTACK']].forEach(([x, yy, t], k) => { F.knob(x, y(yy), 24, 'black', { a: ((k * 61) % 150) - 75, style: 'chicken', scaleCol: WHITE, steps: 9 }); label(F, t, x, y(yy - 33), WHITE, 5); });
    [[345, 186], [345, 225], [345, 262], [716, 186], [716, 226], [716, 264]].forEach(([x, yy], k) => F.button(x, y(yy), 20, 20, '#fff4cf', { lit: k !== 4 }));
    ['COMPRESS', 'BYPASS', 'LINK', 'HP', 'OUTPUT', 'LINK'].forEach((t, k) => label(F, t, k < 3 ? 345 : 716, y([204, 243, 280, 204, 244, 282][k]), FAINT, 4.6));
    F.toggle(386, y(225), {}); F.toggle(677, y(225), {});
    F.text('NU MU', 140, y(226), 11, '#dfe3ff', { italic: true });
    F.circle(527, y(218), 86, '#1a1d33', { stroke: '#8a90b8', sw: 4 });
    const c = F.p.c, k = F.k;
    c.save(); c.beginPath(); c.arc(527 * k, y(218) * k, 80 * k, 0, Math.PI * 2); c.clip();
    F.p.rect(440 * k, y(130) * k, 175 * k, 190 * k, F.p.radial(527 * k, y(218) * k, 82 * k, [[0, '#dfe6ff'], [0.35, '#6e86ff'], [1, '#101b66']], 0));
    [[-44, 1], [44, -1]].forEach(([dx, d]) => { c.strokeStyle = 'rgba(235,242,255,0.95)'; c.lineWidth = 16 * k; c.beginPath(); c.arc((527 + dx + d * 52) * k, y(218) * k, 62 * k, d > 0 ? Math.PI * 0.74 : -Math.PI * 0.26, d > 0 ? Math.PI * 1.26 : Math.PI * 0.26); c.stroke(); });
    c.restore();
    label(F, 'VU', 527, y(262), '#eef1ff', 7);
    F.button(903, y(225), 24, 24, '#3a6bff', { lit: true }); F.led(903, y(225), '#7fa4ff', 7); label(F, 'POWER', 903, y(250), WHITE, 4.6);
    label(F, 'STEREO VARIABLE MU', 208, y(302), FAINT, 4.6); label(F, 'LIMITER COMPRESSOR', 800, y(302), FAINT, 4.6);
  }, { ref: 1061, find: 'manley nu mu numu variable mu tube compressor vari-mu' });

  add('elop', 'Compressors & gates', 'ELOP+ optical', 2, (F) => {
    const y = (v) => v - 329;
    F.panel('#262d4d', { finish: 'brushed' });
    F.ears([[75, y(360)], [75, y(500)], [983, y(360)], [983, y(500)]]);
    F.rect(98, y(344), 860, 102, '#0f1013', { r: 50 });
    F.rect(420, y(430), 216, 34, '#0f1013', { r: 17 });
    [[153, 'GAIN', -30], [232, 'REDUCTION', 20], [820, 'REDUCTION', -10], [902, 'GAIN', 40]].forEach(([x, t, a]) => { F.knob(x, y(388), 28, 'black', { a, style: 'skirt', scaleCol: WHITE, steps: 11 }); label(F, t, x, y(432), WHITE, 5.4); });
    [[287, 158], [610, 160]].forEach(([x, w]) => { F.rect(x - 6, y(362), w + 12, 62, '#07070a', { r: 30 }); F.p.c.save(); F.p.c.beginPath(); F.p.c.ellipse((x + w / 2) * F.k, y(393) * F.k, (w / 2) * F.k, 27 * F.k, 0, 0, Math.PI * 2); F.p.c.clip(); F.vu(x, y(366), w, 58, { face: 'amber', bezel: 0, foot: 'rgba(0,0,0,0)' }); F.p.c.restore(); });
    label(F, 'STEREO OPTICAL', 528, y(378), WHITE, 6.5); label(F, 'VACUUM TUBE', 528, y(392), WHITE, 6.5); label(F, 'LIMITER', 528, y(406), WHITE, 6.5);
    F.lamp(528, y(445), 9, '#ffcf3a');
    [122, 745].forEach((x, i) => { F.rect(x, y(462), 200, 44, '#0f1013', { r: 22 }); [0, 1, 2, 3].forEach((k) => { F.button(x + 51 + k * 33, y(483), 17, 17, '#f4f2e6', { lit: true }); label(F, i ? ['LINK', 'COMP', 'IN', 'HP SC'][k] : ['HP SC', 'IN', 'COMP', 'O/P'][k], x + 51 + k * 33, y(469), WHITE, 4.4); }); });
    F.text('ELOP+', 545, y(492), 22, '#e9ecff', { italic: true, spacing: 2 });
  }, { ref: 1061, find: 'manley elop elop+ optical compressor limiter tube' });

  add('ha609', 'Compressors & gates', 'HA-609A compressor', 2, (F) => {
    const y = (v) => v - 564;
    F.panel('#2a2b30', { finish: 'satin' });
    F.ears([[62, y(580)], [62, y(742)], [1008, y(580)], [1008, y(742)]]);
    [345, 752].forEach((x) => F.line(x, y(570), x, y(752), FAINT, 1.6));
    label(F, 'CHANNEL 1', 82, y(620), WHITE, 5.4); label(F, 'CHANNEL 2', 82, y(718), WHITE, 5.4);
    [618, 716].forEach((yy, i) => {
      [[155, 'LIMIT LEVEL', 'grey'], [241, 'RELEASE', 'grey'], [398, 'THRESHOLD', 'grey'], [481, 'RATIO', 'grey'], [566, 'RELEASE', 'grey'], [655, 'GAIN MAKEUP', 'maroon']].forEach(([x, t, k], j) => { label(F, t, x, y(yy - 42), WHITE, 4.8); dots(F, x, y(yy), 31, '#d9dee4'); F.knob(x, y(yy), 25, k, { a: ((i * 3 + j) * 53) % 140 - 70, scale: false }); });
      [306, 718].forEach((x) => { F.button(x, y(yy - 14), 24, 15, '#f3f1ea'); F.button(x, y(yy + 14), 24, 15, '#f3f1ea'); label(F, 'ATTACK FAST', x, y(yy - 28), WHITE, 4.4); label(F, x < 500 ? 'LIMIT IN' : 'COMPRESS IN', x, y(yy + 30), WHITE, 4.4); });
    });
    [[778, 583], [887, 658]].forEach(([x, yy]) => { F.rect(x, y(yy), 98, 84, '#101114', { r: 4 }); F.vu(x + 6, y(yy + 6), 86, 46, { face: 'black', label: 'dB', bezel: 1, foot: 'rgba(0,0,0,0)' }); });
    F.button(810, y(690), 26, 15, '#f3f1ea'); F.button(842, y(690), 26, 15, '#202124'); F.button(810, y(718), 26, 15, '#f3f1ea'); F.button(842, y(718), 26, 15, '#e3302a', { lit: true });
    F.led(866, y(697), '#35e06a', 3.5); F.led(866, y(722), '#ff3b30', 3.5); label(F, 'BYPASS 1', 778, y(690), WHITE, 4.6); label(F, 'BYPASS 2', 778, y(718), WHITE, 4.6); label(F, 'LINK', 842, y(677), WHITE, 4.6); label(F, 'POWER', 842, y(735), WHITE, 4.6);
    F.text('HA-609A', 912, y(590), 10, WHITE); label(F, 'ALL CLASS A', 912, y(606), FAINT, 4.6); label(F, 'DUAL MONO / STEREO', 912, y(616), FAINT, 4.6); label(F, 'COMPRESSOR / LIMITER', 912, y(626), FAINT, 4.6);
    label(F, 'ELITE', 1022, y(642), WHITE, 9); label(F, 'SERIES', 1022, y(656), WHITE, 9);
  }, { ref: 1061, find: 'heritage audio ha609 ha-609a neve 33609 compressor limiter' });

  add('tubesessor', 'Compressors & gates', 'Tubesessor optical', 3, (F) => {
    const y = (v) => v - 776;
    F.panel('#17293f', { finish: 'satin' });
    F.ears([[68, y(810)], [68, y(1032)], [990, y(814)], [990, y(1032)]], { bare: false });
    [[172, 856, 'GAIN', -100], [308, 856, 'RATIO', -90], [444, 856, 'ATTACK', -60], [308, 976, 'THRESHOLD', -70], [444, 976, 'RELEASE', -40]].forEach(([x, yy, t, a]) => { dots(F, x, y(yy), 45, '#e9eef2'); tubeKnob(F, x, y(yy), 32, a, { scale: false }); label(F, t, x, y(yy + 53), WHITE, 6); });
    [[577, 858, 'ATTACK / RELEASE SELECT', 'FIXED  FIX/MAN  MANUAL'], [697, 858, 'VU METER', 'IN  GR  OUT'], [578, 976, 'SC FILTER', 'OFF 80 160 1K 3K 5K'], [697, 976, 'LINK', 'OFF   ON'], [170, 976, 'TUBE SATURATION', 'CLASSIC MILD MEDIUM HOT']].forEach(([x, yy, t, o], k) => { head(F, x, y(yy), 21, [-20, 30, -60, -30, -50][k]); label(F, t, x, y(yy + 53), WHITE, 6); label(F, o, x, y(yy - 37), WHITE, 4.8); });
    F.vu(781, y(815), 173, 83, { face: 'amber', bezel: 5 });
    F.text('TUBESESSOR', 870, y(930), 12, WHITE); label(F, 'OPTICAL TUBE COMPRESSOR', 870, y(946), FAINT, 5);
    F.circle(796, y(990), 18, '#0b0b0d', { stroke: '#4a4d52', sw: 3 }); label(F, 'BYPASS', 796, y(1028), WHITE, 6);
    F.lamp(868, y(992), 13, '#ff4a22'); F.toggle(943, y(992), {}); label(F, 'POWER', 943, y(1028), WHITE, 6);
  }, { ref: 1061, find: 'heritage audio tubesessor optical tube compressor la-2a cl1b' });

  // hammer-finish end plates: a speckled silver
  const speckle = (F, x0, x1) => {
    F.rect(x0, 0, x1 - x0, F.H, '#aeb2b8');
    let n = 7 + x0;
    const next = () => (n = (n * 75 + 74) % 65537) / 65537;
    for (let i = 0; i < 520; i++) F.circle(x0 + 2 + next() * (x1 - x0 - 4), 2 + next() * (F.H - 4), 0.8 + next() * 1.5, i % 2 ? 'rgba(255,255,255,0.45)' : 'rgba(40,44,52,0.32)');
  };
  add('c2', 'Compressors & gates', 'C2 stereo compressor', 1, (F) => {
    F.panel('#353a45', { finish: 'satin' });
    speckle(F, 0, 74); speckle(F, 1126, 1200);
    F.ears();
    // a gain reduction meter at the start of each channel
    [80, 582].forEach((x, i) => {
      F.rect(x, 3, 112, 105, '#0b0c0e', { r: 7, stroke: 'rgba(255,255,255,0.16)', sw: 1.4 });
      F.vu(x + 9, 14, 94, 62, { face: 'black', label: 'GR', bezel: 2, needle: i ? -0.42 : -0.55, needleCol: '#f2f4f6' });
      label(F, 'gain reduction', x + 56, 92, FAINT, 5.2);
    });
    [228, 730].forEach((x0, ch) => {
      ['THRESHOLD', 'ATTACK', 'RELEASE', 'RATIO', 'MAKE UP'].forEach((t, k) => {
        const x = x0 + k * 64;
        F.knob(x, 56, 23, 'smoke', { a: [[-40, -70, 10, -20, 35], [-25, -55, -10, 15, 20]][ch][k], style: 'skirt', steps: 9, scaleCol: 'rgba(236,238,240,0.7)', scaleR: 1.2 });
        label(F, t, x, 99, WHITE, 5.2);
      });
    });
    label(F, 'C2  stereo compressor', 858, 13, WHITE, 6.4); label(F, 'channel 1', 356, 13, FAINT, 5.4);
    const key = (x, y, col, t, lit) => { F.button(x, y, 36, 37, col, { lit }); label(F, t, x, y, '#1b1c1f', 5); };
    key(544, 33, '#e8463a', 'IN', true); key(544, 75, '#6fe06c', 'S/C', true);
    key(1050, 33, '#c9cac4', 'IN', false); key(1050, 75, '#6fe06c', 'S/C', true);
    key(1092, 33, '#c9cac4', 'CRUSH', false); key(1092, 75, '#e8463a', 'LINK', true);
    screwsAt(F, [[1122, 22], [1122, 89]], '#17181a');
  }, { find: 'smart research alan smart c2 stereo bus compressor crush' });

  add('td4', 'Compressors & gates', 'Transient Designer 4', 1, (F) => {
    const y = (v) => v - 1085;
    F.panel('#18181a', { finish: 'matte' });
    F.ears([[64, y(1097)], [64, y(1170)], [998, y(1097)], [998, y(1170)]]);
    F.line(525, y(1092), 525, y(1176), FAINT, 1.4);
    F.text('Transient', 66, y(1122), 8, WHITE, { italic: true }); F.text('Designer 4', 66, y(1136), 8, WHITE, { italic: true }); label(F, 'Mk2', 92, y(1172), WHITE, 7);
    [0, 1].forEach((h) => {
      const dx = h ? 439 : 0;
      [0, 1].forEach((ch) => {
        const bx = 141 + dx + ch * 216;
        label(F, 'ATTACK', bx, y(1096), WHITE, 5); F.knob(bx, y(1134), 20, 'black', { a: (h * 2 + ch) * 23 - 40, scaleCol: WHITE, steps: 11 }); label(F, 'dB', bx, y(1166), WHITE, 4.6);
        label(F, String(h * 2 + ch + 1), bx + 55, y(1098), WHITE, 10);
        F.led(bx + 55, y(1112), '#3a3a3a', 3); F.button(bx + 58, y(1147), 18, 18, '#ffc022', { lit: true }); label(F, 'ON', bx + 58, y(1130), WHITE, 5);
        label(F, 'SUSTAIN', bx + 110, y(1096), WHITE, 5); F.knob(bx + 110, y(1134), 20, 'black', { a: 35 - (h * 2 + ch) * 27, scaleCol: WHITE, steps: 11 }); label(F, 'dB', bx + 110, y(1166), WHITE, 4.6);
      });
      F.button(306 + dx, y(1147), 18, 18, '#3ab6ff', { lit: true }); label(F, 'LINK', 306 + dx, y(1124), WHITE, 5);
    });
    F.led(967, y(1098), '#ff3b30', 4); label(F, 'PWR', 981, y(1098), WHITE, 5);
    // the maker's badge, left blank
    F.rect(944, 30, 42, 36, '#0d0d0f', { r: 3, stroke: 'rgba(255,255,255,0.22)', sw: 1.2 });
    label(F, 'Model 2220', 998, y(1163), FAINT, 4.6);
  }, { ref: 1061, find: 'spl transient designer 4 2220' });


  // a ring of numbers round a big stepped knob
  const ringNums = (F, x, y, r, list, size, col = WHITE, from = -140, to = 140) => list.forEach((t, i) => {
    const a = (from + (to - from) * i / (list.length - 1) - 90) * Math.PI / 180;
    F.text(t, x + Math.cos(a) * r, y + Math.sin(a) * r, size, col);
  });

  add('iron', 'Compressors & gates', 'Iron mastering compressor', 4, (F) => {
    F.panel('#3b3b41', { finish: 'matte' });
    F.ears([[70, 75], [70, 175], [70, 270], [70, 365], [1130, 75], [1130, 175], [1130, 270], [1130, 365]]);
    const ctx = F.p.c, k = F.k;
    [0, 1].forEach((i) => {
      const at = (l, r) => (i ? r : l);
      F.text(String(i + 1), at(312, 893), 33, 24, WHITE);
      [[at(163, 745), 75, 'ATTACK', -30], [at(457, 1038), 75, 'RECTIFIER', 25], [at(103, 1098), 220, at('RELEASE', 'SIDE CHAIN EQ'), 10], [at(518, 685), 220, at('SIDE CHAIN EQ', 'RELEASE'), -45], [at(163, 745), 365, 'INPUT', -20], [at(458, 1038), 365, 'OUTPUT', 15]].forEach(([x, y, t, a]) => {
        F.circle(x, y, 33, '#2a2a2f');
        F.knob(x, y, 25, 'black', { a, style: 'metal', scaleCol: WHITE, steps: 11 });
        label(F, t, x, y - 45, WHITE, 6);
      });
      label(F, 'dB', at(196, 778), 402, WHITE, 6); F.toggle(at(224, 806), 404, {}); F.toggle(at(405, 985), 404, {});
      F.toggle(at(105, 1098), 135, {}); F.led(at(103, 1096), 117, '#3aa0ff', 5); label(F, 'VU CAL', at(84, 1076), 122, WHITE, 5);
      // the fan-shaped amber meter
      const mx = at(218, 800);
      ctx.save(); ctx.beginPath(); ctx.moveTo(mx * k, 112 * k); ctx.quadraticCurveTo((mx + 91) * k, 58 * k, (mx + 182) * k, 112 * k); ctx.lineTo((mx + 122) * k, 150 * k); ctx.lineTo((mx + 60) * k, 150 * k); ctx.closePath(); ctx.clip();
      F.vu(mx - 2, 70, 186, 92, { face: 'amber', bezel: 0, foot: 'rgba(0,0,0,0)' }); ctx.restore();
      const cx = at(308, 893);
      F.circle(cx, 266, 108, '#35353b', { stroke: '#1d1d21', sw: 3 }); F.circle(cx, 266, 86, '#2b2b30', { stroke: '#4a4a52', sw: 2 });
      ringNums(F, cx, 266, 97, ['8', '10', '12', '14', '16', '18', '20', '21', '22', '23', '24', '26', '28', '30', '32', '34', '36'], 7);
      F.knob(cx, 266, 50, 'black', { a: at(5, -12), style: 'metal', scale: false });
      label(F, 'THRESHOLD', cx, 204, WHITE, 6);
      label(F, 'TUBE BIAS', at(511, 697), 282, WHITE, 5); F.toggle(at(511, 697), 310, {}); label(F, 'Low Mid High', at(511, 697), 338, FAINT, 4.6);
    });
    F.rect(543, 52, 120, 62, '#d9dadd', { r: 30 }); F.rect(571, 62, 62, 42, '#26262b', { r: 8 });
    F.rect(560, 122, 86, 196, '#d9dadd', { r: 14 });
    F.text('IRON', 603, 143, 17, '#1b1b1f', { bold: true }); label(F, 'MASTERING', 603, 162, '#1b1b1f', 6); label(F, 'COMPRESSOR', 603, 173, '#1b1b1f', 6);
    F.toggle(603, 205, {}); label(F, 'AirBass  Flat  Tape', 603, 224, '#1b1b1f', 4.4);
    F.knob(603, 262, 20, 'white', { a: -5, scale: false }); label(F, 'Auto Byp    Link', 603, 288, '#1b1b1f', 4.4);
    F.jack(581, 304, 9); F.jack(625, 304, 9);
    F.rect(545, 340, 118, 62, '#d9dadd', { r: 30 }); F.lamp(577, 370, 19, '#ffb31f'); F.lamp(630, 370, 19, '#ffb31f');
    label(F, '110V DC AUDIO RAIL', 603, 424, FAINT, 5); label(F, 'MASTERING COMPRESSOR', 300, 424, FAINT, 5); label(F, 'MODEL 1524', 898, 424, FAINT, 5);
  }, { find: 'spl iron mastering compressor vari mu tube stereo' });

  add('mdx2600', 'Compressors & gates', 'Composer Pro-XL MDX2600', 1, (F) => {
    F.panel('#c9cbce', { finish: 'brushed' });
    F.ears([[17, 16], [17, 90], [1182, 16], [1182, 90]]);
    F.rect(72, 8, 998, 96, '#0c0d0f');
    F.text('COMPOSER PRO-XL', 37, 40, 5.6, '#1b1c20', { max: 62 }); label(F, 'DYNAMICS', 37, 52, '#1b1c20', 4.6); label(F, 'PROCESSOR', 37, 60, '#1b1c20', 4.6); label(F, 'MDX2600', 37, 70, '#1b1c20', 5.4);
    [0, 514].forEach((dx, ch) => {
      label(F, 'GAIN REDUCTION (dB)', 243 + dx, 12, WHITE, 4.4); label(F, 'INPUT / OUTPUT LEVEL (dB)', 381 + dx, 12, WHITE, 4.4); label(F, 'DE-ESSER', 463 + dx, 12, WHITE, 4.4);
      F.led(101 + dx, 24, '#5dff6a', 3.6);
      for (let i = 0; i < 17; i++) F.led(170 + dx + i * 9, 24, '#ff3b30', 2.9);
      for (let i = 0; i < 13; i++) F.led(327 + dx + i * 9, 24, i < 9 ? '#4be35a' : '#f4d32a', 2.9);
      for (let i = 0; i < 3; i++) F.led(456 + dx + i * 9, 24, '#f4d32a', 2.9);
      label(F, 'EXPANDER / GATE', 110 + dx, 38, WHITE, 4.4); label(F, 'COMPRESSOR / LIMITER', 297 + dx, 38, WHITE, 4.4); label(F, 'DE-ESSER', 472 + dx, 38, WHITE, 4.4); label(F, 'PEAK LIMITER', 530 + dx, 38, WHITE, 4.4);
      [[97, 'TRIGGER', -100], [163, 'THRESHOLD', -30], [219, 'RATIO', 30], [275, 'ATTACK', -20], [332, 'RELEASE', 10], [390, 'OUTPUT', 0], [462, 'LEVEL', -90], [528, 'LIMITER', 110]].forEach(([x, t, a], i) => {
        F.knob(x + dx, 71, 17, 'black', { a: ch ? -a : a, style: 'skirt', scaleCol: WHITE, steps: 7 }); label(F, t, x + dx, 99, WHITE, 4.4);
      });
      [[122, 51, '#f4d32a'], [122, 92, '#8fe044'], [190, 51, '#ff3b30'], [190, 92, '#8fe044'], [246, 92, '#ffb31f'], [305, 50, '#8fe044'], [305, 92, '#ffb31f'], [363, 50, '#8fe044'], [363, 92, '#8fe044'], [421, 50, '#8fe044'], [421, 92, '#cfe044'], [489, 50, '#f4d32a'], [489, 92, '#8fe044']].forEach(([x, y, c], i) => F.button(x + dx, y, 19, 10, c, { lit: (i + ch) % 4 !== 1 }));
      [140, 441, 503, 553].forEach((x) => F.line(x + dx, 36, x + dx, 102, 'rgba(235,235,235,0.55)', 1.2));
    });
    F.button(570, 72, 20, 14, '#8fe044', { lit: false }); label(F, 'STEREO', 570, 56, WHITE, 4.4); label(F, 'COUPLE', 570, 62, WHITE, 4.4);
    F.rocker(1100, 60, 46, 52, '#101114'); label(F, 'POWER', 1100, 97, '#1b1c20', 5);
    F.circle(1143, 52, 20, '#d9dbde', { stroke: '#3a3c40', sw: 2 }); label(F, 'PRO-XL', 1143, 84, '#1b1c20', 6);
  }, { find: 'behringer composer pro-xl mdx2600 compressor gate limiter de-esser' });

  add('warm-buscomp', 'Compressors & gates', 'VCA Bus-Comp', 1, (F) => {
    F.panel('#141416', { finish: 'satin' });
    F.ears([[30, 16], [30, 90], [1170, 16], [1170, 90]]);
    F.rect(115, 6, 114, 98, '#26272b', { r: 5 }); F.vu(120, 12, 104, 64, { face: 'black', label: 'dB', bezel: 2, foot: 'rgba(0,0,0,0)' }); label(F, 'COMPRESSION', 172, 68, FAINT, 5);
    F.rect(275, 8, 747, 95, '#1d1e22', { r: 12, stroke: '#8c9096', sw: 2 });
    [[314, 'THRESHOLD', -40], [402, 'ATTACK mS', 10], [488, 'RATIO', -10], [575, 'RELEASE S', 45], [662, 'HPF Hz', 0], [747, 'MAKE UP', -25]].forEach(([x, t, a]) => { label(F, t, x, 20, WHITE, 5.4); F.knob(x, 58, 23, 'silver', { a, scaleCol: WHITE, steps: 11 }); });
    [[830, 'COMPRESSOR'], [900, 'EXTERNAL', 'SIDE-CHAIN'], [970, 'ENGAGE', 'TRANSFORMERS']].forEach(([x, t, t2]) => { label(F, t, x, 17, WHITE, 5); if (t2) label(F, t2, x, 25, WHITE, 5); F.button(x, 58, 44, 42, '#ffe9b4', { lit: true }); });
    label(F, 'POWER ON', 1082, 18, WHITE, 5.4); F.rocker(1082, 56, 24, 46, '#101114'); label(F, 'OFF', 1082, 94, WHITE, 5);
    F.text('BUS-COMP', 1147, 46, 9.5, WHITE, { bold: true, max: 70 }); label(F, '2 CHANNEL VCA', 1147, 62, FAINT, 4.8); label(F, 'BUS COMPRESSOR', 1147, 70, FAINT, 4.8);
    F.text('VCA', 62, 52, 15, '#d8262c', { bold: true, italic: true });
  }, { find: 'warm audio bus-comp vca bus compressor ssl g' });

  /* -------------------------------------------- the 8900 gain control */

  // knobs as on the unit: a black fluted collar, a glossy coloured cap and a
  // grey pointer; positions are taken from a front-on picture (1917 px = 19in)
  const G8900 = 1200 / 1917;
  const GLOSS = { red: ['#ff7468', '#d8221a', '#8a0f0a'], yellow: ['#fff29a', '#f5c606', '#a67b00'], green: ['#57a866', '#1f7d30', '#0d4617'], white: ['#ffffff', '#e9e9e6', '#aeb0ac'] };
  const capKnob = (F, x, y, R, capR, col, deg) => {
    const p = F.p, k = F.k;
    F.circle(x + R * 0.1, y + R * 0.18, R * 1.04, 'rgba(0,0,0,0.55)');
    F.circle(x, y, R, p.radial(x * k, y * k, R * k, [[0, '#3a3b3f'], [0.7, '#17181a'], [1, '#060607']]));
    for (let i = 0; i < 36; i++) {
      const t = (i / 36) * Math.PI * 2, u = Math.sin(t), v = -Math.cos(t);
      F.line(x + u * R * 0.82, y + v * R * 0.82, x + u * R * 0.99, y + v * R * 0.99, i % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.75)', R * 0.07);
    }
    F.circle(x, y, capR * 1.1, '#0b0b0c');
    const [hi, mid, lo] = GLOSS[col];
    F.circle(x, y, capR, p.radial(x * k, y * k, capR * k, [[0, hi], [0.55, mid], [1, lo]]), { stroke: 'rgba(0,0,0,0.45)', sw: 0.8 });
    F.circle(x - capR * 0.32, y - capR * 0.36, capR * 0.16, 'rgba(255,255,255,0.38)');
    // the pointer flag on the collar
    const t = (deg * Math.PI) / 180, at = (rr, d = 0) => [(x + Math.sin(t + d) * rr) * k, (y - Math.cos(t + d) * rr) * k];
    const c = p.c;
    c.fillStyle = '#c3c6ca';
    c.beginPath(); c.moveTo(...at(R * 1.3)); c.lineTo(...at(R * 0.98, 0.17)); c.lineTo(...at(R * 0.98, -0.17)); c.closePath(); c.fill();
    p.knobs.push({ x: x * k, y: y * k, r: R * k, col: '#17181a' });
  };
  add('gml8900', 'Compressors & gates', '8900 dynamic gain control', 2, (F) => {
    const S = G8900, W = '#eef0ee';
    F.panel('#111113', { finish: 'satin' });
    F.ears([]);
    // screw heads let into the panel
    [[253, 420], [956, 418], [1660, 416], [333, 661], [956, 661], [1581, 660]].forEach(([u, v]) => {
      const x = u * S, y = (v - 366) * S;
      F.circle(x, y, 10.5, '#050506', { stroke: 'rgba(255,255,255,0.14)', sw: 0.9 });
      F.circle(x, y, 4.6, '#232427');
    });
    // one channel, measured on a picture twice as big as the panel's left side
    const channel = (dx, title) => {
      const X = (u) => (u / 2 + 150 + dx) * S, Y = (v) => (v / 2) * S;
      const text = (t, u, v, size, o) => F.text(t, X(u), Y(v), size, W, o);
      text(title, 748, 56, 8.6);
      [['−20', 340], ['15', 445], ['10', 543], ['5', 643], ['0 dB', 750], ['5', 845], ['10', 946], ['15', 1045], ['+20', 1140]].forEach(([t, u]) => text(t, u, 111, 5.6));
      // forty-segment gain and loss bar
      F.rect(X(338), Y(132), X(1145) - X(338), Y(56), '#45494e', { r: 1, stroke: '#000', sw: 1 });
      for (let i = 0; i < 40; i++) {
        const x = X(343) + (i * (X(1140) - X(343))) / 40;
        F.rect(x, Y(137), 3.1, Y(44), i === 19 ? '#f4f27a' : '#98937f');
        if (i && i % 10 === 0) F.line(x - 0.9, Y(132), x - 0.9, Y(188), '#101012', 1);
      }
      text('LOSS', 493, 209, 4.6); text('GAIN CONTROL', 743, 226, 5.8); text('GAIN', 997, 207, 4.6);
      text('IN', 97, 218, 5.6); text('SIDECHAIN', 260, 218, 5.6);
      F.button(X(84), Y(275), 21, 21, '#ff2b30', { lit: true });
      F.button(X(247), Y(275), 21, 21, '#73777d');
      text('RATIO', 563, 272, 5.8);
      [[471, '#ff3b30'], [532, '#ff9d22'], [592, '#2fbf7a']].forEach(([u, c]) => F.offled(X(u), Y(297), c, 4));
      F.led(X(652), Y(297), '#c8ff1f', 4);
      text('P', 887, 270, 5.6); text('F', 946, 270, 5.6); text('S', 1007, 270, 5.6);
      [[885, '#ff3b30'], [945, '#ff9d22'], [1007, '#2fbf7a']].forEach(([u, c]) => F.offled(X(u), Y(295), c, 4));
      // headings, with the dual-knob sign between the two names
      const sign = (u, v) => { F.line(X(u - 24), Y(v), X(u + 24), Y(v), W, 1); F.circle(X(u), Y(v), 4.2, '#111113', { stroke: W, sw: 1 }); F.circle(X(u), Y(v), 1.4, W); };
      text('THRESHOLD', 178, 343, 5.8);
      text('TIMING', 482, 343, 5.8); sign(560, 343); text('REL HYST.', 660, 343, 5.8);
      text('CREST FACTOR', 947, 341, 5.8); text('FAST', 888, 373, 5.2); sign(945, 373); text('PEAK', 1005, 373, 5.2);
      text('OUTPUT', 1237, 340, 5.8); sign(1332, 340); text('RATIO', 1414, 340, 5.8);
      // scales: a thin open ring, a tick towards each figure
      const scale = (cu, cv, marks) => {
        const x = X(cu), y = Y(cv), R = 28;
        for (let a = -142; a < 142; a += 8) {
          const t0 = (a * Math.PI) / 180, t1 = (Math.min(142, a + 8) * Math.PI) / 180;
          F.line(x + Math.sin(t0) * R, y - Math.cos(t0) * R, x + Math.sin(t1) * R, y - Math.cos(t1) * R, 'rgba(238,240,238,0.75)', 0.8);
        }
        marks.forEach(([t, u, v, tick]) => {
          const mx = X(u), my = Y(v), d = Math.hypot(mx - x, my - y) || 1, ux = (mx - x) / d, uy = (my - y) / d;
          if (tick !== false) F.line(x + ux * R, y + uy * R, x + ux * Math.min(d - 4, R + 8), y + uy * Math.min(d - 4, R + 8), W, 1);
          F.text(t, mx, my, t.length > 2 ? 3.9 : 4.4, W);
        });
      };
      scale(176, 500, [['10', 163, 380], ['5', 62, 457], ['15', 295, 457], ['2', 55, 540], ['18', 297, 542], ['0', 93, 603], ['20', 260, 603]]);
      scale(548, 497, [['1.5', 461, 393, false], ['15', 462, 422], ['20', 441, 460], ['30', 431, 530], ['40', 442, 556], ['60', 454, 580], ['1', 451, 600, false], ['70', 478, 606], ['10', 537, 379], ['2', 604, 362, false], ['5', 612, 387], ['3', 677, 412], ['2.4', 683, 446], ['4', 703, 471, false], ['5', 705, 520], ['6', 693, 565], ['1.2', 645, 606], ['7', 672, 599, false]]);
      scale(947, 497, [['', 945, 400], ['5', 839, 440], ['15', 1061, 445], ['2', 828, 548], ['18', 1065, 556], ['0', 863, 602], ['20', 1035, 602]]);
      scale(1326, 497, [['1.8', 1277, 362, false], ['3', 1294, 383], ['2', 1350, 358, false], ['5', 1353, 381], ['3', 1400, 375], ['4', 1435, 400, false], ['8', 1428, 420], ['10', 1458, 476], ['5', 1475, 508], ['12', 1458, 534], ['10', 1471, 557, false], ['20', 1455, 585], ['14', 1408, 606], ['∞', 1434, 605, false], ['0', 1230, 424, false], ['1', 1247, 408], ['1.3', 1199, 428, false], ['-1', 1210, 450], ['-3', 1205, 517], ['-5', 1222, 575], ['1.1', 1218, 603, false], ['-6', 1249, 603]]);
      text('dB', 175, 617, 5.2); text('ms', 561, 613, 5.2); text('dB', 946, 613, 5.2); text('dB', 1332, 611, 5.2);
      F.line(X(488), Y(610), X(478), Y(632), W, 1); F.line(X(478), Y(632), X(436), Y(632), W, 1); text('OFF', 449, 646, 4);
      F.line(X(1262), Y(610), X(1248), Y(630), W, 1); F.line(X(1248), Y(630), X(1206), Y(630), W, 1); text('SOFT', 1227, 643, 4);
      capKnob(F, X(176), Y(500), 25, 20.5, 'red', -40);
      capKnob(F, X(548), Y(497), 25, 14.5, 'yellow', -45);
      capKnob(F, X(947), Y(497), 25, 14.5, 'green', 27);
      capKnob(F, X(1326), Y(497), 24.5, 14.5, 'white', -52);
    };
    channel(0, 'LEFT CHANNEL');
    channel(861, 'RIGHT CHANNEL');
    F.text('STEREO COUPLE', 957 * S, 105 * S, 5.6, W);
    F.button(957 * S, 137 * S, 21, 21, '#ff2b30', { lit: true });
    F.text('MODEL 8900', 1470 * S, 336 * S, 6.4, W, { italic: true });
    F.text('DYNAMIC GAIN CONTROL - SERIES III', 1672 * S, 336 * S, 6.4, W, { italic: true, max: 150 });
  }, { find: 'gml george massenburg labs 8900 series 3 compressor limiter dynamic range controller loudness' });

  // the Fatso as Kush make it: copper front, cream dials and rocker keys;
  // positions from a straightened picture of the front
  add('ubk-fatso', 'Compressors & gates', 'UBK Fatso', 1, (F) => {
    const p = F.p, k = F.k, ink = '#f2ecdd';
    F.panel('#8a5b31', { finish: 'satin' });
    F.ears([]);
    [[77, 21.6], [77, 93], [1118, 24.6], [1118, 87.6]].forEach(([x, y]) => p.screw(x * k, y * k, 8 * k, '#2c2c2e'));
    // a rocker key in its black surround, with the raised pill on its face
    const key = (x, y, col) => {
      const [hi, lo] = col === 'grey' ? ['#c9c5d2', '#8e8a99'] : ['#3a3b40', '#151518'];
      F.rect(x - 23, y - 12.5, 46, 25, '#0e0c0b', { r: 2 });
      F.rect(x - 20.5, y - 10.5, 41, 21, p.grad(0, (y - 10.5) * k, 0, (y + 10.5) * k, [[0, hi], [1, lo]]), { r: 2 });
      F.rect(x - 11, y - 3.5, 22, 7, 'rgba(255,255,255,0.14)', { r: 3.5, stroke: 'rgba(0,0,0,0.35)', sw: 0.7 });
    };
    const lamp = (x, y, col, on) => (on ? F.led(x, y, col, 3.4) : F.offled(x, y, col, 3.4));
    const channel = (dx) => {
      const X = (x) => x + dx;
      const line = (x1, y1, x2, y2) => F.line(X(x1), y1, X(x2), y2, ink, 0.9);
      F.knob(X(111), 59.4, 48.5, 'silver', { style: 'dial', a: 240, scale: false });
      F.knob(X(511), 59.4, 48.5, 'silver', { style: 'dial', a: 48, scale: false });
      line(114, 6.6, 162, 6.6); line(114, 6.6, 114, 10); line(162, 6.6, 162, 11);
      F.text('IN', X(166), 14, 5, ink);
      line(469, 6.6, 510, 6.6); line(469, 6.6, 469, 10); line(510, 6.6, 510, 10);
      F.text('OUT', X(459), 14.4, 5, ink);
      [['SPLAT', 28.5, '#2fbf6a'], ['SMOOTH', 42.6, '#ffb02a'], ['SPANK', 56.4, '#ff3b30']].forEach(([t, y, c], i) => { F.text(t, X(172), y, 5.2, ink, { align: 'left' }); lamp(X(212), y, c, i === 1); });
      line(212, 39, 212, 35.4); line(212, 35.4, 232, 35.4); line(232, 35.4, 232, 45.6);
      F.text('GLUE', X(241), 50.4, 5.2, ink);
      key(X(191), 78.6, 'grey');
      // gain reduction, two rows: 1 to 15 above and 1 to 20 below
      const red = '#ff3b30', amb = '#ffb02a', grn = '#2fd06a';
      [['15', 227, red], ['12', 256, red], ['10', 283.5, red], ['7', 312, amb], ['5', 340, amb], ['3', 368, grn], ['2', 396, grn], ['1', 424.5, grn]].forEach(([t, x, c]) => { F.text(t, X(x), 12.6, 4.8, ink); lamp(X(x), 21.6, c, false); });
      [['20', 229.5, red], ['15', 257, red], ['10', 285, red], ['7', 313.5, amb], ['5', 341, amb], ['3', 370, grn], ['2', 397.5, grn], ['1', 426, grn]].forEach(([t, x, c], i) => { lamp(X(x), 90.6, c, i > 4); F.text(t, X(x), 101.4, 4.8, ink); });
      [[272, 62, grn], [279, 48.6, grn], [290, 40.5, grn], [303.6, 37.5, amb], [316.5, 40.5, amb], [328.5, 48.6, red], [335.4, 62, red]].forEach(([x, y, c], i) => lamp(X(x), y, c, i < 2));
      F.text('WARMTH', X(303.6), 54.3, 4.6, ink);
      key(X(303.6), 70.8, 'grey');
      line(326, 78, 370, 78); line(370, 78, 370, 73.5);
      F.text('ROAST', X(367.5), 39, 5.2, ink); F.text('COMFY', X(368), 54, 5.2, ink); F.text('LINKED', X(370), 69.6, 5.2, ink);
      lamp(X(393), 36.6, red, false); lamp(X(393.6), 51.6, amb, true); lamp(X(393.6), 67.5, red, false);
      F.text('TRAFO', X(431), 33.6, 4.6, ink); F.text('BYPASS', X(429.6), 45, 4.6, ink);
      lamp(X(450), 31.2, grn, true); lamp(X(450.6), 46.5, red, false);
      key(X(433.5), 70.2, 'black');
    };
    channel(0);
    channel(498);
    F.text('Fatso', 563, 104, 9.5, ink, { font: 'cond' });
    F.rect(1062, 28, 46, 60, '#0c0b0a', { r: 3 });
    F.rocker(1085, 58, 32, 50);
  }, { find: 'kush audio ubk fatso fatso jr dual channel compressor tape warmth saturation' });

  // Lil FrEQ: white-boxed sections, black pointer knobs and two numbered
  // dials; positions from the maker's front picture, halves at 3x
  add('lil-freq', 'Equalisers', 'Lil FrEQ', 1, (F) => {
    const p = F.p, k = F.k, ink = '#eef0f2', blue = '#8cc2f2', bg = '#1b1c1f';
    F.panel(bg, { finish: 'matte' });
    F.ears([]);
    [[79.5, 23.6], [79.5, 85], [1121, 23.6], [1121, 86]].forEach(([x, y]) => p.screw(x * k, y * k, 7.5 * k, '#2a2a2c'));
    // left half L(), right half R(): picture positions to panel positions
    const L = (x) => x * 0.3009 - 1.7, R = (x) => x * 0.3009 + 600, Y = (y) => y * 0.3009 + 2.5;
    const outline = (pts) => {
      const c = p.c;
      c.strokeStyle = 'rgba(238,240,242,0.92)'; c.lineWidth = 1.3 * k; c.lineJoin = 'round';
      c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k))); c.closePath(); c.stroke();
    };
    const box = (x0, x1) => F.rect(x0, Y(10), x1 - x0, Y(340) - Y(10), null, { r: 7, stroke: 'rgba(238,240,242,0.92)', sw: 1.3 });
    // the input and output boxes leave a gap in their top line for the title
    const gapBox = (x0, x1, g0, g1) => {
      const c = p.c, y0 = Y(10), y1 = Y(340), r = 7;
      c.strokeStyle = 'rgba(238,240,242,0.92)'; c.lineWidth = 1.3 * k;
      c.beginPath(); c.moveTo(g1 * k, y0 * k);
      c.arcTo(x1 * k, y0 * k, x1 * k, y1 * k, r * k); c.arcTo(x1 * k, y1 * k, x0 * k, y1 * k, r * k);
      c.arcTo(x0 * k, y1 * k, x0 * k, y0 * k, r * k); c.arcTo(x0 * k, y0 * k, x1 * k, y0 * k, r * k);
      c.lineTo(g0 * k, y0 * k); c.stroke();
    };
    gapBox(L(225), L(830), L(450), L(600));
    outline([[L(838), Y(10)], [L(1004), Y(10)], [L(1004), Y(135)], [L(1134), Y(135)], [L(1134), Y(340)], [L(838), Y(340)]]);
    outline([[L(1012), Y(10)], [L(1300), Y(10)], [L(1300), Y(340)], [L(1142), Y(340)], [L(1142), Y(128)], [L(1012), Y(128)]]);
    box(L(1310), L(1695));
    box(L(1705), R(90));
    box(R(100), R(488));
    // the top band reaches into the de-ess box, which steps round it
    outline([[R(496), Y(10)], [R(786), Y(10)], [R(786), Y(140)], [R(850), Y(140)], [R(884), Y(174)], [R(884), Y(340)], [R(496), Y(340)]]);
    outline([[R(794), Y(10)], [R(1096), Y(10)], [R(1096), Y(340)], [R(894), Y(340)], [R(894), Y(168)], [R(860), Y(132)], [R(794), Y(132)]]);
    gapBox(R(1104), R(1788), R(1438), R(1544));
    [['INPUT', L(525), 20], ['OUT', R(1491), 20], ['Hi-Pass', L(928), 40], ['Shelf', L(1080), 40], ['LF', L(1582), 40], ['Lo Mid', L(1960), 40], ['Hi Mid', R(392), 40], ['HF', R(735), 40], ['DS', R(840), 40]]
      .forEach(([t, x, y]) => F.text(t, x, Y(y), 9.4, blue));
    const T = (t, x, y, size = 4.6, col = ink) => F.text(t, x, y, size, col);
    const dot = (x, y, r = 8.4) => F.dot(x, y, r, '#e9e7de');
    const led = (x, y, col, on) => (on ? F.led(x, y, col, 3.2) : F.offled(x, y, col, 3.2));
    const knob = (x, y, r, a) => F.knob(x, y, r, 'black', { a, scale: false });
    // figures round a knob, each with its tick towards the figure
    const marks = (x, y, r, list) => list.forEach(([t, mx, my]) => {
      const d = Math.hypot(mx - x, my - y) || 1, ux = (mx - x) / d, uy = (my - y) / d;
      if (d > r + 7) F.line(x + ux * (r + 1.5), y + uy * (r + 1.5), x + ux * Math.min(d - 4.5, r + 7), y + uy * Math.min(d - 4.5, r + 7), ink, 0.9);
      F.text(t, mx, my, t.length > 3 ? 3.7 : 4.2, ink);
    });
    const at = (f, list) => list.map(([t, x, y]) => [t, f(x), Y(y)]);

    // input: instrument switch and jack, clip lamp and the big dial
    T('Inst.', L(405), Y(42), 4.8); dot(L(400), Y(100)); led(L(348), Y(128), '#ffb02a', false);
    T('In', L(405), Y(160), 4.8);
    F.circle(L(400), Y(250), 19.5, p.radial(L(400) * k, Y(250) * k, 19.5 * k, [[0, '#ffffff'], [0.55, '#c6c9cd'], [1, '#6d7076']]));
    F.circle(L(400), Y(250), 12.5, '#2b2d31'); F.circle(L(400), Y(250), 7.5, '#050506');
    T('Bad!', L(490), Y(102), 4.6); T('Clip', L(485), Y(160), 4.6); led(L(488), Y(130), '#ff3b30', false);
    F.knob(L(668), Y(188), 47, 'silver', { style: 'dial', a: 150, scale: false });
    F.line(L(668), Y(10), L(668), Y(30), ink, 1);

    // high-pass: its corner lamps and the two step keys
    T('In', L(862), Y(96), 4.8); dot(L(920), Y(100));
    [['30Hz', 890, 316, 852, 290, '#b7ff2a', 1], ['60', 848, 226, 878, 245, '#2fd06a', 0], ['80', 882, 189, 908, 208, '#ffb02a', 0], ['100', 922, 163, 950, 188, '#ffb02a', 0], ['140', 985, 156, 998, 183, '#ff7a22', 1], ['200', 1045, 156, 1045, 182, '#ff7a22', 1], ['270', 1100, 156, 1092, 182, '#ff3b30', 0], ['330', 1140, 212, 1136, 182, '#ff3b30', 0]]
      .forEach(([t, tx, ty, x, y, c, on]) => { T(t, L(tx), Y(ty), 4.2); led(L(x), Y(y), c, on); });
    T('30', L(852), Y(265), 4.2);
    T('HP', L(1025), Y(212), 6, blue);
    [965, 1068].forEach((x, i) => {
      dot(L(x), Y(256), 12);
      const c = p.c, sx = i ? 1 : -1, ax = L(x), ay = Y(320);
      c.strokeStyle = blue; c.lineWidth = 2 * k; c.lineJoin = 'round';
      c.beginPath(); c.moveTo((ax + sx * 13) * k, ay * k); c.lineTo((ax - sx * 9) * k, (ay - 6) * k); c.lineTo((ax - sx * 9) * k, (ay + 6) * k); c.closePath(); c.stroke();
    });

    // shelves: two small knobs, high above low
    dot(L(1058), Y(103)); led(L(1127), Y(130), '#2fd06a', false); T('In', L(1112), Y(96), 4.8);
    knob(L(1208), Y(100), 14.5, 0);
    marks(L(1208), Y(100), 14.5, at(L, [['-2', 1175, 24], ['2', 1262, 24], ['-4', 1143, 55], ['4', 1291, 52], ['-6', 1135, 96], ['6', 1295, 96], ['8', 1293, 132], ['-10', 1166, 160], ['10dB', 1258, 160]]));
    knob(L(1208), Y(265), 14.5, 0);
    marks(L(1208), Y(265), 14.5, at(L, [['-2', 1180, 190], ['2', 1262, 190], ['4', 1291, 222], ['6', 1295, 260], ['8', 1293, 298], ['10', 1170, 328], ['10', 1262, 328]]));
    const shelf = (x, y, s) => { F.line(x - 7, y + s * 3, x - 2, y + s * 3, ink, 1); F.line(x - 2, y + s * 3, x + 2, y - s * 3, ink, 1); F.line(x + 2, y - s * 3, x + 7, y - s * 3, ink, 1); };
    shelf(L(1215), Y(158), 1); shelf(L(1215), Y(326), -1);

    // four parametric bands: gain above, width and frequency below
    const curve = (x, y, wide) => { const w = wide ? 6 : 3.5; F.line(x - w, y + 4, x, y - 3, ink, 0.9); F.line(x, y - 3, x + w, y + 4, ink, 0.9); };
    const gainMarks = (cx, f) => marks(cx, Y(100), 20, at(f, [['-2', 1355, 28], ['2dB', 1470, 26], ['-4', 1328, 55], ['4', 1492, 55], ['-7', 1322, 95], ['7', 1498, 95], ['-11', 1326, 138], ['11', 1494, 138], ['-14', 1350, 172], ['+14dB', 1442, 172]].map(([t, x, y]) => [t, x - 1398, y])).map(([t, dx, y]) => [t, cx + (dx - f(0)) / 1, y]));
    // gain knobs: the same ring of figures for each band
    const GAIN = [['-2', -43, 28], ['2dB', 72, 26], ['-4', -70, 55], ['4', 94, 55], ['-7', -76, 95], ['7', 100, 95], ['-11', -72, 138], ['11', 96, 138], ['-14', -48, 172], ['+14dB', 44, 172]];
    [L(1398), L(1800), R(200), R(598)].forEach((cx, i) => {
      knob(cx, Y(100), 18, 0);
      // the top band's switch lamp takes the place of its 11
      marks(cx, Y(100), 18, GAIN.filter(([t]) => i < 3 || t !== '11').map(([t, dx, y]) => [t, cx + dx * 0.3009, Y(y)]));
    });
    T('DS', L(1325), Y(156), 3.8);
    const BW = [['.3', -68, 287], ['.5', -62, 221], ['.7', 20, 186], ['1', 66, 216], ['2', 84, 302]];
    const BW_HF = [['.3', -84, 287], ['.5', -80, 217], ['.7', 12, 186], ['1', 70, 218], ['1.5', 84, 243], ['2', 68, 302]];
    [[L(1400), 100], [L(1800), 96], [R(200), 102], [R(600), 0]].forEach(([cx, a], i) => {
      knob(cx, Y(268), 13, a);
      marks(cx, Y(268), 13, (i < 3 ? BW : BW_HF).map(([t, dx, y]) => [t, cx + dx * 0.3009, Y(y)]));
      T('BW', cx - 66 * 0.3009, Y(190), 4); T('.1', cx - 68 * 0.3009, Y(326), 4); T('oct', cx + 8 * 0.3009, Y(327), 4);
      curve(cx - 42 * 0.3009, Y(322), false); curve(cx + 62 * 0.3009, Y(322), true);
    });
    knob(L(1590), Y(264), 18, 64);
    marks(L(1590), Y(264), 18, at(L, [['40', 1515, 325], ['60', 1497, 251], ['80', 1503, 221], ['100', 1515, 192], ['200', 1556, 158], ['250Hz', 1622, 158], ['300', 1672, 189], ['400', 1706, 247], ['500', 1698, 295], ['600', 1684, 326]]));
    knob(R(8), Y(268), 18, -8);
    marks(R(8), Y(268), 18, [['100', L(1885), Y(326)], ['300', L(1868), Y(190)], ['500', R(-50), Y(165)], ['800Hz', R(30), Y(161)], ['1k', R(70), Y(188)], ['1.2', R(78), Y(213)], ['2k', R(76), Y(292)], ['2.7', R(68), Y(326)]]);
    T('1.5k', R(98), Y(250), 4);
    knob(R(395), Y(262), 18, 22);
    marks(R(395), Y(262), 18, at(R, [['400', 318, 326], ['600', 286, 262], ['1k', 304, 198], ['2k', 346, 170], ['3k', 391, 158], ['3.5k', 450, 167], ['4k', 470, 194], ['5k', 488, 225], ['6k', 489, 262], ['8k', 477, 300], ['10k', 462, 327]]));
    knob(R(785), Y(262), 18, 30);
    marks(R(785), Y(262), 18, at(R, [['900', 697, 326], ['1k', 690, 298], ['2k', 699, 204], ['4k', 735, 166], ['6.5k', 798, 154], ['8k', 855, 185], ['9k', 868, 212], ['10k', 878, 236], ['12k', 883, 262], ['15', 872, 292], ['20k', 868, 326]]));
    // band switches and lamps
    [['In', 1558, 98, 1558, 130, 1648, 103, L], ['In', 1953, 98, 1953, 130, 45, 103, null], ['In', 350, 96, 348, 130, 440, 103, R], ['', 688, 98, 688, 130, 740, 103, R]].forEach(([t, tx, ty, lx, ly, bx, by, f]) => {
      const g = f || L;
      if (t) T(t, g(tx), Y(ty), 4.8);
      led(g(lx), Y(ly), '#b7ff2a', true);
      dot(f ? f(bx) : R(bx), Y(by));
    });

    // de-ess and high-frequency limit
    led(R(787), Y(130), '#3aa8ff', true);
    dot(R(832), Y(100));
    T('Thrsh', R(922), Y(28), 4.6);
    knob(R(1002), Y(100), 14.5, 0);
    marks(R(1002), Y(100), 14.5, at(R, [['0', 1000, 27], ['3', 1040, 27], ['6', 920, 53], ['-6', 1074, 53], ['10', 898, 96], ['-10', 1080, 96], ['20', 928, 157], ['-20', 1050, 157]]));
    led(R(893), Y(66), '#2fd06a', false); led(R(893), Y(140), '#ffb02a', false); led(R(1097), Y(130), '#ff3b30', false);
    knob(R(1002), Y(262), 14.5, -4);
    marks(R(1002), Y(262), 14.5, at(R, [['830', 928, 326], ['1k', 918, 290], ['2k', 925, 218], ['3k', 945, 188], ['5k', 986, 174], ['6k', 1040, 186], ['7k', 1066, 218], ['8k', 1079, 256], ['10k', 1076, 291]]));
    T('F', R(988), Y(326), 4.4);
    led(R(893), Y(212), '#ff7a22', true); led(R(893), Y(288), '#ff3b30', false); led(R(1097), Y(222), '#ff7a22', true);
    T('Dynamics', R(1112), Y(319), 4.6, blue);

    // bypass, limiter, the output dial and power
    T('BYP ALL', R(1172), Y(38), 4.2, blue); dot(R(1165), Y(103), 12);
    T('HF LIM', R(1166), Y(198), 4.2, blue); dot(R(1162), Y(247), 9.6);
    F.knob(R(1381), Y(188), 46, 'silver', { style: 'dial', a: 150, scale: false });
    F.line(R(1381), Y(12), R(1381), Y(34), ink, 1);
    F.rect(R(1620) - 20, Y(175) - 25, 40, 50, '#0c0d0f', { r: 3 });
    F.rocker(R(1620), Y(173), 28, 40);
    T('POWER', R(1622), Y(301), 6.2, blue);
    F.text('Lil FrEQ', 1170, 72, 9.5, blue, { italic: true, angle: -10, max: 56 });
  }, {
    find: 'empirical labs lil freq el-q elq equalizer equaliser parametric de-esser',
    rear: {
      kind: 'layout', src: 110,
      parts: [['inlet', 88, 55], ['text', 305, 22, 'Model ELQ', 7], ['text', 305, 40, 'FUSE AND VOLTAGE SELECT ARE INSIDE UNIT.', 4.6], ['text', 305, 52, 'UNPLUG AC AND REMOVE TOP COVER.', 4.6], ['text', 305, 64, 'USE .5 AMP 5x20mm FUSE.', 4.6], ['text', 305, 76, 'CAUTION: DANGEROUS VOLTAGES', 4.6],
        ['text', 482, 40, 'Class A', 5], ['text', 482, 52, 'Output', 5], ['text', 482, 64, '(BAL)', 5], ['xlrm', 539, 55], ['vtext', 586, 55, 'Transformer', 5.5],
        ['text', 727, 40, 'Lil FrEQ', 13], ['text', 815, 14, 'OUTPUT', 7], ['jack', 861, 55], ['xlrm', 930, 55], ['text', 858, 96, 'UNBAL', 4.6], ['text', 930, 96, 'BAL', 4.6],
        ['vtext', 973, 55, 'FLOAT UNUSED PINS', 4.4], ['text', 1076, 14, 'Balanced INPUT', 7], ['jack', 1043, 55], ['xlrf', 1119, 55], ['text', 1062, 100, 'PIN 2 HOT TO JACK TIP', 4.4]],
    },
  });

  /* ------------------------------------------------------ reverb & effects */

  add('m7', 'Reverb & effects', 'M7 stereo reverb', 1, (F) => {
    F.panel('#111214', { finish: 'satin' });
    F.ears([[24, 18], [24, 88], [1176, 18], [1176, 88]]);
    F.text('M7', 80, 20, 17, WHITE, { bold: true }); F.text('Stereo Reverb Processor', 275, 11, 8.5, WHITE, { italic: true });
    F.knob(121, 58, 27, 'white', { a: -30, scaleCol: WHITE, steps: 11 }); label(F, 'Input', 127, 97, WHITE, 5.4);
    F.rect(212, 19, 290, 80, '#1a0607', { r: 3 });
    F.text('Display Level', 348, 40, 12.5, '#ff3a30', { font: 'mono', bold: true, spacing: 1.6, glow: true });
    F.text('2', 268, 72, 12.5, '#ff3a30', { font: 'mono', bold: true });
    for (let i = 0; i < 6; i++) { F.rect(228, 24 + i * 12.4, 8, 3, '#5a1c1c'); F.rect(478, 24 + i * 12.4, 8, 3, '#5a1c1c'); }
    [[35, '^'], [72, 'v']].forEach(([y, g]) => { F.button(530, y, 32, 20, '#cfd2d6', { round: 10 }); F.text(g, 530, y < 50 ? 13 : 97, 10, WHITE); });
    F.circle(628, 54, 40, '#6b6f75'); F.knob(628, 54, 37, 'silver', { a: 30, scale: false, style: 'metal' });
    [['Prog', 'Reg'], ['System', 'Store'], ['Edit', 'Enter']].forEach((row, r) => row.forEach((t, c) => { F.button(707 + c * 41, 22 + r * 32, 30, 18, '#cfd2d6', { round: 9 }); label(F, t, 707 + c * 41, 37 + r * 32, WHITE, 4.8); }));
    [0, 1, 2, 3].forEach((i) => { F.button(829 + i * 53, 25, 32, 20, '#e4e6e9', { round: 10 }); label(F, String(i + 1), 829 + i * 53, 43, WHITE, 5.4); });
    F.text('STEREO REVERB', 871, 88, 9, WHITE, { spacing: 2 });
    F.button(1032, 78, 32, 20, '#e4e6e9', { round: 10 }); label(F, 'Tap', 1032, 96, WHITE, 5.4);
    F.circle(1090, 34, 16, '#cfd2d6', { stroke: '#44474d', sw: 2 }); label(F, 'O   I', 1090, 11, WHITE, 6);
  }, { find: 'bricasti design m7 reverb stereo processor system1' });

  add('h9000', 'Reverb & effects', 'H9000 effects processor', 2, (F) => {
    F.panel('#d6d7da', { finish: 'brushed' });
    F.ears([[62, 33], [62, 188], [1138, 33], [1138, 188]]);
    const ink = '#1c1d22', knob = '#17181b';
    [['SETUP', 96, 44], ['METERS', 142, 44], ['SAVE', 96, 92], ['TAP', 96, 140], ['MUTE', 96, 182]].forEach(([t, x, y]) => { label(F, t, x, y - 21, ink, 6); F.circle(x, y, 14, knob); F.circle(x, y, 5, '#e8eaf0'); });
    [92, 116, 140, 172].forEach((y) => F.rect(128, y - 7, 30, 13, '#8d9096', { r: 6 }));
    F.rect(166, 9, 482, 204, '#08090b', { r: 3 });
    F.rect(218, 42, 368, 150, '#121a2e'); label(F, 'SESSION 904  ORCHESTRAL MIX', 300, 50, '#f0d98a', 5.6);
    [0, 1, 2, 3].forEach((i) => {
      const x = 270 + i * 76;
      F.rect(x, 62, 68, 10, '#2c4a8a'); F.rect(x, 74, 68, 98, '#0e1424', { stroke: '#3a64b8', sw: 1.6 });
      F.line(x + 34, 74, x + 34, 172, '#8c96aa', 1.2);
      F.rect(x + 8, 84, 52, 11, ['#3a78d8', '#dfe6f0', '#3a78d8', '#3a78d8'][i]); F.rect(x + 16, 112, 36, 11, ['#dfe6f0', '#3a78d8', '#3aa85a', '#dfe6f0'][i]); F.rect(x + 8, 140, 52, 11, ['#c8392f', '#3a78d8', '#c8392f', '#3a78d8'][i]);
    });
    ['DELETE', 'RENAME', 'DIRECT I/O'].forEach((t, i) => label(F, t, 192, 106 + i * 31, '#8c93a3', 4.6));
    [87, 112, 140, 170].forEach((y) => F.rect(655, y - 7, 30, 13, '#8d9096', { r: 6 }));
    F.circle(748, 60, 45, '#15161a');
    [[0, -27, '▲'], [0, 27, '▼'], [-27, 0, '◀'], [27, 0, '▶']].forEach(([dx, dy, g]) => { F.circle(748 + dx, 60 + dy, 12, '#2b2d33'); F.text(g, 748 + dx, 60 + dy, 8, '#e8eaf0'); });
    F.circle(748, 60, 14, '#2b2d33'); F.text('✓', 748, 60, 10, '#e8eaf0');
    F.circle(825, 60, 21, knob); F.text('✕', 825, 60, 12, '#e8eaf0');
    F.circle(825, 147, 56, '#8d9096'); F.circle(825, 147, 52, '#e4e6ea', { stroke: '#b3b6bd', sw: 2 }); F.circle(843, 132, 13, '#b6bac1'); F.circle(843, 132, 11, '#d5d8dd');
    ['SESSIONS', 'FX CHAINS', 'ALGORITHMS', 'PARAMETERS'].forEach((t, i) => { label(F, t, 916, 20 + i * 46, ink, 6); F.circle(916, 40 + i * 46, 14, knob); F.circle(916, 40 + i * 46, 5, '#e8eaf0'); });
    [['1', '2', '3', '▲'], ['4', '5', '6', '▼'], ['7', '8', '9', 'C'], ['.', '0', '-', '↵']].forEach((row, r) => row.forEach((t, c) => { F.circle(963 + c * 31.5, 37 + r * 31.5, 13, knob); F.text(t, 963 + c * 31.5, 37 + r * 31.5, 9, '#e8eaf0'); }));
    label(F, 'POWER', 1102, 16, ink, 6); F.circle(1100, 37, 15, knob);
    [82, 127].forEach((y) => { F.rect(1090, y - 17, 20, 36, '#2a2c31', { r: 3 }); F.rect(1096, y - 12, 8, 26, '#d0d3d8'); });
    F.text('H9000', 1005, 192, 22, '#13294d', { bold: true, spacing: 1 }); label(F, 'EFFECTS PROCESSOR', 1005, 208, '#13294d', 4.6);
  }, { find: 'eventide h9000 h9000r harmonizer effects processor' });

  /* ----------------------------------------------------- system processors */

  add('lmx48', 'System processors', 'LMX 48 processor', 1, (F) => {
    F.panel('#101113', { finish: 'matte' });
    F.ears([[30, 17], [30, 91], [1170, 17], [1170, 91]]);
    [60, 1078].forEach((x) => F.rect(x, 5, 62, 100, '#232428', { r: 14, stroke: '#3a3c42', sw: 2 }));
    F.text('LMX 48', 210, 85, 9, WHITE, { bold: true }); F.circle(160, 78, 11, '#16181b', { stroke: '#4a4d52', sw: 2 }); F.led(160, 78, '#2fe05a', 5);
    [['FRM', 210], ['SEC', 255]].forEach(([t, x]) => { label(F, t, x, 22, FAINT, 4.6); F.rect(x - 20, 30, 40, 38, '#c9cbcf', { r: 2 }); F.rect(x - 15, 36, 30, 25, '#17181a'); });
    [['SCENE', 28], ['', 51], ['EXIT', 78]].forEach(([t, y]) => { F.rect(285, y - 9, 44, 18, '#2a2316', { r: 3, stroke: '#77622c', sw: 1.4 }); if (t) F.text(t, 307, y, 6.4, '#ffb12a', { bold: true }); });
    [28, 51, 78].forEach((y) => { F.button(349, y, 16, 16, '#e9ebee'); });
    F.rect(392, 10, 123, 86, '#05070a', { r: 2 }); F.rect(457, 12, 56, 11, '#2f7a3a'); label(F, 'CONTOUR', 485, 18, '#e8ffe8', 4.4); label(F, 'Menu', 408, 18, '#d9dee6', 4.6);
    [['Termination', 'Network'], ['ISO-Float', 'Frame Preset'], ['Frame', 'Mains']].forEach(([a, b], i) => { label(F, a, 420, 38 + i * 23, '#d9dee6', 4.8); label(F, b, 488, 38 + i * 23, '#d9dee6', 4.8); });
    [28, 51, 78].forEach((y) => { F.button(556, y, 16, 16, '#e9ebee'); });
    F.circle(610, 51, 24, '#33353a'); F.knob(610, 51, 20, 'black', { a: 0, scale: false, style: 'metal' });
    for (let i = 0; i < 16; i++) {
      const x = 663 + i * 24.7;
      for (let j = 0; j < 4; j++) F.offled(x, 25 + j * 11, j === 0 ? '#ff3b30' : '#2fe05a', 2.6);
      F.led(x, 25 + 3 * 11, i === 2 || i === 6 || i === 10 ? '#2fe05a' : '#173d1f', 3.4);
      F.button(x, 77, 15, 15, i < 8 ? '#9da1a8' : i < 12 ? '#eef0f3' : '#e3302a', { lit: i >= 12 });
    }
    ['CLIP', '+4 dB', '+10 dB', 'SIGNAL'].forEach((t, j) => label(F, t, 1056, 25 + j * 11, FAINT, 4)); label(F, 'OUTPUT', 1056, 14, FAINT, 4); label(F, 'MUTE', 1056, 77, FAINT, 4.6);
  }, { find: 'lake lmx 48 lmx48 controller processor lm44 lm26 loudspeaker dsp' });

  add('lmx88', 'System processors', 'LMX 88 processor', 1, (F) => {
    F.panel('#101113', { finish: 'matte' });
    F.ears([[30, 17], [30, 91], [1170, 17], [1170, 91]]);
    [60, 1078].forEach((x) => F.rect(x, 5, 62, 100, '#232428', { r: 14, stroke: '#3a3c42', sw: 2 }));
    F.text('LMX 88', 210, 85, 9, WHITE, { bold: true }); F.circle(160, 78, 11, '#16181b', { stroke: '#4a4d52', sw: 2 }); F.led(160, 78, '#2fe05a', 5);
    [['FRM', 210], ['SEC', 255]].forEach(([t, x]) => { label(F, t, x, 22, FAINT, 4.6); F.rect(x - 20, 30, 40, 38, '#c9cbcf', { r: 2 }); F.rect(x - 15, 36, 30, 25, '#17181a'); });
    [['SCENE', 28], ['', 51], ['EXIT', 78]].forEach(([t, y]) => { F.rect(285, y - 9, 44, 18, '#2a2316', { r: 3, stroke: '#77622c', sw: 1.4 }); if (t) F.text(t, 307, y, 6.4, '#ffb12a', { bold: true }); });
    [28, 51, 78].forEach((y) => { F.button(349, y, 16, 16, '#e9ebee'); });
    F.rect(392, 10, 123, 86, '#05070a', { r: 2 }); F.rect(457, 12, 56, 11, '#2f7a3a'); label(F, 'CONTOUR', 485, 18, '#e8ffe8', 4.4); label(F, 'Menu', 408, 18, '#d9dee6', 4.6);
    for (let i = 0; i < 8; i++) { const x = 400 + i * 14.4; F.rect(x, 30, 9, 56, '#111a2a'); F.rect(x, 86 - (18 + ((i * 23) % 34)), 9, 18 + ((i * 23) % 34), i < 4 ? '#3aa0ff' : '#35d06a'); }
    [28, 51, 78].forEach((y) => { F.button(556, y, 16, 16, '#e9ebee'); });
    F.circle(610, 51, 24, '#33353a'); F.knob(610, 51, 20, 'black', { a: 0, scale: false, style: 'metal' });
    for (let i = 0; i < 16; i++) {
      const x = 663 + i * 24.7;
      for (let j = 0; j < 4; j++) F.offled(x, 25 + j * 11, j === 0 ? '#ff3b30' : '#2fe05a', 2.6);
      F.led(x, 58, i % 3 === 0 ? '#2fe05a' : '#173d1f', 3.4);
      F.button(x, 77, 15, 15, i < 8 ? '#9da1a8' : '#eef0f3', { lit: false });
    }
    ['CLIP', '+4 dB', '+10 dB', 'SIGNAL'].forEach((t, j) => label(F, t, 1056, 25 + j * 11, FAINT, 4)); label(F, 'OUTPUT', 1056, 14, FAINT, 4); label(F, 'MUTE', 1056, 77, FAINT, 4.6);
  }, { find: 'lake lmx 88 lmx88 controller processor loudspeaker dsp dante' });

  add('pa2', 'System processors', 'DriveRack PA2', 1, (F) => {
    F.panel('#0f1012', { finish: 'satin' });
    F.ears([[20, 17], [20, 93], [1180, 17], [1180, 93]]);
    label(F, 'RTA MIC INPUT', 145, 14, WHITE, 5); F.xlr(145, 63, 26);
    F.rect(270, 13, 142, 80, '#2a62c8', { r: 3 });
    F.text('4  ST 2WayM,M Sub', 341, 27, 7.4, '#eaf3ff', { font: 'mono', bold: true, max: 134 }); ['FB SUPPRESSION', 'GEQ  L+R LINKED', 'SUB SYNTH'].forEach((t, i) => F.text(t, 300, 46 + i * 16, 5.4, '#cfe0ff', { font: 'mono', align: 'left' }));
    label(F, 'BACK', 452, 16, WHITE, 4.8); F.button(452, 31, 20, 12, '#2a2c31'); label(F, 'SELECT', 540, 14, WHITE, 4.8);
    F.circle(500, 58, 40, '#1a1b1f', { stroke: '#44474d', sw: 2 }); F.knob(500, 58, 33, 'black', { a: 15, scale: false, style: 'metal' });
    F.circle(598, 53, 18, '#141518', { stroke: '#ff2f2a', sw: 3 }); F.text('WIZARD', 598, 53, 4.6, '#ff7a70', { bold: true });
    label(F, 'PRESET', 657, 12, WHITE, 5); [['RECALL', 30], ['STORE', 55], ['UTILITY', 80]].forEach(([t, y]) => { F.button(657, y, 17, 11, '#24262b'); label(F, t, 657, y - 11, FAINT, 4.4); });
    label(F, 'INSTANT ACCESS', 754, 12, WHITE, 5);
    [['RTA', 'AFS', 'SUB'], ['GEQ', 'COMP', 'LIM'], ['PEQ', 'DELAY', 'XOVER']].forEach((row, r) => row.forEach((t, c) => { F.button(720 + c * 34, 30 + r * 25, 17, 11, '#24262b'); label(F, t, 720 + c * 34, 19 + r * 25, FAINT, 4.4); }));
    label(F, 'INPUT', 862, 13, WHITE, 5); [850, 876].forEach((x) => { for (let j = 0; j < 7; j++) F.led(x, 24 + j * 10, j > 3 ? '#2fe05a' : '#25422b', 2.8); });
    label(F, 'OUTPUT', 995, 13, WHITE, 5);
    [920, 950, 985, 1010, 1045, 1070].forEach((x, i) => { for (let j = 0; j < 6; j++) F.led(x, 24 + j * 9.4, j > 2 ? '#2fe05a' : '#25422b', 2.8); F.button(x, 85, 17, 11, '#ffa41f', { lit: true }); label(F, i % 2 ? 'R' : 'L', x, 97, FAINT, 4.2); });
    ['HIGH', 'MID', 'LOW'].forEach((t, i) => label(F, t, 935 + i * 62, 104, FAINT, 4.2));
    F.text('DriveRack PA2', 1138, 48, 10, WHITE, { bold: true, max: 108 }); label(F, 'SPEAKER MANAGEMENT SYSTEM', 1138, 62, FAINT, 4);
  }, { find: 'dbx driverack pa2 speaker management processor crossover' });


  /* ---------------------------------------------- more dynamics and gates */

  add('dbx-160a', 'Compressors & gates', '160A compressor/limiter', 1, (F) => {
    const ink = '#f4f5f6';
    F.panel('#7c7f84', { finish: 'brushed' });
    F.ears([[18, 18], [18, 92], [1182, 18], [1182, 92]]);
    screwsAt(F, [[62, 20], [62, 92], [1138, 20], [1138, 92]], '#17181a');
    F.text('160A', 76, 71, 17, ink, { bold: false, spacing: 3 });
    [110, 186, 323, 497, 697, 1112].forEach((x) => F.line(x, 13, x, 97, '#2f86d6', 2.2));
    [[228, 'BYPASS', '#ff3b30'], [283, 'LINK', '#ffc022']].forEach(([x, t, c]) => { F.led(x, 36, c, 5); label(F, t, x, 58, ink, 4.6); F.circle(x, 81, 8, '#101113', { stroke: '#c9ccd0', sw: 2 }); });
    const cap = (x, kind, a) => { F.circle(x, 64, 23, '#0d0e10'); F.knob(x, 64, 18, kind, { a, style: 'flat', scale: false }); };
    nums(F, 378, 64, 33, ['-40', '-30', '-20', '-10', '0', '+10', '+20'], -135, 135, 4.6, ink); cap(378, 'red', -40); label(F, 'THRESHOLD', 378, 100, ink, 4.6);
    F.led(442, 36, '#2fe05a', 4.6); F.led(461, 36, '#ffd23a', 4.6); F.led(480, 36, '#ff3b30', 4.6); label(F, 'BELOW', 440, 47, ink, 3.6); label(F, 'ABOVE', 482, 47, ink, 3.6); label(F, 'OverEasy', 461, 59, ink, 4.4); F.circle(461, 81, 8, '#101113', { stroke: '#c9ccd0', sw: 2 });
    nums(F, 544, 62, 32, ['1:1', '2:1', '3:1', '4:1', '6:1', '10:1', '\u221e:1', '-2:1', '-1:1'], -135, 135, 4.4, ink); cap(544, 'sky', -20); label(F, 'COMPRESSION', 544, 92, ink, 4.6); label(F, 'RATIO', 544, 101, ink, 4.6);
    nums(F, 650, 62, 32, ['-20', '-10', '0', '+10', '+20'], -135, 135, 4.6, ink); cap(650, 'green', 0); label(F, 'OUTPUT', 650, 92, ink, 4.6); label(F, 'GAIN', 650, 101, ink, 4.6);
    F.led(718, 36, '#ff3b30', 4); F.led(718, 55, '#ff3b30', 4); label(F, 'INPUT', 741, 36, ink, 4.2); label(F, 'OUTPUT', 741, 55, ink, 4.2); F.circle(718, 81, 8, '#101113', { stroke: '#c9ccd0', sw: 2 }); label(F, 'DISPLAY', 723, 99, ink, 4.2);
    for (let i = 0; i < 21; i++) F.led(770 + i * 11.6, 46, i < 12 ? '#ffd23a' : '#ff3b30', 3.8);
    ['-40', '-30', '-20', '-16', '-12', '-10', '-8', '-6', '-5', '-4', '-3', '-2', '-1', '0', '1', '2', '4', '6', '8', '10', '20'].forEach((t, i) => label(F, t, 770 + i * 11.6, 55.5, ink, 3));
    for (let i = 0; i < 12; i++) F.led(770 + i * 11.6, 66, '#ff3b30', 3.8);
    label(F, 'LEVEL', 1040, 46, ink, 4.2); label(F, 'GAIN REDUCTION', 955, 66, ink, 4.2);
    F.text('COMPRESSOR / LIMITER', 880, 88, 6.4, ink, { spacing: 4, max: 280 });
  }, { find: 'dbx 160a 160 a compressor limiter vca' });

  const dbxDual = (F, o) => {
    const ink = o.ink;
    F.panel(o.panel, { finish: o.finish });
    F.ears([[20, 18], [20, 90], [1180, 18], [1180, 90]]);
    F.text('DYNAMICS', 38, 62, 5, o.brand, { bold: true, max: 30 }); label(F, o.sub, 40, 74, ink, 4);
    F.text(o.model, 1140, 52, 15, ink, { bold: true }); label(F, 'Compressor', 1140, 68, ink, 5.6); label(F, 'Limiter/Gate', 1140, 76, ink, 5.6);
    [0, 525].forEach((dx, i) => {
      label(F, 'CHANNEL ' + (i ? 'TWO' : 'ONE'), 130 + dx, 17, ink, 5.6);
      F.rect(245 + dx, 14, 124, 18, '#0d0e10', { r: 2 }); meter(F, 251 + dx, 23, 12, 10.2, { size: 6.5, cols: ['#ff3b30'], lit: 7 });
      F.rect(382 + dx, 14, 82, 18, '#0d0e10', { r: 2 }); meter(F, 388 + dx, 23, 8, 10.2, { size: 6.5, cols: ['#2fe05a', '#2fe05a', '#2fe05a', '#ffc022', '#ffc022', '#ffc022', '#ff3b30', '#ff3b30'], lit: 5 });
      label(F, 'GAIN REDUCTION', 307 + dx, 9, ink, 4.4); label(F, 'INPUT/OUTPUT LEVEL', 424 + dx, 9, ink, 4.4);
      [[77, 'THRESHOLD', 30], [130, 'RATIO', -40], [188, 'RELEASE', 10], [260, 'THRESHOLD', -20], [308, 'RATIO', 45], [372, 'ATTACK', -55], [440, 'RELEASE', 5], [500, 'OUTPUT', 0]].forEach(([x, t, a]) => { F.circle(x + dx, 68, 25, o.ring); F.knob(x + dx, 68, 19, 'black', { a: i ? -a : a, style: 'skirt', scaleCol: ink, steps: 9 }); label(F, t, x + dx, 101, ink, 4.6); });
      F.button(160 + dx, 45, 17, 13, '#e3302a', { lit: true }); label(F, 'SC MON', 160 + dx, 33, ink, 4.4);
      F.button(217 + dx, 52, 17, 13, '#4be35a', { lit: true }); label(F, 'OverEasy', 217 + dx, 36, ink, 4.4);
      F.button(450 + dx, 92, 15, 11, '#e3302a', { lit: false }); F.button(482 + dx, 45, 15, 11, '#ffc022', { lit: true }); label(F, 'BYPASS', 482 + dx, 33, ink, 4.4);
    });
    F.line(525, 8, 525, 102, ink, 1.4);
  };

  add('dbx-166xs', 'Compressors & gates', '166XS compressor/limiter', 1, (F) => dbxDual(F, { ink: '#17181a', panel: '#cbced2', finish: 'brushed', brand: '#a3141c', sub: '166XS', model: '166xs', ring: 'rgba(20,20,22,0.18)' }), { find: 'dbx 166xs 166 xs compressor limiter gate dual' });
  add('dbx-1066', 'Compressors & gates', '1066 compressor/limiter/gate', 1, (F) => dbxDual(F, { ink: WHITE, panel: '#15161a', finish: 'satin', brand: '#e8343c', sub: 'PROFESSIONAL', model: '1066', ring: '#22447a' }), { find: 'dbx 1066 compressor limiter gate dual' });

  add('vt747', 'Compressors & gates', 'VT-747SP stereo tube', 2, (F) => {
    const ink = '#3c4046';
    F.panel('#dfe0df', { finish: 'brushed' });
    F.ears([[48, 42], [48, 180], [1150, 20], [1150, 188]]);
    F.rect(24, 80, 34, 74, '#1b1c1f', { r: 3 }); label(F, 'METER', 41, 68, ink, 5);
    [[88, 'INPUT'], [150, 'THRESHOLD'], [220, 'COMPRESS'], [285, 'ATTACK'], [355, 'OUTPUT']].forEach(([x, t], i) => { dots(F, x, 62, 34, ink); F.circle(x, 62, 27, '#b9bcbf'); F.knob(x, 62, 23, 'cream', { a: [-50, 30, -10, 40, -30][i], scale: false }); label(F, t, x, 103, ink, 5); });
    [[90, 'GAIN'], [150, 'SC LINK'], [220, 'RELEASE'], [285, 'RATIO'], [355, 'MASTER']].forEach(([x, t], i) => { dots(F, x, 175, 34, ink); F.circle(x, 175, 27, '#b9bcbf'); F.knob(x, 175, 23, 'cream', { a: [20, -40, 10, -20, 45][i], scale: false }); label(F, t, x, 213, ink, 5); });
    [[92, '#e3302a'], [125, '#e3302a'], [157, '#e3302a'], [220, '#e3302a'], [288, '#202124'], [360, '#ff9420']].forEach(([x, c], i) => F.button(x, 130, 20, 24, c, { lit: c !== '#202124' }));
    F.rect(395, 14, 215, 193, '#d3d4d3', { r: 6, stroke: 'rgba(0,0,0,0.3)', sw: 2 });
    [[405, 24], [598, 24], [405, 196], [598, 196]].forEach(([x, y]) => F.circle(x, y, 7, '#8e9296'));
    const ctx = F.p.c, k = F.k;
    ctx.save(); ctx.beginPath(); ctx.ellipse(493 * k, 100 * k, 90 * k, 52 * k, 0, 0, Math.PI * 2); ctx.clip();
    F.vu(402, 46, 182, 108, { face: 'cream', bezel: 0, foot: 'rgba(0,0,0,0)', label: 'VU' }); ctx.restore();
    ctx.strokeStyle = '#8a8f95'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.ellipse(493 * k, 100 * k, 90 * k, 52 * k, 0, 0, Math.PI * 2); ctx.stroke();
    F.text('VT-747SP', 492, 172, 16, ink, { font: 'serif' }); label(F, 'VACUUM TUBE', 492, 189, ink, 5.6); F.lamp(492, 204, 7, '#d8262c');
    [665, 697, 731, 765, 800, 838].forEach((x, i) => { F.button(x, 22, 24, 20, '#17181b'); label(F, ['32', '95', '350', '1K5', '5K', '18K'][i], x, 40, ink, 4.6); });
    F.rect(640, 50, 235, 140, '#eceded', { r: 8, stroke: 'rgba(0,0,0,0.25)', sw: 2 });
    [668, 702, 737, 772, 808, 846].forEach((x, i) => { F.rect(x - 4, 58, 8, 122, '#1a1b1e', { r: 3 }); F.rect(x - 11, [86, 72, 98, 80, 68, 92][i], 22, 26, '#d8dadd', { r: 3, stroke: '#7d8187', sw: 2 }); });
    label(F, 'CLASS A PROGRAM EQUALIZER', 757, 206, ink, 6);
    F.rect(898, 40, 72, 145, '#2a0b0d', { r: 4, stroke: '#111', sw: 3 });
    for (let i = 0; i < 18; i++) F.led(934, 52 + i * 7, i < 3 ? '#ff3b30' : '#8e1418', 3.4);
    label(F, 'SPECTRAL', 934, 24, ink, 5); label(F, 'LEVEL', 934, 205, ink, 6);
    dots(F, 1035, 62, 40, ink); F.circle(1035, 62, 34, '#b9bcbf'); F.knob(1035, 62, 29, 'cream', { a: -25, scale: false }); label(F, 'MASTER', 1035, 20, ink, 5);
    F.circle(1105, 42, 14, '#c4c7ca', { stroke: '#6f7378', sw: 2 }); F.circle(1105, 188, 14, '#c4c7ca', { stroke: '#6f7378', sw: 2 });
    F.button(1035, 135, 22, 18, '#ff9420', { lit: true }); F.rect(1007, 155, 58, 42, '#141416', { r: 4 }); F.rect(1018, 162, 36, 28, '#3a0a0c', { r: 2 });
    F.rect(1093, 82, 74, 68, '#141416', { r: 6 }); F.circle(1130, 114, 22, '#d8dadd'); F.line(1130, 114, 1130, 96, '#17181b', 3); label(F, 'DESIGN', 1130, 142, '#e8eaec', 5);
  }, { find: 'avalon vt-747sp vt747 stereo tube compressor equalizer' });

  add('ds201', 'Compressors & gates', 'DS201 dual gate', 1, (F) => {
    F.panel('#141518', { finish: 'satin' });
    F.ears([[18, 16], [18, 94], [1182, 16], [1182, 94]]);
    [0, 525].forEach((dx, i) => {
      F.rect(62 + dx, 16, 500, 84, null, { r: 6, stroke: 'rgba(235,238,240,0.6)', sw: 1.6 });
      label(F, 'KEY SOURCE', 118 + dx, 10, WHITE, 4.8); label(F, 'FUNCTION', 290 + dx, 10, WHITE, 4.8); label(F, 'OUTPUT', 505 + dx, 10, WHITE, 4.8);
      F.toggle(150 + dx, 32, {}); label(F, 'INT  EXT', 150 + dx, 46, FAINT, 4.2); F.toggle(462 + dx, 30, {});
      [[113, 'HPF', -100], [187, 'LPF', 90], [258, 'THRESHOLD', -20], [335, 'ATTACK', -110], [390, 'HOLD', 30], [465, 'DECAY', 10], [530, 'RANGE', -60]].forEach(([x, t, a]) => { F.knob(x + dx, 62, 19, 'black', { a: i ? -a : a, scaleCol: WHITE, steps: 9, style: 'skirt' }); label(F, t, x + dx, 92, WHITE, 4.4); });
      [['#ff3b30', 383], ['#ffc022', 399], ['#2fe05a', 416]].forEach(([c, x], k) => F.led(x + dx, 28, c, 4.4));
      F.rect(569 + dx, 42, 20, 50, '#2a2b30', { r: 3 }); F.button(579 + dx, 76, 16, 18, '#e3302a', { lit: true }); F.button(579 + dx, 52, 14, 12, '#141416');
    });
    F.text('DS201', 1148, 62, 11, WHITE, { bold: true }); label(F, 'DUAL GATE', 1148, 45, WHITE, 5.4); label(F, 'FREQUENCY CONSCIOUS', 1148, 80, FAINT, 3.8);
  }, { find: 'drawmer ds201 dual noise gate' });

  /* ------------------------------------------------ more reverb and EQ */

  add('pcm96', 'Reverb & effects', 'PCM96 reverb/effects', 1, (F) => {
    const ink = '#3d382a';
    F.panel('#e3d6b2', { finish: 'brushed' });
    F.ears([[32, 16], [32, 94], [1176, 16], [1176, 94]]);
    F.text('PCM96', 108, 56, 22, '#b3a478', { bold: true, spacing: 1 }); F.text('PCM96', 107, 55, 22, '#8d7f57', { bold: true, spacing: 1 });
    label(F, 'HEADROOM', 260, 12, ink, 5); [['0', 26], ['3', 38], ['6', 50], ['10', 62], ['18', 74], ['30', 86]].forEach(([t, y], i) => { label(F, t, 260, y, ink, 4.6); F.offled(240, y, '#ffc022', 3); F.offled(280, y, '#ffc022', 3); }); F.led(240, 86, '#ffc022', 3); F.led(280, 86, '#ffc022', 3); label(F, 'SIGNAL', 260, 99, ink, 4.4);
    F.rect(368, 10, 372, 90, '#101011', { r: 24 });
    F.rect(392, 20, 250, 70, '#070707', { r: 4 });
    F.text('9 Large RHall 3 (Dark)', 405, 34, 6.6, '#f2d23c', { align: 'left', font: 'mono', bold: true, max: 220 });
    ['1: PreDelay     23ms', '2: Mid RT       3.42s', '3: RollOffFreq  6600.0Hz'].forEach((t, i) => F.text(t, 405, 52 + i * 13, 4.8, '#c8ae31', { align: 'left', font: 'mono', max: 220 }));
    [[39, 'SHOW'], [73, 'BACK']].forEach(([y, t]) => { F.circle(690, y, 10, '#1a1a1c', { stroke: '#444', sw: 1.6 }); label(F, t, 690, y - 15, '#e8e4d4', 4.2); });
    F.knob(760, 59, 40, 'cream', { a: -20, scale: false, style: 'metal' }); label(F, 'SELECT', 748, 11, ink, 4.6);
    [850, 908, 963].forEach((x) => F.knob(x, 59, 26, 'cream', { a: 0, scale: false, style: 'metal' }));
    F.rect(975, 18, 160, 80, '#101011', { r: 5 });
    [[992, 42], [1022, 42], [992, 74], [1022, 74]].forEach(([x, y], i) => { F.circle(x, y, 9, '#26272b'); label(F, ['SYSTEM', 'LOAD', 'COMPARE', 'STORE'][i], x, y - 15, '#e8e4d4', 4); });
    F.rect(1042, 46, 86, 30, '#050506', { r: 3 }); F.rect(1050, 56, 70, 5, '#26272b'); label(F, 'CARD', 1085, 36, '#e8e4d4', 4.4);
    F.circle(1150, 56, 16, '#d8cba5', { stroke: '#8d7f57', sw: 2 }); label(F, 'POWER', 1152, 82, ink, 4.6);
  }, { find: 'lexicon pcm96 pcm 96 reverb effects processor' });

  add('m350', 'Reverb & effects', 'M350 multi-effects', 1, (F) => {
    const ink = '#22262c';
    F.panel('#c6cfd9', { finish: 'brushed' });
    F.ears([[16, 18], [16, 92], [1184, 18], [1184, 92]]);
    [30, 1128].forEach((x) => { F.rect(x, 4, 44, 102, '#15161a', { r: 16 }); F.rect(x + 12, 26, 20, 58, '#0a0a0c', { r: 9 }); });
    label(F, 'INPUT / OUTPUT', 240, 14, ink, 5); label(F, 'MULTI EFFECTS', 455, 14, ink, 5); label(F, 'REVERB', 690, 14, ink, 5);
    [[206, 'IN', -20], [268, 'MIX', 40], [338, 'OUT', 0], [420, 'EFFECT', -70], [520, 'TIME', 20], [586, 'FEEDBACK', -40], [682, 'REVERB', 60], [783, 'DECAY', -15], [848, 'PRE DLY', 25], [912, 'MIX', 10]].forEach(([x, t, a], i) => { const big = x === 420 || x === 682; F.knob(x, 64, big ? 27 : 20, 'black', { a, scaleCol: ink, steps: big ? 15 : 9 }); label(F, t, x, 99, ink, 4.8); });
    [240, 305, 555].forEach((x) => F.button(x, 38, 14, 14, '#17181b'));
    [[222, '#2fe05a'], [286, '#ffc022'], [320, '#2fe05a']].forEach(([x, c]) => F.offled(x, 24, c, 3));
    label(F, 'CUSTOM PARAM', 1036, 16, ink, 4.8);
    F.rect(974, 26, 108, 68, '#101114', { r: 5 }); F.rect(985, 36, 86, 48, '#a8bca0', { r: 3 }); F.text('2.4', 1028, 56, 16, '#1c2a1c', { font: 'mono', bold: true }); label(F, 'SEC  HALL', 1028, 74, '#1c2a1c', 4.6);
    F.text('M350', 118, 62, 17, ink, { bold: true }); label(F, 'MULTI EFFECTS', 118, 80, ink, 4.8);
  }, { find: 'tc electronic m350 multi effects reverb delay' });

  add('p5033', 'Equalisers', '5033 five band EQ', 1, (F) => {
    const ink = '#24427e';
    F.panel('#d5dfea', { finish: 'satin' });
    F.ears([[58, 35], [58, 185], [1142, 35], [1142, 185], [148, 35], [148, 182], [1045, 35], [1045, 182]]);
    F.text('5033', 95, 98, 30, ink, { bold: false }); F.text('Portico Series', 95, 122, 13, ink); F.text('5 Band Equalizer', 95, 140, 13, ink);
    [252, 344, 542, 718, 896].forEach((x) => { F.line(x, 10, x + 2, 80, ink, 4); F.line(x + 2, 80, x + 22, 122, ink, 4); F.line(x + 22, 122, x + 22, 210, ink, 4); });
    F.text('ALL', 190, 36, 11, ink, { bold: true }); F.text('BYPASS', 190, 50, 11, ink, { bold: true }); F.button(190, 72, 24, 24, '#3a3d44', { round: 12 });
    F.knob(200, 156, 38, 'maroon', { a: -35, scale: false }); label(F, '0dB', 200, 108, ink, 11); label(F, '-12   TRIM   +12', 200, 204, ink, 10);
    const knob = (x, y, c, a, lo, hi) => { dots(F, x, y, 45, ink); F.knob(x, y, 34, c, { a, scale: false }); label(F, lo, x - 36, y + 38, ink, 9); label(F, hi, x + 36, y + 38, ink, 9); };
    knob(272, 68, 'navy', -50, '30', '300'); knob(322, 160, 'white', -80, '-12', '+12');
    knob(390, 68, 'navy', -130, '.2', '2K'); knob(455, 160, 'white', 140, '-12', '+12'); knob(520, 68, 'navy', -50, '50', '1K');
    knob(632, 70, 'white', 0, '-12', '+12'); knob(572, 156, 'navy', 10, '2', '9'); knob(700, 156, 'navy', -40, '300', '6K');
    knob(752, 68, 'navy', 60, '.5', '8'); knob(815, 160, 'white', -80, '-12', '+12'); knob(878, 68, 'navy', -40, '1.8', '18');
    knob(950, 160, 'white', 70, '-12', '+12'); knob(995, 68, 'navy', -110, '2.6', '26');
    [[458, 68, 'IN'], [636, 156, 'MF IN'], [815, 68, 'IN'], [1015, 156, 'LF/HF IN']].forEach(([x, y, t]) => { F.button(x, y, 24, 24, '#3a3d44', { round: 12 }); label(F, t, x, y < 100 ? 40 : 190, ink, 10); });
    [['LF', 325], ['LMF', 458], ['MF', 585], ['HMF', 815], ['HF', 942]].forEach(([t, x]) => F.text(t, x, 26, 14, ink, { bold: true }));
  }, { half: true, ref: 2400, find: 'rupert neve designs 5033 portico eq equalizer' });


  /* ------------------------------------------------------------ amplifiers */

  const ampFace = (F, name, o) => {
    const H = F.H;
    F.panel(o.panel || '#111215', { finish: 'matte' });
    F.ears([[18, 18], [18, H - 18], [1182, 18], [1182, H - 18]]);
    [[46, o.vent || 200], [1154 - (o.vent || 200), o.vent || 200]].forEach(([x, w]) => { F.rect(x, 14, w, H - 28, '#0b0b0d', { r: 8 }); F.perf(x + 8, 20, w - 16, H - 40, '#34353b'); });
    F.text(name, o.nx || 300, 52, 22, WHITE, { bold: true, max: 180 });
    label(F, o.sub, o.nx || 300, 76, FAINT, 6);
  };
  const touchScreen = (F, x, y, w, h, chans) => {
    F.rect(x - 8, y - 8, w + 16, h + 16, '#050506', { r: 6, stroke: 'rgba(255,255,255,0.18)', sw: 1.4 });
    F.rect(x, y, w, h, '#0c121b'); F.rect(x, y, w, h * 0.16, '#1d3550');
    for (let i = 0; i < chans; i++) {
      const cw = w / chans, cx = x + i * cw;
      F.rect(cx + 4, y + h * 0.22, cw - 8, h * 0.18, '#2c4a7a', { r: 2 }); F.text(String.fromCharCode(65 + i), cx + cw / 2, y + h * 0.31, h * 0.09, WHITE, { bold: true });
      F.rect(cx + cw / 2 - 9, y + h * 0.46, 8, h * 0.46, '#1a2230'); F.rect(cx + cw / 2 - 9, y + h * (0.92 - 0.14 - (i % 3) * 0.08), 8, h * (0.14 + (i % 3) * 0.08), '#35d06a');
      F.rect(cx + cw / 2 + 3, y + h * 0.46, 8, h * 0.46, '#1a2230'); F.rect(cx + cw / 2 + 3, y + h * (0.92 - 0.24 + (i % 2) * 0.06), 8, h * (0.24 - (i % 2) * 0.06), '#e0b12a');
    }
  };
  const dAmp = (model, scr) => (F) => {
    ampFace(F, model, { sub: '4 CHANNEL AMPLIFIER', nx: 345, vent: 190 });
    touchScreen(F, scr[0], 40, scr[1], 140, 4);
    F.circle(772, 110, 44, '#08090a', { stroke: '#3a3c42', sw: 3 }); F.knob(772, 110, 32, 'silver', { a: 25, scale: false, style: 'metal' });
    F.circle(345, 160, 19, '#1b1c20', { stroke: '#55585e', sw: 2 }); F.led(345, 160, '#2fe05a', 5); label(F, 'POWER', 345, 192, FAINT, 5);
    ['ISP', 'GR', 'OVL', 'MUTE'].forEach((t, r) => { label(F, t, 850, 66 + r * 30, FAINT, 4.8); [0, 1, 2, 3].forEach((i) => F.led(880 + i * 14, 66 + r * 30, r < 2 ? (i < 3 ? '#2fe05a' : '#173d1f') : '#3a1010', 4)); });
  };
  add('amp-d80', 'Amplifiers', 'D80 amplifier', 2, dAmp('D80', [440, 270]), { find: 'd&b audiotechnik d80 d 80 power amplifier' });
  add('amp-d40', 'Amplifiers', 'D40 amplifier', 2, dAmp('D40', [450, 260]), { find: 'd&b audiotechnik d40 d 40 power amplifier' });
  add('amp-d20', 'Amplifiers', 'D20 amplifier', 2, dAmp('D20', [470, 230]), { find: 'd&b audiotechnik d20 d 20 power amplifier' });

  const laAmp = (model, chans, lcdW) => (F) => {
    ampFace(F, model, { sub: chans + ' CHANNEL AMPLIFIED CONTROLLER', nx: 330, vent: 190 });
    const x = 450;
    F.lcd(x, 52, lcdW, 68, { bg: '#1f5fbc', fg: '#e8f4ff', lines: ['PRESET 01  K1 + KS28', 'IN A -> OUT 1 2 3 4'], size: 15, cols: 24 });
    [0, 1, 2, 3].forEach((i) => { const bx = x + 14 + i * (lcdW - 28) / 3; F.button(bx, 165, 40, 20, '#2a2c31'); label(F, 'ABCD'[i], bx, 190, FAINT, 6); F.led(bx, 143, '#2fe05a', 4); });
    F.circle(790, 85, 38, '#08090a', { stroke: '#3a3c42', sw: 3 }); F.knob(790, 85, 28, 'black', { a: -10, scale: false, style: 'metal' });
    [[862, 70, 'MENU'], [862, 112, 'BACK'], [920, 70, 'OK'], [920, 112, 'SEL']].forEach(([bx, y, t]) => { F.button(bx, y, 36, 18, '#2a2c31'); label(F, t, bx, y + 18, FAINT, 4.8); });
    F.circle(330, 162, 19, '#1b1c20', { stroke: '#55585e', sw: 2 }); F.led(330, 162, '#3aa0ff', 5); label(F, 'POWER', 330, 194, FAINT, 5);
    ['NETWORK', 'STATUS', 'CLIP'].forEach((t, i) => { F.led(770 + i * 62, 165, i === 2 ? '#3a1010' : '#2fe05a', 4.5); label(F, t, 770 + i * 62, 188, FAINT, 4.6); });
  };
  add('amp-la12x', 'Amplifiers', 'LA12X amplifier', 2, laAmp('LA12X', 4, 250), { find: 'l-acoustics la12x la 12x amplified controller' });
  add('amp-la8', 'Amplifiers', 'LA8 amplifier', 2, laAmp('LA8', 4, 230), { find: 'l-acoustics la8 la 8 amplified controller' });
  add('amp-la4x', 'Amplifiers', 'LA4X amplifier', 2, laAmp('LA4X', 4, 210), { find: 'l-acoustics la4x la 4x amplified controller' });
  // The rest of the L-Acoustics electronics (Mike, 2 Jan 2027), drawn from the
  // makers' pictures with model names only
  const ledRow = (F, x, y, list, pitch, size = 4.8) => list.forEach((t, i) => { F.led(x + i * pitch, y, '#2fe05a', 3); label(F, t, x + i * pitch, y + 14, FAINT, size); });
  const honeycomb = (F, x, w) => {
    const H = F.H;
    F.rect(x, 7, w, H - 14, '#25262b', { r: 4 });
    F.perf(x + 4, 11, w - 8, H - 22, '#08080a');
  };
  // an install amp: holes across the face and a gloss band with the name and lamps
  const bandAmp = (model, chans) => (F) => {
    const H = F.H;
    F.panel('#101114', { finish: 'matte' });
    F.ears([[18, 18], [18, H - 18], [1182, 18], [1182, H - 18]]);
    honeycomb(F, 52, 1096);
    F.rect(140, H * 0.26, 920, H * 0.48, '#09090b', { r: 5, stroke: 'rgba(255,255,255,0.1)', sw: 1.2 });
    F.text(model, 232, H / 2 + 1, 27, WHITE, { bold: true, max: 150 });
    const y = H / 2 - 6;
    ledRow(F, 620, y, ['POWER', 'L-NET', 'STATUS'], 40);
    ledRow(F, 765, y, Array.from({ length: chans }, (_, i) => String(i + 1)), chans > 4 ? 17 : 34, chans > 4 ? 4.2 : 5);
  };
  add('amp-la2xi', 'Amplifiers', 'LA2Xi amplifier', 1, bandAmp('LA2Xi', 4), { find: 'l-acoustics la2xi la 2xi amplified controller install' });
  add('amp-la116i', 'Amplifiers', 'LA1.16i amplifier', 1, bandAmp('LA1.16i', 16), { find: 'l-acoustics la1.16i la116i amplified controller install' });
  // the 2U chassis: holes, handles, and either a screen or a row of lamps
  const bigAmp = (model, scr) => (F) => {
    const H = F.H;
    F.panel('#101114', { finish: 'matte' });
    F.ears([[18, 18], [18, H - 18], [1182, 18], [1182, H - 18]]);
    honeycomb(F, 96, 1008);
    [66, 1134].forEach((x) => F.handle(x, 22, H - 22, { col: 'black', w: 24 }));
    F.rect(140, H / 2 - 26, 190, 52, '#09090b', { r: 5 });
    F.text(model, 235, H / 2 + 1, 27, WHITE, { bold: true, max: 170 });
    if (scr) {
      F.rect(372, 30, 380, H - 60, '#09090b', { r: 10 });
      F.screen(396, 46, 250, H - 92, { n: 16, title: '12:00  K1 + KS28', cols: ['#2fbf5a'] });
      F.circle(704, H / 2, 40, '#050506', { stroke: '#3a3c42', sw: 3 });
      F.knob(704, H / 2, 29, 'black', { a: -20, scale: false, style: 'metal' });
    } else {
      F.rect(560, H / 2 - 22, 500, 44, '#09090b', { r: 5 });
      ledRow(F, 580, H / 2 - 7, ['POWER', 'L-NET', 'STATUS'], 38);
      ledRow(F, 712, H / 2 - 7, Array.from({ length: 16 }, (_, i) => String(i + 1)), 21, 4.4);
    }
  };
  add('amp-la716', 'Amplifiers', 'LA7.16 amplifier', 2, bigAmp('LA7.16', true), { find: 'l-acoustics la7.16 la716 amplified controller' });
  add('amp-la716i', 'Amplifiers', 'LA7.16i amplifier', 2, bigAmp('LA7.16i', false), { find: 'l-acoustics la7.16i la716i amplified controller install' });
  add('la-p1', 'System processors', 'P1 processor', 1, (F) => {
    const H = F.H;
    F.panel('#121316', { finish: 'matte' });
    F.ears([[18, 18], [18, H - 18], [1182, 18], [1182, H - 18]]);
    [62, 1138].forEach((x) => F.handle(x, 14, H - 14, { col: 'black', w: 20 }));
    F.text('P1', 262, H / 2 + 1, 28, WHITE, { bold: true });
    F.screen(360, 14, 260, H - 30, { n: 9, title: 'G1: FOH', cols: ['#2f7fd0', '#38b26a', '#38b26a'] });
    F.circle(692, H / 2, 30, '#050506', { stroke: '#3a3c42', sw: 2.4 });
    F.knob(692, H / 2, 22, 'black', { a: 0, scale: false, style: 'metal' });
    label(F, 'MENU', 645, H / 2 + 2, FAINT, 5.4);
    [0, 1].forEach((i) => F.rect(752, H / 2 - 16 + i * 20, 26, 10, '#0a0a0c', { stroke: '#8d9196', sw: 1.4 }));
    label(F, 'USB', 765, H / 2 + 28, FAINT, 5);
    [0, 1, 2, 3].forEach((i) => { F.xlr(850 + i * 66, H / 2 - 4, 25); label(F, String(i + 1), 850 + i * 66, H - 14, FAINT, 5.4); });
    label(F, 'MIC INPUTS', 949, 13, FAINT, 5);
  }, { find: 'l-acoustics p1 avb processor measurement platform milan' });
  add('la-lc16d', 'Interfaces & converters', 'LC16D converter', 1, (F) => {
    const H = F.H;
    F.panel('#131417', { finish: 'matte' });
    F.ears([[18, 18], [18, H - 18], [1182, 18], [1182, H - 18]]);
    ['MAINS', 'PoE', 'CONTROL', 'STATUS'].forEach((t, i) => { const y = 24 + i * 21; F.led(84, y, '#2fe05a', 3.4); F.text(t, 96, y, 6, FAINT, { align: 'left' }); });
    F.text('LC16D', 250, H / 2 + 1, 27, WHITE, { bold: true });
    label(F, 'CLOCK REFERENCE', 470, 16, FAINT, 6);
    F.led(420, 42, '#2fe05a', 3.4); label(F, 'INTERNAL', 420, 58, FAINT, 4.8);
    ['WORD CLOCK', 'NETWORK', 'MADI', 'AES/EBU 1'].forEach((t, i) => { const y = 34 + i * 18; F.led(474, y, i ? '#1c3a22' : '#2fe05a', 3.4); F.text(t, 486, y, 5.4, FAINT, { align: 'left' }); });
    label(F, 'AES/EBU IN', 760, 20, FAINT, 5.6); label(F, 'AES/EBU OUT', 760, H - 14, FAINT, 5.6);
    for (let i = 0; i < 8; i++) { const x = 640 + i * 34; F.led(x, 42, '#2fe05a', 3); F.led(x, 72, '#2fe05a', 3); label(F, `${i * 2 + 1}-${i * 2 + 2}`, x, 57, FAINT, 4.4); }
    ['MADI', 'AVB', 'ASIO'].forEach((t, i) => { F.led(960, 32 + i * 25, i < 2 ? '#2fe05a' : '#1c3a22', 3.4); F.text(t, 972, 32 + i * 25, 5.6, FAINT, { align: 'left' }); });
  }, { find: 'l-acoustics lc16d aes madi avb milan network audio converter' });

  add('amp-plm20000q', 'Amplifiers', 'PLM 20000Q amplifier', 2, (F) => {
    ampFace(F, 'PLM 20000Q', { sub: 'POWERED LOUDSPEAKER MANAGEMENT', nx: 320, vent: 170 });
    F.lcd(465, 55, 260, 80, { bg: '#1c4fd0', fg: '#f2f7ff', lines: ['A -26 dB   B -26 dB', 'C -30 dB   D -30 dB', 'PRESET  LINE ARRAY'], size: 13, cols: 22 });
    [0, 1, 2, 3].forEach((i) => { F.button(485 + i * 73, 170, 34, 18, '#e8e8e2'); label(F, 'ABCD'[i], 485 + i * 73, 193, FAINT, 5.6); });
    F.circle(778, 95, 36, '#08090a', { stroke: '#3a3c42', sw: 3 }); F.knob(778, 95, 27, 'silver', { a: 45, scale: false, style: 'metal' });
    [0, 1, 2, 3].forEach((i) => { const x = 850 + i * 34; for (let j = 0; j < 8; j++) F.led(x, 50 + j * 16, j < 2 ? '#3a1010' : j < 3 ? '#ffc022' : '#2fe05a', 4.4); label(F, 'ABCD'[i], x, 190, WHITE, 5.4); });
    F.rocker(318, 145, 40, 56, '#101114'); label(F, 'ON', 318, 190, FAINT, 5);
  }, { find: 'lab gruppen plm 20000q plm20000q amplifier lake' });

  const pAmp = (model, chans) => (F) => {
    ampFace(F, model, { sub: chans + ' CHANNEL DSP AMPLIFIER', nx: 310, vent: 165 });
    touchScreen(F, 430, 22, 290, 66, chans);
    F.circle(775, 55, 24, '#08090a', { stroke: '#3a3c42', sw: 2 }); F.knob(775, 55, 18, 'black', { a: 0, scale: false, style: 'metal' });
    for (let i = 0; i < chans; i++) { F.led(830 + i * (150 / chans), 40, '#2fe05a', 3.6); F.led(830 + i * (150 / chans), 68, '#3a1010', 3.6); label(F, String(i + 1), 830 + i * (150 / chans), 90, FAINT, 4.6); }
    F.rocker(402, 55, 22, 40, '#101114');
  };
  // the X8 is 2U: the same face, taller, with a bigger screen and meters
  const pX8 = (F) => {
    ampFace(F, 'X8', { sub: '8 CHANNEL DSP AMPLIFIER', nx: 310, vent: 165 });
    touchScreen(F, 444, 36, 288, 150, 8);
    F.circle(792, 110, 34, '#08090a', { stroke: '#3a3c42', sw: 2 }); F.knob(792, 110, 26, 'black', { a: 0, scale: false, style: 'metal' });
    for (let i = 0; i < 8; i++) {
      const x = 850 + i * 19;
      F.led(x, 72, '#2fe05a', 4); F.led(x, 108, '#2fe05a', 4); F.led(x, 144, '#3a1010', 4);
      label(F, String(i + 1), x, 176, FAINT, 5.4);
    }
    F.rocker(402, 111, 24, 56, '#101114');
  };
  add('amp-x8', 'Amplifiers', 'X8 amplifier', 2, pX8, { find: 'powersoft x8 amplifier' });
  add('amp-x4', 'Amplifiers', 'X4 amplifier', 1, pAmp('X4', 4), { find: 'powersoft x4 amplifier' });

  /* ------------------------------------------------------- radio & in-ears */

  const rx = (model, chans, sub) => (F) => {
    F.panel('#16171b', { finish: 'satin' });
    F.ears([[18, 18], [18, 92], [1182, 18], [1182, 92]]);
    F.circle(78, 66, 18, '#0b0b0d', { stroke: '#4a4d52', sw: 2 }); F.led(78, 66, '#2fe05a', 4.5); label(F, 'POWER', 78, 94, FAINT, 4.6);
    F.text(model, 190, 44, 16, WHITE, { bold: true }); label(F, sub, 190, 68, FAINT, 5);
    F.jack(135, 88, 9); F.knob(175, 88, 10, 'black', { a: -40, scale: false }); F.rect(232, 82, 26, 14, '#3a1010', { r: 3 }); label(F, 'SYNC', 245, 102, FAINT, 4.2);
    F.rect(330, 12, 520, 86, '#06080a', { r: 4, stroke: 'rgba(255,255,255,0.18)', sw: 1.4 });
    const w = 508 / chans;
    for (let i = 0; i < chans; i++) {
      const x = 336 + i * w;
      F.text('CH ' + (i + 1), x + 8, 24, 6.4, '#bfe6ff', { align: 'left', bold: true }); F.text(['VOX 1', 'VOX 2', 'GTR', 'BASS'][i % 4], x + w - 10, 24, 6.4, '#f0f4ff', { align: 'right' });
      F.text((470 + i * 3.575).toFixed(3), x + 8, 44, 10, '#f0f4ff', { align: 'left', font: 'mono' }); label(F, 'MHz', x + w - 22, 46, '#8fb4d8', 4.6);
      for (let j = 0; j < 10; j++) F.rect(x + 8 + j * (w - 24) / 10, 58, (w - 24) / 10 - 2, 9, j < 7 ? '#35d06a' : '#1c2b22');
      for (let j = 0; j < 10; j++) F.rect(x + 8 + j * (w - 24) / 10, 74, (w - 24) / 10 - 2, 9, j < 4 + (i % 3) ? '#3aa0ff' : '#14202e');
      if (i) F.line(x, 16, x, 94, 'rgba(255,255,255,0.14)', 1);
    }
    [0, 1, 2, 3].slice(0, chans).forEach((i) => { F.button(880 + (i % 2) * 34, 30 + Math.floor(i / 2) * 30, 24, 18, '#2a2c31'); label(F, String(i + 1), 880 + (i % 2) * 34, 30 + Math.floor(i / 2) * 30, WHITE, 5); });
    F.circle(985, 55, 28, '#08090a', { stroke: '#3a3c42', sw: 2 }); F.knob(985, 55, 21, 'silver', { a: 20, scale: false, style: 'metal' });
    [['MENU', 1042, 34], ['EXIT', 1042, 72], ['ENTER', 1090, 53]].forEach(([t, x, y]) => { F.button(x, y, 30, 18, '#2a2c31'); label(F, t, x, y + 18, FAINT, 4.2); });
    F.led(1140, 40, '#2fe05a', 4); label(F, 'RF', 1140, 24, FAINT, 4.6); F.led(1140, 70, '#3aa0ff', 4); label(F, 'NET', 1140, 86, FAINT, 4.6);
  };
  add('rx-ad4q', 'Radio & in-ears', 'AD4Q receiver (4 channel)', 1, rx('AD4Q', 4, 'DIGITAL RECEIVER'), { find: 'shure axient digital ad4q radio mic receiver quad' });
  add('rx-ad4d', 'Radio & in-ears', 'AD4D receiver (2 channel)', 1, rx('AD4D', 2, 'DIGITAL RECEIVER'), { find: 'shure axient digital ad4d radio mic receiver dual' });
  add('rx-ulxd4q', 'Radio & in-ears', 'ULXD4Q receiver (4 channel)', 1, rx('ULXD4Q', 4, 'DIGITAL WIRELESS'), { find: 'shure ulx-d ulxd4q radio mic receiver quad' });
  add('rx-ulxd4d', 'Radio & in-ears', 'ULXD4D receiver (2 channel)', 1, rx('ULXD4D', 2, 'DIGITAL WIRELESS'), { find: 'shure ulx-d ulxd4d radio mic receiver dual' });
  add('rx-emdx4', 'Radio & in-ears', 'EM 4 Dante receiver (4 channel)', 1, rx('EM 4', 4, 'EW-DX DANTE'), { find: 'sennheiser ew-dx em4 dante radio mic receiver quad' });

  const iemTx = (model, sub, chans) => (F) => {
    F.panel('#141518', { finish: 'satin' });
    F.ears([[18, 18], [18, 92], [1182, 18], [1182, 92]]);
    F.circle(70, 66, 16, '#0b0b0d', { stroke: '#4a4d52', sw: 2 }); F.led(70, 66, '#ff3b30', 4.5); label(F, 'POWER', 70, 92, FAINT, 4.6);
    F.text(model, 185, 46, 15, WHITE, { bold: true, max: 150 }); label(F, sub, 185, 68, FAINT, 5);
    const step = chans > 2 ? 205 : 370;
    for (let i = 0; i < chans; i++) {
      const x = 305 + i * step, w = chans > 2 ? 110 : 190;
      F.lcd(x, 22, w, 64, { bg: '#bcd9b0', fg: '#122312', lines: ['MIX ' + (i + 1) + (chans > 2 ? '' : '   STEREO'), (520 + i * 1.25).toFixed(3) + (chans > 2 ? '' : ' MHz')], size: chans > 2 ? 11 : 13, cols: chans > 2 ? 9 : 16 });
      F.circle(x + w + 32, 55, 20, '#08090a', { stroke: '#3a3c42', sw: 2 }); F.knob(x + w + 32, 55, 15, 'black', { a: -30 + i * 20, scale: false, style: 'metal' });
      [34, 76].forEach((y) => F.button(x + w + 70, y, 20, 14, '#2a2c31'));
    }
    F.jack(1128, 40, 11); F.knob(1128, 78, 11, 'black', { a: 0, scale: false }); label(F, 'PHONES', 1128, 14, FAINT, 4.4);
  };
  add('iem-p10t', 'Radio & in-ears', 'PSM 1000 P10T transmitter', 1, iemTx('P10T', 'DUAL IEM TRANSMITTER', 2), { find: 'shure psm 1000 p10t in ear monitor transmitter iem' });
  add('iem-adtq', 'Radio & in-ears', 'ADTQ transmitter (4 mixes)', 1, iemTx('ADTQ', 'QUAD IEM TRANSMITTER', 4), { find: 'shure axient digital psm adtq in ear monitor transmitter iem' });
  add('iem-srg4', 'Radio & in-ears', 'SR IEM G4 transmitter (half rack)', 1, (F) => {
    F.panel('#17181c', { finish: 'satin' });
    F.ears([[28, 22], [28, 182], [1172, 22], [1172, 182]]);
    F.text('SR IEM G4', 220, 80, 28, WHITE, { bold: true }); label(F, 'IEM TRANSMITTER', 220, 130, FAINT, 11);
    F.lcd(420, 40, 420, 128, { bg: '#f0a63a', fg: '#1d1205', lines: ['MIX 1     STEREO', '516.200 MHz  G4'], size: 30, cols: 17 });
    F.circle(930, 100, 48, '#08090a', { stroke: '#3a3c42', sw: 4 }); F.knob(930, 100, 36, 'black', { a: 0, scale: false, style: 'metal' });
    F.jack(1040, 70, 18); F.knob(1040, 150, 20, 'black', { a: -30, scale: false }); label(F, 'PHONES', 1040, 34, FAINT, 10);
    F.circle(90, 160, 24, '#0b0b0d', { stroke: '#4a4d52', sw: 4 }); F.led(90, 160, '#ff3b30', 8);
  }, { half: true, ref: 2400, find: 'sennheiser ew iem g4 sr in ear monitor transmitter iem half rack' });

  add('spectera', 'Radio & in-ears', 'Spectera base station', 1, (F) => {
    F.panel('#121317', { finish: 'matte' });
    F.ears([[18, 18], [18, 92], [1182, 18], [1182, 92]]);
    F.text('SPECTERA', 170, 48, 16, WHITE, { bold: true, spacing: 2 }); label(F, 'BASE STATION', 170, 72, FAINT, 5.6);
    F.rect(360, 20, 300, 70, '#05070a', { r: 4 }); ['RF 1', 'RF 2'].forEach((t, i) => { F.text(t, 372, 36 + i * 28, 7, '#7fe7ff', { align: 'left', font: 'mono' }); for (let j = 0; j < 22; j++) F.rect(420 + j * 10, 29 + i * 28, 7, 14, j < 15 - i * 3 ? '#35d0e0' : '#133038'); });
    F.circle(720, 55, 24, '#08090a', { stroke: '#3a3c42', sw: 2 }); F.knob(720, 55, 18, 'black', { a: 0, scale: false, style: 'metal' });
    for (let i = 0; i < 8; i++) { F.led(800 + i * 30, 40, i < 6 ? '#2fe05a' : '#173d1f', 5); label(F, String(i + 1), 800 + i * 30, 62, FAINT, 4.6); }
    label(F, 'ANTENNA PORTS', 905, 84, FAINT, 5);
    F.circle(1110, 55, 18, '#0b0b0d', { stroke: '#4a4d52', sw: 2 }); F.led(1110, 55, '#ffffff', 5);
  }, { find: 'sennheiser spectera base station wideband iem wireless' });

  const lamps = (F, model, sub, n, kind) => {
    F.panel('#17181c', { finish: 'satin' });
    F.ears([[18, 18], [18, 92], [1182, 18], [1182, 92]]);
    F.text(model, 180, 46, 16, WHITE, { bold: true }); label(F, sub, 180, 68, FAINT, 5);
    for (let i = 0; i < n; i++) { const x = 360 + i * (600 / n) + 30; F.led(x, 50, i < n - 1 || kind !== 'combine' ? '#2fe05a' : '#173d1f', 6); label(F, String(i + 1), x, 74, WHITE, 5.6); }
    label(F, kind === 'split' ? 'RF OUTPUTS' : kind === 'combine' ? 'RF INPUTS' : 'CHANNELS', 660, 24, FAINT, 5.6);
    F.circle(1060, 55, 20, '#0b0b0d', { stroke: '#4a4d52', sw: 2 }); F.led(1060, 55, '#3aa0ff', 5); label(F, 'POWER', 1060, 92, FAINT, 4.8);
  };
  add('pa821b', 'Radio & in-ears', 'PA821B antenna combiner', 1, (F) => lamps(F, 'PA821B', 'ANTENNA COMBINER', 8, 'combine'), { find: 'shure pa821b iem antenna combiner 8 into 1' });
  add('ua845', 'Radio & in-ears', 'UA845 antenna distribution', 1, (F) => lamps(F, 'UA845', 'ANTENNA DISTRIBUTION', 5, 'split'), { find: 'shure ua845uwb ua845 antenna distribution system' });

  add('axt600', 'Radio & in-ears', 'AXT600 spectrum manager', 1, (F) => {
    F.panel('#16171b', { finish: 'satin' });
    F.ears([[18, 18], [18, 92], [1182, 18], [1182, 92]]);
    F.text('AXT600', 180, 46, 16, WHITE, { bold: true }); label(F, 'SPECTRUM MANAGER', 180, 68, FAINT, 5);
    F.rect(330, 12, 520, 86, '#06080a', { r: 4 });
    for (let i = 0; i < 96; i++) { const h = 8 + ((i * 37) % 41) + (i % 23 === 5 ? 22 : 0); F.rect(338 + i * 5.3, 92 - h, 4, h, h > 46 ? '#ffc022' : '#3aa0ff'); }
    F.circle(920, 55, 26, '#08090a', { stroke: '#3a3c42', sw: 2 }); F.knob(920, 55, 19, 'silver', { a: -10, scale: false, style: 'metal' });
    [['MENU', 990, 34], ['EXIT', 990, 72], ['SCAN', 1045, 53]].forEach(([t, x, y]) => { F.button(x, y, 34, 18, '#2a2c31'); label(F, t, x, y + 18, FAINT, 4.4); });
    F.circle(1120, 55, 18, '#0b0b0d', { stroke: '#4a4d52', sw: 2 }); F.led(1120, 55, '#2fe05a', 4.6);
  }, { find: 'shure axt600 axient spectrum manager rf scan' });

  /* ------------------------------------------- more from the shop shelves */

  // a moving-coil meter window in a square black surround
  const boxMeter = (F, x, y, w, h, o = {}) => { F.rect(x - 8, y - 8, w + 16, h + 16, '#0c0c0e', { r: 8, stroke: 'rgba(255,255,255,0.14)', sw: 1.2 }); F.vu(x, y, w, h, { bezel: 0, ...o }); };
  // a round dial meter, cream over black
  const dial = (F, cx, cy, r, face, ink, needle = -0.5) => {
    F.circle(cx, cy, r + 6, '#101012', { stroke: '#9da1a6', sw: 2.4 });
    F.circle(cx, cy, r, face);
    for (let i = 0; i <= 12; i++) { const t = -1.05 + i * 0.175; F.line(cx + Math.sin(t) * r * 0.66, cy + r * 0.18 - Math.cos(t) * r * 0.66, cx + Math.sin(t) * r * 0.8, cy + r * 0.18 - Math.cos(t) * r * 0.8, i > 8 ? '#c0261c' : ink, 1.4); }
    F.line(cx, cy + r * 0.3, cx + Math.sin(needle) * r * 0.82, cy + r * 0.3 - Math.cos(needle) * r * 0.82, '#141414', 2);
    F.circle(cx, cy + r * 0.3, r * 0.1, '#141414');
  };
  const black = (F, x, y, r, a, o = {}) => F.knob(x, y, r, 'black', { a, style: 'skirt', scale: false, ...o });
  const ticks = (F, x, y, r, a, o = {}) => F.knob(x, y, r, 'black', { a, style: 'skirt', scaleCol: o.col || WHITE, steps: o.steps || 11, scaleR: o.scaleR || 1.18 });
  const sq = (F, x, y, col, lit, w = 16, h = 16) => F.button(x, y, w, h, col, { lit });

  add('lm44', 'System processors', 'LM 44 processor', 1, (F) => lakeLM(F, 'LM 44', 4), { find: 'lake lab gruppen lm44 lm 44 controller processor loudspeaker system dsp' });
  add('lm26', 'System processors', 'LM 26 processor', 1, (F) => lakeLM(F, 'LM 26', 2), { find: 'lake lab gruppen lm26 lm 26 controller processor loudspeaker system dsp' });
  function lakeLM(F, model, ins) {
    F.panel('#141416', { finish: 'matte' });
    F.ears([[20, 16], [20, 94], [1178, 17], [1178, 95]]);
    [59, 1093].forEach((x) => F.rect(x, 4, 63, 102, '#202125', { r: 16, stroke: '#383a40', sw: 2 }));
    F.rect(140, 17, 43, 44, '#1b7fd6', { r: 3 });
    F.button(162, 80, 40, 16, '#141416'); F.circle(162, 80, 5, null, { stroke: '#35e06a', sw: 1.8 }); F.line(162, 73, 162, 80, '#35e06a', 1.8);
    F.text(model, 213, 70, 10, WHITE, { bold: true }); label(F, 'DIGITAL AUDIO SYSTEM PROCESSOR', 240, 85, FAINT, 3.6);
    [['METER', 29], ['MENU', 54], ['EXIT', 79]].forEach(([t, y]) => { F.button(442, y, 44, 15, '#26272b'); label(F, t, 442, y, '#d9dee6', 4.2); F.button(495, y, 44, 15, '#26272b'); F.button(702, y, 44, 15, '#26272b'); });
    F.rect(487, 25, 8, 8, '#f4f6f8');
    label(F, 'MULTI DR LOUDSPEAKER MANAGEMENT', 597, 21, FAINT, 3.4);
    F.lcd(541, 30, 112, 66, { bg: '#cfe6f6', fg: '#1b3a63', lines: ['LM ' + ins + '-IN  ▮▮▮▮', 'A  B  C  D', '-3 -6 -3 -9', '┃▏┃▏┃▏┃▏┃', 'FRAME  OK'], size: 9 });
    F.circle(753, 54, 24, '#26272b'); F.circle(753, 54, 19, '#111113', { stroke: '#c9ccd0', sw: 3 });
    const xs = [800, 825, 849, 874, 898, 924, 948, 973];
    xs.forEach((x, i) => {
      [32, 42, 51, 59, 67].forEach((y, j) => { const on = j >= 2 + (i % 3 === 1 ? 1 : 0); F.led(x, y, j === 0 ? '#ff3b30' : j === 1 ? '#ffc022' : '#2fe05a', 3.2); if (!on) F.circle(x, y, 3.2, '#10251a'); });
      F.button(x, 81, 15, 15, i < ins ? '#3a3b40' : i < 7 ? '#eef0f3' : '#e3302a', { lit: i >= ins });
    });
    F.line(886, 24, 886, 72, '#5a6070', 1.4);
    ['CLIP/TRIP', '-2 dB', '-6 dB', '-12 dB', 'SIGNAL'].forEach((t, j) => label(F, t, 1010, 32 + j * 8.8, FAINT, 3.4)); label(F, 'MUTE', 1008, 81, FAINT, 4.2);
  }

  add('dbx-160sl', 'Compressors & gates', '160SL compressor/limiter', 2, (F) => {
    F.panel('#1d4f96', { finish: 'brushed' });
    F.ears([[20, 26], [20, 196], [1180, 26], [1180, 196]]);
    screwsAt(F, [[57, 24], [57, 196], [602, 21], [602, 196], [1143, 24], [1143, 196]], '#101a30');
    const knob = (x, y, r, a) => { F.circle(x, y, r + 7, '#163a70', { stroke: 'rgba(220,232,255,0.5)', sw: 1.2 }); F.knob(x, y, r, 'silver', { a, style: 'metal', scale: false }); };
    const jewel = (x, y, c) => { F.circle(x, y, 9, '#0d1730', { stroke: '#c9d3e8', sw: 2 }); F.led(x, y, c, 4.5); };
    const push = (x, y) => F.circle(x, y, 10, '#15171c', { stroke: '#aab4c8', sw: 2.4 });
    [0, 530].forEach((dx, i) => {
      jewel(122 + dx, 29, '#2fe05a'); jewel(155 + dx, 22, '#ffd23a'); jewel(188 + dx, 29, '#ff3b30');
      knob(151 + dx, 76, 33, -35 - i * 20); label(F, 'THRESHOLD', 151 + dx, 121, WHITE, 5.4); label(F, 'OVEREASY', 105 + dx, 116, WHITE, 4.6); push(105 + dx, 94);
      knob(251 + dx, 72, 43, 140); label(F, 'COMPRESSION', 251 + dx, 126, WHITE, 5.4);
      ['1:1', '1.5:1', '2:1', '3:1', '4:1', '5:1', '6:1', '15:1', '1:1'].forEach((t, k) => { const th = (-135 + k * 33.75) * Math.PI / 180; F.text(t, 251 + dx + Math.sin(th) * 56, 72 - Math.cos(th) * 56, 4.4, WHITE); });
      knob(346 + dx, 76, 33, 10); label(F, 'OUTPUT GAIN', 346 + dx, 121, WHITE, 5.4); jewel(395 + dx, 29, '#ff3b30'); label(F, 'PEAK', 395 + dx, 15, WHITE, 4.6);
      jewel(111 + dx, 141, '#ff3b30'); push(111 + dx, 184); label(F, 'SIDECHAIN', 111 + dx, 207, WHITE, 4.4);
      knob(155 + dx, 168, 22, -60); label(F, 'ATTACK', 156 + dx, 207, WHITE, 4.6); label(F, 'dB / mSec', 156 + dx, 198, WHITE, 3.6);
      jewel(201 + dx, 141, '#ffd23a'); push(204 + dx, 184); label(F, 'AUTO', 204 + dx, 207, WHITE, 4.4);
      knob(251 + dx, 168, 22, -20); label(F, 'RELEASE', 252 + dx, 207, WHITE, 4.6); label(F, 'dB / Sec', 251 + dx, 198, WHITE, 3.6);
      jewel(297 + dx, 141, '#d9dee6'); push(297 + dx, 184); label(F, 'PeakStopPlus', 297 + dx, 207, WHITE, 4.2);
      knob(346 + dx, 168, 22, 45); label(F, 'STOP LEVEL', 346 + dx, 207, WHITE, 4.6);
      jewel(392 + dx, 141, '#ff3b30'); push(392 + dx, 184); label(F, 'BYPASS', 392 + dx, 207, WHITE, 4.4);
      F.rect(412 + dx, 18, 158, 190, '#2560ab', { r: 6, stroke: 'rgba(220,232,255,0.55)', sw: 1.4 });
      F.rect(428 + dx, 28, 126, 74, '#0d1730', { r: 6 }); F.vu(431 + dx, 31, 120, 68, { face: 'white', bezel: 0, label: 'DECIBELS', foot: 'rgba(0,0,0,0)', needle: -0.3 + i * 0.25 });
      label(F, 'METER SELECTION', 491 + dx, 116, WHITE, 5);
      [['INPUT', 453, '#2fe05a'], ['OUTPUT', 490, '#ffd23a'], ['G.R.', 527, '#ff3b30']].forEach(([t, x, c]) => { label(F, t, x + dx, 132, WHITE, 4.4); jewel(x + dx, 154, c); push(x + dx, 184); });
    });
    F.rect(580, 10, 44, 200, '#173f7c', { r: 8, stroke: 'rgba(220,232,255,0.45)', sw: 1.4 });
    jewel(600, 53, '#3aa0ff'); label(F, 'POWER', 600, 74, WHITE, 4.6);
    jewel(600, 113, '#ffd23a'); label(F, 'STEREO', 600, 134, WHITE, 4.2); label(F, 'COUPLE', 600, 143, WHITE, 4.2); push(600, 165);
    F.text('160SL', 1163, 102, 15, WHITE, { bold: true, italic: true, max: 62 }); label(F, 'COMPRESSOR', 1163, 120, WHITE, 4.6); label(F, 'LIMITER', 1163, 130, WHITE, 4.6);
  }, { find: 'dbx 160sl 160 sl blue series compressor limiter stereo' });

  add('provla3', 'Compressors & gates', 'Pro VLA III compressor', 2, (F) => {
    F.panel('#141416', { finish: 'brushed' });
    F.ears([[22, 17], [22, 205], [1180, 17], [1180, 205]]);
    screwsAt(F, [[63, 15], [63, 207], [1133, 15], [1133, 207]]);
    label(F, 'POWER', 93, 28, WHITE, 6); F.rocker(95, 74, 30, 56, '#17171a');
    F.text('PRO VLA III', 73, 126, 11, WHITE, { bold: true, max: 128 }); label(F, 'TUBE/OPTO COMPRESSOR', 73, 139, FAINT, 4.4);
    const two = (x, y, r, t, lo, hi, a) => { label(F, t, x, y - 44, WHITE, 6); F.knob(x, y, r, 'black', { a, style: 'skirt', scaleCol: WHITE, steps: 3, scaleR: 1.3 }); label(F, lo, x - 22, y + 31, FAINT, 4.6); label(F, hi, x + 22, y + 31, FAINT, 4.6); };
    [0, 716].forEach((dx, i) => {
      two(160 + dx, 72, 24, 'THRESHOLD', '-30', '+20', -40 + i * 15); two(242 + dx, 72, 24, 'RATIO', '1.25:1', '20:1', -20);
      two(158 + dx, 171, 17, 'ATTACK', '0.25', '50', -70); two(238 + dx, 171, 17, 'RELEASE', '0.15', '3.0', -30);
      F.rect(304 + dx, 8, 40, 15, WHITE, { r: 3 }); label(F, i ? 'BALANCE' : 'MASTER', 324 + dx, 16, '#141416', 4.4); label(F, 'OUTPUT', 324 + dx, 29, WHITE, 6);
      F.knob(322 + dx, 72, 24, 'black', { a: i ? 0 : -25, style: 'skirt', scaleCol: WHITE, steps: 3, scaleR: 1.3 });
      label(F, 'VOICE', 297 + dx, 164, WHITE, 4.6); F.button(298 + dx, 191, 22, 12, '#ff8a1e', { lit: true }); label(F, 'TUBE', 297 + dx, 176, FAINT, 4); label(F, 'SOLID STATE', 297 + dx, 207, FAINT, 4);
      label(F, 'COMP', 340 + dx, 164, WHITE, 4.6); F.button(340 + dx, 191, 22, 12, '#26272a'); label(F, 'BYPASS', 340 + dx, 176, FAINT, 4); label(F, 'ACTIVE', 340 + dx, 207, FAINT, 4);
    });
    [[376, 'ONE'], [650, 'TWO']].forEach(([x, t], i) => {
      F.vu(x, 30, 178, 78, { face: 'cream', bezel: 4, needle: -0.45 + i * 0.3 });
      label(F, 'CHANNEL ' + t, x + 88, 130, WHITE, 6); label(F, 'METER TRIM', x + 88, 141, FAINT, 4); F.circle(x + 88, 156, 7, '#0a0a0b', { stroke: '#6d7075', sw: 1.4 });
      for (let k = 0; k < 11; k++) F.led(x + 10 + k * 15.6, 188, k === 10 ? '#ffc022' : '#ff3b30', k > 3 ? 4.4 : 3.4);
      label(F, 'GAIN REDUCTION (dB)', x + 88, 207, FAINT, 4.4);
    });
    F.rect(573, 24, 55, 98, '#0b0b0d', { r: 4, stroke: '#4a4d52', sw: 1.4 });
    for (let k = 0; k < 8; k++) { const c = k === 0 ? '#ff3b30' : k < 2 ? '#ffc022' : '#2fe05a'; F.led(590, 34 + k * 11.4, c, 4); F.led(611, 34 + k * 11.4, c, 4); }
    label(F, 'INPUT LEVEL', 600, 131, FAINT, 4.4);
    F.rect(580, 151, 42, 14, WHITE, { r: 3 }); label(F, 'STEREO', 601, 158, '#141416', 4.6); label(F, 'LINK', 601, 173, WHITE, 5.4); F.button(601, 190, 24, 12, '#ff8a1e'); label(F, 'DUAL', 601, 206, WHITE, 5.4);
  }, { find: 'art pro vla iii pro vla 3 tube opto compressor' });

  add('scl2', 'Compressors & gates', 'SCL2 compressor/gate', 1, (F) => {
    const y = (v) => v * 0.953;
    F.panel('#161618', { finish: 'brushed' });
    F.ears([[18, y(26)], [18, y(95)], [1182, y(26)], [1182, y(95)]]);
    F.text('SCL2', 45, y(52), 13, WHITE, { bold: true }); ['STEREO COMPRESSOR', 'LIMITER / GATE', 'EXPANDER'].forEach((t, i) => label(F, t, 48, y(66 + i * 8.6), FAINT, 3.6));
    [0, 480].forEach((dx, i) => {
      label(F, 'CHANNEL ' + (i + 1), 168 + dx, y(13), WHITE, 6);
      F.rect(214 + dx, y(24), 122, y(18), '#050506', { r: 2 }); meter(F, 220 + dx, y(33), 12, 10, { size: 7, cols: ['#ff3b30'], lit: 12 - 5 });
      F.rect(341 + dx, y(24), 88, y(18), '#050506', { r: 2 }); meter(F, 347 + dx, y(33), 9, 9.6, { size: 7, cols: ['#2fe05a', '#2fe05a', '#2fe05a', '#2fe05a', '#2fe05a', '#2fe05a', '#ffc022', '#ffc022', '#ff3b30'], lit: 6 });
      label(F, 'COMPRESSOR ATTENUATION', 275 + dx, y(15), FAINT, 3.6); label(F, 'OUTPUT LEVEL', 385 + dx, y(15), FAINT, 3.6); label(F, 'GATE THRESHOLD', 462 + dx, y(15), FAINT, 3.4);
      [[157, 'THRESHOLD', -30], [231, 'RATIO', 20], [305, 'ATTACK', -55], [373, 'RELEASE', 15], [443, 'OUTPUT', -10], [518, 'EXPANDER/GATE', -80]].forEach(([x, t, a]) => { ticks(F, x + dx, y(76), 14.5, a, { steps: 9, scaleR: 1.25 }); label(F, t, x + dx, y(51), WHITE, 4.6); });
      [[121, 'BYPASS', '#ff8a1e'], [194, 'KNEE', '#ff8a1e'], [339, 'AUTO', '#ff3b30'], [480, 'EXPANDER', '#ff8a1e']].forEach(([x, t, c]) => { F.button(x + dx, y(72), 19, 13, c, { lit: true }); label(F, t, x + dx, y(52), FAINT, 3.6); });
    });
    F.button(557, y(72), 18, 13, '#c0261c'); label(F, 'LINK', 557, y(52), FAINT, 4); label(F, 'DUAL', 557, y(92), FAINT, 4);
    label(F, 'ON', 1104, y(20), WHITE, 5); F.rocker(1105, y(58), 24, 46, '#c0261c'); label(F, 'POWER', 1103, y(92), WHITE, 5);
  }, { find: 'art scl2 stereo compressor limiter expander gate' });

  add('b369', 'Compressors & gates', '369-KT limiter/compressor', 2, (F) => {
    F.panel('#1d4a70', { finish: 'satin' });
    F.ears([[20, 18], [20, 202], [1180, 18], [1180, 202]]);
    screwsAt(F, [[93, 47], [93, 175], [1107, 47], [1107, 175]], '#101418');
    ['369-KT', 'DISCRETE PRECISION', 'STEREO LIMITER', 'COMPRESSOR'].forEach((t, i) => label(F, t, 55, 93 + i * 11, WHITE, 4.6));
    const box = (x, y, w, h) => F.rect(x, y, w, h, null, { r: 4, stroke: 'rgba(235,240,245,0.75)', sw: 1.3 });
    const cap = (x, y, a) => { F.circle(x, y, 19, '#0e1013'); F.knob(x, y, 16, 'sky', { a, style: 'skirt', scale: false }); };
    const tog = (x, y, up = true) => F.toggle(x, y, { up });
    [0, 106].forEach((dy, i) => {
      box(110, 6 + dy, 203, 99); box(318, 6 + dy, 348, 99);
      ['THRESHOLD', 'RECOVERY', 'LIMIT', 'ATTACK'].forEach((t, k) => label(F, t, [137, 207, 255, 291][k], 20 + dy, WHITE, 5));
      cap(135, 61 + dy, -40 + i * 10); nums(F, 135, 61 + dy, 29, ['4', '6', '8', '10', '12', '14', '15'], -135, 135, 4.2); cap(205, 61 + dy, 20); nums(F, 205, 61 + dy, 29, ['100', '200', '800', 'a2'], -90, 90, 4.2);
      tog(255, 62 + dy); tog(290, 62 + dy, false); label(F, 'LIMIT ' + (i + 1), 208, 98 + dy, WHITE, 6);
      ['THRESHOLD', 'RECOVERY', 'GAIN', 'RATIO', 'COMP', 'ATTACK'].forEach((t, k) => label(F, t, [349, 421, 493, 563, 609, 645][k], 20 + dy, WHITE, 5));
      cap(349, 61 + dy, -10); nums(F, 349, 61 + dy, 29, ['20', '16', '12', '8', '4', '8', '10'], -135, 135, 4.2); cap(421, 61 + dy, 30); nums(F, 421, 61 + dy, 29, ['100', '400', '800', '1500', 'a2'], -100, 100, 4.2); cap(493, 61 + dy, -30); nums(F, 493, 61 + dy, 29, ['0', '4', '8', '12', '16', '20'], -135, 135, 4.2); cap(564, 61 + dy, 0); nums(F, 564, 61 + dy, 29, ['1.5:1', '2:1', '3:1', '4:1', '6:1'], -90, 90, 4.2);
      tog(608, 62 + dy); tog(645, 62 + dy, false); label(F, 'COMPRESS ' + (i + 1), 492, 98 + dy, WHITE, 6);
    });
    box(672, 6, 93, 99); box(672, 112, 93, 101);
    tog(690, 58); tog(733, 58); label(F, 'IN', 690, 32, WHITE, 5); label(F, 'BYPASS', 690, 88, WHITE, 4.6); label(F, 'MONO', 733, 32, WHITE, 4.6); label(F, 'STEREO', 733, 88, WHITE, 4.6); F.led(709, 69, '#2fe05a', 4); F.led(757, 52, '#2fe05a', 4);
    label(F, 'CONTROL', 734, 126, WHITE, 5.4); tog(690, 166); tog(733, 166); label(F, 'INTERNAL', 733, 144, WHITE, 4.2); label(F, 'EXTERNAL', 733, 193, WHITE, 4.2); label(F, 'IN', 690, 144, WHITE, 5); label(F, 'BYPASS', 690, 193, WHITE, 4.6); F.led(709, 175, '#2fe05a', 4);
    [[781, 37, 'GAIN REDUCTION 1', 840, 20, -0.62], [908, 86, 'GAIN REDUCTION 2', 966, 69, -0.45]].forEach(([x, y, t, tx, ty, n]) => { label(F, t, tx, ty, WHITE, 5.4); boxMeter(F, x + 4, y + 4, 112, 90, { face: 'black', label: 'dB', needle: n }); });
    F.lamp(1056, 56, 17, '#ffa21a');
    F.rect(1048, 101, 80, 18, '#14171b', { r: 3 });
    F.circle(1055, 164, 21, '#c9ccd0', { stroke: '#4a4d52', sw: 2 }); F.toggle(1055, 164, {}); label(F, 'POWER', 1055, 196, WHITE, 5.4);
  }, { find: 'behringer 369-kt 369 kt limiter compressor neve clone' });

  add('mdx4600', 'Compressors & gates', 'MDX4600 quad compressor', 1, (F) => {
    const y = (v) => v * 0.944;
    F.panel('#d3d5d8', { finish: 'brushed' });
    F.ears([[18, y(18)], [18, y(98)], [1182, y(18)], [1182, y(98)]]);
    ['MULTICOM', 'PRO-XL'].forEach((t, i) => F.text(t, 30, y(42 + i * 13), 7, '#17181a', { bold: true, max: 52 })); label(F, 'MDX4600', 30, y(72), '#17181a', 4.6);
    F.rect(57, y(5), 1022, y(108), '#17181b', { r: 3 });
    [0, 252, 504, 753].forEach((dx, i) => {
      F.rect(63 + dx, y(10), 246, y(98), null, { r: 3, stroke: 'rgba(210,214,220,0.5)', sw: 1.1 });
      for (let k = 0; k < 11; k++) F.led(78 + dx + k * 9, y(20), '#ff3b30', 3);
      for (let k = 0; k < 9; k++) F.led(196 + dx + k * 10, y(20), k < 6 ? '#2fe05a' : k < 8 ? '#ffc022' : '#ff3b30', 3);
      [['EXPANDER/GATE', 100], ['COMPRESSOR/LIMITER', 195], ['PEAK LIMITER', 285]].forEach(([t, x]) => label(F, t, x + dx, y(34), WHITE, 3.6));
      [82, 115, 145, 173, 201, 232, 287].forEach((x, k) => black(F, x + dx, y(72), 13, ((k * 67 + i * 31) % 200) - 100));
      [[121, 50, '#ff9a22'], [150, 50, '#2fe05a'], [198, 50, '#2fe05a'], [233, 50, '#ff9a22'], [262, 50, '#2fe05a'], [121, 95, '#2fe05a'], [145, 95, '#ff9a22'], [225, 95, '#2fe05a'], [258, 95, '#2fe05a']].forEach(([x, v, c], k) => { F.button(x + dx, y(v), 17, 9, c, { lit: (k + i) % 3 !== 0 }); });
    });
    label(F, 'ON', 1100, y(18), '#17181a', 4.6); F.rect(1086, y(34), 40, y(44), '#141416', { r: 4, stroke: '#5a5d63', sw: 1.4 }); label(F, 'POWER', 1106, y(92), '#17181a', 4.6);
  }, { find: 'behringer mdx4600 multicom pro xl quad compressor gate' });

  add('zener', 'Compressors & gates', 'TG12413 Zener limiter', 3, (F) => {
    const y = (v) => (v - 263) * 331 / 297;
    const ink = '#e8c23a';
    F.panel('#2d4458', { finish: 'satin' });
    F.ears([[20, y(279)], [20, y(548)], [1180, y(279)], [1180, y(548)]]);
    screwsAt(F, [[62, y(300)], [62, y(548)], [1135, y(300)], [1135, y(548)]], '#111418');
    const stick = (x, yy, col, a, r = 31) => { F.circle(x, yy, r + 8, '#1c2a38'); F.knob(x, yy, r, col, { a, style: 'chicken', scale: false }); };
    const scale = (x, yy, list, r = 46) => nums(F, x, yy, r, list, -135, 135, 5.4, ink);
    [0, 533].forEach((dx, i) => {
      F.rect(140 + dx, y(285), 380, y(553) - y(285), null, { r: 6, stroke: 'rgba(232,194,58,0.45)', sw: 1.4 });
      label(F, 'INPUT GAIN', 192 + dx, y(307), ink, 4.6); F.toggle(192 + dx, y(340), {}); label(F, 'HIGH', 192 + dx, y(320), ink, 4); label(F, 'LOW', 192 + dx, y(361), ink, 4);
      label(F, 'THD', 474 + dx, y(318), ink, 4); F.toggle(474 + dx, y(340), {}); label(F, 'LIMIT', 474 + dx, y(361), ink, 4);
      F.rect(262 + dx, y(295), 143, y(420) - y(295), '#0b0c0e', { r: 8 }); dial(F, 333 + dx, y(358), 55, '#1b1d20', '#e8e6df', -0.75 + i * 0.2); label(F, 'Gain Reduction', 312 + dx, y(352), '#e8e6df', 4.4);
      stick(200 + dx, y(418), 'red', -40 - i * 25); scale(200 + dx, y(418), ['1', '3', '5', '7', '9', '11']); label(F, 'INPUT', 196 + dx, y(453), ink, 4.6);
      stick(482 + dx, y(418), 'blue', 30); scale(482 + dx, y(418), ['1', '3', '5', '7', '9', '11']); label(F, 'ATTACK', 478 + dx, y(453), ink, 4.6);
      stick(196 + dx, y(510), 'red', -10, 33); scale(196 + dx, y(510), ['-10', '-6', '0', '6', '10'], 48);
      stick(297 + dx, y(515), 'blue', -55); label(F, 'COMP 1   COMP 2   LIMIT', 297 + dx, y(470), ink, 3.8);
      stick(388 + dx, y(515), 'blue', 70); nums(F, 388 + dx, y(515), 46, ['OUT', '30', '50', '90', '150', '300'], -100, 100, 4.4, ink); label(F, 'SIDE CHAIN', 388 + dx, y(545), ink, 4);
      stick(478 + dx, y(510), 'blue', -20); scale(478 + dx, y(510), ['1', '2', '3', '4', '5', '6']); label(F, 'RELEASE', 478 + dx, y(545), ink, 4);
    });
    F.text('ZENER', 598, y(355), 10, ink, { bold: true, font: 'serif' }); F.text('LIMITER', 598, y(371), 10, ink, { bold: true, font: 'serif' });
    [575, 625].forEach((x) => { F.rect(x - 19, y(424) - 19, 38, 38, '#d8dadd', { r: 3 }); F.button(x, y(424), 30, 30, '#4a7cff', { lit: true }); });
    stick(598, y(510), 'blue', 0); label(F, 'LINK', 598, y(461), ink, 4.4); label(F, 'STEREO   MONO', 598, y(472), ink, 3.8);
    F.text('TG 12413', 1130, y(406), 8.5, ink, { bold: true, font: 'serif' });
  }, { find: 'chandler limited emi tg12413 zener limiter compressor abbey road' });

  add('d1976', 'Reverb & effects', '1976 saturation & width', 1, (F) => {
    F.panel('#131316', { finish: 'matte' });
    F.ears([[18, 14], [18, 98], [1182, 14], [1182, 98]]);
    screwsAt(F, [[92, 14], [92, 98], [1108, 14], [1108, 98]]);
    ['STEREO 3 BAND', 'SATURATION', 'AND WIDTH', 'PROCESSOR'].forEach((t, i) => label(F, t, 47, 41 + i * 10.5, WHITE, 4));
    const box = (x, w, t) => { F.rect(x, 9, w, 96, null, { r: 5, stroke: 'rgba(235,238,240,0.6)', sw: 1.2 }); if (t) { F.rect(x + w / 2 - 34, 4, 68, 11, '#131316'); label(F, t, x + w / 2, 9, WHITE, 5); } };
    const k = (x, a, t) => { ticks(F, x, 58, 15, a, { steps: 7, scaleR: 1.24 }); label(F, t, x, 101, WHITE, 4.2); };
    const big = (x, t, a) => { F.knob(x, 68, 17, 'white', { a, style: 'skirt', scale: false }); F.circle(x, 68, 20, null, { stroke: '#e8c23a', sw: 1.4 }); label(F, t, x, 12, WHITE, 5); label(F, 'X-OVER', x, 22, WHITE, 5); label(F, 'FREQ.', x, 101, WHITE, 4.2); };
    box(101, 64); F.led(108, 18, '#2fe05a', 3.6); F.led(129, 18, '#ffc022', 3.6); F.led(150, 18, '#ff3b30', 3.6); k(128, -40, 'INPUT');
    [[171, 214, 'LOW BAND', [200, 253, 310], 345], [443, 222, 'MID BAND', [468, 522, 578], 617], [716, 226, 'HIGH BAND', [745, 798, 855], 890]].forEach(([x, w, t, xs, bx], i) => {
      box(x, w, t); k(xs[0], -30 + i * 20, 'SATURATE'); k(xs[1], 10 - i * 15, 'WIDTH'); k(xs[2], -20 + i * 10, 'LEVEL');
      [[bx, 'BYPASS'], [bx + 25, 'MUTE']].forEach(([px, tt]) => { F.button(px, 75, 16, 16, '#eef0f3'); label(F, tt, px, 61, WHITE, 3.8); F.led(px, 92, '#ff3b30', 3.4); });
    });
    big(414, 'LOW', 30); big(690, 'HIGH', -20);
    box(946, 165, 'OUTPUT'); for (let i = 0; i < 9; i++) { F.led(986 + i * 12, 27, i < 6 ? '#2fe05a' : i < 8 ? '#ffc022' : '#ff3b30', 3.4); F.led(986 + i * 12, 39, i < 6 ? '#2fe05a' : i < 8 ? '#ffc022' : '#ff3b30', 3.4); }
    k(974, 0, 'LEVEL'); [[1028, 'MONO'], [1076, 'BYPASS']].forEach(([x, t]) => { F.button(x, 75, 16, 16, '#eef0f3'); label(F, t, x, 61, WHITE, 3.8); F.led(x, 92, '#ff3b30', 3.4); });
    F.text('1976', 1145, 62, 17, WHITE, { bold: true, italic: true });
  }, { find: 'drawmer 1976 stereo 3 band saturation width processor' });

  add('xpressor', 'Compressors & gates', 'xpressor compressor', 1, (F) => {
    F.panel('#232326', { finish: 'matte' });
    F.ears([[18, 20], [18, 90], [1182, 20], [1182, 90]]);
    screwsAt(F, [[96, 14], [96, 96], [430, 14], [430, 96], [770, 14], [770, 96], [1102, 14], [1102, 96]], '#8d9196');
    const white = (x, a, t, lo, hi) => { F.circle(x, 58, 32, null, { stroke: 'rgba(235,238,240,0.5)', sw: 1 }); F.knob(x, 58, 27, 'white', { a, style: 'skirt', scale: false }); label(F, t, x - 12, 16, WHITE, 5); label(F, lo, x - 30, 90, FAINT, 3.8); label(F, hi, x + 30, 90, FAINT, 3.8); };
    [[150, -60, 'Thresh', '22', '-42'], [228, -30, 'Attack', '0.01', '120'], [305, -10, 'Release', '3', '1k3'], [388, 20, 'Ratio', '1.2', '-0.6'], [835, -45, 'SCF', '21', '1k0'], [905, 0, 'GRL', '24', '2'], [970, 25, 'Gain', '0', '21'], [1046, 90, 'Mix', 'Dry', 'Wet']].forEach(([x, a, t, lo, hi]) => white(x, a, t, lo, hi));
    [['Hit', 'Itt', 462], ['Warm', 'Mode', 491], ['Log', 'Rel', 519], ['Auto', 'Fast', 548]].forEach(([a, b, x]) => { label(F, a, x, 38, WHITE, 3.8); F.circle(x, 57, 9, '#0c0c0e', { stroke: '#5a5d63', sw: 1.4 }); F.led(x + 14, 57, '#ffb31f', 3.2); label(F, b, x, 76, FAINT, 3.8); });
    F.circle(597, 56, 36, '#c9ccd0', { stroke: '#f2f3f5', sw: 2 }); F.circle(597, 56, 27, '#eef1f2'); F.led(597, 56, '#cfeaff', 9);
    label(F, 'xpressor', 597, 12, WHITE, 6); label(F, '·neo', 597, 100, WHITE, 6);
    label(F, 'GRL', 636, 40, FAINT, 4); for (let i = 0; i < 12; i++) F.led(642 + i * 8.6, 57, i > 8 ? '#ff9a22' : '#ff3b30', i > 8 ? 3.8 : 2.8);
  }, { find: 'elysia xpressor neo stereo compressor' });

  add('alpha', 'Compressors & gates', 'alpha compressor', 3, (F) => {
    const Y = F.H / 331;
    const y = (v) => v * Y;
    F.panel('#b9bdc2', { finish: 'brushed' });
    F.ears([[20, y(92)], [20, y(240)], [1180, y(92)], [1180, y(240)]]);
    F.rect(45, y(40), 1110, y(258), '#1a2742', { r: 8, stroke: '#0d1322', sw: 2 });
    const knob = (x, v, r, a) => { F.circle(x, v, r + 9, '#101a30', { stroke: 'rgba(220,228,245,0.55)', sw: 1.2 }); F.knob(x, v, r, 'silver', { a, style: 'metal', scale: false }); F.circle(x, v, r * 0.5, '#2b4fa8'); F.line(x, v, x + Math.sin((a * Math.PI) / 180) * r * 0.48, v - Math.cos((a * Math.PI) / 180) * r * 0.48, '#eef2ff', 2); };
    const sb = (x, v) => F.circle(x, v, 11, '#c9ccd0', { stroke: '#41454d', sw: 2.4 });
    [0, 650].forEach((dx, i) => {
      [['Thresh', 'Attack', 'Release', 'Ratio'], ['EQ Gain', 'EQ Freq', 'SC Gain', 'SC Freq']].forEach((row, j) => row.forEach((t, k) => {
        const x = 101 + dx + k * 101, v = j ? y(172) : y(98);
        label(F, t, x - 22, v - y(j ? 34 : 42), WHITE, 4.6); knob(x, v, j ? 20 : 27, ((k * 71 + j * 37 + i * 23) % 220) - 110); if (k < 4) sb(x + 50, v + y(8));
      }));
      [['Mix', 140], ['Gain', 243], ['Soft Clip', 344]].forEach(([t, x], k) => { label(F, t, x + dx, y(218), WHITE, 4.6); knob(x + dx, y(256), 24, -40 + k * 40); sb(x + 50 + dx, y(262)); });
      F.circle(90 + dx, y(262), 11, '#f4f6f8', { stroke: '#41454d', sw: 2.4 });
    });
    F.circle(600, y(150), 86, '#101a30', { stroke: 'rgba(220,228,245,0.35)', sw: 1.4 });
    for (let i = 0; i < 40; i++) { const t = (-150 + i * 7.7) * Math.PI / 180; F.led(600 + Math.sin(t) * 75, y(150) - Math.cos(t) * 75, i > 27 ? '#ff5a4a' : '#59636f', 2); }
    F.circle(600, y(150), 62, '#c9ccd0', { stroke: '#eef0f2', sw: 3 }); F.circle(600, y(148), 45, '#eef3f4'); F.led(600, y(146), '#d9f1ff', 16);
    label(F, 'alpha compressor', 600, y(58), WHITE, 6); label(F, 'Gain Reduction', 600, y(245), FAINT, 4.4);
    [526, 576, 626].forEach((x) => sb(x, y(280)));
  }, { find: 'elysia alpha compressor mastering' });

  add('omnipressor', 'Compressors & gates', 'Omnipressor', 2, (F) => {
    F.panel('#131315', { finish: 'matte' });
    F.ears([[18, 20], [18, 202], [1182, 20], [1182, 202]]);
    screwsAt(F, [[66, 52], [66, 182], [1134, 52], [1134, 182]]);
    const k = (x, yy, r, a) => black(F, x, yy, r, a);
    const tog = (x, t) => { F.led(x, 154, '#ff3b30', 7); F.toggle(x, 180, {}); label(F, t, x, 202, WHITE, 5); };
    [[123, 119, 'THRESHOLD', ['-25', '-15', '-5', '+5', '+15']], [256, 252, 'ATTACK TIME', ['.1ms', '', '10ms', '', '100ms']], [390, 388, 'RELEASE TIME', ['1ms', '', '100ms', '', '1s']]].forEach(([tx, x, t, ns], i) => { label(F, t, tx, 33, WHITE, 6); nums(F, x, 95, 38, ns, -135, 135, 4.8); k(x, 95, 24, -40 + i * 30); });
    tog(124, 'LINE'); tog(257, 'BASS CUT'); tog(392, 'SIDECHAIN');
    [[192, 'INPUT', '-60', '+12'], [325, 'MIX', '0', '100']].forEach(([x, t, lo, hi]) => { label(F, t, x, 143, WHITE, 5); k(x, 178, 17, 20); label(F, lo, x - 24, 199, FAINT, 4.4); label(F, hi, x + 24, 199, FAINT, 4.4); });
    F.led(477, 39, '#2fe05a', 6); label(F, 'ATTEN', 472, 55, WHITE, 6);
    ['INPUT', 'GAIN', 'OUTPUT'].forEach((t, i) => { label(F, t, 456, 128 + i * 14, WHITE, 4.4); F.led(478, 128 + i * 14, i === 1 ? '#2fe05a' : '#1f5a30', 3.4); }); F.toggle(477, 180, {}); label(F, 'METER', 477, 202, WHITE, 5);
    F.rect(497, 44, 194, 152, '#0b0b0c', { r: 4, stroke: '#3a3c40', sw: 1.4 });
    F.text('OMNIPRESSOR', 594, 58, 8, '#d9c9a0', { bold: false, font: 'serif' });
    F.vu(505, 68, 178, 62, { face: 'black', label: 'DECIBELS', bezel: 1, foot: 'rgba(0,0,0,0)', needle: -0.2 });
    F.rect(505, 134, 178, 56, '#19191b', { r: 3 }); screwsAt(F, [[592, 168]]);
    F.led(712, 39, '#8c1f1f', 6); label(F, 'GAIN', 712, 55, WHITE, 6);
    label(F, 'FUNCTION', 792, 33, WHITE, 6); F.knob(792, 118, 46, 'black', { a: 0, style: 'skirt', scaleCol: WHITE, steps: 15, scaleR: 1.14 }); label(F, 'EXP', 728, 112, WHITE, 5.4); label(F, 'COMP', 857, 112, WHITE, 5.4);
    [[938, 'ATTEN LIMIT', ['-30', '-20', '-10', '0']], [1077, 'GAIN LIMIT', ['+30', '+20', '+10', '0']]].forEach(([x, t, ns], i) => { label(F, t, x, 33, WHITE, 6); nums(F, x, 96, 38, ns, -135, 135, 4.8); k(x, 96, 23, i ? 60 : -20); });
    tog(937, 'LINK'); label(F, 'OUTPUT', 1007, 143, WHITE, 5); k(1007, 178, 17, -10); label(F, '-12', 985, 199, FAINT, 4.4); label(F, '+12', 1030, 199, FAINT, 4.4);
    F.rocker(1076, 168, 22, 40, '#17171a'); label(F, 'POWER', 1074, 202, WHITE, 5);
  }, { find: 'eventide omnipressor 2830 au compressor expander' });

  add('comp2a', 'Compressors & gates', 'Comp-2A leveller', 2, (F) => {
    const y = (v) => v * 442 / 496;
    const ink = '#c98a52';
    F.panel('#141416', { finish: 'brushed' });
    F.ears([], { bare: true, line: false });
    screwsAt(F, [[46, y(85)], [46, y(412)], [1162, y(85)], [1162, y(412)]]);
    const big = (x, v, a) => { nums(F, x, v, 108, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], -135, 135, 15); F.circle(x, v, 66, null, { stroke: 'rgba(255,255,255,0.16)', sw: 3 }); F.knob(x, v, 62, 'black', { a, style: 'chicken', scale: false }); };
    F.text('GAIN', 190, y(62), 19, WHITE, { bold: true }); big(166, y(207), -55);
    F.text('PEAK', 1015, y(34), 19, WHITE, { bold: true }); F.text('REDUCTION', 1015, y(58), 19, WHITE, { bold: true }); big(998, y(207), -20);
    F.rect(374, y(20), 450, y(230), '#0c0c0d', { r: 6 }); F.vu(392, y(40), 414, y(192), { face: 'amber', bezel: 4, foot: 'rgba(0,0,0,0)', needle: -0.62 });
    F.text('COMP-2A', 604, y(277), 24, ink, { bold: true }); F.text('AUDIO LEVELAR', 604, y(318), 13, ink, { bold: true });
    F.knob(222, y(383), 30, 'silver', { a: -40, style: 'metal' }); F.text('FLAT', 180, y(456), 10, WHITE); F.text('HF', 270, y(456), 10, WHITE);
    F.text('MONO', 330, y(345), 10, WHITE); screwsAt(F, [[328, y(380)], [892, y(378)]], '#8d9196');
    [[392, 'ON', 'STEREO LINK'], [531, 'LIMIT', 'COMPRESS'], [671, 'IN', 'BYPASS'], [1017, 'ON', 'OFF']].forEach(([x, t, b]) => { F.text(t, x, y(350), 11, WHITE); F.toggle(x, y(418), {}); F.text(b, x, y(457), 10, WHITE); });
    F.toggle(810, y(420), {}); ['GR', '+4', '+10'].forEach((t, i) => F.text(t, 845, y(390 + i * 24), 10, WHITE)); F.text('METER', 810, y(457), 10, WHITE); F.text('ZERO', 892, y(457), 10, WHITE);
  }, { half: true, ref: 2400, find: 'golden age project comp-2a comp 2a la2a opto leveling amplifier' });

  add('comp54', 'Compressors & gates', 'Comp-54 compressor', 2, (F) => {
    const y = (v) => v * 221 / 244;
    F.panel('#8c2227', { finish: 'satin' });
    F.ears([[20, y(38)], [20, y(208)], [1180, y(38)], [1180, y(208)]]);
    screwsAt(F, [[25, y(38)], [25, y(208)], [1172, y(38)], [1172, y(208)]], '#141416');
    const k = (x, v, a, r = 38) => { F.circle(x, v, r + 5, '#4a1014'); F.knob(x, v, r, 'black', { a, style: 'flat', scale: false }); };
    [['THRESHOLD', 108], ['RATIO', 236], ['ATTACK (mS)', 396], ['RECOVERY (mS)', 540], ['SC HP (Hz)', 686]].forEach(([t, x]) => F.text(t, x, y(32), 11, WHITE, { bold: true, max: 140 }));
    F.text('MAKEUP', 1108, y(32), 11, WHITE, { bold: true }); F.text('GAIN', 1108, y(52), 11, WHITE, { bold: true });
    k(85, y(130), -135); nums(F, 85, y(130), 62, ['-20', '-10', '-4', '0', '+4', '+10'], -135, 135, 8);
    k(231, y(130), -60); nums(F, 231, y(130), 62, ['1.5:1', '2:1', '3:1', '4:1', '6:1'], -90, 90, 7.5);
    k(382, y(130), 10); nums(F, 382, y(130), 62, ['0.5', '1', '2', '3', '6', '12', '25', '50'], -100, 100, 7.5);
    k(530, y(130), -90); nums(F, 530, y(130), 62, ['25', '50', '100', '400', '800', '1.5S', 'A1', 'A2'], -100, 100, 7.5);
    k(680, y(126), 0, 35); nums(F, 680, y(126), 58, ['OFF', '50', '100', '7K'], -45, 90, 7.5);
    k(1124, y(120), -30, 40); nums(F, 1124, y(120), 64, ['', '', '', '', '', '', ''], -135, 135, 7);
    [[307, 'POWER', 297], [456, 'LINK', 420], [601, 'OUT', 562], [743, 'METER', null], [1033, 'BYPASS', 1072]].forEach(([x, t, lx]) => { F.circle(x, y(172), 19, '#0e0f11', { stroke: '#3a3c40', sw: 2 }); F.text(t, t === 'BYPASS' ? 1036 : x, y(216), 11, WHITE, { bold: true }); if (lx) F.led(lx, y(194), '#ff3b30', 6); });
    F.text('COMP-54', 130, y(196), 12, '#5a0f12', { bold: true }); F.text('VINTAGE STYLE COMPRESSOR', 140, y(218), 7.5, WHITE, { bold: true, max: 232 });
    F.text('COMP', 740, y(120), 8, WHITE); F.text('Output', 742, y(139), 8, WHITE); F.button(776, y(120), 11, 11, '#141416'); F.button(776, y(139), 11, 11, '#141416');
    F.circle(885, y(118), 100, '#c9ccd0'); F.circle(885, y(118), 92, '#141416'); const c = F.p.c, kk = F.k; c.save(); c.beginPath(); c.arc(885 * kk, y(118) * kk, 86 * kk, 0, Math.PI * 2); c.clip(); F.rect(785, y(16), 200, 108, '#efd68e');
    ['20', '10', '7', '5', '3', '0', '3'].forEach((t, i) => { const th = -1.0 + i * 0.33; F.text(t, 885 + Math.sin(th) * 72, y(128) - Math.cos(th) * 66, 7, i > 4 ? '#c0261c' : '#222'); }); F.text('VU', 885, y(46), 9, '#222'); F.text('GR  4  8  12  16  20', 885, y(98), 6.4, '#1c4f86'); F.line(885, y(160), 830, y(70), '#c0261c', 2.4); c.restore();
  }, { find: 'golden age project comp-54 mkiii comp 54 diode bridge compressor' });

  add('herchild', 'Compressors & gates', 'Model 660 limiter', 3, (F) => {
    const y = (v) => v * 331 / 334;
    F.panel('#121214', { finish: 'matte' });
    F.ears([[20, y(55)], [20, y(278)], [1180, y(55)], [1180, y(278)]]);
    screwsAt(F, [[76, y(43)], [77, y(293)], [475, y(23)], [475, y(308)], [730, y(23)], [730, y(308)], [1123, y(45)], [1123, y(293)]], '#3a3c40');
    F.rect(97, y(32), 188, y(200), '#35373b', { r: 10, stroke: '#55585d', sw: 1.6 });
    F.vu(116, y(58), 150, y(104), { face: 'amber', bezel: 3, round: 30, foot: 'rgba(0,0,0,0)', needle: 0.1 }); screwsAt(F, [[190, y(195)]], '#1b1c1f');
    F.lamp(143, y(272), 19, '#e2302a'); F.circle(236, y(272), 21, '#c9ccd0'); F.toggle(236, y(272), {}); F.text('POWER', 190, y(309), 9, WHITE);
    const cap = (x, v, r, a) => { F.circle(x, v, r + 7, '#1d1d20'); F.knob(x, v, r, 'black', { a, style: 'flat', scale: false }); F.circle(x, v, r * 0.55, '#26262a', { stroke: '#4a4a50', sw: 1.4 }); F.circle(x + Math.sin((a * Math.PI) / 180) * r * 0.74, v - Math.cos((a * Math.PI) / 180) * r * 0.74, 5, '#f4f4f2'); };
    const ptr = (x, v, r, a) => { F.circle(x, v, r + 6, '#19191c'); F.knob(x, v, r, 'black', { a, style: 'chicken', scale: false }); };
    F.text('METERING', 390, y(53), 9, WHITE); ptr(388, y(170), 40, 0); F.text('BAL', 353, y(103), 8, WHITE); F.text('ZERO', 390, y(92), 8, WHITE); F.text('BAL', 428, y(103), 8, WHITE); screwsAt(F, [[343, y(237)], [438, y(237)]], '#8d9196'); F.text('ZERO', 343, y(258), 8, WHITE); F.text('BAL', 438, y(258), 8, WHITE);
    F.text('INPUT GAIN', 540, y(53), 9, WHITE); cap(540, y(168), 56, -135); nums(F, 540, y(168), 78, ['20', '18', '16', '14', '12', '10', '8', '6', '4', '2', '0'], -140, 140, 8);
    F.text('AC THRESHOLD', 715, y(53), 9, WHITE); cap(715, y(168), 56, -135); nums(F, 715, y(168), 78, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], -140, 140, 8);
    F.text('DC THRESHOLD', 895, y(53), 9, WHITE); ptr(898, y(128), 30, -60); [[855, 90], [932, 90], [855, 158], [932, 158]].forEach(([x, v]) => { F.rect(x - 9, y(v) - 8, 18, 16, null, { r: 2, stroke: WHITE, sw: 1.2 }); F.line(x - 6, y(v) + 4, x - 1, y(v) - 3, WHITE, 1.2); F.line(x - 1, y(v) - 3, x + 6, y(v) - 4, WHITE, 1.2); });
    F.text('TIME CONST', 1075, y(53), 9, WHITE); ptr(1072, y(125), 26, -45); nums(F, 1072, y(125), 47, ['1', '2', '3', '4', '5', '6'], -75, 75, 8);
    ptr(978, y(212), 28, 120); nums(F, 978, y(212), 50, ['350', '200', '100', '50', 'OFF'], 240, 110, 7.5); F.text('SC FILTER', 985, y(283), 9, WHITE);
    F.text('MODEL 660', 770, y(283), 11, '#f2f2ee', { bold: true });
  }, { find: 'heritage audio herchild 660 fairchild 660 limiter tube' });

  add('successor', 'Compressors & gates', 'Successor bus compressor', 1, (F) => {
    const y = (v) => (v - 133) * 110.5 / 105;
    F.panel('#1b1c1f', { finish: 'satin' });
    F.ears([[20, y(148)], [20, y(222)], [1180, y(146)], [1180, y(220)]]);
    screwsAt(F, [[62, y(148)], [62, y(224)], [1140, y(146)], [1140, y(222)]], '#8d9196');
    F.rect(116, y(146), 112, y(214) - y(146), '#0a0b0d', { r: 4 }); F.vu(122, y(151), 100, y(208) - y(151), { face: 'blue', label: 'dB', bezel: 1, foot: 'rgba(0,0,0,0)', needle: -0.3 });
    F.button(279, y(198), 24, 16, '#eef0f3'); label(F, 'DYNAMICS', 279, y(165), WHITE, 4.6); label(F, 'IN', 279, y(176), WHITE, 4.6);
    const col = (x, t, u, kind, style, a) => { label(F, t, x, y(143), WHITE, 5); if (u) label(F, u, x, y(152), FAINT, 4); F.circle(x, y(204), 31, '#111214'); F.knob(x, y(204), 24, kind, { a, style, scale: style !== 'chicken', scaleCol: WHITE, steps: 9 }); };
    col(352, 'THRESHOLD', '(dBu)', 'grey', 'ring', -20);
    col(456, 'RATIO', '', 'grey', 'chicken', -40); nums(F, 456, y(204), 36, ['1.5', '2', '3', '4', '6', 'LIM'], -100, 100, 4.4);
    col(556, 'ATTACK', '(mS)', 'grey', 'chicken', 10); nums(F, 556, y(204), 36, ['.1', '.5', '2', '5', '10', '30'], -100, 100, 4.4);
    col(651, 'RELEASE', '(mS)', 'grey', 'chicken', 30); nums(F, 651, y(204), 36, ['25', '50', '100', '400', 'A1', 'A2'], -100, 100, 4.4);
    col(756, 'SC FILTER', '', 'blue', 'chicken', -30); nums(F, 756, y(204), 36, ['OFF', '80', '160', '800', '5K'], -90, 90, 4.4);
    col(857, 'GAIN MAKEUP', '(dB)', 'maroon', 'chicken', -10); nums(F, 857, y(204), 36, ['0', '2', '4', '6', '8', '10'], -100, 100, 4.4);
    label(F, 'ON', 924, y(150), WHITE, 4.6); F.button(922, y(170), 24, 16, '#eef0f3'); F.button(922, y(197), 24, 16, '#eef0f3'); label(F, 'SIDECHAIN', 924, y(218), WHITE, 4.2);
    col(992, 'BLEND', '50%', 'grey', 'ring', 40); label(F, 'DRY', 962, y(231), WHITE, 4.4); label(F, 'WET', 1022, y(231), WHITE, 4.4);
    F.button(1063, y(196), 24, 17, '#e3302a'); label(F, 'POWER', 1063, y(218), WHITE, 4.4); F.led(1092, y(200), '#ff3b30', 4);
    F.text('SUCCESSOR', 1123, y(174), 9, WHITE, { bold: true, max: 90 }); label(F, 'STEREO BUS', 1138, y(190), WHITE, 4); label(F, 'COMPRESSOR', 1138, y(199), WHITE, 4);
  }, { find: 'heritage audio successor stereo bus compressor diode bridge' });

  add('lin76', 'Compressors & gates', 'LIN76 limiting amp', 2, (F) => {
    F.panel('#26303c', { finish: 'satin' });
    F.rect(783, 0, 230, F.H, '#e9ebec');
    F.ears([[20, 16], [20, 206], [1180, 16], [1180, 206]]);
    screwsAt(F, [[80, 48], [80, 175], [1120, 48], [1120, 175]], '#11151b');
    const big = (x, a, t) => { nums(F, x, 108, 66, ['48', '36', '30', '24', '18', '12', '6'], -120, 120, 5.6); label(F, '∞', x - 20, 169, WHITE, 6); label(F, '0', x + 20, 169, WHITE, 6); F.circle(x, 108, 52, '#111418'); F.knob(x, 108, 46, 'silver', { a, style: 'metal', scale: false }); label(F, t, x, 189, WHITE, 7); };
    big(167, -20, 'INPUT'); big(398, 30, 'OUTPUT');
    const small = (yy, a) => { nums(F, 597, yy, 44, ['1', '3', '5', '7'], -135, 135, 5.6); F.circle(597, yy, 33, '#111418'); F.knob(597, yy, 27, 'silver', { a, style: 'metal', scale: false }); };
    label(F, 'ATTACK', 597, 14, WHITE, 6.4); small(65, 20); small(155, -30); label(F, 'RELEASE', 597, 210, WHITE, 6.4);
    label(F, 'RATIO', 745, 20, WHITE, 6); ['20', '12', '8', '4'].forEach((t, i) => { const v = 53 + i * 38; F.button(745, v, 20, 33, '#eef0f2'); label(F, t, 720, v, WHITE, 5.4); });
    label(F, 'METER', 1045, 20, WHITE, 6); ['GR', '+4', 'Bypass', 'Power'].forEach((t, i) => { const v = 53 + i * 38; F.button(1045, v, 20, 33, '#eef0f2'); label(F, t, 1077, v, WHITE, 5.4); });
    boxMeter(F, 806, 52, 184, 82, { face: 'cream', needle: -0.62 });
    F.text('LIN76', 884, 166, 17, '#1b2430', { bold: true }); label(F, 'MKII', 945, 160, '#1b2430', 6); label(F, 'Vintage Limiting Amplifier', 898, 192, '#1b2430', 4.8);
  }, { find: 'lindell audio lin76 mkii 1176 fet limiting amplifier' });

  add('wa1b', 'Compressors & gates', 'WA-1B opto compressor', 2, (F) => {
    F.panel('#1a5ab8', { finish: 'satin' });
    F.ears([[22, 18], [22, 202], [1178, 18], [1178, 202]]);
    screwsAt(F, [[82, 48], [82, 172], [1118, 48], [1118, 172]], '#101418');
    F.text('WA-1B', 76, 99, 11, WHITE, { bold: true }); label(F, 'TUBE OPTO COMPRESSOR', 76, 113, WHITE, 4.6);
    const big = (x, v, a) => F.knob(x, v, 32, 'black', { a, style: 'skirt', scale: false });
    big(260, 55, -30); nums(F, 260, 55, 46, ['off', '-10', '0', '+10', '+20', '+30'], -135, 135, 5.6); label(F, 'GAIN', 262, 100, WHITE, 5.4);
    big(435, 55, -60); label(F, '2:1', 410, 93, WHITE, 5.4); label(F, '10:1', 463, 93, WHITE, 5.4); label(F, 'RATIO', 436, 100, WHITE, 5.4);
    big(610, 55, 20); nums(F, 610, 55, 46, ['off', '0', '-10', '-20', '-30', '-40'], -135, 135, 5.6); label(F, 'THRESHOLD', 610, 100, WHITE, 5.4);
    const head2 = (x, v, a) => F.knob(x, v, 22, 'black', { a, style: 'chicken', scale: false });
    label(F, 'compression', 750, 10, WHITE, 5); label(F, 'input', 714, 19, WHITE, 5); label(F, 'output', 783, 19, WHITE, 5); head2(750, 58, 0); label(F, 'METER', 750, 100, WHITE, 5.4);
    boxMeter(F, 850, 20, 190, 86, { face: 'orange', needle: 0.5 });
    F.toggle(158, 178, {}); label(F, 'ON', 158, 143, WHITE, 5.4); label(F, 'BYPASS', 158, 197, WHITE, 5.4);
    [[262, 'ATTACK', -20], [436, 'RELEASE', 25]].forEach(([x, t, a]) => { big(x, 165, a); label(F, 'fast', x - 32, 196, WHITE, 5); label(F, 'slow', x + 32, 196, WHITE, 5); label(F, t, x, 210, WHITE, 5.4); });
    label(F, 'fixed', 574, 128, WHITE, 4.6); label(F, 'fixed/man.', 610, 118, WHITE, 4.6); label(F, 'manual', 646, 128, WHITE, 4.6); head2(610, 171, -10); label(F, 'attack/release', 610, 210, WHITE, 5);
    label(F, 'off', 718, 128, WHITE, 4.6); label(F, '1', 750, 118, WHITE, 5); label(F, '2', 780, 128, WHITE, 5); head2(750, 171, 0); label(F, 'sidechain bus', 750, 210, WHITE, 5);
    F.circle(886, 187, 14, '#101113', { stroke: '#3a3c40', sw: 2 }); label(F, 'Meter Cal', 886, 210, WHITE, 4.6);
    F.lamp(1013, 187, 16, '#ff9a22'); F.circle(1073, 180, 20, '#c9ccd0'); F.toggle(1073, 180, {}); label(F, 'ON', 1073, 143, WHITE, 5.4); label(F, 'OFF', 1073, 210, WHITE, 5.4);
  }, { find: 'warm audio wa-1b wa1b opto tube compressor cl1b' });

  add('cl2a', 'Compressors & gates', 'CL 2A dual compressor', 2, (F) => {
    const y = (v) => (v - 170) * 221 / 196;
    F.panel('#1f3f7c', { finish: 'satin' });
    F.ears([[20, y(188)], [20, y(350)], [1180, y(186)], [1180, y(348)]]);
    screwsAt(F, [[97, y(208)], [97, y(330)], [1100, y(206)], [1100, y(330)]], '#9da1a6');
    F.text('CL 2A', 50, y(263), 12, WHITE, { bold: true }); label(F, 'DUAL COMPRESSOR', 54, y(280), WHITE, 4.6);
    const k = (x, v, a) => F.knob(x, y(v), 31, 'black', { a, style: 'skirt', scaleCol: WHITE, steps: 11, scaleR: 1.14 });
    [0, 450].forEach((dx, i) => {
      k(167 + dx, 222, -20); label(F, 'RATIO', 170 + dx, y(258), WHITE, 4.6);
      k(252 + dx, 222, 30); label(F, 'THRESHOLD', 252 + dx, y(258), WHITE, 4.6);
      k(337 + dx, 222, -10); label(F, 'OUTPUT GAIN dB', 340 + dx, y(258), WHITE, 4.4);
      boxMeter(F, 421 + dx, y(198), 96, y(246) - y(198), { face: 'cream', needle: -0.3 - i * 0.2 });
      k(172 + dx, 326, -60); label(F, 'ATTACK', 172 + dx, y(362), WHITE, 4.6); k(253 + dx, 326, 40); label(F, 'RELEASE', 253 + dx, y(362), WHITE, 4.6);
      [[320, 'fixed'], [367, 'link'], [410, 'out'], [473, 'meter']].forEach(([x, t]) => { label(F, t, x + dx, y(309), WHITE, 4.2); F.toggle(x + dx, y(334), {}); });
    });
    F.lamp(1043, y(222), 20, '#e2302a');
    F.circle(1032, y(318), 30, '#14213f'); F.knob(1032, y(318), 24, 'black', { a: 40, style: 'chicken', scale: false }); label(F, 'OFF  ON', 1045, y(283), WHITE, 4.6);
  }, { find: 'tube-tech tube tech lydkraft cl2a cl 2a dual opto compressor' });

  add('creme', 'Compressors & gates', 'Creme bus compressor & EQ', 2, (F) => {
    const y = (v) => (v - 202) * 221 / 198;
    F.panel('#15352e', { finish: 'satin' });
    F.ears([[22, y(214)], [22, y(390)], [1178, y(214)], [1178, y(390)]]);
    screwsAt(F, [[80, y(232)], [80, y(376)], [1120, y(232)], [1120, y(376)]], '#141416');
    const tog = (x, v, a, b) => { F.toggle(x, y(v), {}); if (a) label(F, a, x, y(v - 23), WHITE, 4.2); if (b) label(F, b, x, y(v + 23), WHITE, 4.2); };
    tog(128, 262, 'IN', 'BYPASS'); tog(134, 347, 'FULL', '60HZ'); label(F, '120HZ', 108, y(347), WHITE, 4.2); tog(184, 347, 'EQ>COMP', 'COMP>EQ'); label(F, 'SC LOWCUT', 134, y(386), WHITE, 4.4);
    const k = (x, v, a, list, t) => { nums(F, x, y(v), 50, list, -100, 100, 5.6); F.circle(x, y(v), 37, '#0e1513'); F.knob(x, y(v), 33, 'black', { a, style: 'flat', scale: false }); if (t) label(F, t, x, y(v + 40), WHITE, 4.4); };
    [[222, ['0', '1', '2', '3', '4', '5'], 'LOW BOOST', -30], [355, ['20', '30', '60', '100', '140', '200'], 'LOW FREQ', 10], [493, ['10', '12', '16', '18', '20', '24'], 'HIGH FREQ', 45], [630, ['0', '1', '2', '3', '4', '5'], 'HIGH BOOST', -50], [770, ['0', '2', '4', '6', '8', '0'], 'OUTPUT', 0]].forEach(([x, l, t, a]) => k(x, 265, a, l, t));
    [[300, ['10', '8', '6', '4', '2', '0'], 'THRESHOLD', -60], [426, ['0.1', '0.3', '1', '3', '10', '30'], 'ATTACK', -20], [560, ['0.1', '0.3', '0.8', '1.2', 'AUTO', 'CREAM'], 'RELEASE', 30], [695, ['1.5', '2', '4', '10'], 'RATIO', 20]].forEach(([x, l, t, a]) => k(x, 345, a, l, t));
    boxMeter(F, 866, y(232), 102, y(292) - y(232), { face: 'white', label: 'COMPRESSION', needle: -0.55 });
    F.lamp(1033, y(283), 13, '#ffa21a'); F.circle(1032, y(352), 20, '#c9ccd0'); F.toggle(1032, y(352), {}); label(F, 'ON', 1032, y(318), WHITE, 5); label(F, 'POWER', 1032, y(386), WHITE, 5);
    F.text('CREME', 915, y(379), 10, WHITE, { bold: true, spacing: 1 });
  }, { find: 'tegeler audio manufaktur creme bus compressor mastering eq' });

  add('ad2044', 'Compressors & gates', 'AD2044 opto compressor', 2, (F) => {
    F.panel('#cfd1d4', { finish: 'brushed' });
    F.ears([[22, 18], [22, 202], [1178, 18], [1178, 202]]);
    const ink = '#2c3036';
    F.text('AD2044', 600, 24, 11, ink, { bold: true }); label(F, 'PURE CLASS A OPTO-COMPRESSOR', 600, 40, ink, 4.6);
    const k = (x, v, a, t, list) => { nums(F, x, v, 44, list, -135, 135, 5, ink); F.circle(x, v, 31, '#9da1a6'); F.knob(x, v, 27, 'black', { a, style: 'ring', scale: false }); label(F, t, x, v + 48, ink, 4.8); };
    const tog = (x, t, up) => { label(F, t, x, 142, ink, 4.4); F.toggle(x, 176, { up }); label(F, 'SLOW', x, 207, ink, 3.6); };
    [0, 700].forEach((dx, i) => {
      label(F, i ? 'CHANNEL TWO' : 'CHANNEL ONE', 80 + dx + 130, 14, ink, 5);
      k(100 + dx, 82, -30, 'THRESHOLD', ['0', '4', '8', '12', '16', '20', '24']); k(215 + dx, 82, 15, 'COMPRESSION', ['1', '3', '5', '7', '9', '10']); k(330 + dx, 82, -5, 'OUTPUT', ['-10', '-5', '0', '+5', '+10']);
      tog(90 + dx, 'ATTACK', true); tog(140 + dx, 'SIDE CHAIN', false); tog(190 + dx, 'RELEASE', true); tog(240 + dx, 'METER', false); tog(290 + dx, 'DC', true);
      F.rect(375 + dx, 130, 62, 70, '#17181b', { r: 4 }); label(F, 'GR', 406 + dx, 142, WHITE, 4.6); for (let j = 0; j < 6; j++) F.led(406 + dx, 154 + j * 8, j < 3 ? '#ffc022' : '#ff3b30', 3);
    });
    boxMeter(F, 452, 58, 138, 92, { face: 'cream', needle: -0.5 }); boxMeter(F, 610, 58, 138, 92, { face: 'cream', needle: -0.3 });
    F.button(600, 182, 22, 14, '#eef0f2'); label(F, 'STEREO LINK', 600, 203, ink, 4.6);
    F.led(565, 182, '#ff3b30', 5); F.led(635, 182, '#2fe05a', 5);
  }, { find: 'avalon ad2044 ad 2044 opto compressor pure class a' });

  add('ngbus', 'Compressors & gates', 'ngBusComp stereo compressor', 3, (F) => wes(F, false), { find: 'wesaudio wes audio ng bus comp ngbuscomp vca bus compressor' });
  add('ngtube', 'Compressors & gates', 'ngTubeComp stereo compressor', 3, (F) => wes(F, true), { find: 'wesaudio wes audio ng tube comp ngtubecomp variable mu tube compressor' });
  function wes(F, tube) {
    F.panel('#151619', { finish: 'matte' });
    F.ears([[20, 98], [20, 236], [1180, 98], [1180, 236]]);
    const Y = F.H / 338;
    const y = (v) => v * Y;
    [[60, 440], [705, 440]].forEach(([x, w]) => F.rect(x, y(10), w, y(318), '#1c1d21', { r: 14, stroke: '#34363d', sw: 1.6 }));
    F.rect(510, y(10), 182, y(318), '#1c1d21', { r: 14, stroke: '#34363d', sw: 1.6 });
    const ring = tube ? '#f4f6fa' : null;
    const enc = (x, v, r, col) => {
      for (let i = 0; i < 19; i++) { const t = (-140 + i * 15.5) * Math.PI / 180; F.circle(x + Math.sin(t) * (r + 8), v - Math.cos(t) * (r + 8), 2.1, col || (ring || (i < 11 ? '#eef2ff' : '#59606d'))); }
      F.knob(x, v, r, 'black', { a: -40 + ((x * 7) % 90), style: 'flat', scale: false }); F.circle(x, v, r * 0.68, '#111215', { stroke: '#3a3d45', sw: 1.4 });
    };
    [0, 660].forEach((dx, i) => {
      label(F, i ? 'RIGHT/SIDE' : 'LEFT/MID', 270 + dx, y(24), WHITE, 5.4);
      F.rect(212 + dx, y(33), 118, y(100), '#0a0a0c', { r: 6 }); F.vu(218 + dx, y(40), 106, y(62), { face: tube ? 'white' : 'blue', label: 'dB', bezel: 1, foot: 'rgba(0,0,0,0)', needle: -0.45 + i * 0.3 });
      for (let j = 0; j < 9; j++) { F.led(196 + dx, y(45 + j * 10), j < 3 ? '#ff5a4a' : '#59636f', 2.6); F.led(345 + dx, y(45 + j * 10), '#7be03a', 2.6); }
      enc(112 + dx, y(76), 39); label(F, 'THRESHOLD', 112 + dx, y(112), WHITE, 4.6); enc(425 + dx, y(76), 39); label(F, 'MIX', 425 + dx, y(112), WHITE, 4.6);
      enc(112 + dx, y(172), 32); label(F, 'ATTACK', 112 + dx, y(208), WHITE, 4.6); enc(425 + dx, y(172), 32); label(F, 'RELEASE', 425 + dx, y(208), WHITE, 4.6);
      if (tube) { enc(267 + dx, y(186), 35); label(F, 'INPUT', 267 + dx, y(226), WHITE, 4.6); F.button(188 + dx, y(196), 24, 22, '#0c0c0e'); F.button(350 + dx, y(196), 24, 22, '#0c0c0e'); label(F, 'LIMIT', 188 + dx, y(216), WHITE, 3.8); label(F, 'FEED FWD', 350 + dx, y(216), WHITE, 3.8); }
      else { F.button(232 + dx, y(166), 24, 18, '#0c0c0e'); F.button(312 + dx, y(166), 24, 18, '#0c0c0e'); label(F, 'RATIO', 272 + dx, y(138), WHITE, 5); ['1.5', '2', '4', '10', 'INF'].forEach((t, j) => { F.led(244 + dx + j * 14, y(150), j === 1 ? '#7be03a' : '#2c3138', 2.4); label(F, t, 244 + dx + j * 14, y(139) + 5, FAINT, 3.4); }); F.button(272 + dx, y(205), 24, 18, '#0c0c0e'); }
      const bottom = tube ? [[112, 'SATURATION'], [219, 'OUTPUT'], [325, 'IRON PAD - dB'], [425, 'S.C. FILTER']] : [[112, 'MAKE-UP'], [222, 'MAKE-UP FIX'], [325, 'IRON PAD - dB'], [425, 'SIDECHAIN']];
      bottom.forEach(([x, t], k) => { enc(x + dx, y(268), 31, !tube && (k === 1 || k === 2) ? '#ff4a3a' : null); label(F, t, x + dx, y(312), WHITE, 4.2); });
    });
    label(F, 'PARAMETER LINK', 600, y(30), WHITE, 5); F.button(600, y(60), 28, 28, '#d8f23a', { lit: true });
    [['DUAL', 552], ['STEREO', 600], ['M/S', 646]].forEach(([t, x], i) => { label(F, t, x, y(88), WHITE, 4.6); F.button(x, y(110), 27, 27, i === 0 ? '#d8f23a' : '#f1f2ee', { lit: i === 0 }); });
    [['BYPASS', 540], ['BYPASS', 660]].forEach(([t, x]) => { F.button(x, y(160), 27, 24, '#f1f2ee'); label(F, t, x, y(183), WHITE, 4.6); });
    F.lcd(578, y(148), 44, y(22), { bg: '#0b0d10', fg: '#46d67c', lines: ['▮▮▮▮▮'], size: 6 });
    ['A', 'B', 'C'].forEach((t, i) => { const x = 552 + i * 47; label(F, t, x, y(193), WHITE, 5); F.button(x, y(215), 27, 27, i === 0 ? '#d8f23a' : '#f1f2ee', { lit: i === 0 }); });
    label(F, tube ? 'ngTubeComp' : 'ngBusComp', 600, y(248), WHITE, 6);
    F.circle(600, y(276), 19, '#0c0d10', { stroke: '#e9eefc', sw: 3.4 }); label(F, 'POWER', 640, y(276), WHITE, 4.4);
  }

  add('spl2230', 'Compressors & gates', 'DeEsser 2230', 1, (F) => {
    const y = (v) => v * 110.5 / 113;
    F.panel('#141418', { finish: 'matte' });
    F.ears([[18, y(20)], [18, y(92)], [1182, y(20)], [1182, y(92)]]);
    screwsAt(F, [[42, y(18)], [42, y(96)], [1128, y(18)], [1128, y(96)]], '#8d9196');
    [0, 508].forEach((dx, i) => {
      label(F, 'S-REDUCTION', 120 + dx, y(13), WHITE, 4.6); nums(F, 120 + dx, y(57), 36, ['0', '2', '4', '6', '8', '10', '12', '14'], -135, 135, 4.4);
      F.knob(120 + dx, y(57), 23, 'black', { a: -30, style: 'skirt', scale: false });
      F.text(String(i + 1), 315 + dx, y(20), 12, WHITE, { bold: true });
      [['AUTO', 208, '#2a6cff', !i], ['FEMALE', 262, '#2a6cff', true], ['ON', 315, '#ffb31f', true]].forEach(([t, x, c, on]) => { label(F, t, x + dx, y(48), WHITE, 4.6); F.rect(x + dx - 16, y(58), 32, y(30), '#0b0b0d', { r: 4 }); F.button(x + dx, y(73), 17, 17, on ? c : '#2a2b30', { lit: on }); });
      F.rect(370 + dx, y(24), 58, y(21), '#dfe4ea', { r: 2 }); for (let j = 0; j < 12; j++) F.line(374 + dx + j * 4.6, y(27), 374 + dx + j * 4.6, y(42), '#8a919c', 1.4);
      label(F, '-20 -16 -10 -6 -2 dB', 400 + dx, y(55), FAINT, 3.4); label(F, 'S-REDUCTION', 398 + dx, y(82), WHITE, 4.6);
      F.line(459 + dx * 1.0, y(8), 459 + dx * 1.0, y(104), 'rgba(235,238,240,0.35)', 1.2);
    });
    F.text('DeEsser', 517, y(62), 13, WHITE, { bold: false, max: 90 }); label(F, 'mk2', 548, y(96), WHITE, 5);
    label(F, 'AUTO DYNAMIC', 1024, y(47), WHITE, 5); label(F, 'S-CANCELLATION', 1024, y(61), WHITE, 5);
    F.led(1090, y(19), '#ff3b30', 4); label(F, 'PWR', 1106, y(19), WHITE, 4); F.rect(1088, y(34), 58, y(42), '#26272c', { r: 8 }); label(F, 'Model 2230', 1117, y(94), WHITE, 4);
  }, { find: 'spl 2230 de-esser deesser mk2 sibilance' });

  add('ta1vp', 'Preamps & channel strips', 'TA-1VP vocal processor', 1, (F) => {
    const y = (v) => (v - 123) * 110.5 / 103;
    const ink = '#1b1d20';
    F.panel('#c6c9cd', { finish: 'brushed' });
    F.ears([[22, y(138)], [22, y(214)], [1178, y(137)], [1178, y(213)]]);
    F.text('TA-1VP', 278, y(140), 9, ink, { bold: true });
    label(F, 'STANDBY / ON', 130, y(148), ink, 4.6); F.rocker(130, y(175), 58, 26, '#17181a');
    F.lcd(199, y(150), 210, y(198) - y(150), { bg: '#b8d94a', fg: '#1d2a0c', lines: ['In analog trim:+29dB', '▮▮▮▮▮▮▮▮▮▮▮▮▮▮▯▯▯'], size: 11 });
    F.circle(465, y(180), 26, '#17181a'); F.knob(465, y(180), 22, 'black', { a: 20, style: 'flat', scale: false });
    label(F, 'INPUT', 501, y(134), ink, 4.2); ['#2fe05a', '#2fe05a', '#2fe05a', '#ffb31f', '#ff3b30'].forEach((c, i) => F.rect(522 + i * 13, y(132), 11, 6, c));
    const group = (x, w, t, keys) => {
      F.rect(x, y(143), w, y(214) - y(143), '#141518', { r: 3 });
      keys.forEach(([col, row, txt, on]) => { const bx = x + w * (col ? 0.73 : 0.27), by = y(156 + row * 20); F.button(bx, by, Math.min(24, w * 0.42), 17, on ? '#ff8a1e' : '#eef0f2', { lit: !!on }); label(F, txt, bx, by, ink, 3.2); });
      label(F, t, x + w / 2, y(223), ink, 4);
    };
    group(523, 60, 'MASTER', [[0, 0, 'SAVE'], [1, 0, 'SETUP', 1], [0, 1, '◀'], [1, 1, '▶'], [0, 2, 'PAGE'], [1, 2, 'PRESET']]);
    group(618, 62, 'MIC MODELER', [[1, 0, 'ON', 1], [0, 1, 'SRC'], [1, 1, 'MODEL'], [0, 2, 'TUNE'], [1, 2, 'LOW CUT']]);
    group(704, 52, 'PITCH', [[1, 0, 'ON', 1], [1, 1, 'SCALE'], [1, 2, 'SPEED']]);
    group(776, 64, 'COMPRESSOR/GATE', [[0, 0, 'COMP'], [1, 0, 'ON', 1], [0, 1, 'ATK'], [1, 1, 'REL'], [0, 2, 'KNEE'], [1, 2, 'GATE']]);
    group(857, 64, 'DE-ESSER', [[1, 0, 'ON', 1], [0, 1, 'DE-ESS'], [1, 1, 'HI-PASS'], [0, 2, 'ATK'], [1, 2, 'REL']]);
    group(938, 66, 'EQ / OUTPUT', [[0, 0, 'ON', 1], [1, 0, 'ON', 1], [0, 1, 'BAND1'], [1, 1, 'DBL'], [0, 2, 'BAND2'], [1, 2, 'GAIN']]);
    label(F, '+48V', 1024, y(148), ink, 4.2); F.led(1024, y(162), '#8c1f1f', 4.6); label(F, '-20dB', 1023, y(182), ink, 4.2); F.button(1022, y(197), 15, 15, '#9da1a8');
    F.xlr(1071, y(172), 30); label(F, 'MIC IN', 1071, y(213), ink, 4.4);
  }, { find: 'tascam ta-1vp ta1vp antares auto-tune vocal processor pitch correction' });

  /* ----------------------------------------------------- power & rack parts */

  // the rest of the rack hardware is in parts.js
  const blackPanel = (F, col = '#1a1b1f') => { F.panel(col, { finish: 'matte' }); F.ears([[24, 20], [24, F.H - 20], [1176, 20], [1176, F.H - 20]]); };
  add('power-cond', 'Mains distros', 'Power conditioner 1U', 1, (F) => {
    blackPanel(F, '#17181c');
    F.circle(80, 55, 24, '#0b0b0d', { stroke: '#4a4d52', sw: 3 }); F.led(80, 55, '#3aa0ff', 6); label(F, 'ON/OFF', 80, 94, FAINT, 5);
    F.rect(150, 30, 150, 50, '#06080a', { r: 4 }); F.text('230.4 V   4.2 A', 225, 55, 8, '#7fe7ff', { font: 'mono', bold: true });
    for (let i = 0; i < 20; i++) F.led(360 + i * 17, 42, i < 14 ? '#2fe05a' : i < 17 ? '#ffc022' : '#ff3b30', 5);
    label(F, 'LINE VOLTAGE', 520, 70, FAINT, 5);
    F.circle(770, 55, 15, '#0b0b0d', { stroke: '#4a4d52', sw: 2 }); label(F, 'LIGHT', 770, 94, FAINT, 5); F.led(770, 55, '#fff2b0', 4);
    F.xlr(880, 55, 24); label(F, 'USB', 960, 94, FAINT, 5); F.rect(940, 44, 42, 22, '#3a3d44', { r: 3 });
    F.text('POWER CONDITIONER', 1090, 55, 6, WHITE, { max: 120 });
  }, { find: 'power conditioner furman surge protector' });

  /* -------------------------------------------------------------- 500 series */

  // one module slot is 1.5in wide and 3U high; u and v run 0..1 across it
  const SLOT = 1.5 / (19 / 1200);
  const SILVER = { bg: '#d6dfe8', ink: '#24427e' };
  const DARK = { bg: '#1f3148', ink: '#e8eef6' };
  const module = (F, x0, tone, num, sub, parts) => {
    const W = SLOT, H = F.H, at = (u, v) => [x0 + u * W, v * H];
    F.rect(x0 + 1, 4, W - 2, H - 8, tone.bg, { r: 2 });
    [[0.16, 0.035], [0.84, 0.965], [0.16, 0.965]].forEach(([u, v]) => { const [x, y] = at(u, v); F.circle(x, y, 5, '#3a3d44'); F.line(x - 3, y, x + 3, y, '#c9ccd1', 1.4); });
    F.text(num, x0 + W * 0.7, H * 0.055, 13, tone.ink, { bold: true });
    sub.split('|').forEach((t, i) => label(F, t, x0 + W / 2, H * (0.108 + i * 0.026), tone.ink, 5));
    parts.forEach(([kind, u, v, a, b]) => {
      const [x, y] = at(u, v);
      if (kind === 'knob') { dots(F, x, y, 21, tone.ink); F.knob(x, y, 16, a, { a: b || 0, scale: false }); }
      else if (kind === 'btn') { F.button(x, y, 15, 15, a || '#f0efe8', { round: 8 }); if (b) label(F, b, x, y + 15, tone.ink, 4.4); }
      else if (kind === 'led') F.led(x, y, a || '#ff3b30', 4);
      else if (kind === 'ladder') { F.rect(x - 6, y - 4, 12, (b || 8) * 7 + 4, '#0d0e11', { r: 2 }); for (let i = 0; i < (b || 8); i++) F.led(x, y + i * 7, i < 2 ? '#ffc022' : '#2fe05a', 2.4); }
      else if (kind === 'jack') { F.jack(x, y, 12); if (b) label(F, b, x, y + 18, tone.ink, 4.4); }
      else if (kind === 'text') label(F, a, x, y, tone.ink, b || 4.6);
      else if (kind === 'curve') { F.line(x0 + 4, y, x0 + W * 0.45, y - 8, tone.ink, 1.4); F.line(x0 + W * 0.45, y - 8, x0 + W - 4, y, tone.ink, 1.4); }
    });
  };
  const MODULES = {
    511: { name: '511 mic preamp', draw: (F, x) => module(F, x, SILVER, '511', 'MIC PRE|+SILK', [['knob', 0.34, 0.24, 'white', -30], ['text', 0.34, 0.165, 'TRIM'], ['led', 0.76, 0.215], ['knob', 0.34, 0.42, 'maroon', 40], ['text', 0.34, 0.505, 'GAIN'], ['btn', 0.76, 0.37, null, '48V'], ['ladder', 0.82, 0.45, null, 6], ['btn', 0.68, 0.535, null, 'Ø'], ['curve', 0, 0.56], ['knob', 0.34, 0.63, 'navy', -60], ['text', 0.34, 0.71, 'HPF'], ['btn', 0.76, 0.66, '#3a3d44'], ['curve', 0, 0.74], ['knob', 0.34, 0.82, 'white', 20], ['text', 0.34, 0.9, 'TEXTURE'], ['btn', 0.76, 0.87, '#3a3d44', 'SILK']]) },
    517: { name: '517 preamp / compressor', draw: (F, x) => module(F, x, SILVER, '517', 'MIC PRE+DI/COMP', [['knob', 0.32, 0.23, 'maroon', -20], ['btn', 0.76, 0.185, null, '48V'], ['btn', 0.76, 0.275, null, 'Ø'], ['curve', 0, 0.33], ['btn', 0.2, 0.38, '#f0efe8', 'IN'], ['knob', 0.62, 0.39, 'white', 45], ['text', 0.5, 0.47, 'COMPRESSOR'], ['knob', 0.32, 0.53, 'navy', -45], ['led', 0.76, 0.5], ['btn', 0.76, 0.56, null, 'SILK'], ['curve', 0, 0.6], ['knob', 0.62, 0.665, 'white', 10], ['text', 0.5, 0.74, 'VARI-PHASE'], ['knob', 0.32, 0.79, 'maroon', -70], ['btn', 0.76, 0.78, null, 'GND LIFT'], ['jack', 0.28, 0.895, null, 'THRU'], ['jack', 0.72, 0.895, null, 'INST']]) },
    535: { name: '535 diode bridge compressor', draw: (F, x) => module(F, x, DARK, '535', 'DIODE BRIDGE|COMPRESSOR', [['knob', 0.32, 0.235, 'navy', -40], ['led', 0.76, 0.215, '#2fe05a'], ['text', 0.32, 0.32, 'THRESHOLD'], ['btn', 0.76, 0.31, '#f0efe8', 'S/C HPF'], ['knob', 0.32, 0.41, 'navy', 25], ['text', 0.32, 0.49, 'RATIO'], ['btn', 0.76, 0.45, '#3a3d44', 'FAST'], ['ladder', 0.84, 0.5, null, 8], ['knob', 0.32, 0.575, 'white', -10], ['text', 0.32, 0.655, 'TIMING'], ['btn', 0.66, 0.64, null, 'LINK'], ['knob', 0.32, 0.72, 'white', 60], ['text', 0.32, 0.8, 'BLEND'], ['btn', 0.76, 0.79, '#3a3d44', 'COMP IN'], ['knob', 0.32, 0.865, 'maroon', 0]]) },
    542: { name: '542 tape emulator', draw: (F, x) => module(F, x, SILVER, '542', 'TAPE|EMULATOR', [['knob', 0.34, 0.245, 'maroon', 30], ['text', 0.34, 0.33, 'TRIM'], ['led', 0.76, 0.2], ['btn', 0.76, 0.365, '#3a3d44', 'TAPE FX'], ['ladder', 0.82, 0.42, null, 9], ['curve', 0, 0.39], ['knob', 0.34, 0.47, 'navy', -35], ['text', 0.34, 0.555, 'SATURATION'], ['btn', 0.5, 0.605, null, '15 30 IPS'], ['knob', 0.34, 0.68, 'navy', 50], ['text', 0.34, 0.76, 'BLEND'], ['btn', 0.76, 0.74, '#3a3d44', 'SILK'], ['curve', 0, 0.79], ['knob', 0.34, 0.855, 'white', -15], ['text', 0.34, 0.935, 'TEXTURE'], ['ladder', 0.82, 0.8, null, 6]]) },
    543: { name: '543 compressor', draw: (F, x) => module(F, x, SILVER, '543', 'MONO|COMPRESSOR', [['knob', 0.34, 0.195, 'black', -30], ['text', 0.34, 0.265, 'THRESHOLD'], ['btn', 0.76, 0.2, null, 'S/C HPF'], ['ladder', 0.82, 0.28, null, 8], ['knob', 0.34, 0.35, 'white', 30], ['text', 0.34, 0.43, 'RATIO'], ['btn', 0.76, 0.46, null, 'FF FB'], ['knob', 0.34, 0.51, 'white', -10], ['text', 0.34, 0.59, 'ATTACK'], ['btn', 0.76, 0.56, null, 'RMS PK'], ['knob', 0.34, 0.67, 'white', 45], ['text', 0.34, 0.745, 'RELEASE'], ['ladder', 0.82, 0.62, null, 8], ['btn', 0.66, 0.77, '#3a3d44', 'IN'], ['knob', 0.34, 0.85, 'maroon', -50], ['text', 0.34, 0.93, 'MAKE-UP']]) },
    551: { name: '551 inductor EQ', draw: (F, x) => module(F, x, DARK, '551', 'INDUCTOR|EQ', [['knob', 0.34, 0.235, 'maroon', 10], ['led', 0.76, 0.205, '#2fe05a'], ['btn', 0.76, 0.28, '#3a3d44', 'EQ IN'], ['btn', 0.2, 0.33, null, 'HF PEAK'], ['knob', 0.64, 0.39, 'navy', -30], ['knob', 0.34, 0.5, 'maroon', 25], ['btn', 0.76, 0.54, null, 'MF HI-Q'], ['curve', 0, 0.605], ['btn', 0.2, 0.63, null, 'LF PEAK'], ['knob', 0.64, 0.675, 'navy', 40], ['knob', 0.34, 0.8, 'maroon', -35], ['btn', 0.76, 0.87, '#3a3d44', 'HPF']]) },
    'el-pump': { name: 'Pump compressor (EL-P)', draw: (F, x0) => {
      const W = SLOT, H = F.H, X = (v) => x0 + v * (W / 184), Y = (v) => v * (H / 600);
      F.rect(x0 + 1, 4, W - 2, H - 8, '#101013', { r: 2 });
      F.text('PUMP', X(48), Y(18), 9, '#4db4ea', { max: W * 0.45 });
      const knob = (v, r, a) => { for (let i = 0; i <= 10; i++) { const t = ((-135 + i * 27) * Math.PI) / 180; label(F, String(i), X(77) + Math.sin(t) * (r + 9), Y(v) - Math.cos(t) * (r + 9), '#f2f3f4', 3.4); } F.knob(X(77), Y(v), r, 'black', { a, scale: false, style: 'skirt' }); };
      knob(78, 15, -60); label(F, 'IN', X(112), Y(122), '#4db4ea', 5);
      label(F, 'RATIO', X(68), Y(152), '#f2f3f4', 4.6); F.button(X(124), Y(152), 13, 13, '#f0efe8', { round: 8 });
      knob(205, 11, -30); label(F, 'ATT', X(130), Y(176), '#4db4ea', 4.6); label(F, 'mS', X(77), Y(238), '#f2f3f4', 3.6);
      F.led(X(58), Y(257), '#2fe05a', 2.6); F.led(X(84), Y(257), '#ff3b30', 2.6); F.button(X(124), Y(257), 13, 13, '#f0efe8', { round: 8 });
      knob(312, 11, 40); label(F, 'REL', X(130), Y(298), '#4db4ea', 4.6); label(F, 'Opto', X(118), Y(326), '#4db4ea', 3.6); label(F, 'Sec', X(77), Y(344), '#f2f3f4', 3.6);
      knob(412, 12, -10); label(F, 'AtMod', X(124), Y(377), '#4db4ea', 4.4);
      F.button(X(124), Y(453), 14, 14, '#f0efe8', { round: 8 }); label(F, 'BYP', X(92), Y(453), '#4db4ea', 4.6);
      knob(525, 15, 25); label(F, 'OUT', X(128), Y(479), '#4db4ea', 5);
      [112, 150, 196, 232, 270, 310, 368, 420, 482].forEach((v, i) => F.led(X(22), Y(v), i < 3 ? '#2fe05a' : i < 5 ? '#ffc022' : '#ff5a30', 2.8));
      label(F, 'GR', X(154), Y(62), '#f2f3f4', 4.6);
      [80, 118, 138, 172, 210, 250, 292, 330, 370, 408, 444, 490, 534].forEach((v, i) => F.led(X(154), Y(v), i < 6 ? '#ff3b30' : i < 9 ? '#ffc022' : '#2fe05a', 2.8));
      label(F, 'EL-P', X(148), Y(578), '#4db4ea', 5.4);
    } },
    'el-ds': { name: 'DerrEsser (EL-DS)', draw: (F, x0) => {
      const W = SLOT, H = F.H, X = (v) => x0 + v * (W / 184), Y = (v) => v * (H / 600), blue = '#4db4ea', white = '#f2f3f4';
      F.rect(x0 + 1, 4, W - 2, H - 8, '#101013', { r: 2 });
      [16, 584].forEach((v) => F.circle(X(91), Y(v), 4.5, '#3a3d44'));
      // two knobs ringed with their own figures
      const knob = (v, a, marks) => { marks.forEach(([t, u, y]) => label(F, t, X(u), Y(y), blue, 3.7)); F.knob(X(76), Y(v), 16, 'black', { a, scale: false }); };
      knob(93, -122, [['0', 41, 137], ['1', 28, 123], ['2', 22, 99], ['3', 22, 74], ['4', 37, 53], ['5', 65, 41], ['6', 96, 43], ['7', 118, 66], ['8', 128, 88], ['9', 126, 114], ['10', 104, 138]]);
      label(F, 'BAD!', X(23), Y(31), blue, 4.2); label(F, 'Thresh', X(147), Y(53), blue, 4.2); label(F, 'Byp', X(71), Y(147), blue, 4.2);
      F.led(X(22), Y(58), '#ff3b30', 2.8);
      [['1', 134, 153, '#2fe05a'], ['3', 188, 206, '#2fe05a'], ['6', 240, 258, '#2fe05a'], ['9', 294, 310, '#ffd022'], ['12', 345, 362, '#ffd022'], ['16', 396, 414, '#ff7a22'], ['20', 450, 468, '#ff3b30']]
        .forEach(([t, v, led, c]) => { label(F, t, X(22), Y(v), blue, 3.7); F.led(X(22), Y(led), c, 2.8); });
      F.circle(X(72), Y(181), 7.6, '#c9ccd1'); F.circle(X(72), Y(181), 5.4, '#0b0b0d');
      [237, 340, 412].forEach((v) => F.button(X(72), Y(v), 13, 13, '#f0efe8', { round: 8 }));
      [['IN (In)', 135, 174], ['BYP (Out)', 135, 190], ['HF', 133, 232], ['LIMITER', 134, 249], ['LISTEN', 134, 331], ['(All LEDs On)', 134, 348], ['HP (Out)', 138, 403], ['LP (In)', 136, 420]]
        .forEach(([t, u, v]) => label(F, t, X(u), Y(v), blue, 3.7));
      F.text('DerrEsser', X(111), Y(293), 8.4, white, { italic: true, max: W * 0.74 });
      F.rect(X(40), Y(308), W * 0.73, Y(3), white);
      F.line(X(72), Y(362), X(72), Y(388), blue, 2.2); F.line(X(66), Y(380), X(72), Y(388), blue, 2.2); F.line(X(78), Y(380), X(72), Y(388), blue, 2.2);
      label(F, 'FREQ', X(153), Y(461), blue, 4.2);
      knob(515, 128, [['830', 37, 551], ['1K', 27, 532], ['1.5', 21, 503], ['2K', 26, 483], ['3K', 50, 466], ['5K', 77, 460], ['6K', 105, 462], ['7K', 127, 484], ['8K', 136, 511], ['10K', 137, 533]]);
      label(F, 'Hz', X(77), Y(560), blue, 4.2);
      label(F, 'EL-DS', X(147), Y(580), white, 4.8);
    } },
    blank: { name: 'Blank plate', draw: (F, x) => { F.rect(x + 1, 4, SLOT - 2, F.H - 8, '#26282e', { r: 2 }); [[0.5, 0.035], [0.5, 0.965]].forEach(([u, v]) => F.circle(x + u * SLOT, v * F.H, 5, '#9ea3aa')); } },
    empty: { name: 'Empty slot', draw: (F, x) => { F.rect(x + SLOT / 2 - 6, F.H * 0.2, 12, F.H * 0.6, '#2b59b8', { r: 3 }); for (let i = 0; i < 14; i++) F.rect(x + SLOT / 2 - 3, F.H * 0.22 + i * F.H * 0.04, 6, 4, '#d9b24a'); } },
  };
  const R10_DEFAULT = ['511', '511', '517', '517', '535', '535', '542', '543', '551', '551'];
  const r10 = (slots) => (F) => {
    F.panel('#cfd6de', { finish: 'satin' });
    F.ears([[22, 18], [22, F.H - 18], [1178, 18], [1178, F.H - 18]]);
    const x0 = 62;
    F.rect(x0 - 4, 2, SLOT * 10 + 8, F.H - 4, '#0b0c0f');
    for (let i = 0; i < 10; i++) (MODULES[slots[i]] || MODULES.empty).draw(F, x0 + i * SLOT);
    const px = x0 + SLOT * 10 + 62;
    F.text('R10', px, 44, 17, '#1d2733', { bold: true }); label(F, 'TEN SPACE', px, 66, '#1d2733', 5); label(F, '500 SERIES RACK', px, 76, '#1d2733', 5);
    label(F, 'CURRENT', px, 110, '#1d2733', 4.6); ['2400', '2000', '1600', '1200', '800', '400'].forEach((t, i) => { F.led(px - 20, 128 + i * 17, i ? '#2fe05a' : '#ff3b30', 4); label(F, t + 'mA', px + 14, 128 + i * 17, '#1d2733', 4.4); });
    F.circle(px, F.H - 54, 17, '#17181b', { stroke: '#8d9299', sw: 3 }); F.led(px, F.H - 82, '#2fe05a', 4.5); label(F, 'POWER', px, F.H - 26, '#1d2733', 5);
  };
  add('r10', '500 series', 'R10 rack, 10 modules', 3, r10(R10_DEFAULT), { find: 'rupert neve designs r10 500 series lunchbox 511 517 535 542 543 551 empirical labs pump el-p derresser de-esser el-ds' });
  const R10 = LIST[LIST.length - 1];
  R10.slots = R10_DEFAULT;
  // "r10:511.511.blank..." is the ten slot rack with those modules in it, and
  // "io-sdrack~p.p.d..." a desk rack with those option cards (see io.js)
  const byId = (id) => {
    const t = String(id).indexOf('~');
    if (t > 0) {
      const u = LIST.find((x) => x.id === String(id).slice(0, t));
      return u && u.config ? u.config.unit(String(id)) : u;
    }
    const [base, mods] = String(id).split(':');
    const u = LIST.find((x) => x.id === base);
    if (!u || mods === undefined || !u.slots) return u;
    const slots = mods.split('.').concat(new Array(10).fill('empty')).slice(0, 10);
    return { ...u, id, slots, draw: (p) => r10(slots)(frame(p, 1200), p) };
  };

  SP.rackUnits = { LIST, GROUPS, MODULES, UPX, frame, byId, add };
})();
