/*
 * Flight cases and rack cases, after 5 Star Cases' drawings (the 12U and 24U
 * shock-mounted slam-door racks and the 1200 trunk): 9 mm ply in black (or
 * coloured) laminate, aluminium extrusion on every edge with ball corners and
 * rivets, recessed spring handles, white label dishes, foam shock mounts,
 * square-hole rails front and back, and 100 mm blue castors, two of them
 * braked. Rack units are the painted catalogue fronts, with a chassis of their
 * real depth and their back panel. Original geometry, no maker's marks.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const SP = () => window.SP;
  const T = window.THREE;
  const { mm, std, M, canvasTex, rng, add, box, cyl, rod, sphere, paintedFace, rrectShape } = S.util;
  const PI = Math.PI;
  const U = 1.75; // one rack unit, inches

  /* ----------------------------------------------------------- materials */

  const EXTR = () => std(0xd6d9de, 0.3, 0.85, { key: 'extr' });
  const LINE = () => std(0x8a8f97, 0.45, 0.8, { key: 'extrline' });
  const RIVET = () => std(0xe4e6ea, 0.22, 0.92, { key: 'rivet' });
  const ZINC = () => std(0xb4bac2, 0.36, 0.86, { key: 'zinc' });
  const POCKET = () => std(0x6a6e75, 0.55, 0.7, { key: 'pocket' });
  const PLYIN = () => std(0x141518, 0.86, 0, { key: 'plyin' });
  const BOARD = () => std(0x222327, 0.72, 0.05, { key: 'board' });
  const CHASSIS = () => std(0x3a3d44, 0.48, 0.55, { key: 'chassis' });
  const PLATE = () => std(0x17181b, 0.5, 0.4, { key: 'rkplate' });
  const FOAM = () => M('foam', () => new T.MeshStandardMaterial({
    map: canvasTex('foam', 128, 128, (g, w, h) => {
      g.fillStyle = '#2b2c30';
      g.fillRect(0, 0, w, h);
      const r = rng(17);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.35)';
        g.beginPath();
        g.arc(r() * w, r() * h, 0.6 + r() * 1.8, 0, PI * 2);
        g.fill();
      }
    }),
    roughness: 0.98,
  }));

  // the case laminate: a fine square weave pressed into the colour
  const TILE = 0.9; // inches of laminate in one texture tile
  // hexaboard, diamond board and stucco aluminium, tiling every ~1.5 inches
  function finish(tex, hex) {
    return M('lam|' + tex, () => new T.MeshStandardMaterial({
      map: tex === 'hex' ? canvasTex('lam|hex', 128, 111, (g, w, h) => {
        g.fillStyle = '#0b0c0e';
        g.fillRect(0, 0, w, h);
        for (let row = -1; row <= 4; row++) {
          for (let col = -1; col <= 4; col++) {
            const x = col * 32 + (row & 1 ? 16 : 0), y = row * 27.75 + 13.9;
            const path = (r, dy) => {
              g.beginPath();
              for (let k = 0; k < 6; k++) { const a = (k * PI) / 3 - PI / 2; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + dy + Math.sin(a) * r); }
              g.closePath();
            };
            path(16.2, 0); g.fillStyle = '#585b62'; g.fill();
            path(13, 1.4); g.fillStyle = '#393b41'; g.fill();
          }
        }
      }, [0.6, 0.69]) : tex === 'diamond' ? canvasTex('lam|diamond', 64, 128, (g, w, h) => {
        g.fillStyle = hex;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(190,194,202,0.36)';
        g.lineWidth = 4;
        g.beginPath();
        [-w, 0, w].forEach((dx) => { g.moveTo(dx, 0); g.lineTo(dx + w, h); g.moveTo(dx + w, 0); g.lineTo(dx, h); });
        g.stroke();
      }, [0.75, 0.38]) : canvasTex('lam|stucco', 128, 128, (g, w, h) => {
        g.fillStyle = hex;
        g.fillRect(0, 0, w, h);
        const r = rng(23);
        for (let i = 0; i < 520; i++) {
          g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.18)';
          g.beginPath();
          g.ellipse(r() * w, r() * h, 1.5 + r() * 3.2, 1 + r() * 2, r() * PI, 0, PI * 2);
          g.fill();
        }
      }, [0.3, 0.3]),
      roughness: tex === 'stucco' ? 0.4 : 0.5,
      metalness: tex === 'stucco' ? 0.6 : 0.12,
    }));
  }
  function laminate(colour) {
    const hex = SP().rackCase ? SP().rackCase.colourOf(colour) : '#1b1c1f';
    const tex = SP().rackCase ? SP().rackCase.texOf(colour) : '';
    if (tex) return finish(tex, hex);
    return M('lam|' + hex, () => new T.MeshStandardMaterial({
      map: canvasTex('lam|' + hex, 64, 64, (g) => {
        g.fillStyle = hex;
        g.fillRect(0, 0, 64, 64);
        for (let y = 0; y < 64; y += 8) {
          for (let x = 0; x < 64; x += 8) {
            g.fillStyle = 'rgba(255,255,255,0.08)';
            g.fillRect(x + 1, y + 1, 5, 5);
            g.fillStyle = 'rgba(0,0,0,0.3)';
            g.fillRect(x + 6, y, 2, 8);
            g.fillRect(x, y + 6, 8, 2);
          }
        }
      }, [1, 1]),
      roughness: 0.56,
      metalness: 0.06,
    }));
  }
  // a board whose laminate grain is the same size on every face
  function lamBox(g, w, h, d, mats, x, y, z) {
    const geo = new T.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const face = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) {
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        uv.setXY(i, (uv.getX(i) * face[f][0]) / TILE, (uv.getY(i) * face[f][1]) / TILE);
      }
    }
    return add(g, geo, mats, x, y, z);
  }

  /* ------------------------------------------------------------ hardware */

  // all the rivets of a case in one mesh
  function rivets(g, pts, r = 0.11) {
    if (!pts.length) return;
    const one = new T.SphereGeometry(r, 8, 6);
    const P = one.attributes.position, N = one.attributes.normal, I = one.index.array, n = P.count;
    const pos = new Float32Array(pts.length * n * 3), nor = new Float32Array(pts.length * n * 3), uv = new Float32Array(pts.length * n * 2);
    const index = [];
    pts.forEach(([x, y, z], k) => {
      for (let i = 0; i < n; i++) {
        const j = (k * n + i) * 3;
        pos[j] = P.getX(i) + x; pos[j + 1] = P.getY(i) + y; pos[j + 2] = P.getZ(i) + z;
        nor[j] = N.getX(i); nor[j + 1] = N.getY(i); nor[j + 2] = N.getZ(i);
      }
      for (let i = 0; i < I.length; i++) index.push(I[i] + k * n);
    });
    one.dispose();
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.setIndex(index);
    add(g, geo, RIVET());
  }

  // extrusion along one edge: the axis it runs on, its middle, and which way
  // the two faces it joins look (on the other two axes)
  function edge(g, axis, len, c, s1, s2, F) {
    const t = 0.1, e = F / 2 - 0.05, [x, y, z] = c;
    if (axis === 'x') {
      box(g, len, t, F, EXTR(), x, y + s1 * 0.02, z - s2 * e);
      box(g, len, F, t, EXTR(), x, y - s1 * e, z + s2 * 0.02);
      box(g, len, 0.07, 0.04, LINE(), x, y - s1 * F * 0.62, z + s2 * 0.075);
      box(g, len, 0.04, 0.07, LINE(), x, y + s1 * 0.075, z - s2 * F * 0.62);
      rod(g, [x - len / 2, y - s1 * 0.06, z - s2 * 0.06], [x + len / 2, y - s1 * 0.06, z - s2 * 0.06], 0.12, EXTR(), 10);
    } else if (axis === 'y') {
      box(g, t, len, F, EXTR(), x + s1 * 0.02, y, z - s2 * e);
      box(g, F, len, t, EXTR(), x - s1 * e, y, z + s2 * 0.02);
      box(g, 0.07, len, 0.04, LINE(), x - s1 * F * 0.62, y, z + s2 * 0.075);
      box(g, 0.04, len, 0.07, LINE(), x + s1 * 0.075, y, z - s2 * F * 0.62);
      rod(g, [x - s1 * 0.06, y - len / 2, z - s2 * 0.06], [x - s1 * 0.06, y + len / 2, z - s2 * 0.06], 0.12, EXTR(), 10);
    } else {
      box(g, t, F, len, EXTR(), x + s1 * 0.02, y - s2 * e, z);
      box(g, F, t, len, EXTR(), x - s1 * e, y + s2 * 0.02, z);
      box(g, 0.04, 0.07, len, LINE(), x + s1 * 0.075, y - s2 * F * 0.62, z);
      box(g, 0.07, 0.04, len, LINE(), x - s1 * F * 0.62, y + s2 * 0.075, z);
      rod(g, [x - s1 * 0.06, y - s2 * 0.06, z - len / 2], [x - s1 * 0.06, y - s2 * 0.06, z + len / 2], 0.12, EXTR(), 10);
    }
  }

  // extrusion on all twelve edges, ball corners with their plates, rivets
  function frame(g, w, y0, y1, d, riv) {
    const k = Math.min(1, Math.max(0.55, Math.min(w, y1 - y0, d) / 16));
    const F = 1.15 * k, x = w / 2, z = d / 2, ym = (y0 + y1) / 2;
    [[y1, 1], [y0, -1]].forEach(([y, sy]) => [1, -1].forEach((sz) => edge(g, 'x', w - 1.2 * k, [0, y, sz * z], sy, sz, F)));
    [1, -1].forEach((sx) => [1, -1].forEach((sz) => edge(g, 'y', y1 - y0 - 1.2 * k, [sx * x, ym, sz * z], sx, sz, F)));
    [1, -1].forEach((sx) => [[y1, 1], [y0, -1]].forEach(([y, sy]) => edge(g, 'z', d - 1.2 * k, [sx * x, y, 0], sx, sy, F)));
    const P = 2.1 * k;
    [1, -1].forEach((sx) => [[y1, 1], [y0, -1]].forEach(([y, sy]) => [1, -1].forEach((sz) => {
      sphere(g, 0.74 * k, EXTR(), sx * (x - 0.38 * k), y - sy * 0.38 * k, sz * (z - 0.38 * k), 14);
      box(g, 0.09, P, P, EXTR(), sx * (x + 0.045), y - (sy * P) / 2, sz * (z - P / 2));
      box(g, P, 0.09, P, EXTR(), sx * (x - P / 2), y + sy * 0.045, sz * (z - P / 2));
      box(g, P, P, 0.09, EXTR(), sx * (x - P / 2), y - (sy * P) / 2, sz * (z + 0.045));
      const a = 0.55 * k, b = 1.6 * k;
      riv.push([sx * (x + 0.09), y - sy * b, sz * (z - a)], [sx * (x + 0.09), y - sy * a, sz * (z - b)],
        [sx * (x - b), y + sy * 0.09, sz * (z - a)], [sx * (x - a), y + sy * 0.09, sz * (z - b)],
        [sx * (x - a), y - sy * b, sz * (z + 0.09)], [sx * (x - b), y - sy * a, sz * (z + 0.09)]);
    })));
    const along = (p, q) => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      const n = Math.max(1, Math.round(len / 3.6));
      for (let i = 1; i < n; i++) riv.push(p.map((v, j) => v + ((q[j] - v) * i) / n));
    };
    const a = 0.55 * k, gap = 2.3 * k;
    [1, -1].forEach((sz) => {
      [y0 + a, y1 - a].forEach((y) => along([-x + gap, y, sz * (z + 0.08)], [x - gap, y, sz * (z + 0.08)]));
      [-x + a, x - a].forEach((xx) => along([xx, y0 + gap, sz * (z + 0.08)], [xx, y1 - gap, sz * (z + 0.08)]));
      [-1, 1].forEach((sx) => along([sx * (x + 0.08), y0 + gap, sz * (z - a)], [sx * (x + 0.08), y1 - gap, sz * (z - a)]));
    });
  }

  // a picture fitted whole onto a card, with a thin margin round it
  function onCard(c, img, W, H) {
    const m = H * 0.05, k = Math.min((W - 2 * m) / img.naturalWidth, (H - 2 * m) / img.naturalHeight);
    const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
    c.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
  }
  // a short name for a long picture address, for the texture cache
  const nameOf = (s) => {
    let n = 2166136261;
    for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619);
    return (n >>> 0).toString(36) + '.' + s.length;
  };

  // A pressed label dish with its card, facing +z. look is the rack's own
  // choice for the card (Mike, 28 Dec): a colour or a picture. Otherwise it is
  // written on: title, and small under it.
  function labelDish(w, h, title, small, look) {
    const g = new T.Group();
    box(g, w, h, 0.1, EXTR(), 0, 0, 0.05);
    box(g, w - 0.6, h - 0.6, 0.06, POCKET(), 0, 0, 0.09);
    const cw = w - 1.05, ch = h - 1.05;
    const colour = look && look.show === 'colour' && look.colour;
    const src = look && look.show === 'image' && look.img;
    const paint = (c, W, H, img) => {
      c.fillStyle = colour || (src && look.dark ? '#141414' : '#f5f4ef');
      c.fillRect(0, 0, W, H);
      if (colour) return;
      if (src) { if (img) onCard(c, img, W, H); return; }
      if (!title) return;
      c.fillStyle = '#141414';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      let size = H * 0.34;
      c.font = `bold ${size}px Arial, Helvetica, sans-serif`;
      while (c.measureText(title).width > W * 0.9 && size > 8) c.font = `bold ${(size -= 2)}px Arial, Helvetica, sans-serif`;
      c.fillText(title, W / 2, H * (small ? 0.4 : 0.5));
      if (small) {
        c.font = `${H * 0.16}px Arial, Helvetica, sans-serif`;
        c.fillText(small, W / 2, H * 0.74);
      }
    };
    // a picture may still be decoding: the card is painted again once it is in
    let face = null;
    const img = src ? S.util.modelImage(src, (im) => {
      const t = face.material.map;
      paint(t.image.getContext('2d'), t.image.width, t.image.height, im);
      t.needsUpdate = true;
    }) : null;
    const what = colour ? `c|${colour}` : src ? `p|${nameOf(src)}|${look.dark ? 1 : 0}` : `${title}|${small}`;
    face = paintedFace(g, cw, ch, `card|${cw.toFixed(2)}|${ch.toFixed(2)}|${what}`, 40, (c, W, H) => paint(c, W, H, img), 0, 0, 0.14, { rough: 0.75, metal: 0, glow: colour || src ? 0.12 : 0 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => sphere(g, 0.12, RIVET(), a * (w / 2 - 0.2), b * (h / 2 - 0.2), 0.1, 8));
    return g;
  }

  // recessed spring handle: dish, pocket, hinges and the black grip
  function handle() {
    const g = new T.Group();
    box(g, 6, 4.4, 0.1, EXTR(), 0, 0, 0.05);
    box(g, 4.7, 2.8, 0.06, POCKET(), 0, -0.1, 0.09);
    [-1.75, 1.75].forEach((x) => {
      box(g, 0.55, 0.55, 0.32, EXTR(), x, 0.75, 0.24);
      rod(g, [x, 0.75, 0.38], [x, -0.7, 0.5], 0.13, ZINC(), 8);
    });
    rod(g, [-1.75, -0.7, 0.5], [1.75, -0.7, 0.5], 0.14, ZINC(), 8);
    rod(g, [-1.35, -0.7, 0.5], [1.35, -0.7, 0.5], 0.34, std(0x111214, 0.85, 0, { key: 'grip' }), 12);
    [[-2.65, 1.85], [2.65, 1.85], [-2.65, -1.85], [2.65, -1.85], [0, 1.85], [0, -1.85]].forEach(([x, y]) => sphere(g, 0.13, RIVET(), x, y, 0.1, 8));
    return g;
  }

  // butterfly latch in its dish, across the lid seam
  function latch() {
    const g = new T.Group();
    box(g, 4.2, 6, 0.12, EXTR(), 0, 0, 0.06);
    box(g, 3.3, 5.1, 0.06, POCKET(), 0, 0, 0.11);
    box(g, 1.5, 2.1, 0.2, ZINC(), 0, 1.35, 0.22);
    box(g, 2.3, 1.4, 0.18, ZINC(), 0, -0.9, 0.2);
    [-1, 1].forEach((s) => {
      const wing = box(g, 1.15, 0.8, 0.28, ZINC(), s * 0.85, -0.35, 0.34);
      wing.rotation.z = s * 0.55;
    });
    rod(g, [0, -0.35, 0.1], [0, -0.35, 0.52], 0.4, EXTR(), 14);
    [[-1.75, 2.65], [1.75, 2.65], [-1.75, -2.65], [1.75, -2.65]].forEach(([x, y]) => sphere(g, 0.14, RIVET(), x, y, 0.12, 8));
    return g;
  }
  // hinge dish on the back of a lid
  function hinge() {
    const g = new T.Group();
    box(g, 4.4, 6.2, 0.12, EXTR(), 0, 0, 0.06);
    box(g, 3.2, 5, 0.06, POCKET(), 0, 0, 0.11);
    [-1, 1].forEach((s) => box(g, 1.1, 4.4, 0.16, ZINC(), s * 0.75, 0, 0.18));
    rod(g, [-1.7, 0, 0.36], [1.7, 0, 0.36], 0.24, EXTR(), 10);
    [[-1.8, 2.7], [1.8, 2.7], [-1.8, -2.7], [1.8, -2.7], [-0.75, 1.5], [0.75, -1.5]].forEach(([x, y]) => sphere(g, 0.13, RIVET(), x, y, 0.2, 8));
    return g;
  }

  // the case maker's little plate (no name on it)
  function idPlate(w = 3, h = 2.2) {
    const g = new T.Group();
    paintedFace(g, w, h, `idplate|${w}|${h}`, 40, (c, W, H) => {
      c.fillStyle = '#c9cdd3';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#868c95';
      c.lineWidth = 3;
      c.strokeRect(4, 4, W - 8, H - 8);
      c.fillStyle = '#3b3f46';
      for (let k = 0; k < 4; k++) c.fillRect(W * 0.12, H * (0.18 + k * 0.19), W * (k % 2 ? 0.52 : 0.74), H * 0.07);
    }, 0, 0, 0.07, { rough: 0.35, metal: 0.6 });
    return g;
  }

  // 100 mm castor: top plate, swivel race, fork and the blue wheel
  function castor(g, x, z, braked, turn) {
    const c = new T.Group();
    const H = mm(127), R = mm(50), trail = 1;
    box(c, 4.1, 0.24, 3.6, ZINC(), 0, H - 0.12, 0);
    [[-1.7, -1.45], [1.7, -1.45], [-1.7, 1.45], [1.7, 1.45]].forEach(([a, b]) => sphere(c, 0.16, RIVET(), a, H - 0.24, b, 8));
    cyl(c, 1.35, 1.35, 0.4, ZINC(), 0, H - 0.64, 0, 20);
    const top = H - 0.64, len = Math.hypot(top - R, trail) + 0.5, tilt = Math.atan2(trail, top - R);
    [-0.8, 0.8].forEach((fx) => {
      const leg = box(c, 0.2, len, 1.7, ZINC(), fx, (top + R) / 2, -trail / 2);
      leg.rotation.x = tilt;
    });
    box(c, 1.8, 0.2, 2.2, ZINC(), 0, top, -0.3);
    const wheel = (r, width, mat) => {
      const m = add(c, new T.CylinderGeometry(r, r, width, 28), mat, 0, R, -trail);
      m.rotation.z = PI / 2;
      return m;
    };
    wheel(R, 1.25, std(0x2a6fc9, 0.55, 0, { key: 'castorBlue' }));
    wheel(R * 0.62, 1.3, std(0x1d4f93, 0.6, 0, { key: 'castorBlue2' }));
    wheel(R * 0.42, 1.36, std(0x18191c, 0.6, 0.2, { key: 'hub' }));
    wheel(0.26, 2, EXTR());
    if (braked) {
      const p = box(c, 1.5, 0.18, 1.9, ZINC(), 0, R + 1.55, -trail + 2);
      p.rotation.x = 0.42;
      box(c, 1.5, 0.14, 0.5, std(0xc0392b, 0.6, 0, { key: 'brakered' }), 0, R + 1.18, -trail + 2.85);
    }
    c.position.set(x, 0, z);
    c.rotation.y = turn;
    g.add(c);
  }

  // one mesh per material, so a full rack costs a few dozen draw calls
  function bake(g) {
    g.updateMatrixWorld(true);
    const inv = g.matrixWorld.clone().invert();
    const by = new Map();
    g.traverse((m) => {
      if (!m.isMesh || Array.isArray(m.material)) return;
      let list = by.get(m.material);
      if (!list) by.set(m.material, (list = []));
      list.push(m);
    });
    const mtx = new T.Matrix4();
    by.forEach((list, mat) => {
      if (list.length < 2) return;
      const parts = list.map((m) => {
        const src = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        src.applyMatrix4(mtx.multiplyMatrices(inv, m.matrixWorld));
        return src;
      });
      const total = parts.reduce((t, p) => t + p.attributes.position.count, 0);
      const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
      let at = 0;
      parts.forEach((p) => {
        pos.set(p.attributes.position.array, at * 3);
        nor.set(p.attributes.normal.array, at * 3);
        if (p.attributes.uv) uv.set(p.attributes.uv.array, at * 2);
        at += p.attributes.position.count;
        p.dispose();
      });
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      list.forEach((m) => { m.geometry.dispose(); m.removeFromParent(); });
      add(g, geo, mat);
    });
    // groups left empty by the merge
    const empty = [];
    g.traverse((o) => { if (o !== g && o.isGroup && !o.children.length) empty.push(o); });
    empty.forEach((o) => o.removeFromParent());
  }

  /* --------------------------------------------------------------- units */

  const PPI = 40;
  // one catalogue unit on its rails: panel, the parts that stand proud of it,
  // the chassis to its real depth and the back panel. It is built facing
  // forwards at the rail, then swung round if it is on the rear rails. Turned
  // round, the back panel is at the rail and the front faces into the case.
  // set: mm of spacers, set back into the case (or forward if negative).
  // x: { sup: a rear support, len: mm of support rails, far: the other rails }
  function unitIn(g, ref, row, side, cx, railTop, zRail, back, turned, set = 0, x = {}) {
    const unit = SP().rackUnits && SP().rackUnits.byId(ref);
    const into = back ? 1 : -1; // towards the middle of the case
    if (unit && unit.support) {
      // a pair of L-shaped rails reaching in from their rails
      const len = x.len ? mm(x.len) : Math.abs(x.far - zRail);
      const y = railTop - row * U - unit.u * U + 0.12, z = zRail + (into * len) / 2;
      [-1, 1].forEach((s) => {
        box(g, 0.9, 0.12, len, ZINC(), cx + s * 8.7, y, z);
        box(g, 0.12, 1.1, len, ZINC(), cx + s * 9.09, y + 0.55, z);
        box(g, 0.66, unit.u * U - 0.2, 0.12, ZINC(), cx + s * 9.14, y + (unit.u * U) / 2 - 0.1, zRail - into * 0.05);
      });
      return;
    }
    const face = unit && SP().rackFace(ref, PPI);
    if (!face) return;
    const w = face.w, h = unit.u * U - 0.06;
    const u = new T.Group();
    const gap = (back ? 1 : -1) * mm(set); // +z is the front of the case
    u.position.set(unit.half ? cx + (side ? 4.75 : -4.75) : cx, railTop - row * U - (unit.u * U) / 2, zRail + gap);
    if (set) {
      // the spacer brackets between the rails and the ears
      const y = railTop - row * U - (unit.u * U) / 2, high = (unit.u * U) / 2 - 0.45;
      const at = unit.half ? [side ? 9.14 : -9.14] : [-9.14, 9.14];
      at.forEach((x) => [high, -high].forEach((dy) => box(g, 0.55, 0.45, Math.abs(gap), ZINC(), cx + x, y + dy, zRail + gap / 2)));
    }
    if (back) u.rotation.y = PI;
    g.add(u);
    const depth = mm(SP().rackDepth ? SP().rackDepth(ref).mm : 250);
    const lip = unit.half ? 0.25 : 0.87, cw = w - lip * 2, ch = unit.u * U - 0.12;
    box(u, cw, ch, depth, CHASSIS(), 0, 0, -depth / 2);
    if (x.sup) {
      // the rear support: a bar under each side of its back end to the far rails
      const end = zRail + gap + into * depth, far = x.far;
      const near = into < 0 ? Math.max(end, far) + 3 : Math.min(end, far) - 3;
      const y = railTop - row * U - unit.u * U + 0.02;
      [-1, 1].forEach((s) => {
        box(g, 0.6, 0.16, Math.abs(near - far), ZINC(), cx + s * 8.6, y, (near + far) / 2);
        box(g, 0.6, 1.3, 0.12, ZINC(), cx + s * 8.9, y + 0.62, far);
      });
    }
    const rear = SP().rackRear && SP().rackRear(ref, 24);
    const inner = turned ? face : rear;
    if (inner) {
      const src = inner.canvas;
      // connectors set back inside the case (faceIO) are lit to read clearly
      const io = turned && unit.faceIO;
      const m = paintedFace(u, cw, ch, `${turned ? 'rkfi' : 'rkr'}|${ref}`, io ? 36 : 24, (c, W, H) => c.drawImage(src, (src.width * lip) / w, 0, (src.width * cw) / w, src.height, 0, 0, W, H), 0, 0, -depth - 0.02, { glow: io ? 0.42 : 0.12, rough: 0.45, metal: io ? 0.1 : 0.3 });
      m.rotation.y = PI;
    }
    const z = 0.12;
    box(u, w, h, 0.12, PLATE(), 0, 0, 0.06);
    const outer = turned ? SP().rackTurned && SP().rackTurned(ref, PPI) : face;
    if (!outer) return;
    const m = paintedFace(u, w, h, `${turned ? 'rkt' : 'rkf'}|${ref}`, PPI, (c, W, H) => c.drawImage(outer.canvas, 0, 0, W, H), 0, 0, z + 0.005, { glow: 0.22, rough: 0.45, metal: 0.2 });
    (turned ? [] : face.knobs).forEach((k) => {
      const kx = -w / 2 + k.x, ky = h / 2 - (k.y * h) / face.h;
      const side2 = std(new T.Color(k.col || '#202024').getHex(), 0.4, 0.45, { key: 'rk' + k.col });
      if (k.handle) {
        const len = k.len || 1;
        [-1, 1].forEach((s) => box(u, k.r * 1.2, k.r * 1.4, 1.1, side2, kx, ky + (s * len) / 2 - s * k.r, z + 0.55));
        box(u, k.r * 1.6, len, k.r * 1.6, side2, kx, ky, z + 1.2);
        return;
      }
      if (k.slider) { box(u, k.r * 2, 0.2, 0.45, side2, kx, ky, z + 0.22); return; }
      const deep = k.wheel ? 0.7 : Math.min(0.75, 0.2 + k.r * 0.9);
      const tube = add(u, new T.CylinderGeometry(k.r * 0.93, k.r, deep, 20, 1, true), side2, kx, ky, z + deep / 2);
      tube.rotation.x = PI / 2;
      const cap = new T.CircleGeometry(k.r * 0.93, 20);
      const uv = cap.attributes.uv, pos = cap.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (k.x + pos.getX(i)) / w, 1 - (k.y - pos.getY(i)) / face.h);
      add(u, cap, m.material, kx, ky, z + deep);
    });
    // the rack screws
    [1, -1].forEach((s) => [h / 2 - 0.3, -h / 2 + 0.3].forEach((yy) => sphere(u, 0.13, ZINC(), s * (w / 2 - 0.3), yy, z, 8)));
  }

  // split panels of the plot's patch rack (a row of XLRs, or multipin outputs)
  function splitPanel(g, f, cx, row, railTop, zF) {
    const h = f.u * U - 0.06, cy = railTop - row * U - (f.u * U) / 2;
    box(g, 17.26, f.u * U - 0.12, mm(120), CHASSIS(), cx, cy, zF - mm(60));
    box(g, 19, h, 0.12, PLATE(), cx, cy, zF + 0.06);
    paintedFace(g, 19, h, `split|${f.kind}|${f.u}|${f.n || 0}|${f.t || ''}`, PPI, (c, W, H) => {
      c.fillStyle = '#1b1c1f';
      c.fillRect(0, 0, W, H);
      const px = W / 19;
      const screw = (x, y) => { c.fillStyle = '#b9bcc0'; c.beginPath(); c.arc(x, y, px * 0.12, 0, PI * 2); c.fill(); };
      [px * 0.31, W - px * 0.31].forEach((x) => [H * 0.2, H * 0.8].forEach((y) => screw(x, y)));
      if (f.kind === 'xlr') {
        const n = f.n || 16, span = W - px * 2;
        const r = Math.min(H * 0.3, (span / n) * 0.42);
        const first = parseInt(String(f.t || '').replace(/^\D+/, ''), 10) || 1;
        for (let k = 0; k < n; k++) {
          const x = px + (k + 0.5) * (span / n);
          c.fillStyle = '#c9cacd'; c.beginPath(); c.arc(x, H * 0.6, r, 0, PI * 2); c.fill();
          c.fillStyle = '#111'; c.beginPath(); c.arc(x, H * 0.6, r * 0.78, 0, PI * 2); c.fill();
          c.fillStyle = '#c9cacd';
          [[-0.35, -0.2], [0.35, -0.2], [0, 0.38]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx * r, H * 0.6 + dy * r, r * 0.14, 0, PI * 2); c.fill(); });
          c.fillStyle = '#f2f2f2'; c.fillRect(x - r * 0.9, H * 0.08, r * 1.8, H * 0.17);
          c.fillStyle = '#111'; c.font = `bold ${H * 0.13}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(String(first + k), x, H * 0.17);
        }
      } else {
        c.fillStyle = '#f2f2f2'; c.fillRect(px, H * 0.24, px * 3.6, H * 0.52);
        c.fillStyle = '#111'; c.textAlign = 'left'; c.textBaseline = 'middle';
        c.font = `bold ${H * 0.3}px Arial, sans-serif`; c.fillText((f.t || 'SPLIT').slice(0, 10), px * 1.2, H * 0.5);
        const n = Math.max(1, Math.min(f.n || 2, 4));
        for (let k = 0; k < n; k++) {
          const x = px * (6.4 + k * 3.2);
          c.fillStyle = '#a7aab0'; c.beginPath(); c.arc(x, H / 2, H * 0.4, 0, PI * 2); c.fill();
          c.fillStyle = '#25272b'; c.beginPath(); c.arc(x, H / 2, H * 0.3, 0, PI * 2); c.fill();
          c.fillStyle = '#d5b26a';
          for (let j = 0; j < 37; j++) { const a = j * 2.4, rr = H * 0.25 * Math.sqrt((j + 0.5) / 37); c.fillRect(x + Math.cos(a) * rr - 1, H / 2 + Math.sin(a) * rr - 1, 2, 2); }
        }
      }
    }, cx, cy, zF + 0.125, { glow: 0.18 });
  }

  // preset racks saved before units were listed one by one
  const KIND_REF = { spectera: 'spectera', combiner: 'pa821b', split: 'ua845', scan: 'axt600', switch: 'net-switch', charger: 'charger-shelf', drawer: 'drawer-2u', blank: 'blank-1u', power: 'power-1u', amp: 'amp-d80' };
  function faceRows(faces) {
    const rows = [], panels = [];
    let y = 0;
    (faces || []).forEach((f) => {
      if (f.kind === 'xlr' || f.kind === 'multi') panels.push({ f, u: y });
      else if (f.half) for (let k = 0; k < f.half; k++) rows.push({ r: f.kind === 'iem' ? 'iem-srg4' : 'rx-ad4d', u: y + k * (f.kind === 'iem' ? 0 : 1), s: f.kind === 'iem' ? k : 0 });
      else rows.push({ r: f.kind === 'iem' ? (f.n >= 4 ? 'iem-adtq' : 'iem-p10t') : f.kind === 'rx' ? (f.n >= 4 ? 'rx-ad4q' : 'rx-ad4d') : KIND_REF[f.kind] || 'blank-1u', u: y, s: 0 });
      y += f.u;
    });
    return { rows, panels };
  }

  // gear for a library rack that doesn't list any
  const FILL = ['rx-ad4q', 'rx-ulxd4q', 'iem-p10t', 'pa821b', 'ua845', 'amp-d80', 'lm44', 'dbx-160sl', 'net-switch', 'drawer-2u', 'power-1u', 'axt600', 'spectera', 'amp-x8', 'vent-1u'];
  const FILL_AMP = ['amp-d80', 'amp-d80', 'amp-la12x', 'amp-d40', 'power-1u', 'lm44', 'vent-1u'];
  function fill(cap, seed) {
    const r = rng(101 + seed * 7);
    const set = seed === 9 ? FILL_AMP : FILL;
    const rows = [];
    let u = 0, tries = 0;
    while (u < cap && tries++ < 80) {
      const ref = set[Math.floor(r() * set.length)];
      const unit = SP().rackUnits && SP().rackUnits.byId(ref);
      if (!unit || u + unit.u > cap) continue;
      rows.push({ r: ref, u, s: 0 });
      u += unit.u;
    }
    return rows;
  }

  // saved builder racks of 25 Dec listed rows of ids
  function asItems(rows) {
    if (!rows || !rows.length || !rows[0].refs) return rows || [];
    const out = [];
    let y = 0;
    rows.forEach((row) => {
      row.refs.forEach((ref, i) => out.push({ r: ref, u: y, s: row.half ? i : 0 }));
      y += row.u;
    });
    return out;
  }

  /* -------------------------------------------------------------- racks */

  // square-hole rack strip, three holes to a unit
  const railMat = (cap) => M('rail|' + cap, () => new T.MeshStandardMaterial({
    map: canvasTex('rail|' + cap, 24, Math.min(2048, cap * 50), (g, W, H) => {
      g.fillStyle = '#2e3036';
      g.fillRect(0, 0, W, H);
      const uh = H / cap;
      for (let k = 0; k < cap; k++) {
        [6.35, 22.25, 38.1].forEach((dy) => {
          const y = k * uh + (dy / 44.45) * uh;
          g.fillStyle = '#050506';
          g.fillRect(W * 0.24, y - uh * 0.107, W * 0.52, uh * 0.214);
          g.fillStyle = 'rgba(255,255,255,0.22)';
          g.fillRect(W * 0.24, y + uh * 0.1, W * 0.52, 1.2);
        });
      }
      g.fillStyle = 'rgba(255,255,255,0.2)';
      g.fillRect(0, 0, 2, H);
      g.fillRect(W - 2, 0, 2, H);
    }),
    roughness: 0.45,
    metalness: 0.55,
  }));

  S.define('rackcase', {
    build(g, o, w, h, d) {
      const bays = o.bays === 2 ? 2 : 1;
      const cast = o.castors !== false && h > 14;
      const sleeve = o.sleeve !== undefined ? !!o.sleeve : !cast;
      const lidT = cast ? mm(12) : 0;
      const y0 = cast ? mm(127) : 0.02;
      const y1 = h - lidT;
      const body = y1 - y0;
      const ply = mm(9);
      const lam = laminate(o.colour);
      const inner = PLYIN();
      const black = Array(6).fill(laminate('black'));
      const flange = std(0x2e3036, 0.45, 0.55, { key: 'railflange' });
      const riv = [];
      // the laminated shell: two sides, top and bottom, open at both ends
      lamBox(g, ply, body - 0.1, d - 0.2, [inner, lam, lam, lam, lam, lam], -w / 2 + ply / 2, y0 + body / 2, 0);
      lamBox(g, ply, body - 0.1, d - 0.2, [lam, inner, lam, lam, lam, lam], w / 2 - ply / 2, y0 + body / 2, 0);
      lamBox(g, w - 2 * ply, ply, d - 0.2, [lam, lam, inner, lam, lam, lam], 0, y0 + ply / 2, 0);
      lamBox(g, w - 2 * ply, ply, d - 0.2, [lam, lam, lam, inner, lam, lam], 0, y1 - ply / 2, 0);
      frame(g, w, y0, y1, d, riv);
      if (lidT) {
        // the wooden topper
        const geo = new T.ExtrudeGeometry(rrectShape(w - 0.7, d - 0.7, 1.3), { depth: lidT, bevelEnabled: false, curveSegments: 8 });
        geo.rotateX(-PI / 2);
        add(g, geo, BOARD(), 0, y1 + 0.02, 0);
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => riv.push([sx * (w / 2 - 1.9), y1 + lidT + 0.03, sz * (d / 2 - 1.9)])));
      }
      const cap = o.units || Math.max(1, Math.floor((body - mm(sleeve ? 40 : 141)) / U + 0.01));
      const railTop = y1 - mm(sleeve ? 20 : 70.5);
      const zF = d / 2 - mm(sleeve ? 50 : 80);
      const zR = Math.max(-d / 2 + 1.2, o.rackRails ? zF - mm(o.rackRails) : d / 2 - mm(sleeve ? 430 : 690));
      const side = mm(sleeve ? 28.7 : 57.7);
      const cxs = bays === 2 ? [-w / 2 + side + mm(241.3), w / 2 - side - mm(241.3)] : [0];

      if (o.open) {
        const railH = cap * U, mid = railTop - railH / 2;
        cxs.forEach((cx, b) => {
          if (!sleeve) {
            // the inner rack, hung on foam
            const top = railTop + mm(11), bot = railTop - railH - mm(11);
            const zf = zF + mm(30), zb = zR - mm(30), deep = zf - zb, zm = (zf + zb) / 2;
            [-1, 1].forEach((s) => lamBox(g, mm(9), top - bot, deep, black, cx + s * mm(248.5), (top + bot) / 2, zm));
            lamBox(g, mm(488), mm(9), deep, black, cx, railTop + mm(6.5), zm);
            lamBox(g, mm(488), mm(9), deep, black, cx, railTop - railH - mm(6.5), zm);
            [zf, zb].forEach((z) => {
              box(g, mm(506), 0.14, 0.16, EXTR(), cx, top, z);
              box(g, mm(506), 0.14, 0.16, EXTR(), cx, bot, z);
              [-1, 1].forEach((s) => box(g, 0.14, top - bot, 0.16, EXTR(), cx + s * mm(253), (top + bot) / 2, z));
            });
            [zF - mm(70), zR + mm(70)].forEach((z) => [-1, 1].forEach((s) => {
              const x = cx + s * mm(150);
              const gapT = y1 - ply - top, gapB = bot - (y0 + ply);
              if (gapT > 0.3) {
                box(g, mm(92), gapT * 0.55, mm(90), FOAM(), x, y1 - ply - (gapT * 0.55) / 2, z);
                box(g, mm(62), gapT * 0.5, mm(70), FOAM(), x, top + (gapT * 0.5) / 2, z);
              }
              if (gapB > 0.3) {
                box(g, mm(92), gapB * 0.55, mm(90), FOAM(), x, y0 + ply + (gapB * 0.55) / 2, z);
                box(g, mm(62), gapB * 0.5, mm(70), FOAM(), x, bot - (gapB * 0.5) / 2, z);
              }
            }));
          }
          // the rails, front and back, and their folded flanges
          [-1, 1].forEach((s) => {
            const x = cx + s * (9.5 - 0.36);
            add(g, new T.PlaneGeometry(0.72, railH), railMat(cap), x, mid, zF - 0.005);
            const back = add(g, new T.PlaneGeometry(0.72, railH), railMat(cap), x, mid, zR);
            back.rotation.y = PI;
            box(g, 0.09, railH, mm(28), flange, cx + s * 9.5, mid, zF - mm(14) - 0.01);
            box(g, 0.09, railH, mm(28), flange, cx + s * 9.5, mid, zR + mm(14) + 0.01);
          });
          // the equipment
          if (o.custom) asItems(o.custom[b]).forEach((it) => unitIn(g, it.r, it.u, it.s, cx, railTop, it.b ? zR : zF, !!it.b, !!it.t, it.p || 0, { sup: it.sup, len: it.len, far: it.b ? zF : zR }));
          else if (o.faces) {
            const { rows, panels } = faceRows(b ? o.faces2 : o.faces);
            rows.forEach((it) => unitIn(g, it.r, it.u, it.s, cx, railTop, zF));
            panels.forEach(({ f, u }) => splitPanel(g, f, cx, u, railTop, zF));
          } else fill(cap, (o.seed || 0) + b * 3).forEach((it) => unitIn(g, it.r, it.u, it.s, cx, railTop, zF));
        });
        // bumpers and rubber stops against the sides
        if (!sleeve) [-1, 1].forEach((s) => {
          box(g, mm(12), Math.max(2, railH - mm(90)), mm(70), FOAM(), s * (w / 2 - ply - mm(6)), mid, (zF + zR) / 2);
          [mid + railH / 2 - 1.6, mid - railH / 2 + 1.6].forEach((y) => cyl(g, 0.5, 0.5, 0.6, std(0x0e0f10, 0.9, 0, { key: 'stop' }), s * (w / 2 - ply - 0.35), y - 0.3, zF - 3, 12));
        });
      } else {
        // slam doors in, front and back
        [1, -1].forEach((sz) => {
          const zz = sz * (d / 2 - mm(16));
          lamBox(g, w - 2 * ply - 0.1, body - 2 * ply - 0.1, ply, Array(6).fill(lam), 0, y0 + body / 2, zz);
          const face = zz + sz * (ply / 2);
          [-1, 1].forEach((sx) => {
            const dx = sx * Math.max(2, w / 2 - mm(120));
            const dish = new T.Group();
            box(dish, 3.3, 3, 0.1, EXTR(), 0, 0, 0.05);
            box(dish, 2.3, 2, 0.05, POCKET(), 0, 0, 0.09);
            box(dish, 1.3, 0.7, 0.26, ZINC(), 0, -0.2, 0.2);
            [[-1.35, 1.2], [1.35, 1.2], [-1.35, -1.2], [1.35, -1.2]].forEach(([x, y]) => sphere(dish, 0.12, RIVET(), x, y, 0.1, 8));
            dish.position.set(dx, y1 - Math.min(mm(95), body * 0.2), face);
            if (sz < 0) dish.rotation.y = PI;
            g.add(dish);
            [-0.9, 0, 0.9].forEach((k) => riv.push([dx + k, y0 + Math.min(mm(70), body * 0.14), face + sz * 0.06]));
          });
        });
      }

      // what the label cards say: the rack's name over its height, or one of them
      const numbers = o.caseLabel && o.caseLabel.show === 'u';
      const title = numbers ? `${cap}U` : o.label || `${cap}U`;
      const small = !numbers && o.label ? `${cap}U` : '';
      // handles on the sides
      if (body > 6) {
        const hy = y0 + (sleeve ? body * 0.5 : Math.min(Math.max(body * 0.4, mm(200)), mm(323)));
        const zs = d >= mm(600) ? [-mm(260), mm(260)] : [0];
        [-1, 1].forEach((sx) => zs.forEach((z) => {
          const it = handle();
          it.position.set(sx * (w / 2 + 0.05), hy, z);
          it.rotation.y = (sx * PI) / 2;
          if (body < 8) it.scale.setScalar(0.75);
          g.add(it);
        }));
        // label dishes on the sides, clear of the handles
        const dw = Math.min(mm(sleeve ? 190 : 235), d - 8), dh = mm(186), ly = y1 - mm(100) - dh / 2;
        if (dw > 5 && ly - dh / 2 > hy + 2.4) {
          [-1, 1].forEach((sx) => {
            const it = labelDish(dw, dh, title, small, o.caseLabel);
            it.position.set(sx * (w / 2 + 0.04), ly, 0);
            it.rotation.y = (sx * PI) / 2;
            g.add(it);
          });
        }
      }
      // sleeve racks: the lids close on the sides with butterfly catches
      if (sleeve && body > mm(110)) {
        const seam = d / 2 - mm(92);
        const tall = body > mm(330);
        const scale = Math.min(1, (body - mm(12)) / (tall ? 13.5 : 6.2));
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
          box(g, 0.14, body - ply * 2, mm(26), EXTR(), sx * (w / 2 + 0.02), y0 + body / 2, sz * seam);
          (tall ? [y1 - mm(96), y0 + mm(96)] : [y0 + body / 2]).forEach((yy) => {
            const it = latch();
            it.position.set(sx * (w / 2 + 0.05), yy, sz * seam);
            it.rotation.y = (sx * PI) / 2;
            it.scale.setScalar(scale);
            g.add(it);
          });
        }));
      }
      // and one on the top, read from the front
      const tw = Math.min(mm(266), w - 6), td = Math.min(mm(200), d - 8);
      if (tw > 5 && td > 4) {
        const it = labelDish(tw, td, title, small, o.caseLabel);
        it.position.set(0, y1 + lidT + 0.02, 0);
        it.rotation.x = -PI / 2;
        g.add(it);
      }
      if (!sleeve || body > mm(260)) {
        const plate = idPlate();
        plate.position.set(w / 2 + 0.06, sleeve ? y0 + mm(45) : y0 + mm(60) + 1.1, sleeve ? 0 : -(d / 2 - mm(95)));
        plate.rotation.y = PI / 2;
        g.add(plate);
      }
      rivets(g, riv);
      if (cast) {
        const x = w / 2 - mm(93), z = d / 2 - mm(100);
        castor(g, -x, z, true, 0.2);
        castor(g, x, z, true, -0.3);
        castor(g, -x, -z, false, 2.9);
        castor(g, x, -z, false, -2.75);
      }
      bake(g);
    },
  });

  /* ------------------------------------------------------------- trunks */

  S.define('trunk', {
    build(g, o, w, h, d) {
      const cast = o.castors !== false && h > 14;
      const board = cast ? mm(20) : 0;
      const y0 = cast ? mm(127) + board : 0.02;
      const body = h - y0;
      const lid = Math.min(mm(80), body * 0.24);
      const split = h - lid;
      const lam = laminate(o.colour);
      const riv = [];
      lamBox(g, w - 0.08, body - 0.06, d - 0.08, Array(6).fill(lam), 0, y0 + body / 2, 0);
      frame(g, w, y0, h, d, riv);
      // the lid: tongue and groove extrusion right round
      box(g, w + 0.08, 0.14, d + 0.08, std(0x26282c, 0.7, 0.3, { key: 'seam' }), 0, split, 0);
      [-0.42, 0.42].forEach((dy) => {
        [-1, 1].forEach((s) => {
          box(g, w - 0.6, 0.7, 0.12, EXTR(), 0, split + dy, s * (d / 2 + 0.03));
          box(g, 0.12, 0.7, d - 0.6, EXTR(), s * (w / 2 + 0.03), split + dy, 0);
          const nx = Math.max(2, Math.round(w / 5)), nz = Math.max(2, Math.round(d / 5));
          for (let i = 1; i < nx; i++) riv.push([-w / 2 + (w * i) / nx, split + dy, s * (d / 2 + 0.1)]);
          for (let i = 1; i < nz; i++) riv.push([s * (w / 2 + 0.1), split + dy, -d / 2 + (d * i) / nz]);
        });
      });
      const big = Math.min(1, Math.max(0.55, Math.min(w / 40, body / 20)));
      const put = (it, x, y, z, ry, s = big) => {
        it.position.set(x, y, z);
        it.rotation.y = ry;
        it.scale.setScalar(s);
        g.add(it);
      };
      const lx = w * 0.3;
      [-lx, lx].forEach((x) => {
        put(latch(), x, split, d / 2 + 0.06, 0);
        put(hinge(), x, split, -d / 2 - 0.06, PI);
      });
      // handles: two on each long side, two on each end
      const hyl = y0 + (split - y0) * 0.45, hys = y0 + (split - y0) * 0.62, hx = w * 0.29;
      [-hx, hx].forEach((x) => {
        put(handle(), x, hyl, d / 2 + 0.05, 0);
        put(handle(), x, hyl, -d / 2 - 0.05, PI);
      });
      const hz = d >= mm(560) ? [-mm(188), mm(188)] : [0];
      [-1, 1].forEach((sx) => hz.forEach((z) => put(handle(), sx * (w / 2 + 0.05), hys, z, (sx * PI) / 2)));
      // the tray's fixing rivets and the maker's plate under the lid
      [0.14, 0.8].forEach((k) => [-0.4, -0.15, 0.15, 0.4].forEach((f) => [-1, 1].forEach((s) => riv.push([w * f, y0 + (split - y0) * k, s * (d / 2 + 0.06)]))));
      put(idPlate(3, 1), 0, split - 1.5, d / 2 + 0.02, 0, 1);
      // label dish and the four stacking dishes on the lid
      const tw = Math.min(mm(240), w * 0.4), td = Math.min(mm(190), d - 6);
      if (tw > 4 && td > 3) {
        const it = labelDish(tw, td, o.label || '', '');
        it.position.set(0, h + 0.02, 0);
        it.rotation.x = -PI / 2;
        g.add(it);
      }
      const cx = Math.max(w * 0.3, w / 2 - mm(187)), cz = d / 2 - mm(93);
      if (cast) {
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
          const dish = new T.Group();
          box(dish, 5.2, 3.8, 0.1, EXTR(), 0, 0, 0.05);
          box(dish, 3.6, 2.4, 0.06, POCKET(), 0, 0, 0.09);
          [[-2.2, 1.5], [2.2, 1.5], [-2.2, -1.5], [2.2, -1.5]].forEach(([a, b]) => sphere(dish, 0.12, RIVET(), a, b, 0.1, 8));
          dish.position.set(sx * cx, h + 0.01, sz * cz);
          dish.rotation.x = -PI / 2;
          g.add(dish);
        }));
        // castor boards running front to back, castors under them
        [-1, 1].forEach((sx) => box(g, mm(95), board, d - 0.8, BOARD(), sx * cx, y0 - board / 2 - 0.02, 0));
        castor(g, -cx, cz, true, 0.25);
        castor(g, cx, cz, true, -0.2);
        castor(g, -cx, -cz, false, 2.95);
        castor(g, cx, -cz, false, -2.7);
      }
      rivets(g, riv);
      bake(g);
    },
  });
})();
