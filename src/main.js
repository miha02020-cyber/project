const { app, BrowserWindow, ipcMain, shell, session } = require('electron');
const path = require('node:path');

const APP_NAME = 'YALYNKA BROWSER';
let mainWindow;

app.setName(APP_NAME);

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 980,
    minHeight: 650,
    backgroundColor: '#07110d',
    title: APP_NAME,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  const ses = session.fromPartition('persist:yalynka');
  ses.setPermissionRequestHandler((_wc, permission, callback) => {
    const allowed = new Set(['media', 'notifications', 'geolocation', 'fullscreen']);
    callback(allowed.has(permission));
  });

  ipcMain.handle('yalynka:open-external', async (_event, url) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        await shell.openExternal(parsed.href);
        return true;
      }
    } catch {}
    return false;
  });

  ipcMain.handle('yalynka:app-version', () => app.getVersion());
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
