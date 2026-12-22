/*
 * Guitar and bass amps and cabinets, at the makers' published sizes:
 *   Fender '65 Twin Reverb 25.75 × 20.5 × 10.5" (W × H × D), '68/'65 Deluxe Reverb 24.5 × 17.5 × 9.5"
 *   Vox AC30C2 702 × 556 × 265 mm
 *   Marshall 1960A/B 4×12 30 × 30.5 × 14", JCM800 2203 head 29.5 × 12.2 × 8.3"
 *   Ampeg SVT-810E 26 × 48 × 16"
 * Looks: blackface-style black tolex with silver-sparkle grille and front control strip;
 * AC30-style diamond grille with a top-mounted copper panel; Marshall-style
 * basket-weave grille, white piping, gold panel on the head; Ampeg-style
 * twin grilles, chrome corners and casters. No makers' logos: Mike's parody badges
 * (Darshalls, Sender, Bampeg, Fox) in generic lettering instead.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, box, boxB, cyl, rod, rbox, profileX, plane, paintedFace, M, badge } = S.util;
  // joke badge text (Mike's parody names), or none when o.badge === false
  const bt = (o, def) => (o.badge === false ? null : o.badge || def);
  const PI = Math.PI;

  const grille = (name, rep = 1) => M('grille|' + name, () => new T.MeshStandardMaterial({ map: tex(name), bumpMap: tex(name), bumpScale: 0.5, roughness: 0.9 }));
  const piping = (c = 0xe9e4d6) => std(c, 0.4, 0, { key: 'piping' + c });

  // a thin frame of piping round a rectangle on the front face (centre x, y, size w × h)
  function pipe(g, x, y, z, w, h, mat, r = 0.18) {
    box(g, w, r, r, mat, x, y + h / 2, z);
    box(g, w, r, r, mat, x, y - h / 2, z);
    box(g, r, h, r, mat, x - w / 2, y, z);
    box(g, r, h, r, mat, x + w / 2, y, z);
  }
  function knobRow(g, n, x0, x1, y, z, style) {
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1);
      if (style === 'fender') {
        const sk = cyl(g, 0.65, 0.65, 0.12, MAT.chrome(), x, 0, 0);
        sk.rotation.x = PI / 2;
        sk.position.set(x, y, z + 0.06);
        const k = cyl(g, 0.42, 0.5, 0.6, std(0x0b0b0b, 0.35), x, 0, 0);
        k.rotation.x = PI / 2;
        k.position.set(x, y, z + 0.4);
      } else if (style === 'chicken') {
        const k = cyl(g, 0.45, 0.55, 0.5, std(0xefe6cf, 0.4), x, 0, 0);
        k.position.set(x, y, z);
        box(g, 0.35, 0.3, 1.3, std(0xefe6cf, 0.4), x, y + 0.5, z - 0.2);
      } else {
        const k = cyl(g, 0.45, 0.5, 0.7, std(0x111111, 0.35), x, 0, 0);
        k.rotation.x = PI / 2;
        k.position.set(x, y, z + 0.35);
        const c = cyl(g, 0.2, 0.2, 0.05, std(0xc9a84a, 0.3, 0.8), x, 0, 0);
        c.rotation.x = PI / 2;
        c.position.set(x, y, z + 0.72);
      }
    }
  }
  function strapHandle(g, x, y, z, len = 9, ry = 0) {
    const h = new T.Group();
    h.position.set(x, y, z);
    h.rotation.y = ry;
    g.add(h);
    const leather = std(0x121212, 0.55);
    [-len / 2, len / 2].forEach((hx) => box(h, 1.4, 0.5, 1.6, MAT.chrome(), hx, 0.25, 0));
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(-len / 2, 0.5, 0), new T.Vector3(0, 1.8, 0), new T.Vector3(len / 2, 0.5, 0));
    const m = add(h, new T.TubeGeometry(curve, 16, 0.35, 6), leather);
    m.scale.z = 2.4;
  }
  function corners(g, w, h, d, mat, s = 1.6) {
    [-1, 1].forEach((sx) => [0, 1].forEach((top) => [-1, 1].forEach((sz) => {
      box(g, s, s, s, mat, sx * (w / 2 - s / 2 + 0.15), top ? h - s / 2 + 0.15 : s / 2 - 0.15, sz * (d / 2 - s / 2 + 0.15));
    })));
  }
  function sideHandles(g, w, h, d) {
    [-1, 1].forEach((sx) => {
      box(g, 0.3, 2.2, 6, std(0x0a0a0a, 0.6), sx * (w / 2 + 0.05), h * 0.62, 0);
      box(g, 0.25, 0.8, 4.6, MAT.chrome(), sx * (w / 2 + 0.2), h * 0.62, 0);
    });
  }
  function feet(g, w, d, inset = 2) {
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.8, 0.9, 0.5, MAT.rubber(), sx * (w / 2 - inset), 0, sz * (d / 2 - inset), 12)));
  }

  /* blackface-style combo: Twin Reverb / Deluxe Reverb */
  S.define('combo-blackface', {
    build(g, o, w, h, d) {
      const tol = MAT.tolex();
      const fh = 0.5; // feet
      const body = rbox(g, w, h - fh, d, 0.6, tol, 0, fh + (h - fh) / 2, 0);
      const panelH = Math.min(3.6, h * 0.18);
      const z = d / 2 + 0.02;
      // black control strip across the top of the front, silver trim line
      const py = h - 0.6 - panelH / 2;
      paintedFace(g, w - 1.8, panelH, 'fenderPanel' + (o.knobs || 12), 40, (c, cw, ch) => {
        c.fillStyle = '#0d0d0d';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#d9d9d9';
        c.fillRect(0, ch * 0.12, cw, 2);
        c.fillRect(0, ch * 0.88, cw, 2);
        c.font = `${ch * 0.11}px Helvetica, Arial`;
        c.fillStyle = '#cfcfcf';
        const n = o.knobs || 12;
        for (let i = 0; i < n; i++) c.fillRect(cw * 0.16 + (cw * 0.62 * i) / (n - 1) - 6, ch * 0.22, 12, 2);
      }, 0, py, z, { rough: 0.4 });
      knobRow(g, o.knobs || 12, -w * 0.33, w * 0.33, py, z, 'fender');
      // jewel light and switches
      const jw = add(g, new T.SphereGeometry(0.45, 14, 8), std(0xff2a1a, 0.2, 0, { emissive: 0x991100, key: 'jewel' }), w * 0.42, py, z + 0.2);
      jw.scale.z = 0.6;
      box(g, 0.4, 0.8, 0.5, MAT.chrome(), w * 0.38, py, z + 0.2);
      // inputs on the left
      [0.4, -0.4].forEach((dy) => cyl(g, 0.3, 0.3, 0.3, MAT.chrome(), 0, 0, 0).position.set(-w * 0.43, py + dy * panelH * 0.6, z + 0.1));
      // grille with silver piping
      const gh = h - fh - panelH - 2.2, gy = fh + 0.8 + gh / 2;
      plane(g, w - 1.8, gh, grille('grilleFender'), 0, gy, z);
      pipe(g, 0, gy, z + 0.05, w - 1.8, gh, std(0xd5d5d5, 0.3, 0.6, { key: 'silverPipe' }));
      if (bt(o, 'Sender')) badge(g, bt(o, 'Sender'), 'chrome', w * 0.34, w * 0.13, -w * 0.25, gy + gh / 2 - w * 0.095, z + 0.15);
      strapHandle(g, 0, h, 0, Math.min(10, w * 0.4));
      feet(g, w, d);
    },
  });

  /* AC30-style combo: diamond grille, copper panel on top at the back */
  S.define('combo-ac30', {
    build(g, o, w, h, d) {
      const tol = MAT.tolex();
      const fh = 0.5;
      rbox(g, w, h - fh, d, 0.8, tol, 0, fh + (h - fh) / 2, 0);
      const z = d / 2 + 0.02;
      const gh = h - fh - 3.2, gy = fh + 1.3 + gh / 2;
      plane(g, w - 2.4, gh, grille('grilleVox'), 0, gy, z);
      pipe(g, 0, gy, z + 0.05, w - 2.4, gh, piping(0xe8dcc0), 0.2);
      box(g, w - 2.4, 0.35, 0.2, std(0xb08a3a, 0.35, 0.7), 0, gy - gh / 2 + 0.6, z + 0.1);
      if (bt(o, 'FOX')) badge(g, bt(o, 'FOX'), 'block', w * 0.2, w * 0.075, 0, gy + gh / 2 - w * 0.07, z + 0.15);
      // recessed top panel near the back edge, tilted toward the player
      const ph = 3.6, pw = w - 4;
      const panel = new T.Group();
      panel.position.set(0, h - 0.2, -d / 2 + 2.8);
      panel.rotation.x = -PI / 2 + 0.35;
      g.add(panel);
      S.util.add(panel, new T.PlaneGeometry(pw, ph), std(0xb5703a, 0.35, 0.85, { key: 'copper' }));
      const n = o.knobs || 9;
      for (let i = 0; i < n; i++) {
        const x = -pw * 0.42 + (pw * 0.84 * i) / (n - 1);
        const k = cyl(panel, 0.45, 0.55, 0.6, std(0xefe6cf, 0.4), x, 0, 0);
        k.rotation.x = PI / 2;
        k.position.z = 0.3;
        const p = box(panel, 0.32, 1.3, 0.3, std(0xefe6cf, 0.4), x, 0.25, 0.55);
      }
      // black recess frame around it
      box(g, pw + 0.8, 0.3, ph * 0.5 + 1.2, std(0x090909, 0.6), 0, h - 0.1, -d / 2 + 2.8);
      strapHandle(g, 0, h, 1.8, 10);
      feet(g, w, d);
    },
  });

  /* Marshall-style 4×12: angled (A) or straight (B) */
  function cab412(g, o, w, h, d, y0 = 0) {
    const tol = MAT.tolex();
    const angled = o.angled !== false;
    const slant = angled ? Math.min(3.5, d * 0.25) : 0;
    const pts = [[d / 2, 0], [d / 2, h * 0.5], [d / 2 - slant, h], [-d / 2, h], [-d / 2, 0]];
    const m = profileX(g, pts, w, tol, 0.5);
    m.position.y = y0;
    const gm = grille('grilleBasket');
    const white = piping();
    const gw = w - 3;
    const z = d / 2 + 0.03;
    // lower grille
    const lh = h * 0.5 - 1.6;
    plane(g, gw, lh, gm, 0, y0 + 1.6 + lh / 2, z);
    // upper grille follows the slant
    const ulen = Math.hypot(slant, h * 0.5) - 1.6;
    const up = plane(g, gw, ulen, gm, 0, y0 + h * 0.5 + ulen / 2 * Math.cos(Math.atan2(slant, h * 0.5)), z - (slant * (ulen / 2)) / Math.hypot(slant, h * 0.5));
    up.rotation.x = -Math.atan2(slant, h * 0.5);
    // script badge across the upper grille, top left
    if (bt(o, 'Darshalls')) badge(up, bt(o, 'Darshalls'), 'script', gw * 0.42, gw * 0.15, -gw * 0.22, ulen / 2 - gw * 0.11, 0.12);
    // white piping round the whole front
    const tilt = Math.atan2(slant, h * 0.5);
    box(g, gw, 0.22, 0.22, white, 0, y0 + 1.6, z + 0.05);
    box(g, gw, 0.22, 0.22, white, 0, y0 + h - 1.4, z - slant + 0.1);
    [-gw / 2, gw / 2].forEach((x) => {
      box(g, 0.22, h * 0.5 - 1.6, 0.22, white, x, y0 + 1.6 + (h * 0.5 - 1.6) / 2, z + 0.05);
      const b = box(g, 0.22, ulen, 0.22, white, x, up.position.y, up.position.z + 0.05);
      b.rotation.x = -tilt;
    });
    // black plastic corners
    const cm = std(0x0b0b0b, 0.35);
    [-1, 1].forEach((sx) => {
      [[0, d / 2], [0, -d / 2], [h, -d / 2], [h, d / 2 - slant]].forEach(([y, zz]) => {
        const c = box(g, 2, 2, 2, cm, sx * (w / 2 - 0.8), y0 + (y ? y - 0.8 : 0.8), zz + (zz > 0 ? -0.8 : 0.8));
      });
    });
    sideHandles(g, w, h, d - slant);
    g.children.slice(-4).forEach((c) => (c.position.y += y0));
  }
  S.define('cab412', { build: (g, o, w, h, d) => cab412(g, o, w, h, d) });

  /* Marshall-style valve head */
  function head(g, o, w, h, d, y0 = 0) {
    const tol = MAT.tolex();
    const m = rbox(g, w, h, d, 0.5, tol, 0, y0 + h / 2, 0);
    const z = d / 2 + 0.02;
    const ph = h * 0.36;
    // brushed gold control panel along the bottom of the front
    paintedFace(g, w - 2, ph, 'goldPanel', 30, (c, cw, ch) => {
      const gr = c.createLinearGradient(0, 0, 0, ch);
      gr.addColorStop(0, '#d9b65c');
      gr.addColorStop(1, '#a8842e');
      c.fillStyle = gr;
      c.fillRect(0, 0, cw, ch);
      for (let y = 0; y < ch; y += 2) {
        c.fillStyle = `rgba(255,255,255,${(y * 13) % 7 / 60})`;
        c.fillRect(0, y, cw, 1);
      }
    }, 0, y0 + 0.9 + ph / 2, z, { metal: 0.8, rough: 0.35 });
    knobRow(g, o.knobs || 6, -w * 0.28, w * 0.18, y0 + 0.9 + ph / 2, z, 'marshall');
    [w * 0.3, w * 0.38].forEach((x) => box(g, 0.9, 1.4, 0.6, std(0x111111, 0.4), x, y0 + 0.9 + ph / 2, z + 0.3));
    box(g, 0.7, 0.7, 0.4, std(0xff3b1a, 0.3, 0, { emissive: 0x661100, key: 'lamp' }), w * 0.43, y0 + 0.9 + ph / 2, z + 0.2);
    // basket-weave cloth above, white piping between
    const gh = h - ph - 2.2;
    plane(g, w - 2, gh, grille('grilleBasket'), 0, y0 + 0.9 + ph + 0.4 + gh / 2, z);
    pipe(g, 0, y0 + 0.9 + ph + 0.4 + gh / 2, z + 0.05, w - 2, gh, piping());
    if (bt(o, 'Darshalls')) badge(g, bt(o, 'Darshalls'), 'script', w * 0.4, Math.min(gh * 0.9, w * 0.14), 0, y0 + 0.9 + ph + 0.4 + gh / 2, z + 0.12);
    strapHandle(g, 0, y0 + h, 0, 9);
    const cm = std(0x0b0b0b, 0.35);
    corners(g, w, h, d, cm, 1.6);
    g.children.slice(-8).forEach((c) => (c.position.y += y0));
  }
  S.define('marshall-head', { build: (g, o, w, h, d) => head(g, o, w, h, d) });

  // head on one or two 4×12s
  S.define('stack', {
    build(g, o, w, h, d) {
      const cabH = 30.5 * (o.full ? 1 : 1);
      const n = o.full ? 2 : 1;
      const headH = Math.max(8, h - cabH * n);
      const scale = h / (cabH * n + headH);
      const ch = cabH * scale, hh = headH * scale;
      // bottom cab straight (B), top cab angled (A)
      for (let i = 0; i < n; i++) {
        const sub = new T.Group();
        sub.position.y = i * ch;
        g.add(sub);
        cab412(sub, { angled: i === n - 1 }, w, ch, d);
      }
      const hg = new T.Group();
      hg.position.set(0, ch * n, -d / 2 + (d * 0.6) / 2 + 0.5);
      g.add(hg);
      head(hg, o, w * 0.98, hh, d * 0.6);
    },
  });

  /* Ampeg-style 8×10 fridge */
  S.define('cab810', {
    build(g, o, w, h, d) {
      const tol = MAT.tolex();
      rbox(g, w, h, d, 0.4, tol, 0, h / 2, 0);
      const z = d / 2 + 0.03;
      const gm = grille('grilleBlack');
      const silver = std(0xcfd2d6, 0.3, 0.8, { key: 'silverPipe2' });
      const gw = w - 2.4, gh = h / 2 - 2.6;
      [h * 0.25 + 0.4, h * 0.75 - 0.4].forEach((y) => {
        plane(g, gw, gh, gm, 0, y, z);
        pipe(g, 0, y, z + 0.05, gw, gh, silver, 0.25);
      });
      box(g, gw, 2.2, 0.3, std(0x0c0c0c, 0.5), 0, h / 2, z + 0.05);
      if (bt(o, 'Bampeg')) badge(g, bt(o, 'Bampeg'), 'cream', w * 0.3, 2.0, 0, h / 2, z + 0.22);
      corners(g, w, h, d, MAT.chrome(), 1.8);
      sideHandles(g, w, h, d);
      // casters at the back, top skids
      [-1, 1].forEach((sx) => {
        const wh = add(g, new T.CylinderGeometry(1.6, 1.6, 1.2, 16), MAT.rubber(), sx * (w / 2 - 3), 1.6, -d / 2 - 1.1);
        wh.rotation.z = PI / 2;
      });
      [-1, 1].forEach((sx) => box(g, 1.2, 0.4, d - 4, MAT.rubber(), sx * (w / 2 - 3), h + 0.2, 0));
    },
  });

  /* Ampeg-style valve bass head */
  S.define('bass-head', {
    build(g, o, w, h, d) {
      const tol = MAT.tolex();
      rbox(g, w, h, d, 0.4, tol, 0, h / 2, 0);
      const z = d / 2 + 0.02;
      const ph = h * 0.42;
      paintedFace(g, w - 1.6, ph, 'svtPanel', 30, (c, cw, ch) => {
        c.fillStyle = '#c9ccd0';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1f4fa8';
        c.fillRect(0, ch * 0.08, cw, ch * 0.06);
        for (let y = 0; y < ch; y += 2) {
          c.fillStyle = `rgba(255,255,255,${(y * 11) % 5 / 40})`;
          c.fillRect(0, y, cw, 1);
        }
      }, 0, 0.8 + ph / 2, z, { metal: 0.75, rough: 0.35 });
      knobRow(g, o.knobs || 8, -w * 0.36, w * 0.3, 0.8 + ph / 2, z, 'marshall');
      const gh = h - ph - 2;
      plane(g, w - 1.6, gh, grille('grilleBlack'), 0, 0.8 + ph + 0.4 + gh / 2, z);
      pipe(g, 0, 0.8 + ph + 0.4 + gh / 2, z + 0.05, w - 1.6, gh, std(0xcfd2d6, 0.3, 0.8, { key: 'silverPipe2' }));
      if (bt(o, 'Bampeg')) badge(g, bt(o, 'Bampeg'), 'cream', w * 0.3, Math.min(gh * 0.8, w * 0.1), 0, 0.8 + ph + 0.4 + gh / 2, z + 0.12);
      strapHandle(g, -w * 0.25, h, 0, 7);
      strapHandle(g, w * 0.25, h, 0, 7);
      corners(g, w, h, d, MAT.chrome(), 1.4);
    },
  });

  /* Generic bass / keyboard cabinet or combo with a black grille */
  S.define('cab-generic', {
    build(g, o, w, h, d) {
      const tol = MAT.tolex();
      rbox(g, w, h - 0.5, d, 0.5, tol, 0, 0.5 + (h - 0.5) / 2, 0);
      const z = d / 2 + 0.03;
      const top = o.combo ? Math.min(3.4, h * 0.16) : 0;
      if (top) {
        paintedFace(g, w - 1.6, top, 'comboPanel', 30, (c, cw, ch) => {
          c.fillStyle = '#1b1b1b';
          c.fillRect(0, 0, cw, ch);
          c.fillStyle = '#9a9a9a';
          c.fillRect(0, ch * 0.85, cw, 2);
        }, 0, h - 0.6 - top / 2, z);
        knobRow(g, o.knobs || 8, -w * 0.35, w * 0.3, h - 0.6 - top / 2, z, 'marshall');
      }
      const gh = h - 2.4 - top;
      if (o.spk) {
        // perforated black steel grille with the speaker cones faintly showing through
        const lay = { '410': [2, 2], '210': [2, 1], '115': [1, 1], '112': [1, 1], '810h': [4, 2] }[o.spk] || [1, 1];
        const gw = w - 1.6;
        const key = 'spkGrille|' + o.spk + '|' + Math.round(gw) + 'x' + Math.round(gh);
        const tx = S.util.canvasTex(key, 512, Math.round(512 * gh / gw), (c, cw, ch) => {
          c.fillStyle = '#121212'; c.fillRect(0, 0, cw, ch);
          const [nx, ny] = lay;
          const rr = Math.min(cw / nx, ch / ny) * 0.42;
          for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
            const cx = (cw * (i + 0.5)) / nx, cy = (ch * (j + 0.5)) / ny;
            const gr = c.createRadialGradient(cx, cy, rr * 0.05, cx, cy, rr);
            gr.addColorStop(0, '#3a3a3a'); gr.addColorStop(0.18, '#1c1c1c'); gr.addColorStop(0.8, '#262626'); gr.addColorStop(0.93, '#333'); gr.addColorStop(1, '#151515');
            c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.fill();
          }
          // perforations
          c.fillStyle = 'rgba(0,0,0,0.55)';
          for (let y = 3; y < ch; y += 6) for (let x = (y / 6) % 2 ? 3 : 6; x < cw; x += 6) { c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
        });
        const gmat = M(key, () => new T.MeshStandardMaterial({ map: tx, roughness: 0.55, metalness: 0.5 }));
        plane(g, gw, gh, gmat, 0, 1.4 + gh / 2, z);
      } else plane(g, w - 1.6, gh, grille(o.grille || 'grilleBlack'), 0, 1.4 + gh / 2, z);
      pipe(g, 0, 1.4 + gh / 2, z + 0.05, w - 1.6, gh, std(0xcfd2d6, 0.3, 0.8, { key: 'silverPipe2' }));
      if (o.corners !== false) corners(g, w, h, d, MAT.chrome(), 1.3);
      sideHandles(g, w, h, d);
      feet(g, w, d);
    },
  });
})();
