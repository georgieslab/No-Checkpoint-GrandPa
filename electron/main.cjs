const path = require('node:path');
const { app, BrowserWindow, Menu } = require('electron');

app.setName('No Checkpoints, Grandpa');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}

let mainWindow = null;

function createWindow() {
  Menu.setApplicationMenu(null);

  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    useContentSize: true,
    title: 'No Checkpoints, Grandpa',
    backgroundColor: '#06171b',
    autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'build-assets', 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow = win;

  win.webContents.on('context-menu', (e) => {
    e.preventDefault();
  });

  // Fullscreen toggle with F11 or Alt+Enter; Escape passes straight through to the game.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const isF11 = input.key === 'F11';
    const isAltEnter = input.alt && input.key === 'Enter';
    if (isF11 || isAltEnter) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });

  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  win.on('closed', () => {
    mainWindow = null;
  });
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
