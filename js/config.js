/* Site settings.
   aiUrl: the web address of the free AI helper (server/gemini-helper.gs,
   deployed as a Google Apps Script web app). Leave it empty to hide the
   "Ask the free AI" button; the built-in reader still works without it.
   This address is not a secret: the Gemini key stays inside the script.
   unlock: the one-time paid unlock (js/unlock.js).
     on: false = everything is free, as before. true = demo until someone pays.
     clientId: the public login id of the mikeplattaudio.com Wix site (not a secret).
     planIds: the Wix pricing plan(s) that unlock the app; the first one is sold.
     licenceUrl: server/licence-issuer.gs deployed as a web app; empty hides the desktop key. */
window.SP = window.SP || {};
window.SP.config = Object.assign({ donateUrl: '', aiUrl: 'https://script.google.com/macros/s/AKfycbwGwMfmN3WGNu404jo7sR2MuzvPaS9WTqpJNgME047KChhpmqu4iE_zWauFlEe6weLbjQ/exec', unlock: { on: false, clientId: '322f86ea-ff0e-464c-b489-ddfc1c59bec4', planIds: ['ef0fd07e-83b0-46be-83fb-faf6e2730809'], price: '£9.99', licenceUrl: '' } }, window.SP.config || {});
