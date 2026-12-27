// Card slots: choose what goes in a desk rack's slots or ports, on a live
// picture of its face. SP.cardDialog.open(ref, onChange) hands back the new
// ref after every change (see cardRack in io.js).
(function () {
  const SP = (window.SP = window.SP || {});
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let dlg = null, st = null;

  const baseOf = (ref) => SP.rackUnits.byId(String(ref).split('~')[0]);
  const slotName = (cfg, i) => (cfg.slotLabel ? cfg.slotLabel(i) : i + 1);
  // the SD-Rack's in/out cards also take the output slot opposite
  const pairOf = (cfg, i) => (cfg.taken && i < cfg.kinds.length / 2 ? i + cfg.kinds.length / 2 : null);
  const usesPair = (cfg, cards, i, code) => {
    const j = pairOf(cfg, i);
    if (j === null || (cfg.cardsList[code] || {}).dir !== 'io') return false;
    const trial = cards.slice();
    trial[i] = code;
    return cfg.taken(trial, j);
  };

  function rowFor(cfg, cards, i) {
    const what = cards[i] === '+' ? 'Second half of the Aviom card' : cfg.taken && cfg.taken(cards, i) ? `Used by the in/out card in slot ${slotName(cfg, i - cfg.kinds.length / 2)}` : '';
    const name = `${cfg.kinds[i] === 'port' ? 'Port' : 'Slot'} ${slotName(cfg, i)}`;
    if (what) return `<label class="cards-row is-used" data-row="${i}"><span>${name}</span><select data-slot="${i}" disabled><option>${esc(what)}</option></select></label>`;
    const opts = cfg.allow[cfg.kinds[i]].map((code) => {
      const C = cfg.cardsList[code];
      const off = C.wide && !cfg.roomFor(cards, i);
      const pair = usesPair(cfg, cards, i, code) ? ` (uses slot ${slotName(cfg, pairOf(cfg, i))} too)` : '';
      return `<option value="${code}"${code === cards[i] ? ' selected' : ''}${off ? ' disabled' : ''}>${esc(C.name + pair)}</option>`;
    }).join('');
    return `<label class="cards-row" data-row="${i}"><span>${name}</span><select data-slot="${i}">${opts}</select></label>`;
  }

  // one choice for a whole group of slots
  function fillFor(cfg, from, to) {
    if (to - from < 2) return '';
    const codes = cfg.allow[cfg.kinds[from]].filter((c) => c !== 'av');
    return `<label class="cards-row cards-fill"><span>All of these</span><select data-fill="${from},${to}"><option value="">Set every slot to…</option>${codes.map((c) => `<option value="${c}">${esc(cfg.cardsList[c].name)}</option>`).join('')}</select></label>`;
  }

  function draw() {
    const base = baseOf(st.ref), cfg = base.config;
    const { cards, opts } = cfg.parse(st.ref);
    const u = SP.rackUnits.byId(st.ref);
    dlg.querySelector('h2').textContent = cfg.title === base.id ? base.name : cfg.title;
    const k = cfg.fixedName ? null : cfg.count(cards, opts);
    dlg.querySelector('.cards-sum').textContent = `${k ? `${k.ins} in, ${k.outs} out · ` : ''}${u.cards || base.cards || ''}`;
    // the face, with a tap spot on every slot
    const f = SP.rackFace(st.ref, 48);
    const view = dlg.querySelector('.cards-face');
    const H = base.u * 110.5;
    const spots = cfg.rects ? cards.map((c, i) => {
      if (c === '+') return '';
      const [x, y, w, h] = cfg.rects(i);
      const wide = c === 'av' && cards[i + 1] === '+' ? cfg.rects(i + 1) : null;
      const box = wide ? [Math.min(x, wide[0]), Math.min(y, wide[1]), Math.max(x + w, wide[0] + wide[2]), Math.max(y + h, wide[1] + wide[3])] : [x, y, x + w, y + h];
      return `<button type="button" class="cards-spot${st.hot === i ? ' on' : ''}" data-spot="${i}" style="left:${(box[0] / 12).toFixed(2)}%;top:${((box[1] / H) * 100).toFixed(2)}%;width:${((box[2] - box[0]) / 12).toFixed(2)}%;height:${(((box[3] - box[1]) / H) * 100).toFixed(2)}%" aria-label="Choose the card for ${cfg.kinds[i] === 'port' ? 'port' : 'slot'} ${slotName(cfg, i)}"><span>${slotName(cfg, i)}</span></button>`;
    }).join('') : '';
    view.innerHTML = `<div class="cards-pic">${spots}</div>`;
    const pic = view.firstChild;
    const cv = document.createElement('canvas');
    cv.width = f.canvas.width;
    cv.height = f.canvas.height;
    cv.getContext('2d').drawImage(f.canvas, 0, 0);
    cv.setAttribute('aria-hidden', 'true');
    pic.prepend(cv);
    fit();
    // slots, then the rack's other settings
    const form = dlg.querySelector('.cards-form');
    const scroll = form.scrollTop;
    form.innerHTML = cfg.groups.map(([title, from, to]) => `<fieldset><legend>${esc(title)}</legend>${fillFor(cfg, from, to)}${cards.slice(from, to).map((c, j) => rowFor(cfg, cards, from + j)).join('')}</fieldset>`).join('') +
      (cfg.opts.length ? `<fieldset><legend>Options</legend>${cfg.opts.map((q) => `<label class="cards-row"><span>${esc(q.label)}</span><select data-opt="${q.key}">${q.choices.map(([v, t]) => `<option value="${esc(v)}"${opts[q.key] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`).join('')}</fieldset>` : '');
    form.scrollTop = scroll;
  }

  // the picture as large as its pane allows
  function fit() {
    const view = dlg.querySelector('.cards-face'), cv = view.querySelector('canvas');
    if (!cv || !dlg.open) return;
    const cs = getComputedStyle(view);
    const w = view.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = view.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const k = Math.max(0.05, Math.min(w / cv.width, h / cv.height));
    cv.style.width = `${cv.width * k}px`;
    cv.style.height = `${cv.height * k}px`;
  }

  function set(cards, opts, focus) {
    const cfg = baseOf(st.ref).config;
    st.ref = cfg.refOf(cards, opts);
    draw();
    st.change(st.ref);
    if (focus) { const el = dlg.querySelector(focus); if (el) el.focus({ preventScroll: true }); }
  }

  function wire() {
    dlg = document.createElement('dialog');
    dlg.className = 'dlg dlg-cards';
    dlg.setAttribute('aria-labelledby', 'cardsTitle');
    dlg.innerHTML = `<div class="cards-head"><div><h2 id="cardsTitle"></h2><p class="cards-sum" aria-live="polite"></p></div><button type="button" data-c="done" class="cards-x" aria-label="Close">✕</button></div>
      <div class="cards-body"><div class="cards-face"></div><div class="cards-form"></div></div>
      <div class="cards-foot"><button type="button" data-c="std">Standard cards</button><button type="button" data-c="done" class="primary">Done</button></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) { if (e.target === dlg) dlg.close(); return; }
      if (b.dataset.c === 'done') return dlg.close();
      if (b.dataset.c === 'std') { st.hot = null; return set(baseOf(st.ref).config.parse(baseOf(st.ref).id).cards, {}, '[data-c="std"]'); }
      if (b.dataset.spot !== undefined) {
        // tap a slot on the picture: go to its list
        st.hot = +b.dataset.spot;
        dlg.querySelectorAll('.cards-spot').forEach((x) => x.classList.toggle('on', x === b));
        const sel = dlg.querySelector(`select[data-slot="${st.hot}"]`);
        if (!sel) return;
        sel.closest('.cards-row').scrollIntoView({ block: 'nearest' });
        sel.focus({ preventScroll: true });
        if (sel.showPicker) { try { sel.showPicker(); } catch (err) { /* the browser wants a second tap */ } }
      }
    });
    window.addEventListener('resize', fit);
    dlg.addEventListener('change', (e) => {
      const t = e.target;
      const cfg = baseOf(st.ref).config;
      const { cards, opts } = cfg.parse(st.ref);
      if (t.dataset.slot !== undefined) {
        const i = +t.dataset.slot;
        st.hot = i;
        cards[i] = t.value;
        return set(cards, opts, `select[data-slot="${i}"]`);
      }
      if (t.dataset.fill !== undefined && t.value) {
        const [from, to] = t.dataset.fill.split(',').map(Number);
        st.hot = null;
        for (let i = from; i < to; i++) cards[i] = t.value;
        return set(cards, opts, `select[data-fill="${t.dataset.fill}"]`);
      }
      if (t.dataset.opt !== undefined) return set(cards, { ...opts, [t.dataset.opt]: t.value }, `select[data-opt="${t.dataset.opt}"]`);
    });
  }

  function open(ref, change) {
    if (!baseOf(ref) || !baseOf(ref).config) return;
    if (!dlg) wire();
    st = { ref, change, hot: null };
    dlg.showModal();
    draw();
    dlg.querySelector('.cards-form').scrollTop = 0;
  }

  SP.cardDialog = { open };
})();
