/*
 * "Create performer": pick a person the way you'd kit out a game character.
 * Body, hair and face, clothes, instrument and pose, with a live 3D preview of
 * the same model the stage draws. app.js places the result on the stage.
 */
(function () {
  const SP = window.SP;
  const T = window.THREE;
  const PI = Math.PI;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const TABS = [['body', 'Body'], ['face', 'Hair & face'], ['clothes', 'Clothes'], ['inst', 'Instrument'], ['pose', 'Pose']];
  const HEIGHTS = [['s', 'Shorter'], ['m', 'Average'], ['t', 'Taller']];
  const EYES = [['#4a2e1c', 'Brown'], ['#24160d', 'Dark brown'], ['#6b5224', 'Hazel'], ['#4a6b8a', 'Blue'], ['#4f6b4a', 'Green'], ['#707a80', 'Grey']];
  const SHOE_COLS = [['#1c1c20', 'Black'], ['#5a3a22', 'Brown'], ['#e9e6e0', 'White'], ['#8a1c1c', 'Red']];
  const TIES = [['', 'No tie'], ['tie', 'Tie'], ['bow', 'Bow tie']];
  const GROUPS = [
    ['Band', ['none', 'vocal', 'electric', 'acoustic', 'bass', 'keys', 'drums', 'sticks', 'perc', 'dj']],
    ['Orchestra, brass and folk', ['violin', 'cello', 'upright', 'trumpet', 'trombone', 'sax', 'accordion', 'pipes', 'mandolin', 'banjo', 'reso', 'hurdy', 'dulcimer', 'conductor']],
  ];
  // whole looks in one tap; anything can still be changed afterwards
  const plain = { hat: '', tie: '', lanyard: '' };
  const OUTFITS = [
    ['casual', 'Casual', (f) => ({ ...plain, top: f ? 'blouse' : 'tee', topCol: f ? '#a94d6e' : '#4a4d55', bottom: 'jeans', botCol: '#2b4a7a', shoes: 'trainers', shoeCol: '' })],
    ['blacks', 'Stage blacks', (f) => ({ ...plain, top: f ? 'long' : 'tee', topCol: '#17171a', bottom: 'trousers', botCol: '#17171a', shoes: 'boots', shoeCol: '' })],
    ['rock', 'Rock', () => ({ ...plain, top: 'jacket', topCol: '#17171a', bottom: 'jeans', botCol: '#17171a', shoes: 'boots', shoeCol: '' })],
    ['smart', 'Smart', (f) => ({ ...plain, top: f ? 'blouse' : 'shirt', topCol: '#e9e6e0', bottom: 'trousers', botCol: '#22304a', shoes: 'smart', shoeCol: '' })],
    ['formal', 'Black tie', (f) => ({ ...plain, top: f ? 'dresstop' : 'suit', topCol: '#17171a', bottom: f ? 'longskirt' : 'trousers', botCol: '#17171a', shoes: 'smart', shoeCol: '', tie: f ? '' : 'bow', tieCol: '#17171a', underCol: '#e9e6e0' })],
    ['crew', 'Crew', () => ({ ...plain, top: 'tee', topCol: '#17171a', bottom: 'cargo', botCol: '#17171a', shoes: 'boots', shoeCol: '', lanyard: '#b31d2b' })],
    ['highland', 'Highland', () => ({ ...plain, top: 'jacket', topCol: '#17171a', bottom: 'kilt', botCol: '#2f5d3a', shoes: 'smart', shoeCol: '', hat: 'bonnet', hatCol: '#17171a' })],
  ];

  // one complete choice: every key present, so nothing leaks through from the
  // library item the performer is filed under
  function full(o = {}) {
    const r = SP.performers.resolve(o), L = r.look;
    return {
      inst: r.inst, stance: r.stance, move: r.move, sex: r.sex, build: r.build, height: o.height || 'm', type: r.type || '',
      skin: L.skin, hair: L.hair || 'short', hairCol: L.hairCol, beard: L.stubble ? 'stubble' : L.beard || '', stubble: false,
      glasses: !!L.glasses, earrings: !!L.earrings, headphones: !!L.headphones, hat: L.hat || '', hatCol: L.hatCol || '#18181b',
      top: L.top, topCol: L.topCol, bottom: L.bottom, botCol: L.botCol, shoes: L.shoes || 'trainers', shoeCol: L.shoeCol || '',
      underCol: L.underCol || '#e9e6e0', tie: L.tie === true ? 'tie' : L.tie || '', tieCol: L.tieCol || '#7a1420', lanyard: L.lanyard || '',
      eyes: L.eyes || '#4a2e1c', who: o.who || '',
    };
  }

  let dlg = null, state = null, done = null, editing = false, tab = 'body', last = null;
  const touched = new Set();

  /* ------------------------------------------------------------ preview */

  let view = null; // {renderer, scene, camera, floor, model}
  let az = 0.4, el = 0.1, zoom = 1, queued = 0, stale = true;

  function makeView(canvas) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    scene.environment = SP.models.environment(renderer);
    scene.add(new T.HemisphereLight(0xffffff, 0x6a6460, 0.75));
    const sun = new T.DirectionalLight(0xffffff, 1.15);
    sun.position.set(-120, 220, 180);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -80;
    sc.right = 80;
    sc.top = 120;
    sc.bottom = -40;
    sc.near = 10;
    sc.far = 800;
    sun.shadow.normalBias = 0.3;
    scene.add(sun);
    const rim = new T.DirectionalLight(0xdfe8ff, 0.9);
    rim.position.set(140, 120, -200);
    scene.add(rim);
    // the little plinth they stand on
    const floor = new T.Mesh(new T.CylinderGeometry(1, 1.03, 1.2, 64), new T.MeshStandardMaterial({ color: 0x3a3b41, roughness: 0.75, metalness: 0.2 }));
    floor.position.y = -0.62;
    floor.receiveShadow = true;
    scene.add(floor);
    return { renderer, scene, camera: new T.PerspectiveCamera(26, 1, 2, 4000), floor, model: null };
  }

  function rebuild() {
    const s = SP.performers.size(state);
    if (view.model) {
      view.scene.remove(view.model);
      view.model.traverse((o) => o.isMesh && o.geometry.dispose());
    }
    const g = new T.Group();
    SP.models.registry.person.build(g, { ...state }, s.w, s.h, s.d, '3d');
    g.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    view.model = g;
    view.scene.add(g);
    g.updateMatrixWorld(true);
    stale = false;
  }

  function draw() {
    queued = 0;
    if (!dlg || !dlg.open || !view) return;
    if (stale) rebuild();
    const { renderer, camera, model, floor } = view;
    const box = renderer.domElement.parentElement;
    const W = Math.max(box.clientWidth, 10), H = Math.max(box.clientHeight, 10);
    const size = renderer.getSize(new T.Vector2());
    if (size.x !== W || size.y !== H) renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const bb = new T.Box3().setFromObject(model);
    const mid = bb.getCenter(new T.Vector3()), ext = bb.getSize(new T.Vector3());
    const rad = Math.max(ext.x, ext.z) / 2 + 3;
    floor.scale.set(rad, 1, rad);
    const t = Math.tan((camera.fov * PI) / 360);
    // on the hair and face page the camera moves in on the head
    const head = tab === 'face' && model.userData.head;
    const aim = head ? head.clone().add(new T.Vector3(0, -1, 0)) : mid;
    const wide = Math.max(ext.x, ext.z);
    const dist = (head ? 9 / t / Math.min(1, camera.aspect) : Math.max(ext.y * 0.56, (wide * 0.56) / camera.aspect) / t + wide * 0.35) / zoom;
    camera.position.set(aim.x + dist * Math.sin(az) * Math.cos(el), aim.y + dist * Math.sin(el), aim.z + dist * Math.cos(az) * Math.cos(el));
    camera.lookAt(aim);
    renderer.render(view.scene, camera);
  }
  const redraw = () => {
    if (!queued) queued = requestAnimationFrame(draw);
  };
  const changed = () => {
    stale = true;
    redraw();
  };

  function orbit(canvas) {
    const pts = new Map();
    let span = 0;
    canvas.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      canvas.setPointerCapture(e.pointerId);
      span = 0;
    });
    canvas.addEventListener('pointermove', (e) => {
      const was = pts.get(e.pointerId);
      if (!was) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (span) zoom = Math.max(0.6, Math.min(3.5, zoom * (d / span)));
        span = d;
      } else {
        az -= (e.clientX - was[0]) * 0.011;
        el = Math.max(-0.05, Math.min(1.3, el + (e.clientY - was[1]) * 0.006));
      }
      redraw();
    });
    const up = (e) => {
      pts.delete(e.pointerId);
      span = 0;
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom = Math.max(0.6, Math.min(3.5, zoom * Math.exp(-e.deltaY * 0.0012)));
      redraw();
    }, { passive: false });
  }

  /* ------------------------------------------------------------ choices */

  const sec = (title, body) => `<div class="pc-sec"><h4>${esc(title)}</h4>${body}</div>`;
  const tiles = (k, list) =>
    `<div class="pc-tiles">${list.map(([v, name]) => `<button type="button" data-k="${k}" data-v="${esc(v)}" class="${state[k] === v ? 'on' : ''}" aria-pressed="${state[k] === v}">${esc(name)}</button>`).join('')}</div>`;
  const swatches = (k, list) =>
    `<div class="pc-swatches">${list.map((c) => {
      const [hex, name] = Array.isArray(c) ? c : [c, c];
      const on = (state[k] || '').toLowerCase() === hex.toLowerCase();
      return `<button type="button" data-k="${k}" data-v="${hex}" class="${on ? 'on' : ''}" aria-pressed="${on}" title="${esc(name)}" aria-label="${esc(name)}" style="--c:${hex}"></button>`;
    }).join('')}</div>`;
  const toggles = (list) =>
    `<div class="pc-tiles">${list.map(([k, name, onValue]) => `<button type="button" data-toggle="${k}" data-v="${esc(onValue || '')}" class="${state[k] ? 'on' : ''}" aria-pressed="${!!state[k]}">${esc(name)}</button>`).join('')}</div>`;

  function page() {
    const F = SP.performers;
    if (tab === 'body')
      return sec('Sex', tiles('sex', F.SEXES)) + sec('Build', tiles('build', F.BUILDS)) + sec('Height', tiles('height', HEIGHTS)) + sec('Skin tone', swatches('skin', F.SKINS));
    if (tab === 'face')
      return (
        sec('Hair style', tiles('hair', SP.models.people.HAIR_STYLES)) +
        sec('Hair colour', swatches('hairCol', F.HAIR_COLS)) +
        sec('Facial hair', tiles('beard', F.BEARDS)) +
        sec('Eyes', swatches('eyes', EYES)) +
        sec('Extras', toggles([['glasses', 'Glasses'], ['earrings', 'Earrings'], ['headphones', 'Headphones']])) +
        sec('Hat', tiles('hat', F.HATS) + (state.hat ? swatches('hatCol', F.CLOTH_COLS) : ''))
      );
    if (tab === 'clothes')
      return (
        sec('Whole outfit', `<div class="pc-tiles">${OUTFITS.map(([id, name]) => `<button type="button" data-outfit="${id}">${esc(name)}</button>`).join('')}</div>`) +
        sec('Top', tiles('top', F.TOPS) + swatches('topCol', F.CLOTH_COLS)) +
        sec('Bottom', tiles('bottom', F.BOTTOMS) + swatches('botCol', F.CLOTH_COLS)) +
        sec('Shoes', tiles('shoes', F.SHOES) + swatches('shoeCol', SHOE_COLS)) +
        sec('Tie', tiles('tie', TIES) + (state.tie ? swatches('tieCol', F.CLOTH_COLS) : '')) +
        sec('Extras', toggles([['lanyard', 'Crew lanyard', '#b31d2b']]))
      );
    if (tab === 'inst') {
      const name = Object.fromEntries(F.INSTRUMENTS);
      let html = GROUPS.map(([title, ids]) => sec(title, tiles('inst', ids.map((id) => [id, name[id]])))).join('<!--shape-->');
      // the choice of guitar goes under the list, so the list doesn't jump
      if (state.inst === 'electric') html = html.replace('<!--shape-->', sec('Guitar shape', tiles('type', F.GUITARS)));
      if (state.inst === 'bass') html = html.replace('<!--shape-->', sec('Bass type', tiles('type', F.BASSES)));
      return html;
    }
    const stances = F.STANCES.filter(([v]) => F.stancesFor(state.inst).includes(v));
    const moves = F.MOVES.filter(([v]) => F.movesFor(state.inst, state.stance).includes(v));
    return sec('Position', tiles('stance', stances)) + (moves.length ? sec('Doing', tiles('move', moves)) : '') + '<p class="pc-hint">Turn them to face any way once they are on the stage.</p>';
  }

  function render(keepScroll) {
    const body = dlg.querySelector('.pc-options');
    const y = keepScroll ? body.scrollTop : 0;
    dlg.querySelectorAll('.pc-tabs button').forEach((b) => {
      b.classList.toggle('on', b.dataset.tab === tab);
      b.setAttribute('aria-selected', b.dataset.tab === tab);
    });
    body.innerHTML = page();
    body.scrollTop = y;
  }

  function normalise() {
    const r = SP.performers.resolve(state);
    state.stance = r.stance;
    state.move = r.move;
    state.type = r.type || '';
  }

  function choose(k, v) {
    if (k === 'sex' && v !== state.sex) {
      // whatever hasn't been picked by hand follows the new default look
      const look = SP.performers.resolve({ sex: v }).look;
      for (const key of ['hair', 'beard', 'top', 'topCol', 'bottom', 'botCol', 'shoes']) if (!touched.has(key)) state[key] = look[key] || '';
    }
    state[k] = v;
    touched.add(k);
    if (k === 'tie' && v && !['shirt', 'suit', 'waistcoat'].includes(state.top)) state.top = 'shirt';
    if (k === 'inst' || k === 'stance') normalise();
    if (k === 'inst') zoom = 1;
  }

  function randomise() {
    const F = SP.performers;
    const any = (list) => list[Math.floor(Math.random() * list.length)];
    const sex = any(['m', 'm', 'm', 'f', 'f', 'f', 'n']);
    const f = sex === 'f';
    state.sex = sex;
    state.build = any(['avg', 'avg', 'avg', 'slim', 'ath', 'big', 'old']);
    state.height = any(['s', 'm', 'm', 't']);
    state.skin = any(F.SKINS);
    state.hair = any(f ? ['long', 'long', 'wavy', 'bob', 'ponytail', 'bun', 'curly', 'afro', 'locs', 'crop'] : sex === 'n' ? ['curly', 'bob', 'crop', 'wavy', 'buzz', 'locs', 'short'] : ['short', 'short', 'crop', 'buzz', 'slick', 'curly', 'long', 'locs', 'afro', 'bald']);
    const dark = F.SKINS.indexOf(state.skin) >= 4;
    state.hairCol = state.build === 'old' ? any(['#9f9a92', '#dedbd5', '#6b4a2b']) : dark ? any(['#15110e', '#15110e', '#3b2a1c']) : any(['#15110e', '#3b2a1c', '#6b4a2b', '#7d3b1c', '#c59d5f', '#3b2a1c']);
    state.beard = sex === 'm' ? any(['', '', '', 'stubble', 'short', 'full']) : '';
    state.eyes = dark ? '#24160d' : any(EYES)[0];
    state.glasses = Math.random() < 0.18;
    state.earrings = Math.random() < (f ? 0.45 : 0.1);
    state.headphones = false;
    const look = any(OUTFITS.filter(([id]) => id !== 'highland' && id !== 'crew'))[2](f);
    Object.assign(state, look);
    const tone = any(F.CLOTH_COLS);
    if (state.top !== 'suit' && state.top !== 'jacket' && Math.random() < 0.6) state.topCol = tone;
    if (Math.random() < 0.12) state.hat = any(['cap', 'beanie']);
    if (!['none', 'vocal'].includes(state.inst)) normalise();
    else state.move = any(F.movesFor(state.inst, state.stance));
  }

  /* ------------------------------------------------------------ window */

  function build() {
    dlg = document.createElement('dialog');
    dlg.id = 'dlgPerformer';
    dlg.className = 'dlg dlg-perf';
    dlg.setAttribute('aria-labelledby', 'pcTitle');
    dlg.innerHTML = `
      <div class="pc-head"><h2 id="pcTitle">Create performer</h2><button type="button" class="icon-btn" data-pc="cancel" title="Close" aria-label="Close">×</button></div>
      <div class="pc-main">
        <div class="pc-stage">
          <div class="pc-canvas"><canvas></canvas></div>
          <button type="button" class="pc-random" data-pc="random">Randomise</button>
          <span class="pc-turn">Drag to turn</span>
        </div>
        <div class="pc-side">
          <div class="pc-tabs" role="tablist">${TABS.map(([id, name]) => `<button type="button" role="tab" data-tab="${id}">${esc(name)}</button>`).join('')}</div>
          <div class="pc-options"></div>
        </div>
      </div>
      <div class="pc-foot">
        <input type="text" id="pcName" maxlength="40" placeholder="Name (optional)" aria-label="Name shown on the plot" autocomplete="off"/>
        <button type="button" data-pc="cancel">Cancel</button>
        <button type="button" class="primary" data-pc="ok">Place on stage</button>
      </div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tab) {
        tab = b.dataset.tab;
        zoom = 1;
        render();
        redraw();
        return;
      }
      if (b.dataset.pc === 'cancel') return dlg.close();
      if (b.dataset.pc === 'ok') {
        state.who = dlg.querySelector('#pcName').value.trim();
        const out = { ...state };
        dlg.close();
        if (!editing) last = { ...out, who: '' };
        if (done) done(out);
        return;
      }
      if (b.dataset.pc === 'random') randomise();
      else if (b.dataset.k) choose(b.dataset.k, b.dataset.v);
      else if (b.dataset.toggle) choose(b.dataset.toggle, state[b.dataset.toggle] ? (b.dataset.v ? '' : false) : b.dataset.v || true);
      else if (b.dataset.outfit) {
        const o = OUTFITS.find((x) => x[0] === b.dataset.outfit)[2](state.sex === 'f');
        Object.assign(state, o);
        Object.keys(o).forEach((k) => touched.add(k));
      } else return;
      render(true);
      changed();
    });
    // keys pressed in here must not move things on the plot underneath
    dlg.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && e.target.id === 'pcName') {
        e.preventDefault();
        dlg.querySelector('[data-pc="ok"]').click();
      }
    });
    const canvas = dlg.querySelector('canvas');
    view = makeView(canvas);
    orbit(canvas);
    new ResizeObserver(redraw).observe(canvas.parentElement);
    canvas.addEventListener('webglcontextrestored', changed);
  }

  /*
   * open(start, {editing, onDone}): start is a performer's options (or nothing
   * for a new one); onDone gets the complete choice.
   */
  function open(start, opts = {}) {
    if (!dlg) build();
    editing = !!opts.editing;
    done = opts.onDone;
    state = full(start || last || {});
    touched.clear();
    if (editing) ['hair', 'beard', 'top', 'topCol', 'bottom', 'botCol', 'shoes'].forEach((k) => touched.add(k));
    tab = 'body';
    az = 0.4;
    el = 0.1;
    zoom = 1;
    stale = true;
    dlg.querySelector('#pcTitle').textContent = editing ? 'Edit performer' : 'Create performer';
    dlg.querySelector('[data-pc="ok"]').textContent = editing ? 'Save changes' : 'Place on stage';
    dlg.querySelector('#pcName').value = state.who || '';
    dlg.showModal();
    render();
    redraw();
  }

  SP.creator = { open, full };
})();
