/*
 * Colour swatches for stage boxes and their cables (Mike, 25 Dec): the usual
 * cable colours, plus any picked from the full palette, which are kept.
 * Any <input type="color" data-swatches> opens this instead of the browser's picker.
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
  const outside = (e) => { if (pop && !pop.contains(e.target) && e.target !== target) close(); };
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

  SP.swatches = { open, close, presets: PRESETS };
})();
