const { contextBridge, ipcRenderer } = require('electron');

// Ready before the web app's own scripts, so they know they run on the desktop.
if (location.host === 'spb') contextBridge.exposeInMainWorld('SPB_DESKTOP', ipcRenderer.sendSync('desktop-info'));
