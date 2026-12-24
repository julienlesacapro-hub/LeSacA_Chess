// Détection de motifs et explications en français. Tout ce qui est affirmé ici est calculé
// sur l'échiquier ; quand aucun motif n'est reconnu, l'application le dit.
import { Chess, VAL, NOM, le, un, ton, son, accord, autre, sanFr, trait, jouer, uci, ligneFr, materiel, phase, cp, gain, inverse } from './noyau.js';

const pos = fen => new Chess(fen, { skipValidation: true });
const CASES = []; for (const r of '12345678') for (const f of 'abcdefgh') CASES.push(f + r);
const xy = s => [s.charCodeAt(0) - 97, +s[1] - 1];
const sq = (x, y) => (x >= 0 && x < 8 && y >= 0 && y < 8 ? String.fromCharCode(97 + x) + (y + 1) : null);
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], DROIT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIRS = { b: DIAG, r: DROIT, q: [...DIAG, ...DROIT] };
const alg = i => String.fromCharCode(97 + (i & 15)) + (8 - (i >> 4));
const et = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l.at(-1);
export const pieces = (ch, c) => CASES.map(s => ({ s, ...ch.get(s) })).filter(p => p.type && (!c || p.color === c));

/** Gain matériel maximal pour le camp au trait en capturant sur `s` (échanges successifs, coups légaux). */
export function echange(ch, s) {
  let m = null;
  for (const x of ch._moves()) if (x.captured && alg(x.to) === s && (!m || VAL[x.piece] < VAL[m.piece])) m = x;
  if (!m) return 0;
  ch._makeMove(m);
  const g = VAL[m.captured] - echange(ch, s) + (m.promotion ? 8 : 0);
  ch._undoMove();
  return Math.max(0, g);
}

/** Pièces du camp `c` que l'adversaire peut gagner s'il est au trait. */
export function enPrise(fen, c) {
  const ch = pos(trait(fen, autre(c)));
  if (ch.isAttacked(roi(ch, c), autre(c))) return [];
  return pieces(ch, c).filter(p => p.type !== 'k')
    .map(p => ({ ...p, perte: echange(ch, p.s) })).filter(p => p.perte > 0).sort((a, b) => b.perte - a.perte);
}
const roi = (ch, c) => ch.findPiece({ type: 'k', color: c })[0];

/** Coups qui matent immédiatement pour `c`. */
export function matsEnUn(fen, c) {
  const ch = pos(trait(fen, c));
  const r = roi(ch, autre(c));
  if (!r || ch.isAttacked(r, c)) return [];
  return ch.moves({ verbose: true }).filter(m => m.san.endsWith('#'));
}

/** Rayon issu d'une pièce à longue portée : première et deuxième pièce rencontrées. */
function rayons(ch, s) {
  const p = ch.get(s), out = [];
  for (const [dx, dy] of DIRS[p?.type] || []) {
    let [x, y] = xy(s); const vu = [];
    while (vu.length < 2) { x += dx; y += dy; const q = sq(x, y); if (!q) break; const r = ch.get(q); if (r) vu.push({ s: q, ...r }); }
    if (vu.length === 2) out.push(vu);
  }
  return out;
}

/** Motifs créés par un coup. Renvoie [{ id, txt, cases }], du plus fort au plus faible. */
export function motifs(fen, coup) {
  const av = pos(fen), ap = pos(fen), m = jouer(ap, typeof coup === 'string' ? coup : uci(coup));
  if (!m) return [];
  const c = m.color, o = autre(c), t = m.promotion || m.piece, out = [];
  const add = (id, txt, cases = []) => out.push({ id, txt, cases });
  const R = roi(ap, o), rend = echange(ap, m.to), sure = rend <= (m.captured ? VAL[m.captured] : 0);
  const donneEchec = ap.isCheck();

  if (ap.isCheckmate()) {
    const [rx, ry] = xy(R), rang = c === 'w' ? 7 : 0, a = ap.attackers(R, c);
    const voisins = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) { const q = sq(rx + i, ry + j); if (q) voisins.push(q); }
    if (a.length === 1 && ap.get(a[0]).type === 'n' && voisins.every(q => ap.get(q)?.color === o))
      add('mat-etouffe', 'Mat à l’étouffée : le roi est enfermé par ses propres pièces et seul le cavalier peut l’atteindre.', [R]);
    else if (a.length === 1 && 'rq'.includes(ap.get(a[0]).type) && ry === rang && xy(a[0])[1] === ry &&
      voisins.filter(q => xy(q)[1] !== ry).some(q => ap.get(q)?.color === o))
      add('mat-couloir', 'Mat du couloir : le roi est coincé sur sa dernière rangée, sans case de fuite.', [R]);
    else add('mat', 'Échec et mat : le roi est attaqué et ne peut ni fuir, ni être protégé, et la pièce qui l’attaque ne peut pas être prise.', [R]);
  }
  if (donneEchec && ap.attackers(R, c).length > 1)
    add('echec-double', 'Échec double : deux pièces attaquent le roi en même temps, il est donc obligé de bouger.', ap.attackers(R, c));

  // Attaque à la découverte
  for (const p of pieces(ap, c)) {
    if (!DIRS[p.type] || p.s === m.to || av.get(p.s)?.type !== p.type) continue;
    for (const v of pieces(ap, o)) {
      if (!ap.attackers(v.s, c).includes(p.s) || av.attackers(v.s, c).includes(p.s) || v.s === m.to) continue;
      if (v.type === 'k') { if (ap.attackers(R, c).length < 2) add('decouverte', `Échec à la découverte : en bougeant, ${le(m.piece)} ouvre la ligne ${de(p.type)} ${p.s}.`, [p.s, R]); }
      else if (VAL[v.type] > VAL[p.type] || (!ap.attackers(v.s, o).length && v.type !== 'p'))
        add('decouverte', `Attaque à la découverte : en partant de ${m.from}, ${le(m.piece)} libère ${le(p.type)} ${p.s}, qui attaque ${le(v.type)} ${v.s}.`, [p.s, v.s]);
    }
  }

  // Fourchette
  const cibles = pieces(ap, o).filter(v => ap.attackers(v.s, c).includes(m.to) &&
    (v.type === 'k' || VAL[v.type] > VAL[t] || (v.type !== 'p' && !ap.attackers(v.s, o).length)));
  if (sure && cibles.length > 1 && !ap.isCheckmate())
    add('fourchette', `Fourchette : ${le(t)} ${m.to} attaque à la fois ${et(cibles.map(v => le(v.type) + ' ' + v.s))}.`, cibles.map(v => v.s));

  // Clouage et enfilade par la pièce jouée
  if (sure && !ap.isCheckmate()) for (const [a, b] of rayons(ap, m.to)) {
    if (a.color !== o || b.color !== o) continue;
    if (a.type !== 'p' && a.type !== 'k' && (b.type === 'k' || VAL[b.type] > VAL[a.type]) && (b.type === 'k' || VAL[b.type] > VAL[t] || !ap.attackers(b.s, o).length)) {
      // déjà cloué par cette même pièce sur la même ligne ?
      if (av.attackers(a.s, c).includes(m.from) && rayons(av, m.from).some(([x, y]) => x.s === a.s && y.s === b.s)) continue;
      add('clouage', `Clouage : ${le(a.type)} ${a.s} ne peut plus bouger ${b.type === 'k' ? 'légalement' : 'sans perte'}, car ${le(b.type)} se trouve juste derrière.`, [a.s, b.s]);
    } else if ((a.type === 'k' || VAL[a.type] > VAL[b.type]) && a.type !== 'p' && b.type !== 'p' && (a.type === 'k' || VAL[a.type] > VAL[t]) && (VAL[b.type] > VAL[t] || !defendu(ap, b.s, a.s, o)))
      add('enfilade', `Enfilade : ${le(a.type)} ${a.s} doit s’écarter, et ${le(b.type)} ${b.s}, caché${'rq'.includes(b.type) ? 'e' : ''} derrière, sera pris${'rq'.includes(b.type) ? 'e' : ''}.`, [a.s, b.s]);
  }

  if (m.promotion) add('promotion', `Promotion : le pion devient ${un(m.promotion)}.`, [m.to]);
  if (m.captured) {
    const g = VAL[m.captured] - rend;
    if (g > 0 && rend === 0) add('gain', `Le coup gagne ${un(m.captured)} sans rien rendre.`, [m.to]);
    else if (g > 0) add('gain', `Échange favorable : on prend ${un(m.captured)} (${VAL[m.captured]}) et on ne rend que ${rend} point${rend > 1 ? 's' : ''}.`, [m.to]);
    else if (g === 0) add('echange', `Échange équilibré sur ${m.to}.`, [m.to]);
  }
  if (!ap.isCheckmate() && rend - (m.captured ? VAL[m.captured] : 0) >= 2)
    add('sacrifice', `${maj(le(t))} peut être ${accord(t, 'pris')} en ${m.to} : c’est un sacrifice ou une perte, il faut une compensation.`, [m.to]);
  if (donneEchec && !ap.isCheckmate()) add('echec', 'Le coup donne échec : l’adversaire doit répondre immédiatement.', [R]);

  // Pièce ennemie piégée
  if (!donneEchec && !ap.isGameOver()) {
    for (const v of enPrise(ap.fen(), o)) {
      if (VAL[v.type] < 3) continue;
      const deja = av.attackers(v.s, c).length && piegee(pos(trait(fen, o)), v.s, o);
      if (!deja && piegee(ap, v.s, o)) { add('piece-piegee', `Pièce piégée : ${le(v.type)} ${v.s} est ${accord(v.type, 'attaqué')} et n’a aucune case sûre.`, [v.s]); break; }
    }
  }
  return out;
}
const de = t => ('rq'.includes(t) ? 'de la ' : 'du ') + NOM[t];
const maj = s => s[0].toUpperCase() + s.slice(1);
/** La pièce en `s` reste-t-elle défendue si la pièce en `sans` s'écarte ? */
function defendu(ch, s, sans, c) { return ch.attackers(s, c).some(x => x !== sans); }
function piegee(ch, s, c) {
  const p = ch.get(s);
  for (const x of ch._moves({ square: s })) {
    ch._makeMove(x);
    const perte = echange(ch, alg(x.to)) - (x.captured ? VAL[x.captured] : 0);
    ch._undoMove();
    if (perte < Math.min(2, VAL[p.type])) return false;
  }
  return true;
}

const INITIALES = { w: { n: ['b1', 'g1'], b: ['c1', 'f1'] }, b: { n: ['b8', 'g8'], b: ['c8', 'f8'] } };
export const colonneOuverte = (ch, f, c) => {
  let mien = 0, sien = 0;
  for (let r = 1; r <= 8; r++) { const p = ch.get(f + r); if (p?.type === 'p') p.color === c ? mien++ : sien++; }
  return mien ? null : sien ? 'semi-ouverte' : 'ouverte';
};
export function pionPasse(ch, s, c) {
  const [x, y] = xy(s), d = c === 'w' ? 1 : -1;
  for (let j = y + d; j >= 0 && j < 8; j += d) for (const i of [x - 1, x, x + 1]) {
    const p = sq(i, j) && ch.get(sq(i, j)); if (p?.type === 'p' && p.color !== c) return false;
  }
  return true;
}

/** Idées positionnelles d'un coup (développement, roque, centre, lignes ouvertes…). */
export function idees(fen, coup) {
  const av = pos(fen), ap = pos(fen), m = jouer(ap, coup);
  if (!m) return [];
  const c = m.color, o = autre(c), l = [], ph = phase(av), [x, y] = xy(m.to), rang = c === 'w' ? y + 1 : 8 - y;
  if (m.san.startsWith('O-O')) l.push('Le roque met le roi à l’abri et fait entrer une tour en jeu.');
  if (INITIALES[c][m.piece]?.includes(m.from)) l.push(`${maj(le(m.piece))} sort de sa case de départ : c’est un coup de développement.`);
  if (m.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(m.to)) l.push('Le pion occupe le centre et gagne de l’espace.');
  else if (m.piece === 'p' && ['c4', 'c5', 'f4', 'f5'].includes(m.to) && ph !== 'finale') l.push('Le pion conteste le centre depuis le côté.');
  else if (m.piece === 'n' && ph !== 'finale' && 'cdef'.includes(m.to[0]) && rang >= 3 && !l.length) l.push('Le cavalier se rapproche du centre, où il contrôle plus de cases.');
  if (m.piece === 'r' && m.from[0] !== m.to[0]) { const k = colonneOuverte(ap, m.to[0], c); if (k) l.push(`La tour occupe la colonne ${m.to[0]}, ${k}.`); }
  if (m.piece === 'r' && rang === 7) l.push('La tour atteint la 7ᵉ rangée, d’où elle attaque les pions et gêne le roi.');
  if (m.piece === 'p' && !m.promotion && ph === 'finale' && pionPasse(ap, m.to, c)) l.push('Le pion passé avance vers la promotion.');
  if (m.piece === 'k' && ph === 'finale' && Math.abs(x - 3.5) + Math.abs(y - 3.5) < Math.abs(xy(m.from)[0] - 3.5) + Math.abs(xy(m.from)[1] - 3.5)) l.push('En finale, le roi devient une pièce active : il va vers le centre.');
  const sauve = enPrise(fen, c), reste = enPrise(ap.fen(), c);
  const s = sauve.find(p => !(reste.some(q => q.s === p.s || (p.s === m.from && q.s === m.to))));
  if (s && !(m.captured && s.s === m.from)) l.push(s.s === m.from ? `${maj(le(s.type))} était ${accord(s.type, 'menacé')} en ${s.s} et se met en sécurité.` : `Le coup protège ${le(s.type)} ${s.s}, qui était ${accord(s.type, 'menacé')}.`);
  if (!ap.isGameOver() && !ap.isCheck()) {
    const mm = matsEnUn(ap.fen(), c);
    if (mm.length) l.unshift(`Menace : mat au coup suivant par ${sanFr(mm[0].san)}.`);
    else {
      const avant = new Set(enPrise(fen, o).map(p => p.s)), n = enPrise(ap.fen(), o).find(p => !avant.has(p.s));
      if (n) l.push(`Menace : gagner ${le(n.type)} ${n.s}.`);
    }
  }
  return l;
}

/** Texte bref : ce que fait un coup. */
export function expliquer(fen, coup, max = 2) {
  const mo = motifs(fen, coup).filter(x => x.id !== 'sacrifice'), id = idees(fen, coup);
  const l = [...mo.map(x => x.txt), ...id];
  return [...new Set(l)].slice(0, max);
}

/** Ce que l'adversaire de `c` menace, si on lui laissait un coup. */
export function menaces(fen, c) {
  const o = autre(c), ch = pos(fen), l = [];
  if (ch.isAttacked(roi(ch, c), o)) return [{ txt: 'Tu es en échec : déplace le roi, interpose une pièce ou prends l’attaquant.', cases: [roi(ch, c)] }];
  const m = matsEnUn(fen, o);
  if (m.length) l.push({ txt: `Attention, l’adversaire menace mat par ${sanFr(m[0].san)}.`, cases: [m[0].to], fl: [uci(m[0])] });
  for (const p of enPrise(fen, c).slice(0, 2)) l.push({ txt: `${maj(ton(p.type))} ${p.s} est en danger (perte possible : ${p.perte} point${p.perte > 1 ? 's' : ''}).`, cases: [p.s] });
  return l;
}

/** Suit une variante jusqu'à une position calme et renvoie le solde matériel pour `c`. */
export function solde(fen, pv, c, max = 9) {
  const ch = pos(fen), av = materiel(ch, c); let cal = 0, dernier = 0;
  for (let i = 0; i < Math.min(pv.length, max); i++) {
    const m = jouer(ch, pv[i]); if (!m) break;
    if (!m.captured && !m.promotion && !ch.isCheck()) { cal = materiel(ch, c) - av; dernier = i; if (i - dernier > 1) break; }
  }
  return cal;
}
const valeur = n => n >= 8 ? 'l’équivalent d’une dame' : n >= 5 ? 'l’équivalent d’une tour' : n >= 3 ? 'l’équivalent d’une pièce' : n === 2 ? 'deux points de matériel' : 'un pion';

/** Qualité d'un coup d'après la baisse des chances de gain (seuils 5 / 10 / 15 points). */
export const QUALITE = {
  livre: ['Coup de théorie', 'bon'], meilleur: ['Meilleur coup', 'bon'], bon: ['Bon coup', 'bon'], imprecision: ['Imprécision', 'moyen'],
  erreur: ['Erreur', 'mauvais'], gaffe: ['Gaffe', 'grave'],
};
export function qualite(avant, apres, estMeilleur) {
  const d = gain(avant) - gain(apres);
  const rateMat = avant.mat > 0 && !(apres.mat > 0) && cp(apres) < 700;
  if (estMeilleur) return 'meilleur';
  if (d >= 15 || rateMat) return 'gaffe';
  return d >= 10 ? 'erreur' : d >= 5 ? 'imprecision' : 'bon';
}
/** Précision d'un coup, formule publiée par Lichess. */
export const precision = d => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, d)) - 3.1669));

/**
 * Commentaire complet d'un coup joué.
 * avant : analyse de la position (scores vus par le joueur) ; apres : analyse après le coup (vue par l'adversaire).
 */
export function commenter(fen, coup, avant, apres) {
  const ch = pos(fen), c = ch.turn(), m = jouer(ch, coup), best = avant[0];
  const fini = ch.isCheckmate() ? { mat: 1 } : ch.isGameOver() ? { cp: 0 } : null;
  const sApres = fini || inverse(apres[0].score);
  const q = ch.isCheckmate() ? 'meilleur' : qualite(best.score, sApres, best.coup === coup);
  const r = { q, san: sanFr(m.san), perte: Math.max(0, gain(best.score) - gain(sApres)), score: sApres, points: [], meilleur: null, ligne: '', fl: [] };
  if (q === 'meilleur' || q === 'bon') {
    r.points = expliquer(fen, coup, 2);
    if (!r.points.length) r.points = [q === 'meilleur' ? 'C’est aussi le premier choix du moteur dans cette position.' : 'Le coup conserve l’évaluation de la position.'];
    if (q === 'bon' && best.coup !== coup && gain(best.score) - gain(sApres) > 2) r.meilleur = best.coup;
  } else {
    const f2 = ch.fen(), rep = apres?.[0];
    if (best.score.mat > 0 && !(sApres.mat > 0)) r.points.push(`Tu avais un mat en ${best.score.mat}.`);
    if (ch.isStalemate()) r.points.push('C’est pat : l’adversaire n’est pas en échec mais n’a aucun coup légal. La partie est nulle.');
    else if (ch.isGameOver()) r.points.push('Ce coup rend la partie nulle.');
    if (rep) {
      const repSan = sanFr(jouer(pos(f2), rep.coup).san), mo = motifs(f2, rep.coup).filter(x => !['echec', 'echange', 'sacrifice'].includes(x.id));
      const pris = m.captured ? VAL[m.captured] : 0, s = solde(f2, rep.pv, c) + pris;
      if (sApres.mat != null && sApres.mat < 0) r.points.push(sApres.mat === -1 ? `Tu laisses un mat immédiat : ${repSan}.` : `L’adversaire a maintenant un mat forcé en ${-sApres.mat}, en commençant par ${repSan}.`);
      if (mo.length && !(sApres.mat === -1)) r.points.push(`Réponse gênante : ${repSan}. ${mo[0].txt}`);
      else if (!r.points.length && s < 0) r.points.push(`Réponse gênante : ${repSan}.`);
      if (s < 0 && sApres.mat == null) r.points.push(`En suivant la meilleure suite, tu perds environ ${valeur(-s)}.`);
      r.fl.push([rep.coup, 'mal']);
      r.ligne = ligneFr(f2, rep.pv, 6);
    }
    const g = solde(fen, best.pv, c);
    if (best.score.mat == null && g > 0) r.points.push(`Tu pouvais gagner environ ${valeur(g)}.`);
    if (!r.points.length) r.points.push(...defauts(fen, coup));
    if (!r.points.length) r.points.push('Je ne reconnais pas de motif simple ici : la différence vient du calcul du moteur. Compare les deux suites pour la comprendre.');
    r.meilleur = best.coup;
  }
  if (r.meilleur) {
    r.meilleurSan = sanFr(jouer(pos(fen), r.meilleur).san); r.meilleurLigne = ligneFr(fen, best.pv, 6);
    r.pourquoi = expliquer(fen, r.meilleur, 2);
    r.fl.unshift([r.meilleur, 'bien']);
  }
  return r;
}

/** Défauts généraux d'un coup d'ouverture ou de roi, quand aucune tactique n'explique la perte. */
function defauts(fen, coup) {
  const ch = pos(fen), ph = phase(ch), m = jouer(ch, coup), l = [], c = m.color, dep = c === 'w' ? 'e1' : 'e8';
  if (m.piece === 'k' && ph !== 'finale' && !m.san.startsWith('O') && m.from === dep && /[kq]/i.test(fen.split(' ')[2])) l.push('Bouger le roi fait perdre le droit de roquer.');
  if (ph === 'ouverture') {
    const nd = pieces(ch, c).filter(p => INITIALES[c][p.type]?.includes(p.s)).length;
    if (m.piece === 'q' && nd >= 3) l.push('Sortir la dame tôt l’expose : l’adversaire se développe en l’attaquant.');
    else if ('nb'.includes(m.piece) && !INITIALES[c][m.piece].includes(m.from) && nd >= 2) l.push('Tu rejoues une pièce déjà sortie alors que d’autres attendent encore leur développement.');
    else if (m.piece === 'p' && 'ah'.includes(m.to[0]) && nd >= 2) l.push('Un pion de bord ne contrôle pas le centre et ne développe aucune pièce.');
    if (m.piece === 'p' && 'fg'.includes(m.from[0])) l.push('Avancer ce pion affaiblit les cases autour du roi.');
  }
  return l;
}

/** Thèmes d'une solution complète de problème. */
export function themes(fen, sol) {
  const t = new Set(), ch = pos(fen), c = ch.turn(); let f = fen;
  const mo = [];
  for (let i = 0; i < sol.length; i++) {
    if (i % 2 === 0) for (const x of motifs(f, sol[i])) { mo.push({ i, ...x }); if (!['echec', 'echange', 'gain'].includes(x.id)) t.add(x.id === 'mat' ? 'mat-autre' : x.id); }
    const av = pos(f), m = jouer(ch, sol[i]);
    // Déviation / attraction / suppression du défenseur : on regarde le coup de l'adversaire et la cible suivante.
    if (i % 2 === 1 && sol[i + 1]) {
      const suiv = pos(ch.fen()), n = jouer(suiv, sol[i + 1]), avant = pos(f), sac = sol[i - 1].slice(2, 4) === m.to;
      if (sac && m.piece !== 'k' && n.to !== m.to && avant.attackers(n.to, m.color).includes(m.from) && !ch.attackers(n.to, m.color).includes(m.to)) t.add('deviation');
      if (sac && (m.piece === 'k' || m.piece === 'q') && t.has('sacrifice')) t.add('attraction');
    }
    if (i % 2 === 0 && m.captured && sol[i + 2]) {
      const cible = sol[i + 2].slice(2, 4), p = av.get(cible);
      if (cible !== m.to && p?.color === autre(c) && av.attackers(cible, autre(c)).includes(m.to)) t.add('suppression-defenseur');
    }
    f = ch.fen();
  }
  if (ch.isCheckmate()) { t.add('mat-en-' + (sol.length + 1) / 2); }
  else if (!t.size && mo.some(x => x.id === 'gain' && x.i === 0)) t.add('piece-en-prise');
  if (phase(pos(fen)) === 'finale') t.add('finale');
  return [...t];
}
