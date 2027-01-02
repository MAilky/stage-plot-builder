/*
 * L-Acoustics loudspeakers (Mike, 2 Jan 2027: "they need to look more like the
 * actual speakers that they are representing"). Sizes are from the maker's
 * product pages and the K1 drawing; the shapes are drawn here from their
 * pictures. Nothing of the maker's is shipped, and no logos.
 * Every box faces +z (the audience) with its foot at y = 0.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { mm, std, tex, M, add, box, cyl, rbox, profileX, plane, torus, canvasTex } = S.util;
  const PI = Math.PI;

  // width, height, depth in mm; angle = what one box covers up and down, which
  // sets how much shorter its back is than its front. K1 and K1-SB are
  // rectangular: they hinge on each other at the back and the angle opens at the
  // front (K1 owner's manual; Mike, 2 Jan 2027).
  const BOXES = {
    k1: { w: 1342, h: 438, d: 520, angle: 0 },
    k1sb: { w: 1342, h: 438, d: 520, angle: 0 },
    k2: { w: 1338, h: 354, d: 400, angle: 10 },
    k3: { w: 950, h: 357, d: 403, angle: 10 },
    k3i: { w: 907, h: 357, d: 429, angle: 10 },
    kara: { w: 733, h: 252, d: 500, angle: 10 },
    karaiii: { w: 701, h: 252, d: 403, angle: 10 },
    kiva: { w: 525, h: 202, d: 357, angle: 15 },
    l1: { w: 1500, h: 1005, d: 750, angle: 5 },
    l1d: { w: 1500, h: 1167, d: 750, angle: 40 },
    l2: { w: 850, h: 1197, d: 559, angle: 10 },
    l2d: { w: 850, h: 1252, d: 559, angle: 60 },
    a10f: { w: 581, h: 350, d: 367, angle: 10 },
    a10w: { w: 581, h: 347, d: 367, angle: 30 },
    a15f: { w: 764, h: 427, d: 522, angle: 10 },
    a15w: { w: 764, h: 424, d: 525, angle: 30 },
    a10if: { w: 569, h: 350, d: 367, angle: 10 },
    a10iw: { w: 569, h: 347, d: 366, angle: 30 },
    a15if: { w: 752, h: 427, d: 522, angle: 10 },
    a15iw: { w: 752, h: 424, d: 523, angle: 30 },
    x4i: { w: 116, h: 116, d: 99 },
    '5xt': { w: 165, h: 165, d: 165 },
    x6i: { w: 187, h: 362, d: 170 },
    x8: { w: 250, h: 424, d: 264 },
    x8i: { w: 240, h: 480, d: 217 },
    x12: { w: 430, h: 496, d: 375 },
    syva: { w: 144, h: 1301, d: 209 },
    syvalow: { w: 334, h: 849, d: 350 },
    syvasub: { w: 334, h: 849, d: 350 },
    soka: { w: 99, h: 1065, d: 99 },
    sb6i: { w: 360, h: 532, d: 99 },
    sb10i: { w: 539, h: 169, d: 539 },
    sb15m: { w: 580, h: 429, d: 520 },
    sb18iii: { w: 701, h: 540, d: 728 },
    ks21: { w: 764, h: 571, d: 601 },
    ks21i: { w: 752, h: 569, d: 629 },
    // lying on the floor as wedges
    x12w: { w: 496, h: 375, d: 430 },
    x15w: { w: 580, h: 375, d: 430 },
  };
  const size = (k) => {
    const b = BOXES[k];
    return [mm(b.w), mm(b.h), mm(b.d)];
  };

  /* --------------------------------------------------------------- finishes */

  // the dark grey-brown paint (Mike, 25 Dec: "L-Acoustics brown")
  const body = () => std(0x3a332f, 0.85, 0.05, { key: 'paint' + 0x3a332f, map: tex('tolex') });
  const dark = () => std(0x050505, 0.9, 0, { key: 'subVoid' });
  const lip = () => std(0x46403b, 0.8, 0.1, { key: 'subLip' });
  const rig = () => std(0x161617, 0.45, 0.75, { key: 'laRig' });
  const guide = () => std(0x28272a, 0.62, 0.12, { key: 'laGuide' });
  const bolt = () => std(0x8c8f94, 0.35, 0.85, { key: 'subScrew' });
  const pin = () => std(0x1d5fbf, 0.4, 0.4, { key: 'laPin' });
  // the K1 paint and its raised edges a shade up, so the cabinet and the gaps
  // between cabinets read under stage light (Mike, 2 Jan 2027)
  const k1Paint = () => std(0x4d4540, 0.82, 0.06, { key: 'paintK1', map: tex('tolex') });
  const k1Lip = () => std(0x625953, 0.75, 0.1, { key: 'lipK1' });
  const tag = () => std(0xe8c21a, 0.5, 0, { key: 'subMark' });
  // the fine black steel of the grilles
  const meshCanvas = () =>
    canvasTex('laMesh', 64, 64, (c, cw, ch) => {
      c.fillStyle = '#34353a';
      c.fillRect(0, 0, cw, ch);
      c.fillStyle = '#060607';
      for (let row = 0; row < 8; row++) {
        for (let x = (row % 2) * 4; x < cw + 8; x += 8) {
          c.beginPath();
          c.arc(x, row * 8 + 4, 2.9, 0, PI * 2);
          c.fill();
        }
      }
    });
  const meshMat = (key, rx, ry) =>
    M(key, () => {
      const a = meshCanvas().clone();
      a.wrapS = a.wrapT = T.RepeatWrapping;
      a.repeat.set(rx, ry);
      a.needsUpdate = true;
      return new T.MeshStandardMaterial({ map: a, roughness: 0.5, metalness: 0.35 });
    });
  // for a flat sheet w × h inches, and for a bent one whose map runs in inches
  const flatMesh = (w, h) => meshMat('laMesh' + Math.round(w) + 'x' + Math.round(h), w / 1.5, h / 1.5);
  const bentMesh = () => meshMat('laMeshBent', 1 / 1.5, 1 / 1.5);

  /* ------------------------------------------------------------------ parts */

  // a flat grille with a lip round it, its face at z
  function grille(g, w, h, x, y, z) {
    plane(g, w, h, flatMesh(w, h), x, y, z);
    const m = lip();
    [-1, 1].forEach((k) => {
      box(g, w + 0.3, 0.18, 0.34, m, x, y + k * (h / 2 + 0.07), z - 0.14);
      box(g, 0.18, h + 0.3, 0.34, m, x + k * (w / 2 + 0.07), y, z - 0.14);
    });
  }
  // a thin sheet bent along a front profile: pts are [z, y] from bottom to top
  function bent(g, pts, w, x, mat, thick = 0.2) {
    const back = pts.slice().reverse().map(([z, y]) => [z - thick, y]);
    const m = profileX(g, pts.concat(back), w, mat);
    m.position.x = x;
    return m;
  }
  // a hand hold on a side face: a lip and a dark hollow
  function pocket(g, sx, x, y, z, long, tall) {
    rbox(g, 0.22, tall + 0.6, long + 0.6, 0.09, lip(), x + sx * 0.02, y, z);
    rbox(g, 0.22, tall, long, 0.09, dark(), x + sx * 0.07, y, z);
  }
  // round fixings on a side face
  function fixings(g, sx, x, pts) {
    pts.forEach(([y, z]) => {
      const s = cyl(g, 0.2, 0.2, 0.12, bolt(), 0, 0, 0, 6);
      s.rotation.z = PI / 2;
      s.position.set(x + sx * 0.05, y, z);
    });
  }
  // two half-moon hand holds with a bar between them (Kara, X15)
  function moons(g, sx, x, y, z, r) {
    const ring = cyl(g, r + 0.25, r + 0.25, 0.14, lip(), 0, 0, 0, 28);
    ring.rotation.z = PI / 2;
    ring.position.set(x + sx * 0.03, y, z);
    const hole = cyl(g, r, r, 0.14, dark(), 0, 0, 0, 28);
    hole.rotation.z = PI / 2;
    hole.position.set(x + sx * 0.08, y, z);
    box(g, 0.18, r * 2.2, r * 0.44, body(), x + sx * 0.13, y, z);
  }
  // a solid whose back is a different width and height from its front, both
  // centred on the same line (front at z = zf, back at zb)
  function taper(g, wf, hf, wb, hb, zf, zb, mat) {
    const yb = (hf - hb) / 2;
    const f = [[-wf / 2, 0, zf], [wf / 2, 0, zf], [wf / 2, hf, zf], [-wf / 2, hf, zf]];
    const b = [[-wb / 2, yb, zb], [wb / 2, yb, zb], [wb / 2, yb + hb, zb], [-wb / 2, yb + hb, zb]];
    // corners anticlockwise as seen from outside
    const faces = [
      [f[0], f[1], f[2], f[3]], [b[1], b[0], b[3], b[2]], [f[3], f[2], b[2], b[3]],
      [b[0], b[1], f[1], f[0]], [f[1], b[1], b[2], f[2]], [b[0], f[0], f[3], b[3]],
    ];
    const pos = [], uv = [];
    faces.forEach((q) => {
      [q[0], q[1], q[2], q[0], q[2], q[3]].forEach((p) => {
        pos.push(p[0], p[1], p[2]);
        // the paint's grain, about the same size on every face
        uv.push((p[0] + p[2]) / 10, (p[1] + p[2]) / 10);
      });
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(pos.length), 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    return add(g, geo, mat);
  }
  // rubber feet under a box
  function feet(g, W, D) {
    const m = std(0x0d0d0d, 0.95, 0);
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => box(g, 1.2, 0.4, 1.2, m, sx * (W / 2 - 1.1), -0.18, sz * (D / 2 - 1.2))));
  }
  // the back height of a box from the angle it covers
  const backHeight = (kind, H, D) => H - Math.min(H * 0.45, D * Math.tan(((BOXES[kind].angle || 0) * PI) / 180));

  /* -------------------------------------------- line source boxes: K, Kiva */

  // notch: the width of the wave guide between the two grilles and how deep it
  // sits (mm); ends: what is on the two ends
  const LINE = {
    k1: { notch: 150, deep: 62, ends: 'k1', slots: true },
    k1sb: { ends: 'k1', slots: true },
    k2: { notch: 150, deep: 46, ends: 'k2' },
    k3: { notch: 130, deep: 46, ends: 'k3' },
    k3i: { notch: 130, deep: 46, ends: 'plain' },
    // cab: how deep the cabinet is where the rear rigging arm sticks out behind
    kara: { notch: 130, deep: 44, ends: 'kara', cab: 383 },
    karaiii: { notch: 125, deep: 40, ends: 'plain' },
    kiva: { notch: 96, deep: 30, ends: 'kiva' },
  };

  function lineBox(g, kind, W, H, D) {
    const o = LINE[kind];
    const cab = o.cab ? mm(o.cab) : D, zb = D / 2 - cab;
    const zf = D / 2 - 0.3, back = backHeight(kind, H, cab), y0 = (H - back) / 2;
    const side = (z) => [[z, 0], [z, H], [zb, H - y0], [zb, y0]];
    const shell = o.ends === 'k1' ? k1Paint : body;
    const notch = o.notch ? mm(o.notch) : 0, deep = o.deep ? mm(o.deep) : 0;
    if (notch) {
      const half = (W - notch) / 2;
      [-1, 1].forEach((sx) => { profileX(g, side(zf), half, shell()).position.x = sx * (notch / 2 + half / 2); });
      profileX(g, side(zf - deep), notch, shell());
      // the wave guide: cheeks sloping into the notch and a rounded spine
      [-1, 1].forEach((sx) => {
        const dx = notch * 0.3, len = Math.hypot(dx, deep);
        const cheek = box(g, len, H - 0.3, 0.14, guide(), sx * (notch / 2 - dx / 2), H / 2, zf - deep / 2);
        cheek.rotation.y = -sx * Math.atan2(deep, dx);
      });
      const r = notch * 0.22;
      const spine = add(g, new T.CylinderGeometry(r, r, H - 0.3, 20, 1, false, -PI / 2, PI), guide(), 0, H / 2, zf - deep);
      spine.scale.z = (deep * 0.9) / r;
    } else profileX(g, side(zf), W, shell());
    // the two grilles (one across the whole front without a wave guide), each
    // with its little latch at the bottom
    const panels = notch ? [-1, 1].map((sx) => [sx * (notch / 2 + (W - notch) / 4), (W - notch) / 2 - 1.1]) : [[0, W - 1.6]];
    panels.forEach(([x, w]) => {
      grille(g, w, H - 1.2, x, H / 2, D / 2);
      box(g, 1.5, 0.55, 0.16, rig(), x, 0.8, D / 2 + 0.06);
    });
    lineEnds(g, o.ends, W, H, D, back);
    if (o.slots) {
      // the two long round-ended grooves in the top, the runners under the foot
      // that sit in them when boxes are stacked, and two hand slots on the back
      [-1, 1].forEach((sx) => {
        const x = sx * (W / 2 - mm(295)), r = mm(25), half = mm(205) - r;
        box(g, r * 2, 0.08, half * 2, dark(), x, H + 0.04, 0);
        [-1, 1].forEach((k) => cyl(g, r, r, 0.08, dark(), x, H, k * half, 20));
        box(g, mm(44), 0.3, mm(410), std(0x101010, 0.8, 0.05, { key: 'laRunner' }), x, -0.15, 0);
        rbox(g, mm(93), mm(30), 0.14, 0.06, dark(), sx * mm(270), mm(66), -D / 2 - 0.08);
      });
    }
    // the sockets on the back
    box(g, Math.min(8.6, W * 0.22), back * 0.78, 0.18, rig(), 0, H / 2, zb - 0.08);
    [-1, 1].forEach((k) => {
      const c = cyl(g, 0.72, 0.72, 0.3, dark(), 0, 0, 0, 14);
      c.rotation.x = PI / 2;
      c.position.set(0, H / 2 + k * back * 0.17, zb - 0.26);
    });
  }

  // a flat round part on an end face
  function disc(g, sx, x, y, z, r, mat) {
    const c = cyl(g, r, r, 0.14, mat, 0, 0, 0, 18);
    c.rotation.z = PI / 2;
    c.position.set(sx * x, y, z);
    return c;
  }
  // The ends of a K1 and K1-SB, from the maker's drawing (mm from the back of
  // the box and up from its foot): a rigging plate down the back, the front
  // plate with the nine angle holes, two framed pairs of hand holds, three
  // ball-lock pins and the latch of the grille
  function k1End(g, sx, x, W, H, D) {
    const z = (r) => -D / 2 + mm(r), y = (v) => mm(v);
    box(g, 0.3, H - 0.2, mm(60), rig(), sx * (x + 0.15), H / 2, z(30));
    const front = profileX(g, [[D / 2 - 0.1, 0.1], [D / 2 - 0.1, H - 0.1], [z(412), H - 0.1], [z(421), y(300)], [z(424), y(210)], [z(434), 0.1]], 0.3, rig());
    front.position.x = sx * (x + 0.15);
    // the angle holes, 0 to 5 degrees, in their inset at the front
    rbox(g, 0.12, y(132), mm(47), 0.05, dark(), sx * (x + 0.3), y(319), z(469));
    [[460, 368], [460, 346], [460, 324], [460, 302], [460, 280], [479, 357], [479, 335], [479, 313], [479, 291]].forEach(([r, v]) => {
      disc(g, sx, x + 0.33, y(v), z(r), mm(8), bolt());
      disc(g, sx, x + 0.35, y(v), z(r), mm(4), dark());
    });
    rbox(g, 0.12, y(17), mm(42), 0.05, dark(), sx * (x + 0.3), y(56), z(466));
    // screws
    [[37, 403], [31, 219], [40, 34], [436, 401], [492, 191], [436, 35], [84, 219], [237, 219], [393, 219]].forEach(([r, v]) => disc(g, sx, x + 0.28, y(v), z(r), mm(6), bolt()));
    // four hand holds in two framed pairs
    [[334, 130], [122, 132]].forEach(([v, h]) => {
      rbox(g, 0.2, y(h), mm(204), 0.09, k1Lip(), sx * (x + 0.02), y(v), z(235));
      [177, 290].forEach((r) => rbox(g, 0.22, y(105), mm(62), 0.09, dark(), sx * (x + 0.07), y(v), z(r)));
    });
    // ball-lock pins: two by the front plate, one low at the back
    [[388, 321], [387, 112], [78, 77]].forEach(([r, v]) => {
      disc(g, sx, x + 0.32, y(v), z(r), mm(17), dark());
      disc(g, sx, x + 0.44, y(v), z(r), mm(9), pin());
    });
    box(g, 0.14, y(26), mm(28), tag(), sx * (x + 0.2), y(80), z(388));
    box(g, mm(20), y(49), mm(12), rig(), sx * (W / 2 - mm(10)), y(204), D / 2 + mm(4));
  }

  // A hand hold shaped like a D on an end face: its flat side at y0, the round
  // side going up (k = 1) or down (k = -1), w wide around z and h tall
  function dHold(g, sx, x, y0, z, w, h, k) {
    const shape = (pad) => {
      const r = [[z - w / 2 - pad, y0 - k * pad]];
      for (let i = 0; i <= 12; i++) {
        const a = (PI * i) / 12;
        r.push([z - Math.cos(a) * (w / 2 + pad), y0 + k * Math.sin(a) * (h + pad)]);
      }
      r.push([z + w / 2 + pad, y0 - k * pad]);
      return r;
    };
    profileX(g, shape(0.25), 0.14, lip()).position.x = x + sx * 0.02;
    profileX(g, shape(0), 0.14, dark()).position.x = x + sx * 0.07;
  }
  // Kara II, from the maker's drawing (mm back from the front): the front plate
  // and its two pins, two D-shaped holds, and the arm behind the cabinet that
  // sets the angle
  function karaEnd(g, sx, x, H, D) {
    const z = (f) => D / 2 - mm(f), mid = H / 2;
    box(g, 0.3, H - 0.1, mm(55), rig(), sx * (x + 0.15), mid, z(30));
    rbox(g, 0.12, mm(110), mm(16), 0.04, dark(), sx * (x + 0.31), mid, z(40));
    [40, -44].forEach((v) => {
      disc(g, sx, x + 0.33, mid + mm(v), z(18), mm(15), dark());
      disc(g, sx, x + 0.45, mid + mm(v), z(18), mm(8), pin());
    });
    [1, -1].forEach((k) => dHold(g, sx, sx * x, mid + k * mm(22), z(171), mm(130), mm(51), k));
    fixings(g, sx, sx * x, [111, 229].flatMap((f) => [[mid + mm(51), z(f)], [mid - mm(51), z(f)]]).concat([[mid + mm(50), z(338)], [mid - mm(50), z(338)]]));
    const len = D - mm(383), back = z(383);
    box(g, 0.34, mm(162), len, rig(), sx * (x - 0.17), mid, back - len / 2);
    box(g, 0.06, mm(178), 0.08, dark(), sx * (x + 0.01), mid, back);
    [55, -55].forEach((v) => {
      disc(g, sx, x + 0.02, mid + mm(v), back - mm(35), mm(11), bolt());
      const ring = torus(g, mm(20), mm(6), rig(), sx * (x - mm(22)), mid + mm(v), -D / 2, 0, 16);
      ring.rotation.set(PI / 2, 0, 0);
    });
  }
  // Kiva II: the front plate, a D-shaped grip behind it and the seam along the side
  function kivaEnd(g, sx, x, H, D) {
    const z = (f) => D / 2 - mm(f), mid = H / 2;
    box(g, 0.3, H - 0.1, mm(80), rig(), sx * (x + 0.15), mid, z(42));
    [mm(22), H - mm(22)].forEach((y) => {
      disc(g, sx, x + 0.33, y, z(60), mm(11), bolt());
      disc(g, sx, x + 0.35, y, z(60), mm(5), dark());
    });
    const grip = (pad) => {
      const r = [[z(82) + pad, mid - mm(55) - pad]];
      for (let i = 0; i <= 12; i++) {
        const a = -PI / 2 + (PI * i) / 12;
        r.push([z(82) - Math.cos(a) * (mm(70) + pad), mid + Math.sin(a) * (mm(55) + pad)]);
      }
      r.push([z(82) + pad, mid + mm(55) + pad]);
      return r;
    };
    profileX(g, grip(0.2), 0.14, lip()).position.x = sx * (x + 0.02);
    profileX(g, grip(0), 0.14, dark()).position.x = sx * (x + 0.07);
    const len = D - mm(165);
    box(g, 0.05, mm(4), len, dark(), sx * (x + 0.01), mid, -D / 2 + len / 2);
  }
  // K2 and K3, from the maker's drawings: a scooped side with the bar across it,
  // the front link plate (K2 with its lug on top) and the rear plates with the
  // angle holes
  function linkEnd(g, kind, sx, x, H, D, back) {
    const mid = H / 2, zf = D / 2, zb = -D / 2;
    const drop = (z) => ((zf - z) / D) * ((H - back) / 2);
    const front = zf - mm(62), rear = zb + mm(100);
    profileX(g, [[rear, drop(rear) + mm(18)], [front, drop(front) + mm(18)], [front, H - drop(front) - mm(18)], [rear, H - drop(rear) - mm(18)]], 0.06, std(0x2b2623, 0.9, 0.05, { key: 'laScoop' })).position.x = sx * (x + 0.02);
    box(g, 0.3, H - 0.1, mm(62), rig(), sx * (x + 0.15), mid, zf - mm(31));
    [0.73, 0.27].forEach((ky) => disc(g, sx, x + 0.22, H * ky, front, mm(22), rig()));
    box(g, 0.06, H - 0.3, mm(5), lip(), sx * (x + 0.31), mid, front + mm(3));
    if (kind === 'k2') {
      box(g, 0.3, mm(48), mm(34), rig(), sx * (x + 0.15), H + mm(20), zf - mm(34));
      disc(g, sx, x + 0.3, H + mm(30), zf - mm(34), mm(8), dark());
      // the rear cover, bowed toward the front
      const cover = (pad) => [[zb, drop(zb) + 0.1], [zb + mm(95) + pad, drop(zb + mm(95)) + 0.1], [zb + mm(124) + pad, mid], [zb + mm(95) + pad, H - drop(zb + mm(95)) - 0.1], [zb, H - drop(zb) - 0.1]];
      profileX(g, cover(mm(5)), 0.28, lip()).position.x = sx * (x + 0.13);
      profileX(g, cover(0), 0.3, rig()).position.x = sx * (x + 0.15);
    } else {
      [mm(46), H - mm(46)].forEach((y) => disc(g, sx, x + 0.33, y, zf - mm(34), mm(16), dark()));
      [1, -1].forEach((k) => rbox(g, 0.3, back / 2 - mm(38), mm(94), 0.1, rig(), sx * (x + 0.15), mid + k * (back / 4 + mm(9)), zb + mm(52)));
      [[28, 112], [62, 123], [32, 95], [71, 102], [44, 69], [76, 75]].forEach(([f, v]) => disc(g, sx, x + 0.33, mid + mm(v), zb + mm(f), mm(7), dark()));
    }
    const bar = cyl(g, mm(15), mm(15), front - rear, std(0x55555a, 0.4, 0.7, { key: 'laBar' }), 0, 0, 0, 12);
    bar.rotation.x = PI / 2;
    bar.position.set(sx * (x + 0.5), mid, (front + rear) / 2);
    const ring = torus(g, mm(18), mm(5), bolt(), sx * (x + 0.2), mid - mm(55), zb + mm(150), 0, 16);
    ring.rotation.set(0, PI / 2, 0);
    disc(g, sx, x + 0.33, mid - mm(40), zf - mm(30), mm(17), dark());
    disc(g, sx, x + 0.45, mid - mm(40), zf - mm(30), mm(9), pin());
  }

  function lineEnds(g, style, W, H, D, back) {
    const x = W / 2;
    [-1, 1].forEach((sx) => {
      if (style === 'k1') return k1End(g, sx, x, W, H, D);
      if (style === 'kara') return karaEnd(g, sx, x, H, D);
      if (style === 'kiva') return kivaEnd(g, sx, x, H, D);
      if (style === 'k2' || style === 'k3') return linkEnd(g, style, sx, x, H, D, back);
      pocket(g, sx, sx * x, H * 0.5, -D * 0.06, D * 0.22, H * 0.3);
      fixings(g, sx, sx * x, [[H * 0.8, D * 0.36], [H * 0.2, D * 0.36], [H * 0.72, -D * 0.38], [H * 0.28, -D * 0.38]]);
    });
  }

  /* ----------------------------------------------- L Series: tall modules */

  // notch: the wave guide column between the two grilles (mm), deep: how far it
  // sits back; half: how far the top and the foot of the front lean back
  // (degrees); tail: what the last module of a hang (L1D, L2D) curves back by
  const TALL = {
    l1: { notch: 110, deep: 16, half: 2.5 },
    l1d: { notch: 110, deep: 16, tail: 40 },
    l2: { notch: 190, deep: 40, half: 5, spine: true },
    l2d: { notch: 190, deep: 40, tail: 60, spine: true },
  };
  function lBox(g, kind, W, H, D) {
    const o = TALL[kind];
    const zf = D / 2 - 0.3;
    const front = [];
    const n = 14;
    if (o.half) {
      const th = (o.half * PI) / 180, R = H / 2 / Math.sin(th), sag = R * (1 - Math.cos(th));
      for (let i = 0; i <= n; i++) {
        const y = (H * i) / n;
        front.push([zf - sag + (Math.sqrt(R * R - (y - H / 2) ** 2) - R * Math.cos(th)), y]);
      }
    } else {
      // straight at the top, curving back toward the foot
      const th = (o.tail * PI) / 180, R = H / Math.sin(th);
      for (let i = n; i >= 0; i--) {
        const t = (th * i) / n;
        front.push([Math.max(-D / 2 + 3, zf - R * (1 - Math.cos(t))), H - R * Math.sin(t)]);
      }
    }
    const back = o.half ? backHeight(kind, H, D) : H * 0.72;
    const y0 = (H - back) / 2;
    const rear = o.half ? [[-D / 2, H - y0], [-D / 2, y0]] : [[-D / 2, H], [-D / 2, 0]];
    const prof = (dz) => front.map(([z, y]) => [z - dz, y]).concat(rear);
    const notch = mm(o.notch), deep = mm(o.deep), half = (W - notch) / 2;
    [-1, 1].forEach((sx) => { profileX(g, prof(0), half, body()).position.x = sx * (notch / 2 + half / 2); });
    profileX(g, prof(deep), notch, body());
    const mid = front.map(([z, y]) => [z + 0.5, y]);
    if (o.spine) {
      // the wave guide column, rounded, in four modules
      bent(g, mid, notch * 0.46, 0, guide(), deep + 0.5);
      [-1, 1].forEach((sx) => bent(g, front.map(([z, y]) => [z - deep * 0.35, y]), notch * 0.2, sx * notch * 0.33, guide(), deep * 0.7));
      [0.25, 0.5, 0.75].forEach((k) => {
        const [z, y] = mid[Math.round(n * k)];
        box(g, notch * 0.5, 0.14, 0.14, dark(), 0, y, z + 0.02);
      });
    } else {
      // a flat strip with the slot the sound leaves by
      bent(g, front.map(([z, y]) => [z + 0.15 - deep, y]), notch * 0.9, 0, guide(), 0.4);
      bent(g, front.map(([z, y]) => [z + 0.22 - deep, y]), notch * 0.22, 0, dark(), 0.1);
    }
    // the two grilles
    [-1, 1].forEach((sx) => bent(g, front.map(([z, y]) => [z + 0.3, y]), half - 1.2, sx * (notch / 2 + half / 2), bentMesh()));
    // the sides: small square holds in pairs and the fixing screws, kept
    // behind the front where it curves back
    const frontAt = (y) => {
      for (let i = 1; i < front.length; i++) {
        const [z0, y0] = front[i - 1], [z1, y1] = front[i];
        if (y >= y0 && y <= y1 && y1 > y0) return z0 + ((z1 - z0) * (y - y0)) / (y1 - y0);
      }
      return front[y < front[0][1] ? 0 : front.length - 1][0];
    };
    const inside = (y, half, z) => z + half < Math.min(frontAt(y - half), frontAt(y + half)) - 0.5;
    [-1, 1].forEach((sx) => {
      const holds = o.spine ? [[0.58, -0.08], [0.46, -0.08]] : [[0.88, 0.22], [0.12, 0.22], [0.88, -0.3], [0.12, -0.3]];
      holds.forEach(([ky, kz]) => [-1, 1].forEach((k) => {
        const z = D * kz + k * 2.4;
        if (inside(H * ky, 1.9, z)) pocket(g, sx, (sx * W) / 2, H * ky, z, 3.2, 3.6);
      }));
      fixings(g, sx, (sx * W) / 2, [0.08, 0.2, 0.34, 0.66, 0.8, 0.92].flatMap((ky) => [[H * ky, -D / 2 + 2], [H * ky, D * 0.04]]).filter(([y, z]) => inside(y, 0.2, z)));
    });
  }

  /* ------------------------------------- A series: constant curvature boxes */

  function aBox(g, kind, W, H, D) {
    // from above an A10 or A15 is a rectangle; only its height narrows toward
    // the back (maker's drawings)
    const back = backHeight(kind, H, D), Wb = W;
    const th = ((BOXES[kind].angle / 2) * PI) / 180;
    const R = H / 2 / Math.sin(th), sag = R * (1 - Math.cos(th));
    const zf = D / 2 - 0.4 - sag;
    taper(g, W, H, Wb, back, zf, -D / 2, body());
    const front = [];
    for (let i = 0; i <= 12; i++) {
      const y = (H * i) / 12;
      front.push([zf + (Math.sqrt(R * R - (y - H / 2) ** 2) - R * Math.cos(th)), y]);
    }
    // the cheeks under the curve, the grille over it and the wave guide beside
    [-1, 1].forEach((sx) => { profileX(g, [[zf, 0], ...front.slice(1, -1), [zf, H]], 0.45, body()).position.x = sx * (W / 2 - 0.23); });
    const over = front.map(([z, y]) => [z + 0.25, Math.max(0.15, Math.min(H - 0.15, y))]);
    const gw = W * 0.62, xg = -W / 2 + 0.5 + gw / 2;
    bent(g, over, gw, xg, bentMesh());
    const wx = xg + gw / 2;
    bent(g, over.map(([z, y]) => [z + 0.35, y]), W * 0.13, wx + W * 0.068, guide(), 0.5);
    bent(g, over, W * 0.38 - W * 0.13 - 1.3, wx + W * 0.136 + (W * 0.38 - W * 0.13 - 1.3) / 2, bentMesh());
    // slanting sides, with their hand holds
    const ang = Math.atan((W - Wb) / 2 / (zf + D / 2));
    [-1, 1].forEach((sx) => {
      const side = new T.Group();
      side.position.set((sx * (W + Wb)) / 4, H / 2, (zf - D / 2) / 2);
      side.rotation.y = sx * ang;
      g.add(side);
      if (sx > 0 && /^a10/.test(kind)) {
        // the A10's pole socket, in the end by the wave guide
        const ring = cyl(side, mm(68), mm(68), 0.14, lip(), 0, 0, 0, 28);
        ring.rotation.z = PI / 2;
        ring.position.set(0.05, 0, 0);
        rbox(side, 0.16, mm(74), mm(74), 0.6, dark(), 0.09, 0, 0);
      } else [-1, 1].forEach((kz) => pocket(side, sx, 0, 0, kz * D * 0.1, D * 0.1, H * 0.42));
      // the rigging plates at the front and back of the side
      [D * 0.3, -D * 0.3].forEach((z) => box(side, 0.25, 1.5, 1.2, rig(), sx * 0.1, back * 0.38, z));
      [D * 0.3, -D * 0.3].forEach((z) => box(side, 0.25, 1.5, 1.2, rig(), sx * 0.1, -back * 0.38, z));
    });
    // on the top and under the foot: a rail near each end, front to back, and
    // three fixing points in the middle
    const len = zf + D / 2 - mm(20), zm = (zf - D / 2) / 2, slope = Math.atan((H - back) / 2 / (zf + D / 2));
    [1, -1].forEach((k) => {
      const y = H / 2 + k * (H / 2 - (H - back) / 4 + 0.05);
      [-1, 1].forEach((sx) => {
        const x = sx * (W / 2 - mm(55));
        const rail = box(g, mm(30), 0.14, len, rig(), x, y, zm);
        rail.rotation.x = -k * slope;
        [-0.4, -0.13, 0.13, 0.4].forEach((f) => cyl(g, mm(5), mm(5), 0.06, bolt(), x, y + k * (f * len * Math.tan(slope) + 0.1), zm + f * len, 8));
      });
      [-1, 0, 1].forEach((i) => cyl(g, mm(6), mm(6), 0.06, dark(), 0, y + k * (i * mm(45) * Math.tan(slope) + 0.02), zm + i * mm(45), 10));
    });
  }

  /* ---------------------------------------------- X series, coaxial boxes */

  // a curved grille across the front: half = half its width, sag = how far it bulges
  function bowed(g, half, sag, h, y, z, mat) {
    const R = (half * half + sag * sag) / (2 * sag), th = Math.asin(half / R);
    const geo = new T.CylinderGeometry(R, R, h, 24, 1, true, -th, th * 2);
    const uv = geo.attributes.uv, arc = R * th * 2;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * arc, uv.getY(i) * h);
    return add(g, geo, mat, 0, y, z - (R - sag));
  }
  function coax(g, kind, W, H, D) {
    const sag = Math.min(1.1, W * 0.07), zf = D / 2 - sag - 0.15;
    const Wb = W * (kind === 'x12' ? 0.62 : 0.72);
    taper(g, W, H, Wb, H * 0.92, zf, -D / 2, body());
    // top and bottom caps follow the curve of the grille
    [0.28, H - 0.28].forEach((y) => {
      const half = W / 2 - 0.05, R = (half * half + sag * sag) / (2 * sag), th = Math.asin(half / R);
      const s = new T.Shape();
      for (let i = 0; i <= 14; i++) {
        const a = -th + (2 * th * i) / 14;
        const px = R * Math.sin(a), pz = zf - (R - sag) + R * Math.cos(a);
        if (i) s.lineTo(px, -pz); else s.moveTo(px, -pz);
      }
      s.closePath();
      const geo = new T.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false });
      geo.rotateX(-PI / 2);
      add(g, geo, body(), 0, y - 0.28, 0);
    });
    bowed(g, W / 2 - 0.35, sag, H - 1.1, H / 2, zf + 0.06, bentMesh());
    const ang = Math.atan((W - Wb) / 2 / (zf + D / 2));
    [-1, 1].forEach((sx) => {
      const x = (sx * (W + Wb)) / 4;
      const p = new T.Group();
      p.position.set(x, H / 2, (zf - D / 2) / 2);
      p.rotation.y = sx * ang;
      g.add(p);
      fixings(p, sx, 0, [[H * 0.28, 0], [-H * 0.28, 0]]);
      if (H > 12) fixings(p, sx, 0, [[0, -D * 0.2], [0, D * 0.2]]);
    });
    // connector plate on the back
    box(g, Wb * 0.6, H * 0.34, 0.16, rig(), 0, H * 0.4, -D / 2 - 0.07);
    const c = cyl(g, Math.min(0.72, W * 0.1), Math.min(0.72, W * 0.1), 0.3, dark(), 0, 0, 0, 14);
    c.rotation.x = PI / 2;
    c.position.set(0, H * 0.4, -D / 2 - 0.25);
    feet(g, Wb, D * 0.7);
  }
  // X4i and 5XT: small cubes, the driver showing through a perforated front
  function cube(g, kind, W, H, D) {
    rbox(g, W, H, D - 0.1, 0.18, body(), 0, H / 2, -0.05);
    const z = D / 2 - 0.12;
    plane(g, W - 0.4, H - 0.4, dark(), 0, H / 2, z + 0.03);
    const cone = cyl(g, W * 0.34, W * 0.34, 0.1, std(0x161616, 0.9, 0, { key: 'conePaper' }), 0, 0, 0, 28);
    cone.rotation.x = PI / 2;
    cone.position.set(0, H / 2, z + 0.02);
    torus(g, W * 0.35, 0.06, std(0x2a2a2c, 0.5, 0.3, { key: 'basket' }), 0, H / 2, z + 0.06, 0, 32);
    const dome = add(g, new T.SphereGeometry(W * 0.1, 16, 8, 0, PI * 2, 0, PI / 2), std(0x222222, 0.6, 0, { key: 'dustcap' }), 0, H / 2, z + 0.05);
    dome.rotation.x = PI / 2;
    dome.scale.y = 0.25;
    const holes = M('laPerf' + Math.round(W), () => {
      const a = tex('perfA').clone();
      a.repeat.set(W / 1.9, H / 1.9);
      a.needsUpdate = true;
      return new T.MeshStandardMaterial({ color: 0x2c2c2f, roughness: 0.45, metalness: 0.5, alphaMap: a, transparent: true, side: T.DoubleSide, depthWrite: false });
    });
    plane(g, W - 0.45, H - 0.45, holes, 0, H / 2, D / 2 + 0.03).renderOrder = 2;
    if (kind === '5xt') fixings5(g, W, H, D / 2 + 0.06);
    [-1, 1].forEach((sx) => fixings(g, sx, (sx * W) / 2, [[H / 2, 0]]));
  }
  function fixings5(g, W, H, z) {
    [-1, 1].forEach((sx) => [-1, 1].forEach((sy) => {
      const s = cyl(g, 0.2, 0.2, 0.12, bolt(), 0, 0, 0, 8);
      s.rotation.x = PI / 2;
      s.position.set(sx * W * 0.36, H / 2 + sy * H * 0.36, z);
    }));
  }
  // X12 and X15 HiQ lying on the floor: the bowed grille slopes up from a low
  // lip on the performer's side (-z), half-moon holds in the ends
  function wedgeX(g, W, H, D) {
    const lipH = H * 0.24, zt = D * 0.16;
    const slope = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const z = -D / 2 + t * (zt + D / 2), y = lipH + t * (H - lipH);
      const bow = Math.sin(PI * t) * H * 0.07;
      const a = Math.atan2(H - lipH, zt + D / 2);
      slope.push([z - Math.sin(a) * bow, y + Math.cos(a) * bow]);
    }
    const round = [[D * 0.34, H * 0.98], [D * 0.45, H * 0.86], [D / 2, H * 0.62], [D / 2, 0.5], [D / 2 - 0.5, 0], [-D / 2, 0]];
    profileX(g, [...slope, ...round], W, body(), 0.5);
    // the grille, just proud of the slope
    const a = Math.atan2(H - lipH, zt + D / 2);
    const face = slope.map(([z, y]) => [z - Math.sin(a) * 0.28, y + Math.cos(a) * 0.28]);
    const m = profileX(g, face.concat(face.slice().reverse().map(([z, y]) => [z + Math.sin(a) * 0.2, y - Math.cos(a) * 0.2])), W - 1.3, bentMesh());
    m.position.x = 0;
    [-1, 1].forEach((sx) => {
      moons(g, sx, (sx * W) / 2, H * 0.42, D * 0.14, Math.min(H * 0.24, 2.7));
      fixings(g, sx, (sx * W) / 2, [[H * 0.12, -D * 0.34], [H * 0.12, D * 0.38], [H * 0.8, D * 0.2]]);
    });
    feet(g, W, D);
    // sockets on the back
    box(g, 6, 2.6, 0.18, rig(), 0, H * 0.32, D / 2 + 0.06);
  }

  /* -------------------------------------------- Syva, Soka and their subs */

  // a slim column; Syva's top third curves back into its wave guide
  function column(g, kind, W, H, D) {
    const zf = D / 2 - 0.25;
    if (kind === 'syva') {
      const front = [[zf, 0], [zf, H * 0.52], [zf - D * 0.12, H * 0.57], [zf - D * 0.28, H * 0.68], [zf - D * 0.3, H * 0.8], [zf - D * 0.2, H * 0.9], [zf, H * 0.97], [zf, H]];
      profileX(g, front.concat([[-D / 2, H], [-D / 2, 0]]), W, body(), 0.18);
      grille(g, W - 0.7, H * 0.5, 0, H * 0.26, D / 2);
      bent(g, front.slice(1).map(([z, y]) => [z + 0.2, y]), W - 0.8, 0, bentMesh());
      bent(g, front.slice(1, 7).map(([z, y]) => [z + 0.75, y]), W * 0.26, 0, guide(), 0.6);
    } else {
      rbox(g, W, H, D - 0.3, 0.16, body(), 0, H / 2, -0.15);
      grille(g, W - 0.6, H - 0.7, 0, H / 2, D / 2);
    }
  }
  // Syva Low, Syva Sub and SB6i: plain tall boxes with one grille
  function flatBox(g, W, H, D) {
    rbox(g, W, H, D - 0.3, 0.2, body(), 0, H / 2, -0.15);
    grille(g, W - 0.8, H - 0.9, 0, H / 2, D / 2);
  }

  /* ------------------------------------------------------------------- subs */

  function sub10(g, W, H, D) {
    rbox(g, W, H, D - 0.3, 0.3, body(), 0, H / 2, -0.15);
    grille(g, W - 1, H - 0.9, 0, H / 2, D / 2);
    feet(g, W, D);
  }
  function sub15(g, W, H, D) {
    rbox(g, W, H, D - 0.3, 0.5, body(), 0, H / 2, -0.15);
    grille(g, W - 1.3, H - 1.2, 0, H / 2, D / 2);
    [-1, 1].forEach((sx) => {
      // a round cup and the rigging bar across each side
      const cup = cyl(g, H * 0.17, H * 0.17, 0.16, dark(), 0, 0, 0, 28);
      cup.rotation.z = PI / 2;
      cup.position.set(sx * (W / 2 + 0.05), H * 0.52, D * 0.02);
      torus(g, H * 0.17 + 0.14, 0.2, lip(), sx * (W / 2 + 0.03), H * 0.52, D * 0.02, 0, 32).rotation.set(0, PI / 2, 0);
      box(g, 0.4, 1.5, D * 0.86, rig(), sx * (W / 2 + 0.25), H * 0.52, -D * 0.02);
      [D / 2 - 1.2, -D / 2 + 1.2].forEach((z) => box(g, 0.4, H - 0.8, 1, rig(), sx * (W / 2 + 0.12), H / 2, z));
    });
    feet(g, W, D);
  }
  function sub18i(g, W, H, D) {
    rbox(g, W, H, D - 0.3, 0.5, body(), 0, H / 2, -0.15);
    grille(g, W - 1.4, H - 1.4, 0, H / 2, D / 2);
    [-1, 1].forEach((sx) => {
      pocket(g, sx, (sx * W) / 2, H * 0.55, -D * 0.1, D * 0.2, H * 0.2);
      fixings(g, sx, (sx * W) / 2, [0.12, 0.88].flatMap((ky) => [[H * ky, D * 0.38], [H * ky, -D * 0.38]]));
    });
    feet(g, W, D);
  }
  // KS21: the grille over three quarters of the front, the port beside it
  function sub21(g, W, H, D) {
    const port = W * 0.2, zf = D / 2 - 0.3, zv = zf - D * 0.5;
    const main = W - port - 0.9;
    // the cabinet, then the walls round the open port
    rbox(g, W, H, zv + D / 2, 0.5, body(), 0, H / 2, (zv - D / 2) / 2);
    box(g, main, H, zf - zv, body(), -W / 2 + main / 2, H / 2, (zf + zv) / 2);
    box(g, 0.9, H, zf - zv, body(), W / 2 - 0.45, H / 2, (zf + zv) / 2);
    [0.45, H - 0.45].forEach((y) => box(g, port, 0.9, zf - zv, body(), -W / 2 + main + port / 2, y, (zf + zv) / 2));
    box(g, port, H - 1.8, 0.1, std(0x161311, 0.95, 0, { key: 'subPort' }), -W / 2 + main + port / 2, H / 2, zv + 0.06);
    box(g, port * 0.45, H * 0.34, 0.6, rig(), -W / 2 + main + port * 0.62, H * 0.5, zv + 0.4);
    grille(g, main - 1, H - 1.2, -W / 2 + main / 2, H / 2, D / 2);
    [-1, 1].forEach((sx) => {
      [0.22, -0.02].forEach((kz) => [-1, 1].forEach((k) => pocket(g, sx, (sx * W) / 2, H * 0.52, D * kz + k * 1.4, 1.7, H * 0.34)));
      fixings(g, sx, (sx * W) / 2, [0.1, 0.9].flatMap((ky) => [[H * ky, D * 0.38], [H * ky, -D * 0.4]]));
      box(g, 0.6, 3, 0.9, rig(), sx * (W / 2 + 0.25), H / 2, D / 2 - 1.2);
    });
    feet(g, W, D);
  }

  /* -------------------------------------------------------------- the boxes */

  const DRAW = {
    l1: lBox, l1d: lBox, l2: lBox, l2d: lBox,
    x4i: cube, '5xt': cube,
    x6i: coax, x8: coax, x8i: coax, x12: coax,
    syva: column, soka: column,
    syvalow: (g, k, W, H, D) => flatBox(g, W, H, D),
    syvasub: (g, k, W, H, D) => flatBox(g, W, H, D),
    sb6i: (g, k, W, H, D) => flatBox(g, W, H, D),
    sb10i: (g, k, W, H, D) => sub10(g, W, H, D),
    sb15m: (g, k, W, H, D) => sub15(g, W, H, D),
    sb18iii: (g, k, W, H, D) => sub18i(g, W, H, D),
    ks21: (g, k, W, H, D) => sub21(g, W, H, D),
    ks21i: (g, k, W, H, D) => sub21(g, W, H, D),
    x12w: (g, k, W, H, D) => wedgeX(g, W, H, D),
    x15w: (g, k, W, H, D) => wedgeX(g, W, H, D),
  };
  Object.keys(LINE).forEach((k) => (DRAW[k] = lineBox));
  Object.keys(BOXES).filter((k) => /^a1[05]/.test(k)).forEach((k) => (DRAW[k] = aBox));

  // draw a box of a kind, W × H × D inches, into g; false if it isn't one of ours
  function draw(g, kind, W, H, D) {
    if (!DRAW[kind]) return false;
    DRAW[kind](g, kind, W, H, D);
    return true;
  }

  // K1-BUMP, from the maker's drawing: a frame with pads on top and the central
  // bar that runs front to back, long at the rear, with a shackle at each end
  function k1Bump(g, y) {
    const s = rig(), W = mm(1327), D = mm(580), H = mm(158);
    [-1, 1].forEach((k) => {
      box(g, W, H, 0.3, s, 0, y + H / 2, k * (D / 2 - 0.15)); // front and back
      box(g, 0.3, H, D, s, k * (W / 2 - 0.15), y + H / 2, 0); // ends
      box(g, W, 0.24, mm(90), s, 0, y + H - 0.12, k * (D / 2 - mm(45))); // top rails
      box(g, 0.24, H, D, s, k * mm(48), y + H / 2, 0); // either side of the bar
      rbox(g, mm(50), mm(30), 0.14, 0.06, dark(), k * mm(48), y + H * 0.45, D / 2);
      [-1, 1].forEach((z) => rbox(g, 0.14, mm(40), mm(100), 0.06, dark(), k * (W / 2), y + H * 0.42, z * mm(110)));
      [mm(212), mm(532)].forEach((x) => [-1, 1].forEach((z) => cyl(g, mm(50), mm(54), mm(20), std(0x0d0d0d, 0.9, 0, { key: 'laPad' }), k * x, y + H, z * mm(195), 24)));
      box(g, mm(44), mm(70), mm(70), s, 0, y + H + mm(20), k * mm(242)); // pivot lugs
    });
    box(g, mm(96), 0.24, D, s, 0, y + H - 0.12, 0);
    const bar = profileX(g, [[-mm(870), mm(270)], [-mm(870), mm(245)], [-mm(730), mm(150)], [mm(300), mm(150)], [mm(394), mm(215)], [mm(394), mm(260)], [mm(330), mm(285)], [-mm(800), mm(285)]], mm(62), s);
    bar.position.y = y;
    const red = std(0xb3261e, 0.6, 0.2, { key: 'brake' });
    return [-mm(842), mm(359)].map((z) => {
      const ring = torus(g, mm(40), mm(11), bolt(), 0, y + mm(311), z, 0, 20);
      ring.rotation.set(0, PI / 2, 0);
      const p = cyl(g, mm(9), mm(9), mm(110), red, 0, 0, 0, 10);
      p.rotation.z = PI / 2;
      p.position.set(0, y + mm(278), z);
      return [0, y + mm(351), z];
    });
  }

  // the frame a flown array hangs from; returns where its chains go
  function bumper(g, kind, W, D, y) {
    if (kind === 'k1' || kind === 'k1sb') return k1Bump(g, y);
    const s = rig();
    const big = /^(k1|k2|k3|l2)/.test(kind);
    const t = big ? 2.4 : 1.6;
    [-1, 1].forEach((k) => {
      box(g, W + 0.8, t, 1.6, s, 0, y + t / 2, k * (D / 2 - 1.2));
      box(g, 1.7, t, D - 2.4, s, k * (W / 2 - 0.5), y + t / 2, 0);
      box(g, 1.2, t - 0.5, D - 2.4, s, (k * W) / 6, y + t / 2 - 0.25, 0);
    });
    // the bar the shackles go through
    const h = big ? 2.2 : 1.2;
    box(g, 1.6, h, D * 0.86, s, 0, y + t + h / 2, 0);
    [-0.36, 0.36].forEach((k) => {
      const ring = torus(g, 1, 0.26, bolt(), 0, y + t + h + 0.8, D * k, 0, 20);
      ring.rotation.set(0, PI / 2, 0);
      const p = cyl(g, 0.24, 0.24, 2.3, std(0xb3261e, 0.6, 0.2, { key: 'brake' }), 0, 0, 0, 8);
      p.rotation.z = PI / 2;
      p.position.set(0, y + t + h + 0.05, D * k);
    });
    return [-0.36, 0.36].map((k) => [0, y + t + h + 1.8, D * k]);
  }

  // one box on its own, or on top of another (o.under: a Syva on its low or sub)
  S.define('la-box', {
    build(g, o, w, h, d) {
      const kind = BOXES[o.box] ? o.box : 'kara';
      const [W, H, D] = size(kind);
      const base = BOXES[o.under] ? size(o.under) : null;
      const root = new T.Group();
      root.scale.setScalar(w / Math.max(W, base ? base[0] : 0));
      g.add(root);
      if (!base) return draw(root, kind, W, H, D);
      draw(root, o.under, ...base);
      const top = new T.Group();
      top.position.set(0, base[1], 0);
      root.add(top);
      draw(top, kind, W, H, D);
    },
  });
  // X12 and X15 HiQ as floor wedges: the grille faces the performer
  S.define('la-wedge', {
    faceBack: true,
    build(g, o, w, h, d) {
      const kind = o.box === 'x12w' ? 'x12w' : 'x15w';
      const [W, H, D] = size(kind);
      const root = new T.Group();
      root.scale.setScalar(w / W);
      g.add(root);
      draw(root, kind, W, H, D);
    },
  });

  window.SP.la = { BOXES, size, draw, bumper };
})();
