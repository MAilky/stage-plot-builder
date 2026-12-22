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
  const { std, MAT, tex, add, box, boxB, rbox, cyl, rod, sphere, torus, lathe, M, canvasTex } = S.util;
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
        // nickel cover plate over the cone: perforated "spider" pattern, plus two small mesh screens on the upper bout
        const plateM = M('resoPlate', () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.9, map: canvasTex('resoPlate', 256, 256, (c, cw) => {
          c.fillStyle = '#d9dbde'; c.fillRect(0, 0, cw, cw);
          const cx = cw / 2;
          c.fillStyle = '#2a2a2a';
          for (let k = 0; k < 9; k++) {
            const a0 = (k / 9) * Math.PI * 2;
            for (let r = 0; r < 5; r++) {
              const rr = 40 + r * 18;
              c.beginPath(); c.ellipse(cx + Math.cos(a0) * rr, cx + Math.sin(a0) * rr, 5, 5, 0, 0, Math.PI * 2); c.fill();
            }
          }
          c.strokeStyle = '#8a8c90'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cx, 120, 0, Math.PI * 2); c.stroke();
          c.fillStyle = '#b9bbbe'; c.beginPath(); c.arc(cx, cx, 26, 0, Math.PI * 2); c.fill();
        }) }));
        const pl = add(g, new T.CircleGeometry(sp.W * 0.3, 40), plateM, 0, sp.B * 0.33, faceZ + 0.35);
        torus(g, sp.W * 0.3, 0.18, MAT.chrome(), 0, sp.B * 0.33, faceZ + 0.35, 0, 40);
        box(g, 2.2, 0.5, 0.4, MAT.chrome(), 0, sp.B * 0.2, faceZ + 0.5); // tailpiece end of the biscuit bridge
        [-1, 1].forEach((sx) => {
          const sc = add(g, new T.CircleGeometry(sp.W * 0.09, 20), std(0x3a3a3a, 0.5, 0.6, { key: 'resoMesh' }), sx * sp.W * 0.2, sp.B * 0.74, faceZ + 0.25);
          torus(g, sp.W * 0.09, 0.1, MAT.chrome(), sx * sp.W * 0.2, sp.B * 0.74, faceZ + 0.25, 0, 20);
        });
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
      const mat = metal ? silver() : kind === 'recorder' || kind === 'kaval' ? std(0xc8955a, 0.45, 0, { key: 'boxwood' }) : kind === 'bassoon' || kind === 'contrabassoon' ? M('bassoonWood', () => new T.MeshPhysicalMaterial({ color: 0x7a2a12, roughness: 0.3, clearcoat: 1 })) : grenadilla();
      const inst = new T.Group();
      const r = Math.max(0.35, Math.min(w, 8) * 0.12);
      const keys = (grp, x, z, y0, y1, n, rr, face = 1) => {
        for (let i = 0; i < n; i++) {
          const y = y0 + ((y1 - y0) * (i + 0.5)) / n;
          torus(grp, rr + 0.04, 0.05, silver(), x, y, z, PI / 2, 16);
          if (i % 2 === 0) cyl(grp, 0.28, 0.28, 0.12, silver(), x, y, z + face * rr, 10).rotation.x = PI / 2;
        }
        rod(grp, [x + rr * 0.7, y0, z + face * rr * 0.75], [x + rr * 0.7, y1, z + face * rr * 0.75], 0.07, silver(), 6);
      };
      if (kind === 'bassoon' || kind === 'contrabassoon') {
        if (kind === 'bassoon') {
          // boot (U-bend) at the bottom, long bass joint + bell, shorter wing joint with the silver bocal
          const rb = 1.05, rw = 0.8;
          const boot = rbox(inst, rb * 2 + rw * 2 + 0.2, L * 0.27, rb * 2.3, 1, mat, 0.1, L * 0.135 + 0.6, 0);
          cyl(inst, rb * 1.15, rb * 1.15, 0.6, MAT.black(), 0.1, 0, 0, 20);
          cyl(inst, rb, rb, L * 0.66, mat, rb, L * 0.27, 0, 24);
          cyl(inst, rb * 1.12, rb * 1.05, L * 0.06, std(0xe8dcc0, 0.4, 0, { key: 'ivoryRing' }), rb, L * 0.93, 0, 24);
          cyl(inst, rw, rw, L * 0.36, mat, -rw, L * 0.27, 0, 24);
          tube(inst, [[-rw, L * 0.63, 0], [-rw, L * 0.66, 0.6], [-rw - 0.5, L * 0.69, 2.8], [-rw - 1.5, L * 0.7, 5.2]], 0.17, silver(), 24);
          cyl(inst, 0.25, 0.12, 1.4, std(0xc9a06a, 0.5), -rw - 1.5, L * 0.7, 5.2, 8).rotation.x = PI / 2;
          keys(inst, rb, 0, L * 0.3, L * 0.85, 8, rb, -1);
          keys(inst, -rw, 0, L * 0.3, L * 0.6, 6, rw, 1);
          for (let i = 0; i < 5; i++) cyl(inst, 0.3, 0.3, 0.12, silver(), 0.1, L * 0.06 + i * L * 0.04, rb * 1.15, 10).rotation.x = PI / 2;
        } else {
          // contrabassoon: four bores folded side by side, metal bell pointing down at the front
          const rr = [1.0, 1.2, 1.4, 1.6], hh = [0.62, 0.78, 0.9, 0.82];
          const xs = [-2.4, -0.4, 1.8, 4.3].map((x) => x * 0.95);
          rr.forEach((r2, i) => cyl(inst, r2, r2, L * hh[i] - L * 0.12, mat, xs[i], L * 0.12, 0, 24));
          for (let i = 0; i < 3; i++) {
            const top = i % 2 === 1;
            const y = top ? Math.min(hh[i], hh[i + 1]) * L : L * 0.12;
            const R = (xs[i + 1] - xs[i]) / 2, cx = (xs[i] + xs[i + 1]) / 2;
            const t = add(inst, new T.TorusGeometry(R, (rr[i] + rr[i + 1]) / 2, 12, 20, PI), i === 1 ? silver() : mat);
            t.position.set(cx, y, 0);
            if (!top) t.rotation.z = PI;
          }
          rbox(inst, xs[3] - xs[0] + 3.6, L * 0.08, 3.6, 0.8, MAT.satin(), (xs[0] + xs[3]) / 2, L * 0.08, 0);
          rod(inst, [(xs[0] + xs[3]) / 2, 0, 0], [(xs[0] + xs[3]) / 2, L * 0.05, 0], 0.3, MAT.chrome());
          bell(inst, rr[3], 4.6, L * 0.11, brass(), xs[3], L * 0.12, 0, [PI, 0, 0]);
          tube(inst, [[xs[0], L * 0.62, 0], [xs[0], L * 0.66, 1], [xs[0] - 1.5, L * 0.72, 3.5], [xs[0] - 2, L * 0.74, 7]], 0.2, silver(), 24);
          keys(inst, xs[1], 0, L * 0.2, L * 0.7, 6, rr[1], 1);
          keys(inst, xs[2], 0, L * 0.2, L * 0.8, 7, rr[2], 1);
        }
      } else if (kind === 'bassclar' || kind === 'contraclar') {
        // black straight body; silver crook at the top, U-bend and upturned silver bell at the bottom
        const rr = kind === 'contraclar' ? 1.2 : 0.85;
        const y0 = L * 0.22, y1 = L * 0.86;
        cyl(inst, rr, rr, y1 - y0, mat, 0, y0, 0, 24);
        keys(inst, 0, 0, y0 + 2, y1 - 2, 12, rr, 1);
        tube(inst, [[0, y1, 0], [0, y1 + L * 0.05, 0], [0.4, y1 + L * 0.09, -1.5], [0.6, y1 + L * 0.1, -3.2]], rr * 0.42, silver(), 24);
        cyl(inst, rr * 0.4, rr * 0.25, 2.6, MAT.black(), 0.6, y1 + L * 0.1, -3.2, 12).rotation.x = -PI / 2.6;
        const ub = add(inst, new T.TorusGeometry(rr * 1.4, rr * 1.05, 14, 20, PI), silver());
        ub.position.set(0, y0, rr * 1.4);
        ub.rotation.set(0, PI / 2, PI);
        bell(inst, rr * 1.05, rr * 3.2, L * 0.2, silver(), 0, y0, rr * 2.8);
        rod(inst, [0, 0, rr * 0.9], [0, y0 - rr, rr * 0.9], 0.18, MAT.chrome());
      } else {
        cyl(inst, r, r, L * 0.88, mat, 0, L * 0.06, 0, 20);
        if (!metal) bell(inst, r, r * (kind === 'english' ? 1.4 : kind === 'recorder' || kind === 'kaval' ? 1.05 : 1.9), L * 0.1, mat, 0, 0, 0, [PI, 0, 0]).position.y = L * 0.1;
        if (kind === 'english' || kind === 'oboe') cyl(inst, 0.15, 0.15, 1.5, std(0xc9a06a, 0.5), 0, L * 0.94, 0, 6);
        else cyl(inst, r * 0.9, r * 0.7, L * 0.06, metal ? silver() : std(0x0b0b0b, 0.3), 0, L * 0.94, 0, 12);
        // silver keys and rings
        for (let i = 0; i < 10; i++) torus(inst, r + 0.05, 0.06, silver(), 0, L * 0.15 + i * L * 0.07, 0, PI / 2, 16);
        for (let i = 0; i < 6; i++) cyl(inst, 0.3, 0.3, 0.15, silver(), 0, L * 0.3 + i * L * 0.08, r, 10).rotation.x = PI / 2;
      }
      const tall = kind === 'bassoon' || kind === 'contrabassoon' || kind === 'bassclar' || kind === 'contraclar';
      if (pose === 'plan') {
        inst.rotation.x = -PI / 2;
        inst.position.set(0, r, d / 2 - (d - L) / 2);
        g.add(inst);
        return;
      }
      if (tall) {
        // big low woodwinds stand on their own spike/stand
        if (kind === 'bassoon') {
          const m = MAT.satin();
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * PI * 2;
            rod(g, [Math.cos(a) * 6, 0.3, Math.sin(a) * 6], [0, 0.3, 0], 0.25, m);
          }
          inst.position.y = 0.4;
        }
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
    // Pedal (concert) harp, seen side-on from the audience: the string plane runs along x.
    // Column (bass end) at +x, soundbox rising diagonally to the treble end at -x, S-curved
    // neck on top, 7 pedals in the base. Real one: 74" tall, 38" column-to-knee, 21" wide.
    build(g, o, w, h, d) {
      const wood = M('harpWood2', () => new T.MeshPhysicalMaterial({ color: 0xffffff, map: tex('maple'), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.2 }));
      const board = std(0xe6cfa0, 0.45, 0, { key: 'harpBoard' });
      const gold = std(0xd6a94a, 0.28, 1, { key: 'gilt' });
      const L = Math.min(w, 40), Hh = Math.min(h, 76), Dz = Math.min(d, 22);
      const xc = L * 0.42, xb = L * 0.3, xt = -L * 0.47; // column, soundbox foot, soundbox top
      const baseH = 4.5, yt = Hh * 0.8;
      // base (plinth) with feet and pedals sticking out on both sides
      const bs = new T.Shape();
      bs.moveTo(-L * 0.05, -Dz * 0.32); bs.lineTo(xc + 3, -Dz * 0.28); bs.quadraticCurveTo(xc + 6, 0, xc + 3, Dz * 0.28); bs.lineTo(-L * 0.05, Dz * 0.32); bs.quadraticCurveTo(-L * 0.12, 0, -L * 0.05, -Dz * 0.32);
      const bg = new T.ExtrudeGeometry(bs, { depth: baseH - 1, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 2, curveSegments: 16 });
      bg.rotateX(-PI / 2);
      add(g, bg, wood).position.y = 0.5;
      [[xc, 1], [-L * 0.03, 1]].forEach(([x]) => [-1, 1].forEach((sz) => cyl(g, 0.9, 1.1, 0.6, gold, x, 0, sz * Dz * 0.24, 12)));
      for (let i = 0; i < 7; i++) {
        const left = i < 3, k = left ? i : i - 3;
        const x = left ? xb - 1 - k * 3.2 : xb - 1 - k * 3.2;
        const z = (left ? -1 : 1) * (Dz * 0.3);
        box(g, 0.8, 0.5, 3.2, MAT.chrome(), x, 1.6 + (i % 2) * 0.9, z + (left ? -1.3 : 1.3));
      }
      // column: fluted gilt shaft with a carved crown
      const colTop = Hh - 6;
      lathe(g, [[2.6, 0], [2.6, 1.2], [1.9, 2.4], [1.7, 4], [1.6, 6]], gold, xc, baseH, 0, 24);
      const shaft = cyl(g, 1.45, 1.6, colTop - baseH - 10, wood, xc, baseH + 6, 0, 24);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2;
        box(g, 0.18, colTop - baseH - 11, 0.18, gold, xc + Math.cos(a) * 1.5, (baseH + 6 + colTop - 4) / 2, Math.sin(a) * 1.5);
      }
      lathe(g, [[1.6, 0], [2.4, 1.5], [2.9, 3.5], [2.6, 5], [3.1, 6.5], [2.2, 8], [0.001, 8.6]], gold, xc, colTop - 4, 0, 24);
      // soundbox: rounded back, wide at the foot, narrow at the top, flat soundboard facing the strings
      const sbLen = Math.hypot(xb - xt, yt - baseH);
      const ang = Math.atan2(yt - baseH, xt - xb); // direction foot -> top
      const sbg = new T.CylinderGeometry(Dz * 0.12, Dz * 0.42, sbLen, 24, 1, false, 0, PI);
      // half-round back on local +x (away from the strings); flat face at local x = 0
      const sb = add(g, sbg, M('harpWoodDS', () => { const c = wood.clone(); c.side = T.DoubleSide; return c; }));
      sb.scale.set(0.8, 1, 1);
      const sbp = add(g, new T.PlaneGeometry(1, 1), board);
      const mid = [(xb + xt) / 2, (baseH + yt) / 2];
      [sb, sbp].forEach((m) => { m.position.set(mid[0], mid[1], 0); m.rotation.z = ang - PI / 2; });
      // soundboard sits on the upper face; plane is a tapered strip
      sbp.geometry = (() => {
        const gg = new T.BufferGeometry();
        const a = Dz * 0.42 * 0.95, b2 = Dz * 0.12 * 0.95, y0 = -sbLen / 2, y1 = sbLen / 2;
        gg.setAttribute('position', new T.Float32BufferAttribute([0, y0, -a, 0, y0, a, 0, y1, b2, 0, y1, -b2], 3));
        gg.setIndex([0, 1, 2, 0, 2, 3]);
        gg.computeVertexNormals();
        return gg;
      })();
      sbp.material = M('harpBoardDS', () => { const c = board.clone(); c.side = T.DoubleSide; return c; });
      // the soundboard line in world space: points on the upper (string) side of the box
      const nx = Math.cos(ang + PI / 2), ny = Math.sin(ang + PI / 2); // normal pointing up/back
      const sbY = (x) => {
        const t = (x - xb) / (xt - xb);
        return baseH + (yt - baseH) * t;
      };
      // neck: S-curve from the column crown down over the middle and up to the knee over the soundbox top
      const yc = colTop - 2.5;
      const neckY = (x) => {
        const u = (x - xt) / (xc - xt); // 0 at knee, 1 at column
        const knee = yt + 6;
        return knee + (yc - knee) * u - 6 * Math.sin(PI * Math.min(1, u * 1.25)) * (u > 0.15 ? 1 : u / 0.15) + 3 * Math.exp(-Math.pow((u - 0.12) / 0.08, 2));
      };
      const ns = new T.Shape(), N = 40, th = 4.5;
      for (let i = 0; i <= N; i++) { const x = xt - 2 + ((xc + 1 - (xt - 2)) * i) / N; i ? ns.lineTo(x, neckY(x) + th / 2) : ns.moveTo(x, neckY(x) + th / 2); }
      for (let i = N; i >= 0; i--) { const x = xt - 2 + ((xc + 1 - (xt - 2)) * i) / N; ns.lineTo(x, neckY(x) - th / 2); }
      const ng = new T.ExtrudeGeometry(ns, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 2 });
      ng.translate(0, 0, -1.1);
      add(g, ng, wood);
      // brass tuning pins and discs along the neck
      for (let i = 0; i < 47; i += 2) {
        const x = xt + 1 + ((xc - 3 - xt - 1) * i) / 46;
        cyl(g, 0.22, 0.22, 0.8, gold, x, neckY(x) - th / 2 - 0.8, 1.4, 6);
      }
      // 47 strings, vertical, soundboard to neck; Cs red, Fs dark blue
      const red = std(0xb01e1e, 0.5, 0, { key: 'harpC' }), blue = std(0x1c2c6a, 0.5, 0, { key: 'harpF' });
      const gut = std(0xeadcbc, 0.5, 0, { key: 'harpStr' }), wire = std(0xb9a78a, 0.3, 0.8, { key: 'harpWire' });
      for (let i = 0; i < 47; i++) {
        const x = xt + 1.5 + ((xb - 2.5 - xt - 1.5) * i) / 46;
        const y0 = sbY(x) + Dz * 0.03 + 0.4, y1 = neckY(x) - th / 2;
        if (y1 - y0 < 2) continue;
        const note = (46 - i) % 7; // counting up from the lowest string at the column end
        const m = i > 38 ? wire : note === 0 ? red : note === 3 ? blue : gut;
        const s = cyl(g, i > 38 ? 0.09 : 0.06, i > 38 ? 0.09 : 0.06, y1 - y0, m, x, y0, 0, 5);
      }
    },
  });

  S.define('accordion', {
    // Piano accordion standing on its end boxes: treble box (+x) with the keyboard down its front
    // edge and a grille on top, bass box (-x) with the button board, black pleated bellows with
    // silver corner guards in between, leather straps. Real 41-key: ~19 x 9 x 18".
    build(g, o, w, h, d) {
      const red = M('accRed', () => new T.MeshPhysicalMaterial({ color: o.color || 0x9a1a1a, roughness: 0.3, clearcoat: 1 }));
      const pearl = M('accPearl', () => new T.MeshPhysicalMaterial({ color: 0xf2ede2, roughness: 0.35, clearcoat: 1 }));
      const hh = Math.max(h, 14), bw = w * 0.3;
      // end boxes
      rbox(g, bw, hh, d, 0.6, red, w / 2 - bw / 2, hh / 2, 0);
      rbox(g, bw * 0.9, hh, d, 0.6, red, -w / 2 + bw * 0.45, hh / 2, 0);
      // treble grille (chrome with dark slots) on the upper face of the treble box
      const gx = w / 2 - (bw - 3.6) / 2 - 0.5, gwid = bw - 4.4;
      boxB(g, gwid, hh * 0.4, 0.3, MAT.chrome(), gx, hh * 0.54, d / 2);
      for (let i = 0; i < 7; i++) box(g, gwid * 0.75, 0.35, 0.1, std(0x111111, 0.8), gx, hh * 0.58 + i * hh * 0.045, d / 2 + 0.32);
      // bellows: zigzag folds
      const bx0 = -w / 2 + bw * 0.9, bx1 = w / 2 - bw;
      const nf = 14;
      const bm = M('bellowsBlk', () => { const m = std(0x161616, 0.75).clone(); m.side = T.DoubleSide; return m; });
      for (let i = 0; i < nf; i++) {
        const x = bx0 + ((bx1 - bx0) * (i + 0.5)) / nf;
        const fw = (bx1 - bx0) / nf;
        [-1, 1].forEach((k) => {
          const p = box(g, fw * 0.62, hh * 0.94, 0.12, bm, x + (k * fw) / 4, hh / 2, d / 2 - 0.4 - (i % 2 ? 0.0 : 0.3));
          p.rotation.y = k * 0.5;
        });
        box(g, fw * 0.62, 0.12, d - 0.8, bm, x, hh * 0.97, 0);
        // silver corner guards
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sy, sz]) => box(g, fw * 0.5, 0.6, 0.6, MAT.chrome(), x, hh / 2 + sy * hh * 0.45, sz * (d / 2 - 0.5)));
      }
      boxB(g, bx1 - bx0, hh * 0.9, d - 1.2, std(0x0a0a0a, 0.9), (bx0 + bx1) / 2, hh * 0.05, 0);
      // keyboard down the front of the treble box, next to the bellows: keys stacked vertically,
      // facing the front; grille beside it
      const kx = w / 2 - bw + 1.6;
      const n = 24, step = (hh * 0.86) / n;
      box(g, 3.2, hh * 0.9, 0.6, red, kx, hh / 2, d / 2 + 0.2);
      for (let i = 0; i < n; i++) {
        box(g, 2.6, step * 0.88, 0.7, pearl, kx, hh * 0.07 + step * (i + 0.5), d / 2 + 0.75);
        if ([0, 1, 3, 4, 5].includes(i % 7)) box(g, 1.5, step * 0.55, 0.5, std(0x0b0b0b, 0.3), kx - 0.55, hh * 0.07 + step * (i + 1), d / 2 + 1.25);
      }
      // bass buttons on the bass box's front edge
      for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) sphere(g, 0.32, pearl, -w / 2 + bw * 0.9 - 0.2 - i * 0.7, hh * 0.15 + j * hh * 0.075 + (i % 2) * 0.35, d / 2 - 1.8 - i * 0.3, 8);
      // straps
      [-1, 1].forEach((sz) => box(g, 0.25, hh * 0.8, 1.4, std(0x2a1a10, 0.8, 0, { key: 'accStrap' }), w / 2 - bw * 0.3, hh * 0.45, sz * 0.5 - d / 2 - 0.3));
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
        const hh = Math.max(0.8, h);
        boxB(g, w, hh * 0.4, d * 0.9, std(0x2a1c12, 0.6, 0, { key: 'harpComb' }), 0, hh * 0.3, 0);
        [0, hh * 0.7].forEach((y) => boxB(g, w * 1.02, hh * 0.3, d, std(0xa7abb0, 0.38, 0.85, { key: 'harmPlate' }), 0, y, 0));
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
  // Lap steel: flat solid body played lying on the lap or a stand; no frets, painted
  // position markers, one pickup, 6 strings. Real ~ 30" x 8", body ~1.4" thick. Lies flat (+z = head).
  S.define('lapsteel', {
    build(g, o, w, h, d) {
      const L = Math.min(d, 33), W = Math.min(w, 8.5);
      const body = std(o.color || 0xe9e2cf, 0.35, 0, { key: 'lapsteelBody' });
      const dark = std(0x111111, 0.4, 0, { key: 'lapsteelDark' });
      const t = 1.4;
      const sh = new T.Shape();
      const bw = W / 2, nw = W * 0.3;
      // body at -z (wide, rounded tail), long narrow neck towards +z
      sh.moveTo(-bw, -L / 2 + 2);
      sh.quadraticCurveTo(-bw, -L / 2, -bw + 2, -L / 2);
      sh.lineTo(bw - 2, -L / 2);
      sh.quadraticCurveTo(bw, -L / 2, bw, -L / 2 + 2);
      sh.lineTo(bw, -L * 0.1);
      sh.quadraticCurveTo(bw, L * 0.02, nw, L * 0.08);
      sh.lineTo(nw, L / 2 - 6);
      sh.lineTo(bw * 0.85, L / 2 - 4.5);
      sh.lineTo(bw * 0.85, L / 2);
      sh.lineTo(-bw * 0.85, L / 2);
      sh.lineTo(-bw * 0.85, L / 2 - 4.5);
      sh.lineTo(-nw, L / 2 - 6);
      sh.lineTo(-nw, L * 0.08);
      sh.quadraticCurveTo(-bw, L * 0.02, -bw, -L * 0.1);
      sh.lineTo(-bw, -L / 2 + 2);
      const geo = new T.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 2, curveSegments: 16 });
      geo.rotateX(PI / 2);
      add(g, geo, body, 0, t + 0.2, 0);
      // fretboard: black plate with painted lines and dots
      const fb = M('lapFb', () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, map: canvasTex('lapFb', 64, 512, (c, cw, ch) => {
        c.fillStyle = '#141414'; c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e9e2cf';
        let y = 0;
        for (let i = 0; i < 24; i++) { y = ch * (1 - Math.pow(2, -i / 12)) * 1.3; if (y > ch) break; c.fillRect(0, ch - y - 1, cw, 2); if ([3, 5, 7, 9, 12, 15, 17, 19, 21].includes(i)) { c.beginPath(); c.arc(cw / 2, ch - y + 10, 4, 0, 7); c.fill(); } }
      }) }));
      const fbm = add(g, new T.PlaneGeometry(nw * 2 - 0.3, L * 0.42), fb, 0, t + 0.42, L * 0.08 + L * 0.21);
      fbm.rotation.x = -PI / 2;
      fbm.rotation.z = PI;
      // pickup, bridge, knobs, head tuners, strings
      box(g, W * 0.6, 0.35, 1.2, dark, 0, t + 0.55, -L * 0.22);
      box(g, W * 0.5, 0.5, 0.9, MAT.chrome(), 0, t + 0.6, -L * 0.36);
      [[-bw * 0.6, -L * 0.42], [bw * 0.6, -L * 0.42]].forEach(([x, z]) => cyl(g, 0.55, 0.55, 0.6, dark, x, t + 0.4, z, 16));
      for (let i = 0; i < 6; i++) {
        const sx = (i - 2.5) * 0.36;
        box(g, 0.04, 0.04, L * 0.78, std(0xcfcfcf, 0.3, 1, { key: 'str' }), sx, t + 0.75, L * 0.02);
        cyl(g, 0.35, 0.35, 0.6, MAT.chrome(), (i < 3 ? -1 : 1) * (bw * 0.85 + 0.4), t - 0.2, L / 2 - 1 - (i % 3) * 1.3, 8).rotation.z = PI / 2;
      }
      if (h > 6) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => rod(g, [sx * W * 0.3, 0, sz * L * 0.3], [sx * W * 0.3, t + 0.2, sz * L * 0.3], 0.3, MAT.satin()));
    },
  });

  // Pedal steel (single or double 10): lacquered body on four legs at ~26", strings along x,
  // changer at the right end, keyhead at the left, pedal bar with pedals hanging to the floor
  // and knee levers under the body. Player sits behind it (-z).
  S.define('pedalsteel', {
    build(g, o, w, h, d) {
      const L = Math.min(w, 40), Dd = Math.min(d, 20) * 0.6;
      const lac = M('psLac', () => new T.MeshPhysicalMaterial({ color: o.color || 0x3a0d10, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }));
      const alu = MAT.brushed ? MAT.brushed() : MAT.chrome();
      const top = h - 3.2;
      // body
      rbox(g, L, 3.2, Dd, 0.5, lac, 0, top + 1.6, 0);
      // two necks with printed fretboards
      const fb = M('psFb', () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, map: canvasTex('psFb', 512, 64, (c, cw, ch) => {
        c.fillStyle = '#101010'; c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 25; i++) { const x = cw * (1 - Math.pow(2, -i / 12)) * 1.25; if (x > cw) break; c.fillStyle = [3, 5, 7, 9, 12, 15, 17, 19].includes(i) ? '#e6c26a' : '#cfcfcf'; c.fillRect(x, 0, 2, ch); }
      }) }));
      [-Dd * 0.22, Dd * 0.22].forEach((z) => {
        const p = add(g, new T.PlaneGeometry(L * 0.62, Dd * 0.34), fb, -L * 0.05, top + 3.25, z);
        p.rotation.x = -PI / 2;
        for (let i = 0; i < 10; i++) box(g, L * 0.86, 0.04, 0.04, std(0xcfcfcf, 0.3, 1, { key: 'str' }), 0, top + 3.5, z - Dd * 0.15 + i * (Dd * 0.3) / 9);
        box(g, 0.5, 0.5, Dd * 0.34, MAT.chrome(), -L * 0.38, top + 3.4, z); // nut
      });
      // changer end (right) and keyhead (left)
      rbox(g, 3, 3.6, Dd, 0.4, alu, L / 2 - 1.5, top + 1.8, 0);
      rbox(g, 4, 3.4, Dd, 0.4, alu, -L / 2 + 2, top + 1.7, 0);
      for (let i = 0; i < 20; i++) cyl(g, 0.3, 0.3, 1, MAT.chrome(), -L / 2 + 0.8 + (i % 2) * 1.6, top + 3.6, -Dd * 0.45 + Math.floor(i / 2) * (Dd * 0.9) / 9, 8);
      // pickups and volume pedal knob
      [-Dd * 0.22, Dd * 0.22].forEach((z) => box(g, 2.4, 0.4, Dd * 0.36, std(0x111111, 0.4), L * 0.33, top + 3.3, z));
      // four legs (chrome tubes with rubber feet)
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        rod(g, [sx * (L / 2 - 2.5), 0.4, sz * Dd * 0.35], [sx * (L / 2 - 2.5), top, sz * Dd * 0.35], 0.45, MAT.chrome(), 12);
        cyl(g, 0.7, 0.7, 0.5, MAT.rubber(), sx * (L / 2 - 2.5), 0, sz * Dd * 0.35, 10);
      });
      // pedal bar between the front legs (player side, -z) with pedals and rods up to the body
      const pz = -Dd * 0.35 - 4;
      rod(g, [-L * 0.32, 2.4, pz], [L * 0.2, 2.4, pz], 0.5, MAT.chrome());
      [-L / 2 + 2.5, L / 2 - 2.5].forEach((x) => rod(g, [x, 5, -Dd * 0.35], [Math.max(-L * 0.32, Math.min(L * 0.2, x)), 2.4, pz], 0.35, MAT.chrome()));
      for (let i = 0; i < 4; i++) {
        const x = -L * 0.26 + i * 3.3;
        const p = box(g, 2.4, 0.6, 6, std(0x161616, 0.5, 0, { key: 'psPedal' }), x, 3, pz - 2);
        p.rotation.x = 0.3;
        rod(g, [x, 3.4, pz + 0.5], [x, top - 0.2, -Dd * 0.1], 0.12, MAT.chrome(), 6);
      }
      // knee levers under the body
      for (let i = 0; i < 4; i++) box(g, 0.5, 3, 0.5, MAT.chrome(), -L * 0.12 + i * 4, top - 1.6, -Dd * 0.45);
    },
  });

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
