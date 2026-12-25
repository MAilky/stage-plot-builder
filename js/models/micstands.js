/*
 * Microphones and microphone stands, modelled by hand from product photos (no maker files, no logos).
 *   K&M 210/9 tripod boom: die-cast leg hub, three tube legs on ribbed rubber feet (28" across),
 *   22 mm lower tube with a cable clip, ribbed height clutch, 16 mm upper tube, boom joint with a
 *   two-ball T-lever, telescopic boom with a foam grip on its tail, 3/8" stud and disc at the tip.
 *   Height 35-63", boom 18-30".
 *   K&M 259: the same parts on a short tripod (17-25"). K&M 21021: taller, with a longer boom.
 *   K&M 260/1: 250 mm cast round base, straight tube, height clutch.
 *   Mics: ball-grille vocal (SM58 shape), finned-grille instrument (SM57 shape), pencil condenser,
 *   each in a plastic stand clip with a swivel, screwed onto the stud.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, cyl, rod, sphere, canvasTex, M, rbox } = S.util;
  const PI = Math.PI;
  const UP = new T.Vector3(0, 1, 0);
  const V = (a) => new T.Vector3(a[0], a[1], a[2]);

  const powder = () => std(0x202023, 0.3, 0.55, { key: 'ms-powder' });
  const plastic = () => std(0x1a1a1c, 0.42, 0.1, { key: 'ms-plastic' });
  const castBlack = () => std(0x1d1d20, 0.34, 0.55, { key: 'ms-cast' });
  const foam = () => std(0x0b0b0b, 0.97, 0, { key: 'ms-foam' });
  const sleeveMat = () => std(0x17171a, 0.45, 0.08, { key: 'ms-sleeve', side: T.DoubleSide });

  // woven steel wire mesh: diagonal wires over a dark inside
  function weave(key, repeatU, repeatV, wire, gap) {
    return M('ms|' + key, () => {
      const t = canvasTex(key, 256, 256, (g, w, h) => {
        g.fillStyle = gap;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = wire;
        g.lineWidth = 8;
        for (let i = -w; i <= w * 2; i += 32) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + w, h);
          g.moveTo(i, 0);
          g.lineTo(i - w, h);
          g.stroke();
        }
      });
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(repeatU, repeatV);
      return new T.MeshStandardMaterial({ color: 0xe4e6e8, map: t, bumpMap: t, bumpScale: 1.1, roughness: 0.34, metalness: 0.64 });
    });
  }
  const meshMat = () => weave('micMesh', 3, 2, '#e6e8ea', '#35373b');

  // Lathe from [r, y] points (y ascending), optional knurl (ridges around the rim).
  function latheGeo(pts, seg = 40, knurl = 0, ridges = 14) {
    const geo = new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(Math.max(0.001, r), y)), seg);
    if (knurl) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        const a = Math.atan2(z, x);
        const f = 1 + knurl * Math.cos(a * ridges);
        p.setX(i, x * f);
        p.setZ(i, z * f);
      }
      geo.computeVertexNormals();
    }
    return geo;
  }
  // Put a mesh at point a with its local +y along dir.
  function orient(m, a, dir) {
    m.position.copy(Array.isArray(a) ? V(a) : a);
    m.quaternion.setFromUnitVectors(UP, dir.clone().normalize());
    return m;
  }
  function lath(g, pts, mat, a, dir, seg, knurl, ridges) {
    return orient(add(g, latheGeo(pts, seg, knurl, ridges), mat), a, dir || UP);
  }
  const arr = (v) => (Array.isArray(v) ? v : [v.x, v.y, v.z]);
  const tube = (g, a, b, r, mat, seg = 20) => rod(g, arr(a), arr(b), r, mat, seg);
  const along = (p, dir, s) => p.clone().addScaledVector(dir, s);
  // Round knob with a ridged grip, axis along dir, centred on a.
  function knob(g, r, t, mat, a, dir, ridges = 14) {
    const pts = [[0, -t / 2], [r * 0.82, -t / 2], [r, -t / 2 + t * 0.22], [r, t / 2 - t * 0.22], [r * 0.82, t / 2], [0, t / 2]];
    return lath(g, pts, mat, a, dir, 48, 0.05, ridges);
  }

  /* ---------------------------------------------------------- mics */
  // Each mic is drawn with the tip of its grille at the origin and the body running
  // up +y. clip: where the stand clip holds it; r: the handle's radius along it.
  const dynR = (s) => (s < 2.68 ? 0.71 : s < 3.2 ? 0.69 - (s - 2.68) * 0.055 : s < 4.6 ? 0.66 - (s - 3.2) * 0.072 : 0.56 - (s - 4.6) * 0.056);
  const MICS = {
    dyn: { clip: 4.25, r: dynR },
    inst: { clip: 4.0, r: (s) => (s < 1.7 ? 0.62 : s < 3 ? 0.55 : 0.56 - (s - 3) * 0.035) },
    cond: { clip: 3.9, r: () => 0.42 },
  };

  function micBody(kind) {
    const g = new T.Group();
    const lathe = (pts, mat, seg = 44) => add(g, latheGeo(pts, seg), mat);
    const ring = (R, t, s, mat) => {
      const m = add(g, new T.TorusGeometry(R, t, 8, 48), mat, 0, s, 0);
      m.rotation.x = PI / 2;
      return m;
    };
    if (kind === 'cond') {
      // pencil condenser: slim body, slotted capsule
      lathe([[0, 1.45], [0.4, 1.45], [0.42, 1.55], [0.42, 6.45], [0.38, 6.6], [0, 6.6]], std(0x2c2c2e, 0.3, 0.75, { key: 'ms-pencil' }), 32);
      lathe([[0, 0], [0.24, 0], [0.36, 0.1], [0.41, 0.35], [0.41, 1.45], [0, 1.45]], meshMat(), 32);
      ring(0.42, 0.04, 1.47, MAT.chrome());
      ring(0.43, 0.025, 2.1, MAT.black());
    } else if (kind === 'inst') {
      // instrument dynamic: mesh cap inside a crown of black fins, a band, waisted body
      const black = std(0x1a1a1c, 0.5, 0.35, { key: 'ms-57crown' });
      lathe([[0, 0], [0.18, 0.03], [0.34, 0.13], [0.43, 0.28], [0.45, 0.45], [0, 0.45]], weave('micMesh57', 6, 2, '#8d9197', '#141517'));
      lathe([[0, 0.3], [0.45, 0.3], [0.47, 0.4], [0.47, 1.3], [0, 1.3]], std(0x101011, 0.7, 0.1, { key: 'ms-57core' }), 32);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * PI * 2;
        const fin = add(g, new T.BoxGeometry(0.075, 1.0, 0.16), black, Math.cos(a) * 0.55, 0.72, Math.sin(a) * 0.55);
        fin.rotation.y = -a;
      }
      lathe([[0.46, 0.18], [0.6, 0.2], [0.62, 0.3], [0.58, 0.34], [0.46, 0.34]], black, 32);
      lathe([[0, 1.18], [0.62, 1.18], [0.64, 1.24], [0.64, 1.66], [0.6, 1.72], [0, 1.72]], std(0x131314, 0.35, 0.4, { key: 'ms-57band' }));
      lathe([[0, 1.72], [0.56, 1.72], [0.54, 2.5], [0.55, 3.0], [0.45, 6.0], [0.43, 6.18], [0, 6.18]], std(0x33353a, 0.55, 0.45, { key: 'ms-57body' }));
    } else {
      // vocal dynamic: silver ball grille with its seam band, bright collar, dark handle
      const silver = std(0xbcc0c5, 0.3, 0.85, { key: 'ms-58silver' });
      lathe([[0, 0], [0.32, 0.06], [0.58, 0.18], [0.8, 0.38], [0.94, 0.62], [1.005, 0.86], [0.995, 1.12], [0.93, 1.4], [0.84, 1.66], [0.78, 1.86], [0, 1.86]], weave('micMesh58', 5, 3, '#e8eaec', '#4a4d52'));
      ring(1.0, 0.05, 0.88, silver);
      lathe([[0, 1.84], [0.8, 1.84], [0.8, 1.92], [0.76, 2.08], [0.72, 2.1], [0, 2.1]], silver);
      lathe([[0, 2.1], [0.715, 2.1], [0.71, 2.64], [0.66, 2.66], [0.66, 2.72], [0, 2.72]], std(0x0e0e10, 0.3, 0.3, { key: 'ms-58name' }));
      const pts = [[0, 2.7]];
      [2.72, 3.2, 3.9, 4.6, 5.4, 6.22].forEach((s) => pts.push([dynR(s), s]));
      pts.push([0.45, 6.36], [0.42, 6.38], [0, 6.38]);
      lathe(pts, std(0x3e4046, 0.48, 0.5, { key: 'ms-58body' }));
      // the XLR end
      cyl(g, 0.33, 0.33, 0.02, std(0x050505, 0.8, 0, { key: 'ms-xlr' }), 0, 6.375, 0, 24);
      [[0, 0.16], [-0.14, -0.08], [0.14, -0.08]].forEach(([x, z]) => cyl(g, 0.045, 0.045, 0.04, MAT.chrome(), x, 6.39, z, 8));
    }
    return g;
  }

  /* ---------------------------------------------------------- clips */
  // the upward direction square to the mic's axis
  const upFrom = (aim) => {
    const u = UP.clone().addScaledVector(aim, -UP.dot(aim));
    return u.lengthSq() < 1e-4 ? new T.Vector3(0, 0, -1) : u.normalize();
  };
  // from the stud it screws onto to the tip of the grille
  function clipReach(kind, stud, aim) {
    const m = MICS[kind] || MICS.dyn;
    return stud.clone().multiplyScalar(1.05).addScaledVector(upFrom(aim), m.r(m.clip) + 0.36).addScaledVector(aim, m.clip);
  }
  // A stand clip screwed on at `at` (the stud), its foot along `stud`, holding a mic
  // that points along `aim`.
  function mountMic(g, kind, at, stud, aim) {
    const m = MICS[kind] || MICS.dyn;
    const pl = plastic();
    const up = upFrom(aim);
    const rc = m.r(m.clip) + 0.36;
    const swivel = along(at, stud, 1.05);
    const centre = along(swivel, up, rc);
    const tip = along(centre, aim, m.clip);
    // threaded foot: knurled collar, neck
    lath(g, [[0.2, 0], [0.47, 0], [0.5, 0.05], [0.5, 0.3], [0.45, 0.34], [0.2, 0.34]], pl, at, stud, 32, 0.035, 22);
    lath(g, [[0.2, 0.3], [0.44, 0.32], [0.36, 0.9], [0.3, 1.05], [0.2, 1.05]], pl, at, stud, 24);
    // swivel: screw head on one side, ears up to the sleeve
    const side = new T.Vector3().crossVectors(aim, up).normalize();
    lath(g, [[0, -0.34], [0.34, -0.34], [0.34, 0.34], [0, 0.34]], pl, swivel, side, 24);
    lath(g, [[0, 0.34], [0.2, 0.34], [0.2, 0.46], [0, 0.46]], MAT.chrome(), swivel, side, 16);
    tube(g, swivel, along(centre, up, -m.r(m.clip) - 0.06), 0.2, pl, 16);
    // the mic itself, then the clip's sleeve round its handle
    const body = micBody(kind);
    body.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), aim);
    body.position.copy(tip);
    g.add(body);
    const lu = up.clone().applyQuaternion(body.quaternion.clone().invert());
    const open = Math.atan2(lu.x, lu.z);
    const a = m.clip - 0.95, b = m.clip + 0.95;
    add(body, new T.CylinderGeometry(m.r(b) + 0.13, m.r(a) + 0.13, b - a, 40, 1, true, open + 0.62, PI * 2 - 1.24), sleeveMat(), 0, m.clip, 0);
    [a, b].forEach((s) => {
      // rounded edge of the sleeve, open at the same side
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = open + 0.62 + (i / 24) * (PI * 2 - 1.24), r = m.r(s) + 0.13;
        pts.push(new T.Vector3(Math.sin(t) * r, s, Math.cos(t) * r));
      }
      add(body, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.07, 8), pl);
    });
  }

  /* ---------------------------------------------------------- stands */
  // die-cast leg hub, legs and rubber feet, one foot toward the audience
  function tripod(g, bz, R, short) {
    const pl = plastic(), cast = castBlack(), m = powder();
    const y0 = short ? 1.6 : 2.2, H = short ? 2.9 : 3.6, k = H / 3.6;
    const hub = [[0.3, 0], [1.42, 0], [1.56, 0.16], [1.56, 0.72], [1.4, 0.88], [1.3, 1.25], [1.14, 1.95], [0.92, 2.55], [0.7, 2.95], [0.58, 3.1], [0.64, 3.2], [0.64, 3.48], [0.52, 3.6], [0.3, 3.6]];
    lath(g, hub.map(([r, y]) => [r, y * k]), cast, [0, y0, bz], UP, 56);
    // the knurled lock knob on the front of the casting
    const kd = new T.Vector3(0, 0.36, 1).normalize();
    const kp = new T.Vector3(0, y0 + 2.2 * k, bz + 1.05);
    tube(g, kp, along(kp, kd, 0.45), 0.22, pl);
    knob(g, 0.56, 0.5, pl, along(kp, kd, 0.55), kd, 20);
    lath(g, [[0, 0], [0.24, 0], [0.24, 0.05], [0, 0.05]], MAT.brushed(), along(kp, kd, 0.81), kd, 24);
    for (let i = 0; i < 3; i++) {
      const a = PI * 0.5 + (i / 3) * PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      // lug on the casting where the leg folds
      const lug = add(g, new T.BoxGeometry(0.72, 0.82, 0.86), cast, c * 1.52, y0 + 0.42, bz + s * 1.52);
      lug.rotation.y = -a;
      tube(g, [c * 1.62 - s * 0.5, y0 + 0.42, bz + s * 1.62 + c * 0.5], [c * 1.62 + s * 0.5, y0 + 0.42, bz + s * 1.62 - c * 0.5], 0.13, MAT.brushed(), 12);
      const top = new T.Vector3(c * 1.55, y0 + 0.34, bz + s * 1.55);
      const foot = new T.Vector3(c * R, 0.6, bz + s * R);
      const dir = foot.clone().sub(top).normalize();
      tube(g, top, along(foot, dir, -1.2), short ? 0.3 : 0.33, m, 20);
      // ribbed rubber foot
      lath(g, [[0, 0], [0.36, 0], [0.46, 0.05], [0.58, 0.2], [0.58, 0.55], [0.53, 0.62], [0.58, 0.7], [0.58, 0.92], [0.53, 0.99], [0.58, 1.06], [0.58, 1.28], [0.53, 1.35], [0.58, 1.42], [0.56, 1.72], [0.46, 1.82], [0, 1.82]], MAT.rubber(), along(foot, dir, -1.62), dir, 28);
    }
    return y0 + H;
  }

  // 250 mm cast round base on a rubber ring
  function roundBase(g, bz) {
    lath(g, [[0.3, 0.14], [4.5, 0.14], [4.82, 0.26], [4.92, 0.55], [4.86, 0.9], [4.66, 1.06], [3.4, 1.2], [1.5, 1.34], [0.86, 1.46], [0.74, 1.56], [0.72, 1.95], [0.58, 2.2], [0.3, 2.2]], castBlack(), [0, 0, bz], UP, 72);
    const rr = add(g, new T.TorusGeometry(4.55, 0.16, 8, 72), MAT.rubber(), 0, 0.14, bz);
    rr.rotation.x = PI / 2;
    return 2.15;
  }

  // lower tube with its cable clip, the ribbed height clutch, then the upper tube
  function upright(g, bz, from, clutchTop, len, to) {
    const m = powder(), pl = plastic();
    const c0 = Math.max(from + 1, clutchTop - len);
    tube(g, [0, from - 0.1, bz], [0, c0 + 0.1, bz], 0.43, m, 24);
    const cy = from + (c0 - from) * 0.56;
    lath(g, [[0.42, 0], [0.55, 0], [0.57, 0.1], [0.57, 0.62], [0.55, 0.72], [0.42, 0.72]], pl, [0, cy, bz], UP, 28);
    const hook = add(g, new T.TorusGeometry(0.22, 0.09, 8, 20, PI * 1.5), pl, 0, cy + 0.36, bz - 0.72);
    hook.rotation.x = PI / 2;
    const L = clutchTop - c0;
    lath(g, [[0.42, 0], [0.5, 0], [0.56, 0.12], [0.5, 0.34], [0.5, 0.42], [0.42, 0.42]], pl, [0, c0, bz], UP, 32);
    lath(g, [[0.42, 0.36], [0.58, 0.42], [0.6, L * 0.5], [0.57, L - 0.45], [0.42, L - 0.4]], pl, [0, c0, bz], UP, 72, 0.045, 30);
    lath(g, [[0.32, L - 0.45], [0.52, L - 0.42], [0.5, L - 0.08], [0.4, L], [0.32, L]], pl, [0, c0, bz], UP, 32);
    if (to > clutchTop) tube(g, [0, clutchTop - 0.1, bz], [0, to, bz], 0.31, m, 20);
  }

  // Tripod boom stand (K&M 210/9, 259 and 21021) or a round base one (260/1).
  S.define('micstand', {
    frame: 'model', // the plan picture frames the whole stand, boom and all
    build(G, o, w, h, d) {
      const g = new T.Group();
      G.add(g);
      if (o.dir) g.rotation.y = o.dir === 'l' ? 0.75 : -0.75;
      const round = o.base === 'round';
      const short = !round && h < 36;
      const hasBoom = o.boom !== false;
      const R = Math.min(o.spread || (short ? 9.5 : 14), Math.min(w, d) / 2 - 0.6);
      const reach = hasBoom ? Math.min(o.reach || 26, d * 0.75) : 0;
      let bz = 0;
      if (hasBoom) bz = round ? Math.min(d / 2 - 6, reach * 0.5) : Math.max(0, Math.min(d / 2 - 0.6 - R, reach * 0.6));
      if (o.bz != null) bz = o.bz;
      G.userData.anchor = [0, bz];
      const kind = o.mic === 'inst' || o.mic === 'cond' || o.mic === 'ldc' ? o.mic : 'dyn';
      const over = hasBoom && (kind === 'cond' || kind === 'ldc') && h >= 70;
      // where the mic points (in the arm's frame the performer is along -z)
      const pitch = o.aim != null ? o.aim : over || o.pair ? -1.15 : !hasBoom ? 0.48 : kind === 'inst' && h < 36 ? 0 : 0.2;
      const aim = new T.Vector3(0, Math.sin(pitch), -Math.cos(pitch));
      // Fitted to a singer (o.fit = their mouth, in this stand's frame): the grille is
      // set just short of the lips and the stand turns to get it there.
      const fit = o.fit && V(o.fit);
      let yaw = 0, face = null;
      if (fit) {
        const back = new T.Vector3(-fit.x, 0, bz - fit.z).normalize(); // from the mouth to the stand
        const lips = along(fit, back, 0.55);
        const rx = lips.x, rz = lips.z - bz;
        yaw = hasBoom ? Math.atan2(-rx, -rz) : Math.atan2(back.x, back.z);
        face = new T.Vector3(0, lips.y, -Math.hypot(rx, rz));
      }
      // heights of the boom pivot and the top of the height clutch
      const minP = short ? 17 : over ? 44 : 35.4, maxP = short ? 25 : over ? 79 : 63;
      const elev = over ? 0.45 : 0.17;
      let pivotH = 0, dir = null;
      const studAt = new T.Vector3();
      // a large condenser hangs in its shock mount, screwed on by the mount's joint;
      // from there to the middle of its grille
      const tilt = Math.min(0, pitch);
      const ldcOff = new T.Vector3(0, 1.7, -2.7).applyAxisAngle(new T.Vector3(1, 0, 0), tilt);
      if (hasBoom) {
        // the stud at the end of the boom, found from where the mic has to be
        dir = new T.Vector3(0, Math.sin(elev), -Math.cos(elev));
        for (let i = 0; i < 4; i++) {
          const off = kind === 'ldc' ? ldcOff : clipReach(kind, dir, aim);
          if (face) studAt.copy(face).sub(off).z += kind === 'ldc' ? 2.5 : 0;
          else studAt.set(0, h - (kind === 'ldc' ? off.y : off.y - aim.y), -reach); // the grille's middle at h
          pivotH = Math.max(minP, Math.min(maxP, studAt.y - Math.abs(studAt.z) * Math.tan(elev)));
          const pivot = new T.Vector3(0, pivotH, 0);
          const d0 = studAt.clone().sub(pivot).normalize();
          const perp = new T.Vector3(0, -d0.z, d0.y);
          dir = studAt.clone().sub(along(pivot, perp, 0.75)).normalize();
        }
      } else {
        const off = clipReach(kind, UP, aim);
        studAt.set(0, face ? face.y - off.y : h - (off.y - aim.y), 0);
        pivotH = studAt.y;
      }

      // base and upright
      const from = round ? roundBase(g, bz) : tripod(g, bz, R, short);
      const top = hasBoom ? pivotH - 1.9 : studAt.y;
      const clutchTop = round ? Math.min(top - 1, Math.max(from + 6, pivotH * 0.74)) : Math.min(top - 0.8, short ? 13.5 : 34.5);
      upright(g, bz, from, clutchTop, short ? 3.2 : 4.6, top);

      const arm = new T.Group();
      arm.position.z = bz;
      arm.rotation.y = yaw;
      g.add(arm);

      if (!hasBoom) {
        tube(arm, [0, studAt.y - 0.35, 0], [0, studAt.y + 0.2, 0], 0.17, MAT.chrome(), 12);
        lath(arm, [[0.3, 0], [0.45, 0], [0.45, 0.14], [0.3, 0.14]], powder(), [0, studAt.y - 0.14, 0], UP, 24);
        mountMic(arm, kind, studAt, UP, aim);
        return;
      }

      // boom joint: neck on the upright, clamp plates round the pivot, two-ball T lever
      const pl = plastic(), m = powder(), cast = castBlack();
      lath(arm, [[0.3, 0], [0.56, 0], [0.58, 0.24], [0.5, 0.34], [0.5, 0.95], [0.44, 1.3], [0.3, 1.3]], cast, [0, pivotH - 2.1, 0], UP, 32);
      const X = new T.Vector3(1, 0, 0);
      [-0.36, 0.36].forEach((x) => {
        rbox(arm, 0.2, 1.35, 1.0, 0.08, cast, x, pivotH - 0.45, 0);
        lath(arm, [[0, -0.1], [0.66, -0.1], [0.66, 0.1], [0, 0.1]], cast, [x, pivotH, 0], X, 32);
      });
      lath(arm, [[0, 0], [0.44, 0], [0.44, 0.1], [0, 0.1]], MAT.chrome(), [0.46, pivotH, 0], X, 32);
      tube(arm, [0.5, pivotH, 0], [1.35, pivotH, 0], 0.22, pl, 16);
      lath(arm, [[0, 0], [0.32, 0], [0.32, 0.42], [0, 0.42]], pl, [1.15, pivotH, 0], X, 20);
      const hi = new T.Vector3(1.36, pivotH + 0.85, 0.34), lo = new T.Vector3(1.36, pivotH - 2.55, -1.02);
      tube(arm, hi, lo, 0.11, pl, 10);
      [hi, lo].forEach((p) => sphere(arm, 0.36, pl, p.x, p.y, p.z, 16));

      const pivot = new T.Vector3(0, pivotH, 0);
      const perp = new T.Vector3(0, -dir.z, dir.y);
      const P0 = along(pivot, perp, 0.75);
      const L = Math.max(5, studAt.clone().sub(P0).dot(dir));
      const P = (s) => along(P0, dir, s);
      // sleeve through the joint, with its collars and lock knob
      lath(arm, [[0.27, -2.1], [0.52, -2.1], [0.56, -1.92], [0.56, -1.55], [0.42, -1.44], [0.42, 1.44], [0.56, 1.55], [0.56, 1.92], [0.52, 2.1], [0.27, 2.1]], m, P(0), dir, 32);
      tube(arm, P(1.05), along(P(1.05), X, 0.7), 0.16, MAT.brushed(), 10);
      knob(arm, 0.58, 0.5, pl, along(P(1.05), X, 0.72), X, 20);
      lath(arm, [[0, 0], [0.24, 0], [0.24, 0.05], [0, 0.05]], MAT.brushed(), along(P(1.05), X, 0.98), X, 24);
      // tail with a ring clip and a foam grip
      const back = Math.max(4.5, Math.min(over ? 13 : 9.5, L * 0.5));
      tube(arm, P(-back), P(-2.0), 0.27, m, 18);
      lath(arm, [[0.2, 0], [0.38, 0], [0.43, 0.14], [0.43, 3.05], [0.38, 3.2], [0.2, 3.2]], foam(), P(-back - 0.2), dir, 28);
      const clipRing = add(arm, new T.TorusGeometry(0.42, 0.09, 8, 24), pl);
      orient(clipRing, P(-back + 3.7), dir);
      clipRing.rotateX(PI / 2);
      // front section, telescope collar with its round knob, inner tube
      const outer = Math.max(3, Math.min(L * 0.46, short ? 6 : 11.5));
      tube(arm, P(2.0), P(outer), 0.27, m, 18);
      lath(arm, [[0.22, -0.6], [0.4, -0.6], [0.46, -0.42], [0.46, 0.42], [0.4, 0.6], [0.22, 0.6]], pl, P(outer), dir, 28);
      tube(arm, P(outer), along(P(outer), X, 0.72), 0.15, pl, 10);
      const kp = along(P(outer), X, 0.82);
      sphere(arm, 0.55, pl, kp.x, kp.y, kp.z, 20);
      tube(arm, P(outer), P(L - 0.1), 0.215, m, 16);
      // disc and 3/8" stud
      lath(arm, [[0, -0.22], [0.46, -0.22], [0.48, -0.16], [0.48, -0.04], [0.44, 0], [0, 0]], pl, P(L), dir, 32, 0.03, 24);
      tube(arm, P(L - 0.1), P(L + 0.38), 0.18, MAT.chrome(), 12);
      const stud = P(L);

      if (o.pair) {
        // stereo bar across the boom tip with a spaced pair of pencil condensers splayed
        const half = o.pair / 2;
        const c = along(stud, dir, 0.3);
        rbox(arm, o.pair + 1.2, 0.3, 0.9, 0.12, MAT.black(), c.x, c.y, c.z);
        [-1, 1].forEach((sx) => {
          const at = new T.Vector3(c.x + sx * half, c.y, c.z);
          tube(arm, at, along(at, UP, 0.5), 0.17, MAT.chrome(), 10);
          mountMic(arm, 'cond', along(at, UP, 0.3), UP, new T.Vector3(sx * 0.45, -0.85, -0.3).normalize());
        });
        return;
      }
      if (kind === 'ldc' && S.ldcPart) {
        const mount = new T.Group();
        mount.position.copy(along(stud, dir, 0.35));
        mount.rotation.x = tilt;
        const mc = S.ldcPart();
        mc.rotation.y = PI; // its front to the performer, the joint toward the stand
        mc.position.set(0, 3.3, -2.7);
        mount.add(mc);
        arm.add(mount);
        return;
      }
      mountMic(arm, kind, stud, dir, aim);
    },
  });

  S.micBody = micBody;
  S.mountMic = mountMic;
  S.micMesh = meshMat;
})();
