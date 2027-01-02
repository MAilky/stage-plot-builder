/*
 * File menu > Export rack drawings: for every rack on the plot (or, from the
 * rack builder's own File menu, just the one in it), a sheet with
 * its front, back and side drawn to scale (A3, sizes in mm or inches), then a sheet with
 * its equipment list and a 3D view. Vector PDF, with the unit faces as images.
 */
(function () {
  const SP = window.SP;
  const app = SP.app;
  const { esc, f } = SP.artUtil;
  const RC = () => SP.rackCase;
  const U = 44.45;
  const PPI = 48; // how finely the unit faces are painted
  const PW = 420, PH = 297, M = 12; // the page, A3 landscape in mm
  const FONT = 'Helvetica, Arial, sans-serif';

  const txt = (x, y, s, size, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-family="${FONT}" font-size="${f(size)}"${o.bold ? ' font-weight="bold"' : ''} text-anchor="${o.anchor || 'start'}" fill="${o.fill || '#111'}">${esc(s)}</text>`;
  const line = (x1, y1, x2, y2, w = 0.25, c = '#111') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${w}"/>`;
  const clip = (s, max) => (s.length > max ? s.slice(0, max - 1).trim() + '…' : s);

  /* -------------------------------------------------------- the racks */

  // a patch bay's panels, painted like any other unit (inches)
  function patchUnit(face, i) {
    const name = face.kind === 'xlr' ? `XLR input panel ${String(face.t || '').replace('IN ', '')}` : face.kind === 'multi' ? `Multipin panel ${face.t || ''}` : face.kind === 'power' ? 'Power distro 1U' : 'Blank panel 1U';
    const draw = (p) => {
      p.panel('#17181b', { finish: 'matte' });
      p.ears();
      const h = p.h, w = p.w;
      if (face.kind === 'xlr') {
        const n = face.n || 16;
        for (let k = 0; k < n; k++) {
          const x = 1.3 + ((w - 2.6) * (k + 0.5)) / n;
          p.xlr(x, h * 0.42, Math.min(0.36, (w - 2.6) / n / 2.3), {});
          p.text(String(Number((face.t || '1').match(/\d+/)) + k), x, h * 0.84, 0.13, '#eef0ee');
        }
      } else if (face.kind === 'multi') {
        const n = face.n || 2;
        for (let k = 0; k < n; k++) {
          const x = w / 2 + (k - (n - 1) / 2) * 2.6;
          p.circle(x, h * 0.46, 0.66, '#959aa2', { stroke: '#3a3d43', sw: 0.04 });
          p.circle(x, h * 0.46, 0.48, '#111215');
          for (let a = 0; a < 12; a++) p.circle(x + Math.cos((a * Math.PI) / 6) * 0.3, h * 0.46 + Math.sin((a * Math.PI) / 6) * 0.3, 0.04, '#d0b56a');
          p.circle(x, h * 0.46, 0.04, '#d0b56a');
        }
        p.text(String(face.t || ''), 2.2, h / 2, 0.2, '#eef0ee');
      } else if (face.kind === 'power') {
        for (let k = 0; k < 8; k++) p.circle(3 + k * 1.6, h / 2, 0.4, '#0a0b0d', { stroke: '#55595f', sw: 0.03 });
      }
    };
    return { id: 'patch:' + face.kind + i, u: face.u || 1, half: false, name, draw };
  }

  // support rails are listed with the length they are set to
  const listName = (it) => (it.unit.support ? `Rack support rails, ${SP.units.mm(it.depth)}` : it.unit.name);
  // what each rack on the plot holds and the case it is in
  function rackData(it) {
    const mo = it.mo || {};
    const name = it.label || app.getDef(it.ref).name;
    if (it.patch && !it.rack) {
      const cap = mo.units || 12;
      let u = 0;
      const list = (mo.faces || []).map((face, i) => {
        const unit = patchUnit(face, i);
        const row = { u, s: 0, b: false, t: false, unit, depth: face.kind === 'blank' ? 2 : 200, about: true, front: () => SP.rackPaint(unit, PPI), rear: null, turned: null };
        u += unit.u;
        return row;
      });
      return { name, sp: RC().spec(cap, 1, 'shock'), colour: 'black', cap, bays: 1, items: [list], it };
    }
    const bays = mo.bays === 2 ? 2 : 1;
    const items = [0, 1].slice(0, bays).map((b) => ((mo.custom || [])[b] || []).map((e) => {
      const unit = SP.rackUnits.byId(e.r);
      if (!unit) return null;
      const d = SP.rackDepth(e.r);
      return { u: e.u, s: unit.half ? e.s || 0 : 0, b: !!e.b, t: !!e.t, p: +e.p || 0, sup: !!e.sup, len: +e.len || 0, unit, depth: d.mm, about: d.about, front: () => SP.rackFace(e.r, PPI), rear: () => SP.rackRear(e.r, PPI), turned: () => SP.rackTurned(e.r, PPI) };
    }).filter(Boolean));
    const bottom = Math.max(0, ...items.flat().map((r) => r.u + r.unit.u));
    const cap = Math.max(mo.units || 2, bottom);
    const sp = RC().spec(cap, bays, mo.sleeve ? 'sleeve' : 'shock', { depth: mo.rackD, rails: mo.rackRails });
    // support rails are as long as they were set, or reach rail to rail
    items.flat().filter((r) => r.unit.support).forEach((r) => Object.assign(r, { depth: r.len || sp.railRear - sp.railFront, about: false }));
    return { name, sp, colour: mo.colour || 'black', cap, bays, items, it };
  }

  // what the equipment, its case and the two together weigh
  const loadOf = (r) => SP.rackLoad(r.items.flat().map((it) => ({ ref: it.unit.id, sup: it.sup })), r.sp);
  const both = (kg) => `${SP.kg(kg)} (${SP.lb(kg)})`;

  /* ------------------------------------------------------- the views */

  // the front or back of the case with its units in place, in case millimetres.
  // The backs of units on the other rails show through, shaded, further in.
  function endSvg(r, rear) {
    const view = RC().endView(r.sp, r.colour);
    let s = view.svg;
    view.bays.forEach((box, i) => {
      const b = rear ? r.bays - 1 - i : i; // from the back the bays swap sides
      const row = box.h / r.cap;
      const here = (it) => it.b === !!rear;
      // the other rails first, and support rails over what they hold up
      r.items[b].slice().sort((a, c) => here(a) - here(c) || !!a.unit.support - !!c.unit.support).forEach((it) => {
        const half = !!it.unit.half;
        const side = half && rear ? 1 - it.s : it.s;
        const x = box.x + (half ? side * (box.w / 2) : 0), y = box.y + it.u * row, w = half ? box.w / 2 : box.w, h = it.unit.u * row;
        const mine = here(it), rails = !!it.unit.support;
        // support rails are two angles from either end: there is no back panel
        const paint = rails ? it.front : mine ? (it.t ? it.turned : it.front) : it.t ? it.front : it.rear;
        const face = paint && paint();
        if (face) s += `<image x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="none" href="${face.canvas.toDataURL('image/png')}"/>`;
        else s += `<rect x="${f(x)}" y="${f(y + 1)}" width="${f(w)}" height="${f(h - 2)}" fill="#26282d" stroke="#565a61" stroke-width="1.5"/>`;
        // shaded as set back inside the case, lightly if it is connectors we see
        if (!mine) s += rails ? '' : `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#000" fill-opacity="${it.t && it.unit.faceIO ? 0.14 : 0.5}"/>`;
        else if (it.p || it.sup) {
          // on spacers or with a rear support: said on the face, shaded if set back
          if (it.p > 0) s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#000" fill-opacity="0.16"/>`;
          const size = it.p ? Math.min(24, h * 0.55) : Math.min(17, h * 0.3);
          const label = it.p ? `${SP.units.mm(Math.abs(it.p))} ${it.p > 0 ? 'set back' : 'forward'}` : 'rear support';
          // a rear support is behind the face, so its note keeps low and out of the way
          const lw = label.length * size * 0.56 + 14, lx = x + w * 0.1, ly = it.p ? y + h / 2 : y + h - size * 0.9;
          s += `<rect x="${f(lx)}" y="${f(ly - size * 0.68)}" width="${f(lw)}" height="${f(size * 1.36)}" rx="${f(size * 0.6)}" fill="#08090b" fill-opacity="0.85"/>`;
          s += `<text x="${f(lx + 7)}" y="${f(ly + size * 0.36)}" font-family="${FONT}" font-size="${f(size)}" fill="#ffd27a">${label}</text>`;
        }
      });
    });
    return { svg: s, W: view.W, H: view.H, bays: view.bays };
  }

  // the side of each bay, showing how deep everything sits
  function sideSvg(r, b) {
    // blanking plates are on the front drawing; here they would only crowd the labels
    const items = r.items[b].filter((it) => it.depth > 10).map((it) => ({ u: it.u, h: it.unit.u, half: !!it.unit.half, s: it.s, back: it.b, turned: it.t, faceIO: !!it.unit.faceIO, depth: it.depth, about: it.about, name: it.unit.name, set: it.p || 0, sup: it.sup, rails: !!it.unit.support, fit: RC().fit(r.sp, it.depth, it.b, it.p), knobs: !/rack parts/i.test(it.unit.group || '') }));
    const v = RC().sideView(r.sp, items, r.colour, r.bays === 2 ? (b ? 'Right bay' : 'Left bay') : '');
    // the PDF can't paint an outline behind the lettering, and pale lettering is lost on white
    const svg = v.svg.replace(/ style="paint-order:stroke" stroke="#000" stroke-width="3" stroke-opacity="0.6"/g, '').replace(/fill="#(c9ccd2|cfd1d6)"/g, 'fill="#222"').replace(/<text /g, `<text font-family="${FONT}" `);
    return { svg, W: v.W, H: v.H };
  }

  // rear units that run into the one in front of them
  function clashes(r) {
    const room = r.sp.railRear - r.sp.railFront;
    const share = (a, b) => !a.unit.support && !b.unit.support && a.u < b.u + b.unit.u && b.u < a.u + a.unit.u && (!a.unit.half || !b.unit.half || a.s === b.s);
    const out = [];
    r.items.forEach((list) => list.filter((a) => a.b).forEach((a) => list.filter((c) => !c.b && share(a, c) && a.depth + (a.p || 0) + c.depth + (c.p || 0) > room).forEach((c) => out.push(`${a.unit.name} and ${c.unit.name}`))));
    return [...new Set(out)];
  }

  /* ------------------------------------------------------- the pages */

  function header(r, state, sheet) {
    const plot = (state.info && state.info.band) || state.title || 'Stage Plot';
    const kind = r.sp.style === 'shock' ? 'shock-mounted case on castors' : 'sleeve rack';
    let s = txt(M, M + 7, `${r.name}`, 7, { bold: true });
    s += txt(M, M + 13.5, `${r.cap}U ${r.bays === 2 ? 'double-wide ' : ''}${kind} · ${SP.units.mmNum(r.sp.W)} × ${SP.units.mmNum(r.sp.D)} × ${SP.units.mmNum(r.sp.H)} ${SP.units.mmUnit()} (W × D × H) · about ${both(loadOf(r).total)} loaded`, 3.6, { fill: '#333' });
    s += txt(PW - M, M + 5, plot, 4.2, { bold: true, anchor: 'end' });
    s += txt(PW - M, M + 10.5, `Rack Drawings · ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, 3, { anchor: 'end', fill: '#444' });
    s += txt(PW - M, M + 15, sheet, 3, { anchor: 'end', fill: '#444' });
    s += line(M, M + 18, PW - M, M + 18, 0.5);
    return s;
  }
  // credit: the Show Pack's own line in place of the maker's name
  const footer = (note, credit) => line(M, PH - M - 6, PW - M, PH - M - 6, 0.25, '#888') + txt(M, PH - M - 1, note, 2.8, { fill: '#555' }) +
    txt(PW - M, PH - M - 1, credit || 'Stage Plot Builder · Mike Platt Audio LTD', 2.8, { anchor: 'end', fill: '#555' });

  // a size line with its ends ticked
  const dimH = (x1, x2, y, label) => line(x1, y, x2, y) + line(x1, y - 1.6, x1, y + 1.6) + line(x2, y - 1.6, x2, y + 1.6) + txt((x1 + x2) / 2, y + 4, label, 2.9, { anchor: 'middle' });
  const dimV = (x, y1, y2, label) => line(x, y1, x, y2) + line(x - 1.6, y1, x + 1.6, y1) + line(x - 1.6, y2, x + 1.6, y2) + `<g transform="translate(${f(x - 1.8)} ${f((y1 + y2) / 2)}) rotate(-90)">${txt(0, 0, label, 2.9, { anchor: 'middle' })}</g>`;

  const SCALES = [2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25];
  const GAP = 9, NUMW = 8, TITLE = 8, LEFT = M + 10 + NUMW; // room on the left for the height line and U numbers
  // how big the views can be drawn when set out in these rows
  function scaleFor(rows, w, h) {
    return SCALES.find((k) => {
      const across = rows.every((row) => row.reduce((a, [, v]) => a + v.W / k, 0) + GAP * (row.length - 1) <= w);
      const down = rows.reduce((a, row) => a + Math.max(...row.map(([, v]) => v.H / k)) + TITLE + 6, 0) <= h;
      return across && down;
    }) || SCALES[SCALES.length - 1];
  }
  function drawingPage(r, state, sheet, credit) {
    const front = endSvg(r, false), back = endSvg(r, true);
    const ends = [['Front', front], ['Back', back]];
    const sides = r.items.map((_, b) => [r.bays === 2 ? `Side, ${b ? 'right' : 'left'} bay` : 'Side', sideSvg(r, b)]);
    const top = M + 21, w = PW - M - LEFT, h = PH - M - 12 - top;
    // all in one row, or the sides underneath: whichever draws them bigger
    const layouts = [[ends.concat(sides)], [ends, sides]].map((rows) => ({ rows, k: scaleFor(rows, w, h) }));
    const { rows, k } = layouts.reduce((a, b) => (b.k < a.k ? b : a));
    let s = header(r, state, sheet);
    let y = top;
    rows.forEach((row, j) => {
      let x = LEFT;
      const tall = Math.max(...row.map(([, v]) => v.H / k));
      row.forEach(([title, v], i) => {
        const vw = v.W / k, vh = v.H / k, vy = y + TITLE;
        s += txt(x + vw / 2, vy - 2.5, title, 3.4, { bold: true, anchor: 'middle' });
        s += `<g transform="translate(${f(x)} ${f(vy)}) scale(${f(1 / k)})">${v.svg}</g>`;
        if (!i && !j) {
          // U numbers down the left of the units, the case height outside them
          const box = front.bays[0], u = box.h / r.cap / k;
          for (let n = 0; n < r.cap; n++) s += txt(x - 1.5, vy + box.y / k + u * (n + 0.5) + 0.9, String(n + 1), Math.min(2.4, u * 0.8), { anchor: 'end', fill: '#555' });
          s += dimV(x - NUMW - 2, vy, vy + r.sp.H / k, SP.units.mm(r.sp.H));
          s += dimH(x, x + vw, vy + vh + 3, SP.units.mm(r.sp.W));
        }
        x += vw + GAP;
      });
      y += tall + TITLE + 6;
    });
    const tooDeep = r.items.flat().filter((it) => RC().fit(r.sp, it.depth, it.b, it.p).level === 'bad');
    const notes = [];
    if (tooDeep.length) notes.push(`Too deep for this case: ${clip([...new Set(tooDeep.map((it) => it.unit.name))].join(', '), 90)}`);
    if (clashes(r).length) notes.push(`Front and back units that run into each other: ${clip(clashes(r).join(', '), 90)}`);
    if (notes.length) s += txt(M, PH - M - 10, clip(notes.join('. '), 230), 3.2, { fill: '#b3261e', bold: true });
    s += footer(`Scale 1:${k} when printed at A3. Sizes in ${SP.units.mmUnit() === 'in' ? 'inches' : 'mm'}. Depths marked ~ are typical figures, not published ones. Check sizes with the case maker before ordering.`, credit);
    return s;
  }

  function listPage(r, state, sheet, shot, credit) {
    let s = header(r, state, sheet);
    const rows = [];
    r.items.forEach((list, b) => list.slice().sort((a, c) => a.u - c.u || a.s - c.s).forEach((it) => rows.push({ b, it })));
    const x = M, w = shot ? 248 : PW - M * 2;
    const cols = [['U', 14], ...(r.bays === 2 ? [['Bay', 14]] : []), ['Equipment', 0], ['Mounted', 30], ['Height', 16], ['Width', 20], ['Depth', 22], ['Weight', 32]];
    const fixed = cols.reduce((a, [, c]) => a + c, 0);
    const widths = cols.map(([, c]) => c || w - fixed);
    let y = M + 27;
    // desk racks get a second line saying which cards are fitted, or how far
    // their spacers move them
    const under = (it) => [it.p ? `On spacers, ${SP.units.mm(Math.abs(it.p))} ${it.p > 0 ? 'set back from' : 'forward of'} the rails` : '', it.sup ? 'With rear support to the rear rails' : '', it.unit.cards || ''].filter(Boolean).join('. ');
    const fitted = rows.filter(({ it }) => under(it)).length;
    // room left under the list for the weights added up
    const lh = Math.min(6.4, (PH - M - 14 - y) / Math.max(1, rows.length + 2.4 + fitted * 0.72));
    const nameX = x + widths.slice(0, cols.findIndex((c) => c[0] === 'Equipment')).reduce((a, b) => a + b, 0) + 1.5;
    const size = Math.min(3.4, lh * 0.58);
    const put = (cells, bold, fill) => {
      let cx = x;
      cells.forEach((c, i) => {
        s += txt(cx + 1.5, y, clip(String(c), Math.floor(widths[i] / (size * 0.52))), size, { bold, fill });
        cx += widths[i];
      });
    };
    put(cols.map((c) => c[0]), true);
    s += line(x, y + lh * 0.3, x + w, y + lh * 0.3, 0.4);
    y += lh;
    rows.forEach(({ b, it }) => {
      const u = it.unit;
      const at = u.u > 1 ? `${it.u + 1}–${it.u + u.u}` : String(it.u + 1);
      const wt = SP.rackWeight(u.id);
      const cells = [at, ...(r.bays === 2 ? [b ? 'Right' : 'Left'] : []), listName(it), `${it.b ? 'Back' : 'Front'}${it.unit.faceIO ? `, I/O ${it.b !== it.t ? 'back' : 'front'}` : ''}`, `${u.u}U`, u.half ? (it.s ? 'Half, right' : 'Half, left') : 'Full', `${it.about ? '~' : ''}${SP.units.mm(it.depth)}`, `${wt.about ? '~' : ''}${SP.kg(wt.kg)} / ${SP.lb(wt.kg)}`];
      put(cells, false, RC().fit(r.sp, it.depth, it.b, it.p).level === 'bad' ? '#b3261e' : '#111');
      if (under(it)) {
        y += lh * 0.72;
        s += txt(nameX, y, clip(under(it), Math.floor((x + w - nameX) / (size * 0.85 * 0.5))), size * 0.85, { fill: '#555' });
      }
      s += line(x, y + lh * 0.3, x + w, y + lh * 0.3, 0.12, '#bbb');
      y += lh;
    });
    if (!rows.length) {
      s += txt(x, y, 'Nothing in this rack yet.', 3.4, { fill: '#555' });
      y += lh;
    }
    const w8 = loadOf(r);
    s += txt(x + 1.5, y + lh * 0.45, `Equipment ${w8.about ? 'about ' : ''}${both(w8.equipment)}  ·  Flightcase about ${both(w8.case)}  ·  Loaded about ${both(w8.total)}`, Math.max(3, size), { bold: true });
    if (shot) {
      const bx = x + w + 6, bw = PW - M - bx, bh = Math.min(bw * (shot.h / shot.w), PH - M - 14 - (M + 24));
      s += `<image x="${f(bx)}" y="${f(M + 24)}" width="${f(bh * (shot.w / shot.h))}" height="${f(bh)}" href="${shot.url}"/>`;
    }
    const used = r.items.map((list) => new Set(list.filter((it) => !it.unit.support).flatMap((it) => Array.from({ length: it.unit.u }, (_, i) => it.u + i))).size).reduce((a, b) => a + b, 0);
    s += footer(`${used}U of ${r.cap * r.bays}U used. Depths are measured from the rail each unit is mounted on; ~ marks a typical or estimated figure. Half widths are seen from the front.`, credit);
    return s;
  }

  // how the rack is patched: into its own I/O, or out on multipin (Mike, 29 Dec)
  function patchPage(r, state, sheet, patch, credit) {
    let s = header(r, state, sheet);
    const w = PW - M * 2, cols = [['Equipment', 0], ['Lines', 30], ['Channels', 70], ['Patched to', 110]];
    const fixed = cols.reduce((a, [, c]) => a + c, 0);
    const widths = cols.map(([, c]) => c || w - fixed);
    let y = M + 27;
    s += txt(M, y, `Rack Patch · ${patch.cable} multipin`, 5, { bold: true });
    y += 9;
    const lh = Math.min(6.4, (PH - M - 14 - y) / Math.max(1, patch.rows.length + 3));
    const size = Math.min(3.4, lh * 0.58);
    const put = (cells, bold) => {
      let x = M;
      cells.forEach((c, i) => {
        s += txt(x + 1.5, y, clip(String(c), Math.floor(widths[i] / (size * 0.52))), size, { bold });
        x += widths[i];
      });
    };
    put(cols.map((c) => c[0]), true);
    s += line(M, y + lh * 0.3, M + w, y + lh * 0.3, 0.4);
    y += lh;
    patch.rows.forEach((row) => {
      put([row.name, `${row.n} ${row.dir}`, row.names, row.where]);
      s += line(M, y + lh * 0.3, M + w, y + lh * 0.3, 0.12, '#bbb');
      y += lh;
    });
    s += txt(M + 1.5, y + lh * 0.45, patch.says, Math.max(3, size), { bold: true });
    if (patch.over.length) s += txt(M + 1.5, y + lh * 0.45 + 6, patch.over.join('. '), Math.max(3, size), { bold: true, fill: '#b3261e' });
    s += footer('Each rack the lines go to has its own multipins, numbered from line 1.', credit);
    return s;
  }
  const patchOf = (r) => (app.rackPatchList && r.it.id ? app.rackPatchList(r.it.id) : null);

  // a playback rack's Output Patch, with each output's number on the Channel List
  function outputsOf(r) {
    const rack = r.it.rack;
    if (!(rack && rack.pb) || !SP.pbPatch) return [];
    const chans = app.state.channels || [];
    return SP.pbPatch.rows(rack).map((o) => {
      const at = r.it.id ? chans.findIndex((c) => c.itemId === r.it.id && c.pbOut === o.id) : -1;
      return { ...o, ch: at < 0 ? '' : at + 1 };
    });
  }
  function outputPage(r, state, sheet, rows, credit) {
    let s = header(r, state, sheet);
    const w = PW - M * 2, cols = [['Output', 24], ['Name', 0], ['From', 110], ['Channel List', 40]];
    const fixed = cols.reduce((a, [, c]) => a + c, 0);
    const widths = cols.map(([, c]) => c || w - fixed);
    let y = M + 27;
    s += txt(M, y, 'Output Patch', 5, { bold: true });
    y += 9;
    const lh = Math.min(6.4, (PH - M - 14 - y) / Math.max(1, rows.length + 2));
    const size = Math.min(3.4, lh * 0.58);
    const put = (cells, bold) => {
      let x = M;
      cells.forEach((c, i) => {
        s += txt(x + 1.5, y, clip(String(c), Math.floor(widths[i] / (size * 0.52))), size, { bold });
        x += widths[i];
      });
    };
    put(cols.map((c) => c[0]), true);
    s += line(M, y + lh * 0.3, M + w, y + lh * 0.3, 0.4);
    y += lh;
    rows.forEach((o) => {
      put([o.n, o.name || 'No name yet', o.from || 'No socket yet', o.ch]);
      s += line(M, y + lh * 0.3, M + w, y + lh * 0.3, 0.12, '#bbb');
      y += lh;
    });
    s += footer('The outputs of the playback rack, each an input on the Channel List.', credit);
    return s;
  }

  // a 3D picture of the case on a white page
  function picture(r) {
    if (!SP.models || !SP.models.snapshot) return null;
    try {
      const w = 900, h = 1100;
      const inch = (v) => v / 25.4;
      const shot = SP.models.snapshot({ id: 'rack-preview', model: 'rackcase', mo: {} }, { w: inch(r.sp.W), d: inch(r.sp.D), h: inch(r.sp.H), mo: r.it.mo }, w, h, 0.6, 0.3);
      if (!shot) return null;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
      g.drawImage(shot, 0, 0);
      return { url: c.toDataURL('image/jpeg', 0.9), w, h };
    } catch (e) {
      return null; // no 3D here: the drawings and list still come out
    }
  }

  // a picture on a case label is read in before a 3D view of the case is taken
  function readLabels(items) {
    items.forEach((i) => {
      const c = i.mo && i.mo.caseLabel;
      if (c && c.img) SP.models.util.modelImage(c.img, () => {});
    });
    return SP.models.idle();
  }

  const wrapPage = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}mm" height="${PH}mm" viewBox="0 0 ${PW} ${PH}"><rect width="${PW}" height="${PH}" fill="#fff"/>${body}</svg>`;

  function pages(state, credit) {
    const racks = state.items.filter((i) => i.rack || i.patch).map(rackData);
    const out = [];
    racks.forEach((r, i) => {
      const n = `Rack ${i + 1} of ${racks.length}`;
      out.push(drawingPage(r, state, `${n} · Drawings`, credit));
      out.push(listPage(r, state, `${n} · Equipment List`, picture(r), credit));
      const outputs = outputsOf(r);
      if (outputs.length) out.push(outputPage(r, state, `${n} · Output Patch`, outputs, credit));
      const patch = patchOf(r);
      if (patch && patch.rows.length) out.push(patchPage(r, state, `${n} · Rack Patch`, patch, credit));
    });
    return out.map(wrapPage);
  }

  // the racks on the plot, for the Export window
  const onPlot = (ids) => app.state.items.filter((i) => (i.rack || i.patch) && (!ids || ids.includes(i.id)));
  function list() {
    return onPlot().map((it) => {
      const r = rackData(it);
      return { id: it.id, name: r.name, cap: r.cap, bays: r.bays, count: r.items.flat().length, weight: loadOf(r).total, file: !!(it.rack && it.rack.type === 'custom') };
    });
  }
  // one rack's drawing page on screen
  function preview(id) {
    const it = onPlot([id])[0];
    return { W: PW, H: PH, svg: it ? wrapPage(drawingPage(rackData(it), app.state, '')) : '' };
  }

  // what is in the racks as a spreadsheet: rack by rack, then totals to pack
  function exportList(ids, say = app.toast) {
    const racks = onPlot(ids).map(rackData);
    if (!racks.length) return say('There are no racks to list.');
    const all = { l: 'thin', r: 'thin', t: 'thin', b: 'thin' };
    const cell = (v, more) => ({ v, border: all, ...more });
    const head = (cols) => cols.map((v) => cell(v, { b: true, fill: 'D9D9D9' }));
    const rows = [], totals = new Map();
    const one = (v) => Math.round(v * 10) / 10, LB = 2.2046226;
    const num = (v, more) => cell(one(v), { align: 'center', ...more });
    const count = (name, kg) => {
      const t = totals.get(name) || { q: 0, kg: 0 };
      totals.set(name, { q: t.q + 1, kg: t.kg + kg });
    };
    const cases = [];
    racks.forEach((r) => {
      rows.push([{ v: `${r.name} · ${r.cap}U${r.bays === 2 ? ' double wide' : ''}`, b: true, size: 12 }]);
      rows.push(head(['U', 'Position', 'Equipment', 'Height', `Depth (${SP.units.mmUnit()})`, 'Weight (kg)', 'Weight (lb)', 'Weight figure']));
      r.items.forEach((units, b) => units.slice().sort((a, c) => a.u - c.u || a.s - c.s).forEach((it) => {
        const u = it.unit;
        const name = u.cards ? `${u.name}: ${u.cards}` : listName(it);
        const where = [r.bays === 2 ? (b ? 'Right bay' : 'Left bay') : '', it.b ? 'Back' : 'Front', u.half ? (it.s ? 'right half' : 'left half') : '', it.p ? `spacers ${SP.units.mm(Math.abs(it.p))} ${it.p > 0 ? 'back' : 'forward'}` : '', it.sup ? 'rear support' : ''].filter(Boolean).join(', ');
        const wt = SP.rackWeight(u.id);
        rows.push([cell(u.u > 1 ? `${it.u + 1}-${it.u + u.u}` : String(it.u + 1), { align: 'center' }), cell(where), cell(name), cell(`${u.u}U`, { align: 'center' }),
          cell(it.depth ? `${it.about ? '~' : ''}${SP.units.mmNum(it.depth)}` : '', { align: 'center' }), num(wt.kg), num(wt.kg * LB), cell(wt.about ? 'Estimate' : 'Published')]);
        count(name, wt.kg);
        if (it.sup) count('Rear rack support (pair)', SP.SUPPORT_KG);
      }));
      if (!r.items.flat().length) rows.push([cell(''), cell(''), cell('Nothing in this rack yet')]);
      const w8 = loadOf(r);
      const sumRow = (label, kg, about, more) => rows.push([null, null, cell(label, more), null, null, num(kg, more), num(kg * LB, more), cell(about ? 'Estimate' : 'Published', more)]);
      sumRow('Equipment', w8.equipment, w8.about);
      sumRow('Flightcase', w8.case, true);
      sumRow('Total loaded', w8.total, true, { b: true });
      cases.push([`${r.name} flightcase (${r.cap}U)`, w8.case]);
      rows.push([]);
    });
    const all8 = [...totals.values()].reduce((a, t) => a + t.kg, 0) + cases.reduce((a, c) => a + c[1], 0);
    const sum = [head(['Equipment', 'Quantity', 'Weight each (kg)', 'Total (kg)', 'Total (lb)']),
      ...[...totals].sort((a, b) => a[0].localeCompare(b[0])).map(([n, t]) => [cell(n), cell(t.q, { align: 'center' }), num(t.kg / t.q), num(t.kg), num(t.kg * LB)]),
      ...cases.map(([n, kg]) => [cell(n), cell(1, { align: 'center' }), num(kg), num(kg), num(kg * LB)]),
      [cell('Everything, loaded', { b: true }), null, null, num(all8, { b: true }), num(all8 * LB, { b: true })]];
    const sheets = [
      { name: 'Racks', widths: [8, 22, 60, 8, 12, 12, 12, 14], rows, onePage: false },
      { name: 'Totals', widths: [60, 10, 16, 12, 12], rows: sum },
    ];
    const patched = [];
    racks.forEach((r) => {
      const patch = patchOf(r);
      if (!patch || !patch.rows.length) return;
      patched.push([{ v: `${r.name} · Rack Patch · ${patch.cable} multipin`, b: true, size: 12 }]);
      patched.push(head(['Equipment', 'Lines', 'Channels', 'Patched to']));
      patch.rows.forEach((row) => patched.push([cell(row.name), cell(`${row.n} ${row.dir}`, { align: 'center' }), cell(row.names), cell(row.where)]));
      patched.push([cell(patch.says)]);
      patched.push([]);
    });
    const outputs = [];
    racks.forEach((r) => {
      const list = outputsOf(r);
      if (!list.length) return;
      outputs.push([{ v: `${r.name} · Output Patch`, b: true, size: 12 }]);
      outputs.push(head(['Output', 'Name', 'From', 'Channel List']));
      list.forEach((o) => outputs.push([cell(o.n, { align: 'center' }), cell(o.name), cell(o.from), cell(o.ch, { align: 'center' })]));
      outputs.push([]);
    });
    if (outputs.length) sheets.push({ name: 'Output Patch', widths: [10, 30, 30, 14], rows: outputs });
    if (patched.length) sheets.push({ name: 'Rack Patch', widths: [44, 12, 30, 50], rows: patched });
    const what = racks.length === 1 ? `Rack Equipment (${racks[0].name})` : 'Rack Equipment';
    app.download(new Blob([SP.xlsxWrite(sheets, { font: 'Arial', size: 10 })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), app.fileBase(what) + '.xlsx');
    say('Equipment list saved to your downloads');
  }

  // only: a single rack, which need not be on the plot. say: where to report
  // (the rack builder's own note, as the app's is hidden behind it). ids: just
  // these racks from the plot
  async function exportPDF(only, say = app.toast, ids) {
    const state = only ? { ...app.state, items: [only] } : ids ? { ...app.state, items: onPlot(ids) } : app.state;
    if (!state.items.some((i) => i.rack || i.patch)) return say('There are no racks on this plot yet. Add one from Equipment, then Racks & Cases.');
    say(only ? 'Drawing the rack…' : 'Drawing the racks…');
    await new Promise((res) => setTimeout(res, 60)); // let the toast show first
    try {
      await SP.loadPdf();
      await readLabels(state.items);
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [PW, PH], compress: true });
      const holder = document.createElement('div');
      holder.style.cssText = 'position:fixed;left:-99999px;top:0;width:10px;height:10px;overflow:hidden';
      document.body.appendChild(holder);
      try {
        const list = pages(state);
        for (let i = 0; i < list.length; i++) {
          if (i) doc.addPage([PW, PH], 'landscape');
          holder.innerHTML = list[i];
          await window.svg2pdf.svg2pdf(holder.firstChild, doc, { x: 0, y: 0, width: PW, height: PH });
        }
      } finally {
        holder.remove();
      }
      const one = only || (ids && state.items.length === 1 && state.items[0]);
      const own = one && one.label && one.label !== 'Rack' ? ` (${one.label})` : '';
      const name = app.fileBase(one ? 'Rack Build' + own : 'Rack Drawings');
      doc.setProperties({ title: name, creator: 'Stage Plot Builder' });
      app.download(doc.output('blob'), name + '.pdf');
      say(one ? 'Rack drawing saved to your downloads' : 'Rack drawings saved to your downloads');
    } catch (err) {
      console.error(err);
      say('Export failed: ' + err.message);
    }
  }

  SP.rackDrawings = { pages, exportPDF, exportList, list, preview, readLabels, size: [PW, PH] };
  const btn = document.getElementById('btnRackDrawings');
  if (btn) btn.onclick = () => SP.exporter.open('racks');
})();
