// Fichier généré par outils/hors-ligne.mjs : ne pas modifier à la main.
const VERSION = 'echecs-39abe354e53a';
const FICHIERS = [
 "./",
 "css/style.css",
 "icones/icone-180.png",
 "icones/icone-192.png",
 "icones/icone-32.png",
 "icones/icone-512.png",
 "icones/logo-160.png",
 "icones/masque-512.png",
 "index.html",
 "js/app.js",
 "js/commun.js",
 "js/donnees/finales.js",
 "js/donnees/lecons.js",
 "js/donnees/lexique.js",
 "js/donnees/ouvertures.js",
 "js/donnees/pieces.js",
 "js/donnees/problemes.js",
 "js/echiquier.js",
 "js/etat.js",
 "js/moteur.js",
 "js/noyau.js",
 "js/tactique.js",
 "js/vues/accueil.js",
 "js/vues/analyse.js",
 "js/vues/apprendre.js",
 "js/vues/entrainement.js",
 "js/vues/jouer.js",
 "js/vues/licences.js",
 "manifest.webmanifest",
 "vendor/LICENCE-chess.js.txt",
 "vendor/chess.js",
 "vendor/pieces/LICENCE-CC-BY-SA-3.0.txt",
 "vendor/polices/LICENCE-OFL-Sans.txt",
 "vendor/polices/LICENCE-OFL.txt",
 "vendor/polices/alegreya-latin-700-normal.woff2",
 "vendor/polices/alegreya-sans-latin-400-normal.woff2",
 "vendor/polices/alegreya-sans-latin-700-normal.woff2",
 "vendor/stockfish/LICENCE-GPL3.txt",
 "vendor/stockfish/stockfish-19-lite-single.js",
 "vendor/stockfish/stockfish-19-lite-single.wasm"
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('echecs-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
