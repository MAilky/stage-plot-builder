/*
 * Extras: set pieces and stage props (Mike, 31 Dec): flats and an angled set,
 * angled decks, an arch, columns, street furniture and so on. Original art,
 * drawn by code. Sizes in inches; +z is downstage (toward the audience).
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !window.SP.natureKit) return;
  const T = window.THREE;
  const { std, add, box, boxB, cyl, rod, sphere, torus, rbox, lathe, canvasTex, rng } = S.util;
  const { Builder, V, noise3, fbm, limb, rock, stone, flames, timber } = window.SP.natureKit;
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const col = (hex) => new T.Color(hex);
  const tube = (g, pts, r, mat, seg = 32, rad = 10) =>
    add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, rad), mat);

  const iron = () => std(0x1c1e20, 0.42, 0.7, { key: 'xIron' });
  const brass = () => std(0xc49a44, 0.24, 0.92, { key: 'xBrass2' });
  const alu = () => std(0xc4c8cc, 0.38, 0.85);
  const batten = () => std(0xb48c5a, 0.8, 0, { key: 'xBatten' });
  const flameGlow = () => std(0xffe0a0, 0.3, 0, { key: 'xGlow', emissive: 0xffb040, emissiveIntensity: 1.4 });
  const speckle = (c, w, h, n, r, dark = 0.3, light = 0.2) => {
    for (let i = 0; i < n; i++) {
      c.fillStyle = r() < 0.55 ? `rgba(0,0,0,${r() * dark})` : `rgba(255,255,255,${r() * light})`;
      c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  };

  /* ----------------------------------------------------------------- flats */

  // a painted night-time town under a dusk sky, for the scenic flats
  const scene = () => canvasTex('xSceneT', 1024, 1024, (c, w, h) => {
    const r = rng(101);
    const sky = c.createLinearGradient(0, 0, 0, h);
    [[0, '#141a3c'], [0.34, '#31306a'], [0.56, '#8c4a7c'], [0.72, '#e0785c'], [0.82, '#f4b866']].forEach(([at, v]) => sky.addColorStop(at, v));
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // brushwork
    for (let i = 0; i < 900; i++) {
      c.fillStyle = r() < 0.5 ? `rgba(255,220,220,${r() * 0.05})` : `rgba(10,10,40,${r() * 0.07})`;
      c.beginPath();
      c.ellipse(r() * w, r() * h * 0.8, 14 + r() * 60, 2 + r() * 8, (r() - 0.5) * 0.3, 0, TAU);
      c.fill();
    }
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(255,250,230,${0.3 + r() * 0.7})`;
      const s = 1 + r() * r() * 3;
      c.fillRect(r() * w, r() * r() * h * 0.45, s, s);
    }
    c.fillStyle = '#fdf0c8';
    c.beginPath();
    c.arc(w * 0.74, h * 0.2, 56, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(253,240,200,0.14)';
    c.beginPath();
    c.arc(w * 0.74, h * 0.2, 92, 0, TAU);
    c.fill();
    // two rows of roofs
    [[0.74, '#3a2a55', 0.35], [0.82, '#1b1430', 0.85]].forEach(([base, colr, lit]) => {
      let x = -20;
      while (x < w) {
        const bw = 46 + r() * 90, top = h * base - r() * h * 0.16;
        c.fillStyle = colr;
        c.fillRect(x, top, bw, h - top);
        if (r() < 0.45) {
          c.beginPath();
          c.moveTo(x, top);
          c.lineTo(x + bw / 2, top - 20 - r() * 40);
          c.lineTo(x + bw, top);
          c.fill();
        } else c.fillRect(x + bw * 0.6, top - 22, 8, 22);
        for (let wy = top + 14; wy < h - 30; wy += 30)
          for (let wx = x + 10; wx < x + bw - 14; wx += 22) {
            if (r() > 0.28 * lit + 0.05) continue;
            c.fillStyle = r() < 0.8 ? '#ffd478' : '#bfe0ff';
            c.fillRect(wx, wy, 9, 13);
          }
        x += bw + r() * 6;
      }
    });
    speckle(c, w, h, 9000, r, 0.14, 0.1);
  });
  const brick = () => canvasTex('xBrickT', 512, 512, (c, w, h) => {
    const r = rng(103);
    c.fillStyle = '#b9ab98';
    c.fillRect(0, 0, w, h);
    speckle(c, w, h, 6000, r, 0.25, 0.25);
    const bh = 32, bw = 96;
    for (let row = 0; row < h / bh; row++)
      for (let x = -bw; x < w; x += bw) {
        const x0 = x + (row % 2 ? bw / 2 : 0) + 3, y0 = row * bh + 3;
        const colr = ['#9c4a32', '#8a3e2a', '#a85a3c', '#7c3626', '#b06844', '#945040'][(r() * 6) | 0];
        const paintOne = (ox) => {
          c.fillStyle = colr;
          c.fillRect(x0 + ox, y0, bw - 6, bh - 6);
        };
        paintOne(0);
        if (x0 < 0) paintOne(w);
        for (let i = 0; i < 40; i++) {
          c.fillStyle = r() < 0.6 ? `rgba(30,12,6,${r() * 0.4})` : `rgba(255,200,160,${r() * 0.3})`;
          c.fillRect(x0 + r() * (bw - 8), y0 + r() * (bh - 8), 2 + r() * 5, 1 + r() * 3);
        }
        c.fillStyle = 'rgba(255,230,200,0.22)';
        c.fillRect(x0, y0, bw - 6, 2);
        c.fillStyle = 'rgba(20,8,4,0.35)';
        c.fillRect(x0, y0 + bh - 8, bw - 6, 2);
      }
  }, [1, 1]);
  const plaster = (hex, key) => canvasTex('xPlaster-' + key, 256, 256, (c, w, h) => {
    const r = rng(107);
    c.fillStyle = hex;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.04})` : `rgba(255,255,255,${r() * 0.05})`;
      c.beginPath();
      c.ellipse(r() * w, r() * h, 3 + r() * 20, 2 + r() * 9, r() * PI, 0, TAU);
      c.fill();
    }
    speckle(c, w, h, 1500, r, 0.1, 0.1);
  });
  const faceMat = (tex, key) => std(0xffffff, 0.86, 0, { key, map: tex });

  // a flat front: a plane carrying part (u0..u1, v0..v1) of the picture
  function sheet(g, W, H, mat, x, y, z, u0 = 0, u1 = 1, v0 = 0, v1 = 1) {
    const geo = new T.PlaneGeometry(W, H);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    return add(g, geo, mat, x, y + H / 2, z);
  }
  // the timber frame on the back of a flat, with a stage brace and weights
  function backing(g, W, H, depth, braces = 1, clear = 0) {
    const t = 2.6, z = -0.9;
    [-W / 2 + t / 2, W / 2 - t / 2].forEach((x) => boxB(g, t, H, 1, batten(), x, 0, z));
    [0, H * 0.34, H * 0.67, H - t].forEach((y) => boxB(g, W, t, 1, batten(), 0, y, z));
    rod(g, [-W / 2 + 2, 2, z - 0.2], [W / 2 - 2, H * 0.34, z - 0.2], 0.55, batten(), 6);
    // `clear` keeps the braces out of sight of a window in the middle
    const xs = clear ? [-clear, clear] : braces === 2 ? [-W * 0.3, W * 0.3] : [0];
    xs.forEach((x) => {
      const foot = -depth + 3.5;
      rod(g, [x, H * 0.66, -1.6], [x, 0.8, foot], 0.55, alu(), 12);
      rod(g, [x, H * 0.34, -1.6], [x, (H * 0.66 + 0.8) / 2 - 2, (foot - 1.6) / 2], 0.35, alu(), 8);
      boxB(g, 3.4, 0.35, 6, iron(), x, 0, foot);
      // a stage weight on the foot
      rbox(g, 8, 3.6, 4.6, 0.6, iron(), x, 2.3, foot + 0.3);
      torus(g, 1.3, 0.3, iron(), x, 4.3, foot + 0.3, 0);
    });
  }

  const TRIM = () => std(0xe8e1d2, 0.55, 0, { key: 'xTrim' });
  const edge = () => std(0x1b1b1d, 0.8, 0, { key: 'xFlatEdge' });

  function plainFlat(g, W, H, depth, mat, u0 = 0, u1 = 1, braces = 1) {
    boxB(g, W, H, 0.6, edge(), 0, 0, -0.35);
    sheet(g, W, H, mat, 0, 0, 0, u0, u1);
    backing(g, W, H, depth, braces);
  }

  S.define('xflat', {
    build(g, o, w, h, d) {
      const kind = o.kind || 'scenic';
      if (kind === 'angled') {
        // two painted flats meeting at the back, open to the audience
        const back = -d / 2 + d * 0.32, front = d / 2 - 0.6;
        const run = front - back, len = Math.hypot(w / 2, run), turn = Math.atan2(run, w / 2);
        [-1, 1].forEach((sx) => {
          const panel = new T.Group();
          panel.position.set((sx * w) / 4, 0, (front + back) / 2);
          panel.rotation.y = -sx * turn;
          g.add(panel);
          plainFlat(panel, len - 0.4, h, d * 0.3, faceMat(scene(), 'xScene'), sx < 0 ? 0 : 0.5, sx < 0 ? 0.5 : 1);
          [-1, 1].forEach((k) => boxB(panel, 0.9, h, 0.9, edge(), (k * (len - 0.4)) / 2, 0, 0));
        });
        cyl(g, 0.8, 0.8, h, edge(), 0, 0, back - 0.2, 12);
        return;
      }
      // room in front for the window box, shutters and door furniture
      const z = d / 2 - (kind === 'window' ? 4.6 : kind === 'door' ? 3.4 : 1.2);
      const group = new T.Group();
      group.position.z = z;
      g.add(group);
      if (kind === 'brick') {
        const t = brick().clone();
        t.repeat.set(w / 64, h / 64);
        t.userData = { shared: true };
        plainFlat(group, w, h, z + d / 2, faceMat(t, 'xBrick' + Math.round(w) + 'x' + Math.round(h)), 0, 1, w > 60 ? 2 : 1);
        boxB(group, w + 0.6, 2.6, 1.6, std(0x8f8578, 0.9, 0, { key: 'xCoping' }), 0, h - 2.6, 0.2);
      } else if (kind === 'window') {
        const mat = faceMat(plaster('#6f8a86', 'sage'), 'xSage');
        const ow = w * 0.62, oh = h * 0.42, y0 = h * 0.34;
        [[w, y0, 0, 0], [w, h - y0 - oh, 0, y0 + oh], [(w - ow) / 2, oh, -(w + ow) / 4, y0], [(w - ow) / 2, oh, (w + ow) / 4, y0]].forEach(([pw, ph, x, y]) => {
          boxB(group, pw, ph, 0.6, edge(), x, y, -0.35);
          sheet(group, pw, ph, mat, x, y, 0);
        });
        backing(group, w, h, z + d / 2, 2, w / 2 - 4.5);
        // glass, frame, glazing bars, sill and shutters
        const glass = std(0x9fc6dd, 0.05, 0.3, { key: 'xPane', transparent: true, opacity: 0.45 });
        boxB(group, ow, oh, 0.15, glass, 0, y0, -0.2);
        [-1, 1].forEach((sx) => boxB(group, 1.8, oh + 3.6, 1.4, TRIM(), (sx * (ow + 1.8)) / 2, y0 - 1.8, 0.3));
        boxB(group, ow, 1.8, 1.4, TRIM(), 0, y0 + oh, 0.3);
        boxB(group, ow + 7, 1.8, 3.2, TRIM(), 0, y0 - 1.8, 1);
        boxB(group, 0.9, oh, 0.7, TRIM(), 0, y0, 0);
        [1, 2].forEach((k) => boxB(group, ow, 0.9, 0.7, TRIM(), 0, y0 + (oh * k) / 3, 0));
        const shutter = std(0x33524a, 0.6, 0, { key: 'xShutter' });
        const sw = (w - ow) / 2 - 2.4;
        [-1, 1].forEach((sx) => {
          const x = sx * (ow / 2 + 2.2 + sw / 2);
          boxB(group, sw, oh, 0.5, shutter, x, y0, 0.3);
          for (let y = y0 + 3; y < y0 + oh - 3; y += 2.2) boxB(group, sw - 2, 0.9, 0.5, shutter, x, y, 0.75).rotation.x = 0.5;
        });
        // a window box of flowers
        boxB(group, ow, 3.4, 4, timber(), 0, y0 - 5.4, 2);
        const r = rng(109);
        for (let i = 0; i < 46; i++) sphere(group, 0.7 + r() * 0.7, std([0x3f7a2c, 0x4f8a34, 0xd9303c, 0xf4b41c, 0xf6f2ea][(r() * r() * 5) | 0], 0.7, 0, { key: 'xBloom' + (i % 5) }), (r() - 0.5) * (ow - 2), y0 - 1.6 + r() * 1.6, 1.6 + r() * 1.6, 8);
      } else if (kind === 'door') {
        const mat = faceMat(plaster('#b9a488', 'sand'), 'xSand2');
        const dw = Math.min(34, w - 10), dh = Math.min(h - 12, 82);
        [[(w - dw) / 2, dh, -(w + dw) / 4, 0], [(w - dw) / 2, dh, (w + dw) / 4, 0], [w, h - dh, 0, dh]].forEach(([pw, ph, x, y]) => {
          boxB(group, pw, ph, 0.6, edge(), x, y, -0.35);
          sheet(group, pw, ph, mat, x, y, 0);
        });
        backing(group, w, h, z + d / 2);
        const paint = std(0x7a1f22, 0.34, 0, { key: 'xDoor' });
        boxB(group, dw - 1, dh - 0.5, 1.4, paint, 0, 0, 0);
        // raised panels
        [[0.07, 0.34], [0.46, 0.26], [0.76, 0.17]].forEach(([y, ph]) => [-1, 1].forEach((sx) => {
          rbox(group, dw * 0.34, dh * ph, 0.9, 0.4, paint, sx * dw * 0.22, dh * (y + ph / 2), 0.9);
        }));
        [-1, 1].forEach((sx) => boxB(group, 2.6, dh + 2.6, 2, TRIM(), (sx * (dw + 1.6)) / 2, 0, 0.3));
        boxB(group, dw + 6.8, 2.8, 2.2, TRIM(), 0, dh, 0.3);
        sphere(group, 1.25, brass(), dw * 0.34, dh * 0.45, 1.9, 24);
        torus(group, 2, 0.45, brass(), 0, dh * 0.7, 1.6, 0);
        boxB(group, dw * 0.4, 2.4, 0.4, brass(), 0, dh * 0.4, 0.85);
      } else {
        plainFlat(group, w, h, z + d / 2, faceMat(scene(), 'xScene'), 0.25, 0.75);
      }
    },
  });

  /* ---------------------------------------------------------- angled decks */

  // a wedge-shaped deck: high at the back, low at the front
  S.define('xrake', {
    build(g, o, w, h, d) {
      const lip = Math.min(2, h * 0.15);
      const x0 = -w / 2, x1 = w / 2, zb = -d / 2, zf = d / 2;
      const quad = (mat, a, b, c, e, uw, uh) => {
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...e], 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, uw, 0, uw, uh, 0, uh], 2));
        geo.setIndex([0, 1, 2, 0, 2, 3]);
        geo.computeVertexNormals();
        return add(g, geo, mat);
      };
      const top = std(0xffffff, 0.95, 0, { key: 'xRakeTop', map: canvasTex('xRakeT', 256, 256, (c, cw, ch) => {
        const r = rng(111);
        c.fillStyle = '#2b2b2e';
        c.fillRect(0, 0, cw, ch);
        speckle(c, cw, ch, 9000, r, 0.5, 0.14);
      }, [1, 1]) });
      const side = std(0x17171a, 0.75, 0, { key: 'xRakeSide' });
      quad(top, [x0, lip, zf], [x1, lip, zf], [x1, h, zb], [x0, h, zb], w / 24, d / 24);
      quad(side, [x0, 0, zf], [x1, 0, zf], [x1, lip, zf], [x0, lip, zf], 1, 1);
      quad(side, [x1, 0, zb], [x0, 0, zb], [x0, h, zb], [x1, h, zb], 1, 1);
      quad(side, [x1, 0, zf], [x1, 0, zb], [x1, h, zb], [x1, lip, zf], 1, 1);
      quad(side, [x0, 0, zb], [x0, 0, zf], [x0, lip, zf], [x0, h, zb], 1, 1);
      // aluminium edges, a white line along the front and a ridge to stop feet sliding
      const rail = (a, b) => rod(g, a, b, 0.45, alu(), 8);
      rail([x0, lip, zf - 0.4], [x1, lip, zf - 0.4]);
      rail([x0, h, zb + 0.4], [x1, h, zb + 0.4]);
      [x0 + 0.4, x1 - 0.4].forEach((x) => { rail([x, lip, zf], [x, h, zb]); rail([x, 0.4, zf], [x, 0.4, zb]); rail([x, 0, zb + 0.4], [x, h, zb + 0.4]); });
      const tape = std(0xf2f2ee, 0.6, 0, { key: 'xRakeTape' });
      rod(g, [x0 + 1.5, lip + ((h - lip) * 2) / d + 0.1, zf - 2], [x1 - 1.5, lip + ((h - lip) * 2) / d + 0.1, zf - 2], 0.4, tape, 6);
      if (w > 60) rail([0, lip + 0.05, zf], [0, h + 0.05, zb]);
    },
  });

  /* ------------------------------------------------------------ stonework */

  // one dressed stone: a chipped box, optionally bent round an arch
  function block(m, sx, sy, sz, seed, place, tint = 0xb8ac98) {
    const geo = new T.BoxGeometry(sx, sy, sz, 7, 7, 5);
    const p = geo.attributes.position;
    const v = V(), c0 = col(tint);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      // soften the arrises and knock the faces about
      const ex = Math.abs(v.x) / (sx / 2), ey = Math.abs(v.y) / (sy / 2), ez = Math.abs(v.z) / (sz / 2);
      const onEdge = (ex > 0.98) + (ey > 0.98) + (ez > 0.98) >= 2;
      const n = fbm(v.x * 0.35 + seed, v.y * 0.35, v.z * 0.35) - 0.5;
      const k = 1 + n * 0.09 - (onEdge ? 0.07 : 0);
      v.set(v.x * k, v.y * k, v.z * (1 + n * 0.14 - (onEdge ? 0.07 : 0)));
      place(v);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const nor = geo.attributes.normal;
    const base = [];
    const q = V(), nn = V();
    const shadeK = 0.82 + noise3(seed * 7.3, 1, 1) * 0.3;
    for (let i = 0; i < p.count; i++) {
      q.fromBufferAttribute(p, i);
      nn.fromBufferAttribute(nor, i);
      const a = fbm(q.x * 0.12, q.y * 0.12 + seed, q.z * 0.12);
      const c = c0.clone().multiplyScalar(shadeK * (0.72 + a * 0.6));
      const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
      const uv = ax > ay && ax > az ? [q.z, q.y] : ay > az ? [q.x, q.z] : [q.x, q.y];
      base.push(m.vert(q, nn, uv[0] / 22, uv[1] / 22, c));
    }
    const I = geo.index.array;
    for (let i = 0; i < I.length; i += 3) m.tri(base[I[i]], base[I[i + 1]], base[I[i + 2]]);
    geo.dispose();
  }

  S.define('xarch', {
    build(g, o, w, h, d) {
      const m = Builder();
      const pw = w * 0.17, outer = w / 2, inner = outer - pw, spring = h - outer;
      const dp = d * 0.72;
      const courses = Math.max(3, Math.round(spring / 12));
      const ch = spring / courses;
      [-1, 1].forEach((sx) => {
        for (let i = 0; i < courses; i++) {
          block(m, pw - 0.3 + (i % 2) * 0.7, ch - 0.35, dp, i * 3 + sx + 4, (v) => { v.x += sx * (outer - pw / 2 - 0.4); v.y += ch * (i + 0.5); });
        }
        // plinth and impost
        block(m, pw + 1.6, 5, d * 0.92, 31 + sx, (v) => { v.x += sx * (outer - pw / 2 - 0.8); v.y += 2.5; });
        block(m, pw + 1.4, 3.4, d * 0.86, 41 + sx, (v) => { v.x += sx * (outer - pw / 2 - 0.7); v.y += spring; });
      });
      const n = 11;
      for (let i = 0; i < n; i++) {
        const key = i === (n - 1) / 2;
        const a0 = PI - (i / n) * PI, a1 = PI - ((i + 1) / n) * PI;
        const rOut = key ? outer : outer - 1.4;
        const thick = rOut - inner;
        block(m, 1, thick, key ? d * 0.9 : dp, 50 + i, (v) => {
          // x in -0.5..0.5 runs round the arch, y out from the middle of the ring
          const a = (a0 + a1) / 2 - v.x * (a0 - a1) * 0.965;
          const rr = inner + thick / 2 + v.y;
          v.x = Math.cos(a) * rr;
          v.y = spring + 1.7 + Math.sin(a) * rr * ((h - spring - 1.7) / outer);
        });
      }
      m.mesh(g, stone());
    },
  });

  const marble = () => canvasTex('xMarbleT', 512, 512, (c, w, h) => {
    const r = rng(113);
    c.fillStyle = '#e9e4da';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      let x = r() * w, y = r() * h;
      c.strokeStyle = `rgba(${90 + r() * 50},${86 + r() * 40},${84 + r() * 40},${0.1 + r() * 0.3})`;
      c.lineWidth = 0.6 + r() * 2.4;
      c.beginPath();
      c.moveTo(x, y);
      for (let s = 0; s < 18; s++) c.lineTo((x += (r() - 0.35) * 26), (y += (r() - 0.5) * 30));
      c.stroke();
    }
    speckle(c, w, h, 5000, r, 0.1, 0.2);
  }, [1, 1]);
  const marbleMat = () => std(0xffffff, 0.45, 0, { key: 'xMarble', map: marble() });
  // a fluted shaft between two heights; `top(a)` gives the height at angle a
  function shaft(g, r0, r1, y0, top, mat) {
    const A = 160, H = 24, pos = [], uv = [], idx = [];
    for (let j = 0; j <= H; j++)
      for (let i = 0; i <= A; i++) {
        const a = (i / A) * TAU, t = j / H;
        const yTop = top(a);
        const y = y0 + (yTop - y0) * t;
        const flute = Math.sin(PI * ((i % 8) / 8));
        const rr = (r0 + (r1 - r0) * t + Math.sin(PI * t) * r0 * 0.04) * (1 - flute * 0.09);
        pos.push(Math.cos(a) * rr, y, -Math.sin(a) * rr);
        uv.push((i / A) * 2, y / 50);
      }
    for (let j = 0; j < H; j++)
      for (let i = 0; i < A; i++) {
        const q = j * (A + 1) + i;
        idx.push(q, q + 1, q + A + 2, q, q + A + 2, q + A + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return add(g, geo, mat);
  }

  S.define('xcolumn', {
    build(g, o, w, h, d) {
      const mat = marbleMat();
      const R = Math.min(w, d) / 2 - 0.5;
      const r0 = o.broken ? Math.min(R * 0.55, h * 0.24) : R * 0.72;
      const at = o.broken ? -w * 0.2 : 0;
      const column = new T.Group();
      column.position.x = at;
      g.add(column);
      const side = r0 * 2.6;
      rbox(column, side, 3, side, 0.4, mat, 0, 1.5, 0);
      lathe(column, [[r0 * 1.24, 3], [r0 * 1.3, 4.2], [r0 * 1.14, 5.4], [r0 * 1.04, 5.6], [r0 * 1.16, 6.8], [r0 * 1.02, 7.6], [r0, 8]], mat, 0, 0, 0, 48);
      if (o.broken) {
        const top = (a) => h * 0.82 + Math.sin(a * 2 + 1) * h * 0.11 + (noise3(Math.cos(a) * 5, Math.sin(a) * 5, 2) - 0.5) * h * 0.14;
        shaft(column, r0, r0 * 0.95, 8, top, mat);
        // the broken top
        const pos = [0, h * 0.74, 0], idx = [], uv = [0.5, 0.5];
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * TAU;
          pos.push(Math.cos(a) * r0 * 0.93, top(a), -Math.sin(a) * r0 * 0.93);
          uv.push(0.5 + Math.cos(a) / 2, 0.5 + Math.sin(a) / 2);
          if (i) idx.push(0, i, i + 1);
        }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        add(column, geo, mat);
        // a fallen drum of the shaft and some rubble
        const drum = new T.Group();
        const len = r0 * 2.2;
        drum.position.set(w / 2 - len / 2 - 1.5, r0 * 0.92, d * 0.12);
        drum.rotation.y = 0.5;
        g.add(drum);
        const lie = new T.Group();
        lie.rotation.z = -PI / 2;
        drum.add(lie);
        const s = shaft(lie, r0 * 0.96, r0 * 0.94, -len / 2, () => len / 2, mat);
        s.castShadow = true;
        [-1, 1].forEach((k) => add(lie, new T.CircleGeometry(r0 * 0.92, 40), mat, 0, (k * len) / 2, 0).rotation.x = (-k * PI) / 2);
        const m = Builder(), r = rng(115);
        for (let i = 0; i < 16; i++) {
          const s2 = 1 + r() * 3;
          rock(m, r, { at: V(clamp(at + (r() - 0.3) * w * 0.7, -w / 2 + 3, w / 2 - 3), -0.1, clamp((r() - 0.5) * d, -d / 2 + 2, d / 2 - 2)), size: V(s2, s2 * 0.6, s2 * 0.8), moss: 0, level: 2, breaks: 6, tint: 0xcfc8ba });
        }
        m.mesh(g, stone());
        return;
      }
      const top = h - 8;
      shaft(column, r0, r0 * 0.84, 8, () => top, mat);
      lathe(column, [[r0 * 0.86, top], [r0 * 0.95, top + 0.6], [r0 * 0.88, top + 1.4], [r0 * 1.02, top + 2.4], [r0 * 1.26, top + 4.6], [r0 * 1.3, top + 5]], mat, 0, 0, 0, 48);
      rbox(column, side, 3, side, 0.4, mat, 0, h - 1.5, 0);
    },
  });

  /* ------------------------------------------------------ street furniture */

  S.define('xlamppost', {
    build(g, o, w, h, d) {
      const m = iron(), R = Math.min(w, d) / 2;
      lathe(g, [[0.001, 0], [R * 0.82, 0], [R * 0.82, 2], [R * 0.55, 3.4], [R * 0.48, 9], [R * 0.56, 10.4], [R * 0.3, 12], [R * 0.24, 20], [R * 0.3, 21], [R * 0.19, 22]], m, 0, 0, 0, 16);
      const top = h - 22;
      lathe(g, [[R * 0.19, 22], [R * 0.11, top - 2], [R * 0.17, top - 1], [R * 0.1, top], [R * 0.3, top + 2], [R * 0.34, top + 3]], m, 0, 0, 0, 20);
      [h * 0.45, h * 0.62].forEach((y) => torus(g, R * 0.19, R * 0.06, m, 0, y, 0));
      // the ladder bar
      rod(g, [-R * 0.95, top - 6, 0], [R * 0.95, top - 6, 0], R * 0.055, m);
      [-1, 1].forEach((sx) => {
        sphere(g, R * 0.1, m, sx * R * 0.95, top - 6, 0, 12);
        tube(g, [[sx * R * 0.12, top - 13, 0], [sx * R * 0.55, top - 10, 0], [sx * R * 0.5, top - 6.5, 0]], R * 0.035, m, 16, 8);
      });
      // the lantern: four glazed sides, wider at the top
      const y0 = top + 3, y1 = h - 7;
      const b = R * 0.36, t = R * 0.62;
      const glass = std(0xfff0c8, 0.08, 0, { key: 'xLanternGlass', transparent: true, opacity: 0.5, emissive: 0xffc870, emissiveIntensity: 0.55 });
      const pane = add(g, new T.CylinderGeometry(t * 1.3, b * 1.3, y1 - y0, 4, 1, true), glass, 0, (y0 + y1) / 2, 0);
      pane.rotation.y = PI / 4;
      pane.castShadow = false;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => rod(g, [x * b * 0.92, y0, z * b * 0.92], [x * t * 0.92, y1, z * t * 0.92], R * 0.045, m, 8));
      boxB(g, b * 2.1, 1, b * 2.1, m, 0, y0 - 0.6, 0);
      boxB(g, t * 2.1, 0.8, t * 2.1, m, 0, y1, 0);
      const roof = add(g, new T.ConeGeometry(t * 1.45, 4.6, 4), m, 0, y1 + 3, 0);
      roof.rotation.y = PI / 4;
      sphere(g, R * 0.12, m, 0, y1 + 5.6, 0, 16);
      cyl(g, R * 0.03, R * 0.07, 1.6, m, 0, y1 + 5.8, 0, 8);
      cyl(g, 0.7, 0.7, 4, std(0xf4ecd8, 0.7, 0, { key: 'xWax' }), 0, y0 + 0.4, 0, 12);
      sphere(g, 1.3, flameGlow(), 0, y0 + 5.6, 0, 16).scale.y = 1.5;
    },
  });

  S.define('xbench', {
    build(g, o, w, h, d) {
      const m = iron(), wood = timber();
      const seat = h * 0.5;
      const x = w / 2 - 1.6;
      [-x, x].forEach((sx) => {
        tube(g, [[sx, 0.5, d / 2 - 1.5], [sx, seat * 0.55, d / 2 - 3.5], [sx, seat - 0.6, d / 2 - 2]], 0.8, m);
        tube(g, [[sx, 0.5, -d / 2 + 2], [sx, seat * 0.6, -d / 2 + 6], [sx, seat, -d / 2 + 6.5], [sx, (seat + h) / 2, -d / 2 + 3], [sx, h - 0.8, -d / 2 + 1.2]], 0.8, m);
        tube(g, [[sx, seat - 0.6, d / 2 - 2], [sx, seat - 0.4, 0], [sx, seat - 0.6, -d / 2 + 6]], 0.75, m);
        // the curled arm
        tube(g, [[sx, seat, d / 2 - 3], [sx, seat + 5, d / 2 - 1.8], [sx, seat + 8.2, d / 2 - 4], [sx, seat + 7.8, 0], [sx, seat + 8, -d / 2 + 4.6]], 0.7, m);
        tube(g, [[sx, seat * 0.5, d / 2 - 3.6], [sx, seat * 0.28, 0], [sx, seat * 0.55, -d / 2 + 5.6]], 0.4, m, 24, 8);
      });
      // slats
      for (let i = 0; i < 5; i++) rbox(g, w - 1, 1.1, 2.9, 0.4, wood, 0, seat + 0.4 - Math.abs(i - 2) * 0.08, -d / 2 + 8.4 + i * 3.5);
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        const s = rbox(g, w - 1, 2.8, 1.1, 0.4, wood, 0, seat + 4.4 + t * (h - seat - 6.4), -d / 2 + 6 - t * 3.8);
        s.rotation.x = -0.22;
      }
    },
  });

  S.define('xfence', {
    build(g, o, w, h, d) {
      if (o.kind === 'iron') {
        const m = iron();
        [4, h - 7].forEach((y) => boxB(g, w, 1, 0.7, m, 0, y, 0));
        const n = Math.max(4, Math.round(w / 5));
        for (let i = 0; i <= n; i++) {
          const x = -w / 2 + 1 + ((w - 2) * i) / n;
          const post = i === 0 || i === n || i === Math.round(n / 2);
          const r = post ? 0.85 : 0.42;
          cyl(g, r, r, h - 4, m, x, 0, 0, 10);
          if (post) sphere(g, 1.35, m, x, h - 3, 0, 16);
          else add(g, new T.ConeGeometry(1, 4, 8), m, x, h - 2, 0).scale.z = 0.55;
          if (post) boxB(g, 1.6, 0.6, d - 1, m, x, 0, 0);
        }
        return;
      }
      const paint = std(0xffffff, 0.7, 0, { key: 'xPicket', map: canvasTex('xPicketT', 128, 256, (c, cw, ch) => {
        const r = rng(117);
        c.fillStyle = '#efece2';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 60; i++) {
          c.strokeStyle = `rgba(120,108,88,${r() * 0.16})`;
          c.lineWidth = 1 + r() * 2;
          const x = r() * cw;
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x + r() * 6 - 3, ch);
          c.stroke();
        }
        speckle(c, cw, ch, 900, r, 0.14, 0.1);
      }) });
      const n = Math.max(4, Math.floor(w / 6));
      const step = w / n, pw = step * 0.62;
      const r = rng(119);
      for (let i = 0; i < n; i++) {
        const s = new T.Shape();
        const hh = h - 0.3 - r() * 0.9;
        s.moveTo(-pw / 2, 0.8);
        s.lineTo(pw / 2, 0.8);
        s.lineTo(pw / 2, hh - pw * 0.55);
        s.lineTo(0, hh);
        s.lineTo(-pw / 2, hh - pw * 0.55);
        const p = add(g, new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 1 }), paint, -w / 2 + step * (i + 0.5), 0, 0.6);
        p.rotation.z = (r() - 0.5) * 0.02;
      }
      [h * 0.24, h * 0.7].forEach((y) => boxB(g, w, 2.6, 1.2, paint, 0, y, -0.4));
      [-1, 1].forEach((sx) => {
        boxB(g, 2.6, h * 0.92, 2.6, paint, sx * (w / 2 - 1.3), 0, -1.6);
        // feet so it stands on a stage
        boxB(g, 2.4, 1.2, d - 0.5, paint, sx * (w / 2 - 6), 0, 0);
        rod(g, [sx * (w / 2 - 6), 1, -d / 2 + 1], [sx * (w / 2 - 6), h * 0.45, -0.8], 0.6, paint, 6);
      });
    },
  });

  /* ------------------------------------------------- barrels, crates, cases */

  const staves = () => canvasTex('xStaveT', 512, 256, (c, w, h) => {
    const r = rng(121);
    const n = 20;
    for (let i = 0; i < n; i++) {
      c.fillStyle = ['#8a5528', '#9a6230', '#7a4a22', '#a06a36', '#85522a'][(r() * 5) | 0];
      c.fillRect((i * w) / n, 0, w / n + 1, h);
      for (let k = 0; k < 14; k++) {
        c.strokeStyle = r() < 0.5 ? 'rgba(40,20,8,0.45)' : 'rgba(240,200,150,0.22)';
        c.lineWidth = 1 + r() * 1.6;
        const x = (i * w) / n + r() * (w / n);
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + r() * 6 - 3, h * 0.3, x + r() * 6 - 3, h * 0.7, x, h);
        c.stroke();
      }
      c.fillStyle = 'rgba(24,12,4,0.85)';
      c.fillRect((i * w) / n, 0, 2.4, h);
    }
    speckle(c, w, h, 3000, r, 0.25, 0.1);
  }, [1, 1]);
  const rust = () => canvasTex('xDrumT', 512, 256, (c, w, h) => {
    const r = rng(123);
    c.fillStyle = '#2f5f8a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const x = r() * w, y = r() < 0.6 ? (r() < 0.5 ? r() * 40 : h - r() * 40) : r() * h;
      c.fillStyle = `rgba(${110 + r() * 60},${50 + r() * 30},20,${0.25 + r() * 0.6})`;
      c.beginPath();
      c.ellipse(x, y, 2 + r() * 18, 1 + r() * 10, r() * PI, 0, TAU);
      c.fill();
      if (r() < 0.25) c.fillRect(x, y, 2, 10 + r() * 50);
    }
    speckle(c, w, h, 5000, r, 0.25, 0.18);
  }, [1, 1]);

  S.define('xbarrel', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2 - 0.3;
      if (o.kind === 'oil') {
        const m = std(0xffffff, 0.45, 0.45, { key: 'xOil', map: rust() });
        const r = R * 0.96;
        lathe(g, [[0.001, 0.4], [r, 0.4], [r, h * 0.31], [R, h * 0.33], [r, h * 0.35], [r, h * 0.65], [R, h * 0.67], [r, h * 0.69], [r, h - 0.4], [r * 0.93, h - 0.4], [r * 0.91, h - 1.2], [0.001, h - 1.2]], m, 0, 0, 0, 64);
        [0.5, h - 0.45].forEach((y) => torus(g, r, 0.42, std(0x244a6a, 0.45, 0.55, { key: 'xOilRim' }), 0, y, 0));
        cyl(g, 1.6, 1.6, 0.4, iron(), r * 0.55, h - 1.2, 0, 20);
        cyl(g, 0.8, 0.8, 0.35, iron(), -r * 0.6, h - 1.2, r * 0.2, 16);
        return;
      }
      const m = std(0xffffff, 0.62, 0, { key: 'xBarrelWood', map: staves(), bumpMap: staves(), bumpScale: 0.8 });
      const radius = (t) => R * (0.84 + 0.16 * Math.sin(PI * t));
      const pts = [[0.001, 0.8]];
      for (let i = 0; i <= 14; i++) pts.push([radius(i / 14), (i / 14) * h]);
      pts.push([radius(1) - 1, h], [radius(1) - 1.3, h - 1.6], [0.001, h - 1.6]);
      lathe(g, pts, m, 0, 0, 0, 56);
      [0.07, 0.24, 0.76, 0.93].forEach((t) => {
        const band = add(g, new T.CylinderGeometry(radius(t + 0.028) + 0.22, radius(t - 0.028) + 0.22, h * 0.056, 56, 1, true), std(0x3a3630, 0.45, 0.75, { key: 'xHoop', side: T.DoubleSide }), 0, t * h, 0);
        band.castShadow = false;
      });
      const lid = add(g, new T.CircleGeometry(radius(1) - 1.35, 48), std(0xffffff, 0.7, 0, { key: 'xLid', map: window.SP.natureKit.planks() }), 0, h - 1.55, 0);
      lid.rotation.x = -PI / 2;
    },
  });

  // one slatted packing crate, cw × ch × cd, standing on its base at (0, 0, 0)
  function crate(g, cw, ch, cd) {
    const wood = timber(), pale = batten();
    boxB(g, cw - 1.2, ch - 1.2, cd - 1.2, wood, 0, 0.6, 0);
    const t = 2.2;
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => boxB(g, t, ch, t, pale, sx * (cw / 2 - t / 2), 0, sz * (cd / 2 - t / 2))));
    [0, ch - t].forEach((y) => {
      [-1, 1].forEach((sz) => boxB(g, cw, t, 0.9, pale, 0, y, sz * (cd / 2 - 0.45)));
      [-1, 1].forEach((sx) => boxB(g, 0.9, t, cd, pale, sx * (cw / 2 - 0.45), y, 0));
    });
    [-1, 1].forEach((sz) => {
      const a = Math.atan2(ch - 2 * t, cw - 2 * t);
      const brace = box(g, Math.hypot(cw - 2 * t, ch - 2 * t), t * 0.9, 0.8, pale, 0, ch / 2, sz * (cd / 2 - 0.45));
      brace.rotation.z = sz * a;
    });
    const nail = iron();
    [-1, 1].forEach((sx) => [1.1, ch - 1.1].forEach((y) => [-1, 1].forEach((sz) => sphere(g, 0.22, nail, sx * (cw / 2 - 1.1), y, (sz * cd) / 2, 8))));
  }

  S.define('xcrates', {
    build(g, o, w, h, d) {
      const big = w * 0.54, bh = h * 0.56;
      const a = new T.Group();
      a.position.set(-w / 2 + big / 2 + 0.5, 0, 0);
      a.rotation.y = 0.04;
      g.add(a);
      crate(a, big, bh, d * 0.92);
      const b = new T.Group();
      b.position.set(w / 2 - w * 0.2 - 0.8, 0, d * 0.06);
      b.rotation.y = -0.1;
      g.add(b);
      crate(b, w * 0.38, bh * 0.82, d * 0.72);
      const c = new T.Group();
      c.position.set(-w * 0.14, bh, -d * 0.04);
      c.rotation.y = 0.22;
      g.add(c);
      crate(c, w * 0.42, h - bh, d * 0.68);
    },
  });

  S.define('xchest', {
    build(g, o, w, h, d) {
      const wood = timber(), m = std(0x6a5a3a, 0.38, 0.8, { key: 'xStrap' });
      const bw = w - 2, bd = d * 0.64, bh = h * 0.5;
      const z = d * 0.12;
      const body = new T.Group();
      body.position.z = z;
      g.add(body);
      // hollow box
      boxB(body, bw, 1.4, bd, wood, 0, 0.8, 0);
      [-1, 1].forEach((sz) => boxB(body, bw, bh, 1.4, wood, 0, 0.8, sz * (bd / 2 - 0.7)));
      [-1, 1].forEach((sx) => boxB(body, 1.4, bh, bd - 2.8, wood, sx * (bw / 2 - 0.7), 0.8, 0));
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => boxB(body, 3, 1.4, 3, iron(), sx * (bw / 2 - 1.6), 0, sz * (bd / 2 - 1.6))));
      [-bw / 2 + 2.4, 0, bw / 2 - 2.4].forEach((x) => [-1, 1].forEach((sz) => boxB(body, 2.2, bh + 0.2, 0.3, m, x, 0.8, sz * (bd / 2 + 0.05))));
      boxB(body, bw + 0.5, 1.1, bd + 0.5, m, 0, bh - 0.4, 0).visible = false;
      [-1, 1].forEach((sz) => boxB(body, bw + 0.4, 1.2, 0.4, m, 0, bh - 0.4, sz * (bd / 2 + 0.05)));
      boxB(body, 4.4, 4.6, 0.5, brass(), 0, bh - 4.6, bd / 2 + 0.3);
      sphere(body, 0.6, iron(), 0, bh - 2.6, bd / 2 + 0.6, 12);
      // the lid, thrown open on its back hinge
      const lid = new T.Group();
      lid.position.set(0, bh + 0.8, -bd / 2);
      lid.rotation.x = -1.25;
      body.add(lid);
      const dome = new T.CylinderGeometry(bd / 2, bd / 2, bw, 32, 1, true, 0, PI);
      const shell = add(lid, dome, std(0xffffff, 0.7, 0, { key: 'xChestLid', map: window.SP.natureKit.planks(), side: T.DoubleSide }), 0, 0, bd / 2);
      shell.rotation.z = PI / 2;
      shell.scale.x = 0.55;
      [-1, 1].forEach((sx) => {
        const end = add(lid, new T.CircleGeometry(bd / 2, 32, 0, PI), std(0x5a3a1e, 0.75, 0, { key: 'xChestEnd', side: T.DoubleSide }), (sx * bw) / 2, 0, bd / 2);
        end.rotation.y = PI / 2;
        end.scale.y = 0.55;
      });
      [-bw / 2 + 2.4, 0, bw / 2 - 2.4].forEach((x) => {
        const strap = add(lid, new T.TorusGeometry(bd / 2, 0.5, 6, 32, PI), m, x, 0, bd / 2);
        strap.rotation.y = -PI / 2;
        strap.scale.y = 0.55;
      });
      // gold heaped inside and spilling out
      const gold = std(0xf2c544, 0.22, 1, { key: 'xCoin' });
      const coin = new T.CylinderGeometry(0.9, 0.9, 0.18, 14);
      const r = rng(127);
      const put = (x, y, cz, tip) => {
        const c = add(body, coin, gold, x, y, cz);
        c.rotation.set((r() - 0.5) * tip, r() * 3, (r() - 0.5) * tip);
      };
      for (let i = 0; i < 260; i++) {
        const x = (r() - 0.5) * (bw - 5), cz = (r() - 0.5) * (bd - 5);
        const heap = bh * 0.82 + 3 * (1 - (x * x) / ((bw * bw) / 4)) * (1 - (cz * cz) / ((bd * bd) / 4));
        put(x, heap - r() * 1.6, cz, 1.2);
      }
      for (let i = 0; i < 40; i++) put((r() - 0.5) * bw * 0.9, 0.1 + r() * 0.3, Math.min(d / 2 - z - 1, bd / 2 + 1 + r() * d * 0.16), 0.3);
      [[0xd8203a, -6], [0x1f8a4a, 5], [0x2a5ad8, 0.5]].forEach(([c, x], i) => add(body, new T.OctahedronGeometry(1.5), std(c, 0.08, 0.4, { key: 'xGem' + i }), x, bh * 0.82 + 3, (i - 1) * 2));
    },
  });

  /* ------------------------------------------------------- spooky and soft */

  const carve = (text) => canvasTex('xGraveT-' + text, 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 76px Georgia, "Times New Roman", serif';
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillText(text, w / 2 + 2, h * 0.34 + 2);
    c.fillStyle = 'rgba(24,22,20,0.85)';
    c.fillText(text, w / 2, h * 0.34);
    c.strokeStyle = 'rgba(30,28,24,0.6)';
    c.lineWidth = 5;
    [0.56, 0.66].forEach((y, i) => {
      c.beginPath();
      c.moveTo(w * (0.26 + i * 0.06), h * y);
      c.lineTo(w * (0.74 - i * 0.06), h * y);
      c.stroke();
    });
  });

  S.define('xgraves', {
    build(g, o, w, h, d) {
      const r = rng(129);
      const mat = std(0xffffff, 0.95, 0, { key: 'xTomb', map: canvasTex('xTombT', 256, 256, (c, cw, ch) => {
        const q = rng(131);
        c.fillStyle = '#9b9a94';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 260; i++) {
          c.fillStyle = q() < 0.35 ? `rgba(92,108,48,${q() * 0.4})` : q() < 0.6 ? `rgba(40,38,34,${q() * 0.25})` : `rgba(220,220,210,${q() * 0.25})`;
          c.beginPath();
          c.ellipse(q() * cw, q() * ch, 2 + q() * 18, 2 + q() * 9, q() * PI, 0, TAU);
          c.fill();
        }
        speckle(c, cw, ch, 3000, q, 0.3, 0.2);
      }, [1, 1]) });
      mat.map.repeat.set(1 / 24, 1 / 24);
      const stoneShape = (kind, sw, sh) => {
        const s = new T.Shape();
        if (kind === 'cross') {
          const a = sw * 0.17, y = sh * 0.68, arm = sw * 0.5, t = sh * 0.11;
          [[-a, 0], [a, 0], [a, y - t], [arm, y - t], [arm, y + t], [a, y + t], [a, sh], [-a, sh], [-a, y + t], [-arm, y + t], [-arm, y - t], [-a, y - t]].forEach(([x, yy], i) => (i ? s.lineTo(x, yy) : s.moveTo(x, yy)));
        } else if (kind === 'gothic') {
          s.moveTo(-sw / 2, 0);
          s.lineTo(sw / 2, 0);
          s.lineTo(sw / 2, sh * 0.62);
          s.quadraticCurveTo(sw / 2, sh * 0.86, 0, sh);
          s.quadraticCurveTo(-sw / 2, sh * 0.86, -sw / 2, sh * 0.62);
        } else {
          s.moveTo(-sw / 2, 0);
          s.lineTo(sw / 2, 0);
          s.lineTo(sw / 2, sh - sw / 2);
          s.absarc(0, sh - sw / 2, sw / 2, 0, PI, false);
        }
        return s;
      };
      [['round', -w * 0.33, d * 0.04, w * 0.22, h * 0.9, 'R.I.P.'], ['cross', 0, -d * 0.18, w * 0.22, h, ''], ['gothic', w * 0.32, d * 0.08, w * 0.24, h * 0.84, 'R.I.P.']].forEach(([kind, x, z, sw, sh, text]) => {
        const st = new T.Group();
        st.position.set(x, -0.6, z - d * 0.2);
        st.rotation.set((r() - 0.5) * 0.12, (r() - 0.5) * 0.25, (r() - 0.5) * 0.14);
        g.add(st);
        add(st, new T.ExtrudeGeometry(stoneShape(kind, sw, sh), { depth: 3.4, bevelEnabled: true, bevelSize: 0.45, bevelThickness: 0.45, bevelSegments: 2, curveSegments: 18 }), mat, 0, 0, -1.7);
        if (text) {
          const p = add(st, new T.PlaneGeometry(sw * 0.92, sw * 0.92), std(0xffffff, 0.9, 0, { key: 'xCarve', map: carve(text), transparent: true }), 0, sh * 0.58, 2.2);
          p.castShadow = false;
        }
        // a mound of earth in front
        const mound = add(g, new T.SphereGeometry(1, 28, 16, 0, TAU, 0, PI / 2), std(0xffffff, 1, 0, { key: 'xMound', map: canvasTex('xMoundT', 128, 128, (c, cw, ch) => {
          const q = rng(133);
          c.fillStyle = '#4a3524';
          c.fillRect(0, 0, cw, ch);
          speckle(c, cw, ch, 2400, q, 0.55, 0.2);
        }) }), x, -0.2, z - d * 0.2 + d * 0.3);
        mound.scale.set(sw * 0.56, 3.4, d * 0.26);
      });
    },
  });

  S.define('xlanterns', {
    build(g, o, w, h, d) {
      const m = std(0x2a2520, 0.45, 0.75, { key: 'xLanternFrame' });
      const glass = std(0xfff2d0, 0.06, 0, { key: 'xLanternGlass2', transparent: true, opacity: 0.28, emissive: 0xffb860, emissiveIntensity: 0.6 });
      const lantern = (x, z, s, H) => {
        const bh = H * 0.62;
        boxB(g, s, H * 0.07, s, m, x, 0, z);
        const pane = boxB(g, s * 0.82, bh, s * 0.82, glass, x, H * 0.07, z);
        pane.castShadow = false;
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => boxB(g, s * 0.07, bh, s * 0.07, m, x + sx * s * 0.42, H * 0.07, z + sz * s * 0.42)));
        boxB(g, s, H * 0.05, s, m, x, H * 0.07 + bh, z);
        const roof = add(g, new T.ConeGeometry(s * 0.68, H * 0.16, 4), m, x, H * 0.12 + bh + H * 0.08, z);
        roof.rotation.y = PI / 4;
        torus(g, s * 0.16, s * 0.035, m, x, H - s * 0.19, z, 0);
        cyl(g, s * 0.17, s * 0.17, bh * 0.42, std(0xf4ecd8, 0.7, 0, { key: 'xWax' }), x, H * 0.07, z, 20);
        sphere(g, s * 0.07, flameGlow(), x, H * 0.07 + bh * 0.42 + s * 0.13, z, 12).scale.y = 1.9;
      };
      lantern(-w * 0.22, -d * 0.1, w * 0.36, h);
      lantern(w * 0.2, -d * 0.16, w * 0.27, h * 0.72);
      lantern(w * 0.08, d * 0.24, w * 0.22, h * 0.52);
    },
  });

  S.define('xcandles', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2 - 0.3;
      const wax = std(0xf2e9d2, 0.55, 0, { key: 'xWax2', emissive: 0x2a1c08, emissiveIntensity: 0.6 });
      lathe(g, [[0.001, 0], [R * 0.96, 0], [R, 0.9], [R * 0.94, 0.9], [R * 0.9, 0.45], [0.001, 0.45]], brass(), 0, 0, 0, 56);
      const r = rng(135);
      [[0, -0.1, 0.19, 0.96], [-0.45, 0.05, 0.16, 0.7], [0.45, 0, 0.17, 0.78], [-0.18, 0.48, 0.14, 0.44], [0.24, 0.46, 0.15, 0.56], [0.2, -0.55, 0.13, 0.66], [-0.42, -0.45, 0.14, 0.52]].forEach(([x, z, rr, hh]) => {
        const rad = rr * R, H = (h - 4) * hh;
        lathe(g, [[rad, 0.45], [rad, H - 0.6], [rad * 0.96, H], [rad * 0.78, H - 0.15], [rad * 0.55, H - 0.7], [0.001, H - 0.8]], wax, x * R, 0, z * R, 28);
        for (let i = 0; i < 3; i++) {
          const a = r() * TAU, len = 1 + r() * H * 0.3;
          rod(g, [x * R + Math.cos(a) * rad, H - 0.6, z * R + Math.sin(a) * rad], [x * R + Math.cos(a) * rad, H - 0.6 - len, z * R + Math.sin(a) * rad], 0.22, wax, 6);
          sphere(g, 0.3, wax, x * R + Math.cos(a) * rad, H - 0.6 - len, z * R + Math.sin(a) * rad, 8);
        }
        cyl(g, 0.08, 0.08, 0.9, iron(), x * R, H - 0.8, z * R, 6);
        flames(g, x * R, H, z * R, 3.2, 3, r);
      });
    },
  });

  S.define('xsuitcases', {
    build(g, o, w, h, d) {
      const leather = (c, key) => std(0xffffff, 0.55, 0, { key: 'xCase' + key, map: canvasTex('xCaseT' + key, 256, 256, (cx, cw, ch) => {
        const q = rng(c & 255);
        cx.fillStyle = '#' + c.toString(16).padStart(6, '0');
        cx.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 300; i++) {
          cx.fillStyle = q() < 0.5 ? `rgba(0,0,0,${q() * 0.14})` : `rgba(255,220,180,${q() * 0.1})`;
          cx.beginPath();
          cx.ellipse(q() * cw, q() * ch, 2 + q() * 16, 2 + q() * 8, q() * PI, 0, TAU);
          cx.fill();
        }
        speckle(cx, cw, ch, 2500, q, 0.25, 0.1);
      }) });
      const trim = std(0x3a2414, 0.5, 0, { key: 'xCaseTrim' });
      const one = (cw, ch, cd, mat, y, turn, x) => {
        const s = new T.Group();
        s.position.set(x, y, 0);
        s.rotation.y = turn;
        g.add(s);
        rbox(s, cw, ch - 0.2, cd, 1.6, mat, 0, ch / 2, 0);
        boxB(s, cw + 0.15, 0.35, cd + 0.15, trim, 0, ch * 0.62, 0);
        [-cw * 0.26, cw * 0.26].forEach((sx) => {
          boxB(s, 1.6, ch, 0.3, trim, sx, 0, cd / 2);
          boxB(s, 1.6, 0.3, cd, trim, sx, ch - 0.25, 0);
          boxB(s, 2, 1.4, 0.4, brass(), sx, ch * 0.62 - 0.6, cd / 2 + 0.2);
        });
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => [0.9, ch - 0.9].forEach((yy) => sphere(s, 0.9, brass(), sx * (cw / 2 - 0.55), yy, sz * (cd / 2 - 0.55), 10))));
        return s;
      };
      const a = h * 0.34, b = h * 0.29, c = h * 0.23;
      one(w - 1.5, a, d - 1.5, leather(0x6a3a1c, 'a'), 0, 0.02, 0);
      one(w * 0.8, b, d * 0.84, leather(0x2f4a3a, 'b'), a, -0.1, -w * 0.04);
      const top = one(w * 0.62, c, d * 0.7, leather(0x8a6a44, 'c'), a + b, 0.14, w * 0.03);
      tube(top, [[-3.6, c, 0], [-2.8, c + 2.4, 0], [2.8, c + 2.4, 0], [3.6, c, 0]], 0.55, trim, 20, 8);
    },
  });

  S.define('xladder', {
    build(g, o, w, h, d) {
      const m = alu(), grip = std(0x1b1b1d, 0.8, 0, { key: 'xFoot2' });
      const top = h - 2.2, tw = w * 0.56, bw = w - 1.6;
      const front = d / 2 - 1.5, back = -d / 2 + 1.5;
      [-1, 1].forEach((sx) => {
        rod(g, [(sx * bw) / 2, 0.8, front], [(sx * tw) / 2, top, 2], 0.75, m, 10);
        rod(g, [(sx * bw) / 2, 0.8, back], [(sx * tw) / 2, top, -2], 0.65, m, 10);
        boxB(g, 2.4, 1.4, 3, grip, (sx * bw) / 2, 0, front);
        boxB(g, 2.2, 1.4, 2.6, grip, (sx * bw) / 2, 0, back);
        rod(g, [sx * (tw / 2 + (bw - tw) * 0.27), top * 0.45, front * 0.57], [sx * (tw / 2 + (bw - tw) * 0.27), top * 0.45, back * 0.57], 0.3, m, 8);
      });
      const steps = Math.max(4, Math.round(h / 13));
      for (let i = 1; i < steps; i++) {
        const t = i / steps, sw = bw + (tw - bw) * t;
        boxB(g, sw, 0.8, 3.6, m, 0, top * t - 0.4, front + (2 - front) * t - 0.4);
      }
      for (let i = 1; i < 4; i++) {
        const t = i / 4, sw = bw + (tw - bw) * t;
        boxB(g, sw, 0.7, 0.7, m, 0, top * t, back + (-2 - back) * t);
      }
      rbox(g, tw + 3, 2.2, 8, 0.6, std(0xc8202a, 0.45, 0, { key: 'xLadderTop' }), 0, top + 1.1, 0);
    },
  });

  S.define('xrope', {
    build(g, o, w, h, d) {
      const R = Math.min(d / 2 - 0.3, 6.5);
      const x = w / 2 - R;
      const m = brass();
      [-x, x].forEach((sx) => {
        lathe(g, [[0.001, 0], [R, 0], [R, 0.7], [R * 0.82, 1.4], [R * 0.3, 2.4], [1.15, 3.6], [1.0, 5]], m, sx, 0, 0, 40);
        cyl(g, 1, 1, h - 8, m, sx, 4, 0, 20);
        lathe(g, [[1, h - 4], [1.5, h - 3.6], [1.0, h - 3], [1.9, h - 1.8], [1.6, h - 0.6], [0.001, h]], m, sx, 0, 0, 32);
      });
      const velvet = std(0x8a0f1e, 0.85, 0, { key: 'xRope' });
      const y = h - 4.5;
      tube(g, [[-x + 1.6, y, 0], [-x * 0.55, y - h * 0.2, 0], [0, y - h * 0.27, 0], [x * 0.55, y - h * 0.2, 0], [x - 1.6, y, 0]], 1.25, velvet, 60, 14);
      [-1, 1].forEach((sx) => {
        cyl(g, 1.45, 1.45, 2.4, m, sx * (x - 1.9), y - 1.6, 0, 16);
        torus(g, 0.9, 0.22, m, sx * (x - 0.9), y + 0.9, 0, 0);
      });
    },
  });

  S.define('xthrone', {
    build(g, o, w, h, d) {
      const gold = std(0xd0a844, 0.3, 0.92, { key: 'xThroneGold' });
      const red = std(0x8a1024, 0.82, 0, { key: 'xThroneRed' });
      const seat = h * 0.31;
      const leg = (x, z, top) => {
        const s = (top - 0.001) / 10;
        lathe(g, [[0.001, 0], [1.5, 0], [2, s * 1.2], [1.1, s * 2.2], [1.3, s * 3], [1.8, s * 6], [1.2, s * 8], [1.9, s * 8.6], [1.9, top]], gold, x, 0, z, 20);
      };
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => leg(sx * (w / 2 - 2.4), sz * (d / 2 - 2.6), seat - 3)));
      rbox(g, w - 2, 4, d - 3, 0.8, gold, 0, seat - 2, 0);
      rbox(g, w - 7, 4, d - 8, 1.8, red, 0, seat + 1.6, 1.4);
      // the back: gilt frame, velvet panel and a crest
      const bz = -d / 2 + 3;
      const arch = (hw, y0, y1) => {
        const s = new T.Shape();
        s.moveTo(-hw, y0);
        s.lineTo(hw, y0);
        s.lineTo(hw, y1 - hw * 0.7);
        s.quadraticCurveTo(hw, y1 - hw * 0.1, hw * 0.45, y1 - hw * 0.2);
        s.quadraticCurveTo(hw * 0.25, y1 + hw * 0.14, 0, y1);
        s.quadraticCurveTo(-hw * 0.25, y1 + hw * 0.14, -hw * 0.45, y1 - hw * 0.2);
        s.quadraticCurveTo(-hw, y1 - hw * 0.1, -hw, y1 - hw * 0.7);
        return s;
      };
      const ext = (shape, depth, mat, z) => add(g, new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.7, bevelSegments: 3, curveSegments: 16 }), mat, 0, 0, z);
      ext(arch(w * 0.34, seat, h - 4), 2.4, gold, bz - 1.2);
      ext(arch(w * 0.25, seat + 5, h - 11), 1.6, red, bz + 0.8);
      for (let y = seat + 10; y < h - 18; y += 6) [-1, 0, 1].forEach((k) => sphere(g, 0.45, gold, k * w * 0.12, y + (k ? 0 : 3), bz + 3.2, 10));
      sphere(g, 2, gold, 0, h - 2.2, bz, 20);
      add(g, new T.OctahedronGeometry(1.3), std(0xd8203a, 0.08, 0.4, { key: 'xGem0' }), 0, h - 8, bz + 2.4);
      [-1, 1].forEach((sx) => {
        lathe(g, [[1.2, seat], [1.5, h * 0.7], [1.1, h * 0.72], [2, h * 0.75], [0.001, h * 0.79]], gold, sx * w * 0.36, 0, bz, 20);
        // arms
        const ax = sx * (w / 2 - 3);
        leg(ax, d / 2 - 2.6, seat - 3);
        cyl(g, 1.2, 1.5, 9, gold, ax, seat - 1, d / 2 - 4.6, 16);
        rbox(g, 3.6, 2.4, d - 7, 1, gold, ax, seat + 9, -0.5);
        rbox(g, 3, 1.2, d - 14, 0.5, red, ax, seat + 10.6, -2);
        sphere(g, 2.2, gold, ax, seat + 9.4, d / 2 - 3.6, 20);
      });
    },
  });

  /* ---------------------------------------------------------------- lights */

  S.define('xstar', {
    build(g, o, w, h, d) {
      const R = Math.min(w / 2 - 0.5, (h - 8) / 1.82);
      const cy = h - R;
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = PI / 2 + (i / 10) * TAU, k = i % 2 ? R * 0.45 : R;
        pts.push([Math.cos(a) * k, Math.sin(a) * k]);
      }
      const shape = (k) => {
        const s = new T.Shape();
        pts.forEach(([x, y], i) => (i ? s.lineTo(x * k, y * k) : s.moveTo(x * k, y * k)));
        return s;
      };
      const paint = std(0xc01f2a, 0.35, 0.35, { key: 'xStarPaint' });
      const can = shape(1);
      can.holes.push(new T.Path(shape(0.86).getPoints()));
      add(g, new T.ExtrudeGeometry(can, { depth: 4, bevelEnabled: false }), paint, 0, cy, -1);
      add(g, new T.ExtrudeGeometry(shape(0.87), { depth: 0.6, bevelEnabled: false }), std(0xf2ead6, 0.5, 0.2, { key: 'xStarFace' }), 0, cy, -1);
      // bulbs all the way round
      const bulb = std(0xfff4d8, 0.25, 0, { key: 'xStarBulb', emissive: 0xffc25a, emissiveIntensity: 1.5 });
      const ball = new T.IcosahedronGeometry(1, 2);
      const edges = pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
      edges.forEach(([[ax, ay], [bx, by]]) => {
        const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 4));
        for (let i = 0; i < n; i++) {
          const t = i / n, x = (ax + (bx - ax) * t) * 0.73, y = (ay + (by - ay) * t) * 0.73;
          add(g, ball, bulb, x, cy + y, 0.4).scale.setScalar(1.05);
        }
      });
      // post and base
      cyl(g, 1.1, 1.1, cy - R * 0.4, iron(), 0, 0, -2, 16);
      boxB(g, Math.min(w * 0.7, 26), 1.2, d - 1, iron(), 0, 0, 0);
      [-1, 1].forEach((sx) => rod(g, [sx * Math.min(w * 0.3, 11), 1, 0], [0, cy * 0.45, -2], 0.5, iron(), 8));
    },
  });

  S.define('xscaffold', {
    build(g, o, w, h, d) {
      const m = std(0xb9bec4, 0.35, 0.88, { key: 'xScaff' }), clamp2 = std(0x6b7076, 0.45, 0.8, { key: 'xClamp' });
      const x = w / 2 - 3.2, z = d / 2 - 3.2, deck = h - 40 > 30 ? h - 40 : h * 0.6;
      [-x, x].forEach((sx) => [-z, z].forEach((sz) => {
        cyl(g, 0.95, 0.95, h - 6.4, m, sx, 6, sz, 14);
        // castor with a brake
        const wheel = cyl(g, 3, 3, 1.8, std(0x202022, 0.7, 0, { key: 'xCastor' }), sx, 0, sz, 24);
        wheel.rotation.x = PI / 2;
        wheel.position.set(sx, 3, sz);
        boxB(g, 2.6, 2, 2.6, clamp2, sx, 5.2, sz);
        boxB(g, 2.2, 0.5, 1, std(0xd8202a, 0.5, 0, { key: 'xBrake' }), sx + 1.6, 5.6, sz);
      }));
      const ledge = (y) => {
        [-z, z].forEach((sz) => rod(g, [-x, y, sz], [x, y, sz], 0.8, m, 10));
        [-x, x].forEach((sx) => rod(g, [sx, y, -z], [sx, y, z], 0.8, m, 10));
        [-x, x].forEach((sx) => [-z, z].forEach((sz) => cyl(g, 1.35, 1.35, 2.2, clamp2, sx, y - 1.1, sz, 12)));
      };
      [10, (10 + deck) / 2, deck - 1.6, h - 1].forEach(ledge);
      [-z, z].forEach((sz) => {
        rod(g, [-x, 10, sz], [x, (10 + deck) / 2, sz], 0.55, m, 8);
        rod(g, [x, (10 + deck) / 2, sz], [-x, deck - 1.6, sz], 0.55, m, 8);
        rod(g, [-x, (deck + h - 1) / 2, sz], [x, (deck + h - 1) / 2, sz], 0.7, m, 8);
      });
      [-x, x].forEach((sx) => {
        for (let y = 20; y < deck - 4; y += 10) rod(g, [sx, y, -z], [sx, y, z], 0.6, m, 8);
        rod(g, [sx, (deck + h - 1) / 2, -z], [sx, (deck + h - 1) / 2, z], 0.7, m, 8);
      });
      // boards and toe boards
      const boards = Math.max(2, Math.floor((2 * z) / 9));
      for (let i = 0; i < boards; i++) boxB(g, 2 * x + 3, 1.5, (2 * z) / boards - 0.4, timber(), 0, deck - 0.8, -z + ((i + 0.5) * 2 * z) / boards);
      [-z, z].forEach((sz) => boxB(g, 2 * x, 5, 0.9, std(0xc8a020, 0.6, 0, { key: 'xToe' }), 0, deck + 0.7, sz * 0.93));
    },
  });
  ['xcolumn', 'xlamppost', 'xladder', 'xarch'].forEach((n) => { S.registry[n].frame = 'model'; });
})();
