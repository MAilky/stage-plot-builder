/*
 * Starting templates. Positions are in feet from the stage's upstage-left
 * corner (top-left of the plot). The front of the stage is at the bottom.
 * `add(libraryId, xFt, yFt, extra)` places an item centred at that point.
 * People are left out when "With people" is unticked. `add.drummer(kit)`,
 * `add.keys(keyboard)` and `add.percussion(congas)` put a player on equipment
 * already placed, and `add.holds(instrument, ...)` puts it in a player's hands.
 */
(function () {
  const SP = (window.SP = window.SP || {});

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
        add('drumfill', 21, 4.5);
        add('cab-412', 7, 7, { label: 'Gtr amp' });
        add('bass-810', 25, 7, { label: 'Bass amp' });
        add('p-guitar', 8, 15.4, { label: 'Guitar / BV' });
        add('mic-boom', 8, 18, { label: 'BV mic' });
        add('pedalboard-m', 10.2, 16.4);
        add('p-vocal', 16, 16.6, { label: 'Lead vocal' });
        add('mic-straight', 16, 18.5, { label: 'Lead vox' });
        add('p-bass', 24, 15.4, { label: 'Bass / BV' });
        add('mic-boom', 24, 18, { label: 'BV mic', flip: true });
        add('wedge-12', 8, 21.8);
        add('wedge-12', 14.5, 21.8);
        add('wedge-12', 17.5, 21.8);
        add('wedge-12', 24, 21.8);
        add('ac-quad', 16, 9.8);
        add('ac-quad', 7, 9);
        add('ac-quad', 25, 9);
        add('di', 25.8, 13);
      },
    },
    {
      id: 'realrock',
      name: 'Rock band, real equipment',
      desc: 'LiteDeck drum riser, Marshall, Ampeg, Nord, K&M stands, d&b wedges, Kara PA.',
      stage: { w: 36, d: 26 },
      build(add) {
        add('rl-drum-riser-skirt', 18, 6);
        add.drummer(add('rl-kit-ludwig', 18, 6, { showLabel: false }));
        add('rl-litedeck-84', 6, 5);
        add.keys(add('rl-nord-double', 6, 5, { label: 'Keys', rot: 180 }));
        add('rl-halfstack', 11.5, 9.5, { label: 'Gtr amp' });
        add('rl-lespaul', 14, 11.5, { label: 'Spare gtr' });
        add('rl-svt-rig', 27, 9.5, { label: 'Bass amp' });
        add('rl-pbass', 29.5, 11.5, { label: 'Spare bass' });
        add('rl-ac30', 33, 6, { label: 'Gtr 2 amp' });
        add('rl-km210', 10, 18.5, { label: 'Gtr / BV' });
        add('rl-km260', 18, 19.5, { label: 'Lead vox' });
        add('rl-km210', 26, 18.5, { label: 'Bass / BV' });
        add('rl-km210', 6, 9.5, { label: 'Keys BV' });
        add('p-guitar', 10, 16.3, { label: 'Gtr / BV' });
        add('p-vocal', 18, 17.7, { label: 'Lead vocal' });
        add('p-bass', 26, 16.3, { label: 'Bass / BV' });
        add('rl-db-m2', 10, 23.2);
        add('rl-db-m2', 16.5, 23.2);
        add('rl-db-m2', 19.5, 23.2);
        add('rl-db-m2', 26, 23.2);
        add('rl-db-m4', 23.5, 7, { rot: 270, label: 'Drum fill' });
        add('rl-sidefill-kara', 1.8, 15, { rot: 90 });
        add('rl-sidefill-kara', 34.2, 15, { rot: 270 });
        add('rl-kara-flown', -3, 21, { label: 'PA L' });
        add('rl-kara-flown', 39, 21, { label: 'PA R' });
        add('rl-ks28', -3, 25, { label: 'Sub L' });
        add('rl-ks28', 39, 25, { label: 'Sub R' });
        add('rl-rack12-double', 33, 1.8, { label: 'Mon rack' });
        add('rl-sd12', 42, 10, { rot: 270, label: 'Monitors' });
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
      desc: 'DJ table with players, mixer and booth monitors.',
      stage: { w: 24, d: 16 },
      build(add) {
        add('riser-8x4', 12, 8);
        add('dj-table', 12, 8);
        add('cdj', 9.6, 8);
        add('dj-mixer', 12, 8);
        add('cdj', 14.4, 8);
        add('p-dj', 12, 6);
        add('booth-mon', 6.6, 7, { rot: 270 });
        add('booth-mon', 17.4, 7, { rot: 90 });
        add('ac-quad', 12, 5);
      },
    },
    {
      id: 'worship',
      name: 'Worship band',
      desc: 'Drums, keys, guitars, bass, vocals and a pulpit.',
      stage: { w: 36, d: 24 },
      build(add) {
        add('riser-drum', 18, 5);
        add.drummer(add('kit-4', 18, 5));
        add('shield-5', 18, 9.6);
        add.keys(add('kb-88', 7, 10, { label: 'Keys', rot: 180 }));
        add('combo-212', 26, 6, { label: 'Gtr amp' });
        add('p-guitar', 27, 12);
        add('p-bass', 22, 12);
        add('di', 22, 9.5, { label: 'Bass DI' });
        add('p-vocal', 12, 16, { label: 'Vox 1' });
        add('p-vocal', 18, 16.5, { label: 'Worship leader' });
        add('gtr-acoustic', 20.6, 16.4);
        add('p-vocal', 24, 16, { label: 'Vox 2' });
        add('mic-boom', 12, 18.3);
        add('mic-boom', 18, 18.8);
        add('mic-boom', 24, 18.3);
        add('pulpit', 31, 19);
        add('iem', 12, 14.5);
        add('iem', 18, 14.8);
        add('iem', 24, 14.5);
      },
    },
    {
      id: 'festival',
      name: 'Festival stage',
      desc: '40 × 30 ft stage with rolling risers, truss and PA wings.',
      stage: { w: 40, d: 30 },
      build(add) {
        add('truss-10', 10, 1.5);
        add('truss-10', 20, 1.5);
        add('truss-10', 30, 1.5);
        add('riser-rolling', 20, 9, { label: 'Drums' });
        add.drummer(add('kit-5', 20, 9));
        add('riser-rolling', 9, 11, { w: 8, d: 6, label: 'Keys' });
        add.keys(add('kb-88', 9, 11.5, { rot: 180 }));
        add('riser-rolling', 31, 11, { w: 8, d: 6, label: 'Perc' });
        add.percussion(add('congas-3', 31, 11));
        add('p-vocal', 20, 25.3, { label: 'Lead vocal' });
        add('sub-218', -3, 26, { label: 'Sub L' });
        add('sub-218', 43, 26, { label: 'Sub R' });
        add('line-array', -3, 22, { label: 'PA L' });
        add('line-array', 43, 22, { label: 'PA R' });
        add('mic-straight', 20, 27, { label: 'Lead vox' });
        add('wedge-15', 18.4, 28.8);
        add('wedge-15', 21.6, 28.8);
        add('sidefill', 1.5, 16, { rot: 270 });
        add('sidefill', 38.5, 16, { rot: 90 });
      },
    },
  ];
})();
