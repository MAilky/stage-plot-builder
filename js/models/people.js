/*
 * Performers: adult men, women and non-binary people in stage clothes, standing,
 * seated or in a wheelchair, holding or playing their instrument and facing the
 * audience (+z). The figures come from people-body.js; instruments are the same
 * models the equipment lists use. SP.performers holds the choices the "Create
 * performer" window offers. Original artwork: no real people, no brand logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S || !S.people) return;
  const T = window.THREE;
  const P = S.people;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, rbox, M } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const I = P.bones;

  /* ------------------------------------------------------------- choices */

  const SEXES = [['m', 'Man'], ['f', 'Woman'], ['n', 'Non-binary']];
  const BUILDS = [['avg', 'Average'], ['slim', 'Slim'], ['ath', 'Athletic'], ['big', 'Larger'], ['old', 'Older']];
  const SKINS = ['#f3d3bd', '#e6b795', '#c99069', '#a56c47', '#7c4d31', '#53301e'];
  // ready-made faces for the performer window: features, skin, hair and eyes
  // that go together, across a spread of backgrounds
  const LOOKS = [
    ['fair', 'Fair', { face: 'eu', skin: '#f3d3bd', hairCol: '#c59d5f', eyes: '#4a6b8a' }],
    ['light', 'Light', { face: 'eu', skin: '#e6b795', hairCol: '#3b2a1c', eyes: '#4a2e1c' }],
    ['golden', 'Light warm', { face: 'ea', skin: '#e8bc98', hairCol: '#15110e', eyes: '#24160d' }],
    ['tan', 'Warm tan', { face: 'sea', skin: '#c99069', hairCol: '#15110e', eyes: '#24160d' }],
    ['olive', 'Olive', { face: 'med', skin: '#bd8560', hairCol: '#2a1b12', eyes: '#4a2e1c' }],
    ['brown', 'Brown', { face: 'sa', skin: '#a06a45', hairCol: '#15110e', eyes: '#24160d' }],
    ['dark', 'Dark brown', { face: 'af', skin: '#7c4d31', hairCol: '#15110e', eyes: '#24160d' }],
    ['deep', 'Deep', { face: 'af', skin: '#53301e', hairCol: '#15110e', eyes: '#24160d' }],
  ];
  const HAIR_COLS = [['#15110e', 'Black'], ['#3b2a1c', 'Dark brown'], ['#6b4a2b', 'Brown'], ['#7d3b1c', 'Auburn'], ['#b0581f', 'Ginger'], ['#c59d5f', 'Blonde'], ['#9f9a92', 'Grey'], ['#dedbd5', 'White'], ['#2d4f8a', 'Blue'], ['#b23a78', 'Pink']];
  const CLOTH_COLS = ['#17171a', '#4a4d55', '#e9e6e0', '#7a1f2b', '#b8432b', '#c9932e', '#2f5d3a', '#1d5358', '#2b4a7a', '#22304a', '#4b2b5c', '#a94d6e', '#6e5637'];
  const TOPS = [['tee', 'T-shirt'], ['long', 'Long sleeve'], ['tank', 'Vest top'], ['shirt', 'Shirt'], ['blouse', 'Blouse'], ['hoodie', 'Hoodie'], ['jacket', 'Leather jacket'], ['denim', 'Denim jacket'], ['suit', 'Suit jacket'], ['waistcoat', 'Waistcoat'], ['dresstop', 'Dress top']];
  const BOTTOMS = [['jeans', 'Jeans'], ['trousers', 'Trousers'], ['cargo', 'Cargo trousers'], ['leggings', 'Leggings'], ['shorts', 'Shorts'], ['skirt', 'Skirt'], ['longskirt', 'Long skirt'], ['kilt', 'Kilt']];
  const SHOES = [['trainers', 'Trainers'], ['boots', 'Boots'], ['smart', 'Smart shoes']];
  const HATS = [['', 'No hat'], ['cap', 'Cap'], ['beanie', 'Beanie'], ['bonnet', 'Highland bonnet']];
  const BEARDS = [['', 'Clean shaven'], ['stubble', 'Stubble'], ['short', 'Short beard'], ['full', 'Full beard']];
  const INSTRUMENTS = [
    ['none', 'No instrument'], ['vocal', 'Singer with mic'], ['electric', 'Electric guitar'], ['acoustic', 'Acoustic guitar'], ['bass', 'Bass guitar'], ['upright', 'Double bass'], ['keys', 'Keyboard'],
    ['drums', 'Drum kit'], ['sticks', 'Drummer, no kit'], ['perc', 'Congas'], ['violin', 'Violin'], ['cello', 'Cello'], ['trumpet', 'Trumpet'], ['trombone', 'Trombone'], ['sax', 'Saxophone'],
    ['mandolin', 'Mandolin'], ['banjo', 'Banjo'], ['reso', 'Resonator guitar'], ['accordion', 'Accordion'], ['pipes', 'Bagpipes'], ['hurdy', 'Hurdy-gurdy'], ['dulcimer', 'Dulcimer'], ['conductor', 'Conductor'], ['dj', 'DJ'],
    ['viola', 'Viola'], ['flute', 'Flute'], ['oboe', 'Oboe'], ['clarinet', 'Clarinet'], ['bassoon', 'Bassoon'], ['horn', 'French horn'], ['tuba', 'Tuba'], ['euph', 'Euphonium'], ['baritone', 'Baritone horn'], ['thorn', 'Tenor horn'],
    ['harp', 'Harp'], ['mallets', 'Percussionist'], ['pianist', 'Pianist'], ['choir', 'Choir singer'],
  ];
  const STANCES = [['stand', 'Standing'], ['sit', 'Seated'], ['wheels', 'Wheelchair']];
  const MOVES = [['relaxed', 'Relaxed'], ['hips', 'Hands on hips'], ['folded', 'Arms folded'], ['behind', 'Hands behind back'], ['wave', 'Waving'], ['dance', 'Dancing']];
  const GUITARS = [['strat', 'Double cutaway'], ['tele', 'Single cutaway, flat'], ['lespaul', 'Single cutaway, carved']];
  const BASSES = [['pbass', 'Split pickup'], ['jbass', 'Two pickup']];
  const WHEELS = ['stand', 'sit', 'wheels'];
  const STANCES_FOR = {
    upright: ['stand'], drums: ['sit'], sticks: ['sit'], perc: ['stand', 'wheels'], cello: ['sit', 'wheels'], pipes: ['stand', 'wheels'],
    hurdy: ['sit', 'wheels'], dulcimer: ['sit', 'wheels'], conductor: ['stand', 'wheels'], dj: ['stand', 'wheels'],
    harp: ['sit'], mallets: ['stand', 'wheels'], pianist: ['sit', 'wheels'], choir: ['stand', 'sit', 'wheels'],
  };
  const stancesFor = (inst) => STANCES_FOR[inst] || WHEELS;
  const movesFor = (inst, stance) => {
    if (inst === 'none') return stance === 'stand' ? MOVES.map((m) => m[0]) : ['relaxed', 'folded', 'wave'];
    if (inst === 'vocal') return stance === 'stand' ? ['relaxed', 'wave', 'hips', 'dance'] : ['relaxed', 'wave'];
    return [];
  };

  // the old library item each choice is stored as, so inputs and mixes still work
  const REFS = {
    vocal: 'p-vocal', electric: 'p-guitar', acoustic: 'g-acoustic-guitarist-standing-male-female', bass: 'p-bass', upright: 'g-upright-bassist-2-styles', keys: 'p-keys',
    drums: 'g-drummer-2-styles', sticks: 'p-drums', perc: 'g-percussionist-female-male-2', violin: 'g-violinist', cello: 'g-cellist', trumpet: 'g-trumpet-player',
    trombone: 'g-trombonist', sax: 'g-saxophonist-soprano-tenor-baritone', mandolin: 'g-mandolin-player', banjo: 'g-banjo-player', reso: 'g-resonator-guitar-player',
    accordion: 'g-accordionist', pipes: 'g-piper', hurdy: 'g-hurdy-gurdy-player', dulcimer: 'g-dulcimer-player', conductor: 'g-conductor-with-podium', dj: 'p-dj',
    viola: 'orch-p-viola', flute: 'orch-p-flute', oboe: 'orch-p-oboe', clarinet: 'orch-p-clarinet', bassoon: 'orch-p-bassoon', horn: 'orch-p-horn', tuba: 'orch-p-tuba', euph: 'orch-p-euph', baritone: 'orch-p-baritone', thorn: 'orch-p-thorn',
    harp: 'orch-p-harp', mallets: 'orch-p-mallets', pianist: 'orch-p-pianist', choir: 'orch-p-choir',
  };
  const LABELS = {
    none: '', vocal: 'Vocals', electric: 'Guitar', acoustic: 'Acoustic guitar', bass: 'Bass', upright: 'Double bass', keys: 'Keys', drums: 'Drums', sticks: 'Drummer',
    perc: 'Percussion', violin: 'Violin', cello: 'Cello', trumpet: 'Trumpet', trombone: 'Trombone', sax: 'Sax', mandolin: 'Mandolin', banjo: 'Banjo', reso: 'Resonator',
    accordion: 'Accordion', pipes: 'Piper', hurdy: 'Hurdy-gurdy', dulcimer: 'Dulcimer', conductor: 'Conductor', dj: 'DJ',
    viola: 'Viola', flute: 'Flute', oboe: 'Oboe', clarinet: 'Clarinet', bassoon: 'Bassoon', horn: 'French horn', tuba: 'Tuba', euph: 'Euphonium', baritone: 'Baritone', thorn: 'Tenor horn',
    harp: 'Harp', mallets: 'Percussion', pianist: 'Piano', choir: 'Choir',
  };
  const sexName = (s) => (s === 'f' ? 'Woman' : s === 'n' ? 'Person' : 'Man');
  const refFor = (c) => {
    if (c.inst === 'none') return c.sex === 'f' ? 'g-woman-1-4' : c.sex === 'n' ? 'g-generic-person-marker' : 'g-man-1-3';
    if (c.inst === 'acoustic' && c.stance !== 'stand') return 'g-acoustic-guitarist-seated-male-female';
    if (c.inst === 'keys' && c.stance === 'sit') return 'g-keyboardist-seated-male-2-female';
    return REFS[c.inst];
  };
  const labelFor = (c) => LABELS[c.inst] || (c.stance === 'wheels' ? sexName(c.sex) + ' in wheelchair' : sexName(c.sex));

  // real footprint of each choice, in inches, and the height that means life size
  const FOOT = {
    none: { stand: [26, 18], sit: [24, 30], wheels: [28, 36] },
    vocal: { stand: [28, 24], sit: [26, 30], wheels: [28, 36] },
    electric: { stand: [42, 22], sit: [42, 32], wheels: [44, 36] },
    acoustic: { stand: [42, 24], sit: [42, 34], wheels: [44, 38] },
    bass: { stand: [50, 24], sit: [50, 34], wheels: [52, 38] },
    upright: { stand: [38, 36] },
    keys: { stand: [54, 30], sit: [54, 36], wheels: [54, 40] },
    drums: { sit: [86, 70] },
    sticks: { sit: [26, 30] },
    perc: { stand: [32, 30], wheels: [34, 38] },
    violin: { stand: [34, 32], sit: [34, 36], wheels: [34, 40] },
    cello: { sit: [34, 38], wheels: [34, 40] },
    trumpet: { stand: [26, 30], sit: [26, 36], wheels: [28, 38] },
    trombone: { stand: [30, 44], sit: [30, 48], wheels: [30, 50] },
    sax: { stand: [28, 24], sit: [28, 32], wheels: [28, 36] },
    mandolin: { stand: [32, 20], sit: [32, 30], wheels: [34, 36] },
    banjo: { stand: [40, 22], sit: [40, 32], wheels: [42, 36] },
    reso: { stand: [42, 24], sit: [42, 34], wheels: [44, 38] },
    accordion: { stand: [28, 22], sit: [28, 32], wheels: [28, 36] },
    pipes: { stand: [30, 36], wheels: [30, 40] },
    hurdy: { sit: [32, 30], wheels: [32, 36] },
    dulcimer: { sit: [38, 40], wheels: [38, 42] },
    conductor: { stand: [34, 34], wheels: [28, 36] },
    dj: { stand: [26, 24], wheels: [28, 36] },
    viola: { stand: [34, 34], sit: [34, 36], wheels: [34, 40] },
    flute: { stand: [32, 24], sit: [32, 32], wheels: [34, 36] },
    oboe: { stand: [26, 28], sit: [26, 34], wheels: [28, 38] },
    clarinet: { stand: [26, 28], sit: [26, 34], wheels: [28, 38] },
    bassoon: { stand: [32, 26], sit: [32, 34], wheels: [34, 38] },
    horn: { stand: [30, 28], sit: [30, 34], wheels: [32, 38] },
    tuba: { stand: [32, 30], sit: [32, 36], wheels: [34, 40] },
    euph: { stand: [28, 28], sit: [28, 34], wheels: [30, 38] },
    baritone: { stand: [28, 26], sit: [28, 34], wheels: [30, 38] },
    thorn: { stand: [28, 26], sit: [28, 34], wheels: [30, 38] },
    harp: { sit: [30, 48] },
    mallets: { stand: [28, 28], wheels: [30, 40] },
    pianist: { sit: [28, 32], wheels: [30, 38] },
    choir: { stand: [24, 20], sit: [24, 30], wheels: [28, 36] },
  };
  const nominalH = (inst, stance) => (inst === 'conductor' && stance === 'stand' ? 76 : inst === 'upright' ? 72 : inst === 'drums' ? 54 : stance === 'sit' ? 52 : stance === 'wheels' ? 56 : 68);
  // a player on a kit, keyboard or congas already on the plot takes up only their own space
  const ALONE = { drums: [26, 30], keys: [28, 24], perc: [30, 28] };
  const size = (c) => {
    const f = (c.noRig && ALONE[c.inst]) || (FOOT[c.inst] || FOOT.none)[c.stance] || Object.values(FOOT[c.inst] || FOOT.none)[0];
    const tall = c.height === 's' ? 0.94 : c.height === 't' ? 1.06 : 1;
    return { w: f[0], d: f[1], h: nominalH(c.inst, c.stance) * tall };
  };

  /* ---------------------------------------------------------------- looks */

  const BASE_LOOK = {
    m: { skin: SKINS[1], hair: 'short', hairCol: '#3b2a1c', top: 'tee', topCol: '#22242a', bottom: 'jeans', botCol: '#2a3a58', shoes: 'trainers' },
    f: { skin: SKINS[1], hair: 'long', hairCol: '#3b2a1c', top: 'blouse', topCol: '#22242a', bottom: 'jeans', botCol: '#22304a', shoes: 'boots' },
    n: { skin: SKINS[2], hair: 'curly', hairCol: '#2a1b12', top: 'long', topCol: '#1d5358', bottom: 'cargo', botCol: '#17171a', shoes: 'trainers' },
  };
  const LOOK_KEYS = ['face', 'skin', 'hair', 'hairCol', 'beard', 'stubble', 'glasses', 'earrings', 'hat', 'hatCol', 'headphones', 'top', 'topCol', 'bottom', 'botCol', 'shoes', 'shoeCol', 'underCol', 'tie', 'tieCol', 'lanyard', 'eyes'];

  const faceFor = (skin) => {
    const i = SKINS.indexOf(skin);
    return i >= 4 ? 'af' : i === 3 ? 'sa' : i === 2 ? 'med' : 'eu';
  };

  // turn any item's options, old or new, into one complete choice
  function resolve(o = {}) {
    let inst = o.inst, stance = o.stance;
    if (!inst) {
      const pose = o.pose || 'stand';
      const map = { stand: 'none', sit: 'none', vocal: 'vocal', keys: 'keys', perc: 'perc', violin: 'violin', cello: 'cello', bassist: 'upright', accordion: 'accordion', piper: 'pipes', conductor: 'conductor', dulcimer: 'dulcimer', hurdy: 'hurdy' };
      if (pose === 'guitar' || pose === 'seatedGuitar') inst = o.pluck === 'resonator' ? 'reso' : o.pluck || (o.type === 'acoustic' ? 'acoustic' : o.type === 'pbass' || o.type === 'jbass' ? 'bass' : 'electric');
      else if (pose === 'drums') inst = o.kit ? 'drums' : 'sticks';
      else if (pose === 'horn') inst = o.horn || 'trumpet';
      else inst = map[pose] || 'none';
      if (pose === 'sit' || pose === 'seatedGuitar' || o.sitting) stance = 'sit';
    }
    const allowed = stancesFor(inst);
    if (!allowed.includes(stance)) stance = allowed[0];
    const sex = o.sex || (o.f ? 'f' : 'm');
    const build = o.build || 'avg';
    const look = { ...BASE_LOOK[sex] };
    for (const key of LOOK_KEYS) if (o[key] !== undefined) look[key] = o[key];
    if (o.shirt != null && o.topCol === undefined) look.topCol = '#' + o.shirt.toString(16).padStart(6, '0');
    // a face to go with the skin, unless one was picked
    if (!look.face) look.face = faceFor(look.skin);
    if (look.beard === 'stubble') {
      look.stubble = true;
      look.beard = '';
    }
    const moves = movesFor(inst, stance);
    const move = moves.includes(o.move) ? o.move : moves[0] || 'relaxed';
    const type = inst === 'electric' ? (GUITARS.some((g) => g[0] === o.type) ? o.type : 'strat') : inst === 'bass' ? (BASSES.some((g) => g[0] === o.type) ? o.type : 'pbass') : o.type;
    return { inst, stance, move, sex, build, type, look, noRig: !!o.noRig };
  }

  const bodyKey = (sex, build) => (sex === 'f' && build === 'big' ? 'f-plus' : sex + '-' + build);

  /* -------------------------------------------------------------- helpers */

  // the front (+1) or back (-1) of the rest body over a patch
  function front(B, x, y0, y1, sign = 1) {
    let best = null;
    for (let y = y0; y <= y1 + 1e-6; y += Math.max(0.5, (y1 - y0) / 6)) {
      const z = P.surfaceZ(B, x, y, sign, 0.8);
      if (best == null || z * sign > best * sign) best = z;
    }
    return best;
  }
  function halfWidth(B, y) {
    const p = B.pos, f = P.facts(B);
    let w = 0;
    for (let i = 0; i < P.nBody; i++) if (f.arm[i] < 0.3 && Math.abs(p[i * 3 + 1] - y) < 0.6 * B.k) w = Math.max(w, Math.abs(p[i * 3]));
    return w;
  }

  // a group holding an object so a chosen local point sits at a world point;
  // at() and dir() turn the object's own coordinates into the figure's
  function hold(g, obj, local, at, rot, s = 1) {
    const wrap = new T.Group();
    obj.scale.multiplyScalar(s);
    obj.position.copy(local).multiplyScalar(-s);
    wrap.add(obj);
    wrap.position.copy(at);
    if (rot.isQuaternion) wrap.quaternion.copy(rot);
    else wrap.rotation.set(rot[0], rot[1], rot[2]);
    g.add(wrap);
    wrap.updateMatrix();
    const m = wrap.matrix.clone().multiply(new T.Matrix4().compose(obj.position, obj.quaternion, obj.scale));
    const n = new T.Matrix4().extractRotation(m);
    return {
      group: wrap,
      at: (x, y, z) => V(x, y, z).applyMatrix4(m),
      dir: (x, y, z) => V(x, y, z).applyMatrix4(n).normalize(),
    };
  }

  const fabric = (c, r = 0.85) => std(new T.Color(c).getHex(), r, 0, { key: 'prf' + c });

  // a flat strap through points, with the way each point faces
  function strap(g, pts, faces, width, mat) {
    const curve = new T.CatmullRomCurve3(pts, false, 'centripetal');
    const face = new T.CatmullRomCurve3(faces, false, 'centripetal');
    const n = 56, pos = [], index = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const p = curve.getPoint(u), side = curve.getTangent(u).cross(face.getPoint(u).normalize()).normalize().multiplyScalar(width / 2);
      pos.push(p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x, p.y - side.y, p.z - side.z);
      if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    let m = mat;
    if (m.side !== T.DoubleSide) {
      m = M('strap' + m.uuid, () => {
        const c = mat.clone();
        c.side = T.DoubleSide;
        return c;
      });
    }
    return add(g, geo, m);
  }

  const tubeThrough = (g, pts, r, mat, segs = 32) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), segs, r, 10, false), mat);

  /* ---------------------------------------------------------------- props */

  // an active-style manual wheelchair; seat about 20" high
  function wheelchair(g, k) {
    const c = new T.Group();
    c.scale.setScalar(k);
    g.add(c);
    const frame = std(0x1c1d21, 0.35, 0.7, { key: 'chairFrame' });
    const tyre = MAT.rubber(), chrome = MAT.chrome();
    const seat = std(0x121214, 0.85, 0, { key: 'chairCloth' });
    const ring = (parent, r, t, mat, x, y, z) => {
      const m = add(parent, new T.TorusGeometry(r, t, 10, 56), mat, x, y, z);
      m.rotation.y = PI / 2;
      return m;
    };
    for (const sx of [-1, 1]) {
      const wheel = new T.Group();
      wheel.position.set(sx * 11.2, 12, -3);
      wheel.rotation.z = sx * 0.04;
      c.add(wheel);
      ring(wheel, 11.4, 0.55, tyre, 0, 0, 0);
      ring(wheel, 10.75, 0.28, frame, 0, 0, 0);
      ring(wheel, 10.1, 0.32, chrome, sx * 1.35, 0, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2 + 0.2;
        rod(wheel, [0, Math.sin(a) * 10.1, Math.cos(a) * 10.1], [sx * 1.35, Math.sin(a) * 10.1, Math.cos(a) * 10.1], 0.18, chrome, 6);
      }
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * PI * 2;
        rod(wheel, [(i % 2 ? 0.5 : -0.5), Math.sin(a) * 1.2, Math.cos(a) * 1.2], [0, Math.sin(a) * 10.6, Math.cos(a) * 10.6], 0.07, chrome, 4);
      }
      cyl(wheel, 1.35, 1.35, 1.8, frame, 0, -0.9, 0, 20).rotation.z = PI / 2;
      wheel.children[wheel.children.length - 1].position.set(0, 0, 0);
      // front caster and its fork
      const cx = sx * 7.6;
      ring(c, 1.95, 0.6, tyre, cx, 2.55, 13.2);
      ring(c, 1.2, 0.25, chrome, cx, 2.55, 13.2);
      rod(c, [cx - 0.75, 2.55, 13.2], [cx - 0.75, 6, 12.2], 0.25, frame);
      rod(c, [cx + 0.75, 2.55, 13.2], [cx + 0.75, 6, 12.2], 0.25, frame);
      rod(c, [cx - 0.9, 6, 12.2], [cx + 0.9, 6, 12.2], 0.35, frame);
      // side frame
      const x = sx * 8.7;
      tubeThrough(c, [V(x, 19, -6.2), V(x, 19.3, 4), V(x, 19, 9.5), V(x * 0.9, 15, 12.6), V(x * 0.82, 8, 14.6), V(x * 0.6, 4.6, 15.4)], 0.55, frame, 40);
      rod(c, [x, 19.2, 3], [cx, 6, 12.2], 0.5, frame);
      rod(c, [x, 12, -3], [x, 19, 6], 0.5, frame);
      rod(c, [x, 12, -3], [x, 19, -6.2], 0.55, frame);
      tubeThrough(c, [V(x, 19, -6.2), V(x, 27, -7), V(x, 33.5, -8), V(x, 34.3, -9.2), V(x, 34.2, -11)], 0.5, frame, 24);
      rod(c, [x, 34.3, -9.6], [x, 34.2, -12], 0.72, tyre);
      // side guard
      const guard = rbox(c, 0.35, 5, 9, 0.6, seat, sx * 9.3, 21.4, -1.4);
      guard.rotation.x = -0.05;
      // footplate
      const plate = rbox(c, 4.6, 0.45, 4.6, 0.2, frame, sx * 3.4, 4.35, 16);
      plate.rotation.x = -0.08;
    }
    rod(c, [-11, 12, -3], [11, 12, -3], 0.45, frame);
    rod(c, [-6, 4.6, 15.4], [6, 4.6, 15.4], 0.4, frame);
    rbox(c, 16.6, 2, 15.5, 0.8, seat, 0, 19.6, 1.2);
    const back = rbox(c, 16.6, 11.5, 1.3, 0.6, seat, 0, 27.6, -7.3);
    back.rotation.x = -0.07;
  }

  function chair(g, k, z, colour) {
    if (!S.registry.chair) return;
    const c = new T.Group();
    c.position.z = z;
    c.scale.setScalar(k);
    g.add(c);
    S.registry.chair.build(c, colour ? { color: parseInt(String(colour).slice(1), 16) } : {}, 18, 32, 20);
  }

  // handheld dynamic mic, head at the origin, handle running along -y
  function handMic(k) {
    const g = new T.Group();
    const body = std(0x2b2d31, 0.35, 0.75, { key: 'micBody' });
    const grille = std(0xb9bec6, 0.32, 0.9, { key: 'micGrille' });
    const ball = add(g, new T.SphereGeometry(1.05 * k, 28, 20), grille, 0, -0.95 * k, 0);
    ball.scale.y = 1.05;
    for (let i = -2; i <= 2; i++) {
      const r = Math.sqrt(1 - (i / 3) ** 2) * 1.06 * k;
      const t = add(g, new T.TorusGeometry(r, 0.035 * k, 6, 28), body, 0, -0.95 * k + i * 0.35 * k, 0);
      t.rotation.x = PI / 2;
    }
    cyl(g, 0.82 * k, 0.82 * k, 0.35 * k, std(0x8a8f97, 0.3, 0.9, { key: 'micBand' }), 0, -2.05 * k, 0, 28);
    cyl(g, 0.76 * k, 0.5 * k, 5 * k, body, 0, -7 * k, 0, 28);
    cyl(g, 0.5 * k, 0.5 * k, 0.45 * k, grille, 0, -7.45 * k, 0, 20);
    return g;
  }

  // a piano accordion strapped to the chest: treble keys on the player's right
  function accordionBox(k) {
    const g = new T.Group();
    const red = M('accRedP', () => new T.MeshPhysicalMaterial({ color: 0x8e1620, roughness: 0.28, clearcoat: 1 }));
    const pearl = std(0xf1ece0, 0.3, 0, { key: 'accPearlP' });
    const black = std(0x101012, 0.6, 0, { key: 'accBlack' });
    const chrome = MAT.chrome();
    const W = 16 * k, H = 15.5 * k, D = 8 * k;
    rbox(g, 4.6 * k, H, D, 0.7 * k, red, -W / 2 + 2.3 * k, 0, 0);
    rbox(g, 3.8 * k, H * 0.96, D, 0.7 * k, red, W / 2 - 1.9 * k, 0, 0);
    // bellows folds with corner guards
    const x0 = -W / 2 + 4.6 * k, x1 = W / 2 - 3.8 * k, n = 9;
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / n, s = i % 2 ? 0.93 : 1;
      rbox(g, ((x1 - x0) / n) * 0.82, H * 0.94 * s, D * 0.94 * s, 0.15 * k, black, x, 0, 0);
      for (const sy of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.45 * k, 0.45 * k, 0.45 * k, chrome, x, sy * H * 0.47 * s, sz * D * 0.47 * s);
    }
    // grille on the treble box
    rbox(g, 3 * k, H * 0.62, 0.25 * k, 0.1 * k, chrome, -W / 2 + 2.3 * k, 0.5 * k, D / 2 + 0.05 * k);
    for (let i = 0; i < 9; i++) box(g, 2.3 * k, 0.28 * k, 0.1 * k, black, -W / 2 + 2.3 * k, -3.2 * k + i * 0.9 * k, D / 2 + 0.22 * k);
    // keyboard along the outer edge of the treble box
    const kx = -W / 2 - 0.55 * k;
    for (let i = 0; i < 22; i++) {
      const y = -H * 0.43 + i * (H * 0.86 / 22);
      box(g, 1.3 * k, (H * 0.86 / 22) * 0.86, 2.9 * k, pearl, kx, y, D * 0.1);
      if ([0, 1, 3, 4, 5].includes(i % 7)) box(g, 1.5 * k, (H * 0.86 / 22) * 0.5, 1.6 * k, black, kx - 0.12 * k, y + (H * 0.86) / 44, -D * 0.02);
    }
    // bass buttons
    for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) sphere(g, 0.3 * k, pearl, W / 2 + 0.08 * k, -H * 0.3 + j * H * 0.072, -1.6 * k + i * 1 * k, 8);
    return g;
  }

  // violin and cello bows: stick, hair and frog between two points
  function bow(g, frog, tip, k) {
    const wood = std(0x4a2413, 0.45, 0, { key: 'bowWood' });
    const u = tip.clone().sub(frog).normalize();
    const up = V(0, 1, 0).addScaledVector(u, -u.y).normalize();
    const a = frog.clone().addScaledVector(up, 0.75 * k), b = tip.clone().addScaledVector(up, 0.45 * k);
    rod(g, a.toArray(), b.toArray(), 0.17 * k, wood, 8);
    rod(g, frog.toArray(), tip.toArray(), 0.07 * k, std(0xe8e2d0, 0.7, 0, { key: 'bowHair' }), 6);
    rod(g, frog.clone().addScaledVector(u, -0.2 * k).toArray(), frog.clone().addScaledVector(u, 1.5 * k).addScaledVector(up, 0.45 * k).toArray(), 0.38 * k, std(0x141414, 0.4, 0, { key: 'frog' }), 8);
    rod(g, b.toArray(), tip.toArray(), 0.16 * k, wood, 8);
  }

  // a drumstick with its bead at the tip
  function stick(g, from, to, k) {
    const wood = std(0xd9b27c, 0.5, 0, { key: 'stick' });
    const u = to.clone().sub(from).normalize();
    const butt = from.clone().addScaledVector(u, -3 * k), tip = from.clone().addScaledVector(u, 13 * k);
    rod(g, butt.toArray(), tip.toArray(), 0.29 * k, wood, 8);
    const bead = sphere(g, 0.36 * k, wood, tip.x, tip.y, tip.z, 10);
    bead.scale.set(1, 1.2, 1);
  }

  /* ---------------------------------------------------------------- body */

  // where the hips and feet go for each stance
  function base(c) {
    const { B, k, stance } = c;
    const rest = B.head[I.pelvis];
    const footY = B.head[I.foot_l].y;
    if (stance === 'wheels')
      return {
        hips: V(0, 23.4 * k, -2.6 * k),
        lean: -0.05,
        legL: { foot: V(3.6 * k, 4.6 * k + footY, 14.6 * k), pole: V(0.1, 0.7, 1), yaw: 0.06 },
        legR: { foot: V(-3.6 * k, 4.6 * k + footY, 14.6 * k), pole: V(-0.1, 0.7, 1), yaw: -0.06 },
      };
    if (stance === 'sit') {
      const seat = (c.seat || 18) * k;
      return {
        hips: V(0, seat + 3.3 * k, -2.4 * k),
        legL: { foot: V(5.6 * k, footY, 12.6 * k), pole: V(0.18, 0.6, 1), yaw: 0.2 },
        legR: { foot: V(-5.8 * k, footY, 10.8 * k), pole: V(-0.18, 0.6, 1), yaw: -0.22 },
      };
    }
    const fx = B.head[I.thigh_l].x + 1.3 * k;
    return {
      hips: V(0.55 * k, rest.y - 0.25 * k, 0),
      hipTilt: -0.025,
      legL: { foot: V(fx + 0.4 * k, footY, 0.2 * k), yaw: 0.15 },
      legR: { foot: V(-fx - 0.5 * k, footY, 1.8 * k), yaw: -0.26 },
    };
  }

  // a point on the standing rest body, moved to where the hips now are
  const moved = (c, v) => v.clone().sub(c.B.head[I.pelvis]).add(c.spec.hips);
  const rest = (c, name) => c.B.head[I[name]];

  // build the figure from the context and pose spec
  const figure = (c) => (c.figure = P.figure(c.g, c.B, c.look, c.spec));

  // hands resting on the thighs
  function lap(c) {
    const { k } = c;
    const h = c.spec.hips;
    for (const [side, sx] of [['armL', 1], ['armR', -1]])
      c.spec[side] = { palm: V(sx * 4.6 * k, h.y + 3.2 * k, h.z + 9 * k), dir: V(-sx * 0.2, -0.22, 1), nrm: V(0, -1, -0.15), pole: V(sx * 0.8, -0.3, -0.5), grip: 'relaxed' };
  }

  // the gesture for people with a free hand or two
  function gesture(c, side, sx) {
    const { B, k } = c;
    const h = c.spec.hips;
    const sh = moved(c, rest(c, side === 'armL' ? 'upperarm_l' : 'upperarm_r'));
    const move = c.move;
    if (move === 'hips') {
      const y = B.head[I.pelvis].y + 2.6 * k;
      return { palm: V(h.x + sx * (halfWidth(B, y) + 0.35 * k), h.y + 2.6 * k, h.z + 0.3 * k), dir: V(-sx * 0.25, -0.45, 0.85), nrm: V(-sx, -0.05, 0.05), pole: V(sx, 0.1, -0.45), grip: 'relaxed' };
    }
    if (move === 'folded') {
      const y = B.head[I.spine_03].y + 1.5 * k;
      const z = front(B, 0, y - 3 * k, y + 2 * k) + h.z;
      const up = sx > 0 ? 0.9 : -1.1;
      return { palm: V(-sx * 5.2 * k, moved(c, V(0, y, 0)).y + up * k, z + (sx > 0 ? 2.6 : 1.5) * k), dir: V(-sx, 0.12, -0.12), nrm: V(0, -0.1, -1), pole: V(sx, -0.55, 0.15), grip: sx > 0 ? 'relaxed' : 'wrap' };
    }
    if (move === 'behind') {
      const z = front(B, 0, B.head[I.pelvis].y - 1 * k, B.head[I.pelvis].y + 3 * k, -1) + h.z;
      return { wrist: V(sx * 1.7 * k, h.y + 1 * k, z - 1.3 * k), dir: V(-sx * 0.75, -0.65, 0), nrm: V(0, 0, -1), pole: V(sx, -0.1, -0.7), grip: 'relaxed' };
    }
    if (move === 'wave' && side === 'armR') return { wrist: V(sh.x - 6.5 * k, sh.y + 8.5 * k, sh.z + 3 * k), dir: V(-0.12, 1, 0.05), nrm: V(0.1, 0, 1), pole: V(-1, -0.9, 0), grip: 'flat' };
    if (move === 'dance') {
      if (side === 'armR') return { wrist: V(sh.x - 3 * k, sh.y + 16.5 * k, sh.z + 4 * k), dir: V(0.25, 1, 0.15), nrm: V(0.3, 0, 1), pole: V(-1, -0.2, 0), grip: 'flat' };
      return { wrist: V(sh.x + 12 * k, sh.y - 6 * k, sh.z + 9 * k), dir: V(0.6, 0.15, 0.8), nrm: V(0, -1, 0.2), pole: V(0.5, -0.9, -0.5), grip: 'relaxed' };
    }
    return undefined;
  }

  /* -------------------------------------------------------------- poses */

  const POSES = {};

  POSES.none = (c) => {
    if (c.stance !== 'stand') lap(c);
    if (c.move === 'dance') {
      c.spec.hips.x += 1.2 * c.k;
      c.spec.hips.y -= 0.8 * c.k;
      c.spec.hipTilt = -0.1;
      c.spec.tilt = 0.12;
      c.spec.turn = 0.25;
      c.spec.legR = { foot: V(-7.5 * c.k, c.B.head[I.foot_l].y + 1.6 * c.k, 4 * c.k), toe: 0.35, yaw: -0.4, pole: V(-0.5, 0, 1) };
      c.spec.cock = -0.1;
    }
    for (const [side, sx] of [['armL', 1], ['armR', -1]]) c.spec[side] = gesture(c, side, sx) || c.spec[side];
    if (c.move === 'folded') c.spec.lean = (c.spec.lean || 0) - 0.02;
    figure(c);
  };

  POSES.vocal = (c) => {
    const { k, B, g } = c;
    if (c.stance !== 'stand') lap(c);
    const lips = moved(c, B.lip);
    c.spec.nod = 0.04;
    c.spec.cock = 0.05;
    if (c.atStand) {
      // a mic stand does the holding: hands free and easy, the mouth at the mic
      c.spec.nod = 0;
      c.spec.cock = 0.02;
      const low = (sx) => ({ wrist: moved(c, V(sx * 10.5 * k, B.head[I.pelvis].y + 1.5 * k, 3 * k)), dir: V(sx * 0.06, -1, 0.16), nrm: V(-sx, 0, 0.1), pole: V(sx * 0.6, -0.3, -0.8), grip: 'relaxed' });
      c.spec.armL = gesture(c, 'armL', 1) || (c.stance === 'stand' ? low(1) : c.spec.armL);
      c.spec.armR = gesture(c, 'armR', -1) || (c.stance === 'stand' ? low(-1) : c.spec.armR);
      figure(c);
      return;
    }
    c.spec.armL = gesture(c, 'armL', 1) || (c.stance === 'stand' ? { wrist: moved(c, V(12 * k, B.head[I.pelvis].y + 8 * k, 6 * k)), dir: V(0.25, -0.25, 0.95), nrm: V(-0.6, 0.6, 0.2), pole: V(0.9, -0.6, -0.5), grip: 'relaxed' } : c.spec.armL);
    if (c.move === 'wave') c.spec.armL = { wrist: moved(c, rest(c, 'upperarm_l')).add(V(7.5 * k, 9 * k, 3 * k)), dir: V(0.12, 1, 0.05), nrm: V(-0.1, 0, 1), pole: V(1, -0.9, 0), grip: 'flat' };
    const head = lips.clone().add(V(0, -0.35 * k, 0.9 * k));
    const along = V(-0.2, -0.7, 0.68).normalize(); // down the handle
    const gripAt = head.clone().addScaledVector(along, 4.3 * k);
    c.spec.armR = { palm: gripAt.clone().add(V(0.1 * k, 0, 0.7 * k)), dir: V(1, 0.25, 0.05), nrm: V(0, 0.15, -1), pole: V(-0.55, -1, 0.15), grip: 'mic' };
    figure(c);
    const mic = handMic(k);
    mic.position.copy(head);
    mic.quaternion.setFromUnitVectors(V(0, -1, 0), along);
    g.add(mic);
  };

  // guitars, basses and the folk strings worn or rested on the right leg
  const HELD = {
    electric: { lift: 5.4, elev: 0.52 },
    bass: { lift: 4.8, elev: 0.56 },
    acoustic: { lift: 7.6, elev: 0.42 },
    reso: { lift: 7.2, elev: 0.42 },
    banjo: { lift: 7.8, elev: 0.5 },
    mandolin: { lift: 11.5, elev: 0.6 },
  };
  function strings(c) {
    const { k, B, g } = c;
    const gp = S.guitarParts;
    const type = c.inst === 'electric' || c.inst === 'bass' ? c.type : c.inst;
    const spec = gp && gp.SPEC[type];
    if (!spec) return figure(c);
    const inst = gp.guitar({ ...spec });
    const fit = inst.userData.fit;
    const h = HELD[c.inst];
    const standing = c.stance === 'stand';
    const pelvis = B.head[I.pelvis];
    const y = standing ? pelvis.y + h.lift * k : pelvis.y + (h.lift + 2.2) * k;
    const x = (standing ? -2.8 : -1.8) * k;
    const z = front(B, x, y - 5 * k, y + 7 * k) + (standing ? 0.25 : 0.9) * k;
    const elev = standing ? h.elev : Math.max(0.24, h.elev - 0.2);
    const mid = V(0, spec.BL * 0.44, 0);
    const held = hold(g, inst, mid, moved(c, V(x, y, z)), [-0.05, -0.13, -(PI / 2 - elev)], k);
    const nutY = fit.nutY || spec.L - 7;
    const fretY = nutY - (c.inst === 'bass' ? 7.5 : 4.6);
    const pickY = spec.saddle + (c.inst === 'electric' || c.inst === 'bass' ? 4.2 : c.inst === 'banjo' || c.inst === 'mandolin' ? 2.4 : 4.6);
    c.spec.armL = { palm: held.at(1.05, fretY, 0.3), dir: held.dir(-0.15, 0.12, 1), nrm: held.dir(-1, 0, 0.3), pole: V(0.55, -1, -0.25), grip: 'fret' };
    c.spec.armR = { palm: held.at(-1.5, pickY, fit.face + 0.5), dir: held.dir(1, -0.05, -0.2), nrm: held.dir(0.15, 0, -1), pole: V(-1, -0.15, -0.3), grip: 'pick' };
    c.spec.look = 0.16;
    c.spec.nod = 0.12;
    if (standing) {
      c.spec.legL = { ...c.spec.legL, foot: c.spec.legL.foot.clone().add(V(0.9 * k, 0, 1.2 * k)) };
      c.spec.legR = { ...c.spec.legR, foot: c.spec.legR.foot.clone().add(V(-0.7 * k, 0, -1.6 * k)) };
    }
    figure(c);
    if (standing) {
      // the strap: top horn, up over the left shoulder, down the back to the tail
      const leather = fabric('#141112', 0.7);
      const neck = B.head[I.neck_01];
      const top = held.at(-spec.W * 0.26, spec.BL * 0.93, spec.t * 0.5);
      const tail = held.at(0.2, 0.3, spec.t * 0.5);
      const off = (yy, xx, sign, lift) => moved(c, V(xx, yy, front(B, xx, yy - k, yy + k, sign) + sign * lift * k));
      const chestY = neck.y - 6.5 * k;
      strap(g, [top, off(chestY, 3 * k, 1, 0.55), off(neck.y - 3 * k, 4.4 * k, 1, 0.55), moved(c, V(4.8 * k, neck.y - 0.1 * k, neck.z + 0.2 * k)), off(neck.y - 4 * k, 3.6 * k, -1, 0.6), off(pelvis.y + 8 * k, -2.5 * k, -1, 0.65), moved(c, V(-halfWidth(B, pelvis.y + 5 * k) - 0.6 * k, pelvis.y + 5 * k, -1 * k)), tail], [V(0, 0.2, 1), V(0, 0.1, 1), V(0, 0.4, 1), V(0.1, 1, 0), V(0, 0.3, -1), V(-0.2, 0, -1), V(-1, 0, 0), V(-0.3, 0, 1)], 2 * k, leather);
    }
  }
  for (const inst of ['electric', 'bass', 'acoustic', 'reso', 'banjo', 'mandolin']) POSES[inst] = strings;

  POSES.upright = (c) => {
    const { k, g } = c;
    const op = S.orchParts;
    if (!op) return figure(c);
    const f = op.fiddle('bass');
    const held = hold(g, f.g, V(0, 0, 0), V(5.6 * k, 0, 9.6 * k), [-0.13, -0.45, -0.03], 0.93 * k);
    c.spec.armL = { palm: held.at(1.3, 62.5, 1.2), dir: held.dir(-0.25, 0.1, 1), nrm: held.dir(-1, 0, 0.4), pole: V(0.9, -0.75, -0.25), grip: 'fret' };
    c.spec.armR = { palm: held.at(-1.6, 39, 10.6), dir: held.dir(0.6, -0.75, -0.25), nrm: held.dir(0.45, -0.1, -0.9), pole: V(-1, -0.45, -0.35), grip: 'pick' };
    c.spec.look = 0.3;
    c.spec.cock = -0.08;
    c.spec.nod = 0.08;
    figure(c);
  };

  // violin and viola tucked under the chin (s: the viola is that much bigger)
  function violinPose(c, kind, s) {
    const { k, B, g } = c;
    const op = S.orchParts;
    if (c.stance !== 'stand') lap(c);
    if (!op) return figure(c);
    const f = op.fiddle(kind);
    const jaw = moved(c, V(2.0 * k, B.chin - 0.8 * k, B.neck.z + 1.5 * k));
    const n = V(0.76, -0.03, 0.65).normalize();
    const up = V(-0.28, 1, 0.12).addScaledVector(n, -V(-0.28, 1, 0.12).dot(n)).normalize();
    const side = n.clone().cross(up).normalize();
    const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side, n, up));
    const held = hold(g, f.g, V(0, 1.2, 0.6), jaw, q, k);
    c.spec.armL = { palm: held.at(-0.85 * s, 17.4 * s, -0.5), dir: held.dir(0.15, 0.25, 1), nrm: held.dir(1, 0, 0.45), pole: V(0.3, -1, 0.1), grip: 'fret' };
    const contact = held.at(0.1, 7.6 * s, 2.45 * s);
    const across = held.dir(1, 0.05, 0.06);
    const frog = contact.clone().addScaledVector(across, 13.5 * k);
    const tip = contact.clone().addScaledVector(across, -14 * k);
    c.spec.armR = { palm: frog.clone().add(V(-0.1 * k, 1 * k, 0)), dir: held.dir(-0.25, 0.55, -0.6), nrm: V(0, -1, 0), pole: V(-0.8, -1, -0.1), grip: 'stick' };
    c.spec.look = 0.62;
    c.spec.cock = -0.24;
    c.spec.nod = 0.22;
    figure(c);
    bow(g, frog, tip, k);
  }
  POSES.violin = (c) => violinPose(c, 'violin', 1);

  POSES.cello = (c) => {
    const { k, g } = c;
    const op = S.orchParts;
    if (c.stance === 'sit') chair(g, k, -3 * k, c.chairCol);
    if (!op) {
      lap(c);
      return figure(c);
    }
    const f = op.fiddle('cello');
    const z0 = c.spec.hips.z;
    if (c.stance === 'sit') {
      c.spec.legL = { foot: V(10.5 * k, c.spec.legL.foot.y, z0 + 13 * k), pole: V(0.7, 0.5, 1), yaw: 0.5 };
      c.spec.legR = { foot: V(-10.5 * k, c.spec.legR.foot.y, z0 + 12 * k), pole: V(-0.7, 0.5, 1), yaw: -0.5 };
    }
    const held = hold(g, f.g, V(0, 0, 0), V(-1.2 * k, 0, z0 + (c.stance === 'wheels' ? 18.5 : 16.5) * k), [-0.33, 0.1, -0.13], k * 0.97);
    c.spec.armL = { palm: held.at(1.5, 43.5, 0.3), dir: held.dir(-0.3, 0.1, 1), nrm: held.dir(-1, 0, 0.35), pole: V(0.9, -0.7, 0.1), grip: 'fret' };
    const contact = held.at(0, 23.5, 6.75);
    const across = held.dir(-1, 0, 0.1);
    const frog = contact.clone().addScaledVector(across, 13 * k);
    const tip = contact.clone().addScaledVector(across, -14 * k);
    c.spec.armR = { palm: frog.clone().add(V(0, 1 * k, 0.4 * k)), dir: held.dir(0.35, -0.7, -0.4), nrm: held.dir(0.1, -0.35, -0.95), pole: V(-1, -0.4, -0.35), grip: 'stick' };
    c.spec.look = 0.12;
    c.spec.nod = 0.14;
    c.spec.lean = 0.04;
    figure(c);
    bow(g, frog, tip, k);
  };

  POSES.keys = (c) => {
    const { k, g } = c;
    const sitting = c.stance !== 'stand';
    const top = c.kbTop || (c.stance === 'stand' ? 38 : c.stance === 'sit' ? 29 : 33) * k;
    if (c.stance === 'sit' && S.registry.bench) {
      const b = new T.Group();
      b.position.z = -4 * k;
      b.scale.setScalar(k);
      g.add(b);
      S.registry.bench.build(b, {}, 28, 19, 13);
      c.spec.hips.y = 22.2 * k;
    }
    // the player stands back from the keys, which face them
    c.spec.hips.z += -5 * k;
    for (const leg of ['legL', 'legR']) c.spec[leg].foot.z -= 5 * k;
    if (!c.noRig && S.registry.keyboard) {
      const kb = new T.Group();
      kb.position.z = 9 * k;
      kb.rotation.y = PI;
      kb.scale.setScalar(k);
      g.add(kb);
      S.registry.keyboard.build(kb, { keys: 88, nord: true }, 50, top / k, 13);
    }
    const keyZ = 9 * k - 4.2 * k;
    for (const [side, sx] of [['armL', 1], ['armR', -1]]) c.spec[side] = { palm: V(sx * 7.4 * k, top + 0.45 * k, keyZ + 0.6 * k), dir: V(-sx * 0.1, -0.18, 1), nrm: V(0, -1, -0.18), pole: V(sx * 0.6, -0.55, -0.75), grip: 'keys' };
    c.spec.lean = sitting ? 0.06 : 0.09;
    c.spec.nod = 0.24;
    if (c.stance === 'wheels') wheelchairAt(c, -5);
    figure(c);
  };

  POSES.drums = (c) => {
    const { k, g } = c;
    if (!S.registry.drumkit) return POSES.sticks(c);
    let throne = { x: 0, z: 0, s: k };
    if (!c.noRig) {
      const kit = new T.Group();
      g.add(kit);
      S.registry.drumkit.build(kit, { toms: 2, finish: 'black' }, 86 * k, 48, 70 * k);
      throne = kit.userData.throne || g.userData.throne || { x: 0, z: -20 * k, s: k };
    }
    const s = throne.s;
    const seat = new T.Group();
    seat.position.set(throne.x, 0, throne.z);
    g.add(seat);
    c.g = seat;
    c.k = s;
    c.B = P.body(bodyKey(c.sex, c.build), s, false, c.look.face);
    const at = (x, y, z) => V(x * s, y * s, z * s);
    const footY = c.B.head[I.foot_l].y;
    c.spec = {
      hips: at(0, 24.2, 0),
      lean: 0.08,
      legL: { foot: at(12, footY / s, 10), pole: V(0.5, 0.6, 1), yaw: 0.3, toe: 0.08 },
      legR: { foot: at(-6.5, footY / s, 11), pole: V(-0.3, 0.6, 1), yaw: -0.15, toe: 0.08 },
    };
    // right hand crosses to the hi-hat, left hand plays the snare
    c.spec.armL = { palm: at(6.8, 31.6, 8.4), dir: V(-0.45, -0.35, 0.85), nrm: V(-0.4, -0.9, -0.05), pole: V(0.9, -0.7, -0.3), grip: 'stick' };
    c.spec.armR = { palm: at(0.5, 38.2, 10.6), dir: V(0.8, -0.25, 0.55), nrm: V(0.1, -0.95, -0.2), pole: V(-0.8, -0.8, 0.1), grip: 'stick' };
    c.spec.nod = 0.14;
    const P0 = figure(c);
    for (const [hand, tip] of [[P0.handL, at(2.2, 26.8, 14.6)], [P0.handR, at(16.5, 36, 14)]]) stick(seat, hand, tip, s);
  };

  POSES.sticks = (c) => {
    const { k, g } = c;
    if (S.drumParts) S.drumParts.throne(g, 0, -2.4 * k, 21 * k);
    c.seat = 21;
    c.spec = { ...base({ ...c, stance: 'sit', seat: 21 }), lean: 0.07 };
    c.spec.armL = { palm: V(6 * k, 31 * k, 9 * k), dir: V(-0.35, -0.3, 0.9), nrm: V(-0.3, -0.95, 0), pole: V(0.9, -0.7, -0.3), grip: 'stick' };
    c.spec.armR = { palm: V(-6 * k, 31.5 * k, 9 * k), dir: V(0.35, -0.3, 0.9), nrm: V(0.3, -0.95, 0), pole: V(-0.9, -0.7, -0.3), grip: 'stick' };
    c.spec.nod = 0.08;
    const P0 = figure(c);
    stick(g, P0.handL, V(1.5 * k, 27 * k, 18 * k), k);
    stick(g, P0.handR, V(-1.5 * k, 28 * k, 18 * k), k);
  };

  POSES.perc = (c) => {
    const { k, g } = c;
    const cz = c.spec.hips.z + (c.stance === 'wheels' ? 17 : 11) * k;
    if (S.registry.congas && !c.noRig) {
      const drums = new T.Group();
      drums.position.z = cz;
      drums.scale.setScalar(k);
      g.add(drums);
      S.registry.congas.build(drums, { n: 2 }, 26, 30, 14);
    }
    c.spec.armL = { palm: V(6 * k, 31 * k, cz - 2 * k), dir: V(-0.15, -0.12, 1), nrm: V(0, -1, -0.12), pole: V(0.9, -0.5, -0.4), grip: 'flat' };
    c.spec.armR = { palm: V(-6.4 * k, 36 * k, cz - 3 * k), dir: V(0.1, 0.35, 1), nrm: V(0.1, -1, 0.35), pole: V(-1, -0.6, -0.3), grip: 'flat' };
    c.spec.lean = 0.13;
    c.spec.nod = 0.18;
    figure(c);
  };

  // brass and sax: the mouthpiece is put at the lips
  function blow(c, inst, mouthpiece, rot, scale = 1) {
    const lips = moved(c, c.B.lip).add(V(0, 0, 0.2 * c.k));
    return hold(c.g, inst, mouthpiece, lips, rot, scale);
  }
  const brassMat = () => M('brassLacqP', () => new T.MeshStandardMaterial({ color: 0xd9a940, roughness: 0.2, metalness: 1 }));

  POSES.trumpet = (c) => {
    const { k } = c;
    const op = S.orchParts;
    if (c.stance !== 'stand') lap(c);
    if (!op) return figure(c);
    const ig = new T.Group();
    op.BRASS.trumpet(ig, 19, brassMat());
    const held = blow(c, ig, V(0.75, -0.88, -19 * 0.578), [0.07, 0, 0], k);
    c.spec.armL = { palm: held.at(1.05, -2.8, -1.1), dir: held.dir(-0.35, 0, 1), nrm: held.dir(-1, 0, 0), pole: V(0.75, -1, 0.1), grip: 'wrap' };
    c.spec.armR = { palm: held.at(-1.15, 0.9, -1.2), dir: held.dir(0.55, -0.1, 0.8), nrm: held.dir(0.45, -0.9, 0), pole: V(-0.95, -0.75, 0.05), grip: 'keys' };
    c.spec.nod = -0.02;
    figure(c);
  };

  POSES.trombone = (c) => {
    const { k } = c;
    const op = S.orchParts;
    if (c.stance !== 'stand') lap(c);
    if (!op) return figure(c);
    const L = 40;
    const ig = new T.Group();
    op.BRASS.trombone(ig, L, brassMat());
    const chrome = MAT.chrome();
    // mouthpiece and the two slide stays the hands hold
    cyl(ig, 0.55, 0.3, 0.6, chrome, 0.8, -6.8, -L * 0.3 - 0.9, 16).rotation.x = PI / 2;
    rod(ig, [0.8, -6.5, -L * 0.3 - 0.9], [0.8, -6.5, -L * 0.3], 0.2, chrome, 8);
    rod(ig, [-0.8, -6.5, L * 0.13], [0.8, -6.5, L * 0.13], 0.22, chrome, 8);
    rod(ig, [-0.8, -6.5, -L * 0.14], [0.8, -6.5, -L * 0.14], 0.22, chrome, 8);
    const held = blow(c, ig, V(0.8, -6.5, -L * 0.3 - 1.1), [0.05, 0, -0.62], k);
    c.spec.armL = { palm: held.at(0.9, -5.4, -L * 0.14), dir: held.dir(-1, 0.35, 0.2), nrm: held.dir(-0.1, -0.4, -0.9), pole: V(0.85, -1, 0.1), grip: 'wrap' };
    c.spec.armR = { palm: held.at(-0.2, -7.2, L * 0.13), dir: held.dir(1, 0.15, 0.3), nrm: held.dir(0.1, 1, -0.1), pole: V(-0.8, -1, -0.1), grip: 'wrap' };
    figure(c);
  };

  // saxes: the mouthpiece at the lips, the left hand above the right, on a neck strap
  POSES.sax = (c) => {
    const { k, B, g } = c;
    const wp = S.windParts;
    if (c.stance !== 'stand') lap(c);
    if (!wp) return figure(c);
    const kind = { tenor: 'tenorsax', bari: 'barisax', soprano: 'sopranosax' }[c.sax] || 'altosax';
    // the neck turned across, the yaw and the lean: the bigger the horn, the
    // further it hangs to the player's right
    const [turn, yaw, lean] = { altosax: [0.3, -0.2, -0.04], tenorsax: [0.65, -0.12, -0.13], barisax: [1.1, -0.05, -0.1], sopranosax: [0, 0, 0] }[kind];
    const inst = wp.windBody(kind, { held: true, turn });
    const u = inst.userData;
    const straight = kind === 'sopranosax';
    const rot = straight ? aim(UPY(), FRONT(), V(0, 0.76, -0.65), V(0, 0.65, 0.76)) : [-0.04, yaw, lean];
    const held = blow(c, inst, V(...u.mouth), rot, k);
    const [lx, ly, lz] = u.hands.L, [rx, ry, rz] = u.hands.R;
    if (straight) {
      c.spec.armL = { palm: held.at(1.0, ly, -0.3), dir: held.dir(-1, 0, 0.55), nrm: held.dir(-1, 0, -0.15), pole: V(0.9, -0.9, -0.1), grip: 'keys' };
      c.spec.armR = { palm: held.at(-1.0, ry, -0.3), dir: held.dir(1, 0, 0.55), nrm: held.dir(1, 0, -0.15), pole: V(-0.9, -0.9, -0.1), grip: 'keys' };
    } else {
      c.spec.armL = { palm: held.at(lx, ly, lz), dir: held.dir(-0.5, 0, 1), nrm: held.dir(-1, 0, -0.2), pole: V(0.9, -0.8, -0.2), grip: 'keys' };
      c.spec.armR = { palm: held.at(rx, ry, rz), dir: held.dir(0.6, -0.1, 1), nrm: held.dir(1, 0, -0.3), pole: V(-0.9, -0.6, -0.45), grip: 'keys' };
    }
    c.spec.nod = 0.06;
    figure(c);
    if (straight || !u.hook) return;
    // neck strap down to the ring on the back of the horn
    const neck = B.head[I.neck_01];
    const hook = held.at(...u.hook);
    const behind = moved(c, V(0, neck.y + 1.2 * k, front(B, 0, neck.y, neck.y + 1.5 * k, -1) - 0.2 * k));
    for (const sx of [-1, 1]) strap(g, [behind, moved(c, V(sx * 2.4 * k, neck.y + 0.7 * k, neck.z + 0.6 * k)), moved(c, V(sx * 2 * k, neck.y - 4 * k, front(B, sx * 2 * k, neck.y - 5 * k, neck.y - 3 * k) + 0.6 * k)), hook], [V(0, 0, -1), V(sx, 0.6, 0.2), V(0, 0, 1), V(0, 0, 1)], 0.8 * k, fabric('#101012', 0.8));
  };

  POSES.accordion = (c) => {
    const { k, B, g } = c;
    if (c.stance !== 'stand') lap(c);
    const y = B.head[I.pelvis].y + 11.5 * k;
    const z = front(B, 0, y - 7 * k, y + 7 * k) + 4.3 * k;
    const at = moved(c, V(0, y, z));
    const box0 = accordionBox(k);
    box0.position.copy(at);
    g.add(box0);
    c.spec.armR = { palm: at.clone().add(V(-9.9 * k, -0.5 * k, 0.6 * k)), dir: V(0.25, -0.2, 1), nrm: V(1, 0, 0), pole: V(-1, -0.7, -0.5), grip: 'keys' };
    c.spec.armL = { palm: at.clone().add(V(9 * k, -0.8 * k, 0.4 * k)), dir: V(-0.2, 0.15, 1), nrm: V(-1, 0, 0), pole: V(1, -0.7, -0.5), grip: 'keys' };
    c.spec.nod = 0.08;
    figure(c);
    const leather = fabric('#1b1210', 0.6);
    const neck = B.head[I.neck_01];
    for (const sx of [-1, 1]) {
      const x = sx * 4.6 * k;
      strap(g, [at.clone().add(V(sx * 4.8 * k, 6.6 * k, -4.1 * k)), moved(c, V(x, neck.y - 3.5 * k, front(B, x, neck.y - 4 * k, neck.y - 3 * k) + 0.7 * k)), moved(c, V(x, neck.y - 0.4 * k, neck.z)), moved(c, V(x, neck.y - 5 * k, front(B, x, neck.y - 6 * k, neck.y - 4 * k, -1) - 0.6 * k)), moved(c, V(sx * 5 * k, y - 5 * k, front(B, sx * 5 * k, y - 6 * k, y - 4 * k, -1) - 0.5 * k))], [V(0, 0.2, 1), V(0, 0.4, 1), V(0, 1, 0), V(0, 0.3, -1), V(0, 0, -1)], 2.2 * k, leather);
    }
  };

  POSES.pipes = (c) => {
    const { k, B, g } = c;
    const pelvis = B.head[I.pelvis];
    const tartan = fabric('#1f4034', 0.9);
    const wood = std(0x151110, 0.35, 0.1, { key: 'grenadilla' });
    const ivory = std(0xeae3d2, 0.4, 0, { key: 'ivoryMount' });
    const lips = moved(c, B.lip);
    const chestY = B.head[I.spine_03].y;
    const side = halfWidth(B, chestY - 3 * k);
    const bagAt = moved(c, V(side + 0.8 * k, chestY - 3.5 * k, 2.2 * k));
    const bag = add(g, new T.SphereGeometry(1, 32, 24), tartan, bagAt.x, bagAt.y, bagAt.z);
    bag.scale.set(3.6 * k, 4.6 * k, 6.2 * k);
    bag.rotation.set(0.35, -0.25, 0.3);
    // drones up and back over the left shoulder
    [[-1.4, -0.3, 0.9, 19], [0.6, -0.1, 1, 30], [2.4, 0.2, 0.85, 19]].forEach(([dx, , r, len], n) => {
      const a = bagAt.clone().add(V((dx - 0.8) * k, 3.2 * k, -2 * k));
      const b = a.clone().add(V((dx * 1.5 + 0.5) * k, len * k, (-5 - n) * k));
      rod(g, a.toArray(), b.toArray(), 0.45 * r * k, wood, 12);
      for (const t of [0.04, 0.45, 0.62, 0.97]) {
        const p = a.clone().lerp(b, t);
        const q = a.clone().lerp(b, t + 0.035);
        rod(g, p.toArray(), q.toArray(), 0.72 * r * k, ivory, 14);
      }
      const bell = sphere(g, 0.9 * r * k, wood, b.x, b.y, b.z, 14);
      bell.scale.y = 0.8;
    });
    tubeThrough(g, [bagAt.clone().add(V(-0.8 * k, 3.6 * k, 2.6 * k)), lips.clone().add(V(1.6 * k, -3 * k, 2.4 * k)), lips.clone().add(V(0.05 * k, -0.1 * k, 0.4 * k))], 0.42 * k, wood, 24);
    const cz = front(B, 0, pelvis.y + 2 * k, pelvis.y + 12 * k) + 3.2 * k;
    const c0 = moved(c, V(0.4 * k, pelvis.y + 13 * k, cz - 0.6 * k));
    const c1 = moved(c, V(-0.2 * k, pelvis.y + 1.5 * k, cz + 1.2 * k));
    tubeThrough(g, [bagAt.clone().add(V(-2 * k, -3.6 * k, 2.6 * k)), bagAt.clone().lerp(c0, 0.6).add(V(0, -1.4 * k, 1 * k)), c0], 0.55 * k, wood, 24);
    rod(g, c0.toArray(), c1.toArray(), 0.55 * k, wood, 12);
    const flare = add(g, new T.CylinderGeometry(0.6 * k, 1.05 * k, 1.3 * k, 16), wood, c1.x, c1.y - 0.4 * k, c1.z);
    flare.rotation.x = -0.15;
    for (const [sx, t] of [[1, 0.24], [-1, 0.68]]) {
      const p = c0.clone().lerp(c1, t);
      c.spec[sx > 0 ? 'armL' : 'armR'] = { palm: p.clone().add(V(sx * 0.85 * k, 0, -0.1 * k)), dir: V(-sx * 0.75, -0.15, 0.65), nrm: V(-sx, 0, -0.2), pole: V(sx * 0.9, -0.55, -0.25), grip: 'keys' };
    }
    c.spec.nod = -0.02;
    figure(c);
    // sporran on a chain in front of the kilt
    if (c.look.bottom === 'kilt' && c.stance === 'stand') {
      const z = front(B, 0, pelvis.y - 4 * k, pelvis.y, 1) + 2.4 * k;
      const s = moved(c, V(0, pelvis.y - 4.2 * k, z));
      const purse = sphere(g, 1, fabric('#2a1c14', 0.8), s.x, s.y, s.z, 20);
      purse.scale.set(2.6 * k, 3 * k, 1.1 * k);
      box(g, 4.6 * k, 0.8 * k, 1.2 * k, MAT.chrome(), s.x, s.y + 2.5 * k, s.z);
    }
  };

  POSES.hurdy = (c) => {
    const { k, g } = c;
    if (c.stance === 'sit') chair(g, k, -3 * k, c.chairCol);
    const h = c.spec.hips;
    const lapY = h.y + 3.1 * k;
    const hg = new T.Group();
    if (S.orchParts && S.orchParts.hurdy) S.orchParts.hurdy(hg);
    const held = hold(g, hg, V(0, 0, 0), V(1 * k, lapY, h.z + 8.4 * k), [0, -PI / 2, 0.08], 0.92 * k);
    c.spec.armR = { palm: held.at(2.6, 4.4, 11), dir: held.dir(-0.2, -0.2, -1), nrm: held.dir(0, -1, 0), pole: V(-1, -0.5, -0.5), grip: 'wrap' };
    c.spec.armL = { palm: held.at(-0.4, 7.8, -3), dir: held.dir(1, -0.35, 0), nrm: held.dir(0.3, -1, 0), pole: V(0.9, -0.5, -0.6), grip: 'keys' };
    c.spec.nod = 0.18;
    c.spec.look = 0.08;
    figure(c);
  };

  POSES.dulcimer = (c) => {
    const { k, g } = c;
    if (c.stance === 'sit') chair(g, k, -3 * k, c.chairCol);
    const cz = c.spec.hips.z + (c.stance === 'wheels' ? 19 : 17) * k;
    if (S.registry.cimbalom) {
      const d = new T.Group();
      d.position.z = cz;
      d.scale.setScalar(k);
      g.add(d);
      S.registry.cimbalom.build(d, {}, 34, 30, 15);
    }
    for (const [side, sx] of [['armL', 1], ['armR', -1]]) c.spec[side] = { palm: V(sx * 5.6 * k, 34.5 * k, cz - 9.5 * k), dir: V(-sx * 0.15, -0.3, 1), nrm: V(-sx * 0.95, -0.25, 0), pole: V(sx * 0.9, -0.7, -0.35), grip: 'stick' };
    c.spec.lean = 0.08;
    c.spec.nod = 0.2;
    const P0 = figure(c);
    const wood = std(0xc99a5c, 0.5, 0, { key: 'hammer' });
    for (const [hand, sx] of [[P0.handL, 1], [P0.handR, -1]]) {
      const tip = V(sx * 3.2 * k, 30.9 * k, cz - 1.5 * k);
      rod(g, hand.toArray(), tip.toArray(), 0.16 * k, wood, 6);
      sphere(g, 0.42 * k, std(0xe9e4d6, 0.7, 0, { key: 'felt' }), tip.x, tip.y, tip.z, 10);
    }
  };

  POSES.conductor = (c) => {
    const { k, B, g } = c;
    if (c.stance === 'stand' && S.registry.podium) {
      const pod = new T.Group();
      pod.scale.setScalar(k);
      g.add(pod);
      S.registry.podium.build(pod, { rail: true }, 30, 8, 28);
      const up = new T.Group();
      up.position.y = 8 * k;
      g.add(up);
      c.g = up;
    }
    const shR = moved(c, rest(c, 'upperarm_r')), shL = moved(c, rest(c, 'upperarm_l'));
    c.spec.armR = { wrist: shR.clone().add(V(-4.5 * k, -1.5 * k, 11 * k)), dir: V(0.15, 0.55, 0.85), nrm: V(0.6, -0.75, 0.1), pole: V(-1, -0.8, -0.1), grip: 'pick' };
    c.spec.armL = { wrist: shL.clone().add(V(6 * k, -8 * k, 10 * k)), dir: V(0.1, 0.25, 1), nrm: V(-0.35, 1, -0.15), pole: V(1, -0.7, -0.4), grip: 'relaxed' };
    c.spec.nod = -0.04;
    c.spec.look = -0.1;
    const P0 = figure(c);
    const tip = P0.handR.clone().add(V(2 * k, 6.5 * k, 10 * k));
    rod(c.g, P0.handR.toArray(), tip.toArray(), 0.11 * k, std(0xf4f2ec, 0.4, 0, { key: 'baton' }), 8);
    sphere(c.g, 0.32 * k, std(0xb28a5a, 0.6, 0, { key: 'cork' }), P0.handR.x, P0.handR.y, P0.handR.z, 8);
  };

  POSES.dj = (c) => {
    const { k, B } = c;
    c.look = { ...c.look, headphones: true };
    const lips = moved(c, B.lip);
    const ear = moved(c, V(-B.headW - 1.6 * k, B.eye.y - 0.4 * k, B.headC.z));
    c.spec.armR = { palm: ear.clone().add(V(-0.2 * k, -0.6 * k, 0.4 * k)), dir: V(0.35, 0.9, -0.25), nrm: V(1, -0.1, -0.1), pole: V(-0.9, -0.9, 0.2), grip: 'relaxed' };
    c.spec.armL = { palm: V(6.5 * k, (c.stance === 'stand' ? 39 : 29) * k, c.spec.hips.z + 12 * k), dir: V(-0.15, -0.12, 1), nrm: V(0, -1, -0.12), pole: V(0.9, -0.4, -0.5), grip: 'point' };
    c.spec.nod = 0.22;
    c.spec.cock = 0.12;
    c.spec.look = -0.06;
    void lips;
    figure(c);
  };

  /* ------------------------------------------------- the orchestra */

  // the turn that takes a model's direction m1 onto t1, with its m2 as near t2 as it can
  function aim(m1, m2, t1, t2) {
    const frame = (a, b) => {
      const x = a.clone().normalize(), z = x.clone().cross(b).normalize();
      return new T.Matrix4().makeBasis(x, z.clone().cross(x), z);
    };
    return new T.Quaternion().setFromRotationMatrix(frame(t1, t2).multiply(frame(m1, m2).transpose()));
  }
  const UPY = () => V(0, 1, 0), FRONT = () => V(0, 0, 1);

  // flute, oboe and clarinet: the mouth end at the lips, a hand each side of the keys
  function windPose(c, kind) {
    const { k } = c;
    const wp = S.windParts;
    if (c.stance !== 'stand') lap(c);
    if (!wp) return figure(c);
    const flute = kind === 'flute';
    const inst = wp.windBody(kind);
    const u = inst.userData;
    const rot = flute
      ? aim(UPY(), FRONT(), V(1, 0.1, -0.24), V(0, 0.75, 0.66))
      : aim(UPY(), FRONT(), V(0, kind === 'oboe' ? 0.8 : 0.73, kind === 'oboe' ? -0.6 : -0.68), V(0, 0.66, 0.75));
    const held = blow(c, inst, V(...u.mouth), rot, k);
    if (flute) {
      c.spec.armL = { palm: held.at(...u.hands.L), dir: V(-0.15, 0.5, 0.85), nrm: V(-0.75, 0.55, -0.35), pole: V(0.35, -1, 0.45), grip: 'keys' };
      c.spec.armR = { palm: held.at(...u.hands.R), dir: V(0.15, 0.3, 0.95), nrm: V(0.2, -0.3, 0.93), pole: V(-1, -0.55, -0.1), grip: 'keys' };
      c.spec.look = -0.12;
      c.spec.turn = -0.06;
      c.spec.cock = 0.07;
    } else {
      c.spec.armL = { palm: held.at(...u.hands.L), dir: held.dir(-1, 0, 0.55), nrm: held.dir(-1, 0, -0.15), pole: V(0.9, -0.9, -0.1), grip: 'keys' };
      c.spec.armR = { palm: held.at(...u.hands.R), dir: held.dir(1, 0, 0.55), nrm: held.dir(1, 0, -0.15), pole: V(-0.9, -0.9, -0.1), grip: 'keys' };
      c.spec.nod = 0.1;
    }
    figure(c);
  }
  POSES.flute = (c) => windPose(c, 'flute');
  POSES.oboe = (c) => windPose(c, 'oboe');
  POSES.clarinet = (c) => windPose(c, 'clarinet');

  POSES.viola = (c) => violinPose(c, 'viola', 1.14);

  // the boot beside the right hip, the wing joint leaning across to the lips on its bocal
  POSES.bassoon = (c) => {
    const { k } = c;
    const wp = S.windParts;
    if (c.stance !== 'stand') lap(c);
    if (!wp) return figure(c);
    const inst = wp.windBody('bassoon');
    const u = inst.userData;
    const rot = aim(UPY(), FRONT(), V(0.42, 0.89, 0.16), V(-0.1, 0, -1));
    const held = blow(c, inst, V(...u.mouth), rot, k);
    c.spec.armL = { palm: held.at(...u.hands.L), dir: held.dir(1, 0.15, 0.35), nrm: held.dir(1, 0, -0.35), pole: V(1, -0.7, 0.1), grip: 'keys' };
    c.spec.armR = { palm: held.at(...u.hands.R), dir: held.dir(-1, 0.1, 0.45), nrm: held.dir(-1, 0, -0.3), pole: V(-1, -0.45, -0.5), grip: 'keys' };
    c.spec.nod = 0.02;
    c.spec.turn = 0.06;
    figure(c);
  };

  // French horn: the coils in front of the chest, the bell resting by the right hip with the hand in it
  POSES.horn = (c) => {
    const { k, g } = c;
    const op = S.orchParts;
    if (c.stance !== 'stand') lap(c);
    if (!op) return figure(c);
    const inst = new T.Group();
    op.BRASS.horn2(inst, brassMat(), true);
    const coil = V(-3.6, 18.6, 0.5), bellAt = V(0, 2, 0);
    const down = V(-0.45, -0.7, -0.55);
    const rot = aim(bellAt.clone().sub(coil), V(0, 0, 1), down, V(0.25, 0, 1));
    const lips = blowAt(c);
    const held = hold(g, inst, coil, lips.clone().add(V(-3.5 * k, -13 * k, 8.5 * k)), rot, k);
    // the mouthpipe: from the valves up to the mouthpiece at the lips
    const from = held.at(-5.4, 18, 1.5);
    tubeThrough(g, [from, from.clone().lerp(lips, 0.45).add(V(0.6 * k, 0.4 * k, 2.6 * k)), lips.clone().add(V(0.05 * k, -0.5 * k, 1.5 * k)), lips.clone().add(V(0, -0.05 * k, 0.45 * k))], 0.27 * k, brassMat(), 32);
    rod(g, lips.clone().add(V(0, -0.1 * k, 0.55 * k)).toArray(), lips.toArray(), 0.34 * k, MAT.chrome(), 12);
    c.spec.armL = { palm: held.at(-3.4, 15.4, 3.2), dir: held.dir(0.35, 1, -0.25), nrm: held.dir(0, 0.1, -1), pole: V(0.9, -0.85, 0), grip: 'keys' };
    c.spec.armR = { palm: held.at(0.9, 3.4, 1.4), dir: held.dir(-0.15, 1, -0.3), nrm: held.dir(0, 0, -1), pole: V(-1, -0.3, -0.5), grip: 'relaxed' };
    c.spec.nod = 0.04;
    figure(c);
  };

  // tuba, euphonium and horns held upright on the lap, mouthpiece turned in to the lips
  function uprightBrass(c, s) {
    const { k, g } = c;
    const op = S.orchParts;
    if (c.stance !== 'stand') lap(c);
    if (!op) return figure(c);
    const inst = new T.Group();
    op.BRASS.tuba2(inst, brassMat());
    // turned round so the valves face the player, the bell up beside the right of the head
    const lips = blowAt(c);
    const held = hold(g, inst, V(-9.6, 30.6, 4.4), lips.clone().add(V(-3.2 * k, -0.4 * k, 6.4 * k)), [-0.05, PI, -0.12], s * k);
    tubeThrough(g, [held.at(-9.6, 30.6, 4.4), lips.clone().add(V(-1.1 * k, -0.05 * k, 3 * k)), lips.clone().add(V(0, 0, 0.3 * k))], 0.28 * s * k, brassMat(), 20);
    c.spec.armR = { palm: held.at(-2.2, 21.4, 4.6), dir: held.dir(-0.2, -0.3, -1), nrm: held.dir(0, -1, 0), pole: V(-1, -0.5, -0.3), grip: 'keys' };
    c.spec.armL = { palm: held.at(3.6, 12.5, 3.4), dir: held.dir(0.3, 0.1, -1), nrm: held.dir(-0.5, 0, -0.8), pole: V(1, -0.55, -0.3), grip: 'wrap' };
    c.spec.look = -0.1;
    figure(c);
  }
  const blowAt = (c) => moved(c, c.B.lip).add(V(0, 0, 0.2 * c.k));
  POSES.tuba = (c) => uprightBrass(c, 0.9);
  POSES.euph = (c) => uprightBrass(c, 0.68);
  POSES.baritone = (c) => uprightBrass(c, 0.62);
  POSES.thorn = (c) => uprightBrass(c, 0.52);

  // concert harp resting back on the right shoulder, a hand each side of the strings
  POSES.harp = (c) => {
    const { k, g } = c;
    if (c.stance === 'sit') chair(g, k, -3 * k, c.chairCol);
    if (S.registry.harp) {
      const lean = new T.Group();
      lean.position.set(-3.4 * k, 0, 15 * k);
      lean.rotation.x = -0.1;
      g.add(lean);
      const harp = new T.Group();
      harp.rotation.y = -PI / 2;
      harp.scale.setScalar(k * 0.97);
      lean.add(harp);
      S.registry.harp.build(harp, {}, 40, 72, 22);
    }
    const h = c.spec.hips;
    c.spec.armR = { palm: V(-5.2 * k, h.y + 13.5 * k, 8 * k), dir: V(0.2, 0.35, 0.92), nrm: V(1, 0, -0.15), pole: V(-1, -0.65, -0.3), grip: 'pick' };
    c.spec.armL = { palm: V(-1.4 * k, h.y + 15.5 * k, 12.5 * k), dir: V(-0.3, 0.25, 0.92), nrm: V(-1, 0, 0.1), pole: V(0.8, -0.9, -0.2), grip: 'pick' };
    c.spec.turn = -0.08;
    c.spec.look = -0.1;
    c.spec.nod = 0.06;
    figure(c);
  };

  // percussion and timpani: standing with a mallet in each hand
  POSES.mallets = (c) => {
    const { k, B, g } = c;
    if (c.stance !== 'stand') lap(c);
    const y = B.head[I.pelvis].y + 4.6 * k;
    c.spec.armL = { palm: moved(c, V(7.4 * k, y, 9.5 * k)), dir: V(-0.3, -0.12, 0.94), nrm: V(-0.35, -0.92, 0), pole: V(0.9, -0.5, -0.6), grip: 'stick' };
    c.spec.armR = { palm: moved(c, V(-7.4 * k, y + 1.6 * k, 9.5 * k)), dir: V(0.3, -0.02, 0.95), nrm: V(0.35, -0.92, 0), pole: V(-0.9, -0.5, -0.6), grip: 'stick' };
    c.spec.nod = 0.12;
    const P0 = figure(c);
    const wood = std(0xd9b27c, 0.5, 0, { key: 'stick' });
    const felt = std(0xece6d6, 0.85, 0, { key: 'felt' });
    for (const [hand, sx] of [[P0.handL, 1], [P0.handR, -1]]) {
      const tip = hand.clone().add(V(-sx * 2.4 * k, -1.2 * k, 11.5 * k));
      const butt = hand.clone().add(V(sx * 0.5 * k, 0.3 * k, -2.4 * k));
      rod(g, butt.toArray(), tip.toArray(), 0.24 * k, wood, 8);
      sphere(g, 0.85 * k, felt, tip.x, tip.y, tip.z, 12);
    }
  };

  // at a piano or celesta: on the bench, hands out to the keys (the piano is its own item)
  POSES.pianist = (c) => {
    const { k, g } = c;
    if (c.stance === 'sit' && S.registry.bench) {
      const b = new T.Group();
      b.position.z = -3 * k;
      b.scale.setScalar(k);
      g.add(b);
      S.registry.bench.build(b, {}, 30, 19, 13);
      c.spec.hips.y = 22.2 * k;
    }
    for (const [side, sx] of [['armL', 1], ['armR', -1]]) c.spec[side] = { palm: V(sx * 6.4 * k, 29.6 * k, 11 * k), dir: V(-sx * 0.1, -0.16, 1), nrm: V(0, -1, -0.16), pole: V(sx * 0.7, -0.5, -0.7), grip: 'keys' };
    c.spec.lean = 0.05;
    c.spec.nod = 0.14;
    figure(c);
  };

  // choir: standing tall, the music folder open in both hands
  POSES.choir = (c) => {
    const { k, B, g } = c;
    if (c.stance !== 'stand') lap(c);
    const y = B.head[I.spine_03].y - 2.5 * k;
    const z = front(B, 0, y - 4 * k, y + 4 * k) + 7 * k;
    const at = moved(c, V(0, y, z));
    const folder = new T.Group();
    folder.position.copy(at);
    folder.rotation.x = 0.55;
    g.add(folder);
    const cover = std(0x121216, 0.6, 0.05, { key: 'folder' }), paper = std(0xf4f1e8, 0.9, 0, { key: 'paper' });
    for (const sx of [-1, 1]) {
      const leaf = new T.Group();
      leaf.rotation.y = -sx * 0.16;
      folder.add(leaf);
      box(leaf, 8.4 * k, 11.2 * k, 0.24 * k, cover, sx * 4.3 * k, 0, 0.12 * k);
      box(leaf, 7.8 * k, 10.6 * k, 0.1 * k, paper, sx * 4.2 * k, 0, -0.06 * k);
    }
    for (const [side, sx] of [['armL', 1], ['armR', -1]]) c.spec[side] = { palm: at.clone().add(V(sx * 8 * k, -3.6 * k, 0.6 * k)), dir: V(-sx * 0.55, 0.3, 0.78), nrm: V(-sx * 0.8, 0.35, -0.5), pole: V(sx * 0.8, -0.9, -0.25), grip: 'wrap' };
    c.spec.nod = 0.1;
    c.spec.look = -0.04;
    figure(c);
  };

  // put the wheelchair under a figure whose hips were moved back or forward
  const wheelchairAt = (c, dz) => {
    const w = new T.Group();
    w.position.z = dz * c.k;
    c.g.add(w);
    wheelchair(w, c.k);
  };

  /* -------------------------------------------------------------- build */

  function performer(g, o, w, h, d) {
    const r = resolve(o);
    const k = h > 0 ? h / nominalH(r.inst, r.stance) : 1;
    const inner = new T.Group();
    g.add(inner);
    const B = P.body(bodyKey(r.sex, r.build), k, r.inst === 'vocal' || r.inst === 'choir', r.look.face);
    const astride = ['cello', 'drums', 'sticks', 'harp', 'bassoon'].includes(r.inst);
    const look = r.stance === 'stand' ? r.look : { ...r.look, seated: true, astride };
    const c = { g: inner, k, B, look, sex: r.sex, build: r.build, inst: r.inst, stance: r.stance, move: r.move, type: r.type, chairCol: o.chairCol, noRig: r.noRig, kbTop: o.kbTop, atStand: o.atStand, sax: o.sax };
    c.spec = base(c);
    // chairs and wheelchairs for poses that don't bring their own seat
    const ownSeat = ['cello', 'keys', 'drums', 'sticks', 'hurdy', 'dulcimer', 'harp', 'pianist'].includes(r.inst);
    if (r.stance === 'sit' && !ownSeat) chair(inner, k, -3 * k, c.chairCol);
    if (r.stance === 'wheels' && r.inst !== 'keys') wheelchair(inner, k);
    (POSES[r.inst] || POSES.none)(c);
    // centre the whole act on its spot
    const bb = new T.Box3().setFromObject(inner);
    if (isFinite(bb.min.x)) inner.position.set(-(bb.min.x + bb.max.x) / 2, 0, -(bb.min.z + bb.max.z) / 2);
    // the seat (or the feet) from the middle of the footprint, for setting out an orchestra
    g.userData.anchor = [inner.position.x, inner.position.z - (r.stance === 'sit' && r.inst !== 'drums' ? 3 * k : 0)];
    // where the face ended up, for the close-up in the performer window
    if (c.figure) {
      g.userData.head = c.figure.head.clone().add(inner.position);
      g.userData.mouth = c.figure.mouth.clone().add(inner.position).toArray(); // for mic stands (js/app.js)
    }
  }

  S.define('person', { build: (g, o, w, h, d) => performer(g, o, w, h, d) });

  const ofLabel = (list, v) => (list.find((x) => x[0] === v) || list[0])[1];
  window.SP.performers = {
    LOOKS,
    SEXES, BUILDS, SKINS, HAIR_COLS, CLOTH_COLS, TOPS, BOTTOMS, SHOES, HATS, BEARDS, INSTRUMENTS, STANCES, MOVES, GUITARS, BASSES, HAIRS: P.HAIR_STYLES,
    stancesFor, movesFor, resolve, refFor, labelFor, size, ofLabel, BASE_LOOK, LOOK_KEYS,
  };
})();
