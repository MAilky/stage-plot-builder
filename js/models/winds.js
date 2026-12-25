/*
 * Woodwinds and saxophones: flute, piccolo, oboe, cor anglais, clarinets,
 * bassoons, recorder and the four saxes. Original geometry in inches;
 * proportions were measured from product photos used for reference only.
 * Each one stands along +y (lowest point near 0) with its keywork toward +z.
 * userData.mouth is where the player's lips go, userData.hands where the palms
 * sit (L, R) and userData.hook the strap ring, all in the model's own frame.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, M, MAT, add } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  const MATS = {
    // lacquered metal: the room the app reflects is dim at eye level, so lift it
    brass: () => std(0xf2cf74, 0.22, 0.92, { envMapIntensity: 2.2, emissive: 0x2a1b04, key: 'saxLacquer' }),
    inner: () => std(0xc4813a, 0.3, 0.9, { envMapIntensity: 1.6, key: 'saxInside' }),
    silver: () => std(0xeef0f3, 0.2, 0.95, { envMapIntensity: 1.9, key: 'windSilver' }),
    wood: () => std(0x17131a, 0.34, 0.15, { key: 'grenadillaW' }),
    boxwood: () => std(0xc4935a, 0.42, 0, { key: 'boxwood' }),
    maple: () => M('bassoonMaple', () => new T.MeshPhysicalMaterial({ color: 0x561418, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 })),
    pearl: () => std(0xf4f1ea, 0.22, 0.05, { key: 'motherPearl' }),
    black: () => std(0x0c0c0d, 0.24, 0.1, { key: 'ebonite' }),
    hole: () => std(0x050505, 0.9, 0, { key: 'toneHole' }),
    cork: () => std(0xb58356, 0.85, 0, { key: 'cork' }),
    ivory: () => std(0xe9dfc8, 0.35, 0, { key: 'ivory' }),
    cane: () => std(0xc7a46a, 0.55, 0, { key: 'cane' }),
    thread: () => std(0x8c1c1c, 0.7, 0, { key: 'reedThread' }),
  };

  /* ------------------------------------------------------------ geometry */

  function merged(list) {
    const count = list.reduce((t, g) => t + g.attributes.position.count, 0);
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3);
    let at = 0;
    list.forEach((g) => {
      pos.set(g.attributes.position.array, at * 3);
      nor.set(g.attributes.normal.array, at * 3);
      at += g.attributes.position.count;
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    return out;
  }
  // parts gathered by material, one mesh for each
  function bits() {
    const by = {};
    const put = (m, geo) => {
      (by[m] = by[m] || []).push(geo.index ? geo.toNonIndexed() : geo);
      return geo;
    };
    const group = () => {
      const g = new T.Group();
      Object.keys(by).forEach((m) => add(g, merged(by[m]), MATS[m]()));
      return g;
    };
    return { put, group };
  }

  // the value at t along [t, value] pairs
  const along = (pairs) => (t) => {
    for (let i = 1; i < pairs.length; i++) {
      if (t <= pairs[i][0]) {
        const a = pairs[i - 1], b = pairs[i];
        return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0] || 1);
      }
    }
    return pairs[pairs.length - 1][1];
  };
  // a tube along a smooth curve with a changing radius; inside turns it inward
  function sweep(pts, rad, seg = 64, radial = 20, inside = false) {
    const curve = new T.CatmullRomCurve3(pts, false, 'centripetal');
    const fr = curve.computeFrenetFrames(seg, false);
    const r = typeof rad === 'function' ? rad : () => rad;
    const pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, p = curve.getPointAt(u), N = fr.normals[i], B = fr.binormals[i], rr = r(u);
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * PI * 2, c = -Math.cos(a), s = Math.sin(a);
        pos.push(p.x + rr * (c * N.x + s * B.x), p.y + rr * (c * N.y + s * B.y), p.z + rr * (c * N.z + s * B.z));
      }
    }
    for (let i = 1; i <= seg; i++) {
      for (let j = 1; j <= radial; j++) {
        const a = (radial + 1) * (i - 1) + (j - 1), b = (radial + 1) * i + (j - 1), c = b + 1, d = a + 1;
        if (inside) idx.push(a, d, b, b, d, c);
        else idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }
  // a solid of turning about y from [radius, height] pairs
  const turned = (pairs, seg = 28) => new T.LatheGeometry(pairs.map(([r, y]) => new T.Vector2(r, y)), seg);
  const UP = V(0, 1, 0);
  const faceTo = (geo, n) => geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, n.clone().normalize()));
  const move = (geo, p) => geo.translate(p.x, p.y, p.z);
  function rodGeo(a, b, r, seg = 8) {
    const len = a.distanceTo(b);
    const geo = new T.CylinderGeometry(r, r, len, seg);
    faceTo(geo, b.clone().sub(a));
    return move(geo, a.clone().add(b).multiplyScalar(0.5));
  }
  const ballGeo = (p, r, seg = 10) => move(new T.SphereGeometry(r, seg, Math.max(6, seg / 2)), p);
  const discGeo = (p, n, r, h, seg = 20) => move(faceTo(new T.CylinderGeometry(r, r, h, seg), n), p);
  const domeGeo = (p, n, r, flat, seg = 20) => move(faceTo(new T.SphereGeometry(r, seg, 6, 0, PI * 2, 0, PI / 2).scale(1, flat, 1), n), p);
  function ringGeo(p, n, R, r, seg = 24) {
    const geo = new T.TorusGeometry(R, r, 8, seg);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n.clone().normalize()));
    return move(geo, p);
  }
  // a flat key touch: thin along n, long along dir
  function padGeo(p, n, dir, len, wid) {
    const geo = new T.SphereGeometry(0.5, 14, 8).scale(wid, Math.min(wid, len) * 0.4, len);
    const y = n.clone().normalize(), z = dir.clone().sub(y.clone().multiplyScalar(dir.dot(y))).normalize(), x = y.clone().cross(z);
    geo.applyMatrix4(new T.Matrix4().makeBasis(x, y, z));
    return move(geo, p);
  }

  /* ------------------------------------------------------------- keywork */

  // a padded key cup standing on the surface at p, facing n
  function cup(P, p, n, r, mat) {
    n = n.clone().normalize();
    const c = (d) => p.clone().add(n.clone().multiplyScalar(d));
    P.put(mat, ringGeo(c(0.02), n, r * 0.82, r * 0.14));
    P.put(mat, discGeo(c(r * 0.3), n, r, r * 0.22));
    P.put(mat, domeGeo(c(r * 0.41), n, r * 0.92, 0.28));
    P.put(mat, ballGeo(c(r * 0.68), r * 0.13, 8));
  }
  // a mother-of-pearl button on its little cup
  function button(P, p, n, r, mat) {
    n = n.clone().normalize();
    const c = (d) => p.clone().add(n.clone().multiplyScalar(d));
    P.put(mat, rodGeo(p.clone(), c(r * 0.5), r * 0.25));
    P.put(mat, discGeo(c(r * 0.62), n, r, r * 0.34));
    P.put('pearl', domeGeo(c(r * 0.79), n, r * 0.86, 0.36));
  }
  // a long key rod with its posts
  function axle(P, a, b, r, mat, back) {
    P.put(mat, rodGeo(a, b, r));
    [a, b, a.clone().lerp(b, 0.5)].forEach((p) => {
      P.put(mat, ballGeo(p, r * 2, 8));
      if (back) P.put(mat, rodGeo(p, p.clone().add(back), r * 1.3, 6));
    });
  }

  /* ---------------------------------------------------------- saxophones */

  // Traced in the pixels of front-on product photos. s: inches a pixel, o: the
  // pixel under the bottom bow. tube: receiver, down the body, round the bow
  // and up the bell; neck: receiver to cork. Each point is [x, y, radius].
  const SAX = {
    altosax: {
      s: 0.0165, o: [330, 1612], split: 13,
      tube: [[445, 345, 30], [440, 420, 31], [425, 500, 32], [405, 590, 33], [382, 690, 35], [355, 800, 38], [330, 900, 41], [308, 1000, 43], [288, 1100, 46], [268, 1200, 49], [250, 1300, 52], [238, 1400, 54], [232, 1470, 55], [248, 1540, 56], [292, 1582, 58], [350, 1590, 60], [400, 1560, 62], [430, 1495, 66], [442, 1420, 70], [452, 1340, 72], [466, 1260, 76], [482, 1180, 84], [500, 1120, 96], [520, 1070, 112], [538, 1040, 122], [550, 1014, 134]],
      neck: [[445, 345, 30], [444, 292, 27], [434, 234, 25], [406, 190, 22], [360, 158, 20], [318, 128, 17], [292, 113, 16]],
      mouthpiece: [[292, 113], [270, 101], [225, 76], [180, 55], [142, 40]],
      cups: [[452, 398, 27], [424, 468, 30], [420, 545, 27], [408, 725, 38], [388, 815, 42], [368, 892, 38], [352, 985, 45], [322, 1068, 40], [308, 1150, 40], [295, 1232, 40], [283, 1300, 38], [262, 1392, 40], [300, 1505, 34], [360, 1525, 34]],
      bellKeys: [[440, 1272, 50], [434, 1372, 48], [412, 1462, 36]],
      pearls: [[425, 625, 17], [425, 665, 17], [423, 703, 13], [419, 743, 18], [437, 785, 18], [285, 1196, 18], [278, 1276, 20], [249, 1342, 19]],
      palm: [[474, 440, 78, 24], [480, 640, 60, 20], [492, 700, 52, 18], [466, 588, 46, 16], [200, 1112, 56, 18], [196, 1180, 56, 18], [160, 1360, 60, 30]],
      rods: [[[392, 345], [290, 1000]], [[376, 360], [268, 1070]], [[362, 690], [240, 1330]], [[408, 500], [330, 1110]], [[180, 1340], [145, 1480]]],
      guard: [[396, 1212], [455, 1232], [482, 1310], [470, 1410], [430, 1480], [388, 1430], [384, 1340]],
      hands: [700, 1270], mouth: [164, 50],
    },
    tenorsax: {
      s: 0.02136, o: [240, 1480], split: 16,
      tube: [[340, 150, 29], [336, 235, 30], [324, 320, 31], [306, 430, 33], [288, 520, 35], [266, 620, 37], [246, 720, 40], [228, 820, 42], [213, 900, 45], [198, 990, 48], [184, 1080, 50], [170, 1150, 52], [156, 1230, 55], [144, 1300, 57], [138, 1360, 58], [143, 1418, 60], [173, 1458, 62], [220, 1476, 64], [268, 1462, 68], [300, 1418, 72], [312, 1348, 76], [314, 1280, 78], [320, 1200, 80], [332, 1100, 84], [350, 1020, 92], [370, 950, 104], [398, 882, 116], [424, 836, 122], [446, 806, 126]],
      neck: [[340, 150, 29], [346, 96, 27], [338, 54, 25], [302, 34, 23], [252, 44, 21], [206, 66, 19], [170, 73, 17], [136, 71, 16]],
      mouthpiece: [[136, 71], [112, 69], [70, 60], [40, 54], [14, 50]],
      cups: [[340, 195, 24], [322, 290, 28], [314, 440, 26], [298, 515, 28], [288, 592, 28], [266, 665, 34], [252, 745, 38], [238, 828, 38], [225, 925, 42], [206, 1005, 40], [190, 1088, 42], [172, 1160, 40], [160, 1250, 38], [186, 1352, 40], [225, 1420, 36]],
      bellKeys: [[302, 1076, 44], [284, 1222, 46], [266, 1362, 40]],
      pearls: [[310, 505, 15], [307, 545, 15], [303, 573, 10], [299, 602, 15], [311, 635, 15], [179, 1052, 15], [167, 1117, 15], [139, 1167, 15]],
      palm: [[352, 300, 80, 22], [352, 520, 58, 18], [356, 580, 50, 18], [338, 470, 44, 16], [102, 1010, 56, 18], [98, 1075, 56, 18], [80, 1215, 56, 28]],
      rods: [[[296, 150], [206, 1000]], [[282, 165], [180, 1140]], [[258, 565], [140, 1300]], [[320, 420], [255, 900]], [[92, 1220], [60, 1340]]],
      guard: [[260, 1035], [312, 1085], [312, 1200], [288, 1330], [240, 1390], [232, 1240], [240, 1060]],
      hands: [590, 1110], mouth: [42, 54],
    },
    barisax: {
      s: 0.0318, o: [200, 1500], split: 31,
      // the loop at the top is part of the body tube; the neck comes off its left end
      tube: [[244, 188, 27], [245, 232, 28], [256, 266, 29], [280, 289, 30], [314, 294, 31], [343, 276, 32], [362, 244, 32], [378, 200, 32], [396, 136, 33], [405, 92, 33], [401, 58, 34], [386, 38, 34], [368, 33, 35], [352, 44, 35], [342, 68, 36], [332, 130, 37], [318, 222, 38], [304, 300, 39], [288, 400, 40], [268, 500, 42], [248, 600, 44], [230, 700, 46], [212, 800, 48], [196, 880, 50], [178, 980, 52], [162, 1060, 54], [148, 1140, 56], [135, 1220, 58], [120, 1300, 60], [113, 1362, 62], [117, 1420, 64], [136, 1460, 66], [175, 1474, 70], [224, 1454, 74], [255, 1392, 78], [272, 1312, 82], [284, 1240, 85], [306, 1120, 88], [328, 1000, 92], [356, 880, 96], [385, 760, 100], [412, 660, 104], [433, 580, 110], [456, 510, 118], [478, 466, 124], [498, 442, 128]],
      neck: [[244, 188, 28], [236, 122, 24], [216, 84, 22], [186, 68, 20], [160, 60, 19], [140, 56, 18]],
      mouthpiece: [[140, 56], [118, 54], [72, 50], [38, 50], [6, 50]],
      cups: [[272, 300, 30], [258, 380, 30], [242, 480, 32], [300, 380, 28], [328, 390, 28], [250, 600, 34], [265, 700, 38], [236, 820, 42], [220, 925, 45], [200, 1030, 45], [180, 1172, 50], [155, 1250, 46], [334, 196, 24], [342, 118, 22]],
      bellKeys: [[345, 752, 56], [320, 935, 54], [285, 1112, 56], [242, 1312, 42]],
      pearls: [[345, 360, 12], [345, 386, 12], [343, 411, 12], [348, 437, 12], [200, 956, 14], [193, 1004, 14], [180, 1042, 14]],
      palm: [[356, 300, 60, 20], [190, 600, 40, 14], [180, 640, 40, 14], [130, 1060, 46, 18], [120, 1130, 46, 18], [70, 1330, 60, 28]],
      rods: [[[300, 135], [170, 1100]], [[284, 140], [152, 1180]], [[332, 420], [222, 1000]], [[240, 600], [110, 1310]]],
      guard: [],
      hands: [420, 960], mouth: [32, 50],
    },
    sopranosax: {
      s: 0.01733, o: [105, 1500], split: 0, straight: true,
      tube: [[105, 130, 15], [105, 300, 20], [106, 500, 25], [107, 700, 30], [108, 900, 34], [108, 1100, 38], [107, 1200, 40], [105, 1300, 44], [105, 1380, 52], [105, 1438, 66], [105, 1470, 80], [105, 1492, 96]],
      neck: [],
      mouthpiece: [[105, 132], [105, 108], [105, 70], [105, 40], [105, 6]],
      cups: [[120, 560, 18], [120, 648, 25], [103, 750, 24], [103, 806, 22], [104, 868, 22], [98, 922, 20], [70, 1076, 30], [142, 1228, 22], [148, 1292, 28]],
      bellKeys: [],
      pearls: [[118, 497, 18], [117, 533, 13], [122, 569, 18], [146, 610, 16], [104, 806, 17], [105, 870, 17], [99, 923, 17]],
      palm: [[152, 440, 52, 18], [162, 480, 46, 16], [170, 520, 46, 16], [192, 668, 50, 34], [58, 985, 60, 40]],
      rods: [[[68, 300], [68, 900]], [[140, 680], [140, 1250]], [[157, 700], [159, 1300]]],
      guard: [],
      hands: [560, 870], mouth: [105, 36],
    },
  };

  function saxophone(kind, turnNeck, turn = 0) {
    const d = SAX[kind], s = d.s, P = bits();
    const at = (px, py, z = 0) => V((px - d.o[0]) * s, (d.o[1] - py) * s, z);
    // the body: the receiver down to the bow (py rising), then the bell up again
    const low = d.tube.reduce((best, q, i) => (q[1] > d.tube[best][1] ? i : best), 0);
    const top = d.tube.slice(0, low + 1).reduce((best, q, i) => (q[1] < d.tube[best][1] ? i : best), 0);
    const down = d.tube.slice(top, d.split || d.tube.length), up = d.split ? d.tube.slice(low) : [];
    const lineAt = (list, py) => {
      const l = [...list].sort((a, b) => a[1] - b[1]);
      if (py <= l[0][1]) return [l[0][0], l[0][2]];
      for (let i = 1; i < l.length; i++) {
        if (py <= l[i][1]) {
          const t = (py - l[i - 1][1]) / (l[i][1] - l[i - 1][1] || 1);
          return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][2] + (l[i][2] - l[i - 1][2]) * t];
        }
      }
      return [l[l.length - 1][0], l[l.length - 1][2]];
    };
    // a point on the front of the tube under pixel (px, py), and its normal
    const skin = (px, py, list = down, lift = 0) => {
      const [cx, r] = lineAt(list, py);
      const dx = Math.max(-r * 0.96, Math.min(r * 0.96, px - cx));
      const dz = Math.sqrt(r * r - dx * dx);
      const n = V(dx, 0, dz).normalize();
      return { p: at(px, py, dz * s).add(n.clone().multiplyScalar(lift)), n, front: r * s };
    };
    // the bell leans toward the front as it rises
    const n = d.tube.length;
    const lean = (i) => (d.split && i > d.split + 2 ? ((i - d.split - 2) / (n - d.split - 3)) ** 1.6 * 55 * s : 0);
    const tubePts = d.tube.map((q, i) => at(q[0], q[1], lean(i)));
    const curve = new T.CatmullRomCurve3(tubePts, false, 'centripetal');
    const radii = d.tube.map((q) => q[2] * s);
    // radius by arc length
    const lens = [0];
    for (let i = 1; i < tubePts.length; i++) lens.push(lens[i - 1] + tubePts[i].distanceTo(tubePts[i - 1]));
    const rad = along(lens.map((l, i) => [l / lens[lens.length - 1], radii[i]]));
    P.put('brass', sweep(tubePts, rad, 140, 28));
    // the bell: a darker inside, and the rolled rim
    const from = d.straight ? 0.85 : 0.8;
    const tail = Array.from({ length: 21 }, (_, j) => curve.getPointAt(from + (j / 20) * (1 - from)));
    P.put('inner', sweep(tail, (u) => rad(from + u * (1 - from)) - 0.05, 30, 28, true));
    const end = curve.getPointAt(1), dir = curve.getTangentAt(1);
    const rimR = radii[radii.length - 1];
    P.put('brass', ringGeo(end, dir, rimR, 0.11 * Math.min(1.4, rimR / 2), 48));
    // ferrules where the bow is joined
    if (d.split) [d.split - 2, low + 3].forEach((i) => {
      const u = lens[i] / lens[lens.length - 1];
      P.put('brass', ringGeo(tubePts[i], curve.getTangentAt(u), radii[i] * 1.02, 0.09, 36));
    });
    // neck: in the plane for showing, or turned back to the player (turn: and
    // across, so the body of the horn sits off to the player's right)
    const receiver = at(d.tube[0][0], d.tube[0][1]);
    const swing = (p) => {
      if (!turnNeck) return p;
      const back = receiver.x - p.x, across = p.z - receiver.z, c = Math.cos(turn), sn = Math.sin(turn);
      return V(receiver.x + back * sn - across * c, p.y, receiver.z - back * c - across * sn);
    };
    if (d.neck.length) {
      const pts = d.neck.map((q) => swing(at(q[0], q[1])));
      P.put('brass', sweep(pts, along(d.neck.map((q, i) => [i / (d.neck.length - 1), q[2] * s])), 56, 20));
      P.put('brass', ringGeo(receiver.clone().add(V(0, 0.2, 0)), V(0, 1, 0), d.tube[0][2] * s * 1.05, 0.12));
      // the neck screw and the octave key along the top of the neck
      P.put('brass', rodGeo(receiver.clone().add(V(0.35, -0.1, 0.3)), receiver.clone().add(V(1.0, -0.1, 0.6)), 0.08));
      P.put('brass', ballGeo(receiver.clone().add(V(1.05, -0.1, 0.62)), 0.18));
      const over = d.neck.slice(1, -1).map((q) => swing(at(q[0], q[1])).add(V(0, q[2] * s + 0.12, 0.08)));
      if (over.length > 1) P.put('brass', sweep(over, 0.07, 24, 6));
      cup(P, over[0].clone(), V(0.2, 0.3, 1), 0.28, 'brass');
    }
    // mouthpiece, ligature and reed
    const mp = d.mouthpiece.map((q) => swing(at(q[0], q[1])));
    const big = kind === 'barisax' ? 1.3 : kind === 'tenorsax' ? 1.12 : 1;
    P.put('cork', sweep([mp[0], mp[1]], 0.34 * big, 4, 16));
    P.put('black', sweep(mp.slice(1), along([[0, 0.5 * big], [0.35, 0.5 * big], [0.65, 0.4 * big], [1, 0.07]]), 24, 16));
    const lig = mp[1].clone().lerp(mp[2], 0.75), ligDir = mp[2].clone().sub(mp[1]).normalize();
    P.put('brass', discGeo(lig, ligDir, 0.54 * big, 0.55 * big, 20));
    const under = ligDir.clone().cross(V(0, 0, 1)).normalize();
    if (under.y > 0) under.negate();
    P.put('brass', ballGeo(lig.clone().add(under.clone().multiplyScalar(0.62 * big)), 0.14 * big));
    P.put('cane', rodGeo(mp[2].clone().add(under.clone().multiplyScalar(0.4 * big)), mp[mp.length - 1].clone().add(under.clone().multiplyScalar(0.09)), 0.1 * big, 6));
    // key rods with their posts, standing just off the front of the body
    const rodAt = d.rods.map(([a, b]) => [a, b].map(([px, py]) => at(px, py, lineAt(down, py)[1] * s + 0.22)));
    rodAt.forEach(([a, b], i) => {
      axle(P, a, b, 0.075, 'brass', V(0, 0, -0.45));
      // a second, finer rod runs alongside most of them
      if (i < 3) {
        const off = V(i ? -0.2 : 0.2, 0, -0.14);
        axle(P, a.clone().lerp(b, 0.08).add(off), a.clone().lerp(b, 0.7).add(off), 0.05, 'brass');
      }
    });
    // key cups, each with its arm back to the nearest rod
    d.cups.forEach(([px, py, r]) => {
      const k = skin(px, py, down);
      cup(P, k.p, k.n, r * s * 1.08, 'brass');
      let best = null;
      rodAt.forEach(([a, b]) => {
        if (k.p.y < Math.min(a.y, b.y) || k.p.y > Math.max(a.y, b.y)) return;
        const q = a.clone().lerp(b, (k.p.y - a.y) / (b.y - a.y || 1));
        const dist = Math.abs(q.x - k.p.x);
        if (dist < 3 && (!best || dist < best[1])) best = [q, dist];
      });
      if (best) P.put('brass', rodGeo(best[0], k.p.clone().add(k.n.clone().multiplyScalar(r * s * 0.55)), 0.065, 6));
    });
    // the big low keys on the bell, with their wire guard
    d.bellKeys.forEach(([px, py, r]) => {
      const k = skin(px, py, up.length ? up : down);
      const nn = k.n.clone().add(V(-0.35, 0, 0.3)).normalize();
      cup(P, k.p, nn, r * s, 'brass');
      if (kind === 'barisax') {
        P.put('brass', ringGeo(k.p.clone().add(nn.clone().multiplyScalar(r * s * 0.7)), nn, r * s * 1.05, 0.08));
        P.put('brass', rodGeo(k.p.clone().add(V(-r * s, 0.2, 0.3)), k.p.clone().add(V(r * s * 1.2, -0.4, 0.3)), 0.1));
      }
    });
    if (d.guard.length) {
      const wire = d.guard.map(([px, py]) => skin(px, py, up, 0.55).p);
      P.put('brass', sweep([...wire, wire[0]], 0.09, 60, 8));
      wire.filter((q, i) => i % 2 === 0).forEach((q) => P.put('brass', rodGeo(q, q.clone().add(V(0, 0, -0.55)), 0.08, 6)));
    }
    // pearl touches and the side and palm keys
    d.pearls.forEach(([px, py, r]) => {
      const k = skin(px, py, down, 0.12);
      button(P, k.p, V(k.n.x * 0.4, 0, 1), r * s * 1.05, 'brass');
    });
    d.palm.forEach(([px, py, len, wid], i) => {
      const [cx] = lineAt(down, py);
      const side = px > cx ? 1 : -1;
      const k = skin(px, py, down, 0.3);
      const q = at(px, py, Math.max(0.2, lineAt(down, py)[1] * s * 0.7));
      const tilt = V(side * 0.28, 1, 0);
      P.put('brass', padGeo(q, V(side * 0.55, 0.1, 1), tilt, len * s, wid * s));
      P.put('brass', rodGeo(q.clone().add(V(0, len * s * 0.4, -0.1)), at(cx + side * 10, py - len * 0.7, k.front), 0.07, 6));
      if (i === 0) P.put('brass', ballGeo(q.clone().add(V(0, len * s * 0.45, 0)), 0.12));
    });
    // thumb rest and strap ring on the back
    const [hy, ry] = d.hands;
    const hx = lineAt(down, hy), rx = lineAt(down, ry);
    const hook = at(hx[0], hy + 60, -hx[1] * s - 0.25);
    P.put('brass', ringGeo(hook, V(0, 1, 0), 0.28, 0.07));
    P.put('black', padGeo(at(rx[0] - rx[1] * 0.5, ry, -rx[1] * s - 0.15), V(0, 0, -1), V(1, 0.2, 0), 0.9, 0.4));
    const g = P.group();
    const box = new T.Box3().setFromObject(g);
    g.userData.height = box.max.y - Math.min(0, box.min.y);
    g.userData.mouth = swing(at(d.mouth[0], d.mouth[1])).toArray();
    g.userData.hands = {
      L: [(hx[0] - d.o[0]) * s + 1.35, (d.o[1] - hy) * s, 0.4],
      R: [(rx[0] - d.o[0]) * s - 1.7, (d.o[1] - ry) * s, 0.3],
    };
    g.userData.hook = hook.toArray();
    return g;
  }

  /* ----------------------------------------------- straight woodwinds */

  // a point on a turned body at height y, a quarter turns round from the front
  const onBody = (rad, y, a, lift = 0) => {
    const n = V(Math.sin(a), 0, Math.cos(a));
    return { p: V(0, y, 0).add(n.clone().multiplyScalar(rad(y) + lift)), n };
  };
  const profile = (pairs) => along(pairs.map(([r, y]) => [y, r]));
  const rings = (P, rad, ys, mat, r = 0.06) => ys.forEach((y) => P.put(mat, ringGeo(V(0, y, 0), UP, rad(y) + r * 0.6, r, 36)));
  // an open tone hole in its silver ring
  function hole(P, rad, y, a = 0, r = 0.24) {
    const k = onBody(rad, y, a);
    P.put('hole', discGeo(k.p.clone().add(k.n.clone().multiplyScalar(0.03)), k.n, r * 0.8, 0.06, 16));
    P.put('silver', ringGeo(k.p.clone().add(k.n.clone().multiplyScalar(0.07)), k.n, r, 0.07, 20));
  }
  // cups down a body, each on an arm from a rod standing off at angle from
  function cupsOn(P, rad, list, rod, mat = 'silver') {
    list.forEach(([y, a, r]) => {
      const k = onBody(rad, y, a);
      cup(P, k.p, k.n, r, mat);
      const q = onBody(rad, y - r * 0.4, rod, 0.2);
      P.put(mat, rodGeo(q.p, k.p.clone().add(k.n.clone().multiplyScalar(r * 0.5)), 0.05, 6));
    });
  }
  const rodsOn = (P, rad, list, mat = 'silver') => list.forEach(([y0, y1, a, lift]) => {
    const A = onBody(rad, y0, a, lift || 0.2), B = onBody(rad, y1, a, lift || 0.2);
    axle(P, A.p, B.p, 0.055, mat, A.n.clone().multiplyScalar(-(lift || 0.2)));
  });
  const paddles = (P, rad, list, mat = 'silver') => list.forEach(([y, a, len, wid]) => {
    const k = onBody(rad, y, a, 0.26);
    P.put(mat, padGeo(k.p, k.n, V(0, 1, 0), len, wid));
    P.put(mat, rodGeo(k.p, onBody(rad, y - len * 0.3, a * 0.5, 0.05).p, 0.045, 6));
  });

  function flute(piccolo) {
    const P = bits();
    const L = piccolo ? 12.6 : 26.5, k = L / 26.5, R = piccolo ? 0.33 : 0.38;
    const body = piccolo ? 'wood' : 'silver';
    const rad = profile(piccolo
      ? [[R * 0.85, 0], [R, 1], [R * 1.02, L * 0.7], [R * 0.95, L - 0.3]]
      : [[R * 1.04, 0], [R, 1], [R, L * 0.72], [R * 0.97, L * 0.85], [R * 0.9, L]]);
    P.put(body, turned([[0.001, 0], [rad(0), 0.001], [rad(1), 1], [rad(L * 0.72), L * 0.72], [rad(L * 0.85), L * 0.85], [rad(L - 0.4), L - 0.4], [0.001, L - 0.4]]));
    // crown, joints and foot
    P.put('silver', turned([[0.001, L - 0.45], [R * 1.08, L - 0.45], [R * 1.08, L - 0.15], [R * 0.8, L], [0.001, L]]));
    rings(P, rad, (piccolo ? [L * 0.7] : [19.1, 17.6, 4.1, 0.15]), 'silver');
    // lip plate with the embouchure hole, facing the player's lips
    const mouth = L - (piccolo ? 1.7 : 2.8);
    const plate = new T.SphereGeometry(1, 24, 12).scale(0.5 * (piccolo ? 0.7 : 1), 1.15 * (piccolo ? 0.6 : 1), 0.16);
    P.put('silver', move(plate, V(0, mouth, R + 0.04)));
    P.put('hole', discGeo(V(0, mouth - 0.05, R + 0.19), V(0, 0, 1), 0.2 * (piccolo ? 0.7 : 1), 0.04, 16));
    // closed-hole cups down the front, on rods along the player's side
    const y = (v) => v * k;
    cupsOn(P, rad, [13.5, 12.4, 11.7, 10.5, 9.9, 8.9, 8.0, 6.8, 5.6, 4.6].map((v, i) => [y(v), i < 3 ? 0.1 : 0, (i % 3 === 1 ? 0.28 : 0.4) * (piccolo ? 0.7 : 1)]), -1.2);
    rodsOn(P, rad, [[y(2.4), y(16.3), -1.2, 0.24], [y(4.4), y(14), -1.7, 0.18]]);
    paddles(P, rad, [[y(14.6), -0.7, 1.0 * k, 0.45], [y(15.4), 0.5, 0.8 * k, 0.35]]);
    if (!piccolo) {
      // foot keys, thumb keys and the finger hook
      cupsOn(P, rad, [[3.3, 0, 0.42], [2.3, 0, 0.42]], -1.2);
      paddles(P, rad, [[1.2, 0.9, 1.3, 0.34], [2.0, 1.3, 1.1, 0.3], [13.2, PI, 1.4, 0.55], [12, PI - 0.4, 1, 0.4]]);
      P.put('silver', sweep([V(R, 11.4, 0), V(R + 0.55, 11.6, 0.1), V(R + 0.6, 11.05, 0.15)], 0.09, 12, 8));
    }
    const g = P.group();
    g.userData = { height: L, mouth: [0, mouth, R + 0.55], hands: { L: [0, mouth - 11.2 * k, -0.8], R: [0, mouth - 16 * k, -1] } };
    return g;
  }

  // double reeds: the oboe, and the cor anglais with its bulb bell and crook
  function oboe(english) {
    const P = bits();
    const L = english ? 29.5 : 25.4;
    const rad = profile(english
      ? [[0.62, 0], [0.98, 0.7], [1.14, 2], [0.9, 3.6], [0.56, 4.8], [0.5, 9], [0.44, 18], [0.4, 27], [0.5, 28.6], [0.4, L]]
      : [[0.95, 0], [0.86, 0.35], [0.66, 1.4], [0.52, 3], [0.44, 7], [0.4, 14], [0.36, 21], [0.3, 24], [0.5, 24.6], [0.46, L]]);
    const prof = [[0.001, 0.06]];
    for (let i = 0; i <= 60; i++) prof.push([rad((i / 60) * L), (i / 60) * L]);
    prof.push([0.001, L]);
    P.put('wood', turned(prof));
    rings(P, rad, english ? [4.8, 16.2, 27.4] : [0.1, 6.4, 15, 23.9], 'silver');
    // the reed: staple, thread and cane, on a bent bocal for the cor anglais
    let tip;
    if (english) {
      const c = [V(0, L, 0), V(0, L + 0.9, 0), V(0, L + 1.7, -0.45), V(0, L + 2.05, -1.25)];
      P.put('silver', sweep(c, along([[0, 0.2], [1, 0.12]]), 20, 10));
      tip = V(0, L + 2.5, -2.35);
      P.put('thread', rodGeo(c[3], c[3].clone().lerp(tip, 0.4), 0.14));
      P.put('cane', sweep([c[3].clone().lerp(tip, 0.4), tip], along([[0, 0.14], [1, 0.05]]), 6, 10));
    } else {
      tip = V(0, L + 2.3, 0);
      P.put('cork', rodGeo(V(0, L, 0), V(0, L + 0.5, 0), 0.2));
      P.put('silver', rodGeo(V(0, L + 0.4, 0), V(0, L + 1.1, 0), 0.13));
      P.put('thread', rodGeo(V(0, L + 0.9, 0), V(0, L + 1.55, 0), 0.16));
      P.put('cane', sweep([V(0, L + 1.55, 0), tip], along([[0, 0.14], [1, 0.05]]), 6, 10));
    }
    // dense keywork: two hands of covered cups with rods down both sides
    const k = (L - (english ? 4 : 0)) / 25.4, y = (v) => v * k + (english ? 3.6 : 0);
    cupsOn(P, rad, [[y(22), 0, 0.22], [y(20.8), 0.3, 0.2], [y(19.8), 0, 0.3], [y(18.4), 0, 0.3], [y(17), -0.3, 0.3], [y(14.6), 0, 0.3], [y(13.1), 0, 0.3], [y(11.8), 0.2, 0.3], [y(8.8), -0.4, 0.34], [y(6.3), 0.5, 0.34], [y(4.4), -0.2, 0.36]], -1.25);
    hole(P, rad, y(16), 0, 0.16);
    hole(P, rad, y(10.4), 0, 0.18);
    // the little touches that crowd an oboe's sides
    [[23, 0.9], [21.4, -0.8], [19.2, 0.75], [17.7, 0.85], [16.4, -0.85], [13.8, 0.8], [12.4, -0.9], [9.7, 0.7], [7.6, 0.75], [5.4, -0.95], [3.4, 0.55]].forEach(([v, a]) => {
      const k = onBody(rad, y(v), a);
      cup(P, k.p, k.n, 0.19, 'silver');
      P.put('silver', rodGeo(k.p.clone().add(k.n.clone().multiplyScalar(0.1)), onBody(rad, y(v) - 0.5, a * 1.6, 0.18).p, 0.045, 6));
    });
    rodsOn(P, rad, [[y(11), y(23.4), -1.25, 0.2], [y(3.2), y(13), -1.65, 0.18], [y(2.4), y(10), 1.3, 0.2], [y(12.5), y(22.6), 1.7, 0.18], [y(15), y(21), 0.85, 0.14]]);
    paddles(P, rad, [[y(16.2), 1.5, 1.1, 0.28], [y(15.3), 1.1, 0.9, 0.3], [y(9.4), -1.0, 1.1, 0.3], [y(8), -1.45, 1.2, 0.3], [y(7), 1.2, 1.3, 0.34], [y(23), 1.4, 0.9, 0.3], [y(21.6), PI, 1.1, 0.4]]);
    const g = P.group();
    g.userData = {
      height: tip.y,
      mouth: english ? [0, tip.y - 0.2, tip.z + 0.35] : [0, tip.y - 0.4, 0],
      hands: english ? { L: [1.1, L * 0.62, -0.3], R: [-1.1, L * 0.4, -0.3] } : { L: [1.0, L * 0.64, -0.3], R: [-1.0, L * 0.39, -0.3] },
    };
    return g;
  }

  function clarinet() {
    const P = bits();
    const L = 26;
    const rad = profile([[1.37, 0], [1.16, 0.45], [0.86, 1.6], [0.7, 3], [0.66, 4.2], [0.65, 8], [0.61, 12], [0.58, 16], [0.58, 21], [0.62, 21.6], [0.62, 23.3]]);
    const prof = [[1.28, 0.05], [1.37, 0.001]];
    for (let i = 1; i <= 60; i++) prof.push([rad((i / 60) * 23.3), (i / 60) * 23.3]);
    prof.push([0.001, 23.3]);
    P.put('wood', turned(prof));
    // mouthpiece: a beak that flattens on the player's side, with reed and ligature
    P.put('black', turned([[0.001, 23.3], [0.54, 23.3], [0.52, 24.2], [0.46, 24.9], [0.32, 25.6], [0.16, 26], [0.001, 26]]));
    P.put('cane', rodGeo(V(0, 23.6, -0.5), V(0, 25.9, -0.14), 0.15, 6));
    P.put('silver', turned([[0.56, 23.55], [0.59, 23.65], [0.58, 24.5], [0.54, 24.6]]));
    P.put('silver', ballGeo(V(0.3, 24.05, -0.55), 0.14));
    rings(P, rad, [3.4, 3.9, 13.3, 20.8, 23.2], 'silver', 0.09);
    // open rings for the fingers, covered keys and their rods
    [16.3, 15.0, 12.4, 11.6, 10.4, 9.5].forEach((y) => hole(P, rad, y, 0, 0.27));
    cupsOn(P, rad, [[17.9, -0.35, 0.34], [18.9, 0.1, 0.24], [13.6, -0.5, 0.3], [8.2, -0.45, 0.4], [6.9, 0.35, 0.4], [5.3, -0.3, 0.44], [14.2, 0.6, 0.26]], -1.3);
    rodsOn(P, rad, [[11.2, 20, -1.3, 0.2], [4.6, 13, -1.75, 0.18], [4.8, 12, 1.35, 0.2], [13.8, 19.5, 1.3, 0.18]]);
    paddles(P, rad, [[19.4, 0, 1.3, 0.34], [18.4, 1.45, 1.2, 0.3], [17.2, 1.6, 1.1, 0.3], [14.4, -1.45, 1.1, 0.3], [9.0, -1.1, 1.6, 0.36], [8.2, -1.5, 1.5, 0.32], [8.4, 1.2, 1.5, 0.4], [7.5, 1.55, 1.4, 0.36], [20.3, PI, 1.2, 0.4]]);
    const g = P.group();
    g.userData = { height: L, mouth: [0, L - 0.55, -0.1], hands: { L: [1.0, 16.2, -0.3], R: [-1.0, 10.6, -0.3] } };
    return g;
  }

  // bass and contra-alto clarinets: black body, silver crook, bow and upturned bell
  function bassClarinet(contra) {
    const P = bits();
    const k = contra ? 1.36 : 1;
    const y0 = 4.2 * k, y1 = 37 * k, r = 0.78 * k;
    const rad = () => r;
    P.put('wood', turned([[0.001, y0], [r * 1.04, y0], [r, y0 + 1], [r, y1 - 0.8], [r * 1.05, y1], [0.001, y1]]));
    rings(P, rad, [y0 + 0.3, y0 + 12 * k, y1 - 9 * k, y1 - 0.4], 'silver', 0.12);
    // the crook over to the player, mouthpiece tipped down
    const crook = [V(0, y1, 0), V(0, y1 + 1.3 * k, 0), V(0, y1 + 2.2 * k, -0.9 * k), V(0, y1 + 1.9 * k, -2.2 * k), V(0, y1 + 1.2 * k, -3.2 * k), V(0, y1 + 1.15 * k, -4.0 * k)];
    P.put('silver', sweep(crook, along([[0, 0.48 * k], [1, 0.36 * k]]), 40, 16));
    const tip = V(0, y1 + 1.75 * k, -6.2 * k);
    P.put('black', sweep([crook[5], crook[5].clone().lerp(tip, 0.55), tip], along([[0, 0.55], [0.55, 0.45], [1, 0.1]]), 20, 16));
    const lig = crook[5].clone().lerp(tip, 0.3);
    P.put('silver', discGeo(lig, tip.clone().sub(crook[5]).normalize(), 0.6, 0.55));
    // the bow under the body and the bell turned up to the front
    const bow = [V(0, y0, 0), V(0, y0 - 2.2 * k, 0.1), V(0, y0 - 3.2 * k, 1.3 * k), V(0, y0 - 2.6 * k, 2.8 * k), V(0, y0 - 0.6 * k, 3.4 * k)];
    P.put('silver', sweep(bow, along([[0, r], [1, r * 1.15]]), 40, 24));
    const up = [bow[4], V(0, y0 + 4 * k, 3.7 * k), V(0, y0 + 8 * k, 4.2 * k), V(0, y0 + 10.6 * k, 4.9 * k)];
    const flare = along([[0, r * 1.15], [0.5, r * 1.4], [0.8, r * 1.9], [1, r * 3]]);
    P.put('silver', sweep(up, flare, 40, 28));
    P.put('silver', sweep(up.slice(2), (u) => flare(0.62 + u * 0.38) - 0.05, 20, 28, true));
    const curve = new T.CatmullRomCurve3(up, false, 'centripetal');
    P.put('silver', ringGeo(curve.getPointAt(1), curve.getTangentAt(1), r * 3, 0.12, 40));
    P.put('silver', ringGeo(bow[4], V(0, 1, 0.1), r * 1.18, 0.14, 32));
    // floor peg behind the bow
    P.put('silver', rodGeo(V(0, y0 - 1.6 * k, -0.2), V(0, 0.5, -0.4), 0.18));
    P.put('black', ballGeo(V(0, 0.45, -0.4), 0.45, 14));
    // keywork
    const Y = (v) => y0 + (y1 - y0) * v;
    cupsOn(P, rad, [[Y(0.9), 0.2, 0.36], [Y(0.84), -0.2, 0.4], [Y(0.7), 0, 0.5], [Y(0.63), 0, 0.5], [Y(0.56), 0, 0.5], [Y(0.45), 0, 0.55], [Y(0.38), 0, 0.55], [Y(0.31), 0, 0.55], [Y(0.2), 0.5, 0.65], [Y(0.11), -0.4, 0.7], [Y(0.03), 0.2, 0.7]], -1.25);
    rodsOn(P, rad, [[Y(0.05), Y(0.6), -1.25, 0.3], [Y(0.4), Y(0.97), -1.65, 0.26], [Y(0.06), Y(0.5), 1.3, 0.3], [Y(0.55), Y(0.92), 1.35, 0.26]]);
    paddles(P, rad, [[Y(0.94), 0, 1.8, 0.5], [Y(0.78), 1.4, 1.8, 0.45], [Y(0.5), -1.2, 2, 0.5], [Y(0.26), 1.3, 2.4, 0.55], [Y(0.24), -1.3, 2.2, 0.55]]);
    const g = P.group();
    g.userData = { height: y1 + 2.4 * k, mouth: tip.toArray(), hands: { L: [1.1, Y(0.6), -0.3], R: [-1.1, Y(0.34), -0.3] } };
    return g;
  }

  // the bassoon: boot, wing joint, long joint and bell; the crook reaches to +z
  function bassoon() {
    const P = bits();
    // the boot: an oval shell round both bores, with its silver end
    const oval = (geo) => geo.scale(0.78, 1, 1.05);
    P.put('silver', oval(turned([[0.001, 0], [0.82, 0], [1.05, 0.3], [1.3, 2.3], [0.001, 2.3]], 32)));
    P.put('maple', oval(turned([[1.28, 2.2], [1.33, 6], [1.36, 16.6], [1.28, 17], [0.001, 17]], 32)));
    P.put('silver', oval(turned([[1.38, 16.3], [1.4, 17.3]], 32)));
    // long joint and bell at the front, wing joint toward the player
    const tube = (z, pairs, mat) => P.put(mat, turned(pairs).translate(0, 0, z));
    tube(-0.72, [[0.76, 16.8], [0.86, 28], [0.98, 40]], 'maple');
    tube(-0.72, [[1.02, 39.4], [1.05, 40.8]], 'silver');
    tube(-0.72, [[0.98, 40.8], [1.02, 44], [1.18, 48.5], [1.04, 52.4]], 'maple');
    tube(-0.72, [[0.001, 52.4], [1.3, 52.4], [1.34, 52.9], [1.2, 53.2], [0.7, 53.2], [0.001, 53.1]], 'ivory');
    tube(0.72, [[0.72, 16.8], [0.62, 26], [0.54, 35], [0.001, 35]], 'maple');
    tube(0.72, [[0.62, 34.2], [0.6, 35.3], [0.001, 35.3]], 'silver');
    // the crook: up from the wing joint, over and down to the reed
    const crook = [V(0, 35.3, 0.72), V(0, 37.3, 1.0), V(0, 38.2, 1.9), V(0, 37.6, 2.9), V(0, 35.6, 3.5)];
    P.put('silver', sweep(crook, along([[0, 0.26], [1, 0.11]]), 40, 12));
    const tip = V(0, 33.5, 4.2);
    P.put('thread', rodGeo(crook[4], crook[4].clone().lerp(tip, 0.35), 0.17));
    P.put('cane', sweep([crook[4].clone().lerp(tip, 0.35), tip], along([[0, 0.17], [1, 0.06]]), 6, 10));
    // keywork down the finger side (-x)
    const at = (y, z, x) => V(-x, y, z);
    const cups = [[50, -0.72, 1.16, 0.5], [34, -0.72, 0.94, 0.36], [31.5, 0.72, 0.62, 0.3], [29, -0.72, 0.9, 0.4], [27, 0.72, 0.64, 0.3], [25, 0.72, 0.66, 0.3], [21, -0.72, 0.84, 0.36], [19, 0.4, 0.9, 0.42], [14, -0.3, 1.04, 0.55], [11, 0.5, 1.04, 0.4], [8, -0.4, 1.02, 0.52], [5, 0.1, 1.0, 0.6], [3.4, -0.6, 0.98, 0.4]];
    cups.forEach(([y, z, x, r]) => {
      cup(P, at(y, z, x - 0.05), V(-1, 0, 0), r * 1.3, 'silver');
      P.put('silver', rodGeo(at(y, z, x + r * 0.5), at(y - 1.1, z + 0.55, x + 0.22), 0.06, 6));
    });
    [[18, 37, -0.3, 1.15], [20, 33, 0.25, 1.05], [23, 48, -0.95, 1.12], [3, 15, 0.45, 1.3], [5, 14, -0.75, 1.28], [21, 34, 1.15, 0.85], [36, 50, -0.55, 1.2]]
      .forEach(([y0, y1, z, x]) => axle(P, at(y0, z, x), at(y1, z, x), 0.07, 'silver', V(0.25, 0, 0)));
    [[31, 0.1, 2.2, 0.3], [23, 0.2, 1.8, 0.34], [15.6, 0.55, 2, 0.4], [9.6, -0.7, 2.4, 0.34], [6.6, -0.85, 2, 0.3], [27.5, -0.25, 2.6, 0.42], [26, 0.95, 1.7, 0.4], [21.8, 0.6, 2.2, 0.38], [12.2, 0.1, 2.6, 0.44], [33, -0.95, 1.6, 0.3], [43, -0.55, 2.4, 0.3]].forEach(([y, z, len, wid]) => {
      P.put('silver', padGeo(at(y, z, 1.42), V(-1, 0, 0), V(0, 1, 0.12), len, wid));
    });
    // thumb keys on the player's side, and the hand rest
    [[30, 1.36], [27, 1.38], [24, 1.4], [12, 1.45]].forEach(([y, z]) => cup(P, V(0.2, y, z - 0.08), V(0, 0, 1), 0.3, 'silver'));
    axle(P, V(0.55, 20, 1.3), V(0.55, 34, 1.25), 0.07, 'silver', V(0, 0, -0.25));
    P.put('black', sweep([V(-1.0, 13.6, 0.6), V(-1.6, 13.3, 1.0), V(-1.8, 14.4, 1.2), V(-1.5, 15.2, 1.1)], 0.22, 16, 10));
    const g = P.group();
    g.userData = { height: 53.2, mouth: [0, 33.9, 4.05], hands: { L: [-1.8, 27, 0.6], R: [2.4, 15, 0.2] } };
    return g;
  }

  // contrabassoon: four bores folded side by side, metal bell at the front
  function contrabassoon() {
    const P = bits();
    const L = 60;
    const rr = [0.9, 1.1, 1.3, 1.5], hh = [0.62, 0.8, 0.92, 0.84], xs = [-3.2, -1.1, 1.3, 4.0];
    rr.forEach((r, i) => P.put('maple', turned([[0.001, L * 0.12], [r, L * 0.12], [r, L * hh[i]], [0.001, L * hh[i]]]).translate(xs[i], 0, 0)));
    for (let i = 0; i < 3; i++) {
      const top = i % 2 === 1, y = top ? Math.min(hh[i], hh[i + 1]) * L : L * 0.12;
      const c = (xs[i] + xs[i + 1]) / 2, R = (xs[i + 1] - xs[i]) / 2, d = top ? 1 : -1;
      const arc = Array.from({ length: 9 }, (_, j) => {
        const a = PI - (j / 8) * PI;
        return V(c + Math.cos(a) * R, y + d * Math.sin(a) * R, 0);
      });
      P.put(i === 1 ? 'silver' : 'maple', sweep(arc, along([[0, rr[i]], [1, rr[i + 1]]]), 30, 20));
    }
    rr.forEach((r, i) => [L * 0.14, L * hh[i] - 0.4].forEach((y) => P.put('silver', ringGeo(V(xs[i], y, 0), UP, r + 0.05, 0.14, 32))));
    // the metal bell turned down, and the crook
    const bell = [V(xs[3], L * 0.84, 0), V(xs[3], L * 0.89, 0.6), V(xs[3], L * 0.86, 2.6), V(xs[3], L * 0.72, 3.2)];
    P.put('brass', sweep(bell, along([[0, 1.5], [0.7, 1.9], [1, 3.6]]), 40, 28));
    P.put('brass', ringGeo(bell[3], V(0, -1, 0.15), 3.6, 0.14, 48));
    const crook = [V(xs[0], L * 0.62, 0), V(xs[0], L * 0.68, 0.8), V(xs[0] - 1, L * 0.73, 2.6), V(xs[0] - 1.4, L * 0.72, 5)];
    P.put('silver', sweep(crook, along([[0, 0.3], [1, 0.14]]), 30, 12));
    P.put('cane', rodGeo(crook[3], crook[3].clone().add(V(-0.2, -0.5, 1.6)), 0.13));
    P.put('black', turned([[0.001, 0], [0.8, 0], [0.8, 0.5], [0.001, 0.5]]));
    P.put('silver', rodGeo(V(0, 0.4, 0), V(0, L * 0.09, 0), 0.3));
    P.put('silver', rodGeo(V(xs[0], L * 0.1, 0.6), V(xs[3], L * 0.1, 0.6), 0.25));
    [[1, 6], [2, 8], [0, 4]].forEach(([i, n]) => {
      for (let j = 0; j < n; j++) cup(P, V(xs[i], L * (0.2 + (j * 0.42) / n), rr[i] - 0.04), V(0, 0, 1), 0.55, 'silver');
      axle(P, V(xs[i] + rr[i] * 0.7, L * 0.16, rr[i] * 0.85), V(xs[i] + rr[i] * 0.7, L * 0.6, rr[i] * 0.85), 0.08, 'silver', V(0, 0, -0.3));
    });
    const g = P.group();
    g.userData = { height: L, mouth: crook[3].toArray(), hands: { L: [-1.8, L * 0.5, 0.6], R: [2.4, L * 0.3, 0.2] } };
    return g;
  }

  // recorder and kaval: turned boxwood with plain finger holes
  function recorder(kaval) {
    const P = bits();
    const L = kaval ? 27 : 13;
    const rad = profile(kaval ? [[0.46, 0], [0.42, 2], [0.42, L - 2], [0.45, L]] : [[0.62, 0], [0.45, 0.9], [0.42, 2], [0.56, 9.6], [0.6, 10], [0.5, 11], [0.3, L]]);
    const prof = [[0.001, 0.05]];
    for (let i = 0; i <= 48; i++) prof.push([rad((i / 48) * L), (i / 48) * L]);
    prof.push([0.001, L]);
    P.put('boxwood', turned(prof));
    rings(P, rad, kaval ? [1.2, L * 0.36, L * 0.68, L - 0.4] : [1.3, 10.2], 'ivory', 0.07);
    const holes = kaval ? [0.14, 0.2, 0.26, 0.34, 0.4, 0.46, 0.52] : [0.2, 0.27, 0.34, 0.42, 0.5, 0.58, 0.65];
    holes.forEach((v) => {
      const k = onBody(rad, L * v, 0);
      P.put('hole', discGeo(k.p, k.n, 0.14, 0.06, 14));
    });
    if (!kaval) P.put('hole', move(new T.BoxGeometry(0.45, 0.3, 0.1), V(0, 10.6, rad(10.6))));
    const g = P.group();
    g.userData = { height: L, mouth: [0, L - 0.4, 0], hands: { L: [0.8, L * 0.55, -0.2], R: [-0.8, L * 0.28, -0.2] } };
    return g;
  }

  const MAKE = {
    altosax: (o) => saxophone('altosax', o.held, o.turn),
    tenorsax: (o) => saxophone('tenorsax', o.held, o.turn),
    barisax: (o) => saxophone('barisax', o.held, o.turn),
    sopranosax: (o) => saxophone('sopranosax', o.held, o.turn),
    flute: () => flute(false),
    piccolo: () => flute(true),
    oboe: () => oboe(false),
    english: () => oboe(true),
    clarinet: () => clarinet(),
    bassclar: () => bassClarinet(false),
    contraclar: () => bassClarinet(true),
    bassoon: () => bassoon(),
    contrabassoon: () => contrabassoon(),
    recorder: () => recorder(false),
    kaval: () => recorder(true),
  };
  // held: the sax neck is turned back to the player's mouth; turn: radians across
  const windBody = (kind, opts = {}) => (MAKE[kind] || MAKE.clarinet)(opts);
  // the footprint of each lying down, real size: [across, along] in inches
  const FLAT = {
    altosax: [9, 27], tenorsax: [12, 33], barisax: [19, 49], sopranosax: [4, 26],
    clarinet: [3, 26], bassclar: [14, 40], contraclar: [19, 54], flute: [2, 27], piccolo: [1.5, 13],
    oboe: [2.5, 28], english: [3, 32], bassoon: [4, 54], contrabassoon: [13, 56], recorder: [2, 13], kaval: [1.5, 27],
  };
  S.windParts = { windBody, FLAT, kit: { MATS, bits, along, sweep, turned, faceTo, move, rodGeo, ballGeo, discGeo, domeGeo, ringGeo, padGeo, tripod } };

  /* ------------------------------------------------- on their own stands */

  function tripod(g, r, top, mat) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + PI / 6;
      const foot = V(Math.cos(a) * r, 0.35, Math.sin(a) * r);
      add(g, rodGeo(foot, V(0, top, 0), 0.24), mat);
      add(g, ballGeo(foot, 0.36), MAT.rubber());
    }
  }

  S.define('woodwind', {
    build(g, o, w, h, d, pose) {
      const kind = o.kind || 'clarinet';
      const inst = windBody(kind);
      // real size, or scaled with its footprint
      const [fw, fd] = FLAT[kind] || FLAT.clarinet;
      const s = Math.min(w / fw, d / fd);
      inst.scale.setScalar(s);
      if (pose === 'plan') {
        // laid flat in the middle of its footprint, seen the way it is known by:
        // the bass clarinets on their side, the rest on their backs
        if (kind === 'bassclar' || kind === 'contraclar') inst.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0)));
        else inst.rotation.x = -PI / 2;
        const b = new T.Box3().setFromObject(inst);
        inst.position.set(-(b.min.x + b.max.x) / 2, 0.3 - b.min.y, -(b.min.z + b.max.z) / 2);
        g.add(inst);
        return;
      }
      const m = MAT.satin(), felt = std(0x141414, 0.95, 0, { key: 'feltPad' });
      if (/sax$/.test(kind) && kind !== 'sopranosax') {
        // sax stand: the bow in a padded cradle and a yoke behind the bell
        const b = new T.Box3().setFromObject(inst);
        inst.position.set(-(b.min.x + b.max.x) / 2, 4.5 * s - b.min.y, 0);
        g.add(inst);
        const mid = (b.max.x - b.min.x) / 2;
        tripod(g, 7 * s, 3 * s, m);
        add(g, rodGeo(V(0, 3 * s, 0), V(0, 4.4 * s, 0), 0.4), m);
        add(g, rodGeo(V(-mid * 0.55, 4.4 * s, 0), V(mid * 0.55, 4.4 * s, 0), 0.32), felt);
        add(g, rodGeo(V(0, 3 * s, 0), V(mid * 0.35, 12 * s, -2.6 * s), 0.34), m);
        add(g, rodGeo(V(mid * 0.35 - 2 * s, 12 * s, -2.4 * s), V(mid * 0.35 + 2 * s, 12 * s, -2.4 * s), 0.34), felt);
        return;
      }
      if (kind === 'bassclar' || kind === 'contraclar') {
        g.add(inst);
        return;
      }
      if (kind === 'contrabassoon') {
        g.add(inst);
        return;
      }
      // the rest stand on a peg: low tripod with a felt cone up the foot
      const lift = kind === 'bassoon' ? 1.4 : 2.2;
      inst.position.y = lift;
      g.add(inst);
      const spread = kind === 'bassoon' ? 7 : 4.6;
      tripod(g, spread, lift - 0.4, m);
      add(g, turned([[0.001, 0], [kind === 'bassoon' ? 1.2 : 0.7, 0], [0.25, 2.6], [0.001, 2.6]]), felt, 0, lift - 0.4, 0);
      if (kind === 'bassoon') {
        add(g, rodGeo(V(0, 0.4, 0), V(0, 24, 2.6), 0.3), m);
        add(g, ringGeo(V(0, 24, 0.6), UP, 2.0, 0.22), felt);
      }
    },
  });
})();
