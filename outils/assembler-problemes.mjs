// Fusionne les fichiers .jsonl du générateur dans js/donnees/problemes.js (sans doublons, thèmes recalculés).
// Usage : node outils/assembler-problemes.mjs a.jsonl b.jsonl …
import fs from 'node:fs';
import { themes } from '../js/tactique.js';
const vus = new Set(), l = [];
for (const f of process.argv.slice(2)) for (const x of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) {
  const p = JSON.parse(x), k = p.f.split(' ').slice(0, 2).join(' '); if (vus.has(k)) continue; vus.add(k);
  p.t = themes(p.f, p.s); l.push(p);
}
l.sort((a, b) => a.n - b.n);
fs.writeFileSync(new URL('../js/donnees/problemes.js', import.meta.url), '// Généré par outils/generer-problemes.mjs. f : position, d : dernier coup, s : solution, t : thèmes, n : difficulté estimée (1 à 5).\nexport const PROBLEMES = [\n' + l.map(p => JSON.stringify(p)).join(',\n') + ',\n];\n');
const c = {}; l.forEach(p => { p.t.forEach(t => (c[t] = (c[t] || 0) + 1)); c['niveau ' + p.n] = (c['niveau ' + p.n] || 0) + 1; }); console.log(l.length, c);
