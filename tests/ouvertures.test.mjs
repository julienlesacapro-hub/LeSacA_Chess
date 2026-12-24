import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, DEPART, gain, inverse, jouer } from '../js/noyau.js';
import { moteurNode } from '../outils/moteur-node.mjs';
import { perte, licite } from './outils.mjs';

test('ouvertures', async () => {
  const { OUVERTURES } = await import('../js/donnees/ouvertures.js');
  const e = await moteurNode(), pb = [];
  for (const o of OUVERTURES) for (const l of o.lignes) {
    const ch = new Chess();
    for (const [i, c] of l.coups.entries()) {
      const mien = ch.turn() === o.camp, v = (await e.analyser(ch.fen(), { prof: 13 }))[0];
      let m; try { m = ch.move(c.san); } catch { pb.push(`${o.id}/${l.nom} coup ${i + 1} ${c.san} illégal`); break; }
      const a = inverse((await e.analyser(ch.fen(), { prof: 13 }))[0].score), d = gain(v.score) - gain(a);
      if (d > (mien ? 7 : 12)) pb.push(`${o.id}/${l.nom} ${i + 1}.${c.san} perd ${d.toFixed()} (mieux ${v.coup})`);
    }
  }
  e.fermer(); assert.deepEqual(pb, []);
});
