const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, screen, shell } = require('electron');
const path = require('path');

const isMac = process.platform === 'darwin';
let win = null;
let tray = null;
let quitting = false;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 260,
    minHeight: 300,
    title: 'Sticky Board',
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    backgroundColor: '#ffffff',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: !isMac,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
    },
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); if (url.startsWith('https://')) shell.openExternal(url); }
  });
  // With a menu bar item on macOS, closing the window only hides it.
  win.on('close', (e) => {
    if (isMac && tray && !quitting) { e.preventDefault(); win.hide(); }
  });
  win.on('closed', () => { win = null; });
}

const single = app.requestSingleInstanceLock();
if (!single) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { win.show(); win.focus(); } });
  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => { if (win) win.show(); else createWindow(); });
  });
}
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { if (!isMac) app.quit(); });

ipcMain.handle('win:float', (_e, on) => {
  if (!win) return false;
  win.setAlwaysOnTop(!!on, 'floating');
  if (isMac) {
    win.setVisibleOnAllWorkspaces(!!on, { visibleOnFullScreen: true });
    win.setWindowButtonVisibility(!on);
  }
  return true;
});

ipcMain.handle('win:place', (_e, p = {}) => {
  if (!win) return null;
  const wa = screen.getDisplayMatching(win.getBounds()).workArea;
  const b = win.getBounds();
  const w = Math.min(p.width || b.width, wa.width);
  const h = Math.min(p.height || b.height, wa.height);
  const m = p.margin || 0;
  let x, y;
  if (p.anchor === 'top_right') { x = wa.x + wa.width - w - m; y = wa.y + m; }
  else if (p.anchor === 'top_left') { x = wa.x + m; y = wa.y + m; }
  else { x = wa.x + (wa.width - w) / 2; y = wa.y + (wa.height - h) / 2; }
  win.setBounds({ x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) });
  return { width: w, height: h };
});

ipcMain.handle('win:show', () => { if (win) { win.show(); win.focus(); } });

ipcMain.handle('badge', (_e, text) => {
  if (isMac && app.dock) app.dock.setBadge(text || '');
  else if (process.platform === 'linux') app.setBadgeCount(Number(text) || 0);
  return true;
});

function trayImage() {
  if (isMac) return nativeImage.createFromPath(path.join(__dirname, 'build', 'trayTemplate.png'));
  return nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.png')).resize({ width: 16, height: 16 });
}

ipcMain.handle('tray:set', (_e, o = {}) => {
  if (!tray) {
    tray = new Tray(trayImage());
    if (!isMac) tray.on('click', () => { if (win) { win.show(); win.focus(); } });
  }
  tray.setToolTip(String(o.toolTip || 'Sticky Board').slice(0, 100));
  if (isMac) tray.setTitle(String(o.title || '').slice(0, 30));
  const items = (o.menu || []).map((m) =>
    m.type === 'separator'
      ? { type: 'separator' }
      : { label: String(m.label || '').slice(0, 80), click: () => win && win.webContents.send('tray:click', m.id) }
  );
  items.push({ type: 'separator' }, { label: 'Quit Sticky Board', click: () => { quitting = true; app.quit(); } });
  tray.setContextMenu(Menu.buildFromTemplate(items));
  return true;
});

ipcMain.handle('tray:remove', () => {
  if (tray) { tray.destroy(); tray = null; }
  return true;
});
