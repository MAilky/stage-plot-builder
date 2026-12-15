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
    name: /^(name|source|instrument|inst|description|desc|label|channel name|input name|what)/i,
    mic: /(mic|^di$|d\.i|transducer|pickup|model)/i,
    stand: /stand/i,
    box: /(box|^sat|satellite|stage\s*rack|rack|snake|split|sub|location|^loc|^sb$|stage\s*input)/i,
    patch: /(patch|socket|port|^line$|input\s*on\s*box|box\s*ch|box\s*input|stage\s*ch)/i,
    colour: /colou?r/i,
    notes: /(note|comment|remark|insert|phantom|48v)/i,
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
        for (const k of ['colour', 'stand', 'patch', 'box', 'mic', 'notes', 'name', 'ch']) {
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
    const m = /^(.*?[A-Za-z0-9])\s*[-./:]\s*(\d{1,2})$/.exec(s);
    if (m && !/^\d+$/.test(s)) return { box: m[1].trim(), patch: +m[2] };
    return null;
  }
  function boxName(v) {
    let s = String(v || '').trim();
    if (!s) return '';
    if (/^\d+$/.test(s)) return 'SB' + +s;
    const m = /^(?:sat(?:ellite)?|box|stage\s*box|sb|rack)\s*#?\s*([0-9]+|[a-z])$/i.exec(s);
    if (m) return 'SB' + m[1].toUpperCase();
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
      if (/^(spare|unused|n\/?a|-+)$/i.test(name)) return;
      let box = '', patch = null;
      const pv = get(r, 'patch'), bv = get(r, 'box');
      const sp = splitPatch(pv) || splitPatch(bv);
      if (sp) { box = boxName(sp.box); patch = sp.patch; }
      else {
        if (bv) box = boxName(bv);
        if (/^\d+$/.test(pv)) patch = +pv;
      }
      const chn = parseInt(get(r, 'ch'), 10);
      channels.push({ ch: isNaN(chn) ? null : chn, name, mic: get(r, 'mic'), stand: get(r, 'stand'), notes: get(r, 'notes'), box, patch, colour: colourOf(get(r, 'colour')), colourName: get(r, 'colour') });
    });
    channels.sort((a, b) => (a.ch == null || b.ch == null ? 0 : a.ch - b.ch));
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
      b.colour = top ? top[0] : null;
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

  async function readFile(file) {
    const name = (file.name || '').toLowerCase();
    if (/\.pdf$/.test(name)) throw new Error('PDF channel lists can\'t be read yet. Save it as Excel or CSV and try again.');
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

  SP.chanImport = { readFile, interpret, parseDelimited, colourOf };
})();
