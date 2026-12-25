/* Picture stage plots (JPEG, PNG, flattened PDFs) - free, in the browser.
   1. Find dark or coloured shapes on the page.
   2. Rows of letter-sized shapes are text: read them with Tesseract (OCR).
   3. Everything else is grouped into pictures of gear.
   4. Each picture gets a fingerprint; pictures you have identified before are
      recognised again from your own saved corrections (this browser).
   No AI service is called and nothing leaves the computer. */
(function () {
  const SP = (window.SP = window.SP || {});

  /* ------------------------------------------------------------ OCR */
  let ocrP = null;
  function loadScript(src) {
    return new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = ok;
      s.onerror = () => no(new Error('Could not load ' + src));
      document.head.appendChild(s);
    });
  }
  async function ocrWorker() {
    if (!ocrP)
      ocrP = (async () => {
        if (!window.Tesseract) await loadScript('vendor/ocr/tesseract.min.js');
        const base = new URL('vendor/ocr/', document.baseURI).href;
        const opt = { workerPath: base + 'worker.min.js', corePath: base, gzip: true };
        // some hosts won't serve the .gz word list: then use Tesseract's public copy
        let local = false;
        try { local = (await fetch(base + 'eng.traineddata.gz', { method: 'HEAD' })).ok; } catch (e) {}
        const w = await window.Tesseract.createWorker('eng', 1, local ? { ...opt, langPath: base.replace(/\/$/, '') } : opt);
        await w.setParameters({ tessedit_pageseg_mode: '7', preserve_interword_spaces: '1' });
        return w;
      })();
    return ocrP;
  }

  /* ------------------------------------------------------------ image helpers */
  function toCanvas(src, maxDim) {
    const w0 = src.width, h0 = src.height;
    const k = Math.min(1, maxDim / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k));
    c.height = Math.max(1, Math.round(h0 * k));
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(src, 0, 0, c.width, c.height);
    return { c, k };
  }

  // 4-connected components of a mask
  function components(mask, W, H) {
    const lab = new Int32Array(W * H);
    const out = [];
    const stack = new Int32Array(W * H);
    let id = 0;
    for (let i = 0; i < W * H; i++) {
      if (!mask[i] || lab[i]) continue;
      id++;
      let sp = 0;
      stack[sp++] = i;
      lab[i] = id;
      let x1 = W, y1 = H, x2 = 0, y2 = 0, n = 0;
      while (sp) {
        const j = stack[--sp];
        const x = j % W, y = (j / W) | 0;
        n++;
        if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
        if (x > 0 && mask[j - 1] && !lab[j - 1]) { lab[j - 1] = id; stack[sp++] = j - 1; }
        if (x < W - 1 && mask[j + 1] && !lab[j + 1]) { lab[j + 1] = id; stack[sp++] = j + 1; }
        if (y > 0 && mask[j - W] && !lab[j - W]) { lab[j - W] = id; stack[sp++] = j - W; }
        if (y < H - 1 && mask[j + W] && !lab[j + W]) { lab[j + W] = id; stack[sp++] = j + W; }
      }
      out.push({ id, x1, y1, x2: x2 + 1, y2: y2 + 1, n });
    }
    out.lab = lab;
    return out;
  }
  // grow a mask by r pixels (square), so parts of one drawing that nearly touch join up
  function dilate(mask, W, H, r) {
    const a = new Uint8Array(W * H), b = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      let run = 0;
      const o = y * W;
      for (let x = 0; x < W + r; x++) {
        if (x < W && mask[o + x]) run = 2 * r + 1;
        if (run > 0) { const t = x - r; if (t >= 0 && t < W) a[o + t] = 1; run--; }
      }
    }
    for (let x = 0; x < W; x++) {
      let run = 0;
      for (let y = 0; y < H + r; y++) {
        if (y < H && a[y * W + x]) run = 2 * r + 1;
        if (run > 0) { const t = y - r; if (t >= 0 && t < H) b[t * W + x] = 1; run--; }
      }
    }
    return b;
  }
  const bw = (b) => b.x2 - b.x1, bh = (b) => b.y2 - b.y1;
  const near = (a, b, d) => a.x1 - d < b.x2 && b.x1 - d < a.x2 && a.y1 - d < b.y2 && b.y1 - d < a.y2;
  const union = (a, b) => ({ x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2), n: (a.n || 0) + (b.n || 0) });
  function mergeNear(list, d) {
    let boxes = list.map((b) => ({ ...b }));
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < boxes.length && !changed; i++)
        for (let j = i + 1; j < boxes.length; j++)
          if (near(boxes[i], boxes[j], d)) {
            boxes[i] = union(boxes[i], boxes[j]);
            boxes.splice(j, 1);
            changed = true;
            break;
          }
    }
    return boxes;
  }

  /* ------------------------------------------------------------ fingerprints */
  // 16x16 brightness pattern of the picture (padded square) + its shape
  function fingerprint(c, b) {
    const s = 16;
    const t = document.createElement('canvas');
    t.width = t.height = s;
    const x = t.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff';
    x.fillRect(0, 0, s, s);
    const side = Math.max(bw(b), bh(b));
    const k = s / side;
    x.drawImage(c, b.x1, b.y1, bw(b), bh(b), ((side - bw(b)) / 2) * k, ((side - bh(b)) / 2) * k, bw(b) * k, bh(b) * k);
    const d = x.getImageData(0, 0, s, s).data;
    const g = [];
    for (let i = 0; i < s * s; i++) g.push(d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11);
    const mean = g.reduce((p, q) => p + q, 0) / g.length;
    return { bits: g.map((v) => (v < mean ? '1' : '0')).join(''), ar: bw(b) / bh(b) };
  }
  function likeness(a, b) {
    if (!a || !b || a.bits.length !== b.bits.length) return 0;
    const r = a.ar > b.ar ? a.ar / b.ar : b.ar / a.ar;
    if (r > 1.35) return 0;
    let same = 0;
    for (let i = 0; i < a.bits.length; i++) if (a.bits[i] === b.bits[i]) same++;
    return same / a.bits.length;
  }
  const MEM_KEY = 'spb.iconMemory';
  function memory() {
    try { return JSON.parse(localStorage.getItem(MEM_KEY) || '[]'); } catch (e) { return []; }
  }
  function remember(fp, refs) {
    if (!fp || !refs || !refs.length) return;
    const m = memory().filter((e) => likeness(e.fp, fp) < 0.93);
    m.unshift({ fp, refs });
    try { localStorage.setItem(MEM_KEY, JSON.stringify(m.slice(0, 600))); } catch (e) {}
  }
  function recall(fp) {
    let best = null, bs = 0;
    memory().forEach((e) => { const s = likeness(e.fp, fp); if (s > bs) { bs = s; best = e; } });
    return bs >= 0.86 && best.refs ? { ...best, score: bs } : null;
  }

  /* ------------------------------------------------------------ analysis */
  async function analyse(src, opts = {}) {
    const { c, k } = toCanvas(src, 1600);
    const W = c.width, H = c.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const px = ctx.getImageData(0, 0, W, H).data;
    const mask = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      mask[i] = 0.3 * r + 0.59 * g + 0.11 * b < 175 || mx - mn > 60 ? 1 : 0;
    }
    const all = components(mask, W, H);
    const comps = all.filter((b) => b.n > 3);

    // letters: small shapes sitting in rows
    let words = [];
    if (opts.words) {
      words = opts.words.map((w) => ({ ...w, x1: w.x1 * k, x2: w.x2 * k, y1: w.y1 * k, y2: w.y2 * k }));
    } else {
      const charLike = comps.filter((b) => bh(b) >= Math.max(7, H * 0.008) && bh(b) <= H * 0.16 && bw(b) <= bh(b) * 2.2 && b.n / (bw(b) * bh(b)) > 0.08);
      charLike.sort((a, b) => a.x1 - b.x1);
      const lines = [];
      charLike.forEach((ch) => {
        const cy = (ch.y1 + ch.y2) / 2;
        const l = lines.find((L) => Math.abs(L.cy - cy) < L.h * 0.45 && ch.x1 - L.x2 < L.h * 0.9 && ch.x1 >= L.x1 && bh(ch) < L.h * 1.8 && bh(ch) > L.h * 0.35);
        if (l) { Object.assign(l, union(l, ch)); l.parts.push(ch); l.h = Math.max(l.h, bh(ch)); }
        else lines.push({ ...ch, cy, h: bh(ch), parts: [ch] });
      });
      const cand = lines.filter((l) => l.parts.length >= 2 || /* single big letters are rare */ false);
      if (cand.length) {
        let w;
        try { w = await Promise.race([ocrWorker(), new Promise((ok) => setTimeout(() => ok(null), 30000))]); } catch (e) { w = null; }
        // no OCR (e.g. opened straight from a file): still keep text out of the pictures
        if (!w) cand.forEach((l) => words.push({ s: '', conf: 0, x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, h: l.h, parts: l.parts, unread: true }));
        if (w) {
          for (const l of cand.slice(0, 60)) {
            const pad = Math.round(l.h * 0.35);
            const bx = { x1: Math.max(0, l.x1 - pad), y1: Math.max(0, l.y1 - pad), x2: Math.min(W, l.x2 + pad), y2: Math.min(H, l.y2 + pad) };
            // read from the full-size picture for sharper letters
            const kk = Math.min(4, Math.max(1, 64 / l.h));
            const t = document.createElement('canvas');
            t.width = Math.round(bw(bx) * kk);
            t.height = Math.round(bh(bx) * kk);
            const tx = t.getContext('2d');
            tx.fillStyle = '#fff';
            tx.fillRect(0, 0, t.width, t.height);
            tx.drawImage(src, bx.x1 / k, bx.y1 / k, bw(bx) / k, bh(bx) / k, 0, 0, t.width, t.height);
            try {
              const r = await w.recognize(t);
              const txt = (r.data.text || '').replace(/\s+/g, ' ').trim();
              const conf = r.data.confidence || 0;
              if (txt && conf >= 55 && /[A-Za-z0-9]{1,}/.test(txt) && txt.replace(/[^A-Za-z0-9]/g, '').length >= Math.min(2, txt.length)) {
                words.push({ s: txt, conf, x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, h: l.h, parts: l.parts });
              }
            } catch (e) {}
          }
        }
      }
    }
    // pictures: everything that isn't text. Rub the text out, then join
    // parts that sit within a few pixels of each other.
    const textIds = new Set();
    words.forEach((w) => (w.parts || []).forEach((p) => textIds.add(p.id)));
    const lab = all.lab;
    const pm = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) if (mask[i] && !textIds.has(lab[i])) pm[i] = 1;
    words.filter((w) => !w.parts).forEach((w) => {
      for (let y = Math.max(0, Math.floor(w.y1) - 1); y < Math.min(H, Math.ceil(w.y2) + 1); y++)
        for (let x = Math.max(0, Math.floor(w.x1) - 1); x < Math.min(W, Math.ceil(w.x2) + 1); x++) pm[y * W + x] = 0;
    });
    const r = Math.max(2, Math.round(Math.max(W, H) * (opts.join || 0.004)));
    const grown = components(dilate(pm, W, H, r), W, H);
    const cnt = new Int32Array(grown.length + 1);
    for (let i = 0; i < W * H; i++) if (pm[i]) cnt[grown.lab[i]]++;
    let pics = grown.map((g) => ({ x1: Math.min(W, g.x1 + r), y1: Math.min(H, g.y1 + r), x2: Math.max(0, g.x2 - r), y2: Math.max(0, g.y2 - r), n: cnt[g.id] }))
      .filter((b) => b.x2 > b.x1 && b.y2 > b.y1 && bw(b) * bh(b) > W * H * 0.0006 && b.n > 40);
    // a picture covering most of the page is a frame or background: drop it
    pics = pics.filter((b) => !(bw(b) > W * 0.9 && bh(b) > H * 0.9));
    // title: the tallest text in the top quarter
    const unread = words.some((w) => w.unread);
    words = words.filter((w) => !w.unread);
    const titleW = words.filter((w) => w.y1 < H * 0.3).sort((a, b) => b.h - a.h)[0];
    const title = titleW && titleW.h > Math.max(...words.map((w) => w.h)) * 0.99 && words.length > 1 ? titleW : (titleW && titleW.h > H * 0.05 ? titleW : null);

    const out = pics.map((b, i) => {
      const fp = fingerprint(c, b);
      return { n: i + 1, x1: b.x1 / k, y1: b.y1 / k, x2: b.x2 / k, y2: b.y2 / k, fp, known: recall(fp), shape: shapeGuess(mask, W, b) };
    });
    return { W: W / k, H: H / k, canvas: c, k, unread, words: words.map((w) => ({ s: w.s, conf: w.conf, x1: w.x1 / k, y1: w.y1 / k, x2: w.x2 / k, y2: w.y2 / k, h: w.h / k, title: w === title })), pics: out };
  }

  // rough guesses from the outline alone
  function shapeGuess(mask, W, b) {
    const w = bw(b), h = bh(b);
    // count dark/light changes along a row a third of the way down (piano keys)
    let changes = 0;
    for (const f of [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6]) {
      const y = Math.round(b.y1 + h * f);
      let last = 0, c = 0;
      for (let x = b.x1; x < b.x2; x++) { const v = mask[y * W + x]; if (v !== last) c++; last = v; }
      changes = Math.max(changes, c);
    }
    const fill = b.n / (w * h);
    if (changes > 30 && w / h > 1.6) return 'keys';
    if (changes > 30 && w / h > 0.6) return 'keys+';
    if (h / w > 2.2) return 'stand';
    if (w / h > 3) return 'wide';
    if (fill > 0.55 && w / h > 0.6 && w / h < 1.7) return 'box';
    return '';
  }


  /* ------------------------------------------------------------ guesses */
  const KEYWORDS = [
    [/\b(\d{3}\s*v|power|mains|socket|ac\b|schuko|edison|13a|16a)/i, 'ac-quad'],
    [/\bdrums?\b|\bkit\b/i, 'kit-5'],
    [/\bbass\b/i, 'bass-combo'],
    [/\b(keys|keyboard|piano|synth|nord)\b/i, 'kb-88'],
    [/\b(gtr|guitar|marshall|vox|fender)\b/i, 'combo-212'],
    [/\b(wedge|mon|monitor)\s*\d*\b/i, 'wedge-12'],
    [/\b(vox|vocals?|vocal mic|bvs?|lead vox)\b/i, 'mic-straight'],
    [/\bdi\b/i, 'di'],
    [/\b(sat|stage\s*box|sub\s*snake)\b/i, 'stagebox-16'],
    [/\b(riser)\b/i, 'rl-litedeck-84'],
    [/\b(playback|tracks|laptop|click)\b/i, 'playback'],
    [/\b(iem|in.?ears?)\b/i, 'iem'],
    [/\b(sax|saxophone)\b/i, 'sax'],
    [/\b(trumpet|tpt)\b/i, 'trumpet'],
    [/\b(violin|fiddle)\b/i, 'violin'],
    [/\b(cajon)\b/i, 'cajon'],
    [/\b(dj|decks)\b/i, 'dj-table'],
  ];
  const SHAPES = { keys: ['kb-88'], 'keys+': ['kb-88', 'mic-straight'], stand: ['mic-straight'], wide: ['kb-88'], box: [] };
  function keywordRef(s) {
    const k = KEYWORDS.find(([re]) => re.test(s || ''));
    return k ? k[1] : '';
  }
  // the built-in reader's guesses: nearest words become labels; remembered
  // pictures and label words suggest the gear
  function localCands(an) {
    const words = an.words.filter((w) => !w.title);
    const lim = Math.min(an.W, an.H);
    const cands = an.pics.map((p) => ({ ...p, refs: [], label: '', src: '' }));
    // each word goes to the picture it sits under, over or beside; each
    // picture keeps its best word
    const score = (w, c) => {
      const x = (w.x1 + w.x2) / 2, y = (w.y1 + w.y2) / 2;
      const g = Math.hypot(Math.max(0, c.x1 - x, x - c.x2), Math.max(0, c.y1 - y, y - c.y2));
      return g + 0.3 * Math.abs(x - (c.x1 + c.x2) / 2);
    };
    const best = new Map();
    words.forEach((w) => {
      const o = cands.map((c) => ({ c, s: score(w, c) })).sort((a, b) => a.s - b.s)[0];
      if (!o || o.s > Math.max(w.h * 3, lim * 0.1)) return;
      const prev = best.get(o.c);
      if (!prev || o.s < prev.s) best.set(o.c, { w, s: o.s });
    });
    cands.forEach((c) => {
      if (best.has(c)) c.label = best.get(c).w.s;
      if (c.known) { c.refs = c.known.refs.slice(); c.src = 'remembered'; }
      else if (keywordRef(c.label)) { c.refs = [keywordRef(c.label)]; c.src = 'from the label'; }
      else if (SHAPES[c.shape] && SHAPES[c.shape].length) { c.refs = SHAPES[c.shape].slice(); c.src = 'guess from the shape'; }
    });
    // a power symbol's label ("230 V") is not a name to show
    return cands;
  }

  /* ------------------------------------------------------------ free AI helper */
  function gearList() {
    return (SP.library || []).filter((i) => !/^(g-|rl-)/.test(i.id)).map((i) => i.id + '=' + i.name).join(';');
  }
  async function askAI(an, src) {
    const url = SP.config && SP.config.aiUrl;
    if (!url) throw new Error('The AI helper is not set up on this site.');
    const k = Math.min(1, 1600 / Math.max(an.W, an.H));
    const c = document.createElement('canvas');
    c.width = Math.round(an.W * k);
    c.height = Math.round(an.H * k);
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(src, 0, 0, c.width, c.height);
    const img = c.toDataURL('image/jpeg', 0.88).split(',')[1];
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ img, mime: 'image/jpeg', gear: gearList() }) });
    if (!res.ok) throw new Error('The AI helper did not answer (' + res.status + ').');
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || 'The AI could not read it.');
    const r = j.result || {};
    const byId = SP.libraryById || {};
    const byName = {};
    (SP.library || []).forEach((i) => (byName[i.name.toLowerCase()] = i.id));
    const items = (r.items || []).filter((it) => Array.isArray(it.box) && it.box.length === 4);
    const cands = items.map((it, i) => {
      const [y1, x1, y2, x2] = it.box.map(Number);
      const b = { x1: (Math.min(x1, x2) / 1000) * an.W, x2: (Math.max(x1, x2) / 1000) * an.W, y1: (Math.min(y1, y2) / 1000) * an.H, y2: (Math.max(y1, y2) / 1000) * an.H };
      let ref = byId[it.ref] ? it.ref : byName[String(it.ref || '').toLowerCase()] || '';
      if (!ref) ref = keywordRef(it.what) || keywordRef(it.label);
      const kb = { x1: b.x1 * an.k, y1: b.y1 * an.k, x2: Math.max(b.x1 * an.k + 1, b.x2 * an.k), y2: Math.max(b.y1 * an.k + 1, b.y2 * an.k) };
      return { n: i + 1, ...b, refs: ref ? [ref] : [], label: String(it.label || '').trim(), what: it.what || '', src: 'AI: ' + (it.what || 'unsure'), fp: fingerprint(an.canvas, kb) };
    });
    return { cands, title: r.title || '', notes: r.notes || '', stageW: Number(r.stageWidthFt) || null, stageD: Number(r.stageDepthFt) || null, model: j.model };
  }

  /* ------------------------------------------------------------ check screen */
  const $ = (id) => document.getElementById(id);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function review(o) {
    // o: { src, an, cands, title, words, allowAI }
    return new Promise((resolve) => {
      const dlg = $('dlgPlotReview');
      const lib = SP.library || [];
      const nameOf = (id) => (SP.libraryById[id] || {}).name || '';
      const idOf = {};
      lib.forEach((i) => { if (!idOf[i.name]) idOf[i.name] = i.id; });
      const dl = $('gearNames');
      if (!dl.options.length) dl.innerHTML = lib.filter((i) => !i.old).map((i) => `<option value="${esc(i.name)}"></option>`).join('');
      let cands = o.cands;
      let hot = -1;
      $('prTitle').value = o.title || '';
      const W = o.an ? o.an.W : o.W, H = o.an ? o.an.H : o.H;
      const cv = $('prCanvas');
      const k = Math.min(1, 1400 / Math.max(W, H));
      cv.width = Math.round(W * k);
      cv.height = Math.round(H * k);
      function draw() {
        const x = cv.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, cv.width, cv.height);
        x.drawImage(o.src, 0, 0, cv.width, cv.height);
        const r = Math.max(9, cv.width / 70);
        cands.forEach((c, i) => {
          const on = i === hot;
          x.lineWidth = on ? 4 : 2;
          x.strokeStyle = c.skip ? 'rgba(120,120,128,.6)' : on ? '#e0362c' : '#111113';
          x.setLineDash(c.skip ? [6, 5] : []);
          x.strokeRect(c.x1 * k, c.y1 * k, (c.x2 - c.x1) * k, (c.y2 - c.y1) * k);
          x.setLineDash([]);
          x.fillStyle = on ? '#e0362c' : '#111113';
          x.beginPath();
          x.arc(c.x1 * k, c.y1 * k, r, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#fff';
          x.font = `600 ${Math.round(r * 1.1)}px system-ui`;
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(String(i + 1), c.x1 * k, c.y1 * k + 1);
        });
      }
      function thumb(c) {
        const t = document.createElement('canvas');
        const s = 104;
        t.width = t.height = s;
        const x = t.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, s, s);
        const w = c.x2 - c.x1, h = c.y2 - c.y1, side = Math.max(w, h) * 1.08 || 1;
        const kk = s / side;
        x.drawImage(o.src, c.x1, c.y1, w, h, (s - w * kk) / 2, (s - h * kk) / 2, w * kk, h * kk);
        return t.toDataURL();
      }
      function rows() {
        $('prRows').innerHTML = cands.map((c, i) => {
          c.skip = !c.refs.some(Boolean);
          const gear = (c.refs.length ? c.refs : ['']).map((r, j) => `<div class="pr-gear"><input data-g="${i}" data-j="${j}" list="gearNames" placeholder="What is it? (blank = skip)" value="${esc(nameOf(r))}" />${j ? `<button data-rm="${i}" data-j="${j}" title="Remove">×</button>` : `<button data-add="${i}" title="Another thing in this picture">+</button>`}</div>`).join('');
          return `<div class="pr-row${c.skip ? ' skip' : ''}" data-row="${i}"><div class="pr-n">${i + 1}</div><img class="pr-thumb" src="${thumb(c)}" alt="" /><div class="pr-fields">${gear}<input class="pr-label" data-l="${i}" placeholder="Label (name on the plot)" value="${esc(c.label)}" /><span class="pr-src">${esc(c.src || '')}</span></div></div>`;
        }).join('') || '<p class="muted">No pictures found on this page.</p>';
        const used = new Set(cands.map((c) => c.label));
        const spare = (o.words || []).filter((w) => !w.title && !used.has(w.s)).map((w) => w.s);
        $('prWords').textContent = spare.length ? 'Other words on the page: ' + spare.join(', ') : '';
        draw();
      }
      function readBack() {
        cands.forEach((c, i) => {
          const ins = [...dlg.querySelectorAll(`[data-g="${i}"]`)];
          c.refs = ins.map((n) => idOf[n.value.trim()] || '');
          const l = dlg.querySelector(`[data-l="${i}"]`);
          if (l) c.label = l.value.trim();
        });
      }
      const onInput = (e) => {
        const g = e.target.dataset.g;
        if (g != null) {
          const i = +g;
          const ok = !!idOf[e.target.value.trim()];
          const row = dlg.querySelector(`[data-row="${i}"]`);
          readBack();
          cands[i].skip = !cands[i].refs.some(Boolean);
          row.classList.toggle('skip', cands[i].skip);
          if (ok) cands[i].src = 'your choice';
          draw();
        }
      };
      const onClick = async (e) => {
        const t = e.target;
        if (t.dataset.add != null) { readBack(); const c = cands[+t.dataset.add]; c.refs = c.refs.length ? c.refs.concat(['']) : ['', '']; rows(); const ins = dlg.querySelectorAll(`[data-g="${t.dataset.add}"]`); ins[ins.length - 1].focus(); return; }
        if (t.dataset.rm != null) { readBack(); cands[+t.dataset.rm].refs.splice(+t.dataset.j, 1); rows(); return; }
      };
      const onOver = (e) => {
        const r = e.target.closest && e.target.closest('[data-row]');
        const h = r ? +r.dataset.row : -1;
        if (h !== hot) { hot = h; draw(); }
      };
      async function ai() {
        const b = $('prAi');
        b.disabled = true;
        const old = b.textContent;
        b.textContent = 'Asking the AI…';
        try {
          const r = await askAI(o.an, o.src);
          cands = r.cands;
          if (r.title && !$('prTitle').value) $('prTitle').value = r.title;
          o.ai = r;
          $('prNote').textContent = `The free AI (${r.model}) found ${cands.length} things. Check each one, change any that are wrong, then place them. ${r.notes ? 'Notes on the plot: ' + r.notes : ''}`;
          rows();
        } catch (err) {
          $('prNote').textContent = err.message || 'The AI could not read it. The built-in reader’s guesses are still below.';
        }
        b.disabled = false;
        b.textContent = old;
      }
      const note = $('prNote');
      if (!note.dataset.def) note.dataset.def = note.textContent;
      note.textContent = note.dataset.def;
      if (o.an && o.an.unread) $('prNote').textContent = 'Words on this plot could not be read here (text reading needs the app opened from the website, not from a file). Pick what each picture is; it\u2019s remembered for next time.';
      $('prAiWrap').hidden = !(o.allowAI && SP.config && SP.config.aiUrl);
      $('prAi').onclick = ai;
      dlg.addEventListener('input', onInput);
      dlg.addEventListener('click', onClick);
      dlg.addEventListener('mouseover', onOver);
      const done = (val) => {
        dlg.removeEventListener('input', onInput);
        dlg.removeEventListener('click', onClick);
        dlg.removeEventListener('mouseover', onOver);
        $('prGo').onclick = null;
        dlg.onclose = null;
        if (dlg.open) dlg.close();
        resolve(val);
      };
      $('prGo').onclick = () => {
        readBack();
        cands.forEach((c) => (c.refs = c.refs.filter(Boolean)));
        const keep = cands.filter((c) => c.refs.length);
        keep.forEach((c) => remember(c.fp, c.refs));
        done({ title: $('prTitle').value.trim(), rows: keep, all: cands, ai: o.ai || null });
      };
      dlg.onclose = () => done(null);
      rows();
      dlg.showModal();
    });
  }

  SP.plotImage = { analyse, remember, recall, fingerprint, likeness, localCands, askAI, review, keywordRef };
})();
