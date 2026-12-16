/**
 * Stage Plot Builder - free AI helper (Google Apps Script)
 *
 * Runs inside the stageplotbuilder Google account. The app sends it a picture
 * of a stage plot; it asks Google's free Gemini model what is on the plot and
 * sends back a list of things with where they are on the picture.
 *
 * The Gemini key is kept in this script's settings (Project Settings >
 * Script properties > GEMINI_KEY). It is never in the website or the app.
 * This script can only read a picture sent to it and call Gemini. It does
 * not touch Gmail, Drive or anything else in the account.
 *
 * Optional script properties:
 *   DAILY_LIMIT    plots per day for everyone together (default 200)
 *   MINUTE_LIMIT   plots per minute (default 8)
 *   MODEL          force a model, e.g. a name from AI Studio. Otherwise the
 *                  newest free "flash" model is picked automatically.
 */

var MAX_CHARS = 7000000; // about 5 MB of picture
var MIMES = { 'image/png': 1, 'image/jpeg': 1, 'image/webp': 1 };

function doGet() {
  return out_({ ok: true, service: 'stage plot reader', model: pickModel_(true) || null });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > MAX_CHARS) return out_({ ok: false, error: 'That picture is too big. Try a smaller one.' });
    var body = JSON.parse(raw);
    if (!body.img || !MIMES[body.mime]) return out_({ ok: false, error: 'Send a PNG, JPEG or WebP picture.' });
    var gear = String(body.gear || '').slice(0, 9000);

    var props = PropertiesService.getScriptProperties();
    var key = props.getProperty('GEMINI_KEY');
    if (!key) return out_({ ok: false, error: 'The AI helper has no key yet.' });

    var limit = checkLimits_(props);
    if (limit) return out_({ ok: false, error: limit });

    var model = pickModel_(false);
    if (!model) return out_({ ok: false, error: 'No free Gemini model was found for this key.' });

    var req = {
      contents: [{ parts: [{ inline_data: { mime_type: body.mime, data: body.img } }, { text: prompt_(gear) }] }],
      generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
    };
    var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/' + model + ':generateContent', {
      method: 'post', contentType: 'application/json', payload: JSON.stringify(req),
      headers: { 'x-goog-api-key': key }, muteHttpExceptions: true
    });
    var code = res.getResponseCode();
    if (code === 429) return out_({ ok: false, error: 'The free AI is busy or used up for today. Try again later, or use the built-in reader.' });
    if (code !== 200) return out_({ ok: false, error: 'The AI could not read it (' + code + ').' });
    var j = JSON.parse(res.getContentText());
    var txt = (((j.candidates || [])[0] || {}).content || {}).parts;
    txt = txt ? txt.map(function (p) { return p.text || ''; }).join('') : '';
    var data = JSON.parse(txt.replace(/^```(json)?|```$/g, '').trim());
    return out_({ ok: true, model: model.replace('models/', ''), result: data });
  } catch (err) {
    return out_({ ok: false, error: 'The AI helper hit a problem: ' + String(err && err.message || err).slice(0, 200) });
  }
}

function prompt_(gear) {
  return [
    'This picture is a stage plot for a live band or event. It may use icons, drawings, photos or simple shapes, seen from above or from the front.',
    'The audience is at the bottom of the picture unless the plot clearly says otherwise.',
    'List every separate physical thing placed on the stage: people, instruments, amps, drum kits, keyboards, mic stands, monitors and wedges, risers, power sockets, DI boxes, stage boxes, racks, cases, chairs and so on.',
    'If two pictures overlap (for example a mic stand drawn over a keyboard), list them as two things.',
    'Do not list the title, a legend or key, logos, or text on its own.',
    'For each thing give:',
    '  ref: the id of the best match from GEAR below, or "" if nothing fits',
    '  what: a short plain description, e.g. "vocal mic on straight stand"',
    '  label: the name or words written next to it (a player name, "230V", "Keys 2"), else ""',
    '  box: [ymin, xmin, ymax, xmax] on the picture, each from 0 to 1000',
    'Also give: title (band or plot name, else ""), notes (other useful text, else ""), stageWidthFt and stageDepthFt if the plot states them, else null.',
    'Answer with JSON only, in this shape: {"title":"","notes":"","stageWidthFt":null,"stageDepthFt":null,"items":[{"ref":"","what":"","label":"","box":[0,0,0,0]}]}',
    '',
    'GEAR (id=name):',
    gear || 'mic-straight=Vocal mic on straight stand;mic-boom=Vocal mic on boom stand;kb-88=Keyboard 88-key;gtr-acoustic=Acoustic guitar;gtr-stand=Guitar stand;ac-quad=Power (4-way);wedge-12=Wedge 12";kit-5=Drum kit (5-piece);combo-212=Guitar combo 2x12;bass-combo=Bass combo;di=DI box'
  ].join('\n');
}

// newest free "flash" model that can read pictures, remembered for 6 hours
function pickModel_(quiet) {
  var props = PropertiesService.getScriptProperties();
  var forced = props.getProperty('MODEL');
  if (forced) return forced.indexOf('models/') === 0 ? forced : 'models/' + forced;
  var cache = CacheService.getScriptCache();
  var hit = cache.get('model');
  if (hit) return hit;
  var key = props.getProperty('GEMINI_KEY');
  if (!key) return null;
  try {
    var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key }, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return null;
    var list = (JSON.parse(res.getContentText()).models || []).filter(function (m) {
      var n = m.name.toLowerCase();
      return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0 && n.indexOf('flash') >= 0 &&
        !/(image|tts|audio|live|embed|thinking|8b|robotics|computer)/.test(n);
    });
    var ver = function (m) { var v = /(\d+(?:\.\d+)?)/.exec(m.name); return v ? parseFloat(v[1]) : 0; };
    var tst = function (m) { return /(preview|exp)/.test(m.name) ? 1 : 0; };
    list.sort(function (a, b) { return tst(a) - tst(b) || ver(b) - ver(a) || (a.name.indexOf('lite') >= 0) - (b.name.indexOf('lite') >= 0); });
    var best = list[0] && list[0].name;
    if (best) cache.put('model', best, 21600);
    return best || null;
  } catch (err) {
    return null;
  }
}

function checkLimits_(props) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var day = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMdd');
    var dKey = 'count-' + day;
    var n = Number(props.getProperty(dKey) || 0);
    var dayMax = Number(props.getProperty('DAILY_LIMIT') || 200);
    if (n >= dayMax) return 'The free AI helper has done its ' + dayMax + ' plots for today. Try again tomorrow, or use the built-in reader.';
    var cache = CacheService.getScriptCache();
    var mKey = 'min-' + Math.floor(Date.now() / 60000);
    var m = Number(cache.get(mKey) || 0);
    var minMax = Number(props.getProperty('MINUTE_LIMIT') || 8);
    if (m >= minMax) return 'The AI helper is busy. Try again in a minute.';
    cache.put(mKey, String(m + 1), 120);
    props.setProperty(dKey, String(n + 1));
    // tidy old day counters
    props.getKeys().forEach(function (k) { if (k.indexOf('count-') === 0 && k !== dKey) props.deleteProperty(k); });
    return null;
  } finally {
    lock.releaseLock();
  }
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
