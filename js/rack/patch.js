/*
 * Rack patch (Mike, 29 Dec): how each built rack is plugged up. A line either
 * stays in the rack, into the rack's own I/O, or goes out on a multipin (LK, or
 * the American Whirlwind MASS) to another rack.
 */
(function () {
  const SP = (window.SP = window.SP || {});

  // radio mic receivers: one line out for each channel
  const RX = { 'rx-ad4q': 4, 'rx-ad4d': 2, 'rx-ulxd4q': 4, 'rx-ulxd4d': 2, 'rx-ulxd4': 1, 'rx-slxd4': 1, 'rx-slxd4dp': 2, 'rx-slxd4qp': 4, 'rx-qlxd4': 1, 'rx-blx4r': 1, 'rx-em6000': 2, 'rx-em9046': 8, 'rx-emdx4': 4, 'rx-emdx2': 2, 'rx-ewdem': 1, 'rx-em2050': 2, 'rx-emg4': 1, 'rx-mrk980': 2, 'rx-mrk960': 2, 'rx-mrk16': 16 };
  // in-ear transmitters: lines in, two for each stereo mix
  const IEM = { 'iem-p10t': 4, 'iem-adtq': 8, 'iem-adtd': 4, 'iem-sr2050': 4, 'iem-srg4': 2, 'iem-p9t': 2, 'iem-p3t': 2, 'tx-mtk982': 4, 'tx-mtk952': 2 };
  // amplifier inputs
  const AMPS = { 'amp-d80': 4, 'amp-d40': 4, 'amp-d20': 4, 'amp-la12x': 4, 'amp-la8': 4, 'amp-la4x': 4, 'amp-la716': 16, 'amp-la716i': 2, 'amp-la116i': 2, 'amp-la2xi': 4, 'amp-plm20000q': 4, 'amp-x8': 8, 'amp-x4': 4 };
  // outboard and processors: lines in and out, one number for both or [in, out]
  const FX = {
    'shelford-channel': 1, p5025: 2, 'newton-channel': 1, p5211: 2, 'rmp-d8': 8, '1073spx': 1, '1073dpx': 2, '1073opx': 8, 'neve-8801': 1,
    vt737: 1, 'dbx-286s': 1, 'clarett-octo': 8, 'isa-two': 2, isa428: 4, isa828: 8, 'xl4-2': 2, xl42: 2, 'scar-octopre': 8, 'scar-octopre-dyn': 8, isa430: 1, red1: 4, red7: 1, red8: 2,
    p5045: 2, 'portico2-mbp': 2, mbt: 2, 'orbit-5057': [16, 2], 'satellite-5059': [16, 2], mbc: 2,
    'diode-comp': 1, optofet: 1, 'neve-33609': 2, 'neve-2254': 1, 'dbx-266xs': 2, 'ua-1176': 1, wa2a: 1, kt2a: 1, wa76: 1, cl1b: 1, lca2b: 2, smc2b: 2, pe1c: 1,
    buscomp: 2, fusion: 2, busplus: 2, api2500: 2, fatso: 2, d1968: 2, d1973: 2, d1978: 2, d1970: 2, el8x: 1, el8xxx: 1, 'mike-e': 1, tg1: 2, rs124: 1, numu: 2, elop: 2, ha609: 2,
    tubesessor: 2, c2: 2, td4: 4, iron: 2, mdx2600: 2, 'warm-buscomp': 2, gml8900: 2, 'ubk-fatso': 2, 'lil-freq': 1, 'dbx-160a': 1, 'dbx-166xs': 2, 'dbx-1066': 2, vt747: 2,
    ds201: 2, p5033: 1, 'dbx-160sl': 2, provla3: 2, scl2: 2, b369: 2, mdx4600: 4, zener: 1, xpressor: 2, alpha: 2, omnipressor: 1, comp2a: 1, comp54: 1, herchild: 1,
    successor: 2, lin76: 1, wa1b: 1, cl2a: 2, creme: 2, ad2044: 2, ngbus: 2, ngtube: 2, spl2230: 2, ta1vp: 1, red2: 2, red3: 2,
    m7: 2, h9000: 2, pcm96: 2, m350: 2, d1976: 2,
    lm44: 4, lm26: [2, 6], lmx48: [4, 8], lmx88: 8, pa2: [2, 6], 'la-p1': 4,
  };
  // converters and interfaces used as the rack's I/O: analogue lines in and out
  const IFACE = {
    'rn-mp8r': [8, 0], 'rn-a16r': [16, 16], 'rn-d16r': [16, 16], red4pre: [12, 8], red8pre: [16, 16], red8line: [8, 8], red16line: [16, 16], clarett8: [8, 10], scar18i20: [8, 10], isac8x: [8, 8],
    // playback gear: A and B inputs on the switchers, the DI boxes' jacks
    'pb-sw8': [16, 8], 'pb-sw8usb': [0, 8], 'pb-prod8': [8, 8], 'pb-jd6': [6, 6], 'pb-pa1u': [0, 12], 'pb-pa2u': [4, 24],
    'pb-utrack': [24, 24], 'pb-bbr': [24, 24], 'pb-bbp': [0, 24], 'pb-x8': [12, 8], 'pb-x8p': [16, 8], 'pb-x16': [16, 16],
    andiamo: [32, 32], 'andiamo-dante': [32, 32], 'prodigy-mc': [16, 16], 'prodigy-mp': [16, 16], 'prodigy-mx': [16, 16], ax32: [32, 32], ax64: [64, 64], 'ax-center': [8, 8], penta720: [16, 16], penta721s: [8, 8],
  };
  // XLR splits and input panels: how many sockets
  const SPLITS = { 'split-2u': 8, 'split-6u': 24, 'split-12u': 48, 'brk-an16i': 16 };

  // a desk I/O rack's channels: as its name says, else from the cards fitted
  function deskRack(u, ref) {
    const m = (re) => +((re.exec(u.name) || [])[1] || 0);
    const said = { ins: m(/(\d+) in\b/), outs: m(/(\d+) out\b/) };
    if (said.ins || said.outs || !u.config) return said;
    const { cards, opts } = u.config.parse(ref);
    return u.config.count(cards, opts);
  }
  const shortName = (u, base) => {
    if (SPLITS[base]) return base === 'brk-an16i' ? 'AN16i' : 'Split';
    return u.name.replace(/\s*\(.*$/, '').replace(/,.*$/, '')
      .replace(/\s+(digital mixer|analogue mixer|analogue I\/O|AES3 I\/O|I\/O rack|input rack|output rack|audio rack|stage box|stage I\/O|I\/O|MixRack|interface|preamp interface|mic preamp|\S*channel.*|converter.*|expander.*|modular.*|audio .*)$/i, '')
      .trim();
  };

  // what one unit has to plug up
  function kind(ref, u) {
    const base = String(ref).split('~')[0];
    if (RX[base]) return { type: 'rx', ins: 0, outs: RX[base] };
    if (IEM[base]) return { type: 'iem', ins: IEM[base], outs: 0 };
    if (AMPS[base]) return { type: 'amp', ins: AMPS[base], outs: 0 };
    if (FX[base] !== undefined) {
      const v = FX[base];
      return { type: 'fx', ins: Array.isArray(v) ? v[0] : v, outs: Array.isArray(v) ? v[1] : v };
    }
    if (IFACE[base]) return { type: 'io', ins: IFACE[base][0], outs: IFACE[base][1] };
    if (SPLITS[base]) return { type: 'split', ins: SPLITS[base], outs: 0 };
    if (/^mx-/.test(base) && u.io) return { type: 'io', ins: u.io.inputs, outs: u.io.outputs };
    if (/^io-/.test(base)) return { type: 'io', ...deskRack(u, ref) };
    const d = SP.customUnits && SP.customUnits.get(ref);
    if (d && d.kind === 'panel') {
      const n = (k) => d.modules.reduce((t, m) => t + (m.k === k ? m.n : 0), 0);
      const ins = n('xlr-f'), outs = n('xlr-m');
      if (ins || outs) return { type: 'io', ins, outs };
    }
    return null;
  }

  // the lines of a rack, unit by unit from the top. entries: the rack's units
  // ({ r, u, s } or plain ids). io: the sockets in the rack to plug into.
  function lines(entries) {
    const seen = {}, rows = [], io = [];
    const found = entries.map((e) => {
      const ref = e && (typeof e === 'string' ? e : e.r);
      const u = ref && SP.rackUnits.byId(ref);
      const k = u && kind(ref, u);
      return k ? { ref, u, k, base: String(ref).split('~')[0] } : null;
    }).filter(Boolean);
    found.forEach(({ ref, u, k, base }) => {
      const n = (seen[base] = (seen[base] || 0) + 1);
      // two of a kind are numbered: "AD4Q receiver 2 (4 channel)"
      const many = found.filter((f) => f.base === base).length > 1;
      const numbered = (s) => (many ? s.replace(/( \([^)]*\))?$/, ` ${n}$1`) : s);
      const key = `${base}#${n}`;
      const row = (dir, max, type, more) => rows.push({ key: `${key}:${dir}`, unit: key, ref, name: numbered(u.name), dir, type, max, ...more });
      if (k.type === 'io' || k.type === 'split') {
        const box = { key, name: numbered(shortName(u, base)), ins: k.ins, outs: k.outs };
        io.push(box);
        // the rack's own sockets can be fed, or sent on, by multipin
        if (k.ins) row('in', k.ins, k.type === 'split' ? 'split' : 'io', { box: key });
        if (k.outs) row('out', k.outs, 'io', { box: key });
        if (k.type === 'split') row('out', k.ins, 'split', { box: key });
        return;
      }
      const preamp = u.group === 'Preamps & channel strips';
      if (k.outs) row('out', k.outs, k.type);
      if (k.ins) row('in', k.ins, k.type, preamp ? { preamp: true } : {});
    });
    return { rows, io };
  }

  const WW = [[16, 'W5'], [28, 'W6'], [40, 'W3'], [56, 'W4']];
  // the multipins that carry n lines
  function connectors(n, cable) {
    if (cable !== 'ww') {
      const count = Math.max(1, Math.ceil(n / 12));
      return { count, size: 12, short: 'LK', text: `${count} × LK 12 way` };
    }
    const fit = WW.find(([size]) => n <= size);
    if (fit) return { count: 1, size: fit[0], short: 'Whirlwind', text: `Whirlwind MASS ${fit[1]}, ${fit[0]} way` };
    const count = Math.ceil(n / 56);
    return { count, size: 56, short: 'Whirlwind', text: `${count} × Whirlwind MASS W4, 56 way` };
  }
  // the name of line i (from 1) on the multipins to one rack: its connector and pin pair
  const tag = (cable) => (cable === 'ww' ? 'WW' : 'LK');
  // start: how many multipins of this kind are numbered before these
  const lineName = (i, cable, start = 0) => {
    const per = cable === 'ww' ? 56 : 12;
    return { name: `${tag(cable)}${start + Math.floor((i - 1) / per) + 1}`, socket: ((i - 1) % per) + 1 };
  };
  // the multipins carrying n lines, by name: "LK2" or "LK2–3"
  const names = (n, cable, start = 0) => {
    const count = connectors(n, cable).count;
    return `${tag(cable)}${start + 1}${count > 1 ? '–' + (start + count) : ''}`;
  };

  /*
   * Where every line goes. patch: { cable: 'lk' | 'ww', rows: { key: { to, n } } }
   * with to '' (not patched), 'io:<unit>' (the rack's own I/O) or 'r:<item id>'
   * (multipin to another rack). dests: the ids of the racks that are there.
   */
  function plan(entries, patch, dests) {
    const { rows, io } = lines(entries);
    const cable = patch && patch.cable === 'ww' ? 'ww' : 'lk';
    const used = {}; // io unit -> sockets taken
    const taken = (key) => used[key] || (used[key] = { ins: 0, outs: 0 });
    const links = new Map(); // other rack -> lines on the multipins to it
    const there = dests && new Set(dests);
    rows.forEach((r) => {
      const set = (patch && patch.rows && patch.rows[r.key]) || {};
      r.to = set.to || '';
      r.n = Math.max(0, Math.min(r.max, set.n == null ? r.max : Math.round(set.n) || 0));
      if (r.to.startsWith('r:') && there && !there.has(r.to.slice(2))) r.to = '';
      if (r.to.startsWith('io:') && (r.box || !io.some((b) => b.key === r.to.slice(3)))) r.to = '';
      if (!r.n) r.to = '';
    });
    // lines that stay in the rack take their sockets first
    rows.filter((r) => r.to.startsWith('io:')).forEach((r) => {
      const box = io.find((b) => b.key === r.to.slice(3));
      const side = r.dir === 'out' ? 'ins' : 'outs'; // a line out of a unit lands on an input
      const at = taken(box.key);
      r.at = { box, side, from: at[side] + 1, to: at[side] + r.n };
      at[side] += r.n;
    });
    rows.filter((r) => r.to.startsWith('r:')).forEach((r) => {
      const id = r.to.slice(2);
      const link = links.get(id) || { to: id, n: 0 };
      links.set(id, link);
      r.from = link.n + 1;
      link.n += r.n;
      // the rack's own sockets sent by multipin are the ones not already taken
      if (r.box) {
        const side = r.dir === 'in' ? 'ins' : 'outs';
        if (r.type !== 'split' || r.dir === 'in') {
          const at = taken(r.box);
          r.sockets = { side, from: at[side] + 1, to: at[side] + r.n };
          at[side] += r.n;
        }
      }
    });
    const over = [];
    io.forEach((b) => {
      const at = used[b.key];
      if (!at) return;
      if (at.ins > b.ins) over.push(`${b.name} has ${b.ins} inputs and ${at.ins} are patched to it`);
      if (at.outs > b.outs) over.push(`${b.name} has ${b.outs} outputs and ${at.outs} are patched from it`);
    });
    return { rows, io, links: [...links.values()], cable, over };
  }

  // a patch to start from: into the rack's own I/O while there is room, else out
  // on a multipin. dests: [{ id, io, patch }], the other racks on the plot.
  function auto(entries, dests) {
    const { rows, io } = lines(entries);
    const used = {};
    const farIo = dests.find((d) => d.io), bay = dests.find((d) => d.patch);
    const out = {};
    const room = (b, side, n) => b[side] - ((used[b.key] || {})[side] || 0) >= n;
    // an insert's two sides stay together: both in the rack, or both sent away
    const stays = new Map();
    const together = (r) => {
      if (!stays.has(r.unit)) stays.set(r.unit, rows.filter((x) => x.unit === r.unit && !x.preamp).every((x) => io.some((b) => room(b, x.dir === 'out' ? 'ins' : 'outs', x.max))));
      return stays.get(r.unit);
    };
    rows.forEach((r) => {
      // the rack's own sockets, and mics into a preamp, are left to you
      if (r.box || (r.preamp && r.dir === 'in')) { out[r.key] = { to: '', n: r.max }; return; }
      const side = r.dir === 'out' ? 'ins' : 'outs';
      const box = (r.type !== 'fx' || together(r)) && io.find((b) => room(b, side, r.max));
      if (box) {
        const at = used[box.key] || (used[box.key] = {});
        at[side] = (at[side] || 0) + r.max;
        out[r.key] = { to: 'io:' + box.key, n: r.max };
        return;
      }
      // radio mics go to the patch bay, everything else to a rack with I/O; with
      // neither on the plot the line is left for you, not sent to any old rack
      const far = r.type === 'rx' ? bay || farIo : farIo;
      out[r.key] = { to: far ? 'r:' + far.id : '', n: r.max };
    });
    return out;
  }

  SP.rackPatch = { RX, lines, plan, auto, connectors, lineName, names, kind };
})();
