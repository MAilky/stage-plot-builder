/*
 * The rack cases themselves, after 5 Star's shock-mounted slam-door rack
 * drawings: 598 x 798 mm outside (single), 488 mm between the rails, front
 * rail 80 mm behind the front of the case and 610 mm to the rear rail,
 * 9 mm ply in black laminate, aluminium extrusion, foam shock mounts, four
 * 100 mm blue castors (two braked) and a 12 mm wooden topper. Racks of 6U
 * and under come as sleeve racks unless asked for otherwise.
 * All sizes here are millimetres. Original drawing code, no maker's marks.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const U = 44.45; // one rack unit
  const RW = 482.6; // a 19" panel

  // 5 Star's finishes: the ten laminates, plus hexaboard, diamond board and
  // stucco aluminium ([key, name, colour, texture])
  const COLOURS = [
    ['black', 'Black', '#1b1c1f'],
    ['hex', 'Black hexaboard', '#27282b', 'hex'],
    ['diamond', 'Diamond board', '#1f2022', 'diamond'],
    ['stucco', 'Stucco aluminium', '#a3a8ae', 'stucco'],
    ['navy', 'Navy blue', '#18294a'],
    ['royal', 'Royal blue', '#0a64b8'],
    ['midgrey', 'Mid grey', '#787b80'],
    ['shadow', 'Shadow grey', '#66696d'],
    ['lightgrey', 'Light grey', '#b9bdc0'],
    ['green', 'Dark green', '#0f4a39'],
    ['red', 'Red', '#b00f2c'],
    ['orange', 'Orange', '#ea6412'],
    ['yellow', 'Yellow', '#f0bb24'],
  ];
  // a named finish, or any hex colour picked from the spectrum
  const colourOf = (k) => (/^#[0-9a-f]{6}$/i.test(k || '') ? k : (COLOURS.find((c) => c[0] === k) || COLOURS[0])[2]);
  const texOf = (k) => (COLOURS.find((c) => c[0] === k) || COLOURS[0])[3] || '';
  // the fill that gives a finish its surface in the drawings
  const surface = (k) => `url(#rkc${texOf(k) ? 'Tex-' + texOf(k) : 'Lam'})`;
  const styleFor = (cap, style) => (style === 'sleeve' || style === 'shock' ? style : cap <= 6 ? 'sleeve' : 'shock');

  /*
   * The case depth and the gap between the front and rear rails can be set
   * (Mike, 27 Dec); left alone they are 5 Star's. front: how far back the front
   * rail sits; back: what a standard case leaves behind the rear rail; inner:
   * the lost space at the back of the case; least: the least left behind the
   * rear rail when the rails are set wide apart.
   */
  const DEPTH_MIN = 300, DEPTH_MAX = 1200, RAILS_MIN = 100, RAILS_MAX = 1120;
  const DEEP = { shock: { D: 798, front: 80, back: 108, inner: 28, least: 50 }, sleeve: { D: 500, front: 50, back: 70, inner: 20, least: 30 } };
  const within = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // opts: { depth, rails } in mm, either left out for the standard
  function spec(cap, bays, style, opts) {
    const s = styleFor(cap, style);
    const n = bays === 2 ? 2 : 1;
    const std = DEEP[s];
    const D = opts && opts.depth ? within(Math.round(opts.depth), DEPTH_MIN, DEPTH_MAX) : std.D;
    const auto = D - std.front - std.back;
    const rails = opts && opts.rails ? within(Math.round(opts.rails), RAILS_MIN, D - std.front - std.least) : auto;
    const depths = { D, railFront: std.front, railRear: std.front + rails, clear: D - std.front - std.inner, auto, std: std.D, custom: D !== std.D || rails !== std.D - std.front - std.back };
    if (s === 'shock') {
      // outer box, plus the 12 mm wooden topper and the castors under it
      const side = 57.7, mid = 45.4, body = cap * U + 141, castor = 127, lid = 12;
      return { style: s, cap, bays: n, side, mid, lid, top: 70.5, W: side * 2 + RW * n + mid * (n - 1), body, castor, H: lid + body + castor, ...depths };
    }
    const side = 28.7, mid = 33.4, body = cap * U + 40;
    return { style: s, cap, bays: n, side, mid, lid: 0, top: 20, W: side * 2 + RW * n + mid * (n - 1), body, castor: 0, H: body, ...depths };
  }
  // where bay b's opening starts across, from the left of the front view
  const bayX = (sp, b) => sp.side + b * (RW + sp.mid);

  // How a unit of this depth sits: fine, past the other rails, tight, or too
  // deep. back: it is mounted on the back, so it reaches forwards. off: the
  // spacers it sits on, set back (positive) or brought forward.
  const PLUGS = 80; // room behind a unit for its connectors
  const LID = 25; // the door and a little air, at the end of the case
  function fit(sp, mm, back, off = 0) {
    const rails = sp.railRear - sp.railFront, far = back ? 'front' : 'back';
    const clear = back ? sp.railRear : sp.clear;
    const reach = mm + off; // from its own rail
    if (reach > clear) return { level: 'bad', text: `${SP.units.mm(reach - clear)} too deep for this case` };
    if (-off > (back ? sp.D - sp.railRear : sp.railFront) - LID) return { level: 'warn', text: 'the lid may not close' };
    if (reach > clear - PLUGS) return { level: 'warn', text: 'no room for plugs behind it' };
    if (reach > rails) return { level: 'warn', text: `${SP.units.mm(reach - rails)} past the ${far} rails` };
    return { level: 'ok', text: `${SP.units.mm(rails - reach)} short of the ${far} rails` };
  }

  /* -------------------------------------------------------- drawings */

  const n1 = (v) => Math.round(v * 10) / 10;
  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(Math.max(0, h))}" fill="${fill}" ${extra}/>`;
  const circle = (x, y, r, fill, extra = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}" ${extra}/>`;
  const rivet = (x, y, r = 3.6) => circle(x, y, r, 'url(#rkcRivet)', 'stroke="#6d7178" stroke-width="0.7"');
  const rivets = (x1, y1, x2, y2, step = 92) => {
    const len = Math.hypot(x2 - x1, y2 - y1), k = Math.max(1, Math.round(len / step));
    let s = '';
    for (let i = 0; i <= k; i++) s += rivet(x1 + ((x2 - x1) * i) / k, y1 + ((y2 - y1) * i) / k);
    return s;
  };
  // the aluminium angle: two bevels and the channel between them
  function extrusion(x, y, w, h, horizontal) {
    const g = horizontal ? 'url(#rkcAluH)' : 'url(#rkcAluV)';
    let s = rect(x, y, w, h, g);
    if (horizontal) s += rect(x, y + h * 0.56, w, h * 0.08, '#7d8188', 'opacity="0.8"') + rect(x, y + h * 0.64, w, h * 0.04, '#f4f6f9');
    else s += rect(x + w * 0.56, y, w * 0.08, h, '#7d8188', 'opacity="0.8"') + rect(x + w * 0.64, y, w * 0.04, h, '#f4f6f9');
    return s;
  }
  // ball corner: the pressed steel cup over each corner, with its two ears
  function ball(x, y, sx, sy, r = 21) {
    return `<path d="M${n1(x)} ${n1(y + sy * r * 2.6)} L${n1(x)} ${n1(y + sy * r * 0.9)} Q${n1(x)} ${n1(y)} ${n1(x + sx * r * 0.9)} ${n1(y)} L${n1(x + sx * r * 2.6)} ${n1(y)} L${n1(x + sx * r * 2.6)} ${n1(y + sy * r * 0.85)} L${n1(x + sx * r * 0.85)} ${n1(y + sy * r * 0.85)} L${n1(x + sx * r * 0.85)} ${n1(y + sy * r * 2.6)} Z" fill="url(#rkcRivet)" stroke="#767a81" stroke-width="1"/>`
      + circle(x + sx * r * 0.62, y + sy * r * 0.62, r * 0.72, 'url(#rkcBall)', 'stroke="#6f737a" stroke-width="0.8"')
      + rivet(x + sx * r * 2.1, y + sy * r * 0.42) + rivet(x + sx * r * 0.42, y + sy * r * 2.1);
  }
  function castor(x, top, braked) {
    const axle = top + 76, r = 50;
    return rect(x - 52, top, 104, 9, 'url(#rkcZinc)', 'rx="2"') // top plate
      + rect(x - 34, top + 9, 68, 9, 'url(#rkcZinc)', 'rx="4"') // swivel race
      + `<path d="M${x - 30} ${top + 18} L${x + 30} ${top + 18} L${x + 22} ${axle + 4} L${x - 22} ${axle + 4} Z" fill="url(#rkcZinc)" stroke="#6f737a" stroke-width="1"/>`
      + circle(x, axle, r, '#1f5fb8') + circle(x, axle, r - 4, '#2a73d2') + circle(x, axle, r - 13, '#1f5fb8') + circle(x, axle, 24, '#202226') + circle(x, axle, 9, 'url(#rkcRivet)')
      + (braked ? `<path d="M${x + 24} ${top + 20} L${x + 62} ${top + 34} L${x + 66} ${top + 44} L${x + 56} ${top + 46} L${x + 20} ${top + 30} Z" fill="url(#rkcZinc)" stroke="#6f737a" stroke-width="1"/>` : '');
  }
  const hexAt = (x, y, r) => `M${x} ${y - r}l${r * 0.866} ${r / 2}v${r}l${-r * 0.866} ${r / 2}l${-r * 0.866} ${-r / 2}v${-r}z`;
  const stuccoBlobs = () => {
    let s = '', v = 7;
    const next = () => (v = (v * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) s += `<ellipse cx="${(next() * 26 + 2).toFixed(1)}" cy="${(next() * 26 + 2).toFixed(1)}" rx="${(1 + next() * 1.6).toFixed(1)}" ry="${(0.8 + next()).toFixed(1)}" fill="${next() < 0.5 ? '#fff' : '#000'}" opacity="${(0.12 + next() * 0.2).toFixed(2)}"/>`;
    return s;
  };

  const DEFS = `<defs>
    <linearGradient id="rkcAluH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset="0.35" stop-color="#c3c7ce"/><stop offset="0.55" stop-color="#d9dce1"/><stop offset="1" stop-color="#9ea3ab"/></linearGradient>
    <linearGradient id="rkcAluV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef0f3"/><stop offset="0.35" stop-color="#c3c7ce"/><stop offset="0.55" stop-color="#d9dce1"/><stop offset="1" stop-color="#9ea3ab"/></linearGradient>
    <linearGradient id="rkcZinc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e7ea"/><stop offset="0.5" stop-color="#a9aeb5"/><stop offset="1" stop-color="#cfd3d8"/></linearGradient>
    <radialGradient id="rkcRivet" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#cdd1d7"/><stop offset="1" stop-color="#8b9098"/></radialGradient>
    <radialGradient id="rkcBall" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="0.3" stop-color="#e3e6ea"/><stop offset="1" stop-color="#868b93"/></radialGradient>
    <radialGradient id="rkcVoid" cx="0.5" cy="0.5" r="0.75"><stop offset="0" stop-color="#17191d"/><stop offset="1" stop-color="#050506"/></radialGradient>
    <pattern id="rkcLam" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.8" cy="1.8" r="1.1" fill="#fff" opacity="0.09"/><circle cx="5.3" cy="5.3" r="1.1" fill="#000" opacity="0.28"/></pattern>
    <pattern id="rkcTex-hex" width="11" height="19.05" patternUnits="userSpaceOnUse"><rect width="11" height="19.05" fill="#151619"/><path d="${hexAt(5.5, 4.76, 5.6)}${hexAt(0, 14.29, 5.6)}${hexAt(11, 14.29, 5.6)}" fill="#313236"/><path d="M1.2 3.1L5.5 0.9L9.8 3.1" fill="none" stroke="#fff" stroke-width="0.8" opacity="0.14"/></pattern>
    <pattern id="rkcTex-diamond" width="14" height="34" patternUnits="userSpaceOnUse"><path d="M0 0L14 34M14 0L0 34" stroke="#b9bcc2" stroke-width="1.2" opacity="0.32" fill="none"/></pattern>
    <pattern id="rkcTex-stucco" width="30" height="30" patternUnits="userSpaceOnUse">${stuccoBlobs()}</pattern>
    <pattern id="rkcFoam" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#232427"/><circle cx="1.5" cy="2" r="1.2" fill="#3a3b40"/><circle cx="4.4" cy="4.6" r="1" fill="#141518"/></pattern>
  </defs>`;

  /*
   * The case seen end on with the door slid away: the front, or the back.
   * Returns the viewBox size and where each bay's unit space is, so the pop-up
   * can lay the painted units over it.
   */
  function endView(sp, colourKey) {
    const col = colourOf(colourKey);
    const { W, body, top, cap, bays } = sp;
    const TOP = sp.lid;
    const H = sp.H + 6;
    const shock = sp.style === 'shock';
    const yTop = TOP + top;
    let s = DEFS;
    s += `<ellipse cx="${W / 2}" cy="${H - 4}" rx="${W * 0.52}" ry="7" fill="#000" opacity="0.35"/>`;
    if (shock) {
      s += rect(8, TOP + body, W - 16, 13, '#141416', 'rx="2"'); // castor board
      [92, W - 92].forEach((x) => (s += castor(x, TOP + body + 1, true)));
    }
    // the laminated outer shell
    s += rect(0, TOP, W, body, col, 'rx="10"') + rect(0, TOP, W, body, surface(colourKey), 'rx="10"');
    // wooden topper
    if (shock) s += rect(26, 0, W - 52, TOP + 2, '#222225', 'rx="4"') + rect(26, 1, W - 52, 2.5, '#4a4b50') + rivet(52, 7, 3) + rivet(W - 52, 7, 3);
    // the aluminium frame round the door opening
    const f = shock ? 30 : 18;
    s += extrusion(0, TOP, W, f, true) + extrusion(0, TOP + body - f, W, f, true) + extrusion(0, TOP, f, body, false) + extrusion(W - f, TOP, f, body, false);
    s += rivets(46, TOP + f / 2, W - 46, TOP + f / 2) + rivets(46, TOP + body - f / 2, W - 46, TOP + body - f / 2);
    s += rivets(f / 2, TOP + 80, f / 2, TOP + body - 80, 120) + rivets(W - f / 2, TOP + 80, W - f / 2, TOP + body - 80, 120);
    // the ply edge and the cavity the doors slide into
    s += rect(f, TOP + f, W - 2 * f, body - 2 * f, '#101113', `stroke="${col}" stroke-width="${shock ? 9 : 6}"`);
    for (let b = 0; b < bays; b++) {
      const x0 = bayX(sp, b);
      if (shock) {
        // foam shock mounts above and below, bumpers down the sides
        [x0 + 92, x0 + RW - 92].forEach((x) => {
          s += `<path d="M${x - 38} ${TOP + f + 2} L${x + 38} ${TOP + f + 2} Q${x + 34} ${yTop - 12} ${x} ${yTop - 12} Q${x - 34} ${yTop - 12} ${x - 38} ${TOP + f + 2} Z" fill="url(#rkcFoam)" stroke="#000" stroke-width="1"/>`;
          s += `<path d="M${x - 38} ${TOP + body - f - 2} L${x + 38} ${TOP + body - f - 2} Q${x + 34} ${yTop + cap * U + 12} ${x} ${yTop + cap * U + 12} Q${x - 34} ${yTop + cap * U + 12} ${x - 38} ${TOP + body - f - 2} Z" fill="url(#rkcFoam)" stroke="#000" stroke-width="1"/>`;
        });
        [x0 - 24, x0 + RW + 14].forEach((x) => (s += rect(x, yTop + 40, 10, cap * U - 80, 'url(#rkcFoam)', 'rx="3"')));
      }
      // the inner sleeve and its front edge
      const sl = shock ? 14 : 9;
      s += rect(x0 - sl, yTop - sl, RW + sl * 2, cap * U + sl * 2, '#232428', 'rx="3"') + rect(x0 - sl, yTop - sl, RW + sl * 2, 3.5, '#8e939b') + rect(x0 - sl, yTop + cap * U + sl - 3.5, RW + sl * 2, 3.5, '#6c7078');
      s += rect(x0, yTop, RW, cap * U, 'url(#rkcVoid)');
      // square-hole rack strips, three holes to a unit
      [x0, x0 + RW - 17].forEach((x) => (s += rect(x, yTop, 17, cap * U, '#3a3c42') + rect(x, yTop, 2, cap * U, '#5d6068') + rect(x + 15, yTop, 2, cap * U, '#1f2024')));
      for (let k = 0; k < cap; k++) {
        const y = yTop + k * U;
        [6.35, 22.25, 38.1].forEach((dy) => [x0 + 8.75, x0 + RW - 8.75].forEach((cx) => (s += rect(cx - 4.75, y + dy - 4.75, 9.5, 9.5, '#060607'))));
        if (k) s += rect(x0 + 17, y - 0.4, RW - 34, 0.8, '#26282d');
      }
    }
    // corner braces and ball corners
    [[0, TOP, 1, 1], [W, TOP, -1, 1], [0, TOP + body, 1, -1], [W, TOP + body, -1, -1]].forEach(([x, y, sx, sy]) => (s += ball(x, y, sx, sy, shock ? 21 : 16)));
    // sleeve racks: catch plates for the lids
    if (!shock) [W * 0.25, W * 0.75].forEach((x) => [TOP + 2, TOP + body - 16].forEach((y) => (s += rect(x - 30, y, 60, 14, 'url(#rkcZinc)', 'rx="3" stroke="#6f737a"') + rivet(x - 22, y + 7, 2.6) + rivet(x + 22, y + 7, 2.6))));
    const bayBox = [];
    for (let b = 0; b < bays; b++) bayBox.push({ x: bayX(sp, b), y: yTop, w: RW, h: cap * U });
    return { W, H, svg: s, bays: bayBox };
  }

  /*
   * The side of one bay with the side panel off: front on the left, how far
   * back each unit reaches, where the rails and doors are.
   * items: [{ u, h, half, s, back, turned, depth, name, about, set, sup, rails, fit, tone }]
   * (set: mm of spacers, set back into the case or, if negative, forward;
   * sup: a rear support under it; rails: a pair of support rails, depth long)
   */
  function sideView(sp, items, colourKey, title) {
    const col = colourOf(colourKey);
    const { D, body, cap, railFront, railRear } = sp;
    const TOP = sp.lid;
    const M = 26, H = TOP + body + 96 + (title ? 44 : 0), W = D + M * 2;
    const oy = title ? 44 : 0;
    const shock = sp.style === 'shock';
    const yTop = TOP + sp.top + oy;
    const f = shock ? 30 : 20;
    let s = DEFS;
    if (title) s += `<text x="${M}" y="28" font-size="28" font-weight="700" fill="#cfd1d6">${title}</text>`;
    s += `<g transform="translate(${M} 0)">`;
    // shell walls top and bottom, the door openings at the ends
    s += rect(0, TOP + oy, D, f, col) + rect(0, TOP + oy + body - f, D, f, col);
    s += extrusion(0, TOP + oy, 34, f, true) + extrusion(D - 34, TOP + oy, 34, f, true) + extrusion(0, TOP + oy + body - f, 34, f, true) + extrusion(D - 34, TOP + oy + body - f, 34, f, true);
    s += rect(0, TOP + oy + f, D, body - 2 * f, '#0e0f11');
    if (shock) {
      s += rect(26, oy, D - 52, TOP + 2, '#222225', 'rx="4"');
      const foam = within(D * 0.25, 60, 150);
      [foam, D - foam].forEach((x) => {
        s += rect(x - 46, TOP + oy + f, 92, yTop - 14 - (TOP + oy + f), 'url(#rkcFoam)', 'rx="8"');
        s += rect(x - 46, yTop + cap * U + 14, 92, TOP + oy + body - f - (yTop + cap * U + 14), 'url(#rkcFoam)', 'rx="8"');
      });
      // where the slam doors slide in, front and back
      [railFront - 44, railRear + 36].forEach((x) => (s += rect(x, TOP + oy + f, 9, body - 2 * f, '#55585e', 'opacity="0.35"')));
      // the castors
      const wheel = within(D * 0.2, 56, 110);
      [wheel, D - wheel].forEach((x, i) => (s += castor(x, TOP + oy + body + 1, i === 0)));
      s += rect(18, TOP + oy + body - 1, D - 36, 14, '#141416', 'rx="2"');
    }
    // inner sleeve top and bottom
    const sx = railFront - 36, sw = railRear - railFront + 72;
    s += rect(sx, yTop - 14, sw, 14, '#2b2c31') + rect(sx, yTop + cap * U, sw, 14, '#2b2c31');
    // unit space and rails
    s += rect(railFront, yTop, railRear - railFront, cap * U, '#141519');
    [[railFront, 1], [railRear - 14, -1]].forEach(([x]) => {
      s += rect(x, yTop, 14, cap * U, 'url(#rkcZinc)');
      for (let k = 0; k < cap; k++) [6.35, 22.25, 38.1].forEach((dy) => (s += rect(x + 4.5, yTop + k * U + dy - 3.5, 5, 7, '#55595f')));
    });
    // the units, deepest first so a shallow half-width one is not hidden. A
    // unit on the front rails reaches back from them; one on the rear rails
    // reaches forwards. Turned round, its plugs are out at its own rail.
    const faceAt = (it) => (it.back ? railRear - (it.set || 0) : railFront + (it.set || 0));
    const reach = (it) => {
      const d = Math.max(3, it.depth), at = faceAt(it);
      return it.back ? [at - d, at] : [at, at + d];
    };
    // support rails last, so they show under whatever they hold up
    items.slice().sort((a, b) => !!a.rails - !!b.rails || b.depth - a.depth).forEach((it) => {
      const y = yTop + it.u * U + 1, h = it.h * U - 2;
      if (it.rails) {
        // the upright on its rail and the ledge the equipment sits on
        const [x1, x2] = reach(it), at = faceAt(it), bad = it.fit.level === 'bad';
        s += rect(x1, y + h - 10, x2 - x1, 8, 'url(#rkcZinc)', `stroke="${bad ? '#ff3b30' : '#6f737a'}" stroke-width="${bad ? 3 : 1}"`);
        s += rect(it.back ? at - 5 : at, y + 4, 5, h - 6, 'url(#rkcZinc)', 'stroke="#6f737a" stroke-width="0.8"');
        return;
      }
      const [x1, x2] = reach(it);
      const d = x2 - x1;
      const lvl = it.fit.level;
      const fill = lvl === 'bad' ? '#7a1f1f' : it.back ? '#3a4652' : '#3d4149';
      const edge = lvl === 'bad' ? '#ff6b5e' : lvl === 'warn' ? '#ffb020' : '#8a9099';
      // which way out of the case its own rails face, and the face plate on them
      // (or on spacers, set back from them or forward)
      const out = it.back ? 1 : -1, at = faceAt(it);
      if (it.set) {
        const rail = it.back ? railRear : railFront;
        const x0 = Math.min(rail, at), len = Math.abs(at - rail);
        [y + 3, y + h - 11].forEach((yy) => (s += rect(x0, yy, len, 8, 'url(#rkcZinc)', 'stroke="#6f737a" stroke-width="0.8"')));
      }
      s += rect(it.back ? at : at - 3.5, y, 3.5, h, it.tone || '#9aa0a8');
      if (d > 8) {
        s += rect(x1, y, d, h, fill, `stroke="${edge}" stroke-width="${lvl === 'ok' ? 1.6 : 3}" ${it.half ? 'fill-opacity="0.72"' : ''}`);
        s += rect(x1, y + 2, d, 4, '#ffffff', 'opacity="0.08"');
        // cooling slots near its back panel
        const near = it.turned ? at - out * 14 : at - out * (d - 14);
        for (let k = 0; k < 6 && k * 11 < d - 28 && h > 30; k++) {
          const v = it.turned ? near - out * k * 11 : near + out * k * 11;
          s += rect(v - 2, y + h * 0.28, 4, h * 0.44, '#15161a', 'opacity="0.7"');
        }
        // the plugs: behind the back panel, or on the face for a unit that has
        // its connectors there (faceIO); out past its own rail if that end is
        if (lvl !== 'bad' && d > 30) {
          const out2 = it.faceIO ? !it.turned : it.turned;
          const px = out2 ? (it.back ? at + 3.5 : at - 3.5 - PLUGS) : (it.back ? x1 - PLUGS : x2);
          s += `<rect x="${n1(px)}" y="${n1(y + h * 0.2)}" width="${PLUGS}" height="${n1(h * 0.6)}" fill="none" stroke="#6b7078" stroke-width="1" stroke-dasharray="5 4"/>`;
        }
      }
      // the connector face of a faceIO unit, wherever that end is
      if (it.faceIO && d > 30) s += rect(it.turned ? (it.back ? x1 : x2 - 6) : (it.back ? x2 - 6 : x1), y + 1, 6, h - 2, '#8f9bd0');
      // knobs and buttons stand proud of the front panel
      if (it.knobs && !it.faceIO && h > 16 && !it.turned) s += rect(it.back ? at + 3.5 : at - 17, y + h * 0.3, 13, h * 0.4, '#202226', 'rx="3"');
      if (it.sup) {
        // the rear support: a bar under its back end to the far rail
        const end = it.back ? x1 : x2, far = it.back ? railFront + 14 : railRear - 14;
        const a0 = it.back ? far : Math.min(end - 70, far), a1 = it.back ? Math.max(end + 70, far) : far;
        s += rect(a0, y + h - 6, Math.max(14, a1 - a0), 9, 'url(#rkcZinc)', 'stroke="#6f737a" stroke-width="1"');
        s += rect(it.back ? far - 5 : far, y + h - 34, 5, 36, 'url(#rkcZinc)', 'stroke="#6f737a" stroke-width="0.8"');
      }
    });
    // where a rear unit and a front one run into each other
    const room = railRear - railFront;
    const meet = (a, b) => !a.rails && !b.rails && a.u < b.u + b.h && b.u < a.u + a.h && (!a.half || !b.half || a.s === b.s);
    items.filter((it) => it.back).forEach((r) => items.filter((f) => !f.back && meet(r, f) && f.depth + (f.set || 0) + r.depth + (r.set || 0) > room).forEach((fr) => {
      const x1 = Math.max(reach(r)[0], reach(fr)[0]), x2 = Math.min(reach(r)[1], reach(fr)[1]);
      const u1 = Math.max(r.u, fr.u), u2 = Math.min(r.u + r.h, fr.u + fr.h);
      s += rect(x1, yTop + u1 * U + 1, x2 - x1, (u2 - u1) * U - 2, '#ff3b30', 'fill-opacity="0.45" stroke="#ff6b5e" stroke-width="3"');
    }));
    // one label to a shelf and side of the rails, so half-width units don't print over each other
    const shelves = new Map();
    items.filter((it) => !it.rails).forEach((it) => {
      const k = it.u + ':' + it.h + ':' + (it.back ? 1 : 0);
      if (!shelves.has(k)) shelves.set(k, []);
      shelves.get(k).push(it);
    });
    shelves.forEach((list) => {
      list.sort((a, b) => a.s - b.s);
      const back = list[0].back;
      const y = yTop + list[0].u * U + 1, h = list[0].h * U - 2;
      const size = Math.min(21, h * 0.5);
      const deep = list.reduce((a, b) => (b.depth > a.depth ? b : a));
      const tail = ` · ${deep.about ? '~' : ''}${SP.units.mm(deep.depth)}${deep.set ? `, ${SP.units.mm(Math.abs(deep.set))} ${deep.set > 0 ? 'back' : 'forward'}` : ''}`;
      const names = list.map((it) => it.name.replace(/\s*\([^)]*\)/g, ''));
      let name = names.length > 1 && names.every((n) => n === names[0]) ? `${names.length} × ${names[0]}` : names.join(' + ');
      // a shelf with units on both rails splits its length between the two names
      const facing = items.filter((o) => !o.back !== !back && meet(o, list[0]));
      let from = back ? railFront - 30 : railFront + 9, to = back ? railRear - 9 : D - 24;
      if (facing.length) {
        const frontDepth = back ? Math.max(...facing.map((o) => o.depth)) : deep.depth;
        const mid = railFront + Math.max(room * 0.42, Math.min(room * 0.58, frontDepth));
        if (back) from = mid + 6;
        else to = mid - 6;
      }
      const chars = Math.max(6, Math.floor((to - from) / (size * 0.53)) - tail.length);
      if (name.length > chars) name = name.slice(0, chars - 1).trim() + '…';
      s += `<text x="${n1(back ? to : from)}" y="${n1(y + h / 2 + size * 0.36)}" font-size="${n1(size)}" text-anchor="${back ? 'end' : 'start'}" fill="#f2f3f5" style="paint-order:stroke" stroke="#000" stroke-width="3" stroke-opacity="0.6">${(name + tail).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
    });
    // sizes
    const yd = TOP + oy + body + (shock ? sp.castor + 24 : 30);
    const dim = (x1, x2, y, text) => `<path d="M${x1} ${y - 8}V${y + 8}M${x2} ${y - 8}V${y + 8}M${x1} ${y}H${x2}" stroke="#8b9098" stroke-width="2" fill="none"/><text x="${(x1 + x2) / 2}" y="${y - 7}" font-size="21" text-anchor="middle" fill="#c9ccd2">${text}</text>`;
    s += dim(railFront, railRear, yd, `${SP.units.mm(railRear - railFront)} between rails`);
    s += dim(0, D, yd + 36, `${SP.units.mm(D)} case`);
    s += `<text x="6" y="${TOP + oy + body / 2}" font-size="19" fill="#8b9098" transform="rotate(-90 14 ${TOP + oy + body / 2})" text-anchor="middle">FRONT</text>`;
    s += `<text x="${D - 6}" y="${TOP + oy + body / 2}" font-size="19" fill="#8b9098" transform="rotate(90 ${D - 14} ${TOP + oy + body / 2})" text-anchor="middle">REAR</text>`;
    s += '</g>';
    return { W, H: Math.max(H, yd + 52), svg: s };
  }

  SP.rackCase = { U, RW, COLOURS, colourOf, texOf, styleFor, spec, bayX, fit, endView, sideView, PLUGS, DEPTH_MIN, DEPTH_MAX, RAILS_MIN, RAILS_MAX };
})();
