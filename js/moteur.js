// Dialogue avec Stockfish (protocole UCI) + niveaux de jeu.
import { Chess, cp, uci } from './noyau.js';

export class Moteur {
  constructor(envoyer) { this.envoyer = envoyer; this.file = Promise.resolve(); this.options = {}; this.recoit = null; }

  /** Moteur dans un Web Worker du navigateur. */
  static async navigateur() {
    const w = new Worker(new URL('../vendor/stockfish/stockfish-19-lite-single.js', import.meta.url));
    const m = new Moteur(l => w.postMessage(l));
    w.onmessage = e => m.ligne(String(e.data));
    w.onerror = e => { m.echec?.(new Error(e.message || 'moteur indisponible')); };
    await m.demarrer();
    return m;
  }
  ligne(l) { for (const x of l.split('\n')) this.recoit?.(x.trim()); }
  demarrer() {
    return new Promise((ok, ko) => {
      const t = setTimeout(() => ko(new Error('le moteur ne répond pas')), 45000);
      this.echec = e => { clearTimeout(t); ko(e); };
      this.recoit = l => { if (l === 'uciok') this.envoyer('isready'); if (l === 'readyok') { clearTimeout(t); ok(); } };
      this.envoyer('uci');
    });
  }
  regler(o) {
    for (const [k, v] of Object.entries(o)) if (this.options[k] !== v) { this.options[k] = v; this.envoyer(`setoption name ${k} value ${v}`); }
  }
  /** Vide la mémoire du moteur (une analyse profonde fausserait sinon les niveaux faibles). */
  oublier() { return (this.file = this.file.then(() => this.envoyer('ucinewgame'))); }
  /**
   * Analyse une position. Renvoie les variantes triées, scores vus par le camp au trait :
   * [{ coup, pv:[uci], score:{cp}|{mat}, prof }]
   */
  analyser(fen, { prof = 14, n = 1, temps = 0, elo = 0 } = {}) {
    const tache = () => new Promise(ok => {
      const v = [];
      this.regler({ MultiPV: n, UCI_LimitStrength: elo ? 'true' : 'false', ...(elo ? { UCI_Elo: elo } : {}) });
      this.recoit = l => {
        if (l.startsWith('info') && l.includes(' pv ')) {
          if (/(upper|lower)bound/.test(l)) return;
          const g = r => l.match(r)?.[1];
          const i = +(g(/multipv (\d+)/) || 1) - 1, pv = l.split(' pv ')[1].trim().split(' ');
          const mat = g(/score mate (-?\d+)/), c = g(/score cp (-?\d+)/);
          v[i] = { coup: pv[0], pv, prof: +g(/depth (\d+)/), score: mat != null ? { mat: +mat } : { cp: +c } };
        } else if (l.startsWith('bestmove')) {
          this.recoit = null;
          const b = l.split(' ')[1], r = v.filter(Boolean);
          r.choix = b === '(none)' ? null : b;
          ok(r);
        }
      };
      this.envoyer('position fen ' + fen);
      this.envoyer('go' + (prof ? ' depth ' + prof : '') + (temps ? ' movetime ' + temps : ''));
    });
    return (this.file = this.file.then(tache, tache));
  }
}

/**
 * Niveaux 1 à 5 : affaiblissement maison. Le moteur note les coups à faible profondeur puis tire au sort,
 * `t` réglant la dispersion (en centipions) et `d` la part d'inattention. Niveaux 6 à 9 : UCI_Elo.
 * Niveau 10 : pleine force. L'ordre a été mesuré avec outils/tournoi-niveaux.mjs (UCI_Elo 1320 perdait
 * contre le niveau 5, d'où un départ à 1700). Ces valeurs ne sont pas des classements humains.
 */
export const NIVEAUX = [
  { id: 1, nom: 'Premiers pas', t: 260, d: .35, prof: 2, note: 'Laisse souvent des pièces en prise.' },
  { id: 2, nom: 'Débutant', t: 170, d: .18, prof: 3, note: 'Voit les captures simples, oublie beaucoup de menaces.' },
  { id: 3, nom: 'Débutant confirmé', t: 105, d: .085, prof: 4, note: 'Prend ce qui traîne, se trompe encore souvent.' },
  { id: 4, nom: 'Joueur occasionnel', t: 80, d: .055, prof: 4, note: 'Quelques gaffes par partie.' },
  { id: 5, nom: 'Joueur régulier', t: 58, d: .03, prof: 5, note: 'Peu de grosses fautes, des imprécisions.' },
  { id: 6, nom: 'Joueur de club', elo: 1700, note: 'Réglage Stockfish « Elo 1700 ».' },
  { id: 7, nom: 'Bon joueur de club', elo: 1900, note: 'Réglage Stockfish « Elo 1900 ».' },
  { id: 8, nom: 'Fort joueur', elo: 2150, note: 'Réglage Stockfish « Elo 2150 ».' },
  { id: 9, nom: 'Expert', elo: 2450, note: 'Réglage Stockfish « Elo 2450 ».' },
  { id: 10, nom: 'Moteur sans frein', note: 'Aucun humain ne le bat : utile pour vérifier une idée.' },
];

/** Choisit le coup de l'adversaire selon le niveau. */
export async function coupNiveau(moteur, fen, id, hasard = Math.random) {
  const n = NIVEAUX[id - 1];
  await moteur.oublier();
  if (n.elo) return (await moteur.analyser(fen, { prof: 0, temps: n.temps || 350, elo: n.elo })).choix;
  if (!n.t) return (await moteur.analyser(fen, { prof: 18, temps: 1200 })).choix;
  const coups = new Chess(fen, { skipValidation: true })._moves();
  const v = await moteur.analyser(fen, { prof: n.prof, n: Math.min(coups.length, 60) });
  if (!v.length) return null;
  if (hasard() < n.d) return v[Math.floor(hasard() * v.length)].coup;
  const max = cp(v[0].score);
  const poids = v.map(x => Math.exp(-Math.min(2000, max - cp(x.score)) / n.t));
  let r = hasard() * poids.reduce((a, b) => a + b, 0);
  for (let i = 0; i < v.length; i++) if ((r -= poids[i]) <= 0) return v[i].coup;
  return v[0].coup;
}
export { uci };
