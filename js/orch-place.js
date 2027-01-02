/*
 * Puts an orchestra designed in the builder (orch-plan.js, orch-ui.js) on the
 * plot: players or chairs, music stands, instruments, risers, conductor, mics,
 * stage boxes, the channel list and the Y split. Everything it makes carries
 * the ensemble's id (`orch`), so the whole lot can be picked, rebuilt or taken
 * away as one.
 *
 * SP.orchPlace(app) is given the app's own helpers, and returns the actions.
 */
(function () {
  'use strict';
  const SP = window.SP;
  const O = SP.orch;
  if (!O) return;

  const RAD = Math.PI / 180;
  const PATCH_STEP = [24, 32, 48, 56, 64, 72, 96];

  SP.orchPlace = (app) => {
    const S = () => app.state;
    const of = (oid) => S().items.filter((i) => i.orch && i.orch.id === oid);
    const fmt = (v) => app.inUnits('stage', () => app.fmtLen(v));

    // make the stage bigger in 2 ft (or half metre) steps, keeping what is already on it where
    // it was: centred across, and the front half still at the front
    function grow(plan) {
      const s = S().stage;
      if (O.fit(plan.bounds, s).fits) return null;
      const f = O.fit(plan.bounds, { w: s.w, d: s.d });
      const step = app.metric() ? 39.3701 / 2 : 24;
      const w = Math.max(s.w, Math.ceil(f.needW / step - 0.001) * step);
      const d = Math.max(s.d, Math.ceil(f.needD / step - 0.001) * step);
      const dx = (w - s.w) / 2, dy = d - s.d, mid = s.d / 2;
      const move = (p) => {
        p.x += dx;
        if (p.y > mid) p.y += dy;
      };
      S().items.forEach((it) => {
        const was = it.y;
        move(it);
        if (it.orch && it.orch.home) it.orch.home = [it.orch.home[0] + dx, it.orch.home[1] + (was > mid ? dy : 0)];
      });
      app.eng().boxes.forEach((b) => {
        move(b);
        if (b.via) move(b.via);
      });
      (S().worlds || []).forEach(move);
      const dw = w - s.w;
      if (s.wUp) s.wUp += dw;
      if (s.wDown) s.wDown += dw;
      s.w = w;
      s.d = d;
      return { w, d };
    }

    function build(cfg, oid, risersOnly) {
      const state = S();
      const plan = O.layout({ ...cfg, metric: app.metric(), ...(risersOnly ? { opt: { ...cfg.opt, risers: true } } : {}) });
      const o = plan.opt;
      const grown = o.grow === false ? null : grow(plan);
      const stage = state.stage;
      const f = O.fit(plan.bounds, stage);
      const at = (u, v) => ({ x: f.cx + u, y: f.cy - v });

      // add an item and take back the channels and mixes it brings: the builder writes its own
      const make = (ref, over, keepMix) => {
        const nc = state.channels.length, nm = state.mixes.length;
        const it = app.makeItem(ref, 0, 0, over);
        state.channels.length = nc;
        if (!keepMix) state.mixes.length = nm;
        it.orch = { id: oid };
        return it;
      };
      // put an item's own spot (its seat, or its middle) at (u, v) turned to rot
      const place = (it, u, v, rot, a = { x: 0, z: 0 }) => {
        const t = at(u, v);
        const c = Math.cos(rot * RAD), s = Math.sin(rot * RAD);
        it.rot = rot;
        it.x = Math.round((t.x - (a.x * c - a.z * s)) * 10) / 10;
        it.y = Math.round((t.y - (a.x * s + a.z * c)) * 10) / 10;
        it.orch.home = [it.x, it.y];
        return it;
      };
      // size an item from what its model really comes out as, and find its spot
      const fitted = (it) => {
        const m = SP.models && SP.models.measure && SP.models.measure(app.getDef(it.ref), it);
        if (!m) return { x: 0, z: 0 };
        it.w = Math.max(4, Math.ceil(m.w));
        it.d = Math.max(4, Math.ceil(m.d));
        return m.anchor;
      };
      const tag = (it, e, grp) => {
        Object.assign(it.orch, { sec: e.sec, n: e.n, desk: e.desk });
        if (grp || e.grp) it.group = oid + '-' + (grp || e.grp);
        return it;
      };

      const itemOf = new Map(); // plan entry -> the item that stands for it
      const chairFor = (e, u, v, rot) => {
        const it = make('chair', { showLabel: false });
        if (o.colours && O.SEC[e.sec]) it.mo = { color: parseInt(O.SEC[e.sec][2].slice(1), 16) };
        return tag(place(it, u, v, rot), e);
      };

      plan.list.forEach((e) => {
        if (e.kind === 'riser') {
          const it = make(e.ref, { w: e.w, d: e.d, h: e.h, autoStack: false, showLabel: false });
          tag(place(it, e.u, e.v, e.rot), { sec: 'riser' }, 'riser-' + e.level);
          return;
        }
        if (risersOnly) return;
        if (e.kind === 'stand') {
          if (!o.stands) return;
          const it = make(o.lamps ? 'g-music-stand-with-lamp' : 'music-stand', { showLabel: false });
          if (e.score) it.w = 26;
          tag(place(it, e.u, e.v, e.rot), e);
          return;
        }
        if (e.kind === 'item') {
          const over = { showLabel: false };
          if (e.station === 'timp') Object.assign(over, { w: e.w, mo: e.mo });
          if (e.hotspot) over.label = 'Conductor hotspot';
          const it = make(e.ref, over, !!e.hotspot);
          if (e.hotspot) state.mixes.forEach((m) => m.itemId === it.id && (m.name = 'Conductor hotspot'));
          itemOf.set(e, tag(place(it, e.u, e.v, e.rot), e));
          return;
        }
        // a player
        const sec = e.sec;
        const cond = sec === 'cond';
        if (o.players) {
          const look = O.lookFor(sec, e.n, e.pose);
          const mo = { ...look, inst: e.pose, stance: e.stance, orch: true };
          // no microphones: a soloist holds none
          if (o.withMics === false || o.mics === 'none') mo.noMic = true;
          if (o.colours && e.stance === 'sit') mo.chairCol = O.SEC[sec][2];
          if (sec === 'cnt' || sec === 'flug') mo.brass = 'cornet';
          // a sax section: two altos, two tenors and a baritone (four: one tenor)
          if (sec === 'sax') {
            const total = plan.list.filter((p) => p.kind === 'player' && p.sec === 'sax').length;
            const kind = (total === 4 ? ['', '', 'tenor', 'bari'] : ['', '', 'tenor', 'tenor', 'bari'])[(e.n - 1) % (total === 4 ? 4 : 5)];
            if (kind) mo.sax = kind;
          }
          const sz = SP.performers.size(SP.performers.resolve(mo));
          const it = make('orch-player', { label: O.SEC[sec][1] + (plan.kind !== 'ens' && !cond && e.n ? ' ' + e.n : ''), showLabel: plan.kind === 'ens' && !!o.labels, mo, w: sz.w, d: sz.d, h: sz.h });
          itemOf.set(e, tag(place(it, e.u, e.v, e.rot, fitted(it)), e));
          return;
        }
        if (cond) {
          const pod = make('orch-podium', { showLabel: false });
          itemOf.set(e, tag(place(pod, e.u, e.v, e.rot), e));
          return;
        }
        // instruments that stay put without their players
        if (sec === 'kit') {
          const kit = make('kit-5', { showLabel: false });
          itemOf.set(e, tag(place(kit, e.u, e.v, e.rot), e));
          return;
        }
        if (sec === 'hp') {
          const [hu, hv] = O.off(e.u, e.v, e.rot, 10, 12);
          itemOf.set(e, tag(place(make('harp', { showLabel: false }), hu, hv, e.rot), e));
        }
        if (sec === 'syn') {
          const [ku, kv] = O.off(e.u, e.v, e.rot, 20);
          itemOf.set(e, tag(place(make('synth-61', { showLabel: false }), ku, kv, e.rot + 180), e));
        }
        if (o.chairs && e.stance === 'sit') {
          const c = chairFor(e, e.u, e.v, e.rot);
          if (!itemOf.has(e)) itemOf.set(e, c);
        }
      });

      // risers lie under everything else, so decks go before the rest of the gear
      const under = (i) => {
        const d = app.getDef(i.ref);
        return !!(d.stage || d.art === 'riser' || d.art === 'drummat' || d.art === 'rug' || i.ref === 'area');
      };
      const decks = state.items.filter((i) => i.orch && i.orch.id === oid && i.orch.sec === 'riser');
      state.items = state.items.filter((i) => !decks.includes(i));
      const first = state.items.findIndex((i) => !under(i));
      state.items.splice(first < 0 ? state.items.length : first, 0, ...decks);

      const count = { players: 0, mics: 0, boxes: 0 };
      if (!risersOnly) {
        count.players = plan.list.filter((e) => e.kind === 'player' && e.sec !== 'cond').length;
        const lines = patchUp(plan, cfg, oid, itemOf, make, place, tag, at);
        count.mics = lines.mics;
        count.boxes = lines.boxes;
        count.leads = lines.leads;
        // section names last, so they lie on top of everything, clear of the
        // boxes, the stand bases and the channel numbers (left of each item)
        const numbers = state.channels
          .filter((c) => c.orch === oid && c.itemId)
          .map((c) => state.items.find((i) => i.id === c.itemId))
          .filter(Boolean)
          .map((i) => {
            const hw = (i.w * Math.abs(Math.cos(i.rot * RAD)) + i.d * Math.abs(Math.sin(i.rot * RAD))) / 2;
            return [i.x - hw - 11 - f.cx, f.cy - i.y, 22, 12];
          });
        O.labels(plan, [...lines.keep, ...numbers]).forEach((l) => {
          const it = make('text', { o: { text: l.text, chip: true }, label: l.text, w: Math.ceil(l.text.length * 5.7), d: 11, showLabel: false });
          tag(place(it, l.u, l.v, 0), { sec: l.sec });
        });
      }
      state.orchestras = { ...(state.orchestras || {}), [oid]: { cfg: app.clone(cfg), name: risersOnly ? 'Orchestral risers' : cfg.name, risersOnly: !!risersOnly, leads: count.leads || 0 } };
      return { count, grown };
    }

    // mics on stands, the channel list, stage boxes and the Y split
    function patchUp(plan, cfg, oid, itemOf, make, place, tag, at) {
      const state = S();
      const o = plan.opt;
      const mics = O.mics(plan, cfg);
      const boxes = o.boxSize ? O.patch(mics, o.boxSize, plan) : [];
      const e = app.eng();
      const boxIds = boxes.map((b) => {
        let k = 0, name = 'A';
        while (e.boxes.some((x) => x.name === name)) name = String.fromCharCode(65 + ++k);
        const p = at(b.u, b.v);
        const box = { id: app.uid('sb'), name, ch: o.boxSize, x: Math.min(state.stage.w - 10, Math.max(10, p.x)), y: Math.max(7, p.y), colour: b.colour, link: true, orch: oid, rack: b.rack };
        e.boxes.push(box);
        return box.id;
      });
      // an orchestra's lines fan out between the desks, so its runs show
      if (boxes.length) { e.show = true; e.runs = true; }

      const standFor = (m, spot, i) => {
        const s = O.STAND[String(m.stand).replace(/\s*x\d+$/i, '')];
        if (!s) return null;
        // instrument mics look down at what they pick up; the conductor's points at them
        const mo = { base: s.base, boom: s.boom, reach: s.reach, mic: O.HEAD[String(m.mic).replace(/\s*x\d+$/i, '')] || 'dyn' };
        if (m.sec !== 'cond') mo.aim = s.h >= 60 ? -0.55 : -0.25;
        const it = make('orch-mic', { label: m.name, showLabel: false, mo, w: 22, d: 2 * s.reach + 14, h: s.h });
        const a = SP.models && SP.models.measure && SP.models.measure(app.getDef('orch-mic'), it);
        place(it, spot.u, spot.v, spot.rot, a ? a.anchor : undefined);
        // the two stands of a pair on one line move together
        return tag(it, { sec: m.sec }, m.pair ? 'mic' + i : undefined);
      };

      mics.forEach((m, i) => {
        let itemId = null;
        if (m.clip) itemId = (itemOf.get(m.clip) || {}).id || null;
        else if (m.di) {
          const it = make('di', { label: m.name, showLabel: false });
          place(it, m.u + (m.stereo ? 6 : 0), m.v, m.rot);
          tag(it, { sec: m.sec });
          itemId = it.id;
        } else {
          const it = standFor(m, m, i);
          if (it) itemId = it.id;
          if (m.pair) standFor(m, m.pair, i);
        }
        const sec = O.SEC[m.sec];
        // a string line's run between the desks, with where its box and mic were
        let run = null;
        const item = m.run && state.items.find((i) => i.id === itemId), box = item && e.boxes.find((b) => b.id === boxIds[m.box]);
        if (box) {
          const tenth = (v) => Math.round(v * 10) / 10;
          run = { box: [box.x, box.y], src: [item.x, item.y], via: m.run.map(([u, v]) => at(u, v)).map((p) => [tenth(p.x), tenth(p.y)]) };
        }
        state.channels.push({
          id: app.uid('c'),
          itemId,
          name: m.name,
          mic: m.mic,
          stand: m.stand,
          notes: '',
          group: sec ? sec[0] : 'Main',
          colour: o.colours && sec ? sec[2] : null,
          orch: oid,
          box: m.box === undefined ? null : boxIds[m.box],
          socket: m.socket || null,
          rack: m.rack || null,
          ...(run ? { run } : {}),
        });
      });

      // the Y split: a patch bay in the rack, or just the count of Y leads
      const dests = (o.splitTo || []).length;
      let leads = 0;
      if (o.split === 'rack' && mics.length && dests > 1) {
        const split = Math.min(4, dests), ways = PATCH_STEP.find((n) => n >= mics.length) || 96;
        let pb = app.patchItem();
        if (!pb) {
          const def = app.getDef('patch-split');
          pb = make('patch-split', {});
          place(pb, 0, 0, 0);
          pb.x = def.w / 2 + 6;
          pb.y = def.d / 2 + 6;
          pb.orch.home = [pb.x, pb.y];
          app.applyPatch(pb, { ways, split, kind: 'iso', to: o.splitTo.slice(0, split) });
        } else if (!pb.rack && pb.patch.ways < ways) app.applyPatch(pb, { ...pb.patch, ways });
      } else if (o.split === 'leads' && dests > 1) leads = mics.length * (dests - 1);
      // where the boxes and stand bases are, for the section names to keep off
      const keep = [...boxes.map((b) => [b.u, b.v, 22, 16]), ...mics.filter((m) => !m.clip && !m.di).map((m) => [m.u, m.v, 10, 10])];
      return { mics: mics.length, boxes: boxes.length, leads, keep };
    }

    // take an orchestra off the plot, with its channels, boxes and stands
    function remove(oid) {
      const state = S();
      app.removeItems(of(oid).map((i) => i.id));
      state.channels = state.channels.filter((c) => c.orch !== oid);
      const e = app.eng();
      const gone = new Set(e.boxes.filter((b) => b.orch === oid).map((b) => b.id));
      e.boxes = e.boxes.filter((b) => !gone.has(b.id));
      state.channels.forEach((c) => gone.has(c.box) && (c.box = null));
      if (state.orchestras) delete state.orchestras[oid];
    }

    const moved = (oid) => of(oid).some((i) => i.orch.home && Math.hypot(i.x - i.orch.home[0], i.y - i.orch.home[1]) > 0.5);

    // build it, after letting the dialog close and a "working" note paint
    function run(cfg, oid, risersOnly) {
      app.toast(risersOnly ? 'Adding the risers…' : 'Setting out the orchestra…');
      requestAnimationFrame(() => setTimeout(() => {
        const rebuild = oid && S().orchestras && S().orchestras[oid];
        if (rebuild) remove(oid);
        const id = oid || app.uid('or');
        const { count, grown } = build(cfg, id, risersOnly);
        app.clearSelection();
        app.commit();
        app.fitView();
        const bits = [];
        if (!risersOnly) {
          if (count.players) bits.push(cfg.opt.players ? `${count.players} players` : `${count.players} places, no people`);
          if (count.mics) bits.push(`${count.mics} channels${count.boxes ? ` on ${count.boxes} Stage Box${count.boxes > 1 ? 'es' : ''}` : ''}`);
          if (count.leads) bits.push(`${count.leads} Y leads needed`);
        }
        app.toast(`${risersOnly ? 'Added the risers' : (rebuild ? 'Rebuilt ' : 'Added ') + (cfg.name || 'the orchestra')}${bits.length ? ': ' + bits.join(', ') : ''}.${grown ? ` Stage made ${fmt(grown.w)} × ${fmt(grown.d)} to fit it.` : ''}`);
      }, 30));
    }

    // the builder window: a new one, or (with an id) the one already on the plot
    function open(opts = {}) {
      if (!SP.orchUI) return;
      // players are sized from their models, so their data has to be in first
      if (!SP.peopleData) return void SP.models.loadPeople().then(() => open(opts), () => {});
      const was = opts.oid && (S().orchestras || {})[opts.oid];
      const stage = S().stage;
      SP.orchUI.open({
        cfg: was ? app.clone(was.cfg) : null,
        preset: opts.preset,
        tab: opts.tab,
        editing: !!was,
        stage: { w: stage.w, d: stage.d },
        metric: app.metric(),
        fmt,
        onDone: (cfg, how = {}) => {
          if (how.risersOnly) return run(cfg, null, true);
          if (!was) return run(cfg, null, false);
          const go = () => run(cfg, opts.oid, was.risersOnly);
          if (moved(opts.oid)) app.areYouSure('Rebuild it? Players, stands and mics you have moved go back to their new places.', go);
          else go();
        },
      });
    }

    // the rows of the lines list: every channel with its patch from the cable plan
    function lines() {
      const state = S();
      const cp = app.cablePlan();
      const patchOf = new Map(cp.inputs.map((r) => [r.c.id, r]));
      return state.channels.map((c) => {
        const r = patchOf.get(c.id);
        const box = r && r.box;
        const patch = box ? box.name + (/^[A-Z]{1,2}$/.test(box.name) ? '' : '-') + r.patch : '';
        return { name: c.name, mic: c.mic, stand: c.stand, patch, colour: box && box.colour ? box.colour : c.colour || '', rack: c.rack || 'A' };
      });
    }

    function downloadLines() {
      const state = S();
      const rows = lines();
      if (!rows.length) return app.toast('There are no channels to list yet.');
      const outputs = state.mixes.map((m) => ({ desc: m.name }));
      const extras = [];
      const boxes = app.eng().boxes;
      const sizes = {};
      boxes.forEach((b) => (sizes[b.ch] = (sizes[b.ch] || 0) + 1));
      Object.entries(sizes).forEach(([ch, n]) => extras.push([`${ch}-way Stage Box`, n]));
      const leads = Object.values(state.orchestras || {}).reduce((t, x) => t + (x.leads || 0), 0);
      if (leads) extras.push(['XLR Y-split lead', leads]);
      const title = state.title || (state.info && state.info.band) || 'Lines list';
      const data = SP.xlsxWrite(O.lineSheets(title, rows, outputs, extras));
      app.download(data, app.fileBase('Lines List') + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    }

    return { open, remove, build, lines, downloadLines, of };
  };
})();
