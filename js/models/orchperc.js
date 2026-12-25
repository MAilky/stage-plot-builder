/*
 * Orchestral percussion, at real sizes: pedal timpani (copper kettle in a
 * strut frame), concert bass drum in a ring stand, tubular bells, tam-tam on
 * its frame, and the keyboard percussion (vibraphone, marimba, xylophone,
 * glockenspiel). The player stands upstage (-z); low notes are on their left
 * (+x). Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, torus, rbox, M, canvasTex, rng, lathe } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t;

  // a square-section bar from a to b: w across, h tall
  function beam(g, a, b, w, h, mat) {
    const A = V(...a), B = V(...b);
    const m = add(g, new T.BoxGeometry(A.distanceTo(B), h, w), mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
    m.quaternion.setFromUnitVectors(V(1, 0, 0), B.sub(A).normalize());
    return m;
  }
  // a twin-fork castor standing on the floor; returns the height of its stem
  function castor(g, x, z, r, turn = 0) {
    const c = new T.Group();
    c.position.set(x, 0, z);
    c.rotation.y = turn;
    g.add(c);
    add(c, new T.CylinderGeometry(r, r, r * 0.7, 20), MAT.rubber(), 0, r, 0).rotation.z = PI / 2;
    add(c, new T.CylinderGeometry(r * 0.45, r * 0.45, r * 0.76, 16), MAT.alu(), 0, r, 0).rotation.z = PI / 2;
    [-1, 1].forEach((sx) => boxB(c, r * 0.14, r * 1.3, r * 0.6, MAT.chrome(), sx * r * 0.45, r * 0.95, 0));
    cyl(c, r * 0.55, r * 0.55, r * 0.3, MAT.chrome(), 0, r * 2.15, 0, 16);
    return r * 2.45;
  }

  /* ------------------------------------------------------------- timpani */

  const hammered = () =>
    canvasTex('timpHammer', 512, 256, (c, w, h) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, w, h);
      const r = rng(31);
      for (let i = 0; i < 900; i++) {
        const x = r() * w, y = r() * h, s = 5 + r() * 9;
        const gr = c.createRadialGradient(x, y, 0, x, y, s);
        gr.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)');
        gr.addColorStop(1, 'rgba(128,128,128,0)');
        c.fillStyle = gr;
        c.fillRect(x - s, y - s, s * 2, s * 2);
      }
    });
  const copper = () => M('timpCopper', () => new T.MeshPhysicalMaterial({
    color: 0xf2a874, metalness: 0.78, roughness: 0.26, clearcoat: 0.5, clearcoatRoughness: 0.2, bumpMap: hammered(), bumpScale: 0.45, side: T.DoubleSide,
  }));
  const bronzeFrame = () => std(0x3a2b22, 0.38, 0.7, { key: 'timpFrame' });
  const calf = () => std(0xece5d3, 0.55, 0, { key: 'timpHead' });

  // One kettle, head diameter dia, head at height H, centred on (x, z).
  function kettle(g, dia, x, z, H) {
    const R = dia / 2;
    const depth = Math.min(dia * 0.56, H - 12);
    const yb = H - depth;
    const grp = new T.Group();
    grp.position.set(x, 0, z);
    g.add(grp);
    const pts = [[0.01, yb]];
    for (let i = 1; i <= 24; i++) {
      const th = (i / 24) * (PI / 2);
      pts.push([(R + 0.15) * Math.pow(Math.sin(th), 0.8), yb + depth * Math.pow(1 - Math.cos(th), 1.1)]);
    }
    lathe(grp, pts, copper(), 0, 0, 0, 64);
    add(grp, new T.CircleGeometry(R + 0.2, 64), calf(), 0, H + 0.15, 0).rotation.x = -PI / 2;
    torus(grp, R + 0.62, 0.48, bronzeFrame(), 0, H + 0.05, 0);
    torus(grp, R + 0.2, 0.12, MAT.chrome(), 0, H + 0.45, 0);
    // the suspension ring the struts carry
    const ringY = H - 5.2;
    torus(grp, R + 1.0, 0.42, bronzeFrame(), 0, ringY, 0);
    const n = dia >= 29 ? 8 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + PI / n;
      const ca = Math.cos(a), sa = Math.sin(a);
      // lug bracket under the hoop, T-handle over it, tension rod to the ring
      const br = box(grp, 1.7, 4.2, 0.8, bronzeFrame(), ca * (R + 0.62), H - 2.2, sa * (R + 0.62));
      br.rotation.y = PI / 2 - a;
      const hx = ca * (R + 0.9), hz = sa * (R + 0.9);
      cyl(grp, 0.22, 0.22, 1.3, MAT.chrome(), hx, H + 0.2, hz, 8);
      rod(grp, [hx + sa * 1.15, H + 1.5, hz - ca * 1.15], [hx - sa * 1.15, H + 1.5, hz + ca * 1.15], 0.2, MAT.chrome(), 8);
      rod(grp, [ca * (R + 1.05), H - 4.2, sa * (R + 1.05)], [ca * (R + 1.05), ringY, sa * (R + 1.05)], 0.22, MAT.chrome(), 8);
    }
    // base: hub and three legs on castors, struts up to the ring, centre column
    const black = MAT.satin();
    cyl(grp, 2.6, 2.9, 3, black, 0, 3.6, 0, 20);
    cyl(grp, 1.1, 1.1, Math.max(1, yb - 6.6), black, 0, 6.6, 0, 16);
    cyl(grp, 3.6, 3.0, 1.2, bronzeFrame(), 0, yb - 1.1, 0, 24);
    for (const b of [PI / 2, PI / 2 + (PI * 2) / 3, PI / 2 - (PI * 2) / 3]) {
      const cb = Math.cos(b), sb = Math.sin(b);
      const foot = R * 0.93;
      beam(grp, [cb * 2, 5.2, sb * 2], [cb * foot, 4.7, sb * foot], 1.8, 1.4, black);
      castor(grp, cb * foot, sb * foot, 1.7, PI / 2 - b);
      beam(grp, [cb * foot, 5.2, sb * foot], [cb * (R + 1.0), ringY, sb * (R + 1.0)], 1.0, 1.0, black);
    }
    // foot pedal toward the player, its toe up
    const pz = -R * 0.74;
    const pedal = new T.Group();
    pedal.position.set(0, 3.2, pz);
    pedal.rotation.x = -0.28;
    grp.add(pedal);
    rbox(pedal, 5.6, 0.9, 9.5, 0.3, black, 0, 0, 0);
    for (let k = 0; k < 6; k++) boxB(pedal, 4.6, 0.3, 0.5, MAT.rubber(), 0, 0.4, -3.6 + k * 1.4);
    rod(grp, [0, 2.6, pz + 2], [0, 5, -1.5], 0.45, MAT.chrome(), 10);
    // tuning gauge on the player's side of the bowl
    const ga = -PI / 2 + 0.75;
    const gauge = new T.Group();
    gauge.position.set(Math.cos(ga) * (R + 1.1), H - 2.6, Math.sin(ga) * (R + 1.1));
    gauge.rotation.y = PI / 2 - ga;
    grp.add(gauge);
    rbox(gauge, 3, 2.8, 1.3, 0.3, MAT.black(), 0, 0, 0);
    add(gauge, new T.CircleGeometry(1.05, 20), MAT.white(), 0, 0, 0.68);
    rod(gauge, [0, 0, 0.72], [0.6, 0.55, 0.72], 0.08, MAT.black(), 6);
  }

  S.define('timpani', {
    build(g, o, w, h) {
      const n = o.n || 1;
      const H = h - 1.5;
      if (n === 1) return kettle(g, Math.min(32, w - 3.6), 0, 0, H);
      // the biggest on the player's left (+x), curved round them
      const sizes = n === 2 ? [29, 26] : n === 3 ? [32, 29, 26] : [32, 29, 26, 23];
      const span = sizes.reduce((a, b) => a + b + 3.6, 0);
      const k = Math.min(1, w / span);
      let x = (span * k) / 2;
      sizes.forEach((dia) => {
        const cx = x - ((dia + 3.6) * k) / 2;
        const curve = -Math.pow((2 * cx) / (span * k), 2) * 9 + 4.5;
        kettle(g, dia * k, cx, curve, H - (32 - dia) * 0.15);
        x -= (dia + 3.6) * k;
      });
    },
  });

  /* ----------------------------------------------------- concert bass drum */

  const fibre = () =>
    canvasTex('bdHead', 512, 512, (c, w, h) => {
      c.fillStyle = '#e9e4da';
      c.fillRect(0, 0, w, h);
      const r = rng(5);
      for (let i = 0; i < 260; i++) {
        const x = r() * w, y = r() * h, s = 14 + r() * 46;
        const gr = c.createRadialGradient(x, y, 0, x, y, s);
        gr.addColorStop(0, `rgba(150,130,105,${0.05 + r() * 0.12})`);
        gr.addColorStop(1, 'rgba(150,130,105,0)');
        c.fillStyle = gr;
        c.fillRect(x - s, y - s, s * 2, s * 2);
      }
      for (let i = 0; i < 2600; i++) {
        c.fillStyle = `rgba(110,95,80,${r() * 0.18})`;
        c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
      }
    });
  const mahogany = () => M('bdWood', () => new T.MeshPhysicalMaterial({ color: 0x57251a, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.15, side: T.DoubleSide }));

  S.define('concertbd', {
    build(g, o, w, h, d) {
      const D = Math.min(36, d - 9, h - 12), R = D / 2;
      const L = Math.min(18, w - 10);
      const cy = h - R - 4;
      const wood = mahogany(), chrome = MAT.chrome(), frame = bronzeFrame();
      // shell, heads and wooden hoops: the drum's axis runs across (x)
      add(g, new T.CylinderGeometry(R, R, L, 72, 1, true), wood, 0, cy, 0).rotation.z = PI / 2;
      const head = M('bdFibre', () => new T.MeshStandardMaterial({ map: fibre(), roughness: 0.7 }));
      for (const s of [-1, 1]) {
        add(g, new T.CircleGeometry(R - 0.05, 72), head, s * (L / 2 + 0.15), cy, 0).rotation.y = (s * PI) / 2;
        add(g, new T.CylinderGeometry(R + 0.55, R + 0.55, 1.7, 72, 1, true), wood, s * (L / 2 - 0.35), cy, 0).rotation.z = PI / 2;
        for (const e of [0.48, -1.18]) {
          const t = torus(g, R + 0.36, 0.22, wood, s * (L / 2 + e), cy, 0, 0, 72);
          t.rotation.set(0, PI / 2, 0);
        }
        // claw hooks, tension rods and lugs
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * PI * 2 + PI / 12;
          const at = (x, r) => [s * x, cy + Math.sin(a) * r, Math.cos(a) * r];
          const lug = box(g, 2.6, 0.9, 1.2, chrome, ...at(L / 2 - 4.4, R + 0.35));
          lug.rotation.x = -a;
          rod(g, at(L / 2 - 3.4, R + 0.8), at(L / 2 + 0.35, R + 0.85), 0.2, chrome, 8);
          const claw = box(g, 0.7, 0.8, 0.9, chrome, ...at(L / 2 + 0.4, R + 0.5));
          claw.rotation.x = -a;
        }
      }
      // the suspension ring round the middle, with the rubber hangers
      const RR = R + 2.6;
      torus(g, RR, 0.6, frame, 0, cy, 0, 0, 96).rotation.set(0, PI / 2, 0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * PI * 2 + PI / 8;
        const s = i % 2 ? 1 : -1;
        rod(g, [0, cy + Math.sin(a) * RR, Math.cos(a) * RR], [s * (L / 2 - 1), cy + Math.sin(a) * (R + 0.6), Math.cos(a) * (R + 0.6)], 0.28, MAT.rubber(), 8);
      }
      // pivots, uprights and the castor base
      const bz = RR + 1.6, W = w - 3;
      for (const sz of [-1, 1]) {
        add(g, new T.CylinderGeometry(1.3, 1.3, 2.4, 16), chrome, 0, cy, sz * (RR + 0.8)).rotation.x = PI / 2;
        rod(g, [0, cy, sz * (RR + 2)], [0, cy, sz * (RR + 3.2)], 0.35, chrome, 10);
        add(g, new T.CylinderGeometry(0.9, 0.9, 0.7, 12), MAT.black(), 0, cy, sz * (RR + 3.4)).rotation.x = PI / 2;
        beam(g, [0, cy + 0.8, sz * bz], [0, 5.4, sz * bz], 1.2, 1.7, frame);
        beam(g, [-W / 2 + 2, 5.4, sz * bz], [W / 2 - 2, 5.4, sz * bz], 1.4, 1.6, frame);
        beam(g, [0, cy * 0.6, sz * bz], [-W / 2 + 4, 6, sz * bz], 0.8, 0.9, frame);
        beam(g, [0, cy * 0.6, sz * bz], [W / 2 - 4, 6, sz * bz], 0.8, 0.9, frame);
        [-1, 1].forEach((sx) => castor(g, sx * (W / 2 - 1.8), sz * bz, 2, 0));
      }
      [-1, 1].forEach((sx) => beam(g, [sx * (W / 2 - 3.4), 5.4, -bz], [sx * (W / 2 - 3.4), 5.4, bz], 1.4, 1.4, frame));
    },
  });

  /* -------------------------------------------------------- tubular bells */

  S.define('chimes', {
    build(g, o, w, h, d) {
      const brass = std(0xf6d488, 0.26, 0.82, { key: 'chimeBrass' });
      const cast = std(0x4b4d51, 0.42, 0.75, { key: 'chimeCast' });
      const chrome = MAT.chrome();
      const X = w / 2 - 2.4, X0 = w / 2 - 5.6;
      // end posts on splayed cast feet
      for (const sx of [-1, 1]) {
        rod(g, [sx * X, 8, 0], [sx * X, h - 1, 0], 0.85, chrome, 16);
        for (const sz of [-1, 1]) {
          beam(g, [sx * X, 13, sz * 0.6], [sx * X, 5.4, sz * (d / 2 - 2.6)], 2, 1.6, cast);
          castor(g, sx * X, sz * (d / 2 - 2.4), 1.9);
        }
        boxB(g, 2.2, 8, 3, cast, sx * X, 8, 0);
        boxB(g, 2.2, 6, 4.6, cast, sx * X, h - 6, 0.3);
        sphere(g, 1.0, cast, sx * X, h - 0.9, 0.3, 12);
      }
      rod(g, [-X, 9, 0], [X, 9, 0], 0.55, chrome, 12);
      // the two hanging rails: naturals in front of the player, sharps behind and higher
      beam(g, [-X, h - 4.4, -1.4], [X, h - 4.4, -1.4], 0.8, 1.1, cast);
      beam(g, [-X, h - 1.9, 1.9], [X, h - 1.9, 1.9], 0.8, 1.1, cast);
      const n = 11, step = (2 * X0) / (n - 1);
      const len = (t) => h * lerp(0.76, 0.5, t);
      const tube = (x, z, top, l) => {
        cyl(g, 0.72, 0.72, l, brass, x, top - l, z, 20);
        cyl(g, 0.95, 0.95, 1.1, brass, x, top - 0.9, z, 20);
        torus(g, 0.78, 0.12, chrome, x, top - 1.1, z);
      };
      for (let i = 0; i < n; i++) {
        const x = X0 - step * i;
        tube(x, -1.4, h - 3.3, len(i / (n - 1)));
        // sharps after C D F G A (the naturals run from C)
        if (i < n - 1 && [0, 1, 3, 4, 5].includes(i % 7)) tube(x - step / 2, 1.9, h - 0.8, len((i + 0.5) / (n - 1)));
      }
      // damper bars either side of the tubes, worked by the pedal
      const dy = h * 0.47;
      for (const z of [-3, 3.5]) beam(g, [-X, dy, z], [X, dy, z], 1.2, 2.2, cast);
      [-1, 1].forEach((sx) => boxB(g, 2.4, 3.6, 8, cast, sx * X, dy - 1.8, 0.25));
      const pz = -(d / 2 - 3);
      rbox(g, 7.5, 0.9, 3.8, 0.45, MAT.black(), 2, 2.2, pz);
      beam(g, [2, 2.6, pz + 1], [2, 8.6, -0.8], 1, 0.7, cast);
      rod(g, [2, 3, pz + 1.6], [2, dy - 1, -3], 0.3, chrome, 8);
      rod(g, [2, 9, 0], [-X + 1.5, dy - 1.5, 0.3], 0.25, chrome, 8);
    },
  });

  /* -------------------------------------------------------------- tam-tam */

  const tamFace = () =>
    canvasTex('tamtam', 512, 512, (c, w) => {
      const C = w / 2, r = rng(17);
      const disc = (rad, fill) => {
        c.fillStyle = fill;
        c.beginPath();
        c.arc(C, C, rad, 0, PI * 2);
        c.fill();
      };
      disc(C, '#2a2420');
      // hammer marks over the black skin
      for (let i = 0; i < 900; i++) {
        const a = r() * PI * 2, q = Math.sqrt(r()) * C;
        const x = C + Math.cos(a) * q, y = C + Math.sin(a) * q, s = 3 + r() * 9;
        const gr = c.createRadialGradient(x, y, 0, x, y, s);
        gr.addColorStop(0, r() > 0.55 ? 'rgba(140,115,85,0.28)' : 'rgba(0,0,0,0.35)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gr;
        c.fillRect(x - s, y - s, s * 2, s * 2);
      }
      // the polished golden ring with its lathe lines, and the dark centre
      const gold = c.createRadialGradient(C, C, C * 0.24, C, C, C * 0.68);
      gold.addColorStop(0, '#d6b87c');
      gold.addColorStop(0.55, '#f4dca6');
      gold.addColorStop(1, '#c4a066');
      disc(C * 0.68, gold);
      for (let q = C * 0.25; q < C * 0.68; q += 2.5) {
        c.strokeStyle = r() > 0.5 ? 'rgba(255,240,205,0.28)' : 'rgba(90,65,30,0.22)';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(C, C, q, 0, PI * 2);
        c.stroke();
      }
      disc(C * 0.25, '#332b24');
      for (let i = 0; i < 120; i++) {
        const a = r() * PI * 2, q = Math.sqrt(r()) * C * 0.24;
        c.fillStyle = 'rgba(120,100,75,0.2)';
        c.fillRect(C + Math.cos(a) * q, C + Math.sin(a) * q, 3, 3);
      }
    });

  S.define('gong', {
    build(g, o, w, h, d) {
      const R = Math.min((w - 9) / 2, (h - 20) / 2, 18);
      const cy = h - R - 6.5;
      const steel = MAT.satin(), X = R + 3.2;
      for (const sx of [-1, 1]) {
        boxB(g, 1.5, h - 4, 1.5, steel, sx * X, 3.4, 0);
        boxB(g, 1.6, 1.6, d - 3, steel, sx * X, 3, 0);
        [-1, 1].forEach((sz) => castor(g, sx * X, sz * (d / 2 - 2), 1.3));
        cyl(g, 1, 1, 1.2, MAT.black(), sx * X, h * 0.45, 0, 12);
      }
      beam(g, [-X - 1, h - 1.4, 0], [X + 1, h - 1.4, 0], 1.5, 1.5, steel);
      const low = Math.max(6, cy - R - 3.5);
      [low, Math.max(4.2, low - 5.5)].forEach((y) => beam(g, [-X, y, 0], [X, y, 0], 1.2, 1.2, steel));
      [-1, 1].forEach((sx) => boxB(g, 1.1, Math.max(0.5, low - Math.max(4.2, low - 5.5)), 1.1, steel, sx * R * 0.5, Math.max(4.2, low - 5.5), 0));
      // the disc: face slightly domed, edge turned back
      const face = M('tamFace', () => new T.MeshStandardMaterial({ map: tamFace(), metalness: 0.5, roughness: 0.38 }));
      const geo = new T.CircleGeometry(R, 96);
      add(g, geo, face, 0, cy, 0.7);
      add(g, geo, face, 0, cy, -0.3).rotation.y = PI;
      const edge = std(0x241f1b, 0.45, 0.7, { key: 'tamEdge', side: T.DoubleSide });
      add(g, new T.CylinderGeometry(R, R + 0.25, 1.9, 96, 1, true), edge, 0, cy, -0.25).rotation.x = PI / 2;
      torus(g, R, 0.28, edge, 0, cy, 0.7, 0, 96);
      // hung on cords from two hooks
      const rope = std(0xcfc2a2, 0.85, 0, { key: 'tamRope' });
      for (const sx of [-1, 1]) {
        rod(g, [sx * R * 0.5, cy + R * 0.87, 0.2], [sx * R * 0.36, h - 3, 0.2], 0.22, rope, 8);
        torus(g, 0.6, 0.14, MAT.chrome(), sx * R * 0.36, h - 2.6, 0.2, 0, 24);
      }
    },
  });

  /* ------------------------------------------------- keyboard percussion */

  // naturals from the low end; start: the letter of the lowest (C=0 ... B=6)
  const MALLETS = {
    vibes: { start: 3, nat: 22, wLo: 2.0, wHi: 1.65, gap: 0.24, lLo: 14, lHi: 8.2, mid: 1.6, raise: 0.3, over: 0, res: 'gold', rLo: 23, rHi: 4, pow: 1.25, end: 3 },
    marimba: { start: 0, nat: 36, wLo: 3.0, wHi: 1.65, gap: 0.2, lLo: 18.4, lHi: 8.2, mid: 0.2, raise: 1.3, over: 1.3, res: 'black', rLo: 29, rHi: 3, pow: 1.9, end: 3.4 },
    xylo: { start: 3, nat: 26, wLo: 1.8, wHi: 1.5, gap: 0.2, lLo: 14, lHi: 6.2, mid: 0.2, raise: 1.1, over: 0.9, res: 'silver', rLo: 15, rHi: 2.4, pow: 1.4, end: 2.6 },
    glock: { start: 4, nat: 18, wLo: 1.35, wHi: 1.25, gap: 0.18, lLo: 7.4, lHi: 4.2, mid: 0.3, raise: 0.45, over: 0.6, res: null, end: 1.6 },
  };
  const wood = (key, base, dark, light) =>
    M('malletWood|' + key, () => new T.MeshPhysicalMaterial({
      roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2,
      map: canvasTex('mallet' + key, 64, 256, (c, w, h) => {
        c.fillStyle = base;
        c.fillRect(0, 0, w, h);
        const r = rng(key.length * 13);
        for (let i = 0; i < 70; i++) {
          c.strokeStyle = r() > 0.45 ? dark : light;
          c.globalAlpha = 0.25 + r() * 0.4;
          c.lineWidth = 0.6 + r() * 2;
          const x = r() * w;
          c.beginPath();
          c.moveTo(x, 0);
          c.bezierCurveTo(x + r() * 8 - 4, h * 0.33, x + r() * 8 - 4, h * 0.66, x + r() * 6 - 3, h);
          c.stroke();
        }
        c.globalAlpha = 1;
      }),
    }));
  // the grain runs along each bar: the texture is laid on in the top view
  function barGeo(w, len, t) {
    const geo = new T.ExtrudeGeometry(barShape(w - 0.12, len - 0.12), { depth: t - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 6 });
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / len + 0.5);
    geo.rotateX(-PI / 2);
    geo.translate(0, -(t - 0.12) / 2, 0);
    return geo;
  }
  function barShape(w, l) {
    const s = new T.Shape(), r = Math.min(w, l) * 0.16;
    s.moveTo(-w / 2 + r, -l / 2);
    s.lineTo(w / 2 - r, -l / 2);
    s.quadraticCurveTo(w / 2, -l / 2, w / 2, -l / 2 + r);
    s.lineTo(w / 2, l / 2 - r);
    s.quadraticCurveTo(w / 2, l / 2, w / 2 - r, l / 2);
    s.lineTo(-w / 2 + r, l / 2);
    s.quadraticCurveTo(-w / 2, l / 2, -w / 2, l / 2 - r);
    s.lineTo(-w / 2, -l / 2 + r);
    s.quadraticCurveTo(-w / 2, -l / 2, -w / 2 + r, -l / 2);
    return s;
  }

  function mallet(g, kind, w, h, d) {
    const k = MALLETS[kind];
    const barMat =
      kind === 'vibes' ? std(0xf4d794, 0.32, 0.72, { key: 'vibeGold' })
      : kind === 'glock' ? std(0xf7f9fb, 0.24, 0.7, { key: 'glockSteel' })
      : kind === 'marimba' ? wood('rosewood', '#83331f', '#46140a', '#b25636')
      : wood('padauk', '#a5451f', '#6a2410', '#cf6a34');
    const resMat =
      k.res === 'gold' ? std(0xeac266, 0.3, 0.75, { key: 'resGold' })
      : k.res === 'silver' ? std(0xd7d9dc, 0.3, 0.9, { key: 'resSilver' })
      : std(0x18181a, 0.32, 0.55, { key: 'resBlack' });
    const hole = std(0x070707, 0.9, 0, { key: 'resHole' });
    const thick = kind === 'glock' ? 0.45 : 0.85;
    const barY = h - thick / 2 - (kind === 'glock' ? 0.2 : k.raise + 0.2);
    // fit the naturals between the end rails
    const usable = w - 2 * k.end - 1;
    const widths = [...Array(k.nat)].map((_, i) => lerp(k.wLo, k.wHi, i / (k.nat - 1)));
    const fit = (usable - k.nat * k.gap) / widths.reduce((a, b) => a + b, 0);
    // bar lengths shrink if the footprint is shallow
    const lk = Math.min(1, (d - 3.2) / (k.lLo * 1.96 + k.mid));
    const L = (t) => lerp(k.lLo, k.lHi, t) * lk;
    const nats = [], sharps = [];
    let x = usable / 2;
    for (let i = 0; i < k.nat; i++) {
      const t = i / (k.nat - 1), bw = widths[i] * fit, len = L(t);
      nats.push({ x: x - bw / 2, w: bw, len, z: -(k.mid / 2 + len / 2), y: barY, t });
      x -= bw + k.gap;
      if (i < k.nat - 1 && [0, 1, 3, 4, 5].includes((k.start + i) % 7)) {
        const t2 = (i + 0.5) / (k.nat - 1), l2 = L(t2) * 0.94;
        sharps.push({ x: x + k.gap / 2, w: bw * 0.9, len: l2, z: k.mid / 2 + l2 / 2 - k.over, y: barY + k.raise, t: t2 });
      }
    }
    const geos = new Map();
    const geoFor = (bw, len) => {
      const key = bw.toFixed(2) + 'x' + len.toFixed(2);
      if (!geos.has(key)) geos.set(key, barGeo(bw, len, thick));
      return geos.get(key);
    };
    const pin = MAT.chrome();
    for (const b of [...nats, ...sharps]) {
      add(g, geoFor(b.w, b.len), barMat, b.x, b.y, b.z);
      [-0.28, 0.28].forEach((f) => cyl(g, 0.13, 0.13, 0.12, pin, b.x, b.y + thick / 2, b.z + f * b.len, 8));
      if (!k.res) continue;
      const len = Math.min(k.rHi + (k.rLo - k.rHi) * Math.pow(1 - b.t, k.pow), barY - 6.5);
      const rr = Math.min(b.w * 0.45, 1.5), top = barY - 1.5;
      cyl(g, rr, rr, len, resMat, b.x, top - len, b.z, 16);
      add(g, new T.CircleGeometry(rr * 0.82, 16), hole, b.x, top + 0.02, b.z).rotation.x = -PI / 2;
      cyl(g, rr * 1.04, rr * 1.04, 0.3, resMat, b.x, top - len, b.z, 16);
    }
    // the cords and support rails the bars sit on
    const railMat = std(0x161616, 0.6, 0.2, { key: 'malletRail' });
    for (const row of [nats, sharps]) {
      const a = row[0], z = row[row.length - 1];
      for (const f of [-0.28, 0.28]) beam(g, [a.x + a.w / 2, a.y - thick / 2 - 0.3, a.z + f * a.len], [z.x - z.w / 2, z.y - thick / 2 - 0.3, z.z + f * z.len], 0.35, 0.45, railMat);
    }
    // outer edge of each row at the two ends
    const e = (b, s) => b.z + (s * b.len) / 2;
    const xLo = w / 2 - k.end / 2, xHi = -w / 2 + k.end / 2;
    const zn = [e(nats[0], -1) - 0.9, e(nats[nats.length - 1], -1) - 0.9];
    const zs = [e(sharps[0], 1) + 0.9, e(sharps[sharps.length - 1], 1) + 0.9];
    return { barY, xLo, xHi, zn, zs, nats, sharps, thick };
  }

  // end blocks and side rails of a mallet frame
  function frameTop(g, f, end, height, mat, topUp) {
    const { barY, xLo, xHi, zn, zs } = f;
    [[xLo, 0], [xHi, 1]].forEach(([x, i]) => {
      const z0 = zn[i] - 0.5, z1 = zs[i] + 0.5;
      rbox(g, end - 0.2, height, z1 - z0, 0.5, mat, x, barY + topUp - height / 2, (z0 + z1) / 2);
    });
    const y = barY - 1.9;
    beam(g, [xLo, y, zn[0]], [xHi, y, zn[1]], 0.9, 2.4, mat);
    beam(g, [xLo, y, zs[0]], [xHi, y, zs[1]], 0.9, 2.4, mat);
  }

  S.define('vibes', {
    build(g, o, w, h, d) {
      const f = mallet(g, 'vibes', w, h, d);
      const black = std(0x131314, 0.42, 0.2, { key: 'vibeFrame' });
      frameTop(g, f, 3, 4.4, black, 0.5);
      // damper felt between the rows, motor box at the high end
      beam(g, [f.xLo - 2, f.barY - 0.85, 0], [f.xHi + 2, f.barY - 0.85, 0], 1.1, 0.6, std(0x6a1f18, 0.95, 0, { key: 'vibeFelt' }));
      boxB(g, 2.2, 3, 7, MAT.black(), f.xHi - 0.2, f.barY - 7.4, f.zs[1] - 3.6);
      // upright posts on a foot at each end, casters, a low stretcher and the pedal
      [[f.xLo, 0], [f.xHi, 1]].forEach(([x, i]) => {
        const z0 = f.zn[i] + 1.5, z1 = f.zs[i] - 1.5;
        [z0, z1].forEach((z) => boxB(g, 1.3, f.barY - 9, 1.3, black, x, 5, z));
        beam(g, [x, 5.6, z0 - 1.8], [x, 5.6, z1 + 1.8], 1.5, 1.5, black);
        [z0 - 1.6, z1 + 1.6].forEach((z) => castor(g, x, z, 2));
        beam(g, [x, f.barY - 9, z0], [x, f.barY - 9, z1], 1, 1, black);
      });
      beam(g, [f.xLo, 9, 0.5], [f.xHi, 9, 0.5], 1.4, 1.4, black);
      rod(g, [0, 1.8, f.zn[0] * 0.5], [0, f.barY - 1.4, 0], 0.35, MAT.chrome(), 10);
      beam(g, [0, 1.6, f.zn[0] * 0.5 + 0.6], [0, 9, 0.5], 0.9, 0.9, black);
      rbox(g, 13, 0.9, 2.4, 0.4, black, 0, 1.4, f.zn[0] * 0.5 - 1.4);
      boxB(g, 1.4, 0.8, 5, black, 0, 1, f.zn[0] * 0.5 + 0.2);
    },
  });

  // splayed leg pairs on casters with a stretcher and braces (marimba, xylophone)
  function aFrames(g, f, d, mat, r) {
    const top = f.barY - 4;
    [[f.xLo, 0, -1], [f.xHi, 1, 1]].forEach(([x, i, inward]) => {
      const depth = Math.min(d / 2 - 1.6, (f.zs[i] - f.zn[i]) / 2 - 0.6);
      const zc = (f.zs[i] + f.zn[i]) / 2;
      [-1, 1].forEach((s) => {
        beam(g, [x, top, zc + s * 1.6], [x, r * 2.45 + 0.8, zc + s * depth], 1.5, 1.2, mat);
        castor(g, x, zc + s * depth, r);
      });
      beam(g, [x, r * 2.45 + 1, zc - depth], [x, r * 2.45 + 1, zc + depth], 1.2, 1.4, mat);
      boxB(g, 1.6, 6, 3.6, mat, x, top - 3, zc);
      beam(g, [x, 10.2, zc], [x + inward * 11, top - 1, zc], 0.7, 0.7, mat);
    });
    const zc0 = (f.zs[0] + f.zn[0]) / 2, zc1 = (f.zs[1] + f.zn[1]) / 2;
    beam(g, [f.xLo, 10, zc0], [f.xHi, 10, zc1], 1.3, 1.6, mat);
  }

  S.define('marimba', {
    build(g, o, w, h, d) {
      const kind = o.xylo || (o.oct && o.oct < 4) ? 'xylo' : 'marimba';
      const f = mallet(g, kind, w, h, d);
      const dark = kind === 'xylo' ? std(0x17171a, 0.45, 0.3, { key: 'xyloFrame' }) : std(0x25252a, 0.45, 0.4, { key: 'mbaFrame' });
      frameTop(g, f, MALLETS[kind].end, kind === 'xylo' ? 4 : 4.6, dark, 0.3);
      aFrames(g, f, d, dark, kind === 'xylo' ? 1.8 : 2.1);
    },
  });

  S.define('glock', {
    build(g, o, w, h, d) {
      const f = mallet(g, 'glock', w, h, d);
      // an open black case with metal corners and catches, on a folding stand
      const shell = std(0x141416, 0.75, 0.05, { key: 'glockCase' });
      const lining = std(0x0b0b0d, 0.95, 0, { key: 'glockLining' });
      const top = f.barY - 0.5, base = top - 3;
      boxB(g, w, 0.7, d, shell, 0, base, 0);
      boxB(g, w - 1.2, 0.15, d - 1.2, lining, 0, base + 0.7, 0);
      [-1, 1].forEach((s) => {
        boxB(g, w, 3, 0.7, shell, 0, base, s * (d / 2 - 0.35));
        boxB(g, 0.7, 3, d - 1.4, shell, s * (w / 2 - 0.35), base, 0);
        [-1, 1].forEach((t) => sphere(g, 0.55, MAT.alu(), s * (w / 2 - 0.3), top - 0.2, t * (d / 2 - 0.3), 10));
        box(g, 1.8, 1.3, 0.25, MAT.chrome(), s * w * 0.24, base + 2, -d / 2 - 0.1);
      });
      const m = MAT.satin();
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - 4);
        rod(g, [x, 1.8, -d / 2 + 1], [x, base, d / 2 - 3], 0.6, m, 12);
        rod(g, [x, 1.8, d / 2 - 1], [x, base, -d / 2 + 3], 0.6, m, 12);
        beam(g, [x, 1.8, -d / 2 - 0.5], [x, 1.8, d / 2 + 0.5], 1.1, 1.1, m);
        [-1, 1].forEach((s) => cyl(g, 0.9, 1, 1.3, MAT.rubber(), x, 0, s * (d / 2 + 0.1), 12));
      });
      rod(g, [-w / 2 + 4, base * 0.5, 0], [w / 2 - 4, base * 0.5, 0], 0.45, m, 10);
    },
  });

  S.mallets = MALLETS;
})();
