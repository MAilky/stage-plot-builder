/*
 * Stage Plot Builder: editor.
 *
 * World units are INCHES. The stage runs from (0,0) at upstage-left to
 * (stage.w, stage.d) at downstage-right, so the audience is at the bottom.
 * Each item is stored by its centre (x, y), real size (w, d, h) and rotation.
 * The 2D view is just one renderer of this model; a 3D view can read the same
 * items (h and elev are already stored for it).
 */
(function () {
  const SP = window.SP;
  const $ = (id) => document.getElementById(id);
  const IN_PER_M = 39.3701;
  const STORE_KEY = 'spb.current.v1';
  const ICON_KEY = 'spb.customIcons.v1';
  const svg = $('canvas');
  const wrap = $('canvasWrap');
  const { esc, f } = SP.artUtil;

  /* ---------------------------------------------------------------- state */

  const today = () => new Date().toISOString().slice(0, 10);
  function defaultState() {
    return {
      v: 1,
      title: '',
      stage: { w: 32 * 12, d: 20 * 12, shape: 'rect', height: 36 },
      settings: { units: 'ft', grid: true, snap: true, snapStep: 6, rotStep: 15, showLabels: true, labelSize: 6, showChannels: true, showDims: true },
      items: [],
      channels: [],
      mixes: [],
      info: { band: '', contact: '', phone: '', email: '', date: today(), notes: '', logo: null },
      bg: null,
      custom: {},
      nextId: 1,
    };
  }

  let state = defaultState();
  let sel = new Set();
  let view = { x: 0, y: 0, s: 1, fit: 1 };
  let undoStack = [];
  let redoStack = [];
  let tab = 'gear'; // section shown in the side drawer
  let clipboard = null;
  let customLib = loadCustomLib();

  const BUILTIN = {
    text: { id: 'text', name: 'Text', cat: '', art: 'text', w: 60, d: 12, h: 0, free: true, noLabel: true },
    area: { id: 'area', name: 'Area', cat: '', art: 'area', w: 96, d: 72, h: 0, free: true, noLabel: true },
  };

  function getDef(ref) {
    return SP.libraryById[ref] || customLib[ref] || state.custom[ref] || BUILTIN[ref] || BUILTIN.area;
  }
  const getItem = (id) => state.items.find((i) => i.id === id);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = (p) => p + (state.nextId++).toString(36);

  /* --------------------------------------------------------------- units */

  function toDisp(inches) {
    return state.settings.units === 'm' ? inches / IN_PER_M : inches / 12;
  }
  function fromDisp(v) {
    return state.settings.units === 'm' ? v * IN_PER_M : v * 12;
  }
  function fmtNum(inches) {
    const v = toDisp(inches);
    return state.settings.units === 'm' ? (Math.round(v * 100) / 100).toString() : (Math.round(v * 100) / 100).toString();
  }
  const unitTag = () => (state.settings.units === 'm' ? 'm' : 'ft');
  function fmtLen(inches) {
    if (state.settings.units === 'm') return (Math.round((inches / IN_PER_M) * 100) / 100).toFixed(2) + ' m';
    const total = Math.round(inches);
    const ftp = Math.floor(total / 12), inp = total % 12;
    return inp ? `${ftp}' ${inp}"` : `${ftp}'`;
  }

  /* ------------------------------------------------------------- history */

  let saveTimer = null;
  function commit(opts = {}) {
    undoStack.push(lastSnapshot);
    if (undoStack.length > 150) undoStack.shift();
    redoStack = [];
    lastSnapshot = JSON.stringify(state);
    scheduleSave();
    if (!opts.quiet) renderAll();
    updateUndoButtons();
  }
  let lastSnapshot = JSON.stringify(state);
  function undo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(state));
    state = JSON.parse(undoStack.pop());
    lastSnapshot = JSON.stringify(state);
    sel = new Set([...sel].filter((id) => getItem(id)));
    scheduleSave();
    renderAll();
    updateUndoButtons();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(state));
    state = JSON.parse(redoStack.pop());
    lastSnapshot = JSON.stringify(state);
    sel = new Set([...sel].filter((id) => getItem(id)));
    scheduleSave();
    renderAll();
    updateUndoButtons();
  }
  function updateUndoButtons() {
    $('btnUndo').disabled = !undoStack.length;
    $('btnRedo').disabled = !redoStack.length;
  }
  function scheduleSave() {
    if (SP.view3d) SP.view3d.changed();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
        $('saveState').textContent = 'Saved in this browser';
      } catch (e) {
        $('saveState').textContent = 'Browser storage full: use Save';
      }
    }, 300);
  }

  /* --------------------------------------------------------- custom icons */

  function loadCustomLib() {
    try {
      const arr = JSON.parse(localStorage.getItem(ICON_KEY) || '[]');
      return Object.fromEntries(arr.map((d) => [d.id, d]));
    } catch (e) {
      return {};
    }
  }
  function saveCustomLib() {
    try {
      localStorage.setItem(ICON_KEY, JSON.stringify(Object.values(customLib)));
    } catch (e) {
      toast('Could not store the icon in this browser (storage full). It is still saved inside this plot.');
    }
  }

  /* ---------------------------------------------------------------- items */

  // Items whose drawing already explains itself, or that sit under other gear
  const NO_LABEL_ART = new Set(['riser', 'number', 'arrow', 'truss', 'trusscorner', 'power', 'powerstrip', 'di', 'stagebox', 'mic', 'micstraight', 'pedalboard', 'cable', 'cableramp', 'drummat', 'rug', 'exit', 'extinguisher', 'firstaid', 'wedge', 'iem']);

  function makeItem(ref, x, y, over = {}) {
    const def = getDef(ref);
    if (def.custom && !state.custom[ref]) state.custom[ref] = def;
    const it = {
      id: uid('i'),
      ref,
      label: def.name,
      showLabel: !(def.noLabel || def.stage || NO_LABEL_ART.has(def.art)),
      x,
      y,
      w: def.w,
      d: def.d,
      h: def.h || 0,
      elev: 0,
      rot: 0,
      flip: false,
      lock: false,
      aspect: !def.free,
      o: clone(def.o || {}),
    };
    if (ref === 'text') it.o = { text: 'Text' };
    if (ref === 'area') it.o = { text: 'Area' };
    Object.assign(it, over);
    state.items.push(it);
    (def.inputs || []).forEach(([name, mic, stand]) =>
      state.channels.push({ id: uid('c'), itemId: it.id, name, mic: mic || '', stand: stand || '', notes: '' })
    );
    if (def.mon) state.mixes.push({ id: uid('m'), itemId: it.id, name: `${it.label}`, notes: '' });
    return it;
  }

  function removeItems(ids) {
    const set = new Set(ids);
    state.items = state.items.filter((i) => !set.has(i.id));
    state.channels = state.channels.filter((c) => !set.has(c.itemId));
    state.mixes = state.mixes.filter((m) => !set.has(m.itemId));
    ids.forEach((id) => sel.delete(id));
  }

  function duplicateItems(ids, dx = 24, dy = 24) {
    const out = [];
    const newGroup = {};
    ids.forEach((id) => {
      const src = getItem(id);
      if (!src) return;
      const copy = clone(src);
      copy.id = uid('i');
      if (copy.group) copy.group = newGroup[copy.group] || (newGroup[copy.group] = uid('g'));
      copy.x += dx;
      copy.y += dy;
      copy.lock = false;
      state.items.push(copy);
      state.channels.filter((c) => c.itemId === id).forEach((c) => state.channels.push({ ...clone(c), id: uid('c'), itemId: copy.id }));
      state.mixes.filter((m) => m.itemId === id).forEach((m) => state.mixes.push({ ...clone(m), id: uid('m'), itemId: copy.id }));
      out.push(copy.id);
    });
    return out;
  }

  function aabb(it) {
    const t = (it.rot * Math.PI) / 180;
    const c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t));
    const hw = (it.w / 2) * c + (it.d / 2) * s;
    const hd = (it.w / 2) * s + (it.d / 2) * c;
    return { x1: it.x - hw, y1: it.y - hd, x2: it.x + hw, y2: it.y + hd };
  }

  // Groups: items that share a `group` id are picked, moved and rotated together.
  function withGroups(ids) {
    const out = new Set(ids);
    const groups = new Set(state.items.filter((i) => out.has(i.id) && i.group).map((i) => i.group));
    if (groups.size) state.items.forEach((i) => i.group && groups.has(i.group) && out.add(i.id));
    return out;
  }
  function selBounds(items) {
    const bs = items.map(aabb);
    return { x1: Math.min(...bs.map((b) => b.x1)), y1: Math.min(...bs.map((b) => b.y1)), x2: Math.max(...bs.map((b) => b.x2)), y2: Math.max(...bs.map((b) => b.y2)) };
  }
  // the one group the selection is exactly made of, if any
  function selGroup(items) {
    const g = items.length > 1 && items[0].group;
    return g && items.every((i) => i.group === g) && state.items.filter((i) => i.group === g).length === items.length ? g : null;
  }
  // turn items about a point by `delta` degrees clockwise, starting from saved positions
  function rotateAbout(origs, delta, cx, cy) {
    const a = (delta * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
    origs.forEach((o) => {
      const dx = o.x - cx, dy = o.y - cy;
      o.it.x = cx + dx * c - dy * sn;
      o.it.y = cy + dx * sn + dy * c;
      o.it.rot = (((o.rot + delta) % 360) + 360) % 360;
    });
  }
  function rotateSelection(items, delta) {
    const unlocked = items.filter((i) => !i.lock);
    if (unlocked.length < 2) return unlocked.forEach((i) => (i.rot = (((i.rot + delta) % 360) + 360) % 360));
    const b = selBounds(unlocked);
    rotateAbout(unlocked.map((i) => ({ it: i, x: i.x, y: i.y, rot: i.rot })), delta, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2);
  }

  function worldBounds(pad = 36) {
    const st = state.stage;
    let b = { x1: 0, y1: 0, x2: st.w, y2: st.d + 30 };
    state.items.forEach((it) => {
      const a = aabb(it);
      b.x1 = Math.min(b.x1, a.x1);
      b.y1 = Math.min(b.y1, a.y1);
      b.x2 = Math.max(b.x2, a.x2);
      b.y2 = Math.max(b.y2, a.y2 + (it.showLabel ? state.settings.labelSize * 2.5 : 0));
    });
    if (state.settings.showDims) {
      b.y1 = Math.min(b.y1, -28);
      b.x2 = Math.max(b.x2, st.w + 28);
    }
    return { x1: b.x1 - pad, y1: b.y1 - pad, x2: b.x2 + pad, y2: b.y2 + pad };
  }

  /* ------------------------------------------------------------- drawing */

  const artCache = new Map();
  function itemArt(it) {
    const def = getDef(it.ref);
    // real-product gear: a top-down picture of its 3D model (js/models.js)
    if (def.model && SP.models && state.settings.planStyle !== 'outline') {
      const url = SP.models.planImage(def, it);
      if (url) return `<image href="${url}" x="0" y="0" width="${f(it.w)}" height="${f(it.d)}" preserveAspectRatio="none"/>`;
    }
    if (def.img) {
      return `<image href="${esc(def.img)}" x="0" y="0" width="${f(it.w)}" height="${f(it.d)}" preserveAspectRatio="none"/>`;
    }
    const key = it.ref + '|' + f(it.w) + '|' + f(it.d) + '|' + JSON.stringify(it.o);
    let s = artCache.get(key);
    if (!s) {
      s = SP.drawArt(def.art, it.w, it.d, it.o);
      if (artCache.size > 800) artCache.clear();
      artCache.set(key, s);
    }
    return s;
  }

  function itemMarkup(it) {
    const inner = `<g transform="translate(${f(-it.w / 2)} ${f(-it.d / 2)})">${itemArt(it)}</g>`;
    const flip = it.flip ? ' scale(-1 1)' : '';
    return `<g transform="translate(${f(it.x)} ${f(it.y)}) rotate(${f(it.rot)})${flip}">${inner}</g>`;
  }

  function channelNumbers(itemId) {
    const nums = [];
    state.channels.forEach((c, i) => c.itemId === itemId && nums.push(i + 1));
    if (!nums.length) return '';
    // compress runs: 1,2,3,5 -> 1-3, 5
    const parts = [];
    let a = nums[0], b = nums[0];
    for (let i = 1; i <= nums.length; i++) {
      if (nums[i] === b + 1) b = nums[i];
      else {
        parts.push(a === b ? `${a}` : `${a}–${b}`);
        a = b = nums[i];
      }
    }
    return parts.join(', ');
  }
  function mixNumber(itemId) {
    const i = state.mixes.findIndex((m) => m.itemId === itemId);
    return i >= 0 ? i + 1 : 0;
  }

  // Labels and badges, drawn upright under/next to each item.
  function annotationMarkup(it) {
    const s = state.settings;
    const a = aabb(it);
    const size = s.labelSize;
    let out = '';
    if (s.showLabels && it.showLabel && it.label) {
      const lw = it.label.length * size * 0.56 + size * 0.4;
      out += `<rect x="${f(it.x - lw / 2)}" y="${f(a.y2 + size * 0.2)}" width="${f(lw)}" height="${f(size * 1.3)}" rx="${f(size * 0.3)}" fill="#fff" fill-opacity="0.85"/>`;
      out += SP.artUtil.text(it.x, a.y2 + size * 0.85, it.label, size);
    }
    if (s.showChannels) {
      const ch = channelNumbers(it.id);
      if (ch) {
        const bs = size * 0.85;
        const w = Math.max(bs * 1.6, ch.length * bs * 0.62 + bs * 0.8);
        // badge sits just left of the item, level with its centre, clear of the label
        const bx = a.x1 - w - bs * 0.3, by = it.y;
        out += `<rect x="${f(bx)}" y="${f(by - bs * 0.7)}" width="${f(w)}" height="${f(bs * 1.4)}" rx="${f(bs * 0.7)}" fill="#111"/>`;
        out += `<text x="${f(bx + w / 2)}" y="${f(by)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(bs)}" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#fff">${esc(ch)}</text>`;
      }
      const m = mixNumber(it.id);
      if (m) {
        const bs = size * 0.85;
        out += `<circle cx="${f(a.x2)}" cy="${f(a.y1)}" r="${f(bs * 0.9)}" fill="#fff" stroke="#111" stroke-width="${f(bs * 0.12)}"/>`;
        out += `<text x="${f(a.x2)}" y="${f(a.y1)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(bs * 0.9)}" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#111">M${m}</text>`;
      }
    }
    return out;
  }

  function stagePath() {
    const { w, d, shape } = state.stage;
    if (shape === 'rounded') {
      const r = Math.min(w, d) * 0.08;
      return `<rect x="0" y="0" width="${f(w)}" height="${f(d)}" rx="${f(r)}"`;
    }
    if (shape === 'ellipse') return `<ellipse cx="${f(w / 2)}" cy="${f(d / 2)}" rx="${f(w / 2)}" ry="${f(d / 2)}"`;
    if (shape === 'curvedfront') return `<path d="M 0 0 L ${f(w)} 0 L ${f(w)} ${f(d * 0.8)} Q ${f(w / 2)} ${f(d * 1.2)} 0 ${f(d * 0.8)} Z"`;
    if (shape === 'trapezoid') return `<path d="M ${f(w * 0.12)} 0 L ${f(w * 0.88)} 0 L ${f(w)} ${f(d)} L 0 ${f(d)} Z"`;
    return `<rect x="0" y="0" width="${f(w)}" height="${f(d)}"`;
  }

  /*
   * The whole plot as SVG in world units. `hair` is the width, in world units,
   * of the thinnest line (1 px on screen, about 0.1 mm on paper).
   */
  function sceneMarkup(opts) {
    const hair = opts.hair;
    const st = state.stage;
    const s = state.settings;
    let out = '';
    if (state.bg && state.bg.img) {
      const bg = state.bg;
      out += `<image href="${bg.img}" x="${f(bg.x)}" y="${f(bg.y)}" width="${f(bg.w)}" height="${f(bg.h)}" opacity="${bg.opacity}" preserveAspectRatio="none"/>`;
    }
    out += `<defs><clipPath id="${opts.idp}stageClip">${stagePath()}/></clipPath></defs>`;
    out += `${stagePath()} fill="#fff" stroke="none"/>`;
    if (opts.grid) {
      let g = '';
      for (let x = 12; x < st.w; x += 12) g += `<line x1="${x}" y1="0" x2="${x}" y2="${f(st.d * 1.2)}" stroke="${x % 60 === 0 ? '#c4c4c4' : '#e6e6e6'}" stroke-width="${f(hair)}"/>`;
      for (let y = 12; y < st.d * 1.2; y += 12) g += `<line x1="0" y1="${f(st.d - y)}" x2="${f(st.w)}" y2="${f(st.d - y)}" stroke="${y % 60 === 0 ? '#c4c4c4' : '#e6e6e6'}" stroke-width="${f(hair)}"/>`;
      out += `<g clip-path="url(#${opts.idp}stageClip)">${g}</g>`;
    }
    out += `${stagePath()} fill="none" stroke="#111" stroke-width="${f(hair * 3)}"/>`;
    // front of stage
    const fsz = Math.max(s.labelSize, Math.min(st.w / 40, 14));
    out += `<text x="${f(st.w / 2)}" y="${f(st.d + fsz * 1.6)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(fsz)}" font-weight="bold" letter-spacing="${f(fsz * 0.15)}" text-anchor="middle" dominant-baseline="central" fill="#111">FRONT OF STAGE · AUDIENCE</text>`;
    if (s.showDims) {
      const y = -14, x = st.w + 14, tk = 4;
      const dl = (x1, y1, x2, y2) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#555" stroke-width="${f(hair)}"/>`;
      out += dl(0, y, st.w, y) + dl(0, y - tk, 0, y + tk) + dl(st.w, y - tk, st.w, y + tk);
      out += `<rect x="${f(st.w / 2 - 30)}" y="${f(y - 6)}" width="60" height="12" fill="#fff"/>`;
      out += `<text x="${f(st.w / 2)}" y="${f(y)}" font-family="Helvetica, Arial, sans-serif" font-size="8" text-anchor="middle" dominant-baseline="central" fill="#333">${esc(fmtLen(st.w))}</text>`;
      out += dl(x, 0, x, st.d) + dl(x - tk, 0, x + tk, 0) + dl(x - tk, st.d, x + tk, st.d);
      out += `<g transform="translate(${f(x)} ${f(st.d / 2)}) rotate(90)"><rect x="-30" y="-6" width="60" height="12" fill="#fff"/><text x="0" y="0" font-family="Helvetica, Arial, sans-serif" font-size="8" text-anchor="middle" dominant-baseline="central" fill="#333">${esc(fmtLen(st.d))}</text></g>`;
    }
    state.items.forEach((it) => {
      out += opts.interactive
        ? `<g class="item${it.lock ? ' locked' : ''}" data-id="${it.id}">${itemMarkup(it)}</g>`
        : itemMarkup(it);
    });
    state.items.forEach((it) => (out += annotationMarkup(it)));
    return out;
  }

  function renderCanvas() {
    const W = wrap.clientWidth, H = wrap.clientHeight;
    svg.setAttribute('viewBox', `${f(view.x)} ${f(view.y)} ${f(W / view.s)} ${f(H / view.s)}`);
    const hair = 1 / view.s;
    svg.innerHTML =
      `<rect x="${f(view.x - 10000)}" y="${f(view.y - 10000)}" width="40000" height="40000" fill="#e9dfd0"/>` +
      `<g id="scene">${sceneMarkup({ hair, grid: state.settings.grid, interactive: true, idp: 'c' })}</g>` +
      `<g id="overlay">${overlayMarkup()}</g>`;
    $('zoomLabel').textContent = Math.round((view.s / view.fit) * 100) + '%';
  }

  function renderOverlay() {
    const g = svg.querySelector('#overlay');
    if (g) g.innerHTML = overlayMarkup();
    updateHud();
  }

  function overlayMarkup() {
    const px = 1 / view.s;
    let out = '';
    const items = [...sel].map(getItem).filter(Boolean);
    items.forEach((it) => {
      out += `<g transform="translate(${f(it.x)} ${f(it.y)}) rotate(${f(it.rot)})"><rect class="sel-box" x="${f(-it.w / 2 - 2 * px)}" y="${f(-it.d / 2 - 2 * px)}" width="${f(it.w + 4 * px)}" height="${f(it.d + 4 * px)}" stroke-width="${f(1.5 * px)}"/></g>`;
    });
    if (items.length === 1 && !items[0].lock) {
      const it = items[0];
      const hs = 9 * px;
      const hw = it.w / 2, hd = it.d / 2;
      const hnd = (name, x, y, cls = '') =>
        `<rect class="handle ${cls}" data-h="${name}" x="${f(x - hs / 2)}" y="${f(y - hs / 2)}" width="${f(hs)}" height="${f(hs)}" stroke-width="${f(1.5 * px)}"/>`;
      let h = '';
      h += `<line x1="0" y1="${f(-hd)}" x2="0" y2="${f(-hd - 22 * px)}" stroke="#d4743c" stroke-width="${f(1.5 * px)}"/>`;
      h += `<circle class="handle rot" data-h="rot" cx="0" cy="${f(-hd - 22 * px)}" r="${f(6 * px)}" stroke-width="${f(1.5 * px)}"/>`;
      [['nw', -hw, -hd], ['ne', hw, -hd], ['se', hw, hd], ['sw', -hw, hd]].forEach(([n, x, y]) => (h += hnd(n, x, y)));
      if (!it.aspect) [['n', 0, -hd], ['e', hw, 0], ['s', 0, hd], ['w', -hw, 0]].forEach(([n, x, y]) => (h += hnd(n, x, y)));
      // front marker: small triangle on the front edge so you can see which way it faces
      h += `<path d="M ${f(-5 * px)} ${f(hd + 4 * px)} L ${f(5 * px)} ${f(hd + 4 * px)} L 0 ${f(hd + 11 * px)} Z" fill="#d4743c" pointer-events="none"/>`;
      out += `<g transform="translate(${f(it.x)} ${f(it.y)}) rotate(${f(it.rot)})">${h}</g>`;
    }
    const movable = items.filter((i) => !i.lock);
    if (items.length > 1 && movable.length > 1) {
      const b = drag && drag.mode === 'grotate' ? null : selBounds(movable);
      if (b) {
        const cx = (b.x1 + b.x2) / 2;
        const grouped = selGroup(items);
        out += `<rect class="sel-box group-box${grouped ? ' grouped' : ''}" x="${f(b.x1 - 6 * px)}" y="${f(b.y1 - 6 * px)}" width="${f(b.x2 - b.x1 + 12 * px)}" height="${f(b.y2 - b.y1 + 12 * px)}" stroke-width="${f(1.5 * px)}"/>`;
        out += `<line x1="${f(cx)}" y1="${f(b.y1 - 6 * px)}" x2="${f(cx)}" y2="${f(b.y1 - 30 * px)}" stroke="#d4743c" stroke-width="${f(1.5 * px)}"/>`;
        out += `<circle class="handle rot" data-h="grot" cx="${f(cx)}" cy="${f(b.y1 - 30 * px)}" r="${f(7 * px)}" stroke-width="${f(1.5 * px)}"><title>Drag to rotate the selection</title></circle>`;
      }
    }
    if (drag && drag.mode === 'marquee' && drag.cur) {
      const x = Math.min(drag.start.x, drag.cur.x), y = Math.min(drag.start.y, drag.cur.y);
      out += `<rect class="marquee" x="${f(x)}" y="${f(y)}" width="${f(Math.abs(drag.cur.x - drag.start.x))}" height="${f(Math.abs(drag.cur.y - drag.start.y))}" stroke-width="${f(px)}"/>`;
    }
    return out;
  }

  function updateHud(pt) {
    const items = [...sel].map(getItem).filter(Boolean);
    let t = '';
    if (items.length === 1) {
      const it = items[0];
      t = `${esc(it.label || getDef(it.ref).name)} · ${fmtLen(it.w)} × ${fmtLen(it.d)} · ${clockLabel(it.rot)}`;
    } else if (items.length > 1) t = selGroup(items) ? `Group of ${items.length}` : `${items.length} items selected`;
    if (pt || lastPt) {
      const p = pt || lastPt;
      t += (t ? ' · ' : '') + `${fmtLen(Math.max(0, p.x))} from left, ${fmtLen(Math.max(0, state.stage.d - p.y))} from front`;
    }
    $('hud').innerHTML = t || 'Stage ' + fmtLen(state.stage.w) + ' × ' + fmtLen(state.stage.d);
  }
  let lastPt = null;

  function clockLabel(rot) {
    // rotation in degrees, clockwise; 0° = front faces the audience
    return `rotated ${Math.round(rot * 10) / 10}°`;
  }

  /* -------------------------------------------------------------- view */

  function fitView() {
    const W = wrap.clientWidth || 800, H = wrap.clientHeight || 600;
    const b = worldBounds(30);
    const bw = b.x2 - b.x1, bh = b.y2 - b.y1;
    view.s = Math.min(W / bw, H / bh);
    view.fit = view.s;
    view.x = b.x1 - (W / view.s - bw) / 2;
    view.y = b.y1 - (H / view.s - bh) / 2;
    renderCanvas();
  }
  function zoomAt(factor, cx, cy) {
    const W = wrap.clientWidth, H = wrap.clientHeight;
    if (cx === undefined) {
      cx = view.x + W / view.s / 2;
      cy = view.y + H / view.s / 2;
    }
    const ns = Math.max(view.fit * 0.1, Math.min(view.fit * 20, view.s * factor));
    view.x = cx - (cx - view.x) * (view.s / ns);
    view.y = cy - (cy - view.y) * (view.s / ns);
    view.s = ns;
    renderCanvas();
  }

  function toWorld(e) {
    const r = svg.getBoundingClientRect();
    return { x: view.x + (e.clientX - r.left) / view.s, y: view.y + (e.clientY - r.top) / view.s };
  }

  /* -------------------------------------------------------- interaction */

  let drag = null;
  let spaceDown = false;
  const snapV = (v, e) => (state.settings.snap && !(e && e.altKey) ? Math.round(v / state.settings.snapStep) * state.settings.snapStep : v);

  svg.addEventListener('pointerdown', (e) => {
    const p = toWorld(e);
    svg.setPointerCapture(e.pointerId);
    // right-click (two-finger click on a Mac trackpad), middle button or Space + drag moves the view
    if (e.button === 2 || e.button === 1 || spaceDown) {
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      svg.classList.add('panning');
      e.preventDefault();
      return;
    }
    const h = e.target.closest('[data-h]');
    if (h && h.dataset.h === 'grot' && sel.size > 1) {
      const items = [...sel].map(getItem).filter((i) => i && !i.lock);
      const b = selBounds(items);
      const cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2;
      drag = { mode: 'grotate', cx, cy, a0: Math.atan2(p.y - cy, p.x - cx), origs: items.map((i) => ({ it: i, x: i.x, y: i.y, rot: i.rot })), moved: false };
      return;
    }
    if (h && sel.size === 1) {
      const it = getItem([...sel][0]);
      drag = { mode: h.dataset.h === 'rot' ? 'rotate' : 'resize', handle: h.dataset.h, it, orig: clone(it), start: p, moved: false };
      return;
    }
    const g = e.target.closest('.item');
    if (g) {
      const id = g.dataset.id;
      const members = withGroups([id]);
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        if (sel.has(id)) members.forEach((m) => sel.delete(m));
        else members.forEach((m) => sel.add(m));
      } else if (!sel.has(id)) sel = members;
      const movers = [...sel].map(getItem).filter((i) => i && !i.lock);
      drag = { mode: 'move', start: p, primary: getItem(id), origs: movers.map((i) => ({ it: i, x: i.x, y: i.y })), moved: false };
      renderOverlay();
      renderPanel();
      return;
    }
    if (!(e.shiftKey || e.ctrlKey || e.metaKey)) sel.clear();
    drag = { mode: 'marquee', start: p, cur: null, base: new Set(sel) };
    renderOverlay();
    renderPanel();
  });

  svg.addEventListener('pointermove', (e) => {
    const p = toWorld(e);
    lastPt = p;
    if (!drag) {
      updateHud(p);
      return;
    }
    if (drag.mode === 'pan') {
      view.x = drag.vx - (e.clientX - drag.sx) / view.s;
      view.y = drag.vy - (e.clientY - drag.sy) / view.s;
      renderCanvas();
      return;
    }
    if (drag.mode === 'move') {
      let dx = p.x - drag.start.x, dy = p.y - drag.start.y;
      if (!drag.moved && Math.hypot(dx, dy) * view.s < 3) return;
      drag.moved = true;
      const pri = drag.origs.find((o) => o.it === drag.primary) || drag.origs[0];
      if (pri) {
        dx = snapV(pri.x + dx, e) - pri.x;
        dy = snapV(pri.y + dy, e) - pri.y;
      }
      drag.origs.forEach((o) => {
        o.it.x = o.x + dx;
        o.it.y = o.y + dy;
      });
      renderScene();
      return;
    }
    if (drag.mode === 'resize') {
      doResize(drag, p, e);
      drag.moved = true;
      renderScene();
      return;
    }
    if (drag.mode === 'rotate') {
      const it = drag.it;
      let deg = (Math.atan2(p.x - it.x, -(p.y - it.y)) * 180) / Math.PI;
      const step = e.shiftKey ? 1 : state.settings.rotStep;
      deg = Math.round(deg / step) * step;
      it.rot = ((deg % 360) + 360) % 360;
      drag.moved = true;
      renderScene();
      return;
    }
    if (drag.mode === 'grotate') {
      let delta = ((Math.atan2(p.y - drag.cy, p.x - drag.cx) - drag.a0) * 180) / Math.PI;
      const step = e.shiftKey ? 1 : state.settings.rotStep;
      delta = Math.round(delta / step) * step;
      rotateAbout(drag.origs, delta, drag.cx, drag.cy);
      drag.delta = delta;
      drag.moved = true;
      renderScene();
      renderOverlay();
      $('hud').textContent = `Turning ${drag.origs.length} items ${Math.round(((delta % 360) + 360) % 360)}°`;
      return;
    }
    if (drag.mode === 'marquee') {
      drag.cur = p;
      const x1 = Math.min(drag.start.x, p.x), x2 = Math.max(drag.start.x, p.x);
      const y1 = Math.min(drag.start.y, p.y), y2 = Math.max(drag.start.y, p.y);
      sel = new Set(drag.base);
      state.items.forEach((it) => {
        if (it.x >= x1 && it.x <= x2 && it.y >= y1 && it.y <= y2) sel.add(it.id);
      });
      sel = withGroups(sel);
      renderOverlay();
    }
  });

  function endDrag() {
    if (!drag) return;
    const d = drag;
    drag = null;
    svg.classList.remove('panning');
    if ((d.mode === 'move' || d.mode === 'resize' || d.mode === 'rotate' || d.mode === 'grotate') && d.moved) commit();
    else {
      renderOverlay();
      if (d.mode === 'marquee') renderPanel();
    }
  }
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('dblclick', (e) => {
    const g = e.target.closest('.item');
    if (!g) return;
    sel = new Set([g.dataset.id]);
    renderPanel();
    setTimeout(() => {
      const el = $('pText') || $('pLabel');
      if (el) {
        el.focus();
        el.select && el.select();
      }
    }, 0);
  });

  function doResize(d, p, e) {
    const it = d.it, o = d.orig;
    const t = (o.rot * Math.PI) / 180;
    const cos = Math.cos(t), sin = Math.sin(t);
    const vx = p.x - o.x, vy = p.y - o.y;
    const lx = vx * cos + vy * sin, ly = -vx * sin + vy * cos; // pointer in item's local frame
    const hname = d.handle;
    const sx = hname.includes('e') ? 1 : hname.includes('w') ? -1 : 0;
    const sy = hname.includes('s') ? 1 : hname.includes('n') ? -1 : 0;
    const fx = -sx * (o.w / 2), fy = -sy * (o.d / 2); // fixed edge/corner
    let w = sx ? Math.max(1, Math.abs(lx - fx)) : o.w;
    let dd = sy ? Math.max(1, Math.abs(ly - fy)) : o.d;
    const keep = it.aspect !== !!e.shiftKey;
    if (keep && sx && sy) {
      const k = Math.max(w / o.w, dd / o.d);
      w = o.w * k;
      dd = o.d * k;
    }
    if (state.settings.snap && !e.altKey) {
      w = Math.max(1, Math.round(w));
      dd = Math.max(1, Math.round(dd));
    }
    // new centre in local coords, relative to the original centre
    const ncx = sx ? fx + sx * (w / 2) : 0;
    const ncy = sy ? fy + sy * (dd / 2) : 0;
    it.w = w;
    it.d = dd;
    it.x = o.x + ncx * cos - ncy * sin;
    it.y = o.y + ncx * sin + ncy * cos;
  }

  // Redraw only the scene and overlay (fast path during drags).
  function renderScene() {
    const g = svg.querySelector('#scene');
    if (g) g.innerHTML = sceneMarkup({ hair: 1 / view.s, grid: state.settings.grid, interactive: true, idp: 'c' });
    renderOverlay();
  }

  svg.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      // pinch on a trackpad arrives as Ctrl + wheel; Ctrl/Cmd + mouse wheel zooms too
      if (e.ctrlKey || e.metaKey) {
        const p = toWorld(e);
        zoomAt(Math.exp(-e.deltaY * (e.ctrlKey && Math.abs(e.deltaY) < 50 ? 0.01 : 0.0015)), p.x, p.y);
        return;
      }
      // two-finger scroll (or the mouse wheel) slides the plot around
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      let dx = e.deltaX * k, dy = e.deltaY * k;
      if (e.shiftKey && !dx) [dx, dy] = [dy, 0];
      view.x += dx / view.s;
      view.y += dy / view.s;
      renderCanvas();
    },
    { passive: false }
  );
  svg.addEventListener('contextmenu', (e) => e.preventDefault());

  // Drop from library
  wrap.addEventListener('dragover', (e) => {
    if ([...e.dataTransfer.types].includes('text/x-spb')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      svg.classList.add('drop-target');
    }
  });
  wrap.addEventListener('dragleave', () => svg.classList.remove('drop-target'));
  wrap.addEventListener('drop', (e) => {
    svg.classList.remove('drop-target');
    const ref = e.dataTransfer.getData('text/x-spb');
    if (!ref) return;
    e.preventDefault();
    const p = toWorld(e);
    addFromLibrary(ref, snapV(p.x), snapV(p.y));
  });

  let addOffset = 0;
  function addFromLibrary(ref, x, y) {
    if (x === undefined) {
      const W = wrap.clientWidth, H = wrap.clientHeight;
      x = snapV(view.x + W / view.s / 2 + ((addOffset % 5) - 2) * 12);
      y = snapV(view.y + H / view.s / 2 + ((addOffset % 5) - 2) * 12);
      addOffset++;
    }
    const it = makeItem(ref, x, y);
    // risers, staging, rugs and areas go underneath gear
    const def = getDef(ref);
    if (def.stage || def.art === 'riser' || def.art === 'drummat' || def.art === 'rug' || ref === 'area') {
      state.items.splice(state.items.indexOf(it), 1);
      const firstGear = state.items.findIndex((i) => {
        const dd = getDef(i.ref);
        return !(dd.stage || dd.art === 'riser' || dd.art === 'drummat' || dd.art === 'rug' || i.ref === 'area');
      });
      state.items.splice(firstGear < 0 ? state.items.length : firstGear, 0, it);
    }
    sel = new Set([it.id]);
    commit();
  }

  // Keyboard
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !typing(e)) {
      spaceDown = true;
      e.preventDefault();
    }
    if (typing(e)) return;
    const mod = e.ctrlKey || e.metaKey;
    const items = [...sel].map(getItem).filter(Boolean);
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      e.shiftKey ? redo() : undo();
    } else if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      redo();
    } else if (mod && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      sel = new Set(state.items.map((i) => i.id));
      renderOverlay();
      renderPanel();
    } else if (mod && e.key.toLowerCase() === 'g') {
      e.preventDefault();
      if (items.length > 1) {
        if (e.shiftKey || selGroup(items)) items.forEach((i) => delete i.group);
        else { const g = uid('g'); items.forEach((i) => (i.group = g)); }
        commit();
      }
    } else if (mod && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      if (items.length) {
        sel = new Set(duplicateItems(items.map((i) => i.id)));
        commit();
      }
    } else if (mod && e.key.toLowerCase() === 'c') {
      clipboard = items.map((i) => ({ it: clone(i), ch: state.channels.filter((c) => c.itemId === i.id).map(clone), mx: state.mixes.filter((m) => m.itemId === i.id).map(clone) }));
    } else if (mod && e.key.toLowerCase() === 'v') {
      if (!clipboard || !clipboard.length) return;
      const ids = [];
      const newGroup = {};
      clipboard.forEach(({ it, ch, mx }) => {
        const c = clone(it);
        c.id = uid('i');
        if (c.group) c.group = newGroup[c.group] || (newGroup[c.group] = uid('g'));
        c.x += 24;
        c.y += 24;
        state.items.push(c);
        ch.forEach((x) => state.channels.push({ ...x, id: uid('c'), itemId: c.id }));
        mx.forEach((x) => state.mixes.push({ ...x, id: uid('m'), itemId: c.id }));
        ids.push(c.id);
      });
      clipboard.forEach((c) => {
        c.it.x += 24;
        c.it.y += 24;
      });
      sel = new Set(ids);
      commit();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (items.length) {
        e.preventDefault();
        removeItems(items.filter((i) => !i.lock).map((i) => i.id));
        commit();
      }
    } else if (e.key === 'Escape') {
      sel.clear();
      renderOverlay();
      renderPanel();
    } else if (e.key.toLowerCase() === 'r' && !mod) {
      if (!items.length) return;
      const step = state.settings.rotStep;
      rotateSelection(items, e.shiftKey ? -step : step);
      commit();
    } else if (e.key.startsWith('Arrow')) {
      if (!items.length) return;
      e.preventDefault();
      const st = e.shiftKey ? 12 : 1;
      const dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0;
      const dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
      items.forEach((i) => {
        if (i.lock) return;
        i.x += dx;
        i.y += dy;
      });
      commit();
    } else if (e.key === ']' || e.key === '[') {
      reorder(e.key === ']' ? (mod ? 'front' : 'up') : mod ? 'back' : 'down');
    } else if (e.key === '+' || e.key === '=') zoomAt(1.2);
    else if (e.key === '-') zoomAt(1 / 1.2);
    else if (e.key === '0') fitView();
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') spaceDown = false;
  });

  function reorder(how) {
    const ids = [...sel];
    if (!ids.length) return;
    const chosen = state.items.filter((i) => sel.has(i.id));
    let rest = state.items.filter((i) => !sel.has(i.id));
    if (how === 'front') state.items = rest.concat(chosen);
    else if (how === 'back') state.items = chosen.concat(rest);
    else {
      const arr = state.items.slice();
      if (how === 'up') {
        for (let i = arr.length - 2; i >= 0; i--) if (sel.has(arr[i].id) && !sel.has(arr[i + 1].id)) [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
      } else {
        for (let i = 1; i < arr.length; i++) if (sel.has(arr[i].id) && !sel.has(arr[i - 1].id)) [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]];
      }
      state.items = arr;
    }
    commit();
  }

  /* -------------------------------------------------------------- library */

  function thumb(def) {
    if (def.model && SP.models && SP.models.has(def.model)) return `<img data-mref="${esc(def.id)}" alt="" style="object-fit:contain"/>`;
    if (def.img) return `<img src="${esc(def.img)}" alt="" style="object-fit:contain"/>`;
    const pad = Math.max(def.w, def.d) * 0.08 + 2;
    const o = def.id === 'text' ? { text: 'Text' } : def.o || {};
    return `<svg viewBox="${f(-pad)} ${f(-pad)} ${f(def.w + pad * 2)} ${f(def.d + pad * 2)}" preserveAspectRatio="xMidYMid meet">${SP.drawArt(def.art, def.w, def.d, { ...o, sw: Math.max(def.w, def.d) / 45 })}</svg>`;
  }

  function sizeLabel(def) {
    return `${fmtLen(def.w)} × ${fmtLen(def.d)}`;
  }

  let libCat = null; // category chip that is picked; null = first category

  function renderLibrary() {
    const q = $('libSearch').value.trim().toLowerCase();
    const all = SP.library.concat(Object.values(customLib));
    const cats = [...new Set([...new Set(Object.values(customLib).map((d) => d.cat))].concat(SP.categories))].filter((c) => all.some((d) => d.cat === c)).sort((x, y) => x.localeCompare(y));
    if (!libCat || !cats.includes(libCat)) libCat = cats[0];
    $('libChips').innerHTML = cats
      .map((c) => `<button data-cat="${esc(c)}" class="${!q && c === libCat ? 'on' : ''}">${esc(c)}</button>`)
      .join('');
    const row = (d) =>
      `<div class="lib-row" draggable="true" data-ref="${esc(d.id)}" title="${esc(d.name)} · ${sizeLabel(d)} · click or drag onto the stage"><span class="th">${thumb(d)}</span><span class="tx"><span class="nm">${esc(d.name)}</span><span class="sz">${sizeLabel(d)}</span></span>${d.custom ? `<button class="del" data-del="${esc(d.id)}" title="Remove from library">×</button>` : ''}<button class="add" tabindex="-1" aria-hidden="true">+</button></div>`;
    let html = '';
    if (q) {
      cats.forEach((cat) => {
        const list = all.filter((d) => d.cat === cat && (d.name + ' ' + d.cat).toLowerCase().includes(q));
        if (list.length) html += `<div class="lib-sec">${esc(cat)}</div>` + list.map(row).join('');
      });
    } else {
      html = all.filter((d) => d.cat === libCat).map(row).join('');
    }
    $('libList').innerHTML = html || '<p class="empty" style="padding:12px">No gear matches that search.</p>';
  }

  $('libChips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    libCat = b.dataset.cat;
    $('libSearch').value = '';
    renderLibrary();
    $('libList').scrollTop = 0;
  });

  $('libList').addEventListener('dragstart', (e) => {
    const t = e.target.closest('.lib-row');
    if (!t) return;
    e.dataTransfer.setData('text/x-spb', t.dataset.ref);
    e.dataTransfer.effectAllowed = 'copy';
  });
  $('libList').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation();
      const d = customLib[del.dataset.del];
      if (d) {
        delete customLib[del.dataset.del];
        saveCustomLib();
        renderLibrary();
        toast(`Removed "${d.name}" from your library. Plots that use it keep their copy.`);
      }
      return;
    }
    const t = e.target.closest('.lib-row');
    if (t) addFromLibrary(t.dataset.ref);
  });
  $('libSearch').addEventListener('input', renderLibrary);
  $('btnAddText').onclick = () => addFromLibrary('text');
  $('btnAddArea').onclick = () => addFromLibrary('area');

  /* ---------------------------------------------------------------- panel */

  const TAB_TITLES = { gear: 'Gear', stage: 'Stage', inputs: 'Input list', monitors: 'Monitor mixes', info: 'Show info' };

  function setDrawer(open) {
    $('workbench').classList.toggle('drawer-closed', !open);
    document.querySelectorAll('#tabs button[data-tab]').forEach((b) => b.classList.toggle('on', open && b.dataset.tab === tab));
    setTimeout(() => renderCanvas(), 200);
  }

  function setTab(t) {
    tab = t;
    $('drawerTitle').textContent = TAB_TITLES[t] || '';
    $('libPane').hidden = t !== 'gear';
    $('drawerBody').hidden = t === 'gear';
    setDrawer(true);
    renderPanel();
  }
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    // clicking the open section again tucks the drawer away
    if (b.dataset.tab === tab && !$('workbench').classList.contains('drawer-closed')) setDrawer(false);
    else setTab(b.dataset.tab);
  });
  $('drawerClose').onclick = () => setDrawer(false);
  $('inspClose').onclick = () => {
    sel.clear();
    renderOverlay();
    renderPanel();
  };
  $('btnHelp').onclick = () => ($('help').hidden = !$('help').hidden);
  $('help').addEventListener('click', (e) => {
    if (e.target.closest('[data-close-help]')) $('help').hidden = true;
  });
  $('btnFile').onclick = (e) => {
    e.stopPropagation();
    const m = $('fileMenu');
    m.hidden = !m.hidden;
    $('btnFile').setAttribute('aria-expanded', String(!m.hidden));
  };
  document.addEventListener('click', () => {
    $('fileMenu').hidden = true;
    $('btnFile').setAttribute('aria-expanded', 'false');
  });

  const numField = (id, label, inches, opts = {}) =>
    `<label class="fld"><span class="lbl">${label}</span><span class="unit-in"><input type="number" id="${id}" step="${opts.step || (state.settings.units === 'm' ? 0.01 : 0.1)}" value="${fmtNum(inches)}"${opts.min !== undefined ? ` min="${opts.min}"` : ''}/><span class="unit-tag">${unitTag()}</span></span></label>`;
  const textField = (id, label, val, ph = '') =>
    `<label class="fld"><span class="lbl">${label}</span><input id="${id}" value="${esc(val || '')}" placeholder="${esc(ph)}"/></label>`;

  function renderPanel() {
    const body = $('drawerBody');
    if (tab === 'stage') body.innerHTML = stagePanel();
    else if (tab === 'inputs') body.innerHTML = inputsPanel();
    else if (tab === 'monitors') body.innerHTML = monitorsPanel();
    else if (tab === 'info') body.innerHTML = infoPanel();
    else body.innerHTML = '';
    // the inspector card floats over the plot while something is selected
    const items = [...sel].map(getItem).filter(Boolean);
    $('inspector').hidden = !items.length;
    if (items.length) {
      $('inspTitle').textContent = items.length === 1 ? items[0].label || getDef(items[0].ref).name : selGroup(items) ? `Group of ${items.length}` : `${items.length} items selected`;
      $('inspectBody').innerHTML = itemPanel();
    }
    updateHud();
  }

  // 360° dial: the pointer shows which way the item's front faces on the plan
  // (straight down = towards the audience = 0°). Drag it round to rotate.
  function dialPicker(rot) {
    let ticks = '';
    for (let d = 0; d < 360; d += 15) {
      const r1 = d % 90 === 0 ? 58 : d % 45 === 0 ? 62 : 65;
      const a = (d * Math.PI) / 180;
      const x1 = -Math.sin(a) * r1, y1 = Math.cos(a) * r1, x2 = -Math.sin(a) * 69, y2 = Math.cos(a) * 69;
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${d % 90 === 0 ? 'major' : ''}"/>`;
    }
    const lbl = (d, t) => {
      const a = (d * Math.PI) / 180;
      return `<text x="${(-Math.sin(a) * 47).toFixed(1)}" y="${(Math.cos(a) * 47 + 4).toFixed(1)}">${t}</text>`;
    };
    return `<div class="dial" data-dial title="Drag the pointer to rotate. Hold Shift for single degrees.">
      <svg viewBox="-80 -80 160 160">
        <circle r="72" class="ring"/>${ticks}
        ${lbl(0, '0°')}${lbl(90, '90°')}${lbl(180, '180°')}${lbl(270, '270°')}
        <text y="79" class="aud">audience</text>
        <g class="ptr" style="transform: rotate(${rot}deg)"><line x1="0" y1="0" x2="0" y2="52"/><path d="M0 64 L-7 50 L7 50 Z"/><circle cy="57" r="10" class="grab"/></g>
        <circle r="5" class="hub"/>
      </svg>
    </div>`;
  }

  function itemPanel() {
    const items = [...sel].map(getItem).filter(Boolean);
    if (!items.length) {
      return `<p class="empty">Nothing selected.<br/>Click an item on the stage to edit it, or drag gear in from the library on the left.</p>
      <h3>Shortcuts</h3>
      <p class="muted" style="line-height:1.6;font-size:12px">R / Shift+R rotate by the rotation step<br/>Arrows nudge 1", Shift+arrows 1 ft<br/>Ctrl+D duplicate · Ctrl+C / Ctrl+V copy and paste<br/>Delete removes · Ctrl+Z undo · Ctrl+A select all<br/>[ ] send back / bring forward<br/>Shift-click or drag a box to select several; Ctrl/Cmd+G groups them<br/>Hold Alt while dragging to turn off snapping<br/>Double-click an item to rename it</p>`;
    }
    if (items.length > 1) {
      const grouped = selGroup(items);
      const someGrouped = items.some((i) => i.group);
      return `<h3>${grouped ? 'Group' : 'Selection'}</h3>
      <div class="btn-row">${grouped ? '<button data-act="ungroup">Ungroup</button>' : '<button data-act="group" class="primary">Group</button>'}${!grouped && someGrouped ? '<button data-act="ungroup">Ungroup all</button>' : ''}</div>
      <p class="muted" style="font-size:12px;margin:2px 0 0">${grouped ? 'Click any piece to pick up the whole group. Ungroup to edit pieces on their own.' : 'Group these to move and turn them as one piece.'}</p>
      <h3>Rotate as one</h3>
      ${dialPicker(items[0].rot)}
      <div class="btn-row" style="justify-content:center"><button data-act="rotL">⟲ ${state.settings.rotStep}°</button><button data-act="rot90L">⟲ 90°</button><button data-act="rot180">180°</button><button data-act="rot90R">⟳ 90°</button><button data-act="rotR">⟳ ${state.settings.rotStep}°</button></div>
      <h3>Align and space</h3>
      <div class="btn-row"><button data-act="alignL">Align left</button><button data-act="alignC">Centre</button><button data-act="alignR">Align right</button></div>
      <div class="btn-row"><button data-act="alignT">Align top</button><button data-act="alignM">Middle</button><button data-act="alignB">Align bottom</button></div>
      <div class="btn-row"><button data-act="distH">Space evenly ↔</button><button data-act="distV">Space evenly ↕</button></div>
      <h3>Arrange</h3>
      <div class="btn-row"><button data-act="front">To front</button><button data-act="back">To back</button></div>
      <div class="btn-row"><button data-act="dup">Duplicate</button><button data-act="lock">Lock</button><button data-act="unlock">Unlock</button><button data-act="del" class="danger">Delete</button></div>`;
    }
    const it = items[0];
    const def = getDef(it.ref);
    const isText = it.ref === 'text' || it.ref === 'area' || def.editText;
    const nCh = state.channels.filter((c) => c.itemId === it.id).length;
    const fromFront = state.stage.d - it.y;
    return `
      <h3>${esc(def.name)}</h3>
      ${isText ? `<div class="row one"><label class="fld"><span class="lbl">${it.ref === 'area' ? 'Area label' : 'Text'}</span><textarea id="pText" rows="2">${esc(it.o.text || '')}</textarea></label></div>` : ''}
      <div class="row one">${textField('pLabel', 'Label on plot', it.label, def.name)}</div>
      <label class="check"><input type="checkbox" id="pShowLabel" ${it.showLabel ? 'checked' : ''}/> Show label under item</label>
      <h3>Position</h3>
      <div class="row">${numField('pX', 'From stage left edge', it.x)}${numField('pY', 'From front edge', fromFront)}</div>
      <h3>Size</h3>
      <div class="row">${numField('pW', 'Width', it.w, { min: 0.01 })}${numField('pD', 'Depth', it.d, { min: 0.01 })}</div>
      <div class="row">${numField('pH', 'Height', it.h, { min: 0 })}${numField('pE', 'Raised by', it.elev || 0, { min: 0 })}</div>
      <label class="check"><input type="checkbox" id="pAspect" ${it.aspect ? 'checked' : ''}/> Lock proportions when resizing</label>
      <div class="btn-row"><button data-act="realsize" title="Back to the library's real-world size">Reset to real size</button></div>
      <h3>Rotation</h3>
      ${dialPicker(it.rot)}
      <div class="row three">
        <button data-act="rotL" title="Rotate anticlockwise">⟲ ${state.settings.rotStep}°</button>
        <label class="fld"><span class="unit-in"><input type="number" id="pRot" step="1" value="${Math.round(it.rot * 10) / 10}"/><span class="unit-tag">°</span></span></label>
        <button data-act="rotR" title="Rotate clockwise">⟳ ${state.settings.rotStep}°</button>
      </div>
      <label class="check"><input type="checkbox" id="pFlip" ${it.flip ? 'checked' : ''}/> Mirror (left/right)</label>
      ${nCh ? `<h3>Inputs</h3><p class="muted" style="font-size:12px;margin:0">Adds ${nCh} channel${nCh > 1 ? 's' : ''} (${channelNumbers(it.id)}) to the input list. <a href="#" data-act="gotoInputs">Edit inputs</a></p>` : ''}
      <h3>Arrange</h3>
      <div class="btn-row"><button data-act="front">To front</button><button data-act="up">Forward</button><button data-act="down">Backward</button><button data-act="back">To back</button></div>
      <div class="btn-row"><button data-act="dup">Duplicate</button><button data-act="${it.lock ? 'unlock' : 'lock'}">${it.lock ? 'Unlock' : 'Lock'}</button><button data-act="addinput">+ Input</button><button data-act="del" class="danger">Delete</button></div>`;
  }

  function stagePanel() {
    const s = state.settings, st = state.stage;
    const bg = state.bg;
    return `
      <h3>Stage size</h3>
      <div class="row">${numField('sW', 'Width', st.w, { min: 1 })}${numField('sD', 'Depth', st.d, { min: 1 })}</div>
      <div class="row one"><label class="fld"><span class="lbl">Shape</span><select id="sShape">
        ${[['rect', 'Rectangle'], ['rounded', 'Rounded corners'], ['curvedfront', 'Curved front'], ['trapezoid', 'Wider at the front'], ['ellipse', 'Oval / round']].map(([v, n]) => `<option value="${v}"${st.shape === v ? ' selected' : ''}>${n}</option>`).join('')}
      </select></label></div>
      <div class="row">${numField('sH', 'Stage height (3D)', st.height ?? 36, { min: 0 })}<span></span></div>
      <p class="muted" style="font-size:12px">Thrusts, catwalks and round platforms are under Staging &amp; Risers in the library.</p>
      <h3>Units &amp; grid</h3>
      <div class="row"><label class="fld"><span class="lbl">Units</span><select id="sUnits"><option value="ft"${s.units === 'ft' ? ' selected' : ''}>Feet</option><option value="m"${s.units === 'm' ? ' selected' : ''}>Metres</option></select></label>
      <label class="fld"><span class="lbl">Snap step</span><select id="sSnapStep">${[[1, '1"'], [3, '3"'], [6, '6"'], [12, '1 ft']].map(([v, n]) => `<option value="${v}"${s.snapStep === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <label class="check"><input type="checkbox" id="sGrid" ${s.grid ? 'checked' : ''}/> Show 1 ft grid (bold every 5 ft)</label>
      <label class="check"><input type="checkbox" id="sSnap" ${s.snap ? 'checked' : ''}/> Snap to grid</label>
      <div class="row one"><label class="fld"><span class="lbl">Rotation steps</span><select id="sRot">${[[1, 'Free (1°)'], [5, '5°'], [15, '15°'], [30, '30°'], [45, '45°'], [90, '90°']].map(([v, n]) => `<option value="${v}"${s.rotStep === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <h3>Labels</h3>
      <label class="check"><input type="checkbox" id="sLabels" ${s.showLabels ? 'checked' : ''}/> Show item labels</label>
      <label class="check"><input type="checkbox" id="sChannels" ${s.showChannels ? 'checked' : ''}/> Show channel and monitor numbers</label>
      <label class="check"><input type="checkbox" id="sDims" ${s.showDims ? 'checked' : ''}/> Show stage dimensions</label>
      <div class="row one"><label class="fld"><span class="lbl">Label size</span><input type="range" id="sLabelSize" min="3" max="16" step="0.5" value="${s.labelSize}"/></label></div>
      <h3>Venue floor plan</h3>
      <p class="muted" style="font-size:12px;margin-top:0">Put a picture of the venue's plan behind the stage, then set how wide it is in real life so it lines up to scale.</p>
      <div class="btn-row"><button data-act="bgUpload">${bg ? 'Replace image' : 'Upload image'}</button>${bg ? '<button data-act="bgRemove" class="danger">Remove</button>' : ''}</div>
      ${bg ? `<div class="row">${numField('bgW', 'Real width of image', bg.w, { min: 1 })}<label class="fld"><span class="lbl">Opacity</span><input type="range" id="bgOp" min="0.1" max="1" step="0.05" value="${bg.opacity}"/></label></div>
      <div class="row">${numField('bgX', 'Image left', bg.x)}${numField('bgY', 'Image top', bg.y)}</div>` : ''}`;
  }

  function inputsPanel() {
    const rows = state.channels
      .map((c, i) => {
        const it = c.itemId ? getItem(c.itemId) : null;
        const hl = it && sel.has(it.id) ? ' class="hl"' : '';
        return `<tr data-ch="${c.id}"${hl}><td class="num">${i + 1}</td>
        <td><input data-f="name" value="${esc(c.name)}"/>${it ? `<span class="src" data-pick="${it.id}">${esc(it.label || getDef(it.ref).name)}</span>` : ''}</td>
        <td><input data-f="mic" value="${esc(c.mic)}" placeholder="Mic / DI"/></td>
        <td><input data-f="stand" value="${esc(c.stand)}" placeholder="Stand"/></td>
        <td class="act"><button data-mv="-1" title="Move up">↑</button><button data-mv="1" title="Move down">↓</button><button data-rm title="Remove">×</button></td></tr>`;
      })
      .join('');
    return `<h3>Input list · ${state.channels.length} channel${state.channels.length === 1 ? '' : 's'}</h3>
      ${state.channels.length ? `<table class="list"><thead><tr><th>#</th><th>Source</th><th>Mic/DI</th><th>Stand</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">Inputs appear here when you add mics, drums, amps, keys or DIs. You can also add them by hand.</p>'}
      <div class="btn-row"><button data-act="addinput">+ Add input</button><button data-act="sortInputs" title="Order by position on stage, left to right">Order left → right</button><button data-act="csvInputs">Download CSV</button></div>`;
  }

  function monitorsPanel() {
    const rows = state.mixes
      .map((m, i) => {
        const it = m.itemId ? getItem(m.itemId) : null;
        return `<tr data-mx="${m.id}"><td class="num">${i + 1}</td>
        <td><input data-f="name" value="${esc(m.name)}" placeholder="Who is it for?"/>${it ? `<span class="src" data-pick="${it.id}">${esc(it.label || getDef(it.ref).name)}</span>` : ''}</td>
        <td><input data-f="notes" value="${esc(m.notes)}" placeholder="What's in it"/></td>
        <td class="act"><button data-mv="-1">↑</button><button data-mv="1">↓</button><button data-rm>×</button></td></tr>`;
      })
      .join('');
    return `<h3>Monitor mixes · ${state.mixes.length}</h3>
      ${state.mixes.length ? `<table class="list"><thead><tr><th>#</th><th>Mix</th><th>Contents</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">Each wedge, side fill or in-ear pack you place adds a mix here. Mix numbers show on the plot as M1, M2…</p>'}
      <div class="btn-row"><button data-act="addmix">+ Add mix</button></div>`;
  }

  function infoPanel() {
    const i = state.info;
    return `
      <h3>Shown on the exported plot</h3>
      <div class="row one">${textField('iBand', 'Band / act name', i.band)}</div>
      <div class="row one">${textField('iTitle', 'Plot title', state.title, 'e.g. Summer tour 2027')}</div>
      <div class="row">${textField('iContact', 'Contact name', i.contact)}${textField('iPhone', 'Phone', i.phone)}</div>
      <div class="row">${textField('iEmail', 'Email', i.email)}<label class="fld"><span class="lbl">Date</span><input type="date" id="iDate" value="${esc(i.date || '')}"/></label></div>
      <div class="row one"><label class="fld"><span class="lbl">Notes for the venue / crew</span><textarea id="iNotes" rows="5" placeholder="Power, backline, hospitality, changeover time…">${esc(i.notes || '')}</textarea></label></div>
      <h3>Logo</h3>
      ${i.logo ? `<img class="logo-prev" src="${i.logo}" alt="Logo"/>` : ''}
      <div class="btn-row"><button data-act="logoUpload">${i.logo ? 'Replace logo' : 'Upload logo'}</button>${i.logo ? '<button data-act="logoRemove" class="danger">Remove</button>' : ''}</div>`;
  }

  // Panel events
  // the drawer and the inspector card share one set of handlers
  const panel = { addEventListener: (type, fn) => ['drawerBody', 'inspectBody'].forEach((id) => $(id).addEventListener(type, fn)) };
  panel.addEventListener('input', (e) => {
    const t = e.target;
    const it = sel.size === 1 ? getItem([...sel][0]) : null;
    const num = () => parseFloat(t.value);
    const ok = () => Number.isFinite(num());
    switch (t.id) {
      case 'pText':
        if (it) {
          it.o.text = t.value;
          if (it.ref === 'text') {
            const size = it.d / 1.2;
            const longest = Math.max(...t.value.split('\n').map((l) => l.length), 1);
            it.w = Math.max(size, longest * size * 0.62);
          }
        }
        break;
      case 'pLabel': if (it) it.label = t.value; syncMixName(it); break;
      case 'pX': if (it && ok()) it.x = fromDisp(num()); break;
      case 'pY': if (it && ok()) it.y = state.stage.d - fromDisp(num()); break;
      case 'pW': if (it && ok() && num() > 0) { const nw = fromDisp(num()); if (it.aspect) it.d *= nw / it.w; it.w = nw; } break;
      case 'pD': if (it && ok() && num() > 0) { const nd = fromDisp(num()); if (it.aspect) it.w *= nd / it.d; it.d = nd; } break;
      case 'pH': if (it && ok()) it.h = fromDisp(num()); break;
      case 'pE': if (it && ok()) it.elev = fromDisp(num()); break;
      case 'pRot': if (it && ok()) it.rot = ((num() % 360) + 360) % 360; break;
      case 'sW': if (ok() && num() > 0) state.stage.w = fromDisp(num()); break;
      case 'sD': if (ok() && num() > 0) state.stage.d = fromDisp(num()); break;
      case 'sH': if (ok() && num() >= 0) state.stage.height = fromDisp(num()); break;
      case 'sLabelSize': state.settings.labelSize = num(); break;
      case 'bgW': if (state.bg && ok() && num() > 0) { const k = fromDisp(num()) / state.bg.w; state.bg.w *= k; state.bg.h *= k; } break;
      case 'bgX': if (state.bg && ok()) state.bg.x = fromDisp(num()); break;
      case 'bgY': if (state.bg && ok()) state.bg.y = fromDisp(num()); break;
      case 'bgOp': if (state.bg) state.bg.opacity = num(); break;
      case 'iBand': state.info.band = t.value; break;
      case 'iTitle': state.title = t.value; $('plotTitle').value = t.value; break;
      case 'iContact': state.info.contact = t.value; break;
      case 'iPhone': state.info.phone = t.value; break;
      case 'iEmail': state.info.email = t.value; break;
      case 'iDate': state.info.date = t.value; break;
      case 'iNotes': state.info.notes = t.value; break;
      default: {
        const row = t.closest('tr');
        if (row && t.dataset.f) {
          const list = row.dataset.ch ? state.channels : state.mixes;
          const rec = list.find((r) => r.id === (row.dataset.ch || row.dataset.mx));
          if (rec) {
            rec[t.dataset.f] = t.value;
            if (row.dataset.mx && t.dataset.f === 'name') rec.edited = true;
          }
        }
      }
    }
    renderScene();
    pendingCommit = true;
  });
  let pendingCommit = false;
  panel.addEventListener('change', (e) => {
    const t = e.target;
    const it = sel.size === 1 ? getItem([...sel][0]) : null;
    const s = state.settings;
    switch (t.id) {
      case 'pShowLabel': if (it) it.showLabel = t.checked; break;
      case 'pAspect': if (it) it.aspect = t.checked; break;
      case 'pFlip': if (it) it.flip = t.checked; break;
      case 'sShape': state.stage.shape = t.value; break;
      case 'sUnits': s.units = t.value; renderLibrary(); break;
      case 'sSnapStep': s.snapStep = +t.value; break;
      case 'sGrid': s.grid = t.checked; break;
      case 'sSnap': s.snap = t.checked; break;
      case 'sRot': s.rotStep = +t.value; break;
      case 'sLabels': s.showLabels = t.checked; break;
      case 'sChannels': s.showChannels = t.checked; break;
      case 'sDims': s.showDims = t.checked; break;
    }
    pendingCommit = false;
    // keep focus in text boxes: don't rebuild the panel for typed values
    const rebuild = t.type === 'checkbox' || t.tagName === 'SELECT';
    commit({ quiet: true });
    renderScene();
    if (rebuild) renderPanel();
  });

  panel.addEventListener('pointerdown', (e) => {
    const dial = e.target.closest('[data-dial]');
    if (!dial || e.button !== 0) return;
    const items = [...sel].map(getItem).filter((i) => i && !i.lock);
    if (!items.length) return;
    e.preventDefault();
    const ptr = dial.querySelector('.ptr');
    const box = dial.getBoundingClientRect();
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    const start = items.map((i) => i.rot);
    const origs = items.map((i) => ({ it: i, x: i.x, y: i.y, rot: i.rot }));
    const gb = items.length > 1 ? selBounds(items) : null;
    const move = (ev) => {
      let deg = (Math.atan2(-(ev.clientX - cx), ev.clientY - cy) * 180) / Math.PI;
      const step = ev.shiftKey ? 1 : state.settings.rotStep;
      deg = (((Math.round(deg / step) * step) % 360) + 360) % 360;
      if (gb) rotateAbout(origs, deg - start[0], (gb.x1 + gb.x2) / 2, (gb.y1 + gb.y2) / 2);
      else items[0].rot = deg;
      ptr.style.transform = `rotate(${deg}deg)`;
      const box2 = $('pRot');
      if (box2) box2.value = Math.round(deg * 10) / 10;
      renderScene();
      renderOverlay();
      updateHud();
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      commit();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    move(e);
  });

  panel.addEventListener('click', (e) => {
    const t = e.target;
    const items = [...sel].map(getItem).filter(Boolean);
    const pick = t.closest('[data-pick]');
    if (pick) {
      sel = new Set([pick.dataset.pick]);
      renderOverlay();
      renderPanel();
      return;
    }
    const row = t.closest('tr');
    if (row && (t.dataset.mv || t.hasAttribute('data-rm'))) {
      const list = row.dataset.ch ? state.channels : state.mixes;
      const idx = list.findIndex((r) => r.id === (row.dataset.ch || row.dataset.mx));
      if (t.hasAttribute('data-rm')) list.splice(idx, 1);
      else {
        const j = idx + +t.dataset.mv;
        if (j >= 0 && j < list.length) [list[idx], list[j]] = [list[j], list[idx]];
      }
      commit();
      return;
    }
    const act = t.closest('[data-act]');
    if (!act) return;
    e.preventDefault();
    doAction(act.dataset.act, items);
  });

  function syncMixName(it) {
    if (!it) return;
    state.mixes.forEach((m) => {
      if (m.itemId === it.id && (!m.edited)) m.name = it.label;
    });
  }

  function doAction(a, items) {
    const step = state.settings.rotStep;
    const unlocked = items.filter((i) => !i.lock);
    const bx = (i) => aabb(i);
    switch (a) {
      case 'rotL': rotateSelection(items, -step); break;
      case 'rotR': rotateSelection(items, step); break;
      case 'rot90L': rotateSelection(items, -90); break;
      case 'rot90R': rotateSelection(items, 90); break;
      case 'rot180': rotateSelection(items, 180); break;
      case 'group': { const g = uid('g'); items.forEach((i) => (i.group = g)); toast(`Grouped ${items.length} items`); break; }
      case 'ungroup': items.forEach((i) => delete i.group); toast('Ungrouped'); break;
      case 'front': case 'back': case 'up': case 'down': return reorder(a);
      case 'dup': sel = new Set(duplicateItems(items.map((i) => i.id))); break;
      case 'lock': items.forEach((i) => (i.lock = true)); break;
      case 'unlock': items.forEach((i) => (i.lock = false)); break;
      case 'del': removeItems(unlocked.map((i) => i.id)); break;
      case 'realsize': items.forEach((i) => { const d = getDef(i.ref); i.w = d.w; i.d = d.d; i.h = d.h || 0; }); break;
      case 'gotoInputs': return setTab('inputs');
      case 'addinput': {
        const it = items.length === 1 ? items[0] : null;
        state.channels.push({ id: uid('c'), itemId: it ? it.id : null, name: it ? it.label : 'New input', mic: '', stand: '', notes: '' });
        if (tab !== 'inputs') setTab('inputs');
        break;
      }
      case 'addmix': state.mixes.push({ id: uid('m'), itemId: null, name: 'Mix ' + (state.mixes.length + 1), notes: '' }); break;
      case 'sortInputs': {
        const pos = (c) => { const it = c.itemId && getItem(c.itemId); return it ? it.x : 1e9; };
        const idx = new Map(state.channels.map((c, i) => [c.id, i]));
        state.channels.sort((a1, b1) => pos(a1) - pos(b1) || idx.get(a1.id) - idx.get(b1.id));
        break;
      }
      case 'csvInputs': return downloadCSV();
      case 'alignL': { const v = Math.min(...items.map((i) => bx(i).x1)); unlocked.forEach((i) => (i.x += v - bx(i).x1)); break; }
      case 'alignR': { const v = Math.max(...items.map((i) => bx(i).x2)); unlocked.forEach((i) => (i.x += v - bx(i).x2)); break; }
      case 'alignC': { const v = items.reduce((s, i) => s + i.x, 0) / items.length; unlocked.forEach((i) => (i.x = v)); break; }
      case 'alignT': { const v = Math.min(...items.map((i) => bx(i).y1)); unlocked.forEach((i) => (i.y += v - bx(i).y1)); break; }
      case 'alignB': { const v = Math.max(...items.map((i) => bx(i).y2)); unlocked.forEach((i) => (i.y += v - bx(i).y2)); break; }
      case 'alignM': { const v = items.reduce((s, i) => s + i.y, 0) / items.length; unlocked.forEach((i) => (i.y = v)); break; }
      case 'distH': case 'distV': {
        const k = a === 'distH' ? 'x' : 'y';
        const sorted = unlocked.slice().sort((p, q) => p[k] - q[k]);
        if (sorted.length < 3) break;
        const a0 = sorted[0][k], a1 = sorted[sorted.length - 1][k];
        sorted.forEach((i, n) => (i[k] = a0 + ((a1 - a0) * n) / (sorted.length - 1)));
        break;
      }
      case 'bgUpload': return pickImage((url, img) => {
        const w = state.bg ? state.bg.w : state.stage.w * 2;
        state.bg = { img: url, w, h: (w * img.naturalHeight) / img.naturalWidth, x: state.bg ? state.bg.x : -state.stage.w / 2, y: state.bg ? state.bg.y : -state.stage.d / 2, opacity: 0.5 };
        commit();
        fitView();
      }, 2400);
      case 'bgRemove': state.bg = null; break;
      case 'logoUpload': return pickImage((url) => { state.info.logo = url; commit(); }, 800);
      case 'logoRemove': state.info.logo = null; break;
    }
    commit();
  }

  // Read an image file, shrinking big photos so the plot file stays small.
  function pickImage(cb, maxPx) {
    const input = $('fileImage');
    input.value = '';
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          if (file.type === 'image/svg+xml' || Math.max(img.naturalWidth, img.naturalHeight) <= maxPx) return cb(r.result, img);
          const k = maxPx / Math.max(img.naturalWidth, img.naturalHeight);
          const c = document.createElement('canvas');
          c.width = Math.round(img.naturalWidth * k);
          c.height = Math.round(img.naturalHeight * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const url = c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.9);
          const out = new Image();
          out.onload = () => cb(url, out);
          out.src = url;
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    };
    input.click();
  }

  function downloadCSV() {
    const q = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
    let csv = 'Ch,Source,Instrument,Mic/DI,Stand,Notes\n';
    state.channels.forEach((c, i) => {
      const it = c.itemId && getItem(c.itemId);
      csv += [i + 1, q(c.name), q(it ? it.label : ''), q(c.mic), q(c.stand), q(c.notes)].join(',') + '\n';
    });
    download(new Blob([csv], { type: 'text/csv' }), fileBase() + ' - input list.csv');
  }

  /* -------------------------------------------------------- file actions */

  function fileBase() {
    const t = [state.info.band, state.title].filter(Boolean).join(' - ') || 'stage plot';
    return t.replace(/[\\/:*?"<>|]+/g, '').trim();
  }
  // When the app runs inside a Claude artifact, files go through its save prompt.
  let saver;
  if (window.claude && window.claude.use) window.claude.use('downloads').then((d) => (saver = d)).catch(() => {});
  function download(blob, name) {
    if (saver) {
      saver.save({ filename: name, data: blob }).then(
        () => {},
        (err) => err && err.code !== 'declined' && toast('Could not save the file here (' + err.code + ').')
      );
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  }

  $('btnSave').onclick = () => {
    // bundle any of your own icons the plot uses so it opens anywhere
    const used = new Set(state.items.map((i) => i.ref));
    state.custom = Object.fromEntries(Object.entries({ ...state.custom, ...customLib }).filter(([k]) => used.has(k)));
    download(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' }), fileBase() + '.stageplot.json');
    toast('Plot saved to your downloads');
  };
  $('btnOpen').onclick = () => $('fileOpen').click();
  $('fileOpen').onchange = () => {
    const file = $('fileOpen').files[0];
    $('fileOpen').value = '';
    if (!file) return;
    file.text().then((txt) => {
      try {
        const data = JSON.parse(txt);
        if (!data || !Array.isArray(data.items) || !data.stage) throw new Error('not a plot');
        loadState(data);
        commit();
        fitView();
        toast('Opened ' + file.name);
      } catch (err) {
        toast("That file isn't a stage plot saved by this app.");
      }
    });
  };

  function loadState(data) {
    const base = defaultState();
    state = { ...base, ...data, settings: { ...base.settings, ...(data.settings || {}) }, info: { ...base.info, ...(data.info || {}) } };
    Object.values(state.custom || {}).forEach((d) => {
      if (!customLib[d.id]) customLib[d.id] = d;
    });
    sel.clear();
    $('plotTitle').value = state.title || '';
    renderLibrary();
  }

  $('plotTitle').addEventListener('input', (e) => {
    state.title = e.target.value;
    scheduleSave();
  });
  $('plotTitle').addEventListener('change', () => commit({ quiet: true }));

  $('btnUndo').onclick = undo;
  $('btnRedo').onclick = redo;
  $('btnZoomIn').onclick = () => zoomAt(1.25);
  $('btnZoomOut').onclick = () => zoomAt(0.8);
  $('btnFit').onclick = fitView;

  // New / templates
  function buildTemplate(t) {
    const fresh = defaultState();
    fresh.settings = { ...fresh.settings, units: state.settings.units };
    fresh.info = { ...state.info, notes: '', date: today() };
    state = fresh;
    state.stage.w = t.stage.w * 12;
    state.stage.d = t.stage.d * 12;
    t.build((ref, x, y, extra = {}) => {
      const over = { ...extra };
      if (over.w) over.w *= 12;
      if (over.d) over.d *= 12;
      const it = makeItem(ref, x * 12, y * 12, over);
      if (extra.label) state.mixes.forEach((m) => m.itemId === it.id && (m.name = extra.label));
      return it;
    });
    sel.clear();
  }
  function renderTemplates() {
    $('tplList').innerHTML = SP.templates
      .map((t) => {
        const saved = state;
        buildTemplate(t);
        const b = worldBounds(12);
        const mk = sceneMarkup({ hair: (b.x2 - b.x1) / 300, grid: false, interactive: false, idp: 't' + t.id });
        state = saved;
        return `<button class="tpl" data-tpl="${t.id}"><svg viewBox="${f(b.x1)} ${f(b.y1)} ${f(b.x2 - b.x1)} ${f(b.y2 - b.y1)}">${mk}</svg><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></button>`;
      })
      .join('');
  }
  $('btnNew').onclick = () => {
    const saved = JSON.stringify(state);
    renderTemplates();
    state = JSON.parse(saved);
    $('dlgNew').showModal();
  };
  $('tplList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tpl]');
    if (!b) return;
    buildTemplate(SP.templates.find((t) => t.id === b.dataset.tpl));
    $('plotTitle').value = '';
    $('dlgNew').close();
    commit();
    fitView();
  });
  document.querySelectorAll('dialog [data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()));

  // Your own icon
  let iconImg = null;
  $('btnAddIcon').onclick = () => {
    iconImg = null;
    ['icName', 'icCat', 'icW', 'icD', 'icInputs'].forEach((id) => ($(id).value = ''));
    $('icFile').value = '';
    $('icPreview').innerHTML = '<span class="muted">Preview</span>';
    document.querySelectorAll('#dlgIcon .unit-tag').forEach((t) => (t.textContent = unitTag()));
    $('catList').innerHTML = ['My Icons'].concat(SP.categories).map((c) => `<option value="${esc(c)}">`).join('');
    $('dlgIcon').showModal();
  };
  $('icFile').onchange = () => {
    const file = $('icFile').files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      iconImg = r.result;
      $('icPreview').innerHTML = `<img src="${iconImg}" alt=""/>`;
      if (!$('icName').value) $('icName').value = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      const im = new Image();
      im.onload = () => {
        if (!$('icW').value) {
          const wIn = 24;
          $('icW').value = fmtNum(wIn);
          $('icD').value = fmtNum((wIn * im.naturalHeight) / im.naturalWidth);
        }
      };
      im.src = iconImg;
    };
    r.readAsDataURL(file);
  };
  $('icGo').onclick = () => {
    const w = fromDisp(parseFloat($('icW').value)), d = fromDisp(parseFloat($('icD').value));
    if (!iconImg) return toast('Choose an image file first.');
    if (!(w > 0 && d > 0)) return toast('Enter the real width and depth.');
    const id = 'custom-' + Date.now().toString(36);
    const inputs = $('icInputs').value.split('\n').map((s) => s.trim()).filter(Boolean).map((n) => [n, '', '']);
    customLib[id] = { id, name: $('icName').value.trim() || 'My icon', cat: $('icCat').value.trim() || 'My Icons', w, d, h: 0, img: iconImg, custom: true, inputs, free: false };
    saveCustomLib();
    renderLibrary();
    $('dlgIcon').close();
    toast('Added to your library');
  };

  /* ---------------------------------------------------------------- misc */

  let toastTimer;
  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function renderAll() {
    renderCanvas();
    renderPanel();
  }

  new ResizeObserver(() => renderCanvas()).observe(wrap);

  // Desk photo textures decode after start-up: redraw the plan and the library pictures once they are in.
  window.addEventListener('sp:models-ready', () => {
    renderCanvas();
    document.querySelectorAll('img[data-mref][src]').forEach((i) => {
      const n = i.cloneNode();
      n.removeAttribute('src');
      i.replaceWith(n);
    });
  });

  // Boot
  (function boot() {
    let restored = false;
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        loadState(JSON.parse(saved));
        restored = true;
      }
    } catch (e) {}
    if (!restored) {
      buildTemplate(SP.templates.find((t) => t.id === 'rock4'));
    }
    lastSnapshot = JSON.stringify(state);
    $('plotTitle').value = state.title || '';
    renderLibrary();
    updateUndoButtons();
    requestAnimationFrame(() => {
      fitView();
      setTab('gear');
    });
  })();

  // Used by export.js
  SP.app = {
    get state() { return state; },
    sceneMarkup,
    itemArt,
    aabb,
    worldBounds,
    getDef,
    getItem,
    fmtLen,
    channelNumbers,
    fileBase,
    download,
    toast,
  };
})();
