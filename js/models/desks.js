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
    q338: { W: 1595, D: 805, H: 482, cheek: 26, front: 85, wrist: 0, low: [450, 8], up: [380, 42], backUp: 40, body: 0x141416, cheekCol: 0x0c0c0d, tex: 'q338' },
    sd7: { W: 1496, D: 875, H: 503, cheek: 42, front: 95, wrist: 130, low: [360, 8], up: [330, 25], meter: true, body: 0x18181a, cheekCol: 0x8d9094, cheekMetal: 0.6, tex: 'sd7' },
    s5000: { W: 1115.4, D: 728.5, H: 413, cheek: 26, front: 78, wrist: 110, low: [430, 8], up: [330, 55], backUp: 8, body: 0x1c1c1f, cheekCol: 0x2a2a2d, tex: 's5000' },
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
    const m = add(g, new T.PlaneGeometry(width, len), photoMat(key), x, (y1 + y2) / 2, (z1 + z2) / 2);
    m.rotation.x = -(PI / 2 - ang);
    // lift a hair off the body along the normal
    m.position.y += Math.cos(ang) * 0.04;
    m.position.z += Math.sin(ang) * 0.04;
    return m;
  }

  S.define('deskphoto', {
    build(g, o, w, h, d) {
      const sp = DESKS[o.desk] || DESKS.q338;
      let y0 = 0;
      if (o.table) {
        const th = o.table;
        boxB(g, w + 6, 1.4, d + 4, std(0x161616, 0.7, 0, { key: 'tableTop' }), 0, th - 1.4, 0);
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.9, 0.9, th - 1.4, MAT.satin(), sx * (w / 2), 0, sz * (d / 2 - 1), 10)));
        boxB(g, w, 1.2, 1, MAT.satin(), 0, 6, -d / 2 + 1);
        y0 = th;
      }
      // scale from the real size to the item's size (they match unless resized)
      const kx = w / mm(sp.W), kz = d / mm(sp.D), ky = Math.max(0.2, (h - y0) / mm(sp.H));
      const Z = (v) => mm(v) * kz, Y = (v) => mm(v) * ky;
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
