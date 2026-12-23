/* Stage Plot Builder desktop: the same web app, in its own window. */
const { app, BrowserWindow, Menu, clipboard, dialog, ipcMain, protocol, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const SITE = 'https://www.mikeplattaudio.com/stageplotbuilder';
const WEB = app.isPackaged ? path.join(__dirname, 'web') : path.join(__dirname, '..');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.gz': 'application/octet-stream',
};

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

let mainWin = null;

ipcMain.on('desktop-info', (e) => {
  e.returnValue = { version: app.getVersion(), webUrl: SITE };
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
        { label: 'Stage Plot Builder website', click: () => openOutside(SITE) },
      ],
    },
  ]));
}

/* ------------------------------------------------------------ start */

async function serve(req) {
  const u = new URL(req.url);
  if (u.host !== 'spb') return new Response('Not found', { status: 404 });
  const file = path.normalize(path.join(WEB, decodeURIComponent(u.pathname)));
  if (!file.startsWith(WEB + path.sep)) return new Response('Not found', { status: 404 });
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
    if (!mainWin) return;
    if (mainWin.isMinimized()) mainWin.restore();
    mainWin.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('app', serve);
    // the app only needs to put share links on the clipboard
    session.defaultSession.setPermissionRequestHandler((wc, permission, done) => done(permission === 'clipboard-sanitized-write'));
    buildMenu();
    openMain();
    app.on('activate', () => BrowserWindow.getAllWindows().length || openMain());
  });
  app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
}
