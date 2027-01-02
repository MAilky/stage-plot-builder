/*
 * 3D view. It is built from the same plot as the 2D plan (no separate data):
 * each item becomes a simple model at its real width, depth and height, with
 * its outline drawing on top. Gear placed on a riser, staging piece, table or
 * road case sits on top of it. You move things in 2D; the 3D view follows. A piece
 * can be picked here too, to change it on its card.
 *
 * Axes: x = across the stage, y = up, z = toward the audience. Units: inches.
 */
(function () {
  const SP = window.SP;
  const app = SP.app;
  const T = window.THREE;
  const host = document.getElementById('view3d');
  const svg2d = document.getElementById('canvas');
  if (!T || !host) return;

  // Venue background choices for the 3D view. bg null = the page's own grey.
  const VENUE_BG = {
    default: { bg: null, floor: 0xcfd0d3 },
    black: { bg: 0x000000, floor: 0x0d0d0f },
    smoke: { bg: 0x2b2d31, floor: 0x3b3d42, fog: [0x2b2d31, 0.0004] },
    grey: { bg: 0x8e9196, floor: 0xa7a9ad },
    blackfloor: { bg: null, floor: 0x0b0b0c },
  };
  const COLORS = {
    floor: 0xcfd0d3,
    stageSide: 0x26262a,
    body: 0xf4f4f5,
    edge: 0x1a1a1c,
    pole: 0x4a4a50,
    person: 0xd9a27c,
    personHead: 0xe7bc98,
    bronze: 0xc9a25a,
    shell: 0x9b5b36,
  };

  // How each kind of drawing is built in 3D.
  const STYLE = {};
  const set = (style, kinds) => kinds.split(' ').forEach((k) => (STYLE[k] = style));
  set('solid', 'amp cab head case speaker sub linearray column wedge stairs piano organ leslie sofa lectern barrier di power powerstrip stagebox hazer mixer screen ledwall projector confidence cajon firstaid sandbag bench kick riser box choir');
  set('cyl', 'drum throne stool timpani djembe extinguisher');
  set('flat', 'rug drummat area text number arrow cable cableramp');
  set('person', 'person');
  set('truss', 'truss trusscorner');
  set('table', 'table');
  set('kit', 'drumkit ekit');
  set('cymbal', 'cymbal hihat');
  set('keys', 'keyboard');
  set('shield', 'shield');
  set('stagepiece', 'stage');
  // gear catalogue drawings (js/art-catalog.js)
  set('solid', 'ampx rotary sidefill rackcase rackunit cdplayer epad stompbox bodypack baffle curtain concertbd grandp harpsichord organ2 epsuitcase cimbalom glock wedge2 columnpa');
  set('cyl', 'drumtop ropedrum goblet matka barstool');
  set('person', 'player');
  set('kit', 'kit');
  set('keys', 'kbonstand kbdouble eplegs portorgan monosynth mellotron clav');
  set('cymbal', 'cymbalstand');
  set('truss', 'trusstri');
  set('flat', 'cableicon ports');
  // everything else: a cut-out of the drawing held up on a stand at its height
  const PLATFORM = new Set(['riser', 'stage', 'table', 'case', 'stairs']);

  let renderer, scene, camera, root, sun;
  let active = false;
  let dirty = true;
  // the box round what is picked, and the ray that finds a piece under the pointer
  let marks, markGeo, markMats, ray;
  const cam = { theta: 0.35, phi: 1.05, r: 600, tx: 0, ty: 30, tz: 0 };
  const texCache = new Map();

  function init() {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = T.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    host.insertAdjacentHTML(
      'beforeend',
      `<div class="v3-tools">
        <button data-cam="audience">Audience</button>
        <button data-cam="top">Top</button>
        <button data-cam="left">Stage Left</button>
        <button data-cam="right">Stage Right</button>
        <button data-cam="back">From the Back</button>
        <button data-cam="save" class="primary">Save Image</button>
      </div>
      <div class="v3-help"><span class="v3-mouse">Drag to orbit · right-drag or Shift+drag to slide · scroll to zoom.<span class="v3-edit"> Click a piece to select it, right-click for its properties. Move pieces in the Plan view.</span></span><span class="v3-touch">Drag to turn · two fingers to slide and zoom.<span class="v3-edit"> Tap a piece to select it, double-tap for its properties.</span></span></div>`
    );
    scene = new T.Scene();
    if (SP.models) scene.environment = SP.models.environment(renderer);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    camera = new T.PerspectiveCamera(40, 1, 5, 40000);
    scene.add(new T.HemisphereLight(0xfff4e6, 0x8a6a4a, 1.1));
    // soft front fill from the audience side, so the faces of dark backline read
    const fill = new T.DirectionalLight(0xfff3e2, 0.5);
    fill.position.set(0.4, 0.6, 1).multiplyScalar(3000);
    scene.add(fill);
    sun = new T.DirectionalLight(0xffffff, 1.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    scene.add(sun.target);
    root = new T.Group();
    scene.add(root);
    marks = new T.Group();
    scene.add(marks);
    markGeo = new T.BoxGeometry(1, 1, 1);
    // white lines with a dark edge, so they show on a black deck and a pale floor alike
    markMats = [0x000000, 0xffffff].map((color) => new T.MeshBasicMaterial({ color, transparent: true, opacity: color ? 0.95 : 0.55, depthTest: false, toneMapped: false, fog: false }));
    ray = new T.Raycaster();
    bindControls();
    host.querySelector('.v3-tools').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cam]');
      if (!b) return;
      if (b.dataset.cam === 'save') return saveImage();
      preset(b.dataset.cam);
    });
    new ResizeObserver(() => active && resize()).observe(host);
  }

  /* -------------------------------------------------------------- camera */

  function frame() {
    const st = app.state.stage;
    cam.tx = st.w / 2;
    cam.tz = st.d / 2;
    cam.ty = (st.height ?? 36) + 20;
    cam.r = Math.max(st.w, st.d) * 1.2 + 100;
    // a phone held upright sees much less across than up: stand further back
    const a = host.clientWidth / host.clientHeight;
    if (a > 0 && a < 1) cam.r *= Math.min(2.4, 1.1 / a);
  }
  function preset(name) {
    frame();
    const P = {
      audience: [0, 1.05],
      top: [0, 0.02],
      // plot x runs from stage right, so stage left is the +x side
      left: [Math.PI / 2 - 0.25, 1.1],
      right: [-Math.PI / 2 + 0.25, 1.1],
      back: [Math.PI - 0.2, 1.05],
    }[name] || [0.35, 1.05];
    cam.theta = P[0];
    cam.phi = P[1];
    render();
  }
  function placeCamera() {
    const { theta, phi, r } = cam;
    camera.position.set(cam.tx + r * Math.sin(phi) * Math.sin(theta), cam.ty + r * Math.cos(phi), cam.tz + r * Math.sin(phi) * Math.cos(theta));
    camera.lookAt(cam.tx, cam.ty, cam.tz);
  }

  // slide the view by a drag of dx, dy pixels: the stage follows the pointer
  function slide(dx, dy) {
    const k = cam.r / 700;
    const cx = Math.cos(cam.theta), sx = Math.sin(cam.theta);
    // on the ground, across the screen is (cos, -sin) and down it is (sin, cos)
    cam.tx -= (dx * cx + dy * sx) * k;
    cam.tz -= (dy * cx - dx * sx) * k;
  }
  const zoomBy = (factor) => (cam.r = Math.max(40, Math.min(20000, cam.r * factor)));

  function bindControls() {
    const el = renderer.domElement;
    let drag = null;
    // touch screens: one finger turns the view, two pinch to zoom and slide it
    const touches = new Map();
    let pinch = null;
    const twoFingers = () => {
      const [a, b] = [...touches.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };
    // A press that stays put picks the piece under it; a right-click or a second
    // tap opens its card too.
    let press = null, lastTap = null, lastPointer = 'mouse';
    const isMac = /Mac/.test(navigator.platform || '');
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      lastPointer = e.pointerType;
      const right = e.button === 2 || (isMac && e.ctrlKey && e.button === 0 && e.pointerType === 'mouse');
      press = e.button === 1 ? null : { x: e.clientX, y: e.clientY, t: e.timeStamp, right, touch: e.pointerType !== 'mouse' };
      if (e.pointerType === 'touch') {
        // the first finger of a new gesture: forget any whose lift was missed
        if (e.isPrimary) {
          touches.clear();
          pinch = null;
        }
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size >= 2) {
          drag = press = lastTap = null;
          pinch = twoFingers();
          return;
        }
      }
      drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.button === 1 || e.shiftKey };
    });
    el.addEventListener('pointermove', (e) => {
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > (press.touch ? 8 : 5)) press = null;
      if (touches.has(e.pointerId)) {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch) {
          if (touches.size < 2) return;
          const now = twoFingers();
          zoomBy(pinch.d / now.d);
          slide(now.x - pinch.x, now.y - pinch.y);
          pinch = now;
          render();
          return;
        }
      }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (drag.pan) slide(dx, dy);
      else {
        cam.theta -= dx * 0.006;
        cam.phi = Math.max(0.02, Math.min(1.52, cam.phi - dy * 0.006));
      }
      render();
    });
    // after a pinch the finger left behind does nothing until both have lifted
    const end = (e) => {
      touches.delete(e.pointerId);
      if (!touches.size) pinch = null;
      else if (pinch && touches.size >= 2) pinch = twoFingers();
      drag = null;
      const p = press;
      press = null;
      if (p && e.type === 'pointerup') tapped(p, e);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    function tapped(p, e) {
      const id = pick(p.x, p.y);
      if (p.right) return id && app.pickPiece(id, true);
      let twice = false;
      if (p.touch) {
        twice = !!(id && lastTap && lastTap.id === id && p.t - lastTap.t < 400 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 40);
        lastTap = twice ? null : { id, x: p.x, y: p.y, t: e.timeStamp };
      }
      app.pickPiece(id, twice);
    }
    el.addEventListener('dblclick', (e) => {
      const id = lastPointer === 'mouse' && pick(e.clientX, e.clientY);
      if (id) app.pickPiece(id, true);
    });
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        zoomBy(Math.exp(e.deltaY * 0.0012));
        render();
      },
      { passive: false }
    );
  }

  /* ------------------------------------------------------------ textures */

  // Turn an item's outline drawing into a texture (transparent where empty).
  function artTexture(it, def) {
    const key = def.img ? 'img:' + def.img : it.ref + '|' + it.w.toFixed(1) + '|' + it.d.toFixed(1) + '|' + JSON.stringify(it.o);
    if (texCache.has(key)) return texCache.get(key);
    const k = Math.max(2, Math.min(14, 1400 / Math.max(it.w, it.d)));
    const cw = Math.max(8, Math.round(it.w * k)), ch = Math.max(8, Math.round(it.d * k));
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const tex = new T.CanvasTexture(canvas);
    if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    texCache.set(key, tex);
    const img = new Image();
    img.onload = () => {
      canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
      tex.needsUpdate = true;
      render();
    };
    if (def.img) img.src = def.img;
    else {
      const pad = 0;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="${-pad} ${-pad} ${it.w + pad * 2} ${it.d + pad * 2}" preserveAspectRatio="none">${app.itemArt(it)}</svg>`;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    if (texCache.size > 400) texCache.delete(texCache.keys().next().value);
    return tex;
  }

  // Stage deck top: black stage ply in 8 × 4 ft sheets (2 × 1 m in metric), with
  // white gaffer tape (2 in) laid round the edge, the way a real stage is marked up.
  const TAPE = 2;
  function stageTexture(st, shape) {
    const k = Math.max(1, Math.min(6, 2400 / Math.max(st.w, st.d)));
    const c = document.createElement('canvas');
    c.width = Math.round(st.w * k);
    c.height = Math.round(st.d * k);
    const g = c.getContext('2d');
    g.fillStyle = '#232325';
    g.fillRect(0, 0, c.width, c.height);
    // a little grain so it doesn't read as flat plastic
    for (let i = 0; i < (c.width * c.height) / 90; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)';
      g.fillRect(Math.random() * c.width, Math.random() * c.height, 1 + Math.random() * 3 * k, 1);
    }
    // sheet seams
    g.fillStyle = '#0c0c0d';
    const [sw, sd] = SP.units.current() === 'm' ? [78.74, 39.37] : [96, 48];
    for (let x = sw; x < st.w - 1; x += sw) g.fillRect(x * k - 0.6, 0, 1.2, c.height);
    // measured from the front edge, like the plan's grid
    for (let y = st.d - sd; y > 1; y -= sd) g.fillRect(0, y * k - 0.6, c.width, 1.2);
    // white tape just inside the outline
    const sh = shape || stageShape(st);
    const pts = sh.getPoints(96);
    g.save();
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x * k, p.y * k) : g.moveTo(p.x * k, p.y * k)));
    g.closePath();
    g.clip();
    g.lineJoin = 'miter';
    g.strokeStyle = '#eeebe4';
    g.lineWidth = TAPE * 2 * k;
    g.stroke();
    g.restore();
    const tex = new T.CanvasTexture(c);
    if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }
  /* ------------------------------------------------------------- shapes */

  function stageShape(st) {
    return SP.stage.threeShape(T, st);
  }
  function pieceShape(w, d, shape) {
    const s = new T.Shape();
    if (shape === 'angled') { s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w * 0.75, d); s.lineTo(w * 0.25, d); }
    else if (shape === 'roundend') { s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, d - w / 2); s.absarc(w / 2, d - w / 2, w / 2, 0, Math.PI, false); }
    else if (shape === 'roundfront') { s.moveTo(0, 0); s.lineTo(w, 0); s.bezierCurveTo(w, d * 1.33, 0, d * 1.33, 0, 0); }
    else if (shape === 'pointed') { s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w / 2, d); }
    else if (shape === 'round') s.absellipse(w / 2, d / 2, w / 2, d / 2, 0, Math.PI * 2, false);
    else { s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, d); s.lineTo(0, d); }
    return s;
  }
  // Extrude a plan shape (x, y-plan) upward by h, with its base at y = 0.
  function extrudeUp(shape, h) {
    const g = new T.ExtrudeGeometry(shape, { depth: Math.max(h, 0.2), bevelEnabled: false, curveSegments: 32 });
    g.rotateX(Math.PI / 2);
    g.translate(0, Math.max(h, 0.2), 0);
    return g;
  }

  const mat = {};
  function mats() {
    if (mat.body) return mat;
    mat.body = new T.MeshStandardMaterial({ color: COLORS.body, roughness: 0.85 });
    mat.edge = new T.LineBasicMaterial({ color: COLORS.edge });
    mat.pole = new T.MeshStandardMaterial({ color: COLORS.pole, roughness: 0.6, metalness: 0.2 });
    mat.stageSide = new T.MeshStandardMaterial({ color: COLORS.stageSide, roughness: 0.9 });
    mat.floor = new T.MeshStandardMaterial({ color: COLORS.floor, roughness: 1 });
    mat.person = new T.MeshStandardMaterial({ color: COLORS.person, roughness: 0.8 });
    mat.head = new T.MeshStandardMaterial({ color: COLORS.personHead, roughness: 0.8 });
    mat.bronze = new T.MeshStandardMaterial({ color: COLORS.bronze, roughness: 0.35, metalness: 0.6 });
    mat.shell = new T.MeshStandardMaterial({ color: COLORS.shell, roughness: 0.5 });
    mat.drumHead = new T.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.7 });
    return mat;
  }
  function artMat(it, def, opts = {}) {
    return new T.MeshStandardMaterial({ map: artTexture(it, def), transparent: !!opts.cutout, alphaTest: opts.cutout ? 0.4 : 0, side: opts.cutout ? T.DoubleSide : T.FrontSide, roughness: 0.85, color: 0xffffff });
  }
  function edges(geom) {
    return new T.LineSegments(new T.EdgesGeometry(geom, 25), mats().edge);
  }
  function edgesAt(geo, y) {
    const e = edges(geo);
    e.position.y = y;
    return e;
  }
  function shade(o) {
    o.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = !m.geometry.userData.noShadow;
        m.receiveShadow = true;
      }
    });
    return o;
  }

  /* ------------------------------------------------------- drum parts */

  function standPole(g, x, z, h, M) {
    const pole = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, h, 8), M.pole);
    pole.position.set(x, h / 2, z);
    g.add(pole);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 13, 6), M.pole);
      leg.position.set(x + Math.cos(a) * 5, 4, z + Math.sin(a) * 5);
      leg.rotation.z = Math.cos(a) * 0.9;
      leg.rotation.x = -Math.sin(a) * 0.9;
      g.add(leg);
    }
  }
  function drumAt(g, x, z, r, h, depth, M, legs) {
    const shell = new T.Mesh(new T.CylinderGeometry(r, r, depth, 32), [M.shell, M.drumHead, M.drumHead]);
    shell.position.set(x, h - depth / 2, z);
    g.add(shell);
    if (legs) {
      for (let i = 0; i < 3; i++) {
        const a = Math.PI * 0.25 + (i * Math.PI * 2) / 3;
        const leg = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, h - depth, 6), M.pole);
        leg.position.set(x + Math.cos(a) * (r + 0.6), (h - depth) / 2, z + Math.sin(a) * (r + 0.6));
        g.add(leg);
      }
    } else if (h - depth > 2) standPole(g, x, z, h - depth, M);
  }
  function cymbalAt(g, x, z, r, h, M, pole = true) {
    const c = new T.Mesh(new T.CylinderGeometry(r * 0.25, r, 0.9, 40), M.bronze);
    c.position.set(x, h, z);
    g.add(c);
    if (pole) standPole(g, x, z, h, M);
  }
  // Same layout as the 2D drawing in art.js, built from drums and cymbals.
  function buildKit(g, it, M) {
    const w = it.w, d = it.d, m = Math.min(w, d), o = it.o || {};
    const X = (x) => (o.lefty ? w - x * w : x * w) - w / 2;
    const Z = (y) => y * d - d / 2;
    if (o.toms === undefined) {
      // electronic kit: pads on a rack
      const rack = new T.Mesh(new T.BoxGeometry(w * 0.7, 1.5, 1.5), M.pole);
      rack.position.set(0, 30, Z(0.45));
      g.add(rack);
      [[0.3, 0.3], [0.68, 0.32], [0.42, 0.6], [0.58, 0.6], [0.22, 0.5]].forEach(([x, y]) => {
        const pad = new T.Mesh(new T.CylinderGeometry(m * 0.08, m * 0.08, 1.2, 24), [M.pole, M.drumHead, M.pole]);
        pad.position.set(X(x), 30, Z(y));
        g.add(pad);
      });
      [[0.82, 0.35, 0.09, 38], [0.15, 0.75, 0.12, 42], [0.8, 0.75, 0.1, 44]].forEach(([x, y, r, h]) => cymbalAt(g, X(x), Z(y), m * r, h, M));
      drumAt(g, X(0.5), Z(0.1), m * 0.1, 22, 4, M, true);
      return;
    }
    drumAt(g, X(0.5), Z(0.1), m * 0.1, 22, 4, M, true); // throne
    // kick lying on its side, head facing the audience
    const kr = (w * 0.3) / 2;
    const klen = d * 0.48 * 0.78;
    const kick = new T.Mesh(new T.CylinderGeometry(kr, kr, klen, 40), [M.shell, M.drumHead, M.drumHead]);
    kick.rotation.x = Math.PI / 2;
    kick.position.set(X(0.5), kr, Z(0.2 + 0.48 * 0.22) + klen / 2);
    g.add(kick);
    drumAt(g, X(0.25), Z(0.34), m * 0.11, 22, 15, M, true); // floor tom
    if (o.toms > 2) drumAt(g, X(0.13), Z(0.5), m * 0.1, 22, 14, M, true);
    if (o.toms > 1) drumAt(g, X(0.4), Z(0.46), m * 0.075, kr * 2 + 6, 8, M, false);
    drumAt(g, o.toms > 1 ? X(0.58) : X(0.5), Z(0.46), m * 0.08, kr * 2 + 7, 9, M, false);
    drumAt(g, X(0.64), Z(0.3), m * 0.09, 25, 5.5, M, false); // snare
    cymbalAt(g, X(0.84), Z(0.28), m * 0.1, 36, M); // hi-hat
    cymbalAt(g, X(0.84), Z(0.28), m * 0.1, 35, M, false);
    cymbalAt(g, X(0.16), Z(0.7), m * 0.14, 42, M); // ride
    cymbalAt(g, X(0.78), Z(0.68), m * 0.12, 50, M); // crash
    if (o.toms > 1) cymbalAt(g, X(0.38), Z(0.84), m * 0.11, 54, M);
  }

  /* -------------------------------------------------------------- build */

  // Where an item rests: on the floor, the stage deck, or a platform under it.
  function inStage(x, y) {
    return SP.stage.inside(app.state.stage, x, y);
  }
  function inside(p, it) {
    const t = (-it.rot * Math.PI) / 180;
    const dx = p.x - it.x, dy = p.y - it.y;
    const lx = dx * Math.cos(t) - dy * Math.sin(t), ly = dx * Math.sin(t) + dy * Math.cos(t);
    return Math.abs(lx) <= it.w / 2 && Math.abs(ly) <= it.d / 2;
  }

  // an angled deck (high at the back): the height of its top under a point
  function rakeAt(p, at) {
    const t = (-p.it.rot * Math.PI) / 180;
    const ly = (at.x - p.it.x) * Math.sin(t) + (at.y - p.it.y) * Math.cos(t);
    return p.top - (p.rake.h - p.rake.lip) * Math.min(1, Math.max(0, ly / p.it.d + 0.5));
  }

  // centre and distance markers: glow tape on the deck at the front, on the rake
  const markText = new Map();
  function markTexture(text) {
    let tex = markText.get(text);
    if (tex) return tex;
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 80;
    const x = c.getContext('2d');
    x.font = 'bold 52px Helvetica, Arial, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineWidth = 9;
    x.strokeStyle = '#000';
    x.strokeText(text, 80, 42);
    x.fillStyle = '#fff';
    x.fillText(text, 80, 42);
    tex = new T.CanvasTexture(c);
    if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    markText.set(text, tex);
    return tex;
  }
  function stageMarks(st, G) {
    const r = SP.stage.marks(st);
    const tilt = -Math.atan((G.hDown - G.hUp) / G.d);
    // a flat piece lying on the deck, its middle at (x, z)
    const lay = (geo, mat3, x, z, lift) => {
      const m = new T.Mesh(geo, mat3);
      m.position.set(x, SP.stage.deckAt(st, z) + lift, z);
      m.rotation.x = tilt;
      root.add(m);
    };
    const tape = (colour) => new T.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.5, roughness: 0.7 });
    if (r.line) {
      // dashed, two feet on, one off
      for (let z = 0; z < r.line.y - 6; z += 36) {
        const len = Math.min(24, r.line.y - z);
        lay(new T.BoxGeometry(1.5, 0.2, len), tape('#bbbbbb'), r.line.x, z + len / 2, 0.15);
      }
    }
    r.tapes.forEach((t) => {
      lay(new T.BoxGeometry(t.wid, 0.25, t.len), tape(t.colour), t.x, t.y - t.len / 2 - 0.5, 0.2);
      if (t.text) {
        const geo = new T.PlaneGeometry(20, 10);
        geo.rotateX(-Math.PI / 2);
        lay(geo, new T.MeshBasicMaterial({ map: markTexture(t.text), transparent: true, depthWrite: false }), t.x, t.y - t.len - 6, 0.4);
      }
    });
  }

  function build() {
    const state = app.state;
    const st = state.stage;
    // the deck: an upstage height and a downstage height (a rake), see js/stagegeom.js
    const G = SP.stage.dims(st);
    const H = G.hUp;
    const deckTop = Math.max(G.hUp, G.hDown);
    const M = mats();
    const shared = new Set(Object.values(M));
    root.traverse((o) => {
      if (o.userData.shared) return; // part of a cached gear model (js/models.js)
      if (o.geometry) o.geometry.dispose();
      [].concat(o.material || []).forEach((m) => {
        if (shared.has(m) || m.userData.shared) return;
        // stage textures are made per build; gear textures are cached and kept
        if (m.map && m.map.repeat && m.map.repeat.x !== 1) m.map.dispose();
        m.dispose();
      });
    });
    root.clear();

    // venue background and floor colour, as chosen in the stage panel
    const vb = VENUE_BG[app.state.settings.venueBg || 'smoke'] || VENUE_BG.smoke;
    scene.background = vb.bg == null ? null : new T.Color(vb.bg);
    scene.fog = vb.fog ? new T.FogExp2(vb.fog[0], vb.fog[1]) : null;
    M.floor.color.set(vb.floor);

    // floor
    const floor = new T.Mesh(new T.PlaneGeometry(st.w * 8 + 2400, st.d * 8 + 2400), M.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(st.w / 2, 0, st.d / 2);
    floor.receiveShadow = true;
    floor.userData.floor = true;
    root.add(floor);

    // stage deck
    if (deckTop > 0) {
      const g = SP.stage.rakeTop(extrudeUp(stageShape(st), deckTop), st, Math.max(deckTop, 0.2));
      const top = new T.MeshStandardMaterial({ map: stageTexture(st), roughness: 0.82 });
      top.map.repeat.set(1 / st.w, 1 / st.d);
      top.map.flipY = false;
      top.map.needsUpdate = true;
      const deck = new T.Mesh(g, [top, M.stageSide]);
      deck.receiveShadow = true;
      deck.castShadow = true;
      deck.userData.deck = true;
      root.add(deck);
      root.add(edges(g));
    } else {
      const g = new T.ShapeGeometry(stageShape(st));
      g.rotateX(Math.PI / 2);
      const top = new T.MeshStandardMaterial({ map: stageTexture(st), roughness: 0.9, side: T.DoubleSide });
      top.map.repeat.set(1 / st.w, 1 / st.d);
      top.map.flipY = false;
      const deck = new T.Mesh(g, top);
      deck.position.y = 0.3;
      deck.receiveShadow = true;
      deck.userData.deck = true;
      root.add(deck);
    }

    stageMarks(st, G);

    // worlds and wings, drape and backdrop, lighting rig (js/dressing3d.js)
    if (SP.dressing3d) SP.dressing3d.build(T, root, state, H, M);

    // items, bottom of the list first, so platforms are known before what sits on them
    const platforms = [];
    app.fitMics();
    // the Audio I/O stage boxes stand on the deck like any other piece
    state.items.concat(app.boxItems ? app.boxItems() : []).forEach((it) => {
      const def = app.getDef(it.ref);
      const style = def.img ? (def.free ? 'flat' : 'solid') : STYLE[def.art] || 'plate';
      let base = inStage(it.x, it.y) ? SP.stage.deckAt(st, it.y) : 0;
      const wd = SP.dressing3d && SP.dressing3d.worldAt(state, it.x, it.y);
      if (wd) base = wd.h || 0;
      // Auto stack (on unless the item card turns it off): sit on top of whatever
      // is under the item's centre: a riser, a table, a case, or a bass head on its cab.
      // Flown arrays hang from their own height: nothing stands on them either.
      const flown = !!((it.mo && it.mo.flown) ?? (def.mo && def.mo.flown));
      if (it.autoStack !== false && !flown) platforms.forEach((p) => {
        if (p.top <= base || !inside(it, p.it)) return;
        base = Math.max(base, p.rake ? rakeAt(p, it) : p.top);
      });
      base += it.elev || 0;
      const g = new T.Group();
      g.position.set(it.x, base, it.y);
      g.rotation.y = (-it.rot * Math.PI) / 180;
      const inner = new T.Group();
      if (it.flip) inner.scale.x = -1;
      g.add(inner);
      const h = Math.max(it.h || 0, 0.5);
      let top = base + h;

      const model = def.model && SP.models && SP.models.has(def.model) ? SP.models.make(def, app.eff(it), '3d', true) : null;
      if (model) {
        // detailed model of the real product (js/models/)
        inner.add(model);
      } else if (style === 'solid') {
        const geo = new T.BoxGeometry(it.w, h, it.d);
        const am = artMat(it, def);
        // box faces: +x, -x, +y (top), -y, +z (front), -z
        const m = new T.Mesh(geo, [M.body, M.body, am, M.body, M.body, M.body]);
        m.position.y = h / 2;
        inner.add(m, edgesAt(geo, m.position.y));
      } else if (style === 'cyl') {
        const r = Math.min(it.w, it.d) / 2;
        const geo = new T.CylinderGeometry(r, r, h, 40);
        const cap = artMat(it, def);
        const m = new T.Mesh(geo, [M.body, cap, M.body]);
        m.position.y = h / 2;
        inner.add(m);
        const ring = new T.Mesh(new T.TorusGeometry(r, 0.25, 6, 48), M.pole);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = h;
        inner.add(ring);
      } else if (style === 'flat') {
        const plane = new T.Mesh(new T.PlaneGeometry(it.w, it.d), artMat(it, def, { cutout: true }));
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = 0.4 + (it.h > 1 ? 0 : 0);
        inner.add(plane);
        top = base + 0.5;
      } else if (style === 'shield') {
        // clear panels standing on the same U-shaped line as the 2D drawing
        const n = (it.o && it.o.panels) || 5;
        const pts = [];
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * Math.PI;
          pts.push([-Math.cos(a) * (it.w / 2 - 1), 1 + Math.sin(a) * (it.d - 2) - it.d / 2]);
        }
        const glass = new T.MeshStandardMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.35, side: T.DoubleSide, roughness: 0.1 });
        for (let i = 0; i < n; i++) {
          const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
          const len = Math.hypot(x2 - x1, z2 - z1);
          const geo = new T.PlaneGeometry(len, h);
          const p = new T.Mesh(geo, glass);
          p.position.set((x1 + x2) / 2, h / 2, (z1 + z2) / 2);
          p.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
          const e = edges(geo);
          e.position.copy(p.position);
          e.rotation.copy(p.rotation);
          inner.add(p, e);
        }
      } else if (style === 'kit') {
        buildKit(inner, it, M);
      } else if (style === 'cymbal') {
        const r = Math.min(it.w, it.d * (def.art === 'hihat' ? 0.8 : 1)) / 2;
        const z = def.art === 'hihat' ? it.d / 2 - r : 0;
        cymbalAt(inner, 0, z, r, h, M);
        if (def.art === 'hihat') cymbalAt(inner, 0, z, r, h - 1, M, false);
      } else if (style === 'keys') {
        // keyboard on an X-stand at playing height
        const kh = 30;
        const geo = new T.BoxGeometry(it.w, h, it.d);
        const m = new T.Mesh(geo, [M.body, M.body, artMat(it, def), M.body, M.body, M.body]);
        m.position.y = kh + h / 2;
        inner.add(m, edgesAt(geo, kh + h / 2));
        [-1, 1].forEach((side) => {
          [-1, 1].forEach((tilt) => {
            const leg = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, kh * 1.25, 8), M.pole);
            leg.position.set(side * it.w * 0.3, kh / 2, 0);
            leg.rotation.x = tilt * 0.62;
            inner.add(leg);
          });
        });
        top = base + kh + h;
      } else if (style === 'person') {
        const bodyH = h * 0.8;
        const body = new T.Mesh(new T.CylinderGeometry(it.w * 0.44, it.w * 0.2, bodyH, 24), M.person);
        body.scale.z = Math.min(1, it.d / it.w + 0.1);
        body.position.y = bodyH / 2;
        const head = new T.Mesh(new T.SphereGeometry(Math.min(it.w * 0.2, 5), 24, 16), M.head);
        head.position.y = bodyH + Math.min(it.w * 0.2, 5) * 1.05;
        inner.add(body, head);
        const nose = new T.Mesh(new T.ConeGeometry(1, 2.4, 10), M.head);
        nose.rotation.x = Math.PI / 2;
        nose.position.set(0, head.position.y, Math.min(it.w * 0.2, 5) + 0.8);
        inner.add(nose);
      } else if (style === 'truss') {
        const geo = new T.BoxGeometry(it.w, h, it.d);
        const am = artMat(it, def, { cutout: true });
        const m = new T.Mesh(geo, am);
        m.position.y = h / 2;
        inner.add(m, edgesAt(geo, m.position.y));
      } else if (style === 'table') {
        const t = 1.5;
        const geo = new T.BoxGeometry(it.w, t, it.d);
        const m = new T.Mesh(geo, [M.body, M.body, artMat(it, def), M.body, M.body, M.body]);
        m.position.y = h - t / 2;
        inner.add(m, edgesAt(geo, m.position.y));
        const lx = it.w / 2 - 3, lz = it.d / 2 - 3;
        [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
          const leg = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, h - t, 8), M.pole);
          leg.position.set(x, (h - t) / 2, z);
          inner.add(leg);
        });
      } else if (style === 'stagepiece') {
        const shape = pieceShape(it.w, it.d, (it.o && it.o.shape) || 'rect');
        const geo = extrudeUp(shape, h);
        geo.translate(-it.w / 2, 0, -it.d / 2);
        const tm = new T.MeshStandardMaterial({ map: stageTexture({ w: it.w, d: it.d }, shape), roughness: 0.82 });
        tm.map.repeat.set(1 / it.w, 1 / it.d);
        tm.map.offset.set(0, 0);
        tm.map.flipY = false;
        const m = new T.Mesh(geo, [tm, M.stageSide]);
        inner.add(m, edges(geo));
      } else {
        // cut-out on a stand
        const plane = new T.Mesh(new T.PlaneGeometry(it.w, it.d), artMat(it, def, { cutout: true }));
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = h;
        inner.add(plane);
        if (h > 4) {
          const pole = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, h, 8), M.pole);
          pole.position.y = h / 2;
          inner.add(pole);
          const foot = new T.Mesh(new T.CylinderGeometry(Math.min(it.w, it.d, 24) * 0.3, Math.min(it.w, it.d, 24) * 0.3, 0.6, 20), M.pole);
          foot.position.y = 0.3;
          inner.add(foot);
        }
      }
      g.userData.item = true;
      g.userData.id = it.id;
      root.add(shade(g));
      const st3 = STYLE[def.art];
      if (!flown && (PLATFORM.has(def.art) || def.stack || st3 === 'solid' || st3 === 'table' || st3 === 'stagepiece')) platforms.push({ it, top, rake: def.mo && def.mo.rake ? { h, lip: Math.min(2, h * 0.15) } : null });
    });

    // sun and shadow area sized to the stage
    const span = Math.max(st.w, st.d) * 1.4 + 200;
    sun.position.set(st.w * 0.2, span, st.d + span * 0.5);
    sun.target.position.set(st.w / 2, 0, st.d / 2);
    const sc = sun.shadow.camera;
    sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = 10; sc.far = span * 4;
    sc.updateProjectionMatrix();
    dirty = false;
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }

  let raf = 0;
  function render() {
    if (!active || raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (dirty) build();
      placeCamera();
      drawMarks();
      renderer.render(scene, camera);
    });
  }

  /* -------------------------------------------------------------- picking */

  // the piece under a point of the screen, or null for bare stage and floor
  function pick(x, y) {
    if (dirty) build();
    placeCamera();
    camera.updateMatrixWorld();
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
    for (const hit of ray.intersectObjects(root.children, true)) {
      let o = hit.object;
      while (o.parent && o.parent !== root) o = o.parent;
      if (o.userData.item) return o.userData.id;
      if (o.userData.floor || o.userData.deck) break;
    }
    return null;
  }

  // a box round each picked piece, square to the piece rather than to the stage
  function drawMarks() {
    marks.clear();
    const ids = app.selection();
    if (!ids.size) return;
    const t = Math.max(0.3, cam.r * 0.0022); // much the same on screen at any zoom
    root.children.forEach((o) => {
      if (!o.userData.item || !ids.has(o.userData.id)) return;
      const at = o.position.clone(), turn = o.rotation.y;
      o.position.set(0, 0, 0);
      o.rotation.y = 0;
      o.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(o);
      o.position.copy(at);
      o.rotation.y = turn;
      o.updateMatrixWorld(true);
      if (b.isEmpty()) return;
      const box = new T.Group();
      box.position.copy(at);
      box.rotation.y = turn;
      const size = b.getSize(new T.Vector3()), mid = b.getCenter(new T.Vector3());
      // the twelve edges, four along each axis, drawn twice: dark and wide, then white
      [t * 2.2, t].forEach((thick, layer) => [0, 1, 2].forEach((axis) => {
        const [a1, a2] = [0, 1, 2].filter((a) => a !== axis);
        [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([u, v]) => {
          const edge = new T.Mesh(markGeo, markMats[layer]);
          edge.renderOrder = 998 + layer;
          edge.position.copy(mid);
          edge.position.setComponent(a1, mid.getComponent(a1) + (u * size.getComponent(a1)) / 2);
          edge.position.setComponent(a2, mid.getComponent(a2) + (v * size.getComponent(a2)) / 2);
          edge.scale.set(thick, thick, thick).setComponent(axis, size.getComponent(axis) + thick);
          box.add(edge);
        });
      }));
      marks.add(box);
    });
  }

  window.addEventListener('sp:models-ready', () => render());
  window.addEventListener('sp:people-ready', () => SP.view3d.changed());

  async function saveImage() {
    await SP.models.idle();
    if (dirty) build();
    placeCamera();
    marks.visible = false; // the saved picture has no selection box in it
    renderer.render(scene, camera);
    renderer.domElement.toBlob((b) => b && app.download(b, app.fileBase('Stage Plot 3D') + '.png'), 'image/png');
    marks.visible = true;
    render();
  }

  let viewed = false; // the camera is set the first time the 3D view is opened
  function show(on) {
    active = on;
    host.classList.toggle('show', on);
    document.getElementById('canvasWrap').classList.toggle('is3d', on);
    document.querySelectorAll('#viewSwitch button').forEach((b) => b.classList.toggle('on', (b.dataset.view === '3d') === on));
    if (on) {
      if (!renderer) init();
      if (!viewed) {
        viewed = true;
        preset('audience');
      }
      dirty = true;
      resize();
    }
    svg2d.style.visibility = on ? 'hidden' : '';
  }

  /* ----------------------------------------------- pictures for the Show Pack */

  // Pictures of the whole plot from set angles, as JPEG data URLs. views is a
  // list of [theta, phi] (as the camera buttons use); the camera backs off until
  // the stage and everything on it is in shot (flown things may run off the top). The 3D view on screen is left as
  // it was.
  async function snapshots(views, w, h) {
    if (!renderer) init();
    build(); // asks for any pictures and people still to load
    await SP.models.idle();
    await new Promise((ok) => setTimeout(ok, 40));
    build();
    await SP.models.idle();

    // what has to be in the picture: the stage and what stands on it (and off
    // it). A tall drape or lighting truss may run out of the top, as in a photo.
    const points = [];
    const corners = (b) => {
      for (let i = 0; i < 8; i++) points.push(new T.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
    };
    const st = app.state.stage;
    const deck = SP.stage.dims(st).hUp;
    root.updateMatrixWorld(true);
    root.children.forEach((o) => {
      const b = o.userData.item && new T.Box3().setFromObject(o);
      if (!b || b.isEmpty()) return;
      // what is flown high may run out of the top rather than shrink the rest
      b.max.y = Math.min(b.max.y, deck + 168);
      b.min.y = Math.min(b.min.y, b.max.y);
      corners(b);
    });
    corners(new T.Box3(new T.Vector3(0, 0, 0), new T.Vector3(st.w, deck + 84, st.d)));

    const ratio = renderer.getPixelRatio();
    const size = renderer.getSize(new T.Vector2());
    const aspect = camera.aspect;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // half the field of view, less a little for a margin
    const tanV = Math.tan((camera.fov * Math.PI) / 360) / 1.05, tanH = tanV * camera.aspect;
    const flat = document.createElement('canvas');
    flat.width = w;
    flat.height = h;
    const g = flat.getContext('2d');
    marks.visible = false;
    try {
      return views.map(([theta, phi]) => {
        const dir = new T.Vector3(Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta));
        const side = new T.Vector3().crossVectors(dir.clone().negate(), camera.up).normalize();
        const up = new T.Vector3().crossVectors(side, dir.clone().negate());
        // stand just far enough back, with what is in shot in the middle
        const fit = (axis, tan) => {
          let a = -Infinity, b = Infinity;
          points.forEach((p) => {
            const x = p.dot(axis), near = p.dot(dir) * tan;
            a = Math.max(a, x + near);
            b = Math.min(b, x - near);
          });
          return { mid: (a + b) / 2, dist: (a - b) / (2 * tan) };
        };
        const x = fit(side, tanH), y = fit(up, tanV);
        camera.position.set(0, 0, 0).addScaledVector(side, x.mid).addScaledVector(up, y.mid).addScaledVector(dir, Math.max(x.dist, y.dist));
        camera.lookAt(camera.position.clone().sub(dir));
        // from behind, leave out the backdrop and the bars it hangs on
        root.children.forEach((o) => { if (o.userData.backdrop) o.visible = dir.z > 0; });
        renderer.render(scene, camera);
        g.fillStyle = '#fff';
        g.fillRect(0, 0, w, h);
        g.drawImage(renderer.domElement, 0, 0, w, h);
        return flat.toDataURL('image/jpeg', 0.88);
      });
    } finally {
      marks.visible = true;
      root.children.forEach((o) => { if (o.userData.backdrop) o.visible = true; });
      renderer.setPixelRatio(ratio);
      renderer.setSize(size.x, size.y, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      render();
    }
  }

  document.getElementById('viewSwitch').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (b) show(b.dataset.view === '3d');
  });

  SP.view3d = {
    snapshots,
    changed() {
      dirty = true;
      render();
    },
    mark: render, // the selection changed
    show,
    get active() { return active; },
  };
})();
