/*
 * Keyboards and microphone stands.
 *   Nord Stage 4 88: 1282 × 349 × 121 mm, 73: 1069 × 349 × 121 mm (W × D × H), red chassis,
 *   wooden pitch stick; Electro-style 73: about 1052 × 309 × 98 mm. Played on an X-stand at 36".
 *   K&M 210/9-style tripod boom: height 900-1605 mm, boom 435-745 mm, black finish,
 *   folding legs from a cast collar, T-bar clutch, counterweighted boom.
 *   K&M 260-style straight stand on a round cast base.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, boxB, cyl, rod, rbox, rrectShape, paintedPlate, M } = S.util;
  // rounded box by its base
  const rboxB = (g, w, h, d, r, mat, x, y, z) => rbox(g, w, h, d, r, mat, x, y + h / 2, z);
  // key shapes, shared by every keyboard of the same key width
  const keyGeo = new Map();
  function keyGeos(ww, wl, bl) {
    const k = ww.toFixed(3);
    if (keyGeo.has(k)) return keyGeo.get(k);
    const wg = new T.ExtrudeGeometry(rrectShape(ww * 0.93 - 0.08, 0.85 - 0.08, 0.04), { depth: wl - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 3 });
    wg.translate(0, 0.425, -(wl - 0.08) / 2);
    const bs = new T.Shape();
    const b0 = ww * 0.28, b1 = ww * 0.2;
    bs.moveTo(-b0, 0);
    bs.lineTo(b0, 0);
    bs.lineTo(b1, 1.36);
    bs.lineTo(-b1, 1.36);
    bs.closePath();
    const bg = new T.ExtrudeGeometry(bs, { depth: bl - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 2 });
    bg.translate(0, 0, -(bl - 0.1) / 2);
    const r = { wg, bg };
    keyGeo.set(k, r);
    return r;
  }
  const PI = Math.PI;

  const KEYS = {
    88: { first: 9, n: 88 }, // A0
    76: { first: 4, n: 76 }, // E
    73: { first: 4, n: 73 }, // E
    61: { first: 0, n: 61 }, // C
    64: { first: 9, n: 64 }, // A (Wurlitzer-style)
    60: { first: 5, n: 60 }, // F (clavinet)
    44: { first: 5, n: 44 }, // F (combo organ)
    37: { first: 0, n: 37 },
    49: { first: 0, n: 49 },
    25: { first: 0, n: 25 },
  };
  const isBlack = (s) => [1, 3, 6, 8, 10].includes(s % 12);

  // A keyboard instrument, base at y0, centred.
  function keyboard(g, o, w, d, hk, y0) {
    const nord = o.nord;
    const red = std(0xc8161e, 0.32, 0.15, { key: 'nordRed' });
    const bodyMat = nord ? red : std(o.color || 0x161616, 0.4, 0.1, { key: 'kbBody' + (o.color || '') });
    const spec = KEYS[o.keys || 88] || KEYS[88];
    let whites = 0;
    for (let i = 0; i < spec.n; i++) if (!isBlack(spec.first + i)) whites++;
    const end = nord ? 1.1 : 1.6;
    const left = o.wheels === false ? 0 : nord ? 3.2 : 3.6; // pitch stick / wheels block
    const kw = Math.min(w - end * 2 - left, whites * 0.925);
    const ww = kw / whites;
    const wl = 5.9, bl = 3.7; // key lengths
    // chassis: lower case, then a raised panel behind the keys
    const zf = d / 2; // front edge
    rboxB(g, w, hk * 0.45, d, 0.3, bodyMat, 0, y0, 0);
    const panelD = d - wl - 0.4;
    rboxB(g, w, hk, panelD, 0.45, bodyMat, 0, y0, -d / 2 + panelD / 2);
    const wooden = !nord && (o.style === 'synth' || o.style === 'ctrl') && S.pianoParts;
    [-1, 1].forEach((sx) => rboxB(g, end, hk * (wooden ? 1.04 : 0.92), wooden ? d : wl + 0.4, 0.35, wooden ? S.pianoParts.woodTex(0x8a5a2e, 'cheekOak') : bodyMat, sx * (w / 2 - end / 2), y0, wooden ? 0 : zf - (wl + 0.4) / 2));
    if (left) rboxB(g, left, hk * 0.92, wl + 0.4, 0.35, bodyMat, -w / 2 + end + left / 2, y0, zf - (wl + 0.4) / 2);
    // keys
    const white = std(0xf6f4ee, 0.35, 0, { key: 'ivory' });
    const black = std(0x0a0a0a, 0.3, 0, { key: 'ebony' });
    const kx0 = -w / 2 + end + left;
    const ky = y0 + hk * 0.45;
    let wi = 0;
    const kg = keyGeos(ww, wl, bl);
    for (let i = 0; i < spec.n; i++) {
      const s = spec.first + i;
      if (!isBlack(s)) {
        add(g, kg.wg, white, kx0 + ww * (wi + 0.5), ky, zf - wl / 2 - 0.15);
        wi++;
      } else {
        add(g, kg.bg, black, kx0 + ww * wi, ky + 0.5, zf - wl + bl / 2 - 0.1);
      }
    }
    // pitch stick and wheel
    if (left) {
      if (nord) {
        boxB(g, 1.3, 1.1, 3.4, std(0xa8713c, 0.5, 0, { key: 'stick' }), -w / 2 + end + 1.0, ky + 0.3, zf - 2.6);
        cyl(g, 1.1, 1.1, 0.6, std(0x111111, 0.6), -w / 2 + end + 2.4, ky - 0.6, zf - 2.8).rotation.z = PI / 2;
      } else {
        [0.9, 2.3].forEach((x) => {
          const wh = add(g, new T.CylinderGeometry(1.2, 1.2, 0.6, 20), std(0x111111, 0.6), -w / 2 + end + x, ky + 0.3, zf - 2.8);
          wh.rotation.z = PI / 2;
        });
      }
    }
    // joke badges (Mike's 'Board' for the red stage pianos): big on the back panel, small on the front lip
    if (nord && o.badge !== false) {
      const txt = o.badge || 'Board';
      const bw = Math.min(14, w * 0.2);
      const back = S.util.badge(g, txt, 'sans', bw, hk * 0.7, w / 2 - bw / 2 - 3, y0 + hk * 0.5, -d / 2 - 0.03);
      back.rotation.y = PI;
      S.util.badge(g, txt, 'sans', Math.min(5, w * 0.08), hk * 0.36, -w / 2 + end + left + 3, y0 + hk * 0.22, d / 2 + 0.03);
    }
    panel(g, o, nord, w - 0.4, panelD - 0.4, y0 + hk, -d / 2 + panelD / 2);
  }

  // Control panel layouts: u runs left to right across the panel, v from the
  // back edge to the front. The red stage pianos keep their seven sections.
  function layout(style, nord) {
    const L = { knobs: [], sliders: [], pads: [], screen: null, buttons: [], boxes: [], grilles: [] };
    const row = (list, n, u0, u1, v, extra = []) => {
      for (let i = 0; i < n; i++) list.push([n === 1 ? u0 : u0 + ((u1 - u0) * i) / (n - 1), v, ...extra]);
    };
    if (nord) {
      for (let k = 0; k < 7; k++) {
        const u0 = k / 7 + 0.012, u1 = (k + 1) / 7 - 0.012;
        L.boxes.push([u0, u1]);
        row(L.knobs, 3, u0 + 0.022, u1 - 0.022, 0.4);
        row(L.buttons, 4, u0 + 0.016, u1 - 0.028, 0.7, ['#2e1012', true]);
        if (k % 3 === 1) L.screen = L.screen || [u0 + 0.03, 0.14, 0.07, 0.14];
      }
      return L;
    }
    if (style === 'ctrl') {
      for (let k = 0; k < 2; k++) row(L.pads, 4, 0.13, 0.31, 0.34 + k * 0.34, ['#3aa8e8']);
      row(L.buttons, 3, 0.37, 0.43, 0.3, ['#35363a']);
      row(L.buttons, 3, 0.37, 0.43, 0.62, ['#35363a']);
      L.screen = [0.47, 0.22, 0.09, 0.5];
      L.knobs.push([0.6, 0.5, 1.5]);
      row(L.knobs, 9, 0.66, 0.95, 0.22);
      row(L.sliders, 9, 0.66, 0.95, 0.65);
      L.boxes.push([0.11, 0.33], [0.35, 0.62], [0.64, 0.97]);
    } else if (style === 'synth') {
      row(L.knobs, 4, 0.04, 0.2, 0.3);
      row(L.knobs, 4, 0.04, 0.2, 0.68);
      row(L.knobs, 3, 0.25, 0.36, 0.3);
      row(L.sliders, 4, 0.25, 0.37, 0.68);
      L.screen = [0.41, 0.2, 0.09, 0.3];
      row(L.buttons, 4, 0.41, 0.49, 0.72, ['#44464c', true]);
      L.knobs.push([0.55, 0.3, 1.6]);
      row(L.knobs, 4, 0.61, 0.76, 0.3);
      row(L.knobs, 4, 0.61, 0.76, 0.68);
      row(L.knobs, 4, 0.81, 0.96, 0.3);
      row(L.sliders, 4, 0.81, 0.96, 0.68);
      L.boxes.push([0.02, 0.23], [0.24, 0.39], [0.4, 0.57], [0.59, 0.78], [0.8, 0.98]);
    } else {
      // workstation and arranger: sliders, a big screen, a dial and pads
      if (style === 'arranger') L.grilles.push([0.015, 0.12], [0.88, 0.985]);
      const inset = style === 'arranger' ? 0.1 : 0;
      L.knobs.push([0.05 + inset, 0.3], [0.05 + inset, 0.68]);
      row(L.sliders, 8, 0.1 + inset, 0.27 + inset * 0.6, 0.5);
      L.screen = [0.37, 0.12, 0.19, 0.64];
      row(L.buttons, 6, 0.37, 0.53, 0.86, ['#3c3e44']);
      L.knobs.push([0.6, 0.46, 1.7]);
      const u1 = style === 'arranger' ? 0.83 : 0.79;
      row(L.buttons, 5, 0.645, u1, 0.28, ['#8a3b2e', true]);
      row(L.buttons, 5, 0.645, u1, 0.52, ['#3c3e44', true]);
      row(L.buttons, 5, 0.645, u1, 0.74, ['#3c3e44']);
      if (style !== 'arranger') for (let k = 0; k < 2; k++) row(L.pads, 4, 0.83, 0.96, 0.34 + k * 0.34, ['#d9b64a']);
    }
    return L;
  }

  function panel(g, o, nord, pw, pd, y, zc) {
    const L = layout(o.style, nord);
    const PX = 18, cw = Math.round(pw * PX), ch = Math.round(pd * PX);
    const base = nord ? '#c8161e' : '#161618';
    const bw = pw * 0.016, bd = pd * 0.11; // button size
    paintedPlate(g, pw, pd, 'panel|' + (nord ? 'nord' : o.style || 'k') + '|' + pw.toFixed(1) + '|' + pd.toFixed(1), PX, (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, cw, ch);
      c.lineWidth = 1.5;
      c.strokeStyle = nord ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.22)';
      L.boxes.forEach(([u0, u1]) => c.strokeRect(u0 * cw, ch * 0.1, (u1 - u0) * cw, ch * 0.8));
      // lettering under the controls, as short pale bars
      c.fillStyle = nord ? 'rgba(255,255,255,0.75)' : 'rgba(225,228,232,0.6)';
      [...L.knobs, ...L.pads].forEach(([u, v]) => c.fillRect(u * cw - 6, Math.min(ch - 4, v * ch + ch * 0.17), 12, 2.5));
      L.sliders.forEach(([u, v]) => {
        c.fillStyle = '#050506';
        c.fillRect(u * cw - 1.5, (v - 0.24) * ch, 3, ch * 0.48);
        c.fillStyle = 'rgba(225,228,232,0.45)';
        for (let t = 0; t < 5; t++) c.fillRect(u * cw - 6, (v - 0.22 + t * 0.11) * ch, 3, 1.5);
      });
      L.grilles.forEach(([u0, u1]) => {
        c.fillStyle = '#242528';
        for (let x = u0 * cw; x < u1 * cw; x += 6) for (let yy = ch * 0.12; yy < ch * 0.86; yy += 6) c.fillRect(x, yy, 3, 3);
      });
      L.buttons.forEach(([u, v, col, led]) => {
        c.fillStyle = col;
        c.fillRect((u * pw - bw / 2) * PX, (v * pd - bd / 2) * PX, bw * PX, bd * PX);
        if (led) {
          c.fillStyle = '#ff4536';
          c.fillRect(u * cw - 1.5, (v * pd - bd / 2) * PX - 6, 3, 3);
        }
      });
    }, 0, y + 0.02, zc, { rough: 0.42 });
    const at = (u, v) => [-pw / 2 + u * pw, zc - pd / 2 + v * pd];
    const knobMat = std(0x0e0e0e, 0.4, 0.1, { key: 'kbKnob' });
    const line = std(0xeeeeee, 0.4, 0, { key: 'kbLine' });
    const unit = Math.min(pw / (nord ? 62 : 70), pd / 9);
    L.knobs.forEach(([u, v, k = 1]) => {
      const [x, z] = at(u, v), r = Math.max(0.24, Math.min(0.62, unit)) * k;
      add(g, new T.CylinderGeometry(r * 0.82, r, 0.55, 24), knobMat, x, y + 0.3, z);
      add(g, new T.BoxGeometry(0.06, 0.02, r * 0.7), line, x, y + 0.58, z - r * 0.4);
    });
    const cap = std(0x6c7077, 0.35, 0.5, { key: 'kbCap' });
    const rnd = S.util.rng(17);
    L.sliders.forEach(([u, v]) => {
      const [x, z] = at(u, v + (rnd() - 0.5) * 0.32);
      boxB(g, Math.min(0.5, pw * 0.012), 0.42, pd * 0.09, cap, x, y, z);
      boxB(g, Math.min(0.42, pw * 0.01), 0.03, 0.07, line, x, y + 0.42, z);
    });
    const ps = Math.min(pw * 0.032, pd * 0.24);
    L.pads.forEach(([u, v, col]) => {
      const [x, z] = at(u, v);
      const lit = M('kbPad|' + col, () => new T.MeshStandardMaterial({ color: 0x55585e, emissive: new T.Color(col), emissiveIntensity: 0.35, roughness: 0.7 }));
      boxB(g, ps + 0.18, 0.08, ps + 0.18, lit, x, y, z);
      boxB(g, ps, 0.2, ps, std(0x6b6e74, 0.75, 0, { key: 'kbRubber' }), x, y, z);
    });
    if (L.screen) {
      const [u, v, uw, vh] = L.screen;
      const [x, z] = at(u + uw / 2, v + vh / 2);
      const sw = uw * pw, sd = vh * pd;
      boxB(g, sw + 0.35, 0.14, sd + 0.3, std(0x060607, 0.2, 0.3, { key: 'kbBezel' }), x, y, z);
      paintedPlate(g, sw, sd, 'screen|' + (nord ? 'n' : o.style || 'k') + '|' + sw.toFixed(1), 30, (c, a, b) => {
        c.fillStyle = nord ? '#120303' : '#0b1a2c';
        c.fillRect(0, 0, a, b);
        c.fillStyle = nord ? '#ff5a3a' : '#2e6fd0';
        c.fillRect(0, 0, a, b * 0.16);
        c.fillStyle = nord ? '#ff7a55' : '#cfe3ff';
        for (let i = 0; i < 5; i++) c.fillRect(a * 0.08, b * (0.26 + i * 0.14), a * (0.3 + ((i * 7) % 5) * 0.1), Math.max(1.5, b * 0.035));
      }, x, y + 0.16, z, { rough: 0.15 });
    }
  }

  // Double-braced X-stand: the X faces the player, feet and arms run front to back.
  function xStand(g, w, d, top) {
    const m = std(0x17181b, 0.38, 0.55, { key: 'xSteel' }), rub = MAT.rubber();
    const X = Math.min(15, Math.max(7, w * 0.3));
    const zb = Math.min(3.2, d * 0.22);
    const y0 = 1.1, y1 = top - 1;
    const strut = (x0, x1, z) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const bar = add(g, new T.BoxGeometry(1.05, len, 0.62), m, (x0 + x1) / 2, (y0 + y1) / 2, z);
      bar.rotation.z = -Math.atan2(x1 - x0, y1 - y0);
    };
    const yc = (y0 + y1) / 2;
    [-zb, zb].forEach((z) => {
      strut(-X, X, z - 0.33);
      strut(X, -X, z + 0.33);
      cyl(g, 1.25, 1.25, 1.5, m, 0, yc - 0.75, z, 24).rotation.x = PI / 2; // pivot joint
    });
    rod(g, [0, yc, -zb - 0.9], [0, yc, zb + 0.9], 0.32, MAT.chrome(), 10);
    rod(g, [0, yc, zb + 0.9], [2.4, yc - 2.2, zb + 0.9], 0.34, rub, 10); // locking lever
    const foot = Math.max(8, d / 2);
    const arm = Math.max(4.5, d * 0.44);
    [-1, 1].forEach((sx) => {
      const x = sx * X;
      rod(g, [x, 0.75, -foot], [x, 0.75, foot], 0.62, m, 12);
      rod(g, [x, top - 0.55, -arm], [x, top - 0.55, arm], 0.55, m, 12);
      [-1, 1].forEach((sz) => {
        rod(g, [x, 0.75, sz * (foot - 1.1)], [x, 0.75, sz * (foot + 0.3)], 0.78, rub, 16);
        rod(g, [x, top - 0.55, sz * (arm - 0.9)], [x, top - 0.55, sz * (arm + 0.25)], 0.68, rub, 16);
      });
    });
  }

  S.define('keyboard', {
    build(g, o, w, h, d) {
      const hk = o.hk || (o.nord ? 4.76 : 5);
      const onStand = o.stand !== false && h > hk + 6;
      const y0 = onStand ? h - hk : 0;
      keyboard(g, o, w, d, hk, y0);
      if (onStand) xStand(g, w, d, y0);
    },
  });

  // Two keyboards on a two-tier stand: bottom board at 31", top board higher and further back.
  S.define('keyboard2', {
    build(g, o, w, h, d) {
      const m = MAT.satin();
      const d1 = Math.min(14, d * 0.6), d2 = Math.min(13, d * 0.55);
      const b = new T.Group();
      keyboard(b, { ...o, keys: o.keys || 88 }, w, d1, 4.76, 31);
      b.position.z = d / 2 - d1 / 2;
      g.add(b);
      const t = new T.Group();
      keyboard(t, { ...o.top, nord: o.topNord ?? o.nord }, w * 0.82, d2, 4.2, h - 4.2);
      t.position.z = -d / 2 + d2 / 2;
      t.rotation.x = 0.2;
      g.add(t);
      xStand(g, w, d * 0.8, 31);
      // the second tier: uprights behind the lower board, arms forward under the top one
      const X = Math.min(15, Math.max(7, w * 0.3)), back = d / 2 - d1 - 1;
      [-1, 1].forEach((sx) => {
        const x = sx * X;
        rod(g, [x, 30, back + 1.5], [x, h - 4.9, back - 2.5], 0.6, m, 12);
        rod(g, [x, h - 4.75, -d / 2 + 0.8], [x, h - 4.75, -d / 2 + d2 - 1], 0.5, m, 12);
        rod(g, [x, h - 4.75, -d / 2 + d2 - 1.6], [x, h - 4.75, -d / 2 + d2 - 0.6], 0.62, MAT.rubber(), 12);
      });
    },
  });

  S.keyboardPart = keyboard;
  S.xStand = xStand;
})();
