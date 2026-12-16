// Maró értelmező: Fanuc (pl. 31i) és Mazak EIA vezérlésű 5 tengelyes (A/C) gépekhez
// Tengelyek: X Y Z (mm), A C (fok). Belül gépkoordinátában követjük a szerszámcsúcsot.
import { parseProgram } from './parse.js';
import { evalExpr } from './expr.js';

export const MILL_DEFAULTS = {
  control: 'fanuc',            // 'fanuc' | 'mazak'
  rapid: 30000,                // mm/perc
  rapidRot: 10000,             // fok/perc
  toolChange: 4,               // s
  ref1: { x: 0, y: 0, z: 0, a: 0, c: 0 },   // G28 referenciapont (gépkoordináta)
  ref2: { x: 0, y: 0, z: 0, a: 0, c: 0 },   // G30 P2
  toolLenBase: 11000, toolDiaBase: 13000,   // szerszámtábla változók (Mazak: 60000 / 61000)
  curToolVar: 0,               // aktuális szerszám rendszerváltozó (Mazak: 3020)
  maxSteps: 300000,
  // kinematika a munkadarab nézethez
  kin: { pivotY: 0, pivotZ: 0, aSign: 1, cSign: 1 },   // A forgáspont eltolása a G54 nullponttól (gép Y, Z)
};

const AX = ['x', 'y', 'z', 'a', 'c'];
const AXU = { X: 'x', Y: 'y', Z: 'z', A: 'a', C: 'c' };
const G65_ARGS = { A: 1, B: 2, C: 3, I: 4, J: 5, K: 6, D: 7, E: 8, F: 9, H: 11, M: 13, Q: 17, R: 18, S: 19, T: 20, U: 21, V: 22, W: 23, X: 24, Y: 25, Z: 26 };
const RAD = Math.PI / 180;

function splitPrograms(parsed) {
  const progs = new Map();
  parsed.forEach((p, i) => { if (p.prog != null && !progs.has(p.prog)) progs.set(p.prog, i); });
  return progs;
}

// Munkadarab-nullpont változók: G54..G59 = #5221.. (+20), tengely-index 0..4 (X Y Z A C)
// G54.1 Pn = #7001 + 20*(n-1)
export function wcsBase(wcs) {
  if (typeof wcs === 'number') return 5201 + 20 * (wcs - 53);
  return 7001 + 20 * (wcs.p - 1);
}
export function wcsName(w) { return typeof w === 'number' ? 'G' + w : 'G54.1 P' + w.p; }

export function interpretMill(text, opts = {}) {
  const o = { ...MILL_DEFAULTS, ...opts, kin: { ...MILL_DEFAULTS.kin, ...(opts.kin || {}) } };
  const mazak = o.control === 'mazak';
  if (mazak && !opts.toolLenBase) { o.toolLenBase = 60000; o.toolDiaBase = 61000; o.curToolVar = o.curToolVar || 3020; }
  const parsed = parseProgram(text);
  const progStarts = splitPrograms(parsed);
  const warnings = []; const seenW = new Set();
  const warn = (line, msg, kind = 'warn') => { const k = line + '|' + msg; if (seenW.has(k)) return; seenW.add(k); warnings.push({ line, msg, kind }); };
  const trace = [];
  const externals = new Map();
  const assignLog = new Map();
  const readsEmpty = new Map(); // változó -> első sor, ahol érték nélkül olvasták
  let alarm = null;

  // ----- állapot -----
  const st = {
    m: { x: 0, y: 0, z: 0, a: 0, c: 0 },   // gépkoordináta (szerszámcsúcs)
    motion: 0, abs: true, plane: 17, feedMode: 94, F: 0, S: 0, spindle: 0,
    wcs: 54, toolActive: 0, toolNext: 0, H: 0, D: 0, lenComp: false, cutComp: 40,
    toolName: null, op: null,
  };
  // indulás: referenciaponton
  Object.assign(st.m, o.ref1);

  // ----- változók -----
  const common = new Map(); const localStack = [new Map()];
  let curLine = 0, curProg = 0;
  const modal = () => ({ 4001: st.motion, 4002: st.plane, 4003: st.abs ? 90 : 91, 4005: st.feedMode, 4007: st.cutComp, 4008: st.lenComp ? 43 : 49, 4014: typeof st.wcs === 'number' ? st.wcs : 54.1, 4107: st.D, 4109: st.F, 4111: st.H, 4119: st.S, 4120: st.toolActive });
  const vars = {
    get(n) {
      if (n === 0) return null;
      if (n >= 1 && n <= 33) { const v = localStack[localStack.length - 1].get(n); return v === undefined ? null : v; }
      if (n >= 4001 && n <= 4130) { const v = modal()[n]; return v === undefined ? null : v; }
      if (n >= 5001 && n <= 5005) { const w = toWork(st.m); return w[AX[n - 5001]]; }
      if (n >= 5021 && n <= 5025) return st.m[AX[n - 5021]];
      if (n >= 5041 && n <= 5045) { const w = toWork(st.m); return w[AX[n - 5041]]; }
      if (o.curToolVar && n === o.curToolVar) return st.toolActive;
      if (n === 3000) return null;
      const v = common.get(n);
      if (v === undefined || v === null) {
        if (!readsEmpty.has(n)) readsEmpty.set(n, { line: curLine, prog: curProg });
        return null;
      }
      return v;
    },
    set(n, v) {
      if (n === 0) return;
      if (n >= 1 && n <= 33) localStack[localStack.length - 1].set(n, v);
      else common.set(n, v);
    },
  };
  const initialVars = {};
  for (const [k, v] of Object.entries(o.vars || {})) {
    const n = parseInt(k, 10); const val = typeof v === 'number' ? v : parseFloat(v);
    if (isFinite(n) && isFinite(val)) { vars.set(n, val); initialVars[n] = val; }
  }
  // szerszámtábla -> változók
  for (const t of o.tools || []) {
    const n = parseInt(t.t, 10); if (!isFinite(n)) continue;
    if (isFinite(parseFloat(t.len))) { vars.set(o.toolLenBase + n, parseFloat(t.len)); initialVars[o.toolLenBase + n] = parseFloat(t.len); }
    if (isFinite(parseFloat(t.dia))) { vars.set(o.toolDiaBase + n, parseFloat(t.dia)); initialVars[o.toolDiaBase + n] = parseFloat(t.dia); }
  }
  const toolNames = new Map((o.tools || []).filter(t => t.name).map(t => [parseInt(t.t, 10), t.name]));
  const ev = e => evalExpr(e, vars);

  const offOf = (wcs) => {
    const b = wcsBase(wcs);
    const g = k => { const v = common.get(b + k); return v == null ? 0 : v; };
    return { x: g(0), y: g(1), z: g(2), a: g(3), c: g(4) };
  };
  const toWork = (m, wcs = st.wcs) => { const f = offOf(wcs); return { x: m.x - f.x, y: m.y - f.y, z: m.z - f.z, a: m.a - f.a, c: m.c - f.c }; };
  const toMach = (w, wcs = st.wcs) => { const f = offOf(wcs); return { x: w.x + f.x, y: w.y + f.y, z: w.z + f.z, a: w.a + f.a, c: w.c + f.c }; };
  const noteAssign = (n, v, p, e) => {
    if (e) { (e.assigns || (e.assigns = [])).push({ n, v }); e.raw = p.raw; }
    assignLog.set(n, { v, line: p.line, prog: curProg, raw: p.raw });
  };

  // ----- mozgás -----
  const rpm = () => st.S || 0;
  const feedRate = () => st.feedMode === 95 ? st.F * rpm() : st.F;  // mm/perc
  const lin = (from, to) => Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  const rot = (from, to) => Math.max(Math.abs(to.a - from.a), Math.abs(to.c - from.c));
  const mkSeg = (e, type, from, to, extra = {}) => {
    const L = extra.len ?? lin(from, to); const R = rot(from, to);
    if (L < 1e-9 && R < 1e-9 && !extra.full) return;
    let dur;
    if (type === 'rapid' || type === 'ref') dur = Math.max(L / o.rapid, R / o.rapidRot) * 60;
    else {
      const f = feedRate();
      if (f <= 0) { e.warn = e.warn || 'Nincs előtolás (F) vagy fordulat (S)'; dur = 0; }
      else dur = (L > 1e-9 ? L : R) / f * 60;
    }
    const seg = { type, from: { ...from }, to: { ...to }, len: L, dur, wcs: st.wcs, ...extra };
    e.segs.push(seg); e.dur += dur;
    st.m = { ...to };
  };
  // ív a munkasíkban (gépkoordinátában; a nullpont-eltolás tiszta eltolás)
  const mkArc = (e, from, to, cw, R, I, J, K, p) => {
    const pl = st.plane === 18 ? ['z', 'x', 'y'] : st.plane === 19 ? ['y', 'z', 'x'] : ['x', 'y', 'z'];
    const [u, v, h] = pl;
    const off = { x: I || 0, y: J || 0, z: K || 0 };
    let cu, cv, rad;
    const su = from[u], sv = from[v], eu = to[u], evv = to[v];
    const full = Math.hypot(eu - su, evv - sv) < 1e-6;
    if (R != null && !full) {
      const dx = eu - su, dy = evv - sv, c = Math.hypot(dx, dy);
      rad = Math.abs(R);
      const h2 = rad * rad - c * c / 4;
      if (h2 < -1e-3 * rad) e.warn = `Ív sugara (R${R}) kisebb a húr felénél`;
      const hh = Math.sqrt(Math.max(0, h2));
      const mx = (su + eu) / 2, my = (sv + evv) / 2, ux = dx / c, uy = dy / c;
      let side = cw ? -1 : 1; if (R < 0) side = -side;
      cu = mx + side * hh * -uy; cv = my + side * hh * ux;
    } else {
      if (R != null && full) { warn(p.line, 'Teljes kör R-rel nem értelmezhető', 'error'); return; }
      cu = su + off[u]; cv = sv + off[v];
      rad = Math.hypot(su - cu, sv - cv);
      const r2 = Math.hypot(eu - cu, evv - cv);
      if (!full && Math.abs(rad - r2) > 0.02) e.warn = `Ív: végpont sugara eltér (${rad.toFixed(3)} / ${r2.toFixed(3)})`;
    }
    const a0 = Math.atan2(sv - cv, su - cu);
    let sweep = Math.atan2(evv - cv, eu - cu) - a0;
    if (cw) { while (sweep >= -1e-9) sweep -= 2 * Math.PI; if (full) sweep = -2 * Math.PI; }
    else { while (sweep <= 1e-9) sweep += 2 * Math.PI; if (full) sweep = 2 * Math.PI; }
    const dh = to[h] - from[h];
    const len = Math.hypot(Math.abs(sweep) * rad, dh);
    mkSeg(e, 'arc', from, to, { len, arc: { u, v, h, cu, cv, rad, a0, sweep, dh }, full });
  };

  // ----- program-végrehajtás -----
  const firstProg = [...progStarts.entries()].sort((a, b) => a[1] - b[1])[0];
  const mainProgNum = firstProg ? firstProg[0] : null;
  const findSub = (num) => {
    if (progStarts.has(num) && num !== mainProgNum) return { lines: parsed, pc: progStarts.get(num) + 1, prog: num };
    if (externals.has(num)) return externals.get(num);
    const t = o.resolveSub && o.resolveSub(num);
    if (t) {
      const pl = parseProgram(t); const ps = splitPrograms(pl);
      const rec = { lines: pl, pc: ps.has(num) ? ps.get(num) + 1 : 0, prog: num };
      externals.set(num, rec); return rec;
    }
    return null;
  };
  let lines = parsed, pc = 0, prog = 0;
  const callStack = []; const loopStack = [];
  let steps = 0, ended = false;
  const lastCommentBefore = (ls, idx) => {
    for (let k = idx; k >= Math.max(0, idx - 3); k--) {
      const q = ls[k]; if (!q) continue;
      if (q.comment && (k === idx || q.words.length === 0)) return q.comment;
      if (k !== idx && q.words.length > 0) break;
    }
    return null;
  };
  const pushEntry = (p, extra) => ({
    line: p.line, prog, n: p.n, segs: [], dur: 0, sync: null, mcodes: [], gcodes: [],
    callLine: callStack.length ? callStack[0].callLine : null, subProg: prog || null,
    tool: st.toolActive ? 'T' + st.toolActive : null, toolName: st.toolName, op: st.op,
    F: st.F, S: st.S, feedMode: st.feedMode, motion: st.motion, wcs: st.wcs, abs: st.abs, plane: st.plane,
    m0: { ...st.m }, m1: null, warn: null, ...extra,
  });
  // GOTO: előre keres a jelenlegi helytől, majd a program elejétől (Fanuc szerint)
  const jumpN = (n) => {
    for (let k = pc; k < lines.length; k++) { if (lines[k].prog != null && k > pc && lines[k].words.length === 0 && !lines[k].stmt && k !== pc) break; if (lines[k].n === n) return k; }
    for (let k = 0; k < pc; k++) if (lines[k].n === n) return k;
    return -1;
  };

  while (!ended) {
    if (pc >= lines.length) {
      if (callStack.length) { const f = callStack.pop(); ({ lines, pc, prog } = f); if (localStack.length > f.localDepth) localStack.length = f.localDepth; continue; }
      break;
    }
    if (++steps > o.maxSteps) { warn(lines[pc]?.line ?? 0, 'Túl sok mondat – végtelen ciklus?', 'error'); break; }
    const p = lines[pc]; const curPc = pc; pc++;
    curLine = p.line; curProg = prog;
    if (p.error) { if (prog === 0) warn(p.line, 'Szintaktikai hiba: ' + p.error, 'error'); continue; }
    if (p.percent) continue;
    if (p.prog != null && p.words.length === 0 && !p.stmt) {
      if (prog === 0 && p.prog !== mainProgNum && trace.length) break;
      continue;
    }
    if (p.words.length === 0 && !p.stmt) { if (p.comment) st.op = p.comment; continue; }

    if (p.stmt) {
      const s = p.stmt; const me = pushEntry(p, { kind: 'macro' });
      try {
        if (s.type === 'assign') {
          const n = Math.round(ev(s.target)), v = ev(s.value);
          if (n === 3000 || (n >= 3006 && n <= 3006)) {
            alarm = { code: v, msg: p.comment || '', line: p.line, prog, callLine: me.callLine };
            me.alarm = alarm; me.m1 = { ...st.m }; trace.push(me);
            warn(prog === 0 ? p.line : (me.callLine ?? p.line), `RIASZTÁS #3000=${v}${p.comment ? ' (' + p.comment + ')' : ''}${prog ? ' – O' + String(prog).padStart(4, '0') + ' ' + (p.line + 1) + '. sor' : ''}`, 'error');
            ended = true; break;
          }
          vars.set(n, v); noteAssign(n, v, p, me);
        } else if (s.type === 'goto' || (s.type === 'if-goto' && (me.cond = !!ev(s.cond)))) {
          const n = Math.round(ev(s.target)); const idx = jumpN(n);
          if (idx < 0) { warn(prog === 0 ? p.line : (me.callLine ?? p.line), `GOTO ${n}: nincs ilyen N szám${prog ? ' (O' + prog + ')' : ''}`, 'error'); ended = true; }
          else pc = idx;
        } else if (s.type === 'if-then') {
          if ((me.cond = !!ev(s.cond)) && s.then && s.then.type === 'assign') { const n = Math.round(ev(s.then.target)), v = ev(s.then.value); vars.set(n, v); noteAssign(n, v, p, me); }
        } else if (s.type === 'while') {
          if ((me.cond = !!ev(s.cond))) { if (!loopStack.length || loopStack[loopStack.length - 1].pc !== curPc || loopStack[loopStack.length - 1].lines !== lines) loopStack.push({ id: s.id, pc: curPc, lines }); }
          else {
            if (loopStack.length && loopStack[loopStack.length - 1].pc === curPc) loopStack.pop();
            let k = pc, depth = 0;
            for (; k < lines.length; k++) { const q = lines[k].stmt; if (!q) continue; if (q.type === 'while' && q.id === s.id) depth++; if (q.type === 'end' && q.id === s.id) { if (depth === 0) break; depth--; } }
            if (k >= lines.length) { warn(p.line, `Hiányzó END${s.id}`, 'error'); ended = true; } else pc = k + 1;
          }
        } else if (s.type === 'end') {
          const top = loopStack[loopStack.length - 1];
          if (!top || top.id !== s.id) warn(p.line, `END${s.id} párja nélkül`, 'error'); else pc = top.pc;
        }
      } catch (err) { warn(prog === 0 ? p.line : (me.callLine ?? p.line), 'Makró hiba: ' + err.message, 'error'); }
      if (ended && alarm) break;
      me.m1 = { ...st.m }; trace.push(me);
      continue;
    }

    // szavak
    const w = {}; const gs = []; const ms = []; const ts = []; let bad = false;
    for (const { a, e } of p.words) {
      let v; try { v = ev(e); } catch (err) { warn(p.line, 'Kifejezés hiba: ' + err.message, 'error'); bad = true; break; }
      if (v == null) continue;
      if (a === 'G') gs.push(Math.round(v * 10) / 10);
      else if (a === 'M') ms.push(Math.round(v));
      else if (a === 'T') ts.push(Math.round(v));
      else w[a] = v;
    }
    if (bad) continue;
    const entry = pushEntry(p, { kind: 'block', gcodes: gs, mcodes: ms, wv: { ...w, ...(ts.length ? { T: ts[0] } : {}) } });

    let g28 = false, g30 = false, g53 = false, g4 = false, g10 = false, g65 = false, g92 = false, wcsChange = null, g91once = null;
    for (const g of gs) {
      switch (g) {
        case 0: case 1: case 2: case 3: st.motion = g; break;
        case 4: g4 = true; break;
        case 9: case 61: case 61.1: case 64: case 21: case 80: case 49.1: break;
        case 10: g10 = true; break;
        case 17: case 18: case 19: st.plane = g; break;
        case 28: g28 = true; break;
        case 30: g30 = true; break;
        case 40: case 41: case 42: st.cutComp = g; if (g !== 40) entry.warn = entry.warn || 'Sugárkorrekció (G41/G42): a programozott pálya látszik'; break;
        case 43: case 44: st.lenComp = true; break;
        case 49: st.lenComp = false; break;
        case 53: g53 = true; break;
        case 54: case 55: case 56: case 57: case 58: case 59: wcsChange = g; break;
        case 54.1: wcsChange = { p: Math.round(w.P ?? 1) }; break;
        case 65: g65 = true; break;
        case 90: st.abs = true; break;
        case 91: st.abs = false; break;
        case 92: g92 = true; break;
        case 94: st.feedMode = 94; break;
        case 95: st.feedMode = 95; break;
        case 20: warn(p.line, 'G20 (hüvelyk) – a szimuláció mm-ben számol', 'warn'); break;
        case 68: case 68.2: case 69: case 43.4: case 43.5: case 49.2:
          warn(p.line, `G${g} (döntött sík / TCP) még nem szimulált`, 'warn'); break;
        case 73: case 74: case 76: case 81: case 82: case 83: case 84: case 85: case 86: case 87: case 88: case 89:
          warn(p.line, `G${g} fúróciklus még nem szimulált`, 'warn'); entry.warn = `G${g} ciklus nem szimulált`; break;
        default: break;
      }
    }
    if (wcsChange != null) st.wcs = wcsChange;
    if (w.F != null && !g65) st.F = w.F;
    if (w.S != null && !g65 && !g4) st.S = w.S;
    if (w.H != null && !g65 && !g10) st.H = Math.round(w.H);
    if (w.D != null && !g65 && !g10) st.D = Math.round(w.D);
    // szerszám: T előválaszt, M6 cserél (Mazak: "T4T11M6" – az első T kerül be, a második a következő)
    const m6 = ms.includes(6);
    if (ts.length && !g65) {
      if (m6) { st.toolActive = ts[0]; st.toolNext = ts[1] ?? st.toolNext; }
      else st.toolNext = ts[ts.length - 1];
    }
    if (m6) {
      if (!ts.length) st.toolActive = st.toolNext;
      st.toolName = toolNames.get(st.toolActive) || p.comment || lastCommentBefore(lines, curPc - 1) || null;
      entry.dur += o.toolChange;
      if (o.curToolVar) { /* #3020 a vars.get-ben */ }
    }
    for (const m of ms) {
      if (m === 3 || m === 4) st.spindle = m; if (m === 5) st.spindle = 0;
      if (m === 30 || m === 2) ended = true;
    }
    if (ms.includes(0)) entry.stop = 0; else if (ms.includes(1)) entry.stop = 1;
    Object.assign(entry, { tool: st.toolActive ? 'T' + st.toolActive : null, toolName: st.toolName, F: st.F, S: st.S, feedMode: st.feedMode, motion: st.motion, wcs: st.wcs, abs: st.abs, plane: st.plane, H: st.H, D: st.D });
    if (p.comment && !m6) entry.note = p.comment;

    const hasAxis = ['X', 'Y', 'Z', 'A', 'C'].some(a => w[a] != null);
    if (g10) {
      const L = Math.round(w.L ?? 2), P = Math.round(w.P ?? 0);
      let base = null;
      if (L === 2 && P >= 0 && P <= 6) base = 5201 + 20 * P;
      else if (L === 20 && P >= 1) base = 7001 + 20 * (P - 1);
      if (base == null) warn(p.line, `G10 L${L} nem szimulált (szerszámkorrekció?)`, 'warn');
      else ['X', 'Y', 'Z', 'A', 'C'].forEach((a, k) => {
        if (w[a] == null) return;
        const nv = st.abs ? w[a] : ((common.get(base + k) || 0) + w[a]);
        vars.set(base + k, nv); noteAssign(base + k, nv, p, entry);
      });
    } else if (g4) {
      const t = w.P != null ? w.P / 1000 : (w.X ?? 0);
      entry.dur += t; entry.dwell = t;
    } else if (g28 || g30) {
      const ref = g30 && Math.round(w.P ?? 2) !== 1 ? o.ref2 : o.ref1;
      const mid = { ...st.m }; const fin = { ...st.m };
      for (const [A, k] of Object.entries(AXU)) {
        if (w[A] == null) continue;
        if (st.abs) { const wk = toWork(st.m); wk[k] = w[A]; mid[k] = toMach(wk)[k]; }
        else mid[k] = st.m[k] + w[A];
        fin[k] = ref[k];
      }
      mkSeg(entry, 'ref', st.m, mid); mkSeg(entry, 'ref', st.m, fin);
    } else if (g53) {
      const tgt = { ...st.m };
      for (const [A, k] of Object.entries(AXU)) if (w[A] != null) tgt[k] = st.abs ? w[A] : st.m[k] + w[A];
      mkSeg(entry, 'ref', st.m, tgt);
    } else if (g92) {
      warn(p.line, 'G92 koordináta-beállítás nem szimulált', 'warn');
    } else if (g65) {
      const num = Math.round(w.P ?? -1); const sub = findSub(num);
      if (!sub) { warn(p.line, `G65 P${num}: a makróprogram nem található`, 'warn'); entry.warn = `O${String(num).padStart(4, '0')} hiányzik`; }
      else {
        const loc = new Map(); for (const [a, n] of Object.entries(G65_ARGS)) if (w[a] != null) loc.set(n, w[a]);
        entry.m1 = { ...st.m }; trace.push(entry);
        callStack.push({ lines, pc, prog, localDepth: localStack.length, callLine: prog === 0 ? p.line : callStack[0]?.callLine });
        localStack.push(loc); lines = sub.lines; pc = sub.pc; prog = sub.prog; entry.subCall = num;
        continue;
      }
    } else if (hasAxis) {
      // cél munkadarab-koordinátában
      const cur = toWork(st.m);
      const tw = { ...cur };
      for (const [A, k] of Object.entries(AXU)) if (w[A] != null) tw[k] = st.abs ? w[A] : cur[k] + w[A];
      const to = toMach(tw);
      if (st.motion === 0) mkSeg(entry, 'rapid', st.m, to);
      else if (st.motion === 1) mkSeg(entry, 'feed', st.m, to);
      else {
        let cw = st.motion === 2;
        if (w.R == null && w.I == null && w.J == null && w.K == null) warn(p.line, 'Ív R vagy I/J/K nélkül', 'error');
        else mkArc(entry, st.m, to, cw, w.R ?? null, w.I, w.J, w.K, p);
      }
    } else if ((st.motion === 2 || st.motion === 3) && (w.I != null || w.J != null || w.K != null)) {
      // teljes kör csak I/J/K-val (pl. "G3J-2.69")
      mkArc(entry, st.m, { ...st.m }, st.motion === 2, null, w.I, w.J, w.K, p);
    }
    entry.m1 = { ...st.m };
    if (entry.warn && prog === 0) warn(p.line, entry.warn, 'warn');
    trace.push(entry);

    // alprogram
    if (ms.includes(98)) {
      let P = Math.round(w.P ?? -1), L = Math.round(w.L ?? 1);
      if (P > 9999) { const rep = Math.floor(P / 10000); P %= 10000; if (rep > 0) L = rep; }
      const sub = findSub(P);
      if (!sub) { warn(prog === 0 ? p.line : (entry.callLine ?? p.line), `M98 P${P}: az O${String(P).padStart(4, '0')} alprogram nem található – kihagyva`, 'warn'); entry.warn = `O${String(P).padStart(4, '0')} kihagyva`; }
      else {
        const cl = prog === 0 ? p.line : callStack[0]?.callLine;
        callStack.push({ lines, pc, prog, localDepth: localStack.length, callLine: cl });
        for (let k = 1; k < Math.min(L, 999); k++) callStack.push({ lines: sub.lines, pc: sub.pc, prog: sub.prog, localDepth: localStack.length, callLine: cl });
        lines = sub.lines; pc = sub.pc; prog = sub.prog; entry.subCall = P;
      }
    } else if (ms.includes(99)) {
      if (callStack.length) {
        const f = callStack.pop(); if (localStack.length > f.localDepth) localStack.length = f.localDepth;
        lines = f.lines; pc = f.pc; prog = f.prog;
        if (w.P != null) { const idx = lines.findIndex(q => q.n === Math.round(w.P)); if (idx >= 0) pc = idx; }
      } else ended = true;
    }
  }

  // ----- megjelenítési pontok (gép / munkadarab / program) -----
  const kin = o.kin;
  // a munkadarab nézet a G54-hez rögzített: az A forgáspont a G54 nullpont + (pivotY, pivotZ)
  const off54 = offOf(54);
  const pivot = { x: off54.x, y: off54.y + (kin.pivotY || 0), z: off54.z + (kin.pivotZ || 0) };
  const toPart = (m) => {
    const a = (m.a - off54.a) * RAD * (kin.aSign || 1), c = (m.c - off54.c) * RAD * (kin.cSign || 1);
    // vissza A körül (X tengely), a forgásponthoz képest
    let x = m.x - pivot.x, y = m.y - pivot.y, z = m.z - pivot.z;
    const ca = Math.cos(-a), sa = Math.sin(-a);
    [y, z] = [y * ca - z * sa, y * sa + z * ca];
    // a forgáspontból a G54 nullpontba
    x += pivot.x - off54.x; y += pivot.y - off54.y; z += pivot.z - off54.z;
    // vissza C körül (Z tengely, a G54 nullponton át)
    const cc = Math.cos(-c), sc = Math.sin(-c);
    return [x * cc - y * sc, x * sc + y * cc, z];
  };
  const toProg = (m, wcs) => {
    const b = wcsBase(wcs);
    const f = k => { const v = common.get(b + k); return v == null ? 0 : v; };
    return [m.x - f(0), m.y - f(1), m.z - f(2)];
  };
  let bounds = { part: null, mach: null, prog: null };
  const grow = (key, q) => {
    const b = bounds[key];
    if (!b) bounds[key] = { x0: q[0], x1: q[0], y0: q[1], y1: q[1], z0: q[2], z1: q[2] };
    else { b.x0 = Math.min(b.x0, q[0]); b.x1 = Math.max(b.x1, q[0]); b.y0 = Math.min(b.y0, q[1]); b.y1 = Math.max(b.y1, q[1]); b.z0 = Math.min(b.z0, q[2]); b.z1 = Math.max(b.z1, q[2]); }
  };
  for (const e of trace) for (const s of e.segs) {
    const n = s.type === 'arc' ? Math.max(8, Math.min(96, Math.ceil(Math.abs(s.arc.sweep) / (Math.PI / 24)))) : (rot(s.from, s.to) > 1e-6 ? Math.max(2, Math.ceil(rot(s.from, s.to) / 3)) : 1);
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push(millSegPoint(s, k / n));
    s.pm = pts.map(m => [m.x, m.y, m.z]);
    s.pp = pts.map(toPart);
    s.pw = pts.map(m => toProg(m, s.wcs));
    const cut = s.type === 'feed' || s.type === 'arc';
    for (let k = 0; k <= n; k++) { if (cut) { grow('part', s.pp[k]); grow('mach', s.pm[k]); grow('prog', s.pw[k]); } }
  }
  if (!bounds.part) for (const e of trace) for (const s of e.segs) if (s.type === 'rapid') s.pp.forEach((q, k) => { grow('part', q); grow('mach', s.pm[k]); grow('prog', s.pw[k]); });

  let total = 0; for (const e of trace) total += e.dur;
  const lineFirst = new Map(); trace.forEach((e, i) => { if (e.prog === 0 && !lineFirst.has(e.line)) lineFirst.set(e.line, i); });
  const usedVars = new Set();
  for (const m of text.matchAll(/#\s*(\d+)/g)) usedVars.add(parseInt(m[1], 10));
  for (const n of assignLog.keys()) usedVars.add(n);
  for (const n of readsEmpty.keys()) usedVars.add(n);
  for (const t of externals.values()) for (const q of t.lines) for (const m of (q.raw || '').matchAll(/#\s*(\d+)/g)) usedVars.add(parseInt(m[1], 10));
  const subsCalled = [...new Set(trace.filter(e => e.subCall != null).map(e => e.subCall))];
  // használt nullpontok (eltolások) összegzése
  const zero = {};
  for (const e of trace) if (e.segs.some(s => s.type !== 'ref')) {
    const k = wcsName(e.wcs); if (!zero[k]) zero[k] = { wcs: e.wcs, off: offOf(e.wcs), line: e.prog === 0 ? e.line : e.callLine };
  }
  return {
    kind: 'mill', trace, warnings, totalTime: total, bounds, lineFirst, alarm, zero,
    initialVars, usedVars: [...usedVars].sort((a, b) => a - b), subsCalled, syncLines: [],
    readsEmpty: [...readsEmpty.entries()].map(([n, r]) => ({ n, ...r })).filter(r => !(r.n >= 1 && r.n <= 33)),
    externals: [...externals.keys()], segPoint: millSegPoint, parsed, toPart, toProg, offOf,
  };
}

// Pont a szegmensen (gépkoordináta)
export function millSegPoint(s, u) {
  const L = (a, b) => a + (b - a) * u;
  if (s.type === 'arc') {
    const A = s.arc; const ang = A.a0 + A.sweep * u;
    const p = { x: L(s.from.x, s.to.x), y: L(s.from.y, s.to.y), z: L(s.from.z, s.to.z), a: L(s.from.a, s.to.a), c: L(s.from.c, s.to.c) };
    p[A.u] = A.cu + A.rad * Math.cos(ang); p[A.v] = A.cv + A.rad * Math.sin(ang);
    p[A.h] = s.from[A.h] + A.dh * u;
    return p;
  }
  return { x: L(s.from.x, s.to.x), y: L(s.from.y, s.to.y), z: L(s.from.z, s.to.z), a: L(s.from.a, s.to.a), c: L(s.from.c, s.to.c) };
}
