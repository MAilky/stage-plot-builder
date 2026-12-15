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
  const { mm, std, MAT, tex, add, box, boxB, cyl, rod, profileX, plane, paintedPlate, paintedFace, canvasTex, M } = S.util;
  const PI = Math.PI;

  const perf = () => M('perfGrille', () => new T.MeshStandardMaterial({ map: tex('perf'), roughness: 0.6, metalness: 0.5 }));
  const paint = (c) => std(c, 0.85, 0.05, { key: 'paint' + c, map: tex('tolex') });

  /* wedges: the sloped face points upstage (-z) at the performer */
  S.define('wedge', {
    faceBack: true,
    build(g, o, w, h, d) {
      const body = paint(o.color || 0x262626);
      const lip = h * (o.lip ?? 0.2);
      const crest = d / 2 - d * (o.crest ?? 0.14);
      const pts = [[d / 2, 0], [d / 2, h * 0.9], [crest, h], [-d / 2, lip], [-d / 2, 0]];
      profileX(g, pts, w, body, 0.6);
      // grille on the sloped face
      const len = Math.hypot(crest + d / 2, h - lip);
      const ang = Math.atan2(h - lip, crest + d / 2);
      const face = new T.Group();
      face.position.set(0, (h + lip) / 2, (crest - d / 2) / 2);
      face.rotation.x = PI / 2 - ang;
      g.add(face);
      const gp = add(face, new T.PlaneGeometry(w - 1.6, len - 1.6), perf(), 0, 0, 0.08);
      gp.rotation.y = PI; // face -z side (upstage)
      gp.position.z = -0.08;
      const frame = std(0x151515, 0.5, 0.4, { key: 'grilleFrame' });
      [-1, 1].forEach((s) => {
        box(face, w - 1.4, 0.5, 0.4, frame, 0, s * (len / 2 - 0.8), -0.15);
        box(face, 0.5, len - 1.4, 0.4, frame, s * (w / 2 - 0.8), 0, -0.15);
      });
      // recessed side handles
      [-1, 1].forEach((sx) => box(g, 0.3, 1.6, 5, std(0x0a0a0a, 0.7), sx * (w / 2 + 0.02), h * 0.45, d * 0.12));
      // connector plate on the back
      box(g, 4, 3, 0.2, std(0x333333, 0.4, 0.6), 0, h * 0.45, d / 2 + 0.1);
    },
  });

  /* line array element, side profile slightly trapezoid (front taller) */
  function element(g, kind, w, H, D) {
    const c = kind === 'kara' ? 0x3d3632 : 0x2a2a2b;
    const body = paint(c);
    const back = H * 0.72;
    profileX(g, [[D / 2, 0], [D / 2, H], [-D / 2, H - (H - back) / 2], [-D / 2, (H - back) / 2]], w, body, 0.3);
    plane(g, w - 1.2, H - 0.9, perf(), 0, H / 2, D / 2 + 0.05);
    // rigging plates at the four corners of the sides
    const steel = std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' });
    [-1, 1].forEach((sx) => {
      box(g, 0.5, H * 0.9, 3, steel, sx * (w / 2 + 0.2), H / 2, D / 2 - 2);
      box(g, 0.5, back * 0.9, 3, steel, sx * (w / 2 + 0.2), H / 2, -D / 2 + 2.5);
      box(g, 0.25, 1.2, D * 0.4, std(0x0e0e0e, 0.7), sx * (w / 2 + 0.05), H * 0.55, 0);
    });
    if (kind === 'kara') {
      // the DOSC slot down the middle shows faintly behind the grille
      box(g, w * 0.12, H - 2, 0.1, std(0x080808, 0.9), 0, H / 2, D / 2 + 0.02);
    }
  }
  function sub(g, kind, w, H, D, y = 0) {
    const sg = new T.Group();
    sg.position.y = y;
    g.add(sg);
    const c = kind === 'ks28' ? 0x3d3632 : 0x2a2a2b;
    boxB(sg, w, H, D, paint(c), 0, 0, 0);
    plane(sg, w - 1.4, H - 1.4, perf(), 0, H / 2, D / 2 + 0.05);
    [-1, 1].forEach((sx) => box(sg, 0.3, 2, 8, std(0x0a0a0a, 0.7), sx * (w / 2 + 0.05), H * 0.6, 0));
    if (kind === 'ks28') [-1, 1].forEach((sx) => box(sg, 0.6, H - 4, 3, std(0x1a1a1a, 0.4, 0.8), sx * (w / 2 + 0.2), H / 2, D / 2 - 2));
  }
  const ELEM = { kara: [mm(733), mm(252), mm(500)], j8: [mm(1100), mm(360), mm(570)] };
  const SUB = { ks28: [mm(1342), mm(550), mm(700)], jsub: [mm(1100), mm(540), mm(1062)] };

  S.define('linearray', {
    build(g, o, w, h, d) {
      const kind = o.box || 'kara';
      const [ew, eh, ed] = ELEM[kind];
      const n = o.n || 8;
      const subW = o.flown ? 0 : SUB[o.sub || (kind === 'kara' ? 'ks28' : 'jsub')][0];
      const s = w / Math.max(ew, subW); // allow resizing
      const root = new T.Group();
      root.scale.setScalar(s);
      g.add(root);
      const splay = o.splay || [0, 0, 1, 1, 2, 3, 5, 7.5, 10, 10, 10, 10, 10, 10, 10, 10];
      if (o.flown) {
        // hang from a bumper; h is the height of the bumper
        const top = h / s;
        const steel = std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' });
        boxB(root, ew + 2, 2.4, ed + 2, steel, 0, top, 0);
        [-1, 1].forEach((sx) => rod(root, [sx * ew * 0.3, top + 2.4, 0], [sx * ew * 0.3, top + 90, 0], 0.25, steel, 6));
        let pivot = new T.Group();
        pivot.position.set(0, top, ed / 2);
        root.add(pivot);
        let tilt = -(o.tilt || 2) * (PI / 180);
        for (let i = 0; i < n; i++) {
          tilt += ((splay[i] || 10) * PI) / 180 * (i ? 1 : 0);
          const p = new T.Group();
          p.rotation.x = i ? ((splay[i] || 10) * PI) / 180 : -(o.tilt || 2) * (PI / 180);
          pivot.add(p);
          const e = new T.Group();
          e.position.set(0, -eh, -ed / 2);
          p.add(e);
          element(e, kind, ew, eh, ed);
          const next = new T.Group();
          next.position.set(0, -eh, 0);
          p.add(next);
          pivot = next;
        }
        return;
      }
      // ground stack on subs, elements angled up toward the audience
      let y = 0;
      const subKind = o.sub || (kind === 'kara' ? 'ks28' : 'jsub');
      const [sw, sh, sd] = SUB[subKind];
      for (let i = 0; i < (o.subs ?? 1); i++) {
        sub(root, subKind, Math.max(sw, ew), sh, sd, y);
        y += sh;
      }
      boxB(root, ew + 1, 1.2, ed + 1, std(0x1a1a1a, 0.4, 0.8, { key: 'rigSteel' }), 0, y, 0);
      y += 1.2;
      let pivot = new T.Group();
      pivot.position.set(0, y, ed / 2);
      root.add(pivot);
      for (let i = 0; i < n; i++) {
        const p = new T.Group();
        p.rotation.x = -((i ? Math.min(splay[i] || 2, 3) : 0) * PI) / 180;
        pivot.add(p);
        const e = new T.Group();
        e.position.set(0, 0, -ed / 2);
        p.add(e);
        element(e, kind, ew, eh, ed);
        const next = new T.Group();
        next.position.set(0, eh, 0);
        p.add(next);
        pivot = next;
      }
    },
  });
  S.define('sub', { build: (g, o, w, h, d) => sub(g, o.kind || 'ks28', w, h, d) });

  // Two-way box on a pole or on the floor (generic tops and side fills).
  S.define('speaker', {
    build(g, o, w, h, d) {
      const pole = o.pole ? Math.max(0, h - o.boxH) : 0;
      const bh = h - pole;
      if (pole) {
        const m = MAT.satin();
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * PI * 2 + PI / 2;
          rod(g, [Math.cos(a) * 20, 0.4, Math.sin(a) * 20], [0, 22, 0], 0.5, m);
        }
        cyl(g, 0.7, 0.7, pole, m, 0, 0, 0, 12);
      }
      const bg = new T.Group();
      bg.position.y = pole;
      g.add(bg);
      const bw = Math.min(w, o.boxW || w), bd = Math.min(d, o.boxD || d);
      boxB(bg, bw, bh, bd, paint(0x232323), 0, 0, 0);
      plane(bg, bw - 1, bh - 1, perf(), 0, bh / 2, bd / 2 + 0.05);
    },
  });

  /* ---------------------------------------------------------- desks */

  const DESK = {
    sd12: { banks: [12, 12, 2], screens: 2, screen: 15, meter: false, color: '#3a3e44', body: 0x2a2c30, accent: 0x3a7bd5 },
    q338: { banks: [12, 12, 12, 2], screens: 3, screen: 17, meter: false, color: '#34363b', body: 0x222326, accent: 0x6a4cff },
    q852: { banks: [12, 12, 12, 4], small: 12, screens: 3, screen: 21.3, meter: true, color: '#303236', body: 0x1e1f22, accent: 0x6a4cff },
  };

  function surfacePicture(c, cw, ch, sp) {
    c.fillStyle = sp.color;
    c.fillRect(0, 0, cw, ch);
    const total = sp.banks.reduce((a, b) => a + b, 0);
    const gaps = sp.banks.length - 1;
    const sw = cw / (total + gaps * 1.2 + 1);
    let x = sw * 0.5;
    const r = S.util.rng(17);
    sp.banks.forEach((n, bi) => {
      for (let i = 0; i < n; i++) {
        const cx = x + sw / 2;
        // small colour TFT per channel
        c.fillStyle = ['#2f6fd6', '#2fb46b', '#d6a02f', '#c0392b', '#8e44ad', '#16a085'][Math.floor(r() * 6)];
        c.fillRect(cx - sw * 0.38, ch * 0.06, sw * 0.76, ch * 0.08);
        c.fillStyle = 'rgba(0,0,0,0.5)';
        c.fillRect(cx - sw * 0.3, ch * 0.09, sw * 0.6, ch * 0.02);
        // knobs
        for (let k = 0; k < 2; k++) {
          c.fillStyle = '#0c0c0d';
          c.beginPath();
          c.arc(cx, ch * (0.2 + k * 0.08), sw * 0.26, 0, PI * 2);
          c.fill();
          c.strokeStyle = '#4aa3ff';
          c.lineWidth = 1.2;
          c.beginPath();
          c.arc(cx, ch * (0.2 + k * 0.08), sw * 0.33, PI * 0.75, PI * (0.75 + r() * 1.5));
          c.stroke();
        }
        // buttons
        for (let b = 0; b < 3; b++) {
          c.fillStyle = b === 0 && r() < 0.3 ? '#e74c3c' : b === 1 && r() < 0.3 ? '#f1c40f' : '#4a4d52';
          c.fillRect(cx - sw * 0.32, ch * (0.37 + b * 0.05), sw * 0.64, ch * 0.035);
        }
        // fader slot and scale
        c.fillStyle = '#060607';
        c.fillRect(cx - 2.5, ch * 0.55, 5, ch * 0.38);
        c.fillStyle = 'rgba(255,255,255,0.25)';
        for (let t = 0; t < 8; t++) c.fillRect(cx - sw * 0.3, ch * (0.56 + t * 0.047), sw * 0.12, 1);
        // meter LEDs
        const lvl = r();
        for (let t = 0; t < 10; t++) {
          c.fillStyle = t / 10 < lvl ? (t > 7 ? '#ff4d3a' : t > 5 ? '#ffd23a' : '#3aff6a') : '#1a2a1a';
          c.fillRect(cx + sw * 0.25, ch * (0.9 - t * 0.035), 2, ch * 0.025);
        }
        x += sw;
      }
      x += sw * 1.2;
      if (bi < gaps) {
        c.fillStyle = 'rgba(255,255,255,0.08)';
        c.fillRect(x - sw * 0.9, ch * 0.04, 1, ch * 0.92);
      }
    });
  }
  function screenPicture(c, cw, ch, seed) {
    c.fillStyle = '#06080c';
    c.fillRect(0, 0, cw, ch);
    const r = S.util.rng(seed);
    const n = 12;
    for (let i = 0; i < n; i++) {
      const x = 4 + (i * (cw - 8)) / n, w = (cw - 8) / n - 3;
      c.fillStyle = ['#1f3a6a', '#1f5a3a', '#5a4a1f', '#4a1f5a'][i % 4];
      c.fillRect(x, 6, w, ch * 0.12);
      c.fillStyle = '#10141c';
      c.fillRect(x, ch * 0.2, w, ch * 0.72);
      const lv = 0.3 + r() * 0.6;
      const grad = c.createLinearGradient(0, ch * 0.92, 0, ch * 0.2);
      grad.addColorStop(0, '#29d65a');
      grad.addColorStop(0.7, '#e6d23a');
      grad.addColorStop(1, '#e64a3a');
      c.fillStyle = grad;
      c.fillRect(x + w * 0.65, ch * 0.92 - ch * 0.72 * lv, w * 0.25, ch * 0.72 * lv);
      c.strokeStyle = '#3a8ad6';
      c.beginPath();
      c.moveTo(x + 2, ch * 0.7);
      for (let k = 0; k < 6; k++) c.lineTo(x + 2 + (k * w * 0.55) / 5, ch * (0.5 + r() * 0.3));
      c.stroke();
    }
  }

  S.define('digico', {
    build(g, o, w, h, d) {
      const sp = DESK[o.desk || 'sd12'];
      let y0 = 0, D = d;
      if (o.table) {
        // a black-draped table under the desk
        const th = o.table;
        const cloth = std(0x121212, 1, 0, { key: 'drape' });
        boxB(g, w + 4, th, d + 2, cloth, 0, 0, 0);
        y0 = th;
      }
      const H = h - y0;
      const body = std(sp.body, 0.45, 0.35, { key: 'desk' + sp.body });
      // side profile: low front lip, sloped worksurface, screen pod at the back
      const lip = H * 0.18, back = H * 0.42, surfD = D * 0.68;
      const zf = D / 2, zb = zf - surfD;
      const prof = profileX(g, [[zf, 0], [zf, lip], [zb, back], [-D / 2, back], [-D / 2, 0]], w, body, 0.4);
      prof.position.y = y0;
      // worksurface picture on the slope
      const slope = Math.atan2(back - lip, surfD);
      const sl = Math.hypot(back - lip, surfD);
      const surf = paintedPlate(g, w - 2, sl - 1, 'desk|' + (o.desk || 'sd12'), 14, (c, cw, ch) => surfacePicture(c, cw, ch, sp), 0, y0 + (lip + back) / 2 + 0.05, (zf + zb) / 2, { rough: 0.5, metal: 0.3 });
      surf.rotation.x = -PI / 2 + slope;
      // fader caps standing up from the surface
      const total = sp.banks.reduce((a, b) => a + b, 0) + (sp.banks.length - 1) * 1.2 + 1;
      const sw = (w - 2) / total;
      let x = -(w - 2) / 2 + sw * 0.5;
      const capMat = std(0xd8d8d8, 0.5, 0.1, { key: 'faderCap' });
      const lvl = S.util.rng(3);
      sp.banks.forEach((n) => {
        for (let i = 0; i < n; i++) {
          const t = 0.55 + lvl() * 0.38; // fader position down the strip (0 = back)
          const along = sl - 1 - (sl - 1) * t; // from the front edge
          const fz = zf - 0.5 - along * Math.cos(slope);
          const fy = y0 + lip + along * Math.sin(slope);
          const cap = box(g, sw * 0.55, 0.7, 0.9, capMat, x + sw / 2, fy + 0.4, fz);
          cap.rotation.x = slope;
          x += sw;
        }
        x += sw * 1.2;
      });
      // accent light along the front edge
      box(g, w - 4, 0.25, 0.1, std(sp.accent, 0.3, 0, { emissive: sp.accent, emissiveIntensity: 0.9, key: 'accent' + sp.accent }), 0, y0 + lip * 0.5, zf + 0.42);
      // screens
      const sW = (sp.screen * 0.87), sH = sp.screen * 0.49;
      const gap = (w - sp.screens * sW) / (sp.screens + 1);
      const pod = H - back;
      for (let i = 0; i < sp.screens; i++) {
        const sx = -w / 2 + gap + sW / 2 + i * (sW + gap);
        const grp = new T.Group();
        grp.position.set(sx, y0 + back + pod * 0.08, -D / 2 + 3.2);
        grp.rotation.x = -0.28;
        g.add(grp);
        boxB(grp, sW + 1.4, Math.min(sH + 1.4, pod * 0.95), 1.4, body, 0, 0, 0);
        paintedFace(grp, sW, Math.min(sH, pod * 0.95 - 1.4), 'scr|' + i, 22, (c, cw, ch) => screenPicture(c, cw, ch, 11 + i), 0, Math.min(sH + 1.4, pod * 0.95) / 2, 0.72, { glow: 0.85, rough: 0.15 });
      }
      if (sp.meter) {
        // meterbridge strip in front of the screens
        boxB(g, w - 4, 1.8, 2, body, 0, y0 + back, zb - 1.2);
        paintedFace(g, w - 5, 1.4, 'meterbridge', 20, (c, cw, ch) => screenPicture(c, cw, ch, 99), 0, y0 + back + 0.9, zb - 0.18, { glow: 0.8 });
      }
    },
  });
})();
