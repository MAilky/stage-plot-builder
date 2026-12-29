/*
 * Rack hardware: blank, vent, brush and patch panels, shelves, drawers,
 * power strips and the like. Sizes follow the published drawings for this
 * kind of part (19" = 482.6 mm, mounting slots 6 mm in from the top and
 * bottom of each panel, D-series holes on a 37 mm pitch, a 350 x 25 mm brush
 * slot). Coordinates are the usual 1200 px wide panel, so 1 mm is about
 * 2.49 px and 1U is 110.5 px. Original artwork only: no maker logos.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const add = SP.rackUnits.add;
  const PARTS = 'Power & rack parts';
  const MAINS = 'Mains distros';
  const WHITE = '#e8e8e4';
  const FAINT = '#a9acb3';
  const label = (F, s, x, y, col = FAINT, size = 6.5) => F.text(s, x, y, size, col);
  // a top-to-bottom gradient between two heights, in panel px
  const down = (F, y0, y1, stops) => F.p.grad(0, y0 * F.k, 0, y1 * F.k, stops);
  const poly = (F, pts, fill) => {
    const c = F.p.c;
    c.beginPath();
    pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * F.k, y * F.k));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  const screwAt = (F, x, y, r, col) => F.p.screw(x * F.k, y * F.k, r * F.k, col);

  /* ------------------------------------------------------------- the panel */

  // oblong mounting slots with black rack screws and nylon cup washers
  const slots = (F) => {
    const ys = F.H > 260 ? [15, F.H / 2, F.H - 15] : [15, F.H - 15];
    [22, 1178].forEach((x) => ys.forEach((y) => {
      F.rect(x - 13, y - 9, 26, 18, '#020203', { r: 9 });
      F.circle(x, y, 11, '#111215', { stroke: 'rgba(255,255,255,0.16)', sw: 1 });
      screwAt(F, x, y, 7.6, '#5a5e65');
    }));
  };
  // black powder coat; the bent flange shows as a soft edge inside the ears
  const plate = (F, col = '#17181b') => {
    F.panel(col, { finish: 'matte' });
    F.rect(62, 2.5, 1076, 2, 'rgba(255,255,255,0.14)');
    F.rect(62, F.H - 5.5, 1076, 2.5, 'rgba(0,0,0,0.55)');
    F.line(58, 0, 58, F.H, 'rgba(0,0,0,0.3)', 1.4);
    F.line(1142, 0, 1142, F.H, 'rgba(0,0,0,0.3)', 1.4);
    slots(F);
  };
  const rows = (F) => Math.max(1, Math.round(F.H / 110.5));

  /* ---------------------------------------------------- blanks and vents */

  [1, 2, 3].forEach((u) => add(`blank-${u}u`, PARTS, `Blank panel ${u}U`, u, (F) => plate(F), { find: 'blank plate filler flanged' }));

  // pressed louvres, three across: a raised hood with the opening under its lip
  const louvre = (F) => {
    plate(F);
    const n = rows(F);
    for (let r = 0; r < n; r++) {
      const cy = (F.H * (r + 0.5)) / n;
      [227, 600, 973].forEach((cx) => {
        F.rect(cx - 139, cy - 23, 278, 50, 'rgba(0,0,0,0.45)', { r: 24 });
        F.rect(cx - 136, cy - 26, 272, 46, down(F, cy - 26, cy + 20, [[0, '#4a4d54'], [0.45, '#26282d'], [1, '#141519']]), { r: 22 });
        F.rect(cx - 122, cy + 1, 244, 16, '#000000', { r: 8 });
        F.line(cx - 112, cy - 20, cx + 112, cy - 20, 'rgba(255,255,255,0.3)', 2);
        F.line(cx - 114, cy + 17, cx + 114, cy + 17, 'rgba(255,255,255,0.12)', 1.4);
      });
    }
  };
  add('vent-1u', PARTS, 'Vent panel 1U', 1, louvre, { find: 'vent cooling louvred louvered panel' });
  add('vent-2u', PARTS, 'Vent panel 2U', 2, louvre, { find: 'vent cooling louvred louvered panel' });

  // a field of punched holes, each row stepped half a pitch across
  const perf = (F) => {
    plate(F);
    F.rect(78, 17, 1044, F.H - 34, '#101113', { r: 5 });
    for (let j = 0, y = 26; y < F.H - 22; j++, y += 13.6) {
      for (let x = 90 + (j % 2) * 8.4; x < 1112; x += 16.8) {
        F.circle(x, y + 0.8, 5.6, 'rgba(255,255,255,0.14)');
        F.circle(x, y, 5.4, '#000000');
      }
    }
  };
  add('perf-1u', PARTS, 'Perforated panel 1U', 1, perf, { find: 'vent cooling perforated mesh panel' });
  add('perf-2u', PARTS, 'Perforated panel 2U', 2, perf, { find: 'vent cooling perforated mesh panel' });

  // a 350 x 25 mm cable slot closed by two facing brushes
  add('brush-1u', PARTS, 'Cable brush panel 1U', 1, (F) => {
    plate(F);
    const cy = F.H / 2, x0 = 165, x1 = 1035, r = 31;
    F.rect(x0 - 6, cy - r - 6, x1 - x0 + 12, r * 2 + 12, down(F, cy - r - 6, cy + r + 6, [[0, '#0b0b0d'], [1, '#3b3e44']]), { r: r + 6 });
    F.rect(x0, cy - r, x1 - x0, r * 2, '#040405', { r });
    const rnd = F.p.rnd;
    for (let x = x0 + 3; x < x1 - 2; x += 3.1) {
      const end = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
      const h = end ? Math.sqrt(Math.max(0, r * r - end * end)) : r;
      const meet = cy + (rnd() - 0.5) * 6;
      F.line(x, cy - h + 1, x + (rnd() - 0.5) * 4, meet, rnd() < 0.5 ? '#303136' : '#1d1e21', 1.6);
      F.line(x + 1.4, cy + h - 1, x + 1.4 + (rnd() - 0.5) * 4, meet + 1.5, rnd() < 0.5 ? '#2a2b30' : '#191a1d', 1.6);
    }
    F.line(x0 + r, cy - r + 2, x1 - r, cy - r + 2, 'rgba(0,0,0,0.7)', 4);
  }, { find: 'brush strip cable entry pass through panel' });

  /* --------------------------------------------- D-series patch panels */

  // the 26 x 31 mm plate of a D-series panel connector and its two screws
  const dPlate = (F, x, y) => {
    F.rect(x - 31, y - 36, 65, 77, 'rgba(0,0,0,0.5)', { r: 9 });
    F.rect(x - 32.5, y - 38.5, 65, 77, down(F, y - 38, y + 38, [[0, '#e3e5e9'], [0.5, '#b4b8be'], [1, '#868a91']]), { r: 9, stroke: '#3a3d42', sw: 1.4 });
    screwAt(F, x - 23.5, y - 29.5, 4.8, '#8d9096');
    screwAt(F, x + 23.5, y + 29.5, 4.8, '#8d9096');
  };
  const xlrAt = (F, x, y, male) => {
    dPlate(F, x, y);
    F.circle(x, y + 1, 25, '#55585e');
    F.circle(x, y + 1, 22, male ? '#1a1b1e' : '#0e0f11');
    if (male) F.circle(x, y + 1, 17.5, '#08090a', { stroke: '#6d7178', sw: 1.6 });
    [[-8.5, -4], [8.5, -4], [0, 10]].forEach(([dx, dy]) => {
      if (male) F.circle(x + dx, y + 1 + dy, 3.6, '#dfe2e6');
      else F.circle(x + dx, y + 1 + dy, 4.4, '#000000', { stroke: '#7b7f86', sw: 1.3 });
    });
    if (male) F.rect(x - 4, y - 21, 8, 6, '#3c3f45');
    else { F.rect(x - 8, y - 33, 16, 10, '#26282c', { r: 2 }); F.line(x - 5, y - 30, x + 5, y - 30, '#7b7f86', 1.3); }
  };
  const rj45At = (F, x, y) => {
    dPlate(F, x, y);
    F.circle(x, y + 1, 25, '#2b2d31', { stroke: '#8d9197', sw: 2 });
    F.rect(x - 14, y - 12, 28, 26, '#08090a', { r: 2, stroke: '#565a61', sw: 1.2 });
    F.rect(x - 6, y - 15, 12, 4, '#08090a');
    for (let i = 0; i < 8; i++) F.rect(x - 10 + i * 2.7, y - 9, 1.3, 7, '#d0b56a');
  };
  const nl4At = (F, x, y) => {
    dPlate(F, x, y);
    F.circle(x, y + 1, 29, down(F, y - 26, y + 28, [[0, '#3457a6'], [1, '#172a57']]), { stroke: '#0c1530', sw: 2 });
    F.circle(x, y + 1, 20, '#0b0e18');
    F.circle(x, y + 1, 9, '#1f2e58', { stroke: '#5573bd', sw: 2 });
    [0, 1, 2, 3].forEach((i) => F.circle(x + Math.cos(i * 1.5708 + 0.785) * 14.5, y + 1 + Math.sin(i * 1.5708 + 0.785) * 14.5, 2.6, '#aab0bb'));
  };
  // a strip of label tape with the channel number, over each connector
  const tag = (F, x, y, t) => {
    F.rect(x - 24, y - 6, 48, 12, '#e9e8e1', { r: 1.5 });
    F.text(String(t), x, y + 0.5, 8.4, '#17181b');
  };
  const panelOf = (xs, draw, names) => (F) => {
    plate(F);
    const n = rows(F);
    for (let r = 0; r < n; r++) {
      const cy = (F.H * (r + 0.5)) / n;
      xs.forEach((x, i) => {
        draw(F, x, cy + 5, r);
        tag(F, x, cy - 43, names ? names(r, i) : r * xs.length + i + 1);
      });
    }
  };
  const twelve = Array.from({ length: 12 }, (_, i) => 94 + i * 92);
  const eight = Array.from({ length: 8 }, (_, i) => 148 + i * 129.1);
  add('patch-xlr-12', PARTS, 'XLR patch panel 12 way', 1, panelOf(twelve, (F, x, y) => xlrAt(F, x, y, false)), { find: 'xlr patch panel input connector d series' });
  add('patch-xlr-24', PARTS, 'XLR patch panel 24 way', 2, panelOf(twelve, (F, x, y, r) => xlrAt(F, x, y, r === 1)), { find: 'xlr patch panel input output connector stage d series' });
  add('patch-rj45-8', PARTS, 'RJ45 patch panel 8 way', 1, panelOf(eight, rj45At), { find: 'network ethernet data dante patch panel connector d series ethercon' });
  add('patch-nl4-8', PARTS, 'Speaker (NL4) patch panel 8 way', 1, panelOf(eight, nl4At), { find: 'speakon speaker patch panel amp rack d series' });

  /* ---------------------------------------------------- shelves and drawers */

  // open parts: you see into the rack past the edges of the metal
  const opening = (F) => {
    F.rect(0, 0, 1200, F.H, '#0a0a0c');
    F.rect(58, 0, 1084, F.H, down(F, 0, F.H, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(52,55,62,0.45)']]));
  };
  const ear = (F, x) => {
    F.rect(x, 0, 58, F.H, down(F, 0, F.H, [[0, '#2a2c31'], [1, '#141519']]));
    F.line(x + (x ? 0 : 58), 0, x + (x ? 0 : 58), F.H, 'rgba(255,255,255,0.16)', 1.6);
  };
  const shelf = (F) => {
    opening(F);
    ear(F, 0); ear(F, 1142);
    // the folded side walls, seen edge on, and the lip of the shelf floor
    [58, 1129].forEach((x) => F.rect(x, 6, 13, F.H - 12, '#33363c'));
    F.rect(58, F.H - 17, 1084, 12, down(F, F.H - 17, F.H - 5, [[0, '#5a5e66'], [0.35, '#2b2d32'], [1, '#17181b']]));
    for (let x = 110; x < 1100; x += 22) F.rect(x, F.H - 23, 9, 3.5, 'rgba(170,175,185,0.28)', { r: 1.5 });
    slots(F);
  };
  add('shelf-1u', PARTS, 'Rack shelf 1U (vented)', 1, shelf, { find: 'shelf tray vented support' });
  add('shelf-2u', PARTS, 'Rack shelf 2U (vented)', 2, shelf, { find: 'shelf tray vented support' });
  add('shelf-slide-1u', PARTS, 'Sliding shelf 1U', 1, (F) => {
    opening(F);
    ear(F, 0); ear(F, 1142);
    // ball bearing slides at each side, then the tray front with its pull slot
    [58, 1110].forEach((x) => {
      F.rect(x, 22, 32, 66, down(F, 22, 88, [[0, '#d5d8dd'], [0.5, '#8f939a'], [1, '#c3c6cc']]));
      [30, 55, 80].forEach((y) => F.circle(x + 16, y, 4.4, '#3a3d42'));
    });
    F.rect(94, F.H - 52, 1012, 46, down(F, F.H - 52, F.H - 6, [[0, '#4a4d54'], [0.14, '#222327'], [1, '#17181b']]), { r: 3 });
    F.rect(505, F.H - 40, 190, 17, '#020203', { r: 8.5 });
    slots(F);
  }, { find: 'sliding pull out shelf tray laptop keyboard' });

  // a lockable drawer: a lip along the top to pull it, a latch and a key
  const drawer = (F) => {
    F.panel('#16171a', { finish: 'matte' });
    F.rect(50, 4, 1100, F.H - 8, '#000000', { r: 3 });
    F.rect(54, 8, 1092, F.H - 16, down(F, 8, F.H - 8, [[0, '#27292e'], [1, '#17181b']]), { r: 2 });
    F.rect(54, 8, 1092, 18, down(F, 8, 26, [[0, '#63676f'], [0.3, '#3a3d43'], [1, '#222429']]), { r: 2 });
    F.rect(54, 26, 1092, 7, 'rgba(0,0,0,0.55)');
    const cy = F.H / 2 + 12, s = Math.min(96, F.H - 72);
    F.rect(600 - s / 2, cy - s / 2, s, s, '#08080a', { r: 8, stroke: 'rgba(255,255,255,0.22)', sw: 1.4 });
    F.rect(600 - s * 0.36, cy - s * 0.34, s * 0.72, s * 0.62, down(F, cy - s * 0.34, cy + s * 0.28, [[0, '#4d5158'], [1, '#26282d']]), { r: 5 });
    F.line(600 - s * 0.28, cy + s * 0.34, 600 + s * 0.28, cy + s * 0.34, 'rgba(255,255,255,0.25)', 2.4);
    const lx = 600 + s / 2 + 46;
    F.circle(lx, cy, 19, F.p.radial(lx * F.k, cy * F.k, 19 * F.k, [[0, '#ffffff'], [0.45, '#b9bdc3'], [1, '#575b62']]), { stroke: '#26282c', sw: 1.4 });
    F.circle(lx, cy, 12, '#8d9197', { stroke: '#3c3f45', sw: 1.2 });
    F.rect(lx - 2.5, cy - 9, 5, 18, '#101113', { r: 2 });
    slots(F);
  };
  add('drawer-2u', PARTS, 'Rack drawer 2U', 2, drawer, { find: 'drawer storage lockable' });
  add('drawer-3u', PARTS, 'Rack drawer 3U', 3, drawer, { find: 'drawer storage lockable' });

  // a pair of L-shaped rails running front to back under heavy equipment, set
  // to any length (Mike, 28 Dec). Seen end on: nothing but the two angles, so
  // it can share a U with the unit it holds up.
  add('rack-support', PARTS, 'Rack support rails (adjustable length)', 1, (F) => {
    const H = F.H, zinc = (y0, y1) => down(F, y0, y1, [[0, '#e4e7ea'], [0.5, '#9aa0a8'], [1, '#c9cdd3']]);
    [[0, 1], [1146, -1]].forEach(([x, s]) => {
      F.rect(x, 4, 54, H - 8, zinc(4, H - 4), { r: 4, stroke: '#5c6067', sw: 1.4 });
      F.rect(s > 0 ? x + 54 : x - 76, H - 22, 76, 15, zinc(H - 22, H - 7), { stroke: '#5c6067', sw: 1.2 });
      [22, H - 24].forEach((y) => screwAt(F, x + 27, y, 8, '#8a8e96'));
    });
  }, { find: 'rack support rail bracket l angle heavy amp ups adjustable length', support: true });

  /* ------------------------------------------------- lights, fans, chargers */

  // a panel with its lower middle cut away over an LED strip
  add('light-1u', PARTS, 'Rack light 1U', 1, (F) => {
    plate(F);
    const H = F.H, top = H * 0.56;
    poly(F, [[228, H], [300, top], [940, top], [1012, H]], '#08080a');
    F.rect(330, top + 3, 580, 10, '#fff3d2', { r: 4 });
    for (let i = 0; i < 29; i++) F.rect(338 + i * 19.6, top + 4.5, 9, 7, '#ffffff', { r: 1.5 });
    poly(F, [[318, top + 13], [922, top + 13], [975, H], [265, H]], down(F, top + 13, H, [[0, 'rgba(255,238,196,0.6)'], [1, 'rgba(255,238,196,0.02)']]));
    F.line(300, top, 940, top, 'rgba(255,255,255,0.3)', 1.6);
    F.rocker(1076, 48, 26, 40, '#101114');
    F.led(1040, 48, '#2fe05a', 4.5);
    label(F, 'RACK LIGHT', 165, 40, WHITE, 8);
    label(F, 'DIMMABLE LED', 165, 57, FAINT, 5.5);
  }, { find: 'rack light led lamp worklight' });

  add('fan-1u', PARTS, 'Rack fan unit 1U', 1, (F) => {
    plate(F);
    F.rocker(120, F.H / 2, 30, 46, '#101114');
    F.led(162, F.H / 2, '#2fe05a', 4.5);
    label(F, 'FANS', 120, 93, WHITE, 6);
    F.text('FAN UNIT', 640, 46, 15, WHITE);
    label(F, '3 QUIET FANS  ·  THERMOSTAT', 640, 76, FAINT, 6.5);
    F.circle(1010, F.H / 2, 17, '#0b0b0d', { stroke: '#565a60', sw: 2 });
    F.circle(1010, F.H / 2, 5, '#c9ccd1');
    label(F, 'SENSOR', 1010, 93, FAINT, 5.5);
  }, { find: 'fan tray cooling unit' });

  add('net-switch', 'Network switches', 'Network switch 24 port', 1, (F) => {
    plate(F, '#1d1f25');
    label(F, 'MANAGED SWITCH', 150, 40, WHITE, 6); label(F, '24 PORT GIGABIT', 150, 58, FAINT, 5);
    for (let i = 0; i < 24; i++) { const col = Math.floor(i / 2), x = 270 + col * 58 + Math.floor(col / 6) * 14, y = i % 2 ? 76 : 36; F.rect(x, y - 16, 44, 32, '#8c9096', { r: 2 }); F.rect(x + 6, y - 10, 32, 22, '#0d0e11'); F.led(x + 10, y - 20, (i * 7) % 5 ? '#2fe05a' : '#ffc022', 3); }
    [1096, 1126].forEach((x) => { F.rect(x - 12, 40, 26, 30, '#8c9096', { r: 2 }); F.rect(x - 8, 46, 18, 18, '#0d0e11'); });
  }, { find: 'network switch ethernet dante gigabit' });

  add('charger-shelf', PARTS, 'Battery charger 8 bay', 2, (F) => {
    plate(F, '#1c1d21');
    for (let i = 0; i < 8; i++) { const x = 90 + i * 132; F.rect(x, 24, 112, F.H - 48, '#0c0c0f', { r: 8 }); F.rect(x + 24, 40, 64, F.H - 90, '#35373d', { r: 6 }); F.rect(x + 34, 52, 44, F.H - 126, '#e3e5e8', { r: 3 }); F.led(x + 56, F.H - 36, i % 3 === 2 ? '#ff9420' : '#2fe05a', 6); }
  }, { find: 'battery charger shelf rechargeable' });

  /* ------------------------------------------------------------------ mains */

  // ten switched outlets on the back, each with a lit red rocker on the front
  add('power-1u', MAINS, 'Power distro 1U', 1, (F) => {
    plate(F);
    for (let i = 0; i < 10; i++) {
      const x = 118 + i * 82;
      F.rect(x - 19, 17, 38, 62, '#050506', { r: 4 });
      F.rocker(x, 48, 28, 52, '#b81f1a');
      F.led(x, 33, '#ff6a4c', 5);
      label(F, String(i + 1), x, 94, WHITE, 9);
    }
    F.text('PDU · 10 CHANNEL', 988, 36, 8.6, WHITE, { max: 128 });
    label(F, 'POWER DISTRIBUTION', 988, 58, FAINT, 5);
    label(F, '13A MAX', 988, 76, FAINT, 5);
    F.rect(1076, 17, 48, 62, '#050506', { r: 4 });
    F.rocker(1100, 48, 34, 52, '#b81f1a');
    F.led(1100, 33, '#ff6a4c', 5);
    label(F, 'MAIN', 1100, 94, WHITE, 7);
  }, { find: 'power distribution distro pdu iec switched' });

  // a socket strip: switch and surge lamps at the left, eight 13 amp sockets
  add('distro-strip', MAINS, '13A socket strip 8 way', 1, (F) => {
    plate(F, '#1a1b1f');
    F.rect(76, 26, 42, 58, '#050506', { r: 4 });
    F.rocker(97, 55, 30, 48, '#b81f1a');
    F.led(97, 41, '#ff6a4c', 4.5);
    F.led(142, 40, '#2fe05a', 4); F.led(142, 70, '#ffc022', 4);
    label(F, 'SURGE', 142, 56, FAINT, 4.6);
    F.rect(172, 8, 956, 94, '#0e0f11', { r: 5, stroke: 'rgba(255,255,255,0.14)', sw: 1.2 });
    for (let i = 0; i < 8; i++) {
      const x = 233 + i * 119;
      F.rect(x - 52, 14, 104, 82, '#222429', { r: 7, stroke: '#3f4248', sw: 1.2 });
      F.rect(x - 7, 26, 14, 22, '#030304', { r: 1.5 });
      F.rect(x - 32, 62, 22, 12, '#030304', { r: 1.5 });
      F.rect(x + 10, 62, 22, 12, '#030304', { r: 1.5 });
    }
  }, { find: '13a socket strip power bar pdu uk' });
})();
