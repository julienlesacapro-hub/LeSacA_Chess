// Vérifie que chaque niveau bat le précédent. Usage : node outils/tournoi-niveaux.mjs <niveau A> <niveau B> <parties>
import { Chess, materiel } from '../js/noyau.js';
import { coupNiveau } from '../js/moteur.js';
import { moteurNode } from './moteur-node.mjs';
const [A, B, N] = process.argv.slice(2).map(Number), e = await moteurNode(); let g = 0, n = 0, p = 0;
for (let k = 0; k < N; k++) {
  const ch = new Chess(), b = k % 2 ? 'w' : 'b';
  while (!ch.isGameOver() && ch.moveNumber() < 90) { const u = await coupNiveau(e, ch.fen(), ch.turn() === b ? B : A); ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); }
  // partie arrêtée au 90e coup : adjugée au matériel (écart d'au moins 5 points)
  const s = ch.isCheckmate() ? (ch.turn() !== b ? 1 : 0) : ch.isGameOver() ? .5 : materiel(ch, b) >= 5 ? 1 : materiel(ch, b) <= -5 ? 0 : .5;
  s === 1 ? g++ : s ? n++ : p++;
}
console.log(`niveau ${B} contre ${A} : ${g} gagnées, ${n} nulles, ${p} perdues`); e.fermer();
