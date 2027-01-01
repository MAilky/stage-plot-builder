/*
 * Export: lays the plot out on a printed page (title block, plot, scale bar,
 * input list, monitor mixes, notes) and saves it as vector PDF, PNG or SVG.
 * Page geometry is in millimetres.
 */
(function () {
  const SP = window.SP;
  const app = SP.app;
  const { esc, f } = SP.artUtil;
  const $ = (id) => document.getElementById(id);

  const PAPER = {
    A5: [148, 210], A4: [210, 297], A3: [297, 420], A2: [420, 594], A1: [594, 841],
    Letter: [215.9, 279.4], Tabloid: [279.4, 431.8],
  };
  const FONT = 'Helvetica, Arial, sans-serif';
  const IN_PER_M = 39.3701;

  function txt(x, y, s, size, o = {}) {
    return `<text x="${f(x)}" y="${f(y)}" font-family="${FONT}" font-size="${f(size)}"${o.bold ? ' font-weight="bold"' : ''} text-anchor="${o.anchor || 'start'}" fill="${o.fill || '#111'}">${esc(s)}</text>`;
  }
  const hline = (x1, x2, y, w, c = '#111') => `<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y)}" stroke="${c}" stroke-width="${f(w)}"/>`;
  function clip(s, maxW, size) {
    s = String(s || '');
    const max = Math.max(1, Math.floor(maxW / (size * 0.54)));
    return s.length > max ? s.slice(0, Math.max(1, max - 1)) + '…' : s;
  }
  function wrap(s, maxW, size) {
    const max = Math.max(4, Math.floor(maxW / (size * 0.5)));
    const out = [];
    String(s || '').split('\n').forEach((para) => {
      let line = '';
      para.split(/\s+/).forEach((w) => {
        if ((line + ' ' + w).trim().length > max) {
          if (line) out.push(line);
          line = w;
        } else line = (line + ' ' + w).trim();
      });
      out.push(line);
    });
    return out;
  }

  // Title block across the top of the page.
  function header(W, H, m, hh, state) {
    const info = state.info;
    let s = '';
    let x = m;
    if (info.logo) {
      s += `<image href="${info.logo}" x="${f(m)}" y="${f(m)}" width="${f(hh * 1.6)}" height="${f(hh * 0.9)}" preserveAspectRatio="xMinYMid meet"/>`;
      x += hh * 1.75;
    }
    const band = info.band || state.title || 'Stage Plot';
    s += txt(x, m + hh * 0.42, band, hh * 0.4, { bold: true });
    const sub = [info.band ? state.title : '', info.venue, info.date ? new Date(info.date + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : ''].filter(Boolean).join('  ·  ');
    s += txt(x, m + hh * 0.78, sub || 'Stage Plot', hh * 0.2, { fill: '#444' });
    const right = [info.contact, info.phone, info.email].filter(Boolean);
    right.forEach((r, i) => (s += txt(W - m, m + hh * 0.3 + i * hh * 0.24, r, hh * 0.18, { anchor: 'end', fill: '#333' })));
    s += hline(m, W - m, m + hh, 0.5);
    return s;
  }

  // Input list, monitor mixes and notes in a column.
  function listsBlock(x, y, w, h, state, base) {
    const ch = state.channels, mx = state.mixes;
    const notes = state.info.notes;
    let fs = base;
    const linesNeeded = (size) =>
      (ch.length ? ch.length + 3 : 0) + (mx.length ? mx.length + 3 : 0) + (notes ? wrap(notes, w, size).length + 2.5 : 0);
    while (fs > 1.4 && linesNeeded(fs) * fs * 1.55 > h) fs *= 0.92;
    const lh = fs * 1.55;
    let s = '';
    let cy = y;
    const head = (t) => {
      s += txt(x, cy + fs, t, fs * 1.1, { bold: true });
      cy += lh * 1.3;
    };
    if (ch.length) {
      head('CHANNEL LIST');
      const cols = [[0.08, 'Ch'], [0.42, 'Source'], [0.27, 'Mic / DI'], [0.23, 'Stand']];
      let cx = x;
      cols.forEach(([k, n]) => {
        s += txt(cx, cy + fs * 0.9, n, fs * 0.9, { bold: true, fill: '#555' });
        cx += w * k;
      });
      cy += lh;
      s += hline(x, x + w, cy - lh * 0.3, 0.3);
      ch.forEach((c, i) => {
        if (i % 2 === 1) s += `<rect x="${f(x)}" y="${f(cy - lh * 0.28)}" width="${f(w)}" height="${f(lh)}" fill="#f1f1f1"/>`;
        const it = c.itemId && app.getItem(c.itemId);
        let src = c.name;
        if (it && it.label && !c.name.toLowerCase().includes(it.label.toLowerCase()) && it.label !== app.getDef(it.ref).name) src += ` (${it.label})`;
        const vals = [String(i + 1), src, c.mic, c.stand];
        let cx2 = x;
        cols.forEach(([k], j) => {
          s += txt(cx2, cy + fs * 0.8, clip(vals[j], w * k - fs * 0.4, fs), fs, { bold: j === 0 });
          cx2 += w * k;
        });
        cy += lh;
      });
      cy += lh * 0.8;
    }
    if (mx.length) {
      head('MONITOR MIXES');
      mx.forEach((m, i) => {
        s += txt(x, cy + fs * 0.8, 'M' + (i + 1), fs, { bold: true });
        s += txt(x + w * 0.1, cy + fs * 0.8, clip(m.name, w * 0.4, fs), fs);
        s += txt(x + w * 0.52, cy + fs * 0.8, clip(m.notes, w * 0.48, fs), fs, { fill: '#444' });
        cy += lh;
      });
      cy += lh * 0.8;
    }
    if (notes) {
      head('NOTES');
      wrap(notes, w, fs).forEach((l) => {
        s += txt(x, cy + fs * 0.8, l, fs, { fill: '#222' });
        cy += lh;
      });
    }
    return s;
  }

  function niceBar(k, metric) {
    // a bar in whole feet (or whole metres) that is 25–70 mm long
    const unit = metric ? IN_PER_M : 12;
    const opts = [1, 2, 5, 10, 20, 25, 50, 100];
    for (const L of opts) if (L * unit * k >= 25) return L;
    return 100;
  }

  /*
   * Build the page(s). Returns { W, H, pages: [svgString] }.
   */
  // Plot only: just the drawing, as large as the page allows (or cropped tight
  // to the drawing when there is no page), centred, with no title block or lists.
  // the grid squares follow the export's units; "whole plot" covers the box
  const gridOpts = (o, box) => ({ grid: o.grid, gridStep: app.gridSize(o.units), gridUnit: o.units === 'm' ? IN_PER_M : 12, gridAll: o.gridAll ? box : null });

  function buildPlotOnly(o) {
    const b = app.worldBounds(o.paper === 'fit' ? 6 : 12);
    const bw = b.x2 - b.x1, bh = b.y2 - b.y1;
    let W, H, k;
    if (o.paper === 'fit') {
      // no page: cropped to the drawing at 1 ft = 12.5 mm (1:24), so a 300 dpi
      // PNG of a 32 ft stage is about 5,000 px wide
      k = 12.5 / 12;
      W = bw * k;
      H = bh * k;
    } else {
      [W, H] = PAPER[o.paper];
      if (o.orient === 'auto' ? bw > bh : o.orient === 'landscape') [W, H] = [Math.max(W, H), Math.min(W, H)];
      else [W, H] = [Math.min(W, H), Math.max(W, H)];
      const m = Math.min(W, H) * 0.02;
      k = Math.min((W - 2 * m) / bw, (H - 2 * m) / bh);
    }
    const ox = (W - bw * k) / 2, oy = (H - bh * k) / 2;
    const scene = app.sceneMarkup({ hair: Math.max(0.12, Math.min(W, H) * 0.0006) / k, ...gridOpts(o, b), interactive: false, idp: 'x', hide: o.hide, simple: o.simple });
    const page = `<rect x="0" y="0" width="${f(W)}" height="${f(H)}" fill="#fff"/><g transform="translate(${f(ox)} ${f(oy)}) scale(${k.toFixed(6)}) translate(${f(-b.x1)} ${f(-b.y1)})">${scene}</g>`;
    return { W, H, pages: [page], ratio: Math.round(25.4 / k) };
  }

  // every measurement on the page is in o.units
  const buildPages = (o) => app.withUnits(o.units, () => layPages(o));
  function layPages(o) {
    if (o.layout === 'plot') return buildPlotOnly(o);
    const state = app.state;
    if (o.paper === 'fit') o = { ...o, paper: 'A3' };
    let [W, H] = PAPER[o.paper];
    if (o.orient === 'landscape' || o.orient === 'auto') [W, H] = [H, W];
    const short = Math.min(W, H);
    const m = Math.max(7, short * 0.035);
    const hh = o.header ? short * 0.075 : 0;
    const fh = o.scaleBar ? short * 0.03 : 0;
    const gap = short * 0.025;
    const base = short * 0.0115;
    const hasLists = state.channels.length || state.mixes.length || state.info.notes;
    const listMode = hasLists && o.incLists ? o.lists : 'none';

    const top = o.header ? m + hh + gap : m;
    let plotBox = { x: m, y: top, w: W - 2 * m, h: H - top - m - (o.scaleBar ? fh + gap * 0.5 : 0) };
    let sideBox = null;
    if (listMode === 'side' || (listMode === 'page' && o.format !== 'pdf')) {
      if (W >= H) {
        const sw = W * 0.29;
        sideBox = { x: W - m - sw, y: plotBox.y, w: sw, h: plotBox.h };
        plotBox.w -= sw + gap;
      } else {
        const sh = plotBox.h * 0.36;
        sideBox = { x: m, y: plotBox.y + plotBox.h - sh, w: plotBox.w, h: sh };
        plotBox.h -= sh + gap;
      }
    }

    const b = app.worldBounds(18);
    const bw = b.x2 - b.x1, bh = b.y2 - b.y1;
    const k = Math.min(plotBox.w / bw, plotBox.h / bh); // mm per real inch
    const ox = plotBox.x + (plotBox.w - bw * k) / 2;
    const oy = plotBox.y + (plotBox.h - bh * k) / 2;
    const scene = app.sceneMarkup({ hair: 0.12 / k, ...gridOpts(o, b), interactive: false, idp: 'x', hide: o.hide, simple: o.simple });

    let page = `<rect x="0" y="0" width="${f(W)}" height="${f(H)}" fill="#fff"/>`;
    if (o.header) page += header(W, H, m, hh, state);
    page += `<g transform="translate(${f(ox)} ${f(oy)}) scale(${k.toFixed(6)}) translate(${f(-b.x1)} ${f(-b.y1)})">${scene}</g>`;
    if (sideBox) {
      if (W >= H) page += `<line x1="${f(sideBox.x - gap / 2)}" y1="${f(sideBox.y)}" x2="${f(sideBox.x - gap / 2)}" y2="${f(sideBox.y + sideBox.h)}" stroke="#bbb" stroke-width="0.3"/>`;
      else page += hline(sideBox.x, sideBox.x + sideBox.w, sideBox.y - gap / 2, 0.3, '#bbb');
      page += listsBlock(sideBox.x, sideBox.y, sideBox.w, sideBox.h, state, base);
    }

    // footer: scale bar and scale
    const fy = H - m - fh * 0.2;
    const ratio = Math.round(25.4 / k);
    let foot = '';
    let fx = m;
    if (o.scaleBar) {
      const metric = o.units === 'm';
      const L = niceBar(k, metric);
      const len = L * (metric ? IN_PER_M : 12) * k;
      const segs = L >= 5 && L % 5 === 0 ? 5 : L;
      const segLen = len / Math.min(segs, 10);
      for (let i = 0; i < Math.min(segs, 10); i++) {
        foot += `<rect x="${f(fx + i * segLen)}" y="${f(fy - fh * 0.5)}" width="${f(segLen)}" height="${f(fh * 0.22)}" fill="${i % 2 ? '#fff' : '#111'}" stroke="#111" stroke-width="0.2"/>`;
      }
      foot += txt(fx, fy - fh * 0.62, '0', fh * 0.32, { anchor: 'middle' });
      foot += txt(fx + len, fy - fh * 0.62, L + (metric ? ' m' : ' ft'), fh * 0.32, { anchor: 'middle' });
      fx += len + fh;
    }
    if (o.scaleBar) foot += txt(fx, fy - fh * 0.18, `Scale 1:${ratio} on ${o.paper}  ·  Stage ${app.fmtLen(state.stage.w)} wide × ${app.fmtLen(state.stage.d)} deep${o.grid ? `  ·  grid squares ${app.gridLabel(o.units)}` : ''}`, fh * 0.36, { fill: '#444' });
    if (o.scaleBar) foot += txt(W - m, fy - fh * 0.18, 'Not for structural use. Confirm sizes with the venue.', fh * 0.3, { anchor: 'end', fill: '#888' });
    page += foot;

    const pages = [page];
    if (listMode === 'page' && o.format === 'pdf') {
      let p2 = `<rect x="0" y="0" width="${f(W)}" height="${f(H)}" fill="#fff"/>` + (o.header ? header(W, H, m, hh, state) : '');
      const colW = W >= H ? (W - 2 * m - gap) / 2 : W - 2 * m;
      p2 += listsBlock(m, top, colW, H - top - m, state, base * 1.1);
      pages.push(p2);
    }
    return { W, H, pages, ratio };
  }

  const wrapSvg = (W, H, inner, px) =>
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${px ? Math.round(px.w) : f(W) + 'mm'}" height="${px ? Math.round(px.h) : f(H) + 'mm'}" viewBox="0 0 ${f(W)} ${f(H)}">${inner}</svg>`;

  /* --------------------------------------------------------------- dialog */

  // What to include: the first three make a full sheet; with all three off
  // the plot fills the page on its own (or a tight crop with no page).
  const incs = () => [...document.querySelectorAll('#dlgExport [data-inc]')];
  const inc = (k) => { const el = document.querySelector(`#dlgExport [data-inc="${k}"]`); return !el || el.checked; };
  const layout = () => (inc('header') || inc('lists') || inc('scale') ? 'sheet' : 'plot');
  function setLayout() {
    const plot = layout() === 'plot';
    $('exListsWrap').style.display = inc('lists') ? '' : 'none';
    const fitOpt = $('exPaper').querySelector('[data-plot-only]');
    fitOpt.hidden = !plot;
    fitOpt.disabled = !plot;
    if (!plot && $('exPaper').value === 'fit') $('exPaper').value = 'A3';
    let auto = $('exOrient').querySelector('[value="auto"]');
    if (!auto) {
      auto = new Option('Match the plot', 'auto');
      $('exOrient').add(auto, 0);
    }
    auto.hidden = !plot;
    auto.disabled = !plot;
    if (!plot && $('exOrient').value === 'auto') $('exOrient').value = 'landscape';
    if (plot && $('exOrient').value === 'landscape') $('exOrient').value = 'auto';
  }
  $('dlgExport').addEventListener('change', (e) => {
    if (!e.target.matches('[data-inc]')) return;
    setLayout();
    preview();
  });
  $('dlgExport').addEventListener('click', (e) => {
    if (e.target.closest('[data-inc-all]')) incs().forEach((el) => (el.checked = true));
    else if (e.target.closest('[data-inc-plot]')) incs().forEach((el) => (el.checked = !['header', 'lists', 'scale'].includes(el.dataset.inc)));
    else return;
    setLayout();
    preview();
  });

  // realistic pictures, or simplified line drawings
  const looks = () => [...document.querySelectorAll('#dlgExport [data-look]')];
  const lookNow = () => (looks().find((b) => b.classList.contains('on')) || {}).dataset?.look || 'real';
  const setLook = (v) => looks().forEach((b) => { b.classList.toggle('on', b.dataset.look === v); b.setAttribute('aria-pressed', b.dataset.look === v); });
  $('dlgExport').addEventListener('click', (e) => {
    const b = e.target.closest('[data-look]');
    if (!b) return;
    setLook(b.dataset.look);
    preview();
  });

  // metric or imperial (the stage's own until you pick), and what the grid covers
  let unitPick = '', areaPick = 'stage';
  const unitsNow = () => SP.units.lock || unitPick || app.state.settings.units;
  const press = (attr, v) => document.querySelectorAll(`#dlgExport [${attr}]`).forEach((b) => {
    const on = b.getAttribute(attr) === v;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });
  // page sizes are written in the units on show too
  const PAGES = { A4: [210, 297], A3: [297, 420], A2: [420, 594], A1: [594, 841], A5: [148, 210], Letter: [215.9, 279.4], Tabloid: [279.4, 431.8] };
  function pageNames() {
    const lock = SP.units.lock;
    document.querySelectorAll('#exPaper option, #exPackPaper option').forEach((o) => {
      const size = PAGES[o.value];
      if (!size) return;
      if (!o.dataset.name) o.dataset.name = o.textContent;
      const sides = !lock ? null : lock === 'ft' ? `${size.map((v) => Math.round((v / 25.4) * 10) / 10).join(' × ')} in` : `${size.map(Math.round).join(' × ')} mm`;
      o.textContent = sides ? o.dataset.name.replace(/\(.*\)/, `(${sides})`) : o.dataset.name;
    });
  }
  function showChoices() {
    pageNames();
    const locked = !!SP.units.lock;
    const group = document.querySelector('#dlgExport [data-exunits]').parentElement;
    group.classList.toggle('locked', locked);
    group.title = locked ? `Locked to ${SP.units.lock === 'm' ? 'metric' : 'imperial'} for the whole app` : '';
    press('data-exunits', unitsNow());
    press('data-exarea', areaPick);
    $('exGrid').closest('label').title = `Squares to measure by: ${app.gridLabel(unitsNow())}`;
    $('exGridWrap').hidden = !$('exGrid').checked;
  }
  $('dlgExport').addEventListener('click', (e) => {
    const u = e.target.closest('[data-exunits]'), a = e.target.closest('[data-exarea]');
    if (!u && !a) return;
    if (u && SP.units.lock) return say(`Units are locked to ${SP.units.lock === 'm' ? 'metric' : 'imperial'}. Change the lock in the top bar or the File menu.`);
    if (u) unitPick = u.dataset.exunits;
    else areaPick = a.dataset.exarea;
    showChoices();
    preview();
  });

  function opts() {
    return {
      layout: layout(),
      format: $('exFormat').value,
      paper: $('exPaper').value,
      orient: $('exOrient').value,
      lists: $('exLists').value,
      dpi: +$('exDpi').value,
      grid: $('exGrid').checked,
      gridAll: areaPick === 'all',
      units: unitsNow(),
      simple: lookNow() === 'simple',
      header: inc('header'),
      incLists: inc('lists'),
      scaleBar: inc('scale'),
      hide: Object.fromEntries(incs().filter((el) => !el.checked).map((el) => [el.dataset.inc, true])),
    };
  }

  // fit a w x h picture into the room the preview has
  function fit(el, view, W, H) {
    const maxW = Math.max(160, view.clientWidth - 34), maxH = Math.max(160, view.clientHeight - 34);
    const k = Math.min(maxW / W, maxH / H);
    el.style.width = W * k + 'px';
    el.style.height = H * k + 'px';
    return k;
  }

  function preview() {
    showChoices();
    const o = opts();
    $('exGo').textContent = goLabel();
    $('exDpiWrap').style.display = o.format === 'png' ? '' : 'none';
    $('exOrientWrap').style.display = o.layout === 'plot' && o.paper === 'fit' ? 'none' : '';
    if (o.simple && app.needsGreys()) app.makeGreys().then(() => $('dlgExport').open && preview());
    const { W, H, pages } = buildPages(o);
    // a drummer's stool comes from the performers' data: draw again once it's in
    if (o.simple && !SP.models.photosReady()) SP.models.idle().then(() => $('dlgExport').open && pane === 'plot' && preview());
    const el = $('exPreview');
    const k = fit(el, $('exView'), W, H);
    el.innerHTML = wrapSvg(W, H, pages[0], { w: W * k, h: H * k });
  }

  ['exFormat', 'exPaper', 'exOrient', 'exLists', 'exDpi', 'exGrid'].forEach((id) => $(id).addEventListener('change', preview));
  const goLabel = () => 'Download ' + $('exFormat').value.toUpperCase();

  // the PDF libraries are big, so they load when an export first needs them
  SP.loadPdf = () => SP.models.loadScript('vendor/jspdf.umd.min.js').then(() => SP.models.loadScript('vendor/svg2pdf.umd.min.js'));

  /* ---------------------------------------- what to export: the three tabs */

  let pane = 'plot';
  const all = (q) => [...document.querySelectorAll('#dlgExport ' + q)];
  const one = (q) => document.querySelector('#dlgExport ' + q);
  const say = (msg) => ($('exNote').textContent = msg || '');
  const plural = (n, word, words = word + 's') => `${n} ${n === 1 ? word : words}`;

  function showPane(p) {
    pane = p;
    say('');
    all('[data-ex]').forEach((b) => { b.classList.toggle('on', b.dataset.ex === p); b.setAttribute('aria-selected', b.dataset.ex === p); });
    all('[data-pane]').forEach((el) => (el.hidden = el.dataset.pane !== p));
    all('[data-foot]').forEach((el) => (el.hidden = el.dataset.foot !== p));
    if (p === 'list') listPane();
    else if (p === 'racks') racksPane();
    else if (p === 'pack') SP.showPack.pane();
    else preview();
  }

  // options from last time
  function restore() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem('spb.export') || 'null');
    } catch (e) {}
    if (saved) Object.entries(saved).forEach(([k, v]) => {
      const el = $(k);
      if (el && k !== 'exLayout') el.type === 'checkbox' ? (el.checked = v) : (el.value = v);
    });
    if (saved && saved.inc) incs().forEach((el) => { if (el.dataset.inc in saved.inc) el.checked = saved.inc[el.dataset.inc]; });
    setLook(saved && saved.look === 'simple' ? 'simple' : 'real');
    unitPick = saved && (saved.units === 'm' || saved.units === 'ft') ? saved.units : '';
    areaPick = saved && saved.area === 'all' ? 'all' : 'stage';
    setLayout();
    if (!$('exOrient').value) $('exOrient').value = 'landscape';
    if (!$('exPaper').value) $('exPaper').value = 'A3';
  }
  function remember() {
    const keep = {};
    ['exFormat', 'exPaper', 'exOrient', 'exLists', 'exDpi', 'exPackPaper'].forEach((k) => (keep[k] = $(k).value));
    ['exGrid', 'exChanSheet', 'exBoxSheet'].forEach((k) => (keep[k] = $(k).checked));
    keep.inc = Object.fromEntries(incs().map((el) => [el.dataset.inc, el.checked]));
    keep.look = lookNow();
    keep.units = unitPick;
    keep.area = areaPick;
    try {
      localStorage.setItem('spb.export', JSON.stringify(keep));
    } catch (e) {}
  }

  // p: 'plot', 'list', 'racks' or 'pack'
  function open(p = 'plot') {
    restore();
    SP.showPack.fresh(); // the plot may have changed since last time
    if (!$('dlgExport').open) $('dlgExport').showModal();
    showPane(p);
    SP.loadPdf().catch(() => {});
    // pictures still on their way: draw the preview again once they're in
    if (!SP.models.photosReady()) SP.models.idle().then(() => $('dlgExport').open && pane === 'plot' && preview());
  }
  $('btnExport').onclick = () => open('plot');
  $('dlgExport').addEventListener('click', (e) => {
    const t = e.target.closest('[data-ex]');
    if (t) showPane(t.dataset.ex);
  });
  window.addEventListener('resize', () => {
    if (!$('dlgExport').open) return;
    if (pane === 'plot') preview();
    else if (pane === 'racks') rackPreview();
  });

  /* ------------------------------------------ the channel and patch list */

  function listPane() {
    const d = app.patchData();
    const rows = d.rows, n = rows.length;
    $('exListSum').textContent = n ? plural(n, 'channel') + (d.boxes.length ? ' on ' + plural(d.boxes.length, 'Stage Box', 'Stage Boxes') : ', no Stage Boxes yet')
      : 'The Channel List is empty. Add mics, drums or DIs to the plot, or upload a list on the Channel List tab.';
    $('exBoxSheet').disabled = !(d.boxes.length || d.homeruns.length);
    listPreview(d);
  }
  // a box colour with writing that reads on it
  const paint = (c) => {
    if (!c) return '';
    const [r, g, b] = [1, 3, 5].map((k) => parseInt(String(c).slice(k, k + 2), 16));
    return ` style="background:${esc(c)};color:${r * 0.299 + g * 0.587 + b * 0.114 < 120 ? '#fff' : '#111'}"`;
  };
  function listPreview(d = app.patchData()) {
    const listOn = $('exChanSheet').checked, boxesOn = $('exBoxSheet').checked && !$('exBoxSheet').disabled;
    let html = '';
    if (d.rows.length && listOn) {
      html += `<div class="ex-sheet"><h4>${esc([d.artist, d.title || 'Channel List'].filter(Boolean).join(' · '))}</h4><table><thead><tr><th>Ch</th><th>Patch</th><th>Source</th><th>Mic / DI</th><th>Stand</th></tr></thead><tbody>${
        d.rows.map((r) => `<tr><td class="n">${r.n}</td><td class="p"${paint(r.colour)}>${esc(r.patch || '')}</td><td>${esc(r.source)}</td><td>${esc(r.mic)}</td><td>${esc(r.stand)}</td></tr>`).join('')
      }</tbody></table></div>`;
    }
    if (d.rows.length && boxesOn) {
      const tables = d.boxes.map((b) => {
        const on = d.rows.filter((r) => r.box === b.id);
        const ways = Math.max(b.ways, ...on.map((r) => r.socket || 0));
        const lines = Array.from({ length: ways }, (_, i) => `<tr><td class="p">${esc(b.name)}-${i + 1}</td><td>${esc(on.filter((r) => r.socket === i + 1).map((r) => r.source).join(' / '))}</td></tr>`);
        return `<table><thead><tr><th colspan="2"${paint(b.colour)}>${esc(b.name)}</th></tr></thead><tbody>${lines.join('')}</tbody></table>`;
      });
      if (d.homeruns.length) tables.push(`<table><thead><tr><th colspan="2">Home Runs</th></tr></thead><tbody>${d.homeruns.map((h) => `<tr><td class="p">${esc(h.label)}</td><td>${esc(h.source)}</td></tr>`).join('')}</tbody></table>`);
      html += `<div class="ex-sheet"><h4>Stage Box Patch</h4><div class="ex-boxes">${tables.map((t) => `<div>${t}</div>`).join('')}</div></div>`;
    }
    $('exListPreview').innerHTML = html;
    listButtons();
  }
  function listButtons() {
    const any = app.state.channels.length > 0;
    const sheet = $('exChanSheet').checked || ($('exBoxSheet').checked && !$('exBoxSheet').disabled);
    one('[data-exdl="xlsx"]').disabled = one('[data-exdl="pdf"]').disabled = !any || !sheet;
    one('[data-exdl="csv"]').disabled = one('[data-exdl="lines"]').disabled = !any;
    const p = app.cablePlan();
    one('[data-exdl="cables"]').disabled = !(p.boxes.length || p.hand.length || p.sends.length);
  }
  ['exChanSheet', 'exBoxSheet'].forEach((id) => $(id).addEventListener('change', () => { remember(); listPreview(); }));

  /* --------------------------------------------------------------- racks */

  const pickedRacks = () => all('[data-rackpick]').filter((i) => i.checked).map((i) => i.dataset.rackpick);
  function racksPane() {
    const list = SP.rackDrawings.list();
    $('exRackList').innerHTML = list.length
      ? list.map((r) => `<div class="ex-rack"><label class="ex-inc"><input type="checkbox" data-rackpick="${esc(r.id)}" checked /><span><b>${esc(r.name)}</b><small>${r.cap}U${r.bays === 2 ? ' double wide' : ''} · ${plural(r.count, 'item')} · about ${SP.kg(r.weight)} (${SP.lb(r.weight)})</small></span></label>${r.file ? `<button type="button" data-rackfile="${esc(r.id)}" title="Save this rack as a file the Rack Builder can open again">Rack File</button>` : ''}</div>`).join('')
      : '<p class="muted" style="font-size:12.5px;margin:0">No racks on the plot yet. Build one in the Rack Builder and add it to the plot, then export it here.</p>';
    rackButtons();
    rackPreview();
  }
  function rackButtons() {
    const none = !pickedRacks().length;
    one('[data-exdl="rack-pdf"]').disabled = one('[data-exdl="rack-xlsx"]').disabled = none;
  }
  // the first ticked rack's drawing page
  async function rackPreview() {
    const id = pickedRacks()[0], view = $('exRackPreview');
    if (!id) return void (view.innerHTML = '');
    await SP.models.idle();
    if (pane !== 'racks' || pickedRacks()[0] !== id) return;
    const page = SP.rackDrawings.preview(id);
    view.innerHTML = '<div class="ex-preview"></div>';
    const el = view.firstChild;
    fit(el, view, page.W, page.H);
    el.innerHTML = page.svg;
  }
  $('exRackList').addEventListener('change', (e) => {
    if (!e.target.matches('[data-rackpick]')) return;
    rackButtons();
    rackPreview();
  });

  /* ------------------------------------------------------------ downloads */

  // the channel list and rack downloads keep the window open, so more than
  // one can be saved in a visit
  const lists = {
    xlsx: () => app.downloadPatch('xlsx', sheetParts(), say),
    pdf: () => app.downloadPatch('pdf', sheetParts(), say),
    csv: () => (app.downloadCSV(), say('Channel List saved to your downloads')),
    cables: () => (app.downloadCableCSV(), say('Cable List saved to your downloads')),
    lines: () => (app.downloadLines(), say('Lines List saved to your downloads')),
    'rack-pdf': () => SP.rackDrawings.exportPDF(null, say, pickedRacks()),
    'rack-xlsx': () => SP.rackDrawings.exportList(pickedRacks(), say),
    pack: () => SP.showPack.download(say),
    showinfo: () => ($('dlgExport').close(), app.openShowInfo()),
  };
  const sheetParts = () => ({ list: $('exChanSheet').checked, boxes: $('exBoxSheet').checked });
  $('dlgExport').addEventListener('click', async (e) => {
    const file = e.target.closest('[data-rackfile]');
    if (file) {
      const it = app.getItem(file.dataset.rackfile);
      if (it && it.rack) { SP.rackBuilder.saveRack(it.rack); say('Rack file saved to your downloads'); }
      return;
    }
    const b = e.target.closest('[data-exdl]');
    if (!b || b.disabled) return;
    if (b.dataset.exdl === 'newrack') {
      $('dlgExport').close();
      app.openRackBuilder();
      return;
    }
    remember();
    b.disabled = true;
    try {
      await lists[b.dataset.exdl]();
    } catch (err) {
      console.error(err);
      say('Export failed: ' + err.message);
    } finally {
      b.disabled = false;
    }
  });

  $('exGo').onclick = async () => {
    const o = opts();
    remember();
    const btn = $('exGo');
    btn.disabled = true;
    btn.textContent = 'Working…';
    try {
      const name = app.fileBase('Stage Plot');
      if (o.simple) await app.makeGreys();
      await SP.models.idle();
      if (o.format === 'pdf') await exportPDF(o, name);
      else if (o.format === 'png') await exportPNG(o, name);
      else exportSVG(o, name);
      $('dlgExport').close();
      app.toast('Exported');
    } catch (err) {
      console.error(err);
      app.toast('Export failed: ' + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = goLabel();
    }
  };

  async function exportPDF(o, name) {
    await SP.loadPdf();
    const { jsPDF } = window.jspdf;
    const { W, H, pages } = buildPages(o);
    const doc = new jsPDF({ orientation: W > H ? 'landscape' : 'portrait', unit: 'mm', format: [W, H], compress: true });
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-99999px;top:0;width:10px;height:10px;overflow:hidden';
    document.body.appendChild(holder);
    try {
      for (let i = 0; i < pages.length; i++) {
        if (i) doc.addPage([W, H], W > H ? 'landscape' : 'portrait');
        // svg2pdf understands alignment-baseline rather than dominant-baseline
        const markup = wrapSvg(W, H, pages[i]).replace(/dominant-baseline=/g, 'alignment-baseline=');
        holder.innerHTML = markup;
        await window.svg2pdf.svg2pdf(holder.firstChild, doc, { x: 0, y: 0, width: W, height: H });
      }
    } finally {
      holder.remove();
    }
    doc.setProperties({ title: name, creator: 'Stage Plot Builder' });
    app.download(doc.output('blob'), name + '.pdf');
  }

  async function exportPNG(o, name) {
    const { W, H, pages } = buildPages({ ...o, lists: o.lists === 'page' ? 'side' : o.lists });
    const pw = Math.round((W / 25.4) * o.dpi), ph = Math.round((H / 25.4) * o.dpi);
    const markup = wrapSvg(W, H, pages[0], { w: pw, h: ph });
    const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
    try {
      const img = await new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => rej(new Error('could not draw the page'));
        im.src = url;
      });
      const c = document.createElement('canvas');
      c.width = pw;
      c.height = ph;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, pw, ph);
      ctx.drawImage(img, 0, 0, pw, ph);
      const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
      if (!blob) throw new Error('the image is too large for this browser; try a lower dpi');
      app.download(blob, name + '.png');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function exportSVG(o, name) {
    const { W, H, pages } = buildPages({ ...o, lists: o.lists === 'page' ? 'side' : o.lists });
    app.download(new Blob([wrapSvg(W, H, pages[0])], { type: 'image/svg+xml' }), name + '.svg');
  }

  // the page tools are shared with the Show Pack (js/showpack.js)
  SP.exporter = { buildPages, PAPER, open, txt, hline, clip, wrap, wrapSvg, niceBar, fit };
})();
