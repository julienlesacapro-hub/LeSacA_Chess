import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Chess, gain, sanFr, sanEn, ligneFr, scoreFr } from '../js/noyau.js';
import { motifs, menaces, commenter, enPrise, qualite, precision, themes } from '../js/tactique.js';

const ids = (f, u) => motifs(f, u).map(x => x.id);
test('notation', () => {
  assert.equal(sanFr('Nxf7+'), 'Cxf7+'); assert.equal(sanFr('Rad1'), 'Tad1'); assert.equal(sanFr('e8=Q#'), 'e8=D#'); assert.equal(sanFr('Kd2'), 'Rd2');
  assert.equal(sanEn('Rd2 Tad1 Fb5 Cf3 Dh5'), 'Kd2 Rad1 Bb5 Nf3 Qh5');
  assert.equal(ligneFr(new Chess().fen(), ['e2e4', 'e7e5', 'g1f3']), '1. e4 e5 2. Cf3');
  assert.equal(scoreFr({ mat: -3 }), '−mat en 3'); assert.equal(scoreFr({ cp: 130 }), '+1,3');
});
test('chances de gain et précision', () => {
  assert.equal(gain({ cp: 0 }), 50); assert.ok(Math.abs(gain({ cp: 100 }) - 59.1) < .1);
  // valeurs citées par Lichess : -10 points -> 64 %, -20 points -> 40 %
  assert.equal(Math.round(precision(10)), 64); assert.equal(Math.round(precision(20)), 40);
  assert.equal(qualite({ cp: 0 }, { cp: -400 }, false), 'gaffe'); assert.equal(qualite({ cp: 900 }, { cp: 800 }, false), 'bon');
});
test('motifs reconnus', () => {
  assert.ok(ids('r3k3/pp3ppp/8/3N4/8/8/PP3PPP/4K3 w - - 0 1', 'd5c7').includes('fourchette'));
  assert.ok(ids('4k3/ppp2ppp/8/4q3/8/8/PPP2PPP/3R1K2 w - - 0 1', 'd1e1').includes('clouage'));
  assert.ok(ids('3q4/8/8/3k4/8/8/5PPP/R5K1 w - - 0 1', 'a1d1').includes('enfilade'));
  assert.ok(ids('3qk3/ppp2ppp/8/4N3/8/8/PPP2PPP/4R1K1 w - - 0 1', 'e5c6').includes('decouverte'));
  assert.ok(ids('rnbk1b1r/pp3ppp/2p5/4q3/4n3/8/PPPB1PPP/2KR1BNR w - - 0 10', 'd2g5').includes('echec-double'));
  assert.ok(ids('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'd1d8').includes('mat-couloir'));
  assert.ok(ids('r5rk/pp4pp/7N/8/8/8/PPP3PP/1K6 w - - 0 1', 'h6f7').includes('mat-etouffe'));
  assert.ok(ids('6k1/5ppp/8/8/8/1P6/b1P2PPP/2K5 w - - 0 1', 'c1b2').includes('piece-piegee'));
  assert.ok(themes('5k2/4qp2/6p1/8/8/8/4QPP1/6KR w - - 0 1', ['h1h8', 'f8g7', 'e2e7']).length);
});
test('pas de fausse fourchette sur un coup calme', () => {
  assert.deepEqual(ids('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'g1f3'), []);
});
test('menaces et pièces en prise', () => {
  assert.match(menaces('r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', 'b')[0].txt, /mat par Dxf7#/);
  assert.equal(enPrise('rnb1kbnr/pppp1ppp/8/4p1q1/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'b')[0].s, 'g5');
});
test('commentaire d’un mat manqué et d’un pat', () => {
  const f = 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', av = [{ coup: 'c1c8', pv: ['c1c8'], score: { mat: 1 } }];
  const r = commenter('k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', 'c1c7', av, null);
  assert.equal(r.q, 'gaffe'); assert.ok(r.points.some(p => /pat/.test(p))); assert.ok(r.points.some(p => /mat en 1/.test(p)));
  assert.equal(commenter(f, 'c1c8', av, null).q, 'meilleur');
});
test('fusion de deux progressions', async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  const { fusionner, S } = await import('../js/etat.js');
  const a = { ...S, lecons: { tour: { t: 5 } }, rev: { x: { b: 1, t: 1 } }, jours: { '2026-01-01': 3 }, parties: [{ id: 1 }] }, b = { ...S, lecons: { fou: { t: 6 } }, rev: { x: { b: 2, t: 9 } }, jours: { '2026-01-01': 8 }, parties: [{ id: 1, bilan: {} }, { id: 2 }] };
  const m = fusionner(a, b);
  assert.deepEqual(Object.keys(m.lecons).sort(), ['fou', 'tour']); assert.equal(m.rev.x.b, 2); assert.equal(m.jours['2026-01-01'], 8);
  assert.deepEqual(m.parties.map(p => p.id), [2, 1]); assert.ok(m.parties[1].bilan);
});
test('sw.js correspond aux fichiers', async () => {
  const { contenu } = await import('../outils/hors-ligne.mjs');
  assert.equal(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), contenu(), 'lancer : npm run hors-ligne');
});
