/*
 * Extras: the skull, the skeleton mic stand, hay bale, cactus and flamingo,
 * remade to look right (Mike, 31 Dec). Original art, drawn by code: the skull
 * and the flamingo's body are smooth surfaces worked out from simple shapes.
 * Sizes in inches; +z is downstage (toward the audience).
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !window.SP.natureKit) return;
  const T = window.THREE;
  const { std, add, boxB, rbox, lathe, canvasTex, rng } = S.util;
  const { Builder, V, noise3, fbm, limb, pot } = window.SP.natureKit;
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const col = (hex) => new T.Color(hex);
  const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);

  /* ------------------------------------------------- smooth solid shapes */

  const ell = (x, y, z, rx, ry, rz) => {
    const k0 = len3(x / rx, y / ry, z / rz), k1 = len3(x / (rx * rx), y / (ry * ry), z / (rz * rz));
    return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(rx, ry, rz);
  };
  const capsule = (x, y, z, a, b, r) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
    const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
    return len3(px - bx * t, py - by * t, pz - bz * t) - r;
  };
  const chain = (x, y, z, pts, r) => {
    let d = 1e9;
    for (let i = 1; i < pts.length; i++) d = Math.min(d, capsule(x, y, z, pts[i - 1], pts[i], r));
    return d;
  };
  const roundBox = (x, y, z, hx, hy, hz, r) => {
    const qx = Math.abs(x) - hx + r, qy = Math.abs(y) - hy + r, qz = Math.abs(z) - hz + r;
    return len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  };
  const join = (a, b, k) => {
    const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
    return lerp(b, a, h) - k * h * (1 - h);
  };
  const carve = (a, b, k) => -join(-a, b, k);

  // the surface where sdf = 0 (inside is negative), as triangles
  function surface(sdf, min, max, step, colour) {
    const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / step) + 1);
    const [nx, ny, nz] = n;
    const F = new Float32Array(nx * ny * nz);
    for (let k = 0, at = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, at++) F[at] = sdf(min[0] + i * step, min[1] + j * step, min[2] + k * step);
    const idx = (i, j, k) => i + nx * (j + ny * k);
    const vid = new Int32Array(nx * ny * nz).fill(-1);
    const pos = [];
    const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < nz - 1; k++)
      for (let j = 0; j < ny - 1; j++)
        for (let i = 0; i < nx - 1; i++) {
          const v = [];
          let inside = 0;
          for (let c = 0; c < 8; c++) {
            v.push(F[idx(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]);
            if (v[c] < 0) inside++;
          }
          if (inside === 0 || inside === 8) continue;
          let x = 0, y = 0, z = 0, m = 0;
          EDGES.forEach(([a, b]) => {
            if (v[a] < 0 === v[b] < 0) return;
            const t = v[a] / (v[a] - v[b]);
            x += (a & 1) + ((b & 1) - (a & 1)) * t;
            y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
            z += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
            m++;
          });
          vid[idx(i, j, k)] = pos.length;
          pos.push(V(min[0] + (i + x / m) * step, min[1] + (j + y / m) * step, min[2] + (k + z / m) * step));
        }
    const tris = [];
    const quad = (a, b, c, d, flip) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) tris.push(a, c, b, a, d, c);
      else tris.push(a, b, c, a, c, d);
    };
    for (let k = 1; k < nz - 1; k++)
      for (let j = 1; j < ny - 1; j++)
        for (let i = 1; i < nx - 1; i++) {
          const f0 = F[idx(i, j, k)] < 0;
          if (f0 !== F[idx(i + 1, j, k)] < 0) quad(vid[idx(i, j - 1, k - 1)], vid[idx(i, j, k - 1)], vid[idx(i, j, k)], vid[idx(i, j - 1, k)], !f0);
          if (f0 !== F[idx(i, j + 1, k)] < 0) quad(vid[idx(i - 1, j, k - 1)], vid[idx(i - 1, j, k)], vid[idx(i, j, k)], vid[idx(i, j, k - 1)], !f0);
          if (f0 !== F[idx(i, j, k + 1)] < 0) quad(vid[idx(i - 1, j - 1, k)], vid[idx(i, j - 1, k)], vid[idx(i, j, k)], vid[idx(i - 1, j, k)], !f0);
        }
    const P = [], N = [], C = [];
    const e = step * 0.5;
    pos.forEach((p) => {
      const nrm = V(sdf(p.x + e, p.y, p.z) - sdf(p.x - e, p.y, p.z), sdf(p.x, p.y + e, p.z) - sdf(p.x, p.y - e, p.z), sdf(p.x, p.y, p.z + e) - sdf(p.x, p.y, p.z - e)).normalize();
      const c = colour(p, nrm);
      P.push(p.x, p.y, p.z);
      N.push(nrm.x, nrm.y, nrm.z);
      C.push(c.r, c.g, c.b);
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    geo.setIndex(tris);
    geo.userData.shared = true;
    return geo;
  }

  // any ready-made shape, placed and tinted, into a builder
  function put(m, geo, at, { turn, scale, tint = 0xffffff } = {}) {
    const mat = new T.Matrix4().compose(at, turn ? new T.Quaternion().setFromEuler(new T.Euler(...turn)) : new T.Quaternion(), scale ? V(...scale) : V(1, 1, 1));
    const nm = new T.Matrix3().getNormalMatrix(mat);
    const p = geo.attributes.position, n = geo.attributes.normal, c = col(tint);
    const ids = [];
    for (let i = 0; i < p.count; i++) ids.push(m.vert(V().fromBufferAttribute(p, i).applyMatrix4(mat), V().fromBufferAttribute(n, i).applyMatrix3(nm).normalize(), 0, 0, c));
    const I = geo.index ? geo.index.array : null;
    const count = I ? I.length : p.count;
    for (let i = 0; i < count; i += 3) m.tri(ids[I ? I[i] : i], ids[I ? I[i + 1] : i + 1], ids[I ? I[i + 2] : i + 2]);
  }

  /* ---------------------------------------------------------------- skull */

  // units: the skull is 6 wide, top of the head at y 4.2, chin at -5, face to +z
  const orbit = (x, y, z) => {
    const px = x - 1.12, py = y - 0.1, a = 0.13;
    const qx = px * Math.cos(a) - py * Math.sin(a), qy = px * Math.sin(a) + py * Math.cos(a);
    return roundBox(qx, qy, z - 3.05, 0.83, 0.72, 1.35, 0.52);
  };
  const nose = (x, y, z) => Math.min(ell(x - 0.21, y + 1.08, z - 3.05, 0.3, 0.55, 1.1), ell(x, y + 0.72, z - 3.05, 0.2, 0.46, 1.1));
  function craniumSdf(x0, y, z) {
    const x = Math.abs(x0);
    let d = ell(x, y - 1.35, z + 0.55, 3.0, 2.85, 3.55);
    d = join(d, ell(x, y - 1.3, z - 0.9, 2.55, 2.3, 2.2), 0.7);
    d = carve(d, ell(x - 3.55, y - 0.15, z - 1.25, 1.1, 1.45, 1.6), 0.6);
    d = join(d, roundBox(x, y + 1.2, z - 1.75, 1.38, 1.2, 1.12, 0.62), 0.55);
    d = join(d, ell(x - 1.84, y + 0.76, z - 1.86, 0.6, 0.52, 0.76), 0.45);
    d = join(d, chain(x, y, z, [[2.25, -0.72, 1.85], [2.78, -0.55, 0.4], [2.7, -0.42, -0.7]], 0.22), 0.22);
    d = join(d, chain(x, y, z, [[0.2, 0.96, 2.92], [1.05, 1.1, 2.95], [1.95, 0.82, 2.45]], 0.24), 0.36);
    d = carve(d, orbit(x, y, z), 0.16);
    d = carve(d, ell(x - 1.45, y + 1.42, z - 3.35, 0.62, 0.55, 0.62), 0.4);
    d = join(d, capsule(x, y, z, [0, 0.55, 2.85], [0, -0.18, 3.2], 0.22), 0.2);
    d = carve(d, nose(x, y, z), 0.09);
    d = join(d, chain(x, y, z, [[0, -2.12, 2.62], [0.78, -2.14, 2.42], [1.34, -2.18, 1.85], [1.6, -2.15, 0.85]], 0.4), 0.3);
    d = join(d, ell(x - 2.2, y + 1.05, z + 0.85, 0.46, 0.72, 0.52), 0.35);
    d = carve(d, len3(x - 3.0, y + 0.4, z + 0.6) - 0.26, 0.08);
    return d;
  }
  const jawLine = [[0, -4.38, 2.42], [0.9, -4.3, 2.18], [1.62, -4.02, 1.4], [2.05, -3.62, 0.25]];
  function jawSdf(x0, y, z) {
    const x = Math.abs(x0);
    // the body is taller than it is thick
    let d = chain(x, y * 0.72, z, jawLine.map(([a, b, c]) => [a, b * 0.72, c]), 0.42);
    d = join(d, ell(x, y + 4.45, z - 2.5, 0.72, 0.56, 0.46), 0.3);
    d = join(d, chain(x, y, z, [[0, -3.72, 2.42], [0.8, -3.7, 2.24], [1.36, -3.66, 1.6], [1.68, -3.52, 0.7]], 0.3), 0.3);
    // the upright part and its two prongs
    d = join(d, chain(x * 1.7, y, z, [[2.05 * 1.7, -3.62, 0.25], [2.38 * 1.7, -1.3, -0.35]], 0.5), 0.45);
    d = join(d, chain(x * 1.5, y, z, [[2.1 * 1.5, -3.3, 0.5], [2.08 * 1.5, -1.72, 0.55]], 0.34), 0.35);
    return d;
  }
  let skullGeo = null;
  function skullParts() {
    if (skullGeo) return skullGeo;
    const bone = col(0xddcfac), pale = col(0xefe6cc), stain = col(0x9c8258), dark = col(0x140d08);
    const paint = (sdf, hollows) => (p, n) => {
      const a = fbm(p.x * 1.1 + 3, p.y * 1.1, p.z * 1.1);
      const c = bone.clone().lerp(pale, clamp((a - 0.5) * 2.4, 0, 1)).lerp(stain, clamp((0.45 - a) * 2.2, 0, 0.45));
      c.multiplyScalar(0.9 + noise3(p.x * 6, p.y * 6, p.z * 6) * 0.2);
      // shaded where the bone folds in on itself
      const open = clamp(sdf(p.x + n.x * 0.55, p.y + n.y * 0.55, p.z + n.z * 0.55) / 0.55, 0, 1);
      c.multiplyScalar(0.45 + 0.55 * open);
      if (hollows) {
        const x = Math.abs(p.x);
        const h = Math.min(orbit(x, p.y, p.z), nose(x, p.y, p.z));
        if (h < 0.1 && p.z < 3.0) c.lerp(dark, clamp((0.1 - h) * 6, 0, 1) * clamp((2.9 - p.z) * 1.4, 0, 1));
      }
      return c;
    };
    const top = surface(craniumSdf, [-3.5, -2.9, -4.4], [3.5, 4.5, 3.8], 0.155, paint(craniumSdf, true));
    const jaw = surface(jawSdf, [-2.9, -5.2, -1.2], [2.9, -0.8, 3.4], 0.15, paint(jawSdf, false));
    // teeth round both arches
    const m = Builder();
    const tooth = new T.SphereGeometry(1, 8, 6);
    const arch = (t) => {
      const a = t * 1.3;
      return V(Math.sin(a) * 1.62, 0, 0.95 + Math.cos(a) * 1.95);
    };
    for (let i = 0; i < 16; i++) {
      const t = -1 + (2 * (i + 0.5)) / 16;
      const front = Math.abs(t) < 0.3;
      const at = arch(t);
      const turn = [0, t * 1.25, 0];
      put(m, tooth, V(at.x, -2.58 - (front ? 0.04 : 0), at.z), { turn, scale: [front ? 0.13 : 0.17, front ? 0.34 : 0.28, 0.14], tint: i % 3 ? 0xe9ddba : 0xd9c79a });
      put(m, tooth, V(at.x * 0.97, -3.16, at.z - 0.12), { turn, scale: [front ? 0.11 : 0.16, front ? 0.3 : 0.26, 0.13], tint: i % 4 ? 0xe4d6b0 : 0xd2be90 });
    }
    const tg = new T.Group();
    const teeth = m.mesh(tg, std(0xffffff, 0.32, 0, { key: 'xTooth2', vertexColors: true }));
    teeth.geometry.userData.shared = true;
    skullGeo = { top, jaw, teeth: teeth.geometry };
    return skullGeo;
  }
  const boneMat = () => std(0xffffff, 0.52, 0, { key: 'xBoneS', vertexColors: true, envMapIntensity: 0.6 });
  // a skull `wide` inches across, its middle at (0, 0, 0)
  function skull(wide) {
    const g = new T.Group(), parts = skullParts(), k = wide / 6;
    add(g, parts.top, boneMat());
    add(g, parts.jaw, boneMat());
    add(g, parts.teeth, std(0xffffff, 0.32, 0, { key: 'xTooth2', vertexColors: true }));
    g.scale.setScalar(k);
    return g;
  }

  S.define('skull', {
    build(g, o, w, h, d) {
      // as wide as fits, the chin resting on the floor or on a black plinth
      const wide = Math.min(w * 0.94, (d * 0.96 * 6) / 8, h > w * 2 ? w * 0.94 : (h * 6) / 9.3);
      const k = wide / 6;
      const plinth = Math.max(0, h - 9.3 * k);
      if (plinth > 2) {
        const dark = std(0x141416, 0.45, 0.1, { key: 'xPlinth2' });
        rbox(g, w * 0.78, plinth - 2, d * 0.68, 0.5, dark, 0, (plinth - 2) / 2 + 1, 0);
        boxB(g, w * 0.9, 1.6, d * 0.8, dark, 0, 0, 0);
        boxB(g, w * 0.88, 1.2, d * 0.78, dark, 0, plinth - 1.2, 0);
      }
      const s = skull(wide);
      s.position.set(0, plinth + 5.0 * k, 0.3 * k);
      g.add(s);
    },
  });

  /* ------------------------------------------------------ skeleton mic stand */

  // a skeleton standing on a round plate, holding the mic up to the singer
  S.define('skelstand', {
    build(g, o, w, h, d) {
      const body = new T.Group();
      body.rotation.y = PI;
      g.add(body);
      const k = h / 66;
      body.scale.setScalar(k);
      const H = 66;
      const m = Builder();
      const ivory = 0xdccca6, shade = 0xc9b68c;
      const ball = new T.SphereGeometry(1, 11, 8);
      const knob = (p, sx, sy = sx, sz = sx, tint = ivory) => put(m, ball, V(...p), { scale: [sx, sy, sz], tint });
      // a long bone: slim in the middle, broad at both ends
      const bone = (a, b, mid, endA, endB = endA) => {
        const A = V(...a), B = V(...b), dir = B.clone().sub(A);
        const length = dir.length();
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const flare = t < 0.5 ? (endA - mid) * Math.pow(1 - t * 2, 3) : (endB - mid) * Math.pow(t * 2 - 1, 3);
          pts.push(new T.Vector2(mid + flare, t * length - length / 2));
        }
        pts.unshift(new T.Vector2(0.001, -length / 2 - endA * 0.4));
        pts.push(new T.Vector2(0.001, length / 2 + endB * 0.4));
        const geo = new T.LatheGeometry(pts, 10);
        const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize());
        const e = new T.Euler().setFromQuaternion(q);
        put(m, geo, A.clone().add(B).multiplyScalar(0.5), { turn: [e.x, e.y, e.z], tint: ivory });
        geo.dispose();
      };
      const line = (pts, r0, r1, tint = ivory) => limb(m, pts.map((p) => V(...p)), r0, r1, { seg: Math.max(4, pts.length * 3), radial: 6, knob: 0, tint });
      // the spine: S-curved, a disc and its spines at every step
      const spine = (y) => {
        const t = clamp((y - 33) / (H - 6.5 - 33), 0, 1);
        return t < 0.3 ? lerp(-1.4, 0.3, t / 0.3) : t < 0.72 ? lerp(0.3, -1.7, Math.sin(((t - 0.3) / 0.42) * PI * 0.5)) : lerp(-1.7, -0.4, (t - 0.72) / 0.28);
      };
      const disc = new T.CylinderGeometry(1, 1.06, 1, 10);
      const vertebra = (y, r, th) => {
        const z = spine(y);
        put(m, disc, V(0, y, z), { scale: [r, th, r * 0.85], tint: ivory });
        line([[0, y, z - r * 0.7], [0, y - 0.35, z - r * 1.5], [0, y - 0.9, z - r * 2.0]], r * 0.3, r * 0.16, shade);
        [-1, 1].forEach((s) => line([[s * r * 0.7, y, z - 0.3], [s * r * 1.7, y + 0.1, z - 0.6]], r * 0.24, r * 0.18, shade));
      };
      const neck = H - 11.4;
      for (let i = 0; i < 7; i++) vertebra(H - 6.6 - i * 0.72, 0.58, 0.5);
      for (let i = 0; i < 12; i++) vertebra(neck - i * 1.05, 0.66 + i * 0.022, 0.74);
      for (let i = 0; i < 5; i++) vertebra(neck - 12.8 - i * 1.3, 1.02, 0.9);
      // ribs: from the back, round the side, to the breast bone
      const wide = [2.7, 3.7, 4.5, 5.0, 5.5, 5.8, 5.95, 5.8, 5.5, 5.0, 4.3, 3.6];
      const front = (i) => 1.3 + 1.7 * Math.sin(clamp(i / 7, 0, 1) * PI * 0.5);
      for (let i = 0; i < 12; i++) {
        const y = neck - i * 1.05 + 0.2, z = spine(y), W = wide[i], f = front(i);
        [-1, 1].forEach((s) => {
          const pts = [[s * 0.55, y, z - 0.5], [s * W * 0.55, y - 0.1, z - 1.5], [s * W * 0.95, y - 0.85, z - 0.2], [s * W, y - 1.65, 0.6]];
          if (i < 7) pts.push([s * W * 0.72, y - 2.35, f - 0.35], [s * 0.6, y - 2.3 + i * 0.04, f]);
          else if (i < 10) pts.push([s * W * 0.72, y - 2.1, f - 0.7], [s * (2.8 - (i - 7) * 0.4), y - 1.4 + (i - 7) * 0.45, f - 0.45], [s * 0.9, neck - 7.6, f - 0.1]);
          line(pts, 0.24, 0.16);
        });
      }
      // breast bone, collar bones and shoulder blades
      const zs = front(5);
      rbox(body, 1.5, 3, 0.45, 0.2, std(0xdccca6, 0.52, 0, { key: 'xBoneP' }), 0, neck - 2.4, front(2) + 0.1).rotation.x = -0.14;
      rbox(body, 1.0, 4.6, 0.4, 0.18, std(0xdccca6, 0.52, 0, { key: 'xBoneP' }), 0, neck - 6, zs - 0.15).rotation.x = -0.1;
      const sh = neck - 1.7;
      [-1, 1].forEach((s) => {
        line([[s * 0.7, neck - 1.2, front(1)], [s * 2.4, neck - 0.85, 2.0], [s * 4.6, neck - 0.9, 0.5], [s * 6.3, sh + 0.35, -0.7]], 0.34, 0.3);
        const blade = new T.Shape();
        blade.moveTo(1.9, 0.2);
        blade.lineTo(5.9, 0.7);
        blade.quadraticCurveTo(4.8, -2.4, 3.1, -5.4);
        blade.quadraticCurveTo(2.0, -2.8, 1.9, 0.2);
        const geo = new T.ExtrudeGeometry(blade, { depth: 0.2, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.1, bevelSegments: 1, curveSegments: 8 });
        if (s < 0) geo.rotateY(PI);
        put(m, geo, V(0, sh - 0.2, -3.0 - (s < 0 ? -0.2 : 0)), { tint: shade });
        geo.dispose();
        line([[s * 2.1, sh - 0.1, -3.1], [s * 4.6, sh + 0.2, -2.5], [s * 6.4, sh + 0.3, -1.0]], 0.3, 0.36, shade);
      });
      // pelvis: two wing bones, the wedge at the back and the arch in front
      const hip = 33;
      [-1, 1].forEach((s) => {
        const wing = new T.Shape();
        wing.moveTo(0, -1.2);
        wing.bezierCurveTo(1.2, 0.4, 3.6, 0.2, 4.4, 2.2);
        wing.bezierCurveTo(4.9, 4.6, 2.6, 5.6, 0.3, 4.2);
        wing.quadraticCurveTo(-0.5, 1.4, 0, -1.2);
        const geo = new T.ExtrudeGeometry(wing, { depth: 0.55, bevelEnabled: true, bevelSize: 0.28, bevelThickness: 0.22, bevelSegments: 2, curveSegments: 12 });
        // dished, and turned out to the side
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) * p.getX(i) * 0.11);
        geo.computeVertexNormals();
        if (s < 0) {
          geo.scale(-1, 1, 1);
          const idx = [];
          for (let i = 0; i < p.count; i += 3) idx.push(i, i + 2, i + 1);
          geo.setIndex(idx);
          geo.computeVertexNormals();
        }
        put(m, geo, V(s * 0.9, hip - 0.2, -1.5), { tint: ivory });
        geo.dispose();
        line([[s * 3.6, hip, -0.3], [s * 2.6, hip - 1.9, 0.9], [s * 0.3, hip - 2.0, 1.5]], 0.6, 0.45);
        line([[s * 3.6, hip, -0.3], [s * 2.8, hip - 3.0, -0.8], [s * 1.0, hip - 2.7, 0.3], [s * 0.3, hip - 2.0, 1.5]], 0.45, 0.4);
        knob([s * 3.7, hip, -0.2], 1.05, 1.1, 1.0, shade);
      });
      put(m, new T.ConeGeometry(1.7, 4.6, 8), V(0, hip + 1.2, -1.5), { turn: [PI + 0.3, 0, 0], scale: [1, 1, 0.45], tint: shade });
      // legs and feet
      [-1, 1].forEach((s) => {
        knob([s * 3.5, hip, 0], 0.95);
        bone([s * 3.6, hip, 0], [s * 4.5, hip - 1.0, 0], 0.55, 0.6);
        bone([s * 4.5, hip - 1.0, 0], [s * 2.7, 18.2, 0.3], 0.55, 0.9, 1.2);
        knob([s * 2.7, 17.7, 1.35], 0.62, 0.75, 0.42);
        bone([s * 2.6, 16.9, 0.25], [s * 2.5, 3.4, -0.3], 0.46, 1.1, 0.75);
        bone([s * 3.4, 16.4, -0.3], [s * 3.2, 2.9, -0.7], 0.22, 0.42);
        knob([s * 2.5, 2.5, -0.5], 0.85, 0.75, 1.0, shade);
        knob([s * 2.55, 1.7, -1.3], 0.7, 0.7, 0.95, shade);
        for (let t = 0; t < 5; t++) {
          const x = s * (1.55 + t * 0.55), z1 = 2.6 - Math.abs(t - 1) * 0.25;
          line([[s * 2.5, 2.1, 0.1], [x, 1.1, z1]], 0.27 - t * 0.02, 0.2);
          line([[x, 1.1, z1 + 0.15], [x * 1.02, 0.85, z1 + 1.1 - t * 0.12]], t ? 0.17 : 0.28, t ? 0.12 : 0.2);
          knob([x, 1.1, z1], 0.24);
        }
      });
      // arms reaching forward and up to the mic
      const grip = 10.4;
      [-1, 1].forEach((s) => {
        const shoulder = [s * 6.6, sh - 0.1, -0.9], elbow = [s * 6.4, sh - 8.6, 3.4], wrist = [s * 1.75, H - 12.2, grip - 0.9];
        knob(shoulder, 0.95);
        bone(shoulder, elbow, 0.45, 0.85, 0.72);
        knob(elbow, 0.62, 0.62, 0.62, shade);
        bone(elbow, wrist, 0.26, 0.45);
        bone([elbow[0] + s * 0.55, elbow[1] - 0.1, elbow[2] - 0.1], [wrist[0] + s * 0.6, wrist[1] - 0.2, wrist[2] - 0.3], 0.2, 0.36);
        for (let i = 0; i < 6; i++) knob([wrist[0] - s * 0.1 + s * (i % 3) * 0.3, wrist[1] + (i > 2 ? 0.45 : 0), wrist[2] + 0.2], 0.28, 0.25, 0.28, shade);
        // four fingers wrapped round the mic, then the thumb
        for (let f = 0; f < 4; f++) {
          const y = H - 11.7 + f * 0.72 + (s > 0 ? 0.35 : 0);
          line([[wrist[0], wrist[1] + 0.2 + f * 0.18, wrist[2] + 0.3], [s * 1.35, y, grip + 0.1]], 0.2, 0.17);
          line([[s * 1.35, y, grip + 0.1], [s * 0.85, y, grip + 0.95], [s * 0.05, y, grip + 1.1], [-s * 0.6, y, grip + 0.75]], 0.17, 0.11);
          knob([s * 1.35, y, grip + 0.1], 0.23);
          knob([s * 0.6, y, grip + 1.05], 0.17);
        }
        line([[wrist[0], wrist[1], wrist[2]], [s * 1.0, H - 9.2, grip - 0.6], [s * 0.15, H - 8.7, grip - 0.6]], 0.24, 0.12);
      });
      m.mesh(body, std(0xffffff, 0.52, 0, { key: 'xBoneS', vertexColors: true, envMapIntensity: 0.6 }));
      // the skull, looking at the singer over the mic
      const sk = skull(5.6);
      sk.position.set(0, H - 3.95, 0.2);
      sk.rotation.x = 0.06;
      body.add(sk);
      // the mic, its ball toward the singer
      if (S.micBody) {
        const mc = S.micBody('dyn');
        const aim = V(0, 0.83, 0.56).normalize();
        mc.quaternion.setFromUnitVectors(V(0, -1, 0), aim);
        mc.position.set(0, H - 11.6, grip - 0.1).addScaledVector(aim, 4.4);
        body.add(mc);
      }
      // the plate it stands on, with a rod up behind to the hips
      const steel = std(0x191a1c, 0.35, 0.65, { key: 'xSkPlate' });
      lathe(body, [[0.001, 0], [8, 0], [8, 0.35], [7.5, 0.75], [0.001, 0.75]], steel, 0, 0, 0, 56);
      const rodGeo = new T.CylinderGeometry(0.42, 0.42, hip - 0.5, 12);
      add(body, rodGeo, steel, 0, (hip - 0.5) / 2 + 0.5, -2.4);
    },
  });

  /* ------------------------------------------------------------- hay bale */

  S.define('haybale', {
    build(g, o, w, h, d) {
      const r = rng(31);
      const straw = canvasTex('xStrawT2', 512, 256, (c, cw, ch) => {
        const q = rng(33);
        c.fillStyle = '#b8923e';
        c.fillRect(0, 0, cw, ch);
        const cols = ['#8a6420', '#d9b35a', '#f0d488', '#a67c2c', '#c89e46', '#e6c46c', '#6e4e18'];
        c.lineCap = 'round';
        for (let i = 0; i < 4200; i++) {
          c.strokeStyle = cols[(q() * cols.length) | 0];
          c.lineWidth = 0.8 + q() * 1.8;
          const x = q() * cw, y = q() * ch, a = (q() - 0.5) * 0.7 + (q() < 0.08 ? 1.3 : 0), l = 10 + q() * 34;
          [-cw, 0].forEach((dx) => {
            c.beginPath();
            c.moveTo(x + dx, y);
            c.quadraticCurveTo(x + dx + l / 2, y + Math.sin(a) * l * 0.5 + q() * 4 - 2, x + dx + Math.cos(a) * l, y + Math.sin(a) * l);
            c.stroke();
          });
        }
      }, [1, 1]);
      const inW = w - 1.6, inH = h - 1.2, inD = d - 1.6;
      const geo = new T.BoxGeometry(inW, inH, inD, 28, 12, 14);
      const p = geo.attributes.position, v = V();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const ex = Math.abs(v.x) / (inW / 2), ey = Math.abs(v.y) / (inH / 2), ez = Math.abs(v.z) / (inD / 2);
        const round = (ex > 0.9 && ey > 0.8) || (ex > 0.9 && ez > 0.8) || (ey > 0.8 && ez > 0.8) ? 0.93 : 1;
        // pinched where the twine goes round
        const tie = 1 - 0.07 * Math.exp(-Math.pow((Math.abs(v.x) - w * 0.25) / 0.9, 2));
        const lump = 1 + (fbm(v.x * 0.45, v.y * 0.45 + 7, v.z * 0.45) - 0.5) * 0.16;
        p.setXYZ(i, v.x * round * (ex > 0.99 ? lump : 1), v.y * round * tie * lump, v.z * round * tie * lump);
      }
      geo.computeVertexNormals();
      add(g, geo, std(0xffffff, 0.95, 0, { key: 'xStraw2', map: straw, bumpMap: straw, bumpScale: 2.4 }), 0, inH / 2 + 0.2, 0);
      // loose stalks standing out all over
      const m = Builder();
      const cols = [0xd9b35a, 0xf0d488, 0xa67c2c, 0xc89e46, 0x8a6420];
      for (let i = 0; i < 1500; i++) {
        const face = r(), at = V((r() - 0.5) * inW, r() * inH + 0.2, (r() - 0.5) * inD), n = V();
        if (face < 0.34) { at.y = inH + 0.15; n.set(0, 1, 0); }
        else if (face < 0.62) { at.z = inD / 2 - 0.05; n.set(0, 0, 1); }
        else if (face < 0.86) { at.z = -inD / 2 + 0.05; n.set(0, 0, -1); }
        else { const s = r() < 0.5 ? -1 : 1; at.x = (s * inW) / 2; n.set(s, 0, 0); }
        const along = Math.abs(n.x) > 0.5 ? V(1, (r() - 0.5) * 1.6, (r() - 0.5) * 1.6).multiply(V(n.x, 1, 1)) : V(r() < 0.5 ? -1 : 1, (r() - 0.5) * 0.7, (r() - 0.5) * 0.7).addScaledVector(n, 0.15 + r() * 0.3);
        along.normalize();
        const length = 0.9 + r() * 2.4;
        const end = at.clone().addScaledVector(along, length);
        end.set(clamp(end.x, -w / 2, w / 2), clamp(end.y, 0.05, h), clamp(end.z, -d / 2, d / 2));
        const side = V().crossVectors(along, n).normalize().multiplyScalar(0.07);
        const c = col(cols[(r() * cols.length) | 0]).multiplyScalar(0.8 + r() * 0.4);
        const a = m.vert(at.clone().add(side), n, 0, 0, c), b = m.vert(at.clone().sub(side), n, 0, 0, c), e = m.vert(end, n, 0, 0, c);
        m.tri(a, b, e);
        m.tri(a, e, b);
      }
      m.mesh(g, std(0xffffff, 0.8, 0, { key: 'xStalk', vertexColors: true }), false);
      const twine = std(0x7a5a2a, 0.9, 0, { key: 'xTwine' });
      [-w * 0.25, w * 0.25].forEach((x) => {
        const hz = inD * 0.475, hy = inH * 0.93;
        const loop = [[x, hy, -hz], [x, hy + 0.25, 0], [x, hy, hz], [x, inH * 0.5, hz + 0.15], [x, 0.4, hz], [x, 0.25, 0], [x, 0.4, -hz], [x, inH * 0.5, -hz - 0.15]];
        add(g, new T.TubeGeometry(new T.CatmullRomCurve3(loop.map((q) => V(...q)), true), 80, 0.24, 6, true), twine);
      });
    },
  });

  /* ---------------------------------------------------------------- cactus */

  // a ribbed stem along a curve, with tufts of spines down every rib
  function ribbed(m, spines, pts, rad, r, ribs = 11) {
    const curve = new T.CatmullRomCurve3(pts);
    const seg = 40, radial = ribs * 6;
    const frames = curve.computeFrenetFrames(seg, false);
    const length = curve.getLength();
    const dark = col(0x2c4f26), light = col(0x6f9a4a);
    const rows = [];
    const at = (i, a) => frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const p = curve.getPointAt(t);
      // a rounded tip, and a little narrower at the foot
      const tip = t > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.88) / 0.12, 2))) : 1;
      const rr = rad * tip * (0.9 + 0.1 * Math.min(1, t * 4));
      const row = [];
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * TAU;
        const rib = Math.pow(Math.abs(Math.cos((a * ribs) / 2)), 0.6);
        const dir = at(i, a);
        const c = dark.clone().lerp(light, rib).multiplyScalar(0.9 + noise3(j * 0.3, t * 20, 1) * 0.2);
        row.push(m.vert(p.clone().addScaledVector(dir, rr * (0.83 + 0.2 * rib)), dir, 0, 0, c));
      }
      rows.push(row);
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) m.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
    const spine = col(0xf1e4b0), pad = col(0xcdb878);
    const steps = Math.max(4, Math.round(length / 2.2));
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const i = Math.round(t * seg), p = curve.getPointAt(t);
      const tip = t > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.88) / 0.12, 2))) : 1;
      for (let k = 0; k < ribs; k++) {
        const a = (k / ribs) * TAU;
        const dir = at(i, a);
        const root = p.clone().addScaledVector(dir, rad * tip * 1.02);
        for (let q = 0; q < 4; q++) {
          const out = dir.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.3)).normalize();
          const end = root.clone().addScaledVector(out, 0.45 + r() * 0.55);
          const side = V().crossVectors(out, V(0.3, 1, 0.2)).normalize().multiplyScalar(0.045);
          const x = spines.vert(root.clone().add(side), dir, 0, 0, pad), y = spines.vert(root.clone().sub(side), dir, 0, 0, pad), z = spines.vert(end, dir, 0, 0, spine);
          spines.tri(x, y, z);
          spines.tri(x, z, y);
        }
      }
    }
  }

  S.define('cactus', {
    build(g, o, w, h, d) {
      const r = rng(91), R = Math.min(w / 2, d * 0.85) - 0.3;
      const ph = Math.min(13, h * 0.18);
      const y0 = pot(g, Math.min(d / 2 - 0.3, w * 0.3), ph, 'terra');
      const m = Builder(), spines = Builder();
      const cr = Math.min(R * 0.28, d * 0.2);
      ribbed(m, spines, [V(0, y0 - 1, 0), V(0.3, h * 0.45, 0), V(0, h * 0.72, 0), V(0, h - 0.4, 0)], cr, r, 13);
      // two arms: out, then up
      const x = w / 2 - cr * 0.85 - 0.8;
      [[-1, 0.4, 0.78], [1, 0.54, 0.9]].forEach(([s, y, top]) => {
        ribbed(m, spines, [V(s * cr * 0.5, h * y, 0), V(s * x * 0.7, h * y + 1, 0), V(s * x, h * y + x * 0.42, 0), V(s * x * 1.02, h * (y + top) * 0.52, 0), V(s * x, h * top, 0)], cr * 0.72, r, 11);
      });
      m.mesh(g, std(0xffffff, 0.66, 0, { key: 'xCactus2', vertexColors: true, envMapIntensity: 0.5 }));
      spines.mesh(g, std(0xffffff, 0.6, 0, { key: 'xSpine', vertexColors: true }), false);
    },
  });

  /* -------------------------------------------------------------- flamingo */

  let flamingoGeo = null;
  // units: the bird about 20 long and 40 tall, facing +z
  function flamingoParts() {
    if (flamingoGeo) return flamingoGeo;
    const bodySdf = (x0, y, z) => {
      const x = Math.abs(x0);
      // an egg of a body, tipped, with a tail and folded wings
      const c = Math.cos(0.22), s = Math.sin(0.22);
      const by = (y - 24) * c - z * s, bz = z * c + (y - 24) * s;
      let q = ell(x, by, bz, 3.6, 4.2, 6.4);
      q = join(q, ell(x, by + 0.2, bz + 6.0, 1.3, 1.1, 3.6), 1.6);
      q = join(q, ell(x - 2.7, by - 0.7, bz + 1.4, 1.2, 2.9, 5.6), 0.35);
      // the neck, in its S
      q = join(q, chain(x0, y, z, [[0, 25.5, 4.2], [0, 28.6, 6.8], [0, 31.6, 6.2], [0, 33.4, 4.3], [0, 35.8, 4.0], [0, 37.4, 5.4]], 1.0), 1.5);
      q = join(q, ell(x, y - 37.9, z - 6.0, 1.5, 1.45, 1.95), 0.6);
      return q;
    };
    const pink = col(0xf47fa4), pale = col(0xfbb3c6), deep = col(0xdc4e80);
    const body = surface(bodySdf, [-4.8, 17, -11], [4.8, 41, 9.5], 0.3, (p, n) => {
      const a = fbm(p.x * 0.6, p.y * 0.35, p.z * 0.6);
      const c = pink.clone().lerp(pale, clamp(-n.y * 0.6 + (a - 0.5) * 3 + (p.y > 30 ? 0.3 : 0), 0, 1));
      // long flight feathers on the wing and tail
      if (p.y < 27 && Math.abs(p.x) > 2.2 && n.y > -0.5) c.lerp(deep, clamp((noise3(p.y * 2.6 + p.z * 0.7, p.x, p.z * 0.25) - 0.35) * 2, 0, 1));
      if (p.z < -6.5) c.lerp(deep, clamp((-6.5 - p.z) * 0.5, 0, 0.8));
      return c;
    });
    return (flamingoGeo = body);
  }

  S.define('flamingo', {
    build(g, o, w, h, d) {
      const k = Math.min(h / 40, w / 9.6, d / 20.5);
      const tall = h / k;
      const bird = new T.Group();
      bird.scale.setScalar(k);
      bird.position.z = 0.8 * k;
      g.add(bird);
      // the body sits at the top of the legs, however tall it is made
      const up = new T.Group();
      up.position.y = tall - 39.6;
      bird.add(up);
      add(up, flamingoParts(), std(0xffffff, 0.55, 0, { key: 'xFlam', vertexColors: true }));
      // beak: pink root, bent down to a black tip
      const beak = Builder();
      limb(beak, [V(0, 37.9, 7.4), V(0, 37.6, 8.6), V(0, 36.9, 9.4)], 0.66, 0.46, { seg: 8, radial: 12, knob: 0, tint: 0xf2d6c4 });
      limb(beak, [V(0, 36.9, 9.4), V(0, 36.0, 9.7), V(0, 34.9, 9.55)], 0.47, 0.06, { seg: 8, radial: 12, knob: 0, tint: 0x1c1618 });
      beak.mesh(up, std(0xffffff, 0.35, 0, { key: 'xBeak', vertexColors: true }));
      const eye = std(0x121010, 0.1, 0.2, { key: 'xEye' });
      const iris = std(0xf0b818, 0.2, 0, { key: 'xIris' });
      [-1, 1].forEach((s) => {
        add(up, new T.SphereGeometry(0.34, 14, 10), iris, s * 1.3, 38.35, 6.7);
        add(up, new T.SphereGeometry(0.17, 10, 8), eye, s * 1.56, 38.35, 6.85);
      });
      // one leg straight, the other tucked up
      const leg = Builder();
      const hipY = tall - 39.6 + 20.6;
      const line = (pts, r0, r1) => limb(leg, pts.map((p) => V(...p)), r0, r1, { seg: 8, radial: 10, knob: 0, tint: 0xe8688a });
      line([[0.9, hipY, -0.3], [1.0, hipY * 0.55, -1.0]], 0.42, 0.36);
      line([[1.0, hipY * 0.55, -1.0], [1.0, 0.9, 0]], 0.36, 0.34);
      line([[-0.9, hipY, -0.3], [-1.1, hipY - 5.5, -2.4]], 0.42, 0.34);
      line([[-1.1, hipY - 5.5, -2.4], [-0.3, hipY - 2.6, 1.6]], 0.32, 0.26);
      [[2.6, 2.8], [1.0, 3.4], [-0.8, 2.8], [1.0, -1.4]].forEach(([x, z]) => line([[1.0, 0.9, 0], [x, 0.3, z]], 0.3, 0.14));
      [[-0.3, 3.4], [0.6, 3.0], [-1.2, 3.1]].forEach(([x, z]) => line([[-0.3, hipY - 2.6, 1.6], [x, hipY - 4.0, z]], 0.22, 0.1));
      [[1.0, hipY * 0.55, -1.0], [-1.1, hipY - 5.5, -2.4]].forEach((p) => add(bird, new T.SphereGeometry(0.55, 12, 10), std(0xe8688a, 0.5, 0, { key: 'xKnee' }), ...p));
      leg.mesh(bird, std(0xffffff, 0.45, 0, { key: 'xLegF', vertexColors: true }));
    },
  });
  // the skeleton faces the singer, so its library tile is taken from that side
  Object.assign(S.registry.skelstand, { faceBack: true, frame: 'model' });
})();
