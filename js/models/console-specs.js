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

  /* -------------------------------------------- DiGiCo desks, drawn ones */

  // the SD / S / Quantum surfaces we have no photo of
  const digicoStrip = (accent, master) => [
    ['lcd', 30, { k: 0.45 }],
    ['meter', 30, { w: 4.5 }],
    ['btn', 17, (ch, P) => ({ label: 'SOLO', c: '#ffd83a', lit: P.r() < 0.1 })],
    ['btn', 17, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.18 })],
    ['fader', 0, { cap: master ? '#e0392f' : '#c9ced6', line: master ? '#ffd8d4' : '#f7f7f7' }],
    ['num', 12, { col: '#b8c0cc' }],
  ];
  kit.digico = {
    // the three meter screens of the biggest desk's bridge
    bridge(P) {
      P.surface('#0e0f12');
      const gap = 44, w = (P.w - gap * 4) / 3;
      for (let i = 0; i < 3; i++) P.screen(gap + i * (w + gap), 9, w, P.l - 18, { style: 'digico', page: 'bridge', n: 22, seed: i * 22, bezel: 6 });
    },
    faders(P, o) {
      P.surface('#191c22');
      const main = o.banks.filter((n) => n > 1);
      const masters = o.banks.length - main.length;
      const counts = masters ? [...main, 1] : main;
      const { pitch, xs } = columns(P.w, counts, 16, main.length > 2 ? 34 : 30);
      let from = 0;
      xs.forEach(([x], b) => {
        const master = masters && b === counts.length - 1;
        bank(P, x, 10, P.l - 6, counts[b], pitch, digicoStrip(o.accent, master), master ? () => ({ name: 'Master', col: '#e44438', num: 1 }) : (i) => channel(from + i), { plate: master ? '#2b2224' : '#242832', rule: 'rgba(255,255,255,0.1)' });
        // the light grey outline round each bank
        P.frame(x - 2.5, 6, counts[b] * pitch + 5, P.l - 10, 'rgba(225,232,245,0.45)', 1.1, 6);
        from += counts[b];
      });
      xs.slice(1).forEach(([x], i) => {
        const gap = main.length > 2 ? 34 : 30;
        keys(P, x - gap + 6, P.l * 0.32, 1, 5, gap - 12, 13, 0, 8, { lit: (q) => (q === i ? o.accent : null) });
      });
      P.rect(0, P.l - 2.6, P.w, 1.8, kit.alpha(o.accent, 0.8));
    },
    screens(P, o) {
      const l = P.l, w = P.w, n = o.screens;
      P.surface('#16181e');
      const sideW = n === 1 ? Math.min(330, w * 0.4) : n === 2 ? Math.min(230, w * 0.24) : Math.min(170, w * 0.13);
      const cell = (w - sideW - 16) / n;
      const sw = Math.min(330, cell - 24);
      const sh = Math.max(90, Math.min(sw * 0.72, l - 78));
      const top = Math.max(14, (l - sh - 46) / 2);
      // one screen on a wide desk: it sits toward the middle, with controls to its left
      const spare = n === 1 ? cell - sw - 30 : 0;
      if (spare > 190) {
        const gw = Math.min(330, spare - 20);
        groups(P, 14, 14, gw, Math.min(178, l - 40), [['INPUT', 1, 3, { ring: '#ff5a4d' }], ['FILTERS', 1, 3, { ring: '#3cc8ff' }], ['DYNAMICS', 2, 3, { ring: '#ffb02e' }]], {});
        if (l > 250) {
          keys(P, 18, l - 58, Math.max(2, Math.floor(gw / 40)), 2, 30, 15, 9, 9, { lit: (i) => (i === 1 ? o.accent : null) });
          P.text(18, l - 70, 'SNAPSHOTS', 8, '#c9cfd8', 'left', 700);
        }
      }
      for (let s = 0; s < n; s++) {
        const x = spare > 190 ? cell - sw - 10 : 8 + cell * s + (cell - sw) / 2;
        P.plate(x - 12, top - 11, sw + 24, sh + 52, '#1f222a', 7);
        P.screen(x, top, sw, sh, { style: 'digico', page: s === 0 ? 'channels' : s === 1 ? 'eq' : 'meters', seed: s * 12, n: 12 });
        for (let i = 0; i < 12; i++) P.knob(x + (sw / 12) * (i + 0.5), top + sh + 26, Math.min(9, (sw / 12) * 0.34), { ring: RINGS[i % 6], h: 13 });
      }
      const sx = w - sideW;
      P.line(sx, 10, sx, l - 10, 'rgba(255,255,255,0.12)', 1);
      if (sideW > 210) {
        // channel strip knobs, macro keys and the snapshot wheel
        legend(P, sx + 12, 14, 'CHANNEL STRIP', '#dfe3ea', 9);
        const rows = Math.max(3, Math.min(4, Math.floor((l - 30) / 58)));
        ['HF', 'HMF', 'LMF', 'LF'].slice(0, rows).forEach((t, i) => {
          const y = 34 + i * ((l - 44) / rows);
          P.text(sx + 18, y - 6, t, 8, '#c9cfd8');
          P.knob(sx + 34, y + 10, 10, { ring: RINGS[i], collar: RINGS[i] });
          P.knob(sx + 72, y + 22, 10, { ring: RINGS[i] });
        });
        const pads = ['#ff5fd0', '#ff5fd0', '#ffd83a', '#3cc8ff', '#3cc8ff', '#3cc8ff', '#3ee466', '#3ee466', '#ff9d2e', '#ff4a3a'];
        const px = sx + 102, pw = (sideW - 112 - 16) / 5;
        legend(P, px, 14, 'MACROS', '#dfe3ea', 9);
        keys(P, px, 22, 5, 2, pw, 20, 4, 8, { lit: (i) => pads[i] });
        keys(P, px, 80, 5, 1, pw, 14, 4, 0, { c: '#4a4d55' });
        if (l > 200) {
          wheel(P, px + 46, Math.min(l - 72, 150), 15);
          P.knob(px + 120, l - 70, 11, { ring: '#ffffff' });
          P.text(px + 120, l - 48, 'PHONES', 7, '#c9cfd8');
          jacks(P, px + 8, l - 22, { usb: o.accent });
        }
      } else {
        const px = sx + 14, pw = sideW - 26;
        legend(P, px, 14, 'SOLO', '#dfe3ea', 8);
        keys(P, px, 22, 2, 2, pw / 2 - 3, 16, 6, 7, { lit: (i) => (i === 1 ? o.accent : null) });
        P.knob(px + pw / 2, 90, Math.min(15, pw * 0.2), { ring: o.accent });
        keys(P, px, 118, 2, Math.max(1, Math.min(4, Math.floor((l - 170) / 24))), pw / 2 - 3, 15, 6, 8, { c: '#44474f' });
        jacks(P, px + 8, l - 24, { usb: o.accent });
      }
    },
  };

  /* -------------------------------------------------------------- Yamaha */

  const YAM = { body: '#1c1e23', surface: '#212329', plate: '#2a2d35', cheek: '#44484f', text: '#d9dde5', dim: '#8b919d', accent: '#2ec4ff' };
  const YAM_SILVER = { body: '#8a8f97', surface: '#a8adb4', plate: '#959aa2', cheek: '#5d626a', text: '#17181b', dim: '#33363c', accent: '#ff8a1c' };
  const yamOn = (ch, P) => ({ label: 'ON', c: '#ff8a1c', lit: P.r() > 0.14 });
  const clStrip = (k, b, master) => [
    ['knob', 24, (ch) => ({ r: 6.6, ring: ch.col, h: 12 })],
    ['btn', 14, (ch, P) => ({ label: 'SEL', c: k.accent, lit: P.r() < 0.05, h: 9 })],
    ['lcd', 24, {}],
    ['btn', 15, yamOn],
    ['btn', 14, (ch, P) => ({ label: 'CUE', c: '#ffd23a', lit: P.r() < 0.06, h: 10 })],
    ['fader', 0, { cap: master ? '#e8473c' : '#cfd3da' }],
  ];
  const masterNames = (mi) => (b, from) => (b === mi ? (i) => ({ name: i ? 'MONO' : 'ST L/R', col: '#e44438', num: i + 1 }) : (i) => channel(from + i));

  // selected-channel block shared by the Yamaha desks
  const yamSelected = (P, x, y, w, h, silver) =>
    groups(P, x, y, w, h, [
      ['HA', 1, 3, { ring: '#ffffff' }],
      ['EQ', 4, 3, { ring: '#2ec4ff' }],
      ['DYNAMICS', 2, 3, { ring: '#ffb02e' }],
      ['SEND', 1, 3, { ring: '#3ee466' }],
    ], silver ? { text: '#17181b', head: 'rgba(0,0,0,0.12)', line: 'rgba(0,0,0,0.3)', knob: { body: '#2a2c31', top: '#c9cdd3', ptr: '#111111' } } : { knob: { body: '#1b1d21', top: '#8f959e' } });

  function cl(model, W, counts, cs) {
    const master = counts.length - 1, centre = counts.length === 4 ? 1 : 1;
    const t = 30;
    return {
      W, D: 667, H: 299, skin: YAM,
      rest: { d: 96, h: 60 },
      cheek: { t, lift: 8, trim: '#9aa0a8' },
      deck: [[96, 70], [366, 132], [590, 264], [624, 296]],
      layouts: [
        faderDeck(counts, clStrip, { pad: 14, gap: 18, master: [master], names: masterNames(master), plate: true, strip: 'rgba(46,196,255,0.55)' }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const { xs } = columns(P.w, counts, 14, 18);
          const [cx, cw] = xs[centre];
          const sw = Math.min(250, cw - 6), sh = Math.min(P.l - 76, sw * 0.68);
          const scx = cx + cw / 2 - sw / 2;
          P.plate(scx - 14, 8, sw + 28, sh + 66, '#2b2e36', 9);
          P.screen(scx, 18, sw, sh, { style: 'yamaha', page: 'channels', n: 8 });
          for (let i = 0; i < 8; i++) P.knob(scx + (sw / 8) * (i + 0.5), sh + 44, 9, { ring: TINT.k, h: 13 });
          legend(P, scx, sh + 64, 'CENTRALOGIC', sp.skin.dim, 7);
          // selected channel over the left bank
          const [lx, lw] = xs[0];
          yamSelected(P, lx, 16, Math.min(lw, cx - lx - 24), Math.min(P.l - 40, 180));
          legend(P, lx + 2, 9, 'SELECTED CHANNEL', sp.skin.text, 8);
          if (counts.length === 4) {
            // tablet bay and user keys over the right bank
            const [rx, rw] = xs[2];
            const tw = Math.min(230, rw - 10);
            P.plate(rx + 4, 14, tw, tw * 0.74, '#0d0e11', 10);
            P.screen(rx + 16, 26, tw - 24, tw * 0.74 - 24, { style: 'tablet', page: 'mix', n: 8, raise: 4, bezel: 6 });
            keys(P, rx + 4, P.l - 58, 6, 2, (tw - 30) / 6, 17, 6, 8, { lit: (i) => (i === 1 ? sp.skin.accent : null) });
          } else {
            const [mx] = xs[master];
            keys(P, mx, 24, 2, 4, 24, 16, 6, 10, { lit: (i) => (i === 1 ? sp.skin.accent : null) });
          }
          P.text(P.w - 14, P.l - 10, model, 15, sp.skin.text, 'right', 800);
        },
        meterRow(counts, { pad: 14, gap: 18, col: '#17181c' }),
      ],
    };
  }
  specs['y-cl5'] = cl('CL5', 1053, [16, 8, 8, 2]);
  specs['y-cl3'] = cl('CL3', 839, [16, 8, 2]);
  specs['y-cl1'] = cl('CL1', 648, [8, 8, 2]);

  // QL: the smaller sibling, screen in the middle and faders in one run
  function ql(model, W, counts) {
    const master = counts.length - 1;
    return {
      W, D: 563, H: 272, skin: YAM,
      rest: { d: 74, h: 54 },
      cheek: { t: 28, lift: 8, trim: '#80868f' },
      deck: [[74, 62], [318, 108], [500, 234], [524, 268]],
      layouts: [
        faderDeck(counts, clStrip, { pad: 12, gap: 14, master: [master], names: masterNames(master), plate: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const big = counts.length > 2;
          const sw = 178, sh = 128;
          const sx = big ? P.w / 2 - sw / 2 : 14;
          P.plate(sx - 10, 8, sw + 20, sh + 46, '#2b2e36', 8);
          P.screen(sx, 16, sw, sh, { style: 'yamaha', page: 'channels', n: 8 });
          for (let i = 0; i < 4; i++) P.knob(sx + 26 + i * 42, sh + 36, 9, { ring: TINT.k });
          const gx = big ? 16 : sx + sw + 18;
          const gw = big ? sx - 30 : P.w - gx - 8;
          if (big) {
            yamSelected(P, gx, 14, gw, Math.min(150, P.l - 30));
            const rx = sx + sw + 20;
            keys(P, rx, 18, 4, 3, 30, 18, 8, 10, { lit: (i) => (i === 2 ? sp.skin.accent : null) });
            wheel(P, rx + 40, 130, 14);
            jacks(P, P.w - 66, P.l - 22);
          } else {
            keys(P, gx, 16, 2, 4, (gw - 8) / 2, 18, 8, 9, { lit: (i) => (i === 0 ? sp.skin.accent : null) });
            P.knob(gx + gw / 2, P.l - 40, 13, { ring: sp.skin.accent });
          }
          P.text(P.w - 12, P.l - 9, model, 13, sp.skin.text, 'right', 800);
        },
        meterRow(counts, { pad: 12, gap: 14, col: '#17181c' }),
      ],
    };
  }
  specs['y-ql5'] = ql('QL5', 828, [16, 16, 2]);
  specs['y-ql1'] = ql('QL1', 468, [16, 2]);

  // TF: big flat screen top right, one-knob controls, tape strips for names
  const tfStrip = (k, b, master) => [
    ['btn', 13, (ch, P) => ({ label: 'SEL', c: k.accent, lit: P.r() < 0.05, h: 9 })],
    ['meter', 20, { w: 3.5, segs: 5 }],
    ['btn', 14, yamOn],
    ['btn', 14, { label: 'CUE', h: 10 }],
    ['name', 13, {}],
    ['fader', 0, { cap: master ? '#e8473c' : '#cfd3da' }],
  ];
  function tf(model, W, counts) {
    const master = counts.length - 1;
    const k = { body: '#141519', surface: '#191a1f', plate: '#22242a', cheek: '#5a5e66', text: '#dfe2e8', dim: '#8b919d', accent: '#2ec4ff' };
    return {
      W, D: 599, H: 225, skin: k,
      rest: { d: 82, h: 52, col: '#1d1e22' },
      cheek: { t: 34, lift: 6, metal: 0.55, rough: 0.34 },
      deck: [[82, 58], [352, 100], [572, 214]],
      layouts: [
        faderDeck(counts, tfStrip, { pad: 12, gap: 14, master: [master], names: masterNames(master), rule: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const sw = Math.min(222, P.w * 0.5), sh = 134;
          const sx = P.w > 600 ? P.w * 0.45 : P.w - sw - 14;
          P.plate(sx - 12, 10, sw + 24, sh + 74, '#24262d', 10);
          P.screen(sx, 22, sw, sh, { style: 'yamaha', page: 'mix', n: 10 });
          for (let i = 0; i < 6; i++) P.knob(sx + (sw / 6) * (i + 0.5), sh + 56, 10, { ring: '#2ec4ff' });
          const gw = Math.min(330, sx - 30);
          if (gw > 90) {
            groups(P, 12, 16, gw, Math.min(150, P.l - 30), [['GAIN', 1, 2], ['COMP', 1, 2], ['EQ', 2, 2], ['PAN', 1, 2]], { knob: { body: '#1b1d21', top: '#aab0b8' } });
          }
          if (P.w > 600) {
            const rx = sx + sw + 24;
            keys(P, rx, 20, 3, 3, 28, 18, 9, 10, { lit: (i) => (i === 0 ? sp.skin.accent : null) });
            P.knob(rx + 24, 130, 13, { ring: '#ffffff' });
            P.knob(rx + 74, 130, 13, { ring: '#ffffff' });
            jacks(P, rx + 16, P.l - 24);
          }
          P.text(P.w - 12, P.l - 9, model, 13, sp.skin.text, 'right', 800);
        },
      ],
    };
  }
  specs['y-tf5'] = tf('TF5', 866, [16, 16, 1]);
  specs['y-tf3'] = tf('TF3', 716, [24, 1]);
  specs['y-tf1'] = tf('TF1', 510, [16, 1]);

  // DM3: the little desktop one
  specs['y-dm3'] = {
    W: 320, D: 455, H: 140, skin: { body: '#1b1d22', surface: '#202228', plate: '#282b32', cheek: '#4a4e56', text: '#e0e3e8', dim: '#8b919d', accent: '#2ec4ff' },
    cheek: { t: 9, lift: 3 },
    deck: [[12, 26], [225, 54], [440, 132]],
    layouts: [
      faderDeck([8, 1], [['btn', 14, (ch, P) => ({ label: 'SEL', c: '#2ec4ff', lit: P.r() < 0.1, h: 9 })], ['meter', 18, { w: 3, segs: 5 }], ['btn', 14, yamOn], ['lcd', 16, {}], ['fader', 0, { cl: 20 }]], { pad: 7, gap: 8, master: [1], names: masterNames(1) }),
      (P, sp) => {
        P.surface(sp.skin.surface);
        P.plate(8, 8, 212, 148, '#262930', 7);
        P.screen(16, 16, 196, 124, { style: 'yamaha', page: 'mix', n: 8, raise: 4 });
        for (let j = 0; j < 3; j++) P.knob(258, 30 + j * 44, 11, { ring: sp.skin.accent });
        keys(P, 236, 160, 2, 1, 20, 14, 6, 0, {});
        for (let i = 0; i < 6; i++) P.knob(28 + i * 36, 180, 8, { ring: '#2ec4ff' });
        P.text(P.w - 10, P.l - 9, 'DM3', 13, sp.skin.text, 'right', 800);
      },
    ],
  };

  // DM7 and DM7 Compact: two wide screens (one on the compact) and a small utility screen
  const dmStrip = (k, b, master) => [
    ['knob', 22, (ch) => ({ r: 6.4, ring: ch.col, h: 11 })],
    ['lcd', 22, {}],
    ['btn', 13, (ch, P) => ({ label: 'SEL', c: k.accent, lit: P.r() < 0.05, h: 9 })],
    ['btn', 14, yamOn],
    ['btn', 13, { label: 'CUE', h: 9 }],
    ['fader', 0, { cap: master ? '#e8473c' : '#d3d7de', glow: '#2e8fff' }],
  ];
  function dm7(model, W, counts, screens) {
    const k = { body: '#17181c', surface: '#1d1f25', plate: '#262932', cheek: '#2f3238', text: '#e2e5ea', dim: '#8b919d', accent: '#38b6ff' };
    return {
      W, D: 564, H: 324, skin: k,
      rest: { d: 62, h: 52 },
      cheek: { t: 16, lift: 8, trim: '#b9bec6' },
      deck: [[62, 60], [292, 108], [500, 292], [528, 320]],
      layouts: [
        faderDeck(counts, dmStrip, { pad: 9, gap: 12, plate: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const sw = screens === 2 ? 262 : 262, sh = 166;
          let x = 12;
          for (let s = 0; s < screens; s++) {
            P.plate(x - 7, 9, sw + 14, sh + 56, '#282b33', 8);
            P.screen(x, 17, sw, sh, { style: 'yamaha', page: s ? 'eq' : 'channels', n: 12, seed: s * 12 });
            for (let i = 0; i < 12; i++) P.knob(x + (sw / 12) * (i + 0.5), sh + 44, 6.6, { ring: sp.skin.accent, h: 11 });
            x += sw + 24;
          }
          const rw = P.w - x - 4;
          if (rw > 120) {
            P.plate(x - 2, 9, Math.min(rw, 172), 118, '#282b33', 8);
            P.screen(x + 7, 17, Math.min(rw - 18, 152), 94, { style: 'tablet', page: 'meters', n: 8, raise: 4 });
            for (let i = 0; i < 4; i++) P.knob(x + 22 + i * 38, 150, 9, { ring: TINT.t });
            keys(P, x + 8, 170, 4, 2, 28, 15, 8, 8, { lit: (i) => (i === 3 ? sp.skin.accent : null) });
          }
          P.text(P.w - 10, P.l - 9, model, 13, sp.skin.text, 'right', 800);
        },
        meterRow(counts, { pad: 9, gap: 12 }),
      ],
    };
  }
  specs['y-dm7'] = dm7('DM7', 793, [12, 12, 4], 2);
  specs['y-dm7c'] = dm7('DM7 COMPACT', 468, [12, 4], 1);

  // Rivage surfaces: big desks with two or three 15" screens and a deep control area
  const rivStrip = (k, b, master) => [
    ['knob', 28, (ch) => ({ r: 7.6, ring: ch.col, h: 13 })],
    ['meter', 26, { w: 4 }],
    ['lcd', 30, {}],
    ['btn', 17, (ch, P) => ({ label: 'SEL', c: '#38b6ff', lit: P.r() < 0.05 })],
    ['btn', 17, yamOn],
    ['btn', 17, (ch, P) => ({ label: 'CUE', c: '#ffd23a', lit: P.r() < 0.06 })],
    ['fader', 0, { cap: master ? '#e8473c' : '#d0d4db', cl: 30 }],
  ];
  const RIV = { body: '#1a1b20', surface: '#1f2127', plate: '#292b33', cheek: '#34363d', text: '#e0e3e9', dim: '#8d93a0', accent: '#38b6ff' };
  function rivage(model, W, D, H, screens, o = {}) {
    const counts = [12, 12, 12, 2];
    const zs = [105, 405, D - 165, D - 110];
    const sc = H / 417;
    return {
      W, D, H, skin: RIV,
      rest: { d: zs[0], h: 66, col: '#1b1b1e' },
      cheek: { t: 44, lift: 14, trim: o.trim || '#b4b9c1' },
      deck: [[zs[0], 76], [zs[1], 142 * sc], [zs[2], H - 75 * sc], [zs[3], H - 8]],
      layouts: [
        faderDeck(counts, rivStrip, { pad: 16, gap: 26, master: [3], names: masterNames(3), plate: true, layers: true, strip: 'rgba(56,182,255,0.45)' }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const { xs } = columns(P.w, counts, 16, 26);
          const slots = screens === 3 ? [0, 1, 2] : screens === 2 ? [0, 1] : [1];
          const sw = 310, sh = Math.min(222, P.l - 96);
          slots.forEach((b, s) => {
            const [bx, bw] = xs[b];
            const x = bx + bw / 2 - sw / 2;
            P.plate(x - 14, 12, sw + 28, sh + 80, '#2c2f37', 10);
            P.screen(x, 24, sw, sh, { style: 'yamaha', page: s === 0 ? 'channels' : s === 1 ? 'eq' : 'meters', seed: s * 12, n: 12 });
            for (let i = 0; i < 8; i++) P.knob(x + (sw / 8) * (i + 0.5), sh + 62, 11, { ring: sp.skin.accent });
          });
          // selected channel over the free banks
          if (screens < 3) {
            const [bx, bw] = xs[screens === 2 ? 2 : 2];
            yamSelected(P, bx, 26, bw, Math.min(230, P.l - 60));
            legend(P, bx + 2, 17, 'SELECTED CHANNEL', sp.skin.text, 10);
          }
          if (screens === 1) {
            const [bx, bw] = xs[0];
            groups(P, bx, 26, bw, Math.min(150, P.l - 120), [['USER', 4, 2, { ring: TINT.g }]], {});
            keys(P, bx, P.l - 76, 8, 2, bw / 8 - 8, 20, 8, 10, { lit: (i) => (i === 3 ? sp.skin.accent : null) });
          }
          const [mx, mw] = xs[3];
          P.knob(mx + mw / 2, 46, 14, { ring: '#ffffff' });
          P.knob(mx + mw / 2, 96, 14, { ring: '#ffffff' });
          keys(P, mx + 4, 124, 2, 3, mw / 2 - 8, 18, 8, 9, { lit: (i) => (i === 0 ? '#ff4a3d' : null) });
          jacks(P, mx + 8, P.l - 30);
          P.text(16, P.l - 11, model, 17, sp.skin.text, 'left', 800);
        },
        meterRow(counts, { pad: 16, gap: 26, stereo: true, names: true, col: '#141519' }),
      ],
    };
  }
  specs['y-pm10'] = rivage('RIVAGE PM10', 1549, 848, 417, 2);
  specs['y-pm7'] = rivage('RIVAGE PM7', 1549, 848, 417, 2, { trim: '#7f8792' });
  specs['y-pm5'] = rivage('RIVAGE PM5', 1444, 643, 414, 3);
  specs['y-pm3'] = rivage('RIVAGE PM3', 1145, 650, 385, 1);

  // M7CL: silver, a screen over the eight Centralogic faders
  const m7Strip = (k, b, master) => [
    ['meter', 22, { w: 3.5, segs: 6 }],
    ['btn', 14, (ch, P) => ({ label: 'SEL', c: '#43b6ff', lit: P.r() < 0.05, h: 10 })],
    ['btn', 14, (ch, P) => ({ label: 'CUE', c: '#ffd23a', lit: P.r() < 0.06, h: 10 })],
    ['btn', 15, yamOn],
    ['name', 13, {}],
    ['fader', 0, { cap: master ? '#e8473c' : '#2c2e33', line: '#f4f4f4', tick: 'rgba(15,16,18,0.6)' }],
    ['num', 11, { col: '#17181b' }],
  ];
  function m7cl(model, W, counts) {
    const master = counts.length - 1;
    return {
      W, D: 701, H: 286, skin: YAM_SILVER,
      rest: { d: 92, h: 58, col: '#2a2c30' },
      cheek: { t: 40, lift: 8, metal: 0.4 },
      deck: [[92, 68], [400, 128], [628, 250], [664, 282]],
      layouts: [
        faderDeck(counts, m7Strip, { pad: 14, gap: 16, master: [master], names: masterNames(master), plate: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const { xs } = columns(P.w, counts, 14, 16);
          const [cx, cw] = xs[1];
          const sw = 232, sh = Math.min(170, P.l - 72);
          const x = cx + cw / 2 - sw / 2;
          P.plate(x - 18, 8, sw + 36, sh + 62, '#3b3f46', 9);
          P.screen(x, 18, sw, sh, { style: 'yamaha', page: 'channels', n: 8 });
          for (let i = 0; i < 8; i++) P.knob(x + (sw / 8) * (i + 0.5), sh + 44, 9, { ring: TINT.k });
          [0, 2].forEach((b) => {
            const [bx, bw] = xs[b];
            P.plate(bx, 16, bw, 46, '#3b3f46', 6);
            keys(P, bx + 8, 24, Math.min(12, Math.floor((bw - 16) / 30)), 1, 22, 14, 8, 0, { lit: (i) => (i === 1 ? sp.skin.accent : null) });
            P.text(bx + 10, 52, 'USER DEFINED', 7, '#cfd3da', 'left', 700);
          });
          const [mx, mw] = xs[master];
          jacks(P, mx + 6, 90);
          P.knob(mx + mw / 2, 130, 12, { ring: '#ffffff', body: '#2a2c31' });
          P.text(14, P.l - 12, model, 16, sp.skin.text, 'left', 800);
        },
        meterRow(counts, { pad: 14, gap: 16, col: '#34373d' }),
      ],
    };
  }
  specs['y-m7cl48'] = m7cl('M7CL-48', 1274, [24, 8, 24, 2]);
  specs['y-m7cl32'] = m7cl('M7CL-32', 1060, [24, 8, 8, 2]);

  // LS9: compact silver desk with its small screen at the top right
  function ls9(model, W, counts) {
    const master = counts.length - 1;
    return {
      W, D: 500, H: 220, skin: YAM_SILVER,
      rest: { d: 62, h: 46, col: '#33363b' },
      cheek: { t: 22, lift: 7, metal: 0.35 },
      deck: [[62, 54], [300, 98], [478, 206]],
      layouts: [
        faderDeck(counts, m7Strip, { pad: 10, gap: 12, master: [master], names: masterNames(master), plate: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const sw = 122, sh = 92;
          const x = P.w - sw - 22;
          P.plate(x - 12, 10, sw + 24, sh + 78, '#3b3f46', 8);
          P.screen(x, 20, sw, sh, { style: 'yamaha', page: 'channels', n: 8, raise: 3 });
          for (let i = 0; i < 4; i++) P.knob(x + 16 + i * 30, sh + 40, 7.5, { ring: TINT.k });
          keys(P, x, sh + 56, 4, 1, 24, 13, 8, 0, {});
          const gw = Math.min(300, x - 40);
          if (P.w > 600) {
            yamSelected(P, x - gw - 26, 18, gw, Math.min(150, P.l - 34), true);
            P.plate(10, 18, x - gw - 50, 46, '#3b3f46', 6);
            keys(P, 18, 28, Math.max(2, Math.floor((x - gw - 66) / 34)), 1, 26, 15, 8, 0, { lit: (i) => (i === 0 ? sp.skin.accent : null) });
          } else yamSelected(P, 10, 18, x - 30, Math.min(150, P.l - 34), true);
          P.text(14, P.l - 11, model, 14, sp.skin.text, 'left', 800);
        },
      ],
    };
  }
  specs['y-ls932'] = ls9('LS9-32', 884, [16, 16, 2]);
  specs['y-ls916'] = ls9('LS9-16', 480, [16, 2]);

  // PM5D: a wide silver desk with an encoder over every channel and a full meter bridge
  specs['y-pm5d'] = {
    W: 1551, D: 950, H: 283, skin: YAM_SILVER,
    rest: { d: 100, h: 58, col: '#2c2f34' },
    cheek: { t: 46, lift: 10, metal: 0.4 },
    deck: [[100, 68], [400, 112], [760, 200], [880, 236], [915, 280]],
    layouts: [
      faderDeck([24, 8, 24, 2], (k, b, master) => (b === 1
        ? [['meter', 20, { w: 3.5, segs: 6 }], ['btn', 14, { label: 'SEL', h: 10 }], ['btn', 14, (ch, P) => ({ label: 'CUE', c: '#ffd23a', lit: P.r() < 0.1, h: 10 })], ['btn', 14, yamOn], ['name', 13, {}], ['fader', 0, { cap: '#e8473c', tick: 'rgba(15,16,18,0.6)' }]]
        : m7Strip(k, b, master)), { pad: 14, gap: 14, master: [3], names: (b, from) => (b === 1 ? (i) => ({ ...dca(i), name: 'DCA ' + (i + 1) }) : b === 3 ? (i) => ({ name: i ? 'ST R' : 'ST L', col: '#e44438', num: i + 1 }) : (i) => channel(from - (b === 2 ? 8 : 0) + i)), plate: true }),
      (P, sp) => {
        P.surface(sp.skin.surface);
        const { pitch, xs } = columns(P.w, [24, 8, 24, 2], 14, 14);
        [0, 2].forEach((b) => {
          const [bx] = xs[b];
          P.plate(bx - 2, 12, 24 * pitch + 4, P.l - 24, '#989da5', 6);
          for (let i = 0; i < 24; i++) {
            const cx = bx + pitch * (i + 0.5);
            P.lcd(cx - pitch * 0.42, 22, pitch * 0.84, 16, { bg: '#e9e7df', fg: '#17181a', name: channel(b * 12 + i).name });
            P.meter(cx - 2, 46, 4, 34, { segs: 8 });
            P.knob(cx, P.l * 0.34, 7, { body: '#2a2c31', top: '#d5d9df', ptr: '#111111' });
            P.knob(cx, P.l * 0.48, 7, { body: '#2a2c31', top: '#d5d9df', ptr: '#111111' });
            P.btn(cx, P.l - 100, 16, 10, {});
            P.btn(cx, P.l - 82, 16, 10, { c: '#43b6ff', lit: P.r() < 0.12 });
            P.knob(cx, P.l - 48, 7.4, { body: '#2a2c31', top: '#d5d9df', ptr: '#111111', ring: '#ff8a1c' });
          }
        });
        const [cx0, cw] = xs[1];
        groups(P, cx0 - 8, P.l * 0.42, cw + 16, P.l * 0.52, [['HA', 1, 3], ['EQ', 4, 3], ['DYN', 2, 3], ['MIX', 1, 3]], { text: '#17181b', head: 'rgba(0,0,0,0.12)', line: 'rgba(0,0,0,0.3)', knob: { body: '#2a2c31', top: '#c9cdd3', ptr: '#111111' } });
        keys(P, cx0, 16, 6, 2, cw / 6 - 8, 17, 8, 10, { lit: (i) => (i === 4 ? sp.skin.accent : null) });
        P.text(P.w - 14, P.l - 12, 'PM5D', 20, sp.skin.text, 'right', 800);
      },
      (P, sp) => {
        P.surface(sp.skin.surface);
        const { xs } = columns(P.w, [24, 8, 24, 2], 14, 14);
        const [cx0, cw] = xs[1];
        P.screen(cx0 + cw / 2 - 128, 8, 256, P.l - 18, { style: 'yamaha', page: 'meters', n: 16, raise: 7 });
        [0, 2].forEach((b) => {
          const [bx, bw] = xs[b];
          knobs(P, bx + 12, P.l * 0.35, Math.floor(bw / 44), 1, 44, 0, 8, { body: '#2a2c31', top: '#c9cdd3', ptr: '#111111' });
          keys(P, bx + 6, P.l * 0.66, Math.floor(bw / 44), 1, 26, 12, 18, 0, {});
        });
      },
      meterRow([24, 8, 24, 2], { pad: 14, gap: 14, names: true, col: '#2b2e34' }),
    ],
  };

  /* ----------------------------------------------------- Allen & Heath */

  const AH = { body: '#1a1b1f', surface: '#1d1e23', plate: '#25262d', cheek: '#2c2e34', text: '#dcdde2', dim: '#8a8e98', accent: '#27b9ee' };
  const dLiveStrip = (k, b, master) => [
    ['meter', 46, { w: 4 }],
    ['lcd', 24, { k: 0.46 }],
    ['knob', 28, (ch) => ({ r: 7, top: '#4b4e56', ptr: '#ff4a3d', h: 14 })],
    ['btn', 14, (ch, P) => ({ label: 'SEL', c: '#38b6ff', lit: P.r() < 0.07, h: 10 })],
    ['btn', 14, (ch, P) => ({ c: '#2fd07a', lit: P.r() < 0.5, h: 10 })],
    ['btn', 14, (ch, P) => ({ label: 'PAFL', h: 10 })],
    ['btn', 15, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.15, h: 11 })],
    ['fader', 0, { cap: master ? '#e8473c' : '#c3c8d0' }],
  ];
  const ledStrip = (P) => {
    const g = P.c.createLinearGradient(0, 0, 0, 12);
    g.addColorStop(0, 'rgba(150,120,255,1)');
    g.addColorStop(1, 'rgba(120,90,255,0)');
    P.c.fillStyle = g;
    P.c.fillRect(0, 0, P.w, 12);
    for (let x = 8; x < P.w - 8; x += 16) P.dot(x, 3.6, 2.1, '#cfc4ff');
  };
  // preamp column, screens with their rotaries, soft keys with tape
  function dLiveTop(model, screens, o = {}) {
    return (P, sp) => {
      P.surface(sp.skin.surface);
      ledStrip(P);
      const l = P.l;
      const sw = 262, sh = Math.min(196, l - 88);
      const pre = P.w > 700 ? 84 : 0;
      if (pre) {
        legend(P, 10, 24, 'PREAMP', sp.skin.text, 9);
        for (let i = 0; i < 3; i++) {
          P.btn(20, 48 + i * 34, 16, 14, { c: i === 0 ? '#ff5ca8' : '#8d9ae0', lit: i === 0 });
          P.knob(58, 48 + i * 34, 10, { top: '#c6cad1', ptr: '#17181b' });
        }
        keys(P, 14, 160, 2, 2, 24, 14, 8, 8, { lit: (i) => (i === 0 ? '#3ee466' : null) });
      }
      let x = pre + 14;
      for (let s = 0; s < screens; s++) {
        P.screen(x, 22, sw, sh, { style: 'ah', page: s ? 'eq' : 'channels', n: 10, seed: s * 9, raise: 7, frame: '#0c0d10' });
        // rotaries beside each screen
        const rx = x + sw + 22;
        for (let j = 0; j < 3; j++) {
          P.knob(rx, 40 + j * 46, 9, { top: '#c6cad1', ptr: '#17181b' });
          P.knob(rx + 30, 58 + j * 46, 9, { top: '#c6cad1', ptr: '#17181b' });
        }
        P.knob(rx + 16, Math.min(l - 58, 188), 13, { top: '#d0d4da', ptr: '#17181b', scale: true });
        // EQ rotaries under the first screen
        if (s === 0)
          ['LF', 'LM', 'HM', 'HF'].forEach((t, i) => {
            const gx = x + 8 + i * 64;
            P.frame(gx - 4, sh + 40, 60, l - sh - 46, 'rgba(200,205,215,0.25)', 0.8, 3);
            P.text(gx + 26, sh + 46, t, 7, sp.skin.dim);
            P.knob(gx + 14, sh + 58, 8, { top: '#c6cad1', ptr: '#17181b' });
            P.knob(gx + 40, sh + 58, 8, { top: '#c6cad1', ptr: '#17181b' });
            if (l - sh > 84) P.knob(gx + 27, sh + 76, 8, { top: '#c6cad1', ptr: '#17181b' });
          });
        x = rx + 54;
      }
      const rest = P.w - x;
      if (rest > 70) tapeKeys(P, P.w - 58, 24, Math.min(8, Math.floor((l - 60) / 22)), 22);
      if (rest > 130) {
        P.meter(x + 14, 26, 5, 80);
        P.meter(x + 24, 26, 5, 80);
        P.meter(x + 36, 26, 5, 80);
        keys(P, x + 8, 124, 2, 2, 26, 15, 8, 10, { lit: (i) => (i === 3 ? '#27b9ee' : null) });
      }
      if (rest > 260) {
        // processing rotaries and soft keys fill the rest of the wide frames
        const gx = x + 92, gw = P.w - 70 - gx;
        groups(P, gx, 22, gw, Math.min(160, l - 92), [['HPF', 1, 3], ['GATE', 1, 3], ['PEQ', 4, 3], ['COMP', 1, 3]], { knob: { top: '#c6cad1', ptr: '#17181b' } });
        keys(P, gx + 4, l - 56, Math.floor(gw / 38), 2, 28, 15, 10, 9, { lit: (i) => (i === 2 ? '#27b9ee' : null) });
      }
      P.text(P.w - 12, l - 11, model, 16, sp.skin.text, 'right', 800);
    };
  }
  function dLiveS(model, W, counts, screens) {
    return {
      W, D: 728.5, H: 413, skin: AH,
      rest: { d: 112, h: 66, col: '#101012' },
      cheek: { t: 26, lift: 12, trim: '#b6bbc4' },
      deck: [[112, 78], [436, 146], [662, 352], [692, 405]],
      layouts: [
        faderDeck(counts, dLiveStrip, { pad: 10, gap: 30, plate: true, layers: true }),
        dLiveTop(model, screens),
        (P, sp) => {
          P.surface('#141518');
          ledStrip(P);
        },
      ],
    };
  }
  specs['ah-s3000'] = dLiveS('dLive S3000', 870, [12, 8], 1);
  specs['ah-s7000'] = dLiveS('dLive S7000', 1325.4, [12, 12, 12], 2);

  // C class: 19" wide, one or two screens with rotaries under the glass
  const cStrip = (k, b, master) => [
    ['meter', 30, { w: 3.5 }],
    ['knob', 26, (ch) => ({ r: 6.6, ring: ch.col, h: 12 })],
    ['lcd', 22, { k: 0.47 }],
    ['btn', 13, (ch, P) => ({ label: 'SEL', c: '#38b6ff', lit: P.r() < 0.07, h: 9 })],
    ['btn', 13, (ch, P) => ({ c: '#2fd07a', lit: P.r() < 0.5, h: 9 })],
    ['btn', 14, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.15, h: 10 })],
    ['fader', 0, { cap: master ? '#e8473c' : '#c3c8d0' }],
  ];
  specs['ah-c2500'] = {
    W: 665, D: 775, H: 325, skin: AH,
    rest: { d: 118, h: 52, col: '#101012' },
    cheek: { t: 20, lift: 10, trim: '#b6bbc4' },
    deck: [[118, 62], [488, 132], [724, 286], [750, 318]],
    layouts: [
      faderDeck([12, 8], cStrip, { pad: 9, gap: 16, plate: true, layers: true }),
      (P, sp) => {
        P.surface(sp.skin.surface);
        ledStrip(P);
        const sw = 262, sh = 180, x = 20;
        P.screen(x, 22, sw, sh, { style: 'ah', page: 'eq', raise: 7 });
        for (let i = 0; i < 8; i++) P.knob(x + 16 + i * 33, sh + 36, 9, { top: '#c6cad1', ptr: '#17181b' });
        groups(P, x + sw + 24, 20, P.w - sw - x - 100, Math.min(220, P.l - 40), [['GAIN', 1, 4], ['EQ', 2, 4], ['COMP', 1, 4]], { knob: { top: '#c6cad1', ptr: '#17181b' } });
        tapeKeys(P, P.w - 56, 26, Math.min(8, Math.floor((P.l - 60) / 22)), 22);
        P.text(14, P.l - 11, 'dLive C2500', 15, sp.skin.text, 'left', 800);
      },
      (P) => ledStrip(P),
    ],
  };
  specs['ah-c3500'] = {
    W: 665, D: 885, H: 325, skin: AH,
    rest: { d: 120, h: 52, col: '#101012' },
    cheek: { t: 18, lift: 10, trim: '#b6bbc4' },
    deck: [[120, 60], [558, 130], [834, 300], [860, 320]],
    layouts: [
      faderDeck([12, 12], (k, b) => [['meter', 40, { w: 3.5 }], ['knob', 28, (ch) => ({ r: 6.4, ring: ch.col, h: 12 })], ['lcd', 24, { k: 0.48 }], ['btn', 14, (ch, P) => ({ label: 'SEL', c: '#38b6ff', lit: P.r() < 0.07, h: 10 })], ['knob', 26, { r: 6, top: '#c6cad1', ptr: '#17181b' }], ['btn', 14, (ch, P) => ({ c: '#2fd07a', lit: P.r() < 0.5, h: 10 })], ['btn', 14, { label: 'PAFL', h: 10 }], ['btn', 15, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.15, h: 11 })], ['fader', 0, { cap: '#c3c8d0' }]], { pad: 8, gap: 12, plate: true }),
      (P, sp) => {
        P.surface(sp.skin.surface);
        ledStrip(P);
        const sw = 262, sh = Math.min(190, P.l - 100);
        [0, 1].forEach((s) => {
          const x = 30 + s * (sw + 60);
          P.screen(x, 24, sw, sh, { style: 'ah', page: s ? 'eq' : 'channels', n: 10, seed: s * 9, raise: 7 });
          for (let i = 0; i < 6; i++) P.knob(x + 22 + i * 44, sh + 46, 10, { top: '#c6cad1', ptr: '#17181b' });
          keys(P, x, sh + 66, 8, 1, 24, 13, 9, 0, { lit: (i) => (i === s ? '#27b9ee' : null) });
        });
        P.text(14, P.l - 11, 'dLive C3500', 15, sp.skin.text, 'left', 800);
      },
      (P) => ledStrip(P),
    ],
  };

  // SQ: a compact desk with a 7" screen and a channel processing strip
  const sqStrip = (k, b, master) => [
    ['lcd', 17, { k: 0.47, num: false }],
    ['meter', 17, { w: 3, segs: 4 }],
    ['btn', 12, (ch, P) => ({ c: '#38b6ff', lit: P.r() < 0.08, h: 8 })],
    ['btn', 12, (ch, P) => ({ c: '#2fd07a', lit: P.r() < 0.35, h: 8 })],
    ['btn', 13, (ch, P) => ({ c: '#ff4a3d', lit: P.r() < 0.15, h: 9 })],
    ['fader', 0, { cap: master ? '#e8473c' : '#cfd3da', cw: 10, cl: 22 }],
  ];
  function sq(model, W, n) {
    const k = { body: '#191a1e', surface: '#1b1c21', plate: '#23252b', cheek: '#3a3d43', text: '#e4e6ea', dim: '#8a8e98', accent: '#27b9ee' };
    return {
      W, D: 515, H: 198, skin: k,
      rest: { d: 52, h: 42, col: '#17181a' },
      cheek: { t: 17, lift: 6, trim: '#aeb3bb' },
      deck: [[52, 50], [262, 90], [490, 190]],
      layouts: [
        faderDeck([n, 1], sqStrip, { pad: 6, gap: 10, master: [1], names: (b, from) => (b ? () => ({ name: 'LR', col: '#e44438', num: 1 }) : (i) => channel(from + i)), rule: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const sw = 154, sh = 92;
          const x = Math.max(12, Math.min(P.w * 0.34, P.w - sw - 150));
          P.plate(x - 9, 10, sw + 18, sh + 54, '#26282f', 7);
          P.screen(x, 18, sw, sh, { style: 'ah', page: 'channels', n: 8, raise: 3 });
          for (let i = 0; i < 4; i++) P.knob(x + 20 + i * 38, sh + 36, 8, { top: '#c6cad1', ptr: '#17181b' });
          if (x > 90) groups(P, 8, 12, x - 24, Math.min(160, P.l - 40), [['GAIN', 1, 3], ['PEQ', 2, 3]], { knob: { top: '#c6cad1', ptr: '#17181b' } });
          const rx = x + sw + 18, rw = P.w - rx - 8;
          keys(P, rx, 16, Math.max(2, Math.min(8, Math.floor(rw / 30))), 2, 20, 14, 8, 10, { lit: (i) => (i === 2 ? '#2fd07a' : i === 5 ? '#ff4a3d' : null) });
          if (rw > 200) knobs(P, rx + 16, 82, 4, 1, 44, 0, 10, { ring: '#27b9ee' });
          keys(P, rx, P.l - 62, Math.max(2, Math.min(6, Math.floor(rw / 30))), 1, 22, 13, 7, 0, {});
          P.knob(P.w - 32, P.l - 36, 12, { ring: '#ffffff' });
          legend(P, 10, P.l - 12, 'PREAMP · PROCESSING', sp.skin.dim, 7);
          P.text(P.w - 56, P.l - 11, model, 14, sp.skin.text, 'right', 800);
        },
      ],
    };
  }
  specs['ah-sq5'] = sq('SQ-5', 440, 16);
  specs['ah-sq6'] = sq('SQ-6', 638, 24);
  specs['ah-sq7'] = sq('SQ-7', 804, 32);

  // Qu (first generation): SuperStrip knobs on the left, small screen, grey ends
  const quStrip = (k, b, master) => [
    ['meter', 18, { w: 3, segs: 4 }],
    ['btn', 13, (ch, P) => ({ label: 'PAFL', c: '#ffb02e', lit: P.r() < 0.07, h: 9 })],
    ['btn', 13, (ch, P) => ({ label: 'SEL', c: '#38b6ff', lit: P.r() < 0.07, h: 9 })],
    ['btn', 14, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.2, h: 10 })],
    ['name', 12, {}],
    ['fader', 0, { cap: master ? '#e8473c' : '#cfd3da', cw: 10, cl: 22 }],
  ];
  function qu(model, W, n) {
    const k = { body: '#202226', surface: '#282a30', plate: '#30333a', cheek: '#9a9fa7', text: '#e4e6ea', dim: '#9aa0aa', accent: '#27b9ee' };
    return {
      W, D: 500, H: 186, skin: k,
      rest: { d: 58, h: 40, col: '#1a1b1e' },
      cheek: { t: 24, lift: 6, metal: 0.55 },
      deck: [[58, 48], [262, 86], [478, 180]],
      layouts: [
        faderDeck([n, 1], quStrip, { pad: 6, gap: 10, master: [1], names: (b, from) => (b ? () => ({ name: 'LR', col: '#e44438', num: 1 }) : (i) => channel(from + i)), rule: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const gw = Math.min(250, P.w - 160);
          if (gw > 100) groups(P, 8, 12, gw, Math.min(165, P.l - 30), [['PREAMP', 1, 3], ['GATE', 1, 2], ['PEQ', 4, 3], ['COMP', 1, 3]], { knob: { top: '#c6cad1', ptr: '#17181b' } });
          const x = Math.max(gw + 20, 14);
          const sw = 112, sh = 68;
          P.plate(x - 8, 12, sw + 16, sh + 46, '#1d1f24', 6);
          P.screen(x, 20, sw, sh, { style: 'ah', page: 'channels', n: 6, raise: 3 });
          P.knob(x + sw / 2, sh + 40, 11, { ring: '#27b9ee' });
          const rx = x + sw + 16;
          if (P.w - rx > 70) {
            keys(P, rx, 16, Math.floor((P.w - rx - 6) / 30), 4, 22, 13, 8, 10, { lit: (i) => (i === 1 ? '#27b9ee' : null) });
            P.knob(P.w - 30, P.l - 44, 12, { ring: '#ffffff' });
          }
          P.text(P.w - 10, P.l - 9, model, 13, sp.skin.text, 'right', 800);
        },
      ],
    };
  }
  specs['ah-qu16'] = qu('Qu-16', 440, 16);
  specs['ah-qu24'] = qu('Qu-24', 632, 24);
  specs['ah-qu32'] = qu('Qu-32', 850, 32);

  // Qu-5 / 6 / 7 (2023): graphite, rounded front and channel screens
  function quNew(model, W, n) {
    const k = { body: '#202226', surface: '#232529', plate: '#2b2e34', cheek: '#4d5159', text: '#e8eaee', dim: '#969ca6', accent: '#3ad0ff' };
    return {
      W, D: 476, H: 211, skin: k,
      rest: { d: 60, h: 46, col: '#2e3137', gloss: true },
      cheek: { t: 20, lift: 8, metal: 0.45 },
      deck: [[60, 54], [262, 96], [452, 202]],
      layouts: [
        faderDeck([n, 1], sqStrip, { pad: 6, gap: 10, master: [1], names: (b, from) => (b ? () => ({ name: 'LR', col: '#e44438', num: 1 }) : (i) => channel(from + i)), strip: 'rgba(58,208,255,0.6)', rule: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const sw = 154, sh = 92;
          const x = Math.max(12, P.w / 2 - sw / 2);
          P.plate(x - 9, 9, sw + 18, sh + 52, '#1c1e23', 7);
          P.screen(x, 17, sw, sh, { style: 'ah', page: 'eq', raise: 3 });
          for (let i = 0; i < 4; i++) P.knob(x + 20 + i * 38, sh + 34, 8, { ring: '#3ad0ff' });
          if (x > 90) groups(P, 8, 12, x - 24, Math.min(150, P.l - 36), [['GAIN', 1, 3], ['EQ', 2, 3]], { knob: {} });
          const rx = x + sw + 18, rw = P.w - rx - 8;
          if (rw > 60) keys(P, rx, 16, Math.max(2, Math.min(8, Math.floor(rw / 30))), 3, 20, 14, 8, 10, { lit: (i) => (i === 2 ? '#3ad0ff' : null) });
          P.text(P.w - 10, P.l - 9, model, 13, sp.skin.text, 'right', 800);
        },
      ],
    };
  }
  specs['ah-qu5'] = quNew('Qu-5', 440, 16);
  specs['ah-qu6'] = quNew('Qu-6', 620, 24);
  specs['ah-qu7'] = quNew('Qu-7', 800, 32);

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
  specs['sc-vi2'] = vi('Vi2', 850, 730, 394, [8], [8, 4], { screens: [1] });
  specs['sc-vi4'] = vi('Vi4', 1450, 730, 400, [8, 8, 8], [8, 2], {});
  specs['sc-vi6'] = vi('Vi6', 1750, 730, 400, [8, 8, 8, 8], [8, 2], {});
  const VI_DARK = { body: '#15171c', surface: '#1a1d24', plate: '#232731', cheek: '#6f7681', text: '#dbe0ea', dim: '#8e96a6', accent: '#3cabff' };
  specs['sc-vi1000'] = vi('Vi1000', 844, 803, 351, [8, 8], [4], { skin: VI_DARK });
  specs['sc-vi2000'] = vi('Vi2000', 1155, 803, 351, [8, 8], [8], { skin: VI_DARK });
  specs['sc-vi3000'] = vi('Vi3000', 1446, 803, 351, [8, 8, 8], [8, 4], { skin: VI_DARK });
  specs['sc-vi5000'] = vi('Vi5000', 1437, 804, 400, [8, 8, 8], [8, 4], { skin: VI_DARK });
  specs['sc-vi7000'] = vi('Vi7000', 1732, 804, 400, [8, 8, 8, 8], [8, 4], { skin: VI_DARK });

  /* ---------------------------------------------------------------- Midas */

  const MIDAS = { body: '#17191d', surface: '#1c1f25', plate: '#262a32', cheek: '#34373e', text: '#e2e5ea', dim: '#8d93a0', accent: '#f0b429' };
  const midasStrip = (k, b, master) => [
    ['btn', 24, (ch, P) => ({ w: 24, h: 17, c: ch.col, lit: true, label: ch.name })],
    ['meter', 36, { w: 4 }],
    ['btn', 17, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.07 })],
    ['btn', 17, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16 })],
    ['fader', 0, { cap: master ? '#e8473c' : '#d6d9de' }],
    ['num', 11, {}],
  ];
  // the vertical channel strip used on the PRO desks
  function midasDetail(P, x, y, w, h) {
    groups(P, x, y, w, h * 0.3, [['PRE', 1, 2, { ring: '#ff5a4d' }], ['GATE', 1, 2, { ring: '#3ee466' }], ['COMP', 1, 2, { ring: '#f0b429' }]], {});
    groups(P, x, y + h * 0.33, w, h * 0.44, [['EQ', 3, 4, { ring: '#35d0ff' }]], {});
    keys(P, x + 4, y + h * 0.81, 3, 2, w / 3 - 8, 14, 8, 8, { lit: (i) => (i === 0 ? '#f0b429' : null) });
  }
  function midasScreen(P, x, y, w, h, o = {}) {
    P.plate(x - 13, y - 9, w + 26, h + 24, '#2a2e36', 9);
    P.screen(x, y, w, h, { style: 'midas', page: o.page || 'eq', seed: o.seed, n: o.n, raise: 8 });
  }
  function proSmall(model, W, D, H, counts, areaB) {
    const master = counts.length - 1;
    return {
      W, D, H, skin: MIDAS,
      rest: { d: 96, h: 52, col: '#101011' },
      cheek: { t: 30, lift: 12, trim: '#c4c8ce' },
      deck: [[96, 62], [388, 108], [D - 70, H - 22], [D - 44, H - 4]],
      layouts: [
        faderDeck(counts, midasStrip, {
          pad: 14,
          gap: 20,
          master: [master],
          names: (b, from) => (b === master ? (i) => ({ name: ['L', 'R', 'M'][i % 3], col: '#e44438', num: i + 1 }) : b === 1 && counts.length > 3 ? (i) => dca(i) : (i) => channel(from + i)),
          plate: true,
        }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const dw = 130;
          midasDetail(P, 12, 14, dw, Math.min(P.l - 24, 300));
          const sw = 305, sh = Math.min(228, P.l - 90);
          const x = counts.length > 3 ? P.w * 0.36 : dw + 40;
          midasScreen(P, x, 18, Math.min(sw, P.w - x - 30), sh);
          for (let i = 0; i < 8; i++) P.knob(x + 14 + i * 40, sh + 54, 11, { ring: sp.skin.accent });
          keys(P, x + 2, sh + 74, 8, 1, 24, 13, 16, 0, {});
          const rx = x + sw + 36;
          if (P.w - rx > 60 && P.w - rx <= 120) {
            keys(P, rx - 6, 20, 2, 5, (P.w - rx - 14) / 2, 18, 8, 10, { lit: (i) => (i === 3 ? '#f0b429' : null) });
            P.knob((rx + P.w) / 2 - 4, Math.min(P.l - 50, 190), 14, { ring: '#ffffff' });
          }
          if (P.w - rx > 120) {
            legend(P, rx, 16, 'VCA / POP GROUPS', sp.skin.text, 9);
            keys(P, rx, 26, 4, 4, (P.w - rx - 40) / 4, 20, 8, 10, { lit: (i) => (i % 5 === 0 ? '#f0b429' : i === 6 ? '#35d0ff' : null) });
            wheel(P, rx + 60, Math.min(P.l - 60, 186), 16);
            jacks(P, rx + 140, P.l - 26);
          }
          P.text(P.w - 12, P.l - 9, model, 15, sp.skin.text, 'right', 800);
        },
        meterRow(counts, { pad: 14, gap: 20 }),
      ],
    };
  }
  specs['m-pro1'] = proSmall('PRO1', 685, 722, 268, [8, 3]);
  specs['m-pro2'] = proSmall('PRO2', 1180, 730, 290, [8, 8, 8, 3]);

  // PRO3 / 6 / 9 / X control centre: input bays, mix bay and master bay
  function proBig(model, o = {}) {
    const counts = [12, 4, 8, 5];
    const k = { ...MIDAS, accent: o.accent || MIDAS.accent };
    return {
      W: 1364, D: 945, H: 431, skin: k,
      rest: { d: 108, h: 62, col: '#0f0f10' },
      cheek: { t: 36, lift: 14, trim: '#c4c8ce' },
      deck: [[108, 72], [424, 132], [700, 190], [892, 392], [916, 428]],
      layouts: [
        faderDeck(counts, midasStrip, { pad: 16, gap: 30, names: (b, from) => (b === 2 ? (i) => dca(i) : b === 3 ? (i) => ({ name: ['L', 'R', 'M', 'Mon A', 'Mon B'][i], col: '#e44438', num: i + 1 }) : (i) => channel(from + i)), plate: true, layers: true }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const { xs } = columns(P.w, counts, 16, 30);
          const [ix, iw] = xs[0];
          groups(P, ix, 14, iw, P.l - 28, [['PRE', 1, 3, { ring: '#ff5a4d' }], ['GATE', 2, 3, { ring: '#3ee466' }], ['EQ', 4, 3, { ring: '#35d0ff' }], ['COMP', 2, 3, { ring: sp.skin.accent }], ['PAN', 1, 3]], {});
          const [ax, aw] = xs[1];
          knobs(P, ax + aw * 0.25, 30, 2, 5, aw * 0.5, (P.l - 60) / 4.4, 10, { ring: sp.skin.accent });
          const [mx, mw] = xs[2];
          knobs(P, mx + mw / 16, 34, 8, 2, mw / 8, 46, 10, { ring: '#35d0ff' });
          keys(P, mx, 130, 8, 3, mw / 8 - 8, 18, 8, 10, { lit: (i) => (i % 9 === 0 ? sp.skin.accent : null) });
          const [rx, rw] = xs[3];
          P.dot(rx + rw / 2, P.l * 0.6, 28, '#0b0c0e');
          P.dot(rx + rw / 2, P.l * 0.6, 20, '#2f333b');
          P.dot(rx + rw / 2 - 5, P.l * 0.6 - 5, 7, 'rgba(255,255,255,0.14)');
          knobs(P, rx + rw * 0.2, 36, 3, 2, rw * 0.3, 42, 10, { ring: '#ffffff' });
          jacks(P, rx + 10, P.l - 24);
        },
        (P, sp) => {
          P.surface('#191b20');
          const { xs } = columns(P.w, counts, 16, 30);
          const sh = Math.min(232, P.l - 40);
          const [mx, mw] = xs[2];
          const [rx, rw] = xs[3];
          midasScreen(P, mx + mw / 2 - 160, 18, 320, sh, { page: 'channels', n: 12 });
          midasScreen(P, Math.min(P.w - 340, rx + rw / 2 - 150), 18, 320, sh, { page: 'eq', seed: 3 });
          const [ix, iw] = xs[0];
          const [ax, aw] = xs[1];
          const span = ax + aw - ix;
          P.plate(ix, 14, span, 92, '#101216', 7);
          for (let i = 0; i < 24; i++) P.meter(ix + 10 + i * ((span - 20) / 24), 22, 6, 62, { segs: 14 });
          for (let i = 0; i < 24; i++) P.text(ix + 13 + i * ((span - 20) / 24), 95, String(i + 1), 6, '#8d93a0');
          keys(P, ix + 4, 126, 10, 2, span / 10 - 10, 20, 10, 12, { lit: (i) => (i === 2 ? sp.skin.accent : null) });
          knobs(P, ix + span / 16, P.l - 50, 8, 1, span / 8, 0, 11, { ring: sp.skin.accent });
          P.text(ix + 6, P.l - 18, model, 22, sp.skin.text, 'left', 800);
        },
        meterRow(counts, { pad: 16, gap: 30, col: '#131418' }),
      ],
    };
  }
  specs['m-pro3'] = proBig('PRO3', { accent: '#f0b429' });
  specs['m-pro6'] = proBig('PRO6', { accent: '#f59a23' });
  specs['m-pro9'] = proBig('PRO9', { accent: '#e8c03a' });
  specs['m-prox'] = proBig('PRO X', { accent: '#35c8ff' });

  // HD96: one very wide screen, curved silver ends
  specs['m-hd96'] = {
    W: 1028, D: 719, H: 352,
    skin: { body: '#191a1e', surface: '#1f2126', plate: '#282b32', cheek: '#aeb3bc', text: '#e6e8ec', dim: '#8e94a0', accent: '#f0b429' },
    rest: { d: 118, h: 58, col: '#141416', full: false },
    cheek: {
      t: 30, lift: 14, metal: 0.8, rough: 0.28,
      outline: [[40, 0], [6, 26], [0, 52], [12, 76], [60, 92], [118, 88], [330, 140], [430, 150], [600, 330], [650, 360], [690, 352], [719, 280], [712, 120], [700, 0]],
    },
    deck: [[118, 70], [352, 118], [640, 330], [672, 346]],
    layouts: [
      faderDeck([8, 8, 8, 4], [['lcd', 22, { k: 0.45 }], ['meter', 24, { w: 4 }], ['btn', 16, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.07 })], ['btn', 16, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16 })], ['fader', 0, { cap: '#d9dce1' }]], { pad: 10, gap: 14, names: (b, from) => (b === 3 ? (i) => dca(i) : (i) => channel(from + i)), plate: true, strip: 'rgba(240,180,41,0.6)' }),
      (P, sp) => {
        P.surface(sp.skin.surface);
        const sw = 465, sh = Math.min(262, P.l - 68);
        const x = P.w - sw - 56;
        P.plate(x - 14, 8, sw + 28, sh + 56, '#0f1013', 12);
        P.screen(x, 18, sw, sh, { style: 'midas', page: 'channels', n: 16, raise: 8 });
        // twelve small screen keys under the glass
        for (let i = 0; i < 12; i++) P.lcd(x + 6 + i * (sw / 12), sh + 36, sw / 12 - 8, 17, { bg: i % 4 === 0 ? '#f0b429' : '#31415e', fg: i % 4 === 0 ? '#111111' : '#e8ecf4', name: dca(i).name });
        midasDetail(P, 12, 14, Math.min(300, x - 40), P.l - 30);
        for (let j = 0; j < 4; j++) P.knob(P.w - 24, 40 + j * 56, 10, { ring: sp.skin.accent });
        P.text(P.w - 8, P.l - 9, 'HD96-24', 13, sp.skin.text, 'right', 800);
      },
      (P, sp) => P.surface('#141519'),
    ],
  };

  // Heritage 3000: a long analogue desk, 48 strips with coloured caps and a VU bridge
  const HER = { body: '#242a36', surface: '#2b3342', plate: '#343d4e', cheek: '#1e2027', text: '#dfe3ea', dim: '#98a0ae', accent: '#f0b429' };
  const herCounts = [24, 12, 24];
  const herNames = (b, from) => (b === 1 ? (i) => (i < 10 ? { name: 'VCA ' + (i + 1), col: '#d8dbe0', num: i + 1 } : { name: i === 10 ? 'L R' : 'C', col: '#e44438', num: i + 1 }) : (i) => channel(from - (b === 2 ? 12 : 0) + i));
  specs['m-h3000'] = {
    W: 2257, D: 1054, H: 363, skin: HER,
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
          { y: 0.12, col: '#8d939e', t: 'AUX 1' },
          { y: 0.19, col: '#8d939e', t: 'AUX 3' },
          { y: 0.26, col: '#8d939e', t: 'AUX 5' },
          { y: 0.33, col: '#8d939e', t: 'AUX 7' },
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
              P.knob(cx - (r.t[0] === 'A' ? 0 : pitch * 0.13), y, pitch * 0.2, { body: '#20232b', top: r.col, ptr: '#101114', h: 13 });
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

  // M32: the X32 layout in Midas trim
  function x32Like(model, W, D, H, counts, k, o = {}) {
    const master = counts.length - 1;
    const strips = (kk, b, m) => [
      ['btn', 15, (ch, P) => ({ label: 'SEL', c: k.sel || '#ffb02e', lit: P.r() < 0.07, h: 11 })],
      ['meter', 22, { w: 3.5, segs: 6 }],
      ['btn', 14, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.06, h: 10 })],
      ['lcd', 22, { k: 0.46 }],
      ['fader', 0, { cap: m ? '#e8473c' : k.cap, line: k.capLine }],
      ['btn', 16, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16, h: 11 })],
    ];
    const zA = o.front || 74;
    return {
      W, D, H, skin: k,
      rest: { d: zA, h: H * 0.29, col: k.rest, gloss: o.gloss },
      cheek: { t: o.t || 30, lift: o.lift != null ? o.lift : 7, metal: o.metal != null ? o.metal : 0.6, rough: 0.32, trim: o.trim },
      deck: [[zA, H * 0.33], [D * 0.57, H * 0.57], [D - 26, H - 6]],
      layouts: [
        faderDeck(counts, strips, { pad: 8, gap: 14, master: [master], names: (b, from) => (b === master ? () => ({ name: 'MAIN', col: '#e44438', num: 1 }) : b === master - 1 ? (i) => ({ ...dca(i), name: 'GRP ' + (i + 1) }) : (i) => channel(from + i)), plate: true, layers: false }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const sw = o.sw || 162, sh = sw * 0.6;
          const wide = P.w > 600;
          const x = wide ? P.w * 0.55 : P.w - sw - 16;
          P.plate(x - 12, 9, sw + 24, sh + 56, sp.skin.plate, 8);
          P.screen(x, 18, sw, sh, { style: 'x32', page: 'eq', raise: 4 });
          for (let i = 0; i < 6; i++) P.knob(x + (sw / 6) * (i + 0.5), sh + 42, 8.5, { ring: k.accent });
          const gw = x - 34;
          const tall = Math.min(160, P.l - 40);
          if (gw > 380) groups(P, 10, 16, gw, tall, [['PREAMP', 1, 3], ['GATE', 1, 3], ['COMP', 2, 3], ['EQ', 3, 3], ['BUS SEND', 2, 3]], { knob: { top: k.knobTop } });
          else groups(P, 10, 16, Math.max(120, gw), tall, [['GAIN', 1, 3], ['EQ', 2, 3], ['DYN', 1, 3]], { knob: { top: k.knobTop } });
          legend(P, 12, P.l - 30, 'CHANNEL STRIP', sp.skin.dim, 8);
          keys(P, 12, P.l - 22, Math.min(10, Math.floor(gw / 34)), 1, 26, 12, 8, 0, { lit: (i) => (i === 1 ? k.accent : null) });
          if (wide) {
            const rx = x + sw + 22, rw = P.w - rx - 8;
            keys(P, rx, 16, Math.max(2, Math.floor(rw / 34)), 3, 24, 15, 8, 9, { lit: (i) => (i === 0 ? k.accent : null) });
            knobs(P, rx + 16, 110, Math.max(1, Math.min(3, Math.floor(rw / 40))), 1, 40, 0, 11, { ring: k.accent });
            jacks(P, rx + 10, P.l - 24);
          }
          P.text(P.w - 10, P.l - 9, model, 15, sp.skin.text, 'right', 800);
        },
      ],
    };
  }
  const M32 = { body: '#2a2d34', surface: '#2a2e36', plate: '#343944', cheek: '#c7cbd2', text: '#e9ebef', dim: '#a6adb9', accent: '#35c8ff', rest: '#1c1d20', cap: '#e6e8ec', capLine: '#1b1c20', sel: '#35c8ff' };
  specs['m-m32'] = x32Like('M32', 891, 612, 256, [16, 8, 1], M32, { trim: '#eef0f3', lift: 12, metal: 0.85, t: 38, sw: 168 });
  specs['m-m32r'] = x32Like('M32R', 478, 617, 208, [8, 8, 1], M32, { trim: '#eef0f3', lift: 10, metal: 0.85, t: 26, sw: 154 });

  /* ------------------------------------------------------------ Behringer */

  const X32 = { body: '#19191d', surface: '#1b1c20', plate: '#24262c', cheek: '#c3c6cc', text: '#e8eaee', dim: '#9aa0aa', accent: '#ff9b1f', rest: '#141416', cap: '#3a3d44', capLine: '#f4f4f4' };
  specs['b-x32'] = x32Like('X32', 900, 528, 200, [16, 8, 1], X32, { t: 34 });
  specs['b-x32c'] = x32Like('X32 COMPACT', 625, 510, 215, [8, 8, 1], X32, { t: 30 });
  specs['b-x32p'] = x32Like('X32 PRODUCER', 490, 506, 163, [8, 8, 1], X32, { t: 16, sw: 150, lift: 5 });

  // Wing: tilting touch screen, colour strips and black ends
  const WING = { body: '#111215', surface: '#141519', plate: '#1d1f25', cheek: '#26282e', text: '#e9ebef', dim: '#8d93a0', accent: '#1fc3ff' };
  const wingStrip = [
    ['lcd', 30, { k: 0.45 }],
    ['meter', 22, { w: 3.5, segs: 6 }],
    ['btn', 16, (ch, P) => ({ label: 'SEL', c: ch.col, lit: true, h: 9 })],
    ['btn', 15, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.06, h: 10 })],
    ['btn', 15, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16, h: 10 })],
    ['fader', 0, { cap: '#d3d6dc', line: '#1b1c20' }],
  ];
  function wing(model, W, D, H, counts, o = {}) {
    const top = D - 30;
    return {
      W, D, H, skin: WING,
      rest: { d: 70, h: H * 0.27, col: '#0f1012' },
      cheek: { t: o.t || 26, lift: 9, metal: 0.55, trim: '#8c929c' },
      deck: [[70, H * 0.31], [D * 0.57, H * 0.55], [top, H - 34]],
      layouts: [
        faderDeck(counts, wingStrip, { pad: 8, gap: 12, plate: true, names: (b, from) => (b === 1 && counts.length > 2 ? (i) => dca(i) : (i) => channel(from + i)) }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const sw = o.screenW || 230;
          const x = P.w / 2 - sw / 2;
          if (P.w > 600) {
            groups(P, 12, 14, x - 34, Math.min(160, P.l - 30), [['GATE', 1, 3, { ring: '#3ee466' }], ['EQ', 3, 3, { ring: '#1fc3ff' }], ['COMP', 2, 3, { ring: '#ffb02e' }]], {});
            const rx = x + sw + 22;
            knobs(P, rx + 20, 30, 4, 2, (P.w - rx - 30) / 4, 44, 11, (i) => ({ ring: RINGS[i % 6] }));
            keys(P, rx + 4, 108, 4, 2, (P.w - rx - 30) / 4 - 8, 16, 8, 9, { lit: (i) => (i === 0 ? sp.skin.accent : null) });
            jacks(P, rx + 16, P.l - 22);
          } else {
            // narrow desk: a column of knobs each side, so none end up under the screen
            for (let i = 0; i < 6; i++) P.knob(i < 3 ? 30 : P.w - 30, 34 + (i % 3) * 46, 11, { ring: RINGS[i] });
          }
          for (let i = 0; i < 7; i++) P.knob(x + (sw / 7) * (i + 0.5), P.l - (P.w > 600 ? 24 : 34), 8, { ring: sp.skin.accent });
          P.text(P.w - 10, P.l - 9, model, 15, sp.skin.text, 'right', 800);
        },
      ],
      pods: [{ d: D * 0.66, h: H * 0.66, w: (o.screenW || 230) + 26, ht: ((o.screenW || 230) * 0.625) + 26, tilt: o.tilt || 24, t: 16, screen: { style: 'x32', page: 'channels', n: 8 }, bezel: 12 }],
    };
  }
  specs['b-wing'] = wing('WING', 870, 575, 201, [12, 8, 4]);
  specs['b-wingc'] = wing('WING COMPACT', 453, 574, 225, [12, 1], { t: 16, screenW: 218 });

  /* ---------------------------------------------------------------- Waves */

  // LV1 Classic: a tall 21.5" touch screen standing behind sixteen faders
  specs['w-lv1'] = {
    W: 560, D: 561, H: 402,
    skin: { body: '#141518', surface: '#17181c', plate: '#212329', cheek: '#2a2c32', text: '#e4e7ec', dim: '#8d93a0', accent: '#17a9ff' },
    rest: { d: 52, h: 40, col: '#101113' },
    cheek: { t: 14, lift: 6, trim: '#5b616b' },
    deck: [[52, 46], [300, 84], [390, 104]],
    rear: [[540, 70], [561, 0]],
    layouts: [
      faderDeck([16, 1], [['btn', 12, (ch, P) => ({ label: 'SEL', c: '#17a9ff', lit: P.r() < 0.08, h: 8 })], ['btn', 12, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.06, h: 8 })], ['btn', 12, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16, h: 8 })], ['fader', 0, { cap: '#c9ced6', cl: 22, cw: 11 }], ['num', 9, {}]], { pad: 8, gap: 12, plate: true, names: (b, from) => (b ? () => ({ name: 'LR', col: '#e44438', num: 1 }) : (i) => channel(from + i)) }),
      (P, sp) => {
        P.surface(sp.skin.surface);
        const { pitch, xs } = columns(P.w, [16, 1], 8, 12);
        for (let i = 0; i < 16; i++) {
          const cx = xs[0][0] + pitch * (i + 0.5);
          const ch = channel(i);
          P.lcd(cx - pitch * 0.44, 8, pitch * 0.88, 20, { bg: ch.col, name: ch.name });
          P.knob(cx, 56, pitch * 0.3, { ring: sp.skin.accent, h: 14 });
        }
        P.knob(xs[1][0] + pitch / 2, 48, 13, { ring: '#ffffff' });
        P.text(P.w - 8, P.l - 8, 'LV1 CLASSIC', 11, sp.skin.text, 'right', 800);
      },
    ],
    pods: [{ d: 392, h: 98, w: 520, ht: 312, tilt: 70, t: 30, screen: { style: 'waves', page: 'mix', n: 16 }, bezel: 18, col: '#0e0f12' }],
  };

  /* ----------------------------------------------------------------- Avid */

  const AVID = { body: '#141518', surface: '#17181c', plate: '#202228', cheek: '#101114', text: '#dfe1e7', dim: '#878d99', accent: '#9d6bff' };
  const s6Strip = (k, b, master) => [
    ['meter', 24, { w: 3.5 }],
    ['lcd', 20, { k: 0.46, num: false }],
    ['btn', 14, (ch, P) => ({ label: 'SEL', c: '#48b6ff', lit: P.r() < 0.07, h: 10 })],
    ['btn', 14, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16, h: 10 })],
    ['btn', 14, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.06, h: 10 })],
    ['fader', 0, { cap: master ? '#e8473c' : '#b9bec7' }],
  ];
  // modules of eight faders; screens: which modules carry a touch screen
  function s6l(model, W, H, modules, screens) {
    const counts = [...Array(modules).fill(8), 2];
    const master = counts.length - 1;
    const pods = [];
    const t = 24;
    const inner = W - 2 * t;
    const cols = columns(inner, counts, 10, 14);
    screens.forEach((m) => {
      const [x, w] = cols.xs[m];
      pods.push({ x: x + w / 2 - inner / 2, d: 565, h: 168, w: w + 4, ht: Math.min(236, H - 150), tilt: 58, t: 22, bezel: 13, screen: { style: 'avid', page: m % 2 ? 'eq' : 'channels', n: 8, seed: m * 8 }, col: '#0c0d10' });
    });
    return {
      W, D: 787, H, skin: AVID,
      rest: { d: 108, h: 58, col: '#0d0e10' },
      cheek: { t, lift: 12, trim: '#474b53' },
      deck: [[108, 68], [400, 126], [545, 162], screens.length ? [700, 182] : [760, H - 6]],
      layouts: [
        faderDeck(counts, s6Strip, { pad: 10, gap: 14, master: [master], names: (b, from) => (b === master ? (i) => ({ name: i ? 'Main R' : 'Main L', col: '#e44438', num: i + 1 }) : (i) => channel(from + i)), plate: true, strip: 'rgba(157,107,255,0.55)' }),
        (P, sp) => {
          // encoders with small displays over each module
          P.surface(sp.skin.surface);
          const { pitch, xs } = columns(P.w, counts, 10, 14);
          xs.forEach(([x], b) => {
            for (let i = 0; i < counts[b]; i++) {
              const cx = x + pitch * (i + 0.5);
              P.lcd(cx - pitch * 0.42, 10, pitch * 0.84, 18, { bg: '#1b2030', fg: '#9fd8ff', name: ['Gain', 'HPF', 'Thresh', 'Freq', 'Q', 'Pan', 'Send', 'Ratio'][i % 8] });
              P.knob(cx, 52, pitch * 0.25, { ring: RINGS[(b + 1) % 6] });
              if (P.l > 130) P.knob(cx, 92, pitch * 0.22, { ring: RINGS[(b + 3) % 6] });
              P.btn(cx, P.l - 16, pitch * 0.66, 10, { lit: P.r() < 0.08, c: '#48b6ff' });
            }
          });
        },
        (P, sp) => {
          P.surface(sp.skin.plate);
          const { pitch, xs } = columns(P.w, counts, 10, 14);
          if (!screens.length) {
            // no screens: meters, channel displays and a second row of encoders
            xs.forEach(([x, w], b) => {
              P.plate(x, 10, w, 76, '#101216', 6);
              for (let i = 0; i < counts[b]; i++) {
                const cx = x + pitch * (i + 0.5);
                P.meter(cx - 3, 18, 6, 60, { segs: 14 });
                P.lcd(cx - pitch * 0.42, 94, pitch * 0.84, 16, { bg: '#1b2030', fg: '#9fd8ff', name: String(i + 1) });
                if (P.l > 150) P.knob(cx, 132, pitch * 0.24, { ring: RINGS[(b + 4) % 6] });
              }
            });
          } else
            xs.forEach(([x, w], b) => {
              if (screens.includes(b) || b === master) return;
              keys(P, x + 6, 14, 4, 2, w / 4 - 12, 20, 10, 12, { lit: (i) => (i === 1 ? '#9d6bff' : null) });
              knobs(P, x + w / 8, 96, 4, 1, w / 4, 0, 11, { ring: '#ffffff' });
            });
          P.text(P.w - 10, P.l - 10, model, 15, sp.skin.text, 'right', 800);
        },
      ],
      pods,
    };
  }
  specs['av-s6l16c'] = s6l('S6L-16C', 674, 205, 2, []);
  specs['av-s6l24c'] = s6l('S6L-24C', 989, 388, 3, [1]);
  specs['av-s6l24d'] = s6l('S6L-24D', 986, 388, 3, [0, 1, 2]);
  specs['av-s6l32d'] = s6l('S6L-32D', 1302, 388, 4, [0, 1, 2, 3]);
  specs['av-s6l48d'] = s6l('S6L-48D', 1934, 388, 6, [0, 1, 2, 3, 4, 5]);

  // VENUE Profile and SC48: the screen stands on its own arm behind the surface
  const PROFILE = { body: '#232529', surface: '#292b31', plate: '#33363d', cheek: '#80858e', text: '#e6e8ec', dim: '#98a0ab', accent: '#f2a31c' };
  const venueStrip = (k, b, master) => [
    ['meter', 30, { w: 3.5 }],
    ['knob', 28, (ch) => ({ r: 7.4, ring: ch.col, h: 13 })],
    ['btn', 14, (ch, P) => ({ label: 'SEL', c: '#48b6ff', lit: P.r() < 0.07, h: 10 })],
    ['btn', 14, (ch, P) => ({ label: 'SOLO', c: '#ffd23a', lit: P.r() < 0.06, h: 10 })],
    ['btn', 14, (ch, P) => ({ label: 'MUTE', c: '#ff4a3d', lit: P.r() < 0.16, h: 10 })],
    ['name', 13, {}],
    ['fader', 0, { cap: master ? '#e8473c' : '#cbd0d8' }],
  ];
  function venue(model, W, D, H, counts, o = {}) {
    const names = (b, from) => (b >= counts.length - (o.outs || 1) ? (i) => dca(i + (b === counts.length - 1 && o.outs > 1 ? 8 : 0)) : (i) => channel(from + i));
    return {
      W, D, H, skin: PROFILE,
      rest: { d: 92, h: 60, col: '#17181b' },
      cheek: { t: 34, lift: 10, metal: 0.5 },
      deck: [[92, 70], [358, 116], [D * 0.68, 160], [D - 40, 196]],
      layouts: [
        faderDeck(counts, venueStrip, { pad: 12, gap: 18, plate: true, names, master: o.master }),
        (P, sp) => {
          P.surface(sp.skin.surface);
          const { pitch, xs } = columns(P.w, counts, 12, 18);
          xs.forEach(([x], b) => {
            for (let i = 0; i < counts[b]; i++) {
              const cx = x + pitch * (i + 0.5);
              P.knob(cx, 24, pitch * 0.26, { ring: b ? sp.skin.accent : '#48b6ff' });
              P.lcd(cx - pitch * 0.4, 46, pitch * 0.8, 15, { bg: '#20263a', fg: '#c9e2ff', name: b ? dca(i).name : channel(i + b * 8).name });
              P.btn(cx, 78, pitch * 0.6, 11, { lit: P.r() < 0.06, c: '#3ee466' });
            }
          });
        },
        (P, sp) => {
          P.surface(sp.skin.surface);
          const w = Math.min(P.w - 180, 700);
          groups(P, 12, 14, w, Math.min(150, P.l - 24), [['PREAMP', 1, 3], ['HPF/LPF', 1, 3], ['EQ', 4, 3, { ring: '#48b6ff' }], ['COMP', 2, 3, { ring: sp.skin.accent }], ['EXP/GATE', 1, 3, { ring: '#3ee466' }], ['AUX', 2, 3]], {});
          keys(P, w + 26, 20, 4, 3, (P.w - w - 54) / 4 - 8, 20, 8, 10, { lit: (i) => (i === 2 ? sp.skin.accent : null) });
          P.text(P.w - 12, P.l - 10, model, 17, sp.skin.text, 'right', 800);
        },
      ],
      pods: [{ d: D - 48, h: H - 300, w: 390, ht: 298, tilt: 80, t: 24, post: 170, bezel: 16, screen: { style: 'avid', page: 'channels', n: 12 } }],
    };
  }
  specs['av-profile'] = venue('PROFILE', 1150, 790, 540, [8, 8, 8, 8], { outs: 1, master: [3] });
  specs['av-sc48'] = venue('SC48', 990, 716, 540, [16, 8, 2], { outs: 2, master: [2] });
})();
