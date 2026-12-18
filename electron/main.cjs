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

// ---- Fájlhozzáférés korlátozása ----
// A felület csak olyan mappákban olvashat/írhat, amelyeket a felhasználó maga választott ki
// (megnyitás/mentés ablak, mappaválasztó, behúzott fájl), valamint a program saját adatmappájában.
// A jóváhagyott mappák listáját csak a fő folyamat írja (külön fájl, a felület nem tudja módosítani).
const rootsPath = () => path.join(app.getPath('userData'), 'approved-folders.json');
const defaultFolder = () => PORTABLE_DIR || app.getPath('documents');
let roots = null;
let migrating = 0;   // frissítés utáni első indítás: a korábbi munkamenet mappái egyszer átvehetők
const norm = (p) => { const r = path.resolve(String(p)); return process.platform === 'win32' ? r.toLowerCase() : r; };
async function loadRoots() {
  if (roots) return roots;
  roots = new Set();
  try { for (const r of JSON.parse(await fs.readFile(rootsPath(), 'utf8'))) roots.add(r); }
  catch {
    // első indítás ezzel a verzióval: a korábbi beállításokban szereplő mappák átvétele
    const cfg = await readCfg();
    const walk = (v) => { if (typeof v === 'string') { if (path.isAbsolute(v) && v.length < 1024) roots.add(norm(path.extname(v) && !v.endsWith(path.sep) ? path.dirname(v) : v)); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(cfg);
    try { walk(JSON.parse(await fs.readFile(path.join(cfg.dataFolder || defaultFolder(), 'CNC-Editor', 'settings.json'), 'utf8'))); } catch { /* */ }
    migrating = Date.now();
    await saveRoots();
  }
  return roots;
}
async function saveRoots() { try { await fs.mkdir(path.dirname(rootsPath()), { recursive: true }); await fs.writeFile(rootsPath(), JSON.stringify([...roots], null, 1)); } catch { /* */ } }
async function approve(dir) {
  await loadRoots();
  const n = norm(dir);
  if (n === norm(path.parse(n).root)) return;          // teljes meghajtót / gyökeret nem hagyunk jóvá
  if (!roots.has(n)) { roots.add(n); await saveRoots(); }
}
function bad(p) { return typeof p !== 'string' || !p || p.length > 4096 || p.includes('\0') || !path.isAbsolute(p); }
async function allowed(p) {
  if (bad(p)) return false;
  const n = norm(p);
  const base = [norm(defaultFolder()), norm(app.getPath('userData'))];
  for (const r of [...base, ...(await loadRoots())]) if (n === r || n.startsWith(r.endsWith(path.sep) ? r : r + path.sep)) return true;
  return false;
}
async function guard(p) { if (!(await allowed(p))) throw new Error('A program ehhez a helyhez nem fér hozzá: ' + p + ' – nyisd meg vagy válaszd ki a mappát a program ablakában.'); }
ipcMain.handle('migrateRoots', async (_e, list) => {
  await loadRoots();
  if (!migrating || Date.now() - migrating > 120000 || !Array.isArray(list)) return false;
  migrating = 0;
  for (const p of list.slice(0, 500)) if (!bad(p)) roots.add(norm(path.dirname(p)));
  await saveRoots(); return true;
});
ipcMain.on('approveDropped', (_e, p) => { if (!bad(p)) approve(path.dirname(p)); });

function createWindow() {
  const win = new BrowserWindow({
    width: 1500, height: 900, minWidth: 700, minHeight: 500,
    title: 'Eszterga CNC Editor',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  // nem mentett változás: a böngészős beforeunload kérdést itt natív ablakkal kérdezzük
  win.webContents.on('will-prevent-unload', (e) => {
    const r = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Kilépés mentés nélkül', 'Mégse'], defaultId: 1, cancelId: 1, title: 'Nem mentett változás', message: 'Van nem mentett program. A munkamenet (a nem mentett módosításokkal együtt) megmarad, következő indításkor folytathatod. Kilépsz?' });
    // will-prevent-unload: az e.preventDefault() itt FELÜLBÍRÁLJA a beforeunload tiltást,
    // vagyis engedi a bezárást (Electron dokumentáció). 0 = „Kilépés mentés nélkül” → bezár, 1 = „Mégse” → marad.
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
ipcMain.handle('defaultFolder', () => defaultFolder());
// a programmal szállított szövegfájl (pl. licencjegyzék) – csak a www mappából, csak fájlnév
ipcMain.handle('readAppFile', (_e, name) => fs.readFile(path.join(__dirname, '..', 'www', path.basename(String(name))), 'utf8'));
const ENC = new Set(['latin1', 'utf8', 'utf-8']);
const enc = (e) => (ENC.has(e) ? e : 'latin1');
// NC programok: latin1 (bájthű olvasás/írás), beállítások: utf8
ipcMain.handle('readFile', async (_e, p, e) => { await guard(p); return fs.readFile(p, enc(e)); });
ipcMain.handle('writeFile', async (_e, p, text, e) => { await guard(p); await fs.mkdir(path.dirname(p), { recursive: true }); await fs.writeFile(p, String(text), enc(e)); });
ipcMain.handle('mkdirp', async (_e, p) => { await guard(p); return fs.mkdir(p, { recursive: true }); });
ipcMain.handle('listDir', async (_e, p) => { await guard(p); return (await fs.readdir(p, { withFileTypes: true })).map(d => ({ name: d.name, dir: d.isDirectory() })); });
ipcMain.handle('openFile', async (e, dir) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: dir, properties: ['openFile'], filters: [{ name: 'Minden fájl', extensions: ['*'] }, { name: 'NC programok', extensions: ['nc', 'txt', 'iso', 'prg', 'cnc', 'tap'] }] });
  if (r.canceled) return null; await approve(path.dirname(r.filePaths[0])); return r.filePaths[0];
});
ipcMain.handle('openFiles', async (e, dir) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: dir, properties: ['openFile', 'multiSelections'], title: 'Alprogramok kiválasztása (több is)' });
  if (r.canceled) return []; for (const f of r.filePaths) await approve(path.dirname(f)); return r.filePaths;
});
ipcMain.handle('saveFile', async (e, dir, name) => {
  const r = await dialog.showSaveDialog(BrowserWindow.fromWebContents(e.sender), { defaultPath: path.join(dir || app.getPath('documents'), name || 'O0001') });
  if (r.canceled || !r.filePath) return null; await approve(path.dirname(r.filePath)); return r.filePath;
});
ipcMain.handle('pickFolder', async (e, title) => {
  const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { properties: ['openDirectory', 'createDirectory'], title: title || 'Adatmappa (ebben jön létre a CNC-Editor mappa)' });
  if (r.canceled) return null; await approve(r.filePaths[0]); return r.filePaths[0];
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
