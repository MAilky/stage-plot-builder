/*
 * Rack builder: pick units from the catalogue (js/rack/units.js), put them in a
 * case and drag them to any U slot. Nothing moves up on its own. Views from the
 * front, the back, the side and in 3D show how each unit sits and how deep it
 * is (js/rack/case.js). A rack is stored as
 *   { type: 'custom', name, units (0 = fit), wide: 1|2, style, colour,
 *     v: 2, bays: [[{ r, u, s, b, t }], [...]] }
 * r is a unit id, or "r10:511.517…" for a 500 rack with its modules, u is the
 * slot counted from the top and s the side of a half-width unit (0 left, seen
 * from the front). b: 1 mounts it on the back of the rack, facing out of the
 * back; t: 1 fits its ears at the other end, only on units that allow it
 * (rev in js/rack/units.js). Both are left off otherwise. Also only where they
 * are set: p, mm of spacers under an I/O rack (set back, or forward if
 * negative); sup: 1, rear support under a heavy unit; len, mm, how long a
 * pair of support rails is (rail to rail if left off).
 * Older saves listed bare ids stacked from the top; they are placed that way.
 *
 * File menu (Mike, 27 Dec): a rack saves to a file of its own,
 *   { type: 'stageplot-rack', v: 1, rack, customUnits }
 * with any units you made yourself inside it, and opens again as a new rack.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const unit = (ref) => SP.rackUnits.byId(ref);
  const RC = () => SP.rackCase;
  const MAX_U = 30, MAX_SLOT = 40;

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

  SP.rackFaceForget = (id) => {
    [...faces.keys()].forEach((k) => { if (k.startsWith(`${id}@`)) faces.delete(k); });
    if (SP.rackRearForget) SP.rackRearForget(id);
  };

  /* ------------------------------------------------------------- places */

  const hOf = (it) => unit(it.r).u;
  const halfOf = (it) => !!unit(it.r).half;
  // two units share a slot (the same U and the same half of it)
  const share = (a, b) => a.u < b.u + hOf(b) && b.u < a.u + hOf(a) && (!halfOf(a) || !halfOf(b) || a.s === b.s);
  // units get in each other's way on the same rails; front and rear ones meet in the middle
  const overlap = (a, b) => !a.b === !b.b && isSupport(a) === isSupport(b) && share(a, b);
  const hits = (list, it) => list.filter((o) => o !== it && overlap(o, it));
  // a unit on the other rails that this one runs into, end to end
  const clashOf = (list, it, sp) => {
    if (isSupport(it)) return null;
    const room = sp.railRear - sp.railFront, mine = SP.rackDepth(it.r).mm + offOf(it);
    return list.find((o) => o !== it && !o.b !== !it.b && !isSupport(o) && share(o, it) && SP.rackDepth(o.r).mm + offOf(o) + mine > room) || null;
  };
  // connectors on a unit's face look out of the side it is mounted on, or in
  // when it is turned round
  const faceAtBack = (it) => !!it.b !== !!it.t;
  // I/O racks can sit on spacers, set back into the case or brought forward of
  // their rails (Mike, 28 Dec): p is mm, positive set back, negative forward
  const SPACERS = [-50, -25, 0, 25, 50, 75, 100, 150, 200];
  // heavy kit can have a rear support, and a pair of support rails (which can
  // share a U with what they hold up) is set to any length (Mike, 28 Dec)
  const isSupport = (e) => !!(unit(e.r) || {}).support;
  const heavy = (u) => !!u && /^(Amplifiers|UPS & battery backup|Mains distros)$/.test(u.group);
  const LEN_MIN = 100, LEN_MAX = 1120; // as far apart as rails can be
  const depthOf = (it, sp) => (isSupport(it) ? it.len || sp.railRear - sp.railFront : SP.rackDepth(it.r).mm);
  const spaceable = (u) => !!u && (u.group === 'Desk I/O racks' || !!u.spacers);
  const offOf = (it) => it.p || 0;
  const spacerText = (p) => (p ? `${SP.units.mm(Math.abs(p))} ${p > 0 ? 'set back' : 'brought forward'}` : '');
  // only write the flags that are set, so plain racks save as they did
  const flags = (from, to) => {
    if (from.b) to.b = 1;
    if (from.t) to.t = 1;
    if (from.p) to.p = from.p;
    if (from.sup) to.sup = 1;
    if (from.len) to.len = from.len;
    return to;
  };
  // Only units whose ears go at either end can sit the other way round; older
  // saves that turned anything else put it back.
  const turnable = (e) => (e.t && !unit(e.r).rev ? { ...e, t: 0 } : e);
  // the nearest spacer size there is, and none where a unit can't take them
  const spaced = (e) => {
    if (!e.p) return e;
    const p = spaceable(unit(e.r)) && Number.isFinite(+e.p) ? SPACERS.reduce((a, c) => (Math.abs(c - e.p) < Math.abs(a - e.p) ? c : a)) : 0;
    return { ...e, p };
  };
  // rear support only on heavy kit, a length only on support rails
  const fitted = (e) => {
    const u = unit(e.r);
    return { ...e, sup: e.sup && heavy(u) ? 1 : 0, len: e.len && u.support && +e.len > 0 ? Math.max(LEN_MIN, Math.min(LEN_MAX, Math.round(+e.len))) : 0 };
  };
  const sortBay = (list) => list.sort((a, b) => a.u - b.u || a.s - b.s);
  const bottomOf = (list) => list.reduce((m, it) => Math.max(m, it.u + hOf(it)), 0);

  // the first free place for a unit at or below slot `from`, on those rails
  function freeAt(list, ref, from = 0, side = 0, back = 0) {
    const half = !!unit(ref).half;
    const sides = half ? (side === 1 ? [1, 0] : [0, 1]) : [0];
    for (let u = Math.max(0, from); u < MAX_SLOT; u++) for (const s of sides) if (!hits(list, { r: ref, u, s, b: back }).length) return { u, s };
    return null;
  }

  // old saves stacked bare ids from the top, half-width ones two to a shelf
  function stack(list) {
    const out = [];
    let y = 0, open = null;
    list.forEach((ref) => {
      const u = unit(ref);
      if (u.half && open && open.h === u.u) {
        out.push({ r: ref, u: open.y, s: 1 });
        open = null;
        return;
      }
      out.push({ r: ref, u: y, s: 0 });
      open = u.half ? { h: u.u, y } : null;
      y += u.u;
    });
    return out;
  }

  // The case label (Mike, 28 Dec): the U number, the rack's name, a colour or
  // your own picture. A rack file can bring one in, so each part is checked.
  const SHOWS = ['u', 'name', 'colour', 'image'];
  const PICTURE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
  function cleanCard(c) {
    if (!c || !SHOWS.includes(c.show)) return null;
    const picture = typeof c.img === 'string' && c.img.length < 1500000 && PICTURE.test(c.img);
    return { show: c.show, ...(/^#[0-9a-f]{6}$/i.test(c.colour) ? { colour: c.colour.toLowerCase() } : {}), ...(picture ? { img: c.img, dark: !!c.dark } : {}) };
  }
  // the 3D card is told only what it shows, so an unused picture isn't carried
  const shownCard = (c) => c && (c.show === 'colour' ? { show: c.show, colour: c.colour } : c.show === 'image' ? { show: c.show, img: c.img, dark: c.dark } : { show: c.show });

  // A clean copy with every unit on a free slot.
  function tidy(r) {
    const wide = r && r.wide === 2 ? 2 : 1;
    const bays = [0, 1].map((b) => {
      const list = ((r && r.bays && r.bays[b]) || []).filter((e) => e && unit(typeof e === 'string' ? e : e.r));
      const placed = list.length && typeof list[0] === 'string' ? stack(list).map((e) => flags(e, e)) : list.map((e) => flags(fitted(spaced(turnable(e))), { r: e.r, u: Math.max(0, Math.min(MAX_SLOT - 1, e.u | 0)), s: unit(e.r).half && e.s ? 1 : 0 }));
      const ok = [];
      sortBay(placed).forEach((it) => {
        if (hits(ok, it).length) Object.assign(it, freeAt(ok, it.r, it.u, it.s, it.b) || {});
        ok.push(it);
      });
      return sortBay(ok);
    });
    if (wide === 1 && bays[1].length) {
      bays[1].forEach((it) => {
        Object.assign(it, freeAt(bays[0], it.r, it.u, it.s, it.b) || { u: bottomOf(bays[0]) });
        bays[0].push(it);
      });
      bays[1] = [];
      sortBay(bays[0]);
    }
    // a rack can come from a file, so its name and sizes are checked too
    const size = (v, lo, hi) => (+v > 0 ? Math.max(lo, Math.min(hi, Math.round(+v))) : 0);
    const depth = size(r && r.depth, RC().DEPTH_MIN, RC().DEPTH_MAX), rails = size(r && r.rails, RC().RAILS_MIN, RC().RAILS_MAX);
    const card = cleanCard(r && r.caseLabel);
    // a playback rack keeps its Output Patch, and is opened as one
    const pb = SP.pbPatch.clean(r && r.pb);
    return {
      type: 'custom',
      name: String((r && r.name) || '').slice(0, 40),
      units: Math.max(0, Math.min(MAX_U, (r && r.units) | 0)),
      wide,
      style: r && (r.style === 'sleeve' || r.style === 'shock') ? r.style : 'auto',
      colour: (r && r.colour) || 'black',
      // the case depth and rail spacing, only where they are not the standard
      ...(depth ? { depth } : {}),
      ...(rails ? { rails } : {}),
      ...(card ? { caseLabel: card } : {}),
      ...(pb ? { pb } : {}),
      v: 2,
      bays,
    };
  }

  // sizes of a tidied rack
  function measure(r) {
    const n = r.wide === 2 ? 2 : 1;
    const items = [0, 1].slice(0, n).map((b) => r.bays[b]);
    const used = items.map((list) => {
      const rows = new Set();
      list.forEach((it) => { if (!isSupport(it)) for (let k = 0; k < hOf(it); k++) rows.add(it.u + k); });
      return rows.size;
    });
    const need = Math.max(0, ...items.map(bottomOf));
    const cap = Math.max(r.units || 2, need);
    return { rack: r, bays: n, items, used, need, cap, style: RC().styleFor(cap, r.style), over: !!r.units && need > r.units, total: used.reduce((a, b) => a + b, 0), count: items.reduce((a, l) => a + l.length, 0) };
  }
  const layout = (r) => measure(tidy(r));
  const caseOf = (l, rows = l.cap) => RC().spec(rows, l.bays, l.style, l.rack);

  // sizes in the app's inches, and the options for the 3D rack
  function build(r) {
    const l = layout(r);
    const sp = caseOf(l);
    const inch = (v) => Math.round((v / 25.4) * 100) / 100;
    return {
      ...l,
      sp,
      w: inch(sp.W),
      d: inch(sp.D),
      h: inch(sp.H),
      mo: { open: true, custom: l.items.map((list) => list.map((it) => flags(it, { r: it.r, u: it.u, s: it.s }))), sleeve: l.style === 'sleeve', castors: l.style === 'shock', units: l.cap, bays: l.bays, colour: l.rack.colour, label: l.rack.name, caseLabel: shownCard(l.rack.caseLabel), rackD: sp.custom ? sp.D : undefined, rackRails: sp.custom ? sp.railRear - sp.railFront : undefined },
    };
  }

  /* ------------------------------------------------------------- pop-up */

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fold = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/×/g, 'x').toLowerCase();
  const depthText = (ref) => {
    const d = SP.rackDepth(ref);
    return `${d.about ? 'about ' : ''}${SP.units.mm(d.mm)} deep`;
  };
  // ~ marks an estimate, as it does for depths
  const weightText = (ref) => {
    const w = SP.rackWeight(ref);
    return `${w.about ? '~' : ''}${SP.kg(w.kg)} (${SP.lb(w.kg)})`;
  };
  // the equipment, its case and the two together, for a measured rack
  const loadOf = (l, sp = caseOf(l)) => SP.rackLoad(l.items.flat().map((it) => ({ ref: it.r, sup: it.sup })), sp);

  let st = null;
  // the Playback Builder (Mike, 2 Jan 2027) is the same window, filled with what
  // a playback rig is made of, and with an Output Patch
  const PB_GROUPS = () => ['Playback & MIDI', 'DI boxes & switchers', 'Interfaces & converters', 'Computers & plugin servers', 'Network switches', 'Mains distros', 'UPS & battery backup', 'Power & rack parts', ...(SP.customUnits ? [SP.customUnits.GROUP] : [])];
  const PB_START = { units: 8, pb: { outs: [] } };
  const pbMode = () => !!(st && st.r.pb);
  const outShown = () => pbMode() && st.right === 'out';
  let painter = null;
  let seq = 0;
  const keyed = (r) => { r.bays.forEach((list) => list.forEach((it) => (it.k = ++seq))); return r; };

  // canvases are painted as they scroll into view
  const PAINT = { face: (r, p) => SP.rackFace(r, p), rear: (r, p) => SP.rackRear(r, p), turned: (r, p) => SP.rackTurned(r, p) };
  function paintCanvas(cv) {
    const f = PAINT[cv.dataset.kind](cv.dataset.ref, +cv.dataset.ppi);
    if (!f) return;
    cv.width = f.canvas.width;
    cv.height = f.canvas.height;
    cv.getContext('2d').drawImage(f.canvas, 0, 0);
    cv.dataset.done = '1';
  }
  function watch(root) {
    const list = root.querySelectorAll('canvas[data-ref]:not([data-done])');
    if (!painter) list.forEach(paintCanvas);
    else list.forEach((cv) => painter.observe(cv));
  }
  // the right shape before it is painted, so nothing jumps. kind: its front
  // (face), its back (rear), or its back panel with the ears (turned)
  const face = (ref, ppi, kind = 'face') => {
    const u = unit(ref);
    const w = u.half ? 9.5 : 19;
    return `<canvas data-kind="${kind}" data-ref="${esc(ref)}" data-ppi="${ppi}" width="${w * 10}" height="${u.u * 17.5}" aria-hidden="true"></canvas>`;
  };

  function drawCatalogue() {
    const words = fold(st.q.trim()).split(/\s+/).filter(Boolean);
    const pb = pbMode();
    const shown = pb ? PB_GROUPS().filter((g) => SP.rackUnits.GROUPS.includes(g)) : SP.rackUnits.GROUPS;
    const list = SP.rackUnits.LIST.filter((u) => {
      if (words.length) {
        const hay = fold(`${u.name} ${u.group} ${u.find}`);
        return words.every((w) => hay.includes(w));
      }
      if (st.group === 'All') return !pb || u.custom || shown.includes(u.group);
      // 'Your own units' also lists the distros you have built
      return u.group === st.group || (u.custom && SP.customUnits && st.group === SP.customUnits.GROUP);
    });
    $('rkbGroups').innerHTML = ['All', ...shown].map((g) => `<button type="button" data-group="${esc(g)}" class="${!words.length && g === st.group ? 'on' : ''}">${esc(g)}</button>`).join('');
    // a search looks through everything, playback sections first
    const groups = (pb ? [...new Set([...shown, ...SP.rackUnits.GROUPS])] : shown).filter((g) => list.some((u) => u.group === g));
    const item = (u) => `<button type="button" class="rkb-item" data-add="${esc(u.id)}" title="Add ${esc(u.name)}"><span class="rkb-thumb${u.half ? ' half' : ''}">${face(u.id, 16)}</span><span class="rkb-meta"><span class="nm">${esc(u.name)}</span><span class="sz">${u.u}U${u.half ? ', half width' : ''} · ${depthText(u.id)} · <span class="nw">${weightText(u.id)}</span></span></span><span class="plus" aria-hidden="true">+</span></button>`;
    // your own units carry an edit button beside them
    const row = (u) => (u.custom ? `<div class="rkb-own">${item(u)}<button type="button" class="rkb-edit" data-edit="${esc(u.id)}" title="Edit ${esc(u.name)}" aria-label="Edit ${esc(u.name)}">✎</button></div>` : item(u));
    // in a playback rack the Apollos and DirectOut converters lead the interfaces
    const first = (u) => (!pb ? 0 : u.id.startsWith('pb-') ? 0 : /^(prodigy|andiamo)/.test(u.id) ? 1 : 2);
    st.rigShown = pb && !words.length && ['All', 'Playback & MIDI'].includes(st.group) && !measure(st.r).count;
    const rig = st.rigShown ? '<button type="button" class="rkb-make" data-rig="1">+ Add a Redundant Rig<small>2 × PlayAUDIO1U, an SW8 switcher and a ProD8 DI, with the Output Patch filled in</small></button>' : '';
    const make = SP.customUnits && !words.length && (st.group === 'All' || st.group === SP.customUnits.GROUP) ? '<button type="button" class="rkb-make" data-make="1">+ Make Your Own Unit</button>' : '';
    const power = SP.distro && !words.length && ['All', 'Mains distros', SP.customUnits.GROUP].includes(st.group) ? '<button type="button" class="rkb-make" data-distro="1">+ Build a Power Distro</button>' : '';
    const panel = SP.ioPanel && !words.length && ['All', 'XLR splits & multipin', SP.customUnits.GROUP].includes(st.group) ? '<button type="button" class="rkb-make" data-panel="1">+ Build an I/O Panel</button>' : '';
    const units = groups.map((g) => `<h4>${esc(g)}</h4>` + list.filter((u) => u.group === g).sort((a, b) => !!b.custom - !!a.custom || first(a) - first(b)).map(row).join('')).join('') || (make ? '' : '<p class="muted">Nothing matches that search.</p>');
    // a playback rack shows its equipment first, the makers of your own after it
    $('rkbList').innerHTML = pb ? rig + units + make + panel + power : make + panel + power + units;
    watch($('rkbList'));
  }

  /* -------------------------------------------------------- Output Patch */

  const GRIP = '<svg viewBox="0 0 4 16" width="4" height="16" aria-hidden="true"><circle cx="2" cy="2" r="1.8"/><circle cx="2" cy="8" r="1.8"/><circle cx="2" cy="14" r="1.8"/></svg>';

  // the right-hand side: the equipment to add or, in a playback rack, its patch
  function drawRight() {
    const out = outShown();
    ['rkbSearch', 'rkbGroups', 'rkbList'].forEach((id) => ($(id).hidden = out));
    $('rkbOut').hidden = !out;
    $('rkbRtabs').querySelectorAll('button').forEach((x) => {
      const on = x.dataset.right === (out ? 'out' : 'add');
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on);
    });
    if (out) drawOut();
    countOuts();
  }
  function countOuts() {
    const n = st.r.pb ? st.r.pb.outs.length : 0;
    const label = n ? `Output Patch (${n})` : 'Output Patch';
    $('rkbTabOut').textContent = label;
    $('rkbRtabs').querySelector('[data-right="out"]').textContent = label;
  }
  function drawOut() {
    const box = $('rkbOut');
    const was = box.scrollTop;
    const src = SP.pbPatch.sources(st.r);
    const outs = st.r.pb.outs;
    const info = SP.pbPatch.rows(st.r);
    const used = new Map();
    outs.forEach((o) => o.from && used.set(o.from, (used.get(o.from) || 0) + 1));
    const options = (o, i) => `<option value="">Choose a socket</option>${info[i].missing ? `<option value="${esc(o.from)}" selected>Not in the rack</option>` : ''}` +
      src.map((s) => `<optgroup label="${esc(s.name)}">${Array.from({ length: s.outs }, (_, n) => {
        const key = `${s.key}:${n + 1}`;
        return `<option value="${esc(key)}"${key === o.from ? ' selected' : used.has(key) ? ' class="used"' : ''}>${esc(s.name)} out ${n + 1}${used.has(key) && key !== o.from ? ' (used)' : ''}</option>`;
      }).join('')}</optgroup>`).join('');
    const row = (o, i) => `<li data-out-id="${esc(o.id)}"${info[i].missing || used.get(o.from) > 1 ? ' class="bad"' : ''}><button type="button" class="rkb-dots" data-outgrip title="Drag to move" aria-label="Move output ${i + 1}: drag, or press the up and down arrow keys">${GRIP}</button><span class="num">${i + 1}</span><input type="text" data-outname list="rkbPbNames" maxlength="40" autocomplete="off" value="${esc(o.name)}" placeholder="Name" aria-label="Name of output ${i + 1}"/><select data-outfrom aria-label="Socket for output ${i + 1}">${options(o, i)}</select><button type="button" class="rkb-outdel" data-out="del" title="Remove" aria-label="Remove output ${i + 1}">×</button></li>`;
    const warn = SP.pbPatch.problems(st.r);
    box.innerHTML = `<p class="rkb-outintro">The outputs of this rack. On the plot, each one is an input on the Channel List, cabled to a Stage Box.</p>
      <div class="rkb-outbar"><button type="button" data-out="add">+ Add Output</button><button type="button" data-out="auto">Auto Fill</button><button type="button" data-out="clear"${outs.length ? '' : ' disabled'}>Clear</button></div>
      ${warn.length ? `<p class="rkb-outwarn" role="status">${warn.map(esc).join('<br/>')}</p>` : ''}
      ${outs.length ? `<ol class="rkb-outrows">${outs.map(row).join('')}</ol>` : ''}
      ${!src.length ? '<p class="muted">Add a playback interface, a switcher or DI boxes to the rack to give it outputs.</p>' : outs.length ? '' : '<p class="muted">No outputs yet. Auto Fill names them in the usual order, or add them one at a time.</p>'}
      <datalist id="rkbPbNames">${SP.pbPatch.NAMES.map((n) => `<option value="${esc(n)}"></option>`).join('')}</datalist>`;
    box.scrollTop = was;
  }
  const outRow = (id) => $('rkbOut').querySelector(`[data-out-id="${id}"]`);
  function outAct(what, li) {
    const outs = st.r.pb.outs;
    if (what === 'add') {
      const o = SP.pbPatch.addOut(st.r);
      if (!o) return flash('That is as many outputs as a rack can have');
      drawOut();
      countOuts();
      const el = outRow(o.id).querySelector('input');
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'nearest' });
      return;
    }
    let at = -1;
    if (what === 'auto') {
      if (!SP.pbPatch.autoFill(st.r)) flash(SP.pbPatch.sources(st.r).length ? 'Every output has its socket already' : 'Add a playback unit, a switcher or DI boxes first');
    } else if (what === 'clear') st.r.pb.outs = [];
    else if (what === 'del' && li) {
      at = outs.findIndex((o) => o.id === li.dataset.outId);
      if (at >= 0) outs.splice(at, 1);
    }
    drawOut();
    countOuts();
    // the keyboard stays where it was: on the next line, or on adding one
    if (at >= 0) (st.r.pb.outs[at] ? outRow(st.r.pb.outs[at].id).querySelector('.rkb-outdel') : $('rkbOut').querySelector('[data-out="add"]')).focus({ preventScroll: true });
  }
  // outputs are moved by dragging the three dots, as on the Channel List
  function dragOut(grip, start) {
    const box = $('rkbOut');
    const row = grip.closest('li');
    const list = row.parentNode;
    const grab = start.clientY - row.getBoundingClientRect().top;
    let y = start.clientY, dy = 0, frame = 0;
    const middle = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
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
      const ids = [...list.children].map((r) => r.dataset.outId);
      const outs = st.r.pb && st.r.pb.outs;
      if (outs && ev.type !== 'pointercancel' && ids.length === outs.length) st.r.pb.outs = ids.map((id) => outs.find((o) => o.id === id));
      if (outShown()) drawOut();
    };
    row.classList.add('dragging');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    frame = requestAnimationFrame(scroll);
  }
  // two playback interfaces, the switcher and DI boxes, with the outputs named
  function addRig() {
    let at = 0;
    SP.pbPatch.RIG.forEach((ref) => {
      const pos = freeAt(st.r.bays[0], ref, at, 0, 0);
      if (!pos) return;
      st.r.bays[0].push({ r: ref, u: pos.u, s: 0, k: ++seq });
      at = pos.u + unit(ref).u;
    });
    sortBay(st.r.bays[0]);
    SP.pbPatch.autoFill(st.r);
    Object.assign(st, { sel: null, target: null, mods: false, view: 'rack', side: 0 });
    drawRack();
    drawRight();
    flash('Rig added, with the Output Patch filled in');
  }

  function moduleForm(ref) {
    const slots = unit(ref).slots;
    const M = SP.rackUnits.MODULES;
    return `<div class="rkb-mods">${slots.map((m, i) => `<label><span>Slot ${i + 1}</span><select data-slot="${i}">${Object.keys(M).map((k) => `<option value="${k}"${k === m ? ' selected' : ''}>${esc(M[k].name)}</option>`).join('')}</select></label>`).join('')}</div>`;
  }

  const find = (k) => {
    for (let b = 0; b < 2; b++) {
      const it = st.r.bays[b].find((x) => x.k === k);
      if (it) return { b, it };
    }
    return null;
  };
  const selected = () => (st.sel ? find(st.sel) : null);

  // Racking is where units are mounted (front or back of the rack); the rest are views
  const editing = () => st.view === 'rack';
  const endSide = () => (st.view === 'rear' ? 1 : st.view === 'front' ? 0 : st.side);
  const sideName = (back) => (back ? 'back of the rack' : 'front of the rack');

  // rows the racking shows: a fitted case keeps two spare slots to drag into
  const rowsShown = (l) => (st.r.units || !editing() ? l.cap : Math.min(MAX_SLOT, l.cap + 2));

  const pct = (v) => `${Math.round(v * 1000) / 1000}%`;
  // where a unit goes inside its bay's layer (seen from the back it is mirrored)
  function place(el, it, rows) {
    const half = halfOf(it);
    const s = endSide() ? 1 - it.s : it.s;
    el.style.top = pct((it.u / rows) * 100);
    el.style.height = pct((hOf(it) / rows) * 100);
    el.style.left = half ? pct(s * 50) : '0';
    el.style.width = half ? '50%' : '100%';
  }

  // one end of the case: what is on its rails up front, and the backs of the
  // units on the other rails showing through, further in
  function drawEnd(l) {
    const side = endSide(), edit = editing();
    const rows = rowsShown(l);
    const sp = caseOf(l, rows);
    const view = RC().endView(sp, st.r.colour);
    st.sp = sp;
    st.rows = rows;
    const layers = view.bays.map((box, i) => {
      const b = side ? l.bays - 1 - i : i; // from the back the bays swap sides
      const list = st.r.bays[b];
      const mine = list.filter((it) => !it.b === !side), far = list.filter((it) => !it.b !== !side);
      // a rack with its connectors this way shows them clearly, set back as they are
      // support rails on the far side are only their two angles: no back panel
      let html = far.slice().sort((a, c) => isSupport(a) - isSupport(c)).map((it) => (isSupport(it)
        ? `<div class="rkb-behind rails" data-k="${it.k}">${face(it.r, 40, 'face')}</div>`
        : `<div class="rkb-behind${it.t ? ' inner' : ''}${it.t && unit(it.r).faceIO ? ' io' : ''}" data-k="${it.k}">${face(it.r, 40, it.t ? 'face' : 'rear')}${st.view === 'rear' ? depthBadge(it, sp) : ''}</div>`)).join('');
      if (edit) {
        const taken = new Set();
        mine.forEach((it) => { if (!isSupport(it)) for (let k = 0; k < hOf(it); k++) taken.add(it.u + k); });
        for (let k = 0; k < rows; k++) {
          const target = st.target && st.target.b === b && st.target.u === k;
          if (taken.has(k) && !target) continue;
          html += `<button type="button" class="rkb-slot${k >= l.cap ? ' spare' : ''}${target ? ' target' : ''}" data-bay="${b}" data-u="${k}" style="top:${pct((k / rows) * 100)};height:${pct(100 / rows)}" aria-label="Empty slot ${k + 1} on the ${sideName(side)}${k >= l.cap ? ', spare' : ''}"><span>${k + 1}</span></button>`;
        }
      }
      // support rails last, so their ends stay in reach over what they hold
      mine.slice().sort((a, c) => isSupport(a) - isSupport(c)).forEach((it) => {
        const u = unit(it.r), rails = isSupport(it);
        const about = rails ? `${SP.units.mm(depthOf(it, sp))} long` : `${depthText(it.r)}${u.faceIO ? `, connectors at the ${faceAtBack(it) ? 'back' : 'front'}` : ''}${it.sup ? ', rear support' : ''}`;
        const attrs = edit ? ` tabindex="0" role="button" aria-label="${esc(u.name)}, ${u.u}U, slot ${it.u + 1}, ${about}"` : '';
        const badge = st.view === 'rear' || (edit && side) ? depthBadge(it, sp) : '';
        const gap = it.p ? `<span class="rkb-spaced">${it.p > 0 ? '⇣' : '⇡'} ${spacerText(it.p)}</span>` : it.sup ? '<span class="rkb-spaced">Rear support</span>' : '';
        const ends = rails ? '<span class="rkb-hit l"></span><span class="rkb-hit r"></span>' : '';
        html += `<div class="rkb-unit${u.half ? ' half' : ''}${rails ? ' rails' : ''}${edit ? '' : ' still'}${edit && st.sel === it.k ? ' sel' : ''}${clashOf(list, it, sp) ? ' clash' : ''}${it.p ? (it.p > 0 ? ' setback' : ' forward') : ''}" data-bay="${b}" data-k="${it.k}"${attrs}>${face(it.r, 40, it.t ? 'turned' : 'face')}${ends}${badge}${gap}${edit ? '<span class="rkb-grip" aria-hidden="true">⠿</span>' : ''}</div>`;
      });
      const pos = `left:${pct((box.x / view.W) * 100)};top:${pct((box.y / view.H) * 100)};width:${pct((box.w / view.W) * 100)};height:${pct((box.h / view.H) * 100)}`;
      return `<div class="rkb-layer" data-bay="${b}" style="${pos}">${html}</div>`;
    }).join('');
    const empty = !l.count && edit ? '<button type="button" class="rkb-addfirst primary" data-tab="add">+ Add Equipment</button>' : '';
    $('rkbBays').innerHTML = `<div class="rkb-case" data-w="${Math.round(view.W * 1.06)}" data-ratio="${view.W / view.H}" style="max-width:${Math.round(view.W * 1.06)}px"><svg viewBox="0 0 ${view.W} ${view.H}" aria-hidden="true">${view.svg}</svg>${layers}${empty}</div>`;
    $('rkbBays').querySelectorAll('.rkb-unit, .rkb-behind').forEach((el) => { const f = find(+el.dataset.k); if (f) place(el, f.it, rows); });
  }

  function depthBadge(it, sp) {
    const d = SP.rackDepth(it.r);
    const mm = depthOf(it, sp);
    const fit = RC().fit(sp, mm, it.b, offOf(it));
    return `<span class="rkb-depth ${fit.level}">${d.about && !isSupport(it) ? '~' : ''}${SP.units.mm(mm)}</span>`;
  }

  function drawSide(l) {
    const sp = caseOf(l);
    st.sp = sp;
    $('rkbBays').innerHTML = l.items.map((list, b) => {
      const items = list.map((it) => {
        const u = unit(it.r);
        const d = SP.rackDepth(it.r), mm = depthOf(it, sp);
        return { u: it.u, h: u.u, half: !!u.half, s: it.s, back: !!it.b, turned: !!it.t, faceIO: !!u.faceIO, depth: mm, about: d.about && !u.support, name: u.name, set: offOf(it), rails: !!u.support, sup: !!it.sup, fit: RC().fit(sp, mm, it.b, offOf(it)), knobs: !/rack parts/i.test(u.group) };
      });
      const v = RC().sideView(sp, items, st.r.colour, l.bays === 2 ? (b ? 'Right bay' : 'Left bay') : '');
      return `<div class="rkb-side" data-w="${Math.round(v.W * 1.1)}" data-ratio="${v.W / v.H}" style="max-width:${Math.round(v.W * 1.1)}px"><svg viewBox="0 0 ${v.W} ${v.H}" role="img" aria-label="Side view of the rack">${v.svg}</svg></div>`;
    }).join('');
  }

  /* -------------------------------------------------------------- 3D */

  function draw3d() {
    const cv = $('rkb3d');
    if (!cv || st.view !== '3d' || !SP.models || !SP.models.snapshot) return;
    const b = build(st.r);
    const box = $('rkbRack').getBoundingClientRect();
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(200, Math.round(box.width - 20)), h = Math.max(240, Math.round(box.height - 46));
    const shot = SP.models.snapshot({ id: 'rack-preview', model: 'rackcase', mo: {} }, { w: b.w, d: b.d, h: b.h, mo: b.mo }, Math.round(w * scale), Math.round(h * scale), st.yaw, st.pitch);
    cv.width = Math.round(w * scale);
    cv.height = Math.round(h * scale);
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    const g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height);
    if (shot) g.drawImage(shot, 0, 0);
  }

  // the line under the rack
  function hintText(l) {
    if (!l.count) return '';
    if (!editing()) return `This is a view. ${st.view === 'front' || st.view === 'rear' ? 'Tap a unit to edit it, or go' : 'Go'} <button type="button" class="link" data-side="${st.side}">back to mounting</button>.`;
    if (selected()) return 'Tap the unit again, or ✕, to close its options.';
    return `Drag a unit to any slot, nothing else moves. Tap an empty slot to add there, on the ${sideName(st.side)}.`;
  }

  // the options for the selected unit, floating over the bottom of the rack
  function selectionBar() {
    const s = editing() ? selected() : null;
    if (!s) return '';
    const u = unit(s.it.r), rails = !!u.support;
    const other = clashOf(st.r.bays[s.b], s.it, st.sp);
    let fit = other ? { level: 'bad', text: `runs into the ${unit(other.r).name} on the ${sideName(other.b)}` } : RC().fit(st.sp, depthOf(s.it, st.sp), s.it.b, offOf(s.it));
    if (rails && depthOf(s.it, st.sp) === st.sp.railRear - st.sp.railFront) fit = { level: 'ok', text: 'rail to rail' };
    // what the two ends of a rack that can go either way are called
    const ends = u.ends || ['XLR end', 'Fan end'];
    const where = [sideName(s.it.b), s.it.t ? `ears at the ${ends[1].toLowerCase()}` : '', spacerText(s.it.p), u.faceIO ? `connectors at the ${faceAtBack(s.it) ? 'back' : 'front'}` : ''].filter(Boolean).join(', ');
    // one of two, as a pair of buttons
    const pick = (lbl, what, names, on) => `<span class="rkb-pick" role="group" aria-label="${lbl}"><span class="lbl">${lbl}</span><span class="rkb-views">${names.map((n, i) => `<button type="button" data-act="${what}" data-to="${i}" class="${i === on ? 'on' : ''}" aria-pressed="${i === on}">${n}</button>`).join('')}</span></span>`;
    // only the racks whose maker lets the ears move can be fitted either way
    const ears = u.rev ? pick('Ears at', 'ears', ends, s.it.t ? 1 : 0) : '';
    const support = heavy(u) ? pick('Rear support', 'sup', ['Off', 'On'], s.it.sup ? 1 : 0) : '';
    const n = SP.units.mmNum, unitName = SP.units.mmUnit();
    const length = rails ? `<label class="rkb-pick"><span class="lbl">Length, ${unitName}</span><input type="number" data-len min="${n(LEN_MIN)}" max="${n(LEN_MAX)}" step="${unitName === 'in' ? 0.5 : 10}" inputmode="decimal" value="${s.it.len ? n(s.it.len) : ''}" placeholder="${n(st.sp.railRear - st.sp.railFront)}" aria-label="Length of the support rails in ${unitName}, empty for rail to rail"/></label>` : '';
    const spacers = spaceable(u) ? `<label class="rkb-pick"><span class="lbl">Spacers</span><select data-space aria-label="Spacers to move it forward or back">${SPACERS.map((p) => `<option value="${p}"${p === offOf(s.it) ? ' selected' : ''}>${p ? `${SP.units.mm(Math.abs(p))} ${p > 0 ? 'back' : 'forward'}` : 'None'}</option>`).join('')}</select></label>` : '';
    return `<div class="rkb-tools"><span class="nm">${esc(u.name)}<small class="${fit.level}">U${s.it.u + 1}${u.u > 1 ? '–' + (s.it.u + u.u) : ''}<span class="wh"> · ${where}</span> · ${rails ? `${SP.units.mm(depthOf(s.it, st.sp))} long` : depthText(s.it.r)} · ${weightText(s.it.r)} · ${esc(fit.text)}</small></span><button type="button" data-act="done" class="rkb-x" title="Done" aria-label="Close these options">✕</button><span class="rkb-acts"><button type="button" data-act="up" title="Move up a slot">↑</button><button type="button" data-act="down" title="Move down a slot">↓</button>${u.half ? '<button type="button" data-act="side" title="Other side of the shelf">⇆</button>' : ''}<button type="button" data-act="dup" title="Another one">Copy</button>${u.slots ? `<button type="button" data-act="mods" class="${st.mods ? 'on' : ''}">Modules</button>` : ''}${u.config ? '<button type="button" data-act="cards">Cards</button>' : ''}<button type="button" data-act="del" class="danger">Remove</button></span><span class="rkb-mount">${pick('Mounted on', 'mount', ['Front', 'Back'], s.it.b ? 1 : 0)}${ears}${spacers}${support}${length}</span></div>${u.slots && st.mods ? moduleForm(s.it.r) : ''}`;
  }

  function summary(l) {
    if (!l.count) return pbMode() ? 'Empty rack. Add a redundant rig, or units one at a time, then set the Output Patch.' : 'Empty rack. Add equipment, then drag each unit to the slot you want.';
    const sp = caseOf(l);
    let deep = null, bad = 0, past = 0, clash = 0, rear = 0;
    l.items.forEach((list) => list.forEach((it) => {
      const d = SP.rackDepth(it.r), mm = depthOf(it, sp);
      const fit = RC().fit(sp, mm, it.b, offOf(it));
      if (fit.level === 'bad') bad++;
      else if (mm + offOf(it) > sp.railRear - sp.railFront) past++;
      if (it.b) {
        rear++;
        if (clashOf(list, it, sp)) clash++;
      }
      if (!isSupport(it) && (!deep || mm > deep.mm)) deep = { mm, about: d.about, name: unit(it.r).name };
    }));
    const kind = sp.style === 'shock' ? 'shock-mounted case' : 'sleeve case';
    const n = SP.units.mmNum;
    let text = `${l.cap}U ${l.bays === 2 ? 'double-wide ' : ''}${kind}, ${n(sp.W)} × ${n(sp.D)} × ${n(sp.H)} ${SP.units.mmUnit()}${sp.custom ? `, ${SP.units.mm(sp.railRear - sp.railFront)} between the rails` : ''}. ${l.total}U used${rear ? `, ${rear} on the back` : ''}.${deep ? ` Deepest: ${deep.name}, ${deep.about ? 'about ' : ''}${SP.units.mm(deep.mm)}.` : ''}`;
    if (l.over) text += ` It does not fit ${st.r.units}U, so the case is ${l.cap}U.`;
    if (bad) text += ` ${bad} unit${bad > 1 ? 's are' : ' is'} too deep for this case.`;
    else if (past) text += ` ${past} unit${past > 1 ? 's reach' : ' reaches'} past the other rails.`;
    if (clash) text += ` ${clash} unit${clash > 1 ? 's' : ''} on the back run${clash > 1 ? '' : 's'} into the equipment in front.`;
    const w = loadOf(l, sp);
    text += ` Loaded weight about ${SP.kg(w.total)} (${SP.lb(w.total)}): ${w.about ? 'about ' : ''}${SP.kg(w.equipment)} of equipment and about ${SP.kg(w.case)} for the case.`;
    return text;
  }

  // the little figure above the rack
  function drawWeight(l) {
    const el = $('rkbKg');
    el.hidden = !l.count && !st.r.units;
    if (el.hidden) return;
    const w = loadOf(l);
    el.textContent = `~${SP.kg(w.total)} · ${SP.lb(w.total)}`;
    el.title = `Loaded weight, about ${SP.kg(w.total)} (${SP.lb(w.total)}). Equipment ${SP.kg(w.equipment)} (${SP.lb(w.equipment)}), case about ${SP.kg(w.case)} (${SP.lb(w.case)}).`;
    el.setAttribute('aria-label', el.title);
  }

  // the depth and rail boxes: empty means the standard, shown greyed
  function sizeBoxes(l) {
    const sp = caseOf(l), n = SP.units.mmNum, inches = SP.units.mmUnit() === 'in';
    $('dlgRack').querySelectorAll('[data-rkunit]').forEach((x) => (x.textContent = SP.units.mmUnit()));
    [['rkbDepth', RC().DEPTH_MIN, RC().DEPTH_MAX], ['rkbRails', RC().RAILS_MIN, RC().RAILS_MAX]].forEach(([id, lo, hi]) => {
      Object.assign($(id), { min: n(lo), max: n(hi), step: inches ? 0.1 : 1 });
      $(id).setAttribute('inputmode', inches ? 'decimal' : 'numeric');
    });
    $('rkbDepth').value = st.r.depth ? n(sp.D) : '';
    $('rkbDepth').placeholder = n(sp.std);
    $('rkbRails').value = st.r.rails ? n(sp.railRear - sp.railFront) : '';
    $('rkbRails').placeholder = n(sp.auto);
  }
  // a depth or rail spacing typed in; emptied, it goes back to the standard
  function setSize(key, value) {
    const n = SP.units.toMm(+value || 0);
    const [lo, hi] = key === 'depth' ? [RC().DEPTH_MIN, RC().DEPTH_MAX] : [RC().RAILS_MIN, RC().RAILS_MAX];
    if (n > 0) st.r[key] = Math.max(lo, Math.min(hi, n));
    else delete st.r[key];
    let note = n > 0 && st.r[key] !== n ? `${key === 'depth' ? 'Depth' : 'Rail spacing'} set to ${SP.units.mm(st.r[key])}` : '';
    // the rails can only be as far apart as the case holds
    const sp = caseOf(measure(st.r)), room = sp.railRear - sp.railFront;
    if (st.r.rails && st.r.rails !== room) {
      st.r.rails = room;
      note = `${SP.units.mm(room)} is the most a ${SP.units.mm(sp.D)} case holds between the rails`;
    }
    drawRack();
    if (note) flash(note);
  }

  // Zoom (Mike, 28 Dec): "fit" fills the width and scrolls; "whole" shrinks the
  // rack until the top of the case and its castors are on screen together
  let zoom = 'fit';
  try { if (localStorage.getItem('spb.rackZoom') === 'whole') zoom = 'whole'; } catch (e) {}
  function applyZoom() {
    const boxes = $('rkbBays').querySelectorAll('[data-ratio]');
    if (!boxes.length) return;
    let h = 0;
    if (zoom === 'whole') {
      const rack = $('rkbRack'), sc = scroller(), pad = parseFloat(getComputedStyle(rack).paddingTop) || 0;
      // (two side views share the height, with the gap between them)
      h = ((sc === rack ? rack.clientHeight : sc.clientHeight - barHeight(sc)) - 2 * pad - 10 * (boxes.length - 1)) / boxes.length;
    }
    boxes.forEach((el) => {
      const w = +el.dataset.w;
      el.style.maxWidth = (h > 0 ? Math.min(w, Math.floor(h * +el.dataset.ratio)) : w) + 'px';
    });
  }
  function setZoom(to) {
    zoom = to;
    try { localStorage.setItem('spb.rackZoom', to); } catch (e) {}
    drawRack();
    const rack = $('rkbRack'), sc = scroller();
    if (sc === rack) rack.scrollTop = 0;
    else if (to === 'whole') sc.scrollTop += rack.getBoundingClientRect().top - sc.getBoundingClientRect().top - barHeight(sc);
    else toTop();
  }

  function drawRack() {
    const l = measure(st.r);
    if (st.bay >= l.bays) st.bay = 0;
    sizeBoxes(l);
    const d = $('dlgRack');
    d.querySelectorAll('.rkb-bar .rkb-views button').forEach((x) => {
      const on = x.dataset.rku ? x.dataset.rku === SP.units.rack() : x.dataset.zoom ? x.dataset.zoom === zoom : x.dataset.side !== undefined ? editing() && +x.dataset.side === st.side : x.dataset.view === st.view;
      if (x.dataset.zoom) x.disabled = st.view === '3d'; // the 3D view always shows it all
      if (x.dataset.rku) x.title = SP.units.lock ? 'Locked for the whole app' : x.dataset.rku === 'm' ? 'Sizes in millimetres' : 'Sizes in inches';
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on);
    });
    $('rkbRack').classList.toggle('three', st.view === '3d');
    // one side view shows whole, so the rail and depth sizes under it are seen
    $('rkbRack').classList.toggle('fit', st.view === 'side' && l.bays === 1);
    if (st.view === 'side') drawSide(l);
    else if (st.view === '3d') {
      st.sp = caseOf(l);
      $('rkbBays').innerHTML = '<div class="rkb-3d"><canvas id="rkb3d" role="img" aria-label="3D view of the rack. Drag to turn it."></canvas><p>Drag to turn it round.</p></div>';
      requestAnimationFrame(draw3d);
    } else drawEnd(l);
    $('rkbBays').classList.toggle('viewing', !editing());
    $('rkbSel').innerHTML = selectionBar();
    $('rkbHint').innerHTML = hintText(l);
    makeRoom();
    const clashing = l.items.some((list) => list.some((it) => it.b && clashOf(list, it, caseOf(l))));
    $('rkbSum').className = 'rk-sum' + (l.over || clashing ? ' bad' : '');
    $('rkbSum').textContent = summary(l);
    drawWeight(l);
    $('rkbBayPick').hidden = l.bays !== 2;
    $('rkbBayPick').querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.pickbay === st.bay));
    applyZoom();
    watch($('rkbBays'));
    $('rkbTabRack').textContent = `Rack (${l.count})`;
    if (pbMode()) {
      // its sockets change with the units in it, and the rig is offered while empty
      if (outShown()) drawOut();
      countOuts();
      if (st.rigShown === !!l.count) drawCatalogue();
    }
  }

  /* ------------------------------------------------------------ scrolling */

  const unitEl = (k) => $('rkbBays').querySelector(`.rkb-unit[data-k="${k}"]`);
  // what scrolls the rack: its own box, or the whole column on a small screen
  const scroller = () => (getComputedStyle($('rkbRack')).overflowY === 'visible' ? $('dlgRack').querySelector('.rkb-left') : $('rkbRack'));
  const barHeight = (sc) => (sc === $('rkbRack') ? 0 : $('dlgRack').querySelector('.rkb-bar').offsetHeight);
  // Bring a unit into sight by scrolling that, and only that: scrollIntoView
  // would also shift the dialog and the page behind it.
  function reveal(el) {
    if (!el) return;
    const sc = scroller(), box = sc.getBoundingClientRect(), r = el.getBoundingClientRect();
    const top = box.top + barHeight(sc) + 6, bottom = box.bottom - $('rkbSel').offsetHeight - 10;
    if (Math.min(r.bottom, bottom) - Math.max(r.top, top) >= Math.min(r.height, 80)) return;
    sc.scrollTop += r.top < top ? r.top - top : Math.min(r.bottom - bottom, r.top - top);
  }
  // back to the top of the rack after changing views
  function toTop() {
    const sc = scroller();
    if (sc === $('rkbRack')) { sc.scrollTop = 0; return; }
    const d = $('rkbRack').getBoundingClientRect().top - sc.getBoundingClientRect().top - barHeight(sc);
    if (d < 0) sc.scrollTop += d;
  }
  // the floating toolbar covers the foot of the rack: leave room to scroll clear
  function makeRoom() {
    const tools = $('rkbSel');
    const floating = getComputedStyle(tools).position === 'absolute';
    $('rkbRack').style.paddingBottom = floating && tools.firstElementChild ? `${tools.offsetHeight + 16}px` : '';
  }

  let flashT = 0;
  function flash(msg) {
    [$('rkbNote'), $('rkbToast')].forEach((n) => { n.textContent = msg; n.classList.add('show'); });
    clearTimeout(flashT);
    flashT = setTimeout(() => [$('rkbNote'), $('rkbToast')].forEach((n) => n.classList.remove('show')), 1600);
  }

  function add(ref) {
    const u = unit(ref);
    if (!editing()) st.view = 'rack'; // show where it goes
    const back = st.side;
    const sel = selected();
    let b = st.bay, pos = null;
    if (u.support && sel && !isSupport(sel.it) && !sel.it.b === !back && !st.target) {
      // support rails go under the chosen unit
      b = sel.b;
      const want = { r: ref, u: sel.it.u + hOf(sel.it) - 1, s: 0, b: back };
      pos = hits(st.r.bays[b], want).length ? freeAt(st.r.bays[b], ref, want.u, 0, back) : want;
    } else if (st.target) {
      b = st.target.b;
      const want = { r: ref, u: st.target.u, s: u.half ? st.target.s : 0, b: back };
      pos = hits(st.r.bays[b], want).length ? freeAt(st.r.bays[b], ref, want.u, want.s, back) : want;
    } else {
      const list = st.r.bays[b];
      const from = sel && sel.b === b && !sel.it.b === !back ? sel.it.u + hOf(sel.it) : 0;
      pos = freeAt(list, ref, from, 0, back);
      if (pos && st.r.units && pos.u + u.u > st.r.units) pos = freeAt(list, ref, 0, 0, back) || pos;
    }
    if (!pos || pos.u + u.u > MAX_SLOT) return flash('There is no room left in this rack');
    const it = flags({ b: back }, { r: ref, u: pos.u, s: pos.s || 0, k: ++seq });
    st.r.bays[b].push(it);
    sortBay(st.r.bays[b]);
    st.bay = b;
    if (sel) st.sel = it.k;
    st.mods = false;
    const d = $('dlgRack');
    if (st.target) { st.target = null; d.dataset.view = 'rack'; tabs(); }
    drawRack();
    reveal(unitEl(it.k));
    flash(`${u.name} added at U${it.u + 1}${back ? ' on the back of the rack' : ''}`);
  }

  /* ----------------------------------------------------------- moving */

  // push whatever is in the way of `moved` up or down into free space
  function push(list, moved, dir, limit) {
    const placed = [moved];
    const others = list.filter((x) => x !== moved).sort((a, b) => (dir > 0 ? a.u - b.u : b.u - a.u));
    for (const o of others) {
      const c = { ...o };
      while (hits(placed, c).length) {
        c.u += dir;
        if (c.u < 0 || c.u + hOf(c) > limit) return null;
      }
      placed.push(c);
    }
    return sortBay(placed);
  }

  // Where everything goes if unit k is put down at slot u of bay b. Free
  // slots stay free, two units of one size swap, anything else makes way.
  function resolve(k, b, u, s, limit) {
    const from = find(k);
    if (!from) return null;
    const src = from.it;
    const h = hOf(src), half = halfOf(src);
    if (u < 0 || u + h > limit) return null;
    const next = st.r.bays.map((list) => list.filter((x) => x.k !== k));
    const moved = { ...src, u, s: half ? s : 0 };
    const list = next[b];
    const over = hits(list, moved);
    if (!over.length) {
      list.push(moved);
      sortBay(list);
      return next;
    }
    const o = over[0];
    if (over.length === 1 && hOf(o) === h && halfOf(o) === half && o.u === u) {
      const other = { ...o, u: src.u, s: src.s };
      const trial = next.map((x) => x.slice());
      trial[b] = trial[b].filter((x) => x !== o).concat(moved);
      if (!hits(trial[from.b], other).length) {
        trial[from.b].push(other);
        trial.forEach(sortBay);
        return trial;
      }
    }
    const pushed = push(list.concat(moved), moved, 1, limit) || push(list.concat(moved), moved, -1, limit) || (from.b === b ? reorder(list, src, moved, over) : null);
    if (!pushed) return null;
    next[b] = pushed;
    return next;
  }
  // No room to shuffle along (a full case): the units between where it was
  // and where it is going close up into the gap, so it can take their place.
  function reorder(list, src, moved, over) {
    const h = hOf(src);
    const first = Math.min(...over.map((o) => o.u)), last = Math.max(...over.map((o) => o.u + hOf(o)));
    let out;
    const same = (x) => !x.b === !src.b; // the other rails stay put
    if (src.u + h <= first) out = list.map((x) => (same(x) && x.u >= src.u + h && x.u < last ? { ...x, u: x.u - h } : x)).concat({ ...moved, u: last - h });
    else if (last <= src.u) out = list.map((x) => (same(x) && x.u >= first && x.u < src.u ? { ...x, u: x.u + h } : x)).concat({ ...moved, u: first });
    else return null;
    return out.some((a) => a.u < 0 || hits(out, a).length) ? null : sortBay(out);
  }
  const limitFor = (l) => (st.r.units ? Math.max(st.r.units, l.need) : MAX_SLOT);

  function nudge(dir) {
    const s = selected();
    if (!s) return;
    const l = measure(st.r);
    const h = hOf(s.it);
    const target = s.it.u + dir;
    const limit = limitFor(l);
    if (target < 0 || target + h > limit) return;
    const list = st.r.bays[s.b];
    const over = list.filter((x) => x !== s.it && overlap(x, { ...s.it, u: target }));
    // past the neighbour in one step: the two change places, nothing else moves
    if (over.length === 1 && halfOf(over[0]) === halfOf(s.it)) {
      const o = over[0];
      const top = Math.min(o.u, s.it.u);
      const me = { ...s.it, u: dir > 0 ? top + hOf(o) : top };
      const other = { ...o, u: dir > 0 ? top : top + h };
      const rest = list.filter((x) => x !== s.it && x !== o);
      if (!hits(rest, me).length && !hits(rest.concat(me), other).length && Math.max(me.u + h, other.u + hOf(o)) <= limit) {
        st.r.bays[s.b] = sortBay(rest.concat(me, other));
        return;
      }
    }
    const next = resolve(st.sel, s.b, target, s.it.s, limit);
    if (next) st.r.bays = next;
  }

  function act(what, to) {
    const s = selected();
    if (!s) return;
    const list = st.r.bays[s.b];
    if (what === 'del') {
      st.r.bays[s.b] = list.filter((x) => x !== s.it);
      st.sel = null;
      st.mods = false;
    } else if (what === 'dup') {
      const pos = freeAt(list, s.it.r, s.it.u + hOf(s.it), s.it.s, s.it.b) || freeAt(list, s.it.r, 0, s.it.s, s.it.b);
      if (!pos || pos.u + hOf(s.it) > MAX_SLOT) return flash('There is no room left in this rack');
      const it = flags(s.it, { r: s.it.r, u: pos.u, s: pos.s, k: ++seq });
      list.push(it);
      sortBay(list);
      st.sel = it.k;
    } else if (what === 'up') nudge(-1);
    else if (what === 'down') nudge(1);
    else if (what === 'side' && halfOf(s.it)) {
      const next = resolve(st.sel, s.b, s.it.u, 1 - s.it.s, limitFor(measure(st.r)));
      if (next) st.r.bays = next;
    } else if (what === 'sup' && heavy(unit(s.it.r))) {
      if (to) s.it.sup = 1;
      else delete s.it.sup;
    } else if (what === 'ears' && unit(s.it.r).rev) {
      if (to) s.it.t = 1;
      else delete s.it.t;
    } else if (what === 'mount') {
      // across to the other side, the same slot if it is free there
      const back = to ? 1 : 0;
      if (back === (s.it.b ? 1 : 0)) return;
      const want = { ...s.it, b: back };
      const pos = hits(list, want).length ? freeAt(list, s.it.r, s.it.u, s.it.s, back) || freeAt(list, s.it.r, 0, s.it.s, back) : want;
      if (!pos || pos.u + hOf(s.it) > MAX_SLOT) return flash(`There is no room on the ${sideName(back)}`);
      s.it.u = pos.u;
      s.it.s = pos.s;
      if (back) s.it.b = 1;
      else delete s.it.b;
      st.side = back;
      sortBay(list);
    } else if (what === 'mods') st.mods = !st.mods;
    else if (what === 'cards') {
      const k = st.sel;
      return SP.cardDialog.open(s.it.r, (ref) => {
        const f = find(k);
        if (!f) return;
        f.it.r = ref;
        drawRack();
      });
    }
    else if (what === 'done') {
      st.sel = null;
      st.mods = false;
    }
    drawRack();
    reveal(unitEl(st.sel));
  }

  /* ---------------------------------------------------------- dragging */

  let drag = null;
  const layerOf = (b) => $('rkbBays').querySelector(`.rkb-layer[data-bay="${b}"]`);
  // which slot the dragged unit would take with the pointer here
  function slotAt(x, y) {
    const cx = x - drag.dx + drag.w / 2;
    let best = null;
    $('rkbBays').querySelectorAll('.rkb-layer').forEach((el) => {
      const r = el.getBoundingClientRect();
      const dist = cx < r.left ? r.left - cx : cx > r.right ? cx - r.right : 0;
      if (!best || dist < best.dist) best = { el, r, dist };
    });
    if (!best) return null;
    const { r, el } = best;
    if (y < r.top - 60 || y > r.bottom + 60 || best.dist > 120) return null;
    const f = find(drag.k);
    const u = Math.max(0, Math.min(st.rows - hOf(f.it), Math.round((y - drag.dy - r.top) / (r.height / st.rows))));
    let s = 0;
    if (halfOf(f.it)) {
      s = cx > r.left + r.width / 2 ? 1 : 0;
      if (endSide()) s = 1 - s;
    }
    return { b: +el.dataset.bay, u, s };
  }
  // show the rack as it would be after the drop
  function preview(to) {
    const next = to && resolve(drag.k, to.b, to.u, to.s, limitFor(measure(st.r)));
    drag.next = next || null;
    (next || st.r.bays).forEach((list, b) => list.forEach((it) => {
      const el = $('rkbBays').querySelector(`.rkb-unit[data-k="${it.k}"]`);
      if (!el) return;
      const layer = layerOf(b);
      if (layer && el.parentNode !== layer) layer.appendChild(el);
      place(el, it, st.rows);
    }));
    let box = $('rkbBays').querySelector('.rkb-drop');
    const layer = to && layerOf(to.b);
    if (!layer) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.className = 'rkb-drop';
    }
    layer.appendChild(box);
    const it = find(drag.k).it;
    place(box, { r: it.r, u: to.u, s: to.s }, st.rows);
    box.classList.toggle('bad', !next || !!clashOf(next[to.b], next[to.b].find((x) => x.k === drag.k), st.sp));
  }
  function dragStart(e) {
    st.dragged = false;
    if (!editing()) return;
    const el = e.target.closest('.rkb-unit');
    if (!el || e.button > 0) return;
    // a finger scrolls the rack; it drags by the grip
    if (e.pointerType !== 'mouse' && !e.target.closest('.rkb-grip')) return;
    e.preventDefault(); // no text selection while the mouse drags
    drag = { el, k: +el.dataset.k, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  }
  function dragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    // the mouse button came up where we could not see it: let go
    if (e.pointerType === 'mouse' && !e.buttons) return dragEnd(e);
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.on = true;
      const box = drag.el.getBoundingClientRect();
      drag.dx = drag.x - box.left;
      drag.dy = drag.y - box.top;
      drag.w = box.width;
      const ghost = document.createElement('canvas');
      const src = drag.el.querySelector('canvas');
      ghost.width = src.width;
      ghost.height = src.height;
      ghost.getContext('2d').drawImage(src, 0, 0);
      ghost.className = 'rkb-ghost';
      ghost.style.width = box.width + 'px';
      ghost.style.height = box.height + 'px';
      $('dlgRack').appendChild(ghost);
      drag.ghost = ghost;
      drag.el.classList.add('dragging');
      try { $('rkbBays').setPointerCapture(drag.id); } catch (err) { /* the pointer has gone */ }
      $('dlgRack').classList.add('moving'); // the toolbar gets out of the way
      // keep scrolling while it is held near the top or bottom of the rack
      drag.timer = setInterval(() => {
        const sc = scroller(), box = sc.getBoundingClientRect();
        const by = drag.cy < box.top + barHeight(sc) + 40 ? -12 : drag.cy > box.bottom - 40 ? 12 : 0;
        if (!by) return;
        sc.scrollTop += by;
        preview(slotAt(drag.cx, drag.cy));
      }, 30);
    }
    e.preventDefault();
    drag.cx = e.clientX;
    drag.cy = e.clientY;
    drag.ghost.style.left = e.clientX - drag.dx + 'px';
    drag.ghost.style.top = e.clientY - drag.dy + 'px';
    const to = slotAt(e.clientX, e.clientY);
    const key = to ? `${to.b}|${to.u}|${to.s}` : '';
    if (key !== drag.key) {
      drag.key = key;
      preview(to);
    }
  }
  function dragEnd(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    if (!d.on) return;
    clearInterval(d.timer);
    d.ghost.remove();
    $('dlgRack').classList.remove('moving');
    st.dragged = true; // the click that ends a drag is not a tap
    if (e.type === 'pointerup' && d.next) {
      st.r.bays = d.next;
      st.sel = d.k;
      st.bay = find(d.k).b;
    }
    drawRack();
  }

  /* ------------------------------------------------------------- setup */

  function tabs() {
    const d = $('dlgRack');
    const now = d.dataset.view === 'add' && outShown() ? 'out' : d.dataset.view;
    d.querySelectorAll('.rkb-tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === now));
  }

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
      if (b && b.id === 'rkbFileBtn') return fileMenu($('rkbFileMenu').hidden);
      fileMenu(false);
      if (b && b.dataset.rkfile) return fileActs[b.dataset.rkfile]();
      if (b) {
        if (b.id === 'rkbColBtn') return SP.swatches.isOpen(b) ? SP.swatches.close() : chooseColour();
        if (b.id === 'rkbLabCol') return SP.swatches.isOpen(b) ? SP.swatches.close() : chooseLabelColour();
        if (b.id === 'rkbLabImg') return $('rkbLabFile').click();
        if (b.dataset.rkb === 'close') return d.close();
        if (b.dataset.rkb === 'clear') {
          st.r.bays = [[], []];
          // the outputs keep their names, without the sockets that went
          if (st.r.pb) st.r.pb.outs.forEach((o) => (o.from = ''));
          st.sel = null;
          st.target = null;
          st.mods = false;
          return drawRack();
        }
        if (b.dataset.tab) {
          d.dataset.view = b.dataset.tab === 'rack' ? 'rack' : 'add';
          if (b.dataset.tab === 'rack') st.target = null;
          else st.right = b.dataset.tab;
          drawRight();
          tabs();
          drawRack();
          return watch(d);
        }
        if (b.dataset.right) { st.right = b.dataset.right; return drawRight(); }
        if (b.dataset.rig) return addRig();
        if (b.dataset.out) return outAct(b.dataset.out, b.closest('[data-out-id]'));
        if (b.dataset.outgrip !== undefined) return;
        if (b.dataset.side !== undefined) {
          st.side = +b.dataset.side;
          st.view = 'rack';
          st.target = null;
          const s = selected();
          if (s && !s.it.b === !!st.side) st.sel = null;
          drawRack();
          return;
        }
        if (b.dataset.view) { st.view = b.dataset.view; st.target = null; drawRack(); toTop(); return; }
        if (b.dataset.zoom) return setZoom(b.dataset.zoom);
        if (b.dataset.rku) {
          if (SP.units.lock) return flash(`Units are locked to ${SP.units.lock === 'm' ? 'metric' : 'imperial'} for the whole app`);
          SP.units.setRack(b.dataset.rku);
          return drawRack();
        }
        if (b.dataset.group) { st.group = b.dataset.group; st.q = ''; $('rkbSearch').value = ''; drawCatalogue(); $('rkbList').scrollTop = 0; return; }
        if (b.dataset.add) return add(b.dataset.add);
        if (b.dataset.make) return SP.customUnits.open(null, (id) => { drawCatalogue(); add(id); });
        if (b.dataset.distro) return SP.distro.open(null, (id) => { drawCatalogue(); add(id); });
        if (b.dataset.panel) return SP.ioPanel.open(null, (id) => { drawCatalogue(); add(id); });
        if (b.dataset.edit) return SP.customUnits.open(b.dataset.edit, () => { drawCatalogue(); drawRack(); }, (id) => { [0, 1].forEach((i) => { st.r.bays[i] = st.r.bays[i].filter((e) => e.r !== id); }); st.sel = null; drawCatalogue(); drawRack(); });
        if (b.dataset.act) return act(b.dataset.act, +b.dataset.to || 0);
        if (b.dataset.pickbay !== undefined) { st.bay = +b.dataset.pickbay; st.sel = null; st.target = null; return drawRack(); }
        if (b.classList.contains('rkb-slot') && !st.dragged && editing()) {
          // tap an empty slot: the next unit added goes there
          const at = { b: +b.dataset.bay, u: +b.dataset.u, s: 0 };
          const same = st.target && st.target.b === at.b && st.target.u === at.u;
          st.target = same ? null : at;
          st.sel = null;
          st.bay = at.b;
          const narrow = window.matchMedia('(max-width: 760px)').matches;
          if (st.target && narrow) { d.dataset.view = 'add'; st.right = 'add'; drawRight(); tabs(); }
          drawRack();
          if (st.target) flash(`Adding at U${at.u + 1}: pick a unit`);
        }
        return;
      }
      // in a view, tapping a unit goes back to mounting it, on its own side
      const seen = !editing() && e.target.closest('.rkb-unit, .rkb-behind');
      if (seen) {
        const f = find(+seen.dataset.k);
        if (!f) return;
        Object.assign(st, { view: 'rack', side: f.it.b ? 1 : 0, sel: f.it.k, bay: f.b, target: null, mods: false });
        drawRack();
        return reveal(unitEl(st.sel));
      }
      const u = e.target.closest('.rkb-unit');
      if (u && !st.dragged && editing()) {
        const k = +u.dataset.k;
        st.sel = st.sel === k ? null : k;
        st.target = null;
        const f = selected();
        if (f) st.bay = f.b;
        st.mods = false;
        drawRack();
        reveal(unitEl(st.sel));
      }
    });
    $('rackFile').addEventListener('change', () => {
      const file = $('rackFile').files[0];
      $('rackFile').value = '';
      if (file) readFile(file);
    });
    d.addEventListener('keydown', (e) => {
      // Escape shuts the File menu first, not the whole builder
      if (e.key === 'Escape' && !$('rkbFileMenu').hidden) { e.preventDefault(); fileMenu(false); $('rkbFileBtn').focus(); return; }
      // in the Output Patch, Enter goes on to the next name and the arrows move a line
      const line = e.target.closest && e.target.closest('[data-out-id]');
      if (line && e.key === 'Enter' && e.target.matches('[data-outname]')) {
        e.preventDefault();
        const next = line.nextElementSibling;
        if (next) next.querySelector('input').focus();
        else outAct('add');
        return;
      }
      if (line && e.target.closest('[data-outgrip]') && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        const id = line.dataset.outId, outs = st.r.pb.outs;
        const from = outs.findIndex((o) => o.id === id), to = from + (e.key === 'ArrowUp' ? -1 : 1);
        if (from < 0 || to < 0 || to >= outs.length) return;
        outs.splice(to, 0, ...outs.splice(from, 1));
        drawOut();
        outRow(id).querySelector('[data-outgrip]').focus();
        return;
      }
      const u = e.target.closest && e.target.closest('.rkb-unit');
      if (!u || !editing()) return;
      st.dragged = false;
      const k = +u.dataset.k;
      const again = () => { const el = unitEl(st.sel); if (el) { el.focus({ preventScroll: true }); reveal(el); } };
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); u.click(); again(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); st.sel = k; act('del'); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); st.sel = k; act(e.key === 'ArrowUp' ? 'up' : 'down'); again(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const f = find(k);
        if (f && halfOf(f.it)) { e.preventDefault(); st.sel = k; act('side'); again(); }
      }
    });
    d.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.outfrom !== undefined) {
        const id = t.closest('[data-out-id]').dataset.outId;
        const o = st.r.pb.outs.find((x) => x.id === id);
        if (o) o.from = t.value;
        drawOut();
        outRow(id).querySelector('select').focus({ preventScroll: true });
      } else if (t.id === 'rkbLabel') pickShow(t.value);
      else if (t.id === 'rkbLabFile') { pickLabelPicture(t.files[0]); t.value = ''; }
      else if (t.id === 'rkbDepth') setSize('depth', t.value);
      else if (t.id === 'rkbRails') setSize('rails', t.value);
      else if (t.id === 'rkbU') { st.r.units = +t.value; drawRack(); } else if (t.id === 'rkbStyle') { st.r.style = t.value; drawRack(); } else if (t.id === 'rkbWide') {
        const was = st.r.wide;
        st.r.wide = +t.value;
        if (was === 2 && st.r.wide === 1) st.r = keyed(tidy(st.r));
        st.sel = null;
        st.target = null;
        st.bay = 0;
        drawRack();
      } else if (t.dataset.len !== undefined) {
        const s = selected();
        if (!s) return;
        const n = SP.units.toMm(+t.value || 0);
        if (n > 0) s.it.len = Math.max(LEN_MIN, Math.min(LEN_MAX, n));
        else delete s.it.len;
        drawRack();
      } else if (t.dataset.space !== undefined) {
        const s = selected();
        if (!s) return;
        if (+t.value) s.it.p = +t.value;
        else delete s.it.p;
        drawRack();
        reveal(unitEl(st.sel));
      } else if (t.dataset.slot !== undefined) {
        const s = selected();
        if (!s) return;
        const slots = unit(s.it.r).slots.slice();
        slots[+t.dataset.slot] = t.value;
        s.it.r = s.it.r.split(':')[0] + ':' + slots.join('.');
        drawRack();
      }
    });
    $('rkbName').addEventListener('input', (e) => {
      st.r.name = e.target.value.slice(0, 40);
      drawCard();
      // the name is on the label, so the 3D view follows once typing pauses
      clearTimeout(naming);
      if (st.view === '3d') naming = setTimeout(draw3d, 300);
    });
    // a label picture that was still being read in is painted by now
    window.addEventListener('sp:models-ready', () => { if (d.open && st.view === '3d') draw3d(); });
    $('rkbSearch').addEventListener('input', (e) => { st.q = e.target.value; drawCatalogue(); });
    $('rkbOut').addEventListener('input', (e) => {
      if (!e.target.matches('[data-outname]')) return;
      const o = st.r.pb.outs.find((x) => x.id === e.target.closest('[data-out-id]').dataset.outId);
      if (o) o.name = e.target.value.slice(0, 40);
    });
    $('rkbOut').addEventListener('pointerdown', (e) => {
      const grip = e.target.closest('[data-outgrip]');
      if (!grip || e.button > 0) return;
      e.preventDefault();
      grip.focus({ preventScroll: true });
      dragOut(grip, e);
    });
    const bays = $('rkbBays');
    // turning the 3D view
    let turn = null;
    bays.addEventListener('pointerdown', (e) => {
      if (st.view === '3d' && e.target.closest('#rkb3d')) {
        e.preventDefault();
        turn = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch, id: e.pointerId, t: 0 };
        return;
      }
      dragStart(e);
    });
    window.addEventListener('pointermove', (e) => {
      if (!turn || e.pointerId !== turn.id) return;
      st.yaw = turn.yaw - (e.clientX - turn.x) * 0.01;
      st.pitch = Math.max(-0.1, Math.min(1.1, turn.pitch + (e.clientY - turn.y) * 0.006));
      if (!turn.t) turn.t = requestAnimationFrame(() => { if (turn) turn.t = 0; draw3d(); });
    });
    window.addEventListener('pointerup', () => (turn = null));
    window.addEventListener('pointercancel', () => (turn = null));
    window.addEventListener('pointermove', dragMove, { passive: false });
    window.addEventListener('pointerup', dragEnd);
    window.addEventListener('pointercancel', dragEnd);
    d.addEventListener('close', () => { if (drag && drag.on) { clearInterval(drag.timer); drag.ghost.remove(); } drag = null; turn = null; d.classList.remove('moving'); SP.swatches.close(); });
    if (window.ResizeObserver) new ResizeObserver(makeRoom).observe($('rkbSel'));
    window.addEventListener('resize', () => { if (d.open) applyZoom(); });
    $('rkbOk').addEventListener('click', () => {
      const r = tidy(st.r);
      r.name = r.name.trim();
      d.close();
      st.ok(r);
    });
  }

  /* the case label: what the cards on the case show */
  const LABEL_COLOURS = [['#d5262e', 'Red'], ['#ea6412', 'Orange'], ['#f2c018', 'Yellow'], ['#1f9d55', 'Green'], ['#1f5fbf', 'Blue'], ['#7c3aed', 'Purple'], ['#f5f4ef', 'White'], ['#111214', 'Black']].map(([hex, name]) => [hex, name, hex]);
  // left alone, a named rack's label says its name and any other its height
  const cardShows = () => (st.r.caseLabel ? st.r.caseLabel.show : st.r.name.trim() ? 'name' : 'u');
  function drawCard() {
    const c = st.r.caseLabel || {}, show = cardShows();
    $('rkbLabel').value = show;
    $('rkbLabCol').hidden = show !== 'colour';
    $('rkbLabImg').hidden = show !== 'image';
    if (c.colour) $('rkbLabChip').style.backgroundColor = c.colour;
    $('rkbLabThumb').hidden = !c.img;
    if (c.img) $('rkbLabThumb').src = c.img;
    $('rkbLabImg').classList.toggle('dark', !!(c.img && c.dark));
    $('rkbLabImgText').textContent = c.img ? '' : 'Choose…';
    $('rkbLabImg').title = c.img ? 'Change the picture' : 'Choose the picture for the label';
    $('rkbLabImg').setAttribute('aria-label', $('rkbLabImg').title);
  }
  function setCard(change) {
    st.r.caseLabel = { ...(st.r.caseLabel || { show: cardShows() }), ...change };
    drawCard();
    drawRack();
    if (st.view !== '3d') flash('The case label shows in the 3D view and on the plot');
  }
  function pickShow(show) {
    const had = st.r.caseLabel || {};
    setCard(show === 'colour' && !had.colour ? { show, colour: LABEL_COLOURS[0][0] } : { show });
    if (show === 'name' && !st.r.name.trim()) { flash('Give the rack a name to print it on the label'); $('rkbName').focus(); }
    else if (show === 'colour') chooseLabelColour();
    else if (show === 'image' && !had.img) $('rkbLabFile').click();
  }
  function chooseLabelColour() {
    const now = (st.r.caseLabel || {}).colour || LABEL_COLOURS[0][0];
    SP.swatches.spectrum($('rkbLabCol'), {
      title: 'Label colour',
      presets: LABEL_COLOURS,
      value: now,
      colour: now,
      pick: (v, done) => {
        st.r.caseLabel = { ...st.r.caseLabel, show: 'colour', colour: v };
        drawCard();
        // the 3D view is rebuilt only once the finger lifts
        if (st.view === '3d' && !done) return;
        if (!painting) painting = requestAnimationFrame(() => { painting = 0; drawRack(); });
      },
    });
  }
  // a picture for the label, made small enough to keep with the plot
  function pickLabelPicture(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    const no = () => { URL.revokeObjectURL(url); flash('That file is not a picture this browser can read'); };
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) return no();
      const k = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.naturalWidth * k));
      cv.height = Math.max(1, Math.round(img.naturalHeight * k));
      const g = cv.getContext('2d');
      g.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      // a see-through logo drawn in white would vanish on a white card
      const px = g.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0, solid = 0, light = 0;
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 128) clear++;
        else { solid++; light += 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]; }
      }
      const dark = clear > (px.length / 4) * 0.02 && solid > 0 && light / solid > 190;
      let out = cv.toDataURL('image/webp', 0.86); // keeps a see-through background
      if (!out.startsWith('data:image/webp')) {
        out = cv.toDataURL('image/png');
        if (out.length > 250000) {
          g.globalCompositeOperation = 'destination-over';
          g.fillStyle = dark ? '#141414' : '#f5f4ef';
          g.fillRect(0, 0, cv.width, cv.height);
          out = cv.toDataURL('image/jpeg', 0.86);
        }
      }
      setCard({ show: 'image', img: out, dark });
    };
    img.onerror = no;
    img.src = url;
  }

  // the case colour button shows what is chosen
  function drawColours() {
    const k = st.r.colour, known = RC().COLOURS.find((c) => c[0] === k), tex = RC().texOf(k);
    $('rkbChip').className = 'rkb-chip' + (tex ? ' tex-' + tex : '');
    $('rkbChip').style.backgroundColor = RC().colourOf(k);
    $('rkbColName').textContent = known ? known[1] : 'Custom';
  }
  // a few of the finishes cases are made in; the spectrum gives any other colour
  const CASE_PRESETS = ['black', 'hex', 'diamond', 'stucco', 'navy', 'red'];
  let painting = 0, naming = 0;
  function chooseColour() {
    SP.swatches.spectrum($('rkbColBtn'), {
      title: 'Case colour',
      presets: RC().COLOURS.filter((c) => CASE_PRESETS.includes(c[0])),
      value: st.r.colour,
      colour: RC().colourOf(st.r.colour),
      pick: (v, done) => {
        st.r.colour = v;
        drawColours();
        // the 3D view is rebuilt only once the finger lifts
        if (st.view === '3d' && !done) return;
        if (!painting) painting = requestAnimationFrame(() => { painting = 0; drawRack(); });
      },
    });
  }

  /* ------------------------------------------------------------- files */

  const FILE_TYPE = 'stageplot-rack';
  const isRackFile = (data) => !!(data && data.type === FILE_TYPE && data.rack && Array.isArray(data.rack.bays));
  const current = () => JSON.stringify(tidy(st.r));
  // work that would be lost: a rack with something in it, changed since it was
  // opened or saved to a file
  const unsaved = () => measure(st.r).count > 0 && current() !== st.saved;

  // the builder's fields, from the rack it is holding
  function fields() {
    const pb = pbMode();
    $('rkbTitle').textContent = st.editing ? (pb ? 'Edit the Playback Rack' : 'Edit the Rack') : pb ? 'Playback Builder' : 'Rack Builder';
    $('rkbOk').textContent = st.editing ? 'Save Rack' : 'Add to Plot';
    $('rkbName').placeholder = pb ? 'Playback rig' : 'FOH drive rack';
    $('dlgRack').classList.toggle('pb', pb);
    $('rkbTabOut').hidden = !pb;
    $('rkbRtabs').hidden = !pb;
    drawRight();
    $('rkbName').value = st.r.name;
    $('rkbU').value = String(st.r.units);
    $('rkbWide').value = String(st.r.wide);
    $('rkbStyle').value = st.r.style;
    drawColours();
    drawCard();
  }

  // put another rack in the builder. It is a new one: the rack on the plot that
  // was being edited, if any, stays as it was.
  function swap(rack) {
    const was = pbMode();
    Object.assign(st, { r: keyed(tidy(rack)), ok: st.okNew, editing: false, bay: 0, sel: null, target: null, view: 'rack', side: 0, mods: false, right: 'add' });
    // the other kind of rack starts on its own list of equipment
    if (pbMode() !== was) Object.assign(st, { group: 'All', q: '' });
    $('rkbSearch').value = st.q;
    st.saved = current();
    fields();
    $('dlgRack').dataset.view = 'rack';
    tabs();
    drawRack();
    drawCatalogue();
    $('rkbRack').scrollTop = $('dlgRack').querySelector('.rkb-left').scrollTop = 0;
  }

  const ask = (text, yes, label) => SP.app.areYouSure(text, yes, label);

  function newRack() {
    const pb = pbMode();
    const go = () => swap(pb ? PB_START : { units: 12 });
    if (!unsaved()) return go();
    ask(`Start a new ${pb ? 'playback rack' : 'rack'}? What you have changed here is not saved to a file and will be lost.`, go, 'Start new');
  }

  // data: what a rack file holds, already read
  async function load(data, from) {
    if (!isRackFile(data)) return flash(data && data.stage && data.items ? 'That is a stage plot. Open it from File at the top.' : 'That file is not a rack saved by this app.');
    const token = st;
    if (data.customUnits && SP.customUnits) {
      SP.customUnits.merge(data.customUnits, true);
      await SP.customUnits.ready(Object.keys(data.customUnits)); // their front pictures
    }
    if (st !== token || !$('dlgRack').open) return;
    const listed = data.rack.bays.flat().filter(Boolean).length;
    swap(data.rack);
    const lost = listed - measure(st.r).count;
    flash(lost > 0 ? `Opened, but ${lost} unit${lost > 1 ? 's in the file are' : ' in the file is'} not in this version of the app` : `Opened ${from}`);
  }

  function readFile(file) {
    file.text().then((txt) => {
      let data = null;
      try { data = JSON.parse(txt); } catch (e) { /* not ours: said below */ }
      if (!isRackFile(data) || !unsaved()) return load(data, file.name);
      ask('Open this file? What you have changed here is not saved to a file and will be lost.', () => load(data, file.name), 'Open');
    }).catch(() => flash('That file could not be read'));
  }

  // a rack as a file the builder can open again (also from the Export window)
  function saveRack(r) {
    const rack = tidy(r);
    rack.name = (rack.name || '').trim();
    const out = { type: FILE_TYPE, v: 1, rack, customUnits: SP.customUnits ? SP.customUnits.used({ items: [{ rack }] }) : {} };
    const kind = rack.pb ? 'Playback Rack' : 'Rack Build';
    SP.app.download(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }), SP.app.fileBase(rack.name ? `${kind} (${rack.name})` : kind) + '.rack.json');
  }
  function saveFile() {
    saveRack(st.r);
    st.saved = current();
    flash('Rack saved to your downloads');
  }

  function drawing() {
    const rack = tidy(st.r);
    if (!measure(rack).count) return flash('Add some equipment first');
    SP.rackDrawings.exportPDF({ ref: 'rack-custom', rack, mo: build(rack).mo, label: rack.name.trim() || (rack.pb ? 'Playback Rack' : 'Rack') }, flash);
  }

  function fileMenu(show) {
    $('rkbFileMenu').hidden = !show;
    $('rkbFileBtn').setAttribute('aria-expanded', String(!!show));
  }
  const fileActs = { new: newRack, open: () => $('rackFile').click(), save: saveFile, pdf: drawing };

  // rack = the one being edited, or null for a new one. ok(r) gets the result;
  // okNew(r) does if a new or opened rack takes its place. file: a rack file to
  // start from, as { data, name }. opts.playback: a new playback rack.
  function open(rack, ok, okNew = ok, file = null, opts = {}) {
    wire();
    const d = $('dlgRack');
    const r = keyed(tidy(rack || (opts.playback ? PB_START : { units: 12 })));
    // the last section picked is kept for the same kind of rack
    const group = (st && !!st.r.pb === !!r.pb && st.group) || 'All';
    st = { r, ok, okNew, editing: !!rack, bay: 0, sel: null, target: null, view: 'rack', side: 0, yaw: 0.55, pitch: 0.28, group, q: '', mods: false, right: 'add' };
    st.saved = current();
    $('rkbSearch').value = '';
    $('rkbU').innerHTML = `<option value="0">Fit the equipment</option>` + Array.from({ length: MAX_U }, (_, i) => `<option value="${i + 1}">${i + 1}U</option>`).join('');
    fields();
    fileMenu(false);
    d.dataset.view = 'rack'; // the rack first, then the catalogue
    tabs();
    d.showModal();
    drawRack();
    $('rkbRack').scrollTop = d.querySelector('.rkb-left').scrollTop = 0;
    drawCatalogue();
    if (file) load(file.data, file.name);
  }

  SP.rackBuilder = { open, build, layout, tidy, freeAt, isRackFile, saveRack };
})();
