// Android (Capacitor) platform – a saját CncFs natív bővítményen keresztül (Storage Access Framework)
// Így pendrive (USB OTG), memóriakártya és belső tár is elérhető, és az eredeti fájl felülírható.
import { APP_DIR, sideDir, subNames, libDirs } from './common.js';
import { registerPlugin } from '@capacitor/core';

const CncFs = registerPlugin('CncFs');

const LS_SETTINGS = 'cnc-editor-settings';
const LS_TREE = 'cnc-editor-tree';

export class AndroidPlatform {
  constructor() {
    this.kind = 'android';
    this.fs = CncFs;
    this.tree = localStorage.getItem(LS_TREE) || null;
    this.treeName = localStorage.getItem(LS_TREE + '-name') || null;
  }
  label() { return 'Android'; }
  dataFolderLabel() { return this.tree ? (this.treeName || 'kiválasztott mappa') + '/' + APP_DIR : 'nincs kiválasztva – válassz mappát (pl. a memóriakártyán)'; }
  async chooseDataFolder() {
    const r = await this.fs.pickFolder();
    if (!r || !r.uri) return null;
    this.tree = r.uri; this.treeName = r.name || '';
    localStorage.setItem(LS_TREE, this.tree); localStorage.setItem(LS_TREE + '-name', this.treeName);
    await this.fs.ensureDir({ tree: this.tree, path: APP_DIR });
    return this.dataFolderLabel();
  }
  async loadSettings() {
    if (this.tree) {
      try { const r = await this.fs.readPath({ tree: this.tree, path: APP_DIR + '/settings.json', enc: 'utf8' }); return JSON.parse(r.text); } catch { /* */ }
    }
    try { return JSON.parse(localStorage.getItem(LS_SETTINGS) || 'null'); } catch { return null; }
  }
  async saveSettings(s) {
    const txt = JSON.stringify(s, null, 2);
    localStorage.setItem(LS_SETTINGS, txt);
    if (this.tree) await this.fs.writePath({ tree: this.tree, path: APP_DIR + '/settings.json', text: txt, enc: 'utf8' });
  }
  async openProgram() {
    const r = await this.fs.pickFile();
    if (!r || !r.uri) return null;
    return { name: r.name, text: r.text, ref: { type: 'uri', uri: r.uri, name: r.name } };
  }
  async saveProgram(ref, text) {
    if (ref.type === 'uri') await this.fs.writeUri({ uri: ref.uri, text });
    else if (ref.type === 'tree') await this.fs.writePath({ tree: ref.tree, path: ref.path, text });
    return ref;
  }
  async saveProgramAs(name, text) {
    const r = await this.fs.createFile({ name, text });
    if (!r || !r.uri) return null;
    return { name: r.name || name, ref: { type: 'uri', uri: r.uri, name: r.name || name } };
  }
  libPath(machine, side) { return `${APP_DIR}/${machine}/${sideDir(side)}`; }
  async ensureLibrary(machines) {
    if (!this.tree) return;
    for (const m of libDirs(machines)) for (const s of m.dirs) await this.fs.ensureDir({ tree: this.tree, path: this.libPath(m.id, s) });
  }
  async listLibrary(machine, side) {
    if (!this.tree) return [];
    const path = this.libPath(machine, side);
    try {
      const r = await this.fs.listDir({ tree: this.tree, path });
      return (r.items || []).filter(i => !i.dir && !i.name.startsWith('.'))
        .map(i => ({ name: i.name, ref: { type: 'tree', tree: this.tree, path: path + '/' + i.name, dir: path, name: i.name } }))
        .sort((a, b) => a.name.localeCompare(b.name));
    } catch { return []; }
  }
  async readRef(ref) {
    if (ref.type === 'tree') return (await this.fs.readPath({ tree: ref.tree, path: ref.path })).text;
    return (await this.fs.readUri({ uri: ref.uri })).text;
  }
  async saveToLibrary(machine, side, name, text) {
    if (!this.tree) throw new Error('Előbb válaszd ki az adatmappát (Beállítások → Adatmappa).');
    const path = this.libPath(machine, side) + '/' + name;
    await this.fs.writePath({ tree: this.tree, path, text });
    return { type: 'tree', tree: this.tree, path, dir: this.libPath(machine, side), name };
  }
  async resolveSubs(ref, nums) {
    const out = new Map();
    if (!ref || ref.type !== 'tree') return out;
    let items = [];
    try { items = (await this.fs.listDir({ tree: ref.tree, path: ref.dir })).items || []; } catch { return out; }
    const names = new Map(items.filter(i => !i.dir).map(i => [i.name.toUpperCase(), i.name]));
    for (const n of nums) for (const nm of subNames(n)) {
      const real = names.get(nm.toUpperCase());
      if (real) { try { out.set(n, (await this.fs.readPath({ tree: ref.tree, path: ref.dir + '/' + real })).text); } catch { /* */ } break; }
    }
    return out;
  }
}
