/*
 * Direct-drive turntables in the Technics SL-1200 / 1210 family, and the
 * Pioneer PLX-1000. Plinth 453 x 353 mm; the 169 mm height includes the lid,
 * which DJs take off, so none is drawn. Positions are millimetres on the
 * plinth, from the back left corner, taken from the maker's top view.
 * Original artwork only, no logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.djKit) return;
  const T = window.THREE;
  const { add, rbox, cyl, rod, sphere, std, MAT } = S.util;
  const { unit, panel, paint, lamp, picture, legend, frame, pen } = S.djKit;
  const PI = Math.PI;

  const PLATTER = { x: 178, y: 176, r: 166 };

  const SILVER = { body: 0xb6b9be, top: '#c4c7cc', ink: '#1c1d20', metal: 0.75, rough: 0.34, button: 0xd9dbdf, fg: '#1c1d20', recess: '#aeb2b8', silver: true };
  const BLACK = { body: 0x17181b, top: '#1a1b1e', ink: '#d9dce2', metal: 0.4, rough: 0.45, button: 0x55585f, fg: '#f2f3f5', recess: '#101113', silver: false };

  const record = (label) =>
    picture(`vinyl${label}`, 1024, 1024, (c, w) => {
      const h = w / 2;
      c.fillStyle = '#0b0b0d';
      c.beginPath();
      c.arc(h, h, h, 0, 2 * PI);
      c.fill();
      // grooves, with a gap between tracks and two soft glints across them
      for (let r = h * 0.36; r < h * 0.97; r += 2.4) {
        const gap = [0.52, 0.66, 0.82].some((t) => Math.abs(r / h - t) < 0.006);
        c.strokeStyle = gap ? '#050506' : r % 7 < 2.4 ? 'rgba(120,124,135,0.22)' : 'rgba(70,72,80,0.2)';
        c.lineWidth = gap ? 5 : 1.1;
        c.beginPath();
        c.arc(h, h, r, 0, 2 * PI);
        c.stroke();
      }
      const sheen = c.createConicGradient ? c.createConicGradient(0.7, h, h) : null;
      if (sheen) {
        [[0, 0], [0.06, 0.16], [0.14, 0], [0.5, 0], [0.56, 0.16], [0.64, 0], [1, 0]].forEach(([t, a]) => sheen.addColorStop(t, `rgba(255,255,255,${a})`));
        c.fillStyle = sheen;
        c.beginPath();
        c.arc(h, h, h * 0.97, 0, 2 * PI);
        c.arc(h, h, h * 0.36, 0, 2 * PI, true);
        c.fill();
      }
      c.fillStyle = label;
      c.beginPath();
      c.arc(h, h, h * 0.33, 0, 2 * PI);
      c.fill();
      c.fillStyle = '#f4efe4';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `bold ${h * 0.085}px Arial, sans-serif`;
      c.fillText('SIDE A', h, h - h * 0.17);
      c.font = `${h * 0.055}px Arial, sans-serif`;
      c.fillText('33⅓ RPM  STEREO', h, h + h * 0.18);
      c.fillRect(h - h * 0.2, h + h * 0.11, h * 0.4, 3);
    }, { rough: 0.3, glow: 0.05 });

  // the platter's strobe band: four rows of dots on a sloped black ring
  function strobe(G, cx, cz, y0) {
    const tilt = Math.atan(7 / 17), count = 188;
    const rows = [[160.6, 1.75], [156.6, 1.1], [152.6, 1.75], [148.8, 1.1]];
    const geo = new T.CylinderGeometry(1, 1, 0.7, 8);
    const mat = std(0xf0f2f5, 0.3, 0.55, { key: 'ttdot', emissive: 0x9a9ea6, emissiveIntensity: 0.4 });
    const dots = new T.InstancedMesh(geo, mat, rows.length * count);
    const m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), up = new T.Vector3(0, 1, 0), nor = new T.Vector3();
    let n = 0;
    rows.forEach(([r, size], k) => {
      for (let i = 0; i < count; i++) {
        const a = ((i + (k % 2) * 0.5) / count) * 2 * PI;
        nor.set(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt));
        q.setFromUnitVectors(up, nor);
        v.set(cx + Math.cos(a) * r, y0 + (163 - r) * (7 / 17) + 0.3, cz + Math.sin(a) * r);
        dots.setMatrixAt(n++, m.compose(v, q, s.set(size, 1, size)));
      }
    });
    G.add(dots);
  }

  // lettering lying flat on a part
  function flat(G, text, fg, w, h, x, y, z) {
    legend(G, text, fg, w, h, x, y, z);
    G.children[G.children.length - 1].rotation.x = -PI / 2;
  }

  // a ring of small ribs round a knob or collar
  function knurl(G, x, y, z, r, h, n, mat) {
    const geo = new T.BoxGeometry(1.1, h, 1.6);
    const ribs = new T.InstancedMesh(geo, mat, n);
    const m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), up = new T.Vector3(0, 1, 0);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI;
      q.setFromAxisAngle(up, -a + PI / 2);
      ribs.setMatrixAt(i, m.compose(v.set(x + Math.cos(a) * r, y, z + Math.sin(a) * r), q, one));
    }
    G.add(ribs);
  }

  function turntable(G, W, D, lk, name, o) {
    const X = (x) => x - W / 2, Z = (y) => y - D / 2;
    const TOP = 71;
    const body = paint(lk.body, lk.rough, lk.metal);
    const chrome = MAT.chrome(), alu = MAT.alu(), black = paint(0x0d0d0f, 0.45, 0.35), rubber = paint(0x0c0c0d, 0.9, 0);
    const key = paint(lk.button, 0.3, 0.85);
    // feet, the rubber base and the cast top
    [[42, 42], [W - 42, 42], [42, D - 42], [W - 42, D - 42]].forEach(([x, y]) => {
      cyl(G, 34, 37, 11, rubber, X(x), 0, Z(y), 32);
      cyl(G, 27, 27, 6, alu, X(x), 11, Z(y), 32);
    });
    rbox(G, W - 3, 24, D - 3, 8, rubber, 0, 29, 0);
    rbox(G, W, 31, D, 7, body, 0, 55.5, 0);

    // the top plate and everything printed on it
    panel(G, `tt|${name}`, W - 14, 0, D / 2 - 7, TOP + 1.3, -D / 2 + 7, TOP + 1.3, (P) => {
      const U = pen(P, frame(0, 0, 1, 7, 7));
      P.surface(lk.top);
      const ink = lk.ink, edge = lk.silver ? '#8d9198' : '#2f3137';
      // recesses for the 45 adaptor and the arm base, and the spare headshell socket
      U.dot(35, 34.5, 22.5, lk.silver ? '#8f939a' : '#08090a');
      U.dot(380, 88, 63, lk.recess);
      U.arc(380, 88, 62, 0, 2 * PI, edge, 1.6);
      U.arc(380, 88, 60.4, PI * 0.8, PI * 1.7, 'rgba(255,255,255,0.35)', 1);
      U.dot(322, 31, 8.6, edge), U.dot(322, 31, 6.6, '#050506');
      // the pitch control in its own plate
      U.rect(409, 187, 430, 309, lk.recess, 2), U.frame(409, 187, 430, 309, edge, 0.8, 2);
      U.rect(417.8, 193, 421.2, 302, '#050506', 1.7);
      [['-8', 198], ['6', 210.5], ['4', 223], ['2', 235.5], ['0', 248], ['2', 260.5], ['4', 273], ['6', 285.5], ['+8', 298]].forEach(([s, y], i) => {
        if (i !== 4) U.text(400.5, y, s, 6.2, ink, 'center', 700);
        U.rect(405, y - 1.5, 408, y + 1.5, ink);
      });
      U.rect(401, 246.6, 406, 249.4, o.mk2 ? '#3ee06a' : '#ff3b30', 1);
      U.text(419.5, 314, 'PITCH ADJ.', 5.6, ink, 'center', 600);
      if (!o.mk2) {
        U.line(399, 248, 386, 248, ink, 0.8), U.line(386, 248, 386, 275, ink, 0.8);
        U.text(383, 298, o.plx ? 'QUARTZ' : 'RESET', 5, ink, 'center', 600);
        U.rect(409.3, 164.2, 430.7, 174.4, '#0b0c0e', 1.5);
      }
      // black surrounds for the keys
      U.rect(10, 307, 53.5, 343, '#0b0c0e', 2);
      U.rect(56.4, 333.6, 82, 343.4, '#0b0c0e', 1.5), U.rect(82.6, 333.6, 108.2, 343.4, '#0b0c0e', 1.5);
      // the speed scale by the power knob, and the model along the front
      ['+6.4', '3.3', '0', '-3.3'].forEach((s, i) => (U.dot(40, 290.5 + i * 4.8, 0.8, ink), U.text(46.5, 290.5 + i * 4.8, s, 3.9, ink, 'center', 600)));
      U.text(296, 339, o.plx ? `PROFESSIONAL TURNTABLE  ${name}` : `DIRECT DRIVE TURNTABLE SYSTEM  ${name}`, 5.4, ink, 'left', 600);
    }, 'full');

    // the 45 adaptor, parked in its well
    cyl(G, 19.5, 20, 9, alu, X(35), TOP, Z(34.5), 48);
    cyl(G, 13, 13, 1, paint(0x9ea2a8, 0.2, 0.95), X(35), TOP + 9, Z(34.5), 40);
    cyl(G, 3.6, 3.6, 1.6, black, X(35), TOP + 9.4, Z(34.5), 24);

    // platter: the shadow gap, the silver lip, the strobe band, the mat
    const cx = X(PLATTER.x), cz = Z(PLATTER.y);
    cyl(G, 150, 150, 6, black, cx, TOP, cz, 96);
    cyl(G, 166, 166, 5, paint(0xc9ccd1, 0.24, 0.95), cx, TOP + 5, cz, 128);
    cyl(G, 146, 163, 7, paint(0x121316, 0.4, 0.55), cx, TOP + 10, cz, 128);
    strobe(G, cx, cz, TOP + 10);
    cyl(G, 141.5, 141.5, 1.4, paint(0x141519, 0.98, 0), cx, TOP + 17, cz, 96);
    cyl(G, 150.5, 150.5, 1.6, paint(0x0b0b0d, 0.35, 0.1), cx, TOP + 18.4, cz, 128);
    const disc = add(G, new T.CircleGeometry(150.5, 128), record(o.label), cx, TOP + 20.1, cz);
    disc.rotation.x = -PI / 2;
    cyl(G, 3.6, 3.6, 13, chrome, cx, TOP + 19, cz, 24);
    sphere(G, 3.6, chrome, cx, TOP + 32, cz);

    // tonearm base, height collar and gimbal
    const ax = X(380), az = Z(88), H = TOP + 37;
    cyl(G, 55, 57.5, 3.4, paint(lk.body, 0.28, 0.85), ax, TOP, az, 64);
    cyl(G, 46, 46, 1.2, paint(0x222327, 0.35, 0.7), ax, TOP + 3.4, az, 56);
    cyl(G, 35, 36, 9, paint(0x141518, 0.35, 0.55), ax, TOP + 4, az, 56);
    knurl(G, ax, TOP + 8.5, az, 36, 8, 90, paint(0x26282d, 0.3, 0.6));
    for (let i = 0; i < 13; i++) {
      const a = PI * (0.55 + i * 0.07);
      rbox(G, 1.1, 0.4, i % 2 ? 3 : 5, 0.15, paint(0xe8eaee, 0.5, 0), ax + Math.cos(a) * 30, TOP + 13.2, az + Math.sin(a) * 30).rotation.y = -a + PI / 2;
    }
    cyl(G, 22, 24, 11, alu, ax, TOP + 13, az, 48);
    [-1, 1].forEach((s) => rbox(G, 6, 17, 13, 2.4, chrome, ax + s * 18, H - 5, az));
    const gimbal = add(G, new T.TorusGeometry(17.5, 3, 12, 48), chrome, ax, H, az);
    gimbal.rotation.x = PI / 2;
    [-1, 1].forEach((s) => cyl(G, 2.6, 2.6, 2, black, ax + s * 21.5, H - 1, az, 16));

    // the S-shaped arm, its collar and the counterweight behind the pivot
    const pts = [[383, 72], [380.5, 90], [379, 113], [378.5, 139], [385.5, 172], [392, 201], [390.5, 227], [383.5, 247], [371.5, 265.5]].map(([x, y]) => new T.Vector3(X(x), H, Z(y)));
    add(G, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 96, 4.4, 16, false), chrome, 0, 0, 0);
    rod(G, [X(376), H, Z(259)], [X(368.5), H, Z(270)], 6.4, paint(0xc9ccd2, 0.2, 0.95));
    rod(G, [X(369.6), H, Z(268.4)], [X(367.6), H, Z(271.4)], 6.9, black);
    rod(G, [X(383), H, Z(74)], [X(383.6), H, Z(58)], 5, chrome);
    rod(G, [X(383.6), H, Z(27)], [X(383.6), H, Z(52)], 14.5, paint(0xc3c7cd, 0.22, 0.95));
    rod(G, [X(383.6), H, Z(52)], [X(383.6), H, Z(61)], 15.3, paint(0x1b1c20, 0.35, 0.5));
    rod(G, [X(383.6), H, Z(24)], [X(383.6), H, Z(27.2)], 9, black);

    // anti-skate dial, cue lever, lock lever and the arm rest
    cyl(G, 12.5, 13, 13, black, X(419.7), TOP, Z(94), 32);
    knurl(G, X(419.7), TOP + 6.5, Z(94), 13, 12, 40, paint(0x2a2c31, 0.3, 0.6));
    for (let i = 0; i < 8; i++) {
      const a = PI * (0.85 + i * 0.17);
      rbox(G, 0.9, 0.3, 2.6, 0.1, paint(0xf0f1f3, 0.5, 0), X(419.7) + Math.cos(a) * 9, TOP + 13.2, Z(94) + Math.sin(a) * 9).rotation.y = -a + PI / 2;
    }
    cyl(G, 4.5, 5, H - TOP - 8, alu, X(397.5), TOP, Z(115), 20);
    rod(G, [X(397.5), H - 8, Z(115)], [X(412), H + 1, Z(150)], 1.9, black);
    rod(G, [X(409.5), H - 0.6, Z(144)], [X(414), H + 2.2, Z(155)], 3.3, black);
    rbox(G, 8, 9, 15, 2.4, black, X(399), TOP + 6, Z(70));
    cyl(G, 4.5, 6, H - TOP - 7, alu, X(378.6), TOP, Z(137), 20);
    rbox(G, 14, 6, 9, 2, black, X(378.6), H - 4.5, Z(137));
    rbox(G, 2.4, 7, 9, 0.8, black, X(385), H - 1, Z(137));

    // headshell and cartridge, angled in toward the record
    const head = new T.Group();
    head.position.set(X(353.5), H, Z(292.5));
    head.rotation.y = -0.585;
    G.add(head);
    rod(head, [0, 0, -34], [0, 0, -22], 6, chrome);
    rbox(head, 20, 4.4, 47, 2, paint(0x141518, 0.5, 0.4), 0, 0.4, 1);
    [-5, 5].forEach((x) => {
      rbox(head, 2.8, 0.4, 13, 0.6, paint(0x4a4d55, 0.4, 0.5), x, 2.8, 9);
      cyl(head, 2.1, 2.1, 0.8, chrome, x, 2.6, -1, 16);
    });
    rbox(head, 15.5, 10.5, 24, 2.4, paint(o.mk2 ? 0x1b1c20 : 0xb3261e, 0.4, 0.2), 0, -7, 9);
    rbox(head, 9, 4, 6, 1, paint(0xd9d4c6, 0.5, 0), 0, -11, 21);
    cyl(head, 0.7, 0.2, 6, chrome, 0, -17, 21.5, 8);
    rod(head, [10, 0.6, 5], [23, 2.6, 11], 1.4, chrome);

    // start/stop, the speed keys, strobe lamp, power knob and target light
    S.djKit.PART.lit(liftedGroup(G, X(31.7), TOP + 1.5, Z(325)), { w: 39, h: 30, th: 4.6, col: lk.button, glow: 0.04, label: 'START · STOP', fg: lk.fg }, 0, 0);
    [[69.2, '33', 1], [95.4, '45', 0]].forEach(([x, s, on]) => {
      rbox(G, 23, 3.4, 7.6, 1.2, key, X(x), TOP + 2.4, Z(338.5));
      flat(G, s, lk.fg, 9, 6, X(x - 5), TOP + 4.3, Z(338.5));
      rbox(G, 7, 0.6, 2.6, 0.3, on ? lamp(0xff3b30, 1) : paint(0x3a1210, 0.5, 0), X(x + 5), TOP + 4.3, Z(338.5));
    });
    if (!o.mk2) {
      rbox(G, 19.4, 3, 8, 1.2, key, X(420), TOP + 2.2, Z(169.3));
      flat(G, o.plx ? '±8' : '×2', lk.fg, 8, 6, X(416), TOP + 3.9, Z(169.3));
      rbox(G, 6.5, 0.6, 2.4, 0.3, lamp(0xff3b30, 1), X(424.5), TOP + 3.9, Z(169.3));
      cyl(G, 9, 9.4, 1.2, black, X(386), TOP, Z(284.5), 32);
      cyl(G, 7.6, 7.6, 4, paint(0xcfd2d7, 0.25, 0.9), X(386), TOP + 0.6, Z(284.5), 32);
    }
    // the pitch cap
    const cap = paint(0xc9ccd2, 0.24, 0.9);
    rbox(G, 17.5, 3, 20, 1, paint(0x8c9096, 0.3, 0.8), X(419.5), TOP + 3, Z(248));
    [-6, 6].forEach((dz) => rbox(G, 17.5, 8.5, 7.4, 2.4, cap, X(419.5), TOP + 7, Z(248 + dz)));
    rbox(G, 17.5, 3.6, 1.6, 0.4, black, X(419.5), TOP + 5.6, Z(248));
    // power knob with its collar
    cyl(G, 16.5, 17, 4, black, X(22.5), TOP, Z(282), 40);
    cyl(G, 14.4, 14.4, 12, paint(0xc6c9cf, 0.24, 0.92), X(22.5), TOP + 2, Z(282), 48);
    knurl(G, X(22.5), TOP + 8, Z(282), 14.4, 11, 56, paint(0x9a9ea5, 0.3, 0.9));
    cyl(G, 11, 11, 1.6, paint(0x141518, 0.35, 0.5), X(22.5), TOP + 14, Z(282), 40);
    flat(G, 'OFF ◂ ON', '#f2f3f5', 18, 7, X(22.5), TOP + 15.7, Z(282));
    cyl(G, 6, 7, 13, black, X(45), TOP, Z(267), 24);
    cyl(G, 3.8, 3.8, 1.8, lamp(0xff2a1c, 1.2), X(45.6), TOP + 13, Z(266.4), 20);
    cyl(G, 7.4, 7.8, 10, alu, X(260.5), TOP, Z(335), 32);
    cyl(G, 5, 5, 1.4, paint(0xe8eaee, 0.2, 0.9), X(260.5), TOP + 10, Z(335), 24);
  }

  // parts from the panel kit lie in x/y with z up; this stands one on the deck
  function liftedGroup(G, x, y, z) {
    const q = new T.Group();
    q.position.set(x, y, z);
    q.rotation.x = -PI / 2;
    G.add(q);
    return q;
  }

  const tt = (id, look, name, o) => unit(id, 453, 353, 169, (G) => turntable(G, 453, 353, look, name, o));
  tt('sl1200mk7', SILVER, 'SL-1200MK7', { label: '#0f6ab4' });
  tt('sl1210mk7', BLACK, 'SL-1210MK7', { label: '#0f6ab4' });
  tt('sl1200mk2', SILVER, 'SL-1200MK2', { mk2: true, label: '#b3261e' });
  tt('sl1210mk2', BLACK, 'SL-1210MK2', { mk2: true, label: '#b3261e' });
  tt('sl1210gr2', BLACK, 'SL-1210GR2', { label: '#c99212' });
  tt('plx1000', BLACK, 'PLX-1000', { plx: true, label: '#3a3d46' });
})();
