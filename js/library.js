/*
 * Gear library. All sizes are real-world, in INCHES:
 *   w = width (side to side, facing the audience)
 *   d = depth (front to back)
 *   h = height (kept for a future 3D view and for the item list)
 *
 * Fields:
 *   art     name of an outline drawing in js/art.js
 *   img     optional path to your own artwork (SVG or high-res PNG), e.g.
 *           'assets/gear/marshall-4x12.svg'. When set it is used instead of `art`.
 *   o       options passed to the drawing (labels, number of keys, ...)
 *   inputs  channels this item adds to the input list: [name, mic/DI, stand]
 *   mon     true if the item is a monitor (adds a monitor mix)
 *   free    true if it can be stretched freely (risers, staging, areas);
 *           otherwise resizing keeps its proportions unless you untick "Lock aspect".
 *
 * To add gear, copy a line and change it. Categories appear in the order below.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const items = [];
  let cat = '';
  const C = (name) => (cat = name);
  const I = (id, name, art, w, d, h, extra = {}) => items.push({ id, name, cat, art, w, d, h, ...extra });
  const ft = (n) => n * 12;

  C('Staging & Risers');
  I('riser-8x4', 'Riser 8×4 ft', 'riser', ft(8), ft(4), 16, { free: true, o: {} });
  I('riser-8x8', 'Riser 8×8 ft', 'riser', ft(8), ft(8), 16, { free: true, o: {} });
  I('riser-4x4', 'Riser 4×4 ft', 'riser', ft(4), ft(4), 16, { free: true, o: {} });
  I('riser-6x8', 'Riser 6×8 ft', 'riser', ft(6), ft(8), 16, { free: true, o: {} });
  I('riser-rolling', 'Rolling riser 8×8 ft', 'riser', ft(8), ft(8), 24, { free: true, o: { wheels: true, label: 'ROLLING' } });
  I('riser-drum', 'Drum riser 8×8 ft', 'riser', ft(8), ft(8), 24, { free: true, o: { label: 'DRUMS' } });
  I('deck-2x1m', 'Stage deck 2×1 m', 'riser', 78.74, 39.37, 16, { free: true, o: {} });
  I('stairs-3', 'Stairs (3 steps)', 'stairs', 36, 36, 24, { free: true, o: { steps: 3 } });
  I('stairs-2', 'Stairs (2 steps)', 'stairs', 36, 24, 16, { free: true, o: { steps: 2 } });
  I('thrust', 'Thrust', 'stage', ft(8), ft(8), 36, { free: true, o: { shape: 'rect' }, stage: true });
  I('thrust-angled', 'Angled thrust', 'stage', ft(12), ft(6), 36, { free: true, o: { shape: 'angled' }, stage: true });
  I('catwalk', 'Catwalk', 'stage', ft(4), ft(20), 36, { free: true, o: { shape: 'rect' }, stage: true });
  I('catwalk-round', 'Catwalk, round end', 'stage', ft(6), ft(20), 36, { free: true, o: { shape: 'roundend' }, stage: true });
  I('front-rounded', 'Rounded front', 'stage', ft(24), ft(4), 36, { free: true, o: { shape: 'roundfront' }, stage: true });
  I('front-pointed', 'Pointed front', 'stage', ft(16), ft(6), 36, { free: true, o: { shape: 'pointed' }, stage: true });
  I('platform-round', 'Round platform', 'stage', ft(10), ft(10), 36, { free: true, o: { shape: 'round' }, stage: true });
  // crowd barriers sit with the stage furniture, not with the risers (Mike, 23 Dec)
  C('Cases & Furniture');
  I('barrier', 'Crowd barrier (1 m)', 'barrier', 39.4, 47, 47, { o: {} });
  // the rest of the crowd barrier range (Mike, 23 Dec), sized from the StageDex range
  I('barrier-end', 'Crowd barrier end piece', 'barrier', 39.4, 47, 47, { mo: { kind: 'end', side: 1 } });
  I('barrier-gate', 'Crowd barrier gate (1 m)', 'barrier', 39.4, 47, 47, { mo: { kind: 'gate' } });
  I('barrier-snake-100', 'SnakeGate barrier, 100 cm (cable pass + door)', 'barrier', 39.4, 47, 47, { mo: { kind: 'snake' } });
  I('barrier-snake-50', 'SnakeGate barrier, 50 cm (cable pass + door)', 'barrier', 19.7, 47, 47, { mo: { kind: 'snake' } });
  I('barrier-flex', 'Crowd barrier flex corner (90° to 270°)', 'barrier', 30, 47, 47, { mo: { kind: 'flex', bend: 90 }, bend: [90, 270, 15] });
  I('barrier-cb-90', 'Crowd barrier corner base 90°', 'barrier', 30, 47, 47, { mo: { kind: 'flex', bend: 90 }, bend: [90, 270, 15] });
  I('barrier-cb-135', 'Crowd barrier corner base 135°', 'barrier', 30, 47, 47, { mo: { kind: 'flex', bend: 135 }, bend: [90, 270, 15] });
  I('barrier-vario', 'Vario barrier (hinged, -60° to +60°)', 'barrier', 39.4, 47, 47, { mo: { kind: 'vario', bend: 30 }, bend: [-60, 60, 5] });
  [5, 22.5, 45].forEach((a) => {
    I(`barrier-fc-in-${a}`, `Crowd barrier fixed corner ${a}° inside`, 'barrier', 39.4, 47, 47, { mo: { kind: 'fixed', bend: a } });
    I(`barrier-fc-out-${a}`, `Crowd barrier fixed corner ${a}° outside`, 'barrier', 39.4, 47, 47, { mo: { kind: 'fixed', bend: -a } });
  });
  I('barrier-step', 'Barrier extension step (pit side)', 'barrier', 39.4, 24, 20, { mo: {} });
  I('barrier-lineup', 'LineUpGate entry (2 lanes)', 'barrier', 47.2, 90.5, 47, { mo: { lanes: 2 } });

  C('Guitars');
  I('gtr-electric', 'Electric guitar', 'guitar', 13, 39, 3, { inputs: [] });
  I('gtr-electric-2', 'Electric guitar (2nd)', 'guitar', 13, 39, 3);
  I('gtr-acoustic', 'Acoustic guitar', 'acoustic', 16, 41, 5, { inputs: [['Acoustic Gtr', 'DI', '']] });
  I('gtr-12', '12-string acoustic', 'acoustic', 16.5, 42, 5, { inputs: [['12-string Gtr', 'DI', '']] });
  I('gtr-classical', 'Classical guitar', 'acoustic', 14.5, 39, 4, { inputs: [['Classical Gtr', 'Condenser', 'Short boom']] });
  I('gtr-stand', 'Guitar stand', 'guitarstand', 12, 14, 30);
  I('gtr-rack', 'Guitar rack (5)', 'guitarrack', 30, 18, 30, { o: { slots: 5 } });
  I('pedalboard-s', 'Pedalboard (small)', 'pedalboard', 18, 8, 3, { o: { pedals: 3 } });
  I('pedalboard-m', 'Pedalboard (medium)', 'pedalboard', 24, 13, 4, { o: { pedals: 5 } });
  I('pedalboard-l', 'Pedalboard (large)', 'pedalboard', 32, 16, 4, { o: { pedals: 7 } });
  I('modeller', 'Floor amp modeller', 'pedalboard', 21, 11, 4, { o: { pedals: 4 }, inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-profiler-stage', 'Profiler Stage', 'pedalboard', 18.5, 10.2, 3.35, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-profiler-player', 'Profiler Player', 'pedalboard', 5.7, 6.5, 2.7, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-profiler-3u', 'Profiler Rack (3U in a case)', 'pedalboard', 21, 13, 8.6, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-qc', 'Quad Cortex', 'pedalboard', 11.4, 7.5, 1.9, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-helix', 'Helix Floor', 'pedalboard', 22, 11.8, 3.35, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-hx', 'HX Stomp', 'pedalboard', 7, 5, 2.6, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-gt1000', 'GT-1000', 'pedalboard', 18.2, 9.8, 2.75, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-tmpro', 'Tone Master Pro', 'pedalboard', 14.6, 10.3, 3.8, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-tonex', 'TONEX Pedal', 'pedalboard', 6.9, 5.6, 2.2, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });
  I('modeller-am4', 'AM4 modeller', 'pedalboard', 10, 6.3, 3, { inputs: [['Gtr Modeller L', 'DI', ''], ['Gtr Modeller R', 'DI', '']] });

  C('Bass');
  I('bass', 'Bass guitar', 'bass', 13.5, 46, 3);
  I('bass-5', '5-string bass', 'bass', 14, 47, 3);
  I('bass-acoustic', 'Acoustic bass', 'acoustic', 17, 45, 5, { inputs: [['Acoustic Bass', 'DI', '']] });
  I('upright-bass', 'Double bass', 'smallstring', 27, 72, 14, { o: { fholes: true, bodyStart: 0.5, endpin: true }, inputs: [['Double Bass', 'Condenser', 'Short boom']] });
  I('bass-combo', 'Bass combo 1×15', 'amp', 23, 16, 26, { o: { knobs: 8 }, inputs: [['Bass DI', 'DI', ''], ['Bass Amp', 'Dynamic', 'Short boom']] });
  I('bass-head', 'Bass head', 'head', 22, 11, 6, { inputs: [['Bass DI', 'DI', '']] });
  I('bass-410', 'Bass cab 4×10', 'cab', 24, 17, 24, { o: { label: '4×10' }, inputs: [['Bass Amp', 'Dynamic', 'Short boom']] });
  I('bass-810', 'Bass cab 8×10', 'cab', 24, 16, 48, { o: { label: '8×10' }, inputs: [['Bass Amp', 'Dynamic', 'Short boom']] });
  I('bass-115', 'Bass cab 1×15', 'cab', 23, 18, 26, { o: { label: '1×15' } });

  C('Amps');
  I('combo-112', 'Guitar combo 1×12', 'amp', 22, 10, 18, { inputs: [['Gtr Amp', 'Dynamic', 'Short boom']] });
  I('combo-212', 'Guitar combo 2×12', 'amp', 26, 10.5, 20, { inputs: [['Gtr Amp', 'Dynamic', 'Short boom']] });
  I('combo-410', 'Guitar combo 4×10', 'amp', 23, 11, 22, { inputs: [['Gtr Amp', 'Dynamic', 'Short boom']] });
  I('amp-head', 'Guitar amp head', 'head', 26, 10, 10);
  I('cab-412', 'Guitar cab 4×12', 'cab', 30, 14, 30, { o: { label: '4×12' }, inputs: [['Gtr Cab', 'Dynamic', 'Short boom']] });
  I('cab-212', 'Guitar cab 2×12', 'cab', 28, 12, 20, { o: { label: '2×12' }, inputs: [['Gtr Cab', 'Dynamic', 'Short boom']] });
  I('half-stack', 'Half stack (head + 4×12)', 'cab', 30, 14, 40, { o: { label: 'HALF STACK' }, inputs: [['Gtr Cab', 'Dynamic', 'Short boom']] });
  I('full-stack', 'Full stack', 'cab', 30, 14, 70, { o: { label: 'FULL STACK' }, inputs: [['Gtr Cab', 'Dynamic', 'Short boom']] });
  I('kb-amp', 'Keyboard amp', 'amp', 20, 15, 22, { o: { knobs: 5 } });
  I('ac-amp', 'Acoustic amp', 'amp', 15, 11, 16, { o: { knobs: 5 } });

  C('Drums');
  I('kit-4', 'Drum kit (4-piece)', 'drumkit', 72, 66, 48, { o: { toms: 1 }, inputs: [['Kick', 'Dynamic', 'Short boom'], ['Snare', 'Dynamic', 'Short boom'], ['Hi-hat', 'Condenser', 'Short boom'], ['Rack Tom', 'Dynamic', 'Clip'], ['Floor Tom', 'Dynamic', 'Clip'], ['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']] });
  I('kit-5', 'Drum kit (5-piece)', 'drumkit', 84, 72, 48, { o: { toms: 2 }, inputs: [['Kick', 'Dynamic', 'Short boom'], ['Snare', 'Dynamic', 'Short boom'], ['Hi-hat', 'Condenser', 'Short boom'], ['Tom 1', 'Dynamic', 'Clip'], ['Tom 2', 'Dynamic', 'Clip'], ['Floor Tom', 'Dynamic', 'Clip'], ['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']] });
  I('kit-6', 'Drum kit (6-piece)', 'drumkit', 96, 76, 48, { o: { toms: 3 }, inputs: [['Kick', 'Dynamic', 'Short boom'], ['Snare', 'Dynamic', 'Short boom'], ['Hi-hat', 'Condenser', 'Short boom'], ['Tom 1', 'Dynamic', 'Clip'], ['Tom 2', 'Dynamic', 'Clip'], ['Floor Tom 1', 'Dynamic', 'Clip'], ['Floor Tom 2', 'Dynamic', 'Clip'], ['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']] });
  I('kit-lefty', 'Drum kit (left-handed)', 'drumkit', 84, 72, 48, { o: { toms: 2, lefty: true }, inputs: [['Kick', 'Dynamic', 'Short boom'], ['Snare', 'Dynamic', 'Short boom'], ['Hi-hat', 'Condenser', 'Short boom'], ['Tom 1', 'Dynamic', 'Clip'], ['Tom 2', 'Dynamic', 'Clip'], ['Floor Tom', 'Dynamic', 'Clip'], ['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']] });
  I('kit-jazz', 'Jazz kit', 'drumkit', 60, 56, 44, { o: { toms: 1 }, inputs: [['Kick', 'Dynamic', 'Short boom'], ['Snare', 'Dynamic', 'Short boom'], ['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']] });
  I('kit-e', 'Electronic kit', 'ekit', 60, 48, 48, { inputs: [['E-kit L', 'DI', ''], ['E-kit R', 'DI', '']] });
  I('kick', 'Kick drum 22"', 'kick', 26, 34, 22, { inputs: [['Kick', 'Dynamic', 'Short boom']] });
  I('snare', 'Snare 14"', 'drum', 15, 17, 24, { o: { kind: 'snare' }, inputs: [['Snare', 'Dynamic', 'Short boom']] });
  I('tom-10', 'Rack tom 10"', 'drum', 13, 16, 30, { inputs: [['Tom', 'Dynamic', 'Clip']] });
  I('tom-12', 'Rack tom 12"', 'drum', 14, 18, 30, { inputs: [['Tom', 'Dynamic', 'Clip']] });
  I('tom-14f', 'Floor tom 14"', 'drum', 19, 20, 22, { o: { kind: 'floor' }, inputs: [['Floor Tom', 'Dynamic', 'Clip']] });
  I('tom-16f', 'Floor tom 16"', 'drum', 21, 22, 22, { o: { kind: 'floor' }, inputs: [['Floor Tom', 'Dynamic', 'Clip']] });
  I('hihat', 'Hi-hat 14"', 'hihat', 16, 21, 36, { inputs: [['Hi-hat', 'Condenser', 'Short boom']] });
  I('ride', 'Ride cymbal 21"', 'cymbal', 21, 21, 40);
  I('crash', 'Crash cymbal 18"', 'cymbal', 19, 20, 48);
  I('splash', 'Splash cymbal 10"', 'cymbal', 14, 14, 48);
  I('china', 'China cymbal 18"', 'cymbal', 19, 20, 52);
  I('throne', 'Drum throne', 'throne', 18, 17, 22);
  I('drum-mat', 'Drum rug 6×5 ft', 'drummat', ft(6), ft(5), 0.5, { free: true });
  I('shield-5', 'Drum shield (5 panels)', 'shield', 120, 40, 60, { o: { panels: 5 }, free: true });
  I('shield-6', 'Drum shield (6 panels)', 'shield', 144, 48, 60, { o: { panels: 6 }, free: true });
  I('shield-3', 'Drum shield (3 panels)', 'shield', 72, 24, 60, { o: { panels: 3 }, free: true });

  C('Percussion');
  I('congas-2', 'Congas (pair)', 'congas', 30, 15, 30, { o: { n: 2 }, inputs: [['Conga L', 'Dynamic', 'Short boom'], ['Conga H', 'Dynamic', 'Short boom']] });
  I('congas-3', 'Congas (three)', 'congas', 44, 15, 30, { o: { n: 3 }, inputs: [['Congas L', 'Dynamic', 'Short boom'], ['Congas R', 'Dynamic', 'Short boom']] });
  I('bongos', 'Bongos', 'bongos', 16, 8, 30, { inputs: [['Bongos', 'Dynamic', 'Short boom']] });
  I('cajon', 'Cajón', 'cajon', 12, 12, 19, { inputs: [['Cajón', 'Dynamic', 'Short boom']] });
  I('djembe', 'Djembe', 'djembe', 14, 14, 24, { inputs: [['Djembe', 'Dynamic', 'Short boom']] });
  I('timbales', 'Timbales', 'congas', 30, 19, 36, { o: { n: 2 }, inputs: [['Timbales', 'Dynamic', 'Short boom']] });
  I('timpani', 'Timpani 32"', 'timpani', 36, 36, 34, { inputs: [['Timpani', 'Condenser', 'Tall boom']] });
  I('marimba', 'Marimba (5 oct)', 'mallets', 102, 40, 36, { o: { bars: 61 }, inputs: [['Marimba L', 'Condenser', 'Tall boom'], ['Marimba R', 'Condenser', 'Tall boom']] });
  I('vibes', 'Vibraphone', 'mallets', 56, 32, 36, { o: { bars: 37 }, inputs: [['Vibes L', 'Condenser', 'Tall boom'], ['Vibes R', 'Condenser', 'Tall boom']] });
  I('xylophone', 'Xylophone', 'mallets', 60, 30, 36, { o: { bars: 44 }, inputs: [['Xylophone', 'Condenser', 'Tall boom']] });
  I('glock', 'Glockenspiel', 'mallets', 30, 12, 30, { o: { bars: 30 }, inputs: [['Glock', 'Condenser', 'Tall boom']] });
  I('gong', 'Gong on stand', 'gong', 40, 14, 48, { inputs: [['Gong', 'Condenser', 'Tall boom']] });
  I('chimes', 'Tubular bells', 'chimes', 60, 24, 72);
  I('tambourine', 'Tambourine', 'tambourine', 10, 10, 2);
  I('perc-table', 'Percussion table', 'table', 48, 24, 32, { o: { label: 'PERC' }, inputs: [['Perc Table', 'Condenser', 'Tall boom']] });
  I('sample-pad', 'Sample pad', 'pedalboard', 13, 10, 3, { o: { pedals: 3 }, inputs: [['Sample Pad L', 'DI', ''], ['Sample Pad R', 'DI', '']] });

  C('Keys');
  I('kb-88', 'Keyboard 88-key', 'keyboard', 53, 14, 6, { o: { whites: 52 }, inputs: [['Keys L', 'DI', ''], ['Keys R', 'DI', '']] });
  I('kb-76', 'Keyboard 76-key', 'keyboard', 46, 13, 5, { o: { whites: 45 }, inputs: [['Keys L', 'DI', ''], ['Keys R', 'DI', '']] });
  I('kb-61', 'Keyboard 61-key', 'keyboard', 38, 12, 5, { o: { whites: 36 }, inputs: [['Synth L', 'DI', ''], ['Synth R', 'DI', '']] });
  I('kb-49', 'Synth 49-key', 'keyboard', 31, 11, 4, { o: { whites: 29 }, inputs: [['Synth L', 'DI', ''], ['Synth R', 'DI', '']] });
  I('kb-stand', 'Keyboard X-stand', 'kbstand', 38, 20, 30);
  I('kb-bench', 'Keyboard bench', 'bench', 30, 14, 19);
  I('piano-upright', 'Upright piano', 'piano', 58, 24, 48, { inputs: [['Piano L', 'Condenser', 'Tall boom'], ['Piano R', 'Condenser', 'Tall boom']] });
  I('piano-baby', 'Baby grand piano', 'grand', 58, 62, 40, { inputs: [['Piano L', 'Condenser', 'Tall boom'], ['Piano R', 'Condenser', 'Tall boom']] });
  I('piano-grand', 'Concert grand piano', 'grand', 62, 108, 40, { inputs: [['Piano L', 'Condenser', 'Tall boom'], ['Piano R', 'Condenser', 'Tall boom']] });
  I('organ', 'Organ (tonewheel)', 'organ', 49, 24, 39, { inputs: [] });
  I('rotary', 'Rotary speaker', 'leslie', 24, 21, 40, { inputs: [['Rotary L', 'Dynamic', 'Short boom'], ['Rotary R', 'Dynamic', 'Short boom'], ['Rotary Low', 'Dynamic', 'Short boom']] });

  C('Strings & Wind');
  I('violin', 'Violin', 'smallstring', 9, 24, 3, { o: { fholes: true }, inputs: [['Violin', 'Clip-on', '']] });
  I('viola', 'Viola', 'smallstring', 10, 27, 3, { o: { fholes: true }, inputs: [['Viola', 'Clip-on', '']] });
  I('cello', 'Cello', 'smallstring', 18, 48, 6, { o: { fholes: true, bodyStart: 0.45, endpin: true }, inputs: [['Cello', 'Condenser', 'Short boom']] });
  I('mandolin', 'Mandolin', 'smallstring', 10, 27, 3, { inputs: [['Mandolin', 'DI', '']] });
  I('ukulele', 'Ukulele', 'smallstring', 9, 21, 3, { inputs: [['Ukulele', 'DI', '']] });
  I('banjo', 'Banjo', 'banjo', 14, 38, 3, { inputs: [['Banjo', 'Condenser', 'Short boom']] });
  I('harp', 'Concert harp', 'harp', 36, 24, 72, { inputs: [['Harp', 'Condenser', 'Tall boom']] });
  I('sax', 'Saxophone on stand', 'sax', 14, 14, 28, { inputs: [['Sax', 'Dynamic', 'Tall boom']] });
  I('trumpet', 'Trumpet', 'brass', 7, 20, 7, { inputs: [['Trumpet', 'Dynamic', 'Tall boom']] });
  I('trombone', 'Trombone', 'brass', 10, 38, 10, { o: { slide: true }, inputs: [['Trombone', 'Dynamic', 'Tall boom']] });
  I('french-horn', 'French horn', 'horn', 14, 14, 20, { inputs: [['French Horn', 'Condenser', 'Tall boom']] });
  I('tuba', 'Tuba', 'horn', 24, 24, 36, { inputs: [['Tuba', 'Condenser', 'Tall boom']] });
  I('flute', 'Flute', 'woodwind', 3, 26, 3, { inputs: [['Flute', 'Condenser', 'Tall boom']] });
  I('clarinet', 'Clarinet', 'woodwind', 3, 26, 3, { inputs: [['Clarinet', 'Condenser', 'Tall boom']] });
  I('accordion', 'Accordion', 'accordion', 18, 10, 18, { inputs: [['Accordion', 'Condenser', 'Tall boom']] });

  C('Mics & Stands');
  I('mic-boom', 'Vocal mic on boom stand', 'mic', 30, 30, 60, { inputs: [['Vocal', 'Dynamic', 'Tall boom']] });
  I('mic-straight', 'Vocal mic on straight stand', 'micstraight', 22, 22, 60, { inputs: [['Vocal', 'Dynamic', 'Straight']] });
  I('mic-short', 'Instrument mic on short boom', 'mic', 20, 20, 24, { inputs: [['Inst Mic', 'Dynamic', 'Short boom']] });
  I('mic-overheads', 'Overhead mic pair', 'overheads', 60, 30, 72, { inputs: [['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']] });
  I('mic-wireless', 'Wireless handheld mic', 'handheld', 3, 10, 2, { inputs: [['Wireless Vocal', 'Wireless', '']] });
  I('mic-clip', 'Clip-on mic', 'clipmic', 5, 5, 2, { inputs: [['Clip Mic', 'Clip-on', '']] });
  I('mic-headset', 'Headset mic', 'clipmic', 5, 5, 2, { inputs: [['Headset', 'Wireless', '']] });
  I('mic-talkback', 'Talkback mic', 'mic', 20, 20, 48, { inputs: [['Talkback', 'Dynamic', 'Straight']] });
  I('music-stand', 'Music stand', 'musicstand', 20, 22, 44);

  C('Monitors');
  I('wedge-12', 'Wedge 12"', 'wedge', 22, 16, 14, { mon: true });
  I('wedge-15', 'Wedge 15"', 'wedge', 26, 19, 16, { mon: true });
  I('wedge-low', 'Low-profile wedge', 'wedge', 28, 14, 10, { mon: true });
  I('sidefill', 'Side fill', 'speaker', 24, 20, 60, { mon: true, o: { label: 'SIDEFILL' } });
  I('drumfill', 'Drum fill (sub + top)', 'sub', 26, 26, 50, { mon: true, o: { label: 'DRUM FILL' } });
  I('iem', 'In-ear monitor pack', 'iem', 4, 5, 1, { mon: true, o: { label: 'IEM' } });
  I('patch-split', 'Patch bay (XLR split rack)', 'case', 23.6, 26, 27, { o: { label: 'PATCH' } });
  I('iem-rack', 'IEM transmitter rack', 'case', 24, 24, 20, { o: { label: 'IEM TX' } });

  C('PA');
  I('pa-12', 'PA top 12"', 'speaker', 15, 14, 26, { o: { label: '12"' } });
  I('pa-15', 'PA top 15"', 'speaker', 18, 16, 28, { o: { label: '15"' } });
  I('sub-18', 'Subwoofer 18"', 'sub', 25, 30, 24, { o: { label: 'SUB 18"' } });
  I('sub-218', 'Subwoofer 2×18"', 'sub', 47, 30, 24, { o: { label: 'SUB 2×18"' } });
  I('line-array', 'Line array (ground stack)', 'linearray', 48, 20, 60, { o: { label: 'ARRAY' } });
  I('column', 'Column speaker', 'column', 12, 14, 78);
  I('frontfill', 'Front fill', 'speaker', 10, 8, 12, { o: { label: 'FF' } });
  I('foh', 'FOH desk', 'mixer', 60, 30, 36, { o: { ch: 24 } });
  I('mon-desk', 'Monitor desk', 'mixer', 48, 26, 36, { o: { ch: 16 } });

  C('Lighting & Rigging');
  I('truss-10', 'Box truss 10 ft', 'truss', ft(10), 12, 12, { free: true });
  I('truss-8', 'Box truss 8 ft', 'truss', ft(8), 12, 12, { free: true });
  I('truss-5', 'Box truss 5 ft', 'truss', ft(5), 12, 12, { free: true });
  I('truss-corner', 'Truss corner block', 'trusscorner', 12, 12, 12);
  I('truss-circle', 'Circle truss 10 ft', 'trusscircle', ft(10), ft(10), 12, { free: true });
  I('truss-totem', 'Truss totem with base', 'totem', 30, 30, 96);
  I('tbar', 'T-bar stand (4 lights)', 'tbar', 60, 30, 96, { o: { heads: 4 } });
  I('par', 'PAR can', 'par', 10, 12, 14);
  I('ledpar', 'LED PAR', 'ledpar', 10, 10, 12);
  I('moving-spot', 'Moving head spot', 'movinghead', 16, 14, 24);
  I('moving-wash', 'Moving head wash', 'movinghead', 16, 14, 22, { o: { wash: true } });
  I('batten', 'LED batten 1 m', 'batten', 40, 5, 5);
  I('profile', 'Profile spot', 'profile', 12, 30, 16);
  I('fresnel', 'Fresnel', 'fresnel', 12, 14, 14);
  I('followspot', 'Follow spot', 'followspot', 30, 44, 72);
  I('blinder-2', 'Blinder (2-lite)', 'blinder', 18, 9, 9, { o: { cells: 2 } });
  I('blinder-4', 'Blinder (4-lite)', 'blinder', 18, 18, 9, { o: { cells: 4 } });
  I('strobe', 'Strobe', 'strobe', 18, 8, 8);
  I('hazer', 'Hazer', 'hazer', 18, 12, 12, { o: { label: 'HAZE' } });
  I('fogger', 'Fog machine', 'hazer', 22, 10, 10, { o: { label: 'FOG' } });
  I('fan', 'Fan', 'fan', 24, 24, 24);
  I('mirrorball', 'Mirror ball', 'mirrorball', 16, 16, 16);
  I('lx-desk', 'Lighting desk', 'mixer', 30, 20, 6, { o: { ch: 12 } });

  C('DJ');
  I('cdj', 'CD/media player', 'cdj', 13, 18, 5);
  I('turntable', 'Turntable', 'turntable', 18, 14, 6);
  I('dj-mixer', 'DJ mixer', 'mixer', 13, 16, 4, { o: { ch: 4 }, inputs: [['DJ L', 'DI', ''], ['DJ R', 'DI', '']] });
  I('dj-controller', 'DJ controller', 'mixer', 28, 16, 3, { o: { ch: 4 }, inputs: [['DJ L', 'DI', ''], ['DJ R', 'DI', '']] });
  I('dj-table', 'DJ table 6 ft', 'table', 72, 30, 36, { o: { label: 'DJ' } });
  I('booth-mon', 'Booth monitor', 'speaker', 12, 11, 20, { mon: true });

  C('Power, DI & Stage Boxes');
  I('di', 'DI box', 'di', 4.5, 7, 2, { inputs: [['DI', 'DI', '']] });
  I('di-st', 'Stereo DI box', 'di', 8, 7, 2, { o: { stereo: true, label: 'DI ST' }, inputs: [['DI L', 'DI', ''], ['DI R', 'DI', '']] });
  I('ac-quad', 'Power (4-way)', 'power', 6, 8, 3, { o: { outlets: 4, label: 'AC ×4' } });
  I('ac-double', 'Power (2-way)', 'power', 5, 6, 3, { o: { outlets: 2, label: 'AC ×2' } });
  I('ac-strip', 'Power strip (6-way)', 'powerstrip', 18, 3, 2, { o: { outlets: 6 } });
  I('distro', 'Power distro', 'case', 24, 18, 18, { o: { label: 'DISTRO' } });
  // passive XLR boxes at their real sizes (a 16-way is about 33 x 18 x 7 cm)
  I('stagebox-16', 'Stage Box 16 ch', 'stagebox', 13, 7, 3, { o: { ch: 16 } });
  I('stagebox-32', 'Stage Box 32 ch', 'stagebox', 16, 11, 3, { o: { ch: 32 } });
  I('stagebox-8', 'Sub-snake 8 ch', 'stagebox', 6, 3.75, 2, { o: { ch: 8 } });
  I('stagebox-12', 'Stage Box 12 ch', 'stagebox', 11, 7, 3, { o: { ch: 12 } });
  I('stagebox-24', 'Stage Box 24 ch', 'stagebox', 15, 8.5, 3, { o: { ch: 24 } });
  I('stagebox-48', 'Stage Box 48 ch', 'stagebox', 20, 13, 3.5, { o: { ch: 48 } });
  I('rf-rack', 'Wireless rack', 'case', 24, 24, 20, { o: { label: 'RF' } });
  I('cable-ramp', 'Cable ramp', 'cableramp', 36, 24, 3, { free: true });
  I('cable', 'Cable run', 'cable', 48, 8, 1, { free: true });

  C('Cases & Furniture');
  I('case-s', 'Road case (small)', 'case', 24, 24, 24, { free: true, o: {} });
  I('case-l', 'Road case (large)', 'case', 48, 24, 30, { free: true, o: {} });
  I('trunk', 'Trunk case', 'case', 40, 20, 24, { free: true, o: { label: 'TRUNK' } });
  I('rack-case', 'Rack case', 'case', 24, 24, 20, { o: { label: 'RACK' } });
  I('chair', 'Chair', 'chair', 18, 20, 32);
  I('stool', 'Stool', 'stool', 14, 14, 18);
  I('bar-stool', 'Bar stool', 'stool', 16, 16, 30);
  I('table-6', 'Table 6 ft', 'table', 72, 30, 30, { free: true, o: {} });
  I('table-round', 'Round table', 'table', 36, 36, 30, { free: true, o: { round: true } });
  I('sofa', 'Sofa', 'sofa', 72, 34, 32);
  I('rug', 'Rug 6×9 ft', 'rug', ft(6), ft(9), 0.5, { free: true });
  I('lamp', 'Floor lamp', 'lamp', 16, 16, 60);
  I('plant', 'Plant', 'plant', 24, 24, 48);
  I('lectern', 'Lectern', 'lectern', 24, 20, 46, { o: {} });

  C('People');
  I('p-vocal', 'Lead vocalist', 'person', 22, 14, 68);
  I('p-bvox', 'Backing vocalist', 'person', 22, 14, 68);
  I('p-guitar', 'Guitarist', 'person', 22, 14, 68, { o: { arms: 'forward' } });
  I('p-bass', 'Bassist', 'person', 22, 14, 68, { o: { arms: 'forward' } });
  I('p-keys', 'Keyboard player', 'person', 22, 14, 68, { o: { arms: 'forward' } });
  I('p-drums', 'Drummer (seated)', 'person', 22, 26, 52, { o: { seated: true, arms: 'forward' } });
  I('p-seated', 'Person (seated)', 'person', 22, 26, 52, { o: { seated: true } });
  I('p-dj', 'DJ', 'person', 22, 14, 68, { o: { arms: 'forward' } });
  I('p-dancer', 'Dancer', 'person', 22, 14, 68);
  I('p-presenter', 'Presenter / MC', 'person', 22, 14, 68);
  I('p-crew', 'Crew / tech', 'person', 22, 14, 68);

  C('Video');
  I('screen', 'Projection screen 10 ft', 'screen', ft(10), 10, 90, { free: true, o: {} });
  I('led-wall', 'LED wall 16 ft', 'ledwall', ft(16), 24, 108, { free: true });
  I('tv', 'TV on stand', 'tv', 48, 24, 60, { o: {} });
  I('projector', 'Projector', 'projector', 16, 12, 6);
  I('confidence', 'Confidence monitor', 'confidence', 30, 16, 20);
  I('camera', 'Camera on tripod', 'camera', 30, 30, 60);
  I('laptop', 'Laptop', 'laptop', 14, 10, 1, { inputs: [['Laptop L', 'DI', ''], ['Laptop R', 'DI', '']] });
  I('tablet', 'Tablet on stand', 'tablet', 10, 7, 48);
  I('playback', 'Playback / click rig', 'case', 20, 20, 12, { o: { label: 'PLAYBACK' }, inputs: [['Tracks L', 'DI', ''], ['Tracks R', 'DI', ''], ['Click', 'DI', '']] });

  C('Worship');
  I('pulpit', 'Pulpit', 'lectern', 36, 24, 46, { o: { label: 'PULPIT' }, inputs: [['Pulpit', 'Condenser', 'Gooseneck']] });
  I('altar', 'Altar / communion table', 'table', 72, 30, 36, { o: { label: 'ALTAR' } });
  I('choir-3', 'Choir risers (3 tiers)', 'choir', 150, 72, 24, { free: true, o: { tiers: 3 }, inputs: [['Choir L', 'Condenser', 'Hanging'], ['Choir C', 'Condenser', 'Hanging'], ['Choir R', 'Condenser', 'Hanging']] });
  I('font', 'Baptismal font', 'stool', 30, 30, 36);

  C('Safety & Markers');
  I('extinguisher', 'Fire extinguisher', 'extinguisher', 8, 8, 24);
  I('first-aid', 'First aid kit', 'firstaid', 16, 10, 6);
  I('exit', 'Exit sign', 'exit', 24, 6, 12);
  I('sandbag', 'Sandbag', 'sandbag', 18, 10, 4);
  I('number', 'Number marker', 'number', 12, 12, 0, { o: { text: '1' }, editText: true });
  I('arrow', 'Arrow', 'arrow', 36, 12, 0, { free: true });

  SP.library = items;
  SP.libraryById = Object.fromEntries(items.map((i) => [i.id, i]));
  SP.categories = [...new Set(items.map((i) => i.cat))];
})();
