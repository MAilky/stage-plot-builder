/* Site settings.
   aiUrl: the web address of the free AI helper (server/gemini-helper.gs,
   deployed as a Google Apps Script web app). Leave it empty to hide the
   "Ask the free AI" button; the built-in reader still works without it.
   This address is not a secret: the Gemini key stays inside the script. */
window.SP = window.SP || {};
// donateUrl: Mike's PayPal link for the Donate button in the top bar (hidden while empty).
window.SP.config = Object.assign({ donateUrl: '', aiUrl: 'https://script.google.com/macros/s/AKfycbwGwMfmN3WGNu404jo7sR2MuzvPaS9WTqpJNgME047KChhpmqu4iE_zWauFlEe6weLbjQ/exec' }, window.SP.config || {});
