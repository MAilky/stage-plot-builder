/*
 * Computers and plug-in servers for racks: plug-in processing servers and the
 * host computers that run them. Original drawings laid out from product
 * photos; no maker logos or wordmarks.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const R = SP.rackUnits;
  const { add } = R;
  const GROUP = 'Computers & plugin servers';
  const WHITE = '#eef0f2';

  // a filled shape from points in photo pixels
  const path = (F, pts) => {
    const c = F.p.c, k = F.k;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k)));
    c.closePath();
  };
  const poly = (F, pts, fill, stroke, sw = 1) => {
    const c = F.p.c;
    path(F, pts);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = sw * F.k; c.stroke(); }
  };
  // diamond mesh over a dark hole
  const mesh = (F, pts, step = 9) => {
    const c = F.p.c, k = F.k;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), h = y1 - y0;
    c.save();
    path(F, pts);
    c.fillStyle = '#0a0a0b';
    c.fill();
    c.clip();
    c.strokeStyle = '#3f4044';
    c.lineWidth = 1.8 * k;
    c.beginPath();
    for (let x = x0 - h; x < x1 + h; x += step) {
      c.moveTo(x * k, y0 * k); c.lineTo((x + h) * k, y1 * k);
      c.moveTo(x * k, y1 * k); c.lineTo((x + h) * k, y0 * k);
    }
    c.stroke();
    c.restore();
    poly(F, pts, null, 'rgba(0,0,0,0.65)', 3);
  };
  const metal = (F, y0, y1, stops) => F.p.grad(0, y0 * F.k, 0, y1 * F.k, stops);
  const hexScrew = (F, x, y, r = 8) => { F.circle(x, y, r, '#141416', { stroke: 'rgba(255,255,255,0.2)', sw: 1.2 }); F.circle(x, y, r * 0.45, '#000000'); };
  const power = (F, x, y, r = 14) => {
    F.circle(x, y, r, '#3b3d41', { stroke: '#0c0c0d', sw: 2 });
    const c = F.p.c, k = F.k;
    c.strokeStyle = WHITE; c.lineWidth = r * 0.14 * k;
    c.beginPath(); c.arc(x * k, y * k, r * 0.46 * k, -Math.PI / 2 + 0.6, -Math.PI / 2 - 0.6 + Math.PI * 2); c.stroke();
    F.line(x, y - r * 0.64, x, y - r * 0.12, WHITE, r * 0.14);
  };
  const usbPort = (F, x, y) => { F.rect(x - 16, y - 7, 32, 14, '#c9ccd1', { r: 2 }); F.rect(x - 13, y - 4, 26, 6, '#111214'); };
  const lights = (F, xt, y) => {
    [['Network', y, '#ff2f55'], ['Temperature', y + 19, '#19f0b0']].forEach(([t, yy, col]) => { F.text(t, xt, yy, 7.4, WHITE, { align: 'right' }); F.led(xt + 12, yy, col, 4.2); });
  };

  // the full width server: a grey frame, mesh above and below a black band
  add('srv-titan', GROUP, 'Titan server X14', 2, (F) => {
    F.panel('#1b1c1f', { finish: 'satin' });
    F.ears();
    F.rect(52, 1, 1096, 219, metal(F, 0, 221, [[0, '#85868a'], [0.1, '#6c6d70'], [1, '#4e4f53']]), { r: 4, stroke: '#2a2b2e', sw: 2 });
    // the folded corners at each end
    [[52, 1], [1148, -1]].forEach(([x, s]) => {
      poly(F, [[x, 46], [x + s * 60, 108], [x, 175]], 'rgba(255,255,255,0.07)', 'rgba(0,0,0,0.55)', 4);
      F.line(x + s * 8, 8, x + s * 96, 66, 'rgba(0,0,0,0.45)', 4);
      F.line(x + s * 8, 213, x + s * 96, 152, 'rgba(0,0,0,0.45)', 4);
    });
    mesh(F, [[172, 12], [1020, 12], [1050, 48], [142, 48]]);
    mesh(F, [[156, 170], [1046, 170], [1018, 206], [186, 206]]);
    poly(F, [[108, 109], [148, 68], [1056, 68], [1092, 109], [1056, 149], [148, 149]], '#07080a', '#2a2b2e', 3);
    [[78, 19], [1121, 19], [78, 201], [1121, 201]].forEach(([x, y]) => hexScrew(F, x, y, 9));
    F.text('TITAN SERVER', 238, 101, 10.5, WHITE, { italic: true });
    F.text('X14', 238, 117, 10.5, WHITE, { italic: true });
    lights(F, 960, 97);
    power(F, 1028, 108, 16);
    F.handle(30, 44, 176); F.handle(1170, 44, 176);
  }, { find: 'waves soundgrid titan server plugin multirack superrack', rear: { kind: 'layout', src: 234, parts: [
    ['hex', 16, 20, 278, 206], ['led', 150, 122, '#35e06a'],
    ['rocker', 334, 68], ['inlet', 334, 169], ['text', 372, 20, '100-240V AC 8/4A 50/60Hz', 9],
    ['hex', 468, 40, 616, 178], ['plate', 556, 122, 222, 86, '#17181b'], ['text', 596, 138, 'Service', 9], ['text', 750, 138, 'Service', 9],
    ['usba', 596, 162], ['usba', 596, 188], ['hdmi', 750, 174], ['usba', 821, 174], ['usba', 821, 198], ['usba', 875, 174], ['usba', 875, 198],
    ['ethercon', 1143, 76], ['text', 1143, 142, 'AUDIO NET', 9],
    ['screw', 14, 14], ['screw', 1186, 14], ['screw', 14, 220], ['screw', 1186, 220], ['screw', 430, 14], ['screw', 1070, 14], ['screw', 430, 220], ['screw', 1070, 220],
  ] } });

  // the half width chassis the smaller server and computer share
  const halfFront = (F, { frame: [c0, c1, c2], band }) => {
    F.panel('#141517', { finish: 'satin' });
    F.ears();
    F.rect(26, 3, 548, 215, metal(F, 0, 221, [[0, c0], [0.1, c1], [1, c2]]), { r: 6, stroke: '#1c1d20', sw: 2 });
    [[26, 1], [574, -1]].forEach(([x, s]) => {
      poly(F, [[x, 62], [x + s * 36, 111], [x, 160]], 'rgba(255,255,255,0.06)', 'rgba(0,0,0,0.55)', 3.5);
      F.line(x + s * 6, 10, x + s * 62, 60, 'rgba(0,0,0,0.45)', 3.5);
      F.line(x + s * 6, 212, x + s * 62, 162, 'rgba(0,0,0,0.45)', 3.5);
    });
    mesh(F, [[157, 13], [444, 13], [465, 52], [137, 52]], 10);
    mesh(F, [[137, 171], [465, 171], [446, 207], [157, 207]], 10);
    poly(F, [[91, 111], [123, 72], [478, 72], [509, 111], [478, 151], [123, 151]], band, '#26272a', 2.5);
    [[46, 23], [552, 23], [46, 197], [552, 197]].forEach(([x, y]) => hexScrew(F, x, y, 8));
  };

  add('srv-extremec', GROUP, 'Extreme-C server X15', 2, (F) => {
    halfFront(F, { frame: ['#7b7c7f', '#636467', '#48494c'], band: '#07080a' });
    F.text('EXTREME-C SERVER', 176, 101, 10, WHITE, { italic: true });
    F.text('X15', 176, 118, 10, WHITE, { italic: true });
    lights(F, 400, 101);
    power(F, 463, 111, 14);
  }, { half: true, find: 'waves soundgrid extreme-c server plugin half rack', rear: { kind: 'layout', src: 463, parts: [
    ['hex', 24, 160, 192, 278], ['inlet', 108, 112], ['text', 130, 26, '100-240V AC 4/2A', 17],
    ['hex', 253, 105, 800, 124], ['usbc', 712, 396], ['text', 712, 352, 'Service', 18],
    ['ethercon', 1009, 335], ['text', 1076, 222, 'AUDIO NET', 17],
    ['screw', 296, 30], ['screw', 710, 30], ['screw', 1134, 30], ['screw', 296, 80], ['screw', 1134, 80], ['screw', 296, 440], ['screw', 710, 440], ['screw', 1134, 440],
  ] } });

  add('srv-axisscope', GROUP, 'Axis Scope host computer', 2, (F) => {
    halfFront(F, { frame: ['#4a4b4f', '#35363a', '#222326'], band: '#060607' });
    F.text('AXIS SCOPE', 178, 100, 10.5, WHITE, { italic: true });
    usbPort(F, 152, 128); usbPort(F, 204, 128);
    power(F, 463, 111, 14);
  }, { half: true, find: 'waves axis scope host computer soundgrid lv1 superrack pc', rear: { kind: 'layout', src: 467, parts: [
    ['hex', 24, 178, 192, 274], ['inlet', 113, 116], ['text', 130, 28, '100-240V AC 4/2A', 17],
    ['hex', 254, 117, 503, 213], ['plate', 660, 190, 368, 218, '#17181b'],
    ['usba', 695, 318], ['usba', 695, 356], ['rj45', 822, 250], ['usba', 822, 318], ['usba', 822, 356], ['dp', 950, 298], ['hdmi', 950, 362],
    ['ethercon', 1106, 164], ['text', 1106, 284, 'AUDIO NET', 17],
    ['screw', 296, 30], ['screw', 710, 30], ['screw', 1134, 30], ['screw', 296, 444], ['screw', 710, 444], ['screw', 1134, 444],
  ] } });

  add('srv-axisproton', GROUP, 'Axis Proton host computer', 1, (F) => {
    F.panel('#141517', { finish: 'satin' });
    F.ears();
    F.rect(26, 2, 548, 106, metal(F, 0, 110, [[0, '#e3e5e8'], [0.35, '#aeb1b6'], [1, '#7c8085']]), { r: 4, stroke: '#3a3c40', sw: 1.5 });
    [[26, 1], [574, -1]].forEach(([x, s]) => {
      poly(F, [[x + s * 2, 8], [x + s * 56, 55], [x + s * 2, 102]], metal(F, 0, 110, [[0, '#f4f5f7'], [0.5, '#8b8f95'], [1, '#54575c']]), 'rgba(0,0,0,0.4)', 2);
    });
    poly(F, [[66, 55], [98, 13], [502, 13], [534, 55], [502, 97], [98, 97]], '#08090b', '#2c2d31', 2);
    F.text('AXIS PROTON', 162, 33, 10, WHITE, { italic: true });
    usbPort(F, 138, 70); usbPort(F, 188, 70);
    power(F, 476, 55, 13);
  }, { half: true, find: 'waves axis proton host computer soundgrid lv1 superrack compact pc', rear: { kind: 'layout', src: 232, parts: [
    ['inlet', 110, 112], ['hex', 240, 40, 300, 150], ['ethercon', 1090, 112], ['text', 1090, 198, 'AUDIO NET', 17],
    ['rj45', 640, 80], ['usba', 640, 150], ['usba', 720, 80], ['usba', 720, 150], ['usbc', 800, 80], ['hdmi', 800, 150], ['hdmi', 890, 80], ['dp', 890, 150],
    ['screw', 40, 26], ['screw', 1160, 26], ['screw', 40, 206], ['screw', 1160, 206],
  ] } });

  /*
   * The 2U plugin processing engine: a gloss black face with its screen,
   * encoder and two USB sockets on a raised square at the left, and a teardrop
   * of punched yellow mesh across the middle. Points are pixels of a front-on
   * photo 1892 wide and 345 high.
   */
  // a smooth closed outline through a ring of points
  const blob = (F, pts) => {
    const c = F.p.c, k = F.k, n = pts.length;
    c.beginPath();
    c.moveTo(pts[0][0] * k, pts[0][1] * k);
    for (let i = 0; i < n; i++) {
      const [a, b, d, e] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
      c.bezierCurveTo((b[0] + (d[0] - a[0]) / 6) * k, (b[1] + (d[1] - a[1]) / 6) * k, (d[0] - (e[0] - b[0]) / 6) * k, (d[1] - (e[1] - b[1]) / 6) * k, d[0] * k, d[1] * k);
    }
    c.closePath();
  };
  const fx = (px) => (px - 58) * (1200 / 1892), fy = (py) => (py - 67) * (221 / 345);
  const ring = (list) => list.map(([x, y]) => [fx(x), fy(y)]);
  // the back, as pixels of a rear photo 1653 wide
  const BU = 1200 / 1653, bx = (px) => (px - 45) * BU, by = (py) => (py - 51) * BU;
  const engineBack = () => {
    const W = '#e9eaec', DIM = '#1d261d';
    const t = (px, py, str, size = 9, col = W) => ['text', bx(px), by(py), str, size, col];
    const box = (x0, y0, x1, y1) => ['box', bx(x0), by(y0), (x1 - x0) * BU, (y1 - y0) * BU];
    const plate = (x0, y0, x1, y1, col) => ['plate', bx(x0), by(y0), (x1 - x0) * BU, (y1 - y0) * BU, col];
    const line = (x0, y0, x1, y1) => ['line', bx(x0), by(y0), bx(x1), by(y1)];
    const parts = [['hex', bx(75), by(66), 710 * BU, 74 * BU],
      // the drive bay with its four sockets behind a plate
      plate(58, 194, 786, 372, '#151619'), ['screw', bx(156), by(165)], ['screw', bx(576), by(165)],
      plate(132, 218, 176, 244, '#e9e9e4'), box(132, 218, 678, 244), t(154, 231, 'usb', 8, '#141518'), t(428, 292, 'usb bay', 15),
      ['thumb', bx(86), by(295)], ['thumb', bx(756), by(293)], t(292, 350, 'for help & support', 8),
    ];
    [196, 349, 502, 655].forEach((x, i) => parts.push(['led', bx(x), by(172), DIM], line(x, 182, x, 218), t(x, 231, 'abcd'[i], 11)));
    parts.push(['qr', bx(134), by(296), 66 * BU]);
    // three locking network sockets
    [879, 1007, 1130].forEach((x, i) => parts.push(['ethercon', bx(x), by(141)], plate(x - 18, 76, x + 18, 92, '#c9ccd1'), t(x, 84, 'PUSH', 7, '#17181b'), ['led', bx(x + 62), by(174), i === 1 ? '#35e06a' : DIM]));
    parts.push(box(793, 197, 1170, 221), t(812, 209, 'net', 10), t(881, 209, 'primary', 10), t(1001, 209, 'secondary', 10), t(1124, 209, 'control', 10));
    // MIDI and the two supply lights
    [1275, 1374, 1479].forEach((x) => parts.push(['din', bx(x), by(149)], ['led', bx(x + 47), by(174), DIM]));
    parts.push(box(1193, 197, 1510, 221), t(1214, 209, 'midi', 10), t(1274, 209, 'in', 10), t(1375, 209, 'thru', 10), t(1475, 209, 'out', 10),
      ['screw', bx(1510), by(163)], ['led', bx(1600), by(174), DIM], ['led', bx(1630), by(174), DIM],
      box(1532, 197, 1650, 221), t(1553, 209, 'psu', 10), t(1600, 209, 'a', 10), t(1630, 209, 'b', 10),
      line(1600, 221, 1600, 233), line(1600, 233, 1332, 233), line(1332, 233, 1332, 250),
      line(1630, 221, 1630, 240), line(1630, 240, 1600, 250),
      t(1307, 90, 'transform.engine', 16), box(1445, 72, 1652, 106), t(1474, 89, 'serial', 11), plate(1503, 76, 1648, 102, '#2a2b2f'),
      t(905, 362, 'designed & manufactured in the United Kingdom', 7));
    // two mains inlets, each with its own switch
    [[1150, 1370, 1212, 1291], [1415, 1640, 1478, 1565]].forEach(([x0, x1, ix, rx]) => parts.push(
      plate(x0, 250, x1, 346, '#101113'), ['screw', bx(x0 + 10), by(298)], ['screw', bx(x1 - 16), by(298)], ['inlet', bx(ix), by(298)], ['rocker', bx(rx), by(298)],
    ));
    parts.push(t(1212, 357, 'caution: shock hazard', 7), t(1212, 370, 'disconnect all power sources', 7), t(1390, 332, '100-240V', 7), t(1390, 345, '50/60Hz', 7), t(1390, 358, '200 W', 7), t(1660, 272, '⚠', 20));
    return { kind: 'layout', src: 334 * BU, parts };
  };

  add('fa-transform', GROUP, 'transform.engine', 2, (F) => {
    const c = F.p.c, k = F.k;
    F.panel('#0b0b0c', { finish: 'matte' });
    F.rect(52, 2, 1096, 217, F.p.grad(0, 0, 0, 221 * k, [[0, 'rgba(255,255,255,0.11)'], [0.42, 'rgba(255,255,255,0.03)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,255,255,0.02)']]));
    F.ears();
    [208, 1630].forEach((x) => [143, 346].forEach((y) => {
      F.circle(fx(x), fy(y), 11.5, '#1b1c1f', { stroke: 'rgba(255,255,255,0.28)', sw: 1.3 });
      poly(F, [0, 1, 2, 3, 4, 5].map((i) => [fx(x) + Math.cos((i * Math.PI) / 3) * 6.4, fy(y) + Math.sin((i * Math.PI) / 3) * 6.4]), '#000000', 'rgba(255,255,255,0.16)', 1);
    }));
    // the screen square
    F.rect(fx(262), fy(91), 323 * (1200 / 1892), 298 * (221 / 345), F.p.grad(0, fy(91) * k, 0, fy(389) * k, [[0, '#1e1f21'], [0.24, '#17181a'], [0.25, '#010101'], [1, '#0a0a0b']]), { r: 8, stroke: '#000000', sw: 2.5 });
    F.line(fx(268), fy(93), fx(579), fy(93), 'rgba(255,255,255,0.14)', 1.2);
    F.text('transform.', fx(447), fy(146), 11, WHITE, { align: 'right' });
    F.text('engine', fx(447), fy(146), 11, WHITE, { align: 'left', bold: false });
    const row = (str, py, col = WHITE) => F.text(str, fx(297), fy(py), 6.6, col, { align: 'left', font: 'mono', max: 100 });
    row('<  ip addresses', 215);
    F.rect(fx(294), fy(224), 100, 10.6, '#f4f5f6');
    row('p:192.168.1.21', 232, '#0a0a0b'); row('s:10.0.0.21', 248); row('c:172.27.18.28', 264);
    // the encoder in its yellow ring
    const [ex, ey] = [fx(511), fy(240)];
    F.circle(ex, ey, 21.5, '#050505', { stroke: '#f1ee10', sw: 2.6 });
    F.circle(ex - 1.5, ey, 17, F.p.radial((ex - 7) * k, (ey - 6) * k, 26 * k, [[0, '#4a4a4c'], [0.6, '#1d1d1f'], [1, '#0a0a0b']]));
    F.circle(ex - 5, ey, 11.5, '#3b3b3d', { stroke: 'rgba(0,0,0,0.5)', sw: 1.4 });
    F.p.knobs.push({ x: (ex - 1.5) * k, y: ey * k, r: 15 * k, col: '#2c2c2e' });
    // the two USB sockets under their bracket
    const ux = fx(371), uy = fy(316);
    [-1, 1].forEach((s) => {
      c.strokeStyle = WHITE; c.lineWidth = 1.5 * k;
      c.beginPath(); c.moveTo((ux + s * 14) * k, uy * k); c.lineTo((ux + s * 24) * k, uy * k); c.quadraticCurveTo((ux + s * 29) * k, uy * k, (ux + s * 29) * k, (uy + 6) * k); c.stroke();
    });
    F.circle(ux - 9, uy, 2, WHITE); F.line(ux - 9, uy, ux + 7, uy, WHITE, 1.3);
    poly(F, [[ux + 6, uy - 2.4], [ux + 11, uy], [ux + 6, uy + 2.4]], WHITE);
    F.line(ux - 4, uy, ux, uy - 4.5, WHITE, 1.1); F.circle(ux + 1.5, uy - 4.5, 1.5, WHITE);
    F.line(ux - 1, uy, ux + 2.5, uy + 4.5, WHITE, 1.1); F.rect(ux + 2.5, uy + 3, 3, 3, WHITE);
    [328, 418].forEach((x) => { usbPort(F, fx(x), fy(348)); F.rect(fx(x) - 10.5, fy(348) - 3.4, 21, 3.2, '#e8e9eb'); });
    // the teardrop: a gloss surround, then yellow punched with rows of holes
    const outer = ring([[640, 250], [672, 219], [720, 191], [820, 155], [970, 115], [1120, 95], [1220, 92], [1320, 98], [1420, 121], [1510, 174], [1552, 245], [1550, 285], [1515, 340], [1445, 376], [1345, 390], [1220, 386], [1070, 371], [920, 347], [770, 312], [670, 281]]);
    const inner = ring([[659, 250], [686, 224], [725, 202], [820, 172], [970, 136], [1120, 116], [1220, 112], [1320, 117], [1420, 141], [1497, 189], [1529, 245], [1529, 280], [1506, 328], [1443, 360], [1345, 369], [1220, 366], [1070, 350], [920, 326], [770, 297], [690, 273]]);
    blob(F, outer);
    c.fillStyle = F.p.grad(0, fy(92) * k, 0, fy(390) * k, [[0, '#050505'], [0.8, '#0c0c0d'], [0.95, '#4a4b4e'], [1, '#141415']]);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.13)'; c.lineWidth = 1.2 * k; c.stroke();
    blob(F, inner);
    c.fillStyle = F.p.grad(fx(659) * k, fy(367) * k, fx(1530) * k, fy(112) * k, [[0, '#a9ad0b'], [0.45, '#c6ca10'], [1, '#d9dd3a']]);
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#070705';
    for (let j = 0, y = fy(112) + 2; y < fy(372); j++, y += 10.5) {
      for (let x = fx(659) + (j % 2) * 5.95; x < fx(1535); x += 11.9) { c.beginPath(); c.arc(x * k, y * k, 4.7 * k, 0, Math.PI * 2); c.fill(); }
    }
    c.restore();
    blob(F, inner);
    c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 2.6 * k; c.stroke();
  }, { find: 'fourier audio transform engine vst3 plugin server host dante', rear: engineBack() });

  /*
   * Rack trays that hold Mac minis: a 1U for two of the 2018 to 2023 shape and
   * a 2U for three of the M4 shape. Laid out from straightened photos; the
   * backs are open, so the computers' own sockets show.
   */
  const powerMark = (F, x, y, r = 6) => {
    const c = F.p.c, k = F.k;
    c.strokeStyle = WHITE; c.lineWidth = 1.4 * k;
    c.beginPath(); c.arc(x * k, y * k, r * k, -Math.PI / 2 + 0.6, -Math.PI / 2 - 0.6 + Math.PI * 2); c.stroke();
    F.line(x, y - r - 1.5, x, y - 1, WHITE, 1.4);
  };
  const sunMark = (F, x, y, full) => {
    F.circle(x, y, 3.2, full ? WHITE : null, { stroke: WHITE, sw: 1.2 });
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; F.line(x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a) * 8, y + Math.sin(a) * 8, WHITE, 1.3); }
  };

  const oneBack = () => {
    const parts = [];
    [30, 631].forEach((x0) => {
      const u = (inch) => x0 + (inch / 7.76) * 539;
      parts.push(['mac', x0, 14, 539, 96, ['#a9acb1', '#75787e', '#54575d']], ['plate', u(0.3), 36, u(7.45) - u(0.3), 52, '#17181b'],
        ['dc', u(0.72), 62], ['c7', u(1.5), 62], ['rj45', u(2.45), 61]);
      [3.15, 3.5, 3.85, 4.2].forEach((v) => parts.push(['usbcv', u(v), 62]));
      parts.push(['hdmi', u(4.9), 62], ['usba', u(5.72), 62], ['usba', u(6.55), 62], ['hole', u(7.15), 62]);
    });
    parts.push(['screw', 600, 24], ['screw', 600, 98]);
    return { kind: 'layout', src: 121.7, parts };
  };

  add('sonnet-mini-1u', GROUP, 'RackMac mini 1U (2 minis)', 1, (F) => {
    F.panel('#1c1d20', { finish: 'matte' });
    F.ears();
    F.line(52, 2, 1148, 2, 'rgba(255,255,255,0.16)', 1.6);
    F.text('RACKMAC MINI', 56, 77, 9.5, WHITE, { align: 'left', max: 170 });
    [0, 549].forEach((dx) => {
      sunMark(F, 451 + dx, 28, true); F.dot(466 + dx, 28, 2.6, '#050506');
      sunMark(F, 451 + dx, 80, false); F.dot(437 + dx, 78, 2.6, '#050506');
      [19, 93].forEach((y) => hexScrew(F, 573 + dx, y, 6.5));
      F.circle(549 + dx, 46, 11.5, '#0b0b0c', { stroke: '#3a3c40', sw: 1.6 });
      F.circle(547 + dx, 44, 6, '#1d1e21');
      F.p.knobs.push({ x: (549 + dx) * F.k, y: 46 * F.k, r: 8 * F.k, col: '#141416' });
      powerMark(F, 549 + dx, 74);
      // the front USB 3 socket, stood on end
      F.rect(567 + dx, 42, 12, 32, '#c9ccd1', { r: 2 });
      F.rect(569.5 + dx, 45, 7, 26, '#0c0d10');
      F.rect(570 + dx, 47, 3, 22, '#2f7de0');
      F.text('SS', 591 + dx, 73, 7, WHITE, { italic: true });
      F.line(597 + dx, 73, 608 + dx, 73, WHITE, 1); F.circle(598 + dx, 73, 1.6, WHITE); F.line(600 + dx, 73, 603 + dx, 69.5, WHITE, 1); F.line(601 + dx, 73, 604 + dx, 76.5, WHITE, 1);
    });
    [[74, 282], [307, 521], [603, 834], [852, 1068]].forEach(([a, b]) => F.rect(a, 96, b - a, 11, '#050506', { r: 5.5, stroke: 'rgba(255,255,255,0.14)', sw: 1 }));
  }, { find: 'sonnet rackmac mini apple mac mini 2018 2020 2023 intel m1 m2 rack mount computer host', rear: oneBack() });

  const twoBack = () => {
    const V = 1200 / 874, X = (px) => (px - 12) * V, Y = (py) => (py - 232) * V;
    const parts = [['plate', X(30), Y(236), 842 * V, 190 * V, '#0d0e10']];
    [[52, 312], [328, 575], [600, 843]].forEach(([a, b]) => {
      const w = b - a;
      parts.push(['mac', X(a), Y(240), w * V, 118 * V, ['#f4f5f7', '#d9dbdf', '#b6b9bf']],
        ['c7', X(a + w * 0.21), Y(330)], ['rj45', X(a + w * 0.37), Y(329)], ['hdmi', X(a + w * 0.52), Y(331)]);
      [0.66, 0.74, 0.82].forEach((t) => parts.push(['usbcv', X(a + w * t), Y(330)]));
      // the shelf under it, and the bracket carrying its power button
      parts.push(['plate', X(a - 8), Y(358), (w + 16) * V, 9 * V, '#2b2d31'], ['plate', X(b - 38), Y(367), 26 * V, 18 * V, '#9ea2a9'], ['screw', X(b - 25), Y(376)]);
    });
    parts.push(['screw', X(320), Y(352)], ['screw', X(588), Y(352)]);
    return { kind: 'layout', src: 201 * V, parts };
  };

  add('sonnet-mini-2u', GROUP, 'RackMac mini 2U (3 minis)', 2, (F) => {
    F.panel('#2a2b2f', { finish: 'matte' });
    F.ears();
    F.line(52, 2, 1148, 2, 'rgba(255,255,255,0.18)', 2);
    const c = F.p.c, k = F.k;
    [[129, 96], [489, 467], [848, 831]].forEach(([x0, bx0], i) => {
      // the window on to the front of the computer
      F.rect(x0 - 3, 56, 244, 56, '#0d0e10', { r: 11 });
      F.rect(x0, 59, 238, 50, F.p.grad(0, 59 * k, 0, 109 * k, [[0, '#fbfcfd'], [0.6, '#e2e4e8'], [1, '#c3c6cc']]), { r: 8 });
      [27, 63].forEach((v) => F.rect(x0 + v, 70, 6.5, 23, '#232428', { r: 3 }));
      F.circle(x0 + 200, 82, 5.5, '#17181b', { stroke: '#8b8f95', sw: 1.2 });
      // rows of round vent holes
      c.fillStyle = '#060607';
      for (let j = 0; j < 4; j++) {
        for (let x = x0 + 5 + (j % 2) * 7.8; x < x0 + 244; x += 15.6) { c.beginPath(); c.arc(x * k, (133 + j * 13.4) * k, 5.6 * k, 0, Math.PI * 2); c.fill(); }
      }
      // the steel power button and the rubber cable grommet
      F.circle(bx0, 161, 17, '#55585e');
      F.circle(bx0, 161, 14.5, F.p.radial((bx0 - 5) * k, 156 * k, 22 * k, [[0, '#fbfcfd'], [0.5, '#c3c6cb'], [1, '#777b82']]));
      F.p.knobs.push({ x: bx0 * k, y: 161 * k, r: 13 * k, col: '#c9ccd1' });
      powerMark(F, bx0 + 6, 132);
      const gx = [403, 768, 1131][i];
      F.circle(gx, 157, 27, '#17181b', { stroke: 'rgba(255,255,255,0.14)', sw: 1.6 });
      F.circle(gx, 157, 20, '#26272a');
      F.circle(gx, 157, 15, '#020203');
    });
    F.text('RACKMAC MINI', 1096, 201, 9, WHITE, { max: 110 });
  }, { find: 'sonnet rackmac mini apple mac mini m4 2024 rack mount computer host', rear: twoBack() });
})();
