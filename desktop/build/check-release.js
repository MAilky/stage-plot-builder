// Stops a release build that could not accept any customer's key.
const { live } = require('../licence/keys.json');
if (!live.length) {
  console.error('No live public key in licence/keys.json, so no customer key would work. Add it first.');
  process.exit(1);
}
