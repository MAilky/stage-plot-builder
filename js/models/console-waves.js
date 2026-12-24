/*
 * Waves LV1 Classic, traced from the maker's straight-on picture of the fader
 * deck and measured side profile (see consoles.js). Original artwork, no logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.consoleKit) return;
  const T = window.THREE;
  const kit = S.consoleKit;
  const { add, std } = S.util;
  const PI = Math.PI;

  const LV1 = { body: '#26282d', surface: '#1a1b1f', plate: '#23252b', cheek: '#1c1d21', text: '#e4e7ec', dim: '#8d93a0', accent: '#22b8e8' };
  const lit = (P, p) => P.r() < p;

  // fader strip centres in the pixels of the deck picture
  const X = [181, 238, 295, 352, 410, 468, 526, 584, 642, 699, 757, 815, 873, 930, 988, 1046];
  const LAMPS = ['#ff9ed0', '#ff9ed0', '#ff9ed0', '#c9ffc0', '#c9ffc0', '#c9ffc0', '#c9ffc0', '#8a6cff', '#5a55e0', '#8a5cff', '#7a68ff', '#ffd29a', '#ffd29a', '#ff8fe0', '#6a5cff', '#6a5cff'];
  const CAP = { cap: '#cdd1d8', line: '#202329', cw: 30, cl: 66, tick: 'rgba(236,239,245,0.7)' };

  // a square key with a coloured outline, lit ones glow all over
  function tile(P, x, y, w, h, col, on, label) {
    P.rect(x - w / 2, y - h / 2, w, h, col, 4);
    P.rect(x - w / 2 + 2.4, y - h / 2 + 2.4, w - 4.8, h - 4.8, on ? col : '#1d1f25', 2.5);
    if (label) P.text(x, y + 0.5, label, Math.min(h * 0.52, (w * 1.5) / Math.max(3, label.length)), on ? '#0d0e12' : '#e8eaf0', 'center', 700);
  }
  function triangle(P, x, y) {
    const c = P.c;
    c.fillStyle = '#e8eaf0';
    c.beginPath();
    c.moveTo(x - 6, y - 3);
    c.lineTo(x + 6, y - 3);
    c.lineTo(x, y + 4);
    c.closePath();
    c.fill();
  }
  const encoder = (P, x, y, ring) => P.knob(x, y, 17, { h: 58, body: '#0d0e11', top: '#2c2f36', ptr: '#c9ced6', ring, scale: false });

  function deck(P) {
    // the user keys and their bracket
    P.line(176, 15, 588, 15, 'rgba(232,234,240,0.7)', 1.6);
    P.line(638, 15, 1175, 15, 'rgba(232,234,240,0.7)', 1.6);
    P.line(1175, 15, 1175, 28, 'rgba(232,234,240,0.7)', 1.6);
    P.text(613, 16, 'USER', 13, '#e8eaf0', 'center', 700);
    X.forEach((x, i) => {
      P.text(x - 4, 31, String(i + 1), 12, '#cfd3da', 'center', 700);
      P.btn(x - 2, 52, 47, 19, { c: LAMPS[i], lit: true });
      triangle(P, x - 2, 70);
    });
    tile(P, 1110, 52, 46, 20, '#3550c8', false, 'USER');
    P.text(1145, 44, 'USER KEYS', 10, '#e8eaf0', 'left', 700);
    P.text(1145, 60, 'CH SELECT', 10, '#e8eaf0', 'left', 700);
    // the row of little displays
    P.rect(150, 85, 986, 84, '#030406', 4);
    [...X, 1108].forEach((x, i) => {
      const main = i === 16;
      P.rect(x - 23, 89, 45, 74, '#3c404b', 2);
      P.rect(x - 23, 89, 45, 5, main ? '#3c404b' : '#dfe3ea');
      P.text(x - 19, 116, main ? 'LR' : 'Chn' + (i + 1), 12, '#ffffff', 'left', 700);
      P.rect(x - 20, 127, 39, 1.6, 'rgba(255,255,255,0.55)');
      P.text(x - 19, 139, main ? 'HPFreq' : 'Pan', 10, '#d7dbe4', 'left', 600);
      P.text(x - 19, 154, main ? '120' : '0.0', 10, '#d7dbe4', 'left', 600);
      P.rect(x + 15, 160 - (lit(P, 0.5) ? 36 : 22), 4, 22, '#eef1f6');
    });
    // encoders, solo and mute
    [...X, 1108].forEach((x, i) => {
      if (i < 16) encoder(P, x - 2, 202, i % 3 ? '#2f9fd8' : '#d8406a');
      else encoder(P, x, 202);
      tile(P, x, 243, 46, 19, '#b9b4d8', false, 'SOLO');
      const on = i === 10 || i === 15 || lit(P, 0.08);
      tile(P, x, 278, 46, 19, '#ff6468', on, 'MUTE');
    });
    P.rect(1124, 188, 114, 28, '#e9e9f0', 13);
    P.text(1185, 203, 'TOUCH & TURN', 11, '#15161a', 'center', 800);
    // marks at the left of the rows
    [[202, 'list'], [243, 'phones'], [278, 'mute']].forEach(([y, k]) => {
      if (k === 'list') [-6, 0, 6].forEach((d) => P.rect(84, y + d - 1.5, 16, 3, '#e8eaf0'));
      else if (k === 'phones') {
        P.arc(91, y + 1, 8, '#e8eaf0', 2.4, PI, 2 * PI);
        P.rect(82, y, 5, 9, '#e8eaf0', 2);
        P.rect(95, y, 5, 9, '#e8eaf0', 2);
      } else {
        P.rect(82, y - 4, 6, 8, '#e8eaf0');
        P.line(88, y - 4, 95, y - 9, '#e8eaf0', 2.4);
        P.line(88, y + 4, 95, y + 9, '#e8eaf0', 2.4);
        P.line(95, y - 9, 95, y + 9, '#e8eaf0', 2.4);
        P.line(83, y - 9, 99, y + 8, '#e8eaf0', 2);
      }
      P.rect(113, y - 1, 30, 2, 'rgba(232,234,240,0.6)');
    });
    // strip rules, the master ground and the fader scales
    for (let i = 0; i < 17; i++) {
      const x = 152 + i * 57.6 + (i > 8 ? 0.4 : 0);
      P.rect(x + (i === 8 ? -1.5 : -0.7), 186, i === 8 ? 3 : 1.4, 478, i === 8 ? 'rgba(236,239,245,0.75)' : 'rgba(236,239,245,0.34)');
    }
    P.rect(1077, 232, 58, 480, 'rgba(176,184,200,0.34)', 3);
    [...X, 1108].forEach((x, i) => {
      P.dot(x, 334, 4, '#050506');
      P.dot(x, 631, 4, '#050506');
      P.fader(x, 340, 284, { ...CAP, pos: i === 16 ? 0.52 : undefined });
      [['10', 359], ['5', 389], ['0', 419], ['5', 448], ['10', 477], ['20', 507], ['30', 536], ['50', 581], ['60', 594], ['∞', 607]].forEach(([t, y]) => {
        P.rect(x - 14, y, 8, 1.2, 'rgba(236,239,245,0.75)');
        P.text(x + 17, y + 0.5, t, 8, '#cfd3da', 'center', 600);
      });
    });
    P.text(1103, 691, 'MASTER', 10, '#e8eaf0', 'center', 700);
    // wrist bars and the name
    P.rect(165, 684, 440, 20, '#4a4d55', 9);
    P.rect(621, 684, 441, 20, '#4a4d55', 9);
    P.text(72, 664, 'LV1', 46, '#f4f5f8', 'left', 800);
    P.text(76, 692, 'CLASSIC', 17, '#e8eaf0', 'left', 600);
    // the round key and the two columns of keys
    P.knob(1182, 261, 20, { h: 12, body: '#8f949d', top: '#1b1d22', ptr: '#e8eaf0', ang: 0 });
    [-7, 0, 7].forEach((d) => P.rect(1152, 302 + d - 1.5, 16, 3, '#cfd3da'));
    [-7, 0, 7].forEach((d) => P.rect(1194, 302 + d - 1.5, 16, 3, '#cfd3da'));
    P.rect(1183, 332, 54, 104, 'rgba(96,170,220,0.45)', 5);
    P.rect(1183, 505, 50, 101, 'rgba(120,126,140,0.3)', 5);
    [348, 383, 417, 451, 485, 519, 553, 587].forEach((y, i) => tile(P, 1160, y, 29, 29, i ? '#4a62d8' : '#e8ecff', false, String(i + 1)));
    [[348, 'PAN', '#8a7ae8'], [383, 'GAIN', '#c4ffd0', true], [417, 'EDIT', '#ff9ab0'], [451, '1', '#4a62d8'], [485, '2', '#4a62d8'], [519, 'CSTM', '#e08ae8'], [553, 'SPILL', '#8fe0a0'], [587, 'FLIP', '#c4ffd0']].forEach(([y, t, col, on]) => tile(P, 1201, y, 29, 29, col, !!on, t));
  }

  const scale = 1 / 2.448;
  const x0 = -46.66, y0 = -548.6;

  // round speaker grilles in the sides, the front knob and the jack, the feet
  let grille = null;
  function grilleMat() {
    if (grille) return grille;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#2a2c31';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#060607';
    for (let y = 10, row = 0; y < 256; y += 12, row++)
      for (let x = 10 + (row % 2) * 6; x < 256; x += 12) {
        if (Math.hypot(x - 128, y - 128) > 118) continue;
        c.beginPath();
        c.ellipse(x, y, 3.2, 5, PI / 5, 0, 2 * PI);
        c.fill();
      }
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.userData = { shared: true };
    grille = new T.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.35 });
    grille.userData.shared = true;
    S.shared.add(grille);
    return grille;
  }
  function extra(shell, { Z, inner }) {
    const metal = std('#8b9099', 0.3, 0.8, { key: 'lv1Metal' });
    const rubber = std('#0b0b0c', 0.9, 0.05, { key: 'lv1Foot' });
    [-1, 1].forEach((sx) => {
      const g = add(shell, new T.CircleGeometry(63, 40), grilleMat(), sx * (inner / 2 + 1.2), 88, Z(491));
      g.rotation.y = (sx * PI) / 2;
      [60, 525].forEach((d) => add(shell, new T.CylinderGeometry(17, 19, 15, 20), rubber, sx * 214, 7.5, Z(d)));
    });
    const knob = add(shell, new T.CylinderGeometry(9, 9, 10, 20), metal, 146, 35, Z(34) + 5);
    knob.rotation.x = PI / 2;
    add(shell, new T.TorusGeometry(8, 2.6, 8, 20), metal, 204, 35, Z(34) + 1.5);
    add(shell, new T.CircleGeometry(6, 16), rubber, 204, 35, Z(34) + 1);
  }

  kit.specs['w-lv1'] = {
    W: 561, D: 561, H: 402, skin: LV1,
    front: [[34, 14], [34, 55], [4, 58], [0, 70], [3, 81], [13, 85]],
    deck: [[38, 86], [372, 108]],
    rear: [[398, 98], [538, 345], [561, 317], [561, 14]],
    rearD: 561, rearH: 290,
    cheek: { t: 24, col: '#1d1e22', metal: 0.12, rough: 0.78, outline: [[0, 66], [3, 82], [11, 92], [40, 96], [345, 117], [378, 116], [398, 100], [345, 88], [40, 57], [4, 58]] },
    plan: (P) => P.plan(-x0 * scale, -y0 * scale, scale, scale, deck),
    pods: [{ d: 370, h: 108, w: 561, ht: 337, tilt: 60, t: 30, bezel: 24, col: '#1d1e22', screen: { style: 'waves', page: 'lv1' } }],
    extra,
  };
})();
