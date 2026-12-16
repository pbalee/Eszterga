// Alprogram fájlnév-jelöltek: O0004, O4, 0004, O0004.NC ...
export function subNames(num) {
  const p4 = String(num).padStart(4, '0');
  const bases = [`O${p4}`, `O${num}`, p4, String(num)];
  const exts = ['', '.NC', '.nc', '.txt', '.TXT', '.ISO', '.iso', '.PRG', '.prg', '.EIA', '.eia', '.MIN', '.min'];
  const out = [];
  for (const b of bases) for (const e of exts) out.push(b + e);
  return out;
}

export const APP_DIR = 'CNC-Editor';
export function sideDir(side) { return side === 'P' ? 'programok' : side === 'L' ? 'bal' : 'jobb'; }
// gépek listája: ['Eszterga 1', …] vagy [{ id, dirs: ['L','R'] | ['P'] }]
export function libDirs(machines) { return machines.map(m => typeof m === 'string' ? { id: m, dirs: ['L', 'R'] } : { id: m.id, dirs: m.dirs || ['L', 'R'] }); }
