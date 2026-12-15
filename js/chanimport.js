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
    ch: /^(ch|chan|channel|input|inp|in|#|no|num|number|ch\s*no|ch\s*#|input\s*no)\.?$/i,
    name: /^(name|source|instrument|inst|item|description|desc|label|channel name|input name|what)/i,
    pos: /^(position|pos|location|loc|where|area|stage pos)/i,
    phantom: /^(48\s*v|phantom|\+48|p48|48)$/i,
    mic: /(mic|^di$|d\.i|transducer|pickup|model)/i,
    stand: /stand/i,
    box: /(box|^sat|satellite|stage\s*rack|rack|snake|split|^sub|^sb$|stage\s*input)/i,
    patch: /(patch|socket|port|^line$|input\s*on\s*box|box\s*ch|box\s*input|stage\s*ch)/i,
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
  function splitPatch(v) {
    const s = String(v || '').trim();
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
    rows = rows.map((r) => r.map((c) => (c == null ? '' : String(c).trim()))).filter((r) => r.some((c) => c));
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
    const get = (r, k) => (map[k] === undefined ? '' : r[map[k]] || '');
    const channels = [];
    rows.slice(start).forEach((r) => {
      const name = get(r, 'name');
      if (!name) return;
      let box = '', patch = null;
      const pv = get(r, 'patch'), bv = get(r, 'box');
      const sp = splitPatch(pv) || splitPatch(bv);
      if (sp) { box = boxName(sp.box); patch = sp.patch; }
      else {
        if (bv) box = boxName(bv);
        if (/^\d+$/.test(pv)) patch = +pv;
      }
      const chn = parseInt(get(r, 'ch'), 10);
      const ph = get(r, 'phantom');
      const notes = [ph && !/^(no|n|-|0|off)$/i.test(ph) ? '48V' : '', get(r, 'notes')].filter(Boolean).join(' · ');
      channels.push({ ch: isNaN(chn) ? null : chn, name, mic: get(r, 'mic'), stand: get(r, 'stand'), notes, pos: get(r, 'pos'), box, patch, colour: colourOf(get(r, 'colour')) || (box ? colourOf(box) : null), colourName: get(r, 'colour') });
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
      if (!b) { b = { name: c.box, n: 0, top: 0, colours: {} }; boxes.push(b); }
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
    return { channels, boxes, map, header: !!head };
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
        lines.push(cells.filter((c) => c.s));
      });
    }
    if (lines.length < 2) throw new Error('That PDF has no readable text: it looks like a photo or a scan. Use a PDF saved from Excel, Numbers or Word, or the spreadsheet itself.');
    const asText = lines.map((l) => l.map((c) => c.s));
    const head = findHeader(asText);
    if (!head) return asText;
    // column edges from the header, each column runs from halfway between headings
    const hc = lines[head.idx];
    const starts = hc.map((c) => c.x);
    const edges = starts.map((x, i) => (i === 0 ? -Infinity : (hc[i - 1].x2 + x) / 2));
    const headTxt = asText[head.idx].join('|').toLowerCase();
    const out = [asText[head.idx]];
    lines.slice(head.idx + 1).forEach((l, k) => {
      if (asText[head.idx + 1 + k].join('|').toLowerCase() === headTxt) return; // header repeated on the next page
      const row = hc.map(() => '');
      l.forEach((c) => {
        // a cell belongs to the column whose span it overlaps most
        let best = 0, bo = -Infinity;
        hc.forEach((h, i) => {
          const lo = edges[i], hi = i + 1 < hc.length ? edges[i + 1] : Infinity;
          const o = Math.min(c.x2, hi) - Math.max(c.x, lo);
          if (o > bo) { bo = o; best = i; }
        });
        row[best] = row[best] ? row[best] + ' ' + c.s : c.s;
      });
      out.push(row);
    });
    return out;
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
      const wb = X.read(await file.arrayBuffer(), { type: 'array' });
      // pick the sheet that looks most like a channel list
      let best = null;
      wb.SheetNames.forEach((sn) => {
        const rows = X.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: false, defval: '' });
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
  SP.chanImport = { readFile, interpret, parseDelimited, colourOf, loadPdf, colourName };
})();
