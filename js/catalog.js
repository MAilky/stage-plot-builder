/*
 * Gear catalogue: one entry per row of the stage gear list
 * (gear-catalog/stage-gear-catalog.csv), each with its own outline drawing
 * from js/art-catalog.js. Sizes are real-world inches: width, depth, height.
 *
 * These are appended to the main library (js/library.js), into the matching
 * category. Every item also has a standalone SVG in assets/gear/catalog/,
 * built by tools/build-gear-svgs.js.
 *
 * To swap a drawing for your own artwork, add `img` to the item's options
 * object as the 7th argument, e.g. { img: 'assets/gear/my-banjo.svg' }.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const out = [];
  let cat = '';
  const C = (name) => (cat = name);
  const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // K(name, art, width, depth, height, drawing options, extra fields)
  const K = (name, art, w, d, h, o = {}, extra = {}) => out.push({ id: 'g-' + slug(name), name, cat, art, w, d, h, o, catalog: true, ...extra });
  const IN = (...rows) => ({ inputs: rows });

  C('Mics & Stands');
  K('Straight stand - vocal', 'micround', 12, 12, 60, { mic: 'dyn' }, IN(['Vocal', 'Dynamic', 'Straight']));
  K('Straight stand - short (amp/kick)', 'micstraight', 12, 12, 18);
  K('Boom - center vocal (dynamic, round base)', 'boom', 12, 30, 60, { base: 'round', mic: 'dyn' }, IN(['Vocal', 'Dynamic', 'Boom']));
  K('Boom - center vocal (dynamic, tripod)', 'boom', 24, 30, 60, { mic: 'dyn' }, IN(['Vocal', 'Dynamic', 'Boom']));
  K('Boom - center vocal (condenser)', 'boom', 24, 30, 60, { mic: 'cond' }, IN(['Vocal', 'Condenser', 'Boom']));
  K('Boom - center instrument', 'boom', 24, 30, 40, { mic: 'inst' }, IN(['Instrument', 'Condenser', 'Boom']));
  K('Boom - overhead (drums)', 'boom', 30, 48, 84, { mic: 'cond', reach: 0.95 }, IN(['OH', 'Condenser', 'Tall boom']));
  K('Boom - overhead (fiddle)', 'boom', 24, 36, 72, { mic: 'cond', reach: 0.92 }, IN(['Fiddle', 'Condenser', 'Tall boom']));
  K('Boom - left vocal', 'boom', 24, 30, 60, { dir: 'l', mic: 'dyn' }, IN(['Vocal', 'Dynamic', 'Boom']));
  K('Boom - left instrument', 'boom', 24, 30, 40, { dir: 'l', mic: 'inst' });
  K('Boom - left short', 'boom', 18, 24, 24, { dir: 'l', mic: 'dyn', reach: 0.8 });
  K('Boom - right vocal', 'boom', 24, 30, 60, { dir: 'r', mic: 'dyn' }, IN(['Vocal', 'Dynamic', 'Boom']));
  K('Boom - right instrument', 'boom', 24, 30, 40, { dir: 'r', mic: 'inst' });
  K('Boom - right short', 'boom', 18, 24, 24, { dir: 'r', mic: 'dyn', reach: 0.8 });
  K('Hand held mic - wired', 'handmic', 2, 8, 2);
  K('Hand held mic - wireless', 'handmic', 2, 10, 2, { wireless: true });
  K('Large-diaphragm condenser on boom (U87-style)', 'boom', 24, 36, 60, { mic: 'ldc' });
  K('Large-diaphragm condenser suspended', 'ldchung', 8, 8, 6);
  K('Headset mic', 'headset', 7, 7, 3);
  K('Clip-on mic', 'clipmic', 2, 3, 1);

  C('Drums');
  K('Drum kit - 2 toms', 'kit', 60, 60, 54, { toms: 2 });
  K('Drum kit - 3 toms', 'kit', 66, 60, 54, { toms: 3 });
  K('Drum kit - 4 toms', 'kit', 72, 66, 54, { toms: 4 });
  K('Drum kit - double kick', 'kit', 72, 66, 54, { toms: 3, double: true });
  K('Kick drum', 'kick', 24, 34, 22, { pedal: false });
  K('Snare', 'drumtop', 15, 17, 24, { kind: 'snare' });
  K('Rack tom 1', 'drumtop', 13, 16, 30, {});
  K('Rack tom 2', 'drumtop', 14, 18, 30, {});
  K('Floor tom', 'drumtop', 21, 22, 22, { kind: 'floor', legs: true });
  K('Hi-hat', 'hihat', 16, 21, 36);
  K('Crash cymbal', 'cymbal', 19, 20, 54);
  K('Ride cymbal', 'cymbal', 20, 21, 48);
  K('Drum throne', 'throne', 18, 17, 22);
  K('Drum mat / rug', 'drummat', 72, 60, 0.5);
  K('Electronic drum kit', 'ekit', 54, 48, 48);

  C('Percussion');
  K('Percussion pad (electronic)', 'epad', 12, 10, 3, { cols: 3, rows: 3 });
  K('Drum machine', 'epad', 14, 10, 3, { cols: 4, rows: 3, screen: true });
  K('Concert bass drum', 'concertbd', 36, 20, 40);
  K('Tubular bells / chimes', 'chimes', 60, 24, 72);
  K('Triangle', 'triangle', 8, 8, 40);
  K('Timpani - single (sizes 1-4)', 'timpani', 32, 32, 34);
  K('Timpani - set of 4', 'timpaniset', 120, 48, 34);
  K('Marimba', 'mallets', 96, 36, 34, { bars: 40 });
  K('Glockenspiel', 'glock', 30, 12, 34);
  K('Cowbell', 'cowbell', 6, 4, 36);
  K('Gong', 'gong', 40, 24, 60);
  K('Washboard', 'washboard', 14, 2, 24);
  K('Conga - single', 'congas', 12, 12, 30, { n: 1 });
  K('Conga - double', 'congas', 26, 14, 30, { n: 2 });
  K('Bongos', 'bongos', 16, 8, 24);
  K('Maracas', 'maracas', 10, 4, 2);
  K('Cymbal (on stand)', 'cymbalstand', 20, 21, 54);
  K('Tambourine', 'tambourine', 10, 10, 2);
  K('Tenor pan', 'steelpan', 24, 24, 36, { n: 1 });
  K('Guitar pan', 'steelpan', 48, 24, 36, { n: 2 });
  K('Six bass pans', 'steelpan', 72, 48, 34, { n: 6, cols: 3, bass: true });
  K('Timbales', 'timbales', 30, 19, 36);
  K('Tabla', 'tabla', 16, 8, 10);
  K('Tamborim', 'drumtop', 6, 6, 2, {});
  K('Tambora dominicana', 'sidedrum', 12, 20, 12, { laces: 6 });
  K('Tambor alegre', 'ropedrum', 14, 14, 24, { ropes: 12 });
  K('Caja vallenata', 'ropedrum', 12, 12, 14, { ropes: 10 });
  K('Guira dominicana', 'guira', 4, 12, 4);
  K('Cajon', 'cajon', 12, 12, 19);
  K('Surdo', 'drumtop', 20, 20, 24, { kind: 'floor' });
  K('Djembe', 'djembe', 13, 13, 24);
  K('Atabaque', 'ropedrum', 12, 12, 36, { pegs: 8, ropes: 16 });
  K('Dholak', 'sidedrum', 10, 18, 10, { barrel: true, laces: 8 });
  K('Dhumbuk / doumbek', 'goblet', 10, 10, 16);
  K('Matka', 'matka', 12, 12, 12);
  K('Tarabuka', 'goblet', 10, 10, 16, { pattern: false });
  K('Nagada', 'ropedrum', 20, 20, 16, { ropes: 18, rim: 0.88 });
  K('Daf (frame drum)', 'daf', 18, 3, 18);

  C('Guitars');
  K('Acoustic guitar', 'stringed', 16, 41, 5, { body: 'acoustic', bodyStart: 0.44, neck: 0.13, head: 0.18 }, IN(['Acoustic Gtr', 'DI', '']));
  K('Electric guitar', 'stringed', 13, 39, 3, { body: 'electric', bodyStart: 0.52, pickups: 2 });
  K('Electric bass', 'stringed', 14, 46, 3, { body: 'electric', bodyStart: 0.6, pickups: 1, tuners: 4 }, IN(['Bass DI', 'DI', '']));
  K('Twelve-string guitar', 'stringed', 16, 42, 5, { body: 'acoustic', bodyStart: 0.44, neck: 0.15, head: 0.2, tuners: 12, strings: 8 }, IN(['12-string Gtr', 'DI', '']));
  K('Guitarron', 'stringed', 24, 40, 12, { body: 'acoustic', bodyStart: 0.36, neck: 0.12, head: 0.14, hole: 0.12 });
  K('Guitar stand - single', 'guitarstand', 14, 14, 30);
  K('Guitar stand - double', 'gstands', 24, 16, 30, { n: 2 });
  K('Guitar stand - triple', 'gstands', 32, 16, 30, { n: 3 });
  K('Guitar rack (multi)', 'guitarrack', 36, 18, 30, { slots: 6 });
  K('Guitar on stand - single/double/triple/rack', 'gtronstand', 14, 16, 40);
  K('Pedal steel', 'pedalsteel', 36, 20, 30, {}, IN(['Pedal Steel', 'DI', '']));
  K('Lap steel', 'lapsteel', 8, 32, 3);
  K('Resonator guitar', 'stringed', 14, 40, 5, { body: 'acoustic', bodyStart: 0.45, reso: true });
  K('Guitar synth', 'stringed', 13, 39, 3, { body: 'electric', bodyStart: 0.52, pickups: 2, synth: true });
  K('Single effects pedal', 'stompbox', 3, 5, 2);
  K('Pedalboard', 'pedalboard', 32, 14, 4, { pedals: 7 });

  C('Folk Strings');
  K('Banjo', 'banjo', 13, 38, 4, {}, IN(['Banjo', 'Condenser', 'Short boom']));
  K('Mandolin', 'stringed', 10, 27, 3, { body: 'tear', bodyStart: 0.4, neck: 0.16, head: 0.22, tuners: 8, strings: 8, fholes: false }, IN(['Mandolin', 'Condenser', 'Short boom']));
  K('Ukulele', 'stringed', 9, 21, 3, { body: 'acoustic', bodyStart: 0.45, neck: 0.18, head: 0.24, tuners: 4, frets: 6 });
  K('Dulcimer (on table/stand)', 'dulcimer', 12, 36, 30);
  K('Charango', 'stringed', 9, 26, 3, { body: 'acoustic', bodyStart: 0.5, neck: 0.18, head: 0.24, tuners: 10, strings: 8 });
  K('Cuatro', 'stringed', 10, 30, 4, { body: 'acoustic', bodyStart: 0.45, neck: 0.16, head: 0.22, tuners: 4 });
  K('Tiple', 'stringed', 11, 35, 4, { body: 'acoustic', bodyStart: 0.45, neck: 0.15, head: 0.22, tuners: 10, strings: 8 });
  K('Hurdy-gurdy (zinfonia)', 'hurdygurdy', 14, 26, 8);
  K('Balalaika', 'stringed', 17, 27, 4, { body: 'tri', bodyStart: 0.46, neck: 0.1, head: 0.14, tuners: 3, hole: 0.1, holeY: 0.55 });
  K('Saz', 'stringed', 11, 40, 6, { body: 'pear', bodyStart: 0.62, neck: 0.12, head: 0.16, tuners: 7, strings: 7, frets: 14, hole: 0.08 });
  K('Lute', 'stringed', 14, 30, 8, { body: 'pear', bodyStart: 0.38, neck: 0.2, head: 0.24, headShape: 'bent', tuners: 12, strings: 8, hole: 0.2 });
  K('Tumbi', 'tumbi', 5, 26, 5);
  K('Sitar', 'sitar', 14, 48, 12);
  K('Citole', 'stringed', 10, 28, 4, { body: 'tear', bodyStart: 0.42, neck: 0.18, head: 0.22, tuners: 4 });

  C('Amps');
  K('Guitar combo amp (US-style)', 'ampx', 24, 11, 20, { knobs: 8 }, IN(['Gtr Amp', 'Dynamic', 'Short boom']));
  K('Guitar half stack (head + 4x12)', 'ampx', 30, 14, 40, { corners: true, piggy: true }, IN(['Gtr Cab', 'Dynamic', 'Short boom']));
  K('Guitar combo amp (UK-style)', 'ampx', 28, 11, 22, { knobs: 6, uk: true }, IN(['Gtr Amp', 'Dynamic', 'Short boom']));
  K('Steel guitar amp', 'ampx', 23, 11, 20, { knobs: 6, steel: true });
  K('Keyboard amp', 'ampx', 22, 14, 22, { knobs: 5, label: 'KEYS' });

  C('Bass');
  K('Bass cab 4x10', 'cab', 24, 18, 24, { label: '4×10' }, IN(['Bass Amp', 'Dynamic', 'Short boom']));
  K('Bass cab 8x10 (vertical)', 'cab', 24, 18, 48, { label: '8×10' }, IN(['Bass Amp', 'Dynamic', 'Short boom']));
  K('Bass cab 8x10 (horizontal)', 'cab', 48, 18, 24, { label: '8×10' }, IN(['Bass Amp', 'Dynamic', 'Short boom']));
  K('Bass cab 1x15', 'cab', 24, 17, 26, { label: '1×15' });
  K('Vintage bass amp (piggyback)', 'ampx', 26, 11, 40, { piggy: true, corners: true }, IN(['Bass DI', 'DI', '']));

  C('Keys');
  K('Keyboard on single stand', 'kbonstand', 52, 14, 36, { whites: 52 }, IN(['Keys L', 'DI', ''], ['Keys R', 'DI', '']));
  K('Keyboard - no stand', 'keyboard', 52, 14, 5, { whites: 52 });
  K('Keyboards double tier', 'kbdouble', 52, 24, 44, { whites: 52, top: 36 }, IN(['Keys 1 L', 'DI', ''], ['Keys 1 R', 'DI', ''], ['Keys 2 L', 'DI', ''], ['Keys 2 R', 'DI', '']));
  K('Key stand - single', 'kbstand2', 40, 24, 30, {});
  K('Key stand - double', 'kbstand2', 40, 30, 40, { tiers: 2 });
  K('Upright piano', 'piano', 58, 25, 48, {}, IN(['Piano Lo', 'Condenser', 'Short boom'], ['Piano Hi', 'Condenser', 'Short boom']));
  K('Workstation synth 88-key', 'keyboard', 56, 16, 6, { whites: 52 });
  K('Stage piano 88-key', 'keyboard', 50, 13, 5, { whites: 52 });
  K('Controller keyboard 61-key', 'keyboard', 38, 12, 4, { whites: 36 });
  K('Vintage-style stage keyboard 73-key', 'eplegs', 44, 13, 30, { whites: 43 });
  K('Grand piano - concert', 'grandp', 62, 108, 40, {}, IN(['Piano Lo', 'Condenser', 'Short boom'], ['Piano Hi', 'Condenser', 'Short boom']));
  K('Grand piano - smaller', 'grandp', 58, 74, 40, {}, IN(['Piano Lo', 'Condenser', 'Short boom'], ['Piano Hi', 'Condenser', 'Short boom']));
  K('Grand piano - closed lid', 'grandp', 62, 108, 40, { lid: 'closed' });
  K('Electric grand', 'grandp', 56, 60, 40, { electric: true, kh: 0.22 }, IN(['E-Grand L', 'DI', ''], ['E-Grand R', 'DI', '']));
  K('Baby grand', 'grandp', 58, 60, 40, { kh: 0.22 });
  K('Harpsichord', 'harpsichord', 38, 84, 38);
  K('Celesta', 'piano', 44, 24, 40);
  K('Electric piano (suitcase w/ amp)', 'epsuitcase', 42, 22, 36);
  K('Electric piano (on legs)', 'eplegs', 42, 22, 30, { whites: 42 });
  K('Tonewheel organ - console (B3-style)', 'organ2', 49, 24, 40, {});
  K('Tonewheel organ - church console (C-style)', 'organ2', 49, 26, 40, { sides: true, pedals: true });
  K('Portable organ (single manual)', 'portorgan', 38, 13, 30);
  K('Monosynth', 'monosynth', 26, 14, 5);
  K('Tape-replay keyboard (Mellotron-style)', 'mellotron', 30, 22, 36);
  K('Clavinet', 'clav', 40, 17, 30);
  K('Wurlitzer-style electric piano', 'eplegs', 39, 19, 30, { whites: 37, label: 'EP' });
  K('Piano bench', 'bench', 30, 14, 19);
  K('Rotary speaker cabinet', 'rotary', 21, 22, 40, {}, IN(['Rotary Lo', 'Dynamic', 'Short boom'], ['Rotary Hi L', 'Dynamic', 'Short boom'], ['Rotary Hi R', 'Dynamic', 'Short boom']));
  K('Accordion', 'accordion', 18, 10, 18);

  C('Strings & Wind');
  const violin = { body: 'violin', bodyStart: 0.4, neck: 0.18, head: 0.2, tuners: 4, fholes: true, headShape: 'scroll', frets: 0 };
  K('Violin', 'stringed', 8, 24, 3, violin);
  K('Viola', 'stringed', 9, 27, 3, violin);
  K('Cello', 'stringed', 17, 48, 8, { ...violin, bodyStart: 0.42, neck: 0.12, head: 0.16, endpin: true }, IN(['Cello', 'Condenser', 'Short boom']));
  K('Upright / double bass', 'stringed', 27, 74, 14, { ...violin, bodyStart: 0.48, neck: 0.1, head: 0.14, endpin: true }, IN(['Double Bass', 'Condenser', 'Short boom']));
  K('Harp', 'harp2', 36, 20, 72);
  K('Cimbalom', 'cimbalom', 56, 30, 34);
  K('Trumpet', 'brasstop', 6, 19, 6);
  K('Cornet', 'brasstop', 5, 14, 5);
  K('Trombone', 'brasstop', 9, 38, 9, { slide: true });
  K('French horn', 'horn', 12, 20, 12);
  K('Euphonium', 'lowbrass', 12, 25, 12, { valves: 3 });
  K('Tuba', 'lowbrass', 18, 36, 18, { valves: 4 });
  K('Soprano sax', 'saxtop', 5, 25, 4, { straight: true, tube: 0.5 });
  K('Alto sax', 'saxtop', 10, 27, 6);
  K('Tenor sax', 'saxtop', 11, 32, 7);
  K('Baritone sax', 'saxtop', 14, 44, 9, { tube: 0.3 });
  K('Clarinet', 'wind', 4, 26, 3, { bell: 'flare', mouth: true, holes: 7, joints: 2 });
  K('Bass clarinet', 'wind', 6, 38, 6, { bell: 'flare', mouth: true, holes: 7, side: true });
  K('Contra clarinet', 'wind', 8, 52, 8, { bell: 'flare', mouth: true, holes: 8, side: true, joints: 1 });
  K('Flute', 'flute', 3, 26, 3);
  K('English horn', 'wind', 4, 32, 3, { bell: 'bulb', mouth: true, holes: 8 });
  K('Oboe', 'wind', 3, 26, 3, { bell: 'flare', mouth: true, holes: 8, joints: 2 });
  K('Piccolo', 'flute', 2, 13, 2);
  K('Recorder', 'wind', 2, 13, 2, { bell: 'flare', mouth: true, holes: 7 });
  K('Bassoon', 'bassoon', 8, 54, 8);
  K('Contrabassoon', 'bassoon', 12, 60, 12, { contra: true });
  K('Harmonica', 'harmonica', 4, 1, 1);
  K('Bagpipes', 'bagpipes', 20, 36, 12, { drones: 3 });
  K('Gaida (bagpipe)', 'bagpipes', 18, 30, 12, { drones: 1 });
  K('Kaval', 'wind', 2, 28, 2, { holes: 8, joints: 2 });
  K('Ocarina', 'ocarina', 4, 6, 2);

  C('People');
  K('Conductor (with podium)', 'player', 36, 36, 76, { inst: 'conductor' });
  K('Acoustic guitarist standing - male / female', 'player', 24, 18, 68, { inst: 'acoustic' });
  K('Acoustic guitarist seated - male / female', 'player', 24, 30, 52, { inst: 'acoustic', seated: true });
  K('Electric guitarist - male (2 styles) / female', 'player', 24, 18, 68, { inst: 'electric' });
  K('Electric bassist (2 styles)', 'player', 26, 18, 68, { inst: 'bass' });
  K('Upright bassist (2 styles)', 'player', 30, 30, 72, { inst: 'upright' });
  K('Keyboardist standing - male / female', 'player', 52, 30, 68, { inst: 'keys' });
  K('Keyboardist seated - male (2) / female', 'player', 52, 36, 52, { inst: 'keys', seated: true });
  K('Percussionist - female / male (2)', 'player', 36, 30, 68, { inst: 'perc', female: true });
  K('Drummer (2 styles)', 'player', 86, 70, 54, { inst: 'drums' });
  K('Trumpet player', 'player', 24, 24, 68, { inst: 'trumpet' });
  K('Trombonist', 'player', 24, 36, 68, { inst: 'trombone' });
  K('Resonator guitar player', 'player', 24, 18, 68, { inst: 'reso' });
  K('Mandolin player', 'player', 24, 18, 68, { inst: 'mandolin' });
  K('Banjo player', 'player', 24, 18, 68, { inst: 'banjo' });
  K('Hurdy-gurdy player', 'player', 24, 24, 52, { inst: 'hurdy', seated: true });
  K('Dulcimer player', 'player', 36, 30, 52, { inst: 'dulcimer' });
  K('Piper', 'player', 24, 30, 68, { inst: 'pipes' });
  K('Saxophonist - soprano / tenor / baritone', 'player', 24, 24, 68, { inst: 'sax' });
  K('Accordionist', 'player', 24, 18, 68, { inst: 'accordion' });
  K('Violinist', 'player', 24, 24, 68, { inst: 'violin', female: true });
  K('Cellist', 'player', 30, 36, 52, { inst: 'cello' });
  K('Man 1-3', 'player', 22, 12, 70, {});
  K('Woman 1-4', 'player', 20, 12, 66, { female: true });
  K('Generic person marker', 'person', 22, 12, 68, {});

  C('Monitors');
  K('Wedge monitor', 'wedge2', 22, 16, 14, {}, { mon: true });
  K('Low-profile wedge', 'wedge2', 26, 14, 10, { low: true }, { mon: true });
  K('Personal monitor system', 'personalmix', 10, 8, 48, {}, { mon: true });
  K('In-ear monitors - wireless', 'bodypack', 4, 6, 1, {}, { mon: true });
  K('In-ear monitors - wired', 'bodypack', 4, 6, 1, { wired: true }, { mon: true });
  K('Side fill', 'sidefill', 30, 24, 60, {}, { mon: true });

  C('Cables & DI');
  K('Female XLR to male XLR', 'cableicon', 1, 12, 1, { ends: ['xf', 'xm'] });
  K('Female XLR to male XLR (powered)', 'cableicon', 1, 12, 1, { ends: ['xf', 'xm'], powered: true });
  K('Female XLR to 1/4in', 'cableicon', 1, 12, 1, { ends: ['xf', 'ts'] });
  K('Female XLR to 1/4in balanced', 'cableicon', 1, 12, 1, { ends: ['xf', 'trs'], bal: true });
  K('Female XLR to double male (splitter)', 'cableicon', 3, 12, 1, { ends: ['xf', 'xm'], botN: 2 });
  K('Male XLR from female XLR', 'cableicon', 1, 12, 1, { ends: ['xm', 'xf'] });
  K('Male XLR from double female (merge)', 'cableicon', 3, 12, 1, { ends: ['xf', 'xm'], topN: 2 });
  K('1/4in to 1/4in', 'cableicon', 1, 12, 1, { ends: ['ts', 'ts'] });
  K('1/4in to 1/4in balanced', 'cableicon', 1, 12, 1, { ends: ['trs', 'trs'], bal: true });
  K('1/4in to male XLR (line)', 'cableicon', 1, 12, 1, { ends: ['ts', 'xm'] });
  K('1/4in to male XLR balanced', 'cableicon', 1, 12, 1, { ends: ['trs', 'xm'], bal: true });
  K('Double XLR female to male', 'cableicon', 3, 12, 1, { ends: ['xf', 'xm'], topN: 2, botN: 2 });
  K('Double XLR male from female', 'cableicon', 3, 12, 1, { ends: ['xm', 'xf'], topN: 2, botN: 2 });
  K('DI box - mono', 'di', 4, 6, 2, {}, IN(['DI', 'DI', '']));
  K('DI box - stereo', 'di', 8, 6, 2, { stereo: true }, IN(['DI L', 'DI', ''], ['DI R', 'DI', '']));

  C('Video');
  K('Projection screen (3 widths)', 'screen', 120, 12, 90, {}, { free: true });
  K('LED wall', 'ledwall', 192, 24, 108, {}, { free: true });
  K('Projector on stage', 'projector', 16, 12, 6);
  K('Projector on truss (1 / 2 / 3)', 'projtruss', 16, 16, 6, { n: 1 });
  K('VGA / S-Video / HDMI / Component / Composite ports', 'ports', 2, 1, 0.5);

  C('Power, DI & Stage Boxes');
  K('Power drop 120V (2 / 4 outlet)', 'power', 4, 4, 3, { outlets: 4, label: '120V' });
  K('Power drop 230V (2 / 4 outlet)', 'power', 4, 4, 3, { outlets: 4, label: '230V' });
  K('Stage Box 8 / 12 / 16 / 24 channel', 'stagebox', 11, 7, 3, { ch: 12 });

  C('Cases & Furniture');
  K('Music stand with lamp', 'musicstandlamp', 20, 18, 44);
  K('Music stand', 'musicstand', 20, 18, 44);
  K('Big band stand (with / without chair)', 'bigband', 26, 36, 36);
  K('Podium (with / without mic)', 'podium', 24, 20, 46, { mic: true });
  K('Cooling fan', 'fan', 18, 12, 18);
  K('Stool', 'stool', 14, 14, 24);
  K('Bar stool', 'barstool', 16, 16, 30);
  K('Sandbag', 'sandbag', 18, 8, 4);
  K('Chair', 'chair', 18, 20, 32);
  K('Sofa', 'sofa', 84, 36, 32);
  K('Table - square', 'table', 30, 30, 30);
  K('Table - rectangle', 'table', 72, 30, 30);
  K('Table - round', 'table', 60, 60, 30, { round: true });

  C('Staging & Risers');
  K('Gobo / baffle panel', 'baffle', 48, 12, 48, {}, { find: 'gobo baffle panel' }); // shown as Acoustic screen
  K('Drum shield (1 / 2 / 3 panels)', 'shield', 96, 48, 60, { panels: 5 });
  K('Backdrop', 'curtain', 240, 6, 180, { pleat: 8 }, { free: true });
  K('Wings (left / right)', 'curtain', 48, 6, 180, {}, { free: true });
  K('Legs (3 / 4 / 5 / 6 pairs + grand)', 'curtain', 48, 6, 180, {}, { free: true });
  K('Riser 8x4', 'riser', 96, 48, 16, {}, { free: true });
  K('Choral riser (2 / 3 / 6 / 8 sections)', 'choir', 72, 54, 24, { tiers: 3 }, { free: true });
  K('Stairs', 'stairs', 36, 36, 24, { steps: 3 }, { free: true });

  C('Lighting & Rigging');
  K('Truss - triangle', 'trusstri', 120, 12, 12, {}, { free: true });
  K('Truss - square', 'truss', 120, 12, 12, {}, { free: true });

  C('PA');
  K('Speaker on stand', 'spkstand', 24, 24, 84);
  K('Speaker on stand with sub', 'spkstand', 24, 30, 84, { sub: true });
  K('Line array (flown)', 'linearray', 48, 30, 60);
  K('Subwoofer (18in)', 'sub', 24, 30, 24);
  K('Smaller mains', 'speaker', 20, 16, 30);
  K('Column PA system', 'columnpa', 24, 24, 80);
  K('Column PA bass module', 'sub', 18, 20, 24, { label: 'BASS' });

  C('DJ');
  K('DJ setup (3 styles)', 'djsetup', 72, 30, 36, { laptop: true }, IN(['DJ L', 'DI', ''], ['DJ R', 'DI', '']));
  K('CD/media player (CDJ-style)', 'cdj', 13, 16, 5);
  K('DJ mixer (2-4 ch)', 'djmixer', 13, 16, 4, { ch: 4 }, IN(['DJ L', 'DI', ''], ['DJ R', 'DI', '']));
  K('Turntable (direct-drive)', 'turntable', 18, 14, 6);

  C('Production');
  K('Mixing console', 'mixer', 40, 24, 8, { ch: 16 });
  K('Sampler', 'epad', 14, 12, 3, { cols: 4, rows: 4, screen: true });
  K('Equipment rack', 'rackcase', 22, 24, 30, { label: 'RACK' });
  K('Graphic EQ', 'rackunit', 19, 9, 2, { label: 'EQ' });
  K('Compressor', 'rackunit', 19, 9, 2, { label: 'COMP' });
  K('Noise gates', 'rackunit', 19, 9, 2, { label: 'GATE' });
  K('CD player', 'cdplayer', 17, 12, 4);
  K('Laptop', 'laptop', 14, 10, 1);
  K('Flight case', 'case', 36, 24, 24, { label: 'CASE' });

  SP.catalog = out;
  // Add to the main library (after js/library.js has loaded).
  if (SP.library) {
    SP.library.push(...out);
    out.forEach((i) => (SP.libraryById[i.id] = i));
    SP.categories = [...new Set(SP.library.map((i) => i.cat))];
  }
})();
