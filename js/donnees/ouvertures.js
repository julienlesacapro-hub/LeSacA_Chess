// Ouvertures : coups en notation SAN anglaise, avec un commentaire facultatif par demi-coup.
// camp = couleur apprise. Les tests vérifient la légalité et l'évaluation de chaque coup du camp appris.
const o = (id, nom, eco, camp, niv, idee, plans, lignes) => ({ id, nom, eco, camp, niv, idee, plans, lignes });
// Une ligne : [nom, "coup|commentaire; coup|commentaire; ..."]
export const OUVERTURES = [
o('italienne', 'Partie italienne', 'C50-C54', 'w', 1, 'Le fou vise f7, le point faible du camp noir. Développement rapide et roque immédiat : idéale pour débuter.',
  ['Roquer tôt, puis préparer d4 avec c3.', 'Garder le fou sur la diagonale a2-g8.', 'Amener le cavalier b1 vers g3 par d2 et f1.'], [
  ['Giuoco Pianissimo', 'e4|Occupe le centre et ouvre la voie au fou et à la dame.; e5|Les Noirs prennent leur part du centre.; Nf3|Développe et attaque e5.; Nc6|Défend e5 en développant.; Bc4|Le fou vise f7.; Bc5|Même idée en face.; c3|Prépare d4.; Nf6|Attaque e4.; d3|Défend e4 et garde une position solide.; d6|Défend e5 et libère le fou c8.; O-O|Le roi est à l’abri.; O-O; Re1|Soutient e4 et prépare Cbd2-f1.; a6|Prépare une retraite en a7 pour le fou.; Bb3|Le fou quitte c4 avant d’être chassé.'],
  ['Attaque au centre', 'e4; e5; Nf3; Nc6; Bc4; Bc5; c3; Nf6; d4|Ouvre le centre tout de suite.; exd4; cxd4|Les Blancs ont deux pions au centre.; Bb4+|Seul coup noir vraiment bon : gagner du temps par un échec.; Bd2|Interpose et développe.; Bxd2+; Nbxd2; d5|Les Noirs doivent casser le centre blanc.; exd5; Nxd5; O-O|Pion isolé en d4 contre activité : position équilibrée.'],
  ['Deux cavaliers, 4.Cg5', 'e4; e5; Nf3; Nc6; Bc4; Nf6|Les Noirs attaquent e4 au lieu de sortir le fou.; Ng5|Double attaque sur f7.; d5|Seule bonne façon de bloquer la diagonale.; exd5; Na5|Mieux que Cxd5, qui permet des sacrifices en f7.; Bb5+|Échec utile avant de se replier.; c6; dxc6; bxc6; Be2|Un pion de plus pour les Blancs, de l’activité pour les Noirs.']]),
o('espagnole', 'Partie espagnole', 'C60-C99', 'w', 2, 'Le fou attaque le cavalier qui défend e5. La pression est lente et durable.',
  ['Construire le centre avec c3 et d4.', 'Garder le fou en b3 ou c2.', 'Manœuvre typique : Cbd2-f1-g3.'], [
  ['Variante fermée', 'e4; e5; Nf3; Nc6; Bb5|Met la pression sur le défenseur de e5.; a6|Demande au fou ce qu’il veut.; Ba4|Maintient la pression.; Nf6; O-O|Laisse e4 en prise, sans danger : Te1 récupère le pion.; Be7; Re1|Maintenant e4 est vraiment défendu.; b5; Bb3; d6; c3|Prépare d4 et offre la case c2 au fou.; O-O; h3|Empêche …Fg4 avant de jouer d4.'],
  ['Variante d’échange', 'e4; e5; Nf3; Nc6; Bb5; a6; Bxc6|Abîme la structure noire.; dxc6|Reprise habituelle : elle ouvre la voie au fou c8.; O-O|Bien meilleur que Cxe5, à cause de …Dd4.; f6|Défend e5.; d4; exd4; Nxd4|Les Blancs ont une majorité saine à l’aile roi.'],
  ['Défense berlinoise', 'e4; e5; Nf3; Nc6; Bb5; Nf6; O-O; Nxe4; d4|Ouvre le centre contre le roi noir.; Nd6; Bxc6; dxc6; dxe5; Nf5; Qxd8+; Kxd8; Nc3|Finale sans dames : le roi noir ne peut plus roquer, mais les Noirs ont la paire de fous.']]),
o('ecossaise', 'Partie écossaise', 'C45', 'w', 2, 'Les Blancs ouvrent le centre dès le troisième coup.',
  ['Exploiter l’avantage d’espace.', 'Développer vite : la position est ouverte.'], [
  ['Variante classique', 'e4; e5; Nf3; Nc6; d4|Attaque e5 immédiatement.; exd4; Nxd4|Le cavalier est centralisé.; Bc5|Attaque le cavalier d4.; Be3|Le défend en développant.; Qf6|Ajoute un attaquant sur d4.; c3|Défend solidement.; Nge7; Bc4; O-O; O-O'],
  ['Variante Mieses', 'e4; e5; Nf3; Nc6; d4; exd4; Nxd4; Nf6; Nxc6; bxc6; e5|Chasse le cavalier.; Qe7|Cloue le pion e5.; Qe2; Nd5; c4|Chasse encore le cavalier : jeu très tactique.']]),
o('londres', 'Système de Londres', 'D02', 'w', 1, 'Un schéma facile à retenir, jouable contre presque tout : pion d4, fou f4, pions e3 et c3.',
  ['Sortir le fou en f4 avant de jouer e3.', 'Placer un cavalier en e5.', 'Attaquer côté roi quand le centre est stable.'], [
  ['Schéma de base', 'd4; d5; Bf4|Le fou sort avant d’être enfermé par e3.; Nf6; e3; c5|Les Noirs contestent le centre.; c3|Soutient d4 : la pyramide est en place.; Nc6; Nd2; e6; Ngf3; Bd6; Bg3|Évite de doubler les pions sans raison.; O-O; Bd3|Vise h7.; b6; Ne5|Le cavalier prend son avant-poste.']]),
o('gambit-dame', 'Gambit dame', 'D06-D69', 'w', 2, 'Les Blancs offrent le pion c4 pour dévier le pion d5 et dominer le centre. Ce n’est pas un vrai sacrifice : le pion se récupère.',
  ['Mettre la pression sur d5.', 'Jouer sur la colonne c.', 'Attaque de minorité : b4-b5 dans la structure d’échange.'], [
  ['Refusé, variante orthodoxe', 'd4; d5; c4|Attaque d5 par le côté.; e6|Soutient d5, mais enferme le fou c8.; Nc3|Ajoute un attaquant sur d5.; Nf6; Bg5|Cloue le défenseur de d5.; Be7; e3; O-O; Nf3; Nbd7; Rc1|La tour se place sur la colonne qui s’ouvrira.; c6; Bd3; dxc4; Bxc4'],
  ['Accepté', 'd4; d5; c4; dxc4|Les Noirs prennent, mais ne pourront pas garder le pion.; Nf3|Empêche …e5.; Nf6; e3|Attaque c4.; e6; Bxc4|Pion récupéré, centre blanc libre d’avancer.; c5; O-O; a6; dxc5; Bxc5'],
  ['Défense slave', 'd4; d5; c4; c6|Soutient d5 sans enfermer le fou c8.; Nf3; Nf6; Nc3; dxc4; a4|Empêche …b5.; Bf5; e3; e6; Bxc4; Bb4; O-O']]),
o('anglaise', 'Ouverture anglaise', 'A10-A39', 'w', 3, 'Les Blancs contrôlent d5 depuis le côté et gardent leurs pions centraux en réserve.',
  ['Fianchetto en g2 pour peser sur d5.', 'Expansion à l’aile dame par b4.'], [
  ['Quatre cavaliers', 'c4|Contrôle d5.; e5; Nc3; Nf6; Nf3; Nc6; g3|Le fou ira en g2 sur la grande diagonale.; d5; cxd5; Nxd5; Bg2; Nb6; O-O; Be7; d3; O-O']]),
o('sicilienne', 'Défense sicilienne', 'B20-B99', 'b', 3, 'Les Noirs refusent la symétrie : ils échangeront le pion c contre le pion d4 et auront un pion central de plus.',
  ['Jouer sur la colonne c semi-ouverte.', 'Préparer …b5 ou la rupture …d5.', 'Surveiller le roi : les Blancs attaquent vite.'], [
  ['Najdorf', 'e4; c5|Contrôle d4 sans copier les Blancs.; Nf3; d6|Contrôle e5.; d4; cxd4|Échange un pion d’aile contre un pion central.; Nxd4; Nf6|Attaque e4 et oblige Cc3.; Nc3; a6|Interdit b5 aux pièces blanches et prépare …b5.; Be2; e5|Prend de l’espace, au prix de la case d5.; Nb3; Be7; O-O; O-O'],
  ['Dragon', 'e4; c5; Nf3; d6; d4; cxd4; Nxd4; Nf6; Nc3; g6|Le fou ira en g7, sur la grande diagonale.; Be3; Bg7; f3; O-O; Qd2; Nc6; Bc4; Bd7|Roques opposés en vue : c’est une course d’attaques.'],
  ['Contre l’Alapine 2.c3', 'e4; c5; c3|Prépare d4.; Nf6|Attaque e4, que le cavalier ne peut plus défendre depuis c3.; e5; Nd5; d4; cxd4; Nf3; Nc6; cxd4; d6|Attaque le centre avancé.']]),
o('francaise', 'Défense française', 'C00-C19', 'b', 2, 'Structure solide : les Noirs laissent le centre, puis l’attaquent avec …c5 et …f6. Le fou c8 est la pièce à problème.',
  ['Rompre par …c5.', 'Mettre la pression sur d4 : …Cc6, …Db6.', 'Trouver une vie au fou c8.'], [
  ['Variante d’avance', 'e4; e6; d4; d5|Conteste le centre.; e5; c5|Attaque la base de la chaîne.; c3; Nc6|Encore d4.; Nf3; Qb6|Vise d4 et b2.; a3; Nh6|Le cavalier vise f5.; b4; cxd4; cxd4; Nf5'],
  ['Variante classique', 'e4; e6; d4; d5; Nc3; Nf6; Bg5; Be7|Supprime le clouage.; e5; Nfd7; Bxe7; Qxe7; f4; O-O; Nf3; c5|La rupture arrive à temps.'],
  ['Variante d’échange', 'e4; e6; d4; d5; exd5; exd5|La structure est symétrique et le fou c8 est libre.; Nf3; Nf6; Bd3; Bd6; O-O; O-O']]),
o('caro-kann', 'Défense Caro-Kann', 'B10-B19', 'b', 1, 'Comme la française, mais le fou c8 peut sortir. Très solide, peu de pièges à connaître.',
  ['Sortir le fou c8 avant de jouer …e6.', 'Rompre par …c5 plus tard.'], [
  ['Variante classique', 'e4; c6|Prépare …d5.; d4; d5; Nc3; dxe4; Nxe4; Bf5|Le fou sort en attaquant le cavalier.; Ng3; Bg6; h4|Menace d’enfermer le fou par h5.; h6|Offre la case h7.; Nf3; Nd7|Empêche Ce5.; h5; Bh7; Bd3; Bxd3; Qxd3; e6'],
  ['Variante d’avance', 'e4; c6; d4; d5; e5; Bf5|Le fou sort avant …e6 : c’est tout l’intérêt.; Nf3; e6; Be2; c5|Attaque la chaîne de pions.; Be3; cxd4; Nxd4; Ne7'],
  ['Variante d’échange', 'e4; c6; d4; d5; exd5; cxd5; Bd3; Nc6; c3; Nf6; Bf4; Bg4']]),
o('e5-solide', 'Répondre 1…e5', 'C20-C99', 'b', 1, 'La réponse la plus naturelle à 1.e4 : une part égale du centre et un développement simple.',
  ['Défendre e5 en développant.', 'Roquer vite.', 'Viser la rupture …d5.'], [
  ['Contre l’italienne', 'e4; e5|Prend sa part du centre.; Nf3; Nc6|Défend e5.; Bc4; Bc5; c3; Nf6|Contre-attaque e4.; d3; d6; O-O; O-O; Re1; a6|Garde le fou : il se repliera en a7.'],
  ['Contre le mat du berger', 'e4; e5; Bc4; Nc6; Qh5|Menace Dxf7 mat.; g6|Pare et attaque la dame.; Qf3|Nouvelle menace en f7.; Nf6|Bloque la colonne f en développant.; Ne2; Bg7|Les Noirs sont mieux développés.'],
  ['Contre le gambit roi', 'e4; e5; f4|Les Blancs offrent un pion.; exf4; Nf3; d5|Rend le pion pour se développer.; exd5; Nf6; Bc4; Nxd5; O-O; Be7']]),
o('scandinave', 'Défense scandinave', 'B01', 'b', 1, 'Attaque e4 dès le premier coup. Peu de théorie, plans simples.',
  ['Sortir le fou c8, puis …e6 et …c6.', 'Mettre la dame à l’abri.'], [
  ['Avec 3…Da5', 'e4; d5|Attaque immédiate.; exd5; Qxd5; Nc3|Gagne un temps sur la dame.; Qa5|Case sûre, qui cloue à moitié le cavalier.; d4; Nf6; Nf3; c6|Prépare une retraite pour la dame.; Bc4; Bf5; Bd2; e6']]),
o('nimzo', 'Défense nimzo-indienne', 'E20-E59', 'b', 3, 'Le fou cloue Cc3 et empêche e4. Les Noirs sont prêts à céder la paire de fous contre une meilleure structure.',
  ['Doubler les pions c blancs, puis les attaquer.', 'Contrôler e4.', 'Bloquer la position si les Blancs ont la paire de fous.'], [
  ['Variante 4.e3', 'd4; Nf6|Contrôle e4.; c4; e6; Nc3|Menace e4.; Bb4|Cloue le cavalier : e4 est empêché.; e3; O-O; Bd3; d5; Nf3; c5|Attaque le centre des deux côtés.; O-O; Nc6; a3; Bxc3; bxc3; dxc4; Bxc4; Qc7'],
  ['Variante 4.Dc2', 'd4; Nf6; c4; e6; Nc3; Bb4; Qc2|Évite les pions doublés.; O-O; a3; Bxc3+; Qxc3; d5|Occupe le centre pendant que la dame blanche a bougé.']]),
o('est-indienne', 'Défense est-indienne', 'E60-E99', 'b', 3, 'Les Noirs laissent le centre, puis le frappent par …e5. Jeu tranchant, attaque sur le roi blanc.',
  ['Rompre par …e5.', 'Si le centre se ferme, lancer …f5 puis …g5-g4.'], [
  ['Variante classique', 'd4; Nf6; c4; g6; Nc3; Bg7|Le fou pèse sur d4.; e4; d6|Interdit e5.; Nf3; O-O; Be2; e5|La rupture thématique.; O-O; Nc6; d5|Ferme le centre.; Ne7; Ne1; Nd7; Nd3; f5|L’attaque sur l’aile roi commence.']]),
o('gambit-dame-refuse', 'Répondre à 1.d4 par 1…d5', 'D30-D69', 'b', 2, 'Une réponse classique et solide : maintenir un pion en d5.',
  ['Libérer le jeu par …c5 ou …dxc4.', 'Résoudre le problème du fou c8 : …b6 et …Fb7.'], [
  ['Variante Tartakover', 'd4; d5; c4; e6|Soutient d5.; Nc3; Nf6; Bg5; Be7|Supprime le clouage.; e3; O-O; Nf3; h6|Demande au fou de se décider.; Bh4; b6|Prépare …Fb7 : le fou de cases claires trouve une diagonale.; cxd5; Nxd5; Bxe7; Qxe7; Nxd5; exd5'],
  ['Contre le système de Londres', 'd4; d5; Bf4; Nf6; e3; c5|Conteste d4 tout de suite.; c3; Nc6; Nd2; e6; Ngf3; Bd6|Propose l’échange du fou actif des Blancs.; Bg3; O-O; Bd3; b6']]),
].map(v => ({ ...v, lignes: v.lignes.map(([nom, t]) => ({ nom, coups: t.split(';').map(x => { const [san, c] = x.trim().split('|'); return { san, c: c || '' }; }) })) }));
