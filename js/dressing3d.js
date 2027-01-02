/*
 * 3D set dressing for the stage: off-stage worlds and wings at their own
 * height, a black upstage drape with an optional backdrop picture, and a
 * generic lighting rig (trusses, fixtures and soft light beams).
 * view3d.js calls SP.dressing3d.build() on every rebuild.
 */
(function () {
  const SP = window.SP;
  const texCache = new Map();
  const COLOURS = {
    warm: [0xffd9a0],
    cool: [0xe6f0ff],
    amber: [0xffa040],
    blue: [0x4a6dff],
    magenta: [0xff3fb4],
    mixed: [0xffa040, 0x4a6dff, 0xff3fb4, 0xffd9a0, 0x3fd0ff],
  };

  function drapeTexture(T) {
    if (texCache.has('drape')) return texCache.get('drape');
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 8;
    const g = c.getContext('2d');
    for (let x = 0; x < 256; x++) {
      const v = 14 + Math.round(10 * (0.5 + 0.5 * Math.sin((x / 256) * Math.PI * 2 * 6)));
      g.fillStyle = `rgb(${v},${v},${v + 2})`;
      g.fillRect(x, 0, 1, 8);
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    texCache.set('drape', t);
    return t;
  }

  function imageTexture(T, url) {
    if (texCache.has(url)) return texCache.get(url);
    const t = new T.TextureLoader().load(url, () => window.dispatchEvent(new Event('sp:models-ready')));
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    texCache.set(url, t);
    return t;
  }

  function addWorlds(T, root, state, mats) {
    (state.worlds || []).forEach((w) => {
      const h = Math.max(w.h || 0, 0.4);
      const geo = new T.BoxGeometry(w.w, h, w.d);
      const top = new T.MeshStandardMaterial({ color: 0x2a2623, roughness: 0.9 });
      const m = new T.Mesh(geo, [mats.stageSide, mats.stageSide, top, mats.stageSide, mats.stageSide, mats.stageSide]);
      m.position.set(w.x, h / 2, w.y);
      m.castShadow = true;
      m.receiveShadow = true;
      root.add(m);
      const e = new T.LineSegments(new T.EdgesGeometry(geo), mats.edge);
      e.position.copy(m.position);
      root.add(e);
    });
  }

  // A flat picture on a plane: fit, fill, stretch or tile
  function picturePlane(T, img, ar, fit, W, Hh) {
    return fitPlane(T, imageTexture(T, img), ar, fit, W, Hh);
  }
  // Puts a texture on the wall with the picture fit setting (Fit, Fill, Stretch or Tile).
  // share: use the texture itself, so a later update (the test card's logo) shows on the wall.
  function fitPlane(T, base, ar, fit, W, Hh, share = false) {
    const t = share ? base : base.clone();
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    t.repeat.set(1, 1);
    t.offset.set(0, 0);
    t.needsUpdate = true;
    let pw = W, ph = Hh;
    const pAr = W / Hh;
    if (fit === 'fit') {
      if (ar > pAr) ph = W / ar;
      else pw = Hh * ar;
    } else if (fit === 'fill') {
      if (ar > pAr) { t.repeat.set(pAr / ar, 1); t.offset.set((1 - pAr / ar) / 2, 0); }
      else { t.repeat.set(1, ar / pAr); t.offset.set(0, (1 - ar / pAr) / 2); }
    } else if (fit === 'tile') {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(W / (Hh * ar), 1);
    }
    return { mesh: new T.Mesh(new T.PlaneGeometry(pw, ph), new T.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 })), ph };
  }
  // Drape cloth. The folds are real: the drape is a mesh whose surface is pushed in and out
  // in waves (curtain folds), and the cloth shading matches those folds.
  const FOLDS = 18; // finer folds than before
  function clothTexture(T, hex) {
    const key = 'cloth|' + hex;
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas'); c.width = 512; c.height = 8;
    const g = c.getContext('2d');
    const base = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
    for (let x = 0; x < 512; x++) {
      // light and shade across each fold, one fold per FOLDS step, so the shading lines up with the mesh
      const k = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin((x / 512) * Math.PI * 2 * FOLDS + 0.35));
      g.fillStyle = `rgb(${Math.round(base[0] * k + 6)},${Math.round(base[1] * k + 6)},${Math.round(base[2] * k + 6)})`;
      g.fillRect(x, 0, 1, 8);
    }
    const t = new T.CanvasTexture(c);
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    texCache.set(key, t);
    return t;
  }
  // The drape mesh: W wide and Hh high, with FOLDS waves across it. The folds are deeper at
  // the bottom, the way a hung curtain flares out.
  function curtainGeometry(T, W, Hh, scale = 1) {
    const g = new T.PlaneGeometry(W, Hh, FOLDS * 12, 16);
    const pos = g.attributes.position;
    const amp = Math.min(W, Hh) * 0.012 * scale; // smaller waves
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / W + 0.5, v = pos.getY(i) / Hh + 0.5;
      const z = amp * (0.55 + 0.45 * v) * Math.sin(u * FOLDS * Math.PI * 2 + 0.35);
      pos.setZ(i, z);
    }
    g.computeVertexNormals();
    return g;
  }
  // Drape cloth: colour or metal over the fold texture, or stars
  function dropMaterial(T, key) {
    const DM = { black: 0x0d0d10, white: 0xe8e6e1, grey: 0x6b6b70, blue: 0x101a3a, red: 0x5a0d12, gold: 0xc9a13b, silver: 0xc8c9cc, star: 0x070818 };
    const kind = { gold: 'metal', silver: 'metal', star: 'stars' }[key];
    if (kind === 'stars') {
      if (!texCache.has('stars')) {
        const c = document.createElement('canvas'); c.width = 512; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#070818'; g.fillRect(0, 0, 512, 256);
        let seed = 7;
        const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; g.fillRect(rnd() * 512, rnd() * 256, 1.5 + rnd() * 1.5, 1.5 + rnd() * 1.5); }
        const t = new T.CanvasTexture(c);
        if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
        texCache.set('stars', t);
      }
      return new T.MeshStandardMaterial({ map: texCache.get('stars'), roughness: 0.9, side: T.FrontSide });
    }
    if (kind === 'metal') return new T.MeshStandardMaterial({ map: clothTexture(T, DM[key]), color: 0xffffff, metalness: 0.8, roughness: 0.3, side: T.FrontSide });
    return new T.MeshStandardMaterial({ map: clothTexture(T, DM[key] || DM.black), color: 0xffffff, roughness: 0.95, side: T.FrontSide });
  }
  // Colour test card for a video wall with no picture: colour bars, and the app's logo
  // The test card: colour bars top to bottom and the app logo in the middle, at 16:9 (Mike, 23 Dec).
  // It follows the picture fit setting like a picture does.
  function testCardTexture(T) {
    if (texCache.has('testcard')) return texCache.get('testcard');
    const c = document.createElement('canvas'); c.width = 1024; c.height = 576;
    const g = c.getContext('2d');
    const cols = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
    cols.forEach((col, i) => { g.fillStyle = col; g.fillRect((i * c.width) / 7, 0, c.width / 7 + 1, c.height); });
    const t = new T.CanvasTexture(c);
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    texCache.set('testcard', t);
    const logo = new Image();
    logo.onload = () => {
      const lw = c.width * 0.36, lh = (lw * logo.naturalHeight) / logo.naturalWidth;
      g.drawImage(logo, (c.width - lw) / 2, (c.height - lh) / 2, lw, lh);
      t.needsUpdate = true;
    };
    logo.src = 'assets/logo-spb.png';
    return t;
  }

  // video wall depth: z in inches, from the upstage edge of the stage (the drape is at -4)
  const WALL_Z = 9.8;
  function addDrape(T, root, state, H) {
    const sd = state.set;
    if (!sd) return;
    const st = state.stage;
    if (sd.drape) {
      const W = sd.drapeW || st.w + 24, Hh = sd.height || 192;
      const drape = new T.Mesh(curtainGeometry(T, W, Hh), dropMaterial(T, sd.mat || 'black'));
      drape.position.set(st.w / 2, H + Hh / 2, -4);
      drape.receiveShadow = true;
      drape.userData.backdrop = true; // pictures taken from behind leave it out
      root.add(drape);
      // a truss bar across the top, with clips where the drape is hung
      const tm = new T.MeshStandardMaterial({ color: 0x8a9096, metalness: 0.7, roughness: 0.4 });
      const bar = truss(T, W + 12, { truss: tm });
      bar.position.set(st.w / 2, H + Hh + 6, -4);
      bar.userData.backdrop = true;
      root.add(bar);
      const clip = new T.BoxGeometry(2.4, 2.4, 2.4);
      for (let k = 0; k <= FOLDS; k++) {
        const c = new T.Mesh(clip, tm);
        c.position.set(st.w / 2 - W / 2 + (k * W) / FOLDS, H + Hh + 0.6, -4);
        c.userData.backdrop = true;
        root.add(c);
      }
    }
    if (sd.band && sd.band.img) {
      // a custom band hung in front of the drape: fabric with a slight wave. The picture fills it, cropped to keep its shape.
      const b = sd.band;
      const W = b.w || st.w, Hh = b.h || 96;
      const dz = b.dz != null ? b.dz : 4;
      const z = -4 + dz;
      const mat = dropMaterial(T, 'white');
      const tx = imageTexture(T, b.img).clone();
      tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
      tx.repeat.set(1, 1);
      tx.offset.set(0, 0);
      const pAr = W / Hh, ar = b.ar || pAr;
      if (ar > pAr) { tx.repeat.set(pAr / ar, 1); tx.offset.set((1 - pAr / ar) / 2, 0); }
      else { tx.repeat.set(1, ar / pAr); tx.offset.set(0, (1 - ar / pAr) / 2); }
      tx.needsUpdate = true;
      mat.map = tx;
      mat.color.set(0xffffff);
      mat.side = T.DoubleSide;
      mat.needsUpdate = true;
      const band = new T.Mesh(curtainGeometry(T, W, Hh, 0.35), mat);
      band.position.set(b.x != null ? b.x : st.w / 2, SP.stage.deckAt(st, z) + (b.b || 0) + Hh / 2, z);
      band.castShadow = true;
      band.receiveShadow = true;
      band.userData.backdrop = true;
      root.add(band);
    }
    if (sd.wall) {
      // the video wall sits just in front of the drape, on the deck
      const W = sd.wallW || st.w, Hh = sd.wallH || 4 * 39.3701;
      let screen;
      if (sd.backdrop) {
        screen = picturePlane(T, sd.backdrop.img, sd.backdrop.ar || 16 / 9, sd.fit || 'fit', W, Hh).mesh;
      } else {
        screen = fitPlane(T, testCardTexture(T), 16 / 9, sd.fit || 'fit', W, Hh, true).mesh;
      }
      // the wall is a black box 6 in deep, its front face at WALL_Z, so it stays whole whatever the picture size
      const cx = sd.wallX != null ? sd.wallX : st.w / 2;
      const bottom = SP.stage.deckAt(st, WALL_Z) + (sd.wallB != null ? sd.wallB : 24);
      const DEPTH = 6;
      // front and sides are opaque; the rear face is see-through, so from behind you can see the stage
      const solid = new T.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.9 });
      const open = new T.MeshStandardMaterial({ color: 0x0b0b0c, transparent: true, opacity: 0, depthWrite: false });
      // BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (rear)
      const body = new T.Mesh(new T.BoxGeometry(W, Hh, DEPTH), [solid, solid, solid, solid, solid, open]);
      body.position.set(cx, bottom + Hh / 2, WALL_Z - DEPTH / 2);
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData.backdrop = true;
      root.add(body);
      // black rigging bar along the top, hung from the front of the wall
      const barMat = new T.MeshStandardMaterial({ color: 0x111113, metalness: 0.5, roughness: 0.5 });
      const rigBar = truss(T, W + 12, { truss: barMat });
      rigBar.position.set(cx, bottom + Hh + 6, WALL_Z - DEPTH / 2);
      rigBar.userData.backdrop = true;
      root.add(rigBar);
      // the picture sits on the front face, centred on the box
      screen.position.set(cx, bottom + Hh / 2, WALL_Z + 0.1);
      screen.receiveShadow = true;
      screen.userData.backdrop = true;
      root.add(screen);
    }
  }

  function truss(T, len, mats) {
    const g = new T.Group();
    const s = 12, r = 0.9;
    const chord = new T.CylinderGeometry(r, r, len, 6);
    chord.rotateZ(Math.PI / 2);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => {
      const m = new T.Mesh(chord, mats.truss);
      m.position.set(0, (a * s) / 2, (b * s) / 2);
      m.castShadow = true;
      g.add(m);
    });
    const pts = [];
    for (let x = -len / 2; x < len / 2; x += s) {
      const x2 = Math.min(x + s, len / 2);
      [[-1], [1]].forEach(([b]) => {
        pts.push(x, -s / 2, (b * s) / 2, x2, s / 2, (b * s) / 2);
      });
      [[-1], [1]].forEach(([a]) => {
        pts.push(x, (a * s) / 2, -s / 2, x2, (a * s) / 2, s / 2);
      });
    }
    const lg = new T.BufferGeometry();
    lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    g.add(new T.LineSegments(lg, mats.lace));
    return g;
  }

  // A soft wash beam: brightest along its middle and near the lamp, fading to
  // nothing at its sides and toward the floor, so there are no hard cone edges.
  const beamCache = {};
  function beamMat(T, colour) {
    const key = String(colour);
    if (beamCache[key]) return beamCache[key];
    const m = new T.ShaderMaterial({
      uniforms: { uColour: { value: new T.Color(colour) }, uOpacity: { value: 0.075 } },
      vertexShader: `varying vec3 vN; varying vec3 vV; varying float vT;
        void main() { vT = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColour; uniform float uOpacity; varying vec3 vN; varying vec3 vV; varying float vT;
        void main() { float side = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
          float along = mix(0.25, 1.0, smoothstep(0.0, 1.0, vT));
          vec3 c = uColour * uOpacity * side * along;
          gl_FragColor = vec4(c, max(c.r, max(c.g, c.b))); }`,
      transparent: true,
      // add light to what is behind. The 3D canvas is see-through over the
      // page background, so alpha only grows by the beam's own brightness
      // (premultiplied); writing a full alpha made beams show black against the sky
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      blendSrcAlpha: T.OneFactor,
      blendDstAlpha: T.OneFactor,
      depthWrite: false,
      side: T.DoubleSide,
    });
    m.userData.shared = true;
    beamCache[key] = m;
    return m;
  }

  function addRig(T, root, state, H, mats) {
    const r = state.rig;
    if (!r || r.off || !(r.us || r.ms || r.ds || r.front)) return;
    const st = state.stage;
    const lines = [];
    if (r.us) lines.push({ z: 30, kind: 'us' });
    if (r.ms) lines.push({ z: st.d / 2, kind: 'ms' });
    if (r.ds) lines.push({ z: st.d - 30, kind: 'ds' });
    if (r.front) lines.push({ z: st.d + 144, kind: 'front' });
    const y = H + (r.trim || 264);
    const len = st.w + 48;
    const cols = COLOURS[r.colour] || COLOURS.warm;
    let real = 0;
    const maxReal = 10;
    lines.forEach((ln, li) => {
      const t = truss(T, len, mats);
      t.position.set(st.w / 2, y, ln.z);
      root.add(t);
      const n = Math.max(2, Math.min(16, r.perTruss || 6));
      for (let i = 0; i < n; i++) {
        const x = (st.w * (i + 0.5)) / n;
        const pos = new T.Vector3(x, y - 14, ln.z);
        // aim: front truss lights the downstage area; overhead trusses fan over the deck
        const aimZ = ln.kind === 'front' ? st.d * 0.55 : ln.kind === 'us' ? st.d * 0.45 : ln.z + (ln.kind === 'ds' ? -40 : 30);
        const aimX = st.w / 2 + (x - st.w / 2) * (ln.kind === 'front' ? 0.8 : 0.6);
        const target = new T.Vector3(aimX, H, aimZ);
        const colour = cols[(i + li) % cols.length];
        const dir = target.clone().sub(pos);
        if (SP.lighting) {
          // a PAR on its clamp and yoke, panned and tilted onto its target
          const lamp = SP.lighting.rigLamp(r.beams ? colour : 0x3a3a3e);
          lamp.position.copy(pos);
          lamp.rotation.y = Math.atan2(dir.x, dir.z);
          lamp.getObjectByName('head').rotation.x = Math.atan2(-dir.y, Math.hypot(dir.x, dir.z));
          root.add(lamp);
        }
        if (!r.beams) continue;
        const dist = dir.length();
        const angle = ln.kind === 'front' ? 0.22 : 0.18;
        // soft visible beam
        const coneGeo = new T.ConeGeometry(Math.tan(angle) * dist, dist, 32, 1, true);
        coneGeo.translate(0, -dist / 2, 0);
        const cone = new T.Mesh(coneGeo, beamMat(T, colour));
        cone.position.copy(pos);
        cone.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir.clone().normalize());
        root.add(cone);
        // a limited number of real lights so the deck shows the pools
        if (real < maxReal && (n <= 5 || i % 2 === 0)) {
          real++;
          const sp = new T.SpotLight(colour, 0.75, 0, angle * 1.3, 1, 0);
          sp.position.copy(pos);
          sp.target.position.copy(target);
          root.add(sp);
          root.add(sp.target);
        }
      }
    });
  }

  function build(T, root, state, H, baseMats) {
    const mats = Object.assign({}, baseMats);
    mats.truss = mats.truss || new T.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.35, metalness: 0.8 });
    mats.lace = mats.lace || new T.LineBasicMaterial({ color: 0x9aa0a6 });
    addWorlds(T, root, state, mats);
    addDrape(T, root, state, H);
    addRig(T, root, state, H, mats);
    addCables(T, root, state);
  }


  // Sound engineer runs in 3D: stage box links, inputs and monitor sends lie
  // on the deck or the floor (dropping off the stage edge), with the boxes
  // as small cases. The patch bay is a split rack item on the plot.
  function addCables(T, root, state) {
    const app = SP.app;
    // the boxes and their runs when shown; XLRs you laid yourself always
    const on = app && app.engOn && app.engOn(), laid = state.eng && state.eng.xlr && state.eng.xlr.length;
    if (!on && !laid) return;
    let plan;
    try { plan = app.cablePlan(); } catch (e) { return; }
    const g = new T.Group();
    const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.1 });
    const M = { loom: mat(0x111113), main: mat(0x050506), input: mat(0x7a7a82), send: mat(0x3a3a40) };
    const up = new T.Vector3(0, 1, 0);
    const seg = (a, b, r, m) => {
      const v = new T.Vector3().subVectors(b, a);
      const L = v.length();
      if (L < 0.01) return;
      const c = new T.Mesh(new T.CylinderGeometry(r, r, L, 8, 1), m);
      c.position.copy(a).addScaledVector(v, 0.5);
      c.quaternion.setFromUnitVectors(up, v.normalize());
      g.add(c);
    };
    const run = (pts, r, m, lift = 0) => {
      if (!pts || pts.length < 2) return;
      // walk the run in short steps so it follows the deck, drops off the edge and runs along the floor
      const out = [];
      const hAt = (x, y) => app.floorHeightAt({ x, y }) + r + 0.2 + lift;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const L = Math.hypot(b.x - a.x, b.y - a.y);
        const n = Math.max(1, Math.ceil(L / 6));
        for (let k = 0; k <= n; k++) {
          const x = a.x + ((b.x - a.x) * k) / n, y = a.y + ((b.y - a.y) * k) / n;
          const h = hAt(x, y);
          const last = out[out.length - 1];
          if (last && Math.abs(last.y - h) > 0.5) out.push(new T.Vector3(x, last.y, y)); // over the edge, then down
          out.push(new T.Vector3(x, h, y));
        }
      }
      // keep corners and drops only
      const keep = out.filter((p, i) => {
        if (i === 0 || i === out.length - 1) return true;
        const a = out[i - 1], b = out[i + 1];
        const d1 = new T.Vector3().subVectors(p, a), d2 = new T.Vector3().subVectors(b, p);
        if (d1.lengthSq() < 1e-6) return false;
        return d1.normalize().distanceTo(d2.normalize()) > 1e-3;
      });
      for (let i = 0; i < keep.length - 1; i++) seg(keep[i], keep[i + 1], r, m);
    };
    const boxMat = {};
    // laid XLRs, in the box colour when they go into a coloured box
    (plan.hand || []).forEach((h) => {
      const col = h.box && h.box.colour;
      run(h.pts, 0.42, col ? (boxMat[col] = boxMat[col] || mat(new T.Color(col))) : M.loom, 0.1);
    });
    if (on) {
      plan.inputs.forEach((r) => {
        const col = r.c.run && r.box && r.box.colour;
        run(r.pts, col ? 0.55 : 0.45, col ? (boxMat[col] = boxMat[col] || mat(new T.Color(col))) : M.input);
      });
      plan.sends.forEach((r) => run(r.pts, 0.55, M.send));
      // stage box links: black multi with the box colour running down the middle (Mike, 23 Dec)
      plan.looms.filter((r) => r.on).forEach((r) => {
        run(r.pts, 1.1, M.loom);
        if (r.box.colour) run(r.pts, 0.42, mat(new T.Color(r.box.colour)), 1.55);
      });
    }
    // (the boxes themselves are models: SP.app.boxItems in view3d.js)
    root.add(g);
  }

  // height of the floor under a point: inside an off-stage area it is that area's height
  function worldAt(state, x, y) {
    return (state.worlds || []).find((w) => Math.abs(x - w.x) <= w.w / 2 && Math.abs(y - w.y) <= w.d / 2) || null;
  }

  SP.dressing3d = { build, worldAt };
})();
