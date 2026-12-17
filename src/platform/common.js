// Alprogram fájlnév-jelöltek: O0004, O4, 0004, O0004.NC ...
export function subNames(num) {
  const p4 = String(num).padStart(4, '0');
  const bases = [`O${p4}`, `O${num}`, p4, String(num)];
  const exts = ['', '.NC', '.nc', '.txt', '.TXT', '.ISO', '.iso', '.PRG', '.prg', '.EIA', '.eia', '.MIN', '.min'];
  const out = [];
  for (const b of bases) for (const e of exts) out.push(b + e);
  return out;
}

// a program száma a fájl tartalmából (O1234, :1234, <O1234…>) vagy a fájlnévből
export function progNumOf(text, name) {
  const m = /^[ \t]*%?[ \t]*(?:<\s*O?0*(\d+)[^>]*>|[O:]0*(\d+))/im.exec(text || '');
  if (m) return parseInt(m[1] ?? m[2], 10);
  const n = /O?0*(\d+)/i.exec(String(name || '').replace(/\.[^.]*$/, ''));
  return n ? parseInt(n[1], 10) : null;
}
// alprogram-keresés: a fájlnevek indexe egy mappában -> a keresett számok
export function matchSubs(items, nums) {
  const names = new Map(items.filter(i => !i.dir).map(i => [i.name.toUpperCase(), i.name]));
  const hit = new Map();
  for (const n of nums) for (const nm of subNames(n)) { const real = names.get(nm.toUpperCase()); if (real) { hit.set(n, real); break; } }
  return hit;
}

export const APP_DIR = 'CNC-Editor';
export function sideDir(side) { return side === 'P' ? 'programok' : side === 'L' ? 'bal' : 'jobb'; }
// gépek listája: ['Eszterga 1', …] vagy [{ id, dirs: ['L','R'] | ['P'] }]
export function libDirs(machines) { return machines.map(m => typeof m === 'string' ? { id: m, dirs: ['L', 'R'] } : { id: m.id, dirs: m.dirs || ['L', 'R'] }); }
