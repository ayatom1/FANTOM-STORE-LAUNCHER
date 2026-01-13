const { app, BrowserWindow, ipcMain, Tray, Menu } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');
const log = require('electron-log');

// Configure logging
autoUpdater.logger = log;
autoUpdater.logger.transports.file.level = 'info';
log.info('App starting...');

let mainWindow;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1143,
    height: 716,
    frame: false, // Custom titlebar needed later, user asked for custom setup
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    autoHideMenuBar: true,
    backgroundColor: '#000000',
    icon: path.join(__dirname, '../app/favicon.ico')
  });

  const isDev = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Handle Close to Tray
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
    return false;
  });

  // Check for updates on load (only in prod usually, but logic allows triggering)
  mainWindow.webContents.on('did-finish-load', () => {
    if (!isDev) autoUpdater.checkForUpdatesAndNotify();
  });
}

// Tray Setup
function createTray() {
  const iconPath = path.join(__dirname, '../app/favicon.ico');
  tray = new Tray(iconPath);
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open Launcher', click: () => mainWindow.show() },
    {
      label: 'Quit', click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setToolTip('FANTOM Launcher');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    mainWindow.show();
  });
}

app.on('ready', () => {
  createWindow();
  createTray();

  // Update Config
  autoUpdater.autoDownload = false; // User wants manual button press
});

app.on('window-all-closed', function () {
  // Do nothing, keep app running in tray
});

app.on('activate', function () {
  if (mainWindow === null) createWindow();
});

// --- Auto Updater IPC ---

// Check for updates
ipcMain.on('check_update', () => {
  if (process.env.NODE_ENV === 'development') {
    // Mock for Dev
    setTimeout(() => {
      mainWindow.webContents.send('update_available', { version: '1.1.0' });
    }, 2000);
    return;
  }
  autoUpdater.checkForUpdates();
});

// Download update
ipcMain.on('download_update', () => {
  if (process.env.NODE_ENV === 'development') {
    // Mock Progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      mainWindow.webContents.send('update_progress', { percent: progress });
      if (progress >= 100) {
        clearInterval(interval);
        mainWindow.webContents.send('update_downloaded');
      }
    }, 500);
    return;
  }
  autoUpdater.downloadUpdate();
});

// Restart and Install
ipcMain.on('restart_app', () => {
  autoUpdater.quitAndInstall();
});

// Events forwarding
autoUpdater.on('checking-for-update', () => {
  mainWindow.webContents.send('checking_update');
});

autoUpdater.on('update-available', (info) => {
  mainWindow.webContents.send('update_available', info);
});

autoUpdater.on('update-not-available', () => {
  mainWindow.webContents.send('update_not_available');
});

autoUpdater.on('error', (err) => {
  mainWindow.webContents.send('update_error', err.toString());
});

autoUpdater.on('download-progress', (progressObj) => {
  mainWindow.webContents.send('update_progress', progressObj);
});

autoUpdater.on('update-downloaded', () => {
  mainWindow.webContents.send('update_downloaded');
});
