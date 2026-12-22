/* Makes licence keys for TEST builds: node test/make-test-key.js "Name" email
   The test private key is public knowledge on purpose. Release builds refuse it. */
const crypto = require('crypto');

const seed = crypto.createHash('sha256').update('stage plot builder TEST licences only').digest();
const priv = crypto.createPrivateKey({
  key: Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed]),
  format: 'der',
  type: 'pkcs8',
});
const publicKey = crypto.createPublicKey(priv).export({ format: 'der', type: 'spki' }).subarray(-32).toString('base64url');

function sign(payload, key = priv) {
  const head = 'SPB1.' + Buffer.from(JSON.stringify(payload)).toString('base64url');
  return head + '.' + crypto.sign(null, Buffer.from(head), key).toString('base64url');
}

module.exports = { sign, publicKey };

if (require.main === module) {
  const [name = 'Test User', email = 'test@example.com'] = process.argv.slice(2);
  console.log(sign({ id: 'TEST-' + crypto.randomUUID(), name, email, plan: 'lifetime', iat: Math.floor(Date.now() / 1000) }));
}
