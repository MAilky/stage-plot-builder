/* Stage geometry (Mike, 23 Dec): an upstage width and a downstage width, a rake (an upstage
 * height and a downstage height), and four shapes: rectangle, rounded corners, curved front,
 * oval / round. The plan and the 3D view both read the stage from here, and items sit on the
 * deck at their own depth, so a rake lifts everything that is on it.
 * Units are inches, as elsewhere. y = 0 is the upstage edge, y = d the downstage edge. */
(function () {
  const SP = (window.SP = window.SP || {});
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

  // The stage as drawn. Older plots have "Wider at the front" (trapezoid): an upstage width of
  // 76% of the width, widening to the full width downstage.
  function dims(st) {
    const w = st.w, d = st.d;
    const trap = st.shape === 'trapezoid';
    const wUp = isNum(st.wUp) ? st.wUp : trap ? w * 0.76 : w;
    const wDown = isNum(st.wDown) ? st.wDown : w;
    const h = isNum(st.height) ? st.height : 36;
    const hUp = isNum(st.hUp) ? st.hUp : h;
    const hDown = isNum(st.hDown) ? st.hDown : h;
    const shape = trap || !st.shape ? 'rect' : st.shape;
    return { w, d, wUp, wDown, hUp, hDown, shape };
  }
  // The stage's half width at a depth y.
  function halfW(g, y) {
    return (g.wUp + (g.wDown - g.wUp) * clamp(y / g.d, 0, 1)) / 2;
  }
  // The deck height at a depth y (the rake).
  function deckAt(st, y) {
    const g = dims(st);
    return g.hUp + (g.hDown - g.hUp) * clamp(y / g.d, 0, 1);
  }
  const unit = (from, to) => {
    const dx = from.x - to.x, dy = from.y - to.y, l = Math.hypot(dx, dy) || 1;
    return { x: dx / l, y: dy / l };
  };
  // Rounds the corners of a polygon with quadratic curves.
  function roundCorners(pts, r) {
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[(i - 1 + n) % n], c = pts[i], q = pts[(i + 1) % n];
      const a = unit(p, c), b = unit(q, c);
      const s = { x: c.x + a.x * r, y: c.y + a.y * r }, e = { x: c.x + b.x * r, y: c.y + b.y * r };
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        out.push({
          x: (1 - u) * (1 - u) * s.x + 2 * (1 - u) * u * c.x + u * u * e.x,
          y: (1 - u) * (1 - u) * s.y + 2 * (1 - u) * u * c.y + u * u * e.y,
        });
      }
    }
    return out;
  }
  // The outline as a list of points, upstage left going clockwise in plan.
  function outline(st) {
    const g = dims(st), cx = g.w / 2, d = g.d;
    if (g.shape === 'ellipse') {
      const pts = [];
      for (let k = 0; k < 72; k++) {
        const t = (Math.PI * 2 * k) / 72;
        pts.push({ x: cx + (g.w / 2) * Math.cos(t), y: d / 2 + (d / 2) * Math.sin(t) });
      }
      return pts;
    }
    if (g.shape === 'curvedfront') {
      // the sides run down to 80% of the depth, then curve in to the centre of the front
      const yc = 0.8 * d, hc = halfW(g, yc);
      const pts = [{ x: cx - g.wUp / 2, y: 0 }, { x: cx + g.wUp / 2, y: 0 }];
      for (let k = 0; k <= 32; k++) {
        const u = k / 32;
        pts.push({
          x: (1 - u) * (1 - u) * (cx + hc) + 2 * (1 - u) * u * cx + u * u * (cx - hc),
          y: (1 - u) * (1 - u) * yc + 2 * (1 - u) * u * (1.2 * d) + u * u * yc,
        });
      }
      return pts;
    }
    let pts = [
      { x: cx - g.wUp / 2, y: 0 },
      { x: cx + g.wUp / 2, y: 0 },
      { x: cx + g.wDown / 2, y: d },
      { x: cx - g.wDown / 2, y: d },
    ];
    if (g.shape === 'rounded') pts = roundCorners(pts, Math.min(g.w, d) * 0.08);
    return pts;
  }
  // Is the point (x, y) on the stage? Ray casting against the outline.
  function inside(st, x, y) {
    const pts = outline(st);
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  }
  const f = (n) => (Math.round(n * 100) / 100).toString();
  function svgD(st) {
    return 'M' + outline(st).map((p, i) => `${i ? 'L' : ''}${f(p.x)} ${f(p.y)}`).join(' ') + ' Z';
  }
  function threeShape(T, st) {
    const s = new T.Shape();
    outline(st).forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)));
    s.closePath();
    return s;
  }
  // Bends the top of an extruded deck to the rake: each top vertex takes the deck height at its depth.
  function rakeTop(geom, st, topY) {
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(pos.getY(i) - topY) < 1e-4) pos.setY(i, deckAt(st, pos.getZ(i)));
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();
    return geom;
  }

  /* Centre and distance markers (Mike, 25 Dec): tape on the front edge, at the centre and
   * every so many metres or feet either side of it, in colours that repeat. */
  const MARKS = { centre: false, line: false, dist: false, unit: 'm', step: 1, n: null, cols: ['#e53935', '#fdd835', '#43a047', '#1e88e5'], nums: true };
  // the steps each unit offers, so a units lock can swap 2 m for 6 ft and back
  const STEPS = { m: [1, 1.5, 2, 2.5, 3, 4, 5], ft: [3, 4, 5, 6, 8, 10, 12, 16] };
  const marksRaw = (st) => ({ ...MARKS, ...(st.marks || {}) });
  // as the plot shows them: the lock, if on, picks the nearest step in its unit
  function marksOf(st) {
    const m = marksRaw(st), lock = SP.units && SP.units.lock;
    if (lock && m.unit !== lock) {
      const want = m.unit === 'ft' ? m.step * 0.3048 : m.step / 0.3048;
      m.step = STEPS[lock].reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
      m.unit = lock;
    }
    return m;
  }
  // the downstage edge at x: the furthest downstage the outline reaches there
  function frontY(st, x) {
    const pts = outline(st);
    let best = null;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[j], b = pts[i];
      if ((a.x - x) * (b.x - x) > 0 || a.x === b.x) continue;
      const y = a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
      if (best === null || y > best) best = y;
    }
    return best;
  }
  // where everything goes: the step in inches, how many fit each side, and one entry per tape
  function marks(st) {
    const m = marksOf(st), g = dims(st), cx = g.w / 2;
    const step = Math.max(12, m.step * (m.unit === 'ft' ? 12 : 39.3701));
    // the straight or curved run of the front edge the tapes can sit on
    const half = g.shape === 'ellipse' ? g.w * 0.47 : g.shape === 'curvedfront' ? halfW(g, 0.8 * g.d) : g.wDown / 2 - (g.shape === 'rounded' ? Math.min(g.w, g.d) * 0.04 : 0);
    const fit = Math.max(0, Math.floor((half - 3) / step));
    const count = m.n == null ? fit : Math.max(0, Math.min(fit, Math.round(m.n)));
    const len = Math.max(12, Math.min(24, g.w / 30)), wid = len * 0.3;
    const tapes = [];
    const add = (x, o) => {
      const y = frontY(st, x);
      if (y != null) tapes.push({ x, y, len, wid, ...o });
    };
    if (m.centre) add(cx, { centre: true, colour: '#ffffff', len: len * 1.5, wid: wid * 1.5, text: 'CL' });
    if (m.dist && m.cols.length) {
      for (let k = 1; k <= count; k++) {
        const d = Math.round(k * m.step * 100) / 100;
        const text = m.nums ? d + (m.unit === 'ft' ? "'" : 'm') : '';
        [-1, 1].forEach((side) => add(cx + side * k * step, { colour: m.cols[(k - 1) % m.cols.length], text }));
      }
    }
    const lineY = m.line ? frontY(st, cx) : null;
    return { m, step, fit, count, tapes, line: lineY == null ? null : { x: cx, y: lineY } };
  }

  SP.stage = { dims, halfW, deckAt, outline, inside, svgD, threeShape, rakeTop, frontY, marks, marksOf, marksRaw };
})();
