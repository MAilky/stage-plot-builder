/* Gear categories as Mike wants them (16 Dec 2026). Runs after every
   library file has added its items: renames, merges and moves items, and
   hides the ones that were dropped (they still work in saved plots). */
(function () {
  const SP = window.SP;
  if (!SP || !SP.library) return;
  const RENAME = {
    Amps: 'Instrument Amplifiers',
    DJ: 'DJ Kit',
    'Folk Strings': 'Guitars',
    Keys: 'Keys / Pianos',
    PA: 'PA Systems',
    Video: 'Video & Conference',
    Monitors: 'Stage Monitors',
    People: 'Performers / Artists',
    'Safety & Markers': 'Safety & Text',
    'Strings & Wind': 'Classical',
    'Power, DI & Stage Boxes': 'Power',
    'Cases & Furniture': 'Stage Furniture',
  };
  // the DJ ones are second copies of the drawn units (25 Dec)
  const HIDE = new Set(['pulpit', 'altar', 'choir-3', 'font', 'rl-turntable', 'g-turntable-direct-drive', 'g-cd-media-player-cdj-style', 'g-dj-mixer-2-4-ch', 'g-dj-setup-3-styles']);
  // Old second copies, taken off the lists on 25 Dec (Mike). Each has a newer item beside it.
  // They stay defined, so saved plots and templates that use them still open.
  const OLD_COPIES = new Set([
    'g-kick-drum', 'g-snare', 'g-rack-tom-1', 'g-rack-tom-2', 'g-floor-tom', 'g-hi-hat', 'g-crash-cymbal', 'g-ride-cymbal', 'g-drum-mat-rug',
    'full-stack', 'half-stack', 'g-guitar-half-stack-head-4x12', 'g-guitar-combo-amp-uk-style', 'g-guitar-combo-amp-us-style', 'g-bass-cab-8x10-vertical',
    'g-marimba', 'vibes', 'g-tubular-bells-chimes', 'g-timpani-single-sizes-1-4', 'g-harp', 'g-upright-double-bass',
    'g-cajon', 'g-conga-double', 'congas-2', 'congas-3', 'g-gong',
    'gtr-electric-2', 'g-electric-bass', 'g-twelve-string-guitar', 'g-pedalboard', 'g-guitar-stand-single', 'g-guitar-rack-multi', 'g-guitar-on-stand-single-double-triple-rack',
    'g-baby-grand', 'g-grand-piano-concert', 'g-rotary-speaker-cabinet', 'g-key-stand-single', 'g-keyboard-on-single-stand', 'g-piano-bench', 'g-tonewheel-organ-console-b3-style',
    'mic-boom', 'mic-straight', 'mic-short', 'g-straight-stand-vocal', 'g-boom-center-vocal-dynamic-tripod', 'g-boom-center-instrument',
    'g-boom-left-instrument', 'g-boom-right-instrument', 'g-boom-left-short', 'g-boom-right-short', 'g-boom-left-vocal', 'g-boom-right-vocal',
    'g-boom-overhead-drums', 'g-boom-overhead-fiddle', 'g-hand-held-mic-wireless',
    'g-di-box-mono', 'g-di-box-stereo', 'g-subwoofer-18in', 'g-wedge-monitor', 'g-in-ear-monitors-wireless',
    'g-truss-square', 'g-cooling-fan', 'g-led-wall', 'g-projection-screen-3-widths', 'g-projector-on-stage',
    'g-podium-with-without-mic', 'g-table-rectangle', 'g-table-round', 'g-equipment-rack',
    'g-drum-shield-1-2-3-panels', 'g-wings-left-right', 'g-riser-8x4', 'riser-8x4', 'riser-8x8', 'riser-4x4', 'riser-drum', 'riser-rolling', 'g-stairs', 'stairs-2', 'stairs-3',
    // risers are listed by top size; height, skirt and castors are set on the item (Mike, 2 Jan 2027)
    'deck-2x1m', 'rl-deck-21-20', 'rl-deck-21-60', 'rl-deck-21-80', 'rl-deck-21-100', 'rl-deck-11-20', 'rl-deck-205-20', 'rl-deck-205-60',
    'rl-drum-riser-m', 'rl-drum-riser-skirt-m', 'rl-drum-riser-big-m', 'rl-rolling-riser-m',
    'rl-drum-riser', 'rl-drum-riser-skirt', 'rl-drum-riser-big', 'rl-rolling-riser', 'rl-litedeck-82-8', 'rl-litedeck-82-24',
    'rl-litedeck-84-8', 'rl-litedeck-84-24', 'rl-litedeck-84-32', 'rl-litedeck-84-40', 'rl-litedeck-44-8',
  ]);
  // Names that promised choices the item does not have, or that a hidden copy said better (25 Dec)
  const NAMES = {
    'g-choral-riser-2-3-6-8-sections': 'Choral riser (3 tiers)',
    'g-legs-3-4-5-6-pairs-grand': 'Wing drape (black leg)',
    'g-projector-on-truss-1-2-3': 'Projector on truss',
    'g-big-band-stand-with-without-chair': 'Big band stand',
    'g-power-drop-120v-2-4-outlet': 'Power drop 120V',
    'g-power-drop-230v-2-4-outlet': 'Power drop 230V',
    'g-boom-center-vocal-dynamic-round-base': 'Vocal mic on round-base boom stand',
    'g-boom-center-vocal-condenser': 'Condenser mic on boom stand',
    'rl-km260': 'Vocal mic on 260 straight stand (round base)',
    'kb-bench': 'Piano / keyboard bench',
    'upright-bass': 'Double bass (upright)',
    lectern: 'Lectern / podium',
    'g-gobo-baffle-panel': 'Acoustic screen', // Mike, 31 Dec
    bass: 'Bass guitar (electric)',
    chimes: 'Tubular bells (chimes)',
  };
  // Sub-sections inside each list, in the order they show (Mike, 23 Dec). First match wins.
  const SUBS = {
    Amplifiers: [[/kb-amp|keyboard/i, 'Keyboard amps'], [/bass|svt/i, 'Bass amps'], [/.*/, 'Guitar amps']],
    Drums: [[/^dk-/, 'Full kits'], [/^(snare|g-snare)$/, 'Snares'], [/tom/, 'Toms'], [/kick/, 'Kick drums'], [/cymbal|hihat|hi-hat|ride|crash|splash|china/, 'Cymbals'], [/.*/, 'Accessories']],
    Classical: [[/timpani|marimba|vibes|xylophone|glock|gong|chimes|tubular|concert-bass-drum|celesta/, 'Percussion'], [/violin|viola|cello|upright|^(g-)?harp$|cimbalom/, 'Strings'], [/trumpet|trombone|french-horn|tuba|cornet|euphonium/, 'Brass'], [/sax|flute|clarinet|oboe|piccolo|recorder|bassoon|english-horn|bagpipe|kaval|ocarina|harmonica/, 'Woodwind'], [/music-stand/, 'Music stands'], [/.*/, 'Other']],
    'Keys / Pianos': [[/organ|rotary|tonewheel/, 'Organs'], [/^(piano-|g-grand-piano|g-baby-grand)/, 'Acoustic pianos'], [/electric|wurlitzer|nord-electro|clavinet/, 'Electric pianos'], [/bench|stand|keyboards-double-tier|no-stand/, 'Stands & benches'], [/.*/, 'Stage keyboards & synths']],
    Guitars: [[/stand|rack/, 'Stands & racks'], [/pedalboard|effects-pedal|modeller/, 'Pedals & modellers'], [/bass|guitarron/, 'Bass guitars'], [/steel/, 'Steel guitars'], [/electric|lespaul|strat|tele|guitar-synth/, 'Electric guitars'], [/acoustic|classical|twelve|j45|resonator|gtr-12/, 'Acoustic guitars'], [/.*/, 'Folk & world strings']],
    'Mics & Stands': [[/stand|boom|rl-km|overheads|straight|short|mic-boom/, 'Mic stands'], [/.*/, 'Microphones']],
    'DJ Kit': [[/^rl-dj-/, 'DJ setups'], [/cdj|media-player|cd-/, 'Players'], [/turntable|sl1[12]|plx/, 'Turntables'], [/xone/, 'Xone mixers'], [/djm|dj-mixer/, 'DJM mixers'], [/xdj|opus|ddj|controller/, 'All-in-ones & controllers'], [/.*/, 'Tables & monitors']],
    Percussion: [[/pad-electronic|sample-pad|drum-machine/, 'Electronic pads'], [/stand|table/, 'Stands & tables'], [/pan\b|pans|steel-pan|tenor-pan|guitar-pan/, 'Steel pans'], [/conga|bongo|cajon|djembe|timbale|tambourine|tabla|dhol|daf|doumbek|dumbek|tarabuka|nagada|darbuka|matka|tambora|tamborim|surdo|atabaque|caja|guira|tambor/, 'Hand & Latin drums'], [/.*/, 'Small percussion']],
    'Mixing Desks': [[/^(foh|mon-desk|g-mixing)/, 'Generic desks'], [/.*/, 'Digital consoles']],
    'Stage Monitors': [[/wedge|db-m/, 'Wedges'], [/drumfill/, 'Drum fills'], [/sidefill|dj-texas/, 'Side fills'], [/iem|in-ear|personal-monitor/, 'In-ear monitors'], [/.*/, 'Other']],
    'Lighting & Rigging': [[/truss|tbar|batten/, 'Truss & rigging'], [/par|profile|fresnel|followspot|blinder|moving|strobe/, 'Lights'], [/hazer|fogger|fan|mirrorball|lx-desk/, 'Effects & control'], [/.*/, 'Other']],
    'Video & Conference': [[/screen|led-wall|projector|projection/, 'Screens & projection'], [/tv|confidence/, 'Displays'], [/camera/, 'Cameras'], [/.*/, 'Other']],
    // computers and playback rigs, with the Playback Builder (Mike, 2 Jan 2027)
    'Playback & Computers': [[/^playback$/, 'Playback rigs'], [/laptop|tablet/, 'Laptops & tablets'], [/.*/, 'Other']],
    'Racks & Cases': [[/rack/, 'Racks'], [/case|trunk|flight/, 'Cases & trunks'], [/.*/, 'Outboard']],
    'Safety & Text': [[/cable/, 'Cables & ramps'], [/extinguisher|first-aid|exit|sandbag/, 'Safety'], [/.*/, 'Markers & text']],
    'Stage Furniture': [[/chair|stool|sofa/, 'Seating'], [/table|lectern|podium/, 'Tables & lecterns'], [/stand/, 'Stands'], [/.*/, 'Floor & decor']],
    'Staging & Risers': [[/stair|steps/, 'Steps & stairs'], [/thrust|catwalk|front-/, 'Thrusts & catwalks'], [/gobo|backdrop|wings|shield|legs|baffle/, 'Backdrops & panels'], [/litedeck|riser|deck|platform/, 'Decks & risers'], [/.*/, 'Other']],
    'Performers / Artists': [[/^p-|man-|woman-|generic/, 'Figures & markers'], [/conductor|dancer|crew|presenter/, 'Crew & presenters'], [/.*/, 'Musicians']],
    'PA Systems': [[/flown/, 'Flown arrays'], [/^(sub-|rl-ks28|rl-jsub|rl-substack|rl-lasub-|g-subwoofer|ks28)/, 'Subs'], [/^rl-box-/, 'Array boxes'], [/^rl-spk-/, 'Point source and fills'], [/^(di|di-st)$|g-di-box/, 'DI boxes'], [/.*/, 'Ground stacks']],
    // Extras: by what the piece is (0.1.9, when the list grew)
    Extras: [[/^x-(oak|blossom|willow|birch|pine|bare|fir|palm|palm-small|palm-tall|tree|olive|topiary|monstera|fern|snake-plant|pampas|grass|bamboo|hedge|ivy|flowers|cactus)$/, 'Trees & plants'], [/^x-(boulder|boulder-small|rocks|rock-podium|stones|stump|log|campfire|toadstools|hay-bale)$/, 'Rocks & ground'], [/^x-(flat|flat-angled|flat-brick|flat-window|flat-door|rake|rake-long|arch|column|column-broken|lamp-post|bench|picket-fence|railings|scaffold)$/, 'Set pieces'], [/^x-(chesterfield|wingback|std-lamp|tripod-lamp|candelabra|bookcase|throne|lanterns|candles|light-star)$/, 'Furniture & lamps'], [/^x-(gazebo|quick-change|fcase|wardrobe)/, 'Cases & backstage'], [/.*/, 'Props']],
  };
  // The order the lists show in the library (Mike, 23 Dec). Anything not named goes after these.
  const CAT_ORDER = ['Drums', 'Amplifiers', 'Classical', 'DJ Kit', 'Guitars', 'Keys / Pianos', 'Percussion', 'Mics & Stands', 'Mixing Desks', 'PA Systems', 'Stage Monitors', 'Staging & Risers', 'Stage Furniture', 'Lighting & Rigging', 'Video & Conference', 'Playback & Computers', 'Racks & Cases', 'Safety & Text', 'Power', 'Performers / Artists', 'Extras'];
  SP.categoryOrder = CAT_ORDER;
  SP.subOrder = {};
  Object.keys(SUBS).forEach((c) => { SP.subOrder[c] = [...new Set(SUBS[c].map(([, n]) => n))]; });
  // Staging & Risers: risers first, then thrusts and catwalks, stairs, then backdrops and panels (Mike, 23 Dec)
  SP.subOrder['Staging & Risers'] = ['Decks & risers', 'Thrusts & catwalks', 'Steps & stairs', 'Backdrops & panels', 'Other'];
  // lighting desks sit with the lights, a section per family (Mike, 27 Dec)
  SP.subOrder['Lighting & Rigging'] = ['Lights', 'grandMA3 desks', 'Titan desks', 'Hog desks', 'MagicQ desks', 'Effects & control', 'Truss & rigging', 'Other'];
  SP.subOrder.Extras = ['Trees & plants', 'Rocks & ground', 'Set pieces', 'Furniture & lamps', 'Props', 'Cases & backstage'];
  // network switches have their own section under Racks & Cases (Mike, 29 Dec)
  SP.subOrder['Racks & Cases'] = ['Racks', 'Cases & trunks', 'Outboard', 'Network switches'];
  // Mixing desks are grouped by range (set on each item), in the order Mike listed them (24 Dec)
  SP.subOrder['Mixing Desks'] = ['Generic desks', 'Rack mixers', 'Quantum series', 'SD and S series', 'dLive', 'SQ', 'Qu', 'Rivage PM', 'DM', 'CL and QL', 'TF', 'M7CL, LS9 and PM5D', 'Vi series', 'PRO series', 'HD96 and Heritage', 'S6L', 'Profile and SC48', 'X32 and M32', 'WING', 'LV1', 'Digital consoles'];
  const rules = [
    // stage boxes get their own category, first in the list
    // stage boxes and the patch bay are set up in Audio I/O (Mike, 23 Dec), so they are not listed here
    [/^(stagebox-|g-stage-box|patch-split)/, 'Stage Boxes'],
    // DI boxes live with the PA (Mike, 23 Dec)
    [/^(di|di-st)$|^g-di-box/, 'PA Systems'],
    // music stands, plain and with a lamp, are Classical
    [/^(music-stand|g-music-stand)/, 'Classical'],
    // bass: amps with the amps, basses with the guitars, double bass is classical
    [/^(rl-svt|rl-bass410|bass-combo|bass-head|bass-410|bass-810|bass-115|g-bass-cab|g-vintage-bass-amp)/, 'Instrument Amplifiers'],
    [/^(upright-bass|g-upright-double-bass)$/, 'Classical'],
    [/^(rl-pbass|rl-jbass|bass|bass-5|bass-acoustic)$/, 'Guitars'],
    [/^(mandolin|ukulele|banjo)$/, 'Guitars'],
    // desks out of PA
    [/^(rl-(sd\d+|q\d+\w*|s\d+|s5000|c1500)|foh|mon-desk|g-mixing-console)$/, 'Mixing Desks'],
    // cases and racks apart from the furniture
    [/^(rl-rack|rl-amprack|rl-trunk|case-s|case-l|trunk|rack-case|rf-rack|g-flight-case|g-equipment-rack)/, 'Flight Cases & Racks'],
    // orchestral percussion and keys are classical
    [/^(timpani|marimba|vibes|xylophone|glock|chimes|gong|rl-vibes|rl-marimba|g-timpani|g-concert-bass-drum|g-tubular-bells|g-glockenspiel|g-marimba|g-harpsichord|g-celesta)/, 'Classical'],
    [/^(cable|cable-ramp)$/, 'Safety & Text'],
    [/^g-sandbag$/, 'Safety & Text'],
    [/^g-cooling-fan$/, 'Lighting & Rigging'],
    [/^(laptop|g-laptop|tablet|playback)$/, 'Playback & Computers'],
    [/^g-(sampler|graphic-eq|compressor|noise-gates|cd-player)$/, 'Flight Cases & Racks'],
  ];
  // Brand names are taken out of gear names and categories (Mike, 23 Dec). Model numbers
  // stay. Only whole brand words are removed, and the spacing is tidied afterwards.
  const BRAND_RE = /\b(L[-'’]?\s?Acoustics|d&b(?:\s*audiotechnik)?|D&B|DiGiCo|Sennheiser|Shure|Powersoft|Yamaha|Allen\s*(?:&|and)\s*Heath|Behringer|Mackie|QSC|Crown|JBL|Meyer\s*Sound|Martin\s*Audio|Pioneer|Denon|Audio-Technica|Neumann|AKG|Rode|Roland|Korg|Ernie\s*Ball|Electro-Voice|Genelec|Lexicon|TC\s*Electronic|Universal\s*Audio|Focusrite|PreSonus|Avid|Soundcraft|Midas|Waves|Ableton|Line\s*6|Kemper|Hughes\s*&\s*Kettner|Fender|Gibson|Marshall|Ampeg|Vox|K&M|Nord|Hammond|Ibanez|Gretsch|Zildjian|Sabian|Paiste|Ludwig|Steinway|Kawai|Clavia|Elektron|Presonus|RCF|Nexo|dbx|Ashly|Hohner)\b\.?/gi;
  SP.neutralName = (s) => String(s == null ? '' : s)
    .replace(BRAND_RE, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([),])/g, '$1')
    .replace(/\(\s*/g, '(')
    .replace(/^[\s\-–,]+|[\s\-–,]+$/g, '')
    .replace(/\s+-\s+/g, ' ')
    .replace(/^(?!grandMA)[a-z](?![A-Z])/, (c) => c.toUpperCase()); // "dLive" and "grandMA3" keep their small letters
  const keep = [];
  // crowd barriers are placed from the Stage section (Mike, 23 Dec), so they are not listed here
  SP.library.forEach((it) => { if (/^barrier/.test(it.id)) it.noList = true; });
  SP.library.forEach((it) => {
    if (HIDE.has(it.id) || it.cat === 'Worship') return; // dropped
    if (it.cat === 'Cables & DI' && !/^g-di-box/.test(it.id)) return; // cable adaptor drawings dropped
    const r = rules.find(([re]) => re.test(it.id));
    it.cat = r ? r[1] : RENAME[it.cat] || it.cat;
    if (it.cat === 'Instrument Amplifiers') it.cat = 'Amplifiers';
    if (it.cat === 'Flight Cases & Racks') it.cat = 'Racks & Cases';
    const sr = SUBS[it.cat];
    if (it.range) it.sub = it.range;
    else if (sr) {
      const hit = sr.find(([re]) => re.test(it.id));
      it.sub = hit ? hit[1] : 'Other';
    }
    if (/^(stagebox-|g-stage-box|patch-split)/.test(it.id)) it.noList = true;
    if (OLD_COPIES.has(it.id)) it.noList = it.old = true;
    if (NAMES[it.id]) it.name = NAMES[it.id];
    keep.push(it);
  });
  // Tidy-up (22 Dec): the catalogue pass added a second copy of many basics
  // (Violin twice, Chair twice...). Show one of each name; the others still
  // open in saved plots. A real-product item (rl-) wins, then the original.
  // PoE++ is not PoE+, so a double plus counts
  const norm = (n) => n.toLowerCase().replace(/×/g, 'x').replace(/\+\+/g, ' plusplus ').replace(/[^a-z0-9]+/g, ' ').trim();
  const rank = (id) => (OLD_COPIES.has(id) ? 3 : /^rl-/.test(id) ? 0 : /^g-/.test(id) ? 2 : 1);
  const best = {};
  keep.forEach((it) => {
    const k = norm(it.name);
    if (!best[k] || rank(it.id) < rank(best[k].id)) best[k] = it;
  });
  const shown = keep.filter((it) => best[norm(it.name)] === it);
  shown.forEach((it) => { it.name = SP.neutralName(it.name); it.cat = SP.neutralName(it.cat); });
  // flown arrays from the biggest boxes down
  const HANGS = ['k1', 'k1sb', 'k2', 'k3', 'kara', 'kiva', 'l1', 'l2', 'a15f', 'a15w', 'a10f', 'a10w', 'j8'];
  const hang = (it) => {
    const k = it.name.startsWith('Line array') ? -1 : HANGS.indexOf((it.mo && it.mo.box) || '');
    return k < 0 ? HANGS.length : k;
  };
  const up = shown.map((it, i) => (it.sub === 'Flown arrays' ? i : -1)).filter((i) => i >= 0);
  up.map((i) => shown[i]).sort((a, b) => hang(a) - hang(b)).forEach((it, k) => (shown[up[k]] = it));
  // the metric decks come before the ones sold in feet (Mike, 2 Jan 2027)
  const at = shown.map((it, i) => (it.sub === 'Decks & risers' ? i : -1)).filter((i) => i >= 0);
  const metric = (it) => (/×[\d.]+ m\b/.test(it.name) ? 0 : 1);
  at.map((i) => shown[i]).sort((a, b) => metric(a) - metric(b)).forEach((it, k) => (shown[at[k]] = it));
  SP.library.length = 0;
  SP.library.push(...shown);
  SP.categories = [...new Set(shown.map((i) => i.cat))];
  SP.firstCategory = 'Drums';
})();
