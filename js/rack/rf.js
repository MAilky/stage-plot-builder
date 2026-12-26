/*
 * More radio mics, in-ear transmitters and antenna kit for the rack builder:
 * Shure, Sennheiser and Wisycom models, laid out from the way their front
 * panels are arranged. Model names only, no maker names or logos; the `find`
 * words let a search for a maker or a type find them. Coordinates are pixels
 * across a 1200px panel, as in units.js (half racks are 1200 x 221).
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const add = SP.rackUnits.add;
  const RF = 'Radio & in-ears';
  const WHITE = '#eef0ee';
  const FAINT = 'rgba(232,234,232,0.72)';
  const HALF = { half: true, ref: 2400 };
  const opt = (find, o = {}) => ({ find, ...o });

  const label = (F, s, x, y, col = FAINT, size = 6.5) => F.text(s, x, y, size, col);
  const face = (F, col = '#141518', finish = 'satin') => { F.panel(col, { finish }); F.ears(); };
  const round = (F, x, y, r, col = '#0e0f12') => F.circle(x, y, r, col, { stroke: '#5a5e65', sw: r * 0.14 });
  const power = (F, x, y, r, col = '#e8eaee') => {
    round(F, x, y, r);
    F.circle(x, y, r * 0.44, null, { stroke: col, sw: r * 0.13 });
    F.line(x, y - r * 0.64, x, y - r * 0.12, col, r * 0.14);
  };
  const knob = (F, x, y, r, kind = 'black', a = 0) => {
    F.circle(x, y, r * 1.1, '#07080a', { stroke: '#3a3c42', sw: r * 0.09 });
    F.knob(x, y, r * 0.9, kind, { a, scale: false, style: 'metal' });
  };
  const btn = (F, x, y, w, h, text, size = 5, col = '#282a30') => {
    F.button(x, y, w, h, col);
    if (text) F.text(text, x, y, size, WHITE, { max: w * 0.92 });
  };
  const bnc = (F, x, y, r) => {
    F.circle(x, y, r, '#b9bdc3', { stroke: '#4a4d52', sw: r * 0.12 });
    F.circle(x, y, r * 0.62, '#2a2c31');
    F.circle(x, y, r * 0.3, '#cfd2d7');
    F.circle(x, y, r * 0.12, '#111214');
    [-1, 1].forEach((s) => F.rect(x + s * r - 3, y - 4, 6, 8, '#d8dbe0', { r: 2 }));
  };
  // a screen with a soft glare
  const glass = (F, x, y, w, h, bg, o = {}) => F.rect(x, y, w, h, bg, { r: o.r || 4, stroke: o.stroke || 'rgba(255,255,255,0.2)', sw: o.sw || 1.6 });
  const bars = (F, x, y, n, step, w, h, lit, on, off) => { for (let i = 0; i < n; i++) F.rect(x + i * step, y, w, h, i < lit ? on : off); };
  const rising = (F, x, y, n, step, w, h, fg) => { for (let i = 0; i < n; i++) F.rect(x + i * step, y - (i + 1) * h, w, (i + 1) * h, fg); };
  const battery = (F, x, y, w, h, t, fg, size) => {
    F.rect(x, y, w, h, null, { r: 3, stroke: fg, sw: 2 });
    F.rect(x + w, y + h * 0.28, w * 0.08, h * 0.44, fg);
    F.text(t, x + w / 2, y + h / 2, size, fg, { bold: true });
  };

  /* ------------------------------------------------------------- receivers */

  // one channel on a small receiver's screen
  const chan = (F, x, y, w, h, o) => {
    const fg = o.fg || '#eef4ff';
    F.rect(x + 6, y + 6, h * 0.22, h * 0.22, fg, { r: 2 });
    F.text(String(o.n), x + 6 + h * 0.11, y + 6 + h * 0.115, h * 0.15, o.bg);
    F.text(o.gc, x + h * 0.34, y + h * 0.11, h * 0.1, fg, { align: 'left' });
    F.text(o.f, x + h * 0.34, y + h * 0.25, h * 0.1, fg, { align: 'left' });
    F.text(o.name, x + 8, y + h * 0.5, h * 0.2, fg, { align: 'left', max: w - 16 });
    rising(F, x + 8, y + h * 0.92, 6, w * 0.045, w * 0.028, h * 0.04, fg);
    battery(F, x + w * 0.55, y + h * 0.72, w * 0.32, h * 0.2, o.batt || '8:55', fg, h * 0.12);
  };

  const slx = (model, chans) => (F) => {
    face(F, '#131417');
    F.text(model, 200, 40, 30, WHITE);
    F.led(74, 98, '#ff2a2a', 9); F.text('IR', 74, 134, 20, WHITE);
    F.rect(46, 152, 60, 30, '#4d0b0b', { r: 8 });
    glass(F, 162, 70, 408, 134, '#1d2b80');
    if (chans === 2) {
      chan(F, 166, 72, 198, 130, { n: 1, gc: 'G:03 Ch:49', f: '560.525MHz', name: 'Vocal 1', bg: '#1d2b80' });
      chan(F, 370, 72, 198, 130, { n: 2, gc: 'G:03 Ch:50', f: '561.150MHz', name: 'Vocal 2', bg: '#1d2b80', batt: '8:04' });
      F.line(367, 78, 367, 196, 'rgba(238,244,255,0.5)', 2);
    } else chan(F, 230, 72, 270, 130, { n: 1, gc: 'G:03 Ch:49', f: '560.525MHz', name: 'Lead Vox', bg: '#1d2b80' });
    F.line(604, 8, 604, 213, 'rgba(255,255,255,0.14)', 2);
    btn(F, 700, 102, 72, 36, 'exit', 17); btn(F, 700, 176, 72, 36, 'sync', 17);
    F.text('push', 776, 142, 19, WHITE); F.line(806, 142, 824, 142, WHITE, 3);
    knob(F, 892, 140, 56, 'grey');
    power(F, 1095, 140, 36);
    label(F, '470-608 MHz', 1070, 38, FAINT, 18);
  };
  add('rx-slxd4dp', RF, 'SLXD4D+ receiver (2 channel, half rack)', 1, slx('SLXD4D+', 2), opt('shure slx-d slxd4d plus dual digital radio mic receiver', HALF));
  add('rx-slxd4', RF, 'SLXD4 receiver (half rack)', 1, slx('SLXD4', 1), opt('shure slx-d slxd4 digital radio mic receiver', HALF));

  add('rx-slxd4qp', RF, 'SLXD4Q+ receiver (4 channel)', 1, (F) => {
    face(F, '#131417');
    F.text('SLXD4Q+', 150, 24, 15, WHITE);
    F.led(62, 58, '#ff2a2a', 4.5); label(F, 'IR', 62, 80, WHITE, 6);
    [0, 1].forEach((k) => {
      const x = 98 + k * 500;
      glass(F, x, 40, 236, 62, '#1d2b80');
      [0, 1].forEach((j) => {
        const n = k * 2 + j + 1, cx = x + 6 + j * 116;
        F.rect(cx, 45, 14, 14, '#eef4ff', { r: 2 }); F.text(String(n), cx + 7, 52, 8, '#1d2b80');
        F.text((560.525 + (n - 1) * 0.625).toFixed(3), cx + 18, 52, 7, '#eef4ff', { align: 'left', font: 'mono' });
        F.text(['Vox 1', 'Vox 2', 'Gtr', 'Bass'][n - 1], cx + 2, 74, 9.5, '#eef4ff', { align: 'left' });
        rising(F, cx + 2, 97, 5, 8, 5, 2.4, '#eef4ff');
        battery(F, cx + 60, 85, 34, 12, '8:' + (55 - n * 9), '#eef4ff', 5.4);
      });
      F.line(x + 118, 44, x + 118, 98, 'rgba(238,244,255,0.45)', 1.4);
      btn(F, x + 272, 50, 40, 20, 'exit', 6); btn(F, x + 272, 82, 40, 20, 'sync', 6);
      knob(F, x + 342, 60, 25, 'grey');
      label(F, 'push', x + 342, 99, FAINT, 5.5);
    });
    power(F, 1116, 56, 20);
  }, opt('shure slx-d slxd4q plus quad digital radio mic receiver'));

  add('rx-qlxd4', RF, 'QLXD4 receiver (half rack)', 1, (F) => {
    face(F, '#17181c');
    F.text('QLXD4', 150, 44, 30, WHITE);
    label(F, 'DIGITAL WIRELESS', 150, 76, FAINT, 13);
    F.rect(94, 118, 112, 50, '#3a0a0a', { r: 8 }); label(F, 'IR SYNC', 150, 190, FAINT, 13);
    glass(F, 288, 28, 476, 165, '#c3d8e4', { stroke: '#07080a', sw: 8 });
    const ink = '#0d1a24';
    F.text('G50  CH 01', 306, 54, 20, ink, { align: 'left', font: 'mono' });
    F.text('470.500 MHz', 306, 98, 28, ink, { align: 'left', font: 'mono' });
    F.text('LEAD VOX', 306, 152, 34, ink, { align: 'left' });
    bars(F, 600, 46, 16, 9, 6, 24, 10, ink, '#93a9b8');
    bars(F, 600, 82, 16, 9, 6, 24, 7, ink, '#93a9b8');
    battery(F, 636, 140, 92, 32, '7:40', ink, 18);
    [['menu', 826, 58], ['enter', 826, 152], ['▲', 920, 58], ['▼', 920, 152]].forEach(([t, x, y]) => btn(F, x, y, 70, 42, t, 16));
    knob(F, 1030, 106, 38);
    power(F, 1128, 106, 30);
  }, opt('shure qlx-d qlxd4 digital radio mic receiver', HALF));

  add('rx-blx4r', RF, 'BLX4R receiver (half rack)', 1, (F) => {
    face(F, '#101113');
    F.text('BLX4R', 150, 58, 30, WHITE);
    label(F, 'WIRELESS RECEIVER', 150, 92, FAINT, 12);
    knob(F, 100, 160, 30, 'black', -40); label(F, 'volume', 190, 164, FAINT, 14);
    glass(F, 386, 52, 330, 118, '#9fd07f', { stroke: '#060607', sw: 8 });
    const ink = '#10240c';
    F.text('GROUP 4   CH 7', 404, 78, 18, ink, { align: 'left', font: 'mono' });
    F.text('598.200', 404, 130, 38, ink, { align: 'left', font: 'mono' });
    rising(F, 626, 152, 5, 14, 10, 9, ink);
    F.led(776, 62, '#2fe05a', 8); label(F, 'ready', 776, 92, FAINT, 12);
    btn(F, 862, 110, 66, 44, '', 0); label(F, 'group', 862, 150, WHITE, 14);
    btn(F, 958, 110, 66, 44, '', 0); label(F, 'channel', 958, 150, WHITE, 14);
    power(F, 1090, 108, 32);
  }, opt('shure blx4r radio mic receiver', HALF));

  const bigChannel = (F, x, name, freq, o = {}) => {
    glass(F, x, 12, 205, 86, '#0a1520');
    ['RF', 'AF'].forEach((t, k) => {
      label(F, t, x + 16 + k * 24, 22, '#9fd4ff', 4.6);
      for (let i = 0; i < 12; i++) F.rect(x + 10 + k * 24, 88 - i * 5, 12, 3.4, i < 8 - k * 3 ? '#dceeff' : '#1b2f42');
    });
    F.text(name, x + 62, 32, 9, '#eef6ff', { align: 'left' });
    F.text(freq, x + 62, 54, 10, '#eef6ff', { align: 'left', font: 'mono' });
    label(F, 'MHz', x + 186, 55, '#9fd4ff', 5);
    battery(F, x + 148, 74, 42, 16, o.batt || '5:30', '#cfe7ff', 6);
  };
  add('rx-em6000', RF, 'EM 6000 receiver (2 channel)', 1, (F) => {
    face(F, '#121316');
    F.handle(40, 14, 96); F.handle(1160, 14, 96);
    F.jack(96, 46, 14); label(F, 'PHONES', 96, 90, FAINT, 5);
    knob(F, 162, 50, 17, 'black', -50); label(F, 'VOLUME', 162, 90, FAINT, 5);
    F.led(222, 72, '#2fe05a', 4); label(F, 'SYNC', 222, 92, FAINT, 5);
    [[255, 'SKM 6000', '510.000', 520], [662, 'SK 6000', '550.000', 926]].forEach(([x, n, f, kx], k) => {
      bigChannel(F, x, n, f, { batt: k ? '6:30' : '5:30' });
      knob(F, kx, 52, 25);
      [['ESC', 36, 46], ['SAVE', 36, 80], ['SYNC', 78, 46], ['♫', 78, 80]].forEach(([t, y, dx]) => { round(F, kx + dx, y, 13); label(F, t, kx + dx, y, WHITE, 4.6); });
    });
    power(F, 1100, 52, 17);
    label(F, 'DIGITAL 6000', 1092, 94, FAINT, 5);
  }, opt('sennheiser digital 6000 em6000 dual radio mic receiver'));

  add('rx-em9046', RF, 'EM 9046 receiver (8 channel)', 1, (F) => {
    face(F, '#2a2c31');
    F.handle(40, 14, 96); F.handle(1160, 14, 96);
    F.text('EM 9046', 140, 46, 14, WHITE); label(F, 'DIGITAL 9000', 140, 68, FAINT, 5.4);
    glass(F, 236, 10, 600, 92, '#05080d');
    for (let i = 0; i < 8; i++) {
      const x = 244 + i * 74;
      F.text('CH ' + (i + 1), x + 30, 22, 6.2, '#bfe6ff');
      for (let j = 0; j < 9; j++) {
        F.rect(x + 14, 78 - j * 5.4, 14, 3.6, j < 7 - (i % 3) ? '#35d06a' : '#10301c');
        F.rect(x + 34, 78 - j * 5.4, 14, 3.6, j < 3 + (i % 4) ? '#3aa0ff' : '#0f2236');
      }
      F.text((614.2 + i * 1.375).toFixed(3), x + 30, 93, 5.6, '#eef6ff', { font: 'mono' });
    }
    knob(F, 892, 55, 26, 'silver', 20);
    [['ESC', 950, 36], ['SET', 950, 76], ['SCAN', 996, 36], ['SYNC', 996, 76]].forEach(([t, x, y]) => btn(F, x, y, 38, 22, t, 5));
    F.jack(1055, 44, 13); knob(F, 1055, 82, 11, 'black', -30);
    power(F, 1112, 55, 17);
  }, opt('sennheiser digital 9000 em9046 radio mic receiver'));

  const ewdx = (dual) => (F) => {
    face(F, '#121316');
    F.rect(34, 8, 248, 205, '#c9ccd1', { r: 8 });
    F.jack(92, 120, 22); knob(F, 196, 120, 34, 'black', -30); label(F, 'headphones', 140, 192, '#23262c', 13);
    F.led(318, 86, '#ff3b30', 8); F.led(318, 148, '#ff3b30', 8); label(F, '1', 318, 116, FAINT, 12); label(F, '2', 318, 178, FAINT, 12);
    glass(F, 358, 34, 476, 156, '#04060a', { sw: 3 });
    (dual ? ['EW-DX 1', 'EW-DX 2'] : ['EW-D CH 1']).forEach((t, k) => {
      const x = 372 + k * 236;
      F.text(t, x, 62, 20, '#eef4ff', { align: 'left' });
      F.text((606.2 + k * 0.75).toFixed(3) + ' MHz', x, 100, 22, '#eef4ff', { align: 'left', font: 'mono' });
      bars(F, x, 126, dual ? 14 : 28, 15, 11, 17, dual ? 9 - k * 2 : 19, '#ffffff', '#2a3140');
      bars(F, x, 154, dual ? 14 : 28, 15, 11, 17, dual ? 6 + k : 13, '#9fd4ff', '#1d2a3b');
    });
    if (dual) F.line(600, 44, 600, 180, 'rgba(238,244,255,0.35)', 2);
    [[876, 72], [876, 150], [940, 72], [940, 150]].forEach(([x, y]) => btn(F, x, y, 42, 40, '', 0));
    knob(F, 1030, 110, 36);
    power(F, 1132, 110, 28);
  };
  add('rx-emdx2', RF, 'EW-DX EM 2 receiver (2 channel, half rack)', 1, ewdx(true), opt('sennheiser ew-dx em2 dante dual digital radio mic receiver', HALF));
  add('rx-ewdem', RF, 'EW-D EM receiver (half rack)', 1, ewdx(false), opt('sennheiser ew-d em digital radio mic receiver', HALF));

  // the 2000 series: orange screens and a ringed rotary for each channel
  const twoK = (model, tx) => (F) => {
    face(F, '#161719');
    F.handle(34, 16, 94, { col: 'black' }); F.handle(1166, 16, 94, { col: 'black' });
    [0, 552].forEach((dx, k) => {
      F.jack(82 + dx, 52, 14); label(F, 'PHONES', 82 + dx, 90, FAINT, 4.6); knob(F, 130 + dx, 52, 11, 'black', -30);
      F.led(174 + dx, 40, '#2fe05a', 4); F.led(174 + dx, 70, '#ff3b30', 4);
      label(F, tx ? 'RF' : 'SQ', 174 + dx, 92, FAINT, 4.4);
      glass(F, 208 + dx, 14, 190, 84, '#f0861e', { stroke: '#060606', sw: 5 });
      const ink = '#1b0c00';
      F.text(tx ? 'MIX ' + (k + 1) : ['VOCAL', 'GUITAR'][k], 220 + dx, 32, 9.5, ink, { align: 'left' });
      F.text((510.2 + k * 1.1).toFixed(3) + ' MHz', 220 + dx, 56, 10.5, ink, { align: 'left', font: 'mono' });
      bars(F, 222 + dx, 72, 18, 9, 6, 14, 12 - k * 2, ink, '#c56b14');
      F.circle(462 + dx, 54, 31, '#2a86a5'); knob(F, 462 + dx, 54, 23);
      F.circle(524 + dx, 54, 17, '#c0282d', { stroke: '#2b0b0d', sw: 3 });
    });
    label(F, tx ? 'STEREO TRANSMITTER ' + model : 'DIVERSITY RECEIVER ' + model, 600, 105, FAINT, 4.6);
  };
  add('iem-sr2050', RF, 'SR 2050 IEM transmitter (2 mixes)', 1, twoK('SR 2050 IEM', true), opt('sennheiser 2000 series sr2050 in ear monitor transmitter iem'));
  add('rx-em2050', RF, 'EM 2050 receiver (2 channel)', 1, twoK('EM 2050', false), opt('sennheiser 2000 series em2050 dual radio mic receiver'));

  // Wisycom receivers: an LED ladder for each antenna, a small screen and rotary per channel
  const mrk = (model, oled) => (F) => {
    face(F, '#151619');
    F.jack(68, 50, 13); knob(F, 124, 50, 15, 'black', -40); label(F, 'PHONES', 96, 90, FAINT, 5);
    btn(F, 184, 36, 30, 18, '', 0); label(F, 'MON 1', 184, 53, FAINT, 4.2);
    btn(F, 184, 72, 30, 18, '', 0); label(F, 'MON 2', 184, 89, FAINT, 4.2);
    F.led(216, 54, '#5c1414', 3.6); label(F, 'CLIP', 216, 68, FAINT, 4);
    [242, 664].forEach((x0, k) => {
      btn(F, x0 + 10, 36, 28, 24, '', 0); F.circle(x0 + 10, 36, 6, '#3a0f0f'); label(F, 'BOOST', x0 + 10, 56, FAINT, 3.8);
      label(F, 'A', x0 + 44, 101, FAINT, 4); label(F, 'B', x0 + 60, 101, FAINT, 4);
      for (let i = 0; i < 8; i++) { F.led(x0 + 44, 88 - i * 10.5, i < 6 - k ? '#2fe05a' : '#173d1f', 3); F.led(x0 + 60, 88 - i * 10.5, i < 4 + k ? '#2fe05a' : '#173d1f', 3); }
      glass(F, x0 + 76, 12, 190, 66, '#040506');
      F.text('RX' + (k + 1) + '  ' + (k ? 'GTR' : 'VOX'), x0 + 86, 27, 8, oled, { align: 'left' });
      F.text((518.15 + k * 2.4).toFixed(3) + ' MHz', x0 + 86, 46, 10.5, oled, { align: 'left', font: 'mono' });
      bars(F, x0 + 86, 61, 20, 8.6, 6, 10, 13 - k * 3, oled, '#2a2d33');
      ['SYNC', 'SCAN', 'AUDIO', 'CH/GR'].forEach((t, i) => { btn(F, x0 + 92 + i * 50, 89, 34, 13, '', 0); label(F, t, x0 + 92 + i * 50, 104, FAINT, 3.8); });
      knob(F, x0 + 310, 48, 22); F.led(x0 + 310, 89, '#3aa0ff', 3.6);
    });
    F.rocker(1108, 52, 22, 42, '#101114');
    F.text(model, 1108, 94, 6.4, WHITE);
  };
  add('rx-mrk980', RF, 'MRK980 receiver (2 channel)', 1, mrk('MRK980', '#f2f6ff'), opt('wisycom mrk980 dual diversity radio mic receiver'));
  add('rx-mrk960', RF, 'MRK960 receiver (2 channel)', 1, mrk('MRK960', '#ffd83a'), opt('wisycom mrk960 dual diversity radio mic receiver'));

  /* ------------------------------------------------------- in-ear transmitters */

  add('iem-p9t', RF, 'PSM 900 P9T transmitter (half rack)', 1, (F) => {
    face(F, '#101214');
    F.text('P9T', 112, 44, 28, WHITE); label(F, 'PSM 900', 112, 78, FAINT, 14);
    F.jack(76, 148, 22); knob(F, 168, 148, 26, 'black', -30); label(F, 'PHONES', 122, 196, FAINT, 12);
    glass(F, 262, 42, 384, 146, '#a8d18b', { stroke: '#060607', sw: 8 });
    const ink = '#0f220b';
    F.text('G6E   CH 04', 280, 68, 18, ink, { align: 'left', font: 'mono' });
    F.text('482.300 MHz', 280, 108, 30, ink, { align: 'left', font: 'mono' });
    ['L', 'R'].forEach((t, k) => { F.text(t, 288, 145 + k * 26, 15, ink); bars(F, 304, 136 + k * 26, 25, 13, 9, 18, 17 - k * 2, ink, '#7ea26a'); });
    [['menu', 716, 70], ['exit', 716, 152], ['enter', 830, 70], ['sync', 830, 152]].forEach(([t, x, y]) => btn(F, x, y, 76, 40, t, 15));
    knob(F, 950, 106, 38, 'black', 20); label(F, 'input', 950, 170, FAINT, 14);
    power(F, 1096, 108, 30);
  }, opt('shure psm 900 p9t in ear monitor transmitter iem', HALF));

  add('iem-p3t', RF, 'PSM 300 P3T transmitter (half rack)', 1, (F) => {
    face(F, '#1a1b1f');
    F.text('PSM300 Transmitter P3T', 70, 36, 22, WHITE, { align: 'left' });
    label(F, 'input', 92, 76, WHITE, 16);
    knob(F, 92, 142, 36, 'grey', -20);
    for (let i = 0; i < 9; i++) { const a = ((-135 + i * 33.75) * Math.PI) / 180; F.circle(92 + Math.sin(a) * 52, 142 - Math.cos(a) * 52, 3, FAINT); }
    label(F, 'sync', 236, 76, WHITE, 16); round(F, 236, 134, 24);
    glass(F, 340, 72, 346, 124, '#cbd2c2', { stroke: '#060607', sw: 8 });
    const ink = '#121411';
    F.text('stereo / mx          line', 513, 92, 15, ink, { font: 'mono' });
    F.text('group 01  ch 02  0dB', 513, 120, 16, ink, { font: 'mono' });
    ['L', 'R'].forEach((t, k) => { F.text(t, 358, 150 + k * 24, 15, ink); bars(F, 376, 141 + k * 24, 29, 10, 7, 17, 20 - k * 2, ink, '#9aa290'); });
    label(F, 'group', 864, 76, WHITE, 15); round(F, 864, 136, 25);
    label(F, 'channel', 960, 76, WHITE, 15); round(F, 960, 136, 25);
    label(F, 'power', 1086, 76, WHITE, 16); power(F, 1086, 138, 36);
  }, opt('shure psm 300 p3t in ear monitor transmitter iem', HALF));

  add('iem-adtd', RF, 'ADTD transmitter (2 mixes)', 1, (F) => {
    face(F, '#141518');
    F.circle(70, 66, 16, '#0b0b0d', { stroke: '#4a4d52', sw: 2 }); F.led(70, 66, '#ff3b30', 4.5); label(F, 'POWER', 70, 92, FAINT, 4.6);
    F.text('ADTD', 185, 46, 16, WHITE); label(F, 'DUAL IEM TRANSMITTER', 185, 68, FAINT, 5);
    [0, 1].forEach((k) => {
      const x = 300 + k * 390;
      glass(F, x, 14, 240, 82, '#06080c');
      F.text('MIX ' + (k + 1) + '  STEREO', x + 12, 32, 9, '#eef4ff', { align: 'left' });
      F.text((520.5 + k * 1.25).toFixed(3) + ' MHz', x + 12, 55, 12, '#eef4ff', { align: 'left', font: 'mono' });
      bars(F, x + 12, 70, 20, 11, 8, 6, 14, '#35d06a', '#163322');
      bars(F, x + 12, 82, 20, 11, 8, 6, 12, '#35d06a', '#163322');
      knob(F, x + 274, 54, 22, 'black', -30 + k * 40);
      btn(F, x + 318, 36, 24, 16, '', 0); btn(F, x + 318, 74, 24, 16, '', 0);
    });
    F.jack(1110, 40, 11); knob(F, 1110, 78, 11); label(F, 'PHONES', 1110, 14, FAINT, 4.4);
  }, opt('shure axient digital psm adtd dual in ear monitor transmitter iem'));

  add('tx-mtk982', RF, 'MTK982 IEM transmitter (2 mixes)', 1, (F) => {
    face(F, '#141518');
    [0, 1].forEach((k) => {
      const x = 66 + k * 500;
      glass(F, x, 14, 262, 82, '#040506');
      F.text('TX' + (k + 1) + '  ' + (k ? 'BAND' : 'MD') + '  STEREO', x + 12, 32, 9, '#f4f7ff', { align: 'left' });
      F.text((566.1 + k * 1.3).toFixed(3) + ' MHz', x + 12, 56, 13, '#f4f7ff', { align: 'left', font: 'mono' });
      bars(F, x + 12, 70, 28, 8.6, 6, 6, 19, '#f4f7ff', '#2b2e35'); bars(F, x + 12, 82, 28, 8.6, 6, 6, 17, '#f4f7ff', '#2b2e35');
      btn(F, x + 292, 34, 26, 18, '', 0); btn(F, x + 292, 76, 26, 18, '', 0);
      knob(F, x + 346, 54, 23);
    });
    F.text('MTK982', 1085, 30, 9, WHITE);
    F.jack(1068, 74, 13); knob(F, 1118, 74, 12, 'black', -40);
  }, opt('wisycom mtk982 dual wideband in ear monitor transmitter iem'));

  add('tx-mtk952', RF, 'MTK952 transmitter (2 channel)', 1, (F) => {
    face(F, '#17181b');
    F.text('MTK952', 120, 42, 14, WHITE); label(F, 'DUAL UHF TRANSMITTER', 120, 66, FAINT, 5);
    [0, 1].forEach((k) => {
      const x = 270 + k * 390;
      glass(F, x, 16, 210, 78, '#050608');
      F.text('TX' + (k + 1), x + 12, 34, 9, '#ffd83a', { align: 'left' });
      F.text((524.8 + k * 0.9).toFixed(3) + ' MHz', x + 12, 58, 12, '#ffd83a', { align: 'left', font: 'mono' });
      bars(F, x + 12, 74, 22, 8.6, 6, 8, 14, '#ffd83a', '#38321a');
      btn(F, x + 236, 34, 28, 18, '', 0); btn(F, x + 236, 74, 28, 18, '', 0);
      knob(F, x + 296, 54, 22);
    });
    F.rocker(1110, 55, 22, 42, '#101114');
  }, opt('wisycom mtk952 dual uhf transmitter iem ifb'));

  /* ----------------------------------------------- antennas, combiners, chargers */

  add('ua844', RF, 'UA844+SWB antenna distribution (4 way)', 1, (F) => {
    face(F, '#121214');
    [72, 1128].forEach((x) => F.circle(x, 56, 21, '#050506', { stroke: '#50535a', sw: 3 }));
    F.text('UA844+SWB', 178, 42, 17, WHITE, { align: 'left' });
    F.text('470-952 MHz', 178, 70, 6, FAINT, { align: 'left' });
    F.text('Antenna / Power Distribution System', 178, 85, 6, FAINT, { align: 'left' });
    label(F, 'power', 982, 40, WHITE, 7); F.led(982, 66, '#38e064', 6);
    F.rocker(1054, 55, 30, 56, '#0d0e10');
  }, opt('shure ua844 swb antenna distribution system'));

  add('axt630', RF, 'AXT630 antenna distribution (4 way)', 1, (F) => {
    face(F, '#16171b');
    F.text('AXT630', 160, 46, 16, WHITE); label(F, 'ANTENNA DISTRIBUTION', 160, 68, FAINT, 5);
    label(F, 'RF OUTPUTS', 640, 24, FAINT, 5.6);
    for (let i = 0; i < 4; i++) { const x = 520 + i * 80; F.led(x, 52, '#2fe05a', 5.4); label(F, String(i + 1), x, 76, WHITE, 6); }
    label(F, 'CASCADE', 900, 24, FAINT, 5); F.led(900, 52, '#3aa0ff', 5);
    power(F, 1090, 55, 18);
  }, opt('shure axt630 antenna distribution system'));

  add('pa421b', RF, 'PA421B antenna combiner (4 way)', 1, (F) => {
    face(F, '#141518');
    F.text('PA421B', 122, 28, 11, WHITE); label(F, 'ACTIVE COMBINER', 318, 22, FAINT, 5.6);
    bnc(F, 162, 70, 22); label(F, 'ANT OUT', 162, 100, FAINT, 4.6);
    label(F, 'INPUT SIGNAL', 252, 46, FAINT, 4.4);
    [0, 1, 2, 3].forEach((i) => F.led(228 + i * 16, 62, '#2fe05a', 3.4));
    label(F, 'DC OUTPUT', 252, 82, FAINT, 4.4);
    for (let i = 0; i < 16; i++) F.rect(322 + i * 16.5, 36, 9, 64, '#050506', { r: 4 });
    bnc(F, 664, 72, 20); bnc(F, 732, 72, 20); label(F, 'EXPANSION PORT', 698, 100, FAINT, 4.4);
    F.line(752, 72, 880, 72, 'rgba(232,234,232,0.4)', 1.4);
    bnc(F, 900, 72, 20); label(F, '4 IN', 900, 34, FAINT, 4.8);
    F.led(986, 62, '#38e064', 4.6); label(F, 'POWER', 986, 82, FAINT, 4.4);
    F.rocker(1044, 58, 28, 52, '#0d0e10');
  }, opt('shure pa421b iem antenna combiner 4 into 1'));

  add('ad600', RF, 'AD600 spectrum manager', 1, (F) => {
    face(F, '#131417');
    F.text('AD600', 156, 46, 16, WHITE); label(F, 'DIGITAL SPECTRUM MANAGER', 156, 68, FAINT, 4.6);
    glass(F, 320, 10, 520, 92, '#05070b');
    for (let i = 0; i < 126; i++) { const h = 6 + ((i * 53) % 29) + (i % 31 === 7 ? 36 : 0) + (i % 47 === 13 ? 24 : 0); F.rect(326 + i * 4, 96 - h, 3, h, h > 46 ? '#ff5d2a' : h > 26 ? '#ffc022' : '#2fd0ff'); }
    F.line(326, 52, 832, 52, 'rgba(255,80,60,0.75)', 1.2);
    label(F, '470 - 1000 MHz', 400, 22, '#9fd4ff', 5.4);
    knob(F, 902, 55, 26, 'black', -10);
    [['SCAN', 974, 34], ['MENU', 974, 76], ['ENTER', 1030, 34], ['EXIT', 1030, 76]].forEach(([t, x, y]) => btn(F, x, y, 44, 22, t, 5));
    power(F, 1118, 55, 18);
  }, opt('shure ad600 axient digital spectrum manager rf scan'));

  add('sbrc', RF, 'SBRC rack charger (8 bay)', 1, (F) => {
    face(F, '#1c1d21');
    F.text('SBRC', 74, 40, 10, WHITE); label(F, 'CHARGER', 74, 60, FAINT, 4.6);
    for (let i = 0; i < 8; i++) {
      const x = 128 + i * 128;
      F.rect(x, 14, 116, 84, '#0c0d10', { r: 6 }); F.rect(x + 14, 26, 88, 46, '#2d2f35', { r: 4 });
      F.rect(x + 40, 36, 36, 24, '#e3e5e8', { r: 3 }); F.led(x + 58, 86, i % 3 === 2 ? '#ff9420' : '#2fe05a', 4.4);
    }
  }, opt('shure sbrc sbc rack battery charger sb900'));

  add('chg-l6000', RF, 'L 6000 battery charger (4 module)', 1, (F) => {
    face(F, '#1a1b1f');
    F.handle(34, 14, 96, { col: 'black' }); F.handle(1166, 14, 96, { col: 'black' });
    F.led(84, 40, '#2fe05a', 4); F.led(84, 68, '#ffc022', 4); label(F, 'L 6000', 84, 92, WHITE, 5.4);
    for (let i = 0; i < 4; i++) {
      const x = 128 + i * 258;
      F.rect(x, 12, 248, 88, '#26282d', { r: 4, stroke: '#08080a', sw: 3 });
      [x + 16, x + 232].forEach((sx) => { F.circle(sx, 26, 6, '#0a0a0c'); F.circle(sx, 86, 6, '#0a0a0c'); });
      F.rect(x + 44, 34, 160, 40, '#111216', { r: 4 });
      label(F, 'CHARGER MODULE ' + (i + 1), x + 124, 90, FAINT, 4.4);
      F.led(x + 188, 54, i < 3 ? '#2fe05a' : '#3aa0ff', 3.4);
    }
  }, opt('sennheiser l6000 rack battery charger digital 6000'));

  add('ac3200', RF, 'AC 3200-II transmitter combiner (8 way)', 1, (F) => {
    face(F, '#23262b');
    F.rect(58, 10, 1084, 90, '#15171b', { r: 3 });
    F.text('ACTIVE TRANSMITTER COMBINER', 82, 38, 7, WHITE, { align: 'left' });
    F.text('AC 3200-II', 82, 56, 8, WHITE, { align: 'left' });
    F.text('AC 3200-II', 560, 55, 21, WHITE);
    label(F, 'RF INPUT', 890, 30, WHITE, 6);
    for (let i = 0; i < 8; i++) { F.led(828 + i * 18, 56, '#2fe05a', 3.6); label(F, String(i + 1), 828 + i * 18, 80, FAINT, 5); }
    F.led(1044, 40, '#ff3b30', 5);
    F.circle(1090, 62, 17, '#b52227', { stroke: '#3a0709', sw: 3 }); power(F, 1090, 62, 10);
  }, opt('sennheiser ac3200 antenna combiner iem'));

  add('ac41', RF, 'AC 41 antenna combiner (4 way, half rack)', 1, (F) => {
    face(F, '#26344a');
    for (let i = 0; i < 16; i++) F.rect(180 + i * 34, 44, 18, 134, '#080a0f', { r: 8 });
    [0, 1, 2, 3].forEach((i) => { F.led(830, 52 + i * 40, '#ffd23a', 7); label(F, String(i + 1), 860, 52 + i * 40, FAINT, 13); });
    power(F, 980, 110, 30); F.led(980, 176, '#2fe05a', 7);
    F.text('AC 41', 1086, 186, 16, WHITE);
  }, opt('sennheiser ac41 antenna combiner iem', HALF));

  add('rx-ulxd4', RF, 'ULXD4 receiver (half rack)', 1, (F) => {
    face(F, '#141518');
    F.text('ULXD4', 150, 46, 30, WHITE);
    label(F, 'DIGITAL WIRELESS', 150, 78, FAINT, 13);
    F.rect(96, 116, 108, 52, '#33090b', { r: 8 }); label(F, 'sync', 150, 190, FAINT, 13);
    glass(F, 296, 30, 470, 162, '#9fc4d8', { stroke: '#07080a', sw: 8 });
    const ink = '#0a1b26';
    F.text('G:10  Ch:03', 314, 56, 19, ink, { align: 'left', font: 'mono' });
    F.text('518.125 MHz', 314, 102, 30, ink, { align: 'left', font: 'mono' });
    F.text('Vocal', 314, 156, 32, ink, { align: 'left' });
    bars(F, 596, 44, 10, 14, 9, 30, 7, ink, '#7fa3b8');
    battery(F, 628, 138, 96, 34, '6:50', ink, 19);
    [['exit', 830, 58], ['enter', 830, 154], ['▲', 924, 58], ['▼', 924, 154]].forEach(([t, x, y]) => btn(F, x, y, 72, 42, t, 16));
    knob(F, 1034, 108, 40);
    power(F, 1130, 108, 28);
  }, opt('shure ulx-d ulxd4 digital radio mic receiver', HALF));

  add('rx-emg4', RF, 'ew 300/500 G4 receiver (half rack)', 1, (F) => {
    face(F, '#121316');
    F.rect(36, 30, 214, 162, '#1d1f23', { r: 10, stroke: 'rgba(255,255,255,0.12)', sw: 2 });
    F.jack(84, 108, 26); knob(F, 188, 108, 40, 'black', -50); label(F, 'PHONES', 84, 164, FAINT, 13);
    F.led(288, 66, '#2fe05a', 8); F.led(288, 110, '#ff3b30', 8); F.led(288, 154, '#5c4a10', 8);
    label(F, 'RF', 324, 68, FAINT, 13); label(F, 'AF', 324, 112, FAINT, 13); label(F, 'MUTE', 334, 156, FAINT, 13);
    glass(F, 372, 30, 400, 160, '#f0891f', { stroke: '#07080a', sw: 8 });
    const ink = '#22130a';
    F.text('GTR 1', 390, 60, 24, ink, { align: 'left' });
    F.text('606.200 MHz', 390, 104, 28, ink, { align: 'left', font: 'mono' });
    bars(F, 390, 136, 18, 19, 13, 14, 12, ink, '#c46f1a');
    bars(F, 390, 160, 18, 19, 13, 14, 8, ink, '#c46f1a');
    battery(F, 640, 50, 96, 34, 'A B', ink, 18);
    btn(F, 838, 60, 76, 40, 'SYNC', 14); btn(F, 838, 160, 76, 40, 'SET', 14);
    btn(F, 934, 60, 62, 40, '▲', 16); btn(F, 934, 160, 62, 40, '▼', 16);
    power(F, 1090, 110, 36);
  }, opt('sennheiser ew g4 em 300-500 g4 radio mic receiver', HALF));

  const splitter = (model, outs) => (F) => {
    face(F, '#141518');
    F.text(model, 178, 40, 24, WHITE);
    label(F, 'ACTIVE ANTENNA SPLITTER  ' + outs, 178, 74, FAINT, 6);
    [['ANT A', 430], ['ANT B', 520]].forEach(([t, x]) => { F.led(x, 44, '#2fe05a', 7); label(F, t, x, 74, FAINT, 6.5); });
    for (let i = 0; i < 2; i++) F.rect(600 + i * 190, 26, 170, 58, null, { r: 6, stroke: 'rgba(255,255,255,0.28)', sw: 1.4 });
    label(F, 'A OUTPUTS ON REAR', 685, 55, FAINT, 6); label(F, 'B OUTPUTS ON REAR', 875, 55, FAINT, 6);
    power(F, 1070, 55, 24);
  };
  add('asa3000', RF, 'ASA 3000 antenna splitter (8 way)', 1, splitter('ASA 3000', '2 x 1:8'), opt('sennheiser asa 3000 antenna splitter distribution evolution'));
  add('asa1', RF, 'ASA 1 antenna splitter (4 way)', 1, splitter('ASA 1', '2 x 1:4'), opt('sennheiser asa 1 antenna splitter distribution'));

  add('asa-ewd', RF, 'EW-D ASA antenna splitter (half rack)', 1, (F) => {
    face(F, '#141518');
    F.rect(34, 120, 1132, 93, '#d4d0c4', { r: 4 });
    F.text('ASA', 130, 66, 30, WHITE); label(F, 'ANTENNA SPLITTER', 330, 68, FAINT, 16);
    power(F, 1060, 164, 24); F.led(1060, 202, '#2fe05a', 6);
    F.text('EW DIGITAL', 900, 186, 16, '#23262c');
  }, opt('sennheiser ew-d asa antenna splitter distribution', HALF));

  add('mat244', RF, 'MAT244 RF matrix', 1, (F) => {
    face(F, '#151619');
    F.text('MAT244', 126, 46, 14, WHITE); label(F, 'RF MATRIX', 126, 68, FAINT, 5);
    btn(F, 244, 55, 30, 30, '', 0); F.led(244, 55, '#ff3b30', 3.4); label(F, 'LOCK', 244, 92, FAINT, 4.6);
    label(F, 'INPUT STATUS', 420, 22, FAINT, 5);
    for (let i = 0; i < 8; i++) { const x = 322 + i * 28; F.led(x, 52, i < 6 ? '#2fe05a' : '#ffc022', 4.6); label(F, String(i + 1), x, 76, FAINT, 5); }
    glass(F, 566, 14, 230, 82, '#040506');
    ['ANT A  ▸ OUT 1 2', 'ANT B  ▸ OUT 3 4', 'BOOST  +6 dB'].forEach((t, i) => F.text(t, 578, 34 + i * 22, 8, '#f2f6ff', { align: 'left', font: 'mono' }));
    [['◀', 832], ['OK', 872], ['▶', 912]].forEach(([t, x]) => btn(F, x, 72, 28, 20, t, 6));
    knob(F, 992, 52, 24);
    F.led(1052, 40, '#2fe05a', 4); F.led(1052, 66, '#3aa0ff', 4);
    F.rocker(1108, 55, 22, 42, '#101114');
  }, opt('wisycom mat244 rf antenna matrix'));

  add('spl2216', RF, 'SPL2216 antenna splitter', 1, (F) => {
    face(F, '#17181b');
    F.text('SPL2216', 120, 46, 14, WHITE); label(F, 'ANTENNA SPLITTER', 120, 68, FAINT, 5);
    for (let i = 0; i < 16; i++) {
      const x = 246 + i * 49 + (i > 7 ? 24 : 0);
      btn(F, x, 58, 30, 24, '', 0); F.led(x, 34, i % 5 === 4 ? '#ffc022' : '#2fe05a', 3.4); label(F, String(i + 1), x, 86, FAINT, 4.8);
    }
    F.rocker(1108, 55, 22, 42, '#101114');
  }, opt('wisycom spl2216 wideband antenna splitter distribution'));

  add('csi16t', RF, 'CSI16T2 transmitter combiner (16 way)', 1, (F) => {
    face(F, '#17181b');
    F.text('CSI16T2', 122, 46, 14, WHITE); label(F, 'IEM COMBINER', 122, 68, FAINT, 5);
    label(F, 'INPUT ACTIVITY', 520, 24, FAINT, 5);
    for (let i = 0; i < 16; i++) { const x = 286 + i * 32; F.led(x, 52, '#2fe05a', 4); label(F, String(i + 1), x, 74, FAINT, 4.6); }
    knob(F, 888, 55, 24, 'black', -60); label(F, 'OUTPUT', 888, 96, FAINT, 4.6);
    ['A', 'B', 'C'].forEach((t, i) => { F.led(956 + i * 34, 45, i ? '#173d1f' : '#2fe05a', 4.4); label(F, t, 956 + i * 34, 68, FAINT, 5); });
    F.rocker(1100, 55, 22, 42, '#101114');
  }, opt('wisycom csi16t2 csi16 antenna combiner iem'));
})();
