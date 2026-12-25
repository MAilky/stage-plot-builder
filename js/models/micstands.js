/*
 * Microphones and microphone stands, modelled by hand from product photos (no maker files).
 *   K&M 210/9-style tripod boom: height 900-1605 mm, two-section boom 425-775 mm,
 *   25 mm lower tube, 20 mm upper tube, folding legs from a cast hub with braces to a
 *   lower collar, T-bar height clutch, side clamp knob at the boom joint, end counterweight.
 *   K&M 259-style short boom: the same parts on a small tripod.
 *   K&M 260-style straight stand: cast round base about 270 mm across.
 *   Mics: handheld dynamic vocal (ball grille), instrument dynamic (flat grille),
 *   pencil condenser. 3/8" thread stud and a swivel clip at the boom tip.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, cyl, rod, sphere, canvasTex, M, rbox } = S.util;
  const PI = Math.PI;
  const UP = new T.Vector3(0, 1, 0);
  const V = (a) => new T.Vector3(a[0], a[1], a[2]);

  const powder = () => std(0x2a2a2e, 0.3, 0.6, { key: 'ms-powder' });
  const plastic = () => std(0x1a1a1a, 0.45, 0.05, { key: 'ms-plastic' });
  const castIron = () => std(0x171717, 0.3, 0.6, { key: 'ms-cast' });

  // wire mesh for mic grilles
  // woven wire mesh: diagonal steel wires over a dark inside
  function meshMat() {
    return M('ms|mesh', () => {
      const t = canvasTex('micMesh', 256, 256, (g, w, h) => {
        g.fillStyle = '#35373b';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#e6e8ea';
        g.lineWidth = 7;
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
      t.repeat.set(3, 2);
      return new T.MeshStandardMaterial({ color: 0xe0e2e4, map: t, bumpMap: t, bumpScale: 1.2, roughness: 0.36, metalness: 0.62 });
    });
  }

  // Lathe from [r, y] points (y ascending), optional knurl (ridges around the rim).
  function latheGeo(pts, seg = 40, knurl = 0, ridges = 14) {
    const geo = new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg);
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
    m.position.copy(V(a));
    m.quaternion.setFromUnitVectors(UP, dir.clone().normalize());
    return m;
  }
  function lath(g, pts, mat, a, dir, seg, knurl, ridges) {
    return orient(add(g, latheGeo(pts, seg, knurl, ridges), mat), a, dir || UP);
  }
  // Tube with soft rolled ends.
  function tube(g, a, b, r, mat, seg = 24) {
    return rod(g, a, b, r, mat, seg);
  }
  // Round knob with a ridged grip, axis along dir, centred on a.
  function knob(g, r, t, mat, a, dir, ridges = 14) {
    const pts = [[0, -t / 2], [r * 0.82, -t / 2], [r, -t / 2 + t * 0.25], [r, t / 2 - t * 0.25], [r * 0.82, t / 2], [0, t / 2]];
    return lath(g, pts, mat, a, dir, 56, 0.05, ridges);
  }
  // T-bar screw: stem out from a along dir, cross bar at its end.
  function tbar(g, a, dir, len, bar, mat) {
    const d = dir.clone().normalize();
    const e = V(a).add(d.clone().multiplyScalar(len));
    tube(g, a, e.toArray(), 0.16, MAT.chrome(), 12);
    let cross = new T.Vector3().crossVectors(d, UP);
    if (cross.lengthSq() < 0.01) cross = new T.Vector3(1, 0, 0);
    cross = new T.Vector3().crossVectors(cross, d).normalize(); // bar stands up across the stem
    const p0 = e.clone().add(cross.clone().multiplyScalar(-bar / 2)), p1 = e.clone().add(cross.clone().multiplyScalar(bar / 2));
    tube(g, p0.toArray(), p1.toArray(), 0.22, mat, 16);
    sphere(g, 0.25, mat, p0.x, p0.y, p0.z, 12);
    sphere(g, 0.25, mat, p1.x, p1.y, p1.z, 12);
    lath(g, [[0, 0], [0.32, 0], [0.32, 0.5], [0, 0.5]], mat, e.clone().add(d.clone().multiplyScalar(-0.5)).toArray(), d, 20);
  }

  /* ---------------------------------------------------------- mics */
  // Built along -y from the clip swivel at the origin; the body sits 1.25" off the swivel on +z.
  function mic(kind) {
    if (kind === 'ldc' && S.ldcPart) return S.ldcPart();
    const g = new T.Group();
    const o = 1.25; // body axis offset
    const body = new T.Group();
    body.position.z = o;
    g.add(body);
    const dark = std(0x1d1e20, 0.35, 0.5, { key: 'ms-micbody' });
    if (kind === 'cond') {
      // pencil condenser
      add(body, latheGeo([[0, -2.6], [0.4, -2.6], [0.42, -2.5], [0.42, 2.4], [0.38, 2.6], [0, 2.6]], 32), std(0x2c2c2c, 0.3, 0.75, { key: 'ms-pencil' }));
      add(body, latheGeo([[0, -4.05], [0.24, -4.05], [0.36, -3.95], [0.41, -3.7], [0.41, -2.6], [0, -2.6]], 32), meshMat());
      add(body, new T.TorusGeometry(0.41, 0.04, 8, 32), MAT.chrome()).rotation.x = PI / 2;
      body.children[2].position.y = -2.62;
    } else if (kind === 'inst') {
      // flat-grille instrument dynamic
      add(body, latheGeo([[0, -2.3], [0.6, -2.3], [0.63, -2.15], [0.62, -0.8], [0.52, 1.2], [0.44, 2.2], [0.4, 2.35], [0, 2.35]], 32), dark);
      add(body, latheGeo([[0, -4.0], [0.42, -4.0], [0.55, -3.9], [0.6, -3.6], [0.6, -2.3], [0, -2.3]], 32), meshMat());
      const ring = add(body, new T.TorusGeometry(0.61, 0.05, 8, 32), MAT.chrome(), 0, -2.3, 0);
      ring.rotation.x = PI / 2;
    } else {
      // handheld vocal dynamic with a ball grille
      add(body, latheGeo([[0, -3.0], [0.8, -3.0], [0.86, -2.9], [0.86, -2.6], [0.8, -2.45], [0.78, -1.5], [0.66, 0.3], [0.52, 1.8], [0.45, 2.25], [0.4, 2.4], [0, 2.4]], 36), dark);
      const ball = add(body, latheGeo([[0, -4.95], [0.45, -4.88], [0.8, -4.62], [0.98, -4.2], [1.0, -3.85], [0.95, -3.45], [0.88, -3.1], [0.86, -2.95], [0, -2.95]], 36), meshMat());
      ball.castShadow = true;
      const ring = add(body, new T.TorusGeometry(0.87, 0.06, 8, 40), MAT.chrome(), 0, -2.98, 0);
      ring.rotation.x = PI / 2;
      // the band round the middle of the ball, and the on/off switch
      add(body, new T.TorusGeometry(0.995, 0.045, 6, 40), std(0x9ea2a8, 0.35, 0.85, { key: 'ms-band' }), 0, -3.82, 0).rotation.x = PI / 2;
      add(body, new T.BoxGeometry(0.34, 0.85, 0.14), plastic(), 0, -1.35, 0.76);
      add(body, new T.BoxGeometry(0.18, 0.3, 0.1), MAT.chrome(), 0, -1.5, 0.84);
    }
    // XLR end
    const tail = kind === 'cond' ? 2.6 : kind === 'inst' ? 2.35 : 2.4;
    add(body, latheGeo([[0, tail], [0.3, tail], [0.3, tail + 0.12], [0, tail + 0.12]], 20), MAT.chrome());
    // clip: cradle ring around the body, arm and swivel
    const cm = plastic();
    const ring = add(body, new T.TorusGeometry(kind === 'cond' ? 0.5 : kind === 'inst' ? 0.7 : 0.82, 0.16, 10, 36, PI * 1.35), cm, 0, -0.2, 0);
    ring.rotation.x = PI / 2;
    ring.rotation.z = PI * 0.82;
    add(g, new T.BoxGeometry(0.55, 1.5, 0.5), cm, 0, -0.2, o * 0.45);
    knob(g, 0.5, 0.45, cm, [0.36, 0, 0], new T.Vector3(1, 0, 0), 12);
    add(g, new T.CylinderGeometry(0.34, 0.34, 0.7, 20), cm, 0, 0, 0).rotation.z = PI / 2;
    return g;
  }

  /* ---------------------------------------------------------- stands */
  // Tripod boom stand. One leg toward the audience, two splay back either side of the boom.
  S.define('micstand', {
    build(G, o, w, h, d) {
      const g = new T.Group();
      G.add(g);
      if (o.dir) g.rotation.y = o.dir === 'l' ? 0.75 : -0.75;
      const m = powder(), pl = plastic();
      const style = o.base || 'tripod';
      const short = h < 36;
      const hasBoom = o.boom !== false;
      const R = Math.min(o.spread || (short ? 9.5 : 14.5), Math.min(w, d) / 2 - 0.6);
      let reach = hasBoom ? Math.min(o.reach || 26, d * 0.75) : 0;
      let bz = 0;
      if (hasBoom) bz = style === 'round' ? Math.min(d / 2 - 6, reach * 0.5) : Math.max(0, Math.min(d / 2 - 0.6 - R, reach * 0.6));
      if (o.bz != null) bz = o.bz;
      G.userData.anchor = [0, bz];
      let micH = h;
      // Fitted to a singer (o.fit = their mouth, in this stand's frame): the mic is
      // set just short of the lips and the boom swings round to get it there.
      const fit = o.fit && new T.Vector3(...o.fit);
      let yaw = 0;
      if (fit) {
        const back = new T.Vector3(-fit.x, 0, bz - fit.z).normalize(); // from the mouth to the stand
        if (hasBoom) {
          const tip = fit.clone().addScaledVector(back, 5.55);
          const rx = tip.x, rz = tip.z - bz, hr = Math.max(2, Math.hypot(rx, rz));
          reach = Math.sqrt(Math.max(1, hr * hr - 1.3 * 1.3));
          yaw = Math.atan2(1.3, reach) - Math.atan2(rx, -rz);
          micH = fit.y; // the tip is set 0.5" higher below
        } else {
          micH = fit.y - 2.06;
          yaw = Math.atan2(back.x, back.z);
        }
      }
      const pivotH = hasBoom ? Math.max(short ? 8.5 : 12, fit ? micH - 5 : micH - reach * 0.2 - 4) : micH - 2.2;

      let tubeBot, hubH = 0;
      if (style === 'round') {
        // cast round base on a rubber ring, threaded socket
        lath(g, [[0, 0.1], [5.25, 0.1], [5.45, 0.22], [5.45, 0.5], [5.1, 0.78], [3.2, 1.05], [1.6, 1.22], [0, 1.28]], castIron(), [0, 0, bz], UP, 64);
        const rr = add(g, new T.TorusGeometry(5.2, 0.12, 8, 64), MAT.rubber(), 0, 0.12, bz);
        rr.rotation.x = PI / 2;
        lath(g, [[0, 1.2], [0.85, 1.2], [0.85, 1.9], [0.7, 2.3], [0, 2.3]], castIron(), [0, 0, bz], UP, 32);
        tubeBot = 2.1;
      } else {
        hubH = short ? 5.2 : 10.5;
        const yc = short ? 1.9 : 3.8; // brace collar
        tubeBot = yc - 0.9;
        // hub housing
        lath(g, [[0.5, 0], [1.4, 0], [1.55, 0.35], [1.45, 1.6], [1.05, 2.8], [0.7, 3.2], [0.5, 3.2]], pl, [0, hubH - 1.6, bz], UP, 48);
        tbar(g, [0, hubH + 0.6, bz], new T.Vector3(1, 0, 0.35), 1.6, 1.8, pl);
        // brace collar and tube end cap
        lath(g, [[0.5, 0], [0.78, 0], [0.82, 0.2], [0.82, 1.0], [0.78, 1.2], [0.5, 1.2]], pl, [0, yc - 0.6, bz], UP, 32);
        lath(g, [[0, 0], [0.45, 0], [0.52, 0.15], [0.52, 0.5], [0, 0.5]], pl, [0, tubeBot - 0.35, bz], UP, 24);
        for (let i = 0; i < 3; i++) {
          const a = PI * 0.5 + (i / 3) * PI * 2; // one leg toward the audience, two back beside the boom
          const cx = Math.cos(a), cz = Math.sin(a);
          const top = [cx * 1.3, hubH - 0.9, bz + cz * 1.3];
          const foot = [cx * R, 0.75, bz + cz * R];
          tube(g, top, foot, 0.42, m, 20);
          // pivot lug and rivet
          const lug = add(g, new T.BoxGeometry(0.95, 1.4, 0.95), pl, cx * 1.45, hubH - 0.9, bz + cz * 1.45);
          lug.rotation.y = -a;
          const rv = add(g, new T.CylinderGeometry(0.17, 0.17, 1.15, 12), MAT.chrome(), cx * 1.45, hubH - 0.9, bz + cz * 1.45);
          rv.rotation.z = PI / 2;
          rv.rotation.y = -a + PI / 2;
          // rubber boot on the foot, pointing back along the leg
          const back = V(top).sub(V(foot)).normalize();
          lath(g, [[0, -0.15], [0.52, -0.15], [0.62, 0.05], [0.64, 0.9], [0.55, 2.1], [0.46, 2.5], [0, 2.5]], MAT.rubber(), [foot[0] - back.x * 0.35, 0.62, foot[2] - back.z * 0.35], back, 24);
          // brace from the lower collar to the leg
          const t = 0.42;
          const lp = [top[0] + (foot[0] - top[0]) * t, top[1] + (foot[1] - top[1]) * t, top[2] + (foot[2] - top[2]) * t];
          const cp = [cx * 0.8, yc, bz + cz * 0.8];
          const br = tube(g, cp, lp, 0.2, m, 12);
          br.scale.set(1.5, 1, 0.7);
          sphere(g, 0.24, MAT.chrome(), lp[0], lp[1], lp[2], 10);
        }
      }
      // upright: 25 mm lower tube, clutch, 20 mm upper tube
      const lowerTop = hasBoom ? hubH + 2 + (pivotH - hubH - 2) * 0.48 : hubH + 2 + (pivotH - hubH - 2) * 0.5;
      tube(g, [0, tubeBot, bz], [0, lowerTop, bz], 0.49, m, 28);
      lath(g, [[0.45, 0], [0.82, 0], [0.86, 0.3], [0.8, 1.3], [0.6, 2.0], [0.42, 2.15], [0.4, 2.15]], pl, [0, lowerTop - 0.6, bz], UP, 40);
      tbar(g, [0, lowerTop + 0.4, bz], new T.Vector3(1, 0, 0.35), 1.1, 2.4, pl);
      const upTop = hasBoom ? pivotH - 1.3 : micH - 0.6;
      tube(g, [0, lowerTop + 1.4, bz], [0, upTop, bz], 0.39, m, 28);

      if (!hasBoom) {
        // straight stand: thread stud then the clip on top
        tube(g, [0, upTop - 0.2, bz], [0, upTop + 0.6, bz], 0.18, MAT.chrome(), 12);
        const mc = mic(o.mic || 'dyn');
        mc.position.set(0, upTop + 0.7, bz);
        mc.rotation.set(2.3, yaw, 0, 'YXZ'); // pointing up and back to the performer
        g.add(mc);
        return;
      }

      // boom joint: neck on the upright, two clamp discs, big side knob. The joint
      // and boom turn on the upright, so a fitted stand can swing to its singer.
      lath(g, [[0.36, 0], [0.62, 0], [0.66, 0.25], [0.6, 1.2], [0.36, 1.25]], pl, [0, upTop - 0.4, bz], UP, 32);
      const arm = new T.Group();
      arm.position.z = bz;
      arm.rotation.y = yaw;
      g.add(arm);
      add(arm, new T.BoxGeometry(0.5, 1.4, 1.3), pl, 0.05, pivotH - 0.45, 0);
      const X = new T.Vector3(1, 0, 0);
      knob(arm, 1.05, 0.5, pl, [0.1, pivotH, 0], X, 18);
      knob(arm, 1.05, 0.5, pl, [0.62, pivotH, 0], X, 18);
      tube(arm, [0, pivotH, 0], [2.2, pivotH, 0], 0.17, MAT.chrome(), 12);
      knob(arm, 1.15, 0.85, pl, [2.15, pivotH, 0], X, 10);
      const bx = 1.3; // boom sits beside the upright
      const tipY = micH + 0.5, tipZ = -reach;
      const dir = new T.Vector3(0, tipY - pivotH, tipZ);
      const L = dir.length();
      dir.normalize();
      const P = (s) => [bx, pivotH + dir.y * s, dir.z * s];
      // sleeve through the joint
      lath(arm, [[0.38, -1.7], [0.6, -1.7], [0.66, -1.4], [0.66, 1.4], [0.6, 1.7], [0.38, 1.7]], pl, P(0), dir, 32);
      const back = short ? 4.5 : 7;
      const outer = Math.min(L * 0.5, short ? 6 : 13);
      tube(arm, P(-back), P(outer), 0.39, m, 24);
      // telescope clamp and inner section
      lath(arm, [[0.3, -0.7], [0.5, -0.7], [0.56, -0.5], [0.56, 0.5], [0.5, 0.7], [0.3, 0.7]], pl, P(outer), dir, 32);
      tbar(arm, P(outer), new T.Vector3(1, 0, 0), 0.9, 1.4, pl);
      tube(arm, P(outer), P(L - 0.4), 0.3, m, 20);
      tube(arm, P(L - 0.5), P(L + 0.3), 0.17, MAT.chrome(), 12);
      // counterweight on the back end
      const neg = dir.clone().negate();
      lath(arm, [[0, -1.0], [0.62, -1.0], [0.82, -0.8], [0.88, -0.4], [0.88, 1.8], [0.82, 2.15], [0.55, 2.35], [0, 2.4]], std(0x121212, 0.3, 0.6, { key: 'ms-weight' }), P(-back), neg, 40);
      const rx = fit ? PI / 2 + 0.17 : o.mic === 'ldc' ? 0 : o.mic === 'cond' && h > 70 ? 0.3 : 1.25; // toward the performer; overheads point down
      if (o.pair) {
        // stereo bar across the boom tip with a spaced pair of pencil mics splayed outwards
        const ty = tipY + dir.y * 0.3, tz = tipZ + dir.z * 0.3;
        const half = o.pair / 2;
        rbox(arm, o.pair + 1.2, 0.3, 0.9, 0.12, MAT.black(), bx, ty, tz);
        [-1, 1].forEach((sx) => {
          lath(arm, [[0, 0], [0.32, 0], [0.32, 0.5], [0, 0.5]], pl, [bx + sx * half, ty - 0.55, tz], UP, 20);
          const mc = mic(o.mic || 'cond');
          mc.position.set(bx + sx * half, ty - 0.1, tz);
          mc.rotation.set(rx, sx * 0.55, 0, 'YXZ');
          arm.add(mc);
        });
        return;
      }
      const mc = mic(o.mic || 'dyn');
      const ext = fit ? 0 : 0.5; // a fitted boom ends where the swivel has to be
      mc.position.set(bx, tipY + dir.y * ext, tipZ + dir.z * ext);
      mc.rotation.x = rx;
      arm.add(mc);
    },
  });

  S.micPart = mic;
  S.micMesh = meshMat;
})();
