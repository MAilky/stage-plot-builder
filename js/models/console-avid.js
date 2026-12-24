/*
 * Avid live surfaces (see consoles.js). The S6L family is traced from Avid's
 * mechanical drawings, and the Profile and SC48 from the views in their data
 * sheets. Original artwork, no logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const T = window.THREE;
  const kit = S.consoleKit;
  const { specs, channel, dca } = kit;
  const { add, std, profileX } = S.util;
  const PI = Math.PI;

  /* ----------------------------------------------------------------- Avid */

  /* ------------------------------------------------------------------ S6L */

  // Traced from the front and side views in Avid's S6L mechanical drawings
  // (mm) and checked against Avid's product picture. Modules are 315 wide with
  // eight faders each. Drawn here, with no logos.
  const S6L = { body: '#2b2d31', surface: '#33363c', plate: '#2b2d31', cheek: '#24262a', text: '#e6e8ec', dim: '#9aa0a8', accent: '#9d6bff' };
  const PITCH = 35.4, MOD = 315;
  const strips = (f) => {
    for (let i = 0; i < 8; i++) f(33.2 + i * PITCH, i);
  };
  const OLED = { bg: '#070505', fg: '#ffb12e' };
  const CAP = { cap: '#d2d5db', line: '#1d1f23' };
  const NAMES_ENC = ['Gain', 'HPF', 'LPF', 'Thresh', 'Ratio', 'Freq', 'Q', 'Boost', 'Pan', 'Send', 'Aux 1', 'Aux 2'];
  const ENC_RING = ['#3ee466', '#3ee466', '#3ee466', '#3ee466', '#3cc8ff', '#5b6dff', '#9a66ff', '#ffc52e'];
  const SIDE_KNOBS = [38, 73.3, 108.6, 143.9, 179.2, 214.5, 249.8, 285.1];
  const seams = (P) => [0, MOD - 0.9].forEach((x) => P.rect(x, 0, 0.9, P.l, '#111215'));

  // the flat fader section: v = 0 at the back, the padded armrest at the front
  function s6lFaders(P, m) {
    P.surface('#3a4047');
    strips((cx, i) => {
      const ch = channel(m * 8 + i);
      if (i) P.rect(cx - PITCH / 2 - 0.4, 6, 0.8, 244, 'rgba(0,0,0,0.32)');
      P.btn(cx - 7.4, 17, 11, 6.4, { c: '#646a73', dim: 0 });
      P.btn(cx + 7.4, 17, 11, 6.4, { c: '#646a73', dim: 0 });
      P.lcd(cx - 15, 27, 30, 16, { ...OLED, name: ch.name });
      P.btn(cx + 4, 55, 17, 8, { c: '#e2cd78', lit: P.r() < 0.3, dim: 0.3 });
      P.btn(cx + 4, 68, 17, 8, { c: '#4a82ee', lit: P.r() < 0.55, dim: 0.3 });
      P.btn(cx - 11, 62, 6.6, 6.6, { round: true, c: '#141519' });
      P.btn(cx - 11, 75, 6.6, 6.6, { round: true, c: '#141519' });
      P.meter(cx - 10.6, 103, 2.8, 104, { segs: 24 });
      P.fader(cx + 4, 90, 130, { ...CAP, cl: 26, cw: 12.5, ch: 15 });
      P.btn(cx + 3, 237, 14, 14, { c: ch.col, lit: true });
    });
    [8, MOD - 8].forEach((x) => [8, 248].forEach((y) => P.screw(x, y, 3)));
    // the armrest
    P.rect(0, 256, MOD, P.l - 256, '#42454b');
    P.rect(0, 256, MOD, 1.6, 'rgba(0,0,0,0.6)');
    P.rect(0, 257.6, MOD, 1.2, 'rgba(255,255,255,0.14)');
    seams(P);
  }

  // the sloping encoder section of a channel module: v = 0 at the back
  function s6lKnobs(P, m) {
    P.surface('#33363c');
    P.plate(9, 18, 297, 152, '#4b5058', 6);
    strips((cx, i) => {
      const ring = ENC_RING[(i + m * 3) % 8];
      for (let k = 0; k < 4; k++) {
        const v = 42 + k * 33.5;
        P.rect(cx - 16.6, v - 15, 33.6, 31, 'rgba(20,22,26,0.45)', 3);
        P.lcd(cx - 15, v - 13, 19, 9.6, { ...OLED, name: NAMES_ENC[(i + k * 3 + m) % 12] });
        P.btn(cx - 10, v + 2.6, 8.4, 5.4, { c: '#1a1c20' });
        P.btn(cx - 10, v + 10.4, 8.4, 5.4, { c: '#1a1c20', lit: P.r() < 0.12 });
        P.knob(cx + 7.6, v + 3, 6.3, { ring, h: 15, body: '#1b1c20', top: '#3a3e45' });
      }
      P.btn(cx, 176.5, 27, 7, { c: '#262930', label: channel(m * 8 + i).name });
      P.knob(cx + 6, 191, 4.4, { h: 9, body: '#1b1c20' });
    });
    seams(P);
  }

  // the master module's sloping section
  function s6lMaster(P, model) {
    P.surface('#33363c');
    for (let k = 0; k < 8; k++)
      [24, 41].forEach((x, j) => {
        const c = k === 6 && !j ? '#eef0f4' : k === 7 ? (j ? '#3ee466' : '#58a6ff') : k === 0 && j ? '#8f9bff' : null;
        P.btn(x, 31 + k * 19.5, 13.5, 11.5, { c: c || '#24272d', lit: !!c });
      });
    // three assignable encoders with their displays
    [[58, 14, 70, 48], [139, 14, 64, 48], [207, 6, 30, 56]].forEach(([x, y, w, h]) => P.plate(x, y, w, h, '#585d65', 4));
    [[64, 104], [145, 180]].forEach(([x, kx]) => {
      P.lcd(x, 20, 27, 12, { ...OLED, name: x < 100 ? 'Gain' : 'Pan' });
      P.btn(x + 6, 44, 11, 7, { c: '#3ee466', dim: 0.35 });
      P.btn(x + 22, 44, 11, 7, { c: '#ff5146', lit: x < 100 });
      P.knob(kx + 2, 40, 9, { h: 20, body: '#1b1c20', top: '#3a3e45', ring: '#dfe2e8' });
    });
    P.btn(214, 46, 10, 8, { c: '#3ee466', lit: true });
    P.btn(229, 46, 10, 8, { c: '#24272d' });
    P.knob(222, 24, 8, { h: 24, body: '#1b1c20', top: '#3a3e45' });
    // two small touch screens with soft keys either side
    [[75, 66, 129], [160, 151, 214]].forEach(([x, left, right], s) => {
      P.plate(x - 17, 69, 79, 82, '#585d65', 4);
      P.rect(x - 1.6, 75.4, 48.2, 68.2, '#050607', 2);
      P.rect(x, 77, 45, 65, '#0b1016');
      for (let j = 0; j < 7; j++) {
        P.rect(x + 2.5, 80 + j * 8.7, 19, 6, s ? '#1b2633' : j % 3 ? '#174a2c' : '#2f8a54', 1);
        P.rect(x + 23.5, 80 + j * 8.7, 19, 6, s ? (j < 4 ? '#1b2633' : '#10161e') : j % 2 ? '#174a2c' : '#2f8a54', 1);
        P.text(x + 12, 83 + j * 8.7, s ? ['Snapshot', 'Intro', 'Verse 1', 'Chorus', 'Bridge', 'Solo', 'Outro'][j] : channel(j).name, 3.6, '#dfe8f2');
      }
      for (let j = 0; j < 5; j++)
        [left, right].forEach((bx, q) => P.btn(bx, 85 + j * 12.6, 9.6, 7.4, { c: j === (q ? 1 : 3) && !s ? '#ffb12e' : '#1d2026', lit: j === (q ? 1 : 3) && !s }));
    });
    [66, 87, 108, 129, 150, 171].forEach((x) => P.btn(x, 161, 17, 9.5, { c: '#8a919c', dim: 0.25 }));
    P.btn(199, 161, 22, 9.5, { c: '#3ee466', lit: true });
    // the two assignable master faders
    [251, 286].forEach((x, i) => {
      P.plate(x - 15, 14, 30, 154, '#474b52', 4);
      P.lcd(x - 13, 19, 26, 10, { ...OLED, name: i ? 'Main R' : 'Main L' });
      P.btn(x, 37, 14, 8, { c: '#ff5146', lit: true });
      P.btn(x, 49, 14, 8, { c: '#e2cd78', dim: 0.35 });
      P.meter(x - 10, 62, 2.6, 96, { segs: 24 });
      P.fader(x + 3, 59, 104, { ...CAP, cl: 23, cw: 11, ch: 13 });
    });
    P.text(268, 177, model, 9.5, '#cfd3da', 'center', 800);
    SIDE_KNOBS.forEach((x) => P.knob(x, 191, 4.4, { h: 9, body: '#1b1c20' }));
    seams(P);
  }

  // the 24C's middle module: only the row of encoders under its raised screen
  function s6lMid(P) {
    P.surface('#33363c');
    SIDE_KNOBS.forEach((x) => P.knob(x, 191, 4.4, { h: 9, body: '#1b1c20' }));
    seams(P);
  }

  // one touch screen module of the upright section
  function s6lScreen(P, m, page) {
    P.surface('#2a2c31');
    P.screen(27, 16, 261, 160, { style: 'avid', page, n: 8, seed: m * 8 + 1, bezel: 11, raise: 4, frame: '#111215' });
    [9, MOD - 9].forEach((x) => [52, 128].forEach((y) => P.screw(x, y, 3.6)));
    [70, 160, 245].forEach((x) => P.screw(x, P.l - 7, 3.2));
    seams(P);
  }

  // the perforated side of the power supply box, front of the desk on the left
  function s6lVents(flip) {
    const cv = document.createElement('canvas');
    cv.width = 400;
    cv.height = 420;
    const c = cv.getContext('2d');
    c.scale(cv.width / 190, cv.height / 200);
    if (flip) {
      c.translate(190, 0);
      c.scale(-1, 1);
    }
    c.fillStyle = '#222428';
    c.fillRect(0, 0, 190, 200);
    c.strokeStyle = '#030304';
    c.lineCap = 'round';
    c.lineWidth = 4.6;
    [[10, 50], [118, 186]].forEach(([y0, y1]) => {
      for (let x = 12; x < 170; x += 9.4) {
        c.beginPath();
        c.moveTo(x + 9, y0);
        c.lineTo(x + (y0 > 100 ? 20 : -1), y1);
        c.stroke();
      }
    });
    // the blank name plate between the two banks of slots
    c.fillStyle = '#2c2f34';
    c.strokeStyle = 'rgba(255,255,255,0.16)';
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(8, 66, 174, 36, 7);
    c.fill();
    c.stroke();
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.userData = { shared: true };
    const m = new T.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.35 });
    m.userData.shared = true;
    S.shared.add(m);
    return m;
  }
  let ventMats = null;

  // headphone sockets and USB ports on the front of the chassis
  function s6lJacks(shell, Z, x, y, kind) {
    const metal = std('#aeb3bc', 0.3, 0.85, { key: 's6lJack' }), hole = std('#050506', 0.5, 0.3, { key: 's6lHole' });
    const z = Z(63);
    if (kind === 'usb') {
      [-18, 18].forEach((dx) => add(shell, new T.BoxGeometry(17, 7, 2), metal, x + dx, y, z + 0.6));
      return;
    }
    add(shell, new T.BoxGeometry(70, 22, 2), std('#1d1f23', 0.45, 0.4, { key: 's6lPanel' }), x, y, z + 0.4);
    [-18, 6].forEach((dx, i) => {
      const ring = add(shell, new T.CylinderGeometry(i ? 5 : 7, i ? 5 : 7, 5, 20), metal, x + dx, y, z + 2);
      ring.rotation.x = PI / 2;
      const core = add(shell, new T.CylinderGeometry(3, 3, 5.6, 16), hole, x + dx, y, z + 2);
      core.rotation.x = PI / 2;
    });
  }

  // modules: 'ch' eight channels, 'master', 'mid' (the 24C's screen module)
  function s6l(model, W, H, mods) {
    const tall = H > 300;
    const inner = mods.length * MOD, t = (W - inner) / 2;
    const top = tall ? [[560, 366], [579.5, 388], [633, 387], [620, 346], [592, 255], [591, 226]] : [[603, 226]];
    const deck = tall ? [[9, 92], [318.7, 92], [509, 161.4], [578, 354]] : [[9, 92], [318.7, 92], [509, 161.4], [548, 150], [576, 225.5]];
    const rear = [...top, [786.5, 212], [781, 26], [750, 26]];
    const front = [[63, 26], [63, 52], [15.5, 57], [2.3, 76], [0.2, 85], [3, 90]];
    // the end cheeks stand a little proud of the modules (and of the screens,
    // which lean back, so theirs come forward as well as up)
    const outline = [...front, ...deck.map(([d, h], i) => (tall && i > 1 ? [d - 9, h + 4] : [d, h + 4])), ...rear];
    const pages = ['eq', 'channels', 'eq', 'channels', 'eq', 'channels'];
    return {
      W, D: 787, H, skin: S6L,
      front, deck, rear,
      cheek: { t, outline, col: S6L.cheek, rough: 0.42, metal: 0.45 },
      rearD: 786.5,
      rearH: 200,
      extra(shell, { Z, lod }) {
        const side = (pts) => pts.map(([d, h]) => [Z(d), h]);
        const bar = (pts, width, mat, x = 0) => {
          const b = profileX(shell, side(pts), width, mat, 0);
          b.position.x = x;
        };
        // the chassis the surface stands on is narrower than the cheeks
        bar([[63, 0], [750, 0], [750, 26.5], [63, 26.5]], W - 102, std('#141518', 0.55, 0.35, { key: 's6lBase' }));
        // the padded armrest, the full width of the desk
        bar([[62, 92.3], [8, 92.3], [1.5, 91], [-1.4, 85.4], [0.8, 75.4], [14.6, 55.6], [62, 50.6]], W - 1, std('#45484e', 0.38, 0.4, { key: 's6lRest' }));
        if (tall) bar([[558.6, 366.4], [579.3, 389.2], [634, 388], [631, 380], [582, 380], [566, 364]], W - 0.6, std('#2a2c31', 0.55, 0.25, { key: 's6lHood' }));

        mods.forEach((kind, m) => {
          const x = -inner / 2 + MOD * m + MOD / 2;
          const lay = (seg, z1, y1, z2, y2, key, draw) =>
            kit.deck(shell, { x, width: MOD, z1: Z(z1), y1, z2: Z(z2), y2, wmm: MOD, lmm: Math.hypot(z2 - z1, y2 - y1), key: 'av-s6l-' + key, lod, layout: draw });
          lay(0, 9, 92, 318.7, 92, 'faders' + m, (P) => s6lFaders(P, m));
          if (kind === 'master') lay(1, 318.7, 92, 509, 161.4, 'master-' + model, (P) => s6lMaster(P, model));
          else if (kind === 'mid') lay(1, 318.7, 92, 509, 161.4, 'mid', s6lMid);
          else lay(1, 318.7, 92, 509, 161.4, 'knobs' + m, (P) => s6lKnobs(P, m));
          if (tall) {
            const page = kind === 'master' ? 'meters' : pages[m];
            lay(2, 509, 161.4, 578, 354, 'screen-' + page + m, (P) => s6lScreen(P, m, page));
          }
          if (kind === 'mid') {
            // the screen stands up over this module's encoders
            bar([[360, 100], [360, 108.4], [510, 209.4], [532, 209.4], [552, 150], [500, 140]], 286, std('#24262a', 0.4, 0.45, { key: 's6lMid' }), x);
            lay(1, 360, 109.6, 510, 210.6, 'midscreen', (P) => {
              P.surface('#24262a');
              P.screen((P.w - 261) / 2, (P.l - 160) / 2, 261, 160, { style: 'avid', page: 'channels', n: 8, seed: 9, bezel: 10, raise: 4, frame: '#111215' });
            });
          }
        });
        if (!tall) {
          // the model name on the sloping face at the back
          kit.deck(shell, {
            width: inner, z1: Z(548), y1: 150, z2: Z(576), y2: 225.5, wmm: inner, lmm: Math.hypot(28, 75.5), key: 'av-s6l-plate-' + model, lod,
            layout: (P) => {
              P.surface('#2a2c31');
              P.text(P.w - 40, P.l * 0.56, model, 19, '#d8dbe1', 'right', 800);
              [24, P.w - 24].forEach((sx) => P.screw(sx, 12, 4));
            },
          });
        }

        // end plates, the vented power supply box and their screws
        const plate = std('#3a3e45', 0.42, 0.4, { key: 's6lPlate' }), box = std('#2a2d32', 0.55, 0.3, { key: 's6lBox' });
        const screwMat = std('#9a9ea6', 0.3, 0.85, { key: 's6lScrew' });
        if (!ventMats) ventMats = [s6lVents(false), s6lVents(true)];
        const zBox = (592 + 782) / 2;
        [-1, 1].forEach((sx) => {
          const x = sx * (W / 2 + 0.7);
          bar([[1, 88], [8, 93], [290, 93], [316, 67], [333, 26], [310, 26], [292, 60], [66, 59], [16, 63], [1.4, 78]], 2.4, plate, x);
          bar([[320.6, 92], [508.7, 162.4], [542.5, 133], [536, 124], [366, 68], [333, 57], [321, 70]], 2.4, plate, x);
          if (tall) bar([[511.5, 165], [579.6, 387], [632, 386], [632, 379], [551.5, 132], [541, 132], [511.5, 158]], 2.4, plate, x);
          bar([[tall ? 593 : 576, 225.5], [786.5, 212], [781, 22], [592, 22], [555, 111], [561, 132]], 3, box, sx * (W / 2 + 1));
          const vent = add(shell, new T.PlaneGeometry(182, 190), ventMats[sx > 0 ? 0 : 1], sx * (W / 2 + 2.7), 119, Z(zBox));
          vent.rotation.y = (sx * PI) / 2;
          const screws = [[23, 76], [55.5, 76], [279, 76], [312, 45], [360, 82], [488, 129], [602, 101.5], [770, 101.5], [625, 37], [692, 37], [762, 37], [626, 200], [762, 196]];
          if (tall) screws.push([517, 170], [592, 372]);
          screws.forEach(([d, h]) => {
            const s = add(shell, new T.CylinderGeometry(4.6, 4.6, 1.6, 14), screwMat, sx * (W / 2 + (d > 590 ? 3.4 : 2.2)), h, Z(d));
            s.rotation.z = PI / 2;
          });
        });

        // headphone sockets at the front, USB beside the right hand one
        const jx = W / 2 - 96;
        if (mods.length > 2) s6lJacks(shell, Z, -jx, 15, 'jack');
        s6lJacks(shell, Z, jx, 15, 'jack');
        s6lJacks(shell, Z, jx - 108, 14, 'usb');
      },
    };
  }
  specs['av-s6l16c'] = s6l('S6L-16C', 674, 226, ['ch', 'master']);
  specs['av-s6l24c'] = s6l('S6L-24C', 989, 231, ['ch', 'mid', 'master']);
  specs['av-s6l24d'] = s6l('S6L-24D', 986, 388, ['ch', 'master', 'ch']);
  specs['av-s6l32d'] = s6l('S6L-32D', 1302, 388, ['ch', 'ch', 'master', 'ch']);
  specs['av-s6l48d'] = s6l('S6L-48D', 1934, 388, ['ch', 'ch', 'ch', 'master', 'ch', 'ch']);

  /* ------------------------------------------------------------- Profile */

  // Traced from the top, side and back views in Avid's VENUE Profile data
  // sheet. Positions below are pixels of its top view, 1.494 to the mm.
  const PF = { body: '#2c2f36', surface: '#363b44', plate: '#4b525d', cheek: '#3b3f48', text: '#eef0f4', dim: '#b8bec8', accent: '#f2a31c' };
  const PX = 1.494;

  function profileDraw(P) {
    const AMBER = '#f2a827', RED = '#c22e37', SIL = '#c6cad1', DARK = '#1b1d23', GREEN = '#58d86a';
    const some = (p) => P.r() < p;
    const oval = (x, y, col = SIL, on) => P.btn(x, y, 25, 16, { c: col, lit: !!on, round: true, dim: 0.06 });
    const key = (x, y, col = SIL, on) => P.btn(x, y, 25, 15, { c: col, lit: !!on, dim: 0.14 });
    const enc = (x, y, ring = '#c6ea3c', r = 13.5) => P.knob(x, y, r, { body: '#c3c7cf', top: '#31509d', ptr: '#ffffff', collar: '#0b0c0f', ring, h: r * 1.6 });
    const box = (x, y, w, h, col = '#58606c') => {
      P.rect(x, y, w, h, col, 7);
      P.frame(x, y, w, h, 'rgba(232,236,244,0.42)', 1.4, 7);
    };
    const metal = (y, h, top, foot) => {
      const g = P.c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, top);
      g.addColorStop(1, foot);
      P.c.fillStyle = g;
      P.c.fillRect(46, y, 1671, h);
      for (let yy = y + 2; yy < y + h - 1; yy += 5) P.rect(46, yy, 1671, 1, 'rgba(255,255,255,0.07)');
    };
    const head = (x, y, s) => P.text(x, y, s, 11, '#eef0f4', 'center', 700);
    // the silver bar along the back, the control surface and its two halves
    metal(29, 99, '#b4b8bf', '#969ba3');
    P.rect(46, 128, 1671, 22, '#2a2d34');
    P.rect(46, 150, 1671, 623, '#363b44');
    P.rect(893, 150, 4, 623, '#1c1f24');
    P.text(1696, 80, 'PROFILE', 30, '#2b2f37', 'right', 800);
    // the ridge, the fader tray and the armrest
    metal(773, 24, '#c2c6cc', '#777c85');
    metal(797, 318, '#a3a8b0', '#90959e');
    metal(1115, 95, '#c0c4ca', '#a2a7af');
    P.rect(46, 1114, 1671, 3, 'rgba(30,32,38,0.5)');

    // left half, top: status, direct out, input, dynamics, assignments
    box(64, 160, 94, 62, '#2b2f37');
    P.rect(90, 176, 42, 15, '#08090b', 2);
    P.dot(94, 208, 5, AMBER);
    P.dot(128, 208, 5, '#28492c');
    box(68, 254, 74, 80);
    enc(105, 293);
    box(156, 184, 74, 178);
    oval(175, 205, RED, 1);
    oval(211, 205, DARK);
    oval(193, 231);
    P.dot(186, 231, 3, GREEN);
    enc(193, 293);
    oval(193, 346);
    box(240, 188, 74, 174);
    [258, 294].forEach((x, j) => [205, 231, 259, 286, 312].forEach((y, i) => oval(x, y, i < 3 ? DARK : SIL, i === 0 && !j)));
    oval(276, 346);
    box(326, 194, 282, 166);
    [355, 428, 501, 574].forEach((x, i) => {
      enc(x, 225, i < 2 ? '#c6ea3c' : '#f2a827');
      enc(x, 293, i < 2 ? '#c6ea3c' : '#f2a827');
    });
    [355, 428, 501].forEach((x) => oval(x, 346));
    box(628, 250, 114, 112);
    oval(684, 205);
    [649, 719].forEach((x) => [265, 292, 319, 345].forEach((y, i) => oval(x, y, SIL, i === 0 && x > 700)));
    P.meter(765, 203, 13, 64, { segs: 12 });
    P.meter(788, 203, 13, 64, { segs: 12 });
    P.rect(828, 213, 38, 15, '#120603', 2);
    P.text(847, 221, '-12', 12, '#ff6a2a', 'center', 700);
    box(750, 276, 118, 84);
    [292, 319, 345].forEach((y, i) => {
      oval(765, y);
      P.rect(789, y - 7, 40, 14, '#120603', 2);
      P.text(809, y, ['Comp', 'Gate', 'Pan'][i], 11, '#ff6a2a', 'center', 700);
      oval(853, y, i === 1 ? DARK : SIL, i === 1);
    });

    // right half, top: meters, monitoring, keys, the trackball well
    box(930, 170, 190, 90, '#2b2f37');
    [944, 967, 990, 1013, 1036, 1059, 1082, 1104].forEach((x) => P.meter(x - 6, 182, 12, 64, { segs: 14 }));
    oval(1207, 211);
    box(1272, 170, 76, 90, '#2b2f37');
    [1286, 1309, 1332].forEach((x) => P.meter(x - 6, 182, 12, 64, { segs: 14 }));
    [1417, 1467].forEach((x) => enc(x, 207, '#f2a827', 9));
    P.dot(1631, 221, 20, '#0d0e11');
    P.dot(1631, 221, 14, '#3b414b');
    key(1513, 204, RED, 1);
    oval(1557, 204);
    [1513, 1557].forEach((x) => oval(x, 238));
    [265, 292, 319, 346].forEach((y, i) => [1513, 1557].forEach((x) => key(x, y, i === 3 ? AMBER : SIL, i === 3 && some(0.4))));
    enc(1442, 276, '#c6ea3c', 15);
    [265, 292, 319].forEach((y) => oval(1607, y));
    key(1607, 346);
    key(1657, 346, RED);
    enc(1657, 292, '#c6ea3c', 15);
    [1417, 1467].forEach((x) => [319, 345].forEach((y) => oval(x, y)));
    [1255, 1363].forEach((x) => {
      oval(x, 289);
      key(x, 321, x < 1300 ? SIL : AMBER);
    });
    P.rect(1288, 282, 42, 14, '#120603', 2);
    P.text(1309, 289, 'Main', 11, '#ff6a2a', 'center', 700);
    enc(1310, 325, '#f2a827', 9);

    // the assignable channel section: EQ, then dynamics
    box(928, 272, 270, 90);
    [[958, 302], [1001, 331], [1043, 302], [1085, 331], [1128, 302], [1171, 331]].forEach(([x, y], i) => enc(x, y, ['#f2a827', '#c6ea3c', '#4fc3ff'][i >> 1]));
    key(1309, 376);
    box(920, 386, 336, 134);
    [984, 1065, 1146, 1226].forEach((x) => [415, 491].forEach((y) => enc(x, y)));
    [951, 1032, 1113, 1193].forEach((x) => enc(x, 452, '#f2a827'));
    oval(1309, 432);
    [460, 486, 514, 555].forEach((y, i) => [1290, 1327].forEach((x, j) => oval(x, y, SIL, i === 0 && !j)));
    oval(1309, 585);
    [620, 662, 696, 730].forEach((y, i) => key(1309, y, i === 3 ? RED : i === 2 ? AMBER : SIL));

    // left edge: what the channel encoders do, and the display key
    box(68, 408, 74, 234);
    [427, 454, 481].forEach((y, i) => [88, 124].forEach((x, j) => oval(x, y, DARK, i === 0 && !j)));
    [538, 565, 592, 619].forEach((y) => [88, 124].forEach((x) => oval(x, y)));
    key(106, 662);
    box(68, 690, 74, 66);
    oval(106, 730);

    head(111, 168, 'Status');
    head(105, 263, 'Direct');
    head(193, 191, 'Input');
    head(1176, 286, 'EQ');
    head(1105, 397, 'DYN');
    head(105, 415, 'Encoder');
    head(105, 700, 'Display');

    // four banks of eight strips: 24 inputs, then 8 outputs
    const banks = [176, 548, 948, 1380].map((x0, b) => [0, 41.7, 83.3, 125, 166.7, 208.3, 250, 291.7].map((dx) => x0 + dx));
    banks.forEach((xs, b) => {
      const who = (i) => (b === 3 ? dca(i) : channel(b * 8 + i));
      xs.forEach((x, i) => {
        if (b !== 2) {
          P.rect(x - 13, 396, 26, 48, '#15171c', 3);
          P.frame(x - 13, 396, 26, 48, 'rgba(232,236,244,0.3)', 1, 3);
          for (let k = 0; k < 4; k++)
            [-6, 6].forEach((dx) => P.dot(x + dx, 404 + k * 10.5, 2.6, k === 0 && dx < 0 ? '#ff453a' : some(0.12) ? GREEN : '#3a2b2b'));
          P.rect(x - 12, 458, 24, 16, '#111318', 2);
          [-7, 0, 7].forEach((dx) => P.rect(x + dx - 2, 462, 4, 8, some(0.2) ? GREEN : '#22331f'));
          P.rect(x - 14, 476, 28, 45, '#15171c', 2);
          P.meter(x - 5, 479, 10, 39, { segs: 9 });
        }
        enc(x, 573, b === 3 ? '#f2a827' : '#c6ea3c');
        P.rect(x - 18, 648, 36, 98, '#2a2e36', 4);
        key(x, 662, SIL, some(0.06));
        key(x, 696, AMBER, some(0.08));
        key(x, 730, RED, some(0.16));
      });
      P.rect(xs[0] - 26, 603, 344, 31, '#130604', 3);
      P.frame(xs[0] - 26, 603, 344, 31, '#05060a', 3, 3);
      xs.forEach((x, i) => P.text(x, 619, who(i).name, Math.min(13, 60 / Math.max(4, who(i).name.length)), '#ff6a2a', 'center', 700));
    });

    // the fader tray
    [[89, [866, 898, 929, 958]], [130, [882, 914, 943, 974]], [509, [876, 905, 991, 1021]], [906, [868, 898, 928, 958, 989, 1018]]].forEach(([x, ys]) => ys.forEach((y, i) => oval(x, y, i === 0 && x === 89 ? AMBER : '#d8dbe0')));
    const fader = (x, pos) => {
      P.fader(x, 851, 171, { cap: '#eef0f3', line: '#23262c', cw: 20, cl: 38, ch: 20, pos, tick: 'rgba(22,24,30,0.6)' });
      P.dot(x, 1033, 5, '#1a1c22');
    };
    banks.forEach((xs, b) => xs.forEach((x) => fader(x, b === 3 ? 0.62 + P.r() * 0.16 : 0.45 + P.r() * 0.4)));
    fader(1309, 0.74);
  }

  // the back: two cooling vents, the mains inlets and the connector panel
  function profileExtra(shell, { Z, lod, sp }) {
    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 80;
    const c = cv.getContext('2d');
    c.scale(1024 / 1120, 80 / 88);
    const rect = (x, y, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    const dot = (x, y, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 2 * PI);
      c.fill();
    };
    rect(0, 0, 1120, 88, '#2a2d34');
    [74, 1046].forEach((x) => {
      dot(x, 44, 37, '#14151a');
      for (let r = 8; r < 34; r += 7) {
        c.strokeStyle = '#50555f';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x, 44, r, 0, 2 * PI);
        c.stroke();
      }
    });
    [18, 55].forEach((y) => {
      rect(427, y + 4, 27, 12, '#08090b');
      rect(473, y, 52, 24, '#0a0b0d');
      [481, 497, 513].forEach((x, i) => rect(x, y + (i === 1 ? 12 : 6), 4, 8, '#8b9099'));
    });
    rect(563, 16, 340, 54, '#8d929b');
    dot(598, 42, 19, '#14151a');
    dot(598, 42, 12, '#b9bec6');
    [640, 675].forEach((x) => rect(x, 46, 16, 7, '#14151a'));
    dot(714, 42, 10, '#14151a');
    [31, 50].forEach((y) => dot(747, y, 5, '#14151a'));
    [772, 835].forEach((x) => rect(x, 46, 39, 9, '#14151a'));
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.userData = { shared: false };
    const face = add(shell, new T.PlaneGeometry(1120, 88), new T.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.35 }), 0, 45, Z(715) - 0.8);
    face.rotation.y = PI;
    // the two headphone sockets under the armrest, on the right
    const hole = std('#08090b', 0.5, 0.5, { key: 'pfJack' });
    const collar = std('#a9aeb7', 0.3, 0.85, { key: 'pfScrew' });
    [1000, 1044].forEach((u) => {
      [[collar, 8, 2], [hole, 5, 3]].forEach(([m, r, len]) => {
        const s = add(shell, new T.CylinderGeometry(r, r, len, 16), m, u - sp.W / 2, 22, Z(15) + 0.6);
        s.rotation.x = PI / 2 + 0.57;
      });
    });
    // the screws in the end cheeks
    const screw = std('#a9aeb7', 0.3, 0.85, { key: 'pfScrew' });
    [-1, 1].forEach((sx) =>
      [[773, 148], [20, 26], [285, 40]].forEach(([d, h]) => {
        const s = add(shell, new T.CylinderGeometry(7, 7, 1.6, 16), screw, sx * (sp.W / 2 + 0.5), h, Z(d));
        s.rotation.z = PI / 2;
      })
    );
  }

  specs['av-profile'] = {
    W: 1150, D: 790, H: 540, skin: PF,
    front: [[29, 0], [1, 44]],
    deck: [[9, 61.6], [278, 61.6], [782, 167]],
    rear: [[793, 150], [771, 102], [715, 90], [715, 0], [673, 0], [673, 13], [622, 13], [622, 0]],
    rearH: 1,
    cheek: { t: 15, col: PF.cheek, rough: 0.42, metal: 0.45, outline: [[29, 0], [1, 45], [9, 63], [278, 64], [783, 169.5], [794, 151], [771, 101], [291, 0]] },
    plan: (P) => P.plan(-23 / PX, -29 / PX, 1 / PX, 1 / PX, profileDraw),
    // the monitor it is run with stands on an arm behind the back bar
    pods: [{ d: 742, h: 240, w: 390, ht: 298, tilt: 80, t: 24, post: 150, bezel: 16, screen: { style: 'avid', page: 'channels', n: 12 } }],
    extra: profileExtra,
  };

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
