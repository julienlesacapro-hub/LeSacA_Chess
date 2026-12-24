// Leçons. Étapes :
//  { t, f, c, fl, k }         explication : texte, position, cases, flèches ; k = verdict vérifié par les tests
//  { q, f, s, ok, i, b }      exercice : consigne, position, solution UCI (coups adverses inclus), variantes, indice, bilan
//  { q, f, e }                parcours : passer par toutes les cases de `e`
//  { q, choix, r, b, f, c }   question à choix
export const CHAPITRES = [
{ id: 'regles', nom: 'Les règles', niv: 'Débutant', lecons: [
  { id: 'echiquier', nom: 'L’échiquier et le but du jeu', e: [
    { t: 'L’échiquier compte 64 cases : 8 **colonnes** nommées de a à h et 8 **rangées** numérotées de 1 à 8. Chaque case porte donc un nom, par exemple e4. La case en bas à droite de chaque joueur est toujours claire.', c: ['e4'] },
    { t: 'Au départ, les tours occupent les coins, puis viennent les cavaliers, les fous, et au centre la dame et le roi. La dame se place **sur sa couleur** : dame blanche sur case claire (d1), dame noire sur case sombre (d8).', c: ['d1', 'd8'] },
    { t: 'Les Blancs commencent, puis chacun joue un coup à tour de rôle. Le but est de **mater** le roi adverse : l’attaquer de telle façon qu’aucun coup ne puisse le sauver.', c: ['e1', 'e8'] },
    { q: 'Sur quelle case se trouve la dame noire au départ ?', choix: ['e8', 'd8', 'd1'], r: 1, b: 'La dame noire est en d8, une case sombre. Le roi noir est à côté, en e8.' } ] },
  { id: 'tour', nom: 'La tour', e: [
    { t: 'La **tour** avance en ligne droite, le long des rangées et des colonnes, d’autant de cases qu’elle veut. Elle ne saute pas par-dessus les pièces. Elle capture en prenant la place de la pièce adverse.', f: '8/8/8/8/3R4/8/8/8 w - - 0 1', fl: ['d4d8', 'd4h4', 'd4d1', 'd4a4'] },
    { q: 'Passe par toutes les cases marquées avec la tour.', f: '8/8/8/8/8/8/8/R7 w - - 0 1', e: ['a6', 'f6', 'f2', 'h2'] } ] },
  { id: 'fou', nom: 'Le fou', e: [
    { t: 'Le **fou** se déplace en diagonale, d’autant de cases qu’il veut. Il reste donc toute la partie sur la même couleur : tu as un fou de cases claires et un fou de cases sombres.', f: '8/8/8/8/3B4/8/8/8 w - - 0 1', fl: ['d4h8', 'd4a7', 'd4g1', 'd4a1'] },
    { q: 'Passe par toutes les cases marquées avec le fou.', f: '8/8/8/8/8/8/8/2B5 w - - 0 1', e: ['g5', 'd8', 'a5', 'e1'] } ] },
  { id: 'dame', nom: 'La dame', e: [
    { t: 'La **dame** réunit les pouvoirs de la tour et du fou : lignes droites et diagonales. C’est la pièce la plus puissante, donc aussi celle qu’il ne faut pas exposer sans raison.', f: '8/8/8/8/3Q4/8/8/8 w - - 0 1', fl: ['d4d8', 'd4h4', 'd4h8', 'd4a7', 'd4a4', 'd4d1', 'd4a1', 'd4g1'] },
    { q: 'Passe par toutes les cases marquées avec la dame.', f: '8/8/8/8/8/8/8/3Q4 w - - 0 1', e: ['d7', 'h3', 'c3', 'a5'] } ] },
  { id: 'roi', nom: 'Le roi', e: [
    { t: 'Le **roi** avance d’une seule case dans toutes les directions. Il n’a jamais le droit d’aller sur une case attaquée : deux rois ne peuvent donc pas se toucher.', f: '8/8/8/8/3K4/8/8/8 w - - 0 1', c: ['c5', 'd5', 'e5', 'c4', 'e4', 'c3', 'd3', 'e3'] },
    { q: 'La tour noire contrôle la colonne d. Le roi blanc peut-il aller en d4 ?', f: '3r2k1/8/8/8/4K3/8/8/8 w - - 0 1', c: ['d4'], choix: ['Oui', 'Non'], r: 1, b: 'Non : d4 est attaquée par la tour d8. Un coup qui laisse ou met son propre roi en prise est illégal.' } ] },
  { id: 'cavalier', nom: 'Le cavalier', e: [
    { t: 'Le **cavalier** se déplace en L : deux cases dans une direction, puis une case sur le côté. C’est la seule pièce qui **saute** par-dessus les autres. À chaque coup, il change de couleur de case.', f: '8/8/8/8/3N4/8/8/8 w - - 0 1', c: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'] },
    { t: 'Au centre, un cavalier contrôle 8 cases ; dans un coin, 2 seulement. D’où le conseil : garde tes cavaliers près du centre.', f: '8/8/8/8/8/8/8/N7 w - - 0 1', c: ['b3', 'c2'] },
    { q: 'Passe par toutes les cases marquées avec le cavalier.', f: '8/8/8/8/8/8/8/1N6 w - - 0 1', e: ['c3', 'd5', 'e7', 'g6'] } ] },
  { id: 'pion', nom: 'Le pion', e: [
    { t: 'Le **pion** avance tout droit d’une case. Depuis sa case de départ, il peut avancer de deux cases. Il ne recule jamais.', f: '4k3/8/8/8/8/8/3PP3/4K3 w - - 0 1', fl: ['e2e4', 'd2d3'] },
    { t: 'Le pion **capture en diagonale**, d’une case vers l’avant. Il ne peut pas prendre une pièce située droit devant lui : elle le bloque.', f: '4k3/8/8/3p1p2/4P3/8/8/4K3 w - - 0 1', fl: ['e4d5', 'e4f5'] },
    { q: 'Prends le cavalier avec le bon pion.', f: '4k3/8/8/3n4/3PP3/8/8/4K3 w - - 0 1', s: ['e4d5'], i: 'Un pion prend en diagonale.', b: 'Le pion d4 est bloqué par le cavalier, mais le pion e4 peut le prendre en diagonale.' } ] },
  { id: 'echec', nom: 'L’échec et ses trois parades', e: [
    { t: 'Le roi est **en échec** quand une pièce adverse l’attaque. Il faut y répondre tout de suite, de l’une de ces trois façons : **déplacer** le roi, **interposer** une pièce, ou **capturer** l’attaquant.', f: '4r1k1/8/8/8/8/8/3B1P2/4K3 w - - 0 1', fl: ['e8e1'], c: ['e1'] },
    { q: 'Pare l’échec en interposant le fou.', f: '4r1k1/8/8/8/8/8/3B1P2/4K3 w - - 0 1', s: ['d2e3'], i: 'Place le fou entre la tour et le roi.', b: 'Le fou bouche la colonne e.' },
    { q: 'Pare l’échec en capturant l’attaquant.', f: '4r1k1/8/8/7B/8/8/8/4K3 w - - 0 1', s: ['h5e8'], i: 'Suis la diagonale du fou.', b: 'Capturer l’attaquant est souvent la meilleure parade.' },
    { q: 'Un cavalier donne échec. Laquelle de ces parades est impossible ?', choix: ['Déplacer le roi', 'Interposer une pièce', 'Prendre le cavalier'], r: 1, b: 'Le cavalier saute : rien ne peut s’interposer entre lui et le roi.' } ] },
  { id: 'mat', nom: 'L’échec et mat', e: [
    { t: 'Il y a **échec et mat** quand le roi est en échec et qu’aucune des trois parades n’existe. La partie s’arrête, le camp qui mate a gagné.', f: '3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', fl: ['d8g8'], c: ['g8'] },
    { q: 'Mate en un coup avec la tour.', f: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', s: ['d1d8'], i: 'Les pions noirs empêchent leur roi de sortir.', b: 'Le roi est enfermé par ses propres pions : c’est le mat du couloir.' },
    { q: 'Mate en un coup avec la dame, soutenue par le roi.', f: '6k1/1Q6/5K2/8/8/8/8/8 w - - 0 1', s: ['b7g7'], i: 'Colle la dame au roi noir, sur une case protégée par ton roi.', b: 'La dame est protégée par le roi blanc : le roi noir ne peut pas la prendre.' } ] },
  { id: 'roque', nom: 'Le roque', e: [
    { t: 'Le **roque** est le seul coup qui déplace deux pièces : le roi avance de deux cases vers une tour, et cette tour passe de l’autre côté. On distingue le petit roque (côté h) et le grand roque (côté a).', f: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', fl: ['e1g1', 'e1c1'] },
    { t: 'Le roque est permis si le roi et la tour **n’ont jamais bougé**, si les cases entre eux sont vides, et si le roi n’est pas en échec, ne traverse pas une case attaquée et n’arrive pas sur une case attaquée.', f: '4k2r/8/8/8/8/5r2/8/4K2R w K - 0 1', c: ['f1'], fl: ['f3f1'] },
    { q: 'Mets ton roi à l’abri : fais le petit roque (déplace le roi de deux cases).', f: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', s: ['e1g1'], i: 'Le roi va de e1 en g1.', b: 'Le roi est à l’abri et la tour entre en jeu.' },
    { q: 'La tour f3 contrôle f1. Le petit roque blanc est-il permis ?', f: '4k2r/8/8/8/8/5r2/8/4K2R w K - 0 1', choix: ['Oui', 'Non'], r: 1, b: 'Non : le roi traverserait f1, une case attaquée.' } ] },
  { id: 'en-passant', nom: 'La prise en passant', e: [
    { t: 'Quand un pion adverse avance de **deux cases** et arrive à côté de ton pion, tu peux le prendre comme s’il n’avait avancé que d’une case. Ce droit n’existe qu’au **coup immédiatement suivant**.', f: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', fl: ['d7d5'], c: ['d6'] },
    { q: 'Les Noirs viennent de jouer d7-d5. Prends en passant.', f: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', s: ['e5d6'], i: 'Ton pion arrive sur d6, la case que le pion noir a sautée.', b: 'Le pion noir de d5 disparaît alors que le pion blanc arrive en d6.' } ] },
  { id: 'promotion', nom: 'La promotion', e: [
    { t: 'Un pion qui atteint la dernière rangée se transforme aussitôt en dame, tour, fou ou cavalier, au choix. On choisit presque toujours la dame, même si l’on en possède déjà une.', f: '8/4P1k1/8/8/8/8/8/4K3 w - - 0 1', fl: ['e7e8'] },
    { q: 'Fais une dame.', f: '8/4P1k1/8/8/8/8/8/4K3 w - - 0 1', s: ['e7e8q'], b: 'Le pion est devenu une dame : la victoire est à portée.' },
    { q: 'Ici, une autre pièce que la dame est bien plus forte. Laquelle ?', f: '8/3q1P1k/8/8/8/8/6P1/6K1 w - - 0 1', s: ['f7f8n', 'h7g7', 'f8d7'], i: 'Quelle pièce, en f8, attaquerait à la fois h7 et d7 ?', b: 'Promouvoir en autre chose qu’une dame s’appelle une sous-promotion. Le cavalier donne échec et gagne la dame.' } ] },
  { id: 'nulles', nom: 'Le pat et les parties nulles', e: [
    { t: 'Il y a **pat** quand le joueur au trait n’est **pas en échec** mais n’a aucun coup légal. La partie est nulle, même avec une dame de plus.', f: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', c: ['g8', 'g7', 'h7'] },
    { t: 'La partie est aussi nulle par accord mutuel, si aucun mat n’est possible (roi contre roi, par exemple), si la même position revient trois fois et qu’un joueur le réclame, ou après 50 coups de chaque camp sans prise ni coup de pion, là encore sur réclamation.' },
    { q: 'Mate en un coup, sans faire pat.', f: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', s: ['c1c8'], i: 'Vérifie que ton coup donne bien échec.', b: 'Avant chaque coup en position gagnante, demande-toi : mon adversaire aura-t-il un coup légal ?' } ] },
  { id: 'notation', nom: 'Lire et écrire une partie', e: [
    { t: 'En français, on note **R** pour le roi, **D** la dame, **T** la tour, **F** le fou, **C** le cavalier, et rien pour le pion. On ajoute la case d’arrivée : Cf3 signifie « cavalier en f3 », e4 « pion en e4 ».', fl: ['g1f3', 'e2e4'] },
    { t: 'Le signe **x** indique une prise, **+** un échec, **#** un mat. Le petit roque s’écrit O-O, le grand roque O-O-O. En anglais les lettres changent : K, Q, R, B, N. Attention, le R anglais (rook) est la tour, pas le roi.' },
    { q: 'Joue le coup noté Cf3.', s: ['g1f3'], i: 'C comme cavalier.', b: 'Le cavalier de g1 est arrivé en f3.' },
    { q: 'Que signifie Txd8# ?', choix: ['La tour prend en d8 et donne échec', 'La tour prend en d8 et mate', 'Le roi prend en d8'], r: 1, b: 'T pour tour, x pour la prise, # pour le mat.' } ] },
] },
{ id: 'bases', nom: 'Les bons réflexes', niv: 'Débutant', lecons: [
  { id: 'valeur', nom: 'La valeur des pièces', e: [
    { t: 'Pour juger un échange, on compte en points : pion **1**, cavalier **3**, fou **3**, tour **5**, dame **9**. Le roi n’a pas de prix. Ce sont des repères d’usage, pas une règle du jeu : la position peut les faire varier.', f: '4k3/8/8/8/PNBRQ3/8/8/4K3 w - - 0 1' },
    { q: 'Ton cavalier peut prendre deux choses. Choisis la plus rentable.', f: '4k3/2p5/8/3N4/5r2/8/8/4K3 w - - 0 1', s: ['d5f4'], i: 'Compare un pion et une tour.', b: 'La tour vaut 5 points, le pion 1.' },
    { q: 'Tu échanges ta tour contre un fou et un pion. Bonne affaire, au vu des points ?', choix: ['Oui', 'Non, je perds environ 1 point'], r: 1, b: 'Tu donnes 5 et reçois 3 + 1 = 4. Donner une tour contre une pièce légère s’appelle « perdre la qualité ».' } ] },
  { id: 'en-prise', nom: 'Pièces en prise et défense', e: [
    { t: 'Une pièce est **en prise** quand elle peut être capturée sans compensation. À ton niveau, la première source de progrès est de ne plus en laisser, et de voir celles de l’adversaire.', f: 'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', fl: ['f3g5'], c: ['g5'] },
    { q: 'Quelle pièce noire est en prise ? Capture-la.', f: 'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', s: ['f3g5'], i: 'Regarde où saute ton cavalier f3.', b: 'La dame noire était sortie sur une case contrôlée par le cavalier.' },
    { t: 'Quand une de tes pièces est attaquée, tu as cinq options : la **déplacer**, la **défendre**, **capturer** l’attaquant, **interposer** quelque chose, ou créer une **menace plus forte**.' },
    { q: 'Le cavalier f3 attaque le pion e5. Défends-le en développant une pièce.', f: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', s: ['b8c6'], ok: ['d7d6'], i: 'Un cavalier peut faire les deux à la fois.', b: 'Cc6 défend e5 et développe une pièce : deux objectifs en un coup.' } ] },
  { id: 'ouverture', nom: 'Bien commencer une partie', e: [
    { t: 'Trois objectifs guident l’ouverture. **Le centre** : place un pion en e4 ou d4. **Le développement** : sors cavaliers et fous. **La sécurité du roi** : roque tôt.', f: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4', c: ['d4', 'e4', 'd5', 'e5'] },
    { q: 'Premier coup : occupe le centre.', s: ['e2e4'], ok: ['d2d4'], i: 'Un pion central, de deux cases.', b: 'e4 et d4 ouvrent aussi la voie à un fou et à la dame.' },
    { q: 'Continue ton développement en attaquant quelque chose.', f: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', s: ['g1f3'], i: 'Un cavalier peut attaquer e5.', b: 'Un coup de développement avec menace fait gagner du temps.' },
    { t: 'À éviter au début : jouer plusieurs fois la même pièce, sortir la dame trop tôt, multiplier les coups de pion sur les bords.' },
    { q: 'Lequel de ces plans respecte les principes ?', choix: ['a4, Ta3, puis attaquer avec la tour', 'Sortir la dame et chercher le mat rapide', 'e4, Cf3, Fc4, puis roquer'], r: 2, b: 'Centre, développement, sécurité du roi : tout y est.' } ] },
  { id: 'methode', nom: 'Comment réfléchir à chaque coup', e: [
    { t: 'Avant de jouer, suis toujours le même ordre. **1.** Que menace le dernier coup adverse ? **2.** Quels sont mes **échecs**, mes **prises**, mes **menaces** ? **3.** Mon coup laisse-t-il quelque chose en prise ?' },
    { q: 'Les Blancs menacent mat en f7. Trouve une parade solide.', f: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', s: ['g7g6'], ok: ['d8e7', 'd8f6'], i: 'Chasse la dame ou défends f7.', b: 'g6 pare la menace et attaque la dame. Jouer Cf6 sans réfléchir perdrait sur Dxf7#.' },
    { t: 'Cette idée des Blancs s’appelle le **mat du berger**. Bien défendue, elle leur coûte du temps : leur dame devra bouger encore.', f: 'r1bqkbnr/pppp1p1p/2n3p1/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', fl: ['g6h5'] },
    { q: 'Tu as trouvé un bon coup. Que fais-tu ?', choix: ['Je le joue aussitôt', 'Je cherche s’il en existe un meilleur, puis je vérifie la réponse adverse'], r: 1, b: 'Vérifier la réponse adverse évite la plupart des gaffes de débutant.' } ] },
] },
{ id: 'tactique', nom: 'Les motifs tactiques', niv: 'Débutant à intermédiaire', lecons: [
  { id: 'fourchette', nom: 'La fourchette', e: [
    { t: 'Une **fourchette** est une double attaque : une seule pièce en menace deux ou plus. L’adversaire ne peut en sauver qu’une. Le cavalier y excelle, car ses cibles ne peuvent pas le capturer en retour, sauf un autre cavalier.', f: 'r3k3/ppN2ppp/8/8/8/8/PP3PPP/4K3 b - - 0 1', fl: ['c7e8', 'c7a8'] },
    { q: 'Attaque le roi et la tour en un seul coup, puis encaisse.', f: 'r3k3/pp3ppp/8/3N4/8/8/PP3PPP/4K3 w - - 0 1', s: ['d5c7', 'e8d7', 'c7a8'], i: 'Cherche une case qui donne échec.', b: 'L’échec oblige le roi à bouger, et la tour tombe.' },
    { q: 'Fourchette de pion : gagne une pièce.', f: '4k3/pp3ppp/8/2n1b3/8/8/PP1P1PPP/3QK3 w - - 0 1', s: ['d2d4'], i: 'Un pion attaque deux cases en diagonale.', b: 'Un pion vaut moins que ses cibles : même défendues, elles sont perdues.' },
    { q: 'Fourchette de dame : donne échec et attaque le fou.', f: '4k3/ppp2ppp/8/8/1b6/8/PP3PPP/3Q2K1 w - - 0 1', s: ['d1a4'], i: 'Une diagonale mène au roi, une rangée au fou.', b: 'La dame attaque dans huit directions : pense à elle quand une pièce n’est pas défendue.' } ] },
  { id: 'clouage', nom: 'Le clouage', e: [
    { t: 'Une pièce est **clouée** quand elle ne peut pas bouger sans découvrir une pièce plus précieuse. Si c’est le roi qui est derrière, le clouage est **absolu** : bouger est illégal. Sinon il est **relatif**.', f: '4k3/ppp2ppp/2n5/1B6/3P4/8/PPP2PPP/4K3 b - - 0 1', fl: ['b5e8'], c: ['c6'] },
    { q: 'Cloue la dame noire sur son roi.', f: '4k3/ppp2ppp/8/4q3/8/8/PPP2PPP/3R1K2 w - - 0 1', s: ['d1e1'], i: 'Le roi et la dame sont sur la même colonne.', b: 'La dame ne peut quitter la colonne e, et ton roi protège la tour : la dame est perdue contre une tour.' },
    { q: 'Le cavalier c6 est cloué. Attaque-le avec une pièce de moindre valeur.', f: '4k3/ppp2ppp/2n5/1B6/3P4/8/PPP2PPP/4K3 w - - 0 1', s: ['d4d5'], i: 'Un pion suffit.', b: 'On attaque une pièce clouée, si possible avec un pion : elle ne peut pas fuir.' },
    { t: 'Pour se libérer : déplacer la pièce de derrière, interposer un pion, ou chasser la pièce qui cloue (par exemple …a6 puis …b5).' } ] },
  { id: 'enfilade', nom: 'L’enfilade', e: [
    { t: 'L’**enfilade** est un clouage à l’envers : la pièce la plus précieuse est **devant**. Attaquée, elle s’écarte, et celle de derrière est prise.', f: '3q4/8/8/3k4/8/8/5PPP/3R2K1 b - - 0 1', fl: ['d1d8'], c: ['d5', 'd8'] },
    { q: 'Gagne la dame par une enfilade.', f: '3q4/8/8/3k4/8/8/5PPP/R5K1 w - - 0 1', s: ['a1d1', 'd5e6', 'd1d8'], i: 'Roi et dame sont sur la même colonne.', b: 'Le roi doit s’écarter, la dame reste sans défense.' },
    { q: 'Enfilade de fou : attaque la dame, avec la tour derrière.', f: '7r/5k1p/8/4q3/8/8/3Q1PPP/2B3K1 w - - 0 1', s: ['c1b2'], i: 'Regarde la grande diagonale a1-h8.', b: 'Ta dame protège le fou en b2 : la dame noire doit fuir et la tour h8 tombe.' } ] },
  { id: 'decouverte', nom: 'L’attaque à la découverte', e: [
    { t: 'En bougeant, une pièce **ouvre la ligne** d’une autre placée derrière elle. La pièce qui part peut elle-même créer une menace : l’adversaire doit faire face aux deux.', f: '3qk3/ppp2ppp/8/4N3/8/8/PPP2PPP/4R1K1 w - - 0 1', fl: ['e1e8'], c: ['e5'] },
    { q: 'Donne échec à la découverte et gagne la dame.', f: '3qk3/ppp2ppp/8/4N3/8/8/PPP2PPP/4R1K1 w - - 0 1', s: ['e5c6', 'd8e7', 'c6e7'], i: 'Le cavalier peut aller n’importe où : choisis la case qui attaque la dame.', b: 'La tour donne échec pendant que le cavalier attaque la dame.' } ] },
  { id: 'echec-double', nom: 'L’échec double', e: [
    { t: 'Dans un **échec double**, la pièce qui part et celle qu’elle découvre donnent échec ensemble. On ne peut ni tout prendre ni tout boucher : **le roi doit bouger**.', f: 'rnbk1b1r/pp3ppp/2p5/4q1B1/4n3/8/PPP2PPP/2KR1BNR b - - 1 10', fl: ['g5d8', 'd1d8'] },
    { q: 'Réti contre Tartakover, Vienne 1910 : mate en trois coups.', f: 'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9', s: ['d3d8', 'e8d8', 'd2g5', 'd8c7', 'g5d8'], i: 'Attire le roi en d8, même au prix de la dame.', b: 'Le sacrifice attire le roi sur la colonne d, puis l’échec double ne laisse aucune défense.' } ] },
  { id: 'defenseur', nom: 'Supprimer le défenseur', e: [
    { t: 'Quand une cible n’est tenue que par **un seul défenseur**, vise ce défenseur : capture-le, chasse-le ou cloue-le.', f: 'r4rk1/ppp1qppp/5n2/6B1/8/3Q4/PPB2PPP/6K1 w - - 0 1', c: ['f6', 'h7'], fl: ['f6h7'] },
    { q: 'Le cavalier f6 est seul à défendre h7. Élimine-le.', f: 'r4rk1/ppp1qppp/5n2/6B1/8/3Q4/PPB2PPP/6K1 w - - 0 1', s: ['g5f6', 'e7f6', 'd3h7'], i: 'Une prise, puis un mat.', b: 'Sans le cavalier, la batterie dame-fou mate en h7.' } ] },
  { id: 'deviation', nom: 'La déviation', e: [
    { t: 'La **déviation** force une pièce à quitter son poste de défense. Elle passe souvent par un échec ou un sacrifice.', f: '5k2/4qp2/6p1/8/8/8/4QPP1/6KR w - - 0 1', c: ['f8', 'e7'], fl: ['f8e7'] },
    { q: 'Le roi noir protège sa dame. Oblige-le à s’en éloigner.', f: '5k2/4qp2/6p1/8/8/8/4QPP1/6KR w - - 0 1', s: ['h1h8', 'f8g7', 'e2e7'], i: 'Donne échec depuis le bord.', b: 'Le roi doit aller en g7 et abandonne sa dame.' } ] },
  { id: 'attraction', nom: 'L’attraction', e: [
    { t: 'L’**attraction** est l’inverse de la déviation : on attire une pièce, souvent le roi, **sur** une case où elle devient vulnérable.', f: '6k1/1p3pp1/p2q4/6N1/8/8/1P3PP1/6KR w - - 0 1', c: ['h8', 'f7'] },
    { q: 'Attire le roi sur une case où ton cavalier fera une fourchette.', f: '6k1/1p3pp1/p2q4/6N1/8/8/1P3PP1/6KR w - - 0 1', s: ['h1h8', 'g8h8', 'g5f7', 'h8g8', 'f7d6'], i: 'Depuis f7, le cavalier attaque h8 et d6.', b: 'Une tour donnée, une dame gagnée.' } ] },
  { id: 'surcharge', nom: 'La surcharge', e: [
    { t: 'Une pièce **surchargée** a deux tâches de défense à la fois. Force-la à en accomplir une : elle abandonne l’autre.', f: '4r1k1/3q1ppp/8/3n4/8/7P/5PP1/3RR1K1 w - - 0 1', c: ['d7'], fl: ['d7e8', 'd7d5'] },
    { q: 'La dame noire garde à la fois e8 et d5. Profites-en.', f: '4r1k1/3q1ppp/8/3n4/8/7P/5PP1/3RR1K1 w - - 0 1', s: ['e1e8', 'd7e8', 'd1d5'], i: 'Commence par l’échec.', b: 'La dame reprend en e8 et ne protège plus le cavalier.' } ] },
  { id: 'intermediaire', nom: 'Le coup intermédiaire', e: [
    { t: 'Le **coup intermédiaire** (zwischenzug) s’insère dans une suite de prises qui semble automatique : au lieu de reprendre tout de suite, on place d’abord un échec ou une menace plus forte.', f: '4r1k1/5pp1/7p/8/3q4/5N1P/5PP1/4R1K1 w - - 0 1', c: ['d4', 'e8'] },
    { q: 'La dame noire vient de prendre la tienne en d4. Reprendre aussitôt perdrait ta tour. Trouve mieux.', f: '4r1k1/5pp1/7p/8/3q4/5N1P/5PP1/4R1K1 w - - 0 1', s: ['e1e8', 'g8h7', 'f3d4'], i: 'Un échec d’abord.', b: 'Tu gagnes la tour avec échec, et la dame est toujours en prise.' } ] },
  { id: 'lignes', nom: 'Dégagement, interception et rayons X', e: [
    { t: '**Dégagement** : on libère une case ou une ligne pour une autre pièce, au besoin par un sacrifice. **Interception** : on coupe la ligne d’une pièce adverse. **Rayons X** : une pièce agit à travers une autre, placée sur la même ligne.' },
    { q: 'Dégagement : ta tour occupe la colonne dont ta dame a besoin. Mate en trois.', f: '3r1rk1/1p3pp1/p5P1/8/8/8/PPP2P2/1K1Q3R w - - 0 1', s: ['h1h8', 'g8h8', 'd1h5', 'h8g8', 'h5h7'], i: 'Sacrifie la tour avec échec pour laisser entrer la dame.', b: 'Le pion g6 contrôle h7 : ce schéma s’appelle le mat de Damiano.' } ] },
  { id: 'piegee', nom: 'La pièce piégée', e: [
    { t: 'Une pièce est **piégée** quand toutes ses cases de fuite sont contrôlées. Pense-y quand un fou ou une dame s’aventure seul pour prendre un pion.', f: '6k1/5ppp/8/8/8/1P6/b1P2PPP/2K5 b - - 0 1', c: ['a2', 'b1', 'b3'] },
    { q: 'Le fou noir vient de prendre en a2. Enferme-le.', f: '6k1/5ppp/8/8/8/8/bPP2PPP/2K5 w - - 0 1', s: ['b2b3'], i: 'Un petit coup de pion.', b: 'Le roi viendra chercher le fou en b2.' } ] },
] },
{ id: 'mats', nom: 'Les mats à connaître', niv: 'Intermédiaire', lecons: [
  { id: 'mat-couloir', nom: 'Le mat du couloir', e: [
    { t: 'Le roi est bloqué sur sa dernière rangée par ses propres pions. Une tour ou une dame qui y entre donne mat. Remède : ouvrir une « fenêtre » avec h3 ou h6.', f: '3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', c: ['f7', 'g7', 'h7'] },
    { q: 'La dernière rangée n’est gardée qu’une fois : mate.', f: '3r2k1/5ppp/8/8/8/3Q4/5PPP/3R2K1 w - - 0 1', s: ['d3d8'], b: 'La tour noire en d8 n’était défendue par rien : la dernière rangée s’effondre.', i: 'Compte les attaquants et les défenseurs de d8.' },
    { q: 'Aux Noirs : ouvre une fenêtre pour ton roi.', f: '6k1/pp3ppp/8/8/8/7P/PP3PP1/3R2K1 b - - 0 1', s: ['h7h6'], ok: ['g7g6', 'g8f8', 'h7h5', 'g7g5', 'f7f6', 'f7f5'], i: 'Les Blancs menacent Td8#.', b: 'Un seul coup de pion supprime la menace.' } ] },
  { id: 'mat-etouffe', nom: 'Le mat à l’étouffée', e: [
    { t: 'Le roi est entouré de ses propres pièces et un **cavalier** lui donne échec : personne ne peut le prendre, le roi ne peut pas bouger.', f: 'r5rk/pp3Npp/8/8/8/8/PPP3PP/1K6 b - - 0 1', c: ['g8', 'g7', 'h7'], fl: ['f7h8'] },
    { q: 'Mate en deux par un sacrifice de dame.', f: 'r4r1k/pp4pp/7N/8/8/1Q6/PPP3PP/1K6 w - - 0 1', s: ['b3g8', 'f8g8', 'h6f7'], i: 'Force la tour à boucher la dernière case du roi.', b: 'Le roi ne peut pas prendre en g8, protégé par le cavalier.' } ] },
  { id: 'escalier', nom: 'L’escalier des deux tours', e: [
    { t: 'Deux tours matent sans l’aide du roi : l’une interdit une rangée, l’autre donne échec sur la suivante. Elles montent ainsi, marche après marche.', f: '8/5k2/R7/1R6/8/8/8/6K1 w - - 0 1', fl: ['a6h6', 'b5b7'] },
    { q: 'Mate en deux.', f: '8/5k2/R7/1R6/8/8/8/6K1 w - - 0 1', s: ['b5b7', 'f7e8', 'a6a8'], i: 'La tour a6 garde déjà la 6ᵉ rangée.', b: 'Si le roi s’approche d’une tour, déplace-la à l’autre bout de sa rangée.' } ] },
  { id: 'mat-opera', nom: 'Le mat de l’Opéra', e: [
    { t: 'En 1858, Paul Morphy joue à l’Opéra de Paris contre le duc de Brunswick et le comte Isouard. Sa partie montre le prix d’un retard de développement : toutes ses pièces attaquent, celles des Noirs dorment.', f: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16' },
    { q: 'Retrouve la fin de Morphy : mate en deux.', f: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16', s: ['b3b8', 'd7b8', 'd1d8'], i: 'Dévie le cavalier d7.', b: 'La tour en d8, protégée par le fou, donne mat.' } ] },
  { id: 'mat-legal', nom: 'Le mat de Légal', e: [
    { t: 'Le cavalier f3 paraît cloué sur la dame. Mais un clouage relatif peut être ignoré si la suite est assez forte.', f: 'rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5', fl: ['g4d1'], c: ['f3'] },
    { q: 'Ignore le clouage : trouve la combinaison de Légal.', f: 'rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5', s: ['f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'], i: 'Le cavalier prend en e5.', b: 'Si les Noirs ne prennent pas la dame, les Blancs ont simplement gagné un pion.' } ] },
  { id: 'mat-anastasie', nom: 'Le mat d’Anastasie et le mat arabe', e: [
    { t: 'Dans ces deux mats, un **cavalier** enlève les cases de fuite et une **tour** conclut sur le bord.', f: '7k/7R/5N2/8/8/8/8/6K1 b - - 0 1', c: ['g8', 'h7'], fl: ['h7h8'] },
    { q: 'Mat arabe en un coup.', f: '7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1', s: ['b7h7'], i: 'Le cavalier protège h7 et contrôle g8.', b: 'La tour est protégée par le cavalier, qui ferme aussi g8.' },
    { q: 'Mat d’Anastasie : mate en deux.', f: '5r1k/pp2Nppp/8/3R3Q/8/8/PPP2PPP/1K6 w - - 0 1', s: ['h5h7', 'h8h7', 'd5h5'], i: 'Attire le roi en h7.', b: 'Le cavalier e7 contrôle g8 et g6 : le roi est cloîtré sur le bord.' } ] },
  { id: 'mat-boden', nom: 'Le mat de Boden et le mat des épaulettes', e: [
    { t: '**Boden** : deux fous se croisent autour d’un roi qui a roqué côté dame. **Épaulettes** : le roi est flanqué de ses deux tours, qui lui bouchent les côtés.', f: '2kr4/p2p4/B1p5/8/5B2/8/8/6K1 b - - 0 1', fl: ['a6c8', 'f4b8'] },
    { q: 'Mat de Boden en deux coups.', f: '2kr4/pp1n4/2p5/8/5B2/5Q2/4B3/6K1 w - - 0 1', s: ['f3c6', 'b7c6', 'e2a6'], i: 'Ouvre la diagonale a6-c8.', b: 'Le sacrifice de dame arrache le pion b7.' },
    { q: 'Mat des épaulettes en un coup.', f: '3rkr2/8/Q7/8/8/8/5PPP/6K1 w - - 0 1', s: ['a6e6'], i: 'Place la dame face au roi, à deux cases.', b: 'Les deux tours privent leur roi de d8 et f8.' } ] },
  { id: 'sacrifice-grec', nom: 'Le sacrifice grec Fxh7+', e: [
    { t: 'Contre un petit roque mal gardé, **Fxh7+** suivi de **Cg5+** et **Dh5** est l’attaque la plus classique. Conditions habituelles : un pion en e5 qui interdit f6, le cavalier qui peut sauter en g5, la dame qui peut rejoindre h5.', f: 'rnbq1rk1/pp1n1ppp/4p3/2ppP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 8', fl: ['d3h7', 'f3g5', 'd1h5'] },
    { q: 'Lance le sacrifice grec.', f: 'rnbq1rk1/pp1n1ppp/4p3/2ppP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 8', s: ['d3h7', 'g8h7', 'f3g5'], i: 'Le fou d’abord, le cavalier ensuite.', b: 'La dame arrive en h5 ou d3. Avant de le jouer en partie, vérifie toujours les réponses …Rg6 et …Rh6.' } ] },
] },
{ id: 'strategie', nom: 'La stratégie', niv: 'Intermédiaire', lecons: [
  { id: 'pions', nom: 'La structure de pions', e: [
    { t: 'Les pions ne reculent pas : leurs faiblesses durent. **Isolé** : aucun pion ami sur les colonnes voisines. **Doublés** : deux pions sur la même colonne. **Arriéré** : il ne peut plus être soutenu par un pion et son avance est contrôlée.', f: '4k3/pp3ppp/8/8/3P4/2P5/P1P2PPP/4K3 w - - 0 1', c: ['c2', 'c3', 'a2'] },
    { q: 'Quel pion blanc est isolé ?', f: '4k3/pp2pppp/8/8/3P4/8/PP3PPP/4K3 w - - 0 1', choix: ['b2', 'd4', 'f2'], r: 1, b: 'Aucun pion blanc sur les colonnes c et e : d4 devra être défendu par des pièces.' },
    { q: 'Contre un pion isolé en d4, quelle case faut-il occuper ?', f: '4k3/pp2pppp/8/8/3P4/8/PP3PPP/4K3 w - - 0 1', choix: ['d5, juste devant lui', 'd3, derrière lui', 'h5'], r: 0, b: 'On bloque le pion avec une pièce, idéalement un cavalier : aucun pion ne pourra l’en chasser.' },
    { t: 'Un pion isolé a aussi des qualités : il donne de l’espace et des colonnes ouvertes. Son propriétaire cherche l’**attaque**, l’autre camp cherche les **échanges**.' } ] },
  { id: 'passe', nom: 'Le pion passé', e: [
    { t: 'Un pion est **passé** quand aucun pion adverse ne peut plus l’arrêter, ni sur sa colonne ni sur les voisines. Plus il avance, plus il est dangereux. L’adversaire doit le **bloquer** avec une pièce.', f: '6k1/5ppp/8/P7/8/8/5PPP/6K1 w - - 0 1', c: ['a5'], fl: ['a5a8'], k: '+' },
    { q: 'Exploite ton pion passé.', f: '6k1/5ppp/8/P7/8/8/5PPP/6K1 w - - 0 1', s: ['a5a6'], i: 'Le roi noir est loin.', b: 'Le roi noir n’arrivera pas à temps.' },
    { q: 'Où placer sa tour pour soutenir son pion passé ?', choix: ['Devant le pion', 'Derrière le pion', 'À côté du roi'], r: 1, b: 'Derrière lui, la tour gagne de l’espace à chaque avancée du pion. Cette règle est attribuée à Tarrasch.' } ] },
  { id: 'colonnes', nom: 'Colonnes ouvertes et 7ᵉ rangée', e: [
    { t: 'Une colonne **ouverte** ne contient aucun pion, une colonne **semi-ouverte** n’a que des pions adverses. Ce sont les routes des tours. Leur but est souvent la **7ᵉ rangée**, où les pions adverses attendent.', f: '1r4k1/pp3ppp/8/8/8/8/PP3PPP/2R3K1 w - - 0 1', fl: ['c1c7'], c: ['b7', 'f7'] },
    { q: 'Installe ta tour sur la 7ᵉ rangée.', f: '1r4k1/pp3ppp/8/8/8/8/PP3PPP/2R3K1 w - - 0 1', s: ['c1c7'], i: 'Suis la colonne ouverte.', b: 'La tour attaque b7 et gêne le roi. Deux tours sur la 7ᵉ sont encore plus fortes.' },
    { q: 'Ta tour est en a1. Active-la.', f: '6k1/pp3ppp/1r6/8/8/1P6/P4PPP/R5K1 w - - 0 1', s: ['a1d1'], ok: ['a1c1', 'a1e1'], i: 'Choisis une colonne sans pions.', b: 'Sur la colonne ouverte, elle vise en plus la dernière rangée.' } ] },
  { id: 'avant-poste', nom: 'L’avant-poste', e: [
    { t: 'Un **avant-poste** est une case avancée, protégée par un de tes pions, d’où aucun pion adverse ne peut chasser ta pièce. C’est la case rêvée d’un cavalier.', f: 'r1bq1rk1/pp3ppp/2np4/4p3/2P1P3/2N5/PP3PPP/R1BQKB1R w KQ - 0 1', c: ['d5'], fl: ['c3d5'] },
    { q: 'Les Noirs n’ont plus de pion c ni e pour contrôler d5. Installe-toi.', f: 'r1bq1rk1/pp3ppp/2np4/4p3/2P1P3/2N5/PP3PPP/R1BQKB1R w KQ - 0 1', s: ['c3d5'], ok: ['f1e2', 'f1d3', 'c1e3'], i: 'Le cavalier est à un saut.', b: 'Le cavalier d5 domine l’échiquier. Le pion d6, qu’il fige, devient une faiblesse durable.' } ] },
  { id: 'fous', nom: 'Bon fou, mauvais fou', e: [
    { t: 'Un fou est **mauvais** quand ses propres pions occupent les cases de sa couleur et lui bouchent la vue. Un **bon** fou a ses pions sur l’autre couleur.', f: '4k3/pp1b1ppp/4p3/3pP3/3P4/3B4/PP3PPP/4K3 w - - 0 1', c: ['d7', 'e6', 'd5'] },
    { q: 'Quel fou est le meilleur ici ?', f: '4k3/pp1b1ppp/4p3/3pP3/3P4/3B4/PP3PPP/4K3 w - - 0 1', choix: ['Le fou blanc d3', 'Le fou noir d7'], r: 0, b: 'Les pions blancs d4 et e5 sont sur cases sombres : le fou d3 circule. Le fou d7 bute sur e6 et d5.' },
    { t: 'La **paire de fous** couvre les deux couleurs : elle est forte en position ouverte. Le **cavalier** préfère les positions fermées, où il saute par-dessus les chaînes de pions.' },
    { q: 'La position est bloquée, sans colonne ouverte. Quelle pièce préfères-tu ?', choix: ['Un fou', 'Un cavalier'], r: 1, b: 'Le cavalier contourne les pions que le fou ne peut pas franchir.' } ] },
  { id: 'espace', nom: 'L’espace et les ruptures', e: [
    { t: 'Des pions avancés donnent de l’**espace** : plus de cases pour manœuvrer. Le camp à l’étroit cherche des **échanges** et une **rupture**, un coup de pion qui attaque la chaîne adverse, de préférence à sa base.', f: 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3', c: ['d4', 'e5'], fl: ['c7c5'] },
    { q: 'Aux Noirs : attaque la base de la chaîne blanche.', f: 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3', s: ['c7c5'], i: 'La base de la chaîne est en d4.', b: '…c5 est la rupture clé de la défense française ; …f6 est la seconde.' } ] },
  { id: 'attaque-roi', nom: 'Attaquer le roi', e: [
    { t: 'Une attaque réussit quand tu as **plus d’attaquants que l’adversaire n’a de défenseurs** près du roi. Amène tes pièces d’abord, sacrifie ensuite. Si le centre est fermé, l’attaque sur l’aile est plus sûre.', f: 'r1bq1rk1/ppp2ppp/2n2n2/3p4/3P4/2PB1N2/PP3PPP/R1BQR1K1 w - - 0 1', c: ['f7', 'g7', 'h7'] },
    { q: 'Tu as roqué à gauche, ton adversaire à droite. Quel plan est logique ?', choix: ['Avancer tes pions du côté du roi adverse', 'Avancer les pions devant ton propre roi', 'Échanger les dames au plus vite, toujours'], r: 0, b: 'Avec des roques opposés, tu lances tes pions sans exposer ton roi. C’est une course : chaque temps compte.' },
    { q: 'Ton adversaire attaque sur l’aile. Quelle est la réaction classique ?', choix: ['Contre-attaquer au centre', 'Rapprocher ton roi du bord'], r: 0, b: 'Ouvrir le centre coupe les lignes de l’attaquant et le force à se défendre.' } ] },
  { id: 'plan', nom: 'Faire un plan', e: [
    { t: 'Sans tactique immédiate, compare dans l’ordre : **matériel**, **sécurité des rois**, **activité des pièces**, **structure de pions**, **espace**. Le plan naît du déséquilibre que tu repères.' },
    { t: 'Deux recettes utiles. **Améliore ta pire pièce** : demande-toi laquelle ne fait rien. **Prophylaxie** : demande-toi ce que l’adversaire voudrait jouer, et empêche-le.' },
    { q: 'Tu as une tour de plus. Que faut-il rechercher en général ?', choix: ['Échanger les pièces', 'Échanger tous les pions', 'Compliquer au maximum'], r: 0, b: 'Moins il reste de pièces, plus l’avantage pèse. Garde des pions pour pouvoir en promouvoir un.' },
    { q: 'Tu as un cavalier de moins. Que préférer ?', choix: ['Échanger les pièces', 'Garder les pièces et chercher des complications'], r: 1, b: 'Avec des pièces, il reste des chances tactiques. Échanger des pions, en revanche, rapproche de la nulle.' } ] },
] },
{ id: 'finales', nom: 'Les finales', niv: 'Intermédiaire à avancé', lecons: [
  { id: 'mat-dame', nom: 'Mater avec dame ou tour', e: [
    { t: '**Dame et roi** : place la dame à un saut de cavalier du roi adverse, suis ses mouvements jusqu’au bord, puis amène ton roi. Dernier piège : le pat, surtout quand le roi est dans un coin.', f: '8/8/8/3k4/8/2Q5/8/4K3 w - - 0 1', c: ['c3', 'd5'], k: '+' },
    { q: 'Mate en un.', f: '3k4/8/3K4/8/8/8/8/Q7 w - - 0 1', s: ['a1a8'], ok: ['a1h8'], b: 'Les rois se font face, la dame conclut sur la rangée.', i: 'Ton roi garde c7, d7 et e7.' },
    { t: '**Tour et roi** : la tour coupe l’échiquier en deux et rétrécit la « boîte ». Le roi avance pour faire face au roi adverse, puis la tour donne échec : le roi recule d’une rangée.', f: '8/8/8/4k3/7R/4K3/8/8 w - - 0 1', fl: ['h4a4'], k: '+' },
    { q: 'Mate en un avec la tour.', f: '4k3/8/4K3/8/8/8/8/R7 w - - 0 1', s: ['a1a8'], i: 'Les rois sont face à face.', b: 'C’est toujours cette image finale qu’il faut viser. Entraîne-toi dans l’onglet Finales.' } ] },
  { id: 'opposition', nom: 'L’opposition', e: [
    { t: 'Deux rois sont en **opposition** quand une seule case les sépare sur la même ligne. Celui qui **n’est pas** au trait a l’avantage : l’autre doit céder le passage.', f: '8/4k3/8/4K3/8/4P3/8/8 b - - 0 1', c: ['e6'], fl: ['e5e7'], k: '+' },
    { q: 'Prends l’opposition. C’est le seul coup qui gagne.', f: '8/4k3/8/3K4/8/4P3/8/8 w - - 0 1', s: ['d5e5'], i: 'Place ton roi face au roi noir, avec une case entre eux.', b: 'Le roi noir doit s’écarter et ton roi escortera le pion.' },
    { q: 'Aux Noirs : un seul coup tient la nulle.', f: '8/4k3/4P3/4K3/8/8/8/8 b - - 0 1', s: ['e7e8'], i: 'Recule tout droit, pour pouvoir reprendre l’opposition.', b: 'Si Rd6, alors Rd8 ; si Rf6, alors Rf8. Le pion avance et c’est pat ou la perte du pion.' } ] },
  { id: 'carre', nom: 'Le carré du pion et les cases clés', e: [
    { t: 'Un roi peut-il rattraper un pion passé seul ? Trace un **carré** dont le côté va du pion à sa case de promotion. Si le roi peut y entrer, il le rattrape.', f: '8/8/8/8/P4k2/8/8/7K b - - 0 1', c: ['a4', 'e4', 'e8', 'a8'], k: '=' },
    { q: 'Aux Noirs : entre dans le carré.', f: '8/8/8/8/P4k2/8/8/7K b - - 0 1', s: ['f4e5'], ok: ['f4e4'], i: 'Vise la colonne e.', b: 'Le roi arrive juste à temps.' },
    { t: 'Avec un roi devant son pion, on raisonne en **cases clés** : si le roi blanc en atteint une, le pion passe. Pour un pion en e4, ce sont d6, e6 et f6.', f: '8/4k3/8/8/4P3/4K3/8/8 w - - 0 1', c: ['d6', 'e6', 'f6'] },
    { q: 'Avec un pion sur la colonne a ou h, et le roi défenseur dans le coin de promotion, le résultat est…', choix: ['Gagné', 'Nul'], r: 1, b: 'On ne peut pas déloger le roi du coin sans faire pat.', f: 'k7/8/1K6/P7/8/8/8/8 w - - 0 1', k: '=' } ] },
  { id: 'percee', nom: 'La percée', e: [
    { t: 'Quand les pions se font face, un sacrifice peut créer un pion passé imparable. C’est la **percée**.', f: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', c: ['b5', 'b6'], k: '+' },
    { q: 'Trois contre trois : force le passage.', f: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', s: ['b5b6', 'a7b6', 'c5c6', 'b7c6', 'a5a6'], i: 'Commence par le pion du milieu.', b: 'Si les Noirs prennent avec le pion c, c’est a6 qui passe. Symétrie parfaite.' } ] },
  { id: 'lucena', nom: 'Tours : la position de Lucena', e: [
    { t: 'La plupart des finales de tours visent cette position : ton roi est **devant** son pion en 8ᵉ rangée et le roi adverse est coupé. Elle est gagnée grâce à la technique du **pont**.', f: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', c: ['b8', 'b7'], k: '+' },
    { q: 'Construis le pont : chasse le roi, puis place ta tour sur la 4ᵉ rangée.', f: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', s: ['c1d1', 'd8e7', 'd1d4', 'a2a1', 'b8c7', 'a1c1', 'c7b6', 'c1b1', 'b6c6', 'b1c1', 'c6b5', 'c1b1', 'd4b4'], i: 'La tour servira de bouclier contre les échecs.', b: 'La tour s’interpose en b4 et le pion passe : c’est le pont.' } ] },
  { id: 'philidor', nom: 'Tours : la défense de Philidor', e: [
    { t: 'Avec une tour contre tour et pion, la défense de **Philidor** tient la nulle : garde ta tour sur la **3ᵉ rangée devant ton roi** (la 6ᵉ pour les Noirs) tant que le pion n’y est pas, pour empêcher le roi adverse d’avancer.', f: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', fl: ['a6h6'], k: '=' },
    { q: 'Le pion vient d’avancer en e6 : le roi blanc a perdu son abri. Que faire ?', f: '4k3/7R/r3P3/3K4/8/8/8/8 b - - 0 1', s: ['a6a1'], ok: ['a6a2', 'a6a3', 'a6a4'], i: 'Va donner des échecs de loin, par derrière.', b: 'Le roi blanc ne peut plus se cacher derrière son pion : les échecs continuent sans fin.' } ] },
  { id: 'principes-finale', nom: 'Principes de finale', e: [
    { t: '**Active ton roi** : une fois les dames parties, il devient une pièce d’attaque. **Pousse les pions passés**. **Vise deux faiblesses** : l’adversaire peut en défendre une, rarement deux. **Ne te presse pas** si l’adversaire ne peut rien faire.', f: '8/pp3kpp/8/8/8/8/PP3KPP/8 w - - 0 1', fl: ['f2e3', 'e3d4'] },
    { q: 'Ouverture d’une finale de pions : active ton roi.', f: '8/pp3kpp/8/8/8/8/PP3KPP/8 w - - 0 1', s: ['f2e3'], ok: ['f2f3', 'f2e2'], i: 'Vers le centre.', b: 'Le roi central attaque des deux côtés.' },
    { q: 'Fous de couleurs opposées et un pion de plus : que dire ?', choix: ['La nulle est fréquente', 'C’est toujours gagné'], r: 0, b: 'Le défenseur bloque sur la couleur que le fou adverse ne contrôle pas. Avec d’autres pièces sur l’échiquier, en revanche, ces fous favorisent l’attaquant.' },
    { t: 'Un **zugzwang** est une position où l’on préférerait passer son tour : tout coup aggrave la situation. Il décide de nombreuses finales de pions.', f: '8/8/8/3pk3/4p3/4P3/3PK3/8 w - - 0 1' } ] },
] },
];
export const LECONS = CHAPITRES.flatMap(c => c.lecons.map(l => ({ ...l, chap: c.id })));
