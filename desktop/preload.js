const { contextBridge, ipcRenderer } = require('electron');

if (location.host === 'licence') {
  contextBridge.exposeInMainWorld('licenceApi', {
    get: () => ipcRenderer.invoke('licence-get'),
    activate: (text) => ipcRenderer.invoke('licence-activate', String(text)),
    pick: () => ipcRenderer.invoke('licence-pick'),
    done: () => ipcRenderer.invoke('licence-done'),
  });
} else if (location.host === 'spb') {
  // Ready before the web app's own scripts: it uses this to unlock everything.
  contextBridge.exposeInMainWorld('SPB_DESKTOP', ipcRenderer.sendSync('desktop-info'));
}
