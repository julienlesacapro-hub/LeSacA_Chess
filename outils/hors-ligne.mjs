// Régénère sw.js : liste des fichiers mis en cache et version dérivée de leur contenu.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
const R = new URL('..', import.meta.url).pathname;
export const fichiers = () => ['index.html', 'manifest.webmanifest', ...['css', 'js', 'vendor', 'icones'].flatMap(d => fs.readdirSync(R + d, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !/LICENCE|package\.json/.test(f.name)).map(f => path.relative(R, path.join(f.parentPath, f.name))))].sort();
export function contenu() {
  const l = fichiers(), v = createHash('sha256'); l.forEach(f => v.update(f).update(fs.readFileSync(R + f)));
  return `// Fichier généré par outils/hors-ligne.mjs : ne pas modifier à la main.
const VERSION = 'echecs-${v.digest('hex').slice(0, 12)}';
const FICHIERS = ${JSON.stringify(['./', ...l], null, 1)};
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('echecs-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`;
}
if (process.argv[1] === new URL(import.meta.url).pathname) { fs.writeFileSync(R + 'sw.js', contenu()); console.log('sw.js à jour'); }
