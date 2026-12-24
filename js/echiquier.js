// Échiquier tactile, souris et clavier.
import { Chess, NOM } from './noyau.js';
import { PIECES } from './donnees/pieces.js';

document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${PIECES}</defs></svg>`);
export const piece = (c, t) => `<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#p-${c}${t}"/></svg>`;
const F = 'abcdefgh';

export class Echiquier {
  /** onCoup(uci) est appelé quand le joueur propose un coup légal. */
  constructor(el, { camp = 'w', onCoup = null, onCase = null } = {}) {
    Object.assign(this, { el, camp, onCoup, onCase, actif: true, sel: null, ch: new Chess(), pieces: new Map(), curseur: 'e2' });
    el.className = 'echiquier';
    el.tabIndex = 0;
    el.setAttribute('role', 'application');
    el.setAttribute('aria-label', 'Échiquier. Flèches pour se déplacer, Entrée pour choisir une pièce puis sa case.');
    el.innerHTML = '<div class="cases"></div><div class="pieces"></div><svg class="fleches" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="sr" aria-live="polite"></div>';
    [this.zCases, this.zPieces, this.zFl, this.voix] = el.children;
    this.dessinerCases();
    el.addEventListener('pointerdown', e => this.appui(e));
    el.addEventListener('pointermove', e => this.bouge(e));
    el.addEventListener('pointerup', e => this.lache(e));
    el.addEventListener('pointercancel', () => this.finGlisse());
    el.addEventListener('keydown', e => this.touche(e));
  }
  xy(s) { const x = F.indexOf(s[0]), y = 8 - s[1]; return this.camp === 'w' ? [x, y] : [7 - x, 7 - y]; }
  caseA(e) {
    const r = this.el.getBoundingClientRect(); let x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    if (this.camp === 'b') { x = 7 - x; y = 7 - y; }
    return F[x] + (8 - y);
  }
  dessinerCases() {
    let h = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const f = this.camp === 'w' ? F[x] : F[7 - x], r = this.camp === 'w' ? 8 - y : y + 1;
      h += `<div data-c="${f + r}" class="${(x + y) % 2 ? 'fonce' : 'clair'}">${x === 0 ? `<i class="r">${r}</i>` : ''}${y === 7 ? `<i class="f">${f}</i>` : ''}</div>`;
    }
    this.zCases.innerHTML = h;
    this.cel = Object.fromEntries([...this.zCases.children].map(d => [d.dataset.c, d]));
  }
  tourner(c) { if (c === this.camp) return; this.camp = c; this.dessinerCases(); for (const [s, d] of this.pieces) this.placer(d, s); this.marquer(this.m || {}); }
  placer(d, s) { const [x, y] = this.xy(s); d.style.transform = `translate(${x * 100}%,${y * 100}%)`; }

  /** Affiche une position. `dernier` = coup UCI à surligner. */
  poser(fen, { dernier = null, anim = true } = {}) {
    this.ch = new Chess(fen, { skipValidation: true });
    this.dernier = dernier; this.sel = null; this.fermerPromo?.();
    this.zPieces.classList.toggle('fixe', !anim);
    const vise = new Map(); for (const r of this.ch.board()) for (const p of r) if (p) vise.set(p.square, p.color + p.type);
    const libres = [];
    for (const [s, d] of this.pieces) if (vise.get(s) !== d.dataset.p) { libres.push([s, d]); this.pieces.delete(s); }
    for (const [s, p] of vise) {
      if (this.pieces.has(s)) continue;
      // réutilise la pièce qui vient de bouger, pour l'animer
      let i = libres.findIndex(([o, d]) => d.dataset.p === p && dernier?.startsWith(o));
      if (i < 0) i = libres.findIndex(([, d]) => d.dataset.p === p);
      const d = i >= 0 ? libres.splice(i, 1)[0][1] : this.creer(p);
      this.placer(d, s); this.pieces.set(s, d);
    }
    libres.forEach(([, d]) => d.remove());
    this.marquer({});
  }
  creer(p) { const d = document.createElement('div'); d.className = 'piece'; d.dataset.p = p; d.innerHTML = piece(p[0], p[1]); this.zPieces.append(d); return d; }

  /** cases : à surligner ; fleches : [uci, classe] ; danger : cases en rouge. */
  marquer({ cases = [], fleches = [], danger = [], etoiles = [] } = {}) {
    this.m = { cases, fleches, danger, etoiles };
    const cib = this.sel ? this.cibles(this.sel) : [];
    const roi = this.ch.isCheck?.() ? this.ch.findPiece({ type: 'k', color: this.ch.turn() })[0] : null;
    for (const [s, d] of Object.entries(this.cel)) {
      const t = (n, v) => d.classList.toggle(n, !!v);
      t('dernier', this.dernier && (this.dernier.startsWith(s) || this.dernier.slice(2, 4) === s));
      t('sel', s === this.sel); t('cible', cib.includes(s)); t('prise', cib.includes(s) && this.ch.get(s));
      t('marque', cases.includes(s)); t('danger', danger.includes(s) || s === roi); t('etoile', etoiles.includes(s));
      t('curseur', this.clavier && s === this.curseur);
    }
    this.zFl.innerHTML = fleches.map(([u, c = 'idee']) => {
      const [x1, y1] = this.xy(u.slice(0, 2)).map(v => v + .5), [x2, y2] = this.xy(u.slice(2, 4)).map(v => v + .5);
      const l = Math.hypot(x2 - x1, y2 - y1) || 1, a = (x2 - x1) / l, b = (y2 - y1) / l, X = x2 - a * .38, Y = y2 - b * .38;
      return `<g class="${c}"><line x1="${x1 + a * .3}" y1="${y1 + b * .3}" x2="${X}" y2="${Y}"/><path d="M${x2 - a * .08} ${y2 - b * .08}L${X - b * .24} ${Y + a * .24}L${X + b * .24} ${Y - a * .24}z"/></g>`;
    }).join('');
  }
  cibles(s) { return this.ch.moves({ square: s, verbose: true }).map(m => m.to); }
  mienne(s) { const p = this.ch.get(s); return this.actif && this.onCoup && p && p.color === this.ch.turn(); }
  choisir(s) { this.sel = s; this.marquer(this.m); }

  appui(e) {
    if (e.button || e.target.closest('.promo')) return;
    const s = this.caseA(e); if (!s) return;
    this.clavier = false;
    if (this.onCase) return this.onCase(s);
    if (this.sel && this.sel !== s && this.cibles(this.sel).includes(s)) { const d = this.sel; this.choisir(null); return this.proposer(d, s); }
    if (this.mienne(s)) {
      e.preventDefault(); this.el.setPointerCapture(e.pointerId);
      this.gl = { s, d: this.pieces.get(s), deja: this.sel === s, x: e.clientX, y: e.clientY };
      this.choisir(s);
    } else this.choisir(null);
  }
  bouge(e) {
    const g = this.gl; if (!g) return;
    if (!g.go && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
    g.go = true; g.d.classList.add('glisse');
    const r = this.el.getBoundingClientRect(), t = r.width / 8;
    g.d.style.transform = `translate(${e.clientX - r.left - t / 2}px,${e.clientY - r.top - t / 2}px)`;
  }
  lache(e) {
    const g = this.gl; if (!g) return;
    const s = this.caseA(e); this.finGlisse();
    if (g.go) { if (s && s !== g.s && this.cibles(g.s).includes(s)) { this.choisir(null); this.proposer(g.s, s, true); } }
    else if (g.deja) this.choisir(null);
  }
  finGlisse() { const g = this.gl; if (!g) return; this.gl = null; g.d.classList.remove('glisse'); this.placer(g.d, g.s); }

  async proposer(de, a) {
    const m = this.ch.moves({ square: de, verbose: true }).filter(x => x.to === a);
    if (!m.length) return;
    let u = de + a;
    if (m[0].promotion) { const p = await this.promo(a); if (!p) return; u += p; }
    this.onCoup(u);
  }
  promo(a) {
    return new Promise(ok => {
      const c = this.ch.turn(), d = document.createElement('div'); d.className = 'promo'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Choisir la pièce de promotion');
      d.innerHTML = ['q', 'n', 'r', 'b'].map(t => `<button data-t="${t}" aria-label="${NOM[t]}">${piece(c, t)}</button>`).join('');
      const fin = v => { d.remove(); this.fermerPromo = null; ok(v); };
      this.fermerPromo = () => fin(null);
      d.onclick = e => fin(e.target.closest('button')?.dataset.t || null);
      this.el.append(d); d.querySelector('button').focus();
    });
  }
  touche(e) {
    if (e.target !== this.el) return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (dir) {
      e.preventDefault(); const k = this.camp === 'w' ? 1 : -1;
      const x = Math.max(0, Math.min(7, F.indexOf(this.curseur[0]) + dir[0] * k)), y = Math.max(1, Math.min(8, +this.curseur[1] + dir[1] * k));
      this.curseur = F[x] + y; this.clavier = true; this.marquer(this.m);
      const p = this.ch.get(this.curseur); this.voix.textContent = this.curseur + (p ? `, ${NOM[p.type]} ${p.color === 'w' ? 'blanc' : 'noir'}` : ', vide');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); const s = this.curseur; this.clavier = true;
      if (this.onCase) return this.onCase(s);
      if (this.sel && this.cibles(this.sel).includes(s)) { const d = this.sel; this.choisir(null); this.proposer(d, s); }
      else this.choisir(this.mienne(s) ? s : null);
    } else if (e.key === 'Escape') this.choisir(null);
  }
}
