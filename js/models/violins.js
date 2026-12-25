/*
 * The violin family: violin, viola, cello and double bass, with the outline,
 * arching and fittings of the real instruments (inches). Original geometry
 * and textures; proportions were measured from product photos used for
 * reference only.
 * The instrument stands along +y (bottom of the body at y = pin, the length
 * of the endpin) with its face toward +z. Each kind is built once and cloned.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, canvasTex, M, rng, MAT, tex } = S.util;
  const PI = Math.PI;

  // the outline: [height as a share of the body, half width as a share of half the lower bout]
  const OUTLINE = {
    violin: [[0, 0], [0.006, 0.19], [0.012, 0.31], [0.018, 0.43], [0.029, 0.55], [0.041, 0.66], [0.053, 0.71], [0.076, 0.8], [0.1, 0.87], [0.123, 0.92], [0.147, 0.96], [0.17, 0.98], [0.205, 0.995], [0.24, 1], [0.276, 0.98], [0.311, 0.94], [0.346, 0.9], [0.381, 0.856], [0.405, 0.861], [0.428, 0.885], [0.433, 0.885], [0.44, 0.73], [0.452, 0.634], [0.487, 0.58], [0.522, 0.55], [0.545, 0.545], [0.604, 0.545], [0.628, 0.564], [0.645, 0.62], [0.657, 0.71], [0.662, 0.768], [0.668, 0.767], [0.675, 0.75], [0.698, 0.723], [0.721, 0.738], [0.745, 0.767], [0.768, 0.787], [0.804, 0.8], [0.839, 0.8], [0.874, 0.782], [0.897, 0.752], [0.921, 0.708], [0.944, 0.649], [0.968, 0.55], [0.98, 0.48], [0.991, 0.39], [0.997, 0.25], [1, 0.1]],
    // the bass has sloping shoulders
    bass: [[0, 0], [0.008, 0.33], [0.025, 0.55], [0.06, 0.75], [0.11, 0.89], [0.17, 0.97], [0.24, 1], [0.31, 0.96], [0.37, 0.89], [0.41, 0.87], [0.425, 0.885], [0.43, 0.88], [0.445, 0.66], [0.48, 0.565], [0.53, 0.53], [0.57, 0.53], [0.61, 0.56], [0.632, 0.64], [0.645, 0.745], [0.655, 0.735], [0.69, 0.725], [0.73, 0.735], [0.77, 0.725], [0.81, 0.685], [0.85, 0.62], [0.89, 0.53], [0.93, 0.42], [0.965, 0.31], [0.99, 0.2], [1, 0.12]],
  };

  // B body length, W lower bout, r rib depth, a plate arching, e plate edge,
  // nut: its height on the instrument, bh bridge height, over: how far the
  // fingerboard stands off the top, pin: endpin
  const SPEC = {
    violin: { shape: 'violin', B: 14, W: 8.2, r: 1.2, a: 0.55, e: 0.16, k: 1, nut: 19.2, total: 23.2, bw: 1.62, bh: 1.3, over: 0.25, fbw: [0.95, 1.65], fbt: 0.22, neck: [0.5, 0.65], sb: 1.3, sn: 0.64, pin: 0, chin: true },
    viola: { shape: 'violin', B: 16, W: 9.4, r: 1.45, a: 0.65, e: 0.18, k: 1.14, nut: 21.9, total: 26.5, bw: 1.9, bh: 1.45, over: 0.28, fbw: [1.02, 1.82], fbt: 0.25, neck: [0.56, 0.72], sb: 1.45, sn: 0.7, pin: 0, chin: true },
    cello: { shape: 'violin', B: 30, W: 17.4, r: 4.4, a: 1.05, e: 0.28, k: 2.14, nut: 41, total: 48, bw: 3.6, bh: 3.5, over: 0.75, fbw: [1.26, 2.45], fbt: 0.4, neck: [0.8, 1.1], sb: 2.1, sn: 0.9, pin: 8 },
    bass: { shape: 'bass', B: 44, W: 26.5, r: 7.6, a: 1.5, e: 0.38, k: 3.1, nut: 61, total: 73, bw: 5.8, bh: 6.2, over: 1.35, fbw: [1.75, 3.6], fbt: 0.55, neck: [1.2, 1.7], sb: 4, sn: 1.3, pin: 8, gears: true },
  };
  const BRIDGE_AT = 0.44, FB_END = 0.605; // bridge and end of the fingerboard, up the body

  const lerp = (a, b, t) => a + (b - a) * t;
  const widthAt = (pts, y) => {
    for (let i = 1; i < pts.length; i++) {
      if (y <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1));
    }
    return pts[pts.length - 1][1];
  };
  // the rows a body is sliced into: every point of the outline, and fill between
  const rowsOf = (pts) => [...new Set([...pts.map((p) => p[0]), ...Array.from({ length: 57 }, (_, i) => i / 56)])].sort((a, b) => a - b);

  /* ------------------------------------------------------------ geometry */

  // a mesh from rows of points (each row the same length); flip turns it over
  function sheet(rows, uv, flip) {
    const pos = [], uvs = [], idx = [];
    const n = rows[0].length;
    rows.forEach((row, i) => row.forEach((p, j) => {
      pos.push(p[0], p[1], p[2]);
      const t = uv ? uv(i, j, p) : [0, 0];
      uvs.push(t[0], t[1]);
    }));
    for (let i = 0; i < rows.length - 1; i++) {
      for (let j = 0; j < n - 1; j++) {
        const a = i * n + j, b = a + 1, c = a + n, d = c + 1;
        if (flip) idx.push(a, c, b, b, c, d);
        else idx.push(a, b, c, b, d, c);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }
  const UP = new T.Vector3(0, 1, 0);
  function rodGeo(a, b, r, seg = 8) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b);
    const len = A.distanceTo(B);
    const geo = new T.CylinderGeometry(r, r, len, seg);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).normalize()));
    const m = A.add(B).multiplyScalar(0.5);
    return geo.translate(m.x, m.y, m.z);
  }
  const ball = (r, at, s = [1, 1, 1], seg = 14) => new T.SphereGeometry(r, seg, Math.max(8, seg / 2)).scale(...s).translate(...at);
  const block = (w, h, d, at) => new T.BoxGeometry(w, h, d).translate(...at);
  // a disc lying across the instrument (axis along x)
  const disc = (r, wide, at, seg = 24) => new T.CylinderGeometry(r, r, wide, seg).rotateZ(PI / 2).translate(...at);

  function merged(list) {
    const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
    const count = parts.reduce((t, g) => t + g.attributes.position.count, 0);
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2);
    let at = 0;
    parts.forEach((g) => {
      pos.set(g.attributes.position.array, at * 3);
      nor.set(g.attributes.normal.array, at * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, at * 2);
      at += g.attributes.position.count;
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    return out;
  }

  /* ------------------------------------------------------------ varnish */

  // the f hole, as measured: [across, up] in body lengths, upper eye to lower
  const FHOLE = [[0.064, 0.523], [0.08, 0.544], [0.097, 0.524], [0.106, 0.48], [0.113, 0.444], [0.118, 0.41], [0.127, 0.379], [0.143, 0.357], [0.16, 0.355], [0.172, 0.372]];

  // the purfling: a double dark line just inside the edge
  function purfling(g, cw, ch, pts, W, B, inset) {
    const line = (side) => {
      g.beginPath();
      rowsOf(pts).filter((y) => y > 0.012 && y < 0.988).forEach((y, i) => {
        const x = side * Math.max(0, (widthAt(pts, y) * W) / 2 - inset);
        const u = (x / W + 0.5) * cw, v = (1 - (y * (B - 2 * inset) + inset) / B) * ch;
        if (i) g.lineTo(u, v);
        else g.moveTo(u, v);
      });
      g.stroke();
    };
    [-1, 1].forEach((s) => {
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(26,9,3,0.95)';
      g.lineWidth = (0.11 / W) * cw;
      line(s);
      g.strokeStyle = 'rgba(214,150,84,0.9)';
      g.lineWidth = (0.035 / W) * cw;
      line(s);
    });
  }
  function burst(g, cw, ch) {
    g.fillStyle = '#6e2208';
    g.fillRect(0, 0, cw, ch);
    g.save();
    g.translate(cw / 2, ch * 0.5);
    g.scale(1, ch / cw);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, cw * 0.56);
    gr.addColorStop(0, '#c9661f');
    gr.addColorStop(0.45, '#b24a14');
    gr.addColorStop(0.75, '#8c2e0a');
    gr.addColorStop(1, '#4e1604');
    g.fillStyle = gr;
    g.fillRect(-cw / 2, -cw / 2, cw, cw);
    g.restore();
  }
  // spruce front: straight grain, f holes, purfling
  const frontTex = (shape) => canvasTex('vln-front|' + shape, 320, 540, (g, cw, ch) => {
    const pts = OUTLINE[shape], s = SPEC[shape === 'bass' ? 'bass' : 'violin'];
    burst(g, cw, ch);
    const r = rng(shape === 'bass' ? 17 : 11);
    for (let x = 1; x < cw; x += 3 + r() * 3) {
      g.fillStyle = `rgba(66,18,0,${0.1 + r() * 0.2})`;
      g.fillRect(x, 0, 1 + r(), ch);
      if (r() < 0.3) {
        g.fillStyle = `rgba(255,190,110,${0.05 + r() * 0.08})`;
        g.fillRect(x + 1.5, 0, 1.5, ch);
      }
    }
    purfling(g, cw, ch, pts, s.W, s.B, s.k * (shape === 'bass' ? 0.2 : 0.17));
    const u = (x) => (x * s.B / s.W + 0.5) * cw, v = (y) => (1 - y) * ch;
    [-1, 1].forEach((side) => {
      const path = () => {
        g.beginPath();
        g.moveTo(u(side * FHOLE[0][0]), v(FHOLE[0][1]));
        for (let i = 1; i < FHOLE.length - 1; i++) {
          const a = FHOLE[i], b = FHOLE[i + 1];
          g.quadraticCurveTo(u(side * a[0]), v(a[1]), u(side * (a[0] + b[0]) / 2), v((a[1] + b[1]) / 2));
        }
        const end = FHOLE[FHOLE.length - 1];
        g.lineTo(u(side * end[0]), v(end[1]));
        g.stroke();
      };
      const unit = (0.01 * s.B / s.W) * cw; // a hundredth of the body length
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(232,160,90,0.55)';
      g.lineWidth = unit * 1.9;
      path();
      g.strokeStyle = '#150602';
      g.lineWidth = unit * 1.35;
      path();
      g.fillStyle = '#150602';
      [[FHOLE[0], 1.15], [FHOLE[FHOLE.length - 1], 1.5]].forEach(([p, rr]) => {
        g.beginPath();
        g.arc(u(side * p[0]), v(p[1]), unit * rr, 0, PI * 2);
        g.fill();
      });
      // the two little nicks by the bridge
      g.strokeStyle = '#150602';
      g.lineWidth = unit * 0.5;
      [-1, 1].forEach((n) => {
        g.beginPath();
        g.moveTo(u(side * 0.112), v(BRIDGE_AT + 0.004));
        g.lineTo(u(side * 0.112 + n * 0.017), v(BRIDGE_AT + 0.004));
        g.stroke();
      });
    });
  });
  // maple back: flamed, book-matched either side of the joint
  const backTex = (shape) => canvasTex('vln-back|' + shape, 320, 540, (g, cw, ch) => {
    const pts = OUTLINE[shape], s = SPEC[shape === 'bass' ? 'bass' : 'violin'];
    burst(g, cw, ch);
    const r = rng(shape === 'bass' ? 29 : 23);
    for (let y = -40; y < ch + 40; y += 5 + r() * 9) {
      const dark = r() < 0.6;
      g.strokeStyle = dark ? `rgba(58,12,0,${0.14 + r() * 0.2})` : `rgba(255,160,70,${0.08 + r() * 0.16})`;
      g.lineWidth = 2 + r() * 6;
      [-1, 1].forEach((side) => {
        g.beginPath();
        g.moveTo(cw / 2, y);
        g.bezierCurveTo(cw / 2 + side * cw * 0.15, y - 6 + r() * 8, cw / 2 + side * cw * 0.34, y - 16 + r() * 8, cw / 2 + side * cw * 0.52, y - 20 + r() * 6);
        g.stroke();
      });
    }
    g.fillStyle = 'rgba(40,8,0,0.4)';
    g.fillRect(cw / 2 - 0.7, 0, 1.4, ch);
    purfling(g, cw, ch, pts, s.W, s.B, s.k * (shape === 'bass' ? 0.2 : 0.17));
  });
  const ribTex = () => canvasTex('vln-ribs', 512, 32, (g, cw, ch) => {
    g.fillStyle = '#9a380e';
    g.fillRect(0, 0, cw, ch);
    const r = rng(31);
    for (let x = 0; x < cw; x += 4 + r() * 8) {
      g.fillStyle = r() < 0.6 ? `rgba(56,10,0,${0.1 + r() * 0.18})` : `rgba(255,165,80,${0.05 + r() * 0.12})`;
      g.fillRect(x, 0, 2 + r() * 5, ch);
    }
  }, [1, 1]);

  const gloss = (key, map, tint) => M('vln|' + key + '|' + tint, () => new T.MeshPhysicalMaterial({ color: tint, map, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.14 }));
  const TINT = { violin: 0xffffff, viola: 0xf2e2da, cello: 0xe4cfc4, bass: 0xcdb8ac };

  /* ------------------------------------------------------------ the build */

  function build(kind) {
    const s = SPEC[kind] || SPEC.violin;
    const pts = OUTLINE[s.shape], tint = TINT[kind];
    const y0 = s.pin, k = s.k, hr = s.r / 2;
    const mats = {
      front: gloss('front', frontTex(s.shape), tint),
      back: gloss('back', backTex(s.shape), tint),
      rib: gloss('rib', ribTex(), tint),
      varn: M('vln|varn|' + tint, () => new T.MeshPhysicalMaterial({ color: new T.Color(0x86300b).multiply(new T.Color(tint)), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 })),
      neck: M('vln|neck', () => new T.MeshStandardMaterial({ color: 0xc98a48, map: tex('maple'), roughness: 0.42 })),
      ebony: std(0x0e0b0a, 0.34, 0, { key: 'vlnEbony' }),
      bridge: std(0xdcbd86, 0.6, 0, { key: 'vlnBridge' }),
      string: std(0xdadde0, 0.28, 1, { key: 'vlnString' }),
      chrome: MAT.chrome(),
      brass: std(0xc8a24e, 0.28, 1, { key: 'vlnBrass' }),
      rubber: MAT.rubber(),
    };
    const bag = {};
    const put = (mat, geo) => (bag[mat] = bag[mat] || []).push(geo);

    /* body */
    const rows = rowsOf(pts);
    const half = (y) => (widthAt(pts, y) * s.W) / 2;
    const across = Array.from({ length: 21 }, (_, i) => Math.sin(-PI / 2 + (i / 20) * PI));
    // how high the plate stands above its edge at c (-1..1 across) and y up the body
    const arch = (c, y) => {
      const rise = Math.pow(Math.max(0, 1 - c * c), 0.7) - 0.09 * Math.exp(-Math.pow((Math.abs(c) - 0.86) / 0.07, 2));
      return s.a * Math.max(0, rise) * Math.pow(Math.max(0, Math.sin(PI * y)), 0.4); // flat at the two ends
    };
    const uv = (i, j, p) => [p[0] / s.W + 0.5, (p[1] - y0) / s.B];
    const zt = hr + s.e + s.a; // top of the belly
    put('front', sheet(rows.map((y) => across.map((c) => [c * half(y), y0 + y * s.B, hr + s.e + arch(c, y)])), uv));
    put('back', sheet(rows.map((y) => across.map((c) => [c * half(y), y0 + y * s.B, -(hr + s.e + arch(c, y))])), uv, true));
    const over = 0.11 * k;
    [-1, 1].forEach((sx) => {
      // the plates' edges, standing just proud of the ribs
      [1, -1].forEach((face) => {
        put('varn', sheet(rows.map((y) => [[sx * half(y), y0 + y * s.B, face * hr], [sx * half(y), y0 + y * s.B, face * (hr + s.e)]]), null, (sx > 0) === (face > 0)));
        // and their undersides
        put('varn', sheet(rows.map((y) => [[sx * Math.max(0, half(y) - over), y0 + y * s.B, face * hr], [sx * half(y), y0 + y * s.B, face * hr]]), null, (sx > 0) === (face > 0)));
      });
      let run = 0;
      const wall = rows.map((y, i) => {
        const p = [sx * Math.max(0, half(y) - over), y0 + y * s.B];
        if (i) run += Math.hypot(p[0] - sx * Math.max(0, half(rows[i - 1]) - over), (y - rows[i - 1]) * s.B);
        return [[p[0], p[1], -hr, run], [p[0], p[1], hr, run]];
      });
      put('rib', sheet(wall, (i, j) => [wall[i][j][3] / (6 * k), j], sx > 0).toNonIndexed());
    });

    [0, 1].forEach((y) => {
      const yy = y0 + y * s.B, x = half(y);
      put('varn', sheet([[[-x, yy, -(hr + s.e)], [x, yy, -(hr + s.e)]], [[-x, yy, hr + s.e], [x, yy, hr + s.e]]], null, !!y));
    });

    /* neck and fingerboard: the strings run straight from nut to bridge */
    const by = y0 + BRIDGE_AT * s.B, fy = y0 + FB_END * s.B, ny = y0 + s.nut, top = y0 + s.B;
    const zBridge = zt + s.bh; // strings over the bridge
    const zNutUnder = hr + s.e + s.over - (s.nut - s.B) * 0.085; // the neck leans back
    const zNut = zNutUnder + s.fbt + 0.07 * k;
    const zString = (y) => lerp(zNut, zBridge, (ny - y) / (ny - by));
    const zEndUnder = zString(fy) - 0.18 * k - s.fbt;
    const under = (y) => lerp(zNutUnder, zEndUnder, (ny - y) / (ny - fy));
    const wide = (y) => lerp(s.fbw[0], s.fbw[1], (ny - y) / (ny - fy));
    const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
    // fingerboard: crowned on top, square sides
    const crown = 0.1 * k;
    const fbRow = (y) => {
      const w = wide(y) / 2, z = under(y);
      return [[-w, y, z], ...span(-1, 1, 8).map((c) => [c * w, y, z + s.fbt - crown * c * c]), [w, y, z], [-w, y, z]];
    };
    put('ebony', sheet(span(fy, ny, 14).map(fbRow), null, false).toNonIndexed());
    put('ebony', sheet([fbRow(fy).slice(0, -1).map((p) => [p[0], p[1], under(fy)]), fbRow(fy).slice(0, -1)], null, false));
    // neck: a rounded back under the board, swelling into the heel at the body
    const heel = 1.5 * k;
    const neckRow = (y) => {
      const w = (wide(y) / 2) * 0.96, z = under(y);
      let deep = lerp(s.neck[0], s.neck[1], (ny - y) / (ny - top));
      if (y < top + heel) {
        const t = 1 - Math.max(0, y - top) / heel;
        deep = lerp(deep, z + hr, t * t);
      }
      return [[-w, y, z], ...span(-1, 1, 10).map((c) => [c * w, y, z - deep * Math.sqrt(Math.max(0, 1 - c * c * 0.94))]), [w, y, z]];
    };
    const neckRows = [top - 0.05, ...span(top, top + heel, 6).slice(1), ...span(top + heel, ny, 6).slice(1)].map(neckRow);
    put('neck', sheet(neckRows, (i, j) => [j / 12, i / 8], true));
    put('neck', sheet([neckRows[0], neckRows[0].map((p) => [p[0], p[1], under(p[1])])], null, true));
    put('bridge', block(s.fbw[0], 0.16 * k, s.fbt + 0.14 * k, [0, ny + 0.06 * k, zNutUnder + (s.fbt + 0.14 * k) / 2]));

    /* pegbox and scroll */
    const pb = 2.25 * k;
    const boxFront = (y) => zNutUnder + s.fbt - (y - ny) * 0.14;
    const boxWide = (y) => lerp(s.fbw[0] * 1.02, 0.74 * k, (y - ny) / pb);
    const deep = 0.85 * k;
    const boxRow = (y) => {
      const w = boxWide(y) / 2, f = boxFront(y) - 0.04 * k;
      return [[-w, y, f], [w, y, f], [w, y, f - deep], [-w, y, f - deep], [-w, y, f]];
    };
    put('varn', sheet(span(ny + 0.1 * k, ny + pb, 6).map(boxRow), null, false).toNonIndexed());
    put('ebony', sheet(span(ny + 0.25 * k, ny + pb * 0.86, 4).map((y) => [-1, 1].map((c) => [c * boxWide(y) * 0.23, y, boxFront(y) - 0.02 * k])), null, false));
    const sy = ny + pb + 0.42 * k, sz = boxFront(ny + pb) - 0.52 * k;
    put('varn', disc(0.64 * k, 0.56 * k, [0, sy, sz]));
    put('varn', disc(0.43 * k, 0.86 * k, [0, sy + 0.04 * k, sz + 0.02 * k]));
    put('varn', disc(0.17 * k, 1.12 * k, [0, sy + 0.08 * k, sz + 0.03 * k], 12));
    // the spiral cut on each face of the scroll
    [-1, 1].forEach((sx) => {
      const curve = new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => {
        const t = i / 39, a = -PI * 0.55 - t * PI * 3.4, rad = lerp(0.6, 0.16, t) * k;
        return new T.Vector3(sx * lerp(0.29, 0.45, Math.min(1, t * 1.6)) * k, sy + 0.04 * k + rad * Math.sin(a), sz + rad * Math.cos(a));
      }));
      put('ebony', new T.TubeGeometry(curve, 56, 0.028 * k, 5));
    });
    // pegs, or a bass's machine heads
    const pegAt = [[-1, 0.5], [1, 0.95], [-1, 1.4], [1, 1.82]];
    pegAt.forEach(([sx, dy]) => {
      const y = ny + dy * k, z = boxFront(y) - deep * 0.5, w = boxWide(y) / 2;
      if (s.gears) {
        put('brass', block(0.1 * k, 0.6 * k, 0.5 * k, [sx * (w + 0.05 * k), y, z]));
        put('brass', disc(0.17 * k, 0.2 * k, [sx * (w + 0.2 * k), y, z], 16));
        put('chrome', rodGeo([sx * w, y, z], [sx * (w + 0.62 * k), y, z], 0.07 * k));
        put('chrome', ball(0.26 * k, [sx * (w + 0.8 * k), y, z], [0.6, 1, 0.34]));
      } else {
        put('ebony', rodGeo([0, y, z], [sx * (w + 0.62 * k), y, z], 0.1 * k));
        put('ebony', ball(0.15 * k, [sx * (w + 0.6 * k), y, z], [0.7, 1, 1], 10));
        put('ebony', ball(0.37 * k, [sx * (w + 0.95 * k), y, z], [0.45, 1, 0.62]));
      }
    });

    /* bridge */
    {
      const shape = new T.Shape();
      const P = [[-0.5, 0], [-0.33, 0], [-0.26, 0.13], [0.26, 0.13], [0.33, 0], [0.5, 0], [0.46, 0.2], [0.33, 0.4], [0.45, 0.62], [0.41, 0.82], [0.22, 0.96], [0, 1], [-0.22, 0.96], [-0.41, 0.82], [-0.45, 0.62], [-0.33, 0.4], [-0.46, 0.2]];
      const h = zBridge - (hr + s.e + arch(0.18, BRIDGE_AT)) - 0.015 * k;
      shape.moveTo(P[0][0] * s.bw, 0);
      P.slice(1).forEach(([x, y]) => shape.lineTo(x * s.bw, y * h));
      [[0, 0.66, 0.085], [-0.22, 0.46, 0.065], [0.22, 0.46, 0.065]].forEach(([x, y, rr]) => {
        const hole = new T.Path();
        hole.absellipse(x * s.bw, y * h, rr * s.bw, rr * h * 1.2, 0, PI * 2, true);
        shape.holes.push(hole);
      });
      const thick = 0.15 * k;
      const geo = new T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 8 });
      geo.rotateX(PI / 2).translate(0, by + thick / 2, zBridge - h);
      put('bridge', geo);
    }

    /* tailpiece, tuners, tail gut and saddle */
    const kw = s.W / 8.2;
    const ta = y0 + 0.31 * s.B, tb = y0 + 0.045 * s.B;
    const zTa = zt + s.bh * 0.42, zTb = hr + s.e + 0.42 * k;
    const tail = (t) => ({ y: lerp(ta, tb, t), z: lerp(zTa, zTb, t), w: (lerp(1.55, 0.66, Math.pow(t, 0.8)) * kw) / 2 });
    put('ebony', sheet(span(0, 1, 12).map((t) => {
      const q = tail(t), lip = t === 0 || t === 1 ? 0.75 : 1;
      return [[-q.w * lip, q.y, q.z - 0.2 * k], ...span(-1, 1, 6).map((c) => [c * q.w * lip, q.y, q.z - 0.09 * k * c * c]), [q.w * lip, q.y, q.z - 0.2 * k], [-q.w * lip, q.y, q.z - 0.2 * k]];
    }), null, true).toNonIndexed());
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * (s.sb / 3.6), q = tail(0.07);
      put('ebony', new T.CylinderGeometry(0.1 * k, 0.11 * k, 0.16 * k, 10).rotateX(PI / 2).translate(x, q.y, q.z + 0.07 * k));
      put('chrome', new T.CylinderGeometry(0.045 * k, 0.045 * k, 0.16 * k, 8).rotateX(PI / 2).translate(x, q.y, q.z + 0.18 * k));
    }
    put('ebony', rodGeo([0, tb + 0.05 * k, zTb - 0.2 * k], [0, y0 + 0.08 * k, hr + s.e + 0.14 * k], 0.09 * k));
    put('ebony', rodGeo([0, y0 + 0.08 * k, hr + s.e + 0.14 * k], [0, y0 - 0.14 * k, 0], 0.07 * k));
    put('ebony', block(1.5 * kw, 0.22 * k, 0.18 * k, [0, y0 + 0.14 * k, hr + s.e + 0.05 * k]));
    put('ebony', ball(0.22 * k, [0, y0 - 0.1 * k, 0], [1, 0.8, 1]));
    if (s.pin) {
      put('ebony', new T.CylinderGeometry(0.3 * k, 0.22 * k, 0.7 * k, 16).translate(0, y0 - 0.35 * k, 0));
      put('chrome', rodGeo([0, 0.5, 0], [0, y0 - 0.6 * k, 0], 0.09 * k, 12));
      put('rubber', new T.CylinderGeometry(0.14 * k, 0.3, 0.6, 12).translate(0, 0.3, 0));
    }

    /* strings, lowest first */
    for (let i = 0; i < 4; i++) {
      const c = i - 1.5, rr = 0.014 * k * (1 + (1.5 - i) * 0.22);
      const tq = tail(0.1);
      const path = [[c * (s.sb / 3.6), tq.y, tq.z + 0.12 * k], [c * (s.sb / 3), by, zBridge + rr - 0.035 * k * c * c], [c * (s.sn / 3), ny + 0.06 * k, zNut + 0.04 * k], [c * (s.sn / 4), ny + (0.55 + (i % 2) * 0.45) * k, boxFront(ny + k) - 0.3 * k]];
      for (let j = 0; j < 3; j++) put('string', rodGeo(path[j], path[j + 1], rr, 5));
    }

    /* chin rest, on the bass side of the tail */
    if (s.chin) {
      const cz = hr + s.e + 0.36 * k;
      put('ebony', ball(1.2 * kw, [-1.95 * kw, y0 + 1.35 * kw, cz], [1.22, 1.02, 0.26], 24));
      put('ebony', new T.TorusGeometry(1.02 * kw, 0.16 * kw, 8, 28, PI * 1.25).rotateZ(PI * 0.72).scale(1.2, 1, 1).translate(-1.98 * kw, y0 + 1.33 * kw, cz + 0.16 * k));
      [0.052, 0.085].forEach((y) => {
        const x = -(half(y) - 0.02 * k);
        put('chrome', rodGeo([x, y0 + y * s.B, -(hr + s.e)], [x, y0 + y * s.B, cz], 0.075 * k));
      });
    }

    const g = new T.Group();
    Object.entries(bag).forEach(([mat, list]) => {
      const mesh = new T.Mesh(merged(list), mats[mat]);
      mesh.castShadow = mesh.receiveShadow = true;
      g.add(mesh);
    });
    const depth = 2 * (hr + s.e + s.a);
    return { g, sp: { L: s.total, B: s.B, W: s.W, t: depth, pin: s.pin }, total: y0 + s.total, strings: { bridge: [0, by, zBridge], nut: [0, ny, zNut], end: [0, fy, zString(fy)] } };
  }

  const made = {};
  S.bowed = {
    SPEC,
    make(kind) {
      const m = made[kind] || (made[kind] = build(SPEC[kind] ? kind : 'violin'));
      return { g: m.g.clone(), sp: m.sp, total: m.total, strings: m.strings };
    },
  };
})();
