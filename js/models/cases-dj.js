/*
 * Flight cases and rack cases (DJ gear is in dj.js).
 *   Flight cases in the usual touring build: black laminated ply panels,
 *   aluminium angle on every edge, chrome ball corners, butterfly latches,
 *   recessed spring handles and 100 mm castors. Rack cases are 19" wide per
 *   bay (single or double-wide), height from their rack units (1U = 1.75");
 *   a 12U double-door case is about 535 × 585 × 590 mm.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const SP = () => window.SP;
  const T = window.THREE;
  const { mm, std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, plane, paintedPlate, paintedFace, M } = S.util;
  const PI = Math.PI;

  const lam = () => M('laminate', () => new T.MeshStandardMaterial({ map: tex('laminate'), roughness: 0.75 }));

  function castor(g, x, z) {
    const m = MAT.satin();
    boxB(g, 3, 0.4, 3, MAT.chrome(), x, 3.5, z);
    boxB(g, 0.3, 2.6, 2, m, x - 0.8, 1, z);
    boxB(g, 0.3, 2.6, 2, m, x + 0.8, 1, z);
    const wh = add(g, new T.CylinderGeometry(1.95, 1.95, 1.2, 20), std(0x2a6fd0, 0.6, 0, { key: 'castorBlue' }), x, 1.95, z);
    wh.rotation.z = PI / 2;
  }

  // Closed case shell with trim. (x, z centred; bottom at y0; size w × h × d)
  function shell(g, w, h, d, y0, opts = {}) {
    const alu = MAT.alu();
    boxB(g, w, h, d, lam(), 0, y0, 0);
    const t = 0.9;
    // aluminium angle along every edge
    [[0, y0], [0, y0 + h]].forEach(([, y]) => {
      box(g, w, t, t, alu, 0, y, d / 2);
      box(g, w, t, t, alu, 0, y, -d / 2);
      box(g, t, t, d, alu, w / 2, y, 0);
      box(g, t, t, d, alu, -w / 2, y, 0);
    });
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => box(g, t, h, t, alu, (sx * w) / 2, y0 + h / 2, (sz * d) / 2)));
    // lid line(s)
    if (opts.lidFront) [d / 2 - opts.lidFront].forEach((z) => {
      [-1, 1].forEach((sx) => box(g, 0.25, h, 0.7, alu, sx * (w / 2 + 0.1), y0 + h / 2, z));
      box(g, w, 0.7, 0.25, alu, 0, y0 + h + 0.1, z);
    });
    if (opts.lidTop) {
      const y = y0 + h - opts.lidTop;
      box(g, w + 0.2, 0.7, d + 0.2, alu, 0, y, 0);
    }
    // ball corners
    const chrome = MAT.chrome();
    [-1, 1].forEach((sx) => [y0, y0 + h].forEach((y) => [-1, 1].forEach((sz) => sphere(g, 1.1, chrome, (sx * w) / 2, y, (sz * d) / 2, 12))));
    // butterfly latches and recessed handles
    const latch = (x, y, z, ry) => {
      const l = box(g, 2.2, 1.6, 0.35, chrome, x, y, z);
      l.rotation.y = ry;
    };
    if (opts.lidTop) {
      const y = y0 + h - opts.lidTop;
      [-w / 4, w / 4].forEach((x) => latch(x, y, d / 2 + 0.2, 0));
      [-w / 4, w / 4].forEach((x) => latch(x, y, -d / 2 - 0.2, 0));
    }
    if (opts.lidFront) [y0 + h * 0.25, y0 + h * 0.75].forEach((y) => [-1, 1].forEach((sx) => latch(sx * (w / 2 + 0.2), y, d / 2 - opts.lidFront, PI / 2)));
    [-1, 1].forEach((sx) => {
      box(g, 0.3, 3.2, 5.8, chrome, sx * (w / 2 + 0.05), y0 + h * 0.6, 0);
      box(g, 0.4, 0.6, 4.4, std(0x111111, 0.6), sx * (w / 2 + 0.25), y0 + h * 0.6 - 0.8, 0);
    });
  }

  // Rack gear: a stack of 19" units filling the opening, with handles, knobs, LEDs.
  function rackGear(g, x, y0, z, units, seed) {
    const r = S.util.rng(seed);
    let u = 0;
    while (u < units) {
      const n = Math.min(units - u, r() < 0.55 ? 1 : r() < 0.7 ? 2 : 3);
      const hh = n * 1.75 - 0.08;
      const y = y0 + u * 1.75 + hh / 2 + 0.04;
      const kind = Math.floor(r() * 4);
      const faceCol = [0x1b1b1d, 0x2b2c2f, 0xa7a9ad, 0x111111][kind];
      box(g, 19, hh, 0.3, std(faceCol, 0.45, kind === 2 ? 0.8 : 0.3, { key: 'rack' + faceCol }), x, y, z);
      // knobs and LEDs as a picture
      paintedFace(g, 16.4, hh * 0.86, `rk|${seed}|${u}|${n}`, 14, (c, cw, ch) => {
        c.fillStyle = kind === 2 ? '#a7a9ad' : '#1c1d20';
        c.fillRect(0, 0, cw, ch);
        const items = 4 + Math.floor(r() * 8);
        for (let i = 0; i < items; i++) {
          const cx = cw * (0.08 + (i / items) * 0.84);
          if (r() < 0.5) {
            c.fillStyle = '#0c0c0c';
            c.beginPath();
            c.arc(cx, ch * 0.5, Math.min(ch * 0.25, 9), 0, PI * 2);
            c.fill();
          } else {
            c.fillStyle = ['#3aff6a', '#ff4d3a', '#3aa0ff', '#ffd23a'][Math.floor(r() * 4)];
            c.fillRect(cx, ch * 0.45, 4, 4);
          }
        }
        if (r() < 0.4) {
          c.fillStyle = '#0b2a40';
          c.fillRect(cw * 0.35, ch * 0.25, cw * 0.18, ch * 0.5);
        }
      }, x, y, z + 0.17, { glow: 0.15 });
      if (n > 1) [-1, 1].forEach((s) => box(g, 0.5, hh * 0.7, 1.2, MAT.chrome(), x + s * 8.9, y, z + 0.6));
      u += n;
    }
  }

  // Named rack gear, top to bottom (monitor world racks, Mike 23 Dec):
  // IEM transmitters (full or half width), an antenna combiner, amps and a
  // power distro. Plain fronts with screens, knobs and LEDs, no logos.
  function rackFaces(g, x, yTop, z, faces, seed) {
    let y = yTop;
    faces.forEach((f) => {
      const hh = f.u * 1.75 - 0.08;
      const cy = y - hh / 2 - 0.04;
      box(g, 19, hh, 0.3, std(0x1d1e21, 0.45, 0.35, { key: 'rf1d' }), x, cy, z);
      paintedFace(g, 17.2, hh * 0.86, `rf2|${f.kind}|${f.u}|${f.n || 0}|${f.half || 0}|${f.t || ''}`, 14, (c, cw, ch) => {
        c.fillStyle = '#1b1c1f';
        c.fillRect(0, 0, cw, ch);
        const lcd = (x0, w0, col = '#0d3550') => { c.fillStyle = col; c.fillRect(x0, ch * 0.22, w0, ch * 0.56); c.fillStyle = '#9adcff'; c.fillRect(x0 + 3, ch * 0.34, w0 * 0.55, 2); c.fillRect(x0 + 3, ch * 0.5, w0 * 0.35, 2); c.fillRect(x0 + 3, ch * 0.64, w0 * 0.45, 2); };
        const knob = (cx, r0) => { c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(cx, ch / 2, r0, 0, PI * 2); c.fill(); c.strokeStyle = '#666'; c.lineWidth = 1; c.stroke(); };
        const led = (cx, cy0, col) => { c.fillStyle = col; c.fillRect(cx, cy0, 3, 3); };
        const btns = (x0, n0) => { for (let k = 0; k < n0; k++) { c.fillStyle = '#3a3b3f'; c.fillRect(x0 + k * 9, ch * 0.62, 6, ch * 0.16); } };
        const word = (t, x0, size = 0.2) => { c.fillStyle = '#cfd0d3'; c.font = `${Math.max(6, Math.floor(ch * size))}px sans-serif`; c.fillText(t, x0, ch * 0.32); };
        const channels = (n, tx) => {
          const seg = cw / n;
          for (let k = 0; k < n; k++) {
            const x0 = k * seg;
            if (k) { c.fillStyle = '#0b0b0c'; c.fillRect(x0 - 1, 2, 2, ch - 4); }
            lcd(x0 + seg * 0.06, seg * 0.42, tx ? '#0d3550' : '#0f2e1b');
            knob(x0 + seg * 0.62, Math.min(ch * 0.26, seg * 0.07));
            for (let l = 0; l < 5; l++) led(x0 + seg * 0.73 + l * 4, ch * 0.32, l < 3 ? '#3aff6a' : l < 4 ? '#ffd23a' : '#ff4d3a');
            btns(x0 + seg * 0.73, 2);
          }
        };
        if (f.half) {
          // two half-rack units on one shelf
          for (let k = 0; k < 2; k++) {
            const x0 = (k * cw) / 2;
            if (k >= f.half) { c.fillStyle = '#121214'; c.fillRect(x0 + 2, 2, cw / 2 - 4, ch - 4); continue; }
            c.fillStyle = '#26272b'; c.fillRect(x0 + 2, 2, cw / 2 - 4, ch - 4);
            lcd(x0 + cw * 0.04, cw * 0.18, f.kind === 'iem' ? '#0d3550' : '#0f2e1b');
            knob(x0 + cw * 0.3, ch * 0.24);
            for (let l = 0; l < 4; l++) led(x0 + cw * 0.36 + l * 5, ch * 0.4, l < 3 ? '#3aff6a' : '#ffd23a');
          }
        } else if (f.kind === 'iem') channels(Math.max(1, Math.min(f.n || 2, 4)), true);
        else if (f.kind === 'rx') channels(Math.max(1, Math.min(f.n || 2, 4)), false);
        else if (f.kind === 'spectera') { lcd(cw * 0.05, cw * 0.3); for (let k = 0; k < 16; k++) led(cw * (0.42 + k * 0.022), ch * 0.45, '#3aa0ff'); knob(cw * 0.86, ch * 0.28); }
        else if (f.kind === 'combiner' || f.kind === 'split') {
          const n = f.n || 8;
          for (let k = 0; k < n; k++) { led(cw * (0.1 + k * 0.045), ch * 0.3, '#3aa0ff'); led(cw * (0.1 + k * 0.045), ch * 0.6, '#3aff6a'); }
          word(f.kind === 'combiner' ? 'ANTENNA COMBINER' : 'ANTENNA DISTRIBUTION', cw * 0.58, 0.24);
        } else if (f.kind === 'scan') { lcd(cw * 0.25, cw * 0.4, '#101a26'); c.strokeStyle = '#3aff6a'; c.beginPath(); for (let k = 0; k <= 40; k++) c.lineTo(cw * 0.26 + k * cw * 0.0095, ch * (0.7 - Math.abs(Math.sin(k * 1.7)) * 0.35)); c.stroke(); knob(cw * 0.75, ch * 0.28); }
        else if (f.kind === 'switch') { for (let k = 0; k < 16; k++) { c.fillStyle = '#0a0a0a'; c.fillRect(cw * (0.3 + k * 0.035), ch * 0.35, cw * 0.025, ch * 0.3); led(cw * (0.3 + k * 0.035), ch * 0.25, '#3aff6a'); } }
        else if (f.kind === 'charger') { for (let k = 0; k < 8; k++) { c.fillStyle = '#0a0a0a'; c.fillRect(cw * (0.08 + k * 0.11), ch * 0.25, cw * 0.08, ch * 0.5); led(cw * (0.11 + k * 0.11), ch * 0.82, '#3aff6a'); } }
        else if (f.kind === 'drawer') { c.fillStyle = '#2c2d31'; c.fillRect(cw * 0.3, ch * 0.4, cw * 0.4, ch * 0.12); }
        else if (f.kind === 'amp') {
          for (let k = 0; k < 26; k++) { c.fillStyle = '#060606'; c.fillRect(cw * (0.04 + k * 0.022), ch * 0.15, cw * 0.012, ch * 0.7); }
          lcd(cw * 0.66, cw * 0.14);
          const n = Math.min(f.n || 4, 8);
          for (let k = 0; k < n; k++) for (let l = 0; l < 3; l++) led(cw * (0.83 + k * (0.14 / n)), ch * (0.3 + l * 0.17), l ? '#3aff6a' : '#ff4d3a');
        } else if (f.kind === 'xlr') {
          // XLR split panel: a strip for the channel numbers, then a row of female XLRs
          const n = f.n || 16;
          const r0 = Math.min(ch * 0.26, (cw * 0.86) / n / 2.3);
          for (let k = 0; k < n; k++) {
            const cx = cw * 0.07 + (k + 0.5) * ((cw * 0.86) / n);
            c.fillStyle = '#c9cacd'; c.beginPath(); c.arc(cx, ch * 0.58, r0, 0, PI * 2); c.fill();
            c.fillStyle = '#111'; c.beginPath(); c.arc(cx, ch * 0.58, r0 * 0.78, 0, PI * 2); c.fill();
            c.fillStyle = '#c9cacd'; [[-0.35, -0.2], [0.35, -0.2], [0, 0.38]].forEach(([dx, dy]) => { c.beginPath(); c.arc(cx + dx * r0, ch * 0.58 + dy * r0, r0 * 0.14, 0, PI * 2); c.fill(); });
            c.fillStyle = '#f2f2f2'; c.fillRect(cx - r0 * 0.9, ch * 0.08, r0 * 1.8, ch * 0.16);
          }
          if (f.t) { c.fillStyle = '#cfd0d3'; c.font = `${Math.max(6, Math.floor(ch * 0.16))}px sans-serif`; c.fillText(f.t, cw * 0.005, ch * 0.95); }
        } else if (f.kind === 'multi') {
          // multipin outputs for one side of the split, with a label strip
          c.fillStyle = '#f2f2f2'; c.fillRect(cw * 0.03, ch * 0.25, cw * 0.2, ch * 0.5);
          c.fillStyle = '#111'; c.font = `bold ${Math.max(6, Math.floor(ch * 0.34))}px sans-serif`; c.fillText((f.t || 'SPLIT').slice(0, 10), cw * 0.04, ch * 0.62);
          const n = Math.max(1, Math.min(f.n || 2, 4));
          for (let k = 0; k < n; k++) {
            const cx = cw * (0.36 + k * 0.17);
            c.fillStyle = '#9a9ba0'; c.fillRect(cx - cw * 0.06, ch * 0.14, cw * 0.12, ch * 0.72);
            c.fillStyle = '#202124'; c.fillRect(cx - cw * 0.05, ch * 0.22, cw * 0.1, ch * 0.56);
            for (let l = 0; l < 18; l++) { c.fillStyle = '#c9a54a'; c.fillRect(cx - cw * 0.045 + (l % 9) * cw * 0.011, ch * (0.34 + Math.floor(l / 9) * 0.2), 2, 2); }
          }
        } else if (f.kind === 'power') {
          for (let k = 0; k < 6; k++) { c.fillStyle = '#0a0a0a'; c.fillRect(cw * (0.1 + k * 0.12), ch * 0.2, cw * 0.07, ch * 0.6); }
          led(cw * 0.86, ch * 0.45, '#ff4d3a'); led(cw * 0.9, ch * 0.45, '#3aff6a');
        } else { for (let k = 0; k < 30; k++) { c.fillStyle = '#121214'; c.fillRect(cw * (0.05 + k * 0.03), ch * 0.3, cw * 0.015, ch * 0.4); } }
      }, x, cy, z + 0.17, { glow: 0.2 });
      [-1, 1].forEach((sd) => box(g, 0.5, hh * 0.7, 1.2, MAT.chrome(), x + sd * 8.9, cy, z + 0.6));
      y -= f.u * 1.75;
    });
  }

  // Builder racks: the painted front of each unit (js/rack/units.js), with its
  // knobs, faders and handles standing proud of the panel.
  const PPI = 40;
  function unitFront(g, ref, x, yTop, z) {
    const face = SP().rackFace && SP().rackFace(ref, PPI);
    if (!face) return;
    const unit = SP().rackUnits.byId(ref);
    const w = face.w, h = unit.u * 1.75 - 0.06;
    const cy = yTop - (unit.u * 1.75) / 2;
    box(g, w, h, 0.25, std(0x17181b, 0.5, 0.4, { key: 'rkplate' }), x, cy, z);
    const m = paintedFace(g, w, h, `rkf|${ref}`, PPI, (c, cw, ch) => c.drawImage(face.canvas, 0, 0, cw, ch), x, cy, z + 0.14, { glow: 0.22, rough: 0.45, metal: 0.2 });
    // parts that stand out: the cap keeps the painted picture on its top
    face.knobs.forEach((k) => {
      const kx = x - w / 2 + k.x, ky = cy + h / 2 - (k.y * h) / face.h;
      const side = std(new T.Color(k.col || '#202024').getHex(), 0.4, 0.45, { key: 'rk' + k.col });
      if (k.handle) {
        const len = k.len || 1;
        [-1, 1].forEach((s) => box(g, k.r * 1.2, k.r * 1.4, 1.1, side, kx, ky + (s * len) / 2 - s * k.r, z + 0.7));
        box(g, k.r * 1.6, len, k.r * 1.6, side, kx, ky, z + 1.35);
        return;
      }
      if (k.slider) { box(g, k.r * 2, 0.2, 0.45, side, kx, ky, z + 0.38); return; }
      const depth = k.wheel ? 0.7 : Math.min(0.75, 0.2 + k.r * 0.9);
      const tube = add(g, new T.CylinderGeometry(k.r * 0.93, k.r, depth, 20, 1, true), side, kx, ky, z + 0.14 + depth / 2);
      tube.rotation.x = PI / 2;
      const cap = new T.CircleGeometry(k.r * 0.93, 20);
      const uv = cap.attributes.uv, pos = cap.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (k.x + pos.getX(i)) / w, 1 - (k.y - pos.getY(i)) / face.h);
      add(g, cap, m.material, kx, ky, z + 0.14 + depth);
    });
  }
  function customRows(g, x, yTop, z, rows) {
    let y = yTop;
    (rows || []).forEach((row) => {
      row.refs.forEach((ref, i) => unitFront(g, ref, row.half ? x + (i ? 4.75 : -4.75) : x, y, z));
      y -= row.u * 1.75;
    });
  }

  S.define('rackcase', {
    build(g, o, w, h, d) {
      const bays = o.bays || 1;
      const cast = o.castors !== false && h > 14;
      const y0 = cast ? 4 : 0.4;
      const H = h - y0;
      const lidF = Math.min(5, d * 0.18);
      if (o.open) {
        // front lid off: show the rack rails and gear
        const body = new T.Group();
        g.add(body);
        shell(body, w, H, d - lidF, y0, { lidFront: 0 });
        body.position.z = -lidF / 2;
        const z = d / 2 - lidF + 0.2;
        const inner = (w - 2 - (bays - 1) * 1.2) / bays;
        for (let b = 0; b < bays; b++) {
          const x = -w / 2 + 1 + inner / 2 + b * (inner + 1.2);
          plane(g, inner, H - 2, std(0x050505, 1, 0, { key: 'void' }), x, y0 + H / 2, z - 0.4);
          [-1, 1].forEach((s) => box(g, 0.9, H - 2, 0.4, std(0x1a1a1a, 0.5, 0.5, { key: 'rail' }), x + s * 9.75, y0 + H / 2, z));
          if (o.custom) customRows(g, x, y0 + H - 1, z + 0.1, o.custom[b]);
          else if (o.faces) rackFaces(g, x, y0 + H - 1, z + 0.1, (b ? o.faces2 : o.faces) || [], o.seed || 0);
          else rackGear(g, x, y0 + 1, z + 0.1, Math.floor((H - 2) / 1.75), 101 + b * 7 + (o.seed || 0));
        }
      } else {
        shell(g, w, H, d, y0, { lidFront: lidF });
      }
      if (cast) [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => castor(g, sx * (w / 2 - 2.5), sz * (d / 2 - 2.5))));
    },
  });

  S.define('trunk', {
    build(g, o, w, h, d) {
      const cast = o.castors !== false;
      const y0 = cast ? 4 : 0.4;
      shell(g, w, h - y0, d, y0, { lidTop: Math.min(4, (h - y0) * 0.2) });
      if (cast) [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => castor(g, sx * (w / 2 - 2.5), sz * (d / 2 - 2.5))));
    },
  });
})();
