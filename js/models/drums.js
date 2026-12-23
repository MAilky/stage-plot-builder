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
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, lathe, canvasTex, M, photoTex } = S.util;
  const PI = Math.PI;

  function finishMat(f) {
    return M('wrap|' + f, () => {
      if (f === 'oyster') return new T.MeshPhysicalMaterial({ map: tex('oyster'), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
      if (f === 'sparkle') return new T.MeshPhysicalMaterial({ map: tex('sparkleRed'), roughness: 0.35, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05 });
      if (f === 'natural') return new T.MeshPhysicalMaterial({ map: tex('maple'), color: 0xffe0b0, roughness: 0.3, clearcoat: 1 });
      if (f === 'white') return new T.MeshPhysicalMaterial({ color: 0xf2efe6, roughness: 0.3, clearcoat: 1 });
      if (f === 'blue') return new T.MeshPhysicalMaterial({ color: 0x1b3f8a, roughness: 0.3, metalness: 0.2, clearcoat: 1 });
      if (f === 'silver') return new T.MeshPhysicalMaterial({ color: 0xc9c9cf, roughness: 0.28, metalness: 0.85, clearcoat: 1, clearcoatRoughness: 0.08 });
      if (f === 'gold') return new T.MeshPhysicalMaterial({ color: 0xd4a84a, roughness: 0.3, metalness: 0.8, clearcoat: 1, clearcoatRoughness: 0.08 });
      if (/^#[0-9a-f]{6}$/i.test(f)) return new T.MeshPhysicalMaterial({ color: new T.Color(f), roughness: 0.28, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.06 });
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
    // hoops: chrome triple-flange on the toms and snare, wooden hoops on the kick
    const chrome = MAT.chrome();
    const wood = !!opts.woodHoops;
    const hoop = wood ? shellMat : chrome;
    [1, -1].forEach((s) => {
      const y = s * (depth / 2);
      if (wood) {
        add(g, new T.CylinderGeometry(r + 0.55, r + 0.55, 1.5, 64, 1, true), hoop, 0, y - s * 0.55, 0).material.side = T.DoubleSide;
        torus(g, r + 0.3, 0.28, hoop, 0, y + s * 0.15, 0);
        torus(g, r + 0.3, 0.28, hoop, 0, y - s * 1.25, 0);
      } else {
        torus(g, r + 0.12, 0.2, hoop, 0, y + s * 0.12, 0);
        const fl = add(g, new T.CylinderGeometry(r + 0.32, r + 0.32, 0.9, 64, 1, true), hoop, 0, y - s * 0.3, 0);
        fl.material.side = T.DoubleSide;
        torus(g, r + 0.32, 0.08, hoop, 0, y - s * 0.75, 0);
      }
    });
    // separate lugs with tension rods to both hoops
    const n = opts.lugs || (dia <= 13 ? 6 : dia <= 16 ? 8 : 10);
    const twin = !opts.snare && depth > 12;
    const lugL = Math.min(2.4, depth * (twin ? 0.16 : 0.32));
    const lugGeo = new T.CapsuleGeometry(0.34, lugL, 6, 16);
    const rodTop = depth / 2 + (wood ? 0.05 : 0.35);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lr = r + 0.32;
      const ys = twin ? [depth * 0.3, -depth * 0.3] : [0];
      ys.forEach((y) => {
        const l = add(g, lugGeo, chrome, ca * lr, y, sa * lr);
        l.rotation.y = -a;
        l.scale.set(0.75, 1, 1);
      });
      const tops = twin ? [[depth * 0.3 + lugL / 2, 1], [-depth * 0.3 - lugL / 2, -1]] : [[lugL / 2, 1], [-lugL / 2, -1]];
      tops.forEach(([ly, s]) => {
        const hy = s * rodTop;
        const rr = r + (wood ? 0.75 : 0.5);
        rod(g, [ca * rr, ly, sa * rr], [ca * rr, hy, sa * rr], 0.09, chrome, 8);
        if (wood) {
          // claw on the hoop and a T-handle rod
          const cl = add(g, new T.BoxGeometry(0.5, 1.0, 0.45), chrome, ca * (r + 0.85), s * (depth / 2 - 0.4), sa * (r + 0.85));
          cl.rotation.y = -a;
          if (s > 0) rod(g, [ca * rr - sa * 0.6, hy + 0.3, sa * rr + ca * 0.6], [ca * rr + sa * 0.6, hy + 0.3, sa * rr - ca * 0.6], 0.1, chrome, 8);
        } else {
          // rod head above the hoop ear
          cyl(g, 0.22, 0.22, 0.32, chrome, ca * rr, s > 0 ? hy : hy - 0.32, sa * rr, 12);
          const ear = add(g, new T.BoxGeometry(0.55, 0.12, 0.7), chrome, ca * (r + 0.45), s * (depth / 2 + 0.2), sa * (r + 0.45));
          ear.rotation.y = -a;
        }
      });
    }
    if (opts.snare) {
      // strainer with its throw-off lever, butt plate opposite
      const st = add(g, new T.CapsuleGeometry(0.4, 1.6, 6, 16), chrome, 0, -depth * 0.1, r + 0.65);
      st.scale.set(1.3, 1, 0.8);
      rod(g, [0, depth * 0.05, r + 0.95], [0.3, depth * 0.42, r + 1.25], 0.12, chrome, 10);
      cyl(g, 0.25, 0.25, 0.3, MAT.black(), 0.3, depth * 0.42, r + 1.25, 16);
      add(g, new T.BoxGeometry(0.9, 1.2, 0.4), chrome, 0, -depth * 0.2, -r - 0.5);
      // wires showing through under the bottom head
      const wires = add(g, new T.PlaneGeometry(r * 0.9, r * 1.6), std(0xbdbdbd, 0.3, 0.9, { key: 'snarewire' }), 0, -depth / 2 - 0.12, 0);
      wires.rotation.x = PI / 2;
    }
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
  // Standard kit layout (Mike, 23 Dec): rack toms across the front on the kick mount, small on the left and
  // getting bigger to the right; floor toms carry on round the drummer's right on the same circle, getting
  // bigger; ride to the right above the floor toms; crashes to the left and front; hi-hat and snare on the left.
  // Limits: 3 rack toms, 2 floor toms, 3 crashes. Ground footprints are checked in the tests.
  const LAYOUT = {
    throne: { x: 0, z: 0, r: 9 },
    kick: { x: 0, z: 28, r: 12 },
    snare: { x: 9, z: 11, r: 4 },
    hihat: { x: 20, z: 9, r: 5 },
    floor: [{ x: -21.5, z: 18, dia: 16, dep: 16 }, { x: -27.9, z: -2.4, dia: 18, dep: 16 }],
    ride: { fx: -33, fz: 28, cx: -22, cy: 45, cz: 21, R: 10.5 },
    crash: [{ fx: 26, fz: 30, cx: 19, cy: 52, cz: 34, R: 9 }, { fx: -24, fz: 52, cx: -19, cy: 57, cz: 46, R: 9 }, { fx: 18, fz: 44, cx: 13, cy: 58, cz: 40, R: 9 }],
    china: { fx: 32, fz: 46, cx: 27, cy: 50, cz: 40, R: 9 },
    splash: { fx: 17, fz: 21, cx: 11, cy: 44, cz: 23, R: 5 },
  };
  SP.drumLayout = LAYOUT;

  function kit(g, o) {
    const f = o.finish || 'black';
    const toms = o.toms ?? 2;
    const jazz = !!o.jazz;
    const kd = jazz ? 18 : 22, kl = jazz ? 14 : 18;
    const chrome = MAT.chrome();
    throne(g, 0, 0);
    // kick, front head facing the audience
    const kz = 19 + kl / 2;
    // front head: plain colour, or the band's logo picture (made by the app)
    const front = o.logo ? std(0xffffff, 0.55, 0, { map: photoTex('skin:' + o.logo), key: 'skin' + o.logo, side: T.DoubleSide }) : reso(o.reso || 0x111111);
    const k = drum(kd, kl, f, { woodHoops: true, resoMat: front, port: !jazz && !o.logo });
    k.rotation.x = -PI / 2; // front (reso) head towards the audience
    k.position.set(0, kd / 2 + 1, kz);
    g.add(k);
    // spurs
    [-1, 1].forEach((sx) => rod(g, [sx * kd * 0.42, kd * 0.38, kz + kl * 0.2], [sx * (kd * 0.62), 0.3, kz + kl * 0.35], 0.3, chrome, 8));
    kickPedal(g, 0, 19);
    if (o.double) kickPedal(g, -5.5, 19);
    snare(g, 9, 11, 25, f);
    hihat(g, 20, 9, 37);
    // What's in the kit. Old items only had o.toms; the kit set-up (Mike, 17 Dec)
    // sets rack toms, floor toms and each cymbal on its own.
    const nRack = o.rack ?? (toms >= 3 ? 3 : toms === 0 ? 0 : toms);
    const nFloor = o.floors ?? (toms >= 3 ? 2 : toms === 0 ? 0 : 1);
    const nCrash = o.crashes ?? (toms >= 2 ? 2 : 1);
    const hasRide = o.ride !== false;
    const hasChina = o.china ?? toms >= 3;
    const hasSplash = !!o.splash;
    // every tom leans toward the drummer, sat on the throne at the origin
    const seat = new T.Vector3(0, 30, 0);
    const up = new T.Vector3(0, 1, 0);
    const aim = (t, lean) => {
      const to = seat.clone().sub(t.position).setY(0).normalize();
      const dir = up.clone().multiplyScalar(1 - lean).add(to.multiplyScalar(lean)).normalize();
      t.quaternion.setFromUnitVectors(up, dir);
    };
    // rack toms on a mount on the kick, small to big from the hi-hat side across to the floor toms
    const RACK = {
      1: [[2.5, 12, 8]],
      2: [[6, 12, 8], [-6, 13, 9]],
      3: [[9, 10, 7], [0, 12, 8], [-9.5, 13, 9]],
    }[Math.max(0, Math.min(3, nRack))] || [];
    const mountY = kd + 1;
    if (RACK.length) rod(g, [0, mountY - 0.5, kz - 1], [0, mountY + 3, kz - 1], 0.4, chrome, 8);
    RACK.forEach(([x, dia, dep]) => {
      const t = drum(dia, dep, f);
      const z = kz - 5 - (Math.abs(x) > 8 ? 1.5 : 0) - (Math.abs(x) > 11 ? 2 : 0);
      t.position.set(x, mountY + 2 + dep / 2 + (dia === 10 ? 1 : 0), z);
      aim(t, 0.45);
      g.add(t);
      rod(g, [0, mountY + 3, kz - 1], [x * 0.75, mountY + 3.5, z + 1], 0.3, chrome, 8);
    });
    // floor toms on legs, to the drummer's right, angled in a little
    const FLOOR = LAYOUT.floor.slice(0, Math.max(0, Math.min(2, nFloor)));
    FLOOR.forEach(({ x, z, dia, dep }) => {
      const t = drum(dia, dep, f);
      const top = 21;
      t.position.set(x, top - dep / 2, z);
      aim(t, 0.12);
      g.add(t);
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * PI * 2 + 0.6;
        const ax = x + Math.cos(a) * (dia / 2 + 0.9), az = z + Math.sin(a) * (dia / 2 + 0.9);
        rod(g, [ax, top - 3, az], [x + Math.cos(a) * (dia / 2 + 3.5), 0.3, z + Math.sin(a) * (dia / 2 + 3.5)], 0.3, chrome, 8);
      }
    });
    // cymbals
    LAYOUT.crash.slice(0, Math.max(0, Math.min(3, nCrash))).forEach((c) => cymbalStand(g, c.fx, c.fz, c.cx, c.cy, c.cz, c.R));
    if (hasRide) { const r = LAYOUT.ride; cymbalStand(g, r.fx, r.fz, r.cx, r.cy, r.cz, r.R, { tilt: 0.2 }); }
    if (hasChina) { const c = LAYOUT.china; cymbalStand(g, c.fx, c.fz, c.cx, c.cy, c.cz, c.R, { china: true, tilt: 0.15 }); }
    if (hasSplash) { const c = LAYOUT.splash; cymbalStand(g, c.fx, c.fz, c.cx, c.cy, c.cz, c.R, { tilt: 0.1 }); }
  }

  // Size of a kit as set up (for a fixed, real-size footprint): x/z span and centre.
  function kitSize(o) {
    const g = new T.Group();
    kit(g, o);
    g.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(g);
    return { w: b.max.x - b.min.x + 2, d: b.max.z - b.min.z + 2, h: b.max.y, cx: (b.max.x + b.min.x) / 2, cz: (b.max.z + b.min.z) / 2 };
  }
  S.kitSize = kitSize;

  // Kit model: layout fitted into the item's footprint.
  S.define('drumkit', {
    build(g, o, w, h, d) {
      const inner = new T.Group();
      kit(inner, o);
      if (o.fixed) {
        // set-up kits are real size: centre the layout in the footprint, no stretching
        const k = kitSize(o);
        inner.position.set(o.lefty ? k.cx : -k.cx, 0, -k.cz);
        if (o.lefty) inner.scale.x = -1;
        g.add(inner);
        return;
      }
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
      if (o.rack) {
        // rack tom on a single tom stand: tripod, post, L-arm and mount, tilted toward the drummer (-z)
        const top = h - dep / 2 - dia * 0.2;
        tripod(g, 0, dia * 0.15, top - 2.5, Math.min(9, Math.max(w, d) / 2 - 0.5));
        const arm = [0, top - 1.5, dia * 0.15];
        rod(g, arm, [0, top, 0], 0.32, MAT.chrome(), 10);
        cyl(g, 0.8, 0.8, 1.2, MAT.black(), 0, top - 2.2, dia * 0.15, 12);
        t.rotation.x = -0.35;
        t.position.set(0, top + dep * 0.2 + 1, 0);
        boxB(t, 1.2, 1.8, 1.4, MAT.chrome(), 0, -dep / 2 + 1, dia / 2 + 0.3);
        g.add(t);
        return;
      }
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
      k.rotation.x = -PI / 2; // front (reso) head towards the audience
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
