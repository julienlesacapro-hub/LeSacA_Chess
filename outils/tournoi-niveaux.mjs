// Vérifie que chaque niveau bat le précédent. Usage : node outils/tournoi-niveaux.mjs <A> <B> <parties>
import { Chess, materiel } from '../js/noyau.js';
import { coupNiveau, NIVEAUX } from '../js/moteur.js';
import { moteurNode } from './moteur-node.mjs';
// Un adversaire peut aussi s'écrire e1700 : Stockfish réglé sur cet Elo, 80 ms par coup.
const joueur = x => x[0] === 'e' ? NIVEAUX.push({ elo: +x.slice(1), temps: 80 }) : +x;
const [a, b0, N] = process.argv.slice(2), A = joueur(a), B = joueur(b0), e = await moteurNode(); let g = 0, n = 0, p = 0;
for (let k = 0; k < N; k++) {
  const ch = new Chess(), b = k % 2 ? 'w' : 'b';
  while (!ch.isGameOver() && ch.moveNumber() < 90) { const u = await coupNiveau(e, ch.fen(), ch.turn() === b ? B : A); ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); }
  // partie arrêtée au 90e coup : adjugée au matériel (écart d'au moins 5 points)
  const s = ch.isCheckmate() ? (ch.turn() !== b ? 1 : 0) : ch.isGameOver() ? .5 : materiel(ch, b) >= 5 ? 1 : materiel(ch, b) <= -5 ? 0 : .5;
  s === 1 ? g++ : s ? n++ : p++;
}
console.log(`${b0} contre ${a} : ${g} gagnées, ${n} nulles, ${p} perdues`); e.fermer();
