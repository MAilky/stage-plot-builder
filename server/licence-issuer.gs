/**
 * Stage Plot Builder - licence keys for the desktop app (Google Apps Script)
 *
 * Give this its own Apps Script project; do not add it to the AI helper.
 * Deploy as a web app: Execute as "Me", Who has access "Anyone".
 * Then run showPublicKey once and copy what the log says: that is the public
 * half, which is built into the desktop app and is safe to share.
 *
 * The web app sends the login token of a customer. This script asks Wix, with
 * that token, whether they have an active order for the full version, and if so
 * signs a licence key. The same order always gives the same key, so nothing is
 * stored and a lost key can be shown again.
 *
 * The signing key is made here on first use and kept in this script's
 * properties (LICENCE_SEED). Never copy it anywhere, and never delete it: with
 * a new one, the desktop app would refuse every key issued afterwards.
 *
 * Key: SPB1.<base64url JSON>.<base64url Ed25519 signature of all before the dot>
 */

var PLAN_IDS = ['ef0fd07e-83b0-46be-83fb-faf6e2730809'];
var WIX = 'https://www.wixapis.com';

function doGet() {
  return out_({ ok: true, service: 'licence keys', publicKey: b64_(publicKey_(seed_())) });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var token = String(body.token || '');
    if (!token || token.length > 8000) return out_({ ok: false, error: 'Please log in again.' });
    var found = wix_('/pricing-plans/v2/member/orders?orderStatuses=ACTIVE&limit=50', token);
    if (!found) return out_({ ok: false, error: 'Please log in again.' });
    var order = (found.orders || []).filter(function (o) { return o.status === 'ACTIVE' && PLAN_IDS.indexOf(o.planId) >= 0; })
      .sort(function (a, b) { return a.createdDate < b.createdDate ? -1 : 1; })[0];
    if (!order) return out_({ ok: false, error: 'This account has not been unlocked yet.' });

    var me = (wix_('/members/v1/members/my?fieldSet=FULL', token) || {}).member || {};
    var c = me.contact || {};
    return out_({ ok: true, key: makeKey_({
      id: order.id,
      name: [c.firstName, c.lastName].filter(Boolean).join(' '),
      email: String(me.loginEmail || body.email || '').slice(0, 200),
      plan: 'lifetime',
      iat: Math.floor(new Date(order.createdDate).getTime() / 1000)
    }) });
  } catch (err) {
    console.error(err);
    return out_({ ok: false, error: 'The key could not be made just now. Please try again.' });
  }
}

/** Run this once from the editor. */
function showPublicKey() {
  console.log('Public key: ' + b64_(publicKey_(seed_())));
}

function wix_(path, token) {
  var res = UrlFetchApp.fetch(WIX + path, { headers: { Authorization: token }, muteHttpExceptions: true });
  return res.getResponseCode() === 200 ? JSON.parse(res.getContentText()) : null;
}

function makeKey_(payload) {
  var text = 'SPB1.' + b64_(utf8_(JSON.stringify(payload)));
  return text + '.' + b64_(sign_(utf8_(text), seed_()));
}

function seed_() {
  var props = PropertiesService.getScriptProperties();
  var hex = props.getProperty('LICENCE_SEED');
  if (!hex) {
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      hex = props.getProperty('LICENCE_SEED');
      if (!hex) {
        // each UUID holds 122 random bits; four of them, hashed, fill the 256-bit seed
        var mix = '';
        for (var i = 0; i < 4; i++) mix += Utilities.getUuid();
        hex = hex_(sha512_(utf8_(mix)).slice(0, 32));
        props.setProperty('LICENCE_SEED', hex);
      }
    } finally {
      lock.releaseLock();
    }
  }
  return hex.match(/../g).map(function (h) { return parseInt(h, 16); });
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function u8_(bytes) { return bytes.map(function (b) { return b & 255; }); }
function utf8_(s) { return u8_(Utilities.newBlob(s).getBytes()); }
function b64_(bytes) { return Utilities.base64EncodeWebSafe(bytes.map(function (b) { return b > 127 ? b - 256 : b; })).replace(/=+$/, ''); }
function hex_(bytes) { return bytes.map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
function sha512_(bytes) {
  return u8_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_512, bytes.map(function (b) { return b > 127 ? b - 256 : b; })));
}

/* ---- Ed25519 signing (RFC 8032), because Apps Script has none built in ---- */

var P = (1n << 255n) - 19n;
var L = (1n << 252n) + 27742317777372353535851937790883648493n;
var BX = 15112221349535400772501151409588531511454012693041857206046113283949847762202n;
var BY = 46316835694926478169428394003475163141307993866256225615783033603165251855960n;

function mod_(a, m) { var r = a % m; return r < 0n ? r + m : r; }
function pow_(b, e) {
  var r = 1n;
  for (b = mod_(b, P); e > 0n; e >>= 1n) { if (e & 1n) r = r * b % P; b = b * b % P; }
  return r;
}
var D2 = mod_(-121665n * pow_(121666n, P - 2n) * 2n, P);

// points are [X, Y, Z, T] with x = X/Z, y = Y/Z, xy = T/Z
function add_(p, q) {
  var a = mod_((p[1] - p[0]) * (q[1] - q[0]), P), b = mod_((p[1] + p[0]) * (q[1] + q[0]), P);
  var c = mod_(p[3] * D2 * q[3], P), d = mod_(p[2] * 2n * q[2], P);
  var e = b - a, f = d - c, g = d + c, h = b + a;
  return [mod_(e * f, P), mod_(g * h, P), mod_(f * g, P), mod_(e * h, P)];
}
function timesBase_(n) {
  var r = [0n, 1n, 1n, 0n], q = [BX, BY, 1n, mod_(BX * BY, P)];
  for (; n > 0n; n >>= 1n) { if (n & 1n) r = add_(r, q); q = add_(q, q); }
  return r;
}
function toInt_(bytes) { return BigInt('0x' + hex_(bytes.slice().reverse())); }
function toBytes_(n) {
  var out = [];
  for (var i = 0; i < 32; i++) { out.push(Number(n & 255n)); n >>= 8n; }
  return out;
}
function pack_(p) {
  var zi = pow_(p[2], P - 2n), x = p[0] * zi % P, y = p[1] * zi % P;
  return toBytes_(y | ((x & 1n) << 255n));
}
function expand_(seed) {
  var h = sha512_(seed), a = h.slice(0, 32);
  a[0] &= 248; a[31] &= 127; a[31] |= 64;
  return { a: toInt_(a), prefix: h.slice(32) };
}
function publicKey_(seed) { return pack_(timesBase_(expand_(seed).a)); }
function sign_(msg, seed) {
  var k = expand_(seed), pub = pack_(timesBase_(k.a));
  var r = mod_(toInt_(sha512_(k.prefix.concat(msg))), L), R = pack_(timesBase_(r));
  var s = mod_(r + toInt_(sha512_(R.concat(pub, msg))) * k.a, L);
  return R.concat(toBytes_(s));
}
