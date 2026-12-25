import { accueil, progres } from './vues/accueil.js';
import { apprendre, lecon } from './vues/apprendre.js';
import { preparer, partie, finale } from './vues/jouer.js';
import { menu, tactique, revisions, ouvertures, ouverture, finales, coordonnees } from './vues/entrainement.js';
import { analyses, analyse } from './vues/analyse.js';
import { licences } from './vues/licences.js';
import { connecter, surMaj } from './etat.js';
import { piece } from './echiquier.js';

const NAV = [['accueil', 'Accueil', 'k'], ['apprendre', 'Leçons', 'b'], ['jouer', 'Jouer', 'n'], ['entrainement', 'S’entraîner', 'r'], ['analyse', 'Analyser', 'q']];
const VUES = {
  accueil: [accueil, 0], progres: [progres, 0], licences: [licences, 0], apprendre: [apprendre, 1], jouer: [preparer, 2], partie: [v => partie(v), 2], entrainement: [menu, 3], tactique: [tactique, 3], revisions: [revisions, 3],
  ouvertures: [ouvertures, 3], finales: [finales, 3], coordonnees: [coordonnees, 3], analyse: [analyses, 4],
};
const PREF = [['lecon-', lecon, 1], ['ouverture-', ouverture, 3], ['finale-', finale, 3], ['analyse-', analyse, 4]];
const nav = document.querySelector('nav'), main = document.querySelector('main');
nav.innerHTML = NAV.map(([h, t, p]) => `<a href="#${h}">${piece('w', p)}<span>${t}</span></a>`).join('');
let nettoyer = null, courant = '';
function aller() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil'; nettoyer?.(); nettoyer = null; courant = h;
  const p = PREF.find(x => h.startsWith(x[0])), [vue, n] = p ? [v => p[1](v, h.slice(p[0].length)), p[2]] : VUES[h] || VUES.accueil;
  const v = document.createElement('div'); v.className = 'vue'; main.replaceChildren(v);
  [...nav.children].forEach((a, i) => { if (i === n) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0); nettoyer = vue(v) || null; main.focus({ preventScroll: true });
}
addEventListener('hashchange', aller);
// Une synchronisation ne redessine que les écrans de synthèse, jamais un exercice en cours.
surMaj(() => { if (['progres', 'apprendre', 'entrainement'].includes(courant)) aller(); });
aller();
connecter();
// Mode hors ligne (indisponible dans claude.ai, dont le cadre interdit les service workers).
try { if (!window.claude && location.protocol.startsWith('http')) navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch { /* cadre restreint */ }
