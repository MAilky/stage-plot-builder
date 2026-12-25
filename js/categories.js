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
    'Power, DI & Stageboxes': 'Power',
    'Cases & Furniture': 'Stage Furniture',
  };
  // the DJ ones are second copies of the drawn units (25 Dec)
  const HIDE = new Set(['pulpit', 'altar', 'choir-3', 'font', 'rl-turntable', 'g-turntable-direct-drive', 'g-cd-media-player-cdj-style', 'g-dj-mixer-2-4-ch', 'g-dj-setup-3-styles']);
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
    'Stage Monitors': [[/wedge|db-m|drumfill/, 'Wedges'], [/sidefill/, 'Side fills'], [/iem|in-ear|personal-monitor/, 'In-ear monitors'], [/.*/, 'Other']],
    'Lighting & Rigging': [[/truss|tbar|batten/, 'Truss & rigging'], [/par|profile|fresnel|followspot|blinder|moving|strobe/, 'Lights'], [/hazer|fogger|fan|mirrorball|lx-desk/, 'Effects & control'], [/.*/, 'Other']],
    'Video & Conference': [[/screen|led-wall|projector|projection/, 'Screens & projection'], [/tv|confidence|playback/, 'Displays & playback'], [/camera/, 'Cameras'], [/laptop|tablet/, 'Laptops & tablets'], [/.*/, 'Other']],
    'Racks & Cases': [[/rack/, 'Racks'], [/case|trunk|flight/, 'Cases & trunks'], [/.*/, 'Outboard gear']],
    'Safety & Text': [[/cable/, 'Cables & ramps'], [/extinguisher|first-aid|exit|sandbag/, 'Safety'], [/.*/, 'Markers & text']],
    'Stage Furniture': [[/chair|stool|sofa/, 'Seating'], [/table|lectern|podium/, 'Tables & lecterns'], [/stand/, 'Stands'], [/.*/, 'Floor & decor']],
    'Staging & Risers': [[/stair|steps/, 'Steps & stairs'], [/thrust|catwalk|front-/, 'Thrusts & catwalks'], [/gobo|backdrop|wings|shield|legs|baffle/, 'Backdrops & panels'], [/litedeck|riser|deck|platform/, 'Decks & risers'], [/.*/, 'Other']],
    'Performers / Artists': [[/^p-|man-|woman-|generic/, 'Figures & markers'], [/conductor|dancer|crew|presenter/, 'Crew & presenters'], [/.*/, 'Musicians']],
    'PA Systems': [[/flown/, 'Flown arrays'], [/^(sub-|rl-ks28|rl-jsub|rl-substack|g-subwoofer|ks28)/, 'Subs'], [/^(di|di-st)$|g-di-box/, 'DI boxes'], [/.*/, 'Ground stacks']],
  };
  // The order the lists show in the library (Mike, 23 Dec). Anything not named goes after these.
  const CAT_ORDER = ['Drums', 'Amplifiers', 'Classical', 'DJ Kit', 'Guitars', 'Keys / Pianos', 'Percussion', 'Mics & Stands', 'Mixing Desks', 'PA Systems', 'Stage Monitors', 'Staging & Risers', 'Stage Furniture', 'Lighting & Rigging', 'Video & Conference', 'Racks & Cases', 'Safety & Text', 'Power', 'Performers / Artists', 'Extras'];
  SP.categoryOrder = CAT_ORDER;
  SP.subOrder = {};
  Object.keys(SUBS).forEach((c) => { SP.subOrder[c] = [...new Set(SUBS[c].map(([, n]) => n))]; });
  // Staging & Risers: risers first, then thrusts and catwalks, stairs, then backdrops and panels (Mike, 23 Dec)
  SP.subOrder['Staging & Risers'] = ['Decks & risers', 'Thrusts & catwalks', 'Steps & stairs', 'Backdrops & panels', 'Other'];
  // Mixing desks are grouped by range (set on each item), in the order Mike listed them (24 Dec)
  SP.subOrder['Mixing Desks'] = ['Generic desks', 'Quantum series', 'SD and S series', 'dLive', 'SQ', 'Qu', 'Rivage PM', 'DM', 'CL and QL', 'TF', 'M7CL, LS9 and PM5D', 'Vi series', 'PRO series', 'HD96 and Heritage', 'S6L', 'Profile and SC48', 'X32 and M32', 'WING', 'LV1', 'Digital consoles'];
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
    [/^g-laptop$/, 'Video & Conference'],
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
    .replace(/^[a-z](?![A-Z])/, (c) => c.toUpperCase()); // "dLive" keeps its small d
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
    keep.push(it);
  });
  // Tidy-up (22 Dec): the catalogue pass added a second copy of many basics
  // (Violin twice, Chair twice...). Show one of each name; the others still
  // open in saved plots. A real-product item (rl-) wins, then the original.
  const norm = (n) => n.toLowerCase().replace(/×/g, 'x').replace(/[^a-z0-9]+/g, ' ').trim();
  const rank = (id) => (/^rl-/.test(id) ? 0 : /^g-/.test(id) ? 2 : 1);
  const best = {};
  keep.forEach((it) => {
    const k = norm(it.name);
    if (!best[k] || rank(it.id) < rank(best[k].id)) best[k] = it;
  });
  const shown = keep.filter((it) => best[norm(it.name)] === it);
  shown.forEach((it) => { it.name = SP.neutralName(it.name); it.cat = SP.neutralName(it.cat); });
  SP.library.length = 0;
  SP.library.push(...shown);
  SP.categories = [...new Set(shown.map((i) => i.cat))];
  SP.firstCategory = 'Drums';
})();
