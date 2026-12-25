/*
 * Backline odds and ends: guitar stands and racks, pedalboards and pedals,
 * floor modellers and sample pads, electronic kits, drum rugs and shields,
 * DI boxes, power, stage boxes, cable ramps, in-ear packs, handheld mics,
 * music stands, column PAs and fills.
 *   Pedalboards: aluminium frame with a sloped deck, sizes as listed (e.g. 24 × 13").
 *   Drum shield panels: 24 × 60" clear acrylic, 1/4", piano-hinged.
 *   Cable ramp (5-channel): 36 × 24 × 3", yellow hinged lid.
 *   Passive DI: about 4.5 × 7 × 2" steel; stereo about 8" wide.
 * Original geometry only; no maker artwork.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, rbox, plane, paintedPlate, paintedFace, canvasTex, M, rng } = S.util;
  const PI = Math.PI;

  /* ------------------------------------------------- guitar stands */

  // n stands side by side, optionally with guitars in them
  S.define('guitarstand', {
    build(g, o, w, h, d) {
      const n = o.n || 1;
      const gp = S.guitarParts;
      const types = o.types || ['strat', 'lespaul', 'tele'];
      for (let i = 0; i < n; i++) {
        const sub = new T.Group();
        sub.position.x = n === 1 ? 0 : -w / 2 + (w / n) * (i + 0.5);
        g.add(sub);
        if (o.guitars) gp.build(sub, { type: types[i % types.length] }, 14, h, 40, '3d');
        else gp.stand(sub, Math.min(h, 30), 13);
      }
    },
  });

  // Multi-guitar rack: two side frames, foam-sleeved rails the bodies sit on and
  // a padded top rail with a pair of fingers round each neck. Guitars optional.
  S.define('guitarrack', {
    build(g, o, w, h, d) {
      const n = o.n || 5;
      const m = MAT.satin(), foam = std(0x131313, 0.95, 0, { key: 'foam' }), foot = MAT.rubber();
      const H = Math.min(h, 30) - 0.8, zf = d / 2 - 1.2, zb = -d / 2 + 1.6;
      const X = w / 2 - 0.8, slot = (X * 2 - 0.8) / n;
      const rail = (y, z, r, mat) => rod(g, [-X, y, z], [X, y, z], r, mat);
      [-X, X].forEach((x) => {
        rod(g, [x, 0.8, zf], [x, 0.8, zb - 0.6], 0.55, m);
        rod(g, [x, 0.8, zf - 1.0], [x, 5.4, zf - 2.0], 0.55, m);
        rod(g, [x, 0.8, zb + 3.2], [x, H, zb], 0.55, m);
        rod(g, [x, 0.8, zb - 0.6], [x, H * 0.55, zb + 1.3], 0.45, m);
        sphere(g, 0.75, foot, x, 0.8, zf);
        sphere(g, 0.75, foot, x, 0.8, zb - 0.6);
        sphere(g, 0.6, foot, x, H, zb);
      });
      rail(5.4, zf - 2.0, 0.45, m);
      rail(3.6, -0.6, 0.45, m);
      rail(H, zb, 0.5, m);
      rail(H * 0.55, zb + 1.3, 0.35, m);
      for (let i = 0; i < n; i++) {
        const x = -X + 0.4 + slot * (i + 0.5), half = slot * 0.36;
        rod(g, [x - half, 5.4, zf - 2.0], [x + half, 5.4, zf - 2.0], 0.85, foam);
        rod(g, [x - half, 3.6, -0.6], [x + half, 3.6, -0.6], 0.8, foam);
        [-1.15, 1.15].forEach((dx) => {
          rod(g, [x + dx, H, zb], [x + dx, H + 0.35, zb + 2.3], 0.42, foam);
          sphere(g, 0.44, foam, x + dx, H + 0.35, zb + 2.3);
        });
        if (o.guitars && S.guitarParts) {
          // turned side-on, the neck resting between its two fingers
          const type = ['strat', 'lespaul', 'tele', 'pbass', 'dread'][i % 5];
          const sp = S.guitarParts.SPEC[type];
          const inst = S.guitarParts.guitar({ ...sp });
          inst.rotation.y = PI / 2;
          const lean = new T.Group();
          lean.add(inst);
          lean.rotation.x = -Math.atan((1 - zb - 1.4) / (H - 5));
          lean.position.set(x - sp.t / 2, 5.0, 1);
          lean.scale.setScalar(Math.min(1, (H + 14) / sp.L));
          g.add(lean);
        }
      }
      for (let i = 0; i <= n; i++) {
        const x = -X + 0.4 + slot * i;
        rod(g, [x, 5.4, zf - 2.0], [x, 7.6, zf - 1.6], 0.45, foam);
        sphere(g, 0.47, foam, x, 7.6, zf - 1.6);
      }
    },
  });

  /* ------------------------------------------------------ pedals */

  const PEDAL_COLS = [0xd8262e, 0x1f7a3d, 0x2851b8, 0xf2c21b, 0xe9e7e1, 0x8a8f96, 0xf06a1c, 0x5b2a86, 0x111111, 0x3ab0c9];
  function pedal(g, x, y, z, pw, pd, color, seed) {
    const r = rng(seed);
    rbox(g, pw, 2.2, pd, 0.25, std(color, 0.35, 0.3, { key: 'pedal' + color }), x, y + 1.1, z);
    const nk = pw > 4 ? 4 : pw > 3 ? 3 : 2;
    for (let k = 0; k < nk; k++) cyl(g, 0.32, 0.36, 0.6, std(0x0d0d0d, 0.4), x - pw * 0.35 + (k * pw * 0.7) / Math.max(1, nk - 1), y + 2.2, z - pd * 0.28, 12);
    cyl(g, 0.32, 0.32, 0.6, MAT.chrome(), x, y + 2.2, z + pd * 0.22, 12); // footswitch
    sphere(g, 0.14, std(r() < 0.5 ? 0xff2020 : 0x30ff40, 0.3, 0, { emissive: 0xff3030, emissiveIntensity: 0.8, key: 'led' }), x, y + 2.25, z, 6);
  }

  S.define('pedalboard', {
    build(g, o, w, h, d) {
      if (o.kind === 'single') return pedal(g, 0, 0, 0, w, d, PEDAL_COLS[(o.seed || 1) % PEDAL_COLS.length], o.seed || 1);
      if (o.kind === 'modeller' || o.kind === 'pad' || o.kind === 'mpc') {
        const body = std(o.kind === 'pad' ? 0x2a2b2e : 0x151515, 0.45, 0.3, { key: 'floorUnit' + o.kind });
        const hh = Math.min(h, o.kind === 'modeller' ? 3.6 : 3);
        const sh = new T.Shape();
        sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(d / 2, hh * 0.5); sh.lineTo(-d / 2, hh); sh.lineTo(-d / 2, 0);
        S.util.profileX(g, sh.getPoints().map((p) => [p.x, p.y]), w, body, 0.2);
        const top = new T.Group();
        top.position.y = hh * 0.75;
        top.rotation.x = Math.atan2(hh * 0.5, d);
        g.add(top);
        if (o.kind === 'modeller') {
          box(top, w * 0.3, 0.1, d * 0.22, std(0x0e2a44, 0.2, 0, { emissive: 0x2a6fb0, emissiveIntensity: 0.6, key: 'scr' }), 0, 0.1, -d * 0.25);
          for (let i = 0; i < 12; i++) {
            const x = -w / 2 + 2 + (i % 6) * ((w - 4) / 5), z = i < 6 ? -d * 0.05 : d * 0.3;
            cyl(top, 0.55, 0.6, 0.5, MAT.chrome(), x, 0, z, 14);
            torus(top, 0.75, 0.08, std(PEDAL_COLS[i % 8], 0.3, 0, { emissive: PEDAL_COLS[i % 8], emissiveIntensity: 0.7, key: 'ring' + i }), x, 0.1, z);
          }
        } else {
          const cols = o.kind === 'pad' ? 3 : 4, rows = o.kind === 'pad' ? 3 : 4;
          const pw = (w * (o.kind === 'pad' ? 0.85 : 0.55)) / cols;
          const ox = o.kind === 'pad' ? 0 : w * 0.18;
          for (let i = 0; i < cols * rows; i++) {
            const x = ox - (pw * cols) / 2 + pw * ((i % cols) + 0.5), z = -d * 0.32 + (pw * 0.95) * Math.floor(i / cols) + pw * 0.5;
            rbox(top, pw * 0.9, 0.5, pw * 0.85, 0.2, std(o.kind === 'pad' ? 0x3a3c40 : 0x5a5d62, 0.85, 0, { key: 'padRub' + o.kind }), x, 0.2, z);
          }
          if (o.kind === 'mpc') box(top, w * 0.3, 0.1, d * 0.2, std(0x0e2a44, 0.2, 0, { emissive: 0x2a6fb0, emissiveIntensity: 0.6, key: 'scr' }), -w * 0.28, 0.1, -d * 0.25);
        }
        return;
      }
      // aluminium board with sloped deck and loop carpet, pedals in two rows
      const hh = Math.min(h, 4);
      const alu = MAT.brushed();
      const sh = [[-d / 2, 0], [d / 2, 0], [d / 2, 1.2], [-d / 2, hh], [-d / 2, 0]];
      S.util.profileX(g, sh, w, alu, 0.15);
      const deck = new T.Group();
      deck.position.set(0, 1.2 + 0.05, d / 2);
      deck.rotation.x = Math.atan2(hh - 1.2, d);
      g.add(deck);
      plane(deck, w - 0.4, d - 0.4, std(0x1a1a1a, 1, 0, { key: 'carpet' }), 0, 0.02, -d / 2).rotation.x = -PI / 2;
      const r = rng(Math.round(w * 7 + d));
      const rows = d > 11 ? 2 : 1;
      const patch = std(0x0f0f10, 0.6, 0.1, { key: 'patchLead' });
      for (let row = 0; row < rows; row++) {
        let x = -w / 2 + 0.8, prev = null;
        const z = rows === 1 ? -d / 2 : row === 0 ? -d * 0.27 : -d * 0.73;
        while (x < w / 2 - 3) {
          const pw = 2.6 + r() * 2.2, pd = 4.4 + r() * 1.2;
          if (x + pw > w / 2 - 0.6) break;
          pedal(deck, x + pw / 2, 0, z, pw, pd, PEDAL_COLS[Math.floor(r() * PEDAL_COLS.length)], Math.floor(r() * 99));
          // right-angle plugs and a short patch lead to the pedal before
          if (prev != null) {
            const curve = new T.CatmullRomCurve3([new T.Vector3(prev, 1.2, z - 0.6), new T.Vector3((prev + x) / 2, 1.75, z - 0.2), new T.Vector3(x, 1.2, z - 0.6)]);
            add(deck, new T.TubeGeometry(curve, 10, 0.14, 6), patch);
          }
          prev = x + pw;
          x += pw + 0.5;
        }
      }
    },
  });
  const torus = S.util.torus;

  /* ------------------------------------------------ rugs and shields */

  S.define('rug', {
    build(g, o, w, h, d) {
      const key = 'rug|' + (o.pattern || 'persian');
      const t = canvasTex(key, 512, 512, (c, cw, ch) => {
        const r = rng(o.pattern === 'plain' ? 2 : 11);
        const base = o.color || (o.pattern === 'plain' ? '#2b2b2b' : '#7a1f1a');
        c.fillStyle = base;
        c.fillRect(0, 0, cw, ch);
        if (o.pattern !== 'plain') {
          // border bands and a central medallion
          const band = (i, col) => {
            c.strokeStyle = col;
            c.lineWidth = 10;
            c.strokeRect(14 + i * 18, 14 + i * 18, cw - 28 - i * 36, ch - 28 - i * 36);
          };
          band(0, '#1c2a4a');
          band(1, '#c89b4a');
          band(2, '#1c2a4a');
          c.save();
          c.translate(cw / 2, ch / 2);
          for (let k = 0; k < 4; k++) {
            c.fillStyle = ['#1c2a4a', '#c89b4a', '#e6d7b8', '#5a1410'][k];
            c.beginPath();
            const R = 150 - k * 34;
            for (let a = 0; a < 16; a++) {
              const rr = a % 2 ? R * 0.7 : R;
              c.lineTo(Math.cos((a / 16) * PI * 2) * rr, Math.sin((a / 16) * PI * 2) * rr * 1.3);
            }
            c.fill();
          }
          c.restore();
          for (let i = 0; i < 300; i++) {
            c.fillStyle = `rgba(${r() < 0.5 ? '230,210,170' : '20,30,60'},${0.15 + r() * 0.2})`;
            c.fillRect(60 + r() * (cw - 120), 60 + r() * (ch - 120), 4, 4);
          }
        }
        // pile noise
        for (let i = 0; i < 4000; i++) {
          c.fillStyle = `rgba(0,0,0,${r() * 0.12})`;
          c.fillRect(r() * cw, r() * ch, 2, 2);
        }
      });
      const mat = M('rugMat|' + key + (o.color || ''), () => new T.MeshStandardMaterial({ map: t, roughness: 1 }));
      boxB(g, w, Math.max(0.3, Math.min(h, 0.6)), d, mat, 0, 0, 0);
    },
  });

  S.define('shield', {
    build(g, o, w, h, d) {
      const n = o.n || 5;
      const glass = M('acrylic', () => new T.MeshStandardMaterial({ color: 0xcfe6ee, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false }));
      const edge = std(0xdfe9ec, 0.1, 0, { key: 'acrylicEdge' });
      const hinge = MAT.chrome();
      // panels on an arc that fills w × d, opening toward the back (the drummer)
      const pw = Math.min(24, (w / n) * 1.15);
      const total = pw * n;
      const R = Math.max(total / PI, w / 2);
      const span = total / R;
      const cz = d / 2 - R; // arc centre, front of the arc at +z
      for (let i = 0; i < n; i++) {
        const a = -span / 2 + (span / n) * (i + 0.5);
        const x = Math.sin(a) * R, z = cz + Math.cos(a) * R;
        const p = new T.Group();
        p.position.set(x, 0, z);
        p.rotation.y = a;
        g.add(p);
        const geo = new T.BoxGeometry(pw - 0.3, h, 0.25);
        add(p, geo, glass, 0, h / 2, 0);
        box(p, pw - 0.3, 0.3, 0.3, edge, 0, h - 0.15, 0);
        box(p, pw - 0.3, 0.3, 0.3, edge, 0, 0.15, 0);
        if (i) cyl(p, 0.25, 0.25, h - 2, hinge, -pw / 2, 1, 0, 8);
      }
      // floor clips are not drawn; deflector on top of the middle panels is optional
    },
  });

  /* ------------------------------------------------ patch leads */

  // A patch lead lying flat, true to size: XLR ('xf' female, 'xm' male) or
  // 1/4" jack ('ts', 'trs') at each end, two connectors at an end for a Y or
  // twin lead. The top of the plan drawing (-z) is the first of o.ends.
  S.define('patchlead', {
    build(g, o, w, h, d) {
      const ends = o.ends || ['xf', 'xm'];
      const topN = o.topN || 1, botN = o.botN || 1;
      const rubber = std(0x151517, 0.6, 0, { key: 'leadRubber' });
      const boot = std(0x0b0b0c, 0.82, 0, { key: 'leadBoot' });
      const nickel = std(0xbfc3c9, 0.3, 0.88, { key: 'leadNickel' });
      const hole = std(0x040404, 0.9, 0, { key: 'leadHole' });
      const cr = 0.115;
      // a round section lying along z, from z0 (radius r0) to z1 (radius r1)
      const along = (x, y, z0, z1, r0, r1, mat) => {
        const m = add(g, new T.CylinderGeometry(r1, r0, Math.abs(z1 - z0), 20), mat, x, y, (z0 + z1) / 2);
        m.rotation.x = z1 > z0 ? PI / 2 : -PI / 2;
        return m;
      };
      const disc = (x, y, z, r, mat, dir) => {
        const m = add(g, new T.CircleGeometry(r, 20), mat, x, y, z);
        if (dir < 0) m.rotation.y = PI;
        return m;
      };
      // one connector with its tip at z and pointing along dir; returns where
      // the cable leaves it
      const plug = (type, x, z, dir) => {
        const at = (back) => z - dir * back;
        if (type === 'xf' || type === 'xm') {
          const y = 0.38;
          along(x, y, at(1.9), at(0), 0.37, 0.37, nickel);
          along(x, y, at(2.15), at(1.9), 0.33, 0.37, nickel);
          along(x, y, at(3.1), at(2.15), 0.17, 0.33, boot);
          [2.35, 2.55].forEach((k) => along(x, y, at(k + 0.05), at(k), 0.3, 0.3, boot));
          if (type === 'xf') {
            // socket face with its three holes, and the latch tab on top
            disc(x, y, z + dir * 0.005, 0.3, hole, dir);
            [[-0.13, 0.05], [0.13, 0.05], [0, -0.13]].forEach(([px, py]) => {
              const ring = add(g, new T.TorusGeometry(0.065, 0.018, 6, 14), nickel, x + px, y + py, z + dir * 0.012);
              ring.rotation.y = dir < 0 ? PI : 0;
            });
            box(g, 0.2, 0.08, 0.55, nickel, x, y + 0.39, at(0.55));
          } else {
            // open shell with three pins standing inside it
            disc(x, y, z + dir * 0.004, 0.3, hole, dir);
            add(g, new T.TorusGeometry(0.33, 0.04, 8, 28), nickel, x, y, z + dir * 0.02);
            [[-0.13, 0.05], [0.13, 0.05], [0, -0.13]].forEach(([px, py]) => rod(g, [x + px, y + py, z], [x + px, y + py, z + dir * 0.09], 0.05, nickel, 8));
          }
          return new T.Vector3(x, y, at(3.05));
        }
        const y = 0.3;
        // tip, sleeve and the insulating ring or rings of a jack
        sphere(g, 0.12, nickel, x, y, at(0.12), 12);
        along(x, y, at(0.3), at(0.14), 0.085, 0.11, nickel);
        along(x, y, at(1.25), at(0.3), 0.125, 0.125, nickel);
        (type === 'trs' ? [0.36, 0.66] : [0.36]).forEach((k) => along(x, y, at(k + 0.09), at(k), 0.132, 0.132, hole));
        along(x, y, at(1.38), at(1.25), 0.3, 0.2, nickel);
        along(x, y, at(2.5), at(1.38), 0.29, 0.29, nickel);
        along(x, y, at(3.2), at(2.5), 0.15, 0.25, boot);
        return new T.Vector3(x, y, at(3.15));
      };
      const lead = (pts) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, cr, 8), rubber);
      const V = (x, y, z) => new T.Vector3(x, y, z);
      const spread = Math.max(0, w / 2 - 0.65);
      const xs = (n) => (n === 2 ? [-spread, spread] : [0]);
      const a = xs(topN).map((x) => plug(ends[0], x, -d / 2 + 0.02, -1));
      const b = xs(botN).map((x) => plug(ends[1], x, d / 2 - 0.1, 1));
      const wave = 0.17;
      if (topN === botN && a.length === 1) {
        const p = a[0], q = b[0];
        lead([p, V(0, cr * 1.6, p.z + 0.6), V(wave, cr, -0.9), V(-wave, cr, 0.9), V(0, cr * 1.6, q.z - 0.6), q]);
      } else if (topN === botN) {
        // a twin lead: the two cables are bonded along the middle and part
        // near the ends
        a.forEach((p, i) => {
          const q = b[i], side = i ? 1 : -1, x = side * cr;
          lead([p, V(p.x, cr * 1.6, p.z + 0.5), V(x, cr, -1.3), V(x + wave / 2, cr, 0), V(x, cr, 1.3), V(q.x, cr * 1.6, q.z - 0.5), q]);
        });
        [-1.4, 1.4].forEach((z) => along(0, cr, z - 0.2, z + 0.2, cr * 2.2, cr * 2.2, boot));
      } else {
        // a Y lead: two tails into a moulded split, one lead out of it
        const two = a.length > 1 ? a : b, one = a.length > 1 ? b[0] : a[0];
        const toward = Math.sign(one.z), zs = -toward * 0.7;
        along(0, 0.2, zs - 0.4, zs + 0.4, 0.24, 0.24, boot);
        two.forEach((p) => lead([p, V(p.x, cr * 1.6, p.z + toward * 0.5), V(p.x * 0.55, cr, zs - toward * 1), V(0, 0.2, zs - toward * 0.35)]));
        lead([V(0, 0.2, zs + toward * 0.35), V(wave, cr, zs + toward * 1.3), V(-wave, cr, one.z - toward * 1.1), V(0, cr * 1.6, one.z - toward * 0.5), one]);
      }
      // the yellow band marks the phantom powered lead
      if (o.powered) along(wave * 0.4, cr, -0.55, 0.05, cr * 1.5, cr * 1.5, std(0xf2c21b, 0.45, 0, { key: 'leadYellow' }));
    },
  });

  // The connector plate on a lectern or wall: VGA, S-Video, HDMI, component
  // and composite sockets
  S.define('portplate', {
    build(g, o, w, h, d) {
      boxB(g, w, h * 0.7, d, std(0x2b2d31, 0.45, 0.6, { key: 'portPlate' }), 0, 0, 0);
      paintedPlate(g, w * 0.95, d * 0.9, 'portFace', 256, (c, W, H) => {
        c.fillStyle = '#c9ccd2';
        c.fillRect(0, 0, W, H);
        const cy = H * 0.52, cell = W / 5;
        const shape = (col, pts) => {
          c.fillStyle = col;
          c.beginPath();
          pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.closePath();
          c.fill();
        };
        const dot = (x, y, r, col) => {
          c.fillStyle = col;
          c.beginPath();
          c.arc(x, y, r, 0, PI * 2);
          c.fill();
        };
        const trap = (i, ww, hh, col) => {
          const x = cell * (i + 0.5);
          shape(col, [[x - ww / 2, cy - hh / 2], [x + ww / 2, cy - hh / 2], [x + ww * 0.38, cy + hh / 2], [x - ww * 0.38, cy + hh / 2]]);
        };
        trap(0, cell * 0.86, H * 0.34, '#1f4fa8'); // VGA
        for (let row = 0; row < 3; row++) for (let k = 0; k < 5; k++) dot(cell * 0.24 + k * cell * 0.13, cy - H * 0.09 + row * H * 0.09, H * 0.022, '#05070c');
        dot(cell * 1.5, cy, H * 0.19, '#15161a'); // S-Video
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([px, py]) => dot(cell * 1.5 + px * H * 0.075, cy + py * H * 0.07, H * 0.028, '#9aa0aa'));
        trap(2, cell * 0.82, H * 0.24, '#111216'); // HDMI
        c.fillStyle = '#b9902f';
        c.fillRect(cell * 2.24, cy - H * 0.025, cell * 0.52, H * 0.04);
        ['#2a9d46', '#2160c4', '#c8332b'].forEach((col, i) => {
          dot(cell * 3.5, H * (0.22 + i * 0.3), H * 0.12, col); // component
          dot(cell * 3.5, H * (0.22 + i * 0.3), H * 0.045, '#08090b');
        });
        dot(cell * 4.5, cy, H * 0.17, '#e2b81f'); // composite
        dot(cell * 4.5, cy, H * 0.06, '#08090b');
      }, 0, h * 0.7 + 0.01, 0);
    },
  });

  /* ------------------------------------------------ DI, power, boxes */

  // A steel DI box: the folded shell overhangs the ends to guard the sockets,
  // 1/4" jacks in one end, the XLR out in the other (no maker marks)
  S.define('dibox', {
    build(g, o, w, h, d) {
      const col = o.color || (o.stereo ? 0x1d3568 : 0x1f468e);
      const shell = std(col, 0.34, 0.55, { key: 'di' + col });
      const inner = std(0x17181b, 0.5, 0.5, { key: 'diEnd' });
      const hole = std(0x050505, 0.9, 0, { key: 'diHole' });
      const t = 0.16, lip = Math.min(0.55, d * 0.09);
      boxB(g, w, t, d, shell, 0, 0.12, 0);
      rbox(g, w, t * 2, d, 0.1, shell, 0, h - t, 0);
      [-1, 1].forEach((sx) => boxB(g, t, h - 0.3, d, shell, sx * (w / 2 - t / 2), 0.12, 0));
      [-1, 1].forEach((sz) => boxB(g, w - t * 2, h - t * 3 - 0.12, 0.12, inner, 0, 0.12 + t, sz * (d / 2 - lip)));
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.22, 0.24, 0.14, MAT.rubber(), sx * (w / 2 - 0.6), 0, sz * (d / 2 - 0.7), 10)));
      const ch = o.stereo ? 2 : 1, cw = (w - t * 2) / ch, cy = (h - 0.2) / 2 + 0.05;
      const ez = d / 2 - lip + 0.07;
      const ringZ = (r, tube, x, y, z, m) => add(g, new T.TorusGeometry(r, tube, 8, 24), m, x, y, z);
      for (let i = 0; i < ch; i++) {
        const x = -w / 2 + t + cw * (i + 0.5);
        const jr = Math.min(0.42, h * 0.22, cw * 0.14);
        // input and thru jacks on the front
        [-0.24, 0.2].forEach((dx) => {
          ringZ(jr, jr * 0.28, x + dx * cw, cy, ez, MAT.chrome());
          add(g, new T.CircleGeometry(jr * 0.8, 16), hole, x + dx * cw, cy, ez + 0.02);
        });
        cyl(g, 0.11, 0.11, 0.25, MAT.chrome(), x + cw * 0.41, cy - 0.125, ez, 8);
        // XLR out on the back
        const xr = Math.min(0.62, h * 0.32, cw * 0.2), z = -ez;
        ringZ(xr, xr * 0.22, x - cw * 0.16, cy, z - 0.02, MAT.chrome());
        const face = add(g, new T.CircleGeometry(xr * 0.82, 20), hole, x - cw * 0.16, cy, z - 0.03);
        face.rotation.y = PI;
        [[-0.3, 0.12], [0.3, 0.12], [0, -0.3]].forEach(([px, py]) => rod(g, [x - cw * 0.16 + px * xr, cy + py * xr, z - 0.04], [x - cw * 0.16 + px * xr, cy + py * xr, z - 0.3], 0.06, MAT.chrome(), 6));
        // lift and pad switches beside it
        [0.14, 0.32].forEach((dx) => box(g, 0.16, 0.36, 0.3, MAT.chrome(), x + dx * cw, cy, z - 0.14));
      }
      // label on top and its four screws
      const lw = w - 0.7, ld = d - 0.9;
      paintedPlate(g, lw, ld, 'diLabel' + ch + '|' + lw.toFixed(1) + 'x' + ld.toFixed(1), 64, (c, W, H) => {
        c.fillStyle = '#' + new T.Color(col).getHexString();
        c.fillRect(0, 0, W, H);
        c.fillStyle = '#eceef1';
        c.fillRect(W * 0.08, H * 0.24, W * 0.84, H * 0.4);
        c.fillStyle = '#c8261e';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `800 ${Math.round(Math.min(H * 0.24, W * 0.32))}px sans-serif`;
        c.fillText(ch === 2 ? 'DI  ×2' : 'DI', W / 2, H * 0.39);
        c.fillStyle = '#1b2230';
        c.font = `700 ${Math.round(Math.min(H * 0.075, W * 0.085))}px sans-serif`;
        c.fillText('ACTIVE DIRECT BOX', W / 2, H * 0.56);
        c.fillStyle = '#eceef1';
        c.font = `700 ${Math.round(Math.min(H * 0.065, W * 0.075))}px sans-serif`;
        c.fillText('BALANCED OUT', W / 2, H * 0.11);
        c.fillText('INPUT  ·  THRU', W / 2, H * 0.85);
      }, 0, h + 0.012, 0, { rough: 0.4, metal: 0.3 });
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.16, 0.16, 0.08, MAT.chrome(), sx * (w / 2 - 0.4), h, sz * (d / 2 - 0.45), 10)));
    },
  });

  S.define('powerbox', {
    build(g, o, w, h, d) {
      const kind = o.kind || 'quad';
      if (kind === 'strip') {
        rbox(g, w, h, d, 0.4, std(0x151515, 0.6, 0.1, { key: 'pstrip' }), 0, h / 2, 0);
        const n = o.n || 6;
        for (let i = 0; i < n; i++) {
          box(g, (w - 3) / n - 0.5, 0.1, d * 0.6, std(0x0a0a0a, 0.8), -w / 2 + 2.5 + ((w - 3) / n) * (i + 0.5), h + 0.02, 0);
        }
        box(g, 1.2, 0.3, 0.8, std(0xd62a1f, 0.4, 0, { emissive: 0x801010, emissiveIntensity: 0.4, key: 'pswitch' }), -w / 2 + 1.2, h, 0);
        return;
      }
      // rubber distro box with outlets on top (UK/Schuko-style faces, or blue 16 A CEE)
      const body = std(0x1a1a1a, 0.85, 0, { key: 'rubberBox' });
      rbox(g, w, h, d, 0.35, body, 0, h / 2, 0);
      const n = kind === 'double' ? 2 : 4;
      const face = std(o.c16 ? 0x2a62c9 : 0x2b2b2b, 0.5, 0, { key: 'outlet' + !!o.c16 });
      const hole = std(0x050505, 0.9, 0, { key: 'pinHole' });
      const fs = Math.min(n === 2 ? d * 0.42 : d * 0.4, w * 0.42);
      for (let i = 0; i < n; i++) {
        const x = n === 2 ? (i - 0.5) * w * 0.48 : (i % 2 - 0.5) * w * 0.48, z = n === 2 ? 0 : (Math.floor(i / 2) - 0.5) * d * 0.48;
        if (o.c16) {
          // round CEE socket with a hinged lid
          cyl(g, fs * 0.45, fs * 0.5, 0.6, face, x, h - 0.1, z, 32);
          box(g, fs * 0.9, 0.12, fs * 0.25, face, x, h + 0.55, z - fs * 0.35);
        } else {
          rbox(g, fs, 0.35, fs, 0.15, face, x, h + 0.05, z);
          [[-0.18, 0.12], [0.18, 0.12], [0, -0.2]].forEach(([px, pz]) => box(g, fs * 0.08, 0.05, fs * 0.16, hole, x + px * fs, h + 0.23, z + pz * fs));
        }
      }
      // cable gland and the feed cable trailing away
      cyl(g, 0.55, 0.7, 1.4, body, 0, h * 0.45, -d / 2 - 0.6, 20).rotation.x = PI / 2;
      const cable = new T.CatmullRomCurve3([new T.Vector3(0, h * 0.45, -d / 2 - 1.2), new T.Vector3(0.6, 0.5, -d / 2 - 3), new T.Vector3(1.5, 0.45, -d / 2 - 6)]);
      add(g, new T.TubeGeometry(cable, 24, 0.4, 10, false), std(0x111111, 0.7, 0, { key: 'cableBlk' }));
    },
  });

  // Passive XLR stage boxes by channel count: inputs as columns along the box by
  // rows across it, then the columns of XLR returns beside the cable end.
  const SB_LAYOUT = { 8: [4, 2, 0], 12: [3, 4, 1], 16: [4, 4, 1], 24: [6, 4, 1], 32: [8, 4, 2], 48: [8, 6, 0] };
  SP.stageBox = (n) => {
    const [cols, rows, ret] = SB_LAYOUT[[8, 12, 16, 24, 32, 48].find((k) => k >= n) || 48];
    return { cols, rows, ret };
  };

  // a black shell between two raised side cheeks, XLRs on top, the multicore
  // leaving one end through its gland
  S.define('stagebox', {
    frame: 'model', // the multicore tail reaches past the footprint: draw it whole
    build(g, o, w, h, d) {
      const n = o.ch || 16;
      const { cols, rows, ret } = SP.stageBox(n);
      const stripe = o.stripe && o.stripe.toLowerCase() !== '#1a1a1c' ? o.stripe : '';
      const tint = stripe ? std(new T.Color(stripe).getHex(), 0.45, 0.35, { key: 'sbCheek|' + stripe }) : std(0x2a2b2e, 0.45, 0.5, { key: 'sbCheek' });
      const steel = std(0x1b1c1e, 0.5, 0.45, { key: 'sbSteel' });
      const top = h;
      // shell on four rubber feet
      rbox(g, w - 0.1, h - 0.25, d - 0.5, 0.2, steel, 0, 0.25 + (h - 0.25) / 2, 0);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.28, 0.32, 0.25, MAT.rubber(), sx * (w / 2 - 0.6), 0, sz * (d / 2 - 0.55), 16)));
      // side cheeks stand proud of the sockets
      [-1, 1].forEach((sz) => rbox(g, w, h + 0.3, 0.3, 0.12, tint, 0, 0.1 + (h + 0.3) / 2, sz * (d / 2 - 0.15)));

      const pw = w - 0.3, pd = d - 0.62;
      const lab = Math.max(0.9, Math.min(2, pw * 0.14)); // label strip at the cable end
      const gridX = pw - lab - 0.15, all = cols + ret;
      const cx = gridX / all, cz = pd / rows;
      const r = Math.min(0.5, cx * 0.37, cz * 0.37);
      const sockets = [];
      for (let row = 0; row < rows; row++) for (let c = 0; c < all; c++) {
        const i = c < cols ? row * cols + c : (c - cols) * rows + row;
        if (c < cols && i >= n) continue;
        sockets.push({ x: -pw / 2 + lab + cx * (c + 0.5), z: -pd / 2 + cz * (row + 0.5) + cz * 0.07, ret: c >= cols, label: c < cols ? String(i + 1) : 'ABCDEFGHIJKL'[i] });
      }
      paintedPlate(g, pw, pd, 'sbtop|' + n + '|' + w.toFixed(1) + '|' + d.toFixed(1) + '|' + stripe, 70, (c, cw, ch, px) => {
        c.fillStyle = '#202124';
        c.fillRect(0, 0, cw, ch);
        const X = (v) => (v + pw / 2) * px, Z = (v) => (v + pd / 2) * px;
        c.fillStyle = stripe || '#2e3034';
        c.fillRect(0, 0, lab * px * 0.86, ch);
        // ways / returns, printed up the label strip
        c.save();
        c.translate(lab * px * 0.43, ch / 2);
        c.rotate(-PI / 2);
        const light = stripe && new T.Color(stripe).getHSL({}).l > 0.6;
        c.fillStyle = light ? '#111' : '#f1f1f1';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `bold ${Math.round(Math.min(lab * 0.42, pd * 0.16) * px)}px sans-serif`;
        c.fillText(n + (ret ? ' / ' + ret * rows : ' CH'), 0, 0);
        c.restore();
        const disc = (x, z, rad, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, z, rad, 0, PI * 2); c.fill(); };
        sockets.forEach((s) => {
          const x = X(s.x), z = Z(s.z), R = r * px;
          // D-type flange with its two screws
          c.fillStyle = s.ret ? '#8d9096' : '#b4b7bc';
          c.beginPath();
          if (c.roundRect) c.roundRect(x - R * 1.14, z - R * 1.2, R * 2.28, R * 2.4, R * 0.5); else c.rect(x - R * 1.14, z - R * 1.2, R * 2.28, R * 2.4);
          c.fill();
          disc(x - R * 0.88, z - R * 0.96, R * 0.13, '#3c3e42');
          disc(x + R * 0.88, z + R * 0.96, R * 0.13, '#3c3e42');
          disc(x, z, R, s.ret ? '#d6d8db' : '#17181a');
          disc(x, z, R * 0.78, '#0a0a0b');
          const pins = [[-0.36, -0.14], [0.36, -0.14], [0, 0.38]];
          // inputs are female (three holes and a latch), returns male (three pins)
          pins.forEach(([a, b]) => disc(x + a * R, z + b * R, R * 0.14, s.ret ? '#d9bd72' : '#55585d'));
          if (!s.ret) { c.fillStyle = '#dfe1e4'; c.fillRect(x - R * 0.3, z - R * 1.16, R * 0.6, R * 0.34); }
          c.fillStyle = '#f2f2f2';
          c.font = `bold ${Math.round(Math.min(0.34, cz - r * 2.4 + 0.1) * px)}px sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'alphabetic';
          c.fillText(s.label, x, z - R * 1.28);
        });
      }, 0, top + 0.012, 0, { rough: 0.45, metal: 0.25 });
      // the sockets stand a little out of the lid
      const insert = std(0x101012, 0.55, 0.1, { key: 'sbInsert' });
      sockets.forEach((s) => {
        const m = add(g, new T.TorusGeometry(r * 0.9, s.ret ? 0.075 : 0.055, 8, 24), s.ret ? MAT.chrome() : insert, s.x, top + (s.ret ? 0.09 : 0.05), s.z);
        m.rotation.x = PI / 2;
      });

      // gland nut, strain relief and the multicore out of the cable end
      const gy = 0.25 + (h - 0.25) * 0.45;
      const gr = Math.min(0.75, (h - 0.25) * 0.36);
      cyl(g, gr, gr, 0.6, MAT.black(), -w / 2 - 0.28, gy - 0.3, 0, 6).rotation.z = PI / 2;
      cyl(g, gr * 0.78, gr * 0.52, 1.3, MAT.rubber(), -w / 2 - 1.2, gy - 0.65, 0, 20).rotation.z = -PI / 2;
      const cr = Math.min(0.34, gr * 0.5);
      const tail = new T.CatmullRomCurve3([new T.Vector3(-w / 2 - 1.6, gy, 0), new T.Vector3(-w / 2 - 3.2, cr + 0.25, 0.2), new T.Vector3(-w / 2 - 4.6, cr, 0.9), new T.Vector3(-w / 2 - 5.6, cr, 2.2)]);
      add(g, new T.TubeGeometry(tail, 28, cr, 10, false), std(0x101010, 0.7, 0, { key: 'sbCore' }));
    },
  });

  S.define('cableramp', {
    build(g, o, w, h, d) {
      const n = o.ch || 5;
      const sh = [[-d / 2, 0], [d / 2, 0], [d / 2 - d * 0.22, h * 0.8], [-d / 2 + d * 0.22, h * 0.8], [-d / 2, 0]];
      const sec = (x0, len) => {
        const p = S.util.profileX(g, sh, len, std(0x141414, 0.9, 0, { key: 'rampBody' }), 0);
        p.position.x = x0;
        boxB(g, len, h * 0.2, d * 0.56, std(0xf2c21b, 0.6, 0, { key: 'rampLid' }), x0, h * 0.8, 0);
      };
      sec(0, w);
      // tread ribs
      for (let i = 0; i < 6; i++) box(g, w - 1, 0.12, 0.4, std(0x0d0d0d, 0.9), 0, h * 0.4, -d / 2 + d * 0.06 + i * (d * 0.035));
      for (let i = 0; i < 6; i++) box(g, w - 1, 0.12, 0.4, std(0x0d0d0d, 0.9), 0, h * 0.4, d / 2 - d * 0.06 - i * (d * 0.035));
    },
  });

  // A cable lying on the floor in a lazy wave
  S.define('cablerun', {
    build(g, o, w, h, d) {
      const pts = [];
      const L = Math.max(w, d), alongX = w >= d;
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const a = -L / 2 + L * t, b = Math.sin(t * PI * 3) * Math.min(w, d) * 0.3;
        pts.push(alongX ? new T.Vector3(a, 0.35, b) : new T.Vector3(b, 0.35, a));
      }
      const curve = new T.CatmullRomCurve3(pts);
      add(g, new T.TubeGeometry(curve, 64, 0.32, 8), std(0x111111, 0.6, 0, { key: 'cable' }));
    },
  });

  /* -------------------------------------------------- monitors etc */

  // In-ear bodypack receiver with its antenna, and the earphones on their lead
  S.define('bodypack', {
    build(g, o, w, h, d) {
      const skin = std(0x2b2d31, 0.38, 0.55, { key: 'bodypack' }), blk = std(0x111113, 0.55, 0.2, { key: 'bpBlk' });
      const pw = w * 0.52, pd = d * 0.52, px = -w * 0.2, pz = -d * 0.04, ph = Math.min(1, h);
      rbox(g, pw, ph, pd, 0.28, skin, px, ph / 2, pz);
      const top = ph + 0.01;
      paintedPlate(g, pw * 0.7, pd * 0.32, 'bpScreen', 96, (c, cw, ch) => {
        c.fillStyle = '#0d2b47';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#8fd4ff';
        c.font = `700 ${Math.round(ch * 0.42)}px sans-serif`;
        c.textAlign = 'left';
        c.fillText('606.150', cw * 0.08, ch * 0.5);
        c.fillRect(cw * 0.08, ch * 0.68, cw * 0.55, ch * 0.14);
      }, px, top, pz - pd * 0.18, { rough: 0.15 });
      [-0.22, 0.04].forEach((dx) => cyl(g, 0.22, 0.22, 0.14, blk, px + pw * dx, ph - 0.04, pz + pd * 0.24, 12));
      // knob and antenna out of the top end
      const zt = pz - pd / 2, za = Math.max(-d * 0.48, zt - 2.4);
      cyl(g, 0.34, 0.34, 0.5, blk, px - pw * 0.24, ph / 2 - 0.25, zt - 0.22, 14).rotation.x = PI / 2;
      rod(g, [px + pw * 0.3, ph / 2, zt], [px + pw * 0.3, ph / 2, zt - 0.4], 0.2, blk, 8);
      rod(g, [px + pw * 0.3, ph / 2, zt - 0.4], [px + pw * 0.34, ph / 2, za], 0.09, blk, 6);
      // lead from the socket, one loose coil, then the two earpieces
      const cord = std(0x111111, 0.6, 0, { key: 'cable' });
      const x0 = px - pw * 0.05, pts = [new T.Vector3(x0, ph / 2, zt), new T.Vector3(x0 + w * 0.04, ph / 2, zt - 0.5)];
      pts.push(new T.Vector3(w * 0.22, 0.14, zt));
      for (let i = 0; i <= 14; i++) {
        const a = -PI * 0.4 + (i / 14) * PI * 2.1;
        pts.push(new T.Vector3(w * 0.23 + Math.cos(a) * w * 0.19, 0.1 + i * 0.006, d * 0.22 + Math.sin(a) * d * 0.14));
      }
      const end = new T.Vector3(w * 0.02, 0.12, d * 0.34);
      pts.push(end);
      add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 110, 0.065, 6), cord);
      [-1, 1].forEach((sx) => {
        const ear = [end.x + sx * w * 0.14 - w * 0.06, 0.28, d * 0.43];
        add(g, new T.TubeGeometry(new T.CatmullRomCurve3([end, new T.Vector3((end.x + ear[0]) / 2, 0.1, d * 0.4), new T.Vector3(...ear)]), 16, 0.055, 6), cord);
        const bud = sphere(g, 0.34, std(0x3b3e44, 0.25, 0.4, { key: 'iemBud' }), ear[0], ear[1], ear[2], 14);
        bud.scale.set(1.15, 0.75, 0.95);
        cyl(g, 0.12, 0.16, 0.34, std(0xd9dcdf, 0.5, 0, { key: 'iemTip' }), ear[0] + sx * 0.3, ear[1] - 0.17, ear[2] + 0.05, 10).rotation.z = sx * PI / 2.4;
      });
    },
  });

  // Personal monitor mixer on a stand: sixteen channel keys, level and tone knobs
  S.define('personalmix', {
    build(g, o, w, h, d) {
      const m = MAT.satin();
      cyl(g, 5.3, 5.5, 0.9, std(0x151515, 0.35, 0.5, { key: 'castBase' }), 0, 0, 0, 40);
      cyl(g, 0.45, 0.45, h - 6, m, 0, 0.9, 0, 12);
      cyl(g, 0.75, 0.75, 1.4, std(0x101011, 0.55, 0.2, { key: 'tripodGrip' }), 0, h * 0.55, 0, 16);
      cyl(g, 0.8, 0.8, 1.2, std(0x101011, 0.55, 0.2, { key: 'tripodGrip' }), 0, h - 6.2, 0, 16);
      const head = new T.Group();
      head.position.set(0, h - 4.6, 0);
      head.rotation.x = 0.7;
      g.add(head);
      const hd = d * 0.82, top = 0.9;
      rbox(head, w, 1.8, hd, 0.3, std(0x222327, 0.4, 0.45, { key: 'pmix' }), 0, 0, 0);
      const X = (i) => -w / 2 + 0.95 + (i % 8) * ((w - 1.9) / 7), Z = (i) => hd * 0.14 + Math.floor(i / 8) * hd * 0.2;
      paintedPlate(head, w - 0.5, hd - 0.4, 'pmixFace|' + w.toFixed(1) + 'x' + hd.toFixed(1), 48, (c, cw, ch, px) => {
        c.fillStyle = '#1b1c20';
        c.fillRect(0, 0, cw, ch);
        const cx = (x) => (x + (w - 0.5) / 2) * px, cz = (z) => (z + (hd - 0.4) / 2) * px;
        c.fillStyle = '#e8eaee';
        c.textAlign = 'center';
        c.font = `700 ${Math.round(px * 0.34)}px sans-serif`;
        for (let i = 0; i < 16; i++) c.fillText(String(i + 1), cx(X(i)), cz(Z(i) - hd * 0.075));
        ['VOL', 'PAN', 'BASS', 'MID', 'TREB'].forEach((t, i) => c.fillText(t, cx(i ? -w * 0.12 + (i - 1) * w * 0.16 : -w * 0.34), cz(-hd * 0.34)));
        c.fillStyle = '#123456';
        c.fillRect(cx(-w * 0.2), cz(-hd * 0.12), w * 0.4 * px, hd * 0.12 * px);
        c.fillStyle = '#9fd0ff';
        c.fillText('MIX 1', cx(0), cz(-hd * 0.035));
      }, 0, top + 0.012, 0, { rough: 0.5 });
      for (let i = 0; i < 16; i++) {
        const on = i % 5 === 0;
        rbox(head, (w - 1.9) / 9, 0.24, hd * 0.1, 0.08, on ? std(0x39d268, 0.4, 0, { emissive: 0x1f9b45, emissiveIntensity: 0.7, key: 'pmOn' }) : std(0x3c3f45, 0.6, 0.1, { key: 'pmKey' }), X(i), top + 0.08, Z(i));
      }
      const kn = std(0x0e0e10, 0.45, 0.3, { key: 'pmKnob' });
      cyl(head, 0.85, 0.95, 0.75, kn, -w * 0.34, top, -hd * 0.19, 24);
      box(head, 0.12, 0.04, 0.6, std(0xf2f2f2, 0.5), -w * 0.34, top + 0.77, -hd * 0.19 - 0.3);
      for (let i = 0; i < 4; i++) {
        cyl(head, 0.46, 0.52, 0.55, kn, -w * 0.12 + i * w * 0.16, top, -hd * 0.22, 18);
        box(head, 0.08, 0.04, 0.34, std(0xf2f2f2, 0.5), -w * 0.12 + i * w * 0.16, top + 0.57, -hd * 0.22 - 0.16);
      }
    },
  });

  // Handheld mic lying on the floor or a table: the same vocal mic as on the stands; wireless ones
  // have a longer, thicker handle with a battery end and a coloured ID ring.
  S.define('handheld', {
    build(g, o, w, h, d) {
      if (!S.micBody) return;
      const body = S.micBody('dyn'); // grille tip at the origin, handle running up +y
      if (o.wireless) {
        add(body, new T.LatheGeometry([[0.7, 2.72], [0.73, 3.0], [0.74, 6.5], [0.7, 8.0], [0.62, 9.4], [0.45, 9.8], [0.001, 9.8]].map(([r, y]) => new T.Vector2(r, y)), 32), std(0x222326, 0.45, 0.5, { key: 'txBarrel' }));
        add(body, new T.CylinderGeometry(0.72, 0.68, 0.3, 32), std(o.ring || 0x2f6fd6, 0.4, 0.2, { key: 'idRing' + (o.ring || 0) }), 0, 8.5, 0);
      }
      const len = o.wireless ? 9.8 : 6.4; // real lengths: about 10" wireless, 6.4" wired
      const s = Math.min(d / len, 1.6);
      const grp = new T.Group();
      grp.add(body);
      body.scale.setScalar(s);
      // lying along z with the grille toward +z, resting on the ball and the end of the handle
      body.rotation.x = -PI / 2;
      body.position.set(0, (o.wireless ? 0.82 : 0.76) * s, (len / 2) * s);
      grp.rotation.x = o.wireless ? -0.044 : -0.104;
      g.add(grp);
    },
  });

  // Clip-on instrument mic (small capsule on a gooseneck from a rim clamp) or a headset mic.
  S.define('smallmic', {
    frame: 'model', // the headset boom reaches past the footprint: draw it whole
    build(g, o, w, h, d) {
      const blk = std(0x161616, 0.45, 0.3, { key: 'smBlk' });
      if (o.headset) {
        // neckband round the back of the head, ear hooks, a thin boom to a tiny capsule at the mouth
        const R = Math.min(w, d) * 0.4;
        const t = add(g, new T.TorusGeometry(R, 0.14, 10, 48, PI * 1.25), blk, 0, 1.2, 0);
        t.rotation.x = -PI / 2;
        t.rotation.z = -PI * 0.125 + PI;
        [-1, 1].forEach((sx) => {
          const e = add(g, new T.TorusGeometry(0.8, 0.12, 8, 24, PI * 1.2), blk, sx * R, 1.6, R * 0.15);
          e.rotation.y = PI / 2;
        });
        const tip = [R * 0.35, 1.1, R + 1.2];
        rod(g, [R, 1.2, R * 0.2], tip, 0.07, std(0x9a9a9a, 0.3, 0.8, { key: 'smBoom' }), 8);
        const cap = add(g, new T.CapsuleGeometry(0.22, 0.4, 6, 12), blk, tip[0], tip[1], tip[2]);
        cap.rotation.z = PI / 2;
        return;
      }
      // two-jaw rim clamp with its thumb screw (the small footprint takes a
      // smaller clamp and neck)
      const k = Math.min(1, w / 4.6, d / 4.6);
      if (k < 1) {
        const small = new T.Group();
        small.scale.setScalar(k);
        g.add(small);
        g = small;
        d /= k;
      }
      const zc = -d * 0.3;
      rbox(g, 0.8, 0.28, 1.1, 0.12, blk, 0, 0.14, zc);
      rbox(g, 0.8, 0.28, 0.9, 0.12, blk, 0, 0.78, zc - 0.05);
      rbox(g, 0.55, 0.9, 0.3, 0.1, blk, 0, 0.45, zc - 0.55);
      cyl(g, 0.3, 0.3, 0.22, MAT.chrome(), 0, 0.92, zc + 0.15, 16);
      cyl(g, 0.1, 0.1, 0.5, MAT.chrome(), 0, 0.5, zc + 0.15, 8);
      // fine gooseneck up and over to the capsule, and the lead away
      const neck = new T.CatmullRomCurve3([new T.Vector3(0, 0.9, zc - 0.3), new T.Vector3(0, 2.4, zc + 0.1), new T.Vector3(0, 2.9, d * 0.06), new T.Vector3(0, 2.45, d * 0.22)]);
      add(g, new T.TubeGeometry(neck, 40, 0.1, 8, false), std(0x222224, 0.4, 0.7, { key: 'gooseneck' }));
      const lead = new T.CatmullRomCurve3([new T.Vector3(0, 0.5, zc - 0.7), new T.Vector3(0.9, 0.15, zc - 0.9), new T.Vector3(1.6, 0.1, zc + 0.6), new T.Vector3(1.1, 0.1, zc + 1.6)]);
      add(g, new T.TubeGeometry(lead, 30, 0.07, 6, false), std(0x111111, 0.6, 0, { key: 'cableBlk' }));
      const cap = new T.Group();
      cap.position.set(0, 2.45, d * 0.22);
      cap.rotation.x = 1.0;
      g.add(cap);
      add(cap, new T.CylinderGeometry(0.2, 0.2, 0.7, 18), blk, 0, -0.35, 0);
      add(cap, new T.CapsuleGeometry(0.36, 0.55, 6, 18), std(0x17181a, 0.95, 0, { key: 'foam', map: S.util.tex('coated') }), 0, -1.0, 0);
    },
  });

  // Large-diaphragm condenser (U87 style, no maker marks) in a spider shock mount
  function ldc(g) {
    const nickel = std(0xc3c5c6, 0.34, 0.86, { key: 'ldcBody' });
    const flat = (m, z = 0.84) => {
      m.scale.z = z;
      return m;
    };
    const body = flat(add(g, new T.LatheGeometry([[0.001, -2.9], [0.55, -2.9], [0.66, -2.68], [0.98, -1.75], [1.12, -0.6], [1.15, 1.3], [0.001, 1.3]].map(([r, y]) => new T.Vector2(r, y)), 36), nickel, 0, 0, 0));
    // the flattened mesh basket with its seam and the band round the bottom
    flat(add(g, new T.LatheGeometry([[0.001, 1.3], [1.12, 1.3], [1.15, 1.55], [1.12, 3.45], [0.99, 3.95], [0.7, 4.2], [0.001, 4.28]].map(([r, y]) => new T.Vector2(r, y)), 36), S.micMesh ? S.micMesh() : std(0x9ea2a8, 0.45, 0.8, { key: 'ldcGrille' }), 0, 0, 0), 0.82);
    const band = add(g, new T.TorusGeometry(1.15, 0.08, 8, 40), nickel, 0, 1.33, 0);
    band.rotation.x = PI / 2;
    band.scale.y = 0.84;
    const seam = add(g, new T.BoxGeometry(0.07, 2.9, 0.07), nickel, 1.12, 2.7, 0);
    seam.rotation.z = 0.02;
    add(g, seam.geometry.clone(), nickel, -1.12, 2.7, 0).rotation.z = -0.02;
    // pattern switch on the front
    box(g, 0.34, 0.5, 0.08, std(0x1b1c1e, 0.5, 0.3, { key: 'ldcSwitch' }), 0, 0.55, 0.97);
    // the spider: two rings, four posts and the elastics to an inner cradle
    const frame = std(0x1b1c1e, 0.35, 0.7, { key: 'ldcMount' }), cord = std(0x111113, 0.7, 0.1, { key: 'ldcCord' });
    const R = 2.15;
    [-2.2, 0.35].forEach((y) => torus(g, R, 0.13, frame, 0, y, 0, PI / 2));
    torus(g, 1.3, 0.11, frame, 0, -0.95, 0, PI / 2);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI / 4;
      rod(g, [Math.cos(a) * R, -2.2, Math.sin(a) * R], [Math.cos(a) * R, 0.35, Math.sin(a) * R], 0.11, frame, 8);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2, b = ((i + 0.5) / 8) * PI * 2;
      const inner = [Math.cos(b) * 1.3, -0.95, Math.sin(b) * 1.3];
      rod(g, [Math.cos(a) * R, 0.35, Math.sin(a) * R], inner, 0.05, cord, 5);
      rod(g, inner, [Math.cos(a + PI / 4) * R, -2.2, Math.sin(a + PI / 4) * R], 0.05, cord, 5);
    }
    // swivel joint at the back of the mount
    rod(g, [0, 0.35, -R], [0, 0.9, -R - 0.55], 0.16, frame, 8);
    sphere(g, 0.3, frame, 0, 0.9, -R - 0.55, 12);
    return body;
  }
  // for the mic stands: the mic in its mount, the mount's joint at (0, -3.3, -2.7)
  S.ldcPart = () => {
    const g = new T.Group();
    const inner = new T.Group();
    inner.position.y = -4.2;
    g.add(inner);
    ldc(inner);
    return g;
  };
  S.define('ldc', {
    build(g, o, w, h, d) {
      if (o.boom) return S.registry.micstand.build(g, { boom: true, mic: 'ldc', reach: Math.min(26, d * 0.7) }, w, h, d);
      const m = new T.Group();
      m.position.set(0, Math.max(3.5, h / 2), 0);
      g.add(m);
      ldc(m);
    },
  });

  // Music stand: tripod base, desk tilted toward the player at -z
  // Drum fill: a sub with a two-way box on top
  S.define('drumfill', {
    build(g, o, w, h, d) {
      const sh = h * 0.45;
      const s = new T.Group();
      g.add(s);
      S.registry.sub.build(s, { kind: 'jsub' }, w, sh, d);
      const t = new T.Group();
      t.position.y = sh;
      g.add(t);
      S.registry.speaker.build(t, {}, w * 0.8, h - sh, d * 0.7);
    },
  });

  // 19" unit lying on a table (graphic EQ, compressor, CD player...)
  S.define('rackunit', {
    build(g, o, w, h, d) {
      const face = o.face || 'eq';
      const shell = std(0x1d1d1f, 0.5, 0.4, { key: 'ruBody' });
      boxB(g, w - 1.2, h - 0.08, d - 0.3, shell, 0, 0, -0.15);
      // vented steel lid with its screws, seen in the plan
      paintedPlate(g, w - 1.25, d - 0.4, 'ruLid', 24, (c, cw, ch) => {
        c.fillStyle = '#26272a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0c0c0d';
        for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) c.fillRect(cw * (0.12 + i * 0.043), ch * (0.12 + r * 0.1), cw * 0.022, ch * 0.07);
        c.fillStyle = '#5a5b5f';
        [[0.03, 0.05], [0.97, 0.05], [0.03, 0.95], [0.97, 0.95], [0.5, 0.95]].forEach(([x, y]) => {
          c.beginPath();
          c.arc(cw * x, ch * y, 3, 0, PI * 2);
          c.fill();
        });
        c.fillStyle = 'rgba(255,255,255,0.05)';
        c.fillRect(0, 0, cw, 2);
      }, 0, h - 0.07, -0.15);
      // front panel with rack ears and handles
      const fp = std(0x2a2b2e, 0.45, 0.45, { key: 'ruFront' });
      rbox(g, w, h, 0.18, 0.05, fp, 0, h / 2, d / 2 - 0.09);
      [-1, 1].forEach((sx) => {
        const hx = sx * (w / 2 - 1.15);
        rod(g, [hx, h * 0.18, d / 2], [hx, h * 0.18, d / 2 + 1.1], 0.17, MAT.satin(), 12);
        rod(g, [hx, h * 0.82, d / 2], [hx, h * 0.82, d / 2 + 1.1], 0.17, MAT.satin(), 12);
        rod(g, [hx, h * 0.18, d / 2 + 1.1], [hx, h * 0.82, d / 2 + 1.1], 0.17, MAT.satin(), 12);
      });
      paintedFace(g, w, h, 'ru|' + face, 40, (c, cw, ch) => {
        c.fillStyle = face === 'cd' ? '#1a1a1c' : '#2a2b2e';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0d0d0d';
        [0.025, 0.975].forEach((x) => {
          c.beginPath();
          c.arc(cw * x, ch * 0.5, ch * 0.12, 0, PI * 2);
          c.fill();
        });
        const r = rng(face.length);
        if (face === 'eq') {
          for (let i = 0; i < 31; i++) {
            const x = cw * 0.12 + i * (cw * 0.7) / 31;
            c.fillStyle = '#0b0b0b';
            c.fillRect(x, ch * 0.2, 3, ch * 0.6);
            c.fillStyle = '#d9d9d9';
            c.fillRect(x - 4, ch * (0.35 + r() * 0.3), 11, 6);
          }
        } else if (face === 'cd') {
          c.fillStyle = '#0b0b0b';
          c.fillRect(cw * 0.08, ch * 0.4, cw * 0.4, ch * 0.18);
          c.fillStyle = '#4ad0ff';
          c.fillRect(cw * 0.55, ch * 0.3, cw * 0.18, ch * 0.3);
        } else {
          for (let i = 0; i < 12; i++) {
            c.fillStyle = '#0b0b0b';
            c.beginPath();
            c.arc(cw * 0.12 + i * cw * 0.06, ch * 0.5, ch * 0.16, 0, PI * 2);
            c.fill();
            c.fillStyle = '#d8d8d8';
            c.fillRect(cw * 0.12 + i * cw * 0.06 - 1, ch * 0.36, 2, ch * 0.12);
          }
          c.fillStyle = '#ffb020';
          for (let i = 0; i < 8; i++) c.fillRect(cw * 0.86 + (i % 4) * 9, ch * (0.3 + Math.floor(i / 4) * 0.25), 6, 6);
        }
      }, 0, h / 2, d / 2 + 0.02, { rough: 0.45, metal: 0.4 });
    },
  });

})();
