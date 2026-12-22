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

  // Demo only: the SPB logo in a row along the backdrop, over any picture on
  // it. The dark glow keeps the white logo visible on a pale picture.
  function logoTexture(T) {
    if (texCache.has('demo')) return texCache.get('demo');
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 640;
    const t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    const im = new Image();
    im.onload = () => {
      const g = c.getContext('2d');
      g.shadowColor = '#000';
      g.shadowBlur = 22;
      g.drawImage(im, 84, 87, 600, 466);
      t.needsUpdate = true;
      window.dispatchEvent(new Event('sp:models-ready'));
    };
    im.src = 'assets/logo-spb.png';
    texCache.set('demo', t);
    return t;
  }

  function addDemoMark(T, root, st, W, Hh, H) {
    if (SP.unlock.isFull()) return;
    const tex = logoTexture(T);
    const h = Math.min(Hh * 0.75, W / 1.2);
    tex.repeat.set(Math.max(1, Math.round(W / (h * 1.2))), 1);
    const mark = new T.Mesh(new T.PlaneGeometry(W, h), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.5, depthWrite: false }));
    mark.position.set(st.w / 2, H + Hh / 2, -2);
    root.add(mark);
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

  function addDrape(T, root, state, H) {
    const sd = state.set;
    if (!sd || !(sd.drape || sd.backdrop)) return;
    const st = state.stage;
    const W = st.w + 24, Hh = sd.height || 192;
    const tex = drapeTexture(T).clone();
    tex.needsUpdate = true;
    tex.repeat.set(W / 96, 1);
    const drape = new T.Mesh(new T.PlaneGeometry(W, Hh), new T.MeshStandardMaterial({ map: tex, roughness: 1, color: 0xffffff }));
    drape.position.set(st.w / 2, H + Hh / 2, -4);
    drape.receiveShadow = true;
    root.add(drape);
    addDemoMark(T, root, st, W, Hh, H);
    if (!sd.backdrop) return;
    const base = imageTexture(T, sd.backdrop.img);
    const t = base.clone();
    t.needsUpdate = true;
    const ar = sd.backdrop.ar || 16 / 9;
    let pw = W, ph = Hh;
    const pAr = W / Hh;
    if (sd.fit === 'fit') {
      if (ar > pAr) ph = W / ar;
      else pw = Hh * ar;
    } else if (sd.fit === 'fill') {
      if (ar > pAr) {
        t.repeat.set(pAr / ar, 1);
        t.offset.set((1 - pAr / ar) / 2, 0);
      } else {
        t.repeat.set(1, ar / pAr);
        t.offset.set(0, (1 - ar / pAr) / 2);
      }
    } else if (sd.fit === 'tile') {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(W / (Hh * ar), 1);
    }
    const pic = new T.Mesh(new T.PlaneGeometry(pw, ph), new T.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 }));
    pic.position.set(st.w / 2, H + Hh - ph / 2 - (Hh - ph) / 2, -3);
    root.add(pic);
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
    const fixture = new T.CylinderGeometry(5, 6, 13, 12);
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
        const body = new T.Mesh(fixture, mats.fixture);
        body.position.copy(pos);
        body.lookAt(target);
        body.rotateX(Math.PI / 2);
        body.castShadow = true;
        root.add(body);
        if (!r.beams) continue;
        const colour = cols[(i + li) % cols.length];
        const dir = target.clone().sub(pos);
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
    mats.fixture = mats.fixture || new T.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5, metalness: 0.3 });
    addWorlds(T, root, state, mats);
    addDrape(T, root, state, H);
    addRig(T, root, state, H, mats);
    addCables(T, root, state);
  }


  // Sound engineer runs in 3D: stage box links, inputs and monitor sends lie
  // on the deck or the floor (dropping off the stage edge), with the boxes
  // and the patch bay as small cases.
  function addCables(T, root, state) {
    const app = SP.app;
    if (!app || !app.engOn || !app.engOn()) return;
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
    const run = (pts, r, m) => {
      if (!pts || pts.length < 2) return;
      // walk the run in short steps so it follows the deck, drops off the edge and runs along the floor
      const out = [];
      const hAt = (x, y) => app.floorHeightAt({ x, y }) + r + 0.2;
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
    plan.inputs.forEach((r) => run(r.pts, 0.45, M.input));
    plan.sends.forEach((r) => run(r.pts, 0.55, M.send));
    plan.looms.filter((r) => r.on).forEach((r) => run(r.pts, 1.1, M.loom));
    if (plan.main) run(plan.main.pts, 1.6, M.main);
    plan.boxes.forEach((b) => {
      const h = app.floorHeightAt(b);
      const m = new T.Mesh(new T.BoxGeometry(20, 9, 14), mat(b.colour ? new T.Color(b.colour) : 0x1a1a1c));
      m.position.set(b.x, h + 4.5, b.y);
      g.add(m);
    });
    if (plan.pb) {
      const h = app.floorHeightAt(plan.pb);
      const m = new T.Mesh(new T.BoxGeometry(34, 22, 18), mat(0x0c0c0d));
      m.position.set(plan.pb.x, h + 11, plan.pb.y);
      g.add(m);
    }
    root.add(g);
  }

  // height of the floor under a point: inside an off-stage area it is that area's height
  function worldAt(state, x, y) {
    return (state.worlds || []).find((w) => Math.abs(x - w.x) <= w.w / 2 && Math.abs(y - w.y) <= w.d / 2) || null;
  }

  SP.dressing3d = { build, worldAt };
})();
