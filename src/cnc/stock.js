// Opcionális nyersdarab (eszterga): gyorsjárat (G0) a még meglévő anyagba → figyelmeztetés.
// A nyersdarab egy forgástest a munkadarab-koordinátában: külső Ø d, belső Ø di (furat, 0 = tömör),
// a homlok Z-je z, és innen l hosszan a −Z felé tart.
// Az anyagleválasztás egyszerű, szándékosan „bőkezű” modell (inkább maradjon el egy figyelmeztetés, mint
// hogy fölöslegesen riasszon): minden előtolásos pont a szerszám szabad oldala felé (Z+ irányban, és
// sugárirányban arra, amerre a sorban kevesebb anyag van – külső esztergálás kifelé, furatesztergálás befelé)
// eltávolít mindent.

export function stockOf(m) {
  const s = m && m.stock;
  if (!s || !s.on) return null;
  const d = +s.d, l = +s.l, di = +s.di || 0, z = +s.z || 0;
  if (!(d > 0 && l > 0) || di >= d) return null;
  return { R: d / 2, Ri: Math.max(0, di / 2), z1: z, z0: z - l };
}

const isRapid = t => t === 'rapid';

export function checkRapids(trace, st, opts = {}) {
  return checkRapidsMulti([{ side: null, trace }], st, opts);
}
// Több revolver ugyanazon a darabon: az események az idővonal kezdőideje (t0) szerint összefésülve,
// így a másik revolver által már leesztergált anyag sem okoz téves figyelmeztetést.
export function checkRapidsMulti(chs, st, opts = {}) {
  if (!st || !chs.length) return [];
  const span = Math.max(st.R - st.Ri, st.z1 - st.z0);
  const h = opts.cell || Math.max(0.05, span / 600);
  const nr = Math.max(1, Math.ceil((st.R - st.Ri) / h)), nz = Math.max(1, Math.ceil((st.z1 - st.z0) / h));
  const hr = (st.R - st.Ri) / nr, hz = (st.z1 - st.z0) / nz;
  const mat = new Uint8Array(nr * nz).fill(1);       // 1 = anyag
  const ci = r => Math.floor((r - st.Ri) / hr), cj = z => Math.floor((z - st.z0) / hz);
  const tol = opts.tol ?? 0.05;

  const remove = (r, z) => {
    r = Math.abs(r);
    if (z > st.z1 + hz) return;   // a homlok fölött nincs mit leválasztani
    // a cella, amelyen a pont áll (bőkezűen: a szomszéd is, ha a pont a határon van)
    let j0 = cj(z); if (z - (st.z0 + j0 * hz) < hz * 0.5) j0--;
    j0 = Math.max(0, j0);
    if (j0 >= nz) return;
    const i = Math.min(nr - 1, Math.max(0, ci(r)));
    // melyik oldalon kevesebb az anyag ebben a sorban?
    const jj = Math.min(nz - 1, Math.max(0, cj(z)));
    let out = 0, inn = 0;
    for (let k = 0; k < nr; k++) if (mat[jj * nr + k]) { if (k > i) out++; else if (k < i) inn++; }
    const outward = r >= st.R || (r > st.Ri && out <= inn);
    const kA = outward ? Math.max(0, i - 1) : 0, kB = outward ? nr - 1 : Math.min(nr - 1, i + 1);
    if (r < st.Ri && !outward) return;
    for (let j = j0; j < nz; j++) for (let k = kA; k <= kB; k++) mat[j * nr + k] = 0;
  };
  const inside = (r, z) => {
    r = Math.abs(r);
    if (r <= st.Ri + tol || r >= st.R - tol || z <= st.z0 + tol || z >= st.z1 - tol) return false;
    const i = ci(r), j = cj(z);
    return i >= 0 && i < nr && j >= 0 && j < nz && mat[j * nr + i] === 1;
  };
  const along = (sg, f) => {
    const L = sg.len || Math.hypot(sg.to.r - sg.from.r, sg.to.z - sg.from.z);
    const n = Math.max(1, Math.ceil(L / (Math.min(hr, hz) * 0.5)));
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      let p;
      if (sg.type === 'arc') { const a = sg.a0 + sg.sweep * u; p = { r: sg.c.r + sg.rad * Math.cos(a), z: sg.c.z + sg.rad * Math.sin(a) }; }
      else p = { r: sg.from.r + (sg.to.r - sg.from.r) * u, z: sg.from.z + (sg.to.z - sg.from.z) * u };
      if (f(p) === false) return;
    }
  };

  const hits = [];
  const evs = [];
  for (const c of chs) (c.trace || []).forEach((e, idx) => evs.push({ e, idx, side: c.side, t: c.t0 ? c.t0[idx] : idx }));
  if (chs.length > 1) evs.sort((a, b) => a.t - b.t);
  evs.forEach(({ e, idx, side }) => {
    (e.segs || []).forEach((sg, si) => {
      if (sg.type === 'ref') return;
      if (isRapid(sg.type)) {
        let hit = null;
        along(sg, p => { if (inside(p.r, p.z)) { hit = p; return false; } });
        if (hit) hits.push({ side, idx, seg: si, line: e.prog === 0 ? e.line : (e.callLine ?? e.line), at: hit, e });
      } else along(sg, p => { remove(p.r, p.z); });
    });
  });
  return hits;
}

export function rapidWarnings(hits) {
  const seen = new Set(), out = [];
  for (const h of hits) {
    if (seen.has(h.line)) continue; seen.add(h.line);
    out.push({ line: h.line, kind: 'error', msg: `Gyorsjárat (G0) a nyersdarabba: X${(2 * Math.abs(h.at.r)).toFixed(2)} Z${h.at.z.toFixed(2)} körül` });
  }
  return out;
}
