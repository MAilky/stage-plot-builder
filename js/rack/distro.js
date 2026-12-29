// Power distro builder (Mike, 27 Dec): pick the size in U, what goes on the
// front and the back (inlets, outlets, trips, meters and a voltage screen), for
// UK/EU 230 V or US/Canada 120 V. The parts lay themselves out on the panels.
// Distros are kept like your own units (custom.js) and saved inside plot files.
//   SP.distro.open(id or null, onSave, onDelete)
(function () {
  const SP = (window.SP = window.SP || {});
  const art = SP.mainsArt;
  const UW = 110.5; // 1U in panel pixels (1200 = 19in)
  const WHITE = '#eef0ee';
  const FAINT = 'rgba(232,234,232,0.72)';
  const TAU = Math.PI * 2;

  const label = (F, s, x, y, size = 7.5, col = FAINT) => F.text(s, x, y, size, col);

  /* ------------------------------------------------------------ connectors */

  // a CEE inlet shows brass pins where the socket has holes
  function cee(F, x, y, r, col, inlet) {
    art.cee(F, x, y, r, col);
    if (!inlet) return;
    const n = col === '#c0282c' ? 5 : 3;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * TAU; F.circle(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, r * 0.085, '#d8b35a', { stroke: '#7a5c1e', sw: 1 }); }
  }
  function powercon(F, x, y, col) {
    F.circle(x, y, 33, col, { stroke: '#0d0e11', sw: 3 });
    F.circle(x, y, 22, '#14161a');
    [[-9, 2], [9, 2], [0, -10]].forEach(([dx, dy]) => F.rect(x + dx - 2.5, y + dy - 6, 5, 12, '#c9a54a'));
    F.rect(x - 6, y - 38, 12, 9, col, { r: 2 });
    art.screw(F, x - 34, y - 34, 4); art.screw(F, x + 34, y + 34, 4);
  }
  function iec(F, x, y) {
    F.rect(x - 34, y - 28, 68, 56, '#111216', { r: 9, stroke: '#4a4d54', sw: 1.6 });
    [[-16, 4], [16, 4], [0, -12]].forEach(([dx, dy]) => F.rect(x + dx - 3, y + dy - 7, 6, 15, '#030304', { r: 1 }));
  }
  function schuko(F, x, y) {
    F.rect(x - 68, y - 68, 136, 136, '#26282d', { r: 12, stroke: '#4a4d54', sw: 1.6 });
    F.circle(x, y, 56, '#141518', { stroke: '#3a3d44', sw: 3 });
    [-22, 22].forEach((dx) => F.circle(x + dx, y, 9, '#030304'));
    [-50, 44].forEach((dy) => F.rect(x - 6, y + dy, 12, 8, '#c9ccd1'));
    art.screw(F, x - 58, y - 58, 4); art.screw(F, x + 58, y + 58, 4);
  }
  // a Cam-Lok style single pole: a coloured insulator, a pin (in) or a socket (out)
  function cam(F, x, y, r, col, inlet) {
    F.rect(x - r * 1.05, y - r * 1.05, r * 2.1, r * 2.1, '#1d1e22', { r: r * 0.16, stroke: '#43464d', sw: 1.4 });
    F.circle(x, y, r * 0.86, col, { stroke: '#08090b', sw: 2.4 });
    F.circle(x, y, r * 0.52, 'rgba(0,0,0,0.35)');
    if (inlet) F.circle(x, y, r * 0.3, '#d8b35a', { stroke: '#7a5c1e', sw: 2 });
    else { F.circle(x, y, r * 0.34, '#0a0b0d', { stroke: '#b9952f', sw: 3 }); }
    F.rect(x - 3, y - r * 0.86, 6, r * 0.24, '#101114');
  }
  const CAM3 = [['G', '#1e8a3c'], ['N', '#e8e8e4'], ['X', '#17181b'], ['Y', '#c22a2a'], ['Z', '#2356b8']];
  const CAM1 = CAM3.slice(0, 4);
  const LOCK = [['E', '#4f9b3a'], ['N', '#2a62b5'], ['L1', '#7a4a26'], ['L2', '#1a1a1c'], ['L3', '#8a8e95']];
  const camRow = (F, x, y, w, set, r, inlet) => {
    const step = w / set.length;
    set.forEach(([t, col], i) => {
      const cx = x - w / 2 + step * (i + 0.5);
      cam(F, cx, y - 8, r, col, inlet);
      label(F, t, cx, y + r * 1.05 + 4, 8, WHITE);
    });
  };
  // American straight blade duplex, mounted on its side
  function edison(F, x, y) {
    F.rect(x - 86, y - 38, 172, 76, '#26282d', { r: 8, stroke: '#4a4d54', sw: 1.6 });
    [-40, 40].forEach((dx) => {
      F.circle(x + dx, y, 32, '#18191d');
      F.rect(x + dx - 15, y - 18, 7, 21, '#030304', { r: 1 });
      F.rect(x + dx + 8, y - 16, 6, 17, '#030304', { r: 1 });
      F.rect(x + dx - 20, y - 11, 13, 6, '#030304', { r: 1 }); // the 20A neutral's tee
      F.circle(x + dx, y + 16, 6.5, '#030304');
    });
    art.screw(F, x, y, 4);
  }
  // twist-lock: curved slots round the face
  function twist(F, x, y, r, n, inlet) {
    F.rect(x - r * 1.08, y - r * 1.08, r * 2.16, r * 2.16, '#202227', { r: r * 0.2, stroke: '#454952', sw: 1.4 });
    F.circle(x, y, r, '#2a2c31', { stroke: '#0c0d10', sw: 2.4 });
    F.circle(x, y, r * 0.78, '#17181c');
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * TAU;
      const px = x + Math.cos(a) * r * 0.46, py = y + Math.sin(a) * r * 0.46;
      const q = a + Math.PI / 2;
      F.line(px - Math.cos(q) * r * 0.16, py - Math.sin(q) * r * 0.16, px + Math.cos(q) * r * 0.16, py + Math.sin(q) * r * 0.16, inlet ? '#d8b35a' : '#030304', r * 0.13);
    }
    F.circle(x, y, r * 0.11, '#101114', { stroke: '#8d929b', sw: 1.4 });
  }
  function socapex(F, x, y) {
    F.rect(x - 74, y - 74, 148, 148, '#2b2d32', { r: 14, stroke: '#4c5058', sw: 1.6 });
    F.circle(x, y, 60, '#9a9ea5', { stroke: '#4a4d53', sw: 3 });
    F.circle(x, y, 47, '#1a1b1f', { stroke: '#63666d', sw: 3 });
    const ring = (n, rr, off = 0) => { for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; F.circle(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 3.8, '#c9a54a'); } };
    ring(12, 35); ring(6, 19, 0.5); ring(1, 0);
    [-62, 62].forEach((dx) => [-62, 62].forEach((dy) => art.screw(F, x + dx, y + dy, 4.4)));
  }
  function screen(F, x, y, region) {
    const v = region === 'us' ? [['L1', '120', '8.6'], ['L2', '119', '7.1'], ['L3', '121', '9.0']] : [['L1', '231', '18.6'], ['L2', '229', '14.2'], ['L3', '232', '16.9']];
    F.rect(x - 134, y - 42, 268, 84, '#050608', { r: 8, stroke: '#3c4048', sw: 2 });
    F.rect(x - 126, y - 34, 252, 68, '#0a1a2a', { r: 4 });
    v.forEach(([ph, volts, amps], i) => {
      const cx = x - 84 + i * 84;
      F.text(ph, cx, y - 23, 10, '#8fd2ff');
      F.text(`${volts}V`, cx, y - 2, 19, '#eaf6ff', { font: 'mono' });
      F.text(`${amps}A`, cx, y + 21, 13, '#7cf29a', { font: 'mono' });
    });
  }
  const meter = (F, x, y, region) => {
    F.rect(x - 58, y - 30, 116, 52, '#08080a', { r: 5, stroke: 'rgba(255,255,255,0.18)', sw: 1.2 });
    F.text(region === 'us' ? '120V' : '231V', x, y - 4, 20, '#ff4438', { font: 'mono' });
  };
  function breaker(F, x, y, t) {
    F.rect(x - 23, y - 40, 46, 76, '#e6e8ea', { r: 3 });
    F.rect(x - 13, y - 16, 26, 36, '#2d2f34', { r: 2 });
    F.rect(x - 11, y - 14, 22, 16, '#1f5fbf', { r: 2 });
    F.text(t, x, y - 29, 8, '#1c1e22');
  }
  function mainBreaker(F, x, y, t) {
    F.rect(x - 66, y - 46, 132, 92, '#d9dbde', { r: 5, stroke: '#8d9096', sw: 1.4 });
    for (let i = 0; i < 3; i++) F.rect(x - 52 + i * 38, y - 18, 28, 46, '#2a2c31', { r: 3 });
    F.rect(x - 56, y - 6, 112, 14, '#17181b', { r: 4 });
    F.text(t, x, y - 32, 11, '#1c1e22');
  }
  function isolator(F, x, y) {
    F.rect(x - 56, y - 56, 112, 112, '#e8b923', { r: 8 });
    F.circle(x, y, 40, '#c22a2a', { stroke: '#6d1414', sw: 3 });
    F.rect(x - 9, y - 40, 18, 80, '#a11f1f', { r: 7 });
    label(F, 'ON', x, y - 47, 7.5, '#1c1e22'); label(F, 'OFF', x + 46, y, 7.5, '#1c1e22');
  }
  const neons = (F, x, y) => ['L1', 'L2', 'L3'].forEach((t, i) => { F.circle(x - 46 + i * 46, y - 6, 13, '#0c0c0e', { stroke: '#8d9197', sw: 2.4 }); F.led(x - 46 + i * 46, y - 6, '#ff6a2a', 7); label(F, t, x - 46 + i * 46, y + 20, 7.5, WHITE); });
  function usb(F, x, y) {
    [-20, 20].forEach((dx) => F.rect(x + dx - 14, y - 8, 28, 14, '#2a6fd0', { r: 2, stroke: '#aeb3ba', sw: 1.6 }));
  }
  function netPort(F, x, y) {
    F.rect(x - 30, y - 30, 60, 60, '#3a3d44', { r: 6 });
    F.rect(x - 17, y - 14, 34, 28, '#08090b', { r: 2 });
    F.rect(x - 7, y - 20, 14, 8, '#08090b');
  }

  /* ----------------------------------------------------------------- parts */

  // [id, name in the list, region, kind, width, height, draw(F, x, y, n, region), label under it]
  const P = [];
  const part = (id, name, region, kind, w, h, draw, tag) => P.push({ id, name, region, kind, w, h, draw, tag });
  const inl = (col, r, tag) => (F, x, y) => { cee(F, x, y - 6, r, col, true); label(F, tag, x, y + r * 1.12 + 6, 9, WHITE); };
  const out = (col, r) => (F, x, y, n) => { cee(F, x, y - 6, r, col, false); label(F, 'OUT ' + n, x, y + r * 1.12 + 6, 8.5, WHITE); };
  const BLUE = '#1f5fbf', RED = '#c0282c';

  // UK and Europe
  part('in-cee16', '16A inlet (blue CEE)', 'uk', 'in', 158, 186, inl(BLUE, 62, '16A IN'));
  part('in-cee32', '32A inlet (blue CEE)', 'uk', 'in', 188, 214, inl(BLUE, 74, '32A IN'));
  part('in-cee63', '63A inlet (blue CEE)', 'uk', 'in', 240, 276, inl(BLUE, 98, '63A IN'));
  part('in-cee32-3', '32A three phase inlet (red)', 'uk', 'in', 206, 236, inl(RED, 82, '32A 3PH IN'));
  part('in-cee63-3', '63A three phase inlet (red)', 'uk', 'in', 250, 286, inl(RED, 102, '63A 3PH IN'));
  part('in-cee125-3', '125A three phase inlet (red)', 'uk', 'in', 330, 378, inl(RED, 136, '125A 3PH IN'));
  part('in-lock', 'Powerlock 400A inlets (5)', 'uk', 'in', 830, 200, (F, x, y) => camRow(F, x, y - 6, 830, LOCK, 70, true));
  part('out-13a', '13A socket (UK)', 'uk', 'out', 154, 178, (F, x, y, n) => { art.uk(F, x, y - 9, 1.5); label(F, 'OUT ' + n, x, y + 80, 8.5, WHITE); });
  part('out-schuko', 'Schuko socket', 'uk', 'out', 146, 174, (F, x, y, n) => { schuko(F, x, y - 8); label(F, 'OUT ' + n, x, y + 78, 8.5, WHITE); });
  part('out-cee16', '16A socket (blue CEE)', 'uk', 'out', 158, 186, out(BLUE, 62));
  part('out-cee32', '32A socket (blue CEE)', 'uk', 'out', 188, 214, out(BLUE, 74));
  part('out-cee32-3', '32A three phase socket (red)', 'uk', 'out', 206, 236, out(RED, 82));
  part('out-cee63-3', '63A three phase socket (red)', 'uk', 'out', 250, 286, out(RED, 102));
  part('out-lock', 'Powerlock link out (5)', 'uk', 'out', 830, 200, (F, x, y) => camRow(F, x, y - 6, 830, LOCK, 70, false));

  // US and Canada
  part('in-cam3', 'Camlock set, three phase (G N X Y Z)', 'us', 'in', 690, 184, (F, x, y) => { camRow(F, x, y - 4, 690, CAM3, 62, true); });
  part('in-cam1', 'Camlock set, single phase (G N X Y)', 'us', 'in', 552, 184, (F, x, y) => camRow(F, x, y - 4, 552, CAM1, 62, true));
  part('out-cam3', 'Camlock pass through, three phase', 'us', 'out', 690, 184, (F, x, y) => camRow(F, x, y - 4, 690, CAM3, 62, false));
  part('out-cam1', 'Camlock pass through, single phase', 'us', 'out', 552, 184, (F, x, y) => camRow(F, x, y - 4, 552, CAM1, 62, false));
  const tw = (r, n, inlet, t) => (F, x, y, i) => { twist(F, x, y - 9, r, n, inlet); label(F, inlet ? `${t} IN` : `${t}  ${i}`, x, y + r * 1.08 + 3, 8.5, WHITE); };
  part('in-515', 'Edison inlet 15A (NEMA 5-15)', 'us', 'in', 106, 106, tw(40, 3, true, '5-15'));
  part('in-l530', 'L5-30 inlet 30A 120V', 'us', 'in', 146, 174, tw(62, 3, true, 'L5-30'));
  part('in-l1430', 'L14-30 inlet 30A 120/240V', 'us', 'in', 146, 174, tw(62, 4, true, 'L14-30'));
  part('in-l2130', 'L21-30 inlet 30A 120/208V', 'us', 'in', 146, 174, tw(62, 5, true, 'L21-30'));
  part('in-cs', 'California 50A inlet (CS6375)', 'us', 'in', 170, 198, tw(72, 4, true, '50A'));
  part('out-515', 'Edison duplex 20A', 'us', 'out', 184, 100, (F, x, y, n) => { edison(F, x, y - 9); label(F, `${n * 2 - 1}   ·   ${n * 2}`, x, y + 41, 8.5, WHITE); });
  part('out-l520', 'L5-20 socket 20A 120V', 'us', 'out', 104, 106, tw(40, 3, false, 'L5-20'));
  part('out-l620', 'L6-20 socket 20A 208/240V', 'us', 'out', 104, 106, tw(40, 3, false, 'L6-20'));
  part('out-l530', 'L5-30 socket 30A 120V', 'us', 'out', 146, 174, tw(62, 3, false, 'L5-30'));
  part('out-l630', 'L6-30 socket 30A 208/240V', 'us', 'out', 146, 174, tw(62, 3, false, 'L6-30'));
  part('out-l1430', 'L14-30 socket 30A 120/240V', 'us', 'out', 146, 174, tw(62, 4, false, 'L14-30'));
  part('out-l2130', 'L21-30 socket 30A 120/208V', 'us', 'out', 146, 174, tw(62, 5, false, 'L21-30'));
  part('out-cs', 'California 50A socket (CS6364)', 'us', 'out', 170, 198, tw(72, 4, false, '50A'));
  part('cb20', '20A breaker', 'us', 'trip', 54, 96, (F, x, y, n) => { breaker(F, x, y - 6, '20A'); label(F, String(n), x, y + 40, 8, WHITE); });
  part('main-us', 'Main breaker (3 pole)', 'us', 'trip', 140, 100, (F, x, y) => { mainBreaker(F, x, y - 6, '100A MAIN'); });

  // both
  part('in-true1', 'powerCON TRUE1 inlet', 'both', 'in', 74, 106, (F, x, y) => { art.tru1(F, x, y - 9, 30); label(F, 'IN', x, y + 40, 8.5, WHITE); });
  part('in-powercon', 'powerCON inlet (blue)', 'both', 'in', 84, 106, (F, x, y) => { powercon(F, x, y - 8, '#2b64b8'); label(F, 'IN', x, y + 40, 8.5, WHITE); });
  part('out-true1', 'powerCON TRUE1 out', 'both', 'out', 74, 106, (F, x, y, n) => { art.tru1(F, x, y - 9, 30); label(F, 'OUT ' + n, x, y + 40, 8, WHITE); });
  part('out-powercon', 'powerCON out (white)', 'both', 'out', 84, 106, (F, x, y, n) => { powercon(F, x, y - 8, '#d9dbd6'); label(F, 'OUT ' + n, x, y + 40, 8, WHITE); });
  part('out-iec', 'IEC C13 socket', 'both', 'out', 76, 92, (F, x, y, n) => { iec(F, x, y - 9); label(F, String(n), x, y + 34, 8, WHITE); });
  part('out-soca', 'Socapex 19 pin (6 circuits)', 'both', 'out', 156, 182, (F, x, y, n) => { socapex(F, x, y - 9); label(F, 'SOCAPEX ' + n, x, y + 82, 8.5, WHITE); });
  part('mcb', 'Trip (C16 MCB)', 'uk', 'trip', 52, 96, (F, x, y, n) => { breaker(F, x, y - 6, 'C16'); label(F, String(n), x, y + 40, 8, WHITE); });
  part('mcb32', 'Trip (C32 MCB)', 'uk', 'trip', 52, 96, (F, x, y, n) => { breaker(F, x, y - 6, 'C32'); label(F, String(n), x, y + 40, 8, WHITE); });
  part('rcd', 'RCD 30 mA', 'uk', 'trip', 96, 96, (F, x, y) => art.rcd(F, x, y - 6, '30mA RCD'));
  part('isolator', 'Main isolator', 'both', 'trip', 122, 122, (F, x, y) => isolator(F, x, y));
  part('screen', 'Voltage and amps screen', 'both', 'meter', 276, 96, (F, x, y, n, region) => screen(F, x, y, region));
  part('meter', 'Voltmeter', 'both', 'meter', 122, 90, (F, x, y, n, region) => { meter(F, x, y, region); label(F, 'VOLTS', x, y + 34, 8, WHITE); });
  part('neons', 'Phase lamps (L1 L2 L3)', 'both', 'meter', 150, 64, (F, x, y) => neons(F, x, y));
  part('usb', 'USB charger', 'both', 'other', 92, 60, (F, x, y) => { usb(F, x, y - 6); label(F, 'USB 5V', x, y + 18, 7.5); });
  part('net', 'Network monitoring port', 'both', 'other', 76, 98, (F, x, y) => { netPort(F, x, y - 8); label(F, 'MONITOR', x, y + 36, 7.5); });

  const PART = new Map(P.map((p) => [p.id, p]));
  const KINDS = [['in', 'Inlets'], ['meter', 'Screens and meters'], ['trip', 'Trips and isolators'], ['out', 'Outlets'], ['other', 'Other']];
  const ORDER = { in: 0, meter: 1, trip: 2, out: 3, other: 4 };
  const fits = (p, region) => p.region === 'both' || p.region === region;

  /* ---------------------------------------------------------------- layout */

  const list = (side) => {
    const out2 = [];
    side.slice().sort((a, b) => ORDER[PART.get(a.k).kind] - ORDER[PART.get(b.k).kind]).forEach((e) => { for (let i = 0; i < e.n; i++) out2.push(PART.get(e.k)); });
    return out2;
  };
  // Parts of one kind stay together in a block (one row, or a few), and each
  // block goes in the highest, then leftmost, gap it fits.
  function place(items, u) {
    const W = 1084, H = u * UW - 4, G = 10, done = [], out2 = [];
    const blocks = [];
    items.forEach((p) => { const b = blocks[blocks.length - 1]; if (b && b.p === p) b.n += 1; else blocks.push({ p, n: 1 }); });
    const gap = (w, h) => {
      const xs = [0, ...done.map((d) => d.x + d.w + G)].sort((a, b) => a - b);
      const ys = [0, ...done.map((d) => d.y + d.h + G)].sort((a, b) => a - b);
      for (const y of ys) {
        if (y + h > H + 0.5) break;
        for (const x of xs) {
          if (x + w > W + 0.5) break;
          if (!done.some((d) => x < d.x + d.w + G - 0.5 && d.x < x + w + G - 0.5 && y < d.y + d.h + G - 0.5 && d.y < y + h + G - 0.5)) return { x, y };
        }
      }
      return null;
    };
    for (const { p, n } of blocks) {
      let best = null;
      for (let rows2 = 1; rows2 <= n; rows2++) {
        const cols = Math.ceil(n / rows2);
        const w = cols * (p.w + G) - G, h = rows2 * (p.h + G) - G;
        if (h > H + 0.5) break;
        if (w > W + 0.5) continue;
        const at = gap(w, h);
        if (at && (!best || at.y + h < best.y + best.h - 0.5)) best = { ...at, w, h, cols };
      }
      if (!best) return null;
      done.push(best);
      for (let i = 0; i < n; i++) out2.push({ x: best.x + (i % best.cols) * (p.w + G), y: best.y + Math.floor(i / best.cols) * (p.h + G), w: p.w, h: p.h, p });
    }
    return out2;
  }
  const needed = (side) => { for (let u = 1; u <= 12; u++) if (place(list(side), u)) return u; return 13; };

  function paintSide(F, d, side) {
    const items = place(list(d[side]), d.u) || place(list(d[side]), Math.min(12, needed(d[side]))) || [];
    if (!items.length) return;
    const right = Math.max(...items.map((i) => i.x + i.w)), bottom = Math.max(...items.map((i) => i.y + i.h));
    const dx = 58 + (1084 - right) / 2, dy = Math.max(2, (d.u * UW - bottom) / 2);
    const count = {};
    items.forEach((i) => {
      count[i.p.id] = (count[i.p.id] || 0) + 1;
      i.p.draw(F, dx + i.x + i.w / 2, dy + i.y + i.h / 2, count[i.p.id], d.region);
    });
  }

  function front(p, d) {
    p.panel('#17181c', { finish: 'matte' });
    const F = SP.rackUnits.frame(p, 1200);
    F.ears();
    paintSide(F, d, 'front');
  }
  function rear(p, d) {
    const F = SP.rackUnits.frame(p, 1200);
    // ventilation where nothing else is fitted
    if (!d.rear.length) F.vents(300, d.u * UW * 0.3, 600, d.u * UW * 0.4);
    paintSide(F, d, 'rear');
  }

  /* -------------------------------------------------------------- presets */

  const E = (k, n = 1) => ({ k, n });
  const PRESETS = {
    uk: [
      ['63A 3 phase in, 8 powerCON out', 3, [E('in-cee63-3'), E('screen'), E('mcb', 8), E('out-powercon', 8)], [E('out-powercon', 8)]],
      ['32A in, 6 x 16A out', 4, [E('screen'), E('rcd'), E('mcb', 6)], [E('in-cee32'), E('out-cee16', 6)]],
      ['16A in, 13A sockets', 2, [E('meter'), E('rcd'), E('out-13a', 5)], [E('in-cee16'), E('out-13a', 4)]],
      ['32A 3 phase to Socapex', 4, [E('screen'), E('rcd', 3), E('mcb', 12), E('out-soca', 2)], [E('in-cee32-3'), E('out-cee32-3')]],
      ['125A 3 phase distro', 6, [E('in-cee125-3'), E('screen'), E('isolator'), E('rcd', 3), E('mcb32', 9)], [E('out-cee63-3', 2), E('out-cee32-3', 2), E('out-cee16', 6)]],
      ['Powerlock 400A distro', 4, [E('screen'), E('isolator'), E('rcd', 3), E('out-cee63-3', 3)], [E('in-lock'), E('out-lock')]],
      ['powerCON TRUE1 strip', 1, [E('in-true1'), E('mcb'), E('out-true1', 8)], []],
    ],
    us: [
      ['Camlock 3 phase in, 20A Edison out', 4, [E('screen'), E('main-us'), E('cb20', 8), E('out-515', 4)], [E('in-cam3'), E('out-cam3')]],
      ['Camlock single phase, L14-30 out', 4, [E('screen'), E('main-us'), E('cb20', 6), E('out-l1430', 2), E('out-515', 2)], [E('in-cam1'), E('out-cam1')]],
      ['L21-30 in, Edison out', 2, [E('screen'), E('cb20', 6), E('out-515', 3)], [E('in-l2130'), E('out-l2130')]],
      ['L14-30 in, 8 Edison', 2, [E('meter'), E('cb20', 2), E('out-515', 4)], [E('in-l1430')]],
      ['California 50A in, L5-20 out', 2, [E('screen'), E('main-us'), E('cb20', 6), E('out-l520', 6)], [E('in-cs'), E('out-cs')]],
      ['Camlock to Socapex', 4, [E('screen'), E('cb20', 12), E('out-soca', 2)], [E('in-cam3'), E('out-cam3')]],
    ],
  };

  // what may be stored: known parts, sensible counts
  function clean(d) {
    const region = d.region === 'us' ? 'us' : 'uk';
    const side = (a) => (Array.isArray(a) ? a : []).filter((e) => e && PART.has(e.k) && fits(PART.get(e.k), region)).slice(0, 24).map((e) => ({ k: e.k, n: Math.max(1, Math.min(48, Math.round(+e.n) || 1)) }));
    return { kind: 'distro', region, front: side(d.front), rear: side(d.rear), img: null, half: false, ears: true };
  }

  /* ------------------------------------------------------------ the dialog */

  let dlg = null, st = null;
  const REGION_KEY = 'spb.distro.region';
  // the supply used last time, or else a guess from where the device is set up
  const homeRegion = () => {
    try { const r = localStorage.getItem(REGION_KEY); if (r === 'uk' || r === 'us') return r; } catch (e) { /* none */ }
    return /^(America|US|Canada)\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 'us' : 'uk';
  };
  const q = (sel) => dlg.querySelector(sel);
  const field = (n) => dlg.querySelector(`[data-d="${n}"]`);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function addOptions(sel, side) {
    sel.innerHTML = `<option value="">+ Add to the ${side === 'front' ? 'front' : 'back'}…</option>` + KINDS.map(([k, n]) => {
      const opts = P.filter((p) => p.kind === k && fits(p, st.region));
      return `<optgroup label="${n}">${opts.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>`;
    }).join('');
  }
  function rows(side) {
    const ul = q(`[data-list="${side}"]`);
    ul.innerHTML = st[side].map((e, i) => `<li><span class="nm">${esc(PART.get(e.k).name)}</span><span class="qty"><button type="button" data-q="-1" data-side="${side}" data-i="${i}" aria-label="One fewer ${esc(PART.get(e.k).name)}">−</button><b>${e.n}</b><button type="button" data-q="1" data-side="${side}" data-i="${i}" aria-label="One more ${esc(PART.get(e.k).name)}">+</button></span><button type="button" class="x" data-x="${i}" data-side="${side}" aria-label="Remove ${esc(PART.get(e.k).name)}">×</button></li>`).join('') || '<li class="none muted">Nothing yet.</li>';
  }
  function draw() {
    ['front', 'rear'].forEach((side) => {
      rows(side);
      const box = q(`[data-view="${side}"]`);
      const cv = SP.rackPaint({ id: 'distro-preview', u: st.u, draw: (p) => (side === 'front' ? front(p, st) : backPlate(p, st)) }, 34).canvas;
      box.replaceChildren(cv);
    });
    const over = ['front', 'rear'].map((side) => [side, needed(st[side])]).filter(([, u]) => u > st.u);
    const msg = over.map(([side, u]) => (u > 12 ? `The ${side === 'front' ? 'front' : 'back'} has more than fits in 12U.` : `The ${side === 'front' ? 'front' : 'back'} needs ${u}U.`)).join(' ');
    q('.own-note').textContent = msg;
    q('[data-own="grow"]').hidden = !over.length || Math.max(...over.map(([, u]) => u)) > 12;
    q('[data-own="grow"]').dataset.u = over.length ? String(Math.max(...over.map(([, u]) => u))) : '';
    q('[data-own="save"]').disabled = !st.front.length && !st.rear.length;
  }
  // the back as the rear view draws it
  function backPlate(p, d) {
    const w = p.w, h = p.h;
    p.rect(0.87, 0.04, w - 1.74, h - 0.08, p.grad(0, 0, 0, h, [[0, '#4a4d53'], [0.08, '#35373c'], [1, '#222327']]), { r: 0.05 });
    [1.05, w - 1.05].forEach((x) => [0.22, h - 0.22].forEach((y) => p.screw(x, y, 0.08, '#9ea2a9')));
    rear(p, d);
  }

  function preset(i) {
    const [name, u, f, r] = PRESETS[st.region][i];
    const typed = field('name').value.trim();
    st.u = u;
    st.front = f.map((e) => ({ ...e }));
    st.rear = r.map((e) => ({ ...e }));
    if (!typed || Object.values(PRESETS).some((l) => l.some((p) => p[0] === typed))) field('name').value = name;
    field('u').value = String(u);
    draw();
  }
  function setRegion(region) {
    st.region = region;
    const before = st.front.length + st.rear.length;
    st.front = st.front.filter((e) => fits(PART.get(e.k), region));
    st.rear = st.rear.filter((e) => fits(PART.get(e.k), region));
    field('preset').innerHTML = '<option value="">Start from a ready made one…</option>' + PRESETS[region].map((p, i) => `<option value="${i}">${esc(p[0])}</option>`).join('');
    ['front', 'rear'].forEach((side) => addOptions(q(`[data-add="${side}"]`), side));
    draw();
    if (st.front.length + st.rear.length < before) q('.own-note').textContent = 'Parts for the other supply were taken off.';
  }

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'dlg dlg-own dlg-distro';
    const side = (k, t) => `<section><h3>${t}</h3><ul class="dist-list" data-list="${k}"></ul><select data-add="${k}" aria-label="Add to the ${t.toLowerCase()}"></select></section>`;
    dlg.innerHTML = `<div class="rkb-head"><h2></h2><button type="button" class="icon-btn" data-own="close" aria-label="Close">×</button></div>
      <div class="own-body">
        <div class="own-form dist-form">
          <label class="fld own-name"><span class="lbl">Name</span><input type="text" data-d="name" maxlength="40" placeholder="Stage left distro" autocomplete="off"/></label>
          <label class="fld"><span class="lbl">Size</span><select data-d="u">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}U</option>`).join('')}</select></label>
          <label class="fld"><span class="lbl">Supply</span><select data-d="region"><option value="uk">UK / EU 230 V</option><option value="us">US / Canada 120 V</option></select></label>
          <label class="fld dist-start"><span class="lbl">Ready made</span><select data-d="preset"></select></label>
        </div>
        <div class="dist-views"><figure><figcaption>Front</figcaption><div data-view="front"></div></figure><figure><figcaption>Back</figcaption><div data-view="rear"></div></figure></div>
        <p class="own-note" aria-live="polite"></p>
        <button type="button" data-own="grow" class="dist-grow" hidden>Make It Big Enough</button>
        <div class="dist-sides">${side('front', 'Front')}${side('rear', 'Back')}</div>
      </div>
      <div class="dlg-actions"><button type="button" data-own="del" class="danger">Delete Distro</button><span class="rkb-space"></span><button type="button" data-own="close">Cancel</button><button type="button" data-own="save" class="primary">Save Distro</button></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.q) {
        const e2 = st[b.dataset.side][+b.dataset.i];
        e2.n = Math.min(48, e2.n + +b.dataset.q);
        if (e2.n < 1) st[b.dataset.side].splice(+b.dataset.i, 1);
        return draw();
      }
      if (b.dataset.x != null) { st[b.dataset.side].splice(+b.dataset.x, 1); return draw(); }
      const act = b.dataset.own;
      if (act === 'close') return dlg.close();
      if (act === 'grow') { st.u = +b.dataset.u; field('u').value = b.dataset.u; return draw(); }
      if (act === 'del') {
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; return; }
        const { id, onDelete } = st;
        SP.customUnits.remove(id);
        dlg.close();
        if (onDelete) onDelete(id);
        return;
      }
      if (act === 'save') {
        const d = { id: st.id, kind: 'distro', name: field('name').value.trim() || 'Power distro', u: st.u, depth: st.depth, region: st.region, front: st.front, rear: st.rear };
        const ok = SP.customUnits.add(d);
        try { localStorage.setItem(REGION_KEY, st.region); } catch (e) { /* not kept */ }
        const done = st.onSave;
        dlg.close();
        if (done) done(st.id, ok);
      }
    });
    dlg.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.d === 'u') { st.u = +t.value; draw(); }
      else if (t.dataset.d === 'region') setRegion(t.value);
      else if (t.dataset.d === 'preset') { if (t.value !== '') preset(+t.value); t.value = ''; }
      else if (t.dataset.add && t.value) {
        const l = st[t.dataset.add];
        const have = l.find((x) => x.k === t.value);
        if (have) have.n += 1;
        else l.push({ k: t.value, n: 1 });
        t.value = '';
        draw();
      }
    });
  }

  function open(id, onSave, onDelete) {
    if (!dlg) build();
    const old = id ? SP.customUnits.get(id) : null;
    st = {
      id: old ? old.id : SP.customUnits.newId(), onSave, onDelete,
      u: old ? old.u : 3, depth: old ? old.depth : 320, region: old ? old.region : homeRegion(),
      front: old ? old.front.map((e) => ({ ...e })) : [], rear: old ? old.rear.map((e) => ({ ...e })) : [],
    };
    q('h2').textContent = old ? `Edit ${old.name}` : 'Build a Power Distro';
    field('name').value = old ? old.name : '';
    field('u').value = String(st.u);
    field('region').value = st.region;
    const del = q('[data-own="del"]');
    del.hidden = !old; del.textContent = 'Delete Distro'; del.dataset.sure = '';
    dlg.showModal();
    setRegion(st.region);
    if (!old) preset(0);
  }

  SP.distro = { clean, front, rear, open, place, needed, PARTS: P, PRESETS };
})();
