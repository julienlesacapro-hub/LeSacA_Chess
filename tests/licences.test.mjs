import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { COMPOSANTS } from '../js/vues/licences.js'; import { fichiers } from '../outils/hors-ligne.mjs';
const R = new URL('..', import.meta.url).pathname;
test('chaque composant tiers est déclaré, avec le texte de sa licence disponible hors ligne', () => {
  const cache = fichiers(), vendor = fs.readdirSync(R + 'vendor', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => (f.parentPath + '/' + f.name).slice(R.length));
  for (const f of vendor) assert.ok(COMPOSANTS.some(c => c.fichiers.some(x => f.startsWith(x))), f + ' sans licence déclarée');
  for (const c of COMPOSANTS) { assert.ok(c.auteurs && c.licence && c.textes.length, c.nom); for (const [, f] of c.textes) { assert.ok(fs.statSync(R + f).size > 1000, f); assert.ok(cache.includes(f), f + ' absent du mode hors ligne'); } }
});
