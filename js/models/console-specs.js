/*
 * The drawn consoles, desk by desk (see consoles.js). Sizes are the makers'
 * published W x D x H in mm (a few newer ones are estimated from their
 * drawings). Layouts follow each control surface closely enough to tell the
 * desks apart. All artwork is original: no logos or maker pictures.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { specs, strip, bank, keys, knobs, groups, wheel, jacks, channel, dca, TINT } = kit;
  const PI = Math.PI;

  /* ------------------------------------------------------------ helpers */

  // banks of faders side by side across the deck, sharing one pitch
  function columns(w, counts, pad = 14, gap = 16) {
    const n = counts.reduce((a, b) => a + b, 0);
    const pitch = (w - 2 * pad - gap * (counts.length - 1)) / n;
    let x = pad;
    const xs = counts.map((c) => {
      const r = [x, c * pitch];
      x += c * pitch + gap;
      return r;
    });
    return { pitch, xs, n };
  }
  const some = (p) => (ch, P) => P.r() < p;
  const RINGS = ['#3cc8ff', '#3ee466', '#b46bff', '#ffb02e', '#ff5f8f', '#f5e04a'];

  // a fader deck: each bank is n strips of the same recipe
  function faderDeck(counts, recipe, o = {}) {
    return (P, sp) => {
      const k = sp.skin;
      P.surface(k.surface);
      const { pitch, xs } = columns(P.w, counts, o.pad, o.gap);
      let from = 0;
      xs.forEach(([x, w], b) => {
        const n = counts[b];
        const master = o.master && o.master.includes(b);
        const names = o.names ? o.names(b, from) : (i) => channel(from + i);
        const parts = typeof recipe === 'function' ? recipe(k, b, master) : recipe;
        bank(P, x, o.top != null ? o.top : 8, P.l - (o.bottom != null ? o.bottom : 6), n, pitch, parts, names, { plate: o.plate ? (master && k.plateMaster) || k.plate : null, rule: o.rule ? 'rgba(255,255,255,0.09)' : null });
        from += n;
      });
      if (o.layers)
        // bank select keys in the gaps between the banks
        xs.slice(1).forEach(([x], i) => {
          const gap = o.gap != null ? o.gap : 16;
          if (gap < 14) return;
          keys(P, x - gap + 2, P.l * 0.34, 1, 4, gap - 6, Math.min(16, gap - 6), 0, 9, { lit: (q) => (q === i ? k.accent : null) });
        });
      if (o.strip) {
        // a lit strip along the front edge
        P.rect(0, P.l - 3.2, P.w, 2.2, o.strip);
      }
      if (o.after) o.after(P, sp, xs, pitch);
    };
  }

  // meters standing over each fader, for meter bridges
  function meterRow(counts, o = {}) {
    return (P, sp) => {
      P.surface(o.col || sp.skin.plate || sp.skin.surface);
      const { pitch, xs } = columns(P.w, counts, o.pad, o.gap);
      let from = 0;
      xs.forEach(([x], b) => {
        for (let i = 0; i < counts[b]; i++) {
          const cx = x + pitch * (i + 0.5);
          const mh = P.l - (o.names ? 15 : 8);
          if (o.stereo) {
            P.meter(cx - 5, 4, 4, mh);
            P.meter(cx + 1, 4, 4, mh);
          } else P.meter(cx - 2.6, 4, 5.2, mh);
          if (o.names) P.text(cx, P.l - 6, String(from + i + 1), 6, sp.skin.dim || '#9aa0aa');
        }
        from += counts[b];
      });
    };
  }

  // a column of soft keys with a strip of tape for their names, as engineers mark them
  function tapeKeys(P, x, y, n, h, o = {}) {
    keys(P, x, y, 1, n, 20, h - 5, 0, 5, { lit: (i) => (o.lit ? o.lit(i) : i === 2 ? '#3ee466' : null) });
    P.rect(x + 23, y - 2, 22, n * h, '#d9d6cc', 1);
    const words = ['VOX', 'BAND', 'KIT', 'BASS', 'GTR', 'KEYS', 'TRAX', 'FX', 'IEM', 'MD', 'TALK', 'DCA', 'MUTE', 'SOLO', 'AMB', 'CUE'];
    for (let i = 0; i < n; i++) P.text(x + 34, y + i * h + (h - 5) / 2, words[(i + (o.from || 0)) % words.length], 6.5, '#1d1d1f', 'center', 700);
  }

  // block of labelled controls with a printed name above
  function legend(P, x, y, text, col, size = 8) {
    P.text(x, y, text, size, col || '#c8cdd6', 'left', 700);
  }

  /* ----------------------------------------------- DiGiCo meter bridge */

  // the meter screens standing under the hood of the biggest DiGiCo (desks.js)
  kit.digico = {
    bridge(P) {
      P.surface('#0e0f12');
      const gap = 44, w = (P.w - gap * 4) / 3;
      for (let i = 0; i < 3; i++) P.screen(gap + i * (w + gap), 9, w, P.l - 18, { style: 'digico', page: 'bridge', n: 22, seed: i * 22, bezel: 6 });
    },
  };

  /* --------------------------------------------------------- Soundcraft */

  const VI = { body: '#20242c', surface: '#252a34', plate: '#2e3441', cheek: '#aab0b9', text: '#dbe0ea', dim: '#8e96a6', accent: '#3cabff' };
  const viStrip = (k, b, master) => [
    ['meter', 44, { w: 4 }],
    ['btn', 16, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.08 })],
    ['btn', 16, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16 })],
    ['btn', 15, (ch, P) => ({ label: 'ISO', h: 10 })],
    ['lcd', 18, { k: 0.46, num: false }],
    ['fader', 0, { cap: '#23252a', line: '#ffffff', glow: master ? '#27d4ff' : '#2f6fff' }],
  ];
  // inputs: banks of eight with a Vistonics screen over each; outputs: the master section
  function vi(model, W, D, H, inputs, outputs, o = {}) {
    const counts = [...inputs, ...outputs];
    const k = o.skin || VI;
    const screens = o.screens || inputs.map(() => 1);
    return {
      W, D, H, skin: k,
      rest: { d: 112, h: 62, col: '#121214' },
      cheek: { t: 40, lift: 16, metal: 0.75, rough: 0.3 },
      deck: [[112, 74], [398, 128], [D - 118, H - 58], [D - 70, H - 6]],
      layouts: [
        faderDeck(counts, (kk, b) => viStrip(kk, b, b >= inputs.length), { pad: 12, gap: 14, names: (b, from) => (b >= inputs.length ? (i) => dca(i + (b - inputs.length) * 8) : (i) => channel(from + i)), plate: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const { pitch, xs } = columns(P.w, counts, 12, 14);
          const sh = P.l - 30;
          let b = 0;
          const glass = (x, w, n, seed, page) => {
            const gh = Math.min(sh, 250);
            P.plate(x - 7, 8, w + 14, gh + 14, '#171a21', 9);
            P.screen(x, 14, w, gh, { style: 'sc', page, n, seed, raise: 7, frame: '#0d0f14' });
            // two rows of encoders mounted on the glass
            for (let i = 0; i < n; i++) {
              const cx = x + (w / n) * (i + 0.5);
              P.knob(cx, 14 + gh * 0.79, Math.min(8.5, (w / n) * 0.27), { z: 7, ring: '#3cabff' });
              P.knob(cx, 14 + gh * 0.92, Math.min(8.5, (w / n) * 0.27), { z: 7, ring: '#ffb13a' });
            }
          };
          if (o.wide) {
            // Vi1: one wide screen across the sixteen input faders
            const [x0] = xs[0], [x1, w1] = xs[inputs.length - 1];
            glass(x0 + 4, x1 + w1 - x0 - 8, 16, 0, 'vist');
            b = inputs.length;
          } else {
            screens.forEach((span, i) => {
              const [x, w] = xs[b];
              glass(x + 3, w - 6, 8, i * 8, 'vist');
              b += span;
            });
          }
          // master section over the output faders
          const rest = xs.slice(b);
          if (rest.length) {
            const x = rest[0][0], x2 = rest[rest.length - 1][0] + rest[rest.length - 1][1];
            const w = x2 - x;
            if (w > 230) glass(x + 3, Math.min(w - 6, 8 * pitch - 6), 8, 40, 'meters');
            const kx = w > 230 ? x + 8 * pitch + 6 : x + 4;
            const kw = x2 - kx;
            if (kw > 40) {
              knobs(P, kx + kw * 0.3, 30, 2, 4, kw * 0.4, 34, 8.5, { ring: '#3cabff' });
              keys(P, kx + 2, 176, 2, 2, kw / 2 - 6, 16, 8, 9, { lit: (i) => (i === 0 ? '#3cabff' : null) });
            }
          }
          P.text(P.w - 12, P.l - 10, model, 16, sp.skin.text, 'right', 800);
        },
        meterRow(counts, { pad: 12, gap: 14, col: '#181b22' }),
      ],
    };
  }
  specs['sc-vi1'] = vi('Vi1', 1034, 711, 394, [8, 8], [8, 2], { wide: true });
  specs['sc-vi2'] = vi('Vi2', 850, 725, 326, [8], [8, 4], { screens: [1] });
  specs['sc-vi4'] = vi('Vi4', 1447, 725, 326, [8, 8, 8], [8, 2], {});
  specs['sc-vi6'] = vi('Vi6', 1742, 725, 326, [8, 8, 8, 8], [8, 2], {});
  const VI_DARK = { body: '#15171c', surface: '#1a1d24', plate: '#232731', cheek: '#6f7681', text: '#dbe0ea', dim: '#8e96a6', accent: '#3cabff' };
  specs['sc-vi1000'] = vi('Vi1000', 844, 803, 351, [8, 8], [4], { skin: VI_DARK });
  specs['sc-vi2000'] = vi('Vi2000', 1155, 803, 351, [8, 8], [8], { skin: VI_DARK });
  specs['sc-vi3000'] = vi('Vi3000', 1446, 803, 351, [8, 8, 8], [8, 4], { skin: VI_DARK });
  specs['sc-vi5000'] = vi('Vi5000', 1437, 725, 333, [8, 8, 8], [8, 4], { skin: VI_DARK });
  specs['sc-vi7000'] = vi('Vi7000', 1732, 725, 333, [8, 8, 8, 8], [8, 4], { skin: VI_DARK });

  /* ---------------------------------------------------------------- Midas */

  // Heritage 3000: a long analogue desk, 48 strips with coloured caps and a VU bridge
  const HER = { body: '#242a36', surface: '#2b3342', plate: '#343d4e', cheek: '#1e2027', text: '#dfe3ea', dim: '#98a0ae', accent: '#f0b429' };
  const herCounts = [24, 12, 24];
  const herNames = (b, from) => (b === 1 ? (i) => (i < 10 ? { name: 'VCA ' + (i + 1), col: '#d8dbe0', num: i + 1 } : { name: i === 10 ? 'L R' : 'C', col: '#e44438', num: i + 1 }) : (i) => channel(from - (b === 2 ? 12 : 0) + i));
  specs['m-h3000'] = {
    W: 2268, D: 1054, H: 363, skin: HER,
    rest: { d: 120, h: 70, col: '#121213' },
    cheek: { t: 48, lift: 14, metal: 0.35 },
    deck: [[120, 80], [390, 118], [870, 232], [948, 272], [996, 358]],
    layouts: [
      faderDeck(herCounts, (k, b) => (b === 1
        ? [['btn', 18, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.2 })], ['btn', 16, { label: 'SOLO' }], ['name', 14, {}], ['fader', 0, { cap: '#d94a3f', cl: 32 }]]
        : [['btn', 17, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.14 })], ['btn', 15, { label: 'SOLO', c: '#4b5060' }], ['meter', 24, { w: 3.5, segs: 5 }], ['name', 13, {}], ['fader', 0, { cap: '#d7dae0', cl: 32 }], ['num', 12, {}]]), { pad: 10, gap: 14, names: herNames, rule: true, plate: true }),
      (P, sp) => {
        // EQ, sends and pan for every strip
        P.surface(sp.skin.surface);
        const { pitch, xs } = columns(P.w, herCounts, 10, 14);
        const rows = [
          { y: 0.04, col: '#e9e9e4', t: 'PAN' },
          { y: 0.12, col: '#c9ced8', t: 'AUX 1' },
          { y: 0.19, col: '#c9ced8', t: 'AUX 3' },
          { y: 0.26, col: '#c9ced8', t: 'AUX 5' },
          { y: 0.33, col: '#c9ced8', t: 'AUX 7' },
          { y: 0.44, col: '#e0a63a', t: 'LF' },
          { y: 0.54, col: '#3fb56a', t: 'LMF' },
          { y: 0.64, col: '#3f9be0', t: 'HMF' },
          { y: 0.74, col: '#c9605a', t: 'HF' },
        ];
        xs.forEach(([x], b) => {
          if (b === 1) return;
          for (let i = 0; i < herCounts[b]; i++) {
            const sx = x + pitch * i, cx = sx + pitch / 2;
            P.line(sx, 4, sx, P.l - 4, 'rgba(0,0,0,0.4)', 1);
            rows.forEach((r) => {
              const y = 14 + r.y * (P.l - 20);
              P.knob(cx - (r.t[0] === 'A' ? 0 : pitch * 0.13), y, pitch * 0.25, { body: '#20232b', top: r.col, ptr: '#101114', h: 13 });
              if (r.t[0] !== 'A' && r.t !== 'PAN') P.knob(cx + pitch * 0.22, y + 12, pitch * 0.17, { body: '#20232b', top: r.col, ptr: '#101114', h: 11 });
            });
            P.btn(cx, P.l - 30, pitch * 0.6, 9, { label: 'EQ', c: '#ffd23a', lit: P.r() < 0.6 });
            P.btn(cx, P.l - 14, pitch * 0.6, 9, { c: '#4b5060' });
          }
        });
        const [mx, mw] = xs[1];
        P.plate(mx, 8, mw, P.l - 16, '#202634', 8);
        groups(P, mx + 6, 20, mw - 12, P.l * 0.42, [['MATRIX', 6, 3, { r: 9, top: '#e9e9e4', ptr: '#101114' }]], {});
        groups(P, mx + 6, 34 + P.l * 0.42, mw - 12, P.l * 0.26, [['GROUP MASTERS', 8, 2, { r: 9, top: '#d94a3f' }]], {});
        keys(P, mx + 10, P.l - 96, 8, 3, (mw - 20) / 8 - 6, 17, 6, 10, { lit: (i) => (i === 9 ? '#ff4a3d' : i === 2 ? '#f0b429' : null) });
      },
      (P, sp) => {
        // gain, pad and high-pass at the top of each strip
        P.surface(sp.skin.plate);
        const { pitch, xs } = columns(P.w, herCounts, 10, 14);
        xs.forEach(([x], b) => {
          if (b === 1) return;
          for (let i = 0; i < herCounts[b]; i++) {
            const cx = x + pitch * (i + 0.5);
            P.btn(cx, 8, pitch * 0.6, 8, { label: '48V', c: '#ff4a3d', lit: P.r() < 0.25 });
            P.knob(cx, 29, pitch * 0.24, { body: '#20232b', top: '#d5473d', h: 14 });
            P.knob(cx, P.l - 20, pitch * 0.2, { body: '#20232b', top: '#e9e9e4', ptr: '#101114', h: 12 });
          }
        });
        const [mx, mw] = xs[1];
        keys(P, mx + 8, 12, 6, 2, mw / 6 - 10, 14, 8, 8, {});
        P.text(mx + mw / 2, P.l - 12, 'HERITAGE 3000', 20, sp.skin.text, 'center', 800);
      },
      (P, sp) => {
        // meter bridge: LED ladders over the inputs, needle meters over the masters
        P.surface('#1a1e27');
        const { pitch, xs } = columns(P.w, herCounts, 10, 14);
        xs.forEach(([x], b) => {
          if (b === 1) return;
          for (let i = 0; i < herCounts[b]; i++) P.meter(x + pitch * (i + 0.5) - 3, 5, 6, P.l - 10, { segs: 14 });
        });
        const [mx, mw] = xs[1];
        const vw = mw / 4 - 8;
        for (let i = 0; i < 4; i++) {
          const vx = mx + 4 + i * (vw + 8), vh = P.l - 14;
          P.rect(vx, 6, vw, vh, '#0d0e11', 4);
          P.rect(vx + 4, 10, vw - 8, vh - 8, '#f2e8c6', 2);
          P.arc(vx + vw / 2, 10 + vh * 1.05, vh * 0.78, '#20201c', 1.2, 1.3 * PI, 1.7 * PI);
          P.arc(vx + vw / 2, 10 + vh * 1.05, vh * 0.78, '#c0362c', 2, 1.6 * PI, 1.7 * PI);
          const a = (1.34 + P.r() * 0.3) * PI;
          P.line(vx + vw / 2, 4 + vh, vx + vw / 2 + Math.cos(a) * vh * 0.82, 4 + vh + Math.sin(a) * vh * 0.82, '#151515', 1.2);
          P.text(vx + vw / 2, 6 + vh * 0.68, 'VU', vh * 0.14, '#20201c');
        }
      },
    ],
  };

  // shared with the desks in their own files
  Object.assign(kit, { columns, faderDeck, RINGS });
})();
