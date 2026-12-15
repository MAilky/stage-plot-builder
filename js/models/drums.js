/*
 * Drum kits and drums, built part by part at standard sizes: 22×18" kick,
 * 12×8" / 13×9" rack toms, 16×16" / 14×14" floor toms, 14×5.5" snare, 14" hats,
 * 18" crash, 21" ride, double-braced chrome hardware, tube lugs and coated heads.
 * Finishes in the styles the big makers are known for (black oyster pearl,
 * red sparkle, piano black, natural maple, white marine). No badges or logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, lathe, canvasTex, M } = S.util;
  const PI = Math.PI;

  function finishMat(f) {
    return M('wrap|' + f, () => {
      if (f === 'oyster') return new T.MeshPhysicalMaterial({ map: tex('oyster'), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
      if (f === 'sparkle') return new T.MeshPhysicalMaterial({ map: tex('sparkleRed'), roughness: 0.35, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05 });
      if (f === 'natural') return new T.MeshPhysicalMaterial({ map: tex('maple'), color: 0xffe0b0, roughness: 0.3, clearcoat: 1 });
      if (f === 'white') return new T.MeshPhysicalMaterial({ color: 0xf2efe6, roughness: 0.3, clearcoat: 1 });
      if (f === 'blue') return new T.MeshPhysicalMaterial({ color: 0x1b3f8a, roughness: 0.3, metalness: 0.2, clearcoat: 1 });
      return new T.MeshPhysicalMaterial({ color: 0x0d0d0d, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 });
    });
  }
  const headMat = () => MAT.head();
  const reso = (c) => std(c, 0.5, 0, { key: 'reso' + c, side: T.DoubleSide });
  function lathedBronze() {
    return M('cymLathe', () => {
      const t = canvasTex('cymStripe', 4, 512, (g, w, h) => {
        g.fillStyle = '#d4a243';
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          const v = (y * 37) % 11;
          g.fillStyle = v > 6 ? 'rgba(255,236,170,0.35)' : `rgba(90,55,10,${0.08 + v / 60})`;
          g.fillRect(0, y, w, 1);
        }
      });
      return new T.MeshStandardMaterial({ map: t, color: 0xffffff, roughness: 0.32, metalness: 0.75, emissive: 0x3a2508, emissiveIntensity: 0.6, side: T.DoubleSide });
    });
  }

  // A drum with its axis on local y, top head at y = depth/2. Returns its group.
  function drum(dia, depth, finish, opts = {}) {
    const g = new T.Group();
    const r = dia / 2;
    const shellMat = finishMat(finish);
    const sh = add(g, new T.CylinderGeometry(r, r, depth, 48, 1, true), shellMat);
    sh.material.side = T.DoubleSide;
    // heads
    const top = add(g, new T.CircleGeometry(r * 0.99, 48), headMat(), 0, depth / 2 + 0.05, 0);
    top.rotation.x = -PI / 2;
    const bot = add(g, new T.CircleGeometry(r * 0.99, 48), opts.resoMat || headMat(), 0, -depth / 2 - 0.05, 0);
    bot.rotation.x = PI / 2;
    if (opts.port) {
      const hole = add(g, new T.CircleGeometry(r * 0.2, 32), std(0x050505, 0.9, 0, { key: 'port' }), r * 0.4, -depth / 2 - 0.08, -r * 0.3);
      hole.rotation.x = PI / 2;
    }
    // hoops
    const hoop = opts.woodHoops ? shellMat : MAT.chrome();
    const hr = opts.woodHoops ? 0.45 : 0.22;
    torus(g, r + 0.1, hr, hoop, 0, depth / 2 - 0.05, 0);
    torus(g, r + 0.1, hr, hoop, 0, -depth / 2 + 0.05, 0);
    if (opts.woodHoops) {
      torus(g, r + 0.1, 0.5, hoop, 0, depth / 2 - 0.6, 0);
      torus(g, r + 0.1, 0.5, hoop, 0, -depth / 2 + 0.6, 0);
    }
    // tube lugs
    const n = opts.lugs || (dia <= 13 ? 6 : dia <= 16 ? 8 : 10);
    const chrome = MAT.chrome();
    const lugLen = Math.max(depth - (opts.woodHoops ? 3 : 1.6), depth * 0.6);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * PI * 2;
      const x = Math.cos(a) * (r + 0.35), z = Math.sin(a) * (r + 0.35);
      const tube = add(g, new T.CylinderGeometry(0.2, 0.2, lugLen, 8), chrome, x, 0, z);
      [lugLen / 2, -lugLen / 2].forEach((y) => box(g, 0.6, 0.5, 0.6, chrome, Math.cos(a) * (r + 0.3), y * 0.92, Math.sin(a) * (r + 0.3)));
    }
    if (opts.snare) box(g, 0.8, 2, 0.9, chrome, 0, 0, r + 0.6);
    return g;
  }

  function tripod(g, x, z, h, spread = 10, mat = MAT.chrome(), double = true) {
    const hub = Math.min(h * 0.5, 9);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + PI / 2;
      const fx = x + Math.cos(a) * spread, fz = z + Math.sin(a) * spread;
      rod(g, [fx, 0.4, fz], [x, hub, z], 0.32, mat, 8);
      if (double) rod(g, [fx + Math.sin(a) * 0.5, 0.4, fz - Math.cos(a) * 0.5], [x, hub - 1, z], 0.25, mat, 6);
      rod(g, [x + Math.cos(a) * spread * 0.55, hub * 0.42, z + Math.sin(a) * spread * 0.55], [x, hub * 0.25, z], 0.2, mat, 6);
      sphere(g, 0.55, MAT.rubber(), fx, 0.45, fz, 8);
    }
    cyl(g, 0.48, 0.48, h, mat, x, 0, z, 12);
    cyl(g, 0.7, 0.7, 1.3, MAT.black(), x, hub - 0.6, z, 12);
  }

  function cymbal(R, opts = {}) {
    const g = new T.Group();
    const bell = R * (opts.china ? 0.22 : 0.2);
    const pts = opts.china
      ? [[0.3, 1.1], [bell, 1.0], [bell * 1.1, 0.25], [R * 0.85, 0.1], [R, 0.45], [R, 0.4], [R * 0.85, 0.04], [bell * 1.05, 0.18], [bell * 0.95, 0.95], [0.3, 1.02]]
      : [[0.3, 1.0], [bell, 0.92], [bell * 1.15, 0.38], [R * 0.6, 0.2], [R, 0], [R, -0.06], [R * 0.6, 0.14], [bell * 1.1, 0.32], [bell * 0.95, 0.86], [0.3, 0.94]];
    lathe(g, pts, lathedBronze(), 0, 0, 0, 64);
    return g;
  }

  // Cymbal on a boom stand: stand foot at (fx, fz), cymbal centre at (cx, cy, cz), tilted toward the drummer at (0, 0).
  function cymbalStand(g, fx, fz, cx, cy, cz, R, opts = {}) {
    const chrome = MAT.chrome();
    const tubeTop = Math.min(cy - 6, cy - 2);
    tripod(g, fx, fz, tubeTop, 10);
    if (Math.hypot(cx - fx, cz - fz) > 2) {
      rod(g, [fx, tubeTop, fz], [cx, cy - 2.6, cz], 0.32, chrome, 8);
      box(g, 1, 1.2, 1, MAT.black(), fx, tubeTop, fz);
    }
    rod(g, [cx, cy - 2.6, cz], [cx, cy + 0.6, cz], 0.18, chrome, 6);
    const c = cymbal(R, opts);
    c.position.set(cx, cy - 0.3, cz);
    // tilt toward the drummer
    const a = Math.atan2(-cz, -cx);
    c.rotation.set(0, 0, 0);
    const tilt = opts.tilt ?? 0.32;
    c.rotateOnWorldAxis(new T.Vector3(Math.sin(a), 0, -Math.cos(a)), tilt);
    g.add(c);
    cyl(g, 0.7, 0.7, 0.5, std(0x2a2a2a, 0.8, 0, { key: 'felt' }), cx, cy + 0.6, cz, 10);
  }

  function hihat(g, x, z, h) {
    const chrome = MAT.chrome();
    tripod(g, x, z, h - 1, 10);
    rod(g, [x, h - 1, z], [x, h + 4, z], 0.15, chrome, 6);
    const bot = cymbal(7);
    bot.position.set(x, h - 0.4, z);
    bot.rotation.x = PI; // bottom cymbal upside down
    bot.position.y = h + 0.6;
    g.add(bot);
    const top = cymbal(7);
    top.position.set(x, h + 0.9, z);
    g.add(top);
    cyl(g, 0.6, 0.6, 1.4, chrome, x, h + 2, z, 10);
    // pedal footboard toward the drummer
    const fp = boxB(g, 3.2, 0.6, 10, std(0x1a1a1a, 0.4, 0.6), x, 1.2, z - 9);
    fp.rotation.x = -0.12;
    rod(g, [x, 1.5, z - 4], [x, 4, z], 0.3, chrome);
  }

  function kickPedal(g, x, z) {
    const fp = boxB(g, 3.4, 0.6, 9, std(0x1a1a1a, 0.4, 0.6), x, 1.2, z - 5);
    fp.rotation.x = -0.14;
    boxB(g, 6, 7, 1, MAT.chrome(), x, 0.4, z + 0.4);
    rod(g, [x, 6.5, z + 0.5], [x, 11, z + 1.5], 0.15, MAT.chrome());
    sphere(g, 1.1, std(0x222222, 0.8), x, 11, z + 1.7, 12);
  }

  function throne(g, x, z, h = 22) {
    tripod(g, x, z, h - 2.4, 10, MAT.chrome(), true);
    const seat = cyl(g, 7.2, 6.6, 2.6, std(0x141414, 0.7, 0, { key: 'seat' }), x, h - 2.6, z, 32);
    sphere(g, 7, std(0x141414, 0.7, 0, { key: 'seat' }), x, h - 4.8, z, 24).scale.y = 0.25;
  }

  function snare(g, x, z, h, finish) {
    const chrome = MAT.chrome();
    tripod(g, x, z, h - 6, 9);
    // basket arms
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2;
      rod(g, [x, h - 6.2, z], [x + Math.cos(a) * 6.5, h - 4.4, z + Math.sin(a) * 6.5], 0.22, chrome, 6);
    }
    const d = drum(14, 5.5, finish, { lugs: 10, snare: true, lugsShort: true });
    d.position.set(x, h - 2.75, z);
    d.rotation.x = -0.08;
    g.add(d);
  }

  // Lay out a kit with the drummer's throne at the origin, facing +z (the audience).
  function kit(g, o) {
    const f = o.finish || 'black';
    const toms = o.toms ?? 2;
    const jazz = !!o.jazz;
    const kd = jazz ? 18 : 22, kl = jazz ? 14 : 18;
    const chrome = MAT.chrome();
    throne(g, 0, 0);
    // kick, front head facing the audience
    const kz = 19 + kl / 2;
    const k = drum(kd, kl, f, { woodHoops: true, resoMat: reso(o.reso || 0x111111), port: !jazz });
    k.rotation.x = PI / 2;
    k.position.set(0, kd / 2 + 1, kz);
    g.add(k);
    // spurs
    [-1, 1].forEach((sx) => rod(g, [sx * kd * 0.42, kd * 0.38, kz + kl * 0.2], [sx * (kd * 0.62), 0.3, kz + kl * 0.35], 0.3, chrome, 8));
    kickPedal(g, 0, 19);
    if (o.double) kickPedal(g, -5.5, 19);
    snare(g, 9, 11, 25, f);
    hihat(g, 20, 9, 37);
    // rack toms on a mount on the kick
    const rack = toms === 1 ? [[2.5, 12, 8]] : toms === 2 ? [[5.5, 12, 8], [-6.5, 13, 9]] : [[8, 10, 7], [-1, 12, 8], [-10, 13, 9]];
    const mountY = kd + 1;
    rod(g, [0, mountY - 0.5, kz - 1], [0, mountY + 3, kz - 1], 0.4, chrome, 8);
    rack.forEach(([x, dia, dep], i) => {
      const t = drum(dia, dep, f);
      const z = kz - 5 - (Math.abs(x) > 8 ? 1 : 0);
      t.position.set(x, mountY + 2 + dep / 2 + (dia === 10 ? 1 : 0), z);
      t.rotation.set(-0.4, 0, x > 0 ? -0.18 : 0.18);
      g.add(t);
      rod(g, [0, mountY + 3, kz - 1], [x * 0.75, mountY + 3.5, z + 1], 0.3, chrome, 8);
    });
    // floor toms on legs
    const floors = toms >= 3 ? [[-18, 14, 14, 13], [-26, 16, 16, 28]] : toms === 0 ? [] : [[-18, 16, 16, 13]];
    floors.forEach(([x, dia, dep, z]) => {
      const t = drum(dia, dep, f);
      const top = 21;
      t.position.set(x, top - dep / 2, z);
      g.add(t);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + 0.6;
        const ax = x + Math.cos(a) * (dia / 2 + 0.9), az = z + Math.sin(a) * (dia / 2 + 0.9);
        rod(g, [ax, top - 3, az], [x + Math.cos(a) * (dia / 2 + 3.5), 0.3, z + Math.sin(a) * (dia / 2 + 3.5)], 0.3, chrome, 8);
      }
    });
    // cymbals
    if (!jazz) cymbalStand(g, 24, 26, 17, 52, 30, 9); // crash over the hats
    else cymbalStand(g, 22, 24, 16, 46, 26, 9);
    cymbalStand(g, -27, 34, -21, 45, 27, 10.5, { tilt: 0.2 }); // ride
    if (toms >= 2) cymbalStand(g, -12, 42, -8, 57, 37, 9); // second crash
    if (toms >= 3) cymbalStand(g, 28, 40, 23, 50, 38, 9, { china: true, tilt: 0.15 });
  }

  // Kit model: layout fitted into the item's footprint.
  S.define('drumkit', {
    build(g, o, w, h, d) {
      const inner = new T.Group();
      kit(inner, o);
      if (o.lefty) inner.scale.x = -1;
      // natural layout spans about x -38..+38, z -10..+48
      const W0 = 76 + (o.toms >= 3 ? 8 : 0), D0 = 60;
      const s = Math.min(w / W0, d / D0);
      inner.scale.multiplyScalar(s);
      if (o.lefty) inner.scale.x = -s;
      inner.position.z = -19 * s;
      g.add(inner);
    },
  });

  // Single pieces
  S.define('drum', {
    build(g, o, w, h, d) {
      const dia = Math.min(w, d) - 1;
      const dep = o.depth || Math.min(dia, 14);
      if (o.kind === 'snare') return snare(g, 0, 0, h, o.finish || 'black');
      const t = drum(dia, dep, o.finish || 'black');
      t.position.y = h - dep / 2;
      g.add(t);
      if (h - dep > 2) {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * PI * 2 + 0.6;
          rod(g, [Math.cos(a) * (dia / 2 + 0.9), h - 3, Math.sin(a) * (dia / 2 + 0.9)], [Math.cos(a) * (dia / 2 + 2.5), 0.3, Math.sin(a) * (dia / 2 + 2.5)], 0.3, MAT.chrome(), 8);
        }
      }
    },
  });
  S.define('kick', {
    build(g, o, w, h, d) {
      const k = drum(h - 1, d - 4, o.finish || 'black', { woodHoops: true, resoMat: reso(0x111111), port: true });
      k.rotation.x = PI / 2;
      k.position.set(0, (h - 1) / 2 + 1, 0);
      g.add(k);
      kickPedal(g, 0, -d / 2 + 2);
    },
  });
  S.define('cymbal', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2;
      if (o.hihat) return hihat(g, 0, 2, h - 2);
      cymbalStand(g, 0, 0, 0, h, 0, R, { tilt: 0.15, china: o.china });
    },
  });
  S.define('throne', { build: (g, o, w, h) => throne(g, 0, 0, h) });

  S.drumParts = { drum, tripod, cymbal, cymbalStand, finishMat, throne };
})();
