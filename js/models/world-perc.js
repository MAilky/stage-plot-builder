/*
 * More percussion: timbales, timpani, glockenspiel, tubular bells, gong,
 * concert bass drum, steel pans, tabla and hand drums from around the world
 * (surdo, atabaque, tambora, tambor alegre, caja, dholak, doumbek, matka,
 * nagara, daf, tamborim), tambourine.
 * Typical sizes: timpani 23"-32" bowls, playing height ~34"; concert bass
 * drum 36" × 18-22" on a tilting frame; tenor pan 22.5" diameter;
 * tubular bells 18 chimes 1.25", frame ~60 × 24 × 72"; glockenspiel 2.5 octaves.
 * Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, lathe, M } = S.util;
  const PI = Math.PI;
  const dp = () => S.drumParts;
  const pp = () => S.percParts;
  const skin = () => std(0xe8d3a8, 0.7, 0, { key: 'skin' });
  const shell = (c, k) => M('handdrum|' + k, () => new T.MeshPhysicalMaterial({ color: c, map: tex('woodStave'), roughness: 0.4, clearcoat: 0.6 }));

  // Drum lying on its side (rotated), or standing; returns group
  function sideDrum(g, dia, len, finish, x, y, z, rotZ = PI / 2, opts = {}) {
    const d = dp().drum(dia, len, finish, opts);
    d.position.set(x, y, z);
    d.rotation.z = rotZ;
    g.add(d);
    return d;
  }

  S.define('timbales', {
    build(g, o, w, h, d) {
      const top = h - 4;
      pp().percStand(g, 0, 0, top - 4);
      rod(g, [-7.5, top - 4, 0], [7.5, top - 4, 0], 0.5, MAT.chrome());
      [[-6.8, 14], [6.8, 13]].forEach(([x, dia]) => {
        const t = dp().drum(dia, 6.5, 'chrome', { lugs: 6 });
        t.position.set(x, top, 0);
        t.traverse((m) => m.isMesh && m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.openEnded && (m.material = MAT.chrome()));
        g.add(t);
      });
      const cb = lathe(g, [[1.2, 0], [2.4, 5], [0, 5]], std(0x1a1a1a, 0.4, 0.6), 0, top + 2, -7, 4);
      cb.rotation.x = PI / 2;
    },
  });

  function kettle(g, dia, x, z, H) {
    // Pedal timpano: deep polished copper bowl hung in a ring frame, tension rods running down
    // the outside of the bowl to a spider, a centre post on a three-leg castor base, and a
    // foot pedal toward the player (-z). Real 32": bowl ~17" deep, head at ~34".
    const R = dia / 2;
    const copper = std(0xd9925c, 0.3, 0.55, { key: 'copperBowl2' });
    const depth = Math.min(dia * 0.55, H - 10);
    const yb = H - depth;
    const prof = (t) => {
      // t 0 = bottom centre, 1 = rim; rounded bowl (half ellipsoid, slightly flattened at the base)
      const th = (t * PI) / 2;
      return [R * Math.pow(Math.sin(th), 0.9), yb + depth * (1 - Math.cos(th))];
    };
    const pts = [];
    for (let i = 0; i <= 20; i++) pts.push(prof(i / 20));
    const k = lathe(g, [[0.001, yb], ...pts.slice(1)], copper, x, 0, z, 48);
    k.material = M('copperBowlDS', () => { const c = copper.clone(); c.side = T.DoubleSide; return c; });
    const hd = add(g, new T.CircleGeometry(R + 0.3, 48), std(0xefe6d0, 0.65, 0, { key: 'timpHead' }), x, H + 0.35, z);
    hd.rotation.x = -PI / 2;
    // counter hoop and frame ring
    torus(g, R + 0.4, 0.45, MAT.chrome(), x, H + 0.25, z, PI / 2, 48);
    torus(g, R + 0.8, 0.55, MAT.satin(), x, H - 1.6, z, PI / 2, 48);
    // tension rods: from T-handles on the hoop down the outside of the bowl to a spider under it
    const nr = dia > 27 ? 8 : 6;
    for (let i = 0; i < nr; i++) {
      const a = (i / nr) * PI * 2 + PI / nr;
      const ca = Math.cos(a), sa = Math.sin(a);
      const path = [];
      for (let j = 0; j <= 8; j++) {
        const [r, y] = prof(1 - j / 9);
        path.push(new T.Vector3(x + ca * (r + 1), y + 0.2, z + sa * (r + 1)));
      }
      path.unshift(new T.Vector3(x + ca * (R + 1), H + 0.8, z + sa * (R + 1)));
      add(g, new T.TubeGeometry(new T.CatmullRomCurve3(path), 24, 0.18, 6), MAT.chrome());
      cyl(g, 0.5, 0.5, 0.9, MAT.chrome(), x + ca * (R + 1), H + 0.2, z + sa * (R + 1), 8);
      rod(g, [x + ca * (R + 0.4), H + 1.3, z + sa * (R + 0.4)], [x + ca * (R + 1.8), H + 1.3, z + sa * (R + 1.8)], 0.2, MAT.chrome(), 6);
    }
    cyl(g, 2.2, 1.6, 1.5, MAT.satin(), x, yb - 1.6, z, 16);
    // centre post and three-leg base on castors
    const m = MAT.satin();
    cyl(g, 1.1, 1.3, yb - 3, m, x, 2.5, z, 16);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + PI / 2;
      const fx = x + Math.cos(a) * R * 0.85, fz = z + Math.sin(a) * R * 0.85;
      rod(g, [x, 3.5, z], [fx, 2.2, fz], 0.9, m, 10);
      // frame strut from the foot up to the ring
      rod(g, [fx, 2.2, fz], [x + Math.cos(a) * (R + 0.8), H - 1.6, z + Math.sin(a) * (R + 0.8)], 0.55, m, 10);
      cyl(g, 1.0, 1.0, 1.2, MAT.rubber(), fx, 0.3, fz, 12).rotation.x = PI / 2;
    }
    // pedal toward the player
    const pd = boxB(g, 5, 0.8, 9, MAT.black(), x, 1.2, z - R * 0.6);
    pd.rotation.x = -0.25;
    boxB(g, 4.4, 0.2, 7, MAT.rubber(), x, 2.1, z - R * 0.62).rotation.x = -0.25;
  }
  S.define('timpani', {
    build(g, o, w, h, d) {
      const n = o.n || 1;
      if (n === 1) return kettle(g, Math.min(w, d) * 0.95, 0, 0, h);
      const sizes = [32, 29, 26, 23];
      // an arc in front of the player (player upstage at -z)
      sizes.forEach((dia, i) => {
        const a = -0.9 + i * 0.6;
        kettle(g, dia, Math.sin(a) * w * 0.34, Math.cos(a) * d * 0.25 - d * 0.05, h - i);
      });
    },
  });

  S.define('glock', {
    build(g, o, w, h, d) {
      // bars in an open case on a stand
      const top = h;
      const caseMat = std(0x1a1a1a, 0.7, 0, { key: 'glockCase' });
      boxB(g, w, 2.4, d, caseMat, 0, top - 2.4, 0);
      plane(g, w - 1, d - 1, std(0x5a2018, 0.95, 0, { key: 'felt' }), 0, top + 0.02, 0).rotation.x = -PI / 2;
      const bar = std(0xeef0f2, 0.28, 0.75, { map: tex('vibeBar'), key: 'glockBar2' });
      // the case lid, opened up behind the bars
      const lid = boxB(g, w, d * 0.9, 1.2, caseMat, 0, top - 0.6, -d / 2 - 0.4);
      lid.rotation.x = -0.25;
      const n = 18;
      for (let i = 0; i < n; i++) {
        const len = (d * 0.42) * (1 - (i / n) * 0.45);
        boxB(g, (w - 2) / n * 0.8, 0.4, len, bar, w / 2 - 1 - ((w - 2) / n) * (i + 0.5), top, d * 0.22 - len / 2 + d * 0.05);
        if ([1, 2, 4, 5, 6].includes(i % 7)) boxB(g, (w - 2) / n * 0.7, 0.4, len * 0.85, bar, w / 2 - 1 - ((w - 2) / n) * i, top + 0.3, -d * 0.24 + len * 0.15);
      }
      if (top > 10) {
        const m = MAT.satin();
        [-1, 1].forEach((sx) => {
          rod(g, [sx * w * 0.3, 0.5, -d * 0.6], [sx * w * 0.3, top - 2.4, 0], 0.5, m);
          rod(g, [sx * w * 0.3, 0.5, d * 0.6], [sx * w * 0.3, top - 2.4, 0], 0.5, m);
        });
      }
    },
  });

  S.define('chimes', {
    build(g, o, w, h, d) {
      const m = MAT.satin();
      const bar = std(0xd9c27a, 0.2, 1, { key: 'chimeBrass' });
      const top = h - 2;
      [-1, 1].forEach((sx) => {
        boxB(g, 2, top, 2, m, sx * (w / 2 - 1), 0, 0);
        boxB(g, 3, 1.5, d, m, sx * (w / 2 - 1), 0, 0);
        [-1, 1].forEach((sz) => sphere(g, 1.2, MAT.rubber(), sx * (w / 2 - 1), 1, sz * (d / 2 - 1), 8));
      });
      boxB(g, w, 2, 2, m, 0, top, 0);
      const n = 18;
      for (let i = 0; i < n; i++) {
        const len = top * (0.82 - (i / n) * 0.35);
        const row = [1, 3, 6, 8, 10].includes(i % 12) ? -1.6 : 1.6;
        cyl(g, 0.65, 0.65, len, bar, -w / 2 + 3 + i * ((w - 6) / (n - 1)), top - 1 - len, row, 16);
      }
      boxB(g, w * 0.4, 1.5, 4, std(0x5a2018, 0.95, 0, { key: 'felt' }), 0, top - 6, 2.5);
    },
  });

  S.define('gong', {
    build(g, o, w, h, d) {
      const R = Math.min(w * 0.42, h * 0.42);
      const m = MAT.satin();
      const cy = h - R - 4;
      [-1, 1].forEach((sx) => {
        boxB(g, 2, h, 2, m, sx * (R + 3), 0, 0);
        boxB(g, 3, 1.5, Math.max(d, 16), m, sx * (R + 3), 0, 0);
      });
      boxB(g, R * 2 + 8, 2, 2, m, 0, h - 2, 0);
      const pts = [[0, 0], [R * 0.2, 0.4], [R * 0.25, 0.6], [R * 0.3, 0.3], [R * 0.95, 0.1], [R, -1.5], [R * 0.98, -1.6]];
      const gm = lathe(g, pts, MAT.bronze(), 0, cy, 0, 64);
      gm.rotation.x = PI / 2;
      gm.material = M('gongDS', () => {
        const c = MAT.bronze().clone();
        c.side = T.DoubleSide;
        return c;
      });
      [-R * 0.5, R * 0.5].forEach((x) => rod(g, [x, h - 2, 0], [x * 0.8, cy + R * 0.85, 0], 0.15, std(0x8a1a1a, 0.8)));
    },
  });

  S.define('concertbd', {
    // Orchestral bass drum (36" x 18-22") hung in a tilting ring stand: the ring pivots on two
    // uprights rising from a castor base. Heads face left/right (±x) as it is played side-on.
    build(g, o, w, h, d) {
      const dia = Math.min(h - 6, d * 1.6, 36);
      const len = Math.min(w * 0.5, 20);
      const cy = dia / 2 + 5;
      const m = MAT.satin();
      const RR = dia / 2 + 2.2;
      const ring = torus(g, RR, 0.55, m, 0, cy, 0, 0, 48);
      ring.rotation.set(0, PI / 2, 0);
      // suspension straps from ring to the drum's hoops
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        rod(g, [0, cy + Math.sin(a) * RR, Math.cos(a) * RR], [0, cy + Math.sin(a) * (dia / 2 + 0.3), Math.cos(a) * (dia / 2 + 0.3)], 0.25, std(0x2a2a2a, 0.9, 0, { key: 'strap' }), 6);
      }
      // pivots and uprights
      const bz = Math.max(d / 2 - 1.5, RR + 1);
      [-1, 1].forEach((sz) => {
        cyl(g, 1, 1, 2.4, MAT.chrome(), 0, cy, sz * (RR + 0.6), 12).rotation.x = PI / 2;
        rod(g, [0, cy, sz * (RR + 1.2)], [0, 2.5, sz * bz], 0.75, m, 12);
        rod(g, [-w * 0.32, 2.5, sz * bz], [w * 0.32, 2.5, sz * bz], 0.7, m, 12);
        [-1, 1].forEach((sx) => {
          cyl(g, 1.2, 1.2, 1.1, MAT.rubber(), sx * w * 0.32, 0.4, sz * bz, 14).rotation.x = PI / 2;
          box(g, 0.6, 1.5, 1.5, MAT.chrome(), sx * w * 0.32, 1.6, sz * bz);
        });
      });
      rod(g, [0, 2.5, -bz], [0, 2.5, bz], 0.7, m, 12);
      sideDrum(g, dia, len, 'black', 0, cy, 0, PI / 2, { woodHoops: true, lugs: 14 });
    },
  });

  function pan(g, dia, x, y, z, depthIn = 6) {
    const R = dia / 2;
    const chromeDS = M('panChrome', () => new T.MeshStandardMaterial({ color: 0xe9eaec, roughness: 0.12, metalness: 1, side: T.DoubleSide }));
    lathe(g, [[0, -1.5], [R * 0.5, -1.3], [R * 0.95, -0.2], [R, 0], [R, -depthIn]], chromeDS, x, y, z, 40);
    // note grooves
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * PI * 2;
      const n = add(g, new T.CircleGeometry(R * 0.16, 16), std(0xc9cbce, 0.2, 1, { key: 'panNote' }), x + Math.cos(a) * R * 0.66, y - 0.35, z + Math.sin(a) * R * 0.66);
      n.rotation.x = -PI / 2;
    }
  }
  S.define('steelpan', {
    build(g, o, w, h, d) {
      const n = o.n || 1;
      const m = MAT.chrome();
      const top = n > 2 ? h - 4 : h - 2;
      if (n === 1) {
        const dia = Math.min(w, d) * 0.95;
        pan(g, dia, 0, top, 0);
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * PI * 2;
          rod(g, [Math.cos(a) * dia * 0.4, top - 6, Math.sin(a) * dia * 0.4], [Math.cos(a) * dia * 0.45, 0.4, Math.sin(a) * dia * 0.45], 0.4, m);
        }
        return;
      }
      // several pans on a rack (guitar pans: 2, six bass: full barrels)
      const cols = n === 2 ? 2 : 3, rows = Math.ceil(n / cols);
      const dia = Math.min(w / cols, d / rows) * 0.92;
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (w / cols) * ((i % cols) + 0.5), z = -d / 2 + (d / rows) * (Math.floor(i / cols) + 0.5);
        if (o.bass) {
          cyl(g, dia / 2, dia / 2, top - 2, std(0x2a5ab0, 0.4, 0.5, { key: 'bassPan' }), x, 2, z, 32);
          pan(g, dia, x, top + 0.5, z, 3);
        } else {
          pan(g, dia, x, top, z);
          rod(g, [x, top - 6, z], [x, 0.4, z], 0.5, m);
        }
      }
    },
  });

  S.define('tabla', {
    build(g, o, w, h, d) {
      const black = std(0x1a1a1a, 0.6);
      // dayan (wood, right) and bayan (metal, left) on cloth rings
      const wd = shell(0x6a3a18, 'tablaWood');
      [[-w * 0.24, w * 0.24, 9, true], [w * 0.22, w * 0.18, 10, false]].forEach(([x, R, H, metal]) => {
        torus(g, R * 0.7, 0.8, std(0x8a1a1a, 0.9), x, 0.6, 0);
        const pts = metal ? [[R * 0.5, 0.5], [R, H * 0.45], [R * 0.85, H]] : [[R * 0.75, 0.5], [R * 0.85, H * 0.5], [R * 0.7, H]];
        lathe(g, pts, metal ? std(0xb8b9bb, 0.25, 1) : wd, x, 0.5, 0, 32);
        const hd = add(g, new T.CircleGeometry(pts[2][0], 32), skin(), x, H + 0.6, 0);
        hd.rotation.x = -PI / 2;
        const sy = add(g, new T.CircleGeometry(pts[2][0] * 0.35, 24), black, x + (metal ? pts[2][0] * 0.25 : 0), H + 0.65, 0);
        sy.rotation.x = -PI / 2;
      });
    },
  });

  // Hand drums: shape 'barrel' (lying or standing), 'tall' (atabaque), 'goblet' (doumbek), 'pot' (matka),
  // 'kettle' (nagara), 'frame' (daf/tamborim/tambourine), 'side' (dholak / tambora lying across)
  S.define('handdrum', {
    build(g, o, w, h, d) {
      const kind = o.kind || 'barrel';
      const wd = shell(o.color || 0x7a4220, 'hd' + (o.color || ''));
      let R = Math.min(w, d) / 2;
      if (kind === 'frame') {
        if (o.upright) R = Math.min(w, h) / 2 - 0.5; // stood on its edge: the footprint is the thickness
        const fr = std(0xc89b62, 0.5, 0, { key: 'birch' });
        const hh = Math.max(1.2, Math.min(h, 3));
        const ring = add(g, new T.CylinderGeometry(R, R, hh, 40, 1, true), M('frameDS', () => new T.MeshStandardMaterial({ color: 0xc89b62, roughness: 0.5, side: T.DoubleSide })), 0, hh / 2, 0);
        const hd = add(g, new T.CircleGeometry(R, 40), skin(), 0, hh + 0.02, 0);
        hd.rotation.x = -PI / 2;
        if (o.jingles) for (let i = 0; i < 5; i++) {
          const a = (i / 5) * PI * 2;
          cyl(g, 0.9, 0.9, 0.4, MAT.chrome(), Math.cos(a) * R, hh / 2 - 0.2, Math.sin(a) * R, 12).rotation.x = PI / 2;
        }
        if (o.upright) {
          // daf: stood on its edge in a holder
          // daf: the ring of small metal rings inside the frame, then stood on its edge
          S.util.torus(g, R - 0.6, 0.18, MAT.chrome(), 0, hh * 0.5, 0, PI / 2, 64);
          const grp = new T.Group();
          [...g.children].forEach((c) => grp.add(c));
          grp.rotation.x = PI / 2;
          grp.position.set(0, R + 0.5, -hh / 2);
          g.add(grp);
        }
        return ring;
      }
      if (kind === 'side') {
        // lying across the player's lap/stand, length along z
        const L = d, Rs = Math.min(w, h) / 2;
        const dr = new T.Group();
        dr.rotation.x = PI / 2;
        dr.position.y = Rs + 0.5;
        g.add(dr);
        lathe(dr, [[Rs * 0.85, -L / 2], [Rs, 0], [Rs * 0.85, L / 2]], wd, 0, 0, 0, 32);
        [-1, 1].forEach((sy) => {
          const hd = add(dr, new T.CircleGeometry(Rs * 0.85, 32), skin(), 0, sy * L / 2, 0);
          hd.rotation.x = sy > 0 ? -PI / 2 : PI / 2;
        });
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * PI * 2;
          rod(dr, [Math.cos(a) * Rs * 0.87, -L / 2, Math.sin(a) * Rs * 0.87], [Math.cos(a + 0.3) * Rs * 0.87, L / 2, Math.sin(a + 0.3) * Rs * 0.87], 0.08, std(0xdacda8, 0.8, 0, { key: 'rope2' }), 4);
        }
        return;
      }
      if (kind === 'goblet') {
        lathe(g, [[R * 0.45, 0], [R * 0.4, h * 0.15], [R * 0.25, h * 0.45], [R * 0.9, h * 0.8], [R, h]], o.metal ? std(0xc9a560, 0.25, 1) : wd, 0, 0, 0, 32);
        const hd = add(g, new T.CircleGeometry(R, 32), skin(), 0, h + 0.05, 0);
        hd.rotation.x = -PI / 2;
        return;
      }
      if (kind === 'pot') {
        const s = sphere(g, R, std(0xa0522d, 0.8, 0, { key: 'terracotta' }), 0, R, 0, 24);
        s.scale.y = h / (2 * R);
        cyl(g, R * 0.4, R * 0.45, 1.5, std(0xa0522d, 0.8, 0, { key: 'terracotta' }), 0, h - 0.8, 0, 20);
        return;
      }
      if (kind === 'kettle') {
        lathe(g, [[0, 0], [R * 0.6, 0.5], [R * 0.98, h * 0.7], [R, h]], std(0x9a6a2a, 0.35, 0.8), 0, 0, 0, 32);
        const hd = add(g, new T.CircleGeometry(R, 32), skin(), 0, h + 0.05, 0);
        hd.rotation.x = -PI / 2;
        return;
      }
      // barrel / tall drum standing, rope-tuned
      const H = h;
      lathe(g, [[R * 0.75, 0], [R * 0.95, H * 0.35], [R * 0.92, H * 0.7], [R, H]], wd, 0, 0, 0, 32);
      const hd = add(g, new T.CircleGeometry(R, 32), skin(), 0, H + 0.05, 0);
      hd.rotation.x = -PI / 2;
      torus(g, R + 0.1, 0.3, std(0x2a1a0e, 0.8), 0, H - 0.3, 0);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2;
        rod(g, [Math.cos(a) * R, H - 0.4, Math.sin(a) * R], [Math.cos(a + 0.26) * R * 0.92, H * (o.ropes ? 0.3 : 0.75), Math.sin(a + 0.26) * R * 0.92], 0.09, std(0xdacda8, 0.8, 0, { key: 'rope2' }), 4);
      }
      if (o.surdo) {
        torus(g, R + 0.1, 0.35, MAT.chrome(), 0, 0.3, 0);
        torus(g, R + 0.1, 0.35, MAT.chrome(), 0, H - 0.3, 0);
      }
    },
  });

  // a single conga on its own basket stand
  S.define('conga1', {
    build(g, o, w, h, d) {
      const c = pp().conga(Math.min(w, d) / 2 - 0.3, h - 2);
      c.position.y = 2;
      g.add(c);
      const m = MAT.chrome();
      torus(g, Math.min(w, d) / 2 - 1.2, 0.3, m, 0, 6, 0);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2;
        rod(g, [Math.cos(a) * (w / 2 - 1.2), 6, Math.sin(a) * (d / 2 - 1.2)], [Math.cos(a) * (w / 2), 0.3, Math.sin(a) * (d / 2)], 0.3, m, 6);
      }
    },
  });

  const plane = S.util.plane;
})();
