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

  // A-frame rack with padded slots, guitars optional
  S.define('guitarrack', {
    build(g, o, w, h, d) {
      const n = o.n || 5;
      const m = MAT.satin();
      const foam = std(0x111111, 0.95, 0, { key: 'foam' });
      // base bar with foam cradle slots, back rail with neck slots
      boxB(g, w, 3, 7, m, 0, 1, d / 2 - 4);
      boxB(g, w - 1, 1.6, 6, foam, 0, 4, d / 2 - 4);
      const backY = Math.min(h, 28);
      boxB(g, w, 1.6, 2, m, 0, backY - 1.6, -d / 2 + 2);
      boxB(g, w - 1, 1.2, 2.2, foam, 0, backY, -d / 2 + 2);
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - 0.6);
        rod(g, [x, 1, d / 2 - 1], [x, backY, -d / 2 + 2], 0.55, m);
        rod(g, [x, 1, -d / 2 + 1], [x, backY, -d / 2 + 2], 0.55, m);
        rod(g, [x, 1, d / 2 - 1], [x, 1, -d / 2 + 1], 0.55, m);
      });
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (w / n) * (i + 0.5);
        boxB(g, 0.5, 2.2, 6.2, m, x + w / n / 2, 4, d / 2 - 4);
        if (o.guitars) {
          const sub = new T.Group();
          sub.position.set(x, 0, 0);
          sub.rotation.y = PI / 2;
          g.add(sub);
          const gt = S.guitarParts.SPEC[['strat', 'lespaul', 'tele', 'pbass', 'acoustic'][i % 5]];
          const gr = new T.Group();
          S.guitarParts.build(gr, { type: ['strat', 'lespaul', 'tele', 'pbass', 'acoustic'][i % 5] }, gt.W, h, gt.L, 'plan');
          gr.rotation.x = -PI / 2 + 0.35; // stood up, leaning back on the rail
          gr.position.set(0, 4, d / 2 - 4);
          g.add(gr);
          gr.position.x = x;
        }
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
      for (let row = 0; row < rows; row++) {
        let x = -w / 2 + 0.8;
        while (x < w / 2 - 3) {
          const pw = 2.6 + r() * 2.2, pd = 4.4 + r() * 1.2;
          if (x + pw > w / 2 - 0.6) break;
          const z = rows === 1 ? -d / 2 : row === 0 ? -d * 0.28 - d * 0.5 + d * 0.5 : -d * 0.72 - 0;
          pedal(deck, x + pw / 2, 0, rows === 1 ? -d / 2 : row === 0 ? -d * 0.27 : -d * 0.73, pw, pd, PEDAL_COLS[Math.floor(r() * PEDAL_COLS.length)], Math.floor(r() * 99));
          x += pw + 0.5;
        }
      }
    },
  });
  const torus = S.util.torus;

  /* -------------------------------------------------- electronic kit */

  S.define('ekit', {
    build(g, o, w, h, d) {
      const dp = S.drumParts;
      const m = std(0x1a1a1a, 0.4, 0.5, { key: 'ekRack' });
      const mesh = std(0x2c2c2e, 0.9, 0, { map: S.util.tex('tolex'), key: 'ekMesh' });
      const rim = std(0x111111, 0.5, 0.3, { key: 'ekRim' });
      // the drummer's throne at the back (-z), facing the audience (+z) like the acoustic kits
      const tz = -d / 2 + 9;
      if (dp && dp.throne) dp.throne(g, 0, tz, 21);
      // curved rack: two uprights and a front bar
      const rz = tz + 22, rh = 30;
      [-1, 1].forEach((sx) => {
        cyl(g, 0.8, 0.8, rh, m, sx * w * 0.32, 0, rz, 12);
        boxB(g, 1.5, 1, 14, m, sx * w * 0.32, 0, rz);
        rod(g, [sx * w * 0.32, rh - 2, rz], [sx * w * 0.42, rh - 4, tz + 6], 0.7, m);
      });
      rod(g, [-w * 0.32, rh - 3, rz], [w * 0.32, rh - 3, rz], 0.75, m);
      const pad = (r, x, y, z, tilt = 0.35) => {
        const p = new T.Group();
        p.position.set(x, y, z);
        p.rotation.x = tilt;
        g.add(p);
        cyl(p, r, r, 2.8, rim, 0, -1.4, 0, 32);
        cyl(p, r - 0.4, r - 0.4, 0.1, mesh, 0, 1.4, 0, 32);
        return p;
      };
      pad(6, -5, 26, tz + 13, 0.3); // snare
      pad(5, -4.5, 33, rz - 2, 0.55); // toms
      pad(5, 5, 33, rz - 2, 0.55);
      pad(6.5, 12, 24, tz + 14, 0.25);
      // kick tower and pedal
      boxB(g, 8, 12, 6, rim, 0, 0, tz + 20);
      box(g, 7, 9, 0.2, mesh, 0, 7, tz + 16.9);
      boxB(g, 3.5, 1.4, 9, MAT.brushed(), 0, 0, tz + 12);
      // rubber cymbal pads
      const cym = (r, x, y, z) => {
        const c = cyl(g, r, r * 0.95, 0.4, std(0x101010, 0.8, 0, { key: 'cymPad' }), x, y, z, 32);
        rod(g, [x, 0, z], [x, y, z], 0.4, m);
        return c;
      };
      cym(7, -16, 37, tz + 14);
      cym(8, 16, 40, rz - 3);
      cym(9, 20, 34, tz + 6);
      cym(6.5, -14, 30, tz + 8); // hi-hat
      // module on the rack
      boxB(g, 8, 5, 2, std(0x161616, 0.4, 0.2), -w * 0.32 + 6, rh - 2, rz + 1.4);
    },
  });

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

  /* ------------------------------------------------ DI, power, boxes */

  S.define('dibox', {
    build(g, o, w, h, d) {
      const col = o.color || (o.stereo ? 0x1d3f8f : 0x2b5aa8);
      const body = std(col, 0.35, 0.6, { key: 'di' + col });
      rbox(g, w, h, d, 0.25, body, 0, h / 2, 0);
      // end plates with connectors (inputs at the back, XLR out at the front)
      const ch = o.stereo ? 2 : 1;
      for (let i = 0; i < ch; i++) {
        const x = ch === 1 ? 0 : (i - 0.5) * w * 0.5;
        cyl(g, 0.45, 0.45, 0.35, std(0x0b0b0b, 0.5, 0.4), x, h / 2, d / 2 + 0.05).rotation.x = PI / 2;
        cyl(g, 0.32, 0.32, 0.3, MAT.chrome(), x - 0.8, h / 2, -d / 2 - 0.25).rotation.x = PI / 2;
        cyl(g, 0.32, 0.32, 0.3, MAT.chrome(), x + 0.8, h / 2, -d / 2 - 0.25).rotation.x = PI / 2;
        box(g, 0.25, 0.4, 0.2, std(0x111111, 0.5), x, h + 0.05, d * 0.2); // ground lift switch
        box(g, 0.25, 0.4, 0.2, std(0x111111, 0.5), x + 0.6, h + 0.05, d * 0.2);
      }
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

  S.define('stagebox', {
    build(g, o, w, h, d) {
      const n = o.ch || 16;
      const steel = std(0x202124, 0.45, 0.5, { key: 'sbSteel' });
      boxB(g, w, h, d, steel, 0, 0, 0);
      // face with an XLR grid (painted) on the +z side
      const cols = Math.min(8, n), rows = Math.ceil(n / cols);
      paintedFace(g, w - 1, h - 1, 'sbface|' + n + '|' + w.toFixed(0), 30, (c, cw, ch, px) => {
        c.fillStyle = '#1b1c1e';
        c.fillRect(0, 0, cw, ch);
        const cx = cw / cols, cy = (ch * 0.86) / (rows + 0.3);
        for (let i = 0; i < n; i++) {
          const x = cx * ((i % cols) + 0.5), y = ch * 0.1 + cy * (Math.floor(i / cols) + 0.6);
          c.fillStyle = '#0b0b0b';
          c.beginPath();
          c.arc(x, y, Math.min(cx, cy) * 0.34, 0, PI * 2);
          c.fill();
          c.fillStyle = '#9a9ea4';
          c.beginPath();
          c.arc(x, y, Math.min(cx, cy) * 0.26, 0, PI * 2);
          c.fill();
          c.fillStyle = '#e8e8e8';
          c.font = `${Math.round(cy * 0.2)}px sans-serif`;
          c.textAlign = 'center';
          c.fillText(String(i + 1), x, y - Math.min(cx, cy) * 0.42);
        }
      }, 0, h / 2, d / 2 + 0.03, { rough: 0.5, metal: 0.3 });
      // handles and corners
      [-1, 1].forEach((sx) => {
        rod(g, [sx * (w / 2 + 0.6), h * 0.3, -d * 0.25], [sx * (w / 2 + 0.6), h * 0.7, -d * 0.25], 0.3, MAT.chrome());
        rod(g, [sx * (w / 2 + 0.6), h * 0.3, d * 0.25], [sx * (w / 2 + 0.6), h * 0.7, d * 0.25], 0.3, MAT.chrome());
      });
      cyl(g, 1, 1, 2, std(0x111111, 0.6), 0, h / 2, -d / 2 - 1).rotation.x = PI / 2; // multicore tail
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

  // In-ear bodypack (receiver) with its antenna
  S.define('bodypack', {
    build(g, o, w, h, d) {
      rbox(g, w * 0.8, Math.min(1, h), d * 0.75, 0.3, std(0x2a2b2e, 0.4, 0.5, { key: 'bodypack' }), 0, 0.5, 0);
      box(g, w * 0.4, 0.1, d * 0.18, std(0x0e2a44, 0.2, 0, { emissive: 0x3a8fd0, emissiveIntensity: 0.6, key: 'scr' }), 0, 1, -d * 0.1);
      rod(g, [w * 0.25, 0.8, -d * 0.35], [w * 0.25, 0.8, -d * 0.5 - 2], 0.12, std(0x111111, 0.6));
      // earphone lead coiled beside it
      const pts = [];
      for (let i = 0; i <= 30; i++) pts.push(new T.Vector3(-w * 0.1 + Math.cos(i * 0.6) * w * 0.25, 0.2, d * 0.45 + Math.sin(i * 0.6) * d * 0.12 + i * 0.03));
      add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.08, 6), std(0x111111, 0.6, 0, { key: 'cable' }));
    },
  });

  // Personal monitor mixer on a mic stand
  S.define('personalmix', {
    build(g, o, w, h, d) {
      const m = MAT.satin();
      cyl(g, 5.3, 5.5, 0.9, std(0x151515, 0.35, 0.5, { key: 'castBase' }), 0, 0, 0, 40);
      cyl(g, 0.45, 0.45, h - 6, m, 0, 0.9, 0, 12);
      const head = new T.Group();
      head.position.set(0, h - 5, 0);
      head.rotation.x = 0.7;
      g.add(head);
      rbox(head, w, 1.8, d * 0.7, 0.3, std(0x1b1c1e, 0.4, 0.4, { key: 'pmix' }), 0, 0, 0);
      for (let i = 0; i < 16; i++) cyl(head, 0.3, 0.3, 0.4, std(i % 4 === 0 ? 0xd62a1f : 0x111111, 0.4, 0, { key: 'pbtn' + (i % 4 === 0) }), -w / 2 + 1 + (i % 8) * ((w - 2) / 7), 0.9, -1 + Math.floor(i / 8) * 1.6, 8);
      cyl(head, 1.2, 1.2, 0.8, std(0x111111, 0.4), w * 0.3, 0.9, d * 0.2, 20);
    },
  });

  // Handheld mic lying on the floor or a table: the same vocal mic as on the stands; wireless ones
  // have a longer handle with a battery barrel and a coloured ID ring.
  S.define('handheld', {
    build(g, o, w, h, d) {
      if (!S.micPart) return;
      const mc = S.micPart('dyn');
      const body = mc.children[0];
      body.removeFromParent();
      body.children[body.children.length - 1].removeFromParent(); // no clip
      if (o.wireless) {
        // battery barrel and end cap below the handle
        add(body, new T.LatheGeometry([[0.4, 2.3], [0.47, 2.35], [0.5, 4.4], [0.46, 4.7], [0.3, 4.8], [0.001, 4.82]].map(([r, y]) => new T.Vector2(r, y)), 32), std(0x2c2e31, 0.45, 0.5, { key: 'txBarrel' }));
        const ring = add(body, new T.CylinderGeometry(0.51, 0.51, 0.25, 32), std(o.ring || 0x2f6fd6, 0.4, 0.2, { key: 'idRing' + (o.ring || 0) }), 0, 2.6, 0);
        ring.castShadow = true;
      }
      const len = o.wireless ? 9.8 : 7.4; // real lengths: about 10" wireless, 6.3-7.5" wired
      const s = Math.min(d / len, 1.6);
      const grp = new T.Group();
      grp.add(body);
      body.position.set(0, 0, 0);
      body.scale.setScalar(s);
      // lying along z with the grille toward +z, resting on the ball and the handle
      body.rotation.x = -PI / 2;
      body.position.set(0, 0.95 * s, (o.wireless ? 0.05 : -1.2) * s); // centred on the item
      body.rotation.z = 0;
      g.add(grp);
      grp.rotation.x = 0.06;
    },
  });

  // Clip-on instrument mic (small capsule on a gooseneck from a rim clamp) or a headset mic.
  S.define('smallmic', {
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
      // rim clamp
      const cl = rbox(g, 0.7, 0.9, 1.0, 0.15, blk, 0, 0.45, -d * 0.3);
      cl.castShadow = true;
      cyl(g, 0.22, 0.22, 0.4, MAT.chrome(), 0.45, 0.45, -d * 0.3, 16).rotation.z = PI / 2;
      // gooseneck: a ribbed curve up and over
      const curve = new T.CatmullRomCurve3([new T.Vector3(0, 0.9, -d * 0.3), new T.Vector3(0, 2.9, -d * 0.12), new T.Vector3(0, 3.1, d * 0.12), new T.Vector3(0, 2.6, d * 0.32)]);
      add(g, new T.TubeGeometry(curve, 40, 0.16, 10, false), std(0x222222, 0.5, 0.6, { key: 'gooseneck' }));
      // capsule pointing down at the head, with a mesh grille end
      const cap = new T.Group();
      cap.position.set(0, 2.6, d * 0.32);
      cap.rotation.x = 1.15;
      g.add(cap);
      add(cap, new T.CylinderGeometry(0.45, 0.36, 3.0, 28), blk, 0, -1.5, 0);
      add(cap, new T.CylinderGeometry(0.45, 0.45, 0.8, 28), std(0x8a8a8a, 0.4, 0.7, { key: 'smGrille' }), 0, -3.4, 0);
    },
  });

  // Large-diaphragm condenser in a spider shock mount (on a boom stand or on its own)
  function ldc(g) {
    const body = add(g, new T.CylinderGeometry(1.1, 1.1, 5.5, 24), std(0xb9bcbf, 0.3, 0.85, { key: 'ldcBody' }), 0, 0, 0);
    const head = add(g, new T.SphereGeometry(1.15, 24, 16), std(0xcfd2d5, 0.45, 0.9, { key: 'ldcGrille' }), 0, 2.9, 0);
    head.scale.y = 1.35;
    torus(g, 2.2, 0.15, std(0x111111, 0.5), 0, -0.8, 0, PI / 2);
    torus(g, 2.2, 0.15, std(0x111111, 0.5), 0, 1.4, 0, PI / 2);
    return body;
  }
  S.ldcPart = () => {
    const g = new T.Group(); // hangs down from the clip
    const inner = new T.Group();
    inner.position.y = -4.2;
    g.add(inner);
    ldc(inner);
    add(g, new T.CylinderGeometry(0.5, 0.5, 1.2, 12), std(0x161616, 0.7), 0, -0.4, 0);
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
  let glowTex = null;
  function lampGlowTexture() {
    if (glowTex) return glowTex;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    glowTex = new T.CanvasTexture(c);
    return glowTex;
  }
  S.define('musicstand', {
    build(g, o, w, h, d) {
      const m = MAT.satin();
      const deskH = h - 7;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 2;
        rod(g, [Math.cos(a) * 9, 0.4, Math.sin(a) * 9], [0, 9, 0], 0.3, m);
      }
      cyl(g, 0.4, 0.4, deskH, m, 0, 0, 0, 10);
      const desk = new T.Group();
      desk.position.set(0, deskH, 0);
      desk.rotation.x = -0.35;
      g.add(desk);
      boxB(desk, w, 13, 0.25, std(0x161616, 0.5, 0.3, { key: 'msDesk' }), 0, 0, 0);
      boxB(desk, w, 0.3, 2.2, std(0x161616, 0.5, 0.3, { key: 'msDesk' }), 0, 0, -1.1);
      box(desk, w * 0.8, 10, 0.05, std(0xf4f1e8, 0.9, 0, { key: 'paper' }), 0, 6.6, -0.16);
      if (o.lamp) {
        rod(desk, [0, 13, 0], [0, 15, -3], 0.2, m);
        cyl(desk, 0.6, 1.4, 1.6, std(0x161616, 0.5), 0, 14.2, -3.6, 16);
        // a small, dim incandescent bulb: warm glow on the head, a faint wash on the music and a pool on the floor
        const bulb = new T.Mesh(new T.SphereGeometry(0.7, 10, 8), new T.MeshStandardMaterial({ color: 0x3a2410, emissive: 0xffa04d, emissiveIntensity: 0.7, roughness: 0.4 }));
        bulb.position.set(0, 14.2, -3.6);
        desk.add(bulb);
        const wash = new T.Mesh(new T.PlaneGeometry(w * 0.9, 13), new T.MeshBasicMaterial({ map: lampGlowTexture(), color: 0xffb070, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false }));
        wash.position.set(0, 0.3, 0.2);
        desk.add(wash);
        const pool = new T.Mesh(new T.PlaneGeometry(w * 2.2, 30), new T.MeshBasicMaterial({ map: lampGlowTexture(), color: 0xffb070, transparent: true, opacity: 0.1, blending: T.AdditiveBlending, depthWrite: false }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(0, 0.3, -8);
        g.add(pool);
      }
    },
  });

  // Column PA: slim column on a sub base, or a speaker on a pole over a sub
  S.define('columnpa', {
    build(g, o, w, h, d) {
      const body = std(o.white ? 0xe9e9e6 : 0x1c1c1d, 0.5, 0.15, { key: 'colpa' + !!o.white });
      const sub = Math.min(26, h * 0.32);
      if (o.pole) {
        // sub, pole, two-way top
        boxB(g, w, sub, d, body, 0, 0, 0);
        plane(g, w - 1.4, sub - 1.4, std(0x2a2a2c, 0.7, 0.4, { map: S.util.tex('perf'), key: 'colgr' }), 0, sub / 2, d / 2 + 0.05);
        cyl(g, 0.7, 0.7, h - sub - 22, MAT.satin(), 0, sub, 0, 12);
        const tw = w * 0.65, td = d * 0.6;
        boxB(g, tw, 22, td, body, 0, h - 22, 0);
        plane(g, tw - 1.2, 21, std(0x2a2a2c, 0.7, 0.4, { map: S.util.tex('perf'), key: 'colgr' }), 0, h - 11, td / 2 + 0.05);
        return;
      }
      boxB(g, w, sub, d, body, 0, 0, 0);
      plane(g, w - 1.4, sub - 4, std(0x2a2a2c, 0.7, 0.4, { map: S.util.tex('perf'), key: 'colgr' }), 0, sub / 2 + 1, d / 2 + 0.05);
      const cw = Math.min(w * 0.42, 5), cd = Math.min(d * 0.45, 5.5);
      rbox(g, cw, h - sub - 1, cd, 0.8, body, 0, sub + (h - sub) / 2, -d * 0.05);
      plane(g, cw - 0.8, h - sub - 3, std(0x2a2a2c, 0.7, 0.4, { map: S.util.tex('perf'), key: 'colgr' }), 0, sub + (h - sub) / 2, -d * 0.05 + cd / 2 + 0.03);
    },
  });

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

  // DJ controller: two jogs and a mixer section in one slab
  S.define('djcontroller', {
    faceBack: true,
    build(g, o, w, h, d) {
      const G = new T.Group();
      G.rotation.y = PI;
      g.add(G);
      rbox(G, w, Math.min(h, 2.4), d, 0.5, std(0x18181a, 0.4, 0.3, { key: 'djc' }), 0, Math.min(h, 2.4) / 2, 0);
      const top = Math.min(h, 2.4);
      [-1, 1].forEach((sx) => {
        cyl(G, d * 0.28, d * 0.28, 0.5, MAT.brushed(), sx * w * 0.3, top, d * 0.05, 48);
        cyl(G, d * 0.22, d * 0.22, 0.55, std(0x0d0d0d, 0.3, 0.6), sx * w * 0.3, top, d * 0.05, 48);
        for (let i = 0; i < 8; i++) rbox(G, 1.1, 0.35, 1.1, 0.15, std([0xd62a1f, 0x2fa0ff, 0x7a3fd0, 0x2fd06a][i % 4], 0.6, 0, { key: 'djpad' + (i % 4) }), sx * w * 0.3 - 2.6 + (i % 4) * 1.7, top + 0.15, d * 0.36 + Math.floor(i / 4) * 1.4);
      });
      for (let i = 0; i < 2; i++) box(G, 0.4, 0.5, 3, std(0x0b0b0b, 0.6), (i - 0.5) * 2.4, top + 0.2, d * 0.18);
      box(G, 3, 0.5, 0.5, std(0x0b0b0b, 0.6), 0, top + 0.2, d * 0.4);
      for (let i = 0; i < 12; i++) cyl(G, 0.35, 0.35, 0.6, std(0x111111, 0.4), (i % 3 - 1) * 1.4 + (i % 2 ? 0.1 : 0), top, -d * 0.35 + Math.floor(i / 3) * 1.4, 12);
    },
  });
})();
