import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, DEPART, gain, inverse, jouer } from '../js/noyau.js';
import { moteurNode } from '../outils/moteur-node.mjs';
import { perte, licite } from './outils.mjs';
import { LECONS } from '../js/donnees/lecons.js';

test('leçons', async () => {
  const e = await moteurNode(), pb = [];
  for (const l of LECONS) for (const [i, x] of l.e.entries()) {
    const f = x.f || DEPART, ou = `${l.id}#${i}`;
    if ((x.s || x.k) && !licite(f)) { pb.push(ou + ' position impossible'); continue; }
    if (x.k) { const s = gain((await e.analyser(f, { prof: 20 }))[0].score), b = f.split(' ')[1] === 'w' ? s : 100 - s; if (x.k === '+' ? b < 75 : Math.abs(b - 50) > 12) pb.push(`${ou} verdict ${x.k} mais ${b.toFixed()}%`); }
    if (x.choix && !(x.r < x.choix.length)) pb.push(ou + ' réponse');
    if (x.s) {
      const ch = new Chess(f);
      for (const [j, u] of x.s.entries()) {
        const fen = ch.fen();
        if (j % 2 === 0) { const p = await perte(e, fen, u); if (p.ill || p.d > 6) pb.push(`${ou} ${u} : ${p.ill ? 'illégal' : `perd ${p.d.toFixed()} (mieux ${p.best} ${JSON.stringify(p.av)} → ${JSON.stringify(p.a)})`}`); }
        if (!jouer(ch, u)) { pb.push(`${ou} ${u} illégal`); break; }
      }
      for (const u of x.ok || []) { const p = await perte(e, f, u); if (p.ill || p.d > 10) pb.push(`${ou} variante ${u} perd ${p.d?.toFixed()}`); }
      if (/[Mm]ate/.test(x.q) && !ch.isCheckmate() && !x.q.includes('menacent')) pb.push(ou + ' ne finit pas par un mat');
    }
  }
  e.fermer();
  assert.deepEqual(pb, []);
});
