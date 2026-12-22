/* Stage Plot Builder desktop: the same web app, in its own window, with a
   lifetime licence key that is checked on this computer (no server needed). */
const { app, BrowserWindow, Menu, clipboard, dialog, ipcMain, protocol, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { verifyLicence } = require('./licence/verify');
const KEYS = require('./licence/keys.json');

const SITE = 'https://www.mikeplattaudio.com/stageplotbuilder';
const TEST = app.isPackaged ? require('./package.json').spbChannel === 'test' : process.argv.includes('--test-keys');
const PUBLIC_KEYS = TEST ? [...KEYS.live, ...KEYS.test] : KEYS.live;
const WEB = app.isPackaged ? path.join(__dirname, 'web') : path.join(__dirname, '..');
const HOSTS = { spb: WEB, licence: path.join(__dirname, 'licence') };

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.gz': 'application/octet-stream',
};

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

let licence = null;
let mainWin = null;
let licenceWin = null;

/* ------------------------------------------------------------ licence */

const licenceFile = () => path.join(app.getPath('userData'), 'licence.txt');

function loadLicence() {
  let text;
  try {
    text = fs.readFileSync(licenceFile(), 'utf8');
  } catch (e) {
    return null;
  }
  return verifyLicence(text, PUBLIC_KEYS);
}

function activate(text) {
  const found = verifyLicence(text, PUBLIC_KEYS);
  if (!found) return { error: "That key isn't valid. Copy the whole key again, starting with SPB1." };
  try {
    fs.writeFileSync(licenceFile(), found.key + '\n');
  } catch (e) {
    return { error: 'The key is valid, but it could not be saved on this computer: ' + e.message };
  }
  licence = found;
  return { name: found.name, email: found.email };
}

const fromLicenceWindow = (e) => licenceWin && e.sender === licenceWin.webContents;

ipcMain.on('desktop-info', (e) => {
  const mine = mainWin && e.sender === mainWin.webContents;
  e.returnValue = {
    licensed: !!(mine && licence),
    name: licence ? licence.name : '',
    email: licence ? licence.email : '',
    version: app.getVersion(),
    webUrl: SITE,
  };
});
ipcMain.handle('licence-get', (e) => (fromLicenceWindow(e) && licence ? { name: licence.name, email: licence.email, iat: licence.iat } : null));
ipcMain.handle('licence-activate', (e, text) => (fromLicenceWindow(e) ? activate(text) : null));
ipcMain.handle('licence-pick', async (e) => {
  if (!fromLicenceWindow(e)) return null;
  const r = await dialog.showOpenDialog(licenceWin, {
    title: 'Choose your licence file',
    properties: ['openFile'],
    filters: [{ name: 'Licence', extensions: ['txt', 'spblicence'] }, { name: 'All files', extensions: ['*'] }],
  });
  if (r.canceled) return null;
  try {
    if (fs.statSync(r.filePaths[0]).size > 20000) return '';
    return fs.readFileSync(r.filePaths[0], 'utf8');
  } catch (err) {
    return '';
  }
});
ipcMain.handle('licence-done', (e) => {
  if (!fromLicenceWindow(e) || !licence) return;
  if (!mainWin) openMain();
  licenceWin.close();
});

/* ------------------------------------------------------------ windows */

async function openOutside(url) {
  if (!/^(https|mailto):/i.test(url)) return;
  try {
    await shell.openExternal(url);
  } catch (e) {
    // Windows refuses very long links, which big shared plots can have
    clipboard.writeText(url);
    dialog.showMessageBox({ message: 'This link is too long to open from here.', detail: 'It has been copied. Paste it into your browser instead.' });
  }
}

function secure(win) {
  win.webContents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (new URL(url).protocol === 'app:') return;
    e.preventDefault();
    openOutside(url);
  });
}

const webPreferences = () => ({ preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false });

function openMain() {
  mainWin = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600, title: 'Stage Plot Builder', backgroundColor: '#dcdde0', webPreferences: webPreferences(),
  });
  secure(mainWin);
  mainWin.on('closed', () => (mainWin = null));
  mainWin.loadURL('app://spb/index.html');
}

function openLicence() {
  if (licenceWin) return licenceWin.focus();
  licenceWin = new BrowserWindow({
    width: 560, height: 600, resizable: false, maximizable: false, fullscreenable: false, title: 'Stage Plot Builder licence',
    backgroundColor: '#ffffff', autoHideMenuBar: true, webPreferences: webPreferences(),
  });
  secure(licenceWin);
  licenceWin.on('closed', () => (licenceWin = null));
  licenceWin.loadURL('app://licence/index.html');
}

const openFirst = () => (licence ? openMain() : openLicence());

function buildMenu() {
  const mac = process.platform === 'darwin';
  const click = (id) => () => mainWin && mainWin.webContents.executeJavaScript(`document.getElementById('${id}').click()`, true);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    {
      label: 'File',
      submenu: [
        { label: 'New plot or template…', accelerator: 'CmdOrCtrl+N', click: click('btnNew') },
        { label: 'Open a saved plot…', accelerator: 'CmdOrCtrl+O', click: click('btnOpen') },
        { label: 'Save to a file…', accelerator: 'CmdOrCtrl+S', click: click('btnSave') },
        { label: 'Export…', accelerator: 'CmdOrCtrl+E', click: click('btnExport') },
        { type: 'separator' },
        { role: mac ? 'close' : 'quit' },
      ],
    },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'togglefullscreen' }] },
    { role: 'windowMenu' },
    {
      role: 'help',
      submenu: [
        { label: 'Your licence…', click: openLicence },
        { label: 'Stage Plot Builder website', click: () => openOutside(SITE) },
      ],
    },
  ]));
}

/* ------------------------------------------------------------ start */

async function serve(req) {
  const u = new URL(req.url);
  const root = HOSTS[u.host];
  if (!root) return new Response('Not found', { status: 404 });
  const file = path.normalize(path.join(root, decodeURIComponent(u.pathname)));
  if (!file.startsWith(root + path.sep)) return new Response('Not found', { status: 404 });
  try {
    const body = await fs.promises.readFile(file);
    return new Response(req.method === 'HEAD' ? null : body, {
      headers: { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache' },
    });
  } catch (e) {
    return new Response('Not found', { status: 404 });
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const w = mainWin || licenceWin;
    if (!w) return;
    if (w.isMinimized()) w.restore();
    w.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('app', serve);
    // the app only needs to put share links on the clipboard
    session.defaultSession.setPermissionRequestHandler((wc, permission, done) => done(permission === 'clipboard-sanitized-write'));
    licence = loadLicence();
    buildMenu();
    openFirst();
    app.on('activate', () => BrowserWindow.getAllWindows().length || openFirst());
  });
  app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
}
