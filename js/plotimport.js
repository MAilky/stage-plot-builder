/* Stage plot PDF import (no AI, no tracing layer).
   Reads one page of a PDF stage plot - typically exported from PowerPoint,
   Keynote or another plot app - and works out what it can from the page
   itself: text labels and where they sit, where pictures are drawn, boxes
   drawn around things, coloured frames, and the key at the bottom.
   Returns a plain description; app.js turns it into gear on the stage. */
(function () {
  const SP = (window.SP = window.SP || {});

  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const area = (b) => (b.x2 - b.x1) * (b.y2 - b.y1);
  const inside = (a, b, tol = 1) => a.x1 >= b.x1 - tol && a.x2 <= b.x2 + tol && a.y1 >= b.y1 - tol && a.y2 <= b.y2 + tol;
  const cx = (b) => (b.x1 + b.x2) / 2, cy = (b) => (b.y1 + b.y2) / 2;
  const gap = (a, b) => Math.hypot(Math.max(0, a.x1 - b.x2, b.x1 - a.x2), Math.max(0, a.y1 - b.y2, b.y1 - a.y2));

  async function read(file) {
    const lib = await SP.chanImport.loadPdf();
    const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
    const page = await doc.getPage(1);
    const vp = page.getViewport({ scale: 1 });
    const W = vp.width, H = vp.height;
    const Y = (y) => H - y; // page space is y-up; use y-down like the plot

    // ---- text: words -> lines -> blocks
    const tc = await page.getTextContent();
    const words = tc.items.filter((t) => t.str && t.str.trim()).map((t) => {
      const h = Math.abs(t.transform[3]) || 10;
      const x = t.transform[4], y = Y(t.transform[5]);
      return { s: t.str.trim(), x1: x, x2: x + t.width, y1: y - h, y2: y, h };
    });
    words.sort((a, b) => a.y2 - b.y2 || a.x1 - b.x1);
    const lines = [];
    words.forEach((w) => {
      const l = lines.find((L) => Math.abs(L.y2 - w.y2) < w.h * 0.4 && w.x1 - L.x2 < w.h * 0.8 && w.x1 > L.x1 - 1);
      if (l) { l.s += ' ' + w.s; l.x2 = Math.max(l.x2, w.x2); l.y1 = Math.min(l.y1, w.y1); }
      else lines.push({ ...w });
    });
    lines.sort((a, b) => a.y1 - b.y1);
    const blocks = [];
    lines.forEach((l) => {
      const b = blocks.find((B) => Math.abs(B.x1 - l.x1) < 4 && l.y1 - B.y2 < l.h * 0.8 && l.y1 > B.y1 && Math.abs(B.h - l.h) < 2);
      if (b) { b.s += ' ' + l.s; b.x2 = Math.max(b.x2, l.x2); b.y2 = l.y2; }
      else blocks.push({ ...l });
    });

    // ---- drawing: pictures and boxes
    const ops = await page.getOperatorList();
    const O = lib.OPS;
    let ctm = [1, 0, 0, 1, 0, 0];
    const stack = [];
    let stroke = null;
    const imgs = [], rects = [];
    for (let i = 0; i < ops.fnArray.length; i++) {
      const fn = ops.fnArray[i], a = ops.argsArray[i];
      if (fn === O.save) stack.push([ctm, stroke]);
      else if (fn === O.restore) [ctm, stroke] = stack.pop() || [ctm, stroke];
      else if (fn === O.transform) ctm = mul(ctm, a);
      else if (fn === O.setStrokeRGBColor) stroke = a[0];
      else if (fn === O.paintImageXObject || fn === O.paintInlineImageXObject || fn === O.paintImageMaskXObject) {
        const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => [ctm[0] * u + ctm[2] * v + ctm[4], ctm[1] * u + ctm[3] * v + ctm[5]]);
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => Y(p[1]));
        imgs.push({ id: typeof a[0] === 'string' ? a[0] : 'inline' + i, x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys), n: imgs.length });
      } else if (fn === O.constructPath) {
        const mm = a[2];
        const next = ops.fnArray[i + 1];
        const stroked = next === O.stroke || next === O.closeStroke || next === O.fillStroke || next === O.closeFillStroke || next === O.eoFillStroke;
        if (mm && stroked) {
          const p1 = [ctm[0] * mm[0] + ctm[2] * mm[2] + ctm[4], ctm[1] * mm[0] + ctm[3] * mm[2] + ctm[5]];
          const p2 = [ctm[0] * mm[1] + ctm[2] * mm[3] + ctm[4], ctm[1] * mm[1] + ctm[3] * mm[3] + ctm[5]];
          rects.push({ x1: Math.min(p1[0], p2[0]), x2: Math.max(p1[0], p2[0]), y1: Math.min(Y(p1[1]), Y(p2[1])), y2: Math.max(Y(p1[1]), Y(p2[1])), stroke });
        }
      }
    }

    // ---- render once so colours can be sampled
    const k = 2;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k);
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    await page.render({ canvasContext: ctx, viewport: page.getViewport({ scale: k }) }).promise;
    // the most common strong colour in the ring between an outer and inner box
    function ringColour(o, inn) {
      const bins = {};
      const step = 1 / k;
      for (let y = o.y1 + step; y < o.y2; y += step)
        for (let x = o.x1 + step; x < o.x2; x += step) {
          if (x > inn.x1 && x < inn.x2 && y > inn.y1 && y < inn.y2) continue;
          const d = ctx.getImageData(Math.floor(x * k), Math.floor(y * k), 1, 1).data;
          const mx = Math.max(d[0], d[1], d[2]), mn = Math.min(d[0], d[1], d[2]);
          if (mx - mn < 60 || d[3] < 200) continue; // grey, white or black
          const key = [d[0] >> 4, d[1] >> 4, d[2] >> 4].join(',');
          bins[key] = bins[key] || { n: 0, r: 0, g: 0, b: 0 };
          const B = bins[key]; B.n++; B.r += d[0]; B.g += d[1]; B.b += d[2];
        }
      const top = Object.values(bins).sort((p, q) => q.n - p.n)[0];
      if (!top || top.n < 12) return null;
      const h = (v) => Math.round(v / top.n).toString(16).padStart(2, '0');
      return '#' + h(top.r) + h(top.g) + h(top.b);
    }

    // ---- the key: a full-width rule near the bottom, with symbols and text under it
    const rule = rects.filter((r) => r.x2 - r.x1 > W * 0.7 && r.y2 - r.y1 < 14 && r.y1 > H * 0.6).sort((p, q) => q.y1 - p.y1)[0];
    const keyY = rule ? rule.y1 : H + 1;
    const key = {};
    imgs.filter((m) => m.y1 > keyY).forEach((m) => {
      const t = blocks.filter((b) => b.y1 > keyY && b.x1 >= m.x2 - 2).sort((p, q) => gap(p, m) - gap(q, m))[0];
      if (t && gap(t, m) < 40) key[m.id] = t.s.replace(/^=\s*/, '');
    });
    let body = imgs.filter((m) => m.y2 <= keyY + 1);
    const tblocks = blocks.filter((b) => b.y2 <= keyY + 1);

    // ---- logo and title, top-left
    body = body.filter((m) => !(m.x1 < W * 0.3 && m.y1 < H * 0.2 && (m.x2 - m.x1) > 3 * (m.y2 - m.y1)));
    const titleB = tblocks.filter((b) => b.x1 < W * 0.3 && b.y1 < H * 0.25).sort((p, q) => q.h - p.h || p.y1 - q.y1)[0];
    const labels = tblocks.filter((b) => b !== titleB);

    // ---- coloured frames: a picture drawn right around a smaller picture
    const used = new Set();
    const out = [];
    body.forEach((f) => {
      const innerPic = body.find((m) => m !== f && inside(m, f, 2) && area(m) < area(f) * 0.9 && area(m) > area(f) * 0.3);
      if (!innerPic) return;
      const col = ringColour(f, innerPic);
      if (!col) return;
      used.add(f); used.add(innerPic);
      out.push({ kind: 'colourbox', x: cx(f), y: cy(f), w: f.x2 - f.x1, h: f.y2 - f.y1, colour: col });
    });
    // vector frames (stroked rectangles in colour) around a small picture
    rects.forEach((r) => {
      if (!r.stroke || r.x2 - r.x1 > W * 0.15) return;
      const pic = body.find((m) => !used.has(m) && inside(m, r, 3));
      if (!pic) return;
      const col = ringColour({ x1: r.x1 - 2, y1: r.y1 - 2, x2: r.x2 + 2, y2: r.y2 + 2 }, { x1: r.x1 + 2, y1: r.y1 + 2, x2: r.x2 - 2, y2: r.y2 - 2 });
      if (!col) return;
      used.add(pic);
      out.push({ kind: 'colourbox', x: cx(r), y: cy(r), w: r.x2 - r.x1, h: r.y2 - r.y1, colour: col });
    });

    // ---- symbols explained by the key (power and so on)
    body.forEach((m) => {
      if (used.has(m) || !key[m.id]) return;
      used.add(m);
      out.push({ kind: 'symbol', x: cx(m), y: cy(m), w: m.x2 - m.x1, h: m.y2 - m.y1, label: key[m.id] });
    });

    // ---- labelled things: each label claims the nearest picture(s)
    const big = rects.filter((r) => r.x2 - r.x1 > 40 && r.y2 - r.y1 > 40 && r.x2 - r.x1 < W * 0.6 && r.y2 <= keyY);
    // labels inside a drawn box (a riser) claim their pictures first
    labels.sort((p, q) => (big.some((r) => inside(q, r, 2)) ? 1 : 0) - (big.some((r) => inside(p, r, 2)) ? 1 : 0));
    labels.forEach((b) => {
      const s = b.s;
      const box = big.find((r) => inside(b, r, 2));
      let pics = body.filter((m) => !used.has(m) && (box ? inside(m, box, 2) : gap(m, b) < 60));
      if (!box && pics.length) {
        // nearest picture, and others drawn from the same image beside it ("stage racks")
        pics.sort((p, q) => gap(p, b) - gap(q, b));
        const first = pics[0];
        pics = pics.filter((m) => m === first || (m.id === first.id && gap(m, first) < 40));
      }
      pics.forEach((m) => used.add(m));
      const bb = pics.length ? { x1: Math.min(...pics.map((m) => m.x1)), x2: Math.max(...pics.map((m) => m.x2)), y1: Math.min(...pics.map((m) => m.y1)), y2: Math.max(...pics.map((m) => m.y2)) } : null;
      out.push({ kind: 'label', text: s, box: box ? { x: cx(box), y: cy(box), w: box.x2 - box.x1, h: box.y2 - box.y1 } : null, pics: pics.map((m) => ({ x: cx(m), y: cy(m), w: m.x2 - m.x1, h: m.y2 - m.y1 })), at: bb ? { x: cx(bb), y: cy(bb) } : { x: cx(b), y: cy(b) } });
    });
    const unplaced = body.filter((m) => !used.has(m)).map((m) => ({ x: cx(m), y: cy(m), w: m.x2 - m.x1, h: m.y2 - m.y1 }));
    return { W, H, keyY, title: titleB ? titleB.s : '', objects: out, unplaced, key, canvas: cv, k, words: blocks.length };
  }

  SP.plotImport = { read };
})();
