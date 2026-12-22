/*
 * Guitars and basses. Bodies are traced as original outlines in the classic
 * shapes (single-cut, offset double-cut, slab single-cut, offset bass,
 * slope-shoulder acoustic), at real sizes: Les Paul-type 39.25" long with a
 * 13" × 17.25" body and 24.75" scale; Strat-type 39" with a 12.75" wide body
 * and 25.5" scale; Tele-type 38.25"; Precision-type bass 46.25" with a 34"
 * scale; slope-shoulder dreadnought 40.5" with a 16" lower bout.
 * In 3D a guitar stands in a guitar stand; in the plan it lies face up.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, burstTex, add, box, boxB, cyl, rod, sphere, rbox, M } = S.util;
  const PI = Math.PI;

  // Outline paths (inches), body bottom at y = 0, centred on x = 0.
  // Smooth closed outline through traced points (x, y), body bottom at y = 0.
  const spline = (pts) => (s) => {
    s.moveTo(pts[0][0], pts[0][1]);
    s.splineThru(pts.slice(1).concat([pts[0]]).map(([x, y]) => new T.Vector2(x, y)));
  };
  const B = {
    single: spline([[0, 0], [3.0, 0.25], [5.2, 1.3], [6.3, 3.0], [6.45, 4.8], [6.1, 6.6], [5.2, 8.2], [4.55, 9.6], [4.6, 10.8], [5.0, 12.0], [5.15, 13.2], [5.0, 14.4], [4.55, 15.4], [3.9, 16.15], [3.45, 16.2], [3.0, 15.7], [2.4, 14.9], [1.8, 14.35], [1.25, 14.4], [1.05, 15.3], [0.9, 16.6], [0, 17.05], [-1.3, 17.25], [-2.9, 17.1], [-4.2, 16.45], [-5.0, 15.35], [-5.3, 14.0], [-5.05, 12.6], [-4.6, 11.2], [-4.55, 9.8], [-5.2, 8.25], [-6.1, 6.6], [-6.45, 4.8], [-6.3, 3.0], [-5.2, 1.3], [-3.0, 0.25]]),
    offset: spline([[0, 0], [2.5, 0.15], [4.6, 0.9], [5.9, 2.3], [6.37, 4.2], [6.2, 6.0], [5.5, 7.6], [4.95, 9.2], [4.85, 10.6], [5.15, 12.0], [5.4, 13.4], [5.3, 14.7], [4.85, 15.6], [4.2, 15.85], [3.7, 15.3], [3.3, 14.2], [2.8, 13.45], [2.0, 13.2], [1.3, 13.6], [1.1, 14.6], [1.05, 15.7], [0, 15.8], [-1.05, 15.7], [-1.15, 14.5], [-1.6, 13.75], [-2.4, 13.9], [-3.0, 14.8], [-3.4, 16.2], [-3.9, 17.45], [-4.5, 17.9], [-5.1, 17.6], [-5.5, 16.6], [-5.6, 15.0], [-5.4, 13.4], [-5.0, 11.6], [-4.9, 10.0], [-5.3, 8.4], [-6.0, 6.8], [-6.37, 4.8], [-6.0, 2.6], [-4.8, 1.0], [-2.6, 0.15]]),
    slab: spline([[0, 0], [2.8, 0.15], [5.0, 0.9], [6.2, 2.6], [6.37, 4.6], [5.9, 6.4], [5.3, 7.8], [5.2, 9.4], [5.4, 10.8], [5.6, 12.2], [5.3, 13.4], [4.6, 14.0], [3.8, 13.7], [3.1, 12.6], [2.2, 11.95], [1.35, 12.2], [1.1, 13.2], [1.05, 15.2], [0, 15.4], [-1.1, 15.4], [-2.6, 15.75], [-4.4, 15.6], [-5.4, 14.8], [-5.6, 13.4], [-5.4, 11.4], [-5.3, 9.4], [-5.6, 7.6], [-6.2, 6.0], [-6.37, 4.2], [-5.9, 2.3], [-4.6, 0.9], [-2.6, 0.1]]),
    bass: spline([[0, 0], [2.9, 0.15], [5.2, 1.1], [6.5, 3.0], [6.65, 5.2], [6.1, 7.4], [5.3, 9.2], [5.15, 11.0], [5.5, 12.8], [5.75, 14.6], [5.5, 16.2], [4.8, 17.1], [4.1, 17.0], [3.6, 16.0], [3.0, 14.8], [2.2, 14.3], [1.4, 14.6], [1.2, 15.6], [1.15, 16.8], [0, 16.95], [-1.15, 16.8], [-1.25, 15.4], [-1.8, 14.7], [-2.6, 15.0], [-3.2, 16.2], [-3.6, 17.8], [-4.2, 19.2], [-4.9, 19.5], [-5.6, 18.9], [-5.9, 17.4], [-5.8, 15.4], [-5.3, 13.3], [-5.15, 11.4], [-5.6, 9.4], [-6.4, 7.4], [-6.65, 5.0], [-6.1, 2.7], [-4.8, 1.0], [-2.7, 0.12]]),
    acoustic: (s) => {
      const R = [
        [5, 0, 8, 2.2, 8, 6.6],
        [8, 9.6, 5.3, 10.4, 5.25, 12.2],
        [5.2, 13.6, 6.0, 14.6, 5.7, 16.6],
        [5.4, 18.6, 3.2, 20.25, 1.1, 20.25],
      ];
      s.moveTo(0, 0);
      R.forEach((c) => s.bezierCurveTo(...c));
      s.lineTo(-1.1, 20.25);
      // mirror back down the other side
      const pts = [[0, 0], ...R.map((c) => [c[4], c[5]])];
      for (let i = R.length - 1; i >= 0; i--) {
        const c = R[i];
        const p0 = pts[i];
        s.bezierCurveTo(-c[2], c[3], -c[0], c[1], -p0[0], p0[1]);
      }
    },
  };

  // Spec per guitar type (inches).
  const SPEC = {
    lespaul: { body: 'single', W: 13, BL: 17.25, L: 39.25, t: 2.25, scale: 24.75, bridgeY: 5.2, head: 'open', headAngle: 14, neckW: [1.69, 2.2], board: 'rosewood', inlay: 'trap', tuners: '3+3', pickups: 'hh', finish: 'cherry', sides: 0x5a2a12, binding: true, knobs: 4, kb: 'gold' },
    strat: { body: 'offset', W: 12.75, BL: 17.9, L: 39, t: 1.75, scale: 25.5, bridgeY: 4.4, head: 'inline', headAngle: 0, neckW: [1.65, 2.2], board: 'maple', inlay: 'dot', tuners: '6', pickups: 'sss', finish: 'three', guard: 'white', knobs: 3, kb: 'white', trem: true },
    tele: { body: 'slab', W: 12.75, BL: 15.75, L: 38.25, t: 1.75, scale: 25.5, bridgeY: 3.6, head: 'tele', headAngle: 0, neckW: [1.65, 2.2], board: 'maple', inlay: 'dot', tuners: '6', pickups: 'tele', finish: 'blonde', guard: 'black', knobs: 2, kb: 'chrome' },
    pbass: { body: 'bass', W: 13.3, BL: 19.5, L: 46.25, t: 1.75, scale: 34, bridgeY: 3.6, head: 'bass', headAngle: 0, neckW: [1.75, 2.5], board: 'rosewood', inlay: 'dot', tuners: '4', pickups: 'p', finish: 'three', guard: 'tort', knobs: 2, kb: 'chrome', strings: 4 },
    jbass: { body: 'bass', W: 13.3, BL: 19.5, L: 46.25, t: 1.75, scale: 34, bridgeY: 3.6, head: 'bass', headAngle: 0, neckW: [1.5, 2.4], board: 'rosewood', inlay: 'dot', tuners: '4', pickups: 'jj', finish: 'black', guard: 'tort', knobs: 3, kb: 'chrome', strings: 4 },
    acoustic: { body: 'acoustic', W: 16, BL: 20.25, L: 40.5, t: 4.9, scale: 24.75, bridgeY: 6.4, head: 'open', headAngle: 14, neckW: [1.72, 2.2], board: 'rosewood', inlay: 'dot', tuners: '3+3', finish: 'tobacco', sides: 0x3b1a0b, binding: true, hole: true, kb: 'gold' },
    classical: { body: 'acoustic', W: 14.4, BL: 19.2, L: 39, t: 4.0, scale: 25.6, bridgeY: 6.2, head: 'slotted', headAngle: 14, neckW: [2.05, 2.4], board: 'rosewood', inlay: 'none', tuners: 'slot', finish: 'natural', sides: 0x5a2a12, binding: true, hole: true, kb: 'gold', classical: true },
    twelve: { body: 'acoustic', W: 16, BL: 20.25, L: 41, t: 4.9, scale: 25.4, bridgeY: 6.4, head: 'open', headAngle: 14, neckW: [1.85, 2.3], board: 'rosewood', inlay: 'dot', tuners: '6+6', finish: 'natural', sides: 0x3b1a0b, binding: true, hole: true, kb: 'chrome', strings12: true },
  };

  function bodyGeo(kind, t) {
    const s = new T.Shape();
    B[kind](s);
    // solid bodies get the big rolled edge of a real guitar; carved and acoustic tops a small one
    const bev = kind === 'single' || kind === 'acoustic' ? Math.min(0.3, t * 0.12) : Math.min(0.48, t * 0.27);
    const geo = new T.ExtrudeGeometry(s, { depth: t - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.55, bevelSegments: 7, curveSegments: 64 });
    geo.translate(0, 0, bev);
    return geo;
  }
  function finishMat(kind, W, BL, plan) {
    return M('fin|' + kind + '|' + W + '|' + BL + (plan ? '|p' : ''), () => {
      const t = burstTex(kind).clone();
      t.needsUpdate = true;
      t.repeat.set(1 / W, 1 / BL);
      t.offset.set(0.5, 0);
      // seen from straight above, a lacquer reflection washes the whole top out, so the plan picture uses a satin version
      if (plan) return new T.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0, envMapIntensity: 0.35 });
      return new T.MeshPhysicalMaterial({ map: t, roughness: 0.3, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.12 });
    });
  }
  const GUARD = {
    offset: [[1.1, 15.6], [1.4, 14.2], [2.3, 13.65], [3.0, 13.5], [3.6, 12.2], [4.3, 10.6], [4.6, 9.0], [4.8, 7.2], [4.5, 5.4], [3.8, 4.5], [2.8, 4.5], [2.1, 5.0], [0, 5.1], [-2.1, 5.0], [-3.4, 5.1], [-4.4, 6.1], [-4.75, 7.8], [-4.5, 9.6], [-3.9, 11.4], [-3.0, 12.8], [-2.3, 13.8], [-1.6, 14.4], [-1.1, 15.6]],
    bass: [[1.2, 16.9], [1.5, 15.2], [2.5, 14.6], [3.4, 14.7], [4.1, 13.0], [4.5, 10.6], [4.0, 8.6], [2.6, 7.6], [0.5, 7.3], [-1.5, 7.6], [-3.6, 8.4], [-4.6, 10.0], [-4.6, 12.6], [-3.9, 14.6], [-3.0, 15.2], [-2.2, 15.2], [-1.6, 15.6], [-1.2, 16.9]],
    slab: [[1.1, 15.2], [1.3, 12.8], [2.0, 12.25], [3.0, 12.4], [3.6, 11.4], [3.8, 9.6], [3.4, 8.3], [1.6, 7.7], [-1.6, 7.7], [-3.6, 8.2], [-4.6, 10.0], [-4.8, 12.6], [-4.0, 14.4], [-2.6, 15.0], [-1.1, 15.2]],
  };
  function guardShape(kind) {
    const pts = GUARD[kind];
    if (!pts) return null;
    const s = new T.Shape();
    spline(pts)(s);
    return s;
  }

  // Build a guitar lying on its back: x across, y along the guitar (body end at 0), z up out of the top.
  function guitar(sp) {
    const g = new T.Group();
    const chrome = MAT.chrome();
    const finish = finishMat(sp.finish, sp.W, sp.BL, sp.plan);
    const sideMat = sp.sides ? std(sp.sides, 0.3, 0, { key: 'side' }) : finish;
    const body = add(g, bodyGeo(sp.body, sp.t), [finish, sideMat]);
    body.castShadow = true;
    const top = sp.t;
    if (sp.binding) {
      // cream binding line round the top edge
      const s = new T.Shape();
      B[sp.body](s);
      const pts = s.getSpacedPoints(160).map((p) => new T.Vector3(p.x, p.y, top - 0.05));
      const curve = new T.CatmullRomCurve3(pts, true);
      add(g, new T.TubeGeometry(curve, 200, 0.06, 4, true), std(0xf1e6c8, 0.4));
    }
    // guard
    const gs = sp.guard && guardShape(sp.body);
    if (gs) {
      const gm = { white: std(0xf4f1e8, 0.35), black: std(0x111111, 0.3), tort: M('tort', () => new T.MeshStandardMaterial({ map: tortTex(), roughness: 0.4, envMapIntensity: 0.5 })) }[sp.guard];
      const geo = new T.ExtrudeGeometry(gs, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.04, bevelSegments: 2, curveSegments: 48 });
      if (sp.guard === 'tort') {
        const uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 5, uv.getY(i) / 5);
      }
      add(g, geo, gm, 0, 0, top + 0.03);
      // guard screws round the edge
      const gp = gs.getSpacedPoints(11).slice(0, 11);
      gp.forEach((p) => {
        const c = new T.Vector2(p.x * 0.93, (p.y - 10) * 0.95 + 10);
        cyl(g, 0.09, 0.09, 0.06, MAT.chrome(), c.x, c.y, top + 0.1, 12).rotation.x = PI / 2;
      });
    }
    // sound hole (acoustic)
    if (sp.hole) {
      add(g, new T.CircleGeometry(2, 40), std(0x0a0603, 0.9), 0, 14.2, top + 0.03);
      const ring = add(g, new T.RingGeometry(2.05, 2.4, 40), std(0x111111, 0.4), 0, 14.2, top + 0.035);
      ring.castShadow = false;
      if (!sp.classical) add(g, new T.ShapeGeometry(pickguardTear()), std(0x2b1208, 0.3), 0, 0, top + 0.03);
      else {
        // mosaic rosette
        const ros = add(g, new T.RingGeometry(2.55, 3.05, 48), std(0x6a3a18, 0.5), 0, 14.2, top + 0.033);
        ros.castShadow = false;
      }
    }
    // bridge and tailpiece
    const by = sp.bridgeY;
    if (sp.body === 'acoustic') {
      if (sp.classical) {
        // tie-block bridge: a flat wing with a raised block behind the saddle
        box(g, 7, 1.1, 0.2, std(0x2a160a, 0.5), 0, by, top + 0.1);
        box(g, 3.2, 0.55, 0.42, std(0x2a160a, 0.5), 0, by - 0.25, top + 0.22);
        box(g, 3.0, 0.08, 0.2, std(0xf4efe0, 0.4), 0, by + 0.3, top + 0.3);
      } else box(g, 6, 1.1, 0.35, std(0x1b0e08, 0.5), 0, by, top + 0.18);
    } else if (sp.trem) {
      rbox(g, 2.9, 2.6, 0.14, 0.1, chrome, 0, by - 0.6, top + 0.07);
      for (let i = 0; i < 6; i++) box(g, 0.38, 0.9, 0.3, chrome, -1.05 + i * 0.42, by - 0.2 + (i % 2) * 0.1, top + 0.25);
    } else if (sp.pickups === 'tele') {
      box(g, 3.2, 4.2, 0.1, chrome, 0, by - 0.2, top + 0.05);
    } else if (sp.strings === 4) {
      box(g, 2.6, 2.4, 0.25, chrome, 0, by - 0.8, top + 0.12);
    } else {
      // tune-o-matic and stop tail
      box(g, 3.1, 0.35, 0.4, chrome, 0, by, top + 0.45);
      box(g, 3.3, 0.45, 0.45, chrome, 0, by - 1.6, top + 0.3);
      [-1.75, 1.75].forEach((x) => cyl(g, 0.2, 0.2, 0.5, chrome, x, by, top).rotation.x = PI / 2);
    }
    // pickups
    const pk = (x, y, w, h, mat) => rbox(g, w, h, 0.36, Math.min(w, h) * 0.4, mat, x, y, top + 0.2);
    const poles = (x, y, w, n, rot = 0) => {
      for (let i = 0; i < n; i++) {
        const px = -w / 2 + (w * (i + 0.5)) / n;
        cyl(g, 0.07, 0.07, 0.04, MAT.chrome(), x + px * Math.cos(rot), y + px * Math.sin(rot), top + 0.39, 12).rotation.x = PI / 2;
      }
    };
    const cream = std(0xf0e7cf, 0.45);
    const blk = std(0x101010, 0.5);
    if (sp.pickups === 'hh') {
      [by + 1.2, by + 6.4].forEach((y) => {
        box(g, 3.6, 2.0, 0.15, cream, 0, y, top + 0.08);
        pk(0, y, 2.8, 1.4, chrome);
      });
    } else if (sp.pickups === 'sss') {
      [by + 1.3, by + 3.0, by + 5.3].forEach((y, i) => {
        const m = pk(0, y, 2.75, 0.7, cream);
        if (i === 0) m.rotation.z = 0.15;
        poles(0, y, 2.2, 6, i === 0 ? 0.15 : 0);
      });
    } else if (sp.pickups === 'tele') {
      pk(0, by + 1.0, 2.6, 0.7, std(0x1a1a1a, 0.5)).rotation.z = 0.12;
      pk(0, by + 6.2, 2.4, 1.0, chrome);
    } else if (sp.pickups === 'p') {
      pk(-0.45, by + 5.4, 1.5, 0.7, blk);
      pk(0.45, by + 4.6, 1.5, 0.7, blk);
    } else if (sp.pickups === 'jj') {
      pk(0, by + 1.8, 3.6, 0.75, blk);
      pk(0, by + 6.4, 3.4, 0.75, blk);
    }
    // knobs
    const kmat = { gold: std(0xc8a24a, 0.3, 0.8), white: std(0xf4f1e8, 0.4), chrome }[sp.kb] || chrome;
    const knobPos = {
      single: [[3.4, 3.4], [4.6, 5.0], [2.2, 4.8], [3.4, 6.6]],
      offset: [[3.0, 5.0], [3.6, 6.5], [3.95, 8.1]],
      slab: [[4.25, 2.6], [4.45, 4.1]],
      bass: [[3.6, 3.6], [4.1, 4.8], [4.4, 6.0]],
    }[sp.body] || [];
    const knobGeo = new T.LatheGeometry([[0, 0], [0.47, 0], [0.49, 0.06], [0.47, 0.14], [0.4, 0.17], [0.37, 0.55], [0.32, 0.62], [0, 0.63]].map(([r, h]) => new T.Vector2(r, h)), 36);
    knobPos.slice(0, sp.knobs || 0).forEach(([x, y]) => {
      const k = add(g, knobGeo, kmat, x, y, top);
      k.rotation.x = PI / 2;
    });
    if (sp.pickups === 'tele') box(g, 1.6, 5.6, 0.08, chrome, 4.3, 3.4, top + 0.04);
    if (sp.strings === 4) box(g, 1.6, 4.0, 0.08, chrome, 4.0, 4.8, top + 0.04).rotation.z = 0.25;
    // neck
    const neckTopY = sp.BL - (sp.body === 'acoustic' ? 0.2 : 2.5);
    const nutY = by + sp.scale;
    const nl = nutY - neckTopY;
    const neckMat = sp.board === 'maple' ? M('mapleNeck', () => new T.MeshPhysicalMaterial({ map: tex('maple'), roughness: 0.3, clearcoat: 0.6 })) : std(0x5a2a12, 0.35);
    const boardMat = sp.board === 'maple' ? M('mapleNeck', () => null) : M('rwBoard', () => new T.MeshStandardMaterial({ map: tex('rosewood'), roughness: 0.7 }));
    const nw = (sp.neckW[0] + sp.neckW[1]) / 2;
    // rounded C-shape neck back, tapering from heel to nut
    const wHeel = sp.neckW[1] * 0.98, wNut = sp.neckW[0];
    const boardZ = sp.t + (sp.body === 'acoustic' ? 0.1 : 0.25);
    const neckBack = add(g, new T.CylinderGeometry(wNut / 2, wHeel / 2, nl, 40, 1, true, PI / 2, PI), neckMat, 0, neckTopY + nl / 2, boardZ - 0.11);
    neckBack.scale.z = 0.95; // half round under the board, facing back
    const bs = new T.Shape();
    bs.moveTo(-wHeel / 2, 0);
    bs.lineTo(wHeel / 2, 0);
    bs.lineTo(wNut / 2, nl);
    bs.lineTo(-wNut / 2, nl);
    bs.closePath();
    add(g, new T.ExtrudeGeometry(bs, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }), boardMat, 0, neckTopY, boardZ - 0.11);
    const nwAt = (y) => wHeel + ((wNut - wHeel) * (y - neckTopY)) / nl;
    // frets and inlays
    const fretMat = std(0xdedede, 0.2, 1, { key: 'fret' });
    const fy = (n) => nutY - sp.scale * (1 - Math.pow(2, -n / 12));
    for (let n = 1; n <= 22; n++) {
      const y = fy(n);
      if (y < neckTopY) break;
      rod(g, [-nwAt(y) / 2, y, boardZ + 0.11], [nwAt(y) / 2, y, boardZ + 0.11], 0.04, fretMat, 8);
    }
    const inl = sp.inlay === 'trap' ? cream : sp.board === 'maple' ? std(0x111111, 0.4) : std(0xf2efe6, 0.3);
    [3, 5, 7, 9, 12, 15, 17, 19, 21].forEach((n) => {
      const y = (fy(n - 1) + fy(n)) / 2;
      if (y < neckTopY || sp.inlay === 'none') return;
      if (sp.inlay === 'trap') box(g, nw * 0.7, (fy(n - 1) - fy(n)) * 0.55, 0.02, inl, 0, y, boardZ + 0.11);
      else if (n === 12) [-0.4, 0.4].forEach((x) => cyl(g, 0.12, 0.12, 0.02, inl, x, y, boardZ + 0.11).rotation.x = PI / 2);
      else cyl(g, 0.13, 0.13, 0.02, inl, 0, y, boardZ + 0.11).rotation.x = PI / 2;
    });
    // nut
    box(g, sp.neckW[0], 0.2, 0.3, std(0xf4efe0, 0.4), 0, nutY, boardZ + 0.1);
    // headstock
    const hl = sp.L - nutY;
    const head = new T.Group();
    head.position.set(0, nutY, boardZ - 0.1);
    head.rotation.x = -(sp.headAngle * PI) / 180;
    g.add(head);
    const hs = new T.Shape();
    const hw = sp.neckW[0] / 2;
    if (sp.head === 'slotted') {
      // classical: square-ish slotted head with a shallow crown
      hs.moveTo(-hw, 0);
      hs.lineTo(-1.45, hl * 0.12);
      hs.lineTo(-1.45, hl * 0.93);
      hs.bezierCurveTo(-0.8, hl * 1.02, -0.3, hl * 0.96, 0, hl * 1.0);
      hs.bezierCurveTo(0.3, hl * 0.96, 0.8, hl * 1.02, 1.45, hl * 0.93);
      hs.lineTo(1.45, hl * 0.12);
      hs.lineTo(hw, 0);
    } else if (sp.head === 'open') {
      hs.moveTo(-hw, 0);
      hs.bezierCurveTo(-1.7, hl * 0.4, -1.9, hl * 0.8, -1.7, hl * 0.97);
      hs.bezierCurveTo(-1.0, hl * 1.0, -0.4, hl * 0.92, 0, hl * 0.95);
      hs.bezierCurveTo(0.4, hl * 0.92, 1.0, hl * 1.0, 1.7, hl * 0.97);
      hs.bezierCurveTo(1.9, hl * 0.8, 1.7, hl * 0.4, hw, 0);
    } else if (sp.head === 'bass') {
      hs.moveTo(-hw, 0);
      hs.lineTo(-hw - 0.3, hl * 0.45);
      hs.bezierCurveTo(-hw - 0.5, hl * 0.8, -hw - 0.1, hl, -hw + 0.8, hl);
      hs.bezierCurveTo(hw + 1.6, hl, hw + 1.8, hl * 0.82, hw + 1.6, hl * 0.66);
      hs.bezierCurveTo(hw + 1.2, hl * 0.4, hw + 0.4, hl * 0.25, hw, 0);
    } else {
      // six-in-line: tuners on the bass side, a rounded tip
      const big = sp.head === 'inline' ? 1 : 0.8;
      hs.moveTo(-hw, 0);
      hs.lineTo(-hw - 0.4, hl * 0.6);
      hs.bezierCurveTo(-hw - 0.8 * big, hl * 0.95, -hw + 0.2, hl, hw + 0.4, hl * 0.93);
      hs.bezierCurveTo(hw + 1.6 * big, hl * 0.88, hw + 1.4 * big, hl * 0.62, hw + 0.8, hl * 0.55);
      hs.bezierCurveTo(hw + 0.6, hl * 0.35, hw + 0.3, hl * 0.15, hw, 0);
    }
    const hg = new T.ExtrudeGeometry(hs, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 32 });
    const headMat = sp.head === 'open' ? std(0x0c0c0c, 0.25, 0, { key: 'gloss' }) : sp.board === 'maple' ? neckMat : std(0xe0c085, 0.35);
    add(head, hg, headMat, 0, 0, -0.5);
    if (sp.head === 'slotted') {
      // two slots through the head, with the string rollers across them
      const slot = std(0x050302, 0.9);
      [-0.55, 0.55].forEach((x) => {
        rbox(head, 0.5, hl * 0.62, 0.6, 0.2, slot, x, hl * 0.5, -0.02);
        [0.3, 0.5, 0.7].forEach((f) => rod(head, [x - 0.3, hl * f, -0.05], [x + 0.3, hl * f, -0.05], 0.1, std(0xf4efe0, 0.4), 12));
      });
    }
    // tuners
    const tmat = chrome;
    const btn = sp.tuners === '3+3' ? std(0xece2c4, 0.4) : chrome;
    let tps = [];
    if (sp.tuners === 'slot') tps = [];
    else if (sp.tuners === '6+6') tps = [0, 1, 2, 3, 4, 5].flatMap((i) => [[-1.6, hl * (0.15 + i * 0.13), -1], [1.6, hl * (0.15 + i * 0.13), 1]]);
    else if (sp.tuners === '3+3') tps = [0.3, 0.55, 0.8].flatMap((f) => [[-1.6, hl * f, -1], [1.6, hl * f, 1]]);
    else if (sp.tuners === '6') tps = [0, 1, 2, 3, 4, 5].map((i) => [-hw - 0.5, hl * (0.12 + i * 0.13), -1]);
    else tps = [0, 1, 2, 3].map((i) => [-hw - 0.7, hl * (0.15 + i * 0.2), -1]);
    const big4 = sp.tuners === '4';
    tps.forEach(([x, y, side]) => {
      const px = x + side * -0.3;
      // bushing and string post on the face
      const bu = add(head, new T.CylinderGeometry(0.2, 0.22, 0.1, 24), tmat, px, y, 0.02);
      bu.rotation.x = PI / 2;
      const post = add(head, new T.CylinderGeometry(big4 ? 0.16 : 0.12, big4 ? 0.16 : 0.12, 0.45, 20), tmat, px, y, 0.25);
      post.rotation.x = PI / 2;
      // gear housing behind the headstock, shaft and an oval button out past the edge
      const hx = px + side * 0.35;
      rbox(head, big4 ? 0.9 : 0.6, 0.5, 0.32, 0.1, tmat, hx, y, -0.75);
      const ex = x + side * (big4 ? 0.95 : 0.7);
      rod(head, [hx, y, -0.75], [ex, y, -0.75], 0.06, tmat, 10);
      const b = add(head, new T.CylinderGeometry(big4 ? 0.5 : 0.32, big4 ? 0.5 : 0.32, 0.16, 28), btn, ex + side * (big4 ? 0.45 : 0.28), y, -0.75);
      b.scale.set(big4 ? 1 : 1.15, 1, 0.8);
    });
    if (sp.tuners === 'slot') {
      // plate tuners on the sides: shaft through the cheek, cream button outside
      [-1, 1].forEach((side) => {
        box(head, 0.08, hl * 0.62, 0.35, MAT.chrome(), side * 1.5, hl * 0.5, -0.05);
        [0.3, 0.5, 0.7].forEach((f) => {
          rod(head, [side * 1.5, hl * f, -0.05], [side * 2.0, hl * f, -0.05], 0.06, chrome, 10);
          const b = add(head, new T.CylinderGeometry(0.34, 0.34, 0.2, 28), std(0xece2c4, 0.4), side * 2.25, hl * f, -0.05);
          b.rotation.z = PI / 2;
          b.scale.set(1, 1, 0.75);
        });
      });
    }
    // strings
    const n = sp.strings || 6;
    const sMat = std(0xd8d8d8, 0.25, 1, { key: 'string' });
    const sw = sp.neckW[0] * 0.8;
    const nylon = sp.classical ? std(0xf2ecdc, 0.5, 0, { key: 'nylon' }) : null;
    for (let i = 0; i < n; i++) {
      const x = -sw / 2 + (sw * i) / (n - 1);
      const xb = x * 1.25;
      const mat = nylon && i >= 3 ? nylon : sMat;
      const r0 = 0.018 + (n - i) * 0.004 + (nylon ? 0.01 : 0);
      rod(g, [xb, by - (sp.trem || sp.strings === 4 ? 0.8 : 1.6), top + 0.4], [x, nutY, boardZ + 0.25], r0, mat, 4);
      // twelve-string: a thinner partner string beside each course
      if (sp.strings12) rod(g, [xb + 0.09, by - 1.6, top + 0.4], [x + 0.07, nutY, boardZ + 0.25], 0.016, sMat, 4);
    }
    return g;
  }

  let tortCanvas = null;
  function tortTex() {
    if (tortCanvas) return tortCanvas;
    tortCanvas = S.util.canvasTex('tort', 256, 256, (c, w, h) => {
      c.fillStyle = '#3c1308';
      c.fillRect(0, 0, w, h);
      const r = S.util.rng(3);
      for (let i = 0; i < 420; i++) {
        c.fillStyle = r() < 0.6 ? `rgba(12,4,2,${0.25 + r() * 0.4})` : `rgba(150,70,25,${0.12 + r() * 0.25})`;
        c.beginPath();
        c.ellipse(r() * w, r() * h, 3 + r() * 10, 1.5 + r() * 4, r() * PI, 0, PI * 2);
        c.fill();
      }
    }, [1, 1]);
    return tortCanvas;
  }
  function pickguardTear() {
    const s = new T.Shape();
    s.moveTo(2.3, 12.6);
    s.bezierCurveTo(4.4, 11.6, 5.2, 13.4, 4.6, 15.2);
    s.bezierCurveTo(4.0, 16.6, 2.6, 16.4, 2.4, 15.6);
    s.bezierCurveTo(3.0, 14.8, 2.9, 13.4, 2.3, 12.6);
    return s;
  }

  // A tubular A-frame guitar stand, footprint about 12" × 14".
  function stand(g, height, bodyW) {
    const m = MAT.satin();
    const rub = MAT.rubber();
    const wx = bodyW * 0.42;
    // two front legs to the cradle, one back leg
    rod(g, [-wx, 0.6, 4], [-wx * 0.6, 6, 1], 0.4, m);
    rod(g, [wx, 0.6, 4], [wx * 0.6, 6, 1], 0.4, m);
    rod(g, [-wx * 0.6, 6, 1], [wx * 0.6, 6, 1], 0.4, m);
    rod(g, [0, 6, 1], [0, height, -3.2], 0.45, m);
    rod(g, [0, 1, -8], [0, 14, -1.2], 0.4, m);
    [[-wx, 4], [wx, 4], [0, -8]].forEach(([x, z]) => sphere(g, 0.7, rub, x, 0.6, z, 10));
    // cradle arms with rubber sleeves
    [-1, 1].forEach((sx) => rod(g, [sx * wx * 0.6, 6, 1], [sx * wx * 0.6, 7.5, 3], 0.6, rub));
    // neck yoke
    rod(g, [-1.2, height, -3.2], [1.2, height, -3.2], 0.35, rub);
    [-1, 1].forEach((sx) => rod(g, [sx * 1.2, height, -3.2], [sx * 1.2, height + 1.4, -2.9], 0.35, rub));
  }

  function build(g, o, w, h, d, pose) {
    const sp = { ...SPEC[o.type || 'strat'] };
    if (o.finish) sp.finish = o.finish;
    if (o.guard) sp.guard = o.guard;
    if (o.board) sp.board = o.board;
    if (pose === 'plan') sp.plan = true;
    const gtr = guitar(sp);
    // fit the guitar's length to the item's depth
    const s = d / sp.L;
    gtr.scale.setScalar(s);
    if (pose === 'plan') {
      // lying face up, neck upstage
      gtr.rotation.x = -PI / 2;
      gtr.position.set(0, 0.05, d / 2);
      g.add(gtr);
      return;
    }
    // standing in a stand, leaning back 14°, face to the audience
    const lean = 0.24;
    gtr.rotation.x = -lean;
    gtr.position.set(0, 4.8, 2.2 - sp.t * s * 0.5);
    g.add(gtr);
    const neckY = 4.8 + Math.cos(lean) * (sp.BL + 5) * s;
    stand(g, Math.min(neckY, 30), sp.W * s);
  }

  S.define('guitar', { build });
  S.guitarParts = { build, stand, SPEC, guitar };
})();
