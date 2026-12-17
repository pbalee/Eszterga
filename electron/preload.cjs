// Biztonságos híd a webes felület és a fájlrendszer között
const { contextBridge, ipcRenderer, webUtils } = require('electron');
const path = require('path');

const inv = (ch) => (...a) => ipcRenderer.invoke(ch, ...a);

contextBridge.exposeInMainWorld('cncNative', {
  getConfig: inv('getConfig'), setConfig: inv('setConfig'), defaultFolder: inv('defaultFolder'),
  readFile: inv('readFile'), writeFile: inv('writeFile'), mkdirp: inv('mkdirp'), listDir: inv('listDir'),
  openFile: inv('openFile'), openFiles: inv('openFiles'), saveFile: inv('saveFile'), pickFolder: inv('pickFolder'),
  pathForFile: (f) => { try { return webUtils.getPathForFile(f) || ''; } catch { return ''; } },
  join: (...p) => path.join(...p), basename: (p) => path.basename(p), dirname: (p) => path.dirname(p),
});
