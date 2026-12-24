// Finales à jouer contre le moteur. but : 'gain' (mater ou promouvoir sans perdre l'avantage) ou 'nulle'.
// theorie : gain connu de la théorie, mais trop long pour que le moteur l'annonce.
export const FINALES = [
{ id: 'dd', nom: 'Deux tours contre roi', niv: 1, but: 'gain', f: '4k3/8/8/8/8/8/8/R3K2R w - - 0 1', d: 'Utilise l’escalier : une tour barre une rangée, l’autre donne échec sur la suivante.' },
{ id: 'dame', nom: 'Dame contre roi', niv: 1, but: 'gain', f: '8/8/8/3k4/8/8/8/Q3K3 w - - 0 1', d: 'Enferme le roi avec la dame, puis approche ton roi. Attention au pat.' },
{ id: 'tour', nom: 'Tour contre roi', niv: 2, but: 'gain', f: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1', d: 'Coupe le roi avec la tour, avance ton roi, donne échec quand les rois se font face.' },
{ id: 'pion1', nom: 'Roi et pion : escorter', niv: 1, but: 'gain', f: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', d: 'Ton roi est devant son pion sur la 6ᵉ rangée : c’est toujours gagné.' },
{ id: 'pion2', nom: 'Roi et pion : l’opposition', niv: 2, but: 'gain', f: '8/4k3/8/3K4/8/4P3/8/8 w - - 0 1', d: 'Un seul premier coup gagne. Prends l’opposition.' },
{ id: 'pion3', nom: 'Roi et pion : tenir la nulle', niv: 2, but: 'nulle', f: '8/4k3/8/3KP3/8/8/8/8 b - - 0 1', d: 'Tu as les Noirs. Reste devant le pion et recule tout droit quand il le faut.' },
{ id: 'percee', nom: 'La percée', niv: 2, but: 'gain', f: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', d: 'Crée un pion passé par un sacrifice.' },
{ id: 'majorite', nom: 'Un pion de plus', niv: 2, but: 'gain', f: '8/5kpp/8/8/8/4K3/P4PPP/8 w - - 0 1', d: 'Le pion passé éloigné attire le roi adverse, ton roi prend les pions restants.' },
{ id: 'lucena', nom: 'Lucena : construire le pont', niv: 3, but: 'gain', f: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', d: 'Chasse le roi, place la tour en 4ᵉ rangée, sors le roi.' },
{ id: 'philidor', nom: 'Philidor : tenir la nulle', niv: 3, but: 'nulle', f: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', d: 'Tu as les Noirs. Garde la tour sur la 6ᵉ rangée ; quand le pion y arrive, donne des échecs par derrière.' },
{ id: 'damepion', nom: 'Dame contre pion en 7ᵉ', niv: 3, but: 'gain', f: '8/8/8/1K6/8/8/3pk3/6Q1 w - - 0 1', d: 'Approche en donnant des échecs, puis utilise chaque répit pour avancer le roi.' },
{ id: 'deuxfous', nom: 'Deux fous contre roi', niv: 3, but: 'gain', f: '8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1', d: 'Les deux fous côte à côte forment une barrière. Pousse le roi vers un coin avec l’aide du tien.' },
{ id: 'foucavalier', nom: 'Fou et cavalier contre roi', niv: 4, but: 'gain', theorie: true, f: '8/8/8/3k4/8/8/8/2B1K1N1 w - - 0 1', d: 'La plus difficile des finales élémentaires : le mat ne se force que dans un coin de la couleur du fou, en moins de 50 coups.' },
{ id: 'tourpion', nom: 'Tour contre pion', niv: 3, but: 'gain', f: '8/8/8/3k4/3p4/8/8/K6R w - - 0 1', d: 'Le roi doit revenir pendant que la tour freine le pion par derrière.' },
];
