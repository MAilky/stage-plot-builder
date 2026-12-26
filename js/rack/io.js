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
  // connectors on the face; the maker's desk engines also take their ears at either end
  const onFace = (find) => ({ find, faceIO: true });
  const engine = (find) => ({ find, faceIO: true, rev: true });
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

  // The DiGiCo-made racks, laid out from front-on photos. The connector side is
  // drawn here; the plain side of the big ones (SD, D2, MQ, DQ) is in rear.js.

  // text running up the panel
  const vtext = (F, s, x, y, size, col, ang = -Math.PI / 2) => {
    const c = F.p.c, ppi = c.getTransform().a, k = F.k;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.translate(x * k * ppi, y * k * ppi);
    c.rotate(ang);
    c.font = `bold ${size * k * ppi * 1.38}px Helvetica, Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(s, 0, 0);
    c.restore();
  };
  // a knurled captive thumbscrew
  const knurl = (F, x, y, r = 15) => {
    F.circle(x + 2, y + 3, r, 'rgba(0,0,0,0.45)');
    F.circle(x, y, r, '#8f939a');
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      F.line(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98, '#55585e', 1.3);
    }
    F.circle(x, y, r * 0.66, '#cdd0d5');
    F.rect(x - r * 0.48, y - r * 0.13, r * 0.96, r * 0.26, '#4a4d53', { r: r * 0.1 });
  };
  const pan = (F, x, y, r = 6) => {
    F.circle(x, y, r, '#c3c6cc', { stroke: '#4a4d52', sw: 1.2 });
    F.line(x - r * 0.55, y, x + r * 0.55, y, '#3a3d42', 1.6);
    F.line(x, y - r * 0.55, x, y + r * 0.55, '#3a3d42', 1.6);
  };
  // XLR sockets as fitted to these racks: silver ring, black insert, two screws
  const jackF = (F, x, y, r = 25, latch = true) => {
    F.circle(x, y, r * 1.08, '#0c0d0f');
    F.circle(x, y, r, '#34363c', { stroke: '#a9adb4', sw: r * 0.1 });
    F.circle(x, y, r * 0.74, '#09090b', { stroke: '#4a4d53', sw: 1 });
    [[-0.3, -0.08], [0.3, -0.08], [0, 0.34]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.12, '#000000', { stroke: '#666a71', sw: 1 }));
    if (latch) {
      F.rect(x - r * 0.36, y - r * 1.2, r * 0.72, r * 0.36, '#d6d9de', { r: r * 0.1, stroke: '#6a6e75', sw: 0.8 });
      F.line(x - r * 0.18, y - r * 1.02, x + r * 0.18, y - r * 1.02, '#6a6e75', 1);
    }
    pan(F, x - r * 0.92, y - r * 0.76, r * 0.17);
    pan(F, x + r * 0.92, y + r * 0.76, r * 0.17);
  };
  const jackM = (F, x, y, r = 25) => {
    F.circle(x, y, r * 1.08, '#0c0d0f');
    F.circle(x, y, r, '#202227', { stroke: '#74787f', sw: r * 0.1 });
    F.circle(x, y, r * 0.72, '#050506', { stroke: '#33363c', sw: 1.4 });
    [[-0.3, -0.12], [0.3, -0.12], [0, 0.32]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.12, '#e0c577'));
    pan(F, x - r * 0.92, y - r * 0.76, r * 0.17);
    pan(F, x + r * 0.92, y + r * 0.76, r * 0.17);
  };
  // an optical loom socket with its dust cap screwed on and the cap's cord
  const optoCon = (F, x, y, r = 34) => {
    F.circle(x + 3, y + 5, r * 1.08, 'rgba(0,0,0,0.5)');
    F.circle(x, y, r * 1.08, '#0a0a0c', { stroke: '#3c3f45', sw: 1.4 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      F.circle(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, r * 0.09, '#24262b');
    }
    F.circle(x, y, r * 0.74, '#17181c', { stroke: '#4a4d53', sw: 1.6 });
    F.circle(x, y, r * 0.3, '#0c0c0e', { stroke: '#2c2e33', sw: 1.4 });
  };
  const cord = (F, pts) => {
    for (let i = 1; i < pts.length; i++) F.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#08080a', 4);
    for (let i = 1; i < pts.length; i++) F.line(pts[i - 1][0], pts[i - 1][1] - 1, pts[i][0], pts[i][1] - 1, '#55585f', 1);
  };
  // the lock, arrows and lit screen of the set-up panel
  const menuKeys = (F, x, y, lcd) => {
    F.rect(x, y, 84, 100, '#c4c7cc', { r: 9 });
    F.rect(x, y + 34, 112, 66, '#c4c7cc', { r: 9 });
    [[x + 30, y + 21], [x + 63, y + 21], [x + 94, y + 52], [x + 94, y + 83]].forEach(([a, b]) => {
      F.circle(a, b, 13, '#5d6066');
      F.circle(a, b - 1, 10, '#e6e8eb', { stroke: '#8a8e95', sw: 1 });
    });
    F.lcd(x + 9, y + 47, 62, 40, { bg: '#5a54b8', fg: '#f0f0ff', lines: lcd, size: 10.5 });
    ['◄', '►'].forEach((t, i) => F.text(t, x + 30 + i * 33, y - 9, 10, WHITE));
    ['▲', '▼'].forEach((t, i) => F.text(t, x + 123, y + 52 + i * 31, 10, WHITE));
    F.rect(x - 18, y + 14, 11, 10, null, { stroke: WHITE, sw: 1.6 });
    F.line(x - 16, y + 14, x - 16, y + 7, WHITE, 1.6);
    F.line(x - 16, y + 7, x - 9, y + 7, WHITE, 1.6);
    F.text('PRESS', x - 14, y + 38, 6.5, WHITE);
    F.text('HOLD', x - 14, y + 49, 6.5, WHITE);
  };
  // a spanner, for the SYSTEM SETTINGS legend
  const spanner = (F, x, y, s = 1) => {
    F.line(x - 14 * s, y + 5 * s, x + 6 * s, y - 2 * s, WHITE, 3 * s);
    F.circle(x + 11 * s, y - 4 * s, 7 * s, null, { stroke: WHITE, sw: 2.6 * s });
    F.circle(x - 16 * s, y + 6 * s, 3.5 * s, null, { stroke: WHITE, sw: 2 * s });
  };
  const bncAt = (F, x, y, r = 17) => {
    F.circle(x + 2, y + 3, r, 'rgba(0,0,0,0.45)');
    bnc(F, x, y, r);
  };
  const usbB = (F, x, y) => {
    F.rect(x - 15, y - 17, 30, 34, '#cfd2d7', { r: 4, stroke: '#5c6066', sw: 1.4 });
    F.rect(x - 9, y - 10, 18, 20, '#e9e7df', { r: 2 });
    F.rect(x - 5, y - 5, 10, 10, '#3a3d42');
  };
  // a small warning panel with its lines of small print
  const notice = (F, x, y, w, h, lines, size = 5.4) => {
    F.rect(x, y, w, h, null, { stroke: 'rgba(238,240,238,0.85)', sw: 1.4 });
    lines.forEach((s, i) => F.text(s, x + w / 2, y + ((i + 0.5) * h) / lines.length, size, WHITE, { max: w - 6 }));
  };

  add('io-sdrack', IO, 'SD-Rack I/O (56 in, 56 out)', 10, (F) => {
    face(F, '#17181b');
    F.rect(44, 4, 1112, F.H - 8, null, { stroke: '#41444b', sw: 3, r: 4 });
    // the two power supplies, each with its mesh, mains switch and carry bar
    const psu = (x) => {
      card(F, x, 12, 352, 318, '#1d1e22');
      [[14, 16], [338, 16], [14, 302], [338, 302]].forEach(([a, b]) => pan(F, x + a, b, 8));
      notice(F, x + 73, 27, 238, 38, ['WARNING: TO REDUCE THE RISK OF FIRE OR ELECTRIC SHOCK', 'CAUTION: NO USER SERVICEABLE PARTS INSIDE']);
      F.text('DO NOT RESTRICT AIRFLOW', x + 152, 79, 8.6, WHITE);
      F.rect(x + 42, 90, 184, 172, '#08090a', { r: 5 });
      F.rect(x + 78, 192, 34, 46, '#c7a92c', { r: 8 });
      F.rect(x + 118, 205, 22, 34, '#d9bb35', { r: 6 });
      F.rect(x + 150, 214, 40, 26, '#2b6f9e', { r: 4 });
      for (let i = 0; i <= 14; i++) F.line(x + 42 + i * 13.1, 90, x + 42 + i * 13.1, 262, '#26282d', 3.6);
      for (let i = 0; i <= 13; i++) F.line(x + 42, 90 + i * 13.2, x + 226, 90 + i * 13.2, '#26282d', 3.6);
      F.rect(x + 224, 90, 62, 64, '#111215', { r: 5 });
      F.rocker(x + 255, 122, 36, 50, '#141416');
      F.rect(x + 226, 160, 60, 66, '#0c0d0f', { r: 6, stroke: '#3c3f45', sw: 1.6 });
      iec(F, x + 256, 193, false);
      notice(F, x + 290, 152, 58, 110, ['WARNING', 'THIS EQUIPMENT', 'MUST BE EARTHED', '', 'MAINS INPUT', '85-264VAC', '47-440Hz', '4A MAX'], 4.6);
      // the black carry bar across the mesh
      [x + 46, x + 276].forEach((bx) => F.circle(bx, 238, 13, '#0b0c0e', { stroke: '#2e3036', sw: 2 }));
      F.rect(x + 40, 231, 248, 22, 'rgba(0,0,0,0.45)', { r: 11 });
      F.rect(x + 36, 226, 252, 22, '#101114', { r: 11 });
      F.line(x + 48, 231, x + 276, 231, '#5c5f66', 3);
      F.text('SD-Rack PSU', x + 176, 307, 13, WHITE);
      F.text('CE', x + 300, 307, 9, WHITE);
    };
    psu(50); psu(803);
    // the MADI pod: menu keys, the optical pair, the coax sockets and USB
    card(F, 406, 12, 390, 318, '#1b1c20');
    [[420, 28], [782, 28], [420, 314], [782, 314]].forEach(([a, b]) => pan(F, a, b, 8));
    menuKeys(F, 444, 60, ['ID32', 'Ms 192']);
    spanner(F, 547, 42);
    F.text('SYSTEM', 548, 64, 5.8, WHITE);
    F.text('SETTINGS', 548, 75, 5.8, WHITE);
    F.rect(569, 28, 200, 166, null, { stroke: WHITE, sw: 1.8, r: 14 });
    F.text('OPTICAL', 612, 44, 11, WHITE);
    notice(F, 578, 54, 90, 38, ['Class 1 Laser Product', 'Complies with 21 CFR', '1040.10 and 1040.11'], 4.6);
    F.text('A', 590, 104, 18, WHITE); F.text('B', 684, 58, 18, WHITE);
    optoCon(F, 632, 140, 40); optoCon(F, 728, 98, 40);
    cord(F, [[736, 92], [760, 118], [770, 150], [788, 168], [806, 176]]);
    cord(F, [[640, 134], [676, 118], [714, 150], [752, 170], [788, 168]]);
    [[465, 'MADI MAIN'], [521, 'MADI AUX.'], [730, 'WORD CLOCK']].forEach(([x, t]) => {
      F.text(t, x, 176, 6.2, WHITE, { max: 54 });
      bncAt(F, x, 204); bncAt(F, x, 245);
      F.text('OUT', x - 30, 218, 4.8, WHITE); F.text('IN', x - 30, 253, 4.8, WHITE);
    });
    [[582, 'MAIN'], [640, 'AUX.']].forEach(([x, t]) => {
      F.text('MADI SPLIT', x, 206, 6, WHITE); F.text(t, x, 216, 6, WHITE);
      bncAt(F, x, 245);
      F.led(x - 24, 246, '#ff3b30', 3.6); F.text('GT', x - 24, 261, 5.4, WHITE);
    });
    usbB(F, 691, 250); F.text('USB', 691, 222, 7, WHITE);
    F.text('96KHz →', 428, 272, 5.8, WHITE);
    [[465, '1-28'], [521, '29-56'], [582, '1-28'], [640, '29-56']].forEach(([x, t]) => {
      F.rect(x - 22, 265, 44, 14, '#c9ccd1');
      F.text(t, x, 272, 6.5, '#111214');
    });
    F.text('SD-Rack Madi POD', 601, 307, 13, WHITE);
    // fourteen cards: seven blue mic preamps, five DAC outs and two AES
    for (let i = 0; i < 14; i++) {
      const x = 48 + i * 78.65, cx = x + 39;
      const kind = i < 7 ? 'in' : i < 12 ? 'out' : 'aes';
      card(F, x + 1, 334, 76.6, 752, kind === 'in' ? '#2f3192' : kind === 'out' ? '#1a1b1f' : '#202126');
      F.line(x + 2, 336, x + 2, 1084, 'rgba(255,255,255,0.16)', 1.2);
      knurl(F, cx, 350, 17); knurl(F, cx, 1062, 17);
      const rule = (y) => F.line(x + 6, y, x + 72, y, 'rgba(238,240,238,0.7)', 1.2);
      if (kind === 'in') {
        F.text('32', x + 20, 383, 17, WHITE); F.text('bit', x + 43, 388, 8, WHITE);
        rule(398);
        for (let n = 0; n < 8; n++) {
          const y = 424 + n * 76.7;
          jackF(F, cx + 3, y, 26);
          F.text(String(n + 1), x + 9, y - 16, 9.5, WHITE);
          F.led(x + 14, y + 27, '#ffd21f', 3.4); F.text('48', x + 8, y + 26, 4.6, WHITE, { align: 'right' });
          F.led(x + 14, y + 38, '#2fe05a', 3.4);
          if (n < 7) rule(y + 40);
        }
        F.text('SIGNAL', x + 40, 1004, 5.4, WHITE);
        rule(1015);
        F.text('SD MIC PREAMP', cx, 1025, 6, WHITE, { max: 70 }); F.text('MODULE', cx, 1037, 6, WHITE);
      } else if (kind === 'out') {
        F.text('SD DAC O/P', cx, 376, 6.6, WHITE, { max: 70 }); F.text('MODULE', cx, 387, 6.6, WHITE);
        rule(397);
        for (let n = 0; n < 8; n++) {
          const y = 424 + n * 76.7;
          jackM(F, cx + 3, y, 25);
          F.text(String(n + 1), x + 10, y - 18, 9.5, WHITE);
          if (n < 7) rule(y + 39);
        }
        F.led(x + 33, 989, '#ff3b30', 3.6); F.text('GT', x + 18, 989, 5.4, WHITE);
        F.led(x + 33, 1003, '#b8e02f', 3.6); F.text('SPLIT', x + 52, 1003, 5.4, WHITE);
        F.text('SD DAC O/P', cx, 1022, 6.6, WHITE, { max: 70 }); F.text('MODULE', cx, 1034, 6.6, WHITE);
      } else {
        F.text('SD AES O', cx, 376, 6.6, WHITE); F.text('MODULE', cx, 387, 6.6, WHITE);
        rule(397);
        [498, 653, 808, 963].forEach((y, j) => {
          F.text(`${j * 2 + 1}-${j * 2 + 2}`, x + 18, y - 40, 8.4, WHITE);
          F.text('OUT', x + 57, y - 34, 8.4, WHITE);
          jackM(F, cx, y, 25);
          if (j < 3) rule(y + 62);
        });
        F.led(x + 14, 991, '#ff3b30', 3.6); F.led(x + 14, 1005, '#2fe05a', 3.6);
        F.text('SD AES O', cx, 1022, 6.6, WHITE); F.text('MODULE', cx, 1034, 6.6, WHITE);
      }
    }
  }, onFace('digico sd rack stage rack io optocore madi'));

  add('io-d2', IO, 'D2-Rack I/O (48 in, 16 out)', 9, (F) => {
    face(F, '#121316');
    F.rect(44, 4, 1112, F.H - 8, null, { stroke: '#383b41', sw: 2.6, r: 4 });
    // slanted vent slots along the top and bottom
    const vent = (y0, h) => { for (let x = 262; x < 926; x += 12.4) F.line(x + h * 0.32, y0, x, y0 + h, '#030304', 5); };
    vent(34, 46); vent(938, 34);
    F.text('D2-Rack', 118, 62, 17, WHITE);
    // the set-up panel
    F.rect(58, 87, 162, 118, null, { stroke: WHITE, sw: 1.6, r: 10 });
    [[104, 122], [136, 122], [172, 148], [172, 178]].forEach(([x, y]) => { F.circle(x, y, 12, '#55585e'); F.circle(x, y - 1, 9, '#e6e8eb'); });
    F.lcd(96, 140, 52, 40, { bg: '#1f9fd6', fg: '#ffffff', lines: ['ID 32', '96K'], size: 9 });
    ['◄', '►'].forEach((t, i) => F.text(t, 104 + i * 32, 101, 9, WHITE));
    ['▲', '▼'].forEach((t, i) => F.text(t, 195, 148 + i * 30, 9, WHITE));
    F.rect(67, 116, 11, 9, null, { stroke: WHITE, sw: 1.5 }); F.line(69, 116, 69, 110, WHITE, 1.5); F.line(69, 110, 75, 110, WHITE, 1.5);
    F.text('PRESS', 76, 142, 5.4, WHITE); F.text('HOLD', 76, 152, 5.4, WHITE);
    spanner(F, 196, 108);
    F.text('SYSTEM SETTINGS', 139, 195, 6.6, WHITE);
    // MADI main and aux, each with a blanked third hole
    [[268, 'MADI MAIN'], [382, 'MADI AUX.']].forEach(([y, t]) => {
      bncAt(F, 93, y, 20); bncAt(F, 137, y, 20);
      F.circle(106, y + 54, 27, '#0b0c0e', { stroke: '#2e3036', sw: 2 });
      F.text('IN', 167, y - 30, 6.4, WHITE); F.text('OUT', 193, y - 30, 6.4, WHITE);
      [167, 193].forEach((x) => F.circle(x, y - 12, 7, null, { stroke: WHITE, sw: 1.2 }));
      F.line(160, y - 2, 160, y + 46, WHITE, 1.2); F.line(160, y + 46, 180, y + 46, WHITE, 1.2);
      F.text(t, 185, y + 34, 6.4, WHITE);
    });
    usbB(F, 92, 527); F.text('USB', 92, 500, 6.4, WHITE);
    F.text('D2-RACK', 141, 668, 7.4, WHITE);
    F.rect(79, 678, 120, 30, '#f2f2ee', { r: 2 }); F.text('SERIAL No:', 100, 690, 5, '#17181b');
    notice(F, 65, 714, 146, 42, ['WARNING:', 'BOTH SUPPLY CORDS MUST BE UNPLUGGED', 'TO ENSURE COMPLETE DE-ENERGISATION'], 4.6);
    notice(F, 65, 758, 146, 42, ['WARNING:', 'GROUNDING OF THE CENTER PIN OF THESE', 'PLUGS MUST BE MAINTAINED'], 4.6);
    [[96, 1], [180, 2]].forEach(([x, n]) => {
      F.text('PSU ' + n, x, 822, 7, WHITE);
      F.rect(x - 28, 834, 56, 56, '#0b0c0e', { r: 5 });
      F.rocker(x, 862, 30, 44, '#141416');
      F.rect(x - 34, 902, 68, 64, '#0c0d0f', { r: 6, stroke: '#3c3f45', sw: 1.4 });
      iec(F, x, 934, false);
    });
    // 48 mic inputs in six columns of eight, the second half boxed in pairs
    const ys = [122, 226, 330, 434, 538, 642, 746, 847];
    [287, 374, 462, 551, 641, 730].forEach((x, c) => {
      ys.forEach((y, r) => {
        if (c >= 3 && r % 2 === 0) F.rect(x - 38, y - 36, 76, ys[r + 1] - y + 72, null, { stroke: WHITE, sw: 1.6, r: 12 });
        F.text(String(c * 8 + r + 1), x - 24, y - 27, 11, WHITE);
        jackF(F, x + 4, y + 4, 23);
      });
      F.line(x, 885, x, 874, WHITE, 2);
    });
    [[287, 462], [551, 730]].forEach(([a, b]) => F.line(a, 885, b, 885, WHITE, 2));
    [820, 908].forEach((x, c) => ys.forEach((y, r) => {
      F.text(String(c * 8 + r + 1), x - 24, y - 27, 11, WHITE);
      jackM(F, x + 4, y + 4, 23);
    }));
    F.line(820, 885, 908, 885, WHITE, 2);
    F.text('MIC/LINE 1-24', 374, 903, 8.4, WHITE);
    F.text('I/P 25-48', 641, 903, 8.4, WHITE);
    F.text('LINE OUT 1-16', 864, 903, 8.4, WHITE);
    F.text('DO NOT RESTRICT AIRFLOW', 596, 924, 8, WHITE);
    // the two spare card slots
    [954, 1056].forEach((x) => {
      F.rect(x, 46, 94, 934, '#17181c', { r: 3, stroke: 'rgba(255,255,255,0.16)', sw: 1.4 });
      F.line(x + 8, 92, x + 8, 934, 'rgba(0,0,0,0.6)', 3);
      knurl(F, x + 52, 66, 17); knurl(F, x + 44, 956, 17);
    });
  }, onFace('digico d2 rack stage rack io'));

  add('io-drack', IO, 'D-Rack I/O (32 in, 16 out)', 7, (F) => {
    face(F, '#0d0e11');
    // the upper box stands proud of the lower shelf
    F.rect(96, 8, 1008, 520, '#1b1c21', { r: 8, stroke: 'rgba(255,255,255,0.14)', sw: 1.6 });
    F.rect(96, 528, 1008, 14, 'rgba(0,0,0,0.55)');
    F.rect(84, 546, 1032, 220, '#131418', { r: 6, stroke: 'rgba(255,255,255,0.07)', sw: 1.4 });
    F.text('D-Rack', 1020, 46, 19, WHITE);
    // the white carry handles
    [132, 1068].forEach((x) => {
      F.rect(x - 13, 82, 30, 390, 'rgba(0,0,0,0.45)', { r: 8 });
      F.rect(x - 17, 76, 30, 390, '#e4e6e9', { r: 8, stroke: '#9a9ea5', sw: 1.6 });
      F.line(x - 8, 92, x - 8, 450, '#ffffff', 3);
      pan(F, x - 2, 92, 8); pan(F, x - 2, 450, 8);
    });
    const xs = Array.from({ length: 8 }, (_, i) => 214 + i * 103);
    const bank = (y, start, fem, name) => {
      xs.forEach((x, i) => {
        (fem ? jackF : jackM)(F, x, y, 27);
        F.text(String(start + i), x + 46, y + 14, 15, WHITE);
      });
      const ly = y + 44, a = xs[0] - 6, b = xs[7] + 46, mid = (a + b) / 2;
      F.line(a, ly, mid - 74, ly, WHITE, 1.4); F.line(mid + 74, ly, b, ly, WHITE, 1.4);
      F.circle(a, ly, 3, WHITE); F.circle(b, ly, 3, WHITE);
      F.text(name, mid, ly, 8.4, WHITE);
    };
    for (let k = 0; k < 4; k++) bank(96 + k * 112, k * 8 + 1, true, `MIC LINE IN ${k * 8 + 1}-${k * 8 + 8}`);
    bank(596, 1, false, 'LINE OUT 1-8');
    // the fitted plate of extra outputs
    F.rect(164, 662, 940, 96, '#1b1c21', { r: 4, stroke: 'rgba(255,255,255,0.12)', sw: 1.4 });
    [173, 1094].forEach((x) => { pan(F, x, 672, 6); pan(F, x, 748, 6); });
    bank(696, 9, false, 'LINE OUT 9-16');
    [['LINK OK', 604, '#2fe05a'], ['PSU 1', 650, '#ff3b30'], ['PSU 2', 696, '#ff3b30']].forEach(([t, y, c]) => { F.text(t, 112, y, 7.4, WHITE); F.led(154, y, c, 5); });
  }, onFace('digico d rack stage box io'));

  add('io-sdmini', IO, 'SD-MiNi Rack I/O (up to 32 x 32)', 4, (F) => {
    face(F, '#141519');
    // the MADI pod, turned on its side
    card(F, 58, 12, 340, 418, '#1d1e22');
    [[70, 24], [386, 24], [70, 418], [386, 418]].forEach(([x, y]) => pan(F, x, y, 6));
    F.rect(70, 34, 160, 158, null, { stroke: WHITE, sw: 1.5, r: 12 });
    F.text('OPTICAL', 188, 52, 8.4, WHITE);
    F.text('A', 86, 66, 14, WHITE); F.text('B', 150, 166, 14, WHITE);
    optoCon(F, 110, 108, 34); optoCon(F, 188, 132, 34);
    cord(F, [[118, 104], [130, 66], [150, 44], [172, 40]]);
    menuKeys(F, 260, 68, ['ID 1', '48K']);
    F.text('SYSTEM SETTINGS', 318, 44, 6, WHITE);
    [[100, 'MADI MAIN'], [158, 'MADI AUX.'], [220, 'SPLIT MAIN'], [278, 'SPLIT AUX.'], [340, 'WORD CLOCK']].forEach(([x, t]) => {
      F.text(t, x, 222, 5.6, WHITE, { max: 56 });
      bncAt(F, x, 252, 16); bncAt(F, x, 298, 16);
    });
    F.text('OUT', 380, 252, 5.6, WHITE); F.text('IN', 380, 298, 5.6, WHITE);
    usbB(F, 100, 356); F.text('USB', 100, 386, 6, WHITE);
    F.rect(160, 340, 130, 30, null, { stroke: WHITE, sw: 1.2 }); F.text('SERIAL NUMBER', 225, 355, 5.4, WHITE);
    F.text('SD-Rack Madi POD', 228, 402, 11.5, WHITE);
    // vent strip and name above the four card slots
    for (let x = 424; x < 900; x += 12.6) F.rect(x, 20, 6, 56, '#030304', { r: 3 });
    F.text('SD-MINI Rack', 1012, 46, 15, WHITE);
    for (let k = 0; k < 4; k++) {
      const y = 88 + k * 83, out = k < 2;
      card(F, 408, y, 740, 80, '#1e1f24');
      F.line(410, y + 2, 1146, y + 2, 'rgba(255,255,255,0.16)', 1.2);
      knurl(F, 428, y + 40, 15); knurl(F, 1128, y + 40, 15);
      vtext(F, out ? 'SD DAC O/P' : 'SD ADC I/P', 457, y + 40, 5.8, WHITE);
      vtext(F, 'MODULE', 469, y + 40, 5.8, WHITE);
      for (let n = 0; n < 8; n++) {
        const x = 522 + n * 72;
        (out ? jackM : jackF)(F, x, y + 38, 24, false);
        if (!out) {
          F.rect(x - 38, y + 27, 9, 24, '#d6d9de', { r: 3 });
          F.led(x + 31, y + 56, '#ffd21f', 2.8);
        }
        F.text(String(n + 1), x - 26, y + 68, 8, WHITE);
        F.line(x + 36, y + 6, x + 36, y + 74, 'rgba(238,240,238,0.5)', 1);
      }
      if (out) { F.led(1095, y + 48, '#ff3b30', 3); F.led(1095, y + 64, '#2fe05a', 3); vtext(F, 'SPLIT', 1108, y + 50, 4.6, WHITE); } else vtext(F, 'SIGNAL', 1100, y + 40, 5, WHITE);
      F.text(String(out ? 4 - k : 4 - k), 402, y + 14, 7, WHITE);
    }
    for (let i = 0; i < 8; i++) F.rect(476 + i * 72, 423, 52, 9, '#030304', { r: 4 });
    F.text('PSU 1', 1064, 422, 5, WHITE); F.text('PSU 2', 1100, 422, 5, WHITE);
    F.led(1064, 433, '#ff3b30', 3.6); F.led(1100, 433, '#ff3b30', 3.6);
  }, onFace('digico sd mini rack io'));

  add('io-sdnano', IO, 'SD-Nano Rack I/O (8 in, 8 out)', 2, (F) => {
    face(F, '#141519');
    // optical pair, their cords, and the set-up keys between them
    optoCon(F, 104, 58, 40); optoCon(F, 330, 58, 40);
    cord(F, [[104, 58], [98, 100], [86, 140], [84, 176]]);
    cord(F, [[330, 58], [300, 92], [272, 122], [262, 150]]);
    F.text('└A', 141, 108, 11, WHITE); F.text('B┘', 296, 108, 11, WHITE);
    [[194, 35], [224, 35], [256, 58], [256, 90]].forEach(([x, y]) => { F.circle(x, y, 12, '#55585e'); F.circle(x, y - 1, 9, '#e6e8eb'); });
    ['◄', '►'].forEach((t, i) => F.text(t, 194 + i * 30, 15, 9, WHITE));
    F.text('PRESS + HOLD', 206, 54, 5.4, WHITE);
    F.lcd(182, 62, 50, 30, { bg: '#5a54b8', fg: '#f0f0ff', lines: ['▶I 48K', 'WMXO'], size: 8 });
    spanner(F, 210, 102, 0.8);
    F.text('SYSTEM SETTINGS', 208, 119, 5.4, WHITE);
    F.text('OPTICAL', 244, 160, 11, WHITE);
    F.text('SERIAL NUMBER', 146, 190, 5, WHITE); F.rect(116, 181, 60, 18, null, { stroke: WHITE, sw: 1 });
    F.line(230, 184, 216, 204, WHITE, 1.4); F.line(216, 204, 244, 204, WHITE, 1.4); F.line(244, 204, 230, 184, WHITE, 1.4); F.circle(230, 197, 2.6, WHITE);
    notice(F, 254, 184, 62, 24, ['Class 1 Laser Product', '21 CFR 1040.10'], 3.8);
    usbB(F, 332, 170); F.text('USB', 332, 144, 6, WHITE);
    bncAt(F, 378, 130, 16); bncAt(F, 378, 168, 16);
    F.text('OUT', 358, 108, 5.6, WHITE); F.text('WORD', 384, 196, 5.6, WHITE); F.text('CLOCK', 384, 207, 5.6, WHITE);
    // the two card slots: eight outs above, eight mic ins below
    F.text('SD-NANO Rack', 966, 18, 15, WHITE);
    F.text('2', 420, 24, 12, WHITE); F.text('1', 420, 207, 12, WHITE);
    [[36, false], [116, true]].forEach(([y, fem]) => {
      card(F, 408, y, 742, 80, '#1e1f24');
      F.line(410, y + 2, 1148, y + 2, 'rgba(255,255,255,0.18)', 1.2);
      knurl(F, 424, y + 42, 15); knurl(F, 1124, y + 42, 15);
      vtext(F, fem ? 'SD ADC I/P' : 'SD DAC O/P', 448, y + 40, 5.6, WHITE);
      vtext(F, 'MODULE', 460, y + 40, 5.6, WHITE);
      for (let n = 0; n < 8; n++) {
        const x = 505 + n * 75;
        (fem ? jackF : jackM)(F, x, y + 40, 25, false);
        if (fem) { F.rect(x - 38, y + 28, 9, 24, '#d6d9de', { r: 3 }); F.led(x + 32, y + 62, '#ffd21f', 2.8); }
        F.text(String(n + 1), x - 29, y + 68, 8.4, WHITE);
        F.line(x + 37, y + 4, x + 37, y + 76, 'rgba(238,240,238,0.5)', 1);
      }
      if (fem) vtext(F, 'SIGNAL', 1092, y + 40, 4.8, WHITE);
      else { F.led(1086, y + 48, '#ff3b30', 3); F.led(1086, y + 66, '#2fe05a', 3); vtext(F, 'SPLIT', 1098, y + 50, 4.6, WHITE); }
    });
    for (let i = 0; i < 7; i++) F.rect(466 + i * 82, 201, 62, 10, '#030304', { r: 4 });
    F.text('PSU 1', 1050, 200, 5, WHITE); F.text('PSU 2', 1078, 200, 5, WHITE);
    F.led(1050, 212, '#ff3b30', 3.6); F.led(1078, 212, '#ff3b30', 3.6);
  }, onFace('digico sd nano rack io'));

  // the 6U MQ (MADI) and DQ (Dante) racks share one panel
  const qRack = (dante) => (F) => {
    face(F, '#24252a');
    F.rect(44, 4, 1112, F.H - 8, null, { stroke: '#4a4d53', sw: 2.6, r: 4 });
    // set-up panel
    F.rect(68, 18, 264, 204, null, { stroke: WHITE, sw: 1.5, r: 10 });
    F.text('SYSTEM SETTINGS', 220, 34, 8.4, WHITE);
    [[190, 80], [222, 80], [276, 122], [276, 160]].forEach(([x, y]) => { F.circle(x, y, 13, '#55585e'); F.circle(x, y - 1, 10, '#e6e8eb'); });
    ['◄', '►'].forEach((t, i) => F.text(t, 190 + i * 32, 58, 9, WHITE));
    ['▲', '▼'].forEach((t, i) => F.text(t, 298, 122 + i * 38, 9, WHITE));
    F.lcd(176, 104, 78, 96, { bg: '#330709', fg: '#ffb0a0', lines: ['Overview', 'SR  48K', dante ? 'Link  OK' : 'MADI OK', 'PSU  A B'], size: 9 });
    F.rect(128, 74, 12, 10, null, { stroke: WHITE, sw: 1.5 }); F.line(130, 74, 130, 68, WHITE, 1.5); F.line(130, 68, 136, 68, WHITE, 1.5);
    F.text('PRESS', 112, 80, 5.4, WHITE); F.text('HOLD', 112, 92, 5.4, WHITE);
    usbB(F, 116, 146); F.text('USB', 116, 118, 6.4, WHITE);
    spanner(F, 108, 196);
    // network panel: MADI on coax, or Dante on two etherCONs
    F.rect(384, 30, 320, 192, null, { stroke: WHITE, sw: 1.5, r: 10 });
    if (dante) {
      [[478, 'Primary'], [610, 'Secondary']].forEach(([x, t]) => {
        F.text(t, x, 58, 8.4, WHITE);
        ethercon(F, x, 128, 34);
        F.led(x + 46, 90, '#2fe05a', 4);
      });
      F.text('DANTE', 544, 204, 11, WHITE);
    } else {
      F.text('MADI', 544, 52, 10, WHITE);
      F.text('MADI MAIN', 478, 76, 7.4, WHITE); F.text('MADI AUX', 610, 76, 7.4, WHITE);
      [448, 508, 580, 640].forEach((x, i) => { F.text(i % 2 ? 'OUT' : 'IN', x, 98, 6, WHITE); bncAt(F, x, 142, 22); });
      F.text('1-28  ◄─ 96KHz ─►  29-56', 544, 196, 6.6, WHITE);
    }
    // two power inlets with their switches
    F.rect(722, 20, 420, 204, null, { stroke: WHITE, sw: 1.5, r: 8 });
    [[790, 'PSU A'], [982, 'PSU B']].forEach(([x, t]) => {
      F.text(t, x - 34, 46, 9, WHITE);
      F.text('100-240V~ 50-60Hz', x + 46, 46, 5, WHITE);
      F.rect(x - 46, 62, 76, 80, '#0c0d0f', { r: 7, stroke: '#565a61', sw: 1.6 });
      iec(F, x - 8, 102, false);
      F.rect(x + 40, 68, 48, 68, '#0b0c0e', { r: 5 });
      F.rocker(x + 64, 102, 32, 56, '#141416');
    });
    notice(F, 736, 160, 188, 56, ['WARNING: BOTH SUPPLY CORDS', 'MUST BE UNPLUGGED TO ENSURE', 'COMPLETE DE-ENERGISATION'], 5.4);
    notice(F, 940, 160, 188, 56, ['ATTENTION: LES DEUX CABLES', "D'ALIMENTATION DOIVENT ETRE", 'DEBRANCHES'], 5.4);
    // four rows: twelve mic ins then six outs, with vent slots between rows
    for (let k = 0; k < 4; k++) {
      const y = 282 + k * 101;
      for (let x = 96; x < 1110; x += 36) F.rect(x, y - 46, 26, 8, '#040405', { r: 4 });
      for (let x = 114; x < 1100; x += 36) F.rect(x, y - 34, 26, 8, '#040405', { r: 4 });
      for (let n = 0; n < 12; n++) {
        const x = 100 + n * 52;
        jackF(F, x, y + 8, 22);
        F.text(String(k * 12 + n + 1), x + 21, y - 17, 9, WHITE);
      }
      for (let n = 0; n < 6; n++) {
        const x = 746 + n * 68;
        jackM(F, x, y + 8, 23);
        F.text(String(k * 6 + n + 1), x + 24, y - 18, 9, WHITE);
      }
      F.rect(1054, y - 28, 82, 74, null, { stroke: WHITE, sw: 1.6, r: 10 });
      F.text('AES', 1070, y + 39, 6.6, WHITE); F.text(`${k * 2 + 1}-${k * 2 + 2}`, 1120, y + 39, 6.6, WHITE);
      F.led(1124, y + 26, '#3d8bff', 4);
      F.line(80, y + 43, 688, y + 43, WHITE, 1.3); F.line(688, y + 36, 688, y + 50, WHITE, 1.3); F.text('MIC', 62, y + 43, 7, WHITE);
      F.line(712, y + 43, 740, y + 43, WHITE, 1.3); F.line(712, y + 36, 712, y + 50, WHITE, 1.3); F.text('OUTPUT', 772, y + 43, 7, WHITE); F.line(806, y + 43, 1046, y + 43, WHITE, 1.3);
    }
    F.text(dante ? 'DQ-RACK' : 'MQ-RACK', 1064, 647, 14, WHITE);
  };
  add('io-mq', IO, 'MQ-Rack I/O (48 in, 24 out, MADI)', 6, qRack(false), onFace('digico mq rack stage box io madi'));
  add('io-dq', IO, 'DQ-Rack I/O (48 in, 24 out, Dante)', 6, qRack(true), onFace('digico dq rack stage box io dante'));

  /* --------------------------------------------------------- MixRacks */

  // The desk engines' socket side, drawn from the maker's product photos (DM,
  // DM0) and guide drawings (CDM); the fan side is in rear.js. Ears go at
  // either end.
  const SILK = 'rgba(236,238,240,0.88)';
  const RULE = 'rgba(236,238,240,0.5)';
  const silk = (F, s, x, y, size = 7, o) => F.text(s, x, y, size, SILK, o);
  const sheen = (F, x0, y0, x1, y1, stops) => F.p.grad(x0 * F.k, y0 * F.k, x1 * F.k, y1 * F.k, stops);
  const outline = (F, x, y, w, h, r = 8) => F.rect(x, y, w, h, null, { r, stroke: RULE, sw: 1.3 });
  const smallPrint = (F, x, y, w, n, step = 8.6) => { for (let i = 0; i < n; i++) F.rect(x, y + i * step, i % 3 === 2 ? w * 0.65 : w, 2.3, 'rgba(236,238,240,0.34)'); };
  const thumbscrew = (F, x, y, r = 9) => {
    F.circle(x + 1, y + 2, r, 'rgba(0,0,0,0.55)');
    F.circle(x, y, r, sheen(F, x - r, y - r, x + r, y + r, [[0, '#f3f4f6'], [0.5, '#999da4'], [1, '#54585e']]));
    F.circle(x, y, r * 0.48, '#3a3d42');
    F.circle(x, y, r * 0.2, '#0c0d0f');
  };
  // the two small fixing screws of a chassis XLR
  const fixing = (F, x, y, r) => [[-0.84, 0.84], [0.84, -0.84]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.1, '#4a4e55', { stroke: '#101113', sw: 0.8 }));
  // the female (input) XLRs, each with its bright push tab
  const socketIn = (F, x, y, r) => {
    F.circle(x, y + 2, r * 1.05, 'rgba(0,0,0,0.55)');
    F.circle(x, y, r, sheen(F, x, y - r, x, y + r, [[0, '#4a4d54'], [0.5, '#1f2024'], [1, '#0e0f11']]), { stroke: '#62666d', sw: r * 0.07 });
    F.circle(x, y, r * 0.7, '#050506', { stroke: '#30333a', sw: 1.2 });
    [[-0.3, -0.08], [0.3, -0.08], [0, 0.34]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.13, '#000000', { stroke: '#4d5158', sw: 1 }));
    F.rect(x - r * 0.46, y - r * 1.2, r * 0.92, r * 0.46, sheen(F, x, y - r * 1.2, x, y - r * 0.74, [[0, '#ffffff'], [1, '#989ca3']]), { r: r * 0.2 });
    F.line(x - r * 0.28, y - r * 0.97, x + r * 0.28, y - r * 0.97, '#70747b', 1);
    fixing(F, x, y, r);
  };
  // and the male (output) ones, bright shells with gold pins
  const socketOut = (F, x, y, r) => {
    F.circle(x, y + 2, r * 1.05, 'rgba(0,0,0,0.55)');
    F.circle(x, y, r, sheen(F, x - r, y - r, x + r, y + r, [[0, '#c3c7ce'], [0.5, '#5a5e65'], [1, '#26282c']]));
    F.circle(x, y, r * 0.83, '#18191c');
    F.circle(x, y, r * 0.66, '#040405', { stroke: '#3b3e44', sw: 1.2 });
    F.rect(x - r * 0.11, y - r * 0.68, r * 0.22, r * 0.17, '#8d9198');
    [[-0.28, -0.1], [0.28, -0.1], [0, 0.32]].forEach(([dx, dy]) => F.circle(x + dx * r, y + dy * r, r * 0.11, '#e2c46e'));
    fixing(F, x, y, r);
  };
  // the white rule under each row, turned up at the left (both ends on a CDM)
  const bracket = (F, x1, x2, y, both) => {
    const low = y + 37;
    F.line(x1, y + 8, x1, low - 6, RULE, 1.5); F.line(x1, low - 6, x1 + 6, low, RULE, 1.5);
    F.line(x1 + 6, low, both ? x2 - 6 : x2, low, RULE, 1.5);
    if (both) { F.line(x2 - 6, low, x2, low - 6, RULE, 1.5); F.line(x2, low - 6, x2, y + 8, RULE, 1.5); }
  };
  // an empty option card slot: a blank plate on thumbscrews
  const blank = (F, x, y, w, h) => {
    F.rect(x, y, w, h, sheen(F, x, y, x, y + h, [[0, '#2b2d31'], [1, '#1f2024']]), { r: 4, stroke: 'rgba(0,0,0,0.7)', sw: 2 });
    F.line(x + 3, y + 1.6, x + w - 3, y + 1.6, 'rgba(255,255,255,0.17)', 1.4);
    [x + 13, x + w - 13].forEach((sx) => { thumbscrew(F, sx, y + h * 0.15 + 1, 9); thumbscrew(F, sx, y + h * 0.54 + 1, 9); });
  };
  const rj = (F, x, y) => {
    F.rect(x - 19, y - 15, 38, 30, '#8a8e95', { r: 2 });
    F.rect(x - 16, y - 12, 32, 24, '#050506');
    F.rect(x - 11, y + 6, 22, 5, '#c9a54a');
    F.led(x + 13, y - 9, '#e8c33a', 2.4);
  };
  // a round locking Ethernet socket with its silver ring and latch
  const port = (F, x, y, r = 26) => {
    F.circle(x, y + 2, r * 1.04, 'rgba(0,0,0,0.5)');
    F.circle(x, y, r, sheen(F, x - r, y - r, x + r, y + r, [[0, '#eef0f3'], [0.5, '#8f939a'], [1, '#565a61']]));
    F.circle(x, y, r * 0.8, '#0d0e10');
    F.rect(x - r * 0.4, y - r * 0.36, r * 0.8, r * 0.68, '#020203', { stroke: '#3f4249', sw: 1 });
    F.rect(x - r * 0.26, y - r * 0.3, r * 0.52, r * 0.11, '#c9a54a');
    F.rect(x - r * 0.38, y - r * 1.26, r * 0.76, r * 0.38, sheen(F, x, y - r * 1.26, x, y - r * 0.88, [[0, '#ffffff'], [1, '#8f939a']]), { r: 3 });
  };
  // a DM's deep black sides, each with its bright aluminium strip
  const dmSides = (F) => {
    [30, 1124].forEach((x) => F.rect(x, 0, 46, F.H, sheen(F, x, 0, x + 46, 0, [[0, '#26272b'], [0.5, '#0a0b0d'], [1, '#202125']])));
    [40, 1153].forEach((x) => F.rect(x, 3, 7, F.H - 6, sheen(F, x, 0, x + 7, 0, [[0, '#6d7178'], [0.4, '#ffffff'], [1, '#80848b']]), { r: 3 }));
  };
  const badge = (F, name, x, y, size, sub) => {
    F.text(name, x, y, size, WHITE, { max: 200 });
    F.rect(x - size * 1.7, y + size * 0.68, size * 3.4, 5.5, '#c22a2e');
    if (sub) silk(F, 'MIXRACK', x, y + size * 0.68 + 19, 8);
  };
  // word clock in and out, then the phones level and its two jacks
  const clockPhones = (F, wx, px, y) => {
    outline(F, wx, y, 97, 64); silk(F, 'Word Clock', wx + 48, y + 9, 7);
    silk(F, 'In', wx + 25, y + 21, 6); silk(F, 'Out', wx + 73, y + 21, 6);
    bnc(F, wx + 25, y + 43, 16); bnc(F, wx + 73, y + 43, 16);
    outline(F, px, y, 144, 64); silk(F, 'Phones', px + 72, y + 9, 7);
    F.knob(px + 25, y + 39, 15, 'black', { a: -40, scale: false });
    silk(F, 'PAFL', px + 68, y + 30, 6); F.jack(px + 68, y + 48, 7); F.jack(px + 115, y + 39, 17);
  };
  // network, the two links to the desk on their silver plate, four DX and ME
  const linkRow = (F, cy) => {
    rj(F, 553, cy - 16); rj(F, 553, cy + 18);
    silk(F, 'Network', 553, cy - 42, 6.5); silk(F, 'Network', 553, cy + 45, 6.5);
    [584, 757, 1046].forEach((x) => F.line(x, cy - 48, x, cy + 50, RULE, 1.3));
    F.rect(592, cy - 50, 157, 101, sheen(F, 592, cy - 50, 592, cy + 51, [[0, '#e4e6e9'], [1, '#bcc0c6']]), { r: 7 });
    [[601, cy - 40], [740, cy - 40], [601, cy + 41], [740, cy + 41]].forEach(([x, y]) => screw(F, x, y, 4.5));
    F.text('gigaACE A', 633, cy - 40, 6, '#17181b'); F.text('gigaACE B', 709, cy - 40, 6, '#17181b');
    port(F, 633, cy + 7); port(F, 709, cy + 7);
    [['DX1', 796], ['DX2', 866], ['DX3', 936], ['DX4', 1006], ['ME', 1093]].forEach(([t, x]) => {
      silk(F, t, x, cy - 43, 7);
      port(F, x, cy + 7);
      F.led(x - 29, cy + 34, '#2fe05a', 3); silk(F, 'Lnk', x - 28, cy + 46, 4.6);
    });
  };
  // one of the two supplies: switch, mains inlet, small print and caution label
  const supply = (F, x, y, w, h) => {
    F.rect(x, y, w, h, sheen(F, x, y, x, y + h, [[0, '#202226'], [1, '#121316']]), { r: 5, stroke: '#41444a', sw: 1.5 });
    [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]].forEach(([dx, dy]) => thumbscrew(F, x + dx, y + dy, 9.5));
    smallPrint(F, x + 14, y + 40, 82, 10, 8.4);
    silk(F, 'MPS16', x + 48, y + h - 14, 8.5);
    F.circle(x + 114, y + 56, 12, '#08090b', { stroke: '#6b6f76', sw: 1.6 });
    F.rect(x + 110, y + 40, 8, 17, '#33363c', { r: 3 });
    F.rect(x + 141, y + 18, 146, 68, '#050607', { r: 10, stroke: '#60646b', sw: 1.8 });
    screw(F, x + 151, y + 52, 4.5); screw(F, x + 277, y + 52, 4.5);
    F.rocker(x + 188, y + 52, 32, 46, '#17181a'); iec(F, x + 238, y + 52, false);
    silk(F, '100-240V~ 50-60Hz', x + 214, y + 96, 5);
    F.rect(x + 160, y + h - 52, 108, 28, '#e9ebee', { r: 2 });
    F.text('CAUTION', x + 214, y + h - 44, 6, '#111214'); F.text('▲', x + 172, y + h - 37, 10, '#111214'); F.text('▲', x + 256, y + h - 37, 10, '#111214');
    F.rect(x + 184, y + h - 34, 60, 2.4, '#3a3c40');
    [0, 1, 2].forEach((i) => F.circle(x + w - 13, y + 50 + i * 26, 6, null, { stroke: RULE, sw: 1.2 }));
  };

  const dm = (name, rows) => (F) => {
    const H = F.H, r = 25;
    F.panel('#141518', { finish: 'satin' });
    dmSides(F);
    F.ears([], { line: false });
    // eight ins and four outs to a row
    const last = H - 462;
    for (let k = 0; k < rows; k++) {
      const y = last - (rows - 1 - k) * 73;
      bracket(F, 66, 778, y); bracket(F, 790, 1118, y);
      for (let i = 0; i < 8; i++) {
        const x = 126 + i * 87;
        socketIn(F, x, y, r);
        F.rect(x - 35, y + 19, 10, 6, '#e3382f');
        if (!k) silk(F, 'Input', x + 33, y - 33, 6.5);
        silk(F, String(k * 8 + i + 1), x + 31, y - 21, 8);
      }
      for (let j = 0; j < 4; j++) {
        const x = 828 + j * 86;
        socketOut(F, x, y, r);
        if (!k) silk(F, 'Out', x + 30, y - 33, 6.5);
        silk(F, String(k * 4 + j + 1), x + 31, y - 21, 8);
      }
    }
    // the same lower half on every DM: three card slots, then the engine's sockets and both supplies
    const T = H - 405;
    for (let i = 0; i < 3; i++) {
      const y = T + 6 + i * 123;
      silk(F, 'I/O Port ' + (i + 1), 288, y - 6, 7);
      blank(F, 91, y, 394, 108);
    }
    badge(F, name, 646, T + 33, 40);
    ['Reset', 'Network', 'Settings'].forEach((t, i) => silk(F, t, 826, T + 8 + i * 9.5, 5.6));
    F.circle(853, T + 28, 3.6, '#050506', { stroke: '#8a8e95', sw: 1.3 });
    silk(F, 'Audio Sync', 826, T + 46, 5); F.led(856, T + 46, '#e8c33a', 3.6);
    clockPhones(F, 869, 976, T - 4);
    linkRow(F, T + 122);
    silk(F, 'Power 1', 648, T + 187, 7.5); silk(F, 'Power 2', 963, T + 187, 7.5);
    supply(F, 492, T + 196, 313, 165); supply(F, 807, T + 196, 313, 165);
  };

  const cdm = (name, rows) => (F) => {
    const H = F.H, r = 26.5;
    F.panel('#151619', { finish: 'satin' });
    // plain ears, flush with the face
    [66, 1134].forEach((x) => { F.line(x, 0, x, H, 'rgba(0,0,0,0.75)', 3); F.line(x + 2.4, 0, x + 2.4, H, 'rgba(255,255,255,0.13)', 1.2); });
    F.ears([], { line: false });
    const last = H - 196, first = last - (rows - 1) * 90;
    for (let k = 0; k < rows; k++) {
      const y = first + k * 90;
      bracket(F, 84, 627, y, true); bracket(F, 639, 914, y, true);
      for (let i = 0; i < 8; i++) {
        const x = 120 + i * 67;
        socketIn(F, x, y, r);
        F.rect(x - 32, y + 23, 9, 6, '#e3382f');
        if (!k) silk(F, 'Input', x + 24, y - 40, 6.5);
        silk(F, String(k * 8 + i + 1), x + 28, y - 27, 8);
      }
      for (let j = 0; j < 4; j++) {
        const x = 675 + j * 67;
        socketOut(F, x, y, r);
        if (!k) silk(F, 'Out', x + 24, y - 40, 6.5);
        silk(F, String(k * 4 + j + 1), x + 28, y - 27, 8);
      }
    }
    // down the right: phones, the model, the warnings and the mains
    outline(F, 957, first - 21, 118, 62); silk(F, 'Phones', 1016, first - 13, 7);
    F.knob(980, first + 14, 15, 'black', { a: -40, scale: false }); silk(F, 'PAFL', 1013, first + 28, 6);
    F.jack(1048, first + 13, 15);
    badge(F, name, 1020, first + 84, 30, true);
    outline(F, 927, H - 316, 189, 90, 10); smallPrint(F, 937, H - 306, 78, 9); smallPrint(F, 1028, H - 306, 78, 9);
    F.rect(927, H - 219, 102, 26, '#e9ebee', { r: 2 });
    F.text('CAUTION', 978, H - 212, 6, '#111214'); F.text('▲', 940, H - 205, 11, '#111214'); F.text('▲', 1016, H - 205, 11, '#111214');
    [942, 972, 1002].forEach((x) => F.circle(x, H - 171, 10, null, { stroke: RULE, sw: 1.4 }));
    silk(F, 'CE', 942, H - 146, 8);
    F.rect(1039, H - 202, 79, 146, '#202226', { r: 11, stroke: '#60646b', sw: 1.6 });
    screw(F, 1079, H - 192, 5); screw(F, 1079, H - 66, 5);
    F.rocker(1079, H - 169, 40, 30, '#17181a');
    F.rect(1052, H - 148, 54, 18, '#0a0b0d', { r: 3, stroke: '#4a4d53', sw: 1 });
    iec(F, 1079, H - 99, false);
    silk(F, 'AC MAINS IN', 1079, H - 43, 6); silk(F, '100-240V~ 50/60Hz', 1079, H - 31, 4.8);
    // along the bottom: one card, the network, the desk link, DX, ME and word clock
    silk(F, 'I/O Port 1', 290, H - 138, 7);
    blank(F, 93, H - 125, 399, 113);
    rj(F, 566, H - 78); rj(F, 566, H - 44);
    silk(F, 'Network', 566, H - 108, 6.5); silk(F, 'Network', 566, H - 17, 6.5);
    ['Reset', 'Network', 'Settings'].forEach((t, i) => silk(F, t, 610, H - 72 + i * 9.5, 5.4));
    F.circle(610, H - 34, 3.6, '#050506', { stroke: '#8a8e95', sw: 1.3 });
    F.rect(633, H - 118, 77, 108, '#050506', { r: 9, stroke: '#3a3d43', sw: 1.4 });
    silk(F, 'gigaACE', 671, H - 108, 6.4); port(F, 671, H - 55, 27);
    screw(F, 643, H - 88, 4); screw(F, 700, H - 22, 4);
    [716, 856].forEach((x) => F.line(x, H - 116, x, H - 12, RULE, 1.3));
    [['DX1', 750], ['DX3', 820], ['ME', 894]].forEach(([t, x]) => {
      silk(F, t, x, H - 108, 7);
      port(F, x, H - 56, 26);
      F.led(x - 29, H - 26, '#2fe05a', 3); silk(F, 'Lnk', x - 28, H - 14, 4.6);
    });
    silk(F, 'Word Clock', 960, H - 76, 6.4); bnc(F, 978, H - 46, 17);
    F.led(937, H - 28, '#2fe05a', 3); F.led(951, H - 28, '#2fe05a', 3);
    [['#3a9cff', 1004], ['#2fe05a', 1018], ['#2fe05a', 1031]].forEach(([c, x]) => F.led(x, H - 26, c, 3.4));
    F.rect(819, H - 144, 72, 15, '#08090b', { r: 2, stroke: RULE, sw: 1 });
  };
  add('io-dm32', IO, 'DM32 MixRack (32 in, 16 out)', 7, dm('DM32', 4), engine('allen heath dlive dm32 mix rack stage box'));
  add('io-dm48', IO, 'DM48 MixRack (48 in, 24 out)', 8, dm('DM48', 6), engine('allen heath dlive dm48 mix rack stage box'));
  add('io-dm64', IO, 'DM64 MixRack (64 in, 32 out)', 10, dm('DM64', 8), engine('allen heath dlive dm64 mix rack stage box'));
  add('io-cdm32', IO, 'CDM32 MixRack (32 in, 16 out)', 5, cdm('CDM32', 4), engine('allen heath dlive cdm32 mix rack compact stage box'));
  add('io-cdm48', IO, 'CDM48 MixRack (48 in, 24 out)', 7, cdm('CDM48', 6), engine('allen heath dlive cdm48 mix rack compact stage box'));
  add('io-cdm64', IO, 'CDM64 MixRack (64 in, 32 out)', 8, cdm('CDM64', 8), engine('allen heath dlive cdm64 mix rack compact stage box'));

  add('io-dm0', IO, 'DM0 MixRack (engine, I/O cards only)', 4, (F) => {
    F.panel('#141518', { finish: 'satin' });
    dmSides(F);
    F.ears([], { line: false });
    for (let i = 0; i < 3; i++) {
      const y = 43 + i * 124;
      silk(F, 'I/O Port ' + (i + 1), 296, y - 6, 7);
      blank(F, 99, y, 393, 112);
    }
    badge(F, 'DM0', 612, 80, 40, true);
    outline(F, 744, 60, 193, 122, 10); smallPrint(F, 754, 72, 80, 12); smallPrint(F, 846, 72, 80, 12);
    // two switched inlets, one above the other
    [27, 109].forEach((y, i) => {
      silk(F, 'Power ' + (i + 1), 1012, y - 6, 6.5);
      F.rect(955, y, 115, 68, '#050607', { r: 8, stroke: '#60646b', sw: 1.6 });
      screw(F, 945, y + 34, 5); screw(F, 1083, y + 34, 5);
      F.rocker(976, y + 36, 22, 46, '#17181a');
      F.rect(993, y + 9, 28, 50, '#141519', { r: 3, stroke: '#3a3d43', sw: 1 });
      F.rect(1026, y + 11, 38, 46, '#1d1e22', { r: 7 });
      [[-9, 4], [9, 4], [0, -9]].forEach(([dx, dy]) => F.rect(1043 + dx, y + 34 + dy - 6, 4.4, 11, '#c9ccd1'));
    });
    silk(F, 'AC MAINS IN  100-240V~', 1012, 189, 5.4);
    F.rect(1004, 199, 102, 26, '#e9ebee', { r: 2 });
    F.text('CAUTION', 1055, 206, 6, '#111214'); F.text('▲', 1017, 213, 11, '#111214'); F.text('▲', 1093, 213, 11, '#111214');
    [1031, 1071].forEach((x) => F.circle(x, 256, 9, null, { stroke: RULE, sw: 1.4 }));
    silk(F, 'CE', 1071, 280, 8);
    ['Reset', 'Network', 'Settings'].forEach((t, i) => silk(F, t, 704, 213 + i * 9.5, 5.6));
    outline(F, 655, 243, 64, 21); silk(F, 'Ready', 678, 254, 6); F.led(707, 254, '#2fe05a', 3.6);
    outline(F, 723, 199, 19, 64, 6); F.led(732, 251, '#e8c33a', 3.6);
    clockPhones(F, 747, 848, 199);
    F.rect(756, 297, 80, 14, '#e9ebee', { r: 2 });
    linkRow(F, 369);
  }, engine('allen heath dlive dm0 mix rack engine'));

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
  }, onFace('allen heath dx168 ab168 stage box expander dlive sq'));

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
  }, onFace('allen heath dx32 expander dlive modular'));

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
  }, onFace('allen heath gx4816 stage box sq qu dlive'));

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
  }, onFace('allen heath ar2412 audio rack stage box qu sq'));

  add('io-ar84', IO, 'AR84 audio rack (8 in, 4 out)', 1, (F) => {
    face(F, '#141518');
    F.text('AR84', 128, 16, 9, WHITE);
    for (let i = 0; i < 8; i++) { const x = 130 + i * 72; xf(F, x, 62, 24); F.text(String(i + 1), x + 34, 96, 8, FAINT); }
    for (let j = 0; j < 4; j++) { const x = 760 + j * 76; xm(F, x, 62, 24); F.text(String(j + 1), x + 34, 96, 8, FAINT); }
    ethercon(F, 1096, 56, 22); label(F, 'EXPANDER', 1096, 98, FAINT, 6);
  }, onFace('allen heath ar84 audio rack expander stage box'));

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
  }, onFace('yamaha rio3224 d2 d3 stage box dante io rack rivage cl ql dm7'));

  add('io-rio1608', IO, 'Rio1608-D2 I/O rack (16 in, 8 out)', 3, (F) => {
    rioFrame(F, F.H);
    [132, 254].forEach((y, k) => INS.forEach((x, i) => { yamIn(F, x, y, k * 8 + i + 1); xf(F, x, y, 23); }));
    yamTop(F, 0, 86);
    F.text('Rio1608-D2', 1018, 36, 14, WHITE); label(F, 'I/O RACK', 912, 36, FAINT, 6.5);
    F.rect(598, 176, 516, 140, '#2d2f35', { r: 8 });
    label(F, 'OUTPUT +4dBu', 852, 186, WHITE, 8);
    OUTS.forEach((x, i) => { label(F, String(i + 1), x, 208, WHITE, 9); F.led(x, 222, '#2fe05a', 2.6); xm(F, x, 264, 23); });
  }, onFace('yamaha rio1608 d2 d3 stage box dante io rack'));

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
  }, onFace('yamaha tio1608 d2 stage box dante io rack tf dm3'));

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
  add('io-ri8', IO, 'Ri8-D input rack (8 in)', 1, yam8('Ri8-D', true), onFace('yamaha ri8 d stage box dante input'));
  add('io-ro8', IO, 'Ro8-D output rack (8 out)', 1, yam8('Ro8-D', false), onFace('yamaha ro8 d dante output rack'));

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
  add('io-dl32', IO, 'DL32 stage box (32 in, 16 out)', 3, box32('DL32', '#131416', 'AES50 SYNC'), onFace('midas dl32 stage box aes50 pro m32'));
  add('io-dl16', IO, 'DL16 stage box (16 in, 8 out)', 2, box16('DL16', '#131416', 'STAGE BOX'), onFace('midas dl16 stage box aes50 m32'));
  add('io-s32', IO, 'S32 stage box (32 in, 16 out)', 3, box32('S32', '#4a4c51', 'AES50 SYNC'), onFace('behringer s32 stage box aes50 x32 wing'));
  add('io-s16', IO, 'S16 stage box (16 in, 8 out)', 2, box16('S16', '#55575c', 'STAGE BOX'), onFace('behringer s16 stage box aes50 x32 wing'));
  add('io-mini32', IO, 'Mini Stagebox 32 (32 in, 16 out)', 3, box32('MSB 32', '#272d3a', 'MINI STAGEBOX'), onFace('soundcraft mini stagebox 32 vi si madi'));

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
  add('io-stage16', IO, 'Stage 16 I/O rack (16 in, 8 out)', 4, stageRack('Stage 16', 2, 1, 0), onFace('avid venue s6l stage 16 io rack'));
  add('io-stage32', IO, 'Stage 32 I/O rack (24 in, 8 out)', 5, stageRack('Stage 32', 3, 1, 0), onFace('avid venue s6l stage 32 io rack profile'));
  add('io-stage48', IO, 'Stage 48 I/O rack (48 in, 24 out)', 8, stageRack('Stage 48', 6, 3, 0), onFace('avid venue s6l stage 48 io rack'));
  add('io-stage64', IO, 'Stage 64 I/O rack (48 in, 8 out)', 10, stageRack('Stage 64', 6, 1, 2), onFace('avid venue s6l stage 64 io rack'));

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
  }, onFace('xlr splitter split snake transformer 3 way foh monitor'));

  add('split-6u', SPL, 'XLR split 24 way, 3 way', 6, (F) => {
    face(F, '#1a1b20');
    F.text('24 WAY MIC SPLIT  ·  1 INTO 3', 600, 30, 12, WHITE);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) splitIn(F, 164 + i * 128, 92 + k * 96, k * 8 + i + 1);
    F.line(84, 356, 1116, 356, 'rgba(255,255,255,0.35)', 1.4);
    label(F, 'DIRECT OUT  (FOH)', 600, 374, WHITE, 8);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { const x = 164 + i * 128, y = 426 + k * 84; xm(F, x, y, 23); label(F, String(k * 8 + i + 1), x - 33, y + 24, FAINT, 7); }
    label(F, 'ISO SPLITS TO MONITORS AND RECORD ON REAR MULTIPINS', 600, 648, FAINT, 6.5);
  }, onFace('xlr splitter split snake transformer 24 way foh monitor'));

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
  }, onFace('xlr splitter split snake transformer 48 way 12u foh monitor veam lk'));

  add('lk-5', SPL, 'LK 5 way multipin inputs (60 ch)', 2, (F) => {
    face(F, '#121316');
    for (let i = 0; i < 5; i++) {
      const x = 176 + i * 212;
      multipin(F, x, 122, 64);
      F.rect(x - 58, 16, 116, 26, '#e8e8e2', { r: 3 });
      F.text('CH ' + (i * 12 + 1) + '-' + (i * 12 + 12), x, 29, 11, '#141518');
    }
    F.text('IN', 70, 122, 14, WHITE);
  }, onFace('veam lk multipin 37 54 85 tails input panel'));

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
