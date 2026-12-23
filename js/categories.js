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
    [/^(stagebox-|g-stage-box|patch-split)/, 'Stage Boxes'],
    [/^(di|di-st)$|^g-di-box/, 'DI Boxes'],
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
  const keep = [];
  // crowd barriers are placed from the Stage section (Mike, 23 Dec), so they are not listed here
  SP.library.forEach((it) => { if (/^barrier/.test(it.id)) it.noList = true; });
  SP.library.forEach((it) => {
    if (HIDE.has(it.id) || it.cat === 'Worship') return; // dropped
    if (it.cat === 'Cables & DI' && !/^g-di-box/.test(it.id)) return; // cable adaptor drawings dropped
    const r = rules.find(([re]) => re.test(it.id));
    it.cat = r ? r[1] : RENAME[it.cat] || it.cat;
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
  SP.library.length = 0;
  SP.library.push(...shown);
  SP.categories = [...new Set(shown.map((i) => i.cat))];
  SP.firstCategory = 'Stage Boxes';
})();
