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
  const { mm, std, MAT, add, boxB, cyl, profileX, M, photoTex } = S.util;
  const PI = Math.PI;

  // front: height of the panel's front edge; wrist: padded rest depth in front of
  // the faders (0 = it is in the photo); low/up: [depth along the slope, slope deg]
  // of the fader and screen panels; tex: picture names in SP.deskPhotos.
  const DESKS = {
    q338: { W: 1595, D: 805, H: 482, cheek: 26, shape: 'q338', body: 0x111317, cheekCol: 0x0d0f13, cheekMetal: 0.3, tex: 'q338' },
    sd7: { W: 1496, D: 875, H: 503, cheek: 42, shape: 'sd7', body: 0x18181a, cheekCol: 0x17171a, cheekMetal: 0.25, tex: 'sd7' },
    s5000: { W: 1115.4, D: 728.5, H: 413, cheek: 26, front: 78, wrist: 110, low: [430, 8], up: [330, 55], backUp: 8, body: 0x1c1c1f, cheekCol: 0x2a2a2d, tex: 's5000' },
    // DiGiCo Quantum range without a photo of Mike's: drawn worksurfaces (original
    // artwork, no logos) on the measured side shapes. Sizes from DiGiCo's data
    // sheets; Quantum 638 has no published size yet, so it is estimated from
    // the Quantum 338 (same fader and screen count) and its side view.
    q852: { W: 1767, D: 1075, H: 607, cheek: 30, shape: 'q852', body: 0x101215, cheekCol: 0x0c0d10, tex: 'q852', led: '#3dff6a' },
    q638: { W: 1595, D: 865, H: 482, cheek: 28, shape: 'q638', body: 0x101215, cheekCol: 0x0c0d10, tex: 'q638' },
    q326: { W: 1124, D: 805, H: 482, cheek: 26, shape: 'q326', body: 0x101215, cheekCol: 0x0c0d10, tex: 'q326' },
    q225: { W: 1124, D: 801, H: 436, cheek: 26, shape: 'q225', body: 0x101215, cheekCol: 0x0c0d10, tex: 'q225', led: '#3aa0ff' },
    q225ds: { W: 1124, D: 801, H: 436, cheek: 26, shape: 'q225', body: 0x101215, cheekCol: 0x0c0d10, paint: { banks: [12, 12, 1], screens: 2, accent: '#ff3f6e' } },
    q112: { W: 440, D: 575, H: 324, cheek: 18, shape: 'q112', body: 0x111316, cheekCol: 0x0d0e11, tex: 'q112', led: '#f5d33a' },
    // DiGiCo SD range (sizes from DiGiCo's pages; no side views published, so the
    // profiles follow their angle shots)
    sd12: { W: 1124, D: 795, H: 389, cheek: 24, shape: 'q338', body: 0x1c1e22, cheekCol: 0x2a2d32, cheekMetal: 0.45, hoodCol: 0x8e9298, tex: 'sd12' },
    q5: { W: 1465, D: 838, H: 458, cheek: 34, shape: 'sd5', body: 0x16171a, cheekCol: 0x2b2e33, cheekMetal: 0.5, hoodCol: 0x8e9298, tex: 'q5' },
    s31: { W: 1023, D: 586, H: 295, cheek: 24, shape: 'srail', body: 0x17181c, cheekCol: 0x1d1f23, cheekMetal: 0.4, hoodCol: 0xa9adb3, tex: 's31' },
    s21: { W: 763, D: 586, H: 295, cheek: 24, shape: 'srail', body: 0x17181c, cheekCol: 0x1d1f23, cheekMetal: 0.4, hoodCol: 0xa9adb3, paint: { banks: [10, 10, 1], screens: 2, accent: '#3aa0ff' } },
    sd5: { W: 1465, D: 838, H: 458, cheek: 34, shape: 'sd5', body: 0x16171a, cheekCol: 0x15161a, hoodCol: 0x8e9298, paint: { banks: [12, 12, 12, 1], screens: 3, accent: '#3aa0ff' } },
    sd10: { W: 1398, D: 818, H: 285, cheek: 30, shape: 'flat', body: 0x17181c, cheekCol: 0x1d1f23, cheekMetal: 0.4, paint: { banks: [12, 12, 12, 1], screens: 1, accent: '#3aa0ff' } },
    sd8: { W: 1347, D: 811, H: 252, cheek: 30, shape: 'flat', body: 0x1a1b1f, cheekCol: 0x9fa3a8, cheekMetal: 0.7, paint: { banks: [12, 12, 12, 1], screens: 1, accent: '#3aa0ff' } },
    sd9: { W: 878, D: 785, H: 262, cheek: 30, shape: 'flat', body: 0x17181c, cheekCol: 0x9c1d1f, cheekMetal: 0.35, paint: { banks: [24, 1], screens: 1, accent: '#ff4a3a' } },
    sd11: { W: 483, D: 577, H: 232, cheek: 22, shape: 'flat', body: 0x17181c, cheekCol: 0x1d1f23, cheekMetal: 0.4, paint: { banks: [12, 1], screens: 1, accent: '#f5c33a' } },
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
    profileX(shell, [...nose, A, B, C, Mt, [0.93, 0.88], [0.93, 0]].map(q), inner + 0.02, body, 0);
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
    // low flat desks (SD8, SD9, SD10, SD11): rounded front lip, gently rising
    // fader deck, screen bay raised at the back
    flat: {
      cheek: [[0, 0.3], [0.015, 0.45], [0.05, 0.52], [0.5, 0.62], [0.56, 0.7], [0.94, 0.97], [0.97, 1.0], [1, 0.96], [1, 0.05], [0.97, 0], [0.06, 0], [0.01, 0.12]],
      body: [[0.06, 0], [0.01, 0.12], [0, 0.29], [0.015, 0.44], 'A', 'B', 'C', [1, 0.95], [1, 0.03]],
      A: [0.05, 0.5], B: [0.52, 0.6], C: [0.95, 0.94],
    },
    // S21 / S31: low desk with a silver rail across the back
    srail: {
      cheek: [[0, 0.3], [0.015, 0.45], [0.05, 0.52], [0.5, 0.6], [0.56, 0.68], [0.86, 0.9], [0.88, 1.0], [1, 1.0], [1, 0.05], [0.97, 0], [0.06, 0], [0.01, 0.12]],
      body: [[0.06, 0], [0.01, 0.12], [0, 0.29], [0.015, 0.44], 'A', 'B', 'C', [0.87, 0.95], [1, 0.95], [1, 0.03]],
      hood: [[0.86, 0.9], [0.88, 1.0], [1, 1.0], [1, 0.86], [0.92, 0.86]],
      A: [0.05, 0.5], B: [0.5, 0.6], C: [0.86, 0.88],
    },
    // SD5: the SD7-style body (nose, sweeping cheeks, rear arm, silver hood)
    q5: { W: 1465, D: 838, H: 458, cheek: 34, shape: 'sd5', body: 0x16171a, cheekCol: 0x2b2e33, cheekMetal: 0.5, hoodCol: 0x8e9298, tex: 'q5' },
    s31: { W: 1023, D: 586, H: 295, cheek: 24, shape: 'srail', body: 0x17181c, cheekCol: 0x1d1f23, cheekMetal: 0.4, hoodCol: 0xa9adb3, tex: 's31' },
    s21: { W: 763, D: 586, H: 295, cheek: 24, shape: 'srail', body: 0x17181c, cheekCol: 0x1d1f23, cheekMetal: 0.4, hoodCol: 0xa9adb3, paint: { banks: [10, 10, 1], screens: 2, accent: '#3aa0ff' } },
    sd5: {
      cheek: [[0.27, 0], [0.235, 0.21], [0.1, 0.235], [0.03, 0.26], [0, 0.31], [0.01, 0.38], [0.04, 0.405], [0.3, 0.42], [0.5, 0.48], [0.6, 0.54], [0.75, 0.64], [0.82, 0.71], [0.86, 0.82], [0.88, 0.91], [0.9, 0.97], [0.93, 0.995], [0.97, 0.99], [0.99, 0.95], [0.98, 0.85], [0.955, 0.6], [0.935, 0.35], [0.93, 0]],
      body: [[0.27, 0], [0.235, 0.21], [0.1, 0.235], [0.03, 0.26], [0, 0.31], [0.012, 0.36], [0.035, 0.38], 'A', 'B', 'C', [0.86, 0.88], [0.93, 0.88], [0.93, 0]],
      hood: [[0.67, 0.95], [0.7, 0.985], [0.8, 0.997], [0.95, 0.997], [0.95, 0.9], [0.8, 0.93], [0.7, 0.925]],
      hoodTop: [[0.68, 0.972], [0.7, 0.988], [0.8, 1.0], [0.95, 1.0], [0.95, 0.99], [0.8, 0.99], [0.7, 0.978]],
      A: [0.06, 0.385], B: [0.45, 0.44], C: [0.84, 0.8],
    },
    q852: {
      ventF: 0.87,
      cheek: [[0, 0.2], [0.02, 0.3], [0.06, 0.35], [0.103, 0.373], [0.254, 0.402], [0.304, 0.43], [0.514, 0.663], [0.526, 0.694], [0.524, 0.729], [0.47, 0.765], [0.477, 0.786], [0.794, 1.0], [0.916, 0.954], [0.955, 0.957], [0.997, 0.868], [0.998, 0.784], [0.978, 0.701], [0.943, 0.644], [0.873, 0.573], [0.872, 0.31], [0.888, 0.14], [0.869, 0.02], [0.3, 0.0], [0.27, 0.06], [0.06, 0.1], [0.02, 0.15]],
      body: [[0.3, 0], [0.27, 0.058], [0.06, 0.098], [0.02, 0.148], [0, 0.198], [0.02, 0.29], 'A', 'B', 'C', [0.6, 0.7], [0.87, 0.57], [0.869, 0]],
      hood: [[0.47, 0.765], [0.477, 0.786], [0.794, 0.998], [0.916, 0.952], [0.93, 0.85], [0.7, 0.75], [0.53, 0.73]],
      A: [0.06, 0.35], B: [0.3, 0.428], C: [0.512, 0.66],
      led: [0.52, 0.745],
      vent: true,
    },
    q638: {
      ventF: 0.95,
      cheek: [[0, 0.27], [0.007, 0.294], [0.074, 0.325], [0.183, 0.341], [0.346, 0.336], [0.44, 0.38], [0.573, 0.49], [0.761, 0.673], [0.814, 0.703], [0.834, 0.757], [0.835, 0.814], [0.821, 0.863], [0.782, 0.916], [0.843, 1.0], [0.951, 0.965], [0.981, 0.912], [0.999, 0.823], [0.99, 0.72], [0.96, 0.6], [0.958, 0.3], [0.95, 0.03], [0.211, 0.031], [0.197, 0.104], [0.113, 0.104], [0.072, 0.15], [0.038, 0.17]],
      body: [[0.211, 0.031], [0.197, 0.1], [0.113, 0.1], [0.072, 0.148], [0.038, 0.168], [0, 0.268], 'A', 'B', 'C', [0.8, 0.69], [0.95, 0.6], [0.95, 0.031]],
      hood: [[0.782, 0.916], [0.843, 1.0], [0.951, 0.965], [0.94, 0.88], [0.821, 0.863]],
      A: [0.03, 0.31], B: [0.42, 0.37], C: [0.76, 0.668],
      led: [0.81, 0.93],
      feet: { f: 0.06, v: 0.07, len: 0.1 },
      vent: true,
    },
    q326: {
      ventF: 0.976,
      cheek: [[0, 0.228], [0.007, 0.251], [0.076, 0.284], [0.303, 0.321], [0.46, 0.329], [0.52, 0.39], [0.66, 0.56], [0.854, 0.777], [0.868, 0.768], [0.896, 0.802], [0.899, 0.844], [0.878, 0.875], [0.723, 0.917], [0.759, 0.996], [0.891, 0.994], [0.999, 0.963], [0.999, 0.641], [0.976, 0.506], [0.976, 0.235], [0.985, 0.05], [0.974, 0.006], [0.269, 0.006], [0.254, 0.113], [0.14, 0.113], [0.047, 0.149], [0.021, 0.176]],
      body: [[0.269, 0.006], [0.254, 0.11], [0.14, 0.11], [0.047, 0.147], [0.021, 0.174], [0, 0.226], 'A', 'B', 'C', [0.9, 0.82], [0.976, 0.5], [0.976, 0.006]],
      hood: [[0.723, 0.917], [0.759, 0.996], [0.891, 0.994], [0.95, 0.98], [0.93, 0.88], [0.878, 0.875]],
      A: [0.03, 0.265], B: [0.46, 0.327], C: [0.85, 0.77],
      led: [0.74, 0.95],
      feet: { f: 0.07, v: 0.05, len: 0.1 },
      vent: true,
    },
    q225: {
      ventF: 0.985,
      cheek: [[0, 0.21], [0.018, 0.26], [0.036, 0.274], [0.455, 0.355], [0.527, 0.42], [0.755, 0.806], [0.764, 0.887], [0.8, 0.95], [0.873, 0.99], [0.955, 0.984], [1, 0.9], [0.99, 0.79], [0.985, 0.69], [0.985, 0], [0.145, 0], [0.09, 0.1], [0.036, 0.113], [0.004, 0.16]],
      body: [[0.145, 0], [0.09, 0.098], [0.036, 0.111], [0.004, 0.158], [0, 0.208], 'A', 'B', 'C', [0.8, 0.85], [0.985, 0.7], [0.985, 0]],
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

  /* drawn worksurfaces for desks without a photo: fader banks and screens */
  const hexA = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  function paintMat(key, W, L, draw) {
    const pw = 1024, ph = Math.max(64, Math.min(1024, Math.round((pw * L) / W)));
    const t = S.util.canvasTex('desk|' + key + '|' + ph, pw, ph, (c, cw, ch) => draw(c, cw, ch));
    return M('deskpaint|' + key + '|' + ph, () => new T.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.15, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.28 }));
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  const STRIP_COLS = ['#e8463c', '#f0a531', '#f5e04a', '#4fd65a', '#38b6ff', '#8a63ff', '#ff5fc8', '#e9e9e9'];
  function drawFaders(P) {
    return (c, cw, ch) => {
      const rnd = S.util.rng(7 + P.banks.length);
      c.fillStyle = '#17191e';
      c.fillRect(0, 0, cw, ch);
      const n = P.banks.reduce((a, b) => a + b, 0);
      const gaps = P.banks.length - 1;
      const pad = cw * 0.02, gapW = cw * 0.035;
      const sw = (cw - pad * 2 - gaps * gapW) / n;
      let x = pad;
      P.banks.forEach((nb, bi) => {
        // bank plate
        c.fillStyle = '#22252c';
        rrect(c, x - sw * 0.1, ch * 0.05, nb * sw + sw * 0.2, ch * 0.9, 6);
        c.fill();
        for (let i = 0; i < nb; i++) {
          const cx = x + sw * (i + 0.5);
          const col = STRIP_COLS[Math.floor(rnd() * STRIP_COLS.length)];
          // channel TFT
          c.fillStyle = '#0b1830';
          c.fillRect(cx - sw * 0.42, ch * 0.08, sw * 0.84, ch * 0.13);
          c.fillStyle = col;
          c.fillRect(cx - sw * 0.42, ch * 0.08, sw * 0.84, ch * 0.03);
          c.fillStyle = 'rgba(220,230,255,0.75)';
          c.fillRect(cx - sw * 0.3, ch * 0.14, sw * 0.6, ch * 0.012);
          // lit buttons
          [0.25, 0.3].forEach((yy, k) => {
            c.fillStyle = k === 0 && rnd() > 0.5 ? P.accent : rnd() > 0.7 ? '#e94b3c' : '#3a3e47';
            rrect(c, cx - sw * 0.32, ch * yy, sw * 0.64, ch * 0.035, 3);
            c.fill();
          });
          // fader slot, meter and cap
          c.fillStyle = '#050608';
          c.fillRect(cx - 1.5, ch * 0.4, 3, ch * 0.5);
          const lv = 0.3 + rnd() * 0.6;
          c.fillStyle = '#3cd95a';
          c.fillRect(cx + sw * 0.25, ch * (0.9 - 0.5 * lv), 2.5, ch * 0.5 * lv);
          const fy = ch * (0.45 + rnd() * 0.35);
          c.fillStyle = '#b9bcc2';
          rrect(c, cx - sw * 0.28, fy - ch * 0.025, sw * 0.56, ch * 0.05, 3);
          c.fill();
          c.fillStyle = '#f4f4f4';
          c.fillRect(cx - sw * 0.28, fy - 1, sw * 0.56, 2);
        }
        x += nb * sw + (bi < gaps ? gapW : 0);
      });
      // accent light line along the front edge
      c.fillStyle = hexA(P.accent, 0.8);
      c.fillRect(0, ch - 4, cw, 3);
    };
  }
  function drawScreens(P) {
    return (c, cw, ch) => {
      const rnd = S.util.rng(19 + P.screens);
      c.fillStyle = '#16181d';
      c.fillRect(0, 0, cw, ch);
      const n = P.screens;
      const colW = cw / n;
      for (let s = 0; s < n; s++) {
        const x0 = s * colW;
        // touch screen with a mixer page: channel strips with meters
        const sx = x0 + colW * 0.08, sy = ch * 0.08, sW = colW * 0.6, sH = ch * 0.62;
        c.fillStyle = '#05070a';
        rrect(c, sx - 5, sy - 5, sW + 10, sH + 10, 6);
        c.fill();
        c.fillStyle = '#121c33';
        c.fillRect(sx, sy, sW, sH);
        const k = 12;
        for (let i = 0; i < k; i++) {
          const x = sx + (sW / k) * i;
          c.fillStyle = i % 2 ? '#1d2c50' : '#24365f';
          c.fillRect(x + 1, sy + 2, sW / k - 2, sH - 4);
          const lv = 0.2 + rnd() * 0.7;
          c.fillStyle = '#41d96a';
          c.fillRect(x + sW / k * 0.55, sy + sH * (0.95 - 0.5 * lv), 3, sH * 0.5 * lv);
          c.fillStyle = STRIP_COLS[Math.floor(rnd() * STRIP_COLS.length)];
          c.fillRect(x + 2, sy + 4, sW / k - 4, sH * 0.06);
          c.fillStyle = '#9fb3dd';
          c.fillRect(x + 3, sy + sH * (0.3 + rnd() * 0.4), sW / k * 0.4, 3);
        }
        // encoders with lit rings beside and under the screen
        const ex = sx + sW + colW * 0.06, eW = colW * 0.2;
        for (let r = 0; r < 6; r++)
          for (let q = 0; q < 2; q++) {
            const cx = ex + eW * (0.25 + q * 0.5), cy = sy + sH * (0.08 + r * 0.17);
            c.strokeStyle = STRIP_COLS[(r * 2 + q + s) % STRIP_COLS.length];
            c.lineWidth = 3;
            c.beginPath();
            c.arc(cx, cy, ch * 0.035, 0, Math.PI * 2);
            c.stroke();
            c.fillStyle = '#2a2d33';
            c.beginPath();
            c.arc(cx, cy, ch * 0.024, 0, Math.PI * 2);
            c.fill();
          }
        for (let i = 0; i < 12; i++) {
          const cx = sx + (sW / 12) * (i + 0.5), cy = ch * 0.84;
          c.strokeStyle = STRIP_COLS[(i + s * 3) % STRIP_COLS.length];
          c.lineWidth = 3;
          c.beginPath();
          c.arc(cx, cy, ch * 0.03, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = '#2a2d33';
          c.beginPath();
          c.arc(cx, cy, ch * 0.02, 0, Math.PI * 2);
          c.fill();
        }
      }
    };
  }

  function shaped(g, sp, sh, w, d, y0, kx, Z, Y) {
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
      const ac = new T.Color(sp.led || (sp.paint ? sp.paint.accent : '#2bb8f0'));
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
    if (sh.vent) {
      // slotted vent panel on the rear block
      const [f0, f1, v0, v1] = sh.vent === true ? [0, 0, 0.08, 0.4] : sh.vent;
      const vf = sh.ventF || 0.892;
      const [zb, yb0] = q([vf, v0]), [, yb1] = q([vf, v1]);
      const vm = std(0x050607, 0.9, 0, { key: 'vent' });
      for (let i = 0; i < 9; i++) S.util.box(shell, inner * 0.7, 0.25, 0.1, vm, 0, yb0 + ((yb1 - yb0) * (i + 0.5)) / 9, zb - 0.06);
    }
    const P = sp.paint;
    const fad = P ? (W, L) => paintMat('f' + P.banks.join('.') + P.accent, W, L, drawFaders(P)) : sp.tex + '-faders';
    const scr = P ? (W, L) => paintMat('s' + P.screens + P.accent, W, L, drawScreens(P)) : sp.tex + '-screens';
    panel(shell, fad, inner, ...q(sh.A), ...q(sh.B));
    panel(shell, scr, inner, ...q(sh.B), ...q(sh.C));
    if (sh.M) panel(shell, sp.tex + '-meters', inner, ...q(sh.C), ...q(sh.M));
  }

  // Heights in inches of what a desk can sit on; the app uses these to set the item height.
  const MOUNTS = {
    table: { h: 30 },
    rack1: { w: mm(535), d: mm(590), h: 27 },
    rack2: { w: 45, d: 24, h: 27 },
    none: { h: 0 },
  };
  S.deskMounts = MOUNTS;

  S.define('deskphoto', {
    build(g, o, w, h, d) {
      const sp = DESKS[o.desk] || DESKS.q338;
      let y0 = 0;
      // what the desk sits on (Mike, 16 Dec): a table, or a single or double 12U rack case
      const mount = o.mount || (o.table ? 'table' : 'none');
      if (mount === 'rack1' || mount === 'rack2') {
        const M2 = MOUNTS[mount];
        const sub = new T.Group();
        S.registry.rackcase.build(sub, { bays: mount === 'rack2' ? 2 : 1, castors: true }, M2.w, M2.h, M2.d);
        sub.position.z = Math.min(0, d / 2 - M2.d / 2 - 2); // operator side flush-ish with the desk front
        g.add(sub);
        y0 = M2.h;
      } else if (mount === 'table') {
        const th = o.table || 30;
        boxB(g, w + 6, 1.4, d + 4, std(0x161616, 0.7, 0, { key: 'tableTop' }), 0, th - 1.4, 0);
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.9, 0.9, th - 1.4, MAT.satin(), sx * (w / 2), 0, sz * (d / 2 - 1), 10)));
        boxB(g, w, 1.2, 1, MAT.satin(), 0, 6, -d / 2 + 1);
        y0 = th;
      }
      // scale from the real size to the item's size (they match unless resized)
      const kx = w / mm(sp.W), kz = d / mm(sp.D), ky = Math.max(0.2, (h - y0) / mm(sp.H));
      const Z = (v) => mm(v) * kz, Y = (v) => mm(v) * ky;
      if (sp.shape === 'sd7') return sd7(g, sp, w, d, y0, kx, Z, Y);
      if (SHAPES[sp.shape]) return shaped(g, sp, SHAPES[sp.shape], w, d, y0, kx, Z, Y);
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
