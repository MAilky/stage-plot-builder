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
})();
