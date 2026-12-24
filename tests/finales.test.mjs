import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, DEPART, gain, inverse, jouer } from '../js/noyau.js';
import { moteurNode } from '../outils/moteur-node.mjs';
import { perte, licite } from './outils.mjs';

test('finales', async () => {
  const { FINALES } = await import('../js/donnees/finales.js');
  const e = await moteurNode(), pb = [];
  for (const f of FINALES) {
    if (!licite(f.f)) { pb.push(f.id + ' position impossible'); continue; }
    const s = (await e.analyser(f.f, { prof: 22, temps: 3000 }))[0].score, g = gain(s);
    if (f.but === 'gain' ? g < (f.theorie ? 60 : 75) : Math.abs(g - 50) > 12) pb.push(`${f.id} ${JSON.stringify(s)}`);
  }
  e.fermer(); assert.deepEqual(pb, []);
});
