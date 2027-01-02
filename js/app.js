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
  // A share link (#view=…) opens the plot to look at only: no editing, nothing saved.
  const VIEW_ONLY = /^#view=/.test(location.hash);
  const ICON_KEY = 'spb.customIcons.v1';
  const svg = $('canvas');
  const wrap = $('canvasWrap');
  const { f } = SP.artUtil;
  // names with an inch mark in them go into value="…" too, so quotes are escaped here
  const esc = (t) => SP.artUtil.esc(t).replace(/"/g, '&quot;');

  /* ---------------------------------------------------------------- state */

  const today = () => new Date().toISOString().slice(0, 10);
  function defaultState() {
    return {
      v: 1,
      title: '',
      // metric first, a 15 × 10 m stage 1 m high (Mike, 2 Jan 2027)
      stage: { w: 15 * IN_PER_M, d: 10 * IN_PER_M, shape: 'rect', height: IN_PER_M },
      settings: { units: 'm', grid: true, snap: true, snapStep: 6, rotStep: 15, showLabels: true, labelSize: 6, showChannels: true, showDims: true, venueBg: 'smoke2', venueV: 2 },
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
  // The properties card is only up when asked for (Mike, 2 Jan 2027): a right-click,
  // a double tap or double-click on a piece, or the round button in the corner.
  // propsFor is the selection it was opened for; it shuts when the selection moves on.
  let propsFor = null, keepProps = false;
  const selKey = () => [...sel].sort().join(' ');
  const IS_MAC = /Mac/.test(navigator.platform || '');
  // XLRs: the run picked on the plot, the one being laid, and the runs as last drawn
  let selRun = null, laying = null, drawnRuns = [];
  let view = { x: 0, y: 0, s: 1, fit: 1 };
  let undoStack = [];
  let redoStack = [];
  let tab = 'stage'; // section shown in the side drawer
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

  /* ------------------------------------------------------------ padlocks */
  // A padlock fixes where something stands (Mike, 27 Dec). Items keep it.lock,
  // off-stage areas and stage boxes .lock, the video wall and custom backdrop
  // set.wallLock and set.band.lock.
  const padGlyph = (on) => `<rect x="5" y="11" width="14" height="10" rx="2"${on ? '' : ' fill="none"'}/><path fill="none" d="${on ? 'M8 11V7.5a4 4 0 0 1 8 0V11' : 'M8 11V7.5a4 4 0 0 1 7.6-1.7'}"/>`;
  const padIcon = (on) => `<svg class="pad" viewBox="0 0 24 24" aria-hidden="true">${padGlyph(on)}</svg>`;
  const lockButton = (act, on, what, id) => `<button type="button" class="icon-btn lock-btn${on ? ' on' : ''}" data-act="${act}"${id ? ` data-id="${id}"` : ''} aria-pressed="${!!on}" title="${on ? 'Unlock' : 'Lock'} ${what}">${padIcon(on)}</button>`;
  const lockables = () => [...state.items, ...(state.worlds || []), ...((state.eng && state.eng.boxes) || [])];
  function allLocked() {
    const sd = state.set || {};
    const list = lockables();
    return !!list.length && list.every((o) => o.lock) && (!sd.wall || !!sd.wallLock) && (!(sd.band && sd.band.img) || !!sd.band.lock);
  }
  function lockAll(on) {
    lockables().forEach((o) => (o.lock = on));
    const sd = state.set;
    if (!sd) return;
    sd.wallLock = on && !!sd.wall;
    if (sd.band) sd.band.lock = on;
  }
  // a padlock tapped on the plot or the card: 'sel' is everything selected
  function toggleLock(what, id) {
    if (what === 'sel') {
      const items = [...sel].map(getItem).filter(Boolean);
      const on = !items.every((i) => i.lock);
      items.forEach((i) => (i.lock = on));
    } else {
      const list = what === 'world' ? state.worlds : state.eng && state.eng.boxes;
      const o = (list || []).find((x) => x.id === id);
      if (!o) return;
      o.lock = !o.lock;
    }
    commit();
  }
  // Padlocks on the plot are the same size on screen at any zoom. With `what`
  // it is a button, without it only a badge saying the piece is locked.
  function plotLock(x, y, on, px, what, id, r = 11) {
    const k = (r * 1.35 * px) / 24;
    const ink = on ? '#fff' : '#111113';
    const art = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * px)}" fill="${on ? '#111113' : '#fff'}" stroke="${on ? '#fff' : '#111113'}" stroke-width="${f(1.25 * px)}"/>`
      + `<g transform="translate(${f(x - 12 * k)} ${f(y - 12 * k)}) scale(${k.toFixed(5)})" fill="${ink}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round">${padGlyph(on)}</g>`;
    if (!what) return `<g class="lockmark" pointer-events="none">${art}</g>`;
    return `<g class="lockbtn" data-lockbtn="${what}"${id ? ` data-id="${id}"` : ''}><title>${on ? 'Locked: click to unlock' : 'Click to lock in place'}</title><circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(15, r + 4) * px)}" fill="transparent"/>${art}</g>`;
  }
  function lockOverlay(items, px) {
    let out = '';
    state.items.forEach((it) => {
      if (!it.lock || sel.has(it.id)) return;
      const a = aabb(it);
      out += plotLock(a.x1, a.y1, true, px, null, null, 7); // (mix tags sit top right)
    });
    (state.worlds || []).forEach((w) => (out += plotLock(w.x + w.w / 2 - 13 * px, w.y - w.d / 2 + 13 * px, !!w.lock, px, 'world', w.id, 9)));
    const e = state.eng;
    if (e && (e.show || tab === 'engineer')) (e.boxes || []).forEach((b) => {
      const d = getDef(boxRef(b.ch));
      out += plotLock(b.x + d.w / 2 + 7 * px, b.y - d.d / 2 - 7 * px, !!b.lock, px, 'box', b.id, 8);
    });
    // the selection's own padlock goes last, so it is never covered
    if (items.length) {
      const b = selBounds(items);
      out += plotLock(b.x1 - 16 * px, b.y1 - 16 * px, items.every((i) => i.lock), px, 'sel');
    }
    return out;
  }
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = (p) => p + (state.nextId++).toString(36);

  /* --------------------------------------------------------------- units */

  // Each part of the app can show metres or feet on its own (decks are often
  // in feet, cable in metres). `curUnits` is set while a panel is drawn or
  // read; everywhere else (the plot, exports) uses the Stage setting. The lock
  // in the top bar (js/units.js) holds all of them to one.
  let curUnits = null;
  const stageUnits = () => SP.units.lock || state.settings.units;
  const U = () => curUnits || stageUnits();
  SP.units.current = U;
  function areaUnits(a) {
    if (SP.units.lock) return SP.units.lock;
    const ub = state.settings.unitsBy || {};
    if (a === 'stage') return state.settings.units;
    return ub[a] || (a === 'engineer' ? 'm' : state.settings.units);
  }
  // a name or label, with any sizes in it in the units on show
  const shown = (s, a) => SP.units.text(s, a ? areaUnits(a) : U());
  function inUnits(a, fn) {
    const prev = curUnits;
    curUnits = areaUnits(a);
    try {
      return fn();
    } finally {
      curUnits = prev;
    }
  }
  // an export can be measured in the other units from the plot's own
  function withUnits(u, fn) {
    const prev = curUnits;
    curUnits = SP.units.lock || u || null;
    try {
      return fn();
    } finally {
      curUnits = prev;
    }
  }
  // a stage size worked out for you, rounded up to half a metre or a whole foot
  function neat(inches) {
    const step = areaUnits('stage') === 'm' ? IN_PER_M / 2 : 12;
    return Math.ceil(inches / step - 0.001) * step;
  }
  const lockedTitle = () => `Locked to ${SP.units.lock === 'm' ? 'metric' : 'imperial'} for the whole app`;
  const unitRow = (a) => {
    const u = areaUnits(a);
    const l = SP.units.lock;
    return `<div class="units-row" data-units-area="${a}"><span class="lbl">Units${l ? ` ${padIcon(true)}` : ''}</span><div class="unit-switch big${l ? ' locked' : ''}" data-units-area="${a}"${l ? ` title="${lockedTitle()}"` : ''}><button data-u="m" class="${u === 'm' ? 'on' : ''}">Metric · m</button><button data-u="ft" class="${u === 'ft' ? 'on' : ''}">Imperial · ft</button></div></div>`;
  };
  const unitSwitch = (a) => {
    const u = areaUnits(a);
    const l = SP.units.lock;
    return `<div class="unit-switch${l ? ' locked' : ''}" data-units-area="${a}" title="${l ? lockedTitle() : 'Show this section in metres or feet'}"><button data-u="m" class="${u === 'm' ? 'on' : ''}">m</button><button data-u="ft" class="${u === 'ft' ? 'on' : ''}">ft</button></div>`;
  };

  function toDisp(inches) {
    return U() === 'm' ? inches / IN_PER_M : inches / 12;
  }
  function fromDisp(v) {
    return U() === 'm' ? v * IN_PER_M : v * 12;
  }
  function fmtNum(inches) {
    const v = toDisp(inches);
    return (Math.round(v * 100) / 100).toString();
  }
  const unitTag = () => (U() === 'm' ? 'm' : 'ft');
  function fmtLen(inches) {
    if (U() === 'm') {
      const cm = Math.round((inches / IN_PER_M) * 100);
      return Math.abs(cm) < 100 ? cm + ' cm' : (cm / 100).toFixed(2) + ' m';
    }
    const total = Math.round(inches);
    const ftp = Math.floor(total / 12), inp = total % 12;
    return inp ? `${ftp}' ${inp}"` : `${ftp}'`;
  }

  /* ------------------------------------------------------------- history */

  let saveTimer = null;
  function commit(opts = {}) {
    autoMixNames();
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
    if (VIEW_ONLY) return;
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
        $('saveState').textContent = window.SPB_DESKTOP ? 'Saved on this computer' : 'Saved in this browser';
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
    // 3D is view only (Mike, 2 Jan 2027): adding a piece goes back to the plan
    if (SP.view3d && SP.view3d.active) SP.view3d.show(false);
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
    if (ref === 'patch-split' && !it.patch) applyPatch(it, newPatch());
    // a mixer or switch from the library arrives already mounted in its own rack (Mike, 29 Dec)
    if (def.rackPreset && !it.rack) {
      const p = def.rackPreset, deep = SP.rackDepth(p.unit).mm;
      applyRack(it, { type: 'custom', name: p.name, units: p.units, wide: 1, style: 'auto', colour: 'black', v: 2, bays: [[{ r: p.unit, u: 0, s: 0 }]], ...(deep > 340 ? { depth: deep + 180 } : {}) });
    }
    return it;
  }

  // a drum kit's channels go to the top of the list, after any other kit's
  // (Mike, 27 Dec: channel 1 is kick in)
  const isKit = (def) => def.art === 'drumkit' || def.art === 'ekit' || def.model === 'drumkit' || def.model === 'ekit';
  function kitFirst(it) {
    if (!it || !isKit(getDef(it.ref))) return;
    const mine = state.channels.filter((c) => c.itemId === it.id);
    if (!mine.length) return;
    const rest = state.channels.filter((c) => c.itemId !== it.id);
    let at = 0;
    while (at < rest.length) {
      const other = rest[at].itemId && getItem(rest[at].itemId);
      if (!other || !isKit(getDef(other.ref))) break;
      at++;
    }
    rest.splice(at, 0, ...mine);
    state.channels = rest;
  }

  function removeItems(ids) {
    const set = new Set(ids);
    state.items = state.items.filter((i) => !set.has(i.id));
    state.channels = state.channels.filter((c) => !set.has(c.itemId));
    state.mixes.forEach((m) => {
      if (!set.has(m.itemId)) return;
      const other = state.items.find((i) => i.mixOf === m.id);
      if (other) { m.itemId = other.id; delete other.mixOf; }
    });
    state.mixes = state.mixes.filter((m) => !set.has(m.itemId));
    dropRunsTo('item', set);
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
      delete copy.orch;
      if (copy.rack) delete copy.patch;
      state.items.push(copy);
      state.channels.filter((c) => c.itemId === id).forEach((c) => state.channels.push({ ...clone(c), id: uid('c'), itemId: copy.id, name: copyName(c), orch: undefined }));
      state.mixes.filter((m) => m.itemId === id).forEach((m) => state.mixes.push({ ...clone(m), id: uid('m'), itemId: copy.id }));
      out.push(copy.id);
      // one player or mixer copied: it goes on the end of the row, not on top
      if (ids.length === 1 && isDJ(copy)) djJoin(copy, false, src);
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

  // Where the size lines go: the width line clear of the drape and video wall
  // names, the depth line down the side with less beside it, outside any
  // off-stage area there
  function dimSpots() {
    const st = state.stage;
    const out = [0, 0]; // how far areas beside the deck reach past it, left and right
    worlds().forEach((w) => {
      if (w.y + w.d / 2 <= 1 || w.y - w.d / 2 >= st.d - 1) return; // upstage or out front
      if (w.x - w.w / 2 < -1) out[0] = Math.max(out[0], -(w.x - w.w / 2));
      if (w.x + w.w / 2 > st.w + 1) out[1] = Math.max(out[1], w.x + w.w / 2 - st.w);
    });
    const left = out[0] < out[1];
    const named = state.set && (state.set.drape || state.set.wall);
    return { y: named ? -22 : -14, x: left ? -(out[0] + 14) : st.w + out[1] + 14, left };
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
      if (it.mo && it.mo.screens) screenSpots(it).forEach((p) => {
        b.x1 = Math.min(b.x1, p.x - 14);
        b.y1 = Math.min(b.y1, p.y - 14);
        b.x2 = Math.max(b.x2, p.x + 14);
        b.y2 = Math.max(b.y2, p.y + 14);
      });
    });
    ((state.eng && state.eng.xlr) || []).forEach((r) => [r.a, ...(r.via || []), r.b].forEach((q) => {
      if (q.x == null) return;
      b.x1 = Math.min(b.x1, q.x - 4);
      b.y1 = Math.min(b.y1, q.y - 4);
      b.x2 = Math.max(b.x2, q.x + 4);
      b.y2 = Math.max(b.y2, q.y + 4);
    }));
    trussLines().forEach(([, , y]) => {
      b.x1 = Math.min(b.x1, -30);
      b.x2 = Math.max(b.x2, st.w + 80);
      b.y2 = Math.max(b.y2, y + 30);
    });
    (state.worlds || []).forEach((w) => {
      b.x1 = Math.min(b.x1, w.x - w.w / 2);
      b.x2 = Math.max(b.x2, w.x + w.w / 2);
      b.y1 = Math.min(b.y1, w.y - w.d / 2);
      b.y2 = Math.max(b.y2, w.y + w.d / 2);
    });
    if (state.settings.showDims) {
      const d = dimSpots();
      b.y1 = Math.min(b.y1, d.y - 14);
      b.x1 = Math.min(b.x1, d.x - 14);
      b.x2 = Math.max(b.x2, d.x + 14);
    }
    return { x1: b.x1 - pad, y1: b.y1 - pad, x2: b.x2 + pad, y2: b.y2 + pad };
  }

  /* ------------------------------------------------------------- drawing */

  /* ------------------------------------------- mic stands and singers */

  // A vocal mic stand in front of someone is set to their mouth, and a singer
  // with a stand holds no mic of their own (Mike, 25 Dec). It is worked out from
  // the plot each time it is drawn, so it follows whatever moves.
  const NO_VOCAL = new Set(['violin', 'viola', 'cello', 'upright', 'flute', 'oboe', 'clarinet', 'bassoon', 'sax', 'trumpet', 'trombone', 'horn', 'tuba', 'euph', 'baritone', 'thorn', 'pipes', 'harp', 'mallets', 'conductor', 'perc']);
  const mouthCache = new Map();
  let micFit = new Map();
  const moOf = (def, it) => ({ ...(def.mo || {}), ...(it.mo || {}) });
  const vocalStand = (it) => {
    const def = getDef(it.ref);
    if (def.model !== 'micstand' || it.ref === 'orch-mic') return false;
    const mo = moOf(def, it);
    return !mo.pair && mo.mic !== 'inst' && it.h >= 38 && it.h <= 76;
  };
  // the height of the riser under an item (the stage deck itself is the same for both)
  function riserUnder(it) {
    let h = 0;
    state.items.forEach((r) => {
      if (r === it || getDef(r.ref).art !== 'riser') return;
      const [lx, lz] = fitLocal(r, it.x, it.y);
      if (Math.abs(lx) <= r.w / 2 && Math.abs(lz) <= r.d / 2) h = Math.max(h, (r.h || 0) + (r.elev || 0));
    });
    return h + (it.elev || 0);
  }
  // plan point in an item's own frame (x across, z towards its front), and back
  function fitLocal(it, x, y) {
    const a = ((it.rot || 0) * Math.PI) / 180, dx = x - it.x, dy = y - it.y;
    const lx = dx * Math.cos(a) + dy * Math.sin(a);
    return [it.flip ? -lx : lx, -dx * Math.sin(a) + dy * Math.cos(a)];
  }
  function fitWorld(it, lx, lz) {
    const a = ((it.rot || 0) * Math.PI) / 180;
    if (it.flip) lx = -lx;
    return [it.x + lx * Math.cos(a) - lz * Math.sin(a), it.y + lx * Math.sin(a) + lz * Math.cos(a)];
  }
  function mouthOf(it) {
    const def = getDef(it.ref);
    if (def.model !== 'person' || !SP.performers) return null;
    const mo = moOf(def, it);
    const inst = SP.performers.resolve(mo).inst;
    if (NO_VOCAL.has(inst)) return null;
    const key = (it.h || def.h) + '|' + JSON.stringify(mo);
    if (!mouthCache.has(key)) {
      const g = SP.models.make(def, it, '3d');
      if (!g) return null;
      if (mouthCache.size > 200) mouthCache.clear();
      mouthCache.set(key, (g && g.userData.mouth) || null);
    }
    const m = mouthCache.get(key);
    if (!m) return null;
    const [x, y] = fitWorld(it, m[0], m[2]);
    const a = ((it.rot || 0) * Math.PI) / 180;
    return { it, inst, x, y, h: riserUnder(it) + m[1], face: [-Math.sin(a), Math.cos(a)] };
  }
  function findMicFits() {
    const fits = new Map();
    if (!SP.models || !window.THREE) return fits;
    const stands = state.items.filter(vocalStand);
    if (!stands.length) return fits;
    const mouths = state.items.map(mouthOf).filter(Boolean);
    const pairs = [];
    stands.forEach((s) => {
      const def = getDef(s.ref);
      const boom = moOf(def, s).boom !== false;
      const g = SP.models.make(def, s, '3d');
      const bz = (g && g.userData.anchor && g.userData.anchor[1]) || 0;
      const [bx, by] = fitWorld(s, 0, bz);
      const floor = riserUnder(s);
      mouths.forEach((m) => {
        const [lx, lz] = fitLocal(s, m.x, m.y);
        const ahead = bz - lz, h = m.h - floor;
        if (ahead < (boom ? 4 : 1) || ahead > (boom ? 38 : 16) || Math.abs(lx) > (boom ? 20 : 8) || h < 30 || h > 82) return;
        // they have to be facing the stand
        const to = [bx - m.x, by - m.y], len = Math.hypot(...to) || 1;
        if ((m.face[0] * to[0] + m.face[1] * to[1]) / len < 0.35) return;
        const r = (v) => Math.round(v * 2) / 2;
        pairs.push({ s, m, score: Math.hypot(lx, ahead - (boom ? 20 : 5)), mo: { fit: [r(lx), r(h), r(lz)], bz } });
      });
    });
    pairs.sort((a, b) => a.score - b.score).forEach(({ s, m, mo }) => {
      if (fits.has(s.id) || fits.has(m.it.id)) return;
      fits.set(s.id, mo);
      fits.set(m.it.id, m.inst === 'vocal' ? { atStand: true } : {});
    });
    return fits;
  }
  // an item as it is drawn: with its fit, and room for a boom that reaches past its footprint
  function eff(it) {
    const m = micFit.get(it.id);
    if (!m || !Object.keys(m).length) return it;
    const e = { ...it, mo: { ...(it.mo || {}), ...m } };
    if (m.fit) {
      e.w = Math.max(it.w, 2 * (Math.abs(m.fit[0]) + 3));
      e.d = Math.max(it.d, 2 * (Math.abs(m.fit[2]) + 2));
    }
    return e;
  }

  const artCache = new Map();
  // Simplified (Mike, 27-28 Dec, in Export): every piece as its line drawing.
  // Players hold what they play, a piece with no drawing of its own gets a box
  // with its name in, and custom pictures are turned grey.
  const greys = new Map();
  // a PDF can't filter a picture, so grey copies of custom ones are made first
  function makeGreys() {
    const urls = [...new Set(state.items.map((i) => getDef(i.ref).img).filter((u) => u && !greys.has(u)))];
    return Promise.all(urls.map((url) => new Promise((done) => {
      const im = new Image();
      const keep = (v) => { greys.set(url, v); done(); };
      im.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = im.naturalWidth || 400;
          c.height = im.naturalHeight || 400;
          const g = c.getContext('2d');
          g.drawImage(im, 0, 0, c.width, c.height);
          const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
          for (let i = 0; i < px.length; i += 4) px[i] = px[i + 1] = px[i + 2] = 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2];
          g.putImageData(d, 0, 0);
          keep(c.toDataURL('image/png'));
        } catch (e) { keep(url); } // a picture the page may not read stays as it is
      };
      im.onerror = () => keep(url);
      im.src = url;
    })));
  }
  const needsGreys = () => state.items.some((i) => { const u = getDef(i.ref).img; return u && !greys.has(u); });
  // Drums are drawn from their own 3D models (Mike, 28 Dec), so every drum,
  // cymbal and stand sits where it does in 3D.
  const DRUMS = new Set(['drumkit', 'ekit', 'drum', 'kick', 'cymbal', 'throne']);
  function drumArt(def, it) {
    const shapes = SP.models && SP.models.planShapes(def, it);
    return shapes && SP.artUtil.planParts(shapes, Math.min(0.65, SP.artUtil.swFor(it.w, it.d)));
  }
  // a drummer: their throne (and kit, if it comes with them) from the model,
  // and the player sat on it with sticks, facing the front
  function drummerArt(def, it, c) {
    const shapes = SP.models && SP.models.planShapes(def, it);
    const seat = shapes && shapes.find((p) => p.k === 'seat');
    const [x, y] = seat ? seat.c : [it.w / 2, it.d / 2];
    const sw = Math.min(0.65, SP.artUtil.swFor(it.w, it.d));
    const stick = (s) => `<line x1="${f(x + s * 6.5)}" y1="${f(y + 11)}" x2="${f(x + s * 2)}" y2="${f(y + 19)}" stroke="#111" stroke-width="${f(sw * 1.3)}" stroke-linecap="round"/>`;
    const player = SP.artUtil.figure(22, 22, sw, { by: 7, reach: 10, armSpread: 0.35, female: c.sex === 'f' });
    return (shapes ? SP.artUtil.planParts(shapes, sw) : '') + `<g transform="translate(${f(x - 11)} ${f(y - 7)})">${player}</g>` + stick(-1) + stick(1);
  }
  function simpleArt(def, it) {
    if (stanceOf(it)) return stanceArt(def, it, stanceOf(it));
    if (DRUMS.has(def.model)) {
      const art = drumArt(def, it);
      if (art) return art;
    }
    if (def.model === 'person' && SP.performers) {
      const c = SP.performers.resolve({ ...(def.mo || {}), ...(it.mo || {}) });
      let inst = c.inst;
      if (inst === 'drums' || inst === 'sticks') return drummerArt(def, it, c);
      // keys or congas already on the plot are not drawn twice
      if (c.noRig && (inst === 'keys' || inst === 'perc')) inst = 'rigless';
      const sz = SP.performers.size(c);
      const w = Math.max(it.w, sz.w), d = Math.max(it.d, sz.d);
      return `<g transform="translate(${f((it.w - w) / 2)} ${f((it.d - d) / 2)})">${SP.drawArt('player', w, d, { inst, seated: c.stance === 'sit', wheels: c.stance === 'wheels', female: c.sex === 'f' })}</g>`;
    }
    if (def.img) return `<image href="${esc(greys.get(def.img) || def.img)}" x="0" y="0" width="${f(it.w)}" height="${f(it.d)}" preserveAspectRatio="none"/>`;
    const named = def.art === 'box' || !SP.art[def.art];
    if (named) {
      const labelled = it.showLabel && state.settings.showLabels;
      return SP.drawArt('box', it.w, it.d, { ...it.o, label: labelled ? '' : shown(it.label || def.name).replace(/\s*\(.*\)$/, '') });
    }
    let art = SP.drawArt(def.art, it.w, it.d, def.art === 'stagebox' ? { ...it.o, stripe: (it.mo || {}).stripe } : artO(def, it));
    // external screens beside a desk (their names are drawn with the labels)
    if (isDesk(def) && SP.models && SP.models.deskScreenAt) {
      const sc = screensOf(it, def), at = SP.models.deskScreenAt(it.w, it.d);
      [['l', -1], ['r', 1]].forEach(([k, side]) => {
        if (sc[k]) art += `<rect x="${f(it.w / 2 + side * at.x - 10)}" y="${f(it.d / 2 + at.z - 2)}" width="20" height="4" rx="0.6" fill="#fff" stroke="#111" stroke-width="0.8"/>`;
      });
    }
    return art;
  }

  function itemArt(it) {
    const def = getDef(it.ref);
    if (state.settings.planStyle === 'outline') return simpleArt(def, it);
    // real-product gear: a top-down picture of its 3D model (js/models.js)
    if (def.model && SP.models) {
      const url = SP.models.planImage(def, it);
      if (url) {
        const frame = SP.models.frameOf(url);
        // from above, a skirt hardly shows on the model: it is drawn round the deck
        const skirt = def.model === 'litedeck' && moOf(def, it).skirt ? SP.artUtil.skirtLine(it.w, it.d) : '';
        if (!frame) return `<image href="${url}" x="0" y="0" width="${f(it.w)}" height="${f(it.d)}" preserveAspectRatio="none"/>${skirt}`;
        // drawn past its footprint: taps still go by the footprint, so a boom
        // never blocks the singer or pedalboard under it
        const [w, d] = frame;
        return `<rect width="${f(it.w)}" height="${f(it.d)}" fill="none" pointer-events="all"/><image href="${url}" x="${f((it.w - w) / 2)}" y="${f((it.d - d) / 2)}" width="${f(w)}" height="${f(d)}" preserveAspectRatio="none" pointer-events="none"/>`;
      }
    }
    if (def.img) {
      return `<image href="${esc(def.img)}" x="0" y="0" width="${f(it.w)}" height="${f(it.d)}" preserveAspectRatio="none"/>`;
    }
    const o = artO(def, it);
    const key = it.ref + '|' + f(it.w) + '|' + f(it.d) + '|' + U() + '|' + JSON.stringify(o);
    let s = artCache.get(key);
    if (!s) {
      s = SP.drawArt(def.art, it.w, it.d, o);
      if (artCache.size > 800) artCache.clear();
      artCache.set(key, s);
    }
    return s;
  }

  function itemMarkup(it) {
    // a line drawing keeps to its own footprint: no reaching booms to make room for
    const e = state.settings.planStyle === 'outline' ? it : eff(it);
    const inner = `<g transform="translate(${f(-e.w / 2)} ${f(-e.d / 2)})">${itemArt(e)}</g>`;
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
    const it = getItem(itemId);
    const i = state.mixes.findIndex((m) => m.itemId === itemId || (it && it.mixOf && m.id === it.mixOf));
    return i >= 0 ? i + 1 : 0;
  }

  // Labels and badges, drawn upright under/next to each item.
  function annotationMarkup(it) {
    const s = state.settings;
    const a = aabb(it);
    const size = s.labelSize;
    let out = '';
    if (s.showLabels && it.showLabel && it.label) {
      const label = shown(it.label);
      const lw = label.length * size * 0.56 + size * 0.4;
      out += `<rect x="${f(it.x - lw / 2)}" y="${f(a.y2 + size * 0.2)}" width="${f(lw)}" height="${f(size * 1.3)}" rx="${f(size * 0.3)}" fill="#fff" fill-opacity="0.85"/>`;
      out += SP.artUtil.text(it.x, a.y2 + size * 0.85, label, size, { fill: it.labelColour });
    }
    if (s.showLabels) screenSpots(it).forEach((p) => {
      const sz = size * 0.8, lw = p.name.length * sz * 0.6 + sz * 0.6;
      out += `<rect x="${f(p.x - lw / 2)}" y="${f(p.y - sz * 0.7)}" width="${f(lw)}" height="${f(sz * 1.4)}" rx="${f(sz * 0.3)}" fill="#fff" fill-opacity="0.92" stroke="#111" stroke-width="${f(sz * 0.08)}"/>`;
      out += SP.artUtil.text(p.x, p.y, p.name, sz, { fill: '#111' });
    });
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

  // centre and distance markers: tape across the front edge (js/stagegeom.js places them)
  function marksMarkup(hair) {
    const r = SP.stage.marks(state.stage);
    let out = '';
    if (r.line) out += `<line x1="${f(r.line.x)}" y1="0" x2="${f(r.line.x)}" y2="${f(r.line.y)}" stroke="#666" stroke-width="${f(hair)}" stroke-dasharray="8 5"/>`;
    const fs = Math.max(5, Math.min(11, state.stage.w / 70));
    r.tapes.forEach((t) => {
      out += `<rect x="${f(t.x - t.wid / 2)}" y="${f(t.y - t.len)}" width="${f(t.wid)}" height="${f(t.len * 1.35)}" fill="${t.colour}" stroke="#111" stroke-width="${f(hair * (t.centre ? 1.6 : 0.7))}"/>`;
      if (t.text) out += `<text x="${f(t.x)}" y="${f(t.y - t.len - fs * 0.75)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(fs)}" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#111">${esc(t.text)}</text>`;
    });
    return out;
  }
  const setMarks = (patch) => { state.stage.marks = { ...SP.stage.marksRaw(state.stage), ...patch }; };
  // one of the Stage panel's marker controls
  function markInput(t) {
    if (t.dataset.mk != null) {
      const cols = SP.stage.marksOf(state.stage).cols.slice();
      cols[+t.dataset.mk] = t.value;
      setMarks({ cols });
    } else if (t.id === 'mkStep') {
      const [unit, v] = t.value.split(':');
      setMarks({ unit, step: +v });
    } else if (t.id === 'mkN') setMarks({ n: t.value === '' ? null : Math.max(0, Math.round(+t.value || 0)) });
    else setMarks({ [{ mkCentre: 'centre', mkLine: 'line', mkDist: 'dist', mkNums: 'nums' }[t.id]]: t.checked });
  }

  // video wall depth in plan, matching dressing3d.js (inches from the upstage edge)
  const WALL_Z = 9.8;
  function stagePath() {
    return `<path d="${SP.stage.svgD(state.stage)}"`;
  }

  /*
   * The whole plot as SVG in world units. `hair` is the width, in world units,
   * of the thinnest line (1 px on screen, about 0.1 mm on paper).
   */
  // things an export can leave out (opts.hide): bg, worlds, set, front, dims,
  // labels, numbers, staging, people, cables
  const isStaging = (it) => { const d = getDef(it.ref); return !!(d.stage || d.art === 'riser' || d.art === 'drummat' || d.art === 'rug'); };
  const isPerson = (it) => getDef(it.ref).art === 'person' || getDef(it.ref).model === 'person';
  function sceneMarkup(opts) {
    const s = state.settings;
    const hide = opts.hide || {};
    const keep = [s.showLabels, s.showChannels, s.planStyle];
    if (hide.labels) s.showLabels = false;
    if (hide.numbers) s.showChannels = false;
    if (opts.simple) s.planStyle = 'outline';
    try {
      return sceneMarkup_(opts, hide);
    } finally {
      [s.showLabels, s.showChannels, s.planStyle] = keep;
    }
  }
  // opts.part draws half of it: 'under' is the stage and its surroundings,
  // 'over' the items and what sits on them (see templateScene)
  function sceneMarkup_(opts, hide) {
    if (opts.part !== 'under') micFit = findMicFits();
    let out = opts.part === 'over' ? '' : stageMarkup(opts, hide);
    if (opts.part === 'under') return out;
    const hair = opts.hair;
    const shown = (it) => !(hide.staging && isStaging(it)) && !(hide.people && isPerson(it));
    state.items.filter(shown).forEach((it) => {
      out += opts.interactive
        ? `<g class="item${it.lock ? ' locked' : ''}" data-id="${it.id}">${itemMarkup(it)}</g>`
        : itemMarkup(it);
    });
    if (!hide.cables) out += cableMarkup(hair, opts.interactive);
    state.items.filter(shown).forEach((it) => (out += annotationMarkup(it)));
    return out;
  }
  // a line every square, darker at each metre or foot and darker again every five.
  // On screen, squares too fine to tell apart (closer than `gap`) wait for a zoom
  function gridMarkup(step, unit, b, hair, gap) {
    const d = state.stage.d;
    const per = Math.round(unit / step);
    const fine = per > 1 && step >= gap;
    const s = fine ? step : unit;
    const every = fine ? per : 1;
    const paths = ['', '', ''];
    const add = (n, seg) => (paths[n % every ? 0 : (n / every) % 5 ? 1 : 2] += seg);
    for (let n = Math.ceil(b.x1 / s - 1e-6); n * s <= b.x2 + 1e-6; n++) add(n, `M${f(n * s)} ${f(b.y1)}L${f(n * s)} ${f(b.y2)}`);
    for (let n = Math.ceil((d - b.y2) / s - 1e-6); n * s <= d - b.y1 + 1e-6; n++) add(n, `M${f(b.x1)} ${f(d - n * s)}L${f(b.x2)} ${f(d - n * s)}`);
    const ink = fine ? ['#ececec', '#d2d2d2', '#b6b6b6'] : ['', '#e6e6e6', '#c4c4c4'];
    return paths.map((p, i) => (p ? `<path class="grid" d="${p}" fill="none" stroke="${ink[i]}" stroke-width="${f(hair)}"/>` : '')).join('');
  }
  function stageMarkup(opts, hide) {
    const hair = opts.hair;
    const st = state.stage;
    const s = state.settings;
    let out = '';
    if (state.bg && state.bg.img && !hide.bg) {
      const bg = state.bg;
      out += `<image href="${bg.img}" x="${f(bg.x)}" y="${f(bg.y)}" width="${f(bg.w)}" height="${f(bg.h)}" opacity="${bg.opacity}" preserveAspectRatio="none"/>`;
    }
    out += `<defs><clipPath id="${opts.idp}stageClip">${stagePath()}/></clipPath></defs>`;
    out += `${stagePath()} fill="#fff" stroke="none"/>`;
    // the grid: on the stage only, or (opts.gridAll, a box) over the whole plot
    const all = opts.grid && opts.gridAll;
    const step = opts.gridStep || gridSize(), unit = opts.gridUnit || (stageUnits() === 'm' ? IN_PER_M : 12);
    const gap = opts.interactive ? hair * 4 : 0;
    if (all) {
      // the off-stage areas' shading goes underneath, so the lines show on it
      if (!hide.worlds) out += worldsMarkup(hair, false, 'fill');
      out += gridMarkup(step, unit, all, hair, gap);
    } else if (opts.grid) {
      const box = { x1: -st.w * 0.2, y1: -st.d * 0.2, x2: st.w * 1.2, y2: st.d * 1.2 };
      out += `<g clip-path="url(#${opts.idp}stageClip)">${gridMarkup(step, unit, box, hair, gap)}</g>`;
    }
    out += `${stagePath()} fill="none" stroke="#111" stroke-width="${f(hair * 3)}"/>`;
    out += marksMarkup(hair);
    if (!hide.worlds) out += worldsMarkup(hair, opts.interactive, all ? 'lines' : '');
    if (!hide.set) out += setMarkup(hair);
    // front of stage
    const fsz = Math.max(s.labelSize, Math.min(st.w / 40, 14));
    if (!hide.front) out += `<text x="${f(st.w / 2)}" y="${f(st.d + fsz * 1.6)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(fsz)}" font-weight="bold" letter-spacing="${f(fsz * 0.15)}" text-anchor="middle" dominant-baseline="central" fill="#111">FRONT OF STAGE · AUDIENCE</text>`;
    if (s.showDims && !hide.dims) {
      const { x, y, left } = dimSpots(), tk = 4;
      const dl = (x1, y1, x2, y2) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#555" stroke-width="${f(hair)}"/>`;
      out += dl(0, y, st.w, y) + dl(0, y - tk, 0, y + tk) + dl(st.w, y - tk, st.w, y + tk);
      out += `<rect x="${f(st.w / 2 - 30)}" y="${f(y - 6)}" width="60" height="12" fill="#fff"/>`;
      out += `<text x="${f(st.w / 2)}" y="${f(y)}" font-family="Helvetica, Arial, sans-serif" font-size="8" text-anchor="middle" dominant-baseline="central" fill="#333">${esc(fmtLen(st.w))}</text>`;
      // set out past an off-stage area: lead lines from the deck's corners to it
      const edge = left ? 0 : st.w;
      if (Math.abs(x - edge) > 15) out += [0, st.d].map((v) => `<line x1="${f(edge)}" y1="${f(v)}" x2="${f(x)}" y2="${f(v)}" stroke="#aaa" stroke-width="${f(hair)}" stroke-dasharray="3 3"/>`).join('');
      out += dl(x, 0, x, st.d) + dl(x - tk, 0, x + tk, 0) + dl(x - tk, st.d, x + tk, st.d);
      out += `<g transform="translate(${f(x)} ${f(st.d / 2)}) rotate(${left ? -90 : 90})"><rect x="-30" y="-6" width="60" height="12" fill="#fff"/><text x="0" y="0" font-family="Helvetica, Arial, sans-serif" font-size="8" text-anchor="middle" dominant-baseline="central" fill="#333">${esc(fmtLen(st.d))}</text></g>`;
    }
    return out;
  }

  // Keep the plot on screen: the view can slide until the stage and its
  // off-stage areas reach about 40% of the way across, and no further.
  function clampView(W, H) {
    if (!W || !H || !view.s) return;
    const b = worldBounds();
    const vw = W / view.s, vh = H / view.s;
    // zoomed out past the plot: keep all of it on screen
    const lim = (v, lo, hi, size, span) => (span >= size ? Math.min(Math.max(v, hi - span), lo) : Math.min(Math.max(v, lo - span * 0.6), hi - span * 0.4));
    view.x = lim(view.x, b.x1, b.x2, b.x2 - b.x1, vw);
    view.y = lim(view.y, b.y1, b.y2, b.y2 - b.y1, vh);
  }
  function renderCanvas() {
    const W = wrap.clientWidth, H = wrap.clientHeight;
    clampView(W, H);
    svg.setAttribute('viewBox', `${f(view.x)} ${f(view.y)} ${f(W / view.s)} ${f(H / view.s)}`);
    const hair = 1 / view.s;
    svg.innerHTML =
      `<rect x="${f(view.x - 10000)}" y="${f(view.y - 10000)}" width="40000" height="40000" fill="#000" fill-opacity="0"/>` +
      `<g id="scene">${sceneMarkup({ hair, grid: state.settings.grid, interactive: true, idp: 'c' })}</g>` +
      `<g id="overlay">${overlayMarkup()}</g>`;
    renderRunBar();
    $('zoomLabel').textContent = Math.round((view.s / view.fit) * 100) + '%';
  }

  function renderOverlay() {
    const g = svg.querySelector('#overlay');
    if (g) g.innerHTML = overlayMarkup();
    renderRunBar();
    updateHud();
  }

  function overlayMarkup() {
    const px = 1 / view.s;
    const items = [...sel].map(getItem).filter(Boolean);
    // picking equipment lets go of the cable
    if (items.length) selRun = null;
    let out = runOverlay(px);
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
      h += `<line x1="0" y1="${f(-hd)}" x2="0" y2="${f(-hd - 22 * px)}" stroke="#111113" stroke-width="${f(1.5 * px)}"/>`;
      h += `<circle class="handle rot" data-h="rot" cx="0" cy="${f(-hd - 22 * px)}" r="${f(6 * px)}" stroke-width="${f(1.5 * px)}"/>`;
      if (!fixedSize(it)) [['nw', -hw, -hd], ['ne', hw, -hd], ['se', hw, hd], ['sw', -hw, hd]].forEach(([n, x, y]) => (h += hnd(n, x, y)));
      if (!it.aspect && !fixedSize(it)) [['n', 0, -hd], ['e', hw, 0], ['s', 0, hd], ['w', -hw, 0]].forEach(([n, x, y]) => (h += hnd(n, x, y)));
      // front marker: small triangle on the front edge so you can see which way it faces
      h += `<path d="M ${f(-5 * px)} ${f(hd + 4 * px)} L ${f(5 * px)} ${f(hd + 4 * px)} L 0 ${f(hd + 11 * px)} Z" fill="#111113" pointer-events="none"/>`;
      out += `<g transform="translate(${f(it.x)} ${f(it.y)}) rotate(${f(it.rot)})">${h}</g>`;
    }
    const movable = items.filter((i) => !i.lock);
    if (items.length > 1 && movable.length > 1) {
      const b = drag && drag.mode === 'grotate' ? null : selBounds(movable);
      if (b) {
        const cx = (b.x1 + b.x2) / 2;
        const grouped = selGroup(items);
        out += `<rect class="sel-box group-box${grouped ? ' grouped' : ''}" x="${f(b.x1 - 6 * px)}" y="${f(b.y1 - 6 * px)}" width="${f(b.x2 - b.x1 + 12 * px)}" height="${f(b.y2 - b.y1 + 12 * px)}" stroke-width="${f(1.5 * px)}"/>`;
        out += `<line x1="${f(cx)}" y1="${f(b.y1 - 6 * px)}" x2="${f(cx)}" y2="${f(b.y1 - 30 * px)}" stroke="#111113" stroke-width="${f(1.5 * px)}"/>`;
        out += `<circle class="handle rot" data-h="grot" cx="${f(cx)}" cy="${f(b.y1 - 30 * px)}" r="${f(7 * px)}" stroke-width="${f(1.5 * px)}"><title>Drag to rotate the selection</title></circle>`;
      }
    }
    if (!VIEW_ONLY) out += lockOverlay(items, px);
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
      t = `${esc(shown(it.label || getDef(it.ref).name))} · ${fmtLen(it.w)} × ${fmtLen(it.d)} · ${clockLabel(it.rot)}`;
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
    const ns = Math.max(view.fit * 0.5, Math.min(view.fit * 20, view.s * factor));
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
  // the press under way, the last finger tap, and what kind of pointer it was
  let press = null, lastTap = null, lastPointer = 'mouse';
  let spaceDown = false;
  let placingMW = false;
  let placingPatch = false;
  // grid squares and snap steps, each system with its own sizes (inches)
  const CM = IN_PER_M / 100;
  const inCm = (list) => list.map(([cm, n]) => [cm * CM, n]);
  const GRIDS = {
    m: inCm([[5, '5 cm'], [10, '10 cm'], [20, '20 cm'], [25, '25 cm'], [50, '50 cm'], [100, '1 m']]),
    ft: [[1, '1"'], [2, '2"'], [3, '3"'], [4, '4"'], [6, '6"'], [12, '1 ft']],
  };
  const STEPS = {
    m: inCm([[1, '1 cm'], [2, '2 cm'], [2.5, '2.5 cm'], [5, '5 cm'], [10, '10 cm'], [15, '15 cm'], [20, '20 cm'], [25, '25 cm'], [50, '50 cm'], [100, '1 m']]),
    ft: [[0.5, '½"'], [1, '1"'], [2, '2"'], [3, '3"'], [4, '4"'], [6, '6"'], [9, '9"'], [12, '1 ft']],
  };
  const listed = (list, v) => list.find(([x]) => Math.abs(x - v) < 0.01);
  // the squares picked for a system: 1 ft or 1 m until you choose smaller
  function gridSize(sys = stageUnits()) {
    const hit = listed(GRIDS[sys], state.settings[sys === 'm' ? 'gridM' : 'gridFt']);
    return (hit || GRIDS[sys][GRIDS[sys].length - 1])[0];
  }
  const gridLabel = (sys = stageUnits()) => listed(GRIDS[sys], gridSize(sys))[1];
  // the snap step in the stage's units: one picked in the other system takes its
  // nearest neighbour, so 6" snaps at 10 cm in metric
  const TO_METRIC = [[0.5, 0.394], [1, 0.984], [2, 1.969], [3, 1.969], [4, 3.937], [6, 3.937], [9, 9.843], [12, 9.843]];
  const TO_IMPERIAL = [[0.394, 0.5], [0.787, 1], [0.984, 1], [1.969, 2], [3.937, 4], [5.906, 6], [7.874, 9], [9.843, 12], [19.685, 12], [39.37, 12]];
  function snapStep() {
    const sys = stageUnits();
    let s = state.settings.snapStep;
    const other = listed(sys === 'm' ? TO_METRIC : TO_IMPERIAL, s);
    if (other) s = other[1];
    const own = listed(STEPS[sys], s);
    return own ? own[0] : s;
  }
  const snapOn = (e) => state.settings.snap && !(e && e.altKey);
  const snapV = (v, e) => (snapOn(e) ? Math.round(v / snapStep()) * snapStep() : v);
  // up and down the stage it snaps from the front edge, where the grid is measured from
  const snapY = (v, e) => (snapOn(e) ? state.stage.d - Math.ceil((state.stage.d - v) / snapStep() - 0.5) * snapStep() : v);

  // Touch: one finger on an empty part of the plot slides the view, two
  // fingers pinch to zoom (and slide). Fingers on gear still move it.
  const touches = new Map();
  let pinch = null;
  function pinchStart() {
    const [a, b] = [...touches.values()];
    const r = svg.getBoundingClientRect();
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2 - r.left, cy: (a.y + b.y) / 2 - r.top, s: view.s, vx: view.x, vy: view.y };
  }
  function pinchMove() {
    const [a, b] = [...touches.values()];
    const r = svg.getBoundingClientRect();
    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const cx = (a.x + b.x) / 2 - r.left, cy = (a.y + b.y) / 2 - r.top;
    const ns = Math.max(view.fit * 0.5, Math.min(view.fit * 20, pinch.s * (d / pinch.d)));
    // keep the world point that was under the fingers' midpoint under it now
    const wx = pinch.vx + pinch.cx / pinch.s, wy = pinch.vy + pinch.cy / pinch.s;
    view.s = ns;
    view.x = wx - cx / ns;
    view.y = wy - cy / ns;
    renderCanvas();
  }
  // stop the phone's own page zoom/scroll from taking the gesture
  ['touchstart', 'touchmove'].forEach((t) => svg.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
  svg.addEventListener('gesturestart', (e) => e.preventDefault());
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) {
        // second finger: drop whatever the first finger started and pinch instead
        // the first finger may have nudged gear before the second landed: put it back
        if (drag && drag.mode === 'move' && drag.moved) { drag.origs.forEach((o) => { o.it.x = o.x; o.it.y = o.y; }); renderScene(); }
        else if (drag && drag.moved && drag.mode !== 'pan' && drag.mode !== 'marquee') commit();
        drag = press = lastTap = null;
        svg.setPointerCapture(e.pointerId);
        pinchStart();
        return;
      }
      if (touches.size > 2) return;
    }
    const p = toWorld(e);
    svg.setPointerCapture(e.pointerId);
    lastPointer = e.pointerType;
    // right-click, or Ctrl-click on a Mac
    const right = e.button === 2 || (IS_MAC && e.ctrlKey && e.button === 0 && e.pointerType === 'mouse');
    // a press that stays where it is may be a right-click or a tap (see endDrag)
    // (the handles of a tiny piece can cover all of it, so they count as the piece)
    const held = pieceAt(e) || (sel.size === 1 && e.target.closest('[data-h]') ? [...sel][0] : null);
    press = { id: held, x: e.clientX, y: e.clientY, t: e.timeStamp, right, touch: e.pointerType !== 'mouse', slid: false };
    if (VIEW_ONLY) {
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      svg.classList.add('panning');
      return;
    }
    // right-click (two-finger click on a Mac trackpad), middle button or Space + drag moves the view
    if (right || e.button === 1 || spaceDown) {
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      svg.classList.add('panning');
      e.preventDefault();
      return;
    }
    if (placingPerf) {
      // a tap drops them; a drag still slides the view
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, place: true };
      return;
    }
    if (laying) {
      // a tap sets the next point of the XLR; a drag still slides the view
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, lay: true };
      return;
    }
    if (placingPatch) {
      placingPatch = false;
      svg.style.cursor = '';
      eng().patch = { x: snapV(p.x, e), y: snapY(p.y, e) };
      commit();
      return;
    }
    // the dots on the picked XLR
    const rh = e.target.closest('[data-rh]');
    if (rh && selRun) {
      const [kind, n] = rh.dataset.rh.split(':');
      drag = { mode: 'route', key: selRun.key, start: p, sx: e.clientX, sy: e.clientY, moved: false, leg: kind === 'm' ? +n : null, idx: kind === 'v' ? +n : null, locked: allLocked() };
      return;
    }
    if (e.target.closest('[data-patch]') && eng().patch) {
      const pb = eng().patch;
      drag = { mode: 'mw', world: pb, start: p, ox: pb.x, oy: pb.y, moved: false };
      return;
    }
    if (placingMW) {
      placingMW = false;
      svg.style.cursor = '';
      const mw = monWorld() || addWorld('monitor');
      mw.x = snapV(p.x, e);
      mw.y = snapY(p.y, e);
      commit();
      return;
    }
    const lk = e.target.closest('[data-lockbtn]');
    if (lk) return toggleLock(lk.dataset.lockbtn, lk.dataset.id);
    const sbEl = e.target.closest('[data-sbox]');
    if (sbEl) {
      const b = eng().boxes.find((x) => x.id === sbEl.dataset.sbox);
      // a locked box or area is part of the floor: the press carries on past it
      if (b && !b.lock) {
        drag = { mode: 'mw', world: b, start: p, ox: b.x, oy: b.y, moved: false };
        return;
      }
    }
    // grab a cable to steer it (equipment wins over cables, except risers and rugs)
    const onItem = e.target.closest('.item'), under = onItem && getItem(onItem.dataset.id);
    // (a press on a locked box must not steer the cable plugged into it)
    if (!sbEl && !e.target.closest('[data-h]') && (!under || isStaging(under))) {
      const hit = runAt(p, (e.pointerType === 'touch' ? 16 : 7) / view.s);
      if (hit && (tab === 'engineer' || handId(hit.key))) {
        drag = { mode: 'route', key: hit.key, start: p, sx: e.clientX, sy: e.clientY, moved: false, leg: hit.seg, idx: null, pick: true, locked: allLocked() };
        return;
      }
    }
    if (selRun) {
      selRun = null;
      renderScene();
    }
    const wEl = e.target.closest('[data-world]');
    if (wEl && !e.target.closest('.item')) {
      const m = worlds().find((w) => w.id === wEl.dataset.world);
      if (m && !m.lock) {
        drag = { mode: 'mw', world: m, start: p, ox: m.x, oy: m.y, moved: false };
        return;
      }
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
      const before = new Set(sel), adding = e.shiftKey || e.ctrlKey || e.metaKey;
      if (adding) {
        if (sel.has(id)) members.forEach((m) => sel.delete(m));
        else members.forEach((m) => sel.add(m));
      } else if (!sel.has(id)) sel = members;
      const movers = [...sel].map(getItem).filter((i) => i && !i.lock);
      // locked gear still picks up with a click, but a drag from it works as it
      // would on the floor: a box with the mouse, sliding the view with a finger
      if (!getItem(id).lock) drag = { mode: 'move', start: p, primary: getItem(id), origs: movers.map((i) => ({ it: i, x: i.x, y: i.y })), moved: false };
      else if (e.pointerType === 'touch') drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      else drag = { mode: 'marquee', start: p, cur: null, base: adding ? before : new Set(), slack: true };
      renderOverlay();
      // on a phone, building the inspector mid-touch upsets a pinch: wait for the finger to lift
      if (e.pointerType === 'touch') drag.panelLater = true;
      else renderPanel();
      return;
    }
    if (!(e.shiftKey || e.ctrlKey || e.metaKey)) sel.clear();
    if (e.pointerType === 'touch') {
      drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      renderOverlay();
      renderPanel();
      return;
    }
    drag = { mode: 'marquee', start: p, cur: null, base: new Set(sel) };
    renderOverlay();
    renderPanel();
  });

  svg.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch) {
        if (touches.size >= 2) pinchMove();
        return;
      }
    }
    const p = toWorld(e);
    lastPt = p;
    // a finger is never quite still: give a tap a little more room than a click
    if (press && !press.slid && Math.hypot(e.clientX - press.x, e.clientY - press.y) > (press.touch ? 8 : 5)) press.slid = true;
    if (!drag) {
      if (laying && laying.a && e.pointerType !== 'touch') {
        laying.pointer = { x: snapV(p.x, e), y: snapY(p.y, e) };
        renderOverlay();
        return;
      }
      if (e.pointerType === 'mouse' && !laying && !placingPerf && !placingMW && !placingPatch) {
        const near = !e.target.closest('.item, [data-rh], [data-sbox], [data-h], [data-lockbtn]') && runAt(p, 7 / view.s);
        svg.style.cursor = near && (tab === 'engineer' || handId(near.key)) ? 'grab' : '';
      }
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
      if (!drag.moved) {
        if (Math.hypot(dx, dy) * view.s < 3 || (press && press.touch && !press.slid)) return;
        closeProps(); // the card gets out of the way of a move
      }
      drag.moved = true;
      const pri = drag.origs.find((o) => o.it === drag.primary) || drag.origs[0];
      if (pri) {
        dx = snapV(pri.x + dx, e) - pri.x;
        dy = snapY(pri.y + dy, e) - pri.y;
      }
      drag.origs.forEach((o) => {
        o.it.x = o.x + dx;
        o.it.y = o.y + dy;
      });
      const flush = djSnap(drag.origs.map((o) => o.it), e);
      if (flush) drag.origs.forEach((o) => { o.it.x += flush.dx; o.it.y += flush.dy; });
      renderScene();
      return;
    }
    // a tap on a handle is only a tap
    if ((drag.mode === 'resize' || drag.mode === 'rotate') && !drag.moved && press && press.touch && !press.slid) return;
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
    if (drag.mode === 'route') {
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return;
      // with everything locked the cables stay put too: a drag slides the view
      if (drag.locked) { drag = { mode: 'pan', sx: drag.sx, sy: drag.sy, vx: view.x, vy: view.y }; return; }
      steerRun(drag, p, e);
      drag.moved = true;
      renderScene();
      return;
    }
    if (drag.mode === 'mw') {
      const m = drag.world;
      m.x = snapV(drag.ox + p.x - drag.start.x, e);
      m.y = snapY(drag.oy + p.y - drag.start.y, e);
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
      if (drag.slack && !drag.cur && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) * view.s < 4) return;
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

  function endDrag(e) {
    if (e && e.pointerType === 'touch') {
      touches.delete(e.pointerId);
      if (pinch) {
        if (touches.size < 2) pinch = null;
        drag = null;
        return;
      }
    }
    const pr = press;
    press = null;
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.place && e && e.type === 'pointerup' && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 10) return dropPerformer(toWorld(e));
    if (d.lay && e && e.type === 'pointerup' && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 10) return layTap(toWorld(e));
    if (d.mode === 'route') return releaseRun(d, e);
    if (d.panelLater) setTimeout(renderPanel, 0);
    svg.classList.remove('panning');
    if ((d.mode === 'move' || d.mode === 'resize' || d.mode === 'rotate' || d.mode === 'grotate' || d.mode === 'mw') && d.moved) commit();
    else {
      renderOverlay();
      if (d.mode === 'marquee') renderPanel();
    }
    if (pr && e && e.type === 'pointerup') {
      if (pr.slid) lastTap = null; // a drag between two taps breaks the pair
      else tapped(pr, e);
    }
  }
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  // the piece under the pointer, whatever handle or outline lies over it
  function pieceAt(e) {
    for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
      const g = el.closest('.item');
      if (g && svg.contains(g)) return g.dataset.id;
    }
    return null;
  }
  // A press that stayed put: a right-click, or the second tap of a double tap,
  // on a piece brings up its card.
  function tapped(pr, e) {
    const before = lastTap;
    lastTap = null;
    if (VIEW_ONLY || laying || placingPerf || placingMW || placingPatch || !pr.id) return;
    if (pr.right) return openFor(pr.id);
    if (!pr.touch || e.timeStamp - pr.t > 600) return; // a mouse, or a long hold
    if (before && before.id === pr.id && pr.t - before.t < 400 && Math.hypot(pr.x - before.x, pr.y - before.y) < 40) return openFor(pr.id);
    lastTap = { id: pr.id, x: pr.x, y: pr.y, t: e.timeStamp };
  }
  // open the card for a piece, keeping a selection it is already part of
  function openFor(id) {
    if (!getItem(id)) return;
    if (!sel.has(id)) sel = withGroups([id]);
    renderOverlay();
    openProps();
  }
  svg.addEventListener('dblclick', (e) => {
    if (VIEW_ONLY || lastPointer !== 'mouse' || laying || placingPerf) return;
    const id = pieceAt(e);
    if (!id) return;
    sel = new Set([id]);
    renderOverlay();
    openProps();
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
    // nothing can be dropped onto the 3D view
    if (SP.view3d && SP.view3d.active) return;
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
    if (!ref || (SP.view3d && SP.view3d.active)) return;
    e.preventDefault();
    const p = toWorld(e);
    addFromLibrary(ref, snapV(p.x), snapY(p.y));
  });

  /* ---------------------------------------------------- DJ units in a row */
  // Players, turntables and mixers sit flush, side by side (Mike, 25 Dec)
  const DJ_MODELS = new Set(['cdj', 'turntable', 'djmixer', 'djcontroller']);
  const isDJ = (it) => DJ_MODELS.has(getDef(it.ref).model);
  const isDJMixer = (it) => getDef(it.ref).model === 'djmixer';
  const DJ_GAP = 0.15;
  const turned = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180) > 1;
  // a point in an item's own frame, and back again
  function inFrame(o, x, y) {
    const r = (o.rot * Math.PI) / 180, dx = x - o.x, dy = y - o.y;
    return [dx * Math.cos(r) + dy * Math.sin(r), -dx * Math.sin(r) + dy * Math.cos(r)];
  }
  const fromFrame = (o, lx, ly = 0) => {
    const r = (o.rot * Math.PI) / 180;
    return [o.x + lx * Math.cos(r) - ly * Math.sin(r), o.y + lx * Math.sin(r) + ly * Math.cos(r)];
  };
  // while dragging: how far to shift what is moving so a unit lands flush
  function djSnap(moving, e) {
    if (e && e.altKey) return null;
    const still = state.items.filter((o) => !moving.includes(o) && isDJ(o));
    let best = null;
    moving.filter(isDJ).forEach((m) => still.forEach((s) => {
      if (turned(m.rot, s.rot)) return;
      const [lx, ly] = inFrame(s, m.x, m.y);
      const gap = (s.w + m.w) / 2 + DJ_GAP;
      if (Math.abs(ly) > 8 || Math.abs(lx) > gap + 8) return;
      const tx = lx < 0 ? -gap : gap;
      const [wx, wy] = fromFrame(s, tx);
      if (still.some((o) => o !== s && Math.hypot(o.x - wx, o.y - wy) < (o.w + m.w) / 2 - 1)) return;
      const d = Math.hypot(lx - tx, ly);
      if (!best || d < best.d) best = { d, dx: wx - m.x, dy: wy - m.y };
    }));
    return best;
  }
  // the units standing flush with this one, left to right
  function djRow(s) {
    const units = state.items
      .filter((o) => isDJ(o) && !turned(o.rot, s.rot) && Math.abs(inFrame(s, o.x, o.y)[1]) < 8)
      .map((o) => ({ o, at: inFrame(s, o.x, o.y)[0] }))
      .sort((a, b) => a.at - b.at);
    const touching = (a, b) => b.at - a.at - (a.o.w + b.o.w) / 2 < 3;
    let i = units.findIndex((u) => u.o === s), j = i;
    while (i > 0 && touching(units[i - 1], units[i])) i--;
    while (j < units.length - 1 && touching(units[j], units[j + 1])) j++;
    return units.slice(i, j + 1);
  }
  // a player or mixer added from the list joins the row already there
  function djJoin(it, dropped, beside) {
    const others = state.items.filter((o) => o !== it && isDJ(o));
    if (!others.length) return false;
    const near = others.map((o) => [o, Math.hypot(o.x - it.x, o.y - it.y)]).sort((a, b) => a[1] - b[1])[0];
    if (dropped && near[1] > 36) return false;
    const s = beside || (dropped ? near[0] : others[others.length - 1]);
    it.rot = s.rot;
    const row = djRow(s).filter((u) => u.o !== it);
    const left = row[0].at - row[0].o.w / 2, right = row[row.length - 1].at + row[row.length - 1].o.w / 2;
    const [ax] = dropped ? inFrame(s, it.x, it.y) : [0];
    if (isDJMixer(it) && row.length > 1 && !row.some((u) => isDJMixer(u.o) || u.o.lock)) {
      // a mixer goes in the middle of the players
      const list = row.map((u) => u.o);
      list.splice(Math.ceil(list.length / 2), 0, it);
      const total = list.reduce((t, o) => t + o.w, DJ_GAP * (list.length - 1));
      let at = (left + right) / 2 - total / 2;
      const base = { x: s.x, y: s.y, rot: s.rot };
      list.forEach((o) => {
        [o.x, o.y] = fromFrame(base, at + o.w / 2);
        at += o.w + DJ_GAP;
      });
      return true;
    }
    // otherwise on the end: where it was dropped, or the side of the mixer with fewer
    const m = row.findIndex((u) => isDJMixer(u.o));
    const onLeft = dropped ? ax < (left + right) / 2 : m >= 0 && m < row.length - 1 - m;
    [it.x, it.y] = fromFrame(s, onLeft ? left - DJ_GAP - it.w / 2 : right + DJ_GAP + it.w / 2);
    return true;
  }

  let addOffset = 0;
  function addFromLibrary(ref, x, y) {
    const clicked = x === undefined;
    const pdef = getDef(ref);
    if (clicked && pdef.mo && pdef.mo.flown && pdef.mo.box) return openPaDialog(pdef);
    if (x === undefined) {
      const W = wrap.clientWidth, H = wrap.clientHeight;
      x = snapV(view.x + W / view.s / 2 + ((addOffset % 5) - 2) * 12);
      y = snapY(view.y + H / view.s / 2 + ((addOffset % 5) - 2) * 12);
      addOffset++;
    }
    const it = makeItem(ref, x, y);
    // risers, staging, rugs and areas go underneath gear
    const def = getDef(ref);
    kitFirst(it);
    if (def.kitSetup) {
      applyKit(it, {});
      setTimeout(() => kitDialog(it), 60);
    }
    if (def.stage || def.art === 'riser' || def.art === 'drummat' || def.art === 'rug' || ref === 'area') {
      state.items.splice(state.items.indexOf(it), 1);
      const firstGear = state.items.findIndex((i) => {
        const dd = getDef(i.ref);
        return !(dd.stage || dd.art === 'riser' || dd.art === 'drummat' || dd.art === 'rug' || i.ref === 'area');
      });
      state.items.splice(firstGear < 0 ? state.items.length : firstGear, 0, it);
    }
    if (!(isDJ(it) && djJoin(it, !clicked)) && clicked && !isUnder(def, ref)) freeSpot(it);
    sel = new Set([it.id]);
    // a text or area box is no use until it says something
    if (clicked && (ref === 'text' || ref === 'area')) propsFor = selKey();
    commit();
  }
  const isUnder = (dd, ref) => !!(dd.stage || dd.art === 'riser' || dd.art === 'drummat' || dd.art === 'rug' || ref === 'area');
  // Tidy-up (22 Dec): a clicked-in item used to land on the last one, and with
  // auto stack it then sat on top of it in 3D. Move it to the nearest clear
  // spot on the stage instead. Dragged-in items stay where they are dropped.
  function freeSpot(it, area) {
    const others = state.items.filter((o) => o !== it && !isUnder(getDef(o.ref), o.ref)).map(aabb);
    const hits = (x, y) => {
      const a = aabb({ ...it, x, y });
      const B = area || { x1: 0, y1: 0, x2: state.stage.w, y2: state.stage.d };
      if (a.x1 < B.x1 || a.x2 > B.x2 || a.y1 < B.y1 || a.y2 > B.y2) return true;
      return others.some((b) => a.x1 < b.x2 - 1 && a.x2 > b.x1 + 1 && a.y1 < b.y2 - 1 && a.y2 > b.y1 + 1);
    };
    if (!hits(it.x, it.y)) return;
    const step = 6;
    for (let r = 1; r <= 60; r++) {
      let best = null;
      for (let k = -r; k <= r; k++) {
        for (const [dx, dy] of [[k, -r], [k, r], [-r, k], [r, k]]) {
          const x = snapV(it.x + dx * step), y = snapY(it.y + dy * step);
          if (hits(x, y)) continue;
          const d2 = (x - it.x) ** 2 + (y - it.y) ** 2;
          if (!best || d2 < best[2]) best = [x, y, d2];
        }
      }
      if (best) { it.x = best[0]; it.y = best[1]; return; }
    }
  }

  // Keyboard
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !typing(e)) {
      spaceDown = true;
      e.preventDefault();
    }
    // 3D is view only (Mike, 2 Jan 2027): the editing keys are for the plan
    if (typing(e) || VIEW_ONLY || (SP.view3d && SP.view3d.active)) return;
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
        delete c.orch;
        if (c.rack) delete c.patch;
        c.lock = false;
        state.items.push(c);
        ch.forEach((x) => state.channels.push({ ...x, id: uid('c'), itemId: c.id, name: copyName(x), orch: undefined }));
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
      if (!items.length && selRun && handId(selRun.key)) {
        e.preventDefault();
        removeRun(selRun.key);
      } else if (items.length) {
        e.preventDefault();
        removeItems(items.filter((i) => !i.lock).map((i) => i.id));
        if (items.some((i) => i.lock)) toast('Locked items stay put. Unlock them with the padlock, then delete.');
        commit();
      }
    } else if (e.key === 'Escape') {
      if (placingPerf) return stopPlacing();
      if (laying) return stopLaying();
      if (selRun) { selRun = null; renderScene(); return; }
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
      // 1" or 1 ft, and 1 cm or 10 cm when the stage is in metric
      const st = stageUnits() === 'm' ? (e.shiftKey ? 10 : 1) * IN_PER_M / 100 : e.shiftKey ? 12 : 1;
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
    // sizes drawn on a picture follow the library's own m / ft switch
    // a person is tall and narrow: fill the tile's height and trim the sides
    if (def.model && SP.models && SP.models.has(def.model)) return `<img data-mref="${esc(def.id)}" alt="" style="object-fit:${def.model === 'person' ? 'cover' : 'contain'}"/>`;
    if (def.img) return `<img src="${esc(def.img)}" alt="" style="object-fit:contain"/>`;
    const pad = Math.max(def.w, def.d) * 0.08 + 2;
    const o = def.id === 'text' ? { text: 'Text' } : { ...(def.o || {}), u: areaUnits('gear') };
    return `<svg viewBox="${f(-pad)} ${f(-pad)} ${f(def.w + pad * 2)} ${f(def.d + pad * 2)}" preserveAspectRatio="xMidYMid meet">${SP.drawArt(def.art, def.w, def.d, { ...o, sw: Math.max(def.w, def.d) / 45 })}</svg>`;
  }

  function sizeLabel(def) {
    return inUnits('gear', () => `${fmtLen(def.w)} × ${fmtLen(def.d)}`);
  }

  let libCat = null; // category chip that is picked; null = first category

  function renderLibrary() {
    const gu = areaUnits('gear');
    document.querySelectorAll('#libUnits [data-u]').forEach((x) => x.classList.toggle('on', x.dataset.u === gu));
    const q = $('libSearch').value.trim().toLowerCase();
    const all = SP.library.concat(Object.values(customLib)).filter((d) => !d.noList);
    const riserMode = tab === 'risers';
    const corder = SP.categoryOrder || [];
    const cidx = (c) => { const i = corder.indexOf(c); return i < 0 ? 999 : i; };
    const cats = [...new Set([...new Set(Object.values(customLib).map((d) => d.cat))].concat(SP.categories))].filter((c) => all.some((d) => d.cat === c)).filter((c) => (riserMode ? c === RISER_CAT : c !== RISER_CAT)).sort((x, y) => cidx(x) - cidx(y) || x.localeCompare(y));
    if (!libCat || !cats.includes(libCat)) libCat = cats[0];
    $('libChips').innerHTML = cats
      .map((c) => `<button data-cat="${esc(c)}" class="${!q && c === libCat ? 'on' : ''}">${esc(c)}</button>`)
      .join('');
    const row = (d) =>
      `<div class="lib-row" draggable="true" data-ref="${esc(d.id)}" title="${esc(shown(d.name, 'gear'))} · ${esc(sizeLabel(d))} · click or drag onto the stage"><span class="th${d.model === 'person' ? ' tall' : ''}">${thumb(d)}</span><span class="tx"><span class="nm">${esc(shown(d.name, 'gear'))}</span><span class="sz">${sizeLabel(d)}</span></span>${d.custom ? `<button class="del" data-del="${esc(d.id)}" title="Remove from library">×</button>` : ''}<button class="add" tabindex="-1" aria-hidden="true">+</button></div>`;
    let html = '';
    if (q) {
      if (orch && orchSearch(q) && !riserMode) html += orchRows();
      // every word typed, in any order; accents and the times sign do not matter
      const fold = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/×/g, 'x').toLowerCase();
      const words = fold(q).split(/\s+/);
      const hit = (d) => { const hay = fold(`${d.name} ${SP.units.text(d.name, 'm')} ${SP.units.text(d.name, 'ft')} ${d.cat} ${d.find || ''}`); return words.every((w) => hay.includes(w)) || fold(d.sub || '').includes(fold(q)); };
      cats.forEach((cat) => {
        const list = all.filter((d) => d.cat === cat && hit(d));
        const make = cat === PERF_CAT && perfSearch(q);
        const rk = cat === RACK_CAT && rackSearch(q);
        const pk = cat === PB_CAT && pbSearch(q);
        if (list.length || make || rk || pk) html += `<div class="lib-sec">${esc(cat)}</div>` + (rk ? rackRow : '') + (pk ? pbRow : '') + list.map(row).join('') + (make ? createRow : '');
      });
      if (!cats.includes(PERF_CAT) && perfSearch(q) && !riserMode) html += `<div class="lib-sec">${esc(PERF_CAT)}</div>` + createRow;
    } else {
      const list = all.filter((d) => d.cat === libCat);
      if (libCat === PERF_CAT) html = list.map(row).join('') + createRow + (orch ? orchRow('symphony', 'Add Orchestra or Band…', 'Seating, risers and mics in one go') : '');
      else if (list.some((d) => d.sub)) {
        // grouped drop-down sections, e.g. Guitar / Bass / Keyboard amps
        const sorder = (SP.subOrder && SP.subOrder[libCat]) || [];
        const sidx = (g) => { const i = sorder.indexOf(g); return i < 0 ? 999 : i; };
        const groups = [...new Set(list.map((d) => d.sub || 'Other'))].sort((a, b) => sidx(a) - sidx(b));
        // the desk list is long, so only its first range starts open
        const folded = libCat === 'Mixing Desks';
        html = groups.map((g, i) => `<details class="lib-group"${folded && i ? '' : ' open'}><summary>${esc(g)}</summary>${list.filter((d) => (d.sub || 'Other') === g).map(row).join('')}</details>`).join('');
      } else html = list.map(row).join('');
      if (orch && libCat === ORCH_CAT) html = orchRows() + html;
      if (libCat === RACK_CAT) html = rackRow + html;
      if (libCat === PB_CAT) html = pbRow + html;
    }
    $('libList').innerHTML = html || '<p class="empty" style="padding:12px">No equipment matches that search.</p>';
  }

  const PERF_CAT = 'Performers / Artists';
  const ORCH_CAT = 'Classical';
  // an orchestra seen from above: two curved rows of seats facing the conductor's podium
  const ORCH_ICON = '<g fill="currentColor" stroke="none">' +
    [[5.8, 18], [9.4, 14.1], [14.6, 14.1], [18.2, 18], [1.6, 14.9], [4.6, 10.3], [9.3, 7.7], [14.7, 7.7], [19.4, 10.3], [22.4, 14.9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('') +
    '<rect x="9.6" y="19.4" width="4.8" height="3" rx=".7"/></g>';
  const orchRow = (preset, name, hint, tab = '') => `<div class="lib-row lib-create" role="button" tabindex="0" data-orch="${preset}" data-orch-tab="${tab}" title="${hint}"><span class="th"><svg viewBox="0 0 24 24" aria-hidden="true">${ORCH_ICON}</svg></span><span class="tx"><span class="nm">${name}</span><span class="sz">${hint}</span></span></div>`;
  const orchRows = () => orchRow('symphony', 'Add Orchestra…', 'Players, stands, risers and mics') + orchRow('quartet', 'Add Quartet or Ensemble…', 'String, wind, brass or piano group') + orchRow('concert', 'Add Band or Choir…', 'Concert, brass and big band, choir');
  const ORCH_WORDS = 'orchestra orchestral symphony quartet trio quintet ensemble strings chamber choir concert band brass big film pit pops'.split(' ');
  const orchSearch = (q) => q.length >= 3 && q.split(/\s+/).every((w) => ORCH_WORDS.some((x) => x.startsWith(w)));
  const createRow = `<div class="lib-row lib-create" role="button" tabindex="0" title="Choose sex, hair, clothes, instrument and pose"><span class="th"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="7" r="4"/><path d="M2.5 21c0-4.4 3.4-7.5 7.5-7.5s7.5 3.1 7.5 7.5"/><path d="M19 7v6M16 10h6"/></svg></span><span class="tx"><span class="nm">Create Performer…</span><span class="sz">Look, instrument and pose</span></span></div>`;
  const rackRow = `<div class="lib-row lib-create" role="button" tabindex="0" data-rackb="1" title="Pick outboard, amps, radio and patching, then drag them into order"><span class="th"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="1.5"/><path d="M4 8h16M4 13.5h16M7 5.2h1M10 5.2h1M7 10.7h1M10 10.7h1M14 16h4v3h-4z"/></svg></span><span class="tx"><span class="nm">Rack Builder…</span><span class="sz">Fill a rack and put it in order</span></span></div>`;
  const RACK_CAT = 'Racks & Cases';
  const RACK_WORDS = 'rack racks builder outboard preamp preamps compressor compressors gate gates equaliser equalizer eq reverb effects processor processors amp amps amplifier amplifiers radio receiver receivers iem patch panel drawer power conditioner 500 series neve avalon lake dbx bricasti lexicon eventide manley warm ssl api drawmer behringer d&b l-acoustics shure sennheiser powersoft 1176 1073 160a distressor'.split(' ');
  const rackSearch = (q) => q.length >= 2 && q.split(/\s+/).every((w) => RACK_WORDS.some((x) => x.startsWith(w)));
  const pbRow = `<div class="lib-row lib-create" role="button" tabindex="0" data-pbb="1" title="Playback interfaces, switchers and DI boxes in a rack, with the outputs that go to the Stage Box"><span class="th"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M6 6.5h1M9 6.5h1M10 12.2v5.3l4.8-2.6z"/></svg></span><span class="tx"><span class="nm">Playback Builder…</span><span class="sz">Rack a playback rig and patch its outputs</span></span></div>`;
  const PB_CAT = 'Playback & Computers';
  const PB_WORDS = 'playback builder rig tracks click backing track backup redundant switcher switch sw8 radial prod8 jd6 di box playaudio iconnectivity mioxl mioxm midi cymatic utrack joeco blackbox black apollo uad universal audio interface sound card computer laptop mac'.split(' ');
  const pbSearch = (q) => q.length >= 2 && q.split(/\s+/).every((w) => PB_WORDS.some((x) => x.startsWith(w)));
  // searching for any kind of player offers to make one
  const PERF_WORDS = 'create performer person people man men woman women non-binary wheelchair seated standing singer vocalist guitarist bassist drummer keyboardist pianist percussionist violinist cellist trumpeter trombonist saxophonist accordionist piper conductor dj dancer crew presenter musician player artist guitar bass keys drums violin cello trumpet trombone sax mandolin banjo resonator accordion bagpipes dulcimer hurdy'.split(' ');
  const perfSearch = (q) => q.length >= 2 && q.split(/\s+/).every((w) => PERF_WORDS.some((x) => x.startsWith(w)));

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
    if (t && t.dataset.orch) return orch.open({ preset: t.dataset.orch, tab: t.dataset.orchTab });
    if (t && t.dataset.rackb) return openRackBuilder(null);
    if (t && t.dataset.pbb) return openPlaybackBuilder();
    if (t && t.classList.contains('lib-create')) return createPerformer();
    if (t) addFromLibrary(t.dataset.ref);
  });
  $('libList').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('lib-create')) {
      e.preventDefault();
      if (e.target.dataset.orch) orch.open({ preset: e.target.dataset.orch, tab: e.target.dataset.orchTab });
      else if (e.target.dataset.rackb) openRackBuilder(null);
      else if (e.target.dataset.pbb) openPlaybackBuilder();
      else createPerformer();
    }
  });
  $('libSearch').addEventListener('input', renderLibrary);

  /* --------------------------------------------------------- orchestras */

  // the builder window and the placing live in orch-ui.js and orch-place.js
  const orch = SP.orchPlace
    ? SP.orchPlace({
        get state() { return state; },
        makeItem, removeItems, getDef, clone, uid, eng, commit, fitView, toast, areYouSure, inUnits, fmtLen,
        metric: () => areaUnits('stage') === 'm',
        cablePlan: () => cablePlan(),
        patchItem: () => patchItem(),
        applyPatch: (it, p) => applyPatch(it, p),
        clearSelection: () => {
          sel = new Set();
          if (phoneMq.matches) setDrawer(false);
        },
        download: (data, name, type) => download(new Blob([data], { type }), name),
        fileBase: (what) => fileBase(what),
      })
    : null;

  /* --------------------------------------------------------- performers */

  let placingPerf = null; // a performer waiting for a tap on the stage
  function createPerformer() {
    SP.creator.open(null, { onDone: startPlacing });
  }
  function placeBar(on) {
    let bar = $('placeBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'placeBar';
      bar.className = 'place-bar';
      bar.innerHTML = '<span>Tap the stage to place</span><button type="button" data-place="middle">Put in the Middle</button><button type="button" data-place="cancel">Cancel</button>';
      bar.addEventListener('click', (e) => {
        const b = e.target.closest('[data-place]');
        if (!b) return;
        if (b.dataset.place === 'middle') dropPerformer(null);
        else stopPlacing();
      });
      wrap.appendChild(bar);
    }
    bar.hidden = !on;
  }
  function startPlacing(cfg) {
    if (SP.view3d && SP.view3d.active) SP.view3d.show(false);
    sel.clear();
    renderOverlay();
    renderPanel();
    placingPerf = cfg;
    svg.style.cursor = 'crosshair';
    if (phoneMq.matches) setPhoneBar(false);
    placeBar(true);
  }
  function stopPlacing() {
    placingPerf = null;
    svg.style.cursor = '';
    placeBar(false);
  }
  // put them where the stage was tapped, or in a clear spot mid-view
  function dropPerformer(at) {
    const cfg = placingPerf;
    if (!cfg) return;
    stopPlacing();
    const F = SP.performers, r = F.resolve(cfg), size = F.size(cfg);
    const x = at ? at.x : view.x + wrap.clientWidth / view.s / 2;
    const y = at ? at.y : view.y + wrap.clientHeight / view.s / 2;
    const it = makeItem(F.refFor(r), snapV(x), snapY(y), { mo: { ...cfg }, ...size, label: cfg.who || F.labelFor(r), showLabel: true });
    if (!at) freeSpot(it);
    sel = new Set([it.id]);
    commit();
  }
  function editPerformer(it) {
    const F = SP.performers;
    const before = { ...(getDef(it.ref).mo || {}), ...(it.mo || {}) };
    SP.creator.open(before, {
      editing: true,
      onDone(choice) {
        const cfg = { ...choice }, r = F.resolve(cfg);
        // a label that was never typed follows the new choice
        const auto = !it.label || it.label === getDef(it.ref).name || it.label === F.labelFor(F.resolve(before)) || it.label === before.who;
        it.ref = F.refFor(r);
        it.mo = { ...cfg };
        Object.assign(it, F.size(cfg));
        if (cfg.who) it.label = cfg.who;
        else if (auto) it.label = F.labelFor(r);
        commit();
      },
    });
  }
  $('btnAddText').onclick = () => addFromLibrary('text');
  $('btnAddArea').onclick = () => addFromLibrary('area');

  /* ---------------------------------------------------------------- panel */

  const TAB_TITLES = { stage: 'Stage', risers: 'Risers', gear: 'Equipment', monitors: 'Monitors', inputs: 'Channel List', engineer: 'Patch', info: 'Show Info' };
  const RISER_CAT = 'Staging & Risers';

  // Phones: the rail and drawer slide away into the left edge
  const phoneMq = window.matchMedia('(max-width: 700px)');
  function setPhoneBar(show) {
    $('workbench').classList.toggle('bar-hidden', !show);
    setTimeout(() => renderCanvas(), 220);
  }
  if (phoneMq.matches) $('workbench').classList.add('bar-hidden');
  $('btnMenu').onclick = () => setPhoneBar($('workbench').classList.contains('bar-hidden'));
  $('edgeTab').onclick = () => setPhoneBar(true);
  function setDrawer(open) {
    $('workbench').classList.toggle('drawer-closed', !open);
    document.querySelectorAll('#tabs button[data-tab]').forEach((b) => b.classList.toggle('on', open && b.dataset.tab === tab));
    setTimeout(() => renderCanvas(), 200);
  }

  function setTab(t) {
    tab = t;
    $('drawerTitle').textContent = TAB_TITLES[t] || '';
    const lib = t === 'gear' || t === 'risers';
    $('libPane').hidden = !lib;
    $('drawerBody').hidden = lib;
    $('libPane').classList.toggle('risers-only', t === 'risers');
    $('libSearch').placeholder = t === 'risers' ? 'Search risers and staging…' : 'Search all equipment…';
    if (lib) { $('libSearch').value = ''; renderLibrary(); }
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
  $('inspLock').onclick = () => toggleLock('sel');
  $('inspClose').onclick = closeProps;
  $('propsBtn').onclick = openProps;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.unit-switch [data-u]');
    if (!b) return;
    if (SP.units.lock) return toast(`Units are locked to ${SP.units.lock === 'm' ? 'metric' : 'imperial'}. Change the lock ${window.matchMedia('(max-width: 700px)').matches ? 'in the File menu' : 'with the padlock at the top'}.`);
    const a = b.closest('.unit-switch').dataset.unitsArea;
    const s = state.settings;
    const pa = $('dlgPa').open ? readPa() : null;
    if (a === 'stage') s.units = b.dataset.u;
    else s.unitsBy = { ...(s.unitsBy || {}), [a]: b.dataset.u };
    if (a === 'gear') {
      document.querySelectorAll('#libUnits [data-u]').forEach((x) => x.classList.toggle('on', x.dataset.u === b.dataset.u));
    }
    renderLibrary();
    commit({ quiet: true });
    renderAll();
    if (pa) drawPa(pa);
  });
  // The units lock (Mike, 31 Dec): in the top bar, or the File menu on a phone.
  function showLock() {
    const l = SP.units.lock;
    const b = $('btnUnits');
    b.innerHTML = `${padIcon(!!l)}<span>${l || 'm / ft'}</span>`;
    b.classList.toggle('on', !!l);
    b.title = l ? `Units are locked to ${l === 'm' ? 'metric' : 'imperial'} for the whole app` : 'Lock the whole app to metres or feet';
    b.setAttribute('aria-label', b.title);
    document.querySelectorAll('[data-unitlock]').forEach((x) => {
      const on = x.dataset.unitlock === (l || '');
      x.classList.toggle('on', on);
      x.setAttribute('aria-checked', on);
    });
  }
  function setUnitLock(v) {
    SP.units.setLock(v);
    showLock();
    renderLibrary();
    renderAll();
    if (SP.view3d) SP.view3d.changed();
    const l = SP.units.lock;
    toast(l ? `The whole app is locked to ${l === 'm' ? 'metric' : 'imperial'}.` : 'Units unlocked. Each section has its own switch again.');
  }
  $('btnUnits').onclick = (e) => {
    e.stopPropagation();
    $('fileMenu').hidden = true;
    const m = $('unitsMenu');
    m.hidden = !m.hidden;
    $('btnUnits').setAttribute('aria-expanded', String(!m.hidden));
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-unitlock]');
    if (b) setUnitLock(b.dataset.unitlock);
    $('unitsMenu').hidden = true;
    $('btnUnits').setAttribute('aria-expanded', 'false');
  });
  $('plotFile').addEventListener('change', (e) => { const fl = e.target.files[0]; if (fl) importPlot(fl); });
  $('btnImport').onclick = (e) => { e.stopPropagation(); $('importMenu').hidden = !$('importMenu').hidden; };
  document.addEventListener('click', (e) => { if (!e.target.closest('.rail-import')) $('importMenu').hidden = true; });
  $('btnImportPlot').onclick = () => { $('importMenu').hidden = true; $('plotFile').value = ''; $('plotFile').click(); };
  $('btnImportChans').onclick = () => { $('importMenu').hidden = true; $('chanFile').value = ''; $('chanFile').click(); };
  $('btnImportBoth').onclick = async () => {
    $('importMenu').hidden = true;
    const f = await SP.importWizard.pickBoth();
    if (!f) return;
    if (f.plot) await importPlot(f.plot);
    if (f.list) await importChannelList(f.list, { both: !!f.plot });
  };
  $('chanFile').addEventListener('change', (e) => { const fl = e.target.files[0]; if (fl) importChannelList(fl); });
  $('btnHelp').onclick = () => ($('help').hidden = !$('help').hidden);
  document.querySelectorAll('[data-version]').forEach((el) => (el.textContent = SP.version));
  showLock();
  $('btnRackTab').onclick = () => openRackBuilder(null);
  $('help').addEventListener('click', (e) => {
    if (e.target.closest('[data-close-help]')) $('help').hidden = true;
  });
  $('btnFile').onclick = (e) => {
    e.stopPropagation();
    $('unitsMenu').hidden = true;
    const m = $('fileMenu');
    m.hidden = !m.hidden;
    $('btnFile').setAttribute('aria-expanded', String(!m.hidden));
  };
  document.addEventListener('click', () => {
    $('fileMenu').hidden = true;
    $('btnFile').setAttribute('aria-expanded', 'false');
  });

  const numField = (id, label, inches, opts = {}) =>
    `<label class="fld"><span class="lbl">${label}</span><span class="unit-in"><input type="number" id="${id}" step="${opts.step || (U() === 'm' ? 0.01 : 0.1)}" value="${fmtNum(inches)}"${opts.min !== undefined ? ` min="${opts.min}"` : ''}${opts.off ? ' disabled' : ''}/><span class="unit-tag">${unitTag()}</span></span></label>`;
  const textField = (id, label, val, ph = '') =>
    `<label class="fld"><span class="lbl">${label}</span><input id="${id}" value="${esc(val || '')}" placeholder="${esc(ph)}"/></label>`;

  // Folding sections (tidy-up, 22 Dec): less-used settings sit closed until
  // opened, and each one remembers whether you left it open.
  const FOLD_KEY = 'spb.folds';
  let folds = {};
  try { folds = JSON.parse(localStorage.getItem(FOLD_KEY) || '{}') || {}; } catch (e) {}
  const fold = (key, title, body, open = false) =>
    `<details class="fold" data-fold="${key}"${(key in folds ? folds[key] : open) ? ' open' : ''}><summary><h3>${title}</h3></summary><div class="fold-body">${body}</div></details>`;
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d.matches || !d.matches('details[data-fold]')) return;
    folds[d.dataset.fold] = d.open;
    try { localStorage.setItem(FOLD_KEY, JSON.stringify(folds)); } catch (er) {}
  }, true);

  function renderPanel() {
    const body = $('drawerBody');
    const sw = (a, html) => (a === 'stage' || a === 'engineer' ? unitRow(a) : `<div class="units-bar">${unitSwitch(a)}</div>`) + inUnits(a, () => html());
    if (tab === 'stage') body.innerHTML = sw('stage', stagePanel);
    else if (tab === 'inputs') body.innerHTML = inputsPanel();
    else if (tab === 'monitors') body.innerHTML = sw('engineer', () => monitorsPanel() + engineerPanel('monitors'));
    else if (tab === 'engineer') body.innerHTML = sw('engineer', () => engineerPanel('io'));
    else if (tab === 'info') body.innerHTML = infoPanel();
    else body.innerHTML = '';
    // the inspector card floats over the plot when it has been asked for
    const items = [...sel].map(getItem).filter(Boolean);
    const open = showProps(items);
    if (!open) $('inspectBody').innerHTML = '';
    else {
      $('inspTitle').textContent = items.length === 1 ? shown(items[0].label || getDef(items[0].ref).name, 'item') : selGroup(items) ? `Group of ${items.length}` : `${items.length} items selected`;
      $('inspUnits').innerHTML = unitSwitch('item');
      const locked = items.every((i) => i.lock);
      $('inspLock').innerHTML = padIcon(locked);
      $('inspLock').classList.toggle('on', locked);
      $('inspLock').setAttribute('aria-pressed', locked);
      $('inspLock').title = locked ? 'Unlock position' : 'Lock position';
      $('inspectBody').innerHTML = inUnits('item', itemPanel);
      $('inspectBody').querySelectorAll('input[data-mixed]').forEach((c) => (c.indeterminate = true));
    }
    updateHud();
  }

  // the card, or the round button that brings it up, or neither
  function showProps(items) {
    const key = selKey();
    if (propsFor !== null && propsFor !== key) propsFor = keepProps && items.length ? key : null;
    const open = items.length > 0 && propsFor !== null;
    $('inspector').hidden = !open;
    $('propsBtn').hidden = !items.length || open || VIEW_ONLY;
    return open;
  }
  function openProps() {
    if (!sel.size) return;
    propsFor = selKey();
    renderPanel();
  }
  function closeProps() {
    propsFor = null;
    showProps([...sel].map(getItem).filter(Boolean));
  }

  // 360° dial: the pointer shows which way the item's front faces on the plan
  // (straight down = towards the audience = 0°). Drag it round to rotate.
  function dialPicker(rot, off) {
    let ticks = '';
    for (let d = 0; d < 360; d += 15) {
      const r1 = d % 90 === 0 ? 58 : d % 45 === 0 ? 62 : 65;
      const a = (d * Math.PI) / 180;
      const x1 = -Math.sin(a) * r1, y1 = Math.cos(a) * r1, x2 = -Math.sin(a) * 69, y2 = Math.cos(a) * 69;
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${d % 90 === 0 ? 'major' : ''}"/>`;
    }
    return `<div class="dial-wrap"><div class="dial${off ? ' off' : ''}" data-dial title="Drag the pointer to rotate. Down is towards the audience. Hold Shift for single degrees.">
      <svg viewBox="-75 -75 150 150">
        <circle r="72" class="ring"/>${ticks}
        <g class="ptr" style="transform: rotate(${rot}deg)"><line x1="0" y1="0" x2="0" y2="50"/><path d="M0 66 L-11 46 L11 46 Z"/><circle cy="54" r="15" class="grab"/></g>
        <circle r="7" class="hub"/>
      </svg>
    </div><span class="dial-cap">audience</span></div>`;
  }

  function itemPanel() {
    const items = [...sel].map(getItem).filter(Boolean);
    if (!items.length) {
      return `<p class="empty">Nothing selected.<br/>Click an item on the stage to edit it, or drag equipment in from the library on the left.</p>
      <h3>Shortcuts</h3>
      <p class="muted" style="line-height:1.6;font-size:12px">R / Shift+R rotate by the rotation step<br/>Arrows nudge ${stageUnits() === 'm' ? '1 cm, Shift+arrows 10 cm' : '1", Shift+arrows 1 ft'}<br/>Ctrl+D duplicate · Ctrl+C / Ctrl+V copy and paste<br/>Delete removes · Ctrl+Z undo · Ctrl+A select all<br/>[ ] send back / bring forward<br/>Shift-click or drag a box to select several; Ctrl/Cmd+G groups them<br/>Hold Alt while dragging to turn off snapping<br/>Right-click an item for its properties, double-click to rename it</p>`;
    }
    if (items.length > 1) {
      const grouped = selGroup(items);
      const someGrouped = items.some((i) => i.group);
      const allL = items.every((i) => i.lock), stuck = allL ? ' disabled' : '';
      return `<h3>${grouped ? 'Group' : 'Selection'}</h3>
      <div class="btn-row">${grouped ? '<button data-act="ungroup">Ungroup</button>' : '<button data-act="group" class="primary">Group</button>'}${!grouped && someGrouped ? '<button data-act="ungroup">Ungroup All</button>' : ''}</div>
      <p class="muted" style="font-size:12px;margin:2px 0 0">${grouped ? 'Click any piece to pick up the whole group. Ungroup to edit pieces on their own.' : 'Group these to move and turn them as one piece.'}</p>
      ${orchPanel(items)}
      ${items.every(isRiser) ? riserPanel(items) : ''}
      <h3>Rotate as one</h3>
      <div class="rot-row">${dialPicker(items[0].rot, allL)}<div class="rot-ctl">
        <div class="rot-btns"><button data-act="rot90L"${stuck}>⟲ 90°</button><button data-act="rot180"${stuck}>180°</button><button data-act="rot90R"${stuck}>⟳ 90°</button></div>
        <div class="rot-btns"><button data-act="rotL"${stuck}>⟲ ${state.settings.rotStep}°</button><button data-act="rotR"${stuck}>⟳ ${state.settings.rotStep}°</button></div>
      </div></div>
      <h3>Align and space</h3>
      <div class="btn-row"><button data-act="alignL"${stuck}>Align Left</button><button data-act="alignC"${stuck}>Centre</button><button data-act="alignR"${stuck}>Align Right</button></div>
      <div class="btn-row"><button data-act="alignT"${stuck}>Align Top</button><button data-act="alignM"${stuck}>Middle</button><button data-act="alignB"${stuck}>Align Bottom</button></div>
      <div class="btn-row"><button data-act="distH"${stuck}>Space Evenly ↔</button><button data-act="distV"${stuck}>Space Evenly ↕</button></div>
      <h3>Arrange</h3>
      <div class="btn-row"><button data-act="front">To Front</button><button data-act="back">To Back</button></div>
      <div class="btn-row"><button data-act="dup">Duplicate</button><button data-act="lock"${stuck}>${padIcon(true)} Lock</button><button data-act="unlock"${items.some((i) => i.lock) ? '' : ' disabled'}>${padIcon(false)} Unlock</button><button data-act="del" class="danger">Delete</button></div>`;
    }
    const it = items[0];
    const def = getDef(it.ref);
    const isText = it.ref === 'text' || it.ref === 'area' || def.editText;
    const nCh = state.channels.filter((c) => c.itemId === it.id).length;
    const fromFront = state.stage.d - it.y;
    const sizeBody = `${fixedSize(it) ? `<p class="muted" style="font-size:12px;margin:0 0 6px">Real size: ${fmtLen(it.w)} × ${fmtLen(it.d)}. ${it.rack ? 'It follows what is in the rack.' : 'Drum kits are a set size, so they can\'t be stretched.'}</p>` : `
      <div class="row">${numField('pW', 'Width', it.w, { min: 0.01 })}${numField('pD', 'Depth', it.d, { min: 0.01 })}</div>
      <div class="row">${numField('pH', 'Height', it.h, { min: 0 })}<span></span></div>
      <label class="check"><input type="checkbox" id="pAspect" ${it.aspect ? 'checked' : ''}/> Lock proportions when resizing</label>
      <div class="btn-row"><button data-act="realsize" title="Back to the library's real-world size">Reset to Real Size</button></div>`}
      <div class="row">${numField('pE', it.autoStack === false ? 'Height off the deck' : 'Extra height', it.elev || 0, { min: 0, off: it.lock })}<span></span></div>
      <label class="check" title="Sits on top of whatever it is placed on: a riser, a table, a case, or a head on its cab"><input type="checkbox" id="pStack" ${it.autoStack !== false ? 'checked' : ''}/> Auto stack (sit on top of what's underneath)</label>`;
    return `
      ${def.model === 'person' ? '<div class="btn-row"><button data-act="editPerf" class="primary">Edit Performer</button></div>' : ''}
      ${orchPanel(items)}
      ${isRiser(it) ? riserPanel(items) : ''}
      ${isText ? `<div class="row one"><label class="fld"><span class="lbl">${it.ref === 'area' ? 'Area label' : 'Text'}</span><textarea id="pText" rows="2">${esc(it.o.text || '')}</textarea></label></div>` : ''}
      <div class="row one">${textField('pLabel', 'Label on plot', shown(it.label), shown(def.name))}</div>
      <label class="check"><input type="checkbox" id="pShowLabel" ${it.showLabel ? 'checked' : ''}/> Show label under item</label>
      <div class="row"><label class="fld"><span class="lbl">Label colour</span><input type="color" id="pLabelCol" value="${it.labelColour || '#111111'}"/></label><span></span></div>
      ${it.ref === 'area' ? areaLookPanel(it) : ''}
      <h3>Position</h3>
      ${it.lock ? `<p class="muted lock-note">${padIcon(true)} Locked in place. Unlock it with the padlock to move it.</p>` : ''}
      <div class="row">${numField('pX', 'From stage right edge', it.x, { off: it.lock })}${numField('pY', 'From front edge', fromFront, { off: it.lock })}</div>
      <h3>Rotation</h3>
      <div class="rot-row">${dialPicker(it.rot, it.lock)}<div class="rot-ctl">
        <label class="fld"><span class="unit-in"><input type="number" id="pRot" aria-label="Rotation in degrees" step="1" value="${Math.round(it.rot * 10) / 10}"${it.lock ? ' disabled' : ''}/><span class="unit-tag">°</span></span></label>
        <div class="rot-btns">
          <button data-act="rotL"${it.lock ? ' disabled' : ''} title="Rotate anticlockwise">⟲ ${state.settings.rotStep}°</button>
          <button data-act="rotR"${it.lock ? ' disabled' : ''} title="Rotate clockwise">⟳ ${state.settings.rotStep}°</button>
        </div>
      </div></div>
      <label class="check"><input type="checkbox" id="pFlip" ${it.flip ? 'checked' : ''}/> Mirror (left/right)</label>
      ${def.kitSetup || (def.model === 'drumkit' && it.mo && it.mo.fixed) ? kitSetupPanel(it) : ''}
      ${def.model === 'drumkit' ? kitLookPanel(it, def) : ''}
      ${def.model === 'rug' && SP.rugs ? SP.rugs.panel(it, state.skins, esc) : ''}
      ${isDesk(def) ? deskMountPanel(it, def) + deskScreenPanel(it, def) : ''}
      ${isCombo(def) && SP.models && SP.models.ampStance ? ampStancePanel(it) : ''}
      ${is810(def) && SP.models ? cabSidePanel(it) : ''}
      ${def.bend ? barrierBendPanel(it, def) : ''}
      ${barrierLinkPanel(it)}
      ${it.rack ? rackPanel(it) + rackPatchPanel(it) : ''}
      ${paPanel(it, def)}
      ${it.patch ? patchPanel(it) : ''}
      ${fold('itemSize', 'Size and height', sizeBody)}
      ${nCh ? `<h3>Inputs</h3><p class="muted" style="font-size:12px;margin:0">Adds ${nCh} channel${nCh > 1 ? 's' : ''} (${channelNumbers(it.id)}) to the Channel List. <a role="button" tabindex="0" class="linkish" data-act="gotoInputs">Edit Channel List</a></p>` : ''}
      <h3>Arrange</h3>
      <div class="btn-row"><button data-act="dup">Duplicate</button><button data-act="${it.lock ? 'unlock' : 'lock'}">${padIcon(!!it.lock)} ${it.lock ? 'Unlock' : 'Lock'}</button><button data-act="addinput" data-item="1" title="Add an input for this item">+ Input</button><button data-act="del" class="danger">Delete</button></div>
      <div class="layer-row"><span class="lbl">Layer</span><button data-act="back" title="Send to back ( [ )">⤓</button><button data-act="down" title="Send backward">↓</button><button data-act="up" title="Bring forward">↑</button><button data-act="front" title="Bring to front ( ] )">⤒</button></div>`;
  }

  // for a piece of an orchestra: pick up its section or the lot, change or remove it
  function orchPanel(items) {
    const first = items[0].orch;
    const o = first && orch && (state.orchestras || {})[first.id];
    if (!o || !items.every((i) => i.orch && i.orch.id === first.id)) return '';
    const sec = items.every((i) => i.orch.sec === first.sec) && SP.orch.SEC[first.sec];
    return `<h3>${esc(o.name)}</h3><div class="btn-row">${sec ? `<button data-act="orchSec">Select ${esc(sec[0].replace(/\b[a-z]/g, (c) => c.toUpperCase()))}</button>` : ''}<button data-act="orchAll">Select All of It</button></div>
      <div class="btn-row"><button data-act="orchEdit" class="primary">Change the Line-up</button><button data-act="orchDel" class="danger">Remove It All</button></div>`;
  }

  // Area look (Mike, 23 Dec): box colour or none, text colour, and a warning pattern
  function areaLookPanel(it) {
    const o = it.o || {};
    const hasFill = !!(o.fill && o.fill !== 'none');
    const hz = o.hazard || 'none';
    return `<h3>Look</h3>
      <div class="row">
        <label class="fld"><span class="lbl">Box colour</span><input type="color" id="pFill" value="${hasFill ? o.fill : '#ffffff'}" ${hasFill ? '' : 'disabled'}/></label>
        <label class="check"><input type="checkbox" id="pFillNone" ${hasFill ? '' : 'checked'}/> No fill (outline only)</label>
      </div>
      <div class="row">
        <label class="fld"><span class="lbl">Text colour</span><input type="color" id="pTextCol" value="${o.textColor || '#111113'}"/></label>
        <label class="fld"><span class="lbl">Warning pattern</span><select id="pHazard">
          <option value="none" ${hz === 'none' ? 'selected' : ''}>None</option>
          <option value="border" ${hz === 'border' ? 'selected' : ''}>Border: black and yellow tape</option>
          <option value="fill" ${hz === 'fill' ? 'selected' : ''}>Fill: whole area hatched</option>
        </select></label>
      </div>`;
  }

  // Risers (Mike, 2 Jan 2027): the list gives the top size; the height of the
  // legs and the skirt are chosen on the item, for one riser or several at once.
  const isRiser = (it) => getDef(it.ref).model === 'litedeck';
  const RISER_CM = [20, 30, 40, 50, 60, 80, 100], RISER_IN = [8, 12, 16, 24, 32, 40];
  // a skirt or castors are 3D options (mo): the plan drawing needs them too
  const artO = (def, it) => {
    if (def.model !== 'litedeck') return it.o;
    const mo = moOf(def, it);
    return { ...it.o, skirt: !!mo.skirt, wheels: !!mo.wheels };
  };
  function riserPanel(items) {
    const metric = U() === 'm';
    const label = (h) => (metric ? fmtLen(h) : `${Math.round(h * 10) / 10}"`);
    const list = metric ? RISER_CM.map((cm) => Math.round((cm / 2.54) * 100) / 100) : RISER_IN;
    const h = items[0].h || 0;
    const same = items.every((i) => Math.abs((i.h || 0) - h) < 0.05);
    const near = same ? list.find((v) => Math.abs(v - h) < 0.7) : undefined;
    const first = !same ? '<option value="" selected disabled>Mixed</option>' : near === undefined ? `<option value="${h}" selected>${label(h)}</option>` : '';
    const opts = first + list.map((v) => `<option value="${v}"${v === near ? ' selected' : ''}>${label(v)}</option>`).join('');
    const box = (k) => {
      const n = items.filter((i) => moOf(getDef(i.ref), i)[k]).length;
      return n === items.length ? ' checked' : n ? ' data-mixed' : '';
    };
    return `<h3>${items.length > 1 ? 'Risers' : 'Riser'}</h3>
      <div class="row"><label class="fld"><span class="lbl">Height</span><select id="pRiserH">${opts}</select></label><span></span></div>
      <label class="check"><input type="checkbox" id="pSkirt"${box('skirt')}/> Riser skirt round the edges</label>
      <label class="check"><input type="checkbox" id="pCastors"${box('wheels')}/> On castors</label>`;
  }

  // Drum kits are a set, real size (Mike, 17 Dec): no stretching
  function fixedSize(it) {
    const def = getDef(it.ref);
    return !!(def.kitSetup || (def.model === 'drumkit' && it.mo && it.mo.fixed) || (it.rack && it.rack.type === 'custom'));
  }
  function kitOpts(it) {
    const def = getDef(it.ref);
    return { ...(def.mo || {}), ...(it.mo || {}) };
  }
  // the kit set-up form, used in the pop-up when a kit is added and in the item card
  function kitSetupForm(o, pre) {
    const sel = (id, label, n, max) => `<label class="fld"><span class="lbl">${label}</span><select id="${pre}${id}">${Array.from({ length: max + 1 }, (_, i) => `<option value="${i}"${i === n ? ' selected' : ''}>${i}</option>`).join('')}</select></label>`;
    const tick = (id, label, on) => `<label class="check"><input type="checkbox" id="${pre}${id}" ${on ? 'checked' : ''}/> ${label}</label>`;
    if (o.style === 'electronic') return `<div class="kit-setup">${tick('Lefty', 'Left-handed (mirrored)', o.lefty)}</div>`;
    const two = o.kicks === 2;
    const kicks = `<label class="fld"><span class="lbl">Kick drums</span><select id="${pre}Kicks">${[1, 2].map((n) => `<option value="${n}"${(two ? 2 : 1) === n ? ' selected' : ''}>${n === 2 ? '2 (double bass)' : '1'}</option>`).join('')}</select></label>`;
    return `<div class="kit-setup">
      <div class="row">${kicks}${sel('Rack', 'Rack toms', o.rack ?? 1, 3)}</div>
      <div class="row">${sel('Floors', 'Floor toms', o.floors ?? 1, 2)}${sel('Crashes', 'Crash cymbals', o.crashes ?? 1, 3)}</div>
      <div class="check-grid">${tick('Ride', 'Ride cymbal', o.ride !== false)}${tick('China', 'China', !!o.china)}${tick('Splash', 'Splash', !!o.splash)}${tick('Lefty', 'Left-handed (mirrored)', !!o.lefty)}<label class="check" id="${pre}DoubleRow"${two ? ' hidden' : ''}><input type="checkbox" id="${pre}Double" ${o.double ? 'checked' : ''}/> Double kick pedal</label></div>
    </div>`;
  }
  function readKitForm(pre) {
    const v = (id) => $(pre + id);
    const out = {};
    if (v('Kicks')) out.kicks = +v('Kicks').value;
    if (v('Rack')) out.rack = +v('Rack').value;
    if (v('Floors')) out.floors = +v('Floors').value;
    if (v('Crashes')) out.crashes = +v('Crashes').value;
    ['Ride', 'China', 'Splash', 'Double', 'Lefty'].forEach((k) => { if (v(k)) out[k.toLowerCase()] = v(k).checked; });
    return out;
  }
  // apply a set-up: real-size footprint, and the kit's channels rebuilt in place on the list
  function applyKit(it, patch) {
    const def = getDef(it.ref);
    it.mo = { ...(it.mo || {}), ...patch };
    if (def.model === 'drumkit') it.mo.fixed = true;
    const o = kitOpts(it);
    if (def.model === 'drumkit' && SP.drumKits) {
      const k = SP.drumKits.size(o);
      if (k) { it.w = Math.round(k.w); it.d = Math.round(k.d); }
    }
    if (SP.drumKits) {
      const at = state.channels.findIndex((c) => c.itemId === it.id);
      const old = state.channels.filter((c) => c.itemId === it.id);
      const rows = SP.drumKits.kitInputs({ ...o, style: o.style || (o.jazz ? 'jazz' : 'rock') });
      // names from before 27 Dec carry over, with their mic and patch
      const WAS = { 'Snare Top': 'Snare', 'Kick Out': 'Kick', 'Kick R Out': 'Kick R', 'Kick L Out': 'Kick L' };
      const fresh = rows.map(([name, mic, stand]) => {
        const was = old.find((c) => c.name === name) || (WAS[name] && old.find((c) => c.name === WAS[name]));
        if (was) return Object.assign(was, { name });
        return { id: uid('c'), itemId: it.id, name, mic: mic || '', stand: stand || '', notes: '' };
      });
      state.channels = state.channels.filter((c) => c.itemId !== it.id);
      state.channels.splice(at < 0 ? state.channels.length : at, 0, ...fresh);
    }
  }
  function kitDialog(it) {
    const d = $('dlgKit');
    $('kitDlgTitle').textContent = 'Set Up the ' + getDef(it.ref).name.replace(/\b[a-z]/g, (c) => c.toUpperCase());
    $('kitDlgBody').innerHTML = kitSetupForm(kitOpts(it), 'kd');
    // two kick drums have a pedal each, so the double pedal tick goes
    const kicks = $('kdKicks');
    if (kicks) kicks.onchange = () => ($('kdDoubleRow').hidden = kicks.value === '2');
    $('kitDlgOk').onclick = () => { applyKit(it, readKitForm('kd')); d.close(); commit(); };
    d.showModal();
  }
  function kitSetupPanel(it) {
    return `<h3>Kit set-up</h3>${kitSetupForm(kitOpts(it), 'pk')}`;
  }

  // Mixing desks: on a table, or on a single or double 12U flight case (Mike, 16 Dec)
  const DESK_MOUNTS = [['table', 'On a table'], ['rack1', 'On a single 12U flight case'], ['rack2', 'On a double 12U flight case'], ['none', 'On its own (no stand)']];
  // the photo desks and the drawn consoles: both can sit on a table or a rack case
  const isDesk = (def) => def.model === 'deskphoto' || def.model === 'console';
  function deskMountOf(it, def) {
    const o = { ...(def.mo || {}), ...(it.mo || {}) };
    return o.mount || (o.table ? 'table' : 'none');
  }
  // Crowd barriers (Mike, 23 Dec): chosen from the Stage section. A straight
  // run goes along the front edge, a set distance off, across the stage plus a
  // metre extension each side, built from 1 m sections. Corners and special
  // pieces are placed once, at the middle of the front edge.
  const M_IN = 39.3701;
  const RUN_KINDS = new Set(['barrier', 'barrier-gate', 'barrier-snake-100', 'barrier-snake-50']);
  const barrierOpts = () => state.barrier || (state.barrier = { type: 'barrier', follow: true, gap: 1.2, extR: 0, extL: 0 });
  // The stage's front edge as a line running left to right (x rising), for the
  // shape the stage is drawn in. Straight shapes are one segment; the oval and
  // curved front are sampled so the barrier can follow the curve.
  function stageFrontLine(st) {
    const { w, d, shape } = st;
    if (shape === 'ellipse') {
      const pts = [];
      for (let k = 0; k <= 48; k++) { const t = Math.PI * (k / 48); pts.push({ x: w / 2 + (w / 2) * Math.cos(t), y: d / 2 + (d / 2) * Math.sin(t) }); }
      return pts.reverse(); // the arc runs from x = w back to 0, so flip it
    }
    if (shape === 'curvedfront') {
      const pts = [];
      for (let k = 0; k <= 48; k++) {
        const u = k / 48;
        // quadratic from (w, 0.8d) through (w/2, 1.2d) to (0, 0.8d), as stagePath draws it
        pts.push({ x: (1 - u) * (1 - u) * w + 2 * (1 - u) * u * (w / 2) + u * u * 0, y: (1 - u) * (1 - u) * 0.8 * d + 2 * (1 - u) * u * 1.2 * d + u * u * 0.8 * d });
      }
      return pts.reverse();
    }
    return [{ x: 0, y: d }, { x: w, y: d }];
  }
  // Barrier sections along the front edge, a set distance off, plus the
  // extensions past each end. Each section runs from one point on the offset
  // line to the next, so neighbours share their ends exactly (no gaps).
  // ---- Barrier runs as chains --------------------------------------------
  // Every barrier piece is 1 m (BAR_LEN). A run is a chain: piece k+1 starts where
  // piece k ends, and the heading turns by the average of the two pieces' turns,
  // so the joint faces match on both sides. A straight piece turns 0, a Vario turns
  // its bend, a corner base turns 180 minus its interior angle. Each run keeps its
  // start point and heading (state.barrierRuns), and every change walks the whole
  // run again, so the pieces stay joined.
  const BAR_LEN = 39.37;
  const barRad = (deg) => (deg * Math.PI) / 180;
  const barMo = (it) => ({ ...(getDef(it.ref).mo || {}), ...(it.mo || {}) });
  const barTurn = (it) => {
    const mo = barMo(it);
    if (mo.kind === 'vario') return +mo.bend || 0;
    if (mo.kind === 'flex') return 180 - (+mo.bend || 90);
    if (mo.kind === 'fixed') return +mo.bend || 0; // fixed corners turn the run by their named angle
    return 0;
  };
  const runItems = (runId) => state.items.filter((i) => i.run === runId).sort((a, b) => a.runIdx - b.runIdx);
  // lay the pieces end to end from a start point and heading; returns the end point
  function barrierWalk(items, S, H) {
    let sx = S.x, sy = S.y, h = H;
    items.forEach((it, k) => {
      const t = barTurn(it), tn = k + 1 < items.length ? barTurn(items[k + 1]) : 0;
      const hr = barRad(h), tr = barRad(t), w = it.w;
      const c = w * Math.cos(tr / 2);
      const ux = Math.cos(hr), uy = Math.sin(hr), nx = -uy, ny = ux;
      const mx = sx + (c / 2) * ux, my = sy + (c / 2) * uy;
      const k2 = (w / 2) * Math.sin(tr / 2); // the hinge sits this far off the chord (zero for straight)
      if (!it.lock) { it.x = mx - k2 * nx; it.y = my - k2 * ny; it.rot = h; }
      sx += c * ux; sy += c * uy;
      h += (t + tn) / 2;
    });
    return { x: sx, y: sy };
  }
  // the start point of one piece's chord, from where it sits now
  function barrierStartOf(it) {
    const hr = barRad(it.rot), tr = barRad(barTurn(it)), w = it.w;
    const ux = Math.cos(hr), uy = Math.sin(hr), nx = -uy, ny = ux;
    const c = w * Math.cos(tr / 2), k2 = (w / 2) * Math.sin(tr / 2);
    const mx = it.x + k2 * nx, my = it.y + k2 * ny;
    return { x: mx - (c / 2) * ux, y: my - (c / 2) * uy };
  }
  function relinkRun(runId) {
    const rec = state.barrierRuns && state.barrierRuns[runId];
    const items = runItems(runId);
    if (rec && items.length) barrierWalk(items, rec.S, rec.H);
  }
  function barrierLastRun() {
    const ids = state.items.filter((i) => i.run && state.barrierRuns && state.barrierRuns[i.run]).map((i) => i.run);
    return ids.length ? ids[ids.length - 1] : null;
  }
  function newRunId() {
    state.barrierRuns = state.barrierRuns || {};
    return uid('r');
  }
  // add one piece to the end of a run (links on); returns the new item
  function barrierAppendPiece(runId, type) {
    const def = getDef(type), rec = state.barrierRuns[runId];
    const items = runItems(runId);
    const it = makeItem(type, 0, 0, { w: BAR_LEN, d: def.d, h: def.h, rot: 0, aspect: false, label: def.name.replace(/\s*\(.*\)$/, ''), showLabel: false, run: runId, runIdx: items.length ? items[items.length - 1].runIdx + 1 : 0 });
    if ((def.mo || {}).kind === 'vario') it.mo = { bend: 0 }; // straight until its angle is set
    barrierWalk(items.concat([it]), rec.S, rec.H);
    return it;
  }
  // add one piece to the start of a run (links on before it); returns the new item
  function barrierPrependPiece(runId, type) {
    const def = getDef(type), rec = state.barrierRuns[runId];
    const items = runItems(runId);
    const first = items[0];
    const it = makeItem(type, 0, 0, { w: BAR_LEN, d: def.d, h: def.h, rot: 0, aspect: false, label: def.name.replace(/\s*\(.*\)$/, ''), showLabel: false, run: runId, runIdx: first.runIdx - 1 });
    if ((def.mo || {}).kind === 'vario') it.mo = { bend: 0 };
    // the new piece's heading is set so the joint turns by the average of the two pieces' turns
    const tNew = barTurn(it), tOld = barTurn(first);
    const H = rec.H - (tNew + tOld) / 2;
    const hr = barRad(H), c = BAR_LEN * Math.cos(barRad(tNew) / 2);
    const S = { x: rec.S.x - c * Math.cos(hr), y: rec.S.y - c * Math.sin(hr) };
    state.barrierRuns[runId] = { S, H };
    barrierWalk([it].concat(items), S, H);
    return it;
  }
  // the piece-card panel: links a new piece on at a run's end
  function barrierLinkPanel(it) {
    if (!it.run || !/^barrier/.test(it.ref)) return '';
    const items = runItems(it.run);
    if (!items.length) return '';
    const first = items[0].id === it.id, last = items[items.length - 1].id === it.id;
    if (!first && !last) return '';
    const type = barrierOpts().type;
    const name = shown(getDef(type).name.replace(/\s*\(.*\)$/, ''));
    return `<h3>Link on</h3><div class="btn-row">${last ? '<button data-act="barrierLinkEnd" class="primary">+ Add Barrier</button>' : ''}${first ? '<button data-act="barrierLinkStart">+ Add Barrier Before</button>' : ''}</div><p class="muted" style="font-size:12px">Adds a ${esc(name)} joined to this end of the run. Pick the type in Stage, Crowd barriers.</p>`;
  }
  // Follow-edge run: 1 m pieces along the stage's own front edge, joined. Where the front
  // turns, the piece is a Vario with the turn as its bend.
  function barrierRunPlace(def, b) {
    const st = state.stage;
    const off = Math.max(0, b.gap || 0) * M_IN + (def.d || 0) / 2; // run centre line, set distance off the front
    const line = stageFrontLine(st).slice();
    const unit = (p, q) => { const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1; return { x: dx / L, y: dy / L }; };
    const ext0 = Math.max(0, b.extR || 0) * M_IN, ext1 = Math.max(0, b.extL || 0) * M_IN;
    const a = line[0], a2 = line[1], z = line[line.length - 1], z2 = line[line.length - 2];
    const u0 = unit(a2, a), u1 = unit(z2, z);
    // extensions only when asked for: a zero-length extension would repeat the end point
    if (ext0 > 0) line.unshift({ x: a.x + u0.x * ext0, y: a.y + u0.y * ext0 });
    if (ext1 > 0) line.push({ x: z.x + u1.x * ext1, y: z.y + u1.y * ext1 });
    const nrm = (i) => {
      const t = unit(line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]);
      let nx = -t.y, ny = t.x; if (ny < 0) { nx = -nx; ny = -ny; }
      return { x: nx, y: ny };
    };
    const off2 = line.map((p, i) => { const nn = nrm(i); return { x: p.x + nn.x * off, y: p.y + nn.y * off }; });
    const cum = [0];
    for (let i = 1; i < off2.length; i++) cum.push(cum[i - 1] + Math.hypot(off2[i].x - off2[i - 1].x, off2[i].y - off2[i - 1].y));
    const L = cum[cum.length - 1];
    const n = Math.max(1, Math.round(L / BAR_LEN));
    const at = (sArc) => {
      let i = 1;
      while (i < cum.length - 1 && cum[i] < sArc) i++;
      const t = (sArc - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      return { x: off2[i - 1].x + (off2[i].x - off2[i - 1].x) * t, y: off2[i - 1].y + (off2[i].y - off2[i - 1].y) * t };
    };
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push(at((L * k) / n));
    const T = [];
    for (let k = 0; k < n; k++) T.push((Math.atan2(pts[k + 1].y - pts[k].y, pts[k + 1].x - pts[k].x) * 180) / Math.PI);
    const wrap = (v) => { let r = v % 360; if (r > 180) r -= 360; if (r <= -180) r += 360; return r; };
    const vdef = getDef('barrier-vario');
    const runId = newRunId();
    const items = [];
    for (let k = 0; k < n; k++) {
      const prev = k > 0 ? T[k - 1] : T[k], next = k < n - 1 ? T[k + 1] : T[k];
      const turn = wrap(next - prev) / 2;
      const isVario = Math.abs(turn) >= 2.5;
      const ref = isVario ? 'barrier-vario' : def.id;
      const dd = isVario ? vdef : def;
      const it = makeItem(ref, 0, 0, { w: BAR_LEN, d: dd.d, h: dd.h, rot: 0, aspect: false, label: dd.name.replace(/\s*\(.*\)$/, ''), showLabel: false, run: runId, runIdx: k });
      if (isVario) it.mo = { bend: Math.max(-60, Math.min(60, Math.round(turn * 10) / 10)) };
      items.push(it);
    }
    state.barrierRuns[runId] = { S: { x: pts[0].x, y: pts[0].y }, H: T[0] };
    barrierWalk(items, state.barrierRuns[runId].S, state.barrierRuns[runId].H);
    return items.map((i) => i.id);
  }
  // "+ Past stage right / left": one more straight 1 m section on that side of the last run.
  // Stage right is the run's first end when it was built along the front edge.
  function barrierExtend(side) {
    const run = barrierLastRun();
    if (!run) { barrierPlace(true); return; }
    const it = side === 'right' ? barrierPrependPiece(run, 'barrier') : barrierAppendPiece(run, 'barrier');
    sel = new Set([it.id]);
    commit();
    toast(`Added a straight section past stage ${side}.`);
  }
  function barrierPlace(newRun) {
    const b = barrierOpts();
    const st = state.stage;
    const def = getDef(b.type);
    const y0 = st.d + Math.max(0, b.gap || 0) * M_IN;
    sel = new Set();
    const last = newRun ? null : barrierLastRun();
    if (last) {
      // links on to the end of the last run
      const it = barrierAppendPiece(last, b.type);
      sel.add(it.id);
      toast('Linked on to the end of the barrier. Set a Vario or corner angle on its card.');
    } else if (RUN_KINDS.has(b.type) && b.follow) {
      const ids = barrierRunPlace(def, b);
      ids.forEach((id) => sel.add(id));
      toast(`Placed ${ids.length} barrier section${ids.length === 1 ? '' : 's'} along the front edge.`);
    } else {
      const it = makeItem(b.type, snapV(st.w / 2), snapY(y0 + def.d / 2), { w: BAR_LEN, d: def.d, h: def.h, aspect: false, label: def.name.replace(/\s*\(.*\)$/, ''), showLabel: false });
      if ((def.mo || {}).kind === 'vario') it.mo = { bend: 0 };
      const runId = newRunId();
      it.run = runId; it.runIdx = 0;
      state.barrierRuns[runId] = { S: barrierStartOf(it), H: it.rot };
      sel.add(it.id);
      toast('Placed. Set its angle on its card if it bends.');
    }
    commit();
  }
  function barrierPanel() {
    const b = barrierOpts();
    const kinds = SP.library.filter((d) => /^barrier/.test(d.id));
    const opts = kinds.map((d) => `<option value="${esc(d.id)}"${d.id === b.type ? ' selected' : ''}>${esc(shown(d.name))}</option>`).join('');
    return fold('stBarrier', 'Crowd barriers', `
      <p class="muted" style="font-size:12px;margin-top:0">Straight runs go along the front edge of the stage. Corners and special pieces are placed once: set their angle on their card.</p>
      <div class="row one"><label class="fld"><span class="lbl">Barrier</span><select id="cbType">${opts}</select></label></div>
      <label class="check"><input type="checkbox" id="cbFollow" ${b.follow ? 'checked' : ''}/> Follow the front edge of the stage</label>
      <div class="row one">${numField('cbGap', 'Distance from front', (b.gap || 0) * M_IN, { min: 0, step: U() === 'm' ? 0.1 : 0.5 })}</div>
      <div class="btn-row"><button data-act="barrierExtR">+ Past Stage Right</button><button data-act="barrierExtL">+ Past Stage Left</button></div>
      <div class="btn-row"><button data-act="barrierAdd" class="primary">+ Add Barrier</button> <button data-act="barrierNew">Start a New Run</button></div>
      <p class="muted" style="font-size:12px">Add barrier links on to the end of the last run. Changing a Vario or corner angle keeps the rest of the run joined.</p>`, false);
  }

  // Barrier pieces that bend (Vario, flex corner): pick the angle
  function barrierBendPanel(it, def) {
    const cur = (it.mo && it.mo.bend != null ? it.mo.bend : def.mo.bend);
    const [lo, hi, step] = def.bend;
    const opts = [];
    for (let a = lo; a <= hi; a += step) opts.push(a);
    if (cur != null && !opts.includes(cur)) opts.push(cur);
    opts.sort((x, y) => x - y);
    return `<h3>Angle</h3><div class="row one"><label class="fld"><span class="lbl">${def.mo.kind === 'flex' ? 'Corner angle' : 'Angle: + bends toward the audience, − toward the stage'}</span><select id="pBend"${it.lock ? ' disabled' : ''}>${opts.map((a) => `<option value="${a}"${a === cur ? ' selected' : ''}>${a > 0 && def.mo.kind !== 'flex' ? '+' : ''}${a}°</option>`).join('')}</select></label></div>`;
  }
  // how a guitar combo stands (Mike, 28 Dec): the model is in js/models/amps.js
  const AMP_STANCES = [['', 'Flat on the floor'], ['tilt', 'Tilted back'], ['stand', 'On a tilt stand'], ['case', 'Flat on a flight case'], ['casetilt', 'Tilted on a flight case']];
  const isCombo = (def) => /^combo-(blackface|ac30)$/.test(def.model) || (def.model === 'cab-generic' && !!(def.mo || {}).combo && def.mo.kind === 'acoustic');
  const stanceOf = (it) => (isCombo(getDef(it.ref)) && SP.models && SP.models.ampStance ? (it.mo || {}).stance || '' : '');
  function ampStancePanel(it) {
    const cur = stanceOf(it);
    return `<h3>Position</h3>
      <div class="row one"><label class="fld"><span class="lbl">The amp is</span><select id="pStance">${AMP_STANCES.map(([v, n]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  }
  const r2 = (v) => Math.round(v * 100) / 100;
  // the item's size goes by the amp and what it stands on; the amp's own size
  // is kept (scaled, if it was resized) so it comes back when it is put flat
  function setAmpStance(it, stance) {
    const size = SP.models.ampStance.size;
    const was = stanceOf(it), body = (it.mo || {}).body;
    let own = [it.w, it.h, it.d];
    if (was && Array.isArray(body)) {
      const all = size(was, ...body);
      own = [body[0] * (it.w / all[0]), body[1] * (it.h / all[1]), body[2] * (it.d / all[2])];
    }
    it.mo = { ...(it.mo || {}), stance, body: own.map(r2) };
    if (!stance) { delete it.mo.stance; delete it.mo.body; }
    [it.w, it.h, it.d] = (stance ? size(stance, ...own) : own).map(r2);
  }
  // Simplified: the amp as before, on the outline of its case if it has one
  function stanceArt(def, it, stance) {
    const A = SP.models.ampStance, own = (it.mo || {}).body || [it.w, it.h, it.d];
    const all = A.size(stance, ...own), kx = it.w / all[0], kz = it.d / all[2];
    const [w, h, d] = own, t = A.leant(h, d);
    // where the amp lies from front to back, as the model sets it
    const zp = stance === 'tilt' ? (t.back + 1 - t.front) / 2 : (t.back - t.front) / 2;
    const [z0, z1] = stance === 'case' ? [-d / 2, d / 2] : [zp - t.back, zp + t.front];
    const art = SP.drawArt(SP.art[def.art] ? def.art : 'amp', w * kx, (z1 - z0) * kz, it.o);
    const base = stance === 'case' || stance === 'casetilt' ? `<rect x="0.3" y="0.3" width="${f(it.w - 0.6)}" height="${f(it.d - 0.6)}" rx="1.2" fill="#fff" stroke="#111" stroke-width="0.6"/>` : '';
    return `${base}<g transform="translate(${f((it.w - w * kx) / 2)} ${f(it.d / 2 + z0 * kz)})">${art}</g>`;
  }

  // an 8×10 can lie on its side (Mike, 28 Dec), the head of a rig still on top
  const is810 = (def) => def.model === 'cab810' || def.model === 'bassrig';
  const sideOf = (it) => is810(getDef(it.ref)) && !!(it.mo || {}).side;
  function cabSidePanel(it) {
    const cur = sideOf(it) ? '1' : '';
    return `<h3>Position</h3>
      <div class="row one"><label class="fld"><span class="lbl">The cab is</span><select id="pCabSide">${[['', 'Standing up'], ['1', 'On its side']].map(([v, n]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  }
  function setCabSide(it, side) {
    if (side === sideOf(it)) return;
    // the width and the cab's height change places; a rig keeps its head
    const rig = getDef(it.ref).model === 'bassrig';
    if (rig) {
      if (side) [it.w, it.h] = [it.h * (48 / 58.5), it.w + it.h * (10.5 / 58.5)];
      else [it.w, it.h] = [it.h - it.w * (10.5 / 48), it.w * (58.5 / 48)];
    } else [it.w, it.h] = [it.h, it.w];
    it.w = r2(it.w);
    it.h = r2(it.h);
    it.mo = { ...(it.mo || {}), side: true };
    if (!side) delete it.mo.side;
  }

  function deskMountPanel(it, def) {
    const cur = deskMountOf(it, def);
    return `<h3>Desk stand</h3>
      <div class="row one"><label class="fld"><span class="lbl">The desk sits on</span><select id="pDeskMount">${DESK_MOUNTS.map(([v, n]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  }
  function setDeskMount(it, mount) {
    const def = getDef(it.ref);
    const MT = (SP.models && SP.models.deskMounts) || { table: { h: 30 }, rack1: { h: 27 }, rack2: { h: 27 }, none: { h: 0 } };
    const was = MT[deskMountOf(it, def)] || { h: 0 };
    const deskH = Math.max(4, it.h - was.h);
    it.mo = { ...(it.mo || {}), mount };
    it.h = deskH + (MT[mount] || { h: 0 }).h;
  }

  // External screens beside a desk (Mike, 27 Dec): left and right, each labelled
  const SCREEN_KINDS = [['', 'None'], ['overview', 'Overview'], ['plugins', 'Plugins'], ['record', 'Record'], ['rf', 'RF']];
  const screensOf = (it, def) => ({ ...((def.mo || {}).screens || {}), ...((it.mo || {}).screens || {}) });
  function deskScreenPanel(it, def) {
    if (/^lx-/.test((def.mo || {}).desk || '')) return ''; // lighting desks have their own screens
    const sc = screensOf(it, def);
    const pick = (id, label, v) => `<label class="fld"><span class="lbl">${label}</span><select id="${id}">${SCREEN_KINDS.map(([k, n]) => `<option value="${k}"${k === (v || '') ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
    return `<h3>External screens</h3><div class="row">${pick('pScreenL', 'Left screen', sc.l)}${pick('pScreenR', 'Right screen', sc.r)}</div>`;
  }
  function setScreen(it, side, kind) {
    const def = getDef(it.ref);
    const sc = { ...screensOf(it, def), [side]: kind };
    it.mo = { ...(it.mo || {}), screens: sc };
    if (!sc.l && !sc.r) delete it.mo.screens;
  }
  // where each screen stands on the plan, with its name
  function screenSpots(it) {
    const def = getDef(it.ref);
    if (!isDesk(def) || !SP.models || !SP.models.deskScreenAt) return [];
    const sc = screensOf(it, def);
    const at = SP.models.deskScreenAt(it.w, it.d);
    const t = (it.rot * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    return [['l', -1], ['r', 1]].filter(([k]) => sc[k]).map(([k, side]) => {
      const lx = (it.flip ? -side : side) * at.x, ly = at.z;
      return { x: it.x + lx * c - ly * s, y: it.y + lx * s + ly * c, name: SCREEN_KINDS.find((n) => n[0] === sc[k])[1] };
    });
  }

  // Drum kit look: shell finish, front head colour and a logo on the kick skin
  const KIT_FINISHES = [
    ['black', 'Piano black', '#0d0d0d'], ['white', 'Arctic white', '#f2efe6'], ['oyster', 'White pearl', 'linear-gradient(135deg,#f4f1ea,#d8d2c4,#f4f1ea)'],
    ['natural', 'Natural maple', '#e2b47a'], ['sparkle', 'Red sparkle', 'radial-gradient(#ff6a5c,#a3121b)'], ['#8b0f14', 'Wine red', '#8b0f14'],
    ['#d96a1e', 'Burnt orange', '#d96a1e'], ['gold', 'Gold', 'linear-gradient(135deg,#f5d77a,#a87c24)'], ['#0f5132', 'Racing green', '#0f5132'],
    ['blue', 'Royal blue', '#1b3f8a'], ['#4b1f6f', 'Purple', '#4b1f6f'], ['silver', 'Silver', 'linear-gradient(135deg,#f0f0f0,#8d8d92)'],
  ];
  const KIT_HEADS = [['#111111', 'Black'], ['#f3efe4', 'White'], ['#d8d8d0', 'Clear']];
  function kitLookPanel(it, def) {
    const o = { ...(def.mo || {}), ...(it.mo || {}) };
    const f = o.finish || 'black';
    const head = o.reso || '#111111';
    return `<h3>Drum kit look</h3>
      <div class="kit-swatches">${KIT_FINISHES.map(([v, n, bg]) => `<button class="kit-sw${v === f ? ' on' : ''}" data-act="kitFinish" data-v="${v}" title="${n}" style="background:${bg}"></button>`).join('')}</div>
      <p class="muted" style="font-size:12px;margin:2px 0 8px">${esc((KIT_FINISHES.find((x) => x[0] === f) || [0, 'Custom'])[1])}</p>
      <div class="row one"><label class="fld"><span class="lbl">Kick drum front head</span><select id="pKitHead">${KIT_HEADS.map(([v, n]) => `<option value="${v}"${v === head ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${headControls(o)}
      <div class="btn-row"><button data-act="kitLogo">${o.logo ? 'Replace Drum Skin Image' : 'Load Image for Drum skin'}</button>${o.logo ? '<button data-act="kitLogoRemove" class="danger">Remove</button>' : ''}</div>
      <p class="muted" style="font-size:12px;margin:0">The image goes on the kick drum's front head. See it on the drum in the 3D view.</p>`;
  }
  // The kick's front head with its picture: a round preview, and sliders for the
  // picture's size, stretch and place (Mike, 27 Dec: "so it fits").
  function headControls(o) {
    const skin = o.logo && state.skins && state.skins[o.logo];
    if (!skin) return '';
    const src = state.skinSrc && state.skinSrc[o.logo];
    if (src) headSource(src, (img) => setTimeout(() => showHeadFit(o.logoFit || headBox(img, 'fit'))));
    const slider = (k, label, min, max) => `<label class="kf-row"><span>${label}</span><input type="range" data-kfit="${k}" min="${min}" max="${max}" step="1"/><output></output></label>`;
    return `<img class="kit-head-prev" src="${skin}" alt="The kick drum's front head"/>${src ? `
      <div class="kit-fit">${slider('s', 'Size', 10, 300)}${slider('w', 'Width', 5, 300)}${slider('h', 'Height', 5, 300)}${slider('x', 'Left / right', -75, 75)}${slider('y', 'Up / down', -75, 75)}</div>
      <div class="btn-row"><button data-act="kitHeadFit" data-v="fit" title="The whole image, clear of the hoop">Fit</button><button data-act="kitHeadFit" data-v="fill" title="Cover the whole head, keeping the image's shape">Fill the Head</button><button data-act="kitHeadFit" data-v="stretch" title="Squash or stretch the image to the head exactly">Stretch to Fill</button></div>` : ''}`;
  }
  // where the picture sits, as fractions of the head's width; x and y from the middle
  function headBox(img, how) {
    if (how === 'stretch') return { w: 1, h: 1, x: 0, y: 0 };
    const a = img.naturalWidth / img.naturalHeight || 1;
    const long = how === 'fill' ? Math.max(a, 1 / a) : 0.684; // 'fit' keeps clear of the hoop
    return { w: a >= 1 ? long : long * a, h: a >= 1 ? long / a : long, x: 0, y: 0 };
  }
  const headSources = new Map(); // picture -> its decoded <img>
  function headSource(src, fn) {
    let img = headSources.get(src);
    if (!img) {
      img = new Image();
      img.src = src;
      headSources.set(src, img);
    }
    if (img.complete && img.naturalWidth) fn(img);
    else img.addEventListener('load', () => fn(img), { once: true });
  }
  function withHead(it, fn) {
    const o = it && it.mo, src = o && o.logo && state.skinSrc && state.skinSrc[o.logo];
    if (src) headSource(src, (img) => fn(img, o, src));
  }
  // the fit with one slider moved
  function dragHeadFit(o, img, el) {
    const b = { ...(o.logoFit || headBox(img, 'fit')) };
    const v = +el.value / 100, k = el.dataset.kfit;
    if (k === 's') {
      const f = v / Math.max(b.w, b.h);
      b.w *= f;
      b.h *= f;
    } else b[k] = v;
    return b;
  }
  // put the fit on the sliders (leaving the one being dragged where it is)
  function showHeadFit(fit, held) {
    const v = { s: Math.max(fit.w, fit.h), w: fit.w, h: fit.h, x: fit.x, y: fit.y };
    document.querySelectorAll('#inspectBody [data-kfit]').forEach((el) => {
      const k = el.dataset.kfit, n = Math.round(v[k] * 100);
      if (el !== held) el.value = n;
      el.nextElementSibling.textContent = k === 'x' || k === 'y' ? n : n + '%';
    });
  }
  // make the round skin picture: head colour with the picture placed on it
  function makeSkin(img, headHex, fit) {
    const S = 512;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = headHex || '#111111';
    g.fillRect(0, 0, S, S);
    const b = fit || headBox(img, 'fit');
    g.drawImage(img, S * (0.5 + b.x - b.w / 2), S * (0.5 + b.y - b.h / 2), S * b.w, S * b.h);
    return c.toDataURL('image/jpeg', 0.9);
  }
  function setSkin(it, src, head) {
    headSource(src, (img) => {
      state.skins = state.skins || {};
      const old = it.mo && it.mo.logo;
      const id = uid('skin');
      state.skins[id] = makeSkin(img, head, it.mo && it.mo.logoFit);
      state.skinSrc = state.skinSrc || {};
      state.skinSrc[id] = src;
      it.mo = { ...(it.mo || {}), logo: id };
      dropSkin(old);
      registerSkins();
      commit();
      renderAll();
    });
  }
  // a head picture nothing uses any more (undo keeps its own copy of the plot)
  function dropSkin(id) {
    if (!id || !state.skins || JSON.stringify([state.items, clipboard]).includes(`"${id}"`)) return;
    delete state.skins[id];
    if (state.skinSrc) delete state.skinSrc[id];
  }
  function keepSkin(url) {
    state.skins = state.skins || {};
    const have = Object.keys(state.skins).find((k) => state.skins[k] === url);
    if (have) return have;
    const id = uid('skin');
    state.skins[id] = url;
    return id;
  }
  // undo keeps copies of the plot, so a heavy picture is packed down first
  function lighter(url, img) {
    if (url.length < 350000 || !img) return url;
    const k = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const webp = c.toDataURL('image/webp', 0.86); // keeps a see-through background
    if (webp.startsWith('data:image/webp')) return webp;
    const png = c.toDataURL('image/png');
    return png.length < 700000 ? png : c.toDataURL('image/jpeg', 0.86);
  }
  function useRugDesign(it, d) {
    if (!d) return;
    SP.rugs.put(it, { ...d.rug, logo: d.picture ? keepSkin(d.picture) : null });
    registerSkins();
  }
  // the 3D models read skins from the same table as the desk photos
  function registerSkins() {
    SP.deskPhotos = SP.deskPhotos || {};
    Object.entries(state.skins || {}).forEach(([id, url]) => { if (!SP.deskPhotos['skin:' + id]) SP.deskPhotos['skin:' + id] = url; });
  }

  const worldNum = (k, label, inches, off) =>
    `<label class="fld"><span class="lbl">${label}</span><span class="unit-in"><input type="number" data-wf="${k}" step="${U() === 'm' ? 0.01 : 0.1}" value="${fmtNum(inches)}"${off ? ' disabled' : ''}/><span class="unit-tag">${unitTag()}</span></span></label>`;

  function marksSection() {
    const r = SP.stage.marks(state.stage), m = r.m;
    const steps = (unit, list) => list.map((v) => `<option value="${unit}:${v}"${m.unit === unit && m.step === v ? ' selected' : ''}>${v} ${unit}</option>`).join('');
    const tick = (id, on, label) => `<label class="check"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}/> ${label}</label>`;
    return `<h3>Stage markers</h3>
      ${tick('mkCentre', m.centre, 'Centre marker')}
      ${tick('mkLine', m.line, 'Centre line up the stage')}
      ${tick('mkDist', m.dist, 'Coloured markers either side of centre')}
      ${m.dist ? `<div class="row">
        <label class="fld"><span class="lbl">One every</span><select id="mkStep">${[['m', 'Metres', [1, 1.5, 2, 2.5, 3, 4, 5]], ['ft', 'Feet', [3, 4, 5, 6, 8, 10, 12, 16]]].filter(([k]) => !SP.units.lock || k === SP.units.lock).map(([k, name, list]) => `<optgroup label="${name}">${steps(k, list)}</optgroup>`).join('')}</select></label>
        <label class="fld"><span class="lbl">Markers each side</span><input type="number" id="mkN" min="0" max="60" step="1" value="${r.count}"/></label>
      </div>
      <p class="muted" style="font-size:12px;margin:0 0 6px">Up to ${r.fit} fit each side of this stage.</p>
      <p class="muted" style="font-size:12px;margin:0 0 4px">Colours from the centre outwards, then they repeat.</p>
      <div class="mk-cols">${m.cols.map((c, i) => `<input type="color" id="mkCol${i}" data-mk="${i}" value="${c}" aria-label="Marker colour ${i + 1}"/>`).join('')}<button data-act="mkLess" title="One colour fewer"${m.cols.length < 2 ? ' disabled' : ''}>−</button><button data-act="mkMore" title="One colour more"${m.cols.length >= 8 ? ' disabled' : ''}>+</button></div>
      ${tick('mkNums', m.nums, 'Write the distance at each marker')}` : ''}`;
  }

  function stagePanel() {
    const s = state.settings, st = state.stage;
    const bg = state.bg;
    const locked = allLocked();
    return `
      <div class="btn-row lock-all"><button data-act="lockAll" aria-pressed="${locked}">${padIcon(locked)} ${locked ? 'Unlock Everything' : 'Lock Everything'}</button></div>
      <h3>Stage size</h3>
      <div class="row">${numField('sWU', 'Upstage width', SP.stage.dims(st).wUp, { min: 1 })}${numField('sWD', 'Downstage width', SP.stage.dims(st).wDown, { min: 1 })}</div>
      <div class="row">${numField('sD', 'Depth', st.d, { min: 1 })}<span></span></div>
      <div class="row one"><label class="fld"><span class="lbl">Shape</span><select id="sShape">
        ${[['rect', 'Rectangle'], ['rounded', 'Rounded corners'], ['curvedfront', 'Curved front'], ['ellipse', 'Oval / round']].map(([v, n]) => `<option value="${v}"${SP.stage.dims(st).shape === v ? ' selected' : ''}>${n}</option>`).join('')}
      </select></label></div>
      <p class="muted" style="font-size:12px;margin:4px 0 2px">Rake: leave the heights the same for a flat stage.</p>
      <div class="row">${numField('sHU', 'Upstage height (3D)', SP.stage.dims(st).hUp, { min: 0 })}${numField('sHD', 'Downstage height (3D)', SP.stage.dims(st).hDown, { min: 0 })}</div>
      <p class="muted" style="font-size:12px;margin:6px 0 0">Risers, steps, thrusts and catwalks are in the next section down: <a role="button" tabindex="0" class="linkish" data-act="openStaging">Risers</a>.</p>
      ${marksSection()}
      ${fold('stGrid', 'Grid and snapping', `
      ${unitRow('stage')}
      <div class="row">
      <label class="fld"><span class="lbl">Grid squares</span><select id="sGridStep">${GRIDS[areaUnits('stage')].map(([v, n]) => `<option value="${v}"${Math.abs(gridSize() - v) < 0.01 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="fld"><span class="lbl">Snap step</span><select id="sSnapStep">${STEPS[areaUnits('stage')].map(([v, n]) => `<option value="${v}"${Math.abs(snapStep() - v) < 0.01 ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <label class="check"><input type="checkbox" id="sGrid" ${s.grid ? 'checked' : ''}/> Show grid</label>
      <label class="check"><input type="checkbox" id="sSnap" ${s.snap ? 'checked' : ''}/> Snap to the step</label>
      <p class="muted" style="font-size:12px;margin:2px 0 6px">Darker lines every ${areaUnits('stage') === 'm' ? 'metre and 5 m' : 'foot and 5 ft'}. The finest squares appear as you zoom in.</p>
      <div class="row one"><label class="fld"><span class="lbl">Rotation steps</span><select id="sRot">${[[1, 'Free (1°)'], [5, '5°'], [15, '15°'], [30, '30°'], [45, '45°'], [90, '90°']].map(([v, n]) => `<option value="${v}"${s.rotStep === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`, false)}
      ${fold('stLabels', 'Labels', `
      <label class="check"><input type="checkbox" id="sLabels" ${s.showLabels ? 'checked' : ''}/> Show item labels</label>
      <label class="check"><input type="checkbox" id="sChannels" ${s.showChannels ? 'checked' : ''}/> Show channel and monitor numbers</label>
      <label class="check"><input type="checkbox" id="sDims" ${s.showDims ? 'checked' : ''}/> Show stage dimensions</label>
      <div class="row one"><label class="fld"><span class="lbl">Label size</span><input type="range" id="sLabelSize" min="3" max="16" step="0.5" value="${s.labelSize}"/></label></div>`, false)}
      ${fold('stWorlds', 'Off-stage areas', `
      <p class="muted" style="font-size:12px;margin-top:0">Wings and worlds beside the stage, each with its own floor height. Drag them on the plot.</p>
      ${worlds().map((w) => `<div class="world-card" data-wid="${w.id}">
        <div class="row" style="grid-template-columns:1fr auto auto"><input data-wf="label" value="${esc(w.label)}"/>${lockButton('worldLock', w.lock, 'this area', w.id)}<button data-act="worldDel" data-id="${w.id}" class="danger" title="Remove">×</button></div>
        <div class="row three">${worldNum('w', 'Width', w.w, w.lock)}${worldNum('d', 'Depth', w.d, w.lock)}${worldNum('h', 'Height', w.h, w.lock)}</div>
        <div class="row">${worldNum('lx', 'Edge from stage right', w.x - w.w / 2, w.lock)}${worldNum('fy', 'Front edge from stage front', state.stage.d - w.y - w.d / 2, w.lock)}</div>
      </div>`).join('')}
      <div class="btn-row"><button data-act="worldAdd" data-kind="monitor">+ Monitor World</button><button data-act="worldAdd" data-kind="lighting">+ Lighting World</button><button data-act="worldAdd" data-kind="wingSR">+ SR Wing</button><button data-act="worldAdd" data-kind="wingSL">+ SL Wing</button><button data-act="worldAdd" data-kind="backwing">+ Upstage Back Wing</button><button data-act="worldAdd" data-kind="foh">+ FOH</button></div>`, worlds().length > 0)}
      ${fold('stBand', 'Custom backdrop (fabric, in front of the drape)', `
      <p class="muted" style="font-size:12px;margin-top:0">Your own backdrop picture, hung on fabric in front of the drape. It has a slight fabric wave. Set its size and where it stands.</p>
      ${bandPanel()}`, false)}
      ${fold('stBackdrop', 'Backdrop / Video Wall', `
      <p class="muted" style="font-size:12px;margin-top:0">A drape sits upstage. A video wall sits just in front of it. Tick either or both; each has its own size.</p>
      <label class="check"><input type="checkbox" id="setDrape" ${setd().drape ? 'checked' : ''}/> Drape (upstage)</label>
      <div class="row"><label class="fld"><span class="lbl">Drape material</span><select id="setMat">${Object.entries(DROP_MATS).map(([k, m]) => `<option value="${k}"${(setd().mat || 'black') === k ? ' selected' : ''}>${m[0]}</option>`).join('')}</select></label>${numField('setDW', 'Drape width', setd().drapeW || state.stage.w + 24, { min: 1 })}</div>
      <div class="row">${numField('setH', 'Drape height', setd().height, { min: 1 })}<span></span></div>
      <div class="lock-line"><label class="check"><input type="checkbox" id="setWall" ${setd().wall ? 'checked' : ''}/> Video wall</label>${setd().wall ? lockButton('wallLock', setd().wallLock, 'the video wall') : ''}</div>
      <div class="row">${numField('setWW', 'Wall width', setd().wallW || state.stage.w, { min: 1 })}${numField('setWH', 'Wall height', setd().wallH || 4 * IN_PER_M, { min: 1 })}</div>
      <div class="row">${numField('setWX', 'Wall centre, from stage right', setd().wallX != null ? setd().wallX : state.stage.w / 2, { min: 0, off: setd().wallLock })}${numField('setWB', 'Wall bottom, above the deck', (setd().wallB != null ? setd().wallB : 24), { min: 0, off: setd().wallLock })}</div>
      <div class="btn-row"><button data-act="backdropUpload">${setd().backdrop ? 'Replace Wall Picture' : 'Upload Wall Picture'}</button>${setd().backdrop ? '<button data-act="backdropRemove" class="danger">Remove Picture</button>' : ''}</div>
      ${setd().backdrop ? `<img class="logo-prev" src="${setd().backdrop.img}" alt="Video wall picture"/>` : ''}
      <div class="row"><label class="fld"><span class="lbl">Picture fit</span><select id="setFit">${[['fit', 'Fit (whole picture, centred)'], ['fill', 'Fill (crop to cover)'], ['stretch', 'Stretch to the wall'], ['tile', 'Tile']].map(([v, n]) => `<option value="${v}"${setd().fit === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
`, false)}
      ${fold('stRig', 'Lighting rig', `
      <div class="check-grid">
        <label class="check"><input type="checkbox" id="rigUs" ${rig().us ? 'checked' : ''}/> Upstage truss</label>
        <label class="check"><input type="checkbox" id="rigMs" ${rig().ms ? 'checked' : ''}/> Mid-stage truss</label>
        <label class="check"><input type="checkbox" id="rigDs" ${rig().ds ? 'checked' : ''}/> Downstage truss</label>
        <label class="check"><input type="checkbox" id="rigFront" ${rig().front ? 'checked' : ''}/> Front truss (FOH)</label>
      </div>
      <label class="check"><input type="checkbox" id="rigBeams" ${rig().beams ? 'checked' : ''}/> Light beams in the 3D view</label>
      <div class="row three">${numField('rigTrim', 'Trim height', rig().trim, { min: 1 })}<label class="fld"><span class="lbl">Lights per truss</span><input type="number" id="rigPer" min="2" max="16" step="1" value="${rig().perTruss}"/></label><label class="fld"><span class="lbl">Colour</span><select id="rigColour">${[['warm', 'Warm white'], ['cool', 'Cool white'], ['amber', 'Amber'], ['blue', 'Blue'], ['magenta', 'Magenta'], ['mixed', 'Mixed']].map(([v, n]) => `<option value="${v}"${rig().colour === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <p class="muted" style="font-size:12px;margin:0">A generic rig to make the stage picture; trim is measured from the stage deck.</p>`, false)}
      ${fold('stBg', 'Venue background', `
      <div class="row one"><label class="fld"><span class="lbl">Background behind the stage (3D)</span><select id="sVenueBg">${[['smoke', 'Dark smoke'], ['smoke2', 'Smoke (default)'], ['smoke3', 'Light smoke'], ['custom', 'Custom']].map(([v, n]) => `<option value="${v}"${(s.venueBg || 'smoke2') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${s.venueBg === 'custom' ? `<div class="row">${[['sVenueWall', 'Wall colour', s.venueWall || SP.venueColours.wall], ['sVenueSky', 'Sky colour', s.venueSky || SP.venueColours.sky]].map(([id, n, v]) => `<label class="fld"><span class="lbl">${n}</span><input type="color" data-swatches id="${id}" class="venue-colour" value="${esc(v)}"/></label>`).join('')}</div>` : ''}
      <p class="muted" style="font-size:12px;margin:0">Changes only the 3D view.</p>`, false)}
      ${barrierPanel()}`;
  }

  // Small "Are you sure?" pop-up for things that wipe a whole list.
  function areYouSure(text, yes, label = 'Clear all') {
    const d = $('dlgSure');
    $('sureText').textContent = text;
    $('sureYes').textContent = label;
    $('sureYes').onclick = () => { d.close(); yes(); };
    $('sureNo').onclick = () => d.close();
    d.showModal();
  }

  // the three dots a Channel List row is dragged by
  const GRIP_DOTS = '<svg viewBox="0 0 4 16" width="4" height="16" aria-hidden="true"><circle cx="2" cy="2" r="1.8"/><circle cx="2" cy="8" r="1.8"/><circle cx="2" cy="14" r="1.8"/></svg>';

  function inputsPanel() {
    const rows = state.channels
      .map((c, i) => {
        const it = c.itemId ? getItem(c.itemId) : null;
        const hl = it && sel.has(it.id) ? ' class="hl"' : '';
        return `<tr data-ch="${c.id}"${hl}><td class="grip"><button type="button" data-grip title="Drag to move" aria-label="Move channel ${i + 1}: drag, or press the up and down arrow keys">${GRIP_DOTS}</button></td><td class="num">${i + 1}</td>
        <td><input data-f="name" value="${esc(c.name)}" title="${esc(c.name)}" placeholder="Source"/></td>
        <td><input data-f="mic" value="${esc(c.mic)}" title="${esc(c.mic)}" placeholder="Mic / DI"/></td>
        <td><input data-f="stand" value="${esc(c.stand)}" title="${esc(c.stand)}" placeholder="Stand"/></td>
        <td class="meta">${c.group ? `<span class="ch-grp">${esc(c.group)}</span>` : ''}${it ? `<span class="src" data-pick="${it.id}">${esc(it.label || getDef(it.ref).name)}</span>` : ''}</td>
        <td class="act"><button data-rm title="Remove">×</button></td></tr>`;
      })
      .join('');
    return `<div class="h3-row"><h3>Channel List · ${state.channels.length} channel${state.channels.length === 1 ? '' : 's'}</h3>${state.channels.length ? '<button class="clear-all" data-act="clearChans">Clear All</button>' : ''}</div>
      ${state.channels.length ? `<table class="list ch-list"><thead><tr><th></th><th>#</th><th>Source</th><th>Mic/DI</th><th>Stand</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">Inputs appear here when you add mics, drums, amps, keys or DIs. You can also add them by hand.</p>'}
      <div class="btn-row"><button data-act="addinput">+ Add Input</button><button data-act="sortInputs" title="Order by position on stage, left to right">Order Left → Right</button><button data-act="chanUpload" title="Text PDF, Excel, CSV or TSV only, no photos or scans. Columns like Ch, Name, Mic, Stand, Stage Box, Patch and Colour are picked up. Undo puts the old list back.">Upload Channel List…</button>${state.channels.length ? '<button data-act="exportList" title="Excel, PDF or CSV">Export Channel &amp; Patch List…</button>' : ''}</div>`;
  }

  function monitorsPanel() {
    const rows = state.mixes
      .map((m, i) => {
        const it = m.itemId ? getItem(m.itemId) : null;
        return `<tr data-mx="${m.id}"><td class="num">${i + 1}</td>
        <td><input data-f="name" value="${esc(m.name)}" placeholder="Who is it for?"/>${it ? `<span class="src" data-pick="${it.id}">${esc(mixSummary(m, it))}</span>` : ''}</td>
        <td><input data-f="notes" value="${esc(m.notes)}" placeholder="What's in it"/></td>
        <td class="act"><button data-mv="-1">↑</button><button data-mv="1">↓</button><button data-rm>×</button></td></tr>`;
      })
      .join('');
    return `<h3>Monitor mixes · ${state.mixes.length}</h3>
      ${state.mixes.length ? `<table class="list"><thead><tr><th>#</th><th>Mix</th><th>Contents</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">Press Add mix to say who it is for, where it goes and which monitor. It lands on the plan, ready to drag. Monitors placed from Equipment add a mix too.</p>'}
      <div class="btn-row"><button data-act="addmix" class="primary">+ Add Mix</button></div>`;
  }
  function mixSummary(m, it) {
    const def = getDef(it.ref);
    const bits = [];
    if (m.loc) bits.push(m.loc);
    bits.push((m.pair ? 'Pair of ' : '') + def.name.replace(/\s*\(.*\)$/, ''));
    if (m.kind === 'iem') bits.push(m.stereo ? 'stereo' : 'mono');
    else if (m.amp) bits.push(m.amp === 'bi' ? 'bi-amp' : 'single amp');
    return bits.join(' · ');
  }

  // the people a venue needs to reach (Mike, 28 Dec): name, email and phone.
  // Each row: role, short name for the Show Pack cover, then the info keys.
  const CREW = [
    ['Production Manager', 'PM', 'pm', 'pmEmail', 'pmPhone'],
    ['FOH Engineer', 'FOH', 'foh', 'fohEmail', 'fohPhone'],
    ['Monitor Engineer', 'Monitors', 'monEng', 'monEmail', 'monPhone'],
    ['Tech', 'Tech', 'tech', 'techEmail', 'techPhone'],
  ];
  // the ones with something filled in
  const crew = () => CREW.map(([role, short, n, e, p]) => ({ role, short, name: state.info[n], email: state.info[e], phone: state.info[p] })).filter((c) => c.name || c.email || c.phone);
  const crewFields = () => CREW.map(([role, , n, e, p]) => {
    const box = (key, what, type) => `<input type="${type}" data-info="${key}" value="${esc(state.info[key] || '')}" placeholder="${what}" aria-label="${role}: ${what.toLowerCase()}" autocomplete="off"/>`;
    return `<div class="crew"><span class="lbl">${role}</span>${box(n, 'Name', 'text')}<div class="row">${box(e, 'Email', 'email')}${box(p, 'Phone', 'tel')}</div></div>`;
  }).join('');

  function infoPanel() {
    const i = state.info;
    return `
      <h3>Shown on the exported plot</h3>
      <div class="row one">${textField('iBand', 'Band / act name', i.band)}</div>
      <div class="row one">${textField('iTitle', 'Plot title', state.title, 'e.g. Summer tour 2027')}</div>
      <div class="row">${textField('iContact', 'Contact name', i.contact)}${textField('iPhone', 'Phone', i.phone)}</div>
      <div class="row">${textField('iEmail', 'Email', i.email)}<label class="fld"><span class="lbl">Date</span><input type="date" id="iDate" value="${esc(i.date || '')}"/></label></div>
      <div class="row one"><label class="fld"><span class="lbl">Notes for the venue / crew</span><textarea id="iNotes" rows="5" placeholder="Power, backline, hospitality, changeover time…">${esc(i.notes || '')}</textarea></label></div>
      <h3>Show day</h3>
      <div class="row one">${textField('iVenue', 'Venue', i.venue, 'e.g. The Roundhouse, London')}</div>
      <div class="row one">${textField('iSoundcheck', 'Soundcheck', i.soundcheck, 'e.g. 16:30')}</div>
      <h3>Crew contacts</h3>
      ${crewFields()}
      <p class="muted" style="font-size:12px;margin:0 0 6px">The venue, soundcheck and crew show on the Show Pack (Export).</p>
      <h3>Logo</h3>
      ${i.logo ? `<img class="logo-prev" src="${i.logo}" alt="Logo"/>` : ''}
      <div class="btn-row"><button data-act="logoUpload">${i.logo ? 'Replace Logo' : 'Upload Logo'}</button>${i.logo ? '<button data-act="logoRemove" class="danger">Remove</button>' : ''}</div>`;
  }

  // ---- Monitors (Mike, 23 Dec) ----------------------------------------------
  // "Add mix" asks what the mix is (number, name, where it goes, single or
  // pair, bi-amped or single amp, which monitor) and puts it on the plan.
  // Monitor world holds the IEM racks, amp racks and the monitor desk.
  const MON_KINDS = [
    ['wedge', 'Wedge', (d) => d.art === 'wedge' || d.art === 'wedge2' || /wedge/i.test(d.name)],
    ['iem', 'In-ears (IEM)', (d) => /iem|bodypack/.test(d.art) || /in-ear/i.test(d.name)],
    ['sidefill', 'Side fill', (d) => /side ?fill/i.test(d.name)],
    ['drumfill', 'Drum fill', (d) => /drum ?fill/i.test(d.name)],
    ['other', 'Other speaker', () => true],
  ];
  const monKindOf = (d) => (MON_KINDS.find(([, , t]) => t(d)) || MON_KINDS[4])[0];
  // `using` is a mix's present model: it stays in the list even if it is an old copy
  const monModels = (kind, using) => SP.library.filter((d) => d.mon && (!d.old || d.id === using) && (kind === 'other' ? !['wedge', 'iem', 'sidefill', 'drumfill'].includes(monKindOf(d)) : monKindOf(d) === kind));
  const MON_SPOTS = ['DSR', 'DSC', 'DSL', 'MSR', 'MSC', 'MSL', 'USR', 'USC', 'USL', 'Drums', 'Keys', 'Off SR', 'Off SL'];
  const ampChannels = (m) => (m.kind === 'iem' ? 0 : (m.amp === 'bi' ? 2 : 1) * (m.pair ? 2 : 1));

  function mixForm(m) {
    const kinds = MON_KINDS.map(([v, n]) => `<option value="${v}"${m.kind === v ? ' selected' : ''}>${n}</option>`).join('');
    const models = monModels(m.kind, m.model).map((d) => `<option value="${esc(d.id)}"${m.model === d.id ? ' selected' : ''}>${esc(d.name)}</option>`).join('');
    const iem = m.kind === 'iem';
    return `<div class="row"><label class="fld"><span class="lbl">Mix</span><input id="mxNum" value="Mix ${m.num}" disabled/></label>${textField('mxName', 'Name (who it is for)', m.name, 'e.g. Lead vocal')}</div>
      <div class="row"><label class="fld"><span class="lbl">Location</span><input id="mxLoc" list="mxSpots" value="${esc(m.loc || '')}" placeholder="e.g. DSC, Drums, Keys"/><datalist id="mxSpots">${MON_SPOTS.map((s) => `<option value="${s}">`).join('')}</datalist></label>
      <label class="fld"><span class="lbl">Type</span><select id="mxKind">${kinds}</select></label></div>
      <div class="row one"><label class="fld"><span class="lbl">Monitor</span><select id="mxModel">${models}</select></label></div>
      <div class="row">
        <label class="fld"><span class="lbl">${iem ? 'Mix' : 'How many'}</span><select id="mxPair">${iem ? `<option value="0"${!m.stereo ? ' selected' : ''}>Mono</option><option value="1"${m.stereo ? ' selected' : ''}>Stereo</option>` : `<option value="0"${!m.pair ? ' selected' : ''}>Single</option><option value="1"${m.pair ? ' selected' : ''}>Pair</option>`}</select></label>
        ${iem ? '<span></span>' : `<label class="fld"><span class="lbl">Amping</span><select id="mxAmp"><option value="single"${m.amp !== 'bi' ? ' selected' : ''}>Single amp (one channel each)</option><option value="bi"${m.amp === 'bi' ? ' selected' : ''}>Bi-amp (two channels each)</option></select></label>`}
      </div>`;
  }
  function readMixForm(m) {
    const v = (id) => ($(id) ? $(id).value : '');
    m.name = v('mxName').trim();
    m.loc = v('mxLoc').trim();
    const kind = v('mxKind') || m.kind;
    if (kind !== m.kind) { m.kind = kind; m.model = (monModels(kind)[0] || {}).id; return true; }
    m.model = v('mxModel') || m.model;
    if (m.kind === 'iem') { m.stereo = v('mxPair') === '1'; m.pair = false; } else { m.pair = v('mxPair') === '1'; m.amp = v('mxAmp') || 'single'; }
    return false;
  }
  function mixDialog() {
    const d = $('dlgMix');
    const m = { num: state.mixes.length + 1, name: '', loc: '', kind: 'wedge', model: (monModels('wedge')[0] || {}).id, pair: false, amp: 'single' };
    const draw = () => { $('mixDlgBody').innerHTML = mixForm(m); $('mxName') && $('mxName').focus(); };
    $('mixDlgBody').onchange = (e) => { if (e.target.id === 'mxKind' && readMixForm(m)) draw(); };
    $('mixDlgOk').onclick = () => { readMixForm(m); d.close(); placeMix(m); };
    draw();
    d.showModal();
  }
  const makeProbe = (ref) => { const d = getDef(ref); return { id: 'probe', ref, x: 0, y: 0, w: d.w, d: d.d, rot: 0 }; };
  // Where a monitor goes: in front of the named spot, facing the performer.
  function placeMix(m) {
    const def = getDef(m.model);
    if (!def || !m.model) return toast('Pick a monitor first.');
    const st = state.stage;
    // an unnamed fill is labelled plainly, and autoMixNames says which side it is
    const fill = m.kind === 'drumfill' ? 'Drum fill' : m.kind === 'sidefill' ? 'Side fill' : '';
    const name = m.name || fill || def.name;
    // "Drums" and "Keys" find the kit or the keyboard even when it is called something else
    const loc = String(m.loc || '').toLowerCase();
    // a drum fill with no spot named still goes to the kit
    const byKind = /drum|kit/.test(loc) || (m.kind === 'drumfill' && !loc) ? state.items.find((i) => getDef(i.ref).model === 'drumkit' || getDef(i.ref).kitSetup) : /key|piano|synth/.test(loc) ? state.items.find((i) => getDef(i.ref).cat === 'Keys / Pianos') : null;
    const p = byKind ? { x: byKind.x, y: byKind.y, item: true } : posPoint(m.loc);
    const n = m.kind === 'iem' ? 1 : m.pair ? 2 : 1;
    const it0 = p && p.item ? state.items.find((i) => i.x === p.x && i.y === p.y) : null;
    let x = p ? p.x : st.w / 2, y = p ? p.y : st.d - def.d / 2 - 6;
    let rot = 0; // a wedge's speaker already faces upstage, towards whoever it is for
    let drummer = null;
    const facing = (ax, ay, b) => Math.round((Math.atan2(ax - b.x, b.y - ay) * 180) / Math.PI + 360) % 360;
    if (m.kind === 'drumfill' && it0) {
      // off the drummer's right hand, level with their seat and turned to face them
      const t = (it0.rot * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t);
      drummer = { x: it0.x + 0.2 * it0.d * s, y: it0.y - 0.2 * it0.d * c };
      // turned, its depth runs sideways; leave room for the kit's channel numbers
      const away = it0.w / 2 + def.d / 2 + 20;
      x = drummer.x - c * away;
      y = drummer.y - s * away;
      rot = facing(x, y, drummer);
    } else if (m.kind === 'sidefill') {
      // at the side of the stage, facing across it
      x = x <= st.w / 2 ? def.d / 2 + 6 : st.w - def.d / 2 - 6;
      y = p ? p.y : st.d * 0.45;
      rot = x < st.w / 2 ? 270 : 90;
    } else if (it0 && m.kind !== 'iem') {
      y = Math.min(st.d - def.d / 2 - 2, it0.y + it0.d / 2 + def.d / 2 + 8); // in front of them
    }
    const made = [];
    const put = (px, py, r) => {
      const it = makeItem(m.model, px, py, { label: name });
      it.rot = r;
      made.push(it);
    };
    if (m.kind === 'sidefill' && n === 2) {
      // a pair of side fills is one each side of the stage
      [[def.d / 2 + 6, 270], [st.w - def.d / 2 - 6, 90]].forEach(([px, r]) => {
        const one = { ...makeProbe(m.model), x: snapV(px), y: snapY(y), rot: r };
        freeSpot(one);
        put(one.x, one.y, r);
      });
    } else {
      // find room for the whole pair, then put the two side by side
      const gap = 3;
      const span = { ...makeProbe(m.model), x: snapV(x), y: snapY(y), rot, w: n * def.w + (n - 1) * gap };
      freeSpot(span);
      if (drummer) rot = facing(span.x, span.y, drummer);
      for (let k = 0; k < n; k++) {
        const off = n === 2 ? (k ? 1 : -1) * (def.w / 2 + gap / 2) : 0;
        const rad = (rot * Math.PI) / 180;
        put(span.x + off * Math.cos(rad), span.y + off * Math.sin(rad), rot);
      }
    }
    // makeItem added one mix per monitor; keep a single mix for the pair
    const ids = new Set(made.map((i) => i.id));
    state.mixes = state.mixes.filter((x2) => !ids.has(x2.itemId));
    const mix = { id: uid('m'), itemId: made[0].id, name, notes: '', loc: m.loc, kind: m.kind, pair: !!m.pair, stereo: !!m.stereo, amp: m.kind === 'iem' ? '' : m.amp, model: m.model };
    if (!m.name && fill) mix.auto = true;
    state.mixes.push(mix);
    made.slice(1).forEach((i) => (i.mixOf = mix.id));
    sel = new Set(made.map((i) => i.id));
    commit();
    toast(`Mix ${state.mixes.length} added${m.loc ? ' at ' + m.loc : ''}. Drag it wherever it goes.`);
  }

  // ---- IEM, RF and amp racks (Mike, 23 Dec) --------------------------------------
  // A rack is built in a pop-up: pick the case (1U to 24U, single or double
  // wide), then the gear in it. The units are the rack builder's own (so their
  // fronts, backs and depths match) and "half rack" ones sit two to a shelf.
  // [id, group, name, face, channels per unit, half width, rack units]
  const RACK_GEAR = [
    ['sh-adtq', 'Shure in-ears', 'Shure Axient Digital PSM ADTQ (4 mixes)', 'iem', 4, false, 1],
    ['sh-adtd', 'Shure in-ears', 'Shure Axient Digital PSM ADTD (2 mixes)', 'iem', 2, false, 1],
    ['sh-p10t', 'Shure in-ears', 'Shure PSM 1000 P10T (2 mixes)', 'iem', 2, false, 1],
    ['sh-p9t', 'Shure in-ears', 'Shure PSM 900 P9T (1 mix, half rack)', 'iem', 1, true, 1],
    ['sh-p3tr', 'Shure in-ears', 'Shure PSM 300 P3TR (1 mix, half rack)', 'iem', 1, true, 1],
    ['se-spectera', 'Sennheiser in-ears', 'Sennheiser Spectera base station (1U)', 'spectera', 16, false, 1],
    ['se-sr2050', 'Sennheiser in-ears', 'Sennheiser 2000 SR 2050 IEM (2 mixes)', 'iem', 2, false, 1],
    ['se-srg4', 'Sennheiser in-ears', 'Sennheiser ew IEM G4 SR IEM G4 (1 mix, half rack)', 'iem', 1, true, 1],
    ['se-srg3', 'Sennheiser in-ears', 'Sennheiser ew 300 IEM G3 SR 300 (1 mix, half rack)', 'iem', 1, true, 1],
    ['sh-pa821b', 'IEM antenna combiners', 'Shure PA821B combiner (8 into 1)', 'combiner', 8, false, 1],
    ['sh-pa421b', 'IEM antenna combiners', 'Shure PA421B combiner (4 into 1)', 'combiner', 4, false, 1],
    ['se-ac3200', 'IEM antenna combiners', 'Sennheiser AC 3200-II combiner (8 into 1)', 'combiner', 8, false, 1],
    ['se-ac41', 'IEM antenna combiners', 'Sennheiser AC 41 combiner (4 into 1, half rack)', 'combiner', 4, true, 1],
    ['sh-ad4q', 'Shure radio mic receivers', 'Shure Axient Digital AD4Q (4 channels)', 'rx', 4, false, 1],
    ['sh-ad4d', 'Shure radio mic receivers', 'Shure Axient Digital AD4D (2 channels)', 'rx', 2, false, 1],
    ['sh-ulxd4q', 'Shure radio mic receivers', 'Shure ULX-D ULXD4Q (4 channels)', 'rx', 4, false, 1],
    ['sh-ulxd4d', 'Shure radio mic receivers', 'Shure ULX-D ULXD4D (2 channels)', 'rx', 2, false, 1],
    ['sh-ulxd4', 'Shure radio mic receivers', 'Shure ULX-D ULXD4 (1 channel, half rack)', 'rx', 1, true, 1],
    ['sh-slxd4d', 'Shure radio mic receivers', 'Shure SLX-D SLXD4D (2 channels, half rack)', 'rx', 2, true, 1],
    ['sh-qlxd4', 'Shure radio mic receivers', 'Shure QLX-D QLXD4 (1 channel, half rack)', 'rx', 1, true, 1],
    ['se-em6000', 'Sennheiser radio mic receivers', 'Sennheiser Digital 6000 EM 6000 (2 channels)', 'rx', 2, false, 1],
    ['se-emdx4', 'Sennheiser radio mic receivers', 'Sennheiser EW-DX EM 4 Dante (4 channels)', 'rx', 4, false, 1],
    ['se-emdx2', 'Sennheiser radio mic receivers', 'Sennheiser EW-DX EM 2 (2 channels, half rack)', 'rx', 2, true, 1],
    ['se-emg4', 'Sennheiser radio mic receivers', 'Sennheiser ew 300/500 G4 EM (1 channel, half rack)', 'rx', 1, true, 1],
    ['sh-ua845', 'Antenna distribution', 'Shure UA845UWB antenna distribution', 'split', 5, false, 1],
    ['se-asa3000', 'Antenna distribution', 'Sennheiser ASA 3000 antenna splitter', 'split', 8, false, 1],
    ['se-asa1', 'Antenna distribution', 'Sennheiser ASA 1 antenna splitter', 'split', 4, false, 1],
    ['sh-axt600', 'Spectrum and control', 'Shure AXT600 spectrum manager', 'scan', 0, false, 1],
    ['g-switch', 'Spectrum and control', 'Network switch (1U)', 'switch', 0, false, 1],
    ['g-power', 'Power and other', 'Power distro (1U)', 'power', 0, false, 1],
    ['g-charger', 'Power and other', 'Battery charger shelf (2U)', 'charger', 0, false, 2],
    ['g-drawer', 'Power and other', 'Rack drawer (2U)', 'drawer', 0, false, 2],
    ['g-blank', 'Power and other', 'Blank or vent panel (1U)', 'blank', 0, false, 1],
  ];
  // brand names come out of the rack gear names too (Mike, 23 Dec); the model numbers stay
  const neutral = (x) => (SP.neutralName ? SP.neutralName(x) : x);
  RACK_GEAR.forEach((g) => { g[1] = neutral(g[1]); g[2] = neutral(g[2]); });
  const gearById = (id) => RACK_GEAR.find((g) => g[0] === id);
  const AMP_MODELS = [
    ['db-d80', 'd&b D80 (4 channels, 2U)', 4, 2],
    ['db-d40', 'd&b D40 (4 channels, 2U)', 4, 2],
    ['db-d20', 'd&b D20 (4 channels, 2U)', 4, 2],
    ['la-la12x', 'L-Acoustics LA12X (4 channels, 2U)', 4, 2],
    ['la-la8', 'L-Acoustics LA8 (4 channels, 2U)', 4, 2],
    ['la-la4x', 'L-Acoustics LA4X (4 channels, 2U)', 4, 2],
    ['la-la716', 'L-Acoustics LA7.16 (16 channels, 2U)', 16, 2],
    ['la-la716i', 'L-Acoustics LA7.16i (16 channels, 2U)', 16, 2],
    ['la-la116i', 'L-Acoustics LA1.16i (16 channels, 1U)', 16, 1],
    ['la-la2xi', 'L-Acoustics LA2Xi (4 channels, 1U)', 4, 1],
    ['ps-x8', 'Powersoft X8 (8 channels, 2U)', 8, 2],
    ['ps-x4', 'Powersoft X4 (4 channels, 1U)', 4, 1],
    ['lg-plm20000q', 'Lab.gruppen PLM 20000Q (4 channels, 2U)', 4, 2],
  ];
  AMP_MODELS.forEach((a) => { a[1] = neutral(a[1]); });
  // the rack builder unit each piece of preset equipment is
  const GEAR_REF = {
    'sh-adtq': 'iem-adtq', 'sh-adtd': 'iem-adtd', 'sh-p10t': 'iem-p10t', 'sh-p9t': 'iem-p9t', 'sh-p3tr': 'iem-p3t', 'se-spectera': 'spectera', 'se-sr2050': 'iem-sr2050', 'se-srg4': 'iem-srg4', 'se-srg3': 'iem-srg4',
    'sh-pa821b': 'pa821b', 'sh-pa421b': 'pa421b', 'se-ac3200': 'ac3200', 'se-ac41': 'ac41', 'sh-ad4q': 'rx-ad4q', 'sh-ad4d': 'rx-ad4d', 'sh-ulxd4q': 'rx-ulxd4q', 'sh-ulxd4d': 'rx-ulxd4d', 'sh-ulxd4': 'rx-ulxd4', 'sh-slxd4d': 'rx-slxd4dp', 'sh-qlxd4': 'rx-qlxd4',
    'se-em6000': 'rx-em6000', 'se-emdx4': 'rx-emdx4', 'se-emdx2': 'rx-emdx2', 'se-emg4': 'rx-emg4', 'sh-ua845': 'ua845', 'se-asa3000': 'asa3000', 'se-asa1': 'asa1', 'sh-axt600': 'axt600',
    'g-switch': 'net-switch', 'g-power': 'power-1u', 'g-charger': 'charger-shelf', 'g-drawer': 'drawer-2u', 'g-blank': 'blank-1u',
    'db-d80': 'amp-d80', 'db-d40': 'amp-d40', 'db-d20': 'amp-d20', 'la-la12x': 'amp-la12x', 'la-la8': 'amp-la8', 'la-la4x': 'amp-la4x', 'la-la716': 'amp-la716', 'la-la716i': 'amp-la716i', 'la-la116i': 'amp-la116i', 'la-la2xi': 'amp-la2xi', 'ps-x8': 'amp-x8', 'ps-x4': 'amp-x4', 'lg-plm20000q': 'amp-plm20000q',
  };
  const needAmpCh = () => state.mixes.reduce((s, m) => s + ampChannels(m), 0);
  const needIem = () => state.mixes.filter((m) => m.kind === 'iem').length;
  const RACK_ORDER = { combiner: 0, split: 0, iem: 1, spectera: 1, rx: 1, amp: 1, scan: 2, switch: 2, charger: 3, drawer: 4, blank: 5, power: 6 };

  // Lay a rack's equipment list out in its case, top to bottom.
  function rackBuild(r) {
    if (r.type === 'custom') {
      const b = SP.rackBuilder.build(r);
      return { total: b.total, cap: b.cap, bays: b.bays, over: b.over, mixes: 0, rxCh: 0, ampCh: 0, w: b.w, d: b.d, h: b.h, mo: b.mo };
    }
    const list = [];
    if (r.type === 'amp') {
      const a = AMP_MODELS.find((x) => x[0] === r.model) || AMP_MODELS[0];
      for (let i = 0; i < r.amps; i++) list.push({ ref: GEAR_REF[a[0]], kind: 'amp', n: a[2], o: 1 });
      if (r.power) list.push({ ref: 'power-1u', kind: 'power', n: 0, o: 6 });
    } else {
      (r.gear || []).forEach(([id, qty]) => {
        const g = gearById(id);
        if (!g) return;
        for (let i = 0; i < qty; i++) list.push({ ref: GEAR_REF[id], kind: g[3], n: g[4], o: RACK_ORDER[g[3]] ?? 3 });
      });
    }
    list.sort((a, b) => a.o - b.o);
    const cap = r.units;
    const bays = r.wide === 2 ? 2 : 1;
    const rows = [[], []];
    const used = [0, 0];
    let shelf = null; // one half-width unit with room beside it
    list.forEach((f) => {
      const u = SP.rackUnits.byId(f.ref);
      if (!u) return;
      if (u.half && shelf && shelf.h === u.u) {
        rows[shelf.bay].push({ r: f.ref, u: shelf.u, s: 1 });
        shelf = null;
        return;
      }
      const bay = bays === 2 && used[0] + u.u > cap ? 1 : 0;
      rows[bay].push({ r: f.ref, u: used[bay], s: 0 });
      shelf = u.half ? { bay, u: used[bay], h: u.u } : null;
      used[bay] += u.u;
    });
    const over = used[0] > cap || used[1] > cap;
    // a case too small for its equipment is drawn tall enough to show it all
    const tall = Math.max(cap, used[0], used[1]);
    const sp = SP.rackCase.spec(tall, bays, SP.rackCase.styleFor(cap));
    const sleeve = sp.style === 'sleeve';
    const sum = (...kinds) => list.reduce((s, f) => s + (kinds.includes(f.kind) ? f.n : 0), 0);
    return {
      total: used[0] + used[1], cap, bays, over, mixes: sum('iem', 'spectera'), rxCh: sum('rx'), ampCh: sum('amp'),
      ...caseSize(sp),
      mo: { open: true, custom: rows.slice(0, bays), sleeve, castors: !sleeve, units: tall, bays, colour: r.colour || 'black', rackD: undefined, rackRails: undefined },
    };
  }
  // a case's outside size in inches
  const caseSize = (sp) => ({ w: Math.round((sp.W / 25.4) * 100) / 100, d: Math.round((sp.D / 25.4) * 100) / 100, h: Math.round((sp.H / 25.4) * 100) / 100 });
  const rackTitle = (r) => (r.type === 'custom' ? 'Rack' : r.type === 'amp' ? 'Amp rack' : r.type === 'rf' ? 'RF rack' : 'IEM rack');
  function rackLabel(r, b) {
    if (r.type === 'custom') return r.name || (r.pb ? 'Playback Rack' : `RACK ${b.cap}U`);
    if (r.type === 'amp') return `AMPS ×${r.amps}`;
    if (r.type === 'rf') return `RF ${b.rxCh} ch`;
    return `IEM ${b.mixes}-way`;
  }
  function applyRack(it, r) {
    const b = rackBuild(r);
    const oldName = it.rack && it.rack.name;
    it.rack = r;
    it.w = b.w;
    it.d = b.d;
    it.h = b.h;
    it.mo = { ...(it.mo || {}), ...b.mo };
    delete it.mo.faces; // saves from before racks listed their units
    delete it.mo.faces2;
    const got = it.patch && it.patch.rack && rackInputs(r);
    if (got) Object.assign(it.patch, { ways: got.ways, split: got.split });
    if (!it.label || it.label === getDef(it.ref).name || it.label === oldName || /^(IEM \d|RF \d|AMPS ×|RACK \d+U$|Playback Rack$)/.test(it.label)) it.label = rackLabel(r, b);
    return b;
  }
  /* ----------------------------------------------------------- rack patch */

  // Rack patch (Mike, 29 Dec): for each line of a built rack, the rack's own
  // I/O or a multipin to another rack. it.rackPatch = { cable, rows }.
  // A rack's units in order, from the top
  const rackEntries = (it) => {
    const r = it.rack;
    const bays = r.type === 'custom' ? (r.bays || []).slice(0, r.wide === 2 ? 2 : 1) : rackBuild(r).mo.custom;
    return bays.flatMap((list) => list.filter(Boolean).slice().sort((a, b) => (a.u || 0) - (b.u || 0) || (a.s || 0) - (b.s || 0)));
  };
  // the other racks a multipin can run to, two of one name numbered
  function rackDests(it) {
    const seen = {};
    return state.items.filter((i) => (i.rack || i.patch) && i !== it).map((i) => {
      const name = i.label || getDef(i.ref).name;
      const n = (seen[name] = (seen[name] || 0) + 1);
      return { id: i.id, name: n > 1 ? `${name} (${n})` : name, patch: !!i.patch, io: !!i.rack && !i.rack.pb && SP.rackPatch.lines(rackEntries(i)).io.length > 0 };
    });
  }
  // the other rack's name, as the patch list and exports call it
  const rackName = (id) => { const i = getItem(id); return i ? i.label || getDef(i.ref).name : ''; };
  const planOf = (it, patch) => SP.rackPatch.plan(rackEntries(it), patch, state.items.filter((i) => (i.rack || i.patch) && i !== it).map((i) => i.id));
  // a rack's plan, its multipins numbered across the whole plot so that two
  // racks never both have an "LK1"
  function rackPlan(it, patch = it.rackPatch) {
    const plan = planOf(it, patch);
    const next = { lk: 0, ww: 0 };
    for (const i of state.items) {
      if (!i.rack || !(i === it || i.rackPatch)) continue;
      const pl = i === it ? plan : planOf(i, i.rackPatch);
      pl.start = {};
      pl.links.forEach((l) => { pl.start[l.to] = next[pl.cable]; next[pl.cable] += SP.rackPatch.connectors(l.n, pl.cable).count; });
      if (i === it) break;
    }
    return plan;
  }
  // line k (from 0) of a row, as a box and socket: "SD-Rack-3" or "LK1-3"
  function patchSocket(it, plan, r, k) {
    if (r.at) return { id: `rp:${it.id}:${r.at.box.key}`, name: r.at.box.name, socket: r.at.from + k, ways: r.at.box.ins, note: `In ${it.label}` };
    const id = r.to.slice(2);
    const at = SP.rackPatch.lineName(r.from + k, plan.cable, plan.start[id]);
    const ways = SP.rackPatch.connectors(plan.links.find((l) => l.to === id).n, plan.cable).size;
    return { id: `rp:${it.id}:${r.to}:${at.name}`, name: at.name, socket: at.socket, ways, note: `${it.label} to ${rackName(id)}` };
  }
  // where each of a rack's receiver channels is patched, in receiver order
  function rxSockets(it) {
    const plan = rackPlan(it);
    const out = [];
    plan.rows.filter((r) => r.type === 'rx').forEach((r) => {
      for (let k = 0; k < r.max; k++) out.push(r.to && k < r.n ? patchSocket(it, plan, r, k) : null);
    });
    return out;
  }
  const span = (a, b) => (a === b ? `${a}` : `${a}–${b}`);
  // where a row's lines go, in words
  function rowWhere(plan, r) {
    if (r.at) return `${r.at.box.name} ${r.at.side === 'ins' ? 'inputs' : 'outputs'} ${span(r.at.from, r.at.to)}`;
    if (!r.to.startsWith('r:')) return '';
    const start = plan.start[r.to.slice(2)];
    const a = SP.rackPatch.lineName(r.from, plan.cable, start), b = SP.rackPatch.lineName(r.from + r.n - 1, plan.cable, start);
    const at = r.n === 1 ? `${a.name} line ${a.socket}` : a.name === b.name ? `${a.name} lines ${a.socket}–${b.socket}` : `${a.name}-${a.socket} to ${b.name}-${b.socket}`;
    return `${at} ${r.dir === 'out' ? 'to' : 'from'} ${rackName(r.to.slice(2))}`;
  }
  // the whole patch of a rack in a line
  function rackPatchSays(plan) {
    const inBox = new Map();
    plan.rows.filter((r) => r.at).forEach((r) => inBox.set(r.at.box.name, (inBox.get(r.at.box.name) || 0) + r.n));
    const say = [...inBox].map(([name, n]) => `${n} line${n === 1 ? '' : 's'} on ${name}`);
    plan.links.forEach((l) => say.push(`${l.n} on ${SP.rackPatch.names(l.n, plan.cable, (plan.start || {})[l.to])} to ${rackName(l.to)}`));
    return say.join(', ') || 'Nothing patched';
  }
  // the patch as a table, for the rack drawings and the spreadsheet
  function rackPatchList(id) {
    const it = getItem(id);
    if (!it || !it.rack || !it.rackPatch) return null;
    const plan = rackPlan(it);
    const rx = state.channels.filter((c) => c.itemId === it.id && c.rx);
    let k = 0;
    const rows = [];
    plan.rows.forEach((r) => {
      let names = '';
      if (r.type === 'rx') {
        const mine = rx.filter((c) => { const at = c.rxk != null ? c.rxk : rx.indexOf(c); return at >= k && at < k + r.max; });
        names = mine.map((c) => c.name).join(', ');
        k += r.max;
      }
      if (r.to) rows.push({ name: r.name, dir: r.dir, n: r.n, names, where: rowWhere(plan, r) });
    });
    return { rows, says: rackPatchSays(plan), over: plan.over, cable: plan.cable === 'ww' ? 'Whirlwind MASS' : 'LK' };
  }
  function rackPatchPanel(it) {
    if (!SP.rackPatch.lines(rackEntries(it)).rows.length) return '';
    const plan = it.rackPatch && rackPlan(it);
    return `<h3>Rack Patch</h3>
      ${plan ? `<p class="muted rp-says">${esc(rackPatchSays(plan))}${plan.over.length ? ` <b class="rp-over">${esc(plan.over.join('. '))}.</b>` : ''}</p>` : ''}
      <div class="btn-row"><button data-act="rackPatch">${plan ? 'Edit Rack Patch…' : 'Rack Patch…'}</button></div>`;
  }
  // where a row's lines land, short: "in 1–4", "LK1 1–2"
  function shortWhere(plan, r) {
    if (r.at) return `${r.at.side === 'ins' ? 'in' : 'out'} ${span(r.at.from, r.at.to)}`;
    if (!r.to.startsWith('r:')) return '';
    const start = plan.start[r.to.slice(2)];
    const a = SP.rackPatch.lineName(r.from, plan.cable, start), b = SP.rackPatch.lineName(r.from + r.n - 1, plan.cable, start);
    return a.name === b.name ? `${a.name} ${span(a.socket, b.socket)}` : `${a.name}–${b.name}`;
  }
  function rackPatchDialog(it) {
    if (!it || !it.rack) return;
    const dests = rackDests(it);
    const start = SP.rackPatch.auto(rackEntries(it), dests);
    const had = it.rackPatch;
    // lines the saved patch doesn't know (a unit added since) start from the automatic one
    const p = { cable: had ? had.cable : eng().multi || 'lk', rows: {} };
    Object.entries(start).forEach(([k, v]) => (p.rows[k] = { ...(had && had.rows && had.rows[k] ? had.rows[k] : v) }));
    const d = $('dlgBuild');
    d.classList.add('dlg-patch');
    d.addEventListener('close', () => d.classList.remove('dlg-patch'), { once: true });
    const opt = (v, name, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(name)}</option>`;
    let ownOpen = null;
    const draw = () => {
      const plan = rackPlan(it, p);
      const tag = p.cable === 'ww' ? 'Whirlwind' : 'LK';
      // one line for each unit and direction: how many, where to, which sockets
      const row = (r, first, what) => {
        const own = !!r.box;
        const none = own ? 'Not on multipin' : r.type === 'rx' ? 'Stage Boxes' : r.preamp && r.dir === 'in' ? 'Mics' : 'Not patched';
        const choices = [opt('', none, r.to)]
          .concat(own ? [] : plan.io.filter((b) => (r.dir === 'out' ? b.ins : b.outs)).map((b) => opt('io:' + b.key, b.name, r.to)))
          .concat(dests.map((x) => opt('r:' + x.id, `${tag} ${r.dir === 'out' ? 'to' : 'from'} ${x.name}`, r.to)));
        const n = p.rows[r.key].n == null ? r.max : p.rows[r.key].n;
        return `<div class="rp-row${first ? ' first' : ''}"><span class="rp-name" title="${esc(what)}">${first ? esc(what) : ''}</span>
          <label class="rp-n" title="How many of ${r.max}"><input type="number" inputmode="numeric" min="0" max="${r.max}" value="${n}" data-rpn="${esc(r.key)}" aria-label="${esc(what)}: lines ${r.dir}, of ${r.max}"/>${r.dir}</label>
          <select data-rpto="${esc(r.key)}" aria-label="${esc(what)}: ${r.dir === 'out' ? 'goes to' : 'comes from'}">${choices.join('')}</select>
          <span class="rp-at muted">${esc(shortWhere(plan, r))}</span></div>`;
      };
      // the units in rack order, each one's lines together
      const list = (rows, name) => rows.map((r, i) => row(r, !i || rows[i - 1].unit !== r.unit, name(r))).join('');
      const units = list(plan.rows.filter((r) => !r.box), (r) => r.name.replace(/\s*\([^)]*\)/, ''));
      const sockets = plan.rows.filter((r) => r.box);
      if (ownOpen === null) ownOpen = sockets.some((r) => r.to);
      const own = sockets.length ? `<details class="rp-own"${ownOpen ? ' open' : ''}><summary>Rack I/O on multipin</summary>${list(sockets, (r) => (plan.io.find((b) => b.key === r.box) || r).name)}</details>` : '';
      $('buildBody').innerHTML = `<div class="rp-top"><span class="lbl">Multipin</span>
          <div class="rkb-views" role="group" aria-label="Multipin cable">${[['lk', 'LK'], ['ww', 'Whirlwind']].map(([v, t]) => `<button type="button" data-rpcable="${v}" class="${p.cable === v ? 'on' : ''}" aria-pressed="${p.cable === v}">${t}</button>`).join('')}</div>
          <button type="button" data-rpauto title="Into the rack’s own I/O while there is room, else out on a multipin">Auto Patch</button></div>
        <div class="rp-rows">${units}${own}</div>
        <p class="rk-sum${plan.over.length ? ' bad' : ''}">${esc(rackPatchSays(plan))}${plan.over.length ? `. ${esc(plan.over.join('. '))}.` : ''}</p>`;
      const det = $('buildBody').querySelector('.rp-own');
      if (det) det.addEventListener('toggle', () => (ownOpen = det.open));
    };
    $('buildTitle').textContent = `Rack Patch: ${it.label}`;
    $('buildIntro').textContent = '';
    $('buildBody').onchange = (e) => {
      const t = e.target;
      if (t.dataset.rpto) p.rows[t.dataset.rpto].to = t.value;
      else if (t.dataset.rpn) p.rows[t.dataset.rpn].n = Math.max(0, Math.round(+t.value) || 0);
      else return;
      draw();
    };
    $('buildBody').onclick = (e) => {
      const b = e.target.closest('[data-rpauto], [data-rpcable]');
      if (!b) return;
      if (b.dataset.rpcable) p.cable = b.dataset.rpcable;
      else Object.entries(start).forEach(([k, v]) => (p.rows[k] = { ...v }));
      draw();
    };
    $('buildOk').onclick = () => {
      d.close();
      eng(); // the multipins draw with the other runs
      const plan = rackPlan(it, p);
      if (plan.rows.some((r) => r.to)) it.rackPatch = p;
      else delete it.rackPatch;
      sel = new Set([it.id]);
      commit();
    };
    draw();
    d.showModal();
  }

  // Radio mic receivers in a rack come up on the channel list, one input for
  // each receive channel (Mike, 28 Dec). In the patch bay's own rack they are
  // home runs; in any other rack they patch like anything on stage.
  const RX_CHANNELS = SP.rackPatch.RX;
  function rxCount(r) {
    if (!r) return 0;
    if (r.type !== 'custom') return (r.gear || []).reduce((t, [id, qty]) => t + (RX_CHANNELS[GEAR_REF[id]] || 0) * qty, 0);
    return r.bays.slice(0, r.wide === 2 ? 2 : 1).flat().reduce((t, e) => t + (e ? RX_CHANNELS[typeof e === 'string' ? e : e.r] || 0 : 0), 0);
  }
  const nextRf = () => state.channels.reduce((n, c) => Math.max(n, +(/^RF (\d+)$/.exec(c.name || '') || [0, 0])[1]), 0) + 1;
  // a copied receiver channel takes the next free number
  const copyName = (c) => (c.rx && /^RF \d+$/.test(c.name) ? `RF ${nextRf()}` : c.name);
  // match the channel list to the receivers, after a rack is built or changed.
  // it.rx remembers how many it brought, so ones you delete stay deleted.
  function syncRx(it) {
    const want = rxCount(it.rack);
    const mine = state.channels.filter((c) => c.itemId === it.id && c.rx);
    const had = it.rx == null ? mine.length : it.rx;
    for (let k = had; k < want; k++) state.channels.push({ id: uid('c'), itemId: it.id, name: `RF ${nextRf()}`, mic: 'Wireless', stand: '', notes: '', rx: true, rxk: k });
    if (want < had) {
      const gone = new Set(mine.slice(want));
      state.channels = state.channels.filter((c) => !gone.has(c));
    }
    if (want || had) it.rx = want;
    if (want > had) toast(`${want - had} radio channel${want - had === 1 ? '' : 's'} added to the Channel List`);
  }
  const mwBounds = () => { const mw = monWorld(); return { x1: mw.x - mw.w / 2, y1: mw.y - mw.d / 2, x2: mw.x + mw.w / 2, y2: mw.y + mw.d / 2 }; };
  // Put a piece in monitor world, making monitor world first if there isn't one.
  function placeInMonWorld(ref, over = {}) {
    const mw = monWorld() || addWorld('monitor');
    const it = makeItem(ref, snapV(mw.x), snapY(mw.y), over);
    freeSpot(it, mwBounds());
    return it;
  }
  function newRack(type) {
    if (type === 'amp') return { type, model: 'db-d80', amps: Math.max(1, Math.ceil((needAmpCh() || 8) / 4)), units: 12, wide: 1, power: true };
    if (type === 'rf') return { type, units: 6, wide: 1, gear: [['sh-ad4q', 2], ['sh-ua845', 1], ['g-power', 1]] };
    return { type, units: 6, wide: 1, gear: [['sh-pa821b', 1], ['sh-p10t', Math.max(1, Math.ceil((needIem() || 8) / 2))], ['g-power', 1]] };
  }
  // PA arrays (Mike, 23 Dec): pick the box and count, a stereo pair or one stack, where the
  // stacks hang, and optional delays or side hangs. Positions are in inches internally.
  const PA_BOXES = [['k1', 'L-Acoustics K1'], ['k1sb', 'L-Acoustics K1-SB'], ['k2', 'L-Acoustics K2'], ['k3', 'L-Acoustics K3'], ['kara', 'L-Acoustics Kara II'], ['karaiii', 'L-Acoustics Kara IIi'], ['kiva', 'L-Acoustics Kiva II'], ['l1', 'L-Acoustics L1 / L1D'], ['l2', 'L-Acoustics L2 / L2D'], ['a15f', 'L-Acoustics A15 Focus'], ['a15w', 'L-Acoustics A15 Wide'], ['a10f', 'L-Acoustics A10 Focus'], ['a10w', 'L-Acoustics A10 Wide'], ['j8', 'd&b J8']];
  let paDef = null;
  function paBoxSize(kind) {
    return (SP.paBoxSize && SP.paBoxSize(kind)) || { w: 733, h: 252, d: 500 };
  }
  // where the array goes, in inches: round figures in whichever units are on show
  const paDefaults = () => (areaUnits('gear') === 'm'
    ? { H: 7.5 * IN_PER_M, off: 5 * IN_PER_M, front: 0, DH: 3.5 * IN_PER_M, DD: 12 * IN_PER_M }
    : { H: 300, off: 192, front: 0, DH: 144, DD: 480 });
  // what the window holds now, lengths in inches
  function readPa() {
    return inUnits('gear', () => {
      const dflt = paDefaults();
      const len = (id, key, min) => { const v = parseFloat($(id).value); return Number.isFinite(v) ? Math.max(min, fromDisp(v)) : dflt[key]; };
      const count = (id, d) => { const v = parseFloat($(id).value); return Math.round(Number.isFinite(v) ? Math.max(1, v) : d); };
      return {
        box: $('paBox').value, n: count('paN', 12), stereo: $('paStereo').value,
        H: len('paH', 'H', 12), off: len('paOff', 'off', 0), front: len('paFront', 'front', 0),
        delay: $('paDelay').value, dn: count('paDN', 4), DH: len('paDH', 'DH', 12), DD: len('paDD', 'DD', 0),
      };
    });
  }
  function drawPa(v) {
    inUnits('gear', () => {
      const opt = (list, cur) => list.map(([k, n]) => `<option value="${k}"${String(k) === String(cur) ? ' selected' : ''}>${n}</option>`).join('');
      const len = (id, label, inches, min = 0) => numField(id, label, inches, { min: U() === 'm' ? min * 0.3 : min, step: U() === 'm' ? 0.1 : 1 });
      const delays = [['none', 'None'], ['k1', 'K1 delay tower'], ['k2', 'K2 delay tower'], ['k3', 'K3 delay tower'], ['kara', 'Kara II delay tower'], ['side', 'Side hangs']];
      $('paBody').innerHTML = `<div class="units-bar">${SP.units.lock ? `<span class="muted" style="font-size:12px;margin-right:8px;align-self:center">${lockedTitle()}</span>` : ''}${unitSwitch('gear')}</div>
      <div class="row">
        <label class="fld"><span class="lbl">Box</span><select id="paBox">${opt(PA_BOXES, v.box)}</select></label>
        <label class="fld"><span class="lbl">Boxes in the array</span><input type="number" id="paN" min="1" max="24" value="${v.n}"/></label>
      </div>
      <div class="row">
        <label class="fld"><span class="lbl">Stereo system?</span><select id="paStereo">${opt([['yes', 'Yes: two stacks, left and right'], ['no', 'No: one stack']], v.stereo)}</select></label>
        ${len('paH', 'Bumper height', v.H, 1)}
      </div>
      <div class="row">
        ${len('paOff', 'Stacks from centre line', v.off)}
        ${len('paFront', 'From front edge', v.front)}
      </div>
      <h3>Delays or side hangs</h3>
      <div class="row">
        <label class="fld"><span class="lbl">Delay</span><select id="paDelay">${opt(delays, v.delay)}</select></label>
        <label class="fld"><span class="lbl">Boxes</span><input type="number" id="paDN" min="1" max="24" value="${v.dn}"/></label>
      </div>
      <div class="row">
        ${len('paDH', 'Height', v.DH, 1)}
        ${len('paDD', 'Tower distance out front', v.DD)}
      </div>
      <p class="muted" style="font-size:12px">A delay tower goes out front at the distance you set. Side hangs go on each side of the stage, up to ${U() === 'm' ? '5 m' : '16 ft'} back from the front edge, angled 45° out, with the same box as the array.</p>`;
    });
  }
  function openPaDialog(def) {
    paDef = def;
    drawPa({ box: def.mo.box || 'kara', n: def.mo.n || 12, stereo: 'yes', delay: 'none', dn: 4, ...paDefaults() });
    $('dlgPa').showModal();
  }
  $('paOk').addEventListener('click', () => {
    if (!paDef) return;
    const { box, n, stereo, H, off, front, delay, dn, DH: dh, DD } = readPa();
    const st = state.stage;
    const cx = st.w / 2;
    const y = st.d - front;
    const made = [];
    const short = (k) => (PA_BOXES.find(([v]) => v === k) || [k, k])[1].replace(/^L-Acoustics |^d&b /, '');
    const place = (x, yy, rot, k, cnt, h, what) => {
      const b = paBoxSize(k);
      made.push(makeItem(paDef.id, x, yy, { w: b.w, d: b.d, h, rot, label: `${what || short(k)} · ${cnt} boxes`, mo: { box: k, n: cnt, flown: true } }));
    };
    place(cx + off, y, 0, box, n, H);
    if (stereo === 'yes') place(cx - off, y, 0, box, n, H);
    if (delay === 'side') {
      const back = Math.min(5 * 39.37, st.d / 2);
      place(st.w, st.d - back, -45, box, dn, dh, 'Side hang');
      place(0, st.d - back, 45, box, dn, dh, 'Side hang');
    } else if (delay !== 'none') {
      place(cx, st.d + DD, 0, delay, dn, dh, `${short(delay)} delay`);
    }
    sel = new Set(made.map((i) => i.id));
    commit();
    $('dlgPa').close();
  });
  // The second stack, on the opposite side at the same distance from the centre line.
  function mirrorPa(src) {
    const st = state.stage;
    const it = makeItem(src.ref, st.w - src.x, src.y, { w: src.w, d: src.d, h: src.h, rot: -(src.rot || 0), mo: { ...(src.mo || {}) } });
    sel = new Set([it.id]);
    commit();
    return it;
  }
  function paPanel(it, def) {
    const mo = { ...((def && def.mo) || {}), ...(it.mo || {}) };
    if (!(mo.flown && mo.box)) return '';
    return `<h3>PA array</h3><p class="muted" style="font-size:12px;margin:0 0 6px">${esc(PA_BOXES.find(([k]) => k === mo.box)?.[1] || mo.box)} · ${mo.n || '?'} boxes</p><div class="btn-row"><button data-act="paMirror" title="Adds a second stack on the other side of the centre line, at the same distance">Mirror to Other Side</button></div>`;
  }

  // The rack pop-up. it = the rack being edited, or null for a new one.
  function rackDialog(type, it) {
    const r = clone(it ? it.rack : newRack(type));
    const d = $('dlgBuild');
    const opt = (list, cur) => list.map(([v, n]) => `<option value="${v}"${String(cur) === String(v) ? ' selected' : ''}>${n}</option>`).join('');
    const gearOpts = (cur) => {
      const groups = [...new Set(RACK_GEAR.map((g) => g[1]))].filter((g) => (r.type === 'rf' ? !/in-ears|combiners/i.test(g) : !/radio mic|distribution/i.test(g)));
      return groups.map((gr) => `<optgroup label="${esc(gr)}">${RACK_GEAR.filter((g) => g[1] === gr).map((g) => `<option value="${g[0]}"${g[0] === cur ? ' selected' : ''}>${esc(g[2])}</option>`).join('')}</optgroup>`).join('');
    };
    const draw = () => {
      const b = rackBuild(r);
      const caseRow = `<div class="row"><label class="fld"><span class="lbl">Case height</span><select data-rk="units">${opt(Array.from({ length: 24 }, (_, i) => [i + 1, `${i + 1}U${i + 1 <= 6 ? ' (sleeve)' : ''}`]), r.units)}</select></label>
        <label class="fld"><span class="lbl">Width</span><select data-rk="wide">${opt([[1, 'Single wide'], [2, 'Double wide']], r.wide)}</select></label></div>`;
      const used = `<p class="rk-sum${b.over ? ' bad' : ''}">${b.total}U of equipment in ${b.bays === 2 ? 'two ' + b.cap + 'U bays' : 'a ' + b.cap + 'U case'}${b.over ? '. That is too much: make the case taller or double wide.' : '.'}${r.type === 'iem' ? ` Covers ${b.mixes} in-ear mix${b.mixes === 1 ? '' : 'es'} (you have ${needIem()}).` : r.type === 'rf' ? ` ${b.rxCh} radio mic channel${b.rxCh === 1 ? '' : 's'}.` : ` ${b.ampCh} amp channels (your wedges and fills need ${needAmpCh()}).`}</p>`;
      if (r.type === 'amp') {
        $('buildBody').innerHTML = `${caseRow}
          <div class="row one"><label class="fld"><span class="lbl">Amplifier</span><select data-rk="model">${opt(AMP_MODELS.map((a) => [a[0], a[1]]), r.model)}</select></label></div>
          <div class="row"><label class="fld"><span class="lbl">How many</span><select data-rk="amps">${opt(Array.from({ length: 12 }, (_, i) => [i + 1, i + 1]), r.amps)}</select></label><span></span></div>
          <label class="check"><input type="checkbox" data-rk="power" ${r.power ? 'checked' : ''}/> Power distro (1U)</label>${used}`;
      } else {
        $('buildBody').innerHTML = `${caseRow}
          <table class="list rk-gear"><thead><tr><th>Equipment</th><th>How many</th><th></th></tr></thead><tbody>
          ${r.gear.map(([id, q], i) => `<tr><td><select data-gi="${i}">${gearOpts(id)}</select></td><td><input type="number" min="1" max="24" data-gq="${i}" value="${q}"/></td><td><button class="icon-btn" data-gdel="${i}" title="Remove">×</button></td></tr>`).join('')}
          </tbody></table>
          <div class="btn-row"><button data-gadd="1">+ Add Equipment</button></div>${used}`;
      }
    };
    $('buildTitle').textContent = (it ? 'Edit the ' : 'Add an ') + { iem: 'IEM Rack', rf: 'RF Rack', amp: 'Amp Rack' }[r.type];
    $('buildIntro').textContent = r.type === 'amp' ? 'Pick the amps and the case. The rack goes in monitor world.' : 'Pick the case, then add the equipment that goes in it. Half-rack units sit two to a shelf. The rack goes in monitor world.';
    $('buildBody').onchange = (e) => {
      const t = e.target;
      if (t.dataset.rk) r[t.dataset.rk] = t.type === 'checkbox' ? t.checked : /units|wide|amps/.test(t.dataset.rk) ? +t.value : t.value;
      if (t.dataset.gi) r.gear[+t.dataset.gi][0] = t.value;
      if (t.dataset.gq) r.gear[+t.dataset.gq][1] = Math.max(1, Math.min(24, +t.value || 1));
      draw();
    };
    $('buildBody').onclick = (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.gadd) r.gear.push([r.type === 'rf' ? 'sh-ad4q' : 'sh-p10t', 1]);
      else if (t.dataset.gdel) r.gear.splice(+t.dataset.gdel, 1);
      else return;
      draw();
    };
    $('buildOk').onclick = () => {
      d.close();
      let item = it;
      if (!item) item = placeInMonWorld(r.type === 'amp' ? 'rl-amprack' : 'iem-rack');
      const b = applyRack(item, r);
      syncRx(item);
      if (!it) freeSpot(item, mwBounds());
      sel = new Set([item.id]);
      commit();
      if (b.over) toast('The equipment needs more room than the case has. Open the rack again to change it.');
    };
    draw();
    d.showModal();
  }
  // The rack builder (Mike, 25 Dec): outboard, amps, radio and patching in any order.
  function openRackBuilder(it, file, opts) {
    const done = (target) => (r) => {
      let item = target;
      if (!item) {
        const x = snapV(view.x + wrap.clientWidth / view.s / 2), y = snapY(view.y + wrap.clientHeight / view.s / 2);
        item = makeItem('rack-custom', x, y);
        applyRack(item, r);
        freeSpot(item);
      } else applyRack(item, r);
      syncRx(item);
      const added = syncPb(item);
      sel = new Set([item.id]);
      commit();
      if (added) toast(`${added} playback ${added === 1 ? 'output' : 'outputs'} added to the Channel List`);
    };
    SP.rackBuilder.open(it ? it.rack : null, done(it), done(null), file, opts);
  }
  // the Playback Builder (Mike, 2 Jan 2027): the same window, for a playback rig
  const openPlaybackBuilder = () => openRackBuilder(null, null, { playback: true });
  // A playback rack's Output Patch is on the Channel List: one input for each
  // output, cabled like any other. it.pbOuts is what was written for each, so
  // ones you delete stay deleted, and your own changes stay until that output is
  // changed in the builder.
  function syncPb(it) {
    const had = it.pbOuts || {};
    const rows = it.rack && it.rack.pb ? SP.pbPatch.rows(it.rack) : [];
    if (!rows.length && !Object.keys(had).length) return 0;
    const mine = new Map(state.channels.filter((c) => c.itemId === it.id && c.pbOut).map((c) => [c.pbOut, c]));
    const now = {};
    let added = 0;
    rows.forEach((o, i) => {
      const next = { name: o.name || `Playback ${o.n}`, mic: o.di ? 'DI' : 'Line', notes: o.from };
      const c = mine.get(o.id), last = had[o.id];
      if (c) Object.keys(next).forEach((k) => { if (!last || next[k] !== last[k]) c[k] = next[k]; });
      else if (!last) {
        const ch = { id: uid('c'), itemId: it.id, name: next.name, mic: next.mic, stand: '', notes: next.notes, pbOut: o.id };
        // beside its neighbours on the list
        const before = rows.slice(0, i).reverse().map((p) => mine.get(p.id)).find(Boolean);
        const after = rows.slice(i + 1).map((p) => mine.get(p.id)).find(Boolean);
        const at = before ? state.channels.indexOf(before) + 1 : after ? state.channels.indexOf(after) : state.channels.length;
        state.channels.splice(at, 0, ch);
        mine.set(o.id, ch);
        added++;
      }
      now[o.id] = next;
    });
    state.channels = state.channels.filter((c) => !(c.itemId === it.id && c.pbOut && !now[c.pbOut]));
    // outputs moved about in the builder: the list follows, in the same places
    const order = Object.keys(now);
    if (order.filter((id) => had[id]).join() !== Object.keys(had).filter((id) => now[id]).join()) {
      const slots = state.channels.map((c, i) => (c.itemId === it.id && c.pbOut ? i : -1)).filter((i) => i >= 0);
      const moved = slots.map((i) => state.channels[i]).sort((a, b) => order.indexOf(a.pbOut) - order.indexOf(b.pbOut));
      slots.forEach((i, k) => (state.channels[i] = moved[k]));
    }
    if (order.length) it.pbOuts = now;
    else delete it.pbOuts;
    return added;
  }
  function customRackPanel(it) {
    const r = it.rack;
    const b = rackBuild(r);
    const count = new Map();
    r.bays.slice(0, b.bays).forEach((list) => list.forEach((e) => {
      const u = SP.rackUnits.byId(typeof e === 'string' ? e : e.r);
      if (!u) return;
      // a desk rack with its own choice of cards says which
      const fitted = String(u.id).includes('~') ? `: ${u.cards}` : '';
      const name = `${u.name}${e.b ? ' (back of rack)' : ''}${fitted}`;
      count.set(name, (count.get(name) || 0) + 1);
    }));
    const outs = r.pb ? SP.pbPatch.rows(r) : [];
    const patch = outs.length ? `<p class="muted" style="font-size:12px;margin:0 0 6px"><b>Output Patch</b><br/>${outs.map((o) => `${o.n}. ${esc(o.name || 'No name yet')}${o.from ? `, ${esc(o.from)}` : ''}`).join('<br/>')}</p>` : '';
    return `<h3>${esc(r.name || (r.pb ? 'Playback Rack' : 'Rack'))}</h3>
      <p class="muted" style="font-size:12px;margin:0 0 6px">${b.cap}U ${b.bays === 2 ? 'double wide' : b.mo.sleeve ? 'sleeve' : 'case'}, ${b.total}U used.<br/>${[...count].map(([n, q]) => `${q > 1 ? q + ' × ' : ''}${esc(n)}`).join('<br/>') || 'Empty.'}</p>
      ${patch}<div class="btn-row"><button data-act="rackEdit" class="primary">${r.pb ? 'Edit Playback Rack…' : 'Edit Rack…'}</button></div>`;
  }
  function rackPanel(it) {
    const r = it.rack;
    if (r.type === 'custom') return customRackPanel(it);
    const b = rackBuild(r);
    const lines = r.type === 'amp' ? [`${r.amps} × ${(AMP_MODELS.find((a) => a[0] === r.model) || AMP_MODELS[0])[1]}`, r.power ? 'Power distro' : ''] : r.gear.map(([id, q]) => `${q} × ${(gearById(id) || [, , id])[2]}`);
    return `<h3>${rackTitle(r)}</h3>
      <p class="muted" style="font-size:12px;margin:0 0 6px">${b.cap}U ${b.bays === 2 ? 'double wide' : b.cap <= 6 ? 'sleeve' : 'case'}, ${b.total}U used${b.over ? ' <b style="color:var(--danger)">(too full)</b>' : ''}.<br/>${lines.filter(Boolean).map(esc).join('<br/>')}</p>
      <div class="btn-row"><button data-act="rackEdit" class="primary">Edit Rack…</button></div>`;
  }

  // Patch bay (Mike, 23 Dec): a 12U XLR split rack on the plot. Every stage box
  // run starts from it. Right-click it for its properties, rotate it like any piece.
  // It can be one of your own racks instead (Mike, 28 Dec): any rack on the
  // plot with XLR splits, LK multipin or input panels in it. it.patch.rack
  // marks it and the rack stays as you built it. The runs go into the side of
  // it that the input panels are on.
  const PATCH_WAYS = [24, 32, 48, 56, 64, 72, 96];
  const SPLIT_TO = ['Front of house', 'Monitors', 'Broadcast', 'Recording', 'Analogue split', 'Spare'];
  const SPLIT_KINDS = [['iso', 'Transformer isolated'], ['active', 'Active (powered)'], ['passive', 'Passive (hard wired)']];
  const SPLIT_SHORT = { 'Front of house': 'FOH', Monitors: 'MON', Broadcast: 'BCAST', Recording: 'REC', 'Analogue split': 'ANALOG', Spare: 'SPARE' };
  const newPatch = () => ({ ways: 48, split: 2, kind: 'iso', to: ['Monitors', 'Front of house', 'Broadcast', 'Recording'] });
  const patchItem = () => state.items.find((i) => i.patch);
  // splitters and input panels in the catalogue: [inputs, ways it splits to]
  const PATCH_UNITS = { 'split-2u': [8, 3], 'split-6u': [24, 3], 'split-12u': [48, 3], 'lk-5': [60, 1], 'ww-w4': [112, 1], 'brk-an16i': [16, 1] };
  function unitInputs(ref) {
    if (PATCH_UNITS[ref]) return PATCH_UNITS[ref];
    // an I/O panel you built with XLR inputs or audio multipins on it
    const d = SP.customUnits && SP.customUnits.get(ref);
    if (!d || d.kind !== 'panel') return null;
    const n = d.modules.reduce((t, m) => t + (m.k === 'xlr-f' ? m.n : m.k === 'multi' ? 12 : m.k === 'multi-ww' ? 56 : 0), 0);
    return n ? [n, 1] : null;
  }
  // what a built rack offers as a patch bay: its inputs, how many ways it
  // splits, and whether the input panels are on the back rails
  function rackInputs(r) {
    if (!r || r.type !== 'custom' || !Array.isArray(r.bays)) return null;
    const tally = () => ({ n: 0, back: 0, right: 0 });
    const panel = tally(), split = tally();
    let outs = 1;
    r.bays.forEach((list, bay) => list.forEach((e) => {
      const got = e && unitInputs(typeof e === 'string' ? e : e.r);
      if (!got) return;
      const [n, ways] = got, t = ways > 1 ? split : panel;
      t.n += n;
      if (e.b) t.back += n;
      if (bay) t.right += n;
      outs = Math.max(outs, ways);
    }));
    if (!panel.n && !split.n) return null;
    // the multis plug into the input panels if it has any, else into the split
    const at = panel.n ? panel : split;
    return { ways: split.n || panel.n, split: outs, back: at.back * 2 > at.n, right: at.right * 2 > at.n };
  }
  const patchRacks = () => state.items.filter((i) => i.rack && rackInputs(i.rack));
  const inputsSay = (got) => `${got.ways} inputs on the ${got.back ? 'back' : 'front'}`;
  // the options of an "Existing racks" list; two with one name are numbered
  function rackChoices(cur, none) {
    const seen = {};
    return `<option value="">${esc(none)}</option>` + patchRacks().map((i) => {
      const n = (seen[i.label] = (seen[i.label] || 0) + 1);
      const got = rackInputs(i.rack);
      return `<option value="${i.id}"${i.id === cur ? ' selected' : ''}>${esc(i.label)}${n > 1 ? ` (${n})` : ''}, ${got.ways} in${got.split > 1 ? ', split' : ''}</option>`;
    }).join('');
  }
  // Only one patch bay. A rack of your own just stops being it. A split rack
  // made for the job comes off the plot, and XLRs you ran to it move across.
  function dropPatch(to) {
    state.items.filter((i) => i.patch && i !== to).forEach((old) => {
      if (old.rack) return void delete old.patch;
      (eng().xlr || []).forEach((run) => ['a', 'b'].forEach((k) => { if (run[k].item === old.id) run[k] = { item: to.id }; }));
      removeItems([old.id]);
    });
  }
  // make one of your racks the patch bay; keep: the split's kind and where each
  // output goes
  function usePatchRack(it, keep) {
    const got = rackInputs(it.rack);
    if (!got) return;
    const old = patchItem();
    const p = keep || (old && old.patch) || newPatch();
    const gone = old && old !== it && !old.rack;
    dropPatch(it);
    it.patch = { rack: true, ways: got.ways, split: got.split, kind: p.kind, to: p.to.slice() };
    toast(`${it.label} is the patch bay. Cables run into its ${got.back ? 'back' : 'front'}.${gone ? ' The 12U split rack came off the plot; Undo brings it back.' : ''}`);
  }
  // a new split rack is turned so its inputs look at the stage
  function facingStage(it) {
    const dx = state.stage.w / 2 - it.x, dy = state.stage.d / 2 - it.y;
    return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 90 : 270) : dy < 0 ? 180 : 0;
  }
  function patchBuild(p) {
    const faces = [];
    const panels = Math.ceil(p.ways / 16);
    for (let k = 0; k < panels; k++) faces.push({ kind: 'xlr', u: 1, n: 16, t: `IN ${k * 16 + 1}-${Math.min(p.ways, k * 16 + 16)}` });
    const outs = p.split > 1 ? p.split : 1;
    for (let k = 0; k < outs; k++) faces.push({ kind: 'multi', u: 1, n: Math.max(1, Math.min(4, Math.ceil(p.ways / 24))), t: p.split > 1 ? SPLIT_SHORT[p.to[k]] || 'SPLIT' : 'MULTI' });
    if (p.kind === 'active') faces.push({ kind: 'power', u: 1 });
    const used = faces.reduce((t, f) => t + f.u, 0);
    const cap = Math.max(12, used);
    while (faces.reduce((t, f) => t + f.u, 0) < cap) faces.push({ kind: 'blank', u: 1 });
    return { cap, used, ...caseSize(SP.rackCase.spec(cap, 1, 'shock')), mo: { open: true, faces, faces2: [], sleeve: false, castors: true, units: cap, bays: 1 } };
  }
  const patchLabel = (p) => `PATCH ${p.ways}${p.split > 1 ? ' · ' + p.split + '-WAY SPLIT' : ''}`;
  function applyPatch(it, p) {
    const b = patchBuild(p);
    it.patch = p;
    it.w = b.w; it.d = b.d; it.h = b.h;
    it.mo = { ...(it.mo || {}), ...b.mo };
    it.aspect = true;
    if (!it.label || it.label === getDef(it.ref).name || /^PATCH/.test(it.label)) it.label = patchLabel(p);
    return b;
  }
  function patchDialog(it) {
    const p = clone(it ? it.patch : newPatch());
    delete p.rack;
    // left from a rack of your own: the split rack comes in set sizes
    if (!PATCH_WAYS.includes(p.ways)) p.ways = 48;
    const racks = patchRacks();
    let pick = it && it.rack && rackInputs(it.rack) ? it.id : '';
    const d = $('dlgBuild');
    const opt = (list, cur) => list.map(([v, n]) => `<option value="${esc(String(v))}"${String(cur) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
    const goesTo = (n) => `<table class="list rk-gear"><thead><tr><th>Split</th><th>Goes to</th></tr></thead><tbody>${Array.from({ length: n }, (_, k) => `<tr><td>${k === 0 ? 'Direct (A)' : 'Split ' + 'ABCD'[k]}</td><td><select data-to="${k}">${opt(SPLIT_TO.map((v) => [v, v]), p.to[k])}</select></td></tr>`).join('')}</tbody></table>`;
    const draw = () => {
      const rack = racks.find((r) => r.id === pick);
      const got = rack && rackInputs(rack.rack);
      const choose = `<div class="row one"><label class="fld"><span class="lbl">Existing racks</span><select data-pk="rack"${racks.length ? '' : ' disabled'}>${rackChoices(pick, racks.length ? 'None, add a new split rack' : 'None yet')}</select></label></div>
        ${racks.length ? '' : '<p class="muted" style="font-size:12px;margin:0 0 10px">Build a rack with an XLR split, LK or input panel in the Rack Builder and it shows here.</p>'}`;
      if (rack) {
        $('buildBody').innerHTML = `${choose}${got.split > 1 ? goesTo(got.split) : ''}
          <p class="rk-sum">${esc(rack.label)}: ${inputsSay(got)}${got.split > 1 ? `, ${got.split}-way split` : ''}. The cables run into that side.</p>`;
        return;
      }
      const b = patchBuild(p);
      $('buildBody').innerHTML = `${choose}<div class="row"><label class="fld"><span class="lbl">Channels</span><select data-pk="ways">${opt(PATCH_WAYS.map((n) => [n, n + '-way']), p.ways)}</select></label>
        <label class="fld"><span class="lbl">Split</span><select data-pk="split">${opt([[1, 'No split'], [2, '2-way split'], [3, '3-way split'], [4, '4-way split']], p.split)}</select></label></div>
        ${p.split > 1 ? `<div class="row one"><label class="fld"><span class="lbl">Split type</span><select data-pk="kind">${opt(SPLIT_KINDS, p.kind)}</select></label></div>${goesTo(p.split)}` : ''}
        <p class="rk-sum">${b.cap}U split rack: ${Math.ceil(p.ways / 16)}U of XLR inputs${p.split > 1 ? ` and a multipin panel for each of the ${p.split} outputs` : ' and a multipin out'}.</p>`;
    };
    $('buildTitle').textContent = it ? 'Edit the Patch Bay' : 'Add a Patch Bay';
    $('buildIntro').textContent = 'Every Stage Box runs to it. Use one of your racks, or add a 12U split rack and drag it where it sits.';
    $('buildBody').onchange = (e) => {
      const t = e.target;
      if (t.dataset.pk === 'rack') pick = t.value;
      else if (t.dataset.pk) p[t.dataset.pk] = t.dataset.pk === 'kind' ? t.value : +t.value;
      if (t.dataset.to) p.to[+t.dataset.to] = t.value;
      draw();
    };
    $('buildBody').onclick = null;
    $('buildOk').onclick = () => {
      d.close();
      const rack = pick && getItem(pick);
      if (rack) {
        usePatchRack(rack, p);
        sel = new Set([rack.id]);
        commit();
        return;
      }
      // the split rack being edited, or a new one
      let item = it && !it.rack ? it : null;
      if (!item) {
        const mw = monWorld();
        const st = state.stage;
        // by monitor world if there is one, else downstage at the stage left edge
        item = mw ? makeItem('patch-split', snapV(mw.x - mw.w / 2 + 18), snapY(mw.y - mw.d / 2 + 18)) : makeItem('patch-split', snapV(st.w - 18), snapY(st.d - 24));
        dropPatch(item);
        item.rot = facingStage(item);
        if (mw) freeSpot(item, mwBounds());
      }
      applyPatch(item, p);
      sel = new Set([item.id]);
      commit();
    };
    draw();
    d.showModal();
  }
  function patchPanel(it) {
    const p = it.patch;
    const got = it.rack && rackInputs(it.rack);
    const what = it.rack
      ? (got ? `This rack: ${inputsSay(got)}${got.split > 1 ? `, ${got.split}-way split` : ''}` : 'This rack has no split, LK or input panel in it now')
      : `${p.ways}-way, ${p.split > 1 ? `${p.split}-way split (${esc((SPLIT_KINDS.find((k) => k[0] === p.kind) || SPLIT_KINDS[0])[1].toLowerCase())})` : 'no split'}`;
    const goes = p.split > 1 ? `<br/>${p.to.slice(0, p.split).map((t, k) => `${'ABCD'[k]}: ${esc(t)}`).join(' · ')}` : '';
    return `<h3>Patch bay</h3>
      <p class="muted" style="font-size:12px;margin:0 0 6px">${what}.${goes}<br/>Every Stage Box runs ${it.rack ? 'into that side' : 'into its front'}.</p>
      <div class="btn-row"><button data-act="patchEdit"${it.rack ? '' : ' class="primary"'}>Edit Patch Bay…</button>${it.rack ? '<button data-act="patchDel">Remove as Patch Bay</button>' : ''}</div>`;
  }

  // Monitor desk pop-up: which desk and what it sits on. It goes in the middle
  // of monitor world at 270°, its back to the stage (Mike, 23 Dec).
  const MON_DESK_MOUNTS = [['table', 'On a table'], ['amprack', 'On top of the amp rack'], ['rack1', 'On a single 12U flight case'], ['rack2', 'On a double 12U flight case'], ['none', 'On its own']];
  // the desk list in drop-down ranges, in library order
  function deskOptions(desks) {
    const order = (SP.subOrder && SP.subOrder['Mixing Desks']) || [];
    const at = (g) => { const i = order.indexOf(g); return i < 0 ? 999 : i; };
    const groups = [...new Set(desks.map((x) => x.sub || 'Other'))].sort((a, b) => at(a) - at(b));
    return groups.map((g) => `<optgroup label="${esc(g)}">${desks.filter((x) => (x.sub || 'Other') === g).map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</optgroup>`).join('');
  }
  function deskDialog() {
    const d = $('dlgBuild');
    const desks = SP.library.filter((x) => x.cat === 'Mixing Desks' && !x.rackPreset).sort((a, b) => (a.id === 'mon-desk' ? -1 : b.id === 'mon-desk' ? 1 : 0));
    $('buildTitle').textContent = 'Add the Monitor Desk';
    $('buildIntro').textContent = 'Pick the desk and what it sits on. It goes in the middle of monitor world, facing the stage.';
    $('buildBody').innerHTML = `<div class="row one"><label class="fld"><span class="lbl">Desk</span><select id="mdDesk">${deskOptions(desks)}</select></label></div>
      <div class="rk-mounts">${MON_DESK_MOUNTS.map(([v, n], i) => `<label class="check"><input type="radio" name="mdMount" value="${v}" ${i === 0 ? 'checked' : ''}/> ${n}</label>`).join('')}</div>`;
    $('buildBody').onchange = null;
    $('buildBody').onclick = null;
    $('buildOk').onclick = () => {
      d.close();
      const ref = $('mdDesk').value;
      const mount = (document.querySelector('input[name="mdMount"]:checked') || {}).value || 'table';
      const mw = monWorld() || addWorld('monitor');
      const amp = state.items.find((i) => i.rack && i.rack.type === 'amp' && inWorld(i, mw));
      const it = makeItem(ref, snapV(mw.x), snapY(mw.y), { label: getDef(ref).name.replace(/\s*\(.*\)$/, '') });
      it.rot = 270;
      if (isDesk(getDef(ref))) setDeskMount(it, mount === 'amprack' ? 'none' : mount);
      if (mount === 'amprack') {
        if (amp) { it.x = amp.x; it.y = amp.y; it.autoStack = true; }
        else toast('There is no amp rack in monitor world yet, so the desk is on the floor. Add an amp rack and drag the desk onto it.');
      }
      sel = new Set([it.id]);
      commit();
    };
    d.showModal();
  }
  function monGearPanel() {
    const mw = monWorld();
    const racks = (type) => state.items.filter((i) => i.rack && (i.rack.type || 'iem') === type);
    const row = (i) => { const b = rackBuild(i.rack); return `<tr><td><span class="src" data-pick="${i.id}">${esc(i.label || getDef(i.ref).name)}</span></td><td>${b.cap}U${b.bays === 2 ? ' ×2' : ''}${b.over ? ' <b style="color:var(--danger)">too full</b>' : ''}</td></tr>`; };
    const list = (type) => (racks(type).length ? `<table class="list"><tbody>${racks(type).map(row).join('')}</tbody></table>` : '');
    const desks = state.items.filter((i) => getDef(i.ref).cat === 'Mixing Desks' && mw && inWorld(i, mw));
    const cnt = (n) => (n ? ' · ' + n : '');
    return `
      ${fold('mIem', 'IEM racks' + cnt(racks('iem').length), `${list('iem')}<div class="btn-row"><button data-act="rackAdd" data-type="iem">+ Add IEM Rack</button></div>`)}
      ${fold('mRf', 'RF racks' + cnt(racks('rf').length), `${list('rf')}<div class="btn-row"><button data-act="rackAdd" data-type="rf">+ Add RF Rack</button></div>`)}
      ${fold('mAmp', 'Amp racks' + cnt(racks('amp').length), `${list('amp')}<div class="btn-row"><button data-act="rackAdd" data-type="amp">+ Add Amp Rack</button></div>`)}
      ${fold('mDesk', 'Monitor desk' + cnt(desks.length), `${desks.length ? `<table class="list"><tbody>${desks.map((i) => `<tr><td><span class="src" data-pick="${i.id}">${esc(i.label || getDef(i.ref).name)}</span></td></tr>`).join('')}</tbody></table>` : ''}<div class="btn-row"><button data-act="monDeskAdd">+ Add Monitor Desk</button></div>`)}`;
  }

  // Panel events
  // the drawer and the inspector card share one set of handlers
  const panel = {
    addEventListener: (type, fn) =>
      ['drawerBody', 'inspectBody'].forEach((id) => $(id).addEventListener(type, (e) => {
        // Duplicate, Select All of It and the like move the selection: the card goes with it
        keepProps = id === 'inspectBody' && propsFor !== null;
        try {
          return inUnits(id === 'inspectBody' ? 'item' : tab, () => fn(e));
        } finally {
          keepProps = false;
        }
      })),
  };
  panel.addEventListener('input', (e) => {
    const t = e.target;
    const it = sel.size === 1 ? getItem([...sel][0]) : null;
    const num = () => parseFloat(t.value);
    const ok = () => Number.isFinite(num());
    if (t.dataset.kfit) {
      withHead(it, (img, o) => {
        const fit = dragHeadFit(o, img, t);
        showHeadFit(fit, t);
        const prev = $('inspectBody').querySelector('.kit-head-prev');
        if (prev) prev.src = makeSkin(img, o.reso || '#111111', fit);
      });
      return;
    }
    if (/^mk/.test(t.id) && (t.dataset.mk != null || (t.id === 'mkN' && ok()))) markInput(t);
    if (/^pRug/.test(t.id)) {
      if (it && t.type === 'text') {
        SP.rugs.set(it, t);
        clearTimeout(rugTimer);
        rugTimer = setTimeout(renderScene, 350);
        pendingCommit = true;
      }
      return;
    }
    switch (t.id) {
      case 'pFill': if (it) it.o = { ...(it.o || {}), fill: t.value }; break;
      case 'pLabelCol': if (it) it.labelColour = t.value; break;
      case 'pTextCol': if (it) it.o = { ...(it.o || {}), textColor: t.value }; break;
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
      case 'pRot':
        if (it && ok()) {
          it.rot = ((num() % 360) + 360) % 360;
          const ptr = $('inspectBody').querySelector('.dial .ptr'); // the dial beside it follows
          if (ptr) ptr.style.transform = `rotate(${it.rot}deg)`;
        }
        break;
      case 'pDeskMount': if (it) setDeskMount(it, t.value); break;
      case 'pStance': if (it) setAmpStance(it, t.value); break;
      case 'pCabSide': if (it) setCabSide(it, t.value === '1'); break;
      case 'pStack': if (it) it.autoStack = t.checked; break;
      case 'pkKicks': case 'pkRack': case 'pkFloors': case 'pkCrashes': case 'pkRide': case 'pkChina': case 'pkSplash': case 'pkDouble': case 'pkLefty':
        if (it) applyKit(it, readKitForm('pk'));
        break;
      case 'pKitHead':
        if (it) {
          it.mo = { ...(it.mo || {}), reso: t.value };
          const lg = it.mo.logo, src = lg && state.skinSrc && state.skinSrc[lg];
          if (src) { setSkin(it, src, t.value); return; }
        }
        break;
      case 'sWU': case 'sWD': if (ok() && num() > 0) {
        const g = SP.stage.dims(state.stage);
        if (t.id === 'sWU') state.stage.wUp = fromDisp(num()); else state.stage.wDown = fromDisp(num());
        state.stage.wUp = isFinite(state.stage.wUp) ? state.stage.wUp : g.wUp;
        state.stage.wDown = isFinite(state.stage.wDown) ? state.stage.wDown : g.wDown;
        state.stage.w = Math.max(state.stage.wUp, state.stage.wDown); // the plot's overall width
      } break;
      case 'sD': if (ok() && num() > 0) state.stage.d = fromDisp(num()); break;
      case 'sHU': case 'sHD': if (ok() && num() >= 0) {
        const g = SP.stage.dims(state.stage);
        if (t.id === 'sHU') state.stage.hUp = fromDisp(num()); else state.stage.hDown = fromDisp(num());
        state.stage.hUp = isFinite(state.stage.hUp) ? state.stage.hUp : g.hUp;
        state.stage.hDown = isFinite(state.stage.hDown) ? state.stage.hDown : g.hDown;
        state.stage.height = (state.stage.hUp + state.stage.hDown) / 2; // off-stage areas use this
      } break;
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
      case 'iVenue': state.info.venue = t.value; break;
      case 'iSoundcheck': state.info.soundcheck = t.value; break;
      case 'eEnds': if (ok() && num() >= 0) eng().ends = fromDisp(num()); break;
      case 'setH': if (ok() && num() > 0) setd().height = fromDisp(num()); break;
      case 'setDW': if (ok() && num() > 0) setd().drapeW = fromDisp(num()); break;
      case 'setWW': if (ok() && num() > 0) setd().wallW = fromDisp(num()); break;
      case 'setWH': if (ok() && num() > 0) setd().wallH = fromDisp(num()); break;
      case 'setWX': if (ok() && num() >= 0) setd().wallX = fromDisp(num()); break;
      case 'setWB': if (ok() && num() >= 0) setd().wallB = fromDisp(num()); break;
      case 'setBW': if (ok() && num() > 0 && setd().band) setd().band.w = fromDisp(num()); break;
      case 'setBH': if (ok() && num() > 0 && setd().band) setd().band.h = fromDisp(num()); break;
      case 'setBX': if (ok() && num() >= 0 && setd().band) setd().band.x = fromDisp(num()); break;
      case 'setBB': if (ok() && num() >= 0 && setd().band) setd().band.b = fromDisp(num()); break;
      case 'setBD': if (ok() && num() >= 0 && setd().band) setd().band.dz = fromDisp(num()); break;
      case 'rigTrim': if (ok() && num() > 0) rig().trim = fromDisp(num()); break;
      case 'rigPer': if (ok() && num() >= 2) rig().perTruss = Math.min(16, Math.round(num())); break;
      default: {
        if (t.dataset.info) { state.info[t.dataset.info] = t.value; break; }
        const sbr = t.closest('[data-sb]');
        if (sbr && t.dataset.sbf) {
          const b = eng().boxes.find((x) => x.id === sbr.dataset.sb);
          if (b) {
            if (t.dataset.sbf === 'link') { b.link = t.checked; commit(); return; }
            if (t.dataset.sbf === 'name') b.name = t.value;
            else if (t.dataset.sbf === 'colour') b.colour = t.value;
            else b.ch = +t.value;
          }
          renderScene();
          pendingCommit = true;
          return;
        }
        const chr = t.closest('[data-chb]');
        if (chr && t.dataset.chbox) {
          const c = state.channels.find((x) => x.id === chr.dataset.chb);
          if (c) c.box = t.value || null;
          renderScene();
          pendingCommit = true;
          return;
        }
        const wrow = t.closest('[data-wid]');
        if (wrow && t.dataset.wf) {
          const w = worlds().find((x) => x.id === wrow.dataset.wid);
          if (w) {
            if (t.dataset.wf === 'label') w.label = t.value;
            else if (ok()) {
              const v = fromDisp(num());
              const k = t.dataset.wf;
              if (k === 'lx') w.x = v + w.w / 2;
              else if (k === 'fy') w.y = state.stage.d - v - w.d / 2;
              else if (k === 'h') w.h = Math.max(0, v);
              else if (v > 0) w[k] = v;
            }
          }
          renderScene();
          pendingCommit = true;
          return;
        }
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
  let rugTimer = 0;
  panel.addEventListener('change', (e) => {
    const t = e.target;
    const it = sel.size === 1 ? getItem([...sel][0]) : null;
    const s = state.settings;
    if (t.dataset.kfit) {
      withHead(it, (img, o, src) => {
        it.mo = { ...o, logoFit: dragHeadFit(o, img, t) };
        setSkin(it, src, o.reso || '#111111');
        // the card has been rebuilt: keep the keyboard on the same slider
        const el = document.querySelector(`#inspectBody [data-kfit="${t.dataset.kfit}"]`);
        if (el) el.focus({ preventScroll: true });
      });
      return;
    }
    switch (t.id) {
      case 'pRugSaved': if (it && t.value !== '') useRugDesign(it, SP.rugs.saved()[+t.value]); break;
      case 'pRugStyle': case 'pRugMain': case 'pRugAccent': case 'pRugInk': case 'pRugText': case 'pRugSub':
      case 'pRugFit': case 'pRugLogoSize': case 'pRugShape': case 'pRugFringe': case 'pRugSize':
        clearTimeout(rugTimer);
        if (it) SP.rugs.set(it, t);
        break;
      case 'pScreenL': case 'pScreenR': if (it) setScreen(it, t.id === 'pScreenL' ? 'l' : 'r', t.value); break;
      case 'pRiserH': case 'pSkirt': case 'pCastors':
        [...sel].map(getItem).filter((i) => i && isRiser(i)).forEach((r) => {
          if (t.id === 'pRiserH') {
            if (+t.value > 0) r.h = +t.value;
            r.label = (r.label || '').replace(/,\s*[\d.]+\s*(cm|m|")\s*high$/, ''); // an old name that gave the height
          } else r.mo = { ...(r.mo || {}), [t.id === 'pSkirt' ? 'skirt' : 'wheels']: t.checked };
        });
        break;
      case 'pShowLabel': if (it) it.showLabel = t.checked; break;
      case 'pAspect': if (it) it.aspect = t.checked; break;
      case 'pFlip': if (it) it.flip = t.checked; break;
      case 'pFillNone': if (it) { it.o = { ...(it.o || {}), fill: t.checked ? 'none' : (it.o && it.o.fill && it.o.fill !== 'none' ? it.o.fill : '#ffffff') }; } break;
      case 'pFill': if (it) it.o = { ...(it.o || {}), fill: t.value }; break;
      case 'pLabelCol': if (it) it.labelColour = t.value; break;
      case 'pTextCol': if (it) it.o = { ...(it.o || {}), textColor: t.value }; break;
      case 'pHazard': if (it) it.o = { ...(it.o || {}), hazard: t.value }; break;
      case 'pBend': if (it) { it.mo = { ...(it.mo || {}), bend: +t.value }; if (it.run) relinkRun(it.run); } break;
      case 'cbType': barrierOpts().type = t.value; break;
      case 'cbFollow': barrierOpts().follow = t.checked; break;
      case 'cbGap': barrierOpts().gap = Math.max(0, fromDisp(+t.value || 0)) / IN_PER_M; break;
      case 'cbR': barrierOpts().extR = +t.value || 0; break;
      case 'cbL': barrierOpts().extL = +t.value || 0; break;
      case 'sShape': state.stage.shape = t.value; break;
      case 'sSnapStep': s.snapStep = +t.value; break;
      case 'sGridStep': s[stageUnits() === 'm' ? 'gridM' : 'gridFt'] = +t.value; break;
      case 'sVenueBg': s.venueBg = t.value; break;
      case 'sVenueWall': s.venueWall = t.value; break;
      case 'sVenueSky': s.venueSky = t.value; break;
      case 'sGrid': s.grid = t.checked; break;
      case 'sSnap': s.snap = t.checked; break;
      case 'sRot': s.rotStep = +t.value; break;
      case 'sLabels': s.showLabels = t.checked; break;
      case 'sChannels': s.showChannels = t.checked; break;
      case 'sDims': s.showDims = t.checked; break;
      case 'eShow': eng().show = t.checked; break;
      case 'eRuns': eng().runs = t.checked; break;
      case 'setDrape': setd().drape = t.checked; break;
      case 'setWall': setd().wall = t.checked; break;
      case 'setMat': setd().mat = t.value; break;
      case 'setFit': setd().fit = t.value; break;
      case 'rigUs': rig().us = t.checked; break;
      case 'rigMs': rig().ms = t.checked; break;
      case 'rigDs': rig().ds = t.checked; break;
      case 'rigFront': rig().front = t.checked; break;
      case 'rigBeams': rig().beams = t.checked; break;
      case 'rigColour': rig().colour = t.value; break;
      case 'eSpare': eng().spare = +t.value; break;
      case 'eLabels': eng().labels = t.value; break;
      case 'eRoute': eng().route = t.value; break;
      case 'eMulti': eng().multi = t.value; break;
      case 'ePatchRack': { const rack = t.value && getItem(t.value); if (rack) usePatchRack(rack); break; }
    }
    if (/^mk/.test(t.id)) markInput(t);
    // a typed count shows what fits on this stage
    if (t.id === 'mkN') t.value = SP.stage.marks(state.stage).count;
    pendingCommit = false;
    // keep focus in text boxes: don't rebuild the panel for typed values
    const rebuild = t.type === 'checkbox' || t.tagName === 'SELECT' || (tab === 'engineer' && t.type === 'color');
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

  // Channel List rows are moved by dragging the three dots on their left
  // (Mike, 2 Jan 2027), with a finger or a mouse. The row follows the pointer
  // and the others make way; the list scrolls when you drag near its ends.
  function dragChannel(grip, start) {
    const box = $('drawerBody');
    const row = grip.closest('tr');
    const list = row.parentNode;
    const grab = start.clientY - row.getBoundingClientRect().top;
    let y = start.clientY, dy = 0, frame = 0;
    const middle = (el) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2;
    };
    const follow = () => {
      const mid = y - grab + row.offsetHeight / 2;
      let moved = false;
      // the neighbour moves, not the dragged row, so its dots keep the focus
      while (row.previousElementSibling && mid < middle(row.previousElementSibling)) {
        list.insertBefore(row.previousElementSibling, row.nextElementSibling);
        moved = true;
      }
      while (row.nextElementSibling && mid > middle(row.nextElementSibling)) {
        list.insertBefore(row.nextElementSibling, row);
        moved = true;
      }
      if (moved) [...list.children].forEach((r, i) => (r.querySelector('.num').textContent = i + 1));
      const home = row.getBoundingClientRect().top - dy;
      const ends = list.getBoundingClientRect();
      dy = Math.min(Math.max(y - grab, ends.top), ends.bottom - row.offsetHeight) - home;
      row.style.transform = `translateY(${dy}px)`;
    };
    const scroll = () => {
      const r = box.getBoundingClientRect();
      const edge = 40;
      const speed = y < r.top + edge ? y - r.top - edge : y > r.bottom - edge ? y - r.bottom + edge : 0;
      if (speed) {
        box.scrollTop += Math.max(-14, Math.min(14, speed / 3));
        follow();
      }
      frame = requestAnimationFrame(scroll);
    };
    const move = (ev) => {
      if (ev.pointerId !== start.pointerId) return;
      y = ev.clientY;
      follow();
    };
    const end = (ev) => {
      if (ev.pointerId !== start.pointerId) return;
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      row.classList.remove('dragging');
      row.style.transform = '';
      const ids = [...list.children].map((r) => r.dataset.ch);
      const was = state.channels.map((c) => c.id);
      if (ev.type === 'pointercancel' || ids.join() === was.join() || ids.length !== was.length) return renderPanel();
      state.channels = ids.map((id) => state.channels[was.indexOf(id)]);
      commit();
    };
    row.classList.add('dragging');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    frame = requestAnimationFrame(scroll);
  }
  $('drawerBody').addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('[data-grip]');
    if (!grip || e.button > 0) return;
    e.preventDefault();
    grip.focus({ preventScroll: true });
    dragChannel(grip, e);
  });
  // the same from the keyboard
  $('drawerBody').addEventListener('keydown', (e) => {
    const grip = e.target.closest('[data-grip]');
    if (!grip || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    e.stopPropagation(); // or the arrows would nudge what is selected on the plot
    const id = grip.closest('tr').dataset.ch;
    const from = state.channels.findIndex((c) => c.id === id);
    const to = from + (e.key === 'ArrowUp' ? -1 : 1);
    if (from < 0 || to < 0 || to >= state.channels.length) return;
    state.channels.splice(to, 0, ...state.channels.splice(from, 1));
    commit();
    const again = $('drawerBody').querySelector(`tr[data-ch="${id}"] [data-grip]`);
    if (again) again.focus();
  });

  panel.addEventListener('click', (e) => {
    const t = e.target;
    const items = [...sel].map(getItem).filter(Boolean);
    const pick = t.closest('[data-pick]');
    if (pick) {
      sel = new Set([pick.dataset.pick]);
      propsFor = selKey();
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
    doAction(act.dataset.act, items, act);
  });

  // A mix nobody has named says who it is for (the nearest player), or else where
  // it is on stage, never the speaker's model. Typed and imported names stay.
  function mixWho(it, facing) {
    const rad = ((it.rot || 0) * Math.PI) / 180;
    const score = (o) => {
      const dx = o.x - it.x, dy = o.y - it.y;
      // a wedge serves whoever its speaker points at, not someone behind it
      return Math.hypot(dx, dy) * (facing && dx * Math.sin(rad) - dy * Math.cos(rad) < 0 ? 2.5 : 1);
    };
    const named = (o) => o.label && !/^(man|woman|non-binary|person|performer)$/i.test(o.label.trim()) && !/\b(eng|tech|engineer|crew)\b/i.test(o.label);
    const nearest = (list) => list.filter((o) => named(o) && score(o) < 120).sort((a, b) => score(a) - score(b))[0];
    const who = nearest(state.items.filter((o) => isPerson(o) && o.ref !== 'p-crew'))
      || nearest(state.items.filter((o) => getDef(o.ref).model === 'micstand' && o.label !== getDef(o.ref).name));
    return who ? who.label.replace(/\s*mic$/i, '') : '';
  }
  function autoMixNames() {
    const used = {};
    const st = state.stage;
    state.mixes.forEach((m) => {
      const it = m.itemId && getItem(m.itemId);
      if (!it || m.edited) return;
      const def = getDef(it.ref);
      if (!(m.auto || !m.name || m.name === def.name)) return;
      if (it.label && it.label !== def.name && !/^(Drum|Side) fill$/.test(it.label)) { m.name = it.label; delete m.auto; return; }
      const kind = /drum ?fill/i.test(def.name) ? 'drumfill' : /side ?fill/i.test(def.name) ? 'sidefill' : monKindOf(def);
      let base = 'Drum fill';
      if (kind === 'sidefill') base = state.items.some((x) => x.mixOf === m.id) ? 'Side fills' : 'Side fill ' + (it.x < st.w / 2 ? 'SR' : 'SL');
      else if (kind !== 'drumfill') {
        const zone = (it.y > (st.d * 2) / 3 ? 'DS' : it.y < st.d / 3 ? 'US' : 'MS') + (it.x < st.w / 3 ? 'R' : it.x > (st.w * 2) / 3 ? 'L' : 'C');
        base = `${mixWho(it, kind !== 'iem') || zone} ${kind === 'iem' ? 'IEM' : kind === 'wedge' ? 'wedge' : 'monitor'}`;
      }
      used[base] = (used[base] || 0) + 1;
      m.name = used[base] > 1 ? `${base} ${used[base]}` : base;
      m.auto = true;
    });
  }

  function syncMixName(it) {
    if (!it) return;
    state.mixes.forEach((m) => {
      if (m.itemId === it.id && (!m.edited)) m.name = it.label;
    });
  }

  function doAction(a, items, el) {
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
      case 'del':
        if (items.some((i) => i.lock)) toast('Locked items stay put. Unlock them with the padlock, then delete.');
        removeItems(unlocked.map((i) => i.id));
        break;
      case 'realsize': items.forEach((i) => {
        const d = getDef(i.ref), how = stanceOf(i), side = sideOf(i);
        i.w = d.w; i.d = d.d; i.h = d.h || 0;
        // put it back the way it stood, from the real size
        if (how) { delete i.mo.stance; delete i.mo.body; setAmpStance(i, how); }
        if (side) { delete i.mo.side; setCabSide(i, true); }
      }); break;
      case 'gotoInputs': return setTab('inputs');
      case 'addinput': {
        // added by hand: just the next channel number, and never auto patched (Mike, 27 Dec).
        // Only the button on an item's card ties the channel to that item.
        const it = el.dataset.item && items.length === 1 ? items[0] : null;
        state.channels.push({ id: uid('c'), itemId: it ? it.id : null, name: it ? it.label : '', mic: '', stand: '', notes: '', noAuto: true });
        if (tab !== 'inputs') setTab('inputs');
        break;
      }
      case 'addmix': mixDialog(); return;
      case 'rackAdd': rackDialog(el.dataset.type, null); return;
      case 'barrierAdd': barrierPlace(false); return;
      case 'barrierNew': barrierPlace(true); return;
      case 'barrierExtR': barrierExtend('right'); return;
      case 'barrierExtL': barrierExtend('left'); return;
      case 'barrierLinkEnd': { const it = items[0]; if (it && it.run) { const n = barrierAppendPiece(it.run, barrierOpts().type); sel = new Set([n.id]); toast('Linked on at this end.'); } break; }
      case 'barrierLinkStart': { const it = items[0]; if (it && it.run) { const n = barrierPrependPiece(it.run, barrierOpts().type); sel = new Set([n.id]); toast('Linked on before this end.'); } break; }
      case 'rackEdit': { const it = items[0]; if (it && it.rack) { if (it.rack.type === 'custom') openRackBuilder(it); else rackDialog(it.rack.type || 'iem', it); } return; }
      case 'monDeskAdd': deskDialog(); return;
      case 'rackPatch': rackPatchDialog((el.dataset.id && getItem(el.dataset.id)) || items[0]); return;
      case 'sortInputs': {
        const pos = (c) => { const it = c.itemId && getItem(c.itemId); return it ? it.x : 1e9; };
        const idx = new Map(state.channels.map((c, i) => [c.id, i]));
        state.channels.sort((a1, b1) => pos(a1) - pos(b1) || idx.get(a1.id) - idx.get(b1.id));
        break;
      }
      case 'exportList': return SP.exporter.open('list');
      case 'orchSec': { const o = items[0] && items[0].orch; if (o) sel = new Set(orch.of(o.id).filter((i) => i.orch.sec === o.sec).map((i) => i.id)); renderAll(); return; }
      case 'orchAll': { const o = items[0] && items[0].orch; if (o) sel = new Set(orch.of(o.id).map((i) => i.id)); renderAll(); return; }
      case 'orchEdit': { const o = items[0] && items[0].orch; if (o) orch.open({ oid: o.id }); return; }
      case 'orchDel': { const o = items[0] && items[0].orch; if (o) areYouSure(`Remove the whole ${(state.orchestras[o.id] || {}).name || 'orchestra'}, with its channels and Stage Boxes?`, () => { orch.remove(o.id); sel = new Set(); commit(); toast('Removed. Undo puts it back.'); }); return; }
      case 'engCsv': return downloadCableCSV();
      case 'gotoStage': return setTab('stage');
      case 'openStaging': setTab('risers'); return;
      case 'mkMore': case 'mkLess': {
        const cols = SP.stage.marksOf(state.stage).cols;
        const more = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#ffffff', '#111111'];
        setMarks({ cols: a === 'mkMore' ? [...cols, more.find((c) => !cols.includes(c)) || more[0]] : cols.slice(0, -1) });
        break;
      }
      case 'worldAdd': addWorld(el.dataset.kind); break;
      case 'sbAdd': { const bx = eng().boxes; const p = boxSpots(bx.length + 1)[bx.length]; let n = bx.length + 1; while (bx.some((b) => b.name === 'SB' + n)) n++; bx.push({ ...newBox(n - 1, p) }); break; }
      case 'sbDel': { const e = eng(); e.boxes = e.boxes.filter((b) => b.id !== el.dataset.id); state.channels.forEach((c) => { if (c.box === el.dataset.id) c.box = null; }); dropRunsTo('box', new Set([el.dataset.id])); break; }
      case 'xlrStart': startLaying(); return;
      case 'xlrPick': { sel.clear(); selRun = { key: 'hand:' + el.dataset.id }; if (phoneMq.matches) setPhoneBar(false); renderScene(); renderPanel(); return; }
      case 'xlrDel': removeRun('hand:' + el.dataset.id); return;
      case 'sbSpread': spreadBoxes(); break;
      case 'clearChans': {
        const n = state.channels.length;
        areYouSure(`This deletes all ${n} channel${n === 1 ? '' : 's'} from the Channel List. The equipment on the stage stays. Undo brings them back.`, () => { state.channels = []; commit(); });
        return;
      }
      case 'clearBoxes': {
        const n = eng().boxes.length;
        areYouSure(`This deletes all ${n} Stage Box${n === 1 ? '' : 'es'} and their cables. Channels stay on the list. Undo brings them back.`, () => { const e = eng(); dropRunsTo('box', new Set(e.boxes.map((b) => b.id))); e.boxes = []; e.routes = {}; state.channels.forEach((c) => { c.box = null; c.socket = null; }); commit(); });
        return;
      }
      case 'chanUpload': $('chanFile').value = ''; $('chanFile').click(); return;
      case 'worldDel': state.worlds = worlds().filter((w) => w.id !== el.dataset.id); break;
      case 'paMirror': { const src = items[0]; if (src) { mirrorPa(src); return; } break; }
      case 'patchAdd': { const pi = patchItem(); if (pi) { sel = new Set([pi.id]); propsFor = selKey(); renderAll(); toast('There is already a patch bay. Its card is open.'); return; } patchDialog(null); return; }
      case 'patchEdit': { const pi = (items[0] && items[0].patch && items[0]) || patchItem(); if (pi) patchDialog(pi); return; }
      case 'patchSel': { const pi = patchItem(); if (pi) { sel = new Set([pi.id]); renderAll(); } return; }
      case 'patchDel': { const pi = patchItem(); if (pi && pi.rack) delete pi.patch; else if (pi) removeItems([pi.id]); break; }
      case 'routesReset': eng().boxes.forEach((b) => delete b.via); eng().routes = {}; break;
      case 'lockAll': { const on = !allLocked(); lockAll(on); toast(on ? 'Everything is locked in place' : 'Everything is unlocked'); break; }
      case 'worldLock': { const w = worlds().find((x) => x.id === el.dataset.id); if (w) w.lock = !w.lock; break; }
      case 'sbLock': { const b = eng().boxes.find((x) => x.id === el.dataset.id); if (b) b.lock = !b.lock; break; }
      case 'wallLock': setd().wallLock = !setd().wallLock; break;
      case 'bandLock': { const b = setd().band; if (b) b.lock = !b.lock; break; }
      case 'engPlace': if (monWorld() && monWorld().lock) return toast('Monitor world is locked. Unlock it with its padlock first.'); if (!monWorld()) addWorld('monitor'); placingMW = true; svg.style.cursor = 'crosshair'; toast('Click on the plot where monitor world goes'); return;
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
      case 'backdropUpload': return pickImage((url, img) => { setd().backdrop = { img: url, ar: img.naturalWidth / img.naturalHeight }; setd().wall = true; commit(); }, 2400);
      case 'backdropRemove': setd().backdrop = null; break;
      case 'bandUpload': return pickImage((url, img) => {
        const old = setd().band || {};
        const w = state.stage.w;
        setd().band = { img: url, ar: img.naturalWidth / img.naturalHeight, w: old.w || w, h: old.h || 96, x: old.x != null ? old.x : w / 2, b: old.b || 0, dz: old.dz != null ? old.dz : 4 };
        commit();
      }, 2400);
      case 'bandRemove': setd().band = null; break;
      case 'logoUpload': return pickImage((url) => { state.info.logo = url; commit(); }, 800);
      case 'logoRemove': state.info.logo = null; break;
      case 'kitFinish': { const it = items[0]; if (it) it.mo = { ...(it.mo || {}), finish: el.dataset.v }; break; }
      case 'editPerf': if (items[0]) editPerformer(items[0]); return;
      case 'kitLogo': {
        const it = items[0];
        if (!it) return;
        const head = ((it.mo || {}).reso) || '#111111';
        // a new picture starts at "Fit"
        return pickImage((url, img) => { if (it.mo) delete it.mo.logoFit; setSkin(it, lighter(url, img), head); }, 1600);
      }
      case 'kitHeadFit':
        return withHead(items[0], (img, o, src) => {
          items[0].mo = { ...o, logoFit: headBox(img, el.dataset.v) };
          setSkin(items[0], src, o.reso || '#111111');
        });
      case 'kitLogoRemove': {
        const it = items[0];
        if (it && it.mo) {
          const old = it.mo.logo;
          delete it.mo.logo;
          delete it.mo.logoFit;
          dropSkin(old);
        }
        break;
      }
      case 'rugLogo': {
        const it = items[0];
        if (!it) return;
        return pickImage((url, img) => {
          SP.rugs.put(it, { logo: keepSkin(lighter(url, img)) });
          registerSkins();
          commit();
          renderAll();
        }, 1000);
      }
      case 'rugLogoRemove': { const it = items[0]; if (it) SP.rugs.put(it, { logo: null }); break; }
      case 'rugSave': case 'rugForget': {
        const it = items[0];
        if (!it) return;
        const logo = SP.rugs.of(it.mo).logo;
        const pic = (logo && state.skins && state.skins[logo]) || null;
        if (el.dataset.act === 'rugForget') SP.rugs.forget(it, pic);
        else toast(SP.rugs.save(it, pic) ? 'Design saved in this browser' : 'This browser is out of room for that design');
        renderPanel();
        return;
      }
      case 'rugReset': { const it = items[0]; if (it && it.mo) delete it.mo.rug; break; }
    }
    commit();
  }

  // Read an image file, shrinking big photos so the plot file stays small.
  // Custom backdrop (band) controls: upload, then size and position.
  function bandPanel() {
    const b = state.set && state.set.band;
    if (!b || !b.img) return '<div class="btn-row"><button data-act="bandUpload">Upload Backdrop Picture</button></div>';
    return `<div class="btn-row"><button data-act="bandUpload">Replace Backdrop Picture</button><button data-act="bandRemove" class="danger">Remove Backdrop</button>${lockButton('bandLock', b.lock, 'the backdrop')}</div>
      <img class="logo-prev" src="${b.img}" alt="Custom backdrop picture"/>
      <div class="row">${numField('setBW', 'Width', b.w || state.stage.w, { min: 1 })}${numField('setBH', 'Height', b.h || 96, { min: 1 })}</div>
      <div class="row">${numField('setBX', 'Centre, from stage right', b.x != null ? b.x : state.stage.w / 2, { min: 0, off: b.lock })}${numField('setBB', 'Bottom, above the deck', b.b || 0, { min: 0, off: b.lock })}</div>
      <div class="row one">${numField('setBD', 'Distance downstage of the drape', b.dz != null ? b.dz : 4, { min: 0, off: b.lock })}</div>`;
  }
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

  /* ------------------------------------------------- sound engineer mode */
  // Cable runs: every input goes to the nearest stage box, every stage box to
  // monitor world, and monitor world out to each wedge / fill / IEM. Runs go
  // across the stage first and then up or down it (an L shape), the way cable
  // is laid along the deck.

  const CABLE_M = [1, 2, 3, 5, 10, 15, 20, 25, 30, 50];
  const CABLE_FT = [3, 6, 10, 15, 20, 25, 30, 50, 75, 100];
  const LOOM_M = [10, 15, 20, 25, 30, 50, 75, 100];
  const LOOM_FT = [25, 50, 75, 100, 150, 200, 300];



  // Off-stage areas: monitor world, lighting world, wings. Each has a size and
  // a floor height, and sits beside (or below) the stage on the venue floor.
  // Defaults (Mike, 23 Dec): every off-stage area starts at the stage's height and bumps
  // up against the stage. Lighting world sits stage right, level with the front. The SR and
  // SL wings come out 3.5 m from the side, as long as the stage width. The upstage back wing
  // is 3.5 m deep and the stage width plus 2.5 m.
  const inM = (v) => v * IN_PER_M; // metres to inches
  const WORLD_KINDS = {
    monitor: { label: 'Monitor world', w: inM(2.5), d: inM(3.5) },
    lighting: { label: 'Lighting world', w: inM(2.5), d: inM(3.5) },
    foh: { label: 'FOH', w: inM(5), d: inM(3) },
    wingSR: { label: 'SR wing' },
    wingSL: { label: 'SL wing' },
    backwing: { label: 'Upstage back wing' },
    wing: { label: 'Wing', w: inM(5), d: inM(5) }, // older plots
  };
  function worlds() {
    if (!state.worlds) state.worlds = [];
    return state.worlds;
  }
  function addWorld(kind) {
    const st = state.stage;
    const k = WORLD_KINDS[kind];
    const n = worlds().filter((w) => w.kind === kind).length;
    const size = {
      wingSR: { w: inM(3.5), d: st.w }, wingSL: { w: inM(3.5), d: st.w },
      backwing: { w: st.w + inM(2.5), d: inM(3.5) },
    }[kind] || { w: k.w, d: k.d };
    const wd = { id: uid('w'), kind, label: k.label + (n ? ' ' + (n + 1) : ''), w: size.w, d: size.d, h: kind === 'foh' ? 0 : st.height || 0 };
    const up = n * (size.d + 24); // extra ones stack upstage of the first
    if (kind === 'foh') Object.assign(wd, { x: st.w / 2, y: st.d + inM(18) });
    else if (kind === 'monitor') Object.assign(wd, { x: st.w + size.w / 2 + n * (size.w + 24), y: st.d - size.d / 2 }); // downstage left (Mike, 23 Dec)
    else if (kind === 'lighting') Object.assign(wd, { x: -size.w / 2, y: st.d - size.d / 2 - up }); // SR, front level with the stage
    else if (kind === 'wingSR') Object.assign(wd, { x: -size.w / 2, y: st.d / 2 });
    else if (kind === 'wingSL') Object.assign(wd, { x: st.w + size.w / 2, y: st.d / 2 });
    else if (kind === 'backwing') Object.assign(wd, { x: st.w / 2, y: -size.d / 2 - up });
    else Object.assign(wd, { x: -size.w / 2 - 24, y: Math.min(st.d - size.d / 2, size.d / 2 + 24 + n * (size.d + 24)) });
    worlds().push(wd);
    return wd;
  }
  const inWorld = (p, w) => Math.abs(p.x - w.x) <= w.w / 2 && Math.abs(p.y - w.y) <= w.d / 2;
  function floorHeightAt(p) {
    const w = worlds().find((w) => inWorld(p, w));
    if (w) return w.h || 0;
    const st = state.stage;
    return SP.stage.inside(st, p.x, p.y) ? SP.stage.deckAt(st, p.y) : 0;
  }
  const monWorld = () => worlds().find((w) => w.kind === 'monitor') || null;

  // Set dressing: a backdrop picture or a black drape on the upstage edge, and
  // a generic lighting rig of trusses with lights on them.
  // Drape materials: label and colour. Black cloth keeps the striped look; star cloth is
  // dark blue with stars; the metallics are shiny.
  const DROP_MATS = {
    black: ['Black cloth', 0x0d0d10],
    white: ['White cloth', 0xe8e6e1],
    grey: ['Grey cloth', 0x6b6b70],
    blue: ['Dark blue cloth', 0x101a3a],
    red: ['Deep red cloth', 0x5a0d12],
    gold: ['Gold metallic', 0xc9a13b, 'metal'],
    silver: ['Silver metallic', 0xc8c9cc, 'metal'],
    star: ['Star cloth', 0x070818, 'stars'],
  };
  function setd() {
    if (!state.set) state.set = { drape: false, backdrop: null, fit: 'fit', height: 5 * IN_PER_M, mat: 'black', drapeW: null, wall: false, wallW: null, wallH: 4 * IN_PER_M };
    return state.set;
  }
  function rig() {
    if (!state.rig) state.rig = { us: false, ms: false, ds: false, front: false, beams: true, trim: 7 * IN_PER_M, colour: 'warm', perTruss: 6 };
    return state.rig;
  }
  // truss lines across the stage: [key, label, y]
  function trussLines() {
    const r = state.rig;
    if (!r || r.off) return [];
    const d = state.stage.d;
    const out = [];
    if (r.us) out.push(['us', 'US TRUSS', 30]);
    if (r.ms) out.push(['ms', 'MS TRUSS', d / 2]);
    if (r.ds) out.push(['ds', 'DS TRUSS', d - 30]);
    if (r.front) out.push(['front', 'FRONT TRUSS', d + 3.5 * IN_PER_M]);
    return out;
  }
  function setMarkup(hair) {
    let s = '';
    const st = state.stage;
    const sd = state.set;
    const mono = state.settings.planStyle === 'outline';
    if (sd && sd.drape) {
      const dw = sd.drapeW || st.w + 24, dm = DROP_MATS[sd.mat || 'black'] || DROP_MATS.black;
      const col = mono ? '#222' : '#' + dm[1].toString(16).padStart(6, '0');
      s += `<rect x="${f(st.w / 2 - dw / 2)}" y="-5" width="${f(dw)}" height="5" fill="${col}"/>`;
      s += `<text x="${f(st.w * 0.12)}" y="-10" font-family="Helvetica, Arial, sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#333">${esc(dm[0].toUpperCase())}</text>`;
    }
    if (sd && sd.wall) {
      const ww = sd.wallW || st.w, wx = sd.wallX != null ? sd.wallX : st.w / 2;
      const wc = mono ? '#333' : '#2a4a6a';
      s += `<rect x="${f(wx - ww / 2)}" y="${f(WALL_Z - 1.5)}" width="${f(ww)}" height="3" fill="${wc}"/>`;
      s += `<text x="${f(wx)}" y="-12" font-family="Helvetica, Arial, sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="${wc}">VIDEO WALL</text>`;
    }
    const r = state.rig;
    trussLines().forEach(([k, lab, y]) => {
      const x1 = -24, x2 = st.w + 24, h = 12;
      let z = '';
      for (let x = x1; x < x2; x += 12) z += `M${f(x)} ${f(y - h / 2)} L${f(Math.min(x + 12, x2))} ${f(y + h / 2)} `;
      s += `<g opacity="0.75"><rect x="${f(x1)}" y="${f(y - h / 2)}" width="${f(x2 - x1)}" height="${h}" fill="none" stroke="#555" stroke-width="${f(Math.max(hair * 1.5, 0.6))}"/><path d="${z}" fill="none" stroke="#888" stroke-width="${f(Math.max(hair, 0.4))}"/>`;
      const n = Math.max(2, r.perTruss || 6);
      for (let i = 0; i < n; i++) {
        const x = (st.w * (i + 0.5)) / n;
        s += `<circle cx="${f(x)}" cy="${f(y + h / 2 + 7)}" r="5.5" fill="#fff" stroke="#333" stroke-width="${f(Math.max(hair * 1.5, 0.6))}"/><path d="M${f(x - 2.5)} ${f(y + h / 2 + 7)} h5" stroke="#333" stroke-width="0.8"/>`;
      }
      s += `<text x="${f(x2 + 4)}" y="${f(y)}" font-family="Helvetica, Arial, sans-serif" font-size="6" font-weight="bold" dominant-baseline="central" fill="#555">${lab}</text></g>`;
    });
    return s;
  }

  // part: 'fill' is the shading alone, 'lines' everything but the shading
  function worldsMarkup(hair, interactive, part) {
    let s = '';
    worlds().forEach((w) => {
      const x = w.x - w.w / 2, y = w.y - w.d / 2;
      const fs = Math.max(6, Math.min(10, w.w / 14));
      if (part === 'fill') {
        s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w.w)}" height="${f(w.d)}" fill="#f1f1f3"/>`;
        return;
      }
      s += `<g${interactive ? ` class="world" data-world="${w.id}" style="cursor:move"` : ''}>`;
      s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w.w)}" height="${f(w.d)}" fill="${part === 'lines' ? 'none' : '#f1f1f3'}" stroke="#3a3a40" stroke-width="${f(Math.max(hair * 2, 0.8))}" stroke-dasharray="8 4"/>`;
      s += `<text x="${f(w.x)}" y="${f(y + fs * 1.4)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(fs)}" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#3a3a40">${esc(w.label.toUpperCase())}</text>`;
      s += `<text x="${f(w.x)}" y="${f(y + fs * 2.7)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(fs * 0.75)}" text-anchor="middle" dominant-baseline="central" fill="#3a3a40">${esc(fmtLen(w.w))} × ${esc(fmtLen(w.d))} · ${w.h ? esc(fmtLen(w.h)) + ' high' : 'floor level'}</text>`;
      s += '</g>';
    });
    return s;
  }
  // Library stage boxes are just drawings; the cable maths uses the engineer's
  // own stage boxes (state.eng.boxes) so the two never fight.
  const isBox = (it) => {
    const d = getDef(it.ref);
    return d.art === 'stagebox' || /stage ?box|stagerack|sub-?snake|\bdl\d{2,}|sd-?rack|mini-?rack/i.test(d.name || '');
  };
  const BOX_SIZES = [8, 12, 16, 24, 32, 48];
  // the library box drawn for a box of this many channels
  const boxRef = (ch) => 'stagebox-' + (BOX_SIZES.find((n) => n >= ch) || 48);
  // the room each box takes on the plot, with its name under it
  const BOX_W = 24, BOX_D = 14;
  // "Drums", "Bass", "Keys Riser USL", "Off SR", "DSC" -> a point on the plot.
  // The audience is at the bottom of the plot, so stage right is on the left.
  function posPoint(text) {
    const st = state.stage;
    const s = String(text || '').toLowerCase();
    const skip = /^(off|on|riser|stage|the|and|left|right|centre|center|side|wing|[udm]s[lrc]?|s[lrc])$/;
    const words = s.split(/[^a-z]+/).filter((w) => w.length > 2 && !skip.test(w));
    for (const w of words) {
      const stem = w.replace(/s$/, '');
      const it = state.items.find((i) => ((i.label || '') + ' ' + (getDef(i.ref).name || '')).toLowerCase().includes(stem));
      if (it) return { x: it.x, y: it.y, item: true };
    }
    let x = st.w / 2, y = st.d / 2, hit = false;
    if (/\b([udm]?sr|stage right)\b/.test(s)) { x = st.w * 0.15; hit = true; }
    if (/\b([udm]?sl|stage left)\b/.test(s)) { x = st.w * 0.85; hit = true; }
    if (/\b(us[lrc]?|upstage)\b/.test(s)) { y = st.d * 0.15; hit = true; }
    if (/\b(ds[lrc]?|downstage)\b/.test(s)) { y = st.d - 30; hit = true; }
    if (/\b(ms[lrc]?|midstage)\b/.test(s)) { y = st.d / 2; hit = true; }
    if (/\boff\b/.test(s) && x !== st.w / 2) { x = x < st.w / 2 ? -30 : st.w + 30; hit = true; }
    return hit ? { x, y } : null;
  }
  // Read a channel list file and rebuild the inputs and stage boxes from it.
  // Turn a PDF stage plot into a plot here: labels, boxes, coloured stage
  // boxes and power symbols. Pictures with no label are left off.
  // Any stage plot: a PDF with real text goes through the PDF reader; a
  // picture (JPEG, PNG, WebP, GIF, BMP) or a flattened PDF goes through the
  // picture reader. Either way you check the pictures before they're placed.
  async function importPlot(file) {
    const isPdf = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name);
    if (!isPdf && !/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|bmp|heic|heif|tiff?)$/i.test(file.name)) {
      toast('Use a PDF or a picture (JPEG, PNG, WebP, GIF or BMP).');
      return;
    }
    let src = null;
    let words = null;
    try {
      toast('Reading the plot…');
      if (isPdf) {
        const r = await SP.plotImport.read(file);
        if (r.objects.some((o) => o.kind === 'label')) return importPlotPdf(file, r);
        // no usable text: treat the page as a picture
        const lib = await SP.chanImport.loadPdf();
        const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
        const page = await doc.getPage(1);
        const v1 = page.getViewport({ scale: 1 });
        const sc = Math.min(4, 2400 / Math.max(v1.width, v1.height));
        const vp = page.getViewport({ scale: sc });
        src = document.createElement('canvas');
        src.width = Math.ceil(vp.width);
        src.height = Math.ceil(vp.height);
        await page.render({ canvasContext: src.getContext('2d'), viewport: vp }).promise;
        const tc = await page.getTextContent();
        const ws = tc.items.filter((t) => t.str && t.str.trim()).map((t) => {
          const h = Math.abs(t.transform[3]) || 10;
          const x = t.transform[4], y = v1.height - t.transform[5];
          return { s: t.str.trim(), conf: 100, x1: x * sc, x2: (x + t.width) * sc, y1: (y - h) * sc, y2: y * sc, h: h * sc };
        });
        if (ws.length) words = ws;
      } else {
        src = await loadPicture(file);
      }
    } catch (err) {
      toast(err && err.message ? err.message : 'Could not read that file.');
      return;
    }
    let an;
    try {
      toast('Finding the labels and pictures…');
      an = await SP.plotImage.analyse(src, words ? { words } : {});
    } catch (err) {
      toast('Could not read that picture' + (err && err.message ? ': ' + err.message : '.'));
      return;
    }
    const titleW = an.words.find((w) => w.title);
    const res = await SP.plotImage.review({ src, an, cands: SP.plotImage.localCands(an), title: titleW ? titleW.s : '', words: an.words, allowAI: true });
    if (!res) return;
    placeReviewed(res, an);
  }
  function loadPicture(file) {
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); ok(img); };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error(/heic|heif/i.test(file.name + file.type) ? 'This browser can’t open HEIC photos. Export it as JPEG or PNG first.' : 'Could not open that picture.')); };
      img.src = url;
    });
  }
  // put the checked pictures on a fresh stage, roughly to scale
  function placeReviewed(res, an) {
    const rows = res.rows;
    if (!rows.length) { toast('Nothing was picked, so nothing was placed.'); return; }
    const st = state.stage;
    const box = (c) => ({ x: (c.x1 + c.x2) / 2, y: (c.y1 + c.y2) / 2, w: c.x2 - c.x1, h: c.y2 - c.y1 });
    // scale: pixels per inch from the real width of each thing picked
    // (plots are often drawn from the front, so only widths are compared, and
    // big things like keyboards, amps and kits count first)
    const est = [], small = [];
    rows.forEach((c) => {
      const d = getDef(c.refs[0]);
      if (!d || d.free || !d.w) return;
      (d.w >= 30 ? est : small).push((c.x2 - c.x1) / d.w);
    });
    if (!est.length) est.push(...small);
    est.sort((a, b) => a - b);
    const sp = { x1: Math.min(...rows.map((c) => c.x1)), x2: Math.max(...rows.map((c) => c.x2)), y1: Math.min(...rows.map((c) => c.y1)), y2: Math.max(...rows.map((c) => c.y2)) };
    let ppi = est.length ? est[Math.floor(est.length / 2)] : (sp.x2 - sp.x1) / (20 * 12);
    const ai = res.ai;
    if (ai && ai.stageW) ppi = (sp.x2 - sp.x1) / (ai.stageW * 12 * 0.85);
    // keep it a sensible size: 10 to 80 ft across
    ppi = Math.min(Math.max(ppi, (sp.x2 - sp.x1) / (80 * 12)), (sp.x2 - sp.x1) / (6 * 12) || ppi);
    st.w = ai && ai.stageW ? Math.round(ai.stageW * 12) : neat(Math.max(16 * 12, (sp.x2 - sp.x1) / ppi + 72));
    st.d = ai && ai.stageD ? Math.round(ai.stageD * 12) : neat(Math.max(12 * 12, (sp.y2 - sp.y1) / ppi + 72));
    const ox = (sp.x1 + sp.x2) / 2;
    const top = Math.max(24, (st.d - (sp.y2 - sp.y1) / ppi) / 2);
    const map = (p) => ({ x: Math.round(st.w / 2 + (p.x - ox) / ppi), y: Math.round(top + (p.y - sp.y1) / ppi) });

    state.items = [];
    state.channels = [];
    state.mixes = [];
    state.worlds = [];
    if (res.title) { state.title = res.title; $('plotTitle').value = res.title; }
    let n = 0;
    const shown = new Set();
    rows.forEach((c) => {
      const p = map(box(c));
      let dy = 0;
      c.refs.forEach((ref, j) => {
        const def = getDef(ref);
        // more than one thing in one picture: the rest go just in front
        const at = j ? { x: p.x, y: p.y + dy } : p;
        const it = makeItem(ref, at.x, at.y);
        if (j === 0 && c.label) {
          const power = /^(ac-|distro)/.test(ref) || /\d\s*v\b/i.test(c.label);
          it.label = c.label;
          it.showLabel = !power && !shown.has(c.label.toLowerCase());
          shown.add(c.label.toLowerCase());
        }
        dy += (j ? def.d : (def.d || 24) / 2) + 4;
        n++;
      });
    });
    commit();
    renderAll();
    fitView();
    toast(`Placed ${n} thing${n === 1 ? '' : 's'}. Drag them to tidy up; Undo puts your old plot back.`);
  }
  async function importPlotPdf(file, pre) {
    let r = pre;
    if (!r)
      try {
        toast('Reading the plot…');
        r = await SP.plotImport.read(file);
      } catch (err) {
        toast('Could not read that PDF' + (err && err.message ? ': ' + err.message : '.'));
        return;
      }
    // pictures with no label: ask what they are before anything is replaced
    let picked = [];
    if (r.unplaced.length && r.canvas) {
      const k = r.k;
      const an = { W: r.canvas.width, H: r.canvas.height, k: 1, canvas: r.canvas, words: [], pics: [] };
      const cands = r.unplaced.map((u, i) => {
        const b = { x1: (u.x - u.w / 2) * k, x2: (u.x + u.w / 2) * k, y1: (u.y - u.h / 2) * k, y2: (u.y + u.h / 2) * k };
        const fp = SP.plotImage.fingerprint(r.canvas, b);
        const known = SP.plotImage.recall(fp);
        return { n: i + 1, ...b, fp, u, refs: known ? known.refs.slice() : [], label: '', src: known ? 'remembered' : 'no label on the plot' };
      });
      const res = await SP.plotImage.review({ src: r.canvas, an, cands, title: r.title, words: [], allowAI: false });
      if (!res) return;
      if (res.title) r.title = res.title;
      picked = res.rows;
    }
    const labels = r.objects.filter((o) => o.kind === 'label');
    const drum = labels.find((o) => /drum/i.test(o.text));
    const st = state.stage;
    // scale from the drum riser (taken as 8 ft wide), else spread over the stage
    const onstage = [];
    if (drum && drum.box) onstage.push(drum.box);
    r.unplaced.forEach((u) => onstage.push(u));
    const span = (list) => ({ x1: Math.min(...list.map((b) => b.x - b.w / 2)), x2: Math.max(...list.map((b) => b.x + b.w / 2)), y1: Math.min(...list.map((b) => b.y - b.h / 2)), y2: Math.max(...list.map((b) => b.y + b.h / 2)) });
    const sp = onstage.length ? span(onstage) : { x1: r.W * 0.2, x2: r.W * 0.8, y1: r.H * 0.1, y2: r.keyY };
    const ppi = drum && drum.box ? drum.box.w / 96 : Math.max((sp.x2 - sp.x1) / (st.w * 0.85), 0.5);
    // make the stage big enough for what's on it
    const needW = (sp.x2 - sp.x1) / ppi + 48, needD = (sp.y2 - sp.y1) / ppi + 48;
    // a new plot: size the stage to what was drawn on it
    st.w = neat(Math.max(16 * 12, needW));
    st.d = neat(Math.max(12 * 12, needD));
    const ox = (sp.x1 + sp.x2) / 2, oy = sp.y1;
    const map = (p) => ({ x: Math.round(st.w / 2 + (p.x - ox) / ppi), y: Math.round(24 + (p.y - oy) / ppi) });
    const offstage = (t, p) => {
      if (!/off\s*stage|monitor|mon\s*desk|wing|side\s*stage/i.test(t) || p.x < 0 || p.x > st.w) return p;
      return { ...p, x: p.x < st.w / 2 ? -42 : st.w + 42 };
    };

    state.items = [];
    state.channels = [];
    state.mixes = [];
    state.worlds = [];
    if (r.title && (!state.title || /untitled/i.test(state.title))) { state.title = r.title; $('plotTitle').value = r.title; }
    const put = (ref, p, label, extra) => {
      const it = makeItem(ref, p.x, p.y);
      if (label) { it.label = label; it.showLabel = true; }
      if (extra) Object.assign(it, extra);
      return it;
    };
    let placed = 0;
    const boxes = r.objects.filter((o) => o.kind === 'colourbox');
    if (boxes.length) {
      const e = eng();
      const seen = {};
      e.boxes = boxes.map((o) => {
        let n = SP.chanImport.colourName(o.colour);
        seen[n] = (seen[n] || 0) + 1;
        if (seen[n] > 1) n += ' ' + seen[n];
        const p = map(o);
        return { id: uid('sb'), name: n, ch: 12, colour: o.colour, x: p.x, y: p.y };
      });
    }
    r.objects.filter((o) => o.kind === 'symbol').forEach((o) => {
      const power = /socket|power|edison|schuko|volt|\d+\s*v\b|mains|\bac\b/i.test(o.label);
      const t = o.label.replace(/\s*\(.*?\)/g, '').trim();
      if (power) { put('ac-quad', map(o), /230|schuko|uk/i.test(t) ? 'Power (any)' : 'Power', { showLabel: false }); placed++; }
    });
    labels.forEach((o) => {
      const t = o.text;
      const pics = o.pics.map(map);
      const at = offstage(t, map(o.at));
      if (/drum/i.test(t)) {
        if (o.box) { const rz = put('riser-drum', map(o.box), 'Drums'); rz.w = Math.round(o.box.w / ppi); rz.d = Math.round(o.box.h / ppi); rz.h = 12; state.items.unshift(state.items.pop()); }
        const kitAt = o.pics.length ? map(o.pics.slice().sort((p, q) => q.w * q.h - p.w * p.h)[0]) : map(o.box || o.at);
        kitFirst(put('kit-5', kitAt, null, { showLabel: false }));
        placed++;
      } else if (/monitor\s*(desk|world|position|world)|mon\s*desk/i.test(t)) {
        const w = addWorld('monitor');
        w.x = at.x < st.w / 2 ? -w.w / 2 - 24 : at.x > st.w ? st.w + w.w / 2 + 24 : at.x;
        w.y = at.y;
        put('mon-desk', { x: w.x, y: w.y }, 'Monitor desk');
        placed++;
      } else if (/playback|tracks|click/i.test(t)) {
        put('playback', at, t.length > 24 ? 'Playback' : t);
        placed++;
      } else if (/rack|wireless|iem|\brf\b/i.test(t)) {
        const name = /stage\s*rack/i.test(t) ? 'Stage rack' : t.split(/\s+/).slice(0, 3).join(' ');
        (pics.length ? pics : [at]).forEach((p) => put('rack-case', offstage(t, p), name));
        placed++;
      } else if (/guitar|gtr|bass|keys|tech/i.test(t) && pics.length) {
        put('rack-case', at, t);
        placed++;
      } else {
        put('text', map(o.at), null, { o: { text: t } });
      }
    });
    // pictures with no label: placed as whatever you picked on the check screen
    picked.forEach((c) => {
      const p = map(c.u);
      c.refs.forEach((ref, j) => { put(ref, j ? { x: p.x, y: p.y + 24 * j } : p, j ? null : c.label || null); });
      placed++;
    });
    commit();
    renderAll();
    fitView();
    const skipped = r.unplaced.length - picked.length;
    toast(`Imported ${placed} things${boxes.length ? ', ' + boxes.length + ' colour-coded Stage Boxes' : ''}. ${skipped ? skipped + ' pictures were skipped. ' : ''}Undo puts your old plot back.`);
  }
  async function importChannelList(file, opt = {}) {
    let res;
    try {
      toast('Reading the channel list…');
      res = await SP.chanImport.readFile(file);
    } catch (err) {
      toast(err.message || 'Could not read that file.');
      return;
    }
    if (!res.channels.length) { toast('No channels found in that file.'); return; }
    // boxes already on the plot (e.g. coloured frames on an imported plot)
    const onPlot = (eng().boxes || []).filter((b) => b.colour);
    // match by colour name, one box each ("Orange" to the orange frame);
    // a second pass lets near shades pair up (Blue with Lt Blue)
    const cname = (h) => (h ? SP.chanImport.colourName(h) : '');
    const pairs = new Map();
    const free = onPlot.slice();
    const pass = (same) => res.boxes.forEach((b) => {
      if (!b.colour || pairs.has(b.name)) return;
      const n = cname(b.colour);
      const i = free.findIndex((p) => same(n, cname(p.colour)));
      if (i >= 0) { pairs.set(b.name, free[i]); free.splice(i, 1); }
    });
    pass((a, b) => a === b);
    pass((a, b) => a.replace(/^Lt /, '') === b.replace(/^Lt /, ''));
    const near = (b) => pairs.get(b.name) || null;
    const checked = await SP.importWizard.check(res, { both: opt.both, match: (b) => (near(b) ? 'On the plot \u2713' : '') });
    if (!checked) return;
    const plotSpot = {};
    checked.boxes.forEach((b) => { const m = pairs.get(b.origName || b.name); if (m) plotSpot[b.name] = { x: m.x, y: m.y }; });
    res = {
      ...res,
      channels: checked.channels,
      boxes: checked.boxes.map((b) => ({ name: b.name, ch: b.ch, colour: b.colour, area: b.area, n: checked.channels.filter((c) => c.box === b.name).length })),
    };
    const norm = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const old = state.channels.slice();
    const taken = new Set();
    const match = (name) => {
      const n = norm(name);
      let m = old.find((o) => !taken.has(o.id) && norm(o.name) === n);
      if (!m && n.length > 2) m = old.find((o) => !taken.has(o.id) && o.itemId && norm(o.name).length > 2 && (n.includes(norm(o.name)) || norm(o.name).includes(n)));
      if (m) { taken.add(m.id); return m; }
      // same first word as a channel already on the plot ("Kick Out" -> the kit, "Bass Mic" -> the bass amp)
      const w = String(name || '').toLowerCase().split(/[^a-z0-9]+/)[0];
      if (w && w.length > 1) return old.find((o) => o.itemId && String(o.name).toLowerCase().split(/[^a-z0-9]+/)[0] === w) || null;
      return null;
    };
    const e = eng();
    let boxes = e.boxes;
    if (res.boxes.length) {
      boxes = res.boxes.map((b, i) => {
        const prev = e.boxes[i];
        const p = prev ? { x: prev.x, y: prev.y } : boxSpots(i + 1)[i];
        return { id: uid('sb'), lock: !!(prev && prev.lock), name: b.name, ch: b.ch, colour: b.colour || null, x: p.x, y: p.y };
      });
    }
    const chans = res.channels.map((r) => {
      const b = r.box && boxes.find((x) => x.name === r.box);
      const m = r.spare ? null : match(r.name);
      return { id: uid('c'), itemId: m ? m.itemId : null, name: r.name, mic: r.mic || (m && m.mic) || '', stand: r.stand || (m && m.stand) || '', notes: r.notes || (m && m.notes) || '', colour: r.colour || (m && m.colour) || null, box: b ? b.id : r.home ? 'home' : null, socket: b && r.patch ? r.patch : null, group: r.group || '', pos: r.pos || '' };
    });
    // a box goes where most of its channels are: the Position column first
    // ("Drums", "Off SR", "Keys Riser USL"), else the gear they matched on the plot
    if (res.boxes.length) {
      const taken = [];
      boxes.forEach((b) => {
        if (b.lock) return void taken.push({ x: b.x, y: b.y });
        const rows = res.channels.filter((r) => r.box === b.name);
        const votes = {};
        rows.forEach((r) => r.pos && (votes[r.pos.trim().toLowerCase()] = (votes[r.pos.trim().toLowerCase()] || 0) + 1));
        const top = Object.entries(votes).sort((p, q) => q[1] - p[1])[0];
        const src = res.boxes.find((x) => x.name === b.name);
        let pt = plotSpot[b.name] ? { ...plotSpot[b.name], exact: true } : null;
        if (!pt && src && src.area) pt = posPoint(src.area);
        if (!pt) pt = top ? posPoint(top[0]) : null;
        if (!pt) {
          const src = chans.filter((c) => c.box === b.id && c.itemId).map((c) => getItem(c.itemId)).filter(Boolean);
          if (src.length) pt = { x: src.reduce((t, s) => t + s.x, 0) / src.length, y: Math.min(...src.map((s) => s.y)), item: true };
        }
        if (!pt) return;
        let x = pt.x, y = pt.item ? Math.max(BOX_D, pt.y - 30) : pt.y;
        if (pt.exact) { taken.push({ x, y }); b.x = x; b.y = y; return; }
        // boxes for the same spot sit side by side
        while (taken.some((q) => Math.abs(q.x - x) < BOX_W + 4 && Math.abs(q.y - y) < BOX_D + 4)) x += BOX_W + 6;
        taken.push({ x, y });
        b.x = x;
        b.y = y;
      });
      e.boxes = boxes;
      e.runs = true;
    }
    state.channels = chans;
    commit();
    renderAll();
    const linked = chans.filter((c) => c.itemId).length;
    setTab('engineer');
    fitView();
    toast(`${res.warn ? res.warn + ' ' : ''}Built ${chans.filter((c) => !/^spare$/i.test(c.name)).length} channels${res.boxes.length ? ' on ' + res.boxes.length + ' Stage Boxes' : ''}. Drag the boxes to where they sit; the list on the left shows each box and socket. Undo puts the old list back.`);
  }
  const sboxes = () => eng().boxes;
  function sourcesOnStage() {
    return state.channels.map((c) => c.itemId && getItem(c.itemId)).filter((it) => it && !isBox(it));
  }
  // where satellite boxes usually live: along the upstage edge, the two sides
  // and one downstage for the vocal mics and wedges
  function boxSpots(n) {
    const st = state.stage, w = st.w, d = st.d, m = 18;
    const base = [
      [w * 0.2, m], [w * 0.5, m], [w * 0.8, m],
      [m, d * 0.55], [w - m, d * 0.55], [w / 2, d - m],
    ];
    const out = [];
    for (let i = 0; i < n; i++) {
      const b = base[i % base.length];
      const k = Math.floor(i / base.length);
      out.push({ x: b[0] + k * 30, y: b[1] + (b[1] < d / 2 ? k * 24 : -k * 24) });
    }
    return out;
  }
  function newBox(i, p) {
    return { id: uid('sb'), name: 'SB' + (i + 1), ch: 12, x: p.x, y: p.y };
  }
  // move the boxes to the middle of the inputs near them (a few rounds of
  // k-means), then tuck each one just upstage of its group
  function spreadBoxes() {
    const bx = sboxes();
    const src = sourcesOnStage();
    if (!bx.length) return;
    boxSpots(bx.length).forEach((p, i) => bx[i].lock || Object.assign(bx[i], p));
    if (src.length < 2) return;
    let groups = [];
    for (let r = 0; r < 12; r++) {
      groups = bx.map(() => []);
      src.forEach((s) => {
        let bi = 0, bd = Infinity;
        bx.forEach((b, i) => { const dd = Math.hypot(s.x - b.x, s.y - b.y); if (dd < bd) { bd = dd; bi = i; } });
        groups[bi].push(s);
      });
      bx.forEach((b, i) => {
        const g = groups[i];
        if (!g.length || b.lock) return;
        b.x = g.reduce((t, s) => t + s.x, 0) / g.length;
        b.y = g.reduce((t, s) => t + s.y, 0) / g.length;
      });
    }
    const st = state.stage;
    bx.forEach((b, i) => {
      if (!groups[i].length || b.lock) return;
      const top = Math.min(...groups[i].map((s) => s.y));
      b.y = Math.max(BOX_D, top - 30);
      b.x = Math.min(st.w - BOX_W / 2, Math.max(BOX_W / 2, b.x));
    });
  }
  function eng() {
    if (!state.eng) state.eng = { show: true, labels: 'boxes', spare: 10, ends: 24 };
    const e = state.eng;
    if (!e.route) e.route = 'edge';
    // Mike (17 Dec): no stage boxes until you add them
    if (!e.boxes) e.boxes = [];
    return e;
  }
  const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  // A long run goes to the nearer of the upstage or downstage edge, along it,
  // and back in (or off to monitor world): how cable is really dressed.
  const LANE = 9;
  function routePts(a, b, off = 0) {
    const e = eng();
    if (e.route === 'direct') return [a, { x: b.x, y: a.y }, b];
    const st = state.stage;
    const lanes = [LANE + off, st.d - LANE - off];
    const cost = (y) => Math.abs(a.y - y) + Math.abs(b.y - y);
    const y = cost(lanes[0]) <= cost(lanes[1]) ? lanes[0] : lanes[1];
    return [a, { x: a.x, y }, { x: b.x, y }, b];
  }
  // an orchestra's string lines fan out between the desks (c.run, from
  // js/orch-plan.js); the turns go with the box and the mic if either is moved
  function fanPts(run, src, box) {
    const way = [run.box, ...run.via, run.src];
    const along = [0];
    for (let i = 1; i < way.length; i++) along.push(along[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
    const all = along[along.length - 1] || 1;
    const via = run.via.map(([x, y], i) => {
      const t = along[i + 1] / all;
      return { x: x + (box.x - run.box[0]) * (1 - t) + (src.x - run.src[0]) * t, y: y + (box.y - run.box[1]) * (1 - t) + (src.y - run.src[1]) * t };
    });
    return [src, ...via.reverse(), box];
  }
  const ptsLen = (pts) => pts.slice(1).reduce((t, p, i) => t + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);
  // real cable length in inches: the run plus spare plus a tail at each end;
  // a drop off the front or side of the deck adds the height difference
  function runLen(a, b, pts) {
    const e = eng();
    const drop = Math.abs(floorHeightAt(a) - floorHeightAt(b));
    return ptsLen(pts) * (1 + (e.spare || 0) / 100) + (e.ends || 0) + drop;
  }
  function pickSize(inches, loom) {
    const metric = areaUnits('engineer') === 'm';
    const list = metric ? (loom ? LOOM_M : CABLE_M) : loom ? LOOM_FT : CABLE_FT;
    const v = metric ? inches / IN_PER_M : inches / 12;
    const hit = list.find((x) => x >= v - 1e-6);
    if (hit === undefined) {
      const top = list[list.length - 1];
      const n = Math.ceil(v / top);
      return { n, size: top, label: `${n} × ${top}${metric ? ' m' : ' ft'}` };
    }
    return { n: 1, size: hit, label: `${hit}${metric ? ' m' : ' ft'}` };
  }

  // XLRs you lay yourself: state.eng.xlr = [{ id, a, b, via }], a and b being
  // { item }, { box } or { x, y }. Turns put into an automatic run are kept in
  // state.eng.routes, by 'in:<channel>', 'send:<mix>' or 'box:<box>'.
  function runEnd(end) {
    if (!end) return null;
    if (end.item) { const it = getItem(end.item); return it ? { x: it.x, y: it.y, it } : null; }
    if (end.box) { const b = eng().boxes.find((x) => x.id === end.box); return b ? { x: b.x, y: b.y, box: b } : null; }
    return { x: end.x, y: end.y };
  }

  // drop an automatic route's doubled corners, so each drawn corner is one turn
  const tidy = (pts) => {
    const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) <= 0.5;
    const out = [pts[0]];
    pts.slice(1, -1).forEach((p) => { if (!near(p, out[out.length - 1]) && !near(p, pts[pts.length - 1])) out.push(p); });
    out.push(pts[pts.length - 1]);
    return out;
  };

  // The patch bay is plugged into on the side its input panels are on (Mike,
  // 28 Dec), so runs never come in through the back of the case. out points out
  // of that face, along runs across it, u0 is the middle of the input bay.
  function patchFace(it) {
    const got = it.rack ? rackInputs(it.rack) : null;
    const t = (it.rot * Math.PI) / 180, side = got && got.back ? -1 : 1;
    return {
      along: { x: Math.cos(t), y: Math.sin(t) },
      out: { x: -Math.sin(t) * side, y: Math.cos(t) * side },
      u0: got && it.rack.wide === 2 ? ((got.right ? 1 : -1) * it.w) / 4 : 0,
      hw: it.w / 2,
      hd: it.d / 2,
    };
  }
  // does a leg of a run pass through the case?
  function throughCase(p, q, it) {
    const t = (it.rot * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    const local = (v) => [(v.x - it.x) * c + (v.y - it.y) * s, -(v.x - it.x) * s + (v.y - it.y) * c];
    const a = local(p), b = local(q), half = [it.w / 2 - 0.5, it.d / 2 - 0.5];
    let from = 0, to = 1;
    for (let i = 0; i < 2; i++) {
      const step = b[i] - a[i];
      if (Math.abs(step) < 1e-9) { if (Math.abs(a[i]) >= half[i]) return false; continue; }
      const t0 = (-half[i] - a[i]) / step, t1 = (half[i] - a[i]) / step;
      from = Math.max(from, Math.min(t0, t1));
      to = Math.min(to, Math.max(t0, t1));
    }
    return from < to;
  }
  // drop corners that turn nothing
  const straighten = (pts) => pts.filter((p, i) => {
    if (!i || i === pts.length - 1) return true;
    const a = pts[i - 1], b = pts[i + 1];
    return Math.abs((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x)) > 0.5 || (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y) < 0;
  });
  // A run's last stretch: round the case if need be and square into a socket.
  // runs: ways of getting from the source to a point, best first. k of n: which
  // socket, so that several multis sit side by side.
  function intoPatch(runs, it, k = 0, n = 1) {
    const f = patchFace(it);
    const u = f.u0 + (n > 1 ? (k - (n - 1) / 2) * Math.min(3, Math.max(0, f.hw * 2 - 6) / (n - 1)) : 0);
    const gap = 8 + (k % 5) * 2.5;
    const at = (a, v) => ({ x: it.x + f.along.x * a + f.out.x * v, y: it.y + f.along.y * a + f.out.y * v });
    const port = at(u, f.hd), lead = at(u, f.hd + gap);
    const W = f.hw + gap, D = f.hd + gap;
    const rounds = [[], [at(-W, D)], [at(W, D)], [at(-W, -D), at(-W, D)], [at(W, -D), at(W, D)]];
    let spare = null;
    for (const run of runs) {
      const tries = rounds.map((via) => straighten(tidy([...run(via[0] || lead), ...via.slice(1), ...(via.length ? [lead] : []), port])));
      const clear = tries.filter((pts) => pts.slice(1).every((q, i) => !throughCase(pts[i], q, it)));
      if (clear.length) return clear.reduce((best, pts) => (ptsLen(pts) < ptsLen(best) ? pts : best));
      spare = spare || tries[0];
    }
    return spare;
  }
  // the two right-angled ways, for when the usual route would cross the case
  const corners = (a) => [(b) => [a, { x: b.x, y: a.y }, b], (b) => [a, { x: a.x, y: b.y }, b]];

  function cablePlan() {
    const e = eng();
    const mwA = monWorld();
    const mw = mwA ? { x: mwA.x, y: mwA.y } : null;
    // every run starts at the patch bay; with no patch bay, monitor world stands in
    const pbIt = patchItem();
    const pb = pbIt ? { x: pbIt.x, y: pbIt.y, it: pbIt } : null;
    const dest = pb || mw;
    const boxes = e.boxes;
    const used = new Map(boxes.map((b) => [b.id, 0]));
    // nothing is cabled until there is a stage box (Mike, 25 Dec)
    const cabled = boxes.length > 0;
    const routes = e.routes || {};
    // added by hand and not given a box yet: a number on the list, with no patch and no cable
    const unpatched = (c) => c.noAuto && !c.box;
    const channelsOn = (id) => state.channels.filter((c) => c.itemId === id && !unpatched(c)).length;
    // runs laid by hand. One from a piece into a box, the patch bay or monitor
    // world takes the place of that piece's automatic run.
    const hand = [];
    const fed = new Map(); // item id -> the hand run that feeds it
    const touched = new Set(); // items with any hand run on them
    (e.xlr || []).forEach((run) => {
      const a = runEnd(run.a), b = runEnd(run.b);
      if (!a || !b) return;
      let pts = [a, ...(run.via || []), b];
      // into the patch bay: by its input side. Turns you laid are left alone.
      const inB = !!(b.it && b.it.patch), inA = !!(a.it && a.it.patch);
      if (inA !== inB) {
        const src = inB ? a : b, via = inB ? run.via || [] : [...(run.via || [])].reverse(), bay = (inB ? b : a).it;
        let end;
        if (via.length) end = [src, ...via, intoPatch([(to) => [src, to]], bay).pop()];
        else end = intoPatch([(to) => [src, to], ...corners(src)], bay);
        pts = inB ? end : end.reverse();
      }
      const h = { key: 'hand:' + run.id, run, a, b, pts, box: b.box || a.box || null, count: 1 };
      [[a, b], [b, a]].forEach(([from, to]) => {
        if (!from.it) return;
        touched.add(from.it.id);
        if (from.it.patch || isBox(from.it) || !(to.box || (to.it && to.it.patch) || (mwA && inWorld(to, mwA)))) return;
        fed.set(from.it.id, h);
        // a kit or a stereo pair needs that many XLRs along the same way
        h.count = Math.max(1, channelsOn(from.it.id));
        h.box = to.box || null;
      });
      h.len = runLen(a, b, pts);
      h.cable = pickSize(h.len);
      hand.push(h);
    });
    // racks with a patch of their own (Mike, 29 Dec)
    const rackPlans = new Map(state.items.filter((i) => i.rack && i.rackPatch).map((i) => [i.id, { it: i, plan: rackPlan(i), rx: rxSockets(i), chans: state.channels.filter((c) => c.itemId === i.id && c.rx) }]));
    const inputs = [];
    state.channels.forEach((c, i) => {
      const src = c.itemId && getItem(c.itemId);
      if (src && isBox(src)) return;
      const rp = c.rx && src && rackPlans.get(src.id);
      const at = rp && rp.rx[c.rxk != null ? c.rxk : rp.chans.indexOf(c)];
      if (at) { inputs.push({ c, ch: i + 1, name: c.name, src, box: null, manual: true, patch: null, pts: null, len: 0, cable: null, rp: at }); return; }
      if (unpatched(c)) { inputs.push({ c, ch: i + 1, name: c.name, src: src || null, box: null, manual: false, patch: null, pts: null, len: 0, cable: null, off: !src }); return; }
      const home = c.box === 'home';
      let box = c.box && !home ? boxes.find((b) => b.id === c.box) : null;
      const manual = !!box || home;
      const h = src && fed.get(src.id);
      if (h) {
        box = h.box;
        let patch = null;
        if (box) { const nx = used.get(box.id) + 1; used.set(box.id, nx); patch = c.socket && c.box === box.id ? c.socket : nx; }
        inputs.push({ c, ch: i + 1, name: c.name, src, box, manual, patch, pts: null, len: h.len, cable: null, hand: h });
        return;
      }
      if (!src) {
        // on the list but not on the plot: patched, but no run to measure
        let patch = null;
        if (box) { const nx = used.get(box.id) + 1; used.set(box.id, nx); patch = c.socket && c.box === box.id ? c.socket : nx; }
        inputs.push({ c, ch: i + 1, name: c.name, src: null, box, manual, patch, pts: null, len: 0, cable: null, off: true });
        return;
      }
      // a radio receiver in the patch bay's own rack is already there
      const inRack = !!(c.rx && pb && src === pb.it);
      if (inRack && !box) { inputs.push({ c, ch: i + 1, name: c.name, src, box: null, manual, patch: null, pts: null, len: 0, cable: null, inRack, home: true }); return; }
      if (!cabled) { inputs.push({ c, ch: i + 1, name: c.name, src, box: null, manual, patch: null, pts: null, len: 0, cable: null }); return; }
      if (!box && !home) {
        const byDist = boxes.slice().sort((p, q) => manhattan(src, p) - manhattan(src, q));
        box = byDist.find((b) => used.get(b.id) < b.ch) || byDist[0] || null;
      }
      let patch = null;
      if (box) { const nx = used.get(box.id) + 1; used.set(box.id, nx); patch = c.socket && c.box === box.id ? c.socket : nx; }
      const to = box || dest;
      if (!to) { inputs.push({ c, ch: i + 1, name: c.name, src, box: null, manual, patch, pts: null, len: 0, cable: null }); return; }
      // a mic to its local box is a short direct run; straight to monitor world goes round the edge
      const key = 'in:' + c.id;
      let pts;
      if (!box && pb) pts = routes[key] ? [src, ...routes[key], intoPatch([(q) => [src, q]], pb.it).pop()] : intoPatch([(q) => routePts(src, q), ...corners(src)], pb.it);
      else pts = routes[key] ? [src, ...routes[key], to] : tidy(box && c.run ? fanPts(c.run, src, box) : box ? [src, { x: to.x, y: src.y }, to] : routePts(src, to));
      const len = runLen(src, to, pts);
      inputs.push({ key, c, ch: i + 1, name: c.name, src, box, manual, patch, pts, len, cable: pickSize(len), inRack });
    });
    const viaPts = (a, v, b) => [a, { x: a.x, y: v.y }, { x: v.x, y: v.y }, { x: v.x, y: b.y }, b];
    let sockets = [];
    if (pb) {
      const { along } = patchFace(pb.it);
      const across = (b) => b.x * along.x + b.y * along.y;
      sockets = boxes.filter((b) => (b.link === undefined ? used.get(b.id) > 0 : !!b.link)).sort((p, q) => across(p) - across(q));
    }
    const looms = boxes.map((b, bi) => {
      const n = used.get(b.id);
      // "Connect to monitor world" tick box; untouched boxes connect once they carry inputs
      const on = b.link === undefined ? n > 0 : !!b.link;
      if (!dest) return { box: b, used: n, on, cap: b.ch, pts: null, len: 0, cable: null };
      // each link gets its own lane so the runs read as a dressed bundle;
      // a dragged corner (b.via) takes the run where you put it
      const key = 'box:' + b.id;
      let pts;
      if (pb) {
        const k = sockets.indexOf(b), n = k < 0 ? 1 : sockets.length;
        const into = (runs) => intoPatch(runs, pb.it, Math.max(0, k), n);
        if (routes[key]) pts = [b, ...routes[key], into([(q) => [b, q]]).pop()];
        else if (b.via) pts = into([(q) => viaPts(b, b.via, q)]);
        else pts = into([(q) => routePts(b, q, bi * 3), ...corners(b)]);
      } else pts = routes[key] ? [b, ...routes[key], dest] : tidy(b.via ? viaPts(b, b.via, dest) : routePts(b, dest, bi * 3));
      const len = runLen(b, dest, pts);
      return { key, box: b, used: n, on, cap: b.ch, pts, len, cable: pickSize(len, true) };
    });
    // one bundle of multipins from a patched rack to each rack it sends lines to
    const rackLinks = [];
    rackPlans.forEach(({ it, plan }) => plan.links.forEach((l) => {
      const to = getItem(l.to);
      if (!to) return;
      const key = `rack:${it.id}:${l.to}`;
      // out of the face with the rack's panels, into that side of the other
      const f = patchFace(it);
      const face = (v) => ({ x: it.x + f.out.x * v, y: it.y + f.out.y * v });
      const a = face(f.hd), lead = face(f.hd + 6), b = { x: to.x, y: to.y, it: to };
      const pts = routes[key] ? [a, ...routes[key], intoPatch([(q) => [a, q]], to).pop()] : intoPatch([(q) => [a, ...routePts(lead, q)], ...corners(lead).map((way) => (q) => [a, ...way(q)])], to);
      const len = runLen(a, b, pts);
      rackLinks.push({ key, from: it, to, lines: l.n, cable: pickSize(len, true), conns: SP.rackPatch.connectors(l.n, plan.cable), names: SP.rackPatch.names(l.n, plan.cable, plan.start[l.to]), pts, len });
    }));
    const main = null;
    const sends = [];
    if (mw) {
      state.mixes.forEach((m, i) => {
        const it = m.itemId && getItem(m.itemId);
        if (!it || m.kind === 'iem' || /iem|bodypack/.test(getDef(it.ref).art || '')) return; // in-ears are wireless
        if (touched.has(it.id)) return; // cabled by hand
        if (!cabled) { sends.push({ mix: i + 1, name: m.name, it, pts: null, len: 0, cable: null }); return; }
        const key = 'send:' + m.id;
        const pts = routes[key] ? [mw, ...routes[key], it] : tidy(routePts(mw, it, -4 - (i % 3) * 2));
        const len = runLen(mw, it, pts);
        sends.push({ key, mix: i + 1, name: m.name, it, pts, len, cable: pickSize(len) });
      });
    }
    // pull list: how many of each length to bring
    const pull = {};
    const add = (kind, c) => {
      if (!c) return;
      const k = kind + '|' + c.size;
      pull[k] = (pull[k] || 0) + c.n;
    };
    inputs.forEach((r) => add('Mic / line (XLR)', r.cable));
    sends.forEach((r) => add('Monitor send', r.cable));
    looms.filter((r) => r.on).forEach((r) => add(e.multi === 'ww' ? 'Stage Box link (Whirlwind multipin)' : 'Stage Box link (LK multipin)', r.cable));
    rackLinks.forEach((r) => add(`Rack link (${r.conns.short} multipin)`, r.cable && { size: r.cable.size, n: r.cable.n * r.conns.count }));
    hand.forEach((h) => add('Mic / line (XLR)', h.cable && { size: h.cable.size, n: h.cable.n * h.count }));
    return { mw, mwA, pb, dest, main, boxes, inputs, looms, sends, hand, rackLinks, pull };
  }

  function cableMarkup(hair, interactive) {
    if (!state.eng && tab !== 'engineer') { if (interactive) drawnRuns = []; return ''; }
    return inUnits('engineer', () => cableMarkup_(hair, interactive));
  }
  // Every run that shows: the XLRs you laid always do; boxes and automatic runs
  // follow the two show settings (and always show in Audio I/O).
  function shownRuns(plan, hair, interactive) {
    const e = eng();
    const show = e.show || tab === 'engineer';
    // templates show their stage boxes without the cable runs
    const auto = show && (e.runs !== false || (interactive && tab === 'engineer'));
    const lab = e.labels || 'boxes';
    const all = lab === 'all';
    const tint = (b) => (b && b.colour && b.colour.toLowerCase() !== '#1a1a1c' ? b.colour : '');
    const out = [];
    if (auto) plan.inputs.forEach((r) => {
      if (!r.pts) return;
      // the fanned string lines are solid, in their box's colour
      const fan = r.c.run && r.box && r.box.colour;
      out.push({ key: r.key, pts: r.pts, col: fan || '#8a8a92', w: Math.max(hair * 1.5, fan ? 1 : 0.8), dash: fan ? '' : '3 2', label: all && r.cable ? r.cable.label : '', len: r.len });
    });
    if (auto) plan.sends.forEach((r) => r.pts && out.push({ key: r.key, pts: r.pts, col: '#4a4a52', w: Math.max(hair * 1.5, 0.8), dash: '5 2', label: all ? r.cable.label : '', len: r.len }));
    // stage box links: a black multi with the box colour down the middle (Mike, 23 Dec)
    if (auto) plan.looms.filter((r) => r.on && r.pts).forEach((r) => out.push({ key: r.key, pts: r.pts, col: '#111113', w: Math.max(hair * 5, 3), dash: '', label: lab !== 'none' && r.cable ? r.cable.label : '', firstLeg: true, stripe: tint(r.box), len: r.len }));
    if (auto) plan.rackLinks.forEach((r) => out.push({ key: r.key, pts: r.pts, col: '#111113', w: Math.max(hair * 5, 3), dash: '', label: lab !== 'none' && r.cable ? `${r.names} ${r.cable.label}` : '', firstLeg: true, len: r.len }));
    plan.hand.forEach((h) => out.push({ key: h.key, pts: h.pts, col: tint(h.box) || '#26262b', w: Math.max(hair * 2.4, 1.3), dash: '', label: lab !== 'none' ? (h.count > 1 ? h.count + ' × ' : '') + h.cable.label : '', plugs: true, len: h.len }));
    return out;
  }
  function cableMarkup_(hair, interactive) {
    const e = eng();
    const plan = cablePlan();
    const runs = shownRuns(plan, hair, interactive);
    if (interactive) drawnRuns = runs;
    const lenTag = (p, t, c) => {
      const w = t.length * 3.6 + 6;
      return `<g transform="translate(${f(p.x)} ${f(p.y)})"><rect x="${f(-w / 2)}" y="-5" width="${f(w)}" height="10" rx="2" fill="#fff" stroke="${c}" stroke-width="0.6"/><text y="0" font-family="Helvetica, Arial, sans-serif" font-size="6.5" text-anchor="middle" dominant-baseline="central" fill="#222">${esc(t)}</text></g>`;
    };
    const line = (r) => {
      const d = 'M' + r.pts.map((p) => `${f(p.x)} ${f(p.y)}`).join(' L');
      // label sits on the leg out of the box, or else the middle of the longest leg
      let best = 0, mid = r.pts[0];
      const l0 = Math.abs(r.pts[1].x - r.pts[0].x) + Math.abs(r.pts[1].y - r.pts[0].y);
      if (r.firstLeg && l0 > 30) { best = Infinity; mid = { x: (r.pts[0].x + r.pts[1].x) / 2, y: (r.pts[0].y + r.pts[1].y) / 2 }; }
      r.pts.slice(1).forEach((p, i) => { const q = r.pts[i]; const l = Math.abs(p.x - q.x) + Math.abs(p.y - q.y); if (l > best) { best = l; mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; } });
      const halo = interactive && selRun && selRun.key === r.key ? `<path d="${d}" fill="none" stroke="#1d8fd8" stroke-width="${f(r.w + 7 * hair)}" stroke-linejoin="round" stroke-linecap="round" opacity="0.45"/>` : '';
      const core = r.stripe ? `<path d="${d}" fill="none" stroke="${r.stripe}" stroke-width="${f(r.w * 0.4)}" stroke-linejoin="round"/>` : '';
      const plug = Math.max(hair * 3.4, 1.6);
      const plugs = r.plugs ? [r.pts[0], r.pts[r.pts.length - 1]].map((p) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(plug)}" fill="${r.col}" stroke="#fff" stroke-width="${f(Math.max(hair, 0.4))}"/>`).join('') : '';
      return halo + `<path d="${d}" fill="none" stroke="${r.col}" stroke-width="${f(r.w)}"${r.dash ? ` stroke-dasharray="${r.dash}"` : ''} stroke-linejoin="round" opacity="${r.stripe || r.plugs ? 1 : 0.85}"/>` + core + plugs + (r.label ? lenTag(mid, r.label, r.col) : '');
    };
    let s = '<g class="cables" pointer-events="none">' + runs.map(line).join('') + '</g>';
    if (!(e.show || tab === 'engineer')) return s;
    plan.looms.forEach((r) => {
      const b = r.box;
      const over = r.used > r.cap;
      s += `<g${interactive ? ` class="sbox" data-sbox="${b.id}" style="cursor:move"` : ''} transform="translate(${f(b.x)} ${f(b.y)})">`;
      // the box itself, life size, with its sockets
      const def = getDef(boxRef(b.ch));
      const pic = itemArt({ ref: def.id, w: def.w, d: def.d, h: def.h, o: { ...(def.o || {}), ch: b.ch }, mo: { ch: b.ch, stripe: b.colour || '' } });
      // a finger can still pick up a box this small
      if (interactive) {
        const hw = Math.max(def.w / 2 + 1, 14 * hair), hd = Math.max(def.d / 2 + 1, 14 * hair);
        s += `<rect x="${f(-hw)}" y="${f(-hd)}" width="${f(hw * 2)}" height="${f(hd * 2)}" fill="none" pointer-events="all"/>`;
      }
      s += `<g transform="translate(${f(-def.w / 2)} ${f(-def.d / 2)})">${pic}</g>`;
      // name and sockets used, on a tag under it in the box colour
      const count = `${r.used}/${r.cap}`;
      const tw = b.name.length * 3.2 + count.length * 2.2 + 8, ty = def.d / 2 + 1.4;
      s += `<rect class="sbtag" x="${f(-tw / 2)}" y="${f(ty)}" width="${f(tw)}" height="7.6" rx="1.8" fill="#fff" stroke="${over ? '#b3261e' : b.colour || '#1a1a1c'}" stroke-width="${over ? 1.6 : 1.1}"/>`;
      s += `<text y="${f(ty + 3.9)}" font-family="Helvetica, Arial, sans-serif" font-size="5" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#111">${esc(b.name)}<tspan dx="2" font-size="3.8" font-weight="normal" fill="${over ? '#b3261e' : '#555'}">${count}</tspan></text></g>`;
    });
    return s;
  }

  /* ------------------------------------------- laying and steering XLRs */

  const segDist = (p, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  // the drawn run nearest a point, and which leg of it
  function runAt(p, tol) {
    let best = null;
    drawnRuns.forEach((r) => {
      for (let i = 0; i + 1 < r.pts.length; i++) {
        const d = segDist(p, r.pts[i], r.pts[i + 1]);
        if (d <= tol && (!best || d <= best.d)) best = { key: r.key, seg: i, d };
      }
    });
    return best;
  }
  const handId = (key) => (key.startsWith('hand:') ? key.slice(5) : '');
  const handRun = (key) => (eng().xlr || []).find((r) => r.id === handId(key));
  const copyPt = (p) => ({ x: p.x, y: p.y });
  // the turns in a run: your own, or the automatic route's corners to start from
  function turnsOf(key, pts) {
    if (handId(key)) { const laid = handRun(key).via || []; return (laid.length ? laid : pts.slice(1, -1)).map(copyPt); }
    const own = (eng().routes || {})[key];
    if (own) return own.map(copyPt);
    return pts.slice(1, -1).map(copyPt);
  }
  function setTurns(key, via) {
    const e = eng();
    if (handId(key)) { handRun(key).via = via; return; }
    e.routes = { ...(e.routes || {}), [key]: via };
    if (key.startsWith('box:')) { const b = e.boxes.find((x) => 'box:' + x.id === key); if (b) delete b.via; }
  }
  // what an XLR dropped at a point plugs into: a stage box, a piece, or nothing
  function endAt(p, tol) {
    const e = eng();
    if (e.show || tab === 'engineer') {
      const b = e.boxes.find((x) => { const d = getDef(boxRef(x.ch)); return Math.abs(p.x - x.x) <= Math.max(d.w / 2 + 1, tol) && Math.abs(p.y - x.y) <= Math.max(d.d / 2 + 1, tol); });
      if (b) return { box: b.id };
    }
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      const art = getDef(it.ref).art;
      if (isStaging(it) || art === 'text' || art === 'arrow' || art === 'number') continue;
      const a = aabb(it);
      if (p.x >= a.x1 - tol / 3 && p.x <= a.x2 + tol / 3 && p.y >= a.y1 - tol / 3 && p.y <= a.y2 + tol / 3) return { item: it.id };
    }
    return { x: snapV(p.x), y: snapY(p.y) };
  }
  const sameEnd = (a, b) => (a.item && a.item === b.item) || (a.box && a.box === b.box);

  function startLaying() {
    if (placingPerf) stopPlacing();
    if (SP.view3d && SP.view3d.active) SP.view3d.show(false);
    sel.clear();
    selRun = null;
    laying = { a: null, via: [], pointer: null };
    svg.style.cursor = 'crosshair';
    if (phoneMq.matches) setPhoneBar(false);
    renderScene();
    renderPanel();
  }
  function stopLaying() {
    if (!laying) return;
    laying = null;
    svg.style.cursor = '';
    renderOverlay();
  }
  function layTap(p) {
    if (!laying) return;
    const end = endAt(p, 12 / view.s);
    if (!laying.a) laying.a = end;
    else if (end.item || end.box) {
      if (!sameEnd(end, laying.a)) return finishLaying(end);
    } else {
      // tapping the last turn again ends the run there
      const last = laying.via[laying.via.length - 1];
      if (last && Math.hypot(end.x - last.x, end.y - last.y) < 14 / view.s) return finishLaying();
      laying.via.push(end);
    }
    renderOverlay();
  }
  function finishLaying(end) {
    if (!laying) return;
    const via = laying.via.slice();
    const b = end || via.pop();
    if (!laying.a || !b) return stopLaying();
    const run = { id: uid('x'), a: laying.a, b, via };
    eng().xlr = [...(eng().xlr || []), run];
    stopLaying();
    selRun = { key: 'hand:' + run.id };
    commit();
    toast('XLR run. Drag it, or its dots, to send it a different way.');
  }
  function removeRun(key) {
    const e = eng();
    e.xlr = (e.xlr || []).filter((r) => r.id !== handId(key));
    selRun = null;
    commit();
  }
  // drag a dot, a leg or a whole new turn
  function steerRun(d, p, e) {
    const run = drawnRuns.find((r) => r.key === d.key);
    if (!run) return;
    selRun = { key: d.key };
    sel.clear();
    if (!d.turns) {
      d.turns = turnsOf(d.key, run.pts);
      // a drag on a leg puts a new turn in it
      if (d.leg != null) {
        d.at = d.leg;
        d.turns.splice(d.at, 0, copyPt(p));
      } else if (handId(d.key) && (d.idx === 0 || d.idx === run.pts.length - 1)) d.end = d.idx === 0 ? 'a' : 'b';
      else d.at = d.idx - 1;
    }
    const q = { x: snapV(p.x, e), y: snapY(p.y, e) };
    if (d.end) { handRun(d.key)[d.end] = q; return; }
    // square up with the point either side when close
    const around = [d.turns[d.at - 1] || run.pts[0], d.turns[d.at + 1] || run.pts[run.pts.length - 1]];
    around.forEach((n) => {
      if (Math.abs(q.x - n.x) < 6 / view.s) q.x = n.x;
      if (Math.abs(q.y - n.y) < 6 / view.s) q.y = n.y;
    });
    d.turns[d.at] = q;
    setTurns(d.key, d.turns);
  }
  let lastDot = null; // for a double tap on a dot
  function releaseRun(d, e) {
    if (d.moved) {
      // an end dropped on a piece or a box plugs into it
      if (d.end && e) handRun(d.key)[d.end] = endAt(toWorld(e), 12 / view.s);
      // a turn dropped on its neighbour is taken out
      else if (!d.end) {
        const run = drawnRuns.find((r) => r.key === d.key), q = d.turns[d.at];
        if (run && [run.pts[d.at], run.pts[d.at + 2]].some((n) => n && Math.hypot(n.x - q.x, n.y - q.y) < 6 / view.s)) {
          d.turns.splice(d.at, 1);
          setTurns(d.key, d.turns);
        }
      }
      commit();
      return;
    }
    if (d.pick) {
      selRun = { key: d.key };
      sel.clear();
      renderScene();
      renderPanel();
      return;
    }
    // double tap on a turn takes it out
    if (d.idx != null) {
      const now = Date.now(), id = d.key + ':' + d.idx;
      if (lastDot && lastDot.id === id && now - lastDot.t < 450) {
        const run = drawnRuns.find((r) => r.key === d.key);
        if (run && d.idx > 0 && d.idx < run.pts.length - 1) {
          const turns = turnsOf(d.key, run.pts);
          turns.splice(d.idx - 1, 1);
          setTurns(d.key, turns);
          commit();
        }
        lastDot = null;
        return;
      }
      lastDot = { id, t: now };
    }
    renderOverlay();
  }
  // back to the automatic route, or (for one you laid) straight from end to end
  function straightenRun(key) {
    const e = eng();
    if (handId(key)) { const r = handRun(key); if (r) r.via = []; }
    else {
      if (e.routes) delete e.routes[key];
      const b = e.boxes.find((x) => 'box:' + x.id === key);
      if (b) delete b.via;
    }
    commit();
  }
  // XLRs laid to pieces or boxes that have gone go with them
  function dropRunsTo(kind, ids) {
    const e = state.eng;
    if (e && e.xlr) e.xlr = e.xlr.filter((r) => ![r.a, r.b].some((end) => end[kind] && ids.has(end[kind])));
  }

  // the dots on the picked run, and the run being laid
  function runOverlay(px) {
    let out = '';
    if (laying && laying.a) {
      const a = runEnd(laying.a);
      if (a) {
        const pts = [a, ...laying.via];
        const to = laying.pointer ? [...pts, laying.pointer] : pts;
        if (to.length > 1) out += `<path d="M${to.map((p) => `${f(p.x)} ${f(p.y)}`).join(' L')}" fill="none" stroke="#1d8fd8" stroke-width="${f(Math.max(2.5 * px, 1.3))}" stroke-dasharray="${f(7 * px)} ${f(4 * px)}" stroke-linejoin="round" pointer-events="none"/>`;
        out += pts.map((p, i) => `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f((i ? 4.5 : 7) * px)}" fill="${i ? '#fff' : '#1d8fd8'}" stroke="#1d8fd8" stroke-width="${f(2 * px)}" pointer-events="none"/>`).join('');
      }
    }
    if (!selRun || laying) return out;
    const run = drawnRuns.find((r) => r.key === selRun.key);
    if (!run || (tab !== 'engineer' && !handId(run.key))) return out;
    const hand = !!handId(run.key);
    const dot = (id, x, y, r, fill, title) => `<g data-rh="${id}" style="cursor:grab"><title>${title}</title><circle cx="${f(x)}" cy="${f(y)}" r="${f(14 * px)}" fill="transparent"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * px)}" fill="${fill}" stroke="#1d8fd8" stroke-width="${f(2 * px)}"/></g>`;
    // a small dot in the middle of each long leg makes a new turn
    run.pts.slice(1).forEach((p, i) => {
      const q = run.pts[i];
      if (Math.hypot(p.x - q.x, p.y - q.y) * view.s > 44) out += dot('m:' + i, (p.x + q.x) / 2, (p.y + q.y) / 2, 3.5, '#cfe8f8', 'Drag to add a turn');
    });
    run.pts.forEach((p, i) => {
      const end = i === 0 || i === run.pts.length - 1;
      if (end && !hand) return;
      out += dot('v:' + i, p.x, p.y, end ? 7 : 6, end ? '#1d8fd8' : '#fff', end ? 'Drag to plug it in somewhere else' : 'Drag to move this turn. Double-tap to take it out.');
    });
    return out;
  }
  // a bar at the top of the plot says what to do with an XLR
  function renderRunBar() {
    let bar = $('runBar');
    let html = '';
    if (laying) {
      html = !laying.a ? '<span>Tap where the XLR starts</span><button type="button" data-run="cancel">Cancel</button>'
        : `<span>Tap to add turns, then tap where it ends</span>${laying.via.length ? '<button type="button" data-run="back">Undo Turn</button><button type="button" data-run="finish">Finish Here</button>' : ''}<button type="button" data-run="cancel">Cancel</button>`;
    } else if (selRun) {
      const run = drawnRuns.find((r) => r.key === selRun.key);
      const hand = run && handId(run.key);
      if (run && (hand || tab === 'engineer')) {
        const len = run.len != null ? run.len : null;
        html = `<span>${run.key.startsWith('box:') ? 'Stage Box link' : 'XLR'}${len != null ? ' · ' + inUnits('engineer', () => fmtLen(len)) : ''} · drag to steer it</span><button type="button" data-run="straight">${hand ? 'Straighten' : 'Auto route'}</button>${hand ? '<button type="button" data-run="delete">Delete</button>' : ''}<button type="button" data-run="done">Done</button>`;
      }
    }
    if (!bar) {
      if (!html) return;
      bar = document.createElement('div');
      bar.id = 'runBar';
      bar.className = 'place-bar';
      bar.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-run]');
        if (!b) return;
        const what = b.dataset.run;
        if (what === 'cancel') stopLaying();
        else if (what === 'back') { laying.via.pop(); renderOverlay(); }
        else if (what === 'finish') finishLaying();
        else if (what === 'straight') straightenRun(selRun.key);
        else if (what === 'delete') removeRun(selRun.key);
        else { selRun = null; renderScene(); }
      });
      wrap.appendChild(bar);
    }
    if (bar.dataset.html !== html) { bar.innerHTML = html; bar.dataset.html = html; }
    bar.hidden = !html;
  }

  // what an end of a laid XLR is plugged into, in words
  function endName(end, p) {
    if (end.box) return end.box.name;
    if (end.it) return end.it.label || getDef(end.it.ref).name;
    if (p.mwA && inWorld(end, p.mwA)) return 'Monitor world';
    return end.x < 0 || end.x > state.stage.w || end.y < 0 || end.y > state.stage.d ? 'Off stage' : 'A spot on stage';
  }

  // part: 'io' (the Patch tab: patch bay, stage boxes, patch list, pull list) or 'monitors' (monitor world and sends)
  // a channel's patch: box name and socket ("Kit 1-1"), or a home run
  const socketLabel = (r) => (r.rp ? `${r.rp.name}-${r.rp.socket}` : r.box ? `${r.box.name}-${r.patch}` : r.hand || r.home || r.c.box === 'home' ? 'Home run' : '');
  function boxOptions(p, r) {
    const opt = (v, name, on) => `<option value="${v}"${on ? ' selected' : ''}>${esc(name)}</option>`;
    const boxes = p.boxes.map((b) => opt(b.id, b.name, r.manual && r.box === b)).join('');
    // a receiver in the patch bay rack has no automatic box to go back to
    if (r.inRack) return opt('home', 'Home run', !r.box) + boxes;
    return opt('', r.c.noAuto ? 'Not patched' : 'Auto', false) + boxes + (p.boxes.length ? opt('home', 'Home run', r.c.box === 'home') : '');
  }
  // black or white writing on a box colour
  function inkOn(hex) {
    const [r, g, b] = [1, 3, 5].map((k) => parseInt(String(hex).slice(k, k + 2), 16));
    return r * 0.299 + g * 0.587 + b * 0.114 < 120 ? '#ffffff' : '#111111';
  }

  // the patch list on the Patch tab (Mike, 27 Dec): every channel, its box in
  // that box's colour, the patch and the cable length
  function patchList(p) {
    const paint = (b) => (b && b.colour ? ` style="background:${esc(b.colour)};color:${inkOn(b.colour)}"` : '');
    const rows = p.inputs.map((r) => {
      const box = r.rp ? `<a role="button" tabindex="0" class="linkish" data-act="rackPatch" data-id="${esc(r.src.id)}" title="${esc(r.rp.note)}">Rack Patch</a>` : r.hand ? `<i>XLR run</i>` : `<select data-chbox="1" aria-label="Box for channel ${r.ch}"${paint(r.box)}>${boxOptions(p, r)}</select>`;
      const cable = r.hand ? r.hand.cable : r.cable;
      return `<tr data-chb="${r.c.id}"><td class="num">${r.ch}</td><td class="pt-src"${r.off ? ' title="Not on the plot, so no cable length"' : ''}>${esc(r.name)}</td><td>${box}</td><td class="pt-patch"${paint(r.box)}>${esc(socketLabel(r)) || '<span class="muted">–</span>'}</td><td class="pt-len">${cable ? `<b>${cable.label}</b>` : '<span class="muted">–</span>'}</td></tr>`;
    }).join('');
    const get = state.channels.length ? '<div class="btn-row"><button data-act="exportList" title="Excel, PDF or CSV">Export Channel &amp; Patch List…</button></div>' : '';
    return `<div class="h3-row"><h3>Patch list · ${p.inputs.length}</h3></div>
      ${p.inputs.length ? `${get}<table class="list pt-table"><thead><tr><th>Ch</th><th>Source</th><th>Box</th><th>Patch</th><th>Cable</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">Channels show here once there are inputs on the Channel List.</p>'}`;
  }

  function engineerPanel(part = 'io') {
    const e = eng();
    const p = cablePlan();
    const unit = U() === 'm' ? 'm' : 'ft';
    const cab = (c) => (c ? `<b>${c.label}</b>` : '<span class="muted">–</span>');
    const boxRows = p.looms.map((r) => `<tr data-sb="${r.box.id}" class="${r.used > r.cap ? 'hl' : ''}"><td class="sb-col"><input type="color" data-swatches data-sbf="colour" value="${r.box.colour || '#1a1a1c'}" title="Box and cable colour" class="sb-colour"/></td><td><input data-sbf="name" value="${esc(r.box.name)}" style="width:4.5em"/></td><td><select data-sbf="ch">${BOX_SIZES.map((n) => `<option value="${n}"${r.box.ch === n ? ' selected' : ''}>${n}</option>`).join('')}</select></td><td>${r.used}/${r.cap}</td><td><label class="sb-link" title="Run a link from this box to ${p.pb ? 'the patch bay' : 'monitor world'}"><input type="checkbox" data-sbf="link" ${r.on ? 'checked' : ''}/> ${r.on ? (r.cable ? cab(r.cable) : 'Yes') : 'Connect'}</label></td><td class="sb-end">${lockButton('sbLock', r.box.lock, 'this box', r.box.id)}<button class="icon-btn" data-act="sbDel" data-id="${r.box.id}" title="Remove this box">×</button></td></tr>`).join('');
    const sendRows = p.sends.map((r) => `<tr><td class="num">M${r.mix}</td><td>${esc(r.name)}</td><td>${r.pts ? fmtLen(r.len) : '<span class="muted">–</span>'}</td><td>${cab(r.cable)}</td></tr>`).join('');
    const handRows = p.hand.map((h) => `<tr><td><button class="link-btn" data-act="xlrPick" data-id="${h.run.id}" title="Show it on the plot">${esc(endName(h.a, p))} → ${esc(endName(h.b, p))}</button></td><td>${h.count > 1 ? h.count + ' × ' : ''}${cab(h.cable)}</td><td><button class="icon-btn" data-act="xlrDel" data-id="${h.run.id}" title="Remove this XLR">×</button></td></tr>`).join('');
    const pull = Object.entries(p.pull)
      .sort()
      .map(([k, n]) => { const [kind, size] = k.split('|'); return `<tr><td>${esc(kind)}</td><td>${size} ${unit}</td><td><b>× ${n}</b></td></tr>`; })
      .join('');
    const total = p.inputs.concat(p.sends).reduce((s, r) => s + (r.cable ? r.cable.size * r.cable.n : 0), 0) + p.hand.reduce((s, h) => s + h.cable.size * h.cable.n * h.count, 0);
    const loomTotal = p.looms.filter((r) => r.on && r.cable).reduce((s, r) => s + r.cable.size * r.cable.n, 0);
    const intro = '<p class="muted" style="font-size:12px;margin:0 0 6px">Nothing is cabled until you add a Stage Box. Drag the boxes where they sit and each input runs into its nearest one, then on to the patch bay or monitor world. Drag any cable to steer it.</p>';
    const pi = p.pb && p.pb.it;
    const got = pi && pi.rack && rackInputs(pi.rack);
    const pbSay = !pi ? '' : pi.rack ? (got ? inputsSay(got) : 'No split, LK or input panel in it now') : `${pi.patch.ways}-way`;
    const pbSplit = !pi ? '' : pi.patch.split > 1 ? ', split to ' + pi.patch.to.slice(0, pi.patch.split).map(esc).join(', ') : pi.rack ? '' : ', no split';
    const rackSel = patchRacks().length ? `<div class="row one"><label class="fld"><span class="lbl">Existing racks</span><select id="ePatchRack">${rackChoices(pi && pi.rack ? pi.id : '', 'Choose a rack…')}</select></label></div>` : '';
    const patchSec = `<div class="h3-row"><h3>Patch bay</h3></div>${pi ? `<p style="margin:0 0 6px"><b>${esc(pi.label)}</b><br/><span class="muted" style="font-size:12px">${pbSay}${pbSplit}. Drag it on the plot to move it; right-click or double-tap it to change it.</span></p>
      ${rackSel}<div class="btn-row"><button data-act="patchEdit">Edit Patch Bay…</button><button data-act="patchDel">Remove</button></div>` : `<p class="muted" style="font-size:12px;margin:0 0 6px">Every Stage Box runs to it: a split rack, or one of your own racks.${p.mw ? ' Until you add one, boxes run to monitor world.' : ''}</p>${rackSel}<div class="btn-row"><button data-act="patchAdd" class="primary">+ Add Patch Bay</button></div>`}`;
    const mwShort = '';
    if (part === 'monitors') return `
      ${fold('mWorld', 'Monitor world', p.mwA ? `<p style="margin:0 0 6px"><b>${esc(p.mwA.label)}</b> · ${fmtLen(p.mwA.w)} wide × ${fmtLen(p.mwA.d)} deep · ${p.mwA.h ? fmtLen(p.mwA.h) + ' high' : 'floor level'}</p>
      <div class="btn-row"><button data-act="engPlace"${p.mwA.lock ? ' disabled' : ''}>Click on the plot to move it</button><button data-act="gotoStage">Size and Height…</button>${lockButton('worldLock', p.mwA.lock, 'monitor world', p.mwA.id)}</div>` : `<p class="empty">No monitor world yet. It goes downstage left, against the stage, ${fmtLen(WORLD_KINDS.monitor.w)} wide and ${fmtLen(WORLD_KINDS.monitor.d)} deep.</p><div class="btn-row"><button data-act="worldAdd" data-kind="monitor" class="primary">+ Add Monitor World</button></div>`)}
      ${monGearPanel()}
      ${fold('mSends', 'Monitor sends · ' + p.sends.length, p.sends.length ? `<table class="list"><thead><tr><th>Mix</th><th>To</th><th>Run</th><th>Cable</th></tr></thead><tbody>${sendRows}</tbody></table>` : `<p class="empty">${p.mw ? 'Wedges and fills with a mix show here.' : 'Add monitor world to work out the sends.'}</p>`)}
`;
    return `${intro}${patchSec}
      <div class="h3-row"><h3>Stage Boxes · ${p.boxes.length}</h3>${p.boxes.length ? '<button class="clear-all" data-act="clearBoxes">Clear All</button>' : ''}</div>
      ${p.boxes.length ? `<table class="list sb-table"><thead><tr><th>Colour</th><th>Box</th><th>Inputs</th><th>Used</th><th title="Stage Box link to the ${p.pb ? 'patch bay' : 'monitor world'}">Link</th><th></th></tr></thead><tbody>${boxRows}</tbody></table>` : '<p class="empty">No Stage Boxes yet, so nothing is cabled.</p>'}
      <div class="btn-row"><button data-act="sbAdd" class="primary">+ Add Stage Box</button><button data-act="xlrStart" title="Lay an XLR from one point to another, turning where you tap">Run an XLR</button></div>
      ${patchList(p)}
      ${p.rackLinks.length ? fold('ioRackLinks', 'Rack Links · ' + p.rackLinks.length, `<table class="list"><tbody>${p.rackLinks.map((r) => `<tr><td><button class="link-btn" data-act="rackPatch" data-id="${r.from.id}" title="Edit the Rack Patch">${esc(r.from.label)} → ${esc(r.to.label)}</button></td><td>${esc(r.names)}: ${r.lines} line${r.lines === 1 ? '' : 's'}, ${esc(r.conns.text)}</td><td>${cab(r.cable)}</td></tr>`).join('')}</tbody></table>`, true) : ''}
      ${p.hand.length ? fold('ioHand', 'XLRs you’ve run · ' + p.hand.length, `<table class="list"><tbody>${handRows}</tbody></table>`, true) : ''}
      ${p.looms.length && p.dest ? `<p class="muted" style="font-size:12px;margin:4px 0 0">Stage Box links: ${loomTotal} ${unit} in all.</p>` : ''}
      ${fold('ioPatch', 'Cable runs', `      <p class="muted" style="font-size:12px;margin:6px 0 0">Drag any cable on the plot to send it a different way. Tap one to see its dots, and double-tap a dot to take that turn out.</p>
      <div class="btn-row"><button data-act="routesReset">Reset the Automatic Runs</button></div>`)}
      ${fold('ioPull', 'Pull list' + (pull ? ` · ${total} ${unit}` : ''), `${pull ? `<table class="list"><tbody>${pull}</tbody></table><p class="muted" style="font-size:12px">XLR in all: ${total} ${unit}, not counting multipins.</p>` : '<p class="empty">Nothing to pull yet.</p>'}
      <div class="btn-row"><button data-act="engCsv">Download Cable List (CSV)</button></div>`, true)}
      <details class="eng-settings"><summary>Run Settings</summary>
        <div class="row one"><label class="fld"><span class="lbl">Long runs go</span><select id="eRoute"><option value="edge"${e.route === 'edge' ? ' selected' : ''}>To the upstage or downstage edge, along, back in</option><option value="direct"${e.route === 'direct' ? ' selected' : ''}>Straight across, then up or down</option></select></label></div>
        <div class="row one"><label class="fld"><span class="lbl">Multipin cable</span><select id="eMulti"><option value="lk"${e.multi === 'ww' ? '' : ' selected'}>LK</option><option value="ww"${e.multi === 'ww' ? ' selected' : ''}>Whirlwind MASS (American)</option></select></label></div>
        <div class="row"><label class="fld"><span class="lbl">Spare on every run</span><select id="eSpare">${[0, 5, 10, 15, 20, 25].map((v) => `<option value="${v}"${e.spare === v ? ' selected' : ''}>${v}%</option>`).join('')}</select></label>${numField('eEnds', 'Tails (both ends)', e.ends, { min: 0 })}</div>
        <label class="check"><input type="checkbox" id="eShow" ${e.show ? 'checked' : ''}/> Show Stage Boxes on the plot (also in exports)</label>
        <label class="check"><input type="checkbox" id="eRuns" ${e.runs !== false ? 'checked' : ''} ${e.show ? '' : 'disabled'}/> Show their cable runs too</label>
        <div class="row one"><label class="fld"><span class="lbl">Length labels</span><select id="eLabels">${[['boxes', 'Stage Box links only'], ['all', 'Every run'], ['none', 'None']].map(([v, n]) => `<option value="${v}"${e.labels === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <p class="muted" style="font-size:12px;margin:4px 0 0">Height differences between the deck, the wings and the floor are added to every run.</p>
      </details>`;
  }

  function downloadCableCSV() {
    return inUnits('engineer', downloadCableCSV_);
  }
  function downloadCableCSV_() {
    const p = cablePlan();
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const cl = (c) => (c ? c.label : '');
    let csv = 'Type,Ref,From,To,Patch,Run,Cable\n';
    p.rackLinks.forEach((r) => (csv += ['Rack link', '', q(r.from.label), q(r.to.label), q(`${r.names}: ${r.lines} on ${r.conns.text}`), q(fmtLen(r.len)), q(r.cable ? r.cable.label : '')].join(',') + '\n'));
    p.looms.filter((r) => r.on).forEach((r) => (csv += ['Stage Box link', '', q(r.box.name), p.pb ? 'Patch bay' : 'Monitor world', q(r.used + '/' + r.cap), q(r.cable ? fmtLen(r.len) : ''), q(cl(r.cable))].join(',') + '\n'));
    p.inputs.forEach((r) => (csv += ['Input', r.ch, q(r.name), q(r.rp ? r.rp.name : r.box ? r.box.name : r.hand ? endName(r.hand.b, p) : ''), q(r.rp || r.box ? socketLabel(r) : ''), q(r.cable ? fmtLen(r.len) : ''), q(cl(r.cable))].join(',') + '\n'));
    p.sends.forEach((r) => (csv += ['Monitor send', 'M' + r.mix, 'Monitor world', q(r.name), '', q(r.pts ? fmtLen(r.len) : ''), q(cl(r.cable))].join(',') + '\n'));
    p.hand.forEach((h) => (csv += ['XLR', '', q(endName(h.a, p)), q(endName(h.b, p)), '', q(fmtLen(h.len)), q((h.count > 1 ? h.count + ' x ' : '') + h.cable.label)].join(',') + '\n'));
    csv += '\nPull List\nType,Length,Quantity\n';
    Object.entries(p.pull).sort().forEach(([k, n]) => { const [kind, size] = k.split('|'); csv += [q(kind), q(size + (U() === 'm' ? ' m' : ' ft')), n].join(',') + '\n'; });
    download(new Blob([csv], { type: 'text/csv' }), fileBase('Cable List') + '.csv');
  }


  function downloadCSV() {
    const q = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
    const patch = new Map(inUnits('engineer', cablePlan).inputs.map((r) => [r.c.id, r]));
    let csv = 'Ch,Source,Instrument,Mic/DI,Stand,Patch,Cable,Notes\n';
    state.channels.forEach((c, i) => {
      const it = c.itemId && getItem(c.itemId);
      const r = patch.get(c.id), cable = r && (r.hand ? r.hand.cable : r.cable);
      csv += [i + 1, q(c.name), q(it ? it.label : ''), q(c.mic), q(c.stand), q(r ? socketLabel(r) : ''), q(cable ? cable.label : ''), q(c.notes)].join(',') + '\n';
    });
    download(new Blob([csv], { type: 'text/csv' }), fileBase('Channel List') + '.csv');
  }

  /* the channel list with its patch, as Excel or PDF (js/patchsheet.js) */

  // mics and DIs that want 48 V
  const PHANTOM = /condenser|\bactive\b|\bj48\b|\b(c ?(414|451|535|1000|214|519|12)|km ?1[6-9]\d|sm ?(27|81|94|98|137)|beta ?(87|91|98)a?|b(91|98)a?|e ?(865|901|908|914)|dpa|4011|4055|4099|mk ?4|ksm ?\d+|nt ?[1-9]|at ?(40|41|45)\d\d|ae ?\d{4}|u ?87|tlm ?\d+|ecm[- ]?\d+|pzm)/i;
  // where on stage a source sits: USL, CS, DSR, OSR (off stage right)...
  function stageSpot(it) {
    if (!it) return '';
    const st = state.stage;
    if (it.x < 0) return 'OSR';
    if (it.x > st.w) return 'OSL';
    const deep = it.y < st.d / 3 ? 'US' : it.y > (st.d * 2) / 3 ? 'DS' : '';
    const side = it.x < st.w / 3 ? 'R' : it.x > (st.w * 2) / 3 ? 'L' : 'C';
    return deep ? deep + side : side === 'C' ? 'CS' : 'S' + side;
  }
  function patchData() {
    return inUnits('engineer', () => {
      const p = cablePlan();
      const where = p.pb ? 'patch bay' : 'monitor world';
      const split = p.pb && p.pb.it.patch.split > 1;
      const rows = p.inputs.map((r) => {
        const c = r.c, cable = r.hand ? r.hand.cable : r.cable;
        const mic = c.mic || '';
        return {
          n: r.ch,
          // an imported list's own +48 column is kept at the front of the note
          phantom: /^48V\b/.test(c.notes || '') || PHANTOM.test(mic),
          patch: socketLabel(r) === 'Home run' ? 'HOME RUN' : socketLabel(r),
          colour: (r.box && r.box.colour) || '',
          box: r.rp ? r.rp.id : r.box ? r.box.id : null,
          socket: r.rp ? r.rp.socket : r.patch,
          source: r.name,
          mic,
          stand: c.stand ? c.stand.toUpperCase() : /\bdi\b|\bxlr\b|line/i.test(mic) ? '-' : '',
          position: r.src ? stageSpot(r.src) : c.pos || '',
          cable: cable ? cable.label : '',
          note: (c.notes || '').replace(/^48V( · |$)/, ''),
        };
      });
      const boxes = p.looms.map((l) => ({
        id: l.box.id,
        name: l.box.name,
        colour: l.box.colour || '',
        ways: l.box.ch,
        note: l.on && l.cable ? `${l.cable.label} to ${where}` : '',
      }));
      // a rack's own I/O, and its multipins, list like boxes (Mike, 29 Dec)
      const inRacks = new Map();
      p.inputs.filter((r) => r.rp).forEach((r) => {
        const b = inRacks.get(r.rp.id) || { id: r.rp.id, name: r.rp.name, colour: '', ways: 0, note: r.rp.note };
        b.ways = Math.max(b.ways, r.rp.socket, r.rp.ways);
        inRacks.set(r.rp.id, b);
      });
      boxes.push(...inRacks.values());
      const multi = eng().multi === 'ww' ? 'Whirlwind multipin' : 'multipin';
      // the multis from the boxes, listed under the channels
      const links = p.looms.filter((l) => l.on && l.cable).map((l) => ({
        patch: l.box.name,
        colour: l.box.colour || '',
        source: 'Stage Box link',
        mic: `${l.box.ch}-way ${multi}`,
        position: stageSpot(l.box),
        cable: l.cable.label,
        note: `To ${where}`,
      }));
      links.push(...p.rackLinks.map((r) => ({
        patch: r.names,
        colour: '',
        source: 'Rack link',
        mic: `${r.lines} line${r.lines === 1 ? '' : 's'}, ${r.conns.text}`,
        position: stageSpot(r.from),
        cable: r.cable ? r.cable.label : '',
        note: `${r.from.label} to ${r.to.label}`,
      })));
      const homeruns = rows.filter((r) => r.patch === 'HOME RUN').map((r) => ({ label: (split ? 'Split ' : 'Ch ') + r.n, source: r.source }));
      return { title: state.title || '', artist: state.info.band || '', logo: state.info.logo || '', rows, boxes, links, homeruns };
    });
  }
  // parts: { list, boxes } picks the channel list, the stage box patch or both
  async function downloadPatch(kind, parts, say = toast) {
    if (!state.channels.length) return say('The Channel List is empty');
    const what = parts && parts.list === false ? 'Patch List' : 'Channel List';
    try {
      const data = { ...patchData(), parts };
      const name = fileBase(what);
      if (kind === 'xlsx') download(new Blob([await SP.patchSheet.xlsx(data)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name + '.xlsx');
      else download(await SP.patchSheet.pdf(data), name + '.pdf');
      say(`${what} saved to your downloads`);
    } catch (err) {
      console.error(err);
      say('Sorry, the list could not be made: ' + err.message);
    }
  }

  /* -------------------------------------------------------- file actions */

  // every saved file says whose it is, what it is and when (Mike, 27 Dec):
  // "Artist - Channel List - 27-12-2026 18.05"
  function fileBase(what = 'Stage Plot') {
    const d = new Date(), two = (n) => String(n).padStart(2, '0');
    const when = `${two(d.getDate())}-${two(d.getMonth() + 1)}-${d.getFullYear()} ${two(d.getHours())}.${two(d.getMinutes())}`;
    const clean = (t) => String(t || '').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim();
    return [clean(state.info.band || state.title), clean(what), when].filter(Boolean).join(' - ');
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
    const out = { ...state, customUnits: SP.customUnits.used(state) };
    download(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }), fileBase('Stage Plot') + '.stageplot.json');
    toast('Plot saved to your downloads');
  };
  $('btnOpen').onclick = () => $('fileOpen').click();
  $('btnLast').onclick = () => openLast();
  $('btnShare').onclick = () => shareDialog();
  window.addEventListener('hashchange', () => { if (VIEW_ONLY || /^#view=/.test(location.hash)) location.reload(); });
  $('shareCopy').onclick = async () => { const u = $('shareUrl').value; try { await navigator.clipboard.writeText(u); toast('Link copied.'); } catch (e) { $('shareUrl').select(); document.execCommand('copy'); toast('Link copied.'); } };
  $('shareOpen').onclick = () => window.open($('shareUrl').value, '_blank', 'noopener');
  $('fileOpen').onchange = () => {
    const file = $('fileOpen').files[0];
    $('fileOpen').value = '';
    if (!file) return;
    file.text().then((txt) => {
      try {
        const data = JSON.parse(txt);
        // a rack file opens in the rack builder
        if (SP.rackBuilder.isRackFile(data)) return openRackBuilder(null, { data, name: file.name });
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
    // the venue backgrounds were cut to three shades of smoke and your own (2 Jan 2027)
    const was = { black: 'smoke', blackfloor: 'smoke', grey: 'smoke2', default: 'smoke3' }[state.settings.venueBg];
    if (was) state.settings.venueBg = was;
    // Smoke is the default now: a plot saved with the old default, Dark smoke, takes it
    const saved = data.settings || {};
    if (!saved.venueV && saved.venueBg === 'smoke') state.settings.venueBg = 'smoke2';
    // rack units of your own travel with the plot, and are kept by this browser
    if (state.customUnits) SP.customUnits.merge(state.customUnits, !VIEW_ONLY);
    delete state.customUnits;
    Object.values(state.custom || {}).forEach((d) => {
      if (!customLib[d.id]) customLib[d.id] = d;
    });
    // old plots kept the patch bay as a point; it is now a split rack on the plot
    if (state.eng && state.eng.patch) {
      const old = state.eng.patch;
      delete state.eng.patch;
      delete state.eng.mainVia;
      if (!state.items.some((i) => i.patch)) makeItem('patch-split', old.x, old.y);
    }
    // the orchestra builder used to add one show's desk lines; drop the ones
    // nobody has written a note on
    state.channels = (state.channels || []).filter((c) => !(c.local && !c.notes && /^((DX|FX|MFX|Track Drums) [LR]|Click)$/.test(c.name)));
    // set-up drum kits are drawn real size, so a saved one takes the current kit's footprint
    state.items.forEach((it) => {
      const def = getDef(it.ref);
      if (!def || def.model !== 'drumkit' || !(it.mo && it.mo.fixed) || !SP.drumKits) return;
      const k = SP.drumKits.size(kitOpts(it));
      if (k) { it.w = Math.round(k.w); it.d = Math.round(k.d); }
    });
    // K1 and K2 arrays are now their real size; ones saved at the old rough size take it
    state.items.forEach((it) => {
      const def = getDef(it.ref);
      const box = def && def.model === 'linearray' && ((it.mo && it.mo.box) || def.mo.box);
      if ((box !== 'k1' && box !== 'k2') || Math.abs(it.w - 1000 / 25.4) > 0.01 || Math.abs(it.d - 560 / 25.4) > 0.01) return;
      const b = paBoxSize(box);
      Object.assign(it, { w: b.w, d: b.d });
    });
    // performers are drawn life size; one saved with its old default footprint takes the new one
    state.items.forEach((it) => {
      const def = getDef(it.ref);
      if (!def || !def.was || (it.mo && it.mo.inst)) return;
      const [w, d, h] = def.was;
      if (it.w === w && it.d === d && (it.h === h || it.h == null)) Object.assign(it, { w: def.w, d: def.d, h: def.h });
    });
    // racks and patch bays take the current unit faces and case sizes
    state.items.forEach((it) => {
      if (it.rack) applyRack(it, it.rack);
      else if (it.patch) applyPatch(it, it.patch);
    });
    autoMixNames();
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
  // "With performers / models" and "With microphones": one choice each for
  // templates and orchestras, remembered
  const tickPref = (key) => ({
    get() { try { return localStorage.getItem(key) !== '0'; } catch (e) { return true; } },
    set(on) { try { localStorage.setItem(key, on ? '1' : '0'); } catch (e) { /* private browsing */ } },
  });
  SP.peoplePref = tickPref('spb.people');
  SP.micsPref = tickPref('spb.mics');

  // a player for a kit, keyboard or congas a template has placed: they play the
  // one that is there instead of bringing their own. `at` is in the item's own frame.
  function playerFor(it, ref, at, label, size, mo = {}, rot = it.rot || 0) {
    const a = ((it.rot || 0) * Math.PI) / 180, [x, y] = at;
    makeItem(ref, it.x + x * Math.cos(a) - y * Math.sin(a), it.y + x * Math.sin(a) + y * Math.cos(a), {
      mo: { ...(getDef(ref).mo || {}), ...mo, noRig: true }, w: size[0], d: size[1], h: size[2], rot, label, showLabel: false,
    });
  }

  function buildTemplate(t, people = SP.peoplePref.get(), mics = SP.micsPref.get()) {
    const fresh = defaultState();
    fresh.info = { ...state.info, notes: '', date: today() };
    state = fresh;
    // a template's positions are in feet on the stage it was drawn for (w × d);
    // the stage it gets is a neat size in metres (m), with everything centred on it
    const [W, D] = t.stage.m ? t.stage.m.map((v) => v * IN_PER_M) : [t.stage.w * 12, t.stage.d * 12];
    state.stage.w = W;
    state.stage.d = D;
    const dx = (W - t.stage.w * 12) / 2, dy = (D - t.stage.d * 12) / 2;
    const add = (ref, x, y, extra = {}) => {
      if (!people && isPerson({ ref })) return null;
      const def = getDef(ref);
      if (!mics && def.cat === 'Mics & Stands') return null;
      const over = { ...extra };
      // without microphones a singer holds none and a lectern has none
      if (!mics && isPerson({ ref })) over.mo = { ...(def.mo || {}), ...over.mo, noMic: true };
      if (!mics && def.model === 'lectern') over.mo = { ...(def.mo || {}), ...over.mo, mic: false };
      if (over.w) over.w *= 12;
      if (over.d) over.d *= 12;
      const it = makeItem(ref, x * 12 + dx, y * 12 + dy, over);
      kitFirst(it);
      if (extra.label) state.mixes.forEach((m) => m.itemId === it.id && (m.name = extra.label));
      return it;
    };
    // a guitarist or bassist; without performers the instrument waits on its
    // stand, at standY if the player would stand somewhere else
    add.player = (ref, instrument, x, y, extra, standY = y) => {
      if (people) return add(ref, x, y, extra);
      const it = add(instrument, x, standY, { label: getDef(ref).mo.inst === 'bass' ? 'Bass' : 'Guitar' });
      state.channels = state.channels.filter((c) => c.itemId !== it.id);
      return it;
    };
    // a real Audio I/O stage box (feet), shown without its cable runs
    add.box = (ch, x, y) => {
      const e = eng();
      e.boxes.push({ id: uid('sb'), name: 'SB' + (e.boxes.length + 1), ch, x: x * 12 + dx, y: y * 12 + dy });
      e.runs = false;
    };
    // kit that is only waiting (the next act backstage): drawn, not patched or named
    add.spare = (ref, x, y, extra) => {
      const it = add(ref, x, y, { showLabel: false, ...extra });
      if (!it) return null;
      state.channels = state.channels.filter((c) => c.itemId !== it.id);
      state.mixes = state.mixes.filter((m) => m.itemId !== it.id);
      return it;
    };
    add.drummer = (kit) => {
      if (!people) return;
      const g = SP.models && SP.models.make(getDef(kit.ref), kit, '3d');
      const th = (g && g.userData.throne) || { x: 0, z: -20, s: 1 };
      playerFor(kit, 'g-drummer-2-styles', [th.x, th.z], 'Drummer', [26, 30, 54 * (th.s || 1)]);
    };
    // the keys face the player, who stands upstage of them (turn the keyboard 180)
    add.keys = (kb) => {
      if (!people) return;
      const top = getDef(kb.ref).model === 'keyboard2' ? 35.8 : kb.h;
      playerFor(kb, 'p-keys', [0, kb.d / 2 + 2.9], 'Keys player', [28, 24, 68], { kbTop: top }, (kb.rot + 180) % 360);
    };
    add.percussion = (drums) => {
      if (people) playerFor(drums, 'g-percussionist-female-male-2', [0, -11], 'Percussionist', [30, 28, 68]);
    };
    // a player who holds the instrument: it comes off its stand, channels and all
    add.holds = (instrument, ref, x, y, extra) => {
      const who = add(ref, x, y, extra);
      if (!who) return;
      state.channels.forEach((c) => c.itemId === instrument.id && (c.itemId = who.id));
      state.items = state.items.filter((i) => i !== instrument);
    };
    // off-stage areas (wings, monitor world) and set dressing, sizes in feet
    add.world = (kind, x, y, w, d, label) => {
      const wd = addWorld(kind);
      Object.assign(wd, { x: x * 12 + dx, y: y * 12 + dy, w: w * 12, d: d * 12 });
      if (label) wd.label = label;
    };
    add.drape = (o) => Object.assign(setd(), { drape: true }, o);
    add.rig = (o) => Object.assign(rig(), o);
    t.build(add);
    // without microphones only the line (DI) channels are patched
    if (!mics) state.channels = state.channels.filter((c) => !c.mic || c.mic === 'DI');
    sel.clear();
  }
  // The drawing on a New plot card. Its items take seconds to render from their
  // 3D models, so that layer ('over') is a ready-made picture made by
  // tools/build-previews.js; the rest is drawn live, in the chosen units.
  function templateScene(t, people, mics, part) {
    const saved = state;
    buildTemplate(t, people, mics);
    const b = worldBounds(12);
    const opts = { hair: (b.x2 - b.x1) / 300, grid: false, interactive: false, idp: 't' + t.id };
    const out = {
      box: [b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1].map(f),
      under: part === 'over' ? '' : sceneMarkup({ ...opts, part: 'under' }),
      over: part === 'under' ? '' : sceneMarkup({ ...opts, part: 'over' }),
    };
    state = saved;
    return out;
  }
  function renderTemplates() {
    const variant = `${+SP.peoplePref.get()}${+SP.micsPref.get()}`;
    $('tplList').innerHTML = SP.templates
      .map((t) => {
        const { box: [x, y, w, h], under } = templateScene(t, undefined, undefined, 'under');
        const picture = t.id === 'blank' ? '' : `<image data-picture="${t.id}" href="assets/templates/${t.id}-${variant}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
        return `<button class="tpl" data-tpl="${t.id}"><svg viewBox="${x} ${y} ${w} ${h}">${under}${picture}</svg><b>${esc(t.name)}</b><span>${esc(shown(t.desc))}</span></button>`;
      })
      .join('');
  }
  // a card whose picture is missing draws its items itself
  $('tplList').addEventListener('error', (e) => {
    const id = e.target.getAttribute && e.target.getAttribute('data-picture');
    if (id) e.target.outerHTML = templateScene(SP.templates.find((t) => t.id === id), undefined, undefined, 'over').over;
  }, true);
  function previewTemplates() {
    const saved = JSON.stringify(state);
    renderTemplates();
    state = JSON.parse(saved);
  }
  $('btnNew').onclick = () => {
    $('tplPeople').checked = SP.peoplePref.get();
    $('tplMics').checked = SP.micsPref.get();
    previewTemplates();
    $('dlgNew').showModal();
    // a template is likely next, so fetch the performers' data now
    if (SP.peoplePref.get()) SP.models.loadPeople().catch(() => {});
  };
  [['tplPeople', SP.peoplePref], ['tplMics', SP.micsPref]].forEach(([id, pref]) =>
    $(id).addEventListener('change', (e) => {
      pref.set(e.target.checked);
      previewTemplates();
    })
  );
  $('tplList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tpl]');
    if (!b) return;
    const t = SP.templates.find((t) => t.id === b.dataset.tpl);
    $('dlgNew').close();
    if (t.id !== 'blank') toast('Setting the stage…');
    // let the window close first: drawing the items can take a moment
    requestAnimationFrame(() => setTimeout(() => {
      buildTemplate(t);
      $('plotTitle').value = '';
      commit();
      fitView();
    }));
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
  /* ------------------------------------------------- view-only share links */
  // The whole plot goes in the link itself (compressed), so it needs no server
  // and no account. Pictures the user added are left out to keep links short.
  const b64u = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = (t) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
  async function pipeBytes(bytes, stream) {
    const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await out.arrayBuffer());
  }
  function shareableState() {
    const s = JSON.parse(JSON.stringify(state));
    let dropped = false;
    const isPic = (v) => typeof v === 'string' && v.startsWith('data:');
    if (s.bg) { s.bg = null; dropped = true; }
    if (s.info && isPic(s.info.logo)) { s.info.logo = null; dropped = true; }
    if (s.set && isPic(s.set.backdrop)) { s.set.backdrop = null; dropped = true; }
    if (s.set && s.set.band && isPic(s.set.band.img)) { s.set.band = null; dropped = true; }
    if (s.skins && Object.keys(s.skins).length) dropped = true;
    delete s.skins;
    delete s.skinSrc;
    (s.items || []).forEach((it) => {
      if (it.mo && it.mo.logo) delete it.mo.logo;
      if (it.mo && it.mo.rug) it.mo.rug.logo = null;
      [it.mo && it.mo.caseLabel, it.rack && it.rack.caseLabel].forEach((c) => { if (c && isPic(c.img)) { delete c.img; dropped = true; } });
    });
    Object.values(s.custom || {}).forEach((d) => { if (isPic(d.img)) { d.img = null; dropped = true; } });
    s.customUnits = SP.customUnits.used(state);
    Object.values(s.customUnits).forEach((d) => { if (isPic(d.img)) { s.customUnits[d.id] = { ...d, img: null }; dropped = true; } });
    return { s, dropped };
  }
  async function makeShareLink() {
    const { s, dropped } = shareableState();
    const raw = new TextEncoder().encode(JSON.stringify(s));
    const packed = window.CompressionStream ? 'z' + b64u(await pipeBytes(raw, new CompressionStream('deflate-raw'))) : 'j' + b64u(raw);
    // the desktop app has no web address of its own, so its links open in the web app
    const base = window.SPB_DESKTOP ? window.SPB_DESKTOP.webUrl : location.origin + location.pathname;
    return { url: base + '#view=' + packed, dropped };
  }
  async function readShareLink() {
    const t = location.hash.slice(6);
    const bytes = unb64u(t.slice(1));
    const raw = t[0] === 'z' ? await pipeBytes(bytes, new DecompressionStream('deflate-raw')) : bytes;
    return JSON.parse(new TextDecoder().decode(raw));
  }
  async function shareDialog() {
    const d = $('dlgShare');
    $('shareUrl').value = 'Making the link…';
    $('shareNote').textContent = '';
    d.showModal();
    try {
      const { url, dropped } = await makeShareLink();
      $('shareUrl').value = url;
      $('shareNote').textContent = (dropped ? 'Pictures you added (backdrop photo, venue plan, logos, kick drum logo, rug artwork, your own rack front plates, case label pictures) are not included. ' : '') + 'The link holds a copy of the plot as it is now. Change the plot later and you need a new link.';
      $('shareUrl').select();
    } catch (e) {
      $('shareUrl').value = '';
      $('shareNote').textContent = 'This browser could not make the link.';
    }
  }
  async function bootViewOnly() {
    document.body.classList.add('view-only');
    $('plotTitle').readOnly = true;
    try {
      loadState(await readShareLink());
    } catch (e) {
      startEmpty();
      toast('That share link is broken or incomplete.');
    }
    $('plotTitle').value = state.title || state.info.band || 'Stage plot';
    document.title = ($('plotTitle').value || 'Stage plot') + ' · Stage Plot Builder';
    lastSnapshot = JSON.stringify(state);
    const r = state.rig;
    const hasRig = r && (r.us || r.ms || r.ds || r.front);
    $('voBar').innerHTML = `<span class="vo-tag">View only</span>
      ${hasRig ? `<label class="check"><input type="checkbox" id="voLights" ${r.off ? '' : 'checked'}/> Lighting rig</label><label class="check"><input type="checkbox" id="voBeams" ${r.beams ? 'checked' : ''}/> Light beams</label>` : ''}
      <label class="check"><input type="checkbox" id="voLabels" ${state.settings.showLabels ? 'checked' : ''}/> Labels</label>
      <label class="check"><input type="checkbox" id="voNums" ${state.settings.showChannels ? 'checked' : ''}/> Channel numbers</label>`;
    $('voBar').hidden = false;
    $('voBar').addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'voLights') state.rig.off = !t.checked;
      if (t.id === 'voBeams') state.rig.beams = t.checked;
      if (t.id === 'voLabels') state.settings.showLabels = t.checked;
      if (t.id === 'voNums') state.settings.showChannels = t.checked;
      renderCanvas();
      if (SP.view3d) SP.view3d.changed();
    });
    renderAll();
    requestAnimationFrame(() => fitView());
  }

  const LAST_KEY = 'spb.last.v1';
  function startEmpty() {
    buildTemplate(SP.templates.find((t) => t.id === 'blank'));
    setd().drape = true;
  }
  function hasLast() {
    try { return !!localStorage.getItem(LAST_KEY); } catch (e) { return false; }
  }
  function openLast() {
    try {
      const saved = localStorage.getItem(LAST_KEY);
      if (!saved) return toast('There is no earlier plot saved in this browser.');
      undoStack.push(JSON.stringify(state));
      redoStack = [];
      loadState(JSON.parse(saved));
      lastSnapshot = JSON.stringify(state);
      $('plotTitle').value = state.title || '';
      scheduleSave();
      renderAll();
      updateUndoButtons();
      fitView();
      toast('Opened your last plot.');
    } catch (e) {
      toast('That plot could not be opened.');
    }
  }
  // A toast with one button, e.g. "Open last plot".
  function toastAction(msg, label, fn) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.innerHTML = `${esc(msg)} <button class="toast-btn">${esc(label)}</button>`;
    el.querySelector('button').onclick = () => { el.classList.remove('show'); fn(); };
    el.classList.add('show', 'has-btn');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show', 'has-btn'), 9000);
  }

  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('has-btn');
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function renderAll() {
    registerSkins();
    renderCanvas();
    renderPanel();
  }

  new ResizeObserver(() => renderCanvas()).observe(wrap);

  // Desk photos and body data load when first needed: once they are in, redraw
  // the plan and any library pictures drawn without them.
  window.addEventListener('sp:models-ready', () => {
    renderCanvas();
    document.querySelectorAll('img[data-mref][data-stale], img[data-mref][data-fallback]').forEach((i) => {
      const n = i.cloneNode();
      ['src', 'data-stale', 'data-fallback'].forEach((a) => n.removeAttribute(a));
      i.replaceWith(n);
    });
  });


  // About pop-up (Mike, 23 Dec): why the app is free, his PayPal QR for tips,
  // and an anonymous bug / feature form. The form posts to a Wix form on his
  // site as an anonymous visitor, so his email never appears in the page.
  function setupAbout() {
    const cfg = SP.config || {};
    const donate = /^https:\/\//.test(cfg.donateUrl || '') ? cfg.donateUrl : '';
    if (donate) $('aboutPaypal').href = donate; else $('aboutPaypal').hidden = true;
    const open = () => { $('fbNote').textContent = ''; $('fbNote').className = 'fb-note'; $('dlgAbout').showModal(); };
    $('btnDonate').onclick = open;
    $('fbForm').onsubmit = async (e) => {
      e.preventDefault();
      const note = $('fbNote');
      const msg = $('fbMsg').value.trim();
      const email = $('fbEmail').value.trim();
      const say = (t, cls) => { note.textContent = t; note.className = 'fb-note ' + (cls || ''); };
      if (!msg) { say('Please write a message first.', 'bad'); $('fbMsg').focus(); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say("That email doesn't look right. Fix it or leave it empty.", 'bad'); $('fbEmail').focus(); return; }
      const fb = cfg.feedback || {};
      if (!fb.clientId || !fb.formId) { say('Sending is not set up yet.', 'bad'); return; }
      $('fbSend').disabled = true; say('Sending…');
      try {
        const tr = await fetch('https://www.wixapis.com/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: fb.clientId, grantType: 'anonymous' }) });
        const tok = (await tr.json()).access_token;
        if (!tok) throw new Error('token');
        const sub = { kind_ed63: $('fbKind').value, message_cd1c: (msg + '\n\n(Sent from Stage Plot Builder, ' + location.hostname + ')').slice(0, 4000) };
        if (email) sub.email_2d3f = email;
        const r = await fetch('https://www.wixapis.com/form-submission-service/v4/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: tok }, body: JSON.stringify({ submission: { formId: fb.formId, submissions: sub } }) });
        if (!r.ok) throw new Error('submit ' + r.status);
        $('fbMsg').value = ''; $('fbEmail').value = '';
        say('Thanks, your message has been sent.', 'ok');
      } catch (err) {
        say("Sorry, it didn't send. Check your internet connection and try again.", 'bad');
      } finally { $('fbSend').disabled = false; }
    };
  }

  // Boot
  (function boot() {
    if (VIEW_ONLY) return bootViewOnly();
    // Mike (16 Dec): always open on an empty stage with a backdrop. The plot
    // from last time is kept aside and can be opened again from the File menu.
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved && JSON.parse(saved).items && JSON.parse(saved).items.length) localStorage.setItem(LAST_KEY, saved);
    } catch (e) {}
    startEmpty();
    lastSnapshot = JSON.stringify(state);
    if (hasLast()) setTimeout(() => toastAction('Opened an empty stage.', 'Open last plot', openLast), 600);
    $('plotTitle').value = state.title || '';
    renderLibrary();
    updateUndoButtons();
    requestAnimationFrame(() => {
      fitView();
      setTab('stage');
    });
  })();

  // Used by export.js
  SP.app = {
    select: (ids) => { sel = new Set(ids); renderPanel(); renderScene(); },
    relinkRun,
    runItems,
    barrierAppendPiece,
    barrierPrependPiece,
    cablePlan: () => inUnits('engineer', cablePlan),
    floorHeightAt,
    engOn: () => !!(state.eng && state.eng.show),
    // how many people are on the plot, for how finely each is drawn
    crowd: () => state.items.reduce((n, i) => n + (isPerson(i) ? 1 : 0), 0),
    // Audio I/O stage boxes, as items the 3D view can stand on the deck
    boxItems: () => {
      const e = state.eng;
      if (!e || !e.show || !e.boxes) return [];
      const drawn = state.items.filter((i) => getDef(i.ref).art === 'stagebox');
      return e.boxes.filter((b) => !drawn.some((i) => Math.hypot(i.x - b.x, i.y - b.y) < 18)).map((b) => {
        const ref = boxRef(b.ch);
        const def = getDef(ref);
        return { id: 'eb-' + b.id, ref, x: b.x, y: b.y, w: def.w, d: def.d, h: def.h, rot: 0, elev: 0, o: { ...(def.o || {}) }, mo: { ch: b.ch, stripe: b.colour || '' } };
      });
    },
    get state() { return state; },
    sceneMarkup,
    makeGreys,
    needsGreys,
    templateScene,
    itemArt,
    fitMics: () => (micFit = findMicFits()),
    eff,
    aabb,
    worldBounds,
    getDef,
    getItem,
    fmtLen,
    withUnits,
    areaUnits,
    shown,
    gridSize,
    gridLabel,
    channelNumbers,
    fileBase,
    download,
    toast,
    areYouSure,
    // for the Export window
    patchData,
    downloadPatch,
    downloadCSV,
    downloadCableCSV,
    downloadLines: () => orch && orch.downloadLines(),
    openShowInfo: () => setTab('info'),
    crew,
    openRackBuilder: () => openRackBuilder(),
    rackPatchList,
  };

  // Boot
  (function boot() {
    // Donate button (Mike, 23 Dec): a plain link to his PayPal, shown only once the link is set
    setupAbout();
    if (VIEW_ONLY) return bootViewOnly();
    // Mike (16 Dec): always open on an empty stage with a backdrop. The plot
    // from last time is kept aside and can be opened again from the File menu.
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved && JSON.parse(saved).items && JSON.parse(saved).items.length) localStorage.setItem(LAST_KEY, saved);
    } catch (e) {}
    startEmpty();
    lastSnapshot = JSON.stringify(state);
    if (hasLast()) setTimeout(() => toastAction('Opened an empty stage.', 'Open last plot', openLast), 600);
    $('plotTitle').value = state.title || '';
    renderLibrary();
    updateUndoButtons();
    requestAnimationFrame(() => {
      fitView();
      setTab('stage');
    });
  })();
})();
