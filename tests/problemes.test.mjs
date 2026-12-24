import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, jouer } from '../js/noyau.js';
import { PROBLEMES } from '../js/donnees/problemes.js';
import { licite } from './outils.mjs';

// L'unicité de la solution est établie par le générateur ; ici on contrôle la cohérence du fichier.
test('problèmes', () => {
  const pb = [];
  for (const p of PROBLEMES) {
    const ch = new Chess(p.f); if (!licite(p.f)) pb.push(p.f + ' position impossible');
    for (const u of p.s) if (!jouer(ch, u)) { pb.push(p.f + ' ' + u); break; }
    if (p.s.length % 2 === 0) pb.push(p.f + ' se termine par un coup adverse');
    const m = p.t.find(t => t.startsWith('mat-en-')); if (!!m !== ch.isCheckmate() || (m && +m.slice(7) !== (p.s.length + 1) / 2)) pb.push(p.f + ' mat');
  }
  assert.deepEqual(pb, []); assert.ok(PROBLEMES.length > 30);
});
