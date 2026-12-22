const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const { verifyLicence } = require('../licence/verify');
const KEYS = require('../licence/keys.json');
const { sign, publicKey } = require('./make-test-key');

const person = { id: 'TEST-1', name: 'Zoë Test', email: 'zoe@example.com', plan: 'lifetime', iat: 1 };

test('a signed key gives back the buyer', () => {
  const l = verifyLicence(sign(person), [publicKey]);
  assert.equal(l.name, 'Zoë Test');
  assert.equal(l.email, 'zoe@example.com');
});
test('line breaks and spaces from an email are ignored', () => {
  const k = sign(person);
  assert.ok(verifyLicence('  ' + k.replace(/(.{40})/g, '$1\r\n ') + '\n', [publicKey]));
});
test('changed, forged and junk keys are refused', () => {
  const [v, , s] = sign(person).split('.');
  const other = Buffer.from(JSON.stringify({ ...person, name: 'Someone else' })).toString('base64url');
  assert.equal(verifyLicence([v, other, s].join('.'), [publicKey]), null);
  assert.equal(verifyLicence(sign(person, crypto.generateKeyPairSync('ed25519').privateKey), [publicKey]), null);
  for (const junk of ['', null, 'SPB1', 'SPB1.a.b', 'hello there']) assert.equal(verifyLicence(junk, [publicKey]), null);
});
test('only lifetime licences count', () => {
  assert.equal(verifyLicence(sign({ ...person, plan: 'trial' }), [publicKey]), null);
});
test('the test key is never a live key', () => {
  assert.deepEqual(KEYS.test, [publicKey]);
  assert.ok(!KEYS.live.includes(publicKey));
  assert.equal(verifyLicence(sign(person), KEYS.live), null);
});
