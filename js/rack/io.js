/*
 * Desk I/O racks and stage boxes, XLR splits, multipin panels and mains
 * distros for the rack builder. Layouts follow the way each front panel is
 * arranged; model names only, no maker names or logos (the `find` words let a
 * search for a maker find them). Coordinates are pixels across a 1200px panel,
 * as in units.js (1U is 110.5px tall).
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const add = SP.rackUnits.add;
  const IO = 'Desk I/O racks';
  const SPL = 'XLR splits & multipin';
  const PWR = 'Mains distros';
  const WHITE = '#eef0ee';
  const FAINT = 'rgba(232,234,232,0.72)';
  const opt = (find) => ({ find });
  const TAU = Math.PI * 2;

  const label = (F, s, x, y, col = FAINT, size = 6.5) => F.text(s, x, y, size, col);
  const face = (F, col = '#141518', finish = 'matte') => { F.panel(col, { finish }); F.ears(); };

  /* ------------------------------------------------------------ hardware */

  const screw = (F, x, y, r = 4) => {
    F.circle(x, y, r, '#8a8e95', { stroke: '#26282c', sw: 1 });
    F.line(x - r * 0.6, y - r * 0.2, x + r * 0.6, y + r * 0.2, '#26282c', 1.2);
  };
  // a round female (input) XLR with its latch tab
  const xf = (F, x, y, r = 24) => {
    F.circle(x, y, r, '#3b3e44', { stroke: '#848890', sw: r * 0.08 });
    F.circle(x, y, r * 0.76, '#0b0c0e');
    [[-0.32, -0.15], [0.32, -0.15], [0, 0.36]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.12, '#000000', { stroke: '#565a61', sw: 1 }));
    F.rect(x - r * 0.24, y - r * 1.12, r * 0.48, r * 0.36, '#c5c8ce', { r: r * 0.08 });
    screw(F, x - r * 0.9, y + r * 0.84, r * 0.14);
    screw(F, x + r * 0.9, y - r * 0.84, r * 0.14);
  };
  // a male (output) XLR with its pins
  const xm = (F, x, y, r = 24) => {
    F.circle(x, y, r, '#2a2c31', { stroke: '#848890', sw: r * 0.08 });
    F.circle(x, y, r * 0.76, '#0a0a0c', { stroke: '#34373d', sw: 1.2 });
    [[-0.3, -0.14], [0.3, -0.14], [0, 0.34]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.11, '#d8c27a'));
    screw(F, x - r * 0.9, y + r * 0.84, r * 0.14);
    screw(F, x + r * 0.9, y - r * 0.84, r * 0.14);
  };
  const ethercon = (F, x, y, r = 24) => {
    F.rect(x - r, y - r * 1.12, r * 2, r * 2.24, '#b6bac0', { r: r * 0.2 });
    F.circle(x, y, r * 0.8, '#1c1e22');
    F.rect(x - r * 0.38, y - r * 0.34, r * 0.76, r * 0.66, '#0a0b0d');
    F.rect(x - r * 0.2, y + r * 0.3, r * 0.4, r * 0.18, '#0a0b0d');
    F.rect(x - r * 0.24, y - r * 0.3, r * 0.48, r * 0.1, '#c9a54a');
    screw(F, x - r * 0.76, y - r * 0.9, r * 0.13);
    screw(F, x + r * 0.76, y + r * 0.9, r * 0.13);
  };
  const bnc = (F, x, y, r = 14) => {
    F.circle(x, y, r, '#b9bdc3', { stroke: '#4a4d52', sw: r * 0.12 });
    F.circle(x, y, r * 0.64, '#2a2c31');
    F.circle(x, y, r * 0.3, '#d5d8dd');
    F.circle(x, y, r * 0.1, '#111214');
    F.rect(x - r * 1.18, y - r * 0.14, r * 0.3, r * 0.28, '#d8dbe0');
    F.rect(x + r * 0.88, y - r * 0.14, r * 0.3, r * 0.28, '#d8dbe0');
  };
  const optic = (F, x, y, r = 34) => {
    F.circle(x, y, r * 1.12, '#8e939a', { stroke: '#41444a', sw: 1.4 });
    F.circle(x, y, r, '#121316', { stroke: '#4c5057', sw: r * 0.12 });
    F.circle(x, y, r * 0.58, '#24272d');
    F.circle(x, y, r * 0.22, '#08080a');
    [0, 1, 2, 3].forEach((i) => screw(F, x + Math.cos(i * TAU / 4 + 0.78) * r * 1.34, y + Math.sin(i * TAU / 4 + 0.78) * r * 1.34, r * 0.1));
  };
  const iec = (F, x, y, sw = true) => {
    F.rect(x - 34, y - 28, 68, 56, '#0a0b0d', { r: 8, stroke: '#5c6066', sw: 2 });
    F.rect(x - 22, y - 18, 44, 36, '#1d1e22', { r: 6 });
    [[-10, 3], [10, 3], [0, -8]].forEach(([dx, dy]) => F.rect(x + dx - 2.2, y + dy - 5, 4.4, 10, '#c9ccd1'));
    if (sw) F.rocker(x + 62, y, 24, 44, '#141416');
  };
  const card = (F, x, y, w, h, col) => F.rect(x, y, w, h, col, { r: 3, stroke: 'rgba(255,255,255,0.14)', sw: 1.2 });
  const thumb = (F, x, y, r = 11) => {
    F.circle(x, y, r, '#c9ccd1', { stroke: '#4a4d52', sw: 2 });
    F.line(x - r * 0.6, y, x + r * 0.6, y, '#3a3d42', 2.2);
  };
  const slots = (F, x, y, w, h, n) => { for (let i = 0; i < n; i++) F.rect(x + i * (w / n), y, (w / n) * 0.55, h, '#040405', { r: 3 }); };
  const knob = (F, x, y, r, a = 0) => {
    F.circle(x, y, r * 1.1, '#07080a', { stroke: '#3a3c42', sw: r * 0.09 });
    F.knob(x, y, r * 0.9, 'black', { a, scale: false, style: 'metal' });
  };
  const cheeks = (F, col = '#0e0f12') => { F.rect(62, 6, 24, F.H - 12, col, { r: 6 }); F.rect(1114, 6, 24, F.H - 12, col, { r: 6 }); };

  /* ------------------------------------------------------ SD and D series */

  add('io-sdrack', IO, 'SD-Rack I/O (56 in, 56 out)', 10, (F) => {
    face(F, '#18191d');
    const psu = (x) => {
      card(F, x, 20, 318, 290, '#232429');
      [[14, 34], [304, 34], [14, 296], [304, 296]].forEach(([a, b]) => screw(F, x + a, b, 6));
      F.rect(x + 18, 56, 146, 170, '#0a0b0d', { r: 6 });
      F.perf(x + 26, 66, 130, 150, '#34363c');
      F.rocker(x + 244, 90, 34, 56, '#101114');
      iec(F, x + 244, 182, false);
      F.led(x + 196, 244, '#2fe05a', 5);
      label(F, 'SD-Rack PSU', x + 159, 280, WHITE, 11);
    };
    psu(68); psu(814);
    card(F, 406, 20, 388, 290, '#1f2026');
    F.lcd(426, 48, 100, 62, { bg: '#4a4ab0', fg: '#eef0ff', lines: ['MADI', '96 kHz'], size: 15 });
    [[556, 56], [594, 56], [556, 98], [594, 98]].forEach(([x, y]) => F.button(x, y, 28, 26, '#d8dadd'));
    optic(F, 662, 82, 28); optic(F, 744, 82, 28);
    label(F, 'A', 662, 128, WHITE, 10); label(F, 'B', 744, 128, WHITE, 10);
    for (let i = 0; i < 4; i++) { bnc(F, 444 + i * 54, 184, 16); bnc(F, 444 + i * 54, 236, 16); }
    label(F, 'MADI', 470, 156, FAINT, 7); label(F, 'SPLIT', 578, 156, FAINT, 7); label(F, 'CLOCK', 686, 156, FAINT, 7);
    F.rect(690, 222, 46, 28, '#c9ccd1', { r: 3 }); F.rect(697, 228, 32, 14, '#111214');
    label(F, 'SD-Rack MADI POD', 600, 282, WHITE, 11);
    for (let i = 0; i < 14; i++) {
      const x = 70 + i * 76, cx = x + 37;
      const kind = i < 7 ? 'in' : i < 12 ? 'out' : 'aes';
      card(F, x + 1, 326, 73, 758, kind === 'in' ? '#2b318a' : kind === 'out' ? '#24262b' : '#3a3d43');
      thumb(F, cx, 344); thumb(F, cx, 1066);
      if (kind === 'aes') [430, 566, 702, 838].forEach((y, j) => { xm(F, cx, y, 24); label(F, (j * 2 + 1) + '-' + (j * 2 + 2), cx, y - 42, WHITE, 9); });
      else for (let n = 0; n < 8; n++) { const y = 396 + n * 80; (kind === 'in' ? xf : xm)(F, cx, y, 24); label(F, String(n + 1), cx - 28, y + 30, WHITE, 8); }
      label(F, kind === 'in' ? 'MIC/LINE' : kind === 'out' ? 'LINE OUT' : 'AES/EBU', cx, 1036, WHITE, 8);
    }
  }, opt('digico sd rack stage rack io optocore madi'));

  const rows8 = (F, y0, pitch, n, xs, fem, start, r, name) => {
    for (let k = 0; k < n; k++) {
      const y = y0 + k * pitch;
      xs.forEach((x, i) => { (fem ? xf : xm)(F, x, y, r); F.text(String(start + k * 8 + i + 1), x + r + 18, y + 8, 14, WHITE); });
      if (name) {
        const mid = (xs[0] + xs[7]) / 2;
        F.line(xs[0], y + r + 20, xs[7], y + r + 20, 'rgba(238,240,238,0.8)', 1.4);
        F.rect(mid - 80, y + r + 13, 160, 14, '#141519');
        label(F, name + ' ' + (start + k * 8 + 1) + '-' + (start + k * 8 + 8), mid, y + r + 20, WHITE, 8);
      }
    }
  };
  add('io-d2', IO, 'D2-Rack I/O (48 in, 16 out)', 9, (F) => {
    face(F, '#141519');
    slots(F, 92, 14, 1016, 28, 40);
    F.text('D2-Rack', 1030, 68, 22, WHITE);
    F.handle(112, 108, 690); F.handle(1090, 108, 690);
    const xs = Array.from({ length: 8 }, (_, i) => 190 + i * 112);
    rows8(F, 122, 105, 6, xs, true, 0, 25, 'MIC LINE IN');
    rows8(F, 768, 100, 2, xs, false, 0, 25, 'LINE OUT');
    [['PSU 1', 902], ['PSU 2', 936]].forEach(([t, y]) => { F.led(1114, y, '#ff3b30', 5); label(F, t, 1088, y, WHITE, 7); });
    slots(F, 92, 952, 1016, 28, 40);
  }, opt('digico d2 rack stage rack io'));

  add('io-drack', IO, 'D-Rack I/O (32 in, 16 out)', 7, (F) => {
    face(F, '#0d0e11');
    F.rect(92, 8, 1016, 522, '#17181c', { r: 8, stroke: 'rgba(255,255,255,0.12)', sw: 1.4 });
    F.rect(92, 536, 1016, 228, '#131418', { r: 6 });
    F.text('D-Rack', 1024, 44, 20, WHITE);
    F.handle(134, 70, 470); F.handle(1066, 70, 470);
    const xs = Array.from({ length: 8 }, (_, i) => 214 + i * 104);
    rows8(F, 106, 114, 4, xs, true, 0, 27, 'MIC LINE IN');
    rows8(F, 586, 100, 2, xs, false, 0, 26, 'LINE OUT');
    [['LINK OK', 650, '#2fe05a'], ['PSU 1', 690, '#ff3b30'], ['PSU 2', 726, '#ff3b30']].forEach(([t, y, c]) => { F.led(168, y, c, 5); label(F, t, 128, y, WHITE, 7); });
  }, opt('digico d rack stage box io'));

  add('io-sdmini', IO, 'SD-MiNi Rack I/O (up to 32 x 32)', 4, (F) => {
    face(F, '#16171b');
    card(F, 66, 16, 330, 410, '#212329');
    optic(F, 140, 90, 34); optic(F, 140, 196, 34);
    label(F, 'A', 196, 90, WHITE, 14); label(F, 'B', 196, 196, WHITE, 14);
    F.lcd(232, 56, 118, 62, { bg: '#6a6fd0', fg: '#0c0d20', lines: ['96 kHz', 'OPTO A'], size: 15 });
    [[248, 150], [290, 150], [332, 150], [269, 188], [311, 188]].forEach(([x, y]) => F.button(x, y, 30, 24, '#d8dadd'));
    for (let i = 0; i < 4; i++) { bnc(F, 120 + i * 64, 286, 17); bnc(F, 120 + i * 64, 346, 17); }
    label(F, 'MADI MAIN  ·  MADI AUX  ·  CLOCK', 232, 252, FAINT, 6.5);
    label(F, 'SD-Rack MADI POD', 232, 404, WHITE, 11);
    slots(F, 424, 22, 500, 56, 34);
    F.text('SD-MINI Rack', 1030, 48, 20, WHITE);
    for (let k = 0; k < 4; k++) {
      const y = 92 + k * 84;
      card(F, 416, y, 716, 80, '#26282e');
      thumb(F, 436, y + 40); thumb(F, 1112, y + 40);
      for (let n = 0; n < 8; n++) { const x = 496 + n * 80; (k < 2 ? xm : xf)(F, x, y + 40, 25); F.text(String(n + 1), x + 34, y + 68, 9, WHITE); }
    }
    F.led(1066, 434, '#ff3b30', 4); F.led(1100, 434, '#ff3b30', 4);
  }, opt('digico sd mini rack io'));

  add('io-sdnano', IO, 'SD-Nano Rack I/O (8 in, 8 out)', 2, (F) => {
    face(F, '#16171b');
    optic(F, 112, 74, 28); optic(F, 224, 74, 28);
    label(F, 'A', 112, 118, WHITE, 11); label(F, 'B', 224, 118, WHITE, 11);
    F.lcd(132, 142, 84, 44, { bg: '#6a6fd0', fg: '#0c0d20', lines: ['96K OK'], size: 16 });
    [[84, 150], [84, 186], [250, 164]].forEach(([x, y]) => F.button(x, y, 28, 22, '#d8dadd'));
    bnc(F, 310, 62, 15); bnc(F, 310, 112, 15); bnc(F, 362, 112, 15);
    F.rect(300, 162, 40, 24, '#c9ccd1', { r: 3 });
    F.text('SD-NANO Rack', 920, 20, 12, WHITE);
    [[38, false], [128, true]].forEach(([y, fem]) => {
      card(F, 420, y, 716, 82, '#26282e');
      thumb(F, 442, y + 41); thumb(F, 1114, y + 41);
      for (let n = 0; n < 8; n++) { const x = 500 + n * 78; (fem ? xf : xm)(F, x, y + 41, 25); F.text(String(n + 1), x + 33, y + 68, 9, WHITE); }
    });
  }, opt('digico sd nano rack io'));

  /* --------------------------------------------------------- MixRacks */

  // a distributed desk engine: rows of 8 ins and 4 outs, I/O port slots, the link ports and power
  const mixrack = (name, rows, ports, psus) => (F) => {
    const H = F.H;
    face(F, '#1b1d22', 'satin');
    cheeks(F);
    const y0 = 70, pitch = Math.min(92, (H * 0.6 - y0) / (rows - 1));
    const r = Math.min(26, pitch * 0.34);
    label(F, 'Input', 403, 24, FAINT, 8); label(F, 'Output', 931, 24, FAINT, 8);
    for (let k = 0; k < rows; k++) {
      const y = y0 + k * pitch;
      for (let i = 0; i < 8; i++) { const x = 130 + i * 78; xf(F, x, y, r); F.text(String(k * 8 + i + 1), x + r + 11, y + r - 5, 9, FAINT); }
      for (let j = 0; j < 4; j++) { const x = 796 + j * 90; xm(F, x, y, r); F.text(String(k * 4 + j + 1), x + r + 11, y + r - 5, 9, FAINT); }
    }
    F.line(742, y0 - 30, 742, y0 + (rows - 1) * pitch + 30, 'rgba(255,255,255,0.3)', 1.4);
    const yb = y0 + (rows - 1) * pitch + pitch * 0.62;
    const room = H - 22 - yb;
    const ph = Math.min(92, room / ports - 6);
    for (let i = 0; i < ports; i++) {
      const y = yb + i * (ph + 6);
      card(F, 104, y, 396, ph, '#25272d');
      screw(F, 122, y + ph / 2, 7); screw(F, 482, y + ph / 2, 7);
      label(F, 'I/O Port ' + (i + 1), 180, y + 13, FAINT, 8);
    }
    const cy = H - 62;
    F.text(name, 624, yb + 34, 32, WHITE);
    label(F, 'MIXRACK', 624, yb + 68, FAINT, 9);
    bnc(F, 752, yb + 34, 14); bnc(F, 798, yb + 34, 14); label(F, 'CLOCK', 775, yb + 62, FAINT, 6);
    [['NET', 556], ['SURF', 626], ['DX1', 700], ['DX2', 770], ['ME', 840]].forEach(([t, x]) => { ethercon(F, x, cy, 22); label(F, t, x, cy + 38, FAINT, 6.5); });
    iec(F, 924, cy, true);
    if (psus > 1) {
      card(F, 1012, cy - 46, 96, 96, '#1f2025');
      screw(F, 1022, cy - 36, 5); screw(F, 1098, cy + 40, 5);
      label(F, 'PSU 2', 1060, cy, FAINT, 9);
    }
    F.led(1050, yb + 26, '#2fe05a', 5); label(F, 'POWER', 1050, yb + 48, FAINT, 6);
  };
  add('io-dm32', IO, 'DM32 MixRack (32 in, 16 out)', 7, mixrack('DM32', 4, 3, 2), opt('allen heath dlive dm32 mix rack stage box'));
  add('io-dm48', IO, 'DM48 MixRack (48 in, 24 out)', 8, mixrack('DM48', 6, 3, 2), opt('allen heath dlive dm48 mix rack stage box'));
  add('io-dm64', IO, 'DM64 MixRack (64 in, 32 out)', 10, mixrack('DM64', 8, 3, 2), opt('allen heath dlive dm64 mix rack stage box'));
  add('io-cdm32', IO, 'CDM32 MixRack (32 in, 16 out)', 5, mixrack('CDM32', 4, 1, 1), opt('allen heath dlive cdm32 mix rack compact stage box'));
  add('io-cdm48', IO, 'CDM48 MixRack (48 in, 24 out)', 7, mixrack('CDM48', 6, 1, 1), opt('allen heath dlive cdm48 mix rack compact stage box'));
  add('io-cdm64', IO, 'CDM64 MixRack (64 in, 32 out)', 8, mixrack('CDM64', 8, 1, 1), opt('allen heath dlive cdm64 mix rack compact stage box'));

  add('io-dm0', IO, 'DM0 MixRack (engine, I/O cards only)', 4, (F) => {
    face(F, '#1b1d22', 'satin');
    cheeks(F);
    for (let i = 0; i < 3; i++) {
      const y = 28 + i * 132;
      card(F, 100, y, 430, 112, '#25272d');
      screw(F, 118, y + 56, 7); screw(F, 512, y + 56, 7);
      label(F, 'I/O Port ' + (i + 1), 184, y + 14, FAINT, 8);
    }
    F.text('DM0', 660, 92, 40, WHITE); label(F, 'MIXRACK', 660, 130, FAINT, 10);
    iec(F, 990, 82, true); iec(F, 990, 184, true);
    bnc(F, 800, 214, 14); bnc(F, 846, 214, 14); label(F, 'CLOCK', 823, 246, FAINT, 6);
    F.jack(912, 214, 14); knob(F, 968, 282, 18, -40); label(F, 'PHONES', 912, 246, FAINT, 6);
    [['NET', 576], ['SURF', 660], ['DX1', 746], ['DX2', 826], ['ME', 906]].forEach(([t, x]) => { ethercon(F, x, 350, 24); label(F, t, x, 394, FAINT, 7); });
    F.led(1062, 310, '#2fe05a', 5); label(F, 'POWER', 1062, 332, FAINT, 6);
  }, opt('allen heath dlive dm0 mix rack engine'));

  add('io-dx168', IO, 'DX168 expander in rack kit (16 in, 8 out)', 4, (F) => {
    face(F, '#0d0e11');
    F.rect(70, 6, 1060, 322, '#212329', { r: 10, stroke: 'rgba(255,255,255,0.14)', sw: 1.4 });
    for (let k = 0; k < 2; k++) {
      const y = 88 + k * 130;
      for (let i = 0; i < 8; i++) { const x = 140 + i * 76; xf(F, x, y, 27); F.text(String(k * 8 + i + 1), x - 34, y + 28, 9, FAINT); }
      for (let j = 0; j < 4; j++) { const x = 780 + j * 72; xm(F, x, y, 26); F.text(String(k * 4 + j + 1), x, y + 46, 9, FAINT); }
      ethercon(F, 1076, y, 24); label(F, k ? 'DX B' : 'DX A', 1076, y + 42, FAINT, 8);
    }
    label(F, 'MIC/LINE IN', 406, 26, FAINT, 8); label(F, 'LINE OUT', 888, 26, FAINT, 8);
    F.text('DX168', 600, 302, 20, WHITE);
    F.rect(92, 340, 1016, 92, '#070709', { r: 4 });
    slots(F, 380, 362, 440, 46, 18);
  }, opt('allen heath dx168 ab168 stage box expander dlive sq'));

  add('io-dx32', IO, 'DX32 modular expander (up to 32 x 32)', 4, (F) => {
    face(F, '#1c1e23', 'satin');
    for (let k = 0; k < 4; k++) {
      const y = 16 + k * 104;
      card(F, 82, y, 862, 98, '#2a2c33');
      thumb(F, 102, y + 49); thumb(F, 924, y + 49);
      for (let n = 0; n < 8; n++) { const x = 176 + n * 96; (k < 2 ? xf : xm)(F, x, y + 49, 28); F.text(String((k % 2) * 8 + n + 1), x + 40, y + 76, 10, FAINT); }
      label(F, k < 2 ? 'IN' : 'OUT', 130, y + 16, FAINT, 8);
    }
    F.text('DX32', 1042, 66, 28, WHITE);
    ethercon(F, 1004, 176, 26); ethercon(F, 1082, 176, 26); label(F, 'DX A', 1004, 222, FAINT, 9); label(F, 'DX B', 1082, 222, FAINT, 9);
    F.led(1012, 282, '#2fe05a', 6); F.led(1062, 282, '#2fe05a', 6); label(F, 'PSU', 1037, 306, FAINT, 7);
    iec(F, 1032, 376, false);
  }, opt('allen heath dx32 expander dlive modular'));

  add('io-gx4816', IO, 'GX4816 stage box (48 in, 16 out)', 5, (F) => {
    face(F, '#18191d');
    cheeks(F);
    label(F, 'Inputs', 466, 20, WHITE, 9); label(F, 'Outputs', 993, 20, WHITE, 9);
    for (let k = 0; k < 4; k++) {
      const y = 72 + k * 90;
      for (let i = 0; i < 12; i++) { const x = 126 + i * 62; xf(F, x, y, 23); F.text(String(k * 12 + i + 1), x - 24, y + 32, 8, FAINT); }
      for (let j = 0; j < 4; j++) { const x = 900 + j * 62; xm(F, x, y, 23); F.text(String(k * 4 + j + 1), x - 24, y + 32, 8, FAINT); }
    }
    iec(F, 150, 482, true);
    F.text('GX4816', 560, 470, 30, WHITE);
    [['GX', 902], ['DX1', 982], ['DX2', 1062]].forEach(([t, x]) => { ethercon(F, x, 490, 26); label(F, t, x, 448, WHITE, 10); });
  }, opt('allen heath gx4816 stage box sq qu dlive'));

  add('io-ar2412', IO, 'AR2412 audio rack (24 in, 12 out)', 3, (F) => {
    face(F, '#141518');
    F.text('AR2412', 170, 18, 12, WHITE); label(F, 'Mic/Line in', 560, 18, FAINT, 8); label(F, 'Line out', 700, 18, FAINT, 8);
    for (let k = 0; k < 3; k++) {
      const y = 70 + k * 96;
      for (let i = 0; i < 8; i++) { const x = 116 + i * 68; xf(F, x, y, 25); F.text(String(k * 8 + i + 1), x + 30, y + 30, 8, FAINT); }
      for (let j = 0; j < 4; j++) { const x = 710 + j * 82; xm(F, x, y, 25); F.text(String(k * 4 + j + 1), x + 32, y + 30, 8, FAINT); }
    }
    F.line(650, 30, 650, 300, 'rgba(255,255,255,0.3)', 1.4);
    [['EXPANDER', 70, '#202228'], ['MONITOR', 166, '#202228'], ['dSNAKE', 262, '#1c3552']].forEach(([t, y, col]) => {
      F.rect(1036, y - 44, 96, 88, col, { r: 6 });
      label(F, t, 1084, y - 34, WHITE, 7); ethercon(F, 1084, y + 8, 22);
    });
  }, opt('allen heath ar2412 audio rack stage box qu sq'));

  add('io-ar84', IO, 'AR84 audio rack (8 in, 4 out)', 1, (F) => {
    face(F, '#141518');
    F.text('AR84', 128, 16, 9, WHITE);
    for (let i = 0; i < 8; i++) { const x = 130 + i * 72; xf(F, x, 62, 24); F.text(String(i + 1), x + 34, 96, 8, FAINT); }
    for (let j = 0; j < 4; j++) { const x = 760 + j * 76; xm(F, x, 62, 24); F.text(String(j + 1), x + 34, 96, 8, FAINT); }
    ethercon(F, 1096, 56, 22); label(F, 'EXPANDER', 1096, 98, FAINT, 6);
  }, opt('allen heath ar84 audio rack expander stage box'));

  /* ------------------------------------------------------- Rio and Tio */

  // an input number with its +48V, signal and peak lamps over each socket
  const yamIn = (F, x, y, n) => {
    F.rect(x - 27, y - 72, 54, 38, '#2b2d33', { r: 3 });
    F.text(String(n), x, y - 62, 9, WHITE);
    label(F, '+48V SIG PK', x, y - 50, FAINT, 3.6);
    F.led(x - 14, y - 41, n % 3 ? '#5c1414' : '#ff3b30', 2.6); F.led(x + 2, y - 41, '#2fe05a', 2.6); F.led(x + 17, y - 41, '#5c1414', 2.6);
  };
  const yamTop = (F, dx, y) => {
    label(F, 'UNIT ID', 686 + dx, y - 32, WHITE, 6); knob(F, 686 + dx, y, 16, 40);
    F.rect(712 + dx, y - 12, 90, 26, '#0b0b0d', { r: 3 });
    for (let i = 0; i < 8; i++) F.rect(718 + dx + i * 10.4, y - (i % 3 === 1 ? 1 : 9), 7, 10, '#e8e8e4');
    label(F, 'SECONDARY  REMOTE  MODE', 758 + dx, y + 28, FAINT, 4.6);
    label(F, 'SYSTEM  SYNC', 918 + dx, y - 20, WHITE, 5.4);
    [[902, '#2fe05a'], [916, '#5c1414'], [932, '#2fe05a'], [946, '#5c4a10']].forEach(([x, c]) => F.led(x + dx, y + 2, c, 3.6));
    F.text('Dante', 924 + dx, y + 24, 8, WHITE);
    label(F, '+48V MASTER', 984 + dx, y - 20, WHITE, 5);
    F.rect(968 + dx, y - 8, 32, 16, '#0b0b0d', { r: 2 }); F.rect(984 + dx, y - 7, 14, 14, '#c9ccd1', { r: 2 });
    label(F, 'OFF ON', 984 + dx, y + 20, FAINT, 4.6);
    F.led(1028 + dx, y + 24, '#2fe05a', 4);
    F.rect(1044 + dx, y - 2, 54, 52, '#0b0b0d', { r: 4 }); F.rect(1052 + dx, y + 6, 38, 36, '#2b2d33', { r: 3, stroke: 'rgba(255,255,255,0.2)', sw: 1 });
  };
  const INS = [133, 192, 252, 311, 371, 430, 489, 547];
  const OUTS = [634, 696, 758, 820, 882, 944, 1006, 1067];
  const rioFrame = (F, h) => {
    face(F, '#17181c');
    cheeks(F, '#101115');
    F.rect(98, 14, 486, h - 24, null, { r: 10, stroke: 'rgba(236,238,240,0.5)', sw: 1.4 });
    F.rect(310, 6, 68, 16, '#17181c'); label(F, 'INPUT', 344, 14, WHITE, 8);
  };
  add('io-rio3224', IO, 'Rio3224-D2 I/O rack (32 in, 16 out)', 5, (F) => {
    rioFrame(F, F.H);
    [122, 240, 358, 474].forEach((y, k) => INS.forEach((x, i) => { yamIn(F, x, y, k * 8 + i + 1); xf(F, x, y, 23); }));
    yamTop(F, 0, 82);
    F.rect(600, 168, 514, 374, '#2d2f35', { r: 8 });
    label(F, 'AES/EBU OUT', 726, 180, WHITE, 8);
    OUTS.slice(0, 4).forEach((x, i) => { label(F, (i * 2 + 1) + '/' + (i * 2 + 2), x, 202, WHITE, 9); xm(F, x, 244, 23); });
    label(F, 'I/O RACK', 896, 196, FAINT, 6.5); F.text('Rio3224-D2', 1014, 196, 15, WHITE, { max: 160 });
    label(F, 'OUTPUT +4dBu', 936, 282, WHITE, 8);
    [358, 476].forEach((y, k) => OUTS.forEach((x, i) => { label(F, String(k * 8 + i + 1), x, y - 50, WHITE, 9); F.led(x, y - 36, '#2fe05a', 2.6); xm(F, x, y, 23); }));
  }, opt('yamaha rio3224 d2 d3 stage box dante io rack rivage cl ql dm7'));

  add('io-rio1608', IO, 'Rio1608-D2 I/O rack (16 in, 8 out)', 3, (F) => {
    rioFrame(F, F.H);
    [132, 254].forEach((y, k) => INS.forEach((x, i) => { yamIn(F, x, y, k * 8 + i + 1); xf(F, x, y, 23); }));
    yamTop(F, 0, 86);
    F.text('Rio1608-D2', 1018, 36, 14, WHITE); label(F, 'I/O RACK', 912, 36, FAINT, 6.5);
    F.rect(598, 176, 516, 140, '#2d2f35', { r: 8 });
    label(F, 'OUTPUT +4dBu', 852, 186, WHITE, 8);
    OUTS.forEach((x, i) => { label(F, String(i + 1), x, 208, WHITE, 9); F.led(x, 222, '#2fe05a', 2.6); xm(F, x, 264, 23); });
  }, opt('yamaha rio1608 d2 d3 stage box dante io rack'));

  add('io-tio1608', IO, 'Tio1608-D2 I/O rack (16 in, 8 out)', 2, (F) => {
    face(F, '#17181c');
    cheeks(F, '#101115');
    F.rect(96, 10, 496, 200, null, { r: 8, stroke: 'rgba(236,238,240,0.5)', sw: 1.4 });
    [68, 160].forEach((y, k) => [118, 180, 242, 304, 366, 428, 490, 552].forEach((x, i) => {
      label(F, String(k * 8 + i + 1), x - 22, y - 32, WHITE, 7);
      F.xlr(x, y, 25, { combo: true });
      label(F, '+48V', x - 18, y + 32, FAINT, 4.2);
    }));
    [['STATUS', 650], ['UNIT ID', 716], ['QUICK CONFIG', 794]].forEach(([t, x]) => label(F, t, x, 30, WHITE, 5));
    F.led(640, 52, '#2fe05a', 3); F.led(660, 52, '#5c1414', 3);
    [700, 716, 732].forEach((x, i) => F.led(x, 52, i ? '#0f2a14' : '#2fe05a', 3));
    F.rect(780, 46, 28, 14, '#0b0b0d'); F.rect(794, 47, 12, 12, '#c9ccd1');
    label(F, 'SYSTEM SYNC', 886, 30, WHITE, 5); F.led(866, 58, '#2fe05a', 3.4); F.led(906, 58, '#2fe05a', 3.4); F.text('Dante', 886, 80, 8, WHITE);
    label(F, '+48V', 976, 30, WHITE, 5); F.rect(962, 46, 28, 14, '#0b0b0d'); F.rect(976, 47, 12, 12, '#c9ccd1');
    F.rect(1046, 30, 50, 64, '#0b0b0d', { r: 4 }); F.rect(1054, 38, 34, 48, '#2b2d33', { r: 3, stroke: 'rgba(255,255,255,0.2)', sw: 1 });
    F.text('Tio1608-D2', 1014, 14, 11, WHITE);
    F.rect(606, 104, 508, 106, '#b9bcc2', { r: 6 });
    label(F, 'OUTPUT +4dBu', 850, 112, '#16171a', 7);
    [643, 706, 768, 830, 893, 956, 1018, 1081].forEach((x, i) => { label(F, String(i + 1), x - 22, 124, '#16171a', 7); xm(F, x, 164, 25); });
  }, opt('yamaha tio1608 d2 stage box dante io rack tf dm3'));

  const yam8 = (model, fem) => (F) => {
    face(F, '#17181c');
    const xs = [143, 199, 254, 309, 364, 419, 475, 530];
    label(F, fem ? 'INPUT' : 'OUTPUT', 84, 50, WHITE, 7);
    xs.forEach((x, i) => {
      (fem ? xf : xm)(F, x, 50, 23);
      F.rect(x - 24, 86, 48, 16, '#e8eaee', { r: 2 }); F.text(String(i + 1), x, 94, 8, '#16171a');
    });
    F.text(model, 750, 24, 14, WHITE);
    label(F, fem ? 'INPUT RACK' : 'OUTPUT RACK', 750, 40, FAINT, 5);
    (fem ? ['+48V', 'PEAK', 'SIGNAL'] : ['SIGNAL']).forEach((t, k) => {
      const y = fem ? 56 + k * 17 : 76;
      label(F, t, 622, y, FAINT, 5);
      for (let i = 0; i < 8; i++) F.led(650 + i * 18, y, t === 'SIGNAL' ? '#2fe05a' : (i * 3 + k) % 5 ? '#4a1212' : '#ff3b30', 3);
    });
    label(F, 'SYSTEM SYNC', 824, 56, WHITE, 4.6); F.led(810, 72, '#2fe05a', 3.4); F.led(840, 72, '#2fe05a', 3.4); F.text('Dante', 826, 92, 7, WHITE);
    knob(F, 828, 30, 13, 40);
    F.rect(858, 18, 64, 22, '#0b0b0d', { r: 3 });
    for (let i = 0; i < 8; i++) F.rect(862 + i * 7.2, 22 + (i % 2) * 6, 5, 8, '#e8e8e4');
    F.rect(1030, 28, 46, 54, '#0b0b0d', { r: 4 }); F.rect(1037, 35, 32, 40, '#2b2d33', { r: 3, stroke: 'rgba(255,255,255,0.2)', sw: 1 });
    F.led(1008, 72, '#2fe05a', 3.6);
  };
  add('io-ri8', IO, 'Ri8-D input rack (8 in)', 1, yam8('Ri8-D', true), opt('yamaha ri8 d stage box dante input'));
  add('io-ro8', IO, 'Ro8-D output rack (8 out)', 1, yam8('Ro8-D', false), opt('yamaha ro8 d dante output rack'));

  /* ------------------------------------------------------ AES50 boxes */

  const box32 = (name, col, sub) => (F) => {
    face(F, col, 'satin');
    F.handle(36, 24, F.H - 24); F.handle(1164, 24, F.H - 24);
    const x = (i) => 98 + i * 62.5;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) {
      const y = 70 + k * 98;
      label(F, 'IN ' + (k * 16 + i + 1), x(i) - 6, y - 38, WHITE, 6);
      xf(F, x(i), y, 22);
      F.led(x(i) + 24, y + 20, '#5c1414', 2.4);
    }
    F.line(80, 214, 1052, 214, 'rgba(255,255,255,0.35)', 1.2);
    for (let i = 0; i < 16; i++) { label(F, 'OUT ' + (i + 1), x(i), 236, WHITE, 6); xm(F, x(i), 280, 22); }
    label(F, 'MUTE ALL', 1102, 62, WHITE, 5.6);
    F.button(1102, 96, 34, 34, '#d0282c');
    F.led(1102, 152, '#ffb020', 5); F.led(1102, 182, '#2fe05a', 5);
    F.text(name, 1102, 250, 16, WHITE, { max: 78 });
    label(F, sub, 1102, 284, FAINT, 6);
  };
  const box16 = (name, col, sub) => (F) => {
    face(F, col, 'satin');
    F.handle(36, 22, F.H - 22); F.handle(1164, 22, F.H - 22);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
      const x = 104 + i * 54, y = 66 + k * 96;
      label(F, 'IN ' + (k * 8 + i + 1), x, y - 36, WHITE, 5.6);
      xf(F, x, y, 22);
    }
    F.rect(528, 12, 606, 96, '#141518', { r: 6, stroke: 'rgba(255,255,255,0.14)', sw: 1.2 });
    F.text(name, 586, 44, 18, WHITE); label(F, sub, 586, 74, FAINT, 6);
    F.lcd(656, 26, 110, 52, { bg: '#240404', fg: '#ff4a3a', lines: ['ID 01', 'AES50'], size: 18 });
    [800, 842, 884].forEach((x) => F.button(x, 80, 32, 22, '#c9ccd1'));
    knob(F, 946, 48, 23, -40); label(F, 'HEAD AMP', 946, 92, FAINT, 5.4);
    knob(F, 1024, 48, 20, 20); label(F, 'PHONES', 1024, 92, FAINT, 5.4);
    F.jack(1090, 52, 19);
    for (let i = 0; i < 8; i++) { const x = 560 + i * 76; label(F, 'OUT ' + (i + 1), x, 128, WHITE, 5.6); xm(F, x, 166, 22); }
  };
  add('io-dl32', IO, 'DL32 stage box (32 in, 16 out)', 3, box32('DL32', '#131416', 'AES50 SYNC'), opt('midas dl32 stage box aes50 pro m32'));
  add('io-dl16', IO, 'DL16 stage box (16 in, 8 out)', 2, box16('DL16', '#131416', 'STAGE BOX'), opt('midas dl16 stage box aes50 m32'));
  add('io-s32', IO, 'S32 stage box (32 in, 16 out)', 3, box32('S32', '#4a4c51', 'AES50 SYNC'), opt('behringer s32 stage box aes50 x32 wing'));
  add('io-s16', IO, 'S16 stage box (16 in, 8 out)', 2, box16('S16', '#55575c', 'STAGE BOX'), opt('behringer s16 stage box aes50 x32 wing'));
  add('io-mini32', IO, 'Mini Stagebox 32 (32 in, 16 out)', 3, box32('MSB 32', '#272d3a', 'MINI STAGEBOX'), opt('soundcraft mini stagebox 32 vi si madi'));

  add('io-dl151', IO, 'DL151 stage I/O (24 in, XLR on rear)', 2, (F) => {
    face(F, '#1c49a8', 'satin');
    for (let row = 0; row < 9; row++) for (let i = 0; i < 10; i++) {
      const x = 92 + i * 17 + (row % 2) * 8.5, y = 38 + row * 18;
      if ((x - 170) ** 2 + (y - 110) ** 2 < 82 ** 2) F.circle(x, y, 6.6, '#06122e');
    }
    F.text('DL151  audio system I/O', 590, 46, 16, WHITE);
    [[300, ['#2fe05a', '#2fe05a', '#ffc022', '#2fe05a'], 'PSU'], [430, ['#2fe05a', '#5c4a10'], 'ETHERNET'], [530, ['#2fe05a', '#ff3b30', '#2fe05a'], 'AES50']].forEach(([x, cs, t]) => {
      F.rect(x, 110, cs.length * 22 + 14, 62, null, { r: 4, stroke: 'rgba(255,255,255,0.6)', sw: 1.4 });
      label(F, t, x + cs.length * 11 + 7, 124, WHITE, 5.6);
      cs.forEach((c, i) => F.led(x + 18 + i * 22, 150, c, 4.4));
    });
    F.lcd(660, 106, 200, 68, { bg: '#4ab0ff', fg: '#05163c', lines: ['MIC 1-24', 'AES50 A OK'], size: 18 });
    [[900, 118], [944, 118], [900, 160], [944, 160]].forEach(([x, y]) => F.button(x, y, 30, 30, '#e8eaee'));
  }, opt('midas dl151 stage box pro series'));

  add('io-dl251', IO, 'DL251 stage I/O (48 in, 16 out, XLR on rear)', 5, (F) => {
    face(F, '#284a9a', 'satin');
    F.text('DL251  audio system I/O', 600, 56, 18, WHITE);
    for (let i = 0; i < 7; i++) {
      const x = 254 + i * 101;
      F.rect(x, 110, 90, 70, null, { r: 4, stroke: 'rgba(255,255,255,0.55)', sw: 1.4 });
      label(F, ['PSU', 'ID SELECT', 'CONTROL', 'CLOCK', 'RATE', 'ETHERNET', 'AES50'][i], x + 45, 126, WHITE, 5.6);
      [0, 1, 2].forEach((j) => F.led(x + 24 + j * 21, 156, (i + j) % 4 ? '#2fe05a' : '#ffc022', 4));
    }
    for (let i = 0; i < 4; i++) {
      const x = 120 + i * 250;
      F.rect(x, 270, 210, 230, '#213e82', { r: 6 });
      F.perf(x + 10, 280, 190, 210, '#06102a');
    }
  }, opt('midas dl251 stage box pro heritage hd96'));

  /* ------------------------------------------------------- Stage racks */

  // card based stage I/O: a header strip, then a card for every eight channels
  const stageRack = (name, ins, outs, spare) => (F) => {
    face(F, '#111216');
    cheeks(F, '#0a0b0d');
    F.rect(92, 8, 1016, 68, '#1c2744', { r: 6 });
    F.text(name, 204, 42, 22, WHITE);
    [['STATUS', 760], ['LINK A', 830], ['LINK B', 900]].forEach(([t, x], i) => { F.led(x, 32, i === 2 ? '#ffb020' : '#2fe05a', 5); label(F, t, x, 58, FAINT, 6); });
    round(F, 1040, 42, 20);
    const n = ins + outs + spare, sh = (F.H - 90) / n;
    for (let s = 0; s < n; s++) {
      const y = 82 + s * sh, kind = s < ins ? 'in' : s < ins + outs ? 'out' : 'spare';
      card(F, 92, y + 2, 1016, sh - 5, kind === 'spare' ? '#15161a' : '#1d1f25');
      thumb(F, 114, y + sh / 2, 10); thumb(F, 1086, y + sh / 2, 10);
      const r = Math.min(27, sh * 0.32);
      if (kind !== 'spare') for (let i = 0; i < 8; i++) {
        const x = 236 + i * 104;
        (kind === 'in' ? xf : xm)(F, x, y + sh / 2, r);
        F.text(String((kind === 'in' ? s : s - ins) * 8 + i + 1), x + r + 17, y + sh / 2, 11, FAINT);
      }
      label(F, kind === 'in' ? 'MIC IN' : kind === 'out' ? 'LINE OUT' : 'SPARE SLOT', 166, y + sh / 2, FAINT, 7);
    }
  };
  const round = (F, x, y, r) => { F.circle(x, y, r, '#0e0f12', { stroke: '#5a5e65', sw: r * 0.14 }); F.circle(x, y, r * 0.42, null, { stroke: '#4aa8ff', sw: r * 0.12 }); };
  add('io-stage16', IO, 'Stage 16 I/O rack (16 in, 8 out)', 4, stageRack('Stage 16', 2, 1, 0), opt('avid venue s6l stage 16 io rack'));
  add('io-stage32', IO, 'Stage 32 I/O rack (24 in, 8 out)', 5, stageRack('Stage 32', 3, 1, 0), opt('avid venue s6l stage 32 io rack profile'));
  add('io-stage48', IO, 'Stage 48 I/O rack (48 in, 24 out)', 8, stageRack('Stage 48', 6, 3, 0), opt('avid venue s6l stage 48 io rack'));
  add('io-stage64', IO, 'Stage 64 I/O rack (48 in, 8 out)', 10, stageRack('Stage 64', 6, 1, 2), opt('avid venue s6l stage 64 io rack'));

  /* ------------------------------------------------- splits and multipins */

  // a round multipin (LK / Veam style) panel connector with its insert of pins
  const multipin = (F, x, y, r) => {
    F.rect(x - r * 1.14, y - r * 1.14, r * 2.28, r * 2.28, '#2c2e33', { r: r * 0.18, stroke: '#4d5058', sw: 1.6 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => screw(F, x + a * r * 0.94, y + b * r * 0.94, r * 0.09));
    F.circle(x, y, r, '#959aa2', { stroke: '#3a3d43', sw: r * 0.06 });
    F.circle(x, y, r * 0.86, '#62676f');
    F.circle(x, y, r * 0.73, '#111215');
    F.rect(x - r * 0.08, y - r * 0.86, r * 0.16, r * 0.18, '#111215');
    const ring = (n, rr, off) => { for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; F.circle(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * 0.048, '#d0b56a'); } };
    F.circle(x, y, r * 0.048, '#d0b56a'); ring(6, r * 0.17, 0); ring(12, r * 0.35, 0.2); ring(18, r * 0.54, 0);
  };
  const splitIn = (F, x, y, n) => {
    xf(F, x, y, 23);
    F.rect(x - 9, y + 30, 18, 12, '#08080a', { r: 2 });
    F.rect(x - 7, y + 32, 7, 8, '#d8dadd');
    label(F, String(n), x - 31, y - 26, WHITE, 8);
  };

  add('split-2u', SPL, 'XLR split 8 way, 1 into 3', 2, (F) => {
    face(F, '#1b1c21');
    label(F, 'INPUT', 112, 52, WHITE, 8); label(F, 'GND LIFT', 112, 98, FAINT, 6);
    label(F, 'DIRECT OUT', 112, 158, WHITE, 8); label(F, 'ISO 1 + 2 ON REAR', 112, 184, FAINT, 5.6);
    for (let i = 0; i < 8; i++) { const x = 250 + i * 112; splitIn(F, x, 58, i + 1); xm(F, x, 164, 23); }
    F.line(200, 112, 1100, 112, 'rgba(255,255,255,0.3)', 1.2);
  }, opt('xlr splitter split snake transformer 3 way foh monitor'));

  add('split-6u', SPL, 'XLR split 24 way, 3 way', 6, (F) => {
    face(F, '#1a1b20');
    F.text('24 WAY MIC SPLIT  ·  1 INTO 3', 600, 30, 12, WHITE);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) splitIn(F, 164 + i * 128, 92 + k * 96, k * 8 + i + 1);
    F.line(84, 356, 1116, 356, 'rgba(255,255,255,0.35)', 1.4);
    label(F, 'DIRECT OUT  (FOH)', 600, 374, WHITE, 8);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { const x = 164 + i * 128, y = 426 + k * 84; xm(F, x, y, 23); label(F, String(k * 8 + i + 1), x - 33, y + 24, FAINT, 7); }
    label(F, 'ISO SPLITS TO MONITORS AND RECORD ON REAR MULTIPINS', 600, 648, FAINT, 6.5);
  }, opt('xlr splitter split snake transformer 24 way foh monitor'));

  add('split-12u', SPL, 'XLR split 48 way, 3 way', 12, (F) => {
    face(F, '#18191e');
    F.text('48 WAY TRANSFORMER SPLIT  ·  1 INTO 3', 600, 26, 13, WHITE);
    for (let k = 0; k < 6; k++) {
      const y = 96 + k * 104;
      F.rect(78, y - 50, 1044, 100, k % 2 ? '#1f2127' : '#23252b', { r: 6 });
      for (let i = 0; i < 8; i++) splitIn(F, 170 + i * 122, y - 6, k * 8 + i + 1);
      label(F, 'INPUT ' + (k * 8 + 1) + '-' + (k * 8 + 8), 1076, y - 2, FAINT, 6);
    }
    [['FRONT OF HOUSE', 790], ['MONITORS', 1000], ['RECORD / BROADCAST', 1210]].forEach(([t, y]) => {
      F.rect(78, y - 96, 1044, 200, '#141519', { r: 8, stroke: 'rgba(255,255,255,0.14)', sw: 1.2 });
      F.text(t, 178, y - 12, 10, WHITE, { max: 170 });
      label(F, 'ISO SPLIT', 178, y + 14, FAINT, 7);
      for (let i = 0; i < 4; i++) {
        const x = 360 + i * 204;
        multipin(F, x, y - 4, 62);
        label(F, 'CH ' + (i * 12 + 1) + '-' + (i * 12 + 12), x, y + 86, WHITE, 8);
      }
    });
  }, opt('xlr splitter split snake transformer 48 way 12u foh monitor veam lk'));

  add('lk-5', SPL, 'LK 5 way multipin inputs (60 ch)', 2, (F) => {
    face(F, '#121316');
    for (let i = 0; i < 5; i++) {
      const x = 176 + i * 212;
      multipin(F, x, 122, 64);
      F.rect(x - 58, 16, 116, 26, '#e8e8e2', { r: 3 });
      F.text('CH ' + (i * 12 + 1) + '-' + (i * 12 + 12), x, 29, 11, '#141518');
    }
    F.text('IN', 70, 122, 14, WHITE);
  }, opt('veam lk multipin 37 54 85 tails input panel'));

  /* --------------------------------------------------------- mains distros */

  const uk = (F, x, y, s = 1) => {
    F.rect(x - 48 * s, y - 48 * s, 96 * s, 96 * s, '#26282d', { r: 10 * s, stroke: '#4a4d54', sw: 1.6 });
    F.circle(x, y, 40 * s, '#1c1d21');
    F.rect(x - 6 * s, y - 30 * s, 12 * s, 19 * s, '#050506', { r: 1.5 });
    F.rect(x - 29 * s, y + 7 * s, 19 * s, 11 * s, '#050506', { r: 1.5 });
    F.rect(x + 10 * s, y + 7 * s, 19 * s, 11 * s, '#050506', { r: 1.5 });
    screw(F, x - 38 * s, y - 38 * s, 4 * s); screw(F, x + 38 * s, y + 38 * s, 4 * s);
  };
  // an industrial (CEE) socket with its flip lid: blue 230V, red 400V
  const cee = (F, x, y, r, col = '#1f5fbf') => {
    F.rect(x - r * 1.02, y - r * 1.28, r * 2.04, r * 0.4, col, { r: r * 0.12 });
    F.circle(x, y, r, col, { stroke: '#0a1c3d', sw: r * 0.07 });
    F.circle(x, y, r * 0.72, 'rgba(0,0,0,0.35)');
    F.circle(x, y, r * 0.56, '#08090c');
    const n = col === '#c0282c' ? 5 : 3;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * TAU; F.circle(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, r * 0.09, '#1c1f26', { stroke: '#8d929b', sw: 1.2 }); }
    screw(F, x - r * 0.9, y + r * 0.9, r * 0.1); screw(F, x + r * 0.9, y + r * 0.9, r * 0.1);
  };
  const tru1 = (F, x, y, r, t) => {
    F.rect(x - r * 1.05, y - r * 1.15, r * 2.1, r * 2.3, '#202227', { r: r * 0.2, stroke: '#454952', sw: 1.4 });
    F.circle(x, y, r * 0.82, '#2f3238', { stroke: '#121316', sw: r * 0.12 });
    F.circle(x, y, r * 0.5, '#0b0c0f');
    [[-0.22, 0], [0.22, 0], [0, -0.24]].forEach(([dx, dy]) => F.rect(x + dx * r - r * 0.07, y + dy * r - r * 0.12, r * 0.14, r * 0.24, '#c9a54a'));
    F.rect(x - r * 0.3, y + r * 0.86, r * 0.6, r * 0.16, '#e6b800');
    if (t) label(F, t, x, y + r * 1.4, FAINT, 6);
  };
  const mcb = (F, x, y, t) => {
    F.rect(x - 23, y - 38, 46, 76, '#e6e8ea', { r: 3 });
    F.rect(x - 13, y - 14, 26, 36, '#2d2f34', { r: 2 });
    F.rect(x - 11, y - 12, 22, 16, '#1f5fbf', { r: 2 });
    F.text(t, x, y - 27, 7, '#1c1e22');
  };
  const rcd = (F, x, y, t) => {
    F.rect(x - 44, y - 38, 88, 76, '#e6e8ea', { r: 3 });
    F.rect(x - 34, y - 14, 26, 36, '#2d2f34', { r: 2 });
    F.rect(x - 32, y - 12, 22, 16, '#c0282c', { r: 2 });
    F.button(x + 20, y + 6, 18, 18, '#e0a229');
    F.text(t, x, y - 27, 7, '#1c1e22');
  };
  const readout = (F, x, y, t, sub) => {
    F.rect(x - 58, y - 26, 116, 52, '#08080a', { r: 5, stroke: 'rgba(255,255,255,0.18)', sw: 1.2 });
    F.text(t, x, y - 2, 18, '#ff4438', { font: 'mono' });
    label(F, sub, x, y + 38, WHITE, 6.5);
  };
  const neon = (F, x, y, col, t) => { F.circle(x, y, 13, '#0c0c0e', { stroke: '#8d9197', sw: 2.4 }); F.led(x, y, col, 7); if (t) label(F, t, x, y + 27, WHITE, 6); };

  add('distro-strip', PWR, '13A socket strip 8 way', 1, (F) => {
    face(F, '#1b1c20');
    for (let i = 0; i < 8; i++) uk(F, 170 + i * 122, 55, 0.92);
    neon(F, 88, 45, '#ff6a2a', 'MAINS');
  }, opt('13a socket strip power bar pdu uk'));

  add('distro-13a', PWR, '16A distro, 6 x 13A', 2, (F) => {
    face(F, '#17181c');
    neon(F, 92, 64, '#ff6a2a', 'MAINS');
    rcd(F, 196, 96, '30mA RCD'); label(F, '16A IN ON REAR', 140, 178, FAINT, 6);
    for (let i = 0; i < 6; i++) { uk(F, 350 + i * 142, 98); label(F, 'OUT ' + (i + 1), 350 + i * 142, 176, WHITE, 8); }
  }, opt('mains distro 16a power distribution rcd 13a'));

  add('distro-true1', PWR, '16A PowerCON TRUE1 distro 8 way', 1, (F) => {
    face(F, '#17181c');
    neon(F, 84, 40, '#2fe05a', 'MAINS');
    mcb(F, 156, 55, 'C16');
    for (let i = 0; i < 8; i++) tru1(F, 262 + i * 108, 48, 30, 'OUT ' + (i + 1));
  }, opt('mains distro powercon true1 16a'));

  add('distro-16a', PWR, '16A distro, 6 x 16A', 3, (F) => {
    face(F, '#17181c');
    neon(F, 100, 80, '#ff6a2a', 'MAINS');
    rcd(F, 236, 84, '30mA');
    for (let i = 0; i < 6; i++) mcb(F, 344 + i * 60, 84, 'B16');
    readout(F, 800, 74, '231V', 'VOLTS');
    readout(F, 946, 74, '7.4A', 'LOAD');
    F.text('16A DISTRO', 1074, 84, 12, WHITE, { max: 100 });
    for (let i = 0; i < 6; i++) { cee(F, 190 + i * 166, 232, 52); label(F, 'OUT ' + (i + 1), 190 + i * 166, 308, WHITE, 8); }
  }, opt('mains distro 16a cee commando ceeform power distribution'));

  add('distro-32a', PWR, '32A distro, 6 x 16A', 4, (F) => {
    face(F, '#17181c');
    neon(F, 106, 80, '#ff6a2a', 'MAINS');
    rcd(F, 236, 84, '32A MAIN');
    for (let i = 0; i < 6; i++) mcb(F, 356 + i * 62, 84, 'C16');
    readout(F, 820, 74, '232V', 'VOLTS');
    readout(F, 974, 74, '18.6A', 'LOAD');
    F.line(80, 160, 1120, 160, 'rgba(255,255,255,0.3)', 1.2);
    for (let i = 0; i < 6; i++) { cee(F, 170 + i * 150, 280, 54); label(F, '16A  ' + (i + 1), 170 + i * 150, 358, WHITE, 8); }
    cee(F, 1070, 280, 62); label(F, '32A LINK', 1070, 366, WHITE, 8);
    label(F, '32A IN ON REAR', 600, 418, FAINT, 7);
  }, opt('mains distro 32a cee commando ceeform power distribution'));

  add('distro-63a', PWR, '63A three phase distro', 6, (F) => {
    face(F, '#17181c');
    F.text('63A THREE PHASE DISTRO', 600, 30, 13, WHITE);
    ['#8a5a32', '#1c1c1e', '#7d7f84'].forEach((c, i) => {
      neon(F, 110 + i * 60, 96, ['#ff6a2a', '#ff6a2a', '#ff6a2a'][i], 'L' + (i + 1));
      F.rect(92 + i * 60, 136, 36, 8, c);
      readout(F, 380 + i * 150, 96, ['231V', '229V', '232V'][i], 'PHASE L' + (i + 1));
    });
    rcd(F, 900, 104, '63A MAIN'); rcd(F, 1024, 104, 'RCD 30mA');
    for (let i = 0; i < 9; i++) mcb(F, 150 + i * 62, 226, i < 3 ? 'C32' : 'C16');
    F.line(80, 290, 1120, 290, 'rgba(255,255,255,0.3)', 1.2);
    for (let i = 0; i < 3; i++) { cee(F, 190 + i * 170, 400, 60); label(F, '32A L' + (i + 1), 190 + i * 170, 480, WHITE, 8); }
    cee(F, 760, 400, 66, '#c0282c'); label(F, '63A LINK', 760, 486, WHITE, 8);
    cee(F, 960, 400, 66, '#c0282c'); label(F, '32A 3PH', 960, 486, WHITE, 8);
    for (let i = 0; i < 6; i++) { cee(F, 190 + i * 164, 580, 44); label(F, '16A ' + (i + 1), 190 + i * 164, 642, WHITE, 7); }
  }, opt('mains distro 63a three phase cee commando ceeform power distribution'));
})();
