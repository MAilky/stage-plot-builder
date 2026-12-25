/*
 * Hand drums from around the world: surdo, atabaque, tambora, tambor alegre,
 * caja, dholak, doumbek, matka, nagara, daf, tamborim and tambourine. The
 * other percussion is in percussion.js and orchperc.js. Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, cyl, rod, sphere, torus, M } = S.util;
  const PI = Math.PI;
  const pp = () => S.percParts;
  const rope = () => std(0xdacda8, 0.8, 0, { key: 'rope2' });

  // Hand drums: shape 'barrel' (standing), 'side' (dholak / tambora lying across),
  // 'goblet' (doumbek), 'pot' (matka), 'kettle' (nagara), 'frame' (daf, tamborim, tambourine)
  S.define('handdrum', {
    build(g, o, w, h, d) {
      const kind = o.kind || 'barrel';
      let R = Math.min(w, d) / 2;
      const skin = pp().skin();
      const wood = pp().lacquer('hand', '#7c3f1c', '#3a1a08', '#aa622c');
      const face = (parent, r, y, up = true) => (add(parent, new T.CircleGeometry(r, 48), skin, 0, y, 0).rotation.x = up ? -PI / 2 : PI / 2);
      const barrel = (parent, pts) => add(parent, new T.LatheGeometry(new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(r, y))).getPoints(32), 48), wood, 0, 0, 0);
      const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
      if (kind === 'frame') {
        if (o.upright) R = Math.min(w, h) / 2 - 0.5; // stood on its edge: the footprint is the thickness
        const hh = Math.max(1.2, Math.min(h, 2.4));
        pp().frameDrum(g, R - (o.jingles ? 0.3 : 0), hh, o.jingles);
        if (o.upright) {
          // daf: a ring of small metal rings inside the frame, then stood on its edge
          torus(g, R - 0.7, 0.18, MAT.chrome(), 0, hh * 0.5, 0, PI / 2, 64);
          const grp = new T.Group();
          [...g.children].forEach((c) => grp.add(c));
          grp.rotation.x = PI / 2;
          grp.position.set(0, R + 0.5, -hh / 2);
          g.add(grp);
        }
        return;
      }
      if (o.surdo) return pp().surdo(g, R - 1.4, h);
      if (kind === 'goblet') return pp().darbuka(g, R, h);
      if (kind === 'side') {
        // lying across the player's lap or a stand, length along z
        const L = d, Rs = Math.min(w, h) / 2 - 0.3;
        const dr = new T.Group();
        dr.rotation.x = PI / 2;
        dr.position.y = Rs + 0.6;
        g.add(dr);
        barrel(dr, [[Rs * 0.82, -L / 2], [Rs * 0.98, -L * 0.2], [Rs, 0], [Rs * 0.98, L * 0.2], [Rs * 0.82, L / 2]]);
        [-1, 1].forEach((sy) => {
          face(dr, Rs * 0.86, sy * (L / 2 + 0.15), sy > 0);
          torus(dr, Rs * 0.87, 0.3, std(0x2a1a0e, 0.8), 0, sy * (L / 2 - 0.05), 0);
        });
        const n = 9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * PI * 2, b = ((i + 0.5) / n) * PI * 2;
          rod(dr, at(a, Rs * 0.9, -L / 2 + 0.2), at(b, Rs * 0.9, L / 2 - 0.2), 0.11, rope(), 6);
          rod(dr, at(b, Rs * 0.9, L / 2 - 0.2), at(a + (2 * PI) / n, Rs * 0.9, -L / 2 + 0.2), 0.11, rope(), 6);
        }
        return;
      }
      if (kind === 'pot') {
        const clay = std(0xa0522d, 0.8, 0, { key: 'terracotta' });
        const s = sphere(g, R, clay, 0, R, 0, 32);
        s.scale.y = h / (2 * R);
        cyl(g, R * 0.4, R * 0.45, 1.5, clay, 0, h - 0.8, 0, 24);
        torus(g, R * 0.42, 0.22, clay, 0, h + 0.6, 0);
        return;
      }
      if (kind === 'kettle') {
        barrel(g, [[0.01, 0], [R * 0.6, 0.5], [R * 0.9, h * 0.45], [R * 0.97, h]]);
        face(g, R, h + 0.1);
        torus(g, R, 0.32, std(0x2a1a0e, 0.8), 0, h - 0.1, 0);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * PI * 2;
          rod(g, at(a, R + 0.15, h - 0.2), at(a + 0.31, R * 0.78, h * 0.18), 0.11, rope(), 6);
          rod(g, at(a + 0.31, R * 0.78, h * 0.18), at(a + 0.62, R + 0.15, h - 0.2), 0.11, rope(), 6);
        }
        return;
      }
      // barrel / tall drum standing, rope tuned with wedges (atabaque, tambor, caja)
      const H = h - 0.4;
      barrel(g, [[R * 0.7, 0.1], [R * 0.85, H * 0.3], [R * 0.95, H * 0.65], [R * 0.93, H]]);
      face(g, R * 0.97, H + 0.25);
      torus(g, R * 0.98, 0.3, std(0x2a1a0e, 0.8), 0, H + 0.05, 0);
      const low = H * (o.ropes ? 0.36 : 0.68), rl = R * (o.ropes ? 0.9 : 0.97);
      torus(g, rl, 0.24, rope(), 0, low, 0);
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2, b = ((i + 0.5) / n) * PI * 2;
        rod(g, at(a, R * 1.01, H - 0.1), at(b, rl + 0.2, low), 0.11, rope(), 6);
        rod(g, at(b, rl + 0.2, low), at(a + (2 * PI) / n, R * 1.01, H - 0.1), 0.11, rope(), 6);
        const peg = add(g, new T.BoxGeometry(0.5, 2.2, 0.8), std(0x6a4020, 0.6, 0, { key: 'drumWedge' }), Math.cos(b) * (rl + 0.3), low - 1.2, Math.sin(b) * (rl + 0.3));
        peg.rotation.y = -b;
      }
      torus(g, R * 0.71, 0.3, M('drumFoot', () => new T.MeshStandardMaterial({ color: 0x2a1a0e, roughness: 0.7 })), 0, 0.3, 0);
    },
  });
})();
