/*
 * Mixing desks dressed with photos of the real surfaces.
 *
 * The worksurface pictures are Mike's own photos of each desk, straightened
 * panel by panel (assets/gear/desks, packed into js/models/desk-photos.js).
 * They are laid on a body built to the maker's published size, so the desk
 * shows its real fader banks, screens and colours in the plan and in 3D.
 *
 * Sizes (mm, W x D x H) from the makers' data sheets:
 *   DiGiCo Quantum 338   1595 x 805 x 482
 *   DiGiCo SD7 (Quantum) 1496 x 875 x 503
 *   A&H dLive S5000      1115.4 x 728.5 x 413
 *   A&H dLive C1500       485 x 665 x 325
 * The panel depths and slopes below are measured off the photos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { mm, std, MAT, add, boxB, cyl, profileX, M, photoTex, canvasTex, rng } = S.util;
  const PI = Math.PI;

  // front: height of the panel's front edge; wrist: padded rest depth in front of
  // the faders (0 = it is in the photo); low/up: [depth along the slope, slope deg]
  // of the fader and screen panels; tex: picture names in SP.deskPhotos.
  const DESKS = {
    q338: { W: 1595, D: 805, H: 482, cheek: 26, shape: 'q338', body: 0x1c1f25, cheekCol: 0x181a20, cheekMetal: 0.3, tex: 'q338' },
    sd7: { W: 1496, D: 875, H: 503, cheek: 42, shape: 'sd7', body: 0x222327, cheekCol: 0x202125, cheekMetal: 0.25, tex: 'sd7' },
    s5000: { W: 1115.4, D: 728.5, H: 413, cheek: 26, front: 78, wrist: 110, low: [430, 8], up: [330, 55], backUp: 8, body: 0x1c1c1f, cheekCol: 0x2a2a2d, tex: 's5000' },
    // DiGiCo Quantum range, on the measured side shapes. Sizes from DiGiCo's
    // data sheets. (The SD range and the Quantum 225DS are drawn: console-digico.js.)
    q852: { W: 1767, D: 1075, H: 607, cheek: 30, shape: 'q852', body: 0x1c1f25, cheekCol: 0x181a20, tex: 'q852', led: '#3dff6a' },
    q638: { W: 1555, D: 957, H: 535, cheek: 28, shape: 'q638', body: 0x1c1f25, cheekCol: 0x181a20, tex: 'q638' },
    q326: { W: 1124, D: 805, H: 482, cheek: 26, shape: 'q326', body: 0x1c1f25, cheekCol: 0x181a20, tex: 'q326' },
    q225: { W: 1124, D: 801, H: 436, cheek: 26, shape: 'q225', body: 0x1c1f25, cheekCol: 0x181a20, tex: 'q225', led: '#3aa0ff' },
    q112: { W: 440, D: 575, H: 324, cheek: 18, shape: 'q112', body: 0x1c1e23, cheekCol: 0x181a1f, tex: 'q112', led: '#f5d33a' },
    // DiGiCo SD range (sizes from DiGiCo's pages; no side views published, so the
    // profiles follow their angle shots)
    sd12: { W: 1124, D: 795, H: 389, cheek: 24, shape: 'q338', body: 0x1c1e22, cheekCol: 0x2a2d32, cheekMetal: 0.45, hoodCol: 0x8e9298, tex: 'sd12' },
    q5: { W: 1465, D: 838, H: 458, cheek: 34, shape: 'sd5', body: 0x16171a, cheekCol: 0x2b2e33, cheekMetal: 0.5, hoodCol: 0x8e9298, tex: 'q5' },
    s31: { W: 1023, D: 586, H: 295, cheek: 24, shape: 'srail', body: 0x17181c, cheekCol: 0x1d1f23, cheekMetal: 0.4, hoodCol: 0xa9adb3, tex: 's31' },
    c1500: { W: 485, D: 665, H: 325, cheek: 20, front: 62, wrist: 120, low: [330, 10], up: [250, 55], backUp: 6, body: 0x1c1c1f, cheekCol: 0x2a2a2d, tex: 'c1500' },
  };

  // Start decoding every picture now, so they are ready by the first draw.
  Object.keys((window.SP && window.SP.deskPhotos) || {}).forEach((k) => photoTex(k));

  const photoMat = (key) =>
    M('deskphoto|' + key, () => {
      const t = photoTex(key);
      // unlit: the photo already carries the desk's own light, screens and LEDs
      return new T.MeshBasicMaterial({ map: t, color: 0xe6e6e6, toneMapped: false });
    });

  // A picture laid on the slope from (z1,y1) at the front edge up to (z2,y2), top of picture at the back.
  function panel(g, key, width, z1, y1, z2, y2, x = 0) {
    const len = Math.hypot(z1 - z2, y2 - y1);
    const ang = Math.atan2(y2 - y1, z1 - z2);
    const mat = typeof key === 'function' ? key(width, len) : photoMat(key);
    const m = add(g, new T.PlaneGeometry(width, len), mat, x, (y1 + y2) / 2, (z1 + z2) / 2);
    m.rotation.x = -(PI / 2 - ang);
    // lift a hair off the body along the normal
    m.position.y += Math.cos(ang) * 0.04;
    m.position.z += Math.sin(ang) * 0.04;
    return m;
  }

  /*
   * SD7: its own side shape, measured off a side view of the desk and used for
   * both ends. A rounded nose at the front, the cheek sweeping up into a tall
   * rear arm, a hood over the meter bridge, and a pedestal set back under the
   * front. f = fraction of the depth from the front, v = fraction of the height.
   */
  function sd7(g, sp, w, d, y0, kx, Z, Y) {
    const D = sp.D, H = sp.H;
    const q = ([f, v]) => [Z(D / 2 - f * D), Y(v * H)];
    const shell = new T.Group();
    shell.position.y = y0;
    g.add(shell);
    const cheekW = mm(sp.cheek) * kx;
    const inner = w - cheekW * 2;
    const body = std(sp.body, 0.55, 0.25, { key: 'deskBody' + sp.body });
    const cheekMat = std(sp.cheekCol, 0.38, sp.cheekMetal, { key: 'deskCheek' + sp.cheekCol });
    // worksurface break points: front of faders, back of faders, back of screens, top of meters
    const A = [0.06, 0.385], B = [0.45, 0.44], C = [0.78, 0.64], Mt = [0.86, 0.88];
    const nose = [[0.27, 0], [0.235, 0.21], [0.1, 0.235], [0.03, 0.26], [0, 0.31], [0.012, 0.36], [0.035, 0.38]];
    profileX(shell, [...nose, A, B, C, Mt, [0.86, 0.935], [0.93, 0.915], [0.93, 0]].map(q), inner + 0.02, body, 0);
    backPanel(shell, inner, D, H, 0.93, Z, Y);
    const cheek = [
      ...nose.slice(0, 5), [0.01, 0.38], [0.04, 0.405], [0.3, 0.42], [0.5, 0.48], [0.6, 0.54], [0.75, 0.64], [0.82, 0.71],
      [0.86, 0.82], [0.88, 0.91], [0.9, 0.97], [0.93, 0.995], [0.97, 0.99], [0.99, 0.95], [0.98, 0.85], [0.955, 0.6], [0.935, 0.35], [0.93, 0],
    ];
    [-1, 1].forEach((sx) => {
      const c = profileX(shell, cheek.map(q), cheekW, cheekMat, Math.min(0.3, cheekW / 4));
      c.position.x = sx * (w / 2 - cheekW / 2);
    });
    // hood over the meter bridge: dark underside, brushed silver-grey top
    const hood = [[0.67, 0.95], [0.7, 0.985], [0.8, 0.997], [0.95, 0.997], [0.95, 0.9], [0.8, 0.93], [0.7, 0.925]];
    profileX(shell, hood.map(q), inner + 0.04, cheekMat, 0);
    const top = [[0.68, 0.972], [0.7, 0.988], [0.8, 1.0], [0.95, 1.0], [0.95, 0.99], [0.8, 0.99], [0.7, 0.978]];
    profileX(shell, top.map(q), inner + 0.06, std(0x7f8287, 0.45, 0.6, { key: 'sd7Hood' }), 0);
    // the photos on the worksurface
    panel(shell, sp.tex + '-faders', inner, ...q(A), ...q(B));
    panel(shell, sp.tex + '-screens', inner, ...q(B), ...q(C));
    panel(shell, sp.tex + '-meters', inner, ...q(C), ...q(Mt));
  }

  /*
   * Side shapes measured off the makers' side views (shape reference only; no
   * maker pictures are used on the models). f = fraction of the depth from the
   * front, v = fraction of the height. cheek: end panels; body: between the
   * cheeks; hood: full-width piece over the screens; A/B/C(/M): worksurface
   * breaks for the photo panels; led: [f, v] of a lit strip along the hood.
   */
  const SHAPES = {
    // S31: low desk with a silver rail across the back
    srail: {
      cheek: [[0, 0.3], [0.015, 0.45], [0.05, 0.52], [0.5, 0.6], [0.56, 0.68], [0.86, 0.9], [0.88, 1.0], [1, 1.0], [1, 0.05], [0.97, 0], [0.06, 0], [0.01, 0.12]],
      body: [[0.06, 0], [0.01, 0.12], [0, 0.29], [0.015, 0.44], 'A', 'B', 'C', [0.87, 0.95], [1, 0.95], [1, 0.03]],
      hood: [[0.86, 0.9], [0.88, 1.0], [1.006, 1.0], [1.006, 0.86], [0.92, 0.86]],
      A: [0.05, 0.5], B: [0.5, 0.6], C: [0.86, 0.88],
    },
    // Quantum 5: the SD7-style body (nose, sweeping cheeks, rear arm, silver hood)
    sd5: {
      cheek: [[0.27, 0], [0.235, 0.21], [0.1, 0.235], [0.03, 0.26], [0, 0.31], [0.01, 0.38], [0.04, 0.405], [0.3, 0.42], [0.5, 0.48], [0.6, 0.54], [0.75, 0.64], [0.82, 0.71], [0.86, 0.82], [0.88, 0.91], [0.9, 0.97], [0.93, 0.995], [0.97, 0.99], [0.99, 0.95], [0.98, 0.85], [0.955, 0.6], [0.935, 0.35], [0.93, 0]],
      body: [[0.27, 0], [0.235, 0.21], [0.1, 0.235], [0.03, 0.26], [0, 0.31], [0.012, 0.36], [0.035, 0.38], 'A', 'B', 'C', [0.86, 0.935], [0.93, 0.915], [0.93, 0]],
      hood: [[0.67, 0.95], [0.7, 0.985], [0.8, 0.997], [0.95, 0.997], [0.95, 0.9], [0.8, 0.93], [0.7, 0.925]],
      hoodTop: [[0.68, 0.972], [0.7, 0.988], [0.8, 1.0], [0.95, 1.0], [0.95, 0.99], [0.8, 0.99], [0.7, 0.978]],
      A: [0.06, 0.385], B: [0.45, 0.44], C: [0.84, 0.8],
    },
    q852: {
      ventF: 0.87,
      cheek: [[0, 0.2], [0.02, 0.3], [0.06, 0.35], [0.103, 0.373], [0.254, 0.402], [0.304, 0.43], [0.514, 0.663], [0.524, 0.71], [0.49, 0.815], [0.497, 0.835], [0.794, 1.0], [0.916, 0.954], [0.955, 0.957], [0.997, 0.868], [0.998, 0.784], [0.978, 0.701], [0.943, 0.644], [0.873, 0.573], [0.872, 0.31], [0.888, 0.14], [0.869, 0.02], [0.3, 0.0], [0.27, 0.06], [0.06, 0.1], [0.02, 0.15]],
      body: [[0.3, 0], [0.27, 0.058], [0.06, 0.098], [0.02, 0.148], [0, 0.198], [0.02, 0.29], 'A', 'B', 'C', [0.55, 0.82], [0.66, 0.85], [0.915, 0.86], [0.875, 0.57], [0.869, 0]],
      // a thin lip over a tall meter bridge, as on the real desk (DiGiCo's side view)
      hood: [[0.49, 0.815], [0.497, 0.835], [0.794, 0.998], [0.916, 0.952], [0.93, 0.85], [0.7, 0.845], [0.56, 0.835]],
      bridge: [0.548, 0.82],
      A: [0.06, 0.35], B: [0.3, 0.428], C: [0.512, 0.66],
      led: [0.505, 0.813],
      vent: true,
    },
    q638: {
      ventF: 0.95,
      cheek: [[0, 0.27], [0.007, 0.294], [0.074, 0.325], [0.183, 0.341], [0.346, 0.336], [0.44, 0.38], [0.573, 0.49], [0.761, 0.673], [0.814, 0.703], [0.834, 0.757], [0.835, 0.814], [0.821, 0.863], [0.782, 0.916], [0.843, 1.0], [0.951, 0.965], [0.981, 0.912], [0.999, 0.823], [0.99, 0.72], [0.96, 0.6], [0.958, 0.3], [0.95, 0.03], [0.211, 0.031], [0.197, 0.104], [0.113, 0.104], [0.072, 0.15], [0.038, 0.17]],
      body: [[0.211, 0.031], [0.197, 0.1], [0.113, 0.1], [0.072, 0.148], [0.038, 0.168], [0, 0.268], 'A', 'B', 'C', [0.8, 0.875], [0.85, 0.9], [0.93, 0.89], [0.95, 0.6], [0.95, 0.031]],
      hood: [[0.782, 0.916], [0.843, 1.0], [0.951, 0.965], [0.94, 0.88], [0.821, 0.863]],
      A: [0.03, 0.31], B: [0.42, 0.37], C: [0.76, 0.668],
      led: [0.81, 0.93],
      feet: { f: 0.06, v: 0.07, len: 0.1 },
      vent: true,
    },
    q326: {
      ventF: 0.976,
      cheek: [[0, 0.228], [0.007, 0.251], [0.076, 0.284], [0.303, 0.321], [0.46, 0.329], [0.52, 0.39], [0.66, 0.56], [0.854, 0.777], [0.868, 0.768], [0.896, 0.802], [0.899, 0.844], [0.878, 0.875], [0.723, 0.917], [0.759, 0.996], [0.891, 0.994], [0.999, 0.963], [0.999, 0.641], [0.976, 0.506], [0.976, 0.235], [0.985, 0.05], [0.974, 0.006], [0.269, 0.006], [0.254, 0.113], [0.14, 0.113], [0.047, 0.149], [0.021, 0.176]],
      body: [[0.269, 0.006], [0.254, 0.11], [0.14, 0.11], [0.047, 0.147], [0.021, 0.174], [0, 0.226], 'A', 'B', 'C', [0.86, 0.89], [0.93, 0.9], [0.976, 0.5], [0.976, 0.006]],
      hood: [[0.723, 0.917], [0.759, 0.996], [0.891, 0.994], [0.95, 0.98], [0.93, 0.88], [0.878, 0.875]],
      A: [0.03, 0.265], B: [0.46, 0.327], C: [0.85, 0.77],
      led: [0.74, 0.95],
      feet: { f: 0.07, v: 0.05, len: 0.1 },
      vent: true,
    },
    q225: {
      ventF: 0.985,
      cheek: [[0, 0.21], [0.018, 0.26], [0.036, 0.274], [0.455, 0.355], [0.527, 0.42], [0.755, 0.806], [0.764, 0.887], [0.8, 0.95], [0.873, 0.99], [0.955, 0.984], [1, 0.9], [0.99, 0.79], [0.985, 0.69], [0.985, 0], [0.145, 0], [0.09, 0.1], [0.036, 0.113], [0.004, 0.16]],
      body: [[0.145, 0], [0.09, 0.098], [0.036, 0.111], [0.004, 0.158], [0, 0.208], 'A', 'B', 'C', [0.8, 0.87], [0.95, 0.895], [0.985, 0.7], [0.985, 0]],
      hood: [[0.764, 0.887], [0.8, 0.95], [0.873, 0.99], [0.955, 0.984], [0.95, 0.88], [0.8, 0.86]],
      A: [0.036, 0.274], B: [0.455, 0.355], C: [0.75, 0.8],
      led: [0.78, 0.93],
      vent: true,
    },
    q112: {
      cheek: [[0, 0.12], [0.02, 0.2], [0.06, 0.24], [0.55, 0.42], [0.62, 0.5], [0.9, 0.97], [0.95, 1.0], [1.0, 0.97], [1.0, 0], [0.08, 0], [0.03, 0.04]],
      body: [[0.08, 0], [0.03, 0.04], [0, 0.12], [0.02, 0.2], 'A', 'B', 'C', [1, 0.95], [1, 0]],
      A: [0.06, 0.24], B: [0.55, 0.42], C: [0.9, 0.95],
    },
    // Quantum 338: padded nose with tube feet under it, long low fader deck,
    // steep screen panel, tall rear fin whose hood overhangs the screens with a
    // cyan light strip; pedestal set back and a vented rear block.
    q338: {
      cheek: [[0.29, 0], [0.26, 0.053], [0.12, 0.05], [0.06, 0.08], [0.02, 0.12], [0, 0.175], [0.02, 0.2], [0.06, 0.226], [0.1, 0.26], [0.16, 0.306], [0.22, 0.35], [0.26, 0.362], [0.46, 0.392], [0.52, 0.465], [0.58, 0.535], [0.66, 0.635], [0.725, 0.705], [0.745, 0.72], [0.745, 0.775], [0.72, 0.778], [0.68, 0.788], [0.64, 0.8], [0.632, 0.815], [0.66, 0.87], [0.7, 0.947], [0.74, 1.0], [0.8, 0.998], [0.86, 0.992], [0.94, 0.972], [0.97, 0.94], [1.0, 0.84], [0.99, 0.79], [0.96, 0.69], [0.92, 0.64], [0.9, 0.556], [0.89, 0]],
      body: [[0.29, 0], [0.26, 0.05], [0.12, 0.048], [0.06, 0.078], [0.02, 0.118], [0, 0.17], [0.015, 0.19], [0.04, 0.205], 'A', 'B', 'C', [0.745, 0.715], [0.745, 0.78], [0.9, 0.6], [0.89, 0]],
      hood: [[0.636, 0.812], [0.66, 0.865], [0.7, 0.942], [0.74, 0.995], [0.8, 0.993], [0.86, 0.987], [0.94, 0.967], [0.97, 0.935], [0.995, 0.84], [0.985, 0.79], [0.9, 0.64], [0.745, 0.775], [0.72, 0.774], [0.68, 0.784], [0.64, 0.797]],
      A: [0.04, 0.205], B: [0.46, 0.385], C: [0.725, 0.7],
      led: [0.705, 0.955],
      feet: { f: 0.075, v: 0.03, len: 0.12 },
      vent: [0.3, 0.88, 0.05, 0.5],
    },
  };

  // connectors and vents on the back of the desk; f = how far back its rear face is
  function backPanel(shell, inner, D, H, f, Z, Y) {
    if (!S.consoleKit) return;
    const back = new T.Group();
    const wmm = inner / Z(1);
    back.scale.set(Z(1), Y(1), Z(1));
    shell.add(back);
    S.consoleKit.rearPanel(back, wmm, D / 2 - f * D, H * 0.6);
  }

  function shaped(g, o, sp, sh, w, d, y0, kx, Z, Y) {
    const D = sp.D, H = sp.H;
    const q = ([f, v]) => [Z(D / 2 - f * D), Y(v * H)];
    const shell = new T.Group();
    shell.position.y = y0;
    g.add(shell);
    const cheekW = mm(sp.cheek) * kx;
    const inner = w - cheekW * 2;
    const body = std(sp.body, 0.5, 0.3, { key: 'deskBody' + sp.body });
    const cheekMat = std(sp.cheekCol, 0.35, sp.cheekMetal || 0.3, { key: 'deskCheek' + sp.cheekCol });
    const pts = (list) => list.map((p) => q(typeof p === 'string' ? sh[p] : p));
    profileX(shell, pts(sh.body), inner + 0.02, body, 0);
    [-1, 1].forEach((sx) => {
      const c = profileX(shell, pts(sh.cheek), cheekW, cheekMat, Math.min(0.3, cheekW / 4));
      c.position.x = sx * (w / 2 - cheekW / 2);
    });
    if (sh.hood) profileX(shell, pts(sh.hood), inner + 0.04, cheekMat, 0);
    if (sp.hoodCol && (sh.hoodTop || sh.hood)) profileX(shell, pts(sh.hoodTop || sh.hood), inner + 0.06, std(sp.hoodCol, 0.45, 0.6, { key: 'hoodTop' + sp.hoodCol }), 0).scale.set(1, sh.hoodTop ? 1 : 1.004, 1);
    if (sh.led) {
      // a thin lit line along the hood's front edge, end to end
      const [lz, ly] = q(sh.led);
      const ac = new T.Color(sp.led || '#2bb8f0');
      const led = add(shell, new T.CylinderGeometry(0.22, 0.22, w - 1, 8), std(ac.getHex(), 0.3, 0, { emissive: ac.getHex(), emissiveIntensity: 1.6, key: 'led' + ac.getHex() }), 0, ly + 0.1, lz + 0.05);
      led.rotation.z = PI / 2;
    }
    if (sh.feet) {
      // bent tube feet under the nose at each end
      const [fz, fy] = q([sh.feet.f, sh.feet.v]);
      const L = mm(sh.feet.len * D);
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - cheekW * 1.5);
        S.util.rod(shell, [x, fy, fz + L * 0.35], [x, fy, fz - L * 0.65], 0.35, MAT.satin());
        S.util.rod(shell, [x, fy, fz + L * 0.35], [x, fy + 1.2, fz + L * 0.55], 0.35, MAT.satin());
      });
    }
    backPanel(shell, inner, D, H, Math.max(...sh.body.filter((p) => typeof p !== 'string').map((p) => p[0])), Z, Y);
    const kit = S.consoleKit;
    panel(shell, sp.tex + '-faders', inner, ...q(sh.A), ...q(sh.B));
    panel(shell, sp.tex + '-screens', inner, ...q(sh.B), ...q(sh.C));
    if (sh.M) panel(shell, sp.tex + '-meters', inner, ...q(sh.C), ...q(sh.M));
    if (sh.bridge && kit && kit.digico) {
      // meter screens standing under the hood
      const [z1, y1] = q(sh.C), [z2, y2] = q(sh.bridge);
      const lmm = Math.hypot((sh.bridge[0] - sh.C[0]) * D, (sh.bridge[1] - sh.C[1]) * H);
      kit.deck(shell, { width: inner, z1, y1, z2, y2, wmm: sp.W - sp.cheek * 2, lmm, unit: Z(1), key: o.desk + '#bridge', lod: o.lod, layout: kit.digico.bridge });
    }
  }

  // Heights in inches of what a desk can sit on; the app uses these to set the item height.
  const MOUNTS = {
    table: { h: 30 },
    rack1: { w: mm(535), d: mm(590), h: 27 },
    rack2: { w: 45, d: 24, h: 27 },
    none: { h: 0 },
  };
  S.deskMounts = MOUNTS;

  /* -------------------------------------------- external screens */

  // External screens beside the desk (Mike, 27 Dec): one on the left and one on
  // the right (as the engineer sits), each showing what it is used for.
  const SCREENS = { overview: ['OVERVIEW', '#1f5fc4'], plugins: ['PLUGINS', '#7340c9'], record: ['RECORD', '#b3232c'], rf: ['RF', '#1b7a3a'] };
  const SW = 20, SH = 12, GAP = 1.5;
  // where a screen stands, in desk inches: x out from the centre, z towards the operator
  const screenAt = (w, d) => ({ x: w / 2 + GAP + SW / 2, z: -d * 0.08 });
  S.deskScreenAt = screenAt;
  S.deskScreenKinds = Object.fromEntries(Object.entries(SCREENS).map(([k, v]) => [k, v[0]]));

  function screenTex(kind) {
    return canvasTex('deskScreen|' + kind, 640, 384, (c, W, H) => {
      const [name, colour] = SCREENS[kind];
      const r = rng(kind.length * 7 + name.charCodeAt(0));
      c.fillStyle = '#0c1016';
      c.fillRect(0, 0, W, H);
      // the title bar, big enough to read on the plot
      c.fillStyle = colour;
      c.fillRect(0, 0, W, 96);
      c.fillStyle = '#ffffff';
      c.font = 'bold 66px Helvetica, Arial, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(name, W / 2, 50);
      const top = 104;
      if (kind === 'overview') {
        for (let row = 0; row < 2; row++) {
          const y = top + row * 138;
          for (let i = 0; i < 24; i++) {
            const x = 8 + i * 26;
            c.fillStyle = '#171d27'; c.fillRect(x, y, 22, 132);
            c.fillStyle = ['#2f7ddb', '#c9a227', '#2ea043', '#d1495b'][Math.floor(i / 6) % 4]; c.fillRect(x, y, 22, 10);
            const lvl = 20 + r() * 80;
            c.fillStyle = lvl > 84 ? '#e3b341' : '#3fb950'; c.fillRect(x + 4, y + 112 - lvl, 5, lvl);
            c.fillStyle = '#3a4250'; c.fillRect(x + 14, y + 20, 2, 92);
            c.fillStyle = '#d8dde6'; c.fillRect(x + 10, y + 24 + r() * 76, 10, 7);
          }
        }
      } else if (kind === 'plugins') {
        for (let i = 0; i < 6; i++) {
          const x = 10 + (i % 3) * 210, y = top + Math.floor(i / 3) * 140;
          c.fillStyle = ['#202734', '#2a2320', '#1e2a27'][i % 3]; c.fillRect(x, y, 200, 130);
          c.fillStyle = '#3a4252'; c.fillRect(x, y, 200, 16);
          if (i % 3 === 0) {
            c.strokeStyle = '#e3b341'; c.lineWidth = 4; c.beginPath();
            for (let k = 0; k <= 20; k++) c.lineTo(x + 10 + k * 9, y + 72 + Math.sin(k * 0.55 + i) * 24 * r());
            c.stroke();
          } else if (i % 3 === 1) {
            for (let k = 0; k < 8; k++) {
              c.fillStyle = '#11141a'; c.beginPath(); c.arc(x + 30 + (k % 4) * 46, y + 50 + Math.floor(k / 4) * 46, 17, 0, PI * 2); c.fill();
              c.strokeStyle = '#d8dde6'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 30 + (k % 4) * 46, y + 50 + Math.floor(k / 4) * 46); const a = 2 + r() * 4; c.lineTo(x + 30 + (k % 4) * 46 + Math.cos(a) * 15, y + 50 + Math.floor(k / 4) * 46 + Math.sin(a) * 15); c.stroke();
            }
          } else {
            c.strokeStyle = '#4ac9e3'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 14, y + 118); c.lineTo(x + 90, y + 62); c.quadraticCurveTo(x + 112, y + 46, x + 188, y + 40); c.stroke();
            c.fillStyle = '#3fb950'; c.fillRect(x + 160, y + 60, 14, 60);
          }
        }
      } else if (kind === 'record') {
        for (let i = 0; i < 10; i++) {
          const y = top + i * 25;
          c.fillStyle = i % 2 ? '#131a23' : '#161e29'; c.fillRect(0, y, W, 24);
          c.fillStyle = '#2b3442'; c.fillRect(4, y + 3, 76, 18);
          c.fillStyle = ['#4ac9e3', '#3fb950', '#e3b341', '#d1495b', '#a371f7'][i % 5];
          let a = 4;
          for (let x = 90; x < 510; x += 4) {
            if (r() < 0.04) a = r() < 0.5 ? 1.5 : 3 + r() * 8;
            const hh = a * (0.4 + r() * 0.6);
            c.fillRect(x, y + 12 - hh, 3, hh * 2);
          }
        }
        c.fillStyle = '#f85149'; c.fillRect(510, top, 3, 250);
        c.fillStyle = '#10151d'; c.fillRect(W - 112, top + 6, 104, 70);
        c.fillStyle = '#f85149'; c.beginPath(); c.arc(W - 86, top + 30, 13, 0, PI * 2); c.fill();
        c.fillStyle = '#e6edf3'; c.font = 'bold 22px Menlo, monospace'; c.fillText('01:12:46', W - 60, top + 62);
      } else {
        const gx = 12, gy = top + 6, gw = 440, gh = 262;
        c.strokeStyle = '#1f2a36'; c.lineWidth = 2;
        for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(gx + (i * gw) / 8, gy); c.lineTo(gx + (i * gw) / 8, gy + gh); c.stroke(); }
        for (let i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(gx, gy + (i * gh) / 5); c.lineTo(gx + gw, gy + (i * gh) / 5); c.stroke(); }
        const peaks = [40, 86, 128, 190, 236, 300, 356, 402];
        c.strokeStyle = '#3fb950'; c.lineWidth = 3; c.beginPath();
        for (let x = 0; x <= gw; x += 3) {
          let v = 16 + r() * 16;
          peaks.forEach((p, i) => { const k = Math.abs(x - p); if (k < 8) v = Math.max(v, (150 + (i % 3) * 30) * (1 - k / 9)); });
          c.lineTo(gx + x, gy + gh - v);
        }
        c.stroke();
        for (let i = 0; i < 8; i++) {
          const y = gy + i * 33;
          c.fillStyle = '#171d27'; c.fillRect(466, y, 166, 28);
          c.fillStyle = '#e6edf3'; c.font = 'bold 18px Menlo, monospace'; c.textAlign = 'left'; c.fillText(`${(470 + i * 6.275 + r()).toFixed(3)}`, 474, y + 15);
          c.fillStyle = '#3fb950'; c.fillRect(576, y + 9, 20 + r() * 30, 10);
        }
      }
    });
  }

  // one monitor: standing on the table, or on its own floor stand
  function screen(g, kind, x, z, yaw, y0, floor) {
    const sc = new T.Group();
    sc.position.set(x, 0, z);
    g.add(sc);
    const dark = std(0x17181b, 0.55, 0.2, { key: 'screenBody' });
    if (floor) {
      cyl(sc, 4.8, 5.2, 0.6, MAT.satin(), 0, 0, -2, 32);
      cyl(sc, 0.8, 0.8, y0 + 3, MAT.satin(), 0, 0, -2.6, 16);
    } else {
      boxB(sc, 9, 0.5, 6, dark, 0, y0, -2);
      boxB(sc, 2, 4.6, 0.9, dark, 0, y0, -3);
    }
    const head = new T.Group();
    head.position.set(0, y0 + 5.4, 0);
    head.rotation.y = yaw;
    sc.add(head);
    const tilt = new T.Group();
    tilt.rotation.x = -0.66; // leaning back, so the plan can read it
    head.add(tilt);
    add(tilt, new T.BoxGeometry(SW, SH, 0.9), dark, 0, 0, -0.6);
    const face = new T.MeshBasicMaterial({ map: screenTex(kind), toneMapped: false });
    const m = add(tilt, new T.PlaneGeometry(SW - 0.9, SH - 0.9), M('deskScreenMat|' + kind, () => face), 0, 0, 0.02);
    m.castShadow = false;
  }

  function screens(g, o, w, d, y0, floor) {
    const s = o.screens || {};
    const at = screenAt(w, d);
    if (SCREENS[s.l]) screen(g, s.l, -at.x, at.z, 0.32, y0, floor);
    if (SCREENS[s.r]) screen(g, s.r, at.x, at.z, -0.32, y0, floor);
  }

  // What the desk sits on (Mike, 16 Dec): a table, or a single or double 12U rack
  // case. Builds it under the desk and returns the height the desk starts at.
  S.deskMount = (g, o, w, h, d) => {
    const mount = o.mount || (o.table ? 'table' : 'none');
    const sc = o.screens || {};
    if (mount === 'rack1' || mount === 'rack2') {
      const M2 = MOUNTS[mount];
      screens(g, o, w, d, M2.h, true);
      const sub = new T.Group();
      S.registry.rackcase.build(sub, { bays: mount === 'rack2' ? 2 : 1, castors: true }, M2.w, M2.h, M2.d);
      sub.position.z = Math.min(0, d / 2 - M2.d / 2 - 2); // operator side flush-ish with the desk front
      g.add(sub);
      return M2.h;
    }
    if (mount !== 'table') { screens(g, o, w, d, 0, false); return 0; }
    const th = o.table || 30;
    // the table grows to hold any screens beside the desk
    const L = SCREENS[sc.l] ? SW + GAP + 1 : 0, R = SCREENS[sc.r] ? SW + GAP + 1 : 0;
    boxB(g, w + 6 + L + R, 1.4, d + 4, std(0x73767c, 0.72, 0, { key: 'tableTop' }), (R - L) / 2, th - 1.4, 0);
    [-(w / 2) - L, w / 2 + R].forEach((x) => [-1, 1].forEach((sz) => cyl(g, 0.9, 0.9, th - 1.4, MAT.satin(), x, 0, sz * (d / 2 - 1), 10)));
    boxB(g, w + L + R, 1.2, 1, MAT.satin(), (R - L) / 2, 6, -d / 2 + 1);
    screens(g, o, w, d, th, false);
    return th;
  };

  S.define('deskphoto', {
    build(g, o, w, h, d) {
      const sp = DESKS[o.desk] || DESKS.q338;
      const y0 = S.deskMount(g, o, w, h, d);
      // scale from the real size to the item's size (they match unless resized)
      const kx = w / mm(sp.W), kz = d / mm(sp.D), ky = Math.max(0.2, (h - y0) / mm(sp.H));
      const Z = (v) => mm(v) * kz, Y = (v) => mm(v) * ky;
      if (sp.shape === 'sd7') return sd7(g, sp, w, d, y0, kx, Z, Y);
      if (SHAPES[sp.shape]) return shaped(g, o, sp, SHAPES[sp.shape], w, d, y0, kx, Z, Y);
      const r = (deg) => (deg * PI) / 180;
      // side profile in mm, front (+z) to back
      const zF = sp.D / 2;
      const zA = zF - sp.wrist, yA = sp.front;
      const zB = zA - sp.low[0] * Math.cos(r(sp.low[1])), yB = yA + sp.low[0] * Math.sin(r(sp.low[1]));
      const zC = zB - sp.up[0] * Math.cos(r(sp.up[1])), yC = yB + sp.up[0] * Math.sin(r(sp.up[1]));
      const zE = -sp.D / 2;
      let top; // rear of the body, after the screen panel
      let meterFace = null;
      if (sp.meter) {
        // SD7: meter bridge standing up behind the screens, leaning back a little
        const zM = zC - 45, yM = sp.H - 18;
        meterFace = [zC, yC, zM, yM];
        top = [[zC, yC], [zM, yM], [zM - 10, sp.H], [zE, sp.H], [zE, 0]];
      } else {
        const yT = yC + (sp.backUp || 0);
        top = [[zC, yC], [zC - 8, yT], [zE, yT], [zE, 0]];
      }
      const prof = [[zA, 0], [zA, yA], [zB, yB], ...top];
      const P = (pts) => pts.map(([z, y]) => [Z(z), Y(y)]);

      const cheekW = mm(sp.cheek) * kx;
      const inner = w - cheekW * 2;
      const body = std(sp.body, 0.55, 0.25, { key: 'deskBody' + sp.body });
      const cheekMat = std(sp.cheekCol, 0.4, sp.cheekMetal || 0.3, { key: 'deskCheek' + sp.cheekCol });

      const shell = new T.Group();
      shell.position.y = y0;
      g.add(shell);
      // body between the cheeks
      profileX(shell, P(prof), inner + 0.02, body, 0);
      backPanel(shell, inner, sp.D, sp.H, 1, Z, Y);
      // end cheeks: the same outline, a little proud of the surface and running to the front
      const lift = 14;
      const cheekProf = [[zF, 0], [zF, yA + lift * 0.6], [zA, yA + lift], [zB, yB + lift], ...top.map(([z, y], i) => [z, y === 0 ? 0 : y + (i < top.length - 1 ? lift : 0)])];
      [-1, 1].forEach((sx) => {
        const c = profileX(shell, P(cheekProf), cheekW, cheekMat, Math.min(0.25, cheekW / 4));
        c.position.x = sx * (w / 2 - cheekW / 2);
      });
      // padded wrist rest
      if (sp.wrist) {
        const pts = [];
        const rz = sp.wrist / 2, ry = Math.min(sp.wrist / 2, yA + 10);
        pts.push([zA, 0], [zA, yA + 8]);
        for (let i = 0; i <= 10; i++) {
          const a = (i / 10) * (PI / 2);
          pts.push([zF - rz + Math.sin(a) * rz, yA + 8 - ry + Math.cos(a) * ry]);
        }
        pts.push([zF, 0]);
        profileX(shell, P(pts), inner, std(0x0f0f10, 0.85, 0.05, { key: 'deskRest' }), 0);
      }
      // the photos
      panel(shell, sp.tex + '-faders', inner, Z(zA), Y(yA), Z(zB), Y(yB));
      panel(shell, sp.tex + '-screens', inner, Z(zB), Y(yB), Z(zC), Y(yC));
      if (meterFace) panel(shell, sp.tex + '-meters', inner, Z(meterFace[0]), Y(meterFace[1]), Z(meterFace[2]), Y(meterFace[3]));
    },
  });
})();
