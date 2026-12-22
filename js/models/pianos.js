/*
 * Pianos, organs and vintage keyboards.
 *   Concert grand: about 1550 × 2740 mm (W × L), case top ~1000 mm; baby grand ~1480 × 1520 mm.
 *   Upright (studio): about 1490 × 610 × 1220 mm, keybed 710 mm from the floor.
 *   Tonewheel console organ (B-3 style): 1245 × 610 × 1000 mm, two 61-note manuals, 25-note pedals.
 *   Rotary speaker (122 style): 535 × 560 × 1015 mm.
 *   Stage EP (Mark I style, 73): 1080 × 560 mm on four chrome legs; suitcase sits on its amp.
 *   EP (200A style, 64): about 990 × 480 mm; clavinet (D6 style, 60): about 1000 × 430 mm.
 * All original geometry; no maker artwork.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, rbox, paintedPlate, canvasTex, M, rng } = S.util;
  const PI = Math.PI;

  const polish = () => std(0x0a0a0b, 0.12, 0.15, { key: 'pianoBlack' });
  const ivory = () => std(0xf6f4ee, 0.35, 0, { key: 'ivory' });
  const ebony = () => std(0x0a0a0a, 0.3, 0, { key: 'ebony' });
  const wood = (c = 0x5a2f16, k = 'walnut') => std(c, 0.45, 0, { map: woodTex(k, c), key: 'wood' + k });
  const tolex = () => MAT.tolex();

  function woodTex(k, c) {
    return canvasTex('wood|' + k, 256, 256, (g, w, h) => {
      g.fillStyle = '#' + c.toString(16).padStart(6, '0');
      g.fillRect(0, 0, w, h);
      const r = rng(k.length * 13);
      for (let i = 0; i < 90; i++) {
        g.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,220,170'},${0.04 + r() * 0.08})`;
        g.lineWidth = 1 + r() * 3;
        const x = r() * w;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + r() * 20 - 10, h * 0.3, x + r() * 20 - 10, h * 0.7, x + r() * 16 - 8, h);
        g.stroke();
      }
    });
  }

  const isBlack = (s) => [1, 3, 6, 8, 10].includes(s % 12);
  // A row of keys, front edge at zf, top of the keybed at y; reversed = combo-organ colours.
  function keyRow(g, cx, width, y, zf, n = 88, first = 9, opts = {}) {
    let whites = 0;
    for (let i = 0; i < n; i++) if (!isBlack(first + i)) whites++;
    const ww = width / whites;
    const wl = opts.wl || 5.9, bl = opts.bl || 3.7;
    const W = opts.reversed ? ebony() : ivory(), Bk = opts.reversed ? ivory() : ebony();
    let wi = 0;
    for (let i = 0; i < n; i++) {
      const s = first + i;
      if (!isBlack(s)) {
        boxB(g, ww * 0.93, 0.85, wl, W, cx - width / 2 + ww * (wi + 0.5), y, zf - wl / 2);
        wi++;
      } else boxB(g, ww * 0.55, 1.35, bl, Bk, cx - width / 2 + ww * wi, y + 0.45, zf - wl + bl / 2 - 0.1);
    }
  }

  /* ------------------------------------------------------------- grand */

  // Grand outline in plan, shape coords: x across (spine on the left), y from 0 at the keyboard to L at the tail.
  function grandShape(W, L, dy = 0, P) {
    const s = P || new T.Shape();
    const p = (x, y) => [x, y + dy];
    s.moveTo(...p(-W / 2, 0));
    s.lineTo(...p(-W / 2, L * 0.97)); // straight spine
    s.quadraticCurveTo(...p(-W / 2, L), ...p(-W / 2 + W * 0.08, L)); // tail
    s.bezierCurveTo(...p(-W * 0.12, L), ...p(-W * 0.02, L * 0.82), ...p(W * 0.02, L * 0.62)); // bentside
    s.bezierCurveTo(...p(W * 0.08, L * 0.42), ...p(W / 2, L * 0.46), ...p(W / 2, L * 0.22));
    s.lineTo(...p(W / 2, 0));
    s.lineTo(...p(-W / 2, 0));
    return s;
  }
  // flat piece lying face up, shape y -> world -z
  function flat(g, shape, mat, x, y, z) {
    const geo = new T.ShapeGeometry(shape, 24);
    geo.rotateX(-PI / 2);
    return add(g, geo, mat, x, y, z);
  }

  S.define('grand', {
    build(G, o, w, h, d) {
      // built with the spine on the left, then mirrored so the bass side is on the player's left
      const g = new T.Group();
      g.scale.x = -1;
      G.add(g);
      const kd = 11; // keyboard block depth in front of the case
      const L = d - kd;
      const caseH = Math.min(13, h * 0.32), caseY = h - caseH - 1;
      const zKey = d / 2 - kd; // case front
      const mat = o.white ? std(0xf3f1ea, 0.18, 0.05, { key: 'pianoWhite' }) : polish();
      // rim: the outline with the inside cut out
      const rim = grandShape(w, L);
      rim.holes.push(grandShape(w - 2.4, L - 2.6, 1.2, new T.Path()));
      const geo = new T.ExtrudeGeometry(rim, { depth: caseH, bevelEnabled: false, curveSegments: 24 });
      geo.rotateX(-PI / 2); // shape y -> -z, extrude -> +y
      // the case is mirrored, so draw both faces of every wall: solid from inside and out
      const solid = (m) => M(m.uuid + '|ds', () => {
        const c = m.clone();
        c.side = T.DoubleSide;
        return c;
      });
      add(g, geo, solid(mat), 0, caseY, zKey);
      // bottom board closes the underside of the case
      flat(g, grandShape(w, L), solid(mat), 0, caseY + 0.05, zKey);
      flat(g, grandShape(w - 2, L - 2, 1), solid(std(0xc9a46a, 0.5, 0, { key: 'soundboard' })), 0, caseY + 3, zKey);
      const plate = flat(g, grandShape(w * 0.8, L * 0.84, 2), std(0xb48a3c, 0.3, 0.8, { key: 'grandPlate' }), w * 0.05, caseY + 4.5, zKey);
      plate.scale.x = 0.97;
      // strings: a fan of fine lines over the plate
      const strM = std(0xd9d9d9, 0.3, 1, { key: 'strings' });
      // each string runs from the keyboard end to just short of the curved rim above it
      const inner = grandShape(w - 7, L - 7, 3.5).getPoints(48);
      const reach = (x) => {
        let best = 0;
        for (let k = 0; k < inner.length - 1; k++) {
          const a = inner[k], b = inner[k + 1];
          if ((a.x - x) * (b.x - x) > 0 || a.x === b.x) continue;
          best = Math.max(best, a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x));
        }
        return best;
      };
      for (let i = 0; i < 30; i++) {
        const x = -w / 2 + 4 + i * ((w - 9) / 29);
        const end = reach(x);
        if (end < 8) continue;
        box(g, 0.16, 0.1, end - 5, strM, x, caseY + 5, zKey - 5 - (end - 5) / 2 + 0);
      }
      // lid: hinged on the spine, open on its stick unless closed
      const lidMat = M('pianoLidDS', () => new T.MeshStandardMaterial({ color: o.white ? 0xf3f1ea : 0x0a0a0b, roughness: 0.12, metalness: 0.15, side: T.DoubleSide }));
      const lid = new T.Group();
      lid.position.set(-w / 2, caseY + caseH, zKey);
      g.add(lid);
      flat(lid, grandShape(w, L), lidMat, w / 2, 0.2, 0);
      const ang = o.closed ? 0 : 0.55;
      lid.rotation.z = ang;
      if (ang) rod(g, [w * 0.36, caseY + caseH, zKey - L * 0.3], [-w / 2 + (w * 0.86) * Math.cos(ang), caseY + caseH + w * 0.86 * Math.sin(ang), zKey - L * 0.3], 0.4, mat);
      // keyboard block, keys, fallboard and music desk
      const ky = caseY + 1;
      boxB(g, w, 4.5, kd + 1.5, mat, 0, ky - 4.5, d / 2 - kd / 2 - 0.4);
      [-1, 1].forEach((sx) => boxB(g, 2.4, 7, kd, mat, sx * (w / 2 - 1.2), ky - 4.5, d / 2 - kd / 2 - 0.4));
      keyRow(g, 0, w - 5.2, ky, d / 2 - 0.6, o.keys || 88, 9);
      boxB(g, w - 5, 2.6, 2.5, mat, 0, ky + 1.2, zKey + 1.2);
      const desk = boxB(g, w * 0.55, 10, 0.8, mat, 0, caseY + caseH, zKey - 2);
      desk.rotation.x = -0.3;
      // three legs with brass castors, lyre and pedals
      const leg = (x, z) => {
        cyl(g, 1.8, 1.3, caseY - 2, mat, x, 2, z, 16);
        cyl(g, 1.5, 1.5, 2, std(0xb48a3c, 0.3, 0.9, { key: 'castor' }), x, 0, z, 12);
      };
      leg(-w / 2 + 4, zKey - 3);
      leg(w / 2 - 4, zKey - 3);
      leg(-w * 0.32, zKey - L * 0.85);
      boxB(g, 4, caseY - 4, 1.2, mat, 0, 3, zKey - 3);
      [-1.6, 0, 1.6].forEach((x) => boxB(g, 0.8, 0.5, 3.5, std(0xb48a3c, 0.3, 0.9, { key: 'castor' }), x, 3, zKey - 1));
    },
  });

  /* ----------------------------------------------------------- upright */

  S.define('upright', {
    build(g, o, w, h, d) {
      const mat = o.wood ? wood(0x4a2814, 'mahog') : polish();
      const keyY = Math.min(28, h * 0.58);
      const caseD = d * 0.55;
      const zBack = -d / 2;
      boxB(g, w, h, caseD, mat, 0, 0, zBack + caseD / 2);
      boxB(g, w + 0.6, 1.2, caseD + 1.4, mat, 0, h - 1.2, zBack + caseD / 2 + 0.3); // top lid
      // keybed and cheeks
      const kz = zBack + caseD;
      boxB(g, w, 3.5, 8, mat, 0, keyY - 3.5, kz + 4);
      [-1, 1].forEach((sx) => boxB(g, 2.2, 6.5, 8.5, mat, sx * (w / 2 - 1.1), keyY - 3.5, kz + 4.2));
      keyRow(g, 0, w - 4.6, keyY, kz + 7.6, o.keys || 88, 9);
      // music desk
      const desk = boxB(g, w - 6, 9, 0.8, mat, 0, keyY + 4, kz + 0.6);
      desk.rotation.x = 0.1;
      // toe blocks / legs and pedals
      [-1, 1].forEach((sx) => {
        cyl(g, 1.3, 1.1, keyY - 3.5, mat, sx * (w / 2 - 2.5), 0, kz + 6.5, 14);
        boxB(g, 3, 2, d - caseD, mat, sx * (w / 2 - 2.5), 0, kz + (d - caseD) / 2);
      });
      [-1.6, 0, 1.6].forEach((x) => boxB(g, 0.8, 0.5, 3, MAT.brushed(), x, 2.5, kz + 1.4));
    },
  });

  /* ------------------------------------------------------------- bench */

  S.define('bench', {
    build(g, o, w, h, d) {
      const mat = polish();
      rbox(g, w, 2.6, d, 0.6, std(0x111111, 0.85, 0, { key: 'benchPad' }), 0, h - 1.3, 0);
      boxB(g, w - 1, 2.2, d - 1, mat, 0, h - 4.8, 0);
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => boxB(g, 1.6, h - 4.8, 1.6, mat, sx * (w / 2 - 1.5), 0, sz * (d / 2 - 1.5))));
      if (o.adjust) [-1, 1].forEach((sx) => cyl(g, 1, 1, 0.8, MAT.chrome(), sx * (w / 2 + 0.2), h - 4, 0).rotation.z = PI / 2);
    },
  });

  /* ------------------------------------------------------------- organ */

  function drawbars(g, x, y, z, n, mat) {
    const cols = [0x5a2a14, 0x5a2a14, 0xf1efe8, 0xf1efe8, 0x111111, 0xf1efe8, 0x111111, 0x111111, 0xf1efe8];
    for (let i = 0; i < n; i++) {
      const c = cols[i % 9];
      cyl(g, 0.3, 0.3, 1 + ((i * 7) % 5) * 0.4, std(c, 0.4, 0, { key: 'db' + c }), x + i * 0.9, y, z, 8);
    }
  }

  S.define('organ', {
    build(g, o, w, h, d) {
      const m = wood(0x4b2612, 'organ');
      const dark = std(0x150a04, 0.5);
      const closed = o.style === 'c';
      const upper = h - 5;
      // cabinet: top box with the manuals, legs or closed sides
      const cabD = d * 0.62, cabH = 16;
      boxB(g, w, cabH, cabD, m, 0, upper - cabH + 5, -d / 2 + cabD / 2);
      boxB(g, w + 1, 1, cabD + 1, m, 0, upper + 5, -d / 2 + cabD / 2); // lid
      if (closed) {
        [-1, 1].forEach((sx) => boxB(g, 1.4, upper - cabH + 5, d - 2, m, sx * (w / 2 - 0.7), 0, 0));
        boxB(g, w - 2, upper - cabH + 5, 0.8, m, 0, 0, -d / 2 + 0.4);
      } else {
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
          const x = sx * (w / 2 - 2.5), z = sz * (cabD / 2 - 2.5) - d / 2 + cabD / 2;
          cyl(g, 1.5, 1.1, upper - cabH + 5, m, x, 0, z, 14);
          sphere(g, 1.8, m, x, (upper - cabH + 5) * 0.75, z, 12).scale.y = 0.6;
        }));
        boxB(g, w - 4, 1.2, 2, m, 0, 4, -d / 2 + 2); // stretcher
      }
      // two manuals stepped toward the player (+z)
      const zf = -d / 2 + cabD + 7;
      boxB(g, w - 6, 3, 8, m, 0, upper - 6, zf - 4);
      keyRow(g, 1, w - 12, upper - 3, zf, 61, 0, { wl: 5.2 });
      boxB(g, w - 6, 2.5, 6, m, 0, upper - 1.4, zf - 9.5);
      keyRow(g, 1, w - 12, upper + 1.1, zf - 6.2, 61, 0, { wl: 5.2 });
      // preset keys (reverse colours) at the left of each manual
      keyRow(g, -w / 2 + 5, 3.5, upper - 3, zf, 12, 0, { wl: 4.6, reversed: true });
      keyRow(g, -w / 2 + 5, 3.5, upper + 1.1, zf - 6.2, 12, 0, { wl: 4.6, reversed: true });
      // drawbars and switches on the back rail
      drawbars(g, -w * 0.36, upper + 3.6, zf - 11.5, 9, dark);
      drawbars(g, w * 0.04, upper + 3.6, zf - 11.5, 9, dark);
      [-1, 1].forEach((sx) => cyl(g, 0.7, 0.7, 0.6, std(0xf1efe8, 0.4, 0, { key: 'tab' }), sx * w * 0.42, upper + 3.6, zf - 11.5, 10));
      // pedalboard and swell pedal
      const pz = d / 2 - 9;
      boxB(g, w * 0.7, 1.5, 18, m, 0, 0, pz);
      for (let i = 0; i < 25; i++) {
        const bl = isBlack(i);
        boxB(g, 1.2, bl ? 1.6 : 1, bl ? 9 : 16, bl ? ebony() : std(0xd9c7a1, 0.5, 0, { key: 'pedal' }), -w * 0.33 + i * (w * 0.66 / 24), 1.5, pz + (bl ? -4 : 0));
      }
      const sw = boxB(g, 4, 1.2, 10, dark, w * 0.18, 4.5, zf + 2);
      sw.rotation.x = -0.25;
      // bench
      if (o.bench !== false) {
        boxB(g, w * 0.75, 1.6, 12, m, 0, 26, d / 2 + 4);
      }
    },
  });

  /* ----------------------------------------------------------- rotary */

  S.define('rotary', {
    // Rotary speaker cabinet (122-style): walnut cabinet with an overhanging lid, a louvred horn
    // compartment at the top and a louvred drum compartment at the bottom (front and sides),
    // solid band between, on a plinth with castors. Original geometry.
    build(g, o, w, h, d) {
      const m = wood(0x7a4524, 'rotary2');
      const blk = std(0x080808, 0.95, 0, { key: 'rotBack' });
      const cast = 1.6;
      // castors
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        cyl(g, 0.9, 0.9, 0.9, MAT.rubber(), sx * (w / 2 - 2), 0.1, sz * (d / 2 - 2), 12).rotation.x = PI / 2;
        box(g, 1.2, 0.8, 1.2, MAT.chrome(), sx * (w / 2 - 2), cast - 0.3, sz * (d / 2 - 2));
      });
      const y0 = cast, H = h - cast;
      boxB(g, w, 2.4, d, m, 0, y0, 0); // plinth
      boxB(g, w - 1.6, H - 3.6, d - 1.6, blk, 0, y0 + 2.4, 0); // dark inner box behind louvres
      // corner posts
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => boxB(g, 1.4, H - 3.6, 1.4, m, sx * (w / 2 - 0.7), y0 + 2.4, sz * (d / 2 - 0.7)));
      // lid with a moulded edge
      boxB(g, w + 1, 1.2, d + 1, m, 0, h - 1.2, 0);
      boxB(g, w + 0.4, 0.8, d + 0.4, m, 0, h - 2, 0);
      // solid band between the compartments, and the back panel
      const bandY = y0 + H * 0.46, bandH = H * 0.16;
      boxB(g, w - 0.2, bandH, d - 0.2, m, 0, bandY, 0);
      boxB(g, w - 0.2, H - 3.6, 0.6, m, 0, y0 + 2.4, -d / 2 + 0.3);
      // louvres: angled slats on the front and both sides
      const slat = (y, x, z, len, rotY) => {
        const sl = box(g, len, 0.35, 1.3, m, x, y, z);
        sl.rotation.set(0, rotY, 0);
        sl.rotateX(-0.6);
      };
      const louvres = (ya, yb) => {
        for (let y = ya + 0.8; y < yb - 0.4; y += 1.45) {
          slat(y, 0, d / 2 - 0.6, w - 2.6, 0);
          [-1, 1].forEach((sx) => slat(y, sx * (w / 2 - 0.6), -0.6, d - 3.6, sx * PI / 2));
        }
      };
      louvres(bandY + bandH, h - 2);
      louvres(y0 + 2.4, bandY);
    },
  });

  /* --------------------------------------------------- electric pianos */

  function chromeLegs(g, w, d, top, splay = 0.12) {
    const m = MAT.chrome();
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
      const x = sx * (w / 2 - 3), z = sz * (d / 2 - 3);
      rod(g, [x, top, z], [x + sx * top * splay * 0.3, 0.8, z + sz * top * splay * 0.3], 0.55, m, 10);
      sphere(g, 0.8, MAT.rubber(), x + sx * top * splay * 0.3, 0.6, z + sz * top * splay * 0.3, 8);
    }));
  }

  // Generic vintage keyboard in a case: style 'ep' (tolex lid, chrome legs), 'wurli' (cream case),
  // 'clav' (tolex, hinged lid), 'combo' (orange top, reversed keys on a Z-stand), 'mello' (cabinet),
  // 'mono' (small synth with wooden cheeks), 'harpsi' (wooden wing case on a stand), 'celesta' (small upright).
  S.define('vintagekeys', {
    build(g, o, w, h, d) {
      const st = o.style || 'ep';
      if (st === 'celesta') return S.registry.upright.build(g, { wood: true, keys: 49 }, w, h, d);
      const legs = o.legs !== false && h > 14;
      const caseH = st === 'mono' ? Math.min(h, 5) : st === 'mello' ? h : st === 'harpsi' ? 10 : 7;
      const top = legs && st !== 'mello' ? h - caseH : 0;
      if (st === 'mello') {
        const body = std(0xe9e3d4, 0.5, 0, { key: 'melloBody' });
        boxB(g, w, h - 6, d, wood(0x6b3c1c, 'mello'), 0, 0, 0);
        boxB(g, w, 6, d * 0.55, body, 0, h - 6, -d / 2 + d * 0.275);
        keyRow(g, 0, w - 6, h - 6, d / 2 - 0.3, 35, 7);
        [-1, 1].forEach((sx) => boxB(g, 2.4, 2.5, d * 0.45, body, sx * (w / 2 - 1.2), h - 6, d / 2 - d * 0.225));
        return;
      }
      if (st === 'harpsi') {
        const m = wood(0x6a3a18, 'harpsi');
        const geo = new T.ExtrudeGeometry(grandShape(w, d - 6), { depth: caseH, bevelEnabled: false, curveSegments: 16 });
        geo.rotateX(-PI / 2);
        add(g, geo, m, 0, top, d / 2 - 6);
        boxB(g, w, 2, 7, m, 0, top + 1, d / 2 - 3.5);
        keyRow(g, 0, w - 4, top + 3, d / 2 - 0.4, 61, 5, { reversed: true, wl: 4.5 });
        keyRow(g, 0, w - 4, top + 5.2, d / 2 - 4, 61, 5, { reversed: true, wl: 3.6 });
        // turned legs
        [[-w / 2 + 3, d / 2 - 4], [w / 2 - 3, d / 2 - 4], [-w / 2 + 3, -d * 0.2], [w * 0.1, -d * 0.4]].forEach(([x, z]) => cyl(g, 1.2, 1, top, m, x, 0, z, 12));
        return;
      }
      const caseMat = st === 'wurli' ? std(o.color || 0xd8c9a8, 0.45, 0, { key: 'wurli' + (o.color || '') }) : st === 'combo' ? std(0x1a1a1a, 0.5) : st === 'mono' ? std(0x161616, 0.4) : tolex();
      const keys = { ep: 73, wurli: 64, clav: 60, combo: 44, mono: 37 }[st];
      const first = { ep: 4, wurli: 9, clav: 5, combo: 5, mono: 0 }[st];
      const kd = Math.min(7, d * 0.45);
      // lower case
      if (st === 'wurli') {
        rbox(g, w, caseH * 0.55, d, 1.6, caseMat, 0, top + caseH * 0.275, 0);
      } else boxB(g, w, caseH * 0.55, d, caseMat, 0, top, 0);
      // panel / lid behind the keys
      const panD = d - kd - 0.6;
      if (st === 'ep') {
        boxB(g, w, caseH * 0.35, panD, tolex(), 0, top + caseH * 0.55, -d / 2 + panD / 2);
        [-1, 1].forEach((sx) => boxB(g, 1.6, caseH * 0.45, d - panD, tolex(), sx * (w / 2 - 0.8), top + caseH * 0.55, d / 2 - (d - panD) / 2));
        const lid = rbox(g, w - 0.4, 2.2, panD, 1, tolex(), 0, top + caseH, -d / 2 + panD / 2);
        boxB(g, w - 2, 1.2, 1.4, std(0x0e0e0e, 0.4, 0.2), 0, top + caseH - 1, -d / 2 + panD + 0.2); // name rail
        lid.scale.y = 1;
      } else if (st === 'combo') {
        boxB(g, w, caseH * 0.5, panD, std(0xd2531b, 0.4, 0, { key: 'comboOrange' }), 0, top + caseH * 0.55, -d / 2 + panD / 2);
        drawbars(g, -w * 0.3, top + caseH * 1.05, -d / 2 + panD * 0.5, 9);
      } else if (st === 'clav') {
        boxB(g, w, caseH * 0.45, panD, caseMat, 0, top + caseH * 0.55, -d / 2 + panD / 2);
        const lid = boxB(g, w, 0.6, panD, caseMat, 0, top + caseH, -d / 2 + 0.6);
        lid.rotation.x = -0.15;
      } else if (st === 'mono') {
        boxB(g, w - 3, caseH * 0.45, panD, std(0x1b1b1b, 0.4), 0, top + caseH * 0.55, -d / 2 + panD / 2);
        [-1, 1].forEach((sx) => boxB(g, 1.4, caseH + 0.8, d, wood(0x7a4524, 'cheek'), sx * (w / 2 - 0.7), top, 0));
        const r = rng(3);
        for (let i = 0; i < 22; i++) cyl(g, 0.45, 0.5, 0.8, std(0x0d0d0d, 0.4), -w / 2 + 3 + (i % 11) * ((w - 6) / 10), top + caseH, -d / 2 + 1.6 + Math.floor(i / 11) * (panD * 0.45) + r(), 12);
      } else {
        rbox(g, w, caseH * 0.6, panD, 1.6, caseMat, 0, top + caseH * 0.85, -d / 2 + panD / 2);
        [-1, 1].forEach((sx) => rbox(g, 2, caseH * 0.4, d - panD + 1, 0.8, caseMat, sx * (w / 2 - 1), top + caseH * 0.7, d / 2 - (d - panD) / 2));
      }
      const kw = w - (st === 'mono' ? 8 : 5);
      keyRow(g, st === 'mono' ? 2 : 0, kw, top + caseH * 0.55, d / 2 - 0.3, keys, first, { reversed: st === 'combo', wl: Math.min(5.6, kd) });
      if (st === 'mono') [0.9, 2.3].forEach((x) => (cyl(g, 1.1, 1.1, 0.6, std(0x111111, 0.6), -w / 2 + 2.4 + x, top + caseH * 0.55 + 0.4, d / 2 - 2.8).rotation.z = PI / 2));
      if (legs) {
        if (st === 'combo') {
          // chrome Z-stand
          const m = MAT.chrome();
          [-1, 1].forEach((sx) => {
            const x = sx * (w / 2 - 4);
            rod(g, [x, top, -d * 0.2], [x, top * 0.5, d * 0.35], 0.5, m);
            rod(g, [x, top * 0.5, d * 0.35], [x, 0.6, -d * 0.4], 0.5, m);
            rod(g, [x, 0.6, -d * 0.6], [x, 0.6, d * 0.2], 0.5, m);
          });
        } else if (o.amp) {
          // suitcase amp underneath, keyboard on top
          boxB(g, w, top, d, tolex(), 0, 0, 0);
          boxB(g, w - 3, top * 0.6, 0.2, std(0x6f6a5c, 0.9, 0, { key: 'cloth' }), 0, top * 0.2, d / 2 + 0.05);
          [-1, 1].forEach((sx) => boxB(g, 1.4, top, d, std(0x111111, 0.6), sx * (w / 2 - 0.7), 0, 0));
        } else chromeLegs(g, w, d, top);
        if (st !== 'mono' && st !== 'combo') boxB(g, 3, 1.4, 4.5, std(0x111111, 0.5), w * 0.1, 0, d / 2 + 4); // sustain pedal
      }
    },
  });

  // Keyboard stand on its own: single X-stand, or a two-tier stand
  S.define('kbstand', {
    build(g, o, w, h, d) {
      if (S.xStand) S.xStand(g, w, d * 0.9, o.tier2 ? Math.min(31, h * 0.75) : h);
      if (o.tier2) {
        const m = MAT.satin();
        [-1, 1].forEach((sx) => {
          rod(g, [sx * w * 0.3, h * 0.7, 0], [sx * w * 0.3, h, -d / 2 + 3], 0.6, m);
          rod(g, [sx * w * 0.3, h - 0.2, -d / 2 + 1], [sx * w * 0.3, h - 0.2, -d / 2 + 9], 0.5, m);
        });
      }
    },
  });

  S.pianoParts = { keyRow, woodTex: wood, polish };
})();
