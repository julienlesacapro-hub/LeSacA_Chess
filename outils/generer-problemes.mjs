// Fabrique des problèmes tactiques à partir de parties équilibrées : à chaque position, on joue
// une faute plausible (acceptable à courte vue, perdante en réalité) et on cherche sa réfutation.
// Un problème n'est gardé que si un seul coup gagne nettement (analyse à profondeur 17).
// Usage : node outils/generer-problemes.mjs <minutes> <graine> <fichier.jsonl>
import fs from 'node:fs';
import { Chess, cp, gain, jouer, DEPART, VAL } from '../js/noyau.js';
import { themes, solde, echange } from '../js/tactique.js';
import { moteurNode } from './moteur-node.mjs';
const [, , minutes, graine, sortie] = process.argv;
let g = +graine * 7919; const alea = () => { let t = (g = (g + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const st = {}, non = r => { st[r] = (st[r] || 0) + 1; return null; };
const e = await moteurNode(), fin = Date.now() + minutes * 60000;
// Solution unique : le second coup est nettement moins bon (22 points de chances de gain, ou 15 s'il ne gagne pas).
const seul = v => v.length === 1 || (v[0].score.mat > 0 ? !(v[1].score.mat > 0) && gain(v[1].score) < 90 || (v[0].score.mat === 1 && v[1].score.mat !== 1 && gain(v[1].score) < 90) : gain(v[0].score) - gain(v[1].score) >= (gain(v[1].score) <= 60 ? 15 : 22));

async function probleme(fen, dernier) {
  let v = await e.analyser(fen, { prof: 12, n: 2 });
  if (!seul(v)) return non('pas unique');
  { const c = new Chess(fen), m = jouer(c, v[0].coup); if (m.captured && !(v[0].score.mat > 0) && VAL[m.captured] >= 3 && echange(c, m.to) === 0 && alea() > .02) return non('prise évidente'); }
  v = await e.analyser(fen, { prof: 17, n: 2 });
  if (!v[0] || gain(v[0].score) < 76 || !seul(v)) return non('pas unique');
  const sol = [], ch = new Chess(fen), c = ch.turn(), pv0 = v[0].pv, mat = v[0].score.mat > 0;
  if (dernier && ch.get(v[0].coup.slice(2, 4)) && v[0].coup.slice(2, 4) === dernier.to && dernier.captured) return non('reprise');
  if (mat && v[0].score.mat > 5) return non('mat long');
  while (sol.length < 11) {
    sol.push(v[0].coup); jouer(ch, v[0].coup);
    if (ch.isGameOver()) break;
    const r = await e.analyser(ch.fen(), { prof: 16 });
    const suite = new Chess(ch.fen()); jouer(suite, r[0].coup);
    if (suite.isGameOver()) break;
    v = await e.analyser(suite.fen(), { prof: 16, n: 2 });
    // en suite de mat, plusieurs mats peuvent coexister : l'application accepte tout coup qui mate
    if (!seul(v) && !(mat && v[0].score.mat > 0)) break;
    sol.push(r[0].coup); jouer(ch, r[0].coup);
  }
  if (sol.length % 2 === 0) sol.pop();
  if (mat && !ch.isCheckmate()) return non('mat perdu');
  if (!mat && solde(fen, pv0, c, 13) < 2) return non('peu de gain');
  if (!mat && sol.length === 1 && alea() > .04) return non('trop simple');
  // Difficulté estimée : longueur, coup discret ou sacrifice, profondeur nécessaire au moteur.
  let trouve = 9; for (const d of [1, 2, 4, 6, 8]) if ((await e.analyser(fen, { prof: d }))[0].coup === sol[0]) { trouve = d; break; }
  const t = themes(fen, sol), p = new Chess(fen), m = jouer(p, sol[0]);
  let s = (sol.length + 1) / 2 + (trouve > 6 ? 2 : trouve > 2 ? 1 : 0) + (t.includes('sacrifice') ? 1 : 0) + (!m.captured && !p.isCheck() ? 1 : 0);
  if (t.includes('mat-en-1')) s = Math.min(s, 2);
  return { f: fen, d: dernier ? dernier.from + dernier.to : '', s: sol, t, n: Math.max(1, Math.min(5, Math.round(s))) };
}

while (Date.now() < fin) {
  const ch = new Chess(DEPART); 
  st.parties = (st.parties || 0) + 1;
  while (!ch.isGameOver() && ch.moveNumber() < 60 && Date.now() < fin) {
    const fen = ch.fen(), ply = ch.history().length;
    // Vue courte : ce qu'un joueur pressé croit bon ; vue longue : la réalité.
    await e.oublier();
    const court = ply < 8 ? [] : await e.analyser(fen, { prof: 2, n: 16 });
    const v = await e.analyser(fen, { prof: ply < 8 ? 6 : 9, n: ply < 8 ? 6 : 16 });
    if (ply >= 8) {
      const fautes = v.filter(y => gain(y.score) < 25 && gain(v[0].score) - gain(y.score) > 20 && court.some(x => x.coup === y.coup && cp(court[0].score) - cp(x.score) < 180));
      for (let k = 0; k < 2 && fautes.length; k++) {
        const c = new Chess(fen), m = jouer(c, fautes.splice(Math.floor(alea() * fautes.length), 1)[0].coup);
        const p = c.isGameOver() ? null : await probleme(c.fen(), m);
        if (p) { fs.appendFileSync(sortie, JSON.stringify(p) + '\n'); break; } // une seule par position
      }
    }
    if (Math.abs(cp(v[0].score)) > 600) break;
    const m = cp(v[0].score), w = v.map(x => Math.exp(-Math.min(1500, m - cp(x.score)) / 35));
    let r = alea() * w.reduce((x, y) => x + y, 0), i = 0; while (i < v.length - 1 && (r -= w[i]) > 0) i++;
    jouer(ch, v[i].coup);
  }
}
e.fermer(); console.log(st);
