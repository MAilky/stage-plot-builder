/*
 * Orchestral and folk instruments: the violin family, plucked folk strings,
 * brass, saxophones, woodwinds, harp, accordion, bagpipes and small items.
 * Typical sizes: violin 590 mm long (body 356), viola 660-700 (body 400),
 * cello 1220 (body 760), double bass 1800-1900 (body 1110); concert harp
 * 1850 mm tall; trumpet 480 mm; tenor trombone 1150 mm (slide closed);
 * tuba ~900 mm tall; alto sax ~650 mm, tenor ~800, baritone ~1100.
 * In 3D the bigger instruments stand on their stands or endpins, the small
 * ones sit on a peg or lie on a stand; in the plan they lie face up.
 * Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, lathe, M, canvasTex } = S.util;
  const PI = Math.PI;

  const varnish = (c = 0x8a3c12, k = 'violin') => M('varn|' + k, () => new T.MeshPhysicalMaterial({ color: c, map: tex('maple'), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }));
  const ebonyM = () => std(0x0c0a08, 0.4, 0, { key: 'fbEbony' });
  const brass = () => M('brassLacq', () => new T.MeshStandardMaterial({ color: 0xd9a940, roughness: 0.22, metalness: 1 }));
  const silver = () => std(0xd8dadc, 0.15, 1, { key: 'silverPlate' });
  const grenadilla = () => std(0x141210, 0.35, 0.05, { key: 'grenadilla' });

  // Lay an instrument flat (plan) or stand it up (3D). The instrument group is built
  // along +y (bottom at y=0) with its face toward +z.
  function place(g, inst, pose, d, lean = 0.12, flatY = 1.5) {
    if (pose === 'plan') {
      inst.rotation.x = -PI / 2;
      inst.position.set(0, flatY, d / 2);
    } else {
      inst.rotation.x = -lean;
    }
    g.add(inst);
  }

  /* ---------------------------------------------- body outlines (2D) */

  // Violin-family outline: upper bout, C-bout waist, lower bout. W = lower bout width, L = body length.
  function fiddleShape(W, L) {
    // traced in fractions of half the lower-bout width (x) and of the body length (y), right side from the tail up;
    // the four corners are kept sharp, as on a real violin
    const lower = [[0.55, 0.02], [0.88, 0.1], [1.0, 0.24], [0.97, 0.33], [0.86, 0.4]];
    const cBout = [[0.7, 0.42], [0.62, 0.48], [0.62, 0.54], [0.69, 0.6], [0.8, 0.625]];
    const upper = [[0.81, 0.69], [0.79, 0.79], [0.67, 0.9], [0.4, 0.98], [0, 1]];
    const P = (pts, sx) => pts.map(([x, y]) => new T.Vector2(sx * x * (W / 2), y * L));
    const s = new T.Shape();
    s.moveTo(0, 0);
    s.splineThru(P(lower, 1));
    s.splineThru(P(cBout, 1));
    s.splineThru(P(upper, 1));
    const back = (pts) => pts.slice().reverse();
    s.splineThru(P(back(upper).slice(1).concat([[0.8, 0.625]]), -1));
    s.splineThru(P(back(cBout).slice(1).concat([[0.86, 0.4]]), -1));
    s.splineThru(P(back(lower).slice(1).concat([[0, 0]]), -1));
    return s;
  }
  function pearShape(W, L) {
    const s = new T.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(W * 0.62, 0, W * 0.55, L * 0.7, W * 0.12, L);
    s.lineTo(-W * 0.12, L);
    s.bezierCurveTo(-W * 0.55, L * 0.7, -W * 0.62, 0, 0, 0);
    return s;
  }
  function eightShape(W, L) {
    const s = new T.Shape();
    const u = W * 0.78, c = W * 0.64;
    s.moveTo(0, 0);
    s.bezierCurveTo(W * 0.55, 0, W * 0.52, L * 0.42, c / 2, L * 0.55);
    s.bezierCurveTo(u * 0.55, L * 0.66, u * 0.52, L, 0, L);
    s.bezierCurveTo(-u * 0.52, L, -u * 0.55, L * 0.66, -c / 2, L * 0.55);
    s.bezierCurveTo(-W * 0.52, L * 0.42, -W * 0.55, 0, 0, 0);
    return s;
  }
  function triShape(W, L) {
    const s = new T.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(W / 2, 0);
    s.quadraticCurveTo(W * 0.1, L * 0.5, W * 0.06, L);
    s.lineTo(-W * 0.06, L);
    s.quadraticCurveTo(-W * 0.1, L * 0.5, -W / 2, 0);
    return s;
  }
  function slab(g, shape, t, mat, z = 0) {
    const geo = new T.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: Math.min(0.3, t * 0.2), bevelSize: Math.min(0.3, t * 0.2), bevelSegments: 2, curveSegments: 24 });
    geo.translate(0, 0, -t / 2 + z);
    return add(g, geo, mat);
  }

  /* --------------------------------------------------- violin family */

  const FIDDLE = {
    violin: { L: 23.2, B: 14, W: 8.1, t: 1.6, neck: 5.1 },
    viola: { L: 26.5, B: 16, W: 9.4, t: 1.8, neck: 5.8 },
    cello: { L: 48, B: 30, W: 17.5, t: 5, neck: 11, pin: 8 },
    bass: { L: 73, B: 44, W: 27, t: 8, neck: 18, pin: 8 },
  };
  function fiddle(kind) {
    const sp = FIDDLE[kind];
    const g = new T.Group();
    const y0 = sp.pin || 0;
    const body = slab(g, fiddleShape(sp.W, sp.B), sp.t, varnish(kind === 'bass' ? 0x5a2a10 : 0x8a3c12, kind === 'bass' ? 'bass' : 'violin'));
    body.position.y = y0;
    // f-holes, fingerboard, neck, pegbox and scroll, tailpiece, bridge
    [-1, 1].forEach((sx) => box(g, sp.W * 0.03, sp.B * 0.2, 0.05, std(0x080402, 0.9), sx * sp.W * 0.2, y0 + sp.B * 0.44, sp.t / 2 + 0.3));
    const fbL = sp.L - sp.B - sp.neck * 0.35 + sp.B * 0.35;
    const fb = box(g, sp.W * 0.17, fbL, 0.35, ebonyM(), 0, y0 + sp.B * 0.62 + fbL / 2, sp.t / 2 + 0.6);
    fb.rotation.x = 0.04;
    box(g, sp.W * 0.13, sp.neck, sp.t * 0.35, varnish(), 0, y0 + sp.B + sp.neck / 2, sp.t * 0.1);
    box(g, sp.W * 0.12, sp.neck * 0.55, sp.t * 0.35, varnish(), 0, y0 + sp.L - sp.neck * 0.45, sp.t * 0.1);
    torus(g, sp.W * 0.07, sp.W * 0.035, varnish(), 0, y0 + sp.L - sp.W * 0.05, sp.t * 0.1, 0, 16);
    box(g, sp.W * 0.2, sp.B * 0.25, 0.25, ebonyM(), 0, y0 + sp.B * 0.13, sp.t / 2 + 0.4);
    box(g, sp.W * 0.3, sp.W * 0.12, 0.12, std(0xe2c79a, 0.6), 0, y0 + sp.B * 0.38, sp.t / 2 + 0.6).rotation.x = PI / 2;
    for (let i = 0; i < 4; i++) box(g, 0.04, sp.L - sp.B * 0.25, 0.04, std(0xcfcfcf, 0.3, 1, { key: 'str' }), (i - 1.5) * sp.W * 0.035, y0 + sp.B * 0.25 + (sp.L - sp.B * 0.25) / 2, sp.t / 2 + 0.9);
    if (sp.pin) cyl(g, 0.25, 0.15, y0, MAT.chrome(), 0, 0, 0, 8);
    // chin rest on the small ones
    if (!sp.pin) {
      const cr = add(g, new T.CylinderGeometry(sp.W * 0.17, sp.W * 0.19, 0.45, 32), ebonyM(), -sp.W * 0.16, sp.B * 0.08, sp.t / 2 + 0.25);
      cr.rotation.x = PI / 2;
      cr.scale.set(1, 1, 0.62);
    }
    return { g, sp, total: y0 + sp.L };
  }

  S.define('fiddle', {
    build(g, o, w, h, d, pose) {
      const { g: inst, sp, total } = fiddle(o.kind || 'violin');
      const s = (pose === 'plan' ? d : Math.max(h, d)) / total;
      inst.scale.setScalar(Math.min(s, d / total * 1.05));
      if (pose === 'plan') return place(g, inst, pose, d, 0, sp.t / 2 * inst.scale.x + 0.5);
      if (sp.pin) {
        // standing on its endpin, leaning back on a small stand
        inst.rotation.x = -0.18;
        inst.position.z = d * 0.15;
        g.add(inst);
        const m = MAT.satin();
        rod(g, [0, 0.5, -d * 0.2], [0, total * inst.scale.x * 0.45, -d * 0.02], 0.4, m);
        return;
      }
      // small ones on a peg stand, upright
      const m = MAT.satin();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2;
        rod(g, [Math.cos(a) * 5, 0.3, Math.sin(a) * 5], [0, 4, 0], 0.25, m);
      }
      cyl(g, 0.3, 0.3, 10, m, 0, 0, 0, 8);
      inst.position.y = 8;
      g.add(inst);
    },
  });

  /* ----------------------------------------------- plucked folk strings */

  const PLUCK = {
    mandolin: { shape: 'pear', W: 10, B: 13, L: 27, t: 3.5, c: 0x7a3a14, burst: true, heads: 8 },
    ukulele: { shape: 'eight', W: 7, B: 9.5, L: 21, t: 2.5, c: 0xb57a3a, heads: 4 },
    charango: { shape: 'eight', W: 6.5, B: 10.5, L: 26, t: 3, c: 0x8a5424, heads: 10 },
    cuatro: { shape: 'eight', W: 9.5, B: 13.5, L: 30, t: 3, c: 0xb07a3c, heads: 4 },
    tiple: { shape: 'eight', W: 11, B: 15, L: 35, t: 3.5, c: 0xb07a3c, heads: 12 },
    balalaika: { shape: 'tri', W: 17, B: 17, L: 27, t: 3, c: 0xcf9a55, heads: 3 },
    saz: { shape: 'pear', W: 11, B: 15, L: 40, t: 6, c: 0x6e3a18, heads: 7 },
    lute: { shape: 'pear', W: 14, B: 18, L: 30, t: 7, c: 0x9a5a24, heads: 11, bent: true },
    citole: { shape: 'eight', W: 9, B: 12, L: 28, t: 3, c: 0x8a5424, heads: 4 },
    guitarron: { shape: 'eight', W: 24, B: 26, L: 40, t: 10, c: 0x7a4220, heads: 6 },
    tumbi: { shape: 'gourd', W: 5, B: 6, L: 26, t: 5, c: 0xc28a3a, heads: 1 },
    sitar: { shape: 'gourd', W: 14, B: 14, L: 48, t: 12, c: 0x6a3414, heads: 7, gourd2: true },
    banjo: { shape: 'round', W: 13, B: 13, L: 38, t: 3, c: 0x5a2a12, heads: 5 },
    resonator: { shape: 'eight', W: 14, B: 19.5, L: 40, t: 3.5, c: 0x3a1a0a, heads: 6, cone: true },
    abass: { shape: 'eight', W: 17, B: 20.5, L: 45, t: 4.6, c: 0xa96a2c, heads: 4 },
  };
  function plucked(kind) {
    const sp = PLUCK[kind] || PLUCK.mandolin;
    const g = new T.Group();
    const mat = M('pluck|' + kind, () => new T.MeshPhysicalMaterial({ color: sp.c, map: tex('maple'), roughness: 0.3, clearcoat: 1 }));
    const top = M('pluckTop|' + kind, () => new T.MeshPhysicalMaterial({ color: sp.burst ? 0xc8862c : 0xe2bf86, map: tex('maple'), roughness: 0.35, clearcoat: 0.8 }));
    let faceZ = sp.t / 2;
    if (sp.shape === 'round') {
      // banjo pot: rim, head, resonator
      const pot = new T.Group();
      pot.position.y = sp.B / 2;
      pot.rotation.x = PI / 2;
      g.add(pot);
      cyl(pot, sp.W / 2, sp.W / 2, sp.t, mat, 0, -sp.t / 2, 0, 40);
      cyl(pot, sp.W / 2 - 0.3, sp.W / 2 - 0.3, 0.1, std(0xf0ebde, 0.7, 0, { key: 'banjoHead' }), 0, sp.t / 2, 0, 40);
      torus(pot, sp.W / 2, 0.25, MAT.chrome(), 0, sp.t / 2, 0, 0, 40);
      faceZ = sp.t / 2 + 0.1;
    } else if (sp.shape === 'gourd') {
      const s = sphere(g, sp.W / 2, mat, 0, sp.W / 2, 0, 24);
      s.scale.z = 0.8;
      if (sp.gourd2) sphere(g, sp.W * 0.25, mat, 0, sp.L - 4, -1, 16);
      faceZ = sp.W * 0.4;
    } else {
      const shape = { pear: pearShape, eight: eightShape, tri: triShape }[sp.shape](sp.W, sp.B);
      if (sp.bent) {
        // bowl back: half ellipsoid under the top
        const bowl = sphere(g, 1, mat, 0, sp.B * 0.45, -0.2, 24);
        bowl.scale.set(sp.W * 0.48, sp.B * 0.5, sp.t * 0.8);
        slab(g, shape, 0.4, top, 0);
        faceZ = 0.3;
      } else {
        slab(g, shape, sp.t * 0.85, mat, -0.1);
        const tp = slab(g, shape, 0.3, top, sp.t * 0.42);
        tp.scale.set(0.98, 0.99, 1);
      }
      // sound hole or resonator cover
      if (sp.cone) {
        cyl(g, sp.W * 0.3, sp.W * 0.3, 0.3, MAT.chrome(), 0, sp.B * 0.35, faceZ + 0.2, 32).rotation.x = PI / 2;
      } else {
        const hole = add(g, new T.CircleGeometry(sp.W * 0.12, 24), std(0x0b0603, 0.9), 0, sp.B * 0.62, faceZ + 0.05);
        hole.scale.y = sp.shape === 'pear' && kind === 'mandolin' ? 1.4 : 1;
      }
    }
    // neck, fingerboard, head
    const neckL = sp.L - sp.B - 4;
    box(g, sp.shape === 'gourd' ? 2.6 : sp.W * 0.17 + 0.6, neckL, 1, std(0x5a2e12, 0.5, 0, { key: 'neckWood' }), 0, sp.B + neckL / 2 - 0.5, faceZ - 0.3);
    box(g, sp.shape === 'gourd' ? 2.2 : sp.W * 0.16 + 0.4, neckL + sp.B * 0.2, 0.3, ebonyM(), 0, sp.B * 0.85 + (neckL + sp.B * 0.2) / 2 - 0.5, faceZ + 0.3);
    const head = box(g, sp.W * 0.25 + 1, 5, 0.6, std(0x3a1e0c, 0.5), 0, sp.L - 2.5, faceZ - 0.3);
    if (sp.bent) head.rotation.x = -1.2;
    for (let i = 0; i < Math.min(sp.heads, 12); i++) {
      const sx = i % 2 ? 1 : -1;
      cyl(g, 0.25, 0.25, 0.8, MAT.chrome(), sx * (sp.W * 0.125 + 0.6), sp.L - 4.5 + Math.floor(i / 2) * (4 / Math.ceil(sp.heads / 2)), faceZ - 0.3, 8).rotation.z = PI / 2;
    }
    if (kind === 'sitar') for (let i = 0; i < 18; i++) box(g, 3, 0.15, 0.4, MAT.brushed(), 0, sp.B + 2 + i * 1.6, faceZ + 0.5);
    for (let i = 0; i < 4; i++) box(g, 0.04, sp.L - sp.B * 0.3 - 4, 0.04, std(0xcfcfcf, 0.3, 1, { key: 'str' }), (i - 1.5) * 0.35, sp.B * 0.3 + (sp.L - sp.B * 0.3 - 4) / 2, faceZ + 0.6);
    return { g, sp };
  }
  S.define('plucked', {
    build(g, o, w, h, d, pose) {
      const { g: inst, sp } = plucked(o.kind || 'mandolin');
      const s = d / sp.L;
      inst.scale.setScalar(s);
      if (pose === 'plan') return place(g, inst, pose, d, 0, (sp.t / 2) * s + 0.5);
      // on an A-frame stand like the guitars
      inst.rotation.x = -0.24;
      inst.position.set(0, 4.5, 1.5);
      g.add(inst);
      if (S.guitarParts) S.guitarParts.stand(g, Math.min(4.5 + sp.L * s * 0.7, 30), sp.W * s);
    },
  });

  /* ---------------------------------------------------------- brass */

  function tube(g, pts, r, mat, seg = 64) {
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
    return add(g, new T.TubeGeometry(c, seg, r, 10), mat);
  }
  function bell(g, r0, R, L, mat, x, y, z, rot) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push([r0 + (R - r0) * Math.pow(t, 3.2), t * L]);
    }
    const m = lathe(g, pts, mat, x, y, z, 32);
    m.material = M('bellDS|' + mat.uuid, () => {
      const c = mat.clone();
      c.side = T.DoubleSide;
      return c;
    });
    if (rot) m.rotation.set(...rot);
    return m;
  }

  // Brass built lying along z (bell toward +z), in a group stood or laid by the caller
  const BRASS = {
    trumpet(g, L, mat) {
      // Three tube levels as on a real Bb trumpet: bell pipe on top (bow behind the valves),
      // leadpipe from the mouthpiece to the main tuning slide under the bell, and the slide
      // return into the valve block. Valves stand upright with pearl buttons on top.
      const vz = [-L * 0.1, -L * 0.03, L * 0.04];
      bell(g, 0.24, 2.35, L * 0.5, mat, -0.55, 0, L * 0.0, [PI / 2, 0, 0]);
      tube(g, [[-0.55, 0, L * 0.0], [-0.55, 0, -L * 0.2], [-0.5, -0.4, -L * 0.29], [-0.3, -1.6, -L * 0.33], [0, -2.9, -L * 0.29], [0, -3.1, -L * 0.2], [0, -3.1, vz[0]]], 0.24, mat);
      // leadpipe and main tuning slide
      tube(g, [[0.75, -0.9, -L * 0.5], [0.75, -1.05, -L * 0.2], [0.75, -1.3, L * 0.15], [0.75, -1.5, L * 0.3], [0.55, -2.3, L * 0.36], [0.3, -3.6, L * 0.32], [0.2, -3.8, L * 0.2], [0.1, -3.7, vz[2] + 0.6]], 0.22, mat);
      cyl(g, 0.3, 0.42, 1.3, MAT.chrome(), 0.75, -0.88, -L * 0.53, 20).rotation.x = PI / 2; // mouthpiece
      cyl(g, 0.55, 0.3, 0.5, MAT.chrome(), 0.75, -0.88, -L * 0.565, 20).rotation.x = PI / 2; // cup
      // first and third valve slides
      tube(g, [[-0.3, -4.0, vz[0]], [-0.7, -4.6, -L * 0.14], [-0.7, -4.6, -L * 0.24], [-0.3, -4.0, -L * 0.25]], 0.17, mat, 24);
      tube(g, [[0.4, -4.1, vz[2]], [0.8, -4.8, L * 0.08], [0.8, -4.8, L * 0.17], [0.4, -4.2, L * 0.18]], 0.17, mat, 24);
      const nick = silver();
      const pearl = std(0xf2efe6, 0.3, 0, { key: 'pearlKey' });
      vz.forEach((z) => {
        cyl(g, 0.46, 0.46, 3.4, nick, 0, -2.75, z, 24);
        cyl(g, 0.54, 0.54, 0.3, nick, 0, -1.0, z, 24); // top cap
        cyl(g, 0.54, 0.54, 0.4, nick, 0, -4.5, z, 24); // bottom cap
        rod(g, [0, -0.9, z], [0, 0.9, z], 0.09, MAT.chrome(), 10);
        cyl(g, 0.48, 0.48, 0.28, pearl, 0, 1.0, z, 24);
      });
      // finger hook and water key
      tube(g, [[0.75, -1.1, -L * 0.13], [1.15, -0.8, -L * 0.13], [1.15, -0.3, -L * 0.12]], 0.07, mat, 10);
      rod(g, [0.3, -4.0, L * 0.32], [0.3, -4.3, L * 0.24], 0.08, nick, 8);
    },
    trombone(g, L, mat) {
      bell(g, 0.3, 4.3, L * 0.42, mat, 0, 0, L * 0.05, [PI / 2, 0, 0]);
      tube(g, [[0, 0, L * 0.05], [0, 0, -L * 0.25], [0, -2, -L * 0.32], [0, -4, -L * 0.25], [0, -4, L * 0.1]], 0.3, mat);
      // slide: two long tubes and the U-bend at the far end
      [-0.8, 0.8].forEach((dx) => rod(g, [dx, -6.5, -L * 0.3], [dx, -6.5, L * 0.48], 0.32, silver()));
      tube(g, [[-0.8, -6.5, L * 0.48], [0, -6.5, L * 0.52], [0.8, -6.5, L * 0.48]], 0.32, silver(), 8);
      rod(g, [-0.8, -6.5, -L * 0.3], [0, -4, -L * 0.25], 0.25, mat);
    },
    horn(g, L, mat) {
      torus(g, L * 0.32, 0.4, mat, 0, 0, 0, 0, 48);
      torus(g, L * 0.24, 0.35, mat, 0, 0, 0.8, 0, 40);
      bell(g, 0.4, L * 0.3, L * 0.45, mat, L * 0.32, 0, 0, [PI / 2, 0, -0.4]);
      for (let i = 0; i < 4; i++) cyl(g, 0.45, 0.45, 3, silver(), -L * 0.08 + i * 1.1, -1.5, 0, 12);
    },
    tuba(g, L, mat) {
      // vertical body: wide bell up, oval coils below (L = height)
      bell(g, 1, L * 0.24, L * 0.55, mat, 0, L * 0.42, 0);
      tube(g, [[0, L * 0.42, 0], [0, L * 0.1, 0], [-L * 0.1, L * 0.04, 0], [-L * 0.16, L * 0.15, 0], [-L * 0.16, L * 0.6, 0], [-L * 0.1, L * 0.7, -1]], L * 0.04, mat);
      tube(g, [[-L * 0.1, L * 0.35, 0], [-L * 0.25, L * 0.32, 2], [-L * 0.25, L * 0.5, 2], [-L * 0.1, L * 0.5, 0]], L * 0.025, mat);
      for (let i = 0; i < 4; i++) cyl(g, 0.7, 0.7, 6, silver(), L * 0.12, L * 0.3, -2 + i * 1.5, 12);
    },
    // French horn on its stand, real inches: bell (12" mouth) down over a felt cone, the coils
    // standing up above it, four rotary valves with levers and the mouthpipe out to the left.
    horn2(g, mat) {
      bell(g, 0.3, 6, 12, mat, 0, 13.2, 0, [PI, 0, 0]);
      const cx = -3.6, cy = 18.6, R = 5.6;
      [[R, 0, 0.42], [R - 0.75, 0.75, 0.36], [R - 1.5, 1.5, 0.32]].forEach(([r, z, t]) => torus(g, r, t, mat, cx, cy, z, 0, 64));
      // bell tail rising out of the bell into the coil
      tube(g, [[0, 13, 0], [0.3, 14.6, 0.2], [0.6, 16.4, 0.4], [cx + R * 0.82, cy - R * 0.4, 0.2]], 0.42, mat, 24);
      // rotary valve cluster in the middle of the coil, with slide loops above
      const vx = cx - 1.8;
      for (let i = 0; i < 4; i++) {
        const v = cyl(g, 0.7, 0.7, 1.6, silver(), vx + i * 1.3, 0, 0, 20);
        v.rotation.x = PI / 2;
        v.position.set(vx + i * 1.3, cy - 0.6, 1.4);
        box(g, 0.25, 2.4, 0.25, silver(), vx + i * 1.3, cy - 2.2, 2.3);
        if (i < 3) torus(g, 1.1 + i * 0.25, 0.22, mat, vx + i * 1.3 + 0.6, cy + 1.6 + i * 0.3, 1.2, 0, 32);
      }
      // mouthpipe and mouthpiece
      tube(g, [[vx, cy - 0.6, 1.4], [cx - R * 0.7, cy - 2.4, 1.8], [cx - R - 1.5, cy - 4.2, 2], [cx - R - 3, cy - 5, 2.1]], 0.28, mat, 24);
      const mp = cyl(g, 0.28, 0.4, 1.4, MAT.chrome(), 0, 0, 0, 16);
      mp.rotation.z = PI / 2 - 0.45;
      mp.position.set(cx - R - 3.6, cy - 5.3, 2.1);
      // stand: low tripod and the cone up into the bell
      const m = MAT.satin();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 6;
        rod(g, [Math.cos(a) * 7, 0.3, Math.sin(a) * 7], [0, 1.4, 0], 0.25, m);
        sphere(g, 0.35, MAT.rubber(), Math.cos(a) * 7, 0.3, Math.sin(a) * 7);
      }
      lathe(g, [[0.001, 0], [2.4, 0], [1.6, 3], [0.6, 6], [0.001, 6]], std(0x161616, 0.9, 0, { key: 'feltCone' }), 0, 1.4, 0, 24);
    },
    // Upright tuba (or euphonium), real inches for a 36" BBb tuba: bell up, the wide bottom bow
    // resting on the floor, four upright piston valves on the front and an oval coil beside.
    tuba2(g, mat) {
      bell(g, 1.7, 8.5, 16, mat, 0, 20, 0);
      // main bore: down from the bell to the bottom bow and back up the back of the horn
      tube(g, [[0, 20.2, 0], [0, 12, 0], [0.4, 5, 0], [-1.5, 2.2, 0], [-5, 2.4, 0], [-6.8, 5.5, 0], [-7, 12, 0], [-6.6, 17, 0]], 1.65, mat, 64);
      // valve section on the front
      const vz = 3.2, vx = [-4.4, -3, -1.6, -0.2];
      vx.forEach((x) => {
        cyl(g, 0.65, 0.65, 6.5, silver(), x, 13, vz, 20);
        cyl(g, 0.75, 0.75, 0.6, silver(), x, 19.4, vz, 20);
        cyl(g, 0.6, 0.6, 0.35, std(0xf2efe6, 0.3, 0, { key: 'pearlKey' }), x, 20.6, vz, 20);
        rod(g, [x, 19.9, vz], [x, 20.6, vz], 0.12, MAT.chrome(), 8);
        cyl(g, 0.75, 0.75, 0.6, silver(), x, 12.5, vz, 20);
      });
      tube(g, [[-6.6, 17, 0], [-6, 18.5, 1.8], [-4.4, 18, vz]], 1.0, mat, 16);
      tube(g, [[-0.2, 13, vz], [0.8, 12, 2.2], [0.6, 14, 0.8]], 1.0, mat, 16);
      // oval coil and valve slides beside the valves
      tube(g, [[-4.4, 14, vz], [-8.4, 15, 2.6], [-9.2, 21, 2.4], [-7, 25.5, 2], [-4.2, 24, 2.4], [-3, 20.2, vz]], 0.75, mat, 48);
      [[-3, 10.5, 4.5], [-1.6, 9.8, 5], [-0.2, 10.4, 4.6]].forEach(([x, y, z]) => tube(g, [[x, 12.6, vz], [x + 0.2, y, z], [x - 0.6, y - 0.4, z - 0.4], [x - 0.8, 12.6, vz - 0.5]], 0.45, mat, 20));
      // leadpipe up to the mouthpiece at the top left
      tube(g, [[-4.4, 19.6, vz], [-6.5, 24, 3.6], [-8.5, 28, 4], [-9.2, 30, 4.4]], 0.4, mat, 24);
      const mp = cyl(g, 0.4, 0.6, 1.8, MAT.chrome(), 0, 0, 0, 16);
      mp.rotation.z = 0.5;
      mp.position.set(-9.6, 30.6, 4.4);
      // rubber pads on the bottom bow
      [-1.5, -5].forEach((x) => sphere(g, 0.7, MAT.rubber(), x, 0.7, 0, 12));
    },
    // soprano: straight, a cone from the mouthpiece down to a small flared bell (L = length, bell at y = 0)
    soprano(g, L, mat) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16; // 0 at the bell rim, 1 at the neck
        const r = t < 0.14 ? 1.75 - (1.75 - 0.75) * Math.pow(t / 0.14, 0.45) : 0.75 - 0.45 * ((t - 0.14) / 0.86);
        pts.push([r, t * L * 0.9]);
      }
      lathe(g, [[0.001, 0], ...pts, [0.001, L * 0.9]], mat, 0, 0, 0, 32);
      // mouthpiece
      lathe(g, [[0.3, 0], [0.36, L * 0.03], [0.28, L * 0.09], [0.001, L * 0.1]], grenadilla(), 0, L * 0.9, 0, 20);
      for (let i = 0; i < 9; i++) {
        const y = L * (0.22 + i * 0.065);
        const r = 0.75 - 0.45 * ((y / (L * 0.9) - 0.14) / 0.86);
        cyl(g, 0.32, 0.32, 0.2, std(0xf2efe6, 0.4, 0, { key: 'pearlKey' }), 0, y, r + 0.1, 16).rotation.x = PI / 2;
        rod(g, [r * 0.7, y - 0.4, r * 0.5], [r * 0.7, y + 0.4, r * 0.5], 0.08, mat, 8);
      }
    },
    sax(g, L, mat) {
      // body tube with crook and an upturned bell (L = height)
      const body = lathe(g, [[0.4, 0], [1.6, L * 0.75]], mat, 0, L * 0.18, 0, 24);
      body.rotation.z = PI;
      body.position.y = L * 0.93;
      tube(g, [[0, L * 0.18, 0], [0, L * 0.05, 0.5], [1.5, 0.6 * 2, 1.5], [3.2, L * 0.08, 1.5]], 1.7, mat, 24);
      bell(g, 1.8, L * 0.12, L * 0.28, mat, 3.4, L * 0.08, 1.5);
      tube(g, [[0, L * 0.93, 0], [0, L * 1.0, -1.5], [0, L * 0.98, -3.5]], 0.45, mat, 12);
      for (let i = 0; i < 8; i++) cyl(g, 0.5, 0.5, 0.25, std(0xf2efe6, 0.4), 0, L * 0.3 + i * L * 0.07, 1.2 + i * 0.05, 12).rotation.x = PI / 2;
    },
  };

  S.define('brass', {
    build(g, o, w, h, d, pose) {
      const kind = o.kind || 'trumpet';
      const mat = o.silver ? silver() : brass();
      const inst = new T.Group();
      if (kind === 'horn' || kind === 'tuba' || kind === 'euph') {
        // real-size models, scaled to fit the item; the same standing model is used in the plan
        const horn = kind === 'horn';
        BRASS[horn ? 'horn2' : 'tuba2'](inst, mat);
        const [rw, rd, rh] = horn ? [19.5, 14, 24.5] : [19, 18, 36.5];
        inst.scale.setScalar(Math.min(w / rw, d / rd, h / rh) * 0.98);
        if (horn) inst.position.x = 3.5 * inst.scale.x;
        else inst.position.x = 0.5 * inst.scale.x;
        g.add(inst);
        return;
      }
      if (kind === 'tuba' || kind === 'sax' || kind === 'euph' || kind === 'soprano') {
        const L = kind === 'sax' || kind === 'soprano' ? Math.max(h, d) : Math.max(h, d) * (kind === 'euph' ? 1 : 1);
        BRASS[kind === 'euph' ? 'tuba' : kind](inst, L * (pose === 'plan' ? 0.95 : 0.95), mat);
        if (pose === 'plan') {
          inst.rotation.x = -PI / 2;
          inst.position.set(0, 3, d / 2 * 0.9);
          inst.scale.setScalar(d / (L * 1.05));
        } else if (kind === 'sax' || kind === 'soprano') {
          // on a sax stand
          const m = MAT.satin();
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * PI * 2;
            rod(g, [Math.cos(a) * w * 0.45, 0.3, Math.sin(a) * w * 0.45], [0, 4, 0], 0.3, m);
          }
          inst.position.y = 1;
        }
        g.add(inst);
        return;
      }
      const L = d;
      BRASS[kind](inst, L, mat);
      if (kind === 'horn') {
        if (pose === 'plan') inst.rotation.x = -PI / 2;
        inst.position.y = pose === 'plan' ? 3 : L * 0.36;
        g.add(inst);
        return;
      }
      if (pose === 'plan') {
        inst.position.y = 4;
        g.add(inst);
        return;
      }
      // on its stand bell-down, as players leave them: the bell sits over a felt-tipped cone
      // on a small tripod (the trombone's slide rests on the floor)
      inst.rotation.x = PI / 2;
      const end = kind === 'trombone' ? L * 0.52 + 0.4 : L * 0.5 + 3.6;
      inst.position.y = end;
      g.add(inst);
      const m = MAT.satin();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 6;
        rod(g, [Math.cos(a) * 5.5, 0.3, Math.sin(a) * 5.5], [0, 1.6, 0], 0.22, m);
        sphere(g, 0.35, MAT.rubber(), Math.cos(a) * 5.5, 0.3, Math.sin(a) * 5.5);
      }
      cyl(g, 0.45, 0.45, 1.2, m, 0, 1.2, 0, 16);
      // peg cone up into the bell
      const cone = kind === 'trombone' ? [[1.9, 0], [1.4, 3], [0.5, 5.5]] : [[1.5, 0], [1.1, 3], [0.35, 6]];
      lathe(g, [[0.001, 0], ...cone, [0.001, cone[2][1]]], std(0x161616, 0.9, 0, { key: 'feltCone' }), 0, 1.8, 0, 24);
    },
  });

  /* -------------------------------------------------------- woodwind */

  S.define('woodwind', {
    build(g, o, w, h, d, pose) {
      const kind = o.kind || 'clarinet';
      const L = Math.max(d, h);
      const metal = kind === 'flute' || kind === 'piccolo';
      const mat = metal ? silver() : kind === 'recorder' || kind === 'kaval' ? std(0xc8955a, 0.45, 0, { key: 'boxwood' }) : kind === 'bassoon' ? M('bassoonWood', () => new T.MeshPhysicalMaterial({ color: 0x7a2a12, roughness: 0.3, clearcoat: 1 })) : grenadilla();
      const inst = new T.Group();
      const r = Math.max(0.35, Math.min(w, 8) * 0.12);
      if (kind === 'bassoon') {
        cyl(inst, r * 1.1, r * 1.1, L, mat, 0, 0, 0, 20);
        cyl(inst, r * 0.8, r * 0.8, L * 0.8, mat, r * 2.1, 0, 0, 20);
        boxB(inst, r * 3.2, r * 2, r * 2.4, mat, r, 0, 0);
        tube(inst, [[r * 2.1, L * 0.78, 0], [r * 2.1, L * 0.9, 1], [r * 1.2, L * 0.95, 3]], 0.25, silver(), 12);
      } else {
        cyl(inst, r, r, L * 0.88, mat, 0, L * 0.06, 0, 20);
        if (!metal) bell(inst, r, r * (kind === 'english' ? 1.4 : kind === 'recorder' || kind === 'kaval' ? 1.05 : 1.9), L * 0.1, mat, 0, 0, 0, [PI, 0, 0]).position.y = L * 0.1;
        if (kind === 'english' || kind === 'oboe') cyl(inst, 0.15, 0.15, 1.5, std(0xc9a06a, 0.5), 0, L * 0.94, 0, 6);
        else cyl(inst, r * 0.9, r * 0.7, L * 0.06, metal ? silver() : std(0x0b0b0b, 0.3), 0, L * 0.94, 0, 12);
        // silver keys and rings
        for (let i = 0; i < 10; i++) torus(inst, r + 0.05, 0.06, silver(), 0, L * 0.15 + i * L * 0.07, 0, PI / 2, 16);
        for (let i = 0; i < 6; i++) cyl(inst, 0.3, 0.3, 0.15, silver(), 0, L * 0.3 + i * L * 0.08, r, 10).rotation.x = PI / 2;
      }
      if (pose === 'plan') {
        inst.rotation.x = -PI / 2;
        inst.position.set(0, r, d / 2 - (d - L) / 2);
        if (kind === 'bassoon') inst.rotation.z = 0;
        g.add(inst);
        return;
      }
      // on a peg stand
      const m = MAT.satin();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2;
        rod(g, [Math.cos(a) * 4.5, 0.3, Math.sin(a) * 4.5], [0, 2.5, 0], 0.22, m);
      }
      inst.position.y = 1.5;
      g.add(inst);
    },
  });

  /* ---------------------------------------------------- harp and co */

  S.define('harp', {
    build(g, o, w, h, d) {
      const wood = M('harpWood', () => new T.MeshPhysicalMaterial({ color: o.color || 0xc89a5a, map: tex('maple'), roughness: 0.3, clearcoat: 1 }));
      const gold = std(0xd9ad50, 0.25, 1, { key: 'gilt' });
      // base; column standing at the front (+z); soundbox leaning back toward the player (-z); curved neck on top
      boxB(g, w * 0.45, 4, d * 0.75, wood, 0, 0, d * 0.05);
      const colZ = d * 0.38, sbTopY = h * 0.8, sbTopZ = -d * 0.45, sbBot = [0, 4, d * 0.12];
      const sb = rod(g, sbBot, [0, sbTopY, sbTopZ], w * 0.11, wood, 16);
      sb.geometry = new T.CylinderGeometry(w * 0.06, w * 0.17, Math.hypot(sbTopY - 4, sbTopZ - sbBot[2]), 16);
      sb.scale.set(1, 1, 0.7);
      rod(g, [0, 4, colZ], [0, h - 3, colZ], 1.3, gold, 16);
      sphere(g, 2.4, gold, 0, h - 2.5, colZ, 16);
      cyl(g, 2.2, 2.6, 3, gold, 0, 3, colZ, 16);
      const neckPts = [[0, h - 4, colZ], [0, h * 0.84, d * 0.12], [0, h * 0.9, -d * 0.15], [0, sbTopY + 1, sbTopZ]];
      tube(g, neckPts, 1.2, wood, 40);
      // strings: from the soundboard up to the neck curve
      const sm = std(0xe8d9b8, 0.5, 0, { key: 'harpStr' });
      const neck = new T.CatmullRomCurve3(neckPts.map((p) => new T.Vector3(...p)));
      for (let i = 0; i < 30; i++) {
        const t = 0.06 + (i / 29) * 0.86;
        const top = neck.getPoint(t);
        const bz = top.z;
        // soundboard point at this z (linear along the soundbox)
        const k = (bz - sbBot[2]) / (sbTopZ - sbBot[2]);
        const by = 4 + (sbTopY - 4) * Math.min(1, Math.max(0, k));
        rod(g, [0, by + 1, bz], [0, top.y - 1, bz], 0.06, i % 7 === 0 ? std(0xb02020, 0.5) : sm, 4);
      }
      for (let i = 0; i < 7; i++) boxB(g, 0.6, 0.3, 2, gold, -2.5 + i * 0.8, 0.8, d * 0.4);
    },
  });

  S.define('accordion', {
    build(g, o, w, h, d) {
      const red = M('accRed', () => new T.MeshPhysicalMaterial({ color: o.color || 0x9a1a1a, roughness: 0.3, clearcoat: 1 }));
      const hh = Math.max(h, 14);
      boxB(g, w * 0.32, hh, d, red, -w * 0.34, 0, 0);
      boxB(g, w * 0.32, hh, d, red, w * 0.34, 0, 0);
      for (let i = 0; i < 9; i++) boxB(g, w * 0.04, hh * 0.96, d * (i % 2 ? 0.9 : 1), std(i % 2 ? 0x111111 : 0xe9e4d6, 0.6, 0, { key: 'bellows' + (i % 2) }), -w * 0.16 + i * w * 0.04, hh * 0.02, 0);
      // piano keys on the right end, buttons on the left
      if (S.pianoParts) {
        const kg = new T.Group();
        kg.rotation.z = PI / 2;
        kg.position.set(w / 2 + 0.2, hh * 0.1, 0);
        g.add(kg);
        S.pianoParts.keyRow(kg, hh * 0.4, hh * 0.8, 0, d / 2, 26, 0, { wl: d * 0.5, bl: d * 0.3 });
      }
      for (let i = 0; i < 24; i++) sphere(g, 0.35, std(0xf2efe6, 0.4), -w / 2 - 0.1, 2 + (i % 8) * (hh - 4) / 7, -d * 0.3 + Math.floor(i / 8) * d * 0.3, 8);
    },
  });

  S.define('bagpipes', {
    build(g, o, w, h, d, pose) {
      const tart = std(o.color || 0x1a3a2a, 0.9, 0, { key: 'tartan' + (o.color || '') });
      const grp = new T.Group();
      g.add(grp);
      const bag = sphere(grp, 1, tart, 0, 5, 0, 20);
      bag.scale.set(w * 0.35, 5, d * 0.22);
      const blk = grenadilla();
      [[-2, 1], [0, 2], [2, 1.4]].forEach(([x, k], i) => {
        rod(grp, [x, 7, -d * 0.1], [x - 1 + i, 7 + d * 0.55 * (i === 1 ? 1 : 0.75), -d * 0.1 - d * 0.35], 0.5, blk);
        cyl(grp, 0.7, 0.7, 1.4, std(0xe9e4d6, 0.4), x - 1 + i, 6.3 + d * 0.55 * (i === 1 ? 1 : 0.75), -d * 0.1 - d * 0.35, 12);
      });
      rod(grp, [0, 4, d * 0.15], [0, 3, d * 0.5], 0.5, blk); // chanter
      rod(grp, [1.5, 6, d * 0.1], [4, 9, d * 0.35], 0.3, blk); // blowpipe
      if (pose === 'plan') grp.rotation.x = -0.6;
    },
  });

  S.define('small', {
    build(g, o, w, h, d) {
      const kind = o.kind || 'harmonica';
      if (kind === 'harmonica') {
        boxB(g, w, Math.max(0.8, h), d, std(0xcfd2d6, 0.2, 1), 0, 0, 0);
        for (let i = 0; i < 10; i++) box(g, w * 0.06, 0.3, 0.1, std(0x0b0b0b, 0.8), -w * 0.4 + i * w * 0.09, 0.4, d / 2 + 0.02);
      } else if (kind === 'ocarina') {
        const s = sphere(g, 1, std(0xb8784a, 0.6, 0, { key: 'clay' }), 0, h / 2 + 0.3, 0, 20);
        s.scale.set(w / 2, h / 2 + 0.3, d / 2);
      } else if (kind === 'triangle') {
        const m = MAT.chrome();
        const s = Math.min(w, 8);
        rod(g, [-s / 2, 30, 0], [s / 2, 30, 0], 0.2, m);
        rod(g, [-s / 2, 30, 0], [0, 30 + s * 0.85, 0], 0.2, m);
        rod(g, [s / 2, 30, 0], [0.4, 30 + s * 0.75, 0], 0.2, m);
        S.percParts && S.percParts.percStand(g, 0, 0, 38);
      } else if (kind === 'maracas') {
        [-1, 1].forEach((sx) => {
          const b = sphere(g, 1.6, std(0xc23a1a, 0.5), sx * w * 0.22, 1.6, -d * 0.15, 16);
          b.scale.z = 1.2;
          rod(g, [sx * w * 0.22, 1, 0], [sx * w * 0.25, 0.8, d / 2], 0.35, std(0x7a4a22, 0.5));
        });
      } else if (kind === 'washboard') {
        // wooden frame round a corrugated metal sheet, leaning on a stand
        const fr = std(0xa77a4a, 0.5, 0, { key: 'wbWood' });
        const t = Math.max(d, 1.2);
        const pan = new T.Group();
        pan.rotation.x = -0.15;
        pan.position.z = 0.4;
        g.add(pan);
        [-1, 1].forEach((sx) => boxB(pan, 1.4, h, t, fr, sx * (w / 2 - 0.7), 0, 0));
        boxB(pan, w, 2.2, t, fr, 0, h - 2.2, 0);
        boxB(pan, w, 1.4, t, fr, 0, h * 0.18, 0);
        const met = std(0xc9ccd0, 0.3, 0.9, { key: 'wbMetal' });
        const top = h - 2.4, bot = h * 0.18 + 1.4;
        for (let y = bot + 0.3; y < top; y += 0.6) rod(pan, [-w / 2 + 1.4, y, 0], [w / 2 - 1.4, y, 0], 0.22, met, 12);
      } else if (kind === 'cowbell') {
        const p = S.percParts;
        if (p) p.percStand(g, 0, 0, h - 4);
        const b = lathe(g, [[1.2, 0], [2.4, 5], [0, 5]], std(0x1a1a1a, 0.4, 0.6), 0, h - 6, 0, 4);
        b.rotation.y = PI / 4;
      } else if (kind === 'guira') {
        // Dominican güira: a punched steel cylinder with a handle along it, and its wire-tined scraper
        const R = Math.min(w, h) * 0.38, L = d * 0.72;
        const metal = std(0xd0d3d6, 0.35, 0.9, {
          key: 'guira2',
          map: canvasTex('guiraT', 256, 128, (c, cw, ch) => {
            c.fillStyle = '#b9bdc2';
            c.fillRect(0, 0, cw, ch);
            for (let y = 4; y < ch; y += 8)
              for (let x = (y / 8) % 2 ? 4 : 0; x < cw; x += 8) {
                c.fillStyle = '#6e7378';
                c.beginPath();
                c.arc(x, y, 1.8, 0, PI * 2);
                c.fill();
                c.fillStyle = '#eef0f2';
                c.fillRect(x - 1, y - 2, 1.4, 1.2);
              }
          }),
        });
        const c = add(g, new T.CylinderGeometry(R, R, L, 32, 1, true), M('guiraDS', () => {
          const m2 = metal.clone();
          m2.side = T.DoubleSide;
          return m2;
        }), 0, R + 0.1, -d * 0.1);
        c.rotation.x = PI / 2;
        [-1, 1].forEach((sz) => torus(g, R, 0.12, MAT.chrome(), 0, R + 0.1, -d * 0.1 + sz * L / 2, 0, 32));
        // handle: a strap of steel standing off the side
        tube(g, [[R * 0.9, R * 1.3, -d * 0.1 - L * 0.4], [R * 1.5, R * 1.4, -d * 0.1 - L * 0.2], [R * 1.5, R * 1.4, -d * 0.1 + L * 0.2], [R * 0.9, R * 1.3, -d * 0.1 + L * 0.4]], 0.18, MAT.chrome(), 24);
        // scraper lying alongside: wooden grip with a fan of fine tines
        const sx = -R - 0.9, sz = d * 0.32;
        cyl(g, 0.4, 0.4, 2.4, std(0x5a3418, 0.5, 0, { key: 'guiraGrip' }), sx, -0.8, sz, 12).rotation.x = PI / 2;
        for (let i = 0; i < 7; i++) rod(g, [sx + (i - 3) * 0.12, 0.4, sz - 1.2], [sx + (i - 3) * 0.3, 0.3, sz - 3.4], 0.03, MAT.chrome(), 4);
      }
    },
  });
  const plane = S.util.plane;

  // Cimbalom / hammered dulcimer: trapezoid box on legs, strings across
  S.define('cimbalom', {
    build(g, o, w, h, d) {
      const wood = M('cimbWood', () => new T.MeshPhysicalMaterial({ color: 0x6a3414, map: tex('maple'), roughness: 0.35, clearcoat: 0.8 }));
      const boxH = o.table ? 4 : 7;
      const top = h - boxH;
      const sh = new T.Shape();
      sh.moveTo(-w / 2, -d / 2);
      sh.lineTo(w / 2, -d / 2);
      sh.lineTo(w * 0.32, d / 2);
      sh.lineTo(-w * 0.32, d / 2);
      sh.lineTo(-w / 2, -d / 2);
      const geo = new T.ExtrudeGeometry(sh, { depth: boxH, bevelEnabled: false });
      geo.rotateX(-PI / 2);
      add(g, geo, wood, 0, top, 0).scale.z = -1;
      const lid = new T.ShapeGeometry(sh);
      lid.rotateX(-PI / 2);
      const l = add(g, lid, std(0xc9a46a, 0.5, 0, { key: 'soundboard' }), 0, top + boxH - 0.6, 0);
      l.scale.z = -1;
      for (let i = 0; i < 16; i++) box(g, w * (0.62 + (i / 15) * 0.32) * 0.95, 0.06, 0.06, std(0xd9d9d9, 0.3, 1, { key: 'str' }), 0, top + boxH + 0.1, d / 2 - 1 - i * ((d - 2) / 15));
      if (!o.table) [[-w * 0.4, -d * 0.35], [w * 0.4, -d * 0.35], [-w * 0.25, d * 0.35], [w * 0.25, d * 0.35]].forEach(([x, z]) => cyl(g, 1, 0.8, top, wood, x, 0, z, 10));
      else boxB(g, w * 0.8, top, d * 0.7, std(0x161616, 0.7, 0, { key: 'tableTop' }), 0, 0, 0);
    },
  });

  // Hurdy-gurdy: lute-like body with a crank and keybox
  // Hurdy-gurdy in real inches, lying top up, length along z: head and pegbox at -z,
  // crank at +z. Guitar-shaped body, keybox along the middle, wheel cover by the tail.
  function hurdy(g) {
    const wood = M('hgWood2', () => new T.MeshPhysicalMaterial({ color: 0x8a5424, map: tex('maple'), roughness: 0.35, clearcoat: 0.8 }));
    const spruce = std(0xd9b77a, 0.5, 0, { key: 'hgTop' });
    const dark = std(0x3a1e0c, 0.5, 0, { key: 'hgDark' });
    const s = new T.Shape();
    // outline in x / y (y = along the body, 0 at the tail)
    s.moveTo(0, 0);
    s.bezierCurveTo(3.4, 0, 5.2, 1.6, 5.2, 4.6);
    s.bezierCurveTo(5.2, 7.2, 3.6, 8.2, 3.6, 9.4);
    s.bezierCurveTo(3.6, 10.6, 4.6, 11.6, 4.4, 13.6);
    s.bezierCurveTo(4.2, 15.8, 2.4, 17, 1.3, 17.2);
    s.lineTo(-1.3, 17.2);
    s.bezierCurveTo(-2.4, 17, -4.2, 15.8, -4.4, 13.6);
    s.bezierCurveTo(-4.6, 11.6, -3.6, 10.6, -3.6, 9.4);
    s.bezierCurveTo(-3.6, 8.2, -5.2, 7.2, -5.2, 4.6);
    s.bezierCurveTo(-5.2, 1.6, -3.4, 0, 0, 0);
    const geo = new T.ExtrudeGeometry(s, { depth: 3.6, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 3, curveSegments: 24 });
    geo.rotateX(-PI / 2); // shape y -> -z, extrude -> +y
    add(g, geo, wood, 0, 0.4, 9);
    const top = new T.ShapeGeometry(s, 24);
    top.rotateX(-PI / 2);
    add(g, top, spruce, 0, 4.32, 9);
    // keybox down the middle, on past the body to the pegbox and a carved head
    boxB(g, 2.8, 2.2, 15, wood, 0, 4.3, -4.5);
    for (let i = 0; i < 12; i++) {
      boxB(g, 1.2, 0.5, 0.45, dark, 1.9, 5.2, 1.8 - i * 1.05);
      if ([1, 3, 6, 8, 10].includes(i % 12)) boxB(g, 1.2, 0.5, 0.45, dark, 1.9, 6.0, 1.8 - i * 1.05 - 0.5);
    }
    boxB(g, 2.6, 3, 3.6, wood, 0, 3.8, -13.5);
    [-1, 1].forEach((sx) => [0, 1, 2].forEach((k) => rod(g, [sx * 1.3, 5.2, -12.4 - k * 1.1], [sx * 2.4, 5.4, -12.4 - k * 1.1], 0.2, dark, 8)));
    const head = sphere(g, 1.5, wood, 0, 6.6, -15.2, 20);
    head.scale.set(1, 1.1, 1.2);
    // wheel cover near the tail, strings along the top, tailpiece
    const cov = add(g, new T.CylinderGeometry(2.6, 2.6, 3.4, 24, 1, false, 0, PI), wood, 0, 4.4, 6.2);
    cov.rotation.set(0, 0, PI / 2);
    cov.rotation.order = 'ZYX';
    const str = std(0xd8d8d8, 0.3, 1, { key: 'strings' });
    [-0.9, -0.3, 0.3, 0.9].forEach((x) => rod(g, [x, 4.9, 8.6], [x * 0.6, 6.7, -11.8], 0.04, str, 4));
    [-3.2, 3.2].forEach((x) => rod(g, [x, 4.6, 8.6], [x * 0.5, 4.9, -9], 0.05, str, 4)); // drones
    boxB(g, 4.8, 0.6, 1, dark, 0, 4.4, 8.4);
    [-1, 1].forEach((sx) => add(g, new T.CircleGeometry(0.5, 12), dark, sx * 2.8, 4.34, 0.6).rotation.x = -PI / 2);
    // crank: shaft out of the tail, arm and a turned wooden handle
    rod(g, [0, 3, 9.2], [0, 3, 10.4], 0.22, MAT.chrome(), 10);
    rod(g, [0, 3, 10.4], [2.6, 3.6, 10.4], 0.2, MAT.chrome(), 10);
    cyl(g, 0.45, 0.45, 2.2, dark, 2.6, 3.6, 10.4, 12);
  }
  S.define('hurdygurdy', {
    build(g, o, w, h, d) {
      const inst = new T.Group();
      hurdy(inst);
      inst.scale.setScalar(Math.min(w / 11, d / 27, h / 8.5) * 0.98);
      inst.position.z = 2.6 * inst.scale.x;
      g.add(inst);
    },
  });

  S.orchParts = { fiddle, plucked, tube, bell, BRASS, hurdy };
})();
