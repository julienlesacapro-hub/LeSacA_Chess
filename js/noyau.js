// Outils communs : notation française, évaluation, positions.
import { Chess } from '../vendor/chess.js';
export { Chess };

export const DEPART = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const LETTRE = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' };
export const autre = c => (c === 'w' ? 'b' : 'w');
export const camp = c => (c === 'w' ? 'les Blancs' : 'les Noirs');

// Nom, article défini, article indéfini, possessif (tu / l'adversaire), féminin ?
export const NOM = { p: 'pion', n: 'cavalier', b: 'fou', r: 'tour', q: 'dame', k: 'roi' };
const FEM = { r: 1, q: 1 };
export const le = t => (FEM[t] ? 'la ' : 'le ') + NOM[t];
export const un = t => (FEM[t] ? 'une ' : 'un ') + NOM[t];
export const ton = t => (FEM[t] ? 'ta ' : 'ton ') + NOM[t];
export const son = t => (FEM[t] ? 'sa ' : 'son ') + NOM[t];
export const accord = (t, mot) => mot + (FEM[t] ? 'e' : '');

/** Convertit un coup SAN anglais en notation française (R, D, T, F, C). */
export const sanFr = san => san.replace(/[KQRBN]/g, l => LETTRE[l]);
/** Convertit une saisie française en SAN anglais. */
export const sanEn = s => s.replace(/[RDTFC]/g, l => ({ R: 'K', D: 'Q', T: 'R', F: 'B', C: 'N' })[l]);

export const uci = m => m.from + m.to + (m.promotion || '');
export const deUci = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });

/** Joue un coup UCI ; renvoie le coup, ou null s'il est illégal. */
export function jouer(ch, u) {
  try { return ch.move(deUci(u)); } catch { return null; }
}

/** Transforme une suite UCI en texte français numéroté. */
export function ligneFr(fen, coups, max = 8) {
  const ch = new Chess(fen, { skipValidation: true });
  const mots = [];
  for (const u of coups.slice(0, max)) {
    const n = ch.moveNumber(), t = ch.turn(), m = jouer(ch, u);
    if (!m) break;
    mots.push((t === 'w' ? n + '. ' : mots.length ? '' : n + '… ') + sanFr(m.san));
  }
  return mots.join(' ');
}

/** Même position, mais c'est à `c` de jouer (sert à voir les menaces). */
export function trait(fen, c) {
  const p = fen.split(' ');
  if (p[1] === c) return fen;
  p[1] = c; p[3] = '-';
  return p.join(' ');
}

/** Score moteur -> centipions (les mats sont écrêtés). */
export const cp = s => s.mat != null ? (s.mat > 0 ? 10000 - s.mat : -10000 - s.mat) : s.cp;
/** Chances de gain en %, formule publiée par Lichess (lichess.org/page/accuracy). */
export const gain = s => {
  const v = Math.max(-1000, Math.min(1000, cp(s)));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * v)) - 1);
};
export const inverse = s => s.mat != null ? { mat: -s.mat } : { cp: -s.cp };
export const scoreFr = s => s.mat != null
  ? (s.mat === 0 ? 'mat' : (s.mat < 0 ? '−' : '') + 'mat en ' + Math.abs(s.mat))
  : (s.cp > 0 ? '+' : s.cp < 0 ? '−' : '') + (Math.abs(s.cp) / 100).toFixed(1).replace('.', ',');

/** Bilan matériel d'un camp par rapport à l'autre. */
export function materiel(ch, c) {
  let s = 0;
  for (const r of ch.board()) for (const p of r) if (p && p.type !== 'k') s += (p.color === c ? 1 : -1) * VAL[p.type];
  return s;
}
export function phase(ch) {
  let pieces = 0;
  for (const r of ch.board()) for (const p of r) if (p && !'pk'.includes(p.type)) pieces += VAL[p.type];
  return pieces <= 26 ? 'finale' : ch.moveNumber() <= 10 ? 'ouverture' : 'milieu';
}
export const echap = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
