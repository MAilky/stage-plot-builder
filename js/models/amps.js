/*
 * Guitar and bass amps and cabinets, at the makers' published sizes:
 *   Fender '65 Twin Reverb 25.75 × 20.5 × 10.5" (W × H × D), '65 Deluxe Reverb 24.5 × 17.5 × 9.5"
 *   Vox AC30C2 702 × 556 × 265 mm
 *   Marshall 1960A/B 4×12 30 × 30.5 × 14", JCM800 2203 head 29.5 × 12.2 × 8.3"
 *   Ampeg SVT-810E 26 × 48 × 16", SVT-CL head 24.5 × 11.5 × 10.5"
 * Looks, from product photos: blackface combos (silver-sparkle cloth, black front
 * panel with skirted knobs, open back), AC30-style (black top band, diamond cloth,
 * copper top panel), Marshall-style (black weave, white piping, gold panel,
 * castors), SVT-style (black panel over ribbed cloth, chamfered cabs, tilt-back
 * wheels), and bass, keyboard and acoustic combos with their controls on top.
 * No makers' logos: Mike's parody badges (Darshalls, Sender, Bampeg, Fox) in
 * generic lettering instead.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, cyl, rod, sphere, rbox, profileX, plane, paintedFace, canvasTex, M, badge, rng } = S.util;
  // joke badge text (Mike's parody names), or none when o.badge === false
  const bt = (o, def) => (o.badge === false ? null : o.badge || def);
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  /* ------------------------------------------------------- coverings */

  // Pebbled vinyl. UVs on the extruded cabinets are in inches, so the repeat sets the tile size.
  function tolexTex() {
    return canvasTex('ampTolex', 256, 256, (g, w, h) => {
      g.fillStyle = '#808080';
      g.fillRect(0, 0, w, h);
      const r = rng(71);
      for (let i = 0; i < 2600; i++) {
        const s = 2 + r() * 3.5;
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
        g.beginPath();
        g.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.6), r() * PI, 0, PI * 2);
        g.fill();
      }
    }, [0.25, 0.25]);
  }
  const covering = (color = 0x17171a) => M('covering|' + color, () => new T.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05, bumpMap: tolexTex(), bumpScale: 0.8 }));

  /* grille cloths and grilles: [tile size in inches, painter] */
  const CLOTH = {
    // blackface silver sparkle
    silver: [3.2, (g, w, h, r) => {
      g.fillStyle = '#8e8b82';
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) {
        g.fillStyle = r() < 0.5 ? 'rgba(236,233,222,0.5)' : 'rgba(196,192,182,0.4)';
        g.fillRect(x, 0, 2, h);
      }
      for (let y = 0; y < h; y += 4) {
        g.fillStyle = r() < 0.5 ? 'rgba(30,30,28,0.55)' : 'rgba(62,60,54,0.5)';
        g.fillRect(0, y, w, 1.6);
      }
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = r() < 0.65 ? 'rgba(255,255,250,0.9)' : 'rgba(10,10,10,0.6)';
        g.fillRect(Math.floor((r() * w) / 4) * 4, Math.floor((r() * h) / 4) * 4 + 2, 2.2, 2);
      }
    }],
    // black basket weave with a salt-and-pepper thread
    basket: [3.6, (g, w, h, r) => {
      g.fillStyle = '#0c0c0c';
      g.fillRect(0, 0, w, h);
      const s = 16;
      for (let y = 0; y < h; y += s)
        for (let x = 0; x < w; x += s) {
          const across = ((x + y) / s) % 2 === 0;
          for (let k = 2; k < s; k += 4) {
            g.fillStyle = `rgba(108,105,97,${0.26 + r() * 0.32})`;
            if (across) g.fillRect(x + 1, y + k, s - 2, 2);
            else g.fillRect(x + k, y + 1, 2, s - 2);
          }
        }
      for (let i = 0; i < 260; i++) {
        g.fillStyle = 'rgba(200,196,182,0.55)';
        g.fillRect(r() * w, r() * h, 2, 2);
      }
    }],
    // brown diamond cloth: two cream diamonds to the tile
    diamond: [4, (g, w, h) => {
      g.fillStyle = '#4a2619';
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
      const s = w / 2;
      const lines = (width, colour, off) => {
        g.strokeStyle = colour;
        g.lineWidth = width;
        for (let i = -w * 2; i < w * 3; i += s) {
          g.beginPath();
          g.moveTo(i + off, 0);
          g.lineTo(i + h + off, h);
          g.moveTo(i + h + off, 0);
          g.lineTo(i + off, h);
          g.stroke();
        }
      };
      lines(6, 'rgba(20,8,4,0.6)', 3);
      lines(4, '#c7b088', 0);
    }],
    // ribbed black cloth
    ribbed: [3, (g, w, h) => {
      g.fillStyle = '#0d0d0e';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        g.fillStyle = '#343437';
        g.fillRect(0, y + 3, w, 6);
        g.fillStyle = '#4a4a4e';
        g.fillRect(0, y + 4, w, 2);
      }
      g.fillStyle = 'rgba(0,0,0,0.45)';
      for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1.4, h);
    }],
    // fine black speaker weave
    weave: [2.6, (g, w, h, r) => {
      g.fillStyle = '#101011';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8)
        for (let x = 0; x < w; x += 8) {
          g.fillStyle = (x + y) % 16 === 0 ? `rgba(92,92,98,${0.5 + r() * 0.3})` : `rgba(58,58,64,${0.5 + r() * 0.3})`;
          g.fillRect(x + 1, y + 1, 5, 5);
        }
    }],
    // silver threads running across black (modern bass combo)
    silverline: [1.6, (g, w, h, r) => {
      g.fillStyle = '#4c4e53';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        g.fillStyle = `rgba(206,208,214,${0.6 + r() * 0.3})`;
        g.fillRect(0, y + 2, w, 3);
      }
      g.fillStyle = 'rgba(20,20,22,0.45)';
      for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 2, h);
    }],
    // perforated black steel
    perf: [1.4, (g, w, h) => {
      g.fillStyle = '#3a3a3e';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#040404';
      const s = w / 6;
      for (let j = 0; j <= 8; j++)
        for (let i = 0; i <= 6; i++) {
          g.beginPath();
          g.arc(i * s + (j % 2 ? s / 2 : 0), j * (h / 8), s * 0.34, 0, PI * 2);
          g.fill();
        }
    }],
    // dark brown weave for an acoustic amp
    coffee: [1.8, (g, w, h, r) => {
      g.fillStyle = '#2b1c11';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8)
        for (let x = 0; x < w; x += 8) {
          g.fillStyle = (x + y) % 16 === 0 ? `rgba(128,94,62,${0.5 + r() * 0.3})` : `rgba(86,60,38,${0.5 + r() * 0.3})`;
          g.fillRect(x + 1, y + 1, 5, 5);
        }
    }],
  };
  // a cloth panel w × h inches, the weave at its real size
  function cloth(kind, w, h) {
    const [tile, paint] = CLOTH[kind];
    return M('cloth|' + kind + '|' + w.toFixed(1) + 'x' + h.toFixed(1), () => {
      const t = canvasTex('cloth-' + kind, 256, 256, (g, cw, ch) => paint(g, cw, ch, rng(5 + kind.length))).clone();
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(w / tile, h / tile);
      t.needsUpdate = true;
      const steel = kind === 'perf';
      return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.3, roughness: steel ? 0.42 : 0.82, metalness: steel ? 0.55 : 0 });
    });
  }
  const grille = (g, kind, w, h, x, y, z) => plane(g, w, h, cloth(kind, w, h), x, y, z);

  /* ------------------------------------------------------- trimmings */

  const piping = () => std(0xece7d8, 0.38, 0, { key: 'ampPipeWhite' });
  const silverBead = () => std(0xd8dade, 0.28, 0.75, { key: 'ampPipeSilver' });
  const goldBead = () => std(0xc9a44c, 0.3, 0.85, { key: 'ampPipeGold' });
  const blackPlastic = () => std(0x0c0c0d, 0.32, 0.15, { key: 'ampPlastic' });
  const brass = () => std(0xc8a55a, 0.3, 0.9, { key: 'ampBrass' });

  // a bead of piping along a line of points
  function bead(g, pts, mat, r, closed = true) {
    const path = new T.CurvePath();
    for (let i = 0; i + 1 < pts.length; i++) path.add(new T.LineCurve3(V(...pts[i]), V(...pts[i + 1])));
    if (closed) path.add(new T.LineCurve3(V(...pts[pts.length - 1]), V(...pts[0])));
    return add(g, new T.TubeGeometry(path, 180, r, 6, closed), mat);
  }
  // piping round a rounded rectangle facing +z
  function frame(g, cx, cy, z, w, h, mat, r = 0.16, corner = 0.6) {
    const c = Math.min(corner, w / 4, h / 4);
    const pts = [];
    [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]].forEach(([sx, sy, a0]) => {
      for (let i = 0; i <= 4; i++) {
        const a = a0 + (i / 4) * (PI / 2);
        pts.push([cx + sx * (w / 2 - c) + Math.cos(a) * c, cy + sy * (h / 2 - c) + Math.sin(a) * c, z]);
      }
    });
    return bead(g, pts, mat, r);
  }
  // rounded corner protector with a screw on its front or back face
  function protector(g, x, y, z, s, mat, sz = 1) {
    const p = new T.Group();
    p.position.set(x, y, z);
    g.add(p);
    rbox(p, s, s, s, s * 0.3, mat, 0, 0, 0);
    sphere(p, s * 0.1, MAT.chrome(), 0, 0, sz * (s / 2 - 0.02), 8);
    return p;
  }
  // protectors on all eight corners of a box from y0 to y1 and zb to zf
  // (zfTop and lean are for a front face that slopes back at the top)
  function protectors(g, W, y0, y1, zb, zf, s, mat, zfTop = zf, lean = 0, rear = true) {
    [-1, 1].forEach((sx) => {
      const x = sx * (W / 2 - s / 2 + 0.14);
      protector(g, x, y0 + s / 2 - 0.12, zf - s / 2 + 0.14, s, mat, 1);
      protector(g, x, y1 - s / 2 + 0.14, zfTop - s / 2 + 0.14, s, mat, 1).rotation.x = -lean;
      if (!rear) return;
      protector(g, x, y0 + s / 2 - 0.12, zb + s / 2 - 0.14, s, mat, -1);
      protector(g, x, y1 - s / 2 + 0.14, zb + s / 2 - 0.14, s, mat, -1);
    });
  }
  // a cylinder facing +z
  function disc(g, r, depth, mat, x, y, z, seg = 24) {
    const m = add(g, new T.CylinderGeometry(r, r, depth, seg), mat, x, y, z);
    m.rotation.x = PI / 2;
    return m;
  }
  // numbers round the skirt of a blackface knob
  const dialMat = () => M('knobDial', () => {
    const t = canvasTex('knobDial', 128, 128, (c, cw) => {
      c.clearRect(0, 0, cw, cw);
      c.fillStyle = '#f2f2f2';
      c.font = '700 15px Helvetica, Arial, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let i = 0; i <= 9; i++) {
        const a = PI * 0.75 + (i / 9) * PI * 1.5;
        c.fillText(String(i + 1), cw / 2 + Math.cos(a) * 52, cw / 2 + Math.sin(a) * 52);
      }
    });
    return new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, roughness: 0.5 });
  });
  // a control knob on a face pointing +z, turned by `turn` radians
  function knob(g, x, y, z, style, r, turn = 0) {
    const k = new T.Group();
    k.position.set(x, y, z);
    k.rotation.z = turn;
    g.add(k);
    const body = std(0x0e0e0f, 0.3, 0.15, { key: 'knobBody' });
    const mark = (colour, len, zz) => box(k, r * 0.14, len, 0.03, colour, 0, r * 0.62 - len / 2, zz);
    if (style === 'gold') {
      disc(k, r, 0.55, body, 0, 0, 0.28);
      disc(k, r * 0.66, 0.08, std(0xd9b251, 0.24, 0.9, { key: 'knobGold' }), 0, 0, 0.57);
      mark(MAT.black(), r * 0.55, 0.63);
    } else if (style === 'skirt') {
      disc(k, r * 1.14, 0.1, std(0x161618, 0.45, 0.1, { key: 'knobSkirt' }), 0, 0, 0.06);
      add(k, new T.CircleGeometry(r * 1.14, 24), dialMat(), 0, 0, 0.12);
      disc(k, r * 0.7, 0.55, body, 0, 0, 0.36);
      disc(k, r * 0.56, 0.06, std(0xdfe1e4, 0.3, 0.4, { key: 'knobCap' }), 0, 0, 0.66);
      mark(MAT.black(), r * 0.48, 0.71);
    } else if (style === 'cap') {
      disc(k, r, 0.55, body, 0, 0, 0.28);
      disc(k, r * 0.56, 0.07, MAT.alu(), 0, 0, 0.58);
      box(k, r * 0.14, r * 0.4, 0.03, MAT.white(), 0, r * 0.78, 0.57);
    } else if (style === 'chicken') {
      const cream = std(0xf0e8d0, 0.35, 0, { key: 'chicken' });
      disc(k, r * 0.85, 0.45, cream, 0, 0, 0.22);
      box(k, r * 0.5, r * 2, 0.5, cream, 0, r * 0.2, 0.45);
    } else {
      disc(k, r, 0.55, body, 0, 0, 0.28);
      mark(MAT.white(), r * 0.9, 0.58);
    }
    return k;
  }
  // a row of knobs from x0 to x1, each set differently
  function knobs(g, n, x0, x1, y, z, style, r, seed = 3) {
    const rand = rng(seed + n * 7);
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1);
      knob(g, x, y, z, style, r, (rand() - 0.5) * 3.2);
    }
  }
  function rocker(g, x, y, z, lit) {
    box(g, 0.85, 1.25, 0.14, blackPlastic(), x, y, z + 0.07);
    const mat = lit ? std(0xff2b14, 0.25, 0, { emissive: 0x9a1400, key: 'rockerLit' }) : std(0x1a1a1c, 0.25, 0.2, { key: 'rockerOff' });
    const b = box(g, 0.6, 0.95, 0.32, mat, x, y, z + 0.22);
    b.rotation.x = 0.2;
  }
  function jack(g, x, y, z) {
    disc(g, 0.34, 0.16, MAT.chrome(), x, y, z + 0.08, 16);
    disc(g, 0.19, 0.18, MAT.black(), x, y, z + 0.1, 12);
  }
  function jewel(g, x, y, z, colour = 0xff2a1a) {
    disc(g, 0.46, 0.18, MAT.chrome(), x, y, z + 0.09, 18);
    sphere(g, 0.34, std(colour, 0.15, 0, { emissive: new T.Color(colour).multiplyScalar(0.55).getHex(), key: 'jewel' + colour }), x, y, z + 0.2, 14).scale.z = 0.75;
  }
  // text painted on a panel, centred on (x, y) measured in inches from the panel's middle
  function lettering(c, cw, ch, px, str, x, y, size, colour, style = '600 {s}px Helvetica, Arial, sans-serif', maxW = 0) {
    c.fillStyle = colour;
    c.font = style.replace('{s}', (size * px).toFixed(1));
    const wide = maxW ? c.measureText(str).width / (maxW * px) : 0;
    if (wide > 1) c.font = style.replace('{s}', ((size * px) / wide).toFixed(1));
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(str, cw / 2 + x * px, ch / 2 - y * px);
  }
  // a small maker's plate: black, chrome edged, with the badge on it
  function plate(g, x, y, z, w, h, text, style = 'cream') {
    box(g, w, h, 0.2, std(0x0a0a0a, 0.35, 0.3, { key: 'plateBlack' }), x, y, z + 0.1);
    frame(g, x, y, z + 0.2, w, h, silverBead(), 0.09, 0.2);
    badge(g, text, style, w * 0.92, h * 0.9, x, y, z + 0.23);
  }
  // leather strap handle lying along x on a top face at y
  function strap(g, x, y, z, len = 9, ends = MAT.chrome()) {
    const h = new T.Group();
    h.position.set(x, y, z);
    g.add(h);
    const leather = std(0x0f0f10, 0.45, 0, { key: 'strapLeather' });
    [-len / 2, len / 2].forEach((hx) => {
      rbox(h, 1.7, 0.55, 1.7, 0.2, ends, hx, 0.27, 0);
      cyl(h, 0.2, 0.2, 0.12, MAT.chrome(), hx + Math.sign(hx) * 0.35, 0.52, 0, 8);
    });
    const curve = new T.QuadraticBezierCurve3(V(-len / 2 + 0.3, 0.45, 0), V(0, 2.1, 0), V(len / 2 - 0.3, 0.45, 0));
    add(h, new T.TubeGeometry(curve, 24, 0.34, 10), leather).scale.z = 2.3;
  }
  // recessed carrying handle on a side face (sx = -1 or 1) at x
  function dish(g, x, y, z, sx) {
    rbox(g, 0.34, 3.4, 7.2, 0.14, blackPlastic(), x + sx * 0.07, y, z);
    box(g, 0.1, 2.2, 5.6, std(0x030303, 0.9, 0, { key: 'dishHole' }), x + sx * 0.22, y, z);
    rod(g, [x + sx * 0.27, y + 0.25, z - 2.6], [x + sx * 0.27, y + 0.25, z + 2.6], 0.3, std(0x232326, 0.4, 0.5, { key: 'dishBar' }), 12);
    [-3.1, 3.1].forEach((dz) => [-1.2, 1.2].forEach((dy) => sphere(g, 0.14, MAT.chrome(), x + sx * 0.25, y + dy, z + dz, 8)));
  }
  function feet(g, W, zb, zf, ft = 0.55) {
    [-1, 1].forEach((sx) => [zf - 1.6, zb + 1.6].forEach((z) => cyl(g, 0.7, 0.85, ft, MAT.rubber(), sx * (W / 2 - 1.9), 0, z, 16)));
  }
  // swivel castor, 2" from the floor to the top of its plate
  function castor(g, x, y, z) {
    box(g, 2.2, 0.2, 2.2, MAT.alu(), x, y + 1.9, z);
    [-0.55, 0.55].forEach((dx) => box(g, 0.18, 1.3, 1.1, MAT.alu(), x + dx, y + 1.25, z + 0.25));
    const wheel = add(g, new T.CylinderGeometry(0.95, 0.95, 0.85, 24), MAT.rubber(), x, y + 0.95, z + 0.35);
    wheel.rotation.z = PI / 2;
    rod(g, [x - 0.72, y + 0.95, z + 0.35], [x + 0.72, y + 0.95, z + 0.35], 0.2, MAT.chrome(), 8);
  }
  // socket plate on a back face at z
  function jackPlate(g, x, y, z) {
    box(g, 5, 3.4, 0.12, MAT.brushed(), x, y, z - 0.06);
    [-1.2, 1.2].forEach((dx) => {
      disc(g, 0.55, 0.14, MAT.chrome(), x + dx, y, z - 0.15, 16);
      disc(g, 0.28, 0.16, MAT.black(), x + dx, y, z - 0.17, 12);
    });
    [-2.15, 2.15].forEach((dx) => [-1.35, 1.35].forEach((dy) => sphere(g, 0.14, MAT.chrome(), x + dx, y + dy, z - 0.12, 8)));
  }
  /*
   * The open back of a combo whose back face is at z: a dark cavity with the speaker
   * magnets, a board across the bottom, and the chassis with its valves hanging
   * under the top board.
   */
  function openBack(g, W, y0, H, z, spk, tol) {
    const dark = std(0x0c0c0d, 0.95, 0, { key: 'cavity' });
    const cw = W - 2, cy = y0 + H * 0.45, chh = H * 0.66;
    plane(g, cw, chh, dark, 0, cy, z - 0.01).rotation.y = PI;
    const lay = { 112: [[0, 0]], 212: [[-0.25, 0], [0.25, 0]], 410: [[-0.22, 0.24], [0.22, 0.24], [-0.22, -0.24], [0.22, -0.24]] }[spk || '112'] || [[0, 0]];
    const R = spk === '410' ? Math.min(chh * 0.2, 3.2) : Math.min(chh * 0.36, 5);
    lay.forEach(([u, v]) => {
      const x = u * cw, y = cy + v * chh;
      disc(g, R, 0.06, std(0x303034, 0.5, 0.6, { key: 'basket' }), x, y, z - 0.05, 32);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        rod(g, [x + Math.cos(a) * R * 0.4, y + Math.sin(a) * R * 0.4, z - 0.14], [x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95, z - 0.06], 0.18, std(0x55565b, 0.4, 0.6, { key: 'spoke' }), 6);
      }
      disc(g, R * 0.45, 0.22, std(0x8d9196, 0.35, 0.8, { key: 'magnet' }), x, y, z - 0.13, 32);
      disc(g, R * 0.2, 0.06, MAT.black(), x, y, z - 0.25, 20);
    });
    rbox(g, W - 1.4, H * 0.16, 0.22, 0.08, tol, 0, y0 + H * 0.1 + 0.2, z - 0.11);
    rbox(g, W - 1.4, H * 0.14, 0.22, 0.08, tol, 0, y0 + H * 0.87, z - 0.11);
    box(g, W * 0.72, 1.5, 0.22, MAT.alu(), 0, y0 + H * 0.77 - 0.55, z - 0.11);
    for (let i = 0; i < 5; i++) {
      const x = -W * 0.28 + (W * 0.56 * i) / 4;
      cyl(g, 0.26, 0.26, 1.9, std(0x8b9196, 0.08, 0.6, { key: 'valve', transparent: true, opacity: 0.8 }), x, y0 + H * 0.77 - 3.2, z - 0.28, 12);
      cyl(g, 0.3, 0.3, 0.45, MAT.black(), x, y0 + H * 0.77 - 1.55, z - 0.28, 12);
    }
  }
  // a side profile ([z, y] points) extruded across x with softly rounded side edges
  function softProfile(g, pts, w, mat, b = 0.45) {
    const s = new T.Shape();
    pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    const geo = new T.ExtrudeGeometry(s, { depth: w - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3 });
    geo.rotateY(-PI / 2);
    geo.translate((w - b * 2) / 2, 0, 0);
    return add(g, geo, mat);
  }
  // a cabinet standing on y0 with its back corners cut away, soft edged
  function chamferBox(g, W, H, zf, zb, cut, mat, y0 = 0, b = 0.4) {
    const s = new T.Shape();
    [[-W / 2, zf], [W / 2, zf], [W / 2, zb + cut], [W / 2 - cut, zb], [-W / 2 + cut, zb], [-W / 2, zb + cut]]
      .forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    const geo = new T.ExtrudeGeometry(s, { depth: H - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3 });
    geo.rotateX(-PI / 2);
    geo.translate(0, y0 + b, 0);
    return add(g, geo, mat);
  }
  // a control panel on a cabinet top at height y, sloped up toward the back
  function topPanel(g, y, z, w, depth, draw, key, tip = 0.2) {
    const run = depth * Math.cos(tip), slope = Math.tan(tip);
    const front = z + run / 2 + 0.3, back = z - run / 2 - 0.3;
    profileX(g, [[front, y - 0.05], [front, y + 0.15], [back, y + 0.15 + (front - back) * slope], [back, y - 0.05]], w + 0.6, blackPlastic());
    const p = new T.Group();
    p.position.set(0, y + 0.15 + (front - z) * slope + 0.05, z);
    p.rotation.x = -PI / 2 + tip;
    g.add(p);
    paintedFace(p, w, depth, key, 36, draw, 0, 0, 0, { rough: 0.35, metal: 0.25 });
    return p;
  }

  /* ----------------------------------------------- blackface combos */

  // the black control panel across the top of a blackface front: a normal channel
  // and a vibrato channel, each with its own inputs, then the name and the lamp
  function blackFace(g, o, w, ph, py, z) {
    const pw = w - 2;
    const n = o.knobs || 10;
    const first = n >= 11 ? 4 : 3;
    const names = n >= 11
      ? ['VOLUME', 'TREBLE', 'MIDDLE', 'BASS', 'VOLUME', 'TREBLE', 'MIDDLE', 'BASS', 'REVERB', 'SPEED', 'INTENSITY']
      : ['VOLUME', 'TREBLE', 'BASS', 'VOLUME', 'TREBLE', 'BASS', 'REVERB', 'SPEED', 'INTENSITY', 'MASTER'];
    const x0 = -pw * 0.35, x1 = pw * 0.21, gap = 1.8;
    const step = (x1 - x0) / (n - 1 + gap);
    const at = (i) => x0 + step * (i + (i >= first ? gap : 0));
    const r = Math.min(0.62, step * 0.42);
    const nameFrom = x1 + r * 1.14 + 0.2, nameTo = pw * 0.462 - 0.7;
    const inputs = [-pw * 0.465, -pw * 0.422, at(first - 1) + step * 1.05, at(first - 1) + step * 1.75];
    paintedFace(g, pw, ph, 'bfPanel|' + n + '|' + pw.toFixed(1) + '|' + ph.toFixed(1) + '|' + (o.panel || ''), 44, (c, cw, ch, px) => {
      c.fillStyle = '#0b0b0c';
      c.fillRect(0, 0, cw, ch);
      c.strokeStyle = '#c9ccd0';
      c.lineWidth = 2;
      c.strokeRect(5, 5, cw - 10, ch - 10);
      for (let i = 0; i < n; i++) lettering(c, cw, ch, px, names[i % names.length], at(i), -ph * 0.34, Math.min(0.3, step * 0.2), '#e8e8e8');
      lettering(c, cw, ch, px, 'NORMAL', (inputs[0] + inputs[1]) / 2, -ph * 0.34, 0.26, '#e8e8e8');
      lettering(c, cw, ch, px, 'VIBRATO', (inputs[2] + inputs[3]) / 2, -ph * 0.34, 0.24, '#e8e8e8');
      if (o.panel) lettering(c, cw, ch, px, o.panel, (nameFrom + nameTo) / 2, 0, ph * 0.3, '#f2f2f2', 'italic 700 {s}px "Segoe Script","Snell Roundhand","Brush Script MT",cursive', nameTo - nameFrom);
    }, 0, py, z, { rough: 0.3 });
    const rand = rng(11 + n * 7);
    for (let i = 0; i < n; i++) knob(g, at(i), py + ph * 0.1, z, 'skirt', r, (rand() - 0.5) * 3.2);
    inputs.forEach((x) => jack(g, x, py + ph * 0.1, z));
    jewel(g, pw * 0.462, py, z);
  }
  // silver-sparkle cloth on its baffle, a black edge, a silver bead and the badge
  function silverFront(g, o, w, gw, gh, gy, z) {
    grille(g, 'silver', gw, gh, 0, gy, z + 0.02);
    frame(g, 0, gy, z + 0.06, gw, gh, blackPlastic(), 0.24, 0.5);
    frame(g, 0, gy, z + 0.14, gw - 0.55, gh - 0.55, silverBead(), 0.07, 0.35);
    if (bt(o, 'Sender')) badge(g, bt(o, 'Sender'), 'chrome', w * 0.3, w * 0.115, -w * 0.26, gy + gh / 2 - w * 0.085, z + 0.24).rotation.z = 0.07;
  }
  S.define('combo-blackface', {
    build(g, o, w, h, d) {
      const tol = covering();
      const ft = o.casters ? 2 : 0.55, front = 0.8, back = 0.6;
      const D = d - front - back, zc = (back - front) / 2, z = zc + D / 2 + 0.02;
      rbox(g, w, h - ft, D, 0.8, tol, 0, ft + (h - ft) / 2, zc);
      const ph = Math.min(3.4, (h - ft) * 0.19);
      blackFace(g, o, w, ph, h - 0.75 - ph / 2, z);
      const gw = w - 2, gh = h - ft - ph - 2.4, gy = ft + 0.8 + gh / 2;
      silverFront(g, o, w, gw, gh, gy, z);
      strap(g, 0, h, zc, Math.min(10, w * 0.38));
      if (o.casters) [-1, 1].forEach((sx) => [zc + D / 2 - 1.8, zc - D / 2 + 1.2].forEach((cz) => castor(g, sx * (w / 2 - 2), 0, cz)));
      else feet(g, w, zc - D / 2, zc + D / 2, ft);
      // chrome tilt-back legs folded up against the sides
      if (o.legs) [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 + 0.16);
        const a = [x, ft + (h - ft) * 0.56, zc + D * 0.14], b = [x, ft + 1.1, zc - D / 2 + 0.7];
        rod(g, a, b, 0.22, MAT.chrome(), 10);
        rbox(g, 0.14, 2.2, 1.7, 0.05, MAT.chrome(), sx * (w / 2 + 0.05), a[1], a[2]);
        sphere(g, 0.36, MAT.chrome(), ...a, 12);
        rbox(g, 0.4, 0.7, 0.9, 0.12, blackPlastic(), sx * (w / 2 + 0.12), b[1] + 0.3, b[2] + 0.15);
        sphere(g, 0.3, MAT.rubber(), ...b, 12);
      });
      openBack(g, w, ft, h - ft, zc - D / 2, o.spk, tol);
    },
  });

  /* ------------------------------------------------- AC30-style combo */

  S.define('combo-ac30', {
    build(g, o, w, h, d) {
      const tol = covering();
      const ft = 0.55, front = 0.45, back = 0.6;
      const D = d - front - back, zc = (back - front) / 2, z = zc + D / 2 + 0.02;
      const top = h - 1.9; // room for the handles
      rbox(g, w, top - ft, D, 0.9, tol, 0, ft + (top - ft) / 2, zc);
      const band = (top - ft) * 0.23;
      const gw = w - 2.6, gh = top - ft - band - 1.7, gy = ft + 1.1 + gh / 2;
      grille(g, 'diamond', gw, gh, 0, gy, z);
      frame(g, 0, gy, z + 0.06, gw, gh, piping(), 0.17, 0.3);
      bead(g, [[-gw / 2, gy + gh / 2 + 0.42, z + 0.08], [gw / 2, gy + gh / 2 + 0.42, z + 0.08]], goldBead(), 0.15, false);
      // white piping round the whole front
      frame(g, 0, ft + (top - ft) / 2, z + 0.05, w - 1.3, top - ft - 1.1, piping(), 0.16, 0.6);
      if (bt(o, 'FOX')) badge(g, bt(o, 'FOX'), 'gold', w * 0.2, band * 0.66, -gw / 2 + w * 0.13, top - 0.55 - band / 2, z + 0.2);
      // copper control panel on top, toward the back, with its chicken-head knobs
      const pw = w - 5, ph = Math.min(3.2, D * 0.4);
      const p = topPanel(g, top, zc - D / 2 + ph / 2 + 0.8, pw, ph, (c, cw, ch, px) => {
        c.fillStyle = '#8c4a2a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(255,220,180,0.14)';
        for (let y = 0; y < ch; y += 3) c.fillRect(0, y, cw, 1);
        ['VOL', 'VOL', 'TREBLE', 'BASS', 'REVERB', 'SPEED', 'DEPTH', 'CUT', 'MASTER'].forEach((t, i) => lettering(c, cw, ch, px, t, -pw * 0.42 + (pw * 0.84 * i) / 8, -ph * 0.36, 0.3, '#f4ead2'));
      }, 'acPanel|' + pw.toFixed(1) + '|' + ph.toFixed(1), 0.07);
      knobs(p, o.knobs || 9, -pw * 0.42, pw * 0.42, 0.2, 0.02, 'chicken', 0.5, 5);
      [-0.33, 0, 0.33].forEach((u) => strap(g, u * w, top, zc + D * 0.16, w * 0.2, brass()));
      protectors(g, w, ft, top, zc - D / 2, zc + D / 2, 1.2, blackPlastic());
      feet(g, w, zc - D / 2, zc + D / 2, ft);
      openBack(g, w, ft, top - ft, zc - D / 2, '212', tol);
    },
  });

  /* ------------------------------------- Marshall-style cabs and heads */

  // 4×12 or 2×12: angled (A) or straight (B), on castors unless it sits on another
  function cab412(g, o, w, h, d) {
    const tol = covering();
    const angled = o.angled !== false;
    const onCastors = o.castors !== false;
    const yb = onCastors ? 2 : 0;
    const H = h - yb, W = w - 0.7;
    const zf = d / 2 - 0.45, zb = -d / 2 + 0.3;
    const slant = angled ? Math.min(3.6, (zf - zb) * 0.28) : 0;
    softProfile(g, [[zf, 0], [zf, H * 0.5], [zf - slant, H], [zb, H], [zb, 0]], W, tol, 0.55).position.y = yb;
    const tilt = Math.atan2(slant, H * 0.5), L = Math.hypot(slant, H * 0.5);
    const gw = W - 2.6, hw = gw / 2;
    // lower cloth, then the upper one following the slant
    const lh = H * 0.5 - 1.4;
    grille(g, 'basket', gw, lh, 0, yb + 1.4 + lh / 2, zf + 0.03);
    const ulen = L - 1.3;
    const up = grille(g, 'basket', gw, ulen, 0, yb + H * 0.5 + (ulen / 2) * Math.cos(tilt), zf + 0.03 - (ulen / 2) * Math.sin(tilt));
    up.rotation.x = -tilt;
    const ty = yb + H * 0.5 + ulen * Math.cos(tilt), tz = zf + 0.12 - ulen * Math.sin(tilt);
    bead(g, [[-hw, yb + 1.4, zf + 0.12], [-hw, yb + H * 0.5, zf + 0.12], [-hw, ty, tz], [hw, ty, tz], [hw, yb + H * 0.5, zf + 0.12], [hw, yb + 1.4, zf + 0.12]], piping(), 0.17);
    if (bt(o, 'Darshalls')) badge(up, bt(o, 'Darshalls'), 'script', gw * 0.55, gw * 0.2, 0, ulen * 0.05, 0.28);
    // gold model plate, bottom left
    paintedFace(g, 3.4, 1.2, 'cabPlate', 60, (c, cw, ch, px) => {
      c.fillStyle = '#c9a24a';
      c.fillRect(0, 0, cw, ch);
      lettering(c, cw, ch, px, 'LEAD', 0, 0, 0.66, '#1a1408', '800 {s}px Helvetica, Arial, sans-serif');
    }, -hw + 2.6, yb + 2.7, zf + 0.14, { metal: 0.7, rough: 0.3 });
    protectors(g, W, yb, yb + H, zb, zf, 2.1, blackPlastic(), zf - slant * (1 - 2.1 / H), tilt);
    [-1, 1].forEach((sx) => dish(g, sx * (W / 2), yb + H * 0.6, (zf + zb) / 2 - 1, sx));
    jackPlate(g, 0, yb + H * 0.28, zb);
    if (onCastors) [-1, 1].forEach((sx) => [zf - 2, zb + 1.6].forEach((z) => castor(g, sx * (W / 2 - 2.2), 0, z)));
  }
  S.define('cab412', { build: (g, o, w, h, d) => cab412(g, o, w, h, d) });

  function head(g, o, w, h, d) {
    const tol = covering();
    const ft = 0.45, front = 0.8, back = 0.25;
    const D = d - front - back, zc = (back - front) / 2, z = zc + D / 2 + 0.02;
    rbox(g, w, h - ft, D, 0.75, tol, 0, ft + (h - ft) / 2, zc);
    const pw = w - 2.6, ph = (h - ft) * 0.33;
    const py = ft + 0.85 + ph / 2;
    const x0 = -pw * 0.1, x1 = pw * 0.29;
    paintedFace(g, pw, ph, 'goldPanel|' + pw.toFixed(1) + '|' + ph.toFixed(1), 44, (c, cw, ch, px) => {
      const gr = c.createLinearGradient(0, 0, 0, ch);
      gr.addColorStop(0, '#f0d68c');
      gr.addColorStop(0.55, '#d4ae55');
      gr.addColorStop(1, '#b8923c');
      c.fillStyle = gr;
      c.fillRect(0, 0, cw, ch);
      for (let y = 0; y < ch; y += 2) {
        c.fillStyle = `rgba(255,255,255,${((y * 13) % 7) / 50})`;
        c.fillRect(0, y, cw, 1);
      }
      const ink = '#1d1606';
      ['PRESENCE', 'BASS', 'MIDDLE', 'TREBLE', 'MASTER', 'PRE-AMP'].forEach((n, i) => lettering(c, cw, ch, px, n, x0 + ((x1 - x0) * i) / 5, -ph * 0.37, Math.min(0.34, (x1 - x0) * 0.028), ink));
      lettering(c, cw, ch, px, 'LEAD SERIES', -pw * 0.23, -ph * 0.04, Math.min(0.55, pw * 0.02), ink, '800 {s}px Helvetica, Arial, sans-serif');
      lettering(c, cw, ch, px, 'POWER', -pw * 0.455, -ph * 0.38, 0.27, ink);
      lettering(c, cw, ch, px, 'STANDBY', -pw * 0.38, -ph * 0.38, 0.27, ink);
      lettering(c, cw, ch, px, 'INPUT', pw * 0.4, -ph * 0.38, 0.27, ink);
    }, 0, py, z, { metal: 0.65, rough: 0.3 });
    rocker(g, -pw * 0.455, py + ph * 0.08, z, true);
    rocker(g, -pw * 0.38, py + ph * 0.08, z, false);
    knobs(g, o.knobs || 6, x0, x1, py + ph * 0.08, z, 'gold', Math.min(0.72, ph * 0.22), 2);
    jack(g, pw * 0.375, py + ph * 0.08, z);
    jack(g, pw * 0.43, py + ph * 0.08, z);
    // black cloth above with its white piping and the name across it
    const gy0 = py + ph / 2 + 0.3, gy1 = h - 0.75, gh = gy1 - gy0, gy = (gy0 + gy1) / 2;
    grille(g, 'basket', w - 2.2, gh, 0, gy, z);
    frame(g, 0, gy, z + 0.08, w - 2.2, gh, piping(), 0.17, 0.9);
    bead(g, [[-pw / 2, py + ph / 2 + 0.06, z + 0.05], [pw / 2, py + ph / 2 + 0.06, z + 0.05]], piping(), 0.09, false);
    if (bt(o, 'Darshalls')) badge(g, bt(o, 'Darshalls'), 'script', w * 0.52, Math.min(gh * 0.92, w * 0.18), 0, gy, z + 0.24);
    strap(g, 0, h, zc, 9, brass());
    // vent slots in the top, either side of the handle
    [-1, 1].forEach((sx) => [-1.1, 0, 1.1].forEach((dz) => box(g, w * 0.16, 0.08, 0.45, MAT.black(), sx * w * 0.3, h + 0.02, zc + dz)));
    protectors(g, w, ft, h, zc - D / 2, zc + D / 2, 1.55, blackPlastic());
    feet(g, w, zc - D / 2, zc + D / 2, ft);
    // back: a vent panel and the sockets
    const zk = zc - D / 2;
    plane(g, w - 6, (h - ft) * 0.42, cloth('perf', w - 6, (h - ft) * 0.42), 0, h * 0.62, zk - 0.02).rotation.y = PI;
    jackPlate(g, w * 0.2, h * 0.26, zk);
  }
  S.define('marshall-head', { build: (g, o, w, h, d) => head(g, o, w, h, d) });

  // head on one or two 4×12s
  S.define('stack', {
    build(g, o, w, h, d) {
      const n = o.full ? 2 : 1;
      const headH = Math.max(8, h - 30.5 * n);
      const scale = h / (30.5 * n + headH);
      const ch = 30.5 * scale, hh = headH * scale;
      // bottom cab straight (B) on castors, top cab angled (A)
      const heights = n === 2 ? [ch + 1, ch - 1] : [ch];
      let y = 0;
      heights.forEach((hi, i) => {
        const sub = new T.Group();
        sub.position.y = y;
        g.add(sub);
        cab412(sub, { angled: i === n - 1, castors: i === 0, badge: o.badge }, w, hi, d);
        y += hi;
      });
      const hg = new T.Group();
      hg.position.set(0, y, -d / 2 + (d * 0.62) / 2 + 0.4);
      g.add(hg);
      head(hg, o, w * 0.98, hh, d * 0.62);
    },
  });

  /* ---------------------------------------------------- bass rigs */

  /* SVT-style 8×10 fridge; o.side: laid on its side (Mike, 28 Dec) */
  S.define('cab810', {
    build(g, o, w, h, d) {
      if (o.side) {
        const lay = new T.Group();
        lay.rotation.z = PI / 2;
        lay.position.set(w / 2, h / 2, 0);
        g.add(lay);
        this.build(lay, { ...o, side: false }, h, w, d);
        return;
      }
      const tol = covering();
      const W = w - 0.7, ft = 0.6;
      const zf = d / 2 - 0.45, zb = -d / 2 + 1.2;
      chamferBox(g, W, h - ft, zf, zb, Math.min(3.2, (zf - zb) * 0.24), tol, ft);
      const gw = W - 1.9, gh = h - ft - 2.1, gy = ft + 1.05 + gh / 2;
      grille(g, 'weave', gw, gh, 0, gy, zf + 0.03);
      frame(g, 0, gy, zf + 0.1, gw, gh, silverBead(), 0.19, 1.1);
      if (bt(o, 'Bampeg')) plate(g, -gw / 2 + W * 0.21, gy + gh / 2 - W * 0.12, zf + 0.06, W * 0.34, W * 0.14, bt(o, 'Bampeg'));
      [-1, 1].forEach((sx) => [ft + 0.75, h - 0.75].forEach((y) => protector(g, sx * (W / 2 - 0.7), y, zf - 0.7, 1.7, MAT.alu(), 1)));
      [-1, 1].forEach((sx) => dish(g, sx * (W / 2), h * 0.6, (zf + zb) / 2 + 0.5, sx));
      // tilt-back handle across the top, two wheels at the back, rubber feet in front
      const hy = h - 0.5, hz = zb - 0.7;
      rod(g, [-W * 0.3, hy, hz], [W * 0.3, hy, hz], 0.42, MAT.chrome(), 12);
      [-1, 1].forEach((sx) => {
        rod(g, [sx * W * 0.3, hy, hz], [sx * W * 0.3, hy - 1.4, zb + 0.2], 0.36, MAT.chrome(), 10);
        sphere(g, 0.42, MAT.chrome(), sx * W * 0.3, hy, hz, 12);
        const wh = add(g, new T.CylinderGeometry(1.4, 1.4, 1.1, 24), MAT.rubber(), sx * (W / 2 - 2.6), 1.4, zb - 0.2);
        wh.rotation.z = PI / 2;
        rod(g, [sx * (W / 2 - 3.3), 1.4, zb - 0.2], [sx * (W / 2 - 1.9), 1.4, zb - 0.2], 0.4, MAT.chrome(), 10);
        cyl(g, 0.7, 0.85, ft, MAT.rubber(), sx * (W / 2 - 2), 0, zf - 1.6, 16);
        [-1, 1].forEach((sz) => sphere(g, 0.22, MAT.chrome(), sx * (W / 2 - 1.5), h + 0.02, (zf + zb) / 2 + sz * (zf - zb) * 0.3, 8));
      });
      jackPlate(g, 0, h * 0.34, zb);
    },
  });

  /* SVT-style valve head, or a slim modern one when it is low */
  S.define('bass-head', {
    build(g, o, w, h, d) {
      const front = 0.8, back = 0.25;
      const D = d - front - back, zc = (back - front) / 2, z = zc + D / 2 + 0.02;
      const badgeText = bt(o, 'Bampeg');
      if (h < 8) {
        const ft = 0.35, pw = w - 2.2, ph = h - ft - 0.9;
        const py = ft + (h - ft) / 2;
        rbox(g, w - 0.8, h - ft - 0.2, D, 0.3, std(0x17181b, 0.42, 0.45, { key: 'headSteel' }), 0, py, zc);
        const n = o.knobs || 7;
        const x0 = -pw * 0.14, x1 = pw * 0.36;
        paintedFace(g, pw, ph, 'slimPanel|' + pw.toFixed(1) + '|' + ph.toFixed(1) + '|' + (badgeText || ''), 44, (c, cw, ch, px) => {
          c.fillStyle = '#c3c6cb';
          c.fillRect(0, 0, cw, ch);
          for (let y = 0; y < ch; y += 2) {
            c.fillStyle = `rgba(255,255,255,${((y * 11) % 5) / 14})`;
            c.fillRect(0, y, cw, 1);
          }
          c.fillStyle = '#17181b';
          c.fillRect(0, ch - 0.45 * px, cw, 0.45 * px);
          ['GAIN', 'BASS', 'LO MID', 'HI MID', 'FREQ', 'TREBLE', 'MASTER'].forEach((t, i) => lettering(c, cw, ch, px, t, x0 + ((x1 - x0) * i) / 6, -ph * 0.3, 0.3, '#17181b', '800 {s}px Helvetica, Arial, sans-serif'));
          if (badgeText) lettering(c, cw, ch, px, badgeText, -pw * 0.31, 0.1, ph * 0.34, '#101114', 'italic 700 {s}px SPBampeg,"Trebuchet MS",sans-serif', pw * 0.24);
        }, 0, py, z, { rough: 0.3, metal: 0.6 });
        knobs(g, n, x0, x1, py + ph * 0.12, z, 'cap', Math.min(0.62, ph * 0.2), 9);
        jack(g, -pw * 0.46, py - ph * 0.04, z);
        jewel(g, pw * 0.455, py + ph * 0.12, z, 0x3aa0ff);
        [-1, 1].forEach((sx) => rbox(g, 0.9, h - ft, D + 0.5, 0.35, MAT.rubber(), sx * (w / 2 - 0.45), py, zc + 0.2));
        for (let i = -6; i <= 6; i++) box(g, 0.35, 0.06, D * 0.55, MAT.black(), i * w * 0.055, h - 0.09, zc);
        feet(g, w - 0.6, zc - D / 2, zc + D / 2, ft);
        return;
      }
      const tol = covering();
      const W = w - 0.7, ft = 0.5;
      rbox(g, W, h - ft, D, 0.6, tol, 0, ft + (h - ft) / 2, zc);
      // black faceplate across the top
      const pw = W - 2, ph = (h - ft) * 0.36, py = h - 0.75 - ph / 2;
      const x0 = -pw * 0.3, x1 = pw * 0.14;
      paintedFace(g, pw, ph, 'svtPanel|' + pw.toFixed(1) + '|' + ph.toFixed(1), 44, (c, cw, ch, px) => {
        c.fillStyle = '#0d0e10';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#cdd0d5';
        c.lineWidth = 3;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        ['GAIN', 'BASS', 'MIDRANGE', 'FREQ', 'TREBLE', 'MASTER'].forEach((t, i) => lettering(c, cw, ch, px, t, x0 + ((x1 - x0) * i) / 5, -ph * 0.3, Math.min(0.3, (x1 - x0) * 0.03), '#eceef2'));
        lettering(c, cw, ch, px, 'CLASSIC', pw * 0.26, 0, Math.min(0.75, pw * 0.033), '#eceef2', 'italic 800 {s}px Helvetica, Arial, sans-serif');
        lettering(c, cw, ch, px, 'STANDBY', pw * 0.375, -ph * 0.33, 0.27, '#eceef2');
        lettering(c, cw, ch, px, 'POWER', pw * 0.45, -ph * 0.33, 0.27, '#eceef2');
      }, 0, py, z, { rough: 0.32, metal: 0.2 });
      knobs(g, 6, x0, x1, py + ph * 0.1, z, 'cap', Math.min(0.62, ph * 0.2), 4);
      jack(g, -pw * 0.45, py + ph * 0.05, z);
      jack(g, -pw * 0.39, py + ph * 0.05, z);
      rocker(g, pw * 0.375, py + ph * 0.1, z, false);
      rocker(g, pw * 0.45, py + ph * 0.1, z, true);
      // ribbed cloth below with the plate top left
      const gw = W - 2, gh = h - ft - ph - 2, gy = ft + 0.85 + gh / 2;
      grille(g, 'ribbed', gw, gh, 0, gy, z);
      frame(g, 0, gy, z + 0.08, gw, gh, silverBead(), 0.15, 0.5);
      if (badgeText) plate(g, -gw / 2 + W * 0.17, gy + gh / 2 - Math.min(gh * 0.28, 1.5), z + 0.06, W * 0.27, Math.min(gh * 0.44, W * 0.1), badgeText);
      [-1, 1].forEach((sx) => dish(g, sx * (W / 2), h * 0.55, zc, sx));
      protectors(g, W, ft, h, zc - D / 2, zc + D / 2, 1.3, MAT.alu());
      feet(g, W, zc - D / 2, zc + D / 2, ft);
      const zk = zc - D / 2;
      plane(g, W - 5, (h - ft) * 0.45, cloth('perf', W - 5, (h - ft) * 0.45), 0, h * 0.6, zk - 0.02).rotation.y = PI;
      jackPlate(g, W * 0.2, h * 0.24, zk);
    },
  });

  /* Bass cabs, and the bass, keyboard and acoustic combos */
  function bassCab(g, o, w, h, d) {
    const tol = covering();
    const W = w - 0.7, ft = 0.6;
    const zf = d / 2 - 0.45, zb = -d / 2 + 0.3;
    chamferBox(g, W, h - ft, zf, zb, Math.min(3, (zf - zb) * 0.2), tol, ft);
    const gw = W - 1.8, gh = h - ft - 2, gy = ft + 1 + gh / 2;
    grille(g, 'weave', gw, gh, 0, gy, zf + 0.03);
    frame(g, 0, gy, zf + 0.1, gw, gh, piping(), 0.17, 0.8);
    const pw = Math.min(W * 0.34, 9);
    if (bt(o, 'Bampeg')) plate(g, -gw / 2 + pw / 2 + 0.8, gy + gh / 2 - pw * 0.2 - 0.8, zf + 0.06, pw, pw * 0.4, bt(o, 'Bampeg'));
    protectors(g, W, ft, h, zb, zf, 1.6, blackPlastic(), zf, 0, false);
    [-1, 1].forEach((sx) => dish(g, sx * (W / 2), h * 0.62, (zf + zb) / 2 + 0.3, sx));
    feet(g, W, zb, zf, ft);
    jackPlate(g, 0, h * 0.3, zb);
  }
  // a strip of small labelled controls for the top of a combo
  const topLabels = (names, pw, pd, ground, ink) => (c, cw, ch, px) => {
    c.fillStyle = ground;
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(0, ch - 4, cw, 2);
    names.forEach((t, i) => lettering(c, cw, ch, px, t, -pw * 0.4 + (pw * 0.8 * i) / (names.length - 1), -pd * 0.34, 0.27, ink));
  };
  function bassCombo(g, o, w, h, d) {
    const tol = covering();
    const W = w - 0.7, ft = 0.6, top = h - 1.5;
    const zf = d / 2 - 0.45, zb = -d / 2 + 0.3, zc = (zf + zb) / 2;
    chamferBox(g, W, top - ft, zf, zb, Math.min(3, (zf - zb) * 0.2), tol, ft);
    const gw = W - 1.6, gh = top - ft - 1.8, gy = ft + 0.9 + gh / 2;
    grille(g, 'silverline', gw, gh, 0, gy, zf + 0.03);
    frame(g, 0, gy, zf + 0.1, gw, gh, silverBead(), 0.17, 0.8);
    if (bt(o, 'Bampeg')) plate(g, -gw / 2 + W * 0.2, gy + gh / 2 - W * 0.1, zf + 0.12, W * 0.3, W * 0.12, bt(o, 'Bampeg'));
    const pw = W - 4, pd = Math.min(3.4, (zf - zb) * 0.34), names = ['GAIN', 'DRIVE', 'BASS', 'LO MID', 'HI MID', 'TREBLE', 'MASTER'];
    const p = topPanel(g, top, zb + pd / 2 + 0.9, pw, pd, topLabels(names, pw, pd, '#202124', '#e8e8ea'), 'bcPanel|' + pw.toFixed(1) + '|' + pd.toFixed(1), 0.16);
    knobs(p, 7, -pw * 0.4, pw * 0.4, 0.25, 0.02, 'cap', Math.min(0.55, pw * 0.033), 6);
    strap(g, 0, top, zc + (zf - zb) * 0.22, Math.min(9, W * 0.4));
    protectors(g, W, ft, top, zb, zf, 1.5, MAT.alu(), zf, 0, false);
    [-1, 1].forEach((sx) => dish(g, sx * (W / 2), h * 0.55, zc, sx));
    feet(g, W, zb, zf, ft);
    jackPlate(g, 0, h * 0.3, zb);
  }
  // a perforated steel front: the speaker and horn show faintly through the holes
  function keysGrille(g, w, h, y) {
    paintedFace(g, w, h, 'keysGrille|' + w.toFixed(1) + '|' + h.toFixed(1), 32, (c, cw, ch, px) => {
      const metal = c.createLinearGradient(0, 0, cw, ch);
      metal.addColorStop(0, '#3c3d43');
      metal.addColorStop(0.45, '#55565e');
      metal.addColorStop(1, '#34353a');
      c.fillStyle = metal;
      c.fillRect(0, 0, cw, ch);
      const cx = cw / 2, cy = ch * 0.62, R = Math.min(cw * 0.42, ch * 0.34);
      const hornW = cw * 0.34, hornY = ch * 0.2, hornH = ch * 0.11;
      const step = 0.26 * px, hole = 0.09 * px;
      for (let j = 0, v = step / 2; v < ch; j++, v += step * 0.87)
        for (let u = j % 2 ? step : step / 2; u < cw; u += step) {
          const q = Math.hypot(u - cx, v - cy) / R;
          let shade = '#050506';
          if (q < 0.28) shade = '#3a3b41';
          else if (q < 0.82) shade = '#1d1e22';
          else if (q < 1) shade = '#34353b';
          if (Math.abs(u - cx) < hornW / 2 && Math.abs(v - hornY) < hornH / 2) shade = '#2b2c31';
          c.fillStyle = shade;
          c.beginPath();
          c.arc(u, v, hole, 0, PI * 2);
          c.fill();
        }
    }, 0, y, 0.04, { rough: 0.4, metal: 0.5 });
  }
  // keyboard combo: the front leans back behind a steel grille
  function keysCombo(g, o, w, h, d) {
    const tol = covering(0x1d1d20);
    const W = w - 0.7, ft = 0.6, top = h - 0.9;
    const zf = d / 2 - 0.45, zb = -d / 2 + 0.3, zc = (zf + zb) / 2;
    const lean = Math.min(2.2, (zf - zb) * 0.14);
    softProfile(g, [[zf, ft], [zf - lean, top], [zb + 2.4, top], [zb, top - 2.4], [zb, ft]], W, tol, 0.5);
    const tilt = Math.atan2(lean, top - ft), L = Math.hypot(lean, top - ft);
    const face = new T.Group();
    face.position.set(0, ft, zf);
    face.rotation.x = -tilt;
    g.add(face);
    const gw = W - 2, gh = L - 2.2, gy = 1.1 + gh / 2;
    keysGrille(face, gw, gh, gy);
    frame(face, 0, gy, 0.12, gw, gh, blackPlastic(), 0.36, 0.9);
    plate(face, 0, gy + gh / 2 - 1.5, 0.08, Math.min(7, W * 0.4), 1.6, 'KEYS', 'sans');
    const pw = W - 3, pd = Math.min(5, (zf - lean - zb) * 0.46), names = ['CH 1', 'CH 2', 'CH 3', 'AUX', 'BASS', 'MID', 'TREBLE', 'MASTER'];
    const p = topPanel(g, top, zb + pd / 2 + 1.1, pw, pd, topLabels(names, pw, pd, '#2b2d31', '#e8e8ea'), 'kbPanel|' + pw.toFixed(1) + '|' + pd.toFixed(1), 0.16);
    knobs(p, 8, -pw * 0.4, pw * 0.4, -pd * 0.06, 0.02, 'cap', Math.min(0.55, pw * 0.03), 8);
    knobs(p, 8, -pw * 0.4, pw * 0.4, pd * 0.28, 0.02, 'plain', Math.min(0.42, pw * 0.024), 12);
    [-1, 1].forEach((sx) => [ft + 0.75, top - 0.75].forEach((y) => protector(g, sx * (W / 2 - 0.7), y, zf - lean * ((y - ft) / (top - ft)) - 0.75, 1.7, blackPlastic(), 1).rotation.x = -tilt));
    [-1, 1].forEach((sx) => dish(g, sx * (W / 2), h * 0.55, zc - 0.5, sx));
    feet(g, W, zb, zf, ft);
    jackPlate(g, 0, h * 0.3, zb);
  }
  // small brown acoustic combo: a tan control strip over a dark brown cloth, leaning back
  function acousticCombo(g, o, w, h, d) {
    const tol = covering(0x43271a);
    const ft = 0.5, top = h - 1.4;
    const zf = d / 2 - 0.65, zb = -d / 2 + 0.3, zc = (zf + zb) / 2;
    const lean = Math.min(1.3, (zf - zb) * 0.13);
    softProfile(g, [[zf, ft], [zf - lean, top], [zb, top], [zb, ft]], w, tol, 0.9);
    const tilt = Math.atan2(lean, top - ft), L = Math.hypot(lean, top - ft);
    const face = new T.Group();
    face.position.set(0, ft, zf);
    face.rotation.x = -tilt;
    g.add(face);
    const gw = w - 2, ph = Math.min(2.8, L * 0.2), py = L - 0.9 - ph / 2;
    const names = ['GAIN', 'LOW', 'HIGH', 'GAIN', 'LOW', 'HIGH', 'REVERB', 'VOLUME'];
    paintedFace(face, gw, ph, 'aaPanel|' + gw.toFixed(1) + '|' + ph.toFixed(1), 44, (c, cw, ch, px) => {
      c.fillStyle = '#d2b47a';
      c.fillRect(0, 0, cw, ch);
      names.forEach((t, i) => lettering(c, cw, ch, px, t, -gw * 0.42 + (gw * 0.84 * i) / (names.length - 1), -ph * 0.33, 0.27, '#2a1a0a'));
    }, 0, py, 0.03, { rough: 0.35, metal: 0.3 });
    knobs(face, names.length, -gw * 0.42, gw * 0.42, py + ph * 0.13, 0.03, 'plain', Math.min(0.5, gw * 0.038), 10);
    const gh = L - ph - 2.3, gy = 0.9 + gh / 2;
    grille(face, 'coffee', gw, gh, 0, gy, 0.04);
    frame(face, 0, gy, 0.1, gw, gh, goldBead(), 0.11, 0.7);
    badge(face, 'ACOUSTIC', 'sans', w * 0.4, w * 0.07, 0, gy + gh / 2 - w * 0.085, 0.14);
    strap(g, 0, top, zc - lean * 0.3, Math.min(7.5, w * 0.48));
    feet(g, w, zb, zf, ft);
    jackPlate(g, 0, h * 0.3, zb);
  }
  S.define('cab-generic', {
    build(g, o, w, h, d) {
      if (!o.combo) return bassCab(g, o, w, h, d);
      if (o.kind === 'bass') return bassCombo(g, o, w, h, d);
      if (o.kind === 'acoustic') return acousticCombo(g, o, w, h, d);
      return keysCombo(g, o, w, h, d);
    },
  });

  /* A vintage piggyback: a blackface head on its own tall cab */
  S.define('piggyback', {
    build(g, o, w, h, d) {
      const tol = covering();
      const ft = 0.55, front = 0.8, back = 0.3;
      const D = d - front - back, zc = (back - front) / 2, z = zc + D / 2 + 0.02;
      const hh = Math.min(9.5, h * 0.24), ch = h - hh - 1.5;
      const W = w - 0.7;
      rbox(g, W, ch - ft, D, 0.8, tol, 0, ft + (ch - ft) / 2, zc);
      const gw = W - 2, gh = ch - ft - 1.8, gy = ft + 0.9 + gh / 2;
      silverFront(g, o, W * 1.1, gw, gh, gy, z);
      protectors(g, W, ft, ch, zc - D / 2, zc + D / 2, 1.5, MAT.alu());
      [-1, 1].forEach((sx) => dish(g, sx * (W / 2), ch * 0.62, zc, sx));
      feet(g, W, zc - D / 2, zc + D / 2, ft);
      jackPlate(g, 0, ch * 0.3, zc - D / 2);
      // the head, sitting on top
      const hw = W * 0.94, hy = ch;
      const hz = zc + (D * 0.9) / 2 + 0.02, ph = hh * 0.34, hh2 = hh - 0.35;
      rbox(g, hw, hh2, D * 0.9, 0.7, tol, 0, hy + 0.35 + hh2 / 2, zc);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.6, 0.7, 0.35, MAT.rubber(), sx * (hw / 2 - 1.6), hy, zc + sz * D * 0.3, 12)));
      blackFace(g, { knobs: 8 }, hw, ph, hy + hh - 0.85 - ph / 2, hz);
      const sh = hh - ph - 1.9;
      grille(g, 'silver', hw - 2, sh, 0, hy + 0.85 + sh / 2, hz);
      frame(g, 0, hy + 0.85 + sh / 2, hz + 0.08, hw - 2, sh, silverBead(), 0.08, 0.3);
      strap(g, 0, hy + hh, zc, 8);
    },
  });

  /* ------------------------------------------- how a guitar combo stands */

  // Mike, 28 Dec: flat on the floor, tilted back on its legs, on a tilt stand,
  // or on a flight case, flat or tilted back. o.stance says which and o.body
  // is the amp's own [w, h, d]; the item's size is all of it together.
  const TILT = (28 * PI) / 180, CASE_H = 18, LIFT = 9;
  const C = Math.cos(TILT), N = Math.sin(TILT);
  // how high a tilted amp reaches, and how far behind and ahead of its back
  // bottom edge
  const leant = (h, d) => ({ h: h * C + d * N, back: h * N, front: d * C });
  function stanceSize(how, w, h, d) {
    const t = leant(h, d);
    if (how === 'tilt') return [w + 1, t.h, t.back + t.front + 1];
    if (how === 'stand') return [w + 1, LIFT + t.h, t.back + t.front + 2];
    if (how === 'case') return [w + 3, CASE_H + h, d + 3];
    if (how === 'casetilt') return [w + 3, CASE_H + t.h, Math.max(d + 3, t.back + t.front + 2)];
    return [w, h, d];
  }
  S.ampStance = { size: stanceSize, TILT, CASE_H, LIFT, leant };
  // a point of the tilted amp: y up it and z forward from its back face
  const tipped = (y, z, zp, y0) => [y0 + y * C + z * N, zp - y * N + z * C];

  // the chrome legs off its sides, reaching the floor behind
  function tiltLegs(g, w, h, d, zp, y0) {
    const [ay, az] = tipped(h * 0.56, d * 0.6, zp, y0);
    const bz = zp - leant(h, d).back * 0.85;
    [-1, 1].forEach((sx) => {
      const x = sx * (w / 2 + 0.22);
      rod(g, [x, ay, az], [x, y0 + 0.35, bz], 0.22, MAT.chrome(), 10);
      sphere(g, 0.38, MAT.chrome(), x, ay, az, 12);
      sphere(g, 0.35, MAT.rubber(), x, y0 + 0.35, bz, 12);
    });
  }
  // a folding tilt stand: two crossed frames, arms under the amp and up its back
  function tiltStand(g, w, h, d, zp) {
    const t = leant(h, d), x0 = w / 2 - 1.6;
    const steel = MAT.black(), r = 0.45;
    const at = (x, y, z) => { const [ty, tz] = tipped(y, z, zp, LIFT); return [x, ty, tz]; };
    const front = zp + t.front + 0.6, back = zp - t.back * 0.75;
    [-x0, x0].forEach((x) => {
      const corner = at(x, -0.45, -0.45), lip = at(x, -0.45, d + 0.45);
      rod(g, corner, lip, r, steel, 10); // the arm under it
      rod(g, lip, at(x, 1.7, d + 0.45), r, steel, 10); // turned up so it can't slide off
      rod(g, corner, at(x, h * 0.55, -0.45), r, steel, 10); // and the one up its back
      rod(g, at(x, -0.45, d * 0.7), [x, 0.5, back], r, steel, 10); // the crossed legs
      rod(g, corner, [x, 0.5, front], r, steel, 10);
      [back, front].forEach((z) => sphere(g, 0.62, MAT.rubber(), x, 0.55, z, 12));
      sphere(g, 0.4, MAT.rubber(), ...at(x, 1.7, d + 0.45), 10);
    });
    [back, front].forEach((z) => rod(g, [-x0, 0.5, z], [x0, 0.5, z], r, steel, 10));
    rod(g, at(-x0, h * 0.55, -0.45), at(x0, h * 0.55, -0.45), r, steel, 10);
  }
  function standing(g, o, w, h, d, build, pose) {
    const [bw, bh, bd] = Array.isArray(o.body) && o.body.length === 3 ? o.body.map(Number) : [w, h, d];
    const size = stanceSize(o.stance, bw, bh, bd);
    const root = new T.Group();
    root.scale.set(w / size[0], h / size[1], d / size[2]);
    g.add(root);
    // its own legs are folded out (drawn here) when it is tipped on them
    const plain = { ...o, stance: '', legs: o.legs && o.stance !== 'tilt' && o.stance !== 'casetilt' };
    const onCase = o.stance === 'case' || o.stance === 'casetilt';
    const amp = new T.Group();
    if (o.stance === 'case') {
      amp.position.y = CASE_H;
      root.add(amp);
    } else {
      // tipped back about its back bottom edge
      const t = leant(bh, bd), y0 = o.stance === 'stand' ? LIFT : o.stance === 'casetilt' ? CASE_H : 0;
      const zp = o.stance === 'tilt' ? (t.back + 1 - t.front) / 2 : (t.back - t.front) / 2;
      const pivot = new T.Group();
      pivot.position.set(0, y0, zp);
      pivot.rotation.x = -TILT;
      root.add(pivot);
      amp.position.z = bd / 2;
      pivot.add(amp);
      if (o.stance === 'stand') tiltStand(root, bw, bh, bd, zp);
      else tiltLegs(root, bw, bh, bd, zp, y0);
    }
    build(amp, plain, bw, bh, bd, pose);
    if (onCase) {
      const trunk = new T.Group();
      root.add(trunk);
      S.registry.trunk.build(trunk, { castors: false }, size[0], CASE_H, size[2]);
    }
  }
  ['combo-blackface', 'combo-ac30', 'cab-generic'].forEach((id) => {
    const model = S.registry[id], build = model.build;
    model.build = (g, o, w, h, d, pose) => (o.stance && (id !== 'cab-generic' || (o.combo && o.kind === 'acoustic')) ? standing(g, o, w, h, d, build, pose) : build(g, o, w, h, d, pose));
  });
})();
