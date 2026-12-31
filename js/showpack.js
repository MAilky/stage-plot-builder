/*
 * Show Pack (Mike, 27 Dec 2026): one branded PDF with the plots, pictures of
 * the 3D view from four sides, the channel list and patch, the rack drawings and
 * the production information. Pages are drawn as SVG in millimetres, apart from
 * the channel list, which is the patch sheet itself (js/patchsheet.js).
 */
(function () {
  const SP = window.SP;
  const app = SP.app;
  const { esc, f } = SP.artUtil;
  const { txt, hline, clip, wrap, wrapSvg, niceBar } = SP.exporter;
  const $ = (id) => document.getElementById(id);

  const PAPER = { A4: [297, 210], A3: [420, 297], Letter: [279.4, 215.9], Tabloid: [431.8, 279.4] }; // landscape
  const CREDIT = 'Made with Stage Plot Builder by Mike Platt Audio LTD';
  // camera [turn, tilt] as the 3D view's buttons use; the first is for the cover
  const HERO = [0.42, 1.12];
  const VIEWS = [
    ['From the audience', 0, 1.1],
    ['From stage left', Math.PI / 2 - 0.3, 1.1],
    ['From stage right', -Math.PI / 2 + 0.3, 1.1],
    ['From the back', Math.PI - 0.2, 1.05],
  ];
  const plural = (n, word, words = word + 's') => `${n} ${n === 1 ? word : words}`;
  // Mike's SPB logo sits in the bottom right corner of every page (28 Dec)
  function mark(W, H) {
    const m = H * 0.055, h = H * 0.069, w = (h * SP.brandLogo.w) / SP.brandLogo.h;
    return { x: W - m - w, y: H - H * 0.019 - h, w, h, gap: m * 0.3 };
  }
  const logoImage = (b) => `<image href="${SP.brandLogo.url}" x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}"/>`;
  const niceDate = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const actName = () => app.state.info.band || app.state.title || 'Untitled show';
  const showName = () => (app.state.info.band ? app.state.title || '' : '');

  /* ------------------------------------------------------------- sections */

  function sections() {
    const st = app.state, p = app.cablePlan(), racks = SP.rackDrawings.list();
    const cabled = !!(p.boxes.length || p.hand.length);
    return [
      { key: 'cover', name: 'Cover', note: 'Act, venue, times, contacts and contents', has: true },
      { key: 'plot', name: 'Stage Plot', note: 'The whole plot with names and sizes', has: true },
      { key: 'patch', name: 'Patch and Cable Plot', note: cabled ? 'Stage Boxes, cable runs and channel numbers' : 'No Stage Boxes on the plot yet', has: cabled },
      { key: 'views', name: '3D Views', note: 'Audience, stage left, stage right and the back', has: true },
      { key: 'lists', name: 'Channel & Patch List', note: st.channels.length ? 'Laid out like your patch sheet' : 'The Channel List is empty', has: st.channels.length > 0 },
      { key: 'racks', name: 'Rack Drawings', note: racks.length ? `${plural(racks.length, 'rack')}: drawings and equipment list` : 'No racks on the plot', has: racks.length > 0 },
      { key: 'info', name: 'Production Information', note: 'Show day, contacts, mixes, cables, equipment and notes', has: true },
    ];
  }
  const KEEP = 'spb.pack';
  const offList = () => {
    try {
      return JSON.parse(localStorage.getItem(KEEP) || '{}');
    } catch (e) {
      return {};
    }
  };
  const chosen = () => {
    const off = offList();
    return sections().filter((s) => s.has && !off[s.key]).map((s) => s.key);
  };

  /* ---------------------------------------------------------------- pages */

  // the branded head and foot every inner page shares
  function branded(W, H, title, no, of) {
    const info = app.state.info;
    const m = H * 0.055, hh = H * 0.08;
    let s = `<rect x="0" y="0" width="${f(W)}" height="${f(H)}" fill="#fff"/>`;
    let x = m;
    if (info.logo) {
      s += `<image href="${info.logo}" x="${f(m)}" y="${f(m)}" width="${f(hh * 1.9)}" height="${f(hh * 0.82)}" preserveAspectRatio="xMinYMid meet"/>`;
      x += hh * 2.1;
    }
    s += txt(x, m + hh * 0.38, clip(actName(), W * 0.52, hh * 0.34), hh * 0.34, { bold: true });
    s += txt(x, m + hh * 0.7, clip([showName(), niceDate(info.date), info.venue].filter(Boolean).join('  ·  '), W * 0.62, hh * 0.2), hh * 0.2, { fill: '#555' });
    s += txt(W - m, m + hh * 0.38, title, hh * 0.32, { bold: true, anchor: 'end' });
    s += txt(W - m, m + hh * 0.7, 'SHOW PACK', hh * 0.18, { anchor: 'end', fill: '#888' });
    s += hline(m, W - m, m + hh, 0.6);
    const b = mark(W, H);
    s += hline(m, b.x - b.gap, H - m * 0.95, 0.2, '#ccc');
    s += txt(m, H - m * 0.42, CREDIT, H * 0.0125, { fill: '#888' });
    s += txt(b.x - b.gap, H - m * 0.42, `Page ${no} of ${of}`, H * 0.0125, { anchor: 'end', fill: '#888' });
    s += logoImage(b);
    return { svg: s, m, top: m + hh + H * 0.02, bottom: H - m * 0.95 - H * 0.012, mark: b };
  }

  // the plan, as large as the page allows, with its scale bar
  function planBody(W, H, pg, { hide = {}, simple, idp, paper }) {
    const state = app.state, m = pg.m;
    const b = app.worldBounds(18);
    const bw = b.x2 - b.x1, bh = b.y2 - b.y1;
    const barH = H * 0.04;
    const room = { x: m, y: pg.top, w: W - 2 * m, h: pg.bottom - pg.top - barH };
    const k = Math.min(room.w / bw, room.h / bh); // mm per real inch
    const ox = room.x + (room.w - bw * k) / 2, oy = room.y + (room.h - bh * k) / 2;
    const scene = app.sceneMarkup({ hair: 0.12 / k, grid: false, interactive: false, idp, hide, simple });
    let s = `<g transform="translate(${f(ox)} ${f(oy)}) scale(${k.toFixed(6)}) translate(${f(-b.x1)} ${f(-b.y1)})">${scene}</g>`;
    const y = pg.bottom - barH * 0.2, fs = barH * 0.3;
    const metric = state.settings.units === 'm';
    const L = niceBar(k, metric), len = L * (metric ? 39.3701 : 12) * k, segs = Math.min(10, L >= 5 && L % 5 === 0 ? 5 : L);
    for (let i = 0; i < segs; i++) s += `<rect x="${f(m + (i * len) / segs)}" y="${f(y - barH * 0.28)}" width="${f(len / segs)}" height="${f(barH * 0.16)}" fill="${i % 2 ? '#fff' : '#111'}" stroke="#111" stroke-width="0.2"/>`;
    s += txt(m, y - barH * 0.38, '0', fs, { anchor: 'middle' });
    s += txt(m + len, y - barH * 0.38, L + (metric ? ' m' : ' ft'), fs, { anchor: 'middle' });
    s += txt(m + len + barH, y - barH * 0.12, `Scale 1:${Math.round(25.4 / k)} on ${paper}  ·  Stage ${app.fmtLen(state.stage.w)} wide × ${app.fmtLen(state.stage.d)} deep`, fs * 1.1, { fill: '#222' });
    s += txt(pg.mark.x - pg.mark.gap, y - barH * 0.12, 'Not for structural use. Confirm sizes with the venue.', fs, { anchor: 'end', fill: '#888' });
    return s;
  }

  function viewsBody(W, pg, pics) {
    const gap = pg.m * 0.6, cap = (pg.bottom - pg.top) * 0.045;
    const cw = (W - 2 * pg.m - gap) / 2, ch = (pg.bottom - pg.top - gap) / 2;
    const iw = Math.min(cw, (ch - cap) * 1.6), ih = iw / 1.6;
    return VIEWS.map(([name], i) => {
      const x = pg.m + (i % 2) * (cw + gap) + (cw - iw) / 2, y = pg.top + Math.floor(i / 2) * (ch + gap);
      return `<image href="${pics[i]}" x="${f(x)}" y="${f(y)}" width="${f(iw)}" height="${f(ih)}"/><rect x="${f(x)}" y="${f(y)}" width="${f(iw)}" height="${f(ih)}" fill="none" stroke="#222" stroke-width="0.3"/>` +
        txt(x, y + ih + cap * 0.8, name, cap * 0.65, { bold: true });
    }).join('');
  }

  function cover(W, H, hero, contents, of) {
    const state = app.state, info = state.info;
    const m = H * 0.06, band = H * 0.09;
    let s = `<rect x="0" y="0" width="${f(W)}" height="${f(H)}" fill="#fff"/><rect x="0" y="0" width="${f(W)}" height="${f(band)}" fill="#0f0f11"/>`;
    s += txt(m, band * 0.64, 'S H O W   P A C K', band * 0.34, { bold: true, fill: '#fff' });

    const lw = W * 0.33, bottom = H - m * 1.4;
    let y = band + H * 0.05;
    if (info.logo) {
      s += `<image href="${info.logo}" x="${f(m)}" y="${f(y)}" width="${f(lw)}" height="${f(H * 0.17)}" preserveAspectRatio="xMinYMid meet"/>`;
      y += H * 0.2;
    }
    let big = H * 0.07;
    let lines = wrap(actName(), lw, big * 1.15);
    while (lines.length > 2 && big > H * 0.035) {
      big *= 0.88;
      lines = wrap(actName(), lw, big * 1.15);
    }
    lines.slice(0, 3).forEach((l) => {
      y += big;
      s += txt(m, y, clip(l, lw * 1.1, big), big, { bold: true });
    });
    const sm = H * 0.022;
    const say = (t, o, gapBefore = 0) => {
      if (!t || y + gapBefore + sm * 1.5 > bottom) return;
      y += gapBefore + sm * 1.55;
      s += txt(m, y, clip(t, lw, o && o.size ? o.size : sm), (o && o.size) || sm, o);
    };
    say(showName(), { size: sm * 1.35, fill: '#333' }, sm * 0.4);
    wrap(info.venue || '', lw, sm * 1.1).filter(Boolean).slice(0, 2).forEach((l) => say(l, { bold: true }));
    say(niceDate(info.date), { fill: '#333' });
    say(info.soundcheck && `Soundcheck ${info.soundcheck}`, { fill: '#333' });
    // who to ring: name and number here, emails on the information page
    const who = [['Contact', [info.contact, info.phone]], ['Email', [info.email]], ...app.crew().map((c) => [c.short, [c.name, c.phone || c.email]])]
      .map(([k, v]) => [k, v.filter(Boolean).join('  ·  ')]).filter((r) => r[1]);
    if (who.length && y + sm * 4.4 <= bottom) {
      say('CONTACTS', { bold: true, fill: '#777', size: sm * 0.85 }, sm);
      // closer together when there are a lot of them
      const step = sm * Math.max(1.2, Math.min(1.5, (bottom - y) / (who.length * sm)));
      who.forEach(([k, v]) => {
        if (y + step > bottom) return;
        y += step;
        // smaller for a long name and number, before cutting it short
        const vw = lw * 0.76, size = Math.max(sm * 0.74, Math.min(sm * 0.95, vw / (v.length * 0.54)));
        s += txt(m, y, k, sm * 0.95, { fill: '#555' }) + txt(m + lw * 0.27, y, clip(v, vw, size), size, { bold: true });
      });
    }

    const rx = m + lw + W * 0.035, rw = W - m - rx;
    const top = band + H * 0.05;
    let hh = 0;
    if (hero) {
      hh = Math.min(rw / 1.6, H * 0.56);
      const hw = hh * 1.6;
      s += `<image href="${hero}" x="${f(rx + rw - hw)}" y="${f(top)}" width="${f(hw)}" height="${f(hh)}"/>`;
    }
    // what is inside, in two columns under the picture
    let cy = top + hh + H * 0.055;
    s += txt(rx, cy, 'IN THIS PACK', sm * 0.85, { bold: true, fill: '#777' });
    const half = Math.ceil(contents.length / 2), cw = rw / 2 - m * 0.4;
    contents.forEach(([name, page], i) => {
      const x = rx + (i >= half ? rw / 2 + m * 0.4 : 0), ly = cy + (1 + (i % half)) * sm * 1.7;
      s += txt(x, ly, name, sm, {}) + txt(x + cw, ly, String(page), sm, { anchor: 'end', bold: true }) + hline(x, x + cw, ly + sm * 0.45, 0.15, '#ccc');
    });
    const b = mark(W, H);
    s += txt(b.x - b.gap, H - m * 0.45, CREDIT, H * 0.0125, { anchor: 'end', fill: '#888' });
    s += txt(m, H - m * 0.45, `Page 1 of ${of}`, H * 0.0125, { fill: '#888' });
    return s + logoImage(b);
  }

  /* ------------------------------------------- the production information */

  // blocks of lines: [label, text] pairs, or plain text
  function infoBlocks() {
    const state = app.state, info = state.info, st = state.stage, len = app.fmtLen;
    const blocks = [];
    const add = (title, lines) => lines.length && blocks.push({ title, lines });
    const pairs = (rows) => rows.filter((r) => r[1]);
    add('Show', pairs([['Act', info.band], ['Show', state.title], ['Date', niceDate(info.date)], ['Venue', info.venue], ['Soundcheck', info.soundcheck]]));
    add('Contact', pairs([['Name', info.contact], ['Phone', info.phone], ['Email', info.email]]));
    app.crew().forEach((c) => add(c.role, pairs([['Name', c.name], ['Phone', c.phone], ['Email', c.email]])));
    const G = SP.stage.dims(st);
    const people = state.items.filter((i) => ['person'].includes(app.getDef(i.ref).art) || app.getDef(i.ref).model === 'person');
    add('Stage', pairs([
      ['Width', G.wUp === G.wDown ? len(st.w) : `${len(G.wDown)} front, ${len(G.wUp)} back`],
      ['Depth', len(st.d)],
      ['Height', G.hUp === G.hDown ? (G.hUp ? len(G.hUp) : 'Floor level') : `${len(G.hDown)} front, ${len(G.hUp)} back`],
      ['Performers', people.length ? String(people.length) : ''],
      ['Channels', state.channels.length ? String(state.channels.length) : ''],
      ['Mixes', state.mixes.length ? String(state.mixes.length) : ''],
    ]));
    add('Monitor Mixes', state.mixes.map((x, i) => ['M' + (i + 1), [x.name, x.notes].filter(Boolean).join(', ')]));
    const p = app.cablePlan();
    add('Stage Boxes', p.looms.map((r) => [r.box.name, `${r.box.ch}-way, ${r.used} used`]));
    const pull = Object.entries(p.pull).sort().map(([k, n]) => {
      const [kind, size] = k.split('|');
      return ['', `${n} × ${kind}, ${size} ${(state.settings.unitsBy || {}).engineer === 'ft' ? 'ft' : 'm'}`];
    });
    add('Cables to Pull', pull);
    const kit = new Map();
    state.items.forEach((i) => {
      const def = app.getDef(i.ref);
      if (def.art === 'person' || def.model === 'person' || i.ref === 'text' || i.ref === 'area') return;
      // a desk in monitor world is not on the FOH table, whatever its library name says
      const name = (def.name || i.label || i.ref).replace(' (on FOH table)', '');
      const k = (def.cat || '') + '|' + name;
      kit.set(k, (kit.get(k) || 0) + 1);
    });
    add('Equipment on Stage', [...kit].sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => ['', `${n} × ${k.split('|')[1]}`]));
    const racked = SP.rackDrawings.list();
    add('Racks', [
      ...racked.map((r) => ['', `${r.name}: ${r.cap}U, ${plural(r.count, 'unit')}, about ${SP.kg(r.weight)} (${SP.lb(r.weight)}) loaded`]),
      ...(racked.length > 1 ? [['', `All racks: about ${SP.kg(racked.reduce((a, r) => a + r.weight, 0))} (${SP.lb(racked.reduce((a, r) => a + r.weight, 0))}) loaded`]] : []),
    ]);
    if (info.notes) add('Notes for the Venue and Crew', info.notes.split('\n').map((t) => ['', t]));
    return blocks;
  }

  // flow the blocks down three columns, onto as many pages as they need
  function infoBodies(W, H, pg) {
    const cols = 3, gap = pg.m * 0.8;
    const cw = (W - 2 * pg.m - gap * (cols - 1)) / cols;
    const fs = H * 0.0138, lh = fs * 1.55, labelW = cw * 0.27;
    const pages = [''];
    let col = 0, y = pg.top;
    const next = () => {
      col++;
      y = pg.top;
      if (col >= cols) {
        col = 0;
        pages.push('');
      }
    };
    const put = (s) => (pages[pages.length - 1] += s);
    const x = () => pg.m + col * (cw + gap);
    const floor = () => (col === cols - 1 ? Math.min(pg.bottom, pg.mark.y - fs * 0.4) : pg.bottom);
    infoBlocks().forEach((b) => {
      const rows = [];
      b.lines.forEach(([label, text]) => {
        const narrow = label !== '' ? cw - labelW : cw;
        const parts = wrap(text, narrow, fs);
        parts.forEach((t, i) => rows.push([i ? '' : label, t, label !== '']));
      });
      const head = (more) => {
        put(txt(x(), y + fs * 1.1, b.title + (more ? ' (continued)' : ''), fs * 1.18, { bold: true }) + hline(x(), x() + cw, y + fs * 1.55, 0.3));
        y += fs * 2.2;
      };
      if (y + fs * 2.2 + Math.min(3, rows.length) * lh > floor()) next();
      head(false);
      rows.forEach(([label, text, indented]) => {
        if (y + lh > floor()) {
          next();
          head(true);
        }
        if (label) put(txt(x(), y + fs * 0.9, clip(label, labelW, fs), fs, { fill: '#555' }));
        put(txt(x() + (indented ? labelW : 0), y + fs * 0.9, text, fs, {}));
        y += lh;
      });
      y += lh * 0.9;
    });
    return pages;
  }

  /* -------------------------------------------------------------- the pack */

  let built = null; // { key, promise }
  let pictures = null; // the 3D pictures, taken once per visit

  function take3D() {
    if (!pictures) {
      pictures = SP.view3d.snapshots([HERO, ...VIEWS.map((v) => [v[1], v[2]])], 1600, 1000).catch((err) => {
        console.warn('no 3D pictures', err); // no WebGL here: the rest of the pack still comes out
        pictures = null;
        return null;
      });
    }
    return pictures;
  }

  // every page in order: { W, H, svg } in mm, { W, H, raw } for a whole SVG,
  // or { sheet: true, count } for the channel list pages
  async function make(paper, want) {
    const [W, H] = PAPER[paper];
    const has = (k) => want.includes(k);
    await SP.rackDrawings.readLabels(app.state.items);
    if (has('patch') && app.needsGreys()) await app.makeGreys();
    const pics = has('views') || has('cover') ? await take3D() : null;
    const sheetData = has('lists') ? { ...app.patchData(), parts: {} } : null;
    const sheetCount = sheetData ? await SP.patchSheet.pageCount(sheetData) : 0;
    // rack pages are A3 and are shrunk to the pack's paper: give them the logo's
    // place in their own measure
    const [RW, RH] = SP.rackDrawings.size, rk = Math.min(W / RW, H / RH), lg = mark(W, H);
    const racks = has('racks') ? SP.rackDrawings.pages(app.state, { x: (lg.x - (W - RW * rk) / 2) / rk, y: (lg.y - (H - RH * rk) / 2) / rk, w: lg.w / rk, h: lg.h / rk, gap: lg.gap / rk, url: SP.brandLogo.url }) : [];
    const probe = branded(W, H, '', 1, 1);
    const infoPages = has('info') ? infoBodies(W, H, probe) : [];

    // count first, so every page can say "of n"
    const plan = [];
    if (has('cover')) plan.push(['cover', 'Cover', 1]);
    if (has('plot')) plan.push(['plot', 'Stage Plot', 1]);
    if (has('patch')) plan.push(['patch', 'Patch and Cable Plot', 1]);
    if (has('views') && pics) plan.push(['views', '3D Views', 1]);
    if (sheetCount) plan.push(['lists', 'Channel & Patch List', sheetCount]);
    if (racks.length) plan.push(['racks', 'Rack Drawings', racks.length]);
    if (infoPages.length) plan.push(['info', 'Production Information', infoPages.length]);
    const of = plan.reduce((n, p) => n + p[2], 0);
    const contents = [];
    let at = 1;
    plan.forEach(([key, name, n]) => {
      if (key !== 'cover') contents.push([name, at]);
      at += n;
    });

    const pages = [];
    let no = 1;
    const inner = (title, body) => {
      const pg = branded(W, H, title, no++, of);
      pages.push({ W, H, title, svg: pg.svg + body(pg) });
    };
    for (const [key] of plan) {
      if (key === 'cover') {
        pages.push({ W, H, title: 'Cover', svg: cover(W, H, pics && pics[0], contents, of) });
        no++;
      } else if (key === 'plot') inner('Stage Plot', (pg) => planBody(W, H, pg, { idp: 'pk1', paper }));
      else if (key === 'patch') inner('Patch and Cable Plot', (pg) => planBody(W, H, pg, { idp: 'pk2', paper, simple: true, hide: { people: true, set: true } }));
      else if (key === 'views') inner('3D Views', (pg) => viewsBody(W, pg, pics.slice(1)));
      else if (key === 'lists') {
        pages.push({ sheet: true, title: 'Channel & Patch List', data: sheetData, count: sheetCount, no, of });
        no += sheetCount;
      } else if (key === 'racks') racks.forEach((raw, i) => pages.push({ W, H, raw, title: i % 2 ? 'Rack Equipment List' : 'Rack Drawings', no: no++, of }));
      else if (key === 'info') infoPages.forEach((body) => inner('Production Information', () => body));
    }
    return { W, H, pages, of };
  }

  function build() {
    const paper = $('exPackPaper').value, want = chosen();
    const key = paper + '|' + want.join(',');
    if (!built || built.key !== key) {
      const promise = make(paper, want);
      built = { key, promise };
      promise.catch(() => (built = null));
    }
    return built.promise;
  }

  /* -------------------------------------------------- the Export window tab */

  function list() {
    const off = offList();
    $('exPackList').innerHTML = sections()
      .map((s) => `<label class="ex-inc"><input type="checkbox" data-pk="${s.key}"${s.has && !off[s.key] ? ' checked' : ''}${s.has ? '' : ' disabled'} /><span><b>${esc(s.name)}</b><small>${esc(s.note)}</small></span></label>`)
      .join('');
    const info = app.state.info;
    const missing = [['act name', info.band], ['venue', info.venue], ['contact', info.contact || app.crew().length]].filter((x) => !x[1]).map((x) => x[0]);
    $('exPackInfo').textContent = missing.length ? `No ${missing.join(', ').replace(/, ([^,]*)$/, ' or $1')} yet. Add them in Show Info for the cover.` : 'Cover details and times come from Show Info.';
  }

  const SHEET_W = 210, SHEET_H = 297; // the patch sheet is A4 upright
  async function show() {
    const view = $('exPackPreview');
    if (!chosen().length) {
      view.innerHTML = '<p class="muted ex-wait">Tick at least one part.</p>';
      return;
    }
    view.innerHTML = '<p class="muted ex-wait">Drawing the pages…</p>';
    const mine = build();
    let pack;
    try {
      pack = await mine;
    } catch (err) {
      console.error(err);
      view.innerHTML = `<p class="muted ex-wait">Could not draw the pack: ${esc(err.message)}</p>`;
      return;
    }
    if (mine !== (built && built.promise)) return; // the choices changed meanwhile
    view.innerHTML = '<div class="ex-pages">' + pack.pages
      .map((p) => {
        if (p.sheet) return `<figure><div class="ex-page ex-sheetpage" style="aspect-ratio:${SHEET_W}/${SHEET_H}"><b>Channel &amp; Patch List</b><span>${plural(p.count, 'page')}, laid out like your patch sheet</span></div><figcaption>${p.no}${p.count > 1 ? '–' + (p.no + p.count - 1) : ''}. Channel &amp; Patch List</figcaption></figure>`;
        const svg = p.raw ? p.raw : wrapSvg(p.W, p.H, p.svg);
        return `<figure><div class="ex-page">${svg}</div><figcaption>${esc(p.title)}</figcaption></figure>`;
      })
      .join('') + '</div>';
  }

  function pane() {
    list();
    one().disabled = !chosen().length;
    show();
  }
  const one = () => document.querySelector('#dlgExport [data-exdl="pack"]');

  $('exPackList').addEventListener('change', (e) => {
    const key = e.target.dataset.pk;
    if (!key) return;
    const off = offList();
    if (e.target.checked) delete off[key];
    else off[key] = true;
    try {
      localStorage.setItem(KEEP, JSON.stringify(off));
    } catch (err) {}
    one().disabled = !chosen().length;
    show();
  });
  $('exPackPaper').addEventListener('change', () => show());

  async function download(say) {
    if (!chosen().length) return say('Tick at least one part.');
    say('Making the Show Pack…');
    const pack = await build();
    await SP.loadPdf();
    const { jsPDF } = window.jspdf;
    const PT = 72 / 25.4;
    const doc = new jsPDF({ unit: 'pt', format: [pack.W * PT, pack.H * PT], orientation: 'landscape', compress: true });
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-99999px;top:0;width:10px;height:10px;overflow:hidden';
    document.body.appendChild(holder);
    // page numbers for the pages that are not drawn with the pack's own foot,
    // to the left of the logo (mm)
    const number = (no, of, b, h) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(136, 136, 136);
      doc.text(`Page ${no} of ${of}`, (b.x - b.gap) * PT, (h - 2) * PT, { align: 'right' });
    };
    // the channel list pages are A4 upright: the logo goes in the same corner,
    // at the same size, and the sheet is kept above it
    const sheetMark = (() => {
      const b = mark(pack.W, pack.H);
      return { ...b, x: SHEET_W - 8 - b.w, y: SHEET_H - 4 - b.h, gap: 3 };
    })();
    let blank = true; // the page a new PDF starts with is still unused
    const newPage = (w, h) => {
      if (blank) blank = false;
      else doc.addPage([w * PT, h * PT], w > h ? 'landscape' : 'portrait');
    };
    try {
      for (const [i, p] of pack.pages.entries()) {
        say(`Making the Show Pack: ${p.title} (${i + 1} of ${pack.pages.length})…`);
        await new Promise((ok) => setTimeout(ok)); // let the note show
        if (p.sheet) {
          await SP.patchSheet.append(doc, p.data, SHEET_H - sheetMark.y + 1.5);
          if (blank) {
            doc.deletePage(1);
            blank = false;
          }
          const first = doc.getNumberOfPages() - p.count;
          for (let j = 0; j < p.count; j++) {
            doc.setPage(first + 1 + j);
            doc.addImage(SP.brandLogo.url, 'PNG', sheetMark.x * PT, sheetMark.y * PT, sheetMark.w * PT, sheetMark.h * PT);
            number(p.no + j, p.of, sheetMark, SHEET_H);
          }
          continue;
        }
        newPage(pack.W, pack.H);
        holder.innerHTML = (p.raw || wrapSvg(p.W, p.H, p.svg)).replace(/dominant-baseline=/g, 'alignment-baseline=');
        const svg = holder.firstChild;
        // a rack page is A3: fit it to the pack's paper
        const vb = svg.viewBox.baseVal;
        const k = Math.min(pack.W / vb.width, pack.H / vb.height);
        const w = vb.width * k, h = vb.height * k;
        await window.svg2pdf.svg2pdf(svg, doc, { x: ((pack.W - w) / 2) * PT, y: ((pack.H - h) / 2) * PT, width: w * PT, height: h * PT });
        if (p.raw) number(p.no, p.of, mark(pack.W, pack.H), pack.H);
      }
    } finally {
      holder.remove();
    }
    const name = app.fileBase('Show Pack');
    doc.setProperties({ title: name, creator: 'Stage Plot Builder' });
    app.download(doc.output('blob'), name + '.pdf');
    say('Show Pack saved to your downloads');
  }

  SP.showPack = {
    pane,
    download,
    fresh: () => {
      built = null;
      pictures = null;
    },
  };
})();
