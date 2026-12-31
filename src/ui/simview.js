// Szerszámpálya rajzoló vászon: zoom, mozgatás, mérés, technológia-info
import { turnBtn, noWheelClick, wheelDouble, rayPart, pivotDot } from './mouse.js';
import { ctx2d, onScreen } from './ctx2d.js';
import { InfoBoxes } from './infobox.js';
import { Crosshair, kindOf } from './crosshair.js';
import { toolShape, defOf } from '../cnc/lathetool.js';
import { stateAt, motionNow } from '../cnc/timeline.js';
import { pointOn, partOf } from '../cnc/comp.js';
import { drawGrid, gridStep, gridLabel } from './grid.js';
import { techAt, segPoint } from '../cnc/interp.js';
import { stockOf } from '../cnc/stock.js';

const SIDE_SIGN = { L: -1, R: 1 };
const SIDE_NAME = { L: 'BAL', R: 'JOBB' };

export function fmt(v, d = 3) { return (Math.round(v * 10 ** d) / 10 ** d).toFixed(d).replace(/\.?0+$/, m => m.startsWith('.') ? '' : m) || '0'; }
function f3(v) { return v.toFixed(3); }

export class SimView {
  constructor(canvas, app, sides) {
    this.cv = canvas; this.ctx = ctx2d(canvas); this.app = app;
    canvas.addEventListener('contextrestored', () => this.render());   // a telefon elvette, majd visszaadta a rajzfelületet
    this.sides = sides; this.k = 1; this.ox = 0; this.oy = 0; this.fitted = false;
    this.pointers = new Map(); this.measure = []; this.pick = null; this.lastTap = 0;
    this.needs = false;
    this.info = new InfoBoxes(this); this.bind(); this.cross = new Crosshair(this);
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(canvas.parentElement);
    this.resize();
  }
  setSides(sides) { this.sides = sides; this.measure = []; this.pick = null; this.fitted = false; this.fit(); }
  resize() {
    const p = this.cv.parentElement; const dpr = window.devicePixelRatio || 1;
    const w = Math.max(10, p.clientWidth), h = Math.max(10, p.clientHeight);
    const pw = this.w || w, ph = this.h || h;
    this.w = w; this.h = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px';
    if (!this.fitted || !this.userMoved) this.fit();
    else { this.ox += (w - pw) / 2; this.oy += (h - ph) / 2; }
    this.render();
  }
  rightPad() {
    const nx = this.cv.parentElement.nextElementSibling;
    return nx && !nx.classList.contains('hidden') ? 4 : 46;
  }
  // Vízszintes eszterga (egy revolver): Z jobbra, X felfelé. Különben (függőleges, két revolver): X oldalra, Z felfelé.
  get horiz() { const m = this.app.machine(); return !!(m && m.type === 'lathe' && m.orient === 'h' && m.sides !== 'dual' && this.sides.length === 1); }
  // képernyő = (ox, oy) + k · M · (wx, wy), ahol wx = oldal·r, wy = z.
  // Alap: függőleges (X oldalra, Z fel) vagy vízszintes (Z jobbra, X fel); utána a gépnél megadott 90°-os forgatás.
  get M() {
    let a, b, c, d;
    if (this.horiz) { const sg = SIDE_SIGN[this.sides[0]]; [a, b, c, d] = [0, 1, -sg, 0]; } else [a, b, c, d] = [1, 0, 0, -1];
    // forgatás az óramutató irányába (képernyő: y lefelé), tetszőleges szöggel
    const m = this.app.machine(), th = (((m && m.viewRot) || 0) % 360) * Math.PI / 180;
    if (th) { const co = Math.cos(th), si = Math.sin(th); [a, b, c, d] = [co * a - si * c, co * b - si * d, si * a + co * c, si * b + co * d]; }
    return this.tilt3([a, b, c, d]);
  }
  // 3D billentés (jobb egérgombos szabad forgatás): a megmunkálás síkja (wx = X, wy = Z) és a rá merőleges Y irány (wq)
  // a képernyő terében elfordítva, merőleges vetítéssel. Az eredmény 2×3-as: [a, b, e, c, d, f].
  get tiltAng() { const m = this.app.machine(), t = m && m.viewTilt; return t && (t[0] || t[1]) ? t : null; }
  tilt3(m2) {
    const [a, b, c, d] = m2, t = this.tiltAng;
    this._M3 = [a, b, 0, c, d, 0]; this._D3 = [0, 0, 1];
    if (!t) return m2;
    const y = t[0] * Math.PI / 180, p = t[1] * Math.PI / 180, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p);
    // oszlopvektorok a képernyő terében: (u jobbra, v lefelé, q a néző felé)
    const col = (u, v, q) => { const u1 = u * cy + q * sy, q1 = -u * sy + q * cy; const v1 = v * cp - q1 * sp; return [u1, v1, v * sp + q1 * cp]; };
    const e1 = col(a, c, 0), e2 = col(b, d, 0), e3 = col(0, 0, 1);
    this._M3 = [e1[0], e2[0], e3[0], e1[1], e2[1], e3[1]]; this._D3 = [e1[2], e2[2], e3[2]];
    return [e1[0], e2[0], e1[1], e2[1]];
  }
  get M3() { this.M; return this._M3 || [1, 0, 0, 0, -1, 0]; }
  // térbeli pont (wx = oldal·r·cos, wy = z, wq = r·sin) -> képernyő
  W3(wx, wy, wq) { const [a, b, e, c, d, f] = this.M3; return [this.ox + this.k * (a * wx + b * wy + e * wq), this.oy + this.k * (c * wx + d * wy + f * wq)]; }
  get plain() { const m = this.app.machine(); return !this.horiz && !((m && m.viewRot) % 360) && !this.tiltAng; }
  // világ (sugár r, z) -> képernyő
  P(side, r, z) { return this.W2S(this.sg(side) * r, z); }
  // két revolver egy oldalra tükrözve: mindkét pálya ugyanazon a félen, oldalanként külön színnel
  get fold() { return this.sides.length === 2 && this.app.settings.view.layout === 'fold'; }
  get oneSided() { return this.sides.length === 1 || this.fold; }
  sg(side) { return this.fold ? 1 : SIDE_SIGN[side]; }
  foldCol(side, C) { return side === 'L' ? C.feed : C.arc !== C.feed ? C.arc : C.sync; }
  sideAt(wx) { return this.sides.length === 1 ? this.sides[0] : this.fold ? 'R' : wx < 0 ? 'L' : 'R'; }
  sx(side, r) { return this.ox + this.sg(side) * r * this.k; }   // csak az alap függőleges nézethez
  sy(z) { return this.oy - z * this.k; }
  // előjeles világ-koordináta (wx = oldal·r, wy = z) <-> képernyő
  W2S(wx, wy) { const [a, b, c, d] = this.M; return [this.ox + this.k * (a * wx + b * wy), this.oy + this.k * (c * wx + d * wy)]; }
  toWorld(px, py) {
    const [a, b, c, d] = this.M; const u = (px - this.ox) / this.k, v = (py - this.oy) / this.k;
    const det = a * d - b * c;
    if (Math.abs(det) < 1e-4) return { wx: a * u + c * v, wy: b * u + d * v };   // élére állított sík: közelítés
    return { wx: (d * u - b * v) / det, wy: (-c * u + a * v) / det };
  }

  boundsSigned() {
    const tl = this.app.timeline; let b = null;
    for (const s of this.sides) {
      const ch = tl && tl.ch[s]; if (!ch || !ch.res.bounds) continue;
      const rb = ch.res.bounds; const sg = this.sg(s);
      const x1 = sg * rb.rMin, x2 = sg * rb.rMax;
      const nb = { x0: Math.min(x1, x2), x1: Math.max(x1, x2), z0: rb.zMin, z1: rb.zMax };
      b = b ? { x0: Math.min(b.x0, nb.x0), x1: Math.max(b.x1, nb.x1), z0: Math.min(b.z0, nb.z0), z1: Math.max(b.z1, nb.z1) } : nb;
    }
    // a munkadarab nullpontja (X0 Z0) mindig a nézetben legyen
    if (b) b = { x0: Math.min(b.x0, 0), x1: Math.max(b.x1, 0), z0: Math.min(b.z0, 0), z1: Math.max(b.z1, 0) };
    return b;
  }
  fit() {
    if (!this.w) return;
    let b = this.boundsSigned();
    if (!b) b = { x0: -100, x1: 100, z0: -50, z1: 50 };
    const pad = 0.08;
    const rp = this.rightPad(), top = 22;
    const W = Math.max(20, this.w - rp), H = Math.max(20, this.h - top);
    // a határoló téglalap sarkai a képernyő irányaiban (k = 1)
    const [a, bb, c, d] = this.M;
    const cs = [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1]].map(([x, z]) => [a * x + bb * z, c * x + d * z]);
    const u0 = Math.min(...cs.map(q => q[0])), u1 = Math.max(...cs.map(q => q[0])), v0 = Math.min(...cs.map(q => q[1])), v1 = Math.max(...cs.map(q => q[1]));
    const bw = Math.max(u1 - u0, 10), bh = Math.max(v1 - v0, 10);
    this.k = Math.min(W / (bw * (1 + 2 * pad)), H / (bh * (1 + 2 * pad)));
    this.ox = W / 2 - (u0 + u1) / 2 * this.k; this.oy = top + H / 2 - (v0 + v1) / 2 * this.k;
    this.fitted = !!this.boundsSigned();
    this.userMoved = false;
    this.render();
  }
  zoomAt(px, py, f) {
    const nk = Math.min(Math.max(this.k * f, 0.005), 500);
    f = nk / this.k;
    this.ox = px - (px - this.ox) * f; this.oy = py - (py - this.oy) * f; this.k = nk;
    this.userMoved = true;
    this.render();
  }

  // ---------- Bemenet ----------
  // forgatás a képernyő egy pontja körül (jobb egérgomb húzása): a pont alatti világpont a helyén marad
  // szabad 3D forgatás (jobb egérgomb húzása): dx -> függőleges tengely körül, dy -> vízszintes tengely körül
  // a kurzor alatti pont, ami körül a nézet forog: a darab felülete; metszetnél és darab nélkül a pálya síkja
  pivotAt(px, py) {
    const [a, b, e, c, d, f] = this.M3, D = this._D3, u = (px - this.ox) / this.k, v = (py - this.oy) / this.k, o = [u * a + v * c, u * b + v * d, u * e + v * f], S = this.settingsView().hideStock ? null : this.app.stock && this.app.stock(), cut = /^(full|half)$/.test(this.settingsView().cut || ''); let t = null;
    if (S && !cut) t = rayPart({ loops: this._loops || [[[S.Ri || 0, S.z0], [S.R, S.z0], [S.R, S.z1], [S.Ri || 0, S.z1]]] }, [o[0], o[2], o[1]], [D[0], D[2], D[1]]);
    if (t == null && Math.abs(D[2]) > .35) t = -o[2] / D[2]; if (t == null) { const q = this.boundsSigned(); t = q ? D[1] * (q.z0 + q.z1) / 2 : 0; }
    return { x: px, y: py, w: [0, 1, 2].map(i => o[i] + D[i] * t) };
  }
  settingsView() { return this.app.settings.view; }
  orbitBy(dx, dy, px, py, piv) {
    const m = this.app.machine(); if (!m) return;
    const w = this.toWorld(px, py);
    const t = m.viewTilt || [0, 0];
    let yw = t[0] + dx, pt = Math.max(-90, Math.min(90, t[1] + dy));
    yw = ((yw + 180) % 360 + 360) % 360 - 180;
    m.viewTilt = [Math.round(yw * 10) / 10, Math.round(pt * 10) / 10]; if (piv) { px = piv.x; py = piv.y; pivotDot(this.cv, px, py); }
    const [sx, sy] = piv ? this.W3(...piv.w) : this.W2S(w.wx, w.wy); this.ox += px - sx; this.oy += py - sy;
    this.userMoved = true; this.render();
  }
  resetTilt() {
    const m = this.app.machine(); if (!m || !m.viewTilt) return false;
    const c = this.toWorld(this.w / 2, this.h / 2);
    delete m.viewTilt;
    const [sx, sy] = this.W2S(c.wx, c.wy); this.ox += this.w / 2 - sx; this.oy += this.h / 2 - sy;
    this.render(); return true;
  }
  rotateBy(deg, px, py) {
    const m = this.app.machine(); if (!m) return;
    const w = this.toWorld(px, py);
    m.viewRot = ((((m.viewRot || 0) + deg) % 360) + 360) % 360;
    const [sx, sy] = this.W2S(w.wx, w.wy); this.ox += px - sx; this.oy += py - sy;
    this.userMoved = true; this.render();
  }
  bind() {
    const cv = this.cv;
    cv.addEventListener('contextmenu', e => e.preventDefault()); noWheelClick(cv); wheelDouble(this);
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      this.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.pow(1.0015, -e.deltaY));
    }, { passive: false });
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture(e.pointerId);
      const r = cv.getBoundingClientRect();
      this.pointers.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top, sx: e.clientX - r.left, sy: e.clientY - r.top, moved: false, type: e.pointerType, btn: e.button });
      if (this.pointers.size === 2) this.pinch = this.pinchInfo();
    });
    cv.addEventListener('pointermove', e => {
      const p = this.pointers.get(e.pointerId); if (!p) return;
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (this.pointers.size === 1) {
        if (!p.moved && Math.hypot(x - p.sx, y - p.sy) > 6) p.moved = true;
        if (p.moved && p.btn === turnBtn(this.app)) {
          // a forgató gomb: szabad 3D forgatás; Shift-tel a képernyő síkjában forgat
          if (e.shiftKey) this.rotateBy((x - p.x) * 0.4, p.sx, p.sy);
          else this.orbitBy((x - p.x) * 0.5, -(y - p.y) * 0.5, p.sx, p.sy, p.piv ??= this.pivotAt(p.sx, p.sy));
        } else if (p.moved) { this.ox += x - p.x; this.oy += y - p.y; this.userMoved = true; this.render(); }
        p.x = x; p.y = y;
      } else if (this.pointers.size === 2) {
        p.x = x; p.y = y; p.moved = true;
        const n = this.pinchInfo(), o = this.pinch;
        if (o && o.d > 0) {
          this.ox += n.mx - o.mx; this.oy += n.my - o.my;
          this.zoomAt(n.mx, n.my, n.d / o.d);
        }
        this.pinch = n;
        for (const q of this.pointers.values()) q.moved = true;
      }
    });
    const up = e => {
      const p = this.pointers.get(e.pointerId); if (!p) return;
      this.pointers.delete(e.pointerId); pivotDot(cv);
      if (this.pointers.size < 2) this.pinch = null;
      if (p.btn === 2 && p.moved && turnBtn(this.app) !== 2) return;   // a jobb gomb most csak mozgatott
      if (p.btn === 2 || p.btn === 1 && p.moved && turnBtn(this.app) === 1) {
        const m = this.app.machine();
        if (!p.moved) { // jobb klikk húzás nélkül: a térbeli nézetből vissza a síkba, síkban 90°
          if (!e.shiftKey && this.resetTilt()) this.app.status && this.app.status('Nézet visszaállítva síkba');
          else this.rotateBy(e.shiftKey ? -90 : 90, this.w / 2, this.h / 2);
        } else if (m && m.viewTilt) { // kis billentésnél visszapattan a síkba
          if (Math.abs(m.viewTilt[0]) < 4 && Math.abs(m.viewTilt[1]) < 4) this.resetTilt();
        } else if (m) { // a derékszög közelében (±6°) bepattan
          const r0 = m.viewRot || 0, snap = Math.round(r0 / 90) * 90;
          if (Math.abs(r0 - snap) < 6) this.rotateBy(snap - r0, this.w / 2, this.h / 2);
        }
        this.app.saveSettings(); this.app.fillViewLbl && this.app.fillViewLbl();
        return;
      }
      if (!p.moved && this.pointers.size === 0 && p.btn !== 1) {
        const now = performance.now();
        if (this.app.mode === 'info' && !this.app.cof.picking && now - this.lastTap < 300 && Math.hypot(p.x - this.lastTapX, p.y - this.lastTapY) < 20) { this.fit(); this.lastTap = 0; return; }
        this.lastTap = now; this.lastTapX = p.x; this.lastTapY = p.y;
        this.tap(p.x, p.y, p.type === 'touch' ? 22 : 12, e.shiftKey);
      }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', e => { pivotDot(cv); this.pointers.delete(e.pointerId); this.pinch = null; });
    cv.addEventListener('pointermove', e => {
      if (this.pointers.size) return;
      const r = cv.getBoundingClientRect();
      const { wx, wy } = this.toWorld(e.clientX - r.left, e.clientY - r.top);
      this.app.setCursorCoords(this.fold ? '' : this.sideAt(wx), wx, wy);
    });
  }
  pinchInfo() {
    const [a, b] = [...this.pointers.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  }

  // Szegmensek bejárása (képernyő-koordinátákban)
  *allSegs() {
    const tl = this.app.timeline; if (!tl) return;
    for (const s of this.sides) {
      const ch = tl.ch[s]; if (!ch) continue;
      const tr = ch.res.trace;
      for (let i = 0; i < tr.length; i++) {
        const e = tr[i];
        for (let k = 0; k < e.segs.length; k++) yield { side: s, idx: i, k, seg: e.segs[k], e };
      }
    }
  }
  segScreenPts(side, sg) {
    if (sg.type !== 'arc') return [this.P(side, sg.from.r, sg.from.z), this.P(side, sg.to.r, sg.to.z)];
    const n = Math.max(6, Math.min(120, Math.ceil(Math.abs(sg.sweep) * sg.rad * this.k / 6)));
    const pts = [];
    for (let i = 0; i <= n; i++) { const p = segPoint(sg, i / n); pts.push(this.P(side, p.r, p.z)); }
    return pts;
  }
  nearestOnSegs(px, py, tol) {
    let best = null;
    for (const it of this.allSegs()) {
      const pts = this.segScreenPts(it.side, it.seg);
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
        const dx = x2 - x1, dy = y2 - y1; const L2 = dx * dx + dy * dy;
        let u = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u));
        const qx = x1 + u * dx, qy = y1 + u * dy;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= tol && (!best || d < best.d)) best = { ...it, d, qx, qy };
      }
    }
    return best;
  }
  snap(px, py, tol, free) {
    // Shift: nem ugrik pontra
    if (free) { const { wx } = this.toWorld(px, py); return { x: px, y: py, side: this.sideAt(wx), label: 'szabad' }; }
    // végpontok, nullpont
    let best = null;
    const cand = (x, y, side, label) => {
      const d = Math.hypot(px - x, py - y);
      if (d <= tol && (!best || d < best.d)) best = { d, x, y, side, label };
    };
    // a nullpont elsőbbséget kap (nagyobb befogási sugár)
    for (const s of this.sides) {
      const [zx, zy] = this.P(s, 0, 0); const d = Math.hypot(px - zx, py - zy);
      if (d <= tol * 1.8) return { d, x: zx, y: zy, side: s, label: 'nullpont (G54 X0 Z0)' };
    }
    for (const it of this.allSegs()) {
      cand(...this.P(it.side, it.seg.from.r, it.seg.from.z), it.side, 'végpont');
      cand(...this.P(it.side, it.seg.to.r, it.seg.to.z), it.side, 'végpont');
    }
    if (best) return best;
    for (const it of this.allSegs()) if (it.seg.type === 'arc') cand(...this.P(it.side, it.seg.c.r, it.seg.c.z), it.side, `ívközép (R${+it.seg.rad.toFixed(3)})`);
    if (best && best.d <= tol * 0.7) return best;
    const on = this.nearestOnSegs(px, py, tol * 0.7);
    if (on) return { x: on.qx, y: on.qy, side: on.side, label: 'pályán' };
    const { wx } = this.toWorld(px, py);
    return { x: px, y: py, side: this.sideAt(wx), label: 'szabad' };
  }
  ptInfo(sn) {
    const { wx, wy } = this.toWorld(sn.x, sn.y);
    const r = wx * this.sg(sn.side);
    return { side: sn.side, r, z: wy, wx, wy, label: sn.label };
  }

  tap(px, py, tol, free) {
    const mode = this.app.mode;
    if (mode === 'measure') {
      const p = this.ptInfo(this.snap(px, py, tol, free));
      if (this.measure.length >= 2) this.measure = [];
      this.measure.push(p);
      this.app.reportMeasure(this.measure, 'measure');
      this.render();
    } else if (mode === 'zero') {
      const p = this.ptInfo(this.snap(px, py, tol, free));
      this.measure = [p];
      this.app.reportMeasure(this.measure, 'zero');
      this.render();
    } else {
      const hit = this.nearestOnSegs(px, py, tol);
      if (hit) {
        const { wx, wy } = this.toWorld(hit.qx, hit.qy);
        this.pick = { side: hit.side, idx: hit.idx, pt: { r: wx * this.sg(hit.side), z: wy } };
        this.app.onPathPick(hit.side, hit.idx, this.pick.pt);
      } else {
        this.pick = null; this.app.onPathPick(null);
      }
      this.render();
    }
  }
  // az egér alatti mondat teljes pályája a képernyőn
  hitEntry(px, py, tol) { const h = this.nearestOnSegs(px, py, tol); return h && { side: h.side, idx: h.idx, pts: h.e.segs.map(sg => this.segScreenPts(h.side, sg)) }; }
  hoverInfo(px, py, free) {
    const sn = this.snap(px, py, 12, free), p = this.ptInfo(sn), lines = [`X${(2 * p.r).toFixed(3)}  Z${p.z.toFixed(3)}`, p.label], one = this.app.mode === 'measure' && this.measure.length === 1 ? this.measure[0] : null;
    if (one) lines.push(`Távolság: ${(one.side === p.side ? Math.hypot(p.r - one.r, p.z - one.z) : Math.hypot(p.wx - one.wx, p.wy - one.wy)).toFixed(3)}`);
    return { at: [sn.x, sn.y], kind: kindOf(p.label), lines, from: one && this.W2S(one.wx, one.wy) };
  }
  clearOverlays() { this.measure = []; this.pick = null; this.render(); if (this.cross) this.cross.update(); }

  // ---------- Rajzolás ----------
  render() {
    if (this.needs) return;
    this.needs = true;
    requestAnimationFrame(() => { this.needs = false; this.info.list = []; this.draw(); if (this.app.pe) this.app.pe.draw(this); this.info.flush(this.app.theme.colors); if (this.cross && this.cross.p) this.cross.update(); });
  }
  draw() {
    if (this.app.isMill()) return;
    this.syncBoxes = [];
    const ctx = this.ctx, C = this.app.theme.colors, dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, C.simBg1); g.addColorStop(1, C.simBg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, this.w, this.h);
    const tl = this.app.timeline;
    const view = this.app.settings.view;
    const T = this.app.time;

    // segédrács (bekapcsolható): a megmunkálás síkjában, valódi mm-ben (X itt sugár szerint, a négyzetek egyformák)
    if (view.grid) {
      const cs = [[0, 0], [this.w, 0], [0, this.h], [this.w, this.h]].map(([x, y]) => this.toWorld(x, y));
      const cl = v => Math.max(-5000, Math.min(5000, v));
      const range = { u0: cl(Math.min(...cs.map(c => c.wx))), u1: cl(Math.max(...cs.map(c => c.wx))), v0: cl(Math.min(...cs.map(c => c.wy))), v1: cl(Math.max(...cs.map(c => c.wy))) };
      const [ma, mb, mc, md] = this.M, px = this.k * Math.max(Math.hypot(ma, mc), Math.hypot(mb, md), 0.2);
      const step = gridStep(view.gridStep, px);
      if (drawGrid(ctx, { w: this.w, h: this.h, toScreen: (u, v) => this.W2S(u, v), range, step, color: C.simText })) gridLabel(ctx, this.h, step, C.simText, this.tiltAng ? 70 : 8);
    }
    // Z tengely (a programozott Z kiterjedés szerint)
    const b = this.boundsSigned();
    {
      let z0 = b ? b.z0 : -50, z1 = b ? b.z1 : 50;
      const pad = Math.max(5, (z1 - z0) * 0.06);
      z0 -= pad; z1 += pad;
      if (z0 > 0) z0 = -pad; if (z1 < 0) z1 = pad;
      ctx.save();
      ctx.strokeStyle = C.axis; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
      ctx.setLineDash([14, 4, 2, 4]);
      const s0 = this.sides[0] || 'R';
      const [ax0, ay0] = this.P(s0, 0, z0), [ax1, ay1] = this.P(s0, 0, z1);
      ctx.beginPath(); ctx.moveTo(ax1, ay1); ctx.lineTo(ax0, ay0); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 0.8; ctx.fillStyle = C.axis; ctx.font = '11px sans-serif';
      if (this.plain) ctx.fillText('Z+', ax1 + 4, ay1 + 10);
      else {
        ctx.fillText('Z+', ax1 + 4, ay1 - 4);
        const rb = tl && tl.ch[s0] && tl.ch[s0].res.bounds; const [xx, xy] = this.P(s0, rb ? rb.rMax * 1.08 : 40, 0);
        ctx.fillText('X+', xx + 4, xy + 12);
      }
      ctx.restore();
    }
    // nullpont
    // Z0 szintvonal a nullponttól a pálya széléig
    {
      const ctx = this.ctx; ctx.save();
      ctx.strokeStyle = C.zero; ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
      ctx.beginPath();
      for (const s of this.sides) {
        const rb = tl && tl.ch[s] && tl.ch[s].res.bounds;
        const rMax = rb ? rb.rMax * 1.04 : 50;
        ctx.moveTo(...this.P(s, 0, 0)); ctx.lineTo(...this.P(s, rMax, 0));
        ctx.globalAlpha = 0.35;
      }
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 0.8; ctx.fillStyle = C.zero; ctx.font = '10px sans-serif';
      for (const s of this.sides) {
        const rb = tl && tl.ch[s] && tl.ch[s].res.bounds;
        if (rb) { const [x, y] = this.P(s, rb.rMax * 1.04, 0); if (!this.plain) ctx.fillText('Z0', x + 3, y - 3); else ctx.fillText('Z0', s === 'L' ? x - 16 : x + 3, y - 3); }
      }
      ctx.restore();
    }
    this.drawZero(this.ox, this.oy, C);
    this.drawStock(C);

    if (tl) {
      for (const s of this.sides) {
        const ch = tl.ch[s]; if (!ch) continue;
        this.drawSide(s, ch, T, C, view);
      }
      // kontúr eltolás: kijelölt tartomány (narancs) és az eltolt helyzet (szaggatott)
      for (const s of this.sides) {
        const h = this.app.cof && this.app.cof.highlight(s);
        if (h && tl.ch[s]) this.drawCofRange(s, tl.ch[s], h);
      }
      // kijelölt sor kiemelése
      for (const s of this.sides) {
        const sel = this.app.selection[s];
        if (sel && tl.ch[s]) this.drawSelection(s, tl.ch[s], sel, C);
      }
      // szerszámok + infó doboz
      for (const s of this.sides) {
        const ch = tl.ch[s]; if (!ch) continue;
        const st = stateAt(ch, T);
        if (st && st.pos) this.drawTool(s, st, C, view, ch);
      }
    } else {
      ctx.fillStyle = C.simText; ctx.globalAlpha = 0.6; ctx.font = '14px sans-serif';
      const single = this.app.isSingle && this.app.isSingle();
      ctx.fillText(single ? 'Tölts be egy programot (📂 megnyitás)' : 'Tölts be egy programot (Bal / Jobb megnyitás)', 16, single ? 22 : 40); ctx.globalAlpha = 1;
    }
    // referenciapontok
    for (const s of this.sides) {
      const ref = this.app.refFor(s);
      if (ref) this.drawRef(...this.P(s, ref.x / 2, ref.z), C, 'REF ' + (s === 'L' ? 'B' : 'J'));
    }
    if (this.pick) this.drawPick(C);
    if (this.tiltAng) this.drawTriad3(C);
    // nullpont eltérés kiemelése
    if (this.app.zeroIssues && this.app.zeroIssues.length && this.sides.length) {
      const ctx = this.ctx; ctx.save();
      ctx.font = 'bold 12px sans-serif';
      const lines = ['⚠ NULLPONT ELTÉRÉS', ...this.app.zeroIssues.map(z => z.msg)];
      const w = Math.min(this.w - 16, Math.max(...lines.map(l => ctx.measureText(l).width)) + 16);
      const h = lines.length * 16 + 8;
      const x = (this.w - w) / 2, y = this.h - h - 8;
      ctx.fillStyle = 'rgba(200,0,0,0.85)'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#fff';
      lines.forEach((l, i) => { ctx.font = (i ? '' : 'bold ') + '12px sans-serif'; ctx.fillText(l, x + 8, y + 18 + i * 16, w - 16); });
      ctx.restore();
    }
    this.drawMeasure(C);
    // oldal felirat
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = C.simText; ctx.globalAlpha = 0.75;
    if (this.app.isSingle && this.app.isSingle()) { /* sima esztergán nincs oldalfelirat */ }
    else if (this.fold) { ctx.globalAlpha = 1; ctx.fillStyle = this.foldCol('L', C); ctx.fillText('BAL revolver', 8, 16); const w = ctx.measureText('BAL revolver').width; ctx.fillStyle = this.foldCol('R', C); ctx.fillText('JOBB revolver', 24 + w, 16); }
    else if (this.sides.length === 2) { ctx.fillText('◀ BAL revolver', 8, 16); const t = 'JOBB revolver ▶'; ctx.fillText(t, this.w - ctx.measureText(t).width - 8, 16); }
    else if (!this.app.isSingle()) { const t = SIDE_NAME[this.sides[0]] + ' revolver'; ctx.fillText(t, this.sides[0] === 'L' ? 8 : this.w - ctx.measureText(t).width - 8, 16); }
    ctx.globalAlpha = 1;
  }

  styleFor(type, C, side) {
    if (this.fold && (type === 'feed' || type === 'arc')) return { c: this.foldCol(side, C), w: 1.6, dash: [] };
    switch (type) {
      case 'rapid': return { c: C.rapid, w: 1, dash: [6, 4] };
      case 'feed': return { c: C.feed, w: 1.4, dash: [] };
      case 'arc': return { c: C.arc, w: 1.4, dash: [] };
      default: return { c: C.ref, w: 1, dash: [2, 3] };
    }
  }
  strokeSeg(side, sg, u0, u1) {
    const ctx = this.ctx;
    if (sg.type === 'arc' && !this.plain) {
      const n = Math.max(4, Math.ceil(Math.abs(sg.sweep * (u1 - u0)) * sg.rad * this.k / 4));
      for (let i = 0; i <= n; i++) { const q = segPoint(sg, u0 + (u1 - u0) * i / n), [x, y] = this.P(side, q.r, q.z); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    } else if (sg.type === 'arc') {
      const sgn = this.sg(side);
      const cx = this.sx(side, sg.c.r), cy = this.sy(sg.c.z), R = Math.abs(sg.rad * this.k);
      const th = a => sgn > 0 ? -a : Math.PI + a;
      const a0 = sg.a0 + sg.sweep * u0, a1 = sg.a0 + sg.sweep * u1;
      const t0 = th(a0), t1 = th(a1);
      const dTh = sgn > 0 ? -(a1 - a0) : (a1 - a0);
      ctx.moveTo(cx + R * Math.cos(t0), cy + R * Math.sin(t0));
      ctx.arc(cx, cy, R, t0, t1, dTh < 0);
    } else {
      const p0 = u0 === 0 ? sg.from : segPoint(sg, u0), p1 = u1 === 1 ? sg.to : segPoint(sg, u1);
      const v = onScreen(this.P(side, p0.r, p0.z), this.P(side, p1.r, p1.z), this.w, this.h); if (v) { ctx.moveTo(...v[0]); ctx.lineTo(...v[1]); }
    }
  }
  drawSide(side, ch, T, C, view) {
    const ctx = this.ctx; const tr = ch.res.trace;
    const st = stateAt(ch, T);
    const cur = st ? st.idx : -1;
    const types = ['ref', 'rapid', 'feed', 'arc'];
    // hátralévő (halvány)
    if (view.showFuture) {
      ctx.save(); ctx.globalAlpha = 0.45;
      for (const ty of types) {
        const sty = this.styleFor(ty, C, side);
        ctx.beginPath(); ctx.strokeStyle = C.future; ctx.lineWidth = 1; ctx.setLineDash(sty.dash);
        for (let i = Math.max(cur, 0); i < tr.length; i++) {
          const e = tr[i];
          for (let k = 0; k < e.segs.length; k++) {
            const sg = e.segs[k]; if (sg.type !== ty) continue;
            if (i === cur && st) {
              if (k < st.segIdx) continue;
              if (k === st.segIdx) { if (st.segU < 1) this.strokeSeg(side, sg, st.segU, 1); continue; }
            }
            this.strokeSeg(side, sg, 0, 1);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    // megtett pálya
    for (const ty of types) {
      const sty = this.styleFor(ty, C, side);
      ctx.beginPath(); ctx.strokeStyle = sty.c; ctx.lineWidth = sty.w; ctx.setLineDash(sty.dash);
      for (let i = 0; i <= cur && i < tr.length; i++) {
        const e = tr[i];
        for (let k = 0; k < e.segs.length; k++) {
          const sg = e.segs[k]; if (sg.type !== ty) continue;
          if (i === cur && st) {
            if (k > st.segIdx) continue;
            if (k === st.segIdx) { if (st.segU > 0) this.strokeSeg(side, sg, 0, st.segU); continue; }
          }
          this.strokeSeg(side, sg, 0, 1);
        }
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // kész kontúr: amit a lapka a darabon hagy
    const fin = view.showFinish && this.app.finish();
    if (fin && fin[side].length) {
      ctx.save(); ctx.strokeStyle = C.finish || '#ffc400'; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.85; ctx.lineJoin = 'round'; ctx.setLineDash([]); ctx.beginPath();
      for (const l of fin[side]) l.forEach(([r, z], i) => { const a = this.P(side, r, z); if (i) ctx.lineTo(...a); else ctx.moveTo(...a); });
      ctx.stroke(); ctx.restore();
    }
    // G41/G42: a csúcs tényleges útja (megtett rész erősen, hátralévő halványan)
    if (view.showComp !== false) {
      const line = q => q.forEach(([r, z], i) => { const a = this.P(side, r, z); if (i) ctx.lineTo(...a); else ctx.moveTo(...a); });
      ctx.save(); ctx.strokeStyle = C.comp || '#e64bff'; ctx.lineWidth = 1.6;
      for (const done of view.showFuture ? [false, true] : [true]) {
        ctx.globalAlpha = done ? 1 : 0.45; ctx.beginPath();
        for (let i = 0; i < tr.length; i++) tr[i].segs.forEach((sg, k) => {
          if (!sg.co) return; const d = !st || i > cur || (i === cur && k > st.segIdx) ? 0 : i === cur && k === st.segIdx ? st.segU : 1;
          if (done ? d > 0 : d < 1) line(done ? partOf(sg.co, 0, d) : partOf(sg.co, d, 1));
        });
        ctx.stroke();
      }
      ctx.restore();
    }
    // gyorsjárat a nyersdarabba: vastag piros
    ctx.save(); ctx.beginPath(); ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3.5;
    for (const e of tr) for (const sg of e.segs) if (sg.crash) this.strokeSeg(side, sg, 0, 1);
    ctx.stroke(); ctx.restore();
    // szinkronpontok
    ctx.font = '600 12px sans-serif';
    const at = new Map();   // az azonos helyen lévő kódok egy felirattal
    for (const e of tr) if (e.sync != null && e.pos1) { const k = `${e.pos1.r.toFixed(2)} ${e.pos1.z.toFixed(2)}`; if (at.has(k)) at.get(k).push(e); else at.set(k, [e]); }
    // a felirat a buboréktól függetlenül látszik; ami a képen kívülre esik (pl. referenciapont), azt a kép szélén nyíl jelzi
    const X0 = 8, X1 = this.w - 8, Y0 = 50, Y1 = this.h - 26, font = '600 12px sans-serif', used = this.syncBoxes || (this.syncBoxes = []);
    for (const es of at.values()) {
      const e = es[0], [x, y] = this.P(side, e.pos1.r, e.pos1.z);
      const bad = es.some(q => q.syncSkipped || q.syncOrphan || q.syncMismatch);
      const t = [...new Set(es.map(q => 'M' + q.sync))].join(', ') + (bad ? ' ⚠' : '');
      ctx.save(); ctx.font = font; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      const tw = ctx.measureText(t).width, out = x < 0 || x > this.w || y < 0 || y > this.h;
      let px = x, py = y;
      if (out) { px = Math.max(X0, Math.min(X1, x)); py = Math.max(Y0, Math.min(Y1, y)); if (px > this.w - this.rightPad() && py < 150) px = this.w - this.rightPad() - 4; }
      let tx = Math.max(4, Math.min(this.w - tw - 4, (out ? px > this.w / 2 : side === 'L') ? px - tw - 10 : px + 10)), ty = out ? py + 4 : py - 8;
      // egymásra eső feliratok: lejjebb, amíg szabad helyet talál
      const hit = () => (this.boxes || []).some(q => tx < q[0] + q[2] && tx + tw > q[0] && ty > q[1] && ty - 11 < q[1] + q[3]);
      for (let k = 0; k < 12 && (hit() || used.some(q => tx < q[0] + q[2] + 4 && tx + tw + 4 > q[0] && Math.abs(ty - q[1]) < 14)); k++) { ty += 15; if (out) py += 15; }
      used.push([tx, ty, tw]);
      ctx.fillStyle = bad ? 'rgba(0,0,0,0)' : C.sync; ctx.strokeStyle = C.sync; ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (out) {
        const a = Math.atan2(y - py, x - px), c = Math.cos(a), q = Math.sin(a), pt = (u, v) => [px + u * c - v * q, py + u * q + v * c];
        ctx.moveTo(...pt(7, 0)); ctx.lineTo(...pt(-4, 5)); ctx.lineTo(...pt(-4, -5));
      } else { ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 5, y); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = C.simBg1 || '#000'; ctx.strokeText(t, tx, ty);   // körvonal, hogy a pályán is olvasható legyen
      ctx.fillStyle = C.sync; ctx.fillText(t, tx, ty);
      ctx.restore();
    }
  }
  drawCofRange(side, ch, h) {
    const ctx = this.ctx, tr = ch.res.trace;
    ctx.save(); ctx.strokeStyle = '#ff9800'; ctx.lineWidth = 4; ctx.globalAlpha = 0.9; ctx.setLineDash([]); ctx.beginPath();
    for (const i of h.idxs) for (const sg of tr[i].segs) this.strokeSeg(side, sg, 0, 1);
    ctx.stroke();
    const dr = (h.d.X || 0) / 2, dz = h.d.Z || 0;
    if (dr || dz) {
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath();
      for (let k = 1; k <= (h.n || 1); k++) { const mv = p => p && { r: p.r + dr * k, z: p.z + dz * k };
      for (const i of h.idxs) for (const sg of tr[i].segs) this.strokeSeg(side, { ...sg, from: mv(sg.from), to: mv(sg.to), c: mv(sg.c) }, 0, 1); }
      ctx.stroke();
    }
    ctx.restore();
  }
  drawSelection(side, ch, sel, C) {
    const ctx = this.ctx; const tr = ch.res.trace;
    ctx.save(); ctx.strokeStyle = C.measure; ctx.lineWidth = 3.5; ctx.globalAlpha = 0.8; ctx.setLineDash([]);
    ctx.beginPath();
    for (const i of sel.idxs) for (const sg of tr[i].segs) this.strokeSeg(side, sg, 0, 1);
    ctx.stroke(); ctx.restore();
    const e = tr[sel.idxs[0]];
    if (e && e.pos1) {
      const [x, y] = this.P(side, e.pos1.r, e.pos1.z);
      this.drawDot(x, y, C.measure);
      this.drawBox(this.techLines(side, e, e.pos1, null), x, y, side, C, true);
    }
  }
  techLines(side, e, pos, st) {
    const lines = [];
    const compact = this.w < 520;
    const mot = ['G0', 'G1', 'G2', 'G3'][motionNow(e, st)] || '';
    const t = e.S ? techAt(e, pos.r) : null;
    const sub = e.subProg ? 'O' + String(e.subProg).padStart(4, '0') + ' ' : '';
    if (compact) {
      lines.push(`${side === 'L' ? 'B' : 'J'} ${sub}sor${e.line + 1}${e.n != null ? ' N' + e.n : ''} ${mot} ${e.tool || ''}`);
      lines.push(`Ø${f3(2 * pos.r)} Z${f3(pos.z)}`);
      if (t) lines.push(`${e.spMode === 96 ? 'n' + Math.round(t.rpm) : 'Vc' + Math.round(t.vc)} F${fmt(e.F)}${e.feedMode === 98 ? '' : '→' + Math.round(t.fmin)}`);
      if (st && st.waiting) lines.push(`⏳ M${e.sync}`);
      return lines;
    }
    lines.push(`${this.app.isSingle() ? 'Program' : SIDE_NAME[side]}  ${sub}sor ${e.line + 1}${e.n != null ? '  N' + e.n : ''}  ${mot === 'G0' ? 'G0 gyorsjárat' : mot}`);
    if (e.tool) lines.push(`${e.tool}${e.toolName ? '  ' + e.toolName.slice(0, 30) : ''}`);
    lines.push(`X Ø${f3(2 * pos.r)}  Z${f3(pos.z)}`);
    if (t) {
      if (e.spMode === 96) lines.push(`G96 Vc ${fmt(e.S, 1)} m/p → n ${Math.round(t.rpm)} 1/p${e.maxRpm ? ' (max ' + e.maxRpm + ')' : ''}`);
      else lines.push(`G97 S${fmt(e.S, 1)} 1/p → Vc ${fmt(t.vc, 1)} m/p`);
      if (e.F) lines.push(e.feedMode === 98 ? `F${fmt(e.F)} mm/p` : `F${fmt(e.F)} mm/ford → ${Math.round(t.fmin)} mm/p`);
    }
    if (st && st.waiting) lines.push(`⏳ Várakozás – szinkron M${e.sync}`);
    if (e.warn) lines.push('⚠ ' + e.warn);
    return lines;
  }
  drawTool(side, st, C, view, ch) {
    const ctx = this.ctx;
    const seg = st.e.segs[st.segIdx], cp = seg && seg.co ? pointOn(seg.co, st.segU) : [st.pos.r, st.pos.z];   // G41/G42: a lapka az eltolt pályán
    const [x, y] = this.P(side, cp[0], cp[1]);
    // a szerszámtáblában megadott lapka és szár valódi méretben; ha nincs megadva, egyszerű jelölő: háromszög, csúcsa a szerszám pontja
    ctx.save();
    const all = this.app.latheTools(), def = all && defOf(all[side], st.e.tool), shp = def && toolShape(def);
    if (shp) {
      const path = q => { ctx.beginPath(); q.forEach(([dr, dz], i) => { const a = this.P(side, cp[0] + dr, cp[1] + dz); if (i) ctx.lineTo(...a); else ctx.moveTo(...a); }); ctx.closePath(); };
      ctx.lineWidth = 1; ctx.lineJoin = 'round';
      if (shp.shank) { path(shp.shank); ctx.fillStyle = C.simHolder || C.axis; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; }
      path(shp.insert); ctx.fillStyle = C.tool; ctx.fill(); ctx.strokeStyle = C.simBg1; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 2, 0, 2 * Math.PI); ctx.fillStyle = C.simText; ctx.fill();   // a programozott pont
    } else {
    ctx.fillStyle = C.tool; ctx.strokeStyle = C.tool; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y - 13); ctx.lineTo(x + 7, y - 13); ctx.closePath();
    ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x, y - 30); ctx.stroke();
    }
    ctx.restore();
    if (view.showLabels) this.drawBox(this.techLines(side, st.e, st.pos, st), x, y, side, C, false);
  }
  // a rögzített dobozok alaphelye és a szabad terület
  boxArea() { return { top: 22, padBelow: 1e9, right: k => k === 'R' && this.sides.length === 2, y: (k, h) => (k === 'R' ? 30 : this.h - h - 44) }; }
  drawBox(lines, x, y, side, C, alt, near) {
    if (!near && this.info.fixed) return this.info.add(lines, side, alt);
    const ctx = this.ctx;
    ctx.save();
    const small = this.w < 520;
    ctx.font = (small ? '10px ' : '11px ') + 'Consolas, "DejaVu Sans Mono", monospace';
    const lh = small ? 12 : 14, padX = small ? 4 : 6;
    const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + padX * 2;
    const h = lines.length * lh + 8;
    let bx = side === 'L' ? x - w - 18 : x + 18;
    let by = y - h - 18;
    if (alt) by = y + 14;
    bx = Math.max(4, Math.min(this.w - w - this.rightPad(), bx));
    by = Math.max(22, Math.min(this.h - h - 4, by));
    ctx.globalAlpha = 0.92; ctx.fillStyle = C.boxBg;
    ctx.strokeStyle = alt ? C.measure : C.tool; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.rect(bx, by, w, h); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(side === 'L' ? bx + w : bx, by + (alt ? 0 : h)); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = C.boxText;
    lines.forEach((l, i) => ctx.fillText(l, bx + padX, by + 4 + lh * (i + 0.8)));
    ctx.restore();
  }
  // opcionális nyersdarab: a még meglévő anyag az aktuális időpontban (satírozott), a nyers körvonal szaggatottan
  drawStock(C) {
    const st = stockOf(this.app.machine()); if (!st) return;
    const sim = this.app.stockSim && this.app.stockSim.st.R === st.R && this.app.stockSim.st.z1 === st.z1 && this.app.stockSim.st.z0 === st.z0 ? this.app.stockSim : null;
    const T = this.app.time;
    const ctx = this.ctx; ctx.save();
    const col = C.simText || '#fff';
    const [ma, mb, mc, md] = this.M, aligned = (Math.abs(mb) < 1e-9 && Math.abs(mc) < 1e-9) || (Math.abs(ma) < 1e-9 && Math.abs(md) < 1e-9);
    if (this.tiltAng) this.drawRevolved(st, sim, C);
    for (const s of this.fold ? ['R'] : this.sides) {   // egymásra tükrözve elég egyszer
      if (sim) {
        ctx.fillStyle = col; ctx.globalAlpha = 0.2;
        const { nr, nz, hr, hz, T: RT } = sim;
        ctx.beginPath();
        for (let j = 0; j < nz; j++) {
          let i = 0;
          while (i < nr) {
            while (i < nr && RT[j * nr + i] <= T) i++;
            if (i >= nr) break;
            const i0 = i; while (i < nr && RT[j * nr + i] > T) i++;
            const r0 = st.Ri + i0 * hr, r1 = st.Ri + i * hr, z0 = st.z0 + j * hz, z1 = st.z0 + (j + 1) * hz;
            const a = this.P(s, r0, z0), b = this.P(s, r1, z1);
            if (aligned) {
              const x = Math.floor(Math.min(a[0], b[0])), y = Math.floor(Math.min(a[1], b[1]));
              ctx.rect(x, y, Math.ceil(Math.max(a[0], b[0])) - x, Math.ceil(Math.max(a[1], b[1])) - y);
            } else { // elforgatott / térben billentett nézet: a cella paralelogramma
              const c = this.P(s, r1, z0), d = this.P(s, r0, z1);
              ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
            }
          }
        }
        ctx.fill();
      }
      const q = [this.P(s, st.Ri, st.z0), this.P(s, st.R, st.z0), this.P(s, st.R, st.z1), this.P(s, st.Ri, st.z1)];
      ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      if (!sim) { ctx.globalAlpha = 0.07; ctx.fillStyle = col; ctx.fill(); }
      ctx.globalAlpha = 0.4; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  // térbeli nézetben a nyersdarab (és a már leválasztott alak) forgástestként, drótvázzal
  drawRevolved(st, sim, C) {
    const ctx = this.ctx, T = this.app.time, col = C.simText || '#fff';
    const N = 48, cs = [...Array(N + 1)].map((_, i) => [Math.cos(i / N * 2 * Math.PI), Math.sin(i / N * 2 * Math.PI)]);
    // állomások Z mentén: külső és belső sugár az adott pillanatban
    const nSt = 40, rows = [];
    for (let k = 0; k <= nSt; k++) {
      const z = st.z0 + (st.z1 - st.z0) * k / nSt;
      let ro = st.R, ri = st.Ri;
      if (sim) {
        const { nr, nz, hr, T: RT } = sim, j = Math.min(nz - 1, Math.floor(k / nSt * nz));
        let i1 = -1, i0 = -1;
        for (let i = 0; i < nr; i++) if (RT[j * nr + i] > T) { if (i0 < 0) i0 = i; i1 = i; }
        if (i1 < 0) { rows.push(null); continue; }
        ro = st.Ri + (i1 + 1) * hr; ri = st.Ri + i0 * hr;
      }
      rows.push({ z, ro, ri });
    }
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1;
    const ring = (r, z) => { ctx.beginPath(); cs.forEach(([c, s], i) => { const [x, y] = this.W3(r * c, z, r * s); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); };
    // gyűrűk: a végeken, ahol a sugár változik, és ritkán közben
    ctx.globalAlpha = 0.25; let last = null;
    rows.forEach((q, k) => {
      if (!q) { last = null; return; }
      const nx = rows[k + 1];
      if (!last || k === nSt || !nx || Math.abs(q.ro - last.ro) > 0.3 || Math.abs(nx.ro - q.ro) > 0.3 || k % 10 === 0) {
        ring(q.ro, q.z); if (q.ri > 1e-6) ring(q.ri, q.z); last = q;
      }
    });
    const gen = (c, s) => {
      ctx.beginPath(); let pen = false;
      for (const q of rows) {
        if (!q) { pen = false; continue; }
        const [x, y] = this.W3(q.ro * c, q.z, q.ro * s);
        if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true;
      }
      ctx.stroke();
    };
    // hosszanti vonalak (alkotók) 45°-onként, halványan
    ctx.globalAlpha = 0.15;
    for (let a = 0; a < 8; a++) gen(Math.cos(a * Math.PI / 4), Math.sin(a * Math.PI / 4));
    // körvonal (kontúr): az alkotók, amelyek a nézésből a test szélét adják
    const [ma, mb, me, mc, md, mf] = this.M3, nl = Math.hypot(mb, md) || 1, nx = -md / nl, ny = mb / nl;
    const ph = Math.atan2(nx * me + ny * mf, nx * ma + ny * mc);
    ctx.globalAlpha = 0.6; ctx.lineWidth = 1.5;
    gen(Math.cos(ph), Math.sin(ph)); gen(-Math.cos(ph), -Math.sin(ph));
    ctx.restore();
  }
  // tengelykereszt a bal alsó sarokban (térbeli nézetben)
  drawTriad3(C) {
    const ctx = this.ctx, ox = 34, oy = this.h - 34, L = 22, [a, b, e, c, d, f] = this.M3;
    const ax = [['X', a, c, '#e53935'], ['Z', b, d, '#1e88e5'], ['Y', e, f, '#43a047']];
    ctx.save(); ctx.lineWidth = 2; ctx.font = 'bold 11px sans-serif';
    for (const [n, u, v, colr] of ax) {
      ctx.strokeStyle = colr; ctx.fillStyle = colr;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + u * L, oy + v * L); ctx.stroke();
      ctx.fillText(n, ox + u * (L + 7) - 4, oy + v * (L + 7) + 4);
    }
    ctx.restore();
  }
  drawZero(x, y, C) {
    const ctx = this.ctx, R = 10;
    ctx.save();
    // fénylő gyűrű, hogy jól látható és megfogható legyen
    ctx.strokeStyle = C.measure; ctx.globalAlpha = 0.35; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, R + 4, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.strokeStyle = C.zero; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = C.zero;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, -Math.PI / 2, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, Math.PI / 2, Math.PI); ctx.closePath(); ctx.fill();
    ctx.font = 'bold 11px sans-serif';
    const lbl = 'G54  X0 Z0', onlyL = this.sides.length === 1 && this.sides[0] === 'L';
    ctx.fillText(lbl, onlyL ? x - 14 - ctx.measureText(lbl).width : x + 14, y + 18);
    ctx.restore();
  }
  drawRef(x, y, C, label) {
    const ctx = this.ctx;
    ctx.save(); ctx.strokeStyle = C.ref; ctx.fillStyle = C.ref; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9); ctx.stroke();
    ctx.font = '10px sans-serif'; ctx.fillText(label, x + 8, y - 8);
    ctx.restore();
  }
  drawDot(x, y, c) {
    const ctx = this.ctx; ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  drawPick(C) {
    const tl = this.app.timeline; const p = this.pick;
    if (!tl || !tl.ch[p.side]) return;
    const e = tl.ch[p.side].res.trace[p.idx]; if (!e) return;
    const [x, y] = this.P(p.side, p.pt.r, p.pt.z);
    const ctx = this.ctx;
    ctx.save(); ctx.strokeStyle = C.measure; ctx.lineWidth = 3; ctx.beginPath();
    for (const sg of e.segs) this.strokeSeg(p.side, sg, 0, 1);
    ctx.stroke(); ctx.restore();
    this.drawDot(x, y, C.measure);
    this.drawBox(this.techLines(p.side, e, p.pt, null), x, y, p.side, C, true);
  }
  drawMeasure(C) {
    if (!this.measure.length) return;
    const ctx = this.ctx;
    const pts = this.measure.map(p => { const [x, y] = this.W2S(p.wx, p.wy); return { ...p, x, y }; });
    ctx.save(); ctx.strokeStyle = C.measure; ctx.fillStyle = C.measure; ctx.lineWidth = 1.5;
    if (this.app.mode === 'zero' || this.measure.mode === 'zero') {
      const z = { x: this.ox, y: this.oy };
      ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(z.x, z.y); ctx.lineTo(pts[0].x, z.y); ctx.lineTo(pts[0].x, pts[0].y); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (pts.length === 2) {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.stroke();
      ctx.setLineDash([3, 3]); ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (const p of pts) this.drawDot(p.x, p.y, C.measure);
    ctx.restore();
    const lines = this.app.measureLines(this.measure, this.app.mode);
    const last = pts[pts.length - 1];
    if (lines.length) this.drawBox(lines, last.x, last.y, last.side, C, true, true);
  }
}
