/*
 * The channel list and patch as Excel or PDF, laid out like a touring patch
 * sheet (Mike, 27 Dec): the list on one A4 page with each patch cell in its box
 * colour, then the stage box layout.
 *
 *   SP.patchSheet.xlsx(data) -> Promise<Uint8Array>
 *   SP.patchSheet.pdf(data)  -> Promise<Blob>
 *
 * data: { title, artist, logo (data URL), rows, boxes, links, homeruns }
 * (patchData in app.js). Both files are drawn from the same sheets, so they
 * look alike.
 */
(function (root) {
  'use strict';
  const SP = root.SP || (root.SP = {});

  const T = 'thin', M = 'medium';
  const GREY = 'C0C0C0';
  const INK = '000000';

  // black or white writing on a box colour
  const inkOn = (hex) => {
    const [r, g, b] = [1, 3, 5].map((k) => parseInt(String(hex).slice(k, k + 2), 16));
    return r * 0.299 + g * 0.587 + b * 0.114 < 120 ? 'FFFFFF' : INK;
  };
  const paint = (colour) => (colour ? { fill: colour.replace('#', ''), color: inkOn(colour) } : {});
  // Excel column widths (characters of Arial 10) and row points to pixels
  const colPx = (w) => Math.floor(w * 7) + 5;
  const ptPx = (pt) => (pt * 4) / 3;

  function sheetMaker(name, widths) {
    const sh = { name, widths, rows: [], heights: [], merges: [] };
    sh.add = (h, cells = []) => {
      sh.rows.push(cells);
      sh.heights.push(h);
      return sh.rows.length - 1;
    };
    return sh;
  }

  /* ------------------------------------------------------ the channel list */

  // Input, +48, Patch, Gain, Source, Mic / Di, Stand, Position, Cable, Note
  const COLS = [3.16, 3.16, 11.5, 7.5, 20, 18.8, 15.3, 9.5, 7.5, 21];
  const LAST = COLS.length - 1;
  const LINES = 64;

  function listSheet(data, logo) {
    const sh = sheetMaker('Channel List', COLS);
    // a row across the whole width: the outside edges, plus what's asked
    const band = (extra = {}, more = {}) => COLS.map((_, i) => ({ v: null, border: { l: i === 0 ? T : '', r: i === LAST ? T : '', ...extra }, ...more }));
    const grey = () => band({ t: M, b: M }, { fill: GREY });

    // the header box: your logo (or the artist's name) centred in it
    const head = [11, 13, 11, 13, 6];
    head.forEach((h, i) => sh.add(h, band({ t: i === 0 ? T : '', b: i === head.length - 1 ? M : '' })));
    if (logo) {
      const full = COLS.reduce((t, w) => t + colPx(w), 0);
      const boxH = ptPx(head.reduce((a, b) => a + b, 0));
      const k = Math.min((boxH - 8) / logo.h, (full * 0.6) / logo.w);
      const w = logo.w * k, h = logo.h * k;
      let x = (full - w) / 2, col = 0;
      while (x >= colPx(COLS[col])) x -= colPx(COLS[col++]);
      let y = (boxH - h) / 2, row = 0;
      while (y >= ptPx(head[row])) y -= ptPx(head[row++]);
      sh.images = [{ data: logo.data, url: logo.url, col, colOff: x, row, rowOff: y, w, h }];
    } else if (data.artist) {
      Object.assign(sh.rows[0][0], { v: data.artist, b: true, size: 26, align: 'center', valign: 'center' });
      sh.merges.push('A1:J5');
    }
    sh.add(5, grey());

    const title = sh.add(18, band());
    Object.assign(sh.rows[title][0], { v: data.title || 'Channel List', size: 14, align: 'center', valign: 'center' });
    sh.merges.push(`A${title + 1}:J${title + 1}`);
    sh.add(4, grey());

    const h = { border: { l: T, r: T }, valign: 'bottom' };
    sh.add(33, [
      { v: 'Input', rotate: 180, align: 'center', ...h, valign: 'center' },
      { v: '+48', rotate: 180, align: 'center', ...h, valign: 'center' },
      { v: 'Patch', ...h },
      { v: 'Gain', ...h },
      ...['Source', 'Mic / Di', 'Stand', 'Position', 'Cable', 'Note'].map((v) => ({ v, align: 'center', ...h })),
    ]);
    sh.add(13, band({ t: M, b: T, l: T, r: T }, { fill: GREY }));

    const all = { l: T, r: T, t: T, b: T };
    const line = (n, r) => [
      { v: n, border: all },
      { v: r && r.phantom ? 'x' : null, align: 'center', border: all },
      { v: r ? r.patch || null : null, b: true, align: 'center', border: all, ...paint(r && r.colour) },
      { v: null, border: all },
      { v: r ? r.source : null, shrink: true, border: all },
      { v: r ? r.mic || null : null, shrink: true, border: all },
      { v: r ? r.stand || null : null, align: 'center', shrink: true, border: all },
      { v: r ? r.position || null : null, border: all },
      { v: r ? r.cable || null : null, align: 'center', shrink: true, border: all },
      { v: r ? r.note || null : null, shrink: true, border: all },
    ];
    const count = Math.max(LINES, Math.ceil(data.rows.length / 8) * 8);
    for (let i = 0; i < count; i++) sh.add(13, line(i + 1, data.rows[i]));
    sh.add(13, COLS.map(() => ({ v: null, border: all })));
    // the box links underneath, as the extra lines of a patch list
    if (data.links.length) {
      sh.add(13, []);
      data.links.forEach((l) => {
        const cells = line(null, { patch: l.patch, colour: l.colour, source: l.source, mic: l.mic, position: l.position, cable: l.cable, note: l.note });
        cells[0] = null;
        cells[1] = null;
        sh.add(13, cells);
      });
    }
    sh.area = `A1:J${sh.rows.length}`;
    sh.onePage = true;
    sh.centred = true;
    sh.view = 'pageLayout';
    sh.margins = { l: 0.25, r: 0.25, t: 0.2, b: 0.2 };
    return sh;
  }

  /* ----------------------------------------------------- the stage box layout */

  const BOX_COLS = [12.8, 17.8, 10, 12.8, 17.8];

  function boxTables(data) {
    const tables = data.boxes.map((b) => {
      const on = data.rows.filter((r) => r.box === b.id);
      const ways = Math.max(b.ways, ...on.map((r) => r.socket || 0));
      const lines = [];
      for (let s = 1; s <= ways; s++) lines.push([`${b.name}-${s}`, on.filter((r) => r.socket === s).map((r) => r.source).join(' / ')]);
      return { name: b.name, colour: b.colour, note: b.note, lines };
    });
    if (data.homeruns.length) tables.push({ name: 'HOMERUNS', colour: '', note: '', lines: data.homeruns.map((h) => [h.label, h.source]), fill: true });
    return tables;
  }

  function boxSheet(data) {
    const sh = sheetMaker('Stage Box Patch', BOX_COLS);
    const who = (data.artist || data.title || '').toUpperCase();
    sh.add(13);
    const t = sh.add(20, [{ v: who ? `STAGE BOX LAYOUT - ${who}` : 'STAGE BOX LAYOUT', b: true, size: 14, align: 'center', valign: 'center' }, null, null, null, null]);
    sh.merges.push(`A${t + 1}:E${t + 1}`);
    sh.add(13);

    // the rows of one table: its name, the headings, then a socket per line
    const block = (tb, height) => {
      if (!tb) return [];
      const lines = tb.lines.slice();
      // the home runs run on, empty, to the bottom of the table beside them
      if (tb.fill) while (lines.length < height) lines.push(['', '']);
      const out = [
        [
          { v: tb.name, b: true, align: 'center', border: { l: M, r: M, t: M }, ...paint(tb.colour) },
          { v: tb.note || null, shrink: true, border: { r: M, t: M } },
        ],
        ['Channel', 'Input'].map((v) => ({ v, b: true, align: 'center', border: { l: M, r: M, t: M, b: M } })),
      ];
      lines.forEach(([label, source], i) => {
        const edge = { l: M, r: M, t: T, b: i === lines.length - 1 ? M : T };
        out.push([
          { v: label || null, b: true, align: 'center', border: edge, ...paint(tb.colour) },
          { v: source || null, shrink: true, border: edge },
        ]);
      });
      return out;
    };
    // two tables across; a new page rather than a table cut in half
    const PAGE = 842 - 2 * 54; // A4 points inside 0.75 in margins
    let used = 13 + 20 + 13;
    sh.breaks = [];
    const tables = boxTables(data);
    for (let i = 0; i < tables.length; i += 2) {
      const height = Math.max(tables[i].lines.length, tables[i + 1] ? tables[i + 1].lines.length : 0);
      const L = block(tables[i], height), R = block(tables[i + 1], height);
      const n = Math.max(L.length, R.length);
      if (used + n * 13 > PAGE && used > 46) {
        sh.breaks.push(sh.rows.length);
        used = 0;
      }
      for (let r = 0; r < n; r++) {
        const l = L[r] || [null, null], right = R[r] || [null, null];
        sh.add(13, [l[0], l[1], null, right[0], right[1]]);
      }
      sh.add(13);
      used += (n + 1) * 13;
    }
    sh.centred = true;
    sh.margins = { l: 0.7, r: 0.7, t: 0.75, b: 0.75 };
    return sh;
  }

  /* ----------------------------------------------------------- the pictures */

  // the logo as a PNG (any picture type you uploaded), with its size
  function pngOf(src) {
    if (!src || !/^data:image\//.test(src)) return Promise.resolve(null);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 600, h = img.naturalHeight || 300;
        const k = Math.min(1, 900 / w, 450 / h);
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k));
        c.height = Math.max(1, Math.round(h * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL('image/png');
        const bin = atob(url.slice(url.indexOf(',') + 1));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        resolve({ data: bytes, url, w: c.width, h: c.height });
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  // data.parts { list, boxes } can leave out the channel list or the box patch
  async function sheets(data) {
    const want = data.parts || {};
    const logo = await pngOf(data.logo);
    const list = want.list === false ? [] : [listSheet(data, logo)];
    if (want.boxes !== false && (data.boxes.length || data.homeruns.length)) list.push(boxSheet(data));
    return list.length ? list : [listSheet(data, logo)];
  }

  // add the sheets as pages to a PDF measured in points (the Show Pack), and
  // say how many pages that will be
  async function append(doc, data, foot) {
    (await sheets(data)).forEach((sh) => drawSheet(doc, sh, false, foot));
  }
  const pageCount = async (data) => (await sheets(data)).reduce((n, sh) => n + 1 + (sh.breaks || []).length, 0);

  async function xlsx(data) {
    return SP.xlsxWrite(await sheets(data), { font: 'Arial', size: 10 });
  }

  /* -------------------------------------------------------------- the PDF */

  // the built-in PDF fonts only know the Western European letters
  const WIN = /^[\x20-\x7e\xa0-\xff\u20ac\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u2122]$/;
  const plainText = (v) =>
    Array.from(String(v)).map((ch) => {
      if (WIN.test(ch)) return ch;
      const base = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (WIN.test(base)) return base;
      return { '\u0142': 'l', '\u0141': 'L', '\u0111': 'd', '\u2192': '->', '\u2190': '<-', '\n': ' ' }[ch] || '?';
    }).join('');

  const rgb = (hex) => [0, 2, 4].map((k) => parseInt(hex.substr(k, 2), 16));
  const colName = (i) => String.fromCharCode(65 + i);
  const refOf = (ref) => ({ c: ref.charCodeAt(0) - 65, r: +ref.slice(1) - 1 });

  // one sheet onto A4 pages, the way the spreadsheet prints
  // foot: millimetres to leave clear at the bottom of a page (the Show Pack's logo)
  function drawSheet(doc, sh, first, foot = 0) {
    const PW = 595.28, PH = 841.89;
    const set = sh.margins || { l: 0.5, r: 0.5, t: 0.6, b: 0.6 };
    const m = sh.onePage && foot ? { ...set, b: Math.max(set.b, foot / 25.4) } : set;
    const left = m.l * 72, top = m.t * 72, availW = PW - (m.l + m.r) * 72, availH = PH - (m.t + m.b) * 72;
    const colW = sh.widths.map((w) => colPx(w) * 0.75);
    const rowH = sh.rows.map((_, r) => sh.heights[r] || 13);
    const totalW = colW.reduce((a, b) => a + b, 0), totalH = rowH.reduce((a, b) => a + b, 0);
    const k = Math.min(1, availW / totalW, sh.onePage ? availH / totalH : 1);
    const x0 = left + (sh.centred ? (availW - totalW * k) / 2 : 0);
    const xs = colW.reduce((list, w) => list.concat(list[list.length - 1] + w * k), [x0]);

    // merged cells: the first takes the space, the rest are skipped
    const merged = new Map();
    (sh.merges || []).forEach((range) => {
      const [a, b] = range.split(':').map(refOf);
      for (let r = a.r; r <= b.r; r++) for (let c = a.c; c <= b.c; c++) merged.set(colName(c) + r, r === a.r && c === a.c ? { c1: b.c, r1: b.r } : false);
    });

    const starts = [0, ...(sh.breaks || [])];
    starts.forEach((from, p) => {
      if (!first || p) doc.addPage('a4', 'portrait');
      const to = starts[p + 1] || sh.rows.length;
      const ys = [top];
      for (let r = from; r < to; r++) ys.push(ys[ys.length - 1] + rowH[r] * k);
      const cells = [];
      for (let r = from; r < to; r++) {
        (sh.rows[r] || []).forEach((cell, c) => {
          if (!cell) return;
          const span = merged.get(colName(c) + r);
          const c1 = span ? span.c1 : c, r1 = span ? Math.min(span.r1, to - 1) : r;
          const box = { x: xs[c], y: ys[r - from], w: xs[c1 + 1] - xs[c], h: ys[r1 - from + 1] - ys[r - from] };
          cells.push({ cell, c, r, box, covered: span === false, merged: !!span });
        });
      }
      // fills, then borders (thin under medium), then the writing
      cells.forEach(({ cell, box, covered }) => {
        if (!cell.fill || covered) return;
        doc.setFillColor(...rgb(cell.fill));
        doc.rect(box.x, box.y, box.w, box.h, 'F');
      });
      const edges = [];
      cells.forEach(({ cell, c, r }) => {
        const b = cell.border;
        if (!b) return;
        // each cell draws its own sides, merged or not
        const x = xs[c], y = ys[r - from], w = xs[c + 1] - x, h = ys[r - from + 1] - y;
        if (b.t) edges.push([b.t, x, y, x + w, y]);
        if (b.b) edges.push([b.b, x, y + h, x + w, y + h]);
        if (b.l) edges.push([b.l, x, y, x, y + h]);
        if (b.r) edges.push([b.r, x + w, y, x + w, y + h]);
      });
      doc.setDrawColor(0, 0, 0);
      [T, M].forEach((weight) => {
        doc.setLineWidth((weight === M ? 1.4 : 0.6) * k);
        edges.filter((e) => e[0] === weight).forEach(([, x1, y1, x2, y2]) => doc.line(x1, y1, x2, y2));
      });
      cells.forEach(({ cell, box, covered }) => {
        if (covered || cell.v === null || cell.v === undefined || cell.v === '') return;
        const text = plainText(cell.v);
        let size = (cell.size || 10) * k;
        doc.setFont('helvetica', cell.b ? 'bold' : 'normal');
        doc.setFontSize(size);
        doc.setTextColor(...rgb(cell.color || INK));
        const turned = cell.rotate === 180;
        const room = (turned ? box.h : box.w) - 3 * k;
        let out = text;
        let tw = doc.getTextWidth(out);
        if (tw > room) {
          size = Math.max(size * 0.6, (size * room) / tw);
          doc.setFontSize(size);
          tw = doc.getTextWidth(out);
          while (tw > room && out.length > 2) {
            out = out.slice(0, -2) + '\u2026';
            tw = doc.getTextWidth(out);
          }
        }
        const align = cell.align || (typeof cell.v === 'number' ? 'right' : 'left');
        if (turned) {
          // reading downwards, as Excel's 180 degrees
          doc.text(out, box.x + box.w / 2 - size * 0.35, box.y + (box.h - tw) / 2, { angle: -90 });
          return;
        }
        const x = align === 'center' ? box.x + (box.w - tw) / 2 : align === 'right' ? box.x + box.w - tw - 1.8 * k : box.x + 1.8 * k;
        const y = cell.valign === 'center' ? box.y + box.h / 2 + size * 0.36 : box.y + box.h - 2.8 * k;
        doc.text(out, x, y);
      });
      if (p === 0) {
        (sh.images || []).forEach((im) => {
          // the same offsets as the spreadsheet, in points
          const x = xs[im.col] + im.colOff * 0.75 * k, y = ys[im.row] + im.rowOff * 0.75 * k;
          doc.addImage(im.url, 'PNG', x, y, im.w * 0.75 * k, im.h * 0.75 * k);
        });
      }
    });
  }

  async function pdf(data) {
    await SP.loadPdf();
    const list = await sheets(data);
    const { jsPDF } = root.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait', compress: true });
    list.forEach((sh, i) => drawSheet(doc, sh, i === 0));
    doc.setProperties({ title: [data.artist, data.title, data.parts && data.parts.list === false ? 'Patch List' : 'Channel List'].filter(Boolean).join(' - '), creator: 'Stage Plot Builder' });
    return doc.output('blob');
  }

  SP.patchSheet = { sheets, xlsx, pdf, append, pageCount };
})(typeof window !== 'undefined' ? window : globalThis);
