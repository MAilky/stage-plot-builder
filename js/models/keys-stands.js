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
  const { std, MAT, add, box, boxB, cyl, rod, sphere, paintedPlate, M } = S.util;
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
    boxB(g, w, hk * 0.45, d, bodyMat, 0, y0, 0);
    const panelD = d - wl - 0.4;
    boxB(g, w, hk, panelD, bodyMat, 0, y0, -d / 2 + panelD / 2);
    [-1, 1].forEach((sx) => boxB(g, end, hk * 0.92, wl + 0.4, bodyMat, sx * (w / 2 - end / 2), y0, zf - (wl + 0.4) / 2));
    if (left) boxB(g, left, hk * 0.92, wl + 0.4, bodyMat, -w / 2 + end + left / 2, y0, zf - (wl + 0.4) / 2);
    // keys
    const white = std(0xf6f4ee, 0.35, 0, { key: 'ivory' });
    const black = std(0x0a0a0a, 0.3, 0, { key: 'ebony' });
    const kx0 = -w / 2 + end + left;
    const ky = y0 + hk * 0.45;
    let wi = 0;
    for (let i = 0; i < spec.n; i++) {
      const s = spec.first + i;
      if (!isBlack(s)) {
        boxB(g, ww * 0.93, 0.85, wl, white, kx0 + ww * (wi + 0.5), ky, zf - wl / 2 - 0.15);
        wi++;
      } else {
        boxB(g, ww * 0.55, 1.4, bl, black, kx0 + ww * wi, ky + 0.5, zf - wl + bl / 2 - 0.1);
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

  /* ---------------------------------------------------------- mics */

  function mic(kind) {
    if (kind === 'ldc' && S.ldcPart) return S.ldcPart();
    const g = new T.Group(); // along -y from the clip, pointing down/forward
    const blk = std(0x111111, 0.4, 0.3, { key: 'micBody' });
    if (kind === 'cond') {
      add(g, new T.CylinderGeometry(0.42, 0.42, 5.4, 16), std(0x2b2b2b, 0.3, 0.7, { key: 'pencil' }), 0, -2.7, 0);
      add(g, new T.CylinderGeometry(0.4, 0.42, 1, 16), std(0x9a9a9a, 0.3, 1, { key: 'pencilGrille' }), 0, -5.9, 0);
    } else if (kind === 'inst') {
      add(g, new T.CylinderGeometry(0.62, 0.45, 5.5, 16), std(0x2a2b2e, 0.5, 0.4, { key: 'sm57' }), 0, -2.75, 0);
      add(g, new T.CylinderGeometry(0.6, 0.62, 1.4, 16), std(0x1a1a1a, 0.6, 0.5, { key: 'sm57g' }), 0, -6.2, 0);
    } else {
      add(g, new T.CylinderGeometry(0.85, 0.5, 5, 16), blk, 0, -2.5, 0);
      const ball = add(g, new T.SphereGeometry(1.0, 20, 12), std(0xb5b5b5, 0.35, 1, { key: 'ballGrille' }), 0, -5.6, 0);
      ball.scale.y = 1.1;
    }
    // clip
    add(g, new T.CylinderGeometry(0.7, 0.7, 1.4, 12), std(0x161616, 0.7), 0, 0.2, 0);
    return g;
  }

  // Tripod boom stand: base at the front of the footprint, boom reaching back to the performer (-z).
  S.define('micstand', {
    build(G, o, w, h, d) {
      const g = new T.Group();
      G.add(g);
      // booms that swing to one side: turn the stand so the boom reaches back and to that side
      if (o.dir) g.rotation.y = o.dir === 'l' ? 0.75 : -0.75;
      const m = MAT.satin();
      const style = o.base || 'tripod';
      const reach = o.boom === false ? 0 : Math.min(o.reach || 26, d * 0.75);
      const bz = o.boom === false ? 0 : Math.min(d / 2 - 8, reach * 0.45); // base position
      const micH = h;
      // the boom pivots at the top of the upright and lifts toward the mic
      const pivotH = o.boom === false ? micH - 3 : Math.max(10, micH - reach * 0.2 - 4);
      if (style === 'round') {
        cyl(g, 5.3, 5.5, 0.9, std(0x151515, 0.35, 0.5, { key: 'castBase' }), 0, 0, bz, 40);
        cyl(g, 1.2, 1.6, 1.2, m, 0, 0.9, bz, 16);
      } else {
        const collarH = Math.min(9, pivotH * 0.25);
        cyl(g, 0.85, 0.85, 1.6, std(0x1a1a1a, 0.4, 0.5, { key: 'collar' }), 0, collarH - 0.8, bz, 12);
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * PI * 2 + PI / 2;
          const fx = Math.cos(a) * 12.5, fz = bz + Math.sin(a) * 12.5;
          rod(g, [fx, 0.5, fz], [0, collarH, bz], 0.38, m, 8);
          rod(g, [fx * 0.5, collarH * 0.45, bz + (fz - bz) * 0.5], [0, collarH * 0.9 + 3, bz], 0.25, m, 6);
          sphere(g, 0.6, MAT.rubber(), fx, 0.5, fz, 8);
        }
      }
      // upright: thick lower tube, thinner upper tube, clutch between
      const lower = pivotH * 0.55;
      cyl(g, 0.5, 0.5, lower, m, 0, 0, bz, 12);
      cyl(g, 0.65, 0.65, 1.6, std(0x111111, 0.6), 0, lower - 0.4, bz, 12);
      box(g, 3, 0.45, 0.45, std(0x111111, 0.6), 0, lower + 0.3, bz);
      cyl(g, 0.4, 0.4, pivotH - lower, m, 0, lower, bz, 12);
      if (o.boom === false) {
        const mc = mic(o.mic || 'dyn');
        mc.position.set(0, micH, bz);
        mc.rotation.x = 2.3; // pointing up and back to the performer
        g.add(mc);
        return;
      }
      // boom joint
      sphere(g, 0.9, std(0x111111, 0.5), 0, pivotH, bz, 12);
      box(g, 0.6, 2.6, 0.6, std(0x111111, 0.5), 1, pivotH, bz);
      const tipY = micH + 0.5, tipZ = bz - reach;
      const dirY = tipY - pivotH, dirZ = tipZ - bz;
      const L = Math.hypot(dirY, dirZ);
      rod(g, [0, pivotH - (dirY / L) * 7, bz - (dirZ / L) * 7], [0, tipY, tipZ], 0.36, m, 10);
      // counterweight on the back end
      const cw = add(g, new T.CylinderGeometry(0.9, 0.9, 3, 16), std(0x111111, 0.5, 0.3), 0, pivotH - (dirY / L) * 7, bz - (dirZ / L) * 7);
      cw.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, dirY / L, dirZ / L));
      const mc = mic(o.mic || 'dyn');
      mc.position.set(0, tipY, tipZ);
      mc.rotation.x = o.mic === 'ldc' ? 0 : o.mic === 'cond' && h > 70 ? 0.3 : 1.25; // toward the performer; overheads point down
      g.add(mc);
    },
  });

  S.keyboardPart = keyboard;
  S.xStand = xStand;
  S.micPart = mic;
})();
