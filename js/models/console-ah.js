/*
 * Allen & Heath dLive surfaces, drawn as seen from above (see consoles.js).
 * u is mm from the operator's left edge, v mm from the back edge. Sizes and
 * control positions are measured from the maker's published dimension
 * drawings; colours follow their brochure. The artwork is original.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const kit = S.consoleKit;
  const { specs, channel, jacks } = kit;

  const G = '#35d84a', R = '#ee3b50', C = '#38c8ee', O = '#f59a2e', Y = '#f4d43a', PU = '#a35cec', M = '#ea55bd', B = '#4374f5';
  const WHITE = '#e6e8ec';
  const lit = (P, p) => P.r() < p;

  // n small keys spread evenly from v0 to v1
  function column(P, u, v0, v1, n, colours, w = 14, h = 8) {
    const step = n > 1 ? (v1 - v0) / (n - 1) : 0;
    for (let i = 0; i < n; i++) {
      const c = colours[i % colours.length];
      P.btn(u, v0 + step * i, w, h, { c, lit: c !== WHITE || lit(P, 0.1) });
    }
  }
  const rounds = (P, u, list, colour = WHITE, r = 14) => list.forEach((v) => P.btn(u, v, r, r * 0.8, { c: colour, round: true, lit: lit(P, 0.25) }));
  // a silver rotary with a coloured collar
  const rotary = (P, u, v, ring, r = 8.6) => P.knob(u, v, r, { ring, body: '#b9bec7', top: '#e8ebee', ptr: '#2b2d33', h: 17 });
  const wheel = (P, u, v, r = 12) => P.knob(u, v, r, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 21, scale: true });
  const usb = (P, u, v) => {
    P.frame(u - 14, v - 9, 28, 18, 'rgba(230,232,236,0.45)', 0.8, 2);
    P.rect(u - 9, v - 3, 18, 6, '#050506', 1);
    P.rect(u - 7, v - 1.4, 14, 2.8, '#9298a2');
  };
  // LCR meters in their window
  function meters(P, u0, u1, v0, v1) {
    P.plate(u0 - 5, v0 - 5, u1 - u0 + 10, v1 - v0 + 10, '#0b0c0f', 3);
    const step = (u1 - u0) / 3;
    for (let i = 0; i < 3; i++) P.meter(u0 + step * i + step / 2 - 3, v0, 6, v1 - v0, { segs: 12 });
  }
  // the big touch screen with its black surround
  const screen = (P, u0, v0, w, h, page, seed) => P.screen(u0, v0, w, h, { style: 'ah', page, seed, bezel: 7, raise: 4 });
  const logo = (P, u, v, size) => P.text(u, v, 'dLive', size, '#f2f3f6', 'center', 800);
  const nameplate = (P, u, v, model, size) => P.text(u, v, model, size, '#ff5d6c', 'center', 700);

  /*
   * The fader bed shared by every dLive: per channel a meter, a slice of the
   * long name screen, a rotary, four keys and a motor fader. `ch` lists the
   * fader positions, four to a name screen.
   */
  function bed(P, ch, cols, at) {
    for (let g = 0; g * 4 < ch.length; g++) {
      const u0 = ch[g * 4] - 13, u1 = ch[g * 4 + 3] + 13;
      P.plate(u0, at.lcd - 3, u1 - u0, at.lcdH + 6, '#07080a', 3);
    }
    ch.forEach((u, i) => {
      const name = channel(i).name;
      P.meter(u - 7, at.meter, 5, at.meterH, { segs: 9 });
      [0, 1, 2].forEach((k) => P.rect(u + 2, at.meter + 4 + k * (at.meterH / 3.4), 6, 5, k === 0 && lit(P, 0.5) ? '#3be06a' : '#3a3d45', 1));
      P.lcd(u - 12, at.lcd, 24, at.lcdH, { bg: cols[i], name });
      rotary(P, u, at.knob, null, 8.4);
      P.btn(u, at.keys[0], 15, 10, { c: WHITE, lit: lit(P, 0.12) });
      P.btn(u, at.keys[1], 14, 11, { c: G, round: true, lit: lit(P, 0.65) });
      P.btn(u, at.keys[2], 15, 9, { c: C, lit: lit(P, 0.55) });
      P.btn(u, at.keys[3], 11, 10, { c: lit(P, 0.16) ? R : WHITE, round: true, lit: lit(P, 0.3) });
      P.dot(u, at.travel[0] - 10, 2.6, '#8d929c');
      P.fader(u, at.travel[0], at.travel[1] - at.travel[0], { cap: '#c9ced6', line: '#1c1d22', cw: 14, cl: at.cap });
      P.dot(u, at.travel[1] + 11, 2.6, '#8d929c');
    });
  }

  /* ------------------------------------------------------------ C class */

  const C_AT = { meter: 254, meterH: 28, lcd: 290, lcdH: 26, knob: 338, keys: [369, 389, 406, 423], travel: [449, 561], cap: 26 };

  function cClass(W, screens, ch, cols, extras) {
    const D = 664.6;
    function plan(P) {
      // the back hood and the row of white lights under its lip
      P.rect(22, 0, W - 44, 80, '#101116');
      P.rect(22, 80, W - 44, 9, '#1b1d24');
      for (let u = 34; u < W - 32; u += 14) P.dot(u, 85, 2.4, '#eef2ff');
      screens.forEach(([u0, u1, page], i) => screen(P, u0, 93, u1 - u0, 110, page, i * 7 + W));
      // the line between the screen section and the name screens
      P.rect(24, 245, W - 48, 2, '#4a4d58');
      P.rect(24, 357, W - 48, 2, '#4a4d58');
      bed(P, ch, cols, C_AT);
      extras(P);
    }
    return {
      W, D, H: 325,
      skin: { body: '#141519', surface: '#25272e', plate: '#34373f', cheek: '#111216', text: '#f0f1f4', dim: '#9aa0ab', accent: C },
      cheek: { t: (W - (W - 48)) / 2, lift: 7, trim: '#d3d8e0', trimW: 4 },
      deck: [[75, 104], [345, 108], [580, 298], [606, 328]],
      cols: ['#25272e', '#25272e', '#141519'],
      rear: [[634, 326], [664.6, 248], [576, 106], [576, 0]],
      rearD: 576, rearH: 104,
      plan,
      // the armrest, set back a little in the middle
      blocks: [{ pts: [[0, 0], [W, 0, W / 2, 46], [W, 84], [0, 84]], y0: 8, y1: 101, bevel: 30, col: '#0d0e11', rough: 0.62, metal: 0.1 }],
      glows: [{ u0: 30, u1: W - 30, d: 588, h: 309, col: '#dbe2ff' }],
    };
  }

  specs['ah-c1500'] = cClass(480.6, [[77, 330, 'ahproc']],
    [88, 115, 141, 167, 200, 227, 253, 279, 312, 338, 364, 390],
    [G, G, G, G, G, G, R, R, G, C, O, O],
    (P) => {
      column(P, 47, 132, 196, 6, [WHITE, G, WHITE]);
      P.knob(47, 232, 8, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 15 });
      [100, 127, 161, 188, 223, 249, 283, 310].forEach((u, i) => rotary(P, u, i % 2 ? 222 : 235, i % 2 ? '#d8f04a' : '#ff5d7a', 8));
      column(P, 359, 86, 188, 10, [WHITE, WHITE, WHITE, G, WHITE]);
      meters(P, 377, 407, 88, 120);
      rounds(P, 392, [134, 150]);
      P.btn(392, 170, 18, 10, {});
      P.btn(359, 198, 18, 10, {});
      P.btn(392, 198, 18, 10, {});
      usb(P, 433, 90);
      P.knob(431, 110, 7, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 14 });
      column(P, 433, 130, 244, 10, [WHITE]);
      rotary(P, 374, 218, '#38c8ee', 9);
      logo(P, 420, 222, 20);
      nameplate(P, 420, 236, 'C1500', 9);
      // layer keys down both ends
      column(P, 47, 258, 346, 6, [G, '#f04f8c', G, G, C]);
      column(P, 47, 374, 455, 6, ['#f04f8c', PU, PU, C, B]);
      rounds(P, 47, [488, 512, 536, 560, 580]);
      column(P, 433, 260, 340, 6, [G, G, G, WHITE]);
      rounds(P, 433, [390, 408], WHITE, 18);
      column(P, 433, 440, 522, 6, [G, G, C, C, B]);
      column(P, 433, 545, 578, 3, [WHITE]);
    });

  specs['ah-c2500'] = cClass(774, [[261, 513, 'ahproc']],
    [98, 124, 150, 176, 210, 236, 261, 286, 321, 348, 373, 400, 485, 511, 537, 562, 597, 623, 649, 674],
    [G, G, G, G, G, G, G, B, B, C, Y, R, O, M, PU, R, R, B, C, C],
    (P) => {
      logo(P, 130, 122, 34);
      nameplate(P, 130, 147, 'C2500', 14);
      column(P, 230, 130, 196, 6, [WHITE, G, WHITE]);
      P.knob(257, 224, 9, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 16 });
      [284, 310, 338, 371, 404, 432, 466, 494].forEach((u, i) => rotary(P, u, i % 2 ? 228 : 240, i % 2 ? '#d8f04a' : '#ff5d7a', 8));
      [[541, 101], [569, 112], [541, 124], [541, 146], [569, 156], [541, 169]].forEach(([u, v]) => rotary(P, u, v, null, 8));
      P.btn(541, 195, 20, 11, {});
      P.btn(575, 195, 20, 11, {});
      wheel(P, 558, 219, 11);
      column(P, 643, 88, 180, 10, [WHITE, WHITE, WHITE, G, WHITE]);
      meters(P, 664, 694, 88, 120);
      rounds(P, 677, [134, 150]);
      P.btn(677, 172, 18, 10, {});
      usb(P, 717, 90);
      P.knob(717, 112, 7, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 14 });
      column(P, 717, 132, 226, 9, [WHITE]);
      rotary(P, 643, 227, '#38c8ee', 8);
      P.btn(676, 228, 22, 14, { c: G, lit: true, label: 'GO' });
      [55, 443].forEach((u, i) => {
        column(P, u, 258, 343, 6, i ? [G, G, G, G, C] : [G, '#f04f8c', G, G, C]);
        column(P, u, 440, 521, 6, i ? [G, G, C, C, B] : ['#f04f8c', PU, PU, C, B]);
        rounds(P, u, [547, 566, 583]);
      });
      column(P, 717, 258, 343, 6, [G, G, G, WHITE]);
      column(P, 717, 440, 521, 6, [G, G, C, C, B]);
      column(P, 717, 548, 578, 3, [WHITE]);
    });

  specs['ah-c3500'] = cClass(885, [[85, 337, 'ahproc'], [474, 726, 'ahmeters']],
    [98, 124, 149, 175, 209, 235, 260, 286, 321, 346, 372, 397, 485, 510, 537, 562, 596, 621, 648, 673, 709, 734, 760, 785],
    [G, G, G, G, G, G, G, G, G, G, G, G, Y, C, R, R, B, PU, PU, PU, M, PU, Y, O],
    (P) => {
      column(P, 55, 130, 196, 6, [WHITE, G, WHITE]);
      P.knob(55, 232, 8, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 15 });
      [108, 135, 169, 196, 230, 257, 291, 318].forEach((u, i) => rotary(P, u, i % 2 ? 224 : 236, i % 2 ? '#d8f04a' : '#ff5d7a', 8));
      [[366, 100], [366, 121], [366, 142], [366, 164], [394, 110], [394, 154]].forEach(([u, v]) => rotary(P, u, v, null, 8));
      P.btn(366, 196, 20, 11, {});
      P.btn(400, 196, 20, 11, {});
      wheel(P, 383, 219, 11);
      logo(P, 560, 226, 30);
      nameplate(P, 620, 228, 'C3500', 12);
      rotary(P, 692, 228, '#38c8ee', 8);
      rotary(P, 728, 228, '#38c8ee', 8);
      column(P, 754, 88, 196, 11, [WHITE, WHITE, WHITE, G, WHITE]);
      meters(P, 773, 803, 88, 120);
      rounds(P, 788, [136, 152]);
      P.btn(788, 176, 18, 10, {});
      P.btn(754, 204, 18, 10, {});
      P.btn(788, 204, 18, 10, {});
      usb(P, 830, 90);
      P.knob(830, 112, 7, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 14 });
      column(P, 830, 133, 228, 9, [WHITE]);
      wheel(P, 772, 219, 10);
      column(P, 55, 256, 304, 4, [G, '#f04f8c', G, G]);
      rounds(P, 55, [390, 408], WHITE, 18);
      rounds(P, 55, [547, 564, 580]);
      column(P, 441, 255, 340, 6, [G, G, G, G, C]);
      column(P, 441, 441, 527, 6, [G, G, C, C, B]);
      rounds(P, 441, [548, 564, 580]);
      column(P, 830, 258, 346, 6, [G, G, G, WHITE]);
      column(P, 830, 441, 527, 6, ['#f04f8c', PU, PU, C, B]);
      column(P, 830, 554, 578, 3, [WHITE]);
    });

  /* ------------------------------------------------------------ S class */

  const S_AT = { meter: 256, meterH: 47, lcd: 308, lcdH: 26, knob: 357, keys: [388, 411, 429, 447], travel: [474, 584], cap: 26 };

  function sClass(W, screens, ch, cols, extras) {
    const D = 728.5;
    function plan(P) {
      // the hood over the screens and the blue-violet light from under it
      P.rect(62, 0, W - 124, 102, '#101015');
      [[104, 135], [250, 75]].forEach(([y, h]) => {
        const g = P.c.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, 'rgba(120,96,255,0.62)');
        g.addColorStop(1, 'rgba(120,96,255,0)');
        P.rect(63, y, W - 126, h, g);
      });
      for (let u = 74; u < W - 72; u += 14) P.dot(u, 106, 2.4, '#e9e3ff');
      screens.forEach(([u0, u1, page], i) => screen(P, u0, 112, u1 - u0, 94, page, i * 9 + W));
      P.rect(64, 248, W - 128, 2.2, '#565a68');
      P.rect(64, 375, W - 128, 2.2, '#565a68');
      bed(P, ch, cols, S_AT);
      extras(P);
    }
    return {
      W, D, H: 413,
      skin: { body: '#121217', surface: '#22232b', plate: '#33353f', cheek: '#0f0f14', text: '#f0f1f4', dim: '#9aa0ab', accent: C },
      cheek: { t: 62.7, lift: 8, trim: '#cfd1e4', trimW: 5 },
      deck: [[113, 112], [366, 126], [480, 162], [626, 392]],
      cols: ['#22232b', '#22232b', '#22232b'],
      // the back of the screen panel and the rear deck behind it
      rear: [[648, 413], [704, 409], [728.5, 372], [646, 200], [728.5, 194], [728.5, 0]],
      rearD: 728.5, rearH: 190,
      plan,
      // the deep wave of the armrest
      blocks: [{ pts: [[0, 0], [W, 0, W / 2, 100], [W, 122], [0, 122]], y0: 8, y1: 112, bevel: 34, col: '#0c0c10', rough: 0.66, metal: 0.08 }],
      glows: [{ u0: 68, u1: W - 68, d: 628, h: 398, col: '#8f7bff' }],
    };
  }
  // keys and rotaries shared by the S class layer columns
  function layer(P, u, variant) {
    column(P, u, 262, 346, 5, [G, G, G, G, WHITE]);
    rounds(P, u, [411, 429], WHITE, 15);
    column(P, u, 470, 538, 6, variant ? [PU, PU, C, C, B] : [G, G, C, C]);
    rounds(P, u, [566, 581, 595], WHITE, 12);
  }

  specs['ah-s3000'] = sClass(870, [[224, 488, 'ahproc']],
    [144, 171, 196, 221, 257, 283, 310, 336, 370, 395, 421, 446, 539, 565, 591, 616, 652, 676, 702, 728],
    [G, G, G, G, R, R, Y, C, M, PU, PU, PU, G, G, G, G, R, O, Y, C],
    (P) => {
      column(P, 168, 114, 232, 8, [WHITE, G, WHITE, WHITE]);
      [120, 140, 160, 180].forEach((v) => rotary(P, 201, v, '#ff5d7a', 8));
      [[512, 124], [540, 136], [512, 150], [540, 170], [512, 182]].forEach(([u, v]) => rotary(P, u, v, '#ff5d7a', 8));
      [240, 256, 300, 316, 360, 376, 420, 436].forEach((u, i) => rotary(P, u, i % 2 ? 238 : 224, i % 2 ? '#d8f04a' : '#ff5d7a', 8));
      wheel(P, 522, 213);
      logo(P, 562, 232, 24);
      nameplate(P, 620, 234, 'S3000', 11);
      column(P, 589, 114, 204, 9, [WHITE, WHITE, G, WHITE]);
      meters(P, 615, 646, 110, 136);
      rounds(P, 632, [152, 168]);
      P.btn(632, 190, 18, 10, {});
      P.btn(672, 190, 18, 10, {});
      rounds(P, 650, [212, 226]);
      column(P, 772, 110, 224, 11, ['#ff5d8f']);
      wheel(P, 772, 238, 8);
      usb(P, 772, 98);
      jacks(P, 690, 130);
      column(P, 94, 392, 432, 3, [WHITE]);
      column(P, 94, 560, 594, 3, [WHITE]);
      layer(P, 491, 0);
      layer(P, 772, 1);
    });

  specs['ah-s5000'] = sClass(1115.4, [[159, 410, 'ahproc'], [501, 752, 'ahmeters']],
    [110, 135, 161, 187, 220, 247, 273, 299, 332, 358, 384, 411, 501, 527, 552, 578, 611, 638, 664, 690, 780, 806, 832, 858, 892, 919, 944, 970],
    [G, G, G, G, R, R, Y, C, M, PU, PU, PU, G, G, G, G, G, G, G, G, G, G, G, G, R, O, Y, C],
    (P) => {
      column(P, 95, 114, 234, 8, [WHITE, G, WHITE, WHITE]);
      [120, 142, 164, 186].forEach((v) => rotary(P, 133, v, '#ff5d7a', 8));
      [[433, 118], [433, 140], [462, 126], [433, 164], [462, 168], [433, 186]].forEach(([u, v]) => rotary(P, u, v, '#ff5d7a', 8));
      [177, 193, 237, 253, 297, 312, 356, 373].forEach((u, i) => rotary(P, u, i % 2 ? 238 : 224, i % 2 ? '#d8f04a' : '#ff5d7a', 8));
      wheel(P, 453, 213);
      [[777, 118], [777, 140], [806, 126], [777, 164], [806, 168], [777, 186]].forEach(([u, v]) => rotary(P, u, v, '#38c8ee', 8));
      wheel(P, 796, 213);
      logo(P, 712, 224, 28);
      nameplate(P, 712, 242, 'S5000', 11);
      column(P, 859, 112, 196, 9, [WHITE, WHITE, G, WHITE]);
      meters(P, 889, 920, 110, 136);
      rounds(P, 912, [152, 172]);
      P.btn(912, 196, 18, 10, {});
      P.btn(956, 196, 18, 10, {});
      rounds(P, 912, [216, 232]);
      rounds(P, 956, [216, 232]);
      column(P, 1016, 110, 224, 11, ['#ff5d8f']);
      wheel(P, 1016, 238, 8);
      usb(P, 1016, 98);
      layer(P, 455, 0);
      layer(P, 736, 0);
      layer(P, 1016, 1);
    });

  specs['ah-s7000'] = sClass(1325.4, [[288, 540, 'ahproc'], [632, 883, 'ahmeters']],
    [97, 122, 148, 175, 208, 233, 260, 287, 320, 346, 373, 399, 488, 514, 540, 565, 600, 626, 651, 678, 712, 737, 764, 790, 880, 906, 932, 958, 991, 1018, 1043, 1069, 1104, 1129, 1155, 1182],
    [G, G, G, G, R, R, Y, C, M, PU, PU, PU, G, G, G, G, R, R, O, C, M, PU, PU, PU, G, G, G, G, R, R, Y, C, PU, PU, M, M],
    (P) => {
      column(P, 225, 114, 234, 8, [WHITE, G, WHITE, WHITE]);
      [120, 142, 164, 186].forEach((v) => rotary(P, 262, v, '#ff5d7a', 8));
      [[561, 118], [561, 140], [590, 126], [561, 164], [590, 168], [561, 186]].forEach(([u, v]) => rotary(P, u, v, '#ff5d7a', 8));
      [308, 323, 367, 384, 428, 444, 488, 503].forEach((u, i) => rotary(P, u, i % 2 ? 236 : 223, i % 2 ? '#d8f04a' : '#ff5d7a', 8));
      wheel(P, 585, 212);
      [[910, 118], [910, 140], [937, 126], [910, 164], [937, 168], [910, 186]].forEach(([u, v]) => rotary(P, u, v, '#38c8ee', 8));
      wheel(P, 927, 212);
      logo(P, 844, 224, 28);
      nameplate(P, 844, 242, 'S7000', 11);
      column(P, 990, 112, 196, 9, [WHITE, WHITE, G, WHITE]);
      meters(P, 1022, 1053, 110, 134);
      rounds(P, 1036, [152, 172]);
      P.btn(1036, 196, 18, 10, {});
      P.btn(1080, 196, 18, 10, {});
      rounds(P, 1036, [216, 232]);
      rounds(P, 1080, [216, 232]);
      column(P, 1226, 110, 218, 11, ['#ff5d8f']);
      wheel(P, 1226, 236, 8);
      usb(P, 1226, 98);
      layer(P, 444, 0);
      layer(P, 836, 0);
      layer(P, 1226, 1);
    });
  /* ------------------------------------------------------------------ SQ */

  const BLUE = '#2b8ff0';
  const press = (P, u, v, c, on, w = 12, h = 9, round) => P.btn(u, v, w, h, { c, lit: on, round });
  const jack = (P, u, v) => {
    P.dot(u, v, 7.4, '#0a0a0b');
    P.dot(u, v, 4.6, '#8a8e95');
    P.dot(u, v, 2.6, '#050506');
  };
  const gain = (P, u, v, r = 7.6) => P.knob(u, v, r, { body: '#c3c8d0', top: '#eceff2', ptr: '#30333a', h: 15 });
  // four little channel names in one dark window
  function names(P, u, v, w, from, cols) {
    P.plate(u - 2, v - 1.5, w + 4, 14.5, '#050608', 2);
    for (let k = 0; k < 4; k++) P.lcd(u + (w / 4) * k + 0.8, v, w / 4 - 1.6, 11.5, { bg: cols[(from + k) % cols.length], name: channel(from + k).name });
  }

  /*
   * SQ-5, -6 and -7 share one screen section and one channel design. S is the
   * left edge of the screen glass, L and R the outer key columns, ch the faders.
   */
  function sq(model, W, S, ch, master, L, R2, cols, extras) {
    function plan(P) {
      P.rect(12, 230, W - 24, 1.8, '#474b56');
      P.rect(12, 331, W - 24, 1.8, '#474b56');
      P.frame(S - 112, 95, 374, 134, 'rgba(52,196,206,0.6)', 1.3, 24);
      P.screen(S, 104, 154, 80, { style: 'ah', page: 'eq', bezel: 5, raise: 4, seed: W });
      for (let i = 0; i < 8; i++) press(P, S + 10 + i * 19.1, 203, i === 3 ? G : WHITE, i === 3);
      // touch and turn rotaries with their keys, left and right of the screen
      [[-67, 114], [-67, 139], [-55, 162], [-37, 183], [-22, 210], [220, 115], [220, 140], [208, 164], [175, 209]].forEach(([u, v]) => gain(P, S + u, v));
      [[-23, 117], [-92, 136], [-83, 160], [-65, 181], [198, 123], [245.5, 113], [245.5, 131], [245.5, 149], [236, 165], [245.5, 195]].forEach(([u, v]) => press(P, S + u, v, WHITE, lit(P, 0.3), 12, 9, true));
      column(P, S - 105, 180, 207, 3, [WHITE], 12, 8);
      [-105, -84, -64, 226, 246].forEach((u) => press(P, S + u, 220, WHITE, lit(P, 0.1), 12, 8));
      P.plate(S + 165, 110, 19, 48, '#060709', 2);
      P.meter(S + 168, 112, 4.4, 44, { segs: 12 });
      P.meter(S + 177, 112, 4.4, 44, { segs: 12 });
      press(P, S + 175, 177, WHITE, false, 14, 9);
      P.text(S + 204, 207, model, 13, '#f2f3f6', 'center', 800);
      usb(P, R2 - 7, 111);
      jack(P, R2 - 3, 133);
      gain(P, R2 - 1, 153, 7);
      [180, 193, 207, 220].forEach((v) => press(P, R2, v, BLUE, lit(P, 0.2), 12, 9, true));
      // name screens
      press(P, L, 257, WHITE, false, 14, 10, true);
      press(P, master, 257, WHITE, false, 14, 10, true);
      for (let g = 0; g * 4 < ch.length; g++) names(P, ch[g * 4] - 10, 252, ch[g * 4 + 3] - ch[g * 4] + 20, g * 4, cols);
      [291, 306, 321].forEach((v) => press(P, L, v, WHITE, lit(P, 0.12), 14, 9, true));
      [277, 291, 306, 321].forEach((v) => press(P, R2, v, BLUE, lit(P, 0.35), 12, 9, true));
      // three rows of keys and a fader per channel
      [...ch, master].forEach((u) => {
        press(P, u, 283, WHITE, lit(P, 0.12), 13, 10);
        press(P, u, 298.6, G, lit(P, 0.6), 13, 9, true);
        press(P, u, 313.6, lit(P, 0.15) ? R : WHITE, lit(P, 0.25), 11, 11, true);
        P.dot(u, 325, 1.8, lit(P, 0.5) ? O : '#4a4030');
        P.dot(u, 355.5, 2.5, '#7d818a');
        P.fader(u, 360, 119, { cap: '#cdd1d8', line: '#1c1d22', cw: 12, cl: 24 });
        P.dot(u, 483.5, 2.5, '#7d818a');
      });
      [348, 364, 379].forEach((v) => press(P, L, v, R, lit(P, 0.4), 14, 9, true));
      [409, 423, 438, 454, 469, 484].forEach((v, i) => press(P, L, v, i ? WHITE : G, !i, 13, 9, true));
      [349, 364, 378, 394].forEach((v) => press(P, R2, v, BLUE, lit(P, 0.35), 13, 9, true));
      [423, 438, 454, 469].forEach((v) => press(P, R2, v, WHITE, lit(P, 0.15), 13, 9, true));
      extras(P);
    }
    return {
      W, D: 514.9, H: 198,
      skin: { body: '#1a1b21', surface: '#20222a', plate: '#2c2f38', cheek: '#1d1f25', text: '#eef0f4', dim: '#9aa0ab', accent: '#34c4ce' },
      cheek: { t: 9, lift: 4, col: '#262931', metal: 0.25, rough: 0.5, trim: '#565d6c', trimW: 2.5, outline: [[58, 6], [3, 32], [0, 48], [6, 60], [16, 63], [186, 78], [284, 105], [423, 169], [424, 200], [442, 200], [498, 182], [505, 170], [505, 8]] },
      front: [[58, 8], [3, 34], [1, 46], [8, 57]],
      deck: [[16, 59], [186, 74], [284, 101], [423, 165]],
      cols: ['#20222a', '#22242d', '#20222a'],
      rear: [[424, 196], [442, 196], [496, 178], [502, 166], [502, 8]],
      rearD: 502, rearH: 150,
      plan,
      // the light bar under the lip of the rear ridge
      glows: [{ u0: 14, u1: W - 14, d: 422, h: 188, t: 4, w: 4, col: '#eef3ff' }, { u0: 12, u1: W - 12, d: 443, h: 196.5, t: 1.5, w: 2.5, col: '#70768a' }],
    };
  }
  const run = (starts, step) => starts.flatMap((u) => [0, 1, 2, 3].map((k) => u + k * step));
  const SQ_COLS = [G, G, G, G, G, G, G, G, G, G, G, G, G, G, PU, PU, M, M, C, C, G, G, G, G, Y, Y, B, B, R, R, PU, PU];

  specs['ah-sq5'] = sq('SQ-5', 440, 132, run([52.7, 136.8, 221, 305], 20), 390, 27, 413, SQ_COLS, () => {});

  specs['ah-sq6'] = sq('SQ-6', 638, 231, [68, 88, 108, 128, 152, 172, 192, 211, 236, 256, 275, 295, 320, 340, 360, 379, 404, 424, 443, 463, 486, 508, 527, 548], 573, 43, 596, SQ_COLS, (P) => {
    [105, 119, 133, 146].forEach((v) => press(P, 43, v, WHITE, lit(P, 0.2)));
    [63, 83].forEach((u) => press(P, u, 146, WHITE, lit(P, 0.2)));
    names(P, 31, 177, 78, 24, [R, PU, B, B]);
    [35, 58, 81, 104].forEach((u) => {
      gain(P, u, 205, 7);
      press(P, u, 220, G, lit(P, 0.45), 13, 9, true);
    });
    column(P, 548, 105, 220, 8, [WHITE], 13, 9);
  });

  specs['ah-sq7'] = sq('SQ-7', 804, 315.5, [...run([68.7, 153], 19.9), ...run([236.5, 320.7], 20), ...run([404, 488], 20), ...run([573, 656], 20)], 741, 39.5, 764, SQ_COLS, (P) => {
    [103, 170].forEach((v, row) => {
      names(P, 606, v, 76, 8 + row * 4, row ? [R, R, PU, PU] : [C, B, C, B]);
      [610, 633, 656, 679].forEach((u) => {
        gain(P, u, v + 31, 7);
        press(P, u, v + 44, G, lit(P, 0.4), 13, 9, true);
      });
    });
    column(P, 717, 106, 219, 8, [WHITE], 13, 9);
  });

  /* ------------------------------------------------------- Qu back panel */

  // XLR rows on a back face that slopes from (d0, h0) down to (d1, h1)
  const slopedBack = (d0, h0, d1, h1) => (shell, { Z, inner, lod }) => {
    const w = inner * 0.95, len = Math.hypot(d1 - d0, h0 - h1);
    kit.deck(shell, {
      width: w, z1: Z(d0), y1: h0, z2: Z(d1), y2: h1, wmm: w, lmm: len, lod, lift: 1.6,
      key: 'ahback' + Math.round(w) + 'x' + Math.round(len),
      layout: (P) => {
        P.rect(0, 0, w, len, '#26282e', 6);
        P.frame(1, 1, w - 2, len - 2, 'rgba(255,255,255,0.14)', 1, 6);
        [0.36, 0.68].forEach((f) => {
          for (let x = 30; x < w - 75; x += 27) {
            P.dot(x, len * f, 10.5, '#d0d4da');
            P.dot(x, len * f, 7, '#101114');
            [[-2.6, 1.4], [2.6, 1.4], [0, -2.8]].forEach(([a, b]) => P.dot(x + a, len * f + b, 1.2, '#b9bdc4'));
          }
        });
        P.rect(w - 62, len * 0.3, 40, len * 0.42, '#0e0f12', 4);
        P.screw(8, 8);
        P.screw(w - 8, 8);
        P.screw(8, len - 8);
        P.screw(w - 8, len - 8);
      },
    });
  };

  /* ---------------------------------------------------------- Qu classic */

  const QU_BLUE = '#1d9ad6';
  /*
   * Qu-16, -24 and -32: one flat sloped panel over open sides. Positions are
   * measured square on to the panel, v running down the slope from the back.
   */
  function quClassic(model, W, o) {
    function draw(P) {
      [8.5, W - 8.5].forEach((u) => [26, 131, 236, 341, 446].forEach((v) => P.screw(u, v)));
      const [su, sv, sw, sh] = o.screen;
      const fx = Math.max(13, o.kx[0] - 24);
      P.frame(fx, 46, o.frameEnd - fx, 108, QU_BLUE, 1.4, 6);
      P.screen(su, sv, sw, sh, { style: 'ah', page: 'channels', n: 8, bezel: 4, raise: 4, seed: W });
      // the knob block that stands in for a channel strip
      press(P, o.kx[0], 62, WHITE, false, 14, 9);
      gain(P, o.kx[0], 86, 8.2);
      gain(P, o.kx[0], 123, 8.2);
      o.kx.slice(1).forEach((u) => [66, 94, 123].forEach((v) => gain(P, u, v, 8.2)));
      o.two.forEach((u) => {
        gain(P, u, 80, 8.2);
        press(P, u, 100, WHITE, lit(P, 0.4), 13, 8, true);
      });
      [...o.ovals].forEach((u) => press(P, u, 142, WHITE, lit(P, 0.3), 13, 8, true));
      gain(P, o.rot, 142, 8);
      [-12, -7.6, -3.4, 0.8, 5, 9.2].forEach((a) => P.dot(o.rot + a, 127, 1.7, a < 0 ? '#3be06a' : O));
      o.soft.forEach(([u, v, w]) => press(P, u, v, WHITE, lit(P, 0.2), w || 12, 9, !w));
      o.spin.forEach(([u, v]) => gain(P, u, v, 8.6));
      column(P, o.col, 62, 142, 6, [WHITE], 12, 9);
      P.plate(o.meters - 4, 54, 19, 62, '#060709', 2);
      P.meter(o.meters - 1.5, 57, 4.4, 56, { segs: 12 });
      P.meter(o.meters + 8, 57, 4.4, 56, { segs: 12 });
      P.dot(o.io - 2, 57, 3, '#0a0a0b');
      usb(P, o.io, 77);
      jack(P, o.io + 3.5, 102);
      gain(P, o.io + 5, 122, 7);
      gain(P, o.io + 5, 142, 7);
      press(P, o.key2, 142, WHITE, false, 12, 9);
      P.text(o.name, 36, model, 15, '#f2f3f6', 'center', 800);
      if (o.ledge) {
        const [u0, u1] = o.ledge;
        P.slab(u0, 144, u1 - u0, 9, 7, '#2b2e35');
      }
      // channels: key, two round keys, meter lights, magnetic name strip, fader
      const strip = (u0, u1) => {
        P.rect(u0 - 9, 156.4, u1 - u0 + 18, 1.3, QU_BLUE);
        P.rect(u0 - 10, 231, u1 - u0 + 20, 35, '#10131a', 2);
        P.rect(u0 - 9, 241, u1 - u0 + 18, 19, '#1b6fae', 1);
      };
      o.groups.forEach(([a, b]) => strip(o.ch[a], o.ch[b]));
      strip(o.master, o.master);
      [...o.ch, o.master].forEach((u, i) => {
        const main = i === o.ch.length;
        press(P, u, 168, WHITE, lit(P, 0.45), 12, 10);
        press(P, u, 188, G, lit(P, 0.6), 13, 9, true);
        press(P, u, 203, lit(P, 0.14) ? R : WHITE, lit(P, 0.3), 11, 11, true);
        [215, 220.5, 226].forEach((v, k) => P.dot(u, v, 1.7, lit(P, 0.45 - k * 0.12) ? (k === 2 ? R : G) : '#3a3d45'));
        const c = main ? { name: 'LR' } : channel(i);
        P.text(u, 250.5, c.name, Math.min(7, 30 / Math.max(4, c.name.length)), '#f4f8ff', 'center', 700);
        P.dot(u, 274, 2.6, '#7d818a');
        P.fader(u, 284, 113, { cap: main ? '#e8473c' : '#d4d8de', line: '#1c1d22', cw: 12, cl: 25 });
        P.dot(u, 408, 2.6, '#7d818a');
      });
      press(P, o.master, 250, R, false, 14, 9, true);
      [180, 196, 237, 264].forEach((v, i) => press(P, o.left, v, i > 1 ? B : WHITE, i === 2, 14, 9, true));
      o.right.forEach((u) => (u.v || [168, 186, 203.5, 222, 240]).forEach((v) => press(P, u.u, v, WHITE, lit(P, 0.2), 13, 9)));
      o.bottom.forEach(([u, list]) => list.forEach((v, i) => press(P, u, v, i % 4 === 0 ? BLUE : WHITE, i % 4 === 0 || lit(P, 0.1), 13, 8, true)));
    }
    return {
      W, D: 496, H: 186,
      skin: { body: '#17181c', surface: '#1b1c21', plate: '#262931', cheek: '#141519', text: '#f0f1f4', dim: '#9aa0ab', accent: QU_BLUE },
      cheek: { t: 8, lift: 4, col: '#24262d', metal: 0.25, rough: 0.5, trim: '#565d6c', trimW: 2.5, outline: [[58, 4], [6, 8], [0, 18], [4, 31], [430, 190], [441, 189], [497, 40], [493, 30], [469, 9], [432, 7], [372, 5], [362, 18], [442, 62], [442, 132], [404, 141]] },
      front: [[58, 4], [6, 8], [0, 18]],
      deck: [[6, 30], [430, 186]],
      rear: [[440, 185], [495, 38], [492, 30], [468, 10], [432, 8], [372, 6], [362, 18], [442, 62], [442, 132], [404, 141]],
      rearH: 1,
      layouts: [(P, sp) => {
        P.surface(sp.skin.surface);
        P.plan(-sp.cheek.t, -4, 1, 1, draw);
      }],
      extra: slopedBack(441, 184, 493, 42),
    };
  }
  const step = (u0, n, d = 20) => Array.from({ length: n }, (_, i) => u0 + i * d);

  specs['ah-qu16'] = quClassic('Qu-16', 440, {
    screen: [219, 62, 109, 65], kx: [25, 53, 81.5, 110, 137], two: [167.5, 195.5], ovals: [25, 96, 163.5], rot: 193, frameEnd: 352,
    soft: [[227, 142, 12], [247, 142], [266, 142], [287, 142]], spin: [[317, 142]], col: 346.5, meters: 371, io: 401, key2: 377, name: 300, ledge: null,
    ch: step(46.5, 16), groups: [[0, 15]], master: 377, left: 25, right: [{ u: 407, v: [168, 186, 203.5, 222] }],
    bottom: [[407, [283, 298, 321, 336, 350.5, 365.5, 380.5, 395, 410]]],
  });
  specs['ah-qu24'] = quClassic('Qu-24', 632, {
    screen: [410.5, 62, 110, 66], kx: [217, 245, 273, 301, 329], two: [359, 387], ovals: [217, 287, 355], rot: 384, frameEnd: 546,
    soft: [[418, 142, 12], [438, 142], [458, 142], [478, 142]], spin: [[508, 142]], col: 538.5, meters: 563, io: 593, key2: 569, name: 92, ledge: [14, 202],
    ch: step(48, 24), groups: [[0, 23]], master: 538.5, left: 27, right: [{ u: 569 }, { u: 598 }],
    bottom: [[569, [296, 311, 326, 341, 356, 371, 386]], [600, [296, 311, 326, 341, 371, 386]]],
  });
  specs['ah-qu32'] = quClassic('Qu-32', 849, {
    screen: [501, 58, 154, 93], kx: [278, 306, 334, 362, 390], two: [420, 448], ovals: [278, 348, 416], rot: 445, frameEnd: 728,
    soft: [[481, 142, 12], [715, 69], [715, 87], [715, 104]], spin: [[715, 142]], col: 685, meters: 769.5, io: 799, key2: 775, name: 115, ledge: [30, 218],
    ch: [64.5, 234, 404.5, 574].flatMap((u) => step(u, 8)), groups: [[0, 7], [8, 15], [16, 23], [24, 31]], master: 744.5, left: 44, right: [{ u: 775 }, { u: 805 }],
    bottom: [[775, [295.5, 310, 325.5, 340.5, 355, 370.5, 385]], [805, [295.5, 310, 325.5, 340.5, 370.5, 385, 400.5, 415]]],
  });

  /* ------------------------------------------------------------ Qu-5/6/7 */

  /*
   * The newer Qu: the same sloped wedge, a fixed screen module (S is the left
   * edge of its glass) and name screens over every four channels.
   */
  function quNew(model, W, S, groups, L, R2, master, c0) {
    const ch = Array.from({ length: groups }, (_, g) => step(c0 + g * 84.6, 4)).flat();
    function draw(P) {
      const line = 'rgba(214,220,232,0.5)';
      [8.5, W - 8.5].forEach((u) => [26, 131, 236, 341, 446].forEach((v) => P.screw(u, v)));
      P.frame(S - 196, 28, 400, 150, line, 1.3, 16);
      P.screen(S, 43, 154, 86, { style: 'ah', page: 'eq', bezel: 5, raise: 4, seed: W });
      column(P, S - 25, 48, 123, 6, [WHITE], 12, 9);
      press(P, S + 178.5, 48, G, true, 14, 10, true);
      P.plate(S + 168, 57, 21, 50, '#060709', 2);
      P.meter(S + 171, 60, 4.4, 45, { segs: 12 });
      P.meter(S + 182, 60, 4.4, 45, { segs: 12 });
      press(P, S + 178.5, 123, WHITE, false, 12, 9);
      step(S + 7.5, 8, 19.9).forEach((u, i) => press(P, u, 157, i === 1 ? C : WHITE, i === 1, 11, 11, true));
      wheel(P, S + 178.5, 157, 11);
      gain(P, S - 25, 157, 8.4);
      [-31, -25, -19].forEach((a) => P.dot(S + a, 142, 1.6, '#8d929c'));
      [-155, -120.5, -86, -126].forEach((u, i) => press(P, S + u, i === 3 ? 85 : 43, WHITE, lit(P, 0.3), 8.5, 8.5, true));
      [-178, -143.5, -108, -73].forEach((u) => [58, 101, 128.5, 157].forEach((v) => gain(P, S + u, v, 8.4)));
      P.text(W - 70, 36, model, 15, '#f2f3f6', 'center', 800);
      usb(P, R2 + 1, 40);
      jack(P, R2 + 5, 61);
      gain(P, R2 + 6, 81, 7);
      [[111, 126.5, 141.5, 156.5], [188, 203, 218, 233, 248.5, 263.5], [294, 309, 324, 339, 354, 369]].forEach((set, k) => set.forEach((v) => press(P, R2, v, k === 2 ? B : WHITE, lit(P, k === 2 ? 0.45 : 0.15), 13, 8, true)));
      [404, 419].forEach((v) => press(P, R2, v, WHITE, false, 13, 8));
      press(P, L, 200.5, WHITE, false, 13, 9, true);
      press(P, master, 200.5, WHITE, false, 13, 9, true);
      [231.5, 246.5, 261].forEach((v, i) => press(P, L, v, i ? WHITE : G, !i, 13, 9, true));
      [294, 309, 324].forEach((v) => press(P, L, v, R, lit(P, 0.4), 11, 11, true));
      [349.5, 374, 389, 404, 419].forEach((v, i) => press(P, L, v, WHITE, i === 1, 13, 8, true));
      const tint = [G, G, C, B, PU, M, O, Y];
      for (let g = 0; g < groups; g++) names(P, ch[g * 4] - 10.5, 195, ch[g * 4 + 3] - ch[g * 4] + 21, g * 4, [tint[g]]);
      [...ch, master].forEach((u) => {
        press(P, u, 223, WHITE, lit(P, 0.15), 12, 9);
        press(P, u, 238, G, lit(P, 0.55), 12, 8, true);
        press(P, u, 253.5, lit(P, 0.15) ? R : WHITE, lit(P, 0.25), 11, 11, true);
        P.dot(u, 264, 1.6, lit(P, 0.5) ? G : '#3a3d45');
        P.dot(u, 269, 1.6, lit(P, 0.12) ? R : '#3a3d45');
        P.dot(u, 296, 2.6, '#7d818a');
        P.fader(u, 300, 112, { cap: '#cdd1d8', line: '#1c1d22', cw: 11.5, cl: 24 });
        P.dot(u, 416, 2.6, '#7d818a');
      });
    }
    return {
      W, D: 476, H: 213,
      skin: { body: '#202228', surface: '#24262d', plate: '#31343d', cheek: '#2b2e36', text: '#f0f1f4', dim: '#9aa0ab', accent: C },
      cheek: { t: 10, lift: 4, col: '#2b2e36', metal: 0.35, rough: 0.45, trim: '#aab0ba', trimW: 3, outline: [[59, 3], [12, 3], [0, 14], [5, 35], [404, 210], [414, 215], [425, 209], [478, 12], [471, 3], [423, 2], [363, 122], [345, 118]] },
      front: [[59, 3], [12, 3], [1, 14]],
      deck: [[5, 32], [404, 207]],
      rear: [[414, 212], [424, 206], [476, 12], [470, 4], [423, 3], [363, 121], [345, 117]],
      rearH: 1,
      layouts: [(P, sp) => {
        P.surface(sp.skin.surface);
        P.plan(-sp.cheek.t, -16, 1, 1, draw);
      }],
      extra: slopedBack(424, 205, 475, 14),
    };
  }
  specs['ah-qu5'] = quNew('Qu-5', 440, 206, 4, 28, 412, 388.5, 51.7);
  specs['ah-qu6'] = quNew('Qu-6', 609, 290, 6, 27.5, 580.5, 557, 51);
  specs['ah-qu7'] = quNew('Qu-7', 800, 386, 8, 39, 761, 738, 62.3);
})();
