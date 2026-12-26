import { recentFiles, openRecent, clearRecent } from './recent.js';
// Menü: asztali gépen menüsor az ablak tetején, telefonon a ☰ gomb nyitja, ott a csoportok egymás alatt nyílnak ki
const bar = () => window.matchMedia('(min-width: 821px) and (min-height: 521px)').matches;
const root = () => document.getElementById('menu');
const secs = () => [...root().querySelectorAll('section')];
function open(sec) { for (const s of secs()) { const on = s === sec; s.classList.toggle('open', on); s.querySelector('.mh').setAttribute('aria-expanded', String(on)); } }
// igaz, ha volt mit bezárni
export function closeMenu() {
  const m = root(), was = bar() ? secs().some(s => s.classList.contains('open')) : !m.classList.contains('hidden');
  open(null); m.classList.add('hidden'); return was;
}
// Fájl → Legutóbbi fájlok: helyben kinyíló lista, névvel és mappával
export function bindRecent(app) {
  const b = document.getElementById('mRec'), box = document.getElementById('recList'), fold = on => { box.classList.toggle('hidden', !on); b.setAttribute('aria-expanded', String(on)); b.querySelector('.arr').textContent = on ? '▴' : '▾'; };
  b.onclick = () => {
    if (!box.classList.contains('hidden')) return fold(false); box.textContent = ''; const L = recentFiles(), row = (t, sub, run) => { const q = document.createElement('button'); q.type = 'button'; q.append(t); if (sub) { const p = document.createElement('small'); p.textContent = sub; p.title = sub; q.append(p); } q.onclick = () => { fold(false); closeMenu(); run(); }; box.append(q); };
    for (const q of L) row(q.name, app.refDir(q.ref), () => openRecent(app, q).catch(e => app.alert('Hiba', String(e.message || e).replace(/[<>&]/g, ' '))));
    if (L.length) row('Lista törlése', '', clearRecent); else { const p = document.createElement('p'); p.textContent = 'Még nincs. Amit megnyitsz vagy elmentesz, itt jelenik meg.'; box.append(p); }
    fold(true); box.scrollIntoView({ block: 'nearest' });
  };
  document.querySelector('#menu .mh').addEventListener('click', () => fold(false));
}
export function bindMenu(m, btn) {
  btn.onclick = e => { e.stopPropagation(); const h = m.classList.contains('hidden'); closeMenu(); m.classList.toggle('hidden', !h); };
  document.addEventListener('pointerdown', e => { if (!m.contains(e.target) && !btn.contains(e.target)) closeMenu(); }, true);
  window.addEventListener('resize', closeMenu);
  for (const s of secs()) {
    const h = s.querySelector('.mh');
    h.onclick = () => { const on = !s.classList.contains('open'); open(on ? s : null); if (on && !bar()) h.scrollIntoView({ block: 'nearest' }); };
    h.addEventListener('pointerenter', () => { if (bar() && secs().some(x => x.classList.contains('open')) && !s.classList.contains('open')) { open(s); h.focus(); } });
  }
  m.addEventListener('keydown', e => {
    const s = e.target.closest('section'); if (!s) return; const h = s.querySelector('.mh'), vis = [...s.querySelectorAll('.mi button')].filter(b => b.getClientRects().length), k = e.key;
    if (k === 'Escape') { closeMenu(); h.focus(); }
    else if ((k === 'ArrowLeft' || k === 'ArrowRight') && bar()) { const S = secs(), n = S[(S.indexOf(s) + (k === 'ArrowRight' ? 1 : S.length - 1)) % S.length], was = s.classList.contains('open'); if (was) open(n); n.querySelector('.mh').focus(); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { if (!s.classList.contains('open')) open(s); const L = [...s.querySelectorAll('.mi button')].filter(b => b.getClientRects().length), i = L.indexOf(e.target); if (L.length) L[(i < 0 ? (k === 'ArrowDown' ? 0 : L.length - 1) : i + (k === 'ArrowDown' ? 1 : L.length - 1)) % L.length].focus(); }
    else return;
    e.preventDefault(); e.stopPropagation();
  });
}
