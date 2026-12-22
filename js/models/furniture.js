/*
 * Furniture, video and venue items: chairs, stools, tables, sofa, lamp, plant,
 * lectern, laptop, tablet, TV, camera, projector, screens, LED wall, fan,
 * hazer, sandbag, extinguisher, first aid, exit sign, choir risers.
 * Typical real sizes: stacking chair 450 × 520 × 820 mm (seat 450 mm);
 * 6 ft trestle table 1830 × 760 × 740 mm; LED wall tiles 500 × 500 mm.
 * Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, rbox, plane, paintedFace, canvasTex, M, rng, lathe, torus } = S.util;
  const PI = Math.PI;
  const wood = () => (S.pianoParts ? S.pianoParts.woodTex(0x6b4426, 'oak') : std(0x6b4426, 0.5));

  /* ------------------------------------------------------- seating */

  S.define('chair', {
    build(g, o, w, h, d) {
      const frame = MAT.satin();
      const seatH = Math.min(18, h * 0.56);
      const seat = std(o.color || 0x1d1d1f, 0.7, 0, { key: 'seat' + (o.color || '') });
      // stacking chair: tubular frame, moulded seat and back; the sitter faces +z
      rbox(g, w, 1.4, d * 0.85, 0.5, seat, 0, seatH, d * 0.05);
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - 1);
        rod(g, [x, 0.4, d / 2 - 1], [x, seatH, d / 2 - 2], 0.4, frame);
        rod(g, [x, 0.4, -d / 2 + 1], [x, h - 2, -d / 2 + 2.2], 0.4, frame);
      });
      const back = rbox(g, w - 1, 8, 1.2, 0.5, seat, 0, h - 5, -d / 2 + 2.4);
      back.rotation.x = -0.12;
    },
  });

  S.define('stool', {
    build(g, o, w, h, d) {
      const frame = o.wood ? wood() : MAT.satin();
      const r = Math.min(w, d) / 2;
      cyl(g, r * 0.95, r * 0.9, 2.2, std(0x161616, 0.75, 0, { key: 'stoolSeat' }), 0, h - 2.2, 0, 32);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + PI / 4;
        rod(g, [Math.cos(a) * r * 0.55, h - 2.2, Math.sin(a) * r * 0.55], [Math.cos(a) * r, 0.4, Math.sin(a) * r], 0.45, frame);
      }
      if (h > 20) S.util.torus(g, r * 0.82, 0.3, frame, 0, h * 0.32, 0);
      if (o.back) boxB(g, w * 0.7, 8, 1, std(0x161616, 0.75), 0, h, -r * 0.8);
    },
  });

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
    build(g, o, w, h, d) {
      const m = o.wood === false ? std(0x1a1a1a, 0.5, 0.2) : wood();
      boxB(g, w * 0.7, h - 6, d * 0.6, m, 0, 0, -d * 0.1);
      boxB(g, w, 2, d, m, 0, 0, 0);
      const top = boxB(g, w, 1.4, d * 0.85, m, 0, h - 5, -d * 0.05);
      top.rotation.x = 0.25;
      boxB(g, w, 1.2, 1, m, 0, h - 5, d / 2 - 1.5);
      if (o.mic) {
        rod(g, [w * 0.25, h - 3, -d * 0.2], [w * 0.15, h + 6, d * 0.1], 0.15, std(0x111111, 0.5, 0.4));
        sphere(g, 0.5, std(0x111111, 0.6), w * 0.15, h + 6, d * 0.1, 10);
      }
    },
  });

  S.define('podium', {
    build(g, o, w, h, d) {
      // conductor's podium: a low carpeted box with a rail at the back
      boxB(g, w, Math.min(h, 10), d, std(0x141414, 0.95, 0, { key: 'podium' }), 0, 0, 0);
      if (o.rail !== false) {
        const m = MAT.satin();
        rod(g, [-w / 2 + 2, Math.min(h, 10), -d / 2 + 2], [-w / 2 + 2, Math.min(h, 10) + 36, -d / 2 + 2], 0.6, m);
        rod(g, [w / 2 - 2, Math.min(h, 10), -d / 2 + 2], [w / 2 - 2, Math.min(h, 10) + 36, -d / 2 + 2], 0.6, m);
        rod(g, [-w / 2 + 2, Math.min(h, 10) + 36, -d / 2 + 2], [w / 2 - 2, Math.min(h, 10) + 36, -d / 2 + 2], 0.6, m);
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

  S.define('camera', {
    build(g, o, w, h, d) {
      const m = std(0x222222, 0.4, 0.4);
      const topY = h - 8;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 2;
        rod(g, [Math.cos(a) * w * 0.45, 0.5, Math.sin(a) * w * 0.45], [0, topY, 0], 0.45, m);
      }
      cyl(g, 2, 2, 2, std(0x111111, 0.5), 0, topY, 0, 16);
      const body = new T.Group();
      body.position.set(0, topY + 2, 0);
      g.add(body);
      boxB(body, 5, 6, 12, std(0x1b1b1d, 0.4, 0.3), 0, 0, 0);
      const lens = cyl(body, 2.2, 2.4, 8, std(0x0d0d0d, 0.3, 0.3), 0, 3, 8, 24);
      lens.rotation.x = PI / 2;
      lens.position.set(0, 3, 9);
      boxB(body, 4, 3, 3, std(0x0d0d0d, 0.4), 0, 6, -3); // viewfinder
      rod(g, [0, topY + 1, -2], [0, topY - 2, -16], 0.4, m); // pan bar
    },
  });

  S.define('projector', {
    build(g, o, w, h, d) {
      if (o.truss) {
        const T2 = S.registry.truss;
        if (T2) T2.build(g, {}, w, h, d);
      }
      rbox(g, w, Math.min(h, 6), d, 0.8, std(0xe8e8e6, 0.5, 0.1, { key: 'projBody' }), 0, Math.min(h, 6) / 2, 0);
      const lens = cyl(g, 1.4, 1.6, 1.5, std(0x0b0b0b, 0.3, 0.4), w * 0.25, Math.min(h, 6) / 2, d / 2 + 0.6, 24);
      lens.rotation.x = PI / 2;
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
        c.fillStyle = '#0a0a0c';
        c.fillRect(0, 0, cw, ch);
        for (let y = 4; y < ch; y += 8) for (let x = 4; x < cw; x += 8) {
          c.fillStyle = '#1b1d24';
          c.fillRect(x, y, 3, 3);
        }
        c.strokeStyle = '#000';
        c.lineWidth = 3;
        c.strokeRect(0, 0, cw, ch);
      }, [Math.max(1, Math.round(w / tile)), Math.max(1, Math.round(wallH / tile))]);
      const face = M('ledFace|' + w + '|' + wallH, () => new T.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.2 }));
      // copy texture repeat per size
      face.map = t.clone();
      face.map.needsUpdate = true;
      face.map.repeat.set(Math.max(1, Math.round(w / tile)), Math.max(1, Math.round(wallH / tile)));
      boxB(g, w, wallH, 4, std(0x1a1a1c, 0.5, 0.4), 0, h - wallH, -d / 2 + 2);
      plane(g, w, wallH, face, 0, h - wallH / 2, -d / 2 + 4.05);
      // ground support: two-tier frame behind
      const m = MAT.satin();
      for (let x = -w / 2 + 6; x <= w / 2 - 6; x += Math.max(24, (w - 12) / 6)) {
        rod(g, [x, 0, -d / 2 + 2], [x, h, -d / 2 + 0.5], 0.8, m);
        rod(g, [x, 0.8, -d / 2 + 2], [x, 0.8, d / 2], 0.8, m);
        rod(g, [x, h * 0.5, -d / 2 + 2], [x, 0.8, d / 2 - 2], 0.6, m);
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

  // Barrier (Mojo-style crowd barrier section): steel frame, foot plate toward the audience
  // Crowd barrier (Mojo-style section): the crowd stands on the foot plate (+z, audience side), a steel
  // face with a padded top rail, A-frame braces and a step on the pit side (-z) for security.
  S.define('barrier', {
    build(g, o, w, h, d) {
      const st = std(0x9a9ea3, 0.4, 0.75, { key: 'barrierSteel' });
      const plate = M('barrierPlate', () => new T.MeshStandardMaterial({
        // aluminium tread plate: raised diagonal bars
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
      }));
      const zp = -d / 2 + d * 0.36; // face line
      const plateD = d / 2 - zp;
      boxB(g, w, 0.35, plateD, plate, 0, 0, zp + plateD / 2);
      // face: a steel sheet with stiffening ribs, leaning back slightly toward the pit
      const face = new T.Group();
      face.position.set(0, 0, zp);
      face.rotation.x = -0.08;
      g.add(face);
      boxB(face, w, h - 3, 0.2, st, 0, 0.35, 0);
      [0.3, 0.6].forEach((f) => boxB(face, w, 1.2, 0.5, st, 0, (h - 3) * f, -0.3));
      [-1, 1].forEach((sx) => boxB(face, 1.6, h - 2, 1.6, st, sx * (w / 2 - 0.8), 0, -0.8));
      // top rail with a padded cover
      const top = rod(face, [-w / 2, h - 2, -0.4], [w / 2, h - 2, -0.4], 1.1, st, 24);
      top.castShadow = true;
      rod(face, [-w / 2 + 0.5, h - 1.2, -0.4], [w / 2 - 0.5, h - 1.2, -0.4], 1.5, std(0x1a1a1a, 0.8, 0, { key: 'barrierPad' }), 24);
      // pit side: A-frame braces at each end down to a floor rail, and a step
      const fy = h - 3;
      const zb = -d / 2 + 0.8;
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - 1.2);
        rod(g, [x, fy, zp - 1], [x, 0.8, zb], 0.75, st, 16);
        rod(g, [x, 0.8, zb], [x, 0.8, zp], 0.75, st, 16);
      });
      rod(g, [-w / 2 + 1.2, 0.8, zb], [w / 2 - 1.2, 0.8, zb], 0.75, st, 16);
      boxB(g, w - 4, 0.5, (zp - zb) * 0.55, plate, 0, 9, zp - 1 - (zp - zb) * 0.3);
    },
  });
})();
