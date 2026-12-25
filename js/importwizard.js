/* Import wizard: after a channel list is read, check the stage boxes and the
   channels before anything is built. Also the "plot + channel list" picker. */
(function () {
  const SP = (window.SP = window.SP || {});
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SIZES = [4, 8, 12, 16, 24, 32, 48];
  const toHex = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#1a1a1c');

  // a first guess at a group for each channel, from its name, notes and position
  function autoGroup(c) {
    const t = `${c.name} ${c.notes || ''}`;
    if (/\b(tb|talk ?back|show ?call|comms?)\b/i.test(t)) return 'Talkback';
    if (/^(hd|pb|tracks?)\s*\d|\btracks\b|\bclick\b|\bltc\b|\btime ?code\b/i.test(t)) return 'Playback';
    if (/^dt\b|thrust/i.test(t + ' ' + (c.pos || ''))) return 'Drum thrust';
    if (/\b(tune|auto.?tune)\b/i.test(t)) return 'Vocal FX';
    if (/^rf\d*\b|\bvocal|\bvox\b|\bbv\b|\bbgv\b/i.test(t)) return 'Vocals';
    if (/\b(trig|e-?drum)/i.test(t)) return 'Drum triggers';
    if (/\b(kick|snare|snr|hat|tom|rack|floor|oh|overhead|ride|crash|timbale|stack|perc|drum)/i.test(t)) return 'Drums';
    if (/\bbass\b/i.test(t)) return 'Bass';
    if (/\b(gt|gtr|guitar|acoustic)\b/i.test(t)) return 'Guitars';
    if (/\b(keys?|piano|synth|nord|organ)\b/i.test(t)) return 'Keys';
    if (/\b(amb|ambience|crowd|audience)\b/i.test(t)) return 'Ambience';
    if (/\bvideo\b/i.test(t)) return 'Video';
    return '';
  }

  function show(page) {
    document.querySelectorAll('#dlgWizard [data-page]').forEach((p) => (p.hidden = p.dataset.page !== page));
  }

  // Pick a stage plot and a channel list together
  function pickBoth() {
    return new Promise((resolve) => {
      const dlg = $('dlgWizard');
      show('files');
      $('wzTitle').textContent = 'Stage plot + channel list';
      $('wzSteps').textContent = 'Step 1 of 3';
      $('wzPlot').value = '';
      $('wzList').value = '';
      const upd = () => ($('wzNext').disabled = !($('wzPlot').files[0] || $('wzList').files[0]));
      $('wzPlot').onchange = upd;
      $('wzList').onchange = upd;
      upd();
      $('wzBack').hidden = true;
      $('wzNext').hidden = false;
      $('wzNext').textContent = 'Read them';
      $('wzBuild').hidden = true;
      const done = (v) => { dlg.onclose = null; $('wzNext').onclick = null; if (dlg.open) dlg.close(); resolve(v); };
      $('wzNext').onclick = () => done({ plot: $('wzPlot').files[0] || null, list: $('wzList').files[0] || null });
      dlg.onclose = () => done(null);
      if (!dlg.open) dlg.showModal();
    });
  }

  // Check boxes, then channels. res comes from SP.chanImport.readFile.
  function check(res, opts = {}) {
    return new Promise((resolve) => {
      const dlg = $('dlgWizard');
      const boxes = res.boxes.map((b, i) => ({ key: 'b' + i, orig: b.name, name: b.name, colour: b.colour || null, area: b.area || '', ch: b.ch, n: b.n, keep: true, matched: opts.match ? opts.match(b) : null }));
      const chans = res.channels.map((c, i) => ({ ...c, key: 'c' + i, keep: !(c.unused || /^spare\b/i.test(c.name)), group: autoGroup(c), boxKey: c.box ? (boxes.find((b) => b.name === c.box) || {}).key || '' : '' }));
      let keepNumbers = true;
      $('wzTitle').textContent = 'Check the channel list';
      const total = opts.both ? 3 : 2;
      const base = opts.both ? 1 : 0;

      function boxPage() {
        show('boxes');
        $('wzSteps').textContent = `Step ${base + 1} of ${total}`;
        $('wzBoxQ').textContent = boxes.length ? `I found ${boxes.length} stage box${boxes.length === 1 ? '' : 'es'} in the list. Is this right? Untick any you don't use, rename them, or add one.` : 'No stage boxes were found in the list. Add the boxes you use, or carry on and they’ll be set up for you.';
        $('wzBoxRows').innerHTML = boxes.map((b) => {
          const count = chans.filter((c) => c.boxKey === b.key && c.keep).length;
          return `<tr data-bk="${b.key}" class="${b.keep ? '' : 'off'}">
            <td><input type="checkbox" data-bf="keep" ${b.keep ? 'checked' : ''} title="Use this box"/></td>
            <td><input type="color" data-swatches data-bf="colour" value="${toHex(b.colour)}"/></td>
            <td><input data-bf="name" value="${esc(b.name)}"/></td>
            <td><input data-bf="area" value="${esc(b.area)}" placeholder="Where it lives"/></td>
            <td class="num">${count}</td>
            <td><select data-bf="ch">${SIZES.map((s) => `<option ${s === b.ch ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
            <td class="muted small">${b.matched ? esc(b.matched) : ''}</td></tr>`;
        }).join('');
        $('wzBack').hidden = !opts.both;
        $('wzBack').onclick = null;
        $('wzBack').disabled = true;
        $('wzNext').hidden = false;
        $('wzNext').disabled = false;
        $('wzNext').textContent = 'Next: channels';
        $('wzNext').onclick = chanPage;
        $('wzBuild').hidden = true;
      }
      function groups() {
        const m = new Map();
        chans.forEach((c) => { const g = c.group || 'No group'; const o = m.get(g) || { n: 0, on: 0 }; o.n++; if (c.keep) o.on++; m.set(g, o); });
        return m;
      }
      function chips() {
        $('wzGroups').innerHTML = [...groups()].map(([g, o]) => `<label class="wz-chip${o.on ? '' : ' off'}"><input type="checkbox" data-grp="${esc(g)}" ${o.on === o.n ? 'checked' : ''} ${o.on && o.on < o.n ? 'data-mixed="1"' : ''}/>${esc(g)} <span>${o.on}/${o.n}</span></label>`).join('');
        $('wzGroups').querySelectorAll('[data-mixed]').forEach((i) => (i.indeterminate = true));
        $('wzGroupList').innerHTML = [...groups().keys()].filter((g) => g !== 'No group').map((g) => `<option value="${esc(g)}"></option>`).join('');
        const on = chans.filter((c) => c.keep).length;
        $('wzChanQ').textContent = `${on} of ${chans.length} channels will be used.`;
      }
      function chanPage() {
        show('chans');
        $('wzSteps').textContent = `Step ${base + 2} of ${total}`;
        const kept = boxes.filter((b) => b.keep);
        const opt = (c) => `<option value="">–</option>` + kept.map((b) => `<option value="${b.key}" ${b.key === c.boxKey ? 'selected' : ''}>${esc(b.name)}</option>`).join('');
        $('wzChanRows').innerHTML = chans.map((c, i) => `<tr data-ck="${c.key}" class="${c.keep ? '' : 'off'}">
          <td><input type="checkbox" data-cf="keep" ${c.keep ? 'checked' : ''}/></td>
          <td class="num">${c.ch != null ? c.ch : i + 1}</td>
          <td><input data-cf="name" value="${esc(c.name)}"/></td>
          <td><input data-cf="mic" value="${esc(c.mic)}" placeholder="Mic / DI"/></td>
          <td><select data-cf="boxKey">${opt(c)}</select></td>
          <td><input data-cf="patch" class="sock" value="${c.patch || ''}" inputmode="numeric"/></td>
          <td><input data-cf="group" list="wzGroupList" value="${esc(c.group)}" placeholder="Group"/></td></tr>`).join('');
        $('wzKeepNum').checked = keepNumbers;
        chips();
        $('wzBack').hidden = false;
        $('wzBack').disabled = false;
        $('wzBack').onclick = boxPage;
        $('wzNext').hidden = true;
        $('wzBuild').hidden = false;
      }
      const onInput = (e) => {
        const t = e.target;
        const br = t.closest('[data-bk]');
        if (br) {
          const b = boxes.find((x) => x.key === br.dataset.bk);
          const f = t.dataset.bf;
          if (f === 'keep') { b.keep = t.checked; br.classList.toggle('off', !b.keep); }
          else if (f === 'ch') b.ch = +t.value;
          else if (f) b[f] = t.value;
          return;
        }
        const cr = t.closest('[data-ck]');
        if (cr) {
          const c = chans.find((x) => x.key === cr.dataset.ck);
          const f = t.dataset.cf;
          if (f === 'keep') { c.keep = t.checked; cr.classList.toggle('off', !c.keep); chips(); }
          else if (f === 'patch') c.patch = parseInt(t.value, 10) || null;
          else if (f === 'group') { c.group = t.value.trim(); if (e.type === 'change') chips(); }
          else if (f) c[f] = t.value;
          return;
        }
        if (t.dataset.grp != null) {
          const g = t.dataset.grp;
          chans.forEach((c) => { if ((c.group || 'No group') === g) c.keep = t.checked; });
          chanPage();
        }
        if (t.id === 'wzKeepNum') keepNumbers = t.checked;
      };
      const onClick = (e) => {
        const a = e.target.dataset.wz;
        if (a === 'addbox') {
          boxes.push({ key: 'b' + boxes.length + '_' + Date.now(), name: 'SB' + (boxes.length + 1), colour: null, area: '', ch: 12, n: 0, keep: true });
          boxPage();
        } else if (a === 'unspare') {
          chans.forEach((c) => { if (c.unused || /^spare\b/i.test(c.name) || !c.name.trim()) c.keep = false; });
          chanPage();
        } else if (a === 'all') { chans.forEach((c) => (c.keep = true)); chanPage(); }
        else if (a === 'none') { chans.forEach((c) => (c.keep = false)); chanPage(); }
      };
      dlg.addEventListener('input', onInput);
      dlg.addEventListener('change', onInput);
      dlg.addEventListener('click', onClick);
      const done = (v) => {
        dlg.removeEventListener('input', onInput);
        dlg.removeEventListener('change', onInput);
        dlg.removeEventListener('click', onClick);
        dlg.onclose = null;
        $('wzBuild').onclick = null;
        if (dlg.open) dlg.close();
        resolve(v);
      };
      $('wzBuild').onclick = () => {
        const kept = boxes.filter((b) => b.keep);
        const outBoxes = kept.map((b) => ({ key: b.key, origName: b.orig, name: b.name.trim() || 'Box', colour: b.colour, area: b.area, ch: b.ch }));
        const outChans = [];
        chans.forEach((c) => {
          const box = kept.find((b) => b.key === c.boxKey);
          if (c.keep) outChans.push({ ...c, box: box ? box.name.trim() || 'Box' : '', patch: box ? c.patch : null });
          else if (keepNumbers) outChans.push({ ch: c.ch, name: 'Spare', mic: '', stand: '', notes: '', box: '', patch: null, colour: null, group: '', spare: true });
        });
        while (outChans.length && outChans[outChans.length - 1].spare) outChans.pop();
        done({ boxes: outBoxes, channels: outChans, keepNumbers });
      };
      dlg.onclose = () => done(null);
      boxPage();
      if (!dlg.open) dlg.showModal();
    });
  }

  SP.importWizard = { pickBoth, check, autoGroup };
})();
