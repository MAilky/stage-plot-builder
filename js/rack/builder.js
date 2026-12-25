/*
 * Rack builder: pick units from the catalogue (js/rack/units.js), put them in
 * a case, drag them into order. The same painted fronts are used here and on
 * the 3D rack. A rack is stored as
 *   { type: 'custom', name, units (0 = fit), wide: 1|2, bays: [[ref], [ref]] }
 * where ref is a unit id, or "r10:511.517…" for a 500 rack with its modules.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const unit = (ref) => SP.rackUnits.byId(ref);
  const MAX_U = 30;

  const faces = new Map();
  // one painted front, kept so plan, 3D and the pop-up do not repaint it
  SP.rackFace = (ref, ppi = 24) => {
    const key = ref + '@' + ppi;
    let f = faces.get(key);
    if (!f) {
      const u = unit(ref);
      if (!u) return null;
      f = SP.rackPaint(u, ppi);
      faces.set(key, f);
      if (faces.size > 400) faces.delete(faces.keys().next().value);
    }
    return f;
  };

  // half-width units sit two to a shelf
  function rowsOf(list) {
    const rows = [];
    (list || []).forEach((ref, i) => {
      const u = unit(ref);
      if (!u) return;
      const last = rows[rows.length - 1];
      if (u.half && last && last.half && last.u === u.u && last.items.length === 1) last.items.push({ ref, i });
      else rows.push({ u: u.u, half: !!u.half, items: [{ ref, i }] });
    });
    return rows;
  }
  function layout(r) {
    const bays = r.wide === 2 ? 2 : 1;
    const rows = [0, 1].slice(0, bays).map((b) => rowsOf(r.bays[b]));
    const used = rows.map((list) => list.reduce((s, x) => s + x.u, 0));
    const need = Math.max(0, ...used);
    const cap = Math.max(r.units || 2, need);
    return { bays, rows, used, cap, over: !!r.units && need > r.units, total: used.reduce((a, b) => a + b, 0) };
  }
  function build(r) {
    const l = layout(r);
    const sleeve = l.cap <= 6;
    const H = l.cap * 1.75;
    return {
      ...l,
      w: l.bays === 2 ? 45 : 23.6,
      d: sleeve ? 20 : 26,
      h: sleeve ? H + 1.6 : H + 6,
      mo: { open: true, custom: l.rows.map((list) => list.map((row) => ({ u: row.u, half: row.half, refs: row.items.map((x) => x.ref) }))), sleeve, castors: !sleeve, units: l.cap, bays: l.bays },
    };
  }

  /* ------------------------------------------------------------- pop-up */

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fold = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/×/g, 'x').toLowerCase();

  let st = null;
  let painter = null;

  const clean = (r) => ({
    type: 'custom',
    name: (r && r.name) || '',
    units: (r && r.units) || 0,
    wide: r && r.wide === 2 ? 2 : 1,
    bays: [0, 1].map((b) => ((r && r.bays && r.bays[b]) || []).filter((ref) => unit(ref))),
  });

  // canvases are painted as they scroll into view
  function paintCanvas(cv) {
    const f = SP.rackFace(cv.dataset.face, +cv.dataset.ppi);
    if (!f) return;
    cv.width = f.canvas.width;
    cv.height = f.canvas.height;
    cv.getContext('2d').drawImage(f.canvas, 0, 0);
    cv.dataset.done = '1';
  }
  function watch(root) {
    const list = root.querySelectorAll('canvas[data-face]:not([data-done])');
    if (!painter) list.forEach(paintCanvas);
    else list.forEach((cv) => painter.observe(cv));
  }
  // the right shape before it is painted, so nothing jumps
  const face = (ref, ppi) => {
    const u = unit(ref);
    const w = u.half ? 9.5 : 19;
    return `<canvas data-face="${esc(ref)}" data-ppi="${ppi}" width="${w * 10}" height="${u.u * 17.5}" aria-hidden="true"></canvas>`;
  };

  function drawCatalogue() {
    const words = fold(st.q.trim()).split(/\s+/).filter(Boolean);
    const list = SP.rackUnits.LIST.filter((u) => {
      if (words.length) {
        const hay = fold(`${u.name} ${u.group} ${u.find}`);
        return words.every((w) => hay.includes(w));
      }
      return st.group === 'All' || u.group === st.group;
    });
    $('rkbGroups').innerHTML = ['All', ...SP.rackUnits.GROUPS].map((g) => `<button type="button" data-group="${esc(g)}" class="${!words.length && g === st.group ? 'on' : ''}">${esc(g)}</button>`).join('');
    const groups = SP.rackUnits.GROUPS.filter((g) => list.some((u) => u.group === g));
    $('rkbList').innerHTML = groups.map((g) => `<h4>${esc(g)}</h4>` + list.filter((u) => u.group === g).map((u) =>
      `<button type="button" class="rkb-item" data-add="${esc(u.id)}" title="Add ${esc(u.name)}"><span class="rkb-thumb${u.half ? ' half' : ''}">${face(u.id, 16)}</span><span class="rkb-meta"><span class="nm">${esc(u.name)}</span><span class="sz">${u.u}U${u.half ? ', half width' : ''}</span></span><span class="plus" aria-hidden="true">+</span></button>`).join('')).join('') || '<p class="muted">Nothing matches that search.</p>';
    watch($('rkbList'));
  }

  function moduleForm(ref) {
    const slots = unit(ref).slots;
    const M = SP.rackUnits.MODULES;
    return `<div class="rkb-mods">${slots.map((m, i) => `<label><span>Slot ${i + 1}</span><select data-slot="${i}">${Object.keys(M).map((k) => `<option value="${k}"${k === m ? ' selected' : ''}>${esc(M[k].name)}</option>`).join('')}</select></label>`).join('')}</div>`;
  }

  function drawRack() {
    const r = st.r;
    const l = layout(r);
    if (st.bay >= l.bays) st.bay = 0;
    const unitHtml = (b, it) => {
      const u = unit(it.ref);
      const on = st.sel && st.sel.b === b && st.sel.i === it.i;
      return `<div class="rkb-unit${u.half ? ' half' : ''}${on ? ' sel' : ''}" data-bay="${b}" data-i="${it.i}" tabindex="0" role="button" aria-label="${esc(u.name)}, ${u.u}U">${face(it.ref, 40)}<span class="rkb-grip" aria-hidden="true">⠿</span></div>`;
    };
    const tools = (b) => {
      if (!st.sel || st.sel.b !== b) return '';
      const ref = r.bays[b][st.sel.i];
      const u = ref && unit(ref);
      if (!u) return '';
      return `<div class="rkb-tools"><span class="nm">${esc(u.name)}</span><button type="button" data-act="up" title="Move up">↑</button><button type="button" data-act="down" title="Move down">↓</button><button type="button" data-act="dup" title="Another one">Copy</button>${u.slots ? `<button type="button" data-act="mods" class="${st.mods ? 'on' : ''}">Modules</button>` : ''}<button type="button" data-act="del" class="danger">Remove</button></div>${u.slots && st.mods ? moduleForm(ref) : ''}`;
    };
    $('rkbBays').className = 'rkb-bays' + (l.bays === 2 ? ' two' : '');
    $('rkbBays').innerHTML = l.rows.map((rows, b) => {
      let html = '';
      rows.forEach((row) => {
        html += `<div class="rkb-row">${row.items.map((it) => unitHtml(b, it)).join('')}${row.half && row.items.length === 1 ? '<div class="rkb-gap"></div>' : ''}</div>`;
        if (row.items.some((it) => st.sel && st.sel.b === b && st.sel.i === it.i)) html += tools(b);
      });
      for (let k = l.used[b]; k < l.cap; k++) html += `<div class="rkb-empty" data-bay="${b}"><span>${k + 1}U</span></div>`;
      return `<div class="rkb-bay${l.bays === 2 && b === st.bay ? ' active' : ''}" data-bay="${b}">${l.bays === 2 ? `<button type="button" class="rkb-bayname" data-pickbay="${b}">${b ? 'Right' : 'Left'} bay · ${l.used[b]}U${b === st.bay ? ' · adding here' : ''}</button>` : ''}<div class="rkb-frame">${html}</div></div>`;
    }).join('');
    $('rkbSum').className = 'rk-sum' + (l.over ? ' bad' : '');
    $('rkbSum').textContent = !l.total ? 'Empty rack. Tap equipment to add it, then drag it into order.'
      : `${l.total}U of equipment in ${l.bays === 2 ? 'two ' + l.cap + 'U bays' : 'a ' + l.cap + 'U case'}.${l.over ? ` It does not fit ${r.units}U, so the case is ${l.cap}U.` : ''}`;
    watch($('rkbBays'));
    $('rkbTabRack').textContent = `Rack (${r.bays[0].length + (l.bays === 2 ? r.bays[1].length : 0)})`;
  }

  function add(ref) {
    const list = st.r.bays[st.bay];
    const at = st.sel && st.sel.b === st.bay ? st.sel.i + 1 : list.length;
    list.splice(at, 0, ref);
    if (st.sel && st.sel.b === st.bay) st.sel.i = at;
    st.mods = false;
    drawRack();
    const el = $('rkbBays').querySelector(`.rkb-unit[data-bay="${st.bay}"][data-i="${at}"]`);
    if (el) el.scrollIntoView({ block: 'nearest' });
    flash(`${unit(ref).name} added`);
  }
  let flashT = 0;
  function flash(msg) {
    const n = $('rkbNote');
    n.textContent = msg;
    n.classList.add('show');
    clearTimeout(flashT);
    flashT = setTimeout(() => n.classList.remove('show'), 1400);
  }

  function move(from, to) {
    const src = st.r.bays[from.b];
    const [ref] = src.splice(from.i, 1);
    let i = to.i;
    if (to.b === from.b && i > from.i) i--;
    st.r.bays[to.b].splice(i, 0, ref);
    st.sel = { b: to.b, i };
    st.bay = to.b;
    drawRack();
  }

  function act(what) {
    const s = st.sel;
    if (!s) return;
    const list = st.r.bays[s.b];
    if (what === 'del') {
      list.splice(s.i, 1);
      st.sel = null;
      st.mods = false;
    } else if (what === 'dup') {
      list.splice(s.i + 1, 0, list[s.i]);
      s.i++;
    } else if (what === 'up' && s.i > 0) {
      [list[s.i - 1], list[s.i]] = [list[s.i], list[s.i - 1]];
      s.i--;
    } else if (what === 'down' && s.i < list.length - 1) {
      [list[s.i + 1], list[s.i]] = [list[s.i], list[s.i + 1]];
      s.i++;
    } else if (what === 'mods') st.mods = !st.mods;
    drawRack();
  }

  /* ---------------------------------------------------------- dragging */

  let drag = null;
  function dropAt(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const u = el.closest('.rkb-unit');
    if (u && u !== drag.el) {
      const box = u.getBoundingClientRect();
      const after = u.classList.contains('half') ? x > box.left + box.width / 2 : y > box.top + box.height / 2;
      return { b: +u.dataset.bay, i: +u.dataset.i + (after ? 1 : 0), el: u, after };
    }
    const bay = el.closest('.rkb-bay');
    if (bay && !u) {
      const b = +bay.dataset.bay;
      return { b, i: st.r.bays[b].length, el: el.closest('.rkb-empty') || bay, after: false };
    }
    return null;
  }
  function mark(t) {
    $('rkbBays').querySelectorAll('.drop-before,.drop-after').forEach((n) => n.classList.remove('drop-before', 'drop-after'));
    if (t && t.el) t.el.classList.add(t.after ? 'drop-after' : 'drop-before');
  }
  function dragStart(e) {
    st.dragged = false;
    const el = e.target.closest('.rkb-unit');
    if (!el || e.button > 0) return;
    // a finger scrolls the rack; it drags by the grip
    if (e.pointerType !== 'mouse' && !e.target.closest('.rkb-grip')) return;
    e.preventDefault(); // no text selection while the mouse drags
    drag = { el, b: +el.dataset.bay, i: +el.dataset.i, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  }
  function dragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.on = true;
      drag.el.classList.add('dragging');
      const box = drag.el.getBoundingClientRect();
      const ghost = document.createElement('canvas');
      const src = drag.el.querySelector('canvas');
      ghost.width = src.width;
      ghost.height = src.height;
      ghost.getContext('2d').drawImage(src, 0, 0);
      ghost.className = 'rkb-ghost';
      ghost.style.width = box.width + 'px';
      $('dlgRack').appendChild(ghost);
      drag.ghost = ghost;
      drag.dx = drag.x - box.left;
      drag.dy = drag.y - box.top;
      try { $('rkbBays').setPointerCapture(drag.id); } catch (err) { /* the pointer has gone */ }
      // keep scrolling while it is held near the top or bottom of the rack
      drag.timer = setInterval(() => {
        const sc = $('rkbRack').getBoundingClientRect();
        const by = drag.cy < sc.top + 48 ? -12 : drag.cy > sc.bottom - 48 ? 12 : 0;
        if (!by) return;
        $('rkbRack').scrollTop += by;
        drag.to = dropAt(drag.cx, drag.cy);
        mark(drag.to);
      }, 30);
    }
    e.preventDefault();
    drag.cx = e.clientX;
    drag.cy = e.clientY;
    drag.ghost.style.left = e.clientX - drag.dx + 'px';
    drag.ghost.style.top = e.clientY - drag.dy + 'px';
    drag.to = dropAt(e.clientX, e.clientY);
    mark(drag.to);
  }
  function dragEnd(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    if (!d.on) return;
    clearInterval(d.timer);
    d.ghost.remove();
    d.el.classList.remove('dragging');
    mark(null);
    st.dragged = true; // the click that ends a drag is not a tap
    if (d.to && e.type === 'pointerup') move(d, d.to);
  }

  /* ------------------------------------------------------------- setup */

  let wired = false;
  function wire() {
    if (wired) return;
    wired = true;
    if (window.IntersectionObserver) {
      painter = new IntersectionObserver((list) => list.forEach((x) => {
        if (!x.isIntersecting) return;
        painter.unobserve(x.target);
        paintCanvas(x.target);
      }), { rootMargin: '200px' });
    }
    const d = $('dlgRack');
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) {
        if (b.dataset.rkb === 'close') return d.close();
        if (b.dataset.rkb === 'clear') { st.r.bays = [[], []]; st.sel = null; st.mods = false; return drawRack(); }
        if (b.dataset.tab) { d.dataset.view = b.dataset.tab; d.querySelectorAll('.rkb-tabs button').forEach((x) => x.classList.toggle('on', x === b)); return watch(d); }
        if (b.dataset.group) { st.group = b.dataset.group; st.q = ''; $('rkbSearch').value = ''; drawCatalogue(); $('rkbList').scrollTop = 0; return; }
        if (b.dataset.add) return add(b.dataset.add);
        if (b.dataset.act) return act(b.dataset.act);
        if (b.dataset.pickbay !== undefined) { st.bay = +b.dataset.pickbay; st.sel = null; return drawRack(); }
        return;
      }
      const u = e.target.closest('.rkb-unit');
      if (u && !st.dragged) {
        const b2 = +u.dataset.bay, i = +u.dataset.i;
        const same = st.sel && st.sel.b === b2 && st.sel.i === i;
        st.sel = same ? null : { b: b2, i };
        st.bay = b2;
        st.mods = false;
        drawRack();
      }
    });
    d.addEventListener('keydown', (e) => {
      const u = e.target.closest && e.target.closest('.rkb-unit');
      if (!u) return;
      st.dragged = false;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); u.click(); } else if ((e.key === 'Delete' || e.key === 'Backspace') && st.sel) { e.preventDefault(); act('del'); }
    });
    d.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'rkbU') { st.r.units = +t.value; drawRack(); } else if (t.id === 'rkbWide') {
        st.r.wide = +t.value;
        if (st.r.wide === 1 && st.r.bays[1].length) { st.r.bays[0] = st.r.bays[0].concat(st.r.bays[1]); st.r.bays[1] = []; }
        st.sel = null;
        st.bay = 0;
        drawRack();
      } else if (t.dataset.slot !== undefined && st.sel) {
        const ref = st.r.bays[st.sel.b][st.sel.i];
        const slots = unit(ref).slots.slice();
        slots[+t.dataset.slot] = t.value;
        st.r.bays[st.sel.b][st.sel.i] = ref.split(':')[0] + ':' + slots.join('.');
        drawRack();
      }
    });
    $('rkbName').addEventListener('input', (e) => { st.r.name = e.target.value.slice(0, 40); });
    $('rkbSearch').addEventListener('input', (e) => { st.q = e.target.value; drawCatalogue(); });
    const bays = $('rkbBays');
    bays.addEventListener('pointerdown', dragStart);
    window.addEventListener('pointermove', dragMove, { passive: false });
    window.addEventListener('pointerup', dragEnd);
    window.addEventListener('pointercancel', dragEnd);
    d.addEventListener('close', () => { if (drag && drag.on) { clearInterval(drag.timer); drag.ghost.remove(); } drag = null; });
    $('rkbOk').addEventListener('click', () => {
      const r = clean(st.r);
      r.name = r.name.trim();
      d.close();
      st.ok(r);
    });
  }

  // rack = the one being edited, or null for a new one. ok(r) gets the result.
  function open(rack, ok) {
    wire();
    const d = $('dlgRack');
    st = { r: clean(rack), ok, bay: 0, sel: null, group: (st && st.group) || 'All', q: '', mods: false };
    $('rkbTitle').textContent = rack ? 'Edit the rack' : 'Rack builder';
    $('rkbOk').textContent = rack ? 'Save rack' : 'Add to plot';
    $('rkbName').value = st.r.name;
    $('rkbSearch').value = '';
    $('rkbU').innerHTML = `<option value="0">Fit the equipment</option>` + Array.from({ length: MAX_U }, (_, i) => `<option value="${i + 1}">${i + 1}U</option>`).join('');
    $('rkbU').value = String(st.r.units);
    $('rkbWide').value = String(st.r.wide);
    d.dataset.view = rack ? 'rack' : 'add';
    d.querySelectorAll('.rkb-tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === d.dataset.view));
    d.showModal();
    drawRack();
    drawCatalogue();
  }

  SP.rackBuilder = { open, build, layout, rowsOf };
})();
