/*
 * Orchestras and ensembles: presets, seating, risers, mics and patching.
 * Pure data and geometry (no DOM, no three.js), so it also runs in node.
 *
 * Positions are in inches from the conductor: u toward stage left, v upstage.
 * rot is the app's plan rotation (0 faces the audience, clockwise).
 * Seating follows common practice: strings fanned round the podium in desks of
 * two, woodwinds in two straight rows behind them with the horns at the stage
 * right end, brass behind them (concert) or turned in at stage left (studio),
 * percussion and timpani across the back, choir behind that.
 */
(function (root) {
  'use strict';
  const SP = root.SP || (root.SP = {});
  const DEG = 180 / Math.PI;
  const rad = (d) => d / DEG;
  const norm = (a) => (((Math.round(a * 10) / 10) % 360) + 360) % 360;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sum = (a) => a.reduce((t, x) => t + x, 0);
  const range = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

  // the rotation of someone at (u, v) who faces (tu, tv)
  const faceTo = (u, v, tu = 0, tv = 0) => norm(Math.atan2(u - tu, v - tv) * DEG);
  const fwd = (rot) => [-Math.sin(rad(rot)), -Math.cos(rad(rot))];
  const rgt = (rot) => [-Math.cos(rad(rot)), Math.sin(rad(rot))];
  // f inches in front of and r inches to the right of someone at (u, v) turned rot
  const off = (u, v, rot, f, r = 0) => {
    const a = fwd(rot), b = rgt(rot);
    return [u + a[0] * f + b[0] * r, v + a[1] * f + b[1] * r];
  };
  const polar = (r, phi) => [r * Math.sin(rad(phi)), r * Math.cos(rad(phi))];

  /* ------------------------------------------------------------ sections */

  // code: [section, one player, colour, pose]
  const SEC = {
    vn1: ['1st Violins', '1st Violin', '#c0392b', 'violin'],
    vn2: ['2nd Violins', '2nd Violin', '#2e62b8', 'violin'],
    vn3: ['3rd Violins', '3rd Violin', '#7d48a8', 'violin'],
    va: ['Violas', 'Viola', '#2f8a4c', 'viola'],
    vc: ['Cellos', 'Cello', '#b23a7e', 'cello'],
    db: ['Basses', 'Bass', '#55555e', 'upright'],
    fl: ['Flutes', 'Flute', '#1f8a8f', 'flute'],
    ob: ['Oboes', 'Oboe', '#1f8a8f', 'oboe'],
    cl: ['Clarinets', 'Clarinet', '#1f8a8f', 'clarinet'],
    bn: ['Bassoons', 'Bassoon', '#1f8a8f', 'bassoon'],
    sax: ['Saxophones', 'Sax', '#a8743a', 'sax'],
    hn: ['Horns', 'Horn', '#d9791c', 'horn'],
    tpt: ['Trumpets', 'Trumpet', '#c99b1c', 'trumpet'],
    cnt: ['Cornets', 'Cornet', '#c99b1c', 'trumpet'],
    flug: ['Flugelhorn', 'Flugel', '#c99b1c', 'trumpet'],
    thn: ['Tenor horns', 'Tenor horn', '#c99b1c', 'thorn'],
    bar: ['Baritones', 'Baritone', '#c99b1c', 'baritone'],
    euph: ['Euphoniums', 'Euphonium', '#c99b1c', 'euph'],
    tbn: ['Trombones', 'Trombone', '#c99b1c', 'trombone'],
    tba: ['Tubas', 'Tuba', '#c99b1c', 'tuba'],
    timp: ['Timpani', 'Timpani', '#8a5a36', 'mallets'],
    perc: ['Percussion', 'Perc', '#8a5a36', 'mallets'],
    kit: ['Drum kit', 'Drums', '#8a5a36', 'drums'],
    hp: ['Harp', 'Harp', '#5d6470', 'harp'],
    pf: ['Piano', 'Piano', '#5d6470', 'pianist'],
    cel: ['Celesta', 'Celesta', '#5d6470', 'pianist'],
    syn: ['Synth', 'Synth', '#5d6470', 'keys'],
    gtr: ['Guitar', 'Guitar', '#5d6470', 'electric'],
    bgtr: ['Bass guitar', 'Bass gtr', '#5d6470', 'bass'],
    ch: ['Choir', 'Choir', '#6b4a8a', 'choir'],
    solo: ['Soloists', 'Soloist', '#b04a4a', 'vocal'],
    cond: ['Conductor', 'Conductor', '#333333', 'conductor'],
  };
  // channel list order, the way engineers build one
  const ORDER = ['vn1', 'vn2', 'vn3', 'va', 'vc', 'db', 'cond', 'fl', 'ob', 'cl', 'bn', 'sax', 'hn', 'syn', 'pf', 'cel', 'hp', 'tpt', 'cnt', 'flug', 'thn', 'bar', 'euph', 'tbn', 'tba', 'perc', 'timp', 'kit', 'gtr', 'bgtr', 'ch', 'solo', 'main'];
  const STANDING = { upright: 1, mallets: 1, choir: 1, vocal: 1, conductor: 1 };
  // width and depth a player takes up with their seat and instrument
  const METRE = 39.3701; // inches
  const SIZE = { violin: [30, 32], viola: [32, 32], cello: [34, 38], upright: [38, 36], flute: [34, 28], oboe: [26, 30], clarinet: [26, 30], bassoon: [28, 30], sax: [28, 28], horn: [28, 30], trumpet: [26, 36], trombone: [30, 46], tuba: [32, 34], euph: [30, 32], baritone: [30, 32], thorn: [28, 30], mallets: [30, 24], drums: [86, 70], harp: [40, 44], pianist: [28, 32], keys: [54, 36], electric: [42, 32], bass: [50, 34], choir: [22, 18], vocal: [28, 26], conductor: [34, 34] };

  /* ------------------------------------------------------------- presets */

  const P = (id, group, name, kind, n, opt = {}) => ({ id, group, name, kind, n, opt });
  const PRESETS = [
    P('large', 'Orchestras', 'Large symphony orchestra', 'orch', { vn1: 16, vn2: 14, va: 12, vc: 10, db: 8, fl: 3, ob: 3, cl: 3, bn: 3, hn: 6, tpt: 4, tbn: 3, tba: 1, timp: 4, perc: 4, hp: 2, cel: 1 }),
    P('symphony', 'Orchestras', 'Symphony orchestra', 'orch', { vn1: 14, vn2: 12, va: 10, vc: 8, db: 6, fl: 2, ob: 2, cl: 2, bn: 2, hn: 4, tpt: 3, tbn: 3, tba: 1, timp: 4, perc: 2, hp: 1 }),
    P('classical', 'Orchestras', 'Classical orchestra', 'orch', { vn1: 8, vn2: 6, va: 4, vc: 4, db: 2, fl: 2, ob: 2, cl: 2, bn: 2, hn: 2, tpt: 2, timp: 2 }),
    P('chamber', 'Orchestras', 'Chamber orchestra', 'orch', { vn1: 6, vn2: 5, va: 4, vc: 3, db: 1, fl: 1, ob: 2, bn: 2, hn: 2 }),
    P('strings', 'Orchestras', 'String orchestra', 'orch', { vn1: 8, vn2: 7, va: 5, vc: 4, db: 2 }),
    P('film', 'Orchestras', 'Film concert orchestra', 'orch', { vn1: 10, vn2: 8, va: 6, vc: 6, db: 4, fl: 3, ob: 3, cl: 3, bn: 3, hn: 4, tpt: 3, tbn: 3, tba: 1, timp: 4, perc: 4, kit: 1, pf: 1, cel: 1, syn: 1 }, { brass: 'side' }),
    P('show', 'Orchestras', 'Show orchestra', 'orch', { vn1: 10, vn2: 8, va: 6, vc: 4, db: 2, fl: 2, ob: 2, cl: 2, bn: 2, hn: 4, tpt: 3, tbn: 3, tba: 1, timp: 2, perc: 2, kit: 1, hp: 1, pf: 1, cel: 1, syn: 1, gtr: 1 }, { brass: 'side' }),
    P('pops', 'Orchestras', 'Pops orchestra with band', 'orch', { vn1: 8, vn2: 6, va: 4, vc: 4, db: 1, fl: 1, ob: 1, cl: 2, bn: 1, hn: 2, tpt: 3, tbn: 3, perc: 1, kit: 1, syn: 1, gtr: 1, bgtr: 1 }, { brass: 'side' }),
    P('pit', 'Orchestras', 'Theatre pit orchestra', 'orch', { vn1: 2, vn2: 1, va: 1, vc: 1, fl: 1, cl: 1, sax: 1, hn: 1, tpt: 2, tbn: 1, perc: 1, kit: 1, syn: 2, gtr: 1, bgtr: 1 }, { brass: 'side', risers: false }),
    P('concert', 'Bands and choirs', 'Concert band', 'band', { fl: 4, ob: 2, cl: 9, bn: 2, sax: 4, hn: 4, tpt: 6, tbn: 3, euph: 2, tba: 2, db: 1, timp: 4, perc: 3 }),
    P('brass', 'Bands and choirs', 'British brass band', 'brassband', { cnt: 10, flug: 1, thn: 3, bar: 2, euph: 2, tbn: 3, tba: 4, timp: 2, perc: 2 }, { split: 'none' }),
    P('bigband', 'Bands and choirs', 'Big band', 'bigband', { sax: 5, tbn: 4, tpt: 4, pf: 1, gtr: 1, db: 1, kit: 1 }, { conductor: false }),
    P('choir', 'Bands and choirs', 'Choir with piano', 'choir', { ch: 32, pf: 1 }),
    P('quartet', 'Ensembles', 'String quartet', 'ens', { vn1: 1, vn2: 1, va: 1, vc: 1 }),
    P('trio', 'Ensembles', 'String trio', 'ens', { vn1: 1, va: 1, vc: 1 }),
    P('quintet', 'Ensembles', 'String quintet', 'ens', { vn1: 1, vn2: 1, va: 2, vc: 1 }),
    P('ptrio', 'Ensembles', 'Piano trio', 'ens', { vn1: 1, vc: 1, pf: 1 }),
    P('pquintet', 'Ensembles', 'Piano quintet', 'ens', { vn1: 1, vn2: 1, va: 1, vc: 1, pf: 1 }),
    P('wind5', 'Ensembles', 'Wind quintet', 'ens', { fl: 1, ob: 1, cl: 1, bn: 1, hn: 1 }),
    P('brass5', 'Ensembles', 'Brass quintet', 'ens', { tpt: 2, hn: 1, tbn: 1, tba: 1 }),
  ];

  const DEFAULTS = {
    conductor: true, order: 'standard', brass: 'behind',
    players: true, chairs: true, stands: true, lamps: false, labels: true, colours: true,
    risers: true, ht: { ww: 12, br1: 12, br2: 24, perc: 24, choir: 8 },
    withMics: true, mics: 'close', boxSize: 12, split: 'none', splitTo: ['Front of house', 'Monitors'], hotspot: true,
  };

  // the config a preset gives, ready to edit
  function fromPreset(id) {
    const p = PRESETS.find((x) => x.id === id) || PRESETS[0];
    const opt = JSON.parse(JSON.stringify({ ...DEFAULTS, ...p.opt }));
    if (p.kind === 'ens') Object.assign(opt, { conductor: false, risers: false, hotspot: false, brass: 'behind' });
    if (p.kind === 'bigband' || p.kind === 'choir') opt.hotspot = false;
    return { preset: p.id, kind: p.kind, name: p.name, n: { ...p.n }, opt };
  }

  /* ------------------------------------------------- instrumentation line */

  // "3.3.3.3 / 4.3.3.1 / T / 5p (Kit) / Hp / Pf / Cel / Synth / Str 10.8.6.6.4"
  function parseLine(text) {
    const n = {};
    let winds = 0;
    String(text || '')
      .split(/[\/|;\n]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((t) => {
        let m;
        if ((m = t.match(/^str(?:ings)?\.?\s*:?\s*(\d+(?:\s*\.\s*\d+){2,4})/i))) {
          const v = m[1].split('.').map((x) => +x.trim());
          const keys = v.length === 5 ? ['vn1', 'vn2', 'va', 'vc', 'db'] : v.length === 4 ? ['vn1', 'vn2', 'va', 'vc'] : ['vn1', 'va', 'vc'];
          keys.forEach((k, i) => (n[k] = v[i]));
        } else if ((m = t.match(/^(\d+)\s*\.\s*(\d+)\s*\.\s*(\d+)\s*\.\s*(\d+)$/))) {
          const keys = winds++ === 0 ? ['fl', 'ob', 'cl', 'bn'] : ['hn', 'tpt', 'tbn', 'tba'];
          keys.forEach((k, i) => (n[k] = +m[i + 1]));
        } else if ((m = t.match(/^(\d*)\s*(?:t|timp|timpani)$/i))) n.timp = +m[1] || 4;
        else if ((m = t.match(/^(\d*)\s*(?:p|perc|percussion)\b\s*(\(\s*kit\s*\))?/i))) {
          const total = +m[1] || 1;
          n.perc = m[2] ? Math.max(0, total - 1) : total;
          if (m[2]) n.kit = 1;
        } else if ((m = t.match(/^(?:3rd\s*(?:violins?|vlns?|vns?)|vn3)\s*:?\s*(\d+)$/i)) || (m = t.match(/^(\d+)\s*(?:3rd\s*(?:violins?|vlns?|vns?)|3rds)$/i))) n.vn3 = +m[1];
        else if ((m = t.match(/^(\d*)\s*(harp|hp)s?$/i))) n.hp = +m[1] || 1;
        else if ((m = t.match(/^(\d*)\s*(pf|pno|piano)s?$/i))) n.pf = 1;
        else if (/^(cel|celesta|celeste)$/i.test(t)) n.cel = 1;
        else if ((m = t.match(/^(\d*)\s*(synth|syth|syn|keys|kbd|keyboard)s?$/i))) n.syn = +m[1] || 1;
        else if (/^(gtr|guitar)s?$/i.test(t)) n.gtr = 1;
        else if (/^(bgtr|bass\s*gtr|bass\s*guitar|e\.?\s*bass)$/i.test(t)) n.bgtr = 1;
        else if (/^(kit|drums|drum\s*kit)$/i.test(t)) n.kit = 1;
        else if ((m = t.match(/^(\d*)\s*(sax(?:es|ophones?)?)$/i))) n.sax = +m[1] || 1;
        else if (/^(choir|chorus|satb)/i.test(t)) n.ch = +(t.match(/\d+/) || [32])[0];
      });
    return n;
  }

  function formatLine(n) {
    const g = (keys) => keys.map((k) => n[k] || 0).join('.');
    const out = [];
    if (['fl', 'ob', 'cl', 'bn'].some((k) => n[k]) || ['hn', 'tpt', 'tbn', 'tba'].some((k) => n[k])) out.push(g(['fl', 'ob', 'cl', 'bn']), g(['hn', 'tpt', 'tbn', 'tba']));
    if (n.sax) out.push(n.sax + ' sax');
    if (n.timp) out.push('T');
    if (n.perc || n.kit) out.push(n.kit ? `${(n.perc || 0) + 1}p (Kit)` : `${n.perc}p`);
    if (n.hp) out.push(n.hp > 1 ? n.hp + ' Hp' : 'Hp');
    if (n.pf) out.push('Pf');
    if (n.cel) out.push('Cel');
    if (n.syn) out.push(n.syn > 1 ? n.syn + ' Synth' : 'Synth');
    if (n.gtr) out.push('Gtr');
    if (n.bgtr) out.push('Bass gtr');
    if (['vn1', 'vn2', 'va', 'vc', 'db'].some((k) => n[k])) out.push('Str ' + g(['vn1', 'vn2', 'va', 'vc', 'db']));
    if (n.vn3) out.push('3rd violins ' + n.vn3);
    if (n.ch) out.push('Choir ' + n.ch);
    return out.join(' / ');
  }

  // how many people the numbers are (the conductor is extra)
  const headcount = (n) => sum(['vn1', 'vn2', 'vn3', 'va', 'vc', 'db', 'fl', 'ob', 'cl', 'bn', 'sax', 'hn', 'tpt', 'cnt', 'flug', 'thn', 'bar', 'euph', 'tbn', 'tba', 'perc', 'hp', 'pf', 'cel', 'syn', 'gtr', 'bgtr', 'kit', 'ch', 'solo'].map((k) => n[k] || 0)) + (n.timp ? 1 : 0);

  /* ---------------------------------------------------------------- plan */

  function aabb(u, v, w, d, rot) {
    const c = Math.abs(Math.cos(rad(rot))), s = Math.abs(Math.sin(rad(rot)));
    const hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
    return { x1: u - hw, y1: v - hd, x2: u + hw, y2: v + hd };
  }

  function makePlan(o) {
    const list = [], taken = [], count = {};
    const hits = (b, gap = 2) => taken.some((q) => b.x1 < q.x2 - gap && q.x1 < b.x2 - gap && b.y1 < q.y2 - gap && q.y1 < b.y2 - gap);
    const plan = {
      list,
      // is there room for something w by d at (u, v)?
      free: (u, v, w, d, rot) => !hits(aabb(u, v, w, d, rot)),
      claim: (u, v, w, d, rot) => taken.push(aabb(u, v, w, d, rot)),
      // a player on their spot; x.n sets the number within the section
      player(sec, u, v, rot, x = {}) {
        const n = x.n || (count[sec] = (count[sec] || 0) + 1);
        const pose = x.pose || SEC[sec][3];
        const [w, d] = SIZE[pose] || [30, 30];
        taken.push(aabb(u, v, w, d, rot));
        const e = { kind: 'player', sec, u, v, rot: norm(rot), pose, ...x, n, stance: x.stance || (STANDING[pose] ? 'stand' : 'sit') };
        list.push(e);
        return e;
      },
      stand(sec, u, v, rot, x = {}) {
        const e = { kind: 'stand', sec, u, v, rot: norm(rot), ...x };
        list.push(e);
        return e;
      },
      // an instrument or other library item
      thing(sec, ref, u, v, rot, w, d, x = {}) {
        if (x.claim !== false) taken.push(aabb(u, v, w, d, rot));
        const e = { kind: 'item', sec, ref, u, v, rot: norm(rot), w, d, ...x };
        list.push(e);
        return e;
      },
      // the furthest upstage anyone sits within half a width of the centre
      top(half = 1e9) {
        return Math.max(0, ...list.filter((e) => Math.abs(e.u) <= half).map((e) => e.v + (e.kind === 'stand' ? 8 : 14)));
      },
      right(min = -1e9) {
        return Math.max(min, ...list.map((e) => e.u + (e.w ? e.w / 2 : 16)));
      },
      left(max = 1e9) {
        return Math.min(max, ...list.map((e) => e.u - (e.w ? e.w / 2 : 16)));
      },
      opt: o,
    };
    return plan;
  }

  /* ------------------------------------------------------------- strings */

  const ORDERS = {
    standard: ['vn1', 'vn2', 'vn3', 'va', 'vc'],
    violasOut: ['vn1', 'vn2', 'vn3', 'vc', 'va'],
    antiphonal: ['vn1', 'vc', 'va', 'vn3', 'vn2'],
  };

  // a desk: two players sharing one stand, both turned to the conductor
  function desk(P, sec, u, v, players, no) {
    const rot = faceTo(u, v);
    const wide = sec === 'vc' ? 18 : 15.5;
    const seats = players === 2 ? [off(u, v, rot, 0, -wide), off(u, v, rot, 0, wide)] : [[u, v]];
    seats.sort((p, q) => p[1] - q[1]); // the chair nearest the audience is numbered first
    const grp = sec + '-' + no;
    seats.forEach(([su, sv], i) => P.player(sec, su, sv, rot, { desk: no, chair: i + 1, grp }));
    const [tu, tv] = off(u, v, rot, sec === 'vc' ? 29 : 23);
    P.stand(sec, tu, tv, rot, { grp, desk: no });
  }

  function strings(P, n, o) {
    const secs = (ORDERS[o.order] || ORDERS.standard).filter((s) => n[s] > 0);
    const desks = secs.map((s) => Math.ceil(n[s] / 2));
    const D = sum(desks);
    const out = { rMax: 0, wedge: {} };
    if (!D) return out;
    const spread = clamp(70 + 11 * D, 100, 186);
    // the front desks need room side by side
    const narrow = (spread * Math.min(...desks)) / D;
    const r0 = Math.min(108, Math.max(80, 64 / rad(narrow)));
    let a = -spread / 2;
    secs.forEach((sec, i) => {
      const a0 = a, a1 = (a += (spread * desks[i]) / D);
      out.wedge[sec] = [a0, a1];
      let left = n[sec], row = 0, no = 0;
      while (left > 0) {
        const r = r0 + 48 * row;
        const cap = row ? Math.max(1, Math.floor((r * rad(a1 - a0)) / 62 + 0.25)) : 1;
        const m = Math.min(cap, Math.ceil(left / 2));
        const angles = range(m).map((k) => a0 + ((a1 - a0) * (k + 0.5)) / m);
        angles.sort((p, q) => Math.abs(q) - Math.abs(p)); // outside desks first
        angles.forEach((phi) => {
          const two = Math.min(2, left);
          left -= two;
          const [u, v] = polar(r, phi);
          desk(P, sec, u, v, two, ++no);
        });
        out.rMax = Math.max(out.rMax, r);
        row++;
      }
    });
    return out;
  }

  // basses stand in an arc behind the cellos, from the outside in
  function basses(P, n, str) {
    if (!n.db) return;
    const w = str.wedge.vc || str.wedge.va || [30, 80];
    const mid = (w[0] + w[1]) / 2;
    const dir = mid >= 0 ? -1 : 1;
    const r = (str.rMax || 90) + 50;
    const first = mid >= 0 ? clamp(w[1] - 2, 30, 80) : clamp(w[0] + 2, -80, -30);
    let phi = first, row = 0;
    const seats = [];
    range(n.db).forEach(() => {
      if ((dir < 0 && phi < 12) || (dir > 0 && phi > -12)) {
        row++;
        phi = first + dir * 5;
      }
      const rr = r + row * 46;
      seats.push({ at: polar(rr, phi), rr, row });
      phi += (dir * 42 * DEG) / rr;
    });
    seats.forEach((s, i) => {
      const [u, v] = s.at;
      P.player('db', u, v, faceTo(u, v), { grp: 'db-' + (Math.floor(i / 2) + 1), desk: Math.floor(i / 2) + 1 });
    });
    // one stand to each pair
    for (let i = 0; i < seats.length; i += 2) {
      const pair = seats.slice(i, i + 2);
      const u = sum(pair.map((s) => s.at[0])) / pair.length, v = sum(pair.map((s) => s.at[1])) / pair.length;
      const rot = faceTo(u, v);
      const [tu, tv] = off(u, v, rot, 24);
      P.stand('db', tu, tv, rot, { grp: 'db-' + (i / 2 + 1) });
    }
  }

  /* --------------------------------------------------------------- winds */

  const GAP = 34;
  // places for a straight row, centred on u = 0, with a little air between sections
  function rowSlots(codes) {
    let u = 0;
    const out = codes.map((sec, i) => {
      if (i) u += GAP + (codes[i - 1] !== sec ? 6 : 0);
      return { sec, u };
    });
    out.forEach((s) => (s.u -= u / 2));
    return out;
  }
  // number players so the principals of neighbouring sections sit together
  function numberSlots(slots, reversed) {
    const bySec = {};
    slots.forEach((s) => (bySec[s.sec] = bySec[s.sec] || []).push(s));
    Object.entries(bySec).forEach(([sec, list]) => {
      list.sort((a, b) => a.u - b.u);
      list.forEach((s, i) => (s.n = reversed[sec] ? list.length - i : i + 1));
    });
    return slots;
  }
  function seatAt(P, sec, u, v, rot, x = {}) {
    P.player(sec, u, v, rot, x);
    const [tu, tv] = off(u, v, rot, x.standAt || 21);
    P.stand(sec, tu, tv, rot, { grp: x.grp, level: x.level });
  }

  function winds(P, n) {
    const many = (sec) => range(n[sec]).map(() => sec);
    const front = numberSlots(rowSlots([...many('fl'), ...many('ob')]), { fl: true });
    const back = numberSlots(rowSlots([...many('cl'), ...many('bn'), ...many('sax')]), { cl: true });
    const horns = n.hn || 0;
    if (!front.length && !back.length && !horns) return null;
    const half = Math.max(80, ...front.concat(back).map((s) => Math.abs(s.u) + 20));
    const v1 = Math.max(P.top(half), 56) + 42;
    const v2 = v1 + 46;
    const rows = front.length && back.length ? 2 : front.length || back.length ? 1 : horns > 2 ? 2 : 1;
    const per = Math.ceil(horns / rows);
    const edge = Math.min(...front.concat(back).map((s) => s.u), 40) - GAP - 8;
    const put = (slot, v, level) => seatAt(P, slot.sec, slot.u, v, faceTo(slot.u, v), { n: slot.n, grp: slot.sec + '-' + slot.n, level });
    front.forEach((s) => put(s, v1));
    back.forEach((s) => put(s, front.length ? v2 : v1, 'ww'));
    range(horns).forEach((i) => {
      const h = Math.floor(i / per), k = i % per;
      const u = (front.length || back.length ? edge : (per - 1) * 18) - k * 36;
      const v = h ? v2 : v1;
      seatAt(P, 'hn', u, v, faceTo(u, v), { n: i + 1, grp: 'hn-' + (i + 1), level: h ? 'ww' : null, standAt: 22 });
    });
    const ends = [...front, ...back];
    return { v1, v2: front.length && back.length ? v2 : v1, left: edge - (per - 1) * 36 - 16, right: ends.length ? Math.max(...ends.map((s) => s.u)) + 17 : 40 };
  }

  /* --------------------------------------------------------------- brass */

  // trumpets and trombones seat 2-1-3-4 as the conductor sees them
  const BRASS_SEAT = { 1: [1], 2: [2, 1], 3: [2, 1, 3], 4: [2, 1, 3, 4] };
  const seatOrder = (k) => BRASS_SEAT[k] || [2, 1, 3, 4, ...range(k - 4).map((i) => i + 5)];
  const BRASS_W = { tpt: 32, tbn: 36, tba: 42, sax: 32 };

  // one straight row behind the woodwinds
  function brassRow(P, n, v, level, secs = ['tpt', 'tbn', 'tba']) {
    const slots = [];
    secs.forEach((sec) => {
      const order = sec === 'tpt' ? range(n[sec]).map((i) => n[sec] - i) : range(n[sec]).map((i) => i + 1);
      order.forEach((no) => slots.push({ sec, no }));
    });
    if (!slots.length) return null;
    let u = 0;
    slots.forEach((s, i) => {
      if (i) u += (BRASS_W[s.sec] + BRASS_W[slots[i - 1].sec]) / 2 + (s.sec !== slots[i - 1].sec ? 8 : 0);
      s.u = u;
    });
    const mid = u / 2 - 10;
    slots.forEach((s) => (s.u -= mid));
    slots.forEach((s) => seatAt(P, s.sec, s.u, v, faceTo(s.u, v), { n: s.no, grp: s.sec + '-' + s.no, level, standAt: s.sec === 'tbn' ? 27 : 23 }));
    return { v };
  }

  // the studio layout: a block at stage left turned in to the conductor,
  // trumpets in front, trombones and tuba behind them
  function brassSide(P, n, wwRight, v1) {
    const front = seatOrder(n.tpt).slice(0, n.tpt || 0).map((no) => ({ sec: 'tpt', no }));
    const back = seatOrder(n.tbn).slice(0, n.tbn || 0).map((no) => ({ sec: 'tbn', no })).concat(range(n.tba).map((i) => ({ sec: 'tba', no: i + 1 })));
    if (!front.length && !back.length) return null;
    const rows = [front, back].filter((r) => r.length);
    const slotsFor = (uc, vc) => {
      const rot = faceTo(uc, vc);
      const out = [];
      rows.forEach((row, k) => {
        const width = sum(row.map((s) => BRASS_W[s.sec])) - BRASS_W[row[0].sec] / 2 - BRASS_W[row[row.length - 1].sec] / 2;
        let x = width / 2;
        row.forEach((s, i) => {
          if (i) x -= (BRASS_W[s.sec] + BRASS_W[row[i - 1].sec]) / 2;
          const [u, v] = off(uc, vc, rot, -k * 56, x);
          out.push({ ...s, u, v, rot, level: k ? 'br2' : 'br1' });
        });
      });
      return out;
    };
    let uc = Math.max(wwRight, 60) + 50, vc = v1 + 6, slots = slotsFor(uc, vc);
    for (let i = 0; i < 40 && !slots.every((s) => P.free(s.u, s.v, 26, 36, s.rot)); i++) {
      uc += 8;
      if (i % 2) vc += 4;
      slots = slotsFor(uc, vc);
    }
    slots.forEach((s) => seatAt(P, s.sec, s.u, s.v, s.rot, { n: s.no, grp: s.sec + '-' + s.no, level: s.level, standAt: s.sec === 'tbn' ? 27 : 23 }));
    return { u: uc, v: vc };
  }

  /* ---------------------------------------------------------- percussion */

  // instrument: [ref, width, depth, side] side orders them from stage right to left
  const PERC = [
    ['bd', 'g-concert-bass-drum', 34, 48, 2, 'Bass Drum'],
    ['snare', 'g-snare', 20, 20, 1, 'Snare'],
    ['glock', 'glock', 36, 20, -3, 'Glock'],
    ['xylo', 'xylophone', 62, 30, -2, 'Xylo'],
    ['cym', 'g-cymbal-on-stand', 24, 22, 1.2, 'Cymbals'],
    ['chimes', 'chimes', 42, 30, -1, 'Tubular bells'],
    ['marimba', 'rl-marimba', 102, 40, -1.5, 'Marimba'],
    ['vibes', 'rl-vibes', 56, 30, -2.5, 'Vibes'],
    ['gong', 'gong', 46, 24, 3, 'Tam-tam'],
    ['table', 'perc-table', 48, 24, 0, 'Perc table'],
  ];

  // percussion, timpani, kit and rhythm players along the back
  function back(P, n, o, v0, film) {
    const st = [];
    range(n.perc).forEach((i) => {
      const [kind, ref, w, d, side, name] = PERC[i % PERC.length];
      st.push({ kind, sec: 'perc', ref, w, d, side, name, no: i + 1 });
    });
    if (n.timp) st.push({ kind: 'timp', sec: 'timp', ref: 'g-timpani-set-of-4', w: 30 * Math.max(2, n.timp), d: 48, side: film ? 2.5 : 0.1, mo: { n: Math.max(2, n.timp) }, no: 1 });
    if (n.kit) st.push({ kind: 'kit', sec: 'kit', ref: 'kit-5', w: 86, d: 70, side: 4, no: 1 });
    if (n.gtr) st.push({ kind: 'gtr', sec: 'gtr', ref: 'combo-212', w: 46, d: 58, side: 4.4, no: 1 });
    if (n.bgtr) st.push({ kind: 'bgtr', sec: 'bgtr', ref: 'rl-bass410', w: 52, d: 60, side: 4.6, no: 1 });
    if (!st.length) return null;
    st.sort((a, b) => a.side - b.side);
    const GAPS = 14;
    const total = sum(st.map((s) => s.w)) + GAPS * (st.length - 1);
    const rows = total > Math.max(470, P.right() - P.left()) ? 2 : 1;
    // split into rows of about the same width, keeping the order
    const lines = [[]];
    let acc = 0;
    st.forEach((s) => {
      if (rows === 2 && lines.length === 1 && acc + s.w / 2 > total / 2) lines.push([]);
      lines[lines.length - 1].push(s);
      acc += s.w + GAPS;
    });
    let v = v0 + 14;
    lines.reverse().forEach((line) => {
      const width = sum(line.map((s) => s.w)) + GAPS * (line.length - 1);
      let u = -width / 2;
      const depth = Math.max(...line.map((s) => s.d));
      const vc = v + depth / 2;
      line.forEach((s) => {
        station(P, s, u + s.w / 2, vc);
        u += s.w + GAPS;
      });
      v += depth + 34;
    });
    return { top: v };
  }

  function station(P, s, u, v) {
    const rot = faceTo(u, v, u * 0.6, 0); // turned a little in to the conductor
    const grp = s.sec + '-' + s.no;
    if (s.kind === 'kit') {
      P.player('kit', u, v + 4, rot, { grp, level: 'perc', ref: s.ref });
      return;
    }
    if (s.kind === 'gtr' || s.kind === 'bgtr') {
      // the player sits in front of their amp
      const [au, av] = off(u, v, rot, -18);
      const [pu, pv] = off(u, v, rot, 14);
      P.thing(s.sec, s.ref, au, av, rot, s.kind === 'gtr' ? 26 : 24, s.kind === 'gtr' ? 11 : 18, { grp, level: 'perc', amp: true });
      P.player(s.sec, pu, pv, rot, { grp, level: 'perc' });
      return;
    }
    // the bass drum is played side-on: its player stands by the head on their right
    const front = off(u, v, rot, 8), behind = s.kind === 'bd' ? off(u, v, rot, -20, -15) : off(u, v, rot, -(s.d / 2 + (s.kind === 'timp' ? -2 : 8)));
    P.thing(s.sec, s.ref, front[0], front[1], rot, s.w, s.d, { grp, level: 'perc', mo: s.mo, station: s.kind, name: s.name, no: s.no });
    P.player(s.sec, behind[0], behind[1], rot, { grp, level: 'perc', station: s.kind, name: s.name, n: s.no });
  }

  /* ------------------------------------------------- keys, harp and choir */

  // harps, piano, celesta and synths behind the violins at stage right
  function keysColumn(P, n, str) {
    const want = [];
    range(n.hp).forEach((i) => want.push({ sec: 'hp', w: 40, d: 46, no: i + 1 }));
    if (n.pf) want.push({ sec: 'pf', w: 62, d: 98, no: 1 });
    if (n.cel) want.push({ sec: 'cel', w: 46, d: 58, no: 1 });
    range(n.syn).forEach((i) => want.push({ sec: 'syn', w: 54, d: 40, no: i + 1 }));
    const r0 = (str.rMax || 70) + 60;
    want.forEach((k) => {
      let best = null;
      for (let ring = 0; ring < 14 && !best; ring++) {
        for (let phi = -68; phi <= -32 && !best; phi += 4) {
          const [u, v] = polar(r0 + ring * 24, phi);
          const rot = faceTo(u, v);
          if (v > k.d / 2 + 6 && P.free(u, v, k.w + 6, k.d + 6, rot)) best = { u, v, rot };
        }
      }
      if (!best) {
        const u = P.left() - k.w / 2 - 12;
        best = { u, v: 90, rot: faceTo(u, 90) };
      }
      placeKey(P, k, best);
      P.claim(best.u, best.v, k.w, k.d, best.rot);
    });
  }

  function placeKey(P, k, { u, v, rot }) {
    const grp = k.sec + '-' + k.no;
    const [w, d] = [k.w, k.d];
    if (k.sec === 'hp') {
      P.player('hp', u, v, rot, { grp, n: k.no });
    } else if (k.sec === 'syn') {
      P.player('syn', u, v, rot, { grp, n: k.no });
    } else {
      const inst = k.sec === 'pf' ? { ref: 'g-grand-piano-smaller', w: 58, d: 74 } : { ref: 'g-celesta', w: 44, d: 24 };
      // the pianist sits at the far end from the conductor, the instrument in front
      const [pu, pv] = off(u, v, rot, -(d / 2 - 14));
      const [iu, iv] = off(pu, pv, rot, inst.d / 2 + 12);
      P.thing(k.sec, inst.ref, iu, iv, rot + 180, inst.w, inst.d, { grp, claim: false });
      P.player(k.sec, pu, pv, rot, { grp, n: k.no });
    }
  }

  // the choir in three rows at the back, on tiers
  function choir(P, n, v0) {
    if (!n.ch) return;
    const per = Math.max(8, Math.ceil(n.ch / 3));
    let left = n.ch, row = 0, no = 0;
    while (left > 0) {
      const c = Math.min(per, left);
      // tiers of 2 ft decks, or of half-metre ones in a metric plot
      const v = v0 + row * (P.opt.metric ? METRE / 2 : 26);
      range(c).forEach((i) => {
        const u = (i - (c - 1) / 2) * 23;
        P.player('ch', u, v, norm(Math.atan2(u, v) * DEG * 0.4), { n: ++no, level: 'ch' + row, grp: 'ch-' + (row + 1) });
      });
      left -= c;
      row++;
    }
  }

  /* -------------------------------------------------------------- layouts */

  const LAYOUT = {
    orch(P, n, o) {
      const str = strings(P, n, o);
      basses(P, n, str);
      const ww = winds(P, n);
      const film = o.brass === 'side';
      let brass = null;
      if (!film || !ww) {
        const v = ww ? ww.v2 + 54 : P.top(220) + 40;
        brass = brassRow(P, n, v, 'br2');
      } else brass = brassSide(P, n, ww.right, ww.v1);
      keysColumn(P, n, str);
      const vBack = Math.max(P.top(230), 90);
      const perc = back(P, n, o, vBack, film);
      choir(P, n, perc ? perc.top + 20 : vBack + 50);
      return { str, ww, brass };
    },

    // concert band: arcs round the conductor
    band(P, n) {
      const rows = [['fl', 'ob'], ['cl'], ['bn', 'sax', 'hn'], ['tpt', 'tbn'], ['euph', 'tba', 'db']];
      let r = 84;
      rows.forEach((secs) => {
        const seats = [];
        secs.forEach((sec) => range(n[sec]).forEach((i) => seats.push({ sec, no: i + 1 })));
        if (!seats.length) return;
        r = arc(P, seats, r, -96, 96) + 52;
      });
      const perc = back(P, n, P.opt, P.top(), false);
      choir(P, n, (perc ? perc.top : P.top()) + 30);
    },

    // British brass band, the usual formation
    brassband(P, n) {
      const cnt = n.cnt || 0;
      const solo = Math.min(4, cnt);
      const seq = (sec, k, from = 1) => range(k).map((i) => ({ sec, no: from + i }));
      // front of the horseshoe: solo cornets, flugel, tenor horns, baritones, euphoniums
      const front = [...seq('cnt', solo), ...seq('flug', n.flug || 0), ...seq('thn', n.thn || 0), ...seq('bar', n.bar || 0), ...seq('euph', n.euph || 0)];
      const r1 = arc(P, front, 100, -104, 104, true);
      // second row: the other cornets behind the solo ones, trombones at stage left
      const r2 = r1 + 54;
      arcAt(P, seq('cnt', cnt - solo, solo + 1), r2, -96, -16);
      arcAt(P, seq('tbn', n.tbn || 0), r2, 34, 92);
      // basses across the back
      const r3 = r2 + 56;
      arcAt(P, seq('tba', n.tba || 0), r3, -22, 52);
      back(P, n, P.opt, P.top(), false);
    },

    // big band facing the audience, rhythm section at stage right
    bigband(P, n) {
      const shift = 40;
      const row = (sec, order, v, level, spacing) => {
        const w = (order.length - 1) * spacing;
        order.forEach((no, i) => {
          const u = shift - w / 2 + i * spacing;
          seatAt(P, sec, u, v, 0, { n: no, grp: sec + '-' + no, level, standAt: sec === 'tbn' ? 27 : 21, stance: sec === 'tpt' ? 'stand' : 'sit' });
        });
      };
      // from the conductor's left: tenor 1, alto 2, alto 1, tenor 2, baritone
      const saxes = n.sax === 5 ? [3, 2, 1, 4, 5] : range(n.sax).map((i) => i + 1);
      row('sax', saxes, 54, null, 34);
      row('tbn', seatOrder(n.tbn).slice(0, n.tbn || 0), 108, 'br1', 36);
      row('tpt', seatOrder(n.tpt).slice(0, n.tpt || 0), 162, 'br2', 34);
      // rhythm: guitar beside the saxes, bass and drums behind, piano outside
      const left = P.left(0) - 28;
      if (n.gtr) {
        P.thing('gtr', 'combo-212', left - 2, 90, 0, 26, 11, { amp: true, grp: 'gtr-1' });
        P.player('gtr', left - 2, 56, 0, { grp: 'gtr-1' });
      }
      if (n.db) {
        P.player('db', left - 8, 124, 345, { grp: 'db-1', desk: 1 });
        const [tu, tv] = off(left - 8, 124, 345, 24);
        P.stand('db', tu, tv, 345, { grp: 'db-1' });
      }
      if (n.bgtr) P.player('bgtr', left - 54, 124, 345, { grp: 'bgtr-1' });
      if (n.kit) P.player('kit', left - 30, 188, 0, { grp: 'kit-1', ref: 'kit-5' });
      if (n.pf) {
        const iu = P.left(0) - 46, iv = 80;
        const pu = iu - (74 / 2 + 12), pv = iv;
        P.thing('pf', 'g-grand-piano-smaller', iu, iv, 90, 58, 74, { grp: 'pf-1' });
        P.player('pf', pu, pv, 270, { grp: 'pf-1' });
      }
      back(P, { perc: n.perc, timp: n.timp }, P.opt, 196, false);
    },

    // a choir on tiers facing the audience
    choir(P, n) {
      choir(P, n, 70);
      if (n.pf) {
        const u = P.left(0) - 58, v = 10;
        const [iu, iv] = off(u, v, 270, 74 / 2 + 12);
        P.thing('pf', 'g-grand-piano-smaller', iu, iv, 90, 58, 74, { grp: 'pf-1' });
        P.player('pf', u, v, 270, { grp: 'pf-1' });
      }
    },

    // chamber groups: a half circle, facing in and out to the audience
    ens(P, n) {
      const secs = [];
      ['vn1', 'vn2', 'va', 'vc', 'db', 'fl', 'ob', 'cl', 'bn', 'sax', 'hn', 'tpt', 'tbn', 'tba'].forEach((s) => range(n[s]).forEach((i) => secs.push({ sec: s, no: i + 1 })));
      const winds = secs.some((s) => s.sec === 'fl');
      let order = secs;
      if (winds) order = ['fl', 'ob', 'hn', 'bn', 'cl'].map((c) => secs.find((s) => s.sec === c)).filter(Boolean);
      else if (secs.some((s) => s.sec === 'tpt')) {
        const t = secs.filter((s) => s.sec === 'tpt');
        order = [t[0], ...secs.filter((s) => s.sec === 'hn'), ...secs.filter((s) => s.sec === 'tba'), ...secs.filter((s) => s.sec === 'tbn'), t[1]].filter(Boolean);
      }
      const k = order.length;
      const span = k <= 2 ? 60 : k === 3 ? 112 : k === 4 ? 136 : 152;
      const r = k <= 3 ? 44 : k === 4 ? 48 : 54;
      // the piano sits behind the others, so they come forward
      const dv = n.pf ? -20 : 0;
      order.forEach((s, i) => {
        const phi = k === 1 ? 0 : -span / 2 + (span * i) / (k - 1);
        const [u, v] = polar(r, phi);
        const rot = faceTo(u, v + dv, 0, dv - 30);
        seatAt(P, s.sec, u, v + dv, rot, { n: s.no, grp: s.sec + '-' + s.no, standAt: s.sec === 'vc' ? 28 : 22, stance: s.sec === 'vn1' && n.db ? 'sit' : undefined });
      });
      if (n.pf) {
        const pu = -44, pv = 56;
        const [iu, iv] = off(pu, pv, 270, 74 / 2 + 12);
        P.thing('pf', 'g-grand-piano-smaller', iu, iv, 90, 58, 74, { grp: 'pf-1' });
        P.player('pf', pu, pv, 270, { grp: 'pf-1' });
      }
    },
  };

  // players spread along an arc at radius r; grows the radius if they are too tight
  function arc(P, seats, r, a0, a1, fill) {
    if (!seats.length) return r;
    const need = sum(seats.map((s) => (BRASS_W[s.sec] || (s.sec === 'db' ? 38 : 30))));
    let span = a1 - a0;
    if ((need / r) * DEG > span) r = (need / rad(span)) * 1.02;
    else if (!fill) span = Math.max((need / r) * DEG, Math.min(span, (seats.length - 1) * 16));
    const mid = (a0 + a1) / 2;
    arcAt(P, seats, r, mid - span / 2, mid + span / 2);
    return r;
  }
  function arcAt(P, seats, r, a0, a1) {
    const need = sum(seats.map((s) => BRASS_W[s.sec] || 30));
    let at = 0;
    seats.forEach((s) => {
      const w = BRASS_W[s.sec] || 30;
      const phi = seats.length === 1 ? (a0 + a1) / 2 : a0 + ((a1 - a0) * (at + w / 2)) / need;
      at += w;
      const [u, v] = polar(r, phi);
      seatAt(P, s.sec, u, v, faceTo(u, v), { n: s.no, grp: s.sec + '-' + s.no, standAt: s.sec === 'tbn' ? 27 : 22 });
    });
  }

  /* -------------------------------------------------------------- risers */

  const HEIGHT = (o, level) => (level === 'ww' ? o.ht.ww : level === 'br1' ? o.ht.br1 : level === 'br2' ? o.ht.br2 : level === 'perc' ? o.ht.perc : level.startsWith('ch') ? o.ht.choir * (+level.slice(2) + 1) : 0);

  // do two decks (turned rectangles) overlap by more than a hair?
  function cross(a, b) {
    const corners = (e) => {
      const F = fwd(e.rot), R = rgt(e.rot);
      return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, y]) => [e.u + (R[0] * x * e.w + F[0] * y * e.d) / 2, e.v + (R[1] * x * e.w + F[1] * y * e.d) / 2]);
    };
    const A = corners(a), B = corners(b);
    return [A, B].every((Q) => Q.every((p, i) => {
      const q = Q[(i + 1) % 4], nx = p[1] - q[1], ny = q[0] - p[0], len = Math.hypot(nx, ny) || 1;
      const on = (S) => S.map(([x, y]) => (x * nx + y * ny) / len);
      const a1 = on(A), b1 = on(B);
      return Math.min(Math.max(...a1), Math.max(...b1)) - Math.max(Math.min(...a1), Math.min(...b1)) > 1;
    }));
  }

  // blocks on decks must not run into each other: the one further from the
  // podium moves out (upstage, or sideways) until the decks clear
  function separate(P, decks) {
    const blockOf = (level) => (level.startsWith('ch') ? 'ch' : level);
    const blocks = {};
    decks.forEach((k) => (blocks[blockOf(k.level)] = blocks[blockOf(k.level)] || { decks: [], all: [] }).decks.push(k));
    P.list.forEach((e) => e.level && blocks[blockOf(e.level)] && blocks[blockOf(e.level)].all.push(e));
    const mid = (b) => [sum(b.decks.map((k) => k.u)) / b.decks.length, sum(b.decks.map((k) => k.v)) / b.decks.length];
    const order = Object.values(blocks).sort((a, b) => Math.hypot(...mid(a)) - Math.hypot(...mid(b)));
    order.forEach((blk, i) => {
      for (let tries = 0; tries < 60; tries++) {
        const hit = order.slice(0, i).find((o) => o.decks.some((a) => blk.decks.some((b) => cross(a, b))));
        if (!hit) break;
        const [au, av] = mid(hit), [bu, bv] = mid(blk);
        const sideways = Math.abs(bu - au) > Math.abs(bv - av) * 1.3;
        const du = sideways ? Math.sign(bu - au) * 2 : 0, dv = sideways ? 0 : 2;
        [...blk.decks, ...blk.all].forEach((e) => {
          e.u += du;
          e.v += dv;
        });
      }
    });
  }

  // decks under each raised block, lined up with the way the block faces
  function risers(P, o) {
    const levels = {};
    P.list.forEach((e) => e.level && (levels[e.level] = levels[e.level] || []).push(e));
    const made = [];
    Object.entries(levels).forEach(([level, list]) => {
      const h = HEIGHT(o, level);
      if (!h) return;
      // turn the block square: use the average facing of its players, to 5 degrees
      const faces = list.filter((e) => e.kind === 'player').map((e) => rad(e.rot));
      if (!faces.length) return;
      let rot = Math.atan2(sum(faces.map(Math.sin)), sum(faces.map(Math.cos))) * DEG;
      rot = norm(Math.round(rot / 5) * 5);
      if (Math.abs(((rot + 180) % 360) - 180) < 12) rot = 0;
      const R = rgt(rot), F = fwd(rot);
      let x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9, c1 = 1e9, c2 = -1e9;
      list.forEach((e) => {
        const [w, d] = e.kind === 'stand' ? [18, 10] : e.kind === 'player' ? SIZE[e.pose] || [30, 30] : [e.w, e.d];
        const c = Math.abs(Math.cos(rad(e.rot - rot))), s = Math.abs(Math.sin(rad(e.rot - rot)));
        const hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
        const x = e.u * R[0] + e.v * R[1], y = e.u * F[0] + e.v * F[1];
        x1 = Math.min(x1, x - hw); x2 = Math.max(x2, x + hw);
        y1 = Math.min(y1, y - hd); y2 = Math.max(y2, y + hd);
        c1 = Math.min(c1, y); c2 = Math.max(c2, y);
      });
      // 4 ft decks, or 1 m ones in a metric plot; choir steps are half as deep
      const choir = level.startsWith('ch');
      const one = o.metric ? METRE : 48, deep = choir ? one / 2 : one;
      const [two_, one_] = o.metric ? (choir ? ['rl-deck-205', 'rl-deck-105'] : ['rl-deck-21', 'rl-deck-11']) : choir ? ['rl-litedeck-82', 'rl-litedeck-42'] : ['rl-litedeck-84', 'rl-litedeck-44'];
      // a 1 m deck takes the rows a 4 ft one would: the same people, a bit closer to its edges
      const cols = Math.max(1, Math.ceil((x2 - x1 - 10) / one)), rows = Math.max(1, Math.ceil((y2 - y1 - 14 - (choir ? 24 : 48) + deep) / deep));
      // a single 1 m row leans towards the middle of the seats and stands on it, so
      // the front stands (trombones) do not hang off
      const cx = (x1 + x2) / 2, cy = o.metric && !choir && rows === 1 ? (y1 + y2 + c1 + c2) / 4 : (y1 + y2) / 2;
      const at = (x, y) => [x * R[0] + y * F[0], x * R[1] + y * F[1]];
      for (let j = 0; j < rows; j++) {
        const y = cy + (j - (rows - 1) / 2) * deep;
        let x = cx - (cols * one) / 2;
        for (let i = 0; i < cols; ) {
          const two = cols - i >= 2;
          const w = two ? 2 * one : one;
          const [u, v] = at(x + w / 2, y);
          const ref = two ? two_ : one_;
          made.push({ kind: 'riser', ref, level, u, v, rot, w, d: deep, h });
          x += w;
          i += two ? 2 : 1;
        }
      }
    });
    separate(P, made);
    P.list.unshift(...made);
  }

  /* ----------------------------------------------------------------- all */

  function layout(cfg) {
    const n = { ...cfg.n };
    // cfg.metric: the plot is in metres, so the risers are metric decks
    const o = { ...DEFAULTS, ...cfg.opt, ht: { ...DEFAULTS.ht, ...((cfg.opt || {}).ht || {}) }, metric: !!cfg.metric };
    const P = makePlan(o);
    const kind = LAYOUT[cfg.kind] ? cfg.kind : 'orch';
    const conductor = o.conductor && kind !== 'ens';
    if (conductor) {
      P.player('cond', 0, 0, 180, { n: 1, grp: 'cond' });
      P.stand('cond', 0, 30, 180, { grp: 'cond', score: true });
    }
    // soloists downstage of the conductor at stage right
    range(n.solo).forEach((i) => P.player('solo', -52 - i * 40, -14, 0, { n: i + 1, grp: 'solo-' + (i + 1), stance: 'stand' }));
    LAYOUT[kind](P, n, o);
    if (o.risers) risers(P, o);
    if (conductor && o.hotspot) P.thing('cond', 'wedge-low', -34, 8, faceTo(0, 0, -34, 8), 28, 14, { claim: false, hotspot: true, grp: 'cond' });
    return { list: P.list, bounds: bounds(P.list), opt: o, kind, n };
  }

  function bounds(list) {
    let minU = 0, maxU = 0, minV = 0, maxV = 0;
    list.forEach((e) => {
      const [w, d] = e.kind === 'player' ? SIZE[e.pose] || [30, 30] : e.kind === 'stand' ? [18, 12] : [e.w, e.d];
      const b = aabb(e.u, e.v, w, d, e.rot);
      minU = Math.min(minU, b.x1); maxU = Math.max(maxU, b.x2); minV = Math.min(minV, b.y1); maxV = Math.max(maxV, b.y2);
    });
    return { minU, maxU, minV, maxV };
  }

  // where the podium goes on a w x d stage, and the size the layout needs
  function fit(b, stage) {
    const front = Math.max(44, -b.minV + 10);
    const needW = b.maxU - b.minU + 12;
    const needD = b.maxV + front + 8;
    let cx = stage.w / 2;
    if (cx + b.minU < 6 || cx + b.maxU > stage.w - 6) cx = (stage.w - (b.minU + b.maxU)) / 2;
    return { cx, cy: stage.d - front, needW, needD, fits: stage.w >= needW - 0.5 && stage.d >= needD - 0.5 };
  }

  /* ---------------------------------------------------------- the people */

  const BLACKS = { top: 'shirt', topCol: '#17171a', bottom: 'trousers', botCol: '#141416', shoes: 'smart', hat: '', tie: '', beard: '', glasses: false };
  const PEOPLE = [
    { sex: 'm', build: 'avg', face: 'eu', skin: '#e6b795', hairCol: '#3b2a1c', eyes: '#4a2e1c', hair: 'short' },
    { sex: 'f', build: 'avg', face: 'med', skin: '#bd8560', hairCol: '#2a1b12', eyes: '#4a2e1c', hair: 'bun', top: 'blouse' },
    { sex: 'f', build: 'slim', face: 'eu', skin: '#f3d3bd', hairCol: '#c59d5f', eyes: '#4a6b8a', hair: 'ponytail', top: 'long' },
    { sex: 'm', build: 'avg', face: 'af', skin: '#7c4d31', hairCol: '#15110e', eyes: '#24160d', hair: 'crop' },
    { sex: 'f', build: 'avg', face: 'ea', skin: '#e8bc98', hairCol: '#15110e', eyes: '#24160d', hair: 'bob', top: 'blouse' },
    { sex: 'm', build: 'ath', face: 'sa', skin: '#a06a45', hairCol: '#15110e', eyes: '#24160d', hair: 'slick', beard: 'short' },
    { sex: 'm', build: 'old', face: 'eu', skin: '#e6b795', hairCol: '#9f9a92', eyes: '#4a6b8a', hair: 'slick' },
  ];
  // three faces to a section, so a big orchestra stays quick to draw
  const CAST = { vn1: [0, 1, 2], vn2: [2, 3, 4], vn3: [1, 5, 0], va: [4, 0, 6], vc: [5, 2, 3], db: [3, 0], fl: [2, 4, 1], ob: [1, 6, 0], cl: [0, 1, 3], bn: [6, 4, 3], sax: [0, 2, 3], hn: [4, 0, 5], tpt: [3, 0, 2], tbn: [6, 5, 1], tba: [6, 0], perc: [5, 2, 0], timp: [1, 3], ch: [1, 0, 2, 3, 4, 5] };
  function lookFor(sec, n, pose) {
    if (sec === 'cond') return { sex: 'f', build: 'avg', face: 'eu', skin: '#e6b795', hairCol: '#3b2a1c', eyes: '#4a2e1c', hair: 'bun', ...BLACKS, top: 'suit', underCol: '#e9e6e0' };
    const cast = CAST[sec] || [0, 1, 3, 4];
    const p = PEOPLE[cast[(n - 1) % cast.length]];
    const out = { ...BLACKS, ...p };
    if (pose === 'choir') Object.assign(out, p.sex === 'f' ? { top: 'dresstop', bottom: 'longskirt' } : { top: 'suit', underCol: '#e9e6e0' });
    return out;
  }

  /* ---------------------------------------------------------------- mics */

  const STAND = {
    'Tall Boom': { base: 'tripod', boom: true, h: 68, reach: 30 },
    'Short Boom': { base: 'tripod', boom: true, h: 36, reach: 22 },
    'Tall RB': { base: 'round', boom: true, h: 62, reach: 16 },
    'Short RB': { base: 'round', boom: true, h: 32, reach: 16 },
    'Tall Stand': { base: 'tripod', boom: true, h: 110, reach: 30 },
  };
  const HEAD = { 'DPA 4011': 'cond', 'DPA 2011': 'cond', 'DPA 4041': 'ldc', 'DPA 4006': 'cond', 'AKG 414': 'ldc', 'SM58': 'dyn', 'SM57': 'inst', 'M88': 'dyn', 'M201': 'cond', 'AKG 391': 'cond', 'KSM137': 'cond', 'KM184': 'cond', 'AKG C451': 'cond' };

  const pad = (k) => (k < 10 ? '0' + k : '' + k);
  const list2 = (nos) => (nos.length === 1 ? '' + nos[0] : nos.length === 2 ? nos[0] + ' + ' + nos[1] : nos[0] + ' - ' + nos[nos.length - 1]);

  // the mics for a plan. Each has a stand spot (u, v, rot) unless it clips on
  // (clip: a player) or is a DI box (di). pair: a second stand on the same line
  function mics(plan, cfg) {
    const style = (cfg.opt || {}).mics || 'close';
    const out = [];
    if (style === 'none') return out;
    const players = {};
    plan.list.filter((e) => e.kind === 'player').forEach((e) => (players[e.sec] = players[e.sec] || []).push(e));
    Object.values(players).forEach((l) => l.sort((a, b) => a.n - b.n));
    const mean = (l, key) => sum(l.map((e) => e[key])) / l.length;
    // a stand at s whose boom points at t
    const spot = (s, t) => ({ u: s[0], v: s[1], rot: faceTo(t[0], t[1], s[0], s[1]) });
    const add = (sec, name, mic, stand, at, x = {}) => out.push({ sec, name, mic, stand, ...(at || {}), ...x });
    const inFront = (l, f, r = 0) => {
      const u = mean(l, 'u'), v = mean(l, 'v'), rot = faceTo(u, v);
      const s = off(u, v, rot, f, r);
      return spot(s, [u, v]);
    };
    const desks = (sec) => {
      const l = players[sec] || [];
      const by = {};
      l.forEach((e) => (by[e.desk || Math.ceil(e.n / 2)] = by[e.desk || Math.ceil(e.n / 2)] || []).push(e));
      return Object.keys(by).map(Number).sort((a, b) => a - b).map((k) => by[k]);
    };
    const have = (sec) => (players[sec] || []).length > 0;

    if (style === 'main') {
      add('main', 'Main L', 'DPA 4006', 'Tall Stand', spot([-36, -4], [-80, 100]), {});
      add('main', 'Main C', 'DPA 4006', 'Tall Stand', spot([0, 12], [0, 100]), {});
      add('main', 'Main R', 'DPA 4006', 'Tall Stand', spot([36, -4], [80, 100]), {});
      const b = plan.bounds;
      if (b.minU < -150) add('main', 'Outrigger L', 'DPA 4006', 'Tall Stand', spot([b.minU * 0.72, 4], [b.minU * 0.6, 120]));
      if (b.maxU > 150) add('main', 'Outrigger R', 'DPA 4006', 'Tall Stand', spot([b.maxU * 0.72, 4], [b.maxU * 0.6, 120]));
    }

    // strings
    ['vn1', 'vn2', 'vn3', 'va'].forEach((sec) => {
      if (!have(sec)) return;
      const name = SEC[sec][1];
      if (style === 'close') {
        desks(sec).forEach((d, i) => {
          const u = mean(d, 'u'), v = mean(d, 'v');
          const phi = Math.atan2(u, v) * DEG, side = phi < 0 ? -1 : 1;
          // beside the desk on its outer side, reaching in over it
          const s = [u + side * 38 * Math.cos(rad(phi)), v - side * 38 * Math.sin(rad(phi))];
          add(sec, `${name} Desk ${pad(i + 1)}`, i ? 'DPA 2011' : 'DPA 4011', 'Tall Boom', spot(s, [u, v]));
        });
      } else {
        const l = players[sec];
        const k = style === 'main' ? 1 : Math.max(1, Math.round(l.length / 6));
        range(k).forEach((i) => {
          const part = l.slice(Math.floor((i * l.length) / k), Math.floor(((i + 1) * l.length) / k));
          add(sec, k > 1 ? `${SEC[sec][0]} ${i + 1}` : SEC[sec][0], style === 'main' ? 'KM184' : 'AKG 414', 'Tall Boom', inFront(part, 34));
        });
      }
    });

    ['vc', 'db'].forEach((sec) => {
      if (!have(sec)) return;
      const l = players[sec];
      const name = SEC[sec][1];
      const clip = sec === 'vc' ? 'Cello Clip' : 'Bass clip';
      if (style === 'close') {
        l.slice(0, 2).forEach((e) => add(sec, `${name} ${e.n}`, 'DPA 4099', clip, null, { clip: e }));
        for (let i = 2; i < l.length; i += 2) {
          const pair = l.slice(i, i + 2);
          add(sec, `${name} ${pair.map((e) => e.n).join('+')}`, 'AKG 414', 'Short Boom', inFront(pair, sec === 'vc' ? 36 : 30));
        }
      } else if (style === 'section') {
        const k = Math.max(1, Math.round(l.length / 4));
        range(k).forEach((i) => add(sec, k > 1 ? `${SEC[sec][0]} ${i + 1}` : SEC[sec][0], 'AKG 414', 'Short Boom', inFront(l.slice(Math.floor((i * l.length) / k), Math.floor(((i + 1) * l.length) / k)), 36)));
      } else add(sec, SEC[sec][0], 'KM184', 'Short Boom', inFront(l, 40));
    });

    if (players.cond && style !== 'main') add('cond', 'Conductor', 'SM58', 'Tall RB', spot([-22, 14], [0, 0]));

    // woodwinds: the principal on their own, the rest in pairs
    const WW = { fl: ['M201', 'Tall Boom'], ob: ['AKG 391', 'Tall Boom'], cl: ['KSM137', 'Short Boom'], bn: ['KSM137', 'Short Boom'], sax: ['AKG 414', 'Short Boom'] };
    Object.entries(WW).forEach(([sec, [mic, stand]]) => {
      if (!have(sec)) return;
      const l = players[sec];
      const name = SEC[sec][1];
      if (sec === 'sax' && style === 'close') return l.forEach((e) => add(sec, `${name} ${e.n}`, mic, stand, inFront([e], 26)));
      if (style === 'main') return add(sec, SEC[sec][0], 'KM184', 'Tall Boom', inFront(l, 36));
      const groups = style === 'section' ? [l] : [l.slice(0, 1), ...range(Math.ceil((l.length - 1) / 2)).map((i) => l.slice(1 + i * 2, 3 + i * 2))];
      groups.filter((g) => g.length).forEach((g, i) => add(sec, `${name} ${list2(g.map((e) => e.n))}`, sec === 'ob' && !i ? 'DPA 2011' : mic, stand, inFront(g, 26)));
    });

    // horns are miked from behind, where their bells point
    if (have('hn')) {
      const l = players.hn;
      const per = style === 'close' ? 2 : l.length;
      for (let i = 0; i < l.length; i += per) {
        const g = l.slice(i, i + per);
        add('hn', style === 'close' ? `Horns ${i / per + 1}` : 'Horns', 'DPA 4041', 'Short RB', inFront(g, -26));
      }
    }

    // keys and harp
    (players.syn || []).forEach((e) => {
      const tag = players.syn.length > 1 ? `Synth ${e.n}` : 'Synth';
      add('syn', tag + ' L', 'BSS DI', '', null, { di: true, ...spot(off(e.u, e.v, e.rot, -26, -12), [e.u, e.v]) });
      add('syn', tag + ' R', 'BSS DI', '', null, { di: true, stereo: true, ...spot(off(e.u, e.v, e.rot, -26, -12), [e.u, e.v]) });
    });
    if (have('pf')) {
      const e = players.pf[0];
      const piano = plan.list.find((x) => x.kind === 'item' && x.sec === 'pf');
      add('pf', 'Piano Hi', 'DPA 4099', 'Mag Mount', null, { clip: piano || e });
      add('pf', 'Piano Lo', 'DPA 4099', 'Mag Mount', null, { clip: piano || e });
    }
    (players.cel || []).forEach((e) => add('cel', 'Celeste', 'SM58', 'Short Boom', spot(off(e.u, e.v, e.rot, 24, 30), off(e.u, e.v, e.rot, 24))));
    (players.hp || []).forEach((e) => add('hp', players.hp.length > 1 ? `Harp ${e.n}` : 'Harp', 'DPA 4011', 'Short Boom', spot(off(e.u, e.v, e.rot, 30, -20), off(e.u, e.v, e.rot, 8))));

    // brass: principal alone, then pairs on two mics into one channel
    ['tpt', 'cnt', 'flug', 'thn', 'bar', 'euph', 'tbn', 'tba'].forEach((sec) => {
      if (!have(sec)) return;
      const l = players[sec];
      const name = SEC[sec][1];
      const stand = sec === 'thn' || sec === 'bar' || sec === 'euph' ? 'Short Boom' : 'Tall Boom';
      const mic = sec === 'tpt' || sec === 'tbn' || sec === 'tba' || sec === 'flug' ? 'SM58' : 'SM57';
      if (style === 'main' || (style === 'section' && sec !== 'tba')) return add(sec, SEC[sec][0], 'AKG 414', 'Tall Boom', inFront(l, 34));
      const groups = [l.slice(0, 1), ...range(Math.ceil((l.length - 1) / 2)).map((i) => l.slice(1 + i * 2, 3 + i * 2))];
      groups.filter((g) => g.length).forEach((g) => {
        const two = g.length > 1;
        const m = { sec, name: `${name} ${list2(g.map((e) => e.n))}`, mic: two ? mic + ' x2' : mic, stand: two ? stand + ' x2' : stand, ...inFront([g[0]], sec === 'tbn' ? 36 : sec === 'tba' ? 4 : 30, sec === 'tba' ? 20 : 0) };
        if (two) m.pair = inFront([g[1]], sec === 'tbn' ? 36 : sec === 'tba' ? 4 : 30, sec === 'tba' ? 20 : 0);
        if (l.length === 1) m.name = name;
        out.push(m);
      });
    });

    // percussion: one mic to a station, two to the timps
    plan.list.filter((e) => e.kind === 'item' && e.station && e.station !== 'timp').forEach((e) => {
      const bd = e.station === 'bd';
      const at = spot(off(e.u, e.v, e.rot, e.d / 2 + 12, bd ? 0 : e.w / 4), [e.u, e.v]);
      add('perc', bd ? 'Bass Drum' : `Perc ${e.no} ${e.name}`, bd ? 'M88' : 'SM57', bd ? 'Short Boom' : 'Tall Boom', at);
    });
    const timp = plan.list.find((e) => e.kind === 'item' && e.station === 'timp');
    if (timp) {
      [-1, 1].forEach((s) => add('timp', 'Timp ' + (s < 0 ? 'L' : 'R'), 'AKG 414', 'Tall Boom', spot(off(timp.u, timp.v, timp.rot, timp.d / 2 + 14, s * timp.w * 0.28), off(timp.u, timp.v, timp.rot, 0, s * timp.w * 0.2))));
    }

    // kit: the usual close mics, or a DI pair for an electronic one
    (players.kit || []).forEach((e) => {
      const at = (f, r) => spot(off(e.u, e.v, e.rot, f, r), [e.u, e.v]);
      add('kit', 'Kick', 'Beta 91A', '', null, { clip: e });
      add('kit', 'Snare', 'SM57', 'Clip', null, { clip: e });
      add('kit', 'Hi-hat', 'KSM137', 'Short Boom', at(8, -44));
      add('kit', 'Toms', 'e604', 'Clip', null, { clip: e });
      add('kit', 'OH L', 'KM184', 'Tall Boom', at(30, 40));
      add('kit', 'OH R', 'KM184', 'Tall Boom', at(30, -40));
    });

    // rhythm
    (players.gtr || []).forEach((e) => {
      const amp = plan.list.find((x) => x.amp && x.sec === 'gtr');
      if (amp) add('gtr', 'Guitar', 'SM57', 'Short Boom', spot(off(amp.u, amp.v, amp.rot, 18, 8), [amp.u, amp.v]));
      else add('gtr', 'Guitar', 'BSS DI', '', null, { di: true, ...spot(off(e.u, e.v, e.rot, -20), [e.u, e.v]) });
    });
    (players.bgtr || []).forEach((e) => add('bgtr', 'Bass DI', 'BSS DI', '', null, { di: true, ...spot(off(e.u, e.v, e.rot, -26, 14), [e.u, e.v]) }));
    if (have('db') && cfg.kind === 'bigband') {
      out.filter((m) => m.sec === 'db').forEach((m) => (m.name = 'Double bass'));
    }

    // choir: one mic to about six singers, in front and above
    if (have('ch')) {
      const l = players.ch.filter((e) => e.level === 'ch0');
      const k = Math.max(2, Math.round(players.ch.length / 6));
      const us = l.map((e) => e.u).sort((a, b) => a - b);
      const lo = us[0] - 8, hi = us[us.length - 1] + 8, v = l[0].v - 34;
      range(k).forEach((i) => {
        const u = lo + ((hi - lo) * (i + 0.5)) / k;
        add('ch', `Choir ${i + 1}`, 'KM184', 'Tall Stand', spot([u, v], [u, v + 60]));
      });
    }
    (players.solo || []).forEach((e) => add('solo', players.solo.length > 1 ? `Soloist ${e.n}` : 'Soloist', 'SM58', 'Tall RB', null, { clip: e }));

    // channel order
    out.forEach((m, i) => (m.i = i));
    out.sort((a, b) => ORDER.indexOf(a.sec) - ORDER.indexOf(b.sec) || a.i - b.i);
    out.forEach((m) => delete m.i);
    // "With microphones" unticked: only the DI lines are left to patch
    return (cfg.opt || {}).withMics === false ? out.filter((m) => m.di) : out;
  }

  /* ------------------------------------------------------------ patching */

  const BOX_COLOURS = ['#8b5a2b', '#d0312d', '#f07f1d', '#ffd21f', '#2e9e4f', '#1d8fd8', '#7d4cc2', '#8a8f96', '#d8d4cc', '#2a2a2e'];

  // violins, violas and cellos patch into boxes by the conductor (Mike)
  const STRINGS = { vn1: 1, vn2: 1, vn3: 1, va: 1, vc: 1 };

  // those boxes' lines: whole sections to a box where they fit, from the
  // violins' side across to the cellos'
  function centreBoxes(mics, size, at) {
    if (!mics.some((m) => STRINGS[m.sec])) return [];
    if (mics.length <= size) return [mics.slice()];
    const secs = new Map();
    mics.filter((m) => STRINGS[m.sec]).forEach((m) => secs.set(m.sec, [...(secs.get(m.sec) || []), m]));
    const side = (l) => sum(l.map((m) => Math.atan2(at(m).u, at(m).v))) / l.length;
    const out = [];
    // leave sockets for the conductor's mic and any main pair
    const cap = Math.max(size - mics.filter((m) => !STRINGS[m.sec]).length, Math.ceil(size / 2));
    [...secs.values()].sort((a, b) => side(a) - side(b)).forEach((l) => {
      for (let i = 0; i < l.length; i += size) {
        const part = l.slice(i, i + size), last = out[out.length - 1];
        if (last && last.length + part.length <= cap) last.push(...part);
        else out.push(part);
      }
    });
    // the conductor's mic and any main pair take spare sockets nearest the
    // middle; with none spare they patch with everyone else
    mics.filter((m) => !STRINGS[m.sec]).forEach((m) => {
      const gap = (l) => Math.abs(out.indexOf(l) - (out.length - 1) / 2);
      const room = out.filter((l) => l.length < size).sort((a, b) => gap(a) - gap(b))[0];
      if (room) room.push(m);
    });
    return out;
  }

  // distance from (px, py) to the line from a to b
  function segDist(px, py, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
  }

  // cables from a box by the conductor run out diagonally between the desks.
  // Each mic gets run = the turns from its box to it: the cheapest way out on
  // a grid round the podium, straight where it can be and clear of people
  function fanRuns(plan, boxes, at) {
    const inWay = plan.list.filter((e) => (e.kind === 'player' || e.kind === 'stand') && e.sec !== 'cond').map((e) => [e.u, e.v, e.kind === 'player' ? 13 : 8]);
    const lanes = {};
    boxes.filter((bx) => bx.centre).forEach((bx) => {
      bx.lines.forEach((m) => {
        const b = [bx.u, bx.v], p = [at(m).u, at(m).v];
        const near = inWay.filter(([u, v]) => Math.hypot(u - p[0], v - p[1]) > 6);
        // how much a straight piece of cable treads on people
        const trod = (q, r) => {
          const n = Math.max(1, Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / 5));
          let c = 0;
          for (let i = 1; i <= n; i++) {
            const x = q[0] + ((r[0] - q[0]) * i) / n, y = q[1] + ((r[1] - q[1]) * i) / n;
            near.forEach(([u, v, rr]) => {
              const d = 4 + rr - Math.hypot(x - u, y - v);
              if (d > 0) c += d * d;
            });
          }
          return (c * Math.hypot(r[0] - q[0], r[1] - q[1])) / n / 8;
        };
        const phi = Math.atan2(p[0], p[1]) * DEG;
        const first = Math.hypot(b[0], b[1]) + 14, last = Math.max(first, Math.hypot(p[0], p[1]) - 8);
        const steps = Math.max(1, Math.ceil((last - first) / 9));
        const radius = (i) => first + ((last - first) * i) / steps;
        const turn = range(61).map((j) => phi + (j - 30) * 1.5);
        let row = turn.map((t) => {
          const q = polar(first, t);
          return { c: trod(b, q) + Math.abs(t - phi) * 0.5, path: [q] };
        });
        for (let i = 1; i <= steps; i++) {
          const r = radius(i);
          row = turn.map((t, j) => {
            const q = polar(r, t);
            let best = null;
            for (let k = Math.max(0, j - 3); k <= Math.min(turn.length - 1, j + 3); k++) {
              const from = row[k].path[row[k].path.length - 1];
              const c = row[k].c + trod(from, q) + Math.hypot(q[0] - from[0], q[1] - from[1]) + (j - k) * (j - k) * 0.6;
              if (!best || c < best.c) best = { c, k };
            }
            return { c: best.c, path: [...row[best.k].path, q] };
          });
        }
        const end = row.map((e) => {
          const from = e.path[e.path.length - 1];
          return { e, c: e.c + trod(from, p) + Math.hypot(p[0] - from[0], p[1] - from[1]) };
        }).sort((x, y) => x.c - y.c)[0].e;
        // pull it straight wherever that treads on no one new
        const pts = [b, ...end.path, p];
        const run = [];
        for (let i = 0; i < pts.length - 1;) {
          let j = pts.length - 1, walked = 0;
          for (; j > i + 1; j--) {
            walked = 0;
            for (let k = i; k < j; k++) walked += trod(pts[k], pts[k + 1]);
            if (trod(pts[i], pts[j]) <= walked + 4) break;
          }
          if (j < pts.length - 1) run.push(pts[j]);
          i = j;
        }
        // cables leaving the same way lie side by side
        const way = run.length ? Math.round((Math.atan2(run[0][0], run[0][1]) * DEG) / 4) : null;
        if (way !== null) {
          const n = (lanes[way] = (lanes[way] || 0) + 1) - 1;
          const side = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 2.4;
          run.forEach((q) => {
            const a = Math.atan2(q[0], q[1]);
            q[0] += Math.cos(a) * side;
            q[1] -= Math.sin(a) * side;
          });
        }
        m.run = run;
      });
    });
  }

  // boxes of `size` lines by position, then racks of 56. Strings patch by the
  // conductor, percussion on its own boxes (and on the second rack of a big
  // show). Give the plan and each box is put on a clear patch of floor
  function patch(list, size = 12, plan = null) {
    const at = (m) => (m.clip ? m.clip : m);
    const back = (m) => m.sec === 'perc' || m.sec === 'timp' || m.sec === 'kit';
    const angle = (m) => Math.atan2(at(m).u, at(m).v + 60);
    list.forEach((m) => delete m.run);
    const front = list.filter((m) => !back(m));
    const strung = !!plan && front.some((m) => STRINGS[m.sec]);
    // a chamber group that fits one box has just the one, in the middle
    const mid = !strung ? [] : plan.kind === 'ens' && front.length <= size ? front : front.filter((m) => STRINGS[m.sec] || m.sec === 'cond' || m.sec === 'main');
    const boxes = centreBoxes(mid, size, at).map((lines) => ({ lines: lines.sort((a, b) => list.indexOf(a) - list.indexOf(b)), back: false, centre: true }));
    // a stray bass mic or two takes a spare socket there, not a box of its own
    const spare = front.filter((m) => !boxes.some((b) => b.lines.includes(m)));
    if (spare.length <= 3 && boxes.reduce((t, b) => t + size - b.lines.length, 0) >= spare.length) {
      const side = (l) => sum(l.map(angle)) / l.length;
      spare.forEach((m) => {
        const b = boxes.filter((x) => x.lines.length < size).sort((p, q) => Math.abs(side(p.lines) - angle(m)) - Math.abs(side(q.lines) - angle(m)))[0];
        b.lines.push(m);
        b.lines.sort((p, q) => list.indexOf(p) - list.indexOf(q));
      });
    }
    const centred = new Set(boxes.flatMap((b) => b.lines));
    const groups = [front.filter((m) => !centred.has(m)), list.filter(back)];
    groups.forEach((g) => {
      const sorted = g.slice().sort((a, b) => angle(a) - angle(b) || at(a).v - at(b).v);
      // as few boxes as hold them, filled evenly
      const k = Math.ceil(sorted.length / size);
      for (let i = 0; i < k; i++) {
        const lines = sorted.slice(Math.round((i * sorted.length) / k), Math.round(((i + 1) * sorted.length) / k));
        lines.sort((a, b) => list.indexOf(a) - list.indexOf(b));
        boxes.push({ lines, back: g === groups[1] });
      }
    });
    // a short last group joins the one before if it fits
    for (let i = boxes.length - 1; i > 0; i--) {
      const a = boxes[i - 1], b = boxes[i];
      if (a.back === b.back && !a.centre === !b.centre && a.lines.length + b.lines.length <= size) {
        a.lines.push(...b.lines);
        boxes.splice(i, 1);
      }
    }
    const total = list.length;
    let rack = 0, used = 0;
    boxes.forEach((bx, i) => {
      const split = total > 56 && bx.back && i && !boxes[i - 1].back;
      if (used && (used + bx.lines.length > 56 || split)) {
        rack++;
        used = 0;
      }
      used += bx.lines.length;
      bx.name = String.fromCharCode(65 + i);
      bx.colour = BOX_COLOURS[i % BOX_COLOURS.length];
      bx.rack = String.fromCharCode(65 + rack);
      bx.lines.forEach((m, k) => Object.assign(m, { box: i, socket: k + 1, rack: bx.rack }));
      if (bx.centre) return;
      // the box sits just behind the middle of its mics
      const us = bx.lines.map((m) => at(m).u), vs = bx.lines.map((m) => at(m).v);
      bx.u = sum(us) / us.length;
      bx.v = Math.max(...vs) + 22;
    });
    // the centre boxes go side by side, just upstage of the podium
    const mids = boxes.filter((b) => b.centre);
    const v0 = plan && plan.list.some((e) => e.sec === 'cond') ? 44 : 14;
    mids.forEach((b, i) => Object.assign(b, { u: (i - (mids.length - 1) / 2) * 26, v: v0 }));
    // keep boxes clear of the players and their kit, and of each other
    const taken = plan ? footprints(plan, 1) : [];
    list.forEach((m) => {
      if (m.clip || m.di) return;
      [m, m.pair].forEach((s) => s && taken.push(aabb(s.u, s.v, 14, 14, 0)));
    });
    boxes.forEach((b) => {
      [b.u, b.v] = clearSpot(taken, b.u, b.v, 22, 16);
      taken.push(aabb(b.u, b.v, 22, 16, 0));
    });
    if (plan) fanRuns(plan, boxes, at);
    return boxes;
  }

  /* ----------------------------------------------------------- lines list */

  // "SM58 x2" counts as two SM58s
  function tally(list) {
    const out = new Map();
    list.forEach((s) => {
      const m = String(s || '').trim().match(/^(.*?)(?:\s*[x×]\s*(\d+))?$/i);
      if (m && m[1]) out.set(m[1], (out.get(m[1]) || 0) + (+m[2] || 1));
    });
    return [...out];
  }

  /*
   * The lines list as sheets for SP.xlsxWrite, laid out like an engineer's:
   * a sheet to a rack (Ch, Patch, Desc, Mic, Stand and the mic and stand
   * totals), the outputs and a pull list.
   * rows: [{ name, mic, stand, rack, patch, colour }] in channel order;
   * outputs: [{ desc, patch }]; extras: [[item, quantity]]
   */
  function lineSheets(title, rows, outputs = [], extras = []) {
    const B = { box: true };
    const head = (v) => ({ v, b: true, box: true });
    const cell = (v, x = {}) => ({ v: v === undefined ? '' : v, ...B, ...x });
    const top = (rack) => [[{ v: 'Show', b: true }, title], [{ v: 'FOH Desk:', b: true }, null, rack ? 'Rack ' + rack : ''], [{ v: 'ID:', b: true }]];
    const racks = [...new Set(rows.map((r) => r.rack || 'A'))].sort();
    const sheets = racks.map((rack) => {
      const list = rows.filter((r) => (r.rack || 'A') === rack);
      const mics = tally(list.map((r) => r.mic));
      const stands = tally(list.map((r) => r.stand));
      const n = Math.max(list.length, mics.length, stands.length);
      const body = range(n).map((i) => {
        const r = list[i];
        const m = mics[i], s = stands[i];
        return [
          r ? cell(i + 1, { align: 'center' }) : null,
          r ? cell(r.patch || '', { align: 'center', fill: r.colour || '' }) : null,
          r ? cell(r.name) : null,
          r ? cell(r.mic) : null,
          r ? cell(r.stand) : null,
          m ? cell(m[0]) : null,
          m ? cell(m[1], { align: 'center' }) : null,
          s ? cell(s[0]) : null,
          s ? cell(s[1], { align: 'center' }) : null,
        ];
      });
      return {
        name: `Rack ${rack} Inputs`,
        widths: [6, 9, 26, 20, 18, 18, 6, 16, 6],
        rows: [...top(rack), ['Ch', 'Patch', 'Desc', 'Mic', 'Stand', 'Mic Totals', '', 'Stand Totals', ''].map(head), ...body],
      };
    });
    if (outputs.length) {
      const cards = [];
      for (let i = 0; i < Math.ceil(outputs.length / 8); i++) cards.push(i < 4 ? `Analogue ${i + 1}` : `AES ${i - 3}`);
      const body = [], merges = [];
      cards.forEach((card, c) => {
        const first = 5 + c * 8;
        merges.push(`A${first}:A${first + 7}`);
        range(8).forEach((k) => {
          const out = outputs[c * 8 + k];
          body.push([cell(k ? '' : card, { valign: 'center' }), cell(c < 4 ? c * 8 + k + 1 : (c - 4) * 8 + k + 1, { align: 'center' }), cell(out ? out.patch || '' : ''), cell(out ? out.desc : '')]);
        });
      });
      sheets.push({ name: 'Outputs', widths: [13, 8, 9, 30], rows: [...top('A'), ['Card', 'Output', 'Patch', 'Desc'].map(head), ...body], merges });
    }
    const pull = [...tally(rows.map((r) => r.mic)).map(([k, q]) => [k, q]), ...tally(rows.map((r) => r.stand)).map(([k, q]) => [k + ' stand', q]), ...extras];
    if (pull.length) sheets.push({ name: 'Pull List', widths: [32, 8], rows: [['Item', 'Qty'].map(head), ...pull.map(([k, q]) => [cell(k), cell(q, { align: 'center' })])] });
    return sheets;
  }

  /* -------------------------------------------------------- clear floor */

  // the floor each thing on the plan takes up (k shrinks it a little)
  const footprints = (plan, k) =>
    plan.list
      .filter((e) => e.kind !== 'riser' && !e.hotspot)
      .map((e) => {
        const [w, d] = e.kind === 'player' ? SIZE[e.pose] || [30, 30] : e.kind === 'stand' ? [18, 10] : [e.w, e.d];
        return aabb(e.u, e.v, w * k, d * k, e.rot);
      });

  // the nearest spot to (u, v) with room for w by d, trying upstage first
  function clearSpot(taken, u, v, w, d, ok = () => true) {
    for (let r = 0; r <= 150; r += 5) {
      for (let k = 0; k < (r ? 24 : 1); k++) {
        const a = ((k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI) / 12;
        const x = u + r * Math.sin(a), y = v + r * Math.cos(a);
        const b = { x1: x - w / 2, y1: y - d / 2, x2: x + w / 2, y2: y + d / 2 };
        if (ok(b) && !taken.some((q) => b.x1 < q.x2 && q.x1 < b.x2 && b.y1 < q.y2 && q.y1 < b.y2)) return [x, y];
      }
    }
    return [u, v];
  }

  /* -------------------------------------------------------- section names */

  // where to write each section's name: the nearest clear patch to its middle.
  // (Chamber groups are labelled player by player instead.)
  // keep: other things to write round, as [u, v, w, d] (stage boxes, mic stands)
  function labels(plan, keep = []) {
    if (!plan.opt.labels || plan.kind === 'ens') return [];
    const taken = footprints(plan, 0.75);
    keep.forEach(([u, v, w, d]) => taken.push(aabb(u, v, w, d, 0)));
    const by = {};
    // percussion stations are already named
    plan.list.forEach((e) => e.kind === 'player' && !['cond', 'perc', 'timp'].includes(e.sec) && (by[e.sec] = by[e.sec] || []).push(e));
    const B = plan.bounds;
    return Object.entries(by).map(([sec, l]) => {
      const text = SEC[sec][0];
      const w = text.length * 5.6 + 8, d = 15; // the white tag round the words
      const [u, v] = clearSpot(taken, sum(l.map((e) => e.u)) / l.length, sum(l.map((e) => e.v)) / l.length, w, d, (b) => b.x1 > B.minU - 4 && b.x2 < B.maxU + 4);
      taken.push(aabb(u, v, w, d, 0));
      return { sec, text, u, v, w, d };
    });
  }

  /* ------------------------------------------------------------- preview */

  const SHORT = { bd: 'BD', snare: 'SN', glock: 'GL', xylo: 'XY', cym: 'CY', chimes: 'BELLS', marimba: 'MAR', vibes: 'VIB', gong: 'GONG', table: 'TBL', timp: 'TIMP' };

  // a plain top-down sketch of a plan, for the builder window
  function preview(plan, stage, opts = {}) {
    const o = plan.opt;
    const f = fit(plan.bounds, stage);
    const W = Math.max(stage.w, f.needW), D = Math.max(stage.d, f.needD);
    const at = fit(plan.bounds, { w: W, d: D });
    const x = (u) => at.cx + u, y = (v) => at.cy - v;
    const r1 = (v) => Math.round(v * 10) / 10;
    const ink = opts.ink || '#222';
    const paper = opts.paper || '#fff';
    const colour = (sec) => (o.colours ? SEC[sec] ? SEC[sec][2] : '#555' : '#555');
    const rect = (cx, cy, w, d, rot, attrs) => `<rect x="${r1(cx - w / 2)}" y="${r1(cy - d / 2)}" width="${r1(w)}" height="${r1(d)}" transform="rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})" ${attrs}/>`;
    const text = (tx, ty, t, size, attrs = '') => `<text x="${r1(tx)}" y="${r1(ty)}" font-family="Helvetica,Arial,sans-serif" font-size="${r1(size)}" text-anchor="middle" dominant-baseline="central" ${attrs}>${t}</text>`;
    const fs = Math.max(9, W / 56);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 ${r1(W + 12)} ${r1(D + 12 + fs * 1.6)}" preserveAspectRatio="xMidYMid meet">`;
    s += `<rect x="0" y="0" width="${W}" height="${D}" fill="${paper}" stroke="${ink}" stroke-width="2"/>`;
    if (W > stage.w + 1 || D > stage.d + 1) s += `<rect x="${r1((W - stage.w) / 2)}" y="0" width="${stage.w}" height="${stage.d}" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="10 8"/>`;
    plan.list.forEach((e) => {
      if (e.kind === 'riser') s += rect(x(e.u), y(e.v), e.w, e.d, e.rot, 'fill="#8884" stroke="#777" stroke-width="1.5"');
    });
    (opts.boxes || []).forEach((b) => b.lines.forEach((m) => {
      if (!m.run) return;
      const p = m.clip || m;
      const pts = [[p.u, p.v], ...m.run.slice().reverse(), [b.u, b.v]].map(([u, v]) => `${r1(x(u))},${r1(y(v))}`);
      s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${b.colour}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }));
    plan.list.forEach((e) => {
      if (e.kind === 'stand') {
        if (!o.stands) return;
        const [ax, ay] = off(e.u, e.v, e.rot, 0, -9), [bx, by] = off(e.u, e.v, e.rot, 0, 9);
        s += `<line x1="${r1(x(ax))}" y1="${r1(y(ay))}" x2="${r1(x(bx))}" y2="${r1(y(by))}" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
      } else if (e.kind === 'item') {
        if (e.hotspot) return;
        s += rect(x(e.u), y(e.v), e.w, e.d, e.rot, `fill="${paper}" stroke="${colour(e.sec)}" stroke-width="3" rx="4"`);
        const label = e.station ? SHORT[e.station] : e.sec === 'pf' ? 'PF' : e.sec === 'cel' ? 'CEL' : e.amp ? 'AMP' : '';
        if (label) s += text(x(e.u), y(e.v), label, fs * 0.8, `fill="${ink}"`);
      }
    });
    plan.list.forEach((e) => {
      if (e.kind !== 'player') return;
      const c = colour(e.sec);
      const cx = x(e.u), cy = y(e.v);
      if (o.chairs && e.stance === 'sit') s += rect(cx, cy, 17, 17, e.rot, `fill="${c}" fill-opacity="0.28" stroke="${c}" stroke-width="1.5" rx="3"`);
      // a harp and a synth come with their player
      if (e.sec === 'hp' || e.sec === 'syn') {
        const [ix, iy] = off(e.u, e.v, e.rot, 14, e.sec === 'hp' ? -6 : 0);
        s += rect(x(ix), y(iy), e.sec === 'hp' ? 10 : 44, e.sec === 'hp' ? 34 : 12, e.rot, `fill="${paper}" stroke="${c}" stroke-width="3" rx="3"`);
      }
      if (!o.players && e.sec !== 'cond') return;
      const [hx, hy] = off(e.u, e.v, e.rot, 9);
      s += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${e.sec === 'kit' ? 18 : 9.5}" fill="${c}"/>`;
      s += `<circle cx="${r1(x(hx))}" cy="${r1(y(hy))}" r="3.5" fill="${c}"/>`;
    });
    if (o.labels) {
      const bold = `fill="${ink}" font-weight="700" stroke="${paper}" stroke-width="${r1(fs / 4)}" paint-order="stroke"`;
      if (plan.kind === 'ens') plan.list.forEach((e) => e.kind === 'player' && e.sec !== 'cond' && (s += text(x(e.u), y(e.v) - 17, SEC[e.sec][1], fs * 0.85, bold)));
      labels(plan, (opts.boxes || []).map((b) => [b.u, b.v, 22, 16])).forEach((l) => (s += text(x(l.u), y(l.v), l.text, fs, bold)));
    }
    (opts.mics || []).forEach((m) => {
      if (m.u === undefined) return;
      s += `<circle cx="${r1(x(m.u))}" cy="${r1(y(m.v))}" r="4" fill="none" stroke="${ink}" stroke-width="2"/>`;
    });
    (opts.boxes || []).forEach((b) => (s += rect(x(b.u), y(b.v), 20, 14, 0, `fill="${b.colour}" stroke="${ink}" stroke-width="1.5"`) + text(x(b.u), y(b.v), b.name, 11, 'fill="#fff" font-weight="700"')));
    s += text(W / 2, D + fs, 'AUDIENCE', fs, `fill="${ink}" opacity="0.6" letter-spacing="3"`);
    return s + '</svg>';
  }

  SP.orch = {
    SEC, ORDER, PRESETS, DEFAULTS, ORDERS, STAND, HEAD, BOX_COLOURS, SIZE,
    fromPreset, parseLine, formatLine, headcount, layout, fit, lookFor, mics, patch, labels, preview, lineSheets, tally,
    faceTo, off, fwd, rgt,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SP.orch;
})(typeof window !== 'undefined' ? window : globalThis);
