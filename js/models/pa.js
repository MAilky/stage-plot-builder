/*
 * Stage monitors, PA and mixing desks.
 *   d&b M2 wedge: 680 × 419 × 560 mm (W × H × D), 2×12" + 1.4", marine ply, rigid metal grille
 *   d&b M4 wedge: 580 × 363 × 505 mm, 15"/1.3" coaxial
 *   L-Acoustics Kara II: 733 × 252 × 500 mm, 2×8" + 3" DOSC, dark grey-brown (Pantone 426 C)
 *   d&b J8: 1100 × 360 × 570 mm; J-SUB: 1100 × 540 × 1062 mm
 *   L-Acoustics KS28 sub: 1342 × 550 × 700 mm
 *   DiGiCo SD12: 1124 × 795 × 389 mm, 26 faders, 2 × 15" screens
 *   DiGiCo Quantum 338: 1595 × 805 × 482 mm, 38 faders, 3 × 17" screens
 *   DiGiCo Quantum 852: 1767 × 1075 × 607 mm, 52 faders, 3 × 21.3" screens + meterbridges
 * No logos or wordmarks.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { mm, std, MAT, tex, add, box, boxB, cyl, rod, torus, rbox, profileX, plane, paintedPlate, paintedFace, canvasTex, M } = S.util;
  const PI = Math.PI;

  const perf = () => M('perfGrille', () => new T.MeshStandardMaterial({ map: tex('perf'), roughness: 0.6, metalness: 0.5 }));
  const paint = (c) => std(c, 0.85, 0.05, { key: 'paint' + c, map: tex('tolex') });

  const perfSee = (rep = 10) =>
    M('perfSee' + rep, () => {
      const a = tex('perfA').clone();
      a.repeat.set(rep, rep);
      a.needsUpdate = true;
      return new T.MeshStandardMaterial({ color: 0x3a3a3d, roughness: 0.45, metalness: 0.55, alphaMap: a, transparent: true, side: T.DoubleSide, depthWrite: false });
    });
  // the lighter pressed-steel grille of the generic cabinets, so it reads as
  // a grille rather than a black face
  // w and h are the grille's size in inches, so the holes stay round
  const perfPro = (w, h) =>
    M('perfPro' + Math.round(w) + 'x' + Math.round(h), () => {
      // smaller holes than the see-through line-array grille (white = steel)
      const a = canvasTex('perfProA', 128, 128, (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#000000';
        // an even number of rows, so the repeating tile has no seam
        for (let row = 0; row <= 18; row++) {
          for (let x = (row % 2) * 4; x < cw + 8; x += 8) {
            c.beginPath();
            c.arc(x, (row * ch) / 18, 2.4, 0, PI * 2);
            c.fill();
          }
        }
      }).clone();
      a.wrapS = a.wrapT = T.RepeatWrapping;
      a.repeat.set(w / 3, h / 3);
      a.needsUpdate = true;
      return new T.MeshStandardMaterial({ color: 0x90959c, roughness: 0.34, metalness: 0.72, alphaMap: a, transparent: true, side: T.DoubleSide, depthWrite: false });
    });
  // the solid steel grille of a PA cabinet: fine holes over dark cloth, so no
  // driver shows through. w and h in inches keep the holes round.
  const solidGrille = (w, h, tile = 3.6) =>
    M('solidGrille' + Math.round(w) + 'x' + Math.round(h) + '@' + tile, () => {
      const a = canvasTex('solidGrille', 128, 128, (c, cw, ch) => {
        c.fillStyle = '#6a6c74';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#141416';
        for (let row = 0; row <= 16; row++) {
          for (let x = (row % 2) * 4; x < cw + 8; x += 8) {
            c.beginPath();
            c.arc(x, (row * ch) / 16, 2.8, 0, PI * 2);
            c.fill();
          }
        }
      }).clone();
      a.wrapS = a.wrapT = T.RepeatWrapping;
      a.repeat.set(w / tile, h / tile);
      a.needsUpdate = true;
      return new T.MeshStandardMaterial({ map: a, roughness: 0.42, metalness: 0.4 });
    });
  // a small blank maker's plate with its power light, facing +z
  function plate0(g, w, x, y, z) {
    box(g, w, w * 0.3, 0.12, std(0xc4c8ce, 0.32, 0.85, { key: 'badgePlate' }), x, y, z);
    add(g, new T.SphereGeometry(0.16, 10, 6), std(0x3bd56a, 0.3, 0, { emissive: 0x2cc45c, emissiveIntensity: 0.9, key: 'pwrLed' }), x + w * 0.75, y, z);
  }
  // a powered cabinet's amp panel on the back, facing -z
  function ampPanel(g, w, h, y, z) {
    const m = paintedFace(g, w, h, 'ampPanel|' + Math.round(w) + 'x' + Math.round(h), 24, (c, cw, ch) => {
      c.fillStyle = '#8a8e94';
      c.fillRect(0, 0, cw, ch);
      c.fillStyle = '#2a2b2f';
      c.fillRect(cw * 0.04, ch * 0.04, cw * 0.92, ch * 0.92);
      const dot = (x, y, r, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(cw * x, ch * y, cw * r, 0, PI * 2);
        c.fill();
      };
      [0.27, 0.73].forEach((x) => {
        dot(x, 0.2, 0.14, '#b9bdc3');
        dot(x, 0.2, 0.1, '#0c0c0e');
        [-0.04, 0, 0.04].forEach((dx) => dot(x + dx, 0.2 + (dx ? 0 : 0.03), 0.014, '#cfd2d6'));
      });
      [0.22, 0.5, 0.78].forEach((x) => {
        dot(x, 0.44, 0.09, '#111113');
        c.fillStyle = '#e9ebee';
        c.fillRect(cw * x - 2, ch * 0.44 - cw * 0.08, 4, cw * 0.05);
      });
      c.fillStyle = '#e9ebee';
      c.font = `${Math.round(ch * 0.045)}px sans-serif`;
      c.textAlign = 'center';
      c.fillText('INPUT', cw / 2, ch * 0.09);
      c.fillText('LEVEL', cw / 2, ch * 0.57);
      c.fillStyle = '#0d0d0f';
      c.fillRect(cw * 0.3, ch * 0.66, cw * 0.4, ch * 0.12);
      for (let i = 0; i < 6; i++) c.fillRect(cw * 0.12, ch * (0.82 + i * 0.022), cw * 0.76, ch * 0.01);
    }, 0, y, z, { rough: 0.45, metal: 0.4 });
    m.rotation.y = PI;
    return m;
  }

  // a speaker cone facing local -z, rim at z = 0
  function cone(g, r, x, y) {
    const paper = std(0x161616, 0.9, 0, { key: 'conePaper' });
    const k = S.util.lathe(g, [[0.01, -r * 0.2], [r * 0.2, -r * 0.18], [r * 0.24, -r * 0.24], [r * 0.82, -0.12], [r * 0.9, -0.02], [r * 0.95, -0.12], [r, 0]], paper, x, y, 0, 36);
    k.rotation.x = PI / 2;
    const cap = add(g, new T.SphereGeometry(r * 0.21, 18, 8, 0, PI * 2, 0, PI / 2), std(0x222222, 0.6, 0, { key: 'dustcap' }), x, y, -r * 0.16);
    cap.rotation.x = -PI / 2;
    cap.scale.y = 0.45;
    const rim = add(g, new T.TorusGeometry(r * 0.96, 0.25, 6, 40), std(0x2a2a2a, 0.5, 0.3, { key: 'basket' }), x, y, -0.05);
    return k;
  }
  // a constant-directivity horn mouth, w × h, facing -z
  function horn(g, w, h, x, y, depth = 0.85) {
    const geo = new T.CylinderGeometry(Math.SQRT1_2, 0.22, depth, 4, 1, true);
    geo.rotateY(PI / 4);
    geo.translate(0, depth / 2, 0);
    const m = add(g, geo, std(0x1e1e1e, 0.5, 0.15, { key: 'horn', side: T.DoubleSide }), x, y, 0);
    m.rotation.x = -PI / 2;
    m.scale.set(w, 1, h);
    box(g, w * 0.2, h * 0.2, 0.1, std(0x050505, 0.9), x, y, -0.02);
    return m;
  }

  /*
   * A front baffle facing +z: drivers behind a see-through perforated grille.
   * The cabinet's own front face should sit 1.1" behind z (see cab()).
   * parts: [{ cone: r, x, y } | { horn: [w, h], x, y } | { slot: [w, h], x, y }]
   */
  function front(g, w, h, cx, cy, z, parts, grille) {
    const f = new T.Group();
    f.position.set(cx, cy, z - 1.05);
    f.rotation.y = PI;
    g.add(f);
    const baffle = plane(f, w, h, std(0x0c0c0c, 0.95, 0, { key: 'baffle' }), 0, 0, -0.02);
    baffle.rotation.y = PI;
    parts.forEach((p) => {
      if (p.cone) cone(f, p.cone, -p.x, p.y);
      else if (p.horn) horn(f, p.horn[0], p.horn[1], -p.x, p.y);
      else if (p.slot) box(f, p.slot[0], p.slot[1], 0.5, std(0x1e1e1e, 0.5, 0.2, { key: 'horn' }), -p.x, p.y, -0.25);
    });
    const gp = add(f, new T.PlaneGeometry(w, h), grille || perfSee(Math.max(4, Math.round(w / 2.2))), 0, 0, -1.0);
    gp.rotation.y = PI;
    gp.renderOrder = 2;
    const frame = std(0x151515, 0.5, 0.4, { key: 'grilleFrame' });
    [-1, 1].forEach((sg) => {
      box(f, w + 0.2, 0.5, 1.05, frame, 0, sg * (h / 2), -0.5);
      box(f, 0.5, h + 0.2, 1.05, frame, sg * (w / 2), 0, -0.5);
    });
    return f;
  }
  // a cabinet: body set back so the grille sits flush at the front
  function cab(g, w, h, d, mat, y = 0, r = 0.5) {
    S.util.rbox(g, w, h, d - 1.1, r, mat, 0, y + h / 2, -0.55);
  }

  /* wedges: the sloped face points upstage (-z) at the performer */
  S.define('wedge', {
    faceBack: true,
    build(g, o, w, h, d) {
      const body = paint(o.color || 0x262626);
      const lip = h * (o.lip ?? 0.2);
      const crest = d / 2 - d * (o.crest ?? 0.14);
      const pts = [[d / 2, 0], [d / 2, h * 0.9], [crest, h], [-d / 2, lip], [-d / 2, 0]];
      profileX(g, pts, w, body, 0.6);
      // grille on the sloped face, standing a little proud, drivers seen through it
      const len = Math.hypot(crest + d / 2, h - lip);
      const ang = Math.atan2(h - lip, crest + d / 2);
      const face = new T.Group();
      face.position.set(0, (h + lip) / 2, (crest - d / 2) / 2);
      face.rotation.x = PI / 2 - ang;
      g.add(face);
      const gw = w - 1.6, gl = len - 1.6, gz = -1.0;
      // baffle behind the grille
      const baffle = plane(face, gw, gl, std(0x0c0c0c, 0.95, 0, { key: 'baffle' }), 0, 0, -0.06);
      baffle.rotation.y = PI;
      const drv = new T.Group();
      drv.position.z = -0.06;
      face.add(drv);
      const R = Math.min(gw, gl);
      if (o.coax) {
        cone(drv, R * 0.44, 0, -gl * 0.02);
        add(drv, new T.SphereGeometry(R * 0.1, 16, 8, 0, PI * 2, 0, PI / 2), std(0x2c2c2c, 0.4, 0.4, { key: 'coaxPlug' }), 0, -gl * 0.02, -0.1).rotation.x = -PI / 2;
      } else if (o.twin) {
        cone(drv, Math.min(gw * 0.21, gl * 0.4), -gw * 0.28, 0);
        cone(drv, Math.min(gw * 0.21, gl * 0.4), gw * 0.28, 0);
        horn(drv, gw * 0.14, gl * 0.5, 0, 0);
      } else {
        const r = Math.min(gw * 0.3, gl * 0.44);
        cone(drv, r, -gw / 2 + r + gw * 0.08, 0);
        horn(drv, gw * 0.3, gl * 0.55, gw * 0.24, 0);
      }
      const plain = !o.twin && !o.coax;
      const gp = add(face, new T.PlaneGeometry(gw, gl), plain ? perfPro(gw, gl) : perfSee(Math.round(gw / 2.2)), 0, 0, gz);
      if (plain) plate0(g, 2.4, 0, h * 0.08 + 0.3, d / 2 + 0.12);
      gp.rotation.y = PI; // face -z side (upstage)
      gp.renderOrder = 2;
      const frame = std(0x151515, 0.5, 0.4, { key: 'grilleFrame' });
      [-1, 1].forEach((s) => {
        box(face, gw + 0.2, 0.6, 1.1, frame, 0, s * (gl / 2), gz / 2);
        box(face, 0.6, gl + 0.2, 1.1, frame, s * (gw / 2), 0, gz / 2);
      });
      // recessed side handles
      [-1, 1].forEach((sx) => {
        box(g, 0.3, 1.6, 5, std(0x0a0a0a, 0.7), sx * (w / 2 + 0.02), h * 0.45, d * 0.12);
        box(g, 0.25, 0.5, 4, MAT.satin(), sx * (w / 2 + 0.12), h * 0.45 + 0.4, d * 0.12);
      });
      // rubber feet and runners on the base
      [-1, 1].forEach((sx) => box(g, 1.2, 0.35, d - 3, MAT.rubber(), sx * (w / 2 - 2), -0.1, 0));
      // connector plate on the back with two speakON sockets
      box(g, 5, 3, 0.2, std(0x333333, 0.4, 0.6), 0, h * 0.45, d / 2 + 0.1);
      [-1.2, 1.2].forEach((x) => {
        const c = cyl(g, 0.6, 0.6, 0.35, std(0x0a0a0a, 0.5), x, 0, 0);
        c.rotation.x = PI / 2;
        c.position.set(x, h * 0.45, d / 2 + 0.3);
      });
    },
  });

  /* line array element, side profile slightly trapezoid (front taller) */
  function element(g, kind, w, H, D) {
    // the L-Acoustics boxes are drawn one by one (js/models/la.js)
    if (window.SP.la && window.SP.la.draw(g, kind, w, H, D)) return;
    const c = ['kara', 'k1', 'k2'].includes(kind) ? LA_BROWN : DB_BLACK;
    const body = paint(c);
    const back = H * 0.72;
    profileX(g, [[D / 2 - 1.1, 0], [D / 2 - 1.1, H], [-D / 2, H - (H - back) / 2], [-D / 2, (H - back) / 2]], w, body, 0.3);
    const gw = w - 1.2, gh = H - 0.9;
    front(g, gw, gh, 0, H / 2, D / 2, [], solidGrille(gw, gh));
    // the grille's two folds either side of the horn
    [-1, 1].forEach((sx) => box(g, 0.18, gh - 0.3, 0.12, std(0x0e0e0f, 0.6, 0.4, { key: 'grilleFold' }), sx * gw * (kind === 'kara' ? 0.11 : 0.12), H / 2, D / 2 + 0.01));
    // rigging plates at the four corners of the sides
    const steel = std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' });
    [-1, 1].forEach((sx) => {
      box(g, 0.5, H * 0.9, 3, steel, sx * (w / 2 + 0.2), H / 2, D / 2 - 2);
      box(g, 0.5, back * 0.9, 3, steel, sx * (w / 2 + 0.2), H / 2, -D / 2 + 2.5);
      box(g, 0.25, 1.2, D * 0.4, std(0x0e0e0e, 0.7), sx * (w / 2 + 0.05), H * 0.55, 0);
    });
  }
  // a recessed handle in a side panel: a dark cup with its grip bar
  function handle(g, x, y, z, long = 6) {
    box(g, 0.3, 2.4, long, std(0x060606, 0.85, 0, { key: 'gripCup' }), x, y, z);
    box(g, 0.3, 0.55, long - 1.2, std(0x2a2a2c, 0.45, 0.6, { key: 'gripBar' }), x + Math.sign(x) * 0.12, y + 0.55, z);
  }
  // Subwoofers, built from the makers' product pictures (31 Dec). KS28: two mesh
  // grilles either side of a deep centre port, hand holds and a rigging strip on
  // the sides. SB18: rails down the front edges, two round cups and a bar a side.
  // J-SUB: one perforated grille, moulded hand cups, a rear grille and wheels.
  const black = () => std(0x040404, 0.9, 0, { key: 'subVoid' });
  const railSteel = () => std(0x101011, 0.45, 0.7, { key: 'subRail' });
  const screw = () => std(0x8c8f94, 0.35, 0.85, { key: 'subScrew' });
  // a fine black mesh, finer than the perforated steel of a d&b grille
  const fineMesh = (w, h) =>
    M('fineMesh' + Math.round(w) + 'x' + Math.round(h), () => {
      const a = canvasTex('fineMesh', 64, 64, (c, cw, ch) => {
        c.fillStyle = '#4a4c52';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0c0c0e';
        for (let row = 0; row < 8; row++) {
          for (let x = (row % 2) * 4; x < cw + 8; x += 8) {
            c.beginPath();
            c.arc(x, row * 8 + 4, 3, 0, PI * 2);
            c.fill();
          }
        }
      }).clone();
      a.wrapS = a.wrapT = T.RepeatWrapping;
      a.repeat.set(w / 1.7, h / 1.7);
      a.needsUpdate = true;
      return new T.MeshStandardMaterial({ map: a, roughness: 0.55, metalness: 0.3 });
    });
  // the maker's small plate, blank
  const badge = (g, w, x, y, z) => box(g, w, w * 0.6, 0.12, std(0x9a9da3, 0.35, 0.85, { key: 'badgeSmall' }), x, y, z);
  // a hand hold cut into a side: a black hollow with a lip round it
  function slot(g, sx, w, y, z, long, tall, lip) {
    rbox(g, 0.24, tall + 0.7, long + 0.7, 0.1, lip, sx * (w / 2 + 0.02), y, z);
    rbox(g, 0.24, tall, long, 0.1, black(), sx * (w / 2 + 0.06), y, z);
  }
  // round screw heads on a side
  function screws(g, sx, w, pts) {
    pts.forEach(([y, z]) => {
      const s = cyl(g, 0.22, 0.22, 0.12, screw(), sx * (w / 2 + 0.06), y, z, 6);
      s.rotation.z = PI / 2;
    });
  }

  function ks28(g, w, H, D, body) {
    const zf = D / 2 - 1.1, zv = -D * 0.1, vd = zf - zv, vw = w * 0.22;
    // the cabinet behind the port
    rbox(g, w, H, zv + D / 2, 0.5, body, 0, H / 2, (zv - D / 2) / 2);
    // the two sides, their inner walls curving back into the port
    [-1, 1].forEach((sx) => {
      const s = new T.Shape();
      s.moveTo((sx * w) / 2, -zv);
      s.lineTo((sx * w) / 2, -zf);
      s.lineTo((sx * vw) / 2, -zf);
      s.quadraticCurveTo(sx * vw * 0.27, -(zf - vd * 0.25), sx * vw * 0.27, -zv);
      s.closePath();
      const geo = new T.ExtrudeGeometry(s, { depth: H, bevelEnabled: false, curveSegments: 14 });
      geo.rotateX(-PI / 2);
      add(g, geo, body, 0, 0, 0);
    });
    // floor and roof of the port, and the dark at the back of it
    [0.9, H - 0.9].forEach((y) => box(g, vw + 0.3, 1.8, vd, body, 0, y, zv + vd / 2));
    box(g, vw * 0.56, H - 3.6, 0.1, std(0x161311, 0.95, 0, { key: 'subPort' }), 0, H / 2, zv + 0.06);
    // the two grilles, with a latch on the outer edge of each
    const gw = (w - vw) / 2 - 0.9, gh = H - 1.3;
    [-1, 1].forEach((sx) => {
      const x = sx * (vw / 2 + 0.35 + gw / 2);
      front(g, gw, gh, x, H / 2, D / 2, [], fineMesh(gw, gh));
      box(g, 0.7, 2.6, 0.8, railSteel(), sx * (w / 2 - 0.2), H / 2, D / 2 + 0.1);
      badge(g, 1.9, x, 2.4, D / 2 + 0.07);
    });
    const lip = std(0x46403b, 0.8, 0.1, { key: 'subLip' });
    [-1, 1].forEach((sx) => {
      // four hand holds towards the front, two behind the rigging strip
      [0.1, 0.28].forEach((k) => [0.69, 0.31].forEach((ky) => slot(g, sx, w, H * ky, D * k, D * 0.085, H * 0.26, lip)));
      [0.68, 0.32].forEach((ky) => slot(g, sx, w, H * ky, -D * 0.3, D * 0.12, H * 0.22, lip));
      screws(g, sx, w, [[H * 0.88, D * 0.02], [H * 0.88, D * 0.36], [H * 0.12, D * 0.02], [H * 0.12, D * 0.36], [H * 0.86, -D * 0.42], [H * 0.14, -D * 0.42]]);
      box(g, 0.4, H - 0.6, 1.7, railSteel(), sx * (w / 2 + 0.1), H / 2, -D * 0.1);
      box(g, 0.1, 0.7, 0.5, std(0xe8c21a, 0.5, 0, { key: 'subMark' }), sx * (w / 2 + 0.33), H - 1.6, -D * 0.1);
      // corner protectors
      [1, H - 1].forEach((y) => [D / 2 - 1.6, -D / 2 + 1].forEach((z) => rbox(g, 1.5, 2, 2, 0.5, MAT.rubber(), sx * (w / 2 - 0.6), y, z)));
    });
  }

  function sb18(g, w, H, D, body) {
    cab(g, w, H, D, body, 0, 0.6);
    const gw = w - 3, gh = H - 1.2;
    front(g, gw, gh, 0, H / 2, D / 2, [], fineMesh(gw, gh));
    badge(g, 1.9, 0, 2.4, D / 2 + 0.07);
    const lip = std(0x46403b, 0.8, 0.1, { key: 'subLip' });
    [-1, 1].forEach((sx) => {
      // the rigging rail down each front and back edge, a latch on the front one
      box(g, 1.4, H + 0.1, 1.7, railSteel(), sx * (w / 2 - 0.65), H / 2, D / 2 - 0.75);
      box(g, 0.45, H - 0.6, 1.3, railSteel(), sx * (w / 2 + 0.1), H / 2, -D / 2 + 1.6);
      box(g, 0.6, 2.4, 0.8, railSteel(), sx * (w / 2 + 0.25), H / 2, D / 2 - 0.6);
      // two round hand cups joined by a bar
      [D * 0.14, -D * 0.22].forEach((z) => {
        const r = H * 0.17;
        const rim = torus(g, r + 0.15, 0.22, lip, sx * (w / 2 + 0.02), H * 0.55, z);
        rim.rotation.set(0, PI / 2, 0);
        const hole = cyl(g, r, r, 0.14, black(), sx * (w / 2 + 0.06), H * 0.55, z, 28);
        hole.rotation.z = PI / 2;
      });
      box(g, 0.35, 1.5, D * 0.74, railSteel(), sx * (w / 2 + 0.3), H * 0.55, -D * 0.04);
      screws(g, sx, w + 0.7, [[H * 0.55, D * 0.3], [H * 0.55, D * 0.14], [H * 0.55, -D * 0.22], [H * 0.55, -D * 0.38]]);
    });
    [-1, 1].forEach((sx) => box(g, 2, 0.6, D - 4, MAT.rubber(), sx * (w / 2 - 3), -0.2, -0.5));
  }

  function jsub(g, w, H, D, body) {
    cab(g, w, H, D, body, 0, 0.6);
    const gw = w - 1.6, gh = H - 1.2;
    front(g, gw, gh, 0, H / 2, D / 2, [], solidGrille(gw, gh, 5.6));
    const frame = std(0x3a3b3f, 0.5, 0.35, { key: 'subCupFrame' });
    // a touch of glow so the cups still read on the shaded side of a black box
    const lip = std(0x5a5c62, 0.42, 0.5, { key: 'subCupLip', emissive: 0x1c1d20 });
    // a moulded hand cup: an eight-sided frame, two hollows with a grip between
    const cup = (sx, y, z, long, tall, stacked) => {
      const c = Math.min(long, tall) * 0.22, a = long / 2, b = tall / 2;
      const s = new T.Shape([[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]].map(([u, v]) => new T.Vector2(u, v)));
      const geo = new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false });
      geo.rotateY(PI / 2);
      geo.translate(-0.11, 0, 0);
      add(g, geo, frame, sx * (w / 2 + 0.06), y, z);
      [-1, 1].forEach((k) => {
        const [hy, hz, ht, hl] = stacked ? [y + k * tall * 0.22, z, tall * 0.34, long * 0.68] : [y, z + k * long * 0.22, tall * 0.68, long * 0.34];
        rbox(g, 0.2, ht + 0.4, hl + 0.4, 0.09, lip, sx * (w / 2 + 0.11), hy, hz);
        rbox(g, 0.2, ht, hl, 0.09, black(), sx * (w / 2 + 0.15), hy - 0.12, hz);
      });
      screws(g, sx, w + 0.3, [[y + b * 0.82, z + a * 0.6], [y + b * 0.82, z - a * 0.6], [y - b * 0.82, z + a * 0.6], [y - b * 0.82, z - a * 0.6]]);
    };
    [-1, 1].forEach((sx) => {
      // one tall, two stacked, one tall, from the front back
      cup(sx, H * 0.5, D * 0.25, D * 0.14, H * 0.44, true);
      [0.71, 0.29].forEach((ky) => cup(sx, H * ky, -D * 0.02, D * 0.19, H * 0.27, false));
      cup(sx, H * 0.5, -D * 0.31, D * 0.14, H * 0.44, true);
      // the front rigging link and its pins
      box(g, 0.45, H - 0.8, 1.5, railSteel(), sx * (w / 2 + 0.12), H / 2, D / 2 - 1.6);
      [1.6, H - 1.6].forEach((y) => {
        const pin = cyl(g, 0.3, 0.3, 1.2, screw(), sx * (w / 2 + 0.6), y, D / 2 - 1.4, 10);
        pin.rotation.z = PI / 2;
      });
    });
    // the rear grille and four wheels
    const back = new T.Group();
    back.rotation.y = PI;
    back.position.z = -0.55;
    g.add(back);
    front(back, w - 5, H - 5, 0, H / 2, (D - 1.1) / 2 + 0.12, [], solidGrille(w - 5, H - 5, 5.6));
    [-1, 1].forEach((sx) => [2.6, H - 2.6].forEach((wy) => {
      const wheel = cyl(g, 1.95, 1.95, 1.6, MAT.rubber(), 0, 0, 0, 20);
      wheel.rotation.z = PI / 2;
      wheel.position.set(sx * (w / 2 - 3.4), wy, -D / 2 - 1.2);
      box(g, 2.6, 1.2, 1.6, std(0x55585e, 0.4, 0.8, { key: 'wheelPlate' }), sx * (w / 2 - 3.4), wy, -D / 2 - 0.3);
    }));
    [-1, 1].forEach((sx) => box(g, 2, 0.6, D - 4, MAT.rubber(), sx * (w / 2 - 3), -0.2, -0.5));
  }

  // a cabinet with its grille set into the front edge, nothing showing through
  function sub(g, kind, w, H, D, y = 0, cones) {
    const sg = new T.Group();
    sg.position.y = y;
    g.add(sg);
    const gen = kind === 'gen';
    const body = gen ? mould() : paint(['ks28', 'sb18', 'cs1'].includes(kind) ? LA_BROWN : DB_BLACK);
    if (kind === 'ks28' || kind === 'cs1') return ks28(sg, w, H, D, body);
    if (kind === 'sb18') return sb18(sg, w, H, D, body);
    if (kind === 'jsub') return jsub(sg, w, H, D, body);
    if (window.SP.la && window.SP.la.draw(sg, kind, w, H, D)) return;
    cab(sg, w, H, D, body, 0, 0.6);
    const port = Math.min(4, H * 0.17);
    const rim = Math.min(1.1, H * 0.06);
    const gw = w - 2 * rim, gh = H - 2 * rim - port, gy = port + rim + gh / 2;
    front(sg, gw, gh, 0, gy, D / 2, [], solidGrille(gw, gh));
    // the cabinet's edge round the grille
    const zr = D / 2 - 0.55;
    box(sg, w - 0.5, rim, 1.1, body, 0, H - rim / 2 - 0.02, zr);
    box(sg, w - 0.5, rim, 1.1, body, 0, port + rim / 2 + 0.02, zr);
    [-1, 1].forEach((sx) => box(sg, rim, H - port - 0.3, 1.1, body, sx * (w / 2 - rim / 2 - 0.02), port + (H - port) / 2, zr));
    // a blank badge low on the grille
    box(sg, Math.min(3, w * 0.09), 0.75, 0.14, std(0x9a9da3, 0.35, 0.85, { key: 'badgeSmall' }), 0, port + rim + Math.max(0.9, gh * 0.08), D / 2 + 0.06);
    // port slot along the bottom and the pole socket on top
    box(sg, gw, port - 0.6, 0.3, std(0x0c0c0d, 0.9, 0, { key: 'portSlot' }), 0, port / 2 + 0.4, D / 2 - 1.0);
    for (let i = 1; i < 4; i++) box(sg, 0.5, port - 0.6, 0.5, mould(), -gw / 2 + (gw / 4) * i, port / 2 + 0.4, D / 2 - 0.9);
    cyl(sg, 1.5, 1.6, 0.3, MAT.satin(), 0, H - 0.05, -0.5, 24);
    cyl(sg, 0.72, 0.72, 0.08, std(0x050505, 0.9, 0, { key: 'poleHole' }), 0, H + 0.25, -0.5, 20);
    [-1, 1].forEach((sx) => handle(sg, sx * (w / 2 + 0.05), H * 0.6, -0.5, Math.min(8, D * 0.4)));
    // skids under the cabinet
    [-1, 1].forEach((sx) => box(sg, 2, 0.6, D - 4, MAT.rubber(), sx * (w / 2 - 3), -0.2, -0.5));
  }
  // width, height, depth from the makers' spec sheets (J8 approximate)
  const ELEM = { kara: [mm(733), mm(252), mm(500)], k1: [mm(1342), mm(438), mm(520)], k2: [mm(1338), mm(354), mm(400)], j8: [mm(1100), mm(360), mm(570)] };
  if (window.SP.la) Object.keys(window.SP.la.BOXES).forEach((k) => (ELEM[k] = window.SP.la.size(k)));
  // the angles each box can be set to against the one above, and how far a hang opens
  const K_ANGLES = [0, 1, 2, 3, 4, 5, 7.5, 10];
  const ANGLES = {
    k1: [[0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5], 5],
    k1sb: [[0], 0],
    k2: [[0.25, 1, 2, 3, 4, 5, 7.5, 10], 7.5],
    k3: [[0.25, 1, 2, 3, 4, 5, 7.5, 10], 10],
    k3i: [[0.25, 1, 2, 3, 4, 5, 7.5, 10], 10],
    kara: [K_ANGLES, 10],
    karaiii: [K_ANGLES, 10],
    kiva: [[0, 1, 2, 3, 4, 5, 7.5, 10, 12.5, 15], 15],
    // constant curvature: each box is the next one's angle
    l1: [[5], 5],
    l2: [[10], 10],
    a10f: [[10], 10], a15f: [[10], 10], a10w: [[30], 30], a15w: [[30], 30],
    j8: [[0, 1, 2, 3, 4, 5, 6, 7], 7],
  };
  // a flown array hangs as a J: nearly straight at the top for the long throw, then
  // opening out box by box toward the bottom for the front rows
  function jSplay(kind, n) {
    const [allowed, max] = ANGLES[kind] || ANGLES.kara;
    const out = [0];
    for (let i = 1; i < n; i++) {
      const t = n > 2 ? (i - 1) / (n - 2) : 1;
      const want = 0.4 + (max - 0.4) * Math.pow(t, 2.2);
      out.push(allowed.reduce((best, a) => (Math.abs(a - want) < Math.abs(best - want) ? a : best), allowed[0]));
    }
    return out;
  }
  // K1 and K1-SB are rectangular boxes: each hinges on the one above at the back,
  // so a set angle opens at the front (K1 owner's manual). The others are wedge
  // shaped and hinge at the front.
  const rearHinge = (kind) => kind === 'k1' || kind === 'k1sb';
  // the front arm each end of a K1 slides out to hold its angle
  function frontArms(g, w, H, D, deg) {
    if (!(deg > 0)) return;
    const z = D / 2 - mm(55), gap = (D - mm(55)) * Math.tan((deg * PI) / 180);
    const steel = std(0x161617, 0.45, 0.75, { key: 'laRig' });
    [-1, 1].forEach((sx) => box(g, 0.24, gap + 1.2, mm(34), steel, sx * (w / 2 + 0.44), H + gap / 2, z));
  }
  // K2, K3 and Kara II hinge at the front: a link at the back of each end holds
  // the angle, across the gap between the two rear rigging parts
  const rearPart = { k2: (H) => H - mm(68), k3: (H) => H - mm(70), kara: () => mm(162) };
  function rearLinks(g, kind, w, H, D, deg, below) {
    if (!rearPart[kind]) return;
    const part = rearPart[kind](H), gap = H - part - (D - mm(40)) * Math.tan((deg * PI) / 180);
    if (!(gap > 0.1)) return;
    const y = below ? H / 2 - part / 2 - gap / 2 : H / 2 + part / 2 + gap / 2;
    const steel = std(0x161617, 0.45, 0.75, { key: 'laRig' });
    [-1, 1].forEach((sx) => box(g, 0.24, gap + 1.2, mm(34), steel, sx * (w / 2 + 0.12), y, -D / 2 + mm(40)));
  }
  // L-Acoustics cabinets are their dark grey-brown (Pantone 426 C on the spec
  // sheets), d&b cabinets black (Mike, 23 and 25 Dec)
  const LA_BROWN = 0x3a332f, DB_BLACK = 0x161616;
  if (window.SP) window.SP.paBoxSize = (kind) => (ELEM[kind] ? { w: ELEM[kind][0], h: ELEM[kind][1], d: ELEM[kind][2] } : null);
  // width, height, depth of the subs
  const SUB = { ks28: [mm(1342), mm(550), mm(700)], jsub: [mm(1100), mm(540), mm(1062)], sb18: [mm(750), mm(553), mm(707)] };
  if (window.SP.la) ['sb6i', 'sb10i', 'sb15m', 'sb18iii', 'ks21', 'ks21i', 'syvasub'].forEach((k) => (SUB[k] = window.SP.la.size(k)));
  SUB.cs1 = [mm(1514), mm(588), mm(1117)];

  S.define('linearray', {
    build(g, o, w, h, d) {
      const kind = ELEM[o.box] ? o.box : 'kara';
      const [ew, eh, ed] = ELEM[kind];
      const n = o.n || 8;
      const subKind = o.sub || (kind === 'j8' ? 'jsub' : 'ks28');
      const subW = o.flown || o.subs === 0 ? 0 : SUB[subKind][0];
      // a flown L1 or L2 hang ends in its own down-fill box, the L1D or L2D
      const down = (i) => n > 1 && i === n - 1 && (kind === 'l1' || kind === 'l2');
      const s = w / Math.max(ew, subW); // allow resizing
      const root = new T.Group();
      root.scale.setScalar(s);
      g.add(root);
      const splay = o.splay || (o.flown ? jSplay(kind, n) : [0, 0, 1, 1, 2, 3, 5, 7.5, 10, 10, 10, 10, 10, 10, 10, 10]);
      if (o.flown) {
        // hang from a bumper; h is the height of the bumper
        const top = h / s;
        const steel = std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' });
        let chains = [[-ew * 0.3, top + 2.4, 0], [ew * 0.3, top + 2.4, 0]];
        if (window.SP.la && window.SP.la.BOXES[kind]) chains = window.SP.la.bumper(root, kind, ew, ed, top);
        else boxB(root, ew + 2, 2.4, ed + 2, steel, 0, top, 0);
        chains.forEach(([x, y, z]) => rod(root, [x, y, z], [x, top + 90, z], 0.25, steel, 6));
        const hinge = rearHinge(kind) ? -1 : 1;
        let pivot = new T.Group();
        pivot.position.set(0, top, (hinge * ed) / 2);
        root.add(pivot);
        for (let i = 0; i < n; i++) {
          const k = down(i) ? kind + 'd' : kind;
          const [bw, bh, bd] = ELEM[k];
          const p = new T.Group();
          p.rotation.x = i ? ((down(i) ? splay[i] / 2 : splay[i]) * PI) / 180 : -(o.tilt ?? 1) * (PI / 180);
          pivot.add(p);
          const e = new T.Group();
          e.position.set(0, -bh, (-hinge * bd) / 2);
          p.add(e);
          element(e, k, bw, bh, bd);
          if (i) {
            if (hinge < 0) frontArms(e, bw, bh, bd, splay[i]);
            else rearLinks(e, k, bw, bh, bd, splay[i], false);
          }
          const next = new T.Group();
          next.position.set(0, -bh, 0);
          p.add(next);
          pivot = next;
        }
        return;
      }
      // ground stack on subs, elements angled up toward the audience
      let y = 0;
      const [sw, sh, sd] = SUB[subKind];
      for (let i = 0; i < (o.subs ?? 1); i++) {
        sub(root, subKind, Math.max(sw, ew), sh, sd, y);
        y += sh;
      }
      boxB(root, ew + 1, 1.2, ed + 1, std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' }), 0, y, 0);
      y += 1.2;
      const hinge = rearHinge(kind) ? -1 : 1;
      let pivot = new T.Group();
      pivot.position.set(0, y, (hinge * ed) / 2);
      root.add(pivot);
      for (let i = 0; i < n; i++) {
        const p = new T.Group();
        p.rotation.x = -((i ? Math.min(splay[i] || 2, 3) : 0) * PI) / 180;
        pivot.add(p);
        const e = new T.Group();
        e.position.set(0, 0, (-hinge * ed) / 2);
        p.add(e);
        element(e, kind, ew, eh, ed);
        if (i && hinge > 0) rearLinks(e, kind, ew, eh, ed, Math.min(splay[i] || 2, 3), true);
        const next = new T.Group();
        next.position.set(0, eh, 0);
        p.add(next);
        pivot = next;
      }
    },
  });
  S.define('sub', {
    build(g, o, w, h, d) {
      const n = o.n || 1;
      for (let i = 0; i < n; i++) sub(g, o.kind || 'ks28', w, h / n, d, (i * h) / n, o.cones);
    },
  });

  // A constant-curvature box as L-Acoustics ARCS II and Kara are shaped: the
  // front is taller than the back, so stacked boxes fan out into an arc.
  function arcBox(g, w, H, D, back) {
    const zf = D / 2 - 1.1;
    profileX(g, [[zf, 0], [zf, H], [-D / 2, H - (H - back) / 2], [-D / 2, (H - back) / 2]], w, paint(LA_BROWN), 0.3);
    front(g, w - 1.4, H - 1, 0, H / 2, D / 2, [], solidGrille(w - 1.4, H - 1));
    const steel = std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' });
    [-1, 1].forEach((sx) => {
      box(g, 0.45, H * 0.85, 2.6, steel, sx * (w / 2 + 0.2), H / 2, D / 2 - 2.4);
      box(g, 0.45, back * 0.8, 2.6, steel, sx * (w / 2 + 0.2), H / 2, -D / 2 + 2.2);
      box(g, 0.25, 0.9, D * 0.35, std(0x0e0e0e, 0.7), sx * (w / 2 + 0.05), H * 0.55, 0);
    });
  }
  // boxes stacked on their front edges, the lowest aimed `first` radians up and
  // each one after it `splay` radians further
  function arcStack(g, y, n, first, splay, H, D, make) {
    const zf = D / 2 - 1.1;
    let pivot = new T.Group();
    pivot.position.set(0, y, zf);
    g.add(pivot);
    for (let i = 0; i < n; i++) {
      const p = new T.Group();
      p.rotation.x = i ? -splay : -first;
      pivot.add(p);
      const e = new T.Group();
      e.position.set(0, 0, -zf);
      p.add(e);
      make(e);
      const next = new T.Group();
      next.position.set(0, H, 0);
      p.add(next);
      pivot = next;
    }
  }
  // the steel frame a stacked array sits on: a plate with a solid wedge under
  // the raised back of the lowest box, so there is no daylight between them
  function bumper(g, w, D, y, rise) {
    const steel = std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' });
    boxB(g, w, 1.2, D - 2, steel, 0, y, -0.5);
    if (rise > 0.6) {
      const wedge = profileX(g, [[D / 2 - 1.5, 0], [-D / 2 + 1.2, rise], [-D / 2 + 1.2, 0]], w - 3, steel, 0.2);
      wedge.position.y = y + 1.2;
    }
  }

  // L-Acoustics ARCS II standing on end (the data sheet's upright, 439 wide,
  // 820 high, 652 deep): a 22.5° wedge in plan, a curved grille, end caps,
  // coupling rails down each side. Its front faces +z; y = 0 is its foot.
  const ARCS2 = { w: mm(439), h: mm(820), d: mm(652) };
  ARCS2.back = ARCS2.w - 2 * ARCS2.d * Math.tan(PI / 16);
  function arcs2(g) {
    const { w: W, h: H, d: D, back: B } = ARCS2;
    const body = paint(LA_BROWN);
    const zf = D / 2 - 1.1;
    // the plan outline, drawn with y = -z and stood up by the turn below
    const wedge = (front, rear, z0, z1, depth, y, mat) => {
      const sh = new T.Shape();
      sh.moveTo(-front / 2, -z1);
      sh.lineTo(front / 2, -z1);
      sh.lineTo(rear / 2, -z0);
      sh.lineTo(-rear / 2, -z0);
      sh.closePath();
      const geo = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
      geo.rotateX(-PI / 2);
      return add(g, geo, mat, 0, y, 0);
    };
    const wAt = (z) => B + ((W - B) * (z + D / 2)) / D;
    wedge(wAt(zf), B, -D / 2, zf, H - 2.2, 1.1, body);
    // the curved front: a slice of a big cylinder whose edges meet the sides
    const half = wAt(zf) / 2 - 0.15, sag = 1.25;
    const R = (half * half + sag * sag) / (2 * sag), th = Math.asin(half / R);
    const curve = (r, h, y, mat) => {
      const m = add(g, new T.CylinderGeometry(r, r, h, 24, 1, true, -th, th * 2), mat, 0, y, zf - (R - sag));
      return m;
    };
    curve(R - 0.25, H - 2.4, H / 2, std(0x0c0c0c, 0.95, 0, { key: 'baffle', side: T.DoubleSide }));
    curve(R, H - 2.3, H / 2, fineMesh(half * 2, H - 2.3));
    // the end caps follow the same curve
    [0, H - 1.1].forEach((y) => {
      wedge(wAt(zf) + 0.15, B + 0.15, -D / 2, zf, 1.1, y, body);
      const lip = new T.Shape();
      for (let i = 0; i <= 16; i++) {
        const a = -th + (2 * th * i) / 16;
        const px = R * Math.sin(a), pz = zf - (R - sag) + R * Math.cos(a);
        if (i) lip.lineTo(px, -pz); else lip.moveTo(px, -pz);
      }
      lip.closePath();
      const geo = new T.ExtrudeGeometry(lip, { depth: 1.1, bevelEnabled: false });
      geo.rotateX(-PI / 2);
      add(g, geo, body, 0, y, 0);
    });
    // a coupling knob top and bottom, and a blank badge low on the grille
    [2, H - 2].forEach((y) => {
      const k = cyl(g, 0.55, 0.7, 1.1, std(0x101011, 0.5, 0.4, { key: 'arcsKnob' }), 0, 0, 0, 14);
      k.rotation.x = PI / 2;
      k.position.set(0, y, D / 2 - 0.3);
    });
    box(g, 1.5, 1.5, 0.12, std(0x9a9da3, 0.35, 0.85, { key: 'badgeSmall' }), 0, H * 0.16, zf + sag + 0.06);
    // rails down each side, near the top and bottom, following the taper
    const ang = Math.atan((W - B) / 2 / D), rail = std(0x16161a, 0.4, 0.75, { key: 'arcsRail' });
    [-1, 1].forEach((sx) => [2.7, H - 2.7].forEach((y) => {
      const r = box(g, 0.28, 1.3, D - 2.6, rail, sx * (wAt(-0.4) / 2 + 0.08), y, -0.4);
      r.rotation.y = sx * ang;
      [-0.36, -0.12, 0.12, 0.36].forEach((k) => {
        const z = -0.4 + D * k;
        const s = cyl(g, 0.26, 0.26, 0.12, screw(), 0, 0, 0, 8);
        s.rotation.z = PI / 2;
        s.position.set(sx * (wAt(z) / 2 + 0.24), y, z);
      });
    }));
    // the connector plate on the back
    box(g, B - 2, 7, 0.16, std(0x222224, 0.45, 0.6, { key: 'arcsPlate' }), 0, H * 0.72, -D / 2 - 0.08);
    [-1.4, 1.4].forEach((x) => {
      const c = cyl(g, 0.75, 0.75, 0.3, std(0x0a0a0a, 0.5, 0, { key: 'arcsSkt' }), 0, 0, 0, 14);
      c.rotation.x = PI / 2;
      c.position.set(x, H * 0.72, -D / 2 - 0.25);
    });
  }
  // one ARCS II on its own
  S.define('arcs2', {
    build(g, o, w) {
      const root = new T.Group();
      root.scale.setScalar(w / ARCS2.w);
      g.add(root);
      arcs2(root);
    },
  });
  // Two of them upright side by side, their sides touching, so they fan out
  // into a 45° arc (HF up). Centred on x = 0, standing at height y.
  function arcsPair(g, y) {
    const { w: W, d: D, back: B } = ARCS2;
    const a = Math.atan((W - B) / 2 / D);
    const off = (B / 2) * Math.cos(a) + (D / 2) * Math.sin(a);
    [-1, 1].forEach((sx) => {
      const e = new T.Group();
      e.position.set(sx * (off + 0.04), y, 0);
      e.rotation.y = sx * a;
      g.add(e);
      arcs2(e);
    });
  }
  // the wheeled steel board the side fill subs sit on, with two braked castors
  // and a rigging arm up each side of the bottom sub. Returns its top.
  function chariot(g, w, d, subH) {
    const steel = std(0x1b1c1e, 0.45, 0.75, { key: 'chariotSteel' });
    const wheel = 4.9, plate = 0.5, deck = 1.6;
    const top = wheel + plate + deck;
    const y = wheel + plate;
    [-1, 1].forEach((k) => {
      boxB(g, w, deck, 2.2, steel, 0, y, k * (d / 2 - 1.1));
      boxB(g, 2.2, deck, d - 4.4, steel, k * (w / 2 - 1.1), y, 0);
      boxB(g, 2.2, deck - 0.3, d - 4.4, steel, k * w * 0.18, y, 0);
    });
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
      const x = sx * (w / 2 - 3), z = sz * (d / 2 - 2.8);
      boxB(g, 4, plate, 4, MAT.satin(), x, wheel, z);
      [-1, 1].forEach((f) => box(g, 0.3, wheel * 0.75, 1.6, std(0x55585e, 0.4, 0.8, { key: 'wheelPlate' }), x + f * 1.05, wheel * 0.64, z));
      const t = cyl(g, wheel / 2, wheel / 2, 1.7, MAT.rubber(), 0, 0, 0, 22);
      t.rotation.z = PI / 2;
      t.position.set(x, wheel / 2, z);
      const hub = cyl(g, 0.8, 0.8, 1.9, MAT.satin(), 0, 0, 0, 12);
      hub.rotation.z = PI / 2;
      hub.position.set(x, wheel / 2, z);
      if (sz > 0) box(g, 2.2, 0.35, 1.4, std(0xb3261e, 0.6, 0.1, { key: 'brake' }), x, wheel * 0.86, z + 2.1);
    }));
    [-1, 1].forEach((sx) => {
      const x = sx * (mm(1342) / 2 + 0.55), z = -mm(700) * 0.1 - 1.9;
      boxB(g, 0.45, subH * 0.55 + deck, 1.5, steel, x, y, z);
      const pin = cyl(g, 0.3, 0.3, 1.1, screw(), 0, 0, 0, 10);
      pin.rotation.z = PI / 2;
      pin.position.set(x, top + subH * 0.5, z);
    });
    return top;
  }

  /* Side fill: one, two or three KS28s lying flat on wheels, with two ARCS II
   * upright on top, HF up (Mike, 2 Jan 2027). */
  S.define('sidefill-arcs', {
    build(g, o, w, h, d) {
      const [sw, sh, sd] = SUB.ks28;
      const cw = mm(1390), cd = mm(720), n = o.subs || 2;
      const root = new T.Group();
      root.scale.setScalar(w / cw);
      g.add(root);
      let y = chariot(root, cw, cd, sh);
      for (let i = 0; i < n; i++) {
        sub(root, 'ks28', sw, sh, sd, y);
        y += sh;
      }
      arcsPair(root, y);
    },
  });

  /* DJ side fill, the "Texas headphones": three Kara at 10 degrees on two SB18s. */
  S.define('dj-texas', {
    build(g, o, w, h, d) {
      const [sw, sh, sd] = SUB.sb18;
      const [kw, kh, kd] = ELEM.kara;
      const root = new T.Group();
      root.scale.setScalar(w / Math.max(sw, kw));
      g.add(root);
      sub(root, 'sb18', sw, sh, sd, 0, 1);
      sub(root, 'sb18', sw, sh, sd, sh, 1);
      const back = kh - 2 * kd * Math.tan((5 * PI) / 180);
      bumper(root, kw - 1, kd, sh * 2, (kd - 2) * Math.tan((10 * PI) / 180));
      arcStack(root, sh * 2 + 1.2, 3, (-10 * PI) / 180, (10 * PI) / 180, kh, kd, (e) => arcBox(e, kw, kh, kd, back));
    },
  });

  /* Drum fill: an SB18 with a 12" coaxial top tipped up at the drummer's ears. */
  S.define('drumfill-la', {
    build(g, o, w, h, d) {
      const [sw, sh, sd] = SUB.sb18;
      const root = new T.Group();
      root.scale.setScalar(w / sw);
      g.add(root);
      sub(root, 'sb18', sw, sh, sd, 0, 1);
      // wedge-shaped coaxial top, its face looking up at about 25 degrees
      const tw = 17, th = 15, td = 13;
      const top = new T.Group();
      top.position.set(0, sh + 0.4, 1.5);
      top.rotation.x = (-22 * PI) / 180;
      root.add(top);
      profileX(top, [[td / 2 - 1.1, 0], [td / 2 - 1.1, th], [-td / 2 + 3, th], [-td / 2, th * 0.45], [-td / 2, 0]], tw, paint(LA_BROWN), 0.4);
      front(top, tw - 1.4, th - 1.4, 0, th / 2, td / 2, [], solidGrille(tw - 1.4, th - 1.4));
      boxB(root, tw * 0.7, 1, 6, std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' }), 0, sh, -td / 2 + 3);
    },
  });


  // d&b B2-SUB (1160 × 580 × 920 mm plus its four rear wheels): one full-width
  // grille, eight hand cups (four a side) and catches on the front edges.
  function b2sub(g, w, H, D) {
    const body = paint(DB_BLACK);
    cab(g, w, H, D, body, 0, 0.6);
    const gw = w - 1.6, gh = H - 1.2;
    front(g, gw, gh, 0, H / 2, D / 2, [], solidGrille(gw, gh, 5.6));
    box(g, 2, 2, 0.12, std(0x9a9da3, 0.35, 0.85, { key: 'badgeSmall' }), -w / 2 + 4.5, 3.6, D / 2 + 0.07);
    const lip = std(0x5a5c62, 0.42, 0.5, { key: 'subCupLip', emissive: 0x1c1d20 });
    const frame = std(0x3a3b3f, 0.5, 0.35, { key: 'subCupFrame' });
    [-1, 1].forEach((sx) => {
      // [z from the back, height, length, tall] in mm, from the maker's drawing
      [[107, 313, 156, 192, true], [343, 490, 220, 173, false], [343, 101, 220, 173, false], [719, 313, 156, 192, true]].forEach(([zb, yc, len, tall, upright]) => {
        const z = -D / 2 + mm(zb), y = mm(yc), l = mm(len), t = mm(tall);
        rbox(g, 0.2, t, l, 0.09, frame, sx * (w / 2 + 0.06), y, z);
        const [ht, hl] = upright ? [t * 0.36, l * 0.72] : [t * 0.7, l * 0.38];
        [-1, 1].forEach((k) => {
          const [hy, hz] = upright ? [y + k * t * 0.22, z] : [y, z + k * l * 0.22];
          rbox(g, 0.2, ht + 0.4, hl + 0.4, 0.09, lip, sx * (w / 2 + 0.11), hy, hz);
          rbox(g, 0.2, ht, hl, 0.09, black(), sx * (w / 2 + 0.15), hy - 0.1, hz);
        });
      });
      box(g, 0.35, 2.4, 0.8, railSteel(), sx * (w / 2 + 0.12), H / 2, D / 2 - 0.9);
    });
    // connector plate and four wheels on the back
    box(g, w * 0.38, H * 0.72, 0.12, std(0x222224, 0.45, 0.6, { key: 'arcsPlate' }), 0, H / 2, -D / 2 - 0.06);
    box(g, 2.2, 2.6, 0.12, std(0x0a0a0a, 0.5, 0, { key: 'arcsSkt' }), 0, H / 2, -D / 2 - 0.14);
    [-1, 1].forEach((sx) => [2.9, H - 2.9].forEach((wy) => {
      const x = sx * (w / 2 - 3.9);
      box(g, 3.4, 3.4, 0.4, MAT.satin(), x, wy, -D / 2 - 0.2);
      box(g, 0.35, 1.6, 3.2, std(0x55585e, 0.4, 0.8, { key: 'wheelPlate' }), x + 1.1, wy, -D / 2 - 1.9);
      const t = cyl(g, 1.97, 1.97, 1.4, MAT.rubber(), 0, 0, 0, 20);
      t.rotation.z = PI / 2;
      t.position.set(x, wy, -D / 2 - 2.9);
    }));
    [-1, 1].forEach((sx) => box(g, 2, 0.6, D - 4, MAT.rubber(), sx * (w / 2 - 3), -0.2, -0.5));
  }

  /* Drum fill: a B2 sub with an M2 wedge stood on its end on top, its sloped
   * face turned to the drummer (Mike, 2 Jan 2027). */
  S.define('drumfill-b2m2', {
    build(g, o, w, h, d) {
      const bw = mm(1160), bh = mm(580), bd = mm(920), total = mm(1046);
      const root = new T.Group();
      root.scale.setScalar(w / bw);
      g.add(root);
      const base = new T.Group();
      base.position.z = total / 2 - bd / 2; // the wheels sit behind the cabinet
      root.add(base);
      b2sub(base, bw, bh, bd);
      // the M2 as drawn for the floor, then stood on one end and turned so the
      // sloped grille looks straight out over the front of the sub
      const ww = mm(680), wh = mm(419), wd = mm(560), lip = wh * 0.2, crest = wd / 2 - wd * 0.14;
      const turn = new T.Group();
      turn.position.set(0, bh, 0);
      turn.rotation.y = -Math.atan2(-(crest + wd / 2), -(wh - lip));
      base.add(turn);
      const stood = new T.Group();
      stood.position.set(wh / 2, ww / 2 + 0.15, 0);
      stood.rotation.z = PI / 2;
      turn.add(stood);
      S.registry.wedge.build(stood, { twin: true }, ww, wh, wd);
    },
  });

  /* Drum fill: two ARCS II stood on end side by side. */
  S.define('drumfill-arcs', {
    build(g, o, w, h, d) {
      const root = new T.Group();
      root.scale.setScalar(w / mm(862));
      g.add(root);
      arcsPair(root, 0);
    },
  });

  // the moulded, lightly textured finish of the generic cabinets
  function mould() {
    return std(0x2d2e33, 0.56, 0.16, { key: 'spkMould', map: tex('tolex') });
  }
  // a trapezoid cabinet (narrower at the back), y bottom at 0, front face 1.1"
  // behind d / 2 ready for the grille
  function trapCab(g, w, h, d, mat) {
    const zf = d / 2 - 1.1, zb = -d / 2, hf = w / 2 - 0.35, hb = (w / 2) * 0.72 - 0.35;
    const sh = new T.Shape();
    // shape y is -z (the extrusion is turned upright below)
    sh.moveTo(-hf, -zf);
    sh.lineTo(hf, -zf);
    sh.lineTo(hf, -(zf - d * 0.22));
    sh.lineTo(hb, -(zb + 0.35));
    sh.lineTo(-hb, -(zb + 0.35));
    sh.lineTo(-hf, -(zf - d * 0.22));
    sh.lineTo(-hf, -zf);
    const geo = new T.ExtrudeGeometry(sh, { depth: h - 0.7, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 3 });
    geo.rotateX(-PI / 2);
    geo.translate(0, 0.35, 0);
    return add(g, geo, mat);
  }
  // a speaker stand: three legs braced to a collar, two-stage mast to the cabinet
  function tripod(g, top) {
    const m = MAT.satin(), grip = std(0x101011, 0.55, 0.2, { key: 'tripodGrip' });
    const R = 21, hub = Math.min(24, top * 0.5), low = Math.min(9, hub * 0.4);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + PI / 2, c = Math.cos(a), sn = Math.sin(a);
      rod(g, [c * R, 0.7, sn * R], [c * 1.1, hub, sn * 1.1], 0.62, m, 10);
      const k = 0.5, rk = R + (1.1 - R) * k, yk = 0.7 + (hub - 0.7) * k;
      rod(g, [c * rk, yk, sn * rk], [c * 1, low, sn * 1], 0.38, m, 8);
      cyl(g, 0.82, 0.98, 0.9, MAT.rubber(), c * R, 0, sn * R, 12);
    }
    cyl(g, 1.3, 1.3, 2.2, grip, 0, hub - 1.1, 0, 20);
    cyl(g, 1.15, 1.15, 1.8, grip, 0, low - 0.9, 0, 20);
    const mid = Math.max(hub + 4, top * 0.62);
    cyl(g, 0.82, 0.82, mid - low + 1, m, 0, low - 1, 0, 16);
    cyl(g, 1.05, 1.05, 1.8, grip, 0, mid - 0.9, 0, 18);
    rod(g, [1, mid, 0], [2.6, mid, 0], 0.32, grip, 8);
    cyl(g, 0.62, 0.62, top - mid + 0.4, MAT.chrome(), 0, mid, 0, 14);
  }
  // one two-way powered cabinet standing on y = 0: woofer below, horn above
  function twoWay(g, w, h, d, opts = {}) {
    trapCab(g, w, h, d, mould());
    const gw = w - 1.1, gh = h - 1.1;
    const r = Math.min(gw * 0.42, gh * 0.3);
    front(g, gw, gh, 0, h / 2, d / 2, [
      { cone: r, x: 0, y: -gh / 2 + r + gh * 0.07 },
      { horn: [gw * 0.62, Math.max(2, Math.min(gh * 0.22, gh - 2 * r - gh * 0.16))], x: 0, y: gh / 2 - gh * 0.17 },
    ], perfPro(gw, gh));
    plate0(g, Math.min(3, w * 0.17), 0, Math.max(1.4, gh * 0.05), d / 2 + 0.02);
    // recessed grips on the angled sides and one on top
    const zb = -d / 2, zs = d / 2 - 1.1 - d * 0.22, hf = w / 2, hb = (w / 2) * 0.72;
    const ang = Math.atan2(hf - hb, zs - zb), zc = (zs + zb) / 2, xc = (hf + hb) / 2;
    [-1, 1].forEach((sx) => {
      const grip = new T.Group();
      grip.position.set(sx * (xc + 0.02), h * 0.62, zc);
      grip.rotation.y = sx * ang;
      g.add(grip);
      box(grip, 0.3, 1.9, Math.min(5, d * 0.34), std(0x070707, 0.8, 0, { key: 'gripCup' }), 0, 0, 0);
      box(grip, 0.3, 0.5, Math.min(4, d * 0.28), MAT.satin(), sx * 0.1, 0.45, 0);
    });
    box(g, w * 0.32, 0.14, 1.7, std(0x070707, 0.8, 0, { key: 'gripCup' }), 0, h + 0.02, -d * 0.12);
    box(g, w * 0.26, 0.3, 0.55, MAT.satin(), 0, h + 0.12, -d * 0.12);
    if (opts.panel !== false) ampPanel(g, Math.min(w * 0.55, 8), Math.min(h * 0.45, 11), Math.max(h * 0.32, 5), -d / 2 - 0.02);
  }

  // Two-way box on a stand or on the floor (generic tops and side fills).
  S.define('speaker', {
    build(g, o, w, h, d) {
      const pole = o.pole ? Math.max(0, h - o.boxH) : 0;
      const bw = Math.min(w, o.boxW || w), bd = Math.min(d, o.boxD || d);
      if (pole) {
        tripod(g, pole);
        const bg = new T.Group();
        bg.position.y = pole;
        g.add(bg);
        twoWay(bg, bw, h - pole, bd);
        cyl(bg, 1.1, 1.1, 1.2, MAT.satin(), 0, -1.1, 0, 14);
        return;
      }
      // a tall one is a side fill: a top standing on its own bass cabinet
      if (h >= 48) {
        const sh = Math.round(h * 0.4);
        sub(g, 'gen', w, sh, d, 0, w > 26 ? 2 : 1);
        const top = new T.Group();
        top.position.y = sh + 0.2;
        g.add(top);
        twoWay(top, Math.min(w, 22), h - sh - 0.2, Math.min(d, 18));
        return;
      }
      twoWay(g, bw, h, bd);
    },
  });

  // Column PA: a bass module carrying a slim column of small drivers, or a
  // two-way top on a pole above a sub
  S.define('columnpa', {
    build(g, o, w, h, d) {
      const skin = o.white ? std(0xe6e6e3, 0.45, 0.05, { key: 'colpaW' }) : mould();
      const sh = Math.min(24, h * 0.3);
      sub(g, 'gen', w, sh, d, 0, 1);
      if (o.pole) {
        const tw = Math.min(w * 0.7, 16), td = Math.min(d * 0.6, 14), th = Math.min(26, h * 0.32);
        cyl(g, 0.72, 0.72, h - th - sh, MAT.satin(), 0, sh, -0.5, 14);
        cyl(g, 1.05, 1.05, 2, std(0x101011, 0.55, 0.2, { key: 'tripodGrip' }), 0, sh + (h - th - sh) * 0.55, -0.5, 16);
        const top = new T.Group();
        top.position.set(0, h - th, -0.5);
        g.add(top);
        twoWay(top, tw, th, td);
        return;
      }
      const cw = Math.max(3.6, Math.min(w * 0.36, 5.2)), cd = Math.max(3.6, Math.min(d * 0.34, 5));
      const z = -d * 0.08;
      const mid = sh + (h - sh) * 0.4;
      // a plain lower spacer, then the driver column
      rbox(g, cw * 0.8, mid - sh, cd * 0.8, 0.6, skin, 0, (sh + mid) / 2, z);
      const top = h - mid;
      rbox(g, cw, top, cd - 1.1, 0.5, skin, 0, mid + top / 2, z - 0.55);
      const n = Math.max(2, Math.floor((top - 2) / (cw * 0.86)));
      const parts = [];
      for (let i = 0; i < n; i++) parts.push({ cone: cw * 0.34, x: 0, y: -(top - 1) / 2 + ((top - 1) / n) * (i + 0.5) });
      front(g, cw - 0.6, top - 1, 0, mid + top / 2, z + cd / 2, parts, perfPro(cw - 0.6, top - 1));
    },
  });

  /* ---------------------------------------------------------- desks */

  /*
   * DiGiCo-style desks. Each fader bank (12 channel strips) sits under its own
   * touch screen; every strip has a 100 mm motor fader, a small colour TFT,
   * select/solo/mute keys and two encoders with LED rings. A padded wrist rest
   * runs along the front. Screens lean back at the rear of the worksurface.
   */
  const DESK = {
    // banks: fader strips per bank, each with a screen of [width, height] inches above it
    sd12: { banks: [12, 12], master: 2, screen: [12, 9], screens: 2, lip: 0.2, back: 0.34, body: 0x1b1c1f, surf: '#34373c', accent: 0x2f7bff },
    q338: { banks: [12, 12, 12], master: 2, screen: [14.6, 9.1], screens: 3, lip: 0.18, back: 0.3, body: 0x141416, surf: '#2c2e33', accent: 0x7a5cff, floating: true },
    q852: { banks: [12, 12, 12], master: 4, small: 12, screen: [18.6, 10.5], screens: 3, lip: 0.16, back: 0.28, body: 0x121214, surf: '#2a2c31', accent: 0x7a5cff, floating: true, meter: true },
  };
  const TFT = ['#2f6fd6', '#2fb46b', '#e0a32f', '#d0453a', '#8e5ad6', '#1fb0a8', '#d66fb0', '#6fa0d6'];

  // Paint one bank of strips (or the master section). Canvas top = back of the desk.
  function bankPicture(c, cw, ch, n, seed, surf) {
    const r = S.util.rng(seed);
    c.fillStyle = surf;
    c.fillRect(0, 0, cw, ch);
    const sw = cw / n;
    for (let i = 0; i < n; i++) {
      const x0 = i * sw, cx = x0 + sw / 2;
      // strip separators
      c.fillStyle = 'rgba(0,0,0,0.35)';
      c.fillRect(x0, 0, 1, ch);
      // encoder area (rings drawn as LED arcs)
      [0.1, 0.24].forEach((y) => {
        c.strokeStyle = '#11161d';
        c.lineWidth = sw * 0.08;
        c.beginPath();
        c.arc(cx, ch * y, sw * 0.32, PI * 0.75, PI * 2.25);
        c.stroke();
        c.strokeStyle = '#47a8ff';
        c.beginPath();
        c.arc(cx, ch * y, sw * 0.32, PI * 0.75, PI * (0.75 + 0.3 + r() * 1.2));
        c.stroke();
      });
      // small colour TFT with a channel name bar
      const col = TFT[Math.floor(r() * TFT.length)];
      c.fillStyle = '#05070a';
      c.fillRect(x0 + sw * 0.1, ch * 0.34, sw * 0.8, ch * 0.1);
      c.fillStyle = col;
      c.fillRect(x0 + sw * 0.13, ch * 0.35, sw * 0.74, ch * 0.03);
      c.fillStyle = 'rgba(220,230,255,0.75)';
      c.fillRect(x0 + sw * 0.2, ch * 0.4, sw * 0.6, ch * 0.012);
      // keys: select (lit in the channel colour), solo, mute
      [[0.47, col], [0.52, r() < 0.15 ? '#f2c230' : '#4a4d53'], [0.57, r() < 0.2 ? '#e0392b' : '#4a4d53']].forEach(([y, k]) => {
        c.fillStyle = k;
        c.fillRect(x0 + sw * 0.18, ch * y, sw * 0.64, ch * 0.035);
      });
      // fader slot, scale and meter
      c.fillStyle = '#050506';
      c.fillRect(cx - sw * 0.05, ch * 0.63, sw * 0.1, ch * 0.33);
      c.fillStyle = 'rgba(255,255,255,0.35)';
      for (let t = 0; t <= 8; t++) c.fillRect(x0 + sw * 0.16, ch * (0.64 + t * 0.039), sw * 0.14, 1);
      const lv = 0.2 + r() * 0.7;
      for (let t = 0; t < 14; t++) {
        c.fillStyle = t / 14 < lv ? (t > 11 ? '#ff4d3a' : t > 9 ? '#ffd23a' : '#3ad46a') : '#1a2420';
        c.fillRect(x0 + sw * 0.76, ch * (0.95 - t * 0.023), sw * 0.09, ch * 0.016);
      }
    }
  }
  // A touch screen showing a mixer channel view.
  function screenPicture(c, cw, ch, seed) {
    const r = S.util.rng(seed);
    c.fillStyle = '#0a0d13';
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = '#1b2433';
    c.fillRect(0, 0, cw, ch * 0.07);
    const n = 12, sw = cw / n;
    for (let i = 0; i < n; i++) {
      const x = i * sw + 2, w = sw - 4;
      const col = TFT[Math.floor(r() * TFT.length)];
      c.fillStyle = col;
      c.fillRect(x, ch * 0.09, w, ch * 0.05);
      // EQ curve box
      c.fillStyle = '#101824';
      c.fillRect(x, ch * 0.16, w, ch * 0.16);
      c.strokeStyle = '#5fc1ff';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let k = 0; k <= 10; k++) c.lineTo(x + (k * w) / 10, ch * (0.24 + Math.sin(k * 0.8 + i) * 0.03 * r()));
      c.stroke();
      // dynamics and routing blocks
      c.fillStyle = '#141d2b';
      c.fillRect(x, ch * 0.34, w, ch * 0.12);
      c.fillStyle = r() < 0.5 ? '#2fb46b' : '#3a4a5c';
      c.fillRect(x + 2, ch * 0.36, w * 0.4, ch * 0.03);
      // aux sends as small knobs
      for (let k = 0; k < 4; k++) {
        c.strokeStyle = '#47a8ff';
        c.beginPath();
        c.arc(x + w / 2, ch * (0.53 + k * 0.08), Math.min(w * 0.28, ch * 0.03), PI * 0.75, PI * (0.8 + r() * 1.4));
        c.stroke();
      }
      // fader and meter
      c.fillStyle = '#202a38';
      c.fillRect(x + w * 0.2, ch * 0.84, w * 0.15, ch * 0.14);
      const lv = 0.3 + r() * 0.6;
      const g = c.createLinearGradient(0, ch, 0, ch * 0.82);
      g.addColorStop(0, '#29d65a');
      g.addColorStop(0.7, '#e6d23a');
      g.addColorStop(1, '#e64a3a');
      c.fillStyle = g;
      c.fillRect(x + w * 0.6, ch * 0.98 - ch * 0.14 * lv, w * 0.2, ch * 0.14 * lv);
    }
  }

  S.define('digico', {
    build(g, o, w, h, d) {
      const sp = DESK[o.desk || 'sd12'];
      let y0 = 0;
      if (o.table) {
        // plain production table: black top on four legs
        const th = o.table;
        boxB(g, w + 6, 1.4, d + 4, std(0x161616, 0.7, 0, { key: 'tableTop' }), 0, th - 1.4, 0);
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.9, 0.9, th - 1.4, MAT.satin(), sx * (w / 2), 0, sz * (d / 2 - 1), 10)));
        boxB(g, w, 1.2, 1, MAT.satin(), 0, 6, -d / 2 + 1);
        y0 = th;
      }
      const H = h - y0;
      const body = std(sp.body, 0.5, 0.3, { key: 'desk' + sp.body });
      const cheek = std(0x0c0c0d, 0.45, 0.4, { key: 'deskCheek' });
      const lip = H * sp.lip, back = H * sp.back;
      const zf = d / 2, surfD = d * 0.62, zb = zf - surfD;
      const raise = sp.floating ? 2.2 : 0;
      // chassis, lifted on a recessed plinth on the "floating" models
      if (raise) {
        boxB(g, w - 8, raise, d - 8, std(0x050505, 0.8), 0, y0, -1);
        box(g, w - 8.4, 0.3, 0.2, std(sp.accent, 0.3, 0, { emissive: sp.accent, emissiveIntensity: 1.2, key: 'glow' + sp.accent }), 0, y0 + raise * 0.5, d / 2 - 5);
      }
      const cw = w - 3.2; // between the end cheeks
      const prof = profileX(g, [[zf, 0], [zf, lip], [zb, back], [-d / 2, back + 1], [-d / 2, 0]], cw, body, 0.3);
      prof.position.y = y0 + raise;
      // end cheeks, a little taller than the surface
      [-1, 1].forEach((sx) => {
        const ch = profileX(g, [[zf + 0.3, 0], [zf + 0.3, lip + 0.9], [zb, back + 1.1], [-d / 2, back + 2], [-d / 2, 0]], 1.6, cheek, 0.4);
        ch.position.set(sx * (w / 2 - 0.8), y0 + raise, 0);
      });
      // worksurface group: local x across, local -z up the slope, local +y out of the surface
      const slope = Math.atan2(back - lip, surfD);
      const L = Math.hypot(back - lip, surfD);
      const surf = new T.Group();
      surf.position.set(0, y0 + raise + lip, zf);
      surf.rotation.x = slope;
      g.add(surf);
      // padded wrist rest along the front
      const rest = add(surf, new T.CylinderGeometry(1.1, 1.1, cw - 0.4, 16), std(0x0e0e0f, 0.9, 0, { key: 'rest' }), 0, 0.3, -1.4);
      rest.rotation.z = PI / 2;
      rest.scale.set(1, 1, 1.4);
      // banks and master section across the width
      const total = sp.banks.reduce((a, b) => a + b, 0) + sp.master;
      const gap = 1.4;
      const sw = (cw - 1.6 - gap * sp.banks.length) / total;
      const v0 = 3.2, vL = L - v0 - 0.4; // painted area along the slope
      const capMat = std(0xcfd2d6, 0.35, 0.4, { key: 'faderCap2' });
      const knobMat = std(0x101010, 0.4, 0.2, { key: 'knob2' });
      const lvl = S.util.rng(5);
      let x = -cw / 2 + 0.8;
      const sections = sp.banks.map((n) => ({ n, screen: true })).concat([{ n: sp.master, screen: false }]);
      sections.forEach((sec, si) => {
        const bw = sec.n * sw;
        const cx = x + bw / 2;
        const pic = paintedPlate(surf, bw, vL, `bank|${o.desk || 'sd12'}|${si}|${sec.n}`, 34, (c, cwp, chp) => bankPicture(c, cwp, chp, sec.n, 21 + si * 5, sp.surf), cx, 0.02, -(v0 + vL / 2), { rough: 0.55, metal: 0.25 });
        for (let i = 0; i < sec.n; i++) {
          const sx = x + sw * (i + 0.5);
          // fader cap somewhere along its travel (canvas 0.63..0.96 from the back)
          const t = 0.66 + lvl() * 0.27;
          const fv = v0 + vL * (1 - t);
          box(surf, sw * 0.5, 0.75, 0.8, capMat, sx - sw * 0.03, 0.4, -fv);
          // encoders
          [0.1, 0.24].forEach((ty) => cyl(surf, sw * 0.17, sw * 0.19, 0.7, knobMat, sx, 0, -(v0 + vL * (1 - ty)), 14));
        }
        // screen over this bank, leaning back at the rear of the surface
        if (sec.screen) {
          const [scw, sch] = sp.screen;
          const sW = Math.min(scw, bw - 0.6), sH = (sch * sW) / scw;
          const scr = new T.Group();
          scr.position.set(cx, y0 + raise + back + 0.6, zb - 0.8);
          scr.rotation.x = -0.32;
          g.add(scr);
          boxB(scr, sW + 1.2, sH + 1.6, 1.1, std(0x0b0b0c, 0.4, 0.3, { key: 'bezel' }), 0, 0, 0);
          paintedFace(scr, sW, sH, `scr|${o.desk || 'sd12'}|${si}`, 40, (c, cwp, chp) => screenPicture(c, cwp, chp, 31 + si), 0, 0.9 + sH / 2, 0.57, { glow: 0.9, rough: 0.12 });
          // stand behind the screen
          boxB(g, sW * 0.4, 1.4, 3, body, cx, y0 + raise + back, zb - 2.2);
        }
        x += bw + (si < sp.banks.length ? gap : 0);
      });
      // meterbridge along the back on the big desk
      if (sp.meter) {
        const mb = new T.Group();
        mb.position.set(0, y0 + raise + back + 1, -d / 2 + 1.2);
        g.add(mb);
        boxB(mb, cw - 2, 2.6, 1.4, std(0x0b0b0c, 0.4, 0.3, { key: 'bezel' }), 0, 0, 0);
        paintedFace(mb, cw - 3, 1.9, 'meterbridge2', 24, (c, cwp, chp) => {
          c.fillStyle = '#05070a';
          c.fillRect(0, 0, cwp, chp);
          const r = S.util.rng(77);
          const n = 48;
          for (let i = 0; i < n; i++) {
            const lv = 0.2 + r() * 0.7;
            const xx = (i * cwp) / n + 2;
            c.fillStyle = TFT[i % TFT.length];
            c.fillRect(xx, 1, cwp / n - 4, chp * 0.12);
            c.fillStyle = '#1f2a1f';
            c.fillRect(xx + 2, chp * 0.2, cwp / n - 8, chp * 0.75);
            c.fillStyle = lv > 0.8 ? '#e64a3a' : '#29d65a';
            c.fillRect(xx + 2, chp * 0.95 - chp * 0.75 * lv, cwp / n - 8, chp * 0.75 * lv);
          }
        }, 0, 1.3, 0.72, { glow: 0.9 });
      }
      // accent light along the front edge
      box(g, cw - 2, 0.2, 0.1, std(sp.accent, 0.3, 0, { emissive: sp.accent, emissiveIntensity: 1, key: 'glow' + sp.accent }), 0, y0 + raise + lip * 0.35, zf + 0.06);
    },
  });
})();
