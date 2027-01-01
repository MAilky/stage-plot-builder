// Your own rack units, for anything the library hasn't got: a name, a size and
// a picture of the front, cropped to the panel. They are kept in this browser
// (and saved inside plot files that use them).
//   SP.customUnits.open(id or null, onSave, onDelete)
//   SP.customUnits.merge(defs, keep)   from a plot file or link
//   SP.customUnits.used(state)         the ones a plot's racks use
(function () {
  const SP = (window.SP = window.SP || {});
  const R = SP.rackUnits;
  const KEY = 'spb.units.v1';
  const GROUP = 'Your own units';
  const PPI = 64; // the stored front plate: 19in wide is 1216 px
  const lib = new Map(), pics = new Map();
  // the whole picture and where it sat, so editing again this visit keeps all of it
  const originals = new Map();
  R.GROUPS.unshift(GROUP);

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const LB = 2.2046226;
  const imperial = () => SP.units.rack() === 'ft';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = (d) => {
    if (!d || !/^cu-[a-z0-9]{4,20}$/.test(d.id)) return null;
    const out = {
      id: d.id,
      name: String(d.name || 'My unit').slice(0, 40),
      u: clamp(Math.round(+d.u) || 1, 1, 12),
      half: !!d.half,
      depth: clamp(Math.round(+d.depth) || 250, 20, 900),
      // kg, only when it has been typed in (else the load figures estimate it)
      ...(+d.weight > 0 ? { weight: clamp(Math.round(+d.weight * 10) / 10, 0.1, 200) } : {}),
      ears: d.ears !== false,
      img: typeof d.img === 'string' && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(d.img) ? d.img : null,
    };
    // a power distro (distro.js) is a list of parts rather than a picture
    if (d.kind === 'distro') return SP.distro ? { ...out, ...SP.distro.clean(d), depth: clamp(Math.round(+d.depth) || 320, 20, 900) } : null;
    // an I/O panel (panel.js) is a row of connector plates, as deep as they need
    if (d.kind === 'panel') {
      if (!SP.ioPanel) return null;
      const p = SP.ioPanel.clean(d);
      return { ...out, ...p, depth: SP.ioPanel.depth(p) };
    }
    return out;
  };

  // a plain back with the mains inlet, for the rear view
  const backOf = (d) => {
    const h = 110 * d.u;
    return { kind: 'layout', src: h, parts: [['hex', 180, h * 0.18, 480, h * 0.64], ['inlet', 860, h / 2], ['screw', 40, 20], ['screw', 1160, 20], ['screw', 40, h - 20], ['screw', 1160, h - 20]] };
  };

  function paintUnit(p, d) {
    p.panel(d.img ? '#101114' : '#2a2c31', { finish: 'satin' });
    const im = pics.get(d.id);
    if (im && im.complete && im.naturalWidth) p.c.drawImage(im, 0, 0, p.w, p.h);
    else if (!d.img) p.text(d.name, p.w / 2, p.h / 2, 0.24, '#e9eaec', { max: p.w - 2 });
    if (d.ears) p.ears({ line: false });
  }

  const forget = (id) => { if (SP.rackFaceForget) SP.rackFaceForget(id); };

  function register(d) {
    lib.set(d.id, d);
    const made = d.kind === 'distro' ? SP.distro : d.kind === 'panel' ? SP.ioPanel : null;
    const entry = {
      id: d.id, group: d.kind === 'distro' ? 'Mains distros' : GROUP, name: d.name, u: d.u, half: d.half, faceIO: false, rev: false, custom: true,
      find: d.kind === 'distro' ? 'mains distro power custom' : d.kind === 'panel' ? 'io i/o panel modular connector xlr powercon speakon ethercon custom' : 'custom my own unit',
      rear: made ? { kind: 'custom', draw: (p) => made.rear(p, d) } : backOf(d),
      draw: made ? (p) => made.front(p, d) : (p) => paintUnit(p, d),
    };
    // a panel can be set back on spacers, and the lists say what is on it
    if (d.kind === 'panel') Object.assign(entry, { spacers: true, cards: SP.ioPanel.summary(d) });
    const i = R.LIST.findIndex((x) => x.id === d.id);
    if (i >= 0) R.LIST[i] = entry;
    else R.LIST.push(entry);
    if (SP.rackDepths) SP.rackDepths[d.id] = [d.depth, 1];
    pics.delete(d.id);
    if (d.img) {
      const im = new Image();
      im.onload = () => forget(d.id);
      im.src = d.img;
      pics.set(d.id, im);
    }
    forget(d.id);
    return entry;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify([...lib.values()].filter((d) => !d.temp))); return true; } catch (e) { return false; }
  }
  try { JSON.parse(localStorage.getItem(KEY) || '[]').map(clean).filter(Boolean).forEach(register); } catch (e) { /* none kept */ }

  const newId = () => `cu-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  function add(def) {
    const d = clean(def);
    if (!d) return false;
    register(d);
    return save();
  }
  function remove(id) {
    lib.delete(id); pics.delete(id); originals.delete(id);
    const i = R.LIST.findIndex((x) => x.id === id);
    if (i >= 0) R.LIST.splice(i, 1);
    save(); forget(id);
  }

  // a unit a plot needs that this browser has never seen
  const byId = R.byId;
  const lost = new Map();
  R.byId = (ref) => {
    const u = byId(ref);
    if (u || !String(ref).startsWith('cu-')) return u;
    if (!lost.has(ref)) lost.set(ref, { id: ref, group: GROUP, name: 'Missing unit', u: 1, half: false, draw: (p) => { p.panel('#3a1f22'); p.text('Missing unit', p.w / 2, p.h / 2, 0.24, '#f2d9d9'); } });
    return lost.get(ref);
  };

  // from a plot file (keep = true) or a shared link (just for this visit)
  function merge(defs, keep) {
    Object.values(defs || {}).map(clean).filter(Boolean).forEach((d) => {
      const have = lib.get(d.id);
      if (have && (have.img || !d.img)) return;
      register(keep ? d : { ...d, temp: true });
    });
    if (keep) save();
  }
  // resolves once the front pictures of these units can be painted
  const ready = (ids) => Promise.all(ids.map((id) => pics.get(id)).filter(Boolean).map((im) => im.decode().catch(() => {})));
  const used = (state) => {
    const out = {};
    (state.items || []).forEach((it) => ((it.rack && it.rack.bays) || []).forEach((list) => list.forEach((e) => {
      const d = e && lib.get(String(e.r));
      if (d) { const { temp, ...rest } = d; out[d.id] = rest; }
    })));
    return out;
  };

  /* ------------------------------------------------------- the designer */

  let dlg = null, st = null;
  const q = (sel) => dlg.querySelector(sel);
  const field = (n) => dlg.querySelector(`[data-f="${n}"]`);
  const size = () => ({ w: st.half ? 9.5 : 19, h: st.u * 1.75 });
  const turnedSize = () => (st.rot % 2 ? { w: st.img.naturalHeight, h: st.img.naturalWidth } : { w: st.img.naturalWidth, h: st.img.naturalHeight });
  // inches of panel per picture pixel that just covers (or just fits) it
  const cover = () => { const p = size(), i = turnedSize(); return Math.max(p.w / i.w, p.h / i.h); };
  const contain = () => { const p = size(), i = turnedSize(); return Math.min(p.w / i.w, p.h / i.h); };
  const place = (s) => { const p = size(); st.s = s; st.cx = p.w / 2; st.cy = p.h / 2; };

  // the picture on a canvas whose transform is in panel inches
  function drawPicture(c) {
    if (!st.img) return;
    c.save();
    c.translate(st.cx, st.cy);
    c.rotate((st.rot * Math.PI) / 2);
    const w = st.img.naturalWidth * st.s, h = st.img.naturalHeight * st.s;
    c.imageSmoothingQuality = 'high';
    c.drawImage(st.img, -w / 2, -h / 2, w, h);
    c.restore();
  }

  // the rack ears the builder will add, so they can be lined up
  function drawEars(c) {
    const p = size(), u = st.u;
    const ys = u > 1 ? [0.28, p.h - 0.28] : [0.3, p.h - 0.3];
    if (u >= 3) ys.push(p.h / 2);
    const xs = p.w > 12 ? [0.31, p.w - 0.31] : [0.2, p.w - 0.2];
    xs.forEach((x) => ys.forEach((y) => {
      c.fillStyle = 'rgba(0,0,0,0.75)';
      c.fillRect(x - 0.17, y - 0.1, 0.34, 0.2);
      c.beginPath(); c.arc(x, y, 0.13, 0, Math.PI * 2); c.fillStyle = '#b9bcc0'; c.fill();
    }));
  }

  // the stage shows the panel as a frame, with the rest of the picture dimmed
  function layout() {
    const cv = q('canvas'), box = q('.own-stage');
    const p = size();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(280, box.clientWidth);
    const room = Math.min(window.innerHeight * 0.42, 420);
    const k = Math.min((W - 28) / p.w, (room - 56) / p.h); // css px per inch
    const H = Math.max(150, Math.round(p.h * k + 56));
    cv.style.width = `${W}px`; cv.style.height = `${H}px`;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    st.view = { k, x: (W - p.w * k) / 2, y: (H - p.h * k) / 2, dpr };
    render();
  }
  function render() {
    const cv = q('canvas'), c = cv.getContext('2d'), v = st.view, p = size();
    if (!v) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(v.k * v.dpr, 0, 0, v.k * v.dpr, v.x * v.dpr, v.y * v.dpr);
    c.fillStyle = '#101114';
    c.fillRect(0, 0, p.w, p.h);
    c.globalAlpha = 0.28; drawPicture(c); c.globalAlpha = 1;
    c.save();
    c.beginPath(); c.rect(0, 0, p.w, p.h); c.clip();
    c.fillStyle = '#101114'; c.fillRect(0, 0, p.w, p.h);
    drawPicture(c);
    if (!st.img) {
      c.fillStyle = '#c9ccd2';
      c.font = 'bold 1px Helvetica, Arial, sans-serif';
      const size1 = Math.min(0.42, p.h * 0.34);
      c.setTransform(v.dpr, 0, 0, v.dpr, v.x * v.dpr, v.y * v.dpr);
      c.font = `bold ${Math.max(11, size1 * v.k)}px Helvetica, Arial, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('Choose a picture of the front', (p.w * v.k) / 2, (p.h * v.k) / 2);
      c.setTransform(v.k * v.dpr, 0, 0, v.k * v.dpr, v.x * v.dpr, v.y * v.dpr);
    }
    if (st.ears) drawEars(c);
    c.restore();
    c.strokeStyle = '#2f7ddb';
    c.lineWidth = 2 / v.k;
    c.strokeRect(0, 0, p.w, p.h);
  }

  const zoomOf = () => (st.img ? Math.log2(st.s / cover()) : 0);
  const syncZoom = () => { q('[data-f="zoom"]').value = String(clamp(zoomOf(), -5, 3)); };
  // keep the point (in panel inches) where it is while scaling
  function zoomAbout(f, x, y) {
    const lo = contain() * 0.25, hi = cover() * 8;
    const s = clamp(st.s * f, lo, hi);
    f = s / st.s;
    st.cx = x + (st.cx - x) * f;
    st.cy = y + (st.cy - y) * f;
    st.s = s;
    syncZoom();
    render();
  }
  const toPanel = (e) => {
    const r = q('canvas').getBoundingClientRect(), v = st.view;
    return { x: (e.clientX - r.left - v.x) / v.k, y: (e.clientY - r.top - v.y) / v.k };
  };

  function setPicture(img) {
    st.img = img;
    st.rot = 0;
    place(cover());
    syncZoom();
    render();
    ['fill', 'fit', 'turn'].forEach((a) => { q(`[data-own="${a}"]`).disabled = false; });
  }
  function pickFile(file) {
    if (!file || !/^image\//.test(file.type)) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // a big photo is made smaller first, to keep the dragging smooth
      const k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
      if (k === 1) { setPicture(img); URL.revokeObjectURL(url); return; }
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      const small = new Image();
      small.onload = () => setPicture(small);
      small.src = cv.toDataURL('image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); note('That file is not a picture this browser can read.'); };
    img.src = url;
  }

  // the front plate as stored: exactly what is inside the frame
  function compose() {
    if (!st.img) return null;
    const p = size(), cv = document.createElement('canvas');
    cv.width = Math.round(p.w * PPI); cv.height = Math.round(p.h * PPI);
    const c = cv.getContext('2d');
    c.setTransform(PPI, 0, 0, PPI, 0, 0);
    c.fillStyle = '#101114';
    c.fillRect(0, 0, p.w, p.h);
    drawPicture(c);
    return cv.toDataURL('image/jpeg', 0.86);
  }

  const note = (msg) => { q('.own-note').textContent = msg || ''; };

  function reshape() {
    st.u = +field('u').value;
    st.half = field('half').value === '1';
    if (st.img) place(cover());
    syncZoom();
    layout();
  }

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'dlg dlg-own';
    dlg.innerHTML = `<div class="rkb-head"><h2></h2><button type="button" class="icon-btn" data-own="close" aria-label="Close">×</button></div>
      <div class="own-body">
        <div class="own-form">
          <label class="fld own-name"><span class="lbl">Name</span><input type="text" data-f="name" maxlength="40" placeholder="Talkback box" autocomplete="off"/></label>
          <label class="fld"><span class="lbl">Height</span><select data-f="u">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}U</option>`).join('')}</select></label>
          <label class="fld"><span class="lbl">Width</span><select data-f="half"><option value="">Full 19 in</option><option value="1">Half rack</option></select></label>
          <label class="fld"><span class="lbl" data-lbl="depth">Depth (mm)</span><input type="number" data-f="depth" inputmode="decimal"/></label>
          <label class="fld"><span class="lbl" data-lbl="weight">Weight (kg)</span><input type="number" data-f="weight" step="0.1" inputmode="decimal" placeholder="Optional"/></label>
        </div>
        <div class="own-tools"><button type="button" data-own="pick" class="primary">Choose a Picture</button><button type="button" data-own="fill">Fill the Panel</button><button type="button" data-own="fit">Fit It All In</button><button type="button" data-own="turn">Turn 90°</button></div>
        <div class="own-stage"><canvas aria-label="The front plate. Drag to move the picture, pinch or scroll to zoom." tabindex="0"></canvas></div>
        <div class="own-row"><label class="own-zoom"><span>Zoom</span><input type="range" data-f="zoom" min="-5" max="3" step="0.01"/></label><label class="own-check"><input type="checkbox" data-f="ears"/> Add rack screws</label></div>
        <p class="muted own-help">Drag the picture to move it, and pinch or use the slider to zoom. What is inside the blue frame becomes the front plate.</p>
        <p class="own-note" aria-live="polite"></p>
        <input type="file" accept="image/*" data-f="file" hidden/>
      </div>
      <div class="dlg-actions"><button type="button" data-own="del" class="danger">Delete Unit</button><span class="rkb-space"></span><button type="button" data-own="close">Cancel</button><button type="button" data-own="save" class="primary">Save Unit</button></div>`;
    document.body.appendChild(dlg);

    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-own]');
      if (!b) return;
      const act = b.dataset.own;
      if (act === 'close') return dlg.close();
      if (act === 'pick') return field('file').click();
      if (act === 'del') {
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; return; }
        const { id, onDelete } = st;
        remove(id); dlg.close();
        if (onDelete) onDelete(id);
        return;
      }
      if (act === 'save') {
        const img = st.dirty || !st.old ? compose() : st.old.img;
        // a box left as it was keeps the exact figure, not its rounded inches or pounds
        const typed = (k, back) => (field(k).value === st.shown[k] ? (st.old || st.fresh)[k] : back(+field(k).value || 0));
        const d = clean({ id: st.id, name: field('name').value.trim() || 'My unit', u: st.u, half: st.half, depth: typed('depth', (v) => SP.units.toMm(v)), weight: typed('weight', (v) => (imperial() ? v / LB : v)), ears: st.ears, img });
        register(d);
        if (st.img) originals.set(d.id, { img: st.img, rot: st.rot, s: st.s, cx: st.cx, cy: st.cy });
        else originals.delete(d.id);
        if (!save()) note('This browser is out of room, so the unit is only kept until you close the page.');
        const done = st.onSave;
        dlg.close();
        if (done) done(d.id);
        return;
      }
      if (!st.img) return;
      if (act === 'fill') place(cover());
      else if (act === 'fit') place(contain());
      else if (act === 'turn') { st.rot = (st.rot + 1) % 4; place(cover()); }
      st.dirty = true;
      syncZoom();
      render();
    });
    field('u').addEventListener('change', () => { st.dirty = true; reshape(); });
    field('half').addEventListener('change', () => { st.dirty = true; reshape(); });
    field('ears').addEventListener('change', (e) => { st.ears = e.target.checked; render(); });
    field('zoom').addEventListener('input', (e) => { if (!st.img) return; const p = size(); st.dirty = true; zoomAbout((cover() * 2 ** +e.target.value) / st.s, p.w / 2, p.h / 2); });
    field('file').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; st.dirty = true; note(''); pickFile(f); });

    // drag with one finger or the mouse, pinch with two, wheel to zoom
    const cv = q('canvas'), pts = new Map();
    let last = null;
    const mid = () => { const [a, b] = [...pts.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
    cv.addEventListener('pointerdown', (e) => {
      if (!st.img) return field('file').click();
      cv.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, toPanel(e));
      last = pts.size === 2 ? mid() : toPanel(e);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !last) return;
      pts.set(e.pointerId, toPanel(e));
      st.dirty = true;
      if (pts.size === 2) {
        const m = mid();
        st.cx += m.x - last.x; st.cy += m.y - last.y;
        const f = last.d ? m.d / last.d : 1;
        last = m;
        zoomAbout(f, m.x, m.y);
        return;
      }
      const at = toPanel(e);
      st.cx += at.x - last.x; st.cy += at.y - last.y;
      last = at;
      render();
    });
    const up = (e) => { pts.delete(e.pointerId); last = pts.size === 1 ? [...pts.values()][0] : null; };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => {
      if (!st.img) return;
      e.preventDefault();
      st.dirty = true;
      const at = toPanel(e);
      zoomAbout(Math.exp(-e.deltaY * 0.0015), at.x, at.y);
    }, { passive: false });
    // arrow keys nudge, plus and minus zoom
    cv.addEventListener('keydown', (e) => {
      if (!st.img) return;
      const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key];
      const p = size();
      if (step) { e.preventDefault(); st.cx += step[0]; st.cy += step[1]; st.dirty = true; render(); }
      else if (e.key === '+' || e.key === '=') { st.dirty = true; zoomAbout(1.05, p.w / 2, p.h / 2); }
      else if (e.key === '-') { st.dirty = true; zoomAbout(1 / 1.05, p.w / 2, p.h / 2); }
    });
    window.addEventListener('resize', () => { if (dlg.open) layout(); });
  }

  function open(id, onSave, onDelete) {
    const old = id ? lib.get(id) : null;
    if (old && old.kind === 'distro') return SP.distro.open(id, onSave, onDelete);
    if (old && old.kind === 'panel') return SP.ioPanel.open(id, onSave, onDelete);
    if (!dlg) build();
    st = {
      id: old ? old.id : newId(),
      old, onSave, onDelete,
      u: old ? old.u : 1, half: old ? old.half : false, ears: old ? old.ears : true,
      img: null, rot: 0, s: 1, cx: 0, cy: 0, dirty: false,
    };
    q('h2').textContent = old ? `Edit ${old.name}` : 'Your Own Unit';
    field('name').value = old ? old.name : '';
    field('u').value = String(st.u);
    field('half').value = st.half ? '1' : '';
    // depth and weight in the rack builder's units; kept in mm and kg
    st.fresh = { depth: 250 };
    q('[data-lbl="depth"]').textContent = `Depth (${SP.units.mmUnit()})`;
    q('[data-lbl="weight"]').textContent = `Weight (${imperial() ? 'lb' : 'kg'})`;
    Object.assign(field('depth'), { min: SP.units.mmNum(20), max: SP.units.mmNum(900), step: imperial() ? 0.1 : 5 });
    Object.assign(field('weight'), { min: imperial() ? 0.2 : 0.1, max: imperial() ? 440 : 200 });
    field('depth').value = String(SP.units.mmNum(old ? old.depth : 250));
    field('weight').value = old && old.weight ? String(imperial() ? Math.round(old.weight * LB * 10) / 10 : old.weight) : '';
    st.shown = { depth: field('depth').value, weight: field('weight').value };
    field('ears').checked = st.ears;
    field('zoom').value = '0';
    note('');
    const del = q('[data-own="del"]');
    del.hidden = !old; del.textContent = 'Delete Unit'; del.dataset.sure = '';
    q('[data-own="fill"]').disabled = q('[data-own="fit"]').disabled = q('[data-own="turn"]').disabled = !old || !old.img;
    dlg.showModal();
    layout();
    const kept = old && originals.get(old.id);
    if (kept) { Object.assign(st, kept); syncZoom(); render(); }
    else if (old && old.img) {
      const im = new Image();
      im.onload = () => { st.img = im; place(cover()); syncZoom(); render(); };
      im.src = old.img;
    }
  }

  SP.customUnits = { GROUP, open, merge, used, ready, add, remove, newId, get: (id) => lib.get(id), all: () => [...lib.values()] };
})();
