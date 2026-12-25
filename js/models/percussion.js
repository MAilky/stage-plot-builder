/*
 * Hand and Latin percussion at real sizes: congas and bongos (stave shells,
 * comfort rims, lug plates, basket stands), timbales with a cowbell, cajón,
 * rope-tuned djembe, tambourine, triangle, cowbell, maracas, surdo, darbuka,
 * tabla and steel pans. The player stands upstage (-z). Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, rbox, M, canvasTex, rng } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tripod = (g, x, z, h, spread) => S.drumParts.tripod(g, x, z, h, spread, MAT.chrome(), true);

  // a square-section bar from a to b
  function beam(g, a, b, w, h, mat) {
    const A = V(...a), B = V(...b);
    const m = add(g, new T.BoxGeometry(A.distanceTo(B), h, w), mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
    m.quaternion.setFromUnitVectors(V(1, 0, 0), B.sub(A).normalize());
    return m;
  }
  const plain = (key, color, rough, metal = 0, extra = {}) => std(color, rough, metal, { ...extra, key });

  // vertical staves of a wooden shell, with their grain and glue lines
  const staveTex = (key, base, dark, light, n = 14) =>
    canvasTex('stv|' + key, 512, 256, (c, w, h) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      const r = rng(key.length * 7 + 3);
      for (let i = 0; i < 260; i++) {
        c.strokeStyle = r() > 0.5 ? dark : light;
        c.globalAlpha = 0.12 + r() * 0.3;
        c.lineWidth = 0.6 + r() * 1.8;
        const x = r() * w;
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + r() * 10 - 5, h * 0.35, x + r() * 10 - 5, h * 0.65, x + r() * 6 - 3, h);
        c.stroke();
      }
      c.globalAlpha = 0.45;
      c.fillStyle = dark;
      for (let i = 0; i < n; i++) c.fillRect((i * w) / n, 0, 1.6, h);
      c.globalAlpha = 1;
    });
  const lacquer = (key, base, dark, light) =>
    M('percWood|' + key, () => new T.MeshPhysicalMaterial({ map: staveTex(key, base, dark, light), roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.12, side: T.DoubleSide }));
  // animal-skin head, a little darker where the hands land
  const skin = () =>
    M('percSkin', () => new T.MeshStandardMaterial({
      roughness: 0.68,
      map: canvasTex('percSkinT', 256, 256, (c, w) => {
        const gr = c.createRadialGradient(w / 2, w / 2, 8, w / 2, w / 2, w / 2);
        gr.addColorStop(0, '#d2b47f');
        gr.addColorStop(0.5, '#e6d0a2');
        gr.addColorStop(1, '#eee0ba');
        c.fillStyle = gr;
        c.fillRect(0, 0, w, w);
        const r = rng(9);
        for (let i = 0; i < 900; i++) {
          c.fillStyle = `rgba(120,90,50,${r() * 0.12})`;
          c.fillRect(r() * w, r() * w, 1 + r() * 5, 1 + r() * 2);
        }
      }),
    }));
  const rubber = () => MAT.rubber();
  const head = (g, r, y, mat = skin()) => {
    const m = add(g, new T.CircleGeometry(r, 56), mat, 0, y, 0);
    m.rotation.x = -PI / 2;
    return m;
  };
  // smooth lathe through a few [radius, height] points; rAt(y) reads it back
  function shaped(g, pts, mat, seg = 56) {
    const p = new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(r, y))).getPoints(48);
    add(g, new T.LatheGeometry(p, seg), mat, 0, 0, 0);
    return (y) => p.reduce((a, q) => (Math.abs(q.y - y) < Math.abs(a.y - y) ? q : a)).x;
  }
  const blackRim = () => plain('congaRim', 0x141414, 0.42, 0.55);

  /* -------------------------------------------------------- congas, bongos */

  // a conga of head radius R and height H, its shell standing at y = 0;
  // lift > 3: held up on a basket stand whose feet are that far below
  function conga(R, H, lift = 0) {
    const g = new T.Group();
    const prof = [[0.7, 0], [0.86, 0.18], [1.01, 0.4], [1.09, 0.6], [1.08, 0.74], [1.03, 0.88], [0.98, 1]].map(([r, t]) => [r * R, t * H]);
    const radiusAt = shaped(g, prof, lacquer('conga', '#cf9250', '#8a5526', '#eec286'));
    const top = R * 0.98;
    head(g, top, H + 0.3);
    const black = blackRim(), chrome = MAT.chrome();
    torus(g, top + 0.3, 0.42, black, 0, H + 0.05, 0);
    add(g, new T.CylinderGeometry(top + 0.55, top + 0.55, 1.4, 56, 1, true), M('congaSkirt', () => new T.MeshStandardMaterial({ color: 0x141414, roughness: 0.42, metalness: 0.55, side: T.DoubleSide })), 0, H - 0.6, 0);
    torus(g, prof[0][0] + 0.1, 0.3, black, 0, 0.25, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2 + 0.3, ca = Math.cos(a), sa = Math.sin(a);
      const at = (r, y) => [ca * r, y, sa * r];
      const rs = radiusAt(H - 6);
      // lug plate on the shell, the tension hook coming down to it
      const plate = box(g, 1.9, 2.4, 0.5, black, ...at(rs + 0.2, H - 6));
      plate.rotation.y = PI / 2 - a;
      const tip = box(g, 1, 1, 0.45, black, ...at(radiusAt(H - 7.6) + 0.2, H - 7.5));
      tip.rotation.order = 'YXZ';
      tip.rotation.set(0, PI / 2 - a, PI / 4);
      rod(g, at(top + 0.95, H + 0.2), at(rs + 0.85, H - 6.4), 0.2, chrome, 8);
      const hook = box(g, 1, 0.5, 0.9, chrome, ...at(top + 0.65, H + 0.35));
      hook.rotation.y = PI / 2 - a;
      cyl(g, 0.36, 0.36, 0.7, chrome, ca * (rs + 0.85), H - 7.4, sa * (rs + 0.85), 6);
    }
    if (lift > 3) {
      const ry = H * 0.2, rr = radiusAt(ry) + 0.5;
      torus(g, rr, 0.4, black, 0, ry, 0);
      for (let k = 0; k < 3; k++) {
        const a = PI / 2 + (k / 3) * PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        beam(g, [ca * (rr + 0.2), ry, sa * (rr + 0.2)], [ca * (rr + 3.4), 0.6 - lift, sa * (rr + 3.4)], 0.75, 0.55, black);
        boxB(g, 1.5, 0.9, 1.5, rubber(), ca * (rr + 3.5), -lift, sa * (rr + 3.5));
        rod(g, [ca * rr, ry, sa * rr], [ca * (radiusAt(ry + 5) + 0.45), ry + 5, sa * (radiusAt(ry + 5) + 0.45)], 0.42, rubber(), 8);
      }
    }
    return g;
  }
  S.define('congas', {
    build(g, o, w, h) {
      const n = o.n || 2;
      const sizes = n === 3 ? [12.5, 11.75, 11] : [11.75, 11];
      const H = Math.min(30, h), lift = Math.max(0, h - H);
      const step = Math.min(15.5, (w - 1) / n);
      const k = Math.min(1, step / 14.5);
      // the player stands upstage: the biggest drum is on their right (-x)
      sizes.forEach((dia, i) => {
        const c = conga((dia / 2) * k, H, lift);
        c.position.set((i - (n - 1) / 2) * step, lift, n === 3 && i === 1 ? 1.5 : 0);
        g.add(c);
      });
    },
  });
  S.define('conga1', {
    build(g, o, w, h, d) {
      const H = Math.min(30, h), c = conga(Math.min(11.75, Math.min(w, d)) / 2, H, Math.max(0, h - H));
      c.position.y = Math.max(0, h - H);
      g.add(c);
    },
  });

  S.define('bongos', {
    build(g, o, w, h) {
      const y = Math.max(0, h - 7.2);
      const chrome = MAT.chrome(), black = blackRim();
      if (y > 4) {
        tripod(g, 0, 0, y - 1.4, 8);
        rod(g, [0, y - 2, 0], [0, y + 2.4, 0], 0.5, chrome, 12);
        boxB(g, 3, 1, 2.4, MAT.black(), 0, y - 1.6, 0);
      }
      const k = Math.min(1, w / 16.8);
      const wood = lacquer('bongo', '#c98c4c', '#84512a', '#eabd80');
      [[-4.3 * k, 3.5 * k], [3.9 * k, 4.25 * k]].forEach(([x, r], j) => {
        const b = new T.Group();
        b.position.set(x, y, 0);
        g.add(b);
        shaped(b, [[r * 0.82, 0], [r * 0.9, 1.5], [r * 0.97, 4], [r * 0.99, 6.4]], wood, 48);
        head(b, r * 0.99, 6.75);
        torus(b, r * 0.99 + 0.22, 0.34, black, 0, 6.55, 0);
        torus(b, r * 0.84, 0.26, black, 0, 0.3, 0);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * PI * 2 + PI / 4 + j * 0.2, ca = Math.cos(a), sa = Math.sin(a);
          rod(b, [ca * (r + 0.55), 6.6, sa * (r + 0.55)], [ca * (r + 0.55), 1.2, sa * (r + 0.55)], 0.17, chrome, 8);
          rod(b, [ca * r * 0.9, 1.3, sa * r * 0.9], [ca * (r + 0.75), 1.3, sa * (r + 0.75)], 0.22, black, 8);
          cyl(b, 0.27, 0.27, 0.6, chrome, ca * (r + 0.55), 0.55, sa * (r + 0.55), 6);
        }
      });
      boxB(g, 3, 2.6, 2.2, wood, -0.2 * k, y + 2, 0);
    },
  });

  /* --------------------------------------------------------------- timbales */

  // black steel cowbell, its mouth towards -z, mounting clamp at (x, y, z)
  function bell(g, x, y, z, k = 1) {
    const s = new T.Shape();
    s.moveTo(-0.7, 0);
    s.lineTo(0.7, 0);
    s.lineTo(1.9, 6.4);
    s.lineTo(-1.9, 6.4);
    s.closePath();
    const b = add(g, new T.ExtrudeGeometry(s, { depth: 2, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.22, bevelSegments: 2 }), plain('cowbellBlack', 0x1c1d20, 0.34, 0.75), x, y - k, z);
    b.rotation.x = -PI / 2;
    b.scale.setScalar(k);
    boxB(g, 3.6 * k, 1.5 * k, 0.4 * k, plain('cowbellHole', 0x030303, 1), x, y - 0.75 * k, z - 6.62 * k);
    boxB(g, 1.4 * k, 1.6 * k, 1.6 * k, MAT.chrome(), x, y + 0.6 * k, z - 0.8 * k);
  }

  S.define('timbales', {
    build(g, o, w, h) {
      const chrome = plain('timbaleChrome', 0xf4f5f6, 0.14, 0.9);
      const top = h - 7, depth = 6.5;
      tripod(g, 0, 0, top - depth - 1, 10);
      rod(g, [0, top - depth - 2, 0], [0, top - 1.5, 0], 0.55, MAT.chrome(), 12);
      beam(g, [-3, top - depth * 0.55, 0], [3, top - depth * 0.55, 0], 1.4, 1.4, MAT.black());
      const k = Math.min(1, w / 30.5);
      const shell = M('timbaleShell', () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.62, side: T.DoubleSide }));
      [[-7.6 * k, 7 * k], [7.9 * k, 7.5 * k]].forEach(([x, r]) => {
        const t = new T.Group();
        t.position.set(x, top - depth, 0);
        g.add(t);
        add(t, new T.CylinderGeometry(r, r, depth, 64, 1, true), shell, 0, depth / 2, 0);
        torus(t, r + 0.12, 0.2, chrome, 0, depth * 0.45, 0);
        torus(t, r + 0.12, 0.16, chrome, 0, 0.1, 0);
        head(t, r - 0.1, depth + 0.05, MAT.head());
        torus(t, r + 0.22, 0.32, chrome, 0, depth + 0.1, 0);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * PI * 2 + PI / 6, ca = Math.cos(a), sa = Math.sin(a);
          const lug = box(t, 1.1, 2.4, 0.8, chrome, ca * (r + 0.45), depth * 0.42, sa * (r + 0.45));
          lug.rotation.y = PI / 2 - a;
          rod(t, [ca * (r + 0.7), depth + 0.3, sa * (r + 0.7)], [ca * (r + 0.7), depth * 0.55, sa * (r + 0.7)], 0.16, chrome, 8);
        }
      });
      rod(g, [0, top - 2, 0], [0, top + 4.6, 0], 0.32, MAT.chrome(), 10);
      bell(g, 0, top + 4.6, 3.4, 0.9);
    },
  });

  /* ------------------------------------------------------- cajón, djembe */

  S.define('cajon', {
    build(g, o, w, h, d) {
      const birch = M('cajonBirch', () => new T.MeshStandardMaterial({ map: tex('maple'), color: 0xf6dcae, roughness: 0.45 }));
      rbox(g, w, h - 0.6, d, 0.35, birch, 0, 0.6 + (h - 0.6) / 2, 0);
      // the striking plate, in a dark figured veneer, screwed round its edge
      const tapa = lacquer('tapa', '#4a2a18', '#1c0d06', '#85532f');
      box(g, w - 0.45, h - 1.2, 0.22, tapa, 0, 0.6 + (h - 0.6) / 2, d / 2 + 0.06);
      const screw = (x, y) => (cyl(g, 0.17, 0.17, 0.08, MAT.chrome(), x, y - 0.04, d / 2 + 0.2, 10).rotation.x = PI / 2);
      const x0 = w / 2 - 0.6, y0 = 1.3, y1 = h - 0.7;
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) screw(s * x0, y0 + ((y1 - y0) * i) / 5);
      for (let i = 1; i < 3; i++) [y0, y1].forEach((y) => screw(-x0 + (2 * x0 * i) / 3, y));
      const hole = add(g, new T.CircleGeometry(Math.min(w, h) * 0.21, 48), plain('cajonHole', 0x0a0503, 0.9), 0, h * 0.42, -d / 2 - 0.02);
      hole.rotation.y = PI;
      torus(g, Math.min(w, h) * 0.21, 0.14, plain('cajonLip', 0x3a2414, 0.5), 0, h * 0.42, -d / 2 - 0.03, 0);
      const knob = cyl(g, 0.7, 0.7, 0.5, MAT.chrome(), w / 2 + 0.2, h * 0.72, 0, 16);
      knob.rotation.z = PI / 2;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(g, 0.55, 0.65, 0.6, rubber(), sx * (w / 2 - 1.1), 0, sz * (d / 2 - 1.1), 16));
    },
  });

  S.define('djembe', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2 - 0.6;
      const wood = lacquer('djembe', '#7a3a1a', '#3c1a0a', '#b3652f');
      const pts = [[R * 0.66, 0.1], [R * 0.56, h * 0.08], [R * 0.4, h * 0.3], [R * 0.37, h * 0.44], [R * 0.56, h * 0.58], [R * 0.86, h * 0.74], [R * 0.96, h * 0.9], [R * 0.96, h - 0.2]];
      shaped(g, pts, wood);
      // carved bands round the foot and waist
      const band = plain('djembeBand', 0x2a1208, 0.55);
      [[R * 0.645, 0.7], [R * 0.42, h * 0.27], [R * 0.4, h * 0.47]].forEach(([r, y]) => torus(g, r, 0.22, band, 0, y, 0));
      head(g, R * 0.99, h + 0.3);
      add(g, new T.CylinderGeometry(R + 0.05, R + 0.05, 1.3, 56, 1, true), plain('djembeHide', 0xd8c296, 0.75, 0, { side: T.DoubleSide }), 0, h - 0.4, 0);
      const rope = plain('djembeRope', 0x151515, 0.85);
      torus(g, R + 0.22, 0.3, rope, 0, h + 0.15, 0);
      torus(g, R + 0.28, 0.3, rope, 0, h - 1.5, 0);
      const low = h * 0.6, rl = R * 0.62;
      torus(g, rl + 0.2, 0.34, rope, 0, low, 0);
      const n = 18;
      const at = (ang, r, y) => [Math.cos(ang) * r, y, Math.sin(ang) * r];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2, b = ((i + 0.5) / n) * PI * 2, c = ((i + 1) / n) * PI * 2;
        rod(g, at(a, R + 0.3, h - 1.6), at(b, rl + 0.45, low), 0.13, rope, 6);
        rod(g, at(b, rl + 0.45, low), at(c, R + 0.3, h - 1.6), 0.13, rope, 6);
      }
    },
  });

  /* ------------------------------------------------------- small percussion */

  // wooden frame drum, with pairs of jingles in slots when asked
  function frameDrum(g, R, hh, jingles) {
    const frame = M('tambFrame', () => new T.MeshPhysicalMaterial({ map: tex('maple'), color: 0xc88a4e, roughness: 0.35, clearcoat: 0.6, side: T.DoubleSide }));
    add(g, new T.CylinderGeometry(R, R, hh, 64, 1, true), frame, 0, hh / 2, 0);
    add(g, new T.CylinderGeometry(R - 0.4, R - 0.4, hh, 64, 1, true), frame, 0, hh / 2, 0);
    [0.1, hh - 0.1].forEach((y) => torus(g, R - 0.2, 0.2, frame, 0, y, 0));
    head(g, R - 0.15, hh + 0.12);
    if (!jingles) return;
    const metal = plain('jingle', 0xe6e2d8, 0.2, 0.9);
    const n = R > 4.5 ? 8 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + PI / n, ca = Math.cos(a), sa = Math.sin(a);
      const slot = box(g, Math.min(2.8, R * 0.55), hh * 0.56, 0.5, plain('jingleSlot', 0x120a05, 0.9), ca * (R - 0.18), hh * 0.5, sa * (R - 0.18));
      slot.rotation.y = PI / 2 - a;
      for (const y of [hh * 0.38, hh * 0.62]) cyl(g, R * 0.22, R * 0.22, 0.12, metal, ca * (R - 0.1), y, sa * (R - 0.1), 24);
      cyl(g, 0.09, 0.09, hh * 0.6, MAT.chrome(), ca * (R + 0.05), hh * 0.2, sa * (R + 0.05), 8);
    }
  }

  function triangle(g, w, h) {
    const chrome = MAT.chrome();
    const s = 7.6, y = h - 10, top = h - 0.6;
    tripod(g, -2.6, 0, h - 9, 6);
    rod(g, [-2.6, h - 10, 0], [-2.6, top, 0], 0.32, chrome, 10);
    rod(g, [-2.6, top, 0], [1.4, top, 0], 0.28, chrome, 10);
    const apex = [1.4, y + s * 0.87, 0];
    rod(g, [1.4, top, 0], apex, 0.06, plain('tamRope', 0xcfc2a2, 0.85), 6);
    rod(g, [1.4 - s / 2, y, 0], [1.4 + s / 2, y, 0], 0.26, chrome, 12);
    rod(g, apex, [1.4 - s / 2, y, 0], 0.26, chrome, 12);
    // one corner is left open
    rod(g, apex, [1.4 + s * 0.43, y + s * 0.12, 0], 0.26, chrome, 12);
    // the beater, resting in a clip on the stand
    rod(g, [-3.4, y - 2, 0.7], [-1.8, y + 4.6, 0.7], 0.17, chrome, 8);
    boxB(g, 1.2, 0.6, 1.1, MAT.black(), -2.6, y + 1, 0.4);
  }
  function cowbell(g, w, h) {
    tripod(g, 0, 1.5, h - 5, 6);
    rod(g, [0, h - 6, 1.5], [0, h - 2.6, 1.5], 0.32, MAT.chrome(), 10);
    bell(g, 0, h - 2, 2.6, 0.85);
  }
  function maracas(g, w, h, d) {
    const shell = lacquer('maraca', '#a03018', '#4a1206', '#d0602a');
    const wood = plain('maracaHandle', 0xc89a5a, 0.45);
    for (const s of [-1, 1]) {
      const a = [s * w * 0.16, 1.5, -d * 0.2], b = [s * w * 0.34, 0.55, d * 0.44];
      const turn = Math.atan2(b[0] - a[0], b[2] - a[2]);
      const egg = sphere(g, 1.35, shell, a[0], a[1], a[2], 24);
      egg.scale.set(1, 1, 1.3);
      egg.rotation.y = turn;
      const stripe = torus(g, 1.37, 0.14, plain('maracaStripe', 0xe8d7a8, 0.6), a[0], a[1], a[2], 0);
      stripe.rotation.y = turn;
      rod(g, a, b, 0.42, wood, 12);
      sphere(g, 0.52, wood, b[0], b[1], b[2], 12);
    }
  }

  /* --------------------------------------------------- surdo and darbuka */

  function surdo(g, R, h) {
    const alu = M('surdoShell', () => new T.MeshStandardMaterial({ color: 0xeceef1, roughness: 0.38, metalness: 0.55, side: T.DoubleSide }));
    const black = blackRim(), chrome = MAT.chrome();
    const y0 = 4, len = h - y0 - 0.6;
    add(g, new T.CylinderGeometry(R, R, len, 64, 1, true), alu, 0, y0 + len / 2, 0);
    head(g, R, y0 + len + 0.3, plain('surdoHead', 0x1c1c1e, 0.5));
    add(g, new T.CircleGeometry(R, 56), MAT.head(), 0, y0 - 0.1, 0).rotation.x = PI / 2;
    [y0 + 0.2, y0 + len].forEach((y) => torus(g, R + 0.22, 0.4, black, 0, y, 0));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + PI / 8, ca = Math.cos(a), sa = Math.sin(a);
      rod(g, [ca * (R + 0.45), y0 - 0.3, sa * (R + 0.45)], [ca * (R + 0.45), y0 + len + 0.5, sa * (R + 0.45)], 0.18, chrome, 8);
      [y0 - 0.6, y0 + len + 0.3].forEach((y) => cyl(g, 0.32, 0.32, 0.6, chrome, ca * (R + 0.45), y, sa * (R + 0.45), 6));
    }
    for (const a of [0, PI, -PI / 2]) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const mount = y0 + len * 0.42;
      box(g, 1.3, 2.4, 1.3, chrome, ca * (R + 0.5), mount, sa * (R + 0.5)).rotation.y = -a;
      rod(g, [ca * (R + 1.2), mount, sa * (R + 1.2)], [ca * (R + 1.4), y0 + 1, sa * (R + 1.4)], 0.36, chrome, 10);
      rod(g, [ca * (R + 1.4), y0 + 1, sa * (R + 1.4)], [ca * (R + 2.4), 0.6, sa * (R + 2.4)], 0.36, chrome, 10);
      sphere(g, 0.75, rubber(), ca * (R + 2.4), 0.75, sa * (R + 2.4), 12);
    }
  }
  function darbuka(g, R, h) {
    const body = M('darbukaBody', () => new T.MeshPhysicalMaterial({
      roughness: 0.28, metalness: 0.55, clearcoat: 1, side: T.DoubleSide,
      map: canvasTex('darbukaT', 256, 256, (c, w) => {
        c.fillStyle = '#1b2234';
        c.fillRect(0, 0, w, w);
        const r = rng(23);
        for (let i = 0; i < 2200; i++) {
          c.fillStyle = r() > 0.5 ? 'rgba(150,170,210,0.16)' : 'rgba(0,0,0,0.3)';
          c.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 3);
        }
      }),
    }));
    const alu = plain('darbukaRim', 0xd9dce0, 0.28, 0.85);
    shaped(g, [[R * 0.7, 0.2], [R * 0.6, h * 0.06], [R * 0.37, h * 0.32], [R * 0.36, h * 0.52], [R * 0.7, h * 0.68], [R * 0.9, h * 0.8], [R * 0.9, h - 0.4]], body);
    torus(g, R * 0.7, 0.2, alu, 0, 0.3, 0);
    torus(g, R * 0.385, 0.18, alu, 0, h * 0.42, 0);
    head(g, R * 0.93, h - 0.1, MAT.head());
    [h - 0.25, h - 2.2].forEach((y) => torus(g, R * 0.93, 0.32, alu, 0, y, 0));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      rod(g, [ca * R, h + 0.1, sa * R], [ca * R, h - 2.6, sa * R], 0.16, MAT.chrome(), 8);
      sphere(g, 0.28, MAT.chrome(), ca * R, h + 0.12, sa * R, 10);
    }
  }

  /* ------------------------------------------------------------------ tabla */

  S.define('tabla', {
    build(g, o, w, h) {
      const k = Math.min(w / 16, h / 10);
      const cushion = plain('tablaRing', 0xa81a1c, 0.9), gold = plain('tablaGold', 0xc9a04a, 0.4, 0.6);
      const hide = plain('tablaHide', 0xd9c49a, 0.7), white = plain('tablaHead', 0xf0e8d4, 0.62), ink = plain('tablaInk', 0x161412, 0.5);
      const strap = plain('tablaStrap', 0xdcc79c, 0.75);
      const drum = (x, profile, mat, Rt, H, dowels, off) => {
        const t = new T.Group();
        t.position.set(x * k, 0, 0);
        t.scale.setScalar(k);
        g.add(t);
        const base = profile[0][0];
        torus(t, base * 0.92, 0.95, cushion, 0, 0.95, 0);
        torus(t, base * 0.92 + 0.95, 0.13, gold, 0, 0.95, 0);
        const rAt = shaped(t, profile, mat, 48);
        // head: skin, the braided hoop, the white playing skin and the black paste
        head(t, Rt + 0.25, H + 0.06, hide);
        head(t, Rt - 0.55, H + 0.14, white);
        head(t, Rt * 0.4, H + 0.2, ink).position.x = off;
        torus(t, Rt + 0.12, 0.3, strap, 0, H - 0.1, 0);
        torus(t, base + 0.12, 0.22, hide, 0, 1.75, 0);
        const n = 14;
        const run = (ang0, ang1, y0, y1) => {
          const path = [...Array(7)].map((_, j) => {
            const u = j / 6, y = y0 + (y1 - y0) * u, ang = ang0 + (ang1 - ang0) * u;
            const r = rAt(y) + 0.14;
            return V(Math.cos(ang) * r, y, Math.sin(ang) * r);
          });
          add(t, new T.TubeGeometry(new T.CatmullRomCurve3(path), 16, 0.11, 5), strap, 0, 0, 0);
        };
        for (let i = 0; i < n; i++) {
          const a = (i / n) * PI * 2, b = ((i + 0.5) / n) * PI * 2;
          run(a, b, H - 0.2, 1.8);
          run(b, a + (2 * PI) / n, 1.8, H - 0.2);
        }
        const peg = plain('tablaDowel', 0x9a6a36, 0.55);
        for (let i = 0; i < dowels; i++) {
          const a = (i / dowels) * PI * 2 + 0.25, y = H * 0.52, r = rAt(y) + 0.45;
          const tx = -Math.sin(a) * 1.1, tz = Math.cos(a) * 1.1;
          rod(t, [Math.cos(a) * r - tx, y, Math.sin(a) * r - tz], [Math.cos(a) * r + tx, y, Math.sin(a) * r + tz], 0.42, peg, 10);
        }
      };
      // the wooden dayan on the player's right (-x), the metal bayan on their left
      drum(-4.6, [[2.9, 1.2], [3.3, 3.5], [3.45, 6], [3.1, 8.6], [2.75, 10]], lacquer('dayan', '#7a3c18', '#3a1a08', '#a8622c'), 2.75, 10, 6, 0);
      drum(3.3, [[2.8, 1.2], [4.2, 2.6], [4.75, 4.8], [4.65, 6.8], [4.25, 8.8]], M('bayanShell', () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.66, side: T.DoubleSide })), 4.25, 8.8, 0, -1.1);
    },
  });

  /* -------------------------------------------------------------- steel pans */

  // the tuned playing surface: rings of hammered note areas
  const panFace = () =>
    canvasTex('panFace', 512, 512, (c, w) => {
      const C = w / 2;
      const gr = c.createRadialGradient(C, C, 20, C, C, C);
      gr.addColorStop(0, '#b9bec4');
      gr.addColorStop(1, '#e2e5e9');
      c.fillStyle = gr;
      c.fillRect(0, 0, w, w);
      const note = (rho, a, rx, ry) => {
        c.save();
        c.translate(C + Math.cos(a) * rho * C, C + Math.sin(a) * rho * C);
        c.rotate(a + PI / 2);
        c.fillStyle = 'rgba(255,255,255,0.45)';
        c.strokeStyle = 'rgba(70,76,84,0.85)';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, 0, rx * C, ry * C, 0, 0, PI * 2);
        c.fill();
        c.stroke();
        c.restore();
      };
      for (let i = 0; i < 12; i++) note(0.77, (i / 12) * PI * 2, 0.165, 0.14);
      for (let i = 0; i < 10; i++) note(0.47, (i / 10) * PI * 2 + 0.3, 0.12, 0.1);
      for (let i = 0; i < 5; i++) note(0.19, (i / 5) * PI * 2 + 0.6, 0.085, 0.075);
    });
  // a sunk pan of diameter dia with its rim at height y and a skirt below
  function pan(g, dia, x, y, z, skirt) {
    const R = dia / 2, dish = R * 0.42;
    const geo = new T.RingGeometry(0.01, R, 72, 14);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const q = Math.hypot(p.getX(i), p.getY(i)) / R;
      p.setZ(i, -dish * (1 - q * q));
    }
    geo.computeVertexNormals();
    const face = M('panTop', () => new T.MeshStandardMaterial({ map: panFace(), roughness: 0.24, metalness: 0.82, side: T.DoubleSide }));
    add(g, geo, face, x, y, z).rotation.x = -PI / 2;
    const side = M('panSide', () => new T.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.28, metalness: 0.62, side: T.DoubleSide }));
    add(g, new T.CylinderGeometry(R, R, skirt, 72, 1, true), side, x, y - skirt / 2, z);
    torus(g, R, 0.3, side, x, y, z, PI / 2, 72);
    torus(g, R, 0.2, side, x, y - skirt, z, PI / 2, 72);
  }
  // a pan hung by its rim between two tube uprights
  function panStand(g, dia, x, y, z) {
    const m = MAT.chrome(), cord = plain('panCord', 0x222222, 0.8);
    for (const s of [-1, 1]) {
      const px = x + s * (dia / 2 + 0.9);
      rod(g, [px, 0.8, z], [px, y + 2.4, z], 0.5, m, 12);
      rod(g, [px, 0.8, z - dia * 0.36], [px, 0.8, z + dia * 0.36], 0.5, m, 12);
      [-1, 1].forEach((t) => sphere(g, 0.75, rubber(), px, 0.75, z + t * dia * 0.36, 12));
      rod(g, [px, y + 2.2, z], [x + s * dia * 0.485, y + 0.1, z], 0.14, cord, 6);
    }
    rod(g, [x - dia / 2 - 0.9, 4, z], [x + dia / 2 + 0.9, 4, z], 0.4, m, 10);
  }
  S.define('steelpan', {
    build(g, o, w, h, d) {
      const n = o.n || 1;
      if (n === 1) {
        const dia = Math.min(w - 2.8, d * 0.96);
        pan(g, dia, 0, h - 2.6, 0, 5);
        panStand(g, dia, 0, h - 2.6, 0);
        return;
      }
      const cols = n === 2 ? 2 : 3, rows = Math.ceil(n / cols);
      const dia = Math.min(w / cols - 2.6, (d / rows) * 0.95);
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (w / cols) * ((i % cols) + 0.5), z = -d / 2 + (d / rows) * (Math.floor(i / cols) + 0.5);
        if (o.bass) {
          pan(g, dia, x, h, z, h - 1.5);
          [h * 0.33, h * 0.66].forEach((ry) => torus(g, dia / 2 + 0.1, 0.34, MAT.chrome(), x, ry, z));
        } else {
          pan(g, dia, x, h - 2.6, z, 9);
          panStand(g, dia, x, h - 2.6, z);
        }
      }
    },
  });

  S.percParts = { conga, frameDrum, surdo, darbuka, triangle, cowbell, maracas, lacquer, skin };
})();
