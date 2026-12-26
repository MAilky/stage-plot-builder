/*
 * Colour swatches for stage boxes and their cables (Mike, 25 Dec): the usual
 * cable colours, plus any picked from the full palette, which are kept.
 * Any <input type="color" data-swatches> opens this instead of the browser's picker.
 * SP.swatches.spectrum() is the other kind, a few colours and a spectrum in one
 * pop-up (Mike, 26 Dec, the rack case colour).
 */
(function () {
  'use strict';
  const SP = (window.SP = window.SP || {});
  const PRESETS = [
    ['Black', '#1a1a1c'], ['Brown', '#8b5a2b'], ['Red', '#d0312d'], ['Orange', '#f07f1d'], ['Yellow', '#ffd21f'], ['Green', '#2e9e4f'],
    ['Blue', '#1d8fd8'], ['Violet', '#7d4cc2'], ['Grey', '#8a8f96'], ['White', '#d8d4cc'], ['Pink', '#e5559b'], ['Turquoise', '#14b8a6'],
  ];
  const KEY = 'stageplot-my-colours';
  const hex = (v) => /^#[0-9a-f]{6}$/i.test(v || '');
  function mine() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter(hex); } catch (e) { return []; }
  }
  function keep(c) {
    if (PRESETS.some((p) => p[1] === c)) return;
    try { localStorage.setItem(KEY, JSON.stringify([c, ...mine().filter((x) => x !== c)].slice(0, 12))); } catch (e) { /* private browsing */ }
  }

  let pop = null, target = null, picked = null;
  function close() {
    if (!pop) return;
    // the last colour picked from the full palette joins "Your colours"
    if (picked) keep(picked);
    pop.remove();
    pop = target = picked = null;
    document.removeEventListener('pointerdown', outside, true);
    window.removeEventListener('resize', close);
  }
  const outside = (e) => { if (pop && !pop.contains(e.target) && !(target && target.contains(e.target))) close(); };
  function set(c, done) {
    if (!target || !target.isConnected) return close();
    target.value = c;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    if (done) target.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function open(input) {
    close();
    target = input;
    const now = (input.value || '').toLowerCase();
    const sw = ([name, c]) => `<button type="button" class="sw${c === now ? ' on' : ''}" style="background:${c}" data-c="${c}" title="${name}" aria-label="${name}"></button>`;
    const own = mine();
    pop = document.createElement('div');
    pop.className = 'swatch-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Choose a colour');
    pop.innerHTML = `<div class="sw-grid">${PRESETS.map(sw).join('')}</div>` +
      (own.length ? `<div class="sw-label">Your colours</div><div class="sw-grid">${own.map((c) => sw([c.toUpperCase(), c])).join('')}</div>` : '') +
      `<label class="sw-custom">Custom colour…<input type="color" value="${hex(now) ? now : '#1a1a1c'}"/></label>`;
    // inside an open dialog the pop-up has to be part of it, or it can't be clicked
    (input.closest('dialog') || document.body).appendChild(pop);
    const r = input.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left));
    const below = r.bottom + 6 + h <= window.innerHeight - 8;
    pop.style.left = left + 'px';
    pop.style.top = Math.max(8, below ? r.bottom + 6 : r.top - h - 6) + 'px';
    pop.addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      picked = null;
      set(b.dataset.c, true);
      close();
    });
    const full = pop.querySelector('.sw-custom input');
    full.addEventListener('input', () => { picked = full.value.toLowerCase(); set(picked, false); });
    full.addEventListener('change', () => {
      picked = full.value.toLowerCase();
      set(picked, true);
    });
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('resize', close);
  }

  const toHex = (h, s, v) => {
    const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return '#' + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  };
  const toHsv = (c) => {
    const n = parseInt(c.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
  };

  // A few ready colours and a spectrum for any other, opened by a button (the
  // rack builder's case colour). presets: [key, name, colour, texture]. value
  // is the current key and colour its hex. pick(v, done) gets a preset's key or
  // a hex colour; done is false while a finger is still on the spectrum.
  function spectrum(anchor, { title, presets, value, colour, pick }) {
    close();
    target = anchor;
    const c = toHsv(hex(colour) ? colour : '#1b1c1f');
    pop = document.createElement('div');
    pop.className = 'swatch-pop sw-spectrum';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', title);
    pop.innerHTML = `<div class="sw-grid">${presets.map(([k, n, col, tex]) => `<button type="button" class="sw${k === value ? ' on' : ''}${tex ? ' tex-' + tex : ''}" style="background-color:${col}" data-k="${k}" title="${n}" aria-label="${n}"></button>`).join('')}</div>` +
      '<div class="sw-label">Or any colour</div>' +
      '<div class="sw-sv" tabindex="0" role="slider" aria-label="Shade, arrow keys to change"><span class="sw-dot"></span></div>' +
      `<input type="range" class="sw-hue" min="0" max="359" value="${Math.round(c.h) % 360}" aria-label="Hue"/>` +
      '<div class="sw-now"><span class="sw-chip"></span><span class="sw-hex"></span><button type="button" class="sw-done">Done</button></div>';
    (anchor.closest('dialog') || document.body).appendChild(pop);
    const sv = pop.querySelector('.sw-sv'), hue = pop.querySelector('.sw-hue'), dot = pop.querySelector('.sw-dot');
    const show = () => {
      sv.style.background = `linear-gradient(to top, #000, rgba(0,0,0,0)), linear-gradient(to right, #fff, hsl(${c.h}, 100%, 50%))`;
      dot.style.left = c.s * 100 + '%';
      dot.style.top = (1 - c.v) * 100 + '%';
      const now = toHex(c.h, c.s, c.v);
      dot.style.background = pop.querySelector('.sw-chip').style.background = now;
      pop.querySelector('.sw-hex').textContent = now.toUpperCase();
      return now;
    };
    const send = (done) => {
      pop.querySelectorAll('.sw').forEach((x) => x.classList.remove('on'));
      pick(show(), done);
    };
    const at = (e) => {
      const r = sv.getBoundingClientRect();
      c.s = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      c.v = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
    };
    let held = null;
    sv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      held = e.pointerId;
      try { sv.setPointerCapture(held); } catch (err) { /* the pointer has gone */ }
      at(e);
      send(false);
    });
    sv.addEventListener('pointermove', (e) => { if (e.pointerId === held) { at(e); send(false); } });
    const up = (e) => { if (e.pointerId !== held) return; held = null; send(true); };
    sv.addEventListener('pointerup', up);
    sv.addEventListener('pointercancel', up);
    sv.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: ['s', -0.04], ArrowRight: ['s', 0.04], ArrowUp: ['v', 0.04], ArrowDown: ['v', -0.04] }[e.key];
      if (!step) return;
      e.preventDefault();
      c[step[0]] = Math.max(0, Math.min(1, c[step[0]] + step[1]));
      send(true);
    });
    // from black or grey a new hue would not show, so bring the colour up with it
    const turnHue = () => {
      c.h = +hue.value;
      if (c.s < 0.25 || c.v < 0.3) { c.s = Math.max(c.s, 0.75); c.v = Math.max(c.v, 0.6); }
    };
    hue.addEventListener('input', () => { turnHue(); send(false); });
    hue.addEventListener('change', () => { turnHue(); send(true); });
    pop.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.k) pick(b.dataset.k, true);
      close();
    });
    show();
    const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    const below = r.bottom + 6 + h <= window.innerHeight - 8;
    pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + 'px';
    pop.style.top = Math.max(8, Math.min(window.innerHeight - h - 8, below ? r.bottom + 6 : r.top - h - 6)) + 'px';
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('resize', close);
  }
  const isOpen = (anchor) => !!pop && target === anchor;

  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('input[type="color"][data-swatches]');
    if (!t) return;
    e.preventDefault();
    if (pop && target === t) close(); else open(t);
  }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !pop) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  }, true);

  SP.swatches = { open, close, spectrum, isOpen, presets: PRESETS };
})();
