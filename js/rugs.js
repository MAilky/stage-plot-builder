// Rugs you can design (Mike, 27 Dec): PA companies put their own rugs down for
// engineers. A design lives on the item (it.mo.rug); its logo or artwork is
// kept with the plot like a kick-drum skin (state.skins, SP.deskPhotos).
// Designs you save for next time stay in this browser.
(function () {
  const SP = (window.SP = window.SP || {});
  const DEF = { style: 'classic', main: '#7a1f1a', accent: '#c89b4a', ink: '#f3ead6', text: '', sub: '', logo: null, logoSize: 0.6, fit: 'cover', shape: 'rect', fringe: true };
  const STYLES = [['classic', 'Traditional pattern'], ['plain', 'Plain'], ['border', 'Plain with a border'], ['stripes', 'Stripes'], ['checker', 'Chequered'], ['own', 'Your own artwork']];
  // width x depth in feet
  const SIZES = [[4, 6], [6, 4], [5, 8], [8, 5], [6, 9], [9, 6], [8, 10], [10, 8], [6, 6]];
  const KEY = 'spb.rugs.v1';
  const of = (mo) => ({ ...DEF, ...((mo && mo.rug) || {}) });

  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  // towards black (k < 0) or white (k > 0)
  const shade = (c, k) => `rgb(${hex(c).map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(',')})`;
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function medallion(c, x, y, R, cols) {
    c.save();
    c.translate(x, y);
    cols.forEach((col, k) => {
      c.fillStyle = col;
      c.beginPath();
      const r = R * (1 - k * 0.23);
      for (let a = 0; a < 16; a++) {
        const rr = a % 2 ? r * 0.7 : r;
        c.lineTo(Math.cos((a / 16) * Math.PI * 2) * rr, Math.sin((a / 16) * Math.PI * 2) * rr * 1.25);
      }
      c.fill();
    });
    c.restore();
  }

  // the top of the rug, on a canvas of its own proportions. img is the logo or artwork
  function paint(c, cw, ch, r, img) {
    const u = Math.min(cw, ch);
    const rnd = rng(11);
    const ready = img && img.complete && img.naturalWidth;
    c.fillStyle = r.main;
    c.fillRect(0, 0, cw, ch);
    const round = r.shape === 'round';
    // a border band: round rugs get rings
    const frame = (inset, lw, col) => {
      c.strokeStyle = col;
      c.lineWidth = lw;
      if (round) {
        c.beginPath();
        c.ellipse(cw / 2, ch / 2, cw / 2 - inset - lw / 2, ch / 2 - inset - lw / 2, 0, 0, Math.PI * 2);
        c.stroke();
      } else c.strokeRect(inset + lw / 2, inset + lw / 2, cw - 2 * inset - lw, ch - 2 * inset - lw);
    };
    // the middle that borders leave free, for the logo and writing
    const free = r.style === 'classic' || r.style === 'border' ? cw - u * 0.34 : r.style === 'stripes' && ch >= cw ? cw * 0.62 : cw * 0.84;
    const room = free * (round ? 0.82 : 1);
    if (r.style === 'classic') {
      const dark = r.main === DEF.main ? '#1c2a4a' : shade(r.main, -0.6);
      frame(u * 0.022, u * 0.024, dark);
      frame(u * 0.056, u * 0.024, r.accent);
      frame(u * 0.09, u * 0.024, dark);
      // the writing or a logo takes the middle, so the medallion shrinks away
      if (!ready && !r.text && !r.sub) medallion(c, cw / 2, ch / 2, Math.min(cw * 0.32, ch * 0.26), [dark, r.accent, shade(r.accent, 0.6), shade(r.main, -0.3)]);
      const corner = round ? 0.27 : 0.19;
      [[corner, corner], [1 - corner, corner], [corner, 1 - corner], [1 - corner, 1 - corner]].forEach(([fx, fy]) => medallion(c, cw * fx, ch * fy, u * 0.055, [dark, r.accent]));
      for (let i = 0; i < 420; i++) {
        c.fillStyle = rnd() < 0.5 ? shade(r.accent, 0.35) : dark;
        c.globalAlpha = 0.18 + rnd() * 0.22;
        c.fillRect(u * 0.13 + rnd() * (cw - u * 0.26), u * 0.13 + rnd() * (ch - u * 0.26), u * 0.008, u * 0.008);
      }
      c.globalAlpha = 1;
    } else if (r.style === 'border') {
      frame(u * 0.035, u * 0.065, r.accent);
      frame(u * 0.13, u * 0.012, r.accent);
    } else if (r.style === 'stripes') {
      c.fillStyle = r.accent;
      const tall = ch >= cw;
      const across = tall ? cw : ch;
      [[0.07, 0.05], [0.14, 0.022], [0.838, 0.022], [0.88, 0.05]].forEach(([at, wide]) => {
        if (tall) c.fillRect(across * at, 0, across * wide, ch);
        else c.fillRect(0, across * at, cw, across * wide);
      });
    } else if (r.style === 'checker') {
      const n = Math.round(Math.max(cw, ch) / (u / 8));
      const s = Math.max(cw, ch) / n;
      c.fillStyle = r.accent;
      for (let y = 0; y * s < ch; y++) for (let x = 0; x * s < cw; x++) if ((x + y) % 2) c.fillRect(x * s, y * s, s + 0.5, s + 0.5);
    } else if (r.style === 'own' && ready) {
      const k = (r.fit === 'contain' ? Math.min : Math.max)(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * k, h = img.naturalHeight * k;
      c.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    }
    // the writing, fitted across the rug (your own artwork is left as it is)
    const lines = (r.style === 'own' ? [] : [[r.text, u * 0.15, 800], [r.sub, u * 0.08, 600]]).filter(([t]) => t).map(([t, size, weight]) => {
      c.font = `${weight} ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
      const wide = c.measureText(t).width;
      const s = wide > room ? (size * room) / wide : size;
      return { t, s, weight, wide: Math.min(wide, room) };
    });
    const textH = lines.reduce((n, l) => n + l.s * 1.25, 0);
    let textTop = (ch - textH) / 2;
    let logo = null;
    if (ready && r.style !== 'own') {
      const size = Math.min(0.9, Math.max(0.2, r.logoSize));
      const k = Math.min((room * size) / 0.9 / img.naturalWidth, (ch * size * (lines.length ? 0.6 : 0.8) * (round ? 0.85 : 1)) / img.naturalHeight);
      const w = img.naturalWidth * k, h = img.naturalHeight * k;
      const gap = lines.length ? u * 0.04 : 0;
      const top = (ch - (h + gap + textH)) / 2;
      logo = [(cw - w) / 2, top, w, h];
      textTop = top + h + gap;
    }
    // a plain patch behind the logo and words where the pattern would fight them
    if ((logo || lines.length) && (r.style === 'classic' || r.style === 'checker')) {
      const w = Math.max(logo ? logo[2] : 0, ...lines.map((l) => l.wide)) + u * 0.06;
      const top = logo ? logo[1] : textTop;
      const h = textTop + textH - top;
      c.fillStyle = r.main;
      c.fillRect((cw - w) / 2, top - u * 0.035, w, h + u * 0.07);
    }
    if (logo) c.drawImage(img, ...logo);
    if (lines.length) {
      c.fillStyle = r.ink;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      let y = textTop;
      lines.forEach((l) => {
        c.font = `${l.weight} ${l.s}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        c.fillText(l.t, cw / 2, y + (l.s * 1.25) / 2);
        y += l.s * 1.25;
      });
    }
    // the pile
    const grain = Math.max(1.5, u / 300);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = `rgba(0,0,0,${rnd() * 0.14})`;
      c.fillRect(rnd() * cw, rnd() * ch, grain, grain);
    }
  }

  /* ------------------------------------------------------------ the 3D rug */

  // a few textures are kept; older ones are let go of so tweaking doesn't pile them up
  const cache = new Map();
  function texture(S, r, w, d) {
    const T = window.THREE;
    const k = 768 / Math.max(w, d);
    const cw = Math.max(64, Math.round(w * k)), ch = Math.max(64, Math.round(d * k));
    const key = JSON.stringify([r, cw, ch]);
    let t = cache.get(key);
    if (t) { cache.delete(key); cache.set(key, t); return t; }
    const cv = document.createElement('canvas');
    cv.width = cw; cv.height = ch;
    t = new T.CanvasTexture(cv);
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    t.userData = { shared: true };
    const src = r.logo && SP.deskPhotos && SP.deskPhotos['skin:' + r.logo];
    const draw = (img) => { paint(cv.getContext('2d'), cw, ch, r, img); t.needsUpdate = true; };
    // the picture may still be decoding: draw now, and again when it is in
    const img = src ? S.util.modelImage(src, draw) : null;
    draw(img);
    cache.set(key, t);
    if (cache.size > 24) { const [old, tex] = cache.entries().next().value; tex.dispose(); cache.delete(old); }
    return t;
  }

  let strands = null;
  function fringeTex() {
    if (strands) return strands;
    const T = window.THREE;
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 32;
    const c = cv.getContext('2d');
    c.strokeStyle = '#e8ddc4';
    for (let i = 0; i < 9; i++) {
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(i * 7 + 3, 0); c.lineTo(i * 7 + 3 + ((i % 3) - 1) * 2, 30); c.stroke();
    }
    strands = new T.CanvasTexture(cv);
    if ('colorSpace' in strands) strands.colorSpace = T.SRGBColorSpace;
    strands.wrapS = T.RepeatWrapping;
    strands.userData = { shared: true };
    return strands;
  }

  function build(S, g, o, w, h, d) {
    const T = window.THREE;
    const { M } = S.util;
    const r = of(o);
    const th = Math.max(0.3, Math.min(h, 0.6));
    const top = new T.MeshStandardMaterial({ map: texture(S, r, w, d), roughness: 1 });
    const edge = M('rugEdge|' + r.main, () => new T.MeshStandardMaterial({ color: r.main, roughness: 1 }));
    const mesh = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    if (r.shape === 'round') {
      const rim = mesh(new T.CylinderGeometry(0.5, 0.5, th, 72, 1, true), edge, 0, th / 2, 0);
      rim.scale.set(w, 1, d);
      const face = mesh(new T.CircleGeometry(0.5, 72), top, 0, th + 0.01, 0);
      face.rotation.x = -Math.PI / 2;
      face.scale.set(w, d, 1);
      return;
    }
    // the fringe hangs off the two short ends
    const tall = d >= w;
    const f = r.fringe ? 1.6 : 0;
    const bw = tall ? w : w - f * 2, bd = tall ? d - f * 2 : d;
    mesh(new T.BoxGeometry(bw, th, bd), edge, 0, th / 2, 0);
    const face = mesh(new T.PlaneGeometry(bw, bd), top, 0, th + 0.01, 0);
    face.rotation.x = -Math.PI / 2;
    if (!f) return;
    const len = tall ? bw : bd;
    [-1, 1].forEach((side) => {
      const tex = fringeTex().clone();
      tex.needsUpdate = true;
      tex.userData = { shared: true };
      tex.repeat.set(len / 9, 1);
      const m = mesh(new T.PlaneGeometry(len, f), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, roughness: 1 }), 0, 0.12, 0);
      m.rotation.set(-Math.PI / 2, 0, 0);
      // the strands start at the rug and run outwards
      if (tall) { m.position.z = side * (bd / 2 + f / 2); m.rotation.z = side > 0 ? 0 : Math.PI; }
      else { m.position.x = side * (bw / 2 + f / 2); m.rotation.z = side > 0 ? Math.PI / 2 : -Math.PI / 2; }
    });
  }

  /* --------------------------------------------------------- the inspector */

  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter((s) => s && s.name && s.rug); } catch (e) { return []; } };
  const keep = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } };
  const same = (a, b) => ['style', 'main', 'accent', 'ink', 'text', 'sub', 'logoSize', 'fit', 'shape', 'fringe'].every((k) => a[k] === b[k]);

  function panel(it, skins, esc) {
    const r = of(it.mo);
    const own = r.style === 'own';
    const pic = r.logo && skins && skins[r.logo];
    const opt = (v, n, cur) => `<option value="${v}"${v === cur ? ' selected' : ''}>${n}</option>`;
    const size = SIZES.find(([w, d]) => Math.abs(it.w - w * 12) < 0.6 && Math.abs(it.d - d * 12) < 0.6);
    const list = saved();
    const mine = list.findIndex((s) => same(s.rug, r) && (s.picture || null) === (pic || null));
    const colour = (id, label, v) => `<label class="fld"><span class="lbl">${label}</span><input type="color" id="${id}" value="${v}"/></label>`;
    return `<h3>Rug design</h3>
      <div class="row one"><label class="fld"><span class="lbl">Design</span><select id="pRugStyle">${STYLES.map(([v, n]) => opt(v, n, r.style)).join('')}</select></label></div>
      ${own ? `<div class="row one">${colour('pRugMain', 'Behind the artwork', r.main)}</div>` : `<div class="row three">${colour('pRugMain', 'Rug', r.main)}${colour('pRugAccent', 'Trim', r.accent)}${colour('pRugInk', 'Writing', r.ink)}</div>
      <div class="row one"><label class="fld"><span class="lbl">Writing on the rug</span><input type="text" id="pRugText" maxlength="40" placeholder="Your company name" value="${esc(r.text)}"/></label></div>
      <div class="row one"><label class="fld"><span class="lbl">Second line</span><input type="text" id="pRugSub" maxlength="50" placeholder="FOH" value="${esc(r.sub)}"/></label></div>`}
      ${pic ? `<img class="logo-prev rug-logo" src="${pic}" alt="Your rug artwork"/>` : ''}
      <div class="btn-row"><button data-act="rugLogo" class="${own && !pic ? 'primary' : ''}">${pic ? 'Change Picture' : own ? 'Upload Your Artwork' : 'Add Your Logo'}</button>${pic ? '<button data-act="rugLogoRemove" class="danger">Remove Picture</button>' : ''}</div>
      ${pic && own ? `<div class="row one"><label class="fld"><span class="lbl">Artwork fit</span><select id="pRugFit">${opt('cover', 'Fill the rug, trimming the edges', r.fit)}${opt('contain', 'Show all of it', r.fit)}</select></label></div>` : ''}
      ${pic && !own ? `<div class="row one"><label class="fld"><span class="lbl">Logo size</span><input type="range" id="pRugLogoSize" min="0.3" max="0.9" step="0.05" value="${r.logoSize}"/></label></div>` : ''}
      <div class="row">
        <label class="fld"><span class="lbl">Shape</span><select id="pRugShape">${opt('rect', 'Rectangle', r.shape)}${opt('round', 'Round / oval', r.shape)}</select></label>
        <label class="fld"><span class="lbl">Size (wide × deep)</span><select id="pRugSize">${size ? '' : '<option value="" selected>Your own size</option>'}${SIZES.map(([w, d]) => opt(`${w}x${d}`, SP.units.text(`${w} × ${d} ft`), size ? `${size[0]}x${size[1]}` : '')).join('')}</select></label>
      </div>
      ${r.shape === 'round' ? '' : `<label class="check"><input type="checkbox" id="pRugFringe" ${r.fringe ? 'checked' : ''}/> Fringe on the short ends</label>`}
      ${list.length ? `<div class="row one"><label class="fld"><span class="lbl">Your saved designs</span><select id="pRugSaved"><option value="">Choose one…</option>${list.map((s, i) => `<option value="${i}"${i === mine ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label></div>` : ''}
      <div class="btn-row">${mine >= 0 ? '<button data-act="rugForget">Remove from Saved</button>' : '<button data-act="rugSave" title="Keep this design in this browser to use again">Save This Design</button>'}${it.mo && it.mo.rug ? '<button data-act="rugReset">Standard Rug</button>' : ''}</div>`;
  }

  // one field of the panel changed
  function set(it, el) {
    if (el.id === 'pRugSize') {
      const [w, d] = el.value.split('x').map(Number);
      if (w && d) { it.w = w * 12; it.d = d * 12; }
      return;
    }
    const k = { pRugStyle: 'style', pRugMain: 'main', pRugAccent: 'accent', pRugInk: 'ink', pRugText: 'text', pRugSub: 'sub', pRugFit: 'fit', pRugLogoSize: 'logoSize', pRugShape: 'shape', pRugFringe: 'fringe' }[el.id];
    if (!k) return;
    const v = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
    put(it, { [k]: v });
  }
  const put = (it, patch) => { it.mo = { ...(it.mo || {}), rug: { ...of(it.mo), ...patch } }; };

  SP.rugs = {
    DEF, of, set, put, paint, panel, build, saved,
    // keep a design (its picture travels with it) for the next plot
    save(it, picture) {
      const r = of(it.mo), list = saved();
      list.push({ name: r.text.trim() || `Rug design ${list.length + 1}`, rug: { ...r, logo: null }, picture: picture || null });
      return keep(list.slice(-12));
    },
    forget(it, picture) {
      const r = of(it.mo), list = saved();
      const i = list.findIndex((s) => same(s.rug, r) && (s.picture || null) === (picture || null));
      if (i >= 0) { list.splice(i, 1); keep(list); }
    },
  };
})();
