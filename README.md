# LeSacA Chess

<img src="icones/icone-192.png" width="96" align="right" alt="Logo : un sac en cuir d’où sort un cavalier d’échecs">

Application en français pour apprendre les échecs, sur téléphone, tablette et ordinateur. Elle fonctionne hors ligne une fois ouverte et s’installe depuis le navigateur.

## Ce qu’elle contient

- **Leçons** : règles, bons réflexes, motifs tactiques, mats types, stratégie, finales, avec exercices sur l’échiquier et lexique.
- **Parties commentées** : dix niveaux. Le coach explique tes coups et ceux de l’adversaire, signale les menaces, propose de reprendre une gaffe et donne des indices en trois temps. Un mode en autonomie garde l’analyse pour la fin.
- **Entraînement** : problèmes tactiques à difficulté adaptée, révisions espacées, ouvertures à réciter, finales à jouer, coordonnées.
- **Analyse** : tes parties ou un PGN importé, avec courbe, erreurs expliquées et ajout aux révisions.
- **Progrès** : enregistrés sur l’appareil, avec copie et import.

## Mettre en ligne

Il n’y a rien à compiler. Une fois ces fichiers sur `main` : dépôt GitHub → **Settings** → **Pages** → *Deploy from a branch* → `main`, dossier `/ (root)`. L’adresse affichée s’ouvre sur tous les appareils ; « Ajouter à l’écran d’accueil » (ou « Installer ») en fait une application.

## Développer

```bash
npm start              # serveur local sur http://localhost:8080
npm test               # vérifie contenu et logique avec Stockfish
npm run hors-ligne     # à lancer après toute modification : met à jour sw.js
node outils/logo.mjs    # redessine le logo et les icônes (avec Playwright)
```

| Dossier | Rôle |
| --- | --- |
| `js/noyau.js`, `js/moteur.js` | notation, évaluations, dialogue avec Stockfish, niveaux |
| `js/tactique.js` | détection des motifs et rédaction des explications |
| `js/donnees/` | leçons, ouvertures, finales, problèmes, lexique |
| `js/vues/` | écrans |
| `outils/` | génération des problèmes, tournoi entre niveaux, cache hors ligne |
| `tests/` | chaque coup proposé est contrôlé par Stockfish |

## Limites connues

- Les explications viennent de motifs détectés par le programme. Quand aucun n’est reconnu, l’application le dit et montre la suite calculée.
- Les niveaux 6 à 9 reprennent le réglage `UCI_Elo` de Stockfish, étalonné contre d’autres programmes et non contre des humains, avec un réseau plus grand que celui utilisé ici. Les niveaux 1 à 5 sont propres à l’application et n’ont pas d’Elo.
- La difficulté des problèmes est estimée automatiquement.

## Licences tierces

Le détail (auteurs, modifications, textes complets) est dans l’application : **Mes progrès → Licences et logiciels utilisés**. Les textes sont aussi dans `vendor/`.

| Composant | Licence |
| --- | --- |
| [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) (`vendor/stockfish`), code source de la version exacte à cette adresse | GPL v3 |
| [chess.js 1.4.0](https://github.com/jhlywa/chess.js) (`vendor/chess.js`) | BSD 2 clauses |
| Pièces de Cburnett et Rfc1394, adaptées pour [cm-chessboard](https://github.com/shaack/cm-chessboard) (`js/donnees/pieces.js`) | CC BY-SA 3.0 |
| Polices Alegreya et Alegreya Sans (`vendor/polices`) | OFL 1.1 |
