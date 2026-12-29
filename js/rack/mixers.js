/*
 * Rack mixers (Mike, 29 Dec): digital and analogue desks that go in a 19" rack.
 * Original drawings laid out from product photos and manuals. Model names only:
 * no maker logos or wordmarks. Fronts use the 1200 px panel (1U = 110.5 px);
 * backs are drawn in inches with the connectors from rear.js.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const R = SP.rackUnits;
  const { add } = R;
  const GROUP = 'Rack mixers';
  const WHITE = '#eef0f2', FAINT = '#b6bac1';

  const label = (F, t, x, y, size = 6, col = FAINT) => F.text(t, x, y, size, col);
  // photo pixels to panel pixels: the photo's box (x0, y0, w, h) onto (px, py, pw, ph)
  const onto = ([x0, y0, w, h], [px, py, pw, ph]) => ({ X: (x) => px + ((x - x0) * pw) / w, Y: (y) => py + ((y - y0) * ph) / h });
  const box = (F, m, a, b, c, d, fill, o) => F.rect(m.X(a), m.Y(b), m.X(c) - m.X(a), m.Y(d) - m.Y(b), fill, o);
  const socket = (F, x, y, w, h) => { F.rect(x - w / 2, y - h / 2, w, h, '#c9ccd1', { r: 2 }); F.rect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, '#0c0d0f'); };
  const rj45 = (F, x, y) => { F.rect(x - 17, y - 16, 34, 32, '#c4c8ce', { r: 3 }); F.rect(x - 12, y - 9, 24, 19, '#101113'); F.rect(x - 6, y + 10, 12, 4, '#101113'); };
  const din = (F, x, y, r = 20) => { F.circle(x, y, r, '#a5a9af'); F.circle(x, y, r * 0.76, '#0e0f11'); [-60, -30, 0, 30, 60].forEach((a) => F.circle(x + Math.sin((a * Math.PI) / 180) * r * 0.45, y + Math.cos((a * Math.PI) / 180) * r * 0.45 - 1, 2.4, '#d0d3d8')); };
  const ring = (F, x, y, r, col) => { F.circle(x, y, r + 4, 'rgba(0,0,0,0.55)'); F.circle(x, y, r, col); F.circle(x, y, r * 0.62, '#141417'); };
  const antenna = (F, x, y0, y1) => { F.circle(x, y1, 15, '#0c0d0f', { stroke: '#3c3f45', sw: 1.5 }); F.rect(x - 6, y0, 12, y1 - y0, '#141518', { r: 5, stroke: '#404349', sw: 1 }); };
  // a touchscreen drawn as a mixer page: a title bar and channel strips
  const page = (F, x, y, w, h, top, bg, strip, n = 8) => {
    F.rect(x, y, w, h, bg);
    F.rect(x, y, w, h * 0.13, top);
    const step = w / n;
    for (let i = 0; i < n; i++) {
      const sx = x + i * step;
      F.rect(sx + 3, y + h * 0.17, step - 6, h * 0.1, strip);
      F.line(sx + step / 2, y + h * 0.32, sx + step / 2, y + h * 0.84, 'rgba(0,0,0,0.45)', 3);
      F.rect(sx + step / 2 - 9, y + h * (0.42 + ((i * 7) % 5) * 0.07), 18, h * 0.055, '#e9edf2', { r: 2 });
      F.rect(sx + 4, y + h * 0.87, step - 8, h * 0.1, 'rgba(255,255,255,0.75)');
    }
    F.rect(x, y, w, h, F.p.grad(x * F.k, y * F.k, (x + w * 0.4) * F.k, (y + h) * F.k, [[0, 'rgba(255,255,255,0.14)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.08)']]));
  };
  // a combo socket a little under full size, in inches, where they sit tight
  const combo = (p, x, y) => {
    p.circle(x, y, 0.4, '#0c0d0f', { stroke: '#52565d', sw: 0.035 });
    p.circle(x, y, 0.29, '#17181b');
    p.circle(x, y, 0.11, '#050506', { stroke: '#666a71', sw: 0.022 });
    [[-0.18, -0.07], [0.18, -0.07], [0, 0.2]].forEach(([dx, dy]) => p.circle(x + dx, y + dy, 0.036, '#050506', { stroke: '#6b6f76', sw: 0.01 }));
    p.screw(x - 0.33, y - 0.35, 0.04); p.screw(x + 0.33, y + 0.35, 0.04);
  };
  // chassis narrower than the rack, held by black ears
  const narrow = (F, x0, x1, body = '#1d1f23') => {
    F.rect(0, 0, F.W, F.H, '#0b0c0e');
    [[0, x0], [x1, F.W - x1]].forEach(([x, w]) => F.rect(x, 0, w, F.H, F.p.grad(0, 0, 0, F.H * F.k, [[0, '#2c2e33'], [1, '#141519']]), { stroke: 'rgba(255,255,255,0.12)', sw: 1 }));
    F.ears();
    F.rect(x0, 2, x1 - x0, F.H - 4, F.p.grad(0, 0, 0, F.H * F.k, [[0, '#2a2d33'], [0.2, body], [1, '#141519']]), { r: 8, stroke: '#45484f', sw: 1.5 });
  };

  /* ------------------------------------------------------- X32 Rack, 3U */

  add('mx-x32rack', GROUP, 'X32 Rack digital mixer', 3, (F) => {
    const m = onto([0, 0, 1140, 338], [0, 0, F.W, F.H]), { X, Y } = m;
    F.panel('#6a6470', { finish: 'satin' });
    F.ears();
    [28, 1114].forEach((x) => F.handle(X(x), Y(32), Y(304), { w: 15 }));
    const island = (a, b, c, d) => box(F, m, a, b, c, d, '#36323d', { r: 8, stroke: 'rgba(0,0,0,0.5)', sw: 1.5 });
    island(55, 178, 162, 320); island(195, 28, 305, 325); island(845, 26, 955, 170); island(845, 178, 955, 322); island(990, 26, 1090, 196);
    F.text('X32 RACK', X(122), Y(128), 17, WHITE);
    label(F, 'DIGITAL MIXER', X(122), Y(152), 5.6);
    label(F, 'USB', X(105), Y(188));
    F.button(X(105), Y(212), 34, 29, '#3fe08a', { lit: true });
    label(F, 'DATA / AUDIO', X(105), Y(262), 5);
    socket(F, X(105), Y(282), 42, 21);
    // the channel strip: number, layer lamps, encoder, solo, mute, level
    F.lcd(X(250), Y(34), 26, 27, { lines: ['1'], bg: '#150405', fg: '#ff4236' });
    ['IN', 'AUX/FX', 'BUS', 'DCA', 'MAIN', 'MATRIX'].forEach((t, i) => { F.led(X(222), Y(74 + i * 12.6), i ? '#4d6b52' : '#2fe05a', 3.2); label(F, t, X(245), Y(74 + i * 12.6), 4); F.rect(X(270), Y(71 + i * 12.6), 18, 4, i > 3 ? '#8a7a2a' : '#2f6b42'); });
    F.knob(X(245), Y(160), 20, 'black', { a: 20, scale: false });
    label(F, 'SOLO', X(215), Y(188)); label(F, 'MUTE', X(279), Y(188));
    F.button(X(215), Y(211), 34, 28, '#f2a66b'); F.button(X(279), Y(211), 34, 28, '#f27b7b');
    label(F, 'CHANNEL LEVEL', X(246), Y(235), 5);
    F.knob(X(246), Y(283), 34, 'black', { a: -20 }); F.circle(X(246), Y(266), 4, '#ff4236');
    // the touchscreen, its page keys and meters
    box(F, m, 318, 30, 830, 320, '#131218', { r: 18, stroke: '#4a4652', sw: 2 });
    ['HOME', 'METERS', 'ROUTING', 'LIBRARY', 'EFFECTS'].forEach((t, i) => { F.button(X(357), Y(90 + i * 32), 46, 20, '#3b3a43'); label(F, t, X(357), Y(90 + i * 32), 4.3, WHITE); });
    ['SETUP', 'MONITOR', 'SCENES', 'MUTE GRP', 'UTILITY'].forEach((t, i) => { F.button(X(790), Y(90 + i * 32), 46, 20, '#3b3a43'); label(F, t, X(790), Y(90 + i * 32), 4.3, WHITE); });
    page(F, X(400), Y(68), X(678) - X(400), Y(236) - Y(68), '#4d78b4', '#9dbbe6', '#dfeaf8', 6);
    for (let i = 0; i < 12; i++) { [712, 737].forEach((x) => F.rect(X(x), Y(76 + i * 12.4), 14, 6, i < 2 ? '#6b2a26' : i < 4 ? '#6b5b1e' : '#2f8f55')); }
    [378, 440, 505, 570, 636, 700].forEach((x, i) => F.knob(X(x), Y(291), 21, 'black', { a: -60 + i * 25, scale: false }));
    box(F, m, 738, 254, 820, 306, '#24222a', { r: 6 });
    [[779, 262, '▲'], [751, 280, '◀'], [807, 280, '▶'], [779, 297, '▼']].forEach(([x, y, t]) => F.text(t, X(x), Y(y), 8, FAINT));
    // talk, clear solo and main level
    label(F, 'TALK LEVEL', X(900), Y(40), 5); F.knob(X(898), Y(72), 22, 'black', { a: -40 });
    F.button(X(898), Y(145), 32, 27, '#8ea0c4');
    label(F, 'CLEAR SOLO', X(900), Y(188), 5); F.button(X(898), Y(211), 32, 27, '#e8a9a4');
    label(F, 'MAIN LR LEVEL', X(899), Y(235), 4.6); F.knob(X(898), Y(279), 33, 'black', { a: 30 }); F.circle(X(898), Y(262), 4, '#ff4236');
    label(F, 'MONITOR LEVEL', X(1040), Y(40), 5); F.knob(X(1038), Y(72), 22, 'black', { a: -10 });
    label(F, 'PHONES', X(1040), Y(128), 4.6); F.jack(X(1038), Y(170), 19);
    label(F, 'POWER', X(1038), Y(240), 5); F.rocker(X(1038), Y(280), 36, 46, '#131316');
  }, { find: 'behringer x32 rack digital mixer desk midas m32 aes50', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    const X = (x) => x0 + ((x - 5) / 1305) * (x1 - x0), Y = (y) => 0.05 + ((y - 180) / 396) * (h - 0.1);
    const frame = (a, b, c, d) => p.rect(X(a), Y(b), X(c) - X(a), Y(d) - Y(b), null, { stroke: '#d3d6dc', sw: 0.02, r: 0.08 });
    p.rect(x0, 0.02, x1 - x0, h - 0.04, p.grad(0, 0, 0, h, [[0, '#6c6774'], [1, '#504b58']]), { r: 0.08 });
    frame(10, 192, 176, 326); K.label(p, 'TALKBACK / MONITOR', X(92), Y(202));
    K.xlr(p, X(55), Y(262), false, 'MIC', true); K.jack(p, X(132), Y(238), 'L'); K.jack(p, X(132), Y(300), 'R');
    frame(184, 192, 655, 326); K.label(p, 'AUX IN', X(212), Y(202)); K.label(p, 'AUX OUT', X(214), Y(319));
    [[612, 1], [555, 2], [495, 3], [437, 4], [378, 5], [222, 6]].forEach(([x, n]) => { K.jack(p, X(x), Y(240), ''); K.jack(p, X(x), Y(297), ''); K.label(p, String(n), X(x), Y(268)); });
    [[276, '#c8372c'], [320, '#e9e7e2']].forEach(([x, col]) => { K.rca(p, X(x), Y(240), col); K.rca(p, X(x), Y(297), col); });
    frame(10, 332, 655, 446);
    [48, 130, 208, 288, 372, 452, 532, 614].forEach((x, i) => K.xlr(p, X(x), Y(384), true, `OUT ${8 - i}`, true));
    frame(668, 192, 1302, 446);
    [1258, 1180, 1100, 1022, 945, 865, 787, 707].forEach((x, i) => { K.xlr(p, X(x), Y(258), false, `IN ${i + 1}`, true); K.xlr(p, X(x), Y(378), false, `IN ${i + 9}`, true); });
    K.iec(p, X(62), Y(500), 'AC INPUT', true);
    p.rect(X(150), Y(462), X(632) - X(150), Y(562) - Y(462), '#605b68', { stroke: '#c0c3c9', sw: 0.02, r: 0.05 });
    K.label(p, '32 CHANNEL USB AUDIO INTERFACE', X(390), Y(478));
    [185, 560].forEach((x) => p.screw(X(x), Y(522), 0.1, '#c9ccd1'));
    K.usbb(p, X(454), Y(520));
    K.ethercon(p, X(672), Y(512), 'ETHERNET');
    K.din(p, X(736), Y(505), 'MIDI IN'); K.din(p, X(822), Y(505), 'OUT');
    K.ethercon(p, X(890), Y(512), 'ULTRANET');
    K.ethercon(p, X(975), Y(505), 'AES50 B'); K.ethercon(p, X(1052), Y(505), 'AES50 A');
    K.label(p, 'X32 RACK', X(1205), Y(520));
  } } });

  /* ------------------------------------------------------- WING Rack, 4U */

  // drawn to the maker's front and back photos (2x panel pixels on the front)
  add('mx-wingrack', GROUP, 'WING Rack digital mixer', 4, (F) => {
    const m = onto([0, 0, 2400, 884], [0, 0, F.W, F.H]), { X, Y } = m;
    const S = F.W / 2400;
    const t = (s, x, y, size, col = WHITE, o) => F.text(s, X(x), Y(y), size * S, col, o);
    const r = (x0, y0, x1, y1, fill, o = {}) => box(F, m, x0, y0, x1, y1, fill, { ...o, r: (o.r || 0) * S, sw: (o.sw || 2) * S });
    const dot = (x, y, rad, fill, o) => F.circle(X(x), Y(y), rad * S, fill, o);
    F.panel('#131416', { finish: 'matte' });
    F.ears();
    // the moulded end handles, and the face between them
    [115, 2283].forEach((x) => F.handle(X(x), Y(18), Y(862), { w: 40 * S, col: 'black' }));
    r(146, 6, 2254, 878, '#1b1c20', { r: 16, stroke: '#34363c' });

    // the page keys down the left, HOME lit
    [['HOME', 127], ['EFFECTS', 221], ['METERS', 314], ['ROUTING', 408], ['SETUP', 502], ['LIBRARY', 596], ['UTILITY', 690]].forEach(([s, y]) => {
      const on = s === 'HOME';
      r(207, y - 32, 293, y + 32, '#0b0c0e', { r: 10, stroke: '#3c3f46' });
      r(215, y - 24, 285, y + 24, on ? '#123a1c' : '#202127', { r: 6, stroke: on ? '#37e06a' : '#6d7079', sw: 3 });
      t(s, 250, y, s.length > 6 ? 14 : 16, on ? '#7dffa0' : '#e4e6ee', { max: 66 * S });
    });

    // the touchscreen
    r(362, 104, 1446, 782, '#050506', { r: 8, stroke: '#3a3d45' });
    r(368, 110, 1440, 776, '#24262b');
    r(368, 110, 760, 163, '#f233e8');
    r(376, 117, 426, 157, '#1b1c20');
    t('1', 401, 137, 30, '#f233e8');
    t('KICK IN', 550, 137, 30, '#141418');
    r(766, 110, 856, 163, '#3a3d44');
    [[812, 120, '48K'], [842, 120, 'INT']].forEach(([x, y, s]) => { r(x - 13, y - 8, x + 13, y + 8, '#37d46a'); t(s, x, y, 10, '#0c1a10'); });
    [805, 823, 841].forEach((x, i) => { r(x - 7, 130, x + 7, 143, '#8d9098'); t('ABC'[i], x, 137, 9, '#1b1c20'); });
    r(862, 110, 915, 163, '#3a3d44'); r(882, 122, 896, 150, '#f4cf2c', { r: 3 });
    r(922, 110, 978, 163, '#3a3d44');
    [940, 962].forEach((x, i) => { r(x - 9, 126, x + 9, 148, null, { stroke: '#e8eaee', sw: 2 }); t(String(i + 1), x, 137, 12); });
    [[1224, 'TOOLS'], [1286, 'SETTINGS']].forEach(([x, s]) => { r(x - 26, 110, x + 26, 163, '#3a3d44'); dot(x, 130, 9, null, { stroke: '#e8eaee', sw: 2.4 * S }); t(s, x, 152, 9, '#e8eaee', { max: 48 * S }); });
    r(1322, 110, 1440, 163, '#3a3d44'); t('12:00', 1381, 129, 22); t('29-12', 1381, 151, 13, '#c6c9d1');
    r(1335, 172, 1440, 220, '#3a3d44'); t('SAFE', 1402, 196, 17);
    // the channel strip down the left of the screen
    r(368, 170, 448, 224, null, { stroke: '#f4e04a', sw: 4 }); t('HOME', 408, 197, 21, '#f4f5f7', { max: 70 * S });
    [[232, 286], [292, 346], [355, 408], [416, 470], [476, 550], [558, 614], [620, 678], [684, 738]].forEach(([a, b]) => r(369, a, 448, b, '#3a3d44'));
    [['INV', 408, 242], ['LC', 381, 259], ['HC', 408, 259], ['TILT', 381, 276], ['DLY', 408, 276]].forEach(([s, x, y]) => { r(x - 11, y - 7, x + 11, y + 7, s === 'LC' ? '#49c6f2' : '#8d9098'); t(s, x, y, 8, '#15161a', { max: 20 * S }); });
    [['GATE', 306], ['NSTR', 430], ['FX 1', 491], ['FX 9', 573]].forEach(([s, y]) => { r(372, y - 11, 420, y + 11, '#f4cf2c'); t(s, 396, y, 12, '#161616', { max: 44 * S }); });
    t('*MASTER*', 408, 522, 14, '#f4f5f7', { max: 74 * S }); t('LIMITER', 414, 603, 14, '#f4f5f7', { max: 62 * S });
    F.line(X(372), Y(400), X(393), Y(386), '#f4cf2c', 2.6 * S); F.line(X(393), Y(386), X(420), Y(382), '#f4cf2c', 2.6 * S); F.line(X(420), Y(382), X(445), Y(370), '#f4cf2c', 2.6 * S);
    dot(388, 646, 17, null, { stroke: '#cdea3a', sw: 7 * S });
    for (let i = 0; i < 6; i++) r(426, 668 - i * 8, 444, 673 - i * 8, i < 4 ? '#37d46a' : '#6c7076');
    for (let i = 0; i < 16; i++) r(373 + i * 4.6, 690, 376 + i * 4.6, 728, i === 8 ? '#f0455a' : '#6c7076');
    [[180, 'DRUMZ'], [197, 'MGRP.1']].forEach(([y, s]) => { r(460, y - 8, 522, y + 7, '#f59a20'); t(s, 491, y, 10, '#161616', { max: 56 * S }); });
    [[292, '#f59a20'], [355, '#49c6f2'], [416, '#f59a20'], [478, '#f233e8'], [560, '#f233e8']].forEach(([y, col]) => r(470, y + 3, 518, y + 51, col, { r: 4 }));
    r(466, 684, 522, 737, '#3a3d44'); dot(494, 711, 11, null, { stroke: '#cfd2d8', sw: 4 * S });
    // the page: tabs, input, EQ, filter, main and level
    [['OVERVIEW', 601, 733], ['ICON/COLOR', 737, 869], ['NAME', 873, 1004], ['TAGS', 1008, 1141]].forEach(([s, a, b], i) => { r(a, 172, b, 217, i ? '#3a3d44' : '#4a4d55'); t(s, (a + b) / 2, 196, 18, i ? '#d5d7de' : '#f4e04a', { max: (b - a - 8) * S }); });
    r(601, 172, 733, 177, '#f4e04a');
    const head = (s, a, b, y) => { r(a, y, b, y + 53, '#4a4d55'); t(s, (a + b) / 2, y + 27, 21, '#f4f5f7', { max: (b - a - 10) * S }); };
    head('INPUT', 601, 1110, 232); head('EQ', 601, 1110, 488); head('FILTER', 1116, 1248, 232); head('MAIN', 1116, 1248, 488); head('LEVEL', 1255, 1439, 232);
    r(601, 292, 1110, 481, '#41444b'); r(1116, 292, 1248, 481, '#41444b'); r(1116, 548, 1248, 738, '#41444b'); r(1255, 292, 1439, 738, '#41444b');
    r(616, 307, 708, 398, '#5a5e66'); r(618, 309, 706, 326, '#49c6f2'); t('A1', 662, 387, 18, '#63d2ff'); dot(692, 336, 7, null, { stroke: '#f4f5f7', sw: 2.4 * S });
    dot(744, 353, 15, null, { stroke: '#b9bcc4', sw: 3 * S }); F.line(X(744), Y(340), X(744), Y(352), '#b9bcc4', 3 * S); t('+48V', 744, 388, 13, '#b9bcc4');
    r(627, 418, 697, 463, '#5a5e66', { r: 4 }); t('MUTE', 662, 441, 17);
    [[780, 'GAIN'], [946, 'TRIM']].forEach(([x, s]) => { r(x, 305, x + 150, 360, '#2c2e34'); dot(x + 29, 333, 19, null, { stroke: '#e8eaee', sw: 5 * S }); r(x + 18, 347, x + 42, 358, '#2c2e34'); t(s, x + 98, 320, 15); t('0.0 dB', x + 98, 343, 21); });
    r(786, 370, 924, 413, '#17181c'); F.line(X(804), Y(405), X(829), Y(379), '#f59a20', 3 * S); F.line(X(884), Y(379), X(904), Y(410), '#37d46a', 3 * S);
    ['#c8463c', '#59a86a', '#cdc23a', '#e9ebef'].forEach((col, i) => r(953 + i * 34, 371, 987 + i * 34, 412, col));
    r(788, 425, 922, 466, '#23252a'); [858, 876, 894, 912].forEach((x) => dot(x, 446, 7, '#e8eaee'));
    r(954, 425, 1089, 466, '#e9ebef'); [982, 1012, 1040, 1068].forEach((x, i) => dot(x, i % 2 ? 436 : 455, 5, '#8d9098'));
    [['LO CUT', 328, '#49c6f2'], ['HI CUT', 387, '#5a5e66'], ['TILT EQ', 446, '#5a5e66']].forEach(([s, y, col]) => { r(1130, y - 22, 1173, y + 22, col, { r: 4 }); t(s, 1212, y, 13, '#f4f5f7', { max: 68 * S }); });
    // the EQ graph
    r(601, 548, 1110, 738, '#2b2e34');
    for (let i = 1; i < 10; i++) F.line(X(601 + i * 51), Y(548), X(601 + i * 51), Y(738), 'rgba(255,255,255,0.12)', 1.6 * S);
    r(602, 643, 1109, 737, 'rgba(198,160,66,0.55)');
    for (let i = 0; i < 90; i++) { const h = 14 + ((i * 37) % 29) + (i > 20 && i < 60 ? 14 : 0); r(606 + i * 5.6, 736 - h, 609 + i * 5.6, 736, 'rgba(62,160,226,0.85)'); }
    [[646, 737], [668, 686], [692, 660], [710, 657], [727, 684], [748, 660], [776, 648], [840, 640], [908, 630], [948, 610], [975, 620], [1108, 622]].reduce((a, b) => { F.line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), '#ffe24a', 3.6 * S); return b; });
    [[666, 644], [678, 648], [727, 683], [908, 622], [949, 632]].forEach(([x, y]) => t('+', x, y, 24));
    // main send and the level strip
    dot(1182, 624, 40, null, { stroke: '#cdea3a', sw: 14 * S }); r(1150, 648, 1214, 678, '#41444b'); F.line(X(1182), Y(590), X(1182), Y(622), '#f4f5f7', 3 * S);
    [1140, 1166, 1192, 1218].forEach((x, i) => { r(x - 12, 684, x + 12, 724, i === 1 ? '#8d9098' : '#55585f'); t(String(i + 1), x, 712, 14); t('PRE', x, 692, 9, '#c6c9d1', { max: 22 * S }); });
    r(1267, 303, 1335, 348, '#5a5e66', { r: 4 }); t('MUTE', 1301, 326, 17);
    [1287, 1303].forEach((x, k) => { for (let i = 0; i < 28; i++) { const y = 645 - i * 10; r(x, y, x + 11, y + 7, i < (k ? 9 : 16) ? '#37d46a' : '#2c2e34'); } });
    r(1389, 308, 1400, 722, '#17181c'); r(1389, 452, 1400, 722, '#49c6f2'); r(1366, 441, 1424, 461, '#f4f5f7', { r: 3 }); t('-3.6 dB', 1395, 451, 13, '#15161a', { max: 54 * S });
    r(1267, 682, 1335, 727, '#5a5e66', { r: 4 }); t('SOLO', 1301, 705, 17, '#c6c9d1');
    // what the screen's knobs do, along the bottom
    [['GAIN', '0.0 dB', 385, 520], ['TRIM', '0.0 dB', 564, 699], ['LC FREQ', '63.7Hz', 744, 880], ['WIDTH', '90 %', 1103, 1235], ['PAN', '0', 1283, 1418]].forEach(([s, v, a, b]) => { t(s, a, 756, 12, '#e8eaee', { align: 'left', max: (b - a) * 0.5 * S }); t(v, b, 756, 12, '#e8eaee', { align: 'right', max: (b - a) * 0.44 * S }); F.line(X(a), Y(771), X(b), Y(771), '#6c7076', 3 * S); dot(a + (b - a) * 0.5, 771, 5, '#63d2ff'); });

    // clear solo and the stereo meter
    r(1518, 98, 1606, 156, '#0b0c0e', { r: 10, stroke: '#3c3f46' }); r(1527, 106, 1597, 148, '#202127', { r: 6, stroke: '#8d9098', sw: 3 });
    t('CLR', 1562, 119, 17); t('SOLO', 1562, 137, 17);
    t('L', 1545, 195, 15, FAINT); t('R', 1576, 195, 15, FAINT);
    r(1520, 208, 1603, 588, '#07080a', { r: 8 });
    ['CLIP', '-1', '-2', '-3', '-4', '-6', '-8', '-10', '-12', '-15', '-18', '-24', '-30', '-36', '-42', '-48', '-54', '-60'].forEach((s, i) => {
      const y = 239 + i * 18.8;
      t(s, 1508, y, 14, FAINT, { align: 'right' });
      [1533, 1565].forEach((x, k) => r(x, y - 5, x + 24, y + 5, i >= 11 ? '#8fe85a' : i >= (k ? 7 : 3) ? '#ff9a2e' : '#26282c', { r: 2 }));
    });
    // the four-channel display and its colour strips
    r(1650, 52, 2134, 226, '#08090b', { r: 10, stroke: '#2e3036' });
    ['#ff8f8f', '#7fe89a', '#7ec4ff', '#ffc24a'].forEach((col, i) => r(1675 + i * 113, 76, 1769 + i * 113, 87, col, { r: 5 }));
    r(1660, 130, 2122, 213, '#2c3465');
    ['KICK', 'SNARE', 'HH', 'TOM 1'].forEach((s, i) => { const a = 1662 + i * 114.5; r(a, 132, a + 112, 147, '#dfe4ff'); t(`${i + 1}`, a + 9, 140, 13, '#1b2150'); t(`CRD${i + 1}`, a + 88, 140, 13, '#1b2150', { max: 40 * S }); dot(a + 56, 170, 14, null, { stroke: '#dfe4ff', sw: 3 * S }); t(s, a + 56, 200, 15, '#eef0ff', { max: 100 * S }); if (i) F.line(X(a - 1), Y(132), X(a - 1), Y(212), '#dfe4ff', 2 * S); });
    t('WING', 1893, 272, 56, '#a9acb4', { max: 178 * S }); t('RACK', 2028, 283, 22, '#7d8089', { max: 76 * S });
    // four encoders with mute and solo, and the bank keys
    const cap = (x, y, rad, col = '#26272c') => {
      dot(x + 3, y + 6, rad + 2, 'rgba(0,0,0,0.55)');
      F.circle(X(x), Y(y), rad * S, col);
      dot(x, y, rad * 0.82, null, { stroke: col === '#26272c' ? '#3c3e45' : '#8d9198', sw: 3 * S });
      dot(x - rad * 0.3, y - rad * 0.35, rad * 0.3, 'rgba(255,255,255,0.09)');
    };
    const lamp = (x, y, w, h, on, lines) => {
      r(x - w / 2 - 6, y - h / 2 - 6, x + w / 2 + 6, y + h / 2 + 6, '#0b0c0e', { r: 8 });
      if (on) F.button(X(x), Y(y), w * S, h * S, '#ffa81f', { lit: true }); else F.button(X(x), Y(y), w * S, h * S, '#a9abcb');
      (lines || []).forEach((s, i) => t(s, x, y + (i - (lines.length - 1) / 2) * 18, 14, '#17171f', { max: (w - 6) * S }));
    };
    [1717, 1833, 1949, 2065].forEach((x, i) => {
      cap(x, 356, 38);
      F.line(X(x), Y(400), X(x), Y(428), '#6c7076', 4 * S); F.line(X(x), Y(502), X(x), Y(524), '#6c7076', 4 * S);
      lamp(x, 465, 48, 46, i === 1 || i === 2);
      lamp(x, 558, 48, 46, i === 3);
    });
    t('MUTE', 1653, 465, 18, FAINT); t('SOLO', 1655, 558, 18, FAINT);
    r(2137, 321, 2226, 391, '#0d0e11', { r: 6, stroke: '#2e3036' }); t('8.', 2164, 357, 48, '#2a2c31', { font: 'mono' }); t('7', 2200, 357, 48, '#f4f5f7', { font: 'mono' });
    lamp(2180, 465, 46, 40, false, ['◀ 4']); lamp(2180, 558, 46, 40, false, ['4 ▶']);
    lamp(1717, 668, 70, 46, true, ['INPUT', 'AUX']); lamp(1833, 668, 70, 46, false, ['BUSES', 'MAIN']); lamp(1949, 668, 70, 46, false, ['DCA', 'MUTE']); lamp(2065, 668, 70, 46, false, ['CUST', 'TRANS']);
    dot(2181, 668, 41, '#0b0c0e'); F.circle(X(2181), Y(668), 34 * S, '#35e060'); dot(2181, 668, 34, null, { stroke: 'rgba(255,255,255,0.5)', sw: 3 * S }); t('VIEW', 2181, 669, 19, '#0c2a14');
    cap(1562, 668, 33);
    cap(1562, 780, 32, '#c9ccd1');
    r(1684, 742, 1868, 822, '#08090b', { r: 6 });
    r(1697, 764, 1773, 798, '#c9ccd2', { r: 3 }); r(1704, 771, 1766, 791, '#101113');
    F.led(X(1827), Y(781), '#ffb52e', 9 * S); t('5V ⎓ 1000mA', 1827, 804, 13, FAINT, { max: 72 * S });
    F.knob(X(2065), Y(782), 36 * S, 'black', { a: -35, scale: false }); t('LEVEL', 2065, 851, 18, FAINT);
    F.jack(X(2181), Y(780), 37 * S);
    dot(2181, 848, 14, null, { stroke: '#b6bac1', sw: 3.4 * S }); r(2160, 846, 2202, 866, '#1b1c20'); r(2162, 845, 2171, 862, '#b6bac1', { r: 3 }); r(2191, 845, 2200, 862, '#b6bac1', { r: 3 });
  }, { find: 'behringer wing rack digital mixer midas aes50 stageconnect', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87, s = (x1 - x0) / 2000;
    const X = (x) => x0 + x * s, Y = (y) => (y / 829) * h;
    const r = (a, b, c, d, fill, o = {}) => p.rect(X(a), Y(b), X(c) - X(a), Y(d) - Y(b), fill, { ...o, r: (o.r || 0) * s, sw: (o.sw || 3) * s });
    const c = (x, y, rad, fill, o = {}) => p.circle(X(x), Y(y), rad * s, fill, { ...o, sw: (o.sw || 3) * s });
    const t = (str, x, y, size = 17, col = '#e6e8ec', max) => p.text(str, X(x), Y(y), size * s, col, { font: 'cond', max: max ? max * s : undefined });
    const screw = (x, y) => p.screw(X(x), Y(y), 11 * s, '#3c3f45');
    // round black D-series sockets, as this mixer has them
    const shell = (x, y) => { c(x, y, 52, '#0a0a0c', { stroke: '#4a4d54' }); c(x, y, 40, '#121316', { stroke: '#2c2e33' }); screw(x - 45, y - 45); screw(x + 45, y + 45); };
    const male = (x, y) => { shell(x, y); c(x, y, 31, '#050506'); [[-14, -6], [14, -6], [0, 14]].forEach(([dx, dy]) => c(x + dx, y + dy, 5.5, '#d9b663')); };
    const female = (x, y) => { shell(x, y); c(x, y, 31, '#1b1c20'); [[-14, -6], [14, -6], [0, 14]].forEach(([dx, dy]) => c(x + dx, y + dy, 6, '#050506', { stroke: '#55585f', sw: 2 })); };
    const push = (x, y) => { r(x - 25, y - 72, x + 25, y - 49, '#84878e', { r: 8 }); t('PUSH', x, y - 60, 14, '#202226', 42); };
    const combo = (x, y) => { female(x, y); c(x, y, 12, '#000000', { stroke: '#6b6f76', sw: 3 }); push(x, y); };
    const ether = (x, y) => { shell(x, y); r(x - 24, y - 18, x + 24, y + 20, '#050506', { r: 3 }); r(x - 9, y - 26, x + 9, y - 18, '#050506'); for (let i = 0; i < 6; i++) r(x - 17 + i * 6.4, y + 6, x - 15 + i * 6.4, y + 16, '#c9a54a'); push(x, y + 11); };
    const line = (a, b, cc, d) => p.line(X(a), Y(b), X(cc), Y(d), '#63666d', 4 * s);
    const frame = (a, b, cc, d) => r(a, b, cc, d, null, { r: 10, stroke: '#63666d', sw: 4 });
    const bar = (str, a, b, cc, d) => { r(a, b, cc, d, '#6b6e75'); t(str, (a + cc) / 2, (b + d) / 2, 18, '#ffffff', cc - a - 14); };
    p.rect(x0, 0.02, x1 - x0, h - 0.04, p.grad(0, 0, 0, h, [[0, '#1c1d20'], [1, '#101113']]), { r: 0.08, stroke: '#34363b', sw: 0.02 });
    // eight XLR outputs
    frame(4, 50, 988, 224); r(8, 52, 980, 76, '#6b6e75'); t('OUT', 30, 64, 18, '#ffffff');
    for (let i = 0; i < 8; i++) { male(53 + i * 124, 143); t(String(8 - i), 86 + i * 124, 64, 18, '#ffffff'); }
    // twenty-four combo inputs in three rows, 1 at the right
    [[50, 224, 143, 8], [238, 408, 328, 16], [420, 590, 510, 24]].forEach(([a, b, y, top]) => {
      frame(1003, a, 1994, b); line(1008, a + 26, 1990, a + 26); t('IN', 1030, a + 14, 19, '#ffffff');
      for (let i = 0; i < 8; i++) { const x = 1068 + i * 124.9; combo(x, y); t(String(top - i), x + 40, a + 14, 18, '#ffffff'); }
    });
    // four stereo headphone outputs
    [[120, '8/7'], [366, '6/5'], [613, '4/3'], [860, '2/1']].forEach(([x, str]) => {
      K.jack(p, X(x), Y(292), '');
      c(x - 62, 281, 13, null, { stroke: '#e6e8ec', sw: 4 }); r(x - 80, 281, x - 44, 297, '#151619'); r(x - 77, 280, x - 69, 295, '#e6e8ec', { r: 3 }); r(x - 55, 280, x - 47, 295, '#e6e8ec', { r: 3 });
      t(str, x - 62, 310, 15);
    });
    [243, 490, 737].forEach((x) => line(x, 236, x, 350));
    line(4, 352, 990, 352);
    // GPIO and MIDI
    [[64, 'GPIO 3-4'], [186, 'GPIO 1-2']].forEach(([x, str]) => { K.jack(p, X(x), Y(415), ''); t(str, x, 367, 15); });
    [[310, 'MIDI OUT'], [432, 'MIDI IN']].forEach(([x, str]) => { K.din(p, X(x), Y(418), ''); t(str, x, 364, 15); screw(x - 45, 374); screw(x + 45, 462); });
    line(248, 355, 248, 468); line(494, 355, 494, 468);
    // vents
    [203, 394, 585, 776].forEach((x) => [518, 563].forEach((y) => { r(x, y, x + 154, y + 20, '#050506', { r: 8 }); r(x + 4, y + 15, x + 150, y + 19, '#3a3c42', { r: 2 }); }));
    // power
    t('POWER', 85, 513, 18);
    r(17, 552, 156, 816, '#0a0a0c', { r: 34, stroke: '#44474e' }); screw(85, 570); screw(95, 800);
    p.rocker(X(87), Y(642), 90 * s, 72 * s);
    K.iec(p, X(89), Y(740), '', false);
    // network and USB
    frame(188, 602, 506, 792); bar('CONTROL/AUDIO NETWORK', 196, 602, 497, 626);
    [243, 357].forEach((x) => { r(x - 8, 649, x + 8, 658, '#e6e8ec'); r(x - 19, 664, x - 5, 672, '#e6e8ec'); r(x + 5, 664, x + 19, 672, '#e6e8ec'); line(x - 12, 661, x + 12, 661); K.rj45(p, X(x), Y(733), ''); r(x - 26, 750, x - 14, 757, '#46d67c'); r(x + 14, 750, x + 26, 757, '#f4c331'); });
    c(440, 660, 5, '#e6e8ec'); line(440, 660, 482, 660); line(448, 660, 460, 650); line(460, 650, 470, 650); line(455, 660, 467, 670); r(478, 655, 486, 665, '#e6e8ec');
    K.usbb(p, X(461), Y(738));
    // AES50 A, B and C
    frame(510, 602, 929, 792); bar('AES50 SUPERMAC PORTS', 515, 602, 925, 627);
    [[582, 'C'], [724, 'B'], [865, 'A']].forEach(([x, str]) => { t(str, x, 637, 18); ether(x, 712); });
    // StageConnect
    r(936, 602, 1063, 792, '#6b6e75'); t('STAGE', 990, 615, 16, '#ffffff'); t('CONNECT', 990, 629, 16, '#ffffff'); male(1000, 712); t('12V ⎓ 18W', 999, 774, 12, '#ffffff'); t('PHANTOM POWER', 999, 785, 12, '#ffffff', 112);
    // AES/EBU
    frame(1075, 602, 1341, 792); bar('DIGITAL AUDIO AES/EBU', 1080, 604, 1336, 628);
    t('OUT', 1130, 638, 17); t('IN', 1261, 638, 17); male(1130, 712); female(1260, 712); push(1260, 723);
    // the expansion slot with its two-card recorder
    t('EXPANSION SLOT', 1667, 609, 19);
    r(1360, 636, 1972, 798, '#0f1012', { r: 26, stroke: '#44474e' });
    t('64 CHANNEL SD CARD RECORDING/PLAYBACK', 1666, 655, 15, '#e6e8ec', 300); t('WING-LIVE', 1915, 655, 17, '#e6e8ec', 90);
    [1382, 1945].forEach((x) => screw(x, 715));
    [1437, 1905].forEach((x) => c(x, 715, 15, '#b9bcc2', { stroke: '#2a2c30', sw: 4 }));
    [[1477, 1500, 2], [1850, 1692, 1]].forEach(([x, a, n]) => {
      t('DATA/REC', x, 735, 12, '#e6e8ec', 60); c(x, 757, 7, '#e8641c');
      r(a, 752, a + 133, 768, '#050506', { stroke: '#3c3f45', sw: 2 });
      r(a + 45, 678, a + 92, 737, null, { r: 4, stroke: '#c6c9d1', sw: 2 }); t(String(n), a + 68, 700, 20);
      for (let i = 0; i < 7; i++) r(a + 50 + i * 5.6, 722, a + 53 + i * 5.6, 732, '#c6c9d1');
    });
  } } });

  /* ------------------------------------------------------- M32C, 1U */

  add('mx-m32c', GROUP, 'M32C digital mixer', 1, (F) => {
    const m = onto([0, 0, 1146, 118], [0, 0, F.W, F.H]), { X, Y } = m;
    F.panel('#141518', { finish: 'matte' });
    [[0, 62], [F.W - 62, 62]].forEach(([x, w]) => F.rect(x, 0, w, F.H, F.p.grad(x * F.k, 0, (x + w) * F.k, 0, [[0, '#e6e8eb'], [0.5, '#a9adb4'], [1, '#d5d8dc']]), { r: 8 }));
    F.ears();
    F.perf(X(70), Y(24), X(350) - X(70), Y(95) - Y(24));
    F.perf(X(822), Y(24), X(1076) - X(822), Y(95) - Y(24));
    F.text('M32C', X(420), Y(34), 11, WHITE);
    socket(F, X(420), Y(66), 42, 22);
    F.lcd(X(512), Y(30), X(618) - X(512), Y(84) - Y(30), { lines: ['Lock', 'Cancel'], bg: '#030a05', fg: '#45f07e' });
    label(F, 'USB / DATA', X(488), Y(40), 4.4); label(F, 'AES50', X(640), Y(40), 4.4);
    ring(F, X(714), Y(57), 25, '#c9ccd2');
    F.circle(X(778), Y(55), 15, '#22262f', { stroke: '#7b8fd8', sw: 3 }); F.led(X(778), Y(55), '#6f8dff', 5);
    label(F, 'POWER', X(778), Y(92), 4.4);
  }, { find: 'midas m32c core rack digital mixer x32 aes50', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    const X = (x) => x0 + ((x - 10) / 1128) * (x1 - x0), y = h / 2 - 0.06;
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#17181b', { r: 0.06 });
    K.iec(p, X(58), y, 'AC INPUT', true);
    p.rect(X(108), 0.16, X(552) - X(108), h - 0.34, '#222327', { stroke: '#8b9096', sw: 0.02, r: 0.05 });
    K.label(p, 'EXPANSION SLOT', X(330), 0.3); [165, 490].forEach((x) => p.screw(X(x), y, 0.1, '#c9ccd1'));
    K.usbb(p, X(398), y + 0.1); K.label(p, 'USB 2.0', X(398), y - 0.34);
    K.ethercon(p, X(585), y, 'ETHERNET');
    K.din(p, X(640), y, 'MIDI IN'); K.din(p, X(715), y, 'OUT');
    K.ethercon(p, X(775), y, 'ULTRANET');
    K.ethercon(p, X(850), y, 'AES50 B'); K.ethercon(p, X(915), y, 'AES50 A');
    K.jack(p, X(981), y, 'MON R'); K.jack(p, X(1022), y, 'MON L'); K.jack(p, X(1070), y, 'TALK');
    p.circle(X(1112), y, 0.19, '#2a2c30', { stroke: '#8b9096', sw: 0.02 });
  } } });

  /* ------------------------------------------------ XR18 and XR16, 3U */

  // the front of a stage-box style mixer: network and MIDI above, two rows of
  // inputs, a row of XLR outputs and the headphones
  const xr = (F, big) => {
    const m = onto(big ? [40, 198, 975, 447] : [40, 198, 985, 450], [213, 4, 774, 324]), { X, Y } = m;
    narrow(F, 196, 1004);
    [228, 972].forEach((x) => F.handle(x, 26, F.H - 26, { w: 13 }));
    const n = (t, x, y) => label(F, t, x, y, 5.6, WHITE);
    n('REMOTE', X(big ? 130 : 220), Y(230)); rj45(F, X(big ? 132 : 220), Y(264));
    label(F, 'ETHERNET / WIFI', X(big ? 170 : 255), Y(295), 4.4);
    F.rect(X(big ? 196 : 288), Y(252), 16, 24, '#0b0c0e', { r: 3 }); F.rect(X(big ? 198 : 290), Y(254), 12, 10, '#9da1a8');
    n('MIDI', X(big ? 352 : 447), Y(232)); [big ? 308 : 403, big ? 398 : 490].forEach((x) => din(F, X(x), Y(276), 19));
    n('USB', X(big ? 485 : 587), Y(232)); if (big) socket(F, X(486), Y(264), 28, 30); else socket(F, X(588), Y(262), 46, 20);
    if (big) { n('ULTRANET', X(575), Y(232)); rj45(F, X(575), Y(264)); }
    F.led(X(big ? 650 : 655), Y(254), '#ffb52e', 4.5);
    F.text(big ? 'X AIR  XR18' : 'X AIR  XR16', X(big ? 800 : 808), Y(270), 9.5, WHITE);
    antenna(F, X(big ? 906 : 918), 8, Y(290));
    const col = big ? [132, 218, 308, 396, 482, 570, 660, 752] : [215, 308, 400, 495, 583, 675, 760, 848];
    col.forEach((x, i) => { F.xlr(X(x), Y(364), 23, { combo: true }); n(String(i + 1), X(x + 34), Y(330)); });
    col.forEach((x, i) => { if (big) F.xlr(X(x), Y(466), 23, { combo: true }); else F.jack(X(x), Y(470), 17); n(String(i + 9), X(x + 34), Y(432)); });
    const out = big ? [132, 218, 308, 396, 482, 570, 660, 752] : [215, 305, 395, 482, 580, 672];
    out.forEach((x, i) => { F.xlr(X(x), Y(574), 22, { male: true }); n(i < out.length - 2 ? `AUX ${i + 1}` : i === out.length - 2 ? 'MAIN L' : 'MAIN R', X(x), Y(528)); });
    if (big) { [842, 932].forEach((x) => F.jack(X(x), Y(466), 18)); n('LINE 17/18', X(887), Y(428)); }
    n('PHONES', X(885), Y(528)); F.jack(X(big ? 838 : 762), Y(573), 17); F.knob(X(big ? 932 : 850), Y(570), 18, 'black', { a: -40 });
  };
  const xrBack = (name) => ({ kind: 'custom', draw(p) {
    const h = p.h, x0 = p.w * 0.2, x1 = p.w * 0.8;
    p.rect(0.87, 0.02, p.w - 1.74, h - 0.04, '#0d0e10', { r: 0.06 });
    p.rect(x0, 0.06, x1 - x0, h - 0.12, p.grad(0, 0, 0, h, [[0, '#35373d'], [1, '#1d1f23']]), { r: 0.12, stroke: '#4a4d53', sw: 0.03 });
    [x0 + 0.3, x1 - 0.3].forEach((x) => [0.35, h - 0.35].forEach((y) => p.screw(x, y, 0.08, '#9ea2a9')));
    p.text(name, p.w / 2, h / 2, 0.3, '#8e929a', { max: 4 });
  } });
  add('mx-xr18', GROUP, 'XR18 digital mixer', 3, (F) => xr(F, true), { faceIO: true, find: 'behringer x air xr18 rack digital mixer midas mr18 stage box wifi', rear: xrBack('XR18') });
  add('mx-xr16', GROUP, 'XR16 digital mixer', 3, (F) => xr(F, false), { faceIO: true, find: 'behringer x air xr16 rack digital mixer midas mr16 stage box wifi', rear: xrBack('XR16') });

  /* ------------------------------------------------------- SQ-Rack, 4U */

  add('mx-sqrack', GROUP, 'SQ-Rack digital mixer', 4, (F) => {
    const m = onto([0, 0, 1134, 460], [62, 6, 1076, 430]), { X, Y } = m;
    F.panel('#141518', { finish: 'matte' });
    F.ears();
    F.rect(62, 3, 1076, F.H - 6, '#191a1e', { r: 6, stroke: '#383b42', sw: 1.5 });
    const k = (x, y, col, t, lit, w = 30, h = 21) => { F.button(X(x), Y(y), w, h, col, { lit }); if (t) label(F, t, X(x), Y(y - 20), 5); };
    const group = (a, b, c, d) => box(F, m, a, b, c, d, null, { r: 6, stroke: '#2f6d74', sw: 1.6 });
    group(74, 68, 140, 295); group(152, 52, 210, 96); group(155, 172, 208, 295); group(236, 50, 286, 296);
    [78, 119, 159, 199, 238, 277].forEach((y, i) => k(97, y, '#e23b36', `Soft ${i + 1}`, true));
    k(180, 80, '#8d9198', 'Library');
    k(180, 200, '#8d9198', 'Copy'); k(180, 240, '#b8262b', 'Paste'); k(180, 280, '#b8262b', 'Reset');
    label(F, 'Layers', X(262), Y(58), 5);
    [78, 120, 160, 200, 240, 279].forEach((y, i) => { k(262, y, i ? '#d6d8dc' : '#33c85a', '', !i); label(F, 'ABCDEF'[i], X(281), Y(y - 6), 5.4, WHITE); });
    box(F, m, 345, 48, 785, 306, '#07080a', { r: 8, stroke: '#3a3d45', sw: 2 });
    page(F, X(362), Y(64), X(770) - X(362), Y(292) - Y(64), '#123a45', '#149b93', '#8ff2a0', 5);
    ['SQ-Control', 'Faders', 'Processing', 'Routing', 'Meters', 'FX', 'Scenes', 'Setup', 'Utility', 'I/O'].forEach((t, i) => {
      const x = [336, 386, 438, 488, 539, 589, 640, 691, 742, 792][i];
      F.button(X(x), Y(361), 31, 21, i === 1 ? '#2fb3ee' : i === 2 || i === 3 ? '#137a74' : '#9aa0a8', { lit: i === 1 });
      label(F, t, X(x), Y(339), 4.4, WHITE);
    });
    F.line(X(315), Y(385), X(810), Y(385), '#2f6d74', 2);
    F.text('SQ-Rack', X(565), Y(412), 14, WHITE);
    F.knob(X(876), Y(361), 19, 'silver', { a: 15, scale: false }); F.circle(X(876), Y(361), 6, '#e8d64a');
    group(843, 105, 1090, 262);
    ['Pre Gn', 'HPF', 'C Thre', 'MainLR'].forEach((t, i) => { const x = 858 + i * 54.5; box(F, m, x, 118, x + 52, 142, i === 3 ? '#e8e357' : '#3fe58a'); F.text(t, X(x + 26), Y(130), 4.6, '#0b1a10'); });
    [873, 933, 996, 1057].forEach((x, i) => {
      F.knob(X(x), Y(195), 21, 'silver', { a: -30 + i * 20, scale: false });
      F.circle(X(x), Y(195), 7, ['#ff7438', '#38e6a0', '#ffd23a', '#38e6a0'][i]);
      k(x, 240, i === 3 ? '#e23b36' : '#d6d8dc', '', i === 3, 31, 20);
    });
    group(987, 335, 1077, 380); k(1003, 361, '#d6d8dc', 'Soft 7'); k(1057, 361, '#d6d8dc', 'Soft 8');
    socket(F, X(60), Y(405), 30, 15); F.circle(X(110), Y(405), 8, '#0b0c0d', { stroke: '#9ea2a9', sw: 2 }); label(F, 'ST3 IN', X(110), Y(382), 4.4);
    group(135, 368, 245, 428); F.jack(X(158), Y(402), 15); F.knob(X(207), Y(398), 15, 'silver', { a: -50 });
  }, { find: 'allen heath sq rack sq-rack digital mixer slink dsnake', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    const X = (x) => x0 + (x / 1124) * (x1 - x0), Y = (y) => 0.05 + (y / 442) * (h - 0.1);
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#17181b', { r: 0.08 });
    p.text('SQ-Rack', X(115), Y(66), 0.24, '#eef0f2');
    K.xlr(p, X(54), Y(138), false, '', true); K.label(p, 'Talkback', X(54), Y(104));
    for (let i = 0; i < 16; i++) { const x = 118 + i * 63.5; K.xlr(p, X(x), Y(138), false, '', true); K.label(p, String(16 - i), X(x), Y(104)); }
    p.line(X(95), Y(178), X(1105), Y(178), '#6a6e76', 0.02); K.label(p, 'In', X(1070), Y(190));
    [['ST2 in', 52], ['ST1 in', 117]].forEach(([t, x]) => { K.label(p, t, X(x), Y(190)); K.jack(p, X(x), Y(212), ''); K.jack(p, X(x), Y(278), ''); });
    K.jack(p, X(182), Y(245), ''); K.label(p, 'Footswitch', X(182), Y(212));
    K.xlr(p, X(244), Y(245), true, '', true); K.label(p, 'AES out', X(244), Y(212));
    K.jack(p, X(310), Y(212), ''); K.jack(p, X(310), Y(278), ''); K.label(p, 'A / B out', X(310), Y(190));
    for (let i = 0; i < 12; i++) { const x = 372 + i * 63.5; K.xlr(p, X(x), Y(245), true, '', true); K.label(p, i === 0 ? '12/R' : i === 1 ? '11/L' : String(12 - i), X(x), Y(212)); }
    p.line(X(225), Y(285), X(1105), Y(285), '#6a6e76', 0.02); K.label(p, 'Out', X(1070), Y(297));
    K.label(p, 'OFF / ON', X(68), Y(350)); p.rocker(X(68), Y(382), 0.4, 0.5, '#111214');
    K.iec(p, X(180), Y(378), '', false); K.label(p, 'AC MAINS IN', X(180), Y(420));
    p.circle(X(278), Y(402), 0.07, '#4f8dff'); K.label(p, 'Power', X(278), Y(420));
    for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) p.circle(X(440 + i * 21 + (j % 2) * 10), Y(308 + j * 21), 0.09, '#050506');
    p.rect(X(622), Y(314), X(858) - X(622), Y(418) - Y(314), '#202126', { stroke: '#4a4d53', sw: 0.02, r: 0.05 }); K.label(p, 'I/O Port', X(738), Y(330));
    [640, 840].forEach((x) => p.screw(X(x), Y(368), 0.08, '#8b9096'));
    K.usbb(p, X(906), Y(386)); K.label(p, 'USB', X(906), Y(346));
    K.ethercon(p, X(962), Y(386), 'Network');
    p.circle(X(1042), Y(372), 0.62, '#e6e7e9'); K.ethercon(p, X(1042), Y(372), ''); K.label(p, 'SLink', X(1042), Y(316));
  } } });

  /* ------------------------------------------------------- Qu-SB, 4U */

  add('mx-qusb', GROUP, 'Qu-SB digital mixer', 4, (F) => {
    const m = onto([133, 229, 642, 236], [62, 16, 1076, 410]), { X, Y } = m;
    F.panel('#101114', { finish: 'matte' });
    F.ears();
    F.rect(62, 14, 1076, F.H - 30, '#1a1b1f', { r: 8, stroke: '#383b42', sw: 1.5 });
    F.line(X(262), Y(245), X(700), Y(245), '#1f9e9e', 3);
    F.text('Qu-SB', X(726), Y(246), 17, WHITE);
    box(F, m, 141, 232, 196, 322, '#10797b', { r: 6 }); box(F, m, 141, 326, 196, 384, '#10797b', { r: 6 });
    socket(F, X(178), Y(268), 14, 34); label(F, 'Qu-Drive', X(168), Y(253), 4.4, WHITE);
    socket(F, X(175), Y(302), 28, 30); label(F, 'USB B', X(160), Y(318), 4.4, WHITE);
    rj45(F, X(176), Y(352)); label(F, 'Network', X(168), Y(335), 4.4, WHITE);
    F.jack(X(172), Y(388), 16);
    F.circle(X(168), Y(426), 34, '#e8e9eb'); F.circle(X(168), Y(426), 25, '#17181b'); F.circle(X(168), Y(426), 13, '#050506');
    for (let i = 0; i < 16; i++) {
      const x = 213 + i * 35.35;
      label(F, String(i + 1), X(x), Y(277), 5, WHITE);
      F.jack(X(x), Y(292), 15);
      F.rect(X(x) - 13, Y(303), 26, Y(331) - Y(303), '#e9eaec', { r: 4 });
      label(F, 'MIC', X(x), Y(311), 3.8, '#17181b'); label(F, String(i + 1), X(x), Y(322), 5.4, '#17181b');
      F.xlr(X(x), Y(344), 25);
    }
    for (let i = 0; i < 12; i++) {
      const x = i < 10 ? 213 + i * 35.35 : 567 + (i - 10) * 36;
      F.xlr(X(x), Y(399), 25, { male: true });
      label(F, i < 10 ? String(i + 1) : i === 10 ? 'L' : 'R', X(x), Y(376), 5, WHITE);
    }
    [637, 665].forEach((x, j) => { label(F, j ? 'ST1 IN' : 'MTX', X(x), Y(374), 4.4, WHITE); F.jack(X(x), Y(387), 13); F.jack(X(x), Y(415), 13); });
    label(F, 'MIX OUTPUTS', X(372), Y(376), 4.4, WHITE);
    label(F, 'Footswitch', X(172), Y(370), 4, WHITE); label(F, 'dSNAKE', X(168), Y(453), 4.4, WHITE);
    box(F, m, 682, 373, 752, 416, '#10797b', { r: 6 });
    label(F, 'PHONES', X(702), Y(378), 4.2, WHITE);
    F.knob(X(702), Y(397), 17, 'black', { a: -30, scale: false }); F.jack(X(733), Y(397), 17);
    label(F, 'DIGITAL MIXER  ·  16 MIC IN', X(440), Y(447), 5);
  }, { faceIO: true, find: 'allen heath qu sb qusb stage box digital mixer dsnake', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#17181b', { r: 0.08 });
    p.vents(x0 + 0.6, 0.7, 6.4, h - 1.4); p.vents(x1 - 7, 0.7, 4.6, h - 1.4);
    K.iec(p, x1 - 1.4, h / 2 + 0.6, 'AC MAINS IN', true);
    p.text('Qu-SB', p.w / 2 + 0.6, h / 2, 0.36, '#8e929a');
  } } });

  /* ------------------------------------------------------- TF-Rack, 3U */

  add('mx-tfrack', GROUP, 'TF-Rack digital mixer', 3, (F) => {
    const m = onto([0, 0, 1166, 318], [0, 0, F.W, F.H]), { X, Y } = m;
    F.panel('#202125', { finish: 'satin' });
    F.ears();
    [22, 1148].forEach((x) => F.handle(X(x), Y(42), Y(280), { w: 20 }));
    box(F, m, 66, 8, 548, 314, '#111215', { r: 14, stroke: '#3c3f46', sw: 2 });
    page(F, X(126), Y(30), X(533) - X(126), Y(236) - Y(30), '#0d1322', '#1b2a47', '#e8edf5', 8);
    [['▣', 131], ['⌂', 303], ['≡', 465]].forEach(([t, x]) => { F.button(X(x), Y(291), 38, 25, '#34363d'); F.text(t, X(x), Y(291), 9, WHITE); });
    label(F, 'FADER BANK', X(618), Y(14), 4.6);
    box(F, m, 598, 22, 640, 182, '#c9ccd1', { r: 14 });
    ['INPUT', 'GROUP', 'ST/FX', 'CUSTOM'].forEach((t, i) => { F.button(X(618), Y(42 + i * 41), 33, 25, i ? '#8d929a' : '#4be8a0', { lit: !i }); label(F, t, X(618), Y(42 + i * 41), 3.6, '#14161a'); });
    label(F, 'iPad', X(708), Y(27), 4.6); socket(F, X(708), Y(47), 36, 17); socket(F, X(708), Y(112), 36, 17);
    for (let i = 0; i < 3; i++) F.rect(X(782 + i * 34), Y(38), 26, 6, '#050506');
    F.text('TF·RACK', X(852), Y(103), 15, WHITE); label(F, 'DIGITAL MIXER', X(786), Y(104), 4.6);
    const lamp = (x, y, t, col) => { F.rect(X(x) - 22, Y(y) - 17, 44, 34, col, { r: 8 }); F.rect(X(x) - 16, Y(y) - 12, 32, 24, '#17181b', { r: 5 }); F.text(t, X(x), Y(y), 5.4, col); };
    label(F, 'MUTE', X(973), Y(34), 4.6); lamp(973, 60, 'INPUT', '#ff6a2a'); lamp(973, 108, 'FX', '#ff6a2a');
    lamp(1040, 60, 'TAP', '#e9ebee'); lamp(1040, 108, 'CLEAR', '#ff6a2a');
    box(F, m, 672, 140, 996, 216, '#3a3d43', { r: 8 });
    label(F, 'USER DEFINED KEYS', X(836), Y(153), 4.6, WHITE);
    'ABCDEF'.split('').forEach((t, i) => { const x = 704 + i * 53.6; ring(F, X(x), Y(182), 16, '#ffc52a'); F.text(t, X(x), Y(182), 7, '#ffdd66'); });
    label(F, 'USER DEFINED KNOBS', X(840), Y(218), 4.6, WHITE);
    [716, 797, 886, 964].forEach((x, i) => F.knob(X(x), Y(248), 24, 'black', { a: -30 + i * 18, scale: false }));
    F.circle(X(618), Y(236), 46, '#2c2e34', { stroke: '#50535b', sw: 2 });
    F.knob(X(618), Y(234), 27, 'silver', { a: 0, scale: false }); label(F, 'TOUCH AND TURN', X(618), Y(184), 4.2);
    F.button(X(590), Y(283), 46, 20, '#2c2e34'); label(F, 'SHIFT', X(566), Y(297), 4.2);
    label(F, 'PHONES', X(1042), Y(166), 4.6); F.jack(X(1040), Y(190), 17);
    label(F, 'LEVEL', X(1042), Y(218), 4.6); F.knob(X(1040), Y(250), 19, 'black', { a: -20 });
  }, { find: 'yamaha tf rack tfrack digital mixer', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    const X = (x) => x0 + (x / 1150) * (x1 - x0), Y = (y) => 0.05 + (y / 360) * (h - 0.1);
    const frame = (a, b, c, d) => p.rect(X(a), Y(b), X(c) - X(a), Y(d) - Y(b), null, { stroke: '#8d929a', sw: 0.018, r: 0.06 });
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#1a1b1e', { r: 0.08 });
    frame(24, 14, 568, 180); frame(586, 14, 1140, 186);
    ['8/R', '7/L', '6', '5', '4', '3', '2', '1'].forEach((t, i) => K.xlr(p, X(60 + i * 68), Y(66), true, `OUT ${t}`, true));
    for (let i = 0; i < 8; i++) { K.jack(p, X(60 + i * 54), Y(146), ''); K.label(p, String(16 - i), X(60 + i * 54), Y(118)); }
    K.label(p, 'OMNI OUT +4dBu', X(225), Y(186));
    K.rca(p, X(505), Y(148), '#c8372c'); K.rca(p, X(542), Y(148), '#e9e7e2'); K.label(p, 'ST IN', X(523), Y(180));
    for (let i = 0; i < 8; i++) { const x = 620 + i * 67; combo(p, X(x), Y(70)); K.label(p, String(8 - i), X(x), Y(34)); combo(p, X(x), Y(154)); K.label(p, String(16 - i), X(x), Y(118)); }
    K.label(p, 'INPUT', X(862), Y(204));
    K.label(p, 'DIGITAL MIXER  MODEL TF-RACK', X(140), Y(213));
    K.iec(p, X(88), Y(288), 'AC IN', false); p.rocker(X(232), Y(286), 0.36, 0.55, '#111214');
    K.fan(p, X(350), Y(268), 0.98);
    p.rect(X(505), Y(238), X(782) - X(505), Y(338) - Y(238), '#232428', { stroke: '#4a4d53', sw: 0.02, r: 0.06 });
    [525, 762].forEach((x) => p.screw(X(x), Y(288), 0.08, '#8b9096'));
    K.jack(p, X(868), Y(300), 'FOOT SW');
    K.usbb(p, X(976), Y(300)); K.label(p, 'TO HOST', X(976), Y(268));
    K.ethercon(p, X(1044), Y(300), 'NETWORK');
  } } });

  /* ------------------------------------------------ Ui24R and Ui16, 4U */

  // the blue stage-box mixers: rack handles each side and every socket on the face
  const uiEnds = (F, col) => {
    F.ears();
    [[30, 84], [F.W - 84, F.W - 30]].forEach(([a, b]) => {
      F.rect(a, 66, b - a, F.H - 132, '#050506', { r: 14 });
      F.rect(a + 5, 72, b - a - 10, F.H - 144, col, { r: 10 });
    });
  };
  add('mx-ui24r', GROUP, 'Ui24R digital mixer', 4, (F) => {
    const m = onto([0, 0, 1158, 460], [0, 0, F.W, F.H]), { X, Y } = m;
    F.panel('#101114', { finish: 'matte' });
    box(F, m, 112, 40, 1040, 454, '#20539a', { r: 6 });
    uiEnds(F, '#16171b');
    box(F, m, 116, 50, 972, 143, '#d9dde2', { r: 6 });
    const t = (s, x, y, col = '#1a2a48', size = 5.2) => F.text(s, X(x), Y(y), size, col);
    [75, 122].forEach((y, i) => { F.jack(X(158), Y(y), 19); t(String(i + 1), 132, y); });
    [[225, 278], [325, 378]].forEach(([j, x], i) => { F.jack(X(j), Y(98), 19); F.xlr(X(x), Y(98), 27, { male: true }); t(i ? 'MIX R' : 'MIX L', x, 134); });
    t('MASTER OUTPUTS', 366, 60);
    [448, 515, 584, 650, 716, 785, 852, 925].forEach((x, i) => { F.xlr(X(x), Y(98), 27, { male: true }); t(String(i + 1), x - 26, 128); });
    t('AUX OUTPUTS', 925, 60);
    box(F, m, 120, 155, 975, 246, '#17191f', { r: 6 });
    [['PHONES', 160], ['MIX L', 265], ['MIX R', 362]].forEach(([s, x]) => { F.knob(X(x), Y(202), 17, 'black', { a: -30 }); t(s, x, 234, WHITE, 4.4); });
    F.text('Ui24R', X(700), Y(186), 22, WHITE);
    label(F, '24 CHANNEL DIGITAL MIXER', X(640), Y(224), 5.2);
    antenna(F, X(988), Y(28), Y(206));
    const cols = [155, 223, 290, 357, 428, 495, 566, 630, 702, 768];
    cols.forEach((x, i) => { F.xlr(X(x), Y(325), 27, { combo: true }); t(String(i + 1), x - 24, 352, WHITE); F.xlr(X(x), Y(401), 25); t(String(i + 11), x - 24, 428, WHITE); });
    t('INPUTS', 815, 274, WHITE);
    ['#e9e7e2', '#c8372c'].forEach((col, i) => { F.circle(X(835), Y(352 + i * 33), 13, col); F.circle(X(835), Y(352 + i * 33), 6, '#0a0b0c'); });
    t('LINE IN', 835, 408, WHITE, 4.4);
    box(F, m, 868, 264, 970, 440, null, { r: 8, stroke: 'rgba(255,255,255,0.6)', sw: 1.4 });
    t('MEDIA', 920, 276, WHITE, 4.6);
    [['PLAY', 306], ['REC', 350]].forEach(([s, y]) => { socket(F, X(935), Y(y), 38, 17); t(s, 896, y, WHITE, 4.4); });
    socket(F, X(933), Y(402), 27, 29); t('USB', 894, 402, WHITE, 4.4);
    F.led(X(1003), Y(284), '#4aa8ff', 6); t('WiFi', 1003, 304, WHITE, 4.6);
  }, { faceIO: true, find: 'soundcraft ui24r ui 24 digital mixer stage box wifi', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    p.rect(x0, 0.02, x1 - x0, h - 0.04, p.grad(0, 0, 0, h, [[0, '#2a62ab'], [1, '#173c6e']]), { r: 0.08 });
    p.vents(x0 + 0.5, 0.7, 3.4, 1.6);
    K.iec(p, x1 - 1.4, h - 1.4, 'AC IN', true);
    p.text('Ui24R', p.w / 2, h / 2, 0.42, '#e8eefc');
  } } });
  add('mx-ui16', GROUP, 'Ui16 digital mixer', 4, (F) => {
    const m = onto([0, 0, 1162, 456], [0, 0, F.W, F.H]), { X, Y } = m;
    F.panel('#15161c', { finish: 'matte' });
    uiEnds(F, '#16171b');
    const t = (s, x, y, col = WHITE, size = 5.2) => F.text(s, X(x), Y(y), size, col);
    F.led(X(262), Y(92), '#4aa8ff', 6); t('WiFi', 262, 107, WHITE, 4.6);
    box(F, m, 322, 46, 462, 132, null, { r: 8, stroke: 'rgba(255,255,255,0.6)', sw: 1.4 });
    ['#e9e7e2', '#c8372c'].forEach((col, i) => { F.circle(X(360), Y(75 + i * 33), 13, col); F.circle(X(360), Y(75 + i * 33), 6, '#0a0b0c'); });
    socket(F, X(430), Y(72), 34, 17); socket(F, X(430), Y(106), 34, 17);
    t('MEDIA', 430, 54, WHITE, 4.4); t('LINE IN', 360, 126, WHITE, 4);
    box(F, m, 626, 50, 1042, 133, '#d9dde2', { r: 6 });
    [795, 863, 930, 1000].forEach((x, i) => { F.xlr(X(x), Y(90), 27, { male: true }); t(String(i + 1), x - 28, 116, '#1a2a48'); });
    t('AUX OUTPUTS', 990, 56, '#1a2a48', 4.6);
    box(F, m, 112, 145, 1046, 248, F.p.grad(0, Y(145) * F.k, 0, Y(248) * F.k, [[0, '#1c3c8c'], [1, '#101f4d']]), { r: 6 });
    F.text('Ui16', X(775), Y(178), 21, WHITE);
    label(F, '16 CHANNEL DIGITAL MIXER', X(690), Y(216), 5.2);
    [['PHONES', 866], ['MIX L', 935], ['MIX R', 1003]].forEach(([s, x]) => { F.knob(X(x), Y(193), 16, 'black', { a: -30 }); t(s, x, 228, WHITE, 4.2); });
    antenna(F, X(178), Y(8), Y(190));
    [162, 232, 300, 370, 438, 507].forEach((x, i) => {
      F.xlr(X(x), Y(317), 27, { combo: true }); t(String(i + 1), x - 26, 344);
      F.xlr(X(x), Y(396), 27, { combo: i < 2 }); t(String(i + 7), x - 26, 423);
    });
    t('INPUTS', 592, 270);
    box(F, m, 836, 255, 1040, 432, '#d9dde2', { r: 6 });
    t('MASTER OUTPUTS', 978, 266, '#1a2a48', 4.6);
    [320, 370].forEach((y, i) => { F.jack(X(873), Y(y), 17); t(String(i + 1), 873, y - 26, '#1a2a48', 4.6); });
    [['MIX L', 940], ['MIX R', 1007]].forEach(([s, x]) => { t(s, x, 292, '#1a2a48', 4.4); F.jack(X(x), Y(318), 17); F.xlr(X(x), Y(393), 26, { male: true }); });
  }, { faceIO: true, find: 'soundcraft ui16 ui 16 digital mixer stage box wifi', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#17181f', { r: 0.08 });
    p.text('Ui16', p.w / 2, h / 2, 0.42, '#d5dbe8');
    p.circle(x1 - 1.5, h / 2 + 1.1, 0.2, '#9ea2a9'); p.circle(x1 - 1.5, h / 2 + 1.1, 0.1, '#0a0a0b'); K.label(p, 'DC 18V', x1 - 1.5, h / 2 + 1.55);
    p.rocker(x1 - 3, h / 2 + 1.1, 0.36, 0.55, '#111214');
  } } });

  /* ------------------------------------------------- GB2R analogue, 10U */

  // a flat analogue desk turned up into the rack: the connector pod along the
  // top, then the channel strips and the master section
  const gb2r = (mono) => (F) => {
    F.panel('#39485f', { finish: 'satin' });
    F.ears();
    F.rect(62, 6, 1076, 190, '#15171b', { r: 10, stroke: '#4c5058', sw: 2 });
    const left = 74, right = 1126, masterW = 226, strips = mono + 2;
    const step = (right - left - masterW) / strips;
    for (let i = 0; i < mono; i++) {
      const x = left + step * (i + 0.5);
      F.xlr(x, 50, Math.min(23, step * 0.4));
      F.jack(x, 108, 14); F.jack(x, 154, 11);
      label(F, String(i + 1), x, 182, 6, WHITE);
    }
    for (let i = 0; i < 2; i++) { const x = left + step * (mono + i + 0.5); F.jack(x, 54, 14); F.jack(x, 108, 14); label(F, `ST ${i + 1}`, x, 182, 5.4, WHITE); }
    [0, 1].forEach((i) => { F.xlr(right - 190 + i * 62, 54, 22, { male: true }); label(F, i ? 'MIX R' : 'MIX L', right - 190 + i * 62, 94, 5); });
    for (let i = 0; i < 6; i++) F.jack(right - 196 + (i % 3) * 48, 126 + Math.floor(i / 3) * 40, 12);
    label(F, 'OUTPUTS', right - 62, 54, 5); F.jack(right - 40, 108, 15); label(F, 'PHONES', right - 40, 136, 4.6);
    const r = Math.min(11.5, step * 0.22);
    for (let i = 0; i < strips; i++) {
      const x = left + step * (i + 0.5);
      F.line(left + step * i, 204, left + step * i, F.H - 18, 'rgba(0,0,0,0.45)', 2);
      F.knob(x, 232, r, 'red', { scale: false, a: -60 + ((i * 37) % 120) });
      F.button(x, 262, 16, 10, '#d8dade');
      // four band equaliser, then six auxes and pan
      [['blue', 290], ['green', 320], ['green', 350], ['yellow', 380], ['blue', 410]].forEach(([col, y], j) => F.knob(x, y, r, col, { scale: false, a: -50 + ((i * 29 + j * 53) % 100) }));
      F.line(x - step * 0.36, 432, x + step * 0.36, 432, 'rgba(255,255,255,0.35)', 1.4);
      for (let a = 0; a < 6; a++) F.knob(x, 458 + a * 34, r * 0.92, a < 2 ? 'grey' : 'white', { scale: false, a: -90 + ((i * 17 + a * 41) % 130) });
      F.knob(x, 674, r, 'black', { scale: false, a: i >= mono ? (i % 2 ? 40 : -40) : ((i * 31) % 60) - 30 });
      F.button(x, 710, 22, 16, '#e05a4a'); F.button(x, 736, 22, 12, '#e0b02e');
      F.rect(x - 2.5, 766, 5, 270, '#08090b', { r: 2 });
      for (let d = 0; d < 6; d++) F.line(x - 12, 784 + d * 46, x - 6, 784 + d * 46, 'rgba(255,255,255,0.5)', 1.2);
      F.rect(x - step * 0.26, 840 + ((i * 7) % 4) * 6, step * 0.52, 34, '#cfd3d9', { r: 3, stroke: '#20242c', sw: 1.5 });
      F.line(x - step * 0.26, 857 + ((i * 7) % 4) * 6, x + step * 0.26, 857 + ((i * 7) % 4) * 6, i >= mono ? '#c8372c' : '#20242c', 2);
      label(F, i < mono ? String(i + 1) : `ST${i - mono + 1}`, x, 1056, 6, WHITE);
    }
    // the master section: meters, groups, mix and monitor
    const mx = right - masterW;
    F.rect(mx + 4, 204, masterW - 8, F.H - 222, '#2b374a', { r: 8, stroke: '#1a212d', sw: 2 });
    F.text(`GB2R ${mono}`, mx + masterW / 2, 232, 14, WHITE);
    for (let i = 0; i < 12; i++) [mx + 84, mx + 140].forEach((x) => F.rect(x - 10, 258 + i * 15, 20, 9, i < 2 ? '#e0453a' : i < 5 ? '#d8b02a' : '#38c25e', { r: 1 }));
    label(F, 'L', mx + 84, 452, 6, WHITE); label(F, 'R', mx + 140, 452, 6, WHITE);
    for (let a = 0; a < 6; a++) F.knob(mx + 44 + (a % 3) * 68, 500 + Math.floor(a / 3) * 52, 13, 'grey', { scale: false, a: -40 + a * 20 });
    F.knob(mx + 62, 632, 18, 'black', { a: -20 }); F.knob(mx + 164, 632, 18, 'black', { a: 20 }); label(F, 'PHONES', mx + 62, 668, 5); label(F, 'MONITOR', mx + 164, 668, 5);
    [0, 1, 2, 3].forEach((i) => {
      const x = mx + 36 + i * 52, red = i > 1;
      F.rect(x - 2.5, 766, 5, 270, '#08090b', { r: 2 });
      F.rect(x - 17, 820 + (red ? 0 : 40), 34, 34, red ? '#d0493c' : '#4a7ad0', { r: 3, stroke: '#20242c', sw: 1.5 });
      label(F, ['G1', 'G2', 'L', 'R'][i], x, 1056, 6, WHITE);
    });
  };
  const gbBack = (name) => ({ kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87;
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#232b38', { r: 0.08 });
    p.vents(x0 + 1, 1.2, x1 - x0 - 2, 3); p.vents(x0 + 1, h - 6, x1 - x0 - 2, 2.4);
    K.iec(p, x1 - 1.6, h - 1.6, 'AC IN', true);
    p.text(name, p.w / 2, h / 2 - 0.6, 0.5, '#c8d0dc');
  } });
  add('mx-gb2r12', GROUP, 'GB2R 12 analogue mixer', 10, gb2r(12), { faceIO: true, find: 'soundcraft gb2r 12.2 analog rack mixer desk', rear: gbBack('GB2R 12') });
  add('mx-gb2r16', GROUP, 'GB2R 16 analogue mixer', 10, gb2r(16), { faceIO: true, find: 'soundcraft gb2r 16 analog rack mixer desk', rear: gbBack('GB2R 16') });

  // the sockets each one has of its own: microphone inputs and XLR outputs
  const IO = { 'mx-x32rack': [16, 8], 'mx-wingrack': [24, 8], 'mx-m32c': [0, 0], 'mx-xr18': [16, 8], 'mx-xr16': [8, 6], 'mx-sqrack': [16, 12], 'mx-qusb': [16, 12], 'mx-tfrack': [16, 8], 'mx-ui24r': [20, 10], 'mx-ui16': [12, 6], 'mx-gb2r12': [12, 2], 'mx-gb2r16': [16, 2] };
  Object.entries(IO).forEach(([id, [inputs, outputs]]) => { R.byId(id).io = { inputs, outputs }; });
})();
