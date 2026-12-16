/*
 * Percussion: congas and bongos (wood-stave shells, chrome rims and side
 * plates, on a double stand, LP Classic-style 11"/11.75"/12.5", 30" tall),
 * vibraphone (Musser M55-style 3-octave: 56" long, 30" low end, 15.5" high
 * end, 32-36" high, aluminium bars over gold resonators), marimba, cajón, djembe.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, lathe, rbox, M } = S.util;
  const PI = Math.PI;

  const staveMat = () => M('stave', () => new T.MeshPhysicalMaterial({ map: tex('woodStave'), roughness: 0.35, clearcoat: 0.8 }));

  function conga(R, H) {
    const g = new T.Group();
    // barrel: narrow foot, belly, slightly narrower top
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const r = R * (0.72 + 0.36 * Math.sin(PI * (0.15 + t * 0.7))) * (t > 0.9 ? 1 - (t - 0.9) * 0.3 : 1);
      pts.push([r, t * H]);
    }
    const m = lathe(g, pts, staveMat(), 0, 0, 0, 32);
    m.material.side = T.DoubleSide;
    const top = pts[16][0];
    const hd = add(g, new T.CircleGeometry(top, 32), std(0xe8d3a8, 0.7, 0, { key: 'skin' }), 0, H + 0.2, 0);
    hd.rotation.x = -PI / 2;
    torus(g, top + 0.15, 0.4, MAT.chrome(), 0, H, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      const x = Math.cos(a) * (top + 0.5), z = Math.sin(a) * (top + 0.5);
      rod(g, [x, H, z], [x * 1.04, H - 5, z * 1.04], 0.22, MAT.chrome(), 6);
      box(g, 1, 2, 0.6, MAT.chrome(), x * 1.06, H - 6, z * 1.06).rotation.y = -a;
    }
    torus(g, pts[0][0], 0.3, MAT.chrome(), 0, 0.3, 0);
    return g;
  }
  function percStand(g, x, z, h) {
    const m = MAT.chrome();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + PI / 2;
      rod(g, [x + Math.cos(a) * 9, 0.3, z + Math.sin(a) * 9], [x, 7, z], 0.32, m, 8);
    }
    cyl(g, 0.45, 0.45, h, m, x, 0, z, 10);
  }

  S.define('congas', {
    build(g, o, w, h, d) {
      const n = o.n || 2;
      const sizes = [11.75, 11, 12.5].slice(0, n).sort((a, b) => a - b);
      const H = 30;
      const total = sizes.reduce((a, b) => a + b, 0) + (n - 1) * 1.2;
      let x = -total / 2;
      const order = n === 3 ? [sizes[2], sizes[1], sizes[0]] : [sizes[1], sizes[0]];
      // player stands upstage, so the biggest drum is on their right (-x)
      order.forEach((dia, i) => {
        const c = conga(dia / 2, H * (dia > 12 ? 1 : 0.98));
        const z = i === 1 && n === 3 ? 3 : 0;
        c.position.set(x + dia / 2, Math.max(0, h - H), z);
        c.rotation.x = 0.06;
        g.add(c);
        x += dia + 1.2;
      });
      if (h > H + 2) percStand(g, 0, 0, h - H);
    },
  });

  S.define('bongos', {
    build(g, o, w, h, d) {
      const y = h - 6;
      percStand(g, 0, 0, y - 1);
      [[-3.6, 3.6], [4, 4.3]].forEach(([x, r]) => {
        const b = new T.Group();
        b.position.set(x, y - 6, 0);
        g.add(b);
        const m = lathe(b, [[r * 0.7, 0], [r * 0.95, 4], [r, 6]], staveMat(), 0, 0, 0, 28);
        m.material.side = T.DoubleSide;
        const hd = add(b, new T.CircleGeometry(r, 28), std(0xe8d3a8, 0.7, 0, { key: 'skin' }), 0, 6.1, 0);
        hd.rotation.x = -PI / 2;
        torus(b, r + 0.1, 0.35, MAT.chrome(), 0, 6, 0);
      });
      box(g, 1.6, 1.6, 2, staveMat(), 0.2, y - 3, 0);
    },
  });

  // Keyboard percussion: bars graduated from low (player's left, +x from the audience? no: low notes on the player's left = +x) to high.
  function bars(g, o, w, h, d, kind) {
    const vib = kind === 'vibes';
    const frame = vib ? MAT.alu() : std(0x2a1a10, 0.5);
    const barMat = vib ? M('vibeBar', () => new T.MeshStandardMaterial({ map: tex('vibeBar'), metalness: 0.9, roughness: 0.3 })) : std(0x6a2e1a, 0.45, 0, { key: 'rosewoodBar' });
    const resMat = vib ? std(0xc9a04a, 0.25, 1, { key: 'goldRes' }) : std(0x1a1a1a, 0.35, 0.5, { key: 'blackRes' });
    const octaves = o.oct || (vib ? 3 : 5);
    const naturals = octaves * 7 + 1;
    const barW = (w - 6) / naturals;
    const top = h - 1;
    // trapezoid: wide (deep) at the low end, narrow at the high end. Player stands at -z.
    const low = d * 0.95, high = d * 0.5;
    const L = (i) => low + (high - low) * (i / (naturals - 1));
    const accidental = [1, 1, 0, 1, 1, 1, 0]; // after C D (E) F G A (B)
    for (let i = 0; i < naturals; i++) {
      const x = w / 2 - 3 - barW * (i + 0.5); // low on the player's left
      const len = L(i) * 0.42;
      boxB(g, barW * 0.86, 0.9, len, barMat, x, top - 3, -d * 0.18 + 0);
      // resonator under it
      cyl(g, barW * 0.36, barW * 0.36, Math.max(3, (top - 12) * (1 - i / naturals) + 4), resMat, x, top - 4 - Math.max(3, (top - 12) * (1 - i / naturals) + 4), -d * 0.18, 12);
      if (accidental[i % 7] && i < naturals - 1) {
        const xa = x - barW / 2;
        boxB(g, barW * 0.8, 0.9, len * 0.92, barMat, xa, top - 1.8, d * 0.2);
        cyl(g, barW * 0.32, barW * 0.32, Math.max(3, (top - 12) * (1 - i / naturals) + 3), resMat, xa, top - 3 - Math.max(3, (top - 12) * (1 - i / naturals) + 3), d * 0.2, 12);
      }
    }
    // frame rails and end frames
    [-d * 0.18, d * 0.2].forEach((z) => boxB(g, w - 3, 1, 1, frame, 0, top - 4.2, z));
    [-1, 1].forEach((sx) => {
      const x = sx * (w / 2 - 1.5);
      const dz = sx > 0 ? low / 2 : high / 2;
      rod(g, [x, 3, -dz * 0.8], [x, top - 4, -dz * 0.4], 0.6, frame);
      rod(g, [x, 3, dz * 0.8], [x, top - 4, dz * 0.4], 0.6, frame);
      boxB(g, 1.4, 1.4, dz * 1.8, frame, x, 2, 0);
      [-1, 1].forEach((sz) => {
        const wh = add(g, new T.CylinderGeometry(1.5, 1.5, 1, 12), MAT.rubber(), x, 1.5, sz * dz * 0.85);
        wh.rotation.z = PI / 2;
      });
    });
    boxB(g, w - 6, 1, 1, frame, 0, 3, 0);
    if (vib) {
      // damper bar along the bars and the pedal
      boxB(g, w - 6, 0.6, 0.8, std(0x5a2018, 0.9, 0, { key: 'felt2' }), 0, top - 1.8, 0);
      boxB(g, 3, 0.6, 9, MAT.black(), 0, 1, -d * 0.35);
      rod(g, [0, 1.5, -d * 0.3], [0, top - 4, -d * 0.18], 0.3, frame);
    }
  }
  S.define('vibes', { build: (g, o, w, h, d) => bars(g, o, w, h, d, 'vibes') });
  S.define('marimba', { build: (g, o, w, h, d) => bars(g, o, w, h, d, 'marimba') });

  // Cajón: birch box with rounded edges; the player sits on top facing the audience and plays the
  // darker front plate (tapa, +z), which is screwed on at the corners; the sound hole is at the back.
  S.define('cajon', {
    build(g, o, w, h, d) {
      const wood = M('cajonBirch', () => new T.MeshStandardMaterial({ map: tex('maple'), color: 0xf2d2a0, roughness: 0.5 }));
      rbox(g, w, h - 0.4, d, 0.35, wood, 0, 0.4 + (h - 0.4) / 2, 0);
      const tapa = M('cajonTapa', () => new T.MeshStandardMaterial({ map: tex('maple'), color: 0x7a4a26, roughness: 0.45 }));
      rbox(g, w - 0.5, h - 0.9, 0.16, 0.08, tapa, 0, 0.4 + (h - 0.4) / 2, d / 2 + 0.06);
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
        const sc = cyl(g, 0.12, 0.12, 0.05, MAT.chrome(), sx * (w / 2 - 0.7), 0.4 + (h - 0.4) / 2 + sy * ((h - 0.9) / 2 - 0.6), d / 2 + 0.16, 12);
        sc.rotation.x = PI / 2;
      });
      const hole = add(g, new T.CircleGeometry(Math.min(w, h) * 0.2, 40), std(0x0a0503, 0.9, 0, { key: 'cajonHole' }), 0, h * 0.42, -d / 2 - 0.02);
      hole.rotation.y = PI;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(g, 0.5, 0.55, 0.4, MAT.rubber(), sx * (w / 2 - 1), 0, sz * (d / 2 - 1), 16));
    },
  });
  S.define('djembe', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2;
      const pts = [[R * 0.55, 0], [R * 0.5, h * 0.3], [R * 0.35, h * 0.45], [R * 0.6, h * 0.62], [R * 0.95, h * 0.9], [R, h]];
      const m = lathe(g, pts, std(0x6e3a1c, 0.55, 0, { key: 'djembeWood' }), 0, 0, 0, 32);
      m.material.side = T.DoubleSide;
      const hd = add(g, new T.CircleGeometry(R, 32), std(0xe6d0a0, 0.75, 0, { key: 'skin2' }), 0, h + 0.1, 0);
      hd.rotation.x = -PI / 2;
      const rope = std(0x1f3a7a, 0.8, 0, { key: 'rope' });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * PI * 2;
        rod(g, [Math.cos(a) * R, h - 0.5, Math.sin(a) * R], [Math.cos(a + 0.17) * R * 0.62, h * 0.62, Math.sin(a + 0.17) * R * 0.62], 0.1, rope, 4);
      }
      torus(g, R, 0.35, rope, 0, h - 0.4, 0);
    },
  });
  S.percParts = { conga, percStand, bars, staveMat };
})();
