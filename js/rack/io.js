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
  // the SD, Nano and MiNi racks also go in by their plain side (Mike, 28 Dec)
  const sdEnds = (find) => ({ ...engine(find), ends: ['Input side', 'Non-input side'] });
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

  /* ------------------------------------------------------ option cards */

  // What can go in a slot of the SD-range racks, following the maker's card
  // list and slot rules. 8 channels each way; Aviom takes two slots.
  const CARDS = {
    m: { name: 'Mic/line in (8)', short: 'mic/line in', label: 'SD ADC I/P', ins: 8, dir: 'in' },
    p: { name: '32-bit mic pre (8 in)', short: '32-bit mic pre', label: 'SD MIC PREAMP', ins: 8, dir: 'in', blue: true },
    d: { name: 'Line out (8)', short: 'line out', label: 'SD DAC O/P', outs: 8, dir: 'out' },
    q: { name: '32-bit line out (8)', short: '32-bit line out', label: 'SD 32 BIT DAC', outs: 8, dir: 'out', blue: true },
    ai: { name: 'AES in, XLR (8)', short: 'AES in', label: 'SD AES I', ins: 8, dir: 'in' },
    ao: { name: 'AES out, XLR (8)', short: 'AES out', label: 'SD AES O', outs: 8, dir: 'out' },
    ax: { name: 'AES in/out, XLR (8+8)', short: 'AES I/O', label: 'SD AES I/O', ins: 8, outs: 8, dir: 'io' },
    as: { name: 'AES in/out with rate converters (8+8)', short: 'AES I/O with SRC', label: 'SD AES I/O', ins: 8, outs: 8, dir: 'io' },
    ab: { name: 'AES in/out, BNC (8+8)', short: 'AES I/O BNC', label: 'SD AES I/O', ins: 8, outs: 8, dir: 'io' },
    a4: { name: 'AES42 digital mic in (8)', short: 'AES42 mic in', label: 'SD AES 42 I/P', ins: 8, dir: 'in' },
    dn: { name: 'Dante in/out (8+8)', short: 'Dante I/O', label: 'SD DANTE-8', ins: 8, outs: 8, dir: 'io' },
    ad: { name: 'ADAT in/out (8+8)', short: 'ADAT I/O', label: 'SD ADAT', ins: 8, outs: 8, dir: 'io' },
    hd: { name: 'HD-SDI in/out (8+8)', short: 'HD-SDI I/O', label: 'SD EM/DE-EM', ins: 8, outs: 8, dir: 'io' },
    av: { name: 'Aviom out (16, two slots)', short: 'Aviom out', label: 'SD AVIOM', outs: 16, dir: 'out', wide: 2 },
    '-': { name: 'Empty (blanking plate)', short: 'blank', dir: 'none' },
  };

  // an RJ45 in its square metal housing, and a Toslink socket
  const netJack = (F, x, y, s = 1) => {
    F.rect(x - 17 * s, y - 19 * s, 34 * s, 38 * s, '#c7cad0', { r: 3 * s, stroke: '#55585e', sw: 1 });
    F.rect(x - 12 * s, y - 12 * s, 24 * s, 22 * s, '#060607');
    F.rect(x - 8 * s, y + 3 * s, 16 * s, 5 * s, '#c9a54a');
  };
  const toslink = (F, x, y, open) => {
    F.rect(x - 13, y - 13, 26, 26, '#08080a', { r: 3, stroke: '#5c6066', sw: 1.2 });
    F.rect(x - 7, y - 7, 14, 14, open ? '#b9bdc3' : '#1d1e22', { r: 2 });
    pan(F, x + 24, y, 4);
  };

  // One card in its slot, drawn along the slot: down it in the SD-Rack and D2,
  // across it in the MiNi, Nano and D-Rack (their cards lie on their sides).
  // o: vert, r (XLR radius), pos (where the eight connectors sit, along the card)
  const paintCard = (F, code, x, y, w, h, o = {}) => {
    const C = CARDS[code] || CARDS['-'];
    const v = o.vert !== false;
    const L = v ? h : w, T = v ? w : h;
    const r = o.r || Math.min(26, T * 0.32);
    const at = (s, t = 0) => (v ? [x + w / 2 + t, y + s] : [x + s, y + h / 2 + t]);
    const s0 = v ? 0.12 : 0.14, step = v ? 0.102 : 0.099;
    const P = (i) => (o.pos ? o.pos[0] + i * (o.pos[1] - o.pos[0]) : L * (s0 + i * step));
    card(F, x, y, w, h, C.blue ? '#2f3192' : code === '-' ? '#17181c' : '#1a1b1f');
    F.line(x + 1.5, y + 1.6, x + w - 1.5, y + 1.6, 'rgba(255,255,255,0.18)', 1.2);
    const kr = Math.min(17, T * (v ? 0.22 : 0.19));
    knurl(F, ...at(Math.max(16, kr + 1)), kr);
    knurl(F, ...at(L - Math.max(18, kr + 3)), kr);
    if (code === '-') {
      if (v) F.line(x + 8, y + 46, x + 8, y + h - 46, 'rgba(0,0,0,0.55)', 3);
      return;
    }
    const text = (s, str, t = 0, size = 6.6, max) => { const [a, b] = at(s, t); F.text(str, a, b, size, WHITE, max ? { max } : undefined); };
    const along = (s, str, size = 5.8, t = 0) => { const [a, b] = at(s, t); vtext(F, str, a, b, size, WHITE); };
    // the model name at both ends
    const head = o.head || (v ? L * 0.056 : L * 0.066);
    if (v) {
      if (C.blue) { text(head, '32', -18, 16); text(head + 4, 'bit', 6, 8); } else { text(head - 4, C.label, 0, 6.4, T - 6); text(head + 8, 'MODULE', 0, 6.4, T - 6); }
      const [a, b] = at(head + 18); F.line(a - T / 2 + 6, b, a + T / 2 - 6, b, 'rgba(238,240,238,0.7)', 1.2);
      text(L * 0.93, C.label, 0, 6.2, T - 6); text(L * 0.945, 'MODULE', 0, 6, T - 6);
    } else {
      along(head - 6, C.label, 5.6); along(head + 6, code === 'p' ? '32 bit MODULE' : 'MODULE', 5.6);
    }
    const number = (i, n) => (v ? text(P(i) - 16, String(n), -T / 2 + 9, 9.5) : text(P(i) - r - 2, String(n), T * 0.36, 8));
    const divider = (i) => {
      if (v) { const [a, b] = at(P(i) + (P(1) - P(0)) / 2); F.line(a - T / 2 + 6, b, a + T / 2 - 6, b, 'rgba(238,240,238,0.6)', 1.1); } else { const [a] = at(P(i) + (P(1) - P(0)) / 2); F.line(a, y + 6, a, y + h - 6, 'rgba(238,240,238,0.5)', 1); }
    };
    const xlrAt = (i, female) => {
      const [a, b] = at(P(i), v ? 3 : 0);
      (female ? jackF : jackM)(F, a, b, r, v && female);
      if (female && !v) F.rect(a - r - 14, b - 12, 9, 24, '#d6d9de', { r: 3 });
    };
    const bncAt2 = (i) => { const [a, b] = at(P(i), v ? 3 : 0); bncAt(F, a, b, Math.min(19, r * 0.8)); };
    const gtSplit = () => {
      if (v) {
        F.led(...at(L * 0.872, 0), '#ff3b30', 3.6); text(L * 0.872, 'GT', -18, 5.4);
        F.led(...at(L * 0.891, 0), '#b8e02f', 3.6); text(L * 0.891, 'SPLIT', 18, 5.4, 34);
      } else {
        const [a] = at(L * 0.93);
        F.led(a, y + h * 0.6, '#ff3b30', 3); F.led(a, y + h * 0.8, '#2fe05a', 3); along(L * 0.947, 'SPLIT', 4.6, T * 0.12);
      }
    };
    if (code === 'm' || code === 'p' || code === 'd' || code === 'q') {
      const fem = code === 'm' || code === 'p';
      for (let i = 0; i < 8; i++) {
        xlrAt(i, fem);
        number(i, i + 1);
        if (i < 7) divider(i);
        if (!fem) continue;
        if (v) {
          F.led(...at(P(i) + 27, -T / 2 + 14), '#ffd21f', 3.4); text(P(i) + 26, '48', -T / 2 + 7, 4.4);
          F.led(...at(P(i) + 37, -T / 2 + 14), '#2fe05a', 3.4);
        } else F.led(...at(P(i) + r + 8, T * 0.22), '#ffd21f', 2.8);
      }
      if (fem) { if (v) text(L * 0.89, 'SIGNAL', 0, 5.4); else along(L * 0.93, 'SIGNAL', 4.8); } else gtSplit();
    } else if (code === 'ai' || code === 'ao' || code === 'a4') {
      const fem = code !== 'ao';
      [0, 1, 2, 3].forEach((j) => {
        const i = code === 'ao' ? 2 * j + 1 : 2 * j, t = code === 'ao' ? 2 * j : 2 * j + 1;
        xlrAt(i, fem);
        if (v) {
          text(P(i) - r - 4, fem ? 'IN' : 'OUT', T * 0.3, 7.6);
          if (code === 'a4') { text(P(t) - 13, `${2 * j + 1} & ${2 * j + 2}`, 0, 7); text(P(t), 'STEREO', 0, 7); text(P(t) + 13, `${2 * j + 1} MONO`, 0, 7); } else text(P(t), `${2 * j + 1}-${2 * j + 2}`, -T * 0.26, 8.4);
          if (j < 3) divider(Math.max(i, t));
        } else {
          text(P(i) - r - 8, `${2 * j + 1}-${2 * j + 2}`, T * 0.36, 6.6);
          text(P(t), code === 'a4' ? 'STEREO' : fem ? 'IN' : 'OUT', 0, 7);
        }
      });
      if (code === 'ao') gtSplit();
      else if (v) text(L * 0.89, code === 'a4' ? 'SPLIT' : '', 0, 5.4);
    } else if (code === 'ax' || code === 'as' || code === 'ab') {
      for (let i = 0; i < 8; i++) {
        const isIn = i % 2 === 0;
        if (code === 'ab') bncAt2(i); else xlrAt(i, isIn);
        if (v) text(P(i) - r - 3, isIn ? 'IN' : 'OUT', T * 0.3, 7.4);
        else text(P(i) - r - 6, isIn ? 'IN' : 'OUT', -T * 0.38, 5.4);
        if (isIn) { if (v) text(P(i) + (P(1) - P(0)) / 2, `${i + 1}-${i + 2}`, -T * 0.28, 7.6); else text(P(i) + (P(1) - P(0)) / 2, `${i + 1}-${i + 2}`, T * 0.38, 6.4); } else if (i < 7) divider(i);
      }
      gtSplit();
    } else if (code === 'dn') {
      const port2 = (i, name) => {
        text(P(i) - 34, name, 0, 7.4, T - 4);
        F.led(...at(P(i) - 27, v ? -T * 0.25 : -T * 0.3), '#2fe05a', 3); text(P(i) - 27, 'LINK/ACT', v ? T * 0.1 : 0, 4.2, T * 0.6);
        if (v) { F.led(...at(P(i) - 18, -T * 0.25), '#ff9f2e', 3); text(P(i) - 18, 'GIGABIT', T * 0.1, 4.2, T * 0.6); }
        netJack(F, ...at(P(i) + (v ? 6 : 0), 0), v ? 1 : 0.9);
      };
      if (v) { [0.6, 1.9].forEach((i) => { pan(F, ...at(P(i), -T * 0.2), 5); pan(F, ...at(P(i), T * 0.2), 5); }); port2(3.6, 'PRIMARY'); port2(5.0, 'SECONDARY'); text(P(6.1), 'SYNC OUT', 0, 6.4, T - 4); bncAt(F, ...at(P(6.7), 0), 16); } else {
        [2.2, 3.8].forEach((i, n) => { text(P(i) - 44, n ? 'SEC' : 'PRI', 0, 6.4); F.led(...at(P(i) - 44, T * 0.22), '#2fe05a', 3); netJack(F, ...at(P(i), 0), 0.9); });
        text(P(5.2), 'SYNC OUT', -T * 0.34, 5.4); bncAt(F, ...at(P(5.2), T * 0.08), 15);
      }
    } else if (code === 'ad') {
      [0.8, 1.9, 3.1].forEach((i) => pan(F, ...at(P(i), v ? T * 0.2 : -T * 0.3), 5));
      text(P(5.2) - 24, 'OUT', v ? -T * 0.12 : -T * 0.3, 7); toslink(F, ...at(P(5.2), v ? -6 : 0), true);
      text(P(6.4) - 24, 'IN', v ? -T * 0.16 : -T * 0.3, 7); toslink(F, ...at(P(6.4), v ? -6 : 0), false);
      F.led(...at(v ? L * 0.87 : P(7.2), v ? -T * 0.22 : 0), '#ff3b30', 3.4); text(v ? L * 0.87 : P(7.2) + 26, 'RX ERR', v ? 8 : 0, 5.2);
    } else if (code === 'hd') {
      [['RX LOC', '#2fe05a'], ['HD', '#ffffff'], ['SD', '#ffd21f']].forEach(([t, c], n) => {
        if (v) { F.led(...at(P(1.4) + n * 17, -T * 0.2), c, 3); text(P(1.4) + n * 17, t, T * 0.14, 5.2, 34); return; }
        F.led(...at(P(1.3), (n - 1) * T * 0.24), c, 3); text(P(1.3) + 28, t, (n - 1) * T * 0.24, 5.4, 44);
      });
      [['OUT 2', 3.6], ['OUT 1', 4.5], ['IN', 5.4], ['THRU', 6.3]].forEach(([t, i]) => { text(P(i) - 24, t, v ? 0 : -T * 0.02, 6, T - 4); bncAt(F, ...at(P(i) + (v ? 2 : 0), v ? 0 : T * 0.1), v ? 16 : 15); });
      if (v) { text(P(7.1) - 26, 'WORD', 0, 5.6); text(P(7.1) - 17, 'CLK OUT', 0, 5.6); bncAt(F, ...at(P(7.1) + 8, 0), 15); }
    } else if (code === 'av') {
      text(P(2.4), 'OUT 1-16', 0, v ? 9 : 8, T - 6);
      netJack(F, ...at(P(3.6), 0), 1.1);
      text(P(4.5), 'A-NET', 0, 6.4);
      [5.4, 5.8].forEach((i) => F.led(...at(P(i), 0), '#2fe05a', 3.4));
      [0.6, 6.6].forEach((i) => { pan(F, ...at(P(i), -T * 0.3), 5); pan(F, ...at(P(i), T * 0.3), 5); });
    }
  };

  // One rack's card slots and settings. spec: title (name without counts),
  // tail (after the counts), kinds (per slot: in, out, any or exp), def, base
  // fixed channels, opts, draw(cards, opts) -> panel painter, rects (where
  // each slot is on the panel, in its pixels).
  const ALLOW = {
    in: ['m', 'p', 'ai', 'ax', 'as', 'ab', 'a4', 'dn', 'ad', 'hd', '-'],
    out: ['d', 'q', 'ao', 'av', '-'],
    any: ['m', 'p', 'd', 'q', 'ai', 'ao', 'ax', 'as', 'ab', 'a4', 'dn', 'ad', 'hd', 'av', '-'],
    exp: ['d', 'ao', 'av', '-'],
  };
  const cardRack = (spec) => {
    const n = spec.kinds.length;
    const defList = spec.def ? spec.def.split('.') : [];
    const table = spec.cards || CARDS, allow = spec.allow || ALLOW;
    // whether an I/O card opposite takes this output slot (SD-Rack)
    const taken = (cards, i) => !!spec.pairs && i >= n / 2 && (table[cards[i - n / 2]] || {}).dir === 'io';
    // two free slots side by side for a double card (spec.narrow: the D-Rack
    // takes it in its one slot)
    const roomFor = (cards, i) => !!spec.narrow || (i + 1 < n && spec.kinds[i + 1] === spec.kinds[i] && !taken(cards, i) && !taken(cards, i + 1));
    const fix = (cards) => {
      const out = defList.map((d, i) => (cards[i] === undefined ? d : cards[i]));
      for (let i = 0; i < n; i++) {
        const c = out[i];
        if (c === '+') { if (!(i && out[i - 1] === 'av')) out[i] = '-'; continue; }
        if (!allow[spec.kinds[i]].includes(c) || taken(out, i)) out[i] = '-';
        else if (c === 'av' && !spec.narrow) { if (roomFor(out, i)) out[i + 1] = '+'; else out[i] = '-'; }
      }
      return out;
    };
    const optsOf = (o) => Object.fromEntries((spec.opts || []).map((q) => [q.key, q.choices.some(([v]) => v === o[q.key]) ? o[q.key] : q.choices[0][0]]));
    const parse = (ref) => {
      const s = String(ref).split('~')[1] || '';
      const [list, ...rest] = s.split(';');
      const o = Object.fromEntries(rest.map((kv) => kv.split('=')));
      return { cards: fix(list ? list.split('.') : []), opts: optsOf(o) };
    };
    const refOf = (cards, opts) => {
      const c = fix(cards).join('.'), o = optsOf(opts || {});
      const extra = (spec.opts || []).filter((q) => o[q.key] !== q.choices[0][0]).map((q) => `;${q.key}=${o[q.key]}`).join('');
      return c === spec.def && !extra ? spec.id : `${spec.id}~${c}${extra}`;
    };
    const count = (cards, opts) => {
      let ins = spec.ins || 0, outs = spec.outs || 0;
      cards.forEach((c) => { const C = table[c]; if (C) { ins += C.ins || 0; outs += C.outs || 0; } });
      return spec.count ? spec.count(cards, opts, ins, outs) : { ins, outs };
    };
    // the DiGiCo racks name their channel count; a desk engine keeps its name
    const title = (cards, opts) => {
      if (spec.fixedName) return base.name;
      const k = count(cards, opts);
      return `${spec.title} (${k.ins} in, ${k.outs} out${spec.tail || ''})`;
    };
    // "1–7 32-bit mic pre · 8–12 line out · 13–14 AES out"
    const summary = (cards, opts) => {
      const runs = [];
      cards.forEach((c, i) => {
        if (c === '+') { if (runs.length) runs[runs.length - 1].to = i; return; }
        const last = runs[runs.length - 1];
        if (last && last.c === c && c !== 'av') last.to = i;
        else runs.push({ c, from: i, to: i });
      });
      const at = spec.slotLabel || ((i) => i + 1);
      const parts = runs.filter((u) => !(spec.skipBlank && u.c === '-')).map((u) => `${u.from === u.to ? at(u.from) : `${at(u.from)}–${at(u.to)}`}: ${table[u.c].short}`);
      if (spec.slotWord && parts.length) parts[0] = `${spec.slotWord} ${parts[0]}`;
      if (!parts.length && cards.length) parts.push(spec.emptyText || 'all empty');
      (spec.opts || []).forEach((q) => { const v = opts[q.key]; if (v !== q.choices[0][0]) parts.push(q.choices.find(([k]) => k === v)[1]); });
      return parts.join(' · ');
    };
    const cache = new Map();
    const unit = (ref) => {
      let u = cache.get(ref);
      if (!u) {
        const base = SP.rackUnits.byId(spec.id), { cards, opts } = parse(ref);
        u = { ...base, id: ref, name: title(cards, opts), cards: summary(cards, opts), draw: (p) => spec.draw(cards, opts)(SP.rackUnits.frame(p, 1200)) };
        cache.set(ref, u);
      }
      return u;
    };
    const base = SP.rackUnits.byId(spec.id);
    base.config = { id: spec.id, title: spec.title, kinds: spec.kinds, groups: spec.groups, opts: spec.opts || [], rects: spec.rects, allow, cardsList: table, slotLabel: spec.slotLabel, fixedName: !!spec.fixedName, fix, parse, refOf, count, taken, roomFor, unit };
    base.cards = summary(defList, optsOf({}));
  };

  const sdRack = (cards) => (F) => {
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
    // fourteen slots: inputs on the left, outputs on the right
    cards.forEach((c, i) => {
      if (c === '+') return;
      paintCard(F, c, 49 + i * 78.65, 334, c === 'av' ? 155.25 : 76.6, 752, { r: 26 });
    });
  };
  const SD_DEF = 'p.p.p.p.p.p.p.d.d.d.d.d.ao.ao';
  add('io-sdrack', IO, 'SD-Rack I/O (56 in, 56 out)', 10, sdRack(SD_DEF.split('.')), sdEnds('digico sd rack stage rack io optocore madi'));
  cardRack({
    id: 'io-sdrack', title: 'SD-Rack I/O', kinds: [...Array(7).fill('in'), ...Array(7).fill('out')], pairs: true, def: SD_DEF,
    groups: [['Input slots 1–7 (inputs or in/out cards)', 0, 7], ['Output slots 8–14', 7, 14]],
    rects: (i) => [49 + i * 78.65, 334, 76.6, 752], draw: (cards) => sdRack(cards),
  });

  const d2Rack = (cards, opts) => (F) => {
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
      if (opts.link === 'rj') { ethercon(F, 93, y, 18); ethercon(F, 137, y, 18); } else { bncAt(F, 93, y, 20); bncAt(F, 137, y, 20); }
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
        const n = c * 8 + r + 1, aes = c >= 3 && opts.in === '24a';
        // an AES XLR carries two channels, so every other hole is blanked
        if (aes && r % 2) { pan(F, x + 4, y + 4, 7); return; }
        F.text(aes ? `${n}-${n + 1}` : String(n), x - 24, y - 27, aes ? 8.6 : 11, WHITE);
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
    F.text(opts.in === '24a' ? 'AES I/P 25-48' : 'I/P 25-48', 641, 903, 8.4, WHITE);
    F.text('LINE OUT 1-16', 864, 903, 8.4, WHITE);
    F.text('DO NOT RESTRICT AIRFLOW', 596, 924, 8, WHITE);
    // the two output card slots
    cards.forEach((c, i) => {
      if (c === '+') return;
      paintCard(F, c, 954 + i * 102, 46, c === 'av' ? 196 : 94, 934, { r: 23, pos: [112, 204] });
    });
  };
  add('io-d2', IO, 'D2-Rack I/O (48 in, 16 out)', 9, d2Rack(['-', '-'], {}), onFace('digico d2 rack stage rack io'));
  cardRack({
    id: 'io-d2', title: 'D2-Rack I/O', kinds: ['exp', 'exp'], def: '-.-', ins: 48, outs: 16, groups: [['Output card slots', 0, 2]],
    opts: [{ key: 'in', label: 'Inputs', choices: [['', '48 mic inputs'], ['24a', '24 mic + 24 AES inputs']] }, { key: 'link', label: 'MADI ports', choices: [['', 'MADI on BNC'], ['rj', 'MADI on Cat5']] }],
    rects: (i) => [954 + i * 102, 46, 94, 934], draw: (cards, opts) => d2Rack(cards, opts),
  });

  const dRack = (cards, opts) => (F) => {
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
    for (let k = 0; k < (opts.in === '8a' ? 3 : 4); k++) bank(96 + k * 112, k * 8 + 1, true, `MIC LINE IN ${k * 8 + 1}-${k * 8 + 8}`);
    // the last eight inputs can be four AES XLRs instead
    if (opts.in === '8a') {
      xs.forEach((x, i) => {
        if (i % 2) { pan(F, x, 432, 8); return; }
        jackF(F, x, 432, 27);
        F.text(`${25 + i}-${26 + i}`, x + 50, 446, 11, WHITE);
      });
      F.line(xs[0] - 6, 476, 560, 476, WHITE, 1.4); F.line(700, 476, xs[7] + 46, 476, WHITE, 1.4); F.text('AES IN 25-32', 630, 476, 8.4, WHITE);
    }
    const av = cards[0] === 'av';
    if (!av) bank(596, 1, false, 'LINE OUT 1-8');
    else {
      // the Aviom card takes the place of the standard outputs
      card(F, 164, 560, 940, 82, '#1b1c21');
      [173, 1094].forEach((x) => { pan(F, x, 572, 6); pan(F, x, 630, 6); });
      F.text('STANDARD OUTPUTS REPLACED BY THE AVIOM CARD', 634, 601, 8, FAINT);
    }
    // the output card slot
    F.rect(164, 662, 940, 96, '#1b1c21', { r: 4, stroke: 'rgba(255,255,255,0.12)', sw: 1.4 });
    [173, 1094].forEach((x) => { pan(F, x, 672, 6); pan(F, x, 748, 6); });
    if (cards[0] === 'd') bank(696, 9, false, 'LINE OUT 9-16');
    else if (cards[0] === 'ao') {
      [1, 3, 5, 7].forEach((i, j) => { jackM(F, xs[i], 696, 27); F.text(`AES ${j * 2 + 9}-${j * 2 + 10}`, xs[i] - 64, 710, 9, WHITE); });
      F.text('AES OUT 9-16', 634, 740, 8.4, WHITE);
    } else if (av) {
      netJack(F, 600, 708, 1.3);
      F.text('AVIOM OUT 1-16', 720, 710, 11, WHITE); F.text('A-NET', 540, 710, 8.4, WHITE);
    }
    [['LINK OK', 604, '#2fe05a'], ['PSU 1', 650, '#ff3b30'], ['PSU 2', 696, '#ff3b30']].forEach(([t, y, c]) => { F.text(t, 112, y, 7.4, WHITE); F.led(154, y, c, 5); });
  };
  add('io-drack', IO, 'D-Rack I/O (32 in, 16 out)', 7, dRack(['d'], {}), onFace('digico d rack stage box io'));
  cardRack({
    id: 'io-drack', title: 'D-Rack I/O', kinds: ['exp'], def: 'd', ins: 32, outs: 8, narrow: true, groups: [['Output card slot', 0, 1]],
    count: (cards, opts, ins, outs) => ({ ins, outs: cards[0] === 'av' ? 16 : outs }),
    opts: [{ key: 'in', label: 'Inputs', choices: [['', '32 mic inputs'], ['8a', '24 mic + 8 AES inputs']] }],
    rects: () => [164, 662, 940, 96], draw: (cards, opts) => dRack(cards, opts),
  });

  const miniRack = (cards) => (F) => {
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
    // four slots lying on their sides, slot 4 at the top
    for (let i = 0; i < 4; i++) F.text(String(i + 1), 402, 102 + (3 - i) * 83, 7, WHITE);
    cards.forEach((c, i) => {
      if (c === '+') return;
      paintCard(F, c, 408, 88 + (3 - i - (c === 'av' ? 1 : 0)) * 83, 740, c === 'av' ? 163 : 80, { vert: false, r: 24 });
    });
    for (let i = 0; i < 8; i++) F.rect(476 + i * 72, 423, 52, 9, '#030304', { r: 4 });
    F.text('PSU 1', 1064, 422, 5, WHITE); F.text('PSU 2', 1100, 422, 5, WHITE);
    F.led(1064, 433, '#ff3b30', 3.6); F.led(1100, 433, '#ff3b30', 3.6);
  };
  add('io-sdmini', IO, 'SD-MiNi Rack I/O (up to 32 x 32)', 4, miniRack(['m', 'm', 'd', 'd']), sdEnds('digico sd mini rack io'));
  cardRack({
    id: 'io-sdmini', title: 'SD-MiNi Rack I/O', kinds: Array(4).fill('any'), def: 'm.m.d.d', groups: [['Card slots (slot 1 at the bottom)', 0, 4]],
    rects: (i) => [408, 88 + (3 - i) * 83, 740, 80], draw: (cards) => miniRack(cards),
  });

  const nanoRack = (cards) => (F) => {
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
    cards.forEach((c, i) => {
      if (c === '+') return;
      paintCard(F, c, 408, c === 'av' || i ? 36 : 116, 742, c === 'av' ? 160 : 80, { vert: false, r: 25 });
    });
    for (let i = 0; i < 7; i++) F.rect(466 + i * 82, 201, 62, 10, '#030304', { r: 4 });
    F.text('PSU 1', 1050, 200, 5, WHITE); F.text('PSU 2', 1078, 200, 5, WHITE);
    F.led(1050, 212, '#ff3b30', 3.6); F.led(1078, 212, '#ff3b30', 3.6);
  };
  add('io-sdnano', IO, 'SD-Nano Rack I/O (8 in, 8 out)', 2, nanoRack(['m', 'd']), sdEnds('digico sd nano rack io'));
  cardRack({
    id: 'io-sdnano', title: 'SD-Nano Rack I/O', kinds: Array(2).fill('any'), def: 'm.d', groups: [['Card slots (slot 1 at the bottom)', 0, 2]],
    rects: (i) => [408, i ? 36 : 116, 742, 80], draw: (cards) => nanoRack(cards),
  });

  // the 6U MQ (MADI) and DQ (Dante) racks share one panel
  const qRack = (dante, aes) => (F) => {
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
      if (aes) F.led(1124, y + 26, '#3d8bff', 4);
      else F.offled(1124, y + 26, '#3d8bff', 4);
      F.line(80, y + 43, 688, y + 43, WHITE, 1.3); F.line(688, y + 36, 688, y + 50, WHITE, 1.3); F.text('MIC', 62, y + 43, 7, WHITE);
      F.line(712, y + 43, 740, y + 43, WHITE, 1.3); F.line(712, y + 36, 712, y + 50, WHITE, 1.3); F.text('OUTPUT', 772, y + 43, 7, WHITE); F.line(806, y + 43, 1046, y + 43, WHITE, 1.3);
    }
    F.text(dante ? 'DQ-RACK' : 'MQ-RACK', 1064, 647, 14, WHITE);
  };
  add('io-mq', IO, 'MQ-Rack I/O (48 in, 24 out, MADI)', 6, qRack(false), onFace('digico mq rack stage box io madi'));
  add('io-dq', IO, 'DQ-Rack I/O (48 in, 24 out, Dante)', 6, qRack(true), onFace('digico dq rack stage box io dante'));
  [['io-mq', 'MQ-Rack I/O', ', MADI', false], ['io-dq', 'DQ-Rack I/O', ', Dante', true]].forEach(([id, title, tail, dante]) => cardRack({
    id, title, tail, kinds: [], def: '', ins: 48, outs: 24, groups: [],
    count: (cards, opts, ins, outs) => ({ ins, outs: opts.aes === 'aes' ? 28 : outs }),
    opts: [{ key: 'aes', label: 'Outputs 21–24', choices: [['', 'Analogue outputs'], ['aes', 'AES outputs (8 channels)']] }],
    draw: (cards, opts) => qRack(dante, opts.aes === 'aes'),
  }));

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

  /* --------------------------------------- A&H I/O port cards (M-DL) */

  // What fits a dLive MixRack's I/O ports, drawn from the maker's fitting
  // note drawings. Coordinates are the card's own, 788 x 222.
  const AH_PORT = {
    '-': { name: 'Empty (blanking plate)', short: 'blank' },
    gigaace: { name: 'gigaACE (128 x 128)', short: 'gigaACE' },
    fibreace: { name: 'fibreACE, copper or optical (128 x 128)', short: 'fibreACE' },
    dante64: { name: 'Dante 64 x 64', short: 'Dante 64×64' },
    dante128: { name: 'Dante 128 x 128', short: 'Dante 128×128' },
    waves: { name: 'Waves V3 SoundGrid (128 x 128)', short: 'Waves V3' },
    smadi: { name: 'superMADI, BNC and SFP (128 x 128)', short: 'superMADI' },
    dxlink: { name: 'DX Link, 4 ports for expanders', short: 'DX Link' },
    aes10o: { name: 'AES3, 10 out', short: 'AES3 10 out', outs: 10 },
    aes2i8o: { name: 'AES3, 2 in and 8 out', short: 'AES3 2 in 8 out', ins: 2, outs: 8 },
    aes4i6o: { name: 'AES3, 4 in and 6 out', short: 'AES3 4 in 6 out', ins: 4, outs: 6 },
    aes6i4o: { name: 'AES3, 6 in and 4 out', short: 'AES3 6 in 4 out', ins: 6, outs: 4 },
    adapt: { name: 'iLive card adapter, empty', short: 'iLive adapter' },
    adaptdante: { name: 'iLive adapter with Dante card (64 x 64)', short: 'iLive adapter and Dante' },
    adaptmadi: { name: 'iLive adapter with MADI card (64 x 64)', short: 'iLive adapter and MADI' },
    adaptwaves: { name: 'iLive adapter with Waves card (64 x 64)', short: 'iLive adapter and Waves' },
  };
  const AH_ALLOW = { port: Object.keys(AH_PORT) };

  const paintPort = (F, code, x, y, w, h) => {
    const sx = w / 788, sy = h / 222;
    const X = (u) => x + u * sx, Y = (v) => y + v * sy, R = (r) => r * sx;
    const rect = (u, v, a, b, col, o = {}) => F.rect(X(u), Y(v), a * sx, b * sy, col, { ...o, r: o.r && o.r * sx, sw: o.sw && o.sw * sx });
    const poly = (pts, col) => {
      const c = F.p.c, k = F.k;
      c.beginPath();
      pts.forEach(([u, v], i) => (i ? c.lineTo(X(u) * k, Y(v) * k) : c.moveTo(X(u) * k, Y(v) * k)));
      c.closePath(); c.fillStyle = col; c.fill();
    };
    const line = (u1, v1, u2, v2, col, lw = 3) => F.line(X(u1), Y(v1), X(u2), Y(v2), col, lw * sx);
    // sizes are given large, as on the fitting note drawings, and set at 0.65
    const text = (str, u, v, size, col = WHITE, max) => F.text(str, X(u), Y(v), size * sx * 0.65, col, max ? { max: max * sx } : undefined);
    const led = (u, v, col, on = true) => (on ? F.led(X(u), Y(v), col, R(9)) : F.offled(X(u), Y(v), col, R(9)));
    const eth = (u, v, r = 55) => port(F, X(u), Y(v), R(r));
    const thumbs = (pts) => pts.forEach(([u, v]) => thumbscrew(F, X(u), Y(v), R(21)));
    const hex = (pts) => pts.forEach(([u, v]) => { F.circle(X(u), Y(v), R(15), '#9a9ea5', { stroke: '#3a3d42', sw: R(3) }); F.circle(X(u), Y(v), R(6), '#3a3d42'); });
    const corners = () => { thumbs([[27, 30], [760, 30], [27, 119], [760, 119]]); };
    const plate = (col) => {
      rect(0, 0, 788, 222, col, { r: 8, stroke: 'rgba(0,0,0,0.75)', sw: 4 });
      line(6, 3, 782, 3, 'rgba(255,255,255,0.3)', 2.5);
    };
    const nums = (list) => list.forEach(([n, u]) => { F.circle(X(u), Y(72), R(19), '#eef0ee'); text(String(n), u, 73, 24, '#111214'); });
    const ink = '#111214', silver = '#d8dade', black = '#121316';
    if (code === '-') { blank(F, x, y, w, h); return; }
    if (code === 'gigaace') {
      plate(silver);
      poly([[0, 129], [130, 116], [265, 110], [394, 108], [523, 110], [658, 116], [788, 129], [788, 214], [780, 222], [8, 222], [0, 214]], black);
      corners(); hex([[53, 159], [732, 159]]);
      text('gigaACE', 394, 18, 27, ink); line(218, 16, 343, 16, ink, 2.5); line(445, 16, 570, 16, ink, 2.5);
      text('A', 181, 37, 23, ink); text('B', 604, 37, 23, ink);
      [221, 565].forEach((u) => eth(u, 127));
      [154, 498].forEach((u) => { text('Lnk', u, 156, 16); text('/Act', u, 171, 16); led(u, 188, '#2fe05a'); text('Err', u, 207, 16); });
      text('OFF', 364, 138, 17); text('ON', 422, 138, 17);
      rect(368, 150, 48, 22, '#050506', { r: 3, stroke: '#666a71', sw: 2 }); rect(392, 153, 20, 16, '#c9ccd1');
      text('CONTROL NETWORK BRIDGE', 393, 196, 15, WHITE, 240);
      return;
    }
    if (code === 'fibreace') {
      plate(silver);
      rect(2, 2, 784, 105, black, { r: 7 });
      corners();
      text('fibreACE', 395, 15, 27); line(235, 14, 342, 14, WHITE, 2.5); line(449, 14, 555, 14, WHITE, 2.5);
      // the two opticalCON sockets in their square housings, then two copper
      [139, 645].forEach((u) => {
        rect(u - 82, 26, 164, 192, '#e6e7e9', { r: 28, stroke: '#4a4d52', sw: 4 });
        F.circle(X(u), Y(112), R(58), '#c4c7cd', { stroke: '#54585e', sw: R(5) });
        F.circle(X(u), Y(112), R(46), '#15161a');
        rect(u - 30, 90, 60, 34, '#060607', { stroke: '#3f4249', sw: 2 });
        [-18, -6, 6, 18].forEach((d) => F.circle(X(u + d), Y(138), R(5), '#c9a54a'));
        hex([[u - 54, 50], [u + 54, 174]]);
      });
      text('A', 251, 35, 23); text('B', 536, 35, 23);
      text('OPTICAL', 364, 28, 15); text('ACTIVE', 364, 43, 15); text('CONVERT', 364, 64, 15); text('COPPER', 364, 84, 15); text('ACTIVE', 364, 99, 15);
      [293, 495].forEach((u) => eth(u, 126));
      text('ON', 372, 122, 16, ink); rect(393, 128, 22, 46, '#2c2e33', { r: 3 }); [136, 144, 152].forEach((v) => line(396, v, 412, v, '#c9ccd1', 2)); text('OFF', 370, 180, 16, ink);
      text('CONTROL NETWORK', 396, 196, 14, ink, 170); text('BRIDGE', 396, 210, 14, ink);
      [37, 747].forEach((u) => { text('Lnk', u, 161, 15, ink); text('/Act', u, 175, 15, ink); led(u, 191, '#2fe05a'); text('Err', u, 208, 15, ink); });
      return;
    }
    if (code === 'dante64' || code === 'dante128') {
      plate('#c8262e');
      rect(2, 126, 784, 94, black, { r: 7 });
      corners(); hex([[54, 158], [732, 158]]);
      text('DANTE', 391, 27, 34);
      // control network on its own black patch, then primary and secondary
      rect(108, 66, 128, 142, black, { r: 24 });
      eth(171, 126); text('Control Network', 172, 196, 17, WHITE, 120); led(255, 188, '#ffd21f'); text('Lnk/Act', 255, 166, 13);
      [[393, 'Primary'], [616, 'Secondary']].forEach(([u, t]) => {
        eth(u, 126); text(t, u, 196, 17);
        line(u - 46, 165, u - 46, 205, WHITE, 2.5); line(u - 46, 205, u + 46, 205, WHITE, 2.5); line(u + 46, 190, u + 46, 205, WHITE, 2.5);
        led(u + 82, 188, '#ffd21f'); text('Lnk/Act', u + 82, 166, 13);
      });
      rect(483, 38, 58, 81, '#f2f3f5', { r: 7 });
      text('On', 497, 49, 15, ink); text('Off', 498, 108, 15, ink); rect(489, 60, 18, 38, '#2c2e33', { r: 2 });
      vtext(F, 'Internal', X(515), Y(78), 7 * sx, ink); vtext(F, 'Bridge', X(532), Y(78), 7 * sx, ink);
      rect(624, 18, 100, 30, '#f2f3f5', { r: 4 }); text(code === 'dante64' ? '64×64' : '128×128', 674, 34, 19, '#c8262e', 94);
      rect(15, 188, 30, 22, '#f2f3f5', { r: 3 }); text('V3', 30, 200, 15, ink);
      return;
    }
    if (code === 'waves') {
      plate('#f2c200');
      poly([[140, 2], [786, 2], [786, 218], [720, 204], [600, 160], [480, 108], [360, 62], [240, 24]], '#0f1012');
      corners(); hex([[55, 158], [733, 158]]);
      text('WAVES', 690, 30, 30);
      [[173, 1], [394, 2], [616, 3]].forEach(([u, n]) => {
        eth(u, 126);
        const col = u > 420 ? WHITE : ink;
        line(u - 62, 166, u - 62, 204, col, 2.5); line(u - 62, 204, u - 50, 204, col, 2.5); line(u + 58, 204, u + 68, 204, col, 2.5); line(u + 68, 196, u + 68, 204, col, 2.5);
        text(`SoundGrid ${n}`, u + 4, 204, 17, u > 560 ? WHITE : ink, 100);
        led(u + 84, 186, '#2fe05a'); text('Lnk/Act', u + 86, 166, 13, u > 420 ? WHITE : ink);
      });
      text('3', 758, 190, 50);
      return;
    }
    if (code === 'smadi') {
      plate(silver);
      rect(2, 2, 52, 218, black, { r: 7 });
      vtext(F, 'SUPER', X(15), Y(182), 10 * sx, '#c9ccd1'); vtext(F, 'MADI', X(37), Y(182), 15 * sx, WHITE);
      corners(); hex([[740, 159]]);
      [125, 234, 342, 451].forEach((u, i) => {
        text(`Link ${i + 1}`, u, 17, 20, ink);
        [67, 155].forEach((v) => bnc(F, X(u), Y(v), R(34)));
        rect(u - 13, 98, 26, 30, black);
        [163, 188].forEach((v, j) => text(j ? '/Err' : 'Lnk', u - 48, v - 2, 12, ink));
        led(u - 48, 205, '#2fe05a');
      });
      [[125, 234], [342, 451]].forEach(([a, b]) => { line(a + 32, 17, b - 32, 17, ink, 3); });
      [44, 131].forEach((v, j) => { F.circle(X(180), Y(v), R(19), black); text(j ? 'In' : 'Out', 180, v + 1, 14); });
      [[556, 5], [671, 6], [556, 7], [671, 8]].forEach(([u, n], i) => {
        const top = i < 2, vy = top ? 66 : 162;
        rect(u - 40, top ? 14 : 190, 80, 24, black, { r: 9 }); text(`Link ${n}`, u, top ? 27 : 203, 15);
        rect(u - 38, vy - 26, 76, 52, '#2a2c31', { r: 4, stroke: '#8a8e95', sw: 3 });
        [-18, 18].forEach((d) => rect(u + d - 13, vy - 14, 26, 28, '#060607'));
        led(u - 52, vy, '#2fe05a', false);
      });
      [[537, 572], [652, 687]].forEach(([a, b]) => { text('Out', a, 114, 13, ink); text('In', b, 114, 13, ink); });
      return;
    }
    if (code === 'dxlink') {
      plate(black);
      corners(); hex([[47, 157], [740, 157]]);
      line(104, 25, 290, 25, WHITE, 2.5); line(498, 25, 684, 25, WHITE, 2.5); line(104, 25, 104, 40, WHITE, 2.5); line(684, 25, 684, 40, WHITE, 2.5);
      rect(290, 6, 208, 34, '#eef0ee', { r: 16 }); text('DX Link', 394, 24, 24, ink);
      [156, 314, 471, 628].forEach((u) => {
        eth(u, 126, 52);
        text('Lnk', u - 59, 167, 14); text('/Act', u - 59, 180, 14); led(u - 42, 188, '#2fe05a'); text('Err', u - 42, 205, 14);
      });
      nums([[1, 210], [2, 367], [3, 525], [4, 682]]);
      [[212, 260], [527, 575]].forEach(([a, b]) => rect(a, 119, b - a, 14, '#eef0ee'));
      text('1/2 3/4', 672, 191, 13); text('Redundant', 672, 207, 13); led(722, 187, '#2fe05a', false);
      return;
    }
    if (code.startsWith('aes')) {
      plate(black);
      corners(); [[46, 156], [741, 156]].forEach(([u, v]) => screw(F, X(u), Y(v), R(14)));
      const [, i, o] = code === 'aes10o' ? [0, 0, 10] : code.match(/aes(\d)i(\d)o/);
      const nIn = i / 2, nOut = o / 2;
      text(nIn ? `AES ${i} In ${o} Out` : `AES ${o} Out`, 150, 18, 24, WHITE, 250);
      line(nIn ? [127, 259, 395][nIn - 1] + 90 : 150, 41, 520, 41, WHITE, 2); line(700, 41, 720, 41, WHITE, 2);
      [[538, '96k'], [585, '88.2k'], [631, '48k'], [679, '44.1k']].forEach(([u, t], k) => { led(u, 40, '#2fe05a', k === 0); text(t, u, 61, 13); });
      [127, 259, 395, 527, 660].forEach((u, k) => {
        const isIn = k < nIn, n = isIn ? k : k - nIn;
        (isIn ? socketIn : socketOut)(F, X(u), Y(125), R(52));
        if (isIn) { text('SRC Bypass', u - 2, 41, 12); led(u + 68, 41, '#ffd21f', false); line(u + 40, 56, u + 40, 74, WHITE, 2.5); }
        rect(u - 22, 188, 44, 24, isIn ? '#050506' : '#eef0ee', { r: 4, stroke: '#eef0ee', sw: 2 });
        text(`${n * 2 + 1}/${n * 2 + 2}`, u, 201, 16, isIn ? WHITE : ink);
        if ((isIn && k < nIn - 1) || (!isIn && k < 4)) line(u + 22, 200, u + 110, 200, WHITE, 2.5);
      });
      return;
    }
    // the adapter: a plate with a letterbox for an older iLive card
    plate('#1a1b1e');
    corners(); hex([[49, 164], [731, 164]]);
    poly([[138, 95], [227, 15], [566, 15], [653, 95], [653, 176], [138, 176]], '#050506');
    [[163, 62], [626, 62]].forEach(([u, v]) => { rect(u - 24, v - 22, 48, 44, '#8a8e95'); screw(F, X(u), Y(v), R(9)); });
    if (code === 'adapt') {
      rect(134, 10, 521, 166, '#232428', { r: 4, stroke: 'rgba(255,255,255,0.14)', sw: 2 });
      [[160, 63], [627, 63]].forEach(([u, v]) => screw(F, X(u), Y(v), R(13)));
      return;
    }
    rect(134, 10, 521, 168, code === 'adaptdante' ? '#d8dade' : '#141518', { r: 4, stroke: '#55585e', sw: 2 });
    if (code === 'adaptdante') rect(136, 113, 517, 63, '#d61f26');
    [[160, 63], [627, 63]].forEach(([u, v]) => screw(F, X(u), Y(v), R(13)));
    if (code === 'adaptdante') {
      text('GigE  Lnk/Act', 237, 66, 14, ink, 100);
      F.rect(X(196), Y(80), R(83), 66 * sy, '#f2f3f5', { r: R(4) }); F.rect(X(206), Y(94), R(62), 46 * sy, '#101113');
      [208, 252].forEach((u) => rect(u, 84, 14, 8, '#2fe05a'));
      [[345, 'Primary'], [510, 'Secondary']].forEach(([u, t]) => { eth(u, 86); text(t, u, 154, 18); led(u + 80, 145, '#ffd21f'); });
      text('Control Network', 237, 162, 15, WHITE, 110);
    } else if (code === 'adaptmadi') {
      text('MADI 1', 248, 34, 18); text('MADI 2', 448, 34, 18); text('AUX', 586, 34, 18);
      [[206, 'IN'], [290, 'OUT'], [406, 'IN'], [490, 'OUT'], [586, 'I/O']].forEach(([u, t]) => { text(t, u, 60, 14); bnc(F, X(u), Y(110), R(32)); });
      [206, 406].forEach((u) => { led(u - 14, 160, '#ffd21f'); led(u + 14, 160, '#ff3b30', false); });
      led(586, 160, '#ffd21f', false);
    } else {
      [[240, 1], [394, 2], [548, 3]].forEach(([u, n]) => { eth(u, 98, 50); text(`SoundGrid ${n}`, u, 168, 17); led(u + 62, 150, n === 1 ? '#2fe05a' : '#ff9f2e'); });
    }
  };

  const dm = (name, rows, cards = []) => (F) => {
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
      paintPort(F, cards[i] || '-', 91, y, 394, 108);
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

  const cdm = (name, rows, cards = []) => (F) => {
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
    paintPort(F, cards[0] || '-', 93, H - 125, 399, 113);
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

  const dm0 = (cards = []) => (F) => {
    F.panel('#141518', { finish: 'satin' });
    dmSides(F);
    F.ears([], { line: false });
    for (let i = 0; i < 3; i++) {
      const y = 43 + i * 124;
      silk(F, 'I/O Port ' + (i + 1), 296, y - 6, 7);
      paintPort(F, cards[i] || '-', 99, y, 393, 112);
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
  };
  add('io-dm0', IO, 'DM0 MixRack (engine, I/O cards only)', 4, dm0(), engine('allen heath dlive dm0 mix rack engine'));
  const portRack = (id, u, ports, rects, draw) => cardRack({
    id, title: id, kinds: Array(ports).fill('port'), def: Array(ports).fill('-').join('.'), cards: AH_PORT, allow: AH_ALLOW,
    fixedName: true, skipBlank: true, slotWord: 'Port', emptyText: ports > 1 ? 'I/O ports empty' : 'I/O port empty',
    groups: [[ports > 1 ? 'I/O ports' : 'I/O port', 0, ports]], rects: (i) => rects(i, u * 110.5), draw: (cards) => draw(cards),
  });
  [['io-dm32', 7, 'DM32', 4], ['io-dm48', 8, 'DM48', 6], ['io-dm64', 10, 'DM64', 8]].forEach(([id, u, name, rows]) => portRack(id, u, 3, (i, H) => [91, H - 399 + i * 123, 394, 108], (cards) => dm(name, rows, cards)));
  [['io-cdm32', 5, 'CDM32', 4], ['io-cdm48', 7, 'CDM48', 6], ['io-cdm64', 8, 'CDM64', 8]].forEach(([id, u, name, rows]) => portRack(id, u, 1, (i, H) => [93, H - 125, 399, 113], (cards) => cdm(name, rows, cards)));
  portRack('io-dm0', 4, 3, (i) => [99, 43 + i * 124, 393, 112], (cards) => dm0(cards));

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

  // the DX32's four module slots, each any one of the maker's 8 channel cards
  const DX_MOD = {
    ain: { name: 'Mic/line in (8), M-AIN', short: 'mic/line in', label: 'M-AIN', ins: 8 },
    aout: { name: 'Line out (8), M-AOUT', short: 'line out', label: 'M-AOUT', outs: 8 },
    din: { name: 'AES3 in, 4 stereo XLR (8), M-DIN', short: 'AES in', label: 'M-DIN', ins: 8 },
    dout: { name: 'AES3 out, 4 stereo XLR (8), M-DOUT', short: 'AES out', label: 'M-DOUT', outs: 8 },
    pin: { name: 'Prime mic/line in (8)', short: 'Prime in', label: 'M-AIN', prime: true, ins: 8 },
    pout: { name: 'Prime line out (8)', short: 'Prime out', label: 'M-AOUT', prime: true, outs: 8 },
    '-': { name: 'Empty (blanking plate)', short: 'blank' },
  };
  const DX_ALLOW = { mod: Object.keys(DX_MOD) };
  const paintModule = (F, code, x, y, w, h) => {
    const M = DX_MOD[code] || DX_MOD['-'], cy = y + h / 2 + 5;
    F.rect(x, y, w, h - 1, sheen(F, x, y, x, y + h, [[0, '#24262a'], [1, '#17181b']]), { r: 3, stroke: 'rgba(0,0,0,0.75)', sw: 2 });
    F.line(x + 3, y + 1.6, x + w - 3, y + 1.6, 'rgba(255,255,255,0.18)', 1.3);
    [x + 24, x + w - 24].forEach((sx) => thumbscrew(F, sx, y + h / 2, 13));
    if (code === '-') return;
    silk(F, M.label, x + 63, y + 13, 7.5);
    if (M.prime) silk(F, 'PRIME', x + w - 60, y + 13, 8);
    if (code === 'ain' || code === 'pin' || code === 'aout' || code === 'pout') {
      const input = code === 'ain' || code === 'pin';
      for (let i = 0; i < 8; i++) {
        const cx = x + 98 + i * 62.5;
        (input ? socketIn : socketOut)(F, cx, cy, 22);
        silk(F, String(i + 1), cx + 25, cy - 27, 7);
        if (input) { F.offled(cx - 27, cy + 24, '#ffd21f', 3); silk(F, 'PP', cx - 18, cy + 25, 4.6); }
      }
      return;
    }
    silk(F, 'AES3', x + 63, y + h - 12, 6.5);
    const input = code === 'din';
    (input ? [96, 221, 346, 471] : [92, 222, 349, 477]).forEach((dx, i) => {
      const cx = x + dx;
      (input ? socketIn : socketOut)(F, cx, cy, 22);
      silk(F, `${i * 2 + 1}/${i * 2 + 2}`, cx + (input ? 30 : -32), cy - 27, 7);
      if (input) { F.offled(cx + 34, cy + 22, '#ffd21f', 3); silk(F, 'SRC Bypass', cx + 66, cy + 23, 5); return; }
      ['96k', '88.2k', '48k', '44.1k'].forEach((t, k) => {
        const ly = y + 30 + k * 17;
        if (k) F.offled(cx + 34, ly, '#2fe05a', 3); else F.led(cx + 34, ly, '#2fe05a', 3);
        silk(F, t, cx + 52, ly, 5);
      });
    });
  };
  // a plug-in supply in its bay
  const dxSupply = (F, x, y, w, h) => {
    F.rect(x, y, w, h, '#141518', { r: 5, stroke: '#4a4d53', sw: 1.6 });
    [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]].forEach(([dx, dy]) => screw(F, x + dx, y + dy, 6.5));
    smallPrint(F, x + 16, y + 32, w - 68, 13, 8);
    silk(F, 'MPS-16', x + w / 2, y + h - 16, 9);
    // the P-clip over the mains lead, then the switch and inlet
    F.rect(x + w - 60, y + 92, 24, 34, '#2b2d31', { r: 6, stroke: '#60646b', sw: 1.4 });
    screw(F, x + w - 48, y + 116, 4.5);
    F.rect(x + w - 82, y + 158, 66, 108, '#1c1d21', { r: 6, stroke: '#3a3d43', sw: 1.2 });
    F.rocker(x + w - 49, y + 185, 36, 30, '#141416');
    iec(F, x + w - 49, y + 238, false);
    silk(F, 'AC MAINS IN 100-240V~', x + w / 2, y + h - 34, 5.4);
  };
  const dx32 = (cards = ['ain', 'ain', 'aout', 'aout'], opts = {}) => (F) => {
    face(F, '#1c1e23', 'satin');
    for (let i = 0; i < 4; i++) {
      const y = 32 + i * 94;
      silk(F, 'ABCD'[i], 89, y + 47, 9);
      paintModule(F, cards[i] || '-', 102, y, 626, 94);
    }
    // the two links, the status lights and the name
    [[874, 'DX A'], [951, 'DX B']].forEach(([x, t]) => { silk(F, t, x, 17, 8); port(F, x, 58, 26); F.led(x - 29, 84, '#2fe05a', 3); });
    [[771, 'Ready', true], [787, 'Power 1', opts.psu === 'two'], [802, 'Power 2', true]].forEach(([x, t, on]) => {
      vtext(F, t, x, 56, 5, SILK);
      if (on) F.led(x, 84, '#2fe05a', 3.4); else F.offled(x, 84, '#2fe05a', 3.4);
    });
    F.text('DX32', 1062, 62, 30, WHITE);
    if (opts.psu === 'two') dxSupply(F, 767, 99, 164, 317); else blank(F, 767, 99, 164, 317);
    dxSupply(F, 935, 99, 164, 317);
    silk(F, 'Power 1', 849, 429, 8); silk(F, 'Power 2', 1017, 429, 8);
  };
  add('io-dx32', IO, 'DX32 modular expander (up to 32 x 32)', 4, dx32(), onFace('allen heath dx32 expander dlive modular'));
  cardRack({
    id: 'io-dx32', title: 'DX32 modular expander', kinds: Array(4).fill('mod'), def: 'ain.ain.aout.aout', cards: DX_MOD, allow: DX_ALLOW,
    slotLabel: (i) => 'ABCD'[i], groups: [['Module slots, A at the top', 0, 4]],
    opts: [{ key: 'psu', label: 'Power supplies', choices: [['', 'One power supply'], ['two', 'Two power supplies']] }],
    rects: (i) => [102, 32 + i * 94, 626, 94], draw: (cards, opts) => dx32(cards, opts),
  });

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
  // the American multipin, Whirlwind's MASS: a black round shell with a knurled
  // locking ring, its insert half pins and half sockets so any two mate
  const massConn = (F, x, y, r) => {
    F.rect(x - r * 1.16, y - r * 1.16, r * 2.32, r * 2.32, '#17181b', { r: r * 0.22, stroke: '#3b3e45', sw: 1.6 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => screw(F, x + a * r * 0.96, y + b * r * 0.96, r * 0.085));
    F.circle(x, y, r, '#222429', { stroke: '#55595f', sw: r * 0.04 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; F.line(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, x + Math.cos(a) * r * 0.99, y + Math.sin(a) * r * 0.99, '#4a4e55', r * 0.045); }
    F.circle(x, y, r * 0.8, '#0d0e10', { stroke: '#6a6e75', sw: r * 0.035 });
    F.circle(x, y, r * 0.68, '#2b2623');
    F.rect(x - r * 0.07, y - r * 0.8, r * 0.14, r * 0.14, '#d8d8d2');
    for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) {
      const cx = col * r * 0.14, cy = row * r * 0.14;
      if (!col || Math.hypot(cx, cy) > r * 0.6) continue;
      if (col < 0) F.circle(x + cx, y + cy, r * 0.043, '#d6bb66');
      else F.circle(x + cx, y + cy, r * 0.046, '#050506', { stroke: '#b99f55', sw: r * 0.017 });
    }
  };
  SP.massConn = massConn;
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

  add('ww-w4', SPL, 'Whirlwind MASS inputs, 2 × W4 (112 ch)', 2, (F) => {
    face(F, '#121316');
    for (let i = 0; i < 2; i++) {
      const x = 372 + i * 456;
      massConn(F, x, 124, 76);
      F.rect(x - 70, 14, 140, 26, '#e8e8e2', { r: 3 });
      F.text('CH ' + (i * 56 + 1) + '-' + (i * 56 + 56), x, 27, 11, '#141518');
      label(F, 'MASS W4', x + 150, 124, FAINT, 8);
    }
    F.text('IN', 116, 122, 14, WHITE);
  }, onFace('whirlwind mass w4 american multipin snake tails input panel usa'));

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
  // shared with the distro builder (distro.js)
  SP.mainsArt = { uk, cee, tru1, mcb, rcd, readout, neon, screw };
})();
