/*
 * Detailed 3D models of real stage gear, built from the makers' published
 * sizes. Each model is ORIGINAL geometry made here in code (no photos, renders
 * or logos from the makers): it is shaped and coloured to read as the product
 * it is named after, at its real size.
 *
 * The same model draws both views:
 *   - the 3D view (js/view3d.js) places it on the stage;
 *   - the 2D plan uses a top-down render of it (SP.models.planImage), so the
 *     plan and the 3D view always match.
 *
 * Units: inches. Axes: x = across (stage right to left as the audience sees
 * it, +x to their right), y = up, z = toward the audience. A model is built
 * centred on x = z = 0 with its base at y = 0, filling width w (x), height h
 * (y) and depth d (z). The side facing the audience is +z.
 *
 * Library items use a model with `model: 'name'` and options in `mo`.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const T = window.THREE;
  if (!T) return;

  const mm = (v) => v / 25.4;
  const PI = Math.PI;

  /* ------------------------------------------------------------ helpers */

  // Small seeded random so textures and rack gear look the same every time.
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  const shared = new Set(); // materials and textures kept for reuse
  const matCache = new Map();
  function M(key, make) {
    let m = matCache.get(key);
    if (!m) {
      m = make();
      m.userData.shared = true;
      matCache.set(key, m);
      shared.add(m);
    }
    return m;
  }
  const std = (color, rough = 0.6, metal = 0, extra = {}) =>
    M(`s|${color}|${rough}|${metal}|${JSON.stringify(Object.keys(extra))}|${extra.key || ''}`, () => {
      const o = { color, roughness: rough, metalness: metal, ...extra };
      delete o.key;
      return new T.MeshStandardMaterial(o);
    });
  const MAT = {
    chrome: () => std(0xeeeeee, 0.12, 1),
    alu: () => std(0xc9ccd0, 0.35, 0.9),
    brushed: () => std(0xb7bbc0, 0.45, 0.8),
    black: () => std(0x151515, 0.6, 0.1),
    satin: () => std(0x1d1d1f, 0.45, 0.35), // black stand finish
    rubber: () => std(0x0d0d0d, 0.95, 0),
    tolex: () => std(0x202020, 0.72, 0, { map: tex('tolex'), bumpMap: tex('tolex'), bumpScale: 0.6, key: 'tolex' }),
    white: () => std(0xf2f2ee, 0.5, 0),
    bronze: () => std(0xd7a64a, 0.28, 1, { map: tex('cymbal'), key: 'cym' }),
    head: () => std(0xf3efe4, 0.75, 0, { map: tex('coated'), key: 'head' }),
    glass: () => std(0x0b0f14, 0.08, 0.2, { key: 'glass' }),
  };

  /* ----------------------------------------------------------- textures */

  const texCache = new Map();
  function canvasTex(key, w, h, draw, repeat) {
    let t = texCache.get(key);
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    t = new T.CanvasTexture(c);
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    t.userData = { shared: true };
    texCache.set(key, t);
    return t;
  }
  function noise(g, w, h, n, a, seed = 7, light = false) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      g.fillStyle = light ? `rgba(255,255,255,${r() * a})` : `rgba(0,0,0,${r() * a})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  }

  // staggered rows of grille holes: an even number of rows 8px apart or less,
  // so a repeating 128px tile has no seam
  function holes(g, w, h, radius) {
    const rows = 18;
    for (let r = 0; r <= rows; r++)
      for (let x = (r % 2) * 4; x < w + 8; x += 8) {
        g.beginPath();
        g.arc(x, (r * h) / rows, radius, 0, PI * 2);
        g.fill();
      }
  }

  const TEX = {
    tolex: () =>
      canvasTex('tolex', 256, 256, (g, w, h) => {
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, w, h);
        noise(g, w, h, 9000, 0.22, 3);
        noise(g, w, h, 3000, 0.4, 5, true);
      }, [6, 6]),
    coated: () =>
      canvasTex('coated', 256, 256, (g, w, h) => {
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, w, h);
        noise(g, w, h, 6000, 0.08, 11);
      }),
    cymbal: () =>
      canvasTex('cymbal', 512, 512, (g, w) => {
        const c = w / 2;
        g.fillStyle = '#d9a845';
        g.fillRect(0, 0, w, w);
        for (let r = 4; r < c; r += 2.2) {
          g.strokeStyle = `rgba(${(r * 13) % 2 ? 255 : 90},${(r * 13) % 2 ? 230 : 60},${(r * 13) % 2 ? 160 : 20},${0.12 + ((r * 7) % 5) / 30})`;
          g.lineWidth = 1.2;
          g.beginPath();
          g.arc(c, c, r, 0, PI * 2);
          g.stroke();
        }
      }),
    // perforated steel grille (pro loudspeakers)
    perf: () =>
      canvasTex('perf', 128, 128, (g, w, h) => {
        g.fillStyle = '#4a4a4d';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#0a0a0a';
        holes(g, w, h, 2.6);
      }, [10, 10]),
    // the same hole pattern as an alpha map (white = steel, black = hole)
    perfA: () =>
      canvasTex('perfA', 128, 128, (g, w, h) => {
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#000000';
        holes(g, w, h, 3);
      }, [10, 10]),
    blackDeck: () =>
      canvasTex('deck', 512, 256, (g, w, h) => {
        g.fillStyle = '#202020';
        g.fillRect(0, 0, w, h);
        noise(g, w, h, 14000, 0.25, 21);
        noise(g, w, h, 5000, 0.07, 22, true);
      }),
    laminate: () =>
      canvasTex('lam', 256, 256, (g, w, h) => {
        g.fillStyle = '#262626';
        g.fillRect(0, 0, w, h);
        const r = rng(31);
        for (let i = 0; i < 2500; i++) {
          g.fillStyle = `rgba(0,0,0,${0.25 * r()})`;
          g.fillRect(r() * w, r() * h, 2, 2);
        }
        for (let i = 0; i < 900; i++) {
          g.fillStyle = `rgba(255,255,255,${0.06 * r()})`;
          g.fillRect(r() * w, r() * h, 2, 2);
        }
      }, [3, 3]),
    rosewood: () =>
      canvasTex('rw', 64, 512, (g, w, h) => {
        g.fillStyle = '#3a2216';
        g.fillRect(0, 0, w, h);
        const r = rng(41);
        for (let i = 0; i < 80; i++) {
          g.strokeStyle = `rgba(${r() < 0.5 ? '20,10,5' : '90,50,30'},0.5)`;
          g.lineWidth = 1 + r() * 2;
          const x = r() * w;
          g.beginPath();
          g.moveTo(x, 0);
          g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.7, x + 2, h);
          g.stroke();
        }
      }),
    maple: () =>
      canvasTex('mp', 64, 512, (g, w, h) => {
        g.fillStyle = '#e3c48e';
        g.fillRect(0, 0, w, h);
        const r = rng(43);
        for (let i = 0; i < 60; i++) {
          g.strokeStyle = `rgba(160,110,50,${0.15 + r() * 0.2})`;
          g.lineWidth = 1;
          const x = r() * w;
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x + (r() - 0.5) * 10, h);
          g.stroke();
        }
      }),
    woodStave: () =>
      canvasTex('stave', 512, 128, (g, w, h) => {
        const r = rng(51);
        const n = 12;
        for (let i = 0; i < n; i++) {
          const v = 0.8 + r() * 0.35;
          g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(86 * v)},${Math.round(44 * v)})`;
          g.fillRect((i * w) / n, 0, w / n, h);
          g.fillStyle = 'rgba(40,20,10,0.6)';
          g.fillRect((i * w) / n, 0, 1.5, h);
          for (let k = 0; k < 8; k++) {
            g.fillStyle = `rgba(80,40,20,${r() * 0.25})`;
            g.fillRect((i * w) / n + r() * (w / n), 0, 1, h);
          }
        }
      }),
    sparkleRed: () =>
      canvasTex('spR', 256, 256, (g, w, h) => {
        g.fillStyle = '#8e0f14';
        g.fillRect(0, 0, w, h);
        noise(g, w, h, 5000, 0.9, 61, true);
        noise(g, w, h, 5000, 0.4, 62);
      }, [4, 1]),
    oyster: () =>
      canvasTex('oys', 512, 256, (g, w, h) => {
        g.fillStyle = '#18181a';
        g.fillRect(0, 0, w, h);
        const r = rng(71);
        for (let i = 0; i < 160; i++) {
          const x = r() * w, y = r() * h, rr = 10 + r() * 40;
          const gr = g.createRadialGradient(x, y, 0, x, y, rr);
          gr.addColorStop(0, `rgba(200,200,210,${0.18 + r() * 0.25})`);
          gr.addColorStop(1, 'rgba(200,200,210,0)');
          g.fillStyle = gr;
          g.beginPath();
          g.ellipse(x, y, rr * 1.8, rr * 0.5, r() * PI, 0, PI * 2);
          g.fill();
        }
      }, [2, 1]),
    vibeBar: () =>
      canvasTex('vb', 64, 256, (g, w, h) => {
        g.fillStyle = '#c8ccd2';
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          g.fillStyle = `rgba(255,255,255,${0.15 + ((y * 7) % 5) / 25})`;
          g.fillRect(0, y, w, 1);
        }
      }),
  };
  function tex(name) {
    return TEX[name]();
  }

  // Lacquered guitar finishes, painted as a burst from the middle of the body.
  function burstTex(kind) {
    return canvasTex('burst|' + kind, 512, 512, (g, w, h) => {
      const cx = w / 2, cy = h * 0.42;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.62);
      const stops = {
        cherry: [[0, '#f0b24a'], [0.45, '#d8892e'], [0.72, '#a3331b'], [1, '#4a0f08']],
        tobacco: [[0, '#e9b04a'], [0.45, '#c0702a'], [0.78, '#3d1d0c'], [1, '#120804']],
        three: [[0, '#f4c64a'], [0.42, '#d98a1f'], [0.62, '#8a2410'], [0.8, '#1d0a05'], [1, '#0a0503']],
        honey: [[0, '#f2c873'], [0.6, '#d9a04e'], [1, '#8a5420']],
        white: [[0, '#f1ede1'], [1, '#e2dccb']],
        black: [[0, '#151515'], [1, '#080808']],
        red: [[0, '#c4161c'], [1, '#7a0a0e']],
        blonde: [[0, '#f1d9a0'], [1, '#d9b26a']],
        natural: [[0, '#e3c48e'], [1, '#b88a4d']],
      }[kind] || [[0, '#999'], [1, '#666']];
      stops.forEach(([o, c]) => gr.addColorStop(o, c));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      if (kind === 'cherry' || kind === 'tobacco' || kind === 'honey') {
        // flamed maple figure
        const r = rng(91);
        for (let i = 0; i < 70; i++) {
          const y = r() * h;
          g.strokeStyle = `rgba(${r() < 0.5 ? '255,220,150' : '90,30,10'},${0.05 + r() * 0.08})`;
          g.lineWidth = 2 + r() * 5;
          g.beginPath();
          g.moveTo(0, y);
          g.bezierCurveTo(w * 0.3, y - 20, w * 0.7, y + 20, w, y);
          g.stroke();
        }
      }
    });
  }

  /* --------------------------------------------------------- geometry */

  function add(g, geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }
  // Box by its centre.
  const box = (g, w, h, d, mat, x, y, z) => add(g, new T.BoxGeometry(w, h, d), mat, x, y, z);
  // Box by its base: x, z centre, y bottom.
  const boxB = (g, w, h, d, mat, x, y, z) => box(g, w, h, d, mat, x, y + h / 2, z);
  // Curved parts get enough segments to look smooth; 6 or fewer is kept on purpose (hex nuts, posts).
  const smooth = (seg, min) => (seg <= 6 ? seg : Math.max(seg, min));
  function cyl(g, rt, rb, h, mat, x, y, z, seg = 32) {
    seg = smooth(seg, 32);
    return add(g, new T.CylinderGeometry(rt, rb, h, seg), mat, x, y + h / 2, z);
  }
  // Rod between two points.
  const UP = new T.Vector3(0, 1, 0);
  function rod(g, a, b, r, mat, seg = 16) {
    if (r > 0.12) seg = smooth(seg, 16);
    const A = new T.Vector3(...a), B = new T.Vector3(...b);
    const len = A.distanceTo(B);
    const m = add(g, new T.CylinderGeometry(r, r, len, seg), mat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
    return m;
  }
  function sphere(g, r, mat, x, y, z, seg = 24) {
    seg = Math.max(seg, r > 0.5 ? 24 : 12);
    return add(g, new T.SphereGeometry(r, seg, Math.max(8, seg / 2)), mat, x, y, z);
  }
  function torus(g, R, r, mat, x, y, z, rotX = PI / 2, seg = 48) {
    const m = add(g, new T.TorusGeometry(R, r, 12, Math.max(seg, 48)), mat, x, y, z);
    m.rotation.x = rotX;
    return m;
  }
  function rrectShape(w, h, r) {
    const s = new T.Shape();
    const x = -w / 2, y = -h / 2;
    r = Math.min(r, w / 2, h / 2);
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  // Rounded-edge box (cabinet), centred, with bevel radius r.
  function rbox(g, w, h, d, r, mat, x, y, z) {
    const b = Math.min(r, w / 4, h / 4, d / 4);
    const geo = new T.ExtrudeGeometry(rrectShape(w - b * 2, h - b * 2, b * 0.6), {
      depth: d - b * 2,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 4,
      curveSegments: 10,
    });
    geo.translate(0, 0, -(d - b * 2) / 2);
    return add(g, geo, mat, x, y, z);
  }
  // A shape in the y-z plane (side profile, [z, y] points) extruded across x.
  function profileX(g, pts, w, mat, bevel = 0) {
    const s = new T.Shape();
    pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    // (bevel is kept as a soft edge on the two side faces only, so the profile stays exact)
    const geo = new T.ExtrudeGeometry(s, {
      depth: w - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: 0,
      bevelOffset: 0,
      bevelSegments: 1,
    });
    // shape x -> world z, shape y -> world y, extrude z -> world x
    geo.rotateY(-PI / 2);
    geo.translate((w - bevel * 2) / 2, 0, 0);
    return add(g, geo, mat);
  }
  // A plane facing +z, by centre.
  function plane(g, w, h, mat, x, y, z) {
    return add(g, new T.PlaneGeometry(w, h), mat, x, y, z);
  }
  // A flat plane lying face up.
  function plate(g, w, d, mat, x, y, z) {
    const m = add(g, new T.PlaneGeometry(w, d), mat, x, y, z);
    m.rotation.x = -PI / 2;
    return m;
  }
  function lathe(g, pts, mat, x, y, z, seg = 40) {
    return add(g, new T.LatheGeometry(pts.map(([r, h]) => new T.Vector2(r, h)), seg), mat, x, y, z);
  }
  // Mesh with a texture painted by a function, on a face-up plate.
  function paintedPlate(g, w, d, key, px, draw, x, y, z, opts = {}) {
    const t = canvasTex(key, Math.round(w * px), Math.round(d * px), (c, cw, ch) => draw(c, cw, ch, px));
    const mat = M('pp|' + key, () => new T.MeshStandardMaterial({ map: t, roughness: opts.rough ?? 0.5, metalness: opts.metal ?? 0.1 }));
    return plate(g, w, d, mat, x, y, z);
  }
  function paintedFace(g, w, h, key, px, draw, x, y, z, opts = {}) {
    const t = canvasTex(key, Math.round(w * px), Math.round(h * px), (c, cw, ch) => draw(c, cw, ch, px));
    const mat = M('pf|' + key, () => new T.MeshStandardMaterial({ map: t, roughness: opts.rough ?? 0.5, metalness: opts.metal ?? 0.1, emissive: opts.glow ? 0xffffff : 0x000000, emissiveMap: opts.glow ? t : null, emissiveIntensity: opts.glow || 0 }));
    return plane(g, w, h, mat, x, y, z);
  }

  // Parody name badge (Mike's joke brands: Darshalls, Sender, Bampeg, Board, Fox).
  // Lettering is a generic script or sans in the spirit of an amp badge, never a copy of a maker's logo.
  const BADGE = {
    script: { font: '{s}px SPDarshalls,"Brush Script MT",cursive', fill: '#f4f1e8', stroke: 'rgba(0,0,0,0.55)' },
    chrome: { font: '{s}px SPSender,"Segoe Script",cursive', fill: 'chrome', stroke: '#1c1c1e' },
    cream: { font: '{s}px SPBampeg,"Trebuchet MS",sans-serif', fill: '#efe6cf', stroke: 'rgba(0,0,0,0.6)' },
    sans: { font: '800 {s}px "Arial Rounded MT Bold","Helvetica Rounded","Arial Black","DejaVu Sans",sans-serif', fill: '#ffffff', stroke: null },
    block: { font: '700 {s}px Georgia,"Times New Roman","DejaVu Serif",serif', fill: '#efe6cf', stroke: 'rgba(0,0,0,0.5)' },
    gold: { font: '700 {s}px Georgia,"Times New Roman","DejaVu Serif",serif', fill: 'gold', stroke: 'rgba(30,18,0,0.85)' },
    // headstock lettering: dark script on bare maple, pale script on black
    ink: { font: '{s}px SPSender,"Segoe Script",cursive', fill: '#14100e', stroke: null },
    pearl: { font: '{s}px SPBampeg,"Segoe Script",cursive', fill: '#efe9d8', stroke: null },
  };
  // load the embedded badge fonts; once in, repaint any badges drawn with a fallback font
  const badgeRedraws = [];
  let fontPending = 0;
  if (SP.badgeFonts && window.FontFace && document.fonts) {
    Object.entries(SP.badgeFonts).forEach(([name, src]) => {
      fontPending++;
      new FontFace(name, `url(${src})`).load().then((f) => {
        document.fonts.add(f);
      }).catch(() => {}).finally(() => {
        if (--fontPending) return;
        badgeRedraws.forEach((fn) => fn());
        planCache.clear();
        thumbCache.clear();
        window.dispatchEvent(new Event('sp:models-ready'));
      });
    });
  }
  function badge(g, text, style, w, h, x, y, z) {
    const st = BADGE[style] || BADGE.script;
    const PX = 48;
    const key = 'badge|' + text + '|' + style + '|' + w + 'x' + h;
    const draw = (c, cw, ch) => {
      c.clearRect(0, 0, cw, ch);
      let size = ch * 0.8;
      c.font = st.font.replace('{s}', size);
      const mw = c.measureText(text).width;
      if (mw > cw * 0.92) size *= (cw * 0.92) / mw;
      c.font = st.font.replace('{s}', Math.floor(size));
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (st.stroke) {
        c.lineWidth = Math.max(2, size * 0.08);
        c.strokeStyle = st.stroke;
        c.strokeText(text, cw / 2, ch * 0.54);
      }
      if (st.fill === 'chrome') {
        const gr = c.createLinearGradient(0, ch * 0.2, 0, ch * 0.85);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(0.45, '#dfe3e8');
        gr.addColorStop(0.55, '#b4bac1');
        gr.addColorStop(1, '#f6f8fa');
        c.fillStyle = gr;
      } else if (st.fill === 'gold') {
        const gr = c.createLinearGradient(0, ch * 0.2, 0, ch * 0.85);
        gr.addColorStop(0, '#fff3c4');
        gr.addColorStop(0.5, '#d9ae48');
        gr.addColorStop(1, '#f0d488');
        c.fillStyle = gr;
      } else c.fillStyle = st.fill;
      c.fillText(text, cw / 2, ch * 0.54);
    };
    const fresh = !texCache.has(key);
    const t = canvasTex(key, Math.round(w * PX), Math.round(h * PX), draw);
    if (fresh && fontPending) badgeRedraws.push(() => {
      draw(t.image.getContext('2d'), t.image.width, t.image.height);
      t.needsUpdate = true;
    });
    const mat = M('bm|' + key, () => new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.15, roughness: 0.35, metalness: st.fill === 'chrome' ? 0.25 : st.fill === 'gold' ? 0.45 : 0.1 }));
    const m = plane(g, w, h, mat, x, y, z);
    m.castShadow = false;
    return m;
  }

  // Pictures decode, and the big files (desk photos, the body data) load, in the
  // background; once all are in, the pictures drawn meanwhile are dropped and
  // 'sp:models-ready' is sent so the app redraws them.
  let photoPending = 0;
  const stalePlans = new Set(), staleThumbs = new Set();
  // a picture lacks something if a texture it uses hasn't decoded, a badge font
  // isn't in, or a logo it paints was still loading
  let late = 0;
  function unfinished(g) {
    let blank = fontPending > 0 || (photoPending > 0 && !!g.userData.late);
    g.traverse((m) => [].concat(m.material || []).forEach((x) => (blank = blank || (!!x.map && !x.map.image))));
    return blank;
  }
  function settle() {
    if (--photoPending > 0) return;
    stalePlans.forEach((k) => planCache.delete(k));
    staleThumbs.forEach((k) => thumbCache.delete(k));
    stalePlans.clear();
    staleThumbs.clear();
    window.dispatchEvent(new Event('sp:models-ready'));
  }
  const scripts = new Map();
  // adds a script once; works from file:// as well
  function loadScript(src) {
    let p = scripts.get(src);
    if (!p) {
      p = new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = () => ok();
        s.onerror = () => {
          scripts.delete(src);
          s.remove();
          fail(new Error('could not load ' + src));
        };
        document.head.appendChild(s);
      });
      scripts.set(src, p);
    }
    return p;
  }
  // a file of model data, fetched the first time something needs it
  const packs = new Map();
  function loadPack(src) {
    let p = packs.get(src);
    if (!p) {
      photoPending++;
      p = loadScript(src);
      packs.set(src, p);
      // after whatever the caller does next (a picture to decode) has begun
      p.then(() => setTimeout(settle), () => {
        console.warn('could not load', src);
        photoPending--;
      });
    }
    return p;
  }
  // the performers' body data is big, so it loads the first time one is drawn
  let people = null;
  function loadPeople() {
    if (!people) {
      people = loadPack('js/models/people-data.js');
      people.then(() => setTimeout(() => window.dispatchEvent(new Event('sp:people-ready'))), () => {});
    }
    return people;
  }

  // A texture from one of the packed desk photos (SP.deskPhotos, data URLs);
  // `pack` is the script that holds it, if it isn't in yet.
  function photoTex(key, pack) {
    let t = texCache.get('photo|' + key);
    if (t) return t;
    t = new T.Texture();
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    texCache.set('photo|' + key, t);
    const decode = () => {
      const src = SP.deskPhotos && SP.deskPhotos[key];
      if (!src) return;
      const img = new Image();
      photoPending++;
      img.onload = () => {
        t.image = img;
        t.needsUpdate = true;
        settle();
      };
      img.onerror = () => photoPending--;
      img.src = src;
    };
    if (pack && !(SP.deskPhotos && SP.deskPhotos[key])) loadPack(pack).then(decode, () => {});
    else decode();
    return t;
  }
  const photosReady = () => photoPending === 0 && fontPending === 0;
  // resolves once everything asked for so far is in (before an export, say)
  const idle = () => new Promise((ok) => {
    const look = () => (photosReady() ? ok() : setTimeout(look, 50));
    look();
  });
  // a picture a model paints into its own canvas (a rug's logo). Returns it if it is
  // decoded; if not, returns null and calls redraw when it is, like a desk photo.
  const painted = new Map();
  function modelImage(src, redraw) {
    let im = painted.get(src);
    if (!im) {
      im = new Image();
      painted.set(src, im);
      im.src = src;
    }
    if (im.complete && im.naturalWidth) return im;
    photoPending++;
    late++;
    im.addEventListener('load', () => { redraw(im); settle(); }, { once: true });
    im.addEventListener('error', settle, { once: true });
    return null;
  }

  const U = { mm, rng, std, MAT, tex, burstTex, canvasTex, noise, add, box, boxB, cyl, rod, sphere, torus, rbox, rrectShape, profileX, plane, plate, lathe, paintedPlate, paintedFace, M, photoTex, modelImage, badge };

  /* ----------------------------------------------------------- registry */

  const REG = {};
  // def: { build(o, w, h, d, pose) -> Group }
  function define(name, def) {
    REG[name] = def;
  }

  // A copy of a model with the pieces that share a material joined into one
  // mesh, so the 3D view draws far fewer of them and looks the same. See-through,
  // instanced, skinned and line pieces stay as they are.
  const joinedCache = new WeakMap();
  function joined(proto) {
    let out = joinedCache.get(proto);
    if (out) return out;
    out = new T.Group();
    out.userData = proto.userData;
    proto.updateMatrixWorld(true);
    const toProto = proto.matrixWorld.clone().invert();
    const buckets = new Map();
    proto.traverseVisible((m) => {
      if (!m.isMesh && !m.isLine && !m.isPoints && !m.isSprite) return;
      const mats = [].concat(m.material).filter(Boolean), geo = m.geometry;
      const at = toProto.clone().multiply(m.matrixWorld);
      const keep = !m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || Object.keys(geo.morphAttributes).length || geo.attributes.tangent || mats.some((x) => x.transparent);
      if (keep) {
        const copy = m.clone(false);
        copy.matrixAutoUpdate = false;
        copy.matrix.copy(at);
        out.add(copy);
        return;
      }
      const total = geo.index ? geo.index.count : geo.attributes.position.count;
      const parts = Array.isArray(m.material) ? geo.groups.map((g) => [m.material[g.materialIndex], g.start, Math.min(g.count, total - g.start)]) : [[m.material, 0, total]];
      const sig = Object.keys(geo.attributes).sort().map((n) => `${n}:${geo.attributes[n].itemSize}:${+geo.attributes[n].normalized}:${geo.attributes[n].array.constructor.name}`).join();
      const range = geo.drawRange;
      parts.forEach(([mat, start, count]) => {
        const from = Math.max(start, range.start), to = Math.min(start + count, range.start + range.count, total);
        if (!mat || !mat.visible || to - from < 3) return;
        const noShadow = !!geo.userData.noShadow;
        const key = mat.uuid + '|' + +noShadow + '|' + m.renderOrder + '|' + sig;
        if (!buckets.has(key)) buckets.set(key, { mat, noShadow, order: m.renderOrder, pieces: [] });
        buckets.get(key).pieces.push({ geo, at, from, to });
      });
    });
    buckets.forEach((b) => {
      const mesh = new T.Mesh(joinGeometry(b.pieces), b.mat);
      mesh.geometry.userData.noShadow = b.noShadow;
      mesh.renderOrder = b.order;
      mesh.userData.shared = true;
      mesh.castShadow = !b.noShadow;
      mesh.receiveShadow = true;
      out.add(mesh);
    });
    joinedCache.set(proto, out);
    return out;
  }
  // one indexed geometry out of parts of several, each moved by its matrix
  // (plain loops: a big plot has over a million vertices to move)
  function joinGeometry(pieces) {
    const index = new Uint32Array(pieces.reduce((n, p) => n + (p.to - p.from), 0));
    let verts = 0, ni = 0;
    const parts = pieces.map(({ geo, at, from, to }) => {
      const src = geo.index && geo.index.array, count = geo.attributes.position.count;
      const map = new Int32Array(count).fill(-1), list = new Int32Array(Math.min(count, to - from));
      const base = verts, first = ni;
      let n = 0;
      for (let i = from; i < to; i++) {
        const k = src ? src[i] : i;
        if (map[k] < 0) {
          map[k] = base + n;
          list[n++] = k;
        }
        index[ni++] = map[k];
      }
      // a mirrored part turns its triangles inside out; turn them back
      if (at.determinant() < 0) for (let i = first; i + 2 < ni; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
      verts += n;
      return { geo, at, list, n, base };
    });
    const g = new T.BufferGeometry();
    Object.keys(pieces[0].geo.attributes).forEach((name) => {
      const a0 = pieces[0].geo.attributes[name], size = a0.itemSize;
      const turned = name === 'position' || name === 'normal';
      const out = new (turned ? Float32Array : a0.array.constructor)(verts * size);
      parts.forEach(({ geo, at, list, n, base }) => {
        const a = geo.attributes[name];
        const plain = !a.isInterleavedBufferAttribute && (!turned || a.array instanceof Float32Array);
        const src = plain ? a.array : null;
        let o = base * size;
        if (name === 'position') {
          const e = at.elements;
          for (let i = 0; i < n; i++, o += 3) {
            const k = list[i];
            const x = plain ? src[k * 3] : a.getX(k), y = plain ? src[k * 3 + 1] : a.getY(k), z = plain ? src[k * 3 + 2] : a.getZ(k);
            out[o] = e[0] * x + e[4] * y + e[8] * z + e[12];
            out[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
            out[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          }
        } else if (name === 'normal') {
          const e = new T.Matrix3().getNormalMatrix(at).elements;
          for (let i = 0; i < n; i++, o += 3) {
            const k = list[i];
            const x = plain ? src[k * 3] : a.getX(k), y = plain ? src[k * 3 + 1] : a.getY(k), z = plain ? src[k * 3 + 2] : a.getZ(k);
            const u = e[0] * x + e[3] * y + e[6] * z, v = e[1] * x + e[4] * y + e[7] * z, w = e[2] * x + e[5] * y + e[8] * z;
            const l = Math.sqrt(u * u + v * v + w * w) || 1;
            out[o] = u / l;
            out[o + 1] = v / l;
            out[o + 2] = w / l;
          }
        } else if (plain) {
          for (let i = 0; i < n; i++) for (let c = 0, k = list[i] * size; c < size; c++) out[o++] = src[k + c];
        } else {
          const { array, stride } = a.data;
          for (let i = 0; i < n; i++) for (let c = 0, k = list[i] * stride + a.offset; c < size; c++) out[o++] = array[k + c];
        }
      });
      g.setAttribute(name, new T.BufferAttribute(out, size, a0.normalized));
    });
    g.setIndex(new T.BufferAttribute(verts > 65535 ? index : new Uint16Array(index), 1));
    return g;
  }

  const protoCache = new Map();
  // Build (or reuse) the model for a placed item. Returns a new Group the caller
  // may move; `join` asks for the copy with its pieces joined (see above).
  function make(def, it, pose = '3d', join = false) {
    const mdl = REG[def.model];
    if (!mdl) return null;
    // a model whose data isn't in yet asks for it, and is drawn once it arrives
    if (mdl.ready && !mdl.ready()) {
      mdl.load().catch(() => {});
      return null;
    }
    const o = { ...(def.mo || {}), ...(it.mo || {}) };
    // a crowd of players (an orchestra, a choir) is drawn with lighter hair
    if (def.model === 'person' && window.SP.app && SP.app.crowd) {
      const n = SP.app.crowd();
      if (n > 10) o.detail = n > 30 ? 0.25 : 0.5;
    }
    const w = it.w, d = it.d, h = Math.max(it.h || def.h || 1, 0.5);
    // a performer's shape depends only on height and options, so one build serves every view and footprint
    const key = def.model === 'person' ? 'person|' + h.toFixed(2) + '|' + JSON.stringify(o) : def.model + '|' + pose + '|' + [w, h, d].map((v) => v.toFixed(2)).join(',') + '|' + JSON.stringify(o);
    let p = protoCache.get(key);
    if (!p) {
      p = new T.Group();
      const before = late;
      mdl.build(p, o, w, h, d, pose);
      if (late !== before) p.userData.late = true;
      p.traverse((m) => {
        if (m.isMesh) {
          m.userData.shared = true;
          m.castShadow = !m.geometry.userData.noShadow;
          m.receiveShadow = true;
        }
      });
      protoCache.set(key, p);
      if (protoCache.size > 300) {
        const [oldKey, old] = protoCache.entries().next().value;
        protoCache.delete(oldKey);
        const j = joinedCache.get(old);
        if (j) j.traverse((m) => m.userData.shared && m.isMesh && m.geometry.dispose());
      }
    }
    return (join ? joined(p) : p).clone();
  }

  // How big a model really comes out, and where its own spot is (a player's
  // seat or feet, a mic stand's base): userData.anchor = [x, z] from the middle
  function measure(def, it, pose = 'plan') {
    const g = make(def, it, pose);
    if (!g) return null;
    g.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(g);
    const a = g.userData.anchor || [0, 0];
    return { w: bb.max.x - bb.min.x, h: bb.max.y - bb.min.y, d: bb.max.z - bb.min.z, anchor: { x: a[0], z: a[1] } };
  }

  /* ---------------------------------------------------- environment */

  const envByRenderer = new WeakMap();
  // kind 'plan': for straight-down renders the ceiling soft box is dimmed, or every
  // glossy top (guitars, keyboards, lacquer) would mirror it and wash out white
  function environment(renderer, kind = 'room') {
    let envTexs = envByRenderer.get(renderer);
    if (!envTexs) envByRenderer.set(renderer, (envTexs = {}));
    if (envTexs[kind]) return envTexs[kind];
    const plan = kind === 'plan';
    const pm = new T.PMREMGenerator(renderer);
    const s = new T.Scene();
    // A simple room: warm walls, a bright ceiling and two soft boxes, for reflections on metal.
    const room = new T.Mesh(new T.BoxGeometry(100, 50, 100), new T.MeshBasicMaterial({ color: 0x5a5048, side: T.BackSide }));
    room.position.y = 20;
    s.add(room);
    const lamp = (w, h, x, y, z, c, ry = 0, rx = 0) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, 0);
      s.add(m);
    };
    lamp(60, 60, 0, 44, 0, plan ? 0x6a655f : 0xffffff, 0, PI / 2);
    lamp(30, 20, -48, 20, 10, 0xfff1dc, PI / 2);
    lamp(30, 20, 48, 15, -10, 0xdfe8ff, -PI / 2);
    // a big soft box in front (toward the audience) and a strip behind, so dark
    // faces pick up a sheen and black tolex, grilles and paint read as materials
    lamp(56, 22, 0, 22, 48, 0xf4eee6, PI);
    lamp(70, 6, 0, 30, -48, 0xbfc6d0);
    lamp(100, 10, 0, -4, 0, 0x2a2420, 0, PI / 2);
    envTexs[kind] = pm.fromScene(s, 0.04).texture;
    pm.dispose();
    return envTexs[kind];
  }

  /* --------------------------------------------------- plan renders */

  let pr = null; // plan renderer
  function planRenderer() {
    if (pr) return pr;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new T.Scene();
    scene.environment = environment(renderer);
    scene.add(new T.HemisphereLight(0xffffff, 0x777777, 0.9));
    // soft fill from the front-right so the shadow side of dark gear is not crushed
    const fill = new T.DirectionalLight(0xfff6ea, 0.55);
    fill.position.set(0.6, 0.5, 1).multiplyScalar(400);
    scene.add(fill);
    // plan only: an angled key light, so flat glossy tops do not mirror the light straight back
    const key = new T.DirectionalLight(0xffffff, 0);
    key.position.set(-0.6, 1, 0.75).multiplyScalar(400);
    scene.add(key);
    const sun = new T.DirectionalLight(0xffffff, 1.3);
    sun.position.set(-0.35, 1, 0.45).multiplyScalar(400);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = 4;
    scene.add(sun);
    scene.add(sun.target);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    // invisible floor that only shows the shadows, so items sit on the plan
    const catcher = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ opacity: 0.32 }));
    catcher.rotation.x = -PI / 2;
    catcher.position.y = 0.01;
    catcher.receiveShadow = true;
    scene.add(catcher);
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
    cam.up.set(0, 0, -1);
    pr = { renderer, scene, cam, sun, catcher, key };
    // Browsers drop WebGL contexts (GPU switch, sleep, too many tabs). Start a
    // fresh renderer next time and redraw, instead of handing out blank pictures.
    renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (pr && pr.renderer === renderer) pr = null;
      planCache.clear();
      thumbCache.clear();
      setTimeout(() => window.dispatchEvent(new Event('sp:models-ready')), 300);
    });
    return pr;
  }

  // Seen from straight above, lacquer (clearcoat) reflects the bright ceiling and washes varnished
  // wood and painted tops out to pink or grey. The plan picture swaps those for a satin version.
  const satinMats = new Map();
  function satinForPlan(root) {
    root.traverse((m) => {
      if (!m.isMesh) return;
      const swap = (mat) => {
        // a material can bring its own picture for the plan (cymbals would look dull from above)
        if (mat && mat.userData.plan) return mat.userData.plan();
        if (!mat || !mat.isMeshPhysicalMaterial || !(mat.clearcoat > 0)) return mat;
        if (!satinMats.has(mat.uuid)) {
          const sm = new T.MeshStandardMaterial({ color: mat.color, map: mat.map, roughness: Math.max(0.5, mat.roughness), metalness: mat.metalness, side: mat.side, transparent: mat.transparent, opacity: mat.opacity, envMapIntensity: 0.35 });
          satinMats.set(mat.uuid, sm);
        }
        return satinMats.get(mat.uuid);
      };
      m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material);
    });
  }

  const planCache = new Map();
  const planFrames = new Map(); // pictures drawn wider than the footprint: url -> [w, d]
  // Top-down picture of an item's model, as a PNG data URL with a fine outline.
  // Returns null if the item has no model or WebGL is unavailable.
  function planImage(def, it, maxPx = 1400) {
    if (!REG[def.model]) return null;
    const o = { ...(def.mo || {}), ...(it.mo || {}) };
    const key = def.model + '|' + maxPx + '|' + [it.w, it.h || def.h, it.d].map((v) => (+v).toFixed(1)).join(',') + '|' + JSON.stringify(o);
    if (planCache.has(key)) return planCache.get(key);
    let url = null, lacking = false;
    try {
      const { renderer, scene, cam, sun, catcher } = planRenderer();
      scene.environment = environment(renderer, 'plan');
      const g = make(def, it, 'plan');
      if (!g) return null;
      satinForPlan(g);
      // a model that is allowed to reach past its footprint (a boom stand, or external
      // screens beside a mixing desk) is framed whole
      let w = it.w, d = it.d;
      if (REG[def.model].frame === 'model' || (o.screens && (o.screens.l || o.screens.r))) {
        g.updateMatrixWorld(true);
        const bb = new T.Box3().setFromObject(g);
        w = Math.max(w, 2 * Math.max(-bb.min.x, bb.max.x) + 1);
        d = Math.max(d, 2 * Math.max(-bb.min.z, bb.max.z) + 1);
      }
      const big = Math.max(w, d);
      const k = Math.max(maxPx < 400 ? 0.5 : 3, Math.min(14, maxPx / big));
      const pw = Math.max(16, Math.round(w * k)), ph = Math.max(16, Math.round(d * k));
      renderer.setSize(pw, ph, false);
      scene.add(g);
      // shadows sized to the item
      const ext = big * 0.75 + (it.h || def.h || 10);
      const sc = sun.shadow.camera;
      sc.left = sc.bottom = -ext;
      sc.right = sc.top = ext;
      sc.near = 1;
      sc.far = 1200;
      sc.updateProjectionMatrix();
      catcher.scale.set(w * 1.2, d * 1.2, 1);
      catcher.material.opacity = 0.24;
      // light from almost overhead, so tall parts (cymbals, booms) give tight contact shadows
      sun.position.set(-0.06, 1, 0.08).multiplyScalar(400);
      sun.intensity = 0.45;
      pr.key.intensity = 0.95;
      cam.left = -w / 2;
      cam.right = w / 2;
      cam.top = d / 2;
      cam.bottom = -d / 2;
      cam.position.set(0, 2000, 0);
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      renderer.setClearColor(0x000000, 0);
      // pass 1 without the floor shadow gives the clean silhouette for the outline
      catcher.visible = false;
      renderer.render(scene, cam);
      const sil = document.createElement('canvas');
      sil.width = pw;
      sil.height = ph;
      const sx = sil.getContext('2d');
      sx.drawImage(renderer.domElement, 0, 0);
      // pass 2 with the soft floor shadow is the picture itself
      catcher.visible = true;
      renderer.render(scene, cam);
      scene.remove(g);
      lacking = unfinished(g);
      // outline: a dark copy grown by a pixel or two, under the picture
      const c = document.createElement('canvas');
      c.width = pw;
      c.height = ph;
      const x = c.getContext('2d');
      sx.globalCompositeOperation = 'source-in';
      sx.fillStyle = '#111';
      sx.fillRect(0, 0, pw, ph);
      const r = Math.max(1, Math.round(k / 7));
      for (let a = 0; a < 8; a++) x.drawImage(sil, Math.round(Math.cos((a * PI) / 4) * r), Math.round(Math.sin((a * PI) / 4) * r));
      x.drawImage(renderer.domElement, 0, 0);
      url = c.toDataURL('image/png');
      if (w !== it.w || d !== it.d) planFrames.set(url, [w, d]);
    } catch (e) {
      console.warn('plan render failed', e);
    }
    if (!okUrl(url)) return null;
    planCache.set(key, url);
    if (lacking) stalePlans.add(key);
    if (planCache.size > 400) {
      const oldest = planCache.keys().next().value;
      planFrames.delete(planCache.get(oldest));
      planCache.delete(oldest);
    }
    return url;
  }

  // For simplified (line) drawings: the parts a model has marked with
  // userData.draw, as flat shapes seen from straight above in the item's
  // footprint, lowest first. Null when the model has none or isn't ready.
  const shapeCache = new Map();
  function planShapes(def, it) {
    if (!REG[def.model]) return null;
    const o = { ...(def.mo || {}), ...(it.mo || {}) };
    const key = def.model + '|' + [it.w, it.h || def.h, it.d].map((v) => (+v).toFixed(1)).join(',') + '|' + JSON.stringify(o);
    if (shapeCache.has(key)) return shapeCache.get(key);
    const g = make(def, it, 'plan');
    if (!g) return null;
    g.updateMatrixWorld(true);
    const out = [];
    g.traverse((m) => {
      const s = m.userData.draw;
      if (!s) return;
      const at = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.matrixWorld);
      const flat = (p) => [p.x + it.w / 2, p.z + it.d / 2];
      if (s.r !== undefined) {
        // a drum, cymbal or seat: its top face as two radii, or a drum on its
        // side (a kick) as the line of its middle and how wide it is
        const c = at(0, s.y1 || 0, 0), u = at(s.r, s.y1 || 0, 0).sub(c), v = at(0, s.y1 || 0, s.r).sub(c);
        const axis = at(0, 1, 0).sub(at(0, 0, 0)).normalize();
        if (s.k === 'drum' && Math.abs(axis.y) < 0.6) {
          const a = at(0, s.y0, 0), b = at(0, s.y1, 0), r = u.length();
          out.push({ k: 'kick', a: flat(a), b: flat(b), r, hoops: !!s.kick, top: Math.max(a.y, b.y) + r });
        } else out.push({ k: s.k, c: flat(c), u: [u.x, u.z], v: [v.x, v.z], bell: s.bell ? s.bell / s.r : 0, china: !!s.china, lugs: s.lugs || 0, top: c.y + Math.hypot(u.y, v.y) });
      } else if (s.k === 'box') {
        m.geometry.computeBoundingBox();
        const b = m.geometry.boundingBox, pts = [];
        let top = -Infinity;
        [b.min.x, b.max.x].forEach((x) => [b.min.y, b.max.y].forEach((y) => [b.min.z, b.max.z].forEach((z) => {
          const p = at(x, y, z);
          pts.push(flat(p));
          top = Math.max(top, p.y);
        })));
        out.push({ k: 'box', pts: hull(pts), top });
      } else if (s.k === 'foot') {
        const p = at(0, 0, 0);
        out.push({ k: 'foot', c: flat(p), top: p.y });
      } else {
        // a leg, arm or tube: the line along it
        const half = m.geometry.parameters.height / 2, a = at(0, -half, 0), b = at(0, half, 0);
        out.push({ k: s.k, a: flat(a), b: flat(b), top: Math.max(a.y, b.y) });
      }
    });
    out.sort((p, q) => p.top - q.top);
    const shapes = out.length ? out : null;
    shapeCache.set(key, shapes);
    if (shapeCache.size > 200) shapeCache.delete(shapeCache.keys().next().value);
    return shapes;
  }
  // the outline round a set of points
  function hull(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (list) => {
      const h = [];
      list.forEach((p) => {
        while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 1e-9) h.pop();
        h.push(p);
      });
      h.pop();
      return h;
    };
    return half(P).concat(half(P.slice().reverse()));
  }

  // A render from a lost context comes back empty ("data:,") or tiny.
  const okUrl = (u) => typeof u === 'string' && u.length > 200 && !(pr && pr.renderer.getContext().isContextLost());

  // Three-quarter "product shot" of a library item, for the library tiles.
  const thumbCache = new Map();
  function thumbImage(def, px = 160) {
    if (!REG[def.model]) return null;
    const key = def.id + '|' + px;
    if (thumbCache.has(key)) return thumbCache.get(key);
    let url = null, lacking = false;
    try {
      const { renderer, scene } = planRenderer();
      scene.environment = environment(renderer);
      const ss = px <= 512 ? 2 : 1; // render at twice the size and scale down for smooth edges
      renderer.setSize(px * ss, px * ss, false);
      // models with a light version (the drawn consoles) use it for the tiles
      const lod = REG[def.model].lod;
      // a desk's tile shows the desk itself: no table, seen from over the operator
      const desk = def.model === 'console' || def.model === 'deskphoto';
      const it = desk ? { ...def, h: Math.max(1, def.h - ((def.mo && def.mo.table) || 0)), mo: { ...def.mo, table: 0, mount: 'none' } } : def;
      const g = make(def, lod ? { ...it, mo: { ...it.mo, lod: 'thumb' } } : it, '3d');
      if (!g) return null;
      scene.add(g);
      const box = new T.Box3().setFromObject(g);
      const sph = box.getBoundingSphere(new T.Sphere());
      const { sun, catcher } = pr;
      const sc = sun.shadow.camera;
      const ext = sph.radius * 1.6;
      sc.left = sc.bottom = -ext;
      sc.right = sc.top = ext;
      sc.near = 1;
      sc.far = 1200;
      sc.updateProjectionMatrix();
      sun.target.position.set(sph.center.x, 0, sph.center.z);
      sun.position.set(-0.35, 1, 0.45).multiplyScalar(400).add(sun.target.position);
      catcher.scale.set(sph.radius * 3, sph.radius * 3, 1);
      catcher.material.opacity = 0.32;
      sun.intensity = 1.3;
      pr.key.intensity = 0;
      catcher.position.set(sph.center.x, Math.max(0.01, box.min.y + 0.01), sph.center.z);
      const cam = new T.OrthographicCamera(-sph.radius, sph.radius, sph.radius, -sph.radius, 0.1, sph.radius * 20);
      const dir = desk ? new T.Vector3(0.22, 0.9, 0.62).normalize() : new T.Vector3(0.5, 0.55, REG[def.model].faceBack ? -1 : 1).normalize();
      cam.position.copy(sph.center).addScaledVector(dir, sph.radius * 6);
      cam.lookAt(sph.center);
      cam.zoom = 1.08;
      if (desk || REG[def.model].frame === 'model') {
        // wide, low things and tall, thin stands: fill the tile with what the camera actually sees
        cam.updateMatrixWorld(true);
        const seen = new T.Box2(), p = new T.Vector3();
        for (let i = 0; i < 8; i++) {
          p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse);
          seen.expandByPoint(new T.Vector2(p.x, p.y));
        }
        const half = Math.max(seen.max.x - seen.min.x, seen.max.y - seen.min.y) * 0.5, c = seen.getCenter(new T.Vector2());
        cam.left = c.x - half;
        cam.right = c.x + half;
        cam.top = c.y + half;
        cam.bottom = c.y - half;
        cam.zoom = 1.02;
        catcher.material.opacity = 0.22;
      }
      cam.updateProjectionMatrix();
      renderer.setClearColor(0x000000, 0);
      renderer.render(scene, cam);
      scene.remove(g);
      lacking = unfinished(g);
      // the tile is drawn, so its textures can leave the graphics card
      if (lod) g.traverse((m) => m.material && m.material.map && m.material.map.dispose());
      sun.target.position.set(0, 0, 0);
      sun.position.set(-0.35, 1, 0.45).multiplyScalar(400);
      catcher.position.set(0, 0.01, 0);
      if (ss > 1) {
        const c = document.createElement('canvas');
        c.width = c.height = px;
        const x = c.getContext('2d');
        x.imageSmoothingQuality = 'high';
        x.drawImage(renderer.domElement, 0, 0, px, px);
        url = c.toDataURL('image/png');
      } else url = renderer.domElement.toDataURL('image/png');
    } catch (e) {
      console.warn('thumb render failed', e);
    }
    if (!okUrl(url)) return null;
    thumbCache.set(key, url);
    if (lacking) staleThumbs.add(key);
    return url;
  }

  // A picture of one item from any side, for the rack builder's 3D view: yaw 0
  // looks from the front, pitch tips the camera down. Returns the renderer's
  // canvas, to be copied straight away.
  function snapshot(def, it, pxW, pxH, yaw = 0.55, pitch = 0.3) {
    if (!REG[def.model]) return null;
    try {
      const { renderer, scene } = planRenderer();
      scene.environment = environment(renderer);
      renderer.setSize(pxW, pxH, false);
      const g = make(def, it, '3d');
      scene.add(g);
      const bb = new T.Box3().setFromObject(g);
      const mid = bb.getCenter(new T.Vector3()), size = bb.getSize(new T.Vector3());
      const fov = 24, aspect = pxW / pxH;
      const dir = new T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      const cam = new T.PerspectiveCamera(fov, aspect, 1, 4000);
      cam.position.copy(mid).add(dir);
      cam.lookAt(mid);
      cam.updateMatrixWorld(true);
      // far enough back that every corner of the case is in the picture
      const tv = Math.tan((fov * PI) / 360), th = tv * aspect;
      const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      let dist = 10;
      const p = new T.Vector3();
      for (let i = 0; i < 8; i++) {
        p.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).sub(mid);
        dist = Math.max(dist, Math.abs(p.dot(right)) / th + p.dot(dir), Math.abs(p.dot(up)) / tv + p.dot(dir));
      }
      cam.position.copy(mid).addScaledVector(dir, dist * 1.04);
      cam.lookAt(mid);
      cam.updateProjectionMatrix();
      const { sun, catcher } = pr;
      const sc = sun.shadow.camera, ext = size.length() * 0.8;
      sc.left = sc.bottom = -ext;
      sc.right = sc.top = ext;
      sc.near = 1;
      sc.far = 1200;
      sc.updateProjectionMatrix();
      sun.target.position.set(mid.x, 0, mid.z);
      sun.position.set(-0.35, 1, 0.45).multiplyScalar(400).add(sun.target.position);
      sun.intensity = 1.3;
      pr.key.intensity = 0;
      catcher.visible = true;
      catcher.scale.set(size.x * 2.2, size.z * 2.2, 1);
      catcher.material.opacity = 0.3;
      catcher.position.set(mid.x, Math.max(0.01, bb.min.y + 0.01), mid.z);
      renderer.setClearColor(0x000000, 0);
      renderer.render(scene, cam);
      scene.remove(g);
      sun.target.position.set(0, 0, 0);
      sun.position.set(-0.35, 1, 0.45).multiplyScalar(400);
      catcher.position.set(0, 0.01, 0);
      return renderer.domElement;
    } catch (e) {
      console.warn('3D view failed', e);
      return null;
    }
  }

  // If the 3D picture can't be made, show the outline drawing instead of a broken image.
  function fallbackThumb(img, def) {
    if (!SP.drawArt) return;
    const pad = Math.max(def.w, def.d) * 0.08 + 2;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${def.w + pad * 2} ${def.d + pad * 2}">${SP.drawArt(def.art, def.w, def.d, { ...(def.o || {}), sw: Math.max(def.w, def.d) / 45 })}</svg>`;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    img.dataset.fallback = '1';
  }
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img && img.tagName === 'IMG' && img.dataset && img.dataset.mref && !img.dataset.fallback) {
      const def = SP.libraryById && SP.libraryById[img.dataset.mref];
      if (def) fallbackThumb(img, def);
    }
  }, true);

  // Library pictures are kept on the device between visits (IndexedDB) until the
  // drawing code changes (js/art-version.js). Without it they're simply drawn.
  const kept = (() => {
    let db;
    const open = () => db || (db = new Promise((ok) => {
      try {
        const req = indexedDB.open('spb-pictures', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('thumbs');
        req.onerror = req.onblocked = () => ok(null);
        req.onsuccess = () => {
          try {
            const s = req.result.transaction('thumbs', 'readwrite').objectStore('thumbs');
            s.get('version').onsuccess = (e) => {
              if (e.target.result !== SP.artVersion) {
                s.clear();
                s.put(SP.artVersion, 'version');
              }
              ok(req.result);
            };
          } catch (e) {
            ok(null);
          }
        };
      } catch (e) {
        ok(null);
      }
    }));
    const key = (def) => [def.id, def.w, def.d, def.h, JSON.stringify(def.mo || {})].join('|');
    return {
      get: (def) => open().then((d) => d && new Promise((ok) => {
        const r = d.transaction('thumbs').objectStore('thumbs').get(key(def));
        r.onsuccess = () => ok(r.result);
        r.onerror = () => ok(null);
      })).catch(() => null),
      put: (def, url) => open().then((d) => d && d.transaction('thumbs', 'readwrite').objectStore('thumbs').put(url, key(def))).catch(() => {}),
    };
  })();

  // Library tiles use <img data-mref="item id">; fill them in when they come into view.
  function lazyThumbs() {
    if (!window.IntersectionObserver || !window.MutationObserver) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const img = e.target;
        io.unobserve(img);
        const def = SP.libraryById && SP.libraryById[img.dataset.mref];
        if (!def) return;
        const draw = () => {
          const url = thumbImage(def);
          if (!url) return fallbackThumb(img, def);
          img.src = url;
          // only a finished picture is worth keeping; others are redrawn later
          if (staleThumbs.has(def.id + '|160')) img.dataset.stale = '1';
          else kept.put(def, url);
        };
        if (thumbCache.has(def.id + '|160')) draw();
        else kept.get(def).then((url) => (url ? (img.src = url) : draw()));
      });
    });
    const scan = (root) => {
      if (root.matches && root.matches('img[data-mref]:not([src])')) io.observe(root);
      if (root.querySelectorAll) root.querySelectorAll('img[data-mref]:not([src])').forEach((i) => io.observe(i));
    };
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n)))).observe(document.documentElement, { childList: true, subtree: true });
    if (document.body) scan(document.body);
  }
  lazyThumbs();

  SP.models = { define, make, measure, planImage, planShapes, frameOf: (url) => planFrames.get(url), thumbImage, snapshot, environment, photosReady, idle, loadScript, loadPeople, has: (n) => !!REG[n], util: U, shared, registry: REG };
})();
