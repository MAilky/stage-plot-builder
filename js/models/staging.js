/*
 * Staging: aluminium-frame stage decks on round legs, in the style of the
 * Prolyte LiteDeck system (8×4 ft / 2.44 × 1.22 m units, 19 mm black-coated
 * birch ply top, welded 6082-T6 aluminium ladder-frame sides, four leg pockets).
 * A riser bigger than one unit is built from several units side by side.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, M } = S.util;
  const T = window.THREE;

  const FRAME = 4; // side frame depth (in)
  const TOP = 0.75; // 19 mm ply

  function deckUnit(g, x0, z0, w, d, h, o) {
    const alu = MAT.alu();
    const top = M('deckTop', () => new T.MeshStandardMaterial({ color: 0xffffff, map: tex('blackDeck'), roughness: 0.9 }));
    const cx = x0 + w / 2, cz = z0 + d / 2;
    const yTop = h - TOP;
    const yFrame = yTop - FRAME;
    // ply top, a hair smaller so units show a seam
    boxB(g, w - 0.15, TOP, d - 0.15, top, cx, yTop, cz);
    // ladder-frame sides: top and bottom chords with uprights
    const chord = 1.1;
    const sides = [
      [w, 1.6, cx, z0 + 0.8],
      [w, 1.6, cx, z0 + d - 0.8],
    ];
    sides.forEach(([len, t, x, z]) => {
      boxB(g, len, chord, t, alu, x, yTop - chord, z);
      boxB(g, len, chord, t, alu, x, yFrame, z);
      for (let k = 0; k <= Math.round(len / 8); k++) boxB(g, 0.5, FRAME - chord * 2, t * 0.6, alu, x0 + (k * len) / Math.round(len / 8), yFrame + chord, z);
    });
    [x0 + 0.8, x0 + w - 0.8].forEach((x) => {
      boxB(g, 1.6, chord, d, alu, x, yTop - chord, cz);
      boxB(g, 1.6, chord, d, alu, x, yFrame, cz);
      for (let k = 0; k <= Math.round(d / 8); k++) boxB(g, 1, FRAME - chord * 2, 0.5, alu, x, yFrame + chord, z0 + (k * d) / Math.round(d / 8));
    });
    // cross members under the top every 2 ft
    for (let x = x0 + 24; x < x0 + w - 6; x += 24) boxB(g, 1.2, 2, d - 3, alu, x, yTop - 2, cz);
    // legs in the four corner pockets
    const inset = 3;
    const legH = yFrame;
    const wheels = o.wheels;
    const legs = [
      [x0 + inset, z0 + inset],
      [x0 + w - inset, z0 + inset],
      [x0 + inset, z0 + d - inset],
      [x0 + w - inset, z0 + d - inset],
    ];
    legs.forEach(([x, z]) => {
      boxB(g, 3.2, FRAME, 3.2, alu, x, yFrame, z); // pocket
      if (legH > 0.3) {
        const bottom = wheels ? 5.5 : 0;
        cyl(g, 0.95, 0.95, legH + FRAME * 0.6 - bottom, alu, x, bottom, z, 16);
        if (wheels) {
          cyl(g, 1.6, 1.6, 0.6, MAT.satin(), x, 4.9, z, 16);
          const wh = S.util.add(g, new T.CylinderGeometry(2, 2, 1.3, 20), MAT.rubber(), x, 2, z);
          wh.rotation.z = Math.PI / 2;
        } else cyl(g, 1.7, 1.9, 0.5, MAT.rubber(), x, 0, z, 16); // foot
      }
    });
    // tall decks get diagonal bracing between legs
    if (legH > 26) {
      const yb = 4, yt = yFrame - 1;
      [
        [legs[0], legs[1]],
        [legs[2], legs[3]],
      ].forEach(([a, b]) => rod(g, [a[0], yb, a[1]], [b[0], yt, b[1]], 0.6, alu));
      [
        [legs[0], legs[2]],
        [legs[1], legs[3]],
      ].forEach(([a, b]) => rod(g, [a[0], yb, a[1]], [b[0], yt, b[1]], 0.6, alu));
    }
  }

  // White gaffer tape (2 in) on the top edge of a riser only (Mike: not on the sides),
  // as on a real stage, so the edge shows in the dark.
  const TAPE = 2;
  function tapeMat() {
    return M('edgeTapeW', () => new T.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.75 }));
  }
  function edgeTape(g, w, d, h) {
    const t = tapeMat(), y = h + 0.03, th = 0.06;
    boxB(g, w, th, TAPE, t, 0, y, d / 2 - TAPE / 2);
    boxB(g, w, th, TAPE, t, 0, y, -d / 2 + TAPE / 2);
    boxB(g, TAPE, th, d - TAPE * 2, t, w / 2 - TAPE / 2, y, 0);
    boxB(g, TAPE, th, d - TAPE * 2, t, -w / 2 + TAPE / 2, y, 0);
  }

  function skirt(g, w, d, h) {
    const cloth = M('skirt', () => new T.MeshStandardMaterial({ color: 0x141414, roughness: 1, side: T.DoubleSide }));
    const sh = h - TOP - 0.3;
    // pleated fabric on the four sides
    const side = (len, x, z, ry) => {
      const geo = new T.PlaneGeometry(len, sh, Math.max(8, Math.round(len / 2)), 1);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.4) * 0.35);
      geo.computeVertexNormals();
      const m = S.util.add(g, geo, cloth, x, sh / 2, z);
      m.rotation.y = ry;
    };
    side(w, 0, d / 2 + 0.4, 0);
    side(w, 0, -d / 2 - 0.4, Math.PI);
    side(d, w / 2 + 0.4, 0, Math.PI / 2);
    side(d, -w / 2 - 0.4, 0, -Math.PI / 2);
  }

  S.define('litedeck', {
    build(g, o, w, h, d) {
      // tile into 8×4 ft units (or the one size given), long side across the stage when it fits
      const unitL = o.unitL || 96, unitS = o.unitS || 48;
      let nx, nz;
      if (w >= d) {
        nx = Math.max(1, Math.round(w / unitL));
        nz = Math.max(1, Math.round(d / unitS));
      } else {
        nx = Math.max(1, Math.round(w / unitS));
        nz = Math.max(1, Math.round(d / unitL));
      }
      const uw = w / nx, ud = d / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) deckUnit(g, -w / 2 + i * uw, -d / 2 + j * ud, uw, ud, h, o);
      if (o.skirt) skirt(g, w, d, h);
      if (o.tape !== false) edgeTape(g, w, d, h);
    },
  });

  // Stage steps: aluminium treads on a frame, with a handrail on one side.
  S.define('steps', {
    build(g, o, w, h, d) {
      const n = Math.max(1, o.steps || Math.round(h / 8));
      const alu = MAT.alu();
      const top = M('deckTop', () => new T.MeshStandardMaterial({ color: 0xffffff, map: tex('blackDeck'), roughness: 0.9 }));
      const rise = h / n, run = d / n;
      for (let i = 0; i < n; i++) {
        const y = rise * (i + 1);
        // steps climb toward the back (upstage, -z)
        const z = d / 2 - run * (i + 0.5);
        boxB(g, w, 0.75, run, top, 0, y - 0.75, z);
        // white tape on the top of every tread's front edge
        boxB(g, w - 0.4, 0.06, TAPE, tapeMat(), 0, y + 0.02, z + run / 2 - TAPE / 2 - 0.1);
        boxB(g, w, 1, 0.8, alu, 0, y - 1.75, z + run / 2 - 0.4);
        [-w / 2 + 1, w / 2 - 1].forEach((x) => boxB(g, 1.2, y - 0.75, 1.2, alu, x, 0, z + run / 2 - 1));
      }
      // handrail on one side: a post at the bottom tread and at the top, a rail 36" above the
      // tread noses running parallel to the pitch, and a mid rail; plus side bracing
      const x = w / 2 - 1;
      const zb = d / 2 - 1.5, zt = -d / 2 + 1.5;
      const yb = rise, yt = h;
      rod(g, [x, yb, zb], [x, yb + 36, zb], 0.75, alu, 12);
      rod(g, [x, yt, zt], [x, yt + 36, zt], 0.75, alu, 12);
      rod(g, [x, yb + 36, zb], [x, yt + 36, zt], 0.8, alu, 12);
      rod(g, [x, yb + 18, zb], [x, yt + 18, zt], 0.5, alu, 12);
      sphere(g, 0.9, alu, x, yb + 36, zb, 10);
      sphere(g, 0.9, alu, x, yt + 36, zt, 10);
      [-w / 2 + 1, w / 2 - 1].forEach((xx) => rod(g, [xx, 1, d / 2 - 1], [xx, h - 1.5, -d / 2 + 1], 0.45, alu, 8));
    },
  });

  // Stage extensions (thrust, catwalk, rounded / pointed fronts, round platform):
  // a black deck in the outline, with a black skirt and a thin edge line.
  const PI = Math.PI;
  function outline(kind, w, d) {
    const s = new T.Shape();
    const x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2; // shape y = world -z, so z1 (audience) = -y
    const P = (x, z) => [x, -z];
    if (kind === 'round') {
      s.absellipse(0, 0, w / 2, d / 2, 0, PI * 2, false);
      return s;
    }
    s.moveTo(...P(x0, z0));
    s.lineTo(...P(x1, z0));
    if (kind === 'angled') {
      s.lineTo(...P(x1 - w * 0.25, z1));
      s.lineTo(...P(x0 + w * 0.25, z1));
    } else if (kind === 'roundend') {
      s.lineTo(...P(x1, z1 - w / 2));
      s.absarc(0, -(z1 - w / 2), w / 2, 0, -PI, true);
    } else if (kind === 'rounded') {
      s.lineTo(...P(x1, z0 + d * 0.15));
      s.quadraticCurveTo(...P(0, z1 + d * 0.85), ...P(x0, z0 + d * 0.15));
    } else if (kind === 'pointed') {
      s.lineTo(...P(x1, z0 + d * 0.2));
      s.lineTo(...P(0, z1));
      s.lineTo(...P(x0, z0 + d * 0.2));
    } else {
      s.lineTo(...P(x1, z1));
      s.lineTo(...P(x0, z1));
    }
    s.lineTo(...P(x0, z0));
    return s;
  }
  S.define('stagedeck', {
    build(g, o, w, h, d) {
      const sh = outline(o.shape || 'rect', w, d);
      const geo = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 32 });
      geo.rotateX(-PI / 2);
      const skirt = std(0x0c0c0c, 0.95, 0, { key: 'skirtFabric' });
      const top = std(0x1b1b1b, 0.7, 0, { map: tex('blackDeck'), key: 'deckTop' });
      add(g, geo, [top, skirt]);
      // white edge line (gaffer) just inside the top
      // white edge tape just inside the outline
      const pts = outline(o.shape || 'rect', w - 3, d - 3).getPoints(64).map((p) => new T.Vector3(p.x, h + 0.1, -p.y));
      const path = new T.CurvePath();
      for (let i = 0; i < pts.length - 1; i++) if (pts[i].distanceTo(pts[i + 1]) > 0.01) path.add(new T.LineCurve3(pts[i], pts[i + 1]));
      add(g, new T.TubeGeometry(path, Math.max(64, path.curves.length * 2), 0.5, 4, true), std(0xd9d6cf, 0.6, 0, { key: 'edgeTape' }));
    },
  });
})();
