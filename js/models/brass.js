/*
 * Brass: trumpet, cornet, trombone, French horn, euphonium and tuba. Original
 * geometry in inches; the shapes were traced from product photos used for
 * reference only, so points are in the pixels of those photos. The trumpet,
 * cornet and trombone lie along +z, bell forward, the player's right at -x. The
 * horn stands on its bell, and the euphonium and tuba stand upright, all facing
 * +z as photographed. userData.mouth is the mouthpiece rim and userData.hands
 * where the palms sit (L, R), all in the model's own frame.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.windParts) return;
  const T = window.THREE;
  const { std, MAT, add } = S.util;
  const { bits, along, sweep, turned, faceTo, move, rodGeo, ballGeo, discGeo, domeGeo, ringGeo, padGeo, tripod } = S.windParts.kit;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const UP = V(0, 1, 0);

  /* ------------------------------------------------------------ tubing */

  // corners of a run of tubing [x, y, depth], rounded with radius r
  function rounded(corners, r) {
    const lerp = (a, b, t) => a.map((v, i) => v + ((b[i] || 0) - v) * t);
    const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], ((b[2] || 0) - (a[2] || 0)) * 100);
    const out = [corners[0]];
    for (let i = 1; i < corners.length - 1; i++) {
      const a = corners[i - 1], p = corners[i], b = corners[i + 1];
      const q1 = lerp(p, a, Math.min(r, dist(p, a) / 2) / (dist(p, a) || 1));
      const q2 = lerp(p, b, Math.min(r, dist(p, b) / 2) / (dist(p, b) || 1));
      const last = out[out.length - 1];
      for (let j = 1; j <= 3; j++) out.push(lerp(last, q1, j / 3));
      for (let j = 1; j <= 8; j++) out.push(lerp(lerp(q1, p, j / 8), lerp(p, q2, j / 8), j / 8));
    }
    const end = corners[corners.length - 1], last = out[out.length - 1];
    for (let j = 1; j <= 3; j++) out.push(lerp(last, end, j / 3));
    return out;
  }
  // an elliptical wrap, angles anticlockwise from three o'clock
  const oval = (cx, cy, rx, ry, a0, a1, d, n = 56) => Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + rx * Math.cos(a), cy - ry * Math.sin(a), d];
  });

  // the tools for one instrument: s inches a pixel, at() from pixels to the model
  function kit(P, s, at, lac) {
    const points = (list) => list.map(at).filter((p, i, all) => !i || p.distanceTo(all[i - 1]) > 0.02);
    // a tube through points; radius in pixels, or [from, to]
    const tube = (list, r, mat = lac, seg) => {
      const pts = points(list);
      if (pts.length < 2) return;
      const rad = Array.isArray(r) ? along([[0, r[0] * s], [1, r[1] * s]]) : r * s;
      P.put(mat, sweep(pts, rad, seg || Math.min(200, Math.max(12, pts.length * 2)), 16));
    };
    const bend = (corners, rc, r, mat) => tube(rounded(corners, rc), r, mat);
    // the joint where a slide or a bow meets its tube
    const ferrule = (a, b, r, mat = lac) => tube([a, b], r, mat, 2);
    const rod = (a, b, r, mat = lac) => P.put(mat, rodGeo(at(a), at(b), r * s, 8));
    // a brace: a rod with a little round foot at each end
    const brace = (a, b, r, mat = lac) => {
      const p = at(a), q = at(b), n = q.clone().sub(p).normalize();
      P.put(mat, rodGeo(p, q, r * s, 8));
      P.put(mat, discGeo(p, n, r * s * 2.2, r * s * 0.8, 12));
      P.put(mat, discGeo(q, n, r * s * 2.2, r * s * 0.8, 12));
    };
    // a ring or hook seen face on
    const ring = (c, n, R, r, mat = lac) => P.put(mat, ringGeo(at(c), n, R * s, r * s, 32));
    // the flare: [x, y, depth, radius] up to the rim, with its inside and rolled edge
    const bell = (list, mat = lac) => {
      const pts = list.map((p) => at([p[0], p[1], p[2]]));
      const curve = new T.CatmullRomCurve3(pts, false, 'centripetal');
      const lens = [0];
      for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
      const L = lens[lens.length - 1];
      const rad = along(list.map((p, i) => [lens[i] / L, p[3] * s]));
      P.put(mat, sweep(pts, rad, 96, 48));
      const from = 0.45;
      const tail = Array.from({ length: 25 }, (_, j) => curve.getPointAt(from + (j / 24) * (1 - from)));
      P.put(mat === 'silver' ? 'silver' : 'inner', sweep(tail, (u) => Math.max(0.04, rad(from + u * (1 - from)) - 0.07), 64, 48, true));
      const R = list[list.length - 1][3] * s;
      P.put(mat, ringGeo(curve.getPointAt(1), curve.getTangentAt(1), R, Math.min(0.17, 0.05 + R * 0.014), 72));
    };
    // the mouthpiece: the rim at tip, the shank running into the pipe at end
    const mouthpiece = (tip, end, rim) => {
      const a = at(tip), dir = at(end).sub(a), len = dir.length();
      dir.normalize();
      const geo = turned([[rim * 0.72, 0], [rim * 0.96, len * 0.015], [rim, len * 0.07], [rim * 0.88, len * 0.16], [rim * 0.6, len * 0.3], [rim * 0.36, len * 0.44], [rim * 0.42, len * 0.56], [rim * 0.33, len * 0.62], [rim * 0.4, len]], 28);
      P.put('silver', move(faceTo(geo, dir), a));
      P.put('hole', discGeo(a.clone().add(dir.clone().multiplyScalar(0.03)), dir, rim * 0.68, 0.04, 24));
    };
    // a piston valve standing at x: its casing, caps, stem and pearl button
    const piston = (X, d, o) => {
      const col = (y0, y1, r, mat) => P.put(mat, rodGeo(at([X, y1, d]), at([X, y0, d]), r * s, 24));
      col(o.top, o.bottom, o.r, lac);
      col(o.top - o.cap, o.top, o.r * 1.12, 'silver');
      col(o.top - o.cap - 3, o.top - o.cap + 6, o.r * 1.16, lac);
      col(o.bottom, o.bottom + o.foot, o.r * 1.06, 'silver');
      col(o.button + o.head, o.top - o.cap - o.felt, o.r * 0.26, 'silver');
      col(o.top - o.cap - o.felt, o.top - o.cap, o.r * 0.95, 'black');
      col(o.button + o.head * 0.35, o.button + o.head, o.br, 'silver');
      P.put('pearl', domeGeo(at([X, o.button + o.head * 0.35, d]), UP, o.br * s * 0.82, 0.32, 24));
    };
    // a water key: the little lever and its cork
    const waterKey = (a, b, c) => {
      rod(a, b, 6, 'silver');
      rod(b, c, 6, 'silver');
      P.put('cork', discGeo(at(c), V(1, 0, 0), 15 * s, 10 * s, 14));
      P.put('silver', ballGeo(at(b), 9 * s, 8));
    };
    return { tube, bend, ferrule, rod, brace, ring, bell, mouthpiece, piston, waterKey };
  }

  function finish(P, data) {
    const g = P.group();
    const box = new T.Box3().setFromObject(g);
    Object.assign(g.userData, { height: box.max.y - box.min.y }, data);
    return g;
  }
  const arr = (v) => v.toArray();

  /* ------------------------------------------------- trumpet and cornet */

  function trumpet(cornet, silver) {
    const P = bits(), lac = silver ? 'silver' : 'brass';
    const s = 1 / 140;
    // the cornet: the same valves with the pipes either side drawn up short
    const squash = !cornet ? (X) => X : (X) => (X > 1400 ? 1400 + (X - 1400) * 0.55 : X < 1040 ? 1040 + (X - 1040) * 0.62 : X);
    const at = ([X, Y, d = 0]) => V(d, (450 - Y) * s, (squash(X) - 1220) * s);
    const k = kit(P, s, at, lac);
    const R = -0.45, L = 0.55; // leadpipe on the player's right, bell pipe on the left
    // leadpipe into the main tuning slide, and back to the third valve
    k.tube([[345, 450, R], [1200, 450, R], [2080, 450, R]], 24);
    k.ferrule([345, 450, R], [570, 450, R], 33);
    k.ferrule([1570, 450, R], [2000, 450, R], 31);
    k.bend([[1990, 450, R], [2215, 450, R], [2215, 712, -0.36], [1600, 712, -0.3], [1342, 712, -0.1]], 131, 24);
    k.ferrule([1400, 712, -0.28], [1820, 712, -0.31], 30);
    // the bell pipe: out of the first valve, round the back bow and forward
    k.bend([[1100, 690, 0.05], [700, 690, 0.25], [390, 690, 0.35], [390, 328, L], [900, 328, L], [1420, 328, L]], 181, [25, 39]);
    k.bell([[1420, 328, L, 39], [1700, 328, L, 46], [1988, 328, L, 60], [2272, 328, L, 87], [2485, 328, L, 136], [2627, 328, L, 195], [2726, 328, L, 252], [2790, 328, L, 290], [2817, 328, L, 303]]);
    // three pistons
    [1100, 1220, 1342].forEach((X) => k.piston(X, 0, { r: 52, top: 382, bottom: 820, foot: 55, cap: 34, felt: 36, button: 232, head: 36, br: 42 }));
    [530, 772].forEach((Y) => [1160, 1281].forEach((X) => k.rod([X - 18, Y, 0], [X + 18, Y, 0], 13)));
    // first valve slide, with the thumb saddle above it
    k.bend([[1072, 650, -0.2], [730, 650, -0.3], [730, 754, -0.3], [1072, 754, -0.2]], 52, 29);
    k.ferrule([790, 650, -0.3], [900, 650, -0.29], 33);
    k.ferrule([790, 754, -0.3], [900, 754, -0.29], 33);
    k.bend([[932, 486, -0.46], [932, 575, -0.46], [985, 622, -0.46], [1038, 575, -0.46], [1040, 484, -0.46]], 45, 8);
    k.rod([985, 620, -0.44], [985, 648, -0.34], 8);
    // second valve slide, a small bow out to the side
    k.bend([[1205, 668, -0.2], [1112, 728, -0.82], [1122, 806, -0.82], [1215, 792, -0.2]], 40, 27);
    // third valve slide, its finger ring and stop rod
    k.bend([[1342, 605, -0.2], [1700, 605, -0.36], [2040, 605, -0.36], [2040, 678, -0.36], [1342, 678, -0.2]], 37, 27);
    k.ferrule([1395, 605, -0.3], [1970, 605, -0.36], 31);
    k.ring([1595, 524, -0.55], V(1, 0, 0), 52, 9, 'silver');
    k.rod([1595, 576, -0.53], [1595, 600, -0.4], 9);
    k.rod([1640, 566, -0.42], [1868, 566, -0.42], 10, 'silver');
    k.rod([1762, 540, -0.42], [1762, 600, -0.38], 8);
    P.put('silver', discGeo(at([1762, 532, -0.42]), UP, 22 * s, 14 * s, 16));
    // finger hook on the leadpipe, braces and water keys
    k.bend([[1562, 424, R], [1446, 424, R], [1438, 340, R], [1470, 316, R], [1522, 318, R]], 40, 9);
    k.brace([575, 430, R], [878, 348, L - 0.05], 9);
    k.brace([1802, 432, R], [2150, 348, L - 0.05], 9);
    k.waterKey([2222, 590, -0.6], [2262, 690, -0.62], [2155, 738, -0.46]);
    k.waterKey([2075, 590, -0.5], [2095, 640, -0.52], [2062, 668, -0.4]);
    k.mouthpiece([23, 452, R], [350, 450, R], 0.47);
    return finish(P, { mouth: arr(at([23, 452, R])), rim: arr(at([2817, 328, L])), hands: { L: [0.95, -1.05, 0.05], R: [-1.0, 1.5, -1.05] } });
  }

  /* ---------------------------------------------------------- trombone */

  function trombone(silver) {
    const P = bits(), lac = silver ? 'silver' : 'brass';
    const s = 0.0235;
    const at = ([X, Y, d = 0]) => V(d, (240 - Y) * s, (X - 625) * s);
    const k = kit(P, s, at, lac);
    const B = 3.2; // the bell section, off to the player's left of the slide
    // the bell pipe round its tuning bow and down into the slide
    k.tube([[300, 170, B], [180, 171, B], [115, 172, B], [60, 182, B], [20, 212, B * 0.93], [3, 252, B * 0.84], [18, 298, B * 0.74], [55, 325, B * 0.67], [110, 332, B * 0.62], [250, 333, B * 0.38], [400, 333, 0.55], [520, 340, 0.18], [610, 346, 0]], 15);
    [172, 332].forEach((Y) => {
      const d = Y < 200 ? B : B * 0.6;
      k.ferrule([105, Y, d], [135, Y, d], 18);
      k.ferrule([240, Y, Y < 200 ? B : B * 0.38], [272, Y, Y < 200 ? B : B * 0.34], 18);
    });
    k.brace([132, 180, B], [132, 326, B * 0.55], 9);
    k.brace([258, 180, B], [258, 326, B * 0.36], 9);
    // the counterweight between the bow braces
    P.put('silver', discGeo(at([132, 254, B * 0.8]), V(1, 0, 0), 36 * s, 16 * s, 32));
    k.bell([[300, 170, B, 15], [600, 170, B, 19], [800, 170, B, 28], [950, 170, B, 40], [1050, 170, B, 58], [1100, 170, B, 78], [1140, 170, B, 106], [1170, 170, B, 142], [1190, 170, B, 172]]);
    // bell brace down to the slide
    k.brace([655, 188, B * 0.97], [660, 345, 0], 10);
    // the slide: mouthpipe and lower tube, the outer slide over them, the end bow
    k.tube([[712, 248, 0], [830, 254, 0], [1400, 303, 0], [1945, 350, 0]], 11, 'silver');
    k.ferrule([712, 248, 0], [832, 254, 0], 21);
    k.tube([[608, 346, 0], [800, 365, 0], [1400, 418, 0], [1935, 465, 0]], 12);
    k.ferrule([615, 347, 0], [700, 355, 0], 17);
    k.ferrule([682, 353, 0], [704, 355, 0], 20, 'silver');
    k.ferrule([712, 356, 0], [812, 366, 0], 19);
    k.tube([[842, 256, 0], [1400, 303, 0], [1940, 349, 0]], 14, 'silver');
    k.tube([[828, 368, 0], [1400, 418, 0], [1936, 465, 0]], 15, 'silver');
    k.tube([[1930, 348, 0], [1962, 355, 0], [1988, 378, 0], [1995, 410, 0], [1984, 446, 0], [1960, 463, 0], [1925, 466, 0]], 14, 'silver');
    P.put('black', ballGeo(at([2000, 404, 0]), 14 * s, 10));
    k.waterKey([1975, 440, -0.45], [1990, 462, -0.45], [1962, 474, -0.3]);
    // the slide braces the hands hold
    k.brace([738, 262, 0], [750, 358, 0], 10, 'silver');
    k.brace([858, 264, 0], [846, 368, 0], 10, 'silver');
    k.mouthpiece([625, 240, 0], [716, 249, 0], 0.66);
    return finish(P, { mouth: arr(at([625, 240, 0])), rim: arr(at([1190, 170, B])), hands: { L: [0.85, -1.45, 0.75], R: [-0.25, -1.9, 5.3] } });
  }

  /* ------------------------------------------------------- French horn */

  function horn() {
    const P = bits();
    const s = 0.012;
    const at = ([X, Y, d = 0]) => V((X - 870) * s, (450 - Y) * s, d);
    const k = kit(P, s, at, 'brass');
    // the wraps, one behind another
    k.tube(oval(875, 465, 506, 430, 0, PI * 2, 0), 30, 'brass', 160);
    k.tube(oval(862, 488, 452, 386, 0, PI * 2, -0.8), 27, 'brass', 140);
    k.tube(oval(835, 505, 386, 336, 0, PI * 2, -1.5), 24, 'brass', 120);
    k.bend([[1308, 250, -0.8], [1345, 420, -0.4], [1330, 560, 0]], 90, 26);
    // the bell tail and the flare
    k.bell([[1340, 296, 0, 40], [1356, 352, 0, 45], [1386, 480, 0, 55], [1412, 650, 0, 70], [1438, 850, 0.1, 92], [1453, 1050, 0.2, 120], [1463, 1180, 0.2, 150], [1467, 1280, 0.2, 200], [1466, 1360, 0.2, 282], [1462, 1420, 0.2, 378], [1458, 1466, 0.2, 468], [1455, 1494, 0.2, 540]]);
    // four rotary valves, their slide tubes running down to the right
    const caps = [[652, 468], [752, 410], [858, 346], [958, 272]];
    const u = [0.47, 0.883], n = [0.883, -0.47];
    const reach = [330, 372, 356, 318];
    caps.forEach(([X, Y], i) => {
      P.put('brass', rodGeo(at([X, Y, 0.25]), at([X, Y, 1.45]), 46 * s, 24));
      P.put('brass', discGeo(at([X, Y, 1.5]), V(0, 0, 1), 50 * s, 0.12, 28));
      P.put('silver', ringGeo(at([X, Y, 1.56]), V(0, 0, 1), 38 * s, 0.05, 32));
      P.put('silver', ballGeo(at([X, Y, 1.68]), 11 * s, 10));
      const L = reach[i], d = 1.05 + (i % 2) * 0.12;
      const leg = (side, t) => [X + n[0] * 24 * side + u[0] * t, Y + n[1] * 24 * side + u[1] * t, d];
      if (i < 3) {
        k.bend([leg(1, 30), leg(1, L), leg(-1, L), leg(-1, 30)], 24, 17);
        [1, -1].forEach((side) => k.ferrule(leg(side, L * 0.46), leg(side, L * 0.62), 20));
      } else {
        [1, -1].forEach((side) => k.tube([leg(side, 30), leg(side, L)], 17));
      }
    });
    // the loop to the right of the valves, and the loops left and below
    k.bend([[1095, 580, 1.05], [1175, 735, 0.8], [1285, 720, 0.7], [1290, 590, 0.7], [1150, 545, 0.7], [1055, 470, 0.7], [1040, 350, 0.7], [1140, 300, 0.7], [1300, 345, 0.6], [1310, 455, 0.5], [1225, 525, 0.4]], 95, 22);
    k.bend([[652, 468, 0.7], [520, 505, 0.9], [462, 640, 0.9], [490, 765, 0.9], [590, 792, 0.9], [642, 715, 0.9], [640, 610, 0.9], [690, 530, 0.9]], 80, 22);
    k.bend([[790, 640, 0.9], [700, 730, 0.6], [712, 880, 0.6], [830, 945, 0.6], [940, 880, 0.6], [930, 760, 0.7], [890, 680, 1.0]], 80, 22);
    k.bend([[985, 660, 0.3], [800, 760, -0.2], [640, 720, -0.5], [560, 600, -0.8]], 80, 22);
    // the three lever paddles, their posts and links
    [[[566, 196], [644, 352]], [[628, 148], [694, 312]], [[694, 108], [750, 278]]].forEach(([[x0, y0], [x1, y1]], i) => {
      const a = at([x0, y0, 2.05]), b = at([x1, y1, 1.6]);
      const along_ = b.clone().sub(a);
      P.put('silver', padGeo(a.clone().add(along_.clone().multiplyScalar(0.18)), V(0, 0, 1), along_, 0.95, 0.44));
      P.put('silver', rodGeo(a.clone().add(along_.clone().multiplyScalar(0.3)), b, 8 * s, 8));
      k.rod([x1, y1, 1.6], [caps[i][0], caps[i][1], 1.6], 5, 'silver');
    });
    k.rod([622, 372, 1.45], [806, 262, 1.45], 13, 'silver');
    k.rod([640, 326, 1.35], [812, 222, 1.35], 8, 'silver');
    [[640, 362], [720, 314], [800, 266]].forEach(([X, Y]) => k.rod([X, Y, 0.3], [X, Y, 1.5], 9, 'silver'));
    // struts that hold the wraps together, and the water key at the top
    k.brace([520, 560, -0.8], [520, 560, 0], 9);
    k.brace([1200, 640, -0.8], [1200, 640, 0.3], 9);
    k.brace([700, 130, -0.8], [700, 130, 0], 9);
    k.rod([720, 40, 0.35], [840, 30, 0.35], 9, 'silver');
    k.rod([760, 62, 0.2], [760, 40, 0.35], 7, 'silver');
    // the mouthpipe out to the left, and the mouthpiece
    k.tube([[392, 322, 0.1], [300, 398, 0], [200, 476, -0.6], [100, 556, -1.7], [62, 589, -2.3]], 15);
    k.ferrule([150, 515, -1.1], [70, 582, -2.15], 19);
    k.rod([340, 380, -0.1], [360, 470, 0], 8);
    k.mouthpiece([18, 624, -2.95], [64, 588, -2.28], 0.44);
    return finish(P, {
      mouth: arr(at([18, 624, -2.95])),
      coil: arr(at([875, 465, 0])), rim: arr(at([1455, 1494, 0.2])),
      hands: { L: arr(at([668, 262, 2.1])), R: arr(at([1420, 1340, 0.3])) },
    });
  }

  /* ----------------------------------------------- euphonium and tuba */

  function euphonium(silver) {
    const P = bits(), lac = silver ? 'silver' : 'brass';
    const s = 0.0165;
    const at = ([X, Y, d = 0]) => V((X - 1000) * s, (1778 - Y) * s, -d);
    const k = kit(P, s, at, lac);
    k.bell([[1048, 1420, 0, 77], [1047, 1000, 0, 92], [1047, 700, 0, 118], [1046, 420, 0, 160], [1046, 250, 0, 214], [1045, 165, 0, 262], [1044, 104, 0, 312], [1043, 72, 0, 358]]);
    // the bottom bow, the outer branch up and over the top, and back down behind
    k.tube([[1048, 1400, 0], [1040, 1522, 0.1], [992, 1638, 0.4], [892, 1700, 0.9], [764, 1708, 1.4], [650, 1672, 1.7], [584, 1585, 1.8], [564, 1450, 1.8]], [77, 48], lac, 96);
    k.tube([[564, 1450, 1.8], [560, 1100, 1.8], [560, 700, 1.8], [562, 480, 1.8], [592, 350, 1.8], [680, 285, 1.7], [780, 276, 1.5], [868, 318, 1.3], [914, 420, 1.2], [928, 520, 1.2]], [48, 36], lac, 120);
    k.tube([[928, 520, 1.2], [936, 1000, 1.2], [940, 1300, 0.8], [918, 1420, 0.2], [850, 1492, -0.3]], 34);
    [[1047, 1395, 0, 82], [563, 1440, 1.8, 53]].forEach(([X, Y, d, r]) => k.ferrule([X, Y - 12, d], [X, Y + 12, d], r));
    // the main tuning slide inside, with its cross stay
    k.bend([[640, 940, -0.5], [640, 1050, -0.6], [685, 1130, -0.6], [685, 1520, -0.6], [946, 1520, -0.55], [946, 1000, -0.3], [946, 700, -0.2]], 120, 31);
    k.brace([694, 1380, -0.6], [936, 1380, -0.55], 12);
    // three pistons and their slides in front
    [652, 722, 800].forEach((X) => k.piston(X, -1.15, { r: 34, top: 622, bottom: 935, foot: 18, cap: 16, felt: 6, button: 536, head: 22, br: 30 }));
    k.bend([[655, 745, -1.2], [520, 748, -1.2], [520, 1376, -1.2], [622, 1376, -1.2], [624, 800, -1.2], [650, 790, -1.15]], 55, 27);
    [850, 1270].forEach((Y) => [520, 622].forEach((X) => k.ferrule([X, Y - 14, -1.2], [X, Y + 14, -1.2], 31)));
    k.bend([[657, 790, -1.55], [657, 918, -1.7], [726, 918, -1.7], [726, 745, -1.45]], 34, 21);
    k.bend([[762, 792, -1.6], [765, 1112, -1.75], [876, 1112, -1.75], [876, 752, -1.75], [812, 735, -1.3]], 55, 29);
    k.brace([525, 1085, -1.2], [590, 1085, -1.2], 9);
    k.brace([885, 970, -1.7], [1000, 970, -0.3], 11);
    k.brace([930, 1240, 0.3], [1010, 1240, 0], 11);
    k.ring([866, 652, -1.15], V(0, 0, 1), 34, 8);
    k.waterKey([668, 1432, -0.75], [690, 1492, -0.8], [715, 1508, -0.66]);
    // the mouthpipe out to the player
    k.tube([[876, 765, -1.4], [938, 706, -2.1], [1005, 645, -2.55], [1078, 603, -2.85], [1180, 591, -3.05], [1258, 596, -3.5]], [20, 15]);
    k.ferrule([1200, 591, -3.1], [1262, 597, -3.55], 20);
    k.mouthpiece([1294, 606, -4.8], [1262, 596, -3.55], 0.58);
    return finish(P, {
      mouth: arr(at([1294, 606, -4.8])),
      hands: { R: arr(at([722, 505, -1.2])), L: arr(at([1078, 1130, -1.5])) },
    });
  }

  function tuba(silver) {
    const P = bits(), lac = silver ? 'silver' : 'brass';
    const s = 0.022;
    const at = ([X, Y, d = 0]) => V((X - 1000) * s, (1778 - Y) * s, -d);
    const k = kit(P, s, at, lac);
    k.bell([[1122, 1370, 0, 88], [1125, 900, 0, 108], [1126, 600, 0, 126], [1128, 450, 0, 145], [1130, 300, 0, 180], [1130, 205, 0, 222], [1131, 130, 0, 290], [1131, 95, 0, 336], [1130, 68, 0, 370]]);
    k.tube([[1122, 1350, 0], [1114, 1452, 0.1], [1064, 1590, 0.6], [952, 1694, 1.4], [820, 1726, 2.2], [692, 1700, 2.8], [594, 1610, 3.1], [550, 1470, 3.2], [543, 1330, 3.2]], [88, 48], lac, 110);
    k.tube([[543, 1330, 3.2], [540, 900, 3.2], [541, 450, 3.2], [590, 324, 3.1], [690, 262, 2.8], [790, 252, 2.4], [880, 302, 2], [938, 390, 1.8], [955, 500, 1.7]], [48, 36], lac, 130);
    k.tube([[955, 500, 1.7], [956, 900, 1.7], [950, 1300, 1.2], [900, 1450, 0.3], [820, 1530, 0]], 36);
    [[1122, 1345, 0, 94], [545, 1325, 3.2, 53]].forEach(([X, Y, d, r]) => k.ferrule([X, Y - 12, d], [X, Y + 12, d], r));
    // the wraps inside
    k.bend([[660, 720, -0.6], [660, 385, -0.6], [820, 370, -0.6], [932, 470, -0.55], [935, 1200, -0.5], [905, 1392, -0.4], [760, 1398, -0.4], [664, 1300, -0.55], [660, 700, -0.6]], 100, 30);
    k.bend([[650, 950, -1.1], [642, 1290, -1.1], [700, 1372, -1.1], [868, 1378, -1.1], [906, 1280, -1.1], [902, 1000, -0.9]], 85, 25);
    k.bend([[700, 1100, -0.2], [700, 1310, -0.25], [775, 1340, -0.25], [850, 1300, -0.2], [850, 1150, -0.2]], 60, 20);
    // four pistons and their slides in front
    [682, 730, 786, 846].forEach((X, i) => k.piston(X, -1.6 - (i === 0 ? 0.1 : 0), { r: 22, top: 668, bottom: 920, foot: 14, cap: 12, felt: 4, button: 614 + (i ? 0 : 12), head: 16, br: 20 }));
    k.bend([[690, 762, -1.8], [628, 762, -1.8], [628, 1282, -1.8], [692, 1282, -1.8], [696, 800, -1.8]], 32, 22);
    k.bend([[716, 790, -2.15], [716, 1290, -2.2], [782, 1290, -2.2], [782, 790, -2.15]], 33, 22);
    k.bend([[752, 782, -1.95], [752, 992, -2.0], [798, 992, -2.0], [798, 782, -1.95]], 23, 19);
    k.bend([[842, 792, -1.9], [842, 1246, -2.05], [915, 1246, -2.05], [915, 782, -2.05], [872, 758, -1.75]], 37, 27);
    [[628, 880], [628, 1200], [842, 880], [915, 880], [716, 900], [782, 900]].forEach(([X, Y]) => k.ferrule([X, Y - 12, -2], [X, Y + 12, -2], 27));
    k.brace([925, 912, -2], [1040, 912, -0.4], 10);
    k.brace([915, 1120, -2], [1020, 1124, -0.3], 10);
    k.brace([950, 600, 0.5], [1040, 600, 0.1], 10);
    k.brace([545, 700, 3.2], [660, 700, -0.55], 10);
    k.ring([992, 1350, -0.6], V(0, 0, 1), 24, 7);
    k.waterKey([725, 1372, -1.3], [760, 1400, -1.35], [782, 1412, -1.2]);
    // the mouthpipe out to the player
    k.tube([[876, 772, -1.8], [1000, 748, -2.7], [1110, 716, -3.35], [1230, 702, -3.6], [1334, 704, -3.95]], [18, 15]);
    k.ferrule([1270, 701, -3.55], [1338, 704, -4.0], 20);
    k.mouthpiece([1366, 708, -5.6], [1336, 704, -4.0], 0.72);
    return finish(P, {
      mouth: arr(at([1366, 708, -5.6])),
      hands: { R: arr(at([764, 590, -1.9])), L: arr(at([1190, 1150, -2.0])) },
    });
  }

  const MAKE = {
    trumpet: (o) => trumpet(false, o.silver),
    cornet: (o) => trumpet(true, o.silver),
    trombone: (o) => trombone(o.silver),
    horn: () => horn(),
    euph: (o) => euphonium(o.silver),
    tuba: (o) => tuba(o.silver),
  };
  const brassBody = (kind, opts = {}) => (MAKE[kind] || MAKE.trumpet)(opts);
  // the footprint of each lying down, real size: [across, along] in inches
  const FLAT = { trumpet: [6.5, 20], cornet: [6.5, 13], trombone: [12, 48], horn: [25, 19], euph: [15.5, 29], tuba: [23, 39] };
  S.brassParts = { brassBody, FLAT };

  /* ------------------------------------------------- on their own stands */

  S.define('brass', {
    build(g, o, w, h, d, pose) {
      const kind = MAKE[o.kind] ? o.kind : 'trumpet';
      const inst = brassBody(kind, o);
      const [fw, fd] = FLAT[kind];
      const s = Math.min(w / fw, d / fd);
      const holder = new T.Group();
      holder.add(inst);
      holder.scale.setScalar(s);
      if (pose === 'plan') {
        // laid flat in the middle of its footprint, the way it is known by
        if (kind === 'trumpet' || kind === 'cornet' || kind === 'trombone') inst.rotation.z = -PI / 2;
        else inst.rotation.x = -PI / 2;
        const b = new T.Box3().setFromObject(holder);
        holder.position.set(-(b.min.x + b.max.x) / 2, 0.3 - b.min.y, -(b.min.z + b.max.z) / 2);
        g.add(holder);
        return;
      }
      const m = MAT.satin(), felt = std(0x141414, 0.95, 0, { key: 'feltPad' });
      // the trumpets and trombone stand on their bells, the rest as they are
      const onBell = kind === 'trumpet' || kind === 'cornet' || kind === 'trombone';
      if (onBell) inst.rotation.x = PI / 2;
      const b = new T.Box3().setFromObject(holder);
      const lift = (onBell ? (kind === 'trombone' ? 0.8 : 6.5) : kind === 'horn' ? 1.6 : 0) * s;
      g.add(holder);
      if (kind === 'euph' || kind === 'tuba') {
        holder.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
        return;
      }
      // the middle of the bell's rim sits over the middle of the stand
      const rim = V(...inst.userData.rim).applyQuaternion(inst.quaternion).multiplyScalar(s);
      holder.position.set(-rim.x, lift - b.min.y, -rim.z);
      const rimY = holder.position.y + rim.y;
      // a cone up inside the bell on a little tripod
      const top = rimY + (kind === 'horn' ? 4.5 : 3.4) * s;
      const tall = Math.min(top, 5.5 * s);
      tripod(g, (kind === 'horn' ? 7.5 : 6) * s, Math.max(1, top - tall), m);
      const cone = add(g, turned([[0.001, 0], [(kind === 'horn' ? 2.6 : 1.5), 0], [(kind === 'horn' ? 1.6 : 1), 2.6], [0.3, 5.5], [0.001, 5.5]], 24), felt, 0, top - tall, 0);
      cone.scale.set(s, tall / 5.5, s);
    },
  });
})();
