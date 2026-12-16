// Asztali (Electron) platform: Windows és Arch Linux
import { APP_DIR, sideDir, subNames, libDirs } from './common.js';

export class ElectronPlatform {
  constructor(n) { this.kind = 'electron'; this.n = n; this.base = null; }
  async init() {
    const cfg = await this.n.getConfig();
    this.base = cfg.dataFolder || (await this.n.defaultFolder());
  }
  appDir() { return this.n.join(this.base, APP_DIR); }
  label() { return 'Asztali'; }
  dataFolderLabel() { return this.appDir(); }
  async chooseDataFolder() {
    const p = await this.n.pickFolder();
    if (!p) return null;
    this.base = p;
    const cfg = await this.n.getConfig(); cfg.dataFolder = p; await this.n.setConfig(cfg);
    await this.n.mkdirp(this.appDir());
    return this.dataFolderLabel();
  }
  async loadSettings() {
    if (!this.base) await this.init();
    try { return JSON.parse(await this.n.readFile(this.n.join(this.appDir(), 'settings.json'), 'utf8')); } catch { return null; }
  }
  async saveSettings(s) {
    await this.n.mkdirp(this.appDir());
    await this.n.writeFile(this.n.join(this.appDir(), 'settings.json'), JSON.stringify(s, null, 2), 'utf8');
  }
  async openProgram() {
    const p = await this.n.openFile(this.appDir());
    if (!p) return null;
    return { name: this.n.basename(p), text: await this.n.readFile(p), ref: { type: 'path', path: p } };
  }
  async saveProgram(ref, text) { await this.n.writeFile(ref.path, text); return ref; }
  async saveProgramAs(name, text, dir) {
    const p = await this.n.saveFile(dir || this.appDir(), name);
    if (!p) return null;
    await this.n.writeFile(p, text);
    return { name: this.n.basename(p), ref: { type: 'path', path: p } };
  }
  libPath(machine, side) { return this.n.join(this.appDir(), machine, sideDir(side)); }
  async ensureLibrary(machines) { for (const m of libDirs(machines)) for (const s of m.dirs) await this.n.mkdirp(this.libPath(m.id, s)); }
  async listLibrary(machine, side) {
    const d = this.libPath(machine, side);
    const items = await this.n.listDir(d).catch(() => []);
    return items.filter(i => !i.dir && !i.name.startsWith('.')).map(i => ({ name: i.name, ref: { type: 'path', path: this.n.join(d, i.name) } }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  async readRef(ref) { return this.n.readFile(ref.path); }
  async saveToLibrary(machine, side, name, text) {
    const d = this.libPath(machine, side); await this.n.mkdirp(d);
    const p = this.n.join(d, name); await this.n.writeFile(p, text);
    return { type: 'path', path: p };
  }
  async resolveSubs(ref, nums) {
    const out = new Map();
    if (!ref || ref.type !== 'path') return out;
    const dir = this.n.dirname(ref.path);
    const items = await this.n.listDir(dir).catch(() => []);
    const names = new Map(items.filter(i => !i.dir).map(i => [i.name.toUpperCase(), i.name]));
    for (const n of nums) {
      for (const nm of subNames(n)) {
        const real = names.get(nm.toUpperCase());
        if (real) { out.set(n, await this.n.readFile(this.n.join(dir, real))); break; }
      }
    }
    return out;
  }
}
