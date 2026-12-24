import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, DEPART, gain, inverse, jouer } from '../js/noyau.js';
import { moteurNode } from '../outils/moteur-node.mjs';
import { perte, licite } from './outils.mjs';
import { LECONS } from '../js/donnees/lecons.js';

test('lexique : les liens pointent vers des leçons', async () => {
  const { LEXIQUE } = await import('../js/donnees/lexique.js');
  assert.deepEqual(LEXIQUE.filter(x => x[2] && !LECONS.some(l => l.id === x[2])), []);
});
