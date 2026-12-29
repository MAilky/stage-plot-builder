// I/O panel builder (Mike, 28 Dec): a 1U, 2U or 3U modular panel. Plates sit
// side by side across it, eight spaces in all, each carrying one kind of
// connector (XLR, powerCON, speakON, etherCON and more) with its own label.
// Panels are kept like your own units (custom.js) and saved inside plot files.
//   SP.ioPanel.open(id or null, onSave, onDelete)
(function () {
  const SP = (window.SP = window.SP || {});
  const PI = Math.PI, TAU = PI * 2;
  const UW = 110.5; // 1U in panel pixels (1200 = 19in)
  const SPACES = 8, X0 = 55, X1 = 1145, PITCH = (X1 - X0) / SPACES;

  /* ------------------------------------------------------------ connectors */

  const screw = (F, x, y, r = 3.5) => {
    F.circle(x, y, r, '#c6c9ce', { stroke: '#4a4d53', sw: 0.8 });
    F.line(x - r * 0.55, y, x + r * 0.55, y, '#4a4d53', 1);
    F.line(x, y - r * 0.55, x, y + r * 0.55, '#4a4d53', 1);
  };
  // the metal D-shaped flange most panel connectors share, with its two screws
  const flange = (F, x, y, s, dark) => {
    F.rect(x - 30 * s, y - 35 * s, 60 * s, 70 * s, dark ? '#1b1c20' : '#cfd2d7', { r: 9 * s, stroke: dark ? '#4a4d54' : '#83878e', sw: 1.2 });
    screw(F, x - 21 * s, y - 27 * s, 3 * s); screw(F, x + 21 * s, y + 27 * s, 3 * s);
  };
  const dots = (F, x, y, s, list, r, col, ring) => list.forEach(([dx, dy]) => F.circle(x + dx * s, y + dy * s, r * s, col, ring ? { stroke: ring, sw: 1 } : undefined));
  const XLR3 = [[-7, -4], [7, -4], [0, 9]];
  const XLR5 = [[-10, -1], [-6, 8], [0, -10], [6, 8], [10, -1]];
  function xlr(F, x, y, s, male, five) {
    flange(F, x, y, s);
    F.circle(x, y, 23 * s, '#2a2c31');
    F.circle(x, y, 19 * s, male ? '#101114' : '#0a0b0d');
    dots(F, x, y, s, five ? XLR5 : XLR3, male ? 2.8 : 2.6, male ? '#e6e8ec' : '#4c5056');
    if (!male) F.rect(x - 5 * s, y - 27 * s, 10 * s, 6 * s, '#70747b', { r: 1 });
  }
  function jack(F, x, y, s) {
    flange(F, x, y, s);
    F.circle(x, y, 17 * s, '#a9adb4', { stroke: '#4a4d53', sw: 1.4 });
    F.circle(x, y, 10 * s, '#050506');
  }
  function speakon(F, x, y, s) {
    F.rect(x - 32 * s, y - 37 * s, 64 * s, 74 * s, '#15161a', { r: 10 * s, stroke: '#41454c', sw: 1.2 });
    screw(F, x - 23 * s, y - 29 * s, 3 * s); screw(F, x + 23 * s, y + 29 * s, 3 * s);
    F.circle(x, y, 27 * s, '#22345f', { stroke: '#0c1225', sw: 2 });
    F.circle(x, y, 18 * s, '#0b0d14');
    F.circle(x, y, 9 * s, '#1b2545', { stroke: '#4863ad', sw: 1.6 });
    dots(F, x, y, s, [[-10, -10], [10, -10], [10, 10], [-10, 10]], 2.2, '#9aa0aa');
  }
  function speakon8(F, x, y, s) {
    F.rect(x - 45 * s, y - 45 * s, 90 * s, 90 * s, '#15161a', { r: 12 * s, stroke: '#41454c', sw: 1.2 });
    [[-36, -36], [36, -36], [-36, 36], [36, 36]].forEach(([dx, dy]) => screw(F, x + dx * s, y + dy * s, 3 * s));
    F.circle(x, y, 38 * s, '#22345f', { stroke: '#0c1225', sw: 2.4 });
    F.circle(x, y, 27 * s, '#0b0d14');
    F.circle(x, y, 9 * s, '#1b2545', { stroke: '#4863ad', sw: 1.6 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + PI / 8; F.circle(x + Math.cos(a) * 18 * s, y + Math.sin(a) * 18 * s, 2.4 * s, '#9aa0aa'); }
  }
  function ethercon(F, x, y, s) {
    flange(F, x, y, s);
    F.circle(x, y, 23 * s, '#17181b');
    F.rect(x - 14 * s, y - 10 * s, 28 * s, 21 * s, '#050506', { r: 1.5 });
    F.rect(x - 6 * s, y - 15 * s, 12 * s, 6 * s, '#050506');
    for (let i = 0; i < 6; i++) F.rect(x + (-10 + i * 3.8) * s, y + 3 * s, 1.4 * s, 6 * s, '#c9a54a');
  }
  function optical(F, x, y, s) {
    flange(F, x, y, s, true);
    F.circle(x, y, 22 * s, '#2b2d32', { stroke: '#0c0d10', sw: 2 });
    [-7, 7].forEach((dx) => F.circle(x + dx * s, y + 2 * s, 4.6 * s, '#e8e9ec', { stroke: '#3b6fd0', sw: 1.6 }));
    F.rect(x - 14 * s, y - 19 * s, 28 * s, 8 * s, '#555a62', { r: 2 });
  }
  function usb(F, x, y, s) {
    flange(F, x, y, s);
    F.rect(x - 15 * s, y - 8 * s, 30 * s, 15 * s, '#c9ccd1', { r: 2 });
    F.rect(x - 12 * s, y - 5 * s, 24 * s, 6 * s, '#111214');
  }
  function hdmi(F, x, y, s) {
    flange(F, x, y, s);
    F.rect(x - 19 * s, y - 8 * s, 38 * s, 10 * s, '#c9ccd1');
    F.rect(x - 14 * s, y + 1 * s, 28 * s, 7 * s, '#c9ccd1');
    F.rect(x - 15 * s, y - 5 * s, 30 * s, 8 * s, '#111214');
  }
  function bnc(F, x, y, s) {
    flange(F, x, y, s);
    F.circle(x, y, 17 * s, '#b4b8be', { stroke: '#5a5e65', sw: 1.6 });
    F.circle(x, y, 11 * s, '#ece7da');
    F.circle(x, y, 3.6 * s, '#b08a3c');
    [-17, 17].forEach((dx) => F.circle(x + dx * s, y, 3 * s, '#e2e4e8'));
  }
  function powercon(F, x, y, s, col) {
    F.rect(x - 31 * s, y - 36 * s, 62 * s, 72 * s, '#1a1b1f', { r: 14 * s, stroke: '#4a4e55', sw: 1.2 });
    screw(F, x - 22 * s, y - 28 * s, 3 * s); screw(F, x + 22 * s, y + 28 * s, 3 * s);
    F.circle(x, y, 26 * s, col, { stroke: '#0d0e11', sw: 2 });
    F.circle(x, y, 16 * s, '#0c0e13');
    [[-7, 1], [7, 1], [0, -8]].forEach(([dx, dy]) => F.rect(x + (dx - 2) * s, y + (dy - 4) * s, 4 * s, 9 * s, '#c9a54a'));
  }
  function true1(F, x, y, s, inlet) {
    F.rect(x - 31 * s, y - 36 * s, 62 * s, 72 * s, '#202227', { r: 8 * s, stroke: '#454952', sw: 1.2 });
    screw(F, x - 22 * s, y - 28 * s, 3 * s); screw(F, x + 22 * s, y + 28 * s, 3 * s);
    F.circle(x, y, 25 * s, '#2f3238', { stroke: '#121316', sw: 3 * s });
    F.circle(x, y, 15 * s, '#0b0c0f');
    [[-7, 0], [7, 0], [0, -8]].forEach(([dx, dy]) => F.rect(x + (dx - 2) * s, y + (dy - 4) * s, 4 * s, 8 * s, inlet ? '#d8b35a' : '#050506'));
    F.rect(x - 9 * s, y + 27 * s, 18 * s, 5 * s, inlet ? '#e6b800' : '#9aa0a8');
  }
  function iec(F, x, y, s) {
    F.rect(x - 29 * s, y - 23 * s, 58 * s, 46 * s, '#0c0d0e', { r: 7 * s, stroke: '#8a8e96', sw: 1.4 });
    F.rect(x - 21 * s, y - 16 * s, 42 * s, 32 * s, '#25272b', { r: 5 * s });
    [[-10, 3], [10, 3], [0, -8]].forEach(([dx, dy]) => F.rect(x + (dx - 2) * s, y + (dy - 5) * s, 4 * s, 10 * s, '#040405'));
  }
  function uk13(F, x, y, s) { SP.mainsArt.uk(F, x, y, 1.7 * s); }
  function cee16(F, x, y, s, inlet) {
    const r = 68 * s;
    SP.mainsArt.cee(F, x, y + 8 * s, r, '#1f5fbf');
    if (inlet) for (let i = 0; i < 3; i++) { const a = -PI / 2 + (i / 3) * TAU; F.circle(x + Math.cos(a) * r * 0.3, y + 8 * s + Math.sin(a) * r * 0.3, r * 0.085, '#d8b35a', { stroke: '#7a5c1e', sw: 1 }); }
  }
  // the American duplex socket, on its side
  function nema(F, x, y, s) {
    F.rect(x - 88 * s, y - 36 * s, 176 * s, 72 * s, '#26282d', { r: 8 * s, stroke: '#4a4d54', sw: 1.4 });
    [-42, 42].forEach((dx) => {
      F.circle(x + dx * s, y, 29 * s, '#18191d');
      F.rect(x + (dx - 13) * s, y - 15 * s, 6 * s, 19 * s, '#030304', { r: 1 });
      F.rect(x + (dx + 7) * s, y - 13 * s, 6 * s, 15 * s, '#030304', { r: 1 });
      F.circle(x + dx * s, y + 14 * s, 6 * s, '#030304');
    });
    screw(F, x, y, 3.5 * s);
  }
  function multi19(F, x, y, s) {
    F.rect(x - 84 * s, y - 84 * s, 168 * s, 168 * s, '#2b2d32', { r: 14 * s, stroke: '#4c5058', sw: 1.6 });
    [[-70, -70], [70, -70], [-70, 70], [70, 70]].forEach(([dx, dy]) => screw(F, x + dx * s, y + dy * s, 5 * s));
    F.circle(x, y, 68 * s, '#9a9ea5', { stroke: '#4a4d53', sw: 3 });
    F.circle(x, y, 54 * s, '#1a1b1f', { stroke: '#63666d', sw: 3 });
    const ring = (n, rr, off = 0) => { for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; F.circle(x + Math.cos(a) * rr * s, y + Math.sin(a) * rr * s, 4.4 * s, '#c9a54a'); } };
    ring(12, 40); ring(6, 21, 0.5); ring(1, 0);
  }
  function multi(F, x, y, s) {
    F.rect(x - 84 * s, y - 84 * s, 168 * s, 168 * s, '#c3c6cc', { r: 16 * s, stroke: '#7c8088', sw: 1.6 });
    [[-70, -70], [70, -70], [-70, 70], [70, 70]].forEach(([dx, dy]) => screw(F, x + dx * s, y + dy * s, 5 * s));
    F.circle(x, y, 68 * s, '#55595f', { stroke: '#2b2d31', sw: 3 });
    F.circle(x, y, 58 * s, '#2a2c31');
    for (let a = 0; a < 24; a++) { const t = (a / 24) * TAU; F.line(x + Math.cos(t) * 60 * s, y + Math.sin(t) * 60 * s, x + Math.cos(t) * 67 * s, y + Math.sin(t) * 67 * s, '#8d9197', 2 * s); }
    for (let row = -3; row <= 3; row++) for (let col = -3; col <= 3; col++) {
      if (Math.hypot(row, col) > 3.3) continue;
      F.circle(x + col * 12 * s, y + row * 12 * s, 3.4 * s, '#c9a54a', { stroke: '#5a4514', sw: 0.8 });
    }
    F.rect(x - 6 * s, y - 56 * s, 12 * s, 8 * s, '#e6e8ea');
  }
  // plates with no connectors, drawn over the whole plate
  function brush(F, x, y, w, h) {
    const bh = Math.min(h - 20, 64), by = y + h / 2 - bh / 2;
    F.rect(x + 12, by, w - 24, bh, '#050506', { r: 6, stroke: '#44474e', sw: 1.4 });
    for (let bx = x + 16; bx < x + w - 14; bx += 3.2) { F.line(bx, by + 3, bx, by + bh / 2 - 1, '#3a3c42', 1.4); F.line(bx + 1.4, by + bh / 2 + 1, bx + 1.4, by + bh - 3, '#2e3036', 1.4); }
  }
  function vent(F, x, y, w, h) {
    for (let vy = y + 14; vy < y + h - 12; vy += 13) F.rect(x + 14, vy, w - 28, 6, '#030304', { r: 3 });
  }
  function gland(F, x, y, w, h) {
    const r = Math.min(36, h / 2 - 8, w / 2 - 8), cx = x + w / 2, cy = y + h / 2;
    F.circle(cx, cy, r + 6, '#8d9197', { stroke: '#4a4d53', sw: 1.4 });
    F.circle(cx, cy, r, '#141518');
    for (let i = 0; i < 4; i++) { const a = (i / 4) * PI; F.line(cx - Math.cos(a) * r * 0.9, cy - Math.sin(a) * r * 0.9, cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, '#4a4d54', 2); }
  }

  /* --------------------------------------------------------------- plates */

  // span: how many of the eight spaces it takes. fits: connectors on one plate
  // at a height in U. minU: too tall for less. mm: how far it reaches behind.
  const MODS = [];
  const mod = (id, group, name, o) => MODS.push({ id, group, name, span: 1, minU: 1, mm: 70, cols: 2, fits: (u) => 2 * u, ...o });
  const wide = { span: 2, cols: 1, minU: 2, fits: () => 1 };
  const plain = { cols: 0, mm: 10, fits: () => 0 };

  mod('xlr-f', 'XLR and jacks', 'XLR female (inputs)', { draw: (F, x, y, s) => xlr(F, x, y, s, false), back: 'xlr', short: 'XLR female' });
  mod('xlr-m', 'XLR and jacks', 'XLR male (outputs)', { draw: (F, x, y, s) => xlr(F, x, y, s, true), back: 'xlr', short: 'XLR male' });
  mod('xlr5-f', 'XLR and jacks', 'XLR 5 pin female (DMX in)', { draw: (F, x, y, s) => xlr(F, x, y, s, false, true), back: 'xlr5', short: '5 pin XLR female' });
  mod('xlr5-m', 'XLR and jacks', 'XLR 5 pin male (DMX out)', { draw: (F, x, y, s) => xlr(F, x, y, s, true, true), back: 'xlr5', short: '5 pin XLR male' });
  mod('jack', 'XLR and jacks', 'Jack sockets (6.35 mm)', { mm: 55, draw: jack, back: 'jack', short: 'jack' });
  mod('nl4', 'Speaker', 'speakON NL4', { draw: speakon, back: 'nl4', short: 'speakON NL4' });
  mod('nl8', 'Speaker', 'speakON NL8', { cols: 1, mm: 90, fits: (u) => u, draw: speakon8, back: 'nl8', short: 'speakON NL8' });
  mod('ethercon', 'Network and data', 'etherCON (RJ45)', { draw: ethercon, back: 'box', short: 'etherCON' });
  mod('optical', 'Network and data', 'opticalCON fibre', { mm: 90, draw: optical, back: 'fibre', short: 'fibre' });
  mod('usb', 'Network and data', 'USB', { mm: 60, draw: usb, back: 'box', short: 'USB' });
  mod('hdmi', 'Network and data', 'HDMI', { mm: 60, draw: hdmi, back: 'box', short: 'HDMI' });
  mod('bnc', 'RF, clock and video', 'BNC (RF, clock, video)', { mm: 60, draw: bnc, back: 'bnc', short: 'BNC' });
  mod('pc-in', 'Power', 'powerCON inlet (blue)', { draw: (F, x, y, s) => powercon(F, x, y, s, '#2b64b8'), back: 'mains', short: 'powerCON in' });
  mod('pc-out', 'Power', 'powerCON outlet (white)', { draw: (F, x, y, s) => powercon(F, x, y, s, '#d9dbd6'), back: 'mains', short: 'powerCON out' });
  mod('true1-in', 'Power', 'powerCON TRUE1 inlet', { draw: (F, x, y, s) => true1(F, x, y, s, true), back: 'mains', short: 'TRUE1 in' });
  mod('true1-out', 'Power', 'powerCON TRUE1 outlet', { draw: (F, x, y, s) => true1(F, x, y, s, false), back: 'mains', short: 'TRUE1 out' });
  mod('iec', 'Power', 'IEC C13 outlet', { mm: 60, draw: iec, back: 'mains', short: 'IEC' });
  mod('uk13', 'Power', '13A socket (UK)', { ...wide, mm: 55, draw: uk13, back: 'mainsbox', short: '13A socket' });
  mod('cee16-in', 'Power', '16A inlet (blue CEE)', { ...wide, mm: 95, draw: (F, x, y, s) => cee16(F, x, y, s, true), back: 'mainsbox', short: '16A in' });
  mod('cee16-out', 'Power', '16A outlet (blue CEE)', { ...wide, mm: 95, draw: (F, x, y, s) => cee16(F, x, y, s, false), back: 'mainsbox', short: '16A out' });
  mod('nema', 'Power', 'Edison duplex (US)', { span: 2, cols: 1, mm: 60, fits: (u) => u, draw: nema, back: 'mainsbox', short: 'Edison duplex' });
  mod('multi', 'Multipins', 'Audio multipin (37 pin type)', { ...wide, mm: 130, draw: multi, back: 'tail', short: 'multipin' });
  mod('multi-ww', 'Multipins', 'Whirlwind MASS multipin (American)', { ...wide, mm: 150, draw: (F, x, y, s) => SP.massConn(F, x, y, 72 * s), back: 'tail', short: 'Whirlwind MASS' });
  mod('multi19', 'Multipins', '19 pin multipin (6 mains circuits)', { ...wide, mm: 130, draw: multi19, back: 'tail', short: '19 pin multipin' });
  mod('blank', 'Plain plates', 'Blank plate', { ...plain, short: 'blank' });
  mod('brush', 'Plain plates', 'Brush plate (cables through)', { ...plain, over: brush, back: 'brush', short: 'brush' });
  mod('vent', 'Plain plates', 'Vented plate', { ...plain, over: vent, back: 'vent', short: 'vent' });
  mod('gland', 'Plain plates', 'Cable gland', { ...plain, mm: 40, over: gland, back: 'gland', short: 'gland' });

  const MOD = new Map(MODS.map((m) => [m.id, m]));
  const GROUPS = [...new Set(MODS.map((m) => m.group))];
  const spanOf = (e) => MOD.get(e.k).span;
  const used = (mods) => mods.reduce((a, e) => a + spanOf(e), 0);
  const capOf = (k, u) => MOD.get(k).fits(u);

  /* --------------------------------------------------------------- layout */

  // where each plate sits, left to right, in panel pixels
  function plates(d) {
    let at = 0;
    return d.modules.map((e, i) => {
      const m = MOD.get(e.k), x = X0 + at * PITCH;
      at += m.span;
      return { e, m, i, x, w: m.span * PITCH };
    });
  }
  // the middle of each connector on a plate, and its size
  function spots(p, u) {
    const H = u * UW, labelled = 24, rows = u, cols = p.m.cols;
    if (!cols) return [];
    const n = Math.min(p.e.n, capOf(p.e.k, u));
    const rowH = (H - labelled - 4) / rows;
    const s = u === 1 ? 0.86 : 1;
    const out = [];
    const all = p.m.fits(u);
    for (let k = 0; k < all; k++) {
      const r = Math.floor(k / cols), c = k % cols;
      // a single connector on a tall plate sits in the middle of it
      const y = all === 1 ? labelled + (H - labelled - 4) / 2 : labelled + (r + 0.5) * rowH - (u === 1 ? 5 : 6);
      // a pair sits a touch in from the edges of its plate
      out.push({ x: p.x + (p.w * (c + 0.5)) / cols + (cols === 2 ? (c ? -2 : 2) : 0), y, s, empty: k >= n });
    }
    return out;
  }

  const LOOK = {
    black: { panel: '#131418', plate: '#1d1f24', edge: '#050506', text: '#eef0ee', faint: '#c9ccd1' },
    grey: { panel: '#868c94', plate: '#9ca2a9', edge: '#62676f', text: '#121316', faint: '#202227' },
  };

  function front(p, d) {
    const look = LOOK[d.finish] || LOOK.black;
    p.panel(look.panel, { finish: 'satin' });
    const F = SP.rackUnits.frame(p, 1200);
    const H = d.u * UW;
    const count = {};
    const list = plates(d);
    list.forEach(({ e, m, x, w }) => {
      F.rect(x + 2, 3, w - 4, H - 6, look.plate, { r: 4, stroke: look.edge, sw: 1.4 });
      [[x + 9, 10], [x + w - 9, 10], [x + 9, H - 10], [x + w - 9, H - 10]].forEach(([sx, sy]) => screw(F, sx, sy, 3.4));
      if (e.t) {
        F.rect(x + 18, 6, w - 36, 16, '#f1f0ea', { r: 2 });
        F.text(e.t.toUpperCase(), x + w / 2, 14.5, 11, '#17181b', { max: w - 42, font: 'cond' });
      }
      if (m.over) m.over(F, x + 2, e.t ? 22 : 3, w - 4, H - (e.t ? 25 : 6));
    });
    list.forEach((pl) => {
      spots(pl, d.u).forEach((c) => {
        if (c.empty) {
          // an unused space has a blanking plate over its hole
          const bw = pl.m.span > 1 ? 130 : 52 * c.s, bh = 62 * c.s;
          F.rect(c.x - bw / 2, c.y - bh / 2, bw, bh, look.panel, { r: 8, stroke: look.edge, sw: 1.2 });
          screw(F, c.x - bw / 2 + 9, c.y - bh / 2 + 9, 2.6); screw(F, c.x + bw / 2 - 9, c.y + bh / 2 - 9, 2.6);
          return;
        }
        count[pl.e.k] = (count[pl.e.k] || 0) + 1;
        pl.m.draw(F, c.x, c.y, c.s);
        // numbered by kind across the panel, left to right
        const big = pl.m.span > 1 && pl.m.fits(d.u) === 1;
        const ny = big ? H - 12 : c.y + 43 * c.s + (d.u === 1 ? 0 : 1);
        F.text(String(count[pl.e.k]), big ? c.x + pl.w / 2 - 24 : c.x, ny, d.u === 1 ? 10.5 : 12, look.text, { font: 'cond' });
      });
    });
    F.ears();
  }

  // the backs of the connectors, for the rear view (seen from behind)
  function rearShape(F, kind, x, y, s) {
    const tag = (dx, dy, col = '#c9a54a') => F.rect(x + (dx - 3) * s, y + (dy - 6) * s, 6 * s, 12 * s, col, { r: 1 });
    const can = (r, col = '#8d9197') => { F.circle(x, y, r * s, col, { stroke: '#3c3f45', sw: 1.4 }); F.circle(x, y, r * 0.66 * s, '#2b2d31'); };
    if (kind === 'xlr' || kind === 'xlr5') { can(25); (kind === 'xlr5' ? XLR5 : XLR3).forEach(([dx, dy]) => F.circle(x + dx * s, y + dy * s, 2.8 * s, '#d9b864')); }
    else if (kind === 'jack') { can(18); tag(-8, 0); tag(8, 0); }
    else if (kind === 'nl4' || kind === 'nl8') { const n = kind === 'nl8' ? 8 : 4, r = kind === 'nl8' ? 40 : 29; can(r, '#22345f'); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + PI / 4; screw(F, x + Math.cos(a) * r * 0.45 * s, y + Math.sin(a) * r * 0.45 * s, 3.4 * s); } }
    else if (kind === 'box') { F.rect(x - 24 * s, y - 20 * s, 48 * s, 40 * s, '#23252a', { r: 4, stroke: '#6b6f76', sw: 1.2 }); F.rect(x - 12 * s, y - 8 * s, 24 * s, 17 * s, '#050506'); }
    else if (kind === 'fibre') { can(22); F.rect(x - 4 * s, y - 4 * s, 8 * s, 40 * s, '#e3b71c', { r: 3 }); }
    else if (kind === 'bnc') { can(16); F.circle(x, y, 4 * s, '#d9b864'); }
    else if (kind === 'mains') { can(29, '#26282d'); tag(-9, 2); tag(9, 2); tag(0, -10); }
    else if (kind === 'mainsbox') { F.rect(x - 58 * s, y - 46 * s, 116 * s, 92 * s, '#2b2d32', { r: 8, stroke: '#6b6f76', sw: 1.4 }); [['#7a4a26', -28], ['#2f9a3c', 0], ['#2a62b5', 28]].forEach(([col, dx]) => { F.rect(x + (dx - 8) * s, y - 8 * s, 16 * s, 26 * s, col, { r: 2 }); screw(F, x + dx * s, y + 5 * s, 4 * s); }); }
    else if (kind === 'tail') { can(62); F.circle(x, y, 26 * s, '#1c1d20', { stroke: '#2e3036', sw: 6 }); F.rect(x - 14 * s, y, 28 * s, 80 * s, '#16171a'); }
  }
  function rear(p, d) {
    const F = SP.rackUnits.frame(p, 1200);
    const H = d.u * UW;
    F.rect(X0, 4, X1 - X0, H - 8, '#34373d', { r: 4, stroke: '#1b1c20', sw: 1.4 });
    plates(d).forEach((pl) => {
      const mx = 1200 - pl.x - pl.w; // left and right swap, seen from behind
      F.rect(mx + 2, 6, pl.w - 4, H - 12, '#44484f', { r: 3, stroke: '#2a2c31', sw: 1.2 });
      if (pl.m.back === 'brush') brush(F, mx + 2, 3, pl.w - 4, H - 6);
      else if (pl.m.back === 'vent') vent(F, mx + 2, 3, pl.w - 4, H - 6);
      else if (pl.m.back === 'gland') gland(F, mx + 2, 3, pl.w - 4, H - 6);
      else spots(pl, d.u).forEach((c) => { if (!c.empty) rearShape(F, pl.m.back, 1200 - c.x, c.y, c.s); });
    });
    // the bar the cables are tied back to
    [X0 + 8, X1 - 14].forEach((x) => F.rect(x, H - 26, 6, 20, '#9ea2a9'));
    F.rect(X0 + 4, H - 22, X1 - X0 - 8, 7, '#c4c7cd', { r: 3.5 });
  }

  const depth = (d) => Math.max(20, ...d.modules.map((e) => MOD.get(e.k).mm));
  // what is on it, said in one line
  const summary = (d) => {
    const n = new Map();
    d.modules.forEach((e) => { const m = MOD.get(e.k); if (m.cols) n.set(e.k, (n.get(e.k) || 0) + Math.min(e.n, m.fits(d.u))); });
    return [...n].map(([k, q]) => `${q} × ${MOD.get(k).short}`).join(', ') || 'Plain plates';
  };

  /* -------------------------------------------------------------- presets */

  const M = (k, n, t) => ({ k, n, t: t || '' });
  const PRESETS = [
    ['2U stage panel: 16 XLR in, 8 out', 2, [M('xlr-f', 4, 'Inputs'), M('xlr-f', 4), M('xlr-f', 4), M('xlr-f', 4), M('xlr-m', 4, 'Outputs'), M('xlr-m', 4), M('ethercon', 2, 'Network'), M('blank', 0)]],
    ['1U with 16 XLR out', 1, [M('xlr-m', 2, 'Out'), M('xlr-m', 2), M('xlr-m', 2), M('xlr-m', 2), M('xlr-m', 2), M('xlr-m', 2), M('xlr-m', 2), M('xlr-m', 2)]],
    ['2U power and data', 2, [M('pc-in', 1, 'Mains in'), M('true1-out', 4, 'Mains out'), M('true1-out', 4), M('pc-out', 4), M('ethercon', 4, 'Network'), M('optical', 2, 'Fibre'), M('bnc', 4, 'Clock'), M('brush', 0)]],
    ['2U amp tails: speakON NL4 and NL8', 2, [M('nl4', 4, 'Tops'), M('nl4', 4), M('nl4', 4, 'Subs'), M('nl8', 2, 'Flown'), M('nl8', 2), M('xlr-f', 4, 'Signal'), M('xlr-m', 4, 'Link'), M('ethercon', 2, 'Control')]],
    ['3U front of house panel', 3, [M('xlr-f', 6, 'In'), M('xlr-f', 6), M('xlr-m', 6, 'Out'), M('ethercon', 4, 'Network'), M('bnc', 6, 'RF / clock'), M('uk13', 1, '13A'), M('true1-in', 1, 'Mains in')]],
  ];

  // what may be stored: known plates, sensible counts, no more than fit
  function clean(d) {
    const u = Math.max(1, Math.min(3, Math.round(+d.u) || 2));
    let room = SPACES;
    const modules = (Array.isArray(d.modules) ? d.modules : []).slice(0, SPACES).map((e) => {
      const m = e && MOD.get(e.k);
      if (!m || m.minU > u || m.span > room) return null;
      room -= m.span;
      const max = m.fits(u);
      return { k: m.id, n: max ? Math.max(1, Math.min(max, Math.round(+e.n) || max)) : 0, t: String(e.t || '').slice(0, 16) };
    }).filter(Boolean);
    return { kind: 'panel', u, finish: d.finish === 'grey' ? 'grey' : 'black', modules, img: null, half: false, ears: true };
  }

  /* ------------------------------------------------------------ the dialog */

  let dlg = null, st = null;
  const q = (sel) => dlg.querySelector(sel);
  const field = (n) => dlg.querySelector(`[data-p="${n}"]`);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const options = (u, sel) => GROUPS.map((g) => {
    const list = MODS.filter((m) => m.group === g);
    return `<optgroup label="${g}">${list.map((m) => `<option value="${m.id}"${m.id === sel ? ' selected' : ''}${m.minU > u ? ' disabled' : ''}>${esc(m.name)}${m.minU > u ? ` (${m.minU}U and up)` : ''}${m.span > 1 ? ', 2 spaces' : ''}</option>`).join('')}</optgroup>`;
  }).join('');

  function rows() {
    const ul = q('.io-list');
    ul.innerHTML = st.modules.map((e, i) => {
      const m = MOD.get(e.k), max = m.fits(st.u), who = `plate ${i + 1}, ${m.name}`;
      const qty = max > 1 ? `<span class="qty"><button type="button" data-io="less" data-i="${i}" aria-label="One fewer on ${esc(who)}">−</button><b>${e.n}</b><button type="button" data-io="more" data-i="${i}" aria-label="One more on ${esc(who)}">+</button></span>` : '<span class="qty"></span>';
      return `<li class="${st.sel === i ? 'sel' : ''}" data-row="${i}"><select data-io="kind" data-i="${i}" aria-label="Kind of ${esc(who)}">${options(st.u, e.k)}</select>${qty}<input type="text" data-io="label" data-i="${i}" value="${esc(e.t)}" maxlength="16" placeholder="Label" aria-label="Label for ${esc(who)}" autocomplete="off"/><span class="io-move"><button type="button" data-io="left" data-i="${i}" aria-label="Move ${esc(who)} left"${i ? '' : ' disabled'}>◀</button><button type="button" data-io="right" data-i="${i}" aria-label="Move ${esc(who)} right"${i < st.modules.length - 1 ? '' : ' disabled'}>▶</button><button type="button" class="x" data-io="drop" data-i="${i}" aria-label="Remove ${esc(who)}">×</button></span></li>`;
    }).join('') || '<li class="none muted">No plates yet.</li>';
  }

  // the panel as it will look, with the chosen plate ringed
  function preview() {
    const cv = SP.rackPaint({ id: 'io-preview', u: st.u, draw: (p) => {
      front(p, st);
      const pl = plates(st)[st.sel];
      if (pl) { const F = SP.rackUnits.frame(p, 1200); F.rect(pl.x + 2, 3, pl.w - 4, st.u * UW - 6, null, { r: 4, stroke: '#ffb020', sw: 4 }); }
    } }, 34).canvas;
    q('[data-view="front"]').replaceChildren(cv);
    const back = SP.rackPaint({ id: 'io-preview-back', u: st.u, draw: (p) => {
      p.rect(0.87, 0.04, p.w - 1.74, p.h - 0.08, '#2a2c31', { r: 0.05 });
      [1.05, p.w - 1.05].forEach((x) => [0.22, p.h - 0.22].forEach((y) => p.screw(x, y, 0.08, '#9ea2a9')));
      rear(p, st);
    } }, 34).canvas;
    q('[data-view="rear"]').replaceChildren(back);
  }

  function draw() {
    rows();
    preview();
    const room = SPACES - used(st.modules);
    q('.io-room').textContent = `${SPACES - room} of ${SPACES} spaces used.`;
    const add = field('add');
    add.innerHTML = `<option value="">${room ? '+ Add a plate…' : 'The panel is full'}</option>${room ? options(st.u, null) : ''}`;
    add.value = '';
    add.disabled = !room;
    q('[data-own="save"]').disabled = !st.modules.length;
  }

  const note = (msg) => { q('.own-note').textContent = msg || ''; };

  function addPlate(k) {
    const m = MOD.get(k);
    if (used(st.modules) + m.span > SPACES) { note("There isn't room for a two space plate. Take one off first."); return draw(); }
    st.modules.push({ k, n: m.fits(st.u), t: '' });
    st.sel = st.modules.length - 1;
    note('');
    draw();
  }
  function changeKind(i, k) {
    const m = MOD.get(k), e = st.modules[i];
    if (used(st.modules) - spanOf(e) + m.span > SPACES) { note("There isn't room for a two space plate there."); return draw(); }
    // a full plate stays full, whatever goes on it
    const max = m.fits(st.u), full = e.n === capOf(e.k, st.u);
    st.modules[i] = { k, n: max && !full ? Math.max(1, Math.min(e.n || max, max)) : max, t: e.t };
    st.sel = i;
    note('');
    draw();
  }
  function setSize(u) {
    const old = st.u;
    st.u = u;
    const gone = st.modules.filter((e) => MOD.get(e.k).minU > u);
    st.modules = st.modules.filter((e) => MOD.get(e.k).minU <= u).map((e) => {
      const full = e.n === capOf(e.k, old), max = capOf(e.k, u);
      return { ...e, n: max ? (full ? max : Math.max(1, Math.min(e.n, max))) : 0 };
    });
    st.sel = null;
    draw();
    note(gone.length ? `Taken off, too tall for ${u}U: ${[...new Set(gone.map((e) => MOD.get(e.k).name))].join(', ')}.` : '');
  }
  function preset(i) {
    const [name, u, list] = PRESETS[i];
    const typed = field('name').value.trim();
    st.u = u;
    st.modules = list.map((e) => ({ k: e.k, n: e.n, t: e.t }));
    st.sel = null;
    if (!typed || PRESETS.some((p) => p[0] === typed)) field('name').value = name;
    field('u').value = String(u);
    note('');
    draw();
  }

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'dlg dlg-own dlg-distro dlg-io';
    dlg.innerHTML = `<div class="rkb-head"><h2></h2><button type="button" class="icon-btn" data-own="close" aria-label="Close">×</button></div>
      <div class="own-body">
        <div class="own-form dist-form">
          <label class="fld own-name"><span class="lbl">Name</span><input type="text" data-p="name" maxlength="40" placeholder="Stage left I/O" autocomplete="off"/></label>
          <label class="fld"><span class="lbl">Size</span><select data-p="u"><option value="1">1U</option><option value="2">2U</option><option value="3">3U</option></select></label>
          <label class="fld"><span class="lbl">Finish</span><select data-p="finish"><option value="black">Black</option><option value="grey">Grey</option></select></label>
          <label class="fld dist-start"><span class="lbl">Ready made</span><select data-p="preset"><option value="">Start from a ready made one…</option>${PRESETS.map((p, i) => `<option value="${i}">${esc(p[0])}</option>`).join('')}</select></label>
        </div>
        <div class="dist-views"><figure><figcaption>Front. Tap a plate to pick it.</figcaption><div data-view="front"></div></figure><figure><figcaption>Back</figcaption><div data-view="rear"></div></figure></div>
        <p class="own-note" aria-live="polite"></p>
        <h3 class="io-h">Plates, left to right <span class="io-room muted"></span></h3>
        <ul class="io-list"></ul>
        <select data-p="add" class="io-add" aria-label="Add a plate"></select>
      </div>
      <div class="dlg-actions"><button type="button" data-own="del" class="danger">Delete panel</button><span class="rkb-space"></span><button type="button" data-own="close">Cancel</button><button type="button" data-own="save" class="primary">Save panel</button></div>`;
    document.body.appendChild(dlg);

    dlg.addEventListener('click', (e) => {
      // a tap on the picture picks the plate under it
      const cv = e.target.closest('[data-view="front"] canvas');
      if (cv) {
        const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 1200;
        const pl = plates(st).find((p) => x >= p.x && x < p.x + p.w);
        st.sel = pl ? pl.i : null;
        rows(); preview();
        const row = st.sel != null && q(`[data-row="${st.sel}"]`);
        if (row) row.scrollIntoView({ block: 'nearest' });
        return;
      }
      const b = e.target.closest('button');
      if (!b) return;
      const act = b.dataset.io;
      if (act) {
        const i = +b.dataset.i, m = st.modules[i];
        if (act === 'less') m.n = Math.max(1, m.n - 1);
        else if (act === 'more') m.n = Math.min(capOf(m.k, st.u), m.n + 1);
        else if (act === 'drop') { st.modules.splice(i, 1); st.sel = null; note(''); return draw(); }
        else if (act === 'left' || act === 'right') {
          const j = i + (act === 'left' ? -1 : 1);
          [st.modules[i], st.modules[j]] = [st.modules[j], st.modules[i]];
          st.sel = j;
          return draw();
        }
        st.sel = i;
        return draw();
      }
      const own = b.dataset.own;
      if (own === 'close') return dlg.close();
      if (own === 'del') {
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; return; }
        const { id, onDelete } = st;
        SP.customUnits.remove(id);
        dlg.close();
        if (onDelete) onDelete(id);
        return;
      }
      if (own === 'save') {
        const d = { id: st.id, kind: 'panel', name: field('name').value.trim() || 'I/O panel', u: st.u, finish: st.finish, modules: st.modules };
        const ok = SP.customUnits.add(d);
        const done = st.onSave;
        dlg.close();
        if (done) done(st.id, ok);
      }
    });
    dlg.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.p === 'u') setSize(+t.value);
      else if (t.dataset.p === 'finish') { st.finish = t.value; preview(); }
      else if (t.dataset.p === 'preset') { if (t.value !== '') preset(+t.value); t.value = ''; }
      else if (t.dataset.p === 'add' && t.value) addPlate(t.value);
      else if (t.dataset.io === 'kind') changeKind(+t.dataset.i, t.value);
    });
    dlg.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.io !== 'label') return;
      st.modules[+t.dataset.i].t = t.value.slice(0, 16);
      preview();
    });
  }

  function open(id, onSave, onDelete) {
    if (!dlg) build();
    const old = id ? SP.customUnits.get(id) : null;
    st = {
      id: old ? old.id : SP.customUnits.newId(), onSave, onDelete, sel: null,
      u: old ? old.u : 2, finish: old ? old.finish : 'black',
      modules: old ? old.modules.map((e) => ({ ...e })) : [],
    };
    q('h2').textContent = old ? `Edit ${old.name}` : 'Build an I/O panel';
    field('name').value = old ? old.name : '';
    field('u').value = String(st.u);
    field('finish').value = st.finish;
    const del = q('[data-own="del"]');
    del.hidden = !old; del.textContent = 'Delete panel'; del.dataset.sure = '';
    note('');
    dlg.showModal();
    if (old) draw();
    else preset(0);
  }

  SP.ioPanel = { clean, front, rear, depth, summary, open, MODS, PRESETS };
})();
