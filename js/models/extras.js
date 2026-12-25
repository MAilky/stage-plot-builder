/*
 * Extras: set dressing and fun stage props.
 * Typical real sizes (inches): Chesterfield 3-seat 84 × 36 × 30; wingback chair 32 × 34 × 44;
 * standard lamp 64 tall with a 20" shade; tripod floor lamp 72 tall; potted palm 84;
 * potted tree 96; saguaro prop 72; prop skull 20 wide; easel 66 tall; disco ball 20";
 * candelabra 60; dress form 64; hay bale 36 × 18 × 14; gramophone horn 24"; flamingo 48.
 * Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, torus, rbox, lathe, canvasTex, M, rng } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tube = (g, pts, r, mat, seg = 48, rad = 12) =>
    add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, rad), mat);
  const ds = (key, make) => M(key, () => {
    const m = make();
    m.side = T.DoubleSide;
    return m;
  });
  const wood = (col = 0x5a3620, key = 'xWood') =>
    std(0xffffff, 0.55, 0, {
      key,
      map: canvasTex(key + 'T', 128, 256, (c, cw, ch) => {
        c.fillStyle = '#' + col.toString(16).padStart(6, '0');
        c.fillRect(0, 0, cw, ch);
        const r = rng(col & 255);
        for (let i = 0; i < 60; i++) {
          c.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,220,180'},${0.05 + r() * 0.08})`;
          c.lineWidth = 1 + r() * 2;
          c.beginPath();
          const x = r() * cw;
          c.moveTo(x, 0);
          c.bezierCurveTo(x + r() * 10 - 5, ch * 0.3, x + r() * 10 - 5, ch * 0.7, x + r() * 6 - 3, ch);
          c.stroke();
        }
      }),
    });
  const brass = () => std(0xb8893a, 0.3, 0.85, { key: 'xBrass' });
  const gold = () => std(0xc9a040, 0.28, 0.9, { key: 'xGold' });
  const bone = () => std(0xe6dcc2, 0.55, 0, { key: 'xBone' });
  const dark = () => std(0x0b0806, 0.9, 0, { key: 'xHole' });

  /* ------------------------------------------------------- seating */

  // tufted leather: diamond button pattern
  const tufted = (col) => std(0xffffff, 0.42, 0, {
    key: 'xTuft' + col,
    map: canvasTex('xTuftT' + col, 256, 256, (c, cw, ch) => {
      c.fillStyle = '#' + col.toString(16).padStart(6, '0');
      c.fillRect(0, 0, cw, ch);
      c.strokeStyle = 'rgba(0,0,0,0.35)';
      c.lineWidth = 2;
      for (let i = -4; i < 8; i++) {
        c.beginPath();
        c.moveTo(i * 64, 0);
        c.lineTo(i * 64 + 256, 256);
        c.moveTo(i * 64 + 256, 0);
        c.lineTo(i * 64, 256);
        c.stroke();
      }
      for (let y = 0; y <= 4; y++)
        for (let x = 0; x <= 4; x++) {
          const px = x * 64 + (y % 2 ? 32 : 0), py = y * 64;
          const gr = c.createRadialGradient(px, py, 1, px, py, 14);
          gr.addColorStop(0, 'rgba(0,0,0,0.75)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = gr;
          c.fillRect(px - 14, py - 14, 28, 28);
        }
    }, [2, 1]),
  });

  S.define('chesterfield', {
    build(g, o, w, h, d) {
      const col = o.color || 0x5a1d14;
      const lea = std(col, 0.42, 0, { key: 'xLea' + col });
      const tuft = tufted(col);
      const armH = Math.min(h, 30);
      // plinth and seat
      rbox(g, w - 2, 11, d - 2, 1.5, lea, 0, 9.5, 0);
      const n = Math.max(2, Math.round((w - 16) / 24));
      const cw = (w - 16) / n;
      for (let i = 0; i < n; i++) rbox(g, cw - 0.5, 5, d - 11, 2, lea, -w / 2 + 8 + cw * (i + 0.5), 17.2, 3);
      // tufted back, same height as the arms, with a rolled top
      rbox(g, w - 4, armH - 14, 7, 1.5, tuft, 0, 14 + (armH - 14) / 2, -d / 2 + 4.5);
      const roll = cyl(g, 3.6, 3.6, w - 4, lea, 0, 0, 0, 32);
      roll.rotation.z = PI / 2;
      roll.position.set(0, armH - 3, -d / 2 + 4.5);
      // arms: tufted panels with a scroll on top running front to back
      [-1, 1].forEach((sx) => {
        const x = sx * (w / 2 - 4);
        rbox(g, 7, armH - 6, d - 2, 1.5, tuft, x, 4 + (armH - 6) / 2, 0);
        const sc = cyl(g, 4.2, 4.2, d - 1, lea, 0, 0, 0, 32);
        sc.rotation.x = PI / 2;
        sc.position.set(x + sx * 0.6, armH - 3.5, 0);
        // scroll end faces
        [-1, 1].forEach((sz) => {
          const f = add(g, new T.CircleGeometry(4.25, 32), std(col - 0x0a0a0a > 0 ? col - 0x0a0505 : col, 0.5, 0, { key: 'xLeaEnd' + col }), x + sx * 0.6, armH - 3.5, sz * (d / 2 - 0.45));
          f.rotation.y = sz > 0 ? 0 : PI;
        });
        // studs along the front of the arm
        for (let i = 0; i < 9; i++) {
          const a = (i / 8) * PI * 1.4 - PI * 0.2;
          sphere(g, 0.28, brass(), x + sx * 0.6 + Math.cos(a) * 4.3 * sx, armH - 3.5 + Math.sin(a) * 4.3, d / 2 - 0.3, 8);
        }
      });
      // turned feet
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => lathe(g, [[0.001, 0], [1.1, 0], [1.4, 1.2], [1.0, 2.4], [1.5, 3.6], [1.5, 4], [0.001, 4]], wood(0x2a160b, 'xFoot'), sx * (w / 2 - 4), 0, sz * (d / 2 - 4), 20)));
    },
  });

  S.define('wingback', {
    build(g, o, w, h, d) {
      const col = o.color || 0x1f4a3a;
      const vel = std(col, 0.85, 0, { key: 'xVel' + col });
      rbox(g, w - 6, 6, d - 6, 2, vel, 0, 16, 2);
      rbox(g, w - 2, 9, d - 2, 1.5, vel, 0, 9, 0);
      // tall back
      const back = rbox(g, w - 4, h - 12, 6, 2.5, vel, 0, 12 + (h - 12) / 2, -d / 2 + 4);
      back.rotation.x = -0.08;
      // wings: shaped panels that curve forward from the back
      [-1, 1].forEach((sx) => {
        const s = new T.Shape();
        s.moveTo(0, 0);
        s.lineTo(d * 0.42, 0);
        s.bezierCurveTo(d * 0.42, (h - 20) * 0.5, d * 0.2, (h - 20) * 0.55, d * 0.22, (h - 20) * 0.8);
        s.bezierCurveTo(d * 0.2, h - 20, 0, h - 18, 0, h - 20);
        s.lineTo(0, 0);
        const m = add(g, new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 3, curveSegments: 16 }), vel, sx * (w / 2 - 1.5) - 1.5, 20, -d / 2 + 3);
        m.rotation.y = -PI / 2;
        if (sx < 0) m.position.x = -w / 2 + 4.5;
        // rolled arm below the wing
        const r = cyl(g, 2.6, 2.6, d * 0.7, vel, 0, 0, 0, 24);
        r.rotation.x = PI / 2;
        r.position.set(sx * (w / 2 - 3), 23, d * 0.08);
        rbox(g, 5, 14, d * 0.7, 1.5, vel, sx * (w / 2 - 3), 14, d * 0.08);
      });
      // cabriole-ish legs
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
        const L = tube(g, [[sx * (w / 2 - 3), 5, sz * (d / 2 - 3)], [sx * (w / 2 - 2.6), 2.5, sz * (d / 2 - 2.4)], [sx * (w / 2 - 3.2), 0.2, sz * (d / 2 - 2.8)]], 0.8, wood(0x3a2010, 'xLeg'), 12, 10);
        return L;
      }));
    },
  });

  /* --------------------------------------------------------- lamps */

  S.define('stdlamp', {
    build(g, o, w, h, d) {
      const b = brass();
      lathe(g, [[0.001, 0], [w * 0.32, 0], [w * 0.33, 0.6], [w * 0.22, 1.6], [1.2, 3.2], [0.6, 4.2], [0.001, 4.2]], b, 0, 0, 0, 40);
      // turned pole with knops
      cyl(g, 0.45, 0.45, h - 18, b, 0, 4, 0, 16);
      [h * 0.32, h * 0.55].forEach((y) => sphere(g, 1.0, b, 0, y, 0, 20));
      // pleated, fringed shade with a warm glow
      const shadeH = 12, rT = w * 0.24, rB = w * 0.48;
      const shadeMat = ds('xShade', () => new T.MeshStandardMaterial({
        color: 0xf0d9b0, roughness: 0.9, emissive: 0xffb060, emissiveIntensity: 0.45,
        map: canvasTex('xPleat', 256, 32, (c, cw, ch) => {
          for (let x = 0; x < cw; x += 8) {
            const gr = c.createLinearGradient(x, 0, x + 8, 0);
            gr.addColorStop(0, '#f6e2bc');
            gr.addColorStop(1, '#c9a878');
            c.fillStyle = gr;
            c.fillRect(x, 0, 8, ch);
          }
        }),
      }));
      const sh = add(g, new T.CylinderGeometry(rT, rB, shadeH, 64, 1, true), shadeMat, 0, h - shadeH / 2 - 1.5, 0);
      sh.castShadow = false;
      const fr = add(g, new T.CylinderGeometry(rB + 0.05, rB + 0.25, 2.4, 64, 1, true), ds('xFringe', () => new T.MeshStandardMaterial({ color: 0xc89a50, roughness: 0.9, transparent: true, alphaTest: 0.4, alphaMap: canvasTex('xFringeA', 256, 16, (c, cw, ch) => {
        c.fillStyle = '#000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#fff';
        for (let x = 0; x < cw; x += 3) c.fillRect(x, 0, 1.6, ch);
      }) })), 0, h - shadeH - 1.5 - 1.2, 0);
      fr.castShadow = false;
      torus(g, rT, 0.2, gold(), 0, h - 1.5, 0);
      torus(g, rB, 0.22, gold(), 0, h - shadeH - 1.5, 0);
      // bulb glow inside
      sphere(g, 1.6, std(0xfff2d0, 0.3, 0, { key: 'xBulb', emissive: 0xffd890, emissiveIntensity: 1 }), 0, h - shadeH * 0.6, 0, 16);
    },
  });

  // big tripod floor lamp: a searchlight-style drum on a wooden surveyor's tripod
  S.define('tripodlamp', {
    build(g, o, w, h, d) {
      const tw = wood(0x7a5030, 'xTripod');
      const hubY = h - 16;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 2;
        rod(g, [Math.cos(a) * w * 0.42, 0, Math.sin(a) * w * 0.42], [Math.cos(a) * 1.4, hubY, Math.sin(a) * 1.4], 0.75, tw, 12);
        cyl(g, 0.8, 0.6, 1, MAT.satin(), Math.cos(a) * w * 0.42, 0, Math.sin(a) * w * 0.42, 12);
      }
      cyl(g, 2.2, 2.2, 2.4, MAT.satin(), 0, hubY - 1, 0, 24);
      // yoke and drum head tipped toward the audience
      const head = new T.Group();
      head.position.set(0, hubY + 9, 0);
      head.rotation.x = 0.35;
      g.add(head);
      [-1, 1].forEach((sx) => rod(g, [sx * 9.5, hubY + 1.2, 0], [sx * 9.5, hubY + 9, 0], 0.5, MAT.satin()));
      rod(g, [-9.5, hubY + 1.2, 0], [9.5, hubY + 1.2, 0], 0.5, MAT.satin());
      const drum = cyl(head, 8.5, 7.5, 12, std(0x1b1b1c, 0.4, 0.6, { key: 'xDrum' }), 0, -6, 0, 48);
      drum.rotation.x = PI / 2;
      drum.position.set(0, 0, 0);
      torus(head, 8.6, 0.6, MAT.chrome(), 0, 0, 6, 0);
      const lens = add(head, new T.CircleGeometry(8.2, 48), std(0xfff4dc, 0.2, 0, { key: 'xLens', emissive: 0xffe0a0, emissiveIntensity: 0.9 }), 0, 0, 6.05);
      lens.castShadow = false;
      [-1, 1].forEach((sx) => cyl(head, 1.3, 1.3, 1, MAT.chrome(), sx * 9, 0, 0, 16).rotation.z = PI / 2);
    },
  });

  /* -------------------------------------------------------- plants */

  const pot = (g, r, ph, col = 0x8a4a2a) => {
    lathe(g, [[0.001, 0], [r * 0.72, 0], [r * 0.95, ph * 0.86], [r, ph * 0.88], [r, ph], [r * 0.9, ph], [0.001, ph * 0.9]], std(col, 0.8, 0, { key: 'xPot' + col }), 0, 0, 0, 40);
    lathe(g, [[0.001, ph * 0.84], [r * 0.9, ph * 0.84], [0.001, ph * 0.86]], std(0x3a2a1a, 1, 0, { key: 'xSoil' }), 0, 0, 0, 32);
  };
  const leafMat = (col, key) => ds(key, () => new T.MeshStandardMaterial({ color: col, roughness: 0.65 }));

  // pinnate palm frond: a serrated feather shape, drooping along its length
  function frond(len, wid, mat) {
    const s = new T.Shape();
    s.moveTo(0, 0);
    const n = 22;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const ww = wid * Math.sin(PI * Math.min(1, t * 1.05)) * (1 - t * 0.35);
      s.lineTo(t * len - len / n * 0.5, ww);
      s.lineTo(t * len, ww * 0.25);
    }
    for (let i = n; i >= 1; i--) {
      const t = i / n;
      const ww = wid * Math.sin(PI * Math.min(1, t * 1.05)) * (1 - t * 0.35);
      s.lineTo(t * len, -ww * 0.25);
      s.lineTo(t * len - len / n * 0.5, -ww);
    }
    s.lineTo(0, 0);
    const geo = new T.ShapeGeometry(s, 2);
    geo.rotateX(-PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const t = x / len;
      // arch up then droop; leaflets fold up into a shallow V
      p.setY(i, len * (0.35 * t - 0.75 * t * t) + Math.abs(z) * 0.35);
    }
    geo.computeVertexNormals();
    return new T.Mesh(geo, mat);
  }

  S.define('palm', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2;
      const ph = Math.min(18, h * 0.2);
      pot(g, R * 0.42, ph, 0x2a2a2a);
      // ringed trunk leaning a little
      const top = [R * 0.15, h * 0.72, -R * 0.05];
      const tr = std(0xffffff, 0.9, 0, {
        key: 'xPalmBark',
        map: canvasTex('xPalmBarkT', 64, 256, (c, cw, ch) => {
          c.fillStyle = '#7a6040';
          c.fillRect(0, 0, cw, ch);
          for (let y = 0; y < ch; y += 10) {
            c.fillStyle = '#4a3820';
            c.fillRect(0, y, cw, 3);
          }
        }, [1, 4]),
      });
      tube(g, [[0, ph * 0.8, 0], [R * 0.02, h * 0.35, 0], [R * 0.1, h * 0.58, -R * 0.03], top], 1.6, tr, 24, 16);
      const leaf = leafMat(0x3f7a2c, 'xPalmLeaf');
      const r = rng(7);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * PI * 2 + r() * 0.3;
        const f = frond(R * (0.85 + r() * 0.25), R * 0.2, leaf);
        f.position.set(...top);
        f.rotation.set(0, -a, (r() - 0.3) * 0.35);
        f.castShadow = true;
        g.add(f);
      }
    },
  });

  S.define('tree', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2;
      const ph = Math.min(20, h * 0.2);
      pot(g, R * 0.38, ph, 0x5a5a58);
      const bark = std(0x5b4a3a, 0.95, 0, { key: 'xBark' });
      const trunkTop = h * 0.55;
      tube(g, [[0, ph * 0.8, 0], [R * 0.05, h * 0.3, 0], [-R * 0.05, trunkTop, R * 0.02]], 1.9, bark, 16, 14);
      const r = rng(3);
      const leafy = [0x355f27, 0x3f6e2d, 0x2d5321, 0x4a7a34].map((c, i) => std(c, 0.8, 0, { key: 'xCan' + i, flatShading: true }));
      const tips = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2 + r() * 0.4;
        const tip = [Math.cos(a) * R * 0.55, trunkTop + h * (0.12 + r() * 0.15), Math.sin(a) * R * 0.55];
        tube(g, [[-R * 0.05, trunkTop - 4, 0], [tip[0] * 0.45, (trunkTop + tip[1]) / 2, tip[2] * 0.45], tip], 0.9, bark, 10, 10);
        tips.push(tip);
      }
      tips.push([0, h * 0.85, 0]);
      // canopy: clusters of faceted leaf masses
      tips.forEach((t, i) => {
        for (let k = 0; k < 4; k++) {
          const s = R * (0.22 + r() * 0.14);
          const m = add(g, new T.IcosahedronGeometry(s, 1), leafy[(i + k) % 4], t[0] + (r() - 0.5) * s, Math.min(h - s * 0.7, t[1] + (r() - 0.3) * s), t[2] + (r() - 0.5) * s);
          m.scale.y = 0.75;
        }
      });
    },
  });

  S.define('cactus', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2;
      const ph = Math.min(12, h * 0.15);
      pot(g, R * 0.42, ph, 0xb86a3c);
      const skin = std(0xffffff, 0.7, 0, {
        key: 'xCactus',
        map: canvasTex('xCactusT', 256, 64, (c, cw, ch) => {
          for (let x = 0; x < cw; x += 16) {
            const gr = c.createLinearGradient(x, 0, x + 16, 0);
            gr.addColorStop(0, '#3f6a30');
            gr.addColorStop(0.5, '#7aae5a');
            gr.addColorStop(1, '#3f6a30');
            c.fillStyle = gr;
            c.fillRect(x, 0, 16, ch);
            c.fillStyle = '#e8e0c0';
            for (let y = 4; y < ch; y += 10) c.fillRect(x + 7, y, 2, 2);
          }
        }, [1, 3]),
      });
      const cr = R * 0.24;
      const col = (x0, y0, z0, x1, y1, z1, r) => {
        const pts = [[0.001, 0]];
        for (let i = 0; i <= 8; i++) pts.push([r * Math.sin((i / 8) * PI * 0.5) * 0.15 + r * 0.85, 0]);
        const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
        const geo = new T.CapsuleGeometry(r, len, 8, 24);
        const m = add(g, geo, skin, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        m.quaternion.setFromUnitVectors(V(0, 1, 0), V(x1 - x0, y1 - y0, z1 - z0).normalize());
        return m;
      };
      col(0, ph * 0.8, 0, 0, h - cr, 0, cr);
      // two arms: out then up
      [[-1, 0.38, 0.75], [1, 0.52, 0.9]].forEach(([sx, y, top]) => {
        const ar = cr * 0.7;
        tube(g, [[0, h * y, 0], [sx * R * 0.35, h * y + 1, 0], [sx * R * 0.55, h * y + R * 0.2, 0]], ar, skin, 16, 20);
        col(sx * R * 0.55, h * y + R * 0.2, 0, sx * R * 0.55, h * top - ar, 0, ar);
      });
    },
  });

  /* ------------------------------------------------- spooky things */

  // a prop skull, built along +z (face forward); s = overall width
  function skull(s, mat = bone()) {
    const g = new T.Group();
    const k = s / 6;
    const cran = add(g, new T.SphereGeometry(3 * k, 40, 28), mat, 0, 1.2 * k, -0.6 * k);
    cran.scale.set(1, 0.95, 1.18);
    // face block, cheekbones and brow
    const face = add(g, new T.SphereGeometry(2.4 * k, 32, 20), mat, 0, -0.4 * k, 1.0 * k);
    face.scale.set(1.05, 0.95, 0.8);
    [-1, 1].forEach((sx) => {
      const cb = add(g, new T.SphereGeometry(0.9 * k, 16, 12), mat, sx * 1.9 * k, -0.7 * k, 1.5 * k);
      cb.scale.set(1, 0.7, 1);
      // eye sockets
      const eye = add(g, new T.SphereGeometry(0.95 * k, 20, 14), dark(), sx * 1.05 * k, 0.1 * k, 2.05 * k);
      eye.scale.set(1, 0.95, 0.6);
    });
    // nose cavity: a little inverted heart
    const n = add(g, new T.ConeGeometry(0.45 * k, 1.1 * k, 3), dark(), 0, -1.0 * k, 2.95 * k);
    n.rotation.set(-0.25, 0, PI);
    // upper jaw and jaw bone with teeth
    rbox(g, 3.0 * k, 0.9 * k, 1.8 * k, 0.4 * k, mat, 0, -2.0 * k, 1.7 * k);
    const jaw = new T.Shape();
    jaw.moveTo(-1.6 * k, 0);
    jaw.bezierCurveTo(-1.7 * k, -1.3 * k, -0.8 * k, -1.7 * k, 0, -1.7 * k);
    jaw.bezierCurveTo(0.8 * k, -1.7 * k, 1.7 * k, -1.3 * k, 1.6 * k, 0);
    jaw.lineTo(-1.6 * k, 0);
    const jg = add(g, new T.ExtrudeGeometry(jaw, { depth: 1.2 * k, bevelEnabled: true, bevelSize: 0.3 * k, bevelThickness: 0.3 * k, bevelSegments: 3, curveSegments: 16 }), mat, 0, -2.6 * k, 1.1 * k);
    jg.scale.set(1, 0.8, 1);
    const tooth = std(0xf2ead4, 0.4, 0, { key: 'xTooth' });
    for (let i = 0; i < 8; i++) {
      const x = (-1.2 + i * 0.34) * k;
      const curve = Math.cos((x / (1.6 * k)) * PI * 0.5);
      rbox(g, 0.28 * k, 0.55 * k, 0.3 * k, 0.08 * k, tooth, x, -2.55 * k, (1.95 + curve * 0.75) * k);
    }
    return g;
  }

  S.define('skull', {
    build(g, o, w, h, d) {
      // a giant prop skull on a black plinth
      const plinth = Math.max(0, h - w * 1.05);
      if (plinth > 2) {
        rbox(g, w * 0.7, plinth, d * 0.7, 0.8, std(0x141414, 0.6, 0, { key: 'xPlinth' }), 0, plinth / 2, 0);
      }
      const s = skull(w * 0.85);
      s.position.set(0, plinth + w * 0.55, 0);
      g.add(s);
    },
  });

  // skeleton mic stand: spine column on a pelvis and base, ribcage, arms holding the mic out to the singer (-z)
  S.define('skelstand', {
    build(g, o, w, h, d) {
      const b = bone();
      const base = std(0x121212, 0.5, 0.3, { key: 'xSkBase' });
      lathe(g, [[0.001, 0], [w * 0.42, 0], [w * 0.44, 0.5], [w * 0.36, 1.4], [2, 2], [0.001, 2]], base, 0, 0, 0, 48);
      // feet bones splayed on the base
      [-1, 1].forEach((sx) => {
        rod(g, [sx * 2, 2, 0], [sx * 4.5, 1.6, -3.5], 0.5, b, 12);
        for (let t = 0; t < 4; t++) rod(g, [sx * 4.5, 1.6, -3.5], [sx * (4 + t * 0.6), 1.5, -5.5], 0.22, b, 8);
      });
      // pelvis
      const pel = add(g, new T.TorusGeometry(2.6, 1.0, 12, 32, PI * 1.3), b, 0, 7, 0);
      pel.rotation.set(PI / 2, 0, -PI * 0.15 - PI / 2);
      // lower legs as the stand column
      rod(g, [0, 2, 0], [0, 7, 0], 0.7, b, 16);
      // spine: stacked vertebrae with spinous processes
      const top = h - 16;
      const n = 22;
      for (let i = 0; i < n; i++) {
        const y = 8 + ((top - 8) * i) / n;
        const r = 0.85 - i * 0.015;
        cyl(g, r, r, ((top - 8) / n) * 0.7, b, 0, y, Math.sin((i / n) * PI) * 0.8, 16);
        rod(g, [0, y + 0.3, 0.5 + Math.sin((i / n) * PI) * 0.8], [0, y - 0.3, 1.6 + Math.sin((i / n) * PI) * 0.8], 0.22, b, 8);
      }
      // ribcage
      for (let i = 0; i < 7; i++) {
        const y = top - 3 - i * 1.7;
        const R = 3.6 + Math.sin((i / 7) * PI) * 1.4;
        const rib = add(g, new T.TorusGeometry(R, 0.32, 8, 32, PI * 1.6), b, 0, y, -R * 0.55 + 0.8);
        rib.rotation.set(PI / 2 + 0.25, 0, PI / 2 - PI * 0.8 + PI);
        rib.scale.set(1, 0.85, 1);
      }
      rbox(g, 1.1, 8, 0.6, 0.25, b, 0, top - 7, -6.2); // sternum
      // shoulders and arms reaching forward-up to the mic
      const sh = top + 0.5;
      rod(g, [-5, sh, -1], [5, sh, -1], 0.4, b, 12);
      const micP = [0, h - 2, -14];
      [-1, 1].forEach((sx) => {
        const elbow = [sx * 5.5, sh - 6, -7];
        rod(g, [sx * 5, sh, -1], elbow, 0.55, b, 12);
        sphere(g, 0.75, b, ...elbow, 12);
        const wrist = [sx * 1.4, micP[1] - 2.5, micP[2] + 1.5];
        rod(g, elbow, wrist, 0.45, b, 12);
        rod(g, [elbow[0] + sx * 0.5, elbow[1], elbow[2]], [wrist[0] + sx * 0.4, wrist[1], wrist[2]], 0.3, b, 8);
        // fingers curled round the mic
        for (let f = 0; f < 4; f++) {
          const y = wrist[1] + 0.5 + f * 0.55;
          tube(g, [[wrist[0], y, wrist[2]], [sx * 1.1, y, micP[2] + 0.5], [0, y, micP[2] + 1.6], [-sx * 0.6, y, micP[2] + 0.2]], 0.16, b, 10, 6);
        }
      });
      // skull on top, looking at the singer
      const sk = skull(7);
      sk.position.set(0, h - 9, 0.4);
      sk.rotation.y = PI;
      g.add(sk);
      // the mic itself
      if (S.micBody) {
        // held upright in both hands, the ball tipped toward the singer
        const mc = S.micBody('dyn');
        const aim = new T.Vector3(0, 0.85, -0.53).normalize();
        mc.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), aim);
        mc.position.set(0, micP[1] - 1.2, micP[2] + 0.9).addScaledVector(aim, 4.2);
        g.add(mc);
      }
    },
  });

  /* ------------------------------------------------------ pictures */

  const painting = (key, kind) => canvasTex(key, 256, 320, (c, cw, ch) => {
    const r = rng(kind === 'portrait' ? 4 : 9);
    if (kind === 'portrait') {
      const gr = c.createLinearGradient(0, 0, 0, ch);
      gr.addColorStop(0, '#2b3a2a');
      gr.addColorStop(1, '#141a12');
      c.fillStyle = gr;
      c.fillRect(0, 0, cw, ch);
      // anonymous figure in an old-master style: dark coat, pale face, no features
      c.fillStyle = '#1a1410';
      c.beginPath();
      c.ellipse(cw / 2, ch * 0.95, cw * 0.42, ch * 0.4, 0, PI, 0);
      c.fill();
      c.fillStyle = '#d9b48c';
      c.beginPath();
      c.ellipse(cw / 2, ch * 0.4, cw * 0.15, ch * 0.15, 0, 0, PI * 2);
      c.fill();
      c.fillStyle = '#3a2614';
      c.beginPath();
      c.ellipse(cw / 2, ch * 0.32, cw * 0.17, ch * 0.1, 0, PI, 0);
      c.fill();
      c.fillStyle = '#e8e0d0';
      c.fillRect(cw * 0.42, ch * 0.56, cw * 0.16, ch * 0.05);
    } else {
      // abstract: bold colour fields
      c.fillStyle = '#efe6d2';
      c.fillRect(0, 0, cw, ch);
      ['#c23b22', '#1f4e8c', '#e8b020', '#1b1b1b', '#3f8a5a'].forEach((col) => {
        c.fillStyle = col;
        c.globalAlpha = 0.85;
        c.beginPath();
        if (r() < 0.5) c.arc(r() * cw, r() * ch, 30 + r() * 60, 0, PI * 2);
        else c.rect(r() * cw * 0.7, r() * ch * 0.7, 40 + r() * 90, 40 + r() * 120);
        c.fill();
      });
      c.globalAlpha = 1;
      c.strokeStyle = '#111';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(0, ch * 0.62);
      c.bezierCurveTo(cw * 0.3, ch * 0.4, cw * 0.6, ch * 0.9, cw, ch * 0.55);
      c.stroke();
    }
  });

  // ornate gilt frame: moulded profile swept round a rectangle
  function frame(g, W, H, kind, x, y, z) {
    const fw = Math.min(W, H) * 0.12;
    const gf = gold();
    const pic = add(g, new T.PlaneGeometry(W - fw * 2 + 0.4, H - fw * 2 + 0.4), std(0xffffff, 0.75, 0, { key: 'xPaint' + kind, map: painting('xPaintT' + kind, kind) }), x, y, z + 0.3);
    pic.castShadow = false;
    [[0, (H - fw) / 2, W, fw], [0, -(H - fw) / 2, W, fw], [(W - fw) / 2, 0, fw, H - fw * 2], [-(W - fw) / 2, 0, fw, H - fw * 2]].forEach(([px, py, bw, bh]) => {
      rbox(g, bw, bh, 1.6, fw * 0.3, gf, x + px, y + py - bh / 2 + bh / 2, z + 0.4);
      rbox(g, bw - (bw === W ? fw * 0.6 : 0), bh * 0.4, 0.6, 0.15, std(0x8a6a28, 0.4, 0.8, { key: 'xGoldDk' }), x + px, y + py, z + 1.3);
    });
    // corner ornaments
    [-1, 1].forEach((sx) => [-1, 1].forEach((sy) => {
      const o = add(g, new T.SphereGeometry(fw * 0.45, 16, 10), gf, x + sx * (W / 2 - fw / 2), y + sy * (H / 2 - fw / 2), z + 1.2);
      o.scale.z = 0.5;
    }));
  }

  S.define('easel', {
    build(g, o, w, h, d) {
      const tw = wood(0x8a6038, 'xEasel');
      const lean = 0.18;
      // two front legs, a back leg, the mast and a ledge
      [-1, 1].forEach((sx) => rod(g, [sx * w * 0.38, 0, d * 0.25], [sx * 1.2, h, -h * lean * 0.1], 0.7, tw, 10));
      rod(g, [0, 0, -d * 0.45], [0, h * 0.85, -1], 0.6, tw, 10);
      rod(g, [0, h * 0.2, d * 0.2], [0, h, -h * lean * 0.1], 0.6, tw, 10);
      const ledgeY = h * 0.38;
      boxB(g, w * 0.72, 1, 3, tw, 0, ledgeY, d * 0.12);
      const pw = w * 0.62, ph = pw * 1.25;
      const grp = new T.Group();
      grp.position.set(0, ledgeY + 1 + ph / 2, d * 0.1);
      grp.rotation.x = -0.14;
      g.add(grp);
      if (o.gilt) frame(grp, pw, ph, 'portrait', 0, 0, 0);
      else {
        // stretched canvas
        boxB(grp, pw, ph, 1.2, std(0xe8e0cc, 0.9, 0, { key: 'xCanvasEdge' }), 0, -ph / 2, -0.6);
        const p = add(grp, new T.PlaneGeometry(pw, ph), std(0xffffff, 0.8, 0, { key: 'xPaintabs', map: painting('xPaintTabs', 'abstract') }), 0, 0, 0.62);
        p.castShadow = false;
      }
    },
  });

  /* ------------------------------------------------------ party */

  S.define('neon', {
    build(g, o, w, h, d) {
      const col = o.color || 0xff3a8a;
      const glow = std(col, 0.3, 0, { key: 'xNeon' + col, emissive: col, emissiveIntensity: 1.6 });
      // clear acrylic backing on a black stand
      const bw = w * 0.9, bh = bw * 0.85;
      const cy = h - bh / 2;
      const br = Math.min(w, d) * 0.45;
      lathe(g, [[0.001, 0], [br, 0], [br, 0.6], [1, 1.2], [0.001, 1.2]], MAT.satin(), 0, 0, 0, 32);
      rod(g, [0, 1, -0.8], [0, cy - bh / 2 + 2, -0.8], 0.45, MAT.satin(), 12);
      boxB(g, bw * 0.5, 1, 1, MAT.satin(), 0, cy - bh / 2 - 0.4, -0.8);
      const back = rbox(g, bw, bh, 0.4, 0.4, M('xAcrylic', () => new T.MeshStandardMaterial({ color: 0x222222, roughness: 0.1, transparent: true, opacity: 0.45 })), 0, cy, -0.4);
      back.castShadow = false;
      const pts = [];
      const shape = o.shape || 'heart';
      if (shape === 'heart') {
        for (let i = 0; i <= 80; i++) {
          const t = (i / 80) * PI * 2;
          const x = 16 * Math.pow(Math.sin(t), 3);
          const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
          pts.push([(x / 34) * bw * 0.8, cy + (y / 34) * bw * 0.8 + bh * 0.04, 0.3]);
        }
      } else {
        // lightning bolt
        [[-0.1, 0.48], [0.22, 0.48], [0.05, 0.08], [0.28, 0.08], [-0.2, -0.48], [-0.02, -0.06], [-0.26, -0.06], [-0.1, 0.48]].forEach(([x, y]) => pts.push([x * bw, cy + y * bh, 0.3]));
      }
      const curve = shape === 'heart' ? new T.CatmullRomCurve3(pts.map((p) => V(...p)), true) : new T.CurvePath();
      if (shape !== 'heart') for (let i = 0; i < pts.length - 1; i++) curve.add(new T.LineCurve3(V(...pts[i]), V(...pts[i + 1])));
      const tb = add(g, new T.TubeGeometry(curve, 160, 0.45, 10, shape === 'heart'), glow);
      tb.castShadow = false;
      // soft halo
      const halo = add(g, new T.TubeGeometry(curve, 160, 1.3, 10, shape === 'heart'), M('xHalo' + col, () => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18, depthWrite: false })));
      halo.castShadow = false;
    },
  });

  S.define('discoball', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d, 20) / 2;
      const mirror = std(0xdfe4ea, 0.18, 1, {
        key: 'xMirror',
        map: canvasTex('xMirrorT', 512, 256, (c, cw, ch) => {
          const r = rng(21);
          for (let y = 0; y < ch; y += 8)
            for (let x = 0; x < cw; x += 8) {
              const v = 150 + Math.floor(r() * 105);
              c.fillStyle = `rgb(${v},${v},${Math.min(255, v + 10)})`;
              c.fillRect(x, y, 7, 7);
              if (r() < 0.04) {
                c.fillStyle = ['#ff6ad5', '#6ad5ff', '#fff6a0'][Math.floor(r() * 3)];
                c.fillRect(x, y, 7, 7);
              }
            }
          c.fillStyle = '#222';
          for (let y = 7; y < ch; y += 8) c.fillRect(0, y, cw, 1);
          for (let x = 7; x < cw; x += 8) c.fillRect(x, 0, 1, ch);
        }),
      });
      const cy = h - R - 6;
      const ball = add(g, new T.SphereGeometry(R, 48, 32), mirror, 0, cy, 0);
      ball.rotation.y = 0.4;
      // motor and drop rod from a T-bar stand
      cyl(g, 1.4, 1.4, 2.4, MAT.satin(), 0, cy + R, 0, 20);
      rod(g, [0, cy + R + 2.4, 0], [0, h, 0], 0.25, MAT.chrome(), 8);
      rod(g, [-w / 2 + 2, h, 0], [w / 2 - 2, h, 0], 0.6, MAT.satin(), 12);
      [-1, 1].forEach((sx) => {
        rod(g, [sx * (w / 2 - 2), 0, 0], [sx * (w / 2 - 2), h, 0], 0.6, MAT.satin(), 12);
        rod(g, [sx * (w / 2 - 2), 0.5, -d / 2 + 1], [sx * (w / 2 - 2), 0.5, d / 2 - 1], 0.6, MAT.satin(), 12);
      });
    },
  });

  S.define('candelabra', {
    build(g, o, w, h, d) {
      const m = o.silver ? MAT.chrome() : gold();
      // three-footed base and turned stem
      lathe(g, [[0.001, 0], [w * 0.25, 0], [w * 0.26, 0.8], [w * 0.12, 2.4], [1.2, 4], [0.8, 6], [0.001, 6]], m, 0, 0, 0, 40);
      const stemH = h - 16;
      lathe(g, [[0.6, 0], [0.9, stemH * 0.1], [0.55, stemH * 0.3], [1.3, stemH * 0.45], [0.5, stemH * 0.6], [0.6, stemH], [0.001, stemH]], m, 0, 6, 0, 24);
      const armY = 6 + stemH;
      const candle = std(0xf2ecdc, 0.6, 0, { key: 'xWax' });
      const flame = std(0xffc860, 0.2, 0, { key: 'xFlame', emissive: 0xffa030, emissiveIntensity: 1.5 });
      const cups = [[0, armY + 4, 0]];
      [-1, 1].forEach((sx) => {
        [w * 0.22, w * 0.42].forEach((rx, k) => {
          const tip = [sx * rx, armY + 2 + k * 0.5, 0];
          tube(g, [[0, armY - 2 - k * 2, 0], [sx * rx * 0.5, armY - 4 - k * 2, 0], [sx * rx * 0.95, armY - 2, 0], tip], 0.45, m, 24, 10);
          cups.push(tip);
        });
      });
      cups.forEach(([x, y, z]) => {
        lathe(g, [[0.001, 0], [0.5, 0], [1.1, 0.8], [1.2, 1.2], [0.001, 1.2]], m, x, y, z, 24);
        cyl(g, 0.55, 0.6, 7, candle, x, y + 1.1, z, 16);
        const f = add(g, new T.SphereGeometry(0.4, 12, 8), flame, x, y + 8.7, z);
        f.scale.set(1, 2, 1);
        f.castShadow = false;
      });
    },
  });

  S.define('dressform', {
    build(g, o, w, h, d) {
      const fab = std(o.color || 0xd8c8b0, 0.9, 0, { key: 'xForm' + (o.color || '') });
      const tw = wood(0x3a2412, 'xFormWood');
      // tripod base, pole, torso on top
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 2;
        rod(g, [Math.cos(a) * w * 0.42, 1, Math.sin(a) * w * 0.42], [0, 8, 0], 0.6, tw, 10);
        sphere(g, 0.9, tw, Math.cos(a) * w * 0.42, 0.9, Math.sin(a) * w * 0.42, 12);
      }
      const torsoH = 28;
      const tb = h - torsoH - 4;
      rod(g, [0, 8, 0], [0, tb + 2, 0], 0.55, MAT.chrome(), 12);
      // torso: bust, waist and hips as a lathe, flattened front to back
      const torso = lathe(g, [[0.001, 0], [7.8, 0], [8.4, 3], [7.6, 8], [5.6, 13], [6.6, 18], [7.4, 22], [6.6, 25.5], [4.8, 27.2], [2.2, 28], [0.001, 28]], fab, 0, tb, 0, 48);
      torso.scale.z = 0.72;
      cyl(g, 1.4, 1.6, 3, fab, 0, tb + torsoH, 0, 20); // neck
      lathe(g, [[0.001, 0], [1.9, 0], [2.0, 0.8], [0.001, 1.2]], tw, 0, tb + torsoH + 3, 0, 20); // cap
      // tape measure draped round the neck
      tube(g, [[-3, tb + torsoH - 1, 2.6], [0, tb + torsoH + 0.8, 1.9], [3, tb + torsoH - 1, 2.6], [4.6, tb + torsoH - 12, 3.6]], 0.3, std(0xf0d040, 0.6, 0, { key: 'xTape' }), 24, 6).scale.y = 1;
    },
  });

  S.define('tvstack', {
    build(g, o, w, h, d) {
      const r = rng(13);
      const staticTex = canvasTex('xStatic', 128, 96, (c, cw, ch) => {
        const img = c.createImageData(cw, ch);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = Math.floor(r() * 255);
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        c.putImageData(img, 0, 0);
        c.fillStyle = 'rgba(80,140,255,0.25)';
        c.fillRect(0, 0, cw, ch);
      });
      const screen = std(0xffffff, 0.15, 0, { key: 'xCRT', map: staticTex, emissive: 0xffffff, emissiveMap: staticTex, emissiveIntensity: 0.55 });
      const cabs = [wood(0x5a3a1e, 'xTV1'), std(0x2a2a2a, 0.5, 0.1, { key: 'xTV2' }), std(0xd8cfb8, 0.5, 0, { key: 'xTV3' }), wood(0x7a4a26, 'xTV4')];
      // pyramid: 3 on the bottom, 2 above, 1 on top, each slightly turned
      const rows = [3, 2, 1];
      const tw = w / 3, th = Math.min(h / 3, tw * 0.78), td = Math.min(d, tw * 0.95);
      let k = 0;
      rows.forEach((n, row) => {
        for (let i = 0; i < n; i++) {
          const grp = new T.Group();
          grp.position.set((i - (n - 1) / 2) * tw, row * th, (r() - 0.5) * 2);
          grp.rotation.y = (r() - 0.5) * 0.18;
          g.add(grp);
          const cab = cabs[k++ % cabs.length];
          rbox(grp, tw - 0.6, th - 0.4, td, 1.2, cab, 0, th / 2, 0);
          // bulging CRT glass in a dark surround, knobs and speaker on the right
          rbox(grp, tw * 0.66, th * 0.72, 0.6, 1.2, std(0x111111, 0.5, 0, { key: 'xBezel' }), -tw * 0.1, th / 2, td / 2);
          const sc = add(grp, new T.SphereGeometry(tw * 0.6, 32, 16, -0.45, 0.9, PI / 2 - 0.32, 0.64), screen, -tw * 0.1, th / 2, td / 2 - tw * 0.6 + 0.9);
          sc.scale.set(0.95, 1.1, 1);
          sc.castShadow = false;
          [0.66, 0.46].forEach((fy) => cyl(grp, 0.9, 0.9, 0.8, MAT.chrome(), tw * 0.34, th * fy, td / 2, 16).rotation.x = PI / 2);
          rbox(grp, tw * 0.14, th * 0.22, 0.3, 0.2, std(0x1a1a1a, 0.9, 0, { key: 'xSpk' }), tw * 0.34, th * 0.22, td / 2 + 0.1);
        }
      });
    },
  });

  S.define('haybale', {
    build(g, o, w, h, d) {
      const straw = std(0xffffff, 0.95, 0, {
        key: 'xStraw',
        map: canvasTex('xStrawT', 256, 128, (c, cw, ch) => {
          c.fillStyle = '#cfae5a';
          c.fillRect(0, 0, cw, ch);
          const r = rng(31);
          for (let i = 0; i < 900; i++) {
            c.strokeStyle = r() < 0.5 ? 'rgba(120,90,30,0.5)' : 'rgba(250,230,160,0.6)';
            c.lineWidth = 1;
            const x = r() * cw, y = r() * ch, a = (r() - 0.5) * 0.6;
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14);
            c.stroke();
          }
        }, [2, 1]),
      });
      rbox(g, w, h, d, 1.6, straw, 0, h / 2, 0);
      const twine = std(0x8a6a3a, 0.9, 0, { key: 'xTwine' });
      [-w * 0.25, w * 0.25].forEach((x) => {
        boxB(g, 0.5, 0.3, d + 0.2, twine, x, h - 0.1, 0);
        [-1, 1].forEach((sz) => boxB(g, 0.5, h, 0.3, twine, x, 0, sz * (d / 2 + 0.05)));
      });
    },
  });

  S.define('gramophone', {
    build(g, o, w, h, d) {
      const tw = wood(0x5a2e14, 'xGram');
      const bh = 7;
      rbox(g, 13, bh, 13, 0.6, tw, 0, bh / 2, 2);
      cyl(g, 5.6, 5.6, 0.4, std(0x111111, 0.4, 0, { key: 'xRecord' }), 0, bh, 2, 48);
      cyl(g, 1.6, 1.6, 0.45, std(0xb03020, 0.6, 0, { key: 'xLabel' }), 0, bh, 2, 24);
      rod(g, [6, bh - 2, 0], [7.6, bh - 2, 0], 0.25, brass(), 8); // crank
      rod(g, [7.6, bh - 2, 0], [7.6, bh - 4.5, 0], 0.25, brass(), 8);
      // tone arm rising into the horn behind
      tube(g, [[5, bh + 0.4, -3], [5, bh + 2.2, -3], [2, bh + 2.4, 1.5], [0.6, bh + 1, 3.8]], 0.45, brass(), 24, 12);
      cyl(g, 1.1, 1.1, 0.8, MAT.chrome(), 0.6, bh + 0.2, 3.8, 16);
      // big flared horn pointing up and toward the audience
      const horn = new T.Group();
      horn.position.set(5, bh + 2.2, -3);
      // horn neck sits behind the deck; the bell faces the audience
      g.add(horn);
      const L = Math.max(14, h - bh - 6);
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        pts.push(V(0.6 + (w * 0.36 - 0.6) * Math.pow(t, 3.4), t * L, 0));
      }
      const hm = ds('xHorn', () => new T.MeshStandardMaterial({ color: 0xc8963c, roughness: 0.28, metalness: 0.85 }));
      const hg = add(horn, new T.LatheGeometry(pts, 48), hm);
      hg.rotation.set(0.62, 0, 0.22);
      hg.position.set(0, 0, 0);
      // keep the bell inside the footprint: everything back a little
      g.children.forEach((c) => (c.position.z -= d * 0.22));
    },
  });

  S.define('flamingo', {
    build(g, o, w, h, d) {
      const pink = std(0xff7aa8, 0.45, 0, { key: 'xFlam' });
      const legY = h * 0.48;
      // legs: one straight, one tucked
      rod(g, [0, 0, 0], [0, legY, 0], 0.45, pink, 10);
      rod(g, [0, legY * 0.55, 0], [0, legY * 0.8, -2], 0.4, pink, 10);
      rod(g, [0, legY * 0.55, 0], [0, legY * 0.95, 1], 0.4, pink, 10);
      // body: a teardrop with the tail up behind
      const body = add(g, new T.SphereGeometry(w * 0.32, 32, 20), pink, 0, legY + w * 0.18, 0);
      body.scale.set(0.75, 0.7, 1.25);
      const tail = add(g, new T.ConeGeometry(w * 0.15, w * 0.35, 16), pink, 0, legY + w * 0.3, -w * 0.42);
      tail.rotation.x = -1.9;
      // S-shaped neck and head with a black-tipped beak
      const neck = [[0, legY + w * 0.3, w * 0.25], [0, legY + w * 0.55, w * 0.5], [0, h * 0.78, w * 0.2], [0, h * 0.92, w * 0.18], [0, h - 3, w * 0.32]];
      tube(g, neck, 0.9, pink, 32, 12);
      sphere(g, 2.1, pink, 0, h - 3, w * 0.36, 20);
      const beak = add(g, new T.ConeGeometry(0.9, 4, 16), std(0x1a1a1a, 0.5, 0, { key: 'xBeak' }), 0, h - 5.2, w * 0.36 + 2.2);
      beak.rotation.x = PI - 0.9;
      [-1, 1].forEach((sx) => sphere(g, 0.35, std(0x111111, 0.3), sx * 1.6, h - 2.4, w * 0.36 + 0.8, 10));
    },
  });

  S.define('bookcase', {
    build(g, o, w, h, d) {
      const tw = wood(0x4a2a14, 'xShelf');
      boxB(g, w, 2, d, tw, 0, 0, 0);
      boxB(g, w, 1.2, d + 1, tw, 0, h - 1.2, 0);
      [-1, 1].forEach((sx) => boxB(g, 1, h - 2, d, tw, sx * (w / 2 - 0.5), 2, 0));
      boxB(g, w - 2, h - 3, 0.4, tw, 0, 2, -d / 2 + 0.2);
      const n = Math.max(3, Math.round(h / 14));
      const sh = (h - 3.2) / n;
      const r = rng(17);
      const spines = [0x6a1a1a, 0x1a3a5a, 0x2a4a2a, 0x8a6a2a, 0x3a2a4a, 0x1a1a1a, 0xb09060, 0x5a2a1a].map((c, i) => std(c, 0.7, 0, { key: 'xBook' + i }));
      for (let s = 0; s < n; s++) {
        const y = 2 + s * sh;
        if (s) boxB(g, w - 2, 0.8, d - 0.5, tw, 0, y, 0.25);
        let x = -w / 2 + 1.4;
        while (x < w / 2 - 2.5) {
          const bw = 0.9 + r() * 1.2, bh = sh * (0.6 + r() * 0.3);
          if (r() < 0.08) { x += 2.5; continue; }
          const bk = boxB(g, bw, bh, d * (0.7 + r() * 0.2), spines[Math.floor(r() * spines.length)], x + bw / 2, y + 0.8, 0.2);
          if (r() < 0.06 && x < w / 2 - 6) bk.rotation.z = -0.25;
          x += bw + 0.08;
        }
      }
    },
  });
  /* ------------------------------------------------ backstage bits */

  // pop-up gazebo: aluminium scissor-frame legs, peaked canopy with a valance
  S.define('gazebo', {
    build(g, o, w, h, d) {
      const col = o.color || 0xe8e8e4;
      const leg = MAT.alu();
      const eave = Math.min(h - 30, 84);
      const hw = w / 2 - 1, hd = d / 2 - 1;
      const corners = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
      corners.forEach(([x, z]) => {
        boxB(g, 1.6, eave, 1.6, leg, x, 0, z);
        boxB(g, 5, 0.3, 5, std(0x222222, 0.6, 0.3, { key: 'xFootPl' }), x, 0, z);
      });
      // scissor trusses between the legs
      for (let i = 0; i < 4; i++) {
        const [x0, z0] = corners[i], [x1, z1] = corners[(i + 1) % 4];
        for (let k = 0; k < 3; k++) {
          const a0 = k / 3, a1 = (k + 1) / 3;
          const P = (a, y) => [x0 + (x1 - x0) * a, y, z0 + (z1 - z0) * a];
          rod(g, P(a0, eave - 1), P(a1, eave - 12), 0.35, leg, 8);
          rod(g, P(a0, eave - 12), P(a1, eave - 1), 0.35, leg, 8);
        }
      }
      // canopy: four triangles up to the peak, plus the valance band
      const cloth = ds('xCanopy' + col, () => new T.MeshStandardMaterial({ color: col, roughness: 0.85 }));
      const peak = V(0, h, 0);
      const pos = [];
      const C = corners.map(([x, z]) => V(x * 1.03, eave, z * 1.03));
      for (let i = 0; i < 4; i++) pos.push(...C[i].toArray(), ...C[(i + 1) % 4].toArray(), ...peak.toArray());
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      add(g, geo, cloth);
      for (let i = 0; i < 4; i++) {
        const a = C[i], b = C[(i + 1) % 4];
        const len = a.distanceTo(b);
        const v = add(g, new T.PlaneGeometry(len, 8), cloth, (a.x + b.x) / 2, eave - 4, (a.z + b.z) / 2);
        v.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
      }
    },
  });

  // quick change: a pipe-and-drape booth with a clothes rail, mirror, chair and rug
  S.define('quickchange', {
    build(g, o, w, h, d) {
      const pipe = MAT.alu();
      const drape = ds('xDrape', () => new T.MeshStandardMaterial({ color: 0x111111, roughness: 0.95 }));
      const hw = w / 2, hd = d / 2;
      const pleatWall = (len, cx, cz, ry) => {
        const geo = new T.PlaneGeometry(len, h - 2, Math.max(8, Math.round(len)), 1);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, 0.6 * Math.sin((p.getX(i) / 3) * PI));
        geo.computeVertexNormals();
        const m = add(g, geo, drape, cx, (h - 2) / 2 + 1, cz);
        m.rotation.y = ry;
      };
      // back and two sides, the front left open toward the stage (+z)
      pleatWall(w, 0, -hd, 0);
      [-1, 1].forEach((sx) => pleatWall(d, sx * hw, 0, PI / 2));
      [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(([x, z]) => {
        boxB(g, 10, 0.6, 10, std(0x1a1a1a, 0.5, 0.4, { key: 'xBasePl' }), x, 0, z);
        rod(g, [x, 0, z], [x, h, z], 0.8, pipe, 12);
      });
      rod(g, [-hw, h, -hd], [hw, h, -hd], 0.6, pipe, 10);
      [-1, 1].forEach((sx) => rod(g, [sx * hw, h, -hd], [sx * hw, h, hd], 0.6, pipe, 10));
      // clothes rail with hanging costumes
      const rx = -w * 0.18, rz = -hd + 10;
      const rw = Math.min(48, w * 0.5);
      [-1, 1].forEach((sx) => {
        rod(g, [rx + sx * rw / 2, 2, rz], [rx + sx * rw / 2, 62, rz], 0.5, MAT.chrome(), 10);
        rod(g, [rx + sx * rw / 2, 2, rz - 8], [rx + sx * rw / 2, 2, rz + 8], 0.5, MAT.chrome(), 10);
      });
      rod(g, [rx - rw / 2, 62, rz], [rx + rw / 2, 62, rz], 0.45, MAT.chrome(), 10);
      const r = rng(41);
      const cols = [0xb02a2a, 0x2a2a2a, 0xe0d8c0, 0x2a4a8a, 0xc8a040, 0x5a2a6a];
      for (let i = 0; i < 7; i++) {
        const x = rx - rw / 2 + 4 + i * ((rw - 8) / 6);
        const len = 26 + r() * 18;
        const c = add(g, new T.BoxGeometry(1.6, len, 16), std(cols[i % cols.length], 0.85, 0, { key: 'xCost' + (i % cols.length) }), x, 61 - len / 2, rz);
        c.scale.z = 1;
        torus(g, 1.0, 0.12, MAT.chrome(), x, 62.4, rz, 0, 16).rotation.y = PI / 2;
      }
      // full-length mirror on a stand, chair and a small rug
      const mx = w * 0.3, mz = -hd + 6;
      rbox(g, 20, 56, 1.2, 0.5, std(0x111111, 0.4, 0.2, { key: 'xMirFrame' }), mx, 36, mz);
      const mir = add(g, new T.PlaneGeometry(18, 54), std(0xcfd8e0, 0.05, 1, { key: 'xMirGlass' }), mx, 36, mz + 0.65);
      mir.castShadow = false;
      [-1, 1].forEach((sx) => rod(g, [mx + sx * 8, 0, mz + 6], [mx + sx * 8, 10, mz], 0.5, MAT.satin(), 8));
      if (S.registry.chair) {
        const ch = new T.Group();
        ch.position.set(w * 0.12, 0, 4);
        ch.rotation.y = -0.4;
        g.add(ch);
        S.registry.chair.build(ch, {}, 18, 33, 20);
      }
      boxB(g, Math.min(60, w * 0.6), 0.3, Math.min(40, d * 0.5), std(0x6a2a2a, 0.95, 0, { key: 'xQcRug' }), 0, 0, 2);
    },
  });
})();
