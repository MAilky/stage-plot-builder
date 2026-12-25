/*
 * DJ gear drawn in code: players, mixers, all-in-one systems and turntables.
 * Sizes are the makers' published W x D x H in mm. Original artwork only:
 * no maker photos, renders or logos, and model names are plain text.
 *
 * Each unit is authored in mm with the DJ's edge at +z. Flat or sloping
 * panels are laid out from above with the desk painter (see consoles.js),
 * which also places the knobs, fader caps and screens in 3D. Jog wheels,
 * levers, pads, buttons and tonearms are solid parts added on top.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const T = window.THREE;
  const { mm, std, MAT, add, rbox, canvasTex, M } = S.util;
  const kit = S.consoleKit;
  const PI = Math.PI;

  /* ------------------------------------------------------------ shapes */

  const GEO = new Map();
  const geo = (key, make) => {
    let g = GEO.get(key);
    if (!g) GEO.set(key, (g = make()));
    return g;
  };
  // a cylinder standing on the panel (deck-local: z is up), radius r, height h
  const disc = (g, r, h, mat, x, y, z, seg = 40, rTop = r) =>
    add(g, geo(`cy|${r}|${rTop}|${h}|${seg}`, () => new T.CylinderGeometry(rTop, r, h, seg).rotateX(PI / 2)), mat, x, y, z + h / 2);
  // a rounded block standing on the panel
  const block = (g, w, d, h, r, mat, x, y, z) => rbox(g, w, d, h, r, mat, x, y, z + h / 2);
  const ring = (g, r, tube, mat, x, y, z) => add(g, geo(`to|${r}|${tube}`, () => new T.TorusGeometry(r, tube, 8, 96)), mat, x, y, z);
  const face = (g, r, mat, x, y, z) => add(g, geo(`ci|${r}`, () => new T.CircleGeometry(r, 96)), mat, x, y, z);

  const paint = (col, rough = 0.45, metal = 0.25) => std(col, rough, metal, { key: `dj${col}${rough}${metal}` });
  const shadeHex = (col, k) => (Math.round(((col >> 16) & 255) * k) << 16) | (Math.round(((col >> 8) & 255) * k) << 8) | Math.round((col & 255) * k);
  const lamp = (col, i = 0.9) => std(shadeHex(col, Math.max(0.12, 1 - i)), 0.5, 0, { emissive: col, emissiveIntensity: i, key: `djl${col}${i}` });
  const picture = (key, w, h, draw, opts = {}) =>
    M('djp|' + key, () => {
      const t = canvasTex('djp|' + key, w, h, draw);
      return new T.MeshStandardMaterial({ map: t, roughness: opts.rough != null ? opts.rough : 0.4, metalness: opts.metal || 0.1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: opts.glow != null ? opts.glow : 0.14, transparent: !!opts.alpha, depthWrite: !opts.alpha });
    });

  /* ------------------------------------------------------------- parts */

  // Solid parts a panel layout asks for with P.extra, in deck-local mm.
  const PART = {
    // round push button: a skirt, a cap and a lit rim
    button(g, p, x, y) {
      disc(g, p.r * 1.16, 1.4, paint(0x0a0a0b, 0.6), x, y, 0.8);
      disc(g, p.r, p.h || 4, p.glow ? lamp(p.col, p.glow) : paint(p.col || 0x2a2c31, 0.35, 0.4), x, y, 1.2, 36, p.r * 0.94);
      if (p.lit) ring(g, p.r * 1.06, Math.max(0.7, p.r * (p.band || 0.07)), lamp(p.lit), x, y, 2.3);
      if (p.icon) face(g, p.r * (p.metal ? 0.86 : 0.72), picture(`icon|${p.icon}|${p.fg || ''}|${p.col || ''}|${p.metal || ''}`, 64, 64, (c) => icon(c, p.icon, p.fg || '#e8e8e8', p.col || 0x2a2c31, p.metal)), x, y, 1.2 + (p.h || 4) + 0.15);
    },
    // rubber performance pad, backlit
    pad(g, p, x, y) {
      block(g, p.w + 2, p.h + 2, 1.6, 1.4, paint(0x070708, 0.7), x, y, 0.6);
      if (p.rim) {
        // lit round the edge, dark in the middle
        block(g, p.w, p.h, 3, 1.6, lamp(p.rim, 0.75), x, y, 1.2);
        block(g, p.w - 3.2, p.h - 3.2, 3.4, 1.2, paint(0x141518, 0.85, 0), x, y, 1.2);
        return;
      }
      block(g, p.w, p.h, 3.4, 1.6, std(p.col || 0x2b2d33, 0.75, 0, { emissive: p.glow || 0x000000, emissiveIntensity: p.glow ? 0.55 : 0, key: `djpad${p.col}${p.glow}` }), x, y, 1.2);
    },
    // a lit square button with its legend (CUE, BEAT FX and the like)
    lit(g, p, x, y) {
      const h = p.th || 2.4, glow = p.glow != null ? p.glow : 0.75;
      block(g, p.w + 1.4, p.h + 1.4, 1, 1, paint(0x070708, 0.7), x, y, 0.6);
      block(g, p.w, p.h, h, 0.9, std(shadeHex(p.col, 1 - 0.7 * glow), 0.45, 0.1, { emissive: p.col, emissiveIntensity: glow, key: `djlit${p.col}${glow}` }), x, y, 0.9);
      if (p.rim) block(g, p.w - 1.6, p.h - 1.6, 0.3, 0.6, paint(p.rim, 0.45, 0.2), x, y, 0.9 + h - 0.1);
      if (p.label) legend(g, p.label, p.fg || '#101012', Math.min(p.w * 0.92, p.h * 1.9 * Math.max(1, p.label.length / 3.2)), p.h * 0.9, x, y, 0.9 + h + 0.35);
    },
    // a socket on the top: a chrome or gold collar round a hole
    jack(g, p, x, y) {
      disc(g, p.r, 2, p.gold ? paint(0xd9a842, 0.3, 0.9) : p.chrome ? paint(0xc6cad1, 0.25, 0.9) : paint(0x2a2b30, 0.35, 0.6), x, y, 0.4, 32);
      disc(g, p.r * 0.56, 0.4, paint(0x040405, 0.9, 0), x, y, 2.3, 24);
    },
    // a plastic key with a light strip (hot cues, beat buttons)
    key(g, p, x, y) {
      block(g, p.w + 1.6, p.h + 1.6, 1.2, 1.2, paint(0x070708, 0.7), x, y, 0.6);
      block(g, p.w, p.h, p.th || 3.2, 1, paint(p.col || 0x222429, 0.4, 0.3), x, y, 1);
      if (p.lit) block(g, p.w * 0.72, Math.max(1.2, p.h * 0.13), 0.5, 0.2, lamp(p.lit, 0.95), x, y - p.h * 0.22, 1 + (p.th || 3.2));
      if (p.label) {
        const s = p.h * 0.42, bg = (p.col || 0x222429).toString(16).padStart(6, '0');
        add(g, geo(`pl|${s}`, () => new T.PlaneGeometry(s, s)), picture(`keylabel|${p.label}|${p.fg}|${bg}`, 32, 32, (c) => {
          c.fillStyle = '#' + bg;
          c.fillRect(0, 0, 32, 32);
          c.fillStyle = p.fg || '#e8e8e8';
          c.font = 'bold 27px Arial, sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(p.label, 16, 17);
        }, { rough: 0.45, glow: 0.35 }), x - p.w * 0.33, y + p.h * 0.2, 1 + (p.th || 3.2) + 0.12);
      }
    },
    // a thin metal hoop, round an encoder or a knob
    hoop(g, p, x, y) {
      ring(g, p.r, p.tube || 0.8, paint(p.col || 0xc9ccd2, 0.22, 0.9), x, y, p.z || 2.2);
    },
    // the thumb piece of a slide switch
    nub(g, p, x, y) {
      block(g, p.w, p.h, p.th || 5, 0.8, paint(p.col || 0x2b2d32, 0.35, 0.5), x, y, 0.6);
      block(g, p.w * 0.16, p.h * 0.8, 0.6, 0.2, paint(0x8d9198, 0.3, 0.8), x, y, 0.6 + (p.th || 5));
    },
    // a lever switch on a hex bush; dir tips it (-1 back/left, 1 front/right)
    lever(g, p, x, y) {
      disc(g, p.r || 4.2, 2.6, MAT.chrome(), x, y, 0.9, 6);
      disc(g, (p.r || 4.2) * 0.6, 1.4, MAT.chrome(), x, y, 3.4, 16);
      const pivot = new T.Group();
      pivot.position.set(x, y, 3.6);
      const tip = (p.dir || 0) * 0.42;
      if (p.across) pivot.rotation.y = tip;
      else pivot.rotation.x = tip;
      g.add(pivot);
      const len = p.len || 11;
      disc(pivot, 1.5, len, MAT.chrome(), 0, 0, 0, 14, 1.9);
      add(pivot, geo('ball2', () => new T.SphereGeometry(2.3, 16, 10)), p.tip ? paint(p.tip, 0.35) : MAT.chrome(), 0, 0, len);
    },
    // a big knob with a knurled skirt (filter sweeps, browse encoders)
    dial(g, p, x, y) {
      const h = p.h || p.r * 1.2;
      disc(g, p.r * 1.14, 1.6, paint(0x08090a, 0.6), x, y, 0.8);
      disc(g, p.r, h * 0.45, paint(p.body || 0x1b1c20, 0.5, 0.35), x, y, 1.6, 48);
      disc(g, p.r * 0.86, h * 0.55, paint(p.top || 0x2d2f35, 0.3, 0.6), x, y, 1.6 + h * 0.45, 48, p.r * 0.78);
      if (p.cap) disc(g, p.r * 0.56, 0.6, paint(p.cap, 0.25, 0.85), x, y, 1.6 + h, 40);
      const n = Math.max(24, Math.round(p.r * 3));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * PI;
        const m = block(g, 1, 1, h * 0.42, 0.3, paint(0x101113, 0.5, 0.3), x + Math.cos(a) * p.r, y + Math.sin(a) * p.r, 1.7);
        m.rotation.z = a;
      }
      const ang = p.ang || 0;
      const mark = block(g, Math.max(1.2, p.r * 0.09), p.r * 0.7, 0.5, 0.2, paint(p.ptr || 0xf4f4f4, 0.4, 0), x - Math.sin(ang) * p.r * 0.42, y + Math.cos(ang) * p.r * 0.42, 1.6 + h + (p.cap ? 0.6 : 0));
      mark.rotation.z = ang;
    },
    // a jog wheel: a rim standing proud, its face and centre display painted
    jog(g, p, x, y) {
      const r = p.r, J = JOGS[p.style] || JOGS.cdj3000;
      disc(g, r * 1.05, 1.2, paint(0x050506, 0.7), x, y, 0.4, 96);
      if (p.ring) ring(g, r * 1.03, 1, lamp(p.ring, 0.8), x, y, 1.8);
      // the wheel itself, brushed aluminium or black round the edge
      disc(g, r, J.h || 11, paint(J.side || 0xa6aab0, 0.3, 0.9), x, y, 1, 128, r * 0.99);
      const top = 1 + (J.h || 11);
      face(g, r * 0.992, picture(`jog|${p.style}`, 1024, 1024, (c, w) => J.face(c, w / 2), { rough: 0.34, metal: 0.3, glow: 0.04 }), x, y, top + 0.05);
      const rim = J.rim || [0.975];
      rim.forEach((k, i) => ring(g, r * k, i ? 0.7 : 1.3, MAT.chrome(), x, y, top));
      // centre display under its glass
      const sr = r * J.disp;
      disc(g, sr * 1.03, 1, paint(0x050608, 0.15, 0.4), x, y, top, 72);
      face(g, sr, picture(`jogscreen|${p.style}`, 512, 512, (c, w) => J.screen(c, w / 2), { glow: 0.8, rough: 0.2 }), x, y, top + 1.05);
    },
  };

  /* ---------------------------------------------------------- jog faces */

  // canvas helpers: all radii are fractions of R, the centre at (R, R)
  const circ = (c, R, r, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(R, R, r * R, 0, 2 * PI);
    c.fill();
  };
  const hoop = (c, R, r, col, w, a0 = 0, a1 = 2 * PI) => {
    c.strokeStyle = col;
    c.lineWidth = w * R;
    c.beginPath();
    c.arc(R, R, r * R, a0, a1);
    c.stroke();
  };
  const grooves = (c, R, r0, r1, step = 4) => {
    for (let rr = r0 * R; rr < r1 * R; rr += step) {
      c.strokeStyle = rr % (step * 3) < step ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.35)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(R, R, rr, 0, 2 * PI);
      c.stroke();
    }
  };
  const gloss = (c, R, r, a) => {
    if (!c.createConicGradient) return;
    const g = c.createConicGradient(2.2, R, R);
    [[0, 0], [0.09, a], [0.2, 0], [0.5, 0], [0.59, a * 0.7], [0.7, 0], [1, 0]].forEach(([t, v]) => g.addColorStop(t, `rgba(255,255,255,${v})`));
    c.fillStyle = g;
    c.beginPath();
    c.arc(R, R, r * R, 0, 2 * PI);
    c.fill();
  };
  // the deep finger dimples round a Pioneer wheel
  function dimples(c, R, n, rm, rx, ry, dots) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + PI / n;
      c.save();
      c.translate(R + Math.cos(a) * rm * R, R + Math.sin(a) * rm * R);
      c.rotate(a + PI / 2);
      const g = c.createLinearGradient(0, -ry * R, 0, ry * R);
      g.addColorStop(0, '#05060a');
      g.addColorStop(0.55, '#14161a');
      g.addColorStop(1, '#4b4f58');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(0, 0, rx * R, ry * R, 0, 0, 2 * PI);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.22)';
      c.lineWidth = R * 0.007;
      c.stroke();
      c.restore();
      if (dots) {
        const b = a + PI / n;
        dots.forEach((dr) => {
          c.fillStyle = '#3f4248';
          c.beginPath();
          c.arc(R + Math.cos(b) * dr * R, R + Math.sin(b) * dr * R, R * 0.011, 0, 2 * PI);
          c.fill();
        });
      }
    }
  }
  const words = (c, R, list, r, size) => {
    c.font = `600 ${size * R}px Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    list.forEach(([t, deg, col]) => {
      const a = (deg * PI) / 180;
      c.save();
      c.translate(R + Math.cos(a) * r * R, R + Math.sin(a) * r * R);
      c.rotate(Math.sin(a) < 0 ? a + PI / 2 : a - PI / 2);
      c.fillStyle = col;
      c.fillText(t, 0, 0);
      c.restore();
    });
  };

  // a made-up sleeve for the artwork screens
  function artwork(c, R, r) {
    c.save();
    c.beginPath();
    c.arc(R, R, r * R, 0, 2 * PI);
    c.clip();
    const g = c.createLinearGradient(R - r * R, R - r * R, R + r * R, R + r * R);
    g.addColorStop(0, '#f0187c');
    g.addColorStop(0.55, '#7b1d6f');
    g.addColorStop(1, '#ff9a1f');
    c.fillStyle = g;
    c.fillRect(0, 0, 2 * R, 2 * R);
    c.fillStyle = 'rgba(15,6,30,0.55)';
    c.beginPath();
    c.ellipse(R - r * R * 0.4, R + r * R * 0.35, r * R * 0.75, r * R * 0.45, 0.6, 0, 2 * PI);
    c.fill();
    c.fillStyle = '#fff';
    c.font = `bold ${r * R * 0.2}px Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('NIGHT DRIVE', R, R + r * R * 0.02);
    c.fillStyle = '#ffd23a';
    c.font = `bold ${r * R * 0.14}px Arial, sans-serif`;
    c.fillText('AFTER HOURS EP', R, R - r * R * 0.22);
    c.restore();
  }

  const dimpleRing = (c, R, inner) => {
    circ(c, R, 1, '#202227');
    for (let i = 0; i < 40; i++) hoop(c, R, inner + ((1 - inner) * i) / 40, i % 2 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.12)', 0.006);
  };

  // face(c, R) paints the wheel, screen(c, R) the display (R is its own radius)
  const JOGS = {
    cdj3000: {
      disp: 0.318,
      face(c, R) {
        dimpleRing(c, R, 0.72);
        dimples(c, R, 24, 0.835, 0.078, 0.066, [0.765, 0.905]);
        circ(c, R, 0.71, '#0b0c0e');
        grooves(c, R, 0.34, 0.7, 4);
        gloss(c, R, 0.7, 0.13);
      },
      screen(c, R) {
        circ(c, R, 1, '#0a0b0f');
        // blue beat bar either side of the artwork
        c.save();
        c.beginPath();
        c.arc(R, R, R * 0.95, 0, 2 * PI);
        c.clip();
        c.fillStyle = '#1683d8';
        c.fillRect(0, R * 0.63, R * 0.42, R * 0.74);
        c.fillRect(R * 1.58, R * 0.63, R * 0.42, R * 0.74);
        c.restore();
        circ(c, R, 0.7, '#dfe2e6');
        circ(c, R, 0.56, '#0a0b0f');
        hoop(c, R, 0.53, '#ee2238', 0.06, -1.15, PI * 2 - 1.45);
        hoop(c, R, 0.63, '#0a0b0f', 0.14, -1.2, -1.0);
        artwork(c, R, 0.47);
        words(c, R, [['MODE', -90, '#9aa0a8'], ['SLIP', -130, '#ff4136'], ['VINYL', -50, '#2fa8ff'], ['BEAT SYNC', 90, '#9aa0a8'], ['SYNC', 130, '#f4f6fa'], ['MASTER', 50, '#ffa21f']], 0.83, 0.09);
      },
    },
    nxs2: {
      disp: 0.37,
      face(c, R) {
        dimpleRing(c, R, 0.76);
        dimples(c, R, 24, 0.862, 0.072, 0.06, [0.8, 0.93]);
        circ(c, R, 0.755, '#0b0c0e');
        grooves(c, R, 0.38, 0.74, 5);
        gloss(c, R, 0.74, 0.12);
      },
      screen(c, R) {
        circ(c, R, 1, '#040507');
        hoop(c, R, 0.985, 'rgba(255,255,255,0.3)', 0.012);
        // the dotted position ring with its red needle
        for (let i = 0; i < 90; i++) {
          const a = -0.62 + (i / 90) * (2 * PI - 0.3);
          c.strokeStyle = '#d7dbe2';
          c.lineWidth = R * 0.008;
          c.beginPath();
          c.moveTo(R + Math.cos(a) * R * 0.31, R + Math.sin(a) * R * 0.31);
          c.lineTo(R + Math.cos(a) * R * 0.49, R + Math.sin(a) * R * 0.49);
          c.stroke();
        }
        c.fillStyle = '#ff3b30';
        c.save();
        c.translate(R, R);
        c.rotate(-0.86);
        c.fillRect(R * 0.3, -R * 0.015, R * 0.09, R * 0.03);
        c.restore();
        circ(c, R, 0.2, '#0b0d12');
        for (let i = 0; i < 8; i++) hoop(c, R, 0.18, '#e8ebf0', 0.028, (i / 8) * 2 * PI + 0.08, ((i + 1) / 8) * 2 * PI - 0.08);
        circ(c, R, 0.125, '#5d86b8');
        c.fillStyle = '#0d1524';
        c.font = `bold ${R * 0.085}px Arial, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('VINYL', R, R);
      },
    },
    // the smaller wheels of the all-in-one systems
    rx: {
      disp: 0.33,
      h: 10,
      side: 0x2a2c31,
      face(c, R) {
        dimpleRing(c, R, 0.74);
        dimples(c, R, 20, 0.848, 0.085, 0.066);
        circ(c, R, 0.735, '#0c0d10');
        grooves(c, R, 0.34, 0.72, 5);
        gloss(c, R, 0.72, 0.12);
      },
      screen(c, R) {
        circ(c, R, 1, '#06070a');
        hoop(c, R, 0.8, '#e9ecf2', 0.1, -1.2, 4.4);
        hoop(c, R, 0.8, '#e8402f', 0.1, -1.55, -1.25);
        circ(c, R, 0.62, '#10131a');
        artwork(c, R, 0.56);
      },
    },
    opus: {
      disp: 0.34,
      h: 12,
      side: 0x9a7444,
      rim: [0.972, 0.62],
      face(c, R) {
        circ(c, R, 1, '#121316');
        for (let rr = 0.64; rr < 0.95; rr += 0.012) hoop(c, R, rr, 'rgba(255,255,255,0.035)', 0.004);
        hoop(c, R, 0.955, '#b08a52', 0.035);
        circ(c, R, 0.615, '#0a0b0d');
        grooves(c, R, 0.36, 0.6, 5);
        gloss(c, R, 0.93, 0.1);
      },
      screen(c, R) {
        circ(c, R, 1, '#050609');
        hoop(c, R, 0.86, '#c9a064', 0.05);
        artwork(c, R, 0.62);
        hoop(c, R, 0.72, '#ffffff', 0.07, -1.68, -1.45);
      },
    },
  };

  function icon(c, kind, fg, bg, metal) {
    // metal caps get a turned, brushed finish
    if ((metal || ((bg >> 16) & 255) > 150) && c.createConicGradient) {
      const g = c.createConicGradient(0.6, 32, 32);
      const dark = metal === 'dark';
      (dark ? ['#4a4d55', '#141519', '#565a63', '#121317', '#45484f', '#15161a', '#4a4d55'] : ['#dde0e5', '#8b9098', '#e8ebef', '#7d828a', '#d9dce1', '#868b93', '#dde0e5']).forEach((col, i) => g.addColorStop(i / 6, col));
      c.fillStyle = g;
    } else c.fillStyle = '#' + bg.toString(16).padStart(6, '0');
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = fg;
    const tri = (x, dir) => {
      c.beginPath();
      c.moveTo(x, 22);
      c.lineTo(x + dir * 14, 32);
      c.lineTo(x, 42);
      c.fill();
    };
    const bar = (x, w = 5) => c.fillRect(x, 22, w, 20);
    const shapes = {
      play: () => (tri(14, 1), bar(34, 6), bar(44, 6)),
      prev: () => (bar(14), tri(33, -1), tri(48, -1)),
      next: () => (tri(16, 1), tri(31, 1), bar(45)),
      rew: () => (tri(31, -1), tri(47, -1)),
      ff: () => (tri(17, 1), tri(33, 1)),
      back: () => tri(39, -1),
      fwd: () => tri(25, 1),
      eject: () => {
        c.beginPath();
        c.moveTo(32, 18);
        c.lineTo(46, 34);
        c.lineTo(18, 34);
        c.fill();
        c.fillRect(18, 39, 28, 6);
      },
    };
    if (shapes[kind]) return shapes[kind]();
    const lines = kind.split('\n'), size = Math.min(19, 74 / Math.max(...lines.map((t) => t.length)));
    c.font = `bold ${size}px Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lines.forEach((t, i) => c.fillText(t, 32, 33 + (i - (lines.length - 1) / 2) * size * 1.05));
  }

  // lettering laid flat on top of a part
  function legend(g, text, fg, w, h, x, y, z) {
    const lines = text.split('\n'), cw = 256, ch = Math.max(32, Math.min(256, Math.round((256 * h) / w)));
    const mat = picture(`legend|${text}|${fg}|${ch}`, cw, ch, (c) => {
      c.clearRect(0, 0, cw, ch);
      c.fillStyle = fg;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const size = Math.min((ch * 0.74) / lines.length, (cw * 1.5) / Math.max(...lines.map((t) => t.length), 2));
      c.font = `700 ${size}px Arial, sans-serif`;
      lines.forEach((t, i) => c.fillText(t, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * size * 1.02 + size * 0.04));
    }, { alpha: true, rough: 0.5, glow: 0.3 });
    add(g, geo(`lg|${w}|${h}`, () => new T.PlaneGeometry(w, h)), mat, x, y, z);
  }

  // puts the parts a layout asked for on its panel
  function parts(g, d) {
    d.extra.forEach((p) => PART[p.t](g, p, p.x - d.w / 2, d.l / 2 - p.y));
  }

  /* ------------------------------------------------------------ bodies */

  // A panel from zFront (height yFront) back to zBack (height yBack), laid out
  // in mm from its back left corner. x is the centre, w the width.
  function panel(G, key, w, x, zFront, yFront, zBack, yBack, layout, lod) {
    const len = Math.hypot(zFront - zBack, yBack - yFront);
    return kit.deck(G, { key: 'dj|' + key, width: w, x, z1: zFront, y1: yFront - 1.1, z2: zBack, y2: yBack - 1.1, wmm: w, lmm: len, lod, ppm: Math.min(5, 2048 / w), layout, parts });
  }

  // layouts are written in the pixel positions of a top view: frame() turns
  // them into panel mm. (x0, y0) is the unit's back left corner in that
  // picture, s its pixels per mm, (ix, iy) the panel's inset from the corner.
  function frame(x0, y0, s, ix = 0, iy = 0) {
    return { x: (px) => (px - x0) / s - ix, y: (py) => (py - y0) / s - iy, l: (n) => n / s };
  }
  // the little scale dots round a knob
  function dots(P, x, y, r, col = 'rgba(230,232,236,0.75)', n = 11) {
    for (let i = 0; i < n; i++) {
      const a = PI * 0.75 + (PI * 1.5 * i) / (n - 1);
      P.dot(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, Math.max(0.35, r * 0.07), col);
    }
  }

  const INK = '#dfe2e8', DIM = '#a5abb6';

  // drawing in picture pixels on one panel
  function pen(P, F) {
    const { x, y, l } = F;
    const U = {
      x, y, l, P,
      text: (px, py, s, size = 11, col = INK, align = 'center', weight = 600) => P.text(x(px), y(py), s, l(size), col, align, weight),
      rect: (x0, y0, x1, y1, col, rad = 0) => P.rect(x(x0), y(y0), l(x1 - x0), l(y1 - y0), col, l(rad)),
      frame: (x0, y0, x1, y1, col, lw = 1.4, rad = 3) => P.frame(x(x0), y(y0), l(x1 - x0), l(y1 - y0), col, l(lw), l(rad)),
      line: (x0, y0, x1, y1, col = DIM, lw = 1.3) => P.line(x(x0), y(y0), x(x1), y(y1), col, l(lw)),
      dot: (px, py, r, col) => P.dot(x(px), y(py), l(r), col),
      arc: (px, py, r, a0, a1, col = DIM, lw = 1.4) => P.arc(x(px), y(py), l(r), col, l(lw), a0, a1),
      knob: (px, py, r, o = {}, scale) => {
        if (scale) dots(P, x(px), y(py), l(r), scale === true ? undefined : scale);
        P.knob(x(px), y(py), l(r), { body: '#0e0f11', top: '#1d1f23', ang: 0, ...o });
      },
      btn: (px, py, w, h, o = {}) => P.btn(x(px), y(py), l(w), l(h), o),
      fader: (px, py0, len, o) => P.fader(x(px), y(py0), l(len), o),
      part: (t, px, py, o = {}) => P.extra.push({ t, x: x(px), y: y(py), ...o }),
      // a round 3D button, radius in picture pixels
      button: (px, py, r, o = {}) => U.part('button', px, py, { r: l(r), ...o }),
      key: (px, py, w, h, o = {}) => U.part('key', px, py, { w: l(w), h: l(h), ...o }),
    };
    return U;
  }

  // brushed black top
  function brushed(P, col) {
    P.surface(col);
    for (let i = 0; i < P.w * 2.2; i++) {
      const x = P.r() * P.w, y = P.r() * P.l;
      P.rect(x, y, 0.25, 4 + P.r() * 16, P.r() < 0.5 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.22)');
    }
  }

  /* ----------------------------------------------- drawing on the screens */

  const gfx = {
    txt(c, x, y, s, size, col, align = 'center', weight = 600) {
      c.fillStyle = col;
      c.font = `${weight} ${size}px Arial, sans-serif`;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillText(s, x, y);
    },
    box(c, x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    edge(c, x, y, w, h, col, lw) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.strokeRect(x, y, w, h);
    },
    // a mirrored waveform; cols(u) gives the outer and inner colour at u (0..1)
    wave(c, x0, y, w, h, cols, seed, step = 0.55) {
      const r = S.util.rng(seed);
      for (let x = 0; x < w; x += step) {
        const beat = Math.pow(Math.max(0, Math.cos((x / w) * 72)), 8);
        const a = h * (0.22 + 0.45 * r() + 0.33 * beat);
        const [outer, inner] = cols(x / w);
        gfx.box(c, x0 + x, y - a, step * 0.8, a * 2, outer);
        gfx.box(c, x0 + x, y - a * 0.5, step * 0.8, a, inner);
      }
    },
  };

  /* ----------------------------------------------------------- the units */

  // id: { W, D, H, build(G, lod) }
  const UNITS = {};
  const unit = (id, W, D, H, build) => (UNITS[id] = { W, D, H, build });

  // one unit, standing on y = 0, scaled to the item's size (inches)
  function place(g, id, w, h, d, lod) {
    const u = UNITS[id];
    if (!u) return;
    const G = new T.Group();
    G.rotation.y = PI; // the DJ stands upstage, facing the audience
    G.scale.set(w / u.W, h / u.H, d / u.D);
    g.add(G);
    u.build(G, lod);
  }
  const at = (g, id, x, y, z, lod) => {
    const u = UNITS[id];
    const s = new T.Group();
    s.position.set(x, y, z);
    g.add(s);
    place(s, id, mm(u.W), mm(u.H), mm(u.D), lod);
    return s;
  };

  S.djKit = { UNITS, unit, panel, place, at, frame, dots, pen, brushed, legend, gfx, PART, paint, lamp, picture, disc, block, ring, face, jog: { JOGS, circ, hoop, grooves, gloss, dimples, words, artwork } };

  const model = (pick) => ({ faceBack: true, lod: true, build: (g, o, w, h, d) => place(g, pick(o), w, h, d, o.lod || 'full') });
  S.define('dj', model((o) => o.unit));
  // the names saved plots and the generic list items use
  S.define('cdj', model((o) => o.unit || 'cdj3000'));
  S.define('djmixer', model((o) => o.unit || 'djm900'));
  S.define('turntable', model((o) => o.unit || 'sl1200mk7'));
  S.define('djcontroller', model((o) => o.unit || 'ddjflx10'));

  // A booth: a draped table with players either side of the mixer.
  S.define('djsetup', {
    faceBack: true,
    lod: true,
    build(g, o, w, h, d) {
      const lod = o.lod || 'full';
      const th = h - 6;
      const top = std(0x141414, 0.8, 0, { key: 'djTable' });
      S.util.boxB(g, w, 1.5, d, top, 0, th - 1.5, 0);
      S.util.boxB(g, w, th - 1.5, 0.5, std(0x121212, 1, 0, { key: 'drape' }), 0, 0, d / 2 - 0.3);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => S.util.cyl(g, 0.8, 0.8, th - 1.5, MAT.satin(), sx * (w / 2 - 3), 0, sz * (d / 2 - 3))));
      const mixer = o.mixer === '900' ? 'djm900' : o.mixer || 'djm-a9';
      const player = o.player || (o.vinyl ? 'sl1210mk2' : 'cdj3000');
      const M0 = UNITS[mixer], P0 = UNITS[player];
      if (!M0 || !P0) return;
      const z = -d / 2 + mm(P0.D) / 2 + 1;
      at(g, mixer, 0, th, z, lod);
      const players = o.players || 2;
      for (let i = 0; i < players; i++) {
        const side = i % 2 ? -1 : 1; // +x is the DJ's left once facing the audience
        const k = Math.floor(i / 2);
        at(g, player, side * (mm(M0.W) / 2 + mm(P0.W) / 2 + 0.6 + k * (mm(P0.W) + 0.6)), th, z, lod);
      }
    },
  });
})();
