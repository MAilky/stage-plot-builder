/*
 * "Create performer": a few quick choices with a live 3D preview of the same
 * model the stage draws. Who, a ready-made look, hair, clothes, what they play
 * and how they're placed. app.js puts the result on the stage.
 */
(function () {
  const SP = window.SP;
  const T = window.THREE;
  const PI = Math.PI;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const BUILDS = [['avg', 'Average'], ['slim', 'Slim'], ['big', 'Larger'], ['old', 'Older']];
  const STYLES = [['short', 'Short'], ['medium', 'Medium'], ['long', 'Long'], ['tied', 'Tied up'], ['curly', 'Curly'], ['locs', 'Locs'], ['bald', 'Bald']];
  const HAIR_COLS = [['#15110e', 'Black'], ['#3b2a1c', 'Dark brown'], ['#6b4a2b', 'Brown'], ['#7d3b1c', 'Red'], ['#c59d5f', 'Blonde'], ['#9f9a92', 'Grey']];
  const TOP_COLS = [['#17171a', 'Black'], ['#e9e6e0', 'White'], ['#7a1f2b', 'Red'], ['#2b4a7a', 'Blue'], ['#2f5d3a', 'Green'], ['#4b2b5c', 'Purple']];
  const PLAYS = [['none', 'Nothing'], ['vocal', 'Vocals'], ['electric', 'Electric guitar'], ['acoustic', 'Acoustic guitar'], ['bass', 'Bass'], ['keys', 'Keys'], ['sticks', 'Drums'], ['perc', 'Percussion'], ['dj', 'DJ']];
  const MORE = [['violin', 'Violin'], ['cello', 'Cello'], ['upright', 'Double bass'], ['trumpet', 'Trumpet'], ['trombone', 'Trombone'], ['sax', 'Saxophone'], ['accordion', 'Accordion'], ['mandolin', 'Mandolin'], ['banjo', 'Banjo'], ['reso', 'Resonator guitar'], ['pipes', 'Bagpipes'], ['hurdy', 'Hurdy-gurdy'], ['dulcimer', 'Dulcimer'], ['conductor', 'Conductor'], ['viola', 'Viola'], ['flute', 'Flute'], ['oboe', 'Oboe'], ['clarinet', 'Clarinet'], ['bassoon', 'Bassoon'], ['horn', 'French horn'], ['tuba', 'Tuba'], ['harp', 'Harp'], ['mallets', 'Percussionist'], ['pianist', 'Pianist'], ['choir', 'Choir singer']];

  // whole outfits; f says whether to use the cut for a woman
  const plain = { hat: '', tie: '', lanyard: '', shoeCol: '' };
  const OUTFITS = [
    ['casual', 'Casual', (f) => ({ ...plain, top: f ? 'blouse' : 'tee', topCol: f ? '#7a1f2b' : '#2b4a7a', bottom: 'jeans', botCol: '#2b4a7a', shoes: 'trainers' })],
    ['blacks', 'Stage black', (f) => ({ ...plain, top: f ? 'long' : 'tee', topCol: '#17171a', bottom: 'trousers', botCol: '#17171a', shoes: 'boots' })],
    ['smart', 'Smart', (f) => ({ ...plain, top: f ? 'blouse' : 'shirt', topCol: '#e9e6e0', bottom: 'trousers', botCol: '#22304a', shoes: 'smart' })],
    ['formal', 'Formal', (f) => ({ ...plain, top: f ? 'dresstop' : 'suit', topCol: '#17171a', bottom: f ? 'longskirt' : 'trousers', botCol: '#17171a', shoes: 'smart', tie: f ? '' : 'bow', tieCol: '#17171a', underCol: '#e9e6e0' })],
    ['rock', 'Rock', () => ({ ...plain, top: 'jacket', topCol: '#17171a', bottom: 'jeans', botCol: '#17171a', shoes: 'boots' })],
  ];
  // pipers come in a kilt unless other clothes are picked
  const HIGHLAND = () => ({ ...plain, top: 'jacket', topCol: '#17171a', bottom: 'kilt', botCol: '#2f5d3a', shoes: 'smart', hat: 'bonnet', hatCol: '#17171a' });
  const outfitOf = (c) =>
    OUTFITS.find((o) => {
      const w = o[2](c.sex === 'f');
      return w.top === c.top && w.bottom === c.bottom && w.shoes === c.shoes;
    });

  /* ------------------------------------------------------------- looks */

  // the hair model for one of the simple styles
  const hairFor = (style, sex, face) =>
    style === 'short' ? (face === 'af' || sex !== 'm' ? 'crop' : 'short')
    : style === 'medium' ? (sex === 'm' ? 'wavy' : 'bob')
    : style === 'tied' ? (face === 'af' ? 'bun' : 'ponytail')
    : style === 'curly' ? (face === 'af' ? 'afro' : 'curly')
    : style;
  const styleOf = (hair) => ({ short: 'short', crop: 'short', buzz: 'short', slick: 'short', bob: 'medium', wavy: 'medium', long: 'long', ponytail: 'tied', bun: 'tied', curly: 'curly', afro: 'curly', locs: 'locs', bald: 'bald' })[hair] || 'short';
  // how each look wears its hair until a style is picked
  const USUAL = {
    f: { fair: 'long', light: 'tied', golden: 'medium', tan: 'long', olive: 'long', brown: 'tied', dark: 'curly', deep: 'curly' },
    n: { fair: 'medium', light: 'curly', golden: 'short', tan: 'medium', olive: 'curly', brown: 'medium', dark: 'locs', deep: 'short' },
  };
  const usualHair = (sex, id, face) => hairFor((USUAL[sex] || {})[id] || 'short', sex, face);
  const lookOf = (c) => (SP.performers.LOOKS.find((l) => l[2].face === c.face && l[2].skin === c.skin) || [])[0] || '';

  // one complete choice: every key present, so nothing leaks through from the
  // library item the performer is filed under
  function full(o = {}) {
    const r = SP.performers.resolve(o);
    // a plain figure has no look of its own: keep an everyday one under it,
    // ready if it is changed back to a person
    const L = r.look.plain ? { ...SP.performers.LOOKS[1][2], hair: 'short', ...OUTFITS[0][2](false) } : r.look;
    return {
      inst: r.inst, stance: r.stance, move: r.move, sex: r.sex, build: r.build, height: o.height || 'm', type: r.type || '',
      face: L.face, skin: L.skin, hair: L.hair || 'short', hairCol: L.hairCol, beard: L.stubble ? 'stubble' : L.beard || '', stubble: false,
      glasses: !!L.glasses, earrings: !!L.earrings, headphones: !!L.headphones, hat: L.hat || '', hatCol: L.hatCol || '#18181b',
      top: L.top, topCol: L.topCol, bottom: L.bottom, botCol: L.botCol, shoes: L.shoes || 'trainers', shoeCol: L.shoeCol || '',
      underCol: L.underCol || '#e9e6e0', tie: L.tie === true ? 'tie' : L.tie || '', tieCol: L.tieCol || '#7a1420', lanyard: L.lanyard || '',
      eyes: L.eyes || '#4a2e1c', who: o.who || '', noRig: r.noRig, kbTop: o.kbTop,
    };
  }
  // where a brand new performer starts
  const fresh = () => full({ sex: 'm', inst: 'none', ...SP.performers.LOOKS[1][2], hair: 'short', ...OUTFITS[0][2](false) });

  let dlg = null, state = null, done = null, editing = false, last = null;
  let focus = 'body', more = false;
  // what has been chosen by hand, so changing something else leaves it alone
  let touched = new Set(), lastTouched = new Set();

  /* ------------------------------------------------------------ preview */

  let view = null; // {renderer, scene, studio, camera, floor, model}
  let az = 0.4, el = 0.1, zoom = 1, queued = 0, stale = true;

  function lit(scene, shadows) {
    scene.add(new T.HemisphereLight(0xffffff, 0x6a6460, 0.75));
    const sun = new T.DirectionalLight(0xffffff, 1.15);
    sun.position.set(-120, 220, 180);
    if (shadows) {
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
    }
    scene.add(sun);
    const rim = new T.DirectionalLight(0xdfe8ff, 0.9);
    rim.position.set(140, 120, -200);
    scene.add(rim);
    return scene;
  }

  function makeView(canvas) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    // the preview, and a second set for photographing the faces to pick from
    const scene = lit(new T.Scene(), true), studio = lit(new T.Scene(), false);
    scene.environment = studio.environment = SP.models.environment(renderer);
    // the little plinth they stand on
    const floor = new T.Mesh(new T.CylinderGeometry(1, 1.03, 1.2, 64), new T.MeshStandardMaterial({ color: 0x3a3b41, roughness: 0.75, metalness: 0.2 }));
    floor.position.y = -0.62;
    floor.receiveShadow = true;
    scene.add(floor);
    return { renderer, scene, studio, camera: new T.PerspectiveCamera(26, 1, 2, 4000), floor, model: null };
  }

  function figure(c) {
    const s = SP.performers.size(c);
    const g = new T.Group();
    SP.models.registry.person.build(g, { ...c }, s.w, s.h, s.d, '3d');
    g.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = !m.geometry.userData.noShadow;
        m.receiveShadow = true;
      }
    });
    g.updateMatrixWorld(true);
    return g;
  }
  const drop = (g) => g.traverse((o) => o.isMesh && o.geometry.dispose());

  function rebuild() {
    if (view.model) {
      view.scene.remove(view.model);
      drop(view.model);
    }
    view.model = figure(state);
    view.scene.add(view.model);
    stale = false;
  }

  function aimCamera(aim, dist, turn, lift) {
    const c = view.camera;
    c.position.set(aim.x + dist * Math.sin(turn) * Math.cos(lift), aim.y + dist * Math.sin(lift), aim.z + dist * Math.cos(turn) * Math.cos(lift));
    c.lookAt(aim);
  }
  const tanHalf = () => Math.tan((view.camera.fov * PI) / 360);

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
    const t = tanHalf();
    // choosing a face or hair moves the camera in on the head
    const head = focus === 'head' && model.userData.head;
    const aim = head ? head.clone().add(new T.Vector3(0, -1.5, 0)) : mid;
    const wide = Math.max(ext.x, ext.z);
    const dist = (head ? 10.5 / t / Math.min(1, camera.aspect) : Math.max(ext.y * 0.56, (wide * 0.56) / camera.aspect) / t + wide * 0.35) / zoom;
    aimCamera(aim, dist, az, el);
    renderer.render(view.scene, camera);
  }
  const redraw = () => {
    if (!queued) queued = requestAnimationFrame(draw);
  };
  const changed = () => {
    stale = true;
    redraw();
  };

  /* ---------------------------------------------------------- portraits */

  // the faces to choose from are pictures of the model itself, taken one at a
  // time so the window stays responsive
  const portraits = new Map();
  let waiting = 0;

  function photograph(sex, id) {
    const look = SP.performers.LOOKS.find((l) => l[0] === id)[2];
    const g = figure(full({ sex, inst: 'none', ...look, ...OUTFITS[1][2](sex === 'f'), hair: usualHair(sex, id, look.face) }));
    const { renderer, camera, studio } = view;
    const px = 176, ratio = renderer.getPixelRatio();
    renderer.setPixelRatio(1);
    renderer.setSize(px, px, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    const head = g.userData.head || new T.Vector3(0, 64, 0);
    aimCamera(head.clone().add(new T.Vector3(0, -0.5, 0)), 6.8 / tanHalf(), 0.2, 0.03);
    studio.add(g);
    renderer.render(studio, camera);
    const out = document.createElement('canvas');
    out.width = out.height = px;
    out.getContext('2d').drawImage(renderer.domElement, 0, 0);
    studio.remove(g);
    drop(g);
    // give the canvas back to the preview before the screen is next painted
    renderer.setPixelRatio(ratio);
    renderer.setSize(1, 1, false);
    draw();
    return out.toDataURL('image/png');
  }

  function takePortraits() {
    clearTimeout(waiting);
    if (!dlg || !dlg.open || !view || state.sex === 'x') return;
    const sex = state.sex;
    const next = SP.performers.LOOKS.find((l) => !portraits.has(sex + '|' + l[0]));
    if (!next) return;
    waiting = setTimeout(() => {
      if (!dlg.open) return;
      let url = '';
      try {
        url = photograph(sex, next[0]);
      } catch (e) {
        console.error(e);
      }
      portraits.set(sex + '|' + next[0], url);
      const img = state.sex === sex && dlg.querySelector(`[data-look="${next[0]}"] img`);
      if (img && url) img.src = url;
      takePortraits();
    }, 40);
  }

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
  const tile = (attrs, name, on) => `<button type="button" ${attrs} class="${on ? 'on' : ''}" aria-pressed="${!!on}">${esc(name)}</button>`;
  const tiles = (k, list, current = state[k]) => `<div class="pc-tiles">${list.map(([v, name]) => tile(`data-k="${k}" data-v="${v}"`, name, current === v)).join('')}</div>`;
  const swatches = (k, label, list) =>
    `<div class="pc-swatches">${list.map(([hex, name]) => {
      const on = (state[k] || '').toLowerCase() === hex;
      return `<button type="button" data-k="${k}" data-v="${hex}" class="${on ? 'on' : ''}" aria-pressed="${on}" title="${name}" aria-label="${label}: ${name}" style="--c:${hex}"></button>`;
    }).join('')}</div>`;

  function looks() {
    const mine = lookOf(state);
    return `<div class="pc-looks">${SP.performers.LOOKS.map(([id, name]) => {
      const src = portraits.get(state.sex + '|' + id);
      return `<button type="button" data-look="${id}" class="${mine === id ? 'on' : ''}" aria-pressed="${mine === id}" title="${name}" aria-label="Look: ${name}"><img alt="" ${src ? `src="${src}"` : ''}/></button>`;
    }).join('')}</div>`;
  }

  function page() {
    const F = SP.performers;
    const stances = F.STANCES.filter(([v]) => F.stancesFor(state.inst).includes(v));
    const extras = [['glasses', 'Glasses', !!state.glasses]];
    if (state.sex !== 'f') extras.unshift(['beard', 'Beard', !!state.beard]);
    const outfit = outfitOf(state);
    const showMore = more || MORE.some(([id]) => id === state.inst);
    // an older drummer with a kit still shows as Drums
    const playing = sec('Playing', tiles('inst', showMore ? PLAYS.concat(MORE) : PLAYS, state.inst === 'drums' ? 'sticks' : state.inst) + (showMore ? '' : '<button type="button" class="pc-more" data-pc="more">More Instruments</button>'));
    // a plain figure has nothing to choose but what it does
    if (state.sex === 'x')
      return (
        sec('Who', tiles('sex', F.SEXES)) +
        playing +
        sec('Position', tiles('stance', stances))
      );
    return (
      sec('Who', tiles('sex', F.SEXES) + tiles('build', BUILDS)) +
      sec('Look', looks()) +
      sec('Hair', tiles('style', STYLES, styleOf(state.hair)) + swatches('hairCol', 'Hair', HAIR_COLS) + `<div class="pc-tiles pc-extras">${extras.map(([k, name, on]) => tile(`data-toggle="${k}"`, name, on)).join('')}</div>`) +
      sec('Clothes', `<div class="pc-tiles">${OUTFITS.map(([id, name]) => tile(`data-outfit="${id}"`, name, outfit && outfit[0] === id)).join('')}</div>` + swatches('topCol', 'Top', TOP_COLS)) +
      playing +
      sec('Position', tiles('stance', stances))
    );
  }

  function render() {
    const body = dlg.querySelector('.pc-options');
    const y = body.scrollTop;
    body.innerHTML = page();
    body.scrollTop = y;
    takePortraits();
  }

  function normalise() {
    const r = SP.performers.resolve(state);
    state.stance = r.stance;
    state.move = r.move;
    state.type = r.type || '';
  }

  // put an outfit on, keeping a top colour that was picked by hand
  function wear(clothes) {
    const w = { ...clothes };
    if (touched.has('topCol')) delete w.topCol;
    Object.assign(state, w);
  }
  // clothes that weren't picked by hand suit whoever it is and what they play
  function dress() {
    if (!touched.has('outfit')) wear(state.inst === 'pipes' ? HIGHLAND() : OUTFITS[0][2](state.sex === 'f'));
  }

  function choose(k, v) {
    if (k === 'style') {
      state.hair = hairFor(v, state.sex, state.face);
      touched.add('style');
    } else if (k === 'sex') {
      if (v === state.sex) return;
      // the plain figure leaves the look alone, for coming back to
      if (v === 'x') {
        state.sex = v;
        return;
      }
      const style = styleOf(state.hair), outfit = outfitOf(state);
      state.sex = v;
      state.hair = touched.has('style') ? hairFor(style, v, state.face) : usualHair(v, lookOf(state), state.face);
      if (v === 'f') state.beard = '';
      // the same outfit, in the other cut
      if (touched.has('outfit') && outfit) wear(outfit[2](v === 'f'));
      dress();
    } else {
      // picking what is already on changes nothing
      if (k === 'inst' && (v === state.inst || (v === 'sticks' && state.inst === 'drums'))) return;
      state[k] = v;
      touched.add(k);
      if (k === 'inst') {
        // keys, drums and percussion players come without the instrument (Mike,
        // 27 Dec): the kit, board or drums are their own items on the plot
        state.noRig = v === 'keys' || v === 'perc';
        normalise();
        dress();
        zoom = 1;
      }
      if (k === 'stance') normalise();
    }
  }

  function pickLook(id) {
    const look = SP.performers.LOOKS.find((l) => l[0] === id)[2];
    const style = styleOf(state.hair);
    Object.assign(state, { face: look.face, skin: look.skin, eyes: look.eyes });
    if (!touched.has('hairCol')) state.hairCol = look.hairCol;
    state.hair = touched.has('style') ? hairFor(style, state.sex, look.face) : usualHair(state.sex, id, look.face);
  }

  // anyone at all; what they play and how they're placed stay as chosen
  function surprise() {
    const any = (list) => list[Math.floor(Math.random() * list.length)];
    const sex = any(['m', 'm', 'm', 'f', 'f', 'f', 'n']);
    const [, , look] = any(SP.performers.LOOKS);
    Object.assign(state, { sex, build: any(['avg', 'avg', 'avg', 'slim', 'big', 'old']), face: look.face, skin: look.skin, eyes: look.eyes });
    state.hairCol = state.build === 'old' ? '#9f9a92' : look.hairCol;
    // natural hair for the face it's on; any style can still be picked by hand
    const styles = look.face === 'af'
      ? sex === 'm' ? ['short', 'short', 'short', 'curly', 'locs', 'bald'] : ['short', 'curly', 'curly', 'tied', 'locs', 'locs']
      : sex === 'm' ? ['short', 'short', 'short', 'medium', 'curly', 'bald'] : ['short', 'medium', 'long', 'long', 'tied', 'curly'];
    state.hair = hairFor(any(styles), sex, look.face);
    state.beard = sex === 'm' && Math.random() < 0.35 ? 'short' : '';
    state.glasses = Math.random() < 0.18;
    touched.delete('topCol');
    const clothes = state.inst === 'pipes' ? HIGHLAND() : any(OUTFITS)[2](sex === 'f');
    if (clothes.top !== 'suit' && clothes.top !== 'jacket' && Math.random() < 0.6) clothes.topCol = any(TOP_COLS)[0];
    wear(clothes);
    ['style', 'outfit', 'hairCol'].forEach((k) => touched.add(k));
  }

  /* ------------------------------------------------------------- window */

  function build() {
    dlg = document.createElement('dialog');
    dlg.id = 'dlgPerformer';
    dlg.className = 'dlg dlg-perf';
    dlg.setAttribute('aria-labelledby', 'pcTitle');
    dlg.innerHTML = `
      <div class="pc-head"><h2 id="pcTitle">Create Performer</h2><button type="button" class="icon-btn" data-pc="cancel" title="Close" aria-label="Close">×</button></div>
      <div class="pc-main">
        <div class="pc-stage">
          <div class="pc-canvas"><canvas></canvas></div>
          <button type="button" class="pc-random" data-pc="random">Surprise Me</button>
          <span class="pc-turn">Drag to turn</span>
        </div>
        <div class="pc-options"></div>
      </div>
      <div class="pc-foot">
        <input type="text" id="pcName" maxlength="40" placeholder="Name (optional)" aria-label="Name shown on the plot" autocomplete="off"/>
        <button type="button" data-pc="cancel">Cancel</button>
        <button type="button" class="primary" data-pc="ok">Place on Stage</button>
      </div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.pc === 'cancel') return dlg.close();
      if (b.dataset.pc === 'ok') {
        state.who = dlg.querySelector('#pcName').value.trim();
        const out = { ...state };
        dlg.close();
        if (!editing) {
          last = { ...out, who: '' };
          lastTouched = new Set(touched);
        }
        if (done) done(out);
        return;
      }
      if (b.dataset.pc === 'more') {
        more = true;
        return render();
      }
      // faces and hair are looked at close up, everything else full length
      const near = !!b.dataset.look || !!b.dataset.toggle || b.dataset.k === 'style' || b.dataset.k === 'hairCol';
      if (b.dataset.pc !== 'random') {
        if (near !== (focus === 'head')) zoom = 1;
        focus = near ? 'head' : 'body';
      }
      if (b.dataset.pc === 'random') surprise();
      else if (b.dataset.look) pickLook(b.dataset.look);
      else if (b.dataset.k) choose(b.dataset.k, b.dataset.v);
      else if (b.dataset.toggle === 'beard') state.beard = state.beard ? '' : 'short';
      else if (b.dataset.toggle === 'glasses') state.glasses = !state.glasses;
      else if (b.dataset.outfit) {
        touched.delete('topCol');
        touched.add('outfit');
        wear(OUTFITS.find((x) => x[0] === b.dataset.outfit)[2](state.sex === 'f'));
      } else return;
      render();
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
    // the figures are built from data that loads the first time it's needed
    if (!SP.peopleData) return void SP.models.loadPeople().then(() => open(start, opts), () => {});
    if (!dlg) build();
    editing = !!opts.editing;
    done = opts.onDone;
    state = start ? full(start) : last ? { ...last } : fresh();
    // someone already made keeps their hair and clothes unless changed here
    touched = new Set(start && state.sex !== 'x' ? ['style', 'outfit', 'topCol'] : lastTouched);
    focus = 'body';
    more = false;
    az = 0.4;
    el = 0.1;
    zoom = 1;
    stale = true;
    dlg.querySelector('#pcTitle').textContent = editing ? 'Edit Performer' : 'Create Performer';
    dlg.querySelector('[data-pc="ok"]').textContent = editing ? 'Save Changes' : 'Place on Stage';
    dlg.querySelector('#pcName').value = state.who || '';
    dlg.showModal();
    render();
    dlg.querySelector('.pc-options').scrollTop = 0;
    redraw();
  }

  SP.creator = { open, full };
})();
