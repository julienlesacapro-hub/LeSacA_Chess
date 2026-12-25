// Composants tiers : tests/licences.test.mjs vérifie que chaque fichier de vendor/ y figure.
export const COMPOSANTS = [
  { nom: 'Stockfish.js 19.0.2', role: 'Le moteur qui joue et évalue les coups.', licence: 'GNU GPL, version 3', fichiers: ['vendor/stockfish/'],
    auteurs: '© 2026 Chess.com, LLC, d’après Stockfish © T. Romstad, M. Costalba, J. Kiiski, G. Linscott et les autres contributeurs. Réseau de neurones de Chris Bao (sscg13).',
    modif: 'Fichiers d’origine, non modifiés.',
    note: 'La GPL te permet d’obtenir, d’étudier, de modifier et de redistribuer Stockfish. Le code source de la version exacte utilisée ici est disponible gratuitement :',
    liens: [['Code source de la version 19.0.2', 'https://github.com/nmrugg/stockfish.js/tree/v19.0.2'], ['Télécharger ce code (zip)', 'https://github.com/nmrugg/stockfish.js/archive/refs/tags/v19.0.2.zip'], ['Réseau de neurones', 'https://tests.stockfishchess.org/nns?network_name=nn-61e7af4bb97d'], ['Projet Stockfish', 'https://github.com/official-stockfish/Stockfish']],
    textes: [['Texte de la GPL v3', 'vendor/stockfish/LICENCE-GPL3.txt']] },
  { nom: 'Pièces de l’échiquier', role: 'Le dessin des douze pièces.', licence: 'Creative Commons BY-SA 3.0', fichiers: ['vendor/pieces/'],
    auteurs: 'Cburnett et Rfc1394 (Wikimedia Commons), adaptation de shaack pour cm-chessboard.',
    modif: 'Modifiées : shaack les a adaptées pour cm-chessboard, puis elles ont été converties en symboles SVG pour cette application, sans changer leur tracé. Cette version (js/donnees/pieces.js) reste sous la même licence.',
    liens: [['Pièces d’origine', 'https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces/Standard'], ['cm-chessboard', 'https://github.com/shaack/cm-chessboard'], ['Résumé de la licence', 'https://creativecommons.org/licenses/by-sa/3.0/deed.fr']],
    textes: [['Texte de la licence CC BY-SA 3.0', 'vendor/pieces/LICENCE-CC-BY-SA-3.0.txt']] },
  { nom: 'chess.js 1.4.0', role: 'Les règles du jeu et la lecture des parties.', licence: 'BSD, 2 clauses', fichiers: ['vendor/chess.js', 'vendor/LICENCE-chess.js.txt'],
    auteurs: '© 2025 Jeff Hlywa.', modif: 'Seule la dernière ligne, un renvoi technique, a été retirée.',
    liens: [['Projet chess.js', 'https://github.com/jhlywa/chess.js']], textes: [['Texte de la licence BSD', 'vendor/LICENCE-chess.js.txt']] },
  { nom: 'Alegreya et Alegreya Sans', role: 'Les polices de caractères.', licence: 'SIL Open Font License 1.1', fichiers: ['vendor/polices/'],
    auteurs: '© 2011 The Alegreya Project Authors. © 2013 The Alegreya Sans Project Authors.', modif: 'Fichiers de Fontsource 5.3.1, limités à l’alphabet latin, non modifiés.',
    liens: [['Projet Alegreya', 'https://github.com/huertatipografica/Alegreya'], ['Projet Alegreya Sans', 'https://github.com/huertatipografica/Alegreya-Sans']],
    textes: [['Licence d’Alegreya', 'vendor/polices/LICENCE-OFL.txt'], ['Licence d’Alegreya Sans', 'vendor/polices/LICENCE-OFL-Sans.txt']] },
];

export function licences(v) {
  v.innerHTML = `<a class="retour" href="#progres">Mes progrès</a><header class="tete"><h1>Licences</h1><p>LeSacA Chess s’appuie sur le travail d’autres personnes. Voici ce qui est utilisé, par qui et à quelles conditions.${window.claude ? '' : ' Les textes de licence s’ouvrent aussi hors ligne.'}</p></header>
  ${COMPOSANTS.map(c => `<section class="licence"><h2>${c.nom}</h2><p>${c.role} <b>${c.licence}</b></p><p>${c.auteurs}</p><p>${c.modif}</p>${c.note ? `<p>${c.note}</p>` : ''}
    <ul>${c.liens.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>
    ${c.textes.map(([t, f]) => `<details data-f="${f}"><summary>${t}</summary><pre tabindex="0" lang="en">Chargement…</pre></details>`).join('')}</section>`).join('')}
  <p class="note">Ces composants sont fournis sans garantie, dans les conditions prévues par leurs licences. Leurs auteurs ne sont pas associés à LeSacA Chess et ne la cautionnent pas.</p>`;
  // « toggle » ne remonte pas : on l’écoute en phase de capture.
  v.addEventListener('toggle', async e => {
    const d = e.target; if (!d.open || d.dataset.lu) return; d.dataset.lu = 1;
    const p = d.querySelector('pre');
    try { const r = await fetch(new URL('../../' + d.dataset.f, import.meta.url)); if (!r.ok) throw r; p.textContent = await r.text(); } catch { delete d.dataset.lu; p.textContent = 'Le texte n’a pas pu être chargé. Referme puis rouvre cette section pour réessayer.'; }
  }, true);
}
