/* Site settings.
   aiUrl: the web address of the free AI helper (server/gemini-helper.gs,
   deployed as a Google Apps Script web app). Leave it empty to hide the
   "Ask the free AI" button; the built-in reader still works without it.
   This address is not a secret: the Gemini key stays inside the script. */
window.SP = window.SP || {};
// Pre-release version (Mike, 28 Dec): one small step with every update (0.1.1, 0.1.2 and so on), and no 1.0 until Mike says.
window.SP.version = '0.1.18';
// donateUrl: Mike's PayPal link, used in the About pop-up (Donate button and About on the rail).
// feedback: the Wix form on www.mikeplattaudio.com that emails Mike. clientId is Wix's public site id for visitors (not a secret).
// the colours a venue of your own starts with (Stage, Venue background)
window.SP.venueColours = { wall: '#6d4c3f', sky: '#223252' };

window.SP.config = Object.assign({ donateUrl: 'https://www.paypal.com/qrcodes/managed/ad014949-6d19-4d8e-b014-48501c964392', feedback: { clientId: '322f86ea-ff0e-464c-b489-ddfc1c59bec4', formId: 'e1ca4aee-f841-4d45-b719-ef9222cd51ab' }, aiUrl: 'https://script.google.com/macros/s/AKfycbwGwMfmN3WGNu404jo7sR2MuzvPaS9WTqpJNgME047KChhpmqu4iE_zWauFlEe6weLbjQ/exec' }, window.SP.config || {});
