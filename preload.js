const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('stickyNative', {
  platform: process.platform,
  float: (on) => ipcRenderer.invoke('win:float', on),
  place: (p) => ipcRenderer.invoke('win:place', p),
  show: () => ipcRenderer.invoke('win:show'),
  badge: (t) => ipcRenderer.invoke('badge', t),
  traySet: (o) => ipcRenderer.invoke('tray:set', o),
  trayRemove: () => ipcRenderer.invoke('tray:remove'),
  onTray: (cb) => ipcRenderer.on('tray:click', (_e, id) => cb(id)),
});
