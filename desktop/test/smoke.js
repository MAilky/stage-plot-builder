/* Drives the real app: node test/smoke.js [path to a built app]
   Needs Playwright (npm i --no-save playwright). Test keys only. */
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { _electron } = require('playwright');
const { sign } = require('./make-test-key');

const built = process.argv[2];
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'spb-'));
const shots = process.env.SHOTS;
// build machines have no graphics card; these make 3D run in software there
const GRAPHICS = [
  ['--enable-unsafe-swiftshader'],
  ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  ['--use-angle=metal', '--ignore-gpu-blocklist'],
  ['--use-angle=gl', '--ignore-gpu-blocklist'],
];
let graphics = GRAPHICS[0];
const has3d = (page) => page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
const launch = (stock) =>
  _electron.launch({
    ...(built && !stock ? { executablePath: path.resolve(built) } : { cwd: path.join(__dirname, '..') }),
    args: [...(built && !stock ? [] : ['.', '--test-keys']), '--user-data-dir=' + data, ...(process.platform === 'linux' ? ['--no-sandbox'] : []), ...graphics],
  });
const shot = (page, name) => shots && page.screenshot({ path: path.join(shots, name + '.png') });

(async () => {
  let app, page;
  for (graphics of GRAPHICS) {
    app = await launch();
    page = await app.firstWindow();
    if (await has3d(page)) break;
    console.log('no 3D with', graphics.join(' '), JSON.stringify(await app.evaluate(({ app: a }) => a.getGPUFeatureStatus())));
    if (graphics !== GRAPHICS.at(-1)) await app.close();
  }
  const works3d = await has3d(page);
  if (!works3d) {
    // Is it our build or this machine? Ask plain Electron, straight from its makers.
    await app.close();
    for (graphics of GRAPHICS) {
      const plain = await launch(true);
      const ok = await has3d(await plain.firstWindow());
      await plain.close();
      assert.ok(!ok, 'plain Electron has 3D on this machine but the built app does not');
    }
    console.log('WARNING: this machine has no 3D at all, plain Electron included, so 3D is NOT tested here');
    graphics = GRAPHICS[0];
    app = await launch();
    page = await app.firstWindow();
  }
  await page.waitForSelector('#key');
  assert.match(page.url(), /^app:\/\/licence\//);
  await page.fill('#key', 'SPB1.nonsense.key');
  await page.click('#go');
  await page.waitForFunction(() => document.getElementById('error').textContent);
  await shot(page, 'licence-wrong');
  await page.fill('#key', sign({ id: 'TEST-smoke', name: 'Test Buyer', email: 'buyer@example.com', plan: 'lifetime', iat: 1 }));
  await page.click('#go');
  await page.waitForSelector('#done:not([hidden])');
  await shot(page, 'licence-done');
  const opened = app.waitForEvent('window');
  await page.click('#start');
  await opened;
  await app.close();
  console.log('ok: bad key refused, good key accepted');

  // second start: straight in, with the network cut off
  app = await launch();
  page = await app.firstWindow();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await app.context().setOffline(true);
  await page.waitForSelector('#libList *', { state: 'attached' });
  assert.match(page.url(), /^app:\/\/spb\//);
  const info = await page.evaluate(() => window.SPB_DESKTOP);
  assert.equal(info.licensed, true);
  assert.equal(info.name, 'Test Buyer');
  const box = await page.evaluate(() => fetch('vendor/ocr/eng.traineddata.gz', { method: 'HEAD' }).then((r) => r.ok));
  assert.ok(box, 'word list for reading pictures is in the app');
  assert.equal(await page.evaluate(() => fetch('app://spb/..%2f..%2fdesktop%2fmain.js').then((r) => r.status)), 404);
  const text = await page.evaluate(async () => {
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/ocr/tesseract.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    const base = new URL('vendor/ocr/', document.baseURI).href;
    const w = await window.Tesseract.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, gzip: true, langPath: base.replace(/\/$/, '') });
    const c = Object.assign(document.createElement('canvas'), { width: 500, height: 100 });
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 500, 100); x.fillStyle = '#000'; x.font = '48px sans-serif'; x.fillText('BASS AMP', 40, 65);
    const r = await w.recognize(c);
    await w.terminate();
    return r.data.text;
  });
  assert.match(text, /BASS/);
  console.log('ok: starts unlocked offline, reads text in pictures offline');

  // File menu > New shows the templates; export a PDF to a real file
  await page.evaluate(() => document.getElementById('btnNew').click());
  await page.waitForTimeout(500);
  await shot(page, 'templates');
  const tpl = page.locator('dialog[open] [data-tpl]').nth(1);
  if (await tpl.count()) await tpl.click();
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem('spb.current.v1') || '{}').items || []).length > 5);
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await shot(page, 'main');
  const out = path.join(data, 'export.pdf');
  await app.evaluate(({ session }, file) => {
    global.saved = new Promise((ok) => session.defaultSession.once('will-download', (e, item) => { item.setSavePath(file); item.once('done', (ev, state) => ok(state)); }));
  }, out);
  await page.evaluate(() => document.getElementById('btnExport').click());
  await page.waitForTimeout(800);
  await page.evaluate(() => document.getElementById('exGo').click());
  assert.equal(await app.evaluate(() => global.saved), 'completed');
  assert.equal(fs.readFileSync(out).subarray(0, 5).toString(), '%PDF-');
  if (works3d) assert.ok(fs.statSync(out).size > 300000, 'the PDF has the detailed gear drawings: ' + fs.statSync(out).size);
  console.log('ok: exports a PDF,', fs.statSync(out).size, 'bytes');

  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.getElementById('btnShare').click(); });
  await page.waitForFunction(() => /#view=/.test(document.getElementById('shareUrl').value));
  assert.match(await page.inputValue('#shareUrl'), /^https:\/\/www\.mikeplattaudio\.com\/stageplotbuilder#view=/);
  assert.deepEqual(errors, []);
  await app.close();
  console.log('ok: share links open the web app, no page errors');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
