/* Channel list import: reads a CSV / TSV / text / Excel channel list and works
   out channel names, satellite stage boxes, patch points and colours.
   Plain rules, no AI: header words are matched, then the values cleaned up. */
(function () {
  const SP = (window.SP = window.SP || {});

  const COLOURS = {
    red: '#d23c2f', orange: '#e8892c', amber: '#e8a92c', yellow: '#e6c82e', green: '#3f9b4b', lime: '#8cc63f',
    cyan: '#2fb3c9', teal: '#2a8f8f', blue: '#2f6fd2', navy: '#24407a', purple: '#7d4bc2', violet: '#8a5cd0',
    magenta: '#c43c9c', pink: '#e47aa8', white: '#f4f4f4', grey: '#8a8a8a', gray: '#8a8a8a', silver: '#b8b8b8',
    black: '#222222', brown: '#7a4f2e', gold: '#c9a23a',
  };
  const BOX_SIZES = [8, 12, 16, 24, 32, 48];

  function colourOf(v) {
    if (!v) return null;
    const s = String(v).trim().toLowerCase();
    if (/^#?[0-9a-f]{6}$/.test(s)) return '#' + s.replace('#', '');
    if (/^#?[0-9a-f]{3}$/.test(s)) return '#' + s.replace('#', '').split('').map((c) => c + c).join('');
    const w = s.replace(/^(light|lt|dark|dk|pale|bright)\s*/, '');
    const k = Object.keys(COLOURS).find((n) => w === n || w.startsWith(n));
    return k ? COLOURS[k] : null;
  }

  // CSV / TSV / semicolon, quotes allowed
  function parseDelimited(text) {
    const first = text.split(/\r?\n/).slice(0, 10).join('\n');
    const count = (ch) => (first.match(new RegExp(ch === '\t' ? '\\t' : '\\' + ch, 'g')) || []).length;
    const delim = ['\t', ',', ';', '|'].sort((a, b) => count(b) - count(a))[0];
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"' && cell === '') q = true;
      else if (c === delim) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  const HEAD = {
    ch: /^(ch|chan|channel|input|inp|in|#|no|num|number|ch\s*no|ch\s*#|input\s*no|split|line)\.?$/i,
    name: /^(name|source|instrument|inst|item|description|desc|label|channel name|input name|what)/i,
    pos: /^(position|pos|location|loc|where|area|stage pos)/i,
    phantom: /^(48\s*v|phantom|\+48|p48|48)$/i,
    mic: /(mic|^di$|d\.i|transducer|pickup|model)/i,
    stand: /stand/i,
    box: /(box|^sat|satellite|stage\s*rack|rack|snake|^sub|^sb$|stage\s*input)/i,
    patch: /(patch|socket|port|input\s*on\s*box|box\s*ch|box\s*input|stage\s*ch)/i,
    colour: /colou?r/i,
    notes: /(note|comment|remark|insert)/i,
  };

  function findHeader(rows) {
    let best = { score: 0, idx: -1, map: null };
    rows.slice(0, 15).forEach((r, idx) => {
      const map = {};
      let score = 0;
      r.forEach((cell, ci) => {
        const t = String(cell || '').trim();
        if (!t || t.length > 30) return;
        // order matters: patch before box, ch last-ish
        for (const k of ['phantom', 'colour', 'stand', 'pos', 'patch', 'box', 'mic', 'notes', 'name', 'ch']) {
          if (map[k] === undefined && HEAD[k].test(t)) { map[k] = ci; score++; break; }
        }
      });
      if (score > best.score) best = { score, idx, map };
    });
    return best.score >= 2 ? best : null;
  }

  // "SB1-03", "A.12", "Sat 2 / 7", "2:5" -> box + socket
  function splitPatch(v, patchCol) {
    const s = String(v || '').trim();
    // in a Patch column, a letter and a number is a box and a socket ("B 8", "G12")
    const short = patchCol && /^([A-Za-z])\s*(\d{1,2})$/.exec(s);
    if (short) return { box: short[1].toUpperCase(), patch: +short[2] };
    // "Red 1", "Sat 2 / 7", "A.12", "SB1-03"
    const m = /^(.*?[A-Za-z0-9])\s*[-./:]\s*(\d{1,2})$/.exec(s) || /^([A-Za-z][A-Za-z ]*?[A-Za-z])\s+(\d{1,2})$/.exec(s);
    if (m && !/^\d+$/.test(s)) return { box: m[1].trim(), patch: +m[2] };
    return null;
  }
  function boxName(v) {
    let s = String(v || '').trim();
    if (!s) return '';
    if (/^\d+$/.test(s)) return 'SB' + +s;
    const m = /^(?:sat(?:ellite)?|box|stage\s*box|sb|rack)\s*#?\s*([0-9]+|[a-z])$/i.exec(s);
    if (m) return 'SB' + m[1].toUpperCase();
    // a colour-coded box ("Red", "Light Blue") keeps its colour name
    if (colourOf(s) && /^[a-z ]+$/i.test(s)) return s.replace(/\b[a-z]/g, (c) => c.toUpperCase()).slice(0, 12);
    return s.toUpperCase().slice(0, 10);
  }

  function interpret(rows) {
    rows = rows.map((r) => {
      const out = r.map((c) => (c == null ? '' : String(c).trim()));
      out.fills = r.fills; // cell colours, from a spreadsheet
      return out;
    }).filter((r) => r.some((c) => c));
    if (!rows.length) return { channels: [], boxes: [], warn: 'The file looks empty.' };
    let head = findHeader(rows);
    let map, start;
    if (head) { map = head.map; start = head.idx + 1; }
    else {
      // no header: number then name, if the first column is mostly numbers
      const nums = rows.filter((r) => /^\d+$/.test(r[0])).length;
      map = nums > rows.length / 2 ? { ch: 0, name: 1 } : { name: 0 };
      start = 0;
    }
    if (map.name === undefined) {
      // take the first column that is mostly words
      const cols = rows[start] ? rows[start].length : 0;
      for (let c = 0; c < cols; c++) {
        if (Object.values(map).includes(c)) continue;
        const words = rows.slice(start).filter((r) => /[a-z]/i.test(r[c] || '')).length;
        if (words > (rows.length - start) / 2) { map.name = c; break; }
      }
    }
    // no channel column: the first column of mostly rising whole numbers
    if (map.ch === undefined) {
      const cols = rows[start] ? rows[start].length : 0;
      for (let c = 0; c < cols; c++) {
        if (Object.values(map).includes(c)) continue;
        const v = rows.slice(start).map((r) => r[c]).filter((x) => x !== '');
        if (v.length > 3 && v.filter((x) => /^\d{1,3}$/.test(x)).length > v.length * 0.9) { map.ch = c; break; }
      }
    }
    const grid = gridColumns(rows, start, map, head ? rows[head.idx] : null);
    const get = (r, k) => (map[k] === undefined ? '' : r[map[k]] || '');
    const channels = [];
    rows.slice(start).forEach((r) => {
      const name = get(r, 'name');
      if (!name) return;
      // the multi lines under our own patch sheet are not inputs
      if (/^box link$/i.test(name) && isNaN(parseInt(get(r, 'ch'), 10))) return;
      let box = '', patch = null, colour = null, home = false;
      const g = grid.find((col) => /^\d{1,2}$/.test(r[col.i] || ''));
      if (g) { box = g.name; patch = +r[g.i]; colour = g.colour; }
      else if (!grid.length) {
        const pv = get(r, 'patch'), bv = get(r, 'box');
        // "HOME RUN", or a hard wire ("H/W 1"), goes past the stage boxes
        const RUN = /^(home\s*-?\s*run|h\/w\s*\d*)$/i;
        home = RUN.test(pv) || RUN.test(bv);
        const sp = home ? null : splitPatch(pv, true) || splitPatch(bv);
        if (sp) { box = boxName(sp.box); patch = sp.patch; }
        else if (!home) {
          if (bv) box = boxName(bv);
          if (/^\d+$/.test(pv)) patch = +pv;
        }
      }
      const chn = parseInt(get(r, 'ch'), 10);
      const ph = get(r, 'phantom');
      const gridText = grid.map((col) => r[col.i] || '').filter((v) => v && !/^\d{1,2}$/.test(v) && v.length > 3).join(' ');
      const notes = [ph && !/^(no|n|-|0|off)$/i.test(ph) ? '48V' : '', get(r, 'notes'), gridText].filter(Boolean).join(' · ');
      const unused = /\b(unused|not used|spare|may go away|tbc|n\/a)\b/i.test(name + ' ' + get(r, 'notes'));
      // the colour behind the patch label is the box's colour (unless the whole
      // line is shaded, or it is only white)
      const fill = (k) => (r.fills && map[k] !== undefined && r.fills[map[k]]) || '';
      const at = map.patch !== undefined ? 'patch' : 'box';
      const paint = box && fill(at) !== fill('name') && !/^f{6}$/i.test(fill(at)) ? colourOf(fill(at)) : null;
      channels.push({ ch: isNaN(chn) ? null : chn, name, mic: get(r, 'mic'), stand: get(r, 'stand'), notes, pos: get(r, 'pos'), box, patch, home, colour: colour || colourOf(get(r, 'colour')) || paint || (box ? colourOf(box) : null), colourName: get(r, 'colour'), unused });
    });
    channels.sort((a, b) => (a.ch == null || b.ch == null ? 0 : a.ch - b.ch));
    // keep the file's channel numbers: fill gaps with spares, drop spares at the end
    const SPARE = /^(spare|unused|n\/?a|-+)(\s*\d+)?$/i;
    for (let i = 1; i < channels.length; i++) {
      const p = channels[i - 1].ch, c = channels[i].ch;
      if (p != null && c != null && c - p > 1 && c - p < 64) channels.splice(i, 0, { ch: p + 1, name: 'Spare', mic: '', stand: '', notes: '', box: '', patch: null, colour: null });
    }
    while (channels.length && SPARE.test(channels[channels.length - 1].name)) channels.pop();
    // boxes in first-seen order, sized to fit
    const boxes = [];
    channels.forEach((c) => {
      if (!c.box) return;
      let b = boxes.find((x) => x.name === c.box);
      if (!b) { const gc = grid.find((x) => x.name === c.box); b = { name: c.box, n: 0, top: 0, colours: {}, area: gc ? gc.area : '' }; boxes.push(b); }
      b.n++;
      if (c.patch) b.top = Math.max(b.top, c.patch);
      if (c.colour) b.colours[c.colour] = (b.colours[c.colour] || 0) + 1;
    });
    boxes.forEach((b) => {
      const need = Math.max(b.n, b.top);
      b.ch = BOX_SIZES.find((s) => s >= need) || 48;
      const top = Object.entries(b.colours).sort((p, q) => q[1] - p[1])[0];
      b.colour = top ? top[0] : colourOf(b.name);
    });
    // a patch grid lists its boxes left to right; keep that order
    if (grid.length) boxes.sort((p, q) => grid.findIndex((g) => g.name === p.name) - grid.findIndex((g) => g.name === q.name));
    return { channels, boxes, map, header: !!head, grid: grid.length > 0 };
  }

  // A patch grid: one column per stage box (headed with its colour and/or
  // where it lives, e.g. "Drum riser · brown", "RF", "Video"), with the socket
  // number written in the box's column on each channel's row.
  function gridColumns(rows, start, map, headRow) {
    if (!headRow) return [];
    const used = new Set(Object.values(map));
    const data = rows.slice(start);
    const cols = [];
    headRow.forEach((h, i) => {
      if (used.has(i) || !h) return;
      const v = data.map((r) => r[i] || '').filter(Boolean);
      const ints = v.filter((x) => /^\d{1,2}$/.test(x)).length;
      const short = v.filter((x) => !/^\d{1,2}$/.test(x) && x.length <= 3).length;
      const colWord = String(h).split(/[^a-z]+/i).find((w) => w.length > 2 && colourOf(w));
      cols.push({ i, h: String(h), ints, share: ints / Math.max(1, ints + short), colWord });
    });
    const isGrid = (c) => c.ints >= 2 && c.share >= 0.6;
    const coloured = cols.filter((c) => c.colWord && isGrid(c));
    if (coloured.length < 2) return [];
    // plain columns sitting among / beside the coloured ones (RF, Video) belong too
    const lo = Math.min(...coloured.map((c) => c.i)), hi = Math.max(...coloured.map((c) => c.i));
    const out = cols.filter((c) => isGrid(c) && (c.colWord || (c.i >= lo - 2 && c.i <= hi + 3)));
    const seen = {};
    return out.map((c) => {
      const words = c.h.replace(/\s+/g, ' ').trim();
      let name = c.colWord ? c.colWord[0].toUpperCase() + c.colWord.slice(1).toLowerCase() : words.split(' ').map((w) => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join(' ');
      seen[name] = (seen[name] || 0) + 1;
      if (seen[name] > 1) name += ' ' + seen[name];
      const area = c.colWord ? words.replace(new RegExp('\\b' + c.colWord + '\\b', 'i'), '').replace(/\s+/g, ' ').trim() : '';
      return { i: c.i, name: name.slice(0, 14), colour: c.colWord ? colourOf(c.colWord) : null, area: area.replace(/\b([A-Z])([A-Z]+)\b/g, (m, a, b) => a + b.toLowerCase()) };
    });
  }

  let xlsxLoading = null;
  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (!xlsxLoading)
      xlsxLoading = new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'vendor/xlsx.mini.min.js';
        s.onload = () => ok(window.XLSX);
        s.onerror = () => no(new Error('Could not load the Excel reader'));
        document.head.appendChild(s);
      });
    return xlsxLoading;
  }


  let pdfLoading = null;
  function loadPdf() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!pdfLoading)
      pdfLoading = new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'vendor/pdf.min.js';
        s.onload = () => {
          const lib = window.pdfjsLib;
          lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.js', document.baseURI).href;
          ok(lib);
        };
        s.onerror = () => no(new Error('Could not load the PDF reader'));
        document.head.appendChild(s);
      });
    return pdfLoading;
  }

  // Turn the text on each PDF page into table rows: group words into lines by
  // height on the page, join words that sit close together into cells, then
  // line the cells up under the header row's columns.
  async function pdfRows(file) {
    const lib = await loadPdf();
    const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
    const lines = [];
    for (let pn = 1; pn <= Math.min(doc.numPages, 20); pn++) {
      const page = await doc.getPage(pn);
      const tc = await page.getTextContent();
      const items = tc.items
        .filter((t) => t.str && t.str.trim())
        .map((t) => ({ s: t.str, x: t.transform[4], y: t.transform[5], w: t.width, h: Math.abs(t.transform[3]) || 8 }));
      items.sort((a, b) => b.y - a.y || a.x - b.x);
      const pl = [];
      items.forEach((it) => {
        const l = pl.find((L) => Math.abs(L.y - it.y) < Math.max(2, it.h * 0.45));
        if (l) l.items.push(it);
        else pl.push({ y: it.y, items: [it] });
      });
      pl.sort((a, b) => b.y - a.y);
      pl.forEach((L) => {
        L.items.sort((a, b) => a.x - b.x);
        const cells = [];
        L.items.forEach((it) => {
          const c = cells[cells.length - 1];
          const gap = c ? it.x - (c.x2) : Infinity;
          if (c && gap < it.h * 0.4) { c.s += (gap > it.h * 0.15 ? ' ' : '') + it.s; c.x2 = it.x + it.w; }
          else cells.push({ s: it.s, x: it.x, x2: it.x + it.w });
        });
        cells.forEach((c) => (c.s = c.s.replace(/\s+/g, ' ').trim()));
        const row = cells.filter((c) => c.s);
        row.y = L.y - pn * 10000;
        row.words = L.items.map((it) => ({ s: it.s.trim(), x: it.x, x2: it.x + it.w })).filter((w) => w.s);
        lines.push(row);
      });
    }
    if (lines.length < 2) throw new Error('That PDF has no readable text: it looks like a photo or a scan. Use a PDF saved from Excel, Numbers or Word, or the spreadsheet itself.');
    const asText = lines.map((l) => l.map((c) => c.s));
    const head = findHeader(asText);
    if (!head) return asText;
    // headings often sit on two or three lines ("Drum / riser / brown"):
    // gather the lines around the heading line that aren't data rows, and
    // stack their words into columns; a heading spanning several columns
    // ("Sub box plan area") is left out
    const isData = (l) => l.length && /^\d{1,3}$/.test(l[0].s) && l.length > 2;
    let h1 = head.idx, h2 = head.idx;
    while (h1 > 0 && head.idx - h1 < 4 && !isData(lines[h1 - 1]) && lines[h1 - 1].length > 1 && Math.abs(lines[h1 - 1].y - lines[head.idx].y) < 30) h1--;
    while (h2 + 1 < lines.length && h2 - head.idx < 4 && !isData(lines[h2 + 1]) && lines[h2 + 1].length > 1 && Math.abs(lines[h2 + 1].y - lines[head.idx].y) < 30) h2++;
    let hc = lines[head.idx];
    if (h2 > h1) {
      const cells = [];
      for (let k = h1; k <= h2; k++) lines[k].forEach((c) => cells.push({ ...c, line: k }));
      cells.sort((a, b) => a.x2 - a.x - (b.x2 - b.x));
      const colsH = [];
      const ov = (a, b) => Math.min(a.x2, b.x2) - Math.max(a.x, b.x) > -0.5;
      cells.forEach((c) => {
        const hits = colsH.filter((k) => ov(k, c));
        if (hits.length > 1) return;
        if (hits.length === 1) { const k = hits[0]; k.parts.push(c); k.x = Math.min(k.x, c.x); k.x2 = Math.max(k.x2, c.x2); }
        else colsH.push({ x: c.x, x2: c.x2, parts: [c] });
      });
      colsH.sort((a, b) => a.x - b.x);
      hc = colsH.map((k) => ({ x: k.x, x2: k.x2, s: k.parts.sort((a, b) => a.line - b.line).map((p) => p.s).join(' ') }));
      asText.splice(h1, h2 - h1 + 1, hc.map((c) => c.s));
      lines.splice(h1, h2 - h1 + 1, hc);
      head.idx = h1;
    }
    // column edges from the header, each column runs from halfway between headings
    const starts = hc.map((c) => c.x);
    const edges = starts.map((x, i) => (i === 0 ? -Infinity : (hc[i - 1].x2 + x) / 2));
    const headTxt = asText[head.idx].join('|').toLowerCase();
    const out = [asText[head.idx]];
    // a word belongs to the column whose span it overlaps most...
    const colOf = (c) => {
      let best = 0, bo = -Infinity;
      hc.forEach((h, i) => {
        const lo = edges[i], hi = i + 1 < hc.length ? edges[i + 1] : Infinity;
        const o = Math.min(c.x2, hi) - Math.max(c.x, lo);
        if (o > bo) { bo = o; best = i; }
      });
      return best;
    };
    const body = lines.slice(head.idx + 1).filter((l, k) => asText[head.idx + 1 + k].join('|').toLowerCase() !== headTxt); // header repeated on the next page
    // ...unless it starts exactly where most of a column's words start
    // (left-aligned text under a centred heading)
    const starts2 = hc.map(() => ({}));
    body.forEach((l) => (l.words || l).forEach((c) => { const k = Math.round(c.x * 2) / 2; const m = starts2[colOf(c)]; m[k] = (m[k] || 0) + 1; }));
    const anchors = starts2.map((m) => {
      const tot = Object.values(m).reduce((a, b) => a + b, 0);
      const top = Object.entries(m).sort((a, b) => b[1] - a[1])[0];
      return top && top[1] >= 3 && top[1] >= tot * 0.4 ? +top[0] : null;
    });
    body.forEach((l) => {
      const row = hc.map(() => '');
      // place each word on its own, so words that print close together
      // ("17.5 Audix D6") still land in their own columns
      (l.words || l).forEach((c) => {
        let best = colOf(c);
        let ad = 1.01;
        anchors.forEach((a, i) => { if (a != null && Math.abs(c.x - a) < ad) { ad = Math.abs(c.x - a); best = i; } });
        row[best] = row[best] ? row[best] + ' ' + c.s : c.s;
      });
      row.forEach((v, i) => (row[i] = v.replace(/\s+/g, ' ').trim()));
      out.push(row);
    });
    return out;
  }

  // hang each row's solid cell colours on it
  function addFills(X, ws, rows) {
    const from = X.utils.decode_range(ws['!ref']).s;
    rows.forEach((row, i) => {
      row.fills = row.map((v, j) => {
        const cell = ws[X.utils.encode_cell({ r: from.r + i, c: from.c + j })];
        const st = cell && cell.s;
        return (st && st.patternType === 'solid' && st.fgColor && st.fgColor.rgb && String(st.fgColor.rgb).slice(-6)) || '';
      });
    });
  }

  async function readFile(file) {
    const name = (file.name || '').toLowerCase();
    if (/\.pdf$/.test(name) || file.type === 'application/pdf') {
      const r = interpret(await pdfRows(file));
      if (!r.header) r.warn = 'No column headings found in the PDF, so names were guessed.';
      return r;
    }
    if (/\.(jpe?g|png|heic|heif|gif|webp|tiff?|bmp)$/.test(name) || /^image\//.test(file.type)) throw new Error('Photos and scans can\'t be read. Upload a PDF saved from Excel, Numbers or Word, or the spreadsheet itself (Excel or CSV).');
    if (/\.(xlsx|xlsm|xls|ods|numbers)$/.test(name)) {
      const X = await loadXlsx();
      const wb = X.read(await file.arrayBuffer(), { type: 'array', cellStyles: true });
      // pick the sheet that looks most like a channel list
      let best = null;
      wb.SheetNames.forEach((sn) => {
        const ws = wb.Sheets[sn];
        const rows = X.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
        if (ws['!ref']) addFills(X, ws, rows);
        const r = interpret(rows);
        const score = r.channels.length + (r.header ? 20 : 0);
        if (!best || score > best.score) best = { score, r, sheet: sn };
      });
      return best ? { ...best.r, sheet: best.sheet } : { channels: [], boxes: [] };
    }
    return interpret(parseDelimited(await file.text()));
  }

  // nearest named colour for a hex value ("#e8892c" -> "Orange")
  function colourName(hex) {
    const n = parseInt(String(hex).slice(1), 16);
    const rgb = [n >> 16, (n >> 8) & 255, n & 255];
    const names = { Red: [230, 30, 30], Orange: [240, 140, 40], Yellow: [250, 230, 30], Green: [60, 170, 70], Blue: [40, 110, 210], 'Lt Blue': [30, 180, 240], Purple: [130, 70, 190], Pink: [240, 120, 180], Brown: [150, 95, 20], White: [245, 245, 245], Grey: [140, 140, 140] };
    let best = 'Box', bd = Infinity;
    Object.entries(names).forEach(([k, c]) => { const d = (c[0] - rgb[0]) ** 2 + (c[1] - rgb[1]) ** 2 + (c[2] - rgb[2]) ** 2; if (d < bd) { bd = d; best = k; } });
    return best;
  }
  SP.chanImport = { readFile, interpret, parseDelimited, colourOf, loadPdf, colourName, pdfRows };
})();
