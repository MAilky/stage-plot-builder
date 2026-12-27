/* Drum kits you set up (Mike, 17 Dec 2026).
   The library offers five kits (Rock, Double bass rock, Jazz, Fusion, Electronic).
   Adding one asks how many kicks, rack toms, floor toms and cymbals it has; the item
   card can change that later, and left-handed or double pedal. Kits are real size: the footprint comes
   from the set-up, it can't be stretched. The older kit items stay readable for
   saved plots, but are no longer listed. Loads after gear-real.js, before categories.js. */
(function () {
  const SP = (window.SP = window.SP || {});
  const STYLES = {
    rock: { name: 'Rock kit', rack: 1, floors: 2, crashes: 2, ride: true, china: false, splash: false, jazz: false, finish: 'black' },
    rock2: { name: 'Double bass rock kit', style: 'rock', kicks: 2, rack: 3, floors: 2, crashes: 3, ride: true, china: true, splash: false, jazz: false, finish: 'black' },
    jazz: { name: 'Jazz kit', rack: 1, floors: 1, crashes: 1, ride: true, china: false, splash: false, jazz: true, finish: 'white', head: '#f3efe4' },
    fusion: { name: 'Fusion kit', rack: 3, floors: 1, crashes: 2, ride: true, china: false, splash: true, jazz: false, finish: 'natural' },
  };

  // The channels a kit set-up needs (Mike, 27 Dec: kick in, kick out, then snare
  // top and bottom). A jazz kit keeps one kick and one snare mic.
  const kickMics = (n) => [[n + ' In', 'Condenser', ''], [n + ' Out', 'Dynamic', 'Short boom']];
  const SNARES = [['Snare Top', 'Dynamic', 'Short boom'], ['Snare Bottom', 'Dynamic', 'Clip']];
  function kitInputs(o) {
    if (o.style === 'electronic') return [['E-kit L', 'DI', ''], ['E-kit R', 'DI', '']];
    const kicks = o.kicks === 2 ? ['Kick R', 'Kick L'] : ['Kick'];
    const rows = o.jazz ? kicks.map((n) => [n, 'Dynamic', 'Short boom']) : [].concat(...kicks.map(kickMics));
    rows.push(...(o.jazz ? [['Snare', 'Dynamic', 'Short boom']] : SNARES.map((r) => r.slice())));
    rows.push(['Hi-hat', 'Condenser', 'Short boom']);
    for (let i = 1; i <= (o.rack || 0); i++) rows.push([o.rack === 1 ? 'Rack Tom' : 'Tom ' + i, 'Dynamic', 'Clip']);
    for (let i = 1; i <= (o.floors || 0); i++) rows.push([o.floors === 1 ? 'Floor Tom' : 'Floor Tom ' + i, 'Dynamic', 'Clip']);
    if (o.ride) rows.push(['Ride', 'Condenser', 'Short boom']);
    rows.push(['OH L', 'Condenser', 'Tall boom'], ['OH R', 'Condenser', 'Tall boom']);
    return rows;
  }

  const items = Object.entries(STYLES).map(([style, k]) => {
    const mo = { style: k.style || style, kicks: k.kicks || 1, rack: k.rack, floors: k.floors, crashes: k.crashes, ride: k.ride, china: k.china, splash: k.splash, jazz: k.jazz, finish: k.finish, fixed: true, ...(k.head ? { reso: k.head } : {}) };
    return { id: 'dk-' + style, name: k.name, cat: 'Drums', art: 'drumkit', model: 'drumkit', mo, o: { toms: k.rack + k.floors }, w: 84, d: 72, h: 58, real: true, kitSetup: true, inputs: kitInputs(mo) };
  });
  items.push({ id: 'dk-electronic', name: 'Electronic kit', cat: 'Drums', art: 'ekit', model: 'ekit', mo: { style: 'electronic' }, w: 60, d: 48, h: 48, real: true, kitSetup: true, inputs: kitInputs({ style: 'electronic' }) });

  // real-size footprints from the model, once the models are loaded
  const size = SP.models && SP.models.kitSize;
  items.forEach((it) => {
    if (size && it.model === 'drumkit') {
      const k = size(it.mo);
      it.w = Math.round(k.w);
      it.d = Math.round(k.d);
    }
  });

  // list the four kits first in Drums; the old ready-made kits drop out of the list
  const OLD = /^(kit-4|kit-5|kit-6|kit-lefty|kit-jazz|kit-e|rl-kit-.*|g-drum-kit-.*|g-electronic-drum-kit|Drum kit - .*)$/;
  // they are still used by templates and plot import, so their mics are named the same way
  Object.values(SP.libraryById).forEach((it) => {
    const rows = it.inputs;
    if (!OLD.test(it.id) || it.id === 'kit-jazz' || (it.mo && it.mo.jazz) || !rows || rows.length < 2 || rows[0][0] !== 'Kick' || rows[1][0] !== 'Snare') return;
    it.inputs = [...kickMics('Kick'), ...SNARES.map((r) => r.slice()), ...rows.slice(2)];
  });
  const keep = SP.library.filter((it) => !OLD.test(it.id));
  SP.library.length = 0;
  SP.library.push(...items, ...keep);
  items.forEach((it) => (SP.libraryById[it.id] = it));

  SP.drumKits = { STYLES, kitInputs, size: (o) => (size ? size(o) : null) };
})();
