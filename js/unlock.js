/*
 * One-time paid unlock.
 *
 * Demo: only the first item of every library category can be used. The rest is
 * on show but locked, and so are imports, ready-made templates and own icons.
 * A plot that holds locked equipment (an old one, or a file from someone else)
 * still opens and can be saved, but can't be exported or shared.
 *
 * Full: a logged-in Wix member with an ACTIVE order for one of the plans in
 * SP.config.unlock.planIds. Wix does the accounts, the payment, the receipt and
 * the gift codes (coupons that take the whole price off).
 *
 * This runs in the browser, so it keeps honest people honest; it is not
 * copy protection. Nothing here is secret: the client id is a public one.
 *
 * SP.config.unlock.on = false switches the whole thing off (everything free).
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const cfg = Object.assign({ on: false, clientId: '', planIds: [], price: '£9.99', licenceUrl: '' }, (SP.config && SP.config.unlock) || {});
  const $ = (id) => document.getElementById(id);
  const API = 'https://www.wixapis.com';
  const TOKEN_KEY = 'spb.member.v1';
  const PASS_KEY = 'spb.unlocked.v1';
  const RESUME_KEY = 'spb.resume';
  const PASS_DAYS = 30; // how long an unlocked browser works without reaching Wix
  const VIEW_ONLY = /^#view=/.test(location.hash);
  const DESKTOP = !!(window.SPB_DESKTOP && window.SPB_DESKTOP.licensed === true); // the desktop app checked its own licence key
  const active = !!cfg.on && !VIEW_ONLY && !DESKTOP;
  const ready = !!(cfg.clientId && cfg.planIds.length);

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ------------------------------------------------------- what is free */

  // Same order as the library list, so "the top one" is the one people see on top.
  const freeRefs = new Set(['text', 'area']);
  (SP.categories || []).forEach((cat) => {
    const first = SP.library.find((d) => d.cat === cat);
    if (first) freeRefs.add(first.id);
  });

  const pass = store.get(PASS_KEY);
  let full = !!(pass && pass.until > Date.now());
  const isFull = () => !active || full;
  const ok = (ref) => isFull() || freeRefs.has(ref);

  /* --------------------------------------------------- talking to Wix */

  let session = store.get(TOKEN_KEY); // { access, refresh, expires, email } of a logged-in member
  let visitor = null;

  class AuthError extends Error {}

  async function post(path, body, token) {
    const res = await fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: token } : {}) },
      body: JSON.stringify(body),
    });
    return unpack(res);
  }
  async function unpack(res) {
    const data = await res.json().catch(() => ({}));
    if (res.ok) return data;
    const err = new Error('Wix answered ' + res.status);
    err.status = res.status;
    err.code = data && data.details && data.details.applicationError && data.details.applicationError.code;
    throw err;
  }
  const toTokens = (d) => ({ access: d.access_token, refresh: d.refresh_token, expires: Date.now() + d.expires_in * 1000 });

  async function visitorToken() {
    if (!visitor || visitor.expires < Date.now() + 60000) visitor = toTokens(await post('/oauth2/token', { clientId: cfg.clientId, grantType: 'anonymous' }));
    return visitor.access;
  }
  async function memberToken() {
    if (!session) throw new AuthError('Please log in.');
    if (session.expires < Date.now() + 60000) {
      try {
        const t = await post('/oauth2/token', { clientId: cfg.clientId, grantType: 'refresh_token', refreshToken: session.refresh });
        session = { ...session, ...toTokens(t) };
        store.set(TOKEN_KEY, session);
      } catch (e) {
        if (e.status >= 400 && e.status < 500 && e.status !== 429) { // the login itself is no longer good
          forget();
          throw new AuthError('Please log in again.');
        }
        throw e;
      }
    }
    return session.access;
  }
  function forget() {
    session = null;
    store.set(TOKEN_KEY, null);
  }

  // PKCE (RFC 7636), needed to turn a login into member tokens
  const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const random = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));

  async function finishLogin(sessionToken, email) {
    const verifier = random(48), state = random(18);
    const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
    const { redirectSession } = await post('/_api/redirects-api/v1/redirect-session', {
      auth: { authRequest: { clientId: cfg.clientId, codeChallenge: challenge, codeChallengeMethod: 'S256', responseMode: 'web_message', responseType: 'code', scope: 'offline_access', state, sessionToken } },
    }, await visitorToken());
    const code = await codeFromFrame(redirectSession.fullUrl, state);
    const t = await post('/oauth2/token', { clientId: cfg.clientId, grantType: 'authorization_code', code, codeVerifier: verifier });
    session = { ...toTokens(t), email };
    store.set(TOKEN_KEY, session);
  }
  function codeFromFrame(url, state) {
    return new Promise((resolve, reject) => {
      const frame = document.createElement('iframe');
      frame.style.display = 'none';
      const from = new URL(url).origin;
      const done = (fn, v) => {
        window.removeEventListener('message', onMsg);
        clearTimeout(timer);
        frame.remove();
        fn(v);
      };
      const onMsg = (e) => {
        if (e.source !== frame.contentWindow || !e.data || e.data.state !== state) return;
        if (e.data.error || !e.data.code) done(reject, new Error('Login was refused.'));
        else done(resolve, e.data.code);
      };
      const timer = setTimeout(() => {
        console.warn('Unlock: no answer from ' + from + '. Is ' + location.origin + ' an allowed redirect domain of the Wix OAuth app?');
        done(reject, new Error('The login did not finish. Please try again.'));
      }, 30000);
      window.addEventListener('message', onMsg);
      frame.src = url;
      document.body.appendChild(frame);
    });
  }

  function friendly(e) {
    if (e.code === '-19995' || e.status === 409) return 'There is already an account with that email. Log in instead.';
    if (e.code === '-19999' || e.code === '-19976' || e.status === 404 || e.status === 401) return 'That email or password is not right.';
    if (e.status === 429) return 'Too many tries. Wait a minute, then try again.';
    if (e.status === 400) return 'That was not accepted. Check the email, and use a longer password.';
    if (e instanceof TypeError) return "Can't reach the login service. Check your internet connection.";
    return e.status ? 'Something went wrong. Please try again.' : e.message;
  }

  /* ------------------------------------------------- who has paid */

  async function hasOrder() {
    const q = new URLSearchParams({ orderStatuses: 'ACTIVE', limit: '50' });
    const res = await fetch(API + '/pricing-plans/v2/member/orders?' + q, { headers: { Authorization: await memberToken() } });
    const { orders } = await unpack(res);
    return (orders || []).some((o) => o.status === 'ACTIVE' && cfg.planIds.includes(o.planId));
  }
  function setFull(v) {
    const was = full;
    full = v;
    store.set(PASS_KEY, v ? { until: Date.now() + PASS_DAYS * 864e5 } : null);
    if (was !== v && SP.app) {
      SP.app.refreshLibrary();
      if (SP.view3d) SP.view3d.changed(); // the demo logo on the backdrop comes and goes
    }
    paint();
  }
  // Ask Wix; `tries` covers the few seconds between paying and the order going active.
  async function check(tries = 1) {
    for (let i = 0; i < tries; i++) {
      if (i) await new Promise((r) => setTimeout(r, 2500));
      if (await hasOrder()) { setFull(true); return true; }
    }
    setFull(false);
    return false;
  }

  async function goToCheckout() {
    const here = location.origin + location.pathname;
    const { redirectSession } = await post('/_api/redirects-api/v1/redirect-session', {
      paidPlansCheckout: { planId: cfg.planIds[0] },
      callbacks: { thankYouPageUrl: here + '?unlock=paid', postFlowUrl: here + '?unlock=back' },
    }, await memberToken());
    SP.app.saveNow();
    try { sessionStorage.setItem(RESUME_KEY, '1'); } catch (e) {}
    location.href = redirectSession.fullUrl;
  }

  /* ----------------------------------------------------------- dialog */

  let page = 'offer'; // offer | login | join | code | forgot
  let stateToken = null;
  let gift = false;
  let why = '';

  const field = (id, label, type, auto, extra = '') => `<label class="ul-fld">${label}<input id="${id}" type="${type}" autocomplete="${auto}" required ${extra}/></label>`;
  const PAGES = {
    offer: () => `<h2>Unlock everything</h2>
      ${why ? '<p class="ul-why"></p>' : ''}
      <p class="ul-price"><b>${cfg.price}</b> once. Yours for life.</p>
      <ul class="ul-list"><li>All 600+ models unlocked</li><li>Download the offline desktop app</li><li>No watermarks on your exports or 3D view</li><li>Import stage plots and channel lists</li><li>Ready-made templates and your own icons</li><li>Lifetime licence: pay once, no subscription</li><li>Log in on any computer</li></ul>
      <div class="ul-btns"><button type="button" class="primary" data-ul="buy">Unlock for ${cfg.price}</button><button type="button" data-ul="gift">I have a gift code</button></div>
      <p class="muted ul-alt">${session ? `Logged in as <b class="ul-me"></b>. <button type="button" class="ul-link" data-ul="logout">Log out</button>` : `Already unlocked it? <button type="button" class="ul-link" data-ul="login">Log in</button>`}</p>`,
    join: () => `<h2>Make your login</h2>
      <p class="muted">${gift ? 'Next is the checkout page. Type your gift code in the coupon box there and the price drops to nothing.' : 'Next is the payment page. You use this login on any computer.'}</p>
      ${field('ulEmail', 'Email', 'email', 'email')}${field('ulPass', 'Choose a password', 'password', 'new-password', 'minlength="6"')}
      <div class="ul-btns"><button class="primary">Continue</button></div>
      <p class="muted ul-alt">Have a login? <button type="button" class="ul-link" data-ul="login">Log in</button></p>`,
    login: () => `<h2>Log in</h2>
      ${field('ulEmail', 'Email', 'email', 'email')}${field('ulPass', 'Password', 'password', 'current-password')}
      <div class="ul-btns"><button class="primary">Log in</button></div>
      <p class="muted ul-alt"><button type="button" class="ul-link" data-ul="forgot">Forgot your password?</button> · <button type="button" class="ul-link" data-ul="offer">Not unlocked yet</button></p>`,
    code: () => `<h2>Check your email</h2>
      <p class="muted">We sent you a code to confirm the address.</p>
      ${field('ulCode', 'Code', 'text', 'one-time-code', 'inputmode="numeric"')}
      <div class="ul-btns"><button class="primary">Confirm</button></div>`,
    forgot: () => `<h2>Reset your password</h2>
      ${field('ulEmail', 'Email', 'email', 'email')}
      <div class="ul-btns"><button class="primary">Email me a reset link</button></div>
      <p class="muted ul-alt"><button type="button" class="ul-link" data-ul="login">Back to log in</button></p>`,
  };
  PAGES.key = () => `<h2>Desktop app licence key</h2>
      <p class="muted">Paste this into the desktop app. It is yours for life, and you can come back here for it any time.</p>
      <textarea id="ulKey" class="ul-key" rows="5" readonly>Getting your key…</textarea>
      <div class="ul-btns"><button type="button" class="primary" data-ul="copy">Copy key</button></div>`;

  async function licenceKey() {
    show('key');
    const token = await memberToken();
    // text/plain keeps this a simple request, which is all Apps Script accepts
    const res = await fetch(cfg.licenceUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token, email: session.email }) });
    const j = await res.json();
    if (!j.ok) throw new Error(j.error);
    $('ulKey').value = j.key;
    $('ulKey').select();
  }

  let wantsToBuy = false;
  let typedEmail = '';

  function show(p) {
    page = p;
    $('ulBody').innerHTML = PAGES[p]();
    const w = document.querySelector('.ul-why'), me = document.querySelector('.ul-me');
    if (w) w.textContent = why;
    if (me) me.textContent = session.email || 'your account';
    if ($('ulEmail')) $('ulEmail').value = typedEmail;
    say('');
    if (!$('dlgUnlock').open) $('dlgUnlock').showModal();
    const first = $('ulBody').querySelector('input');
    if (first) first.focus();
  }
  function say(msg, good) {
    $('ulMsg').textContent = msg;
    $('ulMsg').classList.toggle('good', !!good);
  }
  function ask(reason) {
    why = reason || '';
    gift = false;
    wantsToBuy = false;
    show('offer');
  }
  // Returns true when the feature may be used; otherwise explains and offers the unlock.
  function need(reason) {
    if (isFull()) return true;
    ask(reason);
    return false;
  }
  function lockedIn(items) {
    return isFull() ? [] : items.filter((i) => !ok(i.ref));
  }
  function mayExport(items) {
    const n = lockedIn(items).length;
    return !n || need(`This plot uses ${n} locked piece${n === 1 ? '' : 's'} of equipment, so it can't be exported or shared in the demo. You can still save it to a file.`);
  }

  async function loggedIn() {
    if (await check()) {
      $('dlgUnlock').close();
      SP.app.toast('Everything is unlocked.');
    } else if (wantsToBuy) {
      say('Opening the payment page…', true);
      await goToCheckout();
    } else {
      why = 'You are logged in, but this account has not been unlocked yet.';
      show('offer');
    }
  }
  async function handle(res) {
    if (res.state === 'SUCCESS') {
      await finishLogin(res.sessionToken, typedEmail);
      return loggedIn();
    }
    if (res.state === 'REQUIRE_EMAIL_VERIFICATION') {
      stateToken = res.stateToken;
      return show('code');
    }
    throw new Error('This account is waiting to be approved.');
  }
  async function submit() {
    if (!ready) return say('Payments are not switched on yet.');
    if ($('ulEmail')) typedEmail = $('ulEmail').value.trim();
    const tok = await visitorToken();
    if (page === 'join' || page === 'login')
      return handle(await post('/_api/iam/authentication/v2/' + (page === 'join' ? 'register' : 'login'), { loginId: { email: typedEmail }, password: $('ulPass').value }, tok));
    if (page === 'code') return handle(await post('/_api/iam/verification/v1/auth/verify', { code: $('ulCode').value.trim(), stateToken }, tok));
    if (page === 'forgot') {
      await post('/_api/iam/recovery/v1/send-email', { email: typedEmail, redirect: { url: location.origin + location.pathname, clientId: cfg.clientId } }, tok);
      show('login');
      say('If that email has an account, a reset link is on its way.', true);
    }
  }
  let busy = false;
  async function run(fn) {
    if (busy) return;
    busy = true;
    $('dlgUnlock').classList.add('busy');
    say('');
    try {
      await fn();
    } catch (e) {
      console.warn('Unlock:', e);
      if (e instanceof AuthError) show('login');
      say(friendly(e));
    } finally {
      busy = false;
      $('dlgUnlock').classList.remove('busy');
    }
  }

  function logout() {
    forget();
    setFull(false);
    $('dlgUnlock').close();
    SP.app.toast('Logged out.');
  }

  // The button in the top bar and the line in the File menu
  function paint() {
    $('btnUnlock').hidden = isFull();
    $('btnLogout').hidden = !(active && full && session);
    $('btnKey').hidden = !(active && full && session && cfg.licenceUrl);
    if (session) $('btnLogout').textContent = 'Log out' + (session.email ? ` (${session.email})` : '');
  }

  // Called once by app.js when the editor is up. Returns true to reopen the plot left for the payment page.
  function start() {
    $('btnUnlock').textContent = 'Unlock · ' + cfg.price;
    paint();
    if (!active) return false;
    $('btnUnlock').onclick = () => ask();
    $('btnLogout').onclick = logout;
    $('btnKey').onclick = () => run(licenceKey);
    $('ulForm').addEventListener('submit', (e) => { e.preventDefault(); run(submit); });
    $('ulBody').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ul]');
      if (!b) return;
      const a = b.dataset.ul;
      if (a === 'buy' || a === 'gift') {
        gift = a === 'gift';
        wantsToBuy = true;
        if (session && ready) run(loggedIn);
        else show('join');
      } else if (a === 'logout') logout();
      else if (a === 'copy') {
        $('ulKey').select();
        navigator.clipboard.writeText($('ulKey').value).then(() => say('Copied.', true), () => say('Press Ctrl+C or Cmd+C to copy it.', true));
      }
      else show(a);
    });

    const back = new URLSearchParams(location.search).get('unlock');
    let resume = false;
    try { resume = sessionStorage.getItem(RESUME_KEY) === '1'; sessionStorage.removeItem(RESUME_KEY); } catch (e) {}
    if (back) history.replaceState(null, '', location.pathname + location.hash);
    if (session && ready)
      check(back === 'paid' ? 8 : 1).then(
        (yes) => {
          if (back === 'paid') yes ? SP.app.toast('Thank you. Everything is unlocked.') : ask('Your payment is still going through. Give it a minute, then reload this page.');
        },
        (e) => { // offline keeps the pass it has; a dead login does not
          if (e instanceof AuthError) setFull(false);
          console.warn('Unlock:', e);
        }
      );
    else if (full) setFull(false);
    return resume;
  }

  SP.unlock = { ok, isFull, need, lockedIn, mayExport, start, freeRefs };
})();
