/*
 * Starting templates. Positions are in feet from the stage's upstage-left
 * corner (top-left of the plot). The front of the stage is at the bottom.
 * `add(libraryId, xFt, yFt, extra)` places an item centred at that point.
 * People are left out when "With performers / models" is unticked.
 * `add.drummer(kit)`, `add.keys(keyboard)` and `add.percussion(congas)` put a
 * player on equipment already placed. `add.player(ref, instrument, ...)` places
 * a performer, or their instrument on its stand when performers are off.
 * `add.holds(instrument, ...)` puts an instrument in a player's hands.
 * `add.world`, `add.drape` and `add.rig` set off-stage areas, the backdrop and
 * lighting trusses.
 * Vocal mic stands reach the singer's mouth by themselves (js/app.js).
 */
(function () {
  const SP = (window.SP = window.SP || {});

  // turn (degrees) that points an item's front, or a wedge's sloped face, from a to b
  const front = (ax, ay, bx, by) => Math.round((Math.atan2(ax - bx, by - ay) * 180) / Math.PI + 360) % 360;
  const wedgeAt = (ax, ay, bx, by) => Math.round((Math.atan2(bx - ax, ay - by) * 180) / Math.PI + 360) % 360;
  // DJ players and mixer butted up side by side, left to right, centred on x
  const sideBySide = (add, refs, x, y) => {
    const w = refs.map((r) => SP.libraryById[r].w / 12);
    let at = x - w.reduce((a, b) => a + b, 0) / 2 - 0.02 * (refs.length - 1);
    refs.forEach((r, i) => {
      add(r, at + w[i] / 2, y, { showLabel: false });
      at += w[i] + 0.04;
    });
  };

  SP.templates = [
    {
      id: 'blank',
      name: 'Blank stage',
      desc: 'An empty 32 × 20 ft stage.',
      stage: { w: 32, d: 20 },
      build() {},
    },
    {
      id: 'rock4',
      name: 'Four-piece band',
      desc: 'Drums on a riser, guitar, bass, lead vocal, wedges.',
      stage: { w: 32, d: 24 },
      build(add) {
        add('riser-drum', 16, 6);
        add.drummer(add('kit-5', 16, 6, { showLabel: false }));
        add('drumfill', 21.4, 4.5);
        add('cab-412', 7, 7.5, { label: 'Gtr amp' });
        add('bass-810', 25, 7.5, { label: 'Bass amp' });
        // power and stage boxes behind the drum riser and the amps
        add('stagebox-16', 14, 1, { label: 'Stage box' });
        add('ac-quad', 17.5, 1);
        add('ac-quad', 7, 6);
        add('ac-quad', 25, 6);
        add('di', 27, 7.5, { label: 'Bass DI' });
        add.player('p-guitar', 'rl-lespaul', 8, 15, { label: 'Guitar / BV' });
        add('pedalboard-m', 7.4, 16.7, { showLabel: false });
        add('mic-boom', 8.5, 17.9, { label: 'BV mic' });
        add('p-vocal', 16, 16.2, { label: 'Lead vocal' });
        add('mic-straight', 15.8, 16.8, { label: 'Lead vox' });
        add.player('p-bass', 'rl-pbass', 24, 15, { label: 'Bass / BV' });
        add('pedalboard-m', 24.6, 16.7, { showLabel: false });
        add('mic-boom', 23.5, 17.9, { label: 'BV mic', flip: true });
        add('wedge-12', 8, 21.8);
        add('wedge-12', 14.5, 21.8);
        add('wedge-12', 17.5, 21.8);
        add('wedge-12', 24, 21.8);
      },
    },
    {
      id: 'realrock',
      name: 'Rock band full setup',
      desc: 'Drum and keys risers, amps, side fills, flown PA, sub stacks, monitor and lighting worlds.',
      stage: { w: 36, d: 26 },
      build(add) {
        add('rl-drum-riser-skirt', 18, 6);
        add.drummer(add('rl-kit-ludwig', 18, 6, { showLabel: false }));
        add('rl-drumfill-sb18', 20.9, 3.6, { rot: front(20.9, 3.6, 18, 4.6), label: 'Drum fill' });
        add('rl-litedeck-84', 6, 5);
        add.keys(add('rl-nord-double', 6, 4.9, { label: 'Keys', rot: 180 }));
        add('rl-db-m2', 3.3, 4.2, { rot: wedgeAt(3.3, 4.2, 6, 3.7), label: 'Keys wedge' });
        add('rl-km210', 8.7, 4.6, { rot: front(6, 3.7, 8.7, 4.6), label: 'Keys BV' });
        // amps lined up, square to the audience
        add('rl-halfstack', 12, 9, { label: 'Gtr amp' });
        add('rl-ac30', 24, 9, { label: 'Gtr 2 amp' });
        add('rl-svt-rig', 27.2, 9, { label: 'Bass amp' });
        add('rl-lespaul', 9.8, 9.3, { label: 'Spare gtr' });
        add('rl-pbass', 29.8, 9.3, { label: 'Spare bass' });
        // power and stage boxes behind the drum riser and the amps
        add('stagebox-32', 16.5, 1, { label: 'Stage box' });
        add('ac-quad', 19.5, 1);
        add('ac-quad', 12, 7.6);
        add('ac-quad', 24, 7.6);
        add('ac-quad', 27.2, 7.6);
        // front line: pedalboard, then the mic stand, three across (Mike's layout, 25 Dec)
        add.player('p-guitar', 'rl-lespaul', 10, 17.8, { label: 'Gtr / BV' }, 15.8);
        add('pedalboard-l', 10, 19, { showLabel: false });
        add('rl-km210', 10, 20.5, { label: 'Gtr / BV' });
        add('p-vocal', 18, 19.9, { label: 'Lead vocal' });
        add('rl-km260', 18, 20.5, { label: 'Lead vox' });
        add.player('p-bass', 'rl-pbass', 26, 17.8, { label: 'Bass / BV' }, 15.8);
        add('pedalboard-m', 26, 19, { showLabel: false });
        add('rl-km210', 26, 20.5, { label: 'Bass / BV' });
        add('rl-db-m2', 10, 23.2);
        add('rl-db-m2', 16.5, 23.2);
        add('rl-db-m2', 19.5, 23.2);
        add('rl-db-m2', 26, 23.2);
        // side fills in the front corners: two ARCS II on two KS28s, pointing across
        add('rl-sidefill-arcs', 1, 23.5, { rot: 270, label: 'Side fill' });
        add('rl-sidefill-arcs', 35, 23.5, { rot: 90, label: 'Side fill' });
        // the PA flies over its sub stacks
        add('rl-kara-flown', -3.5, 27.6, { label: 'PA L' });
        add('rl-kara-flown', 39.5, 27.6, { label: 'PA R' });
        add('rl-substack', -3.5, 27.6, { label: 'Subs L' });
        add('rl-substack', 39.5, 27.6, { label: 'Subs R' });
        // black cloth upstage
        add.drape({ mat: 'black' });
        // monitor world downstage left, lighting world downstage right
        add.world('monitor', 41.5, 21, 11, 10);
        add.world('lighting', -4, 20, 8, 12);
        add('rl-sd12', 38.5, 21.5, { rot: 270, label: 'Monitors' });
        add('p-crew', 41.5, 22, { rot: 90, label: 'Monitor eng', showLabel: false });
        add('rl-rack12-double', 45.5, 21.5, { rot: 90, label: 'Mon rack' });
        add('ac-quad', 41.2, 20.6);
      },
    },
    {
      id: 'acoustic',
      name: 'Acoustic duo',
      desc: 'Two seated players with acoustic guitars and vocals.',
      stage: { w: 20, d: 12 },
      build(add) {
        const gtr1 = add('gtr-acoustic', 5.2, 6.5, { rot: 0 });
        add.holds(gtr1, 'g-acoustic-guitarist-seated-male-female', 7, 6, { label: 'Player 1', mo: { sex: 'm', hair: 'short', beard: 'short', top: 'shirt', topCol: '#2f4d74' } });
        add('mic-boom', 7, 8.5, { label: 'Vox 1' });
        const gtr2 = add('gtr-acoustic', 14.8, 6.5);
        add.holds(gtr2, 'g-acoustic-guitarist-seated-male-female', 13, 6, { label: 'Player 2' });
        add('mic-boom', 13, 8.5, { label: 'Vox 2', flip: true });
        add('wedge-12', 7, 10.8);
        add('wedge-12', 13, 10.8);
        add('ac-double', 10, 4);
      },
    },
    {
      id: 'dj',
      name: 'DJ set',
      desc: 'DJ riser with players, mixer and big side fills.',
      stage: { w: 24, d: 16 },
      build(add) {
        // Mike's layout (25 Dec): the booth at the front edge of the riser
        add('riser-8x8', 12, 6);
        add('dj-table', 12, 8.5, { showLabel: false });
        sideBySide(add, ['rl-cdj3000', 'rl-djm-a9', 'rl-cdj3000'], 12, 8.5);
        add('p-dj', 12, 6.7);
        // side fills: the "Texas headphones", two SB18s with three Kara arced at
        // the DJ, tight against each side of the riser
        add('rl-dj-texas', 7, 6.5, { rot: 270, label: 'DJ fill' });
        add('rl-dj-texas', 17, 6.5, { rot: 90, label: 'DJ fill' });
        add('ac-quad', 14.2, 2.4);
      },
    },
    {
      id: 'worship',
      name: 'Worship band',
      desc: 'Drums behind a screen, keys, guitars, bass, vocals and a pulpit.',
      stage: { w: 36, d: 24 },
      build(add) {
        add('rl-drum-riser-big', 18, 5.5);
        add.drummer(add('kit-4', 18, 4.6, { showLabel: false }));
        add('shield-5', 18, 7.9, { showLabel: false });
        add.keys(add('kb-88', 5.5, 13.5, { label: 'Keys', rot: 180 }));
        add('combo-212', 28, 8, { label: 'Gtr amp' });
        add('stagebox-16', 17, 0.8, { label: 'Stage box' });
        add('ac-quad', 20.5, 0.8);
        add('ac-quad', 28, 6.8);
        add.player('p-guitar', 'rl-lespaul', 30, 14.5);
        add('pedalboard-m', 29.4, 16.1, { showLabel: false });
        add.player('p-bass', 'rl-pbass', 24.8, 13.8);
        add('pedalboard-m', 25.4, 15.4, { showLabel: false });
        add('di', 26.5, 11.5, { label: 'Bass DI' });
        add('p-bvox', 10.5, 18.4, { label: 'Vox 1' });
        add('p-vocal', 18, 19.2, { label: 'Worship leader' });
        add('p-bvox', 25.5, 18.4, { label: 'Vox 2' });
        add('mic-boom', 10.5, 20.3);
        add('mic-boom', 18, 21.1);
        add('mic-boom', 25.5, 20.3);
        add('gtr-acoustic', 20.9, 19.4);
        add('pulpit', 32.5, 20.5);
        add('iem', 9, 17.6);
        add('iem', 16.5, 18.4);
        add('iem', 24, 17.6);
      },
    },
    {
      id: 'festival',
      name: 'Festival stage',
      desc: '60 × 40 ft stage with rolling risers, backstage, wings, monitor world and a big PA.',
      stage: { w: 60, d: 40 },
      build(add) {
        // a 26 ft backdrop with the backstage behind it, wings and monitor world
        add.drape({ height: 26 * 12, mat: 'star' });
        add.rig({ us: true, ms: false, ds: true, front: false, beams: false, trim: 30 * 12 });
        add.world('backwing', 30, -11, 100, 22, 'Backstage');
        add.world('wingSR', -10, 20, 20, 40);
        add.world('wingSL', 70, 8, 20, 16);
        add.world('monitor', 70, 28, 20, 24);
        const deck = (x, y, w, d, label) => add('riser-rolling', x, y, { w, d, label, ...(w === 12 || d === 4 ? { mo: { wheels: true, unitL: 96 } } : {}) });
        // backline on rolling risers
        deck(30, 9, 12, 8, 'Drums');
        add.drummer(add('rl-kit-pearl', 30, 9.4, { showLabel: false }));
        add('rl-drumfill-sb18', 34.6, 7, { rot: front(34.6, 7, 30, 7.6), label: 'Drum fill' });
        deck(18, 8, 8, 4, 'Gtr amps');
        add('rl-halfstack', 16.6, 8, { label: 'Gtr 1' });
        add('rl-halfstack', 19.6, 8, { label: 'Gtr 1' });
        deck(42, 8, 8, 4, 'Bass + gtr 2');
        add('rl-svt-rig', 40.6, 8, { label: 'Bass amp' });
        add('rl-ac30', 43.4, 8, { label: 'Gtr 2 amp' });
        deck(8.5, 12, 8, 8, 'Keys');
        add.keys(add('kb-88', 8.5, 12.4, { label: 'Keys', rot: 180 }));
        add('rl-db-m2', 5.4, 10.4, { rot: wedgeAt(5.4, 10.4, 8.5, 11), label: 'Keys wedge' });
        add('rl-km210', 11.3, 12.2, { rot: front(8.5, 11, 11.3, 12.2), label: 'Keys BV' });
        deck(52, 12, 8, 8, 'Perc');
        add.percussion(add('congas-3', 52, 12.6));
        add('rl-db-m2', 55, 10.4, { rot: wedgeAt(55, 10.4, 52, 11.6), label: 'Perc wedge' });
        // power and stage boxes behind the risers
        add('stagebox-32', 28.5, 3.4, { label: 'Stage box' });
        add('distro', 32.5, 3.4);
        add('stagebox-8', 8.5, 6.6);
        add('stagebox-8', 52, 6.6);
        add('ac-quad', 18, 4.8);
        add('ac-quad', 42, 4.8);
        // front line
        add.player('p-guitar', 'rl-lespaul', 19, 29, { label: 'Gtr / BV' });
        add('pedalboard-l', 18.4, 30.8, { showLabel: false });
        add('mic-boom', 19.6, 31.2, { label: 'Gtr BV' });
        add('p-vocal', 30, 31, { label: 'Lead vocal' });
        add('mic-straight', 29.8, 31.6, { label: 'Lead vox' });
        add.player('p-bass', 'rl-pbass', 41, 29, { label: 'Bass / BV' });
        add('pedalboard-m', 41.6, 30.8, { showLabel: false });
        add('mic-boom', 40.4, 31.2, { label: 'Bass BV', flip: true });
        add('wedge-15', 19, 36);
        add('wedge-15', 28.2, 36.4);
        add('wedge-15', 31.8, 36.4);
        add('wedge-15', 41, 36);
        // side fills flown at the edges, pointing across the stage
        add('rl-sidefill-flown', 1.5, 27, { rot: 270, label: 'Side fill' });
        add('rl-sidefill-flown', 58.5, 27, { rot: 90, label: 'Side fill' });
        // big PA: flown K1 and outfill, sub line and front fills
        add('rl-k1-flown', -4, 42, { h: 32 * 12, mo: { box: 'k1', n: 16, flown: true }, label: 'PA L' });
        add('rl-k1-flown', 64, 42, { h: 32 * 12, mo: { box: 'k1', n: 16, flown: true }, label: 'PA R' });
        add('rl-k2-flown', -11, 43, { h: 28 * 12, label: 'Out fill L' });
        add('rl-k2-flown', 71, 43, { h: 28 * 12, label: 'Out fill R' });
        for (let i = 0; i < 6; i++) {
          const x = 10 + i * 8;
          add('rl-ks28', x, 43.6, { showLabel: false });
          add('rl-ks28', x, 43.6, { showLabel: i === 0, label: 'Subs' });
        }
        [16, 25, 35, 44].forEach((x) => add('rl-frontfill', x, 39.5, { showLabel: false }));
        // backstage: the next act's backline waiting on rolling risers
        deck(16, -10, 8, 8, 'Next band');
        add('rl-halfstack', 14.5, -10.6);
        add('rl-svt-rig', 17.6, -10.6);
        deck(30, -10, 8, 8, 'Next band drums');
        add('rl-kit-sonor', 30, -10, { showLabel: false });
        deck(44, -10, 8, 8, 'Next band keys');
        add('rl-nord-stage-88', 44, -9.5, { rot: 180 });
        add('rl-twin', 44, -12);
        add('rl-rack12-double', -12, 4, { label: 'Cases' });
        add('distro', -15, 9);
        // monitor world: desks one behind another, facing the stage
        add('rl-sd12', 63.5, 30, { rot: 270, label: 'Mon desk 1' });
        add('p-crew', 66.4, 30, { rot: 90, label: 'Monitor eng', showLabel: false });
        add('rl-s5000', 70, 30, { rot: 270, label: 'Mon desk 2' });
        add('p-crew', 72.9, 30, { rot: 90, label: 'Monitor tech', showLabel: false });
        add('rl-av-s6l32d', 76.4, 30, { rot: 270, label: 'Mon desk 3' });
        add('rl-rack12-double', 64, 20, { label: 'Mon rack' });
        add('rl-rack12-double', 70, 20, { label: 'Radio rack' });
        add('distro', 75, 20);
      },
    },
  ];
})();
