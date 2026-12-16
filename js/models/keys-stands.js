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
  const { std, MAT, add, box, boxB, cyl, rod, sphere, rbox, rrectShape, paintedPlate, M } = S.util;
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
    [-1, 1].forEach((sx) => rboxB(g, end, hk * 0.92, wl + 0.4, 0.35, bodyMat, sx * (w / 2 - end / 2), y0, zf - (wl + 0.4) / 2));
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
    // control panel picture: knobs, buttons, displays
    const pw = w - 0.4, pd = panelD - 0.4;
    paintedPlate(g, pw, pd, 'panel|' + (nord ? 'nord' : o.color || 'k') + '|' + w.toFixed(0), 18, (c, cw, ch, px) => {
      c.fillStyle = nord ? '#c8161e' : '#161616';
      c.fillRect(0, 0, cw, ch);
      const r = S.util.rng(nord ? 5 : 9);
      const sections = nord ? 7 : 5;
      for (let sct = 0; sct < sections; sct++) {
        const x0 = (cw * sct) / sections + 6, sw = cw / sections - 12;
        c.strokeStyle = nord ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.25)';
        c.lineWidth = 1.5;
        c.strokeRect(x0, ch * 0.12, sw, ch * 0.76);
        // knobs
        for (let k = 0; k < 3; k++) {
          c.fillStyle = '#0b0b0b';
          c.beginPath();
          c.arc(x0 + sw * (0.2 + k * 0.3), ch * 0.4, Math.min(sw * 0.09, ch * 0.12), 0, PI * 2);
          c.fill();
          c.fillStyle = '#ddd';
          c.fillRect(x0 + sw * (0.2 + k * 0.3) - 1, ch * 0.4 - Math.min(sw * 0.09, ch * 0.12), 2, 6);
        }
        // buttons and LEDs
        for (let b = 0; b < 4; b++) {
          c.fillStyle = r() < 0.5 ? '#2a2a2a' : '#3a3a3a';
          c.fillRect(x0 + sw * (0.1 + b * 0.22), ch * 0.68, sw * 0.14, ch * 0.08);
          c.fillStyle = r() < 0.4 ? '#ff3b2f' : '#5a1010';
          c.fillRect(x0 + sw * (0.15 + b * 0.22), ch * 0.6, 3, 3);
        }
        if (nord && sct % 3 === 1) {
          c.fillStyle = '#0a0a0a';
          c.fillRect(x0 + sw * 0.25, ch * 0.16, sw * 0.5, ch * 0.12);
          c.fillStyle = '#ff5a3a';
          c.fillRect(x0 + sw * 0.28, ch * 0.19, sw * 0.3, 2);
        }
      }
    }, 0, y0 + hk + 0.02, -d / 2 + panelD / 2, { rough: 0.35 });
    // real knobs over the painted ones
    const PX = 18, cw = Math.round(pw * PX), ch = Math.round(pd * PX);
    const sections = nord ? 7 : 5;
    const knobMat = std(0x0e0e0e, 0.4, 0.1, { key: 'kbKnob' });
    const zc = -d / 2 + panelD / 2;
    for (let sct = 0; sct < sections; sct++) {
      const x0 = (cw * sct) / sections + 6, sw = cw / sections - 12;
      const kr = Math.min(sw * 0.09, ch * 0.12) / PX;
      for (let k = 0; k < 3; k++) {
        const x = -pw / 2 + (x0 + sw * (0.2 + k * 0.3)) / PX, z = zc - pd / 2 + 0.4 * pd;
        const kn = add(g, new T.CylinderGeometry(kr * 0.82, kr, 0.55, 28), knobMat, x, y0 + hk + 0.3, z);
        add(g, new T.BoxGeometry(0.06, 0.02, kr * 0.7), std(0xeeeeee, 0.4, 0, { key: 'kbLine' }), x, y0 + hk + 0.58, z - kr * 0.4);
        kn.castShadow = true;
      }
    }
  }

  function xStand(g, w, d, top) {
    const m = MAT.satin();
    const sw = Math.min(w * 0.36, 16);
    [-1, 1].forEach((sx) => {
      const x = sx * sw;
      // X legs seen from the side
      rod(g, [x, 0.6, -d * 0.55], [x, top - 0.5, d * 0.45], 0.6, m);
      rod(g, [x, 0.6, d * 0.55], [x, top - 0.5, -d * 0.45], 0.6, m);
      [-1, 1].forEach((sz) => {
        cyl(g, 0.8, 0.8, 0.8, MAT.rubber(), x, 0.2, sz * d * 0.55).rotation.z = PI / 2;
        boxB(g, 1.2, 1.2, 3, MAT.rubber(), x, top - 1.2, sz * d * 0.35);
      });
      rod(g, [x, top - 0.6, -d * 0.45], [x, top - 0.6, d * 0.45], 0.5, m);
    });
    rod(g, [-sw, top * 0.5, 0], [sw, top * 0.5, 0], 0.7, m);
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
      [-1, 1].forEach((sx) => {
        rod(g, [sx * w * 0.3, 31, 0], [sx * w * 0.3, h - 4.5, -d / 2 + d2 / 2], 0.6, m);
        rod(g, [sx * w * 0.3, h - 4.7, -d / 2 + 1], [sx * w * 0.3, h - 4.7, -d / 2 + d2], 0.5, m);
      });
    },
  });

  S.keyboardPart = keyboard;
  S.xStand = xStand;
})();
