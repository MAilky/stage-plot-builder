/*
 * The Output Patch of a playback rack (Mike, 2 Jan 2027): the rack's outputs,
 * named, each from a socket on one of its units. On the plot every output is an
 * input on the Channel List, cabled to a Stage Box like any other.
 */
(function () {
  const SP = (window.SP = window.SP || {});

  // names offered while typing, and the order Auto Fill gives them out in
  const NAMES = ['Click', 'Cue', 'Count In', 'Tracks L', 'Tracks R', 'Drums L', 'Drums R', 'Perc L', 'Perc R', 'Bass', 'Synth Bass', 'Keys L', 'Keys R', 'Pads L', 'Pads R', 'Guitars L', 'Guitars R', 'BVs L', 'BVs R', 'SFX L', 'SFX R', 'SMPTE', 'Talkback'];
  const AUTO = ['Click', 'Cue', 'Tracks L', 'Tracks R', 'Drums L', 'Drums R', 'Bass', 'BVs', 'Keys L', 'Keys R', 'SFX', 'SMPTE'];
  // the redundant outputs: they take the two playback machines and send one on
  const SWITCHERS = ['pb-sw8', 'pb-sw8usb'];
  const MAX = 64;

  let seq = 0;
  const newId = () => `o${Date.now().toString(36)}${(++seq).toString(36)}`;

  // a patch read from a rack or a file, made safe
  function clean(pb) {
    if (!pb || typeof pb !== 'object') return null;
    const seen = new Set();
    const outs = (Array.isArray(pb.outs) ? pb.outs : []).filter((o) => o && typeof o === 'object').slice(0, MAX).map((o) => {
      let id = typeof o.id === 'string' && /^[\w-]{1,24}$/.test(o.id) ? o.id : newId();
      while (seen.has(id)) id = newId();
      seen.add(id);
      return { id, name: String(o.name || '').slice(0, 40), from: typeof o.from === 'string' && /^[^#:]{1,90}#\d{1,2}:\d{1,3}$/.test(o.from) ? o.from : '' };
    });
    return { outs };
  }

  const shortName = (u) => u.short || u.name.replace(/\s*\(.*$/, '');

  // what in the rack has sockets to give out, unit by unit from the top. Two of
  // a kind are numbered. rank: which sockets to fill first.
  function sources(r) {
    const found = [];
    (r.wide === 2 ? [0, 1] : [0]).forEach((b) => [...((r.bays || [])[b] || [])].sort((a, c) => a.u - c.u || a.s - c.s).forEach((e) => {
      const u = SP.rackUnits.byId(e.r);
      const k = u && SP.rackPatch.kind(e.r, u);
      if (!k || k.type !== 'io' || !k.outs) return;
      const base = String(e.r).split('~')[0];
      const own = SP.customUnits && SP.customUnits.get(e.r);
      const rank = SWITCHERS.includes(base) ? 0 : u.group === 'DI boxes & switchers' ? 1 : own ? 2 : 3;
      found.push({ u, base, outs: k.outs, rank });
    }));
    const total = {}, seen = {};
    found.forEach((s) => (total[s.base] = (total[s.base] || 0) + 1));
    return found.map((s) => {
      const n = (seen[s.base] = (seen[s.base] || 0) + 1);
      return { ...s, key: `${s.base}#${n}`, name: shortName(s.u) + (total[s.base] > 1 ? ` ${n}` : '') };
    });
  }

  // 'pb-sw8#1:3' as the unit and socket it is, or null if the rack hasn't got it
  function socket(src, from) {
    const m = /^(.+#\d+):(\d+)$/.exec(from || '');
    const s = m && src.find((x) => x.key === m[1]);
    const ch = m ? +m[2] : 0;
    return s && ch >= 1 && ch <= s.outs ? { s, ch } : null;
  }

  // sockets nothing is patched from yet, best first: switchers, DI boxes, your
  // own panels, then the interfaces
  function free(src, outs) {
    const used = new Set(outs.map((o) => o.from));
    return [...src].sort((a, b) => a.rank - b.rank).flatMap((s) => Array.from({ length: s.outs }, (_, i) => ({ key: `${s.key}:${i + 1}`, rank: s.rank }))).filter((k) => !used.has(k.key));
  }

  // each output as it reads: its number, name and socket. di: a balanced feed
  // from a switcher or DI box; anything else comes out at line level.
  function rows(r) {
    const src = sources(r);
    return ((r.pb && r.pb.outs) || []).map((o, i) => {
      const at = socket(src, o.from);
      return { id: o.id, n: i + 1, name: o.name.trim(), from: at ? `${at.s.name} out ${at.ch}` : '', di: !!at && at.s.rank <= 1, missing: !!o.from && !at };
    });
  }

  // what is wrong with the patch, in words
  function problems(r) {
    const list = rows(r), outs = (r.pb && r.pb.outs) || [];
    const out = [];
    const by = new Map();
    list.forEach((o, i) => { if (o.from) by.set(outs[i].from, [...(by.get(outs[i].from) || []), o]); });
    by.forEach((same) => { if (same.length > 1) out.push(`${same[0].from} is used ${same.length === 2 ? 'twice' : `${same.length} times`}.`); });
    const gone = list.filter((o) => o.missing).map((o) => o.n);
    if (gone.length) out.push(`Output ${gone.join(', ')}: that socket is not in the rack any more.`);
    return out;
  }

  // names the outputs in the usual order from the switcher, or the best there
  // is. With outputs already listed, it only gives sockets to ones without.
  function autoFill(r) {
    const src = sources(r);
    if (!src.length) return false;
    const outs = r.pb.outs;
    if (!outs.length) {
      const all = free(src, []);
      const best = all.filter((k) => k.rank === all[0].rank);
      r.pb.outs = AUTO.slice(0, best.length).map((name, i) => ({ id: newId(), name, from: best[i].key }));
      return true;
    }
    let changed = false;
    outs.forEach((o) => {
      if (socket(src, o.from)) return;
      const next = free(src, outs)[0];
      if (next) { o.from = next.key; changed = true; }
    });
    return changed;
  }

  // a new line, on the next free socket
  function addOut(r) {
    if (r.pb.outs.length >= MAX) return null;
    const next = free(sources(r), r.pb.outs)[0];
    const o = { id: newId(), name: '', from: next ? next.key : '' };
    r.pb.outs.push(o);
    return o;
  }

  // a rig to start from: two playback interfaces, the switcher that goes over to
  // the second if the first stops, and DI boxes for anything else
  const RIG = ['pb-pa1u', 'pb-pa1u', 'pb-sw8', 'pb-prod8'];

  SP.pbPatch = { NAMES, RIG, clean, sources, socket, rows, problems, autoFill, addOut };
})();
