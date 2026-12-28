/*
 * Outline art for the gear catalogue (js/catalog.js).
 *
 * Same rules as js/art.js: black-and-white outlines, seen from directly
 * above, drawn into a box (0,0)-(w,h) in inches, front of the item (the side
 * facing the audience) at the bottom. These add new drawing kinds to SP.art;
 * tools/build-gear-svgs.js turns every catalogue item into its own SVG file.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const A = SP.art;
  const U = SP.artUtil;
  const { f, np, INK, st, ln, rect, circ, ell, line, path, poly, pline, fitText } = U;
  const PI = Math.PI;
  const m = (w, h) => Math.min(w, h);
  const g = (tx, ty, inner, extra = '') => `<g transform="translate(${f(tx)} ${f(ty)})${extra}">${inner}</g>`;
  const rot = (deg, cx, cy, inner) => `<g transform="rotate(${f(deg)} ${f(cx)} ${f(cy)})">${inner}</g>`;
  const flipX = (w, inner) => `<g transform="translate(${f(w)} 0) scale(-1 1)">${inner}</g>`;

  // Small parts shared by many drawings ---------------------------------
  function tripod(cx, cy, r, sw, startDeg = -90) {
    let s = '';
    for (let i = 0; i < 3; i++) {
      const a = (startDeg * PI) / 180 + (i * PI * 2) / 3;
      s += line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, ln(sw * 0.9));
      s += circ(cx + Math.cos(a) * r, cy + Math.sin(a) * r, sw * 0.8, st(sw * 0.5));
    }
    return s + circ(cx, cy, Math.max(r * 0.12, sw), st(sw * 0.6));
  }
  function roundBase(cx, cy, r, sw) {
    return circ(cx, cy, r, st(sw)) + circ(cx, cy, r * 0.75, ln(sw * 0.3)) + circ(cx, cy, Math.max(r * 0.12, sw), st(sw * 0.6, INK));
  }
  // A mic capsule seen from above, pointing at angle `a` (radians; -PI/2 = upstage).
  function micHead(x, y, r, a, sw, kind = 'dyn') {
    const deg = (a * 180) / PI + 90;
    let s = '';
    if (kind === 'cond' || kind === 'ldc') {
      // side-address condenser: a short fat body with a cage ring
      s += rect(x - r * 0.75, y - r * 1.4, r * 1.5, r * 2.8, st(sw * 0.8), r * 0.7);
      s += line(x - r * 0.75, y - r * 0.3, x + r * 0.75, y - r * 0.3, ln(sw * 0.4));
      if (kind === 'ldc') s += circ(x, y + r * 0.2, r * 1.6, ln(sw * 0.5)) + line(x - r * 1.6, y + r * 0.2, x + r * 1.6, y + r * 0.2, ln(sw * 0.3));
    } else if (kind === 'inst') {
      s += rect(x - r * 0.4, y - r * 1.6, r * 0.8, r * 2.4, st(sw * 0.8), r * 0.4) + circ(x, y - r * 1.6, r * 0.5, st(sw * 0.6));
    } else {
      // handheld dynamic: ball grille + tapered handle
      s += poly([[x - r * 0.45, y], [x + r * 0.45, y], [x + r * 0.28, y + r * 2.2], [x - r * 0.28, y + r * 2.2]], st(sw * 0.7));
      s += circ(x, y - r * 0.2, r * 0.75, st(sw * 0.8)) + line(x - r * 0.75, y - r * 0.2, x + r * 0.75, y - r * 0.2, ln(sw * 0.3));
    }
    return rot(deg + 180, x, y, s);
  }
  function knobsRow(x1, x2, y, n, r, sw) {
    let s = '';
    for (let i = 0; i < n; i++) s += circ(x1 + ((x2 - x1) * i) / Math.max(n - 1, 1), y, r, st(sw * 0.4));
    return s;
  }
  // Keys only (no case), whites across width
  function keysStrip(x, y, w, h, whites, sw) {
    let s = rect(x, y, w, h, st(sw * 0.6));
    const ww = w / whites;
    for (let i = 1; i < whites; i++) s += line(x + ww * i, y, x + ww * i, y + h, ln(sw * 0.2));
    const pat = [1, 1, 0, 1, 1, 1, 0];
    for (let i = 0; i < whites - 1; i++) if (pat[i % 7]) s += rect(x + ww * (i + 1) - ww * 0.3, y, ww * 0.6, h * 0.6, st(sw * 0.15, INK));
    return s;
  }
  const kb = (x, y, w, h, sw, whites) => g(x, y, U.keyboardTop(w, h, sw, { whites, startA: whites === 52 }));

  // Stringed-instrument bodies, drawn in 0..1 box coordinates.
  const BODIES = {
    electric: 'M .30 .05 C .20 0 .05 .05 .08 .25 C .10 .40 .02 .55 .02 .70 C .02 .92 .25 1 .5 1 C .75 1 .98 .92 .98 .70 C .98 .55 .90 .40 .92 .25 C .95 .05 .80 0 .70 .05 C .62 .12 .58 .18 .5 .18 C .42 .18 .38 .12 .30 .05 Z',
    acoustic: 'M .5 0 C .25 0 .15 .08 .18 .22 C .20 .32 .28 .38 .22 .45 C .05 .55 0 .65 .02 .78 C .06 .95 .30 1 .5 1 C .70 1 .94 .95 .98 .78 C 1 .65 .95 .55 .78 .45 C .72 .38 .80 .32 .82 .22 C .85 .08 .75 0 .5 0 Z',
    tear: 'M .5 0 C .30 0 .22 .12 .14 .30 C .02 .55 0 .75 .10 .88 C .22 1 .40 1 .5 1 C .60 1 .78 1 .90 .88 C 1 .75 .98 .55 .86 .30 C .78 .12 .70 0 .5 0 Z',
    pear: 'M .5 0 C .40 0 .30 .08 .22 .22 C .08 .45 0 .65 .04 .82 C .10 .97 .32 1 .5 1 C .68 1 .90 .97 .96 .82 C 1 .65 .92 .45 .78 .22 C .70 .08 .60 0 .5 0 Z',
    tri: 'M .44 0 L .56 0 L 1 .92 C .98 .98 .9 1 .5 1 C .1 1 .02 .98 0 .92 Z',
    violin: 'M .5 0 C .22 0 .12 .06 .14 .2 C .16 .32 .08 .3 .05 .36 C .2 .44 .28 .46 .28 .5 C .28 .56 .2 .58 .04 .64 C 0 .78 .06 .96 .5 1 C .94 .96 1 .78 .96 .64 C .8 .58 .72 .56 .72 .5 C .72 .46 .8 .44 .95 .36 C .92 .3 .84 .32 .86 .2 C .88 .06 .78 0 .5 0 Z',
    oval: 'M .5 0 C .1 0 0 .3 0 .5 C 0 .75 .15 1 .5 1 C .85 1 1 .75 1 .5 C 1 .3 .9 0 .5 0 Z',
  };

  // Generic plucked/bowed instrument, headstock at the top.
  function stringed(w, h, sw, o) {
    const cx = w / 2;
    const bodyTop = h * (o.bodyStart ?? 0.5);
    const bodyW = w * (o.bodyW ?? 1);
    const bx = cx - bodyW / 2;
    const neckW = w * (o.neck ?? 0.15);
    const headH = h * (o.headH ?? 0.09);
    const headW = w * (o.head ?? 0.2);
    let s = '';
    // headstock
    if (o.headShape === 'bent') s += poly([[cx - headW / 2, headH], [cx + headW / 2, headH], [cx + headW * 0.3, 0], [cx - headW * 0.3, 0]], st(sw));
    else if (o.headShape === 'scroll') s += circ(cx, headH * 0.55, Math.min(headW, headH) * 0.5, st(sw)) + circ(cx, headH * 0.55, Math.min(headW, headH) * 0.22, ln(sw * 0.5));
    else s += rect(cx - headW / 2, 0, headW, headH, st(sw), w * 0.03);
    const tun = o.tuners ?? 6;
    const per = Math.ceil(tun / 2);
    for (let i = 0; i < tun; i++) {
      const left = i < per;
      const k = left ? i : i - per;
      const y = headH * (0.2 + (0.65 * (k + 0.5)) / per);
      s += circ(left ? cx - headW / 2 - sw : cx + headW / 2 + sw, y, Math.max(sw * 0.9, headW * 0.07), st(sw * 0.6));
    }
    // neck with frets
    s += rect(cx - neckW / 2, headH * 0.95, neckW, bodyTop - headH * 0.95 + h * 0.05, st(sw));
    const frets = o.frets ?? 8;
    for (let i = 1; i <= frets; i++) {
      const y = headH + i * ((bodyTop - headH) / (frets + 1));
      s += line(cx - neckW / 2, y, cx + neckW / 2, y, ln(sw * 0.35));
    }
    // body
    const bh = h - bodyTop;
    s += path(np(BODIES[o.body || 'acoustic'], bx, bodyTop, bodyW, bh), st(sw));
    const by = (k) => bodyTop + bh * k;
    if (o.fholes) {
      s += path(`M ${f(cx - bodyW * 0.2)} ${f(by(0.42))} C ${f(cx - bodyW * 0.24)} ${f(by(0.52))} ${f(cx - bodyW * 0.15)} ${f(by(0.58))} ${f(cx - bodyW * 0.2)} ${f(by(0.68))}`, ln(sw * 0.6));
      s += path(`M ${f(cx + bodyW * 0.2)} ${f(by(0.42))} C ${f(cx + bodyW * 0.24)} ${f(by(0.52))} ${f(cx + bodyW * 0.15)} ${f(by(0.58))} ${f(cx + bodyW * 0.2)} ${f(by(0.68))}`, ln(sw * 0.6));
      s += rect(cx - bodyW * 0.09, by(0.52), bodyW * 0.18, bh * 0.03, st(sw * 0.5));
      s += rect(cx - neckW * 0.4, by(0.82), neckW * 0.8, bh * 0.14, st(sw * 0.6), neckW * 0.2);
    } else if (o.pickups) {
      for (let i = 0; i < o.pickups; i++) s += rect(cx - neckW * 0.8, by(0.3 + i * 0.16), neckW * 1.6, bh * 0.07, st(sw * 0.7), 0.3);
      s += rect(cx - neckW * 0.7, by(0.74), neckW * 1.4, bh * 0.06, st(sw * 0.7), 0.3);
      s += circ(cx + bodyW * 0.28, by(0.8), bodyW * 0.04, st(sw * 0.6)) + circ(cx + bodyW * 0.2, by(0.88), bodyW * 0.04, st(sw * 0.6));
      if (o.synth) s += rect(cx - neckW * 0.8, by(0.66), neckW * 1.6, bh * 0.04, st(sw * 0.5, INK), 0.2) + rect(cx + bodyW * 0.22, by(0.55), bodyW * 0.14, bh * 0.08, st(sw * 0.5), 0.3);
    } else if (o.reso) {
      s += circ(cx, by(0.6), m(bodyW, bh) * 0.3, st(sw * 0.8)) + circ(cx, by(0.6), m(bodyW, bh) * 0.24, ln(sw * 0.3));
      for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; s += line(cx + Math.cos(a) * m(bodyW, bh) * 0.08, by(0.6) + Math.sin(a) * m(bodyW, bh) * 0.08, cx + Math.cos(a) * m(bodyW, bh) * 0.22, by(0.6) + Math.sin(a) * m(bodyW, bh) * 0.22, ln(sw * 0.3)); }
      s += circ(cx - bodyW * 0.3, by(0.25), bodyW * 0.07, ln(sw * 0.4)) + circ(cx + bodyW * 0.3, by(0.25), bodyW * 0.07, ln(sw * 0.4));
    } else {
      // sound hole and bridge
      const hr = m(bodyW, bh) * (o.hole ?? 0.15);
      const hy = by(o.holeY ?? 0.4);
      s += circ(cx, hy, hr, st(sw * 0.8));
      if (o.rosette !== false) s += circ(cx, hy, hr * 1.25, ln(sw * 0.3));
      s += rect(cx - bodyW * 0.18, by(0.74), bodyW * 0.36, bh * 0.045, st(sw * 0.7), 0.4);
    }
    // strings
    const ns = Math.min(o.strings ?? Math.min(tun, 6), 8);
    const endY = o.fholes ? by(0.84) : o.pickups ? by(0.76) : by(0.76);
    for (let i = 0; i < ns; i++) {
      const x = cx - neckW * 0.35 + (neckW * 0.7 * i) / Math.max(ns - 1, 1);
      s += line(x, headH, x, endY, ln(sw * 0.18));
    }
    if (o.endpin) s += line(cx, h - sw, cx, h, ln(sw * 1.2));
    return s;
  }
  A.stringed = (w, h, sw, o) => stringed(w, h, sw, o);

  // Mics -------------------------------------------------------------------
  A.micround = (w, h, sw, o) => {
    const r = m(w, h) / 2;
    return roundBase(w / 2, h / 2, r * 0.95, sw) + micHead(w / 2, h / 2 - r * 0.15, r * 0.22, PI / 2, sw, o.mic) ;
  };
  // Boom stand: base near the front, arm reaching upstage toward the player.
  A.boom = (w, h, sw, o) => {
    const dir = o.dir || 'c';
    const r = m(w, h) * (o.base === 'round' ? 0.4 : 0.45);
    const bx = w / 2, by = h - r;
    let s = o.base === 'round' ? roundBase(bx, by, r * 0.85, sw) : tripod(bx, by, r, sw, 90);
    const reach = o.reach ?? 0.85;
    const ex = dir === 'l' ? w * 0.12 : dir === 'r' ? w * 0.88 : w / 2;
    const ey = h - h * reach;
    const dx = ex - bx, dy = ey - by;
    // counterweight behind the pivot
    s += line(bx - dx * 0.25, by - dy * 0.25, ex, ey, ln(sw * 1.2));
    s += circ(bx - dx * 0.25, by - dy * 0.25, m(w, h) * 0.05, st(sw * 0.7, INK));
    s += circ(bx, by, m(w, h) * 0.035, st(sw * 0.6));
    const a = Math.atan2(dy, dx);
    const mr = m(w, h) * (o.mic === 'ldc' ? 0.085 : 0.08);
    s += micHead(ex, ey, mr, a, sw, o.mic || 'dyn');
    if (o.pair) s += micHead(w - ex, ey, mr, Math.atan2(dy, -dx), sw, o.mic || 'dyn') + line(bx, by, w - ex, ey, ln(sw * 1.2));
    return s;
  };
  A.handmic = (w, h, sw, o) => {
    let s = poly([[w * 0.12, h * 0.28], [w * 0.88, h * 0.28], [w * 0.7, h], [w * 0.3, h]], st(sw));
    s += circ(w / 2, h * 0.16, w * 0.5, st(sw)) + line(0, h * 0.16, w, h * 0.16, ln(sw * 0.3)) + line(w * 0.5, h * 0.04, w * 0.5, h * 0.28, ln(sw * 0.3));
    s += line(w * 0.2, h * 0.36, w * 0.8, h * 0.36, ln(sw * 0.4));
    if (o.wireless) s += rect(w * 0.3, h * 0.6, w * 0.4, h * 0.12, st(sw * 0.5, INK), 0.2);
    else s += line(w / 2, h, w / 2, h + h * 0.06, ln(sw * 0.8));
    return s;
  };
  A.ldchung = (w, h, sw) => {
    const r = m(w, h) / 2;
    let s = circ(w / 2, h / 2, r * 0.95, ln(sw * 0.8));
    for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; s += line(w / 2 + Math.cos(a) * r * 0.45, h / 2 + Math.sin(a) * r * 0.45, w / 2 + Math.cos(a) * r * 0.95, h / 2 + Math.sin(a) * r * 0.95, ln(sw * 0.3)); }
    s += circ(w / 2, h / 2, r * 0.45, st(sw)) + circ(w / 2, h / 2, r * 0.3, ln(sw * 0.3)) + line(w / 2 - r * 0.45, h / 2, w / 2 + r * 0.45, h / 2, ln(sw * 0.3));
    return s + circ(w / 2, h / 2, r * 0.08, st(sw * 0.4, INK));
  };
  A.headset = (w, h, sw) => {
    let s = path(`M ${f(w * 0.12)} ${f(h * 0.55)} C ${f(w * 0.1)} ${f(-h * 0.05)} ${f(w * 0.9)} ${f(-h * 0.05)} ${f(w * 0.88)} ${f(h * 0.55)}`, ln(sw * 1.4));
    s += ell(w * 0.12, h * 0.58, w * 0.08, h * 0.12, st(sw)) + ell(w * 0.88, h * 0.58, w * 0.08, h * 0.12, st(sw));
    s += path(`M ${f(w * 0.12)} ${f(h * 0.68)} C ${f(w * 0.18)} ${f(h * 0.95)} ${f(w * 0.35)} ${f(h * 0.96)} ${f(w * 0.48)} ${f(h * 0.92)}`, ln(sw * 0.8));
    return s + ell(w * 0.5, h * 0.92, w * 0.05, h * 0.05, st(sw * 0.7, INK));
  };

  // Drums & percussion --------------------------------------------------
  A.kit = (w, h, sw, o) => {
    const mm = m(w, h);
    const toms = o.toms || 2;
    const X = (x) => (o.lefty ? w - x * w : x * w);
    let s = '';
    s += circ(X(0.5), h * 0.1, mm * 0.1, st(sw)) + circ(X(0.5), h * 0.1, mm * 0.075, ln(sw * 0.4));
    if (o.double) {
      s += U.kick(X(0.5) - w * 0.27, h * 0.2, w * 0.24, h * 0.48, sw) + U.kick(X(0.5) + w * 0.03, h * 0.2, w * 0.24, h * 0.48, sw);
    } else s += U.kick(X(0.5) - w * 0.15, h * 0.2, w * 0.3, h * 0.48, sw);
    // floor tom(s) to the drummer's right (stage left of kit = viewer's left when facing audience)
    s += U.drumShell(X(0.22), h * 0.36, mm * 0.11, sw, 'floor');
    if (toms >= 4) s += U.drumShell(X(0.1), h * 0.56, mm * 0.1, sw, 'floor');
    // rack toms above the kick
    const rack = Math.max(toms - (toms >= 4 ? 2 : 1), 1);
    for (let i = 0; i < rack; i++) {
      const t = rack === 1 ? 0.5 : i / (rack - 1);
      s += U.drumShell(X(0.36 + t * 0.24), h * (o.double ? 0.5 : 0.48), mm * (0.07 + 0.012 * (rack - i)), sw);
    }
    s += U.drumShell(X(0.68), h * 0.3, mm * 0.085, sw, 'snare');
    s += rect(X(0.86) - mm * 0.03, h * 0.1, mm * 0.06, h * 0.08, st(sw * 0.5), 0.4);
    s += U.cymbal(X(0.86), h * 0.26, mm * 0.095, sw);
    s += U.cymbal(X(0.14), h * 0.8, mm * 0.13, sw);
    s += U.cymbal(X(0.8), h * 0.72, mm * 0.12, sw);
    if (toms >= 3) s += U.cymbal(X(0.4), h * 0.86, mm * 0.1, sw);
    return s;
  };
  A.drumtop = (w, h, sw, o) => {
    const r = m(w, h) / 2;
    let s = U.drumShell(w / 2, h / 2, r * (o.legs ? 0.88 : 0.96), sw, o.kind);
    if (o.straps) s += line(w / 2 - r * 0.9, h / 2 - r * 0.3, w / 2 - r * 1.0, h / 2 + r * 0.6, ln(sw * 0.6));
    return s;
  };
  A.ropedrum = (w, h, sw, o) => {
    const r = m(w, h) / 2 * 0.95;
    let s = circ(w / 2, h / 2, r, st(sw)) + circ(w / 2, h / 2, r * (o.rim ?? 0.82), ln(sw * 0.4));
    const n = o.ropes ?? 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2;
      s += line(w / 2 + Math.cos(a) * r * 0.82, h / 2 + Math.sin(a) * r * 0.82, w / 2 + Math.cos(a + PI / n) * r, h / 2 + Math.sin(a + PI / n) * r, ln(sw * 0.3));
    }
    if (o.pegs) for (let i = 0; i < o.pegs; i++) { const a = (i / o.pegs) * PI * 2; s += rect(w / 2 + Math.cos(a) * r - r * 0.05, h / 2 + Math.sin(a) * r - r * 0.05, r * 0.1, r * 0.1, st(sw * 0.3, INK)); }
    if (o.spot) s += circ(w / 2, h / 2, r * o.spot, st(sw * 0.3, INK));
    return s;
  };
  // Double-headed drum lying on its side; the heads face left and right.
  A.sidedrum = (w, h, sw, o) => {
    const vertical = h > w;
    const L = vertical ? h : w, D = vertical ? w : h;
    let s = path(`M ${f(L * 0.06)} 0 L ${f(L * 0.94)} 0 C ${f(L * (o.barrel ? 1.02 : 0.96))} ${f(D * 0.3)} ${f(L * (o.barrel ? 1.02 : 0.96))} ${f(D * 0.7)} ${f(L * 0.94)} ${f(D)} L ${f(L * 0.06)} ${f(D)} C ${f(L * (o.barrel ? -0.02 : 0.04))} ${f(D * 0.7)} ${f(L * (o.barrel ? -0.02 : 0.04))} ${f(D * 0.3)} ${f(L * 0.06)} 0 Z`, st(sw));
    s += line(L * 0.06, 0, L * 0.06, D, ln(sw * 1.4)) + line(L * 0.94, 0, L * 0.94, D, ln(sw * 1.4));
    const n = o.laces ?? 7;
    for (let i = 0; i < n; i++) s += line(L * 0.06 + ((L * 0.88) * i) / n, 0, L * 0.06 + ((L * 0.88) * (i + 1)) / n, D, ln(sw * 0.3)) + line(L * 0.06 + ((L * 0.88) * i) / n, D, L * 0.06 + ((L * 0.88) * (i + 1)) / n, 0, ln(sw * 0.3));
    return vertical ? `<g transform="matrix(0 1 1 0 0 0)">${s}</g>` : s;
  };
  A.concertbd = (w, h, sw) => {
    // drum hangs in a frame with its heads facing the sides
    let s = rect(0, h * 0.1, w, h * 0.8, ln(sw)) + rect(0, 0, w * 0.05, h, st(sw)) + rect(w * 0.95, 0, w * 0.05, h, st(sw));
    s += g(w * 0.1, h * 0.12, A.sidedrum(w * 0.8, h * 0.76, sw, { laces: 0 }));
    for (let i = 1; i < 8; i++) s += line(w * 0.1 + w * 0.8 * 0.06 - sw, h * 0.12 + (h * 0.76 * i) / 8, w * 0.1 + w * 0.8 * 0.06 + sw * 2, h * 0.12 + (h * 0.76 * i) / 8, ln(sw * 0.4)) + line(w * 0.9 - w * 0.8 * 0.06 + sw, h * 0.12 + (h * 0.76 * i) / 8, w * 0.9 - w * 0.8 * 0.06 - sw * 2, h * 0.12 + (h * 0.76 * i) / 8, ln(sw * 0.4));
    return s;
  };
  A.epad = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), m(w, h) * 0.1);
    const cols = o.cols || 3, rows = o.rows || 3;
    const top = o.screen ? 0.3 : 0.1;
    if (o.screen) s += rect(w * 0.1, h * 0.06, w * 0.45, h * 0.16, st(sw * 0.5), 0.3) + knobsRow(w * 0.65, w * 0.9, h * 0.14, 3, m(w, h) * 0.04, sw);
    const cw = (w * 0.84) / cols, ch = (h * (0.92 - top)) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += rect(w * 0.08 + c * cw + cw * 0.08, h * top + r * ch + ch * 0.08, cw * 0.84, ch * 0.84, st(sw * 0.5), m(cw, ch) * 0.12);
    return s;
  };
  A.triangle = (w, h, sw) => {
    let s = pline([[w * 0.42, h * 0.08], [w * 0.1, h * 0.85], [w * 0.88, h * 0.85], [w * 0.5, h * 0.08]], ln(sw * 1.4));
    s += line(w * 0.46, 0, w * 0.46, h * 0.08, ln(sw * 0.5)) + line(w * 0.6, h * 0.98, w * 0.98, h * 0.5, ln(sw * 0.8));
    return s;
  };
  A.timpaniset = (w, h, sw) => {
    const sizes = [32, 29, 26, 23];
    const tot = sizes.reduce((a, b) => a + b, 0);
    const k = Math.min((w * 0.98) / tot, h / 32 / 1.3);
    let s = '', x = (w - tot * k) / 2;
    sizes.forEach((d, i) => {
      const r = (d * k) / 2;
      const y = h * 0.5 - Math.sin(((i + 0.5) / sizes.length) * PI) * h * 0.18 + h * 0.08;
      s += U.drumShell(x + r, y, r * 0.95, sw) + rect(x + r - r * 0.12, y + r * 0.9, r * 0.24, r * 0.25, st(sw * 0.6));
      x += d * k;
    });
    return s;
  };
  A.glock = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), 0.5) + rect(w * 0.02, h * 0.06, w * 0.96, h * 0.88, ln(sw * 0.3));
    const n = 18;
    for (let i = 0; i < n; i++) s += rect(w * 0.04 + ((w * 0.92) * i) / n + w * 0.006, h * 0.52, (w * 0.92) / n - w * 0.012, h * (0.4 - (0.1 * i) / n), st(sw * 0.3));
    for (let i = 0; i < 13; i++) { if ([2, 6, 9].includes(i)) continue; s += rect(w * 0.08 + ((w * 0.84) * i) / 13 + w * 0.006, h * 0.12, (w * 0.84) / 13 - w * 0.016, h * (0.34 - (0.08 * i) / 13), st(sw * 0.3)); }
    return s;
  };
  A.cowbell = (w, h, sw) => poly([[w * 0.3, 0], [w * 0.7, 0], [w * 0.95, h * 0.8], [w * 0.05, h * 0.8]], st(sw)) + rect(w * 0.42, h * 0.8, w * 0.16, h * 0.2, st(sw * 0.6)) + line(w * 0.08, h * 0.68, w * 0.92, h * 0.68, ln(sw * 0.4));
  A.washboard = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), 0.3) + rect(w * 0.12, h * 0.15, w * 0.76, h * 0.7, ln(sw * 0.3));
    for (let i = 1; i < 10; i++) s += line(w * 0.12 + (w * 0.76 * i) / 10, h * 0.15, w * 0.12 + (w * 0.76 * i) / 10, h * 0.85, ln(sw * 0.25));
    return s;
  };
  A.maracas = (w, h, sw) => {
    const one = (cx, ang) => rot(ang, cx, h / 2, ell(cx, h / 2, w * 0.14, h * 0.34, st(sw)) + rect(cx - w * 0.025, h * 0.6, w * 0.05, h * 0.4, st(sw * 0.7), 0.2) + line(cx - w * 0.12, h * 0.4, cx + w * 0.12, h * 0.4, ln(sw * 0.3)));
    return one(w * 0.3, -10) + one(w * 0.7, 10);
  };
  A.cymbalstand = (w, h, sw) => tripod(w / 2, h / 2, m(w, h) * 0.42, sw) + U.cymbal(w / 2, h / 2, m(w, h) * 0.4, sw);
  A.steelpan = (w, h, sw, o) => {
    const n = o.n || 1;
    const cols = o.cols || n, rows = Math.ceil(n / cols);
    const r = Math.min(w / cols, h / rows) / 2 * 0.95;
    let s = '';
    for (let i = 0; i < n; i++) {
      const cx = (w / cols) * ((i % cols) + 0.5), cy = (h / rows) * (Math.floor(i / cols) + 0.5);
      s += circ(cx, cy, r, st(sw)) + circ(cx, cy, r * 0.9, ln(sw * 0.4));
      const notes = o.bass ? 3 : 10;
      for (let k = 0; k < notes; k++) {
        const a = (k / notes) * PI * 2;
        s += ell(cx + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58, r * (o.bass ? 0.28 : 0.15), r * (o.bass ? 0.2 : 0.11), ln(sw * 0.35)).replace('/>', ` transform="rotate(${f((a * 180) / PI)} ${f(cx + Math.cos(a) * r * 0.58)} ${f(cy + Math.sin(a) * r * 0.58)})"/>`);
      }
      if (!o.bass) for (let k = 0; k < 4; k++) { const a = (k / 4) * PI * 2 + 0.4; s += circ(cx + Math.cos(a) * r * 0.22, cy + Math.sin(a) * r * 0.22, r * 0.09, ln(sw * 0.3)); }
    }
    return s;
  };
  A.timbales = (w, h, sw) => {
    let s = tripod(w / 2, h * 0.62, m(w, h) * 0.35, sw, 90);
    s += U.drumShell(w * 0.27, h * 0.45, m(w * 0.5, h) * 0.42, sw) + U.drumShell(w * 0.73, h * 0.47, m(w * 0.5, h) * 0.38, sw);
    s += g(w * 0.43, 0, A.cowbell(w * 0.14, h * 0.22, sw * 0.8, {}), '');
    return s;
  };
  A.tabla = (w, h, sw) => {
    const r1 = m(w * 0.42, h) / 2, r2 = m(w * 0.58, h) / 2;
    let s = A.ropedrum(r1 * 2, r1 * 2, sw, { spot: 0.32, ropes: 12, rim: 0.86 });
    s = g(w * 0.04, h / 2 - r1, s);
    s += g(w * 0.4, h / 2 - r2, A.ropedrum(r2 * 2, r2 * 2, sw, { spot: 0.4, ropes: 12, rim: 0.88 }));
    return s;
  };
  A.guira = (w, h, sw) => {
    let s = rect(w * 0.1, 0, w * 0.8, h * 0.82, st(sw), w * 0.4);
    for (let i = 1; i < 14; i++) s += line(w * 0.18, (h * 0.82 * i) / 14, w * 0.82, (h * 0.82 * i) / 14, ln(sw * 0.25));
    return s + rect(w * 0.35, h * 0.82, w * 0.3, h * 0.18, st(sw * 0.7), 0.3);
  };
  A.goblet = (w, h, sw, o) => {
    const r = m(w, h) / 2 * 0.95;
    let s = circ(w / 2, h / 2, r, st(sw)) + circ(w / 2, h / 2, r * 0.9, ln(sw * 0.5));
    if (o.pattern !== false) for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; s += circ(w / 2 + Math.cos(a) * r * 0.6, h / 2 + Math.sin(a) * r * 0.6, r * 0.08, ln(sw * 0.3)); }
    return s + circ(w / 2, h / 2, r * 0.35, ln(sw * 0.3));
  };
  A.matka = (w, h, sw) => {
    const r = m(w, h) / 2 * 0.95;
    return circ(w / 2, h / 2, r, st(sw)) + circ(w / 2, h / 2, r * 0.42, st(sw)) + circ(w / 2, h / 2, r * 0.3, st(sw * 0.5, INK)) + circ(w / 2, h / 2, r * 0.75, ln(sw * 0.25));
  };
  A.daf = (w, h, sw) => {
    let s = rect(0, h * 0.2, w, h * 0.6, st(sw), h * 0.3);
    for (let i = 1; i < 12; i++) s += circ((w * i) / 12, h / 2, h * 0.16, ln(sw * 0.3));
    return s;
  };

  // Guitars & folk strings ------------------------------------------------
  A.gstands = (w, h, sw, o) => {
    const n = o.n || 2;
    let s = rect(0, h * 0.55, w, h * 0.08, st(sw * 0.7), 0.5);
    for (let i = 0; i < n; i++) {
      const cx = (w * (i + 0.5)) / n;
      s += rect(cx - w / n * 0.35, h * 0.3, (w / n) * 0.7, h * 0.18, st(sw * 0.6), 1);
      s += line(cx, h * 0.48, cx, h * 0.55, ln(sw * 0.6));
    }
    s += line(w * 0.04, h * 0.6, 0, h, ln(sw)) + line(w * 0.96, h * 0.6, w, h, ln(sw)) + line(w * 0.04, h * 0.6, 0, 0, ln(sw)) + line(w * 0.96, h * 0.6, w, 0, ln(sw));
    return s;
  };
  A.gtronstand = (w, h, sw) => {
    let s = A.guitarstand(w, h, sw * 0.8, {});
    // the guitar stands upright, so from above we see its rim and the neck
    s += path(np('M .04 .5 C .04 .15 .3 .25 .5 .3 C .7 .25 .96 .15 .96 .5 C .96 .85 .7 .75 .5 .7 C .3 .75 .04 .85 .04 .5 Z', 0, h * 0.5, w, h * 0.26), st(sw));
    s += rect(w * 0.44, h * 0.1, w * 0.12, h * 0.42, st(sw * 0.8), 0.3) + rect(w * 0.4, h * 0.02, w * 0.2, h * 0.1, st(sw * 0.8), 0.5);
    return s;
  };
  A.pedalsteel = (w, h, sw) => {
    let s = rect(0, h * 0.08, w, h * 0.5, st(sw), 1);
    s += rect(w * 0.04, h * 0.18, w * 0.92, h * 0.28, ln(sw * 0.4));
    for (let i = 0; i < 10; i++) s += line(w * 0.04, h * (0.2 + i * 0.026), w * 0.96, h * (0.2 + i * 0.026), ln(sw * 0.15));
    for (let i = 1; i < 12; i++) s += line(w * 0.04 + (w * 0.92 * i) / 12, h * 0.18, w * 0.04 + (w * 0.92 * i) / 12, h * 0.46, ln(sw * 0.2));
    [[0.03, 0.02], [0.92, 0.02], [0.03, 0.56], [0.92, 0.56]].forEach(([x, y]) => (s += rect(w * x, h * y, w * 0.05, h * 0.06, st(sw * 0.6))));
    s += rect(w * 0.2, h * 0.7, w * 0.5, h * 0.1, st(sw * 0.7), 0.5);
    for (let i = 0; i < 3; i++) s += rect(w * (0.25 + i * 0.14), h * 0.82, w * 0.08, h * 0.14, st(sw * 0.5), 0.3);
    return s + rect(w * 0.76, h * 0.74, w * 0.1, h * 0.2, st(sw * 0.6), 0.5);
  };
  A.lapsteel = (w, h, sw) => {
    let s = rect(w * 0.1, 0, w * 0.8, h * 0.12, st(sw), 0.5);
    s += path(np('M .2 0 L .8 0 L .85 .55 C .95 .7 1 .85 .9 1 L .1 1 C 0 .85 .05 .7 .15 .55 Z', 0, h * 0.1, w, h * 0.9), st(sw));
    for (let i = 1; i < 12; i++) s += line(w * 0.2, h * 0.12 + i * h * 0.045, w * 0.8, h * 0.12 + i * h * 0.045, ln(sw * 0.25));
    for (let i = 0; i < 6; i++) s += line(w * (0.3 + i * 0.08), h * 0.06, w * (0.3 + i * 0.08), h * 0.9, ln(sw * 0.15));
    return s + rect(w * 0.25, h * 0.72, w * 0.5, h * 0.06, st(sw * 0.6));
  };
  A.dulcimer = (w, h, sw) => {
    let s = rect(w * 0.3, 0, w * 0.4, h * 0.1, st(sw), 0.5);
    s += path(np('M .3 0 C .05 .1 0 .25 .12 .4 C .2 .5 .2 .55 .1 .65 C 0 .78 .05 .95 .3 1 L .7 1 C .95 .95 1 .78 .9 .65 C .8 .55 .8 .5 .88 .4 C 1 .25 .95 .1 .7 0 Z', 0, h * 0.08, w, h * 0.9), st(sw));
    s += rect(w * 0.42, h * 0.1, w * 0.16, h * 0.8, st(sw * 0.6));
    for (let i = 1; i < 14; i++) s += line(w * 0.42, h * 0.1 + (h * 0.8 * i) / 14, w * 0.58, h * 0.1 + (h * 0.8 * i) / 14, ln(sw * 0.25));
    s += path(`M ${f(w * 0.25)} ${f(h * 0.3)} c ${f(w * 0.04)} ${f(h * 0.02)} ${f(w * 0.04)} ${f(h * 0.05)} 0 ${f(h * 0.07)}`, ln(sw * 0.5)) + path(`M ${f(w * 0.75)} ${f(h * 0.3)} c ${f(-w * 0.04)} ${f(h * 0.02)} ${f(-w * 0.04)} ${f(h * 0.05)} 0 ${f(h * 0.07)}`, ln(sw * 0.5));
    return s;
  };
  A.hurdygurdy = (w, h, sw) => {
    let s = path(np(BODIES.oval, w * 0.05, h * 0.25, w * 0.9, h * 0.75), st(sw));
    s += rect(w * 0.3, 0, w * 0.4, h * 0.75, st(sw), 1);
    for (let i = 0; i < 9; i++) s += rect(w * 0.33, h * (0.05 + i * 0.075), w * 0.1, h * 0.04, st(sw * 0.4)) + rect(w * 0.57, h * (0.05 + i * 0.075), w * 0.1, h * 0.04, st(sw * 0.4));
    s += circ(w / 2, h * 0.86, m(w, h) * 0.2, ln(sw * 0.5)) + line(w / 2, h * 0.86, w * 0.92, h, ln(sw)) + circ(w * 0.92, h, sw * 1.2, st(sw * 0.5));
    return s;
  };
  A.tumbi = (w, h, sw) => circ(w / 2, h - w / 2, w / 2 * 0.95, st(sw)) + circ(w / 2, h - w / 2, w * 0.3, ln(sw * 0.4)) + rect(w * 0.4, 0, w * 0.2, h - w * 0.6, st(sw * 0.8), w * 0.1) + circ(w / 2, h * 0.06, w * 0.14, st(sw * 0.5)) + line(w / 2, h * 0.08, w / 2, h - w / 2, ln(sw * 0.2));
  A.sitar = (w, h, sw) => {
    const r = w / 2 * 0.96;
    let s = circ(w / 2, h - r, r, st(sw)) + circ(w / 2, h - r, r * 0.82, ln(sw * 0.3));
    s += rect(w * 0.36, h * 0.08, w * 0.28, h - r * 1.6 - h * 0.08, st(sw));
    for (let i = 1; i < 18; i++) s += path(`M ${f(w * 0.36)} ${f(h * 0.1 + i * h * 0.03)} q ${f(w * 0.14)} ${f(-h * 0.008)} ${f(w * 0.28)} 0`, ln(sw * 0.3));
    s += circ(w / 2, h * 0.12, w * 0.24, st(sw)) + rect(w * 0.44, 0, w * 0.12, h * 0.06, st(sw * 0.6));
    for (let i = 0; i < 7; i++) s += circ(w * 0.68, h * (0.2 + i * 0.045), w * 0.03, st(sw * 0.4));
    s += rect(w * 0.38, h - r * 0.7, w * 0.24, h * 0.025, st(sw * 0.6));
    return s;
  };
  A.stompbox = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), m(w, h) * 0.12);
    s += knobsRow(w * 0.25, w * 0.75, h * 0.18, o.knobs || 3, m(w, h) * 0.08, sw);
    s += circ(w * 0.5, h * 0.36, m(w, h) * 0.05, st(sw * 0.4, INK));
    s += circ(w * 0.5, h * 0.74, m(w, h) * 0.16, st(sw * 0.6)) + circ(w * 0.5, h * 0.74, m(w, h) * 0.09, ln(sw * 0.3));
    return s;
  };

  // Amps & keys -----------------------------------------------------------
  A.ampx = (w, h, sw, o) => {
    let s = U.ampTop(w, h, sw, { knobs: o.knobs ?? 6, corners: o.corners, label: o.label });
    if (o.piggy) s += rect(w * 0.1, h * 0.08, w * 0.8, h * 0.62, st(sw * 0.8), 1) + knobsRow(w * 0.2, w * 0.8, h * 0.6, 6, m(w, h) * 0.03, sw) + fitText(w / 2, h * 0.32, 'HEAD', w * 0.4, h * 0.2);
    if (o.uk) s += line(w * 0.03, h * 0.08, w * 0.97, h * 0.08, ln(sw * 0.4)) + rect(w * 0.06, h * 0.03, w * 0.88, h * 0.06, ln(sw * 0.3));
    if (o.steel) s += fitText(w / 2, h * 0.64, 'STEEL', w * 0.5, h * 0.2);
    return s;
  };
  A.kbonstand = (w, h, sw, o) => {
    let s = '';
    if (o.stand === 'x') s += line(w * 0.1, 0, w * 0.18, h, ln(sw * 1.3)) + line(w * 0.9, 0, w * 0.82, h, ln(sw * 1.3));
    else s += line(w * 0.18, h * 0.5, w * 0.06, 0, ln(sw * 1.2)) + line(w * 0.18, h * 0.5, w * 0.06, h, ln(sw * 1.2)) + line(w * 0.82, h * 0.5, w * 0.94, 0, ln(sw * 1.2)) + line(w * 0.82, h * 0.5, w * 0.94, h, ln(sw * 1.2));
    s += kb(w * 0.02, h * 0.1, w * 0.96, h * 0.8, sw, o.whites || 52);
    return s;
  };
  A.kbdouble = (w, h, sw, o) => {
    let s = line(w * 0.08, 0, w * 0.08, h, ln(sw * 1.4)) + line(w * 0.92, 0, w * 0.92, h, ln(sw * 1.4));
    s += kb(w * 0.04, 0, w * 0.92, h * 0.5, sw, o.top || 36);
    s += kb(0, h * 0.42, w, h * 0.58, sw, o.whites || 52);
    return s;
  };
  A.kbstand2 = (w, h, sw, o) => {
    let s = A.kbstand(w, h, sw, {});
    if (o.tiers === 2) s += line(w * 0.08, h * 0.05, w * 0.08, -h * 0.02, ln(sw)) + line(w * 0.92, h * 0.05, w * 0.92, -h * 0.02, ln(sw)) + rect(w * 0.04, 0, w * 0.08, h * 0.35, st(sw * 0.6)) + rect(w * 0.88, 0, w * 0.08, h * 0.35, st(sw * 0.6));
    return s;
  };
  A.grandp = (w, h, sw, o) => {
    const kh = h * (o.kh ?? 0.16);
    const body = 'M 0 1 L 0 .08 C 0 .02 .04 0 .12 0 C .30 0 .38 .10 .42 .25 C .46 .40 .55 .45 .80 .52 C .95 .56 1 .65 1 .75 L 1 1 Z';
    let s = path(np(body, 0, 0, w, h - kh), st(sw));
    if (o.lid === 'closed') {
      s += path(np(body, w * 0.02, (h - kh) * 0.015, w * 0.96, (h - kh) * 0.97), ln(sw * 0.4));
      s += line(w * 0.02, (h - kh) * 0.82, w * 0.98, (h - kh) * 0.82, ln(sw * 0.5));
    } else {
      // open lid: the prop stick and the strings under it
      for (let i = 1; i < 6; i++) s += line(w * (0.08 + i * 0.12), (h - kh) * 0.96, w * (0.06 + i * 0.07), (h - kh) * (0.12 + i * 0.07), ln(sw * 0.2));
      s += line(w * 0.9, (h - kh) * 0.62, w * 0.7, (h - kh) * 0.5, ln(sw * 1.2));
      s += circ(w * 0.3, (h - kh) * 0.65, m(w, h) * 0.02, ln(sw * 0.3)) + circ(w * 0.55, (h - kh) * 0.75, m(w, h) * 0.02, ln(sw * 0.3));
    }
    if (o.electric) s += fitText(w * 0.4, (h - kh) * 0.55, 'ELEC', w * 0.4, h * 0.12);
    s += kb(w * 0.02, h - kh - 0.5, w * 0.96, kh, sw, 52);
    return s;
  };
  A.harpsichord = (w, h, sw) => {
    const kh = h * 0.2;
    let s = path(np('M 0 1 L 0 .02 C 0 0 .1 0 .14 .02 C .3 .2 .5 .55 .9 .8 C 1 .86 1 .92 1 1 Z', 0, 0, w, h - kh), st(sw));
    for (let i = 1; i < 6; i++) s += line(w * i * 0.15, (h - kh) * 0.98, w * i * 0.11, (h - kh) * (0.1 + i * 0.12), ln(sw * 0.2));
    s += kb(w * 0.02, h - kh, w * 0.96, kh * 0.5, sw * 0.8, 35) + kb(w * 0.02, h - kh * 0.5, w * 0.96, kh * 0.5, sw * 0.8, 35);
    return s;
  };
  A.epsuitcase = (w, h, sw) => {
    let s = rect(0, h * 0.42, w, h * 0.58, st(sw), 1.5) + rect(w * 0.05, h * 0.5, w * 0.9, h * 0.4, ln(sw * 0.3));
    for (let i = 1; i < 10; i++) s += line(w * 0.05 + (w * 0.9 * i) / 10, h * 0.5, w * 0.05 + (w * 0.9 * i) / 10, h * 0.9, ln(sw * 0.2));
    s += kb(w * 0.02, 0, w * 0.96, h * 0.48, sw, 42);
    return s;
  };
  A.eplegs = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), h * 0.25);
    s += keysStrip(w * 0.06, h * 0.5, w * 0.88, h * 0.44, o.whites || 42, sw);
    s += knobsRow(w * 0.12, w * 0.3, h * 0.25, 4, m(w, h) * 0.035, sw);
    [[0.08, 0.15], [0.92, 0.15]].forEach(([x, y]) => (s += circ(w * x, h * y, m(w, h) * 0.06, st(sw * 0.6))));
    if (o.label) s += fitText(w * 0.6, h * 0.25, o.label, w * 0.3, h * 0.2);
    return s;
  };
  A.organ2 = (w, h, sw, o) => {
    let s = A.organ(w, h * (o.pedals ? 0.82 : 1), sw, {});
    if (o.sides) s += rect(-w * 0.0, 0, w * 0.04, h * 0.82, st(sw * 0.6)) + rect(w * 0.96, 0, w * 0.04, h * 0.82, st(sw * 0.6));
    if (o.pedals) {
      s += rect(w * 0.15, h * 0.84, w * 0.7, h * 0.16, st(sw * 0.8), 0.5);
      for (let i = 1; i < 13; i++) s += line(w * 0.15 + (w * 0.7 * i) / 13, h * 0.86, w * 0.15 + (w * 0.7 * i) / 13, h * 0.98, ln(sw * 0.3));
    }
    return s;
  };
  A.portorgan = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    for (let i = 0; i < 9; i++) s += rect(w * 0.1 + i * w * 0.045, h * 0.08, w * 0.025, h * 0.3, st(sw * 0.4));
    s += keysStrip(w * 0.04, h * 0.48, w * 0.92, h * 0.46, 35, sw);
    return s;
  };
  A.monosynth = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), 1);
    for (let r = 0; r < 3; r++) s += knobsRow(w * 0.08, w * 0.92, h * (0.1 + r * 0.12), 9, m(w, h) * 0.035, sw);
    s += rect(w * 0.02, h * 0.5, w * 0.08, h * 0.44, st(sw * 0.4)) + rect(w * 0.035, h * 0.58, w * 0.05, h * 0.06, ln(sw * 0.3));
    s += keysStrip(w * 0.12, h * 0.5, w * 0.84, h * 0.44, 22, sw);
    return s;
  };
  A.mellotron = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), 1.5) + rect(w * 0.06, h * 0.06, w * 0.88, h * 0.42, ln(sw * 0.4), 1);
    s += fitText(w / 2, h * 0.27, 'TAPES', w * 0.4, h * 0.2);
    s += keysStrip(w * 0.08, h * 0.62, w * 0.84, h * 0.32, 21, sw) + knobsRow(w * 0.2, w * 0.8, h * 0.55, 4, m(w, h) * 0.025, sw);
    return s;
  };
  A.clav = (w, h, sw) => {
    let s = poly([[0, h * 0.15], [w, h * 0.15], [w, h], [0, h]], st(sw)) + rect(w * 0.04, 0, w * 0.92, h * 0.2, st(sw * 0.8), 0.5);
    s += knobsRow(w * 0.1, w * 0.4, h * 0.3, 6, m(w, h) * 0.03, sw) + keysStrip(w * 0.05, h * 0.5, w * 0.9, h * 0.44, 35, sw);
    return s;
  };
  A.cimbalom = (w, h, sw) => {
    let s = poly([[w * 0.1, 0], [w * 0.9, 0], [w, h * 0.92], [0, h * 0.92]], st(sw));
    for (let i = 1; i < 14; i++) s += line(w * 0.1 * (1 - i / 14) + 0, (h * 0.92 * i) / 14, w - w * 0.1 * (1 - i / 14), (h * 0.92 * i) / 14, ln(sw * 0.2));
    s += line(w * 0.35, h * 0.02, w * 0.3, h * 0.9, ln(sw * 0.6)) + line(w * 0.7, h * 0.02, w * 0.75, h * 0.9, ln(sw * 0.6));
    s += rect(w * 0.3, h * 0.92, w * 0.4, h * 0.08, st(sw * 0.6));
    return s;
  };
  A.harp2 = (w, h, sw) => {
    // concert harp seen from above: the soundboard runs diagonally, column at the front
    let s = poly([[w * 0.06, h * 0.2], [w * 0.22, h * 0.02], [w * 0.98, h * 0.72], [w * 0.86, h * 0.92]], st(sw));
    for (let i = 1; i < 10; i++) s += line(w * (0.14 + i * 0.075), h * (0.12 + i * 0.07), w * (0.14 + i * 0.075) - w * 0.05, h * (0.12 + i * 0.07) + h * 0.05, ln(sw * 0.2));
    s += rect(0, h * 0.72, w * 0.22, h * 0.26, st(sw), 1) + line(w * 0.1, h * 0.72, w * 0.16, h * 0.15, ln(sw * 1.2));
    s += rect(w * 0.62, h * 0.82, w * 0.36, h * 0.16, st(sw), 1);
    for (let i = 0; i < 7; i++) s += rect(w * (0.64 + i * 0.048), h * 0.9, w * 0.03, h * 0.08, st(sw * 0.3, INK));
    return s;
  };

  // Winds -----------------------------------------------------------------
  A.wind = (w, h, sw, o) => {
    // straight woodwind with tone holes; bell at the bottom (front)
    const cx = w / 2;
    const tw = Math.min(w * (o.tube ?? 0.45), h * 0.06);
    let s = '';
    const bellH = o.bell === 'flare' ? h * 0.14 : o.bell === 'bulb' ? h * 0.1 : 0;
    s += rect(cx - tw / 2, h * (o.mouth ? 0.04 : 0), tw, h - bellH - (o.mouth ? h * 0.04 : 0), st(sw), tw * 0.4);
    if (o.mouth) s += poly([[cx - tw * 0.25, 0], [cx + tw * 0.25, 0], [cx + tw * 0.4, h * 0.045], [cx - tw * 0.4, h * 0.045]], st(sw * 0.6));
    if (o.bell === 'flare') s += path(`M ${f(cx - tw / 2)} ${f(h - bellH)} C ${f(cx - tw / 2)} ${f(h - bellH * 0.3)} ${f(cx - w * 0.48)} ${f(h - bellH * 0.2)} ${f(cx - w * 0.48)} ${f(h)} L ${f(cx + w * 0.48)} ${f(h)} C ${f(cx + w * 0.48)} ${f(h - bellH * 0.2)} ${f(cx + tw / 2)} ${f(h - bellH * 0.3)} ${f(cx + tw / 2)} ${f(h - bellH)} Z`, st(sw));
    if (o.bell === 'bulb') s += ell(cx, h - bellH * 0.55, w * 0.4, bellH * 0.5, st(sw));
    const n = o.holes ?? 7;
    for (let i = 0; i < n; i++) s += circ(cx, h * 0.2 + ((h * 0.6 - bellH) * i) / Math.max(n - 1, 1), tw * 0.22, st(sw * 0.3, i % 3 === 2 ? '#fff' : INK));
    if (o.side) s += rect(cx - tw / 2 - tw * 0.6, h * 0.12, tw * 0.6, h * 0.05, st(sw * 0.5));
    if (o.joints) for (let i = 1; i <= o.joints; i++) s += line(cx - tw / 2, (h * i) / (o.joints + 1), cx + tw / 2, (h * i) / (o.joints + 1), ln(sw * 0.5));
    return s;
  };
  A.flute = (w, h, sw) => {
    const tw = w * 0.7;
    let s = rect(w / 2 - tw / 2, 0, tw, h, st(sw), tw * 0.4);
    s += ell(w / 2, h * 0.1, tw * 0.25, h * 0.015, st(sw * 0.4, INK));
    for (let i = 0; i < 8; i++) s += circ(w / 2, h * (0.38 + i * 0.065), tw * 0.28, st(sw * 0.3));
    return s + line(w / 2 - tw / 2, h * 0.2, w / 2 + tw / 2, h * 0.2, ln(sw * 0.4)) + line(w / 2 - tw / 2, h * 0.86, w / 2 + tw / 2, h * 0.86, ln(sw * 0.4));
  };
  A.saxtop = (w, h, sw, o) => {
    // body tube curving into an upturned bell at the bottom
    const tw = w * (o.tube ?? 0.28);
    let s = '';
    if (o.straight) {
      s += path(`M ${f(w / 2 - tw * 0.2)} 0 L ${f(w / 2 + tw * 0.2)} 0 L ${f(w / 2 + tw * 0.6)} ${f(h * 0.82)} L ${f(w * 0.96)} ${f(h)} L ${f(w * 0.04)} ${f(h)} L ${f(w / 2 - tw * 0.6)} ${f(h * 0.82)} Z`, st(sw));
    } else {
      s += path(`M ${f(w * 0.3)} 0 C ${f(w * 0.3)} ${f(h * 0.06)} ${f(w * 0.36)} ${f(h * 0.1)} ${f(w * 0.36)} ${f(h * 0.16)}`, ln(sw * 1.3));
      s += path(`M ${f(w * 0.36 - tw / 2)} ${f(h * 0.15)} L ${f(w * 0.36 + tw / 2)} ${f(h * 0.15)} L ${f(w * 0.36 + tw * 0.75)} ${f(h * 0.74)} C ${f(w * 0.36 + tw * 0.8)} ${f(h * 0.97)} ${f(w * 0.36 - tw * 0.9)} ${f(h * 0.97)} ${f(w * 0.36 - tw * 0.75)} ${f(h * 0.74)} Z`, st(sw));
      s += circ(w * 0.66, h * 0.74, m(w, h) * 0.3, st(sw)) + circ(w * 0.66, h * 0.74, m(w, h) * 0.22, ln(sw * 0.4));
    }
    for (let i = 0; i < 6; i++) s += circ(o.straight ? w / 2 : w * 0.36 + tw * (0.1 + i * 0.05), h * (0.25 + i * 0.08), m(w, h) * 0.06, st(sw * 0.3));
    return s;
  };
  A.brasstop = (w, h, sw, o) => {
    // trumpet family: bell at the front (bottom), mouthpiece upstage (top)
    const r = w / 2 * 0.95;
    let s = '';
    if (o.slide) {
      s += rect(w * 0.22, 0, w * 0.18, h * 0.62, ln(sw * 0.9), w * 0.08) + line(w * 0.6, h * 0.02, w * 0.6, h - r * 1.6, ln(sw * 1.1));
      s += rect(w * 0.16, h * 0.58, w * 0.3, h * 0.04, st(sw * 0.5));
    } else {
      s += rect(w * 0.38, h * 0.02, w * 0.24, h - r * 2.2, ln(sw * 0.9), w * 0.1);
      for (let i = 0; i < 3; i++) s += circ(w / 2, h * 0.28 + i * h * 0.1, w * 0.13, st(sw * 0.6));
    }
    s += line(w / 2, 0, w / 2, h * 0.08, ln(sw * 1.2)) + circ(w / 2, sw, w * 0.06, st(sw * 0.5));
    s += path(`M ${f(w / 2 - w * 0.08)} ${f(h - r * 2.2)} C ${f(w / 2 - w * 0.08)} ${f(h - r * 0.9)} ${f(w / 2 - r)} ${f(h - r * 0.4)} ${f(w / 2 - r)} ${f(h)} L ${f(w / 2 + r)} ${f(h)} C ${f(w / 2 + r)} ${f(h - r * 0.4)} ${f(w / 2 + w * 0.08)} ${f(h - r * 0.9)} ${f(w / 2 + w * 0.08)} ${f(h - r * 2.2)} Z`, st(sw));
    return s;
  };
  A.lowbrass = (w, h, sw, o) => {
    // tuba / euphonium: big upturned bell, coiled tubing and valves
    const r = m(w, h * 0.7) / 2 * 0.95;
    let s = ell(w / 2, h * 0.55, w * 0.46, h * 0.42, ln(sw * 1.2));
    s += ell(w / 2, h * 0.6, w * 0.3, h * 0.28, ln(sw * 0.8));
    for (let i = 0; i < (o.valves || 4); i++) s += circ(w * (0.3 + i * 0.12), h * 0.85, m(w, h) * 0.06, st(sw * 0.6));
    s += circ(w / 2, h * 0.38, r, st(sw)) + circ(w / 2, h * 0.38, r * 0.82, ln(sw * 0.4)) + circ(w / 2, h * 0.38, r * 0.3, ln(sw * 0.3));
    s += line(w * 0.2, h * 0.75, w * 0.08, h * 0.98, ln(sw * 1.1));
    return s;
  };
  A.bassoon = (w, h, sw, o) => {
    const tw = w * 0.38;
    let s = rect(w * 0.08, 0, tw, h * 0.98, st(sw), tw * 0.3) + rect(w * 0.54, h * 0.18, tw, h * 0.8, st(sw), tw * 0.3);
    s += rect(w * 0.08, h * 0.88, w * 0.84, h * 0.12, st(sw), h * 0.04);
    s += path(`M ${f(w * 0.73)} ${f(h * 0.18)} C ${f(w * 0.73)} ${f(h * 0.08)} ${f(w * 0.92)} ${f(h * 0.06)} ${f(w * 0.98)} ${f(h * 0.02)}`, ln(sw * 0.8));
    for (let i = 0; i < 5; i++) s += circ(w * 0.27, h * (0.3 + i * 0.1), tw * 0.15, st(sw * 0.3, INK));
    if (o.contra) s += line(w * 0.08, h * 0.45, w * 0.46, h * 0.45, ln(sw * 0.5)) + line(w * 0.54, h * 0.55, w * 0.92, h * 0.55, ln(sw * 0.5));
    return s;
  };
  A.harmonica = (w, h, sw) => {
    let s = rect(0, 0, w, h, st(sw), h * 0.2);
    for (let i = 1; i < 10; i++) s += rect(w * 0.05 + (w * 0.9 * i) / 10 - w * 0.02, h * 0.55, w * 0.04, h * 0.35, st(sw * 0.2, INK));
    return s;
  };
  A.bagpipes = (w, h, sw, o) => {
    let s = ell(w * 0.5, h * 0.55, w * 0.3, h * 0.22, st(sw));
    const drones = o.drones ?? 3;
    for (let i = 0; i < drones; i++) {
      const a = -PI / 2 - 0.5 + i * 0.35;
      const x1 = w * 0.5 + Math.cos(a) * w * 0.15, y1 = h * 0.5;
      const len = h * (i === 0 ? 0.55 : 0.4);
      const x2 = x1 + Math.cos(a) * len * 0.6, y2 = y1 + Math.sin(a) * len;
      s += line(x1, y1, x2, y2, ln(sw * 1.3)) + circ(x2, y2, m(w, h) * 0.045, st(sw * 0.6));
    }
    s += line(w * 0.62, h * 0.72, w * 0.72, h * 0.98, ln(sw * 1.4)) + circ(w * 0.72, h * 0.98, m(w, h) * 0.03, st(sw * 0.5));
    s += line(w * 0.68, h * 0.42, w * 0.9, h * 0.3, ln(sw * 0.8));
    s += path(`M ${f(w * 0.25)} ${f(h * 0.48)} q ${f(w * 0.1)} ${f(-h * 0.06)} ${f(w * 0.2)} 0`, ln(sw * 0.4));
    return s;
  };
  A.ocarina = (w, h, sw) => {
    let s = path(np('M .5 0 C .9 0 1 .3 1 .55 C 1 .85 .8 1 .5 1 C .2 1 0 .85 0 .55 C 0 .3 .1 0 .5 0 Z', 0, h * 0.12, w, h * 0.88), st(sw));
    s += rect(w * 0.38, 0, w * 0.24, h * 0.2, st(sw * 0.7), 0.3);
    [[0.3, 0.45], [0.7, 0.45], [0.25, 0.65], [0.75, 0.65], [0.4, 0.8], [0.6, 0.8]].forEach(([x, y]) => (s += circ(w * x, h * y, m(w, h) * 0.06, st(sw * 0.3, INK))));
    return s;
  };

  // People ----------------------------------------------------------------
  // A player seen from above, with their instrument in front of them.
  function figure(w, h, sw, o = {}) {
    const cx = w / 2;
    const bw = Math.min(w * 0.85, 22), bd = Math.min(h * 0.5, 12);
    const by = o.by ?? h * 0.42;
    let s = '';
    if (o.chair) {
      const cy = Math.max(sw, by - bd * 0.9);
      s += rect(cx - bw * 0.42, cy, bw * 0.84, by + bd - cy, st(sw * 0.6), 2) + rect(cx - bw * 0.42, cy, bw * 0.84, bd * 0.35, st(sw * 0.6), 1.5);
    }
    const armsY = by + bd * 0.1;
    const reach = o.reach ?? h * 0.25;
    if (o.arms !== false) {
      s += path(`M ${f(cx - bw * 0.42)} ${f(armsY)} C ${f(cx - bw * 0.5)} ${f(armsY + reach * 0.8)} ${f(cx - bw * (o.armSpread ?? 0.25))} ${f(armsY + reach)} ${f(cx - bw * (o.armSpread ?? 0.12))} ${f(armsY + reach)}`, ln(sw * 1.6));
      s += path(`M ${f(cx + bw * 0.42)} ${f(armsY)} C ${f(cx + bw * 0.5)} ${f(armsY + reach * 0.8)} ${f(cx + bw * (o.armSpread ?? 0.25))} ${f(armsY + reach)} ${f(cx + bw * (o.armSpread ?? 0.12))} ${f(armsY + reach)}`, ln(sw * 1.6));
    }
    s += ell(cx, by, bw / 2, bd / 2, st(sw));
    const hr = Math.min(bw * 0.2, bd * 0.42);
    if (o.female) s += ell(cx, by - hr * 0.3, hr * 1.12, hr * 1.25, st(sw * 0.6)) ;
    s += circ(cx, by, hr, st(sw));
    s += poly([[cx - hr * 0.25, by + hr * 0.9], [cx + hr * 0.25, by + hr * 0.9], [cx, by + hr * 1.35]], st(sw * 0.7));
    return s;
  }
  U.figure = figure;
  A.player = (w, h, sw, o) => {
    const inst = o.inst || 'none';
    const cx = w / 2;
    let under = '', over = '';
    // Place an instrument drawing (natural size iw x ih) rotated by `deg`,
    // centred near (px, py), scaled down to fit maxW x maxH and kept inside the box.
    const place = (kind, iw, ih, opts, deg, px, py, maxW = w, maxH = h) => {
      const a = (deg * PI) / 180;
      const ew = Math.abs(iw * Math.cos(a)) + Math.abs(ih * Math.sin(a));
      const eh = Math.abs(iw * Math.sin(a)) + Math.abs(ih * Math.cos(a));
      const k = Math.min(1, (maxW * 0.98) / ew, (maxH * 0.98) / eh);
      const x = Math.min(Math.max(px, (ew * k) / 2 + 0.2), w - (ew * k) / 2 - 0.2);
      const y = Math.min(Math.max(py, (eh * k) / 2 + 0.2), h - (eh * k) / 2 - 0.2);
      return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)}) scale(${f(k)}) translate(${f(-iw / 2)} ${f(-ih / 2)})">${A[kind](iw, ih, sw * 0.8 / k, opts)}</g>`;
    };
    const fo = { female: o.female, chair: o.seated };
    const GTR = {
      acoustic: [15, 40, 'stringed', { body: 'acoustic', bodyStart: 0.44, neck: 0.13, head: 0.18 }],
      electric: [12.5, 38, 'stringed', { body: 'electric', bodyStart: 0.52, pickups: 2 }],
      bass: [13, 45, 'stringed', { body: 'electric', bodyStart: 0.6, pickups: 1, tuners: 4 }],
      reso: [14, 40, 'stringed', { body: 'acoustic', bodyStart: 0.45, reso: true }],
      mandolin: [10, 26, 'stringed', { body: 'tear', bodyStart: 0.4, tuners: 8, strings: 8, neck: 0.16, head: 0.22 }],
      banjo: [13, 37, 'banjo', {}],
    };
    switch (inst) {
      case 'acoustic': case 'electric': case 'bass': case 'reso': case 'mandolin': case 'banjo': {
        // held across the waist; the neck points to the player's left (the viewer's right)
        const [iw, ih, kind, opts] = GTR[inst];
        fo.by = o.seated ? h * 0.32 : h * 0.34;
        fo.reach = h * 0.3;
        over = place(kind, iw, ih, opts, 75, cx, o.seated ? h * 0.62 : h * 0.72, w, h * 0.55);
        break;
      }
      case 'upright':
        fo.by = h * 0.28; fo.reach = h * 0.25;
        over = place('stringed', 27, 72, { body: 'violin', bodyStart: 0.48, neck: 0.1, head: 0.14, tuners: 4, fholes: true, headShape: 'scroll', endpin: true }, 20, w * 0.55, h * 0.6, w * 0.7, h * 0.95);
        break;
      case 'keys':
        under = g(0, h * 0.62, U.keyboardTop(w, h * 0.38, sw, { whites: 52, startA: true }));
        fo.by = h * 0.3; fo.reach = h * 0.3; fo.armSpread = 0.4;
        break;
      case 'perc':
        under = g(w * 0.08, h * 0.52, A.congas(w * 0.84, h * 0.46, sw * 0.8, { n: 3 }));
        fo.by = h * 0.28; fo.reach = h * 0.22; fo.armSpread = 0.35;
        break;
      case 'drums':
        return A.kit(w, h, sw, { toms: 2 }) + g(w * 0.5 - 11, h * 0.02, figure(22, 22, sw, { by: 7, reach: 10, armSpread: 0.6, female: o.female }));
      case 'trumpet':
        fo.by = h * 0.3; fo.reach = h * 0.2; fo.armSpread = 0.06;
        over = place('brasstop', 6, 19, {}, 0, cx, h * 0.68, w, h * 0.62);
        break;
      case 'trombone':
        fo.by = h * 0.2; fo.reach = h * 0.2; fo.armSpread = 0.05;
        over = place('brasstop', 9, 38, { slide: true }, 0, cx, h * 0.62, w, h * 0.78);
        break;
      case 'sax':
        fo.by = h * 0.3; fo.reach = h * 0.26;
        over = place('saxtop', 11, 32, {}, 8, cx + 1, h * 0.66, w, h * 0.66);
        break;
      case 'hurdy':
        over = place('hurdygurdy', 14, 26, {}, 90, cx, h * 0.72, w, h * 0.5);
        fo.by = h * 0.36;
        break;
      case 'dulcimer':
        fo.by = h * 0.28; fo.chair = true; fo.reach = h * 0.28;
        under = g(w * 0.1, h * 0.56, A.table(w * 0.8, h * 0.42, sw * 0.8, {}));
        over = place('dulcimer', 12, 36, {}, 90, cx, h * 0.77, w * 0.75, h * 0.38);
        break;
      case 'pipes':
        fo.by = h * 0.6;
        over = place('bagpipes', 20, 36, { drones: 3 }, 180, cx - 2, h * 0.4, w, h * 0.8);
        break;
      case 'accordion':
        fo.reach = h * 0.2; fo.armSpread = 0.5; fo.by = h * 0.36;
        over = place('accordion', 18, 10, {}, 0, cx, h * 0.74, w * 0.8, h * 0.5);
        break;
      case 'violin':
        // on the player's left shoulder, pointing forward and out to their left
        fo.by = h * 0.38;
        over = place('stringed', 8, 24, { body: 'violin', bodyStart: 0.4, neck: 0.18, head: 0.2, tuners: 4, fholes: true, headShape: 'scroll', frets: 0 }, 150, w * 0.68, h * 0.6, w * 0.5, h * 0.8);
        break;
      case 'cello':
        fo.by = h * 0.22; fo.chair = true;
        over = place('stringed', 17, 48, { body: 'violin', bodyStart: 0.42, neck: 0.12, head: 0.16, tuners: 4, fholes: true, headShape: 'scroll', endpin: true, frets: 0 }, 15, cx, h * 0.58, w * 0.7, h * 0.85);
        break;
      case 'conductor':
        under = rect(0, 0, w, h, st(sw * 1.2), 1) + rect(w * 0.06, h * 0.06, w * 0.88, h * 0.88, ln(sw * 0.4), 1);
        over = g(w * 0.25, h * 0.7, A.musicstand(w * 0.5, h * 0.28, sw * 0.8, {}));
        fo.by = h * 0.38; fo.reach = h * 0.12; fo.armSpread = 0.7;
        break;
      case 'viola':
        fo.by = h * 0.38;
        over = place('stringed', 9, 26, { body: 'violin', bodyStart: 0.4, neck: 0.18, head: 0.2, tuners: 4, fholes: true, headShape: 'scroll', frets: 0 }, 150, w * 0.68, h * 0.6, w * 0.5, h * 0.8);
        break;
      case 'flute':
        // held out to the player's right (the viewer's left)
        fo.by = h * 0.32; fo.reach = h * 0.24; fo.armSpread = 0.3;
        over = place('flute', 2.6, 27, {}, 96, cx - w * 0.14, h * 0.56, w * 0.85, h * 0.4);
        break;
      case 'clarinet': case 'oboe':
        fo.by = h * 0.3; fo.reach = h * 0.24; fo.armSpread = 0.08;
        over = place('wind', 4, 25, { bell: 'flare', mouth: true }, 0, cx, h * 0.68, w * 0.5, h * 0.62);
        break;
      case 'bassoon':
        fo.by = h * 0.36;
        over = place('bassoon', 7, 40, {}, 25, cx + 3, h * 0.58, w, h * 0.75);
        break;
      case 'horn':
        fo.by = h * 0.32; fo.armSpread = 0.3;
        over = place('horn', 15, 15, {}, 0, cx - 4, h * 0.7, w * 0.6, h * 0.5);
        break;
      case 'thorn': case 'baritone': case 'euph':
        fo.by = h * 0.28; fo.armSpread = 0.4;
        over = place('lowbrass', 12, 18, { valves: 3 }, 0, cx, h * 0.7, w * 0.6, h * 0.55);
        break;
      case 'tuba':
        fo.by = h * 0.26; fo.armSpread = 0.45;
        over = place('lowbrass', 17, 24, { valves: 4 }, 0, cx, h * 0.66, w * 0.75, h * 0.66);
        break;
      case 'harp':
        fo.by = h * 0.3; fo.chair = true; fo.armSpread = 0.2;
        over = place('harp', 16, 30, {}, 0, cx + w * 0.18, h * 0.66, w * 0.6, h * 0.66);
        break;
      // hands forward to something that is its own piece on the plot
      case 'pianist': case 'mallets': case 'sticks': case 'rigless':
        fo.by = h * 0.4; fo.reach = h * 0.3; fo.armSpread = 0.3;
        break;
      default:
        fo.arms = false;
        fo.by = h / 2;
    }
    if (o.wheels) {
      const bw = Math.min(w * 0.85, 22), wl = Math.min(22, h * 0.8), y = Math.max(0, (fo.by ?? h * 0.42) - wl * 0.35);
      under += rect(cx - bw / 2 - 2.8, y, 2.4, wl, st(sw * 0.7), 1) + rect(cx + bw / 2 + 0.4, y, 2.4, wl, st(sw * 0.7), 1);
    }
    return under + figure(w, h, sw, fo) + over;
  };
  A.rotary = (w, h, sw) => {
    let s = U.speakerTop(w, h, sw, { horn: false });
    s += circ(w / 2, h * 0.42, m(w, h) * 0.3, ln(sw * 0.6)) + line(w / 2 - m(w, h) * 0.26, h * 0.42, w / 2 + m(w, h) * 0.26, h * 0.42, ln(sw * 0.8));
    s += path(`M ${f(w / 2 + m(w, h) * 0.36)} ${f(h * 0.3)} A ${f(m(w, h) * 0.38)} ${f(m(w, h) * 0.38)} 0 0 1 ${f(w / 2 + m(w, h) * 0.2)} ${f(h * 0.74)}`, ln(sw * 0.5));
    return s;
  };

  // Monitors, PA, cables, power -------------------------------------------
  A.wedge2 = (w, h, sw, o) => {
    if (!o.low) return U.wedgeTop(w, h, sw);
    let s = poly([[0, 0], [w, 0], [w * 0.97, h], [w * 0.03, h]], st(sw));
    s += rect(w * 0.04, h * 0.04, w * 0.92, h * 0.55, st(sw * 0.6), 1);
    for (let i = 1; i < 12; i++) s += line(w * 0.04 + (w * 0.92 * i) / 12, h * 0.06, w * 0.04 + (w * 0.92 * i) / 12, h * 0.57, ln(sw * 0.25));
    return s;
  };
  A.personalmix = (w, h, sw) => tripod(w / 2, h * 0.55, m(w, h) * 0.45, sw, 90) + rect(w * 0.08, h * 0.1, w * 0.84, h * 0.6, st(sw), 0.4) + knobsRow(w * 0.2, w * 0.8, h * 0.3, 4, m(w, h) * 0.06, sw) + rect(w * 0.3, h * 0.45, w * 0.4, h * 0.14, st(sw * 0.5), 0.2);
  A.bodypack = (w, h, sw, o) => {
    let s = rect(0, h * 0.2, w, h * 0.8, st(sw), m(w, h) * 0.15);
    if (o.wired) s += path(`M ${f(w / 2)} ${f(h * 0.2)} C ${f(w / 2)} ${f(-h * 0.1)} ${f(w * 0.1)} ${f(h * 0.05)} 0 ${f(-h * 0.05)}`, ln(sw * 0.6));
    else s += line(w * 0.8, h * 0.2, w * 0.8, 0, ln(sw));
    s += circ(w * 0.3, h * 0.3, m(w, h) * 0.06, st(sw * 0.4)) + rect(w * 0.2, h * 0.45, w * 0.6, h * 0.25, ln(sw * 0.4), 0.2);
    return s;
  };
  A.spkstand = (w, h, sw, o) => {
    let s = tripod(w / 2, h / 2, m(w, h) * 0.48, sw);
    if (o.sub) s = rect(0, h * 0.2, w, h * 0.8, st(sw), 1) + line(w * 0.1, h * 0.25, w * 0.9, h * 0.95, ln(sw * 0.4)) + line(w * 0.9, h * 0.25, w * 0.1, h * 0.95, ln(sw * 0.4));
    s += g(w * 0.15, o.sub ? h * 0.02 : h * 0.25, U.speakerTop(w * 0.7, h * (o.sub ? 0.5 : 0.5), sw, { horn: true }));
    return s;
  };
  A.columnpa = (w, h, sw) => {
    let s = rect(w * 0.12, h * 0.15, w * 0.76, h * 0.7, st(sw), 1);
    s += rect(w * 0.12, h * 0.7, w * 0.76, h * 0.15, st(sw * 0.6), 0.5);
    for (let i = 1; i < 8; i++) s += line(w * 0.12 + (w * 0.76 * i) / 8, h * 0.71, w * 0.12 + (w * 0.76 * i) / 8, h * 0.84, ln(sw * 0.25));
    s += rect(w * 0.4, h * 0.3, w * 0.2, h * 0.45, st(sw), 0.5) + line(w * 0.4, h * 0.7, w * 0.6, h * 0.7, ln(sw * 0.6));
    return s;
  };
  A.sidefill = (w, h, sw) => U.speakerTop(w, h, sw, { horn: true, label: 'FILL' }) + line(w * 0.03, h * 0.5, w * 0.97, h * 0.5, ln(sw * 0.4));
  // Cable symbol: a line with a connector at each end.
  function plug(cx, cy, r, type, sw, up) {
    const dir = up ? -1 : 1;
    if (type === 'xf') return circ(cx, cy, r, st(sw)) + [-0.4, 0.4, 0].map((k, i) => circ(cx + k * r, cy + (i === 2 ? 0.4 : -0.25) * r * dir, r * 0.15, st(sw * 0.3))).join('');
    if (type === 'xm') return circ(cx, cy, r, st(sw)) + [-0.4, 0.4, 0].map((k, i) => circ(cx + k * r, cy + (i === 2 ? 0.4 : -0.25) * r * dir, r * 0.17, st(sw * 0.3, INK))).join('');
    // 1/4in jack: barrel + tip (+ ring when balanced)
    let s = rect(cx - r * 0.5, cy - r * 0.9, r, r * 1.8, st(sw), r * 0.2);
    const tipY = cy + dir * r * 0.9;
    s += rect(cx - r * 0.22, Math.min(tipY, tipY + dir * r * 1.1), r * 0.44, r * 1.1, st(sw * 0.6));
    if (type === 'trs') s += line(cx - r * 0.22, tipY + dir * r * 0.55, cx + r * 0.22, tipY + dir * r * 0.55, ln(sw * 0.5));
    return s;
  }
  A.cableicon = (w, h, sw, o) => {
    const ends = o.ends || ['xf', 'xm'];
    const topN = o.topN || 1, botN = o.botN || 1;
    const r = Math.min(w / Math.max(topN, botN) / 2, h * 0.12) * 0.9;
    let s = '';
    const xs = (n) => Array.from({ length: n }, (_, i) => (w * (i + 0.5)) / n);
    xs(topN).forEach((x) => (s += path(`M ${f(x)} ${f(h * 0.15)} C ${f(x)} ${f(h * 0.4)} ${f(w / 2)} ${f(h * 0.35)} ${f(w / 2)} ${f(h * 0.5)}`, ln(sw * 0.6))));
    xs(botN).forEach((x) => (s += path(`M ${f(w / 2)} ${f(h * 0.5)} C ${f(w / 2)} ${f(h * 0.65)} ${f(x)} ${f(h * 0.6)} ${f(x)} ${f(h * 0.85)}`, ln(sw * 0.6))));
    xs(topN).forEach((x) => (s += plug(x, h * 0.12, r, ends[0], sw * 0.7, true)));
    xs(botN).forEach((x) => (s += plug(x, h * 0.88, r, ends[1], sw * 0.7, false)));
    if (o.powered) s += circ(w / 2, h / 2, r * 0.7, st(sw * 0.5, INK));
    if (o.bal) s += rect(w / 2 - r * 0.5, h * 0.44, r, h * 0.12, st(sw * 0.4));
    return s;
  };
  A.ports = (w, h, sw) => {
    const n = 5, cw = w / n;
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = cw * i + cw * 0.1, ww = cw * 0.8;
      if (i === 0) s += poly([[x, h * 0.2], [x + ww, h * 0.2], [x + ww * 0.85, h * 0.8], [x + ww * 0.15, h * 0.8]], st(sw * 0.4)); // VGA
      else if (i === 1) s += circ(x + ww / 2, h / 2, Math.min(ww, h) * 0.38, st(sw * 0.4)); // S-video
      else if (i === 2) s += poly([[x, h * 0.3], [x + ww, h * 0.3], [x + ww, h * 0.55], [x + ww * 0.85, h * 0.75], [x + ww * 0.15, h * 0.75], [x, h * 0.55]], st(sw * 0.4)); // HDMI
      else if (i === 3) s += [0.2, 0.5, 0.8].map((k) => circ(x + ww * k, h / 2, Math.min(ww * 0.14, h * 0.3), st(sw * 0.3))).join(''); // component
      else s += circ(x + ww / 2, h / 2, Math.min(ww, h) * 0.3, st(sw * 0.4)) + circ(x + ww / 2, h / 2, Math.min(ww, h) * 0.1, st(sw * 0.3, INK)); // composite
    }
    return s;
  };
  A.projtruss = (w, h, sw, o) => {
    const n = o.n || 1;
    let s = U.trussStraight(w, h * 0.22, sw * 0.7);
    for (let i = 0; i < n; i++) {
      const pw = Math.min(w / n, w) * 0.8;
      s += g((w / n) * i + (w / n - pw) / 2, h * 0.28, A.projector(pw, h * 0.72, sw, {}));
    }
    return s;
  };

  // Furniture, staging, production -----------------------------------------
  A.musicstandlamp = (w, h, sw) => A.musicstand(w, h, sw, {}) + rect(w * 0.6, h * 0.04, w * 0.25, h * 0.14, st(sw * 0.6), 0.5) + line(w * 0.72, h * 0.18, w * 0.65, h * 0.2, ln(sw * 0.6));
  A.bigband = (w, h, sw, o) => {
    let s = poly([[0, h * 0.62], [w, h * 0.62], [w * 0.96, h], [w * 0.04, h]], st(sw)) + rect(w * 0.04, h * 0.62, w * 0.92, h * 0.08, st(sw * 0.6));
    s += fitText(w / 2, h * 0.84, o.label || 'BAND', w * 0.6, h * 0.2);
    if (o.chair !== false) s += g(w * 0.15, h * 0.05, A.chair(w * 0.7, h * 0.48, sw, {}));
    return s;
  };
  A.podium = (w, h, sw, o) => {
    let s = A.lectern(w, h, sw, {});
    if (o.mic) s += line(w * 0.7, h * 0.65, w * 0.55, h * 0.28, ln(sw * 0.8)) + circ(w * 0.55, h * 0.28, m(w, h) * 0.05, st(sw * 0.6, INK));
    return s;
  };
  A.baffle = (w, h, sw) => {
    let s = rect(0, h * 0.3, w, h * 0.4, st(sw), 0.5);
    for (let i = 1; i < 12; i++) s += line((w * i) / 12, h * 0.32, (w * i) / 12, h * 0.68, ln(sw * 0.25));
    s += rect(w * 0.08, 0, w * 0.05, h, st(sw * 0.7)) + rect(w * 0.87, 0, w * 0.05, h, st(sw * 0.7));
    return s;
  };
  A.djsetup = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 1) + rect(1.5, 1.5, w - 3, h - 3, ln(sw * 0.3), 0.5);
    const style = o.style || 'tt';
    const dw = w * 0.28, dh = h * 0.6;
    const deck = style === 'cdj' ? 'cdj' : 'turntable';
    s += g(w * 0.06, h * 0.2, A[deck](dw, dh, sw, {}));
    s += g(w * 0.66, h * 0.2, A[deck](dw, dh, sw, {}));
    s += g(w * 0.41, h * 0.2, A.djmixer(w * 0.18, dh, sw, {}));
    if (o.laptop) s += g(w * 0.4, h * 0.02, A.laptop(w * 0.2, h * 0.17, sw, {}));
    return s;
  };
  A.djmixer = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw), 0.6);
    const n = o.ch || 4;
    for (let i = 0; i < n; i++) {
      const x = w * 0.1 + ((w * 0.8) * (i + 0.5)) / n;
      for (let k = 0; k < 4; k++) s += circ(x, h * (0.1 + k * 0.11), Math.min((w * 0.8) / n / 3, h * 0.035), ln(sw * 0.3));
      s += line(x, h * 0.58, x, h * 0.8, ln(sw * 0.3)) + rect(x - (w * 0.8) / n / 4, h * 0.66, (w * 0.8) / n / 2, h * 0.04, st(sw * 0.3, INK));
    }
    s += line(w * 0.3, h * 0.9, w * 0.7, h * 0.9, ln(sw * 0.4)) + rect(w * 0.46, h * 0.87, w * 0.08, h * 0.06, st(sw * 0.3, INK));
    return s;
  };
  A.rackcase = (w, h, sw, o) => {
    let s = rect(0, 0, w, h, st(sw * 1.2), 1);
    s += rect(w * 0.06, h * 0.08, w * 0.88, h * 0.84, ln(sw * 0.5));
    s += rect(w * 0.06, h * 0.86, w * 0.88, h * 0.06, st(sw * 0.6)) + rect(w * 0.06, h * 0.08, w * 0.88, h * 0.06, st(sw * 0.6));
    const c = m(w, h) * 0.12;
    [[0, 0], [w - c, 0], [0, h - c], [w - c, h - c]].forEach(([x, y]) => (s += rect(x, y, c, c, st(sw * 0.5), c * 0.3)));
    s += fitText(w / 2, h / 2, o.label || 'RACK', w * 0.6, h * 0.3);
    return s;
  };
  A.rackunit = (w, h, sw, o) => {
    let s = rect(w * 0.05, 0, w * 0.9, h, st(sw), 0.4);
    s += rect(0, h * 0.84, w, h * 0.16, st(sw), 0.3) + circ(w * 0.025, h * 0.92, h * 0.03, st(sw * 0.3)) + circ(w * 0.975, h * 0.92, h * 0.03, st(sw * 0.3));
    s += fitText(w / 2, h * 0.42, o.label || '', w * 0.7, h * 0.4);
    return s;
  };
  A.cdplayer = (w, h, sw) => rect(0, 0, w, h, st(sw), 0.5) + circ(w * 0.5, h * 0.42, m(w, h) * 0.32, ln(sw * 0.4)) + circ(w * 0.5, h * 0.42, m(w, h) * 0.05, ln(sw * 0.3)) + rect(w * 0.1, h * 0.84, w * 0.8, h * 0.1, st(sw * 0.5), 0.3);
  A.barstool = (w, h, sw) => circ(w / 2, h / 2, m(w, h) / 2 * 0.98, ln(sw * 0.7)) + circ(w / 2, h / 2, m(w, h) * 0.36, st(sw)) + circ(w / 2, h / 2, m(w, h) * 0.24, ln(sw * 0.4));
  A.curtain = (w, h, sw, o) => {
    const pleat = o.pleat || 6;
    const n = Math.max(2, Math.round(w / pleat));
    let d = `M 0 ${f(h / 2)}`;
    for (let i = 0; i < n; i++) d += ` Q ${f((w * (i + 0.5)) / n)} ${f(i % 2 ? h * 0.95 : h * 0.05)} ${f((w * (i + 1)) / n)} ${f(h / 2)}`;
    let s = line(0, h * 0.05, w, h * 0.05, ln(sw * 0.5)) + path(d, ln(sw * 1.1));
    if (o.label) s += fitText(w / 2, -h * 0.9, o.label, w * 0.5, h * 2);
    return s;
  };
  A.trusstri = (w, h, sw) => {
    let s = line(0, 0, w, 0, ln(sw * 1.2)) + line(0, h, w, h, ln(sw * 1.2)) + line(0, h / 2, w, h / 2, ln(sw * 1.2));
    const n = Math.max(2, Math.round(w / h));
    for (let i = 0; i < n; i++) {
      const x1 = (w * i) / n, x2 = (w * (i + 1)) / n;
      s += line(x1, 0, x2, h / 2, ln(sw * 0.4)) + line(x1, h, x2, h / 2, ln(sw * 0.4));
    }
    return s + line(0, 0, 0, h, ln(sw * 1.2)) + line(w, 0, w, h, ln(sw * 1.2));
  };
})();
