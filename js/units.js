/* Metric or imperial, everywhere (Mike, 31 Dec). Lengths are stored in inches
 * (millimetres for racks) and only the showing and typing of them changes. The
 * lock in the top bar holds the whole app to one system; without it each part
 * of the app keeps its own switch. */
window.SP = window.SP || {};
(function () {
  const IN_PER_M = 39.3701;
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  const valid = (v) => (v === 'm' || v === 'ft' ? v : null);
  let lock = valid(get('spb.unitLock'));
  let rackPick = valid(get('spb.rackUnits'));

  // the way fmtLen writes a length: 41 cm, 2.44 m, 8 ft, 6' 7"
  const len = (inches, system) => {
    if (system === 'm') {
      const cm = Math.round((inches / IN_PER_M) * 100);
      return Math.abs(cm) < 100 ? cm + ' cm' : (cm / 100).toFixed(2) + ' m';
    }
    const total = Math.round(inches), ft = Math.floor(total / 12), rest = total % 12;
    return !ft ? `${rest}"` : rest ? `${ft}' ${rest}"` : `${ft} ft`;
  };

  // the sizes written into a name ("Riser 8×4 ft") in the asked system
  const N = '(\\d+(?:\\.\\d+)?)';
  const PAIR_FT = new RegExp(`${N}\\s*[×x]\\s*${N}\\s*ft\\b`, 'g');
  const PAIR_M = new RegExp(`${N}\\s*[×x]\\s*${N}\\s*m\\b`, 'g');
  const DECK = /\bLiteDeck (\d+)×(\d+)(?![\d.]|\s*(?:ft|m)\b)/g;
  const metres = (feet) => ((feet * 12) / IN_PER_M).toFixed(2);
  // riser decks are sold in feet or in metres: their names stay as sold (Mike, 2 Jan 2027)
  const AS_SOLD = /^(LiteDeck riser|Riser|Rolling riser|Drum riser|Band riser|Stage deck)\b/;
  function text(s, system) {
    s = String(s == null ? '' : s);
    if (!/\d/.test(s) || AS_SOLD.test(s)) return s;
    if (system === 'm') {
      return s
        .replace(PAIR_FT, (m, a, b) => `${metres(a)} × ${metres(b)} m`)
        .replace(DECK, (m, a, b) => `LiteDeck ${metres(a)} × ${metres(b)} m`)
        .replace(new RegExp(`${N}\\s*ft\\b`, 'g'), (m, a) => len(a * 12, 'm'))
        .replace(new RegExp(`${N}" high\\b`, 'g'), (m, a) => `${len(+a, 'm')} high`);
    }
    return s
      .replace(PAIR_M, (m, a, b) => `${len(a * IN_PER_M, 'ft')} × ${len(b * IN_PER_M, 'ft')}`)
      .replace(new RegExp(`${N}\\s*cm\\b`, 'g'), (m, a) => len((a / 100) * IN_PER_M, 'ft'))
      .replace(new RegExp(`${N}\\s*m\\b`, 'g'), (m, a) => len(a * IN_PER_M, 'ft'));
  }

  const U = (SP.units = {
    get lock() { return lock; },
    setLock(v) {
      lock = valid(v);
      put('spb.unitLock', lock);
    },
    // what is being drawn or typed in right now (app.js points this at the plot)
    current: () => lock || 'm',
    len,
    text: (s, system) => text(s, system || U.current()),
    // racks are specified in millimetres, so they start in metric
    rack: () => lock || rackPick || 'm',
    setRack(v) {
      rackPick = valid(v);
      put('spb.rackUnits', rackPick);
    },
    // a rack measurement, kept in mm: "420 mm" or "16.5 in"
    mmNum: (v, system) => ((system || U.rack()) === 'ft' ? Math.round((v / 25.4) * 10) / 10 : Math.round(v)),
    mmUnit: (system) => ((system || U.rack()) === 'ft' ? 'in' : 'mm'),
    mm: (v, system) => `${U.mmNum(v, system)} ${U.mmUnit(system)}`,
    // a number typed into a rack box, back to mm
    toMm: (v, system) => ((system || U.rack()) === 'ft' ? Math.round(v * 25.4) : Math.round(v)),
  });
})();
