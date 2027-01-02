/*
 * Real-product gear: library items drawn with the detailed models in
 * js/models/. Sizes come from the makers' published specs (see the notes at
 * the top of each js/models/*.js file). Product names are plain text labels;
 * the art carries no logos.
 *
 * This file also gives the generic items already in the library a matching
 * model, so the whole library looks like real gear in the plan and in 3D.
 * Load it after js/library.js and js/catalog.js.
 */
(function () {
  const SP = window.SP;
  if (!SP || !SP.library || !SP.models) return;
  const S = SP.models;
  const mm = (v) => Math.round((v / 25.4) * 100) / 100;
  const ft = (n) => n * 12;

  const out = [];
  let cat = '';
  const C = (name) => (cat = name);
  // R(id, name, model, w, d, h, model options, extra fields)
  const R = (id, name, model, w, d, h, mo = {}, extra = {}) => out.push({ id: 'rl-' + id, name, cat, art: extra.art || 'box', model, mo, w, d, h, real: true, ...extra });
  const IN = (...rows) => ({ inputs: rows });
  const KIT = (toms, extra = []) => [
    ['Kick', 'Dynamic', 'Short boom'],
    ['Snare', 'Dynamic', 'Short boom'],
    ['Hi-hat', 'Condenser', 'Short boom'],
    ...(toms === 1 ? [['Rack Tom', 'Dynamic', 'Clip']] : toms === 2 ? [['Tom 1', 'Dynamic', 'Clip'], ['Tom 2', 'Dynamic', 'Clip']] : [['Tom 1', 'Dynamic', 'Clip'], ['Tom 2', 'Dynamic', 'Clip'], ['Tom 3', 'Dynamic', 'Clip']]),
    ...(toms >= 3 ? [['Floor Tom 1', 'Dynamic', 'Clip'], ['Floor Tom 2', 'Dynamic', 'Clip']] : [['Floor Tom', 'Dynamic', 'Clip']]),
    ['OH L', 'Condenser', 'Tall boom'],
    ['OH R', 'Condenser', 'Tall boom'],
    ...extra,
  ];

  C('Staging & Risers');
  // metric decks, 2 × 1 m and smaller, on 20 to 100 cm legs (Mike, 2 Jan 2027)
  const M = (v) => Math.round(v * 39.3701 * 100) / 100;
  const DECK = (id, name, wm, dm, hm, mo = {}, o = {}) => R(id, name, 'litedeck', M(wm), M(dm), M(hm), { unitL: M(mo.l || 2), unitS: M(mo.s || 1), ...(mo.skirt ? { skirt: true } : {}), ...(mo.wheels ? { wheels: true } : {}) }, { art: 'riser', free: true, o });
  DECK('deck-21-20', 'Riser 2×1 m, 20 cm high', 2, 1, 0.2);
  DECK('deck-21', 'Riser 2×1 m, 40 cm high', 2, 1, 0.4);
  DECK('deck-21-60', 'Riser 2×1 m, 60 cm high', 2, 1, 0.6);
  DECK('deck-21-80', 'Riser 2×1 m, 80 cm high', 2, 1, 0.8);
  DECK('deck-21-100', 'Riser 2×1 m, 1 m high', 2, 1, 1);
  DECK('deck-22', 'Riser 2×2 m, 40 cm high', 2, 2, 0.4);
  DECK('deck-11', 'Riser 1×1 m, 40 cm high', 1, 1, 0.4, { l: 1 });
  DECK('deck-11-20', 'Riser 1×1 m, 20 cm high', 1, 1, 0.2, { l: 1 });
  DECK('deck-205', 'Riser 2×0.5 m, 40 cm high', 2, 0.5, 0.4, { s: 0.5 });
  DECK('deck-205-20', 'Riser 2×0.5 m, 20 cm high', 2, 0.5, 0.2, { s: 0.5 });
  DECK('deck-205-60', 'Riser 2×0.5 m, 60 cm high', 2, 0.5, 0.6, { s: 0.5 });
  DECK('deck-105', 'Riser 1×0.5 m, 40 cm high', 1, 0.5, 0.4, { l: 1, s: 0.5 });
  DECK('drum-riser-m', 'Drum riser 2×2 m', 2, 2, 0.4, {}, { label: 'DRUMS' });
  DECK('drum-riser-skirt-m', 'Drum riser 2×2 m, black skirt', 2, 2, 0.4, { skirt: true }, { label: 'DRUMS' });
  DECK('drum-riser-big-m', 'Drum riser 3×2 m', 3, 2, 0.6, {}, { label: 'DRUMS' });
  DECK('rolling-riser-m', 'Rolling riser 2×2 m', 2, 2, 0.6, { wheels: true }, { wheels: true, label: 'ROLLING' });
  DECK('band-riser-m', 'Band riser 5×4 m, 60 cm high', 5, 4, 0.6);

  R('litedeck-84', 'LiteDeck riser 8×4 ft, 16" high', 'litedeck', 96, 48, 16, {}, { art: 'riser', free: true, o: {} });
  R('litedeck-84-24', 'LiteDeck riser 8×4 ft, 24" high', 'litedeck', 96, 48, 24, {}, { art: 'riser', free: true, o: {} });
  R('litedeck-44', 'LiteDeck riser 4×4 ft', 'litedeck', 48, 48, 16, { unitL: 48 }, { art: 'riser', free: true, o: {} });
  R('drum-riser', 'Drum riser 8×8 ft (2 × LiteDeck 8×4 on legs)', 'litedeck', 96, 96, 20, {}, { art: 'riser', free: true, o: { label: 'DRUMS' } });
  R('drum-riser-skirt', 'Drum riser 8×8 ft, black skirt', 'litedeck', 96, 96, 20, { skirt: true }, { art: 'riser', free: true, o: { label: 'DRUMS' } });
  R('drum-riser-big', 'Drum riser 12×8 ft (3 × LiteDeck 8×4)', 'litedeck', 144, 96, 24, { unitL: 96 }, { art: 'riser', free: true, o: { label: 'DRUMS' } });
  R('rolling-riser', 'Rolling riser 8×8 ft (LiteDeck on castors)', 'litedeck', 96, 96, 24, { wheels: true }, { art: 'riser', free: true, o: { wheels: true, label: 'ROLLING' } });
  // more deck sizes and heights (Mike, 17 Dec: the 8×2 ft was missing)
  R('litedeck-82', 'LiteDeck riser 8×2 ft, 16" high', 'litedeck', 96, 24, 16, { unitS: 24 }, { art: 'riser', free: true, o: {} });
  R('litedeck-82-8', 'LiteDeck riser 8×2 ft, 8" high', 'litedeck', 96, 24, 8, { unitS: 24 }, { art: 'riser', free: true, o: {} });
  R('litedeck-82-24', 'LiteDeck riser 8×2 ft, 24" high', 'litedeck', 96, 24, 24, { unitS: 24 }, { art: 'riser', free: true, o: {} });
  R('litedeck-84-8', 'LiteDeck riser 8×4 ft, 8" high', 'litedeck', 96, 48, 8, {}, { art: 'riser', free: true, o: {} });
  R('litedeck-84-32', 'LiteDeck riser 8×4 ft, 32" high', 'litedeck', 96, 48, 32, {}, { art: 'riser', free: true, o: {} });
  R('litedeck-84-40', 'LiteDeck riser 8×4 ft, 40" high', 'litedeck', 96, 48, 40, {}, { art: 'riser', free: true, o: {} });
  R('litedeck-42', 'LiteDeck riser 4×2 ft, 16" high', 'litedeck', 48, 24, 16, { unitL: 48, unitS: 24 }, { art: 'riser', free: true, o: {} });
  R('litedeck-44-8', 'LiteDeck riser 4×4 ft, 8" high', 'litedeck', 48, 48, 8, { unitL: 48 }, { art: 'riser', free: true, o: {} });
  R('litedeck-88', 'LiteDeck riser 8×8 ft, 16" high', 'litedeck', 96, 96, 16, {}, { art: 'riser', free: true, o: {} });
  R('litedeck-1612', 'Riser 16×12 ft band riser, 24" high', 'litedeck', 192, 144, 24, {}, { art: 'riser', free: true, o: {} });
  R('steps-2', 'Stage steps (2 treads)', 'steps', 48, 24, 16, { steps: 2 }, { art: 'stairs', free: true, o: { steps: 2 } });
  R('steps-4', 'Stage steps (4 treads)', 'steps', 48, 48, 32, { steps: 4 }, { art: 'stairs', free: true, o: { steps: 4 } });
  R('steps', 'Stage steps (3 treads)', 'steps', 48, 36, 24, { steps: 3 }, { art: 'stairs', free: true, o: { steps: 3 } });

  C('Guitars');
  R('lespaul', 'Gibson Les Paul Standard (cherry sunburst)', 'guitar', 13, 39.25, 42, { type: 'lespaul' }, { art: 'guitar' });
  R('lespaul-gold', 'Gibson Les Paul (honey burst)', 'guitar', 13, 39.25, 42, { type: 'lespaul', finish: 'honey' }, { art: 'guitar' });
  R('strat', 'Fender Stratocaster (3-tone sunburst)', 'guitar', 13.25, 39, 42, { type: 'strat' }, { art: 'guitar' });
  R('strat-white', 'Fender Stratocaster (Olympic white)', 'guitar', 13.25, 39, 42, { type: 'strat', finish: 'white', guard: 'tort', board: 'rosewood' }, { art: 'guitar' });
  R('strat-black', 'Fender Stratocaster (black)', 'guitar', 13.25, 39, 42, { type: 'strat', finish: 'black', guard: 'white' }, { art: 'guitar' });
  R('tele', 'Fender Telecaster (butterscotch blonde)', 'guitar', 13, 38.25, 42, { type: 'tele' }, { art: 'guitar' });
  R('j45', 'Gibson J-45 acoustic (sunburst)', 'guitar', 16, 40.5, 44, { type: 'acoustic' }, { art: 'acoustic', ...IN(['Acoustic Gtr', 'DI', '']) });

  C('Bass');
  R('pbass', 'Fender Precision Bass (3-tone sunburst)', 'guitar', 13.3, 46.25, 46, { type: 'pbass' }, { art: 'bass', ...IN(['Bass DI', 'DI', '']) });
  R('jbass', 'Fender Jazz Bass (black)', 'guitar', 14.7, 46.25, 46, { type: 'jbass' }, { art: 'bass', ...IN(['Bass DI', 'DI', '']) });
  R('svt810', 'Ampeg SVT-810E 8×10 cab', 'cab810', 26, 16, 48, {}, { art: 'cab', o: { label: '8×10' }, ...IN(['Bass Amp', 'Dynamic', 'Short boom']) });
  R('svtcl', 'Ampeg SVT-CL head', 'bass-head', 24.5, 11.5, 10.5, {}, { art: 'head', ...IN(['Bass DI', 'DI', '']) });
  R('svt-rig', 'Ampeg SVT-CL on SVT-810E', 'bassrig', 26, 16, 58.5, {}, { art: 'cab', o: { label: 'SVT' }, ...IN(['Bass DI', 'DI', ''], ['Bass Amp', 'Dynamic', 'Short boom']) });
  R('bass410', 'Bass cab 4×10', 'cab-generic', 24, 18, 25, { spk: '410' }, { art: 'cab', o: { label: '4×10' }, ...IN(['Bass Amp', 'Dynamic', 'Short boom']) });

  C('Amps');
  R('twin', "Fender '65 Twin Reverb 2×12", 'combo-blackface', 25.75, 10.5, 20.5, { knobs: 11, spk: '212', casters: true, legs: true, panel: 'Twin Reverb' }, { art: 'amp', ...IN(['Gtr Amp', 'Dynamic', 'Short boom']) });
  R('deluxe', "Fender '65 Deluxe Reverb 1×12", 'combo-blackface', 24.5, 9.5, 17.5, { knobs: 9, spk: '112', panel: 'Deluxe Reverb' }, { art: 'amp', ...IN(['Gtr Amp', 'Dynamic', 'Short boom']) });
  R('ac30', 'Vox AC30C2 2×12', 'combo-ac30', mm(702), mm(265), mm(556), {}, { art: 'amp', ...IN(['Gtr Amp', 'Dynamic', 'Short boom']) });
  R('jcm800', 'Marshall JCM800 2203 head', 'marshall-head', 29.5, 8.3, 12.2, {}, { art: 'head' });
  R('1960a', 'Marshall 1960A 4×12 (angled)', 'cab412', 30, 14, 30.5, { angled: true }, { art: 'cab', o: { label: '4×12' }, ...IN(['Gtr Cab', 'Dynamic', 'Short boom']) });
  R('1960b', 'Marshall 1960B 4×12 (straight)', 'cab412', 30, 14, 30.5, { angled: false }, { art: 'cab', o: { label: '4×12' }, ...IN(['Gtr Cab', 'Dynamic', 'Short boom']) });
  R('halfstack', 'Marshall half stack (JCM800 + 1960A)', 'stack', 30, 14, 42.7, {}, { art: 'cab', o: { label: 'HALF STACK' }, ...IN(['Gtr Cab', 'Dynamic', 'Short boom']) });
  R('fullstack', 'Marshall full stack (JCM800 + 1960A + 1960B)', 'stack', 30, 14, 73.2, { full: true }, { art: 'cab', o: { label: 'FULL STACK' }, ...IN(['Gtr Cab', 'Dynamic', 'Short boom']) });

  C('Drums');
  R('kit-ludwig', 'Drum kit 4-pc, black oyster pearl (Ludwig Classic style)', 'drumkit', 72, 66, 58, { toms: 1, finish: 'oyster' }, { art: 'drumkit', o: { toms: 1 }, inputs: KIT(1) });
  R('kit-pearl', 'Drum kit 5-pc, red sparkle (Pearl style)', 'drumkit', 84, 72, 60, { toms: 2, finish: 'sparkle' }, { art: 'drumkit', o: { toms: 2 }, inputs: KIT(2) });
  R('kit-tama', 'Drum kit 6-pc, piano black (Tama style)', 'drumkit', 96, 76, 60, { toms: 3, finish: 'black' }, { art: 'drumkit', o: { toms: 3 }, inputs: KIT(3) });
  R('kit-sonor', 'Drum kit 5-pc, natural maple (Sonor style)', 'drumkit', 84, 72, 60, { toms: 2, finish: 'natural' }, { art: 'drumkit', o: { toms: 2 }, inputs: KIT(2) });
  R('kit-jazz', 'Jazz kit 18" kick, white marine', 'drumkit', 64, 58, 50, { toms: 1, finish: 'white', jazz: true }, { art: 'drumkit', o: { toms: 1 }, inputs: [['Kick', 'Dynamic', 'Short boom'], ['Snare', 'Dynamic', 'Short boom'], ['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']] });
  R('kit-double', 'Drum kit, double pedal, blue (5-pc)', 'drumkit', 84, 72, 60, { toms: 2, finish: 'blue', double: true }, { art: 'drumkit', o: { toms: 2 }, inputs: KIT(2) });

  C('Percussion');
  R('congas', 'Congas pair, 11" + 11¾" (Classic style)', 'congas', 26, 14, 30, { n: 2 }, { art: 'congas', o: { n: 2 }, ...IN(['Conga L', 'Dynamic', 'Short boom'], ['Conga H', 'Dynamic', 'Short boom']) });
  R('congas3', 'Congas three, 11" + 11¾" + 12½"', 'congas', 40, 16, 30, { n: 3 }, { art: 'congas', o: { n: 3 }, ...IN(['Congas L', 'Dynamic', 'Short boom'], ['Congas R', 'Dynamic', 'Short boom']) });
  R('bongos', 'Bongos on stand', 'bongos', 16, 18, 30, {}, { art: 'bongos', ...IN(['Bongos', 'Dynamic', 'Short boom']) });
  R('vibes', 'Vibraphone 3 oct (M55 style)', 'vibes', 56, 30, 34, { oct: 3 }, { art: 'mallets', o: { bars: 37 }, ...IN(['Vibes L', 'Condenser', 'Tall boom'], ['Vibes R', 'Condenser', 'Tall boom']) });
  R('marimba', 'Marimba 5 oct', 'marimba', 102, 40, 36, { oct: 5 }, { art: 'mallets', o: { bars: 61 }, ...IN(['Marimba L', 'Condenser', 'Tall boom'], ['Marimba R', 'Condenser', 'Tall boom']) });
  R('cajon', 'Cajón', 'cajon', 12, 12, 19, {}, { art: 'cajon', ...IN(['Cajón', 'Dynamic', 'Short boom']) });
  R('djembe', 'Djembe', 'djembe', 14, 14, 24, {}, { art: 'djembe', ...IN(['Djembe', 'Dynamic', 'Short boom']) });

  C('Keys');
  R('nord-stage-88', 'Nord Stage 4 88 on X-stand', 'keyboard', mm(1282), mm(349), 41, { nord: true, keys: 88, hk: mm(121) }, { art: 'keyboard', o: { whites: 52 }, ...IN(['Keys L', 'DI', ''], ['Keys R', 'DI', '']) });
  R('nord-stage-73', 'Nord Stage 4 73 on X-stand', 'keyboard', mm(1069), mm(349), 41, { nord: true, keys: 73, hk: mm(121) }, { art: 'keyboard', o: { whites: 43 }, ...IN(['Keys L', 'DI', ''], ['Keys R', 'DI', '']) });
  R('nord-electro-73', 'Nord Electro 73 on X-stand', 'keyboard', mm(1052), mm(309), 40, { nord: true, keys: 73, hk: mm(98) }, { art: 'keyboard', o: { whites: 43 }, ...IN(['Keys L', 'DI', ''], ['Keys R', 'DI', '']) });
  R('nord-double', 'Nord Stage 4 88 + Nord Electro 73, two-tier stand', 'keyboard2', mm(1282), 28, 50, { nord: true, keys: 88, top: { keys: 73 } }, { art: 'keyboard', o: { whites: 52 }, ...IN(['Keys 1 L', 'DI', ''], ['Keys 1 R', 'DI', ''], ['Keys 2 L', 'DI', ''], ['Keys 2 R', 'DI', '']) });
  R('synth-61', 'Synth 61-key (black) on X-stand', 'keyboard', 38.5, 13, 40, { keys: 61, style: 'synth' }, { art: 'keyboard', o: { whites: 36 }, ...IN(['Synth L', 'DI', ''], ['Synth R', 'DI', '']) });

  C('Mics & Stands');
  R('km210', 'Vocal mic on K&M 210/9 boom stand', 'micstand', 30, 34, 60, { mic: 'dyn' }, { art: 'mic', ...IN(['Vocal', 'Dynamic', 'Tall boom']) });
  R('km210-inst', 'Instrument mic on K&M 210/9 boom (low)', 'micstand', 30, 30, 30, { mic: 'inst', reach: 20 }, { art: 'mic', ...IN(['Inst Mic', 'Dynamic', 'Short boom']) });
  R('km259', 'Kick / amp mic on K&M 259 short boom', 'micstand', 22, 24, 14, { mic: 'inst', reach: 14 }, { art: 'mic', ...IN(['Kick / Amp', 'Dynamic', 'Short boom']) });
  R('km260', 'Vocal mic on K&M 260 round-base stand', 'micstand', 12, 12, 60, { base: 'round', boom: false, mic: 'dyn' }, { art: 'micstraight', ...IN(['Vocal', 'Dynamic', 'Straight']) });
  R('km-oh', 'Overhead condenser on tall boom', 'micstand', 30, 44, 80, { mic: 'cond', reach: 34 }, { art: 'mic', ...IN(['OH', 'Condenser', 'Tall boom']) });

  C('Monitors');
  R('db-m2', 'd&b M2 wedge (2×12" + 1.4")', 'wedge', mm(680), mm(560), mm(419), { twin: true }, { art: 'wedge', mon: true });
  R('db-m4', 'd&b M4 wedge (15" coax)', 'wedge', mm(580), mm(505), mm(363), { lip: 0.24, coax: true }, { art: 'wedge', mon: true });
  R('la-wedge-x12', 'X12 wedge', 'la-wedge', mm(496), mm(430), mm(375), { box: 'x12w' }, { art: 'wedge', mon: true, find: 'l-acoustics coaxial monitor' });
  R('la-wedge-x15', 'X15 HiQ wedge', 'la-wedge', mm(580), mm(430), mm(375), { box: 'x15w' }, { art: 'wedge', mon: true, find: 'l-acoustics coaxial monitor' });
  // Drum fills (Mike, 2 Jan 2027): an M2 on its end on a B2 sub (the default),
  // subs on their own, or a pair of ARCS II
  const DRUMFILL = (label) => ({ art: 'speaker', mon: true, o: { label } });
  const DRUMSUB = { art: 'sub', mon: true, o: { label: 'DRUM SUB' } };
  R('drumfill-b2m2', 'Drum fill: M2 on end on a B2 sub', 'drumfill-b2m2', mm(1160), mm(1046), mm(1260), {}, { ...DRUMFILL('DRUM FILL'), find: 'd&b drum fill sub wedge' });
  R('drumfill-18', 'Drum fill: 1 × 18" sub', 'sub', mm(600), mm(700), mm(680), { kind: 'gen' }, { ...DRUMSUB, find: 'drum sub only single 18' });
  R('drumfill-218', 'Drum fill: 2 × 18" sub', 'sub', mm(1120), mm(750), mm(580), { kind: 'gen' }, { ...DRUMSUB, find: 'drum sub only double 18' });
  R('drumfill-ks28', 'Drum fill: KS28 sub', 'sub', mm(1342), mm(700), mm(550), { kind: 'ks28' }, { ...DRUMSUB, find: 'l-acoustics drum sub only' });
  R('drumfill-sb18sub', 'Drum fill: SB18 sub', 'sub', mm(750), mm(707), mm(553), { kind: 'sb18' }, { ...DRUMSUB, find: 'l-acoustics drum sub only' });
  R('drumfill-2sb18', 'Drum fill: 2 × SB18 subs', 'sub', mm(750), mm(707), mm(1106), { kind: 'sb18', n: 2 }, { ...DRUMSUB, find: 'l-acoustics drum sub only' });
  R('drumfill-arcs', 'Drum fill: 2 × ARCS II', 'drumfill-arcs', mm(862), mm(724), mm(820), {}, { ...DRUMFILL('DRUM FILL'), find: 'l-acoustics arcs pair' });
  R('drumfill-sb18', 'Drum fill: SB18 with a 12" top', 'drumfill-la', mm(750), mm(707), 37, {}, DRUMFILL('DRUM FILL'));
  // Side fills: on the ground, KS28s lying flat on wheels with two ARCS II
  // upright on top; or flown
  const SIDEFILL = { art: 'speaker', mon: true, o: { label: 'SIDEFILL' } };
  const GROUND = (n) => [mm(1390), mm(724), mm(178 + n * 550 + 820)];
  [[1, 'sidefill-arcs-1'], [2, 'sidefill-arcs'], [3, 'sidefill-arcs-3']].forEach(([n, id]) =>
    R(id, `Side fill: ${n} × KS28 + 2 × ARCS II`, 'sidefill-arcs', ...GROUND(n), { subs: n }, { ...SIDEFILL, find: 'l-acoustics side fill on wheels' }));
  R('sidefill-flown-kara', 'Side fill, flown: 6 × Kara II', 'linearray', mm(733), mm(500), 216, { box: 'kara', n: 6, flown: true, splay: [0, 2, 3, 5, 7.5, 10] }, { ...SIDEFILL, find: 'l-acoustics side fill hang' });
  R('sidefill-flown', 'Side fill, flown: 6 × K2', 'linearray', mm(1338), mm(400), 264, { box: 'k2', n: 6, flown: true, splay: [0, 2, 3, 5, 7.5, 10] }, SIDEFILL);
  R('sidefill-kara', 'Side fill: 3 × Kara II on a KS28', 'linearray', mm(1342), mm(700), 53, { box: 'kara', n: 3, subs: 1 }, SIDEFILL);
  R('dj-texas', 'DJ side fill: 3 × Kara II on 2 × SB18', 'dj-texas', mm(750), mm(707), 75, {}, SIDEFILL);

  C('PA');
  R('kara-flown', 'L-Acoustics Kara II array, flown (12 boxes)', 'linearray', mm(733), mm(500), 300, { box: 'kara', n: 12, flown: true }, { art: 'linearray', o: { label: 'KARA' } });
  R('frontfill', 'Front fill: Kara II on the stage lip', 'linearray', mm(733), mm(500), 11, { box: 'kara', n: 1, subs: 0 }, { art: 'linearray', o: { label: 'FILL' } });
  R('k1-flown', 'L-Acoustics K1 array, flown (12 boxes)', 'linearray', mm(1342), mm(520), 300, { box: 'k1', n: 12, flown: true }, { art: 'linearray', o: { label: 'K1' } });
  R('k2-flown', 'L-Acoustics K2 array, flown (12 boxes)', 'linearray', mm(1338), mm(400), 300, { box: 'k2', n: 12, flown: true }, { art: 'linearray', o: { label: 'K2' } });
  R('kara-ground', 'L-Acoustics Kara II ground stack (4 on KS28)', 'linearray', mm(1342), mm(700), 63, { box: 'kara', n: 4, subs: 1 }, { art: 'linearray', o: { label: 'KARA' } });
  R('j8-flown', 'd&b J8 array, flown (12 boxes)', 'linearray', mm(1100), mm(570), 330, { box: 'j8', n: 12, flown: true }, { art: 'linearray', o: { label: 'J8' } });
  R('ks28', 'L-Acoustics KS28 sub', 'sub', mm(1342), mm(700), mm(550), { kind: 'ks28' }, { art: 'sub', o: { label: 'KS28' } });
  R('substack', 'Sub stack: 4 × KS28 with a Kara II fill on top', 'linearray', mm(1342), mm(700), 98, { box: 'kara', n: 1, subs: 4 }, { art: 'sub', o: { label: 'SUBS' } });

  // The rest of the L-Acoustics range (Mike, 2 Jan 2027). Sizes come with the
  // models (js/models/la.js); maker names stay out of the item names.
  const LAB = SP.la.BOXES;
  const LA = (id, name, model, box, h, mo, extra) => R(id, name, model, mm(LAB[box].w), mm(LAB[box].d), h || mm(LAB[box].h), mo, { find: 'l-acoustics', ...extra });
  const hang = (box, n, name, label) => LA(box + '-flown', `${name} array, flown (${n} boxes)`, 'linearray', box, 300, { box, n, flown: true }, { art: 'linearray', o: { label }, find: 'l-acoustics line source hang' });
  hang('k1sb', 8, 'K1-SB', 'K1-SB');
  hang('k3', 12, 'K3', 'K3');
  hang('kiva', 12, 'Kiva II', 'KIVA');
  hang('l1', 6, 'L1', 'L1');
  hang('l2', 4, 'L2', 'L2');
  hang('a15f', 4, 'A15 Focus', 'A15');
  hang('a15w', 3, 'A15 Wide', 'A15');
  hang('a10f', 4, 'A10 Focus', 'A10');
  hang('a10w', 3, 'A10 Wide', 'A10');
  // single boxes, to fly, stack or stand anywhere
  [['k1', 'K1 box'], ['k1sb', 'K1-SB box'], ['k2', 'K2 box'], ['k3', 'K3 box'], ['k3i', 'K3i box'], ['kara', 'Kara II box'], ['karaiii', 'Kara IIi box'], ['kiva', 'Kiva II box'], ['l1', 'L1 box'], ['l1d', 'L1D box'], ['l2', 'L2 box'], ['l2d', 'L2D box'],
    ['a10f', 'A10 Focus box'], ['a10w', 'A10 Wide box'], ['a10if', 'A10i Focus box'], ['a10iw', 'A10i Wide box'], ['a15f', 'A15 Focus box'], ['a15w', 'A15 Wide box'], ['a15if', 'A15i Focus box'], ['a15iw', 'A15i Wide box']]
    .forEach(([box, name]) => LA('box-' + box, name, 'la-box', box, 0, { box }, { art: 'speaker', o: { label: name.replace(/ box$/, '').toUpperCase() } }));
  R('box-arcs2', 'ARCS II box', 'arcs2', mm(439), mm(652), mm(820), {}, { art: 'speaker', o: { label: 'ARCS II' }, find: 'l-acoustics arcs constant curvature' });
  // point source and fills
  [['x4i', 'X4i speaker'], ['5xt', '5XT speaker'], ['x6i', 'X6i speaker'], ['x8', 'X8 speaker'], ['x8i', 'X8i speaker'], ['x12', 'X12 speaker'], ['syva', 'Syva column'], ['syvalow', 'Syva Low'], ['soka', 'Soka column']]
    .forEach(([box, name]) => LA('spk-' + box, name, 'la-box', box, 0, { box }, { art: 'speaker', o: { label: name.replace(/ (speaker|column)$/, '').toUpperCase() } }));
  [['syvalow', 'Syva Low'], ['syvasub', 'Syva Sub']].forEach(([under, name]) =>
    R('spk-syva-on-' + under, `Syva on ${name}`, 'la-box', mm(LAB[under].w), mm(LAB[under].d), mm(LAB[under].h + LAB.syva.h), { box: 'syva', under }, { art: 'speaker', o: { label: 'SYVA' }, find: 'l-acoustics column' }));
  // subs on their own
  [['sb6i', 'SB6i sub'], ['sb10i', 'SB10i sub'], ['sb15m', 'SB15m sub'], ['sb18iii', 'SB18 IIi sub'], ['ks21', 'KS21 sub'], ['ks21i', 'KS21i sub'], ['syvasub', 'Syva Sub']]
    .forEach(([kind, name]) => LA('lasub-' + kind, name, 'sub', kind, 0, { kind }, { art: 'sub', o: { label: name.replace(/ sub$/i, '').toUpperCase() } }));
  R('lasub-sb18', 'SB18 sub', 'sub', mm(750), mm(707), mm(553), { kind: 'sb18' }, { art: 'sub', o: { label: 'SB18' }, find: 'l-acoustics' });
  R('lasub-cs1', 'CS1 sub', 'sub', mm(1514), mm(1117), mm(588), { kind: 'cs1' }, { art: 'sub', o: { label: 'CS1' }, find: 'l-acoustics' });
  R('jsub', 'd&b J-SUB', 'sub', mm(1100), mm(1062), mm(540), { kind: 'jsub' }, { art: 'sub', o: { label: 'J-SUB' } });
  R('sd12', 'DiGiCo SD12 (on FOH table)', 'deskphoto', mm(1124), mm(795), 30 + mm(389), { desk: 'sd12', table: 30 }, { art: 'mixer', o: { ch: 26 }, range: 'SD and S series' });
  R('q5', 'DiGiCo Quantum 5 (on FOH table)', 'deskphoto', mm(1465), mm(838), 30 + mm(458), { desk: 'q5', table: 30 }, { art: 'mixer', o: { ch: 37 }, range: 'Quantum series' });
  R('s31', 'DiGiCo S31 (on table)', 'deskphoto', mm(1023), mm(586), 30 + mm(295), { desk: 's31', table: 30 }, { art: 'mixer', o: { ch: 31 }, range: 'SD and S series' });
  R('s21', 'DiGiCo S21 (on table)', 'console', mm(763), mm(586), 30 + mm(295), { desk: 'dg-s21', table: 30 }, { art: 'mixer', o: { ch: 21 }, range: 'SD and S series' });
  R('sd5', 'DiGiCo SD5 (on FOH table)', 'console', mm(1465), mm(838), 30 + mm(458), { desk: 'dg-sd5', table: 30 }, { art: 'mixer', o: { ch: 37 }, range: 'SD and S series' });
  R('sd10', 'DiGiCo SD10 (on FOH table)', 'console', mm(1398), mm(818), 30 + mm(285), { desk: 'dg-sd10', table: 30 }, { art: 'mixer', o: { ch: 37 }, range: 'SD and S series' });
  R('sd8', 'DiGiCo SD8 (on FOH table)', 'console', mm(1347), mm(813), 30 + mm(254), { desk: 'dg-sd8', table: 30 }, { art: 'mixer', o: { ch: 37 }, range: 'SD and S series' });
  R('sd9', 'DiGiCo SD9 (on FOH table)', 'console', mm(878), mm(785), 30 + mm(262), { desk: 'dg-sd9', table: 30 }, { art: 'mixer', o: { ch: 25 }, range: 'SD and S series' });
  R('sd11', 'DiGiCo SD11 (on table)', 'console', mm(496.8), mm(638.7), 30 + mm(253), { desk: 'dg-sd11', table: 30 }, { art: 'mixer', o: { ch: 13 }, range: 'SD and S series' });
  // These four wear photos of the real desks (Mike's own), see js/models/desks.js
  R('q338', 'DiGiCo Quantum 338 (on FOH table)', 'deskphoto', mm(1595), mm(805), 30 + mm(482), { desk: 'q338', table: 30 }, { art: 'mixer', o: { ch: 38 }, range: 'Quantum series' });
  R('sd7', 'DiGiCo SD7 Quantum (on FOH table)', 'deskphoto', mm(1496), mm(875), 30 + mm(503), { desk: 'sd7', table: 30 }, { art: 'mixer', o: { ch: 52 }, range: 'Quantum series' });
  R('q852', 'DiGiCo Quantum 852 (on FOH table)', 'deskphoto', mm(1767), mm(1075), 30 + mm(607), { desk: 'q852', table: 30 }, { art: 'mixer', o: { ch: 52 }, range: 'Quantum series' });
  R('q638', 'DiGiCo Quantum 638 (on FOH table)', 'deskphoto', mm(1555), mm(957), 30 + mm(535), { desk: 'q638', table: 30 }, { art: 'mixer', o: { ch: 38 }, range: 'Quantum series' });
  R('q326', 'DiGiCo Quantum 326 (on FOH table)', 'deskphoto', mm(1124), mm(805), 30 + mm(482), { desk: 'q326', table: 30 }, { art: 'mixer', o: { ch: 26 }, range: 'Quantum series' });
  R('q326t', 'DiGiCo Quantum 326T theatre (on FOH table)', 'deskphoto', mm(1124), mm(805), 30 + mm(482), { desk: 'q326', table: 30 }, { art: 'mixer', o: { ch: 26 }, range: 'Quantum series' });
  R('q338t', 'DiGiCo Quantum 338T theatre (on FOH table)', 'deskphoto', mm(1595), mm(805), 30 + mm(482), { desk: 'q338', table: 30 }, { art: 'mixer', o: { ch: 38 }, range: 'Quantum series' });
  R('q225', 'DiGiCo Quantum 225 (on FOH table)', 'deskphoto', mm(1124), mm(801), 30 + mm(436), { desk: 'q225', table: 30 }, { art: 'mixer', o: { ch: 25 }, range: 'Quantum series' });
  R('q225t', 'DiGiCo Quantum 225T theatre (on FOH table)', 'deskphoto', mm(1124), mm(801), 30 + mm(436), { desk: 'q225', table: 30 }, { art: 'mixer', o: { ch: 25 }, range: 'Quantum series' });
  R('q225ds', 'DiGiCo Quantum 225DS (on FOH table)', 'console', mm(1124), mm(801), 30 + mm(436), { desk: 'dg-q225ds', table: 30 }, { art: 'mixer', o: { ch: 25 }, range: 'Quantum series' });
  R('q112', 'DiGiCo Quantum 112 (on table)', 'deskphoto', mm(440), mm(575), 30 + mm(324), { desk: 'q112', table: 30 }, { art: 'mixer', o: { ch: 12 }, range: 'Quantum series' });
  R('q7', 'DiGiCo Quantum 7 (on FOH table)', 'deskphoto', mm(1496), mm(875), 30 + mm(503), { desk: 'sd7', table: 30 }, { art: 'mixer', o: { ch: 52 }, range: 'Quantum series' });

  // Consoles drawn in code (js/models/console-specs.js), grouped by range
  C('Mixing Desks');
  const kitDesks = (S.consoleKit && S.consoleKit.specs) || {};
  const desk = (id, name, ch, range) => {
    const sp = kitDesks[id];
    if (sp) R(id, `${name} (on ${sp.W > 700 ? 'FOH ' : ''}table)`, 'console', mm(sp.W), mm(sp.D), 30 + mm(sp.H), { desk: id, table: 30 }, { art: 'mixer', o: { ch }, range });
  };
  // the dLive surfaces, smallest first. C1500 and S5000 keep their old ids so saved plots still open them
  R('c1500', 'Allen & Heath dLive C1500 (on table)', 'console', mm(485), mm(665), 30 + mm(325), { desk: 'ah-c1500', table: 30 }, { art: 'mixer', o: { ch: 12 }, range: 'dLive' });
  desk('ah-c2500', 'Allen & Heath dLive C2500', 20, 'dLive');
  desk('ah-c3500', 'Allen & Heath dLive C3500', 24, 'dLive');
  desk('ah-s3000', 'Allen & Heath dLive S3000', 20, 'dLive');
  R('s5000', 'Allen & Heath dLive S5000 (on FOH table)', 'console', mm(1115.4), mm(728.5), 30 + mm(413), { desk: 'ah-s5000', table: 30 }, { art: 'mixer', o: { ch: 28 }, range: 'dLive' });
  desk('ah-s7000', 'Allen & Heath dLive S7000', 36, 'dLive');
  [[5, 17], [6, 25], [7, 33]].forEach(([n, ch]) => desk('ah-sq' + n, 'Allen & Heath SQ-' + n, ch, 'SQ'));
  [[16, 17], [24, 25], [32, 33]].forEach(([n, ch]) => desk('ah-qu' + n, 'Allen & Heath Qu-' + n, ch, 'Qu'));
  [[5, 17], [6, 25], [7, 33]].forEach(([n, ch]) => desk('ah-qu' + n, 'Allen & Heath Qu-' + n, ch, 'Qu'));
  [['10', 38], ['10s', 26], ['7', 38], ['5', 38], ['3', 38]].forEach(([n, ch]) => desk('y-pm' + n, 'Yamaha Rivage PM' + n.replace('s', '-S'), ch, 'Rivage PM'));
  desk('y-dm7', 'Yamaha DM7', 28, 'DM');
  desk('y-dm5', 'Yamaha DM5', 26, 'DM');
  desk('y-dm5c', 'Yamaha DM5 Compact', 13, 'DM');
  desk('y-dm7c', 'Yamaha DM7 Compact', 16, 'DM');
  desk('y-dm3', 'Yamaha DM3', 9, 'DM');
  [['cl5', 34], ['cl3', 26], ['cl1', 18], ['ql5', 34], ['ql1', 18]].forEach(([n, ch]) => desk('y-' + n, 'Yamaha ' + n.toUpperCase(), ch, 'CL and QL'));
  [['tf5', 33], ['tf3', 25], ['tf1', 17]].forEach(([n, ch]) => desk('y-' + n, 'Yamaha ' + n.toUpperCase(), ch, 'TF'));
  desk('y-pm5d', 'Yamaha PM5D', 58, 'M7CL, LS9 and PM5D');
  desk('y-m7cl48', 'Yamaha M7CL-48', 58, 'M7CL, LS9 and PM5D');
  desk('y-m7cl32', 'Yamaha M7CL-32', 42, 'M7CL, LS9 and PM5D');
  desk('y-ls932', 'Yamaha LS9-32', 34, 'M7CL, LS9 and PM5D');
  desk('y-ls916', 'Yamaha LS9-16', 18, 'M7CL, LS9 and PM5D');
  [['1', 26], ['2', 20], ['4', 34], ['6', 42], ['1000', 20], ['2000', 24], ['3000', 36], ['5000', 36], ['7000', 44]].forEach(([n, ch]) => desk('sc-vi' + n, 'Soundcraft Vi' + n, ch, 'Vi series'));
  desk('m-pro1', 'Midas PRO1', 11, 'PRO series');
  desk('m-pro2', 'Midas PRO2', 27, 'PRO series');
  [['pro3', 'PRO3'], ['pro6', 'PRO6'], ['pro9', 'PRO9'], ['prox', 'PRO X']].forEach(([id, n]) => desk('m-' + id, 'Midas ' + n, 29, 'PRO series'));
  desk('m-hd96', 'Midas HD96-24', 28, 'HD96 and Heritage');
  desk('m-h3000', 'Midas Heritage 3000', 48, 'HD96 and Heritage');
  [['16c', 18], ['24c', 26], ['24d', 26], ['32d', 34], ['48d', 50]].forEach(([n, ch]) => desk('av-s6l' + n, 'Avid S6L-' + n.toUpperCase(), ch, 'S6L'));
  desk('av-profile', 'Avid Profile', 32, 'Profile and SC48');
  desk('av-sc48', 'Avid SC48', 26, 'Profile and SC48');
  desk('b-x32', 'Behringer X32', 25, 'X32 and M32');
  desk('b-x32c', 'Behringer X32 Compact', 17, 'X32 and M32');
  desk('b-x32p', 'Behringer X32 Producer', 17, 'X32 and M32');
  desk('m-m32', 'Midas M32', 25, 'X32 and M32');
  desk('m-m32r', 'Midas M32R', 17, 'X32 and M32');
  desk('b-wing', 'Behringer WING', 24, 'WING');
  desk('b-wingc', 'Behringer WING Compact', 13, 'WING');
  desk('w-lv1', 'Waves LV1 Classic', 17, 'LV1');

  // Lighting consoles (Mike, 27 Dec), drawn in js/models/console-lighting.js
  C('Lighting & Rigging');
  const lx = (id, name, range, maker) => {
    const sp = kitDesks[id];
    if (sp) R(id, `${name} (on ${sp.W > 700 ? 'FOH ' : ''}table)`, 'console', mm(sp.W), mm(sp.D), 30 + mm(sp.H), { desk: id, table: 30 }, { art: 'mixer', o: { ch: 12 }, range, find: `lighting desk console lx ${maker}` });
  };
  [['full', 'full-size'], ['light', 'light'], ['xt', 'compact XT'], ['compact', 'compact']].forEach(([k, n]) => lx('lx-ma3-' + k, 'grandMA3 ' + n, 'grandMA3 desks', 'ma lighting grand ma 3'));
  [['d9-330', 'Diamond D9-330'], ['d9-215', 'Diamond D9-215'], ['d7-330', 'Diamond D7-330'], ['d7-215', 'Diamond D7-215'], ['arena', 'Arena'], ['tiger2', 'Tiger Touch II'], ['quartz', 'Quartz'], ['t3', 'T3 playback wing']].forEach(([k, n]) => lx('lx-avo-' + k, n, 'Titan desks', 'avolites avo titan'));
  [['lx-hog-tour', 'Tour Hog'], ['lx-hog-stage', 'Stage Hog'], ['lx-hog-flex', 'Flex Hog'], ['lx-hog4', 'Hog 4'], ['lx-hog-fullboar', 'Full Boar 4'], ['lx-hog-road', 'Road Hog 4'], ['lx-hog-hedge', 'HedgeHog 4X']].forEach(([k, n]) => lx(k, n, 'Hog desks', 'etc high end systems whole hog'));
  [['mq500', 'MQ500M+ Stadium'], ['mq250', 'MQ250M Stadium'], ['mq70', 'MQ70'], ['mq50', 'MQ50']].forEach(([k, n]) => lx('lx-' + k, 'MagicQ ' + n, 'MagicQ desks', 'chamsys magic q'));

  // Rack mixers and AV switches, each already mounted in its own case (Mike, 29 Dec).
  // Placed, it is an ordinary rack: the rack builder opens it and can add to it.
  const racked = (unit, name, U, deep, label, range, find) => {
    const sleeve = U <= 6, D = sleeve ? (deep > 340 ? deep + 180 : 500) : 798;
    R(unit, name, 'rackcase', mm(540), mm(D), mm(U * 44.45 + (sleeve ? 40 : 280)),
      { open: true, sleeve, castors: !sleeve, units: U, bays: 1, custom: [[{ r: unit, u: 0, s: 0 }]] },
      { art: 'case', free: true, o: { label }, range, find, rackPreset: { unit, units: U, name: label } });
  };
  C('Mixing Desks');
  [['x32rack', 'X32 Rack', 3, 287, 'behringer'], ['wingrack', 'WING Rack', 4, 326, 'behringer wing'], ['xr18', 'XR18', 3, 150, 'behringer x air'], ['xr16', 'XR16', 3, 149, 'behringer x air'], ['m32c', 'M32C', 1, 300, 'midas'],
    ['sqrack', 'SQ-Rack', 4, 214, 'allen heath sq'], ['qusb', 'Qu-SB', 4, 125, 'allen heath qu'], ['tfrack', 'TF-Rack', 3, 409, 'yamaha tf'],
    ['ui24r', 'Ui24R', 4, 165, 'soundcraft ui 24'], ['ui16', 'Ui16', 4, 110, 'soundcraft ui 16'], ['gb2r12', 'GB2R 12', 10, 210, 'soundcraft gb2r analogue'], ['gb2r16', 'GB2R 16', 10, 210, 'soundcraft gb2r analogue'],
  ].forEach(([k, n, U, deep, maker]) => racked('mx-' + k, `${n} ${k.startsWith('gb2r') ? 'analogue' : 'digital'} mixer`, U, deep, n, 'Rack mixers', `rack mounted mixing desk mixer stage ${maker}`));
  C('Racks & Cases');
  [['4250-10g2f', 'M4250-10G2F-PoE+', 200], ['4250-10g2xf', 'M4250-10G2XF-PoE+', 200], ['4250-10g2xfpp', 'M4250-10G2XF-PoE++', 257], ['4250-12m2xf', 'M4250-12M2XF', 100], ['4250-16xf', 'M4250-16XF', 200],
    ['4250-26g4f', 'M4250-26G4F-PoE+', 257], ['4250-26g4xf', 'M4250-26G4XF-PoE+', 400], ['4250-26g4fpp', 'M4250-26G4F-PoE++', 400], ['4250-40g8f', 'M4250-40G8F-PoE+', 400], ['4250-40g8xf', 'M4250-40G8XF-PoE+', 400],
    ['4250-40g8xfpp', 'M4250-40G8XF-PoE++', 350, 2], ['4350-24g4xf', 'M4350-24G4XF', 400], ['4350-48g4xf', 'M4350-48G4XF', 400], ['4350-24x4v', 'M4350-24X4V', 400], ['4350-24f4v', 'M4350-24F4V', 400],
    ['4350-40x4c', 'M4350-40X4C', 400], ['4350-16m4v', 'M4350-16M4V', 430], ['4350-8x8f', 'M4350-8X8F', 400], ['4350-12x12f', 'M4350-12X12F', 400],
  ].forEach(([k, n, deep, U = 1]) => racked('sw-' + k, `${n} switch`, U, deep, n, 'Network switches', 'network switch rack av line netgear ethernet poe dante'));

  C('Cases & Furniture');
  // sizes from 5 Star's rack and trunk drawings (js/rack/case.js); `was` refits saved plots
  R('rack12-double', 'Rack case 12U double-wide, on castors (lid off)', 'rackcase', mm(1126), mm(798), mm(813), { bays: 2, open: true }, { art: 'case', free: true, o: { label: '12U ×2' }, was: [45, 24, 27] });
  R('rack12', 'Rack case 12U, double door', 'rackcase', mm(540), mm(500), mm(575), { castors: false }, { art: 'case', free: true, o: { label: '12U' }, was: [mm(535), mm(590), mm(585)] });
  R('rack16', 'Rack case 16U on castors (lid off)', 'rackcase', mm(598), mm(798), mm(991), { open: true, seed: 3 }, { art: 'case', free: true, o: { label: '16U' }, was: [23, 26, 34] });
  R('amprack', 'Amp rack 8U double-wide, on castors (lid off)', 'rackcase', mm(1126), mm(798), mm(636), { bays: 2, open: true, seed: 9 }, { art: 'case', free: true, o: { label: 'AMPS' }, was: [45, 26, 20] });
  R('trunk4', 'Trunk case 4 ft on castors', 'trunk', mm(1204), mm(604), mm(726), {}, { art: 'case', free: true, o: { label: 'TRUNK' }, was: [48, 24, 30] });
  R('trunk-cable', 'Cable trunk 3 ft on castors', 'trunk', 36, 24, 28, {}, { art: 'case', free: true, o: { label: 'CABLE' } });

  C('DJ');
  // Sizes are the makers' published W x D x H; the models are in js/models/dj*.js
  const stereo = () => IN(['DJ L', 'DI', ''], ['DJ R', 'DI', '']);
  const booth = (label, mo, w = 72) => [`DJ booth: ${label}`, 'djsetup', w, 30, 42, mo, { art: 'table', o: { label: 'DJ' }, ...stereo() }];
  R('dj-2cdj', ...booth('2 × CDJ-3000 + DJM-A9', { players: 2 }));
  R('dj-4cdj', ...booth('4 × CDJ-3000 + DJM-A9', { players: 4 }, 96));
  R('dj-xone96', ...booth('2 × CDJ-3000 + Xone:96', { players: 2, mixer: 'xone96' }));
  R('dj-vinyl', ...booth('2 × turntables + DJM-900NXS2', { vinyl: true, mixer: '900' }));
  R('dj-xone92', ...booth('2 × turntables + Xone:92', { vinyl: true, mixer: 'xone92' }));
  const unitItem = (id, name, model, w, d, h, unit, art, extra = {}) => R(id, name, model, mm(w), mm(d), mm(h), { unit }, { art, ...extra });
  const mixer = (id, name, w, d, h, unit, ch) => R(id, name, 'djmixer', mm(w), mm(d), mm(h), { unit, ch }, { art: 'mixer', o: { ch }, ...stereo() });
  unitItem('cdj3000', 'CDJ-3000 player', 'cdj', 329, 453, 118, 'cdj3000', 'cdj');
  unitItem('cdj2000', 'CDJ-2000NXS2 player', 'cdj', 320, 414.4, 113.2, 'cdj2000nxs2', 'cdj');
  unitItem('sl1210mk7', 'SL-1210MK7 turntable', 'turntable', 453, 353, 169, 'sl1210mk7', 'turntable');
  unitItem('sl1200mk7', 'SL-1200MK7 turntable', 'turntable', 453, 353, 169, 'sl1200mk7', 'turntable');
  unitItem('sl1210mk2', 'SL-1210MK2 turntable', 'turntable', 453, 353, 169, 'sl1210mk2', 'turntable');
  unitItem('sl1200mk2', 'SL-1200MK2 turntable', 'turntable', 453, 353, 169, 'sl1200mk2', 'turntable');
  unitItem('sl1210gr2', 'SL-1210GR2 turntable', 'turntable', 453, 353, 169, 'sl1210gr2', 'turntable');
  unitItem('plx1000', 'PLX-1000 turntable', 'turntable', 453, 353, 159, 'plx1000', 'turntable');
  R('turntable', 'Direct-drive turntable (SL-1200 style)', 'turntable', mm(453), mm(353), mm(162), {}, { art: 'turntable' });
  mixer('djm900', 'DJM-900NXS2 mixer', 333, 414, 108, 'djm900', 4);
  mixer('djm-a9', 'DJM-A9 mixer', 407.4, 458.3, 108, 'djm-a9', 4);
  mixer('djm-v10', 'DJM-V10 mixer (6 channel)', 437.6, 467, 108, 'djm-v10', 6);
  mixer('xone96', 'Xone:96 mixer', 336, 410, 109, 'xone96', 6);
  mixer('xone92', 'Xone:92 mixer', 320, 376, 106, 'xone92', 6);
  mixer('xone-px5', 'Xone:PX5 mixer', 320, 375.6, 110, 'xonepx5', 5);
  mixer('xone43', 'Xone:43 mixer', 320, 370, 110, 'xone43', 5);
  const allin = (id, name, w, d, h, unit) => unitItem(id, name, 'djmixer', w, d, h, unit, 'mixer', { o: { ch: 4 }, ...stereo() });
  allin('xdj-xz', 'XDJ-XZ all-in-one', 878, 466.1, 118.4, 'xdj-xz');
  allin('xdj-rx3', 'XDJ-RX3 all-in-one', 728.1, 469.5, 118.4, 'xdj-rx3');
  allin('opus-quad', 'OPUS-QUAD all-in-one', 925.7, 499.7, 142, 'opus-quad');
  unitItem('ddj-flx10', 'DDJ-FLX10 controller', 'djcontroller', 716, 400.3, 73.4, 'ddjflx10', 'mixer', { o: { ch: 4 }, ...stereo() });
  unitItem('ddj-flx4', 'DDJ-FLX4 controller', 'djcontroller', 482, 272.8, 59.2, 'ddjflx4', 'mixer', { o: { ch: 2 }, ...stereo() });

  // Ampeg-style head on its 8×10
  S.define('bassrig', {
    build(g, o, w, h, d) {
      // with the cab on its side (o.side) the item is as wide as the cab was tall
      const headH = o.side ? w * (10.5 / 48) : h * (10.5 / 58.5);
      const cabH = h - headH;
      S.registry.cab810.build(g, o, w, cabH, d);
      const top = new window.THREE.Group();
      top.position.set(0, cabH, -d / 2 + 11.5 / 2 + 0.5);
      g.add(top);
      S.registry['bass-head'].build(top, o, (o.side ? cabH : w) * 0.94, headH, Math.min(11.5, d * 0.72));
    },
  });

  // Put the real-product items first in each category.
  const lib = SP.library;
  out.forEach((it) => (SP.libraryById[it.id] = it));
  const cats = [...new Set(out.map((i) => i.cat))];
  cats.forEach((c) => {
    const at = lib.findIndex((i) => i.cat === c);
    const mine = out.filter((i) => i.cat === c);
    if (at < 0) lib.push(...mine);
    else lib.splice(at, 0, ...mine);
  });
  SP.categories = [...new Set(lib.map((i) => i.cat))];

  // what the orchestra builder places (js/orch-place.js): never listed
  [
    { id: 'orch-player', name: 'Orchestra player', art: 'person', model: 'person', mo: {}, w: 30, d: 32, h: 52, noLabel: true },
    { id: 'orch-mic', name: 'Microphone on stand', art: 'mic', model: 'micstand', mo: {}, w: 22, d: 40, h: 62 },
    { id: 'orch-podium', name: 'Conductor’s podium', art: 'riser', model: 'podium', mo: { rail: true }, w: 30, d: 28, h: 8 },
    // a rack filled in the rack builder (js/rack/builder.js)
    { id: 'rack-custom', name: 'Rack', art: 'case', model: 'rackcase', mo: { open: true }, w: 23.54, d: 31.42, h: 32.01 },
    // players made in the "Create performer" window, each with the line they bring
    ...[
      ['viola', 'Violist', 'Viola', 'Condenser'], ['flute', 'Flautist', 'Flute', 'Condenser'], ['oboe', 'Oboist', 'Oboe', 'Condenser'], ['clarinet', 'Clarinettist', 'Clarinet', 'Condenser'],
      ['bassoon', 'Bassoonist', 'Bassoon', 'Condenser'], ['horn', 'French horn player', 'French horn', 'Condenser'], ['tuba', 'Tuba player', 'Tuba', 'Dynamic'], ['euph', 'Euphonium player', 'Euphonium', 'Dynamic'],
      ['baritone', 'Baritone player', 'Baritone', 'Dynamic'], ['thorn', 'Tenor horn player', 'Tenor horn', 'Dynamic'], ['harp', 'Harpist', 'Harp', 'Condenser'], ['mallets', 'Percussionist with mallets'],
      ['pianist', 'Pianist on a bench'], ['choir', 'Choir singer'],
    ].map(([inst, name, line, mic]) => ({ id: 'orch-p-' + inst, name, art: 'person', model: 'person', mo: { inst }, w: 30, d: 32, h: 52, inputs: line ? [[line, mic, 'Short boom']] : [] })),
  ].forEach((d) => (SP.libraryById[d.id] = { cat: '', noList: true, real: true, ...d }));

  /* -------- give the generic items a model too ---------------------- */

  const byId = SP.libraryById;
  const slug = (s) => 'g-' + s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function use(id, model, mo = {}, patch = {}) {
    const d = byId[id] || byId[slug(id)];
    if (!d) return;
    d.model = model;
    d.mo = mo;
    Object.assign(d, patch);
  }
  ['riser-8x4', 'riser-8x8', 'riser-6x8', 'riser-drum', 'deck-2x1m', 'Riser 8x4'].forEach((id) => use(id, 'litedeck'));
  use('riser-4x4', 'litedeck', { unitL: 48 });
  use('riser-rolling', 'litedeck', { wheels: true });
  ['stairs-3', 'stairs-2', 'Stairs'].forEach((id) => use(id, 'steps'));

  use('gtr-electric', 'guitar', { type: 'strat' });
  use('gtr-electric-2', 'guitar', { type: 'lespaul' });
  use('Electric guitar', 'guitar', { type: 'lespaul' });
  use('Guitar synth', 'guitar', { type: 'strat', finish: 'black' });
  ['gtr-acoustic', 'Acoustic guitar'].forEach((id) => use(id, 'guitar', { type: 'dread' }));
  ['gtr-12', 'Twelve-string guitar'].forEach((id) => use(id, 'guitar', { type: 'twelve' }));
  use('g-twelve-string-guitar', 'guitar', { type: 'twelve' }, { w: 16.5 });
  use('gtr-classical', 'guitar', { type: 'classical' });
  use('bass', 'guitar', { type: 'pbass' });
  use('bass-5', 'guitar', { type: 'jbass' }, { w: 15 });
  use('Electric bass', 'guitar', { type: 'pbass' });

  use('combo-112', 'combo-blackface', { knobs: 9, spk: '112' });
  use('combo-212', 'combo-blackface', { knobs: 11, spk: '212' });
  use('combo-410', 'combo-blackface', { knobs: 10, spk: '410' });
  use('Guitar combo amp (US-style)', 'combo-blackface', { knobs: 9, spk: '112' });
  use('Guitar combo amp (UK-style)', 'combo-ac30');
  use('amp-head', 'marshall-head');
  use('cab-412', 'cab412', { angled: true });
  use('cab-212', 'cab412', { angled: false });
  use('half-stack', 'stack');
  use('Guitar half stack (head + 4x12)', 'stack');
  use('full-stack', 'stack', { full: true });
  use('kb-amp', 'cab-generic', { combo: true, kind: 'keys' });
  use('Keyboard amp', 'cab-generic', { combo: true, kind: 'keys' });
  use('ac-amp', 'cab-generic', { combo: true, kind: 'acoustic' });
  use('Steel guitar amp', 'combo-blackface', { knobs: 8 });
  use('bass-combo', 'cab-generic', { combo: true, kind: 'bass' });
  use('bass-head', 'bass-head');
  ['bass-410', 'Bass cab 4x10'].forEach((id) => use(id, 'cab-generic', { spk: '410' }));
  ['bass-115', 'Bass cab 1x15'].forEach((id) => use(id, 'cab-generic', { spk: '115' }));
  use('Bass cab 8x10 (horizontal)', 'cab-generic', { spk: '810h' });
  ['bass-810', 'Bass cab 8x10 (vertical)'].forEach((id) => use(id, 'cab810'));

  use('kit-4', 'drumkit', { toms: 1, finish: 'oyster' });
  use('kit-5', 'drumkit', { toms: 2, finish: 'black' });
  use('kit-6', 'drumkit', { toms: 3, finish: 'sparkle' });
  use('kit-lefty', 'drumkit', { toms: 2, finish: 'black', lefty: true });
  use('kit-jazz', 'drumkit', { toms: 1, finish: 'white', jazz: true });
  use('Drum kit - 2 toms', 'drumkit', { toms: 2, finish: 'black' });
  use('Drum kit - 3 toms', 'drumkit', { toms: 3, finish: 'black' });
  use('Drum kit - 4 toms', 'drumkit', { toms: 3, finish: 'oyster' });
  use('Drum kit - double kick', 'drumkit', { toms: 3, finish: 'black', double: true });
  ['kick', 'Kick drum'].forEach((id) => use(id, 'kick'));
  ['snare', 'Snare'].forEach((id) => use(id, 'drum', { kind: 'snare' }));
  // drum diameters and cymbal radii are set here, so they don't follow the floor space the stand takes
  [['tom-10', 10], ['tom-12', 12], ['Rack tom 1', 10], ['Rack tom 2', 12]].forEach(([id, dia]) => use(id, 'drum', { depth: 8, rack: true, dia }));
  [['tom-14f', 14], ['tom-16f', 16], ['Floor tom', 16]].forEach(([id, dia]) => use(id, 'drum', { kind: 'floor', dia }));
  ['hihat', 'Hi-hat'].forEach((id) => use(id, 'cymbal', { hihat: true }));
  [['ride', 10.5], ['crash', 9], ['splash', 5], ['Crash cymbal', 9], ['Ride cymbal', 10], ['Cymbal (on stand)', 10]].forEach(([id, r]) => use(id, 'cymbal', { r }));
  use('china', 'cymbal', { china: true, r: 9 });
  ['throne', 'Drum throne'].forEach((id) => use(id, 'throne'));

  use('congas-2', 'congas', { n: 2 });
  use('congas-3', 'congas', { n: 3 });
  use('Conga - double', 'congas', { n: 2 });
  ['bongos', 'Bongos'].forEach((id) => use(id, 'bongos'));
  ['vibes'].forEach((id) => use(id, 'vibes', { oct: 3 }));
  ['marimba', 'Marimba'].forEach((id) => use(id, 'marimba', { oct: 5 }));
  use('xylophone', 'marimba', { oct: 3.5 });
  ['cajon', 'Cajon'].forEach((id) => use(id, 'cajon'));
  ['djembe', 'Djembe'].forEach((id) => use(id, 'djembe'));

  // keyboards: generic black boards, on an X-stand at playing height
  [['kb-88', 88, 'work'], ['kb-76', 76, 'work'], ['kb-61', 61, 'arranger'], ['kb-49', 49, 'synth']].forEach(([id, keys, style]) => {
    const d = byId[id];
    if (d) use(id, 'keyboard', { keys, style, hk: d.h }, { h: 36 + d.h });
  });
  use('Keyboard on single stand', 'keyboard', { keys: 88, style: 'arranger', hk: 5 });
  use('Keyboard - no stand', 'keyboard', { keys: 88, style: 'arranger', stand: false });
  use('Stage piano 88-key', 'keyboard', { keys: 88, stand: false, nord: true });
  use('Workstation synth 88-key', 'keyboard', { keys: 88, style: 'work', stand: false });
  use('Controller keyboard 61-key', 'keyboard', { keys: 61, style: 'ctrl', stand: false });
  use('Keyboards double tier', 'keyboard2', { keys: 88, style: 'work', top: { keys: 61, style: 'synth' } });

  use('mic-boom', 'micstand', { mic: 'dyn' });
  use('mic-straight', 'micstand', { base: 'round', boom: false });
  use('mic-short', 'micstand', { mic: 'inst', reach: 14 });
  use('mic-talkback', 'micstand', { base: 'round', boom: false });
  use('mic-overheads', 'micstand', { mic: 'cond', reach: 30, pair: 6.7 });
  use('Straight stand - vocal', 'micstand', { base: 'round', boom: false });
  use('Straight stand - short (amp/kick)', 'micstand', { base: 'round', boom: false, mic: 'inst' });
  use('Boom - center vocal (dynamic, round base)', 'micstand', { base: 'round', mic: 'dyn', reach: 18 });
  use('Boom - center vocal (dynamic, tripod)', 'micstand', { mic: 'dyn' });
  use('Boom - center vocal (condenser)', 'micstand', { mic: 'cond' });
  use('Boom - center instrument', 'micstand', { mic: 'inst' });
  use('Boom - overhead (drums)', 'micstand', { mic: 'cond', reach: 34 });
  use('Boom - overhead (fiddle)', 'micstand', { mic: 'cond', reach: 26 });
  [['left', 'l'], ['right', 'r']].forEach(([n, dir]) => {
    use(`Boom - ${n} vocal`, 'micstand', { mic: 'dyn', dir });
    use(`Boom - ${n} instrument`, 'micstand', { mic: 'inst', dir });
    use(`Boom - ${n} short`, 'micstand', { mic: 'dyn', dir, reach: 14 });
  });

  ['wedge-12', 'wedge-15', 'Wedge monitor'].forEach((id) => use(id, 'wedge'));
  ['wedge-low', 'Low-profile wedge'].forEach((id) => use(id, 'wedge', { lip: 0.24 }));
  ['sub-18', 'Subwoofer (18in)', 'Column PA bass module'].forEach((id) => use(id, 'sub', { kind: 'gen', cones: 1 }));
  use('sub-218', 'sub', { kind: 'gen', cones: 2 });
  ['pa-12', 'pa-15', 'frontfill', 'Smaller mains'].forEach((id) => use(id, 'speaker'));
  ['Speaker on stand'].forEach((id) => use(id, 'speaker', { pole: true, boxH: 26, boxW: 15, boxD: 14 }));
  use('line-array', 'linearray', { box: 'kara', n: 6, subs: 0 });
  // flown: hangs from its bumper like the Kara II array (it was drawn as a ground stack), at the real box width
  use('Line array (flown)', 'linearray', { box: 'kara', n: 8, flown: true }, { w: 28.9, d: 19.7, h: 300 });
  use('foh', 'deskphoto', { desk: 'q338', table: 30 });
  /* ---- general pass, batch A: keys, backline, furniture, video, venue ---- */
  // pianos and organs
  ['piano-upright', 'g-upright-piano'].forEach((id) => use(id, 'upright'));
  ['piano-grand', 'g-grand-piano-concert', 'g-grand-piano-smaller', 'piano-baby', 'g-baby-grand'].forEach((id) => use(id, 'grand'));
  use('g-grand-piano-closed-lid', 'grand', { closed: true });
  use('g-electric-grand', 'grand', { closed: true, keys: 73 });
  ['kb-bench', 'g-piano-bench'].forEach((id) => use(id, 'bench'));
  use('organ', 'organ');
  use('g-tonewheel-organ-console-b3-style', 'organ');
  use('g-tonewheel-organ-church-console-c-style', 'organ', { style: 'c' });
  ['rotary', 'g-rotary-speaker-cabinet'].forEach((id) => use(id, 'rotary'));
  use('g-electric-piano-on-legs', 'vintagekeys', { style: 'ep' });
  use('g-electric-piano-suitcase-w-amp', 'vintagekeys', { style: 'ep', amp: true });
  use('g-vintage-style-stage-keyboard-73-key', 'vintagekeys', { style: 'ep' });
  use('g-wurlitzer-style-electric-piano', 'vintagekeys', { style: 'wurli' });
  use('g-clavinet', 'vintagekeys', { style: 'clav' });
  use('g-portable-organ-single-manual', 'vintagekeys', { style: 'combo' });
  use('g-monosynth', 'vintagekeys', { style: 'mono', legs: false });
  use('g-tape-replay-keyboard-mellotron-style', 'vintagekeys', { style: 'mello' });
  use('g-harpsichord', 'vintagekeys', { style: 'harpsi' });
  use('g-celesta', 'vintagekeys', { style: 'celesta' });
  ['kb-stand', 'g-key-stand-single'].forEach((id) => use(id, 'kbstand'));
  use('g-key-stand-double', 'kbstand', { tier2: true });
  // guitars: stands, racks, pedals
  ['gtr-stand', 'g-guitar-stand-single'].forEach((id) => use(id, 'guitarstand'));
  use('g-guitar-stand-double', 'guitarstand', { n: 2 });
  use('g-guitar-stand-triple', 'guitarstand', { n: 3 });
  use('g-guitar-on-stand-single-double-triple-rack', 'guitarstand', { guitars: true });
  use('gtr-rack', 'guitarrack', { n: 5 });
  use('g-guitar-rack-multi', 'guitarrack', { n: 6 });
  ['pedalboard-s', 'pedalboard-m', 'pedalboard-l', 'g-pedalboard'].forEach((id) => use(id, 'pedalboard'));
  use('g-single-effects-pedal', 'pedalboard', { kind: 'single', seed: 3 });
  use('modeller', 'modeller', { unit: 'generic' });
  [['profiler-stage', 'stage'], ['profiler-player', 'player'], ['profiler-3u', 'rack'], ['qc', 'qc'], ['helix', 'helix'], ['hx', 'hx'], ['gt1000', 'gt1000'], ['tmpro', 'tmpro'], ['tonex', 'tonex'], ['am4', 'am4']].forEach(([id, unit]) => use('modeller-' + id, 'modeller', { unit }));
  ['sample-pad', 'g-percussion-pad-electronic'].forEach((id) => use(id, 'pedalboard', { kind: 'pad' }));
  ['g-drum-machine', 'g-sampler'].forEach((id) => use(id, 'pedalboard', { kind: 'mpc' }));
  // drums
  ['kit-e', 'g-electronic-drum-kit'].forEach((id) => use(id, 'ekit'));
  ['drum-mat', 'g-drum-mat-rug'].forEach((id) => use(id, 'rug'));
  use('rug', 'rug');
  use('shield-3', 'shield', { n: 3 });
  use('shield-5', 'shield', { n: 5 });
  use('shield-6', 'shield', { n: 6 });
  use('g-drum-shield-1-2-3-panels', 'shield', { n: 3 });
  use('g-gobo-baffle-panel', 'shield', { n: 2 });
  // DI, power, stage boxes, cables
  Object.values(byId).forEach((it) => it.art === 'cableicon' && use(it.id, 'patchlead', it.o));
  use('g-vga-s-video-hdmi-component-composite-ports', 'portplate');
  ['di', 'g-di-box-mono'].forEach((id) => use(id, 'dibox'));
  ['di-st', 'g-di-box-stereo'].forEach((id) => use(id, 'dibox', { stereo: true }));
  use('ac-quad', 'powerbox');
  use('ac-double', 'powerbox', { kind: 'double' });
  use('g-power-drop-120v-2-4-outlet', 'powerbox', { kind: 'double' });
  use('g-power-drop-230v-2-4-outlet', 'powerbox', { kind: 'double', c16: true });
  use('ac-strip', 'powerbox', { kind: 'strip' });
  use('stagebox-8', 'stagebox', { ch: 8 });
  use('stagebox-16', 'stagebox', { ch: 16 });
  use('stagebox-32', 'stagebox', { ch: 32 });
  use('g-stage-box-8-12-16-24-channel', 'stagebox', { ch: 12 });
  use('stagebox-12', 'stagebox', { ch: 12 });
  use('stagebox-24', 'stagebox', { ch: 24 });
  use('stagebox-48', 'stagebox', { ch: 48 });
  // saved plots with a stage box (or the ARCS side fill) at its old size take the new one
  [['stagebox-8', [10, 6, 4]], ['stagebox-16', [20, 10, 8]], ['stagebox-32', [24, 14, 10]], ['g-stage-box-8-12-16-24-channel', [12, 8, 6]], ['rl-sidefill-arcs', [mm(1342), mm(700), 79]],
    // the SB18 items were sized as the SB18 IIi
    ['rl-drumfill-sb18sub', [mm(701), mm(728), mm(540)]], ['rl-drumfill-2sb18', [mm(701), mm(728), mm(1080)]], ['rl-drumfill-sb18', [mm(701), mm(728), 36]], ['rl-dj-texas', [mm(733), mm(728), 74]]].forEach(([id, was]) => {
    if (byId[id]) byId[id].was = was;
  });
  use('cable-ramp', 'cableramp');
  use('cable', 'cablerun');
  // monitors, mics, stands
  ['iem', 'g-in-ear-monitors-wireless', 'g-in-ear-monitors-wired'].forEach((id) => use(id, 'bodypack'));
  use('g-personal-monitor-system', 'personalmix');
  use('drumfill', 'drumfill');
  ['sidefill', 'g-side-fill', 'booth-mon'].forEach((id) => use(id, 'speaker', {}));
  use('column', 'columnpa');
  use('g-column-pa-system', 'columnpa');
  use('g-speaker-on-stand-with-sub', 'columnpa', { pole: true });
  ['mic-wireless', 'g-hand-held-mic-wireless'].forEach((id) => use(id, 'handheld', { wireless: true }));
  use('g-hand-held-mic-wired', 'handheld');
  ['mic-clip', 'g-clip-on-mic'].forEach((id) => use(id, 'smallmic'));
  ['mic-headset', 'g-headset-mic'].forEach((id) => use(id, 'smallmic', { headset: true }));
  use('g-large-diaphragm-condenser-on-boom-u87-style', 'ldc', { boom: true });
  use('g-large-diaphragm-condenser-suspended', 'ldc');
  ['music-stand', 'g-music-stand'].forEach((id) => use(id, 'musicstand'));
  use('g-music-stand-with-lamp', 'musicstand', { lamp: true });
  use('g-big-band-stand-with-without-chair', 'bigband');
  // DJ and production
  use('dj-controller', 'djcontroller');
  use('dj-table', 'table', { skirt: true });
  use('g-graphic-eq', 'rackunit', { face: 'eq' });
  use('g-compressor', 'rackunit', { face: 'comp' });
  use('g-noise-gates', 'rackunit', { face: 'comp' });
  use('g-cd-player', 'rackunit', { face: 'cd' });
  // furniture
  ['chair', 'g-chair'].forEach((id) => use(id, 'chair'));
  ['stool', 'g-stool'].forEach((id) => use(id, 'stool'));
  ['bar-stool', 'g-bar-stool'].forEach((id) => use(id, 'stool', { back: true }));
  use('font', 'font');
  ['table-6', 'g-table-rectangle', 'g-table-square'].forEach((id) => use(id, 'table', { skirt: true }));
  use('perc-table', 'table', { skirt: true, perc: true });
  ['table-round', 'g-table-round'].forEach((id) => use(id, 'table', { round: true }));
  use('altar', 'table', { cloth: true, clothColor: 0xf2efe6 });
  ['sofa', 'g-sofa'].forEach((id) => use(id, 'sofa'));
  use('lamp', 'lamp');
  use('plant', 'plant');
  ['lectern', 'pulpit', 'g-podium-with-without-mic'].forEach((id) => use(id, 'lectern', { mic: true }));
  ['fan', 'g-cooling-fan'].forEach((id) => use(id, 'fan'));
  ['sandbag', 'g-sandbag'].forEach((id) => use(id, 'sandbag'));
  use('extinguisher', 'extinguisher');
  use('first-aid', 'firstaid');
  use('exit', 'exitsign');
  ['choir-3', 'g-choral-riser-2-3-6-8-sections'].forEach((id) => use(id, 'choir'));
  ['g-backdrop', 'g-wings-left-right', 'g-legs-3-4-5-6-pairs-grand'].forEach((id) => use(id, 'curtain'));
  use('barrier', 'barrier');
  // the rest of the barrier range keeps its own mo (kind, bend) from library.js
  SP.library.filter((d) => /^barrier-/.test(d.id)).forEach((d) => { d.model = d.id === 'barrier-step' ? 'barrierstep' : d.id === 'barrier-lineup' ? 'lineupgate' : 'barrier'; });
  // video
  ['laptop', 'g-laptop'].forEach((id) => use(id, 'laptop'));
  use('tablet', 'tablet');
  use('tv', 'tv');
  use('confidence', 'confidence');
  use('camera', 'camera');
  ['projector', 'g-projector-on-stage', 'g-projector-on-truss-1-2-3'].forEach((id) => use(id, 'projector'));
  ['screen', 'g-projection-screen-3-widths'].forEach((id) => use(id, 'projscreen'));
  ['led-wall', 'g-led-wall'].forEach((id) => use(id, 'ledwall'));

  /* ---- general pass, batch B: orchestral, folk and world instruments ---- */
  ['violin', 'g-violin'].forEach((id) => use(id, 'fiddle', { kind: 'violin' }));
  ['viola', 'g-viola'].forEach((id) => use(id, 'fiddle', { kind: 'viola' }));
  ['cello', 'g-cello'].forEach((id) => use(id, 'fiddle', { kind: 'cello' }));
  ['upright-bass', 'g-upright-double-bass'].forEach((id) => use(id, 'fiddle', { kind: 'bass' }));
  ['mandolin', 'g-mandolin'].forEach((id) => use(id, 'guitar', { type: 'mandolin' }));
  ['ukulele', 'g-ukulele'].forEach((id) => use(id, 'guitar', { type: 'ukulele' }));
  ['banjo', 'g-banjo'].forEach((id) => use(id, 'guitar', { type: 'banjo' }));
  ['charango', 'cuatro', 'tiple', 'balalaika', 'saz', 'lute', 'citole', 'tumbi', 'sitar'].forEach((k) => use('g-' + k, 'plucked', { kind: k }));
  use('g-guitarron', 'guitar', { type: 'guitarron' });
  use('g-resonator-guitar', 'guitar', { type: 'reso' }, { w: 14.5 });
  use('bass-acoustic', 'guitar', { type: 'abass' });
  use('g-lap-steel', 'lapsteel');
  use('g-pedal-steel', 'pedalsteel');
  ['g-cimbalom', 'g-dulcimer-on-table-stand'].forEach((id) => use(id, 'cimbalom'));
  use('g-hurdy-gurdy-zinfonia', 'hurdygurdy');
  // brass is in js/models/brass.js; like the woodwinds it takes its real size
  // lying down, and plots saved with the old footprint are refitted on load
  [
    ['trumpet', 'trumpet'], ['g-trumpet', 'trumpet'], ['g-cornet', 'cornet'], ['trombone', 'trombone'], ['g-trombone', 'trombone'],
    ['french-horn', 'horn'], ['g-french-horn', 'horn'], ['tuba', 'tuba'], ['g-tuba', 'tuba'], ['g-euphonium', 'euph', { silver: true }],
  ].forEach(([id, kind, mo]) => {
    const d = byId[id] || byId[slug(id)];
    const flat = SP.models && SP.models.brassParts && SP.models.brassParts.FLAT[kind];
    if (!d || !flat) return;
    const was = [d.w, d.d, d.h];
    use(id, 'brass', { kind, ...mo }, { w: flat[0], d: flat[1], h: Math.round(flat[1] + (kind === 'trombone' ? 8 : 6)) });
    d.was = was;
  });
  // saxes, woodwinds and recorders are in js/models/winds.js. Each takes its real
  // size lying down; plots saved with the old footprint are refitted on load.
  [
    ['sax', 'altosax'], ['g-alto-sax', 'altosax'], ['g-tenor-sax', 'tenorsax'], ['g-baritone-sax', 'barisax'],
    ['g-soprano-sax', 'sopranosax'], // the soprano is the straight one
    ['clarinet', 'clarinet'], ['g-clarinet', 'clarinet'], ['g-bass-clarinet', 'bassclar'], ['g-contra-clarinet', 'contraclar'],
    ['flute', 'flute'], ['g-flute', 'flute'], ['g-piccolo', 'piccolo'], ['g-oboe', 'oboe'], ['g-english-horn', 'english'],
    ['g-bassoon', 'bassoon'], ['g-contrabassoon', 'contrabassoon'], ['g-recorder', 'recorder'], ['g-kaval', 'kaval'],
  ].forEach(([id, kind]) => {
    const d = byId[id] || byId[slug(id)];
    const flat = SP.models && SP.models.windParts && SP.models.windParts.FLAT[kind];
    if (!d || !flat) return;
    const was = [d.w, d.d, d.h];
    use(id, 'woodwind', { kind }, { w: flat[0], d: flat[1], h: Math.round(flat[1] + 2) });
    d.was = was;
  });
  ['harp', 'g-harp'].forEach((id) => use(id, 'harp'));
  ['accordion', 'g-accordion'].forEach((id) => use(id, 'accordion'));
  ['g-bagpipes', 'g-gaida-bagpipe'].forEach((id) => use(id, 'bagpipes'));
  use('g-harmonica', 'small', { kind: 'harmonica' });
  use('g-ocarina', 'small', { kind: 'ocarina' });
  use('g-triangle', 'small', { kind: 'triangle' });
  use('g-maracas', 'small', { kind: 'maracas' });
  use('g-washboard', 'small', { kind: 'washboard' });
  use('g-cowbell', 'small', { kind: 'cowbell' });
  use('g-guira-dominicana', 'small', { kind: 'guira' });
  // percussion
  ['timbales', 'g-timbales'].forEach((id) => use(id, 'timbales'));
  ['timpani', 'g-timpani-single-sizes-1-4'].forEach((id) => use(id, 'timpani'));
  use('g-timpani-set-of-4', 'timpani', { n: 4 });
  ['glock', 'g-glockenspiel'].forEach((id) => use(id, 'glock'));
  ['chimes', 'g-tubular-bells-chimes'].forEach((id) => use(id, 'chimes'));
  ['gong', 'g-gong'].forEach((id) => use(id, 'gong'));
  use('g-concert-bass-drum', 'concertbd');
  // the orchestral pieces take their real footprints (js/models/orchperc.js);
  // plots saved with the old ones are refitted on load
  [
    ['g-concert-bass-drum', 30, 46, 48], ['chimes', 40, 28, 76], ['g-tubular-bells-chimes', 40, 28, 76],
    ['gong', 44, 22, 58], ['g-gong', 44, 22, 58], ['glock', 34, 18, 34], ['g-glockenspiel', 34, 18, 34],
    ['congas-2', 32, 18, 40], ['g-conga-double', 32, 18, 40], ['rl-congas', 32, 18, 40],
    ['congas-3', 46, 20, 40], ['rl-congas3', 46, 20, 40], ['g-conga-single', 16, 16, 40],
    ['g-big-band-stand-with-without-chair', 19, 14, 40],
  ].forEach(([id, w, d, h]) => {
    const def = byId[id] || byId[slug(id)];
    if (!def) return;
    def.was = [def.w, def.d, def.h];
    Object.assign(def, { w, d, h });
  });
  /* ---- lighting and rigging (js/models/lighting.js) ---- */
  // blinders and the fog machine take truer footprints; saved plots are refitted on load
  // (and a speaker stand's legs spread about 3 ft, so it takes that footprint)
  [['blinder-2', 18, 10, 11], ['blinder-4', 18, 15, 18], ['fogger', 10, 22, 10], ['g-speaker-on-stand', 38, 42, 84]].forEach(([id, w, d, h]) => {
    const def = byId[id];
    if (!def) return;
    def.was = [def.w, def.d, def.h];
    Object.assign(def, { w, d, h });
  });
  use('par', 'lxpar');
  use('ledpar', 'lxpar', { led: true });
  use('moving-spot', 'lxmover');
  use('moving-wash', 'lxmover', { wash: true });
  use('batten', 'lxbatten');
  use('profile', 'lxprofile');
  use('fresnel', 'lxfresnel');
  use('followspot', 'lxfollow');
  use('blinder-2', 'lxblinder', { cells: 2 });
  use('blinder-4', 'lxblinder', { cells: 4 });
  use('strobe', 'lxstrobe');
  use('hazer', 'hazer', { label: 'HAZE' });
  use('fogger', 'hazer', { label: 'FOG' });
  use('mirrorball', 'lxmirrorball');
  use('lx-desk', 'lxdesk');
  use('tbar', 'lxtbar', { heads: 4 });
  ['truss-10', 'truss-8', 'truss-5', 'g-truss-square'].forEach((id) => use(id, 'lxtruss'));
  use('g-truss-triangle', 'lxtruss', { tri: true });
  use('truss-corner', 'lxcorner');
  use('truss-circle', 'lxcircle');
  use('truss-totem', 'lxtotem');

  use('g-conga-single', 'conga1');
  use('g-tenor-pan', 'steelpan');
  use('g-guitar-pan', 'steelpan', { n: 2 });
  use('g-six-bass-pans', 'steelpan', { n: 6, bass: true });
  use('g-tabla', 'tabla');
  ['tambourine', 'g-tambourine'].forEach((id) => use(id, 'handdrum', { kind: 'frame', jingles: true }));
  use('g-tamborim', 'handdrum', { kind: 'frame' });
  use('g-daf-frame-drum', 'handdrum', { kind: 'frame', upright: true });
  use('g-surdo', 'handdrum', { surdo: true, color: 0xb8b9bb });
  ['g-tambor-alegre', 'g-caja-vallenata', 'g-atabaque', 'g-nagada'].forEach((id) => use(id, 'handdrum', { ropes: true }));
  ['g-tambora-dominicana', 'g-dholak'].forEach((id) => use(id, 'handdrum', { kind: 'side' }));
  ['g-dhumbuk-doumbek', 'g-tarabuka'].forEach((id) => use(id, 'handdrum', { kind: 'goblet', metal: true }));
  use('g-matka', 'handdrum', { kind: 'pot' });
  use('g-vintage-bass-amp-piggyback', 'piggyback');

  /* ---- general pass, batch C: people and stage shapes ---- */
  use('thrust', 'stagedeck');
  use('thrust-angled', 'stagedeck', { shape: 'angled' });
  use('catwalk', 'stagedeck');
  use('catwalk-round', 'stagedeck', { shape: 'roundend' });
  use('front-rounded', 'stagedeck', { shape: 'rounded' });
  use('front-pointed', 'stagedeck', { shape: 'pointed' });
  use('platform-round', 'stagedeck', { shape: 'round' });
  // Performers. Each takes its real footprint; only the two plain figures are
  // listed, the rest are made in the "Create performer" window and are kept
  // here so that saved plots, templates and imports still find them.
  const P = (id, mo, was = {}) => {
    const d = byId[id] || byId[slug(id)];
    if (!d || !SP.performers) return use(id, 'person', mo);
    // plots saved before 24 Dec hold the old footprint; they are refitted on load
    const before = [was.w || d.w, was.d || d.d, d.h];
    use(id, 'person', mo, SP.performers.size(SP.performers.resolve(mo)));
    d.was = before;
    if (d.id === 'g-man-1-3' || d.id === 'g-woman-1-4') d.name = d.id === 'g-man-1-3' ? 'Man' : 'Woman';
    else d.noList = true;
  };
  const DARK = '#6b4430', TAN = '#a56c47', PALE = '#f3d3bd';
  const BLACKS = { topCol: '#17171a', bottom: 'trousers', botCol: '#17171a', shoes: 'smart' };
  P('p-vocal', { inst: 'vocal', top: 'jacket', topCol: '#17171a' });
  P('p-bvox', { inst: 'vocal', sex: 'f', topCol: '#3a2a3e' });
  P('p-presenter', { inst: 'vocal', top: 'suit', topCol: '#2e3a52', bottom: 'trousers', shoes: 'smart' });
  P('p-guitar', { inst: 'electric', type: 'lespaul', hair: 'long', beard: 'short' }, { w: 34, d: 16 });
  P('p-bass', { inst: 'bass', type: 'pbass', skin: DARK, hair: 'crop', hairCol: '#15110e' }, { w: 40, d: 16 });
  P('p-keys', { inst: 'keys', sex: 'f', hair: 'bob' });
  P('p-drums', { inst: 'sticks', build: 'ath', top: 'tank', topCol: '#17171a' });
  P('p-seated', { inst: 'none', stance: 'sit' });
  P('p-dj', { inst: 'dj', hat: 'cap', top: 'hoodie', topCol: '#22304a' });
  P('p-dancer', { inst: 'none', move: 'dance', sex: 'f', build: 'ath', hair: 'ponytail', top: 'tank', topCol: '#b8432b', bottom: 'leggings', botCol: '#17171a', shoes: 'trainers' });
  P('p-crew', { inst: 'none', top: 'tee', topCol: '#17171a', bottom: 'cargo', botCol: '#17171a', shoes: 'boots', hat: 'cap', lanyard: '#b31d2b' });
  P('g-generic-person-marker', { inst: 'none' });
  P('g-man-1-3', { inst: 'none', sex: 'm', topCol: '#2f4d74' });
  P('g-woman-1-4', { inst: 'none', sex: 'f', topCol: '#8a3350' });
  P('g-conductor-with-podium', { inst: 'conductor', build: 'old', top: 'suit', tie: 'bow', hair: 'slick', hairCol: '#dedbd5', ...BLACKS });
  P('g-acoustic-guitarist-standing-male-female', { inst: 'acoustic', top: 'shirt', topCol: '#7a1f2b', beard: 'short' }, { w: 34 });
  P('g-acoustic-guitarist-seated-male-female', { inst: 'acoustic', stance: 'sit', sex: 'f', hair: 'wavy', hairCol: '#7d3b1c', top: 'long', topCol: '#1d5358' }, { w: 34 });
  P('g-electric-guitarist-male-2-styles-female', { inst: 'electric', type: 'strat', hair: 'long', hairCol: '#6b4a2b', stubble: true }, { w: 34 });
  P('g-electric-bassist-2-styles', { inst: 'bass', type: 'jbass', sex: 'f', hair: 'bob', hairCol: '#15110e' }, { w: 40 });
  P('g-upright-bassist-2-styles', { inst: 'upright', top: 'waistcoat', topCol: '#4a4d55', hair: 'slick' });
  P('g-keyboardist-standing-male-female', { inst: 'keys', glasses: true });
  P('g-keyboardist-seated-male-2-female', { inst: 'keys', stance: 'sit', sex: 'f', hair: 'long', hairCol: '#c59d5f' });
  P('g-percussionist-female-male-2', { inst: 'perc', sex: 'f', hair: 'curly', top: 'tank', topCol: '#c9932e', skin: TAN });
  P('g-drummer-2-styles', { inst: 'drums', build: 'ath', top: 'tank', topCol: '#17171a', hair: 'buzz' });
  P('g-trumpet-player', { inst: 'trumpet', top: 'shirt', topCol: '#e9e6e0', bottom: 'trousers', botCol: '#17171a', shoes: 'smart', skin: DARK, hair: 'crop', hairCol: '#15110e' });
  P('g-trombonist', { inst: 'trombone', sex: 'f', hair: 'ponytail', top: 'shirt', topCol: '#17171a', bottom: 'trousers', botCol: '#17171a' });
  P('g-saxophonist-soprano-tenor-baritone', { inst: 'sax', sex: 'n', top: 'waistcoat', topCol: '#17171a' });
  P('g-resonator-guitar-player', { inst: 'reso', build: 'old', hat: 'cap', beard: 'short', hairCol: '#9f9a92', top: 'denim', topCol: '#2b4a7a' });
  P('g-mandolin-player', { inst: 'mandolin', sex: 'f', hair: 'long', hairCol: '#7d3b1c', top: 'blouse', topCol: '#2f5d3a' });
  P('g-banjo-player', { inst: 'banjo', hat: 'cap', top: 'shirt', topCol: '#6e5637' });
  P('g-hurdy-gurdy-player', { inst: 'hurdy', hair: 'long', top: 'long', topCol: '#4b2b5c' });
  P('g-dulcimer-player', { inst: 'dulcimer', sex: 'f', build: 'old', hair: 'wavy', hairCol: '#9f9a92', top: 'blouse', topCol: '#4b2b5c' });
  P('g-piper', { inst: 'pipes', top: 'jacket', topCol: '#17171a', bottom: 'kilt', botCol: '#2f5d3a', hat: 'bonnet', shoes: 'smart', beard: 'short' });
  P('g-accordionist', { inst: 'accordion', sex: 'f', build: 'big', bottom: 'longskirt', botCol: '#4b2b5c' });
  P('g-violinist', { inst: 'violin', sex: 'f', hair: 'bun', top: 'dresstop', topCol: '#17171a', bottom: 'longskirt', botCol: '#17171a', shoes: 'smart' });
  P('g-cellist', { inst: 'cello', build: 'old', top: 'suit', tie: 'bow', hairCol: '#9f9a92', skin: PALE, ...BLACKS });

  use('mon-desk', 'deskphoto', { desk: 'sd12', table: 30 });
  use('Mixing console', 'deskphoto', { desk: 'sd12' });

  ['case-s', 'case-l', 'trunk', 'Flight case'].forEach((id) => use(id, 'trunk'));
  ['rack-case', 'iem-rack', 'rf-rack', 'Equipment rack'].forEach((id, i) => use(id, 'rackcase', { open: true, seed: i }));
  use('patch-split', 'rackcase', { open: true, units: 12 });
  use('distro', 'rackcase', { castors: true });
  use('playback', 'rackcase', { open: true, seed: 7, castors: false });

  ['cdj', 'CD/media player (CDJ-style)'].forEach((id) => use(id, 'cdj'));
  ['dj-mixer', 'DJ mixer (2-4 ch)'].forEach((id) => use(id, 'djmixer', { ch: 4 }));
  ['turntable', 'Turntable (direct-drive)'].forEach((id) => use(id, 'turntable'));
  use('DJ setup (3 styles)', 'djsetup', { players: 2 });
})();
