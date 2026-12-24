/*
 * Soundcraft Vi series, drawn from Soundcraft's own drawings (see consoles.js):
 * sizes, side profiles and control positions are theirs, the artwork is ours.
 * No logos; the model name is plain text. Colours follow their photos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { std, add, profileX } = S.util;
  const { alpha, channel } = kit;
  const T = window.THREE;
  const PI = Math.PI;

  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const BLACK = '#141519';

  /* ------------------------------------------------------------- the frames */

  // Each pair is [mm from the front, height], read off the side views.
  const GEN = {
    // Vi2, Vi4 and Vi6: silver face in black frames
    g1: {
      D: 725, H: 326, t: 45, dv: 0, armrest: 96, screen: [30, 221], light: true,
      front: [[130, 4], [77, 51], [57, 54], [37, 60], [19, 71], [8, 82], [1, 94]],
      deck: [[5, 102], [19, 107], [98, 109], [506, 111], [655, 312]],
      rear: [[641, 320], [656, 331], [665, 327], [713, 293], [725, 234], [722, 227], [627, 89], [621, 32], [644, 17], [644, 6]],
      rearD: 646, rearH: 44, hood: [[656, 331], [713, 293]], back: [[714, 291], [724.5, 237]],
      cheek: [[1, 94], [5, 102], [19, 108], [171, 114], [506, 114], [655, 315], [643, 327], [656, 333], [665, 329], [714, 295], [726, 235], [722, 227], [628, 90], [636, 30], [645, 17], [642, 6], [634, 4], [130, 4], [77, 51], [57, 54], [37, 60], [19, 71], [8, 82]],
      side: [[62, 56], [150, 45], [250, 37], [350, 23], [460, 5], [634, 5], [640, 20], [486, 70], [330, 99], [171, 111], [100, 96]],
      face: '#b4b8bf', surface: '#a9adb5', band: '#969ca5', frame: BLACK, body: '#9aa0a8', sideCol: '#aeb3bb',
    },
    // Vi1000, Vi2000 and Vi3000: black screen bridge over a silver top
    g3: {
      D: 803, H: 351, t: 40, dv: 96, armrest: 72, screen: [29, 217],
      front: [[111, 10], [70, 53], [41, 61], [16, 82], [0, 107]],
      deck: [[7, 117], [16, 120], [73, 122], [480, 122], [619, 315]],
      rear: [[622, 319], [613, 341], [629, 351], [639, 348], [680, 319], [683, 312], [720, 114], [776, 114], [783, 105], [783, 18], [774, 10]],
      rearD: 783, rearH: 105, hood: [[629, 351], [680, 319]], back: Object.assign([[684, 311], [720, 115]], { sockets: true }), shelf: [720, 776, 114],
      cheek: [[0, 107], [7, 118], [16, 121], [73, 123], [480, 123], [619, 316], [622, 320], [613, 342], [629, 352], [639, 349], [680, 320], [684, 313], [721, 115], [776, 115], [783, 106], [783, 40], [720, 26], [110, 22], [70, 55], [41, 62], [16, 82]],
      side: [[1, 99], [0, 107], [5, 118], [70, 122], [480, 122], [564, 138], [635, 133], [662, 128], [664, 122], [652, 99], [627, 72], [589, 53], [558, 50], [215, 50], [70, 56], [45, 66], [16, 82]],
      slot: [[560, 134], [469, 105], [268, 105], [245, 72], [516, 72], [564, 130]],
      cap: [[618, 314], [622, 320], [613, 342], [629, 352], [639, 349], [681, 320], [684, 312], [668, 303], [636, 318]],
      face: '#131417', surface: '#d0d3d8', band: '#b7bbc2', frame: '#08090b', body: '#a9aeb6', sideCol: '#bcc1c8',
    },
    // Vi5000 and Vi7000
    g5: {
      D: 725, H: 333, t: 35, dv: -5, armrest: 96, screen: [49, 233],
      front: [[129, 6], [74, 50], [47, 60], [20, 74], [0, 95]],
      deck: [[2, 103], [11, 108], [47, 111], [147, 115], [505, 115], [641, 306]],
      rear: [[638, 323], [649, 331], [656, 333], [664, 330], [708, 299], [715, 285], [724, 236], [720, 229], [626, 94], [616, 62], [619, 35], [642, 17], [634, 6]],
      rearD: 640, rearH: 30, hood: [[656, 333], [708, 299]], back: [[715.6, 284], [723.8, 237]],
      cheek: [[0, 95], [2, 104], [11, 109], [47, 112], [147, 117], [505, 117], [641, 308], [638, 325], [649, 332], [656, 334], [665, 331], [709, 300], [716, 286], [725, 236], [721, 229], [627, 94], [617, 62], [620, 35], [643, 17], [635, 6], [129, 6], [74, 50], [47, 60], [20, 74]],
      side: [[0, 95], [11, 108], [147, 115], [505, 115], [560, 72], [626, 40], [640, 17], [633, 7], [129, 7], [74, 50], [20, 74]],
      slot: [[501, 99], [211, 99], [231, 56], [536, 45]],
      window: [[673, 264], [652, 278], [568, 160], [587, 143]],
      cap: [[640, 305], [638, 325], [649, 332], [656, 334], [665, 331], [709, 300], [716, 286], [694, 292], [658, 312]],
      face: '#141519', surface: '#c3c6cc', band: '#abb0b8', frame: '#08090b', body: '#6e737b', sideCol: '#80858e',
    },
  };

  /* -------------------------------------------------------------- controls */

  const key = (P, x, y, w, h, o = {}) => P.btn(x, y, w, h, { c: o.c || '#24262c', lit: !!o.lit, label: o.label, fg: o.fg, round: o.round, dim: 0 });

  // an encoder with its ring of orange lamps
  function encoder(P, x, y, r) {
    const level = 2 + Math.floor(P.r() * 8);
    range(11).forEach((i) => {
      const a = 0.75 * PI + (1.5 * PI * i) / 10;
      P.dot(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4, r * 0.12, i < level ? '#ff9a26' : '#4a3a28');
    });
    P.knob(x, y, r, { body: '#131417', top: '#30323a', ptr: '#ffb04a', h: r * 1.7, collar: '#0b0c0e' });
  }

  // the oval ON key, ringed green when the channel is open
  function onKey(P, x, y, lit) {
    if (lit) P.rect(x - 11, y - 8, 22, 16, 'rgba(46,224,108,0.4)', 8);
    P.rect(x - 8.5, y - 5.8, 17, 11.6, '#0d0e11', 5.8);
    P.frame(x - 8.5, y - 5.8, 17, 11.6, lit ? '#35e877' : '#767c86', 1.7, 5.8);
    P.text(x, y + 0.4, 'ON', 6.4, lit ? '#e2ffec' : '#c8ccd4', 'center', 700);
  }

  // the larger SOLO key at the foot of the strip
  function soloKey(P, x, y, lit) {
    P.rect(x - 11.2, y - 8.4, 22.4, 17, '#3c4048', 8);
    P.rect(x - 9, y - 6.4, 18, 13, lit ? '#ffcc33' : '#757a84', 6.2);
    P.text(x, y + 0.3, 'SOLO', 5.4, lit ? '#241a00' : '#15171b', 'center', 700);
  }

  // a meter window with one or two ladders of lamps
  function meter(P, x, y, w, h) {
    P.rect(x - w / 2 - 0.8, y - h / 2 - 0.8, w + 1.6, h + 1.6, '#5a5f68', 2.4);
    P.rect(x - w / 2, y - h / 2, w, h, '#0d0f12', 2);
    const cols = w > 15 ? 2 : 1;
    range(cols).forEach((c) => {
      const cx = x - w / 2 + (w / cols) * (c + 0.5);
      const level = 0.12 + P.r() * 0.66;
      range(15).forEach((i) => {
        const f = i / 14;
        P.rect(cx - 1.7, y + h / 2 - 4.4 - f * (h - 8), 3.4, 2.4, f < level ? (f > 0.78 ? '#ffb02e' : '#8fe04a') : '#263027');
      });
    });
  }

  // a 100 mm fader in its lit slot
  function fader(P, x, y, glow, len = 126) {
    if (glow) P.rect(x - 3.1, y - 1, 6.2, len + 2, alpha(glow, 0.92), 3);
    [y - 6.5, y + len + 6.5].forEach((sy) => {
      P.dot(x, sy, 3.3, '#2b2e35');
      P.dot(x, sy, 1.5, '#aab0b8');
    });
    P.fader(x, y, len, { cw: 13.5, cl: 27, ch: 15, cap: '#191a1e', line: '#f2f4f7', tick: '#282c33' });
  }

  // one channel: encoder and keys, meter, scribble strip, ON, fader and SOLO
  function strip(P, x, V, g, o) {
    P.rect(x - 13.2, V(290), 26.4, 300, g.band, 3);
    if (o.knob) encoder(P, x, V(282), 9.6);
    key(P, x - 6, V(304), 9, 7);
    key(P, x + 6, V(304), 9, 7, { c: P.r() < 0.14 ? '#e8453a' : '#24262c' });
    meter(P, x - (o.stereo ? 0 : 4), V(346), o.stereo ? 20 : 9, 56);
    P.lcd(x - 13, V(385), 26, 16, { bg: o.lcd || '#92d0f4', fg: '#0c1a2c', name: o.name });
    P.dot(x - 6, V(414), 1.8, '#3b4049');
    onKey(P, x, V(425), P.r() < 0.8);
    P.dot(x + 11, V(440), 1.8, '#3b4049');
    fader(P, x - 8, V(456), o.glow);
    // the little level bar beside the fader
    P.rect(x + 7, V(488), 6, 37, '#101216', 1.5);
    const lit = Math.floor(P.r() * 6);
    range(6).forEach((i) => P.rect(x + 8.6, V(518) - i * 5.4, 2.8, 2.8, i < lit ? '#66e06c' : '#24322b'));
    soloKey(P, x, V(604), P.r() < 0.05);
  }

  const bank = (P, x0, V, g, first) =>
    range(8).forEach((i) => strip(P, x0 + i * 30.71, V, g, { knob: true, name: channel(first + i).name, glow: '#f4d22c' }));

  // the column of page and mute group keys between the inputs and the outputs
  const COLUMN = {
    wide: [[-10, 267], [-10, 282], [10, 282], [-10, 297], [-10, 380], [-10, 395], [-10, 410], [-10, 425], [-10, 478], [-10, 493], [10, 493], [-10, 509], [10, 509], [-10, 524], [10, 524]],
    small: [[10, 363], [10, 380], [10, 394], [-10, 589]],
    round: [[10, 267], [-10, 363], [10, 478]],
  };
  function column(P, x, V, g) {
    [[256, 52], [352, 84], [466, 68]].forEach(([y, h]) => P.rect(x - 19, V(y), 38, h, g.band, 4));
    COLUMN.wide.forEach(([du, v], i) => key(P, x + du, V(v), 13, 11, { c: i === 5 ? '#ffb02e' : i === 1 ? '#e8453a' : '#24262c', lit: i === 5 }));
    COLUMN.small.forEach(([du, v]) => key(P, x + du, V(v), 11, 9));
    COLUMN.round.forEach(([du, v]) => P.knob(x + du, V(v), 5.6, { body: '#131417', top: '#3a3d45', ptr: '#3a3d45', h: 7 }));
    key(P, x + 10, V(589), 17, 11, { c: '#c4372f', label: 'CLR', fg: '#ffffff' });
    [[3, 543, 3, 557], [3, 543, 18, 550], [3, 557, 18, 550]].forEach(([a, b, c, d]) => P.line(x + a, V(b), x + c, V(d), '#1c1f25', 2.2));
  }

  // eight output faders with the page keys above them
  function outputs(P, x0, V, g) {
    [-9, 114].forEach((dx) => P.rect(x0 + dx, V(256), 110, 36, g.band, 4));
    range(12).forEach((i) => key(P, x0 + (i < 6 ? i * 18.4 : 123 + (i - 6) * 18.4), V(282), 13.5, 11, { c: i === 0 ? '#ffa62a' : '#24262c', lit: i === 0 }));
    [92, 215].forEach((dx) => P.knob(x0 + dx, V(267), 5.6, { body: '#131417', top: '#3a3d45', ptr: '#3a3d45', h: 7 }));
    range(8).forEach((i) => strip(P, x0 + i * 30.71, V, g, { stereo: true, name: 'VCA ' + (i + 1), glow: i < 6 ? '#35cdea' : '#e857a4' }));
  }

  // solo level knobs, master meters and the four master faders
  function masters(P, x0, V, g) {
    P.rect(x0 + 252, V(254), 100, 40, g.band, 4);
    P.rect(x0 + 252, V(296), 100, 294, g.band, 4);
    [269, 302, 335].forEach((dx) => encoder(P, x0 + dx, V(272), 10));
    key(P, x0 + 285, V(304), 10, 8, { c: '#e8453a' });
    P.knob(x0 + 335, V(302), 5.5, { body: '#131417', top: '#3a3d45', ptr: '#3a3d45', h: 7 });
    meter(P, x0 + 269, V(346), 20, 56);
    meter(P, x0 + 297, V(346), 9, 56);
    meter(P, x0 + 335, V(346), 20, 56);
    P.text(x0 + 302, V(392), 'MASTERS', 9, '#1c1f25', 'center', 800);
    [269, 300, 335].forEach((dx) => onKey(P, x0 + dx, V(425), true));
    [262, 277, 300, 335].forEach((dx) => fader(P, x0 + dx, V(456), '#e8ecf4'));
    [285, 335].forEach((dx) => soloKey(P, x0 + dx, V(604), false));
  }

  // where the blocks start, for one to three banks of inputs left of the column
  function blocks(banks, right) {
    const col = 975 - (3 - banks) * 295, out = col + 58;
    return { banks: range(banks).map((i) => 91 + i * 295), col, out, right: right ? out + 403 : null, w: right ? out + 709 : out + 401 };
  }

  // the control surface as seen from above: u from the left, v from the back
  function surface(P, c) {
    const g = c.g, b = c.blocks, V = (v) => v + g.dv;
    P.plan(0, 0, c.W / b.w, 1, (Q) => {
      Q.line(b.col - 33, V(222), b.col - 33, V(622), 'rgba(0,0,0,0.45)', 1.6);
      b.banks.forEach((x, i) => bank(Q, x, V, g, i * 8));
      column(Q, b.col, V, g);
      outputs(Q, b.out, V, g);
      masters(Q, b.out, V, g);
      if (b.right) bank(Q, b.right, V, g, b.banks.length * 8);
      const screws = [...b.banks.map((x) => x - 40), b.col - 39, b.col - 27, b.out + 363];
      if (b.right) screws.push(b.right + 255);
      screws.forEach((x) => [257, 604].forEach((v) => Q.screw(x, V(v), 4)));
      Q.text(b.w - 62, V(240), c.model, 17, '#1c1f25', 'right', 800);
    });
  }

  // the ribbed armrest, in the same top-down coordinates
  function armrest(P, W, D, depth) {
    P.rect(-10, D - depth, W + 20, depth + 20, '#131417');
    for (let v = D - depth + 6; v < D - 6; v += 14) {
      P.rect(-10, v, W + 20, 3, '#34363d');
      P.rect(-10, v + 3, W + 20, 2, '#050506');
    }
  }

  /* ----------------------------------------------------- the screen bridge */

  // the key blocks that sit between the screens and at the ends
  function panel(P, x, w, y, h, talk, g) {
    const ink = g.light ? '#1c1f25' : '#d8dce3';
    const cols = Math.max(1, Math.min(4, Math.floor(w / 30)));
    const dx = w / cols;
    const titles = ['SYSTEM', 'EDIT', 'VISTONICS', 'SOLO', 'SNAPSHOT', 'MONITOR'];
    range(cols).forEach((c) => {
      const cx = x + dx * (c + 0.5);
      range(3).forEach((b) => {
        const by = y + 8 + b * (h / 3);
        if (talk && c === cols - 1 && b === 0) return;
        P.rect(cx - Math.min(13, dx * 0.46), by - 5, Math.min(26, dx * 0.92), h / 3 - 8, g.light ? '#9aa0a9' : '#2a2c32', 3);
        P.text(cx, by, titles[(c + b * 2) % titles.length], Math.min(5.6, dx * 0.19), ink, 'center', 700);
        range(3).forEach((r) => {
          const on = (c * 7 + b * 5 + r * 3) % 11 === 2;
          key(P, cx, by + 10 + r * 13, Math.min(18, dx - 7), 9.5, { c: on ? (b === 0 ? '#3be374' : '#ff5b4d') : '#202227', lit: on });
        });
      });
    });
    if (talk) {
      // talkback socket and level knob
      const cx = x + w - dx * 0.5, r = Math.min(11, dx * 0.4);
      P.dot(cx, y + 16, r, '#b9bec6');
      P.dot(cx, y + 16, r * 0.74, '#17181b');
      [[-0.3, 0.05], [0.3, 0.05], [0, -0.3]].forEach(([a, b]) => P.dot(cx + a * r, y + 16 + b * r, r * 0.1, '#c9cdd4'));
      P.knob(cx, y + 44, r * 0.85, { body: '#141518', top: '#383b42', ptr: '#ff8a2a', h: 16, ring: '#ff8a2a' });
    }
  }

  function bridge(P, c) {
    const g = c.g, t = c.t, L = P.l;
    P.surface(g.face);
    const [s0, s1] = g.screen, top = L - s1, h = s1 - s0;
    if (g.light) P.rect(0, 0, P.w, 7, '#e9eef8');
    c.screens.forEach(([u0, u1], i) => {
      P.screen(u0 - t, top, u1 - u0, h, { style: 'sc', page: i === c.main ? 'vimain' : 'vi', n: 8, seed: i * 8, bezel: 7, frame: g.frame, raise: 6 });
      // the two rows of encoders mounted on the glass
      [h - 53, h - 14].forEach((dy) =>
        range(8).forEach((k) => {
          const x = u0 - t + ((u1 - u0) / 8) * (k + 0.5);
          P.knob(x, top + dy, 8.2, { z: 6.6, body: '#17181c', top: '#3a3d45', ptr: '#f4f4f4', h: 16, collar: '#0b0c0e' });
        }),
      );
    });
    // keys in every gap wide enough to hold them
    const edges = [t, ...c.screens.flatMap(([u0, u1]) => [u0 - 9, u1 + 9]), c.W - t];
    for (let i = 0; i < edges.length; i += 2) {
      const w = edges[i + 1] - edges[i];
      if (w > 24) panel(P, edges[i] - t + 2, w - 4, Math.max(8, top), Math.min(h, L - top - 8), i / 2 === c.main + 1, g);
    }
  }

  /* --------------------------------------------------------------- 3D trim */

  // height of the top surface at d mm from the front
  function heightAt(path, d) {
    for (let i = 0; i < path.length - 1; i++) {
      const [d0, h0] = path[i], [d1, h1] = path[i + 1];
      if (d >= d0 && d <= d1) return h0 + ((h1 - h0) * (d - d0)) / (d1 - d0);
    }
    return path[0][1];
  }

  // bars lying across the desk on a slope from a to b
  function ribs(shell, Z, width, a, b, list, mat) {
    const ang = Math.atan2(a[1] - b[1], b[0] - a[0]);
    list.forEach((f) => {
      const m = add(shell, new T.BoxGeometry(width, 3.4, 6), mat, 0, a[1] + (b[1] - a[1]) * f + 1, Z(a[0] + (b[0] - a[0]) * f));
      m.rotation.x = -ang;
    });
  }

  // a flat plate on each end of the desk, from a [d, h] outline
  function plates(shell, Z, x, outline, width, mat) {
    [-1, 1].forEach((sx) => {
      const m = profileX(shell, outline.map(([d, h]) => [Z(d), h]), width, mat, 0);
      m.position.x = sx * x;
    });
  }

  const ribMat = () => std('#2b2d34', 0.35, 0.45, { key: 'virib' });
  const darkMat = () => std('#101115', 0.3, 0.3, { key: 'vislot' });
  const sideMat = (g) => std(g.sideCol, 0.46, 0.3, { key: 'viside' + g.sideCol });

  // vent slots across a panel, from y0 down
  function vents(P, y0, h) {
    for (let x = 40; x < P.w - 40; x += 7.5) if (Math.abs(x - P.w / 2) > 22) P.rect(x, y0, 3.6, h, '#08090b', 1.6);
  }
  const socket = (P, x, y) => {
    P.dot(x, y, 10.5, '#c3c8cf');
    P.dot(x, y, 7.6, '#15161a');
    [[-2.6, -1.4], [2.6, -1.4], [0, 3]].forEach(([a, b]) => P.dot(x + a, y + b, 1.3, '#cfd3da'));
  };
  // a painted face on the back of the desk, from its top edge to its bottom one
  function backFace(shell, Z, c, width, top, foot, lod, paint) {
    const len = Math.hypot(foot[0] - top[0], foot[1] - top[1]);
    kit.deck(shell, {
      width, z1: Z(top[0]), y1: top[1], z2: Z(foot[0]), y2: foot[1], wmm: width, lmm: len,
      key: 'sc-' + c.model + '-back', lod,
      // the canvas starts at the foot of the face, so draw it upside down
      layout: (P) => {
        P.surface('#26282e');
        P.c.translate(0, P.l);
        P.c.scale(1, -1);
        paint(P);
      },
    });
  }

  function extras(shell, { Z, inner, lod, sp }, c) {
    const g = c.g;
    if (g.back) {
      backFace(shell, Z, c, inner - 8, g.back[0], g.back[1], lod, (P) => {
        const sockets = g.back.sockets;
        vents(P, 16, sockets ? 18 : 24);
        if (sockets) {
          vents(P, 40, 18);
          [0.53, 0.72].forEach((f) => [0.07, 0.55].forEach((x0) => {
            P.rect(P.w * x0 - 16, P.l * f - 15, P.w * 0.38 + 32, 30, '#b9bec6', 2);
            range(16).forEach((i) => socket(P, P.w * x0 + (i * P.w * 0.38) / 15, P.l * f));
          }));
        }
        [[14, 12], [P.w - 14, 12], [14, P.l - 12], [P.w - 14, P.l - 12], [P.w / 2, P.l - 12]].forEach(([x, y]) => P.screw(x, y, 5));
      });
    }
    for (let d = 9; d < g.armrest - 8; d += 14) add(shell, new T.BoxGeometry(inner, 2.6, 5), ribMat(), 0, heightAt(g.deck, d) + 1, Z(d));
    ribs(shell, Z, inner, g.hood[0], g.hood[1], [0.18, 0.45, 0.72], ribMat());
    if (g.cap) {
      const m = profileX(shell, g.cap.map(([d, h]) => [Z(d), h]), inner + 1.2, std('#121317', 0.42, 0.35, { key: 'vicap' }), 0);
      m.position.x = 0;
    }
    plates(shell, Z, sp.W / 2 + 0.8, g.side, 3, sideMat(g));
    if (g.slot) plates(shell, Z, sp.W / 2 + 2.4, g.slot, 1.4, darkMat());
    if (g.shelf) {
      // the connector shelf behind the bridge
      const [d0, d1, h] = g.shelf;
      kit.deck(shell, {
        width: inner - 8, z1: Z(d0), y1: h + 0.6, z2: Z(d1 - 3), y2: h + 0.6, wmm: inner - 8, lmm: d1 - d0 - 3,
        key: 'sc-' + c.model + '-shelf', lod,
        layout: (P) => {
          P.surface('#33363d');
          range(Math.floor((P.w - 120) / 52)).forEach((i) => {
            const x = 70 + i * 52;
            if (i % 5 === 4) P.rect(x - 16, 12, 34, 20, '#0b0c0f', 3);
            else socket(P, x, 22);
          });
          for (let x = 30; x < P.w - 30; x += 8) P.rect(x, P.l - 14, 4, 9, '#0a0b0d', 1.5);
        },
      });
    }
    if (g.window) plates(shell, Z, sp.W / 2 + 0.8, g.window, 2, std('#0b1830', 0.15, 0.4, { key: 'viwindow' }));
  }

  /* ---------------------------------------------------------------- the desks */

  const skin = (g) => ({ body: g.body, surface: g.surface, plate: g.band, cheek: BLACK, text: '#1c1f25', dim: '#5b616c', accent: '#3cabff' });

  // o: banks (of eight inputs left of the column), right (a bank after the masters),
  // screens ([u0, u1] each), main (which screen is the overview)
  function desk(model, W, gen, o) {
    const g = GEN[gen];
    const c = { model, W, g, t: o.t || g.t, screens: o.screens, main: o.main, blocks: blocks(o.banks, o.right) };
    const path = g.deck;
    // a flat segment draws the surface as seen from above
    const flat = (i) => (P) => {
      const d1 = path[i + 1][0], s = P.l / (d1 - path[i][0]);
      P.surface(g.surface);
      P.plan(-c.t, (d1 - g.D) * s, 1, s, (Q) => {
        surface(Q, c);
        armrest(Q, W, g.D, g.armrest);
      });
    };
    kit.specs['sc-' + model.toLowerCase()] = {
      W, D: g.D, H: g.H, skin: skin(g),
      front: g.front, deck: path, rear: g.rear, rearD: g.rearD, rearH: g.rearH,
      cheek: { t: c.t, col: BLACK, metal: 0.25, rough: 0.45, outline: g.cheek },
      layouts: path.slice(1).map((p, i) => (i === path.length - 2 ? (P) => bridge(P, c) : flat(i))),
      extra: (shell, parts) => extras(shell, parts, c),
    };
  }

  desk('Vi2', 846, 'g1', { t: 40, banks: 1, screens: [[78, 341], [503, 767]], main: 1 });
  desk('Vi4', 1447, 'g1', { banks: 2, right: true, screens: [[74, 324], [369, 619], [721, 971], [1125, 1373]], main: 2 });
  desk('Vi6', 1742, 'g1', { banks: 3, right: true, screens: [[76, 324], [369, 619], [664, 914], [1016, 1266], [1420, 1668]], main: 3 });
  desk('Vi1000', 844, 'g3', { banks: 1, screens: [[74, 321], [428, 677]], main: 1 });
  desk('Vi2000', 1155, 'g3', { banks: 1, right: true, screens: [[74, 321], [428, 677], [833, 1083]], main: 1 });
  desk('Vi3000', 1446, 'g3', { banks: 2, right: true, screens: [[73, 322], [366, 615], [721, 970], [1124, 1374]], main: 2 });
  desk('Vi5000', 1437, 'g5', { banks: 2, right: true, screens: [[69, 318], [362, 612], [715, 963], [1121, 1369]], main: 2 });
  desk('Vi7000', 1732, 'g5', { banks: 3, right: true, screens: [[68, 317], [362, 611], [658, 906], [1009, 1258], [1415, 1664]], main: 3 });

  /* -------------------------------------------------------------------- Vi1 */

  // sixteen inputs side by side, the column, eight outputs and two masters
  function vi1Surface(P, g) {
    const one = (x, w, glow, name) => {
      P.rect(x - w / 2, 320, w, 303, g.band, 3);
      key(P, x, 330, 10, 8);
      key(P, x, 345, 10, 8, { c: P.r() < 0.14 ? '#e8453a' : '#24262c' });
      // tall display: meter above the channel name
      P.rect(x - 8.5, 359, 17, 58, '#0d0f12', 2);
      const level = 0.15 + P.r() * 0.65;
      range(11).forEach((i) => P.rect(x - 3, 397 - i * 3.4, 6, 2.2, i / 10 < level ? (i > 8 ? '#ffb02e' : '#8fe04a') : '#263027'));
      P.lcd(x - 7.5, 403, 15, 11, { bg: '#92d0f4', fg: '#0c1a2c', name });
      onKey(P, x, 432, P.r() < 0.8);
      P.dot(x + 11, 447, 1.6, '#3b4049');
      fader(P, x, 464, glow, 120);
      soloKey(P, x, 613, P.r() < 0.05);
    };
    range(16).forEach((i) => one(101 + i * 28.1, 24, '#f4d22c', channel(i).name));
    range(8).forEach((i) => one(643 + i * 30.71, 27, '#35cdea', 'VCA ' + (i + 1)));
    [902, 930].forEach((x, i) => {
      P.rect(x - 13, 420, 26, 203, g.band, 3);
      onKey(P, x, 432, true);
      fader(P, x, 464, '#e8ecf4', 120);
      if (i === 0) soloKey(P, x + 14, 613, false);
    });
    key(P, 916, 345, 11, 9);
    P.text(916, 392, 'MASTERS', 9, '#1c1f25', 'center', 800);
    // the column
    P.rect(571, 364, 40, 74, g.band, 4);
    P.rect(571, 468, 40, 92, g.band, 4);
    [369, 386, 401, 416, 432].forEach((y, i) => key(P, 582, y, 13, 11, { c: i === 0 ? '#24262c' : '#2b2e35' }));
    [369, 386].forEach((y) => key(P, 601, y, 11, 9));
    range(6).forEach((i) => [582, 601].forEach((x) => key(P, x, 474 + i * 15.6, 13, 11, { c: i === 0 && x === 582 ? '#ffb02e' : '#24262c', lit: i === 0 && x === 582 })));
    key(P, 582, 585, 13, 11);
    key(P, 601, 585, 13, 11);
    key(P, 601, 613, 17, 11, { c: '#c4372f', label: 'CLR', fg: '#ffffff' });
    [[595, 323, 595, 337], [595, 323, 609, 330], [595, 337, 609, 330]].forEach(([a, b, c, d]) => P.line(a, b, c, d, '#1c1f25', 2.2));
    [52, 559, 981].forEach((x) => [330, 464, 613].forEach((y) => P.screw(x, y, 4)));
    armrest(P, 1034, 711, 73);
  }

  // the Vi1's bridge: one wide screen with two bars of knobs, the controls beside it
  function vi1Bridge(P, x0) {
    const g = GEN.g1, L = P.l;
    const X = (u) => u - x0, Y = (s) => L - s;
    P.surface(g.face);
    [0, P.w - 37].forEach((x) => P.rect(x, 0, 37, L, BLACK));
    P.rect(37, 0, P.w - 74, 7, '#e9eef8');
    P.screen(X(83), Y(318), 480, 112, { style: 'sc', page: 'meters', n: 16, seed: 5, bezel: 6, frame: g.frame, raise: 6 });
    P.screen(X(83), Y(170), 480, 137, { style: 'sc', page: 'vist', n: 16, seed: 0, bezel: 6, frame: g.frame, raise: 6 });
    [[189, 24], [17, 24]].forEach(([s, h]) => {
      P.slab(X(59), Y(s) - h / 2, 529, h, 7, '#17181c');
      range(16).forEach((k) => P.knob(X(83 + 30 * (k + 0.5)), Y(s), 8.2, { z: 7, body: '#17181c', top: '#3a3d45', ptr: '#f4f4f4', h: 17, collar: '#0b0c0e' }));
    });
    const grey = (u, s, w, h) => P.rect(X(u) - w / 2, Y(s) - h / 2, w, h, '#9aa0a9', 4);
    P.text(X(712), Y(296), 'Vi1', 30, '#16181d', 'center', 800);
    [[912, 316], [931, 316]].forEach(([u, s]) => key(P, X(u), Y(s), 13, 10, { c: u < 920 ? '#3be374' : '#24262c', lit: u < 920 }));
    grey(757, 189, 250, 30);
    [643, 662, 687, 711, 732, 752, 787, 806, 831, 852, 871].forEach((u, i) => key(P, X(u), Y(186), 14, 10, { c: i === 7 ? '#ff5b4d' : '#202227', lit: i === 7 }));
    [[643, 212], [787, 212], [600, 318]].forEach(([u, s]) => P.knob(X(u), Y(s), 5.6, { body: '#131417', top: '#3a3d45', ptr: '#3a3d45', h: 7 }));
    P.knob(X(901), Y(192), 9, { body: '#141518', top: '#383b42', ptr: '#f4f4f4', h: 18 });
    P.dot(X(930), Y(192), 11, '#c3c8cf');
    P.dot(X(930), Y(192), 8, '#17181b');
    [199, 184, 131, 113, 96, 80, 61, 48].forEach((s, i) => key(P, X(600), Y(s), 14, 10, { c: i === 2 ? '#ff5b4d' : '#202227', lit: i === 2 }));
    [[653, 131], [653, 113], [672, 113]].forEach(([u, s]) => key(P, X(u), Y(s), 14, 10));
    grey(777, 110, 130, 56);
    [727, 761, 794, 826].forEach((u) => P.knob(X(u), Y(108), 9.6, { body: '#141518', top: '#383b42', ptr: '#ff8a2a', h: 18, ring: '#ff8a2a' }));
    [[857, 20], [901, 20], [925, 9]].forEach(([u, w]) => meter(P, X(u), Y(116), w, 60));
    grey(750, 40, 250, 22);
    range(12).forEach((i) => key(P, X(643 + i * 19.4), Y(40), 14, 10, { c: i === 3 ? '#3be374' : '#202227', lit: i === 3 }));
    range(8).forEach((i) => P.lcd(X(630 + i * 32.4), Y(19), 27, 12, { bg: '#92d0f4', fg: '#0c1a2c', name: 'FX ' + (i + 1) }));
  }

  const vi1Deck = [[4, 84], [12, 88], [91, 91.5], [484, 113]];
  const vi1Flat = (i) => (P) => {
    const d1 = vi1Deck[i + 1][0], s = P.l / (d1 - vi1Deck[i][0]);
    P.surface(GEN.g1.surface);
    P.plan(-45, (d1 - 711) * s, 1, s, (Q) => vi1Surface(Q, GEN.g1));
  };
  kit.specs['sc-vi1'] = {
    W: 1034, D: 711, H: 394, skin: skin(GEN.g1),
    front: [[74, 8], [73, 35], [40, 42], [12, 56], [2, 65], [0, 75]],
    deck: vi1Deck,
    rear: [[494, 117], [710, 327], [665, 266], [710, 81], [710, 8]],
    rearD: 712, rearH: 100,
    cheek: { t: 45, col: BLACK, metal: 0.25, rough: 0.45, outline: [[0, 75], [4, 85], [12, 89], [91, 93], [494, 115], [429, 59], [382, 41], [91, 36], [40, 42], [12, 56], [2, 65]] },
    layouts: vi1Deck.slice(1).map((p, i) => vi1Flat(i)),
    humps: [
      {
        x0: 8, x1: 1026, edge: 0, col: BLACK,
        top: [[410, 128], [647, 353]],
        close: [[652, 387], [669, 394], [676, 391], [714, 365], [722, 349], [494, 117], [484, 111]],
        face: (P) => vi1Bridge(P, 8),
      },
    ],
    extra: (shell, { Z, inner, sp }) => {
      for (let d = 9; d < 64; d += 14) add(shell, new T.BoxGeometry(inner, 2.6, 5), ribMat(), 0, heightAt(vi1Deck, Math.max(4, d)) + 1, Z(d));
      ribs(shell, Z, sp.W - 16, [676, 391], [714, 365], [0.25, 0.55, 0.85], ribMat());
      // the silver ends of the base, behind the armrest
      plates(shell, Z, sp.W / 2 - 8, [[430, 59], [494, 113], [710, 327], [665, 266], [710, 81], [710, 8], [400, 8]], 5, sideMat(GEN.g1));
    },
  };
})();
