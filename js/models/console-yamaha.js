/*
 * Yamaha desks, drawn as seen from above (see consoles.js). Each plan() works
 * in millimetres: u from the operator's left edge, v from the back edge, so one
 * drawing covers every slope. Positions follow the maker's top views; the
 * artwork is original, with model names as plain text.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { specs, keys, channel, dca, TINT } = kit;

  const ORANGE = '#ff8a1c', CYAN = '#2ec4ff', RED = '#e8473c', CAP = '#d8dbe0';
  const lit = (P, p) => P.r() < p;
  const span = (a, b, n) => Array.from({ length: n }, (_, i) => (n > 1 ? a + ((b - a) * i) / (n - 1) : (a + b) / 2));

  // the chrome "touch and turn" encoder on its pale plate
  function touchTurn(P, u, v, w = 40) {
    P.rect(u - w / 2, v - 4, w, 16, '#d6d8dc', 3);
    P.knob(u, v, 9, { body: '#c3c7ce', top: '#eceef1', ptr: '#3c3f45', h: 22 });
  }
  // a row of LED meter columns in a dark window
  function ledBlock(P, u, v, w, h, groups, o = {}) {
    P.rect(u - 4, v - 4, w + 8, h + 8, o.bg || '#0b0c0e', 3);
    const n = groups.reduce((a, b) => a + b, 0), gap = o.gap != null ? o.gap : 6;
    const cw = (w - gap * (groups.length - 1)) / n;
    let x = u;
    groups.forEach((g) => {
      for (let i = 0; i < g; i++) P.meter(x + cw * i + cw * 0.18, v, cw * 0.64, h, { segs: o.segs || 12, level: 0.25 + P.r() * 0.6 });
      x += cw * g + gap;
    });
  }
  const usb = (P, u, v) => {
    P.frame(u - 16, v - 12, 32, 24, 'rgba(230,232,236,0.4)', 0.8, 3);
    P.rect(u - 7, v - 4, 14, 6, '#08080a', 1);
    P.rect(u - 5.5, v - 2.5, 11, 3, '#8d9197');
  };

  /* ----------------------------------------------------------------- CL */

  // Banks of eight below, the Centralogic eight under the screen, the
  // selected-channel block and screen on the raised back
  function cl(model, W) {
    const five = W > 1000, one = W < 700;
    const at = { a: one ? null : 57, b: one ? 53 : 244, lk: one ? 221 : 412, c: one ? 270 : 461, uk: one ? 434 : 625, r: five ? 764 : null, k2: five ? 939 : null, m: five ? 981 : one ? 576 : 767, panel: one ? 105 : 296 };

    function strip(P, cx, ch, o = {}) {
      P.knob(cx, 326, 6.4, { ring: ch.col, h: 14 });
      P.btn(cx, 351, 12, 9, { c: CYAN, lit: lit(P, 0.06) });
      P.meter(cx - 2, 361, 4, 22, { segs: 6 });
      P.btn(cx, 395, 13, 9, { c: ORANGE, lit: lit(P, 0.86) });
      P.lcd(cx - 9, 406, 18, 16, { bg: ch.col, name: ch.name, num: ch.num });
      P.fader(cx, 433, 90, { cap: o.cap || CAP, cw: 11, cl: 22 });
      P.text(cx, 537, o.num || String(ch.num), 6, '#a9aeb7');
    }
    function bank(P, u, n, name, o) {
      P.plate(u - 13, 311, 20.4 * (n - 1) + 26, 236, '#2c2e33', 4);
      for (let i = 0; i < n; i++) strip(P, u + 20.4 * i, name(i), o);
    }
    function plan(P) {
      if (at.a != null) bank(P, at.a, 8, (i) => channel(i));
      bank(P, at.b, 8, (i) => channel((one ? 0 : 8) + i));
      bank(P, at.c, 8, (i) => channel((one ? 8 : 16) + i));
      if (at.r != null) bank(P, at.r, 8, (i) => channel(24 + i));
      bank(P, at.m, 2, (i) => ({ name: i ? 'MONO' : 'ST L/R', col: '#e8b530', num: i ? 'B' : 'A' }), { cap: '#e9ebee' });
      // bank select keys
      keys(P, at.lk - 6, 368, 1, 8, 12, 10, 0, 7, { lit: (i) => (i === 0 ? '#2fd07a' : null) });
      if (at.k2 != null) keys(P, at.k2 - 7, 360, 1, 8, 14, 9, 0, 9, { lit: (i) => (i === 3 ? '#2fd07a' : null) });
      // scene memory, fader bank and user defined keys
      const k = at.uk;
      P.text(k + 30, 318, 'SCENE MEMORY', 6, '#c6cbd3');
      [[k + 14, 340], [k + 31, 331], [k + 31, 349], [k + 48, 340]].forEach(([x, y]) => P.btn(x, y, 14, 10, {}));
      keys(P, k + 6, 368, 1, 8, 14, 10, 0, 8, { lit: (i) => (i === 2 ? '#2fd07a' : null) });
      for (let i = 0; i < 8; i++) P.rect(k + 24, 372 + i * 18, 22, 3, 'rgba(230,232,236,0.5)');
      P.frame(k + 56, 366, 62, 152, 'rgba(230,232,236,0.45)', 0.8, 3);
      P.text(k + 87, 373, 'USER DEFINED', 5.4, '#c6cbd3');
      keys(P, k + 63, 382, 2, 6, 20, 13, 9, 9, { lit: () => (lit(P, 0.8) ? '#ff7a5c' : null) });
      P.knob(k + 112, 334, 9, { body: '#1a1c20', top: '#c9cdd3', ptr: '#17181b', h: 24, scale: true });

      /* the raised back */
      const p = at.panel;
      // selected channel: the grey panel holding the knobs and the screen
      P.plate(p, 8, 376, 281, '#4a4d54', 10);
      P.btn(p + 18, 28, 12, 10, { c: '#2fd07a', lit: true });
      P.btn(p + 36, 28, 12, 10, {});
      P.text(p + 92, 28, 'SELECTED CHANNEL', 7.5, '#e9ebef');
      [p + 23, p + 46].forEach((u) => [52, 80, 109, 138, 167, 197, 227, 256].forEach((v, j) => P.knob(u, v, 7.2, { top: ['#c8395a', '#c8395a', '#3670c8', '#3670c8', '#22a0bd', '#22a0bd', '#7558c4', '#7558c4'][j], ptr: '#ffffff', h: 12 })));
      [[p + 80, 58, '#e8e8e8'], [p + 112, 58, '#3a3c42'], [p + 80, 92, '#d8453c'], [p + 112, 92, '#3a3c42'], [p + 98, 120, '#3fb7d8']].forEach(([u, v, c]) => P.knob(u, v, 8, { top: c, h: 13 }));
      [p + 78, p + 100, p + 123].forEach((u) => [152, 187, 222, 256].forEach((v) => P.knob(u, v, 7.4, { top: '#27aaa4', ptr: '#ffffff', h: 12 })));
      // the touch screen with the Centralogic strips under it
      P.screen(p + 150, 42, 208, 216, { style: 'yamaha', page: 'channels', n: 8, bezel: 4, raise: 3 });
      for (let i = 0; i < 9; i++) P.line(at.c - 10.2 + 20.4 * i, 262, at.c - 10.2 + 20.4 * i, 312, 'rgba(230,232,236,0.3)', 0.8);
      // user defined knobs beside the screen
      const x = p + 401;
      [102, 140, 178, 216].forEach((v) => {
        P.frame(x - 14, v - 17, 28, 33, 'rgba(230,232,236,0.35)', 0.8, 2);
        P.knob(x, v, 8, { h: 18, body: '#0f1012', top: '#2a2c31' });
      });
      // the right-hand end: meters on the biggest desk, then the logo and USB
      if (five) {
        ledBlock(P, 728, 38, 282, 80, [8, 16, 8, 3]);
        ['MIX', 'MATRIX', 'STEREO'].forEach((t, i) => P.text([800, 930, 990][i], 130, t, 6, '#aab0b9'));
      }
      const lx = five ? 975 : W - 78;
      P.text(lx, 154, model, 24, '#eef0f4', 'center', 800);
      P.text(lx - (five ? 75 : 0), five ? 156 : 172, 'DIGITAL MIXING CONSOLE', 5.4, '#c6cbd3');
      usb(P, lx + 8, 220);
      // the empty left-hand end carries the model name, and the tablet bar sits below it
      if (!one) P.text(161, 165, model, 62, '#34363c', 'center', 800);
      P.slab(one ? 30 : 72, 275, one ? 62 : 196, 8, 16, '#c9cdd3');
    }

    const spec = {
      W, D: 667, H: 299,
      skin: { body: '#1b1c20', surface: '#212227', plate: '#2c2e33', cheek: '#232428', text: '#e8eaee', dim: '#8d939d', accent: CYAN },
      rest: { d: 118, h: 80, col: '#101113', gloss: true },
      cheek: { t: 30, lift: 8, trim: '#8a9099' },
      deck: [[118, 76], [362, 122], [660, 296]],
      plan,
    };
    if (!five) {
      // the clip-on meter bridge above the screen
      const c = at.panel + 188;
      spec.humps = [{
        x0: c - 193, x1: c + 193, col: '#3d4046', top: [[636, 290], [652, 376], [665, 378]], surface: '#4a4d53',
        face: (P, sp, i) => {
          if (i) return;
          P.rect(7, 7, P.w - 14, P.l - 14, '#121316', 4);
          ledBlock(P, 20, 15, P.w - 40, P.l - 36, [8, 16, 8, 3], { gap: 10, bg: '#0b0c0e' });
          ['MIX', 'MATRIX', 'STEREO MONO'].forEach((t, j) => P.text(P.w * [0.33, 0.68, 0.91][j], P.l - 12, t, 6.5, '#c9ced6'));
        },
      }];
    }
    return spec;
  }
  specs['y-cl5'] = cl('CL5', 1053);
  specs['y-cl3'] = cl('CL3', 839);
  specs['y-cl1'] = cl('CL1', 648);

  /* ----------------------------------------------------------------- QL */

  // one screen panel on the raised back, faders in eights below
  function ql(model, W) {
    const five = W > 600, o = W - 468; // the screen module keeps to the right
    function strip(P, cx, ch, cap) {
      P.btn(cx, 302, 13, 10, { c: CYAN, lit: lit(P, 0.06) });
      P.meter(cx - 2, 312, 4, 22, { segs: 6 });
      P.btn(cx, 345, 13, 10, { c: ORANGE, lit: lit(P, 0.86) });
      P.lcd(cx - 9.6, 356, 19, 15, { bg: ch.col, name: ch.name, num: ch.num });
      P.fader(cx, 380, 98, { cap: cap || CAP, cw: 11, cl: 24 });
      P.text(cx, 489, String(ch.num), 6, '#9aa0a9');
    }
    function plan(P) {
      const groups = five ? [30, 210, 390, 570] : [32, 212];
      groups.forEach((u, b) => {
        P.frame(u - 12, 290, 21.5 * 7 + 24, 204, 'rgba(230,232,236,0.22)', 0.8, 3);
        for (let i = 0; i < 8; i++) strip(P, u + 21.5 * i, channel(b * 8 + i));
      });
      const m = five ? 755 : 398;
      for (let i = 0; i < 2; i++) strip(P, m + 24 * i, { name: i ? 'MONO' : 'ST', col: '#e44438', num: i ? 'B' : 'A' }, RED);
      // the screen panel
      P.plate(o + 20, 14, 352, 248, '#55585f', 12);
      keys(P, o + 30, 40, 2, 6, 20, 13, 6, 18, { lit: (i) => (i === 0 ? '#2fd07a' : null) });
      P.screen(o + 92, 40, 196, 186, { style: 'yamaha', page: 'mix', n: 8, bezel: 5, raise: 4 });
      [[o + 314, 52, '#e8e8e8'], [o + 345, 46, '#e8e8e8'], [o + 326, 84, '#d8453c'], [o + 353, 80, '#9aa0a9'], [o + 312, 118, '#9aa0a9'], [o + 344, 112, '#9aa0a9']].forEach(([u, v, c]) => P.knob(u, v, 8.5, { top: c, ptr: '#17181b', h: 15 }));
      [o + 308, o + 330, o + 353].forEach((u) => P.knob(u, 150, 8, { top: '#27aaa4', h: 13 }));
      keys(P, o + 302, 172, 3, 1, 18, 12, 6, 0, { lit: (i) => (i === 0 ? CYAN : null) });
      touchTurn(P, o + 344, 212, 34);
      keys(P, o + 298, 244, 4, 1, 14, 10, 5, 0, { lit: (i) => (i === 0 ? '#2fd07a' : null) });
      // user defined keys and USB to the right of the panel
      P.text(o + 420, 30, model, 22, '#eef0f4', 'center', 800);
      usb(P, o + 420, 60);
      keys(P, o + 392, 84, 2, 6, 24, 14, 8, 14, { lit: (i) => (i === 0 ? RED : null) });
      if (five) {
        // the perforated cover over the back left, with its tablet pegs
        P.rect(26, 20, 342, 232, '#1a1b1f', 8);
        for (let v = 30; v < 246; v += 8) for (let u = 36; u < 360; u += 8) P.dot(u + (v % 16 ? 4 : 0), v, 1.2, '#0c0d0f');
        P.text(197, 130, model, 66, '#2e3035', 'center', 800);
        [110, 250].forEach((u) => P.knob(u, 236, 5, { body: '#b9bec6', top: '#e6e8eb', h: 24, ang: 0 }));
      }
    }
    return {
      W, D: 563, H: 272,
      skin: { body: '#1a1b1f', surface: '#202126', plate: '#2b2d32', cheek: '#1b1c20', text: '#e8eaee', dim: '#8d939d', accent: CYAN },
      rest: { d: 70, h: 62, col: '#141518' },
      cheek: { t: 16, lift: 9 },
      deck: [[70, 58], [284, 104], [548, 266]],
      plan,
    };
  }
  specs['y-ql5'] = ql('QL5', 828);
  specs['y-ql1'] = { ...ql('QL1', 468), D: 562 };

  /* ----------------------------------------------------------------- TF */

  // silver fader deck under a black back panel with a small screen
  function tf(model, W, banks) {
    const s = W - 866; // the control block keeps to the right
    function strip(P, cx, ch, master) {
      P.btn(cx, 258, 15, 11, { c: master ? '#c9cdd3' : '#8d929b', lit: lit(P, 0.05) });
      P.knob(cx, 274, 5, { h: 6, top: '#2b2d31' });
      P.meter(cx - 2, 282, 4, 18, { segs: 5 });
      P.btn(cx, 310, 15, 11, { c: ORANGE, lit: lit(P, 0.86) });
      P.rect(cx - 10.5, 330, 21, 34, '#0b0c0e', 1.5);
      P.text(cx, 342, master ? 'ST' : ch.name, 6, '#f2f3f5');
      P.text(cx, 351, master ? 'L/R' : 'ch ' + ch.num, 4.8, '#aeb3bc');
      P.rect(cx - 9, 357, 18, 4, master ? '#e44438' : ch.col);
      P.fader(cx, 378, 100, { cap: master ? RED : '#1b1c1f', line: '#f2f3f5', tick: 'rgba(20,22,26,0.55)', cw: 12, cl: 26 });
      P.text(cx, 505, master ? 'MASTER' : String(ch.num), 6, '#33363d');
    }
    function plan(P) {
      // the black back panel
      P.rect(0, 0, W, 227, '#141518');
      for (let v = 40; v < 210; v += 13) for (let u = 40; u < s + 380; u += 13) P.dot(u, v, 1.4, '#050506');
      if (s + 380 > 140) P.text(Math.max(110, (s + 414) / 2), 108, model, 56, '#34363c', 'center', 800);
      // stereo input strips
      P.frame(s + 412, 18, 60, 168, 'rgba(230,232,236,0.45)', 0.9, 4);
      P.text(s + 442, 26, 'ST IN', 6.5, '#d7dbe1');
      [s + 427, s + 455].forEach((u) => {
        P.btn(u, 65, 18, 14, { c: '#9298a1' });
        P.knob(u, 90, 6, { h: 8 });
        P.btn(u, 128, 18, 12, { c: ORANGE, lit: true });
        P.knob(u, 162, 10, { ring: ORANGE, top: '#3a3c42' });
      });
      P.screen(s + 506, 44, 154, 104, { style: 'yamaha', page: 'mix', n: 8, bezel: 9, raise: 5 });
      span(s + 525, s + 628, 4).forEach((u) => P.knob(u, 204, 8, { h: 14, top: '#3a3c42' }));
      touchTurn(P, s + 690, 180, 30);
      // user defined keys, effects and sends
      P.plate(s + 700, 30, 108, 132, '#22242a', 6);
      keys(P, s + 705, 42, 3, 2, 18, 11, 8, 12, { lit: () => ORANGE });
      keys(P, s + 785, 42, 1, 2, 20, 11, 0, 12, {});
      [101, 134].forEach((v) => {
        keys(P, s + 705, v - 6, 1, 1, 20, 12, 0, 0, {});
        P.btn(s + 765, v, 18, 12, { c: ORANGE, lit: true });
        P.knob(s + 792, v, 9, { ring: ORANGE, top: '#3a3c42' });
      });
      P.plate(s + 700, 190, 104, 32, '#d9dbdf', 6);
      [s + 715, s + 742, s + 772].forEach((u, i) => P.btn(u + 4, 206, 22, 14, { c: i ? '#777c85' : '#2fd07a', lit: !i }));
      ledBlock(P, s + 820, 34, 18, 72, [2], { gap: 0 });
      [130, 150].forEach((v, i) => P.knob(s + 828, v, 6 + i * 2, { h: 10 }));
      P.text(s + 817, 17, model, 17, '#f0f2f5', 'center', 800);
      // the silver deck
      P.rect(0, 227, W, 307, '#b7bbc1');
      for (let b = 0; b < banks; b++) {
        const u = 46 + 186 * b;
        P.plate(u - 13, 238, 22.3 * 7 + 26, 276, '#a9aeb5', 4);
        for (let i = 0; i < 8; i++) strip(P, u + 22.3 * i, channel(b * 8 + i));
      }
      const m = 46 + 186 * (banks - 1) + 22.3 * 7 + 24;
      strip(P, m, { name: 'ST', col: '#e44438', num: 'L/R' }, true);
      keys(P, W - 58, 244, 2, 6, 17, 9, 6, 10, { c: '#2b2d32' });
      keys(P, W - 58, 362, 2, 7, 17, 9, 6, 10, { c: '#2b2d32', lit: (i) => (i === 13 ? ORANGE : null) });
    }
    return {
      W, D: 599, H: 225,
      skin: { body: '#a6abb2', surface: '#b7bbc1', plate: '#a9aeb5', cheek: '#9ba0a8', text: '#17181b', dim: '#4a4e56', accent: CYAN },
      rest: { d: 66, h: 58, col: '#bfc3c9', gloss: true },
      cheek: { t: 22, lift: 5, metal: 0.55, rough: 0.34 },
      deck: [[66, 52], [372, 100], [590, 218]],
      cols: ['#b7bbc1', '#141518'],
      plan,
    };
  }
  specs['y-tf5'] = tf('TF5', 866, 4);
  specs['y-tf3'] = tf('TF3', 716, 3);
  specs['y-tf1'] = tf('TF1', 510, 2);

  /* ---------------------------------------------------------------- DM3 */

  specs['y-dm3'] = {
    W: 320, D: 455, H: 140,
    skin: { body: '#17181b', surface: '#1d1e22', plate: '#26282d', cheek: '#141518', text: '#e8eaee', dim: '#8d939d', accent: CYAN },
    rest: { d: 40, h: 40, col: '#101113', gloss: true },
    cheek: { t: 10, lift: 4 },
    deck: [[40, 36], [262, 70], [455, 136]],
    plan(P) {
      P.screen(14, 8, 204, 152, { style: 'yamaha', page: 'mix', n: 9, bezel: 6, raise: 4 });
      usb(P, 252, 20);
      P.frame(236, 40, 34, 62, 'rgba(230,232,236,0.4)', 0.8, 3);
      P.knob(252, 56, 9, { body: '#b9bec6', top: '#17181b', h: 10 });
      P.knob(252, 86, 8, { h: 14 });
      P.text(258, 154, 'DM3', 16, '#f0f2f5', 'center', 800);
      // eight faders and the master
      const at = [...span(36, 176, 8), 204];
      at.forEach((cx, i) => {
        const main = i === 8, ch = channel(i);
        P.plate(cx - 9.2, 168, 18.4, 268, '#5a5d64', 6);
        P.btn(cx, 199, 14, 11, { c: '#2fd07a', lit: i === 0, label: 'SEL' });
        P.btn(cx, 214, 12, 8, { label: 'CUE' });
        P.btn(cx, 228, 14, 10, { c: ORANGE, lit: true, label: 'ON' });
        P.fader(cx, 262, 134, { cap: main ? RED : CAP, cw: 13, cl: 34 });
        P.text(cx, 424, main ? 'MAIN' : String(ch.num), 6, '#eef0f4');
      });
      touchTurn(P, 262, 216, 54);
      P.frame(232, 250, 66, 68, 'rgba(230,232,236,0.6)', 0.9, 4);
      P.text(265, 256, 'FADER BANK', 5.4, '#e8eaee');
      keys(P, 238, 264, 2, 3, 20, 11, 14, 6, { lit: (i) => (i === 0 ? '#2fd07a' : null) });
      P.rect(232, 324, 66, 16, '#dfe1e4', 4);
      P.btn(263, 332, 18, 10, { c: '#2b6cff', lit: true });
      P.frame(232, 346, 66, 84, 'rgba(230,232,236,0.6)', 0.9, 4);
      keys(P, 239, 356, 2, 3, 19, 14, 15, 12, { lit: () => '#ffae1a' });
    },
  };

  /* ------------------------------------------------------- DM7 and DM5 */

  // DM7: two wide screens and a small one, a tall black hood behind them
  function dm7(model, W, compact) {
    const D = 564;
    function strip(P, cx, ch, o = {}) {
      P.plate(cx - 9.6, 250, 19.2, 262, '#54575e', 3);
      P.knob(cx, 268, 6.6, { h: 13 });
      P.rect(cx - 5, 278, 10, 4, o.ring || ch.col, 2);
      P.btn(cx, 301, 15, 11, { c: '#2fd07a', lit: !!o.sel, label: 'SEL' });
      P.btn(cx, 319, 14, 10, { label: 'CUE' });
      P.btn(cx, 338, 15, 12, { c: ORANGE, lit: true, label: 'ON' });
      P.fader(cx, 376, 108, { cap: CAP, cw: 13, cl: 24 });
      P.text(cx, 502, o.num || String(ch.num), 6, '#eef0f4');
    }
    // the column between banks: touch and turn, user keys with their little screens
    function middle(P, u) {
      touchTurn(P, u, 261, 30);
      P.btn(u, 297, 10, 9, {});
      P.btn(u, 322, 10, 9, { c: '#2fd07a', lit: true });
      [344, 405, 467].forEach((v, j) => {
        [u - 11, u + 11].forEach((x, i) => {
          P.lcd(x - 9, v, 18, 17, { bg: '#dbe8ff', fg: '#1d2a55', name: ['IN 1', 'IN 13', 'TALK', 'MUTE', 'SCN-', 'SCN+'][j * 2 + i] });
          P.rect(x - 9, v + 19, 18, 3, j === 1 ? '#ff6aa0' : '#2fe0c4');
          P.btn(x, v + 34, 11, 10, { c: j === 0 && !i ? '#2fd07a' : null, lit: j === 0 && !i });
        });
      });
    }
    const keyCol = (P, u) => keys(P, u - 6, 108, 1, 7, 12, 10, 0, 7, { lit: (i) => (i === 1 ? '#2fd07a' : null) });
    function screen(P, u, v, w, h, page, seed, n) {
      P.screen(u, v, w, h, { style: 'yamaha', page, n, seed, bezel: 6, raise: 4 });
      if (n > 6) for (let i = 0; i < n; i++) P.rect(u + (w / n) * i + 2, v + h + 9, w / n - 4, 12, '#63676e', 1);
    }
    function plan(P) {
      P.rect(0, 0, W, D, '#1f2025');
      const first = compact ? 0 : 1;
      let u = 0;
      if (!compact) {
        // left bay: screen, keys, twelve faders
        screen(P, 46, 107, 261, 119, 'channels', 0, 12);
        keyCol(P, 325);
        span(61, 288, 12).forEach((x, i) => strip(P, x, channel(i), { ring: '#e8e8e8', sel: i === 0 }));
        middle(P, 331);
        u = 307;
      }
      // main bay: screen over twelve faders, the small screen over the last four
      screen(P, u + 46, 107, 261, 119, first ? 'eq' : 'channels', 12, 12);
      keyCol(P, u + 327);
      screen(P, u + 354, 109, 92, 117, 'meters', 30, 6);
      span(u + 61, u + 288, 12).forEach((x, i) => strip(P, x, channel(first * 12 + i), { sel: i === 0 }));
      middle(P, u + 331);
      span(u + 369, u + 431, 4).forEach((x, i) => strip(P, x, { name: 'DCA', col: ['#ffffff', '#3c8cff', '#2fe08a', '#ff8a8a'][i], num: 'ABCD'[i] }, { num: 'ABCD'[i] }));
      P.line(8, 240, W - 8, 240, '#0c0d0f', 3);
    }
    return {
      W, D, H: 324,
      skin: { body: '#191a1e', surface: '#1f2025', plate: '#54575e', cheek: '#141518', text: '#e8eaee', dim: '#8d939d', accent: '#38b6ff' },
      rest: { d: 50, h: 62, col: '#111214' },
      cheek: { t: 22, lift: 8 },
      // the last two decks are the face and top of the hood behind the screens
      deck: [[50, 58], [318, 112], [464, 244], [474, 312], [556, 318]],
      cols: ['#1f2025', '#1f2025', '#17181b', '#202126'],
      plan: (P, sp, i) => (i < 2 ? plan(P) : null),
    };
  }
  specs['y-dm7'] = dm7('DM7', 793, false);
  specs['y-dm7c'] = dm7('DM7 COMPACT', 468, true);

  // DM5: one or two screens, encoders beside each, a utility screen by each bank
  function dm5(model, W, bays) {
    const D = 441;
    function strip(P, cx, ch, master) {
      P.rect(cx - 9.5, 209, 19, 20, '#6b6f76', 1.5);
      P.plate(cx - 9.8, 238, 19.6, 162, '#5b5f66', 3);
      P.fader(cx, 262, 108, { cap: CAP, cw: 13, cl: 24, line: master ? '#ff5a4d' : '#f7f7f7' });
      P.text(cx, 388, master ? master : String(ch.num), 6.5, master ? '#17181b' : '#eef0f4');
      if (master) {
        P.rect(cx - 9.8, 378, 19.6, 20, '#c9cdd3', 2);
        P.text(cx, 388, master, 8, '#17181b', 'center', 700);
      }
    }
    function bay(P, u, page, seed, from, master) {
      P.screen(u + 47, 67, 293, 134, { style: 'yamaha', page, n: 13, seed, bezel: 5, raise: 3 });
      // user defined knobs and the touch and turn knob
      P.plate(u + 358, 66, 48, 116, '#6b6f76', 6);
      [81, 108, 135, 164].forEach((v, i) => P.knob(u + 382, v, 10, { body: '#c3c7ce', top: '#2a2c31', ring: ['#3c8cff', '#3c8cff', '#2fe08a', '#ff9d2e'][i], h: 18 }));
      touchTurn(P, u + 382, 194, 46);
      span(u + 58, u + 285, 12).forEach((x, i) => strip(P, x, channel(from + i)));
      strip(P, u + 307, channel(from), master);
      // the utility screen
      P.plate(u + 331, 256, 75, 144, '#4a4d54', 8);
      P.screen(u + 342, 266, 52, 94, { style: 'tablet', page: 'mix', n: 4, seed: seed + 3, bezel: 3, raise: 2 });
    }
    function plan(P) {
      P.line(8, 231, W - 8, 231, '#0c0d0f', 3);
      P.text(W - 150, 49, model, 14, '#f0f2f5', 'center', 800);
      if (bays === 2) {
        bay(P, 0, 'channels', 0, 0, 'B');
        bay(P, 378, 'eq', 12, 12, 'A');
      } else bay(P, -4, 'channels', 0, 0, 'A');
    }
    return {
      W, D, H: 235,
      skin: { body: '#1a1b1f', surface: '#24252a', plate: '#5b5f66', cheek: '#141518', text: '#e8eaee', dim: '#8d939d', accent: '#38b6ff' },
      rest: { d: 34, h: 58, col: '#111214' },
      cheek: { t: 22, lift: 8 },
      deck: [[34, 54], [208, 84], [412, 224], [441, 226]],
      plan,
    };
  }
  specs['y-dm5'] = dm5('DM5', 826, 2);
  specs['y-dm5c'] = dm5('DM5 COMPACT', 446, 1);

  /* -------------------------------------------------------------- Rivage */

  // big gunmetal surfaces: banks of twelve below, screens (or the knob panel)
  // standing up behind them
  function rivage(model, W, D, H, bays, o = {}) {
    const k = (W - 2 * 46 - (bays.length * 12 + 2) * 30) / (bays.length + 2); // gaps
    const pitch = 30, bayW = 12 * pitch;
    const bx = bays.map((_, i) => 46 + k + i * (bayW + k));
    const mx = 46 + k + bays.length * (bayW + k);
    const front = o.front || 95, mid = Math.round(D * 0.52), top = Math.round(D * 0.86);
    const vTop = D - top, vMid = D - mid; // plan depth of the raised section
    function strip(P, cx, ch, master) {
      const v = vMid + 12, len = D - front - 6 - v;
      const at = (f) => v + f * len;
      P.btn(cx, at(0.04), 18, 11, { c: '#38b6ff', lit: lit(P, 0.05), label: 'SEL' });
      P.lcd(cx - 12, at(0.1), 24, at(0.2) - at(0.1), { bg: ch.col, name: ch.name });
      P.knob(cx, at(0.285), 8.4, { ring: ch.col, top: '#c9ced6', ptr: '#17181b', h: 17 });
      P.meter(cx + 9, at(0.24), 3.4, at(0.36) - at(0.24), { segs: 8 });
      P.btn(cx, at(0.4), 17, 11, { c: ORANGE, lit: lit(P, 0.85), label: 'ON' });
      P.btn(cx, at(0.47), 16, 10, { c: '#ffd23a', lit: lit(P, 0.06), label: 'CUE' });
      P.fader(cx, at(0.52), at(0.97) - at(0.52), { cap: master ? RED : CAP, cw: 14, cl: 30 });
    }
    function plan(P) {
      const sv = vTop + 14, sh = vMid - vTop - 62;
      bays.forEach((what, b) => {
        const x = bx[b];
        P.plate(x - 8, vMid + 2, bayW + 16, D - front - vMid - 2, '#484b52', 5);
        for (let i = 0; i < 12; i++) strip(P, x + pitch * (i + 0.5), channel(b * 12 + i));
        if (what === 'screen') {
          P.screen(x + 28, sv, bayW - 56, sh, { style: 'yamaha', page: ['channels', 'eq', 'meters'][b], seed: b * 12, n: 12, bezel: 12, raise: 6, frame: '#15161a' });
          for (let i = 0; i < 8; i++) P.knob(x + (bayW / 8) * (i + 0.5), vMid - 28, 10, { ring: '#38b6ff', top: '#c9ced6', ptr: '#17181b' });
        } else if (what === 'panel') {
          // the selected channel surface: blocks of encoders with small displays
          P.plate(x - 6, vTop + 6, bayW + 40, vMid - vTop - 14, '#55585f', 8);
          const rows = 5, rh = (vMid - vTop - 44) / rows;
          for (let j = 0; j < rows; j++) {
            const y = vTop + 30 + rh * j;
            for (let c = 0; c < 3; c++) {
              const u = x + 2 + c * 76;
              P.frame(u, y + 2, 70, rh - 5, 'rgba(230,232,236,0.3)', 0.8, 2);
              P.knob(u + 14, y + rh * 0.55, 7.6, { ring: j % 2 ? '#38b6ff' : '#ff5a4d', top: '#9aa0a9', h: 14 });
              P.knob(u + 56, y + rh * 0.55, 7.6, { ring: j % 2 ? '#38b6ff' : '#ff5a4d', top: '#9aa0a9', h: 14 });
              P.lcd(u + 26, y + rh * 0.28, 18, rh * 0.34, { bg: '#5ea8ff' });
            }
            P.btn(x + 242, y + rh * 0.5, 18, 11, { c: '#2fd07a', lit: lit(P, 0.4) });
            for (let c = 0; c < 2; c++) P.knob(x + 276 + c * 42, y + rh * 0.55, 8, { ring: '#ff5a4d', top: '#9aa0a9', h: 14 });
          }
        } else if (what === 'keys') {
          // blank back with a few keys, as on the smallest surface
          P.text(x + bayW - 60, vTop + 26, 'DIGITAL MIXING', 6, '#c6cbd3');
          keys(P, x + 30, vMid - 74, 6, 2, 34, 16, 14, 16, { lit: (i) => (i === 1 ? '#38b6ff' : null) });
          [0, 1, 2, 3].forEach((i) => P.knob(x + 60 + i * 70, vTop + 70, 11, { ring: '#38b6ff', top: '#c9ced6', ptr: '#17181b' }));
        }
      });
      // master bay: scene keys, encoders, stereo faders
      P.plate(mx - 6, vMid + 2, 2 * pitch + 12, D - front - vMid - 2, '#40434a', 5);
      for (let i = 0; i < 2; i++) strip(P, mx + pitch * (i + 0.5), { name: i ? 'ST B' : 'ST A', col: '#e44438' }, true);
      usb(P, mx + 30, vTop + 26);
      [vTop + 66, vTop + 104].forEach((v) => P.knob(mx + 30, v, 12, { top: '#2a2c31' }));
      keys(P, mx + 6, vTop + 130, 2, 3, 22, 14, 6, 8, { lit: (i) => (i === 0 ? RED : null) });
      P.text(mx - 20, vTop - 4 > 12 ? vTop - 4 : 12, 'RIVAGE ' + model, 15, '#eef0f4', 'center', 800);
    }
    return {
      W, D, H,
      skin: { body: '#2b2d33', surface: '#3a3d44', plate: '#484b52', cheek: '#3d4047', text: '#e8eaee', dim: '#9aa0a9', accent: '#38b6ff' },
      rest: { d: front, h: 76, col: o.wood || '#141416', gloss: true },
      cheek: { t: 46, lift: 18, metal: 0.6, rough: 0.34 },
      deck: [[front, 72], [mid, 138], [top, H - 14], [top + 22, H], [D, H - 8]],
      cols: ['#3a3d44', '#3a3d44', '#1d1e22', '#1d1e22'],
      plan: (P, sp, i) => (i < 2 ? plan(P) : null),
    };
  }
  specs['y-pm10'] = rivage('PM10', 1549, 848, 417, ['screen', 'screen', 'panel'], { wood: '#4e1b14', front: 110 });
  specs['y-pm10s'] = rivage('PM10-S', 1128, 848, 417, ['screen', 'panel'], { wood: '#4e1b14', front: 110 });
  specs['y-pm7'] = rivage('PM7', 1549, 848, 417, ['screen', 'screen', 'panel']);
  specs['y-pm5'] = rivage('PM5', 1444, 643, 414, ['screen', 'screen', 'screen']);
  specs['y-pm3'] = rivage('PM3', 1145, 650, 385, ['keys', 'screen', 'keys']);

  /* --------------------------------------------------------------- M7CL */

  // wide and flat, two rows of faders each side of a raised screen section
  function m7cl(model, W) {
    const D = 701, wide = W > 1100, o = wide ? 0 : -214;
    function strip(P, cx, v0, v1, ch, cap) {
      const h = v1 - v0;
      P.btn(cx, v0 + 12, 17, 13, { c: '#3d8dff', lit: true, label: 'SEL' });
      P.btn(cx, v0 + 29, 14, 9, { c: '#ffd23a', lit: lit(P, 0.06), label: 'CUE' });
      P.meter(cx - 2, v0 + 38, 4, h * 0.16, { segs: 6 });
      P.btn(cx, v0 + h * 0.16 + 52, 16, 10, { c: '#e9e7df', lit: lit(P, 0.6), label: 'ON' });
      P.fader(cx, v0 + h * 0.16 + 62, h - h * 0.16 - 76, { cap: cap || '#e4e2da', line: '#2a2c31', cw: 13, cl: 26 });
      P.text(cx, v1 - 6, String(ch.num), 7, '#cfd3da');
    }
    function bank(P, u, n, v0, v1, name, cap) {
      P.plate(u - 6, v0 - 4, n * 25 + 12, v1 - v0 + 8, '#262a35', 3);
      for (let i = 0; i < n; i++) strip(P, u + 25 * i + 12.5, v0, v1, name(i), cap);
    }
    const left = wide ? [36, 246] : [36];
    function plan(P) {
      left.forEach((u, c) => {
        bank(P, u, 8, 432, 648, (i) => channel(c * 8 + i));
        bank(P, u, 8, 190, 420, (i) => channel(left.length * 8 + c * 8 + i));
      });
      bank(P, 456 + o, 4, 432, 648, (i) => ({ name: 'ST IN', col: '#3fc36a', num: i + 1 }));
      // Centralogic faders, scene memory and user keys
      P.plate(566 + o, 412, 340, 240, '#3a3e49', 6);
      for (let i = 0; i < 8; i++) {
        const cx = 588 + o + 25 * i;
        P.knob(cx, 428, 8, { h: 14 });
        strip(P, cx, 442, 648, { num: i + 1 }, '#2b2d33');
      }
      keys(P, 796 + o, 420, 3, 2, 24, 15, 9, 10, { lit: () => null });
      P.knob(890 + o, 436, 10, { body: '#c3c7ce', top: '#eceef1', ptr: '#3c3f45', h: 22 });
      keys(P, 796 + o, 488, 4, 4, 18, 12, 8, 12, { c: '#e9e7df', lit: () => null });
      keys(P, 800 + o, 596, 4, 2, 17, 13, 8, 10, { lit: (i) => (i === 5 ? '#ffd23a' : null) });
      // stereo and mono masters, then the right-hand banks
      bank(P, 918 + o, 2, 432, 648, (i) => ({ num: i ? 'MONO' : 'ST', name: '', col: '#e44438' }), RED);
      bank(P, 1000 + o, 8, 432, 648, (i) => channel(2 * left.length * 8 + i));
      bank(P, 1000 + o, 8, 190, 420, (i) => channel(2 * left.length * 8 + 8 + i));
      P.text(W - 90, 120, model, 26, '#dfe2e8', 'center', 800);
    }
    // the raised screen section with its meter bridge on top
    const x0 = 548 + o, x1 = 924 + o;
    return {
      W, D, H: 286,
      skin: { body: '#15161b', surface: '#1c1f28', plate: '#262a35', cheek: '#101116', text: '#e8eaee', dim: '#8d939d', accent: '#3d8dff' },
      rest: { d: 52, h: 66, col: '#111216' },
      cheek: { t: 24, lift: 8, trim: '#b9bec6' },
      deck: [[52, 62], [640, 132], [700, 134]],
      plan,
      humps: [
        {
          x0, x1, col: '#262a35', surface: '#3a3e49', top: [[302, 92], [316, 124], [592, 236], [604, 238]],
          plan: (P) => {
            P.plate(x0 + 8, 112, 112, 270, '#34406a', 8);
            for (let j = 0; j < 7; j++) for (let i = 0; i < 2; i++) P.knob(x0 + 30 + i * 30, 132 + j * 34, 8, { top: j < 2 ? '#c8395a' : '#2f6fc8', h: 12 });
            for (let j = 0; j < 7; j++) P.knob(x0 + 98, 132 + j * 34, 8, { top: j < 2 ? '#e8e8e8' : '#27aaa4', ptr: '#17181b', h: 12 });
            P.screen(x0 + 132, 122, 186, 232, { style: 'yamaha', page: 'channels', n: 8, bezel: 8, raise: 4 });
            P.text(x1 - 30, 176, model, 11, '#eef0f4', 'center', 800);
          },
        },
        {
          x0: x0 - 6, x1: x1 + 6, col: '#2a2d35', top: [[606, 232], [624, 284], [648, 286]], surface: '#3a3e49',
          face: (P, sp, i) => {
            if (i) return;
            P.rect(8, 6, P.w - 16, P.l - 12, '#101116', 3);
            ledBlock(P, 26, 12, P.w - 52, P.l - 26, [8, 8, 8], { gap: 24, bg: '#0b0c0e', segs: 9 });
          },
        },
      ],
    };
  }
  specs['y-m7cl48'] = m7cl('M7CL-48', 1274);
  specs['y-m7cl32'] = m7cl('M7CL-32', 1060);

  /* ---------------------------------------------------------------- LS9 */

  // black desk, one long run of faders, the screen module set into the back
  function ls9(model, W, n) {
    const D = 500, wide = n > 16, m = wide ? 391 : 37; // left edge of the screen module
    const pitch = wide ? 20.6 : 20.9, u0 = wide ? 62 : 47;
    const stereo = wide ? 738 : 388, stin = wide ? [759, 781, 802, 823] : [411, 432];
    function top(P, cx, ch, label) {
      P.text(cx, 200, label, 6, '#e8eaee');
      P.btn(cx, 214, 14, 13, { c: '#2f66d8', lit: true, label: 'SEL' });
      P.btn(cx, 234, 14, 10, { c: '#aeb3bd', label: 'CUE' });
      if (ch) P.meter(cx - 2.5, 245, 5, 27, { segs: 7 });
      P.btn(cx, 284, 15, 11, { c: '#f4f2ea', lit: true, label: 'ON' });
    }
    function fader(P, cx, cap, label) {
      P.rect(cx - 9.4, 306, 18.8, 9, '#dfe0e4');
      P.fader(cx, 324, 118, { cap: cap || '#eceae2', line: '#3a3c42', cw: 11, cl: 24, pos: 0.06 + P.r() * 0.1 });
      if (label) P.text(cx, 454, label, 6, '#e8eaee');
    }
    function plan(P) {
      for (let i = 0; i < n; i++) {
        const cx = u0 + pitch * i;
        top(P, cx, true, String(i + 1));
        fader(P, cx, null, String(i + 1));
        if (i % 8 === 0 && i) P.line(cx - pitch / 2, 195, cx - pitch / 2, 462, 'rgba(235,237,240,0.5)', 0.8);
      }
      top(P, stereo, false, 'STEREO');
      fader(P, stereo, RED, 'MASTER');
      stin.forEach((cx, i) => top(P, cx, true, 'IN ' + (i + 1)));
      stin.forEach((cx, i) => wide || i < 2 ? P.knob(cx, 322, 7.4, { top: '#d9dce1', ptr: '#17181b' }) : null);
      const kx = wide ? 772 : 420;
      P.text(kx + 10, 344, 'USER DEFINED KEYS', 5.4, '#e8eaee');
      keys(P, kx - 2, 352, 2, 6, 12, 12, 9, 6, { c: '#eceae2', lit: () => null });
      // vent slots along the back left
      if (wide) for (let u = 62; u < 350; u += 6) P.rect(u, 24, 2.6, 13, '#050506');
      else for (let u = 40; u < 440; u += 6) P.rect(u, 8, 2.6, 8, '#050506');
      // the screen module
      P.plate(m, 30, 410, 162, '#2a2c34', 6);
      P.text(m + 26, 40, 'DISPLAY ACCESS', 4.6, '#e8eaee');
      keys(P, m + 11, 54, 2, 4, 11, 11, 7, 8, { c: '#8d9098', lit: () => null });
      keys(P, m + 11, 147, 2, 2, 11, 11, 7, 5, { c: '#eceae2', lit: (i) => (i === 0 ? '#3ee466' : null) });
      P.frame(m + 49, 46, 34, 134, 'rgba(90,140,255,0.6)', 0.9, 3);
      keys(P, m + 52, 56, 2, 8, 12, 11, 3, 5, { lit: (i) => ['#e8705c', '#e8705c', '#3fae8c', '#3fae8c', '#58c8f0', '#58c8f0', '#9a7fd8', '#9a7fd8'][i >> 1] });
      P.screen(m + 100, 68, 120, 82, { style: 'yamaha', page: 'channels', n: 8, bezel: 8, raise: 3 });
      ledBlock(P, m + 238, 62, 18, 84, [1, 1], { gap: 5, segs: 14 });
      P.btn(m + 244, 170, 12, 11, {});
      P.btn(m + 263, 172, 12, 11, { c: '#eceae2', lit: true });
      P.frame(m + 278, 46, 52, 134, 'rgba(90,140,255,0.6)', 0.9, 3);
      [[294, 65, '#e8e8e8'], [294, 87, '#d8453c'], [294, 108, '#3a3c42'], [318, 75, '#3a3c42'], [318, 108, '#3a3c42']].forEach(([x, v, c]) => P.knob(m + x, v, 7.6, { top: c, h: 14 }));
      [[296, 130], [286, 152], [293, 171]].forEach(([x, v]) => P.knob(m + x, v, 8, { body: '#3b82d8', top: '#6fb0f4', h: 15 }));
      keys(P, m + 309, 121, 1, 4, 11, 10, 0, 5, { c: '#7f8a78', lit: () => null });
      [[345, 83], [388, 83], [366, 96], [366, 113], [345, 105], [388, 105]].forEach(([x, v]) => P.btn(m + x, v, 14, 9, {}));
      P.knob(m + 368, 145, 23, { body: '#101114', top: '#26282d', h: 14, scale: false });
      P.text(m + 378, 54, model, 11, '#f0f2f5', 'center', 800);
    }
    return {
      W, D, H: 220,
      skin: { body: '#17181c', surface: '#1f2025', plate: '#2a2c34', cheek: '#141518', text: '#e8eaee', dim: '#8d939d', accent: CYAN },
      rest: { d: 30, h: 50, col: '#121316' },
      cheek: { t: 20, lift: 8 },
      deck: [[30, 46], [300, 100], [500, 214]],
      plan,
    };
  }
  specs['y-ls932'] = ls9('LS9-32', 884, 32);
  specs['y-ls916'] = ls9('LS9-16', 480, 16);

  /* --------------------------------------------------------------- PM5D */

  // the big dark blue-grey desk: head amps across the back, meters, a tilted
  // screen tower and two rows of everything
  specs['y-pm5d'] = (function () {
    const W = 1551, D = 950;
    const enc = (P, u, v, r = 10) => P.knob(u, v, r, { ring: '#ff6a2a', body: '#c9ced6', top: '#e8eaee', ptr: '#20222a', h: 15 });
    function strip(P, cx, v0, ch, o = {}) {
      if (o.enc) {
        P.btn(cx - 6, v0 + 8, 9, 9, { c: '#e9ebee', lit: true });
        P.btn(cx + 7, v0 + 8, 9, 9, { c: '#4aa3ff', lit: lit(P, 0.5) });
        enc(P, cx, v0 + 29, 8.4);
      }
      P.btn(cx, v0 + 53, 14, 12, { c: '#d7dae0', label: 'SEL' });
      P.lcd(cx - 11, v0 + 63, 22, 13, { bg: '#0d1a12', fg: '#54e08a', name: o.name || 'CH ' + ch });
      P.btn(cx, v0 + 107, 13, 11, { c: '#eceae4', lit: lit(P, 0.7), label: o.enc ? 'ON' : 'MUTE' });
      P.rect(cx - 14, v0 + 122, 28, 14, '#c6dbe6');
      P.fader(cx, v0 + 142, 108, { cap: o.cap || '#dfe2e6', line: '#2a2c31', cw: 13, cl: 28 });
      P.btn(cx, v0 + 268, 13, 11, { c: '#eceae4', label: 'CUE' });
      P.text(cx, v0 + 288, String(ch), 7, '#e8eaee');
    }
    function plan(P) {
      // head amp strips along the back
      P.rect(0, 0, W, 140, '#15161a');
      for (let i = 0; i < 52; i++) {
        const cx = 72 + i * 26.6 + (i >= 48 ? 10 : 0);
        P.btn(cx, 20, 8, 8, { c: '#d94a3f', lit: lit(P, 0.2) });
        P.btn(cx, 43, 9, 9, {});
        P.knob(cx, 66, 7, { top: '#c9ced6', ptr: '#17181b', h: 12 });
        P.dot(cx, 88, 2.2, lit(P, 0.3) ? '#3ee466' : '#16301f');
        P.btn(cx, 108, 10, 9, {});
        P.text(cx, 127, i < 48 ? String(i + 1) : 'ST' + (i - 47), 7, '#e8eaee');
        if (i % 4 === 0) P.line(cx - 13.3, 6, cx - 13.3, 136, 'rgba(235,237,240,0.45)', 0.9);
      }
      P.plate(44, 143, W - 88, 30, '#4a4e57', 4);
      // matrix and mix send encoders
      for (let j = 0; j < 4; j++) {
        const v = [224, 316, 401, 486][j];
        P.plate(212, v - 36, 246, 78, '#22242b', 4);
        for (let i = 0; i < 8; i++) {
          const cx = 228 + i * 30.3;
          P.btn(cx, v - 24, 9, 9, { c: '#eceae4', lit: true });
          enc(P, cx, v, 9);
          P.btn(cx, v + 27, 9, 9, { c: '#eceae4' });
        }
      }
      P.plate(58, 374, 146, 180, '#3c4658', 5);
      P.text(128, 390, 'ENCODER MODE', 7.5, '#e8eaee');
      P.lcd(116, 404, 28, 24, { bg: '#170b0b', fg: '#ff5a4a', name: '1' });
      keys(P, 72, 446, 8, 3, 11, 11, 5, 24, { c: '#5aa0e8', lit: () => null });
      // meters
      ledBlock(P, 470, 200, 140, 60, [8, 8, 8], { gap: 6, segs: 11 });
      ledBlock(P, 618, 200, 0.1, 60, [1]);
      ledBlock(P, 1193, 200, 118, 60, [8, 8], { gap: 8, segs: 11 });
      ledBlock(P, 1335, 200, 112, 60, [2, 2, 2], { gap: 20, segs: 11 });
      // the blue selected channel panel
      P.plate(465, 297, 330, 244, '#1f4f94', 6);
      P.text(630, 308, 'SELECTED CHANNEL', 9, '#eaf2ff', 'center', 700);
      keys(P, 478, 326, 2, 8, 14, 12, 8, 12, { lit: (i) => (i % 2 ? '#f08a8a' : '#f4d53a') });
      [[548, 332], [620, 332]].forEach(([u, v]) => P.lcd(u, v, 40, 20, { bg: '#170b0b', fg: '#ff5a4a', name: '2.65' }));
      for (const [u, v] of [[566, 374], [638, 374], [566, 416], [638, 416], [564, 470], [612, 470], [564, 510], [612, 510], [540, 510], [640, 510]]) P.knob(u, v, 9, { body: '#c9ced6', top: '#e8eaee', ptr: '#20222a', h: 14 });
      for (let j = 0; j < 4; j++) {
        const v = 336 + j * 54;
        P.lcd(744, v - 16, 34, 13, { bg: '#0d1a12', fg: '#54e08a', name: '118' });
        [706, 734, 768].forEach((u) => P.knob(u, v + 10, 9.6, { body: '#4aa3ff', top: '#bfe0ff', ptr: '#10203a', h: 15 }));
      }
      // input strips
      for (let i = 0; i < 24; i++) strip(P, 75 + i * 30.6, 548, i + 1, { enc: true });
      // DCA masters, stereo and the stereo returns
      keys(P, 920, 560, 7, 1, 14, 12, 10, 0, { c: '#eceae4', lit: (i) => (i === 6 ? '#ffd23a' : null) });
      for (let i = 0; i < 8; i++) strip(P, 851 + i * 30.2, 548, i + 1, { name: 'DCA' + (i + 1), cap: '#33363d' });
      for (let i = 0; i < 2; i++) strip(P, 1106 + i * 30, 548, i ? 'B' : 'A', { name: 'STEREO', cap: '#ff8a8a' });
      for (let i = 0; i < 4; i++) strip(P, 1178 + i * 30.4, 548, i + 1, { name: 'ST' + (i + 1), enc: true });
      P.line(820, 180, 820, 866, '#0c0d0f', 3);
      // scene memory, monitor section, display access keys and the wheel
      P.plate(1166, 340, 122, 196, '#23252c', 4);
      keys(P, 1176, 372, 1, 8, 12, 11, 0, 9, { c: '#cfd3da', lit: () => null });
      P.lcd(1220, 372, 40, 24, { bg: '#170b0b', fg: '#ff5a4a', name: '500' });
      keys(P, 1202, 440, 3, 2, 22, 16, 6, 10, { c: '#eceae4', lit: () => null });
      P.plate(1306, 278, 188, 190, '#22242b', 4);
      [[1420, 300], [1330, 425], [1395, 425], [1452, 425]].forEach(([u, v]) => P.knob(u, v, 11, { top: '#2a2c31', h: 14 }));
      keys(P, 1320, 322, 3, 3, 14, 12, 40, 18, { c: '#eceae4', lit: (i) => (i === 0 ? '#ff5a4a' : null) });
      jacks(P, 1400, 456);
      P.plate(1330, 476, 160, 172, '#3c4658', 4);
      keys(P, 1338, 488, 8, 3, 12, 11, 7, 12, { c: '#eceae4', lit: () => null });
      keys(P, 1338, 570, 8, 3, 12, 11, 7, 12, { c: '#cfd3da', lit: () => null });
      P.plate(1318, 668, 182, 188, '#1b1c21', 10);
      [[1370, 700], [1348, 720], [1392, 720], [1370, 740], [1326, 690], [1430, 700]].forEach(([u, v]) => P.btn(u, v, 16, 16, { c: '#eceae4' }));
      P.knob(1362, 795, 25, { body: '#e8eaee', top: '#f8f9fb', ptr: '#9aa0a9', h: 16 });
      P.rect(1412, 770, 58, 44, '#23303f', 3);
      P.text(1472, 206, 'PM5D', 22, '#f0f2f5', 'center', 800);
    }
    const jacks = kit.jacks;
    return {
      W, D, H: 283,
      skin: { body: '#1d1f26', surface: '#272b35', plate: '#2f3340', cheek: '#131418', text: '#e8eaee', dim: '#9aa0a9', accent: '#4aa3ff' },
      rest: { d: 82, h: 70, col: '#414653' },
      cheek: { t: 46, lift: 12 },
      deck: [[82, 66], [770, 172], [805, 196], [938, 250]],
      cols: ['#272b35', '#1d1f26', '#15161a'],
      plan,
      // the screen on its tilted tower
      humps: [{
        x0: 848, x1: 1140, col: '#23252c', surface: '#23252c', top: [[420, 118], [432, 156], [712, 278], [724, 276]],
        plan: (P) => {
          P.screen(894, 278, 206, 156, { style: 'yamaha', page: 'meters', n: 16, bezel: 24, raise: 7, frame: '#2b2e36' });
          P.rect(866, 470, 256, 26, '#3a3e47', 8);
        },
      }],
    };
  })();
})();
