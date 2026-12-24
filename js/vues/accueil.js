import { S, garder, activite, programmer, dues, jour, importer, effacer, synchro } from '../etat.js';
import { exercice } from '../commun.js';
import { prochaine } from './apprendre.js';
import { problemeId, THEMES } from './entrainement.js';
import { PROBLEMES } from '../donnees/problemes.js';
import { LECONS } from '../donnees/lecons.js';
import { FINALES } from '../donnees/finales.js';
import { OUVERTURES } from '../donnees/ouvertures.js';

const serie = () => { let n = 0, d = S.jours[jour()] ? 0 : -1; while (S.jours[jour(d)]) { n++; d--; } return n; };

export function accueil(v) {
  const l = prochaine(), d = dues().length, neuf = !Object.keys(S.lecons).length && !S.parties.length, j = jour();
  const simples = PROBLEMES.filter(p => p.n <= Math.max(2, Math.round(S.niv.v))), p = simples[[...j].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % simples.length], id = problemeId(p), fait = S.pb[id];
  const etapes = [
    l && { h: 'lecon-' + l.id, t: neuf ? 'Commencer la première leçon' : 'Continuer les leçons', s: l.nom },
    d && { h: 'revisions', t: 'Faire les révisions du jour', s: d + (d > 1 ? ' exercices à revoir' : ' exercice à revoir') },
    S.encours ? { h: 'partie', t: 'Reprendre la partie', s: Math.ceil(S.encours.coups.length / 2) + ' coups joués' } : { h: 'jouer', t: 'Jouer avec le coach', s: 'Chaque coup est expliqué' },
    !d && { h: 'entrainement', t: 'S’entraîner', s: 'Tactique, ouvertures, finales' },
  ].filter(Boolean).slice(0, 4);
  v.innerHTML = `<h1 class="enseigne"><img src="icones/logo-160.png" alt="" width="64" height="64">LeSacA Chess</h1><div class="plateau accueil"><div class="zone"><div></div></div><div class="cote">
    <h2>Problème du jour</h2><div class="texte"><p class="consigne">${p.f.split(' ')[1] === 'w' ? 'Les Blancs' : 'Les Noirs'} jouent et ${p.t.some(t => t.startsWith('mat-en-')) ? 'matent en ' + p.t.find(t => t.startsWith('mat-en-')).slice(7) : 'gagnent du matériel'}.${fait ? ' Déjà résolu, tu peux le refaire.' : ''}</p></div><div class="info" aria-live="polite"></div><div class="actions"><button data-a="ind">Indice</button></div>
    <h2>Ta séance</h2><ol class="etapes">${etapes.map(e => `<li><a href="#${e.h}"><b>${e.t}</b><span>${e.s}</span></a></li>`).join('')}</ol>${neuf ? '<p class="note">Tu connais déjà les règles ? Commence par <a href="#lecon-valeur">Les bons réflexes</a>.</p>' : ''}
    <p class="note"><a href="#progres">Voir mes progrès</a></p></div></div>`;
  const ex = exercice(v.querySelector('.zone > div'), v.querySelector('.info'), { f: p.f, s: p.s, dernier: p.d }, { fin: r => {
    S.pb[id] = { ok: r.propre ? 1 : 0, t: Date.now() }; if (!r.propre) S.rev[id] = programmer({ f: p.f, s: p.s, d: p.d, src: 'Problème du jour' }, false); activite(2); garder(); v.querySelector('[data-a=ind]').remove();
  } });
  v.onclick = e => { if (e.target.dataset?.a === 'ind') ex.indice(); };
  return () => ex.detruire();
}

export function progres(v) {
  const L = LECONS.filter(l => S.lecons[l.id]).length, pb = Object.values(S.pb), ok = pb.filter(x => x.ok).length, ouvT = OUVERTURES.reduce((a, o) => a + o.lignes.length, 0), ouv = Object.keys(S.ouv).length, f = Object.keys(S.fin).length;
  const jrs = [...Array(28)].map((_, i) => [jour(i - 27), S.jours[jour(i - 27)] || 0]), s = serie(), par = S.parties.filter(p => p.bilan).slice(0, 10).reverse();
  const th = {}; for (const p of PROBLEMES) { const r = S.pb[problemeId(p)]; if (r) for (const t of p.t) if (THEMES[t]) { th[t] ??= [0, 0]; th[t][0] += r.ok; th[t][1]++; } }
  const themes = Object.entries(th).filter(([, x]) => x[1] > 1).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 8);
  const barre = (n, t, x) => `<div class="lb"><span>${t}</span><i><b style="width:${x ? n / x * 100 : 0}%"></b></i><em>${n} / ${x}</em></div>`;
  v.innerHTML = `<header class="tete"><h1>Mes progrès</h1><p>${s > 1 ? `${s} jours d’affilée.` : s ? 'Séance du jour faite.' : 'Une petite séance aujourd’hui ?'}</p></header>
  <section><h2>Quatre dernières semaines</h2><div class="jours" role="img" aria-label="Activité des 28 derniers jours">${jrs.map(([d, n]) => `<i class="n${n > 25 ? 3 : n > 8 ? 2 : n ? 1 : 0}" title="${new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} : ${n ? 'actif' : 'repos'}"></i>`).join('')}</div></section>
  <section><h2>Parcours</h2>${barre(L, 'Leçons', LECONS.length)}${barre(ok, 'Problèmes réussis du premier coup', pb.length)}${barre(ouv, 'Variantes d’ouverture récitées', ouvT)}${barre(f, 'Finales réussies', FINALES.length)}</section>
  ${themes.length ? `<section><h2>Thèmes, du plus fragile au plus sûr</h2>${themes.map(([t, x]) => barre(x[0], THEMES[t], x[1])).join('')}</section>` : ''}
  ${par.length ? `<section><h2>Précision de tes dernières parties analysées</h2>${par.map(p => `<div class="lb"><span>${new Date(p.id).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}, niveau ${p.niv}</span><i><b style="width:${p.bilan.prec}%"></b></i><em>${p.bilan.prec} %</em></div>`).join('')}<p class="note">La précision dépend aussi de l’adversaire et de la partie : regarde la tendance, pas une valeur isolée.</p></section>` : ''}
  <section><h2>Sauvegarde</h2><p>${synchro === 'compte' ? 'Ta progression est liée à ton compte Claude : tu la retrouves sur tes autres appareils.' : 'Ta progression est enregistrée sur cet appareil. Pour la transférer, copie-la ici puis colle-la sur l’autre appareil.'}</p>
    <div class="actions"><button data-a="copier">Copier ma progression</button><button data-a="coller">Importer</button><button data-a="effacer">Tout effacer</button></div><textarea id="sauv" rows="4" hidden aria-label="Progression à copier ou à coller"></textarea><p id="msg" role="status"></p></section>
  <section class="apropos"><h2>D’où viennent les évaluations</h2><p>Les coups sont évalués par Stockfish 19 (version légère), directement sur ton appareil. Les chances de gain et la précision d’un coup suivent les <a href="https://lichess.org/page/accuracy">formules publiées par Lichess</a> ; la précision affichée pour une partie est la moyenne simple de ces valeurs, donc différente de celle de Lichess. Une imprécision coûte au moins 5 points de chances de gain, une erreur 10, une gaffe 15 : ces seuils sont un choix de l’application.</p>
    <p>Les niveaux 6 à 9 utilisent le réglage Elo de Stockfish, <a href="https://github.com/official-stockfish/Stockfish/wiki/UCI-&-Commands">étalonné contre d’autres programmes</a> dans des conditions différentes : ce n’est pas un classement humain. Les niveaux 1 à 5 sont propres à l’application et n’ont pas d’Elo. L’ordre des niveaux 1 à 9 a été contrôlé par des parties entre eux. La difficulté des problèmes est une estimation automatique.</p>
    <p>Logiciels et ressources : Stockfish.js (GPL v3), chess.js (BSD), pièces de Cburnett (CC BY-SA 3.0), polices Alegreya (OFL). <a href="https://github.com/julienlesacapro-hub/LeSacA_Chess">Code source</a>.</p></section>`;
  const z = v.querySelector('#sauv'), msg = v.querySelector('#msg');
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'copier') { z.hidden = false; z.value = JSON.stringify(S); z.select(); try { await navigator.clipboard.writeText(z.value); msg.textContent = 'Copié.'; } catch { msg.textContent = 'Sélectionne le texte et copie-le.'; } }
    if (a === 'coller') { if (z.hidden || !z.dataset.i) { z.hidden = false; z.value = ''; z.dataset.i = 1; z.focus(); msg.textContent = 'Colle ta progression, puis appuie de nouveau sur Importer.'; } else { try { importer(z.value); } catch { msg.textContent = 'Ce texte n’est pas une progression valide.'; } } }
    if (a === 'effacer') { if (b.dataset.sur) effacer(); else { b.dataset.sur = 1; b.textContent = 'Confirmer : tout effacer'; } }
  };
}
