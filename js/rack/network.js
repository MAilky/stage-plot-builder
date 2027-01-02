/*
 * Network switches (Mike, 29 Dec): the AV Line 19" switches. Original drawings
 * laid out from product photos; model numbers only, no maker logos. The M4250
 * carries its sockets on the back with just lamps on the face; the M4350 has
 * them on the face and its power supplies behind.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const R = SP.rackUnits;
  const { add } = R;
  const GROUP = 'Network switches';
  const WHITE = '#e9ebee', FAINT = '#9aa0a8';

  const label = (F, t, x, y, size = 5.6, col = FAINT) => F.text(t, x, y, size, col);
  const plate = (F) => {
    F.panel('#161719', { finish: 'matte' });
    F.ears();
    F.line(58, 0, 58, F.H, 'rgba(0,0,0,0.35)', 1.4);
    F.line(F.W - 58, 0, F.W - 58, F.H, 'rgba(0,0,0,0.35)', 1.4);
  };
  // one copper socket on the face
  const port = (F, x, y, up) => {
    F.rect(x - 14, y - 14, 28, 28, '#b6bac1', { r: 2 });
    F.rect(x - 10, y - 9, 20, 18, '#0c0d0f');
    F.rect(x - 5, up ? y - 13 : y + 9, 10, 4, '#0c0d0f');
  };
  const cage = (F, x, y, w = 36) => { F.rect(x - w / 2, y - 12, w, 24, '#c3c7ce', { r: 2 }); F.rect(x - w / 2 + 4, y - 8, w - 8, 16, '#0b0c0e'); };
  const etherface = (F, x, y) => {
    F.rect(x - 30, y - 34, 60, 68, '#c9ccd2', { r: 8 });
    F.circle(x, y, 23, '#17181b'); F.rect(x - 13, y - 11, 26, 22, '#050506', { r: 2 });
    F.circle(x - 21, y - 26, 3.4, '#4b4e55'); F.circle(x + 21, y + 26, 3.4, '#4b4e55');
  };
  // copper sockets in two rows (or one), returning where they end
  const bank = (F, x, n, y0, y1, pitch = 31) => {
    const cols = y1 === undefined ? n : Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const c = y1 === undefined ? i : Math.floor(i / 2), top = y1 === undefined || i % 2 === 0;
      port(F, x + c * pitch + Math.floor(c / 6) * 8, top ? y0 : y1, top);
    }
    return x + cols * pitch + Math.floor((cols - 1) / 6) * 8;
  };
  const cages = (F, x, n, y0, y1, pitch = 40, w) => {
    const cols = y1 === undefined ? n : Math.ceil(n / 2);
    for (let i = 0; i < n; i++) cage(F, x + (y1 === undefined ? i : Math.floor(i / 2)) * pitch, y1 === undefined || i % 2 === 0 ? y0 : y1, w);
    return x + cols * pitch;
  };

  /* --------------------------------------------- M4250: lamps on the face */

  const lamps = (model, total) => (F) => {
    plate(F);
    const mid = F.H / 2;
    F.text('AV Line', 150, mid - 26, 12, WHITE);
    F.rect(92, mid - 12, 116, 3, WHITE);
    label(F, model, 150, mid + 2, 6.4, WHITE);
    F.rect(128, mid + 16, 44, 18, '#c9ccd1', { r: 2 }); F.rect(132, mid + 20, 36, 8, '#0c0d0f');
    F.rect(196, mid + 19, 34, 12, '#c9ccd1', { r: 6 });
    F.circle(440, mid, 17, '#0c0d0f', { stroke: '#4a4d53', sw: 2 }); F.rect(437, mid - 12, 6, 24, '#2a2c30');
    // a pair of lamps to every port
    const cols = Math.ceil(total / 2), step = Math.min(31, 600 / cols);
    for (let i = 0; i < total; i++) {
      const x = 480 + Math.floor(i / 2) * step, y = i % 2 ? mid + 16 : mid - 16;
      F.rect(x - step * 0.36, y - 5, step * 0.72, 10, '#0a0b0d', { r: 3, stroke: '#3a3d43', sw: 1 });
      F.circle(x, i % 2 ? y + 15 : y - 15, 2.6, '#c9a82e');
    }
    [['POWER', '#39d98a'], ['FAN', '#39d98a'], ['POE', '#39d98a']].forEach(([t, c], i) => { F.led(1108, mid - 20 + i * 20, c, 4); label(F, t, 1124, mid - 20 + i * 20, 4); });
  };
  // the back of an M4250: management, copper, fibre and the mains
  const lampsBack = ({ rj, sfp, combo = 0, u = 1, model }) => ({ kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, x0 = 0.87, x1 = p.w - 0.87, mid = h / 2;
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#17181b', { r: 0.05 });
    p.text(model, x0 + 1.15, 0.2, 0.1, WHITE, { max: 2 });
    [x0 + 0.55, x0 + 1.25].forEach((x, i) => { jacks(p, x, mid + 0.1); K.label(p, i ? 'CONSOLE' : 'OOB', x, mid - 0.42); });
    K.usbc(p, x0 + 1.85, mid + 0.2);
    const room = x1 - 2.25 - (x0 + 2.35), total = rj + combo + sfp * 1.3, rows = u > 1 || rj + combo > 8 ? 2 : 1;
    const pitch = Math.min(0.58, room / Math.ceil(total / rows)), scale = Math.min(1, pitch / 0.55);
    const ys = rows === 1 ? [mid + 0.05] : u > 1 ? [mid - 0.75, mid + 0.75] : [mid - 0.33, mid + 0.33];
    let x = x0 + 2.35;
    const block = (n, draw, wide = 1) => {
      for (let i = 0; i < n; i++) draw(p, x + (Math.floor(i / rows) + 0.5) * pitch * wide, ys[i % rows]);
      if (n) x += Math.ceil(n / rows) * pitch * wide + 0.14;
    };
    block(rj, (q, cx, cy) => jacks(q, cx, cy, scale));
    block(combo, (q, cx, cy) => jacks(q, cx, cy, scale));
    block(sfp, K.sfp, 1.3);
    K.iec(p, x1 - 1.55, mid, 'AC IN', true);
  } });
  // a plain RJ45 socket, in inches; k shrinks it where they are packed close
  function jacks(p, x, y, k = 1) {
    p.rect(x - 0.26 * k, y - 0.27, 0.52 * k, 0.54, '#b9bdc3', { r: 0.03 });
    p.rect(x - 0.19 * k, y - 0.17, 0.38 * k, 0.36, '#0b0c0e');
    p.rect(x - 0.1 * k, y + 0.19, 0.2 * k, 0.06, '#0b0c0e');
  }

  const m4250 = (id, model, u, total, back, extra = '') => add(id, GROUP, `${model} AV switch`, u, lamps(model, total), { find: `netgear av line m4250 managed network switch poe ${extra}`, rear: lampsBack({ ...back, u, model }) });
  m4250('sw-4250-10g2f', 'M4250-10G2F-PoE+', 1, 12, { rj: 10, sfp: 2 }, 'gsm4212p 12 port');
  m4250('sw-4250-10g2xf', 'M4250-10G2XF-PoE+', 1, 12, { rj: 10, sfp: 2 }, '12 port');
  m4250('sw-4250-10g2xfpp', 'M4250-10G2XF-PoE++', 1, 12, { rj: 10, sfp: 2 }, '12 port');
  m4250('sw-4250-12m2xf', 'M4250-12M2XF', 1, 14, { rj: 12, sfp: 2 }, '2.5g msm4214x 14 port');
  m4250('sw-4250-16xf', 'M4250-16XF', 1, 16, { rj: 0, sfp: 16 }, '10g sfp fibre aggregation');
  m4250('sw-4250-26g4f', 'M4250-26G4F-PoE+', 1, 30, { rj: 24, combo: 2, sfp: 4 }, 'gsm4230p 30 port');
  m4250('sw-4250-26g4xf', 'M4250-26G4XF-PoE+', 1, 30, { rj: 24, combo: 2, sfp: 4 }, '30 port');
  m4250('sw-4250-26g4fpp', 'M4250-26G4F-PoE++', 1, 30, { rj: 24, combo: 2, sfp: 4 }, '30 port');
  m4250('sw-4250-40g8f', 'M4250-40G8F-PoE+', 1, 48, { rj: 40, sfp: 8 }, '48 port');
  m4250('sw-4250-40g8xf', 'M4250-40G8XF-PoE+', 1, 48, { rj: 40, sfp: 8 }, '48 port');
  m4250('sw-4250-40g8xfpp', 'M4250-40G8XF-PoE++', 2, 48, { rj: 40, sfp: 8 }, '48 port');

  /* ------------------------------------------ M4350: sockets on the face */

  // the little status column at the left end of the face
  const status = (F, x, model) => {
    const mid = F.H / 2;
    label(F, model, x + 44, mid - 34, 5.4, WHITE);
    ['POWER', 'FAN', 'POE', 'STACK'].forEach((t, i) => { F.led(x + 8, mid - 12 + i * 15, i === 2 ? '#c9a82e' : '#39d98a', 3.2); label(F, t, x + 34, mid - 12 + i * 15, 4); });
  };
  const face = (model, { rj = 0, sfp = 0, up = 0, qsfp = 0, ether = 0, half = false }) => (F) => {
    if (half) { F.panel('#161719', { finish: 'matte' }); F.ears([], { line: false }); } else plate(F);
    const mid = F.H / 2, rows = half || rj + sfp > 12 || F.H > 150 ? [mid - 19, mid + 19] : [mid];
    status(F, half ? 40 : 66, model);
    let x = half ? 136 : 176;
    if (ether) {
      for (let i = 0; i < ether; i++) etherface(F, x + 34 + i * 74, mid);
      x += ether * 74 + 34;
    }
    const copper = half ? 29 : Math.min(31, 650 / Math.ceil((rj || 2) / rows.length));
    if (rj) x = bank(F, x + 16, rj, rows[0], rows[1], copper) + 10;
    if (sfp) x = cages(F, x + 14, sfp, rows[0], rows[1], half ? 30 : 40, half ? 26 : 36) + 6;
    if (up) x = cages(F, half ? Math.min(x + 12, F.W - 110) : F.W - 74 - up * 42, up, mid, undefined, half ? 34 : 42, half ? 30 : 36);
    if (qsfp) cages(F, F.W - 76 - qsfp * 56, qsfp, mid, undefined, 56, 50);
  };
  // behind an M4350: management, fans and two power supplies
  const faceBack = ({ model, rj = 0, half = false }) => ({ kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, w = p.w, mid = h / 2;
    const x0 = half ? 0.25 : 0.87, x1 = w - x0;
    p.rect(x0, 0.02, x1 - x0, h - 0.04, '#17181b', { r: 0.05 });
    jacks(p, x0 + 0.45, mid - 0.2); K.usba(p, x0 + 0.45, mid + 0.42);
    if (half) {
      [2.2, 3.7].forEach((x) => K.fan(p, x0 + x, mid, 0.62));
      K.iec(p, x1 - 0.8, mid, 'AC IN', false);
      return;
    }
    p.text(model, x0 + 1.9, 0.2, 0.1, WHITE, { max: 2.2 });
    [2.0, 3.5].forEach((x) => K.fan(p, x0 + x, mid + 0.08, 0.64));
    for (let i = 0; i < rj; i++) jacks(p, x0 + 5 + Math.floor(i / 2) * 0.55, i % 2 ? mid + 0.33 : mid - 0.33);
    [[9.4, 'PSU 1'], [13.4, 'PSU 2']].forEach(([x, t]) => { K.iec(p, x0 + x, mid - 0.08, t, false); K.fan(p, x0 + x + 1.7, mid, 0.66); });
  } });
  const m4350 = (id, model, spec, extra = '') => add(id, GROUP, `${model} AV switch`, 1, face(model, spec), { half: !!spec.half, faceIO: true, find: `netgear av line m4350 managed network switch ${extra}`, rear: faceBack({ model, rj: spec.ether ? 8 : 0, half: !!spec.half }) });
  m4350('sw-4350-24g4xf', 'M4350-24G4XF', { rj: 24, up: 4 }, 'poe 28 port');
  m4350('sw-4350-48g4xf', 'M4350-48G4XF', { rj: 48, up: 4 }, 'poe 52 port');
  m4350('sw-4350-24x4v', 'M4350-24X4V', { rj: 24, up: 4 }, '10g 25g');
  m4350('sw-4350-24f4v', 'M4350-24F4V', { sfp: 24, up: 4 }, '10g 25g sfp fibre');
  m4350('sw-4350-40x4c', 'M4350-40X4C', { rj: 40, qsfp: 4 }, '10g 100g');
  m4350('sw-4350-16m4v', 'M4350-16M4V', { ether: 8, rj: 0, up: 4 }, '2.5g ethercon poe');
  m4350('sw-4350-8x8f', 'M4350-8X8F', { rj: 8, sfp: 8, half: true }, '10g half width');
  m4350('sw-4350-12x12f', 'M4350-12X12F', { rj: 12, sfp: 12, half: true }, '10g half width');

  /* ------------------------------------------- L-Acoustics LS10, half width */

  add('la-ls10', GROUP, 'LS10 AVB switch', 1, (F) => {
    F.panel('#141518', { finish: 'matte' });
    F.ears([], { line: false });
    F.text('LS10', 118, 38, 19, WHITE, { bold: true });
    [['PWR', '#39d98a'], ['FLT', '#2b2d31'], ['RST', '#2b2d31']].forEach(([t, c], i) => { F.led(40 + i * 22, 74, c, 3.4); label(F, t, 40 + i * 22, 91, 4.4); });
    for (let i = 0; i < 10; i++) { F.led(122 + i * 15, 74, '#39d98a', 2.8); label(F, String(i + 1), 122 + i * 15, 91, 4); }
    for (let i = 0; i < 5; i++) { etherface(F, 306 + i * 59, 50); label(F, String(i + 1), 306 + i * 59, 97, 5.4); }
  }, { half: true, faceIO: true, find: 'l-acoustics ls10 milan avb network switch', rear: { kind: 'custom', draw(p) {
    const K = SP.rearKit, h = p.h, w = p.w, mid = h / 2;
    p.rect(0.25, 0.02, w - 0.5, h - 0.04, '#17181b', { r: 0.05 });
    [6, 7, 8].forEach((n, i) => K.ethercon(p, 0.9 + i * 1.05, mid, String(n)));
    [9, 10].forEach((n, i) => { K.sfp(p, 4.15 + i * 0.8, mid); K.label(p, `SFP ${n}`, 4.15 + i * 0.8, mid + 0.5); });
    ['24V IN', '24V OUT'].forEach((t, i) => { const x = 6.1 + i * 0.75; p.circle(x, mid, 0.2, '#b9bdc3'); p.circle(x, mid, 0.12, '#0b0c0d'); K.label(p, t, x, mid + 0.5); });
    K.iec(p, w - 1.0, mid, 'AC IN', false);
  } } });
})();
