/*
 * Extras: trees, plants and rocks (Mike, 31 Dec: more of them, and realistic).
 * All drawn by code, original art: trunks and branches are tapered tubes,
 * leaves are small cut-out pictures of sprigs painted on a canvas, rocks are
 * knocked-about balls with flat breaks in them. Sizes in inches; every piece
 * stays inside its footprint, so it can be moved and resized like anything else.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, add, cyl, lathe, sphere, canvasTex, M, rng } = S.util;
  const PI = Math.PI, TAU = PI * 2;
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const col = (hex) => new T.Color(hex);

  /* ------------------------------------------------------------ building */

  // collects the triangles of one material into a single geometry
  function Builder() {
    const P = [], N = [], U = [], C = [], I = [];
    return {
      vert(p, n, u, v, c) {
        P.push(p.x, p.y, p.z);
        N.push(n.x, n.y, n.z);
        U.push(u, v);
        C.push(c.r, c.g, c.b);
        return P.length / 3 - 1;
      },
      tri(a, b, c) { I.push(a, b, c); },
      quad(a, b, c, d) { I.push(a, b, c, a, c, d); },
      // both faces of one card, lit the same way
      two(a, b, c, d) { I.push(a, b, c, a, c, d, a, c, b, a, d, c); },
      mesh(g, mat, shadow = true) {
        if (!I.length) return null;
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
        geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
        geo.setIndex(I);
        if (!shadow) geo.userData.noShadow = true;
        return add(g, geo, mat);
      },
    };
  }

  const hash = (x, y, z) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function noise3(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const s = (t) => t * t * (3 - 2 * t);
    const u = s(x - xi), v = s(y - yi), w = s(z - zi);
    const at = (a, b, c) => hash(xi + a, yi + b, zi + c);
    return lerp(
      lerp(lerp(at(0, 0, 0), at(1, 0, 0), u), lerp(at(0, 1, 0), at(1, 1, 0), u), v),
      lerp(lerp(at(0, 0, 1), at(1, 0, 1), u), lerp(at(0, 1, 1), at(1, 1, 1), u), v), w);
  }
  const fbm = (x, y, z, oct = 4) => {
    let s = 0, a = 0.5, f = 1;
    for (let i = 0; i < oct; i++) {
      s += a * noise3(x * f, y * f, z * f);
      f *= 2.03;
      a *= 0.5;
    }
    return s / (1 - Math.pow(0.5, oct));
  };
  // any direction, evenly
  const anyDir = (r) => {
    const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z);
    return V(s * Math.cos(a), z, s * Math.sin(a));
  };

  /* ------------------------------------------------------------ pictures */

  // a cut-out picture (leaves, needles, flames): clear where nothing is painted,
  // with a leaf colour carried into the clear pixels so the edges stay clean
  const cutCache = new Map();
  function cutout(key, w, h, base, draw) {
    let t = cutCache.get(key);
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    draw(g, w, h);
    const d = g.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h * 4);
    const br = (base >> 16) & 255, bg = (base >> 8) & 255, bb = base & 255;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 4, a = d[i + 3];
        out[j] = a < 8 ? br : d[i];
        out[j + 1] = a < 8 ? bg : d[i + 1];
        out[j + 2] = a < 8 ? bb : d[i + 2];
        out[j + 3] = a;
      }
    t = new T.DataTexture(out, w, h, T.RGBAFormat);
    t.colorSpace = T.SRGBColorSpace;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    t.userData = { shared: true };
    cutCache.set(key, t);
    return t;
  }
  const shade = (h, k) => {
    const n = parseInt(h.slice(1), 16);
    const f = (v) => clamp(Math.round(v * k), 0, 255);
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };
  // one leaf, painted from its stalk at (x, y) toward angle a
  function paintLeaf(c, x, y, a, len, wid, colr, o = {}) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    if (o.lobed) {
      const n = 26;
      const at = (t) => wid * Math.sin(PI * Math.pow(t, 0.8)) * (0.72 + 0.34 * Math.abs(Math.sin(t * PI * 4.2)));
      for (let i = 1; i <= n; i++) c.lineTo((i / n) * len, at(i / n));
      for (let i = n - 1; i >= 0; i--) c.lineTo((i / n) * len, -at(i / n));
    } else {
      const tip = o.tip || 0.68;
      c.bezierCurveTo(len * 0.2, wid * 1.25, len * tip, wid * 0.85, len, 0);
      c.bezierCurveTo(len * tip, -wid * 0.85, len * 0.2, -wid * 1.25, 0, 0);
    }
    c.closePath();
    const gr = c.createLinearGradient(0, -wid, 0, wid);
    gr.addColorStop(0, shade(colr, 1.16));
    gr.addColorStop(0.48, colr);
    gr.addColorStop(0.52, shade(colr, 0.84));
    gr.addColorStop(1, shade(colr, 0.7));
    c.fillStyle = gr;
    c.fill();
    c.strokeStyle = o.vein || 'rgba(225,238,170,0.45)';
    c.lineWidth = Math.max(1, wid * 0.08);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(len * 0.9, 0);
    c.stroke();
    if (wid > 14) {
      c.lineWidth = 1;
      for (let i = 1; i < 5; i++) {
        [-1, 1].forEach((s) => {
          c.beginPath();
          c.moveTo((i / 5.5) * len, 0);
          c.lineTo((i / 5.5) * len + len * 0.14, s * wid * 0.55);
          c.stroke();
        });
      }
    }
    c.restore();
  }
  // a twig with leaves up it, its stalk at the bottom middle of the picture
  function paintSprig(c, w, h, o) {
    const r = rng(o.seed || 5);
    const pick = () => o.cols[(r() * o.cols.length) | 0];
    const bend = (r() - 0.5) * 26;
    const at = (t) => [w / 2 + bend * Math.sin(t * PI), h - 4 - t * (h - 8 - o.len)];
    c.strokeStyle = o.twig || '#4a3a26';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(...at(0));
    for (let i = 1; i <= 10; i++) c.lineTo(...at(i / 10));
    c.stroke();
    for (let i = 0; i < o.n; i++) {
      const t = 0.14 + 0.82 * (i / Math.max(1, o.n - 1));
      const [x, y] = at(t);
      const a = -PI / 2 + (i % 2 ? 1 : -1) * (0.45 + r() * 0.85);
      paintLeaf(c, x, y, a, o.len * (0.78 + r() * 0.3), o.wid * (0.8 + r() * 0.35), pick(), o);
    }
    paintLeaf(c, ...at(1), -PI / 2 + (r() - 0.5) * 0.5, o.len, o.wid, pick(), o);
  }

  const SPRIG = {
    oak: () => cutout('xOak', 256, 256, 0x46682a, (c, w, h) => paintSprig(c, w, h, { n: 12, len: 74, wid: 25, lobed: true, cols: ['#4a6e2b', '#587f31', '#3d5f22', '#678f39', '#52772c'] })),
    leafy: () => cutout('xLeafy', 256, 256, 0x366023, (c, w, h) => paintSprig(c, w, h, { n: 13, len: 66, wid: 22, seed: 8, cols: ['#356124', '#447530', '#2c5420', '#54883a', '#3d6c2a'] })),
    birch: () => cutout('xBirch', 256, 256, 0x7f9a34, (c, w, h) => paintSprig(c, w, h, { n: 19, len: 44, wid: 18, tip: 0.75, seed: 3, twig: '#5a4a34', cols: ['#7e9c36', '#92b140', '#6c8a2c', '#a9c150', '#86a53b'] })),
    olive: () => cutout('xOlive', 256, 256, 0x7b8862, (c, w, h) => paintSprig(c, w, h, { n: 22, len: 62, wid: 8.5, seed: 4, twig: '#7a7058', vein: 'rgba(210,220,190,0.6)', cols: ['#6c7a50', '#8b976c', '#a7b194', '#5c6a44', '#7f8c66'] })),
    pine: () => cutout('xPine', 256, 256, 0x284a2c, (c, w, h) => {
      const r = rng(9);
      const cols = ['#1f4026', '#2b5232', '#386440', '#497847', '#1b3522', '#315a34'];
      c.lineCap = 'round';
      c.strokeStyle = '#4a3424';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(w / 2, h - 3);
      c.lineTo(w / 2, 20);
      c.stroke();
      for (let i = 0; i < 300; i++) {
        const t = i / 300, y = h - 8 - t * (h - 34), side = i % 2 ? 1 : -1;
        const a = -PI / 2 + side * (0.45 + r() * 0.75);
        const len = (44 + r() * 34) * (1 - t * 0.45);
        c.strokeStyle = cols[(r() * cols.length) | 0];
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(w / 2, y);
        c.lineTo(w / 2 + Math.cos(a) * len * 1.25, y + Math.sin(a) * len * 0.8);
        c.stroke();
      }
    }),
    blossom: () => cutout('xBlossom', 256, 256, 0xf0b8c8, (c, w, h) => {
      const r = rng(12);
      for (let i = 0; i < 9; i++) {
        const a = r() * TAU;
        paintLeaf(c, w / 2, h / 2, a, 70 + r() * 40, 14, r() < 0.5 ? '#6d7f34' : '#8a6a3a');
      }
      const pinks = ['#f6c0d0', '#fcdce6', '#ee9fb9', '#fff0f4', '#f3b0c4'];
      for (let i = 0; i < 44; i++) {
        const a = r() * TAU, rr = Math.sqrt(r()) * w * 0.38;
        const x = w / 2 + Math.cos(a) * rr, y = h / 2 + Math.sin(a) * rr;
        const R = 15 + r() * 10, turn = r() * TAU;
        const pink = pinks[(r() * pinks.length) | 0];
        for (let p = 0; p < 5; p++) {
          const pa = turn + (p / 5) * TAU;
          c.fillStyle = shade(pink, p % 2 ? 1 : 0.94);
          c.beginPath();
          c.ellipse(x + Math.cos(pa) * R * 0.48, y + Math.sin(pa) * R * 0.48, R * 0.5, R * 0.38, pa, 0, TAU);
          c.fill();
        }
        c.fillStyle = '#c35a78';
        c.beginPath();
        c.arc(x, y, R * 0.17, 0, TAU);
        c.fill();
        c.fillStyle = '#e9b83a';
        for (let s = 0; s < 4; s++) c.fillRect(x + (r() - 0.5) * R * 0.5, y + (r() - 0.5) * R * 0.5, 2.5, 2.5);
      }
    }),
    willow: () => cutout('xWillow', 64, 256, 0x86a23c, (c, w, h) => {
      const r = rng(21);
      const cols = ['#86a23c', '#9ab84a', '#6f8c30', '#b0c85c'];
      c.strokeStyle = '#7d7a3a';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(w / 2, 0);
      c.lineTo(w / 2, h - 30);
      c.stroke();
      for (let y = 6; y < h - 36; y += 7) {
        const side = (y / 7) % 2 ? 1 : -1;
        paintLeaf(c, w / 2, y, PI / 2 - side * (0.25 + r() * 0.35), 30 + r() * 12, 5.5, cols[(r() * 4) | 0]);
      }
    }),
    box: () => cutout('xBoxwood', 256, 256, 0x35622a, (c, w, h) => {
      const r = rng(17);
      const cols = ['#2f5a24', '#427a30', '#56913c', '#27491d', '#38692a'];
      for (let i = 0; i < 420; i++) {
        const a = r() * TAU, rr = Math.sqrt(r()) * (w / 2 - 20);
        paintLeaf(c, w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr, r() * TAU, 17 + r() * 8, 8, cols[(r() * cols.length) | 0]);
      }
    }),
    ivy: () => cutout('xIvy', 256, 256, 0x2f5a26, (c, w, h) => {
      const r = rng(23);
      c.strokeStyle = '#4c5a2a';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(10, h - 10);
      c.bezierCurveTo(w * 0.4, h * 0.5, w * 0.6, h * 0.7, w - 20, 20);
      c.stroke();
      const cols = ['#2c5624', '#3a6b2e', '#4b8038', '#24461c'];
      for (let i = 0; i < 14; i++) {
        const x = 40 + r() * (w - 80), y = 40 + r() * (h - 80), a = r() * TAU, s = 26 + r() * 14;
        const colr = cols[(r() * 4) | 0];
        [-1.05, 0, 1.05].forEach((k) => paintLeaf(c, x, y, a + k, s * (k ? 0.82 : 1.15), s * 0.36, colr, { tip: 0.6 }));
      }
    }),
    bamboo: () => cutout('xBamboo', 256, 256, 0x5c8634, (c, w, h) => {
      const r = rng(29);
      const cols = ['#557f2e', '#6c9a3c', '#86b04a', '#436a24'];
      c.strokeStyle = '#8a9a48';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(w / 2, h - 4);
      c.lineTo(w / 2, h * 0.45);
      c.stroke();
      for (let i = 0; i < 9; i++) {
        const y = h - 30 - (i / 9) * h * 0.55;
        const a = -PI / 2 + (i % 2 ? 1 : -1) * (0.35 + r() * 1.15);
        paintLeaf(c, w / 2, y, a, 80 + r() * 36, 9 + r() * 3, cols[(r() * 4) | 0], { tip: 0.55 });
      }
    }),
  };

  const leafMat = (kind) => M('xLeaf-' + kind, () => new T.MeshStandardMaterial({
    map: SPRIG[kind](), vertexColors: true, alphaTest: 0.42, roughness: 0.74, metalness: 0, envMapIntensity: 0.55,
  }));

  // a sprig card: stalk at `base`, growing along `up`, `side` across, a little
  // folded down its middle, lit as if it faced `n`
  function card(m, base, up, side, w, h, n, c, fold = 0.16) {
    const face = V().crossVectors(side, up).normalize();
    const ids = [];
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 3; i++) {
        const p = base.clone().addScaledVector(up, j * h).addScaledVector(side, (i / 2 - 0.5) * w);
        if (i === 1) p.addScaledVector(face, fold * w);
        ids.push(m.vert(p, n, i / 2, j, c));
      }
    m.two(ids[0], ids[1], ids[4], ids[3]);
    m.two(ids[1], ids[2], ids[5], ids[4]);
  }
  // a card round p growing along dir, turned at random about itself
  function sprigAt(m, p, dir, size, n, c, r, fold) {
    const up = dir.clone().normalize();
    const side = anyDir(r);
    side.addScaledVector(up, -side.dot(up)).normalize();
    card(m, p.clone().addScaledVector(up, -size * 0.45), up, side, size, size, n, c, fold);
  }

  // leaves over a rounded crown: bunches on the twig ends, then a loose shell
  function foliage(m, r, { centre, radii, tips, perTip = 5, fill = 300, size, tint = 0xffffff, low = -0.55 }) {
    const base = col(tint);
    const rel = (p) => V((p.x - centre.x) / radii.x, (p.y - centre.y) / radii.y, (p.z - centre.z) / radii.z);
    const lit = (p) => {
      const q = rel(p), d = Math.min(1.1, q.length());
      const n = q.clone().normalize().multiplyScalar(0.8).add(V(0, 0.6, 0)).normalize();
      const k = (0.48 + 0.52 * clamp((d - 0.35) / 0.65, 0, 1)) * (0.74 + 0.26 * clamp(q.y * 0.6 + 0.6, 0, 1)) * (0.84 + r() * 0.34);
      return { n, c: base.clone().multiplyScalar(k) };
    };
    const keep = (p) => {
      const q = rel(p), d = q.length();
      if (d > 1) p.set(centre.x + (q.x / d) * radii.x, centre.y + (q.y / d) * radii.y, centre.z + (q.z / d) * radii.z);
      return p;
    };
    tips.forEach((t) => {
      for (let i = 0; i < perTip; i++) {
        const p = keep(t.clone().addScaledVector(anyDir(r), size * 0.7 * r()));
        const dir = anyDir(r).add(V(0, 0.45, 0));
        const { n, c } = lit(p);
        sprigAt(m, p, dir, size * (0.75 + r() * 0.45), n, c, r);
      }
    });
    for (let i = 0; i < fill; i++) {
      const d = anyDir(r);
      if (d.y < low) d.y = -d.y * 0.5;
      const k = 0.6 + 0.4 * Math.sqrt(r());
      const p = V(centre.x + d.x * radii.x * k, centre.y + d.y * radii.y * k, centre.z + d.z * radii.z * k);
      const { n, c } = lit(p);
      sprigAt(m, p, anyDir(r).add(d), size * (0.75 + r() * 0.45), n, c, r);
    }
  }

  // leaves in soft clumps round the limb ends, so a crown has light and shade
  function clumps(m, r, { centre, radii, list, per, size, spread = 1.15, tint = 0xffffff }) {
    const base = col(tint);
    const rel = (p) => V((p.x - centre.x) / radii.x, (p.y - centre.y) / radii.y, (p.z - centre.z) / radii.z);
    list.forEach((t) => {
      const cr = size * spread * (0.85 + r() * 0.4);
      for (let i = 0; i < per; i++) {
        const d = anyDir(r);
        if (d.y < -0.45) d.y *= -0.6;
        const k = 0.45 + 0.55 * Math.sqrt(r());
        const p = V(t.x + d.x * cr * k, t.y + d.y * cr * k * 0.72, t.z + d.z * cr * k);
        const q = rel(p), len = q.length();
        if (len > 1) p.set(centre.x + (q.x / len) * radii.x, centre.y + (q.y / len) * radii.y, centre.z + (q.z / len) * radii.z);
        const n = d.clone().multiplyScalar(0.75).addScaledVector(q.normalize(), 0.45).add(V(0, 0.55, 0)).normalize();
        const light = (0.5 + 0.5 * clamp(d.y * 0.75 + 0.5, 0, 1)) * (0.6 + 0.4 * clamp(len * 1.1, 0, 1)) * (0.86 + r() * 0.3);
        sprigAt(m, p, anyDir(r).add(d), size * (0.72 + r() * 0.45), n, base.clone().multiplyScalar(light), r);
      }
    });
  }

  /* ---------------------------------------------------------------- bark */

  const barkTex = (kind) => canvasTex('xBarkT-' + kind, 256, 512, (c, w, h) => {
    const r = rng(kind.length * 31 + kind.charCodeAt(0));
    const base = { oak: '#6a5644', pine: '#74503a', birch: '#e2ddd2', olive: '#857a68', dark: '#4a3b33', palm: '#8d6d48', pale: '#8a7a66' }[kind];
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    const wrap = (fn) => [-w, 0, w].forEach((dx) => fn(dx));
    if (kind === 'birch') {
      for (let i = 0; i < 260; i++) {
        const x = r() * w, y = r() * h, l = 6 + r() * 34;
        c.fillStyle = `rgba(60,52,44,${0.18 + r() * 0.5})`;
        wrap((dx) => c.fillRect(x + dx, y, l, 1 + r() * 2.6));
      }
      for (let i = 0; i < 16; i++) {
        const x = r() * w, y = r() * h, l = 14 + r() * 40, t = 6 + r() * 16;
        c.fillStyle = 'rgba(32,28,26,0.88)';
        wrap((dx) => {
          c.beginPath();
          c.moveTo(x + dx - l, y);
          c.quadraticCurveTo(x + dx, y - t, x + dx + l, y);
          c.quadraticCurveTo(x + dx, y + t * 0.45, x + dx - l, y);
          c.fill();
        });
      }
    } else if (kind === 'palm') {
      for (let y = 0; y < h; y += 30) {
        for (let x = 0; x < w; x += 32) {
          const dy = r() * 6;
          c.fillStyle = 'rgba(52,34,18,0.75)';
          c.beginPath();
          c.moveTo(x, y + 4 + dy);
          c.quadraticCurveTo(x + 16, y + 20 + dy, x + 32, y + 4 + dy);
          c.quadraticCurveTo(x + 16, y + 12 + dy, x, y + 4 + dy);
          c.fill();
          c.strokeStyle = 'rgba(222,190,140,0.55)';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(x, y + dy);
          c.quadraticCurveTo(x + 16, y + 15 + dy, x + 32, y + dy);
          c.stroke();
        }
      }
    } else {
      const deep = kind === 'olive' ? 0.45 : 0.62;
      for (let i = 0; i < 130; i++) {
        let x = r() * w, y = r() * h;
        const len = 40 + r() * 150, lw = 2 + r() * (kind === 'oak' ? 7 : 4);
        const path = [[x, y]];
        for (let s = 0; s < len; s += 12) path.push([(x += (r() - 0.5) * 9), (y += 12)]);
        const draw = (off, style, width) => wrap((dx) => {
          c.strokeStyle = style;
          c.lineWidth = width;
          c.beginPath();
          path.forEach(([px, py], k) => (k ? c.lineTo(px + dx + off, py) : c.moveTo(px + dx + off, py)));
          c.stroke();
        });
        draw(0, `rgba(22,14,8,${deep * (0.6 + r() * 0.5)})`, lw);
        draw(lw * 0.8, `rgba(235,212,180,${0.12 + r() * 0.2})`, lw * 0.6);
      }
    }
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = r() < 0.55 ? `rgba(0,0,0,${r() * 0.28})` : `rgba(255,240,220,${r() * 0.18})`;
      c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 3);
    }
  }, [1, 1]);
  const barkMat = (kind) => M('xBarkM-' + kind, () => new T.MeshStandardMaterial({
    map: barkTex(kind), bumpMap: barkTex(kind), bumpScale: 2, vertexColors: true, roughness: 0.93, metalness: 0, envMapIntensity: 0.45,
  }));

  // a tapered, slightly knobbly limb along a smooth curve, bark running up it
  function limb(m, pts, r0, r1, { seg = 8, radial = 8, knob = 0.14, tint = 0xffffff, v0 = 0 } = {}) {
    const curve = new T.CatmullRomCurve3(pts);
    const frames = curve.computeFrenetFrames(seg, false);
    const len = curve.getLength();
    const reps = Math.max(1, Math.round((TAU * r0) / 16));
    const base = col(tint);
    const rows = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const p = curve.getPointAt(t), rad = lerp(r0, r1, t);
      const row = [];
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * TAU, k = j % radial;
        const dir = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
        const lump = 1 + knob * (noise3(k * 1.9 + r0 * 7, t * len * 0.19, r1 * 9) - 0.5) * 2;
        row.push(m.vert(p.clone().addScaledVector(dir, rad * lump), dir, (j / radial) * reps, v0 + (t * len) / 30, base));
      }
      rows.push(row);
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) m.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
    return curve;
  }
  // roots flaring out of the foot of a trunk
  function roots(m, r, at, rad, n = 6) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r() * 0.6, k = 1.55 + r() * 0.5;
      const c = Math.cos(a), s = Math.sin(a);
      limb(m, [V(c * rad * 0.3, at + rad * 2, s * rad * 0.3), V(c * rad * 0.92, at + rad * 0.5, s * rad * 0.92), V(c * rad * k, at - 0.1, s * rad * k)], rad * 0.64, rad * 0.16, { seg: 6, radial: 9, knob: 0.25 });
    }
  }

  /* ----------------------------------------------------------- planters */

  const terra = () => canvasTex('xTerraT', 256, 128, (c, w, h) => {
    const r = rng(41);
    c.fillStyle = '#b4633a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = r() < 0.5 ? `rgba(90,40,20,${r() * 0.35})` : `rgba(255,220,190,${r() * 0.28})`;
      c.beginPath();
      c.arc(r() * w, r() * h, r() * 3, 0, TAU);
      c.fill();
    }
  }, [2, 1]);
  const soilTex = () => canvasTex('xSoilT', 128, 128, (c, w, h) => {
    const r = rng(43);
    c.fillStyle = '#3a291c';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = ['#1d130c', '#4a3524', '#6b523a', '#2a1d12', '#8a7458'][(r() * r() * 5) | 0];
      c.beginPath();
      c.arc(r() * w, r() * h, 0.6 + r() * 2.2, 0, TAU);
      c.fill();
    }
  });
  const soil = () => std(0xffffff, 1, 0, { key: 'xSoil2', map: soilTex() });
  const potMat = (kind) => (kind === 'white' ? std(0xe8e5de, 0.32, 0, { key: 'xPotW' })
    : kind === 'dark' ? std(0x2c2d30, 0.5, 0.15, { key: 'xPotD' })
      : std(0xffffff, 0.85, 0, { key: 'xPotT', map: terra(), bumpMap: terra(), bumpScale: 0.6 }));
  // a plant pot with a rim and soil in it; returns the soil height
  function pot(g, r, ph, kind = 'terra') {
    lathe(g, [[0.001, 0], [r * 0.7, 0], [r * 0.74, ph * 0.04], [r * 0.93, ph * 0.83], [r * 1.0, ph * 0.84], [r * 1.0, ph * 0.985], [r * 0.95, ph], [r * 0.89, ph * 0.985], [r * 0.86, ph * 0.86], [0.001, ph * 0.86]], potMat(kind), 0, 0, 0, 56);
    lathe(g, [[r * 0.88, ph * 0.9], [r * 0.5, ph * 0.925], [0.001, ph * 0.93]], soil(), 0, 0, 0, 40);
    return ph * 0.91;
  }

  /* --------------------------------------------------------------- trees */

  // a broad-crowned tree: trunk, limbs, twigs, then the leaves
  function broadleaf(g, w, h, d, cfg) {
    const r = rng(cfg.seed), R = Math.min(w, d) / 2 - 0.5;
    const wood = Builder(), leaf = Builder();
    const y0 = cfg.base || 0;
    const size = R * cfg.sprig;
    const fork = y0 + (h - y0) * cfg.fork;
    const crownH = h - fork;
    const centre = V(0, h - crownH * 0.53, 0);
    const radii = V(R - size * 0.55, crownH * 0.53 - size * 0.4, R - size * 0.55);
    const r0 = R * cfg.girth;
    const lean = R * 0.05;
    const top = V(-lean * 0.5, fork, lean * 0.4);
    limb(wood, [V(0, y0 - 0.5, 0), V(lean, lerp(y0, fork, 0.5), -lean * 0.2), top], r0, r0 * 0.74, { seg: 12, radial: 16, knob: cfg.knob || 0.16 });
    if (cfg.roots) roots(wood, r, y0, r0);
    const inCrown = (p, k = 0.92) => {
      const q = V((p.x - centre.x) / radii.x, (p.y - centre.y) / radii.y, (p.z - centre.z) / radii.z);
      const len = q.length();
      if (len > k) p.set(centre.x + (q.x / len) * radii.x * k, centre.y + (q.y / len) * radii.y * k, centre.z + (q.z / len) * radii.z * k);
      return p;
    };
    const tips = [];
    for (let i = 0; i < cfg.limbs; i++) {
      const a = (i / cfg.limbs) * TAU + r() * 0.6;
      const up = i === 0 ? 0.95 : 0.05 + r() * 0.7;
      const flat = Math.sqrt(1 - up * up * 0.75);
      const end = V(centre.x + Math.cos(a) * radii.x * 0.8 * flat, centre.y + radii.y * (up * 0.9 - 0.2), centre.z + Math.sin(a) * radii.z * 0.8 * flat);
      const start = top.clone();
      start.y -= r() * (fork - y0) * 0.16;
      const mid = start.clone().lerp(end, 0.45);
      mid.y += crownH * 0.12;
      mid.x += (r() - 0.5) * R * 0.14;
      const c = limb(wood, [start, mid, end], r0 * 0.5, r0 * 0.09, { seg: 10, radial: 9 });
      tips.push(end);
      for (let j = 0; j < 3; j++) {
        const t = 0.34 + j * 0.21 + r() * 0.08;
        const p = c.getPointAt(t);
        const out = p.clone().sub(centre).normalize().add(anyDir(r).multiplyScalar(0.9)).add(V(0, 0.3, 0)).normalize();
        const q = inCrown(p.clone().addScaledVector(out, R * (0.24 + r() * 0.18)));
        const bend = p.clone().lerp(q, 0.5);
        bend.y += R * 0.05;
        limb(wood, [p, bend, q], r0 * 0.3 * (1.15 - t) + 0.2, 0.16, { seg: 5, radial: 6 });
        tips.push(q);
      }
    }
    clumps(leaf, r, { centre, radii, list: tips, per: cfg.perTip, size, tint: cfg.tint });
    foliage(leaf, r, { centre, radii: radii.clone().multiplyScalar(0.8), tips: [], fill: cfg.fill, size, tint: cfg.tint });
    wood.mesh(g, barkMat(cfg.bark));
    leaf.mesh(g, leafMat(cfg.leaf));
  }

  S.define('xoak', {
    build(g, o, w, h) {
      broadleaf(g, w, h, w, { seed: 5, sprig: 0.22, fork: 0.34, girth: 0.095, roots: true, limbs: 8, perTip: 24, fill: 170, bark: 'oak', leaf: 'oak' });
    },
  });
  S.define('xblossom', {
    build(g, o, w, h, d) {
      broadleaf(g, w, h, d, { seed: 14, sprig: 0.19, fork: 0.36, girth: 0.072, roots: true, limbs: 9, perTip: 22, fill: 110, bark: 'dark', leaf: 'blossom', knob: 0.26 });
      // petals that have come down round its foot
      const r = rng(8), m = Builder(), R = Math.min(w, d) / 2 - 2;
      for (let i = 0; i < 260; i++) {
        const a = r() * TAU, k = Math.sqrt(r()) * R, x = Math.cos(a) * k, z = Math.sin(a) * k, t = r() * TAU, s = 0.5 + r() * 0.5;
        const c = col([0xf6c0d0, 0xfcdce6, 0xee9fb9][(r() * 3) | 0]);
        const up = V(0, 1, 0), y = 0.06 + r() * 0.1;
        const q = [0, 1, 2, 3].map((n) => m.vert(V(x + Math.cos(t + n * PI * 0.5) * s * (n % 2 ? 0.6 : 1), y, z + Math.sin(t + n * PI * 0.5) * s * (n % 2 ? 0.6 : 1)), up, 0, 0, c));
        m.quad(q[0], q[3], q[2], q[1]);
      }
      m.mesh(g, std(0xffffff, 0.8, 0, { key: 'xPetal', vertexColors: true }), false);
    },
  });

  S.define('xbirch', {
    build(g, o, w, h, d) {
      const r = rng(19), R = Math.min(w, d) / 2 - 0.5;
      const wood = Builder(), leaf = Builder();
      const size = R * 0.21;
      const tips = [];
      // two or three slim white stems from one foot
      [[-0.07, -0.16, 1, 1], [0.08, 0.2, 0.9, 0.82], [0.02, -0.02, 0.76, 0.66]].forEach(([lx, lz, hk, gk], i) => {
        const top = V(lz * R * 1.6 + lx * R, h * hk - size * 0.6, lx * R * 2.2);
        const c = limb(wood, [V(i ? (i === 1 ? 2.2 : -1.4) : -1.6, -0.5, i === 2 ? 2.2 : 0), V(top.x * 0.3 + (r() - 0.5) * 4, h * hk * 0.45, top.z * 0.35), top], R * 0.07 * gk, 0.25, { seg: 18, radial: 12, knob: 0.08 });
        for (let j = 0; j < 9; j++) {
          const t = 0.42 + j * 0.064;
          const p = c.getPointAt(t);
          const a = j * 2.4 + i * 2 + r();
          const reach = R * (0.62 - Math.abs(t - 0.66) * 0.7) * (0.7 + r() * 0.5);
          const q = V(p.x + Math.cos(a) * reach, p.y + reach * (0.25 + r() * 0.5), p.z + Math.sin(a) * reach);
          const hor = Math.hypot(q.x, q.z), max = R - size * 0.55;
          if (hor > max) { q.x *= max / hor; q.z *= max / hor; }
          q.y = Math.min(q.y, h - size * 0.55);
          limb(wood, [p, p.clone().lerp(q, 0.5).add(V(0, reach * 0.18, 0)), q], 0.55 * gk, 0.12, { seg: 6, radial: 6, knob: 0.05 });
          tips.push(q, p.clone().lerp(q, 0.6).add(V(0, reach * 0.1, 0)));
        }
        tips.push(top);
      });
      const centre = V(0, h * 0.68, 0), radii = V(R - size * 0.55, h * 0.32 - size * 0.55, R - size * 0.55);
      clumps(leaf, r, { centre, radii, list: tips, per: 9, size, spread: 0.85 });
      foliage(leaf, r, { centre, radii, tips: [], fill: 60, size, low: -0.8 });
      wood.mesh(g, barkMat('birch'));
      leaf.mesh(g, leafMat('birch'));
    },
  });

  S.define('xpine', {
    build(g, o, w, h, d) {
      const r = rng(27), R = Math.min(w, d) / 2 - 0.5;
      const wood = Builder(), leaf = Builder();
      const skirt = h * 0.13;
      limb(wood, [V(0, -0.5, 0), V(R * 0.03, h * 0.5, 0), V(0, h - 3, 0)], R * 0.13, 0.35, { seg: 20, radial: 14 });
      roots(wood, r, 0, R * 0.12, 5);
      const step = Math.max(4, h / 26);
      const white = col(0xffffff);
      for (let y = skirt, tier = 0; y < h - step * 0.9; y += step, tier++) {
        const f = (y - skirt) / (h - skirt);
        const L = (R - 3) * Math.pow(1 - f, 0.82) * 0.86 + 3.5;
        const n = f > 0.75 ? 5 : 7;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * TAU + tier * 2.39996 + r() * 0.45;
          const out = V(Math.cos(a), 0, Math.sin(a)), side = V(-out.z, 0, out.x);
          const len = L * (0.82 + r() * 0.2);
          const p0 = V(0, y + (r() - 0.5) * step * 0.6, 0);
          const p1 = p0.clone().addScaledVector(out, len * 0.55).add(V(0, -len * 0.16, 0));
          const p2 = p0.clone().addScaledVector(out, len * 0.95).add(V(0, -len * 0.13, 0));
          const curve = limb(wood, [p0, p1, p2], Math.max(0.3, R * 0.03 * (1 - f)), 0.1, { seg: 5, radial: 5, knob: 0 });
          const sw = Math.max(4.5, L * 0.34);
          for (let s = 0.2; s <= 1.001; s += Math.max(0.16, (sw * 0.55) / len)) {
            const p = curve.getPointAt(Math.min(1, s));
            const dir = out.clone().add(V(0, -0.18 + s * 0.14, 0)).normalize();
            const lit = (0.5 + 0.5 * s) * (0.82 + r() * 0.3) * (0.8 + f * 0.3);
            const nrm = out.clone().multiplyScalar(0.45).add(V(0, 0.9, 0)).normalize();
            [-0.55, 0.55].forEach((tw) => {
              const dd = dir.clone().addScaledVector(side, tw).normalize();
              const ss = V().crossVectors(dd, V(0, 1, 0)).normalize().add(V(0, tw * 0.35, 0)).normalize();
              card(leaf, p.clone().addScaledVector(dd, -sw * 0.35), dd, ss, sw, sw * 1.05, nrm, white.clone().multiplyScalar(lit), -0.1);
            });
          }
        }
      }
      // the leader at the very top
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        const up = V(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3).normalize();
        card(leaf, V(0, h - step * 1.8, 0), up, V(-Math.sin(a), 0, Math.cos(a)), step, step * 1.75, V(Math.cos(a), 0.6, Math.sin(a)).normalize(), white, 0.05);
      }
      wood.mesh(g, barkMat('pine'));
      leaf.mesh(g, leafMat('pine'));
    },
  });

  // a fir dressed for Christmas
  S.define('xfir', {
    build(g, o, w, h, d) {
      const R = Math.min(w, d) / 2 - 0.5;
      S.registry.xpine.build(g, {}, w * 0.98, h * 0.93, d * 0.98);
      const r = rng(61), top = h * 0.93;
      const reach = (y) => (R - 4) * Math.pow(1 - clamp((y - top * 0.13) / (top * 0.87), 0, 1), 0.82) + 2.5;
      const shine = (c) => std(c, 0.16, 0.75, { key: 'xBauble' + c });
      const colours = [0xb3121f, 0xd8a52c, 0xc9ccd4, 0x1f4fa8, 0xb3121f, 0xd8a52c];
      const ball = new T.IcosahedronGeometry(1, 2);
      for (let i = 0; i < 46; i++) {
        const y = top * (0.17 + 0.72 * Math.pow(r(), 1.25)), a = i * 2.39996, k = reach(y) * (0.86 + r() * 0.12);
        add(g, ball, shine(colours[i % colours.length]), Math.cos(a) * k, y - 2, Math.sin(a) * k).scale.setScalar(R * 0.045 + r() * 0.3);
      }
      const bulb = std(0xfff0c0, 0.4, 0, { key: 'xFairy', emissive: 0xffc860, emissiveIntensity: 1.6 });
      const lamp = new T.IcosahedronGeometry(0.36, 0);
      for (let i = 0; i < 150; i++) {
        const t = i / 150, y = top * (0.15 + 0.8 * t), a = t * TAU * 8, k = reach(y) * 0.94;
        add(g, lamp, bulb, Math.cos(a) * k, y - 1.6 + Math.sin(i * 1.7) * 0.8, Math.sin(a) * k);
      }
      // the star
      const sh = new T.Shape();
      for (let i = 0; i < 10; i++) {
        const a = PI / 2 + (i / 10) * TAU, k = i % 2 ? R * 0.075 : R * 0.18;
        if (i) sh.lineTo(Math.cos(a) * k, Math.sin(a) * k);
        else sh.moveTo(Math.cos(a) * k, Math.sin(a) * k);
      }
      add(g, new T.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 2 }),
        std(0xffd15a, 0.25, 0.8, { key: 'xStar', emissive: 0x7a5200, emissiveIntensity: 0.8 }), 0, h - R * 0.18, -0.4);
      // a red skirt on the floor
      lathe(g, [[R * 0.62, 0.1], [R * 0.4, 0.9], [R * 0.16, 1.6]], std(0x8a1420, 0.9, 0, { key: 'xSkirt', side: T.DoubleSide }), 0, 0, 0, 48);
    },
  });

  S.define('xbare', {
    build(g, o, w, h, d) {
      const r = rng(33), R = Math.min(w, d) / 2 - 1;
      const wood = Builder();
      const keep = (p) => {
        const hor = Math.hypot(p.x, p.z);
        if (hor > R) { p.x *= R / hor; p.z *= R / hor; }
        p.y = Math.min(p.y, h);
        return p;
      };
      function branch(p, dir, len, rad, level) {
        const end = keep(p.clone().addScaledVector(dir, len));
        const mid = p.clone().lerp(end, 0.5).add(anyDir(r).multiplyScalar(len * 0.16));
        const c = limb(wood, [p, mid, end], rad, rad * 0.6, { seg: level > 2 ? 4 : 8, radial: level > 2 ? 5 : 10, knob: 0.22, tint: 0xd8ccc2 });
        if (level >= 4) return;
        const kids = level < 2 ? 3 : 2;
        for (let k = 0; k < kids; k++) {
          const t = k ? 0.45 + r() * 0.45 : 1;
          const nd = dir.clone().multiplyScalar(0.62).add(anyDir(r).multiplyScalar(0.85)).add(V(0, 0.28, 0)).normalize();
          branch(c.getPointAt(t), nd, len * (0.66 + r() * 0.16), rad * (k ? 0.45 : 0.6), level + 1);
        }
      }
      const r0 = R * 0.11;
      const fork = V(R * 0.06, h * 0.33, 0);
      limb(wood, [V(0, -0.5, 0), V(-R * 0.04, h * 0.17, R * 0.02), fork], r0, r0 * 0.7, { seg: 10, radial: 14, knob: 0.24, tint: 0xd8ccc2 });
      roots(wood, r, 0, r0, 7);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.6;
        branch(fork, V(Math.cos(a) * 0.72, 0.85 + (i === 0 ? 0.9 : r() * 0.4), Math.sin(a) * 0.72).normalize(), h * (i === 0 ? 0.3 : 0.27), r0 * 0.5, 1);
      }
      wood.mesh(g, barkMat('dark'));
    },
  });

  S.define('xwillow', {
    build(g, o, w, h, d) {
      const r = rng(47), R = Math.min(w, d) / 2 - 0.5;
      const wood = Builder(), leaf = Builder();
      const r0 = R * 0.085, fork = h * 0.42;
      limb(wood, [V(0, -0.5, 0), V(R * 0.05, fork * 0.5, 0), V(0, fork, 0)], r0, r0 * 0.75, { seg: 10, radial: 14, knob: 0.22 });
      roots(wood, r, 0, r0);
      const white = col(0xffffff);
      const hang = (p, n) => {
        const len = Math.min(p.y - h * 0.08, h * (0.22 + r() * 0.34));
        const a = r() * TAU, wide = R * 0.085;
        const side = V(Math.cos(a), 0, Math.sin(a));
        const c = white.clone().multiplyScalar(0.7 + r() * 0.45);
        const nrm = V(p.x, R * 0.8, p.z).normalize();
        // two lengths, the lower one swaying in a little
        const mid = p.clone().add(V((r() - 0.5) * 3, -len * 0.5, (r() - 0.5) * 3));
        const end = mid.clone().add(V((r() - 0.5) * 4, -len * 0.5, (r() - 0.5) * 4));
        [[p, mid], [mid, end]].forEach(([a0, a1]) => {
          const down = a1.clone().sub(a0);
          const l = down.length();
          card(leaf, a1, down.normalize().negate(), side, wide, l * 1.04, nrm, c, 0.1);
        });
      };
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + r() * 0.5, reach = (R - R * 0.14) * (i % 3 ? 1 : 0.55);
        const end = V(Math.cos(a) * reach * 0.92, h * (0.62 + r() * 0.12), Math.sin(a) * reach * 0.92);
        const mid = V(Math.cos(a) * reach * 0.4, h * (0.9 + r() * 0.06), Math.sin(a) * reach * 0.4);
        const c = limb(wood, [V(0, fork - 3, 0), mid, end], r0 * 0.46, 0.2, { seg: 14, radial: 7 });
        for (let t = 0.3; t <= 1.001; t += 0.05) {
          const p = c.getPointAt(Math.min(1, t));
          for (let k = 0; k < 3; k++) {
            const q = p.clone().add(V((r() - 0.5) * R * 0.3, (r() - 0.2) * 4, (r() - 0.5) * R * 0.3));
            const hor = Math.hypot(q.x, q.z), max = R - R * 0.06;
            if (hor > max) { q.x *= max / hor; q.z *= max / hor; }
            hang(q);
          }
        }
      }
      // a soft cap of leaves over the top
      const size = R * 0.24;
      foliage(leaf, r, { centre: V(0, h * 0.74, 0), radii: V(R * 0.66, h * 0.26 - size * 0.4, R * 0.66), tips: [], fill: 190, size, low: 0, tint: 0xf2ffd0 });
      wood.mesh(g, barkMat('pale'));
      // the cap uses the hanging strand picture too, so it matches
      leaf.mesh(g, leafMat('willow'));
    },
  });

  // a potted olive: a short twisted trunk and a silvery crown
  S.define('xolive', {
    build(g, o, w, h, d) {
      const r = rng(53), R = Math.min(w, d) / 2 - 0.5;
      const ph = Math.min(20, h * 0.24);
      const y0 = pot(g, R * 0.52, ph, 'terra');
      const wood = Builder(), leaf = Builder();
      const fork = h * 0.52;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        const at = (t, k) => V(Math.cos(a + t * 3.6) * k, lerp(y0 - 1, fork, t), Math.sin(a + t * 3.6) * k);
        limb(wood, [at(0, 2.3), at(0.3, 1.2), at(0.62, 1.5), at(1, 1.4)], R * 0.09, R * 0.055, { seg: 16, radial: 8, knob: 0.3 });
      }
      const size = R * 0.34;
      const centre = V(0, h - (h - fork) * 0.55, 0), radii = V(R - size * 0.55, (h - fork) * 0.55 - size * 0.4, R - size * 0.55);
      const tips = [];
      for (let i = 0; i < 11; i++) {
        const dir = anyDir(r);
        if (dir.y < -0.2) dir.y *= -1;
        const end = V(centre.x + dir.x * radii.x * 0.8, centre.y + dir.y * radii.y * 0.8, centre.z + dir.z * radii.z * 0.8);
        limb(wood, [V(0, fork - 1.5, 0), V(end.x * 0.4, lerp(fork, end.y, 0.65), end.z * 0.4), end], R * 0.04, 0.1, { seg: 7, radial: 6 });
        tips.push(end);
      }
      foliage(leaf, r, { centre, radii, tips, perTip: 8, fill: 150, size });
      wood.mesh(g, barkMat('olive'));
      leaf.mesh(g, leafMat('olive'));
    },
  });

  // the potted tree (a glossy-leaved fig with a plaited trunk)
  S.define('tree', {
    build(g, o, w, h, d) {
      const r = rng(3), R = Math.min(w, d) / 2 - 0.5;
      const ph = Math.min(18, h * 0.18);
      const y0 = pot(g, R * 0.44, ph, 'dark');
      const wood = Builder(), leaf = Builder();
      const fork = h * 0.52;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        const pts = [];
        for (let k = 0; k <= 8; k++) pts.push(V(Math.cos(a + k * 1.45) * 1.15, lerp(y0 - 1, fork, k / 8), Math.sin(a + k * 1.45) * 1.15));
        limb(wood, pts, R * 0.038, R * 0.03, { seg: 32, radial: 8, knob: 0.1 });
      }
      const size = R * 0.36;
      const centre = V(0, h - (h - fork) * 0.54, 0), radii = V(R - size * 0.55, (h - fork) * 0.54 - size * 0.4, R - size * 0.55);
      const tips = [];
      for (let i = 0; i < 12; i++) {
        const dir = anyDir(r);
        const end = V(centre.x + dir.x * radii.x * 0.78, centre.y + dir.y * radii.y * 0.78, centre.z + dir.z * radii.z * 0.78);
        limb(wood, [V(0, fork - 2, 0), V(end.x * 0.4, lerp(fork, end.y, 0.6), end.z * 0.4), end], R * 0.028, 0.12, { seg: 7, radial: 6 });
        tips.push(end);
      }
      foliage(leaf, r, { centre, radii, tips, perTip: 7, fill: 170, size, low: -0.9 });
      wood.mesh(g, barkMat('pale'));
      leaf.mesh(g, leafMat('leafy'));
    },
  });

  /* --------------------------------------------------------------- palms */

  const green = () => std(0xffffff, 0.62, 0, { key: 'xBlade', vertexColors: true, envMapIntensity: 0.5 });
  // one arching frond: a stalk with leaflets all along it, both sides
  function frond(m, r, stalk, at, a, L, rise, droop, leafLen, leafWid, colA, colB) {
    const out = V(Math.cos(a), 0, Math.sin(a));
    const P = (s) => at.clone().addScaledVector(out, L * s * Math.cos(rise) * (1 - 0.12 * s)).add(V(0, L * (Math.sin(rise) * s - droop * s * s), 0));
    limb(stalk, [P(0), P(0.25), P(0.5), P(0.75), P(1)], Math.max(0.12, L * 0.012), 0.07, { seg: 10, radial: 5, knob: 0, tint: 0x9aa85a });
    const side0 = V(-out.z, 0, out.x);
    const n = 34;
    for (let i = 2; i <= n; i++) {
      const s = i / n, p = P(s);
      const tan = P(Math.min(1, s + 0.02)).sub(P(Math.max(0, s - 0.02))).normalize();
      const len = leafLen * Math.pow(Math.sin(PI * clamp(s * 0.86 + 0.07, 0, 1)), 0.7) * (0.85 + r() * 0.3);
      const c = col(colA).lerp(col(colB), clamp(s * 0.7 + r() * 0.45, 0, 1));
      [-1, 1].forEach((sx) => {
        const dir = side0.clone().multiplyScalar(sx * 0.75).addScaledVector(tan, 0.62).add(V(0, -0.22 - r() * 0.2, 0)).normalize();
        const nrm = V().crossVectors(dir, tan).normalize();
        if (nrm.y < 0) nrm.negate();
        const across = V().crossVectors(nrm, dir).normalize();
        const rows = [];
        for (let k = 0; k <= 3; k++) {
          const u = k / 3;
          const q = p.clone().addScaledVector(dir, len * u).add(V(0, -len * 0.3 * u * u, 0));
          const wd = leafWid * (k === 0 ? 0.35 : 1 - Math.pow(u, 1.7)) * (len / leafLen + 0.3);
          const shadeK = c.clone().multiplyScalar(0.8 + u * 0.35);
          rows.push([m.vert(q.clone().addScaledVector(across, wd / 2), nrm, 0, u, shadeK), m.vert(q.clone().addScaledVector(across, -wd / 2), nrm, 1, u, shadeK)]);
        }
        for (let k = 0; k < 3; k++) m.two(rows[k][0], rows[k][1], rows[k + 1][1], rows[k + 1][0]);
      });
    }
  }

  S.define('palm', {
    build(g, o, w, h, d) {
      const r = rng(7), R = Math.min(w, d) / 2 - 0.5;
      const tall = h > 130;
      let y0 = 0;
      if (tall) {
        // a ring of sand and stones at the foot
        lathe(g, [[R * 0.3, 0], [R * 0.24, 1.4], [R * 0.1, 2.6], [0.001, 2.8]], std(0xffffff, 1, 0, { key: 'xSand', map: canvasTex('xSandT', 128, 128, (c, cw, ch) => {
          const q = rng(71);
          c.fillStyle = '#d8c08a';
          c.fillRect(0, 0, cw, ch);
          for (let i = 0; i < 2200; i++) {
            c.fillStyle = q() < 0.5 ? 'rgba(130,100,56,0.45)' : 'rgba(255,240,200,0.55)';
            c.fillRect(q() * cw, q() * ch, 1.5, 1.5);
          }
        }, [3, 1]) }), 0, 0, 0, 48);
        y0 = 1.5;
      } else y0 = pot(g, R * 0.46, Math.min(18, h * 0.2), 'dark');
      const wood = Builder(), stalk = Builder(), leaf = Builder();
      const L = R * 1.02;
      const top = V(R * 0.14, h - L * 0.42, -R * 0.05);
      const tr = Math.max(1.3, Math.min(R * 0.11, h * 0.028));
      const pts = [V(0, y0 - 1, 0), V(R * 0.02, lerp(y0, top.y, 0.35), 0), V(R * 0.08, lerp(y0, top.y, 0.7), -R * 0.03), top];
      const curve = new T.CatmullRomCurve3(pts);
      // the trunk in short collars, one for each old leaf scar
      const n = Math.max(12, Math.round(curve.getLength() / (tr * 1.15)));
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n;
        const rr = tr * (1.12 - t0 * 0.3) * (i === 0 ? 1.3 : 1);
        limb(wood, [curve.getPointAt(t0), curve.getPointAt((t0 + t1) / 2), curve.getPointAt(t1)], rr, rr * 1.2, { seg: 2, radial: 14, knob: 0.08, v0: (i * 0.34) % 1 });
      }
      // crown: fronds rising, level and hanging
      const count = 15;
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996 + r() * 0.3, k = i / count;
        const rise = lerp(1.15, -0.05, k) + (r() - 0.5) * 0.2;
        const len = L * (0.86 + r() * 0.2) * (rise > 0.8 ? 0.85 : 1);
        const reach = len * Math.cos(rise) * 0.88;
        const fit = Math.min(1, (R - Math.hypot(top.x, top.z) * 0.5) / Math.max(1, reach + len * 0.08));
        frond(leaf, r, stalk, top, a, len * fit, rise, lerp(0.62, 0.45, k), len * 0.2, len * 0.027, k > 0.78 ? 0x5a7a22 : 0x2d6426, k > 0.78 ? 0x9aa23a : 0x5f9a36);
      }
      // two dead ones hanging under the crown, and the nuts
      for (let i = 0; i < 2; i++) frond(leaf, r, stalk, top.clone().add(V(0, -2, 0)), 1.2 + i * 3, L * 0.6, -0.9, 0.3, L * 0.12, L * 0.03, 0x7a5c2a, 0xb09050);
      lathe(g, [[tr * 0.85, -tr * 2], [tr * 1.25, -tr * 0.6], [tr * 0.9, tr], [0.001, tr * 2.4]], std(0x6f7a34, 0.8, 0, { key: 'xCrownShaft' }), top.x, top.y, top.z, 20);
      if (R > 26) for (let i = 0; i < 4; i++) {
        const a = i * 1.7;
        const m = sphere(g, tr * 0.95, std(i % 2 ? 0x8a7a30 : 0x6b4a22, 0.6, 0, { key: 'xNut' + (i % 2) }), top.x + Math.cos(a) * tr * 1.5, top.y - tr * 1.2 - (i % 2), top.z + Math.sin(a) * tr * 1.5, 16);
        m.scale.y = 1.2;
      }
      wood.mesh(g, barkMat('palm'));
      stalk.mesh(g, barkMat('pale'));
      leaf.mesh(g, green());
    },
  });

  /* -------------------------------------------------------------- plants */

  S.define('xfern', {
    build(g, o, w, h, d) {
      const r = rng(5), R = Math.min(w, d) / 2 - 0.5;
      const ph = Math.min(14, h * 0.4);
      const y0 = pot(g, R * 0.48, ph, 'white');
      const stalk = Builder(), leaf = Builder();
      const at = V(0, y0, 0);
      const room = h - y0;
      for (let i = 0; i < 34; i++) {
        const a = i * 2.39996, k = i / 34;
        const rise = lerp(1.45, 0.3, k) + (r() - 0.5) * 0.25;
        const len = Math.min(R * 1.3, room * 1.3) * (0.7 + 0.35 * k + r() * 0.15);
        const reach = len * Math.cos(rise) * 0.88;
        const fit = Math.min(1, (R * 0.94) / Math.max(1, reach + len * 0.06), room / Math.max(1, len * Math.sin(rise) * 0.75));
        frond(leaf, r, stalk, at, a, len * fit, rise, lerp(0.35, 0.8, k), len * fit * 0.14, len * fit * 0.05, 0x2f6a24, 0x74ab3a);
      }
      stalk.mesh(g, barkMat('pale'));
      leaf.mesh(g, green());
    },
  });

  const monsteraTex = () => cutout('xMonstera', 256, 256, 0x2d5c28, (c, w, h) => {
    const r = rng(64);
    c.beginPath();
    c.moveTo(w / 2, h - 26);
    c.bezierCurveTo(w * 0.34, h + 4, -6, h * 0.78, 8, h * 0.45);
    c.bezierCurveTo(14, h * 0.14, w * 0.34, 4, w / 2, 6);
    c.bezierCurveTo(w * 0.66, 4, w - 14, h * 0.14, w - 8, h * 0.45);
    c.bezierCurveTo(w + 6, h * 0.78, w * 0.66, h + 4, w / 2, h - 26);
    const gr = c.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#39702f');
    gr.addColorStop(0.49, '#2c5a26');
    gr.addColorStop(0.51, '#356a2c');
    gr.addColorStop(1, '#234a1f');
    c.fillStyle = gr;
    c.fill();
    c.strokeStyle = 'rgba(160,196,112,0.6)';
    c.lineCap = 'round';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(w / 2, h - 24);
    c.lineTo(w / 2, 26);
    c.stroke();
    c.strokeStyle = 'rgba(150,186,104,0.3)';
    for (let i = 0; i < 4; i++) {
      const y = h * 0.74 - i * h * 0.15;
      [-1, 1].forEach((s) => {
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(w / 2, y);
        c.quadraticCurveTo(w / 2 + s * w * 0.2, y - 16, w / 2 + s * w * 0.42, y - 38);
        c.stroke();
      });
    }
    // the splits and holes that make it a cheese plant
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 3; i++) {
      const y = h * 0.66 - i * h * 0.17;
      [-1, 1].forEach((s) => {
        const inner = w * (0.19 + r() * 0.07);
        c.beginPath();
        c.moveTo(w / 2 + s * inner, y - 8);
        c.quadraticCurveTo(w / 2 + s * w * 0.36, y - 40, w / 2 + s * w * 0.62, y - 46);
        c.lineTo(w / 2 + s * w * 0.62, y - 14);
        c.quadraticCurveTo(w / 2 + s * w * 0.34, y - 6, w / 2 + s * inner, y - 8);
        c.fill();
        c.beginPath();
        c.ellipse(w / 2 + s * w * 0.11, y - 30, 5.5, 12, s * 0.9, 0, TAU);
        c.fill();
      });
    }
    c.globalCompositeOperation = 'source-over';
  });

  S.define('xmonstera', {
    build(g, o, w, h, d) {
      const r = rng(11), R = Math.min(w, d) / 2 - 0.5;
      const ph = Math.min(16, h * 0.3);
      const y0 = pot(g, R * 0.5, ph, 'dark');
      const stalk = Builder(), leaf = Builder();
      const white = col(0xffffff);
      const n = 13;
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + r() * 0.4, k = i / n;
        const size = R * (0.62 + r() * 0.22) * (1 - k * 0.15);
        const reach = R * (0.12 + 0.5 * (1 - k)) ;
        const tipY = lerp(y0 + 7, h - size * 0.45, 0.25 + 0.75 * k);
        const out = V(Math.cos(a), 0, Math.sin(a));
        const end = V(out.x * reach * 0.7, tipY, out.z * reach * 0.7);
        limb(stalk, [V(out.x * 1.5, y0 - 1, out.z * 1.5), V(out.x * reach * 0.25, lerp(y0, tipY, 0.7), out.z * reach * 0.25), end], 0.5, 0.28, { seg: 10, radial: 6, knob: 0, tint: 0x7fae58 });
        // the blade: a bent sheet carrying the leaf picture, stalk end toward the middle
        const fwd = out.clone().add(V(0, -0.12 - (1 - k) * 0.35, 0)).normalize();
        const side = V(-out.z, 0, out.x);
        const up = V().crossVectors(side, fwd).normalize();
        if (up.y < 0) up.negate();
        const ids = [];
        const NX = 6, NY = 8;
        for (let j = 0; j <= NY; j++)
          for (let x = 0; x <= NX; x++) {
            const u = x / NX, v = j / NY;
            const p = end.clone().addScaledVector(side, (u - 0.5) * size).addScaledVector(fwd, (v - 0.1) * size)
              .addScaledVector(up, Math.abs(u - 0.5) * size * 0.22 - v * v * size * 0.2);
            const nrm = up.clone().addScaledVector(side, -(u - 0.5) * 0.7).addScaledVector(fwd, v * 0.35).normalize();
            const hor = Math.hypot(p.x, p.z);
            if (hor > R) { p.x *= R / hor; p.z *= R / hor; }
            ids.push(leaf.vert(p, nrm, u, v, white.clone().multiplyScalar(0.75 + k * 0.45)));
          }
        for (let j = 0; j < NY; j++)
          for (let x = 0; x < NX; x++) {
            const q = j * (NX + 1) + x;
            leaf.two(ids[q], ids[q + 1], ids[q + NX + 2], ids[q + NX + 1]);
          }
      }
      stalk.mesh(g, green());
      leaf.mesh(g, M('xLeaf-monstera', () => new T.MeshStandardMaterial({ map: monsteraTex(), vertexColors: true, alphaTest: 0.45, roughness: 0.45, envMapIntensity: 0.6 })));
    },
  });

  S.define('xsnake', {
    build(g, o, w, h, d) {
      const r = rng(13), R = Math.min(w, d) / 2 - 0.5;
      const ph = Math.min(14, h * 0.32);
      const y0 = pot(g, R * 0.85, ph, 'white');
      const leaf = Builder();
      const tex = canvasTex('xSnakeT', 64, 256, (c, cw, ch) => {
        const q = rng(14);
        c.fillStyle = '#35602f';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 5) {
          c.strokeStyle = q() < 0.5 ? 'rgba(160,190,130,0.55)' : 'rgba(14,40,16,0.6)';
          c.lineWidth = 2 + q() * 4;
          c.beginPath();
          c.moveTo(0, y + q() * 8);
          for (let x = 8; x <= cw; x += 8) c.lineTo(x, y + q() * 10);
          c.stroke();
        }
        c.fillStyle = '#c9b84a';
        c.fillRect(0, 0, 8, ch);
        c.fillRect(cw - 8, 0, 8, ch);
      });
      const white = col(0xffffff);
      for (let i = 0; i < 17; i++) {
        const a = i * 2.39996, k = Math.sqrt(i / 17);
        const base = V(Math.cos(a) * R * 0.5 * k, y0 - 1, Math.sin(a) * R * 0.5 * k);
        const len = (h - y0) * (1 - k * 0.45) * (0.86 + r() * 0.14);
        const lean = V(Math.cos(a) * k * R * 0.42, 0, Math.sin(a) * k * R * 0.42);
        const turn = r() * PI, wid = 2.6 + r() * 1.2;
        const rows = [];
        const N = 9;
        for (let j = 0; j <= N; j++) {
          const t = j / N;
          const p = base.clone().addScaledVector(lean, t * t).add(V(0, len * t, 0));
          const tw = turn + t * 1.3;
          const across = V(Math.cos(tw), 0, Math.sin(tw));
          const nrm = V(-across.z, 0.25, across.x).normalize();
          const wd = wid * (t < 0.55 ? 0.6 + t * 0.75 : (1 - t) * 2.25);
          const c = white.clone().multiplyScalar(0.7 + t * 0.4);
          rows.push([leaf.vert(p.clone().addScaledVector(across, -wd / 2), nrm, 0, t, c),
            leaf.vert(p.clone().addScaledVector(nrm, 0.28 * (1 - t)), nrm, 0.5, t, c),
            leaf.vert(p.clone().addScaledVector(across, wd / 2), nrm, 1, t, c)]);
        }
        for (let j = 0; j < N; j++) {
          leaf.two(rows[j][0], rows[j][1], rows[j + 1][1], rows[j + 1][0]);
          leaf.two(rows[j][1], rows[j][2], rows[j + 1][2], rows[j + 1][1]);
        }
      }
      leaf.mesh(g, std(0xffffff, 0.45, 0, { key: 'xSnake', map: tex, vertexColors: true }));
    },
  });

  S.define('xpampas', {
    build(g, o, w, h, d) {
      const r = rng(17), R = Math.min(w, d) / 2 - 0.5;
      const vh = h * 0.34;
      lathe(g, [[0.001, 0], [R * 0.3, 0], [R * 0.42, vh * 0.18], [R * 0.48, vh * 0.45], [R * 0.36, vh * 0.75], [R * 0.2, vh * 0.9], [R * 0.24, vh], [R * 0.2, vh], [R * 0.17, vh * 0.9]],
        std(0xd9cfbd, 0.55, 0, { key: 'xVase' }), 0, 0, 0, 56);
      const tex = () => cutout('xPlume', 128, 256, 0xe4d3ac, (c, cw, ch) => {
        const q = rng(18);
        const cols = ['#e9d9b4', '#f4e8c9', '#d2bc8c', '#fbf2da', '#c4aa78'];
        c.lineCap = 'round';
        c.strokeStyle = '#b79c6a';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(cw / 2, ch);
        c.lineTo(cw / 2, 30);
        c.stroke();
        for (let i = 0; i < 520; i++) {
          const t = q(), y = ch - 16 - t * (ch - 50), side = q() < 0.5 ? -1 : 1;
          const len = (18 + q() * 34) * Math.sin(PI * clamp(t * 0.85 + 0.12, 0, 1));
          c.strokeStyle = cols[(q() * cols.length) | 0];
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(cw / 2, y);
          c.quadraticCurveTo(cw / 2 + side * len * 0.55, y - len * 0.75, cw / 2 + side * len, y - len * 0.6);
          c.stroke();
        }
      });
      const stalk = Builder(), plume = Builder();
      const white = col(0xffffff);
      for (let i = 0; i < 24; i++) {
        const a = i * 2.39996, k = Math.sqrt((i + 0.5) / 24);
        const pl = h * (0.17 + r() * 0.07);
        const topY = h - pl * (0.5 + k * 0.8) - r() * h * 0.05;
        const end = V(Math.cos(a) * k * R * 0.62, topY, Math.sin(a) * k * R * 0.62);
        limb(stalk, [V(Math.cos(a) * 1.2, vh * 0.3, Math.sin(a) * 1.2), V(end.x * 0.25, lerp(vh, topY, 0.55), end.z * 0.25), end], 0.16, 0.08, { seg: 8, radial: 4, knob: 0, tint: 0xcdb486 });
        const dir = V(end.x * 0.025, 1, end.z * 0.025).normalize();
        for (let j = 0; j < 4; j++) {
          const t = a + (j / 4) * PI;
          const side = V(Math.cos(t), 0, Math.sin(t));
          side.addScaledVector(dir, -side.dot(dir)).normalize();
          const c = white.clone().multiplyScalar(0.82 + r() * 0.3);
          card(plume, end.clone().addScaledVector(dir, -pl * 0.2), dir, side, pl * 0.4, pl, V(end.x, R, end.z).normalize(), c, 0.08);
        }
      }
      stalk.mesh(g, green());
      plume.mesh(g, M('xLeaf-plume', () => new T.MeshStandardMaterial({ map: tex(), vertexColors: true, alphaTest: 0.3, roughness: 0.95, envMapIntensity: 0.6 })));
    },
  });

  // wooden planter boards, for troughs
  const planks = () => canvasTex('xPlankT', 256, 256, (c, w, h) => {
    const r = rng(81);
    for (let y = 0; y < h; y += 64) {
      c.fillStyle = ['#8a5c34', '#96653a', '#7d522f', '#9d7044'][(r() * 4) | 0];
      c.fillRect(0, y, w, 64);
      for (let i = 0; i < 34; i++) {
        c.strokeStyle = r() < 0.5 ? 'rgba(52,28,12,0.4)' : 'rgba(240,206,160,0.25)';
        c.lineWidth = 1 + r() * 2;
        const yy = y + r() * 64;
        c.beginPath();
        c.moveTo(0, yy);
        c.bezierCurveTo(w * 0.3, yy + r() * 8 - 4, w * 0.6, yy + r() * 8 - 4, w, yy);
        c.stroke();
      }
      c.fillStyle = 'rgba(30,16,6,0.8)';
      c.fillRect(0, y, w, 3);
    }
  }, [1, 1]);
  const timber = () => std(0xffffff, 0.75, 0, { key: 'xPlank', map: planks(), bumpMap: planks(), bumpScale: 0.6 });
  function trough(g, w, h, d) {
    const t = 1.2;
    S.util.boxB(g, w - 1, h - 1.2, d - 1, timber(), 0, 0.8, 0);
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => S.util.boxB(g, 1.8, h, 1.8, timber(), sx * (w / 2 - 0.9), 0, sz * (d / 2 - 0.9))));
    [-1, 1].forEach((sz) => S.util.boxB(g, w, 1.1, t, timber(), 0, h - 1.1, sz * (d / 2 - t / 2)));
    [-1, 1].forEach((sx) => S.util.boxB(g, t, 1.1, d, timber(), sx * (w / 2 - t / 2), h - 1.1, 0));
    S.util.boxB(g, w - 2 * t, 0.2, d - 2 * t, soil(), 0, h - 0.6, 0);
  }

  S.define('xhedge', {
    build(g, o, w, h, d) {
      const r = rng(37);
      const th = Math.min(10, h * 0.24);
      trough(g, w, th, d);
      // a dark heart, so no daylight shows through, then leaves all over it
      const m = 2.6;
      S.util.boxB(g, w - m * 2, h - th - m, d - m * 2, std(0x1c3416, 1, 0, { key: 'xHedgeCore' }), 0, th, 0);
      const leaf = Builder();
      const white = col(0xffffff);
      const size = Math.min(7, d * 0.5);
      const face = (n, at, a, b, count) => {
        for (let i = 0; i < count; i++) {
          const p = at.clone().addScaledVector(a, r() - 0.5).addScaledVector(b, r() - 0.5).addScaledVector(n, (r() - 0.6) * 1.4);
          const up = a.clone().normalize().multiplyScalar(r() - 0.5).addScaledVector(b.clone().normalize(), r() - 0.5).addScaledVector(n, 0.25).normalize();
          let side = V().crossVectors(n, up).normalize();
          const c = white.clone().multiplyScalar((0.75 + r() * 0.55) * (0.75 + 0.25 * clamp((p.y - th) / (h - th), 0, 1)));
          card(leaf, p.clone().addScaledVector(up, -size / 2), up, side, size, size, n.clone().add(V(0, 0.45, 0)).normalize(), c, 0.08);
        }
      };
      const hh = h - th - size * 0.3, cy = th + hh / 2;
      const iw = w - size * 1.3, id = d - size * 1.15;
      const per = 1 / (size * size * 0.11);
      face(V(0, 0, 1), V(0, cy, id / 2), V(iw, 0, 0), V(0, hh, 0), iw * hh * per);
      face(V(0, 0, -1), V(0, cy, -id / 2), V(iw, 0, 0), V(0, hh, 0), iw * hh * per);
      face(V(-1, 0, 0), V(-iw / 2, cy, 0), V(0, 0, id), V(0, hh, 0), id * hh * per);
      face(V(1, 0, 0), V(iw / 2, cy, 0), V(0, 0, id), V(0, hh, 0), id * hh * per);
      face(V(0, 1, 0), V(0, th + hh, 0), V(iw, 0, 0), V(0, 0, id), iw * id * per);
      leaf.mesh(g, leafMat('box'));
    },
  });

  S.define('xtopiary', {
    build(g, o, w, h, d) {
      const r = rng(39), R = Math.min(w, d) / 2 - 0.5;
      const ph = Math.min(14, h * 0.28);
      const y0 = pot(g, R * 0.62, ph, 'dark');
      const wood = Builder(), leaf = Builder();
      const ball = Math.min(R, (h - y0) * 0.36);
      const cy = h - ball;
      limb(wood, [V(0, y0 - 1, 0), V(0.5, (y0 + cy) / 2, -0.3), V(0, cy - ball * 0.6, 0)], R * 0.09, R * 0.07, { seg: 10, radial: 8 });
      const core = sphere(g, ball * 0.72, std(0x1c3416, 1, 0, { key: 'xHedgeCore' }), 0, cy, 0, 24);
      core.castShadow = true;
      const white = col(0xffffff);
      const size = ball * 0.5;
      const n = 420;
      for (let i = 0; i < n; i++) {
        const y = 1 - (2 * (i + 0.5)) / n, k = Math.sqrt(1 - y * y), a = i * 2.39996;
        const dir = V(Math.cos(a) * k, y, Math.sin(a) * k);
        const p = V(0, cy, 0).addScaledVector(dir, ball - size * 0.3 + (r() - 0.5) * 0.9);
        const up = anyDir(r);
        up.addScaledVector(dir, -up.dot(dir) * 0.85).normalize();
        const side = V().crossVectors(dir, up).normalize();
        const c = white.clone().multiplyScalar((0.62 + r() * 0.5) * (0.8 + 0.2 * clamp(y + 0.6, 0, 1)));
        card(leaf, p.clone().addScaledVector(up, -size / 2), up, side, size, size, dir.clone().add(V(0, 0.35, 0)).normalize(), c, 0.05);
      }
      wood.mesh(g, barkMat('pale'));
      leaf.mesh(g, leafMat('box'));
    },
  });

  const flowerTex = () => cutout('xFlowers', 640, 128, 0x8a3048, (c) => {
    // five blooms side by side: red, yellow, white, pink, violet
    const q = rng(83);
    ['#d9303c', '#f4b41c', '#f6f2ea', '#e264a4', '#7c5ccc'].forEach((colr, i) => {
      const x = 64 + i * 128, y = 64;
      [[58, 8, 1], [42, 7, 1.12], [26, 6, 0.9]].forEach(([len, n, k], ring) => {
        for (let p = 0; p < n; p++) {
          const a = (p / n) * TAU + ring * 0.4 + q() * 0.2;
          c.fillStyle = shade(colr, k * (0.9 + q() * 0.2));
          c.beginPath();
          c.ellipse(x + Math.cos(a) * len * 0.52, y + Math.sin(a) * len * 0.52, len * 0.5, len * 0.3, a, 0, TAU);
          c.fill();
        }
      });
      c.fillStyle = i === 2 ? '#e9b020' : '#5a3810';
      c.beginPath();
      c.arc(x, y, 10, 0, TAU);
      c.fill();
    });
  });

  S.define('xflowers', {
    build(g, o, w, h, d) {
      const r = rng(41);
      const th = Math.min(10, h * 0.5);
      trough(g, w, th, d);
      const leaf = Builder(), bloom = Builder(), stalk = Builder();
      const white = col(0xffffff);
      const size = Math.min(7.5, d * 0.62);
      const xw = w / 2 - size * 0.55, zw = d / 2 - size * 0.5;
      for (let i = 0; i < w * d * 0.14; i++) {
        const p = V((r() * 2 - 1) * xw, th + r() * (h - th) * 0.35, (r() * 2 - 1) * zw);
        sprigAt(leaf, p, anyDir(r).add(V(0, 1.1, 0)), size, V(0, 1, 0.2).normalize(), white.clone().multiplyScalar(0.6 + r() * 0.55), r);
      }
      for (let i = 0; i < w * d * 0.085; i++) {
        const kind = (r() * 5) | 0, s = 2.6 + r() * 1.8;
        const p = V((r() * 2 - 1) * (w / 2 - s / 2 - 0.5), th + (h - th) * (0.45 + r() * 0.5), (r() * 2 - 1) * (d / 2 - s / 2));
        const up = V((r() - 0.5) * 0.7, 1, 0.25 + (r() - 0.5) * 0.7).normalize();
        const side = V().crossVectors(up, V(0, 0, 1)).normalize();
        const fwd = V().crossVectors(side, up).normalize();
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], n) => bloom.vert(
          p.clone().addScaledVector(side, (a * s) / 2).addScaledVector(fwd, (-b * s) / 2), up,
          (kind + (n === 1 || n === 2 ? 1 : 0)) / 5, n >= 2 ? 1 : 0, white));
        bloom.two(corners[0], corners[1], corners[2], corners[3]);
        limb(stalk, [V(p.x, th - 1, p.z), p], 0.14, 0.1, { seg: 2, radial: 4, knob: 0, tint: 0x5a8a3a });
      }
      stalk.mesh(g, green());
      leaf.mesh(g, leafMat('leafy'));
      bloom.mesh(g, M('xLeaf-flowers', () => new T.MeshStandardMaterial({ map: flowerTex(), vertexColors: true, alphaTest: 0.45, roughness: 0.7 })));
    },
  });

  S.define('xivy', {
    build(g, o, w, h, d) {
      const r = rng(43);
      const th = Math.min(11, h * 0.16);
      trough(g, w, th, d);
      const z = -d * 0.12;
      const paint = std(0x3a2a1c, 0.7, 0, { key: 'xTrellis' });
      [-1, 1].forEach((sx) => S.util.boxB(g, 2, h - th, 1.6, paint, sx * (w / 2 - 1.2), th, z));
      S.util.boxB(g, w - 1, 1.8, 1.8, paint, 0, h - 1.8, z);
      const span = w - 3, tall = h - th - 2;
      const step = 9;
      for (let k = -Math.ceil(tall / step); k <= Math.ceil(span / step); k++) {
        [1, -1].forEach((dirn) => {
          const x0 = -span / 2 + k * step;
          const a = Math.max(0, -span / 2 - x0), b = Math.min(tall, span / 2 - x0);
          if (b - a < 3) return;
          S.util.rod(g, [dirn * (x0 + a), th + a, z + dirn * 0.25], [dirn * (x0 + b), th + b, z + dirn * 0.25], 0.32, paint, 6);
        });
      }
      const leaf = Builder();
      const white = col(0xffffff);
      const size = 10;
      const count = Math.round(w * h * 0.1);
      for (let i = 0; i < count; i++) {
        const u = r(), v = Math.pow(r(), 1.15);
        const x = (u - 0.5) * (w - size * 1.35), y = th + 1 + v * (h - th - size * 0.7);
        // thinner near the top, with gaps the lattice shows through
        if (fbm(x * 0.09, y * 0.09, 3.3) < 0.3 + v * 0.14) continue;
        const up = V((r() - 0.5) * 2, (r() - 0.5) * 2, 0.35).normalize();
        const side = V().crossVectors(V(0, 0, 1), up).normalize();
        card(leaf, V(x, y, z + 0.8 + r() * 2.6).addScaledVector(up, -size / 2), up, side, size, size, V((r() - 0.5) * 0.5, 0.45, 1).normalize(), white.clone().multiplyScalar(0.6 + r() * 0.55), 0.1);
      }
      leaf.mesh(g, leafMat('ivy'));
    },
  });

  S.define('xbamboo', {
    build(g, o, w, h, d) {
      const r = rng(47);
      const th = Math.min(14, h * 0.18);
      trough(g, w, th, d);
      const cane = Builder(), leaf = Builder();
      const white = col(0xffffff);
      const size = Math.min(12, d * 0.62);
      const n = Math.max(5, Math.round(w / 3.6));
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + 3 + ((w - 6) * (i + 0.5)) / n + (r() - 0.5) * 2, z = (r() - 0.5) * d * 0.35;
        const top = h - size * 0.75 - r() * h * 0.2;
        const lx = (r() - 0.5) * 3, lz = (r() - 0.5) * 3;
        const rad = 0.6 + r() * 0.35;
        const tint = [0x9bb04a, 0xb8b45a, 0x7d9a3c][i % 3];
        const P = (t) => V(x + lx * t * t, lerp(th - 1, top, t), z + lz * t * t);
        const joints = 7;
        for (let j = 0; j < joints; j++) {
          limb(cane, [P(j / joints), P((j + 0.94) / joints)], rad * (1 - j * 0.06), rad * (1 - (j + 1) * 0.06), { seg: 2, radial: 8, knob: 0, tint });
          limb(cane, [P((j + 0.93) / joints), P((j + 1) / joints)], rad * 1.25 * (1 - j * 0.06), rad * 1.1 * (1 - j * 0.06), { seg: 1, radial: 8, knob: 0, tint: 0x6a6a30 });
          if (j < 2) continue;
          for (let k = 0; k < (j > 4 ? 4 : 2); k++) {
            const p = P((j + 1) / joints);
            const a = r() * TAU;
            const up = V(Math.cos(a), 0.3 + r() * 0.9, Math.sin(a)).normalize();
            const q = p.clone().addScaledVector(up, size * 0.2);
            q.x = clamp(q.x, -w / 2 + size * 0.6, w / 2 - size * 0.6);
            q.z = clamp(q.z, -d / 2 + size * 0.72, d / 2 - size * 0.72);
            sprigAt(leaf, q, up, size * (0.7 + r() * 0.4), V(Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5).normalize(), white.clone().multiplyScalar(0.65 + r() * 0.55), r, 0.1);
          }
        }
        sprigAt(leaf, V(P(1).x, top + size * 0.1, P(1).z), V(0, 1, 0), size * 0.8, V(0, 1, 0), white, r);
      }
      cane.mesh(g, std(0xffffff, 0.4, 0, { key: 'xCane', vertexColors: true }));
      leaf.mesh(g, leafMat('bamboo'));
    },
  });

  S.define('xgrass', {
    build(g, o, w, h, d) {
      const r = rng(51), R = Math.min(w, d) / 2 - 0.5;
      const m = Builder();
      for (let i = 0; i < 520; i++) {
        const a = r() * TAU, k = Math.sqrt(r()) * R * 0.55;
        const base = V(Math.cos(a) * k, 0, Math.sin(a) * k);
        const b = a + (r() - 0.5) * 1.2;
        const len = h * (0.55 + r() * 0.5);
        const lean = (R - k) * (0.25 + r() * 0.75);
        const side = V(-Math.sin(b), 0, Math.cos(b));
        const c = col(0x4f7a28).lerp(col(r() < 0.14 ? 0xc0a85a : 0x86ad3c), r());
        const wid = 0.35 + r() * 0.3;
        const rows = [];
        for (let j = 0; j <= 5; j++) {
          const t = j / 5;
          const p = base.clone().add(V(Math.cos(b) * lean * t * t, Math.min(h, len * (t - 0.34 * t * t * t)), Math.sin(b) * lean * t * t));
          const nrm = V(Math.cos(b) * 0.35, 1, Math.sin(b) * 0.35).normalize();
          const cc = c.clone().multiplyScalar(0.5 + t * 0.7);
          const wd = wid * (1 - t * t * 0.95);
          rows.push([m.vert(p.clone().addScaledVector(side, -wd), nrm, 0, t, cc), m.vert(p.clone().addScaledVector(side, wd), nrm, 1, t, cc)]);
        }
        for (let j = 0; j < 5; j++) m.two(rows[j][0], rows[j][1], rows[j + 1][1], rows[j + 1][0]);
      }
      m.mesh(g, green());
      lathe(g, [[R * 0.62, 0], [R * 0.45, 0.8], [0.001, 1.2]], soil(), 0, 0, 0, 32);
    },
  });

  /* --------------------------------------------------------------- rocks */

  // an icosphere with shared corners
  function ico(level) {
    const t = (1 + Math.sqrt(5)) / 2;
    const P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((p) => V(...p).normalize());
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const mids = new Map();
    const mid = (a, b) => {
      const k = a < b ? a + ':' + b : b + ':' + a;
      if (!mids.has(k)) {
        mids.set(k, P.length);
        P.push(P[a].clone().add(P[b]).normalize());
      }
      return mids.get(k);
    };
    for (let l = 0; l < level; l++) F = F.flatMap(([a, b, c]) => {
      const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
      return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]];
    });
    return { P, F };
  }
  const grain = () => canvasTex('xStoneT', 256, 256, (c, w, h) => {
    const r = rng(91);
    c.fillStyle = '#e4e2dd';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = r() < 0.55 ? `rgba(60,54,46,${r() * 0.45})` : `rgba(255,255,250,${r() * 0.7})`;
      c.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4);
    }
    for (let i = 0; i < 16; i++) {
      let x = r() * w, y = r() * h;
      c.strokeStyle = `rgba(70,62,52,${0.25 + r() * 0.35})`;
      c.lineWidth = 0.8 + r();
      c.beginPath();
      c.moveTo(x, y);
      for (let s = 0; s < 7; s++) c.lineTo((x += (r() - 0.3) * 16), (y += (r() - 0.5) * 16));
      c.stroke();
    }
  }, [1, 1]);
  const stone = () => std(0xffffff, 0.92, 0, { key: 'xStone', map: grain(), bumpMap: grain(), bumpScale: 1.4, vertexColors: true, envMapIntensity: 0.5 });

  // one rock, fitted to `size` and sitting at `at`
  function rock(m, r, { at, size, flatTop = false, moss = 0.4, tint = 0x8f887c, level = 4, breaks = 12, turn = 0 }) {
    const { P, F } = ico(level);
    const off = V(r() * 40, r() * 40, r() * 40);
    const planes = [];
    for (let i = 0; i < breaks; i++) planes.push([anyDir(r), 0.66 + r() * 0.3, 0.92]);
    if (flatTop) planes.push([V(0, 1, 0), 0.46, 1]);
    planes.push([V(0, -1, 0), 0.5, 1]); // sits flat on the floor
    const pts = P.map((d) => {
      const q = d.clone().multiplyScalar(1.5).add(off);
      const k = 1 + (fbm(q.x, q.y, q.z) - 0.5) * 0.85 + (fbm(q.x * 3.3, q.y * 3.3, q.z * 3.3, 3) - 0.5) * 0.24;
      const p = d.clone().multiplyScalar(k);
      planes.forEach(([n, lim, hard]) => {
        const s = p.dot(n) - lim;
        if (s > 0) p.addScaledVector(n, -s * hard);
      });
      p.addScaledVector(d, (noise3(q.x * 8, q.y * 8, q.z * 8) - 0.5) * 0.045);
      return p;
    });
    const bb = new T.Box3().setFromPoints(pts);
    const s = V().subVectors(bb.max, bb.min);
    const ct = Math.cos(turn), st = Math.sin(turn);
    pts.forEach((p) => {
      const x = ((p.x - (bb.min.x + bb.max.x) / 2) / s.x) * size.x, z = ((p.z - (bb.min.z + bb.max.z) / 2) / s.z) * size.z;
      p.set(x * ct + z * st + at.x, ((p.y - bb.min.y) / s.y) * size.y + at.y, -x * st + z * ct + at.z);
    });
    const vn = pts.map(() => V());
    const fn = F.map(([a, b, c]) => {
      const n = V().subVectors(pts[b], pts[a]).cross(V().subVectors(pts[c], pts[a]));
      vn[a].add(n);
      vn[b].add(n);
      vn[c].add(n);
      return n.clone().normalize();
    });
    vn.forEach((n) => n.normalize());
    const base = col(tint), dark = base.clone().multiplyScalar(0.55), light = base.clone().multiplyScalar(1.35), rust = col(0x8a7050);
    const mossA = col(0x52662a), mossB = col(0x7a8a34);
    const paint = (p, n) => {
      const a = fbm(p.x * 0.1 + off.x, p.y * 0.26, p.z * 0.1), b = noise3(p.x * 0.8, p.y * 0.8, p.z * 0.8);
      const c = base.clone().lerp(dark, clamp((0.47 - a) * 4, 0, 1)).lerp(light, clamp((a - 0.55) * 5, 0, 1));
      c.lerp(rust, clamp((fbm(p.x * 0.07, p.y * 0.07 + 5, p.z * 0.07) - 0.55) * 4, 0, 0.7));
      c.multiplyScalar(0.82 + b * 0.36);
      c.multiplyScalar(0.55 + 0.45 * clamp((p.y - at.y) / (size.y * 0.5), 0, 1));
      if (moss > 0) {
        const k = clamp((n.y - 0.5) * 3, 0, 1) * clamp((fbm(p.x * 0.13 + 9, p.y * 0.13, p.z * 0.13) - (0.66 - moss * 0.22)) * 11, 0, 1);
        if (k > 0) c.lerp(noise3(p.x * 1.3, p.y * 1.3, p.z * 1.3) > 0.5 ? mossA : mossB, k);
      }
      return c;
    };
    F.forEach((f, i) => {
      const ax = Math.abs(fn[i].x), ay = Math.abs(fn[i].y), az = Math.abs(fn[i].z);
      const ids = f.map((v) => {
        const p = pts[v];
        const n = vn[v].clone().lerp(fn[i], 0.5).normalize();
        const uv = ax > ay && ax > az ? [p.z, p.y] : ay > az ? [p.x, p.z] : [p.x, p.y];
        return m.vert(p, n, uv[0] / 20, uv[1] / 20, paint(p, n));
      });
      m.tri(ids[0], ids[1], ids[2]);
    });
  }
  // little stones scattered about
  function pebbles(m, r, n, rx, rz, smin, smax) {
    for (let i = 0; i < n; i++) {
      const s = smin + r() * r() * (smax - smin);
      rock(m, r, { at: V((r() * 2 - 1) * (rx - s), -0.1, (r() * 2 - 1) * (rz - s)), size: V(s * (0.9 + r() * 0.7), s * (0.45 + r() * 0.4), s * (0.8 + r() * 0.5)), moss: 0, level: s > 2.6 ? 2 : 1, breaks: 6, turn: r() * TAU, tint: [0x8f887c, 0xa39a8a, 0x6f6a64, 0x9a8a72][(r() * 4) | 0] });
    }
  }

  S.define('xrock', {
    build(g, o, w, h, d) {
      const r = rng(o.seed || 3), m = Builder();
      const kind = o.kind || 'boulder';
      if (kind === 'cluster') {
        rock(m, r, { at: V(-w * 0.14, 0, -d * 0.1), size: V(w * 0.52, h, d * 0.66), moss: 0.45 });
        rock(m, r, { at: V(w * 0.25, 0, d * 0.04), size: V(w * 0.4, h * 0.66, d * 0.54), turn: 0.7, moss: 0.3 });
        rock(m, r, { at: V(-w * 0.3, 0, d * 0.24), size: V(w * 0.27, h * 0.36, d * 0.4), turn: 2.1, level: 3 });
        rock(m, r, { at: V(w * 0.05, 0, d * 0.3), size: V(w * 0.2, h * 0.26, d * 0.3), turn: 4, level: 3 });
        rock(m, r, { at: V(w * 0.34, 0, -d * 0.27), size: V(w * 0.24, h * 0.3, d * 0.34), turn: 5.1, level: 3 });
        pebbles(m, r, 14, w / 2, d / 2, 1.2, 4);
      } else if (kind === 'podium') {
        // flat on top, so somebody can stand on it
        rock(m, r, { at: V(0, 0, 0), size: V(w * 0.98, h, d * 0.98), flatTop: true, moss: 0.05, level: 5, breaks: 14 });
      } else if (kind === 'pebbles') {
        pebbles(m, r, 150, w / 2, d / 2, 0.8, Math.min(h * 2, 8));
      } else {
        rock(m, r, { at: V(0, 0, 0), size: V(w * 0.94, h, d * 0.94), level: w > 36 ? 5 : 4, moss: o.moss ?? 0.4 });
        pebbles(m, r, 7, w / 2, d / 2, 1, 3);
      }
      m.mesh(g, stone());
    },
  });

  // the cut end of a log or stump: growth rings
  const rings = () => canvasTex('xRingT', 256, 256, (c, w, h) => {
    const r = rng(95);
    c.fillStyle = '#c99c68';
    c.fillRect(0, 0, w, h);
    for (let k = 4; k < 124; k += 3 + r() * 5) {
      c.strokeStyle = `rgba(104,66,32,${0.25 + r() * 0.5})`;
      c.lineWidth = 1 + r() * 2.2;
      c.beginPath();
      for (let a = 0; a <= 64; a++) {
        const t = (a / 64) * TAU, rr = k + Math.sin(t * 3 + k * 0.2) * 1.8 + Math.sin(t * 7) * 0.8;
        const x = w / 2 + 6 + Math.cos(t) * rr, y = h / 2 - 4 + Math.sin(t) * rr;
        if (a) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const t = r() * TAU;
      c.strokeStyle = 'rgba(60,34,16,0.55)';
      c.lineWidth = 1.5 + r() * 2;
      c.beginPath();
      c.moveTo(w / 2 + Math.cos(t) * 18 * r(), h / 2 + Math.sin(t) * 18 * r());
      c.lineTo(w / 2 + Math.cos(t + 0.05) * (50 + r() * 70), h / 2 + Math.sin(t + 0.05) * (50 + r() * 70));
      c.stroke();
    }
    c.strokeStyle = 'rgba(70,46,26,0.9)';
    c.lineWidth = 10;
    c.beginPath();
    c.arc(w / 2, h / 2, 123, 0, TAU);
    c.stroke();
  });
  const cut = () => std(0xffffff, 0.85, 0, { key: 'xCutWood', map: rings(), vertexColors: true });
  // a flat cap over one end of a limb: centre `c`, axis `n`, radius rad
  function cap(m, c, n, rad, r, wob = 0.08) {
    const a = Math.abs(n.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0);
    const u = V().crossVectors(a, n).normalize(), v = V().crossVectors(n, u).normalize();
    const white = col(0xffffff);
    const mid = m.vert(c, n, 0.5, 0.5, white);
    const N = 28, ids = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * TAU, k = rad * (1 + (noise3((i % N) * 0.9, rad, 2) - 0.5) * wob * 2);
      ids.push(m.vert(c.clone().addScaledVector(u, Math.cos(t) * k).addScaledVector(v, Math.sin(t) * k), n, 0.5 + Math.cos(t) * 0.48, 0.5 + Math.sin(t) * 0.48, white));
    }
    for (let i = 0; i < N; i++) m.tri(mid, ids[i], ids[i + 1]);
  }

  S.define('xstump', {
    build(g, o, w, h, d) {
      const r = rng(23), R = Math.min(w, d) / 2 - 0.5;
      const wood = Builder(), top = Builder();
      const rad = R * 0.62;
      limb(wood, [V(0, -0.5, 0), V(0.4, h * 0.5, 0), V(0, h, 0)], rad * 1.12, rad * 0.95, { seg: 12, radial: 28, knob: 0.16 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + r() * 0.5, c = Math.cos(a), s = Math.sin(a);
        limb(wood, [V(c * rad * 0.6, h * 0.55, s * rad * 0.6), V(c * rad * 1.02, h * 0.18, s * rad * 1.02), V(c * R * 0.97, 0.3, s * R * 0.97)], rad * 0.34, rad * 0.07, { seg: 7, radial: 8, knob: 0.3 });
      }
      cap(top, V(0, h, 0), V(0, 1, 0), rad * 0.97, r, 0.14);
      wood.mesh(g, barkMat('oak'));
      top.mesh(g, cut());
    },
  });

  S.define('xlog', {
    build(g, o, w, h, d) {
      const r = rng(29);
      const wood = Builder(), ends = Builder();
      const rad = Math.min(h / 2, d * 0.36);
      const x = w / 2 - 1;
      const c = limb(wood, [V(-x, rad, 0.6), V(-x * 0.34, rad * 0.98, -1), V(x * 0.3, rad * 1.01, 0.8), V(x, rad * 0.94, -0.4)], rad * 0.98, rad * 0.86, { seg: 30, radial: 24, knob: 0.12 });
      cap(ends, c.getPointAt(0), c.getTangentAt(0).negate(), rad * 0.98, r);
      cap(ends, c.getPointAt(1), c.getTangentAt(1), rad * 0.86, r);
      // a couple of broken branch stubs
      [[0.3, 0.9, 1], [0.68, -0.4, -1]].forEach(([t, lift, side]) => {
        const p = c.getPointAt(t);
        const q = p.clone().add(V(2.5, lift > 0 ? h * 0.55 : rad * 0.2, side * (d / 2 - 1.5)));
        q.y = Math.min(q.y, h);
        const s = limb(wood, [p, p.clone().lerp(q, 0.55).add(V(0, 1, 0)), q], rad * 0.3, rad * 0.14, { seg: 6, radial: 10, knob: 0.2 });
        cap(ends, q, s.getTangentAt(1), rad * 0.14, r);
      });
      wood.mesh(g, barkMat('oak'));
      ends.mesh(g, cut());
      // moss along the top
      const m = Builder(), white = col(0xffffff);
      for (let i = 0; i < 70; i++) {
        const t = 0.06 + r() * 0.88;
        if (noise3(t * 9, 1, 1) < 0.45) continue;
        const p = c.getPointAt(t), a = (r() - 0.5) * 1.3;
        const n = V(0, Math.cos(a), Math.sin(a));
        const at = p.clone().addScaledVector(n, lerp(rad * 0.98, rad * 0.86, t) * 1.04);
        const up = V(1, 0, 0).applyAxisAngle(n, r() * TAU);
        card(m, at.clone().addScaledVector(up, -2), up, V().crossVectors(n, up).normalize(), 4, 4, n, white.clone().multiplyScalar(0.8 + r() * 0.5), 0.12);
      }
      m.mesh(g, leafMat('box'));
    },
  });

  const flameTex = () => canvasTex('xFlameT', 128, 256, (c, w, h) => {
    const tongue = (k, stops) => {
      const gr = c.createLinearGradient(0, h, 0, h * (1 - k));
      stops.forEach(([at, colr]) => gr.addColorStop(at, colr));
      c.fillStyle = gr;
      c.beginPath();
      c.moveTo(w / 2, h);
      c.bezierCurveTo(w / 2 - w * 0.48 * k, h - 10, w / 2 - w * 0.34 * k, h - h * 0.45 * k, w / 2 + 6 * k, h - h * k);
      c.bezierCurveTo(w / 2 + w * 0.06, h - h * 0.6 * k, w / 2 + w * 0.5 * k, h - h * 0.35 * k, w / 2, h);
      c.fill();
    };
    tongue(1, [[0, 'rgba(255,120,10,0.95)'], [0.6, 'rgba(235,60,10,0.8)'], [1, 'rgba(190,30,0,0)']]);
    tongue(0.72, [[0, 'rgba(255,190,30,1)'], [0.7, 'rgba(255,140,10,0.85)'], [1, 'rgba(255,90,0,0.1)']]);
    tongue(0.42, [[0, 'rgba(255,250,200,1)'], [1, 'rgba(255,220,80,0.3)']]);
  });
  // flames: cards standing round a point, glowing
  function flames(g, x, y, z, size, n, r) {
    const mat = M('xFlameM', () => new T.MeshBasicMaterial({ map: flameTex(), transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI + r() * 0.3, s = size * (i < 3 ? 1 : 0.55 + r() * 0.3);
      const geo = new T.PlaneGeometry(s * 0.56, s);
      geo.translate(0, s / 2, 0);
      geo.userData.noShadow = true;
      const off = i < 3 ? 0 : size * 0.22;
      const f = add(g, geo, mat, x + Math.cos(a * 2.7) * off, y, z + Math.sin(a * 2.7) * off);
      f.rotation.y = a;
      f.rotation.z = (r() - 0.5) * 0.2;
      f.castShadow = false;
    }
  }

  S.define('xcampfire', {
    build(g, o, w, h, d) {
      const r = rng(31), R = Math.min(w, d) / 2 - 0.5;
      const stones = Builder();
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, s = R * 0.34;
        rock(stones, r, { at: V(Math.cos(a) * (R - s * 0.55), -0.2, Math.sin(a) * (R - s * 0.55)), size: V(s * (1 + r() * 0.2), s * (0.55 + r() * 0.3), s * 0.82), moss: 0, level: 2, breaks: 7, turn: -a + PI / 2, tint: [0x827c74, 0x968c7e, 0x6a655f][i % 3] });
      }
      stones.mesh(g, stone());
      // ash and glowing embers
      const embers = canvasTex('xEmberT', 256, 256, (c, cw, ch) => {
        const q = rng(33);
        c.fillStyle = '#1c1612';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 900; i++) {
          const a = q() * TAU, k = Math.pow(q(), 0.8) * cw * 0.45;
          const hot = q() * (1 - k / (cw * 0.5));
          c.fillStyle = hot > 0.45 ? '#ffd060' : hot > 0.28 ? '#f06010' : hot > 0.14 ? '#8a2408' : q() < 0.5 ? '#6a625a' : '#2c2420';
          c.beginPath();
          c.arc(cw / 2 + Math.cos(a) * k, ch / 2 + Math.sin(a) * k, 2 + q() * 5, 0, TAU);
          c.fill();
        }
      });
      const bed = add(g, new T.CircleGeometry(R * 0.66, 40), std(0xffffff, 1, 0, { key: 'xEmbers', map: embers, emissive: 0xffffff, emissiveMap: embers, emissiveIntensity: 0.85 }), 0, 0.5, 0);
      bed.rotation.x = -PI / 2;
      // split logs leaning into each other, charred at the tips
      const wood = Builder(), char = Builder(), ends = Builder();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.3, c = Math.cos(a), s = Math.sin(a);
        const from = V(c * R * 0.62, R * 0.1, s * R * 0.62), to = V(-c * R * 0.06, h * 0.46, -s * R * 0.06);
        const mid = from.clone().lerp(to, 0.62);
        limb(wood, [from, mid], R * 0.085, R * 0.078, { seg: 4, radial: 10, knob: 0.18 });
        limb(char, [mid, to], R * 0.078, R * 0.045, { seg: 4, radial: 10, knob: 0.3 });
        cap(ends, from, from.clone().sub(to).normalize(), R * 0.085, r);
      }
      wood.mesh(g, barkMat('oak'));
      char.mesh(g, std(0x1a1512, 0.9, 0, { key: 'xChar', vertexColors: true, emissive: 0x2a0800, emissiveIntensity: 0.6 }));
      ends.mesh(g, cut());
      flames(g, 0, h * 0.12, 0, Math.min(h * 0.88, R * 1.5), 8, r);
    },
  });

  S.define('xtoadstools', {
    build(g, o, w, h, d) {
      const r = rng(35), R = Math.min(w, d) / 2 - 0.5;
      const stem = std(0xefe7d2, 0.65, 0, { key: 'xStem' });
      const red = std(0xc22a20, 0.35, 0, { key: 'xCapRed' });
      const gill = std(0xe8dcc0, 0.8, 0, { key: 'xGill', side: T.DoubleSide });
      const spot = std(0xf6f1e4, 0.6, 0, { key: 'xSpot' });
      const blob = new T.IcosahedronGeometry(1, 1);
      [[0, 0, 1], [-0.52, 0.3, 0.6], [0.5, 0.36, 0.44], [0.4, -0.45, 0.72], [-0.34, -0.52, 0.36]].forEach(([x, z, k]) => {
        const H = h * k, cr = R * 0.46 * (0.45 + k * 0.55);
        const px = x * R, pz = z * R;
        lathe(g, [[0.001, 0], [cr * 0.3, 0], [cr * 0.34, H * 0.1], [cr * 0.2, H * 0.34], [cr * 0.17, H * 0.72]], stem, px, 0, pz, 24);
        const grp = new T.Group();
        grp.position.set(px, H * 0.66, pz);
        grp.rotation.set((r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25);
        g.add(grp);
        const ch = H * 0.34;
        const profile = [[cr, 0], [cr * 0.97, ch * 0.22], [cr * 0.82, ch * 0.58], [cr * 0.52, ch * 0.86], [cr * 0.001, ch]];
        lathe(grp, profile, red, 0, 0, 0, 40);
        lathe(grp, [[cr * 0.16, ch * 0.16], [cr, 0]], gill, 0, 0, 0, 40);
        for (let i = 0; i < 16; i++) {
          const t = 0.18 + r() * 0.74, a = r() * TAU;
          const k2 = Math.min(profile.length - 2, Math.floor(t * (profile.length - 1))), f = t * (profile.length - 1) - k2;
          const rr = lerp(profile[k2][0], profile[k2 + 1][0], f), yy = lerp(profile[k2][1], profile[k2 + 1][1], f);
          const s = cr * (0.05 + r() * 0.07);
          add(grp, blob, spot, Math.cos(a) * rr * 0.99, yy, Math.sin(a) * rr * 0.99).scale.set(s, s * 0.5, s);
        }
      });
    },
  });

  // tall pieces fill their library tile rather than sitting small in the middle
  ['xoak', 'xblossom', 'xwillow', 'xbirch', 'xpine', 'xfir', 'xbare', 'palm'].forEach((n) => { S.registry[n].frame = 'model'; });

  // shared with the set pieces (js/models/scenery.js)
  SP.natureKit = { Builder, V, noise3, fbm, limb, card, pot, rock, stone, flames, planks, timber };
})();
