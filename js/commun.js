// Moteur partagé et petits composants d'interface.
import { Chess, DEPART, echap, sanFr, jouer, inverse, ligneFr, gain } from './noyau.js';
import { Moteur } from './moteur.js';
import { commenter, expliquer, QUALITE } from './tactique.js';
import { Echiquier } from './echiquier.js';
import { OUVERTURES } from './donnees/ouvertures.js';

let mot; export const moteur = () => (mot ??= Moteur.navigateur().catch(e => { mot = null; throw e; }));
const memo = new Map();
/** Analyse avec mémoire. */
export async function analyser(fen, o = { prof: 14, n: 1 }) {
  const k = fen + '|' + o.prof + '|' + (o.n || 1);
  if (!memo.has(k)) { if (memo.size > 600) memo.clear(); const p = moteur().then(m => m.analyser(fen, o)); memo.set(k, p); p.catch(() => memo.delete(k)); }
  return memo.get(k);
}
export const h = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
export const riche = s => echap(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
export const badge = q => `<b class="q ${QUALITE[q][1]}">${QUALITE[q][0]}</b>`;
export const attendre = ms => new Promise(ok => setTimeout(ok, ms));
export const ERREUR_MOTEUR = 'Le moteur d’analyse n’a pas pu démarrer sur cet appareil. Les leçons restent utilisables ; recharge la page pour réessayer.';

/** Livre d'ouvertures : position -> { nom, coups suivants } */
export const LIVRE = new Map();
const epd = fen => fen.split(' ').slice(0, 3).join(' ');
for (const o of [...OUVERTURES].sort((a, b) => a.niv - b.niv)) for (const l of o.lignes) {
  const ch = new Chess();
  l.coups.forEach((c, i) => {
    const k = epd(ch.fen()), m = ch.move(c.san), x = LIVRE.get(k) || { coups: new Set() }; x.coups.add(m.from + m.to); LIVRE.set(k, x);
    const y = LIVRE.get(epd(ch.fen())) || { coups: new Set() }; if (i >= 4 && !y.nom) y.nom = `${o.nom} (${o.eco})`; LIVRE.set(epd(ch.fen()), y);
  });
}
export const auLivre = (fen, u) => LIVRE.get(epd(fen))?.coups.has(u.slice(0, 4));
export const nomOuverture = fen => LIVRE.get(epd(fen))?.nom;

/** Bloc de commentaire d'un coup. */
export function htmlCommentaire(r, { qui = '' } = {}) {
  return `<div class="com ${QUALITE[r.q][1]}"><p class="t">${qui}<span class="san">${r.san}</span> ${badge(r.q)}</p>
    ${r.points.map(p => `<p>${echap(p)}</p>`).join('')}
    ${r.ligne ? `<p class="ligne">Suite probable : ${r.ligne}</p>` : ''}
    ${r.meilleurSan ? `<p>${r.q === 'bon' ? 'Un peu plus précis' : 'Mieux'} : <span class="san">${r.meilleurSan}</span>. ${(r.pourquoi || []).map(echap).join(' ')}</p>${r.q === 'bon' ? '' : `<p class="ligne">${r.meilleurLigne}</p>`}` : ''}</div>`;
}

/**
 * Exercice sur l'échiquier : suite de coups à trouver.
 * p = { f, s:[uci], ok:[uci], i:indice, dernier }. fin({ propre }) est appelé une fois résolu.
 */
export function exercice(zone, info, p, { fin, camp } = {}) {
  let fen = p.f || DEPART, i = 0, fautes = 0, aide = 0, occupe = false, clos = false;
  const c = fen.split(' ')[1];
  const ech = new Echiquier(zone, { camp: camp || c, onCoup: essayer });
  ech.poser(fen, { dernier: p.dernier, anim: false });
  const dire = x => { info.innerHTML = x; };
  const coup = u => { const ch = new Chess(fen, { skipValidation: true }), m = jouer(ch, u); fen = ch.fen(); ech.poser(fen, { dernier: u }); return [ch, m]; };
  dire('');
  async function essayer(u) {
    if (occupe || clos) return;
    const avant = fen, [ch, m] = coup(u), bon = u === p.s[i] || (i === 0 && p.ok?.includes(u));
    if (bon || ch.isCheckmate()) {
      if (ch.isCheckmate() || u !== p.s[i] || i + 1 >= p.s.length) return reussi(avant, u);
      dire(`<div class="com bon"><p><span class="san">${sanFr(m.san)}</span> Oui. Continue.</p>${expliquer(avant, u, 1).map(t => `<p>${echap(t)}</p>`).join('')}</div>`);
      occupe = true; i++; await attendre(650); if (clos) return; coup(p.s[i]); i++; occupe = false; return;
    }
    occupe = true; dire('<p class="pense">Je regarde ce que donne ce coup…</p>');
    try {
      const [av, ap] = await Promise.all([analyser(avant, { prof: 14, n: 1 }), ch.isGameOver() ? null : analyser(ch.fen(), { prof: 14, n: 1 })]);
      if (clos) return;
      const r = commenter(avant, u, av, ap);
      // Autre coup aussi fort : on le reconnaît honnêtement.
      if (i === 0 && r.perte < 3 && gain(r.score) >= 50 && !(av[0].score.mat > 0)) {
        dire(`<div class="com bon"><p><span class="san">${r.san}</span> Ce coup est bon aussi selon le moteur, mais ce n’est pas l’idée travaillée ici. Cherche l’autre.</p></div>`);
      } else {
        fautes++; r.meilleurSan = null;
        r.points = r.points.filter(t => !/^Tu (avais|pouvais)/.test(t));
        const rien = !r.points.length || r.q === 'bon' || r.q === 'meilleur';
        dire(`<div class="com mauvais"><p class="t"><span class="san">${r.san}</span> Ce n’est pas la solution.</p>${rien ? '<p>Le coup est jouable, mais il laisse passer bien mieux.</p>' : r.points.map(t => `<p>${echap(t)}</p>`).join('')}${!rien && r.ligne ? `<p class="ligne">Suite probable : ${r.ligne}</p>` : ''}</div>`);
        if (r.fl.length && !rien) ech.marquer({ fleches: r.fl.filter(x => x[1] === 'mal') });
        await attendre(1500);
      }
    } catch { fautes++; dire('<div class="com mauvais"><p>Ce n’est pas la solution. Essaie encore.</p></div>'); await attendre(500); }
    if (clos) return;
    const m0 = ech.m; fen = avant; ech.poser(fen); if (m0?.fleches.length) ech.marquer({}); occupe = false;
  }
  function reussi(avant, u) {
    clos = true; ech.actif = false;
    dire(`<div class="com bon"><p class="t"><span class="san">${sanFr(jouer(new Chess(avant, { skipValidation: true }), u).san)}</span> <b class="q bon">${fautes || aide ? 'Résolu' : 'Trouvé du premier coup'}</b></p>${expliquer(avant, u, 2).map(t => `<p>${echap(t)}</p>`).join('')}${p.b ? `<p>${riche(p.b)}</p>` : ''}</div>`);
    fin?.({ propre: !fautes && !aide });
  }
  return {
    ech,
    indice() {
      if (clos || occupe) return; aide++;
      if (aide === 1 && p.i) return dire(`<div class="com moyen"><p>${riche(p.i)}</p></div>`);
      if (aide <= (p.i ? 2 : 1)) { ech.marquer({ cases: [p.s[i].slice(0, 2)] }); return dire('<div class="com moyen"><p>C’est la pièce surlignée qui doit jouer.</p></div>'); }
      ech.marquer({ fleches: [[p.s[i], 'bien']] }); dire('<div class="com moyen"><p>Voici le coup. Joue-le, puis cherche à comprendre pourquoi il marche.</p></div>');
    },
    detruire() { clos = true; },
  };
}
export const boutonsListe = l => l.map(([id, txt, cls = '']) => `<button class="${cls}" data-a="${id}">${txt}</button>`).join('');
export { inverse, ligneFr };
