/*
 * Playback gear for the rack builder: auto switchers and multi-way DIs,
 * playback interfaces and recorders, MIDI interfaces and the Apollo rack
 * interfaces (Mike, 2 Jan 2027). Fronts are laid out from front-on photos
 * where there are any, in photo pixels across a 1200px panel as in units.js;
 * backs are listed part by part (see `layout` in rear.js). Model names only,
 * no maker names or logos; the `find` words are never shown.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const add = SP.rackUnits.add;
  const PLAY = 'Playback & MIDI';
  const DI = 'DI boxes & switchers';
  const IO = 'Interfaces & converters';
  const PI = Math.PI;
  const WHITE = '#f1f3f2';
  const FAINT = 'rgba(236,238,236,0.76)';
  const DARK = '#25262a';

  /* ------------------------------------------------------------ helpers */

  const txt = (F, s, x, y, size = 5.5, col = FAINT, o) => F.text(s, x, y, size, col, o);
  const left = (F, s, x, y, size = 5.2, col = FAINT, o = {}) => F.text(s, x, y, size, col, { align: 'left', ...o });
  const head = (F, x, y, r = 5.5, col = '#1a1b1e') => F.p.screw(x * F.k, y * F.k, r * F.k, col);
  const blackEars = (F, pts) => { F.ears([], { line: false }); (pts || []).forEach(([x, y]) => head(F, x, y, 6.5)); };
  const shade = (F, stops) => F.rect(0, 0, 1200, F.H, F.p.grad(0, 0, 0, F.H * F.k, stops));
  const raise = (F, x, y, r, col) => F.p.knobs.push({ x: x * F.k, y: y * F.k, r: r * F.k, col });
  // a D-series socket in black, with its two screws; male ones have pins
  const socket = (F, x, y, r, male) => {
    F.circle(x + 1.5, y + 2.5, r + 1.5, 'rgba(0,0,0,0.4)');
    F.circle(x, y, r, '#15161a', { stroke: '#44474e', sw: 1.6 });
    F.circle(x, y, r * 0.74, '#0a0b0d', { stroke: '#2a2d33', sw: 1.2 });
    [[-0.33, -0.15], [0.33, -0.15], [0, 0.35]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.095, male ? '#dfe1e5' : '#5b5f66'));
    if (!male) F.rect(x - r * 0.16, y - r * 0.93, r * 0.32, r * 0.17, '#5a5e65', { r: 1 });
    head(F, x - r * 0.86, y - r * 0.86, 3.2, '#8c9096');
    head(F, x + r * 0.86, y + r * 0.86, 3.2, '#8c9096');
  };
  // a plastic push button (round), with the light above it
  const push = (F, x, y, r, col = '#e7dcc0') => {
    F.circle(x + r * 0.12, y + r * 0.26, r, 'rgba(0,0,0,0.45)');
    F.circle(x, y, r, col, { stroke: 'rgba(0,0,0,0.55)', sw: 1.2 });
    F.circle(x - r * 0.18, y - r * 0.24, r * 0.52, 'rgba(255,255,255,0.28)');
    raise(F, x, y, r * 0.85, col);
  };
  const lamp = (F, x, y, on, col = '#ff3b30', r = 3.6) => {
    F.circle(x, y, r + 1.8, '#101114');
    if (on) F.led(x, y, col, r); else F.offled(x, y, col, r);
  };
  // a quarter-inch socket with its black nut, as on DI boxes
  const jackNut = (F, x, y, r = 13) => {
    F.circle(x, y, r + 2, '#0c0d0f', { stroke: '#3b3e44', sw: 1.2 });
    F.circle(x, y, r * 0.72, '#23252a', { stroke: '#54575e', sw: 1 });
    F.circle(x, y, r * 0.42, '#040405');
  };
  // a silver quarter-inch socket
  const jackRing = (F, x, y, r = 12) => {
    F.circle(x, y, r + 1.6, '#17181b');
    F.circle(x, y, r, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#f0f1f3'], [0.6, '#9da1a6'], [1, '#4b4e52']]));
    F.circle(x, y, r * 0.5, '#050506');
  };
  const dinSocket = (F, x, y, r) => {
    F.circle(x, y, r, F.p.radial(x * F.k, y * F.k, r * F.k, [[0, '#e8eaee'], [0.7, '#a2a6ad'], [1, '#585c63']]));
    F.circle(x, y, r * 0.8, '#0e0f11');
    F.circle(x, y, r * 0.58, '#17181c', { stroke: '#2c2e33', sw: 1 });
    [-90, -45, 0, 45, 90].forEach((a) => F.circle(x + Math.sin((a * PI) / 180) * r * 0.36, y + Math.cos((a * PI) / 180) * r * 0.36 - r * 0.04, r * 0.07, '#c9ccd1'));
    F.rect(x - r * 0.08, y - r * 0.8, r * 0.16, r * 0.14, '#a2a6ad');
  };
  const usbA = (F, x, y, w, h) => {
    F.rect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, '#d6d8dc', { r: 2 });
    F.rect(x - w / 2, y - h / 2, w, h, '#0b0c0e');
    if (w > h) F.rect(x - w / 2 + 3, y - 1, w - 6, h * 0.28, '#31343a');
    else F.rect(x - w * 0.16, y - h / 2 + 3, w * 0.32, h - 6, '#31343a');
  };
  const usbC = (F, x, y) => {
    F.rect(x - 11, y - 5, 22, 10, '#aeb2b9', { r: 5 });
    F.rect(x - 8, y - 2.6, 16, 5.2, '#0b0c0e', { r: 2.6 });
  };
  const usbB = (F, x, y, s = 1) => {
    F.rect(x - 14 * s, y - 15 * s, 28 * s, 30 * s, '#c9ccd2', { r: 2 });
    F.rect(x - 9 * s, y - 10 * s, 18 * s, 20 * s, '#0b0c0e', { r: 4 * s });
    F.rect(x - 4 * s, y - 5 * s, 8 * s, 10 * s, '#3b3e44');
  };
  const rj45 = (F, x, y, s = 1) => {
    F.rect(x - 22 * s, y - 19 * s, 44 * s, 38 * s, '#b9bdc3', { r: 2 });
    F.rect(x - 16 * s, y - 13 * s, 32 * s, 24 * s, '#08090a');
    F.rect(x - 7 * s, y + 11 * s, 14 * s, 5 * s, '#08090a');
    for (let i = 0; i < 6; i++) F.rect(x - 10 * s + i * 3.6 * s, y - 13 * s, 1.6 * s, 7 * s, '#c9a54a');
  };
  const phones = (F, x, y, col) => {
    const c = F.p.c, k = F.k;
    c.strokeStyle = col; c.lineWidth = 1.8 * k;
    c.beginPath(); c.arc(x * k, (y + 2) * k, 8 * k, PI, PI * 2); c.stroke();
    F.rect(x - 10, y + 1, 4, 8, col, { r: 1.5 });
    F.rect(x + 6, y + 1, 4, 8, col, { r: 1.5 });
  };
  // a bright metal encoder or knob, seen face on
  const knobCap = (F, x, y, r, face = '#d9dbde', edge = '#7b7f85') => {
    F.circle(x + r * 0.08, y + r * 0.16, r * 1.04, 'rgba(0,0,0,0.45)');
    F.circle(x, y, r, F.p.grad((x - r) * F.k, (y - r) * F.k, (x + r) * F.k, (y + r) * F.k, [[0, '#ffffff'], [0.45, face], [1, edge]]), { stroke: 'rgba(0,0,0,0.5)', sw: 1.2 });
    F.circle(x, y, r * 0.72, F.p.radial(x * F.k, y * F.k, r * 0.72 * F.k, [[0, face], [1, edge]]));
    raise(F, x, y, r * 0.9, face);
  };
  // a mains inlet, as a part list for the backs
  const inlet = (x, y) => [['iec', x, y], ['text', x, y - 40, '100-240V ~', 7]];

  /* ------------------------------------------- auto switchers, Radial blue */

  const BLUE = '#2e648c';
  const bluePanel = (F) => {
    F.panel(BLUE, { finish: 'satin' });
    shade(F, [[0, 'rgba(255,255,255,0.08)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.2)']]);
  };
  // the eight outputs with their label strips and lift buttons
  const eightOuts = (F, x0, step) => {
    for (let i = 0; i < 8; i++) {
      const x = x0 + i * step;
      F.rect(x - 16, 11, step * 0.79, 21, WHITE, { r: 1.5 });
      txt(F, String(i + 1), x - 8, 22, 12, '#121316');
      socket(F, x, 60, 27, true);
      txt(F, 'LIFT', x + 44, 50, 4.6);
      push(F, x + 43, 66, 6.6);
      txt(F, 'PIN-1', x + 43, 80, 3.6);
      F.line(x - 24, 100, x - 10, 100, FAINT, 1);
      txt(F, 'OUTPUT', x + 10, 100, 5.4, WHITE);
      F.line(x + 30, 100, x + 46, 100, FAINT, 1);
    }
  };
  const monitorBox = (F, x0, extra) => {
    F.rect(x0, 31, 172, 68, '#0b0c0e', { r: 3 });
    txt(F, 'CONTROL MONITOR', x0 + 86, 39, 6.2, WHITE);
    [['MUTE', x0 + 13, true, '#ff3b30'], ['STANDBY', x0 + 50, true, '#ff3b30']].forEach(([t, x, on, col]) => { txt(F, t, x, 51, 4.8); push(F, x, 66, 7); lamp(F, x, 85, on, col); });
    txt(F, 'INPUT SELECT', x0 + 101, 51, 4.8);
    txt(F, 'A \u25c0', x0 + 78, 66, 7.5, WHITE); push(F, x0 + 101, 66, 7.5); txt(F, '\u25b6 B', x0 + 124, 66, 7.5, WHITE);
    lamp(F, x0 + 90, 85, true, '#3ddc55'); lamp(F, x0 + 114, 85, false, '#e8c33a');
    txt(F, 'ALARM', x0 + 151, 51, 4.8); txt(F, extra, x0 + 151, 65, 4, '#68c9e8'); lamp(F, x0 + 151, 85, false, '#ff3b30');
  };

  add('pb-sw8', DI, 'SW8 auto switcher (8 ch)', 1, (F) => {
    bluePanel(F);
    txt(F, 'SW8', 42, 48, 15, WHITE); txt(F, 'MK2 AUTO', 42, 62, 6, WHITE); txt(F, 'SWITCHER', 42, 71, 6, WHITE);
    txt(F, 'PAD', 97, 50, 5); push(F, 97, 64, 5.4, '#15161a'); lamp(F, 97, 83, true); txt(F, 'GLOBAL', 97, 97, 4.4);
    txt(F, 'AUTO', 135, 50, 5); push(F, 134, 64, 5.4, '#15161a'); lamp(F, 134, 83, true, '#3ddc55'); txt(F, 'ON', 134, 97, 4.4);
    knobCap(F, 170, 54, 11, '#3a3d43', '#0b0c0e'); txt(F, 'THRESHOLD', 170, 71, 4.6);
    lamp(F, 157, 83, false, '#e8c33a', 3); lamp(F, 182, 83, false, '#e8c33a', 3); txt(F, 'A TONE B', 170, 97, 4.2);
    monitorBox(F, 191, 'TONE FAIL');
    eightOuts(F, 401, 95.4);
    ['8-CH AUTO', 'BACK-UP', 'SWITCHER'].forEach((t, i) => txt(F, t, 1161, 46 + i * 11.5, 6.6, WHITE, { max: 58 }));
    blackEars(F, [[69, 26], [69, 91], [1135, 26], [1135, 93]]);
  }, {
    short: 'SW8', find: 'radial sw8 mk2 auto switcher backup back up playback redundant redundancy 8 channel',
    rear: {
      kind: 'layout', src: 122,
      parts: [
        ['plate', 2, 2, 1196, 118, BLUE],
        ...[0, 1].flatMap((row) => [58, 101, 146, 189, 234, 278, 323, 368].map((x) => ['jack', x, row ? 76 : 33])),
        ['text', 30, 33, 'B', 11], ['text', 30, 76, 'A', 11],
        ...[58, 101, 146, 189, 234, 278, 323, 368].map((x, i) => ['text', x, 105, String(8 - i), 10]),
        ['db25', 462, 37, 0.75], ['db25', 600, 37, 0.75], ['db25', 738, 37, 0.75],
        ['text', 462, 13, 'OUTPUT', 7.5], ['text', 600, 13, 'INPUT-B', 7.5], ['text', 738, 13, 'INPUT-A', 7.5],
        ['text', 560, 78, '8-CH AUTO BACK-UP SWITCHER', 7], ['sticker', 520, 94, 120, 18],
        ['plate', 806, 14, 115, 100, '#101114'], ['jack', 893, 33], ['jack', 893, 77], ['text', 864, 20, 'INPUT', 5], ['text', 864, 64, 'MON', 5], ['text', 838, 50, 'FILTER', 5], ['plate', 828, 62, 12, 22, '#6a6e75'], ['text', 863, 106, 'AUTO-SWITCH GATE', 6],
        ['xlrm', 975, 60], ['text', 975, 17, 'JR2 FOOTSWITCH', 6], ['led', 932, 72, '#e7dcc0'], ['text', 975, 111, 'REMOTE CONTROL', 6.5],
        ['jack', 1046, 33], ['jack', 1046, 78], ['jack', 1095, 33], ['jack', 1095, 78], ['text', 1070, 106, 'LINK  CONTACT', 5.5],
        ['dc', 1142, 76], ['text', 1142, 104, 'SUPPLY', 5.5], ['rocker', 1176, 32],
      ],
    },
  });

  add('pb-sw8usb', DI, 'SW8-USB playback switcher (8 ch)', 1, (F) => {
    bluePanel(F);
    txt(F, 'SW8', 44, 44, 15, WHITE); txt(F, 'USB', 44, 59, 9, WHITE); txt(F, 'PLAYBACK', 44, 71, 5.6, WHITE);
    txt(F, 'PSU', 92, 50, 5); lamp(F, 84, 63, true, '#3ddc55', 3); lamp(F, 100, 63, true, '#3ddc55', 3); txt(F, 'A  B', 92, 74, 4.2);
    txt(F, 'MIC/LINE', 130, 50, 4.6); push(F, 130, 65, 6.4, '#15161a'); txt(F, 'AUTO', 166, 50, 4.6); push(F, 166, 65, 6.4);
    txt(F, 'USB', 130, 86, 4.4); lamp(F, 158, 86, true, '#3ddc55', 3); lamp(F, 174, 86, true, '#3ddc55', 3);
    F.rect(188, 31, 178, 68, '#0b0c0e', { r: 3 });
    txt(F, 'CONTROL', 277, 39, 6, WHITE);
    [['MUTE', 206, true], ['STANDBY', 242, false], ['INPUT A\u00b7B', 284, false], ['RESET', 322, false]].forEach(([t, x, on], i) => { txt(F, t, x, 51, 4.6, FAINT, { max: 38 }); push(F, x, 66, 7); if (i < 2) lamp(F, x, 85, on); });
    lamp(F, 274, 85, true, '#3ddc55'); lamp(F, 294, 85, false, '#e8c33a'); txt(F, 'ALARM', 350, 51, 4.4); lamp(F, 350, 66, false);
    eightOuts(F, 401, 95.4);
    ['DUAL USB', '8-CH AUTO', 'SWITCHER'].forEach((t, i) => txt(F, t, 1161, 46 + i * 11.5, 6.6, WHITE, { max: 58 }));
    blackEars(F, [[69, 26], [69, 91], [1135, 26], [1135, 93]]);
  }, {
    short: 'SW8-USB', find: 'radial sw8 usb auto switcher playback interface redundant laptop backup 8 channel midi',
    rear: {
      kind: 'layout', src: 122,
      parts: [
        ['plate', 2, 2, 1196, 118, BLUE],
        ['dc', 45, 40], ['dc', 45, 86], ['text', 45, 14, 'PSU A  B', 6.5],
        ['din', 104, 62], ['din', 158, 62], ['text', 104, 22, 'MIDI IN', 6], ['text', 158, 22, 'MIDI OUT', 6], ['rocker', 196, 70], ['text', 196, 30, 'SYNC', 5],
        ['usbb', 244, 66], ['usbb', 296, 66], ['text', 244, 30, 'USB A', 6.5], ['text', 296, 30, 'USB B', 6.5],
        ['jack', 348, 40], ['jack', 348, 84], ['text', 348, 13, 'TC / S/S', 5],
        ['db25', 434, 38, 0.9], ['db25', 434, 86, 0.9], ['text', 434, 13, 'D-SUB OUT A / B', 6.5],
        ...[530, 574, 618, 662].flatMap((x, i) => [['jack', x, 40], ['jack', x, 84], ['text', x, 13, `${i * 2 + 1}\u00b7${i * 2 + 2}`, 7]]),
        ['text', 596, 112, 'LINE OUTPUTS', 6.5],
        ['plate', 700, 14, 118, 100, '#101114'], ['jack', 736, 70], ['jack', 786, 70], ['text', 759, 30, 'AUTO SWITCH', 6],
        ['xlrm', 880, 62], ['jack', 946, 40], ['jack', 946, 84], ['text', 913, 111, 'JR-2 REMOTE', 6.5],
        ['jack', 1012, 62], ['text', 1012, 30, 'ALARM', 6], ['sticker', 1050, 40, 90, 42],
      ],
    },
  });

  /* ------------------------------------------------- multi-way DI boxes */

  const GREEN = '#58aa7b';
  add('pb-prod8', DI, 'ProD8 8-channel DI', 1, (F) => {
    F.panel(GREEN, { finish: 'satin' });
    shade(F, [[0, 'rgba(255,255,255,0.14)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.14)']]);
    [70, 1136].forEach((x) => { F.line(x, 0, x, F.H, 'rgba(0,0,0,0.32)', 2.6); F.line(x + 3, 0, x + 3, F.H, 'rgba(255,255,255,0.3)', 1.2); });
    for (let i = 0; i < 8; i++) {
      const x = 135 + i * 116.6;
      F.rect(x - 16, 7, i === 1 || i === 5 ? 80 : 98, 21, WHITE, { r: 1.5 });
      txt(F, String(8 - i), x - 7, 18, 12, '#121316');
      socket(F, x, 58, 28, true);
      [['180\u00b0', 40, 'PHASE'], ['LIFT', 63, 'GROUND']].forEach(([t, dx, u]) => { F.rect(x + dx - 11, 40, 22, 9, '#0e0f11', { r: 1 }); txt(F, t, x + dx, 45, 4.6, WHITE); push(F, x + dx, 66, 7.4); txt(F, u, x + dx, 79, 3.4, '#123a26'); });
      F.line(x + 14, 96, x + 32, 96, '#123a26', 1); txt(F, 'OUTPUT', x + 55, 96, 5.6, '#10311f'); F.line(x + 78, 96, x + 88, 96, '#123a26', 1);
    }
    txt(F, 'PRO D8', 1084, 50, 17, WHITE, { max: 84 });
    F.rect(1046, 68, 78, 17, '#0e0f11', { r: 2 }); txt(F, 'DIRECT BOX', 1085, 77, 7.4, WHITE, { max: 72 });
    F.ears([], { line: false });
    head(F, 322, 14, 7); head(F, 790, 14, 7);
  }, {
    short: 'ProD8', find: 'radial prod8 pro d8 di box direct box 8 channel playback keys',
    rear: {
      kind: 'layout', src: 127,
      parts: [
        ['plate', 2, 2, 1196, 123, GREEN],
        ['text', 74, 44, 'PRO D8', 20, '#f1f3f2'], ['plate', 34, 66, 82, 17, '#0e0f11'], ['text', 75, 75, 'DIRECT BOX', 8],
        ...Array.from({ length: 8 }, (_, i) => {
          const g = 128 + i * 130.7;
          return [['plate', g, 4, 123, 112, '#0e0f11'], ['jack', g + 18, 35], ['jack', g + 69, 35], ['jack', g + 18, 78], ['jack', g + 69, 78],
            ['text', g + 18, 12, 'INSERT', 6.5], ['text', g + 69, 12, 'IN-A', 6.5], ['text', g + 18, 108, 'THRU', 6.5], ['text', g + 69, 108, 'IN-B', 6.5],
            ['text', g + 106, 39, String(i + 1), 22], ['text', g + 104, 62, 'PAD', 6], ['led', g + 104, 78, '#e7dcc0']];
        }).flat(),
      ],
    },
  });

  const JD = '#1d4b39';
  add('pb-jd6', DI, 'JD6 6-channel DI', 1, (F) => {
    F.panel(JD, { finish: 'satin' });
    txt(F, 'JD\u00b76', 62, 50, 22, '#d6372b', { max: 66 }); txt(F, '6-CH DIRECT BOX', 62, 70, 5, WHITE, { max: 70 });
    const strip = (x0, x1, n) => { F.rect(x0, 10, x1 - x0, 18, WHITE, { r: 1.5 }); F.rect(x0 + 3, 12, 14, 14, '#c8372c', { r: 2 }); txt(F, String(n), x0 + 10, 19, 10, WHITE); };
    const buttons = (xs, y, names) => xs.forEach((x, i) => { txt(F, names[i], x, y - 14, 4.2); push(F, x, y, 6.4); });
    // channel 1 with its own sockets, the stereo inputs, then channel 2
    F.line(104, 6, 104, 104, FAINT, 1);
    strip(112, 300, 1);
    buttons([122, 141, 160, 179], 70, ['PAD', 'MRG', 'LPF', 'LIFT']);
    jackRing(F, 218, 66, 14); jackRing(F, 262, 74, 14); txt(F, 'INPUT', 218, 44, 4.6); txt(F, 'THRU', 262, 52, 4.6);
    buttons([303, 322], 84, ['LINE', 'MONO']);
    [[352, 46], [388, 46], [352, 82], [388, 82]].forEach(([x, y], i) => { F.circle(x, y, 12, '#c9a54a', { stroke: '#101113', sw: 2 }); F.circle(x, y, 6.5, i < 2 ? '#e9e7e2' : '#c8372c'); F.circle(x, y, 2.6, '#0a0a0b'); });
    txt(F, 'STEREO IN', 370, 100, 4.6, WHITE);
    buttons([421, 440], 84, ['LINE', 'MONO']);
    F.line(454, 6, 454, 104, FAINT, 1);
    strip(462, 650, 2);
    jackRing(F, 481, 66, 14); jackRing(F, 525, 74, 14); txt(F, 'INPUT', 481, 44, 4.6); txt(F, 'THRU', 525, 52, 4.6);
    buttons([565, 585, 605, 625], 78, ['PAD', 'MRG', 'LPF', 'LIFT']);
    for (let i = 0; i < 4; i++) {
      const x = 660 + i * 101;
      F.line(x, 6, x, 104, FAINT, 1);
      strip(x + 8, x + 93, i + 3);
      buttons([x + 24, x + 50, x + 76], 72, ['PAD', 'LPF', 'LIFT']);
      txt(F, 'INPUT ON REAR', x + 50, 94, 4.2);
    }
    F.line(1064, 6, 1064, 104, FAINT, 1);
    F.rect(1078, 72, 56, 22, WHITE, { r: 2 }); txt(F, 'TRANSFORMERS', 1106, 83, 4.6, '#c8372c', { max: 52 });
    blackEars(F, [[72, 18], [72, 94], [1150, 18], [1150, 94]]);
  }, {
    short: 'JD6', find: 'radial jd6 di box direct box 6 channel playback stereo',
    rear: {
      kind: 'layout', src: 122,
      parts: [
        ['plate', 2, 2, 1196, 118, JD],
        ...Array.from({ length: 6 }, (_, i) => {
          const x = 90 + i * 188;
          return [['xlrm', x + 30, 56], ['jack', x + 96, 40], ['jack', x + 96, 86], ['text', x + 60, 110, `${6 - i}  OUTPUT`, 7.5], ['text', x + 96, 13, 'IN / THRU', 5.5], ['led', x + 132, 62, '#e7dcc0'], ['text', x + 132, 40, 'LIFT', 5]];
        }).flat(),
      ],
    },
  });

  /* ------------------------------------------- playback audio interfaces */

  const SILVER = '#c9ccd1';
  const silver = (F) => {
    F.panel(SILVER, { finish: 'brushed' });
    shade(F, [[0, 'rgba(255,255,255,0.22)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.12)']]);
  };
  // the model name, with its last letters in the orange box
  const playName = (F, x, y, tail) => {
    left(F, 'PlayAUDIO', x, y, 12.5, '#141518', { max: 74 });
    F.rect(x + 78, y - 8, 22, 16, '#d98326', { r: 2 });
    txt(F, tail, x + 89, y + 0.5, 11, '#141518', { max: 19 });
  };

  add('pb-pa1u', PLAY, 'PlayAUDIO1U interface', 1, (F) => {
    silver(F);
    playName(F, 52, 15, '1U');
    txt(F, 'USB HOST', 116, 58, 5.2, DARK); usbA(F, 116, 76, 36, 13);
    txt(F, 'CONTROL', 224, 36, 5.2, DARK); [[200, '1'], [249, '2']].forEach(([x, t]) => { txt(F, t, x, 47, 5, DARK); jackRing(F, x, 70, 12); });
    txt(F, 'MIDI IN', 323, 28, 5.2, DARK); dinSocket(F, 323, 62, 22); txt(F, 'MIDI OUT', 384, 28, 5.2, DARK); dinSocket(F, 384, 62, 22);
    F.rect(447, 3, 312, 104, '#08090b', { r: 3 });
    ['Scene', 'Audio', 'MIDI', 'Ext'].forEach((t, i) => { const x = 475 + i * 27; F.rect(x - 7, 40, 14, 5.5, i === 0 || i === 2 ? '#9fe83c' : '#3b3d42', { r: 2 }); txt(F, t, x, 55, 5, '#d5d7da'); F.rect(x - 7, 66, 14, 5.5, '#3b3d42', { r: 2 }); });
    [['IN', 40], ['DAW A', 54], ['OUT', 68]].forEach(([t, y]) => left(F, t, 588, y, 4.6, '#d5d7da'));
    for (let i = 0; i < 16; i++) { const x = 622 + i * 8; F.rect(x, 37.5, 4, 4, i < 12 ? '#dfe3e8' : '#53565c'); F.rect(x, 65.5, 4, 4, i < 10 ? '#dfe3e8' : '#53565c'); if (i % 2) txt(F, String(i + 1), x + 2, 54, 4, '#d5d7da'); }
    knobCap(F, 801, 57, 31, '#2c2e33', '#08090b');
    txt(F, 'USB DAW', 920, 54, 5, DARK); txt(F, 'A', 897, 71, 4.6, DARK); usbC(F, 897, 84); txt(F, 'B', 938, 71, 4.6, DARK); usbC(F, 938, 84);
    phones(F, 1020, 44, DARK); jackRing(F, 1020, 70, 12);
    knobCap(F, 1080, 66, 23, '#2c2e33', '#08090b');
    F.ears([], { line: false });
  }, {
    short: 'PlayAUDIO1U', find: 'iconnectivity playaudio 1u playback interface audio midi redundant dual usb',
    rear: {
      kind: 'layout', src: 122,
      parts: [
        ...inlet(70, 70), ['rocker', 140, 70],
        ...Array.from({ length: 12 }, (_, i) => [['xlrm', 220 + i * 66, 62], ['text', 220 + i * 66, 20, `OUT ${i + 1}`, 6.5]]).flat(),
        ['ethercon', 1060, 62], ['text', 1060, 20, 'RTP-MIDI', 6.5], ['sticker', 1100, 40, 70, 44],
      ],
    },
  });

  add('pb-pa2u', PLAY, 'PlayAUDIO2U interface', 2, (F) => {
    silver(F);
    playName(F, 82, 15, '2U');
    [154, 236, 318, 400].forEach((x, i) => { txt(F, `IN ${i + 1}`, x, 42, 6, DARK); F.circle(x, 82, 30, '#101114', { stroke: '#8a8e95', sw: 1.4 }); F.circle(x, 82, 21, '#1c1d21', { stroke: '#3a3d43', sw: 1.4 }); F.circle(x, 82, 8, '#050506', { stroke: '#63666d', sw: 1.2 }); [[-13, -6], [13, -6], [0, 15]].forEach(([dx, dy]) => F.circle(x + dx, 82 + dy, 2.6, '#050506', { stroke: '#6b6f76', sw: 0.8 })); });
    txt(F, 'USB HOST', 142, 166, 5.2, DARK); usbA(F, 142, 189, 36, 13);
    txt(F, 'CONTROL', 244, 147, 5.4, DARK); [[218, '1'], [268, '2']].forEach(([x, t]) => { txt(F, t, x, 160, 5, DARK); jackRing(F, x, 181, 12); });
    txt(F, 'MIDI IN 1', 345, 139, 5.4, DARK); dinSocket(F, 345, 173, 21); txt(F, 'MIDI OUT 1', 405, 139, 5.4, DARK); dinSocket(F, 405, 173, 21);
    F.rect(469, 3, 312, 215, '#07080a', { r: 3 });
    txt(F, 'A', 540, 86, 52, '#f4f6f9'); txt(F, '\u2713', 566, 63, 16, '#f4f6f9');
    for (let i = 0; i < 24; i++) F.rect(574 + i * 5, 92, 3.4, 5, '#dfe3e8');
    ['2', '6', '10', '14', '18', '22'].forEach((t, i) => txt(F, t, 578 + i * 20, 106, 6.5, '#eef0f3'));
    txt(F, 'LR', 698, 106, 6, '#d5d7da'); txt(F, 'MIDI', 718, 106, 6.5, '#ffffff');
    ['Scene', 'Input', 'Output', 'MIDI', 'System', 'Exit'].forEach((t, i) => { const x = 529 + i * 38.5; F.rect(x - 11, 159, 22, 10, '#1f2126', { r: 2 }); F.rect(x - 7, 162, 14, 4, i ? '#9da1a8' : '#3ddc84', { r: 1 }); txt(F, t, x, 184, 5.6, '#d5d7da'); });
    knobCap(F, 851, 86, 32, '#2c2e33', '#08090b');
    [941, 990, 1039, 1088].forEach((x, i) => { txt(F, String(i + 1), x, 54, 5.4, DARK); F.rect(x - 19, 66, 38, 40, '#101114', { r: 3 }); F.rect(x - 10, 82, 20, 7, '#2ee6a8', { r: 2 }); });
    txt(F, 'USB DAW', 951, 165, 5.2, DARK); txt(F, 'A', 930, 181, 4.8, DARK); usbC(F, 930, 196); txt(F, 'B', 971, 181, 4.8, DARK); usbC(F, 971, 196);
    phones(F, 1033, 154, DARK); jackRing(F, 1033, 183, 12);
    knobCap(F, 1084, 180, 24, '#2c2e33', '#08090b');
    F.ears([], { line: false });
  }, {
    short: 'PlayAUDIO2U', find: 'iconnectivity playaudio 2u playback interface audio midi redundant dual usb 24 output',
    rear: {
      kind: 'layout', src: 252,
      parts: [
        ...Array.from({ length: 16 }, (_, i) => [['xlrm', 62 + i * 71.7, 66], ['text', 62 + i * 71.7, 13, `OUT ${i + 1}`, 7.5]]).flat(),
        ...Array.from({ length: 8 }, (_, i) => [['xlrm', 250 + i * 71.6, 180], ['text', 250 + i * 71.6, 127, `OUT ${i + 17}`, 7.5]]).flat(),
        ['inlet', 68, 171], ['rocker', 144, 171], ['text', 104, 118, '100-240V ~ 50/60Hz', 7],
        ['din', 833, 184], ['din', 896, 184], ['text', 833, 150, 'MIDI IN 2', 6.5], ['text', 896, 150, 'MIDI OUT 2', 6.5],
        ['usba', 953, 195, true], ['usba', 984, 195, true], ['usba', 1014, 195, true], ['text', 984, 152, 'USB HOST', 7],
        ['ethercon', 1071, 192], ['ethercon', 1136, 192], ['text', 1103, 140, 'RTP-MIDI', 7],
      ],
    },
  });

  /* ------------------------------------------- recorders and players */

  const COPPER = '#dd9a6d';
  add('pb-utrack', PLAY, 'uTrack24 player-recorder', 1, (F) => {
    F.panel(COPPER, { finish: 'brushed' });
    shade(F, [[0, 'rgba(255,255,255,0.18)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.16)']]);
    // black ears either side of the copper face
    F.rect(0, 0, 66, F.H, '#0d0e10'); F.rect(1134, 0, 66, F.H, '#0d0e10');
    txt(F, 'uTrack 24', 178, 17, 8, '#1b1210');
    F.rect(105, 36, 22, 40, '#0d0e10', { r: 3 }); F.rect(110, 41, 12, 30, '#dfe2e6'); F.rect(113, 43, 6, 26, '#0b0c0e');
    F.rect(165, 27, 184, 62, '#1a1c1f', { r: 4 });
    F.rect(170, 31, 174, 54, '#a9c9d6', { r: 2 });
    left(F, '00:00:00 / 48kHz', 175, 40, 6, '#1b3440'); txt(F, 'uTrack24', 257, 62, 17, '#14303c'); F.line(175, 76, 339, 76, '#5d8493', 1.4);
    knobCap(F, 397, 60, 28, '#26282c', '#07080a');
    ['MENU', '\u2190', '\u2752'].forEach((t, i) => { F.rect(451, 27 + i * 22, 38, 17, '#101114', { r: 4 }); txt(F, t, 470, 36 + i * 22, 6, '#f0b48c'); });
    F.rect(503, 20, 398, 80, '#0b0c0e', { r: 5 });
    [['\u23ee', 541], ['\u23ed', 606], ['\u25a0', 672], ['\u25b6', 760], ['\u25cf', 850]].forEach(([t, x], i) => { const w = i === 3 ? 90 : i === 4 ? 78 : 56; F.rect(x - w / 2, 27, w, 44, '#17191d', { r: 6, stroke: '#34373d', sw: 1 }); txt(F, t, x, 50, i === 3 ? 22 : 18, '#f2f3f4'); });
    for (let i = 0; i < 24; i++) lamp(F, 522 + i * 15.6, 85, true, '#ff3b30', 2.8);
    txt(F, '1', 522, 96, 4, '#d5d7da'); txt(F, '24', 881, 96, 4, '#d5d7da');
    txt(F, 'PHONES', 950, 17, 5.2, '#1b1210'); knobCap(F, 950, 62, 30, '#33363c', '#08090b'); F.line(950, 62, 938, 82, '#f0b48c', 3);
    knobCap(F, 1022, 40, 16, '#26282c', '#07080a'); phones(F, 1048, 40, '#1b1210');
    jackRing(F, 1076, 38, 12); jackRing(F, 1076, 78, 12); txt(F, 'FOOT', 1048, 78, 4.6, '#1b1210');
    F.ears([], { line: false });
  }, {
    short: 'uTrack24', find: 'cymatic audio utrack 24 utrack24 multitrack recorder player playback usb interface madi',
    rear: {
      kind: 'layout', src: 122,
      parts: [
        ['dc', 50, 62], ['text', 50, 22, '12V DC', 6], ['usbb', 112, 62], ['text', 112, 22, 'USB', 6.5],
        ['bnc', 178, 62], ['bnc', 228, 62], ['text', 203, 22, 'WORD CLOCK IN / OUT', 6],
        ['plate', 262, 24, 158, 76, '#2a2c30'], ['text', 341, 40, 'CARD SLOT', 6.5], ['screw', 272, 62], ['screw', 410, 62],
        ['db25', 486, 38, 0.9], ['db25', 486, 86, 0.9], ['db25', 622, 38, 0.9], ['db25', 622, 86, 0.9], ['db25', 758, 38, 0.9], ['db25', 758, 86, 0.9],
        ['text', 486, 13, 'IN 1-8  /  OUT 1-8', 6], ['text', 622, 13, 'IN 9-16  /  OUT 9-16', 6], ['text', 758, 13, 'IN 17-24  /  OUT 17-24', 6],
        ['jack', 868, 62], ['jack', 918, 62], ['text', 893, 22, 'MONITOR L / R', 6], ['sticker', 970, 40, 120, 44],
      ],
    },
  });

  // the two BlackBox faces, set out like the real panel: 24 track meters and
  // lamps on the left, a lit control disc, buttons under a clear cover and a
  // tall colour screen at the right-hand end
  const blackBox = (rec) => (F) => {
    F.panel('#141518', { finish: 'satin' });
    shade(F, [[0, 'rgba(255,255,255,0.1)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.3)']]);
    F.rect(82, 8, 1040, 95, '#08090b', { r: 3, stroke: '#2c2f35', sw: 1 });
    // meters: three rows per track in groups of eight, then number and lamp
    const amber = [7, 11, 13, 16, 19, 20, 22], green = [7, 11, 13, 14, 16, 18, 19, 20, 22];
    for (let i = 0; i < 24; i++) {
      const x = 101 + (i % 8) * 14.9 + Math.floor(i / 8) * 123.6;
      [[23.5, null, '#ff3b30'], [35.5, amber, '#ffb02e'], [47.4, green, '#3ddc55']].forEach(([y, on, col]) => {
        const lit = on && on.includes(i);
        F.rect(x - 4.5, y - 2.4, 9, 4.8, lit ? col : '#23262b', { r: 1, stroke: lit ? null : '#3b3f46', sw: 0.6 });
      });
      txt(F, String(i + 1), x, 59.5, 5.6, '#c9ccd1');
      F.rect(x - 4.6, 69.5, 9.2, 9.2, rec ? '#e8333a' : '#3a1518', { r: 1.4 });
      F.rect(x - 2, 72.1, 4, 4, rec ? '#ffc2bd' : '#5a2327', { r: 1 });
    }
    lamp(F, 118, 91, true, '#ff3b30', 2.6);
    txt(F, 'DISK', 296, 91, 5.6, '#c9ccd1'); lamp(F, 316, 91, true, '#ffb02e', 2.6);
    txt(F, 'PLAYBACK LOCKOUT', 390, 91, 5.6, '#c9ccd1'); lamp(F, 440, 91, true, '#ffb02e', 2.6);
    txt(F, 'BlackBox', 545, 47, 19, '#4aa8ff'); txt(F, rec ? '24 TRACK RECORDER' : '24 TRACK PLAYER', 545, 68, 5.6, '#9da1a8');
    // the control disc on its clear plate, with its blue ring
    F.rect(628, 9, 98, 93, 'rgba(255,255,255,0.07)', { r: 5, stroke: 'rgba(255,255,255,0.28)', sw: 1.2 });
    F.circle(677, 55, 41, '#0b0c0f', { stroke: '#5b6068', sw: 1.6 });
    F.circle(677, 55, 36, F.p.radial(677 * F.k, 55 * F.k, 36 * F.k, [[0, '#30333a'], [0.75, '#1e2025'], [1, '#101114']]));
    F.circle(677, 55, 37.5, null, { stroke: 'rgba(70,140,255,0.9)', sw: 2.6 });
    F.circle(658, 23, 4, '#dfeaff'); F.circle(677, 55, 13, '#17181c', { stroke: '#4d525a', sw: 1.4 });
    raise(F, 677, 55, 41, '#1e2025');
    // the buttons under their clear cover
    F.rect(734, 9, 194, 93, 'rgba(255,255,255,0.045)', { r: 4, stroke: 'rgba(255,255,255,0.2)', sw: 1.2 });
    F.rect(884, 13.5, 31, 15, '#a3181f', { r: 2 });
    [['BACK', 752], ['MARK', 803], ['LOOP', 850], ['MENU', 899.5]].forEach(([t, x]) => txt(F, t, x, 21, 6.2, '#e4e6ea'));
    [[739, 44], [804, 44], [866, 50]].forEach(([x, w], i) => {
      const red = rec && i === 2;
      F.rect(x, 58, w, 34, red ? '#d3202a' : '#1d1f24', { r: 5, stroke: red ? '#ff7a70' : '#3c4048', sw: 1.2 });
      txt(F, i === 0 ? '\u25b6' : i === 1 ? '\u25a0' : rec ? '\u25cf' : '\u275a\u275a', x + w / 2, 75, i === 2 && !rec ? 10 : 16, i === 2 && !rec ? '#e8c33a' : '#d7dade');
    });
    // the screen
    F.rect(933, 8, 127, 91, '#050506', { r: 2 });
    const band = (y, h, col) => F.rect(935, y, 123, h, col);
    band(10, 12.5, '#9fd3f4'); txt(F, rec ? 'Black Box Recorder' : 'Black Box Player', 996, 16.5, 7, '#10283e');
    band(22.5, 16.5, '#d9b8d4'); left(F, 'SONG: 001 (unnamed)', 939, 31, 6.6, '#1b1c20', { max: 116 });
    band(39, 11.5, rec ? '#d62b30' : '#1f8f47'); txt(F, rec ? 'RECORD' : 'PLAY', 996, 45, 7.4, rec ? '#ffe14a' : '#ffffff');
    band(50.5, 18, '#d5eefc'); txt(F, '00:07:48.060', 996, 60, 11.5, '#10283e', { font: 'cond', max: 112 });
    band(68.5, 13.5, '#d9b8d4'); txt(F, rec ? 'Remaining disk: 7:42:10' : 'Set list 03 of 18', 996, 75.5, 6.4, '#1b1c20', { max: 118 });
    band(82, 15, '#e6cfe2'); left(F, '48k 24 int', 938, 86.5, 4.6, '#1b1c20'); left(F, 'OK', 1000, 86.5, 4.6, '#1b1c20'); left(F, 'Folder: 2027-01-02', 938, 93, 4.6, '#1b1c20'); left(F, '15:02:40', 1022, 93, 4.6, '#1b1c20');
    F.line(935, 89.8, 1058, 89.8, '#8a7a88', 0.7);
    blackEars(F, []);
  };
  const blackBoxBack = {
    kind: 'layout', src: 122,
    parts: [
      // a printed label, the power socket and MIDI at the left
      ...[[14, 130], [26, 118], [38, 132], [50, 96]].map(([y, w]) => ['plate', 20, y, w, 3.5, '#8f939a']),
      ['sticker', 20, 97, 104, 18], ['dc', 80, 78], ['text', 66, 63, '7.5-15V DC', 5.6], ['din', 132, 80], ['text', 134, 47, 'MIDI IN', 6.4],
      ['db9', 224, 88], ['text', 229, 62, '9-PIN CTRL', 6.4], ['jack', 306, 88], ['text', 308, 62, 'LTC / F.SW', 6.4],
      ['din', 372, 88], ['text', 373, 62, 'KEYBOARD', 6.4], ['usba', 434, 93], ['text', 436, 62, 'USB2 DISK', 6.4],
      ['rca', 492, 88, '#e9e7e2'], ['rca', 534, 88, '#c8372c'], ['text', 513, 62, 'IN - EXT CLK - OUT', 5.8],
      // loop-through inserts along the top, 24 on the left
      ['line', 172, 11, 300, 11], ['text', 388, 11, 'LOOP THRU INSERTS', 6.4], ['line', 476, 11, 570, 11],
      ...[185, 235, 285, 335, 385, 435, 485, 535].map((x, i) => [['jack', x, 35], ['text', x + 25, 22, String(24 - i), 6]]).flat(),
      // blank option plates over the three D-subs, then the headphone socket
      ...[605, 788, 969].map((x) => [['plate', x, 19, 116, 33, '#222328'], ['screw', x - 9, 36], ['screw', x + 125, 36]]).flat(),
      ['text', 663, 63, '17-24', 7], ['db25', 663, 89, 0.9], ['text', 846, 63, '9-16', 7], ['db25', 846, 89, 0.9], ['text', 1028, 63, '1-8', 7], ['db25', 1028, 89, 0.9],
      ['plate', 1128, 19, 46, 36, '#222328'], ['jack', 1150, 92], ['text', 1162, 66, 'PHONES', 5.6],
    ],
  };
  add('pb-bbr', PLAY, 'BlackBox recorder (24 track)', 1, blackBox(true), { short: 'BlackBox recorder', find: 'joeco joe co blackbox black box bbr1 recorder player playback multitrack backup 24 track', rear: blackBoxBack });
  add('pb-bbp', PLAY, 'BlackBox player (24 track)', 1, blackBox(false), { short: 'BlackBox player', find: 'joeco joe co blackbox black box bbp player playback backing tracks 24 track', rear: blackBoxBack });

  /* ------------------------------------------------------- MIDI interfaces */

  const CHAR = '#17181b';
  add('pb-mioxl', PLAY, 'mioXL MIDI interface', 1, (F) => {
    F.panel(SILVER, { finish: 'brushed' });
    // the black half, with its rounded near end
    const c = F.p.c, k = F.k;
    c.fillStyle = CHAR; c.beginPath(); c.moveTo(520 * k, 0); c.lineTo(1200 * k, 0); c.lineTo(1200 * k, F.H * k); c.lineTo(520 * k, F.H * k); c.quadraticCurveTo(478 * k, (F.H / 2) * k, 520 * k, 0); c.fill();
    left(F, 'mio', 28, 32, 17, '#141518'); left(F, 'XL', 65, 23, 7, '#141518');
    F.rect(77, 25, 314, 60, '#08090b', { r: 4 });
    ['USB-DAW', 'RTP-MIDI', 'DIN-MIDI', 'USB-MIDI'].forEach((t, i) => { const x = 104 + i * 25.5; txt(F, t, x, 35, 3.6, '#c9ccd1', { max: 24 }); F.rect(x - 7, 42, 14, 4.6, i === 0 ? '#ff4136' : i === 2 ? '#9fe83c' : '#33353a', { r: 2 }); F.rect(x - 7, 65, 14, 4.6, i < 2 ? '#9fe83c' : '#33353a', { r: 2 }); txt(F, `Mem ${i + 1}`, x, 76, 3.6, '#c9ccd1'); });
    txt(F, '1   Preset 1', 290, 55, 8.5, '#f4f6f9', { max: 110 });
    knobCap(F, 443, 55, 31, '#d5d7db', '#8a8e95');
    [515, 568, 634, 687, 754, 808, 872, 926].forEach((x, i) => { dinSocket(F, x, 59, 23); txt(F, i % 2 ? 'Out' : 'In', x, 93, 5, '#d9a15a'); });
    [['DIN 7', 541], ['DIN 8', 660], ['DIN 9', 754], ['DIN 10', 808], ['DIN 11', 872], ['DIN 12', 926]].forEach(([t, x]) => txt(F, t, x, 27, 5.4, '#d9a15a', { max: 48 }));
    [977, 1005, 1032, 1059].forEach((x) => usbA(F, x, 63, 13, 36));
    txt(F, 'USB-MIDI Host', 1018, 93, 4.8, '#d9a15a');
    usbB(F, 1097, 66); txt(F, 'USB-DAW', 1097, 93, 4.8, '#d9a15a');
    F.ears([], { line: false });
  }, {
    short: 'mioXL', find: 'iconnectivity mioxl mio xl midi interface router rtp playback 12 port',
    rear: {
      kind: 'layout', src: 136,
      parts: [
        ['ethercon', 54, 74], ['text', 54, 126, 'RTP-MIDI', 7],
        ...[122, 152, 182, 212, 242, 273].map((x) => ['usba', x, 86, true]), ['text', 197, 42, 'USB-MIDI Host', 7],
        ...[[362, 420], [495, 553], [629, 688], [761, 819], [894, 951], [1026, 1085]].map(([a, b], i) => [['din', a, 78], ['din', b, 78], ['text', a, 42, 'In', 6], ['text', (a + b) / 2, 42, `DIN ${i + 1}`, 6.5], ['text', b, 42, 'Out', 6]]).flat(),
        ['dc', 1157, 71], ['screw', 1157, 40], ['screw', 1157, 102],
      ],
    },
  });

  add('pb-mioxm', PLAY, 'mioXM MIDI interface (half rack)', 1, (F) => {
    F.panel(SILVER, { finish: 'brushed' });
    const c = F.p.c, k = F.k;
    c.fillStyle = CHAR; c.beginPath(); c.moveTo(308 * k, 0); c.lineTo(600 * k, 0); c.lineTo(600 * k, F.H * k); c.lineTo(308 * k, F.H * k); c.quadraticCurveTo(270 * k, (F.H / 2) * k, 308 * k, 0); c.fill();
    left(F, 'mio', 34, 26, 19, '#141518'); left(F, 'XM', 78, 16, 7.5, '#141518');
    F.rect(107, 18, 154, 72, '#08090b', { r: 8 });
    ['USB-DAW', 'RTP-MIDI', 'DIN-MIDI', 'USB-MIDI'].forEach((t, i) => { const x = 139 + i * 30; txt(F, t, x, 31, 4.2, '#d5d7da', { max: 28 }); F.rect(x - 7, 37, 14, 5, '#3a3c42', { r: 2.4 }); txt(F, `Mem ${i + 1}`, x, 61, 4.2, '#d5d7da'); F.rect(x - 7, 68, 14, 5, i === 0 ? '#9fe83c' : '#3a3c42', { r: 2.4 }); });
    F.rect(41, 68, 36, 15, '#101114', { r: 7.5 }); F.rect(45, 71, 28, 9, '#23252a', { r: 4.5 });
    txt(F, 'DIN 1', 365, 23, 6.4, '#d9a15a'); dinSocket(F, 334, 60, 26); dinSocket(F, 397, 60, 26); txt(F, 'In', 334, 97, 5.6, '#d9a15a'); txt(F, 'Out', 397, 97, 5.6, '#d9a15a');
    rj45(F, 480, 66); txt(F, 'RTP-MIDI', 480, 96, 5.4, '#d9a15a');
    usbB(F, 544, 66, 1.05); txt(F, 'USB-DAW', 544, 96, 5.4, '#d9a15a');
    F.ears([], { line: false });
  }, {
    half: true,
    short: 'mioXM', find: 'iconnectivity mioxm mio xm midi interface half rack rtp playback',
    rear: {
      kind: 'layout', src: 222,
      parts: [
        ['text', 186, 52, 'USB-MIDI Host', 18], ...[109, 165, 220, 278].map((x) => ['usba', x, 132, true]),
        ...[[392, 512, 'DIN 2'], [634, 756, 'DIN 3'], [881, 1003, 'DIN 4']].map(([a, b, n]) => [['din', a, 122], ['din', b, 122], ['text', a - 12, 52, 'In', 15], ['text', (a + b) / 2, 52, n, 15], ['text', b + 12, 52, 'Out', 15]]).flat(),
        ['dc', 1101, 97], ['screw', 1101, 52], ['screw', 1155, 148],
      ],
    },
  });

  /* ------------------------------------------- Apollo rack interfaces */

  const ALU = '#d5d7da';
  // the meter window: channel columns, clock, rate and monitor readouts
  const meters = (F, x0, x1, chans, first) => {
    F.rect(x0, 14, x1 - x0, 81, '#111215', { r: 4 });
    left(F, 'INPUT', x0 + 8, 20, 4, '#e8e9eb'); left(F, 'MIC', x0 + 10, 30, 4.4, '#e8e9eb');
    const a = x0 + (chans > 8 ? 22 : 36), b = x1 - 130;
    const step = (b - a) / Math.max(8, chans);
    for (let i = 0; i < chans; i++) {
      const x = a + (i + 0.5) * step;
      if (i < first) txt(F, String(i + 1), x, 21, 5, '#f2f3f4');
      for (let j = 0; j < 12; j++) F.rect(x - step * 0.4, 28 + j * 5.4, step * 0.8, 2.6, '#2b2d33');
    }
    const cx = x1 - 112;
    txt(F, 'CLOCK', cx, 22, 4.4, '#e8e9eb'); txt(F, 'INT', cx, 36, 5.4, '#ffffff'); txt(F, 'METER', cx, 62, 4.4, '#e8e9eb'); txt(F, 'IN', cx, 76, 5.4, '#ffffff');
    txt(F, 'RATE', x1 - 78, 22, 4.4, '#e8e9eb'); txt(F, '48', x1 - 78, 36, 5.4, '#ffffff');
    txt(F, 'MONITOR', x1 - 34, 22, 4.4, '#e8e9eb');
    for (let j = 0; j < 10; j++) { F.rect(x1 - 49, 30 + j * 6, 12, 2.4, '#2b2d33'); F.rect(x1 - 29, 30 + j * 6, 12, 2.4, '#2b2d33'); }
    [x1 - 140, x1 - 96, x1 - 60].forEach((x) => F.line(x, 18, x, 92, '#34373e', 1));
  };
  const pill = (F, x, y, on, col = '#9a9ea5') => {
    F.rect(x - 11, y - 5, 22, 10, col, { r: 5, stroke: 'rgba(0,0,0,0.35)', sw: 1 });
    F.circle(x + 5, y, 3, on ? '#f1c232' : '#3a3c41');
  };
  // a big knob in its ring of light
  const ringKnob = (F, x, y, col) => {
    F.circle(x, y, 38, '#101114');
    const c = F.p.c, k = F.k;
    c.strokeStyle = col; c.lineWidth = 5 * k;
    c.beginPath(); c.arc(x * k, y * k, 30 * k, PI * 0.75, PI * 2.25); c.stroke();
    knobCap(F, x, y, 22, '#d9dbde', '#8a8e95');
  };
  const toggle = (F, x, y) => {
    F.circle(x, y, 12, F.p.radial(x * F.k, y * F.k, 12 * F.k, [[0, '#f4f5f7'], [0.5, '#a9adb2'], [1, '#55585c']]), { stroke: '#2a2a2c', sw: 1 });
    F.line(x, y, x + 2, y - 15, '#c9ccd1', 7); F.circle(x + 2, y - 15, 5, '#e9ebee', { stroke: '#7b7f85', sw: 1 });
  };
  const apollo = (model, o) => (F) => {
    F.panel(ALU, { finish: 'brushed' });
    shade(F, [[0, 'rgba(255,255,255,0.2)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.1)']]);
    const ink2 = '#23242a';
    left(F, 'apollo', o.nameX, 27, 14, ink2, { max: 52 }); left(F, `| ${model}`, o.nameX + 55, 27, 14, ink2, { max: 40 });
    if (o.preamp) {
      txt(F, 'HI-Z 1', 216, 59, 4.6, ink2); jackRing(F, 216, 78, 12); txt(F, 'HI-Z 2', 263, 59, 4.6, ink2); jackRing(F, 263, 78, 12);
      txt(F, 'PREAMP', 343, 8, 5, ink2); ringKnob(F, 343, 56, '#7ed321');
      [['INPUT', 409, 25, false], ['HPF', 440, 25, false], ['+48V', 409, 55, o.lit], ['PAD', 440, 55, o.lit], ['\u00f8', 409, 86, o.lit], ['LINK', 440, 86, o.lit]]
        .forEach(([t, x, y, on]) => { txt(F, t, x, y - 11, 4.4, ink2); pill(F, x, y, on); });
    }
    meters(F, o.win[0], o.win[1], o.chans, o.first);
    [['METER', 24], ['ALT', 54], ['FCN', 85]].forEach(([t, y], i) => { txt(F, t, 844, y - 11, 4.4, ink2); pill(F, 844, y, i === 1 && o.alt); });
    txt(F, 'MONITOR', 911, 8, 5, ink2); ringKnob(F, 911, 57, o.ring);
    if (o.hp) {
      [['HP 1', 990], ['HP 2', 1036]].forEach(([t, x]) => { txt(F, t, x, 9, 4.6, ink2); knobCap(F, x, 32, 16, '#d9dbde', '#8a8e95'); jackRing(F, x, 76, 12); });
    }
    txt(F, 'POWER', 1094, 33, 4.6, ink2); toggle(F, 1094, 58); txt(F, 'OFF', 1094, 78, 4.6, ink2);
    F.ears([], { line: false });
    [[78, 20], [78, 90], [1121, 20], [1121, 89]].forEach(([x, y]) => head(F, x, y, 7.5, '#3a3c40'));
  };
  // the back of each Apollo: power, digital and clock on the left, then its I/O
  const aBack = (adat, parts) => ({
    kind: 'layout', src: 110,
    parts: [
      ['xlrm', 51, 57], ['text', 49, 13, 'POWER IN', 6],
      ...(adat ? [114, 158, 202, 246].map((x) => ['tos', x, 31]).concat([['text', 180, 10, 'ADAT S/MUX', 6]]) : []),
      ['usbc', 161, 84], ['usbc', 240, 84], ['text', 137, 84, '\u26a1', 11], ['text', 216, 84, '\u26a1', 11], ['text', 200, 101, 'THUNDERBOLT 3', 5.5],
      ['bnc', 319, 40], ['bnc', 364, 40], ['text', 341, 72, 'WORD CLOCK', 6], ['plate', 277, 24, 14, 18, '#5c6068'], ['text', 284, 13, 'TERM', 4.5],
      ...parts,
    ],
  });

  add('pb-x8', IO, 'Apollo x8', 1, apollo('x8', { nameX: 196, preamp: true, win: [480, 804], chans: 8, first: 8, ring: '#7ed321', hp: true }), {
    short: 'Apollo x8', find: 'universal audio uad apollo x8 interface playback thunderbolt converter rack',
    rear: aBack(true, [
      ['rca', 424, 40, '#e9e7e2'], ['rca', 424, 82, '#c8372c'], ['text', 424, 12, 'S/PDIF', 6],
      ...[480, 525, 572, 617, 664, 709, 754, 800, 846].flatMap((x) => [['jack', x, 31], ['jack', x, 82]]),
      ['box', 644, 12, 40, 90], ['text', 664, 57, 'MONITOR', 5], ['text', 548, 57, 'LINE OUTPUT', 5.5], ['text', 777, 57, 'LINE INPUT', 5.5],
      ...[925, 998, 1073, 1144].map((x) => ['xlrf', x, 62]), ['text', 1035, 12, 'MIC INPUT', 6.5],
    ]),
  });
  add('pb-x8p', IO, 'Apollo x8p', 1, apollo('x8p', { nameX: 196, preamp: true, lit: true, win: [480, 804], chans: 8, first: 2, ring: '#7ed321', hp: true }), {
    short: 'Apollo x8p', find: 'universal audio uad apollo x8p interface playback thunderbolt preamp rack',
    rear: aBack(true, [
      ['jack', 411, 28], ['jack', 411, 82], ['box', 390, 10, 44, 92], ['text', 411, 57, 'MONITOR', 5],
      ['db25', 506, 32, 0.9], ['db25', 506, 80, 0.9], ['text', 506, 10, 'LINE OUT 1-8', 6.5], ['text', 506, 57, 'LINE IN 1-8', 6.5],
      ...[621, 694, 769, 844, 919, 994, 1069, 1141].map((x) => ['combo', x, 62]), ['text', 881, 12, 'MIC/LINE INPUT', 6.5],
    ]),
  });
  add('pb-x16', IO, 'Apollo x16', 1, apollo('x16', { nameX: 218, preamp: false, alt: false, win: [350, 806], chans: 16, first: 16, ring: '#ff3b30', hp: false }), {
    short: 'Apollo x16', find: 'universal audio uad apollo x16 interface playback thunderbolt converter rack',
    rear: aBack(false, [
      ['xlrm', 551, 68], ['xlrf', 622, 68], ['text', 586, 20, 'AES/EBU', 6.5],
      ['xlrm', 729, 68], ['xlrm', 795, 68], ['text', 762, 20, 'MONITOR OUTPUT', 6.5],
      ['db25', 938, 34, 0.9], ['db25', 938, 84, 0.9], ['db25', 1099, 34, 0.9], ['db25', 1099, 84, 0.9],
      ['text', 938, 13, 'LINE OUT 9-16', 6], ['text', 938, 62, 'LINE OUT 1-8', 6], ['text', 1099, 13, 'LINE IN 9-16', 6], ['text', 1099, 62, 'LINE IN 1-8', 6],
    ]),
  });
})();
