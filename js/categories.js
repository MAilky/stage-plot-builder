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
  const HIDE = new Set(['pulpit', 'altar', 'choir-3', 'font']);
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
  const BRAND_RE = /\b(L[-'’]?\s?Acoustics|d&b(?:\s*audiotechnik)?|D&B|DiGiCo|Sennheiser|Shure|Powersoft|Yamaha|Allen\s*(?:&|and)\s*Heath|Behringer|Mackie|QSC|Crown|JBL|Meyer\s*Sound|Martin\s*Audio|Pioneer|Denon|Audio-Technica|Neumann|AKG|Rode|Roland|Korg|Ernie\s*Ball|Electro-Voice|Genelec|Lexicon|TC\s*Electronic|Universal\s*Audio|Focusrite|PreSonus|Avid|Ableton|Line\s*6|Kemper|Hughes\s*&\s*Kettner|Fender|Gibson|Marshall|Ampeg|Vox|K&M|Nord|Hammond|Ibanez|Gretsch|Zildjian|Sabian|Paiste|Ludwig|Steinway|Kawai|Clavia|Elektron|Presonus|RCF|Nexo|dbx|Ashly|Hohner)\b\.?/gi;
  SP.neutralName = (s) => String(s == null ? '' : s)
    .replace(BRAND_RE, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([),])/g, '$1')
    .replace(/\(\s*/g, '(')
    .replace(/^[\s\-–,]+|[\s\-–,]+$/g, '')
    .replace(/\s+-\s+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
  const keep = [];
  // crowd barriers are placed from the Stage section (Mike, 23 Dec), so they are not listed here
  SP.library.forEach((it) => { if (/^barrier/.test(it.id)) it.noList = true; });
  SP.library.forEach((it) => {
    if (HIDE.has(it.id) || it.cat === 'Worship') return; // dropped
    if (it.cat === 'Cables & DI' && !/^g-di-box/.test(it.id)) return; // cable adaptor drawings dropped
    const r = rules.find(([re]) => re.test(it.id));
    it.cat = r ? r[1] : RENAME[it.cat] || it.cat;
    if (it.cat === 'Instrument Amplifiers') {
      it.cat = 'Amplifiers';
      it.sub = /kb-amp|keyboard/i.test(it.id) ? 'Keyboard amps' : /bass|svt/i.test(it.id) ? 'Bass amps' : 'Guitar amps';
    }
    if (it.cat === 'Flight Cases & Racks') it.cat = 'Racks & Cases';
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
