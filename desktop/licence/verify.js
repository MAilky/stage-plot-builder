/* Licence keys: "SPB1.<payload>.<signature>"
   payload    base64url JSON {id, name, email, plan: "lifetime", iat}
   signature  base64url Ed25519 signature of the text "SPB1.<payload>"
   The app only holds public keys, so it can check a key offline, for ever,
   but cannot make one. The private key lives with the shop's backend. */
const crypto = require('crypto');

const SPKI = Buffer.from('302a300506032b6570032100', 'hex'); // DER header for a raw Ed25519 public key

function toKey(raw) {
  return crypto.createPublicKey({ key: Buffer.concat([SPKI, Buffer.from(raw, 'base64url')]), format: 'der', type: 'spki' });
}

/** Returns {id, name, email, plan, iat, key} or null. `publicKeys` are base64url raw keys. */
function verifyLicence(text, publicKeys) {
  // emails wrap long lines, so ignore any white space
  const key = String(text || '').replace(/[\s\u200b\ufeff]+/g, '');
  const m = /^(SPB1\.([A-Za-z0-9_-]+))\.([A-Za-z0-9_-]+)$/.exec(key);
  if (!m) return null;
  const sig = Buffer.from(m[3], 'base64url');
  if (sig.length !== 64) return null;
  if (!publicKeys.some((k) => crypto.verify(null, Buffer.from(m[1]), toKey(k), sig))) return null;
  try {
    const p = JSON.parse(Buffer.from(m[2], 'base64url').toString('utf8'));
    if (p.plan !== 'lifetime' || !p.id) return null;
    return { id: String(p.id), name: String(p.name || ''), email: String(p.email || ''), plan: p.plan, iat: p.iat, key };
  } catch (e) {
    return null;
  }
}

module.exports = { verifyLicence };
