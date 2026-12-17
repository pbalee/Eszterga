// Eszterga CNC Editor – asztali változat (Windows, Arch Linux)
const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs/promises');

// Hordozható mód (Windows): minden adat a program .exe-je mellé kerül.
//  - hordozható .exe: PORTABLE_EXECUTABLE_DIR (az .exe mappája)
//  - zip változat: a kicsomagolt mappa (process.execPath mellett)
const fsSync = require('fs');
function exeDir() {
  if (process.env.PORTABLE_EXECUTABLE_DIR) return process.env.PORTABLE_EXECUTABLE_DIR;
  if (process.platform === 'win32' && app.isPackaged) return path.dirname(process.execPath);
  return null;
}
function writable(dir) {
  try { fsSync.mkdirSync(dir, { recursive: true }); const t = path.join(dir, '.irasteszt'); fsSync.writeFileSync(t, 'x'); fsSync.unlinkSync(t); return true; } catch { return false; }
}
const PORTABLE_DIR = (() => { const d = exeDir(); return d && writable(path.join(d, 'CNC-Editor')) ? d : null; })();
if (PORTABLE_DIR) {
  // a program saját belső adatai (ablakbeállítás, gyorsítótár) is az .exe mellé
  const sys = path.join(PORTABLE_DIR, 'CNC-Editor', '.rendszer');
  app.setPath('userData', sys);
  app.setPath('sessionData', sys);
  app.setPath('crashDumps', path.join(sys, 'crash'));
  // Windowson rejtett mappa legyen
  if (process.platform === 'win32') { try { fsSync.mkdirSync(sys, { recursive: true }); require('child_process').execFile('attrib', ['+h', sys], () => {}); } catch { /* */ } }
}

const cfgPath = () => path.join(app.getPath('userData'), 'config.json');

async function readCfg() { try { return JSON.parse(await fs.readFile(cfgPath(), 'utf8')); } catch { return {}; } }

function createWindow() {
  const win = new BrowserWindow({
    width: 1500, height: 900, minWidth: 700, minHeight: 500,
    title: 'Eszterga CNC Editor',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: false },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  // nem mentett változás: a böngészős beforeunload kérdést itt natív ablakkal kérdezzük
  win.webContents.on('will-prevent-unload', (e) => {
    const r = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Kilépés mentés nélkül', 'Mégse'], defaultId: 1, cancelId: 1, title: 'Nem mentett változás', message: 'Van nem mentett program. A munkamenet (a nem mentett módosításokkal együtt) megmarad, következő indításkor folytathatod. Kilépsz?' });
    if (r === 0) e.preventDefault();
  });
  // behúzott fájl / link soha ne cserélje le az ablak tartalmát (a megnyitást a felület intézi)
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F12') win.webContents.toggleDevTools();
  });
}

ipcMain.handle('getConfig', () => readCfg());
ipcMain.handle('setConfig', async (_e, c) => { await fs.mkdir(path.dirname(cfgPath()), { recursive: true }); await fs.writeFile(cfgPath(), JSON.stringify(c, null, 2)); });
ipcMain.handle('defaultFolder', () => PORTABLE_DIR || app.getPath('documents'));
// NC programok: latin1 (bájthű olvasás/írás), beállítások: utf8
ipcMain.handle('readFile', (_e, p, enc) => fs.readFile(p, enc || 'latin1'));
ipcMain.handle('writeFile', async (_e, p, text, enc) => { await fs.mkdir(path.dirname(p), { recursive: true }); await fs.writeFile(p, text, enc || 'latin1'); });
ipcMain.handle('mkdirp', (_e, p) => fs.mkdir(p, { recursive: true }));
ipcMain.handle('listDir', async (_e, p) => (await fs.readdir(p, { withFileTypes: true })).map(d => ({ name: d.name, dir: d.isDirectory() })));
ipcMain.handle('openFile', async (e, dir) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: dir, properties: ['openFile'], filters: [{ name: 'Minden fájl', extensions: ['*'] }, { name: 'NC programok', extensions: ['nc', 'txt', 'iso', 'prg', 'cnc', 'tap'] }] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('openFiles', async (e, dir) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: dir, properties: ['openFile', 'multiSelections'], title: 'Alprogramok kiválasztása (több is)' });
  return r.canceled ? [] : r.filePaths;
});
ipcMain.handle('saveFile', async (e, dir, name) => {
  const r = await dialog.showSaveDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: path.join(dir || app.getPath('documents'), name || 'O0001') });
  return r.canceled ? null : r.filePath;
});
ipcMain.handle('pickFolder', async (e, title) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { properties: ['openDirectory', 'createDirectory'], title: title || 'Adatmappa (ebben jön létre a CNC-Editor mappa)' });
  return r.canceled ? null : r.filePaths[0];
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
