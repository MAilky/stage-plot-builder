/*
 * The orchestra builder window: pick an orchestra, band or ensemble, change
 * the line-up, seating, risers and mics, watch it in the sketch, then hand
 * the settings back to the app to put on the stage (SP.orchUI.open).
 */
(function () {
  const O = window.SP && window.SP.orch;
  if (!O) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clone = (x) => JSON.parse(JSON.stringify(x));

  const GROUPS = [
    ['Strings', [['vn1', '1st violins'], ['vn2', '2nd violins'], ['vn3', '3rd violins'], ['va', 'Violas'], ['vc', 'Cellos'], ['db', 'Double basses']]],
    ['Woodwind', [['fl', 'Flutes'], ['ob', 'Oboes'], ['cl', 'Clarinets'], ['bn', 'Bassoons'], ['sax', 'Saxophones']]],
    ['Brass', [['hn', 'French horns'], ['tpt', 'Trumpets'], ['cnt', 'Cornets'], ['flug', 'Flugelhorn'], ['thn', 'Tenor horns'], ['bar', 'Baritones'], ['euph', 'Euphoniums'], ['tbn', 'Trombones'], ['tba', 'Tubas']]],
    ['Percussion and rhythm', [['timp', 'Timpani (drums)'], ['perc', 'Percussionists'], ['kit', 'Drum kit'], ['gtr', 'Guitar'], ['bgtr', 'Bass guitar']]],
    ['Keys and voices', [['hp', 'Harps'], ['pf', 'Piano'], ['cel', 'Celesta'], ['syn', 'Synths'], ['ch', 'Choir singers'], ['solo', 'Soloists']]],
  ];
  const MAX = { vn1: 24, vn2: 24, vn3: 16, va: 18, vc: 16, db: 12, timp: 5, kit: 1, gtr: 1, bgtr: 1, pf: 1, cel: 1, hp: 4, syn: 4, ch: 80, solo: 6, cnt: 12, sax: 8, perc: 10 };
  const BRASS_BAND = ['cnt', 'flug', 'thn', 'bar', 'euph'];
  const ORDER_NAMES = [['standard', '1sts, 2nds, violas, cellos'], ['violasOut', '1sts, 2nds, cellos, violas'], ['antiphonal', '2nd violins opposite the 1sts']];
  const BRASS_NAMES = [['behind', 'Behind the woodwinds (concert)'], ['side', 'Turned in at stage left (studio)']];
  const MIC_NAMES = [['close', 'Close mics (a mic to each desk)'], ['section', 'Section mics'], ['main', 'Main array and spot mics'], ['none', 'No mics']];
  const SPLIT_NAMES = [['none', 'No split'], ['rack', 'Split rack (patch bay)'], ['leads', 'Y-split leads']];
  const DESTS = ['Front of house', 'Monitors', 'Broadcast', 'Recording'];
  const HEIGHTS = [0, 8, 12, 16, 24, 32, 40];
  const RISE = [['ww', 'Woodwinds, back row'], ['br1', 'Brass, front row'], ['br2', 'Brass, back row'], ['perc', 'Percussion and timpani'], ['choir', 'Choir, each step']];

  let cfg = null, ctx = null, tab = 'line', drawn = 0;

  const opt = (list, cur) => list.map(([v, n]) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const presetOptions = () => {
    const groups = [...new Set(O.PRESETS.map((p) => p.group))];
    return groups.map((g) => `<optgroup label="${esc(g)}">${O.PRESETS.filter((p) => p.group === g).map((p) => `<option value="${p.id}"${cfg.preset === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('');
  };
  const check = (key, label, on, disabled) => `<label class="check"><input type="checkbox" data-opt="${key}" ${on ? 'checked' : ''} ${disabled ? 'disabled' : ''}/> ${label}</label>`;

  function stepper([key, label]) {
    const v = cfg.n[key] || 0;
    return `<div class="oc-step${v ? '' : ' zero'}"><span>${label}</span><span class="oc-num"><button type="button" data-step="${key}" data-d="-1" aria-label="Fewer ${label}">−</button><input type="number" min="0" max="${MAX[key] || 12}" data-n="${key}" value="${v}" inputmode="numeric" aria-label="${label}"/><button type="button" data-step="${key}" data-d="1" aria-label="More ${label}">+</button></span></div>`;
  }

  function lineTab() {
    const brassBand = cfg.kind === 'brassband';
    const groups = GROUPS.map(([name, list]) => {
      const shown = list.filter(([k]) => !BRASS_BAND.includes(k) || brassBand || cfg.n[k]);
      return `<h4>${name}</h4><div class="oc-steps">${shown.map(stepper).join('')}</div>`;
    }).join('');
    const orch = cfg.kind === 'orch';
    return `<label class="fld oc-line"><span class="lbl">Instrumentation (type or paste it)</span><input type="text" id="ocLine" value="${esc(O.formatLine(cfg.n))}" spellcheck="false"/></label>
      ${orch ? `<div class="row"><label class="fld"><span class="lbl">String seating</span><select data-opt="order">${opt(ORDER_NAMES, cfg.opt.order)}</select></label>
      <label class="fld"><span class="lbl">Brass</span><select data-opt="brass">${opt(BRASS_NAMES, cfg.opt.brass)}</select></label></div>` : ''}
      ${groups}`;
  }

  function stageTab() {
    const o = cfg.opt;
    return `<h4>On the stage</h4>
      <div class="oc-checks">
      ${check('chairs', 'Chairs', o.chairs || o.players, o.players)}
      ${check('stands', 'Music stands', o.stands)}
      ${check('lamps', 'Stand lights', o.lamps, !o.stands)}
      ${cfg.kind === 'ens' ? '' : check('conductor', o.players ? 'Conductor and podium' : 'Conductor’s podium', o.conductor)}
      ${cfg.kind === 'ens' ? '' : check('hotspot', 'Conductor’s monitor', o.hotspot, !o.conductor)}
      ${check('labels', 'Section names', o.labels)}
      ${check('colours', 'Section colours', o.colours)}
      </div>
      <h4>Orchestral risers</h4>
      ${check('risers', 'Add orchestral risers', o.risers)}
      <div class="oc-risers">${RISE.map(([k, name]) => `<label class="fld"><span class="lbl">${name}</span><select data-ht="${k}" ${o.risers ? '' : 'disabled'}>${opt(HEIGHTS.map((h) => [h, h ? ctx.fmt(h).replace(/^0' ?/, '') : 'On the floor']), o.ht[k])}</select></label>`).join('')}</div>
      <h4>Stage size</h4>
      ${check('grow', 'Make the stage bigger if the orchestra needs it', o.grow !== false)}`;
  }

  function micsTab() {
    const o = cfg.opt;
    const off = o.mics === 'none';
    const unticked = o.withMics === false;
    return `<div class="row one"><label class="fld"><span class="lbl">Mic plan</span><select data-opt="mics" ${unticked ? 'disabled' : ''}>${opt(MIC_NAMES, o.mics)}</select></label></div>
      <div class="row"><label class="fld"><span class="lbl">Stage boxes</span><select data-opt="boxSize" ${off ? 'disabled' : ''}>${opt([[0, 'None'], [8, '8-way'], [12, '12-way'], [16, '16-way']], o.boxSize)}</select></label>
      <label class="fld"><span class="lbl">Y-split</span><select data-opt="split" ${off ? 'disabled' : ''}>${opt(SPLIT_NAMES, o.split)}</select></label></div>
      ${o.split !== 'none' && !off ? `<div class="oc-checks">${DESTS.map((d) => `<label class="check"><input type="checkbox" data-dest="${d}" ${o.splitTo.includes(d) ? 'checked' : ''}/> ${d}</label>`).join('')}</div>` : ''}
      ${off ? '' : check('local', 'Playback lines at FOH (DX, FX, MFX, track drums, click)', o.local)}
      <p class="muted" style="font-size:12px">${unticked ? '“With microphones” is unticked, so there are no mics or mic stands and only DI lines are patched.' : 'Violins, violas and cellos patch into boxes by the conductor, their cables running out between the desks. The mics, stands and boxes land on the plan and every line goes on the channel list, ready to change. The lines list downloads as a spreadsheet from the Channel list panel.'}</p>`;
  }

  function draw() {
    $('ocForm').innerHTML = `<div class="row one"><label class="fld"><span class="lbl">Start from</span><select id="ocPreset">${presetOptions()}</select></label></div>
      <div class="oc-people">${check('players', 'With performers / models', cfg.opt.players)}<span>${cfg.opt.players ? 'Untick for the set-up without people' : 'No performers: seating, stands and big instruments'}</span></div>
      <div class="oc-people">${check('withMics', 'With microphones', cfg.opt.withMics !== false)}<span>${cfg.opt.withMics !== false ? '' : 'No mics or mic stands'}</span></div>
      <div class="oc-tabs" role="tablist">${[['line', 'Line-up'], ['stage', 'Seating and risers'], ['mics', 'Mics and patching']].map(([k, n]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="oc-body">${tab === 'line' ? lineTab() : tab === 'stage' ? stageTab() : micsTab()}</div>`;
    sketch();
  }

  // redraw the sketch and the numbers under it
  function sketch() {
    cancelAnimationFrame(drawn);
    drawn = requestAnimationFrame(() => {
      const plan = O.layout(cfg);
      const mics = O.mics(plan, cfg);
      const boxes = cfg.opt.boxSize && mics.length ? O.patch(mics, cfg.opt.boxSize, plan) : [];
      const stage = ctx.stage;
      const fit = O.fit(plan.bounds, stage);
      $('ocPreview').innerHTML = O.preview(plan, stage, { boxes });
      const people = O.headcount(cfg.n);
      const lines = mics.length + (cfg.opt.local && cfg.opt.mics !== 'none' ? O.LOCAL.length : 0);
      const size = (w, d) => `${ctx.fmt(Math.ceil(w / 12) * 12)} × ${ctx.fmt(Math.ceil(d / 12) * 12)}`;
      $('ocSum').innerHTML = [
        cfg.opt.players ? `${people} player${people === 1 ? '' : 's'}${cfg.opt.conductor && cfg.kind !== 'ens' ? ' and a conductor' : ''}` : `${people} place${people === 1 ? '' : 's'}, no people`,
        fit.fits ? 'fits your stage' : `<b>needs ${size(fit.needW, fit.needD)}</b> (yours is ${size(stage.w, stage.d)})`,
        lines ? `${lines} line${lines === 1 ? '' : 's'}${boxes.length ? ` on ${boxes.length} stage box${boxes.length === 1 ? '' : 'es'}` : ''}` : 'no mics',
      ].join(' · ');
    });
  }

  function setPreset(id) {
    const keep = cfg ? { players: cfg.opt.players, withMics: cfg.opt.withMics, chairs: cfg.opt.chairs, stands: cfg.opt.stands, lamps: cfg.opt.lamps, labels: cfg.opt.labels, colours: cfg.opt.colours } : {};
    cfg = O.fromPreset(id);
    Object.assign(cfg.opt, keep);
  }

  function bind() {
    const d = $('dlgOrch');
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !d.contains(b)) return;
      if (b.dataset.tab) {
        tab = b.dataset.tab;
        draw();
      } else if (b.dataset.step) {
        const k = b.dataset.step;
        const step = k === 'ch' ? 4 : 1;
        cfg.n[k] = Math.max(0, Math.min(MAX[k] || 12, (cfg.n[k] || 0) + +b.dataset.d * step));
        draw();
      } else if (b.dataset.oc === 'close') d.close();
      else if (b.dataset.oc === 'ok' || b.dataset.oc === 'risers') {
        d.close();
        ctx.onDone(clone(cfg), { risersOnly: b.dataset.oc === 'risers' });
      }
    });
    d.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'ocPreset') {
        setPreset(t.value);
        draw();
      } else if (t.id === 'ocLine') {
        const n = O.parseLine(t.value);
        if (!Object.keys(n).length) return;
        // keep what a line never says (soloists and brass band parts)
        const kept = ['solo', 'cnt', 'flug', 'thn', 'bar', 'euph'].filter((k) => cfg.n[k]);
        cfg.n = { ...Object.fromEntries(kept.map((k) => [k, cfg.n[k]])), ...n };
        draw();
      } else if (t.dataset.n) {
        cfg.n[t.dataset.n] = Math.max(0, Math.min(MAX[t.dataset.n] || 12, Math.round(+t.value || 0)));
        draw();
      } else if (t.dataset.opt) {
        const k = t.dataset.opt;
        cfg.opt[k] = t.type === 'checkbox' ? t.checked : k === 'boxSize' ? +t.value : t.value;
        if (k === 'players') {
          if (t.checked) cfg.opt.chairs = true;
          window.SP.peoplePref.set(t.checked);
        }
        if (k === 'withMics') window.SP.micsPref.set(t.checked);
        draw();
      } else if (t.dataset.ht) {
        cfg.opt.ht[t.dataset.ht] = +t.value;
        draw();
      } else if (t.dataset.dest) {
        const set = new Set(cfg.opt.splitTo);
        t.checked ? set.add(t.dataset.dest) : set.delete(t.dataset.dest);
        cfg.opt.splitTo = DESTS.filter((x) => set.has(x));
        sketch();
      }
    });
  }

  let bound = false;
  // open({ cfg, preset, editing, stage: {w,d}, fmt, onDone(cfg, {risersOnly}) })
  function open(o) {
    ctx = o;
    if (!bound) {
      bind();
      bound = true;
    }
    cfg = null;
    if (o.cfg) cfg = clone(o.cfg);
    else {
      setPreset(o.preset || 'symphony');
      cfg.opt.players = window.SP.peoplePref.get();
      cfg.opt.withMics = window.SP.micsPref.get();
    }
    tab = o.tab || 'line';
    $('ocTitle').textContent = o.editing ? 'Change the ' + (cfg.name || 'orchestra').toLowerCase() : 'Add an orchestra or ensemble';
    $('ocOk').textContent = o.editing ? 'Rebuild it' : 'Add to stage';
    $('dlgOrch').querySelector('[data-oc="risers"]').hidden = !!o.editing;
    draw();
    $('dlgOrch').showModal();
    $('ocForm').scrollTop = 0;
  }

  window.SP.orchUI = { open };
})();
