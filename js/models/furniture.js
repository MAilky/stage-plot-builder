/*
 * Furniture, video and venue items: tables, sofa, lamp, plant, font,
 * lectern, laptop, tablet, TV, camera, projector, screens, LED wall, fan,
 * hazer, sandbag, extinguisher, first aid, exit sign, choir risers.
 * Seating, stands and the podium are in seating.js.
 * Typical real sizes: 6 ft trestle table 1830 × 760 × 740 mm; LED wall tiles 500 × 500 mm.
 * Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, rbox, plane, paintedFace, canvasTex, M, rng, lathe, torus } = S.util;
  const PI = Math.PI;
  const wood = () => (S.pianoParts ? S.pianoParts.woodTex(0x6b4426, 'oak') : std(0x6b4426, 0.5));

  // Baptismal font: stone bowl on a turned pedestal
  S.define('font', {
    build(g, o, w, h, d) {
      const r = Math.min(w, d) / 2;
      const stone = std(0xd9d4c7, 0.8, 0, { key: 'stone' });
      lathe(g, [[0, 0], [r * 0.7, 0], [r * 0.7, 3], [r * 0.3, 5], [r * 0.25, h - 10], [r * 0.5, h - 8], [r, h - 2], [r, h], [r * 0.85, h], [r * 0.4, h - 6], [0, h - 6]], stone, 0, 0, 0, 40);
      cyl(g, r * 0.8, r * 0.8, 0.2, std(0x9fc3d6, 0.1, 0, { key: 'water' }), 0, h - 2.6, 0, 32);
    },
  });

  S.define('sofa', {
    build(g, o, w, h, d) {
      const lea = std(o.color || 0x3a2418, 0.55, 0, { key: 'sofa' + (o.color || '') });
      boxB(g, w, 15, d, lea, 0, 3, 0);
      [-1, 1].forEach((sx) => rbox(g, 6, 24, d, 2, lea, sx * (w / 2 - 3), 12, 0));
      rbox(g, w, 30, 8, 2.5, lea, 0, 15, -d / 2 + 4);
      const n = Math.max(2, Math.round((w - 12) / 26));
      for (let i = 0; i < n; i++) rbox(g, (w - 12) / n - 0.6, 5, d - 9, 2, lea, -w / 2 + 6 + ((w - 12) / n) * (i + 0.5), 20, 4);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 1, 0.8, 3, std(0x1a120c, 0.5), sx * (w / 2 - 3), 0, sz * (d / 2 - 3), 10)));
    },
  });

  /* -------------------------------------------------------- tables */

  S.define('table', {
    build(g, o, w, h, d) {
      const top = o.wood ? wood() : std(0x161616, 0.7, 0, { key: 'tableTop' });
      const round = o.round || Math.abs(w - d) < 1 && o.shape === 'round';
      if (round) {
        cyl(g, w / 2, w / 2, 1.2, top, 0, h - 1.2, 0, 48);
        if (o.cloth !== false) {
          // floor-length cloth: falls from the edge of the top and flares into soft folds at the floor
          const R = w / 2 + 0.4, H2 = h - 0.6;
          const geo = new T.CylinderGeometry(R, R + 2.2, H2, 120, 8, true);
          const p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
            const a = Math.atan2(z, x), k = 1 - (y + H2 / 2) / H2; // 0 at top, 1 at floor
            const r = Math.hypot(x, z) + Math.sin(a * 22) * 1.1 * Math.pow(k, 1.3);
            p.setX(i, Math.cos(a) * r); p.setZ(i, Math.sin(a) * r);
          }
          geo.computeVertexNormals();
          const cm = M('clothDS' + (o.clothColor || ''), () => { const m = std(o.clothColor || 0x121212, 0.95).clone(); m.side = T.DoubleSide; return m; });
          add(g, geo, cm, 0, H2 / 2, 0);
          cyl(g, R, R, 0.5, cm, 0, h - 0.6, 0, 64);
          torus(g, R, 0.35, cm, 0, h - 0.4, 0, PI / 2, 64);
        }
        else {
          cyl(g, 1.2, 1.2, h - 1.2, MAT.satin(), 0, 0, 0, 12);
          cyl(g, w * 0.25, w * 0.25, 0.8, MAT.satin(), 0, 0, 0, 24);
        }
        return;
      }
      if (o.skirt && !o.wood) rbox(g, w, 1.2, d, 0.35, std(0x202020, 0.85, 0, { key: 'tableFelt' }), 0, h - 0.6, 0);
      else boxB(g, w, 1.2, d, top, 0, h - 1.2, 0);
      if (o.cloth || o.skirt) {
        // black stage skirt on three sides
        // box-pleated stage skirt clipped under the top edge, hanging to the floor
        const sk = M('skirtP' + (o.clothColor || ''), () => {
          const m = std(o.clothColor || 0x141414, 0.95).clone();
          m.side = T.DoubleSide;
          return m;
        });
        const sh = h - 0.9;
        const pleat = (len, x, z, ry) => {
          const n = Math.max(8, Math.round(len * 2));
          const geo = new T.PlaneGeometry(len, sh, n, 1);
          const p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) p.setZ(i, 0.32 * Math.abs(Math.sin((p.getX(i) / 2.4) * PI)));
          geo.computeVertexNormals();
          const m = add(g, geo, sk, x, sh / 2 + 0.1, z);
          m.rotation.y = ry;
          return m;
        };
        pleat(w + 0.8, 0, d / 2 + 0.05, 0);
        [-1, 1].forEach((sx) => pleat(d + 0.8, sx * (w / 2 + 0.05), 0, sx * PI / 2));
        // clip strip along the top edge
        boxB(g, w + 0.5, 1.0, 0.35, sk, 0, h - 1.6, d / 2 + 0.2);
        [-1, 1].forEach((sx) => boxB(g, 0.35, 1.0, d + 0.4, sk, sx * (w / 2 + 0.2), h - 1.6, 0));
        if (o.cloth) boxB(g, w + 0.4, 0.4, d + 0.4, sk, 0, h - 0.2, 0);
      }
      if (o.perc) {
        // percussion trap table: a few hand instruments laid out on the padded top
        const y = h;
        torus(g, 4.6, 0.9, std(0xc9a46a, 0.45, 0, { key: 'tambWood' }), -w * 0.25, y + 0.9, 0, PI / 2, 32);
        add(g, new T.CircleGeometry(4.4, 32), std(0xe8dcc0, 0.7, 0, { key: 'tambHead' }), -w * 0.25, y + 1.75, 0).rotation.x = -PI / 2;
        [[0, -d * 0.15], [1.4, -d * 0.18], [0.7, -d * 0.05]].forEach(([x, z], i) => sphere(g, 0.9, std([0xd23a2a, 0xe0b020, 0x2a6ad0][i], 0.4), x, y + 0.9, z, 12).scale.set(1, 0.8, 1.3));
        const cb = boxB(g, 2.6, 2.2, 5.5, std(0x1a1a1a, 0.4, 0.6, { key: 'cowbell' }), w * 0.22, y, -d * 0.1);
        cb.rotation.y = 0.4;
        rod(g, [w * 0.05, y + 0.5, d * 0.2], [w * 0.3, y + 0.5, d * 0.25], 0.35, std(0xc9a46a, 0.5, 0, { key: 'stickWood' }));
        rod(g, [w * 0.05, y + 0.5, d * 0.27], [w * 0.3, y + 0.5, d * 0.3], 0.35, std(0xc9a46a, 0.5, 0, { key: 'stickWood' }));
      }
      // folding trestle legs
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - 4);
        rod(g, [x, 0.5, d / 2 - 2], [x, h - 1.2, d / 2 - 2], 0.5, MAT.satin());
        rod(g, [x, 0.5, -d / 2 + 2], [x, h - 1.2, -d / 2 + 2], 0.5, MAT.satin());
        rod(g, [x, 0.6, d / 2 - 2], [x, 0.6, -d / 2 + 2], 0.5, MAT.satin());
      });
    },
  });

  S.define('lectern', {
    // The front panel faces the audience (+z); the reading top slopes down to
    // the speaker standing behind, with its ledge on their side.
    build(g, o, w, h, d) {
      const m = o.wood === false ? std(0x1a1a1a, 0.5, 0.2) : wood();
      boxB(g, w * 0.7, h - 7.5, d * 0.6, m, 0, 0, d * 0.1);
      boxB(g, w, 2, d, m, 0, 0, 0);
      const tilt = 0.25, td = d * 0.85, cz = d * 0.05, cy = h - 4.3;
      const top = box(g, w, 1.4, td, m, 0, cy, cz);
      top.rotation.x = -tilt;
      // the wedge between the column and the sloping top
      const under = (z) => cy - 0.72 + (z - cz) * Math.tan(tilt);
      const z0 = d * 0.1 - d * 0.3, z1 = d * 0.1 + d * 0.3;
      S.util.profileX(g, [[z0, h - 7.5], [z1, h - 7.5], [z1, under(z1)], [z0, under(z0)]], w * 0.7, m);
      // ledge along the speaker's edge
      const ez = cz - (td / 2) * Math.cos(tilt) + 0.3, ey = cy - (td / 2) * Math.sin(tilt);
      boxB(g, w, 1.5, 1, m, 0, ey, ez);
      if (o.mic) {
        rod(g, [w * 0.22, h - 3, d * 0.2], [w * 0.1, h + 8, -d * 0.22], 0.15, std(0x111111, 0.5, 0.4));
        sphere(g, 0.5, std(0x111111, 0.6), w * 0.1, h + 8, -d * 0.22, 10);
      }
    },
  });

  /* ------------------------------------------------- lamp and plant */

  S.define('lamp', {
    build(g, o, w, h, d) {
      const m = std(0x2a2218, 0.4, 0.6, { key: 'lampBrass' });
      cyl(g, w * 0.35, w * 0.4, 1.2, m, 0, 0, 0, 24);
      cyl(g, 0.5, 0.5, h - 12, m, 0, 1.2, 0, 10);
      const shade = cyl(g, w * 0.3, w * 0.5, 11, M('shade', () => new T.MeshStandardMaterial({ color: 0xf2e6cc, roughness: 0.9, emissive: 0xffd9a0, emissiveIntensity: 0.35, side: T.DoubleSide })), 0, h - 12, 0, 32);
      shade.geometry = new T.CylinderGeometry(w * 0.3, w * 0.5, 11, 32, 1, true);
    },
  });

  S.define('plant', {
    build(g, o, w, h, d) {
      const potH = Math.min(14, h * 0.3);
      lathe(g, [[0, 0], [w * 0.28, 0], [w * 0.34, potH], [w * 0.36, potH], [0, potH]], std(0x2a2a2a, 0.6), 0, 0, 0, 32);
      const leaf = std(0x2f6b2a, 0.6, 0, { key: 'leaf', side: T.DoubleSide });
      leaf.side = T.DoubleSide;
      const r = rng(5);
      for (let i = 0; i < 26; i++) {
        const a = r() * PI * 2, lift = 0.3 + r() * 0.9;
        const L = (h - potH) * (0.45 + r() * 0.55);
        const tip = [Math.cos(a) * w * 0.45 * (1 - lift * 0.4), potH + L * Math.min(1, lift + 0.3), Math.sin(a) * w * 0.45 * (1 - lift * 0.4)];
        rod(g, [0, potH, 0], tip, 0.15, std(0x3a5a1e, 0.7));
        const lf = add(g, new T.SphereGeometry(1, 10, 6), leaf, ...tip);
        lf.scale.set(w * 0.08, 0.3, w * 0.22);
        lf.rotation.y = -a + PI / 2;
        lf.rotation.z = 0.4;
      }
    },
  });

  /* ---------------------------------------------------------- video */

  const screenMat = (key, emiss = 0.5) => M('scrn|' + key, () => {
    const t = canvasTex('scrnTex|' + key, 256, 160, (c, cw, ch) => {
      const gr = c.createLinearGradient(0, 0, cw, ch);
      gr.addColorStop(0, '#173a6b');
      gr.addColorStop(1, '#0b1630');
      c.fillStyle = gr;
      c.fillRect(0, 0, cw, ch);
      c.fillStyle = 'rgba(255,255,255,0.15)';
      for (let i = 0; i < 6; i++) c.fillRect(20, 20 + i * 20, cw * (0.3 + ((i * 37) % 50) / 100), 8);
    });
    return new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: emiss, roughness: 0.25 });
  });

  S.define('laptop', {
    faceBack: true,
    build(g, o, w, h, d) {
      const al = std(0xb9bcc0, 0.35, 0.8, { key: 'laptopAl' });
      boxB(g, w, 0.6, d, al, 0, 0, 0);
      box(g, w * 0.9, 0.05, d * 0.45, std(0x111111, 0.6), 0, 0.62, -d * 0.12); // keys
      // lid hinged at the far edge (+z), open about 106°, screen facing the user at -z
      const lid = new T.Group();
      lid.position.set(0, 0.6, d / 2);
      lid.rotation.x = 1.85;
      g.add(lid);
      box(lid, w, 0.3, d, al, 0, 0.15, -d / 2);
      const sc = plane(lid, w * 0.92, d * 0.86, screenMat('laptop'), 0, -0.02, -d / 2);
      sc.rotation.x = PI / 2;
    },
  });

  S.define('tablet', {
    build(g, o, w, h, d) {
      // tablet in a clamp on a mic stand
      const m = MAT.satin();
      cyl(g, 5.3, 5.5, 0.9, std(0x151515, 0.35, 0.5, { key: 'castBase' }), 0, 0, 0, 40);
      cyl(g, 0.45, 0.45, h - 4, m, 0, 0.9, 0, 12);
      const t = new T.Group();
      t.position.set(0, h - 4, 0);
      t.rotation.x = -0.9;
      g.add(t);
      rbox(t, w, 0.4, d, 0.4, std(0x111111, 0.4, 0.3), 0, 0.2, 0);
      plane(t, w * 0.9, d * 0.85, screenMat('tablet'), 0, 0.42, 0).rotation.x = -PI / 2;
    },
  });

  S.define('tv', {
    build(g, o, w, h, d) {
      const m = MAT.satin();
      const sh = w * 0.58;
      // trolley stand
      [-1, 1].forEach((sx) => {
        cyl(g, 0.9, 0.9, h - sh * 0.5, m, sx * w * 0.2, 0, 0, 12);
        boxB(g, 2, 1, d, m, sx * w * 0.2, 1.5, 0);
        [-1, 1].forEach((sz) => sphere(g, 1.2, MAT.rubber(), sx * w * 0.2, 1.2, sz * (d / 2 - 1.5), 10));
      });
      boxB(g, w, sh, 2, std(0x0c0c0c, 0.3, 0.3), 0, h - sh, 0);
      plane(g, w - 1, sh - 1, screenMat('tv', 0.6), 0, h - sh / 2, 1.05);
    },
  });

  S.define('confidence', {
    build(g, o, w, h, d) {
      // floor monitor screen in a wedge-shaped case, facing the performer (-z)
      const sh = [[d / 2, 0], [-d / 2, 0], [-d / 2, h * 0.3], [d / 2, h], [d / 2, 0]];
      S.util.profileX(g, sh, w, std(0x151515, 0.6, 0.2, { key: 'confCase' }), 0.2);
      const ang = Math.atan2(h * 0.7, d);
      const grp = new T.Group();
      grp.rotation.y = PI; // facing the performer behind it
      g.add(grp);
      const p = plane(grp, w - 1.4, Math.hypot(d, h * 0.7) - 1.6, screenMat('conf'), 0, (h * 0.3 + h) / 2 + 0.05, 0.03);
      p.rotation.x = -(PI / 2 - ang);
    },
  });

  // A camcorder on a fluid-head tripod: lens with rings and hood, side screen,
  // viewfinder, top handle with its gun mic, and the pan handle
  S.define('camera', {
    build(g, o, w, h, d) {
      const legs = std(0x202124, 0.35, 0.6, { key: 'camLegs' }), blk = std(0x141416, 0.45, 0.3, { key: 'camBlk' });
      const body = std(0x2a2b2f, 0.42, 0.4, { key: 'camBody' }), glass = std(0x0b1220, 0.04, 0.6, { key: 'camGlass' });
      const topY = h - 11.5, R = Math.min(w, d) * 0.46;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 2, c = Math.cos(a), sn = Math.sin(a);
        const k = 0.45, mid = [c * R * (1 - k), 0.5 + (topY - 0.5) * k, sn * R * (1 - k)];
        rod(g, [c * R, 0.5, sn * R], mid, 0.42, MAT.chrome(), 10);
        rod(g, mid, [c * 1.4, topY, sn * 1.4], 0.62, legs, 10);
        cyl(g, 0.55, 0.7, 0.7, MAT.rubber(), c * R, 0, sn * R, 10);
        rod(g, [c * R * 0.62, topY * 0.36, sn * R * 0.62], [0, topY * 0.36, 0], 0.18, blk, 6);
        cyl(g, 0.8, 0.8, 1.1, blk, mid[0], mid[1] - 0.55, mid[2], 12);
      }
      cyl(g, 0.55, 0.55, topY * 0.64, legs, 0, topY * 0.36, 0, 12);
      cyl(g, 1.9, 1.5, 1.6, blk, 0, topY - 0.6, 0, 24); // bowl
      cyl(g, 1.5, 1.8, 1.6, legs, 0, topY + 1, 0, 24); // fluid head
      rbox(g, 3.6, 0.6, 5.4, 0.15, blk, 0, topY + 2.9, 0); // quick-release plate
      rod(g, [-1.6, topY + 1.8, -1], [-3.4, topY - 1.6, -10.5], 0.3, legs, 8); // pan handle
      rod(g, [-3, topY - 0.9, -8.8], [-3.6, topY - 2, -12], 0.55, MAT.rubber(), 10);
      const cam = new T.Group();
      cam.position.set(0, topY + 3.2, 0);
      g.add(cam);
      rbox(cam, 4.6, 5.4, 10, 1, body, 0, 2.7, -1);
      // lens: barrel, focus and zoom rings, hood and front glass
      const barrel = (r, len, z, m) => {
        const c = cyl(cam, r, r, len, m, 0, 0, 0, 28);
        c.rotation.x = PI / 2;
        c.position.set(0, 2.9, z);
        return c;
      };
      barrel(1.85, 3.4, 5.6, blk);
      barrel(2.02, 1.1, 6.1, std(0x0c0c0d, 0.8, 0.1, { key: 'camRing' }));
      barrel(1.95, 0.5, 4.7, std(0x0c0c0d, 0.8, 0.1, { key: 'camRing' }));
      rbox(cam, 5, 4.2, 2.4, 0.3, blk, 0, 2.9, 8.4); // matte-box style hood
      const front = add(cam, new T.CircleGeometry(1.55, 28), glass, 0, 2.9, 9.66);
      front.renderOrder = 1;
      add(cam, new T.TorusGeometry(1.65, 0.14, 8, 32), MAT.chrome(), 0, 2.9, 9.66);
      // flip-out screen on the left, viewfinder, battery and top handle
      box(cam, 0.35, 2.8, 4.4, blk, -2.7, 3.1, -0.6);
      plane(cam, 3.9, 2.3, std(0x1d4f8a, 0.15, 0, { emissive: 0x2866a8, emissiveIntensity: 0.55, key: 'camScr' }), -2.89, 3.1, -0.6).rotation.y = -PI / 2;
      rod(cam, [-1.5, 4.6, -5.6], [-1.5, 4.6, -8.4], 0.8, blk, 12);
      rod(cam, [-1.5, 4.6, -8.4], [-1.5, 4.6, -9.1], 1.05, MAT.rubber(), 14);
      box(cam, 2.8, 3, 1.4, std(0x101011, 0.6, 0.2, { key: 'camBatt' }), 0.6, 2.4, -6.7);
      rod(cam, [0, 5.4, -3.6], [0, 7, -3.6], 0.4, blk, 8);
      rod(cam, [0, 5.4, 2.4], [0, 7, 2.4], 0.4, blk, 8);
      rod(cam, [0, 7, -4.4], [0, 7, 3.6], 0.55, blk, 10);
      rod(cam, [0, 8.3, 0.2], [0, 8.3, 7.4], 0.5, std(0x0d0d0e, 0.95, 0, { key: 'camFoam', map: S.util.tex('coated') }), 12);
      rod(cam, [0, 7.2, 3], [0, 8.1, 3], 0.25, blk, 6);
      box(cam, 0.3, 0.7, 0.7, std(0xd8261e, 0.4, 0, { emissive: 0xc01810, emissiveIntensity: 0.6, key: 'camTally' }), 1.4, 5.6, 3.4);
    },
  });

  // Short-throw style projector: recessed lens with its ring, side vents,
  // keys and a lens-shift dial on top, on three feet
  S.define('projector', {
    build(g, o, w, h, d) {
      const hh = Math.min(h, 6), by = 0.5, bh = hh - by;
      const skin = std(0xe8e8e6, 0.42, 0.1, { key: 'projBody' }), slot = std(0x2b2c2f, 0.7, 0.2, { key: 'projSlot' });
      rbox(g, w, bh, d, 0.9, skin, 0, by + bh / 2, 0);
      [[-0.38, -0.36], [0.38, -0.36], [0, 0.38]].forEach(([x, z]) => cyl(g, 0.55, 0.65, by, MAT.rubber(), w * x, 0, d * z, 12));
      const lx = w * 0.2, ly = by + bh * 0.52, r = Math.min(bh * 0.38, 2);
      const bez = cyl(g, r + 0.45, r + 0.45, 0.5, slot, 0, 0, 0, 32);
      bez.rotation.x = PI / 2;
      bez.position.set(lx, ly, d / 2 + 0.05);
      add(g, new T.TorusGeometry(r, 0.22, 10, 36), MAT.chrome(), lx, ly, d / 2 + 0.34);
      const lens = add(g, new T.SphereGeometry(r * 0.86, 24, 12, 0, PI * 2, 0, PI / 2), std(0x0a1830, 0.03, 0.7, { key: 'projLens' }), lx, ly, d / 2 + 0.2);
      lens.rotation.x = PI / 2;
      lens.scale.y = 0.35;
      // intake slats on the front left and along both sides
      for (let i = 0; i < 7; i++) box(g, w * 0.3, 0.16, 0.12, slot, -w * 0.24, by + bh * 0.24 + i * bh * 0.085, d / 2 + 0.02);
      [-1, 1].forEach((sx) => {
        for (let i = 0; i < 9; i++) box(g, 0.12, bh * 0.5, 0.32, slot, sx * (w / 2 + 0.02), by + bh * 0.48, -d * 0.32 + i * d * 0.072);
      });
      // keys and the dial on top
      for (let i = 0; i < 6; i++) cyl(g, 0.32, 0.32, 0.12, slot, -w * 0.3 + (i % 3) * 1.1, hh - 0.04, -d * 0.18 + Math.floor(i / 3) * 1.1, 12);
      cyl(g, 1.3, 1.3, 0.18, slot, w * 0.18, hh - 0.06, d * 0.08, 28);
      cyl(g, 0.7, 0.7, 0.16, skin, w * 0.18, hh + 0.06, d * 0.08, 20);
    },
  });

  S.define('projscreen', {
    build(g, o, w, h, d) {
      const m = std(0x161616, 0.6, 0.2, { key: 'scrFrame' });
      const sh = Math.min(h - 6, w * 0.6);
      boxB(g, w, sh, 1, m, 0, h - sh, 0);
      plane(g, w - 3, sh - 3, std(0xf4f4f2, 0.9, 0, { key: 'scrSurf' }), 0, h - sh / 2, 0.55);
      [-1, 1].forEach((sx) => {
        boxB(g, 1.4, h - sh, 1.4, m, sx * (w / 2 - 0.7), 0, 0);
        boxB(g, 2, 1, Math.max(d, 24), m, sx * (w / 2 - 0.7), 0, 0);
      });
    },
  });

  S.define('ledwall', {
    build(g, o, w, h, d) {
      const tile = 19.7; // 500 mm panels
      const wallH = Math.min(h, Math.round(h / tile) * tile || tile);
      const t = canvasTex('ledTile', 256, 256, (c, cw, ch) => {
        c.fillStyle = '#0e0f13';
        c.fillRect(0, 0, cw, ch);
        for (let y = 4; y < ch; y += 8) for (let x = 4; x < cw; x += 8) {
          c.fillStyle = '#343946';
          c.fillRect(x, y, 3, 3);
        }
        // the panel joins
        c.strokeStyle = '#000';
        c.lineWidth = 5;
        c.strokeRect(0, 0, cw, ch);
        c.strokeStyle = '#3a3d46';
        c.lineWidth = 2;
        c.strokeRect(4, 4, cw - 8, ch - 8);
      }, [Math.max(1, Math.round(w / tile)), Math.max(1, Math.round(wallH / tile))]);
      const face = M('ledFace|' + w + '|' + wallH, () => new T.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.2 }));
      // copy texture repeat per size
      face.map = t.clone();
      face.map.needsUpdate = true;
      face.map.repeat.set(Math.max(1, Math.round(w / tile)), Math.max(1, Math.round(wallH / tile)));
      // the screen faces the audience from the front of the footprint
      const zw = d / 2 - 2.1;
      boxB(g, w, wallH, 4, std(0x1a1a1c, 0.5, 0.4), 0, h - wallH, zw);
      plane(g, w, wallH, face, 0, h - wallH / 2, zw + 2.05);
      // ground support: two-tier frame behind it
      const m = MAT.satin();
      for (let x = -w / 2 + 6; x <= w / 2 - 6; x += Math.max(24, (w - 12) / 6)) {
        rod(g, [x, 0, zw - 2.6], [x, h - 1, zw - 2.6], 0.8, m);
        rod(g, [x, 0.8, zw], [x, 0.8, -d / 2 + 0.8], 0.8, m);
        rod(g, [x, h * 0.5, zw - 2.6], [x, 0.8, -d / 2 + 1], 0.6, m);
      }
    },
  });

  /* ----------------------------------------------- effects and safety */

  // Drum fan on a yoke: round wire guard front and back, a short steel drum, three blades, motor behind.
  S.define('fan', {
    build(g, o, w, h, d) {
      const m = std(0x26282b, 0.45, 0.55, { key: 'fanSteel' });
      const wire = std(0xb9bcc0, 0.3, 0.9, { key: 'fanWire' });
      const R = Math.max(4, Math.min(w / 2 - 1.4, h * 0.45));
      const cy = h - R - 0.4;
      const dd = Math.min(d * 0.45, R * 0.45);
      const head = new T.Group();
      head.position.set(0, cy, 0);
      head.rotation.x = -0.12; // tipped up a little toward the performer
      g.add(head);
      const shell = add(head, new T.CylinderGeometry(R, R, dd, 72, 1, true), M('fanShell', () => new T.MeshStandardMaterial({ color: 0x26282b, roughness: 0.45, metalness: 0.55, side: T.DoubleSide })));
      shell.rotation.x = PI / 2;
      [dd / 2, -dd / 2].forEach((z, k) => {
        S.util.torus(head, R, 0.3, m, 0, 0, z, 0, 72);
        [0.33, 0.66].forEach((f) => S.util.torus(head, R * f, 0.06, wire, 0, 0, z + (k ? -0.2 : 0.2), 0, 48));
        const n = k ? 12 : 20;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * PI * 2;
          rod(head, [Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12, z + (k ? -0.6 : 0.6)], [Math.cos(a) * R, Math.sin(a) * R, z], 0.05, wire, 6);
        }
      });
      // blades and hub
      const bm = std(0x3a3d41, 0.4, 0.6, { key: 'fanBlade' });
      for (let i = 0; i < 3; i++) {
        const bl = new T.Group();
        bl.rotation.z = (i / 3) * PI * 2;
        head.add(bl);
        const b = add(bl, new T.CylinderGeometry(R * 0.26, R * 0.12, R * 0.78, 24), bm, 0, R * 0.45, 0);
        b.scale.z = 0.12;
        b.rotation.y = 0.45;
      }
      cyl(head, R * 0.14, R * 0.14, dd * 0.5, m, 0, -dd * 0.25, 0, 32).rotation.x = PI / 2;
      const mot = cyl(head, R * 0.3, R * 0.3, dd * 0.9, m, 0, 0, 0, 40);
      mot.rotation.x = PI / 2;
      mot.position.set(0, 0, -dd / 2 - dd * 0.45);
      // yoke, pivot knobs and two foot bars
      const yx = R + 0.9;
      [-1, 1].forEach((sx) => {
        rod(g, [sx * yx, 1.2, 0], [sx * yx, cy, 0], 0.55, m, 16);
        rod(g, [sx * R, cy, 0], [sx * yx, cy, 0], 0.4, m, 12);
        cyl(g, 1.0, 1.0, 0.7, std(0x111111, 0.5), sx * (yx + 0.35), cy, 0, 24).rotation.z = PI / 2;
        boxB(g, 1.6, 1.2, Math.min(d, R * 1.6), m, sx * yx, 0, 0);
      });
      rod(g, [-yx, 1.2, 0], [yx, 1.2, 0], 0.5, m, 12);
    },
  });

  S.define('hazer', {
    build(g, o, w, h, d) {
      rbox(g, w, h, d, 0.8, std(0x1d1d1f, 0.5, 0.3), 0, h / 2, 0);
      cyl(g, 1, 1, 1.5, std(0x0b0b0b, 0.5), 0, h / 2, d / 2 + 0.7).rotation.x = PI / 2;
      rod(g, [-w * 0.35, h, 0], [-w * 0.35, h + 3, 0], 0.3, MAT.chrome());
      rod(g, [w * 0.35, h, 0], [w * 0.35, h + 3, 0], 0.3, MAT.chrome());
      rod(g, [-w * 0.35, h + 3, 0], [w * 0.35, h + 3, 0], 0.3, MAT.chrome());
    },
  });

  S.define('sandbag', {
    build(g, o, w, h, d) {
      const s = sphere(g, 1, std(o.color || 0x1a1a1a, 0.95, 0, { key: 'sandbag' + (o.color || '') }), 0, h / 2, 0, 20);
      s.scale.set(w / 2, h / 2, d / 2);
      box(g, w * 0.2, h * 0.3, d * 1.02, std(0x111111, 0.8), 0, h * 0.6, 0);
    },
  });

  S.define('extinguisher', {
    build(g, o, w, h, d) {
      const red = std(0xc61b1b, 0.3, 0.3, { key: 'extRed' });
      const r = Math.min(w, d) * 0.4;
      cyl(g, r, r, h - 4, red, 0, 0, 0, 24);
      sphere(g, r, red, 0, h - 4, 0, 20).scale.y = 0.5;
      cyl(g, 0.6, 0.6, 2.5, std(0x111111, 0.4, 0.4), 0, h - 3.6, 0, 10);
      rod(g, [0, h - 1.4, 0], [r * 1.4, h - 0.4, 0], 0.35, std(0x111111, 0.5));
      box(g, r * 1.2, r * 0.9, 0.05, std(0xf2f2f2, 0.6), 0, h * 0.5, r + 0.03);
    },
  });

  S.define('firstaid', {
    build(g, o, w, h, d) {
      rbox(g, w, h, d, 0.6, std(0x1f8a3a, 0.45, 0, { key: 'faGreen' }), 0, h / 2, 0);
      box(g, w * 0.4, 0.1, w * 0.12, std(0xffffff, 0.5), 0, h + 0.02, 0);
      box(g, w * 0.12, 0.1, w * 0.4, std(0xffffff, 0.5), 0, h + 0.02, 0);
      boxB(g, w * 0.3, 1, 0.8, std(0x111111, 0.6), 0, h, -d * 0.3);
    },
  });

  S.define('exitsign', {
    build(g, o, w, h, d) {
      const hh = Math.max(h, 8);
      boxB(g, w, hh, 2, std(0xe8e8e8, 0.5), 0, 0, 0);
      paintedFace(g, w - 1, hh - 1, 'exitFace', 30, (c, cw, ch) => {
        c.fillStyle = '#119a3a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#fff';
        c.font = `bold ${Math.round(ch * 0.55)}px sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('EXIT', cw * 0.58, ch * 0.54);
        c.beginPath();
        c.moveTo(cw * 0.08, ch * 0.5);
        c.lineTo(cw * 0.2, ch * 0.25);
        c.lineTo(cw * 0.2, ch * 0.75);
        c.fill();
      }, 0, hh / 2, 1.03, { glow: 0.6 });
    },
  });

  // Choir risers: stepped tiers, front row lowest at +z
  S.define('choir', {
    build(g, o, w, h, d) {
      const n = o.tiers || 3;
      const td = d / n;
      const deck = std(0x2a2a2c, 0.8, 0, { key: 'choirDeck' });
      for (let i = 0; i < n; i++) {
        const th = (h / n) * (i + 1);
        const z = d / 2 - td * (i + 0.5);
        boxB(g, w * (1 - i * 0.04), th, td, deck, 0, 0, z);
        box(g, w * (1 - i * 0.04), 0.3, 0.6, std(0x888888, 0.4, 0.6), 0, th, z + td / 2 - 0.3);
      }
      const m = MAT.satin();
      rod(g, [-w * 0.44, h, -d / 2 + 1], [w * 0.44, h, -d / 2 + 1], 0.6, m);
      rod(g, [-w * 0.44, h + 30, -d / 2 + 1], [w * 0.44, h + 30, -d / 2 + 1], 0.6, m);
      [-0.44, 0, 0.44].forEach((k) => rod(g, [w * k, h, -d / 2 + 1], [w * k, h + 30, -d / 2 + 1], 0.6, m));
    },
  });

  // Curtains: backdrop, wings and legs (pleated fabric)
  S.define('curtain', {
    build(g, o, w, h, d) {
      const n = Math.max(6, Math.round(w / 4));
      const shape = new T.Shape();
      const pts = [];
      for (let i = 0; i <= n * 4; i++) {
        const x = -w / 2 + (w * i) / (n * 4);
        pts.push(new T.Vector2(x, Math.sin((i / 4) * PI * 2) * Math.min(1.6, d / 2)));
      }
      shape.moveTo(pts[0].x, pts[0].y - 0.3);
      pts.forEach((p) => shape.lineTo(p.x, p.y - 0.3));
      pts.slice().reverse().forEach((p) => shape.lineTo(p.x, p.y + 0.3));
      const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 2 });
      geo.rotateX(-PI / 2);
      add(g, geo, std(o.color || 0x121214, 0.95, 0, { key: 'curtain' + (o.color || '') }), 0, 0, 0);
      rod(g, [-w / 2, h + 0.5, 0], [w / 2, h + 0.5, 0], 0.6, MAT.alu());
    },
  });

  // Crowd barrier family (Mike, 23 Dec): aluminium sections with a smooth face
  // on the audience side (+z), a tread plate the crowd stands on, and on the pit
  // side (-z) an A-frame at each end, a floor rail and a security step. Nothing
  // pokes out past the face or above the top rail. Shapes are drawn from
  // published sizes (1 m sections, about 1.2 m high); no maker artwork is used.
  const barrierMats = () => ({
    alu: std(0xb9bdc2, 0.38, 0.8, { key: 'barAlu' }),
    face: std(0xa9adb2, 0.45, 0.7, { key: 'barFace' }),
    dark: std(0x2b2d30, 0.6, 0.3, { key: 'barDark' }),
    plate: M('barrierPlate', () => new T.MeshStandardMaterial({
      map: canvasTex('treadPlate', 128, 128, (c, cw, ch) => {
        c.fillStyle = '#b8bbbf';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < 4; y++)
          for (let x = 0; x < 4; x++) {
            c.save();
            c.translate(x * 32 + 16, y * 32 + 16);
            c.rotate((x + y) % 2 ? 0.785 : -0.785);
            c.fillStyle = '#e4e6e8';
            c.fillRect(-9, -2.5, 18, 5);
            c.fillStyle = '#7d8084';
            c.fillRect(-9, 2.5, 18, 1.5);
            c.restore();
          }
      }, [8, 8]),
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.6,
    })),
  });
  // One straight section, centred on x = 0. zf is where the face meets the floor.
  // opt: { plate, frames: [left, right], step, door, snake, end: -1|1 }
  function barrierSection(g, w, h, zf, zb, zp, opt = {}) {
    const m = barrierMats();
    const lean = 0; // the face is dead vertical (Mike, 23 Dec)
    const topY = h - 1.7;
    const fz = (y) => zf - (lean * y) / topY; // face line at height y
    const r = 1.7; // top rail radius
    // tread plate for the crowd, flush with the face
    if (opt.plate !== false) {
      boxB(g, w, 0.4, zp - zf, m.plate, 0, 0, zf + (zp - zf) / 2);
      boxB(g, w, 0.9, 0.9, m.alu, 0, 0, zp - 0.45); // folded front lip
    }
    // face sheet, set just behind the face line so the frame sits behind it
    const faceH = topY - (opt.snake ? opt.snake : 0.6);
    const y0 = opt.snake ? opt.snake : 0.6;
    const sheet = new T.Group();
    g.add(sheet);
    sheet.position.set(0, y0, fz(y0));
    const sh = faceH;
    if (opt.door) {
      // a door panel inset in the face, with its own frame, hinges and a handle
      boxB(sheet, w, sh - 1, 0.25, m.face, 0, 0, -0.3);
      const dw = Math.min(w - 6, 30);
      boxB(sheet, dw + 2, sh - 4, 0.4, m.dark, 0, 1.5, 0.05);
      boxB(sheet, dw, sh - 6, 0.3, m.face, 0, 2.5, 0.25);
      [-1, 1].forEach((sy) => boxB(sheet, 0.9, 3, 0.9, m.alu, -dw / 2 - 0.2, sh / 2 + sy * (sh / 3) - 1.5, 0.3));
      boxB(sheet, 0.8, 5, 1.2, m.dark, dw / 2 - 2.5, sh * 0.55, 0.6);
    } else {
      boxB(sheet, w, sh - 0.6, 0.25, m.face, 0, 0, -0.3);
      // pressed stiffening ribs on the pit side of the sheet
      [0.28, 0.56].forEach((f) => boxB(sheet, w - 2.5, 1.1, 0.6, m.alu, 0, sh * f, -0.75));
    }
    // top rail: a round tube right along the top, end caps flush with the section
    const tz = zf - 0.4;
    rod(g, [-w / 2, topY, tz], [w / 2, topY, tz], r, m.alu, 24).castShadow = true;
    // the frames at each end: face post, diagonal strut to the rear foot, floor rail
    (opt.frames || [-1, 1]).forEach((sx) => {
      if (!sx) return;
      const x = sx * (w / 2 - 0.9); // posts sit on the section edge so neighbours run flush
      boxB(g, 1.8, topY - 0.5, 1.8, m.alu, x, 0.4, zf - 1.4); // square end post, upright behind the face
      const sy = topY * 0.82;
      rod(g, [x, sy, zf - 2.2], [x, 0.9, zb + 0.9], 0.85, m.alu, 12);
      rod(g, [x, 0.9, zb + 0.9], [x, 0.9, zf - 2.2], 0.85, m.alu, 12);
      boxB(g, 3, 0.5, 4, m.dark, x, 0, zb + 1.6); // rear foot pad
      // connection pins at the top and bottom of each end
      cyl(g, 0.45, 0.45, 2.6, m.dark, x, topY - 2.6, tz - 1.5, 12); // pins inside the post, nothing sticks out between sections
    });
    // pit side floor rail and the security step
    rod(g, [-w / 2, 0.9, zb + 0.9], [w / 2, 0.9, zb + 0.9], 0.85, m.alu, 12);
    if (opt.step !== false) {
      const stY = 19;
      const z1 = fz(stY) - 1.4, z2 = zf - (zf - zb) * 0.45;
      boxB(g, w - 3.2, 0.7, z1 - z2, m.plate, 0, stY, (z1 + z2) / 2);
      boxB(g, w - 3.2, 1.6, 0.6, m.alu, 0, stY - 1.6, z2 + 0.3);
    }
    if (opt.end) {
      // end piece: the side of its end frame is closed with a panel (pit side),
      // and the rail turns down as a rounded end; the face stays upright
      const x = opt.end * (w / 2 - 0.3);
      const cheek = new T.Shape();
      cheek.moveTo(zf - 1, 1.6); cheek.lineTo(zf - 1, topY * 0.82); cheek.lineTo(zb + 2.6, 1.6); cheek.lineTo(zf - 1, 1.6);
      const mesh = add(g, new T.ExtrudeGeometry(cheek, { depth: 0.4, bevelEnabled: false }), m.face);
      mesh.rotation.y = -Math.PI / 2;
      mesh.position.set(x + 0.2, 0, 0);
      sphere(g, r + 0.15, m.alu, opt.end * (w / 2 - r * 0.4), topY, zf - 0.4, 24);
    }
    if (opt.snake) {
      // SnakeGate: a tunnel under the face for a cable ramp to front of house
      const ramp = std(0xf2c230, 0.7, 0, { key: 'rampYellow' });
      const rw = Math.min(w - 4, 24);
      const prof = new T.Shape();
      prof.moveTo(-9, 0); prof.lineTo(-4, 3.2); prof.lineTo(4, 3.2); prof.lineTo(9, 0);
      const rg = add(g, new T.ExtrudeGeometry(prof, { depth: rw, bevelEnabled: false }), ramp);
      rg.rotation.y = Math.PI / 2;
      rg.position.set(-rw / 2, 0.4, zf - 2);
      rod(g, [-w / 2 + 1, opt.snake, fz(opt.snake) - 0.6], [w / 2 - 1, opt.snake, fz(opt.snake) - 0.6], 0.8, m.alu, 12);
    }
  }
  S.define('barrier', {
    build(g, o, w, h, d) {
      const kind = o.kind || 'straight';
      const zb = -d / 2;
      const zf = -d / 2 + d * 0.5;
      const zp = d / 2;
      // flex corners and corner bases give the angle on the audience side
      // (90 to 270, 180 is straight); turn it into a bend like the Vario's
      const deg = kind === 'flex' ? 180 - (o.bend || 90) : o.bend || 0;
      const bend = (deg * Math.PI) / 180; // + brings the ends toward the audience
      if (bend || kind === 'flex' || kind === 'vario') {
        const m = barrierMats();
        const L = zp - zf;
        [-1, 1].forEach((sx) => {
          const arm = new T.Group();
          g.add(arm);
          arm.position.set(0, 0, zf);
          arm.rotation.y = -sx * bend / 2;
          const sub = new T.Group();
          arm.add(sub);
          sub.position.set(sx * w / 4, 0, -zf);
          barrierSection(sub, w / 2, h, zf, kind === 'flex' ? zb + d * 0.12 : zb, zp, { frames: [sx], step: kind === 'vario' });
        });
        // the plate between the two halves, so the floor has no gap
        const a = bend / 2;
        const tri = new T.Shape();
        tri.moveTo(0, 0);
        tri.lineTo(-L * Math.sin(a), L * Math.cos(a));
        tri.lineTo(L * Math.sin(a), L * Math.cos(a));
        const wedge = add(g, new T.ExtrudeGeometry(tri, { depth: 0.4, bevelEnabled: false }), m.plate);
        wedge.rotation.x = Math.PI / 2;
        wedge.position.set(0, 0.4, zf);
        // hinge post
        const pr = kind === 'flex' ? 2.2 : 1.4;
        cyl(g, pr, pr, h - 2.2, m.alu, 0, 0, zf - 1.6, 24);
        if (kind === 'flex') [0.3, 0.72].forEach((f) => cyl(g, pr + 0.3, pr + 0.3, 1.4, m.dark, 0, h * f, zf - 1.6, 24));
        return;
      }
      barrierSection(g, w, h, zf, zb, zp, {
        door: kind === 'gate' || kind === 'snake',
        snake: kind === 'snake' ? 12 : 0,
        end: kind === 'end' ? (o.side || 1) : 0,
        step: kind !== 'snake',
      });
    },
  });
  // Pit step / barrier extension: a two-step platform for security behind the barrier
  S.define('barrierstep', {
    build(g, o, w, h, d) {
      const m = barrierMats();
      const h1 = h / 2;
      boxB(g, w, 0.8, d / 2, m.plate, 0, h1 - 0.8, -d / 4);
      boxB(g, w, 0.8, d / 2, m.plate, 0, h - 0.8, d / 4);
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - 1);
        [[-d / 2 + 1, h1], [-1, h1], [1, h], [d / 2 - 1, h]].forEach(([z, y]) => rod(g, [x, 0, z], [x, y - 0.8, z], 0.8, m.alu, 12));
        rod(g, [x, 1, -d / 2 + 1], [x, 1, d / 2 - 1], 0.6, m.alu, 12);
      });
      boxB(g, w, h1 - 0.8, 0.4, m.alu, 0, 0, -d / 2 + 0.2);
    },
  });
  // LineUpGate-style entry: two 60 cm lanes on a ridged floor panel, a hinged
  // gate at the front of each lane and round bumpers at the mouth
  S.define('lineupgate', {
    build(g, o, w, h, d) {
      const m = barrierMats();
      const lanes = o.lanes || 2;
      const floor = std(0x3a3c40, 0.8, 0.2, { key: 'lugFloor' });
      boxB(g, w, 0.8, d, floor, 0, 0, 0);
      for (let k = 0; k < 18; k++) boxB(g, w - 2, 0.3, 0.6, m.dark, 0, 0.8, -d / 2 + 3 + k * ((d - 6) / 17));
      const rail = h - 4;
      for (let k = 0; k <= lanes; k++) {
        const x = -w / 2 + (k * w) / lanes;
        const xi = Math.max(-w / 2 + 1, Math.min(w / 2 - 1, x));
        rod(g, [xi, rail, -d / 2 + 2], [xi, rail, d / 2 - 8], 1.3, m.alu, 16);
        rod(g, [xi, rail * 0.5, -d / 2 + 2], [xi, rail * 0.5, d / 2 - 8], 0.8, m.alu, 12);
        [-d / 2 + 2, 0, d / 2 - 8].forEach((z) => rod(g, [xi, 0.8, z], [xi, rail, z], 1.0, m.alu, 12));
        // bumper at the mouth of the lane
        cyl(g, 3, 3, rail, std(0x1d1e20, 0.7, 0, { key: 'lugBump' }), xi, rail / 2 + 0.8, d / 2 - 4, 24);
      }
      // a gate across the front of each lane, swung half open
      for (let k = 0; k < lanes; k++) {
        const x0 = -w / 2 + (k * w) / lanes + 1.5;
        const lw = w / lanes - 3;
        const gate = new T.Group();
        g.add(gate);
        gate.position.set(x0, 0, d / 2 - 8);
        gate.rotation.y = -0.5;
        rod(gate, [0, rail - 2, 0], [lw, rail - 2, 0], 0.8, m.alu, 12);
        rod(gate, [0, 8, 0], [lw, 8, 0], 0.8, m.alu, 12);
        rod(gate, [lw, 8, 0], [lw, rail - 2, 0], 0.8, m.alu, 12);
        boxB(gate, lw - 2, rail - 14, 0.3, m.face, lw / 2, 9, 0);
        boxB(gate, 0.8, 4, 1.6, m.dark, lw - 2, rail * 0.55, 0.6);
      }
    },
  });
})();
