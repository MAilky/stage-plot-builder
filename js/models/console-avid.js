/*
 * Avid live surfaces (see consoles.js). The SC48 is traced from the top and
 * side views in Avid's data sheet; the S6L and Profile follow their published
 * sizes. Original artwork, no logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const T = window.THREE;
  const kit = S.consoleKit;
  const { specs, keys, knobs, groups, channel, dca, columns, faderDeck, RINGS } = kit;
  const { add, std } = S.util;
  const PI = Math.PI;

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
  // flush: modules whose touch screen lies flat in the surface (the S6L-24C)
  function s6l(model, W, H, modules, screens, flush = []) {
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
              if (flush.includes(b)) return P.screen(x + 12, 20, w - 24, Math.min(170, P.l - 44), { style: 'avid', page: 'channels', n: 8, seed: b * 8, bezel: 11, raise: 9 });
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
  specs['av-s6l24c'] = s6l('S6L-24C', 989, 205, 3, [], [1]);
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

  /* ----------------------------------------------------------------- SC48 */

  // positions are pixels of the top view in Avid's data sheet drawing
  const SC = { body: '#15161a', surface: '#181b24', plate: '#2a3042', cheek: '#101115', text: '#e8ebf1', dim: '#9aa1ae', accent: '#f2a21f' };
  const SILVER = '#aeb4bf', ORANGE = '#f2a21f', RED = '#e0353c', GREEN = '#44d96a';
  const lit = (P, p) => P.r() < p;

  function sc48Draw(P) {
    const rectKey = (x, y, col, on) => P.btn(x, y, 25, 17, { c: on ? col : col || '#8d929c', lit: !!on, dim: 0 });
    const ovalKey = (x, y, col, on) => P.btn(x, y, 31, 18, { c: col || '#8d929c', lit: !!on, dim: 0, round: true });
    const enc = (x, y, r, ring) => P.knob(x, y, r, { body: '#878d98', top: '#c6ccd6', ptr: '#15161a', collar: '#0c0d10', ring, h: r * 1.5 });
    const panel = (x, y, w, h, col = '#222737') => {
      P.rect(x, y, w, h, col, 9);
      P.frame(x, y, w, h, 'rgba(225,230,242,0.3)', 1.2, 9);
    };
    // the orange dot displays, one name per encoder
    const scrib = (x, y, w, h, name) => {
      P.rect(x, y, w, h, '#150603', 3);
      for (let i = 0; i < 8; i++) {
        const n = name(i);
        P.text(x + (w * (i + 0.5)) / 8, y + h / 2 + 1, n, Math.min(14, h * 0.55, (w * 0.215) / Math.max(4, n.length)), '#ff6d2a', 'center', 700);
      }
    };
    // the back plate with its two mounting sockets
    P.rect(106, 167, 1404, 80, '#121319');
    P.rect(106, 247, 1404, 3, 'rgba(200,205,218,0.35)');
    [668, 948].forEach((x) => {
      P.dot(x, 218, 13, '#8c929d');
      P.dot(x, 218, 8, '#050506');
    });
    P.text(132, 290, 'SC48', 40, '#ffffff', 'left', 800);
    // groups of keys and encoders
    panel(586, 310, 440, 160);
    panel(1032, 286, 362, 326, '#2a3146');
    panel(1396, 402, 92, 408);
    panel(146, 512, 66, 312);
    panel(222, 530, 340, 300);
    panel(590, 530, 340, 300);
    panel(1030, 622, 345, 208);
    // assignment keys above the centre
    [634, 702, 785, 826, 867, 909].forEach((x, i) => rectKey(x, 331, i ? RED : SILVER, i === 2 || i === 4));
    [743, 959, 995].forEach((x) => ovalKey(x, 331, SILVER));
    [785, 826, 867, 909].forEach((x, i) => rectKey(x, 364, RED, i === 1));
    [702, 743, 959, 995].forEach((x, i) => ovalKey(x, 364, SILVER, i === 2 && GREEN));
    [615, 651].forEach((x) => ovalKey(x, 389, SILVER));
    enc(632, 421, 13);
    [611, 653].forEach((x) => rectKey(x, 453, SILVER));
    [702, 743, 785, 826, 867].forEach((x, i) => {
      ovalKey(x, 421, SILVER, i === 0 && GREEN);
      ovalKey(x, 454, SILVER);
    });
    ovalKey(908, 437, SILVER);
    // main meters and talk keys
    [960, 983].forEach((x) => P.meter(x, 393, 15, 62, { segs: 14 }));
    ovalKey(978, 485, SILVER);
    [529, 561, 593].forEach((y, i) => P.btn(978, y, 40, 17, { c: i === 1 ? RED : '#0b0b0d', lit: i === 1, round: true, dim: 0 }));
    // the channel control: meter bridge, two rows of encoders and their names
    [1058, 1080, 1102, 1124, 1146, 1168, 1191, 1213].forEach((x) => P.meter(x, 311, 13, 62, { segs: 14 }));
    ovalKey(1284, 358, SILVER);
    [1057, 1140, 1223, 1306].forEach((x, i) => enc(x, 438, 22, ['#f5d93a', '#44d96a', '#44d96a', '#4aa8ff'][i]));
    [1099, 1181, 1263, 1345].forEach((x, i) => enc(x, 493, 22, ['#f5d93a', '#44d96a', '#44d96a', '#f5d93a'][i]));
    ovalKey(1054, 503, SILVER);
    scrib(1031, 532, 340, 31, (i) => ['Gain', 'HPF', 'Thresh', 'Ratio', 'Freq', 'Q', 'Gain', 'Pan'][i]);
    [1058, 1097, 1140, 1178, 1219, 1260, 1302, 1343].forEach((x, i) => (i === 2 ? ovalKey : rectKey)(x, 590, i ? SILVER : RED, i === 0));
    // the input meters on the far right and the bank keys under them
    [1406, 1428, 1450].forEach((x) => P.meter(x, 311, 13, 62, { segs: 14 }));
    enc(1438, 421, 13);
    [1418, 1458].forEach((x) => ovalKey(x, 456, SILVER));
    ovalKey(1438, 509, SILVER);
    [536, 561, 586].forEach((y, i) => [1418, 1458].forEach((x, j) => ovalKey(x, y, SILVER, i === 0 && j === 0 && ORANGE)));
    [1418, 1458].forEach((x) => ovalKey(x, 633, SILVER));
    ovalKey(1438, 658, SILVER);
    rectKey(1418, 694, SILVER);
    ovalKey(1458, 694, SILVER);
    [736, 768, 800].forEach((y, i) => rectKey(1438, y, [SILVER, ORANGE, RED][i], i === 2 && lit(P, 0.5)));
    // left: function keys
    ovalKey(175, 530, SILVER);
    [157, 193].forEach((x) => ovalKey(x, 557, SILVER));
    [613, 640, 667, 693].forEach((y, i) => [157, 193].forEach((x, j) => ovalKey(x, y, SILVER, i === 1 && j === 0 && GREEN)));
    rectKey(175, 735, SILVER);
    ovalKey(175, 803, SILVER);
    // two blocks of eight input strips
    [[245, 286, 327, 369, 410, 451, 492, 534], [613, 654, 695, 737, 778, 819, 860, 902]].forEach((xs, b) => {
      xs.forEach((x) => {
        P.rect(x - 12, 534, 24, 14, '#d9dce2', 2);
        P.meter(x - 6, 554, 13, 40, { segs: 8 });
      });
      xs.forEach((x, i) => enc(x, 649, 21, ['#44d96a', '#f5d93a'][b]));
      scrib(b ? 587 : 219, 678, 339, 30, (i) => channel(i + b * 8).name);
      xs.forEach((x) => {
        rectKey(x, 736, SILVER, lit(P, 0.1) && GREEN);
        rectKey(x, 769, ORANGE, lit(P, 0.16));
        rectKey(x, 803, RED, lit(P, 0.2));
      });
    });
    // the flex channel
    enc(978, 650, 22, '#4aa8ff');
    ovalKey(978, 693, SILVER);
    [736, 769, 803].forEach((y, i) => rectKey(978, y, [SILVER, ORANGE, RED][i], i === 1 && ORANGE));
    // the output block
    [1057, 1098, 1139, 1180, 1221, 1262, 1304, 1345].forEach((x) => enc(x, 649, 21, '#44d96a'));
    scrib(1031, 678, 340, 30, (i) => 'Aux ' + (i + 1));
    [1057, 1098, 1139, 1180, 1221, 1262, 1304, 1345].forEach((x) => {
      rectKey(x, 736, SILVER);
      rectKey(x, 769, ORANGE, lit(P, 0.14));
      rectKey(x, 803, RED, lit(P, 0.2));
    });
    // the fader tray: brushed aluminium with blue patches under the outputs
    P.rect(106, 849, 1404, 3, 'rgba(230,234,244,0.45)');
    const g = P.c.createLinearGradient(0, 852, 0, 1139);
    g.addColorStop(0, '#9ea3ac');
    g.addColorStop(1, '#82868f');
    P.c.fillStyle = g;
    P.c.fillRect(106, 852, 1404, 287);
    for (let y = 855; y < 1138; y += 4.6) P.rect(106, y, 1404, 1, 'rgba(255,255,255,0.09)');
    P.rect(1032, 900, 340, 200, '#4f6488', 8);
    P.rect(1413, 900, 48, 200, '#4f6488', 8);
    [149, 191].forEach((x, q) => [917, 949, 981, 1012].forEach((y, i) => ovalKey(x, y + q * 16, q ? '#c9ccd2' : '#2a2c32', q && i === 0 && ORANGE)));
    [923, 1042, 1074].forEach((y) => ovalKey(571, y, '#2a2c32'));
    [922, 950, 1010, 1040, 1070].forEach((y, i) => ovalKey(1392, y, '#2a2c32', i === 0 && ORANGE));
    const fader = (x, pos) => {
      P.fader(x, 902, 188, { cap: '#eceef2', line: '#2a2d33', cw: 27, cl: 46, tick: 'rgba(20,22,28,0.6)', pos });
      P.dot(x, 1097, 5, '#1a1c22');
    };
    [233, 276, 320, 363, 405, 448, 492, 535, 611, 654, 697, 740, 783, 825, 869, 912].forEach((x) => fader(x));
    [1052, 1094, 1137, 1180, 1222, 1264, 1308, 1350].forEach((x) => fader(x, 0.55 + P.r() * 0.2));
    fader(973, 0.7);
    fader(1437, 0.72);
    // the black padded front edge
    P.rect(106, 1139, 1404, 76, '#101114');
    P.rect(106, 1139, 1404, 3, 'rgba(255,255,255,0.16)');
  }

  // perforated front face with the headphone and USB panel, rubber bumpers behind
  function sc48Extra(shell, { Z }) {
    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 40;
    const c = cv.getContext('2d');
    c.fillStyle = '#15161a';
    c.fillRect(0, 0, 1024, 40);
    c.fillStyle = '#050506';
    for (let y = 5, row = 0; y < 38; y += 7, row++) for (let x = 8 + (row % 2) * 4; x < 700; x += 9) c.fillRect(x, y, 4, 4);
    c.fillStyle = '#0a0b0d';
    c.fillRect(730, 3, 280, 34);
    c.strokeStyle = '#8d929c';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(770, 20, 9, 0, 2 * PI);
    c.stroke();
    c.fillStyle = '#b9bec8';
    [820, 850, 880].forEach((x) => c.fillRect(x, 13, 20, 8));
    c.fillRect(920, 12, 70, 12);
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.userData = { shared: false };
    const face = add(shell, new T.PlaneGeometry(900, 35), new T.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.3 }), 0, 30, Z(52) + 1);
    face.rotation.y = 0;
    const rubber = std('#0b0b0c', 0.9, 0.05, { key: 'sc48Rubber' });
    [-420, 420].forEach((x) => [30, 170].forEach((y) => add(shell, new T.BoxGeometry(26, 26, 14), rubber, x, y, Z(702) - 7)));
  }

  const scx = 990 / 1468, scy = 716 / 1046;
  specs['av-sc48'] = {
    W: 990, D: 716, H: 195, skin: SC,
    front: [[52, 12], [52, 48], [31, 50], [10, 62], [2, 80], [1, 95], [9, 104]],
    deck: [[12, 105], [252, 106], [652, 186]],
    rear: [[698, 188], [702, 132], [702, 12]],
    rearD: 702, rearH: 125,
    cheek: { t: 23, col: '#121317', metal: 0.15, rough: 0.55, outline: [[31, 50], [283, 50], [648, 132], [702, 132], [702, 195], [650, 195], [270, 112], [9, 112], [2, 106], [0, 94], [8, 62]] },
    plan: (P) => P.plan(-72 * scx, -167 * scy, scx, scy, sc48Draw),
    extra: sc48Extra,
  };
})();
