const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('yalynka', {
  openExternal: (url) => ipcRenderer.invoke('yalynka:open-external', url),
  getVersion: () => ipcRenderer.invoke('yalynka:app-version')
});
